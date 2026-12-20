import { assert, test } from 'vitest';
import { build, graphOf, inline } from './util';
import type { FlowrAnalyzer } from '../../../../src/project/flowr-analyzer';

type Config = Parameters<FlowrAnalyzer['updateConfig']>[0];
interface State {
	readonly files:    Readonly<Record<string, string>>;
	readonly requests: readonly string[];
	readonly config?:  Config;
}
interface Mutation {
	readonly name:  string;
	readonly from:  State;
	readonly apply: (a: FlowrAnalyzer) => void;
	readonly to:    State;
}
interface Fingerprint {
	readonly df: string;
	readonly nf: string;
	readonly cf: string;
	readonly cg: string;
	readonly q:  string;
	readonly d:  string;
}

const SourceA = 'library(stats)\nsource("b.R")\nq <- w + 1\nf <- function(x) x\ny <- f(q)';
const ChangedA = 'library(stats)\nsource("b.R")\nq <- w + 2\nf <- function(x) x\ny <- f(q)';
const SourceC = 'k <- 3';
const SourceB = 'w <- 5';
const CallQuery = [{ type: 'call-context', callName: '^f$' }] as const;
const DeriveKey = {};

const FULL = { 'a.R': SourceA, 'c.R': SourceC, 'b.R': SourceB } as const;

const MUTATIONS: readonly Mutation[] = [
	{
		name:  'addFile b.R (sourced file appears)',
		from:  { files: { 'a.R': SourceA, 'c.R': SourceC }, requests: ['a.R'] },
		apply: a => a.addFile(inline('b.R', SourceB)),
		to:    { files: { 'a.R': SourceA, 'c.R': SourceC, 'b.R': SourceB }, requests: ['a.R'] }
	},
	{
		name:  'updateFile a.R content',
		from:  { files: FULL, requests: ['a.R'] },
		apply: a => a.updateFile('a.R', ChangedA),
		to:    { files: { ...FULL, 'a.R': ChangedA }, requests: ['a.R'] }
	},
	{
		name:  'addRequest c.R',
		from:  { files: FULL, requests: ['a.R'] },
		apply: a => a.addRequest('c.R'),
		to:    { files: FULL, requests: ['a.R', 'c.R'] }
	},
	{
		name:  'updateFile b.R content (inline, requested)',
		from:  { files: FULL, requests: ['a.R', 'c.R'] },
		apply: a => a.updateFile('b.R', 'w <- 6'),
		to:    { files: { ...FULL, 'b.R': 'w <- 6' }, requests: ['a.R', 'c.R'] }
	},
	{
		name:  'file invalidate b.R without content change',
		from:  { files: FULL, requests: ['a.R', 'c.R'] },
		apply: a => a.updateFile('b.R'),
		to:    { files: FULL, requests: ['a.R', 'c.R'] }
	},
	{
		name:  'updateConfig ignoreSourceCalls',
		from:  { files: FULL, requests: ['a.R'] },
		apply: a => a.updateConfig({ ignoreSourceCalls: true }),
		to:    { files: FULL, requests: ['a.R'], config: { ignoreSourceCalls: true } }
	},
	{
		name:  'resetConfig',
		from:  { files: FULL, requests: ['a.R'], config: { ignoreSourceCalls: true } },
		apply: a => a.resetConfig(),
		to:    { files: FULL, requests: ['a.R'] }
	},
	{
		name:  'updateFile a.R adds a library call',
		from:  { files: FULL, requests: ['a.R'] },
		apply: a => a.updateFile('a.R', 'library(utils)\n' + ChangedA),
		to:    { files: { ...FULL, 'a.R': 'library(utils)\n' + ChangedA }, requests: ['a.R'] }
	},
	{
		name:  'reset without re-adding anything',
		from:  { files: FULL, requests: ['a.R'] },
		apply: a => a.reset(),
		to:    { files: {}, requests: [] }
	},
	{
		name:  'reset then re-add',
		from:  { files: FULL, requests: ['a.R'] },
		apply: a => {
			a.reset();
			a.addFile(inline('a.R', SourceA), inline('b.R', 'w <- 9'));
			a.addRequest('a.R');
		},
		to: { files: { 'a.R': SourceA, 'b.R': 'w <- 9' }, requests: ['a.R'] }
	}
];

const PENDING: Readonly<Record<string, (a: FlowrAnalyzer) => Promise<unknown>>> = {
	dataflow:    a => a.dataflow(),
	normalize:   a => a.normalize(),
	controlflow: a => a.controlflow(),
	callGraph:   a => a.callGraph(),
	query:       a => a.query([...CallQuery]),
	derive:      a => a.derive(DeriveKey, async() => JSON.stringify(await graphOf(a)))
};

/** every microtask count up to 30, so a change lands between any two steps of a computation */
const DELAYS: readonly (number | 'timer')[] = [...Array.from({ length: 31 }, (_, i) => i), 'timer'];

async function setup(s: State, incremental: boolean): Promise<FlowrAnalyzer> {
	const a = await build(incremental);
	if(s.config) {
		a.updateConfig(s.config);
	}
	if(Object.keys(s.files).length > 0) {
		a.addFile(...Object.entries(s.files).map(([p, c]) => inline(p, c)));
	}
	if(s.requests.length > 0) {
		a.addRequest(...s.requests);
	}
	return a;
}

/** the query meta data holds the wall-clock timing of the query */
function stableJson(value: unknown): string {
	return JSON.stringify(value, (k, v: unknown) => k === '.meta' || k === 'timing' ? undefined : v);
}

function snippet(want: string, got: string): string {
	let i = 0;
	while(i < want.length && want[i] === got[i]) {
		i++;
	}
	return `want ...${want.slice(Math.max(0, i - 80), i + 120)}... got ...${got.slice(Math.max(0, i - 80), i + 120)}...`;
}

async function tick(d: number | 'timer'): Promise<void> {
	if(d === 'timer') {
		await new Promise(resolve => setTimeout(resolve, 0));
		return;
	}
	for(let i = 0; i < d; i++) {
		await Promise.resolve();
	}
}

/** the answer of a step, or how it failed (an analysis without requests throws) */
async function answer(step: () => Promise<string>): Promise<string> {
	try {
		return await step();
	} catch(e) {
		return `throws ${(e as Error).name}`;
	}
}

async function fingerprint(a: FlowrAnalyzer): Promise<Fingerprint> {
	return {
		df: await answer(async() => JSON.stringify(await graphOf(a))),
		nf: await answer(async() => JSON.stringify([...(await a.normalize()).idMap.entries()].map(([id, n]) => [id, n.lexeme, n.type]))),
		cf: await answer(async() => JSON.stringify(await a.controlflow())),
		cg: await answer(async() => JSON.stringify(await a.callGraph())),
		q:  await answer(async() => stableJson(await a.query([...CallQuery]))),
		d:  await answer(async() => JSON.stringify(await a.derive(DeriveKey, async() => JSON.stringify(await graphOf(a)))))
	};
}

for(const m of MUTATIONS) {
	for(const kind of Object.keys(PENDING)) {
		for(const warm of [false, true]) {
			for(const inc of [false, true]) {
				test(`${m.name}: pending ${kind} (${warm ? 'warm' : 'cold'} cache, ${inc ? 'incremental' : 'plain'}) must not leak old state`, { timeout: 120_000 }, async() => {
					const expected = await fingerprint(await setup(m.to, inc));
					const expectedAgain = await fingerprint(await setup(m.to, inc));
					for(const key of Object.keys(expected) as (keyof Fingerprint)[]) {
						if(expected[key] !== expectedAgain[key]) {
							throw new Error(`fresh analyzer is not deterministic for ${key}: ${snippet(expected[key], expectedAgain[key])}`);
						}
					}
					const failures: string[] = [];
					for(const delay of DELAYS) {
						const a = await setup(m.from, inc);
						if(warm) {
							await a.dataflow();
						}
						const pending = PENDING[kind](a).then(() => undefined, () => undefined);
						await tick(delay);
						m.apply(a);
						await pending;
						const first = await fingerprint(a);
						const second = await fingerprint(a);
						for(const [label, got] of [['first', first], ['second', second]] as const) {
							for(const key of Object.keys(expected) as (keyof Fingerprint)[]) {
								if(got[key] !== expected[key]) {
									failures.push(`delay=${delay} ${label} await: ${key} differs from fresh: ${snippet(expected[key], got[key])}`);
								}
							}
						}
					}
					assert.deepStrictEqual(failures, []);
				});
			}
		}
	}
}
