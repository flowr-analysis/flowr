import type { AnyBuiltInDefinition, BuiltInDefinitions } from '../../../dataflow/environments/built-in-config';
import { Identifier, type BrandedIdentifier, type BrandedNamespace } from '../../../dataflow/environments/identifier';
import { isBaseRPackage } from '../../../util/r-base-packages';
import type { ReadOnlyFlowrAnalyzerContext } from '../../../project/context/flowr-analyzer-context';

/**
 * flowR's own modeling of one built-in entry naming a function, read off the built-in definitions the analyzer
 * registered (see {@link ReadOnlyFlowrAnalyzerEnvironmentContext#builtInDefinitions}). Raw config values are not surfaced as-is - some carry closures
 * (`ignoreIf`, `hasUnknownSideEffects`), which are not meaningful to a query consumer - so only their keys are.
 */
export interface BuiltinModel {
	readonly kind:            'function' | 'constant' | 'replacement';
	/** the package the entry names it under, e.g. `stats` for `sd`; `undefined` for an unqualified entry like most of `base` */
	readonly namespace?:      BrandedNamespace;
	/** {@link BuiltInProcName} value, for a `function` entry */
	readonly processor?:      string;
	readonly assumePrimitive: boolean;
	/** {@link BuiltInEvalName} value, when the entry folds calls to a constant */
	readonly evalHandler?:    string;
	/** {@link SemanticCallTag} values the entry's config states, empty when it states none */
	readonly tags:            readonly string[];
	/** the config keys the entry declares */
	readonly configKeys:      readonly string[];
}

function toModel(def: AnyBuiltInDefinition, namespace: BrandedNamespace | undefined): BuiltinModel {
	switch(def.type) {
		case 'function':
			return {
				kind:            'function',
				namespace,
				processor:       def.processor,
				assumePrimitive: def.assumePrimitive ?? false,
				evalHandler:     def.evalHandler,
				tags:            def.config?.tags ?? [],
				configKeys:      def.config ? Object.keys(def.config) : []
			};
		case 'replacement':
			return {
				kind:            'replacement',
				namespace,
				assumePrimitive: def.assumePrimitive ?? false,
				tags:            def.config.tags ?? [],
				configKeys:      Object.keys(def.config)
			};
		case 'constant':
			return { kind: 'constant', namespace, assumePrimitive: def.assumePrimitive ?? false, tags: [], configKeys: [] };
	}
}

function byBareName(definitions: BuiltInDefinitions): Map<BrandedIdentifier, Map<BrandedNamespace | undefined, BuiltinModel>> {
	const known = new Map<BrandedIdentifier, Map<BrandedNamespace | undefined, BuiltinModel>>();
	for(const def of definitions as readonly AnyBuiltInDefinition[]) {
		for(const id of def.names) {
			const bare = Identifier.getName(id);
			const namespace = Identifier.getNamespace(id);
			const byNamespace = known.get(bare) ?? new Map<BrandedNamespace | undefined, BuiltinModel>();
			known.set(bare, byNamespace);
			byNamespace.set(namespace, toModel(def, namespace));
		}
	}
	return known;
}

/** every built-in the analyzer states for the bare name `name`, one entry per namespace it is declared under, empty when it states none */
export function builtinModelsOf(name: BrandedIdentifier, ctx: ReadOnlyFlowrAnalyzerContext): readonly BuiltinModel[] {
	return [...(ctx.env.deriveFromDefinitions(byBareName).get(name)?.values() ?? [])];
}

/** what the signature database states about a function in one exporting package */
export interface FunctionInfoPackageHit {
	readonly package:     string;
	readonly exported:    boolean;
	readonly parameters?: readonly string[];
	readonly file?:       string;
	readonly line?:       number;
}

/** Where a function comes from. The built-in part does not depend on the databases, so a primitive without a package (`if`, `[`) has an answer too. */
export interface FunctionOrigins {
	readonly name:     string;
	/** the packages the database knows to export {@link FunctionOrigins.name}, with their details */
	readonly packages: readonly FunctionInfoPackageHit[];
	/** flowR's own built-in definitions for the name, empty when it has none */
	readonly builtin:  readonly BuiltinModel[];
}

/** Looks the bare `name` up in the loaded signature databases, optionally only in `candidates`, and in flowR's own built-in configuration. */
export function functionOriginsOf(name: string, candidates: readonly BrandedNamespace[] | undefined, ctx: ReadOnlyFlowrAnalyzerContext): FunctionOrigins {
	/* asking for any dependency mounts the databases */
	ctx.deps.getDependency(name);
	const sigDb = ctx.deps.signatures();
	const exporting = sigDb.packagesExporting(name).filter(p => candidates?.includes(p) ?? true);
	return {
		name,
		packages: [...exporting.filter(p => isBaseRPackage(p)), ...exporting.filter(p => !isBaseRPackage(p))].map(pkg => {
			const id = Identifier.make(name, pkg);
			const fn = sigDb.functionOf(id) ?? sigDb.rawFunctionOf(id);
			return { package: pkg, exported: fn?.exported ?? true, parameters: fn?.signature.map(p => p.name), file: fn?.file, line: fn?.line };
		}),
		builtin: builtinModelsOf(name, ctx)
	};
}
