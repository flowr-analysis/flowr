_<span title="an overview of flowR's query API">Generated</span> from '[wiki-query.ts](https://github.com/flowr-analysis/flowr/tree/main/src/documentation/wiki-query.ts "src/documentation/wiki-query.ts")' on 2026-12-24, 12:37:59 UTC (v2.17.23), do not edit directly._
<h2 id="Normalized AST Query">Normalized AST Query&emsp;<sup>[<a href="https://github.com/flowr-analysis/flowr/wiki/Query-API">overview</a>]</sup></h2>

Returns the normalized AST of the given code.\
_This query is requested with the type `normalized-ast`._

This query returns the [normalized AST](https://github.com/flowr-analysis/flowr/wiki/Normalized-AST) of the code, flowR's syntax tree in which every node carries
a unique `id` (the ids all other queries report) and its location. Use it to work on the syntax yourself.
`normalized.ast` is the root of the tree.

`normalized.idMap` holds every node by its id, for when you have ids from another query and want to know what they stand for.
Each node carries its `type`, its `lexeme` (the text in the code), its `location`, and its children.
If you only need the locations, the [Location Map Query](https://github.com/flowr-analysis/flowr/wiki/%5BQuery%5D-Location-Map) is much smaller.
		
<h3 id="Options">Options</h3>

The query takes no options besides its `type`.

<h3 id="Aliases">Aliases</h3>

The following query types are no queries of their own. Each runs this query with the settings shown and reports only the part they ask for:

| Alias | Only another name for |
|---|---|
| `id-map` | [Normalized AST Query](https://github.com/flowr-analysis/flowr/wiki/%5BQuery%5D-Normalized-AST): `{"type":"normalized-ast"}`, only its `idMap` |

<h3 id="Result">Result</h3>

The query answers with <a href="https://github.com/flowr-analysis/flowr/tree/main/src/queries/catalog/normalized-ast-query/normalized-ast-query-format.ts#L22"><code>NormalizedAstQueryResult</code></a>, made up of the types below (click one to see its definition):

```mermaid
classDiagram
direction LR
class NormalizedAstQueryResult{
    normalized#58; NormalizedAst
}
click NormalizedAstQueryResult href "https://github.com/flowr-analysis/flowr/tree/main/src/queries/catalog/normalized-ast-query/normalized-ast-query-format.ts#L22" ""
class NormalizedAst{
    idMap#58; AstIdMap#60;OtherInfo#62;
    ast#58; Node
    hasError?#58; boolean
}
click NormalizedAst href "https://github.com/flowr-analysis/flowr/tree/main/src/r-bridge/lang-4.x/ast/model/processing/decorate.ts#L80" "Contains the normalized AST as a doubly linked tree and a map from ids to nodes so that parent links can be chased easily."
class AstIdMap{
    = BiMap#60;NodeId, RNodeWithParent#60;OtherInfo#62;#62;
}
click AstIdMap href "https://github.com/flowr-analysis/flowr/tree/main/src/r-bridge/lang-4.x/ast/model/processing/decorate.ts#L76" ""
class Node{
    = RNode#60;ParentInformation#62;
}
click Node href "https://github.com/flowr-analysis/flowr/tree/main/src/clones/clone-ast.ts#L19" ""
NormalizedAstQueryResult --> NormalizedAst : normalized
NormalizedAst --> AstIdMap : idMap
NormalizedAst --> Node : ast
```

<h3 id="Examples">Examples</h3>

<h4 id="A_32_function_32_definition">A function definition</h4>

The normalized AST is the tree every other query builds on. Look for the parameter and the body of the function.

```r
f <- function(x) x
```

```json
[ { "type": "normalized-ast" } ]
```

(This can be shortened to `@normalized-ast` when used with the REPL command <span title="Description (Repl Command): Query the given R code (use 'help' for more information)">`:query`</span>).

 <details> <summary style="color:gray">Show Results</summary>

Query: **normalized-ast** (12 ms)\
&nbsp;&nbsp;&nbsp;╰ [Normalized AST](https://mermaid.live/view#base64:eyJjb2RlIjoiZmxvd2NoYXJ0IFREXG4gICAgbjcoW1wiUkV4cHJlc3Npb25MaXN0ICg3KVxuIFwiXSlcbiAgICBuNihbXCJSQmluYXJ5T3AgKDYpXG4jNjA7IzQ1O1wiXSlcbiAgICBuNyAtLT58XCJlbC1jLTBcInwgbjZcbiAgICBuMChbXCJSU3ltYm9sICgwKVxuZlwiXSlcbiAgICBuNiAtLT58XCJiaW4tbFwifCBuMFxuICAgIG41KFtcIlJGdW5jdGlvbkRlZmluaXRpb24gKDUpXG5mdW5jdGlvblwiXSlcbiAgICBuNiAtLT58XCJiaW4tclwifCBuNVxuICAgIG4yKFtcIlJQYXJhbWV0ZXIgKDIpXG54XCJdKVxuICAgIG41IC0tPnxcInBhcmFtLTBcInwgbjJcbiAgICBuMShbXCJSU3ltYm9sICgxKVxueFwiXSlcbiAgICBuMiAtLT58XCJwYXJhbS1uXCJ8IG4xXG4gICAgbjQoW1wiUkV4cHJlc3Npb25MaXN0ICg0KVxuIFwiXSlcbiAgICBuNSAtLT58XCJmdW4tYlwifCBuNFxuICAgIG4zKFtcIlJTeW1ib2wgKDMpXG54XCJdKVxuICAgIG40IC0tPnxcImVsLWMtMFwifCBuM1xuIiwibWVybWFpZCI6IntcImF1dG9TeW5jXCI6dHJ1ZX0ifQ==)

<details> <summary style="color:gray">Show Detailed Results as Json</summary>

_As the code is pretty long, we inhibit pretty printing and syntax highlighting (JSON, hiding built-in):_

```text
{"normalized-ast":{".meta":{},"normalized":{"ast":{"type":"RProject","files":[{"root":{"type":"RExpressionList","children":[{"type":"RBinaryOp","location":[1,3,1,4],"lhs":{"type":"RSymbol","location":[1,1,1,1],"content":"f","lexeme":"f","info":{"fullRange":[1,1,1,1],"adToks":[],"id":0,"parent":6,"role":"bin-l","index":0,"nest":0}},"rhs":{"type":"RFunctionDefinition","location":[1,6,1,13],"lexeme":"function","parameters":[{"type":"RParameter","location":[1,15,1,15],"special":false,"lexeme":"x","name":{"type":"RSymbol","location":[1,15,1,15],"content":"x","lexeme":"x","info":{"fullRange":[1,15,1,15],"adToks":[],"id":1,"parent":2,"role":"param-n","index":0,"nest":1}},"info":{"fullRange":[1,15,1,15],"adToks":[],"id":2,"parent":5,"nest":1,"index":0,"role":"param"}}],"body":{"type":"RExpressionList","location":[1,18,1,18],"info":{"fullRange":[1,18,1,18],"adToks":[],"id":4,"parent":5,"nest":1,"index":1,"role":"fun-b"},"children":[{"type":"RSymbol","location":[1,18,1,18],"content":"x","lexeme":"x","info":{"fullRange":[1,18,1,18],"adToks":[],"id":3,"parent":4,"role":"el-c","index":0,"nest":1}}]},"info":{"fullRange":[1,6,1,18],"adToks":[],"id":5,"parent":6,"nest":1,"index":1,"role":"bin-r"}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,1,1,18],"adToks":[],"id":6,"parent":7,"nest":0,"index":0,"role":"el-c"}}],"info":{"adToks":[],"id":7,"nest":0,"role":"root","index":0}}}],"info":{"id":8}},"idMap":{"k2v":[[0,{"type":"RSymbol","location":[1,1,1,1],"content":"f","lexeme":"f","info":{"fullRange":[1,1,1,1],"adToks":[],"id":0,"parent":6,"role":"bin-l","index":0,"nest":0}}],[1,{"type":"RSymbol","location":[1,15,1,15],"content":"x","lexeme":"x","info":{"fullRange":[1,15,1,15],"adToks":[],"id":1,"parent":2,"role":"param-n","index":0,"nest":1}}],[2,{"type":"RParameter","location":[1,15,1,15],"special":false,"lexeme":"x","name":{"type":"RSymbol","location":[1,15,1,15],"content":"x","lexeme":"x","info":{"fullRange":[1,15,1,15],"adToks":[],"id":1,"parent":2,"role":"param-n","index":0,"nest":1}},"info":{"fullRange":[1,15,1,15],"adToks":[],"id":2,"parent":5,"nest":1,"index":0,"role":"param"}}],[3,{"type":"RSymbol","location":[1,18,1,18],"content":"x","lexeme":"x","info":{"fullRange":[1,18,1,18],"adToks":[],"id":3,"parent":4,"role":"el-c","index":0,"nest":1}}],[4,{"type":"RExpressionList","location":[1,18,1,18],"info":{"fullRange":[1,18,1,18],"adToks":[],"id":4,"parent":5,"nest":1,"index":1,"role":"fun-b"},"children":[{"type":"RSymbol","location":[1,18,1,18],"content":"x","lexeme":"x","info":{"fullRange":[1,18,1,18],"adToks":[],"id":3,"parent":4,"role":"el-c","index":0,"nest":1}}]}],[5,{"type":"RFunctionDefinition","location":[1,6,1,13],"lexeme":"function","parameters":[{"type":"RParameter","location":[1,15,1,15],"special":false,"lexeme":"x","name":{"type":"RSymbol","location":[1,15,1,15],"content":"x","lexeme":"x","info":{"fullRange":[1,15,1,15],"adToks":[],"id":1,"parent":2,"role":"param-n","index":0,"nest":1}},"info":{"fullRange":[1,15,1,15],"adToks":[],"id":2,"parent":5,"nest":1,"index":0,"role":"param"}}],"body":{"type":"RExpressionList","location":[1,18,1,18],"info":{"fullRange":[1,18,1,18],"adToks":[],"id":4,"parent":5,"nest":1,"index":1,"role":"fun-b"},"children":[{"type":"RSymbol","location":[1,18,1,18],"content":"x","lexeme":"x","info":{"fullRange":[1,18,1,18],"adToks":[],"id":3,"parent":4,"role":"el-c","index":0,"nest":1}}]},"info":{"fullRange":[1,6,1,18],"adToks":[],"id":5,"parent":6,"nest":1,"index":1,"role":"bin-r"}}],[6,{"type":"RBinaryOp","location":[1,3,1,4],"lhs":{"type":"RSymbol","location":[1,1,1,1],"content":"f","lexeme":"f","info":{"fullRange":[1,1,1,1],"adToks":[],"id":0,"parent":6,"role":"bin-l","index":0,"nest":0}},"rhs":{"type":"RFunctionDefinition","location":[1,6,1,13],"lexeme":"function","parameters":[{"type":"RParameter","location":[1,15,1,15],"special":false,"lexeme":"x","name":{"type":"RSymbol","location":[1,15,1,15],"content":"x","lexeme":"x","info":{"fullRange":[1,15,1,15],"adToks":[],"id":1,"parent":2,"role":"param-n","index":0,"nest":1}},"info":{"fullRange":[1,15,1,15],"adToks":[],"id":2,"parent":5,"nest":1,"index":0,"role":"param"}}],"body":{"type":"RExpressionList","location":[1,18,1,18],"info":{"fullRange":[1,18,1,18],"adToks":[],"id":4,"parent":5,"nest":1,"index":1,"role":"fun-b"},"children":[{"type":"RSymbol","location":[1,18,1,18],"content":"x","lexeme":"x","info":{"fullRange":[1,18,1,18],"adToks":[],"id":3,"parent":4,"role":"el-c","index":0,"nest":1}}]},"info":{"fullRange":[1,6,1,18],"adToks":[],"id":5,"parent":6,"nest":1,"index":1,"role":"bin-r"}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,1,1,18],"adToks":[],"id":6,"parent":7,"nest":0,"index":0,"role":"el-c"}}],[7,{"type":"RExpressionList","children":[{"type":"RBinaryOp","location":[1,3,1,4],"lhs":{"type":"RSymbol","location":[1,1,1,1],"content":"f","lexeme":"f","info":{"fullRange":[1,1,1,1],"adToks":[],"id":0,"parent":6,"role":"bin-l","index":0,"nest":0}},"rhs":{"type":"RFunctionDefinition","location":[1,6,1,13],"lexeme":"function","parameters":[{"type":"RParameter","location":[1,15,1,15],"special":false,"lexeme":"x","name":{"type":"RSymbol","location":[1,15,1,15],"content":"x","lexeme":"x","info":{"fullRange":[1,15,1,15],"adToks":[],"id":1,"parent":2,"role":"param-n","index":0,"nest":1}},"info":{"fullRange":[1,15,1,15],"adToks":[],"id":2,"parent":5,"nest":1,"index":0,"role":"param"}}],"body":{"type":"RExpressionList","location":[1,18,1,18],"info":{"fullRange":[1,18,1,18],"adToks":[],"id":4,"parent":5,"nest":1,"index":1,"role":"fun-b"},"children":[{"type":"RSymbol","location":[1,18,1,18],"content":"x","lexeme":"x","info":{"fullRange":[1,18,1,18],"adToks":[],"id":3,"parent":4,"role":"el-c","index":0,"nest":1}}]},"info":{"fullRange":[1,6,1,18],"adToks":[],"id":5,"parent":6,"nest":1,"index":1,"role":"bin-r"}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,1,1,18],"adToks":[],"id":6,"parent":7,"nest":0,"index":0,"role":"el-c"}}],"info":{"adToks":[],"id":7,"nest":0,"role":"root","index":0}}]],"eager":false},".meta":{}}},".meta":{}}
```

</details>

</details>

<h4 id="A_32_loop_32_as_32_a_32_node">A loop as a node</h4>

Loops get nodes of their own with their parts, so one can match on the shape of a program.

```r
for(i in 1:3) print(i)
```

```json
[ { "type": "normalized-ast" } ]
```

(This can be shortened to `@normalized-ast` when used with the REPL command <span title="Description (Repl Command): Query the given R code (use 'help' for more information)">`:query`</span>).

 <details> <summary style="color:gray">Show Results</summary>

Query: **normalized-ast** (49 ms)\
&nbsp;&nbsp;&nbsp;╰ [Normalized AST](https://mermaid.live/view#base64:eyJjb2RlIjoiZmxvd2NoYXJ0IFREXG4gICAgbjEwKFtcIlJFeHByZXNzaW9uTGlzdCAoMTApXG4gXCJdKVxuICAgIG45KFtcIlJGb3JMb29wICg5KVxuZm9yXCJdKVxuICAgIG4xMCAtLT58XCJlbC1jLTBcInwgbjlcbiAgICBuMChbXCJSU3ltYm9sICgwKVxuaVwiXSlcbiAgICBuOSAtLT58XCJmb3ItdmFyXCJ8IG4wXG4gICAgbjMoW1wiUkJpbmFyeU9wICgzKVxuIzU4O1wiXSlcbiAgICBuOSAtLT58XCJmb3ItdmVjXCJ8IG4zXG4gICAgbjEoW1wiUk51bWJlciAoMSlcbjFcIl0pXG4gICAgbjMgLS0+fFwiYmluLWxcInwgbjFcbiAgICBuMihbXCJSTnVtYmVyICgyKVxuM1wiXSlcbiAgICBuMyAtLT58XCJiaW4tclwifCBuMlxuICAgIG44KFtcIlJFeHByZXNzaW9uTGlzdCAoOClcbiBcIl0pXG4gICAgbjkgLS0+fFwiZm9yLWJcInwgbjhcbiAgICBuNyhbXCJSRnVuY3Rpb25DYWxsICg3KVxucHJpbnRcIl0pXG4gICAgbjggLS0+fFwiZWwtYy0wXCJ8IG43XG4gICAgbjQoW1wiUlN5bWJvbCAoNClcbnByaW50XCJdKVxuICAgIG43IC0tPnxcImNhbGwtbmFtZVwifCBuNFxuICAgIG42KFtcIlJBcmd1bWVudCAoNilcbmlcIl0pXG4gICAgbjcgLS0+fFwiY2FsbC1hcmctMVwifCBuNlxuICAgIG41KFtcIlJTeW1ib2wgKDUpXG5pXCJdKVxuICAgIG42IC0tPnxcImFyZy12XCJ8IG41XG4iLCJtZXJtYWlkIjoie1wiYXV0b1N5bmNcIjp0cnVlfSJ9)

<details> <summary style="color:gray">Show Detailed Results as Json</summary>

_As the code is pretty long, we inhibit pretty printing and syntax highlighting (JSON, hiding built-in):_

```text
{"normalized-ast":{".meta":{},"normalized":{"ast":{"type":"RProject","files":[{"root":{"type":"RExpressionList","children":[{"type":"RForLoop","variable":{"type":"RSymbol","location":[1,5,1,5],"content":"i","lexeme":"i","info":{"adToks":[],"id":0,"parent":9,"role":"for-var","index":0,"nest":1}},"vector":{"type":"RBinaryOp","location":[1,11,1,11],"lhs":{"location":[1,10,1,10],"lexeme":"1","info":{"fullRange":[1,10,1,10],"adToks":[],"id":1,"parent":3,"role":"bin-l","index":0,"nest":1},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"rhs":{"location":[1,12,1,12],"lexeme":"3","info":{"fullRange":[1,12,1,12],"adToks":[],"id":2,"parent":3,"role":"bin-r","index":1,"nest":1},"type":"RNumber","content":{"num":3,"complexNumber":false,"markedAsInt":false}},"operator":":","lexeme":":","info":{"fullRange":[1,10,1,12],"adToks":[],"id":3,"parent":9,"nest":1,"index":1,"role":"for-vec"}},"body":{"type":"RExpressionList","location":[1,15,1,19],"info":{"fullRange":[1,15,1,22],"adToks":[],"id":8,"parent":9,"nest":1,"index":2,"role":"for-b"},"children":[{"type":"RFunctionCall","named":true,"location":[1,15,1,19],"lexeme":"print","functionName":{"type":"RSymbol","location":[1,15,1,19],"content":"print","lexeme":"print","info":{"fullRange":[1,15,1,22],"adToks":[],"id":4,"parent":7,"role":"call-name","index":0,"nest":1}},"arguments":[{"type":"RArgument","location":[1,21,1,21],"lexeme":"i","value":{"type":"RSymbol","location":[1,21,1,21],"content":"i","lexeme":"i","info":{"fullRange":[1,21,1,21],"adToks":[],"id":5,"parent":6,"role":"arg-v","index":0,"nest":1}},"info":{"fullRange":[1,21,1,21],"adToks":[],"id":6,"parent":7,"nest":1,"index":1,"role":"call-arg"}}],"info":{"fullRange":[1,15,1,22],"adToks":[],"id":7,"parent":8,"nest":1,"index":0,"role":"el-c"}}]},"lexeme":"for","info":{"fullRange":[1,1,1,22],"adToks":[],"id":9,"parent":10,"nest":1,"index":0,"role":"el-c"},"location":[1,1,1,3]}],"info":{"adToks":[],"id":10,"nest":0,"role":"root","index":0}}}],"info":{"id":11}},"idMap":{"k2v":[[0,{"type":"RSymbol","location":[1,5,1,5],"content":"i","lexeme":"i","info":{"adToks":[],"id":0,"parent":9,"role":"for-var","index":0,"nest":1}}],[1,{"location":[1,10,1,10],"lexeme":"1","info":{"fullRange":[1,10,1,10],"adToks":[],"id":1,"parent":3,"role":"bin-l","index":0,"nest":1},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}}],[2,{"location":[1,12,1,12],"lexeme":"3","info":{"fullRange":[1,12,1,12],"adToks":[],"id":2,"parent":3,"role":"bin-r","index":1,"nest":1},"type":"RNumber","content":{"num":3,"complexNumber":false,"markedAsInt":false}}],[3,{"type":"RBinaryOp","location":[1,11,1,11],"lhs":{"location":[1,10,1,10],"lexeme":"1","info":{"fullRange":[1,10,1,10],"adToks":[],"id":1,"parent":3,"role":"bin-l","index":0,"nest":1},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"rhs":{"location":[1,12,1,12],"lexeme":"3","info":{"fullRange":[1,12,1,12],"adToks":[],"id":2,"parent":3,"role":"bin-r","index":1,"nest":1},"type":"RNumber","content":{"num":3,"complexNumber":false,"markedAsInt":false}},"operator":":","lexeme":":","info":{"fullRange":[1,10,1,12],"adToks":[],"id":3,"parent":9,"nest":1,"index":1,"role":"for-vec"}}],[4,{"type":"RSymbol","location":[1,15,1,19],"content":"print","lexeme":"print","info":{"fullRange":[1,15,1,22],"adToks":[],"id":4,"parent":7,"role":"call-name","index":0,"nest":1}}],[5,{"type":"RSymbol","location":[1,21,1,21],"content":"i","lexeme":"i","info":{"fullRange":[1,21,1,21],"adToks":[],"id":5,"parent":6,"role":"arg-v","index":0,"nest":1}}],[6,{"type":"RArgument","location":[1,21,1,21],"lexeme":"i","value":{"type":"RSymbol","location":[1,21,1,21],"content":"i","lexeme":"i","info":{"fullRange":[1,21,1,21],"adToks":[],"id":5,"parent":6,"role":"arg-v","index":0,"nest":1}},"info":{"fullRange":[1,21,1,21],"adToks":[],"id":6,"parent":7,"nest":1,"index":1,"role":"call-arg"}}],[7,{"type":"RFunctionCall","named":true,"location":[1,15,1,19],"lexeme":"print","functionName":{"type":"RSymbol","location":[1,15,1,19],"content":"print","lexeme":"print","info":{"fullRange":[1,15,1,22],"adToks":[],"id":4,"parent":7,"role":"call-name","index":0,"nest":1}},"arguments":[{"type":"RArgument","location":[1,21,1,21],"lexeme":"i","value":{"type":"RSymbol","location":[1,21,1,21],"content":"i","lexeme":"i","info":{"fullRange":[1,21,1,21],"adToks":[],"id":5,"parent":6,"role":"arg-v","index":0,"nest":1}},"info":{"fullRange":[1,21,1,21],"adToks":[],"id":6,"parent":7,"nest":1,"index":1,"role":"call-arg"}}],"info":{"fullRange":[1,15,1,22],"adToks":[],"id":7,"parent":8,"nest":1,"index":0,"role":"el-c"}}],[8,{"type":"RExpressionList","location":[1,15,1,19],"info":{"fullRange":[1,15,1,22],"adToks":[],"id":8,"parent":9,"nest":1,"index":2,"role":"for-b"},"children":[{"type":"RFunctionCall","named":true,"location":[1,15,1,19],"lexeme":"print","functionName":{"type":"RSymbol","location":[1,15,1,19],"content":"print","lexeme":"print","info":{"fullRange":[1,15,1,22],"adToks":[],"id":4,"parent":7,"role":"call-name","index":0,"nest":1}},"arguments":[{"type":"RArgument","location":[1,21,1,21],"lexeme":"i","value":{"type":"RSymbol","location":[1,21,1,21],"content":"i","lexeme":"i","info":{"fullRange":[1,21,1,21],"adToks":[],"id":5,"parent":6,"role":"arg-v","index":0,"nest":1}},"info":{"fullRange":[1,21,1,21],"adToks":[],"id":6,"parent":7,"nest":1,"index":1,"role":"call-arg"}}],"info":{"fullRange":[1,15,1,22],"adToks":[],"id":7,"parent":8,"nest":1,"index":0,"role":"el-c"}}]}],[9,{"type":"RForLoop","variable":{"type":"RSymbol","location":[1,5,1,5],"content":"i","lexeme":"i","info":{"adToks":[],"id":0,"parent":9,"role":"for-var","index":0,"nest":1}},"vector":{"type":"RBinaryOp","location":[1,11,1,11],"lhs":{"location":[1,10,1,10],"lexeme":"1","info":{"fullRange":[1,10,1,10],"adToks":[],"id":1,"parent":3,"role":"bin-l","index":0,"nest":1},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"rhs":{"location":[1,12,1,12],"lexeme":"3","info":{"fullRange":[1,12,1,12],"adToks":[],"id":2,"parent":3,"role":"bin-r","index":1,"nest":1},"type":"RNumber","content":{"num":3,"complexNumber":false,"markedAsInt":false}},"operator":":","lexeme":":","info":{"fullRange":[1,10,1,12],"adToks":[],"id":3,"parent":9,"nest":1,"index":1,"role":"for-vec"}},"body":{"type":"RExpressionList","location":[1,15,1,19],"info":{"fullRange":[1,15,1,22],"adToks":[],"id":8,"parent":9,"nest":1,"index":2,"role":"for-b"},"children":[{"type":"RFunctionCall","named":true,"location":[1,15,1,19],"lexeme":"print","functionName":{"type":"RSymbol","location":[1,15,1,19],"content":"print","lexeme":"print","info":{"fullRange":[1,15,1,22],"adToks":[],"id":4,"parent":7,"role":"call-name","index":0,"nest":1}},"arguments":[{"type":"RArgument","location":[1,21,1,21],"lexeme":"i","value":{"type":"RSymbol","location":[1,21,1,21],"content":"i","lexeme":"i","info":{"fullRange":[1,21,1,21],"adToks":[],"id":5,"parent":6,"role":"arg-v","index":0,"nest":1}},"info":{"fullRange":[1,21,1,21],"adToks":[],"id":6,"parent":7,"nest":1,"index":1,"role":"call-arg"}}],"info":{"fullRange":[1,15,1,22],"adToks":[],"id":7,"parent":8,"nest":1,"index":0,"role":"el-c"}}]},"lexeme":"for","info":{"fullRange":[1,1,1,22],"adToks":[],"id":9,"parent":10,"nest":1,"index":0,"role":"el-c"},"location":[1,1,1,3]}],[10,{"type":"RExpressionList","children":[{"type":"RForLoop","variable":{"type":"RSymbol","location":[1,5,1,5],"content":"i","lexeme":"i","info":{"adToks":[],"id":0,"parent":9,"role":"for-var","index":0,"nest":1}},"vector":{"type":"RBinaryOp","location":[1,11,1,11],"lhs":{"location":[1,10,1,10],"lexeme":"1","info":{"fullRange":[1,10,1,10],"adToks":[],"id":1,"parent":3,"role":"bin-l","index":0,"nest":1},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"rhs":{"location":[1,12,1,12],"lexeme":"3","info":{"fullRange":[1,12,1,12],"adToks":[],"id":2,"parent":3,"role":"bin-r","index":1,"nest":1},"type":"RNumber","content":{"num":3,"complexNumber":false,"markedAsInt":false}},"operator":":","lexeme":":","info":{"fullRange":[1,10,1,12],"adToks":[],"id":3,"parent":9,"nest":1,"index":1,"role":"for-vec"}},"body":{"type":"RExpressionList","location":[1,15,1,19],"info":{"fullRange":[1,15,1,22],"adToks":[],"id":8,"parent":9,"nest":1,"index":2,"role":"for-b"},"children":[{"type":"RFunctionCall","named":true,"location":[1,15,1,19],"lexeme":"print","functionName":{"type":"RSymbol","location":[1,15,1,19],"content":"print","lexeme":"print","info":{"fullRange":[1,15,1,22],"adToks":[],"id":4,"parent":7,"role":"call-name","index":0,"nest":1}},"arguments":[{"type":"RArgument","location":[1,21,1,21],"lexeme":"i","value":{"type":"RSymbol","location":[1,21,1,21],"content":"i","lexeme":"i","info":{"fullRange":[1,21,1,21],"adToks":[],"id":5,"parent":6,"role":"arg-v","index":0,"nest":1}},"info":{"fullRange":[1,21,1,21],"adToks":[],"id":6,"parent":7,"nest":1,"index":1,"role":"call-arg"}}],"info":{"fullRange":[1,15,1,22],"adToks":[],"id":7,"parent":8,"nest":1,"index":0,"role":"el-c"}}]},"lexeme":"for","info":{"fullRange":[1,1,1,22],"adToks":[],"id":9,"parent":10,"nest":1,"index":0,"role":"el-c"},"location":[1,1,1,3]}],"info":{"adToks":[],"id":10,"nest":0,"role":"root","index":0}}]],"eager":false},".meta":{}}},".meta":{}}
```

</details>

</details>

<details>

<summary style="color:gray">Implementation Details</summary>

The Normalized AST Query is executed by <a href="https://github.com/flowr-analysis/flowr/tree/main/src/queries/catalog/normalized-ast-query/normalized-ast-query-format.ts#L10"><code><span title="Executes the normalized-AST query.">executeNormalizedAstQuery</span></code></a>.

</details>