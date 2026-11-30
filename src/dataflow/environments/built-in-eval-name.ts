/** The names of all value-solver handlers a built-in function may declare with {@link BuiltInFunctionDefinition#evalHandler}, see {@link BuiltInEvalHandlerMapper} for the implementations. */
export enum BuiltInEvalName {
	/** `c(...)`, see {@link resolveAsVector} */
	Vector = 'eval:vector',
	/** the sequence operator `:`, see {@link resolveAsSeq} */
	Seq = 'eval:seq',
	/** `seq_len(n)`, see {@link resolveAsSeqLen} */
	SeqLen = 'eval:seq-len',
	/** a single random draw (`runif(1)`), folding to the interval of the values it can take, see {@link resolveAsRandomDraw} */
	RandomDraw = 'eval:random-draw',
	/** every numeric operator and function, from `+` to `sqrt`, see {@link resolveAsNumeric} */
	Numeric = 'eval:numeric',
	/** the comparison operators, see {@link resolveAsComparison} */
	Comparison = 'eval:cmp',
	/** `!` and the binary logical operators, see {@link resolveAsLogical} */
	Logical = 'eval:logical',
	/** every string function, from `paste` to `basename`, see {@link resolveAsStringFn} */
	StringFn = 'eval:string-fn',
	/** the groupings `(` and `{`, see {@link resolveAsGroup} */
	Group = 'eval:group',
	/** the by-name lookups, from `get` to `match.fun`, see {@link resolveAsGet} */
	Get = 'eval:get',
	/** the element and field accesses `x[[i]]` and `x$f`, see {@link resolveAsElement} */
	Element = 'eval:element',
	/** `list(...)`, see {@link resolveAsList} */
	List = 'eval:list'
}
