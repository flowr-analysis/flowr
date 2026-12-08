_<span title="an overview of flowR's query API">Generated</span> from '[wiki-query.ts](https://github.com/flowr-analysis/flowr/tree/main/src/documentation/wiki-query.ts "src/documentation/wiki-query.ts")' on 2026-12-08, 12:58:25 UTC (v2.17.21), do not edit directly._
<h2 id="Dataflow Cluster Query">Dataflow Cluster Query&emsp;<sup>[<a href="https://github.com/flowr-analysis/flowr/wiki/Query-API">overview</a>]</sup></h2>

Calculates and returns all the clusters present in the dataflow graph.\
_This query is requested with the type `dataflow-cluster`._

This query splits the [dataflow graph](https://github.com/flowr-analysis/flowr/wiki/Dataflow-Graph) into its connected parts, following edges in both directions.
Code in different clusters does not exchange data, so a script made of several clusters does several unrelated things, which you may want to split up
(or which may hint at a variable used before it is defined).
The code `x <- 1; x` forms one cluster, as the `x` read is the one defined, while `x <- 1; y` forms two, as `y` has nothing to do with `x`.
		
<h3 id="Options">Options</h3>

The query takes no options besides its `type`.

<h3 id="Result">Result</h3>

The query answers with <a href="https://github.com/flowr-analysis/flowr/tree/main/src/queries/catalog/cluster-query/cluster-query-format.ts#L25"><code>DataflowClusterQueryResult</code></a>, made up of the types below (click one to see its definition):

```mermaid
classDiagram
direction LR
class DataflowClusterQueryResult{
    clusters#58; DataflowGraphClusters
}
click DataflowClusterQueryResult href "https://github.com/flowr-analysis/flowr/tree/main/src/queries/catalog/cluster-query/cluster-query-format.ts#L25" ""
class DataflowGraphClusters{
    = DataflowGraphCluster#91;#93;
}
click DataflowGraphClusters href "https://github.com/flowr-analysis/flowr/tree/main/src/dataflow/cluster.ts#L8" ""
class DataflowGraphCluster{
    startNode#58; NodeId
    members#58; NodeId#91;#93;
    hasUnknownSideEffects#58; boolean
}
click DataflowGraphCluster href "https://github.com/flowr-analysis/flowr/tree/main/src/dataflow/cluster.ts#L9" ""
DataflowClusterQueryResult --> DataflowGraphClusters : clusters
DataflowGraphClusters --> DataflowGraphCluster
```

<details><summary style="color:gray">What the fields mean</summary>

| Type | Field | Meaning |
|---|---|---|
| `DataflowClusterQueryResult` | `clusters` | All clusters found in the respective dataflow |
| `DataflowGraphCluster` | `startNode` | The node which started the cluster, as this is theoretically picked random, there are just two guarantees you can rely on:  1. The node is part of the `members` as well 2. At one point during the clustering, the node wsa considered as a starting point  In general, this is more of a debugging aid/representative of the cluster. |
| `DataflowGraphCluster` | `members` | All nodes that are part of this cluster |
| `DataflowGraphCluster` | `hasUnknownSideEffects` | If the cluster contains unknown side effects |

</details>

<h3 id="Examples">Examples</h3>

<h4 id="Clusters_32_of_32_independent_32_statements">Clusters of independent statements</h4>

A cluster groups the vertices that dataflow connects. Here `a` and its `print` form one cluster, and the unused `b` a second one.

```r
a <- 1
b <- 2
print(a)
```

```json
[ { "type": "dataflow-cluster" } ]
```

(This can be shortened to `@dataflow-cluster` when used with the REPL command <span title="Description (Repl Command): Query the given R code (use 'help' for more information)">`:query`</span>).

 <details> <summary style="color:gray">Show Results</summary>

_Results (prettified and summarized):_

Query: **dataflow-cluster**\
&nbsp;&nbsp;&nbsp;╰ Found 2 clusters\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;╰  {9, 7, 0, 2, 1} ([marked](https://mermaid.live/view#base64:eyJjb2RlIjoiZmxvd2NoYXJ0IFREXG4gICAgMXt7XCJgKiM5MTtSTnVtYmVyIzkzOyogKioxKipcbiAgICAgICoxLjYqICgqKmlkOiAxKiopYFwifX1cbiAgICBzdHlsZSAxIHN0cm9rZTp0ZWFsLHN0cm9rZS13aWR0aDo3cHgsc3Ryb2tlLW9wYWNpdHk6Ljg7IFxuICAgIDBbXCJgKiM5MTtSU3ltYm9sIzkzOyogKiphKipcbiAgICAgICoxLjEqICgqKmlkOiAwKiosIHY6IDEpYFwiXVxuICAgIHN0eWxlIDAgc3Ryb2tlOnRlYWwsc3Ryb2tlLXdpZHRoOjdweCxzdHJva2Utb3BhY2l0eTouODsgXG4gICAgMltbXCJgKiM5MTtSQmluYXJ5T3AjOTM7KiBiYXNlIzU4OyM1ODsqKiM2MDsjNDU7KipcbiAgICAgICoxLjEtNiogKCoqaWQ6IDIqKilcbiAgICBhcmc6ICgwLCAxKWBcIl1dXG4gICAgc3R5bGUgMiBzdHJva2U6dGVhbCxzdHJva2Utd2lkdGg6N3B4LHN0cm9rZS1vcGFjaXR5Oi44OyBcbiAgICBidWlsdC1pbjpfNjBfLVtcImBCdWlsdC1JbjpcbiM2MDsjNDU7YFwiXVxuICAgIHN0eWxlIGJ1aWx0LWluOl82MF8tIHN0cm9rZTpncmF5LGZpbGw6Z3JheSxzdHJva2Utd2lkdGg6MnB4LG9wYWNpdHk6Ljg7XG4gICAgNHt7XCJgKiM5MTtSTnVtYmVyIzkzOyogKioyKipcbiAgICAgICoyLjYqICgqKmlkOiA0KiopYFwifX1cbiAgICAzW1wiYCojOTE7UlN5bWJvbCM5MzsqICoqYioqXG4gICAgICAqMi4xKiAoKippZDogMyoqLCB2OiA0KWBcIl1cbiAgICA1W1tcImAqIzkxO1JCaW5hcnlPcCM5MzsqIGJhc2UjNTg7IzU4OyoqIzYwOyM0NTsqKlxuICAgICAgKjIuMS02KiAoKippZDogNSoqKVxuICAgIGFyZzogKDMsIDQpYFwiXV1cbiAgICA3KFtcImAqIzkxO1JTeW1ib2wjOTM7KiAqKmEqKlxuICAgICAgKjMuNyogKCoqaWQ6IDcqKilgXCJdKVxuICAgIHN0eWxlIDcgc3Ryb2tlOnRlYWwsc3Ryb2tlLXdpZHRoOjdweCxzdHJva2Utb3BhY2l0eTouODsgXG4gICAgOVtbXCJgKiM5MTtSRnVuY3Rpb25DYWxsIzkzOyogYmFzZSM1ODsjNTg7KipwcmludCoqXG4gICAgICAqMy4xLTgqICgqKmlkOiA5KiopXG4gICAgYXJnOiAoNylgXCJdXVxuICAgIHN0eWxlIDkgc3Ryb2tlOnRlYWwsc3Ryb2tlLXdpZHRoOjdweCxzdHJva2Utb3BhY2l0eTouODsgXG4gICAgYnVpbHQtaW46cHJpbnRbXCJgQnVpbHQtSW46XG5wcmludGBcIl1cbiAgICBzdHlsZSBidWlsdC1pbjpwcmludCBzdHJva2U6Z3JheSxmaWxsOmdyYXksc3Ryb2tlLXdpZHRoOjJweCxvcGFjaXR5Oi44O1xuICAgIDEgLS4tPnxcImZsb3dcInwgMFxuICAgIGxpbmtTdHlsZSAwIHN0cm9rZTpncmF5LGNvbG9yOmdyYXk7XG4gICAgMCAtLT58XCJkZWZpbmVkLWJ5LCBmbG93XCJ8IDJcbiAgICAwIC0tPnxcImRlZmluZWQtYnlcInwgMVxuICAgIDIgLS0+fFwicmVhZHMsIGFyZ1wifCAxXG4gICAgMiAtLT58XCJyZXR1cm5zLCBhcmdcInwgMFxuICAgIDIgLS4tPnxcInJlYWRzLCBjYWxsc1wifCBidWlsdC1pbjpfNjBfLVxuICAgIGxpbmtTdHlsZSA1IHN0cm9rZTpncmF5O1xuICAgIDIgLS4tPnxcImZsb3dcInwgNFxuICAgIGxpbmtTdHlsZSA2IHN0cm9rZTpncmF5LGNvbG9yOmdyYXk7XG4gICAgNCAtLi0+fFwiZmxvd1wifCAzXG4gICAgbGlua1N0eWxlIDcgc3Ryb2tlOmdyYXksY29sb3I6Z3JheTtcbiAgICAzIC0tPnxcImRlZmluZWQtYnksIGZsb3dcInwgNVxuICAgIDMgLS0+fFwiZGVmaW5lZC1ieVwifCA0XG4gICAgNSAtLT58XCJyZWFkcywgYXJnXCJ8IDRcbiAgICA1IC0tPnxcInJldHVybnMsIGFyZ1wifCAzXG4gICAgNSAtLi0+fFwicmVhZHMsIGNhbGxzXCJ8IGJ1aWx0LWluOl82MF8tXG4gICAgbGlua1N0eWxlIDEyIHN0cm9rZTpncmF5O1xuICAgIDUgLS4tPnxcImZsb3dcInwgN1xuICAgIGxpbmtTdHlsZSAxMyBzdHJva2U6Z3JheSxjb2xvcjpncmF5O1xuICAgIDcgLS0+fFwicmVhZHNcInwgMFxuICAgIDcgLS4tPnxcImZsb3dcInwgOVxuICAgIGxpbmtTdHlsZSAxNSBzdHJva2U6Z3JheSxjb2xvcjpncmF5O1xuICAgIDkgLS0+fFwicmVhZHMsIHJldHVybnMsIGFyZ1wifCA3XG4gICAgOSAtLi0+fFwicmVhZHMsIGNhbGxzXCJ8IGJ1aWx0LWluOnByaW50XG4gICAgbGlua1N0eWxlIDE3IHN0cm9rZTpncmF5OyIsIm1lcm1haWQiOiJ7XCJhdXRvU3luY1wiOnRydWV9In0=))\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;╰  {5, 4, 3} ([marked](https://mermaid.live/view#base64:eyJjb2RlIjoiZmxvd2NoYXJ0IFREXG4gICAgMXt7XCJgKiM5MTtSTnVtYmVyIzkzOyogKioxKipcbiAgICAgICoxLjYqICgqKmlkOiAxKiopYFwifX1cbiAgICAwW1wiYCojOTE7UlN5bWJvbCM5MzsqICoqYSoqXG4gICAgICAqMS4xKiAoKippZDogMCoqLCB2OiAxKWBcIl1cbiAgICAyW1tcImAqIzkxO1JCaW5hcnlPcCM5MzsqIGJhc2UjNTg7IzU4OyoqIzYwOyM0NTsqKlxuICAgICAgKjEuMS02KiAoKippZDogMioqKVxuICAgIGFyZzogKDAsIDEpYFwiXV1cbiAgICBidWlsdC1pbjpfNjBfLVtcImBCdWlsdC1JbjpcbiM2MDsjNDU7YFwiXVxuICAgIHN0eWxlIGJ1aWx0LWluOl82MF8tIHN0cm9rZTpncmF5LGZpbGw6Z3JheSxzdHJva2Utd2lkdGg6MnB4LG9wYWNpdHk6Ljg7XG4gICAgNHt7XCJgKiM5MTtSTnVtYmVyIzkzOyogKioyKipcbiAgICAgICoyLjYqICgqKmlkOiA0KiopYFwifX1cbiAgICBzdHlsZSA0IHN0cm9rZTp0ZWFsLHN0cm9rZS13aWR0aDo3cHgsc3Ryb2tlLW9wYWNpdHk6Ljg7IFxuICAgIDNbXCJgKiM5MTtSU3ltYm9sIzkzOyogKipiKipcbiAgICAgICoyLjEqICgqKmlkOiAzKiosIHY6IDQpYFwiXVxuICAgIHN0eWxlIDMgc3Ryb2tlOnRlYWwsc3Ryb2tlLXdpZHRoOjdweCxzdHJva2Utb3BhY2l0eTouODsgXG4gICAgNVtbXCJgKiM5MTtSQmluYXJ5T3AjOTM7KiBiYXNlIzU4OyM1ODsqKiM2MDsjNDU7KipcbiAgICAgICoyLjEtNiogKCoqaWQ6IDUqKilcbiAgICBhcmc6ICgzLCA0KWBcIl1dXG4gICAgc3R5bGUgNSBzdHJva2U6dGVhbCxzdHJva2Utd2lkdGg6N3B4LHN0cm9rZS1vcGFjaXR5Oi44OyBcbiAgICA3KFtcImAqIzkxO1JTeW1ib2wjOTM7KiAqKmEqKlxuICAgICAgKjMuNyogKCoqaWQ6IDcqKilgXCJdKVxuICAgIDlbW1wiYCojOTE7UkZ1bmN0aW9uQ2FsbCM5MzsqIGJhc2UjNTg7IzU4OyoqcHJpbnQqKlxuICAgICAgKjMuMS04KiAoKippZDogOSoqKVxuICAgIGFyZzogKDcpYFwiXV1cbiAgICBidWlsdC1pbjpwcmludFtcImBCdWlsdC1JbjpcbnByaW50YFwiXVxuICAgIHN0eWxlIGJ1aWx0LWluOnByaW50IHN0cm9rZTpncmF5LGZpbGw6Z3JheSxzdHJva2Utd2lkdGg6MnB4LG9wYWNpdHk6Ljg7XG4gICAgMSAtLi0+fFwiZmxvd1wifCAwXG4gICAgbGlua1N0eWxlIDAgc3Ryb2tlOmdyYXksY29sb3I6Z3JheTtcbiAgICAwIC0tPnxcImRlZmluZWQtYnksIGZsb3dcInwgMlxuICAgIDAgLS0+fFwiZGVmaW5lZC1ieVwifCAxXG4gICAgMiAtLT58XCJyZWFkcywgYXJnXCJ8IDFcbiAgICAyIC0tPnxcInJldHVybnMsIGFyZ1wifCAwXG4gICAgMiAtLi0+fFwicmVhZHMsIGNhbGxzXCJ8IGJ1aWx0LWluOl82MF8tXG4gICAgbGlua1N0eWxlIDUgc3Ryb2tlOmdyYXk7XG4gICAgMiAtLi0+fFwiZmxvd1wifCA0XG4gICAgbGlua1N0eWxlIDYgc3Ryb2tlOmdyYXksY29sb3I6Z3JheTtcbiAgICA0IC0uLT58XCJmbG93XCJ8IDNcbiAgICBsaW5rU3R5bGUgNyBzdHJva2U6Z3JheSxjb2xvcjpncmF5O1xuICAgIDMgLS0+fFwiZGVmaW5lZC1ieSwgZmxvd1wifCA1XG4gICAgMyAtLT58XCJkZWZpbmVkLWJ5XCJ8IDRcbiAgICA1IC0tPnxcInJlYWRzLCBhcmdcInwgNFxuICAgIDUgLS0+fFwicmV0dXJucywgYXJnXCJ8IDNcbiAgICA1IC0uLT58XCJyZWFkcywgY2FsbHNcInwgYnVpbHQtaW46XzYwXy1cbiAgICBsaW5rU3R5bGUgMTIgc3Ryb2tlOmdyYXk7XG4gICAgNSAtLi0+fFwiZmxvd1wifCA3XG4gICAgbGlua1N0eWxlIDEzIHN0cm9rZTpncmF5LGNvbG9yOmdyYXk7XG4gICAgNyAtLT58XCJyZWFkc1wifCAwXG4gICAgNyAtLi0+fFwiZmxvd1wifCA5XG4gICAgbGlua1N0eWxlIDE1IHN0cm9rZTpncmF5LGNvbG9yOmdyYXk7XG4gICAgOSAtLT58XCJyZWFkcywgcmV0dXJucywgYXJnXCJ8IDdcbiAgICA5IC0uLT58XCJyZWFkcywgY2FsbHNcInwgYnVpbHQtaW46cHJpbnRcbiAgICBsaW5rU3R5bGUgMTcgc3Ryb2tlOmdyYXk7IiwibWVybWFpZCI6IntcImF1dG9TeW5jXCI6dHJ1ZX0ifQ==))

<details> <summary style="color:gray">Show Detailed Results as Json</summary>

The analysis ran (including parsing and normalization and the query) within the generation environment.

The JSON contains the ids of the nodes in question (see the [Interface](https://github.com/flowr-analysis/flowr/wiki/Interface) wiki page).

```json
{"dataflow-cluster":{".meta":{},"clusters":[{"startNode":9,"members":[9,7,0,2,1],"hasUnknownSideEffects":false},{"startNode":5,"members":[5,4,3],"hasUnknownSideEffects":false}]},".meta":{}}
```

</details>

</details>

<h4 id="A_32_function_32_and_32_its_32_call">A function and its call</h4>

A call joins the cluster of the function it calls, so the definition of `f` and `f(3)` form a single cluster.

```r
f <- function(x) x * 2
f(3)
```

```json
[ { "type": "dataflow-cluster" } ]
```

(This can be shortened to `@dataflow-cluster` when used with the REPL command <span title="Description (Repl Command): Query the given R code (use 'help' for more information)">`:query`</span>).

 <details> <summary style="color:gray">Show Results</summary>

_Results (prettified and summarized):_

Query: **dataflow-cluster**\
&nbsp;&nbsp;&nbsp;╰ Found 1 cluster\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;╰  {<span title="[12,10,0,5,7,8,3,4,1]">12, 10, 0, 5, 7, 8, 3, ... (see JSON)</span>} ([marked](https://mermaid.live/view#base64:eyJjb2RlIjoiZmxvd2NoYXJ0IFREXG4gICAgN1tcImAqIzkxO1JGdW5jdGlvbkRlZmluaXRpb24jOTM7KiAqKmZ1bmN0aW9uKipcbiAgICAgICoxLjYtMjIqICgqKmlkOiA3KiopYFwiXVxuICAgIHN0eWxlIDcgc3Ryb2tlOnRlYWwsc3Ryb2tlLXdpZHRoOjdweCxzdHJva2Utb3BhY2l0eTouODsgXG5cbnN1YmdyYXBoIFwiZmxvdy03XCIgW2Z1bmN0aW9uIDddXG4gICAgMVtcImAqIzkxO1JTeW1ib2wjOTM7KiAqKngqKlxuICAgICAgKjEuMTUqICgqKmlkOiAxKiosIHY6IClgXCJdXG4gICAgc3R5bGUgMSBzdHJva2U6dGVhbCxzdHJva2Utd2lkdGg6N3B4LHN0cm9rZS1vcGFjaXR5Oi44OyBcbiAgICAzKFtcImAqIzkxO1JTeW1ib2wjOTM7KiAqKngqKlxuICAgICAgKjEuMTgqICgqKmlkOiAzKiopYFwiXSlcbiAgICBzdHlsZSAzIHN0cm9rZTp0ZWFsLHN0cm9rZS13aWR0aDo3cHgsc3Ryb2tlLW9wYWNpdHk6Ljg7IFxuICAgIDR7e1wiYCojOTE7Uk51bWJlciM5MzsqICoqMioqXG4gICAgICAqMS4yMiogKCoqaWQ6IDQqKilgXCJ9fVxuICAgIHN0eWxlIDQgc3Ryb2tlOnRlYWwsc3Ryb2tlLXdpZHRoOjdweCxzdHJva2Utb3BhY2l0eTouODsgXG4gICAgNVtbXCJgKiM5MTtSQmluYXJ5T3AjOTM7KiBiYXNlIzU4OyM1ODsqKiM0MjsqKlxuICAgICAgKjEuMTgtMjIqICgqKmlkOiA1KiopXG4gICAgYXJnOiAoMywgNClgXCJdXVxuICAgIHN0eWxlIDUgc3Ryb2tlOnRlYWwsc3Ryb2tlLXdpZHRoOjdweCxzdHJva2Utb3BhY2l0eTouODsgXG4gICAgYnVpbHQtaW46XzQyX1tcImBCdWlsdC1JbjpcbiM0MjtgXCJdXG4gICAgc3R5bGUgYnVpbHQtaW46XzQyXyBzdHJva2U6Z3JheSxmaWxsOmdyYXksc3Ryb2tlLXdpZHRoOjJweCxvcGFjaXR5Oi44O1xuZW5kXG4gICAgMFtcImAqIzkxO1JTeW1ib2wjOTM7KiAqKmYqKlxuICAgICAgKjEuMSogKCoqaWQ6IDAqKiwgdjogNylgXCJdXG4gICAgc3R5bGUgMCBzdHJva2U6dGVhbCxzdHJva2Utd2lkdGg6N3B4LHN0cm9rZS1vcGFjaXR5Oi44OyBcbiAgICA4W1tcImAqIzkxO1JCaW5hcnlPcCM5MzsqIGJhc2UjNTg7IzU4OyoqIzYwOyM0NTsqKlxuICAgICAgKjEuMS0yMiogKCoqaWQ6IDgqKilcbiAgICBhcmc6ICgwLCA3KWBcIl1dXG4gICAgc3R5bGUgOCBzdHJva2U6dGVhbCxzdHJva2Utd2lkdGg6N3B4LHN0cm9rZS1vcGFjaXR5Oi44OyBcbiAgICBidWlsdC1pbjpfNjBfLVtcImBCdWlsdC1JbjpcbiM2MDsjNDU7YFwiXVxuICAgIHN0eWxlIGJ1aWx0LWluOl82MF8tIHN0cm9rZTpncmF5LGZpbGw6Z3JheSxzdHJva2Utd2lkdGg6MnB4LG9wYWNpdHk6Ljg7XG4gICAgMTB7e1wiYCojOTE7Uk51bWJlciM5MzsqICoqMyoqXG4gICAgICAqMi4zKiAoKippZDogMTAqKiwgMTIrKWBcIn19XG4gICAgc3R5bGUgMTAgc3Ryb2tlOnRlYWwsc3Ryb2tlLXdpZHRoOjdweCxzdHJva2Utb3BhY2l0eTouODsgXG4gICAgMTJbW1wiYCojOTE7UkZ1bmN0aW9uQ2FsbCM5MzsqICoqZioqXG4gICAgICAqMi4xLTQqICgqKmlkOiAxMioqKVxuICAgIGFyZzogKDEwKWBcIl1dXG4gICAgc3R5bGUgMTIgc3Ryb2tlOnRlYWwsc3Ryb2tlLXdpZHRoOjdweCxzdHJva2Utb3BhY2l0eTouODsgXG4gICAgMSAtLi0+fFwiZmxvd1wifCAzXG4gICAgbGlua1N0eWxlIDAgc3Ryb2tlOmdyYXksY29sb3I6Z3JheTtcbiAgICAxIC0tPnxcImRlZi1ieS1vbi1jYWxsXCJ8IDEwXG4gICAgMyAtLT58XCJyZWFkc1wifCAxXG4gICAgMyAtLi0+fFwiZmxvd1wifCA0XG4gICAgbGlua1N0eWxlIDMgc3Ryb2tlOmdyYXksY29sb3I6Z3JheTtcbiAgICA0IC0uLT58XCJmbG93XCJ8IDVcbiAgICBsaW5rU3R5bGUgNCBzdHJva2U6Z3JheSxjb2xvcjpncmF5O1xuICAgIDUgLS0+fFwicmVhZHMsIGFyZ1wifCAzXG4gICAgNSAtLT58XCJyZWFkcywgYXJnXCJ8IDRcbiAgICA1IC0uLT58XCJyZWFkcywgY2FsbHNcInwgYnVpbHQtaW46XzQyX1xuICAgIGxpbmtTdHlsZSA3IHN0cm9rZTpncmF5O1xuNyAtLi18ZnVuY3Rpb258IGZsb3ctN1xuXG4gICAgNyAtLi0+fFwiZmxvd1wifCAwXG4gICAgbGlua1N0eWxlIDkgc3Ryb2tlOmdyYXksY29sb3I6Z3JheTtcbiAgICAwIC0tPnxcImRlZmluZWQtYnksIGZsb3dcInwgOFxuICAgIDAgLS0+fFwiZGVmaW5lZC1ieVwifCA3XG4gICAgOCAtLT58XCJyZWFkcywgYXJnXCJ8IDdcbiAgICA4IC0tPnxcInJldHVybnMsIGFyZ1wifCAwXG4gICAgOCAtLi0+fFwicmVhZHMsIGNhbGxzXCJ8IGJ1aWx0LWluOl82MF8tXG4gICAgbGlua1N0eWxlIDE0IHN0cm9rZTpncmF5O1xuICAgIDggLS4tPnxcImZsb3dcInwgMTBcbiAgICBsaW5rU3R5bGUgMTUgc3Ryb2tlOmdyYXksY29sb3I6Z3JheTtcbiAgICAxMCAtLi0+fFwiZmxvd1wifCAxMlxuICAgIGxpbmtTdHlsZSAxNiBzdHJva2U6Z3JheSxjb2xvcjpncmF5O1xuICAgIDEwIC0tPnxcImRlZi1vbi1jYWxsXCJ8IDFcbiAgICAxMiAtLT58XCJyZWFkcywgYXJnXCJ8IDEwXG4gICAgMTIgLS0+fFwicmVhZHNcInwgMFxuICAgIDEyIC0tPnxcInJldHVybnNcInwgNVxuICAgIDEyIC0tPnxcImNhbGxzXCJ8IDciLCJtZXJtYWlkIjoie1wiYXV0b1N5bmNcIjp0cnVlfSJ9))

<details> <summary style="color:gray">Show Detailed Results as Json</summary>

The analysis ran (including parsing and normalization and the query) within the generation environment.

The JSON contains the ids of the nodes in question (see the [Interface](https://github.com/flowr-analysis/flowr/wiki/Interface) wiki page).

```json
{"dataflow-cluster":{".meta":{},"clusters":[{"startNode":12,"members":[12,10,0,5,7,8,3,4,1],"hasUnknownSideEffects":false}]},".meta":{}}
```

</details>

</details>

<details>

<summary style="color:gray">Implementation Details</summary>

The Dataflow Cluster Query is executed by <a href="https://github.com/flowr-analysis/flowr/tree/main/src/queries/catalog/cluster-query/cluster-query-format.ts#L12"><code><span title="Executes the given dataflow cluster queries using the provided analyzer.">executeDataflowClusterQuery</span></code></a>.

</details>