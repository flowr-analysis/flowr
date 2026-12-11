import { singleCriterionLineParser, type BaseQueryFormat, type BaseQueryResult } from '../../base-query-format';
import type { SlicingCriterion } from '../../../slicing/criterion/parse';
import { queryHeader } from '../../query-print';
import type { QueryResults, SupportedQuery } from '../../query';
import Joi from 'joi';
import type { NodeId } from '../../../r-bridge/lang-4.x/ast/model/processing/node-id';
import { InputTraceType, InputType, type InputClassifierConfig, type InputSources } from './simple-input-classifier';
import { criteriaQueryCompleter } from '../../../cli/repl/parser/slice-query-parser';
import { executeInputSourcesQuery } from './input-sources-query-executor';
import { SourceLocation } from '../../../util/range';
import { Q } from '../../../search/flowr-search-builder';
import { LintingResultCertainty } from '../../../linter/linter-format';
import { Record } from '../../../util/record';
import { computeReadFunctions } from '../dependencies-query/function-info/read-functions';
import { LinkedInputEntryPoints, LinkedInputObjects, narrowingFunctions } from './input-source-functions';
import { ArgProp, CallProp, FileInputProps, InputProps, SemanticCallTag } from '../../../dataflow/environments/built-in-props';
import type { ReadOnlyFlowrAnalyzerContext } from '../../../project/context/flowr-analyzer-context';
import type { ReadOnlyFlowrAnalyzerEnvironmentContext } from '../../../project/context/flowr-analyzer-environment-context';

export type InputSourcesQueryConfig = InputClassifierConfig;
/** Calculates provenance for all inputs and their transformations based on the `provenance` of a given function. */
export interface InputSourcesQuery extends BaseQueryFormat {
	readonly type:      'input-sources';
	/**
	 * One or more slicing criteria to analyze, each resolved independently and keyed by its criterion string in the result map;
	 * an array batches multiple lookups into a single round-trip. {@link SlicingCriterion.fromId}
	 */
	readonly criterion: SlicingCriterion | readonly SlicingCriterion[],
	readonly config?:   InputSourcesQueryConfig
}

/**
 * Which functions belong to which input type is stated with the functions themselves, in the built-in configuration
 * the analyzer registered (see {@link ReadOnlyFlowrAnalyzerEnvironmentContext#builtInDefinitions}):
 * a function that states its props and carries none of the {@link InputProps} derives its result from its arguments, the others bring in data of their own, and a {@link SemanticCallTag.Narrows} one with an {@link ArgProp.Bounds} parameter is classified by that argument alone. Add a function there (or override its props with your own built-in definitions) and it shows up here.
 */
export const defaultInputClassifierConfig = (ctx: ReadOnlyFlowrAnalyzerContext): InputClassifierConfig => ctx.env.derive(inputClassifierConfigOf);

function inputClassifierConfigOf(env: ReadOnlyFlowrAnalyzerEnvironmentContext): InputClassifierConfig {
	const builtIns = env.builtInIndex;
	return {
		[InputTraceType.Pure]:   builtIns.without(InputProps),
		[InputType.File]:        [...env.deriveFromDefinitions(computeReadFunctions).map(readFunction => readFunction.name), ...builtIns.withAll(FileInputProps)],
		[InputType.TempFile]:    builtIns.with(SemanticCallTag.TempFile),
		[InputType.Glob]:        builtIns.with(SemanticCallTag.Glob),
		[InputType.Network]:     Q.fromQuery({ type: 'linter', rules: ['network-functions'] }, LintingResultCertainty.Certain),
		[InputType.Random]:      Q.fromQuery({ type: 'linter', rules: ['seeded-randomness'] }),
		[InputType.System]:      builtIns.with(SemanticCallTag.Process),
		[InputType.Ffi]:         builtIns.with(CallProp.Ffi),
		[InputType.Lang]:        builtIns.with(CallProp.Lang),
		[InputType.Options]:     builtIns.with([CallProp.Ambient, SemanticCallTag.LoadsPackage, SemanticCallTag.ChecksPackage]),
		[InputType.CommandLine]: builtIns.with(SemanticCallTag.CommandLine),
		[InputType.User]:        builtIns.with(SemanticCallTag.User),
		[InputType.Unknown]:     builtIns.with(CallProp.NonDet),
		evaluating:              builtIns.with(SemanticCallTag.Eval),
		editing:                 builtIns.with(SemanticCallTag.Edits),
		templates:               builtIns.params(ArgProp.Injectable).map(p => ({ call: p.call, argName: p.name, argIdx: p.index })),
		linkedObjects:           LinkedInputObjects,
		linkedEntryPoints:       LinkedInputEntryPoints,
		narrowing:               narrowingFunctions(builtIns)
	};
}

export interface InputSourcesQueryResult extends BaseQueryResult {
	/** For each query key, a list of classified input sources (each with id and all traces) */
	results: Record<string, InputSources>
}

export const InputSourcesDefinition = {
	title:           'Input Sources Query',
	executor:        executeInputSourcesQuery,
	asciiSummarizer: async(formatter, analyzer, queryResults, result) => {
		const out = queryResults as QueryResults<'input-sources'>['input-sources'];
		result.push(queryHeader('input-sources', formatter, out['.meta'].timing));
		const nast = (await analyzer.normalize()).idMap;
		for(const [key, sources] of Object.entries(out.results)) {
			result.push(`   ╰ Input Sources for ${key}`);
			for(const { id, trace, types, name, value, declaredAt } of sources) {
				const kNode = nast.get(id);
				const kLoc = kNode ? SourceLocation.format(SourceLocation.fromNode(kNode)) : 'unknown location';
				const nameStr  = name  !== undefined ? `, name: ${name}` : '';
				const valueStr = value !== undefined ? `, value: ${JSON.stringify(value)}` : '';
				const declStr  = declaredAt ? `, declared at: ${declaredAt.map(d => {
					const dNode = nast.get(d);
					return dNode ? SourceLocation.format(SourceLocation.fromNode(dNode)) : String(d);
				}).join(', ')}` : '';
				result.push(
					`           ╰ ${kLoc} (id: ${id}), type: ${JSON.stringify(types)}, trace: ${trace}${nameStr}${valueStr}${declStr}`
				);
			}
		}
		return true;
	},
	fromLine:  singleCriterionLineParser('input-sources', 'input sources'),
	completer: criteriaQueryCompleter,
	syntax:    '@input-sources (<criterion>) <code | file://path>',
	schema:    Joi.object({
		type:      Joi.string().valid('input-sources').required().description('The type of the query.'),
		criterion: Joi.alternatives(Joi.string(), Joi.array().items(Joi.string())).required().description('The slicing criterion or array of criteria to use.'),
		config:    Joi.object({
			[InputTraceType.Pure]:   Joi.array().items(Joi.string()).optional().description('Deterministic/pure functions: functions that preserve constantness of their inputs (e.g., arithmetic, parse).'),
			[InputType.File]:        Joi.array().items(Joi.string()).optional().description('Functions that read from the filesystem and produce data (e.g., read.csv, readRDS).'),
			[InputType.TempFile]:    Joi.array().items(Joi.string()).optional().description('Functions that produce a temporary file path, which on its own touches no file system (e.g., tempfile, tempdir).'),
			[InputType.Glob]:        Joi.array().items(Joi.string()).optional().description('Functions that answer with the paths they match at run time (e.g., list.files, Sys.glob).'),
			[InputType.Network]:     Joi.array().items(Joi.string()).optional().description('Functions that fetch data from the network (e.g., download.file, url connections).'),
			[InputType.Random]:      Joi.array().items(Joi.string()).optional().description('Functions that produce randomness (e.g., runif, rnorm).'),
			[InputType.System]:      Joi.array().items(Joi.string()).optional().description('Functions that execute system commands (e.g., system, system2, shell, pipe).'),
			[InputType.Ffi]:         Joi.array().items(Joi.string()).optional().description('Functions that call native code via the R FFI (.C, .Call, .Fortran, .External, dyn.load).'),
			[InputType.Lang]:        Joi.array().items(Joi.string()).optional().description('Functions that produce language objects (e.g., substitute, quote, bquote, expression).'),
			[InputType.Options]:     Joi.array().items(Joi.string()).optional().description('Functions that access or set global options (e.g., options, getOption).'),
			[InputType.CommandLine]: Joi.array().items(Joi.string()).optional().description('Functions that hand back what the program was invoked with (e.g., commandArgs).'),
			[InputType.User]:        Joi.array().items(Joi.string()).optional().description('Functions that read interactive user input (e.g., file.choose, readline, menu, askYesNo).'),
			sanitizers:              Joi.array().items(Joi.string()).optional().description('Functions whose result counts as a derived constant whatever flows in (e.g., an escaping function).'),
			evaluating:              Joi.array().items(Joi.string()).optional().description('Functions that evaluate code or look up names at run time, whose result is unknown (e.g., eval, do.call, exists).'),
			editing:                 Joi.array().items(Joi.string()).optional().description('Functions that cut or replace parts of a string, undoing what a sanitizer escaped (e.g., gsub, substr).'),
			linkedObjects:           Joi.array().items(Joi.object({
				name:       Joi.string().required().description('Name of the object, e.g. input.'),
				type:       Joi.string().valid(...Record.values(InputType)).required().description('How reads of the object (or of its fields) are classified.'),
				withParams: Joi.array().items(Joi.string()).optional().description('Only link the object if the function binding it declares all of these parameters as well.')
			})).optional().description('Objects a framework provides without a definition in the code, e.g. shiny\'s input.'),
			linkedEntryPoints: Joi.array().items(Joi.object({
				call:    Joi.string().required().description('The call taking the function, e.g. shiny::shinyApp.'),
				argName: Joi.string().required().description('Name of the argument holding the function.'),
				argIdx:  Joi.number().required().description('Index of that argument when it is passed positionally.'),
				params:  Joi.array().items(Joi.string().allow(null)).required().description('Which linkedObject the framework binds to each parameter, by position.')
			})).optional().description('Calls that hand a function to a framework, which binds its objects to the parameters by position.')
		}).optional()
	}).description('Input Sources query definition'),
	examples: [
		{
			title:       'Where a value comes from',
			description: 'For the criterion, the answer lists the input sources it depends on. Look for the file read of `d`.',
			code:        'd <- read.csv("data.csv")\nprint(d)',
			query:       { type: 'input-sources', criterion: '2@d' }
		},
		{
			title:       'A reader of your own',
			description: '`config` adds functions to an input type. Here `load_data` counts as a file read, without it the source of `d` would be `unknown`.',
			code:        'd <- load_data("x.rds")\nprint(d)',
			query:       { type: 'input-sources', criterion: '2@d', config: { file: ['load_data'] } }
		}
	],
	flattenInvolvedNodes: (queryResults: BaseQueryResult) => {
		const flattened: NodeId[] = [];
		const out = queryResults as QueryResults<'input-sources'>['input-sources'];
		for(const obj of Object.values(out.results)) {
			for(const e of obj) {
				flattened.push(e.id);
			}
		}
		return flattened;
	}
} as const satisfies SupportedQuery<'input-sources'>;
