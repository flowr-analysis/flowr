import { sharedRegex } from '../../util/text/regex';
import { DefaultMap, getOrSet, memoize  } from '../../util/collections/defaultmap';
import { prettyPrint, type LintingResult, LintingResultCertainty, type LintingRule, LintingRuleCertainty } from '../linter-format';
import type { MergeableRecord } from '../../util/objects';
import { Q } from '../../search/flowr-search-builder';
import { SourceLocation } from '../../util/range';
import { LintingRuleTag } from '../linter-tags';
import { DfgVertex, VertexType } from '../../dataflow/graph/vertex';
import { EdgeType } from '../../dataflow/graph/edge';
import type { DataflowGraph } from '../../dataflow/graph/graph';
import { RNode } from '../../r-bridge/lang-4.x/ast/model/model';
import { RAccess } from '../../r-bridge/lang-4.x/ast/model/nodes/r-access';
import { RArgument } from '../../r-bridge/lang-4.x/ast/model/nodes/r-argument';
import { RFunctionCall, EmptyArgument } from '../../r-bridge/lang-4.x/ast/model/nodes/r-function-call';
import { RFunctionDefinition } from '../../r-bridge/lang-4.x/ast/model/nodes/r-function-definition';
import type { AstIdMap, ParentInformation } from '../../r-bridge/lang-4.x/ast/model/processing/decorate';
import { NodeId } from '../../r-bridge/lang-4.x/ast/model/processing/node-id';
import { Identifier, type BrandedIdentifier } from '../../dataflow/environments/identifier';
import { RString } from '../../r-bridge/lang-4.x/ast/model/nodes/r-string';
import { Dataflow } from '../../dataflow/graph/df-helper';
import { isNotUndefined } from '../../util/assert';
import { uniqueArray } from '../../util/collections/arrays';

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

interface CredentialContext {
	readonly name:      BrandedIdentifier
	readonly anchor:    RNode<ParentInformation>
	/** the literal is the last unnamed argument, where `authenticate` and the like take the secret */
	readonly handedTo?: boolean
}

/** the name of a defined variable, with the fields of an access it is written through (`cfg$password`) */
function definedName(node: RNode<ParentInformation>, idMap: AstIdMap): string {
	let name = NodeId.recoverBareName(node.info.id, idMap) ?? '';
	for(const parent of RNode.iterateParents(node, idMap)) {
		if(!RAccess.is(parent)) {
			break;
		}
		for(const arg of parent.access) {
			if(arg !== EmptyArgument && arg.value !== undefined) {
				name += '$' + (NodeId.recoverBareName(arg.value.info.id, idMap) ?? '');
			}
		}
	}
	return name;
}

/** a {@link CredentialContext} right around a literal, which may be a variable the literal is assigned to */
interface EnclosingContext extends CredentialContext {
	readonly definition?: NodeId
}

/** Keeps the first name and the first function, as no later one decides whether a value is a credential. */
function keepDeciding(contexts: readonly CredentialContext[]): CredentialContext[] {
	const first = [contexts.findIndex(c => c.handedTo), contexts.findIndex(c => !c.handedTo)];
	return contexts.filter((_, i) => first.includes(i));
}

class CredentialContexts {
	private readonly dfg:         DataflowGraph;
	private readonly idMap:       AstIdMap;
	/** calls that take a secret, like `authenticate` */
	private readonly callPattern: RegExp;
	/** names that suggest a secret */
	private readonly namePattern: RegExp;
	private readonly pure:        ReadonlySet<BrandedIdentifier>;
	/** the contexts found from a set of variables, by these variables */
	private readonly contextsOfVariables = new Map<string, ReadonlyMap<NodeId, readonly CredentialContext[]>>();
	/** the answers of {@link mayEndUpAsCredential}, by the hops taken and the node */
	private readonly endsUpAsCredential = new DefaultMap<number, Map<NodeId, boolean>>(() => new Map());

	constructor(dfg: DataflowGraph, idMap: AstIdMap, callPattern: RegExp, namePattern: RegExp, pure: ReadonlySet<BrandedIdentifier>) {
		this.dfg = dfg;
		this.idMap = idMap;
		this.callPattern = callPattern;
		this.namePattern = namePattern;
		this.pure = pure;
	}

	/** the contexts in the expressions around the node, innermost first, without following any variable */
	public readonly enclosing = memoize((node: RNode<ParentInformation>): readonly EnclosingContext[] => {
		const found: EnclosingContext[] = [];
		let child = node;
		for(const current of [node, ...RNode.iterateParents(node, this.idMap)]) {
			if(RFunctionDefinition.is(current)) {
				break;
			}
			const fn = RFunctionCall.calledName(current) ?? '';
			const name = Identifier.getName(fn);
			/* only a value built from its arguments carries a literal on to where it is assigned, `assign` assigns its own */
			const opaque = RFunctionCall.is(current) && RArgument.is(child) && !this.pure.has(Identifier.getNamespace(fn) === undefined ? name : Identifier.toString(fn));
			for(const def of Dataflow.sourcesOf(this.dfg, current.info.id, EdgeType.DefinedBy)) {
				const defNode = this.idMap.get(def);
				if(defNode !== undefined && DfgVertex.isVariableDefinition(this.dfg.getVertex(def)) && (!opaque || RNode.iterateParents(defNode, this.idMap).some(p => p === current))) {
					found.push({ name: definedName(defNode, this.idMap), anchor: defNode, definition: def });
				}
			}
			if(RArgument.isNamed(current) && current !== node) {
				found.push({ name: String(Identifier.getName(current.name.content)), anchor: current.name });
				return found;
			} else if(RFunctionCall.is(current) && child === current.arguments.findLast(a => a !== EmptyArgument && a.name === undefined) && this.callPattern.test(name)
				/* a secret handed by name (`key_set_with_value(service, password = ...)`) leaves the unnamed ones to say what it is for */
				&& !current.arguments.some(a => a !== EmptyArgument && a.name !== undefined && this.namePattern.test(String(Identifier.getName(a.name.content))))) {
				found.push({ name, anchor: current, handedTo: true });
			}
			if(opaque) {
				return found;
			}
			child = current;
		}
		return found;
	});

	/**
	 * The contexts asking for a credential a literal ends up in, followed through up to {@link MaxCredentialHops} uses.
	 * All literals ending up in the same variables share the walk from there.
	 */
	public credentialContextsOf(node: RNode<ParentInformation>): CredentialContext[] {
		const enclosing = this.enclosing(node);
		const variables = uniqueArray(enclosing.map(c => c.definition).filter(isNotUndefined));
		const contextsOf = getOrSet(this.contextsOfVariables, variables.join(), () => {
			const seen = new Set<NodeId>();
			const contexts = new Map<NodeId, CredentialContext[]>();
			for(const variable of variables) {
				if(!seen.has(variable)) {
					contexts.set(variable, keepDeciding(this.contextsOfUses(variable, 0, seen)));
				}
			}
			return contexts;
		});
		return enclosing.flatMap(context => {
			if(context.definition === undefined) {
				return this.ifCredential(context);
			}
			const further = contextsOf.get(context.definition);
			return further === undefined ? [] : this.ifCredential(context).concat(further);
		});
	}

	/** The context itself if its name, or being handed to a function taking one, makes a value a credential. */
	private ifCredential(context: EnclosingContext): CredentialContext[] {
		return context.handedTo || (this.namePattern.test(context.name) && !NoCredentialName.test(context.name)) ? [context] : [];
	}

	/** The contexts asking for a credential the uses of a definition end up in, each definition being followed only the first time it is met. */
	private contextsOfUses(def: NodeId, hops: number, seen: Set<NodeId>): CredentialContext[] {
		seen.add(def);
		return this.usesOf(def, hops).flatMap(reader => this.enclosing(reader)).flatMap(context => {
			if(context.definition === undefined) {
				return this.ifCredential(context);
			}
			return seen.has(context.definition) ? [] : this.ifCredential(context).concat(this.contextsOfUses(context.definition, hops + 1, seen));
		});
	}

	/** Whether {@link credentialContextsOf} may find anything. This is far cheaper, as all literals in the same variables share the answer. */
	public mayEndUpAsCredential(node: RNode<ParentInformation>, hops = 0): boolean {
		return getOrSet(this.endsUpAsCredential.get(hops), node.info.id, () => this.enclosing(node).some(context =>
			this.ifCredential(context).length > 0
			|| (context.definition !== undefined && this.usesOf(context.definition, hops).some(use => this.mayEndUpAsCredential(use, hops + 1)))
		));
	}

	private usesOf(def: NodeId, hops: number): RNode<ParentInformation>[] {
		return hops >= MaxCredentialHops ? [] : Dataflow.sourcesOf(this.dfg, def, EdgeType.Reads).map(r => this.idMap.get(r)).filter(isNotUndefined);
	}
}

/** The context the string leaks a credential in, if it does: a credential-like name only leaks a real value, a credential-like value leaks under any name. */
function leakingContext(node: RString<ParentInformation>, contexts: CredentialContexts, credentialValue: RegExp): CredentialContext | undefined {
	const value = node.content.str;
	if(credentialValue.test(value)) {
		return contexts.enclosing(node)[0] ?? { name: '', anchor: node };
	} else if(value === '' || NoCredentialValue.test(value) || !contexts.mayEndUpAsCredential(node)) {
		return undefined;
	}
	return contexts.credentialContextsOf(node).find(c => !(c.handedTo && PromptValue.test(value)));
}

export const NO_LEAKED_CREDENTIALS = {
	createSearch:        () => Q.filter(VertexType.Value),
	processSearchResult: async(elements, config, data): Promise<{ results: NoLeakedCredentialsResult[], '.meta': NoLeakedCredentialsMetadata }> => {
		const namePattern  = sharedRegex(config.credentialNamePattern, true);
		const valuePattern = sharedRegex(config.credentialValuePattern);
		const normalize = await data.normalize();
		const dfg = (await data.dataflow()).graph;
		const contexts = new CredentialContexts(dfg, normalize.idMap, sharedRegex(config.credentialCallPattern, true), namePattern,
			new Set<BrandedIdentifier>(data.inspectContext().env.builtInIndex.pure.flatMap((p): BrandedIdentifier[] => [Identifier.getName(p), Identifier.toString(p)])));
		let totalChecked = 0;
		const results = new Map<NodeId, NoLeakedCredentialsResult>();
		for(const element of elements.getElements()) {
			const node = element.node;
			if(!RString.is(node)) {
				continue;
			}
			totalChecked++;
			if(DfgVertex.isVariableDefinition(dfg.getVertex(node.info.id))) {
				continue;
			}
			const leaking = leakingContext(node, contexts, valuePattern);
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
