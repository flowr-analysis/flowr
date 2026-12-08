import type { AnyBuiltInDefinition, BuiltInDefinitions, BuiltInFunctionDefinition, BuiltInReplacementDefinition } from '../built-in-config';
import { OperatorDefinitions } from './base-operators';
import { UnnamedFunctionCallPrefix } from '../built-in-kinds';
import { Identifier, PkgName, type BrandedIdentifier } from '../identifier';
import { BuiltInProcName } from '../built-in-proc-name';
import { ArgProps, type BuiltInFnInfo, CallProps } from '../built-in-props';
import { ambientSummaryOf } from '../ambient-effect';
import { AttachedBasePackageSet } from '../../../util/r-base-packages';
import { type StatedSignature, statedSignatureOf, markGenerics, markPrimitives } from './shared-configs';
import { BaseDefinitions } from './base-functions';
import { InteractiveDefinitions } from './session-interactive';
import { LanguageDefinitions } from './base-language';
import { TidyverseDefinitions } from './package-tidyverse';
import { DataTableDefinitions } from './package-data-table';
import { GraphicsDefinitions } from './graphics-devices';
import { ClassesDefinitions } from './object-systems';
import { IoDefinitions } from './file-io';
import { StatsDefinitions } from './statistics';
import { MediaDefinitions } from './media-formats';
import { UtilsDefinitions } from './package-utils';
import { ToolingDefinitions } from './dev-tooling';
import { SpatialDefinitions } from './package-spatial';
import { NetworkDefinitions } from './network-access';
import { DatabaseDefinitions } from './database-access';
import { WithrDefinitions } from './package-withr';
import { ParallelDefinitions } from './parallel-execution';
import { MiscDefinitions } from './misc-packages';
import { TestingDefinitions } from './unit-testing';
import { GuardDefinitions, markGuards } from './guards';
import { TableDefinitions, markEntities } from './visual-entities';
import { PrimitiveLanguageDefinitions } from './guards-primitive-lang';
import { PrimitiveOpsGuardDefinitions } from './guards-primitive-ops';
import { formalsOfR, functionsOfR, markFormals } from './r-formals';

export { stackEnvKindByName, KnitrOptionSetter } from './shared-configs';
export type { StatedSignature } from './shared-configs';
export { StackEnvKind, StackEnvBuiltins, PlotFunctionPackages, plotFunctionOwners, namespacePlotFunctions, GgPlotCreate, TinyPlotCrate, GraphicsPlotCreate, PlotCreate, PlotObjectCreate, TinyPlotAddons, GgPlotImplicitAddons, PlotFunctionsWithAddParam, GraphicsPlotAddons, GgPlotAddons, BasePrimitiveTopics, statedSignatureOf, LinkToLastGgPlot, InternalGenerics, RGenerics } from './shared-configs';
export { EntityFactsOf, MarkTags, PlotTypeMarks, type EntityFacts } from './visual-entities';
export { FrameColumnRole, FrameColumns, FrameMakerOptions } from './frame-columns';

/**
 * What flowR states about every function it carries a definition for, as `name -> signatures` (a name may be defined for several packages, so all of them
 * are here; {@link statedSignatureOf} picks by package). `infoOf` answers for each `pkg::name`, as `functionInfo` does, the definition itself where it has nothing.
 */
export function statedSignatures(definitions: BuiltInDefinitions = DefaultBuiltinConfig, infoOf?: (id: Identifier) => BuiltInFnInfo | undefined): Map<BrandedIdentifier, StatedSignature[]> {
	const stated = new Map<BrandedIdentifier, StatedSignature[]>();
	for(const definition of definitions) {
		const config = definition.type === 'constant' ? undefined : definition.config;
		for(const id of definition.type === 'constant' ? definition.names : functionsOfR(definition)) {
			const name = String(Identifier.getName(id));
			const pkg = String(Identifier.getNamespace(id) ?? PkgName.Base);
			const info = definition.type === 'constant' ? undefined : infoOf?.(Identifier.make(name, pkg)) ?? config;
			const ambient = ambientSummaryOf(info);
			const declared = info?.sig ?? [];
			const unverified = definition.type !== 'constant' && formalsOfR(pkg, name) === undefined;
			/* a lone `...` only says what every argument is used for when R's formals are unknown, it names no formal */
			const named = declared.length > 0 && !(unverified && declared.every(([param]) => param === '...'));
			const entry = {
				pkg,
				params: named ? declared.map(([param]) => param).join(', ') : undefined,
				...unverified ? { unverified: true as const } : {},
				props:  CallProps.labels(info),
				args:   declared.length > 0 ? declared.map(([param, props]) => [param, ArgProps.words(props)] as const) : undefined,
				...ambient.length > 0 ? { ambient } : {}
			};
			const known = stated.get(name) ?? [];
			/* the last definition for a package is the one that resolves, so it is the one stated */
			stated.set(name, [...known.filter(other => other.pkg !== pkg), entry]);
		}
	}
	return stated;
}

/** Contains the built-in definitions recognized by flowR, as they are written down: {@link DefaultBuiltinConfig} is what {@link markGenerics} makes of them, and a test checks that this is all it changes. */
export const WrittenBuiltinDefinitions = [
	...OperatorDefinitions,
	...LanguageDefinitions,
	...BaseDefinitions,
	...InteractiveDefinitions,
	...TidyverseDefinitions,
	...DataTableDefinitions,
	...GraphicsDefinitions,
	...TableDefinitions,
	...ClassesDefinitions,
	...IoDefinitions,
	...StatsDefinitions,
	...MediaDefinitions,
	...UtilsDefinitions,
	...ToolingDefinitions,
	...SpatialDefinitions,
	...NetworkDefinitions,
	...DatabaseDefinitions,
	...WithrDefinitions,
	...ParallelDefinitions,
	...MiscDefinitions,
	...TestingDefinitions,
	...GuardDefinitions,
	...PrimitiveLanguageDefinitions,
	...PrimitiveOpsGuardDefinitions
] as const satisfies AnyBuiltInDefinition[];

/** Contains the built-in definitions recognized by flowR */
export const DefaultBuiltinConfig = markEntities(markFormals(markGuards(markPrimitives(markGenerics(WrittenBuiltinDefinitions)))));

/** Expensive and naive lookup of the default processor for a built-in function name */
export function getDefaultProcessor(name: BrandedIdentifier): BuiltInProcName | undefined {
	if(name.startsWith(UnnamedFunctionCallPrefix)) {
		return BuiltInProcName.Unnamed;
	}
	/* a bare name is what R finds on the default search path, a package's function of that name only once attached */
	const named = (n: Identifier, base: boolean) => Identifier.getName(n) === name && (!base || AttachedBasePackageSet.has(Identifier.getNamespace(n) ?? PkgName.Base));
	const matches = (base: boolean) => (def: typeof DefaultBuiltinConfig[number]) =>
		((def.names as readonly Identifier[]).some(n => named(n, base)) && def.type !== 'constant')
		|| (def.type === 'replacement' && def.suffixes.flatMap(d => def.names.map((n): BrandedIdentifier => `${Identifier.getName(n)}${d}`)).includes(name));
	const fn = (DefaultBuiltinConfig.find(matches(true)) ?? DefaultBuiltinConfig.find(matches(false))) as BuiltInFunctionDefinition<BuiltInProcName.Default | BuiltInProcName.DefaultReadAllArgs> | BuiltInReplacementDefinition | undefined;
	if(fn?.type === 'replacement') {
		return BuiltInProcName.Replacement;
	}
	return fn?.processor === BuiltInProcName.DefaultReadAllArgs ? BuiltInProcName.Default : fn?.processor;
}
