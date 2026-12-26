_<span title="an overview of flowR's query API">Generated</span> from '[wiki-query.ts](https://github.com/flowr-analysis/flowr/tree/main/src/documentation/wiki-query.ts "src/documentation/wiki-query.ts")' on 2026-12-26, 07:26:13 UTC (v2.17.23, R v4.6.2), do not edit directly._

This page briefly summarizes flowR's query API, represented by the executeQueries function in [`./src/queries/query.ts`](https://github.com/flowr-analysis/flowr/tree/main/src/queries/query.ts).
Please see the [Interface](https://github.com/flowr-analysis/flowr/wiki/Interface) wiki page for more information on how to access this API.
In code, you run queries with <a href="https://github.com/flowr-analysis/flowr/tree/main/src/project/flowr-analyzer.ts#L458"><code>FlowrAnalyzer::<b>query</b></code></a>.
Pass it a single query object, and it answers with the result of that query directly, which is the most common case and also the fastest, as there is nothing to group.
For queries that report one entry per query (e.g., the [Static Slice Query](https://github.com/flowr-analysis/flowr/wiki/%5BQuery%5D-Static-Slice)), the result is just that entry.
A failing single query throws an error.

```ts
const { slice, reconstruct } = await analyzer.query({ type: 'static-slice', criteria: ['3@x'] });
```

Pass it a list of queries, and it answers with a record of the results by query type.
Queries of the same type run together, and a failing query type is reported as an error without affecting the others:

```ts
const results = await analyzer.query([{ type: 'normalized-ast' }, { type: 'dataflow' }]);
const graph = results.dataflow.graph;
```

> [!NOTE]
> There are many ways to query a dataflow graph created by flowR.
> For example, you can use the [`request-query`](https://github.com/flowr-analysis/flowr/wiki/Interface#message-request-query) message
> with a running flowR server, or the <span title="Description (Repl Command): Query the given R code (use 'help' for more information)">`:query`</span> command in the flowR [REPL](https://github.com/flowr-analysis/flowr/wiki/Interface#-using-the-repl).
> 
> Also, check out the [flowr-analysis/sample-analyzer-project-query](https://github.com/flowr-analysis/sample-analyzer-project-query) repository for a complete example project using the query API.

## The Query Format

Queries are JSON arrays of query objects, each of which uses a `type` property to specify the query type.
In general, we separate two types of queries:

1. **Active Queries**: Are exactly what you would expect from a query (e.g., the [Call-Context Query](https://github.com/flowr-analysis/flowr/wiki/%5BQuery%5D-Call-Context)). They fetch information from the dataflow graph.
2. **Virtual Queries**: Are used to structure your queries (e.g., the [Compound Query](https://github.com/flowr-analysis/flowr/wiki/%5BQuery%5D-Compound)).

We support the following **active** queries (which we refer to as a `query`):

1. [Abstract Interpretation Query](https://github.com/flowr-analysis/flowr/wiki/%5BQuery%5D-Abstract-Interpretation) (`absint`):\
    Returns the abstract values inferred for every expression or at specific locations.
1. [Ambient Access Query](https://github.com/flowr-analysis/flowr/wiki/%5BQuery%5D-Ambient-Access) (`ambient-access`):\
    What code reads and writes of the global state
1. [Call-Context Query](https://github.com/flowr-analysis/flowr/wiki/%5BQuery%5D-Call-Context) (`call-context`):\
    Finds all calls in a set of files that matches specified criteria.
1. [Call-Graph Query](https://github.com/flowr-analysis/flowr/wiki/%5BQuery%5D-Call-Graph) (`call-graph`):\
    Returns the call graph of the given code.
1. [Cell Order Query](https://github.com/flowr-analysis/flowr/wiki/%5BQuery%5D-Cell-Order) (`cell-order`):\
    Checks in which orders the cells of a notebook run.
1. [Code Clones Query](https://github.com/flowr-analysis/flowr/wiki/%5BQuery%5D-Code-Clones) (`code-clones`):\
    Finds code clones in all analyzed files with a configurable selection of AST, token, and fingerprint based algorithms.
1. [Config Query](https://github.com/flowr-analysis/flowr/wiki/%5BQuery%5D-Config) (`config`):\
    Returns the current configuration of flowR.
1. [Control-Flow Query](https://github.com/flowr-analysis/flowr/wiki/%5BQuery%5D-Control-Flow) (`control-flow`):\
    Provides the control-flow of the program.
1. [Data Columns Query](https://github.com/flowr-analysis/flowr/wiki/%5BQuery%5D-Data-Columns) (`data-columns`):\
    Returns the columns of a data frame that can be written at a position, as an editor offers them to complete.
1. [Dataflow Query](https://github.com/flowr-analysis/flowr/wiki/%5BQuery%5D-Dataflow) (`dataflow`):\
    Returns the dataflow graph of the given code.
1. [Dependencies Query](https://github.com/flowr-analysis/flowr/wiki/%5BQuery%5D-Dependencies) (`dependencies`):\
    Returns all direct dependencies (in- and outputs) of a given R script
1. [Does-Call Query](https://github.com/flowr-analysis/flowr/wiki/%5BQuery%5D-Does-Call) (`does-call`):\
    Checks whether a function calls another function matching given constraints.
1. [Files Query](https://github.com/flowr-analysis/flowr/wiki/%5BQuery%5D-Files) (`files`):\
    Returns the files matching the given criteria.
1. [Guess Dependency Versions Query](https://github.com/flowr-analysis/flowr/wiki/%5BQuery%5D-Guess-Dependency-Versions) (`guess-dep-versions`):\
    Guesses the version range each dependency must have, from declared constraints and actual code usage.
1. [Happens-Before Query](https://github.com/flowr-analysis/flowr/wiki/%5BQuery%5D-Happens-Before) (`happens-before`):\
    Check whether one normalized AST node happens before another in the CFG.
1. [Input Sources Query](https://github.com/flowr-analysis/flowr/wiki/%5BQuery%5D-Input-Sources) (`input-sources`):\
    Classify the input sources of function calls
1. [Inspect Entity Query](https://github.com/flowr-analysis/flowr/wiki/%5BQuery%5D-Inspect-Entity) (`inspect-entity`):\
    Lists the plots and tables the code builds and what each of them shows.
1. [Inspect Function Query](https://github.com/flowr-analysis/flowr/wiki/%5BQuery%5D-Inspect-Function) (`inspect-function`):\
    Reports what flowR knows about the functions of a program: recursion, higher-order functions, exceptions, what they and their formals do, and what they ask of their calls.
1. [Linter Query](https://github.com/flowr-analysis/flowr/wiki/%5BQuery%5D-Linter) (`linter`):\
    Lints a given R script for common issues.
1. [Location Map Query](https://github.com/flowr-analysis/flowr/wiki/%5BQuery%5D-Location-Map) (`location-map`):\
    Returns a simple mapping of ids to their location in the source file
1. [Normalized AST Query](https://github.com/flowr-analysis/flowr/wiki/%5BQuery%5D-Normalized-AST) (`normalized-ast`):\
    Returns the normalized AST of the given code.
1. [Origin Query](https://github.com/flowr-analysis/flowr/wiki/%5BQuery%5D-Origin) (`origin`):\
    Retrieve the origin of a variable, function call, ...
1. [Project Query](https://github.com/flowr-analysis/flowr/wiki/%5BQuery%5D-Project) (`project`):\
    Returns information about the analyzed project
1. [Resolve Value Query](https://github.com/flowr-analysis/flowr/wiki/%5BQuery%5D-Resolve-Value) (`resolve-value`):\
    Provides access to flowR's value tracking (which is configurable)
1. [Search Query](https://github.com/flowr-analysis/flowr/wiki/%5BQuery%5D-Search) (`search`):\
    Provides access to flowR's search API
1. [Signature Query](https://github.com/flowr-analysis/flowr/wiki/%5BQuery%5D-Signature) (`signature`):\
    Inspects the signature database: packages, function signatures, source and documentation links.
1. [Static Slice Query](https://github.com/flowr-analysis/flowr/wiki/%5BQuery%5D-Static-Slice) (`static-slice`):\
    Slice the dataflow graph reducing the code to just the parts relevant for the given criteria (backward and forward).
1. [Taint Analysis Query](https://github.com/flowr-analysis/flowr/wiki/%5BQuery%5D-Taint-Analysis) (`taint`):\
    Returns the taint values inferred for every expression.

The following types are **aliases**, kept so that existing requests go on working. They are no queries of their own, but run another query with fixed settings
and report only the part these ask for, in the format they always had. Use the query on the right for new code:

| Alias | Only another name for |
|---|---|
| `dataflow-lens` | [Dataflow Query](https://github.com/flowr-analysis/flowr/wiki/%5BQuery%5D-Dataflow): `{"type":"dataflow","simplified":true}` |
| `id-map` | [Normalized AST Query](https://github.com/flowr-analysis/flowr/wiki/%5BQuery%5D-Normalized-AST): `{"type":"normalized-ast"}`, only its `idMap` |
| `dataflow-cluster` | [Dataflow Query](https://github.com/flowr-analysis/flowr/wiki/%5BQuery%5D-Dataflow): `{"type":"dataflow","clusters":true}` |
| `provenance` | [Static Slice Query](https://github.com/flowr-analysis/flowr/wiki/%5BQuery%5D-Static-Slice): `{"type":"static-slice","provenance":true,"noReconstruction":true}`, for one `criterion`, only the ids, and `withinFunction` is called `restrictFdef` |
| `inspect-exception` | [Inspect Function Query](https://github.com/flowr-analysis/flowr/wiki/%5BQuery%5D-Inspect-Function): `{"type":"inspect-function","report":["exceptions"]}` |
| `inspect-higher-order` | [Inspect Function Query](https://github.com/flowr-analysis/flowr/wiki/%5BQuery%5D-Inspect-Function): `{"type":"inspect-function","report":["higher-order"]}` |
| `inspect-recursion` | [Inspect Function Query](https://github.com/flowr-analysis/flowr/wiki/%5BQuery%5D-Inspect-Function): `{"type":"inspect-function","report":["recursive"]}` |
| `inspect-fn-props` | [Inspect Function Query](https://github.com/flowr-analysis/flowr/wiki/%5BQuery%5D-Inspect-Function): `{"type":"inspect-function","report":["props"]}` |
| `inspect-fn-guards` | [Inspect Function Query](https://github.com/flowr-analysis/flowr/wiki/%5BQuery%5D-Inspect-Function): `{"type":"inspect-function","report":["guards"]}` |
| `dice` | [Static Slice Query](https://github.com/flowr-analysis/flowr/wiki/%5BQuery%5D-Static-Slice): `{"type":"static-slice"}`, between `from` and its `criteria`, here called `to` |
| `function-info` | [Signature Query](https://github.com/flowr-analysis/flowr/wiki/%5BQuery%5D-Signature): `{"type":"signature","origins":true}`, for one `function`, here called `name` |
| `aliases` | [Origin Query](https://github.com/flowr-analysis/flowr/wiki/%5BQuery%5D-Origin): `{"type":"origin","direction":"forward"}`, for several elements at once, given as `criteria` (answered with locations) or as `id` |

Similarly, we support the following **virtual** queries: 

1. [Compound Query](https://github.com/flowr-analysis/flowr/wiki/%5BQuery%5D-Compound) (`compound`):\
    Combines multiple queries of the same type into one, specifying common arguments.

<details>

<summary>Detailed Query Format (Automatically Generated)</summary>

The schema of the query format:

- _Queries to run on the file analysis information (in the form of an array)_ (array)
Valid item types:
    - _A virtual or an active query!_ (alternatives)
        - _Supported queries_ (alternatives)
            - _Call context query used to find calls in the dataflow graph_ (object)
                - **type** [required] _The type of the query._ (string)
                    Only allows: 'call-context'
                - **callName** [required] _Regex regarding the function name!_ (string)
                - **callNameExact** [optional] _Should we automatically add the `^` and `$` anchors to the regex to make it an exact match?_ (boolean)
                - **kind** [optional] _The kind of the call, this can be used to group calls together (e.g., linking `plot` to `visualize`). Defaults to `.`_ (string)
                - **subkind** [optional] _The subkind of the call, this can be used to uniquely identify the respective call type when grouping the output (e.g., the normalized name, linking `ggplot` to `plot`). Defaults to `.`_ (string)
                - **callTargets** [optional] _Call targets the function may have. This defaults to `any`. Request this specifically to gain all call targets we can resolve._ (string)
                    Only allows: 'global', 'must-include-global', 'local', 'must-include-local', 'any'
                - **callTargetNamespace** [optional] _Only keep calls that resolve to (or are explicitly qualified with) this package (e.g. `bar` to find `bar::foo`)._ (string)
                - **ignoreParameterValues** [optional] _Should we ignore default values for parameters in the results?_ (boolean)
                - **includeAliases** [optional] _Consider a case like `f <- function_of_interest`, do you want uses of `f` to be included in the results?_ (boolean)
                - **fileFilter** [optional] _Filter that, when set, a node's file attribute must match to be considered_ (object)
                    - **fileFilter** [required] _Regex that a node's file attribute must match to be considered_ (string)
                    - **includeUndefinedFiles** [optional] _If `fileFilter` is set, but a nodes `file` attribute is `undefined`, should we include it in the results? Defaults to `true`._ (boolean)
                - **linkTo** [optional] _Links the current call to the last call of the given kind. This way, you can link a call like `points` to the latest graphics plot etc._ (alternatives)
                    - (alternatives)
                        - _Links the current call to the last call of the given kind. This way, you can link a call like `points` to the latest graphics plot etc._ (object)
                            - **type** [required] _The type of the linkTo sub-query._ (string)
                                Only allows: 'link-to-last-call'
                            - **callName** [required] _Test regarding the function name of the last call. Similar to `callName`, strings are interpreted as a regular expression, and string arrays are checked for containment._ (alternatives)
                                - (string)
                                - (array)
                                Valid item types:
                                    - (string)
                            - **ignoreIf** [optional] _Should we ignore this (source) call? Currently, there is no well working serialization for this._ (function)
                            - **cascadeIf** [optional] _Should we continue searching after the link was created? Currently, there is no well working serialization for this._ (function)
                            - **attachLinkInfo** [optional] _Additional information to attach to the link._ (object)
                        - _Allows to link nested calls to their parent calls. This way, you can link an `assert_equal` call to the parent `test_that` call etc._ (object)
                            - **type** [required] _The type of the linkTo sub-query._ (string)
                                Only allows: 'link-to-nested-call'
                            - **callName** [required] _Test regarding the function name of the last call. Similar to `callName`, strings are interpreted as a regular expression, and string arrays are checked for containment._ (alternatives)
                                - (string)
                                - (array)
                                Valid item types:
                                    - (string)
                            - **ignoreIf** [optional] _Should we ignore this (source) call? Currently, there is no well working serialization for this._ (function)
                            - **attachLinkInfo** [optional] _Additional information to attach to the link._ (object)
                    - (array)
                    Valid item types:
                        - (alternatives)
                            - _Links the current call to the last call of the given kind. This way, you can link a call like `points` to the latest graphics plot etc._ (object)
                                - **type** [required] _The type of the linkTo sub-query._ (string)
                                    Only allows: 'link-to-last-call'
                                - **callName** [required] _Test regarding the function name of the last call. Similar to `callName`, strings are interpreted as a regular expression, and string arrays are checked for containment._ (alternatives)
                                    - (string)
                                    - (array)
                                    Valid item types:
                                        - (string)
                                - **ignoreIf** [optional] _Should we ignore this (source) call? Currently, there is no well working serialization for this._ (function)
                                - **cascadeIf** [optional] _Should we continue searching after the link was created? Currently, there is no well working serialization for this._ (function)
                                - **attachLinkInfo** [optional] _Additional information to attach to the link._ (object)
                            - _Allows to link nested calls to their parent calls. This way, you can link an `assert_equal` call to the parent `test_that` call etc._ (object)
                                - **type** [required] _The type of the linkTo sub-query._ (string)
                                    Only allows: 'link-to-nested-call'
                                - **callName** [required] _Test regarding the function name of the last call. Similar to `callName`, strings are interpreted as a regular expression, and string arrays are checked for containment._ (alternatives)
                                    - (string)
                                    - (array)
                                    Valid item types:
                                        - (string)
                                - **ignoreIf** [optional] _Should we ignore this (source) call? Currently, there is no well working serialization for this._ (function)
                                - **attachLinkInfo** [optional] _Additional information to attach to the link._ (object)
            - _The config query retrieves the current configuration of the flowR instance and optionally also updates it._ (object)
                - **type** [required] _The type of the query._ (string)
                    Only allows: 'config'
                - **update** [optional] _An optional partial configuration to update the current configuration with before returning it. Only the provided fields will be updated, all other fields will remain unchanged._ (object)
                - **inspect** [optional] _An optional `.`-separated path (as a string array) to read a single configuration value instead of returning the whole configuration._ (array)
                Valid item types:
                    - (string)
                - **reset** [optional] _If true, discard every prior update and revert to the config the analyzer was created with, before returning it._ (boolean)
            - _The control flow query provides the control flow graph of the analysis, optionally simplified._ (object)
                - **type** [required] _The type of the query._ (string)
                    Only allows: 'control-flow'
                - **config** [optional] _Optional configuration for the control flow query._ (object)
                    - **simplificationPasses** _The simplification passes to apply to the control flow graph. If unset, the default simplification order will be used._ (array)
                    Valid item types:
                        - (string)
                            Only allows: 'unique-cf-sets', 'analyze-dead-code', 'remove-dead-code', 'to-basic-blocks'
            - _A query to compute the Call Graph of the analyzed project._ (object)
                - **type** [required] _The type of the query._ (string)
                    Only allows: 'call-graph'
                - **expandLibraryInternals** [optional] _Expand library/built-in leaf calls into their internal callees via the signature database (default false)._ (boolean)
                - **reportUnreachable** [optional] _Also report the calls that top-level execution never reaches (default false)._ (boolean)
            - _Returns the dataflow graph, on request with a simplified view on it and its clusters. There is no need to pass it multiple times!_ (object)
                - **type** [required] _The type of the query._ (string)
                    Only allows: 'dataflow'
                - **environments** [optional] _Whether to include the environments of the vertices and function definitions (default: true). They make up most of the answer, so leave them out if only the graph itself is of interest._ (boolean)
                - **simplified** [optional] _Also return the graph reduced to definitions, uses, and calls, which is easier to read (default: false)._ (boolean)
                - **clusters** [optional] _Also return the connected parts of the graph (default: false)._ (boolean)
            - _Either returns all function definitions alongside whether they are recursive, or just those matching the filters._ (object)
                - **type** [required] _The type of the query._ (string)
                    Only allows: 'does-call'
                - **queryId** [optional] _An optional unique identifier for this query, to identify it in the output._ (string)
                - **call** [required] _The function from which calls are being made. This is a slicing criterion that resolves to a function definition node._ (string)
                - **calls** [required] _The constraints on which functions are being called. This can be a combination of name-based or id-based constraints, combined with logical operators (and, or, one-of)._ (object)
                - **expandLibraryInternals** [optional] _Expand a reached library/built-in leaf call into its internal callees via the signature database and match constraints against those too (default false)._ (boolean)
            - _Alias of @dataflow with {"simplified":true}._ (object)
                - **type** [required] _The type of the query._ (string)
                    Only allows: 'dataflow-lens'
            - _The abstract interpretation query retrieves inferred abstract values_ (object)
                - **type** [required] _The type of the query._ (string)
                    Only allows: 'absint'
                - **inference** [required] _The type of abstract interpretation inference._ (string)
                    Only allows: 'df-shape'
                - **criteria** [optional] _The slicing criteria of the nodes to get the inferred abstract values for. Without them, the answer is the state at the end of the program, given per node (as `$id`) if batched with queries naming criteria._ (array)
                Valid item types:
                    - (string)
            - _The taint query conducts taint analyses and returns their results._ (object)
                - **type** [required] _The type of the query._ (string)
                    Only allows: 'taint'
                - **defs** [required] _The taint analyses to run._ (array)
                Valid item types:
                    - (string)
                        Only allows: 'normalization-constant', 'normalization-reach', 'security', 'randomness', 'determinism', 'secret'
                - **recordProvenance** [optional] _Whether to record where the taints of the findings originate from._ (boolean)
            - _The file query finds files in the project based on their roles and path patterns._ (object)
                - **type** [required] _The type of the query._ (string)
                    Only allows: 'files'
                - **roles** [optional] _Optional roles of the files to query. If not provided, all roles are considered._ (array)
                Valid item types:
                    - (string)
                        Only allows: 'description', 'namespace', 'news', 'vignette', 'test', 'install', 'data', 'documentation', 'license', 'virtual-env', 'manifest', 'startup', 'environment', 'source', 'other'
                - **matchesPathRegex** [optional] _An optional regular expression to match the file paths against._ (string)
            - _Alias of @normalized-ast, only its `idMap`._ (object)
                - **type** [required] _The type of the query._ (string)
                    Only allows: 'id-map'
            - _The normalized AST query simply returns the normalized AST, there is no need to pass it multiple times!_ (object)
                - **type** [required] _The type of the query._ (string)
                    Only allows: 'normalized-ast'
            - _Alias of @dataflow with {"clusters":true}._ (object)
                - **type** [required] _The type of the query._ (string)
                    Only allows: 'dataflow-cluster'
            - _Slice query used to slice the dataflow graph_ (object)
                - **type** [required] _The type of the query._ (string)
                    Only allows: 'static-slice'
                - **criteria** [required] _The slicing criteria to use._ (array)
                Valid item types:
                    - (string)
                - **direction** [optional] _The direction to slice in. Defaults to backward slicing if unset._ (string)
                    Only allows: 'backward', 'forward'
                - **from** [optional] _Keep only what lies on a path from these criteria to the `criteria` (a dice), which fixes the direction._ (array)
                Valid item types:
                    - (string)
                - **provenance** [optional] _Only follow the dataflow back: cheaper and coarser than a slice, as it neither tells the calls of a function apart nor follows into the functions called._ (boolean)
                - **withinFunction** [optional] _With `provenance`, stop at the function definition the criterion is in._ (boolean)
                - **removal** [optional] _Compute the removal slice instead: the code that only exists for the criteria, which can go while the rest keeps working. The result holds the removed statements, the reconstruction the program without them._ (boolean)
                - **name** [optional] _What to call this slice: the results are keyed by it instead of by the serialized query._ (string)
                - **noReconstruction** [optional] _Do not reconstruct the slice into readable code._ (boolean)
                - **noMagicComments** [optional] _Should the magic comments (force-including lines within the slice) be ignored?_ (boolean)
                - **inlineSources** [optional] _Inline resolvable source() calls into the reconstruction so the result is a single self-contained R text; "banner" marks where each spliced file begins and ends with a banner comment naming it._ (alternatives)
                    - (boolean)
                    - (string)
                        Only allows: 'banner'
                - **inlineFull** [optional] _Inline all files into the reconstruction, in flowR's loading order and independent of whether they are sourced explicitly; "banner" precedes every file with a banner comment naming it._ (alternatives)
                    - (boolean)
                    - (string)
                        Only allows: 'banner'
                - **includeCallees** [optional] _If set (and slicing backward), continue the slice past a function-definition boundary, also including the definition's binding and call sites, if the callers can influence what the slice holds or it has a side effect like printing._ (boolean)
                - **perFile** [optional] _Reconstruct the slice as the project's files, reported in `reconstruct.files` in loading order with their paths, instead of only the entry file._ (boolean)
                - **reportPackages** [optional] _Also report the packages the slice calls into, i.e. what this selection needs installed rather than what the whole program loads._ (boolean)
            - _Alias of @static-slice with {"provenance":true,"noReconstruction":true}, for one `criterion`, only the ids, and `withinFunction` is called `restrictFdef`._ (object)
                - **type** [required] _The type of the query._ (string)
                    Only allows: 'provenance'
                - **criterion** [required] _The slicing criterion to use, the only one of the `criteria`._ (string)
                - **restrictFdef** [optional] _With `provenance`, stop at the function definition the criterion is in._ (boolean)
            - _Input Sources query definition_ (object)
                - **type** [required] _The type of the query._ (string)
                    Only allows: 'input-sources'
                - **criterion** [required] _The slicing criterion or array of criteria to use._ (alternatives)
                    - (string)
                    - (array)
                    Valid item types:
                        - (string)
                - **config** [optional] (object)
                    - **pure** [optional] _Deterministic/pure functions: functions that preserve constantness of their inputs (e.g., arithmetic, parse)._ (array)
                    Valid item types:
                        - (string)
                    - **file** [optional] _Functions that read from the filesystem and produce data (e.g., read.csv, readRDS)._ (array)
                    Valid item types:
                        - (string)
                    - **tempfile** [optional] _Functions that produce a temporary file path, which on its own touches no file system (e.g., tempfile, tempdir)._ (array)
                    Valid item types:
                        - (string)
                    - **glob** [optional] _Functions that answer with the paths they match at run time (e.g., list.files, Sys.glob)._ (array)
                    Valid item types:
                        - (string)
                    - **net** [optional] _Functions that fetch data from the network (e.g., download.file, url connections)._ (array)
                    Valid item types:
                        - (string)
                    - **rand** [optional] _Functions that produce randomness (e.g., runif, rnorm)._ (array)
                    Valid item types:
                        - (string)
                    - **system** [optional] _Functions that execute system commands (e.g., system, system2, shell, pipe)._ (array)
                    Valid item types:
                        - (string)
                    - **ffi** [optional] _Functions that call native code via the R FFI (.C, .Call, .Fortran, .External, dyn.load)._ (array)
                    Valid item types:
                        - (string)
                    - **lang** [optional] _Functions that produce language objects (e.g., substitute, quote, bquote, expression)._ (array)
                    Valid item types:
                        - (string)
                    - **options** [optional] _Functions that access or set global options (e.g., options, getOption)._ (array)
                    Valid item types:
                        - (string)
                    - **cmdline** [optional] _Functions that hand back what the program was invoked with (e.g., commandArgs)._ (array)
                    Valid item types:
                        - (string)
                    - **user** [optional] _Functions that read interactive user input (e.g., file.choose, readline, menu, askYesNo)._ (array)
                    Valid item types:
                        - (string)
                    - **sanitizers** [optional] _Functions whose result counts as a derived constant whatever flows in (e.g., an escaping function)._ (array)
                    Valid item types:
                        - (string)
                    - **evaluating** [optional] _Functions that evaluate code or look up names at run time, whose result is unknown (e.g., eval, do.call, exists)._ (array)
                    Valid item types:
                        - (string)
                    - **editing** [optional] _Functions that cut or replace parts of a string, undoing what a sanitizer escaped (e.g., gsub, substr)._ (array)
                    Valid item types:
                        - (string)
                    - **linkedObjects** [optional] _Objects a framework provides without a definition in the code, e.g. shiny's input._ (array)
                    Valid item types:
                        - (object)
                            - **name** [required] _Name of the object, e.g. input._ (string)
                            - **type** [required] _How reads of the object (or of its fields) are classified._ (string)
                                Only allows: 'param', 'file', 'tempfile', 'glob', 'net', 'rand', 'system', 'ffi', 'lang', 'options', 'cmdline', 'user', 'const', 'scope', 'dconst', 'unknown'
                            - **withParams** [optional] _Only link the object if the function binding it declares all of these parameters as well._ (array)
                            Valid item types:
                                - (string)
                    - **linkedEntryPoints** [optional] _Calls that hand a function to a framework, which binds its objects to the parameters by position._ (array)
                    Valid item types:
                        - (object)
                            - **call** [required] _The call taking the function, e.g. shiny::shinyApp._ (string)
                            - **argName** [required] _Name of the argument holding the function._ (string)
                            - **argIdx** [required] _Index of that argument when it is passed positionally._ (number)
                            - **params** [required] _Which linkedObject the framework binds to each parameter, by position._ (array)
                            Valid item types:
                                - (string)
                                    Only allows: 'null'
            - _The dependencies query retrieves and returns the set of all dependencies in the dataflow graph, which includes libraries, sourced files, read data, and written data._ (object)
                - **type** [required] _The type of the query._ (string)
                    Only allows: 'dependencies'
                - **ignoreDefaultFunctions** [optional] _Should the set of functions that are detected by default be ignored/skipped? Defaults to false._ (boolean)
                - **libraryFunctions** [optional] _The set of library functions to search for._ (array)
                Valid item types:
                    - (object)
                        - **name** [required] _The name of the library function._ (string)
                        - **package** [optional] _The package name of the library function_ (string)
                        - **argIdx** [optional] _The index of the argument that contains the library name, `unnamed` for any argument given without a name._ (alternatives)
                            - (number)
                            - (string)
                                Only allows: 'unnamed'
                        - **argName** [optional] _The name of the argument that contains the library name._ (string)
                        - **resolveValue** [optional] _Whether to resolve the value of the argument when it is no constant (`library` resolves it as a package name, as `library` does when `character.only` is set)._ (alternatives)
                            - (boolean)
                            - (string)
                                Only allows: 'library'
                        - **defaultValue** [optional] _The value to report when the call names none._ (string)
                        - **ignoreIf** [optional] _When a call of the function is no dependency after all, e.g. `arg-missing` if the argument is not given._ (string)
                            Only allows: 'arg-missing', 'mode-only-read', 'mode-only-write', 'arg-true', 'arg-false'
                - **remoteFunctions** [optional] _The set of remote functions to search for._ (array)
                Valid item types:
                    - (object)
                        - **name** [required] _The name of the library function._ (string)
                        - **package** [optional] _The package name of the library function_ (string)
                        - **argIdx** [optional] _The index of the argument that contains the library name, `unnamed` for any argument given without a name._ (alternatives)
                            - (number)
                            - (string)
                                Only allows: 'unnamed'
                        - **argName** [optional] _The name of the argument that contains the library name._ (string)
                        - **resolveValue** [optional] _Whether to resolve the value of the argument when it is no constant (`library` resolves it as a package name, as `library` does when `character.only` is set)._ (alternatives)
                            - (boolean)
                            - (string)
                                Only allows: 'library'
                        - **defaultValue** [optional] _The value to report when the call names none._ (string)
                        - **ignoreIf** [optional] _When a call of the function is no dependency after all, e.g. `arg-missing` if the argument is not given._ (string)
                            Only allows: 'arg-missing', 'mode-only-read', 'mode-only-write', 'arg-true', 'arg-false'
                - **sourceFunctions** [optional] _The set of source functions to search for._ (array)
                Valid item types:
                    - (object)
                        - **name** [required] _The name of the library function._ (string)
                        - **package** [optional] _The package name of the library function_ (string)
                        - **argIdx** [optional] _The index of the argument that contains the library name, `unnamed` for any argument given without a name._ (alternatives)
                            - (number)
                            - (string)
                                Only allows: 'unnamed'
                        - **argName** [optional] _The name of the argument that contains the library name._ (string)
                        - **resolveValue** [optional] _Whether to resolve the value of the argument when it is no constant (`library` resolves it as a package name, as `library` does when `character.only` is set)._ (alternatives)
                            - (boolean)
                            - (string)
                                Only allows: 'library'
                        - **defaultValue** [optional] _The value to report when the call names none._ (string)
                        - **ignoreIf** [optional] _When a call of the function is no dependency after all, e.g. `arg-missing` if the argument is not given._ (string)
                            Only allows: 'arg-missing', 'mode-only-read', 'mode-only-write', 'arg-true', 'arg-false'
                - **readFunctions** [optional] _The set of read functions to search for._ (array)
                Valid item types:
                    - (object)
                        - **name** [required] _The name of the library function._ (string)
                        - **package** [optional] _The package name of the library function_ (string)
                        - **argIdx** [optional] _The index of the argument that contains the library name, `unnamed` for any argument given without a name._ (alternatives)
                            - (number)
                            - (string)
                                Only allows: 'unnamed'
                        - **argName** [optional] _The name of the argument that contains the library name._ (string)
                        - **resolveValue** [optional] _Whether to resolve the value of the argument when it is no constant (`library` resolves it as a package name, as `library` does when `character.only` is set)._ (alternatives)
                            - (boolean)
                            - (string)
                                Only allows: 'library'
                        - **defaultValue** [optional] _The value to report when the call names none._ (string)
                        - **ignoreIf** [optional] _When a call of the function is no dependency after all, e.g. `arg-missing` if the argument is not given._ (string)
                            Only allows: 'arg-missing', 'mode-only-read', 'mode-only-write', 'arg-true', 'arg-false'
                - **writeFunctions** [optional] _The set of write functions to search for._ (array)
                Valid item types:
                    - (object)
                        - **name** [required] _The name of the library function._ (string)
                        - **package** [optional] _The package name of the library function_ (string)
                        - **argIdx** [optional] _The index of the argument that contains the library name, `unnamed` for any argument given without a name._ (alternatives)
                            - (number)
                            - (string)
                                Only allows: 'unnamed'
                        - **argName** [optional] _The name of the argument that contains the library name._ (string)
                        - **resolveValue** [optional] _Whether to resolve the value of the argument when it is no constant (`library` resolves it as a package name, as `library` does when `character.only` is set)._ (alternatives)
                            - (boolean)
                            - (string)
                                Only allows: 'library'
                        - **defaultValue** [optional] _The value to report when the call names none._ (string)
                        - **ignoreIf** [optional] _When a call of the function is no dependency after all, e.g. `arg-missing` if the argument is not given._ (string)
                            Only allows: 'arg-missing', 'mode-only-read', 'mode-only-write', 'arg-true', 'arg-false'
                - **visualizeFunctions** [optional] _The set of visualize functions to search for._ (array)
                Valid item types:
                    - (object)
                        - **name** [required] _The name of the library function._ (string)
                        - **package** [optional] _The package name of the library function_ (string)
                        - **argIdx** [optional] _The index of the argument that contains the library name, `unnamed` for any argument given without a name._ (alternatives)
                            - (number)
                            - (string)
                                Only allows: 'unnamed'
                        - **argName** [optional] _The name of the argument that contains the library name._ (string)
                        - **resolveValue** [optional] _Whether to resolve the value of the argument when it is no constant (`library` resolves it as a package name, as `library` does when `character.only` is set)._ (alternatives)
                            - (boolean)
                            - (string)
                                Only allows: 'library'
                        - **defaultValue** [optional] _The value to report when the call names none._ (string)
                        - **ignoreIf** [optional] _When a call of the function is no dependency after all, e.g. `arg-missing` if the argument is not given._ (string)
                            Only allows: 'arg-missing', 'mode-only-read', 'mode-only-write', 'arg-true', 'arg-false'
                - **transformFunctions** [optional] _The set of transform functions to search for._ (array)
                Valid item types:
                    - (object)
                        - **name** [required] _The name of the library function._ (string)
                        - **package** [optional] _The package name of the library function_ (string)
                        - **argIdx** [optional] _The index of the argument that contains the library name, `unnamed` for any argument given without a name._ (alternatives)
                            - (number)
                            - (string)
                                Only allows: 'unnamed'
                        - **argName** [optional] _The name of the argument that contains the library name._ (string)
                        - **resolveValue** [optional] _Whether to resolve the value of the argument when it is no constant (`library` resolves it as a package name, as `library` does when `character.only` is set)._ (alternatives)
                            - (boolean)
                            - (string)
                                Only allows: 'library'
                        - **defaultValue** [optional] _The value to report when the call names none._ (string)
                        - **ignoreIf** [optional] _When a call of the function is no dependency after all, e.g. `arg-missing` if the argument is not given._ (string)
                            Only allows: 'arg-missing', 'mode-only-read', 'mode-only-write', 'arg-true', 'arg-false'
                - **testFunctions** [optional] _The set of test functions to search for._ (array)
                Valid item types:
                    - (object)
                        - **name** [required] _The name of the library function._ (string)
                        - **package** [optional] _The package name of the library function_ (string)
                        - **argIdx** [optional] _The index of the argument that contains the library name, `unnamed` for any argument given without a name._ (alternatives)
                            - (number)
                            - (string)
                                Only allows: 'unnamed'
                        - **argName** [optional] _The name of the argument that contains the library name._ (string)
                        - **resolveValue** [optional] _Whether to resolve the value of the argument when it is no constant (`library` resolves it as a package name, as `library` does when `character.only` is set)._ (alternatives)
                            - (boolean)
                            - (string)
                                Only allows: 'library'
                        - **defaultValue** [optional] _The value to report when the call names none._ (string)
                        - **ignoreIf** [optional] _When a call of the function is no dependency after all, e.g. `arg-missing` if the argument is not given._ (string)
                            Only allows: 'arg-missing', 'mode-only-read', 'mode-only-write', 'arg-true', 'arg-false'
                - **statisticsFunctions** [optional] _The set of statistics functions to search for._ (array)
                Valid item types:
                    - (object)
                        - **name** [required] _The name of the library function._ (string)
                        - **package** [optional] _The package name of the library function_ (string)
                        - **argIdx** [optional] _The index of the argument that contains the library name, `unnamed` for any argument given without a name._ (alternatives)
                            - (number)
                            - (string)
                                Only allows: 'unnamed'
                        - **argName** [optional] _The name of the argument that contains the library name._ (string)
                        - **resolveValue** [optional] _Whether to resolve the value of the argument when it is no constant (`library` resolves it as a package name, as `library` does when `character.only` is set)._ (alternatives)
                            - (boolean)
                            - (string)
                                Only allows: 'library'
                        - **defaultValue** [optional] _The value to report when the call names none._ (string)
                        - **ignoreIf** [optional] _When a call of the function is no dependency after all, e.g. `arg-missing` if the argument is not given._ (string)
                            Only allows: 'arg-missing', 'mode-only-read', 'mode-only-write', 'arg-true', 'arg-false'
                - **interactiveFunctions** [optional] _The set of interactive functions to search for._ (array)
                Valid item types:
                    - (object)
                        - **name** [required] _The name of the library function._ (string)
                        - **package** [optional] _The package name of the library function_ (string)
                        - **argIdx** [optional] _The index of the argument that contains the library name, `unnamed` for any argument given without a name._ (alternatives)
                            - (number)
                            - (string)
                                Only allows: 'unnamed'
                        - **argName** [optional] _The name of the argument that contains the library name._ (string)
                        - **resolveValue** [optional] _Whether to resolve the value of the argument when it is no constant (`library` resolves it as a package name, as `library` does when `character.only` is set)._ (alternatives)
                            - (boolean)
                            - (string)
                                Only allows: 'library'
                        - **defaultValue** [optional] _The value to report when the call names none._ (string)
                        - **ignoreIf** [optional] _When a call of the function is no dependency after all, e.g. `arg-missing` if the argument is not given._ (string)
                            Only allows: 'arg-missing', 'mode-only-read', 'mode-only-write', 'arg-true', 'arg-false'
                - **enabledCategories** [optional] _A set of flags that determines what types of dependencies are searched for. If unset, all dependency types are searched for._ (array)
                Valid item types:
                    - (string)
                - **focus** [optional] _Focus on the dependencies at these slicing criteria: the result names every node taking part in them in `.meta.focus`._ (array)
                Valid item types:
                    - (string)
                - **assumedPackages** [optional] _Also report the base packages R attaches on startup (e.g. `stats` for a bare `sd()`) that the code uses but never asks for explicitly, as `library` entries marked `implicit`. `base` is reported too, additionally marked `alwaysAttached`. Defaults to false._ (boolean)
                - **additionalCategories** [optional] _A set of additional, user-supplied dependency categories, whose results will be included in the query return value. Using the name of a built-in category extends it instead of replacing it._ (object)
                    Only allows: '[object Object]'
            - _The location map query retrieves the location of every id in the ast._ (object)
                - **type** [required] _The type of the query._ (string)
                    Only allows: 'location-map'
                - **ids** [optional] _Optional list of ids to filter the results by._ (array)
                Valid item types:
                    - (string)
                - **span** [optional] _How much of the source the reported range covers: the token itself (default), the whole subtree of the node, or the top-level statement it belongs to._ (string)
                    Only allows: 'token', 'full', 'statement'
            - _The search query searches the normalized AST and dataflow graph for nodes that match the given search query._ (object)
                - **type** [required] _The type of the query._ (string)
                    Only allows: 'search'
                - **search** [required] _The search to execute, built with the search API, e.g., `Q.var('x').build()`._ (object)
            - _Happens-Before tracks whether a always happens before b._ (object)
                - **type** [required] _The type of the query._ (string)
                    Only allows: 'happens-before'
                - **a** [required] _The first slicing criterion._ (string)
                - **b** [required] _The second slicing criterion._ (string)
            - _Returns what flowR knows about the function definitions of the program (recursion, higher-order functions, exceptions, properties, and what they ask of their calls), for all of them or just those matching the filter._ (object)
                - **type** [required] _The type of the query._ (string)
                    Only allows: 'inspect-function'
                - **report** [optional] _What to report about each function, everything if left out._ (array)
                Valid item types:
                    - (string)
                        Only allows: 'recursive', 'higher-order', 'exceptions', 'props', 'guards'
                - **filter** [optional] _If given, only function definitions that match one of the given slicing criteria are considered. Each criterion can be either `line:column`, `line@variable-name`, or `$id`, where the latter directly specifies the node id of the function definition to be considered._ (array)
                Valid item types:
                    - [required] (string)
                - **formals** [optional] _For `props` and `guards`, keep only what is said about the formals written as one of these names._ (array)
                Valid item types:
                    - (string)
                - **natives** [optional] _For `props` and `guards`, the native routines of the analyzed package (as the signature database records them), whose purity, concurrency, and contracts the calls to them inherit._ (array)
                Valid item types:
                    - (object)
                - **maxDepth** [optional] _For `props`, how far a value is followed back through names and calls when deciding what a formal stands for (default 6)._ (number)
                - **only** [optional] _For `props`, infer only what the formals do, or only what the function itself does; both are inferred when this is left out._ (string)
                    Only allows: 'arguments', 'function'
                - **props** [optional] _For `props`, keep only these properties, named as the ArgProp/CallProp/SemanticCallTag members they are._ (array)
                Valid item types:
                    - (string)
                        Only allows: 'Forced', 'NoDefault', 'Alias', 'Value', 'Shape', 'Flag', 'Resource', 'Written', 'Nse', 'Callee', 'Presence', 'Bounds', 'Atomic', 'Handle', 'Lazy', 'Injectable', 'Deparsed', 'Optional', 'Required', 'Guarded', 'Pure', 'MayPure', 'Throws', 'Invisible', 'Generic', 'Method', 'Scope', 'NonDet', 'Ambient', 'Configures', 'Ffi', 'Lang', 'Strict', 'Concurrent', 'Primitive', 'Random', 'File', 'TempFile', 'Network', 'Process', 'User', 'Interactive', 'CommandLine', 'Glob', 'Graphics', 'Console', 'Database', 'Opens', 'Closes', 'Reads', 'Writes', 'Prints', 'Narrows', 'Edits', 'Statistics', 'Transforms', 'Deprecated', 'Eval', 'Html', 'JavaScript', 'LoadsPackage', 'AttachesPackage', 'ChecksPackage', 'DetachesPackage', 'Declares', 'Frames', 'AsksExistence', 'GetsIfPresent', 'ListsNames', 'ShowsValue', 'SetDifference', 'EndsDocument', 'RecordsPlot', 'SetsParentEnv', 'DrawsPoints', 'DrawsLines', 'DrawsBars', 'DrawsAreas', 'DrawsDistribution', 'DrawsTiles', 'DrawsPie', 'DrawsMap', 'DrawsText', 'MapsAesthetics', 'ArrangesPlots', 'BuildsTable', 'ContinuousScale', 'DiscreteScale'
                - **kind** [optional] _For `guards`, keep only the conditions the function checks itself, or only those R checks for it._ (string)
                    Only allows: 'explicit', 'implicit'
                - **onlyPure** [optional] _For `guards`, keep only the conditions failing before any side effect._ (boolean)
                - **builtIns** [optional] _For `guards`, also state what these functions of R ask for, written `name` or `pkg::name`._ (array)
                Valid item types:
                    - (string)
            - _Alias of @inspect-function with {"report":["exceptions"]}._ (object)
                - **type** [required] _The type of the query._ (string)
                    Only allows: 'inspect-exception'
                - **filter** [optional] _If given, only function definitions that match one of the given slicing criteria are considered. Each criterion can be either `line:column`, `line@variable-name`, or `$id`, where the latter directly specifies the node id of the function definition to be considered._ (array)
                Valid item types:
                    - [required] (string)
            - _Alias of @inspect-function with {"report":["higher-order"]}._ (object)
                - **type** [required] _The type of the query._ (string)
                    Only allows: 'inspect-higher-order'
                - **filter** [optional] _If given, only function definitions that match one of the given slicing criteria are considered. Each criterion can be either `line:column`, `line@variable-name`, or `$id`, where the latter directly specifies the node id of the function definition to be considered._ (array)
                Valid item types:
                    - [required] (string)
            - _Alias of @inspect-function with {"report":["recursive"]}._ (object)
                - **type** [required] _The type of the query._ (string)
                    Only allows: 'inspect-recursion'
                - **filter** [optional] _If given, only function definitions that match one of the given slicing criteria are considered. Each criterion can be either `line:column`, `line@variable-name`, or `$id`, where the latter directly specifies the node id of the function definition to be considered._ (array)
                Valid item types:
                    - [required] (string)
            - _Alias of @inspect-function with {"report":["props"]}._ (object)
                - **type** [required] _The type of the query._ (string)
                    Only allows: 'inspect-fn-props'
                - **filter** [optional] _If given, only function definitions that match one of the given slicing criteria are considered. Each criterion can be either `line:column`, `line@variable-name`, or `$id`, where the latter directly specifies the node id of the function definition to be considered._ (array)
                Valid item types:
                    - [required] (string)
                - **natives** [optional] _For `props` and `guards`, the native routines of the analyzed package (as the signature database records them), whose purity, concurrency, and contracts the calls to them inherit._ (array)
                Valid item types:
                    - (object)
                - **maxDepth** [optional] _For `props`, how far a value is followed back through names and calls when deciding what a formal stands for (default 6)._ (number)
                - **only** [optional] _For `props`, infer only what the formals do, or only what the function itself does; both are inferred when this is left out._ (string)
                    Only allows: 'arguments', 'function'
                - **formals** [optional] _For `props` and `guards`, keep only what is said about the formals written as one of these names._ (array)
                Valid item types:
                    - (string)
                - **props** [optional] _For `props`, keep only these properties, named as the ArgProp/CallProp/SemanticCallTag members they are._ (array)
                Valid item types:
                    - (string)
                        Only allows: 'Forced', 'NoDefault', 'Alias', 'Value', 'Shape', 'Flag', 'Resource', 'Written', 'Nse', 'Callee', 'Presence', 'Bounds', 'Atomic', 'Handle', 'Lazy', 'Injectable', 'Deparsed', 'Optional', 'Required', 'Guarded', 'Pure', 'MayPure', 'Throws', 'Invisible', 'Generic', 'Method', 'Scope', 'NonDet', 'Ambient', 'Configures', 'Ffi', 'Lang', 'Strict', 'Concurrent', 'Primitive', 'Random', 'File', 'TempFile', 'Network', 'Process', 'User', 'Interactive', 'CommandLine', 'Glob', 'Graphics', 'Console', 'Database', 'Opens', 'Closes', 'Reads', 'Writes', 'Prints', 'Narrows', 'Edits', 'Statistics', 'Transforms', 'Deprecated', 'Eval', 'Html', 'JavaScript', 'LoadsPackage', 'AttachesPackage', 'ChecksPackage', 'DetachesPackage', 'Declares', 'Frames', 'AsksExistence', 'GetsIfPresent', 'ListsNames', 'ShowsValue', 'SetDifference', 'EndsDocument', 'RecordsPlot', 'SetsParentEnv', 'DrawsPoints', 'DrawsLines', 'DrawsBars', 'DrawsAreas', 'DrawsDistribution', 'DrawsTiles', 'DrawsPie', 'DrawsMap', 'DrawsText', 'MapsAesthetics', 'ArrangesPlots', 'BuildsTable', 'ContinuousScale', 'DiscreteScale'
            - _Alias of @inspect-function with {"report":["guards"]}._ (object)
                - **type** [required] _The type of the query._ (string)
                    Only allows: 'inspect-fn-guards'
                - **filter** [optional] _If given, only function definitions that match one of the given slicing criteria are considered. Each criterion can be either `line:column`, `line@variable-name`, or `$id`, where the latter directly specifies the node id of the function definition to be considered._ (array)
                Valid item types:
                    - [required] (string)
                - **kind** [optional] _For `guards`, keep only the conditions the function checks itself, or only those R checks for it._ (string)
                    Only allows: 'explicit', 'implicit'
                - **onlyPure** [optional] _For `guards`, keep only the conditions failing before any side effect._ (boolean)
                - **formals** [optional] _For `props` and `guards`, keep only what is said about the formals written as one of these names._ (array)
                Valid item types:
                    - (string)
                - **builtIns** [optional] _For `guards`, also state what these functions of R ask for, written `name` or `pkg::name`._ (array)
                Valid item types:
                    - (string)
                - **natives** [optional] _For `props` and `guards`, the native routines of the analyzed package (as the signature database records them), whose purity, concurrency, and contracts the calls to them inherit._ (array)
                Valid item types:
                    - (object)
            - _What code reads and writes of the global state (options, environment variables, devices, ...)._ (object)
                - **type** [required] _The type of the query._ (string)
                    Only allows: 'ambient-access'
                - **criteria** [optional] _The code to ask for, each slicing criterion with all the code its node spans. Without, every file and the whole project._ (array)
                Valid item types:
                    - (string)
                - **functions** [optional] _Also answer for every function definition the code writes._ (boolean)
                - **includeCallees** [optional] _Whether what the called functions access counts as well (default true)._ (boolean)
            - _The resolve value query used to get definitions of an identifier_ (object)
                - **type** [required] _The type of the query._ (string)
                    Only allows: 'resolve-value'
                - **criteria** [required] _The slicing criteria to use._ (array)
                Valid item types:
                    - (string)
            - _The project query provides information on the analyzed project._ (object)
                - **type** [required] _The type of the query._ (string)
                    Only allows: 'project'
                - **withDf** [optional] _Whether to include Dataflow information in the result._ (boolean)
                - **showFiles** [optional] _Whether to include the list of files in the result._ (boolean)
            - _Inspects the loaded signature database(s): loaded databases, a package, a function, or wildcard matches (optionally filtered by parameter name or required-parameter count). Names no database records are answered from flowR's own built-in configuration instead and marked as such._ (object)
                - **type** [required] _The type of the query._ (string)
                    Only allows: 'signature'
                - **package** [optional] _The package to inspect (glob wildcards allowed); omit for a summary of the loaded databases, or, with a function, for the attached base package exporting it, else every package._ (string)
                - **function** [optional] _A function/symbol to inspect (glob wildcards allowed)._ (string)
                - **version** [optional] _A version spec: an exact version, a glob (3.*), a semver range (>=3.0.0, 3.x), or a release-date bound (<=2026, >=2021.05 in YYYY.MM.DD)._ (string)
                - **parameters** [optional] _Keep only functions that have a parameter matching every one of these names (glob wildcards allowed, position-independent)._ (array)
                Valid item types:
                    - (string)
                - **requiredParameters** [optional] _Keep only functions with exactly this many required (no-default) parameters, excluding `...`._ (number)
                - **flowr** [optional] _A spec over flowR's own built-in view: name(arg, [role], name[role], *) [prop], e.g. p*([alias]) [invisible]._ (string)
                - **callGraph** [optional] _For a single function, also render its transitive call graph as a mermaid.live link (`--cg`)._ (boolean)
                - **callGraphMaxNodes** [optional] _How many nodes the rendered call graph may hold before the expansion stops (default 300, `--cg-max <n>`)._ (number)
                - **origins** [optional] _Answer where the function comes from instead: every package exporting the name and the definitions flowR has built in (`--origins`)._ (boolean)
                - **packages** [optional] _With `origins`, only consider these packages, every exporting package when omitted._ (array)
                Valid item types:
                    - (string)
            - _Returns where the value of a node comes from, as the origins it reads from, or forward, where it lives on._ (object)
                - **type** [required] _The type of the query._ (string)
                    Only allows: 'origin'
                - **criterion** [required] _The slicing criterion of the node whose origin to find._ (string)
                - **direction** [optional] _`backward` (default) asks where the value comes from, `forward` for its aliases, everything that later holds the same value._ (string)
                    Only allows: 'backward', 'forward'
            - _The linter query lints for the given set of rules and returns the result._ (object)
                - **type** [required] _The type of the query._ (string)
                    Only allows: 'linter'
                - **format** [optional] _Print the findings in a machine-readable format instead of the human-readable summary._ (string)
                    Only allows: 'text', 'sarif', 'github'
                - **rules** _The rules to lint for. If unset, all rules will be included._ (array)
                Valid item types:
                    - (string)
                        Only allows: 'deprecated-functions', 'file-path-validity', 'seeded-randomness', 'absolute-file-paths', 'unused-definitions', 'naming-convention', 'network-functions', 'dataframe-access-validation', 'dead-code', 'useless-loop', 'problematic-inputs', 'stop-call', 'roxygen-arguments', 'software-has-license', 'software-has-tests', 'no-leaked-credentials', 'undefined-symbol', 'unused-import', 'syntactically-valid', 'unclosed-connection', 'overwritten-file', 'unescaped-arguments', 'namespace-access', 'class-string-comparison', 'description-metadata', 'documentation-mismatch', 'non-ascii-code', 'true-false-abbreviation', 'bogus-return', 'package-hooks', 'global-environment-modification', 'namespace-tampering', 's3-method-consistency', 'foreign-function-calls', 'dependency-declaration', 'call-arguments', 'package-structure', 'compiled-code', 'package-metafiles', 'rd-files', 'package-data', 'package-runtime', 'secret-exfiltration', 'process-state-in-session', 'code-clones', 'call-contracts', 'interactive-functions', 'autoload-files', 'notebook-cell-order', 'project-entry-point', 'package-version'
                    - (object)
                        - **name** [required] (string)
                            Only allows: 'deprecated-functions', 'file-path-validity', 'seeded-randomness', 'absolute-file-paths', 'unused-definitions', 'naming-convention', 'network-functions', 'dataframe-access-validation', 'dead-code', 'useless-loop', 'problematic-inputs', 'stop-call', 'roxygen-arguments', 'software-has-license', 'software-has-tests', 'no-leaked-credentials', 'undefined-symbol', 'unused-import', 'syntactically-valid', 'unclosed-connection', 'overwritten-file', 'unescaped-arguments', 'namespace-access', 'class-string-comparison', 'description-metadata', 'documentation-mismatch', 'non-ascii-code', 'true-false-abbreviation', 'bogus-return', 'package-hooks', 'global-environment-modification', 'namespace-tampering', 's3-method-consistency', 'foreign-function-calls', 'dependency-declaration', 'call-arguments', 'package-structure', 'compiled-code', 'package-metafiles', 'rd-files', 'package-data', 'package-runtime', 'secret-exfiltration', 'process-state-in-session', 'code-clones', 'call-contracts', 'interactive-functions', 'autoload-files', 'notebook-cell-order', 'project-entry-point', 'package-version'
                        - **config** (object)
                - **tags** [optional] _Lint for every rule carrying one of these tags, e.g. cmd-check for the R CMD check rules._ (array)
                Valid item types:
                    - (string)
                        Only allows: 'bug', 'deprecated', 'documentation', 'experimental', 'performance', 'robustness', 'rver3', 'rver4', 'readability', 'reproducibility', 'security', 'shiny', 'smell', 'style', 'usability', 'cmd-check', 'quickfix'
            - _Alias of @static-slice, between `from` and its `criteria`, here called `to`._ (object)
                - **type** [required] _The type of the query._ (string)
                    Only allows: 'dice'
                - **from** [required] _Keep only what lies on a path from these criteria to the `criteria` (a dice), which fixes the direction._ (array)
                Valid item types:
                    - (string)
                - **to** [required] _The slicing criteria to use._ (array)
                Valid item types:
                    - (string)
                - **name** [optional] _What to call this slice: the results are keyed by it instead of by the serialized query._ (string)
                - **noReconstruction** [optional] _Do not reconstruct the slice into readable code._ (boolean)
                - **noMagicComments** [optional] _Should the magic comments (force-including lines within the slice) be ignored?_ (boolean)
                - **inlineSources** [optional] _Inline resolvable source() calls into the reconstruction so the result is a single self-contained R text; "banner" marks where each spliced file begins and ends with a banner comment naming it._ (alternatives)
                    - (boolean)
                    - (string)
                        Only allows: 'banner'
                - **inlineFull** [optional] _Inline all files into the reconstruction, in flowR's loading order and independent of whether they are sourced explicitly; "banner" precedes every file with a banner comment naming it._ (alternatives)
                    - (boolean)
                    - (string)
                        Only allows: 'banner'
                - **includeCallees** [optional] _If set (and slicing backward), continue the slice past a function-definition boundary, also including the definition's binding and call sites, if the callers can influence what the slice holds or it has a side effect like printing._ (boolean)
                - **perFile** [optional] _Reconstruct the slice as the project's files, reported in `reconstruct.files` in loading order with their paths, instead of only the entry file._ (boolean)
                - **reportPackages** [optional] _Also report the packages the slice calls into, i.e. what this selection needs installed rather than what the whole program loads._ (boolean)
            - _Guesses the possible version range of every dependency from declared constraints and signature-database usage._ (object)
                - **type** [required] _The type of the query._ (string)
                    Only allows: 'guess-dep-versions'
                - **packages** [optional] _Restrict the guess to these packages; omit to guess for every declared and used dependency._ (array)
                Valid item types:
                    - (string)
                - **date** [optional] _Only consider versions released on or before this day, written YYYY.MM.DD (also YYYY or YYYY.MM)._ (string)
                - **maxCandidates** [optional] _Cap the number of candidate versions listed per dependency._ (number)
                - **maxIterations** [optional] _Bound both fixpoint loops (mutual transitive refinement and arc consistency)._ (number)
                - **clean** [optional] _Ignore the project declared constraints (DESCRIPTION/lockfile/transitive); guess purely from code usage and the date/R bounds._ (boolean)
                - **disabled** [optional] _Exclude these evidence sources from consideration entirely (repl: --disabled followed by their one-letter codes, e.g. --disabled ds for declared+signature)._ (array)
                Valid item types:
                    - (string)
                        Only allows: 'declared', 'transitive', 'signature', 'date', 'base-r', 'available', 'indirect'
                - **explode** [optional] _Also explode the guessed space into concrete per-dependency version assignments._ (object)
                    - **order** [optional] _Iterate each dependency newest-first (default) or oldest-first._ (string)
                        Only allows: 'newest', 'oldest'
                    - **prefer** [optional] _A version to prefer per dependency when it survives the constraints._ (object)
                    - **limit** [optional] _Cap the number of version combinations considered. Combinations whose versions cannot be loaded together are skipped, so fewer assignments may come out._ (number)
            - _Alias of @signature with {"origins":true}, for one `function`, here called `name`._ (object)
                - **type** [required] _The type of the query._ (string)
                    Only allows: 'function-info'
                - **name** [required] _The bare function/symbol name to look up._ (string)
                - **packages** [optional] _With `origins`, only consider these packages, every exporting package when omitted._ (array)
                Valid item types:
                    - (string)
            - _Finds code clones with a configurable selection of algorithms (AST, token, and fingerprint based)._ (object)
                - **type** [required] _The type of the query._ (string)
                    Only allows: 'code-clones'
                - **algorithms** [optional] _The clone detection algorithms to run (default: gst)._ (array)
                Valid item types:
                    - (string)
                        Only allows: 'baxter', 'gst', 'winnowing'
                - **perspective** [optional] _How the code is presented to the algorithms: as written (syntax), with sugar and newer R features rewritten (canonical, default), or additionally with single-use temporaries inlined along the dataflow (dataflow)._ (string)
                    Only allows: 'syntax', 'canonical', 'dataflow'
                - **config** [optional] _Thresholds and options of the algorithms, merged into the defaults._ (object)
                    - **scope** [optional] (string)
                        Only allows: 'all', 'cross-file'
                    - **maxPairs** [optional] (number)
                    - **gst** [optional] (object)
                        - **tokens** (string)
                            Only allows: 'normalized', 'exact'
                        - **minimumMatchLength** (number)
                        - **threshold** (number)
                        - **unit** (string)
                            Only allows: 'function', 'file'
                    - **winnowing** [optional] (object)
                        - **tokens** (string)
                            Only allows: 'normalized', 'exact'
                        - **k** (number)
                        - **t** (number)
                        - **threshold** (number)
                        - **maxDocumentFrequency** (number)
                        - **unit** (string)
                            Only allows: 'function', 'file'
                    - **baxter** [optional] (object)
                        - **massThreshold** (number)
                        - **similarityThreshold** (number)
                - **exportIndex** [optional] _Also return the clone index of the analyzed files, to search against it later._ (boolean)
                - **against** [optional] _Previously exported clone indices to search the analyzed files against. They must use the same perspective as the query._ (array)
                Valid item types:
                    - (object)
                        - **format** [required] (string)
                            Only allows: 'flowr-clone-index'
                        - **version** [required] (number)
                            Only allows: '1'
                        - **perspective** [required] (string)
                            Only allows: 'syntax', 'canonical', 'dataflow'
                        - **files** [required] (array)
                        Valid item types:
                            - (object)
            - _The data columns query returns the columns of a data frame that can be written at a position, after `df$` or within the arguments a call evaluates within its data._ (object)
                - **type** [required] _The type of the query._ (string)
                    Only allows: 'data-columns'
                - **positions** [required] _The positions to ask about, as `line:column` of the cursor._ (array)
                Valid item types:
                    - (string)
                - **file** [optional] _The file the positions are in, if the analysis holds more than one._ (string)
            - _Alias of @origin with {"direction":"forward"}, for several elements at once, given as `criteria` (answered with locations) or as `id`._ (object)
                - **type** [required] _The type of the query._ (string)
                    Only allows: 'aliases'
                - **criteria** [optional] _The slicing criteria of the nodes we want to find the alias for, answered with locations._ (array)
                Valid item types:
                    - (string)
                - **id** [optional] _The NodeId of the nodes we want to find the alias for, answered with ids._ (array)
                Valid item types:
                    - (number)
                    - (string)
            - _Checks whether the cells of a notebook run in a given order, lists the orders they run in, and which cells a change affects._ (object)
                - **type** [required] _The type of the query._ (string)
                    Only allows: 'cell-order'
                - **order** [optional] _The order of the cells to check, top to bottom if omitted._ (array)
                Valid item types:
                    - (number)
                - **orders** [optional] _How many working orders to list._ (number)
                - **session** [optional] _The cells in the order a session ran them, to find which cells are stale, out of order, or lacked something._ (array)
                Valid item types:
                    - (number)
                - **edited** [optional] _Cells whose code changed since they last ran in the session._ (array)
                Valid item types:
                    - (number)
                - **changed** [optional] _Cells that ran again or changed, to find which cells this affects._ (array)
                Valid item types:
                    - (number)
                - **cells** [optional] _The cells as line ranges, if not those of the analyzed notebook._ (array)
                Valid item types:
                    - (object)
                        - **from** [required] (number)
                        - **to** [required] (number)
                        - **head** [optional] (number)
                        - **tail** [optional] (number)
                        - **file** [optional] (string)
                        - **runner** [optional] (string)
                        - **sets** [optional] (array)
                        Valid item types:
                            - (string)
                        - **inline** [optional] (boolean)
                            Only allows: 'true'
                - **graph** [optional] _Whether to return the cell graph: the dataflow graph of what the cells read of each other._ (boolean)
                - **files** [optional] _Whether the units are the files of the project (each notebook as one) rather than the cells of a notebook; every makes each file a unit, also those another file sources._ (alternatives)
                    - (boolean)
                    - (any)
                        Only allows: 'every'
                - **names** [optional] _What to call the cells, to have the answer in words as well._ (array)
                Valid item types:
                    - (string)
                - **runs** [optional] _How often an order runs each cell (once, at-most-once, at-least-once, any), for all cells or for code cells and inline code apart; notebook.runsPerCell of the configuration if omitted._ (alternatives)
                    - (string)
                        Only allows: 'once', 'at-most-once', 'at-least-once', 'any'
                    - (object)
                        - **code** [required] (string)
                            Only allows: 'once', 'at-most-once', 'at-least-once', 'any'
                        - **inline** [required] (string)
                            Only allows: 'once', 'at-most-once', 'at-least-once', 'any'
                - **moves** [optional] _Which cell an order may run next after the last one (any, never-jump-back, never-jump-ahead, blocks); notebook.moves of the configuration if omitted._ (string)
                    Only allows: 'any', 'never-jump-back', 'never-jump-ahead', 'blocks'
                - **evalBindsAny** [optional] _Whether an eval of code flowR cannot see may bind any name; overrides notebook.evalBindsAny of the configuration, true if both are omitted._ (boolean)
                - **runner** [optional] _What runs the cells: knitr (each chunk starts with a fresh plot and the directory of the document), a session (an R console keeping both across cells), or jupyter; the runner of the format by default._ (string)
                    Only allows: 'session', 'knitr', 'jupyter'
            - _Lists the plots and tables the code builds and what each of them shows._ (object)
                - **type** [required] _The type of the query._ (string)
                    Only allows: 'inspect-entity'
                - **filter** [optional] _Keep the entities built by a call at one of these slicing criteria._ (array)
                Valid item types:
                    - (string)
                - **kinds** [optional] _Keep only these kinds: plot, composite (several plots arranged into one), or table._ (array)
                Valid item types:
                    - (string)
                        Only allows: 'plot', 'composite', 'table'
                - **name** [optional] _Keep the entities assigned to a variable matching this regular expression._ (string)
                - **match** [optional] _Keep the entities where every facet given (`comment` for the comments above, `any` for all text) matches its regular expression, ignoring case, e.g. `{ "title": "mpg" }`._ (object)
                    - **title** (string)
                    - **subtitle** (string)
                    - **caption** (string)
                    - **note** (string)
                    - **alt** (string)
                    - **reference** (string)
                    - **x-label** (string)
                    - **y-label** (string)
                    - **x-ticks** (string)
                    - **y-ticks** (string)
                    - **x-tick-labels** (string)
                    - **y-tick-labels** (string)
                    - **x-limits** (string)
                    - **y-limits** (string)
                    - **ticks** (string)
                    - **tick-labels** (string)
                    - **side** (string)
                    - **legend** (string)
                    - **legend-title** (string)
                    - **legend-position** (string)
                    - **label** (string)
                    - **x** (string)
                    - **y** (string)
                    - **color** (string)
                    - **fill** (string)
                    - **size** (string)
                    - **shape** (string)
                    - **alpha** (string)
                    - **line-type** (string)
                    - **line-width** (string)
                    - **group** (string)
                    - **plot-type** (string)
                    - **panels-by** (string)
                    - **panels** (string)
                    - **panel-label** (string)
                    - **column-labels** (string)
                    - **comment** (string)
                    - **any** (string)
                - **facets** [optional] _Report only these facets._ (array)
                Valid item types:
                    - (string)
                        Only allows: 'title', 'subtitle', 'caption', 'note', 'alt', 'reference', 'x-label', 'y-label', 'x-ticks', 'y-ticks', 'x-tick-labels', 'y-tick-labels', 'x-limits', 'y-limits', 'ticks', 'tick-labels', 'side', 'legend', 'legend-title', 'legend-position', 'label', 'x', 'y', 'color', 'fill', 'size', 'shape', 'alpha', 'line-type', 'line-width', 'group', 'plot-type', 'panels-by', 'panels', 'panel-label', 'column-labels'
        - _Virtual queries (used for structure)_ (alternatives)
            - _Compound query used to combine queries of the same type_ (object)
                - **type** [required] _The type of the query._ (string)
                    Only allows: 'compound'
                - **query** [required] _The query to run on the file analysis information._ (string)
                - **commonArguments** [required] _Common arguments for all queries._ (object)
                - **arguments** [required] _Arguments for each query._ (array)
                Valid item types:
                    - (object)

</details>

### Why Queries?

First, consider that you have a file like the following (a simple, artificial example):

```r
library(ggplot)
library(dplyr)
library(readr)

# read data with read_csv
data <- read_csv('data.csv')
data2 <- read_csv('data2.csv')

m <- mean(data$x) 
print(m)

data %>%
	ggplot(aes(x = x, y = y)) +
	geom_point()
	
plot(data2$x, data2$y)
points(data2$x, data2$y)
	
print(mean(data2$k))
```

<details> <summary>Dataflow Graph of the Example</summary>

```mermaid
flowchart LR
    1{{"`*#91;RSymbol#93;* **ggplot**
      *1.9-14* (**id: 1**)`"}}
    3[["`*#91;RFunctionCall#93;* base#58;#58;**library**
      *1.1-15* (**id: 3**)
    arg: (1)`"]]
    style 3 stroke:red,stroke-width:5px; 
    built-in:library["`Built-In:
library`"]
    style built-in:library stroke:gray,fill:gray,stroke-width:2px,opacity:.8;
    5{{"`*#91;RSymbol#93;* **dplyr**
      *2.9-13* (**id: 5**)`"}}
    7[["`*#91;RFunctionCall#93;* base#58;#58;**library**
      *2.1-14* (**id: 7**)
    arg: (5)`"]]
    9{{"`*#91;RSymbol#93;* **readr**
      *3.9-13* (**id: 9**)`"}}
    11[["`*#91;RFunctionCall#93;* base#58;#58;**library**
      *3.1-14* (**id: 11**)
    arg: (9)`"]]
    14{{"`*#91;RString#93;* **#39;data.csv#39;**
      *6.18-27* (**id: 14**)`"}}
    %% Environment of 16 [level: 0]:
    %% Built-in
    %% 1----------------------------------------
    %%    library-load: {**ggplot:: library-load** (id: 3, type: Function, def. @3)}
    %% 2----------------------------------------
    %%   and what generics, magrittr, pillar, rlang, tibble, tidyselect attach
    %% 3----------------------------------------
    %%   and what dplyr attach
    %% 4----------------------------------------
    %% 5----------------------------------------
    %%   and what readr attach
    %% 6----------------------------------------
    %%   #search-path:ggplot: {**#search-path:ggplot** (id: 3, type: Variable, def. @3)}
    %%   #search-path:        {**#search-path** (id: 3, type: Variable, cds: {}, def. @3), **#search-path** (id: 7, type: Variable, cds: {}, def. @7), **#search-path** (id: 11, type: Variable, cds: {}, def. @11)}
    %%   #search-path:dplyr:  {**#search-path:dplyr** (id: 7, type: Variable, def. @7)}
    %%   #search-path:readr:  {**#search-path:readr** (id: 11, type: Variable, def. @11)}
    16[["`*#91;RFunctionCall#93;* readr#58;#58;**read#95;csv**
      *6.9-28* (**id: 16**)
    arg: (14)`"]]
    built-in:readr:read_csv["`Built-In:
readr#58;#58;read#95;csv`"]
    style built-in:readr:read_csv stroke:gray,fill:gray,stroke-width:2px,opacity:.8;
    12["`*#91;RSymbol#93;* **data**
      *6.1-4* (**id: 12**, v: 16)`"]
    17[["`*#91;RBinaryOp#93;* base#58;#58;**#60;#45;**
      *6.1-28* (**id: 17**)
    arg: (12, 16)`"]]
    built-in:_60_-["`Built-In:
#60;#45;`"]
    style built-in:_60_- stroke:gray,fill:gray,stroke-width:2px,opacity:.8;
    20{{"`*#91;RString#93;* **#39;data2.csv#39;**
      *7.19-29* (**id: 20**)`"}}
    %% Environment of 22 [level: 0]:
    %% Built-in
    %% 1----------------------------------------
    %%    library-load: {**ggplot:: library-load** (id: 3, type: Function, def. @3)}
    %% 2----------------------------------------
    %%   and what generics, magrittr, pillar, rlang, tibble, tidyselect attach
    %% 3----------------------------------------
    %%   and what dplyr attach
    %% 4----------------------------------------
    %% 5----------------------------------------
    %%   and what readr attach
    %% 6----------------------------------------
    %%   #search-path:ggplot: {**#search-path:ggplot** (id: 3, type: Variable, def. @3)}
    %%   #search-path:        {**#search-path** (id: 3, type: Variable, cds: {}, def. @3), **#search-path** (id: 7, type: Variable, cds: {}, def. @7), **#search-path** (id: 11, type: Variable, cds: {}, def. @11)}
    %%   #search-path:dplyr:  {**#search-path:dplyr** (id: 7, type: Variable, def. @7)}
    %%   #search-path:readr:  {**#search-path:readr** (id: 11, type: Variable, def. @11)}
    %%   data:                {**data** (id: 12, type: Unknown, def. @17)}
    22[["`*#91;RFunctionCall#93;* readr#58;#58;**read#95;csv**
      *7.10-30* (**id: 22**)
    arg: (20)`"]]
    18["`*#91;RSymbol#93;* **data2**
      *7.1-5* (**id: 18**, v: 22)`"]
    23[["`*#91;RBinaryOp#93;* base#58;#58;**#60;#45;**
      *7.1-30* (**id: 23**)
    arg: (18, 22)`"]]
    26(["`*#91;RSymbol#93;* **data**
      *9.11-14* (**id: 26**)`"])
    27{{"`*#91;RSymbol#93;* **x**
      *9.16* (**id: 27**)`"}}
    29[["`*#91;RAccess#93;* base#58;#58;**$**
      *9.11-16* (**id: 29**)
    arg: (26, 27)`"]]
    built-in:_36_["`Built-In:
$`"]
    style built-in:_36_ stroke:gray,fill:gray,stroke-width:2px,opacity:.8;
    31[["`*#91;RFunctionCall#93;* base#58;#58;**mean**
      *9.6-17* (**id: 31**)
    arg: (29)`"]]
    built-in:mean["`Built-In:
mean`"]
    style built-in:mean stroke:gray,fill:gray,stroke-width:2px,opacity:.8;
    24["`*#91;RSymbol#93;* **m**
      *9.1* (**id: 24**, v: 31)`"]
    32[["`*#91;RBinaryOp#93;* base#58;#58;**#60;#45;**
      *9.1-17* (**id: 32**)
    arg: (24, 31)`"]]
    34(["`*#91;RSymbol#93;* **m**
      *10.7* (**id: 34**)`"])
    36[["`*#91;RFunctionCall#93;* base#58;#58;**print**
      *10.1-8* (**id: 36**)
    arg: (34)`"]]
    built-in:print["`Built-In:
print`"]
    style built-in:print stroke:gray,fill:gray,stroke-width:2px,opacity:.8;
    38(["`*#91;RSymbol#93;* **data**
      *12.1-4* (**id: 38**)`"])
    43(["`*#91;RSymbol#93;* **x**
      *13.24* (**id: 43**, 50+, 48+)`"])
    44(["`*#91;RArgument#93;* **x**
      *13.20* (**id: 44**, 50+, 48+)`"])
    46(["`*#91;RSymbol#93;* **y**
      *13.31* (**id: 46**, 50+, 48+)`"])
    47(["`*#91;RArgument#93;* **y**
      *13.27* (**id: 47**, 50+, 48+)`"])
    %% Environment of 48 [level: 0]:
    %% Built-in
    %% 1----------------------------------------
    %%    library-load: {**ggplot:: library-load** (id: 3, type: Function, def. @3)}
    %% 2----------------------------------------
    %%   and what generics, magrittr, pillar, rlang, tibble, tidyselect attach
    %% 3----------------------------------------
    %%   and what dplyr attach
    %% 4----------------------------------------
    %% 5----------------------------------------
    %%   and what readr attach
    %% 6----------------------------------------
    %%   #search-path:ggplot: {**#search-path:ggplot** (id: 3, type: Variable, def. @3)}
    %%   #search-path:        {**#search-path** (id: 3, type: Variable, cds: {}, def. @3), **#search-path** (id: 7, type: Variable, cds: {}, def. @7), **#search-path** (id: 11, type: Variable, cds: {}, def. @11)}
    %%   #search-path:dplyr:  {**#search-path:dplyr** (id: 7, type: Variable, def. @7)}
    %%   #search-path:readr:  {**#search-path:readr** (id: 11, type: Variable, def. @11)}
    %%   data:                {**data** (id: 12, type: Unknown, def. @17)}
    %%   data2:               {**data2** (id: 18, type: Unknown, def. @23)}
    %%   m:                   {**m** (id: 24, type: Unknown, def. @32)}
    %%   #sink:output:        {**#sink:output** (id: 36, type: Variable, cds: {}, def. @36)}
    48[["`*#91;RFunctionCall#93;* **aes**
      *13.16-32* (**id: 48**, 50+)
    arg: (x (44), y (47))`"]]
    %% Environment of 50 [level: 0]:
    %% Built-in
    %% 1----------------------------------------
    %%    library-load: {**ggplot:: library-load** (id: 3, type: Function, def. @3)}
    %% 2----------------------------------------
    %%   and what generics, magrittr, pillar, rlang, tibble, tidyselect attach
    %% 3----------------------------------------
    %%   and what dplyr attach
    %% 4----------------------------------------
    %% 5----------------------------------------
    %%   and what readr attach
    %% 6----------------------------------------
    %%   #search-path:ggplot: {**#search-path:ggplot** (id: 3, type: Variable, def. @3)}
    %%   #search-path:        {**#search-path** (id: 3, type: Variable, cds: {}, def. @3), **#search-path** (id: 7, type: Variable, cds: {}, def. @7), **#search-path** (id: 11, type: Variable, cds: {}, def. @11)}
    %%   #search-path:dplyr:  {**#search-path:dplyr** (id: 7, type: Variable, def. @7)}
    %%   #search-path:readr:  {**#search-path:readr** (id: 11, type: Variable, def. @11)}
    %%   data:                {**data** (id: 12, type: Unknown, def. @17)}
    %%   data2:               {**data2** (id: 18, type: Unknown, def. @23)}
    %%   m:                   {**m** (id: 24, type: Unknown, def. @32)}
    %%   #sink:output:        {**#sink:output** (id: 36, type: Variable, cds: {}, def. @36)}
    50[["`*#91;RFunctionCall#93;* **ggplot**
      *13.9-33* (**id: 50**)
    arg: (38, 48)`"]]
    %% Environment of 52 [level: 0]:
    %% Built-in
    %% 1----------------------------------------
    %%    library-load: {**ggplot:: library-load** (id: 3, type: Function, def. @3)}
    %% 2----------------------------------------
    %%   and what generics, magrittr, pillar, rlang, tibble, tidyselect attach
    %% 3----------------------------------------
    %%   and what dplyr attach
    %% 4----------------------------------------
    %% 5----------------------------------------
    %%   and what readr attach
    %% 6----------------------------------------
    %%   #search-path:ggplot: {**#search-path:ggplot** (id: 3, type: Variable, def. @3)}
    %%   #search-path:        {**#search-path** (id: 3, type: Variable, cds: {}, def. @3), **#search-path** (id: 7, type: Variable, cds: {}, def. @7), **#search-path** (id: 11, type: Variable, cds: {}, def. @11)}
    %%   #search-path:dplyr:  {**#search-path:dplyr** (id: 7, type: Variable, def. @7)}
    %%   #search-path:readr:  {**#search-path:readr** (id: 11, type: Variable, def. @11)}
    %%   data:                {**data** (id: 12, type: Unknown, def. @17)}
    %%   data2:               {**data2** (id: 18, type: Unknown, def. @23)}
    %%   m:                   {**m** (id: 24, type: Unknown, def. @32)}
    %%   #sink:output:        {**#sink:output** (id: 36, type: Variable, cds: {}, def. @36)}
    52[["`*#91;RFunctionCall#93;* **dplyr#58;#58;%#62;%**
      *12.6-8* (**id: 52**)
    arg: (38, 50)`"]]
    built-in:dplyr:_37__62__37_["`Built-In:
dplyr#58;#58;%#62;%`"]
    style built-in:dplyr:_37__62__37_ stroke:gray,fill:gray,stroke-width:2px,opacity:.8;
    %% Environment of 54 [level: 0]:
    %% Built-in
    %% 1----------------------------------------
    %%    library-load: {**ggplot:: library-load** (id: 3, type: Function, def. @3)}
    %% 2----------------------------------------
    %%   and what generics, magrittr, pillar, rlang, tibble, tidyselect attach
    %% 3----------------------------------------
    %%   and what dplyr attach
    %% 4----------------------------------------
    %% 5----------------------------------------
    %%   and what readr attach
    %% 6----------------------------------------
    %%   #search-path:ggplot: {**#search-path:ggplot** (id: 3, type: Variable, def. @3)}
    %%   #search-path:        {**#search-path** (id: 3, type: Variable, cds: {}, def. @3), **#search-path** (id: 7, type: Variable, cds: {}, def. @7), **#search-path** (id: 11, type: Variable, cds: {}, def. @11)}
    %%   #search-path:dplyr:  {**#search-path:dplyr** (id: 7, type: Variable, def. @7)}
    %%   #search-path:readr:  {**#search-path:readr** (id: 11, type: Variable, def. @11)}
    %%   data:                {**data** (id: 12, type: Unknown, def. @17)}
    %%   data2:               {**data2** (id: 18, type: Unknown, def. @23)}
    %%   m:                   {**m** (id: 24, type: Unknown, def. @32)}
    %%   #sink:output:        {**#sink:output** (id: 36, type: Variable, cds: {}, def. @36)}
    54[["`*#91;RFunctionCall#93;* **geom#95;point**
      *14.9-20* (**id: 54**)`"]]
    55[["`*#91;RBinaryOp#93;* base#58;#58;**#43;**
      *12.1-14.20* (**id: 55**)
    arg: (52, 54)`"]]
    built-in:_43_["`Built-In:
#43;`"]
    style built-in:_43_ stroke:gray,fill:gray,stroke-width:2px,opacity:.8;
    57(["`*#91;RSymbol#93;* **data2**
      *16.6-10* (**id: 57**)`"])
    58{{"`*#91;RSymbol#93;* **x**
      *16.12* (**id: 58**)`"}}
    60[["`*#91;RAccess#93;* base#58;#58;**$**
      *16.6-12* (**id: 60**)
    arg: (57, 58)`"]]
    62(["`*#91;RSymbol#93;* **data2**
      *16.15-19* (**id: 62**)`"])
    63{{"`*#91;RSymbol#93;* **y**
      *16.21* (**id: 63**)`"}}
    65[["`*#91;RAccess#93;* base#58;#58;**$**
      *16.15-21* (**id: 65**)
    arg: (62, 63)`"]]
    67[["`*#91;RFunctionCall#93;* base#58;#58;**plot**
      *16.1-22* (**id: 67**)
    arg: (60, 65)`"]]
    built-in:plot["`Built-In:
plot`"]
    style built-in:plot stroke:gray,fill:gray,stroke-width:2px,opacity:.8;
    69(["`*#91;RSymbol#93;* **data2**
      *17.8-12* (**id: 69**)`"])
    70{{"`*#91;RSymbol#93;* **x**
      *17.14* (**id: 70**)`"}}
    72[["`*#91;RAccess#93;* base#58;#58;**$**
      *17.8-14* (**id: 72**)
    arg: (69, 70)`"]]
    74(["`*#91;RSymbol#93;* **data2**
      *17.17-21* (**id: 74**)`"])
    75{{"`*#91;RSymbol#93;* **y**
      *17.23* (**id: 75**)`"}}
    77[["`*#91;RAccess#93;* base#58;#58;**$**
      *17.17-23* (**id: 77**)
    arg: (74, 75)`"]]
    79[["`*#91;RFunctionCall#93;* graphics#58;#58;**points**
      *17.1-24* (**id: 79**)
    arg: (72, 77)`"]]
    built-in:points["`Built-In:
points`"]
    style built-in:points stroke:gray,fill:gray,stroke-width:2px,opacity:.8;
    82(["`*#91;RSymbol#93;* **data2**
      *19.12-16* (**id: 82**)`"])
    83{{"`*#91;RSymbol#93;* **k**
      *19.18* (**id: 83**)`"}}
    85[["`*#91;RAccess#93;* base#58;#58;**$**
      *19.12-18* (**id: 85**)
    arg: (82, 83)`"]]
    87[["`*#91;RFunctionCall#93;* base#58;#58;**mean**
      *19.7-19* (**id: 87**)
    arg: (85)`"]]
    89[["`*#91;RFunctionCall#93;* base#58;#58;**print**
      *19.1-20* (**id: 89**)
    arg: (87)`"]]
    1 -.->|"flow"| 3
    linkStyle 0 stroke:gray,color:gray;
    3 -->|"arg"| 1
    3 -.->|"reads, calls"| built-in:library
    linkStyle 2 stroke:gray;
    3 -.->|"flow"| 5
    linkStyle 3 stroke:gray,color:gray;
    5 -.->|"flow"| 7
    linkStyle 4 stroke:gray,color:gray;
    7 -->|"arg"| 5
    7 -.->|"reads, calls"| built-in:library
    linkStyle 6 stroke:gray;
    7 -.->|"flow"| 9
    linkStyle 7 stroke:gray,color:gray;
    9 -.->|"flow"| 11
    linkStyle 8 stroke:gray,color:gray;
    11 -->|"arg"| 9
    11 -.->|"reads, calls"| built-in:library
    linkStyle 10 stroke:gray;
    11 -.->|"flow"| 14
    linkStyle 11 stroke:gray,color:gray;
    14 -.->|"flow"| 16
    linkStyle 12 stroke:gray,color:gray;
    16 -->|"reads, arg"| 14
    16 -->|"reads"| 11
    16 -.->|"reads, calls"| built-in:readr:read_csv
    linkStyle 15 stroke:gray;
    16 -.->|"flow"| 12
    linkStyle 16 stroke:gray,color:gray;
    12 -->|"defined-by, flow"| 17
    12 -->|"defined-by"| 16
    17 -->|"reads, arg"| 16
    17 -->|"returns, arg"| 12
    17 -.->|"reads, calls"| built-in:_60_-
    linkStyle 21 stroke:gray;
    17 -.->|"flow"| 20
    linkStyle 22 stroke:gray,color:gray;
    20 -.->|"flow"| 22
    linkStyle 23 stroke:gray,color:gray;
    22 -->|"reads, arg"| 20
    22 -->|"reads"| 11
    22 -.->|"reads, calls"| built-in:readr:read_csv
    linkStyle 26 stroke:gray;
    22 -.->|"flow"| 18
    linkStyle 27 stroke:gray,color:gray;
    18 -->|"defined-by, flow"| 23
    18 -->|"defined-by"| 22
    23 -->|"reads, arg"| 22
    23 -->|"returns, arg"| 18
    23 -.->|"reads, calls"| built-in:_60_-
    linkStyle 32 stroke:gray;
    23 -.->|"flow"| 26
    linkStyle 33 stroke:gray,color:gray;
    26 -->|"reads"| 12
    26 -.->|"flow"| 27
    linkStyle 35 stroke:gray,color:gray;
    27 -.->|"flow"| 29
    linkStyle 36 stroke:gray,color:gray;
    29 -->|"reads, returns, arg"| 26
    29 -->|"reads, arg"| 27
    29 -.->|"reads, calls"| built-in:_36_
    linkStyle 39 stroke:gray;
    29 -.->|"flow"| 31
    linkStyle 40 stroke:gray,color:gray;
    31 -->|"reads, arg"| 29
    31 -.->|"flow"| 24
    linkStyle 42 stroke:gray,color:gray;
    31 -.->|"reads, calls"| built-in:mean
    linkStyle 43 stroke:gray;
    24 -->|"defined-by, flow"| 32
    24 -->|"defined-by"| 31
    32 -->|"reads, arg"| 31
    32 -->|"returns, arg"| 24
    32 -.->|"reads, calls"| built-in:_60_-
    linkStyle 48 stroke:gray;
    32 -.->|"flow"| 34
    linkStyle 49 stroke:gray,color:gray;
    34 -->|"reads"| 24
    34 -.->|"flow"| 36
    linkStyle 51 stroke:gray,color:gray;
    36 -->|"reads, returns, arg"| 34
    36 -.->|"reads, calls"| built-in:print
    linkStyle 53 stroke:gray;
    36 -.->|"flow"| 38
    linkStyle 54 stroke:gray,color:gray;
    38 -->|"reads"| 12
    38 -.->|"flow"| 43
    linkStyle 56 stroke:gray,color:gray;
    43 -.->|"flow"| 44
    linkStyle 57 stroke:gray,color:gray;
    44 -->|"reads"| 43
    44 -.->|"flow"| 46
    linkStyle 59 stroke:gray,color:gray;
    46 -.->|"flow"| 47
    linkStyle 60 stroke:gray,color:gray;
    47 -->|"reads"| 46
    47 -.->|"flow"| 48
    linkStyle 62 stroke:gray,color:gray;
    48 -->|"reads"| 43
    48 -->|"arg"| 44
    48 -->|"reads"| 46
    48 -->|"arg"| 47
    48 -->|"reads"| 3
    48 -->|"reads"| 7
    48 -->|"reads"| 11
    48 -.->|"flow"| 50
    linkStyle 70 stroke:gray,color:gray;
    50 -->|"reads, arg"| 48
    50 -->|"reads"| 3
    50 -->|"reads"| 7
    50 -->|"reads"| 11
    50 -.->|"flow"| 52
    linkStyle 75 stroke:gray,color:gray;
    50 -->|"reads, arg"| 38
    52 -->|"arg"| 38
    52 -->|"returns, arg"| 50
    52 -->|"reads"| 7
    52 -.->|"reads, calls"| built-in:dplyr:_37__62__37_
    linkStyle 80 stroke:gray;
    52 -.->|"flow"| 54
    linkStyle 81 stroke:gray,color:gray;
    54 -->|"reads"| 3
    54 -->|"reads"| 7
    54 -->|"reads"| 11
    54 -.->|"flow"| 55
    linkStyle 85 stroke:gray,color:gray;
    55 -->|"reads, arg"| 52
    55 -->|"reads, arg"| 54
    55 -.->|"reads, calls"| built-in:_43_
    linkStyle 88 stroke:gray;
    55 -.->|"flow"| 57
    linkStyle 89 stroke:gray,color:gray;
    57 -->|"reads"| 18
    57 -.->|"flow"| 58
    linkStyle 91 stroke:gray,color:gray;
    58 -.->|"flow"| 60
    linkStyle 92 stroke:gray,color:gray;
    60 -->|"reads, returns, arg"| 57
    60 -->|"reads, arg"| 58
    60 -.->|"reads, calls"| built-in:_36_
    linkStyle 95 stroke:gray;
    60 -.->|"flow"| 62
    linkStyle 96 stroke:gray,color:gray;
    62 -->|"reads"| 18
    62 -.->|"flow"| 63
    linkStyle 98 stroke:gray,color:gray;
    63 -.->|"flow"| 65
    linkStyle 99 stroke:gray,color:gray;
    65 -->|"reads, returns, arg"| 62
    65 -->|"reads, arg"| 63
    65 -.->|"reads, calls"| built-in:_36_
    linkStyle 102 stroke:gray;
    65 -.->|"flow"| 67
    linkStyle 103 stroke:gray,color:gray;
    67 -->|"reads, arg"| 60
    67 -->|"reads, arg"| 65
    67 -.->|"reads, calls"| built-in:plot
    linkStyle 106 stroke:gray;
    67 -.->|"flow"| 69
    linkStyle 107 stroke:gray,color:gray;
    69 -->|"reads"| 18
    69 -.->|"flow"| 70
    linkStyle 109 stroke:gray,color:gray;
    70 -.->|"flow"| 72
    linkStyle 110 stroke:gray,color:gray;
    72 -->|"reads, returns, arg"| 69
    72 -->|"reads, arg"| 70
    72 -.->|"reads, calls"| built-in:_36_
    linkStyle 113 stroke:gray;
    72 -.->|"flow"| 74
    linkStyle 114 stroke:gray,color:gray;
    74 -->|"reads"| 18
    74 -.->|"flow"| 75
    linkStyle 116 stroke:gray,color:gray;
    75 -.->|"flow"| 77
    linkStyle 117 stroke:gray,color:gray;
    77 -->|"reads, returns, arg"| 74
    77 -->|"reads, arg"| 75
    77 -.->|"reads, calls"| built-in:_36_
    linkStyle 120 stroke:gray;
    77 -.->|"flow"| 79
    linkStyle 121 stroke:gray,color:gray;
    79 -->|"reads, arg"| 72
    79 -->|"reads, arg"| 77
    79 -.->|"reads, calls"| built-in:points
    linkStyle 124 stroke:gray;
    79 -->|"reads"| 67
    79 -.->|"flow"| 82
    linkStyle 126 stroke:gray,color:gray;
    82 -->|"reads"| 18
    82 -.->|"flow"| 83
    linkStyle 128 stroke:gray,color:gray;
    83 -.->|"flow"| 85
    linkStyle 129 stroke:gray,color:gray;
    85 -->|"reads, returns, arg"| 82
    85 -->|"reads, arg"| 83
    85 -.->|"reads, calls"| built-in:_36_
    linkStyle 132 stroke:gray;
    85 -.->|"flow"| 87
    linkStyle 133 stroke:gray,color:gray;
    87 -->|"reads, arg"| 85
    87 -.->|"reads, calls"| built-in:mean
    linkStyle 135 stroke:gray;
    87 -.->|"flow"| 89
    linkStyle 136 stroke:gray,color:gray;
    89 -->|"reads, returns, arg"| 87
    89 -.->|"reads, calls"| built-in:print
    linkStyle 138 stroke:gray;
```

(The analysis ran (parse and normalize with the [r-shell](https://github.com/flowr-analysis/flowr/wiki/Engines) engine) in the generation environment. No [signature database](https://github.com/flowr-analysis/flowr/wiki/Signature-Database) is mounted, so `library()` attaches no exports (base-R names are still qualified, e.g., `stats::acf`).)

</details>

&nbsp;

Additionally, consider that you are interested in all function calls which loads data with `read_csv`.
A simple `regex`-based query could look like this: `^read_csv$`.
However, this fails to incorporate
 
1. Syntax-based information (comments, strings, used as a variable, called as a higher-order function, ...)
2. Semantic information (e.g., `read_csv` is overwritten by a function with the same name)
3. Context information (e.g., calls like `points` may link to the current plot)

To solve this, flowR provides a query API which allows you to specify queries on the dataflow graph.
For the specific use-case stated, you could use the [Call-Context Query](https://github.com/flowr-analysis/flowr/wiki/%5BQuery%5D-Call-Context) to find all calls to `read_csv` which refer functions that are not overwritten.

Just as an example, the following [Call-Context Query](https://github.com/flowr-analysis/flowr/wiki/%5BQuery%5D-Call-Context) finds all calls to `read_csv` that are not overwritten:

```json
[ { "type": "call-context",   "callName": "^read_csv$",   "callTargets": "global",   "kind": "input",   "subkind": "csv-file" } ]
```

_Results (prettified and summarized):_

Query: **call-context** (0 ms)\
&nbsp;&nbsp;&nbsp;╰ **input** (2 hits):\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;╰ **csv-file** (2 hits):\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;╰ _`read_csv('data.csv')`_ (L.6) → _readr::read_csv_\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;╰ _`read_csv('data2.csv')`_ (L.7) → _readr::read_csv_

<details> <summary style="color:gray">Show Detailed Results as Json</summary>

The analysis ran (including parsing and normalization and the query) within the generation environment.

The JSON contains the ids of the nodes in question (see the [Interface](https://github.com/flowr-analysis/flowr/wiki/Interface) wiki page).

```json
{"call-context":{".meta":{},"kinds":{"input":{"subkinds":{"csv-file":[{"id":16,"name":"read_csv","calls":["built-in:readr:read_csv"]},{"id":22,"name":"read_csv","calls":["built-in:readr:read_csv"]}]}}}},".meta":{}}
```

</details>

Every query is explained in detail on its own wiki page, linked from the overviews above.
