import { showSearch } from './doc-util/doc-search';
import { FlowrSearchBuilder, FlowrSearchGenerator, Q } from '../search/flowr-search-builder';
import { RType } from '../r-bridge/lang-4.x/ast/model/type';
import { VertexType } from '../dataflow/graph/vertex';
import type { FlowrSearchGeneratorNode } from '../search/search-executor/search-generators';
import { FlowrFilter } from '../search/flowr-search-filters';
import { Enrichment } from '../search/search-executor/search-enrichers';
import { runSearch } from '../search/flowr-search-executor';
import { type DocMakerArgs, DocMaker } from './wiki-mk/doc-maker';
import { FlowrSearchElements } from '../search/flowr-search';
import { compareByCodeUnit } from '../util/text/strings';

/** https://github.com/flowr-analysis/flowr/wiki/Search-API */
export class WikiSearch extends DocMaker<'wiki/Search API.md'> {
	constructor() {
		super('wiki/Search API.md', module.filename, 'search API');
	}

	public async text({ ctx, shell }: DocMakerArgs): Promise<string> {
		return `
This page briefly summarizes flowR's search API which provides a set of functions to search for nodes in the ${ctx.linkPage('wiki/Dataflow Graph', 'Dataflow Graph')} and the
${ctx.linkPage('wiki/Normalized AST', 'Normalized AST')} of a given R code (the search will always consider both, with respect to your search query).
Please see the ${ctx.linkPage('wiki/Interface', 'Interface')} wiki page for more information on how to access this API.
Within code, you can execute a search using the ${ctx.link(runSearch)} function.

For an initial motivation, let's have a look at the following example:

${await showSearch(shell, 'x <- x * x', Q.var('x'))}

This returns all references to the variable \`x\` in the code.
However, the search API is not limited to simple variable references and can do much more.

For example, let's have every definition of \`x\` in the code but the first one:

${await showSearch(shell, 'x <- x * x\nprint(x)\nx <- y <- 3\nprint(x)\nx <- 2', Q.var('x').filter(VertexType.VariableDefinition).skip(1))}

In summary, every search has two parts. It is initialized with a _generator_ (such as \`Q.var('x')\`)
and can be further refined with _transformers_ or _modifiers_.
Such queries can be constructed starting from the ${ctx.link('Q')} object (backed by ${ctx.link('FlowrSearchGenerator')}) and
are fully serializable so you can use them when communicating with the ${ctx.linkPage('wiki/Query API', 'Query API')}.
The one exception are regular expressions in the arguments of a filter, which report an error instead of selecting something else.

## Composing Filters and Enrichments

A filter is a vertex type, a node type, or one of the named filters below.
Combine them with ${ctx.link('FlowrFilterCombinator')} (\`F.and\`, \`F.or\`, \`F.xor\`, and \`F.not\`).

For example, these are all calls of \`stop\` that are part of a function:

${await showSearch(shell, 'if(u) stop("a")\nf <- function(x) stop(x)',
	Q.filter({ name: FlowrFilter.Calls, args: { names: ['stop'] } })
		.filter({ name: FlowrFilter.Within, args: { type: RType.FunctionDefinition } }))}

An enrichment attaches further information to all elements at once.
\`.with\` keeps the elements, \`.to\` continues with the nodes the enrichment found.
This continues with the functions that are called:

${await showSearch(shell, 'f <- function(x) x\nf(2)', Q.filter(VertexType.FunctionCall).to(Enrichment.CallTargets))}

## File Path Filtering

Many convenience functions and the \`get\` generator support filtering by file path using the \`filePathRegex\` parameter.
This is useful when you want to search for nodes only in specific files.
Additionally, inline code (code without a file path) is treated as having an empty path \`""\` for regex matching purposes.

The ${ctx.link(FlowrSearchGenerator)} provides several convenience functions for searching variables with file path filtering.
${ctx.linkO(FlowrSearchGenerator, 'var')} and other functions like ${ctx.linkO(FlowrSearchGenerator, 'get')}
also allow you to pass in a regex to only match files that fit your specified pattern! 


We offer the following generators:

${
	Object.keys(Q).filter(n => n !== 'name').sort(compareByCodeUnit).map(
		key => `- ${ctx.linkO(FlowrSearchGenerator, key as never)}\\\n${ctx.docO(FlowrSearchGenerator, key as never)}`
	).join('\n')
}

Likewise, we have a palette of _transformers_ and _modifiers_:

${
	/* let's iterate over all methods of FlowrSearchBuilder */
	Object.getOwnPropertyNames(Object.getPrototypeOf(new FlowrSearchBuilder(undefined as unknown as FlowrSearchGeneratorNode)))
		.filter(n => n !== 'constructor' && n !== 'name').sort().map(
			key => `- ${ctx.linkM(FlowrSearchBuilder, key as never)}\\\n${ctx.docM(FlowrSearchBuilder, key as never)}`
		).join('\n')
}

Every search (and consequently the search pipeline) works with an array of ${ctx.link('FlowrSearchElement')} (neatly wrapped in ${ctx.link(FlowrSearchElements)}).
Hence, even operations such as \`.first\` or \`.last\` return an array of elements (albeit with a single or no element).
The search API does its best to stay typesafe wrt. to the return type and the transformers in use. 
In addition, it offers optimizer passes to optimize the search pipeline before execution.
A search never has to know of them, they do not change what it finds,
and the config options \`optimize.simplifySearches\` and \`optimize.filterEarly\` turn them off.
They are executed with \`.build\` which may happen automatically, whenever you want to run a search using ${ctx.link(runSearch)}.
`;
	}
}
