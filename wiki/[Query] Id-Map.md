_<span title="an overview of flowR's query API">Generated</span> from '[wiki-query.ts](https://github.com/flowr-analysis/flowr/tree/main/src/documentation/wiki-query.ts "src/documentation/wiki-query.ts")' on 2026-12-08, 15:58:37 UTC (v2.17.21), do not edit directly._
<h2 id="Id-Map Query">Id-Map Query&emsp;<sup>[<a href="https://github.com/flowr-analysis/flowr/wiki/Query-API">overview</a>]</sup></h2>

Returns the id-map of the normalized AST of the given code.\
_This query is requested with the type `id-map`._

This query returns every node of the [normalized AST](https://github.com/flowr-analysis/flowr/wiki/Normalized-AST) by its id, for when you have ids from another query
and want to know what they stand for. Each node carries its `type`, its `lexeme` (the text in the code), its `location`, and its children.
If you only need the locations, the [Location Map Query](https://github.com/flowr-analysis/flowr/wiki/%5BQuery%5D-Location-Map) is much smaller.
		
<h3 id="Options">Options</h3>

The query takes no options besides its `type`.

<h3 id="Result">Result</h3>

The query answers with <a href="https://github.com/flowr-analysis/flowr/tree/main/src/queries/catalog/id-map-query/id-map-query-format.ts#L21"><code>IdMapQueryResult</code></a>, made up of the types below (click one to see its definition):

```mermaid
classDiagram
direction LR
class IdMapQueryResult{
    idMap#58; AstIdMap
}
click IdMapQueryResult href "https://github.com/flowr-analysis/flowr/tree/main/src/queries/catalog/id-map-query/id-map-query-format.ts#L21" ""
class AstIdMap{
    = BiMap#60;NodeId, RNodeWithParent#60;OtherInfo#62;#62;
}
click AstIdMap href "https://github.com/flowr-analysis/flowr/tree/main/src/r-bridge/lang-4.x/ast/model/processing/decorate.ts#L76" ""
class RNodeWithParent{
    = RNode#60;OtherInfo #38; ParentInformation#62;
}
click RNodeWithParent href "https://github.com/flowr-analysis/flowr/tree/main/src/r-bridge/lang-4.x/ast/model/processing/decorate.ts#L74" ""
class RNode{
    = RExpressionList#60;Info#62; | RFunctions#60;Info#62; | ROther#60;Info#62; |...
}
click RNode href "https://github.com/flowr-analysis/flowr/tree/main/src/r-bridge/lang-4.x/ast/model/model.ts#L237" "The #96;RNode#96; type is the union of all possible nodes in the R#45;ast. It should be used whenever you either not care what kind of node you are dealing with or if you want to handle all possible nodes. #60;p#62; All other subtypes (like #60;code#62;RLoopConstructs#60;/code#62; ) listed above can be used to restrict the kind of node. They do not have to be exclusive, some nodes can appear in multiple subtypes."
IdMapQueryResult --> AstIdMap : idMap
AstIdMap --> RNodeWithParent
RNodeWithParent --> RNode
```

<h3 id="Examples">Examples</h3>

<h4 id="Ids_32_of_32_a_32_program">Ids of a program</h4>

The id map links every node id to its node, the ids the other queries refer to. Look for the ids of `x` and `1`.

```r
x <- 1
```

```json
[ { "type": "id-map" } ]
```

(This can be shortened to `@id-map` when used with the REPL command <span title="Description (Repl Command): Query the given R code (use 'help' for more information)">`:query`</span>).

 <details> <summary style="color:gray">Show Results</summary>

Query: **id-map** (11 ms)\
&nbsp;&nbsp;&nbsp;╰ Id List: {0, 1, 2, 3}

<details> <summary style="color:gray">Show Detailed Results as Json</summary>

```json
{"id-map":{".meta":{},"idMap":{"k2v":[[0,{"type":"RSymbol","location":[1,1,1,1],"content":"x","lexeme":"x","info":{"fullRange":[1,1,1,1],"adToks":[],"id":0,"parent":2,"role":"bin-l","index":0,"nest":0}}],[1,{"location":[1,6,1,6],"lexeme":"1","info":{"fullRange":[1,6,1,6],"adToks":[],"id":1,"parent":2,"role":"bin-r","index":1,"nest":0},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}}],[2,{"type":"RBinaryOp","location":[1,3,1,4],"lhs":{"type":"RSymbol","location":[1,1,1,1],"content":"x","lexeme":"x","info":{"fullRange":[1,1,1,1],"adToks":[],"id":0,"parent":2,"role":"bin-l","index":0,"nest":0}},"rhs":{"location":[1,6,1,6],"lexeme":"1","info":{"fullRange":[1,6,1,6],"adToks":[],"id":1,"parent":2,"role":"bin-r","index":1,"nest":0},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,1,1,6],"adToks":[],"id":2,"parent":3,"nest":0,"index":0,"role":"el-c"}}],[3,{"type":"RExpressionList","children":[{"type":"RBinaryOp","location":[1,3,1,4],"lhs":{"type":"RSymbol","location":[1,1,1,1],"content":"x","lexeme":"x","info":{"fullRange":[1,1,1,1],"adToks":[],"id":0,"parent":2,"role":"bin-l","index":0,"nest":0}},"rhs":{"location":[1,6,1,6],"lexeme":"1","info":{"fullRange":[1,6,1,6],"adToks":[],"id":1,"parent":2,"role":"bin-r","index":1,"nest":0},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,1,1,6],"adToks":[],"id":2,"parent":3,"nest":0,"index":0,"role":"el-c"}}],"info":{"adToks":[],"id":3,"nest":0,"role":"root","index":0}}]],"eager":false}},".meta":{}}
```

</details>

</details>

<h4 id="Ids_32_in_32_a_32_function">Ids in a function</h4>

Function definitions and their parameters get ids of their own.

```r
f <- function(a) a
```

```json
[ { "type": "id-map" } ]
```

(This can be shortened to `@id-map` when used with the REPL command <span title="Description (Repl Command): Query the given R code (use 'help' for more information)">`:query`</span>).

 <details> <summary style="color:gray">Show Results</summary>

Query: **id-map** (2 ms)\
&nbsp;&nbsp;&nbsp;╰ Id List: {<span title="[0,1,2,3,4,5,6,7]">0, 1, 2, 3, 4, 5, 6, ... (see JSON)</span>}

<details> <summary style="color:gray">Show Detailed Results as Json</summary>

```json
{"id-map":{".meta":{},"idMap":{"k2v":[[0,{"type":"RSymbol","location":[1,1,1,1],"content":"f","lexeme":"f","info":{"fullRange":[1,1,1,1],"adToks":[],"id":0,"parent":6,"role":"bin-l","index":0,"nest":0}}],[1,{"type":"RSymbol","location":[1,15,1,15],"content":"a","lexeme":"a","info":{"fullRange":[1,15,1,15],"adToks":[],"id":1,"parent":2,"role":"param-n","index":0,"nest":1}}],[2,{"type":"RParameter","location":[1,15,1,15],"special":false,"lexeme":"a","name":{"type":"RSymbol","location":[1,15,1,15],"content":"a","lexeme":"a","info":{"fullRange":[1,15,1,15],"adToks":[],"id":1,"parent":2,"role":"param-n","index":0,"nest":1}},"info":{"fullRange":[1,15,1,15],"adToks":[],"id":2,"parent":5,"nest":1,"index":0,"role":"param"}}],[3,{"type":"RSymbol","location":[1,18,1,18],"content":"a","lexeme":"a","info":{"fullRange":[1,18,1,18],"adToks":[],"id":3,"parent":4,"role":"el-c","index":0,"nest":1}}],[4,{"type":"RExpressionList","location":[1,18,1,18],"info":{"fullRange":[1,18,1,18],"adToks":[],"id":4,"parent":5,"nest":1,"index":1,"role":"fun-b"},"children":[{"type":"RSymbol","location":[1,18,1,18],"content":"a","lexeme":"a","info":{"fullRange":[1,18,1,18],"adToks":[],"id":3,"parent":4,"role":"el-c","index":0,"nest":1}}]}],[5,{"type":"RFunctionDefinition","location":[1,6,1,13],"lexeme":"function","parameters":[{"type":"RParameter","location":[1,15,1,15],"special":false,"lexeme":"a","name":{"type":"RSymbol","location":[1,15,1,15],"content":"a","lexeme":"a","info":{"fullRange":[1,15,1,15],"adToks":[],"id":1,"parent":2,"role":"param-n","index":0,"nest":1}},"info":{"fullRange":[1,15,1,15],"adToks":[],"id":2,"parent":5,"nest":1,"index":0,"role":"param"}}],"body":{"type":"RExpressionList","location":[1,18,1,18],"info":{"fullRange":[1,18,1,18],"adToks":[],"id":4,"parent":5,"nest":1,"index":1,"role":"fun-b"},"children":[{"type":"RSymbol","location":[1,18,1,18],"content":"a","lexeme":"a","info":{"fullRange":[1,18,1,18],"adToks":[],"id":3,"parent":4,"role":"el-c","index":0,"nest":1}}]},"info":{"fullRange":[1,6,1,18],"adToks":[],"id":5,"parent":6,"nest":1,"index":1,"role":"bin-r"}}],[6,{"type":"RBinaryOp","location":[1,3,1,4],"lhs":{"type":"RSymbol","location":[1,1,1,1],"content":"f","lexeme":"f","info":{"fullRange":[1,1,1,1],"adToks":[],"id":0,"parent":6,"role":"bin-l","index":0,"nest":0}},"rhs":{"type":"RFunctionDefinition","location":[1,6,1,13],"lexeme":"function","parameters":[{"type":"RParameter","location":[1,15,1,15],"special":false,"lexeme":"a","name":{"type":"RSymbol","location":[1,15,1,15],"content":"a","lexeme":"a","info":{"fullRange":[1,15,1,15],"adToks":[],"id":1,"parent":2,"role":"param-n","index":0,"nest":1}},"info":{"fullRange":[1,15,1,15],"adToks":[],"id":2,"parent":5,"nest":1,"index":0,"role":"param"}}],"body":{"type":"RExpressionList","location":[1,18,1,18],"info":{"fullRange":[1,18,1,18],"adToks":[],"id":4,"parent":5,"nest":1,"index":1,"role":"fun-b"},"children":[{"type":"RSymbol","location":[1,18,1,18],"content":"a","lexeme":"a","info":{"fullRange":[1,18,1,18],"adToks":[],"id":3,"parent":4,"role":"el-c","index":0,"nest":1}}]},"info":{"fullRange":[1,6,1,18],"adToks":[],"id":5,"parent":6,"nest":1,"index":1,"role":"bin-r"}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,1,1,18],"adToks":[],"id":6,"parent":7,"nest":0,"index":0,"role":"el-c"}}],[7,{"type":"RExpressionList","children":[{"type":"RBinaryOp","location":[1,3,1,4],"lhs":{"type":"RSymbol","location":[1,1,1,1],"content":"f","lexeme":"f","info":{"fullRange":[1,1,1,1],"adToks":[],"id":0,"parent":6,"role":"bin-l","index":0,"nest":0}},"rhs":{"type":"RFunctionDefinition","location":[1,6,1,13],"lexeme":"function","parameters":[{"type":"RParameter","location":[1,15,1,15],"special":false,"lexeme":"a","name":{"type":"RSymbol","location":[1,15,1,15],"content":"a","lexeme":"a","info":{"fullRange":[1,15,1,15],"adToks":[],"id":1,"parent":2,"role":"param-n","index":0,"nest":1}},"info":{"fullRange":[1,15,1,15],"adToks":[],"id":2,"parent":5,"nest":1,"index":0,"role":"param"}}],"body":{"type":"RExpressionList","location":[1,18,1,18],"info":{"fullRange":[1,18,1,18],"adToks":[],"id":4,"parent":5,"nest":1,"index":1,"role":"fun-b"},"children":[{"type":"RSymbol","location":[1,18,1,18],"content":"a","lexeme":"a","info":{"fullRange":[1,18,1,18],"adToks":[],"id":3,"parent":4,"role":"el-c","index":0,"nest":1}}]},"info":{"fullRange":[1,6,1,18],"adToks":[],"id":5,"parent":6,"nest":1,"index":1,"role":"bin-r"}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,1,1,18],"adToks":[],"id":6,"parent":7,"nest":0,"index":0,"role":"el-c"}}],"info":{"adToks":[],"id":7,"nest":0,"role":"root","index":0}}]],"eager":false}},".meta":{}}
```

</details>

</details>

<details>

<summary style="color:gray">Implementation Details</summary>

The Id-Map Query is executed by <a href="https://github.com/flowr-analysis/flowr/tree/main/src/queries/catalog/id-map-query/id-map-query-format.ts#L9"><code><span title="Executes the given ID map queries using the provided analyzer.">executeIdMapQuery</span></code></a>.

</details>