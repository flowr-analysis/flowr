import type { AbsintVisitorConfiguration } from '../../abstract-interpretation/absint-inference';
import { type TaintComponent, TaintInterpreter, type TaintProduct, type TaintVisitorConfiguration } from '../taint-visitor';
import { guard } from '../../util/assert';
import { StateAbstractDomain } from '../../abstract-interpretation/domains/state-abstract-domain';
import type { NodeId } from '../../r-bridge/lang-4.x/ast/model/processing/node-id';
import type { ProductReduction } from '../../abstract-interpretation/domains/partial-product-domain';
import type { AbstractValue, AnyAbstractDomain } from '../../abstract-interpretation/domains/abstract-domain';
import type { ReportTemplate } from './report-template';
import type { TaintFnCategory } from '../function-categories';
import { resolveCategoryToTaintMappings } from '../function-categories';
import type { TaintMapping, TaintConditionFunction } from '../taint-mapping';
import { TaintMapper, TaintRole } from '../taint-mapping';
import { FiniteDomain } from '../finite-domain';
import type { LatticeElements } from '../finite-domain';

export type TaintAnalysisName<Definition> =
	Definition extends RunnableTaintAnalysisDefinition<infer Name> ? Name : never;

/**
 * The common interface of all (runnable) taint analysis definitions, i.e. single {@link TaintAnalysisDefinition|definitions}
 * and {@link CompositeTaintAnalysisDefinition|composite definitions}. A runnable definition knows its name, an optional
 * report message, and how to create the abstract interpretation visitor that conducts the analysis.
 */
export interface RunnableTaintAnalysisDefinition<Name extends string = string> {
	/** The unique name of the taint analysis. */
	readonly name: Name;
	/** The optional message reported when the analysis produces a finding. */
	readonly msg?: ReportTemplate;
	/** Creates the abstract interpreter that conducts the taint analysis for the given configuration. */
	createVisitor(config: TaintVisitorConfiguration, fnCategories?: TaintFnCategory[]): TaintInterpreter;
	/** The result state of `interpreter` (created by {@link createVisitor}) for this analysis. */
	resultState(interpreter: TaintInterpreter): StateAbstractDomain<AnyAbstractDomain>;
}

/** Options for composing multiple taint analyses into a {@link CompositeTaintAnalysisDefinition}. */
export interface ComposeOptions {
	/**
	 * Optional reductions turning the direct product into a reduced product.
	 * Each reduction may refine the inferred taints of the component analyses based on each other.
	 */
	reductions?: readonly ProductReduction<TaintProduct>[];
	/** The optional message reported when the composite analysis produces a finding. */
	report?:     ReportTemplate;
}

export interface TaintAnalysisReportStage<Name extends string = string, Domain extends AnyAbstractDomain = AnyAbstractDomain, RuleDomain extends AnyAbstractDomain = Domain> extends TaintAnalysisToStage<Name, Domain, RuleDomain> {
	/** Set the message reported when the analysis produces a finding. */
	report(msg: ReportTemplate): TaintAnalysisDefinition<Name, Domain, AbsintVisitorConfiguration, RuleDomain>;
}

export interface TaintAnalysisToStage<Name extends string = string, Domain extends AnyAbstractDomain = AnyAbstractDomain, RuleDomain extends AnyAbstractDomain = Domain> extends TaintAnalysisThroughStage<Name, Domain, RuleDomain> {
	/** Add sink rules signaling findings by yielding Bottom. */
	to(...fnMapping: TaintMapping<RuleDomain>[]): TaintAnalysisReportStage<Name, Domain, RuleDomain>;
}

export interface TaintAnalysisThroughStage<Name extends string = string, Domain extends AnyAbstractDomain = AnyAbstractDomain, RuleDomain extends AnyAbstractDomain = Domain> extends TaintAnalysisFromStage<Name, Domain, RuleDomain> {
	/** Add propagator or sanitizer rules that determine the resulting taint of matching calls. */
	through(...fnMapping: TaintMapping<RuleDomain>[]): TaintAnalysisToStage<Name, Domain, RuleDomain>;
}

export interface TaintAnalysisFromStage<Name extends string = string, Domain extends AnyAbstractDomain = AnyAbstractDomain, RuleDomain extends AnyAbstractDomain = Domain> {
	/** Add propagator or sanitizer rules that determine the resulting taint of matching calls. */
	from(...fnMapping: TaintMapping<RuleDomain>[]): TaintAnalysisThroughStage<Name, Domain, RuleDomain>;
	/** Add rules for function categories (i.e. sets of functions from {@link BuiltInIndex} fulfilling certain properties) */
	on(category: TaintFnCategory, handler?: TaintConditionFunction<AnyAbstractDomain>): TaintAnalysisFromStage<Name, Domain, RuleDomain>;
	/** Shortcut when no transformers, sinks, and/or a report message should be defined */
	getPartialDefinition(): TaintAnalysisDefinition<Name, Domain, AbsintVisitorConfiguration, RuleDomain>;
}

export interface TaintDomainAdapter<BaseDomain extends AnyAbstractDomain, ActiveDomain extends AnyAbstractDomain> {
	readonly domain: ActiveDomain;
	/** Create a Value in the ActiveDomain through an AbstractValue in the BaseDomain. */
	createFromBase(value: AbstractValue<BaseDomain>): ActiveDomain;
}

function liftFiniteDomain<Top extends symbol, Bottom extends symbol, Elements extends LatticeElements<Top, Bottom>>(
	base: FiniteDomain<Top, Bottom, Elements>
): TaintDomainAdapter<FiniteDomain<Top, Bottom, Elements>, LiftedDomain<FiniteDomain<Top, Bottom, Elements>>> {
	const domain = base.lift();
	return {
		domain,
		createFromBase: value => domain.create(value)
	};
}

/**
 * Fluent builder class for defining new taint analyses.
 * Use {@link TaintAnalysisDefinition.create} to obtain an instance;
 * The methods {@link TaintAnalysis.from}, {@link TaintAnalysis.through},
 * {@link TaintAnalysis.to}, and {@link TaintAnalysis.report} have to be called in order.
 */
export class TaintAnalysisDefinition<
	Name extends string = string,
	Domain extends AnyAbstractDomain = AnyAbstractDomain,
	Config extends AbsintVisitorConfiguration = AbsintVisitorConfiguration,
	RuleDomain extends AnyAbstractDomain = Domain
> implements TaintAnalysisReportStage<Name, Domain, RuleDomain> {
	public readonly domain:        Domain;
	public mapper:                 TaintMapper<RuleDomain>;
	public categories:             TaintFnCategory[] = [];
	public name:                   Name;
	public config:                 Config | undefined;
	/** Present on lifted definitions to bridge base-domain rule values to the active lifted domain. */
	public readonly domainAdapter: TaintDomainAdapter<RuleDomain, Domain> | undefined;

	private _msg: ReportTemplate | undefined;

	get msg(): ReportTemplate | undefined {
		return this._msg;
	}

	private constructor(
		name: Name,
		domain: Domain,
		config?: Config,
		domainAdapter?: TaintDomainAdapter<RuleDomain, Domain>
	) {
		this.name = name;
		this.domain = domain;
		this.config = config;
		this.mapper = new TaintMapper();
		this.domainAdapter = domainAdapter;
	}

	/**
	 * Create a new taint analysis builder. {@link run} is unreachable on the result until at least
	 * one of {@link add}, {@link addComposite}, or {@link addPredefined} has been called on it.
	 */
	public static create<Name extends string = string, Domain extends AnyAbstractDomain = AnyAbstractDomain, Config extends AbsintVisitorConfiguration = AbsintVisitorConfiguration>(name: Name, domain: Domain, config?: Config): TaintAnalysisFromStage<Name, Domain> {
		return new TaintAnalysisDefinition<Name, Domain, Config, Domain>(name, domain, config);
	}

	public on(category: TaintFnCategory, handler?: TaintConditionFunction<AnyAbstractDomain>) {
		guard(handler || category.handler, 'No handler set for given function category');
		this.categories.push({ ...category, handler: handler ?? category.handler });
		return this;
	}

	public from(...fnMapping: TaintMapping<RuleDomain>[]): TaintAnalysisThroughStage<Name, Domain, RuleDomain> {
		this.mapper.pushMapping(fnMapping.map(m => ({ ...m, role: TaintRole.Source })));
		return this;
	}

	public through(...fnMapping: TaintMapping<RuleDomain>[]): TaintAnalysisToStage<Name, Domain, RuleDomain> {
		this.mapper.pushMapping(fnMapping.map(m => ({ ...m, role: TaintRole.Transformer })));
		return this;
	}

	public to(...fnMapping: TaintMapping<RuleDomain>[]): TaintAnalysisReportStage<Name, Domain, RuleDomain> {
		this.mapper.pushMapping(fnMapping.map(m => ({ ...m, role: TaintRole.Sink })));
		return this;
	}

	public report(msg: ReportTemplate): this {
		this._msg = msg;
		return this;
	}

	public createVisitor(config: TaintVisitorConfiguration, fnCategories: TaintFnCategory[] = []): TaintInterpreter {
		const completeMapper = this.mapper.cloneAs<Domain>();

		// Add mappings from function categories.
		// Categories added to the individual analysis take precedence over passed categories.
		const finalFnCategories = [...this.categories, ...fnCategories];
		for(const category of finalFnCategories) {
			const resolved = resolveCategoryToTaintMappings<Domain>(category);
			completeMapper.pushMappingIfNotExists(resolved);
		}

		return new TaintInterpreter([{ name: this.name, domain: this.domain, mapper: completeMapper }], { ...this.config, ...config });
	}

	/** The end state of this single analysis, holding its own taint lattice values rather than a product of them. */
	public resultState(interpreter: TaintInterpreter): StateAbstractDomain<Domain> {
		const end = interpreter.getEndState();
		return end.isBottom()
			? StateAbstractDomain.bottom(this.domain, false)
			: new StateAbstractDomain(new Map(end.entries(this.name) as [NodeId, Domain][]), this.domain, false);
	}

	public getPartialDefinition(): TaintAnalysisDefinition<Name, Domain, Config, RuleDomain> {
		return this;
	}

	/**
	 * Composes at least two taint analysis definitions into a single composite taint analysis.
	 * The component analyses are evaluated simultaneously during a single control-flow traversal and their taints are
	 * combined into a product of the lattice values per each CFG node (see {@link TaintInterpreter}).
	 * @param name        - The unique name of the resulting composite taint analysis
	 * @param definitions - The component taint analysis definitions to compose (must have unique names)
	 * @param options     - Optional reductions (for a reduced product) and a report message
	 */
	public static compose<Name extends string>(
		name: Name,
		definitions: readonly TaintAnalysisDefinition[],
		options?: ComposeOptions
	): CompositeTaintAnalysisDefinition<Name> {
		return new CompositeTaintAnalysisDefinition(name, definitions, options);
	}

	public lift(this: TaintAnalysisDefinition<Name, Domain, Config, Domain>): TaintAnalysisDefinition<Name, LiftedDomain<Domain>, Config, Domain> {
		if(this.domain instanceof FiniteDomain) {
			const adapter = liftFiniteDomain(this.domain);
			const lifted = new TaintAnalysisDefinition<Name, LiftedDomain<Domain>, Config, Domain>(
				this.name,
				adapter.domain as unknown as LiftedDomain<Domain>,
				this.config,
				adapter as unknown as TaintDomainAdapter<Domain, LiftedDomain<Domain>>
			);

			lifted.mapper = this.mapper.clone();
			lifted.categories = [...this.categories];
			lifted._msg = this._msg;

			return lifted;
		} else {
			throw new Error('TaintAnalysisDefinition can only be lifted if its domain is a FiniteDomain');
		}
	}
}

// is this a valid way to do this? please criticise if not XD
type LiftedDomain<Domain extends AnyAbstractDomain> =
	Domain extends { lift(): infer Lifted extends AnyAbstractDomain }
		? Lifted
		: never;
/**
 * A composite taint analysis definition combining multiple {@link TaintAnalysisDefinition|component analyses} into a
 * product (or reduced product) taint analysis. Create instances via {@link TaintAnalysisDefinition.compose}.
 */
export class CompositeTaintAnalysisDefinition<Name extends string> implements RunnableTaintAnalysisDefinition<Name> {
	public readonly name:        Name;
	public readonly definitions: readonly TaintAnalysisDefinition[];
	public readonly reductions:  readonly ProductReduction<TaintProduct>[];

	public msg: ReportTemplate | undefined;

	constructor(name: Name, definitions: readonly TaintAnalysisDefinition[], options?: ComposeOptions) {
		guard(definitions.length >= 2, 'A composite taint analysis must combine at least two taint analysis definitions');
		const names = definitions.map(def => def.name);
		guard(new Set(names).size === names.length, 'A composite taint analysis requires unique component analysis names');

		this.name = name;
		this.definitions = definitions;
		this.reductions = options?.reductions ?? [];
		this.msg = options?.report;
	}

	public report(msg: ReportTemplate): this {
		this.msg = msg;
		return this;
	}

	public createVisitor({ fnCallHook: _hook, ...config }: TaintVisitorConfiguration, _fnCategories?: TaintFnCategory[]): TaintInterpreter {
		const components: TaintComponent[] = this.definitions.map(def => ({
			name:   def.name,
			domain: def.domain,
			mapper: def.mapper,
		}));
		return new TaintInterpreter(components, config, this.reductions);
	}

	public resultState(interpreter: TaintInterpreter): StateAbstractDomain<AnyAbstractDomain> {
		return interpreter.getEndState();
	}
}
