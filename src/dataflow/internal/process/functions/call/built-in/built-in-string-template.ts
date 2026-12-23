import type { DataflowProcessorInformation } from '../../../../../processor';
import type { DataflowInformation } from '../../../../../info';
import { processKnownFunctionCall } from '../known-call-handling';
import { requestFromInput } from '../../../../../../r-bridge/retriever';
import { sourcedDeterministicCountingIdGenerator, type ParentInformation } from '../../../../../../r-bridge/lang-4.x/ast/model/processing/decorate';
import { type PotentiallyEmptyRArgument, EmptyArgument } from '../../../../../../r-bridge/lang-4.x/ast/model/nodes/r-function-call';
import { RArgument } from '../../../../../../r-bridge/lang-4.x/ast/model/nodes/r-argument';
import { Identifier } from '../../../../../environments/identifier';
import type { RSymbol } from '../../../../../../r-bridge/lang-4.x/ast/model/nodes/r-symbol';
import type { NodeId } from '../../../../../../r-bridge/lang-4.x/ast/model/processing/node-id';
import { handleUnknownSideEffect } from '../../../../../graph/unknown-side-effect';
import { BuiltInProcName } from '../../../../../environments/built-in-proc-name';
import { mergeSourced, sourceRequest } from './built-in-source';
import { linkInputs } from '../../../../linker';
import { NodeValue } from '../../../../../eval/resolve/node-value';
import { RString } from '../../../../../../r-bridge/lang-4.x/ast/model/nodes/r-string';

/** Arguments naming the scope the template runs against, which we cannot follow. */
const RedirectingParameters = ['.envir', '.x', '.data'];
/** cli markup: `{.cls text}` styles its content, so the class is no expression but the content may hold some. */
const Markup = /^\.[A-Za-z][\w.-]*[\s]/;

export interface StringTemplateConfiguration {
	/** what opens an interpolation, `{` unless given */
	readonly open?:   string
	/** what closes it, `}` unless given */
	readonly close?:  string
	/** whether `{.cls ...}` styles its content instead of evaluating it, as cli does */
	readonly markup?: boolean
}

/**
 * The R expressions a template interpolates. A doubled delimiter escapes it, delimiters nest, and one inside a
 * string is literal, so this walks the template. With `markup`, `{.cls ...}` contributes its content instead.
 */
export function interpolationsOf(template: string, open: string, close: string, markup = false): readonly string[] {
	const found: string[] = [];
	let at = 0;
	while(at < template.length) {
		if(template.startsWith(open + open, at)) {
			at += 2 * open.length;
			continue;
		} else if(!template.startsWith(open, at)) {
			at += 1;
			continue;
		}
		const from = at + open.length;
		if(close === '') {
			/* no closing delimiter, as `rprintf` uses `$name`: the interpolation is just the identifier that follows */
			const match = /^[A-Za-z._][A-Za-z0-9._]*/.exec(template.slice(from));
			if(match) {
				found.push(match[0]);
				at = from + match[0].length;
			} else {
				at = from;
			}
			continue;
		}
		let depth = 1, quote: string | undefined = undefined, i = from;
		for(; i < template.length && depth > 0; i++) {
			const c = template[i];
			if(quote !== undefined) {
				quote = c === '\\' ? (i++, quote) : c === quote ? undefined : quote;
			} else if(c === '"' || c === '\'' || c === '`') {
				quote = c;
			} else if(template.startsWith(open, i)) {
				depth++;
				i += open.length - 1;
			} else if(template.startsWith(close, i)) {
				depth--;
				i += close.length - 1;
			}
		}
		if(depth === 0) {
			const content = template.slice(from, i - close.length);
			if(markup && Markup.test(content)) {
				found.push(...interpolationsOf(content, open, close, markup));
			} else {
				found.push(content);
			}
		}
		at = i;
	}
	return found;
}

/** The argument given under `name`, `undefined` if the call does not name it. */
function namedArgument<Info>(args: readonly PotentiallyEmptyRArgument<Info>[], name: string): RArgument<Info> | undefined {
	return args.find((a): a is RArgument<Info> => a !== EmptyArgument && a.name !== undefined
		&& Identifier.getName(a.name.content) === name);
}

/** The string a named argument spells out, `undefined` unless it is a literal. */
function literalOf<Info>(args: readonly PotentiallyEmptyRArgument<Info>[], name: string): string | undefined {
	const value = namedArgument(args, name)?.value;
	return RString.is(value) ? value.content.str : undefined;
}

/**
 * Processes a call whose string arguments are templates carrying R code, as `glue` and `cli` use them.
 * The code runs where the call is, reading and writing like anything written there, so that is how it is
 * analyzed. A template pointed at another scope is marked unknown, and only reads what is visible here.
 */
export function processStringTemplate<OtherInfo>(
	name: RSymbol<OtherInfo & ParentInformation>,
	args: readonly PotentiallyEmptyRArgument<OtherInfo & ParentInformation>[],
	rootId: NodeId,
	data: DataflowProcessorInformation<OtherInfo & ParentInformation>,
	config: StringTemplateConfiguration
): DataflowInformation {
	const { information } = processKnownFunctionCall({ name, args, rootId, data, origin: BuiltInProcName.StringTemplate });
	/* these are only ever given by name, and matching them positionally would swallow the template itself */
	const redirected = RedirectingParameters.some(p => namedArgument(args, p) !== undefined);
	if(redirected) {
		handleUnknownSideEffect(information.graph, information.environment, rootId);
	}
	const open = literalOf(args, '.open') ?? config.open ?? '{';
	const close = literalOf(args, '.close') ?? config.close ?? '}';

	const results: DataflowInformation[] = [];
	for(const arg of args) {
		const template = RArgument.isEmpty(arg) || arg.name !== undefined ? undefined : arg.value;
		if(template === undefined) {
			continue;
		}
		/* a template held in a variable or pasted together is read as far as its value is known */
		const texts = RString.is(template) ? [template.content.str] : NodeValue.stringsOf(template.info.id, data) ?? [];
		/* one generator for the whole template so its interpolations do not collide on the same ids */
		const generator = sourcedDeterministicCountingIdGenerator(`${name.lexeme}::${template.info.id}`);
		for(const code of texts.flatMap(text => interpolationsOf(text, open, close, config.markup))) {
			const result = sourceRequest(rootId, requestFromInput(code), data, information, false, generator, true);
			/* the template stands where the call does, so what it leaves open resolves against the bindings here */
			linkInputs([...result.in, ...result.unknownReferences], data.environment, [], result.graph, false);
			results.push(result);
		}
	}
	const merged = mergeSourced(information, results);
	/* what such a template writes, it writes elsewhere */
	return redirected ? { ...merged, environment: information.environment, out: information.out } : merged;
}
