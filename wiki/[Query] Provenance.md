_<span title="an overview of flowR's query API">Generated</span> from '[wiki-query.ts](https://github.com/flowr-analysis/flowr/tree/main/src/documentation/wiki-query.ts "src/documentation/wiki-query.ts")' on 2026-12-08, 11:22:21 UTC (v2.17.21), do not edit directly._
<h2 id="Provenance Query">Provenance Query&emsp;<sup>[<a href="https://github.com/flowr-analysis/flowr/wiki/Query-API">overview</a>]</sup></h2>

Calculate the provenance of a given variable, optionally restricted to its enveloping fdef\
_This query is requested with the type `provenance`._\
Run in the REPL: `:query @provenance (<criterion>)[f] <code | file://path>`

Given a [slicing criterion](https://github.com/flowr-analysis/flowr/wiki/Terminology#slicing-criterion), this query returns the nodes the element is computed from,
a cheaper and coarser version of a backward [Static Slice Query](https://github.com/flowr-analysis/flowr/wiki/%5BQuery%5D-Static-Slice): it follows the dataflow back without telling apart the calls of a function
(it is not context-sensitive) and does not follow into the functions called (it is not interprocedural).
With `restrictFdef` it stops at the boundary of the function definition the element is in, so you get the provenance within that function only.
The result maps the criterion to the ids of the nodes found.

For the `x` in the last line of the following code:

```r
x <- 1
y <- 2
z <- 3
x
```

```json
[ { "type": "provenance",   "criterion": "4@x" } ]
```

(This can be shortened to `@provenance (4@x) "x <- 1\ny <- 2\nz <- 3\nx"` when used with the REPL command <span title="Description (Repl Command): Query the given R code (use 'help' for more information)">`:query`</span>).

_Results (prettified and summarized):_

Query: **provenance** (9 ms)\
&nbsp;&nbsp;&nbsp;╰ Provenance for 4@x\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;╰ [Mermaid Url](https://mermaid.live/view#base64:eyJjb2RlIjoiZmxvd2NoYXJ0IFREXG4gICAgMXt7XCJgKiM5MTtSTnVtYmVyIzkzOyogKioxKipcbiAgICAgICoxLjYqICgqKmlkOiAxKiopYFwifX1cbiAgICAwW1wiYCojOTE7UlN5bWJvbCM5MzsqICoqeCoqXG4gICAgICAqMS4xKiAoKippZDogMCoqLCB2OiAxKWBcIl1cbiAgICAyW1tcImAqIzkxO1JCaW5hcnlPcCM5MzsqIGJhc2UjNTg7IzU4OyoqIzYwOyM0NTsqKlxuICAgICAgKjEuMS02KiAoKippZDogMioqKVxuICAgIGFyZzogKDAsIDEpYFwiXV1cbiAgICBidWlsdC1pbjpfNjBfLVtcImBCdWlsdC1JbjpcbiM2MDsjNDU7YFwiXVxuICAgIHN0eWxlIGJ1aWx0LWluOl82MF8tIHN0cm9rZTpncmF5LGZpbGw6Z3JheSxzdHJva2Utd2lkdGg6MnB4LG9wYWNpdHk6Ljg7XG4gICAgOShbXCJgKiM5MTtSU3ltYm9sIzkzOyogKip4KipcbiAgICAgICo0LjEqICgqKmlkOiA5KiopYFwiXSlcbiAgICAxIC0uLT58XCJmbG93XCJ8IDBcbiAgICBsaW5rU3R5bGUgMCBzdHJva2U6Z3JheSxjb2xvcjpncmF5O1xuICAgIDAgLS0+fFwiZGVmaW5lZC1ieSwgZmxvd1wifCAyXG4gICAgMCAtLT58XCJkZWZpbmVkLWJ5XCJ8IDFcbiAgICAyIC0tPnxcInJlYWRzLCBhcmdcInwgMVxuICAgIDIgLS0+fFwicmV0dXJucywgYXJnXCJ8IDBcbiAgICAyIC0uLT58XCJyZWFkcywgY2FsbHNcInwgYnVpbHQtaW46XzYwXy1cbiAgICBsaW5rU3R5bGUgNSBzdHJva2U6Z3JheTtcbiAgICA5IC0tPnxcInJlYWRzXCJ8IDAiLCJtZXJtYWlkIjoie1wiYXV0b1N5bmNcIjp0cnVlfSJ9)

<details> <summary style="color:gray">Show Detailed Results as Json</summary>

The analysis ran (including parsing and normalization and the query) within the generation environment.

The JSON contains the ids of the nodes in question (see the [Interface](https://github.com/flowr-analysis/flowr/wiki/Interface) wiki page).

```json
{"provenance":{".meta":{},"results":{"4@x":[9,0,1,2,"built-in:<-"]}},".meta":{}}
```

</details>

<h3 id="Options">Options</h3>

Besides its `type`, the query takes:

| Option | Type | Required | Description |
|---|---|---|---|
| `criterion` | string | yes | The slicing criterion to use. |
| `restrictFdef` | boolean | yes | Whether to stop on fdef boundaries. |

<h3 id="Result">Result</h3>

The query answers with <a href="https://github.com/flowr-analysis/flowr/tree/main/src/queries/catalog/provenance-query/provenance-query-format.ts#L43"><code>ProvenanceQueryResult</code></a>:

```mermaid
classDiagram
direction LR
class ProvenanceQueryResult{
    results#58; Record#60;string, NodeId#91;#93;#62;
}
click ProvenanceQueryResult href "https://github.com/flowr-analysis/flowr/tree/main/src/queries/catalog/provenance-query/provenance-query-format.ts#L43" ""
```

<details><summary style="color:gray">What the fields mean</summary>

| Type | Field | Meaning |
|---|---|---|
| `ProvenanceQueryResult` | `results` | Maps the requested criteria to the returned ids |

</details>

<h3 id="Examples">Examples</h3>

<h4 id="Dependencies_32_of_32_a_32_value">Dependencies of a value</h4>

The provenance of a criterion is the set of nodes its value depends on. Look for the `x` that `y` is computed from.

```r
x <- 1
y <- x + 1
```

```json
[ { "type": "provenance",   "criterion": "2@y",   "restrictFdef": false } ]
```

 <details> <summary style="color:gray">Show Results</summary>

_Results (prettified and summarized):_

Query: **provenance** (8 ms)\
&nbsp;&nbsp;&nbsp;╰ Provenance for 2@y\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;╰ [Mermaid Url](https://mermaid.live/view#base64:eyJjb2RlIjoiZmxvd2NoYXJ0IFREXG4gICAgMXt7XCJgKiM5MTtSTnVtYmVyIzkzOyogKioxKipcbiAgICAgICoxLjYqICgqKmlkOiAxKiopYFwifX1cbiAgICAwW1wiYCojOTE7UlN5bWJvbCM5MzsqICoqeCoqXG4gICAgICAqMS4xKiAoKippZDogMCoqLCB2OiAxKWBcIl1cbiAgICAyW1tcImAqIzkxO1JCaW5hcnlPcCM5MzsqIGJhc2UjNTg7IzU4OyoqIzYwOyM0NTsqKlxuICAgICAgKjEuMS02KiAoKippZDogMioqKVxuICAgIGFyZzogKDAsIDEpYFwiXV1cbiAgICBidWlsdC1pbjpfNjBfLVtcImBCdWlsdC1JbjpcbiM2MDsjNDU7YFwiXVxuICAgIHN0eWxlIGJ1aWx0LWluOl82MF8tIHN0cm9rZTpncmF5LGZpbGw6Z3JheSxzdHJva2Utd2lkdGg6MnB4LG9wYWNpdHk6Ljg7XG4gICAgNChbXCJgKiM5MTtSU3ltYm9sIzkzOyogKip4KipcbiAgICAgICoyLjYqICgqKmlkOiA0KiopYFwiXSlcbiAgICA1e3tcImAqIzkxO1JOdW1iZXIjOTM7KiAqKjEqKlxuICAgICAgKjIuMTAqICgqKmlkOiA1KiopYFwifX1cbiAgICA2W1tcImAqIzkxO1JCaW5hcnlPcCM5MzsqIGJhc2UjNTg7IzU4OyoqIzQzOyoqXG4gICAgICAqMi42LTEwKiAoKippZDogNioqKVxuICAgIGFyZzogKDQsIDUpYFwiXV1cbiAgICBidWlsdC1pbjpfNDNfW1wiYEJ1aWx0LUluOlxuIzQzO2BcIl1cbiAgICBzdHlsZSBidWlsdC1pbjpfNDNfIHN0cm9rZTpncmF5LGZpbGw6Z3JheSxzdHJva2Utd2lkdGg6MnB4LG9wYWNpdHk6Ljg7XG4gICAgM1tcImAqIzkxO1JTeW1ib2wjOTM7KiAqKnkqKlxuICAgICAgKjIuMSogKCoqaWQ6IDMqKiwgdjogNilgXCJdXG4gICAgN1tbXCJgKiM5MTtSQmluYXJ5T3AjOTM7KiBiYXNlIzU4OyM1ODsqKiM2MDsjNDU7KipcbiAgICAgICoyLjEtMTAqICgqKmlkOiA3KiopXG4gICAgYXJnOiAoMywgNilgXCJdXVxuICAgIDEgLS4tPnxcImZsb3dcInwgMFxuICAgIGxpbmtTdHlsZSAwIHN0cm9rZTpncmF5LGNvbG9yOmdyYXk7XG4gICAgMCAtLT58XCJkZWZpbmVkLWJ5LCBmbG93XCJ8IDJcbiAgICAwIC0tPnxcImRlZmluZWQtYnlcInwgMVxuICAgIDIgLS0+fFwicmVhZHMsIGFyZ1wifCAxXG4gICAgMiAtLT58XCJyZXR1cm5zLCBhcmdcInwgMFxuICAgIDIgLS4tPnxcInJlYWRzLCBjYWxsc1wifCBidWlsdC1pbjpfNjBfLVxuICAgIGxpbmtTdHlsZSA1IHN0cm9rZTpncmF5O1xuICAgIDIgLS4tPnxcImZsb3dcInwgNFxuICAgIGxpbmtTdHlsZSA2IHN0cm9rZTpncmF5LGNvbG9yOmdyYXk7XG4gICAgNCAtLT58XCJyZWFkc1wifCAwXG4gICAgNCAtLi0+fFwiZmxvd1wifCA1XG4gICAgbGlua1N0eWxlIDggc3Ryb2tlOmdyYXksY29sb3I6Z3JheTtcbiAgICA1IC0uLT58XCJmbG93XCJ8IDZcbiAgICBsaW5rU3R5bGUgOSBzdHJva2U6Z3JheSxjb2xvcjpncmF5O1xuICAgIDYgLS0+fFwicmVhZHMsIGFyZ1wifCA0XG4gICAgNiAtLT58XCJyZWFkcywgYXJnXCJ8IDVcbiAgICA2IC0uLT58XCJmbG93XCJ8IDNcbiAgICBsaW5rU3R5bGUgMTIgc3Ryb2tlOmdyYXksY29sb3I6Z3JheTtcbiAgICA2IC0uLT58XCJyZWFkcywgY2FsbHNcInwgYnVpbHQtaW46XzQzX1xuICAgIGxpbmtTdHlsZSAxMyBzdHJva2U6Z3JheTtcbiAgICAzIC0tPnxcImRlZmluZWQtYnksIGZsb3dcInwgN1xuICAgIDMgLS0+fFwiZGVmaW5lZC1ieVwifCA2XG4gICAgNyAtLT58XCJyZWFkcywgYXJnXCJ8IDZcbiAgICA3IC0tPnxcInJldHVybnMsIGFyZ1wifCAzXG4gICAgNyAtLi0+fFwicmVhZHMsIGNhbGxzXCJ8IGJ1aWx0LWluOl82MF8tXG4gICAgbGlua1N0eWxlIDE4IHN0cm9rZTpncmF5OyIsIm1lcm1haWQiOiJ7XCJhdXRvU3luY1wiOnRydWV9In0=)

<details> <summary style="color:gray">Show Detailed Results as Json</summary>

The analysis ran (including parsing and normalization and the query) within the generation environment.

The JSON contains the ids of the nodes in question (see the [Interface](https://github.com/flowr-analysis/flowr/wiki/Interface) wiki page).

```json
{"provenance":{".meta":{},"results":{"2@y":[3,6,"built-in:+",5,4,0,1,2,"built-in:<-",7]}},".meta":{}}
```

</details>

</details>

<h4 id="Inside_32_a_32_function">Inside a function</h4>

For a criterion inside a function, the provenance stays within that function: here the `b` on line 3 depends on `a + 1` and the parameter `a`, but not on the `2` of the call.

```r
f <- function(a) {
  b <- a + 1
  b
}
f(2)
```

```json
[ { "type": "provenance",   "criterion": "3@b",   "restrictFdef": true } ]
```

 <details> <summary style="color:gray">Show Results</summary>

_Results (prettified and summarized):_

Query: **provenance** (38 ms)\
&nbsp;&nbsp;&nbsp;╰ Provenance for 3@b\
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;╰ [Mermaid Url](https://mermaid.live/view#base64:eyJjb2RlIjoiZmxvd2NoYXJ0IFREXG4gICAgMVtcImAqIzkxO1JTeW1ib2wjOTM7KiAqKmEqKlxuICAgICAgKjEuMTUqICgqKmlkOiAxKiosIHY6IClgXCJdXG4gICAgNihbXCJgKiM5MTtSU3ltYm9sIzkzOyogKiphKipcbiAgICAgICoyLjgqICgqKmlkOiA2KiopYFwiXSlcbiAgICA3e3tcImAqIzkxO1JOdW1iZXIjOTM7KiAqKjEqKlxuICAgICAgKjIuMTIqICgqKmlkOiA3KiopYFwifX1cbiAgICA4W1tcImAqIzkxO1JCaW5hcnlPcCM5MzsqIGJhc2UjNTg7IzU4OyoqIzQzOyoqXG4gICAgICAqMi44LTEyKiAoKippZDogOCoqKVxuICAgIGFyZzogKDYsIDcpYFwiXV1cbiAgICA1W1wiYCojOTE7UlN5bWJvbCM5MzsqICoqYioqXG4gICAgICAqMi4zKiAoKippZDogNSoqLCB2OiA4KWBcIl1cbiAgICA5W1tcImAqIzkxO1JCaW5hcnlPcCM5MzsqIGJhc2UjNTg7IzU4OyoqIzYwOyM0NTsqKlxuICAgICAgKjIuMy0xMiogKCoqaWQ6IDkqKilcbiAgICBhcmc6ICg1LCA4KWBcIl1dXG4gICAgMTAoW1wiYCojOTE7UlN5bWJvbCM5MzsqICoqYioqXG4gICAgICAqMy4zKiAoKippZDogMTAqKilgXCJdKVxuICAgIDEgLS4tPnxcImZsb3dcInwgNlxuICAgIGxpbmtTdHlsZSAwIHN0cm9rZTpncmF5LGNvbG9yOmdyYXk7XG4gICAgNiAtLT58XCJyZWFkc1wifCAxXG4gICAgNiAtLi0+fFwiZmxvd1wifCA3XG4gICAgbGlua1N0eWxlIDIgc3Ryb2tlOmdyYXksY29sb3I6Z3JheTtcbiAgICA3IC0uLT58XCJmbG93XCJ8IDhcbiAgICBsaW5rU3R5bGUgMyBzdHJva2U6Z3JheSxjb2xvcjpncmF5O1xuICAgIDggLS0+fFwicmVhZHMsIGFyZ1wifCA2XG4gICAgOCAtLT58XCJyZWFkcywgYXJnXCJ8IDdcbiAgICA4IC0uLT58XCJmbG93XCJ8IDVcbiAgICBsaW5rU3R5bGUgNiBzdHJva2U6Z3JheSxjb2xvcjpncmF5O1xuICAgIDUgLS0+fFwiZGVmaW5lZC1ieSwgZmxvd1wifCA5XG4gICAgNSAtLT58XCJkZWZpbmVkLWJ5XCJ8IDhcbiAgICA5IC0tPnxcInJlYWRzLCBhcmdcInwgOFxuICAgIDkgLS0+fFwicmV0dXJucywgYXJnXCJ8IDVcbiAgICA5IC0uLT58XCJmbG93XCJ8IDEwXG4gICAgbGlua1N0eWxlIDExIHN0cm9rZTpncmF5LGNvbG9yOmdyYXk7XG4gICAgMTAgLS0+fFwicmVhZHNcInwgNSIsIm1lcm1haWQiOiJ7XCJhdXRvU3luY1wiOnRydWV9In0=)

<details> <summary style="color:gray">Show Detailed Results as Json</summary>

The analysis ran (including parsing and normalization and the query) within the generation environment.

The JSON contains the ids of the nodes in question (see the [Interface](https://github.com/flowr-analysis/flowr/wiki/Interface) wiki page).

```json
{"provenance":{".meta":{},"results":{"3@b":[10,5,8,7,6,1,9]}},".meta":{}}
```

</details>

</details>

<details>

<summary style="color:gray">Implementation Details</summary>

The Provenance Query is executed by <a href="https://github.com/flowr-analysis/flowr/tree/main/src/queries/catalog/provenance-query/provenance-query-format.ts#L15"><code><span title="Execute a provenance query collection, Dataflow.provenance">executeProvenanceQuery</span></code></a>.

</details>