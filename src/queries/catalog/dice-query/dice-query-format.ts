import { type BaseQueryFormat, type BaseQueryResult, invalidQueryLine } from '../../base-query-format';
import type { SlicingCriteria } from '../../../slicing/criterion/parse';
import type { ParsedQueryLine, SupportedQuery } from '../../query';
import type { ReplOutput } from '../../../cli/repl/commands/repl-main';
import type { CommandCompletions } from '../../../cli/repl/completion';
import type { FlowrConfig } from '../../../config';
import { SharedSliceFlags, diceCriteriaParser, queryLineCode, sliceFlagCompletions, sliceQueryOptionsParser, warnAboutSliceFlags } from '../../../cli/repl/parser/slice-query-parser';
import { type SliceQueryOptions, SliceQueryOptionsSchema, sliceResultKeys } from '../slice-query-options';
import { queryAlias } from '../../query-alias';
import { StaticSliceQueryDefinition, type StaticSliceQueryResult } from '../static-slice-query/static-slice-query-format';

/** Alias of the {@link StaticSliceQuery} with `from`, calling its `criteria` `to`. */
export interface DiceQuery extends BaseQueryFormat, SliceQueryOptions {
	readonly type: 'dice';
	/** Slicing criteria for the start of the dice (forward slice seeds) */
	readonly from: SlicingCriteria;
	/** Slicing criteria for the end of the dice (backward slice seeds) */
	readonly to:   SlicingCriteria;
}

export interface DiceQueryResult extends BaseQueryResult {
	results: StaticSliceQueryResult['results']
}

const diceFormat = '(from1;from2->to1;to2)';

function diceQueryLineParser(output: ReplOutput, line: readonly string[], _config: FlowrConfig): ParsedQueryLine<'dice'> {
	const parsed = diceCriteriaParser(line[0]);
	if(!parsed) {
		return invalidQueryLine(output, `Invalid dice query format. Expected ${diceFormat}, e.g. (2@x->12@x) or (1@a;2@b->5@c).`);
	}
	warnAboutSliceFlags(output, line[0], SharedSliceFlags);
	return { query: [{ type: 'dice', from: parsed.from, to: parsed.to, ...sliceQueryOptionsParser(line[0]) }], rCode: queryLineCode(line) };
}

function diceQueryCompleter(line: readonly string[], startingNewArg: boolean, _config: FlowrConfig): CommandCompletions {
	if(line.length === 0) {
		return { completions: ['('] };
	}
	if(startingNewArg || line.length !== 1) {
		return { completions: [] };
	}
	const arg = line[0];
	const flags = sliceFlagCompletions(arg, SharedSliceFlags);
	if(flags) {
		return flags;
	}
	const hasArrow = arg.includes('->');
	const side = hasArrow ? arg.slice(arg.indexOf('->') + 2) : arg.slice(1);
	const fragment = side.slice(side.lastIndexOf(';') + 1);
	if(/^\d+$/.test(fragment)) {
		return { completions: [`${arg}@`], argumentPart: arg };
	}
	if(/^\d+@\w+$/.test(fragment)) {
		return { completions: [hasArrow ? `${arg}) ` : `${arg}->`], argumentPart: arg };
	}
	return { completions: [] };
}

export const DiceQueryDefinition = {
	...queryAlias<DiceQuery, DiceQueryResult, typeof StaticSliceQueryDefinition>({
		type:    'dice',
		title:   'Dice Query',
		aliasOf: { type: 'static-slice' },
		of:      StaticSliceQueryDefinition,
		note:    'between `from` and its `criteria`, here called `to`',
		options: {
			from: StaticSliceQueryDefinition.schema.extract('from').required(),
			to:   StaticSliceQueryDefinition.schema.extract('criteria'),
			...SliceQueryOptionsSchema
		},
		toQueries: queries => {
			const keys = sliceResultKeys(queries, ({ from, to }) => `${from.join(',')}->${to.join(',')}`);
			return queries.map(({ to, ...query }, i) => ({ ...query, criteria: to, name: keys[i] }));
		},
		toResult: ({ results }) => ({ results })
	}),
	perQueryResults: true,
	fromLine:        diceQueryLineParser,
	completer:       diceQueryCompleter,
	syntax:          `@dice (<crit>;...->crit;...)[${SharedSliceFlags.map(f => f.flag).join('')}] <code | file://path>`
} as const satisfies SupportedQuery<'dice'>;
