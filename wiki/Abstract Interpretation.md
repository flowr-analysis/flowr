_<span title="an overview of flowR's abstract interpretation framework">Generated</span> from '[wiki-absint.ts](https://github.com/flowr-analysis/flowr/tree/main/src/documentation/wiki-absint.ts "src/documentation/wiki-absint.ts")' on 2026-12-04, 08:17:41 UTC (v2.17.20, R v4.6.2), do not edit directly._

This page describes the abstract interpretation framework of _flowR_.
Abstract interpretation abstracts the concrete semantics of a program to automatically infer properties about the behavior of a program.
It uses an abstract domain to capture sets of possible runtime values of a program.
An abstract domain is represented by a lattice with a partial order, join operator (least upper bound), meet operator (greated lower bound), top element (greatest element), and bottom element (least element).
Abstract interpretation uses an abstraction of the concrete semantics of a program to perform fixpoint iteration to find program invariants.

<h2 id="abstract-domains">Abstract Domains</h2>

To perform abstract interpretation, we first need to define an abstract domain to capture possible runtime values of the program.
In _flowR_, an abstract domain is represented by the class <a href="https://github.com/flowr-analysis/flowr/tree/main/src/abstract-interpretation/domains/abstract-domain.ts#L16"><code><span title="An abstract domain as complete lattice with a widening and narrowing operator. All operations of value abstract domains should not modify the domain in-place but return new values using create .">AbstractDomain</span></code></a> that extends the <a href="https://github.com/flowr-analysis/flowr/tree/main/src/abstract-interpretation/domains/lattice.ts#L18"><code><span title="A complete lattice with a partially ordered set, join operator (LUB), meet operator (GLB), top element, and bottom element (e.g. for abstract domains).">Lattice</span></code></a> interface. It has the type parameters `Concrete` for the concrete domain of the abstract domain (e.g. strings, numbers, lists), `Abstract` for the abstract representation of the values (e.g. sets, intervals), `Top` for the representation of the top element, `Bot` for the representation of the bottom element, and `Value` for the type of the current abstract value of the abstract domain (i.e. `Abstract`, `Top`, or `Bot`). An abstract domain provides the following properties and functions:

 * <a href="https://github.com/flowr-analysis/flowr/tree/main/src/abstract-interpretation/domains/abstract-domain.ts#L24"><code>AbstractDomain::<b>value</b></code></a> the current abstract value of the abstract domain
 * <a href="https://github.com/flowr-analysis/flowr/tree/main/src/abstract-interpretation/domains/abstract-domain.ts#L30"><code>AbstractDomain::<b>top</b></code></a> to get the top element (greatest element) of the abstract domain
 * <a href="https://github.com/flowr-analysis/flowr/tree/main/src/abstract-interpretation/domains/abstract-domain.ts#L32"><code>AbstractDomain::<b>bottom</b></code></a> to get the bottom element (least element) of the abstract domain

 - <a href="https://github.com/flowr-analysis/flowr/tree/main/src/abstract-interpretation/domains/abstract-domain.ts#L197"><code>AbstractDomain::<b>isTop</b></code></a> to check whether the current abstract value is top
 - <a href="https://github.com/flowr-analysis/flowr/tree/main/src/abstract-interpretation/domains/abstract-domain.ts#L203"><code>AbstractDomain::<b>isBottom</b></code></a> to check whether the current abstract value is bottom
 - <a href="https://github.com/flowr-analysis/flowr/tree/main/src/abstract-interpretation/domains/abstract-domain.ts#L209"><code>AbstractDomain::<b>isValue</b></code></a> to check whether the current abstract value is a value (can still be top or bottom)

 * <a href="https://github.com/flowr-analysis/flowr/tree/main/src/abstract-interpretation/domains/abstract-domain.ts#L45"><code>AbstractDomain::<b>leq</b></code></a> to check whether two abstract values are ordered with respect to the partial order of the lattice
 * <a href="https://github.com/flowr-analysis/flowr/tree/main/src/abstract-interpretation/domains/abstract-domain.ts#L56"><code>AbstractDomain::<b>join</b></code></a> to join two abstract values to get the least upper bound (LUB)
 * <a href="https://github.com/flowr-analysis/flowr/tree/main/src/abstract-interpretation/domains/abstract-domain.ts#L83"><code>AbstractDomain::<b>meet</b></code></a> to meet two abstract values to get the greates lower bound (GLB)
 * <a href="https://github.com/flowr-analysis/flowr/tree/main/src/abstract-interpretation/domains/abstract-domain.ts#L111"><code><span title="Widens the current abstract value with another abstract value as a sound over-approximation of the join (least upper bound) for fixpoint iteration acceleration.">AbstractDomain::<b>widen</b></span></code></a> to perform widening with another abstract value to ensure termination of the fixpoint iteration
 * <a href="https://github.com/flowr-analysis/flowr/tree/main/src/abstract-interpretation/domains/abstract-domain.ts#L127"><code><span title="Narrows the current abstract value with another abstract value as a sound over-approximation of the meet (greatest lower bound) to refine the value after widening.">AbstractDomain::<b>narrow</b></span></code></a> to perform narrowing with another abstract value to refine the abstract value after widening

The <a href="https://github.com/flowr-analysis/flowr/tree/main/src/abstract-interpretation/domains/lattice.ts#L2"><code><span title="The Top symbol to represent the Top element of complete lattices (e.g. of abstract domains).">Top</span></code></a> and <a href="https://github.com/flowr-analysis/flowr/tree/main/src/abstract-interpretation/domains/lattice.ts#L7"><code><span title="The Bottom symbol to represent the Bottom element of complete lattices (e.g. of abstract domains).">Bottom</span></code></a> symbols can be used to explicitly represent the top or bottom elment of an abstract domain. Additionally, for value abstract domains, there is the <a href="https://github.com/flowr-analysis/flowr/tree/main/src/abstract-interpretation/domains/state-domain.ts#L35"><code><span title="The type of the value abstract domain of a state abstract domain.">ValueDomain</span></code></a> interface that provides the function <a href="https://github.com/flowr-analysis/flowr/tree/main/src/abstract-interpretation/domains/value-abstract-domain.ts#L12"><code><span title="Checks whether the current abstract value satisfies a concrete value (i.e. includes a concrete value).">satisfies</span></code></a> to check whether the current abstract value of the abstract domain satisfies a concrete value (see also <a href="https://github.com/flowr-analysis/flowr/tree/main/src/abstract-interpretation/domains/value-abstract-domain.ts#L83"><code><span title="Represents the different types of numerical comparators for satisfiability checks for an abstract domain.">NumericalComparator</span></code></a> and <a href="https://github.com/flowr-analysis/flowr/tree/main/src/abstract-interpretation/domains/value-abstract-domain.ts#L92"><code><span title="Represents the different types of set comparators for satisfiability checks for an abstract domain.">SetComparator</span></code></a>).

_flowR_ already provides different abstract domains for abstract interpretation in [src/abstract-interpretation/domains](https://github.com/flowr-analysis/flowr/tree/main/src/abstract-interpretation/domains). Many of the abstract domains are generic and can be used for differend kinds of analyses. The existing abstract domains are presented in the following. Some of the listed abstract domains can be expanded to show the inherited abstract domains.

   * [FiniteDomain](https://github.com/flowr-analysis/flowr/tree/main/src/taint-analysis/finite-domain.ts#L24)   
   
     <details><summary style="color:gray">Defined at <a href="https://github.com/flowr-analysis/flowr/tree/main/src/taint-analysis/finite-domain.ts#L24">src/taint-analysis/finite-domain.ts#L24</a></summary>
     
     ```ts
     export class FiniteDomain<Top extends symbol, Bot extends symbol, Elements extends LatticeElements<Top, Bot>>
         extends AbstractDomain<Elements[number], Top, Bot, Elements[number]> {
         private readonly _config: FiniteLatticeConfig<Top, Bot, Elements>;
     
         constructor(value: Elements[number], config: FiniteLatticeConfig<Top, Bot, Elements>) {
             super(value);
             this._config = config;
         }
     
         create(value: Elements[number]): this {
             return new FiniteDomain<Top, Bot, Elements>(value, this._config) as this;
         }
     
         top(): this & AbstractDomain<Elements[number], Top, Bot, Top> {
             return this.create(this._config.top) as this & AbstractDomain<Elements[number], Top, Bot, Top>;
         }
     
         bottom(): this & AbstractDomain<Elements[number], Top, Bot, Bot> {
             return this.create(this._config.bottom) as this & AbstractDomain<Elements[number], Top, Bot, Bot>;
         }
     
         isTop(): this is this & AbstractDomain<Elements[number], Top, Bot, Top> {
             return this.value === this._config.top;
         }
     
         isBottom(): this is this & AbstractDomain<Elements[number], Top, Bot, Bot> {
             return this.value === this._config.bottom;
         }
     
         isValue(): this is this & AbstractDomain<Elements[number], Top, Bot, Elements[number]> {
             return this.value !== this._config.top && this.value !== this._config.bottom;
         }
     
         protected equalsValue(this: FiniteDomain<Top, Bot, Elements>, other: FiniteDomain<Top, Bot, Elements>): boolean {
             return this.value === other.value;
         }
     
         protected leqValue(this: FiniteDomain<Top, Bot, Elements>, other: FiniteDomain<Top, Bot, Elements>): boolean {
             return this.transitiveClosure(this.value).has(other.value);
         }
     
         protected joinValue(this: this & FiniteDomain<Top, Bot, Elements>, other: FiniteDomain<Top, Bot, Elements>): this {
             return this.findLeastUpperBound(other);
         }
     
         protected meetValue(this: this & FiniteDomain<Top, Bot, Elements>, other: FiniteDomain<Top, Bot, Elements>): this {
             return this.findGreatestLowerBound(other);
         }
     
         private findLeastUpperBound(other: FiniteDomain<Top, Bot, Elements>): this {
             const thisUpper = this.upperClosure(this.value);
             const otherUpper = this.upperClosure(other.value);
     
             const commonUpper = new Set<Elements[number]>();
             for(const element of thisUpper) {
                 if(otherUpper.has(element)) {
                     commonUpper.add(element);
                 }
             }
     
             let minimal: Elements[number] | undefined;
             for(const candidate of commonUpper) {
                 if(minimal === undefined || this.upperClosure(candidate).has(minimal)) {
                     minimal = candidate;
                 }
             }
     
             return minimal !== undefined ? this.create(minimal) : this.top();
         }
     
         private findGreatestLowerBound(other: FiniteDomain<Top, Bot, Elements>): this {
             const commonLower = new Set<Elements[number]>();
             for(const candidate of this._config.elements) {
                 const upper = this.upperClosure(candidate);
                 if(upper.has(this.value) && upper.has(other.value)) {
                     commonLower.add(candidate);
                 }
             }
     
             let maximal: Elements[number] | undefined;
             for(const candidate of commonLower) {
                 if(maximal === undefined || this.upperClosure(maximal).has(candidate)) {
                     maximal = candidate;
                 }
             }
     
             guard(maximal !== undefined, 'Could not determine greatest lower bound');
             return this.create(maximal);
         }
     
         /** All elements greater than or equal to the given element (including the element itself). */
         private upperClosure(element: Elements[number]): Set<Elements[number]> {
             const closure = this.transitiveClosure(element);
             closure.add(element);
             return closure;
         }
     
         /** All elements strictly greater than the given element. */
         private transitiveClosure(element: Elements[number]): Set<Elements[number]> {
             const visited = new Set<Elements[number]>();
             const stack = [element];
             while(stack.length > 0) {
                 const current = stack.pop();
                 guard(current, 'Error in transitive lattice closure');
                 if(visited.has(current)) {
                     continue;
                 }
                 if(current !== element) {
                     visited.add(current);
                 }
                 for(const successor of this._config.leq.get(current) ?? []) {
                     stack.push(successor);
                 }
             }
             return visited;
         }
     
         protected stringify(): string {
             return this.value.description ?? this.value.toString();
         }
     
         protected jsonify(): unknown {
             return this.value.description ?? this.value.toString();
         }
     
         narrow(other: this): this {
             return this.meet(other);  // Using meet for narrowing as the lattice is finite
         }
     
         widen(other: this): this {
             return this.join(other);  // Using join for widening as the lattice is finite
         }
     
         abstract(_concrete: ReadonlySet<Elements[number]> | typeof Top): this {
             return this.create(this._value);
         }
     }
     ```
     
     </details>
     
   * [BoundedSetDomain](https://github.com/flowr-analysis/flowr/tree/main/src/abstract-interpretation/domains/bounded-set-domain.ts#L25)   
     The bounded set abstract domain as sets of possible values bounded by a `limit` indicating the maximum number of inferred values.
     The Bottom element is defined as the empty set and the Top element is defined as
     <code>Top</code>
     symbol.
     <details><summary style="color:gray">Defined at <a href="https://github.com/flowr-analysis/flowr/tree/main/src/abstract-interpretation/domains/bounded-set-domain.ts#L25">src/abstract-interpretation/domains/bounded-set-domain.ts#L25</a></summary>
     
     ```ts
     /**
      * The bounded set abstract domain as sets of possible values bounded by a `limit` indicating the maximum number of inferred values.
      * The Bottom element is defined as the empty set and the Top element is defined as {@link Top} symbol.
      * @template T     - Type of the values in the abstract domain
      * @template Value - Type of the constraint in the abstract domain (Top, Bottom, or an actual value)
      */
     export class BoundedSetDomain<T, Value extends BoundedSetLift<T> = BoundedSetLift<T>>
         extends AbstractDomain<BoundedSetValue<T>, BoundedSetTop, BoundedSetBottom, Value>
         implements ValueDomain<T> {
     
         public readonly limit:      number;
         protected readonly setType: typeof Set<T>;
     
         /**
          * @param value   - The abstract value to start from.
          * @param limit   - A limit for the maximum number of elements to store in the set
          * @param setType - An optional set constructor for the domain elements if the type `T` is not storable in a HashSet
          */
         constructor(value: Value | T[], limit: number = DEFAULT_INFERENCE_LIMIT, setType: typeof Set<T> = Set) {
             if(value !== Top) {
                 if(Array.isArray(value)) {
                     super((value.length > limit ? Top : new setType(value)) as Value);
                 } else {
                     super((value.size > limit ? Top : new setType(value)) as Value);
                 }
             } else {
                 super(value);
             }
             this.limit = limit;
             this.setType = setType;
         }
     
         public create(value: BoundedSetLift<T> | T[]): this {
             return new BoundedSetDomain(value, this.limit, this.setType) as this;
         }
     
         public from(...values: T[]): this {
             return this.create(values);
         }
     
         public static top<T>(limit?: number, setType?: typeof Set<T>): BoundedSetDomain<T, BoundedSetTop> {
             return new this(Top, limit, setType);
         }
     
         public static bottom<T>(limit?: number, setType?: typeof Set<T>): BoundedSetDomain<T, BoundedSetBottom> {
             return new this(SetBottom, limit, setType);
         }
     
         public static from<T>(values: T | T[], limit?: number, setType?: typeof Set<T>): BoundedSetDomain<T> {
             return new this(Array.isArray(values) ? values : [values], limit, setType);
         }
     
         public top(): this & BoundedSetDomain<T, BoundedSetTop> {
             return this.create(Top) as this & BoundedSetDomain<T, BoundedSetTop>;
         }
     
         public bottom(): this & BoundedSetDomain<T, BoundedSetBottom> {
             return this.create(SetBottom) as this & BoundedSetDomain<T, BoundedSetBottom>;
         }
     
         protected equalsValue(this: BoundedSetDomain<T, BoundedSetValue<T>>, other: BoundedSetDomain<T, BoundedSetValue<T>>): boolean {
             return setEquals(this.value, other.value);
         }
     
         protected leqValue(this: BoundedSetDomain<T, BoundedSetValue<T>>, other: BoundedSetDomain<T, BoundedSetValue<T>>): boolean {
             return this.value.isSubsetOf(other.value);
         }
     
         protected joinValue(this: this & BoundedSetDomain<T, BoundedSetValue<T>>, other: BoundedSetDomain<T, BoundedSetValue<T>>): this {
             return this.create(this.value.union(other.value));
         }
     
         protected meetValue(this: this & BoundedSetDomain<T, BoundedSetValue<T>>, other: BoundedSetDomain<T, BoundedSetValue<T>>): this {
             return this.create(this.value.intersection(other.value));
         }
     
         public satisfies(value: T): Ternary {
             if(this.isValue() && this.value.has(value)) {
                 return this.value.size === 1 ? Ternary.Always : Ternary.Maybe;
             } else if(this.isTop()) {
                 return Ternary.Maybe;
             }
             return Ternary.Never;
         }
     
         protected jsonify(this: BoundedSetDomain<T, BoundedSetValue<T>>): unknown {
             return this.value.values().toArray();
         }
     
         protected stringify(this: BoundedSetDomain<T, BoundedSetValue<T>>): string {
             return `{${this.value.values().map(AbstractDomain.toString).toArray().join(', ')}}`;
         }
     
         public isTop(): this is this & BoundedSetDomain<T, BoundedSetTop> {
             return this.value === Top;
         }
     
         public isBottom(): this is this & BoundedSetDomain<T, BoundedSetBottom> {
             return this.value !== Top && this.value.size === 0;
         }
     
         public isValue(): this is this & BoundedSetDomain<T, BoundedSetValue<T>> {
             return this.value !== Top;
         }
     }
     ```
     
     </details>
     
      <details><summary>View more (BranchPathDomain)</summary>

     * [BranchPathDomain](https://github.com/flowr-analysis/flowr/tree/main/src/abstract-interpretation/branch-paths.ts#L139)   
       The ways a node is reached, each as the set of branches taken on the way, which is a disjunction of conjunctions:
       a join keeps the paths of either side, a meet takes the branches of both. Past
       <code>MaxPaths</code>
       paths it keeps only the
       branches all of them take.
       <details><summary style="color:gray">Defined at <a href="https://github.com/flowr-analysis/flowr/tree/main/src/abstract-interpretation/branch-paths.ts#L139">src/abstract-interpretation/branch-paths.ts#L139</a></summary>
       
       ```ts
       /**
        * The ways a node is reached, each as the set of branches taken on the way, which is a disjunction of conjunctions:
        * a join keeps the paths of either side, a meet takes the branches of both. Past {@link MaxPaths} paths it keeps only the
        * branches all of them take.
        */
       export class BranchPathDomain extends BoundedSetDomain<string> {
           constructor(value: BoundedSetLift<string> | string[], limit = MaxPaths) {
               super(value, limit);
           }
       
           /** Past the limit, the paths are the one path of the steps all of them take, which still holds whichever way the node was reached. */
           public override create(value: BoundedSetLift<string> | string[]): this {
               const paths = value === Top ? undefined : [...value as Iterable<string>];
               if(paths !== undefined && paths.length > this.limit) {
                   return new BranchPathDomain([commonPath(paths)], this.limit) as this;
               }
               /* a domain never changes its paths, so a copy of the same ones (as a product copies its entries) is the domain itself */
               return value === this.value ? this : new BranchPathDomain(value, this.limit) as this;
           }
       
           /**
            * the steps all paths take, as each join past the limit needs them of both sides: carried along by the operations
            * when known, which is cheap (see {@link withCommon}), else worked out once per value
            */
           private common: ReadonlySet<string> | undefined;
       
           private commonSteps(this: this & BranchPathDomain): ReadonlySet<string> {
               this.common ??= new Set(stepsInAll(this.value as ReadonlySet<string>));
               return this.common;
           }
       
           /** The domain, knowing that its paths all take the `common` steps (if given) and no other step all of them take. */
           private static withCommon<D extends BranchPathDomain>(domain: D, common: ReadonlySet<string> | undefined): D {
               if(common !== undefined && domain.isValue()) {
                   (domain as BranchPathDomain).common ??= common;
               }
               return domain;
           }
       
           /** Past the limit, the joined paths are the one path of the steps both sides' paths all take, so only those are intersected. */
           protected override joinValue(this: this & BranchPathDomain, other: BoundedSetDomain<string>): this {
               if(!other.isValue() || !(other instanceof BranchPathDomain)) {
                   return super.joinValue(other as never);
               }
               const union = (this.value as ReadonlySet<string>).union(other.value);
               if(union.size <= this.limit) {
                   /* the steps all paths of either side take */
                   return BranchPathDomain.withCommon(this.create(union), this.common !== undefined && (other as BranchPathDomain).common !== undefined ? this.common.intersection((other as BranchPathDomain & this).common as ReadonlySet<string>) : undefined);
               }
               const common = this.commonSteps().intersection((other as BranchPathDomain & this).commonSteps());
               const collapsed = new BranchPathDomain([encodePath(common)], this.limit);
               /* its one path is these steps, so its own next join past the limit need not split it again */
               collapsed.common = common;
               return collapsed as this;
           }
       
           /** Reached without any branch, as the start of a function body is. */
           public static start(): BranchPathDomain {
               return BranchPathDomain.withCommon(new BranchPathDomain(['']), new Set());
           }
       
           protected override meetValue(this: this & BranchPathDomain, other: BoundedSetDomain<string>): this {
               if(!other.isValue()) {
                   return this.create(other.value);
               }
               /*
                * past the limit, `create` keeps only the steps every pair takes, which are the steps all of mine take together with the steps
                * all of theirs take, as `(a1 | b1) & (a1 | b2) & ... = (a1 & a2 ...) | (b1 & b2 ...)`; so the pairs are not built at all
                */
               if((this.value as ReadonlySet<string>).size * other.value.size > this.limit) {
                   const common = new Set(stepsInAll(this.value as ReadonlySet<string>)).union(new Set(stepsInAll(other.value)));
                   return new BranchPathDomain([encodePath(common)], this.limit) as this;
               }
               const theirs = [...other.value].map(stepsOf);
               const mine = [...this.value as ReadonlySet<string>].map(stepsOf);
               return this.create(mine.flatMap(a => theirs.map(b => encodePath(a.union(b)))));
           }
       
           /** Every path continued by taking the branch. */
           public taking(step: BranchStep): this {
               if(!this.isValue()) {
                   return this;
               }
               const taken = encodeStep(step);
               const common = (this as BranchPathDomain).common;
               return BranchPathDomain.withCommon(this.create([...this.value].map(path => withStep(path, taken))), common === undefined ? undefined : new Set(common).add(taken));
           }
       
           /**
            * The paths, each a list of the branches it takes, `undefined` for Top. Two paths that only differ in which way one branch
            * went are one path without that branch, as the node is reached either way (`if(c) a else b; d` reaches `d` whatever `c` is),
            * unless `mergeable` says something hangs on the branch it went.
            */
           public paths(mergeable: (cause: NodeId) => boolean = () => true): readonly (readonly BranchStep[])[] | undefined {
               return this.isValue() ? resolved([...this.value].map(stepsOf), step => mergeable(decodeStep(step).cause)).map(steps => [...steps].map(decodeStep)) : undefined;
           }
       }
       ```
       
       </details>
       
      </details>
   * [IntervalDomain](https://github.com/flowr-analysis/flowr/tree/main/src/abstract-interpretation/domains/interval-domain.ts#L26)   
     The interval abstract domain as intervals with possibly infinite bounds representing possible numeric values.
     The Bottom element is defined as
     <code>Bottom</code>
     symbol and the Top element is defined as the interval [-∞, +∞].
     <details><summary style="color:gray">Defined at <a href="https://github.com/flowr-analysis/flowr/tree/main/src/abstract-interpretation/domains/interval-domain.ts#L26">src/abstract-interpretation/domains/interval-domain.ts#L26</a></summary>
     
     ```ts
     /**
      * The interval abstract domain as intervals with possibly infinite bounds representing possible numeric values.
      * The Bottom element is defined as {@link Bottom} symbol and the Top element is defined as the interval [-∞, +∞].
      * @template Value - Type of the constraint in the abstract domain (Top, Bottom, or an actual value)
      */
     export class IntervalDomain<Value extends IntervalLift = IntervalLift>
         extends AbstractDomain<IntervalValue, IntervalTop, IntervalBottom, Value>
         implements NumericDomain {
     
         constructor(value: Value) {
             if(Array.isArray(value)) {
                 if(value.some(Number.isNaN) || value[0] > value[1] || value[0] === +Infinity || value[1] === -Infinity) {
                     super(Bottom as Value);
                 } else {
                     super([value[0], value[1]] as const as Value);
                 }
             } else {
                 super(value);
             }
         }
     
         public create(value: IntervalLift): this {
             return new IntervalDomain(value) as this;
         }
     
         public get lower(): IntervalBound<Value> {
             return (this.isValue() ? this.value[0] : Bottom) as IntervalBound<Value>;
         }
     
         public get upper(): IntervalBound<Value> {
             return (this.isValue() ? this.value[1] : Bottom) as IntervalBound<Value>;
         }
     
         public from(...values: number[]): this {
             if(values.length === 0) {
                 return this.bottom();
             }
             return this.create([Math.min(...values), Math.max(...values)]);
         }
     
         public static top(): IntervalDomain<IntervalTop> {
             return new this(IntervalTop);
         }
     
         public static bottom(): IntervalDomain<IntervalBottom> {
             return new this(Bottom);
         }
     
         public static from(...values: number[]): IntervalDomain {
             if(values.length === 0) {
                 return this.bottom();
             }
             return new this([Math.min(...values), Math.max(...values)]);
         }
     
         public top(): this & IntervalDomain<IntervalTop> {
             return this.create(IntervalTop) as this & IntervalDomain<IntervalTop>;
         }
     
         public bottom(): this & IntervalDomain<IntervalBottom> {
             return this.create(Bottom) as this & IntervalDomain<IntervalBottom>;
         }
     
         protected equalsValue(this: IntervalDomain<IntervalValue>, other: IntervalDomain<IntervalValue>): boolean {
             return this.lower === other.lower && this.upper === other.upper;
         }
     
         protected leqValue(this: IntervalDomain<IntervalValue>, other: IntervalDomain<IntervalValue>): boolean {
             return other.lower <= this.lower && this.upper <= other.upper;
         }
     
         protected joinValue(this: this & IntervalDomain<IntervalValue>, other: IntervalDomain<IntervalValue>): this {
             return this.create([Math.min(this.lower, other.lower), Math.max(this.upper, other.upper)]);
         }
     
         protected meetValue(this: this & IntervalDomain<IntervalValue>, other: IntervalDomain<IntervalValue>): this {
             return this.create([Math.max(this.lower, other.lower), Math.min(this.upper, other.upper)]);
         }
     
         /** The open (unconstrained) lower bound of the interval; subclasses over a restricted domain (e.g. {@link PosIntervalDomain}) may tighten it. */
         protected minLower(): number {
             return -Infinity;
         }
     
         protected widenValue(this: this & IntervalDomain<IntervalValue>, other: IntervalDomain<IntervalValue>): this {
             return this.create([this.lower <= other.lower ? this.lower : this.minLower(), this.upper >= other.upper ? this.upper : +Infinity]);
         }
     
         protected narrowValue(this: this & IntervalDomain<IntervalValue>, other: IntervalDomain<IntervalValue>): this {
             if(Math.max(this.lower, other.lower) > Math.min(this.upper, other.upper)) {
                 return this.bottom();
             }
             return this.create([
                 this.lower === this.minLower() ? other.lower : this.lower,
                 this.upper === +Infinity ? other.upper : this.upper
             ]);
         }
     
         public satisfies(value: number, comparator: NumericalComparator = NumericalComparator.Equal): Ternary {
             switch(comparator) {
                 case NumericalComparator.Equal: {
                     if(this.isValue() && this.lower <= value && value <= this.upper) {
                         return this.lower === this.upper ? Ternary.Always : Ternary.Maybe;
                     } else {
                         return Ternary.Never;
                     }
                 }
                 case NumericalComparator.Less: {
                     if(this.isValue() && value < this.upper) {
                         return value < this.lower ? Ternary.Always : Ternary.Maybe;
                     } else {
                         return Ternary.Never;
                     }
                 }
                 case NumericalComparator.LessOrEqual: {
                     if(this.isValue() && value <= this.upper) {
                         return value <= this.lower ? Ternary.Always : Ternary.Maybe;
                     } else {
                         return Ternary.Never;
                     }
                 }
                 case NumericalComparator.Greater: {
                     if(this.isValue() && this.lower <= value) {
                         return this.upper <= value ? Ternary.Always : Ternary.Maybe;
                     } else {
                         return Ternary.Never;
                     }
                 }
                 case NumericalComparator.GreaterOrEqual: {
                     if(this.isValue() && this.lower < value) {
                         return this.upper < value ? Ternary.Always : Ternary.Maybe;
                     } else {
                         return Ternary.Never;
                     }
                 }
                 default: {
                     assertUnreachable(comparator);
                 }
             }
         }
     
         public negate(): this {
             if(this.isValue()) {
                 return this.create([-this.value[1], -this.value[0]]);
             }
             return this.bottom();
         }
     
         /** Unwraps `this` and `other` to {@link IntervalValue}s and runs `op` with them, as long as both are actual values; falls back to Bottom otherwise. Shared by the binary numeric operations below. */
         protected binaryOp(other: this | IntervalLift, op: (thisValue: IntervalValue, otherValue: IntervalValue) => this): this {
             const otherValue = other instanceof AbstractDomain ? other.value : other;
     
             if(this.isValue() && otherValue !== Bottom) {
                 return op(this.value, otherValue);
             }
             return this.bottom();
         }
     
         public add(other: this | IntervalLift): this {
             return this.binaryOp(other, (thisValue, otherValue) => this.create([thisValue[0] + otherValue[0], thisValue[1] + otherValue[1]]));
         }
     
         public subtract(other: this | IntervalLift): this {
             return this.binaryOp(other, (thisValue, otherValue) => this.create([thisValue[0] - otherValue[0], thisValue[1] - otherValue[1]]));
         }
     
         public multiply(other: this | IntervalLift): this {
             return this.binaryOp(other, (thisValue, otherValue) => {
                 const products = [
                     thisValue[0] * otherValue[0],
                     thisValue[0] * otherValue[1],
                     thisValue[1] * otherValue[0],
                     thisValue[1] * otherValue[1]
                 ];
                 return this.create([Math.min(...products), Math.max(...products)]);
             });
         }
     
         public divide(other: this | IntervalLift): this {
             return this.binaryOp(other, (thisValue, otherValue) => {
                 if(otherValue[0] <= 0 && 0 <= otherValue[1]) {
                     return this.top();
                 }
                 return this.multiply(this.create([1 / otherValue[1], 1 / otherValue[0]]));
             });
         }
     
         public min(other: this | IntervalLift): this {
             return this.binaryOp(other, (thisValue, otherValue) => this.create([Math.min(thisValue[0], otherValue[0]), Math.min(thisValue[1], otherValue[1])]));
         }
     
         public max(other: this | IntervalLift): this {
             return this.binaryOp(other, (thisValue, otherValue) => this.create([Math.max(thisValue[0], otherValue[0]), Math.max(thisValue[1], otherValue[1])]));
         }
     
         /** Extends the lower bound of the current abstract value down to {@link minLower}. */
         public widenDown(): this {
             if(this.isValue()) {
                 return this.create([this.minLower(), this.upper]);
             }
             return this.bottom();
         }
     
         /** Extends the upper bound of the current abstract value up to +∞. */
         public widenUp(): this {
             if(this.isValue()) {
                 return this.create([this.lower, +Infinity]);
             }
             return this.bottom();
         }
     
         protected jsonify(): unknown {
             return this.value;
         }
     
         protected stringify(this: IntervalDomain<IntervalValue>): string {
             return `[${Number.isFinite(this.lower) ? this.lower : '-∞'}, ${Number.isFinite(this.upper) ? this.upper : '+∞'}]`;
         }
     
         public isTop(): this is this & IntervalDomain<IntervalTop> {
             return this.value !== Bottom && this.lower === -Infinity && this.upper === +Infinity;
         }
     
         public isBottom(): this is this & IntervalDomain<IntervalBottom> {
             return this.value === Bottom;
         }
     
         public isValue(): this is this & IntervalDomain<IntervalValue> {
             return this.value !== Bottom;
         }
     
         public isFinite(): this is this & IntervalDomain<IntervalValue> {
             return this.isValue() && Number.isFinite(this.lower) && Number.isFinite(this.upper);
         }
     }
     ```
     
     </details>
     
      <details><summary>View more (PosIntervalDomain)</summary>

     * [PosIntervalDomain](https://github.com/flowr-analysis/flowr/tree/main/src/abstract-interpretation/domains/positive-interval-domain.ts#L21)   
       The positive interval abstract domain as positive intervals with possibly zero lower bounds and infinite upper bounds representing possible numeric values.
       The Bottom element is defined as
       <code>Bottom</code>
       symbol and the Top element is defined as the interval [0, +∞].
       <details><summary style="color:gray">Defined at <a href="https://github.com/flowr-analysis/flowr/tree/main/src/abstract-interpretation/domains/positive-interval-domain.ts#L21">src/abstract-interpretation/domains/positive-interval-domain.ts#L21</a></summary>
       
       ```ts
       /**
        * The positive interval abstract domain as positive intervals with possibly zero lower bounds and infinite upper bounds representing possible numeric values.
        * The Bottom element is defined as {@link Bottom} symbol and the Top element is defined as the interval [0, +∞].
        * @template Value - Type of the constraint in the abstract domain (Top, Bottom, or an actual value)
        */
       export class PosIntervalDomain<Value extends PosIntervalLift = PosIntervalLift>
           extends IntervalDomain<Value> {
       
           constructor(value: Value) {
               if(Array.isArray(value) && value[0] < 0) {
                   super(Bottom as Value);
               } else {
                   super(value);
               }
           }
       
           public create(value: PosIntervalLift): this {
               return new PosIntervalDomain(value) as this;
           }
       
           public static top(): PosIntervalDomain<PosIntervalTop> {
               return new this(PosIntervalTop);
           }
       
           public static bottom(): PosIntervalDomain<PosIntervalBottom> {
               return new this(Bottom);
           }
       
           public top(): this & PosIntervalDomain<PosIntervalTop> {
               return this.create(PosIntervalTop) as this & PosIntervalDomain<PosIntervalTop>;
           }
       
           protected minLower(): number {
               return 0;
           }
       
           public subtract(other: this | PosIntervalLift): this {
               return this.binaryOp(other, (thisValue, otherValue) => this.create([Math.max(thisValue[0] - otherValue[0], 0), Math.max(thisValue[1] - otherValue[1], 0)]));
           }
       
           public isTop(): this is this & PosIntervalDomain<PosIntervalTop> {
               return this.value !== Bottom && this.lower === 0 && this.upper === +Infinity;
           }
       }
       ```
       
       </details>
       
      </details>
   * [PartialProductDomain](https://github.com/flowr-analysis/flowr/tree/main/src/abstract-interpretation/domains/partial-product-domain.ts#L24)   
     A partial product abstract domain as named Cartesian product of (optional) sub abstract domains.
     The sub abstract domains are represented by a (partial) record mapping property names to abstract domains.
     The Bottom element is defined as mapping every sub abstract domain to Bottom and the Top element is defined as having no sub abstract domain value.
     <details><summary style="color:gray">Defined at <a href="https://github.com/flowr-analysis/flowr/tree/main/src/abstract-interpretation/domains/partial-product-domain.ts#L24">src/abstract-interpretation/domains/partial-product-domain.ts#L24</a></summary>
     
     ```ts
     /**
      * A partial product abstract domain as named Cartesian product of (optional) sub abstract domains.
      * The sub abstract domains are represented by a (partial) record mapping property names to abstract domains.
      * The Bottom element is defined as mapping every sub abstract domain to Bottom and the Top element is defined as having no sub abstract domain value.
      * @template Product - Type of the abstract product of the product domain mapping (optional) property names to abstract domains
      */
     export abstract class PartialProductDomain<Product extends PartialProduct>
         extends AbstractDomain<Product, Product, Product> {
     
         public readonly domain:     Required<Product>;
         public readonly reductions: readonly ProductReduction<Product>[];
     
         constructor(value: Product, domain: Required<Product>, reductions: readonly ProductReduction<Product>[] = [], reduce = true) {
             super(Record.mapPartialProps(value, entry => entry.create(entry.value)) as Product);
     
             this.reductions = reductions;
             this.domain = domain;
     
             if(reduce) {
                 (this._value as Writable<Product>) = this.reduce(this.value);
             }
         }
     
         public abstract create(value: Product, reduce?: boolean): this;
     
         public bottom(): this {
             const result = {} as Product;
     
             for(const key in this.domain) {
                 result[key] = this.domain[key]?.bottom() as typeof result[typeof key];
             }
             return this.create(result);
         }
     
         public top(): this {
             return this.create({} as Product);
         }
     
         /** Compares each sub abstract domain value pointwise with `cmp`; `skipWhenOtherUndefined` treats a missing (Top) property on `other` as trivially satisfying `cmp` instead of a mismatch. */
         private compareValues(other: this, cmp: (a: AnyAbstractDomain, b: AnyAbstractDomain) => boolean, skipWhenOtherUndefined: boolean): boolean {
             if(this.value === other.value) {
                 return true;
             }
             for(const key in this.value) {
                 if(this.value[key] === other.value[key] || (skipWhenOtherUndefined && other.value[key] === undefined)) {
                     continue;
                 } else if(this.value[key] === undefined || other.value[key] === undefined || !cmp(this.value[key], other.value[key])) {
                     return false;
                 }
             }
             return true;
         }
     
         protected equalsValue(other: this): boolean {
             return this.compareValues(other, (a, b) => a.equals(b), false);
         }
     
         protected leqValue(other: this): boolean {
             return this.compareValues(other, (a, b) => a.leq(b), true);
         }
     
         /** Combines each sub abstract domain value pointwise with `op`, keeping a property only if it is defined on both sides (used by join and widen). */
         private combineDefined(other: this, op: PointwiseOp): this {
             const result = {} as Product;
     
             for(const key in this.domain) {
                 if(this.value[key] !== undefined && other.value[key] !== undefined) {
                     result[key] = op(this.value[key], other.value[key]) as typeof result[typeof key];
                 }
             }
             return this.create(result);
         }
     
         protected joinValue(other: this): this {
             return this.combineDefined(other, (a, b) => a.join(b));
         }
     
         protected widenValue(other: this): this {
             return this.combineDefined(other, (a, b) => a.widen(b));
         }
     
         /** Combines each sub abstract domain value pointwise with `op`, falling back to whichever side has a value if the other property is missing (used by meet and narrow). */
         private combineOrFallback(other: this, op: PointwiseOp): this {
             const result = {} as Product;
     
             for(const key in this.domain) {
                 if(this.value[key] === undefined) {
                     result[key] = other.value[key];
                 } else if(other.value[key] === undefined) {
                     result[key] = this.value[key];
                 } else {
                     result[key] = op(this.value[key], other.value[key]) as typeof result[typeof key];
                 }
             }
             return this.create(result);
         }
     
         protected meetValue(other: this): this {
             return this.combineOrFallback(other, (a, b) => a.meet(b));
         }
     
         protected narrowValue(other: this): this {
             return this.combineOrFallback(other, (a, b) => a.narrow(b));
         }
     
         protected jsonify(): unknown {
             return Record.mapPartialProps(this.value, entry => entry.toJSON());
         }
     
         protected stringify(): string {
             return '(' + Record.entries(this.value).filter(([, value]) => isNotUndefined(value)).map(([key, value]) => `${key}: ${value.toString()}`).join(', ') + ')';
         }
     
         public isTop(): boolean;
         public isTop(): this is this;
         public isTop(): this is this {
             return !Record.values(this.value).some(isNotUndefined);
         }
     
         public isBottom(): boolean;
         public isBottom(): this is this;
         public isBottom(): this is this {
             const values = Record.values(this.value);
             return values.length > 0 && values.every(value => value.isBottom());
         }
     
         public isValue(): boolean;
         public isValue(): this is this;
         public isValue(): this is this {
             return true;
         }
     
         /**
          * Applies the {@link reductions} of the (reduced) product domain to refine the abstract value based on its components.
          * Subclasses may override this to implement a fixed reduction instead of (or in addition to) the configurable reductions.
          */
         protected reduce(value: Product): Product {
             return this.reductions.reduce((current, reduction) => reduction(current), value);
         }
     }
     ```
     
     </details>
     
      <details><summary>View more (MultiValueDomain, ProductDomain)</summary>

     * [MultiValueDomain](https://github.com/flowr-analysis/flowr/tree/main/src/abstract-interpretation/domains/multi-value-state-domain.ts#L77)   
       A multi-value abstract domain as a (partial) product domain that combines multiple abstract domains.
       The Bottom element is defined as mapping every sub abstract domain to Bottom and the Top element is defined as having no sub abstract domain value.
       <details><summary style="color:gray">Defined at <a href="https://github.com/flowr-analysis/flowr/tree/main/src/abstract-interpretation/domains/multi-value-state-domain.ts#L77">src/abstract-interpretation/domains/multi-value-state-domain.ts#L77</a></summary>
       
       ```ts
       /**
        * A multi-value abstract domain as a (partial) product domain that combines multiple abstract domains.
        * The Bottom element is defined as mapping every sub abstract domain to Bottom and the Top element is defined as having no sub abstract domain value.
        * @template Product - Type of the abstract product of the multi-value domain combining multiple abstract values
        * @see {@link MultiValueStateDomain} for a state abstract domain of a multi-value domain
        */
       export class MultiValueDomain<Product extends PartialProduct>
           extends PartialProductDomain<Product> {
       
           constructor(value: Product, domain: Required<Product>, reductions: readonly ProductReduction<Product>[] = []) {
               super(value, domain, reductions);
           }
       
           public create(value: Product): this {
               return new MultiValueDomain(value, this.domain, this.reductions) as this;
           }
       
           public static top<Product extends AbstractProduct>(domain: Required<Product>, reductions: readonly ProductReduction<Product>[] = []): MultiValueDomain<Product> {
               return new MultiValueDomain({} as Product, domain, reductions);
           }
       }
       ```
       
       </details>
       
     * [ProductDomain](https://github.com/flowr-analysis/flowr/tree/main/src/abstract-interpretation/domains/product-domain.ts#L10)   
       A product abstract domain as named Cartesian product of sub abstract domains.
       The sub abstract domains are represented by a record mapping property names to abstract domains.
       The Bottom element is defined as mapping every sub abstract domain to Bottom and the Top element is defined as mapping every sub abstract domain to Top.
       <details><summary style="color:gray">Defined at <a href="https://github.com/flowr-analysis/flowr/tree/main/src/abstract-interpretation/domains/product-domain.ts#L10">src/abstract-interpretation/domains/product-domain.ts#L10</a></summary>
       
       ```ts
       /**
        * A product abstract domain as named Cartesian product of sub abstract domains.
        * The sub abstract domains are represented by a record mapping property names to abstract domains.
        * The Bottom element is defined as mapping every sub abstract domain to Bottom and the Top element is defined as mapping every sub abstract domain to Top.
        * @template Product - Type of the abstract product of the product domain mapping property names to abstract domains
        */
       export abstract class ProductDomain<Product extends AbstractProduct>
           extends PartialProductDomain<Product> {
       
           constructor(value: Product) {
               super(value, value as Required<Product>);
           }
       
           public abstract create(value: Product, reduce?: boolean): this;
       
           public top(): this {
               const result = {} as Product;
       
               for(const key in this.domain) {
                   result[key] = this.domain[key]?.top();
               }
               return this.create(result);
           }
       
           public isTop(): boolean;
           public isTop(): this is this;
           public isTop(): this is this {
               return Record.values(this.value).every(value => value.isTop());
           }
       }
       ```
       
       </details>
       
        <details><summary>View more (DataFrameDomain)</summary>

       * [DataFrameDomain](https://github.com/flowr-analysis/flowr/tree/main/src/abstract-interpretation/data-frame/dataframe-domain.ts#L13)   
         The data frame abstract domain as product domain of a column names domain, column count domain, and row count domain.
         <details><summary style="color:gray">Defined at <a href="https://github.com/flowr-analysis/flowr/tree/main/src/abstract-interpretation/data-frame/dataframe-domain.ts#L13">src/abstract-interpretation/data-frame/dataframe-domain.ts#L13</a></summary>
         
         ```ts
         /** The data frame abstract domain as product domain of a column names domain, column count domain, and row count domain. */
         export class DataFrameDomain extends ProductDomain<AbstractDataFrameShape> {
             public create(value: AbstractDataFrameShape): this {
                 return new DataFrameDomain(value) as this;
             }
         
             /** The current abstract value of the column names domain. */
             public get colnames(): AbstractDataFrameShape['colnames'] {
                 return this.value.colnames;
             }
         
             /** The current abstract value of the column count domain. */
             public get cols(): AbstractDataFrameShape['cols'] {
                 return this.value.cols;
             }
         
             /** The current abstract value of the row count domain. */
             public get rows(): AbstractDataFrameShape['rows'] {
                 return this.value.rows;
             }
         
             public static bottom(maxColNames?: number): DataFrameDomain {
                 return new DataFrameDomain({
                     colnames: SetRangeDomain.bottom(maxColNames),
                     cols:     PosIntervalDomain.bottom(),
                     rows:     PosIntervalDomain.bottom()
                 });
             }
         
             public static top(maxColNames?: number): DataFrameDomain {
                 return new DataFrameDomain({
                     colnames: SetRangeDomain.top(maxColNames),
                     cols:     PosIntervalDomain.top(),
                     rows:     PosIntervalDomain.top()
                 });
             }
         
             protected reduce(value: AbstractDataFrameShape): AbstractDataFrameShape {
                 if(value.colnames.isValue() && value.cols.isValue()) {
                     const minColNames = value.colnames.must.size;
                     const maxColNames = value.colnames.isFinite() ? value.colnames.must.size + value.colnames.may.size : Infinity;
         
                     if(minColNames >= value.cols.upper) {
                         value = { ...value, colnames: value.colnames.create({ must: value.colnames.must, may: new Set() }) };
                     } else if(value.colnames.isFinite() && value.colnames.may.size > 0 && maxColNames <= value.cols.lower) {
                         value = { ...value, colnames: value.colnames.create({ must: value.colnames.upper(), may: new Set() }) };
                     }
                 }
                 if(value.colnames.isValue() && value.cols.isValue()) {
                     const minColNames = value.colnames.must.size;
                     const maxColNames = value.colnames.isFinite() ? value.colnames.must.size + value.colnames.may.size : Infinity;
         
                     if((minColNames > value.cols.lower || maxColNames < value.cols.upper) && Math.max(minColNames, value.cols.lower) <= Math.min(maxColNames, value.cols.upper)) {
                         value = {
                             ...value,
                             cols: value.cols.create([Math.max(minColNames, value.cols.lower), Math.min(maxColNames, value.cols.upper)])
                         };
                     }
                 }
                 return value;
             }
         }
         ```
         
         </details>
         
        </details>

      </details>
   * [SetRangeDomain](https://github.com/flowr-analysis/flowr/tree/main/src/abstract-interpretation/domains/set-range-domain.ts#L38)   
     The set range abstract domain as range of possible value sets with a set of values that must be present and a set of values that may be present
     (similar to an interval-like structure with a lower bound and a difference to the upper bound).
     The Bottom element is defined as
     <code>Bottom</code>
     symbol and the Top element is defined as the range `[∅, Top]` where the must set is the empty set and the may set is
     <code>Top</code>
     .
     <details><summary style="color:gray">Defined at <a href="https://github.com/flowr-analysis/flowr/tree/main/src/abstract-interpretation/domains/set-range-domain.ts#L38">src/abstract-interpretation/domains/set-range-domain.ts#L38</a></summary>
     
     ```ts
     /**
      * The set range abstract domain as range of possible value sets with a set of values that must be present and a set of values that may be present
      * (similar to an interval-like structure with a lower bound and a difference to the upper bound).
      * The Bottom element is defined as {@link Bottom} symbol and the Top element is defined as the range `[∅, Top]` where the must set is the empty set and the may set is {@link Top}.
      * @template T     - Type of the values in the sets in the abstract domain
      * @template Value - Type of the constraint in the abstract domain (Top, Bottom, or an actual value)
      */
     export class SetRangeDomain<T, Value extends SetRangeLift<T> = SetRangeLift<T>>
         extends AbstractDomain<SetRangeValue<T>, SetRangeTop, SetRangeBottom, Value>
         implements SetDomain<T> {
     
         public readonly limit:      SetRangeLimit;
         protected readonly setType: typeof Set<T>;
     
         /**
          * @param value   - The abstract value to start from.
          * @param limit   - A limit for the maximum number of elements to store in the must set and may set before over-approximation
          * @param setType - An optional set constructor for the domain elements if the type `T` is not storable in a HashSet
          */
         constructor(value: Value | ArrayRangeValue<T>, limit: SetRangeLimit | number = DEFAULT_INFERENCE_LIMIT, setType: typeof Set<T> = Set) {
             limit = typeof limit === 'number' ? { must: limit, may: limit } : limit;
     
             if(value !== Bottom) {
                 const mustSet = new setType(value.must);
                 const maySet = value.may === Top ? Top : new setType(value.may);
                 const mustExceeds = mustSet.size > limit.must;
                 const mayExceeds = maySet === Top || maySet.size > limit.may || mustSet.size + maySet.size > limit.must + limit.may;
     
                 const must = mustExceeds ? new setType(mustSet.values().take(limit.must)) : mustSet;
                 const may = mayExceeds ? Top : mustSet.union(maySet).difference(must);
                 super({ must, may } as Value);
             } else {
                 super(value);
             }
             this.limit = limit;
             this.setType = setType;
         }
     
         public create(value: SetRangeLift<T> | ArrayRangeValue<T>): this {
             return new SetRangeDomain(value, this.limit, this.setType) as this;
         }
     
         /** The set of values that must be present in the set. */
         public get must(): SetRangeMustSet<T, Value> {
             return (this.isValue() ? this.value.must : Bottom) as SetRangeMustSet<T, Value>;
         }
     
         /** The set of values that may be present in the set (can be {@link Top}). */
         public get may(): SetRangeMaySet<T, Value> {
             return (this.isValue() ? this.value.may : Bottom) as SetRangeMaySet<T, Value>;
         }
     
         /** The lower bound of the set range representing all values that must be present (equals the must set). */
         public lower(this: SetRangeDomain<T, SetRangeValue<T>>): ReadonlySet<T>;
         public lower(this: SetRangeDomain<T, SetRangeLift<T>>): ReadonlySet<T> | typeof Bottom;
         public lower(): ReadonlySet<T> | typeof Bottom {
             return this.must;
         }
     
         /** The upper bound of the set range representing all values that can possibly be present (union of must set and may set). */
         public upper(this: SetRangeDomain<T, SetRangeFinite<T>>): ReadonlySet<T>;
         public upper(this: SetRangeDomain<T, SetRangeValue<T>>): ReadonlySet<T> | typeof Top;
         public upper(this: SetRangeDomain<T, SetRangeLift<T>>): ReadonlySet<T> | typeof Top | typeof Bottom;
         public upper(): ReadonlySet<T> | typeof Top | typeof Bottom {
             return this.isFinite() ? this.must.union(this.may) : this.may;
         }
     
         public from(...values: ReadonlySet<T>[] | T[][]): this {
             if(values.length === 0) {
                 return this.bottom();
             }
             const sets = values.map(value => new Set(value));
             const must = sets.reduce((result, set) => result.intersection(set));
             const may = sets.reduce((result, set) => result.union(set)).difference(must);
     
             return this.create({ must, may });
         }
     
         public static top<T>(limit?: SetRangeLimit | number, setType?: typeof Set<T>): SetRangeDomain<T, SetRangeTop> {
             return new this(SetRangeTop, limit, setType);
         }
     
         public static bottom<T>(limit?: SetRangeLimit | number, setType?: typeof Set<T>): SetRangeDomain<T, SetRangeBottom> {
             return new this(Bottom, limit, setType);
         }
     
         public static from<T>(values: Set<T> | T[] | Set<T>[] | T[][], limit?: SetRangeLimit | number, setType?: typeof Set<T>): SetRangeDomain<T> {
             values = !Array.isArray(values) ? [values] : values.every(value => value instanceof Set || Array.isArray(value)) ? values : [values];
     
             if(values.length === 0) {
                 return this.bottom();
             }
             const sets = values.map(value => new Set(value));
             const must = sets.reduce((result, set) => result.intersection(set));
             const may = sets.reduce((result, set) => result.union(set)).difference(must);
     
             return new this({ must, may }, limit, setType);
         }
     
         public top(): this & SetRangeDomain<T, SetRangeTop> {
             return this.create(SetRangeTop) as this & SetRangeDomain<T, SetRangeTop>;
         }
     
         public bottom(): this & SetRangeDomain<T, SetRangeBottom> {
             return this.create(Bottom) as this & SetRangeDomain<T, SetRangeBottom>;
         }
     
         protected equalsValue(this: SetRangeDomain<T, SetRangeValue<T>>, other: SetRangeDomain<T, SetRangeValue<T>>): boolean {
             return setEquals(this.must, other.must) && (this.may === other.may || (this.may !== Top && other.may !== Top && setEquals(this.may, other.may)));
         }
     
         protected leqValue(this: SetRangeDomain<T, SetRangeValue<T>>, other: SetRangeDomain<T, SetRangeValue<T>>): boolean {
             const thisLower = this.lower(), thisUpper = this.upper();
             const otherLower = other.lower(), otherUpper = other.upper();
     
             return otherLower.isSubsetOf(thisLower) && (otherUpper === Top || (thisUpper !== Top && thisUpper.isSubsetOf(otherUpper)));
         }
     
         /** Builds a {@link SetRangeValue} from a must set and an upper bound, deriving the may set as the upper bound minus the must set. */
         private toRangeValue(must: ReadonlySet<T>, upper: ReadonlySet<T> | typeof Top): SetRangeValue<T> {
             return { must, may: upper === Top ? Top : upper.difference(must) };
         }
     
         /** The upper bound of the union of two sets bounded by `thisUpper` and `otherUpper` ({@link Top} if either is unbounded). Shared by {@link joinValue} and {@link union}. */
         private unionUpperBound(thisUpper: ReadonlySet<T> | typeof Top, otherUpper: ReadonlySet<T> | typeof Top): ReadonlySet<T> | typeof Top {
             if(thisUpper === Top || otherUpper === Top) {
                 return Top;
             }
             return thisUpper.union(otherUpper);
         }
     
         /** The upper bound of the intersection of two sets bounded by `thisUpper` and `otherUpper`. Shared by {@link meetValue} and {@link intersect}. */
         private intersectUpperBound(thisUpper: ReadonlySet<T> | typeof Top, otherUpper: ReadonlySet<T> | typeof Top): ReadonlySet<T> | typeof Top {
             if(thisUpper === Top) {
                 return otherUpper;
             } else if(otherUpper === Top) {
                 return thisUpper;
             }
             return thisUpper.intersection(otherUpper);
         }
     
         protected joinValue(this: this & SetRangeDomain<T, SetRangeValue<T>>, other: SetRangeDomain<T, SetRangeValue<T>>): this {
             const thisLower = this.lower(), thisUpper = this.upper();
             const otherLower = other.lower(), otherUpper = other.upper();
     
             const joinLower = thisLower.intersection(otherLower);
             return this.create(this.toRangeValue(joinLower, this.unionUpperBound(thisUpper, otherUpper)));
         }
     
         protected meetValue(this: this & SetRangeDomain<T, SetRangeValue<T>>, other: SetRangeDomain<T, SetRangeValue<T>>): this {
             const thisLower = this.lower(), thisUpper = this.upper();
             const otherLower = other.lower(), otherUpper = other.upper();
     
             const meetLower = thisLower.union(otherLower);
             const meetUpper = this.intersectUpperBound(thisUpper, otherUpper);
     
             if(meetUpper !== Top && !meetLower.isSubsetOf(meetUpper)) {
                 return this.bottom();
             }
             return this.create(this.toRangeValue(meetLower, meetUpper));
         }
     
         public union(other: this | SetRangeLift<T> | ArrayRangeValue<T>): this {
             other = other instanceof SetRangeDomain ? other : this.create(other);
     
             if(!this.isValue() || !other.isValue()) {
                 return this.bottom();
             }
             const thisLower = this.lower(), thisUpper = this.upper();
             const otherLower = other.lower(), otherUpper = other.upper();
     
             const unionLower = thisLower.union(otherLower);
             return this.create(this.toRangeValue(unionLower, this.unionUpperBound(thisUpper, otherUpper)));
         }
     
         public intersect(other: this | SetRangeLift<T> | ArrayRangeValue<T>): this {
             other = other instanceof SetRangeDomain ? other : this.create(other);
     
             if(!this.isValue() || !other.isValue()) {
                 return this.bottom();
             }
             const thisLower = this.lower(), thisUpper = this.upper();
             const otherLower = other.lower(), otherUpper = other.upper();
     
             const intersectLower = thisLower.intersection(otherLower);
             return this.create(this.toRangeValue(intersectLower, this.intersectUpperBound(thisUpper, otherUpper)));
         }
     
         public subtract(other: this | SetRangeLift<T> | ArrayRangeValue<T>): this {
             other = other instanceof SetRangeDomain ? other : this.create(other);
     
             if(!this.isValue() || !other.isValue()) {
                 return this.bottom();
             }
             const thisLower = this.lower(), thisUpper = this.upper();
             const otherLower = other.lower(), otherUpper = other.upper();
     
             let subtractLower;
     
             if(otherUpper === Top) {
                 subtractLower = new Set<never>();
             } else {
                 subtractLower = thisLower.difference(otherUpper);
             }
             let subtractUpper;
     
             if(thisUpper === Top) {
                 subtractUpper = Top;
             } else if(otherUpper === Top) {
                 subtractUpper = thisUpper.difference(otherLower);
             } else {
                 subtractUpper = thisUpper.difference(otherUpper);
             }
             return this.create(this.toRangeValue(subtractLower, subtractUpper));
         }
     
         protected widenValue(this: this & SetRangeDomain<T, SetRangeValue<T>>, other: SetRangeDomain<T, SetRangeValue<T>>): this {
             const thisLower = this.lower(), thisUpper = this.upper();
             const otherLower = other.lower(), otherUpper = other.upper();
     
             let widenLower;
     
             if(thisLower.isSubsetOf(otherLower)) {
                 widenLower = thisLower;
             } else {
                 widenLower = new Set<never>();
             }
             let widenUpper;
     
             if(thisUpper !== Top && otherUpper !== Top && otherUpper.isSubsetOf(thisUpper)) {
                 widenUpper = thisUpper;
             } else {
                 widenUpper = Top;
             }
             return this.create(this.toRangeValue(widenLower, widenUpper));
         }
     
         protected narrowValue(this: this & SetRangeDomain<T, SetRangeValue<T>>, other: SetRangeDomain<T, SetRangeValue<T>>): this {
             const thisLower = this.lower(), thisUpper = this.upper();
             const otherLower = other.lower(), otherUpper = other.upper();
     
             if(this.meetValue(other).isBottom()) {
                 return this.bottom();
             }
             let narrowLower;
     
             if(thisLower.size === 0) {
                 narrowLower = otherLower;
             } else {
                 narrowLower = thisLower;
             }
             let narrowUpper;
     
             if(thisUpper === Top) {
                 narrowUpper = otherUpper;
             } else {
                 narrowUpper = thisUpper;
             }
             return this.create(this.toRangeValue(narrowLower, narrowUpper));
         }
     
         public satisfies(set: ReadonlySet<T> | T[], comparator: SetComparator = SetComparator.Equal): Ternary {
             const lower = this.lower(), upper = this.upper();
             if(lower === Bottom || upper === Bottom) {
                 return Ternary.Never;
             }
             const value = new this.setType(set);
             switch(comparator) {
                 case SetComparator.Equal: {
                     if(lower.isSubsetOf(value) && (upper === Top || value.isSubsetOf(upper))) {
                         return upper !== Top && lower.size === upper.size ? Ternary.Always : Ternary.Maybe;
                     }
                     return Ternary.Never;
                 }
                 case SetComparator.SubsetOrEqual: {
                     if(upper === Top || value.isSubsetOf(upper)) {
                         return value.isSubsetOf(lower) ? Ternary.Always : Ternary.Maybe;
                     }
                     return Ternary.Never;
                 }
                 case SetComparator.Subset: {
                     if(upper === Top || (value.isSubsetOf(upper) && !setEquals(value, upper))) {
                         return value.isSubsetOf(lower) && !setEquals(value, lower) ? Ternary.Always : Ternary.Maybe;
                     }
                     return Ternary.Never;
                 }
                 case SetComparator.Intersect: {
                     if(this.isInfinite() || (this.isFinite() && [...set].some(value => this.may.has(value)))) {
                         return (this.isValue() && [...set].some(value => this.must.has(value))) ? Ternary.Always : Ternary.Maybe;
                     }
                     return Ternary.Never;
                 }
                 case SetComparator.NoIntersect: {
                     return TernaryLogic.negate(this.satisfies(set, SetComparator.Intersect));
                 }
                 default: {
                     assertUnreachable(comparator);
                 }
             }
         }
     
         /** Extends the must set of the current abstract value down to the empty set. */
         public widenDown(): this {
             if(this.isValue()) {
                 return this.create({ must: new this.setType(), may: this.upper() });
             }
             return this.bottom();
         }
     
         /** Extends the may set of the current abstract value up to {@link Top}. */
         public widenUp(): this {
             if(this.isValue()) {
                 return this.create({ must: this.must, may: Top });
             }
             return this.bottom();
         }
     
         protected jsonify(this: SetRangeDomain<T, SetRangeValue<T>>): unknown {
             const must = this.must.values().toArray();
             const may = this.may === Top ? Top.description : this.may.values().toArray();
     
             return { must, may };
         }
     
         protected stringify(this: SetRangeDomain<T, SetRangeValue<T>>): string {
             const must = this.must.values().map(AbstractDomain.toString).toArray().join(', ');
     
             if(this.may === Top) {
                 return `[{${must}}, ${TopSymbol}]`;
             }
             const may = this.may.values().map(AbstractDomain.toString).toArray().join(', ');
     
             return `[{${must}}, {${may}}]`;
         }
     
         public isTop(): this is this & SetRangeDomain<T, SetRangeTop> {
             return this.isValue() && this.must.size === 0 && this.may === Top;
         }
     
         public isBottom(): this is this & SetRangeDomain<T, SetRangeBottom> {
             return this.value === Bottom;
         }
     
         public isValue(): this is this & SetRangeDomain<T, SetRangeValue<T>> {
             return this.value !== Bottom;
         }
     
         public isFinite(): this is this & SetRangeDomain<T, SetRangeFinite<T>> {
             return this.isValue() && this.may !== Top;
         }
     
         public isInfinite(): this is this & SetRangeDomain<T, { readonly must: ReadonlySet<T>, readonly may: typeof Top }> {
             return this.isValue() && this.may === Top;
         }
     }
     ```
     
     </details>
     
   * [SetUpperBoundDomain](https://github.com/flowr-analysis/flowr/tree/main/src/abstract-interpretation/domains/set-upper-bound-domain.ts#L23)   
     The set upper bound abstract domain as sets capturing possible values of the concrete set bounded by a `limit` for the maximum number of inferred values.
     The Bottom element is defined as the
     <code>Bottom</code>
     and the Top element is defined as
     <code>Top</code>
     symbol.
     <details><summary style="color:gray">Defined at <a href="https://github.com/flowr-analysis/flowr/tree/main/src/abstract-interpretation/domains/set-upper-bound-domain.ts#L23">src/abstract-interpretation/domains/set-upper-bound-domain.ts#L23</a></summary>
     
     ```ts
     /**
      * The set upper bound abstract domain as sets capturing possible values of the concrete set bounded by a `limit` for the maximum number of inferred values.
      * The Bottom element is defined as the{@link Bottom} and the Top element is defined as {@link Top} symbol.
      * @template T     - Type of the values in the abstract domain
      * @template Value - Type of the constraint in the abstract domain (Top, Bottom, or an actual value)
      */
     export class SetUpperBoundDomain<T, Value extends SetUpperBoundLift<T> = SetUpperBoundLift<T>>
         extends AbstractDomain<SetUpperBoundValue<T>, SetUpperBoundTop, SetUpperBoundBottom, Value>
         implements SetDomain<T> {
     
         public readonly limit:      number;
         protected readonly setType: typeof Set<T>;
     
         /**
          * @param value   - The abstract value to start from.
          * @param limit   - A limit for the maximum number of elements to store in the set
          * @param setType - An optional set constructor for the domain elements if the type `T` is not storable in a HashSet
          */
         constructor(value: Value | T[], limit: number = DEFAULT_INFERENCE_LIMIT, setType: typeof Set<T> = Set) {
             if(value !== Top && value !== Bottom) {
                 if(Array.isArray(value)) {
                     super((value.length > limit ? Top : new setType(value)) as Value);
                 } else {
                     super((value.size > limit ? Top : new setType(value)) as Value);
                 }
             } else {
                 super(value);
             }
             this.limit = limit;
             this.setType = setType;
         }
     
         public create(value: SetUpperBoundLift<T> | T[]): this {
             return new SetUpperBoundDomain(value, this.limit, this.setType) as this;
         }
     
         public from(...values: ReadonlySet<T>[] | T[][]): this {
             if(values.length === 0) {
                 return this.bottom();
             }
             const sets = values.map(value => new Set(value));
     
             return this.create(sets.reduce((result, set) => result.union(set)));
         }
     
         public static top<T>(limit?: number, setType?: typeof Set<T>): SetUpperBoundDomain<T, SetUpperBoundTop> {
             return new this(Top, limit, setType);
         }
     
         public static bottom<T>(limit?: number, setType?: typeof Set<T>): SetUpperBoundDomain<T, SetUpperBoundBottom> {
             return new this(Bottom, limit, setType);
         }
     
         public static from<T>(values: Set<T> | T[] | Set<T>[] | T[][], limit?: number, setType?: typeof Set<T>): SetUpperBoundDomain<T> {
             values = !Array.isArray(values) ? [values] : values.every(value => value instanceof Set || Array.isArray(value)) ? values : [values];
     
             if(values.length === 0) {
                 return this.bottom();
             }
             const sets = values.map(value => new Set(value));
     
             return new this(sets.reduce((result, set) => result.union(set)), limit, setType);
         }
     
         public top(): this & SetUpperBoundDomain<T, SetUpperBoundTop> {
             return this.create(Top) as this & SetUpperBoundDomain<T, SetUpperBoundTop>;
         }
     
         public bottom(): this & SetUpperBoundDomain<T, SetUpperBoundBottom> {
             return this.create(Bottom) as this & SetUpperBoundDomain<T, SetUpperBoundBottom>;
         }
     
         protected equalsValue(this: SetUpperBoundDomain<T, SetUpperBoundValue<T>>, other: SetUpperBoundDomain<T, SetUpperBoundValue<T>>): boolean {
             return setEquals(this.value, other.value);
         }
     
         protected leqValue(this: SetUpperBoundDomain<T, SetUpperBoundValue<T>>, other: SetUpperBoundDomain<T, SetUpperBoundValue<T>>): boolean {
             return this.value.isSubsetOf(other.value);
         }
     
         protected joinValue(this: this & SetUpperBoundDomain<T, SetUpperBoundValue<T>>, other: SetUpperBoundDomain<T, SetUpperBoundValue<T>>): this {
             return this.create(this.value.union(other.value));
         }
     
         protected meetValue(this: this & SetUpperBoundDomain<T, SetUpperBoundValue<T>>, other: SetUpperBoundDomain<T, SetUpperBoundValue<T>>): this {
             return this.create(this.value.intersection(other.value));
         }
     
         public union(other: this | SetUpperBoundLift<T> | T[]): this {
             other = other instanceof AbstractDomain ? other : this.create(other);
     
             if(this.isBottom() || other.isBottom()) {
                 return this.bottom();
             }
             return this.join(other);
         }
     
         public intersect(other: this | SetUpperBoundLift<T> | T[]): this {
             other = other instanceof AbstractDomain ? other : this.create(other);
     
             if(this.isBottom() || other.isBottom()) {
                 return this.bottom();
             }
             return this.meet(other);
         }
     
         public subtract(other: this | SetUpperBoundLift<T>): this {
             other = other instanceof AbstractDomain ? other : this.create(other);
     
             if(this.isBottom() || other.isBottom()) {
                 return this.bottom();
             } else if(this.isValue() && other.isValue()) {
                 return this.create(this.value.difference(other.value));
             } else if(this.isValue()) {
                 return this.create(this.value);
             }
             return this.top();
         }
     
         public satisfies(set: ReadonlySet<T> | T[], comparator: SetComparator = SetComparator.Equal): Ternary {
             if(this.isTop()) {
                 return Ternary.Maybe;
             }
             const values = [...set];
             switch(comparator) {
                 case SetComparator.Equal:
                 case SetComparator.SubsetOrEqual: {
                     if(this.isValue() && values.length <= this.value.size && values.every(value => this.value.has(value))) {
                         return Ternary.Maybe;
                     }
                     return Ternary.Never;
                 }
                 case SetComparator.Subset: {
                     if(this.isValue() && values.length < this.value.size && values.every(value => this.value.has(value))) {
                         return Ternary.Maybe;
                     }
                     return Ternary.Never;
                 }
                 case SetComparator.Intersect: {
                     if(this.isTop() || this.isValue() && [...set].some(value => this.value.has(value))) {
                         return Ternary.Maybe;
                     }
                     return Ternary.Never;
                 }
                 case SetComparator.NoIntersect: {
                     return TernaryLogic.negate(this.satisfies(set, SetComparator.Intersect));
                 }
                 default: {
                     assertUnreachable(comparator);
                 }
             }
         }
     
         protected jsonify(this: SetUpperBoundDomain<T, SetUpperBoundValue<T>>): unknown {
             return this.value.values().toArray();
         }
     
         protected stringify(this: SetUpperBoundDomain<T, SetUpperBoundValue<T>>): string {
             return `{${this.value.values().map(AbstractDomain.toString).toArray().join(', ')}}`;
         }
     
         public isTop(): this is this & SetUpperBoundDomain<T, SetUpperBoundTop> {
             return this.value === Top;
         }
     
         public isBottom(): this is this & SetUpperBoundDomain<T, SetUpperBoundBottom> {
             return this.value === Bottom;
         }
     
         public isValue(): this is this & SetUpperBoundDomain<T, SetUpperBoundValue<T>> {
             return this.value !== Top && this.value !== Bottom;
         }
     }
     ```
     
     </details>
     
   * [SingletonDomain](https://github.com/flowr-analysis/flowr/tree/main/src/abstract-interpretation/domains/singleton-domain.ts#L21)   
     The singleton abstract domain as a single possible value.
     The Bottom element is defined as
     <code>Bottom</code>
     symbol and the Top element is defined as
     <code>Top</code>
     symbol.
     <details><summary style="color:gray">Defined at <a href="https://github.com/flowr-analysis/flowr/tree/main/src/abstract-interpretation/domains/singleton-domain.ts#L21">src/abstract-interpretation/domains/singleton-domain.ts#L21</a></summary>
     
     ```ts
     /**
      * The singleton abstract domain as a single possible value.
      * The Bottom element is defined as {@link Bottom} symbol and the Top element is defined as {@link Top} symbol.
      * @template T     - Type of the value in the abstract domain
      * @template Value - Type of the constraint in the abstract domain (Top, Bottom, or an actual value)
      */
     export class SingletonDomain<T, Value extends SingletonLift<T> = SingletonLift<T>>
         extends AbstractDomain<SingletonValue<T>, SingletonTop, SingletonBottom, Value>
         implements ValueDomain<T> {
     
         public create(value: SingletonLift<T>): this {
             return new SingletonDomain(value) as this;
         }
     
         public from(...values: T[]): this {
             if(values.length === 0) {
                 return this.bottom();
             } else if(values.length > 1) {
                 return this.top();
             }
             return this.create(values[0]);
         }
     
         public static top<T>(): SingletonDomain<T, SingletonTop> {
             return new this(Top);
         }
     
         public static bottom<T>(): SingletonDomain<T, SingletonBottom> {
             return new this(Bottom);
         }
     
         public static from<T>(...values: T[]): SingletonDomain<T> {
             if(values.length === 0) {
                 return this.bottom();
             } else if(values.length > 1) {
                 return this.top();
             }
             return new this(values[0]);
         }
     
         public top(): this & SingletonDomain<T, SingletonTop> {
             return this.create(Top) as this & SingletonDomain<T, SingletonTop>;
         }
     
         public bottom(): this & SingletonDomain<T, SingletonBottom> {
             return this.create(Bottom) as this & SingletonDomain<T, SingletonBottom>;
         }
     
         protected equalsValue(this: SingletonDomain<T, SingletonValue<T>>, other: SingletonDomain<T, SingletonValue<T>>): boolean {
             return this.value === other.value;
         }
     
         protected leqValue(this: SingletonDomain<T, SingletonValue<T>>, other: SingletonDomain<T, SingletonValue<T>>): boolean {
             return this.value <= other.value;
         }
     
         protected joinValue(this: this & SingletonDomain<T, SingletonValue<T>>, other: this & SingletonDomain<T, SingletonValue<T>>): this {
             return this.equals(other) ? this.create(this.value) : this.top();
         }
     
         protected meetValue(this: this & SingletonDomain<T, SingletonValue<T>>, other: this & SingletonDomain<T, SingletonValue<T>>): this {
             return this.equals(other) ? this.create(this.value) : this.bottom();
         }
     
         protected widenValue(this: this & SingletonDomain<T, SingletonValue<T>>, other: this & SingletonDomain<T, SingletonValue<T>>): this {
             return this.joinValue(other);  // Using join for widening as the lattice is finite
         }
     
         protected narrowValue(this: this & SingletonDomain<T, SingletonValue<T>>, other: this & SingletonDomain<T, SingletonValue<T>>): this {
             return this.meetValue(other);  // Using meet for narrowing as the lattice is finite
         }
     
         public satisfies(value: T): Ternary {
             if(this.equals(this.from(value))) {
                 return Ternary.Always;
             } else if(this.isTop()) {
                 return Ternary.Maybe;
             }
             return Ternary.Never;
         }
     
         protected jsonify(): unknown {
             return this.value;
         }
     
         protected stringify(): string {
             return AbstractDomain.toString(this.value);
         }
     
         public isTop(): this is this & SingletonDomain<T, SingletonTop> {
             return this.value === Top;
         }
     
         public isBottom(): this is this & SingletonDomain<T, SingletonBottom> {
             return this.value === Bottom;
         }
     
         public isValue(): this is this & SingletonDomain<T, SingletonValue<T>> {
             return this.value !== Top && this.value !== Bottom;
         }
     }
     ```
     
     </details>
     
   * [StateAbstractDomain](https://github.com/flowr-analysis/flowr/tree/main/src/abstract-interpretation/domains/state-abstract-domain.ts#L34)   
     A state abstract domain that maps AST node IDs of a program to abstract values of an abstract domain.
     The Bottom element is defined as
     <code>Bottom</code>
     symbol and the Top element as empty mapping.
     <details><summary style="color:gray">Defined at <a href="https://github.com/flowr-analysis/flowr/tree/main/src/abstract-interpretation/domains/state-abstract-domain.ts#L34">src/abstract-interpretation/domains/state-abstract-domain.ts#L34</a></summary>
     
     ```ts
     /**
      * A state abstract domain that maps AST node IDs of a program to abstract values of an abstract domain.
      * The Bottom element is defined as {@link Bottom} symbol and the Top element as empty mapping.
      * @template Domain - Type of the value abstract domain to map the AST node IDs to
      * @see {@link NodeId} for the node IDs of the AST nodes
      */
     export class StateAbstractDomain<Domain extends AnyAbstractDomain, Value extends StateDomainLift<Domain> = StateDomainLift<Domain>>
         extends AbstractDomain<StateDomainValue<Domain>, StateDomainTop, StateDomainBottom, Value>
         implements StateDomain<Domain> {
     
         public readonly domain:           Domain;
         /** Whether mapping a single {@link NodeId} to Bottom collapses the whole state to Bottom or keeps it as a regular entry */
         public readonly collapseOnBottom: boolean;
     
         constructor(value: Value, domain: Domain, collapseOnBottom = true) {
             super(copyOfState(value, collapseOnBottom) as Value);
             this.domain = domain;
             this.collapseOnBottom = collapseOnBottom;
         }
     
         public create(value: StateDomainLift<Domain>): this {
             return new StateAbstractDomain(value, this.domain, this.collapseOnBottom) as this;
         }
     
         public static top<Domain extends AnyAbstractDomain, StateDomain extends StateAbstractDomain<Domain, StateDomainTop>>(this: new (value: StateDomainTop, domain: Domain, collapseOnBottom?: boolean) => StateDomain, domain: Domain, collapseOnBottom = true): StateDomain {
             return new this(new Map<NodeId, never>(), domain, collapseOnBottom);
         }
     
         public static bottom<Domain extends AnyAbstractDomain, StateDomain extends StateAbstractDomain<Domain, StateDomainBottom>>(this: new (value: StateDomainBottom, domain: Domain, collapseOnBottom?: boolean) => StateDomain, domain: Domain, collapseOnBottom = true): StateDomain {
             return new this(Bottom, domain, collapseOnBottom);
         }
     
         public get(node: NodeId): Domain | undefined {
             return this.value === Bottom ? this.domain.bottom() : this.value.get(node);
         }
     
         public has(node: NodeId): boolean {
             return this.value !== Bottom && this.value.has(node);
         }
     
         public set(node: NodeId, value: Domain): void {
             if(this.value !== Bottom) {
                 (this._value as StateMap<Domain>).set(node, value);
             }
         }
     
         public remove(node: NodeId): void {
             if(this.value !== Bottom) {
                 (this._value as StateMap<Domain>).delete(node);
             }
         }
     
         public entries(): readonly [NodeId, Domain][] {
             return this.isValue() ? this.value.entries().toArray() : [];
         }
     
         public top(): this & StateAbstractDomain<Domain, StateDomainTop> {
             return this.create(new Map<NodeId, never>()) as this & StateAbstractDomain<Domain, StateDomainTop>;
         }
     
         public bottom(): this & StateAbstractDomain<Domain, StateDomainBottom> {
             return this.create(Bottom) as this & StateAbstractDomain<Domain, StateDomainBottom>;
         }
     
         /** Checks the map sizes with `sizeOk`, then compares every entry of `this` against `other` pointwise with `cmp` (used by equals and leq). */
         private compareValues(this: StateAbstractDomain<Domain, StateDomainValue<Domain>>, other: StateAbstractDomain<Domain, StateDomainValue<Domain>>, sizeOk: (thisSize: number, otherSize: number) => boolean, cmp: (a: Domain, b: Domain) => boolean): boolean {
             if(!sizeOk(this.value.size, other.value.size)) {
                 return false;
             }
             const mine = this.value as StateMap<Domain>;
             const theirs = other.value as StateMap<Domain>;
             if(mine.sharesWith(theirs)) {
                 /* a key neither of them changed holds the same value in both, and every domain value equals and is below itself */
                 for(const key of new Set([...mine.changedKeys(), ...theirs.changedKeys()])) {
                     const currValue = mine.get(key);
                     const otherValue = theirs.get(key);
                     if(currValue !== undefined && (otherValue === undefined || !cmp(currValue, otherValue))) {
                         return false;
                     }
                 }
                 return true;
             }
             for(const [key, currValue] of this.value.entries()) {
                 const otherValue = other.get(key);
     
                 if(otherValue === undefined || !cmp(currValue, otherValue)) {
                     return false;
                 }
             }
             return true;
         }
     
         protected equalsValue(this: StateAbstractDomain<Domain, StateDomainValue<Domain>>, other: StateAbstractDomain<Domain, StateDomainValue<Domain>>): boolean {
             return this.compareValues(other, (a, b) => a === b, (a, b) => a.equals(b));
         }
     
         protected leqValue(this: StateAbstractDomain<Domain, StateDomainValue<Domain>>, other: StateAbstractDomain<Domain, StateDomainValue<Domain>>): boolean {
             return this.compareValues(other, (a, b) => a <= b, (a, b) => a.leq(b));
         }
     
         /** Merges every entry of `other` into a copy of `this`, applying `op` pointwise where both sides have a value for a key (used by join and widen). */
         private unionCombine(this: this & StateAbstractDomain<Domain, StateDomainValue<Domain>>, other: StateAbstractDomain<Domain, StateDomainValue<Domain>>, op: (a: Domain, b: Domain) => Domain): this {
             return this.create((this.value as StateMap<Domain>).union(other.value as StateMap<Domain>, op));
         }
     
         protected joinValue(this: this & StateAbstractDomain<Domain, StateDomainValue<Domain>>, other: StateAbstractDomain<Domain, StateDomainValue<Domain>>): this {
             return this.unionCombine(other, (a, b) => a.join(b));
         }
     
         protected widenValue(this: this & StateAbstractDomain<Domain, StateDomainValue<Domain>>, other: StateAbstractDomain<Domain, StateDomainValue<Domain>>): this {
             return this.unionCombine(other, (a, b) => a.widen(b));
         }
     
         /** Combines only the entries shared between `this` and `other`, applying `op` pointwise (used by meet and narrow). */
         private intersectCombine(this: this & StateAbstractDomain<Domain, StateDomainValue<Domain>>, other: StateAbstractDomain<Domain, StateDomainValue<Domain>>, op: (a: Domain, b: Domain) => Domain): this {
             const result = new Map<NodeId, Domain>();
     
             for(const [key, currValue] of this.value.entries()) {
                 const otherValue = other.value.get(key);
     
                 if(otherValue !== undefined) {
                     result.set(key, op(currValue, otherValue));
                 }
             }
             return this.create(StateMap.adopt(result));
         }
     
         protected meetValue(this: this & StateAbstractDomain<Domain, StateDomainValue<Domain>>, other: StateAbstractDomain<Domain, StateDomainValue<Domain>>): this {
             return this.intersectCombine(other, (a, b) => a.meet(b));
         }
     
         protected narrowValue(this: this & StateAbstractDomain<Domain, StateDomainValue<Domain>>, other: StateAbstractDomain<Domain, StateDomainValue<Domain>>): this {
             return this.intersectCombine(other, (a, b) => a.narrow(b));
         }
     
         protected jsonify(this: StateAbstractDomain<Domain, StateDomainValue<Domain>>): unknown {
             return Object.fromEntries(this.value.entries().map(([key, value]) => [key, value.toJSON()]));
         }
     
         protected stringify(this: StateAbstractDomain<Domain, StateDomainValue<Domain>>): string {
             return '(' + this.value.entries().toArray().map(([key, value]) => `${key} -> ${value.toString()}`).join(', ') + ')';
         }
     
         public isTop(): this is this & StateAbstractDomain<Domain, StateDomainTop> {
             return this.value !== Bottom && this.value.size === 0;
         }
     
         public isBottom(): this is this & StateAbstractDomain<Domain, StateDomainBottom> {
             return this.value === Bottom;
         }
     
         public isValue(): this is this & StateAbstractDomain<Domain, StateDomainValue<Domain>> {
             return this.value !== Bottom;
         }
     
         public getBottomNodes(): NodeId[] {
             return this.value === Bottom ? [] : this.value.entries().filter(([, entry]) => entry.isBottom()).map(([key]) => key).toArray();
         }
     }
     ```
     
     </details>
     
      <details><summary>View more (MultiValueStateDomain)</summary>

     * [MultiValueStateDomain](https://github.com/flowr-analysis/flowr/tree/main/src/abstract-interpretation/domains/multi-value-state-domain.ts#L12)   
       A multi-value state abstract domain that maps AST node IDs to multiple abstract values from different abstract domains.
       <details><summary style="color:gray">Defined at <a href="https://github.com/flowr-analysis/flowr/tree/main/src/abstract-interpretation/domains/multi-value-state-domain.ts#L12">src/abstract-interpretation/domains/multi-value-state-domain.ts#L12</a></summary>
       
       ```ts
       /**
        * A multi-value state abstract domain that maps AST node IDs to multiple abstract values from different abstract domains.
        * @template Product - Type of the abstract product of the multi-value domain combining multiple abstract values
        * @see {@link NodeId} for the node IDs of the AST nodes
        */
       export class MultiValueStateDomain<Product extends PartialProduct, Value extends StateDomainLift<MultiValueDomain<Product>> = StateDomainLift<MultiValueDomain<Product>>>
           extends StateAbstractDomain<MultiValueDomain<Product>, Value> {
       
           constructor(value: Value, domain: Required<Product>, reductions: readonly ProductReduction<Product>[] = [], collapseOnBottom = true) {
               super(value, new MultiValueDomain(domain, domain, reductions), collapseOnBottom);
           }
       
           public create(value: StateDomainLift<MultiValueDomain<Product>>): this {
               return new MultiValueStateDomain(value, this.domain.domain, this.domain.reductions, this.collapseOnBottom) as this;
           }
       
           public getValue<Key extends keyof Product>(node: NodeId, property: Key): Product[Key] | undefined {
               if(this.value === Bottom) {
                   return this.domain.value[property]?.bottom() as Product[Key];
               }
               return this.get(node)?.value[property];
           }
       
           public hasValue(node: NodeId, property: keyof Product): boolean {
               return this.value !== Bottom && this.get(node)?.value[property] !== undefined;
           }
       
           public setValue<Key extends keyof Product>(node: NodeId, property: Key, value: Product[Key]): void {
               if(this.value === Bottom) {
                   return;
               }
               const oldValue = this.get(node);
               const newValue = { ...oldValue?.value ?? {}, [property]: value };
               this.set(node, this.domain.create(newValue as Product));
           }
       
           public removeValue<Key extends keyof Product>(node: NodeId, property: Key): void {
               if(this.value === Bottom) {
                   return;
               }
               const oldValue = this.get(node);
       
               if(oldValue !== undefined) {
                   const { [property]: _value, ...newValue } = oldValue.value;
                   this.set(node, this.domain.create(newValue as Product));
               }
           }
       
           public entries(): readonly [NodeId, MultiValueDomain<Product>][];
           public entries<Key extends keyof Product>(property: Key): readonly [NodeId, Product[Key]][];
           public entries<Key extends keyof Product>(property?: Key): readonly [NodeId, MultiValueDomain<Product>][] | readonly [NodeId, Product[Key]][] {
               if(property === undefined) {
                   return super.entries();
               } else if(this.value === Bottom) {
                   return [];
               }
               return super.entries().map(([id, domain]) => [id, domain.value[property]]);
           }
       
           public getBottomNodes(): NodeId[] {
               return this.value === Bottom ? [] : this.value.entries().filter(([, entry]) => Record.values(entry.value).some(value => value?.isBottom())).map(([key]) => key).toArray();
           }
       }
       ```
       
       </details>
       
      </details>

<details><summary>Class Diagram</summary>

All boxes link to their respective implementation in the source code.

```mermaid

---
  config:
    class:
      hideEmptyMembersBox: true
---
classDiagram
direction LR
class AbstractDomain~Value, Top, Bot, Lift extends Value | Top | Bot = Value | Top | Bot~{
    <<class>>
}
click AbstractDomain href "https://github.com/flowr-analysis/flowr/tree/main/src/abstract-interpretation/domains/abstract-domain.ts#L16" "An abstract domain as complete lattice with a widening and narrowing operator. All operations of value abstract domains should not modify the domain in#45;place but return new values using; #60;code#62;create#60;/code#62;; ."
class FiniteDomain~Top extends symbol, Bot extends symbol, Elements extends LatticeElements<Top, Bot>~{
    <<class>>
}
click FiniteDomain href "https://github.com/flowr-analysis/flowr/tree/main/src/taint-analysis/finite-domain.ts#L24" ""
class AnyAbstractDomain{
    <<type>>
}
style AnyAbstractDomain opacity:.35,fill:#FAFAFA
click AnyAbstractDomain href "https://github.com/flowr-analysis/flowr/tree/main/src/abstract-interpretation/domains/abstract-domain.ts#L254" "A type representing any abstract domain without additional information."
class BoundedSetDomain~T, Value extends BoundedSetLift<T> = BoundedSetLift<T>~{
    <<class>>
}
click BoundedSetDomain href "https://github.com/flowr-analysis/flowr/tree/main/src/abstract-interpretation/domains/bounded-set-domain.ts#L25" "The bounded set abstract domain as sets of possible values bounded by a #96;limit#96; indicating the maximum number of inferred values. The Bottom element is defined as the empty set and the Top element is defined as; #60;code#62;Top#60;/code#62;; symbol."
class BranchPathDomain{
    <<class>>
}
click BranchPathDomain href "https://github.com/flowr-analysis/flowr/tree/main/src/abstract-interpretation/branch-paths.ts#L139" "The ways a node is reached, each as the set of branches taken on the way, which is a disjunction of conjunctions#58; a join keeps the paths of either side, a meet takes the branches of both. Past; #60;code#62;MaxPaths#60;/code#62;; paths it keeps only the branches all of them take."
class TypeSet{
    <<type>>
}
style TypeSet opacity:.35,fill:#FAFAFA
click TypeSet href "https://github.com/flowr-analysis/flowr/tree/main/src/dataflow/fn/guards/guard-claims.ts#L88" ""
class IntervalDomain~Value extends IntervalLift = IntervalLift~{
    <<class>>
}
click IntervalDomain href "https://github.com/flowr-analysis/flowr/tree/main/src/abstract-interpretation/domains/interval-domain.ts#L26" "The interval abstract domain as intervals with possibly infinite bounds representing possible numeric values. The Bottom element is defined as; #60;code#62;Bottom#60;/code#62;; symbol and the Top element is defined as the interval #91;#45;∞, #43;∞#93;."
class PosIntervalDomain~Value extends PosIntervalLift = PosIntervalLift~{
    <<class>>
}
click PosIntervalDomain href "https://github.com/flowr-analysis/flowr/tree/main/src/abstract-interpretation/domains/positive-interval-domain.ts#L21" "The positive interval abstract domain as positive intervals with possibly zero lower bounds and infinite upper bounds representing possible numeric values. The Bottom element is defined as; #60;code#62;Bottom#60;/code#62;; symbol and the Top element is defined as the interval #91;0, #43;∞#93;."
class PartialProductDomain~Product extends PartialProduct~{
    <<class>>
}
click PartialProductDomain href "https://github.com/flowr-analysis/flowr/tree/main/src/abstract-interpretation/domains/partial-product-domain.ts#L24" "A partial product abstract domain as named Cartesian product of (optional) sub abstract domains. The sub abstract domains are represented by a (partial) record mapping property names to abstract domains. The Bottom element is defined as mapping every sub abstract domain to Bottom and the Top element is defined as having no sub abstract domain value."
class MultiValueDomain~Product extends PartialProduct~{
    <<class>>
}
click MultiValueDomain href "https://github.com/flowr-analysis/flowr/tree/main/src/abstract-interpretation/domains/multi-value-state-domain.ts#L77" "A multi#45;value abstract domain as a (partial) product domain that combines multiple abstract domains. The Bottom element is defined as mapping every sub abstract domain to Bottom and the Top element is defined as having no sub abstract domain value."
class ProductDomain~Product extends AbstractProduct~{
    <<class>>
}
click ProductDomain href "https://github.com/flowr-analysis/flowr/tree/main/src/abstract-interpretation/domains/product-domain.ts#L10" "A product abstract domain as named Cartesian product of sub abstract domains. The sub abstract domains are represented by a record mapping property names to abstract domains. The Bottom element is defined as mapping every sub abstract domain to Bottom and the Top element is defined as mapping every sub abstract domain to Top."
class DataFrameDomain{
    <<class>>
}
click DataFrameDomain href "https://github.com/flowr-analysis/flowr/tree/main/src/abstract-interpretation/data-frame/dataframe-domain.ts#L13" "The data frame abstract domain as product domain of a column names domain, column count domain, and row count domain."
class DataFrameStateDomain{
    <<type>>
}
style DataFrameStateDomain opacity:.35,fill:#FAFAFA
click DataFrameStateDomain href "https://github.com/flowr-analysis/flowr/tree/main/src/abstract-interpretation/data-frame/dataframe-semantics.ts#L53" "The state abstract domain of the data frame shape analysis"
class SetRangeDomain~T, Value extends SetRangeLift<T> = SetRangeLift<T>~{
    <<class>>
}
click SetRangeDomain href "https://github.com/flowr-analysis/flowr/tree/main/src/abstract-interpretation/domains/set-range-domain.ts#L38" "The set range abstract domain as range of possible value sets with a set of values that must be present and a set of values that may be present (similar to an interval#45;like structure with a lower bound and a difference to the upper bound). The Bottom element is defined as; #60;code#62;Bottom#60;/code#62;; symbol and the Top element is defined as the range #96;#91;∅, Top#93;#96; where the must set is the empty set and the may set is; #60;code#62;Top#60;/code#62;; ."
class SetUpperBoundDomain~T, Value extends SetUpperBoundLift<T> = SetUpperBoundLift<T>~{
    <<class>>
}
click SetUpperBoundDomain href "https://github.com/flowr-analysis/flowr/tree/main/src/abstract-interpretation/domains/set-upper-bound-domain.ts#L23" "The set upper bound abstract domain as sets capturing possible values of the concrete set bounded by a #96;limit#96; for the maximum number of inferred values. The Bottom element is defined as the; #60;code#62;Bottom#60;/code#62;; and the Top element is defined as; #60;code#62;Top#60;/code#62;; symbol."
class SingletonDomain~T, Value extends SingletonLift<T> = SingletonLift<T>~{
    <<class>>
}
click SingletonDomain href "https://github.com/flowr-analysis/flowr/tree/main/src/abstract-interpretation/domains/singleton-domain.ts#L21" "The singleton abstract domain as a single possible value. The Bottom element is defined as; #60;code#62;Bottom#60;/code#62;; symbol and the Top element is defined as; #60;code#62;Top#60;/code#62;; symbol."
class StateAbstractDomain~Domain extends AnyAbstractDomain, Value extends StateDomainLift<Domain> = StateDomainLift<Domain>~{
    <<class>>
}
click StateAbstractDomain href "https://github.com/flowr-analysis/flowr/tree/main/src/abstract-interpretation/domains/state-abstract-domain.ts#L34" "A state abstract domain that maps AST node IDs of a program to abstract values of an abstract domain. The Bottom element is defined as; #60;code#62;Bottom#60;/code#62;; symbol and the Top element as empty mapping."
class MultiValueStateDomain~Product extends PartialProduct, Value extends StateDomainLift<MultiValueDomain<Product>> = StateDomainLift<MultiValueDomain<Product>>~{
    <<class>>
}
click MultiValueStateDomain href "https://github.com/flowr-analysis/flowr/tree/main/src/abstract-interpretation/domains/multi-value-state-domain.ts#L12" "A multi#45;value state abstract domain that maps AST node IDs to multiple abstract values from different abstract domains."
FiniteDomain --|> AbstractDomain
AnyAbstractDomain .. AbstractDomain
BoundedSetDomain --|> AbstractDomain
BranchPathDomain --|> BoundedSetDomain
TypeSet .. BoundedSetDomain
IntervalDomain --|> AbstractDomain
PosIntervalDomain --|> IntervalDomain
PartialProductDomain --|> AbstractDomain
MultiValueDomain --|> PartialProductDomain
ProductDomain --|> PartialProductDomain
DataFrameDomain --|> ProductDomain
DataFrameStateDomain .. DataFrameDomain
SetRangeDomain --|> AbstractDomain
SetUpperBoundDomain --|> AbstractDomain
SingletonDomain --|> AbstractDomain
StateAbstractDomain --|> AbstractDomain
MultiValueStateDomain --|> StateAbstractDomain
```

</details>

Multiple abstract domains can be combined using a <a href="https://github.com/flowr-analysis/flowr/tree/main/src/abstract-interpretation/domains/multi-value-state-domain.ts#L77"><code><span title="A multi-value abstract domain as a (partial) product domain that combines multiple abstract domains. The Bottom element is defined as mapping every sub abstract domain to Bottom and the Top element is defined as having no sub abstract domain value.">MultiValueDomain</span></code></a> (for example, to use an interval domain for numbers and bounded set domain for strings at the same time). A multi-value state domain (<a href="https://github.com/flowr-analysis/flowr/tree/main/src/abstract-interpretation/domains/multi-value-state-domain.ts#L12"><code><span title="A multi-value state abstract domain that maps AST node IDs to multiple abstract values from different abstract domains.">MultiValueStateDomain</span></code></a>) as state domain of a multi-value domain can be used to track the state of multiple value domains in a program. Additionally, is enables to define reductions on the multi-value domain to refine the inferred value for a value domain based on the other value domains in the multi-value domain. For example, the following example shows how a multi-value state domain can be defined to track numbers and strings at the same time with a simple reduction that sets both domains to bottom if one domain is bottom.

```ts
const domain = { number: new IntervalDomain(IntervalTop), string: new BoundedSetDomain<string>(Top) };
function reduction({ number, string }: { number?: IntervalDomain, string?: BoundedSetDomain<string> }) {
    if(number?.isBottom() || string?.isBottom()) {
        return { number: domain.number.bottom(), string: domain.string.bottom() };
    }
    return { number, string };
}
const state = new MultiValueStateDomain(new Map(), domain, [reduction]);
state.setValue(0, 'number', new IntervalDomain([42, 42]));
state.setValue(1, 'string', new BoundedSetDomain(new Set(['Hello world!'])));
```

<h2 id="abstract-interpretation">Abstract Interpretation</h2>

We perform abstract interpretation by forward-traversing the [control flow graph](https://github.com/flowr-analysis/flowr/wiki/Control-Flow-Graph) of _flowR_ using an <a href="https://github.com/flowr-analysis/flowr/tree/main/src/abstract-interpretation/absint-inference.ts#L124"><code><span title="An abstract interpreter that visits the control flow graph to perform abstract interpretation using fixpoint iteration. The visitor infers the abstract values of multiple abstract domains in a single traversal. The abstract state maps each AST node to the abstract values of all domains of the AbsintAnalysis , and whenever a node is visited, the AbstractSemantics of every domain of the analysis are...">AbstractInterpreter</span></code></a>. For each visited control flow vertex, the abstract interpreter retrieves the current abstract state by joining the abstract states of the predecessors, applies the abstract semantics of the visited control flow vertex to the current state, and updates the abstract state of the currently visited vertex to the current state. The abstract interpreter already handles (delayed) widening at widening points.

Joining the predecessors goes through <a href="https://github.com/flowr-analysis/flowr/tree/main/src/abstract-interpretation/absint-inference.ts#L728"><code><span title="The abstract state one predecessor contributes, joined into the state at the current vertex.  The condition semantics of the analysis are applied at branches: on the then-branch of if(u) a else b the predecessor is u and branch.when is true, so u held. target is the vertex the branch enters, which tells the arms of a switch apart.">AbstractInterpreter::<b>getPredecessorState</b></span></code></a>, which is handed the branch that was taken to get to the vertex.
For `if(u) 3 else 2` the step onto `3` reports the condition `u` as the predecessor and the `if` as the branch, together with the outcome `u` had, which is what the <a href="https://github.com/flowr-analysis/flowr/tree/main/src/abstract-interpretation/abstract-semantics.ts#L274"><code><span title="Handles a control flow edge that is only taken if a condition evaluates to a specific value, allowing to refine the abstract state with the information gained from the taken branch.">handleConditionBranch</span></code></a> semantics of a domain are applied to on the way into a branch.
The other direction is <a href="https://github.com/flowr-analysis/flowr/tree/main/src/control-flow/basic-cfg-guided-visitor.ts#L102"><code><span title="The constructs whose outcome the given vertex decides, e.g. the if a condition belongs to. This is what tells you, standing on u in if(u) a else b, that you are evaluating the condition of that if.">BasicCfgGuidedVisitor::<b>getDecidedConstructs</b></span></code></a>: standing on `u`, it names the `if` that `u` decides.

The analysis is interprocedural: it steps into what a call dispatches to and continues with the state at the exit points of those functions, using <a href="https://github.com/flowr-analysis/flowr/tree/main/src/abstract-interpretation/absint-inference.ts#L804"><code><span title="Runs the bodies the given call dispatches to, starting from the state at the call, and returns the state control comes back with: the states at their exit points joined. A call already being interpreted is not entered again, so recursion stops at the second entry.">AbstractInterpreter::<b>enterCall</b></span></code></a>.
This is what the <a href="https://github.com/flowr-analysis/flowr/wiki/Interface#configuring-flowr" title="Configuration Option (boolean): Whether the abstract interpretation is interprocedural, i.e. whether it steps into the functions a call may dispatch to.">abstractInterpretation.followCalls</a> configuration switches off, and <a href="https://github.com/flowr-analysis/flowr/tree/main/src/abstract-interpretation/absint-inference.ts#L752"><code><span title="Whether to step into what the given call dispatches to, which is what makes the analysis interprocedural. Defaults to abstractInterpretation.followCalls; override it to decide per call. A call that reaches no definition is left alone either way.">AbstractInterpreter::<b>shouldEnterCall</b></span></code></a> is the hook to decide it per call.
Each call site hands its own arguments to the parameters of the function it enters, so what a function is worth depends on where it is called, and every definition a call may reach is entered with the state at the call, so what the call is worth is what either of them leaves behind.
A definition that calls itself is run until what it leaves behind and what its parameters are worth both stop moving: `shrink(head(x, nrow(x) - 1))` hands over fewer rows than it was given, so the parameters are as much part of the fixpoint as the result is, and both are widened once the rounds pass the threshold so that they must stop.
What a call is worth is only known when every way out of every definition it reaches is: a function that leaves a frame behind on one path and something else on another says nothing about its result, the same way `if(u) df else 42` does not.
This is how a <a href="https://github.com/flowr-analysis/flowr/tree/main/src/abstract-interpretation/data-frame/shape-inference.ts#L49"><code><span title="The abstract interpretation analysis to infer the shape of data frames, i.e. their column names, number of columns, and number of rows (see DataFrameDomain ).">DataFrameShapeAnalysis</span></code></a> shape flows through the functions a program defines.

An abstract interpretation analysis is described declaratively by an <a href="https://github.com/flowr-analysis/flowr/tree/main/src/abstract-interpretation/absint-inference.ts#L51"><code><span title="Represents an abstract interpretation analysis with the given domains, abstract semantics, and reduction functions.">AbsintAnalysis</span></code></a> which is executed using the <a href="https://github.com/flowr-analysis/flowr/tree/main/src/abstract-interpretation/absint-inference.ts#L124"><code><span title="An abstract interpreter that visits the control flow graph to perform abstract interpretation using fixpoint iteration. The visitor infers the abstract values of multiple abstract domains in a single traversal. The abstract state maps each AST node to the abstract values of all domains of the AbsintAnalysis , and whenever a node is visited, the AbstractSemantics of every domain of the analysis are...">AbstractInterpreter</span></code></a>. An abstract interpretation analysis consists of

 * `domains` — the value abstract domains to infer as a Cartesian product, mapping a name to an instance of the respective abstract domain (the abstract state maps each AST node to the values of _all_ of these domains, so multiple analyses can share a single traversal),
 * `semantics` — the <a href="https://github.com/flowr-analysis/flowr/tree/main/src/abstract-interpretation/abstract-semantics.ts#L83"><code><span title="The abstract semantics of an abstract domain, defining the abstract effect of the different R constructs on the abstract state.  All handlers are optional, so only the semantics of the constructs relevant for the respective abstract domain have to be defined. The handlers are called by the abstract interpretation visitor whenever the respective construct is visited, and are expected to apply their...">AbstractSemantics</span></code></a> to apply for each of these domains, and
 * `reductions` — optional reduction functions of the product domain refining the value of one domain based on the values of the others.

The <a href="https://github.com/flowr-analysis/flowr/tree/main/src/abstract-interpretation/abstract-semantics.ts#L83"><code><span title="The abstract semantics of an abstract domain, defining the abstract effect of the different R constructs on the abstract state.  All handlers are optional, so only the semantics of the constructs relevant for the respective abstract domain have to be defined. The handlers are called by the abstract interpretation visitor whenever the respective construct is visited, and are expected to apply their...">AbstractSemantics</span></code></a> for a domain define the abstract semantics of different R constructs with respect to the current abstract state (e.g., <a href="https://github.com/flowr-analysis/flowr/tree/main/src/abstract-interpretation/abstract-semantics.ts#L140"><code><span title="Handles a function call that is not covered by any of the other, more specific handlers (e.g. data.frame(id = 1:5)).">handleFunctionCall</span></code></a>, <a href="https://github.com/flowr-analysis/flowr/tree/main/src/abstract-interpretation/abstract-semantics.ts#L160"><code><span title="Handles a replacement call, i.e. an assignment to a function call such as names(x) <- 'id' or x$id <- 1:5.">handleReplacementCall</span></code></a>, or <a href="https://github.com/flowr-analysis/flowr/tree/main/src/abstract-interpretation/abstract-semantics.ts#L211"><code><span title="Handles a numeric constant, such as 42.">handleNumberConstant</span></code></a>). All handlers are optional and receive the current abstract `state` to update in place, the dataflow graph vertex of the visited construct, and an <a href="https://github.com/flowr-analysis/flowr/tree/main/src/abstract-interpretation/abstract-semantics.ts#L18"><code><span title="The context passed to the AbstractSemantics handlers of an abstract domain, providing access to the analyzed program (AST, DFG, CFG), the analyzer context, the value domain of the analysis, as well as to the abstract states and values inferred so far.">AbsintContext</span></code></a> providing access to the analyzed program and to the inferred abstract values (e.g., <a href="https://github.com/flowr-analysis/flowr/tree/main/src/abstract-interpretation/abstract-semantics.ts#L72"><code><span title="Resolves the abstract value inferred for an AST node, by following symbols to their variable origins, arguments to their values, expression lists to their last expression, and pipes and if expressions to their results.">getAbstractValue</span></code></a> to resolve the inferred value of an AST node, which includes resolving symbols, pipes, and if expressions).

The abstract semantics for a (non-relational) abstract domain can be defined declaratively using <a href="https://github.com/flowr-analysis/flowr/tree/main/src/abstract-interpretation/value-semantics.ts#L97"><code><span title="The abstract semantics of an abstract domain defined by a declarative SemanticsDefinition , dispatching each visited constant and function call to the semantics defined for it. Function calls are dispatched by their qualified name, so that the semantics of a function are only applied if the called function actually originates from the expected namespace. Besides the defined semantics, this provide...">ValueSemantics</span></code></a> that receives a record of abstract semantics for constants, function calls, accesses, replacement calls, and condition semantics. Function calls, accesses and replacement calls are dispatched by their qualified name (e.g., `dplyr::filter`), so that the semantics of a function are only applied if the called function may actually originate from the expected package. Additionally, <a href="https://github.com/flowr-analysis/flowr/tree/main/src/abstract-interpretation/value-semantics.ts#L97"><code><span title="The abstract semantics of an abstract domain defined by a declarative SemanticsDefinition , dispatching each visited constant and function call to the semantics defined for it. Function calls are dispatched by their qualified name, so that the semantics of a function are only applied if the called function actually originates from the expected namespace. Besides the defined semantics, this provide...">ValueSemantics</span></code></a> provides default semantics for assignments by assigning the abstract value of the source to the assignment target.

After the abstract interpreter is started with <a href="https://github.com/flowr-analysis/flowr/tree/main/src/abstract-interpretation/absint-inference.ts#L395"><code>start</code></a>, it provides the following functions to retrieve the inferred values:

 * <a href="https://github.com/flowr-analysis/flowr/tree/main/src/abstract-interpretation/absint-inference.ts#L273"><code><span title="Resolves the inferred abstract value of an AST node for one of the abstract domains of the analysis, by following symbols to their variable origins, arguments to their values, expression lists to their last expression, and pipes and if expressions to their results. This requires that the abstract interpretation visitor has been completed, or at least started.">AbstractInterpreter::<b>getAbstractValue</b></span></code></a> to resolve the inferred abstract value of a domain for an AST node (this includes resolving symbols, pipes, and if expressions)
 * <a href="https://github.com/flowr-analysis/flowr/tree/main/src/abstract-interpretation/absint-inference.ts#L344"><code><span title="Gets the inferred abstract state at the location of a specific AST node. This requires that the abstract interpretation visitor has been completed, or at least started.">AbstractInterpreter::<b>getAbstractState</b></span></code></a> to get the inferred abstract state of a domain at an AST node mapping AST nodes to the abstract value of the domain
 * <a href="https://github.com/flowr-analysis/flowr/tree/main/src/abstract-interpretation/absint-inference.ts#L381"><code><span title="Gets the inferred abstract trace mapping AST nodes to the inferred abstract state at the respective node.">AbstractInterpreter::<b>getAbstractTrace</b></span></code></a> to get the complete abstract trace mapping AST nodes to abstract states at the respective node
 * <a href="https://github.com/flowr-analysis/flowr/tree/main/src/abstract-interpretation/absint-inference.ts#L365"><code><span title="Gets the inferred abstract state at the end of the program (exit nodes of the control flow graph). This requires that the abstract interpretation visitor has been completed, or at least started.">AbstractInterpreter::<b>getEndState</b></span></code></a> to get the inferred abstract state at the end of the program (at the exit points of the control flow graph)

For example, if we want to perform a (very basic) interval analysis using abstract interpretation in _flowR_, we can define the following analysis using the <a href="https://github.com/flowr-analysis/flowr/tree/main/src/abstract-interpretation/domains/interval-domain.ts#L26"><code><span title="The interval abstract domain as intervals with possibly infinite bounds representing possible numeric values. The Bottom element is defined as Bottom symbol and the Top element is defined as the interval [-∞, +∞].">IntervalDomain</span></code></a>:

```ts
/** The abstract domains of the interval analysis, i.e. a single interval domain named `interval` */
export type IntervalDomains = { interval: IntervalDomain };
```

```ts
IntervalSemantics = new ValueSemantics<StateDomain<IntervalDomain>>({
	constants: {
		// For numeric constants, the resulting interval consists just of the value of the constant
		number: (state, vertex, ctx, value) => state.set(vertex.id, IntervalDomain.from(value.num))
	},
	// We map the numerical operations to the resulting interval after applying the abstract semantics of the operation
	functionCalls: {
		'base::+': applyBinaryOp((left, right) => left.add(right)),
		'base::-': applyBinaryOp((left, right) => left.subtract(right))
	}
})
```

```ts
IntervalAnalysis: AbsintAnalysis<IntervalDomains> = {
	domains:   { interval: IntervalDomain.top() },
	semantics: { interval: IntervalSemantics }
}
```

```ts
/** Creates the abstract semantics of a binary numeric operation, such as `+` or `-` */
function applyBinaryOp(
	operation: (left: IntervalDomain, right: IntervalDomain) => IntervalDomain
): AbstractSemantics<StateDomain<IntervalDomain>>['handleFunctionCall'] {
	return (state, vertex, ctx) => {
		if(vertex.args.length !== 2 || !vertex.args.every(FunctionArgument.isNotEmpty)) {
			return;
		}
		const left = ctx.getAbstractValue(vertex.args[0].nodeId, state);
		const right = ctx.getAbstractValue(vertex.args[1].nodeId, state);

		// If an operand does not have an inferred interval, this might not be a numerical operation
		if(left !== undefined && right !== undefined) {
			state.set(vertex.id, operation(left, right));
		}
	};
}
```

The semantics of the analysis first define the semantics of numeric constants, for which the resulting interval consists just of the value of the constant. We update the abstract state by setting the abstract value of the currently visited constant vertex to this new interval.

In this simple example, we only want to support the addition and subtraction of numeric values. Therefore, we define the semantics of the functions `base::+` and `base::-` to apply the abstract semantics of additions and subtractions with respect to the interval domain. For the addition and subtraction, we are only interested in function calls with exactly two non-empty arguments. We first resolve the currently inferred abstract value for the left and right operand of the function call. If we have not inferred a value for one of the operands, this function call might not be a numeric function call and we ignore it. Otherwise, we again update the abstract state by setting the abstract value of the currently visited function call vertex to the abstract value resulting from applying the abstract semantics of the operation to the operands.

The data frame shape inference in [src/abstract-interpretation/data-frame](https://github.com/flowr-analysis/flowr/tree/main/src/abstract-interpretation/data-frame) provides a more comprehensive example of such an abstract interpretation analysis.

If we now want to run the interval inference, we can write the following code:

```ts
const analyzer = await new FlowrAnalyzerBuilder()
    .setEngine('tree-sitter')
    .build();

analyzer.addRequest(`
    x <- 42
    y <- if (runif(1) < 0.5) 6 else 12
    z <- x + y
`.trim());

const ast = await analyzer.normalize();
const dfg = (await analyzer.dataflow()).graph;
const cfg = await analyzer.controlflow();
const ctx = analyzer.inspectContext();

const inference = new AbstractInterpreter({ controlFlow: cfg, dfg: dfg, normalizedAst: ast, ctx: ctx }, IntervalAnalysis);
inference.start();

const result = inference.getEndState('interval');
```

We first need a [flowR analyzer](https://github.com/flowr-analysis/flowr/wiki/Analyzer) (in this case, using the [tree-sitter engine](https://github.com/flowr-analysis/flowr/wiki/Engines)). In this example, we want to analyze a small example code that assigns `42` to the variable `x`, randomly assigns `6` or `12` to the variable `y`, and assignes the sum of `x` and `y` to the variable `z`. For the abstract interpreter, we need to retrieve the [normalized AST](https://github.com/flowr-analysis/flowr/wiki/Normalized-AST), [dataflow graph](https://github.com/flowr-analysis/flowr/wiki/Dataflow-Graph), [control flow graph](https://github.com/flowr-analysis/flowr/wiki/Control-Flow-Graph), and context of the flowR anaylzer. For performance reasons, we request the control flow graph without simplification passes; it is a view on the dataflow graph and is only projected once something walks it. We then create a new <a href="https://github.com/flowr-analysis/flowr/tree/main/src/abstract-interpretation/absint-inference.ts#L124"><code><span title="An abstract interpreter that visits the control flow graph to perform abstract interpretation using fixpoint iteration. The visitor infers the abstract values of multiple abstract domains in a single traversal. The abstract state maps each AST node to the abstract values of all domains of the AbsintAnalysis , and whenever a node is visited, the AbstractSemantics of every domain of the analysis are...">AbstractInterpreter</span></code></a> using the control flow graph, dataflow graph, normalized AST, and analyzer context together with our interval analysis, and start the abstract interpreter using <a href="https://github.com/flowr-analysis/flowr/tree/main/src/abstract-interpretation/absint-inference.ts#L395"><code>start</code></a>. After the abstract interpreter is finished, we retrieve the inferred abstract state at the end of the program using <a href="https://github.com/flowr-analysis/flowr/tree/main/src/abstract-interpretation/absint-inference.ts#L365"><code><span title="Gets the inferred abstract state at the end of the program (exit nodes of the control flow graph). This requires that the abstract interpretation visitor has been completed, or at least started.">getEndState</span></code></a>.

If we now print the inferred abstract state at the end of the program, we get the following output:

```ts
1@42 -> [42, 42]
1@x -> [42, 42]
2@1 -> [1, 1]
2@0.5 -> [0.5, 0.5]
2@6 -> [6, 6]
2@12 -> [12, 12]
2@y -> [6, 12]
3@+ -> [48, 54]
3@z -> [48, 54]
```

<i>The output has been prettified for better readability.</i>

The AST nodes are represented as slicing criteria for better readability in the format `<line>@<lexeme>`. Here, the constants `42`, `0.5`, `6`, and `12` of line 1 and 2 are mapped to the intervals `[42, 42]`, `[0.5, 0.5]`, `[6, 6]`, and `[12, 12]`, respectively. The variable `x` of line 1 is mapped to the interval `[42, 42]` of the assigned value and the variable `y` of line 2 is assigned to the interval `[6, 12]` representing a sound over-approximation of the actual value, as the assigned value can be `6` or `12`. After applying the abstract semantics of the addition of `x` and `y`, the addition operation `+` and the variable `z` of line 3 are mapped to the interval `[48, 54]`, resulting from the addition of the interval `[42, 42]` of `x` and `[6, 12]` of `y`.

<h2 id="testing">Testing</h2>

_flowR_ provides a generic testing framework for abstract interpretation in [test/functionality/abstract-interpretation/inference.ts](https://github.com/flowr-analysis/flowr/tree/main/test/functionality/abstract-interpretation/inference.ts). The framework supports two kinds of tests for testing inferred abstract domain values at given source code locations (as <a href="https://github.com/flowr-analysis/flowr/tree/main/src/slicing/criterion/parse.ts#L129"><code><span title="several SlicingCriterion s, all of which are sliced for at once">SlicingCriteria</span></code></a>):

 1. **Assertion tests** — compare the inferred values against manually specified expected values (<a href="https://github.com/flowr-analysis/flowr/tree/main/test/functionality/abstract-interpretation/inference.ts#L219"><code><span title="Asserts that the inferred values at given locations (as slicing criteria) match expected values.">assertInferredValues</span></code></a>).
 2. **Validation tests** — run the code to output the actual value at each location and compare the inferred values against the actual values (<a href="https://github.com/flowr-analysis/flowr/tree/main/test/functionality/abstract-interpretation/inference.ts#L249"><code><span title="Validates the inferred values at given locations (as slicing criteria) against the actual values when running the code. Only slicing criteria for symbols are allowed (e.g., no slicing criteria for function calls or operators).  Note that this functions inserts print statements for the actual values in the code in the line after each slicing criterion. Make sure that this does not break the provide...">validateInferredValues</span></code></a>).

The test function <a href="https://github.com/flowr-analysis/flowr/tree/main/test/functionality/abstract-interpretation/inference.ts#L184"><code><span title="Combined test to assert that the inferred values match expected values for given slicing criteria and validate the inferred values against the actual values at these locations when running the code. When only providing a list of locations (slicing criteria), only the validation test is performed. The skipRun option of the test options can be used to skip the validation test (skip running the code)...">testInferredValues</span></code></a> combines both tests: it performs an assertion test when an <a href="https://github.com/flowr-analysis/flowr/tree/main/test/functionality/abstract-interpretation/inference.ts#L34"><code><span title="A test case for value inference, mapping identifiers specified as slicing criteria to their expected values.">InferenceTestCase</span></code></a> record of expected values is provided, and a validation test (unless the option `skipRun` is set). When only a list of slicing criteria is provided instead of a <a href="https://github.com/flowr-analysis/flowr/tree/main/test/functionality/abstract-interpretation/inference.ts#L34"><code><span title="A test case for value inference, mapping identifiers specified as slicing criteria to their expected values.">InferenceTestCase</span></code></a>, only the validation test is performed. For the validation test, it is required that all slicing criteria represent symbols, as the instrumentation of the code adds print statements for each symbol location after the code line of the symbol. The function takes the following arguments:

 * `name` — the name or label of the test
 * `shell` — the R shell to use for the validation test
 * `code` — the R code to analyse and (for validation) to execute
 * `expected` — an <a href="https://github.com/flowr-analysis/flowr/tree/main/test/functionality/abstract-interpretation/inference.ts#L34"><code><span title="A test case for value inference, mapping identifiers specified as slicing criteria to their expected values.">InferenceTestCase</span></code></a> mapping slicing criteria to expected abstract values, or a list of slicing criteria for validation-only tests
 * `createAnalysis` — a function creating the <a href="https://github.com/flowr-analysis/flowr/tree/main/src/abstract-interpretation/absint-inference.ts#L51"><code><span title="Represents an abstract interpretation analysis with the given domains, abstract semantics, and reduction functions.">AbsintAnalysis</span></code></a> to perform
 * `domain` — the name of the abstract domain of the analysis to compare the inferred values for
 * `createOutputCode` — a function `(marker, symbol) => string` that returns R code printing the analyzed properties of `symbol` in a line prefixed with `marker`
 * `parseOutput` — a function `(line) => Domain | undefined` that parses the output line produced by `createOutputCode` into an abstract domain value
 * `options` — optional inference test settings (_flowR_ configuration, additional project files, domain matching type, `skipRun`, etc.)

Additionally, <a href="https://github.com/flowr-analysis/flowr/tree/main/test/functionality/abstract-interpretation/inference.ts#L219"><code><span title="Asserts that the inferred values at given locations (as slicing criteria) match expected values.">assertInferredValues</span></code></a> and <a href="https://github.com/flowr-analysis/flowr/tree/main/test/functionality/abstract-interpretation/inference.ts#L249"><code><span title="Validates the inferred values at given locations (as slicing criteria) against the actual values when running the code. Only slicing criteria for symbols are allowed (e.g., no slicing criteria for function calls or operators).  Note that this functions inserts print statements for the actual values in the code in the line after each slicing criterion. Make sure that this does not break the provide...">validateInferredValues</span></code></a> are available to only perform the assertions for assertion tests or validation tests without wrapping them into a test case.

When comparing inferred values with expected values, the framework supports two matching types via <a href="https://github.com/flowr-analysis/flowr/tree/main/test/functionality/abstract-interpretation/inference.ts#L26"><code><span title="Whether an inferred value should equal the expected value, or should be an over-approximation of the expected value.">DomainMatchingType</span></code></a>:

 * <a href="https://github.com/flowr-analysis/flowr/tree/main/test/functionality/abstract-interpretation/inference.ts#L27"><code>DomainMatchingType::<b>Equal</b></code></a> — the inferred value must equal the expected value (default for assertion tests)
 * <a href="https://github.com/flowr-analysis/flowr/tree/main/test/functionality/abstract-interpretation/inference.ts#L28"><code>DomainMatchingType::<b>Overapproximation</b></code></a> — the inferred value must be an over-approximation of the actual value via <a href="https://github.com/flowr-analysis/flowr/tree/main/src/abstract-interpretation/domains/abstract-domain.ts#L45"><code>AbstractDomain::<b>leq</b></code></a> (default for validation tests)

For example, to use the test framework for the <a href="https://github.com/flowr-analysis/flowr/tree/main/src/documentation/wiki-absint.ts#L39"><code><span title="The interval analysis inferring the possible numeric values of the expressions of a program">IntervalAnalysis</span></code></a> defined above, we first define how to print the properties of an actual numeric scalar value in R using `createOutputCode` and how to parse it into an abstract domain value using `parseOutput`. Then, we can use <a href="https://github.com/flowr-analysis/flowr/tree/main/test/functionality/abstract-interpretation/inference.ts#L184"><code><span title="Combined test to assert that the inferred values match expected values for given slicing criteria and validate the inferred values against the actual values at these locations when running the code. When only providing a list of locations (slicing criteria), only the validation test is performed. The skipRun option of the test options can be used to skip the validation test (skip running the code)...">testInferredValues</span></code></a> to create a test for our code example by providing a test name, an R shell, the code to test, the test locations as slicing criteria with expected values, the analysis and the name of its abstract domain, and our `createOutputCode` and `parseOutput` function:

```ts
function createOutputCode(marker: string, symbol: string): string {
	return `cat(sprintf("${marker}: %s,%s,%s\\n", is.numeric(${symbol}), length(${symbol}) == 1, paste(${symbol}, collapse=";")))`;
}

function parseOutput(output: string): IntervalDomain | undefined {
	const OutputRegex = /(TRUE|FALSE),(TRUE|FALSE),(.*)$/;
	const result = output.match(OutputRegex);

	if(result?.length === 4) {
		const numeric = result[1] === 'TRUE';
		const scalar = result[2] === 'TRUE';
		const value = Number.parseInt(result[3]);

		if(numeric && scalar && !Number.isNaN(value)) {
			return new IntervalDomain([value, value]);
		}
	}
}

describe('Interval Inference', withShell(shell => {
	testInferredValues(
		'Simple addition',
		shell,
		`
x <- 42
y <- if (runif(1) < 0.5) 6 else 12
z <- x + y
        `.trim(),
		{
			'1@x': new IntervalDomain([42, 42]),
			'2@y': new IntervalDomain([6, 12]),
			'3@z': new IntervalDomain([48, 54])
		},
		() => IntervalAnalysis,
		'interval',
		createOutputCode,
		parseOutput
	);
}));
```

The assertion test verifies that the inferred intervals match the specified expected values exactly (using <a href="https://github.com/flowr-analysis/flowr/tree/main/test/functionality/abstract-interpretation/inference.ts#L27"><code>DomainMatchingType::<b>Equal</b></code></a>). The validation test instruments the code by inserting print statements after each tested location, executes the instrumented code with the R shell, and checks that each inferred interval at these locations is an over-approximation of the actual runtime value (using <a href="https://github.com/flowr-analysis/flowr/tree/main/test/functionality/abstract-interpretation/inference.ts#L28"><code>DomainMatchingType::<b>Overapproximation</b></code></a>). For example, the inferred interval `[6, 12]` for `y` is a sound over-approximation of the actual value `6` or `12`, depending on the random branch taken at runtime.

For an existing example of the test framework used in practice, see the data frame shape inference tests in [test/functionality/abstract-interpretation/data-frame/inference.test.ts](https://github.com/flowr-analysis/flowr/tree/main/test/functionality/abstract-interpretation/data-frame/inference.test.ts), which use a domain-specific wrapper <a href="https://github.com/flowr-analysis/flowr/tree/main/test/functionality/abstract-interpretation/data-frame/data-frame.ts#L58"><code><span title="Combined test to assert that the inferred data frame shapes match expected values for given slicing criteria and validate the inferred shapes against the actual values at these locations when running the code. When only providing a list of locations (slicing criteria), only the validation test is performed. The skipRun option of the test options can be used to skip the validation test (skip runnin...">testInferredDataFrameShape</span></code></a> built on top of <a href="https://github.com/flowr-analysis/flowr/tree/main/test/functionality/abstract-interpretation/inference.ts#L184"><code><span title="Combined test to assert that the inferred values match expected values for given slicing criteria and validate the inferred values against the actual values at these locations when running the code. When only providing a list of locations (slicing criteria), only the validation test is performed. The skipRun option of the test options can be used to skip the validation test (skip running the code)...">testInferredValues</span></code></a>.
        