import { sig, Forced } from './shared-signatures';
import { fn, pkg } from './define-helpers';
import { PkgName } from '../identifier';
import { BuiltInProcName } from '../built-in-proc-name';
import { ArgProp, CallProp, SemanticCallTag } from '../built-in-props';
import type { AnyBuiltInDefinition } from '../built-in-config';

/** what a call sending `fun` to the workers of `cl` states, `fun` being its `at`th argument */
const sendsToCluster = (at: number, fun: string, sends: Record<string, number> = {}) => ({
	indexOfFunction:        at,
	nameOfFunctionArgument: fun,
	unquoteFunction:        true,
	props:                  CallProp.MayPure | CallProp.Concurrent,
	sig:                    sig({ cl: ArgProp.Handle, ...sends, [fun]: ArgProp.Callee, '...': ArgProp.Value })
});
/** what the functions of `parallel` that fork take behind the `...` for themselves */
const ForkArguments = { 'mc.preschedule': ArgProp.Flag, 'mc.set.seed': ArgProp.Flag, 'mc.silent': ArgProp.Flag, 'mc.cores': ArgProp.Forced, 'mc.cleanup': ArgProp.Flag, 'affinity.list': ArgProp.Forced } as const;
/** the functions `parallel` and `snow` share, by the name in either */
const cluster = (...names: string[]) => [...pkg(PkgName.Parallel, ...names), ...pkg(PkgName.Snow, ...names)];

/** The built-in definitions of parallel and asynchronous execution and processes. */
export const ParallelDefinitions = [
	/* a cluster runs its workers as R processes of their own, which every call handing it `cl` sends work to */
	fn([...cluster('makeCluster'), ...pkg(PkgName.Parallel, 'makePSOCKcluster', 'makeForkCluster'), ...pkg(PkgName.Snow, 'makeSOCKcluster', 'makeMPIcluster')], BuiltInProcName.Default,
		{ props: CallProp.Concurrent, tags: [SemanticCallTag.Process, SemanticCallTag.Opens], sig: sig({ '...': ArgProp.Value }) }),
	fn(cluster('stopCluster'), BuiltInProcName.Default,
		{ props: CallProp.Concurrent | CallProp.Invisible, tags: [SemanticCallTag.Closes], sig: sig({ cl: ArgProp.Handle }) }),
	fn(cluster('clusterApply', 'clusterApplyLB'), BuiltInProcName.Apply, sendsToCluster(2, 'fun', { x: ArgProp.Value })),
	fn([...cluster('parLapply'), ...pkg(PkgName.Parallel, 'parLapplyLB')], BuiltInProcName.Apply, sendsToCluster(2, 'fun', { X: ArgProp.Value })),
	fn([...cluster('parSapply'), ...pkg(PkgName.Parallel, 'parSapplyLB')], BuiltInProcName.Apply, sendsToCluster(2, 'FUN', { X: ArgProp.Value })),
	fn(cluster('parRapply', 'parCapply'), BuiltInProcName.Apply, sendsToCluster(2, 'FUN', { x: ArgProp.Value })),
	fn(cluster('parApply'), BuiltInProcName.Apply, sendsToCluster(3, 'FUN', { X: ArgProp.Value, MARGIN: 0 })),
	fn(cluster('clusterCall', 'clusterMap'), BuiltInProcName.Apply, sendsToCluster(1, 'fun')),
	fn(cluster('clusterEvalQ'), BuiltInProcName.Default,
		{ props: CallProp.Concurrent, sig: sig({ cl: ArgProp.Handle, expr: ArgProp.Nse }) }),
	fn(pkg(PkgName.Parallel, 'clusterExport'), BuiltInProcName.Default,
		{ props: CallProp.Concurrent | CallProp.Invisible, sig: sig({ cl: ArgProp.Handle, varlist: ArgProp.Value, envir: ArgProp.Value }) }),
	fn(pkg(PkgName.Snow, 'clusterExport'), BuiltInProcName.Default,
		{ props: CallProp.Concurrent | CallProp.Invisible, sig: sig({ cl: ArgProp.Handle, list: ArgProp.Value }) }),
	/* forked workers: the children run `FUN` */
	...([['mclapply', 'X'], ['pvec', 'v']] as const).map(([name, data]) => fn(pkg(PkgName.Parallel, name), BuiltInProcName.Apply,
		{ indexOfFunction: 1, nameOfFunctionArgument: 'FUN', unquoteFunction: true, props: CallProp.MayPure | CallProp.Concurrent, sig: sig({ [data]: ArgProp.Value, FUN: ArgProp.Callee, '...': ArgProp.Value, ...ForkArguments }) })),
	...([['mcmapply', 'FUN', { MoreArgs: ArgProp.Value, SIMPLIFY: ArgProp.Flag, 'USE.NAMES': ArgProp.Flag, ...ForkArguments }], ['mcMap', 'f', {}]] as const).map(([name, run, after]) => fn(pkg(PkgName.Parallel, name), BuiltInProcName.Apply,
		{ indexOfFunction: 0, nameOfFunctionArgument: run, unquoteFunction: true, props: CallProp.MayPure | CallProp.Concurrent, sig: sig({ [run]: ArgProp.Callee, '...': ArgProp.Value, ...after }) })),
	fn(pkg(PkgName.Parallel, 'mcparallel'), BuiltInProcName.Default,
		{ props: CallProp.Concurrent, sig: sig({ expr: ArgProp.Nse }) }),
	fn(pkg(PkgName.Parallel, 'mccollect'), BuiltInProcName.Default,
		{ props: CallProp.Concurrent, sig: sig({ jobs: ArgProp.Handle }) }),
	fn(pkg(PkgName.Future, 'future'), BuiltInProcName.Default,
		{ props: CallProp.Concurrent, sig: sig({ expr: ArgProp.Nse, envir: ArgProp.Written, substitute: ArgProp.Flag, globals: ArgProp.Value, packages: ArgProp.Value, lazy: ArgProp.Flag, seed: ArgProp.Value }) }),
	fn(pkg(PkgName.Future, 'futureCall'), BuiltInProcName.Apply,
		{ indexOfFunction: 0, nameOfFunctionArgument: 'FUN', unquoteFunction: true, props: CallProp.MayPure | CallProp.Concurrent, sig: sig({ FUN: ArgProp.Callee, args: ArgProp.Value, globals: ArgProp.Value, seed: ArgProp.Value }) }),
	fn(pkg(PkgName.Future, 'value', 'resolved', 'nbrOfWorkers'), BuiltInProcName.Default, { props: CallProp.Concurrent, sig: sig({ future: ArgProp.Handle, '...': ArgProp.Value }) }),
	fn(pkg(PkgName.Future, 'plan'), BuiltInProcName.Default,
		{ props: CallProp.Invisible | CallProp.Configures | CallProp.Concurrent, sig: sig({ strategy: ArgProp.Callee, '...': ArgProp.Value }) }),
	fn(pkg(PkgName.FutureApply, 'future_lapply', 'future_sapply', 'future_vapply'), BuiltInProcName.Apply,
		{ indexOfFunction: 1, nameOfFunctionArgument: 'FUN', unquoteFunction: true, props: CallProp.MayPure | CallProp.Concurrent, sig: sig({ X: ArgProp.Value, FUN: ArgProp.Callee, '...': ArgProp.Value, 'future.seed': ArgProp.Value }) }),
	fn(pkg(PkgName.FutureApply, 'future_eapply'), BuiltInProcName.Apply,
		{ indexOfFunction: 1, nameOfFunctionArgument: 'FUN', unquoteFunction: true, props: CallProp.MayPure | CallProp.Concurrent, sig: sig({ env: ArgProp.Value, FUN: ArgProp.Callee, '...': ArgProp.Value }) }),
	...([['future_apply', 'X', 'MARGIN'], ['future_tapply', 'X', 'INDEX'], ['future_by', 'data', 'INDICES']] as const).map(([name, data, by]) => fn(pkg(PkgName.FutureApply, name), BuiltInProcName.Apply,
		{ indexOfFunction: 2, nameOfFunctionArgument: 'FUN', unquoteFunction: true, props: CallProp.MayPure | CallProp.Concurrent, sig: sig({ [data]: ArgProp.Value, [by]: 0, FUN: ArgProp.Callee, '...': ArgProp.Value }) })),
	fn(pkg(PkgName.FutureApply, 'future_replicate'), BuiltInProcName.Default,
		{ props: CallProp.MayPure | CallProp.Concurrent, sig: sig({ n: ArgProp.Value, expr: ArgProp.Nse, simplify: ArgProp.Flag, 'future.seed': ArgProp.Value }) }),
	fn(pkg(PkgName.FutureApply, 'future_Map'), BuiltInProcName.Apply,
		{ indexOfFunction: 0, nameOfFunctionArgument: 'f', unquoteFunction: true, props: CallProp.MayPure | CallProp.Concurrent, sig: sig({ f: ArgProp.Callee, '...': ArgProp.Value }) }),
	fn(pkg(PkgName.FutureApply, 'future_mapply'), BuiltInProcName.Apply,
		{ indexOfFunction: 0, nameOfFunctionArgument: 'FUN', unquoteFunction: true, props: CallProp.MayPure | CallProp.Concurrent, sig: sig({ FUN: ArgProp.Callee, '...': ArgProp.Value, MoreArgs: ArgProp.Value, 'future.seed': ArgProp.Value }) }),
	fn(pkg(PkgName.Furrr, 'future_map', 'future_map_chr', 'future_map_dbl', 'future_map_int', 'future_map_lgl', 'future_map_dfr', 'future_map_dfc', 'future_imap', 'future_modify'),
		BuiltInProcName.Apply,
		{ indexOfFunction: 1, nameOfFunctionArgument: '.f', unquoteFunction: true, props: CallProp.MayPure | CallProp.Concurrent, sig: sig({ '.x': ArgProp.Value, '.f': ArgProp.Callee, '...': ArgProp.Value, '.options': ArgProp.Value, '.progress': ArgProp.Flag }) }),
	fn(pkg(PkgName.Furrr, 'future_walk'), BuiltInProcName.Apply,
		{ indexOfFunction: 1, nameOfFunctionArgument: '.f', unquoteFunction: true, props: CallProp.MayPure | CallProp.Concurrent | CallProp.Invisible, sig: sig({ '.x': ArgProp.Value, '.f': ArgProp.Callee, '...': ArgProp.Value, '.options': ArgProp.Value, '.progress': ArgProp.Flag }) }),
	fn(pkg(PkgName.Furrr, 'future_map2'), BuiltInProcName.Apply,
		{ indexOfFunction: 2, nameOfFunctionArgument: '.f', unquoteFunction: true, props: CallProp.MayPure | CallProp.Concurrent, sig: sig({ '.x': ArgProp.Value, '.y': ArgProp.Value, '.f': ArgProp.Callee, '...': ArgProp.Value, '.options': ArgProp.Value }) }),
	fn(pkg(PkgName.Furrr, 'future_pmap'), BuiltInProcName.Apply,
		{ indexOfFunction: 1, nameOfFunctionArgument: '.f', unquoteFunction: true, props: CallProp.MayPure | CallProp.Concurrent, sig: sig({ '.x': ArgProp.Value, '.f': ArgProp.Callee, '...': ArgProp.Value, '.options': ArgProp.Value }) }),
	fn(pkg(PkgName.Furrr, 'future_pwalk'), BuiltInProcName.Apply,
		{ indexOfFunction: 1, nameOfFunctionArgument: '.f', unquoteFunction: true, props: CallProp.MayPure | CallProp.Concurrent | CallProp.Invisible, sig: sig({ '.x': ArgProp.Value, '.f': ArgProp.Callee, '...': ArgProp.Value, '.options': ArgProp.Value }) }),
	fn(pkg(PkgName.Promises, 'future_promise'), BuiltInProcName.Default,
		{ props: CallProp.Concurrent, sig: sig({ expr: ArgProp.Nse, substitute: ArgProp.Flag, globals: ArgProp.Value }) }),
	fn([...pkg(PkgName.Foreach, '%dopar%'), ...pkg(PkgName.DoFuture, '%dofuture%')], BuiltInProcName.Default,
		{ props: CallProp.MayPure | CallProp.Concurrent, sig: sig({ obj: ArgProp.Value, ex: ArgProp.Nse }) }),
	fn([...pkg(PkgName.DoParallel, 'registerDoParallel'), ...pkg(PkgName.DoMc, 'registerDoMC'), ...pkg(PkgName.DoSnow, 'registerDoSNOW'), ...pkg(PkgName.DoFuture, 'registerDoFuture')],
		BuiltInProcName.Default, { props: CallProp.Invisible | CallProp.Configures | CallProp.Concurrent, sig: sig({ cl: ArgProp.Handle, cores: ArgProp.Value }) }),
	fn(pkg(PkgName.Mirai, 'mirai'), BuiltInProcName.Default,
		{ props: CallProp.Concurrent | CallProp.Invisible, sig: sig({ '.expr': ArgProp.Nse, '...': ArgProp.Value, '.args': ArgProp.Value, '.timeout': ArgProp.Value, '.compute': ArgProp.Value }) }),
	fn(pkg(PkgName.Mirai, 'mirai_map'), BuiltInProcName.Apply,
		{ indexOfFunction: 1, nameOfFunctionArgument: '.f', unquoteFunction: true, props: CallProp.MayPure | CallProp.Concurrent | CallProp.Invisible, sig: sig({ '.x': ArgProp.Value, '.f': ArgProp.Callee, '...': ArgProp.Value }) }),
	fn(pkg(PkgName.Mirai, 'daemons'), BuiltInProcName.Default,
		{ props: CallProp.Invisible | CallProp.Configures | CallProp.Concurrent, tags: [SemanticCallTag.Process], sig: sig({ n: ArgProp.Value, url: ArgProp.Resource, '...': ArgProp.Value }) }),
	fn(pkg(PkgName.Callr, 'r_bg', 'rcmd_bg'), BuiltInProcName.Apply,
		{ indexOfFunction: 0, nameOfFunctionArgument: 'func', unquoteFunction: true, props: CallProp.Concurrent, tags: [SemanticCallTag.Process, SemanticCallTag.Opens], sig: sig({ func: ArgProp.Callee, args: ArgProp.Value, '...': ArgProp.Value }) }),
	fn(pkg(PkgName.RcppParallel, 'setThreadOptions'), BuiltInProcName.Default,
		{ props: CallProp.Invisible | CallProp.Configures | CallProp.Concurrent, sig: sig({ numThreads: ArgProp.Value, stackSize: ArgProp.Value }) }),
	fn(pkg(PkgName.Processx, 'run'), BuiltInProcName.Default,
		{ libFn: true, tags: [SemanticCallTag.Process], sig: sig({ command: Forced.Value | ArgProp.Injectable, args: Forced.Value }) }),
	/* an R6 class generator, `process$new(command, args)` starts the process, so it has no formals of its own */
	fn(pkg(PkgName.Processx, 'process'), BuiltInProcName.Default, { libFn: true, tags: [SemanticCallTag.Process] }),
	fn(pkg(PkgName.Sys, 'exec_wait', 'exec_internal', 'exec_background'), BuiltInProcName.Default,
		{ libFn: true, tags: [SemanticCallTag.Process], sig: sig({ cmd: Forced.Value | ArgProp.Injectable, args: Forced.Value | ArgProp.Injectable }) }),
] as const satisfies AnyBuiltInDefinition[];
