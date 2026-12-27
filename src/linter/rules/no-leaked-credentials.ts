import { prettyPrint, type LintingResult, LintingResultCertainty, type LintingRule, LintingRuleCertainty } from '../linter-format';
import type { MergeableRecord } from '../../util/objects';
import { Q } from '../../search/flowr-search-builder';
import { SourceLocation } from '../../util/range';
import { LintingRuleTag } from '../linter-tags';
import { DfgVertex, VertexType } from '../../dataflow/graph/vertex';
import { EmptyArgument } from '../../r-bridge/lang-4.x/ast/model/nodes/r-function-call';
import type { ParentInformation } from '../../r-bridge/lang-4.x/ast/model/processing/decorate';
import type { NodeId } from '../../r-bridge/lang-4.x/ast/model/processing/node-id';
import { Identifier, type BrandedIdentifier } from '../../dataflow/environments/identifier';
import { RString } from '../../r-bridge/lang-4.x/ast/model/nodes/r-string';
import { ValueDestination, ValueDestinationKind, type ValueDestinationInfo } from '../value-destinations';

const defaultCredentialNamePattern =
	'(?:passw(?:or)?d|authorization|passphrase|(?:^|[_.])pass(?:$|[_.])|pwd|secret|api[_.]?key|access[_.]?key|(?:^|[_.])token$|api[_.]?token|access[_.]?token|auth[_.]?token|bearer[_.]?token|private[_.]?key|credential|(?:^|[_.])pat$)';

const defaultCredentialCallPattern = '(?:auth|login|signin|credential|password|secret|token|key_?set)';

export const defaultCredentialValuePattern =
	'(?:(?<![A-Za-z0-9_])|(?<=\\\\[nrt]))(?:' +
	'(?:AKIA|AIPA|ASIA|AROA)[A-Z0-9]{16}'          + // AWS access key IDs (exact 20-char format)
	'|gh[psoar]_[A-Za-z0-9_]{10,}'                 + // GitHub Classic/App/OAuth/Actions tokens
	'|github_pat_[A-Za-z0-9_]{10,}'                + // GitHub fine-grained PATs
	'|glpat-[A-Za-z0-9_-]{20}'                     + // GitLab Personal Access Tokens (fixed length)
	'|xox[baprs]-[0-9A-Za-z]{10,}'                 + // Slack tokens (xoxb-, xoxp-, xoxa-, xoxr-, xoxs-)
	'|sk_(?:live|test)_[A-Za-z0-9]{24}'            + // Stripe secret/test keys (length-anchored)
	'|rk_live_[A-Za-z0-9]{24}'                     + // Stripe restricted keys (length-anchored)
	'|npm_[A-Za-z0-9]{36}'                         + // npm access tokens (fixed length)
	'|shp(?:at|ss|pa|ca)_[A-Za-z0-9]{32}'          + // Shopify Admin/Shared/Private/Custom tokens
	'|sk-ant-[A-Za-z0-9_-]{10,}'                   + // Anthropic API keys
	'|sk-(?:proj-)?[A-Za-z0-9_-]{20,}'             + // OpenAI API keys
	'|SG\\.[A-Za-z0-9_-]{22}\\.'                   + // SendGrid API keys (structured format)
	'|AIza[0-9A-Za-z_-]{35}'                       + // Google API keys
	'|hf_[A-Za-z0-9]{30,}'                         + // Hugging Face tokens
	'|eyJ[A-Za-z0-9_-]{10,}\\.eyJ[A-Za-z0-9_-]{10,}\\.' + // JSON web tokens
	'|[a-z][a-z0-9+.-]*://[^/\\s:@]+:[^/\\s@]+@'      + // URLs with an embedded user and password
	'|-----BEGIN(?:\\s[A-Z]+)* PRIVATE KEY'            + // PEM private keys (RSA, EC, DSA, OpenSSH, etc.)
	')';

/** what a credential-like name holds without leaking anything: a placeholder, or a path or link to look the secret up */
const NoCredentialValue = /^(?:<[^>]*>|\{\{.*\}\}|\$\{.*\}|your[_ -].*|x+|\*+|\.{3}|changeme|placeholder|dummy|(?:~|\.{0,2})\/.*|[a-z]+:\/\/[^@]*|(?:bearer|basic|token)\s*)$/i;

/** what a function asking for a credential is handed instead: a prompt, not the secret */
const PromptValue = /\s|[:?]$/;

/** names that only describe a credential: the label, prompt, or pattern of a password, the variable or file holding a key */
const NoCredentialName = /[_.](?:label|prompt|pattern|regex|env|var|file|path|dir|url|name|field|col|msg|message|text|title|hint|length|policy)$/i;

/** how many assignments a literal is followed through to the name or argument it ends up in */
const MaxCredentialHops = 3;

export interface NoLeakedCredentialsResult extends LintingResult {
	readonly variableName: BrandedIdentifier
}

export interface NoLeakedCredentialsConfig extends MergeableRecord {
	/** Pattern matched (case-insensitively) against variable names to identify potential credential assignments */
	readonly credentialNamePattern:  string
	/** Pattern matched against string literal values to detect known credential formats (e.g., AWS access key IDs, GitHub tokens) */
	readonly credentialValuePattern: string
	/** Pattern matched (case-insensitively) against function names whose unnamed arguments are credentials, like `httr::authenticate` */
	readonly credentialCallPattern:  string
}

export interface NoLeakedCredentialsMetadata extends MergeableRecord {
	/** the number of string literals checked */
	readonly totalChecked: number
}

/** what a finding states about the destination of a leaking string */
type LeakingDestination = Pick<ValueDestination, 'name' | 'anchor'>;
type HandedOver = ValueDestination & { readonly kind: ValueDestinationKind.LastUnnamedArgument };

/** A check telling the destination a string leaks a credential in, if it does. */
function credentialLeaks(
	info: ValueDestinationInfo,
	config: NoLeakedCredentialsConfig
): (node: RString<ParentInformation>) => LeakingDestination | undefined {
	const credentialName = new RegExp(config.credentialNamePattern, 'i');
	const credentialValue = new RegExp(config.credentialValuePattern);
	const credentialCall = new RegExp(config.credentialCallPattern, 'i');
	const namesCredential = (name: BrandedIdentifier) => credentialName.test(name);
	/* a secret handed by name (`key_set_with_value(service, password = ...)`) leaves the unnamed ones to say what it is for */
	const takesSecret = ({ name, call }: HandedOver) => credentialCall.test(name)
		&& !call.arguments.some(a => a !== EmptyArgument && a.name !== undefined && namesCredential(String(Identifier.getName(a.name.content))));
	const asksFor = (handsOver: boolean) => ValueDestination.finder(info, MaxCredentialHops, d => {
		if(d.kind === ValueDestinationKind.LastUnnamedArgument) {
			return handsOver && takesSecret(d);
		}
		return namesCredential(d.name) && !NoCredentialName.test(d.name);
	});
	const asked = asksFor(true);
	/* what reads like a prompt is not the secret a function is handed */
	const named = asksFor(false);
	/* a credential-like name only leaks a real value, a credential-like value leaks under any name */
	return node => {
		const value = node.content.str;
		if(credentialValue.test(value)) {
			const around = ValueDestination.around(node, info);
			return around.find(d => d.kind !== ValueDestinationKind.LastUnnamedArgument || takesSecret(d))
				?? { name: '', anchor: node };
		} else if(value === '' || NoCredentialValue.test(value)) {
			return undefined;
		}
		return (PromptValue.test(value) ? named : asked)(node);
	};
}

export const NO_LEAKED_CREDENTIALS = {
	createSearch:        () => Q.filter(VertexType.Value),
	processSearchResult: async(elements, config, data): Promise<{ results: NoLeakedCredentialsResult[], '.meta': NoLeakedCredentialsMetadata }> => {
		const { idMap } = await data.normalize();
		const { graph } = await data.dataflow();
		const { pure: builtIns } = data.inspectContext().env.builtInIndex;
		const pure = new Set<BrandedIdentifier>(builtIns.flatMap((p): BrandedIdentifier[] => [Identifier.getName(p), Identifier.toString(p)]));
		const leakOf = credentialLeaks({ graph, idMap, pure }, config);
		let totalChecked = 0;
		const results = new Map<NodeId, NoLeakedCredentialsResult>();
		for(const element of elements.getElements()) {
			const node = element.node;
			if(!RString.is(node)) {
				continue;
			}
			totalChecked++;
			if(DfgVertex.isVariableDefinition(graph.getVertex(node.info.id))) {
				continue;
			}
			const leaking = leakOf(node);
			if(leaking !== undefined && !results.has(leaking.anchor.info.id)) {
				results.set(leaking.anchor.info.id, {
					certainty:    LintingResultCertainty.Uncertain,
					involvedId:   leaking.anchor.info.id,
					variableName: leaking.name,
					loc:          SourceLocation.fromNode(leaking.anchor) ?? SourceLocation.invalid()
				});
			}
		}
		return { results: [...results.values()], '.meta': { totalChecked } };
	},
	prettyPrint: prettyPrint(
		(result: NoLeakedCredentialsResult) =>
			`Possible hardcoded credential in \`${result.variableName}\` at ${SourceLocation.format(result.loc)}`,
		(result: NoLeakedCredentialsResult) =>
			`Variable \`${result.variableName}\` at ${SourceLocation.format(result.loc)} appears to contain a hardcoded credential`
	),
	info: {
		name:          'No Leaked Credentials',
		description:   'Finds hardcoded credentials assigned to variables or passed as arguments whose names suggest they hold passwords, tokens, or API keys, handed to authentication functions, or whose values match known credential formats (AWS, GitHub, Slack, Stripe, Google, JWT, SSH, URLs with passwords).',
		tags:          [LintingRuleTag.Security, LintingRuleTag.Experimental, LintingRuleTag.Smell],
		certainty:     LintingRuleCertainty.BestEffort,
		defaultConfig: () => ({
			credentialNamePattern:  defaultCredentialNamePattern,
			credentialValuePattern: defaultCredentialValuePattern,
			credentialCallPattern:  defaultCredentialCallPattern
		}),
		version: '1.0.0'
	}
} as const satisfies LintingRule<NoLeakedCredentialsResult, NoLeakedCredentialsMetadata, NoLeakedCredentialsConfig>;
