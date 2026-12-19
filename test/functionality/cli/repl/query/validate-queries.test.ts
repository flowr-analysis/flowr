import { describe, expect, test } from 'vitest';
import { QueriesSchema, queryErrors, type Query } from '../../../../../src/queries/query';
import { validateQueries } from '../../../../../src/cli/repl/commands/repl-query';
import { standardReplOutput, type ReplOutput } from '../../../../../src/cli/repl/commands/repl-main';
import { label } from '../../../_helper/label';

function capture(): { output: ReplOutput, errors: string[] } {
	const errors: string[] = [];
	return {
		errors,
		output: { formatter: standardReplOutput.formatter, stdout: () => {}, stderr: (m: string) => errors.push(m) }
	};
}

describe('validateQueries', () => {
	test(label('rejects a name that only exists on Object.prototype without crashing', [], ['other']), () => {
		expect(validateQueries(capture().output, [null as unknown as Query])).toBe(false);
		for(const type of ['toString', 'constructor', 'hasOwnProperty', 'valueOf']) {
			const { output, errors } = capture();
			expect(validateQueries(output, [{ type } as unknown as Query])).toBe(false);
			expect(errors.join('\n')).toContain('Unknown query type');
		}
	});

	test(label('reports the missing field and a template for a known query type', [], ['other']), () => {
		const { output, errors } = capture();
		expect(validateQueries(output, [{ type: 'call-context' } as unknown as Query])).toBe(false);
		expect(errors.join('\n')).toContain('"callName" is required');
		expect(errors.join('\n')).toContain('Template:');
		expect(errors.join('\n')).toContain(':query @call-context <name regex>');
	});

	test(label('names every mistake at once, to clients of the server too', [], ['other']), () => {
		const query = { type: 'happens-before', a: 1 } as unknown as Query;
		const { output, errors } = capture();
		expect(validateQueries(output, [query])).toBe(false);
		const { error } = QueriesSchema().validate([{ type: 'config' }, query]);
		for(const message of [errors.join('\n'), error?.message]) {
			expect(message).toContain('"a" must be a string');
			expect(message).toContain('"b" is required');
		}
		expect(error?.message).toContain('"1" is no valid query');
		expect(queryErrors({ type: 'dependncies' })).toEqual(['Unknown query type "dependncies", did you mean dependencies?']);
	});

	test(label('accepts a well-formed compound (virtual) query', [], ['other']), () => {
		const compound = {
			type:            'compound',
			query:           'call-context',
			commonArguments: { callName: 'mean' },
			arguments:       [{}]
		} as unknown as Query;
		const { output } = capture();
		expect(validateQueries(output, [compound])).toBe(true);
	});
});
