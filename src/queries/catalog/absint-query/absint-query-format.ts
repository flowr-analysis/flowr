import Joi from 'joi';
import { queryHeader } from '../../query-print';
import { DataFrameShapeAnalysis } from '../../../abstract-interpretation/data-frame/shape-inference';
import { AbstractDomain } from '../../../abstract-interpretation/domains/abstract-domain';
import { BottomSymbol, TopSymbol } from '../../../abstract-interpretation/domains/lattice';
import type { MultiValueDomain, MultiValueStateDomain } from '../../../abstract-interpretation/domains/multi-value-state-domain';
import type { AbstractProduct } from '../../../abstract-interpretation/domains/partial-product-domain';
import type { StateDomain } from '../../../abstract-interpretation/domains/state-domain';
import type { ReplOutput } from '../../../cli/repl/commands/repl-main';
import type { CommandCompletions } from '../../../cli/repl/completion';
import { lastCriterionFragment, queryLineCode, sliceCriteriaParser } from '../../../cli/repl/parser/slice-query-parser';
import type { FlowrConfig } from '../../../config';
import type { NodeId } from '../../../r-bridge/lang-4.x/ast/model/processing/node-id';
import { fileProtocol } from '../../../r-bridge/retriever';
import { SlicingCriterion, type SlicingCriteria } from '../../../slicing/criterion/parse';
import { isNotUndefined } from '../../../util/assert';
import { Record } from '../../../util/record';
import { type BasicQueryData, type BaseQueryFormat, type BaseQueryResult, invalidQueryLine } from '../../base-query-format';
import type { ParsedQueryLine, QueryResults, SupportedQuery } from '../../query';
import { AbstractInterpreter, type AbsintAnalysis } from '../../../abstract-interpretation/absint-inference';
import { log } from '../../../util/log';
import { metaSince } from '../../query-meta';

/** Executes the given abstract interpretation queries using the provided analyzer. */
export async function executeAbsintQuery<AbsintType extends AbsintQueryType>({ analyzer }: BasicQueryData, queries: readonly AbsintQuery<AbsintType>[]): Promise<AbsintQueryResult<AbsintType>> {
	if(queries.length === 0 || queries.some(query => query.inference !== queries[0].inference)) {
		throw new Error('The inference types of bundled abstract interpretation queries must be the same.');
	}
	const inference = AbsintQueryInferences[queries[0].inference];
	const ast = await analyzer.normalize();
	const dfg = (await analyzer.dataflow()).graph;
	const cfg = await analyzer.controlflow();

	const start = Date.now();
	const analysis = inference.create() as unknown as AbsintAnalysis<AbsintQueryDomains<AbsintType>>;
	const interpreter = new AbstractInterpreter({ controlFlow: cfg, dfg, normalizedAst: ast, ctx: analyzer.inspectContext() }, analysis);
	interpreter.start();

	const whole = queries.some(query => query.criteria === undefined);
	const state = whole ? ('domain' in inference ? interpreter.getEndState(inference.domain) : interpreter.getEndState()) as AbsintQueryStateDomain<AbsintType> : undefined;
	if(state && queries.every(query => query.criteria === undefined)) {
		return { ...metaSince(start), result: state };
	}
	/* batched with queries naming criteria, the end state is given for every node it holds */
	const result = new Map<SlicingCriterion, AbsintQueryDomain<AbsintType> | undefined>(state?.entries().map(([id, value]) => [SlicingCriterion.fromId(id), value as AbsintQueryDomain<AbsintType>]));

	for(const query of queries) {
		for(const criterion of query.criteria ?? []) {
			if(result.has(criterion)) {
				log.warn('Duplicate criterion in abstract interpretation query:', query.criteria);
				continue;
			}
			try {
				const nodeId = SlicingCriterion.parse(criterion, ast.idMap);
				const value = ('domain' in inference ? interpreter.getAbstractValue(nodeId, inference.domain) : interpreter.getAbstractValue(nodeId)) as AbsintQueryDomain<AbsintType>;
				result.set(criterion, value);
			} catch(err) {
				console.error(err instanceof Error ? err.message : err);
			}
		}
	}

	return { ...metaSince(start), result: result };
}

export interface AbsintQuery<AbsintType extends AbsintQueryType = AbsintQueryType> extends BaseQueryFormat {
	readonly type:      'absint';
	readonly inference: AbsintType;
	readonly criteria?: SlicingCriteria;
}

export interface AbsintQueryResult<AbsintType extends AbsintQueryType = AbsintQueryType> extends BaseQueryResult {
	result: AbsintQueryStateDomain<AbsintType> | Map<SlicingCriterion, AbsintQueryDomain<AbsintType> | undefined>
}

/**
 * An abstract interpretation analysis supported by the abstract interpretation query,
 * consisting of a factory creating the analysis and the name of the abstract domain of the analysis to return the inferred values for.
 */
interface AbsintQueryInference<Domains extends AbstractProduct = AbstractProduct> {
	/** Creates the abstract interpretation analysis to perform */
	readonly create:  () => AbsintAnalysis<Domains>;
	/** The name of the abstract domain of the analysis to return the inferred abstract values for */
	readonly domain?: keyof Domains & string;
}

export const AbsintQueryInferences = {
	'df-shape': { create: () => new DataFrameShapeAnalysis({ trackOperations: false }), domain: 'dataFrame' }
} as const satisfies Record<string, AbsintQueryInference>;

export type AbsintQueryType = keyof typeof AbsintQueryInferences;

/** The abstract domains of the analysis performed by an abstract interpretation query */
export type AbsintQueryDomains<AbsintType extends AbsintQueryType = AbsintQueryType> =
	ReturnType<typeof AbsintQueryInferences[AbsintType]['create']> extends AbsintAnalysis<infer Domains> ? Domains : never;

export type AbsintQueryStateDomain<AbsintType extends AbsintQueryType = AbsintQueryType> =
	typeof AbsintQueryInferences[AbsintType] extends { domain: string } ? StateDomain<AbsintQueryDomains<AbsintType>[typeof AbsintQueryInferences[AbsintType]['domain']]> : MultiValueStateDomain<Partial<AbsintQueryDomains<AbsintType>>>;

export type AbsintQueryDomain<AbsintType extends AbsintQueryType = AbsintQueryType> =
	typeof AbsintQueryInferences[AbsintType] extends { domain: string } ? AbsintQueryDomains<AbsintType>[typeof AbsintQueryInferences[AbsintType]['domain']] : MultiValueDomain<Partial<AbsintQueryDomains<AbsintType>>>;

function absintQueryCompleter(line: readonly string[], startingNewArg: boolean, _config: FlowrConfig): CommandCompletions {
	if(line.length === 0 || (line.length === 1 && !startingNewArg)) {
		return { completions: Record.keys(AbsintQueryInferences).map(type => `${type} `) };
	} else if((line.length === 1 && startingNewArg) || (line.length === 2 && line[1].length === 0)) {
		return { completions: ['(', '""', fileProtocol] };
	} else if(line.length === 2 && !startingNewArg && line[1].startsWith('(') && !line[1].endsWith(')') && !line[1].endsWith(';')) {
		const criteria = sliceCriteriaParser(line[1] + ')');

		if(criteria !== undefined && criteria.length > 0 && criteria.every(SlicingCriterion.isValid)) {
			return { completions: [';', ') '], argumentPart: '' };
		}
		const fragment = lastCriterionFragment(line[1]);

		if(/^\d+$/.test(fragment)) {
			return { completions: [`${fragment}@`, `${fragment}:`, `${fragment}~`], argumentPart: fragment };
		}
	} else if((line.length === 2 && startingNewArg) || (line.length === 3 && line[2].length === 0)) {
		return { completions: ['""', fileProtocol] };
	} else if((line.length === 2 && fileProtocol.startsWith(line[1])) || (line.length === 3 && fileProtocol.startsWith(line[2]))) {
		return { completions: [fileProtocol] };
	}
	return { completions: [] };
}

function absintQueryLineParser(output: ReplOutput, line: readonly string[], _config: FlowrConfig): ParsedQueryLine<'absint'> {
	const type = (line[0] ?? '').toLowerCase();

	if(!Record.has(AbsintQueryInferences, type)) {
		return invalidQueryLine(output, `Invalid inference type "${type}", must be one of ${Record.keys(AbsintQueryInferences).map(type => `"${type}"`).join(', ')}`);
	}
	const criteria = sliceCriteriaParser(line[1]);

	if(criteria !== undefined && !criteria.every(SlicingCriterion.isValid)) {
		return invalidQueryLine(output, `Invalid slicing criteria "${line[1]}"`);
	}
	const code = queryLineCode(line, criteria ? 2 : 1);

	return { query: { type: 'absint', inference: type, criteria: criteria }, rCode: code };
}

export const AbsintQueryDefinition = {
	title:           'Abstract Interpretation Query',
	executor:        executeAbsintQuery,
	asciiSummarizer: (formatter, _analyzer, queryResults, result) => {
		const out = queryResults as QueryResults<'absint'>['absint'];
		result.push(queryHeader('absint', formatter, out['.meta'].timing));

		if(out.result instanceof AbstractDomain) {
			if(out.result.isBottom()) {
				result.push(`   ╰ state: ${BottomSymbol}`);
				return true;
			} else if(out.result.isTop()) {
				result.push(`   ╰ state: ${TopSymbol}`);
				return true;
			}
		}
		const entries = out.result instanceof Map ? out.result.entries().toArray() : out.result.entries();

		result.push(...entries.slice(0, 51).map(([key, domain]) => {
			const criterion = SlicingCriterion.isValid(key) ? key : SlicingCriterion.fromId(key);
			return `   ╰ ${criterion}: ${domain?.toString()}`;
		}));

		if(entries.length > 50) {
			result.push('   ╰ ... (see JSON)');
		}
		return true;
	},
	jsonFormatter: (queryResults: BaseQueryResult): object => {
		const { result, ...out } = queryResults as QueryResults<'absint'>['absint'];

		if(result instanceof AbstractDomain && result.isNotValue()) {
			return { result: result.toJSON(), ...out };
		}
		const entries = result instanceof Map ? result.entries().toArray() : result.entries();
		const json = Object.fromEntries(entries.map(([key, domain]) => [key, domain?.toJSON() ?? null]));

		return { result: json, ...out };
	},
	completer: absintQueryCompleter,
	fromLine:  absintQueryLineParser,
	syntax:    '@absint <inference> [(<crit>;...)] <code | file://path>',
	schema:    Joi.object({
		type:      Joi.string().valid('absint').required().description('The type of the query.'),
		inference: Joi.string().valid(...Record.keys(AbsintQueryInferences)).required().description('The type of abstract interpretation inference.'),
		criteria:  Joi.array().items(Joi.string()).optional().description('The slicing criteria of the nodes to get the inferred abstract values for. Without them, the answer is the state at the end of the program, given per node (as `$id`) if batched with queries naming criteria.')
	}).description('The abstract interpretation query retrieves inferred abstract values'),
	examples: [
		{
			title:       'The shape of a data frame',
			description: 'The `df-shape` inference tracks the columns and rows of data frames. Without criteria, the answer is the state at the end of the program: `d` has the one column `a` and three rows.',
			code:        'd <- data.frame(a = 1:3)',
			query:       { type: 'absint', inference: 'df-shape' }
		},
		{
			title:       'The shape at a chosen point',
			description: '`criteria` restricts the answer to the nodes named, here the `d` that `print` reads.',
			code:        'd <- data.frame(a = 1:3)\nprint(d)',
			query:       { type: 'absint', inference: 'df-shape', criteria: ['2@d'] }
		}
	],
	flattenInvolvedNodes: (queryResults: BaseQueryResult): NodeId[] => {
		const out = queryResults as QueryResults<'absint'>['absint'];
		const entries = out.result instanceof Map ? out.result.entries().toArray() : out.result.entries();

		return entries.filter(([, value]) => isNotUndefined(value)).map(([key]) => key);
	},
} as const satisfies SupportedQuery<'absint'>;
