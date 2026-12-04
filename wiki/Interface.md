_<span title="an overview of flowR's interface">Generated</span> from '[wiki-interface.ts](https://github.com/flowr-analysis/flowr/tree/main/src/documentation/wiki-interface.ts "src/documentation/wiki-interface.ts")' on 2026-12-04, 08:17:41 UTC (v2.17.20, R v4.6.2), do not edit directly._

Although far from being as detailed as the in-depth explanation of [_flowR_](https://github.com/flowr-analysis/flowr/wiki/Core),
this wiki page explains how to interface with _flowR_ in more detail.
In general, command line arguments and other options provide short descriptions on hover over.

* [💻 Using the REPL](#using-the-repl)
* [⚙️ Configuring FlowR](#configuring-flowr)
* [⚒️ Writing Code](#writing-code)
* [💬 Communicating with the Server](#communicating-with-the-server)

<a id='using-the-repl'></a>
## 💻 Using the REPL

> [!NOTE]
> To execute arbitrary R commands with a repl request, _flowR_ has to be started explicitly with <span title="Description (Command Line Argument): Allow to access the underlying R session when using flowR (security warning: this allows the execution of arbitrary R code!)">`--r-session-access`</span>.
> Please be aware that this introduces a security risk and note that this relies on the [`r-shell` engine](https://github.com/flowr-analysis/flowr/wiki/Engines) .

Although primarily meant for users to explore,
there is nothing which forbids calling _flowR_ as a subprocess to use standard-in, -output, and -error
for communication (although you can access the REPL using the server as well,
with the [REPL Request](#message-request-repl-execution) message).

The read-eval-print loop&nbsp;(REPL) works relatively simple.
You can submit an expression (using <kbd>Enter</kbd>),
which is interpreted as an R&nbsp;expression by default but interpreted as a *command* if it starts with a colon (`:`).
The best command to get started with the REPL is <span title="Description (Repl Command): Show help information (aliases: :h, :?)">`:help`</span>.
Besides, you can leave the REPL either with the command <span title="Description (Repl Command): End the repl (aliases: :q, :exit)">`:quit`</span> or by pressing <kbd>Ctrl</kbd>+<kbd>C</kbd> twice.
When writing a *command*, you may press <kbd>Tab</kbd> to get a list of completions, if available.
Multiple commands can be entered in a single line by separating them with a semicolon (`;`), e.g. `:parse "x<-2"; :df*`.
If a command is given without R code, the REPL will re-use R code given in a previous command.
The prior example will hence return first the parsed AST of the program and then the dataflow graph for `"x <- 2"`.

> [!NOTE]
> If you develop flowR, you may want to launch the repl using the `npm run main-dev` command, this way, you get a non-minified version of flowR with debug information and hot-reloading of source files.

<details>
<summary>Available Commands</summary>

We currently offer the following commands (this with a `[*]` suffix are available with and without the star):

| Command | Description |
| ------- | ----------- |
| **<span title="Description (Repl Command): End the repl (aliases: :q, :exit)">:quit</span>** | End the repl (aliases: **:<span title="Alias of ':quit'. End the repl">q</span>**, **:<span title="Alias of ':quit'. End the repl">exit</span>**) |
| **<span title="Description (Repl Command): Execute the given code as R code. This requires the `--r-session-access` flag to be set and requires the r-shell engine. (aliases: :e, :r)">:execute</span>** | Execute the given code as R code. This requires the `--r-session-access` flag to be set and requires the r-shell engine. (aliases: **:<span title="Alias of ':execute'. Execute the given code as R code. This requires the `--r-session-access` flag to be set and requires the r-shell engine.">e</span>**, **:<span title="Alias of ':execute'. Execute the given code as R code. This requires the `--r-session-access` flag to be set and requires the r-shell engine.">r</span>**) |
| **<span title="Description (Repl Command): Get mermaid code for the control-flow graph of R code (aliases: :cfg, :cf)">:controlflow[*]</span>** | Get mermaid code for the control-flow graph of R code (star: Returns the URL to mermaid.live) (aliases: **:<span title="Alias of ':controlflow'. Get mermaid code for the control-flow graph of R code">cfg</span>**, **:<span title="Alias of ':controlflow'. Get mermaid code for the control-flow graph of R code">cf</span>**) |
| **<span title="Description (Repl Command): Get mermaid code for the control-flow graph with basic blocks (aliases: :cfgb, :cfb)">:controlflowbb[*]</span>** | Get mermaid code for the control-flow graph with basic blocks (star: Returns the URL to mermaid.live) (aliases: **:<span title="Alias of ':controlflowbb'. Get mermaid code for the control-flow graph with basic blocks">cfgb</span>**, **:<span title="Alias of ':controlflowbb'. Get mermaid code for the control-flow graph with basic blocks">cfb</span>**) |
| **<span title="Description (Repl Command): Get mermaid code for the dataflow graph (aliases: :d, :df)">:dataflow[*]</span>** | Get mermaid code for the dataflow graph (star: Returns the URL to mermaid.live) (aliases: **:<span title="Alias of ':dataflow'. Get mermaid code for the dataflow graph">d</span>**, **:<span title="Alias of ':dataflow'. Get mermaid code for the dataflow graph">df</span>**) |
| **<span title="Description (Repl Command): Get mermaid code for the normalized AST of R code (aliases: :n)">:normalize[*]</span>** | Get mermaid code for the normalized AST of R code (star: Returns the URL to mermaid.live) (alias: **:<span title="Alias of ':normalize'. Get mermaid code for the normalized AST of R code">n</span>**) |
| **<span title="Description (Repl Command): Get mermaid code for the simplified dataflow graph (aliases: :ds, :dfs)">:dataflowsimple[*]</span>** | Get mermaid code for the simplified dataflow graph (star: Returns the URL to mermaid.live) (aliases: **:<span title="Alias of ':dataflowsimple'. Get mermaid code for the simplified dataflow graph">ds</span>**, **:<span title="Alias of ':dataflowsimple'. Get mermaid code for the simplified dataflow graph">dfs</span>**) |
| **<span title="Description (Repl Command): Inspect and extend the signature database: `query` (identical to :query @signature), `info <name>` for where a function comes from (identical to :query @function-info), `add <path>` to mount another database/source, `download` to fetch the full-history database. (aliases: :sig)">:signature</span>** | Inspect and extend the signature database: `query` (identical to :query @signature), `info <name>` for where a function comes from (identical to :query @function-info), `add <path>` to mount another database/source, `download` to fetch the full-history database. (alias: **:<span title="Alias of ':signature'. Inspect and extend the signature database: `query` (identical to :query @signature), `info <name>` for where a function comes from (identical to :query @function-info), `add <path>` to mount another database/source, `download` to fetch the full-history database.">sig</span>**) |
| **<span title="Description (Repl Command): Just calculates the DFG, but only prints summary info (aliases: :d#, :df#)">:dataflowsilent</span>** | Just calculates the DFG, but only prints summary info (aliases: **:<span title="Alias of ':dataflowsilent'. Just calculates the DFG, but only prints summary info">d#</span>**, **:<span title="Alias of ':dataflowsilent'. Just calculates the DFG, but only prints summary info">df#</span>**) |
| **<span title="Description (Repl Command): Prints ASCII Art of the parsed, unmodified AST (aliases: :p)">:parse</span>** | Prints ASCII Art of the parsed, unmodified AST (alias: **:<span title="Alias of ':parse'. Prints ASCII Art of the parsed, unmodified AST">p</span>**) |
| **<span title="Description (Repl Command): Prints the version of flowR as well as the current version of R">:version</span>** | Prints the version of flowR as well as the current version of R
| **<span title="Description (Repl Command): Query the given R code (use 'help' for more information)">:query[*]</span>** | Query the given R code (use 'help' for more information) (star: Similar to query, but returns the output in json format.)
| **<span title="Description (Repl Command): Returns an ASCII representation of the dataflow graph (aliases: :df!)">:dataflowascii</span>** | Returns an ASCII representation of the dataflow graph (alias: **:<span title="Alias of ':dataflowascii'. Returns an ASCII representation of the dataflow graph">df!</span>**) |
| **<span title="Description (Repl Command): Returns summarization stats for the normalized AST (aliases: :n#)">:normalize#</span>** | Returns summarization stats for the normalized AST (alias: **:<span title="Alias of ':normalize#'. Returns summarization stats for the normalized AST">n#</span>**) |
| **<span title="Description (Repl Command): Show help information (aliases: :h, :?)">:help</span>** | Show help information (aliases: **:<span title="Alias of ':help'. Show help information">h</span>**, **:<span title="Alias of ':help'. Show help information">?</span>**) |

</details>

> [!TIP]
> 
> As indicated by the examples before, all REPL commands that operate on code keep track of the state.
> Hence, if you run a command like <span title="Description (Repl Command, starred version): Returns the URL to mermaid.live; Base Command: Get mermaid code for the dataflow graph (aliases: :d*, :df*)">`:dataflow*`</span> without providing R code,
> the REPL will re-use the R code provided in a previous command.
> Likewise, doing this will benefit from incrementality!
> If you request the dataflow graph with `:df* x <- 2 * y` and then want to see the parsed AST with `:parse`,
> the REPL will re-use previously obtained information and not re-parse the code again.
> 		

Generally, many commands offer shortcut versions in the REPL. Many queries, for example, offer a shortened format (see the example below).
Of special note, the [Config Query](https://github.com/flowr-analysis/flowr/wiki/%5BQuery%5D-Config)
can be used to also modify the currently active configuration of _flowR_ within the REPL (see the [wiki page](https://github.com/flowr-analysis/flowr/wiki/%5BQuery%5D-Config) for more information).

### Example: Retrieving the Dataflow Graph

To retrieve a URL to the [mermaid](https://mermaid.js.org/) diagram of the dataflow of a given expression,
use <span title="Description (Repl Command, starred version): Returns the URL to mermaid.live; Base Command: Get mermaid code for the dataflow graph (aliases: :d*, :df*)">`:dataflow*`</span> (or <span title="Description (Repl Command): Get mermaid code for the dataflow graph (aliases: :d, :df)">`:dataflow`</span> to get the mermaid code in the cli):

```shell
$ docker run -it --rm eagleoutice/flowr # or npm run flowr 
flowR repl v2.17.20, R grammar v14 (tree-sitter engine)
R> :dataflow* y <- 1 + x
```

<details>
<summary style='color:gray'>Output</summary>

```text
https://mermaid.live/view#base64:eyJjb2RlIjoiZmxvd2NoYXJ0IFREXG4gICAgMXt7XCJgKiM5MTtSTnVtYmVyIzkzOyogKioxKipcbiAgICAgICoxLjYqICgqKmlkOiAxKiopYFwifX1cbiAgICAyKFtcImAqIzkxO1JTeW1ib2wjOTM7KiAqKngqKlxuICAgICAgKjEuMTAqICgqKmlkOiAyKiopYFwiXSlcbiAgICAzW1tcImAqIzkxO1JCaW5hcnlPcCM5MzsqIGJhc2UjNTg7IzU4OyoqIzQzOyoqXG4gICAgICAqMS42LTEwKiAoKippZDogMyoqKVxuICAgIGFyZzogKDEsIDIpYFwiXV1cbiAgICBidWlsdC1pbjpfNDNfW1wiYEJ1aWx0LUluOlxuIzQzO2BcIl1cbiAgICBzdHlsZSBidWlsdC1pbjpfNDNfIHN0cm9rZTpncmF5LGZpbGw6Z3JheSxzdHJva2Utd2lkdGg6MnB4LG9wYWNpdHk6Ljg7XG4gICAgMFtcImAqIzkxO1JTeW1ib2wjOTM7KiAqKnkqKlxuICAgICAgKjEuMSogKCoqaWQ6IDAqKiwgdjogMylgXCJdXG4gICAgNFtbXCJgKiM5MTtSQmluYXJ5T3AjOTM7KiBiYXNlIzU4OyM1ODsqKiM2MDsjNDU7KipcbiAgICAgICoxLjEtMTAqICgqKmlkOiA0KiopXG4gICAgYXJnOiAoMCwgMylgXCJdXVxuICAgIGJ1aWx0LWluOl82MF8tW1wiYEJ1aWx0LUluOlxuIzYwOyM0NTtgXCJdXG4gICAgc3R5bGUgYnVpbHQtaW46XzYwXy0gc3Ryb2tlOmdyYXksZmlsbDpncmF5LHN0cm9rZS13aWR0aDoycHgsb3BhY2l0eTouODtcbiAgICAxIC0uLT58XCJmbG93XCJ8IDJcbiAgICBsaW5rU3R5bGUgMCBzdHJva2U6Z3JheSxjb2xvcjpncmF5O1xuICAgIDIgLS4tPnxcImZsb3dcInwgM1xuICAgIGxpbmtTdHlsZSAxIHN0cm9rZTpncmF5LGNvbG9yOmdyYXk7XG4gICAgMyAtLT58XCJyZWFkcywgYXJnXCJ8IDFcbiAgICAzIC0tPnxcInJlYWRzLCBhcmdcInwgMlxuICAgIDMgLS4tPnxcImZsb3dcInwgMFxuICAgIGxpbmtTdHlsZSA0IHN0cm9rZTpncmF5LGNvbG9yOmdyYXk7XG4gICAgMyAtLi0+fFwicmVhZHMsIGNhbGxzXCJ8IGJ1aWx0LWluOl80M19cbiAgICBsaW5rU3R5bGUgNSBzdHJva2U6Z3JheTtcbiAgICAwIC0tPnxcImRlZmluZWQtYnksIGZsb3dcInwgNFxuICAgIDAgLS0+fFwiZGVmaW5lZC1ieVwifCAzXG4gICAgNCAtLT58XCJyZWFkcywgYXJnXCJ8IDNcbiAgICA0IC0tPnxcInJldHVybnMsIGFyZ1wifCAwXG4gICAgNCAtLi0+fFwicmVhZHMsIGNhbGxzXCJ8IGJ1aWx0LWluOl82MF8tXG4gICAgbGlua1N0eWxlIDEwIHN0cm9rZTpncmF5OyIsIm1lcm1haWQiOiJ7XCJhdXRvU3luY1wiOnRydWV9In0=
```

Retrieve the dataflow graph of the expression `y <- 1 + x`. It looks like this:

```mermaid
flowchart LR
    1{{"`*#91;RNumber#93;* **1**
      *1.6* (**id: 1**)`"}}
    2(["`*#91;RSymbol#93;* **x**
      *1.10* (**id: 2**)`"])
    3[["`*#91;RBinaryOp#93;* base#58;#58;**#43;**
      *1.6-10* (**id: 3**)
    arg: (1, 2)`"]]
    built-in:_43_["`Built-In:
#43;`"]
    style built-in:_43_ stroke:gray,fill:gray,stroke-width:2px,opacity:.8;
    0["`*#91;RSymbol#93;* **y**
      *1.1* (**id: 0**, v: 3)`"]
    4[["`*#91;RBinaryOp#93;* base#58;#58;**#60;#45;**
      *1.1-10* (**id: 4**)
    arg: (0, 3)`"]]
    built-in:_60_-["`Built-In:
#60;#45;`"]
    style built-in:_60_- stroke:gray,fill:gray,stroke-width:2px,opacity:.8;
    1 -.->|"flow"| 2
    linkStyle 0 stroke:gray,color:gray;
    2 -.->|"flow"| 3
    linkStyle 1 stroke:gray,color:gray;
    3 -->|"reads, arg"| 1
    3 -->|"reads, arg"| 2
    3 -.->|"flow"| 0
    linkStyle 4 stroke:gray,color:gray;
    3 -.->|"reads, calls"| built-in:_43_
    linkStyle 5 stroke:gray;
    0 -->|"defined-by, flow"| 4
    0 -->|"defined-by"| 3
    4 -->|"reads, arg"| 3
    4 -->|"returns, arg"| 0
    4 -.->|"reads, calls"| built-in:_60_-
    linkStyle 10 stroke:gray;
```

<details>

<summary style="color:gray">R Code of the Dataflow Graph</summary>

The analysis ran (parse and normalize with the [tree-sitter](https://github.com/flowr-analysis/flowr/wiki/Engines) engine) in the generation environment. No [signature database](https://github.com/flowr-analysis/flowr/wiki/Signature-Database) is mounted, so `library()` attaches no exports (base-R names are still qualified, e.g., `stats::acf`). 
We encountered no unknown side effects during the analysis.

```r
y <- 1 + x
```

</details>

</details>

For small graphs like this, <span title="Description (Repl Command): Returns an ASCII representation of the dataflow graph (aliases: :df!)">`:dataflowascii`</span> also provides an ASCII representation directly in the REPL:

```shell
$ docker run -it --rm eagleoutice/flowr # or npm run flowr 
flowR repl v2.17.20, R grammar v14 (tree-sitter engine)
R> :df! y <- 1 + x
```

<details open>
<summary style='color:gray'>Output</summary>

```text
                        v<0>v
 c<4>c──────────────────| y |
 |<- |     ┌────────────v---v
 c---c     │
    │   c<3>c   0<1>0
    └───| + |───| 1 |───u<2>u
        c---c   0---0   | x |
           └────────────u---u
Edges:
3 -> 1: reads, arg          3 -> 2: reads, arg
3 -> 0: flows-to            1 -> 2: flows-to
2 -> 3: flows-to            4 -> 3: reads, arg
4 -> 0: returns, arg        0 -> 4: defined-by, flows-to
0 -> 3: defined-by
```

Retrieve the dataflow graph of the expression `y <- 1 + x` as ASCII art.

</details>

For the slicing with <span title="Description (Repl Command): Static backwards executable slicer for R">`:slicer`</span>, you have access to the same [magic comments](#slice-magic-comments) as with the [slice request](#message-request-slice).
Pass `--inline` to splice resolvable `source()` calls into the reconstruction so the slice is a single self-contained R text (the same as the static slice query's `inlineSources` flag).
See `--help` for more flags!

### Example: Interfacing with the File System

Many commands that allow for an R-expression (like <span title="Description (Repl Command, starred version): Returns the URL to mermaid.live; Base Command: Get mermaid code for the dataflow graph (aliases: :d*, :df*)">`:dataflow*`</span>) allow for a file as well
if the argument starts with `file://`.
If you are working from the root directory of the _flowR_ repository, the following gives you the parsed AST of the example file using the <span title="Description (Repl Command): Prints ASCII Art of the parsed, unmodified AST (aliases: :p)">`:parse`</span> command:

> **Watch mode**: Replace `file://` with `watch://` to enter watch mode.
> flowR runs the command immediately and then re-runs it every time the file (or any file inside the folder) changes.
> Enter any other command to leave watch mode.
> For example: `:df watch://analysis.R`

```shell
$ docker run -it --rm eagleoutice/flowr # or npm run flowr 
flowR repl v2.17.20, R grammar v14 (tree-sitter engine)
R> :parse file://test/testfiles/example.R
```

<details>
<summary style='color:gray'>Output</summary>

```text
File: test/testfiles/example.R

program
├ binaryoperator
│ ├ identifier "sum" (1:1─4)
│ ├ <- "<-" (1:5─7)
│ ╰ float "0" (1:8─9)
├ binaryoperator
│ ├ identifier "product" (2:1─8)
│ ├ <- "<-" (2:9─11)
│ ╰ float "1" (2:12─13)
├ binaryoperator
│ ├ identifier "w" (3:1─2)
│ ├ <- "<-" (3:3─5)
│ ╰ float "7" (3:6─7)
├ binaryoperator
│ ├ identifier "N" (4:1─2)
│ ├ <- "<-" (4:3─5)
│ ╰ float "10" (4:6─8)
├ forstatement
│ ├ for "for" (6:1─4)
│ ├ ( "(" (6:5─6)
│ ├ identifier "i" (6:6─7)
│ ├ in "in" (6:8─10)
│ ├ binaryoperator
│ │ ├ float "1" (6:11─12)
│ │ ├ : ":" (6:12─13)
│ │ ╰ parenthesizedexpression
│ │   ├ ( "(" (6:13─14)
│ │   ├ binaryoperator
│ │   │ ├ identifier "N" (6:14─15)
│ │   │ ├ - "-" (6:15─16)
│ │   │ ╰ float "1" (6:16─17)
│ │   ╰ ) ")" (6:17─18)
│ ├ ) ")" (6:18─19)
│ ╰ bracedexpression
│   ├ { "{" (6:20─21)
│   ├ binaryoperator
│   │ ├ identifier "sum" (7:3─6)
│   │ ├ <- "<-" (7:7─9)
│   │ ╰ binaryoperator
│   │   ├ binaryoperator
│   │   │ ├ identifier "sum" (7:10─13)
│   │   │ ├ + "+" (7:14─15)
│   │   │ ╰ identifier "i" (7:16─17)
│   │   ├ + "+" (7:18─19)
│   │   ╰ identifier "w" (7:20─21)
│   ├ binaryoperator
│   │ ├ identifier "product" (8:3─10)
│   │ ├ <- "<-" (8:11─13)
│   │ ╰ binaryoperator
│   │   ├ identifier "product" (8:14─21)
│   │   ├  "" (8:22─23)
│   │   ╰ identifier "i" (8:24─25)
│   ╰ } "}" (9:1─2)
├ call
│ ├ identifier "cat" (11:1─4)
│ ╰ arguments
│   ├ ( "(" (11:4─5)
│   ├ argument
│   │ ╰ string
│   │   ├ stringopen "\"" (11:5─6)
│   │   ├ stringcontent "Sum:" (11:6─10)
│   │   ╰ stringclose "\"" (11:10─11)
│   ├ comma "," (11:11─12)
│   ├ argument
│   │ ╰ identifier "sum" (11:13─16)
│   ├ comma "," (11:16─17)
│   ├ argument
│   │ ╰ string
│   │   ├ stringopen "\"" (11:18─19)
│   │   ├ stringcontent
│   │   │ ╰ escapesequence "\\n" (11:19─21)
│   │   ╰ stringclose "\"" (11:21─22)
│   ╰ ) ")" (11:22─23)
╰ call
  ├ identifier "cat" (12:1─4)
  ╰ arguments
    ├ ( "(" (12:4─5)
    ├ argument
    │ ╰ string
    │   ├ stringopen "\"" (12:5─6)
    │   ├ stringcontent "Product:" (12:6─14)
    │   ╰ stringclose "\"" (12:14─15)
    ├ comma "," (12:15─16)
    ├ argument
    │ ╰ identifier "product" (12:17─24)
    ├ comma "," (12:24─25)
    ├ argument
    │ ╰ string
    │   ├ stringopen "\"" (12:26─27)
    │   ├ stringcontent
    │   │ ╰ escapesequence "\\n" (12:27─29)
    │   ╰ stringclose "\"" (12:29─30)
    ╰ ) ")" (12:30─31)
```

Retrieve the parsed AST of the example file.

<details>

<summary>File Content</summary>

```r
sum <- 0
product <- 1
w <- 7
N <- 10

for (i in 1:(N-1)) {
  sum <- sum + i + w
  product <- product * i
}

cat("Sum:", sum, "\n")
cat("Product:", product, "\n")
```

</details>

As _flowR_ directly transforms this AST the output focuses on being human-readable instead of being machine-readable.
		
</details>

### Example: Run a Query

You can run any query supported by _flowR_ using the <span title="Description (Repl Command): Query the given R code (use 'help' for more information)">`:query`</span> command.
For example, to obtain the shapes of all data frames in a given piece of code, you can run:

```shell
$ docker run -it --rm eagleoutice/flowr # or npm run flowr 
flowR repl v2.17.20, R grammar v14 (tree-sitter engine)
R> :query @absint df-shape "x <- data.frame(a = 1:10, b = 1:10)\ny <- x$a"
```

<details open>
<summary style='color:gray'>Output</summary>

```text
Query: absint (3 ms)
   ╰ $12: (colnames: [{"a", "b"}, {}], cols: [2, 2], rows: [10, 10])
   ╰ $0: (colnames: [{"a", "b"}, {}], cols: [2, 2], rows: [10, 10])
```

Retrieve the shapes of all data frames in the given code.

</details>

To run the linter on a file, you can use (in this example, we just issue the `dead-code` linter on a small piece of code):

```shell
$ docker run -it --rm eagleoutice/flowr # or npm run flowr 
flowR repl v2.17.20, R grammar v14 (tree-sitter engine)
R> :query @linter rules:dead-code "if(FALSE) x <- 2"
```

<details open>
<summary style='color:gray'>Output</summary>

```text
Query: linter (7 ms)
   ╰ Dead Code (dead-code):
       ╰ certain:
           ╰ Code at 1.11-16 (1 quick fix(es) available)
```

Run the linter on the given code, with only the `dead-code` rule enabled.

</details>

For more information on the available queries, please check out the [Query API](https://github.com/flowr-analysis/flowr/wiki/Query-API).

<a id='configuring-flowr'></a>
## ⚙️ Configuring FlowR

When running _flowR_, you may want to specify some behaviors with a dedicated configuration file.
By default, flowR looks for a file named `flowr.json` in the current working directory (or any higher directory).
You can also specify a different file with <span title="Description (Command Line Argument): The name of the configuration file to use">`--config-file`</span> or pass the configuration inline using <span title="Description (Command Line Argument): The flowR configuration to use, as a JSON string">`--config-json`</span>.
A `flowr.json` found this way belongs to the analyzed project, so flowR ignores its options that decide what flowR executes or loads
(`defaultPlugins.*.1`, `repl.plugins.*.1`, `engines.*.wasmPath`, `engines.*.treeSitterWasmPath`, `engines.*.rPath`, `solver.sigdb.additionalPaths`, `solver.sigdb.downloadRepo`, `solver.sigdb.autoSync`, `solver.sigdb.installedLibrary.paths`, `solver.sigdb.onDemand.enabled`, `solver.sigdb.onDemand.repositories`, `solver.sigdb.onDemand.cranMirror`, `solver.sigdb.onDemand.bioconductorMirror`, `solver.sigdb.onDemand.cacheDir`, `solver.instrument.dataflowExtractors`),
unless you pass <span title="Description (Command Line Argument): Keep the security-sensitive options (e.g., the R executable) of the flowr.json found in the working directory or a parent. Only use this for projects you trust.">`--trust-config`</span>.
To analyze code you do not trust, use the secure mode (<span title="Description (Command Line Argument): Run in secure mode for analyzing untrusted code: flowR does not start R (or any other process), does not access the network, does not search for project configs, and ignores security-sensitive options in every config. Cannot be disabled once enabled. Can also be enabled with the environment variable {italic FLOWR_SECURE_MODE=1}.">`--secure`</span>, see the [security policy](https://github.com/flowr-analysis/flowr/blob/main/.github/SECURITY.md)).
To inspect the current configuration, you can run flowr with the <span title="Description (Command Line Argument): Run with verbose logging (will be passed to the corresponding script)">`--verbose`</span> flag, or use the `config` [Query](https://github.com/flowr-analysis/flowr/wiki/Query-API).
Within the REPL this works by running the following:

```shell
:query @config
```

To work with the <a href="https://github.com/flowr-analysis/flowr/tree/main/src/config.ts#L160"><code>FlowrConfig</code></a> you can use the provided helper objects alongside its methods like
<a href="https://github.com/flowr-analysis/flowr/tree/main/src/config.ts#L1028"><code><span title="Creates a new flowr config that has the updated values.">FlowrConfig::<b>amend</b></span></code></a>.
The schema below documents every option; the ones you most likely want are:

- <a href="https://github.com/flowr-analysis/flowr/wiki/Interface#configuring-flowr" title="Configuration Option (boolean): Whether source calls should be ignored, causing {@link processSourceCall}&#39;s behavior to be skipped.">ignoreSourceCalls</a>: ignore source calls when analyzing the code, i.e., ignore the inclusion of other files.
- <a href="https://github.com/flowr-analysis/flowr/wiki/Interface#configuring-flowr" title="Configuration Option (boolean): Whether load calls should be ignored, causing {@link processLoadCall}&#39;s behavior to be skipped.">ignoreLoadCalls</a>: ignore load calls when analyzing the code, i.e., ignore the loading of r-data files.
- <a href="https://github.com/flowr-analysis/flowr/wiki/Interface#configuring-flowr" title="Configuration Option (object): Do you want to overwrite (parts) of the builtin definition?">semantics.environment.overwriteBuiltIns</a>: overwrite _flowR_'s handling of built-in functions, or clear the preset definitions entirely.
  See [Configure BuiltIn Semantics](#configure-builtin-semantics) for more information.
- <a href="https://github.com/flowr-analysis/flowr/wiki/Interface#configuring-flowr" title="Configuration Option (boolean): Whether calls drawing on a graphics device (e.g., `plot`) count as writing to it, which the ambient state queries then report.">semantics.ambient.drawingWritesDevice</a>: whether calls drawing on a graphics device (e.g., `plot`) count as writing the device in the ambient state queries.
- <a href="https://github.com/flowr-analysis/flowr/wiki/Interface#configuring-flowr" title="Configuration Option (boolean): Whether a sourced file flowR cannot read may bind S3/S4 methods that later calls dispatch to. This is sound, but chains every later call that may dispatch, so it is off by default.">solver.resolveSource.unseenMethods</a>: whether a sourced file _flowR_ cannot read may bind S3/S4 methods that later calls dispatch to (sound, but chains every such call, off by default).
- <a href="https://github.com/flowr-analysis/flowr/wiki/Interface#configuring-flowr" title="Configuration Option (string): How to resolve variables and their values. (one of &quot;disabled&quot;, &quot;alias&quot;, &quot;builtin&quot;)">solver.variables</a>: how to resolve variables and their values (`disabled`, `alias`, `builtin`).
- <a href="https://github.com/flowr-analysis/flowr/wiki/Interface#configuring-flowr" title="Configuration Option (array): The engine or set of engines to use for interacting with R code. An empty array means all available engines will be used.">engines</a> and <a href="https://github.com/flowr-analysis/flowr/wiki/Interface#configuring-flowr" title="Configuration Option (string): The default engine to use for interacting with R code. If this is undefined, an arbitrary engine from the specified list will be used. (one of &quot;tree-sitter&quot;, &quot;r-shell&quot;)">defaultEngine</a>: the engines used to interact with R code, see the [Engines wiki page](https://github.com/flowr-analysis/flowr/wiki/Engines).
- <a href="https://github.com/flowr-analysis/flowr/wiki/Interface#configuring-flowr" title="Configuration Option (array): Files a framework loads on its own, without any source() call (e.g. global.R in a shiny app), in the order they are loaded; flowR orders the matching project files accordingly and analyzes them as one program. Entries are case-insensitive globs matched against the file path, a plain name matches any file with that name, and entries matching no project file are warned about. Usually set per project kind via specializeConfig.">project.implicitSources</a>: the files a framework loads without any `source()` call, in the order in which they are
  loaded. Entries are globs (e.g. `R/*.R`) matched against the file path ignoring capitalization; one matching no file is reported.
- <a href="https://github.com/flowr-analysis/flowr/wiki/Interface#configuring-flowr" title="Configuration Option (object): Overwrite (parts of) the configuration depending on the project kind flowR detects, e.g. to give a shiny app its implicit sources.">specializeConfig</a>: overwrite (parts of) the configuration depending on the kind of project _flowR_ detects
  (e.g. `shiny-app`), which is how a shiny app gets its implicit sources by default. What you configure directly wins.
- <a href="https://github.com/flowr-analysis/flowr/wiki/Interface#configuring-flowr" title="Configuration Option (string): Overwrite the project kind flowR would otherwise infer from the analyzed files, e.g. when auto-detection guesses wrong. (one of &quot;package&quot;, &quot;script&quot;, &quot;shiny-app&quot;, &quot;notebook&quot;, &quot;project&quot;, &quot;unknown&quot;)">project.useProjectType</a>: skip that detection and force a project kind yourself, when auto-detection guesses wrong.
- <a href="https://github.com/flowr-analysis/flowr/wiki/Interface#configuring-flowr" title="Configuration Option (array): The default plugins to load when creating a new instance of FlowrAnalyzer">defaultPlugins</a> and <a href="https://github.com/flowr-analysis/flowr/wiki/Interface#configuring-flowr" title="Configuration Option (array): The plugins to load in REPL mode">repl.plugins</a>: the plugins to load for a new <a href="https://github.com/flowr-analysis/flowr/tree/main/src/project/flowr-analyzer.ts#L237"><code><span title="Central class for conducting analyses with FlowR. Use the FlowrAnalyzerBuilder to create a new instance. If you want the original pattern of creating a pipeline and running all steps, you can still do this with FlowrAnalyzer#runFull . To inspect the context of the analyzer, use FlowrAnalyzer#inspectContext (if you are a plugin and need to modify it, use FlowrAnalyzer#context instead).">FlowrAnalyzer</span></code></a> and in the REPL
  (use `flowr:default` to reference the former).

So you can configure _flowR_ by adding a file like the following:

<details>

<summary>Example Configuration File</summary>

```json
{
  "ignoreSourceCalls": true,
  "ignoreLoadCalls": true,
  "semantics": {
    "environment": {
      "overwriteBuiltIns": {
        "definitions": [
          {
            "type": "function",
            "names": [
              "foo"
            ],
            "processor": "builtin:assign",
            "config": {}
          }
        ]
      }
    }
  },
  "defaultPlugins": [
    "file:description",
    "versions:description"
  ],
  "repl": {
    "quickStats": false,
    "dfProcessorHeat": false,
    "hints": true,
    "plugins": [
      "flowr:default"
    ]
  },
  "project": {
    "resolveUnknownPathsOnDisk": true,
    "implicitSources": [
      "global.R",
      "app.R"
    ]
  },
  "notebook": {
    "inlineCells": "block",
    "runsPerCell": {
      "code": "once",
      "inline": "once"
    },
    "moves": "any",
    "countedOrders": 256,
    "countedStates": 200000,
    "shownOrders": 4,
    "downloadedOrders": 100000,
    "orderSearchSeconds": 5,
    "estimateProbes": 1000
  },
  "linter": {
    "disabledRules": []
  },
  "specializeConfig": {
    "shiny-app": {
      "project": {
        "implicitSources": [
          "global.R",
          "ui.R",
          "server.R",
          "app.R"
        ]
      }
    }
  },
  "engines": [
    {
      "type": "r-shell"
    }
  ],
  "solver": {
    "variables": "alias",
    "evalStrings": true,
    "trackEnvironments": true,
    "sigdb": {
      "enabled": true,
      "loadProjectDependencies": true,
      "eagerlyLoad": false,
      "eagerlyLoadExports": false,
      "linkBaseR": false,
      "linkDescriptionDependencies": false
    },
    "resolveSource": {
      "dropPaths": "no",
      "ignoreCapitalization": true,
      "inferWorkingDirectory": "active-script",
      "searchPath": []
    },
    "instrument": {},
    "slicer": {
      "threshold": 50
    }
  },
  "abstractInterpretation": {
    "wideningThreshold": 4,
    "followCalls": true,
    "dataFrame": {
      "maxColNames": 20,
      "readLoadedData": {
        "readExternalFiles": true,
        "maxReadLines": 1000000
      }
    }
  },
  "incremental": {
    "alwaysIncremental": false,
    "parsing": {
      "activated": false,
      "heuristics": {
        "activated": true,
        "mtime": true,
        "linesFrom": 500,
        "bytesFrom": 50000,
        "alwaysWithEdits": false,
        "minFiles": 1
      }
    },
    "dataflow": {
      "reuse": true,
      "activated": false,
      "checkpoints": 2,
      "minStatements": 0
    }
  },
  "gas": {
    "thresholds": {
      "memory": {
        "problematic": 0.7,
        "critical": 0.9
      },
      "timeMs": {
        "problematic": 100000,
        "critical": 120000
      }
    },
    "features": {}
  }
}
```

</details>

<details>
<a id='configure-builtin-semantics'></a>
<summary>Configure Built-In Semantics</summary>

`semantics/environment/overwriteBuiltins` accepts two keys:

- `loadDefaults` (boolean, initially `true`): If set to `true`, the default built-in definitions are loaded before applying the custom definitions. Setting this flag to `false` explicitly disables the loading of the default definitions.
- `definitions` (array, initially empty): Allows to overwrite or define new built-in elements. Each object within must have a `type` which is one of the below. Furthermore, they may define a string array of `names` which specifies the identifiers to bind the definitions to. You may use `assumePrimitive` to specify whether _flowR_ should assume that this is a primitive non-library definition (so you probably just do not want to specify the key).

  | Type            | Description                                                                                                                                                                                                                                                                                              | Example                                                                                                    |
  | --------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
  | `constant`    | Additionally allows for a `value` this should resolve to.                                                                                                                                                                                                                                                | `{ type: 'constant', names: ['NULL', 'NA'],  value: null }`                                                |
  | `function`    | Is a rather flexible way to define and bind built-in functions. For the time, we do not have extensive documentation to cover all the cases, so please either consult the sources with the `default-builtin-config/` folder or open a [new issue](https://github.com/flowr-analysis/flowr/issues/new/choose). | `{ type: 'function', names: ['next'], processor: 'builtin:d', config: { cfg: ExitPointType.Next } }` |
  | `replacement` | A comfortable way to specify replacement functions like `$<-` or `names<-`. `suffixes` describes the... suffixes to attach automatically. | `{ type: 'replacement', suffixes: ['<-', '<<-'], names: ['[', '[['] }` |

</details>

<details>

<summary style='color:gray'>Full Configuration-File Schema</summary>

- _The configuration file format for flowR._ (object)
    - **logLevel** [optional] _flowR's global minimum log level, applied when the config is loaded._ (string)
        Only allows: 'silly', 'trace', 'debug', 'info', 'warn', 'error', 'fatal'
    - **ignoreSourceCalls** [optional] _Whether source calls should be ignored, causing {@link processSourceCall}'s behavior to be skipped._ (boolean)
    - **ignoreLoadCalls** [optional] _Whether load calls should be ignored, causing {@link processLoadCall}'s behavior to be skipped._ (boolean)
    - **semantics** _Configure language semantics and how flowR handles them._ (object)
        - **environment** [optional] _Semantics regarding how to handle the R environment._ (object)
            - **overwriteBuiltIns** [optional] _Do you want to overwrite (parts) of the builtin definition?_ (object)
                - **loadDefaults** [optional] _Should the default configuration still be loaded?_ (boolean)
                - **definitions** [optional] _The definitions to load/overwrite._ (array)
                Valid item types:
                    - (object)
        - **ambient** [optional] _Semantics regarding the global state (options, devices, files, ...) calls access._ (object)
            - **drawingWritesDevice** [optional] _Whether calls drawing on a graphics device (e.g., `plot`) count as writing to it, which the ambient state queries then report._ (boolean)
    - **defaultPlugins** [optional] _The default plugins to load when creating a new instance of FlowrAnalyzer_ (array)
    Valid item types:
        - (alternatives)
            - (string)
            - (array)
    - **repl** _Configuration options for the REPL._ (object)
        - **quickStats** [optional] _Whether to show quick stats in the REPL after each evaluation._ (boolean)
        - **dfProcessorHeat** [optional] _This instruments the dataflow processors to count how often each processor is called._ (boolean)
        - **hints** [optional] _Whether to show dim inline hints on the empty prompt (automatically disabled on non-interactive terminals)._ (boolean)
        - **plugins** [optional] _The plugins to load in REPL mode_ (array)
        Valid item types:
            - (alternatives)
                - (string)
                - (array)
        - **autoUseFileProtocol** [optional] _Prepend the file protocol to a repl input that looks like a path, instead of only warning about it._ (boolean)
        - **queryStats** [optional] _Whether `:query` closes with the line stating how long the queries took (`:query*` never prints it)._ (boolean)
        - **showPlugins** [optional] _Whether `:version` grays out the plugins that did not activate during the last analysis._ (boolean)
    - **project** _Project specific configuration options._ (object)
        - **resolveUnknownPathsOnDisk** [optional] _Whether to resolve unknown paths loaded by the r project disk when trying to source/analyze files._ (boolean)
        - **failOnInaccessiblePath** [optional] _Whether a directory that cannot be traversed during file discovery (e.g. due to permissions) aborts the analysis; when false (the default) such paths are logged and skipped._ (boolean)
        - **basePackages** [optional] _The packages considered part of R itself (base and recommended); if unset, flowR uses its built-in list._ (array)
        Valid item types:
            - (string)
        - **implicitSources** [optional] _Files a framework loads on its own, without any source() call (e.g. global.R in a shiny app), in the order they are loaded; flowR orders the matching project files accordingly and analyzes them as one program. Entries are case-insensitive globs matched against the file path, a plain name matches any file with that name, and entries matching no project file are warned about. Usually set per project kind via specializeConfig._ (array)
        Valid item types:
            - (string)
        - **useProjectType** [optional] _Overwrite the project kind flowR would otherwise infer from the analyzed files, e.g. when auto-detection guesses wrong._ (string)
            Only allows: 'package', 'script', 'shiny-app', 'notebook', 'project', 'unknown'
        - **assumeImplicitEcho** [optional] _Whether the top level of the analyzed code is echoed, so that every visible result printed there is collected as an output by the dependencies query (default true, false for a package)._ (boolean)
        - **discovery** [optional] _Scoping options for the default project discovery._ (object)
            - **full** [optional] _Collect every file below the project root (greedy) instead of only the files the detected project kind needs (default false)._ (boolean)
            - **perKind** [optional] _Per-kind include/exclude glob overrides layered on the default scoping._ (object)
            - **ignore** [optional] _Case-insensitive globs that drop matching files from the intelligent discovery, regardless of kind (e.g. .Renviron to ignore environment files)._ (array)
            Valid item types:
                - (string)
        - **classification** [optional] _Overrides for the signals flowR uses to classify the project kind._ (object)
            - **shinyDescriptionTypes** [optional] _DESCRIPTION Type: values that mark a shiny app._ (array)
            Valid item types:
                - (string)
            - **shinyEntryFiles** [optional] _File names a shiny app is assembled from._ (array)
            Valid item types:
                - (string)
            - **shinyUsagePattern** [optional] _Regex source evidencing shiny usage in an entry file._ (string)
            - **notebookExtensions** [optional] _File extensions marking a notebook._ (array)
            Valid item types:
                - (string)
    - **notebook** [optional] _How flowR splits notebooks into cells and how many orders of their cells it works through._ (object)
        - **inlineCells** [optional] _Whether the inline code of a notebook's text forms one cell per text block between two code chunks (`block`) or one per line (`line`)._ (string)
            Only allows: 'block', 'line'
        - **runsPerCell** [optional] _How often an order runs each cell._ (object)
            - **code** [optional] _How often an order runs each code cell: exactly once (`once`, as knitting does), `at-most-once`, `at-least-once`, or any number of times (`any`), as a live session may._ (string)
                Only allows: 'once', 'at-most-once', 'at-least-once', 'any'
            - **inline** [optional] _How often an order runs each inline code of the text, with the same choices as for code cells._ (string)
                Only allows: 'once', 'at-most-once', 'at-least-once', 'any'
        - **moves** [optional] _Which cell an order may run next after the last one: any, never one above it (`never-jump-back`), never more than the next one (`never-jump-ahead`), or only the last again or one that did not run yet (`blocks`)._ (string)
            Only allows: 'any', 'never-jump-back', 'never-jump-ahead', 'blocks'
        - **countedOrders** [optional] _How many orders of the cells the cell-order query and the playground count at most._ (number)
        - **countedStates** [optional] _How many states of the session the cell-order query at most goes through to count exactly the orders that run all cells once._ (number)
        - **estimateProbes** [optional] _How many random walks through the orders the cell-order query makes to estimate their number when it could not count them all._ (number)
        - **shownOrders** [optional] _How many of the orders that run all cells the playground shows._ (number)
        - **downloadedOrders** [optional] _How many orders that run all cells the playground saves at most when downloading them._ (number)
        - **orderSearchSeconds** [optional] _How many seconds the cell-order query at most counts the orders that run all cells, searches for the first of them, and for a statement to move out of a cycle, and the playground searches for them before it saves those it found as a file._ (number)
        - **evalBindsAny** [optional] _Whether a cell evaluating code flowR cannot see may bind any name, see the cell-order query; unset, only that query assumes it._ (boolean)
    - **linter** _Linter configuration options._ (object)
        - **disabledRules** _Linting rule names excluded from the default rule set (a rule requested explicitly via a linter query still runs). Usually set per project kind via specializeConfig._ (array)
        Valid item types:
            - (string)
        - **disabledTags** [optional] _Linting rule tags whose rules are excluded from the default rule set (a rule requested explicitly via a linter query still runs). By default the cmd-check rules are disabled for everything but a package; a configured list replaces that default._ (array)
        Valid item types:
            - (string)
    - **inputSources** [optional] _Further frameworks the input-sources analysis should know about; entries are added to flowR's defaults._ (object)
        - **pure** [optional] _Functions that only pass the constantness of their arguments on._ (array)
        Valid item types:
            - (string)
        - **param** [optional] _Functions whose result is a 'param' input._ (array)
        Valid item types:
            - (string)
        - **file** [optional] _Functions whose result is a 'file' input._ (array)
        Valid item types:
            - (string)
        - **tempfile** [optional] _Functions whose result is a 'tempfile' input._ (array)
        Valid item types:
            - (string)
        - **glob** [optional] _Functions whose result is a 'glob' input._ (array)
        Valid item types:
            - (string)
        - **net** [optional] _Functions whose result is a 'net' input._ (array)
        Valid item types:
            - (string)
        - **rand** [optional] _Functions whose result is a 'rand' input._ (array)
        Valid item types:
            - (string)
        - **system** [optional] _Functions whose result is a 'system' input._ (array)
        Valid item types:
            - (string)
        - **ffi** [optional] _Functions whose result is a 'ffi' input._ (array)
        Valid item types:
            - (string)
        - **lang** [optional] _Functions whose result is a 'lang' input._ (array)
        Valid item types:
            - (string)
        - **options** [optional] _Functions whose result is a 'options' input._ (array)
        Valid item types:
            - (string)
        - **cmdline** [optional] _Functions whose result is a 'cmdline' input._ (array)
        Valid item types:
            - (string)
        - **user** [optional] _Functions whose result is a 'user' input._ (array)
        Valid item types:
            - (string)
        - **const** [optional] _Functions whose result is a 'const' input._ (array)
        Valid item types:
            - (string)
        - **scope** [optional] _Functions whose result is a 'scope' input._ (array)
        Valid item types:
            - (string)
        - **dconst** [optional] _Functions whose result is a 'dconst' input._ (array)
        Valid item types:
            - (string)
        - **unknown** [optional] _Functions whose result is a 'unknown' input._ (array)
        Valid item types:
            - (string)
        - **linkedObjects** [optional] _Objects a framework provides without a definition in the code, e.g. shiny's input._ (array)
        Valid item types:
            - (object)
        - **linkedEntryPoints** [optional] _Calls that hand a function to a framework, which binds its objects to the parameters by position._ (array)
        Valid item types:
            - (object)
    - **specializeConfig** [optional] _Overwrite (parts of) the configuration depending on the project kind flowR detects, e.g. to give a shiny app its implicit sources._ (object)
    - **engines** _The engine or set of engines to use for interacting with R code. An empty array means all available engines will be used._ (array)
    Valid item types:
        - (alternatives)
            - _The configuration for the tree sitter engine._ (object)
                - **type** [required] _Use the tree sitter engine._ (string)
                    Only allows: 'tree-sitter'
                - **wasmPath** [optional] _The path to the tree-sitter-r WASM binary to use. If this is undefined, this uses the default path._ (string)
                - **treeSitterWasmPath** [optional] _The path to the tree-sitter WASM binary to use. If this is undefined, this uses the default path._ (string)
                - **lax** [optional] _Whether to use the lax parser for parsing R code (allowing for syntax errors). If this is undefined, the strict parser will be used._ (boolean)
            - _The configuration for the R shell engine._ (object)
                - **type** [required] _Use the R shell engine._ (string)
                    Only allows: 'r-shell'
                - **rPath** [optional] _The path to the R executable to use. If this is undefined, this uses the default path._ (string)
                - **pipeBind** [optional] _Whether to enable R's experimental pipe-bind operator "=>" by setting _R_USE_PIPEBIND_ for the R session (default false); R itself keeps this off by default, as it is experimental and has never shipped in a release version of R._ (boolean)
    - **defaultEngine** [optional] _The default engine to use for interacting with R code. If this is undefined, an arbitrary engine from the specified list will be used._ (string)
        Only allows: 'tree-sitter', 'r-shell'
    - **solver** _How to resolve constants, constraints, cells, ..._ (object)
        - **variables** _How to resolve variables and their values._ (string)
            Only allows: 'disabled', 'alias', 'builtin'
        - **evalStrings** _Should we include eval(parse(text="...")) calls in the dataflow graph?_ (boolean)
        - **trackEnvironments** [optional] _Track user-created environments (new.env, assign/get/local with envir=, dollar-assign, attach). When false, all envir-style calls fall through conservatively._ (boolean)
        - **sigdb** _Resolving library exports from a signature database._ (object)
            - **enabled** [optional] _Resolve library()/use() exports from a signature database (default true); when false no database is consulted._ (boolean)
            - **loadProjectDependencies** [optional] _Load the project's declared dependencies from its metadata files (DESCRIPTION Imports/Depends, rproject.toml, uvr.toml, rig rproj.toml and script blocks, renv.lock, rv.lock, uvr.lock, rig lockfiles) (default true); when false these files are not read for dependencies._ (boolean)
            - **eagerlyLoad** [optional] _Parse the database up front rather than on the first package load (default false, ignored if disabled)._ (boolean)
            - **eagerlyLoadExports** [optional] _Add a vertex for every export on load rather than on demand (default false); keeps the dataflow graph small._ (boolean)
            - **assumedRVersion** [optional] _R version assumed when resolving versioned (base-R) exports: a pin like "4.5" or "auto" to detect the installed R (default "auto")._ (string)
            - **linkBaseR** [optional] _Eagerly attach base-R namespaces so bare base calls resolve without library() (default false)._ (boolean)
            - **linkBaseRCalls** [optional] _Add a lightweight Reads edge from a bare base-R call to its signature-database function vertex (default false; base-R qualification is edge-free otherwise)._ (boolean)
            - **linkPackageCalls** [optional] _Add a lightweight Reads edge from a resolved package call to its signature-database function vertex (default false)._ (boolean)
            - **linkDescriptionDependencies** [optional] _Eagerly attach the namespaces of the project's declared DESCRIPTION dependencies (Imports/Depends) so their exports resolve without an explicit library() (default false)._ (boolean)
            - **warmInBackground** [optional] _Decompress the hot shards (base + most-downloaded) in a background task on startup so the first library() lookup is warm (default false; for long-running servers/REPLs)._ (boolean)
            - **additionalPaths** [optional] _Extra directories or bundle/manifest files searched for signature databases (alongside the shipped default and $FLOWR_SIGDB_DIR); a downloaded full-history bundle placed here is mounted automatically._ (array)
            Valid item types:
                - (string)
            - **downloadRepo** [optional] _GitHub owner/repo the full-history bundle is downloaded from via ":signature download" (default "flowr-analysis/flowr"; the release tag comes from the committed sigdb.remote.json unless a version is given)._ (string)
            - **autoSync** [optional] _On startup, re-download shards whose committed sigdb.remote.json hash no longer matches the cache, in the background (default false; opt-in network sync after a git pull)._ (boolean)
            - **installedLibrary** [optional] _Recovering packages no signature database knows from the copy installed on this machine._ (object)
                - **enabled** [required] _Recover packages no signature database knows from their installed copy (default false)._ (boolean)
                - **paths** [optional] _Library directories to search; when empty they are discovered from the environment and the project._ (array)
                Valid item types:
                    - (string)
                - **useEnvironment** [optional] _Search the libraries R_LIBS_USER/R_LIBS/R_LIBS_SITE name (default true)._ (boolean)
                - **useProjectLibrary** [optional] _Search a project-local renv/packrat library (default true)._ (boolean)
                - **maxDepth** [optional] _How far to descend into the nested layout of a project-local library (default 3)._ (number)
                - **packages** [optional] _Only recover packages whose name matches one of these regular expressions; empty means any._ (array)
                Valid item types:
                    - (string)
            - **onDemand** [optional] _Recovering packages no signature database knows from their sources on CRAN, Bioconductor, or GitHub._ (object)
                - **enabled** [required] _Fetch and recover the sources of packages no signature database knows when the analyzed code uses them (default false, accesses the network)._ (boolean)
                - **sources** [optional] _Where to look, in order: github, cran, bioconductor, or a source a plugin adds (default ["github", "cran", "bioconductor"])._ (array)
                Valid item types:
                    - (string)
                - **repositories** [optional] _GitHub repositories (owner/repo[/subdir][@ref]) to fetch packages from, by package name. The analyzed project may name more (DESCRIPTION Remotes, install_github calls)._ (object)
                - **packages** [optional] _Only recover packages whose name matches one of these regular expressions, empty means any._ (array)
                Valid item types:
                    - (string)
                - **cranMirror** [optional] _The CRAN src/contrib/ to fetch from, over https (default https://cloud.r-project.org/src/contrib/). It may be on the local network._ (string)
                - **bioconductorMirror** [optional] _The Bioconductor host, over https (default https://bioconductor.org). It may be on the local network._ (string)
                - **bioconductorRelease** [optional] _The Bioconductor release to fetch from: release, devel, or a number like 3.20 (default release)._ (string)
                - **githubMirrors** [optional] _Use the GitHub mirrors of CRAN (cran/<pkg>) and Bioconductor (bioc/<pkg>) (default true)._ (boolean)
                - **maxPackages** [optional] _The most packages to fetch for one analysis (default 25)._ (number)
                - **maxArchiveMb** [optional] _The most MiB a package archive may have (default 32). It may unpack to three times that, at most 128 MiB._ (number)
                - **offline** [optional] _Only use what was fetched before, never the network (default false)._ (boolean)
                - **retryAfterHours** [optional] _How many hours to wait before asking again for a package no source had (default 24)._ (number)
                - **cacheDir** [optional] _Where to cache what was fetched (default the on-demand directory of the signature cache)._ (string)
            - **blobCacheBudgetMb** [optional] _How many MiB of decoded package blobs every open bundle may hold together (default 16)._ (number)
            - **versionSelection** [optional] _When a project constrains a dependency, resolve to the newest (default), oldest, or system-installed version satisfying it; system needs R and falls back to newest. Base-R packages always resolve against the assumed R version._ (string)
                Only allows: 'newest', 'oldest', 'system'
            - **versionOverrides** [optional] _Force an exact version for specific packages (name -> version), overriding both the project constraint and the versionSelection policy (default {})._ (object)
        - **versionManagement** _Policies for reasoning about dependency versions._ (object)
            - **linkedVersionGroups** [optional] _Groups of packages that must resolve to the same version; version guessing intersects each group so its members stay mutually compatible (default [])._ (array)
            Valid item types:
                - (array)
                Valid item types:
                    - (string)
        - **assumeAttachedPackages** [optional] _Packages to treat as attached without a `library()` call, so what the built-in configuration states about them applies to the analyzed code. The base packages R attaches on startup already resolve without it._ (array)
        Valid item types:
            - (string)
        - **transitiveSideEffectRounds** [optional] _How many rounds the transitive side-effect fixpoint may run before it is cut off (default 32); the propagation stops on its own as soon as a round adds nothing._ (number)
        - **maxOverlayDepth** [optional] _How many binding overlays may stack on one environment frame before a write flattens them (default 4); a pure performance knob, trading lookup cost against copy cost without changing any result._ (number)
        - **instrument** (object)
            - **dataflowExtractors** [optional] _These keys are only intended for use within code, allowing to instrument the dataflow analyzer!_ (any)
        - **resolveSource** [optional] _If lax source calls are active, flowR searches for sourced files much more freely, based on the configurations you give it. This option is only in effect if `ignoreSourceCalls` is set to false._ (object)
            - **dropPaths** _Allow to drop the first or all parts of the sourced path, if it is relative._ (string)
                Only allows: 'no', 'once', 'all'
            - **ignoreCapitalization** _Search for filenames matching in the lowercase._ (boolean)
            - **inferWorkingDirectory** _Try to infer the working directory from the main or any script to analyze._ (string)
                Only allows: 'no', 'main-script', 'active-script', 'any-script'
            - **searchPath** _Additionally search in these paths._ (array)
            Valid item types:
                - (string)
            - **repeatedSourceLimit** [optional] _How often the same file can be sourced within a single run? Please be aware: in case of cyclic sources this may not reach a fixpoint so give this a sensible limit._ (number)
            - **applyReplacements** _Provide name replacements for loaded files_ (array)
            Valid item types:
                - (object)
            - **assumeFilesExist** [optional] _Assume a sourced file is always there, making what it defines certain instead of conditional on the source call._ (boolean)
            - **unseenMethods** [optional] _Whether a sourced file flowR cannot read may bind S3/S4 methods that later calls dispatch to. This is sound, but chains every later call that may dispatch, so it is off by default._ (boolean)
        - **slicer** [optional] _The configuration for the slicer._ (object)
            - **threshold** [optional] _The maximum number of iterations to perform on a single function call during slicing._ (number)
            - **autoExtend** [optional] _If set, the slicer will gain an additional post-pass._ (boolean)
    - **abstractInterpretation** _The configuration options for abstract interpretation._ (object)
        - **wideningThreshold** _The threshold for the number of visitations of a node at which widening should be performed to ensure the termination of the fixpoint iteration._ (number)
        - **followCalls** _Whether the abstract interpretation is interprocedural, i.e. whether it steps into the functions a call may dispatch to._ (boolean)
        - **dataFrame** _The configuration of the shape inference for data frames._ (object)
            - **maxColNames** _The maximum number of columns names to infer for data frames before over-approximating the column names to top._ (number)
            - **readLoadedData** _Configuration options for reading data frame shapes from loaded external data files, such as CSV files._ (object)
                - **readExternalFiles** _Whether data frame shapes should be extracted from loaded external files, such as CSV files._ (boolean)
                - **maxReadLines** _The maximum number of lines to read when extracting data frame shapes from loaded files, such as CSV files._ (number)
    - **incremental** (object)
        - **alwaysIncremental** _Always take the incremental path, regardless of heuristics._ (boolean)
        - **parsing** (object)
            - **activated** _If set, incremental parsing will be used._ (boolean)
            - **heuristics** (object)
                - **activated** [optional] _If set, the heuristics for incremental parsing will be used._ (boolean)
                - **mtime** [optional] _Skip reparsing entirely if the file's modification time is unchanged since the last parse._ (boolean)
                - **linesFrom** [optional] _Only consider incremental parsing for files with at least this many lines._ (number)
                - **bytesFrom** [optional] _Only consider incremental parsing for files with at least this many bytes._ (number)
                - **alwaysWithEdits** [optional] _Always take the incremental path whenever there is a computed edit region, regardless of the other thresholds._ (boolean)
                - **minFiles** [optional] _Only apply these heuristics once the project has at least this many files loaded._ (number)
        - **dataflow** (object)
            - **reuse** [optional] _Hand out the last dataflow analysis again if the files did not change besides their comments._ (boolean)
            - **activated** _Resume the analysis of a file after its last unchanged top-level statement, from checkpoints the analysis before kept._ (boolean)
            - **checkpoints** [optional] _After how many of the last top-level statements to keep a checkpoint to resume from (each copies the graph)._ (number)
            - **minStatements** [optional] _Keep checkpoints only for files with at least this many top-level statements._ (number)
    - **gas** [optional] _Resource-usage guard (gas) configuration. All feature factors default to 0 (disabled). See https://github.com/flowr-analysis/flowr/wiki/Core#gas-resource-guard._ (object)
        - **thresholds** [optional] _Thresholds for all gas checks (scaled by per-feature factor), boundable per feature._ (object)
            - **memory** [optional] _Heap-usage fraction thresholds (0-1), either shared or given per feature key (with `default` covering the rest)._ (object)
                - **problematic** [optional] _Heap fraction (0-1) above which Problematic is returned, for every feature without an entry of its own._ (number)
                - **critical** [optional] _Heap fraction (0-1) above which Critical is returned, for every feature without an entry of its own._ (number)
            - **timeMs** [optional] _Elapsed analysis time thresholds in milliseconds, either shared or given per feature key (with `default` covering the rest)._ (object)
                - **problematic** [optional] _Elapsed ms above which Problematic is returned, for every feature without an entry of its own._ (number)
                - **critical** [optional] _Elapsed ms above which Critical is returned, for every feature without an entry of its own._ (number)
            - **steps** [optional] _Processed-AST-node thresholds, counted rather than sampled; only a key that arms a budget (`dataflow`) reads them._ (object)
                - **problematic** [optional] _Processed AST nodes above which Problematic is returned, for every feature without an entry of its own._ (number)
                - **critical** [optional] _Processed AST nodes above which the extraction is cut short, for every feature without an entry of its own._ (number)
            - **vertices** [optional] _Created-dataflow-vertex thresholds, counted like `steps`._ (object)
                - **problematic** [optional] _Created dataflow vertices above which Problematic is returned, for every feature without an entry of its own._ (number)
                - **critical** [optional] _Created dataflow vertices above which the extraction is cut short, for every feature without an entry of its own._ (number)
        - **features** [optional] _Per-feature sensitivity factors. 0 or absent disables gas checking for that feature. A factor of 2 makes the feature twice as sensitive. Recognised keys: `source`, `side-effect-linking`, `linter`, `slicer`, `dataflow`._ (object)
        - **countedCheckEvery** [optional] _How many counted steps pass between two accountings of an armed check, be it a dataflow budget or the slicer's traversal (default 128); trades overshoot against the cost of the check._ (number)
        - **heapProvider** [optional] _Custom heap statistics source (programmatic configs only), overriding the built-in v8/performance.memory detection._ (function)

</details>

<a id='writing-code'></a>
## ⚒️ Writing Code

_flowR_ can be used as a [module](https://www.npmjs.com/package/@eagleoutice/flowr) and offers several main classes and interfaces that are interesting for extension writers 
(see the [Visual Studio Code extension](https://marketplace.visualstudio.com/items?itemName=code-inspect.vscode-flowr) or the [Core](https://github.com/flowr-analysis/flowr/wiki/Core) wiki page for more information).

### Creating Analyses with _flowR_

Nowadays, instances of the <a href="https://github.com/flowr-analysis/flowr/tree/main/src/project/flowr-analyzer.ts#L237"><code><span title="Central class for conducting analyses with FlowR. Use the FlowrAnalyzerBuilder to create a new instance. If you want the original pattern of creating a pipeline and running all steps, you can still do this with FlowrAnalyzer#runFull . To inspect the context of the analyzer, use FlowrAnalyzer#inspectContext (if you are a plugin and need to modify it, use FlowrAnalyzer#context instead).">FlowrAnalyzer</span></code></a> should be used as central frontend to get analysis results from _flowR_.
The entry points an analysis is written against are re-exported from the package root (`import { FlowrAnalyzerBuilder } from '@eagleoutice/flowr'`);
everything else stays reachable under its own path, as in `@eagleoutice/flowr/dataflow/graph/graph`.
For example, a program slice can be created like this:

```ts
const analyzer = await new FlowrAnalyzerBuilder()
    .setEngine('tree-sitter')
    .build();
analyzer.addRequest('x <- 1\ny <- x\nx');
const { slice, reconstruct } = await analyzer.query({ type: 'static-slice', criteria: ['3@x'] });
```

For more information, please have a look at the [Analyzer](https://github.com/flowr-analysis/flowr/wiki/Analyzer) wiki page, which explains how to construct and use the <a href="https://github.com/flowr-analysis/flowr/tree/main/src/project/flowr-analyzer.ts#L237"><code><span title="Central class for conducting analyses with FlowR. Use the FlowrAnalyzerBuilder to create a new instance. If you want the original pattern of creating a pipeline and running all steps, you can still do this with FlowrAnalyzer#runFull . To inspect the context of the analyzer, use FlowrAnalyzer#inspectContext (if you are a plugin and need to modify it, use FlowrAnalyzer#context instead).">FlowrAnalyzer</span></code></a> in more detail.
To work with specific perspectives, you can also consult the respective pages like the [Dataflow Graph](https://github.com/flowr-analysis/flowr/wiki/Dataflow-Graph) or the [Abstract Interpretation](https://github.com/flowr-analysis/flowr/wiki/Abstract-Interpretation) wiki pages.
### The Pipeline Executor (Low-Level Interface)

Once, in the beginning, _flowR_ was meant to produce a dataflow graph merely to provide *program slices*. 
However, with continuous updates, the [Dataflow Graph](https://github.com/flowr-analysis/flowr/wiki/Dataflow-Graph) repeatedly proves to be the more interesting part.
With this, we restructured _flowR_'s originally *hardcoded* pipeline to be far more flexible. 
Now, it can be theoretically extended or replaced with arbitrary steps, optional steps, and what we call 'decorations' of these steps. 
In short, a slicing pipeline using the <a href="https://github.com/flowr-analysis/flowr/tree/main/src/core/pipeline-executor.ts#L97"><code><span title="**Please note:** The PipelineExecutor is now considered to be a rather low-level API for flowR. While it still works and is the basis for all other layers, we strongly recommend using the FlowrAnalyzer and its builder to create and use an analyzer instance that is pre-configured for your use-case. The pipeline executor allows to execute arbitrary pipelines in a step-by-step fashion. If you are not...">PipelineExecutor</span></code></a> looks like this:

```ts

const slicer = new PipelineExecutor(DEFAULT_SLICING_PIPELINE, {
  parser:    new RShell(),
  request:   requestFromInput('x <- 1\nx + 1'),
  criterion: ['2@x']
})
const slice = await slicer.allRemainingSteps()
// console.log(slice.reconstruct.code)
```

<details><summary>More Information</summary>

If you compare this, with what you would have done with the old (and removed) `SteppingSlicer`, 
this essentially just requires you to replace the `SteppingSlicer` with the <a href="https://github.com/flowr-analysis/flowr/tree/main/src/core/pipeline-executor.ts#L97"><code><span title="**Please note:** The PipelineExecutor is now considered to be a rather low-level API for flowR. While it still works and is the basis for all other layers, we strongly recommend using the FlowrAnalyzer and its builder to create and use an analyzer instance that is pre-configured for your use-case. The pipeline executor allows to execute arbitrary pipelines in a step-by-step fashion. If you are not...">PipelineExecutor</span></code></a>
and to pass the <a href="https://github.com/flowr-analysis/flowr/tree/main/src/core/steps/pipeline/default-pipelines.ts#L15"><code>DEFAULT_SLICING_PIPELINE</code></a> as the first argument.
The <a href="https://github.com/flowr-analysis/flowr/tree/main/src/core/pipeline-executor.ts#L97"><code><span title="**Please note:** The PipelineExecutor is now considered to be a rather low-level API for flowR. While it still works and is the basis for all other layers, we strongly recommend using the FlowrAnalyzer and its builder to create and use an analyzer instance that is pre-configured for your use-case. The pipeline executor allows to execute arbitrary pipelines in a step-by-step fashion. If you are not...">PipelineExecutor</span></code></a>...

1. Provides structures to investigate the results of all intermediate steps
2. Can be executed step-by-step
3. Can repeat steps (e.g., to calculate multiple slices on the same input)

See the in-code documentation for more information.

</details>

### Using the <a href="https://github.com/flowr-analysis/flowr/tree/main/src/r-bridge/shell.ts#L133"><code><span title="The RShell represents an interactive session with the R interpreter. You can configure it by RShellOptions . At the moment we are using a live R session (and not networking etc.) to communicate with R easily, which allows us to install packages etc. However, this might and probably will change in the future (leaving this as a legacy mode :D)">RShell</span></code></a> to Interact with R

The <a href="https://github.com/flowr-analysis/flowr/tree/main/src/r-bridge/shell.ts#L133"><code><span title="The RShell represents an interactive session with the R interpreter. You can configure it by RShellOptions . At the moment we are using a live R session (and not networking etc.) to communicate with R easily, which allows us to install packages etc. However, this might and probably will change in the future (leaving this as a legacy mode :D)">RShell</span></code></a> class allows interfacing with the `R`&nbsp;ecosystem installed on the host system.
Please have a look at [flowR's Engines](https://github.com/flowr-analysis/flowr/wiki/Engines) for more information on alternatives (for example, the <a href="https://github.com/flowr-analysis/flowr/tree/main/src/r-bridge/lang-4.x/tree-sitter/tree-sitter-executor.ts#L26"><code><span title="Synchronous and (way) faster alternative to the RShell using tree-sitter.">TreeSitterExecutor</span></code></a>).

> [!IMPORTANT]
> 
> Each <a href="https://github.com/flowr-analysis/flowr/tree/main/src/r-bridge/shell.ts#L133"><code><span title="The RShell represents an interactive session with the R interpreter. You can configure it by RShellOptions . At the moment we are using a live R session (and not networking etc.) to communicate with R easily, which allows us to install packages etc. However, this might and probably will change in the future (leaving this as a legacy mode :D)">RShell</span></code></a> controls a new instance of the R&nbsp;interpreter, 
> make sure to call <code><a href="https://github.com/flowr-analysis/flowr/tree/main/src/r-bridge/shell.ts#L328"><span title="Close the current R session, makes the object effectively invalid (can no longer be reopened etc.)">RShell::<i>close</i></span></a>()</code> when you are done.

You can start a new "session" by constructing a new object with <code>new <a href="https://github.com/flowr-analysis/flowr/tree/main/src/r-bridge/shell.ts#L133"><span title="The RShell represents an interactive session with the R interpreter. You can configure it by RShellOptions . At the moment we are using a live R session (and not networking etc.) to communicate with R easily, which allows us to install packages etc. However, this might and probably will change in the future (leaving this as a legacy mode :D)">RShell</span></a>()</code>.

However, there are several options that may be of interest 
(e.g., to automatically revive the shell in case of errors or to control the name location of the R process on the system).

With a shell object (let's call it `shell`), you can execute R code by using <a href="https://github.com/flowr-analysis/flowr/tree/main/src/r-bridge/shell.ts#L199"><code><span title="sends the given command directly to the current R session will not do anything to alter input markers!">RShell::<i>sendCommand</i></span></code></a>,
for example <code>shell.<a href="https://github.com/flowr-analysis/flowr/tree/main/src/r-bridge/shell.ts#L199"><span title="sends the given command directly to the current R session will not do anything to alter input markers!">sendCommand</span></a>("1 + 1")</code>.
However, this does not return anything, so if you want to collect the output of your command, use
<a href="https://github.com/flowr-analysis/flowr/tree/main/src/r-bridge/shell.ts#L279"><code><span title="Send a command and collect the output">RShell::<i>sendCommandWithOutput</i></span></code></a> instead.

<a id='communicating-with-the-server'></a>
## 💬 Communicating with the Server

As explained in the [Overview](https://github.com/flowr-analysis/flowr/wiki/Overview), you can run the [TCP](https://de.wikipedia.org/wiki/Transmission_Control_Protocol)&nbsp;server by adding the <span title="Description (Command Line Argument): Do not drop into a repl, but instead start a server on the given port (default: 1042) and listen for messages.">`--server`</span> flag (and, due to the interactive mode, exit with the conventional <kbd>CTRL</kbd>+<kbd>C</kbd>).
Currently, every connection is handled by the same underlying `RShell` - so the server is not designed to handle many clients at a time.
Additionally, the server is not well guarded against attacks (e.g., you can theoretically spawn an arbitrary number of&nbsp;RShell sessions on the target machine).

Every message has to be given in a single line (i.e., without a newline in-between) and end with a newline character. Nevertheless, we will pretty-print example given in the following segments for the ease of reading.

> [!NOTE]
> 
> The default <span title="Description (Command Line Argument): Do not drop into a repl, but instead start a server on the given port (default: 1042) and listen for messages.">`--server`</span> uses a simple [TCP](https://de.wikipedia.org/wiki/Transmission_Control_Protocol)
> connection. If you want _flowR_ to expose a [WebSocket](https://de.wikipedia.org/wiki/WebSocket) server instead, add the <span title="Description (Command Line Argument): If the server flag is set, use websocket for messaging">`--ws`</span> flag (i.e., <span title="Description (Command Line Argument): Do not drop into a repl, but instead start a server on the given port (default: 1042) and listen for messages.">`--server`</span> <span title="Description (Command Line Argument): If the server flag is set, use websocket for messaging">`--ws`</span>) when starting _flowR_ from the command line.

<ul><li>
<a id="message-hello"></a>
<b>Hello</b> Message (<code>hello</code>) 
<details>

<summary style="color:gray"> View Details. <i>The server informs the client about the successful connection and provides Meta-Information.</i> </summary>

```mermaid
sequenceDiagram
    autonumber
    participant Client
    participant Server

    
    Client-->Server: connects
    Server->>Client: hello
	
```

After launching _flowR_, for example, with <code>docker run -it --rm eagleoutice/flowr <span title="Description (Command Line Argument): Do not drop into a repl, but instead start a server on the given port (default: 1042) and listen for messages.">-<span/>-server</span></code>&nbsp;(🐳️), connecting should present you with a `hello` message, that amongst others should reveal the versions of&nbsp;_flowR_ and&nbsp;R, using the [semver 2.0](https://semver.org/spec/v2.0.0.html) versioning scheme.
The message looks like this:

```json
{
  "type": "hello",
  "clientName": "client-0",
  "versions": {
    "flowr": "2.17.20",
    "r": "4.6.2",
    "engine": "r-shell"
  }
}
```

There are currently a few messages that you can send after the hello message.
If you want to _slice_ a piece of R code you first have to send an [analysis request](#message-request-file-analysis), so that you can send one or multiple slice requests afterward.
Requests for the [REPL](#message-request-repl-execution) are independent of that.
	
<hr>

<details>
<summary style="color:gray">Message schema (<code>hello</code>)</summary>

For the definition of the hello message, please see it's implementation at [`./src/cli/repl/server/messages/message-hello.ts`](https://github.com/flowr-analysis/flowr/tree/main/src/cli/repl/server/messages/message-hello.ts).

- [required] (object)
    - **type** [required] _The type of the hello message._ (string)
        Only allows: 'hello'
    - **id** [forbidden] _The id of the message is always undefined (as it is the initial message and not requested)._ (any)
    - **clientName** [required] _A unique name that is assigned to each client. It has no semantic meaning and is only used/useful for debugging._ (string)
    - **versions** [required] (object)
        - **flowr** [required] _The version of the flowr server running in semver format._ (string)
        - **r** [required] _The version of the underlying R shell running in semver format._ (string)
        - **engine** [required] _The parser backend that is used to parse the R code._ (string)

</details>

<hr>

</details>
	</li>

<li>
<a id="message-request-file-analysis"></a>
<b>Analysis</b> Message (<code>request-file-analysis</code>) 
<details>

<summary style="color:gray"> View Details. <i>The server builds the dataflow graph for a given input file (or a set of files).</i> </summary>

```mermaid
sequenceDiagram
    autonumber
    participant Client
    participant Server

    
    Client->>+Server: request-file-analysis

    alt
        Server-->>Client: response-file-analysis
    else
        Server-->>Client: error
    end
    deactivate  Server
	
```

The request allows the server to analyze a file and prepare it for slicing.
The message can contain a `filetoken`, which is used to identify the file in later slice or query requests (if you do not add one, the request will not be stored and therefore, it is not available for subsequent requests).

> **Please note!**\
> If you want to send and process a lot of analysis requests, but do not want to slice them, please do not pass the `filetoken` field. This will save the server a lot of memory allocation.

Furthermore, the request must contain either a `content` field to directly pass the file's content or a `filepath` field which contains the path to the file (this path must be accessible for the server to be useful).
If you add the `id` field, the answer will use the same `id` so you can match requests and the corresponding answers.
See the implementation of the request-file-analysis message for more information.

You can drop one or more stored file tokens by adding the `invalidateToken` field (a single token or an array of tokens).
The server frees the corresponding analyses _after_ it has answered the request.

> **Tip!**\
> If you only want to drop tokens, you do not need a separate message: send a `request-file-analysis` that contains _just_ the `invalidateToken` field (and no `content` or `filepath`).
> Such a request behaves like an empty file analysis and the server replies with an empty `results` object.
> Because invalidation happens after the response, you may even pass the _current_ `filetoken` in `invalidateToken` to analyze a file once and have the server forget it right after you received the results.

<details>
<summary>Example of the <code>request-file-analysis</code> Message</summary>

_Note:_ even though we pretty-print these messages, they are sent as a single line, ending with a newline.

The following lists all messages that were sent and received in case you want to reproduce the scenario:

<ol>
<li> <code>hello</code> (response)
<details> 

<summary> Show Details </summary>

The first message is always a hello message.

```json
{"type":"hello","clientName":"client-0","versions":{"flowr":"2.17.20","r":"4.6.2","engine":"r-shell"}}
```

</details>
</li>

<li> <b><code>request-file-analysis</code> (request)</b>
<details open> 

<summary> Show Details </summary>

Let's suppose you simply want to analyze the following script:
 
```r
x <- 1
x + 1
```

 For this, you can send the following request:

```json
{"type":"request-file-analysis","id":"1","filetoken":"x","content":"x <- 1\nx + 1"}
```

</details>
</li>

<li> <code>response-file-analysis</code> (response)
<details> 

<summary> Show Details </summary>

The `results` field of the response effectively contains three keys of importance:

- `parse`: which contains 1:1 the parse result in CSV format that we received from the `RShell` (i.e., the AST produced by the parser of the R interpreter).
- `normalize`: which contains the normalized AST, including ids (see the `info` field and the [Normalized AST](https://github.com/flowr-analysis/flowr/wiki/Normalized-AST) wiki page).
- `dataflow`: especially important is the `graph` field which contains the dataflow graph as a set of root vertices (see the [Dataflow Graph](https://github.com/flowr-analysis/flowr/wiki/Dataflow-Graph) wiki page).
			
_As the code is pretty long, we inhibit pretty printing and syntax highlighting (JSON, hiding built-in):_

```text
{"type":"response-file-analysis","format":"json","id":"1","results":{"parse":{"files":[{"parsed":"[1,1,1,6,7,0,\"expr\",false,\"x <- 1\"],[1,1,1,1,1,3,\"SYMBOL\",true,\"x\"],[1,1,1,1,3,7,\"expr\",false,\"x\"],[1,3,1,4,2,7,\"LEFT_ASSIGN\",true,\"<-\"],[1,6,1,6,4,5,\"NUM_CONST\",true,\"1\"],[1,6,1,6,5,7,\"expr\",false,\"1\"],[2,1,2,5,16,0,\"expr\",false,\"x + 1\"],[2,1,2,1,10,12,\"SYMBOL\",true,\"x\"],[2,1,2,1,12,16,\"expr\",false,\"x\"],[2,3,2,3,11,16,\"'+'\",true,\"+\"],[2,5,2,5,13,14,\"NUM_CONST\",true,\"1\"],[2,5,2,5,14,16,\"expr\",false,\"1\"]","filePath":"/tmp/tmp-3844147-sImCvzcK8259-.R"}],".meta":{}},"normalize":{"ast":{"type":"RProject","files":[{"root":{"type":"RExpressionList","children":[{"type":"RBinaryOp","location":[1,3,1,4],"lhs":{"type":"RSymbol","location":[1,1,1,1],"content":"x","lexeme":"x","info":{"fullRange":[1,1,1,1],"adToks":[],"id":0,"parent":2,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-3844147-sImCvzcK8259-.R"}},"rhs":{"location":[1,6,1,6],"lexeme":"1","info":{"fullRange":[1,6,1,6],"adToks":[],"id":1,"parent":2,"role":"bin-r","index":1,"nest":0,"file":"/tmp/tmp-3844147-sImCvzcK8259-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,1,1,6],"adToks":[],"id":2,"parent":6,"nest":0,"file":"/tmp/tmp-3844147-sImCvzcK8259-.R","index":0,"role":"el-c"}},{"type":"RBinaryOp","location":[2,3,2,3],"lhs":{"type":"RSymbol","location":[2,1,2,1],"content":"x","lexeme":"x","info":{"fullRange":[2,1,2,1],"adToks":[],"id":3,"parent":5,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-3844147-sImCvzcK8259-.R"}},"rhs":{"location":[2,5,2,5],"lexeme":"1","info":{"fullRange":[2,5,2,5],"adToks":[],"id":4,"parent":5,"role":"bin-r","index":1,"nest":0,"file":"/tmp/tmp-3844147-sImCvzcK8259-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"operator":"+","lexeme":"+","info":{"fullRange":[2,1,2,5],"adToks":[],"id":5,"parent":6,"nest":0,"file":"/tmp/tmp-3844147-sImCvzcK8259-.R","index":1,"role":"el-c"}}],"info":{"adToks":[],"id":6,"nest":0,"file":"/tmp/tmp-3844147-sImCvzcK8259-.R","role":"root","index":0}},"filePath":"/tmp/tmp-3844147-sImCvzcK8259-.R"}],"info":{"id":7}},".meta":{}},"dataflow":{"unknownReferences":[],"in":[{"nodeId":2,"name":"<-","type":2},{"nodeId":5,"name":"+","type":2}],"out":[{"nodeId":0,"name":"x","type":4,"definedAt":2,"value":[1]}],"environment":{"level":0,"current":{"id":1747,"parent":"<BuiltInEnvironment>","memory":[["x",[{"nodeId":0,"name":"x","type":4,"definedAt":2,"value":[1]}]],["#sink:output",[{"nodeId":5,"name":"#sink:output","type":4,"definedAt":5,"cds":[]}]]],"globalEnv":true}},"graph":{"rootVertices":[1,0,2,3,4,5],"vertexInformation":[[1,{"tag":"value","id":1}],[0,{"tag":"vdef","id":0,"source":[1]}],[2,{"tag":"fcall","id":2,"name":"<-","onlyBuiltin":true,"args":[{"nodeId":0,"type":32},{"nodeId":1,"type":32}],"origin":["builtin:assign"]}],[3,{"tag":"use","id":3}],[4,{"tag":"value","id":4}],[5,{"tag":"fcall","id":5,"name":"+","onlyBuiltin":true,"args":[{"nodeId":3,"type":32},{"nodeId":4,"type":32}],"origin":["builtin:d"]}]],"edgeInformation":[[2,[[1,{"types":65}],[0,{"types":72}],["built-in:<-",{"types":5}],[3,{"types":4096}]]],[1,[[0,{"types":4096}]]],[0,[[2,{"types":4098}],[1,{"types":2}]]],[5,[[3,{"types":65}],[4,{"types":65}],["built-in:+",{"types":5}]]],[3,[[0,{"types":1}],[4,{"types":4096}]]],[4,[[5,{"types":4096}]]]],"_unknownSideEffects":[],"_ambientAccess":[[5,{"reads":["#options","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}]]},"entryPoint":2,"cfgEntry":1,"exitPoints":[{"type":0,"nodeId":5}],"hooks":[],".meta":{}}}}
```

</details>
</li>
</ol>

The complete round-trip covers validating the messages as well as starting and stopping the internal mock server.

</details>

You receive an error if, for whatever reason, the analysis fails (e.g., the message or code you sent contained syntax errors).
It contains a human-readable description *why* the analysis failed (see the error message implementation for more details).

<details>
<summary>Example Error Message</summary>

_Note:_ even though we pretty-print these messages, they are sent as a single line, ending with a newline.

The following lists all messages that were sent and received in case you want to reproduce the scenario:

<ol>
<li> <code>hello</code> (response)
<details> 

<summary> Show Details </summary>

The first message is always a hello message.

```json
{"type":"hello","clientName":"client-0","versions":{"flowr":"2.17.20","r":"4.6.2","engine":"r-shell"}}
```

</details>
</li>

<li> <code>request-file-analysis</code> (request)
<details> 

<summary> Show Details </summary>

```json
{"type":"request-file-analysis","id":"1","filename":"sample.R","content":"x <-"}
```

</details>
</li>

<li> <b><code>error</code> (response)</b>
<details open> 

<summary> Show Details </summary>

```json
{"id":"1","type":"error","fatal":false,"reason":"Error while analyzing file sample.R: GuardError: unable to parse R code (see the log for more information) for request {\"request\":\"text\",\"content\":\"x <-\"}}\n Report a Bug: https://github.com/flowr-analysis/flowr/issues/new?body=%3C!%2D%2D%20Please%20describe%20your%20issue%20in%20more%20detail%20below!%20%2D%2D%3E%0A%0A%0A%3C!%2D%2D%20Automatically%20generated%20issue%20metadata%2C%20please%20do%20not%20edit%20or%20delete%20content%20below%20this%20line%20%2D%2D%3E%0A%2D%2D%2D%0A%0AflowR%20version%3A%202.17.20%0Anode%20version%3A%20v26.13.1%0Anode%20arch%3A%20x64%0Anode%20platform%3A%20linux%0Amessage%3A%20%60unable%20to%20parse%20R%20code%20%28see%20the%20log%20for%20more%20information%29%20for%20request%20%7B%22request%22%3A%22text%22%2C%22content%22%3A%22x%20%3C%2D%22%7D%7D%60%0Astack%20trace%3A%0A%60%60%60%0A%20%20%20%20at%20guard%20%28%3C%3E%2Fsrc%2Futil%2Fassert.ts%3A125%3A9%29%0A%20%20%20%20at%20guardRetrievedOutput%20%28%3C%3E%2Fsrc%2Fr%2Dbridge%2Fretriever.ts%3A137%3A7%29%0A%20%20%20%20at%20%2Fhome%2Fostwind%2Fgit%2Fphd%2Fflowr%2Dfield%2Fflowr%2Fsrc%2Fr%2Dbridge%2Fretriever.ts%3A106%3A4%0A%20%20%20%20at%20processTicksAndRejections%20%28node%3Ainternal%2Fprocess%2Ftask_queues%3A104%3A5%29%0A%20%20%20%20at%20async%20Object.parseRequests%20%5Bas%20processor%5D%20%28%3C%3E%2Fsrc%2Fr%2Dbridge%2Fparser.ts%3A110%3A19%29%0A%20%20%20%20at%20async%20PipelineExecutor.nextStep%20%28%3C%3E%2Fsrc%2Fcore%2Fpipeline%2Dexecutor.ts%3A189%3A25%29%0A%20%20%20%20at%20async%20FlowrAnalyzerCache.stepTapeUntil%20%28%3C%3E%2Fsrc%2Fproject%2Fcache%2Fflowr%2Danalyzer%2Dcache.ts%3A124%3A4%29%0A%60%60%60%0A%0A%2D%2D%2D%0A%09"}
```

</details>
</li>
</ol>

The complete round-trip covers validating the messages as well as starting and stopping the internal mock server.

</details>

&nbsp;

<a id="analysis-include-cfg"></a>
**Including the Control Flow Graph**

The control flow graph is a view on the dataflow graph: the dataflow analysis records the control flow while it walks
the program, and the graph projects those edges on demand. The server can expose that structure as well (please create
a [new issue](https://github.com/flowr-analysis/flowr/issues/new/choose) for any bug you may encounter).
For this, the analysis request may add `cfg: true` to its list of options.

<details>
<summary>Requesting a Control Flow Graph</summary>

_Note:_ even though we pretty-print these messages, they are sent as a single line, ending with a newline.

The following lists all messages that were sent and received in case you want to reproduce the scenario:

<ol>
<li> <code>hello</code> (response)
<details> 

<summary> Show Details </summary>

The first message is always a hello message.

```json
{"type":"hello","clientName":"client-0","versions":{"flowr":"2.17.20","r":"4.6.2","engine":"r-shell"}}
```

</details>
</li>

<li> <b><code>request-file-analysis</code> (request)</b>
<details open> 

<summary> Show Details </summary>

```json
{"type":"request-file-analysis","id":"1","filetoken":"x","content":"if(unknown > 0) { x <- 2 } else { x <- 5 }\nfor(i in 1:x) { print(x); print(i) }","cfg":true}
```

</details>
</li>

<li> <code>response-file-analysis</code> (response)
<details> 

<summary> Show Details </summary>

The response looks basically the same as a response sent without the `cfg` flag. However, additionally it contains a `cfg` field. 
If you are interested in a visual representation of the control flow graph, see the 
[visualization with mermaid](https://mermaid.live/view#base64:eyJjb2RlIjoiZmxvd2NoYXJ0IFREXG4gICAgbjAoW1wiYFJTeW1ib2wgKDApXG4qKnVua25vd24qKmBcIl0pXG4gICAgbjEoW1wiYFJOdW1iZXIgKDEpXG4qKjAqKmBcIl0pXG4gICAgbjIoW1wiYFJCaW5hcnlPcCAoMilcbioqdW5rbm93biAjNjI7IDAqKmBcIl0pXG4gICAgbjYoW1wiYFJOdW1iZXIgKDYpXG4qKjIqKmBcIl0pXG4gICAgbjUoW1wiYFJTeW1ib2wgKDUpXG4qKngqKmBcIl0pXG4gICAgbjdbXCJgUkJpbmFyeU9wICg3KVxuKip4ICM2MDsjNDU7IDIqKmBcIl1cbiAgICBuOChbXCJgUkV4cHJlc3Npb25MaXN0ICg4KWBcIl0pXG4gICAgbjEyKFtcImBSTnVtYmVyICgxMilcbioqNSoqYFwiXSlcbiAgICBuMTEoW1wiYFJTeW1ib2wgKDExKVxuKip4KipgXCJdKVxuICAgIG4xM1tcImBSQmluYXJ5T3AgKDEzKVxuKip4ICM2MDsjNDU7IDUqKmBcIl1cbiAgICBuMTQoW1wiYFJFeHByZXNzaW9uTGlzdCAoMTQpYFwiXSlcbiAgICBuMTVbXCJgUklmVGhlbkVsc2UgKDE1KVxuKippZih1bmtub3duICM2MjsgMCkgIzEyMzsgeCAjNjA7IzQ1OyAyICMxMjU7IGVsc2UgIzEyMzsgeCAjNjA7IzQ1OyA1ICMxMjU7KipgXCJdXG4gICAgbjE2KFtcImBSU3ltYm9sICgxNilcbioqaSoqYFwiXSlcbiAgICBuMTcoW1wiYFJOdW1iZXIgKDE3KVxuKioxKipgXCJdKVxuICAgIG4xOChbXCJgUlN5bWJvbCAoMTgpXG4qKngqKmBcIl0pXG4gICAgbjE5KFtcImBSQmluYXJ5T3AgKDE5KVxuKioxIzU4O3gqKmBcIl0pXG4gICAgbjIzKFtcImBSU3ltYm9sICgyMylcbioqeCoqYFwiXSlcbiAgICBuMjVbXCJgUkZ1bmN0aW9uQ2FsbCAoMjUpXG4qKnByaW50KHgpKipgXCJdXG4gICAgbjI3KFtcImBSU3ltYm9sICgyNylcbioqaSoqYFwiXSlcbiAgICBuMjlbXCJgUkZ1bmN0aW9uQ2FsbCAoMjkpXG4qKnByaW50KGkpKipgXCJdXG4gICAgbjMwKFtcImBSRXhwcmVzc2lvbkxpc3QgKDMwKWBcIl0pXG4gICAgbjMxW1wiYFJGb3JMb29wICgzMSlcbioqZm9yKGkgaW4gMSM1ODt4KSAjMTIzOyBwcmludCh4KTsgcHJpbnQoaSkgIzEyNTsqKmBcIl1cbiAgICBuMiAtLi0+fFwiYnJhbmNoIG9uIHVua25vd24gIzYyOyAwICgyKSBpZiBUXCJ8IG42XG4gICAgbjIgLS4tPnxcImJyYW5jaCBvbiB1bmtub3duICM2MjsgMCAoMikgaWYgRlwifCBuMTJcbiAgICBuMCAtLT58XCJmbG93cyB0b1wifCBuMVxuICAgIG4xIC0tPnxcImZsb3dzIHRvXCJ8IG4yXG4gICAgbjcgLS0+fFwiZmxvd3MgdG9cInwgbjhcbiAgICBuNiAtLT58XCJmbG93cyB0b1wifCBuNVxuICAgIG41IC0tPnxcImZsb3dzIHRvXCJ8IG43XG4gICAgbjggLS0+fFwiZmxvd3MgdG9cInwgbjE1XG4gICAgbjE1IC0tPnxcImZsb3dzIHRvXCJ8IG4xN1xuICAgIG4xMyAtLT58XCJmbG93cyB0b1wifCBuMTRcbiAgICBuMTIgLS0+fFwiZmxvd3MgdG9cInwgbjExXG4gICAgbjExIC0tPnxcImZsb3dzIHRvXCJ8IG4xM1xuICAgIG4xNCAtLT58XCJmbG93cyB0b1wifCBuMTVcbiAgICBuMTkgLS0+fFwiZmxvd3MgdG9cInwgbjE2XG4gICAgbjE4IC0tPnxcImZsb3dzIHRvXCJ8IG4xOVxuICAgIG4xNyAtLT58XCJmbG93cyB0b1wifCBuMThcbiAgICBuMjUgLS0+fFwiZmxvd3MgdG9cInwgbjI3XG4gICAgbjIzIC0tPnxcImZsb3dzIHRvXCJ8IG4yNVxuICAgIG4yOSAtLT58XCJmbG93cyB0b1wifCBuMzBcbiAgICBuMjcgLS0+fFwiZmxvd3MgdG9cInwgbjI5XG4gICAgbjMwIC0tPnxcImZsb3dzIHRvXCJ8IG4xNlxuICAgIG4xNiAtLi0+fFwiYnJhbmNoIG9uIGkgKDE2KSBpZiBUXCJ8IG4yM1xuICAgIG4xNiAtLi0+fFwiYnJhbmNoIG9uIGkgKDE2KSBpZiBGXCJ8IG4zMVxuICAgIHN0eWxlIG4wIHN0cm9rZTpjeWFuLHN0cm9rZS13aWR0aDo2LjVweDsgICAgc3R5bGUgbjMxIHN0cm9rZTpncmVlbixzdHJva2Utd2lkdGg6Ni41cHg7IiwibWVybWFpZCI6IntcImF1dG9TeW5jXCI6dHJ1ZX0ifQ==).
			
_As the code is pretty long, we inhibit pretty printing and syntax highlighting (JSON, hiding built-in):_

```text
{"type":"response-file-analysis","format":"json","id":"1","cfg":{"graph":{"roots":[0,1,2,6,5,7,8,12,11,13,14,15,16,17,18,19,23,25,27,29,30,31],"vtxInfos":[[0,[2,0]],[1,[2,1]],[2,[2,2]],[6,[2,6]],[5,[2,5]],[7,[1,7]],[8,[2,8]],[12,[2,12]],[11,[2,11]],[13,[1,13]],[14,[2,14]],[15,[1,15]],[16,[2,16]],[17,[2,17]],[18,[2,18]],[19,[2,19]],[23,[2,23]],[25,[1,25]],[27,[2,27]],[29,[1,29]],[30,[2,30]],[31,[1,31]]],"bbChildren":[],"edgeInfos":[[2,[[6,{"id":15,"when":true}],[12,{"id":15,"when":false}]]],[0,[[1,0]]],[1,[[2,0]]],[7,[[8,0]]],[6,[[5,0]]],[5,[[7,0]]],[8,[[15,0]]],[15,[[17,0]]],[13,[[14,0]]],[12,[[11,0]]],[11,[[13,0]]],[14,[[15,0]]],[19,[[16,0]]],[18,[[19,0]]],[17,[[18,0]]],[25,[[27,0]]],[23,[[25,0]]],[29,[[30,0]]],[27,[[29,0]]],[30,[[16,0]]],[16,[[23,{"id":31,"when":true}],[31,{"id":31,"when":false}]]]],"mayHaveBasicBlocks":false},"entryPoints":[0],"exitPoints":[31],"returns":[],"breaks":[],"nexts":[]},"results":{"parse":{"files":[{"parsed":"[1,1,1,42,38,0,\"expr\",false,\"if(unknown > 0) { x <- 2 } else { x <- 5 }\"],[1,1,1,2,1,38,\"IF\",true,\"if\"],[1,3,1,3,2,38,\"'('\",true,\"(\"],[1,4,1,14,9,38,\"expr\",false,\"unknown > 0\"],[1,4,1,10,3,5,\"SYMBOL\",true,\"unknown\"],[1,4,1,10,5,9,\"expr\",false,\"unknown\"],[1,12,1,12,4,9,\"GT\",true,\">\"],[1,14,1,14,6,7,\"NUM_CONST\",true,\"0\"],[1,14,1,14,7,9,\"expr\",false,\"0\"],[1,15,1,15,8,38,\"')'\",true,\")\"],[1,17,1,26,22,38,\"expr\",false,\"{ x <- 2 }\"],[1,17,1,17,12,22,\"'{'\",true,\"{\"],[1,19,1,24,19,22,\"expr\",false,\"x <- 2\"],[1,19,1,19,13,15,\"SYMBOL\",true,\"x\"],[1,19,1,19,15,19,\"expr\",false,\"x\"],[1,21,1,22,14,19,\"LEFT_ASSIGN\",true,\"<-\"],[1,24,1,24,16,17,\"NUM_CONST\",true,\"2\"],[1,24,1,24,17,19,\"expr\",false,\"2\"],[1,26,1,26,18,22,\"'}'\",true,\"}\"],[1,28,1,31,23,38,\"ELSE\",true,\"else\"],[1,33,1,42,35,38,\"expr\",false,\"{ x <- 5 }\"],[1,33,1,33,25,35,\"'{'\",true,\"{\"],[1,35,1,40,32,35,\"expr\",false,\"x <- 5\"],[1,35,1,35,26,28,\"SYMBOL\",true,\"x\"],[1,35,1,35,28,32,\"expr\",false,\"x\"],[1,37,1,38,27,32,\"LEFT_ASSIGN\",true,\"<-\"],[1,40,1,40,29,30,\"NUM_CONST\",true,\"5\"],[1,40,1,40,30,32,\"expr\",false,\"5\"],[1,42,1,42,31,35,\"'}'\",true,\"}\"],[2,1,2,36,84,0,\"expr\",false,\"for(i in 1:x) { print(x); print(i) }\"],[2,1,2,3,41,84,\"FOR\",true,\"for\"],[2,4,2,13,53,84,\"forcond\",false,\"(i in 1:x)\"],[2,4,2,4,42,53,\"'('\",true,\"(\"],[2,5,2,5,43,53,\"SYMBOL\",true,\"i\"],[2,7,2,8,44,53,\"IN\",true,\"in\"],[2,10,2,12,51,53,\"expr\",false,\"1:x\"],[2,10,2,10,45,46,\"NUM_CONST\",true,\"1\"],[2,10,2,10,46,51,\"expr\",false,\"1\"],[2,11,2,11,47,51,\"':'\",true,\":\"],[2,12,2,12,48,50,\"SYMBOL\",true,\"x\"],[2,12,2,12,50,51,\"expr\",false,\"x\"],[2,13,2,13,49,53,\"')'\",true,\")\"],[2,15,2,36,81,84,\"expr\",false,\"{ print(x); print(i) }\"],[2,15,2,15,54,81,\"'{'\",true,\"{\"],[2,17,2,24,64,81,\"expr\",false,\"print(x)\"],[2,17,2,21,55,57,\"SYMBOL_FUNCTION_CALL\",true,\"print\"],[2,17,2,21,57,64,\"expr\",false,\"print\"],[2,22,2,22,56,64,\"'('\",true,\"(\"],[2,23,2,23,58,60,\"SYMBOL\",true,\"x\"],[2,23,2,23,60,64,\"expr\",false,\"x\"],[2,24,2,24,59,64,\"')'\",true,\")\"],[2,25,2,25,65,81,\"';'\",true,\";\"],[2,27,2,34,77,81,\"expr\",false,\"print(i)\"],[2,27,2,31,68,70,\"SYMBOL_FUNCTION_CALL\",true,\"print\"],[2,27,2,31,70,77,\"expr\",false,\"print\"],[2,32,2,32,69,77,\"'('\",true,\"(\"],[2,33,2,33,71,73,\"SYMBOL\",true,\"i\"],[2,33,2,33,73,77,\"expr\",false,\"i\"],[2,34,2,34,72,77,\"')'\",true,\")\"],[2,36,2,36,78,81,\"'}'\",true,\"}\"]","filePath":"/tmp/tmp-3844147-3i9jfga4Yv2w-.R"}],".meta":{}},"normalize":{"ast":{"type":"RProject","files":[{"root":{"type":"RExpressionList","children":[{"type":"RIfThenElse","condition":{"type":"RBinaryOp","location":[1,12,1,12],"lhs":{"type":"RSymbol","location":[1,4,1,10],"content":"unknown","lexeme":"unknown","info":{"fullRange":[1,4,1,10],"adToks":[],"id":0,"parent":2,"role":"bin-l","index":0,"nest":1,"file":"/tmp/tmp-3844147-3i9jfga4Yv2w-.R"}},"rhs":{"location":[1,14,1,14],"lexeme":"0","info":{"fullRange":[1,14,1,14],"adToks":[],"id":1,"parent":2,"role":"bin-r","index":1,"nest":1,"file":"/tmp/tmp-3844147-3i9jfga4Yv2w-.R"},"type":"RNumber","content":{"num":0,"complexNumber":false,"markedAsInt":false}},"operator":">","lexeme":">","info":{"fullRange":[1,4,1,14],"adToks":[],"id":2,"parent":15,"nest":1,"file":"/tmp/tmp-3844147-3i9jfga4Yv2w-.R","role":"if-c"}},"then":{"type":"RExpressionList","children":[{"type":"RBinaryOp","location":[1,21,1,22],"lhs":{"type":"RSymbol","location":[1,19,1,19],"content":"x","lexeme":"x","info":{"fullRange":[1,19,1,19],"adToks":[],"id":5,"parent":7,"role":"bin-l","index":0,"nest":1,"file":"/tmp/tmp-3844147-3i9jfga4Yv2w-.R"}},"rhs":{"location":[1,24,1,24],"lexeme":"2","info":{"fullRange":[1,24,1,24],"adToks":[],"id":6,"parent":7,"role":"bin-r","index":1,"nest":1,"file":"/tmp/tmp-3844147-3i9jfga4Yv2w-.R"},"type":"RNumber","content":{"num":2,"complexNumber":false,"markedAsInt":false}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,19,1,24],"adToks":[],"id":7,"parent":8,"nest":1,"file":"/tmp/tmp-3844147-3i9jfga4Yv2w-.R","index":0,"role":"el-c"}}],"grouping":[{"type":"RSymbol","location":[1,17,1,17],"content":"{","lexeme":"{","info":{"fullRange":[1,17,1,26],"adToks":[],"id":3,"parent":8,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-3844147-3i9jfga4Yv2w-.R"}},{"type":"RSymbol","location":[1,26,1,26],"content":"}","lexeme":"}","info":{"fullRange":[1,17,1,26],"adToks":[],"id":4,"parent":8,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-3844147-3i9jfga4Yv2w-.R"}}],"info":{"adToks":[],"id":8,"parent":15,"nest":1,"file":"/tmp/tmp-3844147-3i9jfga4Yv2w-.R","index":1,"role":"if-then"}},"location":[1,1,1,2],"lexeme":"if","info":{"fullRange":[1,1,1,42],"adToks":[],"id":15,"parent":32,"nest":1,"file":"/tmp/tmp-3844147-3i9jfga4Yv2w-.R","index":0,"role":"el-c"},"otherwise":{"type":"RExpressionList","children":[{"type":"RBinaryOp","location":[1,37,1,38],"lhs":{"type":"RSymbol","location":[1,35,1,35],"content":"x","lexeme":"x","info":{"fullRange":[1,35,1,35],"adToks":[],"id":11,"parent":13,"role":"bin-l","index":0,"nest":1,"file":"/tmp/tmp-3844147-3i9jfga4Yv2w-.R"}},"rhs":{"location":[1,40,1,40],"lexeme":"5","info":{"fullRange":[1,40,1,40],"adToks":[],"id":12,"parent":13,"role":"bin-r","index":1,"nest":1,"file":"/tmp/tmp-3844147-3i9jfga4Yv2w-.R"},"type":"RNumber","content":{"num":5,"complexNumber":false,"markedAsInt":false}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,35,1,40],"adToks":[],"id":13,"parent":14,"nest":1,"file":"/tmp/tmp-3844147-3i9jfga4Yv2w-.R","index":0,"role":"el-c"}}],"grouping":[{"type":"RSymbol","location":[1,33,1,33],"content":"{","lexeme":"{","info":{"fullRange":[1,33,1,42],"adToks":[],"id":9,"parent":14,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-3844147-3i9jfga4Yv2w-.R"}},{"type":"RSymbol","location":[1,42,1,42],"content":"}","lexeme":"}","info":{"fullRange":[1,33,1,42],"adToks":[],"id":10,"parent":14,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-3844147-3i9jfga4Yv2w-.R"}}],"info":{"adToks":[],"id":14,"parent":15,"nest":1,"file":"/tmp/tmp-3844147-3i9jfga4Yv2w-.R","index":2,"role":"if-other"}}},{"type":"RForLoop","variable":{"type":"RSymbol","location":[2,5,2,5],"content":"i","lexeme":"i","info":{"adToks":[],"id":16,"parent":31,"role":"for-var","index":0,"nest":1,"file":"/tmp/tmp-3844147-3i9jfga4Yv2w-.R"}},"vector":{"type":"RBinaryOp","location":[2,11,2,11],"lhs":{"location":[2,10,2,10],"lexeme":"1","info":{"fullRange":[2,10,2,10],"adToks":[],"id":17,"parent":19,"role":"bin-l","index":0,"nest":1,"file":"/tmp/tmp-3844147-3i9jfga4Yv2w-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"rhs":{"type":"RSymbol","location":[2,12,2,12],"content":"x","lexeme":"x","info":{"fullRange":[2,12,2,12],"adToks":[],"id":18,"parent":19,"role":"bin-r","index":1,"nest":1,"file":"/tmp/tmp-3844147-3i9jfga4Yv2w-.R"}},"operator":":","lexeme":":","info":{"fullRange":[2,10,2,12],"adToks":[],"id":19,"parent":31,"nest":1,"file":"/tmp/tmp-3844147-3i9jfga4Yv2w-.R","index":1,"role":"for-vec"}},"body":{"type":"RExpressionList","children":[{"type":"RFunctionCall","named":true,"location":[2,17,2,21],"lexeme":"print","functionName":{"type":"RSymbol","location":[2,17,2,21],"content":"print","lexeme":"print","info":{"fullRange":[2,17,2,24],"adToks":[],"id":22,"parent":25,"role":"call-name","index":0,"nest":1,"file":"/tmp/tmp-3844147-3i9jfga4Yv2w-.R"}},"arguments":[{"type":"RArgument","location":[2,23,2,23],"lexeme":"x","value":{"type":"RSymbol","location":[2,23,2,23],"content":"x","lexeme":"x","info":{"fullRange":[2,23,2,23],"adToks":[],"id":23,"parent":24,"role":"arg-v","index":0,"nest":1,"file":"/tmp/tmp-3844147-3i9jfga4Yv2w-.R"}},"info":{"fullRange":[2,23,2,23],"adToks":[],"id":24,"parent":25,"nest":1,"file":"/tmp/tmp-3844147-3i9jfga4Yv2w-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[2,17,2,24],"adToks":[],"id":25,"parent":30,"nest":1,"file":"/tmp/tmp-3844147-3i9jfga4Yv2w-.R","index":0,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[2,27,2,31],"lexeme":"print","functionName":{"type":"RSymbol","location":[2,27,2,31],"content":"print","lexeme":"print","info":{"fullRange":[2,27,2,34],"adToks":[],"id":26,"parent":29,"role":"call-name","index":0,"nest":1,"file":"/tmp/tmp-3844147-3i9jfga4Yv2w-.R"}},"arguments":[{"type":"RArgument","location":[2,33,2,33],"lexeme":"i","value":{"type":"RSymbol","location":[2,33,2,33],"content":"i","lexeme":"i","info":{"fullRange":[2,33,2,33],"adToks":[],"id":27,"parent":28,"role":"arg-v","index":0,"nest":1,"file":"/tmp/tmp-3844147-3i9jfga4Yv2w-.R"}},"info":{"fullRange":[2,33,2,33],"adToks":[],"id":28,"parent":29,"nest":1,"file":"/tmp/tmp-3844147-3i9jfga4Yv2w-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[2,27,2,34],"adToks":[],"id":29,"parent":30,"nest":1,"file":"/tmp/tmp-3844147-3i9jfga4Yv2w-.R","index":1,"role":"el-c"}}],"grouping":[{"type":"RSymbol","location":[2,15,2,15],"content":"{","lexeme":"{","info":{"fullRange":[2,15,2,36],"adToks":[],"id":20,"parent":30,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-3844147-3i9jfga4Yv2w-.R"}},{"type":"RSymbol","location":[2,36,2,36],"content":"}","lexeme":"}","info":{"fullRange":[2,15,2,36],"adToks":[],"id":21,"parent":30,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-3844147-3i9jfga4Yv2w-.R"}}],"info":{"adToks":[],"id":30,"parent":31,"nest":1,"file":"/tmp/tmp-3844147-3i9jfga4Yv2w-.R","index":2,"role":"for-b"}},"lexeme":"for","info":{"fullRange":[2,1,2,36],"adToks":[],"id":31,"parent":32,"nest":1,"file":"/tmp/tmp-3844147-3i9jfga4Yv2w-.R","index":1,"role":"el-c"},"location":[2,1,2,3]}],"info":{"adToks":[],"id":32,"nest":0,"file":"/tmp/tmp-3844147-3i9jfga4Yv2w-.R","role":"root","index":0}},"filePath":"/tmp/tmp-3844147-3i9jfga4Yv2w-.R"}],"info":{"id":33}},".meta":{}},"dataflow":{"unknownReferences":[],"in":[{"nodeId":15,"name":"if","type":2},{"nodeId":0,"name":"unknown","type":1024},{"nodeId":2,"name":">","type":2},{"nodeId":7,"name":"<-","cds":[{"id":15,"when":true}],"type":2},{"nodeId":13,"name":"<-","cds":[{"id":15,"when":false}],"type":2},{"nodeId":8,"name":"{","cds":[{"id":15,"when":true}],"type":2},{"nodeId":14,"name":"{","cds":[{"id":15,"when":false}],"type":2},{"nodeId":31,"name":"for","type":2},{"nodeId":19,"name":":","type":2},{"nodeId":25,"name":"print","type":2},{"nodeId":29,"name":"print","type":2}],"out":[{"nodeId":5,"name":"x","type":4,"definedAt":7,"cds":[{"id":15,"when":true}],"value":[6]},{"nodeId":11,"name":"x","type":4,"definedAt":13,"cds":[{"id":15,"when":false}],"value":[12]},{"nodeId":16,"name":"i","type":1}],"environment":{"level":0,"current":{"id":1775,"parent":"<BuiltInEnvironment>","memory":[["x",[{"nodeId":5,"name":"x","type":4,"definedAt":7,"cds":[{"id":15,"when":true}],"value":[6]},{"nodeId":11,"name":"x","type":4,"definedAt":13,"cds":[{"id":15,"when":false}],"value":[12]}]],["#sink:output",[{"nodeId":15,"name":"#sink:output","type":4,"definedAt":15,"cds":[]},{"nodeId":25,"name":"#sink:output","type":4,"definedAt":25,"cds":[]},{"nodeId":29,"name":"#sink:output","type":4,"definedAt":29,"cds":[]}]],["i",[{"nodeId":16,"name":"i","type":1,"definedAt":31,"value":[19],"iterated":true}]]],"globalEnv":true}},"graph":{"rootVertices":[0,1,2,6,5,7,8,12,11,13,14,15,16,17,18,19,23,25,27,29,30,31],"vertexInformation":[[0,{"tag":"use","id":0}],[1,{"tag":"value","id":1}],[2,{"tag":"fcall","id":2,"name":">","onlyBuiltin":true,"args":[{"nodeId":0,"type":32},{"nodeId":1,"type":32}],"origin":["builtin:d"]}],[6,{"tag":"value","id":6}],[5,{"tag":"vdef","id":5,"cds":[{"id":15,"when":true}],"source":[6]}],[7,{"tag":"fcall","id":7,"name":"<-","onlyBuiltin":true,"cds":[{"id":15,"when":true}],"args":[{"nodeId":5,"type":32},{"nodeId":6,"type":32}],"origin":["builtin:assign"]}],[8,{"tag":"fcall","id":8,"name":"{","onlyBuiltin":true,"cds":[{"id":15,"when":true}],"args":[{"nodeId":7,"type":32}],"origin":["builtin:el"]}],[12,{"tag":"value","id":12}],[11,{"tag":"vdef","id":11,"cds":[{"id":15,"when":false}],"source":[12]}],[13,{"tag":"fcall","id":13,"name":"<-","onlyBuiltin":true,"cds":[{"id":15,"when":false}],"args":[{"nodeId":11,"type":32},{"nodeId":12,"type":32}],"origin":["builtin:assign"]}],[14,{"tag":"fcall","id":14,"name":"{","onlyBuiltin":true,"cds":[{"id":15,"when":false}],"args":[{"nodeId":13,"type":32}],"origin":["builtin:el"]}],[15,{"tag":"fcall","id":15,"name":"if","onlyBuiltin":true,"args":[{"nodeId":2,"type":32},{"nodeId":8,"type":32},{"nodeId":14,"type":32}],"origin":["builtin:ite"]}],[16,{"tag":"vdef","id":16,"source":[19]}],[17,{"tag":"value","id":17}],[18,{"tag":"use","id":18}],[19,{"tag":"fcall","id":19,"name":":","onlyBuiltin":true,"args":[{"nodeId":17,"type":32},{"nodeId":18,"type":32}],"origin":["builtin:d"]}],[23,{"tag":"use","id":23,"cds":[{"id":31,"when":true}]}],[25,{"tag":"fcall","id":25,"name":"print","onlyBuiltin":true,"cds":[{"id":31,"when":true}],"args":[{"nodeId":23,"type":32}],"origin":["builtin:d"]}],[27,{"tag":"use","id":27,"cds":[{"id":31,"when":true}]}],[29,{"tag":"fcall","id":29,"name":"print","onlyBuiltin":true,"cds":[{"id":31,"when":true}],"args":[{"nodeId":27,"type":32}],"origin":["builtin:d"]}],[30,{"tag":"fcall","id":30,"name":"{","onlyBuiltin":true,"cds":[{"id":31,"when":true}],"args":[{"nodeId":25,"type":32},{"nodeId":29,"type":32}],"origin":["builtin:el"]}],[31,{"tag":"fcall","id":31,"name":"for","onlyBuiltin":true,"args":[{"nodeId":16,"type":32},{"nodeId":19,"type":32},{"nodeId":30,"type":32}],"origin":["builtin:fl"]}]],"edgeInformation":[[2,[[0,{"types":65}],[1,{"types":65}],[6,{"types":8192,"cd":{"id":15,"when":true}}],[12,{"types":8192,"cd":{"id":15,"when":false}}],["built-in:>",{"types":5}]]],[0,[[1,{"types":4096}]]],[1,[[2,{"types":4096}]]],[7,[[6,{"types":65}],[5,{"types":72}],["built-in:<-",{"types":5}],[8,{"types":4096}]]],[6,[[5,{"types":4096}]]],[5,[[7,{"types":4098}],[6,{"types":2}]]],[8,[[7,{"types":72}],["built-in:{",{"types":5}],[15,{"types":4096}]]],[15,[[8,{"types":72}],[14,{"types":72}],[2,{"types":65}],["built-in:if",{"types":5}],[17,{"types":4096}]]],[13,[[12,{"types":65}],[11,{"types":72}],["built-in:<-",{"types":5}],[14,{"types":4096}]]],[12,[[11,{"types":4096}]]],[11,[[13,{"types":4098}],[12,{"types":2}]]],[14,[[13,{"types":72}],["built-in:{",{"types":5}],[15,{"types":4096}]]],[19,[[17,{"types":65}],[18,{"types":65}],[16,{"types":4096}],["built-in::",{"types":5}]]],[18,[[5,{"types":1}],[11,{"types":1}],[19,{"types":4096}]]],[17,[[18,{"types":4096}]]],[25,[[23,{"types":73}],["built-in:print",{"types":5}],[27,{"types":4096}]]],[23,[[5,{"types":1}],[11,{"types":1}],[25,{"types":4096}]]],[29,[[27,{"types":73}],["built-in:print",{"types":5}],[30,{"types":4096}]]],[27,[[16,{"types":1}],[29,{"types":4096}]]],[30,[[25,{"types":64}],[29,{"types":72}],["built-in:{",{"types":5}],[16,{"types":4096}]]],[16,[[19,{"types":2}],[23,{"types":8192,"cd":{"id":31,"when":true}}],[31,{"types":8192,"cd":{"id":31,"when":false}}]]],[31,[[16,{"types":64}],[19,{"types":65}],[30,{"types":320}],["built-in:for",{"types":5}]]]],"_unknownSideEffects":[],"_ambientAccess":[[15,{"reads":["#options","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}],[25,{"reads":["#option:digits","#option:width","#option:max.print","#option:digits.secs","#option:useFancyQuotes","#option:scipen","#option:OutDec","#option:*","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}],[29,{"reads":["#options","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}]]},"entryPoint":15,"cfgEntry":0,"exitPoints":[{"type":0,"nodeId":31}],"hooks":[],".meta":{}}}}
```

</details>
</li>
</ol>

The complete round-trip covers validating the messages as well as starting and stopping the internal mock server.

</details>

&nbsp;

<a id="analysis-format-n-quads"></a>
**Retrieve the Output as RDF N-Quads**

The default response is formatted as JSON.
However, by specifying `format: "n-quads"`, you can retrieve the individual results (e.g., the [Normalized AST](https://github.com/flowr-analysis/flowr/wiki/Normalized-AST)),
as [RDF N-Quads](https://www.w3.org/TR/n-quads/).
This works with and without the control flow graph as described [above](#analysis-include-cfg).

<details>
<summary>Requesting RDF N-Quads</summary>

_Note:_ even though we pretty-print these messages, they are sent as a single line, ending with a newline.

The following lists all messages that were sent and received in case you want to reproduce the scenario:

<ol>
<li> <code>hello</code> (response)
<details> 

<summary> Show Details </summary>

The first message is always a hello message.

```json
{"type":"hello","clientName":"client-0","versions":{"flowr":"2.17.20","r":"4.6.2","engine":"r-shell"}}
```

</details>
</li>

<li> <b><code>request-file-analysis</code> (request)</b>
<details open> 

<summary> Show Details </summary>

```json
{"type":"request-file-analysis","id":"1","filetoken":"x","content":"x <- 1\nx + 1","format":"n-quads","cfg":true}
```

</details>
</li>

<li> <code>response-file-analysis</code> (response)
<details> 

<summary> Show Details </summary>

The base message format is still JSON, only the individual results get converted.
While the context is derived from the `filename`, we currently offer no way to customize other parts of the quads 
(please open a [new issue](https://github.com/flowr-analysis/flowr/issues/new/choose) if you require this).

_As the code is pretty long, we inhibit pretty printing and syntax highlighting (JSON, hiding built-in):_

```text
{"type":"response-file-analysis","format":"n-quads","id":"1","cfg":"<https://uni-ulm.de/r-ast/unknown/0> <https://uni-ulm.de/r-ast/rootIds> \"1\"^^<http://www.w3.org/2001/XMLSchema#integer> <unknown> .\n<https://uni-ulm.de/r-ast/unknown/0> <https://uni-ulm.de/r-ast/rootIds> \"0\"^^<http://www.w3.org/2001/XMLSchema#integer> <unknown> .\n<https://uni-ulm.de/r-ast/unknown/0> <https://uni-ulm.de/r-ast/rootIds> \"2\"^^<http://www.w3.org/2001/XMLSchema#integer> <unknown> .\n<https://uni-ulm.de/r-ast/unknown/0> <https://uni-ulm.de/r-ast/rootIds> \"3\"^^<http://www.w3.org/2001/XMLSchema#integer> <unknown> .\n<https://uni-ulm.de/r-ast/unknown/0> <https://uni-ulm.de/r-ast/rootIds> \"4\"^^<http://www.w3.org/2001/XMLSchema#integer> <unknown> .\n<https://uni-ulm.de/r-ast/unknown/0> <https://uni-ulm.de/r-ast/rootIds> \"5\"^^<http://www.w3.org/2001/XMLSchema#integer> <unknown> .\n<https://uni-ulm.de/r-ast/unknown/0> <https://uni-ulm.de/r-ast/vertices> <https://uni-ulm.de/r-ast/unknown/1> <unknown> .\n<https://uni-ulm.de/r-ast/unknown/1> <https://uni-ulm.de/r-ast/next> <https://uni-ulm.de/r-ast/unknown/2> <unknown> .\n<https://uni-ulm.de/r-ast/unknown/1> <https://uni-ulm.de/r-ast/id> \"1\"^^<http://www.w3.org/2001/XMLSchema#integer> <unknown> .\n<https://uni-ulm.de/r-ast/unknown/0> <https://uni-ulm.de/r-ast/vertices> <https://uni-ulm.de/r-ast/unknown/2> <unknown> .\n<https://uni-ulm.de/r-ast/unknown/2> <https://uni-ulm.de/r-ast/next> <https://uni-ulm.de/r-ast/unknown/3> <unknown> .\n<https://uni-ulm.de/r-ast/unknown/2> <https://uni-ulm.de/r-ast/id> \"0\"^^<http://www.w3.org/2001/XMLSchema#integer> <unknown> .\n<https://uni-ulm.de/r-ast/unknown/0> <https://uni-ulm.de/r-ast/vertices> <https://uni-ulm.de/r-ast/unknown/3> <unknown> .\n<https://uni-ulm.de/r-ast/unknown/3> <https://uni-ulm.de/r-ast/next> <https://uni-ulm.de/r-ast/unknown/4> <unknown> .\n<https://uni-ulm.de/r-ast/unknown/3> <https://uni-ulm.de/r-ast/id> \"2\"^^<http://www.w3.org/2001/XMLSchema#integer> <unknown> .\n<https://uni-ulm.de/r-ast/unknown/0> <https://uni-ulm.de/r-ast/vertices> <https://uni-ulm.de/r-ast/unknown/4> <unknown> .\n<https://uni-ulm.de/r-ast/unknown/4> <https://uni-ulm.de/r-ast/next> <https://uni-ulm.de/r-ast/unknown/5> <unknown> .\n<https://uni-ulm.de/r-ast/unknown/4> <https://uni-ulm.de/r-ast/id> \"3\"^^<http://www.w3.org/2001/XMLSchema#integer> <unknown> .\n<https://uni-ulm.de/r-ast/unknown/0> <https://uni-ulm.de/r-ast/vertices> <https://uni-ulm.de/r-ast/unknown/5> <unknown> .\n<https://uni-ulm.de/r-ast/unknown/5> <https://uni-ulm.de/r-ast/next> <https://uni-ulm.de/r-ast/unknown/6> <unknown> .\n<https://uni-ulm.de/r-ast/unknown/5> <https://uni-ulm.de/r-ast/id> \"4\"^^<http://www.w3.org/2001/XMLSchema#integer> <unknown> .\n<https://uni-ulm.de/r-ast/unknown/0> <https://uni-ulm.de/r-ast/vertices> <https://uni-ulm.de/r-ast/unknown/6> <unknown> .\n<https://uni-ulm.de/r-ast/unknown/6> <https://uni-ulm.de/r-ast/id> \"5\"^^<http://www.w3.org/2001/XMLSchema#integer> <unknown> .\n<https://uni-ulm.de/r-ast/unknown/0> <https://uni-ulm.de/r-ast/edges> <https://uni-ulm.de/r-ast/unknown/7> <unknown> .\n<https://uni-ulm.de/r-ast/unknown/7> <https://uni-ulm.de/r-ast/next> <https://uni-ulm.de/r-ast/unknown/8> <unknown> .\n<https://uni-ulm.de/r-ast/unknown/7> <https://uni-ulm.de/r-ast/from> \"2\"^^<http://www.w3.org/2001/XMLSchema#integer> <unknown> .\n<https://uni-ulm.de/r-ast/unknown/7> <https://uni-ulm.de/r-ast/to> \"3\"^^<http://www.w3.org/2001/XMLSchema#integer> <unknown> .\n<https://uni-ulm.de/r-ast/unknown/7> <https://uni-ulm.de/r-ast/type> \"0\"^^<http://www.w3.org/2001/XMLSchema#integer> <unknown> .\n<https://uni-ulm.de/r-ast/unknown/0> <https://uni-ulm.de/r-ast/edges> <https://uni-ulm.de/r-ast/unknown/8> <unknown> .\n<https://uni-ulm.de/r-ast/unknown/8> <https://uni-ulm.de/r-ast/next> <https://uni-ulm.de/r-ast/unknown/9> <unknown> .\n<https://uni-ulm.de/r-ast/unknown/8> <https://uni-ulm.de/r-ast/from> \"1\"^^<http://www.w3.org/2001/XMLSchema#integer> <unknown> .\n<https://uni-ulm.de/r-ast/unknown/8> <https://uni-ulm.de/r-ast/to> \"0\"^^<http://www.w3.org/2001/XMLSchema#integer> <unknown> .\n<https://uni-ulm.de/r-ast/unknown/8> <https://uni-ulm.de/r-ast/type> \"0\"^^<http://www.w3.org/2001/XMLSchema#integer> <unknown> .\n<https://uni-ulm.de/r-ast/unknown/0> <https://uni-ulm.de/r-ast/edges> <https://uni-ulm.de/r-ast/unknown/9> <unknown> .\n<https://uni-ulm.de/r-ast/unknown/9> <https://uni-ulm.de/r-ast/next> <https://uni-ulm.de/r-ast/unknown/10> <unknown> .\n<https://uni-ulm.de/r-ast/unknown/9> <https://uni-ulm.de/r-ast/from> \"0\"^^<http://www.w3.org/2001/XMLSchema#integer> <unknown> .\n<https://uni-ulm.de/r-ast/unknown/9> <https://uni-ulm.de/r-ast/to> \"2\"^^<http://www.w3.org/2001/XMLSchema#integer> <unknown> .\n<https://uni-ulm.de/r-ast/unknown/9> <https://uni-ulm.de/r-ast/type> \"0\"^^<http://www.w3.org/2001/XMLSchema#integer> <unknown> .\n<https://uni-ulm.de/r-ast/unknown/0> <https://uni-ulm.de/r-ast/edges> <https://uni-ulm.de/r-ast/unknown/10> <unknown> .\n<https://uni-ulm.de/r-ast/unknown/10> <https://uni-ulm.de/r-ast/next> <https://uni-ulm.de/r-ast/unknown/11> <unknown> .\n<https://uni-ulm.de/r-ast/unknown/10> <https://uni-ulm.de/r-ast/from> \"3\"^^<http://www.w3.org/2001/XMLSchema#integer> <unknown> .\n<https://uni-ulm.de/r-ast/unknown/10> <https://uni-ulm.de/r-ast/to> \"4\"^^<http://www.w3.org/2001/XMLSchema#integer> <unknown> .\n<https://uni-ulm.de/r-ast/unknown/10> <https://uni-ulm.de/r-ast/type> \"0\"^^<http://www.w3.org/2001/XMLSchema#integer> <unknown> .\n<https://uni-ulm.de/r-ast/unknown/0> <https://uni-ulm.de/r-ast/edges> <https://uni-ulm.de/r-ast/unknown/11> <unknown> .\n<https://uni-ulm.de/r-ast/unknown/11> <https://uni-ulm.de/r-ast/from> \"4\"^^<http://www.w3.org/2001/XMLSchema#integer> <unknown> .\n<https://uni-ulm.de/r-ast/unknown/11> <https://uni-ulm.de/r-ast/to> \"5\"^^<http://www.w3.org/2001/XMLSchema#integer> <unknown> .\n<https://uni-ulm.de/r-ast/unknown/11> <https://uni-ulm.de/r-ast/type> \"0\"^^<http://www.w3.org/2001/XMLSchema#integer> <unknown> .\n<https://uni-ulm.de/r-ast/unknown/0> <https://uni-ulm.de/r-ast/entryPoints> \"1\"^^<http://www.w3.org/2001/XMLSchema#integer> <unknown> .\n<https://uni-ulm.de/r-ast/unknown/0> <https://uni-ulm.de/r-ast/exitPoints> \"5\"^^<http://www.w3.org/2001/XMLSchema#integer> <unknown> .\n","results":{"parse":"<https://uni-ulm.de/r-ast/unknown/0> <https://uni-ulm.de/r-ast/token> \"exprlist\" <unknown> .\n<https://uni-ulm.de/r-ast/unknown/0> <https://uni-ulm.de/r-ast/text> \"\" <unknown> .\n<https://uni-ulm.de/r-ast/unknown/0> <https://uni-ulm.de/r-ast/id> \"0\"^^<http://www.w3.org/2001/XMLSchema#integer> <unknown> .\n<https://uni-ulm.de/r-ast/unknown/0> <https://uni-ulm.de/r-ast/parent> \"0\"^^<http://www.w3.org/2001/XMLSchema#integer> <unknown> .\n<https://uni-ulm.de/r-ast/unknown/0> <https://uni-ulm.de/r-ast/line1> \"1\"^^<http://www.w3.org/2001/XMLSchema#integer> <unknown> .\n<https://uni-ulm.de/r-ast/unknown/0> <https://uni-ulm.de/r-ast/col1> \"1\"^^<http://www.w3.org/2001/XMLSchema#integer> <unknown> .\n<https://uni-ulm.de/r-ast/unknown/0> <https://uni-ulm.de/r-ast/line2> \"2\"^^<http://www.w3.org/2001/XMLSchema#integer> <unknown> .\n<https://uni-ulm.de/r-ast/unknown/0> <https://uni-ulm.de/r-ast/col2> \"5\"^^<http://www.w3.org/2001/XMLSchema#integer> <unknown> .\n<https://uni-ulm.de/r-ast/unknown/0> <https://uni-ulm.de/r-ast/children> <https://uni-ulm.de/r-ast/unknown/1> <unknown> .\n<https://uni-ulm.de/r-ast/unknown/1> <https://uni-ulm.de/r-ast/next> <https://uni-ulm.de/r-ast/unknown/2> <unknown> .\n<https://uni-ulm.de/r-ast/unknown/1> <https://uni-ulm.de/r-ast/line1> \"1\"^^<http://www.w3.org/2001/XMLSchema#integer> <unknown> .\n<https://uni-ulm.de/r-ast/unknown/1> <https://uni-ulm.de/r-ast/col1> \"1\"^^<http://www.w3.org/2001/XMLSchema#integer> <unknown> .\n<https://uni-ulm.de/r-ast/unknown/1> <https://uni-ulm.de/r-ast/line2> \"1\"^^<http://www.w3.org/2001/XMLSchema#integer> <unknown> .\n<https://uni-ulm.de/r-ast/unknown/1> <https://uni-ulm.de/r-ast/col2> \"6\"^^<http://www.w3.org/2001/XMLSchema#integer> <unknown> .\n<https://uni-ulm.de/r-ast/unknown/1> <https://uni-ulm.de/r-ast/id> \"7\"^^<http://www.w3.org/2001/XMLSchema#integer> <unknown> .\n<https://uni-ulm.de/r-ast/unknown/1> <https://uni-ulm.de/r-ast/parent> \"0\"^^<http://www.w3.org/2001/XMLSchema#integer> <unknown> .\n<https://uni-ulm.de/r-ast/unknown/1> <https://uni-ulm.de/r-ast/token> \"expr\" <unknown> .\n<https://uni-ulm.de/r-ast/unknown/1> <https://uni-ulm.de/r-ast/terminal> \"false\"^^<http://www.w3.org/2001/XMLSchema#boolean> <unknown> .\n<https://uni-ulm.de/r-ast/unknown/1> <https://uni-ulm.de/r-ast/text> \"x <- 1\" <unknown> .\n<https://uni-ulm.de/r-ast/unknown/1> <https://uni-ulm.de/r-ast/children> <https://uni-ulm.de/r-ast/unknown/3> <unknown> .\n<https://uni-ulm.de/r-ast/unknown/3> <https://uni-ulm.de/r-ast/next> <https://uni-ulm.de/r-ast/unknown/4> <unknown> .\n<https://uni-ulm.de/r-ast/unknown/3> <https://uni-ulm.de/r-ast/line1> \"1\"^^<http://www.w3.org/2001/XMLSchema#integer> <unknown> .\n<https://uni-ulm.de/r-ast/unknown/3> <https://uni-ulm.de/r-ast/col1> \"1\"^^<http://www.w3.org/2001/XMLSchema#integer> <unknown> .\n<https://uni-ulm.de/r-ast/unknown/3> <https://uni-ulm.de/r-ast/line2> \"1\"^^<http://www.w3.org/2001/XMLSchema#integer> <unknown> .\n<https://uni-ulm.de/r-ast/unknown/3> <https://uni-ulm.de/r-ast/col2> \"1\"^^<http://www.w3.org/2001/XMLSchema#integer> <unknown> .\n<https://uni-ulm.de/r-ast/unknown/3> <https://uni-ulm.de/r-ast/id> \"3\"^^<http://www.w3.org/2001/XMLSchema#integer> <unknown> .\n<https://uni-ulm.de/r-ast/unknown/3> <https://uni-ulm.de/r-ast/parent> \"7\"^^<http://www.w3.org/2001/XMLSchema#integer> <unknown> .\n<https://uni-ulm.de/r-ast/unknown/3> <https://uni-ulm.de/r-ast/token> \"expr\" <unknown> .\n<https://uni-ulm.de/r-ast/unknown/3> <https://uni-ulm.de/r-ast/terminal> \"false\"^^<http://www.w3.org/2001/XMLSchema#boolean> <unknown> .\n<https://uni-ulm.de/r-ast/unknown/3> <https://uni-ulm.de/r-ast/text> \"x\" <unknown> .\n<https://uni-ulm.de/r-ast/unknown/3> <https://uni-ulm.de/r-ast/children> <https://uni-ulm.de/r-ast/unknown/5> <unknown> .\n<https://uni-ulm.de/r-ast/unknown/5> <https://uni-ulm.de/r-ast/line1> \"1\"^^<http://www.w3.org/2001/XMLSchema#integer> <unknown> .\n<https://uni-ulm.de/r-ast/unknown/5> <https://uni-ulm.de/r-ast/col1> \"1\"^^<http://www.w3.org/2001/XMLSchema#integer> <unknown> .\n<https://uni-ulm.de/r-ast/unknown/5> <https://uni-ulm.de/r-ast/line2> \"1\"^^<http://www.w3.org/2001/XMLSchema#integer> <unknown> .\n<https://uni-ulm.de/r-ast/unknown/5> <https://uni-ulm.de/r-ast/col2> \"1\"^^<http://www.w3.org/2001/XMLSchema#integer> <unknown> .\n<https://uni-ulm.de/r-ast/unknown/5> <https://uni-ulm.de/r-ast/id> \"1\"^^<http://www.w3.org/2001/XMLSchema#integer> <unknown> .\n<https://uni-ulm.de/r-ast/unknown/5> <https://uni-ulm.de/r-ast/parent> \"3\"^^<http://www.w3.org/2001/XMLSchema#integer> <unknown> .\n<https://uni-ulm.de/r-ast/unknown/5> <https://uni-ulm.de/r-ast/token> \"SYMBOL\" <unknown> .\n<https://uni-ulm.de/r-ast/unknown/5> <https://uni-ulm.de/r-ast/terminal> \"true\"^^<http://www.w3.org/2001/XMLSchema#boolean> <unknown> .\n<https://uni-ulm.de/r-ast/unknown/5> <https://uni-ulm.de/r-ast/text> \"x\" <unknown> .\n<https://uni-ulm.de/r-ast/unknown/1> <https://uni-ulm.de/r-ast/children> <https://uni-ulm.de/r-ast/unknown/4> <unknown> .\n<https://uni-ulm.de/r-ast/unknown/4> <https://uni-ulm.de/r-ast/next> <https://uni-ulm.de/r-ast/unknown/6> <unknown> .\n<https://uni-ulm.de/r-ast/unknown/4> <https://uni-ulm.de/r-ast/line1> \"1\"^^<http://www.w3.org/2001/XMLSchema#integer> <unknown> .\n<https://uni-ulm.de/r-ast/unknown/4> <https://uni-ulm.de/r-ast/col1> \"3\"^^<http://www.w3.org/2001/XMLSchema#integer> <unknown> .\n<https://uni-ulm.de/r-ast/unknown/4> <https://uni-ulm.de/r-ast/line2> \"1\"^^<http://www.w3.org/2001/XMLSchema#integer> <unknown> .\n<https://uni-ulm.de/r-ast/unknown/4> <https://uni-ulm.de/r-ast/col2> \"4\"^^<http://www.w3.org/2001/XMLSchema#integer> <unknown> .\n<https://uni-ulm.de/r-ast/unknown/4> <https://uni-ulm.de/r-ast/id> \"2\"^^<http://www.w3.org/2001/XMLSchema#integer> <unknown> .\n<https://uni-ulm.de/r-ast/unknown/4> <https://uni-ulm.de/r-ast/parent> \"7\"^^<http://www.w3.org/2001/XMLSchema#integer> <unknown> .\n<https://uni-ulm.de/r-ast/unknown/4> <https://uni-ulm.de/r-ast/token> \"LEFT_ASSIGN\" <unknown> .\n<https://uni-ulm.de/r-ast/unknown/4> <https://uni-ulm.de/r-ast/terminal> \"true\"^^<http://www.w3.org/2001/XMLSchema#boolean> <unknown> .\n<https://uni-ulm.de/r-ast/unknown/4> <https://uni-ulm.de/r-ast/text> \"<-\" <unknown> .\n<https://uni-ulm.de/r-ast/unknown/1> <https://uni-ulm.de/r-ast/children> <https://uni-ulm.de/r-ast/unknown/6> <unknown> .\n<https://uni-ulm.de/r-ast/unknown/6> <https://uni-ulm.de/r-ast/line1> \"1\"^^<http://www.w3.org/2001/XMLSchema#integer> <unknown> .\n<https://uni-ulm.de/r-ast/unknown/6> <https://uni-ulm.de/r-ast/col1> \"6\"^^<http://www.w3.org/2001/XMLSchema#integer> <unknown> .\n<https://uni-ulm.de/r-ast/unknown/6> <https://uni-ulm.de/r-ast/line2> \"1\"^^<http://www.w3.org/2001/XMLSchema#integer> <unknown> .\n<https://uni-ulm.de/r-ast/unknown/6> <https://uni-ulm.de/r-ast/col2> \"6\"^^<http://www.w3.org/2001/XMLSchema#integer> <unknown> .\n<https://uni-ulm.de/r-ast/unknown/6> <https://uni-ulm.de/r-ast/id> \"5\"^^<http://www.w3.org/2001/XMLSchema#integer> <unknown> .\n<https://uni-ulm.de/r-ast/unknown/6> <https://uni-ulm.de/r-ast/parent> \"7\"^^<http://www.w3.org/2001/XMLSchema#integer> <unknown> .\n<https://uni-ulm.de/r-ast/unknown/6> <https://uni-ulm.de/r-ast/token> \"expr\" <unknown> .\n<https://uni-ulm.de/r-ast/unknown/6> <https://uni-ulm.de/r-ast/terminal> \"false\"^^<http://www.w3.org/2001/XMLSchema#boolean> <unknown> .\n<https://uni-ulm.de/r-ast/unknown/6> <https://uni-ulm.de/r-ast/text> \"1\" <unknown> .\n<https://uni-ulm.de/r-ast/unknown/6> <https://uni-ulm.de/r-ast/children> <https://uni-ulm.de/r-ast/unknown/7> <unknown> .\n<https://uni-ulm.de/r-ast/unknown/7> <https://uni-ulm.de/r-ast/line1> \"1\"^^<http://www.w3.org/2001/XMLSchema#integer> <unknown> .\n<https://uni-ulm.de/r-ast/unknown/7> <https://uni-ulm.de/r-ast/col1> \"6\"^^<http://www.w3.org/2001/XMLSchema#integer> <unknown> .\n<https://uni-ulm.de/r-ast/unknown/7> <https://uni-ulm.de/r-ast/line2> \"1\"^^<http://www.w3.org/2001/XMLSchema#integer> <unknown> .\n<https://uni-ulm.de/r-ast/unknown/7> <https://uni-ulm.de/r-ast/col2> \"6\"^^<http://www.w3.org/2001/XMLSchema#integer> <unknown> .\n<https://uni-ulm.de/r-ast/unknown/7> <https://uni-ulm.de/r-ast/id> \"4\"^^<http://www.w3.org/2001/XMLSchema#integer> <unknown> .\n<https://uni-ulm.de/r-ast/unknown/7> <https://uni-ulm.de/r-ast/parent> \"5\"^^<http://www.w3.org/2001/XMLSchema#integer> <unknown> .\n<https://uni-ulm.de/r-ast/unknown/7> <https://uni-ulm.de/r-ast/token> \"NUM_CONST\" <unknown> .\n<https://uni-ulm.de/r-ast/unknown/7> <https://uni-ulm.de/r-ast/terminal> \"true\"^^<http://www.w3.org/2001/XMLSchema#boolean> <unknown> .\n<https://uni-ulm.de/r-ast/unknown/7> <https://uni-ulm.de/r-ast/text> \"1\" <unknown> .\n<https://uni-ulm.de/r-ast/unknown/0> <https://uni-ulm.de/r-ast/children> <https://uni-ulm.de/r-ast/unknown/2> <unknown> .\n<https://uni-ulm.de/r-ast/unknown/2> <https://uni-ulm.de/r-ast/line1> \"2\"^^<http://www.w3.org/2001/XMLSchema#integer> <unknown> .\n<https://uni-ulm.de/r-ast/unknown/2> <https://uni-ulm.de/r-ast/col1> \"1\"^^<http://www.w3.org/2001/XMLSchema#integer> <unknown> .\n<https://uni-ulm.de/r-ast/unknown/2> <https://uni-ulm.de/r-ast/line2> \"2\"^^<http://www.w3.org/2001/XMLSchema#integer> <unknown> .\n<https://uni-ulm.de/r-ast/unknown/2> <https://uni-ulm.de/r-ast/col2> \"5\"^^<http://www.w3.org/2001/XMLSchema#integer> <unknown> .\n<https://uni-ulm.de/r-ast/unknown/2> <https://uni-ulm.de/r-ast/id> \"16\"^^<http://www.w3.org/2001/XMLSchema#integer> <unknown> .\n<https://uni-ulm.de/r-ast/unknown/2> <https://uni-ulm.de/r-ast/parent> \"0\"^^<http://www.w3.org/2001/XMLSchema#integer> <unknown> .\n<https://uni-ulm.de/r-ast/unknown/2> <https://uni-ulm.de/r-ast/token> \"expr\" <unknown> .\n<https://uni-ulm.de/r-ast/unknown/2> <https://uni-ulm.de/r-ast/terminal> \"false\"^^<http://www.w3.org/2001/XMLSchema#boolean> <unknown> .\n<https://uni-ulm.de/r-ast/unknown/2> <https://uni-ulm.de/r-ast/text> \"x + 1\" <unknown> .\n<https://uni-ulm.de/r-ast/unknown/2> <https://uni-ulm.de/r-ast/children> <https://uni-ulm.de/r-ast/unknown/8> <unknown> .\n<https://uni-ulm.de/r-ast/unknown/8> <https://uni-ulm.de/r-ast/next> <https://uni-ulm.de/r-ast/unknown/9> <unknown> .\n<https://uni-ulm.de/r-ast/unknown/8> <https://uni-ulm.de/r-ast/line1> \"2\"^^<http://www.w3.org/2001/XMLSchema#integer> <unknown> .\n<https://uni-ulm.de/r-ast/unknown/8> <https://uni-ulm.de/r-ast/col1> \"1\"^^<http://www.w3.org/2001/XMLSchema#integer> <unknown> .\n<https://uni-ulm.de/r-ast/unknown/8> <https://uni-ulm.de/r-ast/line2> \"2\"^^<http://www.w3.org/2001/XMLSchema#integer> <unknown> .\n<https://uni-ulm.de/r-ast/unknown/8> <https://uni-ulm.de/r-ast/col2> \"1\"^^<http://www.w3.org/2001/XMLSchema#integer> <unknown> .\n<https://uni-ulm.de/r-ast/unknown/8> <https://uni-ulm.de/r-ast/id> \"12\"^^<http://www.w3.org/2001/XMLSchema#integer> <unknown> .\n<https://uni-ulm.de/r-ast/unknown/8> <https://uni-ulm.de/r-ast/parent> \"16\"^^<http://www.w3.org/2001/XMLSchema#integer> <unknown> .\n<https://uni-ulm.de/r-ast/unknown/8> <https://uni-ulm.de/r-ast/token> \"expr\" <unknown> .\n<https://uni-ulm.de/r-ast/unknown/8> <https://uni-ulm.de/r-ast/terminal> \"false\"^^<http://www.w3.org/2001/XMLSchema#boolean> <unknown> .\n<https://uni-ulm.de/r-ast/unknown/8> <https://uni-ulm.de/r-ast/text> \"x\" <unknown> .\n<https://uni-ulm.de/r-ast/unknown/8> <https://uni-ulm.de/r-ast/children> <https://uni-ulm.de/r-ast/unknown/10> <unknown> .\n<https://uni-ulm.de/r-ast/unknown/10> <https://uni-ulm.de/r-ast/line1> \"2\"^^<http://www.w3.org/2001/XMLSchema#integer> <unknown> .\n<https://uni-ulm.de/r-ast/unknown/10> <https://uni-ulm.de/r-ast/col1> \"1\"^^<http://www.w3.org/2001/XMLSchema#integer> <unknown> .\n<https://uni-ulm.de/r-ast/unknown/10> <https://uni-ulm.de/r-ast/line2> \"2\"^^<http://www.w3.org/2001/XMLSchema#integer> <unknown> .\n<https://uni-ulm.de/r-ast/unknown/10> <https://uni-ulm.de/r-ast/col2> \"1\"^^<http://www.w3.org/2001/XMLSchema#integer> <unknown> .\n<https://uni-ulm.de/r-ast/unknown/10> <https://uni-ulm.de/r-ast/id> \"10\"^^<http://www.w3.org/2001/XMLSchema#integer> <unknown> .\n<https://uni-ulm.de/r-ast/unknown/10> <https://uni-ulm.de/r-ast/parent> \"12\"^^<http://www.w3.org/2001/XMLSchema#integer> <unknown> .\n<https://uni-ulm.de/r-ast/unknown/10> <https://uni-ulm.de/r-ast/token> \"SYMBOL\" <unknown> .\n<https://uni-ulm.de/r-ast/unknown/10> <https://uni-ulm.de/r-ast/terminal> \"true\"^^<http://www.w3.org/2001/XMLSchema#boolean> <unknown> .\n<https://uni-ulm.de/r-ast/unknown/10> <https://uni-ulm.de/r-ast/text> \"x\" <unknown> .\n<https://uni-ulm.de/r-ast/unknown/2> <https://uni-ulm.de/r-ast/children> <https://uni-ulm.de/r-ast/unknown/9> <unknown> .\n<https://uni-ulm.de/r-ast/unknown/9> <https://uni-ulm.de/r-ast/next> <https://uni-ulm.de/r-ast/unknown/11> <unknown> .\n<https://uni-ulm.de/r-ast/unknown/9> <https://uni-ulm.de/r-ast/line1> \"2\"^^<http://www.w3.org/2001/XMLSchema#integer> <unknown> .\n<https://uni-ulm.de/r-ast/unknown/9> <https://uni-ulm.de/r-ast/col1> \"3\"^^<http://www.w3.org/2001/XMLSchema#integer> <unknown> .\n<https://uni-ulm.de/r-ast/unknown/9> <https://uni-ulm.de/r-ast/line2> \"2\"^^<http://www.w3.org/2001/XMLSchema#integer> <unknown> .\n<https://uni-ulm.de/r-ast/unknown/9> <https://uni-ulm.de/r-ast/col2> \"3\"^^<http://www.w3.org/2001/XMLSchema#integer> <unknown> .\n<https://uni-ulm.de/r-ast/unknown/9> <https://uni-ulm.de/r-ast/id> \"11\"^^<http://www.w3.org/2001/XMLSchema#integer> <unknown> .\n<https://uni-ulm.de/r-ast/unknown/9> <https://uni-ulm.de/r-ast/parent> \"16\"^^<http://www.w3.org/2001/XMLSchema#integer> <unk
... [23500 more characters cut, run the example to see the whole response]
```

</details>
</li>
</ol>

The complete round-trip covers validating the messages as well as starting and stopping the internal mock server.

</details>

<a id="analysis-format-compact"></a>
**Retrieve the Output in a Compacted Form**

The default JSON response can get very big quickly.
By specifying `format: "compact"`, you can retrieve the results heavily compacted (using [lz-string](https://www.npmjs.com/package/lz-string)).
This works with and without the control flow graph as described [above](#analysis-include-cfg).

<details>
<summary>Requesting Compacted Results</summary>

_Note:_ even though we pretty-print these messages, they are sent as a single line, ending with a newline.

The following lists all messages that were sent and received in case you want to reproduce the scenario:

<ol>
<li> <code>hello</code> (response)
<details> 

<summary> Show Details </summary>

The first message is always a hello message.

```json
{"type":"hello","clientName":"client-0","versions":{"flowr":"2.17.20","r":"4.6.2","engine":"r-shell"}}
```

</details>
</li>

<li> <b><code>request-file-analysis</code> (request)</b>
<details open> 

<summary> Show Details </summary>

```json
{"type":"request-file-analysis","id":"1","filetoken":"x","content":"x <- 1\nx + 1","format":"compact","cfg":true}
```

</details>
</li>

<li> <code>response-file-analysis</code> (response)
<details> 

<summary> Show Details </summary>

The base message format is still JSON, only the individual results are printed as binary objects.
			
_As the code is pretty long, we inhibit pretty printing and syntax highlighting (JSON, hiding built-in):_

```text
{"type":"response-file-analysis","format":"compact","id":"1","cfg":"ᯡ࡙䂼ࢀܠ墠⹰ₛ⨢灓䤦栱䀭&℡ᤨ೨‶™堥樲Wؠ㰤䠧〬檧ᅎŢ尵礻ᬅᜲ╌⋈夥峴獊嗳䧊彬⢳ʰfጡ䊐Ōlဢ䲙獑җ㘱瞠傱▊祵ᄨ咸䕍ᖳ䮦嗵㢔ᤉ㛎άᜀג䀢㰠ተ噧0䨫րٔᓺ僪ö⅞ᐭ䬱怫熆㢀⃒*呋བ༲⻱拐挗笧䉬ᙇؠᗢϧ玑ᥙℋ⹌ṧܴ眱䋴  ","results":"ᯡࠣ䄬Ԁ朥ᢠ⹰ڀ■㚑䤦檲ⲐŒ≎ĸó⻀ᬵǸ吠拀ຨ㠠禥Ꮚᐰᨀ㢦瀠‣怫₱⧠ᝪ劭᫺⨡䲂ƴŔƄ¤ȄȠ峀˙憮牲凃㮓✾㸢䉧溔㤦⫋㗈L⨠ጳ౬怪ဣࠠ吡稠䄽ຠበเβ嫹籡㉮唦㴵᱀૦ᗨˈ඲â፼仂⃎晀吮㥳䰚呕睎⽟аⱊᔁ甥⏈兕ਦᬧ䲛敔Ⲱͳ敫玱畖Դ㎿Ⲏ㔊瀍吮❔ٕ垤柺㹃㻲䒦椾†犍倅㦩嬻䛈声←厯⩔ⵖ䏁᭸崹䰸㥍憅䱩玭፿ᯄ偬ₔଠH₶\"晠ȉᘠ᛬φᥒ⚠ąբੈ⣡䠠⬠Ꮹ唨f碫$㥴>欱䠠㨠।\"綴၂彫䅌࠲ਤ声空#堡晨⡭⭵⡀⧖⪣槢ᨠ̐↰ဤ̤堭၅䁋]ၒ婪䆅㹼&ᬚ皲㬧䊡懹㟹琦䇒᥻ভ堸ഫᚺ晔ߴ╧ᓬᢥǡ⛤翸༧䫃೽*♐ࢱ䋪冪㽓⹁䅕ᑉ咁ᒼൟ⺆㨡㺲ᛪᠮ毓氶砷ک啦׫᫚侨ᶾร喱层Ⳳ䋪纴ۡ䂁䪨˱盈⹭∬≅㊠᫬㷢㖈⤱΃䂈ෙ၈䈣䍌٠䕓⍃杛⚋࠾Ҡóⶢ匠Ἲ椦ⓩヶ⇩㤾⿩ձ⹉╙⃈喕⮉䃱栊㮎撋ឞ慳梁濚ཤȠ⠳檉伫斘潛溈ᾆῳί戙㼿栛⡠ᕺ䵴樧䄀攦䴹ԣ㢤Ლ္ኤ䮟机む泫ザ⻪㦎⯪ց♊┹⽉ᕵ╧匦殰氹朣哛⇛攀ᨊ䵗ᒠ播棩ゎଇ崕ᢢ庛ȣᵈ༘䡴䌢㊙ᒣ⊻➊敀攠⥧♢摝淠ྀ恵悾ẚ㵫涚澛招呱ឈ彗標灉ሥ浢ఄᢛ⪥Ⴃᄤ㤃ᲆ焓ၥⴂᮅ䢧ᇆᄝᘥ枀朠〹Ժ⣊࢈✮᣻ᭈૻ孛❥᝞殡㹣䧃ܺṘ㍍啘杙惛棾枠ນ仚㝿ᯘ໖᰻དྷ實⬞፵ԇ宑坦幄嬞曶ႍ୆粺佔ڰ˄悹嗇ჾ坔メ喧ۓᾦⳂᎆ䤛ᅤ㌊ᙚ䁣僧ຨ⣒壂廦㤎‖偠㡄὚㑑䔆奅惟渱懴墠ᇅᤧ⃯ሣ惹叆㈔ᢆユ➭炫ᡧⲲជ䣧ឋᳬ渴䔯᩻弁㨣級⠵㳹∴碝㢍⋭䞉护屡ኴ媻勊ᖴ㳼头䂍䡷૒ဍ纪囯⪮㈬ᚎ㸮秶忭ဤ㧷؎寅儞咆熼ᾮ嘑屮㘉噶㒫㢮ᜅ嫔洿湵絆充揉㠘叙㺾ᖳᘠ䚢㛌⚲㗍॑㇧፸敎䵂耛䨘湩⤶糎䛢㻎⛲㤆⯶㽽ၦ๯㕽⿉厃⚊ⶍṯࠪ℠偮浉紻ઋ弧ⵊ䶅✠倯ᵹ⌤攭䫺愈წ䠚䃳℡᧲坹坢ᆍᓺ敇稞ɕ罆㘮䀱瓠ᧉ㊦慳ἣ洸נ᠓疛␞ῄⓚ梡ˡװԨ嶢䧺#㬨ᶡ⹥ô㭭Ⲅᚡ憴梕Ӹ䀶ư勴惈懐⠧ዉ䨡㾰ᔸඳᠰ尐䬓䴱⇐䰩ぉ⬱⚬䊰ᤰ抮史⏀ੜנဠঢ䆘ነ沮椨Ⳳኮ煨䲩䡓①崹㙜⚠篴½啁⁙僠ተᢏ⚖㈬ა∠禯㶐୤㒋Ĥⱳ⃸Ⴈ䔩咜ִ掹レ仳䴭䍠ㄤ匽ఔ⫩ぜ᪉楙擧ᑀ堠ʑ栭厳Ɱ㼸Ơ䝫䣸ᤥ剃­ᓲၑǉ㻃婈࢜ಷ㑂丈࠳⡟崥罒ᡔ斢夆䷱൦ৡ濃᭰掬㼚䱩ߴ斮墸༒琨爀ุ怾ገჄ撠⚈圢煪䃀ᘥ⢁ᜠᄢベ̇≲Ⓞ吣ⓟ⠖佥爉ᜠ屿墳ภ╔䕶㩫席ਙ⦆ᲀ壈曣擰᳛嚸ᖰㆄ⩮杔᡼ᄊ䜫䖡઀ᅳʸʥ㩈ऐⱥ罍㴊䍣໷ᡀᠸ㢣勉ᑊ䀸⢰栬䥌ᦀሲ憅ɠ咫と៑攮Ⲷ戬Ⲱঀ斥綴␥䂿搢䰕ⷌ䱱拤忤䒶⡰ಡ֙婪挲瀻䯔䩧ᱏᨉૂ੩⿥啦场᫵|⨢㈠Ü筺嘊忸汚姭ኚ㔧ᘚ໎崇⯠㝱㒾兼呧⣊⪷͍ᓍƃṇ₠ᅥ䁬寢ဠ⢐ᣧեᆪ夀䫘⫌羸懒嘉⚤ੰ⇳䑩坊楌攷⤠䵽㘐哋壛奩㭵筎唲ǈ恃ⱅⱹՊ嵻ᛋ⭻ⲡ綞嘺穪恀滄ๅၮ双ᕢ䁒䛵⷇Ⰵᴉ+ⶕ䧱痴䘋⇣㫻㒔㝫喈眎ڭ┭䩽◕岈〢↨Ꮅ䭤䍚⣌劖Ⳅ㠡ႇ圚櫗䩥ቐ挱ᄪ䰡ૌ橱䊫∍娪秆⪡㣔ᕱគ絉䊢⢍ࡼ䗈彙ዂ媻▗熖แ徉㜒ⶪ⯹ഥ䍁䢊ᢳ▷㝛ᚒ睍浾⻪ᾄ̹嬛拂ޓ㩴୼ಶ侌㛂ὕ᫷ⷣ凤彃寧⿰烰倚䜵৩ⷕ⫠瘋姛⟝歝㺔綁皼爈܏氨ჱ☁嶚凃㌽᧰ᎇ睠๵⛖ᤣ䳱緹嗧㽟ᬡ㫛愈ᖶ璼ᇓ⮳᯴ᴸ塧䷋܁㟶甇㞖娼圁᰽竾ல㗺Ꮓ⟇㣃垗堏⊹⻛⦽啒㶡叛㴿樗⅌ݶ瓅憸弃ᦠࣸᶗ儚ሩ穿ⳓ徇瞞潉 栣䈌π㔇悎惊搢煲ڑ惻娹ێᠩۀŇ傇䟼縆㳪ө唽↹ᣣ曾寡㞧ࡠ䞛⿭۸㓵榸凊ᧃ㝇⌼嗪㭠⦸篸֝丕壻䁩⦣幑琜㴶䢟嬔繭⵸俖夊▿ᡛ忙崡㽺䪘᤽⹯哴电䙽⯵㿟ޥ㍢䞌䛨೬捥俦抉妴歭ᯰ猼㴇掕枀琏循㊣悻秒岧◽筘尃⢅༲橎團Ჩ䁜σ沫擐䟙㮢௅俁涕懡⺉煾榱浧㕓៛咇⒄枣፷欃瓆㐌㧶嬝ᓑ歽㴸㶝䛠焠▆刚系㧢澵偳杚䃫ダ⟰癰其瀍悽挜ᨫ゜⎷廎㤌睎秼⼋៱䷽罆ᰅ噞䶄纎㧊乞榍㻯ᵶ忾㏐姳⺞䨉笷羐ិㆰ狨ˣ奿⏹㩧ϲᷚ㓎ړ๨礎櫭ᑱ离䛋ᩭ孒⟝㤆⾍瘶滿ᜈ޶澽珘妇ᥒ଼玿䄛仧捜⇢侇涝柺჋冕厹㜫ጓ㻱祾ᇩ⻯缘㟵㺏毹堗巎泙囿⪱嬁弞泇纳㪛㼑⟏㉦⎋㡟檨5ઌ㎂㥺揝册狌ὶ㧍䯼漁睔⭠ㄴ㼇孟㡓䕴处ྲྀ秲呝ೌ敫審ቝಇ㭸穝幝例美᫻侬࢏眢禇夽ߊ䝁㯳哵搈⽈㮅奬ᱮ⼳硵侕猎፥㰅唜栲㮒᫉ᷝᚈ➄槹䒣瀀᭷宰㪽⨋❱筰㿭䰊眤ߓ䁼వᎃ⡏䚣樳⾞׏台ڇ弬婎䭌☁惔孫䇜將₥㧸➢栍䝢禋凌㬋㾝㯕䨜〈̹޳乣ႍ㜴ઠ⢜樆὇㣁帣壉存݀∵࠼㱸䛩塢⸊䅬ݤ㪬㠱ྋ堰㼍糇䩠䙇䗬勁₺㡛形樰ܵ箩䉍㨱傿婏侼䘌ᮖӣ位窃悧Ը㠢ᘀ㽦稧䑣䈆ნ㢗剣帆罀䑻䳃愹⃏᧳佣⨴杣կ䭢甿械ɐ㦂⠲梩砫䇂ℊキ竸⮝ᘳ弮䕫䂃瘷ᝯ⊵客ऄᤊ墄㌜඄歝㯿䃼叄㞇箕媃┸᭏磎和搲:∠㐅彆࣡硌▌儽Է㫓幃ↄ梼⬍䕃ळ୒⬬⍂凎㭼䕽䆭㞈⣘窳咣䄰傴箠㉂⬹佱᪌ぽഹ¶ݓ䫣⯉惎䞵䨃㴹朻䓘㵃➆ᤒ偬㫬刳潓㰕嚃ᔎ⣥Ӳ㥢䰽䓵䠓䬲䷁壧ܸ⺜稍⤅◔⾳嬼擓ּ⼂᜼⼮✺㻜㴷㢭┣刂ᤊ焔Х䏢Ἲ紿ٟ双缺缲䕪㋼瑃㤻㧪⣕㒲䄌䞍埔⢶ഏ㢂㉓䰰༷䔪㊬堳䣷଀ⶵ礲Ⓜܴ㲳㈽ᔙ݇䰢䆵⃝䐸㛂㚱ፍ♊㧂▶棽禷䮳ᘋ嵾✿勲估璱䒀㩔⊱ბ╬㯳縅⒢査哔䬶䓦㯲╲梽ὣ䒸㒓Ⲹェ䔌⪹✻ᵑ㨥ɼ圷弶撃䧓Ⰿ擶昪⍽㟅㽯ӿ吂῍碽欜㿣✀伿②堳ಪӪ⒠ 窰䰔᳸慂兪ૈ塚䍕ᄱ䵨牤捛ध䴸抇㉜Ṥ䪯ཊ㍐⪲倌纄≈姑仌䴙᱂姛ൢ䵤歃㦕亐佇ⵏ內勼稉ᯭ憹ഌ沋㭋廤瀤帄敞ㆵ฼䪧େؕ坸䮊᥇⇧඼绦塅会䱼䈛䱜⼌䵏ଅ睛㥤⿴椴嗬؎๜䯄嫫燞औ瘇棟并研堆͈㧓倜櫅ᅽ溸ㄢ渻ⶳজ⫣㤶ᵟ३䪢帧博Ấঃㄧ㍆ㅩ疴畆ୗ禌ⷴ稷橆㥌倂孆⹚憽ࡂ璷⯡熒ⳋභ孒䘂ࡇ྅棏妄੢屄䟲姒㠒攛˽⧤⩘紙楉㸳䱊偵൒╆佼硷⹎極牟⼇櫞☑⶘切幋憇䢟࿥籟熉⸨䐅䀩秙䫂\"䥦弙佤繦⮸傅䑫ᦑ䮀᪩嚖Ɗ⌮櫵Өቪ㌒ᱩ杍ቻ䮛戅㦭䊌殢嚥洪֞㷸卵獪炌⮘ᾑ稬䕹஑ႹⓌ瞱᷄ἅ䁫晷䬧ᄡ潒慲叧ᛱ乎⵰䮹ᖕ峈嶆ષ቎捨塭橄役䆩溆厺圵埌ẝᆽ᧵坭⦛厭怱濈ㆇ紝ሡᏉ纜ጟὕIᦇ岬嫕⍏⵶ᯠ嗕婔㦎殀嬅ⳬᵯ樧渙祭禖ஒ壩⋎橩⭺ᛡ嫌犓欻ፅ曬ࡠ剖婁⩏控毥ᧅ瓋綒ଶ᫥ᆉͧఒ嗥㋯஖⫧᩵㵮ῐ䭊庶ㅋ֙勊徕㒊沝櫻ᛵᲊ⥾ᩴ庙㕊፭牉ቕ䇎൮㑠੕᩠䶛旆攩ઌ୯䯉刹媊ᦀହ崹㗍⁪嫹待䉬獬ઃ揭硍庂ક妵㏎嶗୎叉䎊⍭䌎响䉎䕳櫄匕磭⮛歆᪵኎ᝳૉ喵₊嚕檠偵ࢍ煹㯁兽墉ॢᰍ嚉撋䮁紘ᮉ㞈⥳勝媙粍箁᭝ᱭ㺍፨⊔单弉㊁䫱ኽ䧫➓ᩓ嫭໯㎊㐐ᆹ̊殅ጯ呍Ԉᮅ娢嗑慊䎕㯤孽ᒍ岃㪺峝䴈皛㩲嘕帎瞅᭿埽⭌ྃᮧ嶍䢊坧笤岣刍宊珗歝ᬪ㮝㫂壵䃎㝫⯏嫝໏⽯寚妙廊穷㮟氽‖ҙ◣ॲ檲䁍Ⓓ䆂䚶壋⒒䑨亰ڬ֚⼠⋔ದј䷣ㆳⲹᓢ⥖ᔠ浕樆⭺䖶჊⇬⩒熴⁜䟺ᾂⶵ䓎攢俒ᘤᲣ䖮⹹㮴岪䂡榃ޱR╲⺲㞳䫔㩟ᴩ᠏䝼殽惕㐉ⵥ簀㋝㭌䅮㫳ᗭ紈㷏ᨰ巍Ἅ䃸篋兝ͭ཯竰㠝ࣉტ笾冥ಎ㱺尲宮⻮▍ୀ㔳栉ញ次弣爌乲ے㸝吺䮚ފ㢉旫孺獲㝵枈⭶♠㙣㞮忎屗嵣⩢广Ⰸさ犈ڗ䰔岝┍ᾝᨲẝୈ⵫᭻喽悾涔ਪᜥ⠉ൠ玕圝悋⃸孋奍Ψ㮉㴋己܊ᄋ娨㋽岻扻㷦፥俈䩱㯂㌣伽⃞嬮ン∉ᮙ⭇岳㾾ᴄ竐㺑ᬉᔠۍᐣ戾攛婏滵纾硡᪚廅冺䃣ۈ丞绩D泃吡構ᓱ笽歓摯䴒櫇瀃㌌Ө㷶㇭傻杫䩂㡽䄌祬⛞㰫ਐ⓽❮ぅ皽䮚☾噹Ī崝厉㱉橌ᔋ暖㻫侾䳥✂㊳䐸˨箪堅怉猓⠁啵䒈૥匎㽍塺⾁坑嫓䕈僠曈㆙憽僮穪㐽ঽ楴晀ᩫ漻卲樶哭½ąஏ叕♿涄⟾㩳๾䳷ᘤ娫䒿⬛穡㮣㒾擫寫Ἣॻ⮈努㜓㙾ᵼ㨵㉙╻䛪檊㜫幸欒坭兵ᚾ愉叺ፍͻૣ⬷岻ếᬙޱ㗵᭹绚ᜈ㦫ǎ拨ኸ㯓ဠaᚃ奓翎ړɯ幫佺ƕᛎ媻罼泣穹㭋泻榋堊㷫ᅹᴉ㘫㭹䮾犁ܻ㩋䏿崙系崓楼殟⮖㈃峹糠竊㡻啺㞔㙅寛㎾滸ᝋㄫ絿愝㚭㎓ቍ᫮⟯㝶㘊嫽絗嚫羍⻰ኽ㞛෹厛垳八⽻伕∷㶽ල杶朿厛㥹曲๟㤻狺̆砙㺓耏侐圡㊻彿擴噕对ㆽ弑គ㣋ࣽ֕♿㓵ዽ䜇眈玍῾啿矁㶓䛻垨ั㶭岌僴຦㧻塘ም猛㤙ǽݤቧ㜃夏⻤瞵╛ී∌皶㺽㣨㴆毐烫簋涖晴磥祾ᇠ佨籥ṉ䜏朤翛煚ἆ⟱峻୘廡➸秽ỻㇸ㘡垻⹛ⲑ寡嬛繘稅ໟ㜛瘑欋⚐㍻䞎秣㞜犋[᫠⿠禋ᑾ䇭ۛ㾋ჼ㫴ල㹛ᑈ᧹ᚬ獛唍ᨅ篬瘧ᰊ姽窼巭ᗿ娏毢翇䟿䓹ྲ翽᳌欜㙴捧⓺䧾⽠煥䙟⭧㮪ㅷ䉛槢卦熍˻·箳㼷䇛ᛰ俕㡶克㓵ແ㕗⺻䌟仺竻Ꮼ䇻劀緝ĉ暅峴瑕൚燋獆孖眿㈇ᘱኧ㦼㘂朑⒡ύჰ✱ᄅ䙻懯⽸竗᝸෸溮㒷㷞⏾眐傛ۨ擲⿎罗➺ײ潓㌗㗼␚潊㹗柽䗳⚲ㅧ湝㧥㝲畻䡸瓨ຳ㊛沛七匚㞗拜⧨柛ㄋ彪嘂ັ甡呞Ͽ䞺縯᛼䏸㱢㎇滚ᒋᙩ焇≛௼獫ᢗ媛猝Ờ熗捺㜔佳㸣೻䇿⼼瘖乛吔⾛╙⣻␆漤烙⏜伩濲筹翽ἀང獧ᥜᗻ㜦ㇻƟᗶ㚡᜗ᄌ縘毞簡ㇿ泷䚂ᅏ卉ᨈὌ卫ٛ勴ḵ痷炾Ⱉ帥囗憈☍ȹ繧嶜ᢞ庥㻯㾙ᰅ瞢糗ㄘ尚忩羻䅞淬ᩦ煯ϛ⬐嶮絝变丆狹禗峞簞⺎珯效⨐㼍㴗⏏䇨弞縻⟰ᾳ瓷唞⳵箅禿禙懬ᾷ㞿廘៹ẫ翗ڸ㯪߫癵䬜⛨纭筗羛ý㺩羿㶽ផ忏稭ᣙ淹婖秏⮉礊矊Ⳛ壯↷ᴔ嘗忦㝑糙灪办澋⠇皳漙穐殫㢕ᇱ㣰䭿帚痋䠌䍚࣫熵ᛲ篇愯⼝堷濱⽼糩ᔫ䄾᫙倎䞶盅窗櫿≽怮凲ã㱙琸䨞䓈态Ǒἓ祗桿ଵ曰H浛㲫㗔凾ㄦ᪎䛐乬笞暗⭝㎖埨⬾Ѐླ䈎勛ᔏߝ爨㥏攇ᵽĖ份㼰㶝憷䃎盛榉殸⛬夿毀嫝䈪矢羁巄प䋞䲙㌃瞮ⸯ磠Ꮰ䋽槑䫸羗緪㒫䛾㋋尉㾮幄㯳挏☬⊓櫩⃁籴ઠ⛞彸㐿㯊᛺݀Ჟ⨣䀁ル塼悊⏉ቦ冲碆椠䙅ֈ䏃ࢭ絀璭ȩ౦╹ᧄ䧑♭ㆠȪ᫠䠴Ѡ䙁⣨䉓ࡶ⒉୦຦璉夿倦ᨌ䂒᷀䝇瘫∫෮⋑亁㵲沉吣䛯ᅘ挿ᅌ㠯停⽕簹卐ⰾሤ砅䢶㸴ԇ枀產䌕Ꮾ䂣䷯璀⟞儧尳㿇䄦礡无傤ᨔ䫱㞞˿男䗞⣘∳羧㺎޽Ⱘ瀢畴⑐㽚沀൰㺮庹ᆋ柛㙨҉⮰纣嬭屏媜ϣᙓ䎞猥ูみ嘽㠦欯㶢㐮属ἶɫ玨㷮㮦堻㿇⚦筠᧯㾢Ԓㇵ羀䌞௶刁偤喍⟑㙷磤Ὑج冇˴❄䏁ഇ媎㒧愹皱⹨䖏⊨䎣 䟣瞑夑㓸㬡䮚瀹䒝⸤Ԃ႐媝珔籂ճ䏌睘⡖ᖚв㾭懮߼᜷Ã亓毥炮˾ິ㤁㓸庍㶲凶䑲᨟⃃¨䡗䝙Ƚ๏䡱᪘䔰䡸ƾ禘Ꭿጢ礖珡ࣉ糔෕䳎㨛种勎仇碂ᯐ䦣笪䯳㽓᷌啀━㸙䴻づ凟иᇏᏢ嫂䑆䢦̉ດ⼞䙥崰①↾䓑晨探妫䃲䣻㷝撰㞎ღ椻࢐凝秛濿ߜ硲篲⣴䋴ॾ䍁㺘栊䱪Ŋ䜂汛☣⏖嗢䣗⵷痬ↆ糥焴㒑ㅆ䚶ᎀ悌皖穄Ⴒⷢ෌㔾懤᬴璍㙸竃⾟㯣䫱Ṕ潀䋏ഄ②耘款ၠ煡䕨ᄘ叝Ⱘ㱄焥˥ત⚑埦㠺汤纩䑀Ჸ劼㤮穃ᣘ絫嗼⤲ۚ䰸㲁懧䟚ᣛ⸽ࠔ居㞒⋐䷜㠞᷺ᴱ炓煑䛱挵㇝䚪繋棎护਌㰆湤ႃ掿ᅿ檡ፀ甅忒䅒ࣖϮ熔㟾秧刴䊆䅹ӆᏀ笲䎁括्ᵗ৳匩友コ燞刘☺ᦧ㇃䑨ῶ果Ჟૌ㭱ぅ⤿㒔⇔❜ὤ毣䟐⅟ཏ䌢ஂ⬁滤洵抟煜䜑Ꮧᮽ濑奐Ā搂ल⩑槤ᢻҜ㆐өᦰ䥽牫⅑⒬Ꮧೂ㤮㷦炷䱱ĥ䓕摸儲䒪⻸擘㴴仜㙆e漽埝ㄶ◱ᮕ㡲玫䉝棶፛ஒ⎩ཅ細઀३ਮ᠟ⷃ恫ๅ᝞絠࠿䱩攤愳⪄⤾槩挴罝㐕⹒沕ᶑ㎜孮⧊㔼澮慩䮉᥏ٲ䞯楄磣ፈࣘℊ䛄紼䪟凅②ᗴ吂啯奇愗搗ᆂ⾡㎘㤶㉷ᅾ┑ᕯ⾲㑭ٌ啳勇堊⪑嫺悸ǋ兲⓪Ṕ匃䢨拠瓤原࡯䜩㵧嚳孑Ƥ◖ᙠ犄斨幄擢勁䰌⭾橧粱窎ખ⑩᐀千尭埰伿䈾佤㟑ዅ媹僐ॣ䝹ឬ籸㵬䅏哔巋㚬㌉懚䚸䗌冡筺昬惝摯ߦ㔗峰࣠⯰场ᚹ䱧䥺⒚枤䛲Ѫ浇ᔋΩൂ㾉ↅ᪳屵ঀ䑓ቘ敲᝖啞Ӏ㌊䯚㰑ಆặ籹樝䟕ᝬ徳屪㻫瓱⍤䤆ス岛ᢼ٤ເ摊Ḭ䛓篶䭋Ⲵ劁令⸹㮘ㄊ傶๊昅ᓏᤳดᵓ┍㌋෦⽹孄⺺白໼春曨祓♬卓擋㈣ਢ⾩窇䪸ኂ㧝⑮ᐔ筒慬獝ᴗ㉻㑼㹱䟚ᔰ䩺熀䯀ᇈ習䝬价⤀琅侦㍉ତ漇៙ǈ撲ጼ櫝᫪睑䲽㉫䠢▾䅻ᬸڍ⥨杙ᇸ䡼ݪᕋ猶叇候䣙㮇Ằ癵䤱䒥ၔ䯓௨㥘沢∻䨯䁹儘➷癦䥗䘧ᛔ従⇨⍉ⲵ獯ा㴑㈇喻ຆ秫禟浤妝䝮䭵ᴓ犩䲒㛪噧㸿㩮㥺䕝ᾼ砝ƪᝓ哌㌢倂㡉嚇ᨆᎭ㥬♟惘瑲廪㝇泸猒ກ䪨઱਱憩ⅭԐ泲Ἥ浂悽䑍ࡦ෈ⱦڧ٥ᇐ懒᭸愩❢ف瑁㊞䎶╈㧁䐣硺᡹䚾䁬ᒃᓣ繆䣈ኞ䖌㛑咔ᖦṨ燋搽晟ᱴ䬜䇬র䄞獖伮⃩峄䢿䪉ᄻ暃ᵬ䴒䧬㹟ⴖɀ⮖₥寅䦷ƙ姙枏᲼爫׫㵄˶厄ढ⬥ଅ妿Ṥ冐╏ᆼ䂝ࢩ彛泡㋨⭤℥泦嚷ᚚ⥦ᙋኂ盲晊ᥚ᳟琏䠡メ漷|恭䘚壞ာ撳䯪ཆʷሺ世⃅⮙䈴ž⩈᜴刨䯲㣯ᝄð䮐⭮㼥㼦ࡻ晬☜旤垜嗃摌໿୕ዅ䧱䀎栆剰㱢妚⚄峌槂㿫⭘ᮟ珌⡮㼑嶇汲乡妘ᛞ攲琜湋ᭊ披㋉件㞙㼴䩽㥶囡ប厢磃罩䋲ዚ狏䩁㇙沧᮱ڂ◫❄喨䆪㩪ⳋ㽶岼䬞┹疴Ȿṵ儭ឹፀ妒߬叾䤁类ೞ㫅嘅⾇⥶斷ᘇẢ䵒檳卍˲䪱⮦嬥䔤悸㙰໤撜ሌ峃ㅉპጛ牆⴮䎑অ〹溜㨓ᕇ暲尒ϯ打૨⯁痺⋑અቴ䆍昍ᕞ檪䩢䛪哂ଚ号俉㌹⼷癳煭妛柝ᑲ恪䲴㳂ࣰ匞仅⌙մጴᥲ㆒⛁ᰒ濓ძ拖⳾⬶⽩㦅㙈⎶妊奐嘄圪盫䵋ዀ䫐䯪⮙㋅Ꮆ砶㦋䥊嘂囊䕲׬櫍务ጇ䨲㦡➆൹䮱无ᢜ墤秋䡬嫄ὔ挗喅㐎啄㥵岗喩欸ᚴ揋糎ᣅ櫳ୃ佑㝅䶷牲ⵠ┯ᛯḄ惲௨㉝犷ୟൖⱕ屶㱴榈Ս᜘宂緓ᔔ㭒ᣳ珋䰉㤅瓴⣍㹨敬喬庸翪丩䳬嫸㍿䪬帙ᖶ㾳媙冷䒘兊忋㻍ዊࢠ橄璡⌵䕶筳䖃㔱嘮倲䷪ৎ䫜㬆㏩⤩㨅⩶卵㮼疆咣Ḓ屳囋ვ崇昆亹⠎⹵Ὰⶊ⦻嘒巚䃋࣪૟㬒振⣙㝙᬴孷ㅴ㘘枠姺䧋䇏㙛ଅⰛ⹝㉕匄粺ᶒᗽ礿Ṙ叫ᓏ㛜ኪ䫎䪡⩉䳶撻ੵ嗄ᓒ嫚朳盋求媤᫋⻢嗵㏧嵿ⶅ刜毢勔崓⟏峜笃⫏ⵕ⽆᪵垰濝産呞滊慊洆ዛ⬍ᮕ⭡⥕⧵൳綍曽執ᘒ捊㽎燜㋰ᬧ㚯䆉䡖晸Ŭบᓠ◚剤懮囋ዺ檒⫀㏵⥕᭽Ṷඃ吽歊烳狌ᇕ✂᯴欕∕ⵔ烳厝廛ᛖ凲洺嵈᫄暴檇⼉倕㙔ý㍰ූ㓎壟غ穉㽞ۏ᪗⨓㖅ㅕ⎰ୣ㘑㞵吊殢燋㛂᛹揱⹳㈆ⱷ氀ၰ⴩㖥嗗၂犎㓅笐⏽狎㓭峖罱㎇昌㑭᳘䊲ჯ委ᶖ犼涯䥉湵峹⮀䷵㙁刜爻奍્ܐ橺樽㑍橔㈀♳䖑䠅寶䟃ㆈා㶉᭍䰕㨕⯖╻喞礿埱崤挻⽌廙抡䯄䱻㢥᭗᥾ᦏ൒摵僒敌介˛ᓝ橮桝㴹瑗ཹ䍻⶛ᕅ怊抺峨㷍畻橨棳ⲭ䟴瞻撌㕘瑱噴崺妍絇ᛛ尚⺄ゅ䋖᝹ޒ疙嗍儦Ţ汖ᑋ䍒䈸⣈⏄⪧䅄⑛ԣነ塐璭䵀䉭働ࣿေ⺄ℵ稴奚䛲疈棎咫穑沲コෆ౱⺁厰呴墍搫׸曐呹乒ᛝ┍寀漎⎕弅⫰䃗䵂㓶圊䍺筪㗐㚫宻⵫㬭᪖㫱ॡඤ皇ᬢ秫枋Ꮡᚺ㭂ဗ㢍枘㋲暇甬㖿ᾦ䬻埏结泠᫘檧㓍傫˷䁯㧠咧ᑆ䙫㖉⏏曳寱沯‵濕䛴ᵹ☘盷ὖ僊䫋䗇滈簃涀㙝媕㯺ᱰȚ啭嘲做㺐Ꮕ弙櫌澇㣍崕㧲ᚄ㺊䕬厎䳪眍棇䪡ᨱ泍ⳝ㞖糱睽㖭㙩嬖䆚ڊ緃眑≏ⴿ㼍爗⁷殛ሐᛷ循娋⽪凛眇篞䨉★✖擊ྔ┶嚑厺䨢ㄈݗ㜘㯰燋㮝㫗㾾᎞綵䜛制癚榉䫉壔竧洧⟕僵潼殇㷷㗗橖簦ȏ䛗欃ᨹ梠⦽䖉⿰⭶㵥㔇姮嚵崋⩝䪯䦍機❑狴㟺⾓嘀౷寞羺弈ῚΛ竑檀㘕烕ၖ䕷㗈಻ạ䥛ᠿ応䚢݈楟㈝৴侼⃾ڿ目幡壳ᐺ俚䇼櫔吠檙䌖᷼⾇䵎疠㨥㯛疋濗䆸ݑ槹㟝氮ᬻ㮒ϭ瑨㨜定⾏炍㫙ۻ⨏㏅䜯篿撀綳䝭壮䮧䴉ፌ໖㬰ഹ⽣ⱹ柺咜䊂皍嗐嶦氏湍䆣室棐枝⬬硖ᕽ綋嘨㘔搚䈎㇄ຶ㭼⫮㷥ಖ摞❮喿㗧倱墂䅮ὂ䪠㭳欰摝䴬禽࣪ਟ盂ᙶ婧䀸㫓ᇓܮ淽㤍䬕凰⪍⍥࿸䀁䰚栏⢍᪾䛣淉㩣༕橝ྜ䍯矷唚愧Ꮝ⢜⓲ݶᮐ捕㺯㍵᪎↔ൄ㸦匛争⿎㊱䟷洠抃猕♝惵㷓೷彑歺䈿㗅瓒䜣⽯⟍⊕⑞澁絣㝔㴺浒嫏磂仆䜞濇㑃ሯ䉑儙挳瞣嶾䃧桨ᢇ㚧㮀檗㾍熯㉐Ỉ䶰ປ偱刊ȸⲝ竳稴歓㟡䪭偝⣤㷄㞌㟾痒為叁Ǘ樧殈祝ຯ❺㣼涸亇僪产㢹㝁ᇑ㏔⪘痭䉯峸䕁䖻璐㎱䐦僊䂆我⮉‘擃祖᣾㾖⸵๤㫩碚緍Ꮣ䦸♕⨄瘝┮ᏼ䓰緝ᚪ㩟େᚎ把䈉✞⨸潳ឬ㉖磹ᎉ੸㥩疧咻䲏䛚☥ῠ揍儭敳▋ද㒘㮁痆䬸⢏ǎ❞俄梣呭呔攍ᔿ䒚㦑怛圿⅖燑呃垴禣ᒶ䙘೶紺䶐㞱矧ᙍ粒᨝✽ᢄ棳ᖭ納羉斌乺㍁瞧甸᧑冠⟉淸祣皯ᶲᔚ᎙㗌㐞嚊▹⹐㈜笍⮧㛓ᔙ͒姃㏁倄㚖䝆缼巃ᦻ⛠ⱙ㚍獗䕒卭緹擲㑙仧㸽悁懔暿ᮟⰕ䂗㭑㴛匫㜶㥔猆施䪟ც୸㛁㎦敂ײ楐巬ᖔ䗎䓛甯£⼋ࣿិⱚ৉ᗴ冪嵆ᇈ懃㢫刓墬スக殱㽽Զɤ㝹帗ወ峐秛⬪㲪滊曷Ὠ疣㫯啞ⓨ㍺䵲㿙嗇޻篌㧞♤Ẑ毃偯⋽㳭⏍何᱙湛⎸᪜㚳窓ḿ␓恛村㖿ᥑൎ圱磭㺾熈惂♬ẗ㳪瞮㡙磳㍓ೖ゙宆䞹㺔凘杂桬捝⯭ỿ歪㎗了㮉克⡏槒◣䙴ᷬ攃姭䕕糥揺້㇮窶䇷ᚂ㚚កᩐ杫ཕ瓞䓙䏌⼄㯙率ナ沋▽⬴᱔砳悖⿹㳲㏤癢㘁朲㸹㵏憮昽Ἤ⺽杬㿴攕樂奤㐵罧▸╟ਛ㯔年湂ၶᇸⱮኺ䲪劅橶傺䖘缃枿Ừ挝ࢭ楹ᄟ㌸ළ㱵䒶㈌㺑㇮架宲旳㽎㽖㓱㎭⵼㠙䳆ᦗ俉ᆦ݅䲘竓⁶拒┞䭻侏揙笶憼熐㨓ᚘ庲懝斮櫘䴘ፓ⺌㑕嘧侻ᖒ喷ᚹ䠦楝翗❓ᮋ厪⸅㯱件䮹ⷆ櫶坷瀔榫䷯歘䫿⯹竁嵾妷ㄏ㚚᧠㜑濬搋疭哹烧曉亖䀕偦籸ᛵ㗃䚜娺⯍孍䅛Ꭼᯟ䷣㈦䀷侴ᛑ䈅竮婏⌋ㆭ⻚䜐㍩ⷽ㟙噖屺㶎Ǿᚃᨤ竫䚏㩕ܑᯯ㕙㽕縇╺⶜嗣❇ᨴ氻ギӚ㓴毿仓㳖籲㺽⺘㖶܀泚繋͌᭔㌒⬣⸥吕忇使劊斡᠃ᨭ㟓ჵ㻘⫹ᯮⲾ㱚䲊ᎏຍ嫺㟜徲炻㭍㑙ᔐ⯳瓰㼱䇷ऺ儾熾㝮墂椻殎כ㜕氀坿届䙖棩粛ව۽带沋福ϴዯ孤㙙㯉悖罼殂嶵噛᭺曋珮⇐૶፟亻㰦伻᩺䮚ᖮ圶啐桻ᙌ䗞䛹憸沷㥍乖ᙾⶃ淜ᨭ嶐篛̏ፐ滺尘浩㼍盗妻厊ᷮ瘫᧚㺵ᕍ᫗嬊涼汙幌窖宋玘憡㞸婧㟋寏竓Ἁ䮓涷㵍䯶ܼ㊓巚囯㇝∳劎䎋童ᯭ滔㭍戒ⷿ㞛笟皩塼掭㚍䷟܀簓浊㟖亗廔ૂ઴᮫夞爋琿㿛廬䮟汣㲝絷暸沟淰࿩岟㊻䰷⧐佾ᭀ泂㢝礮࡞⦘㌘瞔Ẻ㥛㐦⭒䣲樉ⴊᄝ䫆嵻⪙綪⛥奪移⋍࢑䫲Ꮍ侭㊉湶毿妃㷢䛗娮枛ᜌ⫙Ȇⷵⷠ焭䀯⑖涎ḓ矹堾拻憬をêᬳ澎ㄍ䲮仾篅涱ྑ濸焳⻯⏜朘઺Ỿ㷃厗ⵍމ䐎剸㪔摃瘼㛜擶毦汸篕單皊徂⩾㩠巁⩦犧碂ᝫՈ⾫埲ܫ灻ࣈㄋৃ癢緙㑌㴬准ଣܴ獎戠ᕞ毜モ។䙑哦剏ᑾ㞅ఄ⹼䍥暫Ầ寖練䝽徊猧⠌竝ᇻ簘ḭ㽃堗ਖ਼䮛㷗堀㦮琋୮曞燰⠀Ფ禵椮ଢ଼ㄈ搗柾她斻Ҿ懒䇢█ᷬ穃䱷扙់ሁ㚼㷡甽砌暐໰筃⹹㖵喗攽⾎᏶稪夡汎〿梑ȃݰ‒㕭啶兟ⶅ㷩圫ᾩ洛䒿互斘Ⰺ䔨甦扖癘溗ࢧ于庑檇怅岛ᨁ䌿ᴟ㸃䪯帬ᮞట侠㵶籫疍ᾀ懾喁Ḥ㐲惇⃾⛍৸⹑ά癛䑽亟演ᶷᲲ疍煆塝㯞淇俆ᦙ湧㞼ᒚ◩ߏⶰ猳䔯_⾀௚⾝ࡺ瞃♼䥷廤⟏䳇卙睎朽猚ෳ侰㰵絑呿໙敫䶥᝼牝櫇氺䤍䖢⹖Ⰰ湷⮾㲔凲箇䲸秣濖歞綘䯰䈹㳇䦷忖寓ǡ筐嶛㍽劷㞕習殲嬓⡦稃Ȿ幐爋埂濚爊兎廙଑૱垴㼙搳ᐭ䶜圝㭺ῲ磓窇Ὕ洂᷉杙㯬椛䃼ᝳ戗卖囂緭䧶矼枓ᮠ染㢹混⌎ঙ瘍ܾἶ矓斗ỹ妑ⷪ瀜㣵玛嫼璙➝吚尸翓瑎᷸ܘ珤ຶ淞㑋憘沒ᨐ箃Ἦ疴䰗磛༃毭⺫㶳ⓗ㽾ᱲ嘀㞕滿堳欏䅙໋掦䛜庍筍⹿掑ⷿ杝治㒛弯䩫ǒᗻས㿑朷䜽熕ᗷ揎ᱮ琫娎૛椋珙渵塭楻◾榒巶堁尽椻䞶㔉殃䯠ύ㯽濧⸿᎗漊㠚༪灩尿壘ᩇᯉ睧䯝梯߿介編獫Ა翛徇䇙儝ߦ盖㨝樗䷽䆘㇮矦Ở片劏ஹ✆㻺ٲ㪯䜛㻿ڕḙ毗ᶯ㮽湏秿妏Б瀏㶃纇㉽羜嗩坝乆缛丆ᆺ缊➰皖㩵暗䍿՞۬⟆ᾯ昧䗏ಟ⨁䎔漵ᮃ歗ў㤚缍砙巁筠矏叜⾛ࠅ瞠縙棻᩽緘؜⼿箊焙目㊜㜟㷨眃㾽業惴㮙㈒៩‐盼悮ႏ眒涺時礃撗峼挑፥侍⵹痍滮ᓝ䙋级Ẃ滍琗扝殗夏埒㽒甫斓兛娍槰ṅ 浯䔌㓚㷾倜氹眵瘮䢎∘方⸫㲽縇ὼᮑ珿⾬▰㾧梿呚昂䓐滦緵粯৭ଐБ挬潷㈧穾ƚ⸈឵廢峳炌㒽⩯杸୒ᆄ瓢悭⻄㔖״ࢪ㯁㻇眇თ缧⇓Ꮑ㯰䵯≋䐘ケ䉖⚱₠ᚼ⠪ᄬ慪៬ᅥ槚杇岤䙊ડ私⁽傝׽䧴ଡ元羳梭ግ䐛䌋হ繢糜ᒝ⪑䌊䛕ẃ綂ᜤ㤙毎ቂ៺㽑壽⺽䨞冝䛔⿄䬮㩎⺍኱˶㥏Քِ⟀姦喝Ҭံ૪┱㻒⦸堢恄 ʱ樠ňሦᘢ⁐ƅˉഠ伐ଡ䀽泑兒䇪ী㤶༫窂想៌܏睄ጘ縇俯屆氇導䎘缙柱廷㿍端䅝ᒛȁ柫ᷱ狇刮㾞Ἇ₶῾╷縍ᥐ㘕堒灚缮㟏匩ܙ灄瀊䥭×竿宝潠石彎纺܏䒠Ἕ攻濆⦝磠῿癲Й氆៤᰺縿擼淞⨑柱ᝫ姫撯ᇗ猒㰏筏䳇秱橾烙ᾜ搏幀秘耏⒬(⊕᥿կ琕㦏㑥糳ེ⻞ੇ氙䊀჋羀哿嬟丟忭徖絗瞸ஞ渘砋瀌қ簏罄䈜㎖စ巶㮪⽲年巷篘㙽捻也㠎㝜᎚଑䜌⯷㯄㾅ḵ㲱㥺獭殿乴㈞ࠕҁ倖氉ᔲ羣Ъ绗籷卷獗攟廴ఞ䜝༛怔⚪矽濃偯㹶悟笰З搈῟ႀℝᏪⴔ戉׬㞹潉∳緃祙猲挠㗯᷆ŝṸ䮖「㗵㾥潥演㵴禇璣濻᜶ 㸸ṙ墐׊埠ቿ傠妞Ⱌ␦劣怍ァ羥徕ǴЍ竰ທ潠㗟⌡⠡䰥㰓带恗徧ğ绝㤍ɔམΨ⡠䕡縤堥↦ටₐ獝ŕ䅫禉坏悏咠屈㕴〣✥严䌠恶䵉撄Џ磷烐ᖀ⸟ⶡ俰ధ尒〹濵䂛 繼ϭ瀻哷永ῠ恡患゛㬒戋毬宮⬡康㲣㭽瀠ᾛἏ⡎⧜掚⤓㄂⯷ߘê฻緘㩵烠᳧䶏ᓬ傢媋䈨怈じ䁬₳ȉˬڄབྷ榀⇟㖡朜瘦䀔ᐽ翧濋䃟縣絜Ҡܐᦠಠ㕡䕠䄥掳栋灀徾«烥籂ӄ໪䴰✟ዡ㢣䎸ራ崬䡃炊⃍ӫ̨θ୸ᶰ⛠䠞ܢ丧ਫ㠺⡁ᡑ惜悵ϮФ೘᭰⌯ㇾⓝത焗㸆䯺䮰ݬ帽ɂ狯燠潟䴰䞾⛽㫸宕禇᯶Ꮗ潥廃ϰՑ牮攧傖㪡Н疚甒䰻㡄翀䱹䆱ɾԸ౸ᰈᓠ恁喣䲤䄪氷䡞恡⃧ťЖҴഀጨ⥱ឡ祀朥簬∵㡀˔愌哼䎾ڭ斘᥿孰婄⾢䤥昫簲洠࢔@⅂䉖Ԅତ᥈∰䳁⡢犧㠨吼縡࡭ℋ䅣縊ܠ്憨⠇ୡ䔢洤䧓戸楠䢗㶎䅱帔㧒皻漞兯╁㽝〩禕到ᗾ䢊漣瑫硕ڭ拴ᰐ㞰䋡㞢ʥ䴨㊬ᑊ䁵僰⇻ϡݪ༏悐㷠凡բ✥ᔭ砲\"灺僛洉䋱ኆഄᄪᝰ污監ࣂയ崣摔㜺℃㸹Ɉٺඟ扸㱰仡⥢笤⬭䨱灆塼Ⴗ⅊䋽ם叏⁷唏፡ৌਤᜐ椅D㞬罎䅤䌵㩏畄ᕧ嘏㉢〢墤‬ֈ௫㿟猺廯䣄ƈ௲䋸㵿ϡ琝綥兄瘴塈㡪悪Ųťװࢼᙸ㪐䮡姣喧墴⨳灕桲ᄗⅾ䁿ط玜ၠ⭐仁㹣㦧മ敫汇炗プᙦ糨㎰ಟ瀘㣐壁幰እ䀑〿㑐灹⃸ↆ䄷і൴Შ⪗⢞䔝判粓⠌ዡ斬㽑ț䐃箭猯楗䩗ⲡὝㆧ宔俉淹嗙孴慁ə܀ൟ梤㽠爱俣⡥甩縴ᑏ硠ࣼ䅄⍇׺়ᄈ⺐䐱嫢健ᜩ䄾呚⒎䃙ᅯȴ䛓䌜ី㋨䲸䱃桤ܯ簲剜梊惢ᆃ䎨䠄ୂᴀ㠟ᖁ⩃玤梪吿≖Ѹ⽯→㲘䘨ऺ⭽䑠唞倍屦怬䠶屘碓潒⇴㱉ߨൕ淘⅐䌾寣筺᤭ݢ岰翓ンᆁϬ䑙౲Ꮈ㥨帱懢ѥଯ㤸ɓ⒐ऒᅚ⍈䟪࿲᪐㻐掁ك沧縷尹埽碞僋ᅪ⋛өళ྄␐吚糢䂦杧⤳㑋撄Ⴖ兮䈴⯢੒ᓸₗအ䣢Ȥ㜭⤇瑓ᒊ枖䇜㴎礑ୃ悩䛯➾䅃竻劯娊桍r㄀幉䉑㧡๊ፐ㓈磱ᥑ噦炩㛯䉂濔棂ሕ⍜䜌ઊᨤ㝨砱䛅ၧᔫ儼屈呯⣹ᆝ⊰䞁౴༔㘈愸㇂ͧ射䴺牖呭¯ᇄ∡䞙ೌᴨㆈ䌁䃃ქ嚭Լ⹼௟୰ƣ͏ܬಠᡧ娠山ढ㡦䊐匳⛹ᒉ焚㜇䏉䗏痆ᶘ㎟ⱦ唣㍪Ð甬˺俈உ㪀絊଄猀䴯屦ᜪ䴹䌙ᵦ↏忯≂䙞㺈簥碃焇泲ո帶岝孃䘕㔏ᅨ侹ஒ㺫Ҍ㍱ヱ⻐俰ዞ噣䉛㪫Ⰰ䉖ಜ䤘ㆨ揱䑰࿏杴⍨翱⧣ä粨ጴుળࢾ弋䊝޶獱比⫗✱樝ݧ抮㌾珩ᒂ·庼抸殧৺ᵨ⊣กƂ⮺⒯䫯ɗ咃惒冣≊䚰ຒၸ⏸晑䶢罤熭笷䙌ѿ䣝懜ͱԾཅ旔㊷൑㕼㮧榬㜴㺤嗃ណ䆚尰ࠐ໽捗䂀晁ẃᷥ㊮⠳䩒緝烡汊挪䗆ચᧈ☈橑䉐滥䮪ȼ翷璗墺燺⊡䑍మፆ徯㰡儂哧䞩猉เ䟎Ⴃ凝排碋㑜ჰ⒰宖壽䠧ҭ›ቌをリ岳̧ᐇদ᡼⤸澈ข啦缬䀍幋沌棼㈓⎜䛕ද柧峚≱圂懧ᨪ渱也ᗗ㤘৑抹䜉垒抔⥟ጞ堂ㆦ⺬涎䅜毟ᣕᚢ捥䦢⓰ᣜ⩨瑑⹣⯦沯⼴ᩛ碈ӵᆯ緶٠䵌ᮈ㳐䈑堳୧媮䄺婞䊃墢爝⎸✠䶁ᎄ㸸䩑䤲⏋嶬炳ᩇ䉼梪ᄢᏪՍෂ᧴㡈䏎朂俦᠐䔵୪ᑨ䮖⛑⏐⒢璞ᘈ≐佡ሃ冦吕刎⯳籽მ兟掓䞈๾ᆸ⦤毑椲ὤल紼ч㱴Ӻ煐ሣ䜼਱ዔ⯈怑༳ⶥ㱩റ汇扰ӱ冩̛׏ऩ棂⭀恩ᔳ偅呭ҿ牙㑤ᤃᇵ䶣䒯癫瀋䥯㪞䨝♆ࢗ࠱ㅚ➢羏็䐚ןुᕨ㬰䵁泃姥漫改箹䡳炧㆗Ƞ⑨休ቼⶤ柱櫂ᘦ⮮娵䥘ቮⓧ℺Ꮲ␴䤱ូ㩄氁枂ᙧٮ怇呞≤ᑙਐ挧ߐ䦒ቘ㊄礁ۃ㱄䂯笷ᥚ䒞┍ो䉯⪿ࡑ᛼㿏☑㈲処䐩䜷㹄ᢝẃ冗ᒧ䒍ෑ᜙䖟؁甂浆㎨傲ૠƶç儬ቁ⇖னᢪФ壩〲ፇᑪĶ㥏沞ᣫ䥕䈶⓼䪦ᙂや屑㡳壁嶮河汙ቶ࣢⧘᎜⓽树ᩘ⬸疑ⵂ籄⹫椺ٓ⊑ᣢ䧄挘֥ठᙲ㊰櫎㌼瓤澨㌾ㅐ榣澜ौ⌺␼琥ᷬⴤ䡉⨃ᨘ枮眃忪䑃烚৫Ꮑ♂䖥ᑠ㎄榑γ旤ࢩ⊺㥕⊓⤕ঁጋܨ䲩ណ‘挩㖲䗥庨Ⓔ䥉ኗ惻⥠䗲➻玒ᝪ㞘䍉玲ᣇᥨ歌瑍䩲撴↩㱣䑜䥡᧘⺓⭡䪲ι曑㨋⥎ࣿ䥖ፂ㪯ຉᐪ㨄泉爳ধ᜖栀德粅咵䥮挠⑚侩ቒ⽐朑坂ۄ綯漴敄౿咣ሀ抑╏ཱུᶪ፴糡浳漦摫ኼ畍ኙ㓕ᆹ፱┺倁᮲㽨兑獲㩇⬱Ἷ⥔璁䓆㜌∢㦀䤙႘⻄煁䔃䏧፫墵ᕂ籦⢷䤧屁桇㇭᳈䥴巀˂盤ắ㎧䕚橱㒲⥤名✖䧊᥺⾘捉έ㗆ᰃ̱橈ᑩ䤆榪䅻╤࿕ᶚㅰ⻩ੳ筆ᅨ炽穘犖ᣏ⨈吋䗠䯍ᩚ≄礉℃Ꮗ᢬߈祜瞤㔟ⅱ叶㪦瑽ᒔⱐ揾焌⿥ီႶ䵝ٵ磅Ȓ博ⓕ㒥ẚ₄昉↲ᓄᅫ碾᥍檘ച⦭⌋䜣ࢎዪ㬴䠉屳㒄慭䒵啘恬䒪⦠㋵⬡䪃ᒪ▬䐉䡒ᲆྪ岵兗䙧ᓝঋ叝޿ดፊ⬐乁ㅝ尤შ庸忴⩯攇焦差䔡煃 䲬䚞䏽ᒆ枮環ߨׁ⅑ㄹᷠ婐劶ᗲ᝸牐ʼ洙٠Ↄ噉Ᵽ摍ࢺ͊㮔ჶቂ嵽ᵮⴸ䆅᪐ᆈ㙙け壣㪽ᵩ硻ࣇ斌⩌ⷑެ඙啯榱啐♻㔁ᥴ剈吘䴖ሊ⡄疉柲岅㢪㜼ൟ⊒ԕᦉ揳▉併榢㋌丹㤃ᓄ㞔⚰ቈ䊝䒴ȉ粎䞆䢥ឺ⠴ᗉŒ㛆ቩᚾ浌媎哀⇥㋋䚚侃ሲ㌴侑ལ᳇䦬洶൛㒆䳾ㇺ㐖䔪䶋Ꭲ╍ᔉȲዄᔑ疻敄⒇卉✂⌵◯മ䃜㔔䫞˳扄४ি摀嚃功रቪ杬䭋ᴦ㝬淩抬⇆櫩犲楎ᡫᄳৱ剖㫦䤵ឦⱴ䔾䉓䧦朕α㭗嶢咫乣㏋䂭䧫ᙖ㣔籉寳历嘪綷᭔噳瓟奧掲⬴䵳᩟䏕㧹愢ᄅレᜌᕗ㏁䴁ڌ扬枕䳽ᇆ㮔䚉Ꮌ惇睪傸㫪䑍ҧ奧精栂䦖ღ㼼䠹䎲䩇筬᪽䥘檐甎ᦆ吀暞仫ዺ㝌瀉勳巆ᵪᨾ᭎構哎৿㈧⑋䨽ᓖ▴尹䖲ᛄၭ୯㥘๫瞗焵Ꮒ䕴䦭፲☼斩㾳侹稬䪷ၜ暜漽樄㏌晰䧮ᚚ⬼䛙Დ翆ᣮ劼捈溑Ჿ姄獘擡䶝ὺ㸔䥑儳粇㇪庱奟᚞崌⢂㎧ᡩ亯ᕆ㙜哩᎒㍆ᗯᮻ̀ᑸ璠㥱䳉暴䢗ዲ⾴羾⛓ˇᛪ潏㹟屧峕奜≮擆乃ᵊ㮼捹偲姄吮瀋㭇剫Ⴌ妌䋂▞䨝ᶸ㊌篹ӈ㓆壯䶶䕎♩哌⥊狍朥ଯḚ㍼䌙ᴓ㤅珪皻佝嚁峵祄珝△䡳်㫼啹䪓ἅ哩η睋巅䳬᥁崹栍䮭Ⴔ⅔熹⽣⚄椕疸煒癸䢫盈᱑擼ி႞┨盙䅢㌇ᅫ䮵ⵁẜ䳍禦⊗旋䣯Ḿ⭜擙㠫䠄í᾿䃐庁Ⲹ禷球板䱯ᡬ㫜櫙⊲䢄宮人䍈⁳崚㦿献筣亇ၜ㼬空皒䒅仪㞲䝜ޭ䲻妖㊲ᣊ䤷៦㸸紙堫ఇ恋檽穆♢泹䧞厳攑䭯ᖶ⬢缙ओ娅廫᾿佄梒⃛樒રᙞ䣀媡⒔甥ఫ㐶ၫ羺ൎ嚊Ӳᤡ爣Ӌ㗞ᇧᏜ䒎墒䚆坪㾸Íᒋ糐㧌甤ᜧ䯤浦⾜咥狂㈶嵯㪷ཌ序泪ؓᏗ晖佯᥁☢硥␓翅瑎敬⃃皓ೈ䗅琅枷䭗᳁⊙㿉ᬒ嘶淪ᶲ扆㪗孡幌௤箅犇ሇ䖼恆栽⪄籋㸅杂暃䌞妃狚◈ତ䊚㪜緑娓欆㑉恺筍Ҍ䋉冄ંᓀ⳿ᛴ⅂効⒪ᓅ䉎ᜱࣝᆁ̟楹ஷ攄⺸徱㙂妥ஒᘶቋ吺孜ᡣ㲨纮猇✎ࡽᬁ㐄睆礂眆亮箺㭓亝ⲧ՜玗│㛛Ắⷤ琁㆒璄廫斳僒ᆎ挄׆ଆᝋ你岑㷤琥⴫㠵噌皴界繶抬䔞ኞ䞐䦸帩⥼喙殳଴义⦵教纃㳷秭球؍బጁ⏜工塬༴⩏䎳惑๸碮䗄቞ᘧ䯽ᯣ岜䢥㊰⋦ᳯヮᙎ叄墼乽Ⴢ曫ષℶ㫤⚡摍㵇ˮ椯柬ᚖଲ仭ᇅᝥ䯧欶⷇ǚຼ┛䶫⣉㙞⿟❰ĉ㊦㤬⿭ᬩⲂ偅ফ⻆曫摶ӊټ⋪╁⍮ᖐⱠ懖㷘灉戒ᡅ審屵Ⓣ㪜㔄᥯㲳䓅ଡ଼᪼㻢嗱罣崵凮夋磟劒⋘☃୊䝫䮰妏吲䦥孪ܴ嫩ⶰⓇ店ᔂ▣獚ᛒ⪐屗䯲条屓帆ޯ羸Ⓧ具ᣍ榙䯽ᚆ䤉ᐱ㝈彥柩瞆ٍ޿磔㙹勍㤱ବᙰࡰ廞ㆌ入檲㜅܁塿㝂熒᳚㤼⋾▸伟Ἆ㦔偙➪आ͉✲έ㚛拺旜獧摦⨵椡㬠箅䴓璅捉檰䳋㲒㋹ᤣ䩿⓮⣬嵶㻜穁㬫懄歎涺潇⚙ᴘㅌ⊺ᖧ㜀嫱⎼濙峪Ⲵ㝌籵瓻煪ᝃ楀ƥ曖ⲛ᪉ㄒ秅磫ኆ䃨ұ䓏ㆌ挌╊ਸ਼ᗈ⦤剑▂巉㰫欵ᅊၴ牀乨烞斣劋⑵乯ᦎ㨲挱㨪㖄ᡉ㩴祝㥳狎熾䯳រ⥌彙⚪燹◪᳥ᇫ硰჋ᱣ㊩ᆍ䫀嘢⬌咞⟒䦙Ꮂ㚴㟩ⅼ⣅ẉ⋆榸⩲ᛌ⭨墩⽼縵卣扷࣍ᮺ⋉Ẍ䪪ᖘ䪣♟䫬呩㲒䥅⤝㔷续⫆烔䟇˘㨞䯟ᜐ⶘刹䀒挵㥲䈇䅬牴泉䡴糃╢⬴囦⦢岙⸪䈥㖢架ᑈ垸᳇画甙ᕫ૬䐥ⴲ尩㜪媵䶪Ѵ佌ᘵ勀兮䫊ט䯰啱⻐堉㙓ᴵ㑓↷忮㮹ݛڍ抿◟爪喞⼐吙⡨䔅㻒乆溭縂㷪ᦐ抭ո⩸☀⼲嘵㿒劥䯫ȫ⋉偰勓啲䬌ᔨ䭤撌⯹᪵㡊抅婳儵჊批⽜䕱抣ᖙ⯪ᓎ䬼噟塯㌥⧪ㅥ݈㑰㍖文䊦䨌抺␯仌包㊘嶅樂䈴㧐侶呬Ⅴ૱㧢⩅放ⴹ᝕⪈䙵綪Ⴕ歭⡾敖ᕩ⤘喧猲囉⥩ኵ⍪愵絳䘷佈൶⋏╺櫼啧㲏ᕟ仇ᾥඨ熩緊⼅⇫㮱惛幹拮妬礹ᛆ䰜圞⯂獵ǒ∆⃏祹泔൥劾旙ୄ哆⺲動㙪䁕䃲缵廏ⲿӅ╴櫜ᖰ樬ᝣ⩐墥⩪䘅Ҋ䍶奩䕿䓕එ䬔㗦䵽ᖍ䧚嬒ℊ毙䚂䀆楊浸峁䦒犾ᖄ歩ៈᓆ叱㇒僑ߢ㹴甖᩼᭟㦖̈ᔩ⨹圫⺳ᬭ㱊慥䇊兵擉൴ۙ瑨ᬉ֜氂ݭ⨣᭕⣜簵瑫䜅ᛍ♷竕㕮⫠㕒檬嘳⭞ጞⲺ羥⪬⾷浏戵⫓ⵢ狮ᔡ䯘啒⮘創⊺栥。⹅嫋祶᫛涊⌀▬欚咱⽋ᯅ㉺䝕簒倶槍孿⛋㊘ᬒ⨂㌣咰⪳ሽㆊ壕碊痵巏楼䛞⯆㋒旖ਲ਼啽ⶉဥ⬏Յ㷓ᕵ壍穿⃋ᵣ䪲㖷⮹ᝯⶒ宕⊬䂵愪并劐㦷杦侨ᾚਰⰹ硣琫Ớᑲ筞ւ䪷糫Ҩ籆⦕❭㈁㊥答䒞勉⃸憬⎃䑸䶬▽哊䖪ⳝ◶捝Ⱥ⣖婽♒嵕ᾋᗴ᷊婼曎൤⫷㗘殧ᓃ攼孥㼒嬅紋禴㿫呻㯶㦞ᬖᕶᐘ䜳ⷶ宽㧪祕糫憷滌䙱Ǚ㆘欎嗽䮀㝷⻲孽㋪犹妋揷㛉县惒㦜璶ᗥ䫺昽䫶勝⋒絵ூ晴㾬᝼煕喊买ᕍ䮜哳⭎唣⋚緕㓊ᐥ৮婲曜ⶀ笄യ珈唰毜奝⎚劕⨼珷寨ࣰ㭐㢼㫏թ勜程㍓ᢽ⾪彙๫䄶睊䊼滄▋㫀啡橢咈澡崍⭊氅㮲璶癒呶⯫ൿܗ䤫欤㒕ኔ儫呦掵忪叴෈ѿ拃斏⋳㕬䌚⒕ⲡ勽㨦檭⿋䊤绎ⅶ曞嵺ଈ甸⪴㘄楱国㾺牵᧊僵咍䮺ᛋ⍠笌喪㉧咧矱嚭㴂仵怪ᅗ⹏烶仑㶕⫬瘂勘命Ⰰ寥㉦橙樺㮷嫉ᩱ燝疀⫯啞ᰆ圴湺夵㒺ヵ䬫⍶犌磿䧖卿媡㔭᪥啔棩ዳΩ䯕ঊ䏵ᇈ哱嫄㦐䛪䖬ୂ䓴⻦幵Ⱌ瑭䬺窉泈ᆳ囇ᶉᬄ䵮᫗ᗬ滕樥㟄櫉䪻筗ᚋ孻ˍ㍥儆ඹ⭸㟤⪤廕㩒崭猋䩵䇋哱۔獲糴◄੖㞧⦲奍㢚緭ᒋㇵ抌匴㇏ᶟ崌අ⨹旐⯦壱⏢歙昼5䒈㣵Ễ捨愚昉᫈旘槃ᴫ➺䟵⧓杖䋊ዺ曋㍫氽䶴⯱㗥⹱喫⋲創屺Ƕ᪌ᓴ㥒⮖䜖䶗猔摳伉坍㟆眭ऺ筶⊊幺拆፯曳嗺歷嚰氥凝╆䍶㒻紆㳌擿䩛ᎂ曊䴧᪊㞘漎尽⭶孭ᑺළ冉擱䗑⭤櫿㖿Н嚗⽵弫⋔叕绋ࡔ溎泵ᛃ浬㪣ⷶ᫘㒃⢑ၓ㧌呭୻彗慖嫲ᇖ掅㌀支䬉㓯⫓ứ⯗࿥娺૗⪊⫷׏歨⫆㔰㈢㝂浕᪫㏆嗕溊㬄⛬䛵卣ᆃ䣸浍嬳ᗖ殃ᢻ㬆亭᥻⧖皌㘄㋓䎚ں⸄ᬽ㚸源彝⃖䛕盒刧楍嫰ם㶍᛭痪欠啽传儕⮲爉玊盚廊Ⳳᗅ㍸嚭⸗刳㓷⧟ᚡ㡖侍䲓囶䙌㛱ෛ஑朚䶊嫮㕞欣ျ⥖䴍တ┵厌ᥱ䷊䭭洬ඪ樸咾涾凛㳦热䭺䗕妏ԁ旑፣⬉䵭⫄㓕⡝ᄜ圖埍᡺幖嚋໵ᣌޔ盡ਅ᭙埪渦帻↦愍ృ凔௪睽䣇嶂᛿啄宎㕧⢃婝⎦尽佘⽗㫲屷䷜步䜍浢᮷垬瀙奓⧪䖍揻糅禩˻廂箞窾㪧毲㫳畞嬆⡲䂈ဋ埴糯੾绗䊶䑩ᓜ籢木卷⃉㻇ᕴ冝䵙問䖹哚⾲ⲽ╠᭍橋盝屺來墍忺Ⲕ悏૷ǝ孴盠䷉橇⠅⬹劦⣊䑲峻䱷玎䧷᳉㵧ଙᵘ㫷啬沑卓あ罍䅋੗֏盷䝇啳ںᴱ㭗㑚⬾則⧣Ƚ穋ྷᄈᙽ๊➚໢淜䵹䟒桩妷⥮昭毋⪕㼗⧷䯏㵻囯崒ᯠ㐵栫帋⧖濍⹛灵粋׺緎楥⻽৒歓㝎槬巫㳪篭䙺ኚ㚑䧵㇚型ᝲ涼媠ᙼ⨖散⍮䴭燚ූ✋绰⧎ᮚ䚾ᵅᯅ㚜氠ᙬ⦖䄩ズᾛ榈奴৏岛䋲攧㩺᪕毕墛㖖灍㹺⻔㊎傼粼բ䛲ᶥ㫯敧䫃味☖䬭㟻猷㮏ዺේ瞙໣䷣∠益榭尧㼎獭儋緷䄉櫽ᛆޔ⻔巑㮊眵ⳍ嗝╺乕૊寔匍೻⟞敽⫼Ḃᯒ琱涹冗㺆綍♛ƕ⑩ᗾᗂ▜滔㶫㩑璞櫧娋ℾ縥扳淵଎㌸㝌垇㛜䤽ᰅ瓀榐∳ナ絝☪ኖጎ㗼ౝᵮ盄ॖ审琾櫫含❎珍᜺⛷∎祱痗孽盵㴨担撡梵媯⤶穝䡪猖Ԉ⯱ᯗ཯嚮楘婛咑洽南⑊䋵䴺块䬏ᡰᏑ嶕狪⷟ᬅ姥殜⧗⳶懵簺Ⳕৌϵ䳻ᶂ仄䷦ᯡ痽ⰷ垾䆆寝㉛矖憎䷽壘広滭䵨ᮇ㑗ⷿḛ⯊壝䧊Ԗ␏桿䗚稪粭㸞窑ឋ樯寏⻱३䌻殔ᶎ柸ᧉᝫ⻝嵶嫐瘽橓ⲗ㟢绕猚㯶܌槼ᯉ疋廏涝嬱疛楇前Ⲿ歭ચ䇖叩毸㿝澑纼ᕊ箱ᚑ沏怋㟾漽劻粕䠉⟺篑榚㼇▦竓眐澿媏Ⱄ簅噻䴷把ᷳ柋䭹㼛㷮ᮋ㙽澧刿⻞䔽䟻⠕嵮࿳ៀᾕ缑緗箋璛湷儿⏾䩅䈚㤶〻♹໋罾囵戚穓琠ἳ傷╚勽㎚⍔㏊俾Ⳙ敹㛵斨㰊瘕澉ᅿ➞䠵䟋∶紊わ珇ཪǜ㶴㪃瞮溏屫␞䪍眛ᠶᘌ䞷絑羚䬂㷨笟ר᪵嫿㈮崍㥺䊕后᛼秓ά䓗䵙竵唽⼑渒▞偝⠦嶖䰊ỳ旁஠滨㴢寋瘀ᥰ㷁⼎嚣査᝔㮉࿺䋓ྎǆ瘘ࠏ甗檭劓⠮䄝惠梴琾櫱兌䮈⇴紦対皸῀㭚ㆡ滹㑚Ⱜㄋ㗻桜畯峜ᶻ笀ෘᲗ宆⭮綹Ṫ䟷祋䐈ᓑ俋告呆㬺஋ౠ˙᳇‘呍嚖敍ַ㏗晣❎䍦愔㍙漞圶㠚䉹忀䕁䉡ҭᢏ厨۰Ã⢦ຍ勲É妎纾仌睚䥓涫疾ㅃⱄ摔䆲ာ悅෠ڰܨᣡԧ砃ヹ卻ᔫ琳䍠汘䂤䚀⛊企娠ᒨӸل氏㨡佳懅㣆䇣ƿ̈́峯⬁䑉⿑඘㘽྅寭ᵎ懸┛ߒሼᣤ䲐渁姣᎑ᜬᦅ榲⌼ᄿ灍ࣟ⁠䎚ߟ㘌⁞㹫亅樓὾ߴ⺲懴ᚾ㍹秡㕓圝め䓴犼暣㨻⬳㏕⺶ଡ䏃⡹༬ῢ櫉ⲁ䛅掰匭䉣樥㌢〼懴娉ᇙ຺ܶ≁⻰ᙨᲰ祀ࠔ‣縥ᡎ⁴䀴ᒔ留䯳哲Ჱ容ñ劯⤹㑟ᙇ֯ሄᘼ₿嗪〈㚇ㄠ׃個㉊媗㈠䘯絪愆惭䒪὜Ȉ纁呸แᮊ崺嬠穈楒勤㑍堵猞䞋ʰ栞棎嵌㛻㜖֩␺$8悦慲ፀᅾ仈暰⵨岡儑䥢澤磸ᤈ═挴у฻䊬㥷⧏ᄎ䣜䁲ጹ攢䲝␺ㆭᐹ䝲Ɔᢠθ摆ఖ㥦勃㉢䀫䤯桟罹▅ვಲ᧴ヰ挚夠Ằ庅椽㑛㻖棥亰Û絵䖔ᘈ㮇㎱䷃䗦童䘓౞哄䖰冾丶琵稚Ѽ㋐洔䐤૦Ⴏᶗ崁ủᐹ硊墱᳘ႅ䆀˝೰Ԩ弜氧㐀个痙澒䒙⏚䄵ဖṴ㝠ᯈ♌ጠ淃帾ቜߢⲝἪ⏙᱗ೲᯈ⌯庱季䗧䡸'煎ᰱ⟰涑䍃瑇ᮭ紣罾Ⲣဵ⁚wᄕℱ᥂㥯呸䤃ᐋ㪬ഌ㑕儷ө悿Řǜ擮ἱ⺤礫⥰ầ俷效౐ĩ枇傎惆䂬ǠϞުᥑ煰憀㾭㿌䱌⊐⤌慯偱ᇌ㋞᫁Ӡᩄ㄃䡆ʷᩦ稠द塁亹桚ᤅ䘑ᶈ‶Ⳝس斔塮ؓ㑞崠⓭呛恂⛤䲀²㢏坒ཅ淧℡撽湐劗琲䧍ࡊ☰ǉ᳂㯩㍩絣浆伛䴣楘梌攔熳⎪䬰Ͽ⻑䕀ன孃ᗦᲭⲽ乔䪇⍍䨟ࡖǒ䅅ײ㌄穩傳݆瀣䒾㼨⪐倻䧹ᏽ℟唙ᬩင技⌠畆㔮甉兝ㄧⓣ䑨匰綪 䉒㎈獉紃ᤠ䆇㢺婝䊍僰槾␚技ͪ ؠݠ∨⠡俢刦༨䠹䩎偙Ѿ∌亩ᵊ㔄糉澰楆ຮᠥħ绁哺䨋ಕ⚢仴ᵄ㪝⏉䑳給ᱠ⚹䕐ᢂ㔒ୁ口♲䴑Ổヨ渉擳ⶰ〢犸礯䪓哥⧎䄞ႆ䷭᡺㓔斉嫳哠䕭㚼㥜犟㔅⦹Ꮛ憮䱅䵚㓴紉䓠⢱ᝮ媺䅘䀶瓷⧺੟⚾䳺ᨚ㲥䀠ᤥᨓᏈ絷࿅ἱ╬砉洰ࠡ⺠䅦䥗5礒偱怠Ǵ῁笠ᵟ䟮䀳则፪ᖞ䈴䉉൐竦ࡨ熆沠༿橲1䴇偘∆䃐ǿࠚ㣲Ή瞃翦坠徦ᵜ洺S牻盋گ橾Ἣ毄䆊㪃彸⾬崣〷砻䀿恙⇖綋移ᢰլ扠À㾡怕擑㛧砽噝呦堮曭hüȄ੐⾀䤑㻬⦇ᰁ‪濇姈ᶔ⍔á೴ب攂槓珽៙兄孖↺泻熩]乛ᨮ㌌淹䟓≡务禹窣ⴷࣾ湤䃪䄊ˤӂତ㯹䅂徇܃綽ᨨຖ徨㧥吁柎执᩺䴼癙兀絋৭ȫ娮⺚塅㧃惺喋俷᲎㦮ȩ爕粆〠搥丯娾䓢娊㎳䞉แᮂ㜴熹父 㺧暉俋ெ㗌㚑爓⚇☰妻㍜䚃䴐䁎㍐ƙ乯ῖྨԹ揃㙡亮☽岬⤲ⴐ⑿獥ᆅ䴚Ὡ֜楹漐喇堡⼥䍜䚁⤏㇅⎅ɵཬ៶㤴ᑚᇓ另䤑厼㬎᧨收㦶汙枟ȇῖ㡼秹撠搇滮㶺㝐㻧泿妠獮枣仪Ԯ㯼玴㾓䱑ϭ掸ᡘ吴㳾㇜⌸៕ঀ妬㖘拹厃⮆ੀ涻材⺙摝ַ㐄ᝫ侯ᣎ㾑૙益碡⤡䰡栠溛䥧䚆獗㥻䴜➎㧼憥匫㎜緬兇ボẍ㖗ؙ௏枱慈奚ዂ浥䚫ჱ岴ඪ嵚Კ刪秕琗⛔ⅿỾイ濉䍃Ⰷᓮ便㉞䟵絻⇍玿檼仓᭪ČЙ磣䦜੬䨔捛៼爳⦰ஞ䇉乢潻晃厁憾磧㷀漺䘃㮨䅏せ桠ℛ嘏ૃՠఔՌ幱ล฾㷴旂㽫为嘟穷㝉榐ㆷ䦡湣倧୸ఋ翹嚔Ƴ嶭⩠ᐫ氰㑏㻷ۜ௦ቘ嶕⑨⦕垫㘲䬥䃪⵶É㗄⫅䵫◈界ᡸ奠傕佥㇥涥箐比娋勇◜匵溶䖶᠏㏶悖祧Ǖ緣ᙗ痻瀇宷㷡散䉦呠侺擒䛆㋶我瘫⠶⵾煾䳒睄ኈ俱爗䄬泒䒧㋣◝᜔ͭ㓳桑弽⚞玣㨛ኖ琊糴忓ݤƺ᫥箪༓棻噰戾䕣ࠫḭ㬖惟ϥ垱䩀⮣摈劢嵹ㄪ翦淁桷㕍ᠫ䋜䷀猒滃䬣៉㛂嬧吠挵喣㴛䝴ȍ狖束㭩㺲䍏ᛦⷜ嵅㯟㰑皽ᛇ媭媿㣚庋ᐷ䖥㍌紜ⶪ⢄㵬椙火哇⅏洊棢㺏ӭ稈䮏杤Ǥ姼つ緮牫擒楎┸擐㿂䬀䗭庑䙅㮂䗅㎣凲͋灷歍ⅺ♭⦆ଛᗤ⎭ᚖ甸ᶣ幊瑮妣焬ᢄᦍべ඙䮈嗢൝᪩圩ᒐ㵊瘡毫ޚ࠮♻ⱝᦃ㟎◈〈ⴵĚ姻栊痪⥫÷჌奾ە妓ٌᘐ氐垳⽔峒⻠抚罋敚毗⛒峔᧏ᄋ⺶ㆥش琲妠㒛㟕殣ቷ种䆎ࡕ禕欕狟䮙ᛝ⾶墠஘砵濌罷敍歸簊斛㋸㗝䬱堊ᗚ奻岒甓㞋㎷ᵌ盫᣽㦐㬖ᗉ⫘噅⾓櫭㡪杕泋㳷䁴୿徃㧤嬇嗒欵嚮毲廍㋒盕獋巶෎䍿哒涓䫫滣䮉ۯⲜ᷺岏㿕䌝㯷㝌⸍偒棚潴嗷欳囗矙⾙㑗ㅵ畣᜶磭㒼‡熃⬞䨏௺圪㥁᳞㽘璊Ⳁ噧䮮㺻൛Ᲊ䜕ሌ匮䘲ⵈ倠ǎᒌሾ䁡ᯘ晵〃ᯂ㹘玭活噇ㅯ或㇘掛䀫෬ᐇ曢ⲑ屳㶜羱籨ᆆ婀Ӻ倯纄P䷝ᯭ❨涩彃ㅆ犱窻弶璍瞿䐎厙ן榱ℐƃ­᳒㆜籥λ❖᪎抦䀮簥戻䐯ࡾၨĘ䛜૜椤ಠ琡〢ޡ燚ᄯ⠻䐠棶ďàۂ䋜焘Ề⋑㕬☥䭝ㆱ⠮ⷬ實㛉筱ἳ㧊揭竳⭖㊌عᗐᑔ擢ⷼ䣴⤭ⷑ忆㜴曍剻୐序ᱥ㢮焦G䒉塡㙘䌘䔫㙒ɍ䦀⫆䉀疢劥簿栮⡺嬶ひ洿ݫザ㥀⩻皰妍㑡旘启ᜈ䷢宆㝕⽕寋㙶璹䍃巗ⶏგ㮬ز椋䷵ᰂᕮ氥ᴞ嬶抍击❡㎍勹䒨᚛✇栶Sن廫㮶瑄⛻Ⴧᥛ₼櫝㮚⛡淖䍀瞰奲䝔ոᳰՀÆ⺌哹᫞檜桔ᷘÐ盗ƙ寛㼶檍䭻䟖㈡᛺ᖣ掆哯称䡟㟶渝売㓜泭搶燦儌懻䏜ẏ⡅䀶ᎀ瞇ෳ孧ヮ续廀⣡澣櫽൘殞厯傄揜短⸺ܻ㶮煍牻粖玌廻⩶算瑗淵察㙞瀝嫇㨴潱画缱崌䗺ㅙ䀥伎秹᭺ᢥ洓徼㆜᣽䣛Җ業峻䕖㞛⼆ḑ㯎倾洃⚷㴖撍歮禖徍䉣ⷙ瞕⻽⇠㬺癗任帷㑨तớ歗܏Ɫߒ㞞曾ᑔî㙞倓廗㡎癝愐泆夎᷹揕ក伌帍挾睩消䝵྾盔໨侖攌緼受瞅晭ᷱ㩀㆛稯ٔㅶ敝紃䁱ব㌧ᷘ䞀ル㷹南㛳汛嫱Ԏ樍绀璶卲砡㠸吺ༀ䑯ₐ᜛ഋᾩϰ姥怕ʖ䘌⡥洫帴廿䧨⣸ჳ≋怔ಈș枰ḗ㾠埿⿟⸻㻨凝箇矌㉶˃㏞桴ᖀ䌂䘌傦䨮ⶖ⡓緮䢷盔⏠ߺϞ盝岛猗䫍㛿⯞㎗Ꮇ㷖筺癉Ћ怑㛰琣䈠䢖᱁秸巔䞛├ϱ㰞䄛湭岷㍖旽儛杶␎…༮ᾁ䨿灿䡝䚇淋ி㛨Ɲ䥛ḗ弍௿䐧⠷ၟ綳ᮠဝ漠㬉Ġԣ砧暗戌ظ炛Ĕ擹巆簍盍湽姗㮲ࡣ添琮Џずᖭ珃祈綢ܳ瞨ᶋᾡ〤焥憨⨮ᵚ亹濘⾖绩㶪㬠ม海彞婎偣嶛傖܌ػᢗ羙ׇ䁑筪ะᲗ委㞁煣儧箖熌㏼悗䞛ἎϹ堪ྨȰ㲿㉡筹礧დᨿ๥傓往T噀Ⱡ剡ઠ䰣吨䠱⡊⁤䃕暔¿娔ê˰❻碡䦬գΊ瞚甍ਊ篙ᱼᰤ㢐翖狣玧缯ľ䠦ↁ䀽椅布⬣ܺᶙ娃㙖揣栛⚗缘慧毒璂昵炖䣗眆洷峋㊞穰ᰠܱᒣ㡜㿑1⡞⏇健皕Ų̡ʞ浤Ȱ塀㰌ᗼ緔⾂⠡緐䣪暦ᵠѴȘԝ瞰Ӗ㺠㿾Ả䀳曱㷨䠙㛈䴸㭄㛡罬㯃ⸯှ畻㑖椙֪姆䜩眰ᰬᰘ绱缿❧৖䌍ഡ稧椞㛧➊ᑣ๯洨Ŕ܏䔝匛ḗጿ♝䲓羆恃䷲孛瞟䁌㢟㐞潰ᐠ壠㰎㞢௒┝㇭䀪⟄仢⇊䗘箩汄ק灁欼≧ⲛ吠橉B筛໅亄㷾಑甃䣛ḗ䲿㴤投瞙⼃搀厊睸Ẵ㬉఩突፛侮㟷䑶ʜ䋵徺㒆䝏檰Ṁݴ爩癌塇ðႾ穚䘯椁ᙼᏇፈ佦ᴲ㺠୩竦㍇節䘏Чᨨ琮ἅ႗⍛瘲泚ସ綩漃婇⦯暠晞岟䔑㈒炅䞌享溿іѾ睉癰ᐖ༽ਜ਼㣐ྜ㤎厥✰ຘᳺᷴ粥伴ᵘ愮ⴼ派暚來ᩞ壟灰↜䃀䑤禠д㠠仡ϣጻユ‰੎值²偋ὂ㤂ࡠࢰᶇ峠ල怡㸬洎ੋ㏊枰Ðɸç㣴੐㶇缁㶼幤䆮例≅さ歋柁滭Ὄʉ昳弃むN㝚樫箂䀽䘧⌱Ǎȸ㺴猆㍵䆇婖碣性ᗟ䴆娜燈惤ǯἆ㫴灐缓搇倊▽倣ᚚ䀯籅㏒仛ᵴ䈌甆翓砇⑮䎼඿ນᴊ⨿㏴ᢣ伟Ἠ״ٙ毰ԇ滮厼惝亞䄁㨔偅杙⃠ˎ㵔燳堈ἇ㌖殠珻ศ㴂弑⏾಺坿Ỿ㩩஥缫䯠䶡垼᤽冗✹ב偺塯侘䳺ᴂ皖眍喀੠䥣戥ᨤ格窗琇炶ƲX㫽༺ঈᘠ畀⒀㽚纜␧移㐊杙侰嵡㦜̒૥往吠乭瞢稬‾凫㏕ᝣ伈嶉㵢畊ᠫ䢛圝⡼೚劣焤昝㑘᠍乀嵹㰢皥暓䄇獏灼䝚←̜ੀ䮹松児峾᧢狙稳曀೗宾桛準⌄б理߯န皊専玖禓帷桯ួ怡㆖梃ᘜ燹惜Ĉ床㨂烨磋將㔗ɾⰦচጜ☊䯩៲⻼ứ㡖඘ჸ኷᧡᾿֧ᚗ猝娅䯀埮⾔岠¾㿅碰↷⇏⹽竘榛ⴅ׷䮻᝭伌嶀̒礅棫亷⧎恿惜䬨ᬛ旨௵ុ⿼尥㧛㏕稫桷ͯ⻁ボ䖝䬍㧬⮲㯤⺵澳塪眎披爇䬖⼾㕼喙㌋ᘃ௼堙⾇ຝ㾂窄耉估䣮倢Ὓᖕ窍儐᮳烏癜䅵㩌痒᫠⾇嫎〠䓛চ埢☎傆垳睯⇩㾊磅檨㊷ỏ⁾罟疙匄痮䮲㣃⹏m㰋㌅於᮷᧏ᶽ曞֝䀱㘂儅堉ၯ䅙㯆窅矫䇷奁䳽⃙֗嬑丐珤៧⹹崖㽢瘵毃熛䗮㈣㻞䖗侞痮珧堛乺㣝㥪犙縋曛梏⃽彚⮖崗瘋ḗᬷ悁幬㬦箙礫㦀懖ჿ壿࣋㜐姨戗䡽⹴嶫㠺畍檓涷㍎˼㭜䆝㌄⸌ఉ堂潧ṫ㸶絙秓泗ৗ᝾ᗘ㆜國攈妩䃊瀂岋㱖ᗍ惍橷婇ᫍᷚሤ㜍ᩔ⡟垮瀝秾㳼Ô燣䢧浮᜿䯝ₔ䜈☊ᰚ圸漺嶃㦲箭淋䊷䍑ൡ州᎟嬔䷳ᮠ砓⽉嶷ᡱ㫕犋䍗ᄏỼ⏝妑朁昘殾㟦⼙岳㽲耍珫歗瑏糽篝ޘଋ渉毈砇〇ᱥ㮮电朋䫗煯櫾ዙ⩜䬓ᷮ寔垺矋崐䏮缽磻憗厎煯濘㙚㊛ᐨప瞙丹ඟ㽾㶴梻爨☎ᙿ䧙澘洛䈏寭眾⹮崧㪡糝愫増↏Ǿ⏙烗ᴞ⸖௃矷⸨岎㥮篙浛砕എ似濞枙垟縃簃眥澸廟㿉湣攍揞ࠠッ䇘ʔ焁䣺䐺塬Ὄ帠缎簣矛猗䨎⡜緘澐䈛㘘ߴတῠ崽㹡罕渧璗ñㇿ珟⺝犙᷹箵༷溨㵪㮚箝掙笯䘾冢ේ㾕∗怱㯘叚὘㸣㱘綀ഠᠠ㋠㚼翞㺓㒋ሕ䟻ྴ例峵㯊纭矠晗⥏ⷽ塣掑漓嘉㎾眾滠㾉㥒畭撛崗㗏瓼⒛纐ሆ⏻᯹䟕䍙峳㾾绕粛志ᠾ扟埙ğ猂⸔䟕瞇⻰ᷫ㡱碃楧劗㣏硟咚徜∋␉ޭ獮Ẍ㻶᰾ࣃ擻畧٧൜岚嗘㤌I䒆࿌㜳溨㹯㟳殧䉗欀㱞次ԛᬊ㸂毸倎⽤㱧㧩矣牧繯ȏ՝矞ᔓ༐縂䟻垤⹴㲱㪚爜捧殫啶ⵃ૽甒䈠搅߆៦Ẉ㴻壙珔拧疬䠡ీ㕙ㄙ⼀ル柸~㚠㹬碾稳灧泯愿恼ᚙ℔娌⸂ࠍ瞫Ẫ㿀絉經瞇港唿⑿ộ唙刊䗣Փ枬῞㿱㻙盳樣洃⾾函䉢䄯標⛧枻⍄彦㳛㮵œ琴ᓯʾ䁽Ɲ攟ᨁ䰎氀瞹Ễ㷌纶猫籋䋗ᶿ⟼ຘᄞ⌕௩柂宺睉㺉㢤璃欓巯欰ዟ㪞壣*ᠵで們瘦㸢㲑糋渠⫏᾿㓞竛箟ਕ䷰䠆⾢滙㷒箹砤Ꮇ欗湾᭞憞洖⨁ఒ䟪倇湱㹱㱬痩懇囏ᵿ⦾晙㾞樊෷堓柨⶚ⅻ㧬羍恽嚬ჿ烿⦜䷜䜃揣⯁m⾜㵙ᾎ燵炻廏፿羼矚ྗ匕ᐔ⟥矫ἂ㰢硩絝祇洗溏秜㛞䄚؁ᐘឰ瞰忣嶢稅牳绷籏㟖῀ㅟ洐笍␋執堈廮㾪纠֓笧䷯᥿统绚༝㜔擤倩‮䂽ϸ罊盰暗崏瞯屝ʝ焟☌毢毨࿠廖廒緾绫稧嗏堿扝撘嶚渄㰃埅ੁᄐ㳚穙牋沭倧䵷䯞嫹笝ᘏᘌ堆䡏怇㶆㧌礪ภᨐ湏ჼছ缔羗Ⱊ矟伦徫㴺窅硻斷圏㠿㯞ໝⴝ㘜毹瞣瞜帽㲫ᣞ祡濗篏㏯ₜĘ儒ḏ௷掰Ὁ䈟㻾ᵒ㉨ଠg砎௟ğࣃ␄䁚ኙၕ濿ᲆ箣翽甯眏冏痜殟ⴘ㸁Б砌俭廖㺁箍碽朱垏帷宾崡䨝怷忛凵㜢䂴糩綔ۇ箓笨◀槂嗟妑愤‬侭悽䁮ᶏ㠪㫍磯䲿˯ડത堡Ȼ㨕侨e↔綤䁪Hۯ岛筟⫽崘Ⲝ理⟯俹惯Ⴣị㼔࿔ᕻ眠❞⺝▼䘓ᐉ擴⿍࡮㺁ۋ㶔㶢ᅰ␇対㷜㾽戝圎吕௭㯬㼈綷㢞玫撯忏籾䲞〥刚搃䨣簄᛼Ɵ況焍湉絿夗ඞ偝紗☟琔柠⽛当㶄纥矧掷䨿᏾㋿矘愕㬑䗵砉Ώ亏㸼㶏㺇溳傀㵇⫽⬣/ᄷ☊富ᝒ㼢籁ԒƇ懳䙿摾妝嶝ᴑ瘜㤋⿾缍䀌ㆴ絃糉族䍿縮慃ⴟ᪞椼᯲㷍౏㼦ᱺ㤋秧玗伿࠾䎟⮟漘䐟埨信很ᾙ㺀者畇浻晿ݧ妟⿝昑䘌䏿矷忤㺞嶵筃繂䰏叀硯䡻㡢䀢䄝矰柍ತ罘ή㮭烽珧䘀ॆ㹜嫛㞟ግ᯷㮨ώ㻀紕簾縳碛疫⢾揾㊢䀣倸䨗Йᠼ暁⋠㩣緧攗榏ఀ⥞⪥厐弊寨䞰䀂ṅ綹繷癗率粯௾厝廹戣᐀ᤒ俯⍒㹶綤䝺緙睸㜇渡ɒ⸙✓ᐕ⠜㑸怎瀴纉穛碓愿佨础峿燤ᨚ甯⿼し⏋䡚⊖㦒珌ᐑ碠䄹ᗠ䝣ద獞ဠ㾮ၶ缊␉᷼դ᪳尠Ⓚ憡╟捒刭ሬ䂃篇㻥㲏὇禵眏噟篟留ట乐紵稽䟀῭䀊㥷笉縧篋䜏滟䬟ක爒弔㟯䯐㽃㽤绺窧祗慛汷喎⧜甙䨝ޑɁ䚍栆䂷滋㿄瞑摏槀᎟杭ᴝ䘬䰇ᐮ偔徔⹧絛综紜ࢫ珿䬠㣂Ⴀ㨖ⰼ㿳➽徶䄗緮و䫍糰ㆿ尞慀〠䀟尌ቂ俋⣻侽ƺڗ焏皏淟板焜ⵙझ㕝緝枝⌈ฝ䵜ᤜ㥽☝璍扈ဢ癜➌ᒡⓜ᙭ⱝ愌䠢哜粭㇝痼棼ড়甝壽墬繝⧜Ӽⴝ丝ႝ᯽ۜ䍼ᅜ㴜ᗜ揼ᛜ姜㍜䥜㌝旝猝楜琢Μ䷜䄝䊝㸜ᄜ᡼ⷜኝៜ˜宽⫼᜜␜ơ㆝加岼␝喡ሣ侜栝堝だ᚜⠝⫼⊠堝憝耜⪝樢瀜⼜㌭娣噑䣀㊝⧽噐朝⫼᱀倡㎡≑䞜झ稝宍ᬌ⿁䏝ᤝ呝揜垍栢佝‌橀⦡ᒠ㨡瑠审Ṡ┝媼〡渢咠帢ᒠ㸢丝滽⸜࢝ढ़ᰢ⃝欝帜Ḝෝㄣ縜簣儜墝ㄜࠝ㲽宽⚠⩠㮜⸥务㾡Ꮱ爢ᰜ憜慁缬༘暡㌽⮝㪠䭠✀䬽⫼᠜簜䨢䲽ޜ⊭ᨍ礁栘ຝ༙ᘡ⒠㖼 ዒ䂇๖统縺ǣźĿ縺ȃƏ繑㻓㻳ǎ繢幨àƈ弘㺚溡ƾǾű乗㻘幐Ŗ㙦盋ǡƁ渿溁ၓ廨ǔ朄帬䛧ĸǥ亟㸱Ġ繱Ţ㹑Ʊƕ廣㹨ắƂ㹺缜Ś纉Ɩ繶㺟废癣ł䂖纺Ƣ庖乑偨值暼ჷ繜‫฽㚠Ʀ披ǂ幖Ļ昷Ʋ庪仃帿幮Ƒ⛨䄪幺၂䃜m㸱庒庘䇟㻌缚弄ǰ㺬庝㼑Ģ㹖弗ƙṏǗĺ纖帿ţ縩㌒㺹ŉ䂒Ǌ溙Ǥ%ņǰü䇜䆔乨ၷ㺫㻶ᢅ傅䃿劕䚮绊Ǥ庮䂛㹶㻰đ㻤䀻纐{繙今渦倬僎䂻䂈僻亗䃫縩㹁繁㺋缓㻏皻皁倪䅈‸ÿ勏Ṇ䇯ẗ䁫⁨僂並ŵẎ眐䆯廌฿⹤䆻ǅ㺮ȅ㺑⛘䈍䂰癠級ễ⼏ở溍ٚ♽䃱庸ƽ㻄䈜ἄ䇾滐㸰廴䈆廊縩ǏũȂ㹉Ʋ㻣续ĪŝḲ♒㹿縦䈂`䇡ႺŘ㻶ů庺癱䇁䆺⻍ỻı皁⛵ᄕ䇸䇤䀫⚇䁽假Ƈ暇ƍڇ䁜ၽ䄯亷Ż႑䆹帴ũ䆴䅉䆩ǔ䇨㼔䅽繹䈏ř䄢ſȒƯ繀䅰䇺㸥䆪庶RǶᢑ⁈僅䄮ま今湅䇥䄡䚠㻇䅈¶㺶Šǵ䆾䈙㺽䆦儖ǰƞ䇸纑☣䅰c䅡庿溟廼A႞ƿẟ䅯ڋ廄ƌ纄䄼繐㹳䈜㹓䆌Ȁ縼ư绩ƣ繇溉Ɠ㻶ᡂǒǴ䁺㺂ȒƷ繦㹭ƚĲŎ䆗并Ƙ㺇㸤㸴㼟䅰ǯ溏䆅线㻠∓䛶㺤ူð᜘䄿㻶ၬ∗恌℺曤䆀∑䇀Ằℴ䇱ƛ庹䇓䆶廼Ĩ⇜ǹ䇨⅘Ṯ幊㹒㸸∇⛚ĵ䆳ƚǛ繃绦䂚僇䆬ṧ䇸也縠䆟练Ŧū繒㺩㹪䅉㺻缉㻯㸮䇶䅣㚖䅺ᄘຮ䆑㼖Ⅎ擥ȇ⛐皀Þ㺸僓㸾ⅾⅪ䇉湵䆄℥缃䚼ⅢÌⅅ㸮ǗḸ䇔ẟ廬⇌⇟帴㸨⃚⚌⇄縼⇑⇸½⚁ǡṗŲ绩䅐⇂←Ⅎ⇕序ȇ廬䅈↙䄹ǩ㸷恒㻓繨帳Ʀ繪Ⅶℵ䅭⇾㛿纚䇳〪㻋细↞㺶繦䁆盗䆐䈗䇇仈纩ℹ↗☱⇏䅱∞䅑⇃⇩ⅼ皪䅉∞Ǥ乄烀∁Ȍ纍纙↹ỉ䄧庥∓䆝纨⇲ⅸếĵ℥眝僊湪帨⹒㹙⁢僴仑㺘湪䇴情ᛦ縠䛦繗䅲ǅ䅞㺔℞㺐Ď㻃约㻻乞㻜䅘䛪↘䛀慇惶Ṯ䆍⹪䅸⻵Ȇ䃌偪䇦㺐愨慦㺓䀠㋫⇈懶䅂䅪䆆√繊䆊䅎ↇ䇻丮㜚↠䅍∛缂Ǡ憌ၘ∁㺀t憑⃆Ⅶ䇯㻻纕∓ƨĎ䇆㙕䄭Ḹ愳⅔ⅳ∏䆢瘸愤繹₁䈊廈Ǔ䘻䁑䅷ń䈃䆩䇜㺂↽缛⇛ⅰ庲∈㸳㹧⅌䇐仿㼍ၻ㻃ທ纈<჆䂪䄞♪䆮⇻䅺ဠ䚨憓䂎₝䛤愦僯癈傦憸慶㺼䇤廰ª䁊Ǆ憦Ω∇⅞仪延ḵǆ纪㼗⇦纎…惏绶ᣒ䃆Ů⚎⅀懊⅊ℭ⇽帣⇿樼慌໣↥繂愭䅅绔⇐Ə溹戍䈅Ǿ悯Ȥ憫℣ڥ憕䙔恅懜↋ℰ℻⇰ⅻ⇐∉䈐⇥↫䇅⇫䇧↳ۿ匙་䈝皕䛊䆩廤ࢵŀかᛂ䇇⇅䆪∊ぢ⃣怪↝慰愰䇩㺏١㜟Ƅ慞慚ȑ懴憈ⅺႏ↸K㺔懑㺈瘾慒䆚ħ慂䁔憏纝⅂省㹽↚䅝↓ơ⅙㻀ȉ⹞‵懝䁵愿ຈ䅆ἕᴅ慁书慟䅂䘾⁁₁弁䄮ầ㘠ᅲ懃䇷ȋ↱ȍ绳䄥Ⅽ慥↢㹲Ⅻ䅒∅Ṻျ༓憁ვ⇊ᑦȪ䅄予âą嘹ⅴ懖g戝瘠ᅪ䄶Ɗȑ偪䈖纮㛥䅚↸慖㸠ᆴ慬ሓ弒ǵǑ㸡䀼ᅺ㸲Ǽᄧ㻶䈎キȉĮ⇎慀䇶䄡Ƣ䆚żᄲᅸ∇∘ภ㌔䂲ᄩ㸽⇻仉繽愷ه๻䄴ᇋƠ䈋慶∈↍Ů䂪䃢ᆐ绩憃䃉慹溙㸻晞Ơᆣ恲帿憿帶炀ᅳ廯㺿仅戙于ᇵ懹ⅰᇗŐሙℬ䆑İ廭憨ᆊ憐幋䅇↤ƃ绻乄b⁪䇷ↈ×↛纔ℏ䂙ƴᆁႆ䂑瘫ึ䁾㺸ᇵ䂙䂇懦⅊曃戍आ懨悒䇡㹯縥ᆈᄬᄠƆᄫţ⇚渻曝ụ繻ř慛ļ↎ሖ㚄劏Ẃ憝䇓䚸≋Ↄẉ䄎Ỵ绘ũ帬纱መ溽湾䂰ᇕ慻幙幃⺱Ṕǜ溪縢↕慄灬ŋ⻜繋ᄹỠ纐ᅝ纛⅜ǁᇺ纺憨庵Ⅼ京ၱ䃫⹒㹐ğၠₑᅆ炢⃷ᇤ慜懢Ŀ偮䁶惚䀾⁪䄠溡懶ᡔ⌝゚䅬懶ᡈÄᇨ悀凡懋慲朅䇍⇅䈏纩憀戋愡↎䄭ᇺἃ䘣ᇴ∏庿慦盽ᆬ⇒䄅ŝᆄ帱䄤弘划₣ᅑ底湈湘ŭ溩幍渳ᆟ℡Ἁ幒愽縳䄫滢∐㸡ሌ刂↧ᇊ戃㺁ᄽ憛ổᆎ纺港庼愯䅭ᇄ兩ậ䆍ᇭ䆨Ƅ刓䛸戎ᄬ䙪冎Ṵ维兾ử演繘溳ᆬ兄ŕ愩䆢⇜湼冪慜Ȑᅜ免愧⇨ᄺ戅↗⻌懵Ỉ刕ἃ䛊兞䆱Ↄ廳ⅺᡪ凨ⱻ䃼幤兀ᆍٞ凮溸ƴ刑幔冘ǩ弞Ử繓ᇬ刟㸴湼續ǻ⇀缑ǡᅔ䅨ᆍ慈ᇳ㺿ₗ懝帯懫ǶᅜMỹ戜憔⇶ၡ冬↟庙ǣ惏盪再۶㹵儯傠㸢⼊冭溺凔出儤Ĭ凱冃䅌冒慣溩冭愧ᅊ憶刉儸㼍懇ᇾ⛀懊㼋戚ȍ⇑懆ᇢ冣Ⅱ↨䅁↵刐⁕凜慸冮ሕ刋兴㻆縩僆ვ册瘧凷㺴绸Ǎ凔缃ᅚ兽凤ő农⇒慦册優戌Ń分凣允ᆜ兇ᇖ儽ᱚ懤幒㻒ሕ♷ↈ盈戗恒㻾ʥ癙兇㻫兼懔癇免ᇞ䅅凙戕ᰤ炧兇㜅凕縤䇭Ⴊᆥ冸癃ᄺ冷冔凷共凗兝冑凹帩刉䅩兊繣冭幃凧ᆅ⇒Ⅺᔈ㈇⇟䃥ᅂ䅒㺨Ⴡƚ䅎⅏䂜䀪䇤ㅢᇮ懻亇䃉⁢册愶ᅄṶሃ䛸㇞冸儮ᇱⅺᣒ㈍䅸s慼亠⅖䛊ㇲǘㅍ兔纵‱刔凤ㇳᇄㅙ∄ㆡሞᄫ䇯凉冈㺿儬㇈ᇹ凛๲Ɗ㈚纵㻢㇪ȅᄱ懇偵ᆌၤ⇇縠ㆥᅙᅷ皙ᆑ皻懨惾ㆾ懻以⹨僞㈎ㇼh儁㇒䂑ㇻ懯ṧ縱ㆪņᆀg縴愮㹧縸Q㆏纜䃴乎™䂥㇣㜁㺪䄅懿滓㸵㇯慵ㅁ㸢ㄪ↥冪䀢䈞ㆄᇞ刈䣅ᅡ凿劻䃥䄾₇㛢Ɲ慟Ȋ䅅ǩㅺႺ䆎䀪↾㻥ᆆ䀫纏纛戆繳ㄽㆳ㆖㻊䇜㇫ㅸç繆ᇖ㸻㇂ㅎ∐Ć䂀䅆缗慨纯憺発ㇳ憻優ㄾ凶ᄇ㈕໵㙳ㅧ刂ᓻㅝ癣ᆦ䂘ㄷ刚ㅷ冽兦ㆡ἗凝冯初冴ㆣ光儨ᆉ刔㈃凿凧ၤ懞慰兀慍⇔ᇑ㺧击亼ㄵᆢ廧ㅀș刃䛯㈒㆗㹨ㅺ᣸熰盼þ℺ㄬ䙮㻾⇭切冚ㇾἘȚたㅬ冟ㆄㆁἆㄭ戛ᅀ然儿冺縹兖冬ㆿ盌㇆ⅎ↟Ⅺ䄷憨爍㼕Ʈ簼㇃ゾㄽ䆂㇂ǁ㆙ㅴ戒焾㹜癶懅ᅨ愷慪䆩䘭ㄮ㺋ㇳ结⚞⇤⇐䅉憮凲㇂璄煄烲冨㈍ᇺ♤煤廯ẓ䀢䃮亚♄熕刖熮煚ㆴ熃ᆤㇿㅤǦ㇓ᆦ创庠爝㹴ㅯŧ廀煖ㆼ熃冹冢ǒ㹻㻡ㇾㅯᇥᇛ㻈煻慍Ųᇁㆦĥ皵㹆F⻑n憕ሌ懦煈縲冎粎熷㇘煶熒凎煅粿漖煂偸⇮煄冎粕爎煴儿ㇴ熱兞營ㄦ冋ሓᄴㅡ燠煡ᆁ煛∀煱燋䈒↱ㄾㆎㆵᇁ㇖¡ㅩ憫兦燰㈂允⇕焴䁸⇎决∎儢憿㻋熳惨ⴗ皞先Ɲሂᐧ煍熁再儦ㅤㆽ爔燽煥帠熝煴䄣爕延㇣燖㄰煜熅䈗惥㇓䃃亡䚶縬倡以ㄼ儓儨⃙၁㇆⇹ᇥᇃㆅᅡ㹲熭႒爙ㆈ煈八爉戃䛇熅煭䆽盏焖㚈癈愸㈌∎ᛘ৻䄄允刏ㅴ煺兔燍⹬繄㆞煝煜㺡熯燌熣爌熀熏燃燕⚃晊㺼এ织၊㻜ਙ䆼ᄨॴ懨兰㆙刄↚湤प儸॒儵㚲রỆ♖ハ皤內燤刂ᒪ৸⺇燃ሁ兿㇔燷爚凾ᆓሔय燐ᆼ其ㅣ燒Ẍৼ爖ㇼüॲ曖क़䜜ॲ暮৸碚䆰ৈ愨⁳熉熴愦爙熲㇨縣帻朊ਆ燥养燅出⛜ၪਓ䙓弌㈘৉ⅿ帲䁑ऴ燍爄਍冴ব繳ᅽ焦ਞ燝燬熛ᇆ৪懔ㄼ煬䈏爖㇁ㅫ㙆ᇠぶṲွȕȁ䂔ᇻ串䀳愫儲ㆥ無ਃ䛱२爏戅燒儽ভ㼛燂举₹î䂇㘭煇焣॰cॼ⹩ਇ焤ㄽ凚৴৞燑准ㅬ煆兏冨ᆏ冥ৌऱ爊慐纟檥⹖繿熖繟煾簪㸠॓ຖ绠र॥ᅒ㼅愮籮⚃亰㇄ↂৡ⇂瑙⁞䂣ৣਐㆎ刈䇷㇭ႏफ़Ƴৠ愛煖w练঑♄ᆺਘㆿㅾ爓हॗ煹ঔ਑凙४繬৯爆ে庶৛খ刈⅐傿䂎䃥ᆙ䀾ड़ᅴ懰ਙ僅㚯গ䅈ভᆈी䥘熸ॖ䘰䧟ຎ໑৺亵໳ॺष煚ॴঐ䨚्繞ᅨ䧋ৡ燨䥋Ṍਁ燥਌ऩ㋆䁆ሐヘ⇸Ⅲ॒㹜ヨ偪䇆䄅ƆĊ⅍ॴ䦈凂璌䤶燁ঘ燶ီ໡庩ㆯㄡ䇦䦊儾燺ॐ䧼䦚冗凗熄漗燢䥂∙ऻ৐⅃煶ॹ刅晐働ㄻ慞फ爆ᇍঀǙ᳥⺔䥒ऴ廦䤤绝紛₀䨅纱䦰䦍焴ऽ焫হজ䦦ढ䧯兢䧋ॏ然৻ਜ儳凂曮ਂz⅓إ䤢䁥䨈煫Ȃথ绑䧲শ燒具ᇶἓ䚖Ʋ凪েǊ৆Ṩǭ䦑䥉ষ燾煩䨐䥉䧹०ম䤼冶ㄥৎ䦸䧉ıᇁㅭਐ৾ঞㆾਓ焺䧯ो凂瑭䤤允䧕䤣ڋ䤪冨Ɩ㻆၍䧝䆍䨕ᱏ偎冇凩া熓৶䧽凔গ無燦शㅪ慎䤥↎䥸䦢刃燢ƿ䛒熓䨕ǂᅉ燅ᅂ९ेㆸ燋䤴䁎凚䥟৻燶၇䨛䨓䜆籆䨕Ა⧈ษ⃅⚞㛉䡆hႺ晤盢曋䇝᳞เ⥇䙰惗೟䛄ༀ倽䛮ᙠ⦵䧽⚨⦪ㇶ႐⨛熟䛝䜐⥺ᣳ百㙱䃀凥惨⦀È⧌儈⥐ᛀ曉缉绤Ἐ曌⦎瘩ၿ暏㛇⛝ᰡ䨗♊๽⚰⦟ব⤱ˆ♂䂢⸶盠ᆫ弟⺊⥾㚢⥐9繧橹绺⥾‼⥨ᙖ嚆⁒⥩绊⧝乚盟নv⤰Ü皊乘ㅌ䤣وₒ㇈༌⦛惐恸⤼䀶⥱⚎⦣惖⤡⨓䛀N⥖䛁⨖䚢書⦟櫔๣䀩仇Ḱ䅱☱⧖⧀èⱺႁ⤬䜉⥩ॉ⁢債ၩ₢绹ປ惱₂⧖噄眚㛔໠ᚘ⥺Ⴄ⥨زؤڊ٤ٜѯ㡦灲ᚋ㘻ɯ債㛂䜖㹰窢犫朞ক仒⥹⧖⥺ႉ⨉⧱䥺ᡪᔆ䧒უ悂纽㘥⦋癶噑₠傓䀼ᄑ¿乽傸⦢曎㨻伅⧟㚵⧠ᩱなᑕ⤲૨ؾ穈抻囷䡍⨕䀲⦖簽⥞亨⻩⠢牉沝⨝帣⥩纳⧔⧭ၪᓨⰠD晉欰翉⧉᳉姉糉⬾ୠ䶆旉ఠ嗉痉㿠Ɔ᝚দ䅱絖殞牆㦆֦ဠ翉揉瘺xⅺ嚐簖Ḱ㳠砮簪ⵢᨰ彸忉୤ජȶ㘢⍲玦ʮ柉缐埉䓮矉⣆₉⿉䐠翉摌 Ġ㔆䢎㔀㒹哜咸咨㓷ጻ᜵哘U哅偘㔄㌿ᔏ獄㒲䃤罴㔁筰㓡ፊ䍂⍶䔆㔎卞㓖㔎㔓⌫⎑唋࡙捴ޒ烿灿Ƃ哸㽐恋罿፦㹨䁖ㄑᓱ⣔烒⍼䠹a坄羃㓖㓙掝㒣㒭ᓦ὘卻⍛⎌即㓔⡱㓟畋㒻㒥㓣悛㒫睧㓶䓷㔗㓈占璡థᓠ璮ီᝢ筣㔆䡔b筯畟疏၎➑㎝ᮏ၂⦈羛㓃æ䠤ㅒ璵㬲哤䠣哜砷⢚帢瓀捳䐰掑㢂掋ᱛ㹲挿䒗ₐ恏㎊ଢ≏䐢瓘箐獤捛梖墕ƙ୼┨䀻絟ဩ᚝ₒ〻尳⁇㸫 ጩ)獕䭹獸䀺ₛக୦墍⼤ု⾝ᕹ甒挨Ѣ掌ಀ࢟楿灸䍒5甅㎕瓪࡯桍瓯栽瓝瓵ଣ璴ဲE焗㕚ᅓ璼␪ᒬ㣳佘笻宎匼璴瓐䓤(ೃ玗卾䣃擳⭈妎ᮋམ>䂩፨堯ၚ䎄䁮析卢恫倫㔉筓೸䭟由恔栵嬪ほ䡔㓈塣玐ᕎ╦㓳佾佐ގ卺೨ഝ┆䡶ഄᙹ䄬唞惲兴ݟ疆⡈↌㎂ፋ䡒瓂᎝咿ᓇ㓫आ䠴㭰ᣄ美ೖ㔎ⅳ᎖!L瓤u೏ᬡ೷ࡁ೨䀱೵ੑೊ䂀୶䓹ೢࡹᓭ೧࣭೎ം䒕೸桝➍捭B䡔㍍ܨទೣ䝟䠩䂓倣ೞ㎊೏㽨傚広筷炟࠯ೋ崱㴻嵀嶅ⶕ͡㕛瓅⡑୼獸梓㸻㹮恌倩䡇炞݁捭⓽⌳灹ᓛ೧ࣛದᓀ怪‾㓤U径㞛ೝ䡧ഇഓ౒甓傘咱ᓟࢎ匪䳲䳧ࣶ䴖惯┛ᾕ೎䲷墸潌ᓇ೗宆瓪䁟獱ಿಸ瓜ᓾ䲸粆瓹䩫璨Ⱞ瓛瑎瓮墖塾甓恊୨瘶汁璢恁⠺〩Q甀籩瓽ᡳ瓙瓗敥瓒ధ瓽灇璬[m甗䣗瓚獽甝瓸䁣璿璳瓕唠ഊ͉瑖環ႜջ璾ȫ䳕璭瓷璩瓇䲷䴃瓛᝴⴯䲥獶䔉₆䳺੉䳧ࣉ䳟唄厘ಠ棹捿唞፷壳地㓪䠸䮗猤㼠ၙݯ⁬⳥窔୐䳏㖆ᵾ梓哒ಆ哿桶咼宖咽㡮哇咻䚒ぢ㍾ᓧ琣᎔⠶㓖ಪ磲ⴙ捬⳴ⴟ⣭ᔑੁⳌ厌Ⲱ坼ⲷ瀫㓢ⳜᒡⳌ㓯㔵煬ⵛᅢԫ唎塋哀总哦ⳛ唆ⲧ哱杶Ⳓ暖⳼೮ⲵ氹栢偊ႎ卶㓻ᔑⴙ据㔁ⲵԔⴑછⲩⲸ潉ⲡ㒹⳸䭙ⴚ瓟‥ⴚ広㎑ΐ䳰絶㠺ⳅ䭫唚ⴋ哻哛梛咼✣ⳑ⍖Ⳣ㜳ⴍ恖恓ⴂ䁶䉄缽㓻ᒷⳛⲡ匾೹掛Ⳍⳗⴉ枉ⳑ恹ⳀÂⳣ挲Ⲣ健ⴕ֏ͦ咰⮐泮堦⳥⁆Ⳗ⠶ⴘ泃ⳤ沢厄泎Ⲿ厔泈卬泴璢河ፐ䠠#⣴❔棴⤌奬礌攌甌涗☷⥳㸛ᱛ⤠⍬畛ধፐⴌ唌彌泈圌甌父㵠ᦠᦠ⇋㻨㣐碪∌爌礨㐔删ᧈ⛛،䖧ⶴ縌䈌䛃೅⨌爘屳㫃ᅀͳ㈠◌棚⠌啧␌䛃㐌牠←傰ᐠ㘬氌䄨Ꮜ䠌橠࠼侰ᠼ䐼䠠㠌瀠「湮㫃᰼圀ȼ䐌檔稼格䞰㘬瀼悷ؠм佣ᰌ䈬疨㨼儼戼爼樼坨┼澇ㄼ瘼听紼炠ļ榳㨼牤़䩳᤼琼絮ܼ䙄㔼瘌倌希氼朼匼第戠㼼䖴ᬼ塨ܼ涃㹧㸼䨌吼棌䰼牠யʼ砼堌傼䨼䢼媼粼綃∼䎛ස᲼劃Ƽ紃㚃ኼ娌䠌它ᚼ痬䟀⸌䜓ּ䀼丼䶼父⋀㙠➀⽨ؠ㲨⊨␼喼絮㮼枼炠ྼ涼唨ゼ䜓⁼琘ぼ䊨㢼䖘摼垼䡼宼冠Ὠ⠶㈀尠ࡼ徼簌䁼牼簠⩼搠㐐ټ刼皼洼䂈⋀๼尠Ṽ䒳ⅼ冼䍃᥼䩼圛㹼穼䱼剼彨ټ椼犼翔發歼䱼嘌嶼䇀ॼ毈ᵼ簠㕼唃᭔僼卼抨㈶༔於噼嚬㓼潼塼璳㤃㳼簳㪇̓㓼哼䳼礼獨≠⡼䟀ዼ棚⻼玼听滼父Ꮼ囼漼嚬㧼䋼䟀ה礃㗼櫼癈疨㧼姼䗼䪼絮㱠Ỽ繌痋㷼汼泈柼父ੰ⚔眼䝼嶟ᚬၜ埼仇㼰⛛ќ燼䒼䑜毳ⱜ筼羼嚬ಠⱜ兼彼呜瘀⛛ᩜ估ῼ珳ɜ栗ᨠ᯼杼柿ㅜ䷼删⊓㝀ԠᕠᎬ崠ᕠ⚠ᆬ全⌠ᅨⱐࡰ祜揼眈煜父ᱠᩧⱠ㋀٧♼盼戠⽜扠㽜惜䙜塼嚨ఌ䠠ᆠᅀ፠ᅀ ࢱဣ㦽假湽偖‱၏ⁱ၆‱ဠ4䢰੃䢰጖␠àࢰᆣ仰Ӡࢰᒰࢰ ᅨ䠵⠮栢⽈睄.倨䠠-⑨෬摨ெ悆摨 ׆ᆪᝪើឿ䞳㒂ྰី唱ᜍ䘌䞻᮳㬽ྲ✭綰䰎ᝪⰤ̤␣㮋亵䀍墢㰤␨ጲ#垇焮礉અ璎$␡ᐫ測ẋ䄢྅綶⺄␫䒄碏᐀ᤪᝤ㬍䘉架暲澻㜶䄹尩␠夂ᐠ㈻ྼា儯ሣ澿ഠ㈹឵椧垷㰤␯ࠧ&Ᾱ焩ᘪ䠮ᦺ㞲䴯垽⨷㐧垵㰤␪䠫⒴瞺⪄␢〬⚫䠥ิ垽తྻ䧤᾵␫澶ᾳ⮾ލ澵㾸沷㾽㠀Ᾱ㮵ʸ羸倎ᾰഩ᾿爢氭ΆΆ〣羷㐯ᾷဲ(徰攧焩焤碁徽㰁徼䔇㐭徼䤬ᮂ#倪⪅尡ਯ徱㢎฾㞵ะ㰩䁷㐨垽ణ䁱欋〶羽ຶ澻㊱㾳澸ᆭ甶⦼ി噍எᰍᄃ焊尷ᢀ಻ᔏஆྸ㮏᲏碁崾冽恴洽掊ԍ墽༩㘶皳е䴴⌄疊掯ᴁ耊籬►㘢稹琣吭琣愢縯㐯戤窹㖹㐈偻洏窈嬦偽㰡偷㐫䠬吢〭瞽偼偷偼嚁ȥ∫䠢栬㶾ほ偺偵ほĀ憾ᎆ恺甧恱恶梉灶唃㰻恳㰹િ唄ၴࢺၷஎၼ伉ၺ஭ၾ礋㢧ၿ㐠側焣偲偾Ԧ㔨み㐥偸䡱ぺ偺䡶ᒃひぶべ䡸灾Ԭ灳斻ま〧琤側⡶•⡴ƱⲶ灱嶵椥碇焣㾻ᲄ桾㎿䡶⦼ぺふ⦼⸮䈌ၴ傺ࡱ缱ၷㆥࡹܥ稨⊧ࡹ灰灼䡳䜮偻䡱椡䡺⌥䡲䡷᡽ぴぱ桽᡹ぱƎ᠂&⡿へ⡳ᡱ戣⡺灾嶳ʇ⎱桷ޱ⼵桽瞰㶷べ桷㡺䄁椌ࡱࢹ䈌攤ᡱࡲᡰ疭ࡷ尡᡹⶿ၳⴹ塽䡺塳塶桸Ѳ塰み᡻塱塰㡵塶炳ぷ㡶ѽ⡽塸溃䦶ᲇ綰硶⁳䎷㡰椁⬧䶾ᅠ㌨硵媼⋧桲ࡶ硽ケ硼嚲ኣѴ灼䑵∧⴦嚸⒂⊲ऋĦᰩĦ咁咊ᚱ尭灉嚂ʆʆ娡Ԫ碅刧䟢‪䔡䞉琠ᐢ縧䈭樥㤳劂…簡⨩倡ࠨ性…師粋㜠‼㰢〉᧠⋢ᑿ∡琪!ᑷᾁ樤犍耉摷ఏ.ሠ呴呲呵∥䒀ഩ呻⡰䐴Ď灲点䑵ư㌬䋧ⴧ䑷અ瑸ࡾ犌⑾䄏桺硶ၲ圉ၷࡶキ⑼⡻⑾䴮㘠摼⎄媴劰䆂縦摹〩綹摸䄥ኌ䚋摽Ẏ☨䔨ᑼ槫呰枎ᑹᑹ搭ᑾ㑷ᑰᠹ➽㑺味嚡命᤽呼ᑻ䪴Ɒ㑲縯㠭ⴀ愶㑻ᑹ㑵ⱼ味ⱷ㑺甠瑲㡼瑰桿ሃၲ桷0ܪ㊇䱱␯㢍瑵總䔯䱸⑰䚳ሢ⑲硲庆⑾ࡳ…౷硵⑴塵⡴㡽౹ܧ౸㫤摺儋ᾀ丯⡪䱱摴⪁䱿抳ਭ䱿ဏ摽ᱵ㈄ᑽ夨ⱶᑲ汾ㄺⱵ爮ⱽ汳حⱻ㑸ἧⱵ呾㷣呴汱籷䒊決Ȯኊ㑴⪋籿ᑳ汳㑶味ᔬɸ瑱琼ㄆ㡰ബ类ᱶ瑱Ꮍ䉶碏ᲊ᧧ᱵ冤≷瑷坢屸౺⑲౶Ἵ屿ᚁ౷屸㡴婍㢷⑵㔬㱸䣪㱶ℂ摱㱽禦䱳㱽摺ᚰ籼倅∯䉺籷怮籿呹ɵ籺ࠦⱵ汰䉿类汸ɾ呿㑿ⱺɸ決ᑱቸ㑽桬㑱汷ɻቹⱿቴ䉻ⱼ剰床䑴މ垊≾ᱷઇϪ㊍素㲲ং羼椫㉳桳绁≷ᜄ౾屽≼ 疆儾羉熰榺恲ᱽ瞢✩㉿⧤牱挈綮冼ڠၶ响䊺屲ၱ屺౷熳猫ጦɾ剷琩剽刧℡ఈ̨ᶯ汽ᐂɼ㘺䒀শ籾ɱ割ⱽች剻ɳ杧Ȥ洯厺࠺䩷呾䩲縨呵䩿䤌粧䩻尠⩱ಠ橼汹ቾ横ᠦ橻䩴ɼ㉼ታ㛄稣橱ɱ䩵⠦汳怨᩷ځѰᨪມ橰瑳⩴䔢⼁᩶⩶ᰧ⺻ᩳ䩴婼ᩰᱲ剸吠紭䔀ᨦ剸橼Ȿㄺ橻婹箬婸㩷䎼⩶ቺ⩴橰⤥㩳尠硋米斻㩰⩼ʡ婼穴ㆪ穾橿婿䩺᩺嶆㸫穱㩴䀦綳婷㱸割䉲᩺婲⡳ⶰի疥ᆉ怬灹怡အ㸬㐪ު攢 ↈ師ٰ⴪䉴ᱳᔈੵ儬ڢੲ≺拮䤻⩺㎵挹੻♱⸱堽ੰ熱ኼ硿੹牷㬋≾䚽䒮ٹ籼⸭ٸٴ剰㩰⩻⚷䨧晷橾昽籾汵⩰ߪ婾县Ⲁⱴ穱ٿ籰ٴ᩼ᙼٺ婽橶㩻橱䩺Ȩᙾ噷ٲᙲٻᡁᙵᩳ᩽䩷㱹媀婿害㩴ٹ橲ٴᆶ㙼橱搦噷婱噰発婼㩶ᒌ癹㩰᩽㩶呥穲ٿ㩴噶䩲噸ᘠ㙻ⱃᑵ⤤ஈ♵Ⱚ䉿ᙽಫ癿穿癳ټ䉴♿ٱԨ⦌乸䀥ٹ㙴ᙴ㙹噳奌䑴䙼ၢ䙽㪶䙽塱䙵䙽㘫䙶恄຀♾乿๲ᩲ♱䉾䬈晱厵灻ᲀ䂧⩺䲅ᱻ綋Ƞ晹ҋ吶≴ㆫ੹≶屸᡾⑵屴䩷傢䩳噹᩺汶癷㙱癲婱Ԧᙰ穿๶๿晵ᙱ⩳ᙿ暍⩴䢫湹幾ቷ空噺买⹱乼㙵噶䎣乿噿乸㙵㹴⹰㳎ᩰ幹婰両㙷᩼䚂ତ窸繼湽㹾䌮婶繶㹽婰繾癸⹹癱ԭ発㩲⩽幹ᙻ桠㙾Ŵ繹Ÿ䔢๳乱๰繵๱穷๻殌繰փ乵䐡㹷繻䅲䅽疆嶊๾㩳幷乵繸๿㙶平求⹿疷憄⊹妱⹴扵䀭⹲咻⹽尧䙰湲绤๺湲礂瑸绩㡻ᔱ疍㊣♳緄处Ṹ冲晽⦶晷ੰᡰ䩳≻Ṹ┯ṻŹⅹᙳረ䅲幱ſⅽ䔡幱ⅻ噾⩽樣ɰ㹷ᙴ㹷♷㘬Ų噲橴ⅴ䅿繷䅼ṹ唸穷ŷ噼幻ⅺ幸㩺㙳ㅳ幽᩿㹳ⅳਣ繳癰煲ⅿ其婷别煹ᙺŸॳ䅰乵Ÿ䄣癵ॱ䩰䅶Ż兼䅾ॶ䅼䥲縡䅸᩵䅵汹穷ⅸ㩳穽䥷夡煴䣤๺婽乺⥹ٻ䥰๱⥴⥰⩸䙴慵ᦊ樦↪䙾慷)慽䙵䀧⹿䙿慸楶䉶ᔶ湾㉶᩺ഋ䉱⼲繽⼹ᅻ冴ṻ冺ṹ纀䘨兼౶ࡸ䩹⑻晳⥹䩿ㅾ䥸煺ⅸ⩱儴ㅸ幵ቺㅲ㑾ㅴ⒏ᙼ㹸㥾繾㹳兹煷典㩽噱兼ㅾ⌎⥷ॹ乵᥶ᬊ煹兾㙰ॿ⥽㙲丈婳奶॰祴Ŵ祴㥹➺白奷㥱䥸㩽űት祼祰堺祴湼հ⩵䥶ս㥷⥶穹埭䅲䕿ॽ墊ት幽祺汽樫㥰極煰⩽⥱䕶㹽ⅿ⥶祰Ű慶為⹵䱮⹵喹⹹½楽慳爯⹻⿨湴㉼㙸ᅿ双ᅲ哢⼊ᅶ⸷ࢢ⼎ੴ㩸䥽榷皶޽ㄨ䔧ռ牾ኴ奱ṱ智奲兾奰Ạⅼ䕿整煸ㅳ乵ᑹ⩶㥻䱱湸噳乷ㅶ╿╴煸祰䕾պ㊵㕷䕾祶᥹祴╸䕲ᘩ繷祼ᬫ焫繺ॿ䕱ᕹॽ╻ㅹո畷啷奴啸㕻啹⥱Ԯ䕷㕹䕶噿䥳๿⤄異敿䅹奸ⅺൽ൸䔥╷൳╵䕹㹻奾ॼ楱䭀඾䑪敹紮整⤹敳䙳慳敱ဧ数ᅰ੹䉺用啳ᕳ㮉♰啽䔤啵ᕲ๼≹浳⬹䎼晽䖻ᚾᰎ牵ṹ屰⟪兽䊣啵վ╿㥺ᙴ⩵㥶㹴㕿幼憡㥵ㅲ㹼噳幹㕶䥽ո⵰祻㹹奻祶乶ൾॳ煴൷煹畵
... [45455 more characters cut, run the example to see the whole response]
```

</details>
</li>
</ol>

The complete round-trip covers validating the messages as well as starting and stopping the internal mock server.

</details>

<hr>

<details>
<summary style="color:gray">Message schema (<code>request-file-analysis</code>)</summary>

For the definition of the hello message, please see it's implementation at [`./src/cli/repl/server/messages/message-analysis.ts`](https://github.com/flowr-analysis/flowr/tree/main/src/cli/repl/server/messages/message-analysis.ts).

- (object)
    - **type** [required] _The type of the message._ (string)
        Only allows: 'request-file-analysis'
    - **id** [optional] _You may pass an id to link requests with responses (they get the same id)._ (string)
    - **filetoken** [optional] _A unique token to identify the file for subsequent requests. Only use this if you plan to send more queries!_ (string)
    - **filename** [optional] _A human-readable name of the file, only for debugging purposes._ (string)
    - **content** [optional] _The content of the file or an R expression (either give this or the filepath)._ (string)
    - **filepath** [optional] _The path to the file(s) on the local machine (either give this or the content)._ (alternatives)
        - (string)
        - (array)
        Valid item types:
            - (string)
    - **cfg** [optional] _If you want to extract the control flow information of the file._ (boolean)
    - **format** [optional] _The format of the results, if missing we assume json._ (string)
        Only allows: 'json', 'n-quads', 'compact'
    - **invalidateToken** [optional] _One or more file tokens to drop from the server store after this request has been answered._ (alternatives)
        - (string)
        - (array)
        Valid item types:
            - (string)

</details>

<details>
<summary style="color:gray">Message schema (<code>response-file-analysis</code>)</summary>

For the definition of the hello message, please see it's implementation at [`./src/cli/repl/server/messages/message-analysis.ts`](https://github.com/flowr-analysis/flowr/tree/main/src/cli/repl/server/messages/message-analysis.ts).

- [required] _The response to a file analysis request (based on the `format` field)._ (alternatives)
    - _The response in JSON format._ (object)
        - **type** [required] _The type of the message._ (string)
            Only allows: 'response-file-analysis'
        - **id** [optional] _The id of the message, if you passed one in the request._ (string)
        - **format** [required] _The format of the results in json format._ (string)
            Only allows: 'json'
        - **results** [required] _The results of the analysis (one field per step)._ (object)
        - **cfg** [optional] _The control flow information of the file, only present if requested._ (object)
    - _The response as n-quads._ (object)
        - **type** [required] _The type of the message._ (string)
            Only allows: 'response-file-analysis'
        - **id** [optional] _The id of the message, if you passed one in the request._ (string)
        - **format** [required] _The format of the results in n-quads format._ (string)
            Only allows: 'n-quads'
        - **results** [required] _The results of the analysis (one field per step). Quads are presented as string._ (object)
        - **cfg** [optional] _The control flow information of the file, only present if requested._ (string)
    - (object)
        - **type** [required] _The type of the message._ (string)
            Only allows: 'response-file-analysis'
        - **id** [optional] _The id of the message, if you passed one in the request._ (string)
        - **format** [required] _The format of the results in compact format._ (string)
            Only allows: 'compact'
        - **results** [required] _The results of the analysis (one field per step)._ (string)
        - **cfg** [optional] _The control flow information of the file, only present if requested._ (string)

</details>

<hr>

</details>
	</li>

<li>
<a id="message-request-slice"></a>
<b>Slice</b> Message (<code>request-slice</code>) 
<details>

<summary style="color:gray"> View Details. <i>(<a href="https://github.com/flowr-analysis/flowr/wiki/Query%20API">deprecated</a>) The server slices a file based on the given criteria.</i> </summary>

```mermaid
sequenceDiagram
    autonumber
    participant Client
    participant Server

    
    Client->>+Server: request-slice

    alt
        Server-->>Client: response-slice
    else
        Server-->>Client: error
    end
    deactivate  Server
	
```

**We deprecated the slice request in favor of the `static-slice` [Query](https://github.com/flowr-analysis/flowr/wiki/Query-API).**

To slice, you have to send a file analysis request first. The `filetoken` you assign is of use here as you can re-use it to repeatedly slice the same file.
Besides that, you only need to add an array of slicing criteria, using one of the formats described on the [terminology wiki page](https://github.com/flowr-analysis/flowr/wiki/Terminology#slicing-criterion) 
(however, instead of using `;`, you can pass separate array elements).
See the implementation of the request-slice message for more information.

Additionally, you may pass `"noMagicComments": true` to disable the automatic selection of elements based on magic comments (see below).

<details>
<summary>Example of the <code>request-slice</code> Message</summary>

_Note:_ even though we pretty-print these messages, they are sent as a single line, ending with a newline.

The following lists all messages that were sent and received in case you want to reproduce the scenario:

<ol>
<li> <code>hello</code> (response)
<details> 

<summary> Show Details </summary>

The first message is always a hello message.

```json
{"type":"hello","clientName":"client-0","versions":{"flowr":"2.17.20","r":"4.6.2","engine":"r-shell"}}
```

</details>
</li>

<li> <code>request-file-analysis</code> (request)
<details> 

<summary> Show Details </summary>

Let's assume you want to slice the following script:

```r
x <- 1
x + 1
```

For this we first request the analysis, using a `filetoken` of `x` to slice the file in the next request.

```json
{"type":"request-file-analysis","id":"1","filetoken":"x","content":"x <- 1\nx + 1"}
```

</details>
</li>

<li> <code>response-file-analysis</code> (response)
<details> 

<summary> Show Details </summary>

See [above](#message-request-file-analysis) for the general structure of the response.
			
_As the code is pretty long, we inhibit pretty printing and syntax highlighting (JSON, hiding built-in):_

```text
{"type":"response-file-analysis","format":"json","id":"1","results":{"parse":{"files":[{"parsed":"[1,1,1,6,7,0,\"expr\",false,\"x <- 1\"],[1,1,1,1,1,3,\"SYMBOL\",true,\"x\"],[1,1,1,1,3,7,\"expr\",false,\"x\"],[1,3,1,4,2,7,\"LEFT_ASSIGN\",true,\"<-\"],[1,6,1,6,4,5,\"NUM_CONST\",true,\"1\"],[1,6,1,6,5,7,\"expr\",false,\"1\"],[2,1,2,5,16,0,\"expr\",false,\"x + 1\"],[2,1,2,1,10,12,\"SYMBOL\",true,\"x\"],[2,1,2,1,12,16,\"expr\",false,\"x\"],[2,3,2,3,11,16,\"'+'\",true,\"+\"],[2,5,2,5,13,14,\"NUM_CONST\",true,\"1\"],[2,5,2,5,14,16,\"expr\",false,\"1\"]","filePath":"/tmp/tmp-3844147-x23yOOCkAGZv-.R"}],".meta":{}},"normalize":{"ast":{"type":"RProject","files":[{"root":{"type":"RExpressionList","children":[{"type":"RBinaryOp","location":[1,3,1,4],"lhs":{"type":"RSymbol","location":[1,1,1,1],"content":"x","lexeme":"x","info":{"fullRange":[1,1,1,1],"adToks":[],"id":0,"parent":2,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-3844147-x23yOOCkAGZv-.R"}},"rhs":{"location":[1,6,1,6],"lexeme":"1","info":{"fullRange":[1,6,1,6],"adToks":[],"id":1,"parent":2,"role":"bin-r","index":1,"nest":0,"file":"/tmp/tmp-3844147-x23yOOCkAGZv-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,1,1,6],"adToks":[],"id":2,"parent":6,"nest":0,"file":"/tmp/tmp-3844147-x23yOOCkAGZv-.R","index":0,"role":"el-c"}},{"type":"RBinaryOp","location":[2,3,2,3],"lhs":{"type":"RSymbol","location":[2,1,2,1],"content":"x","lexeme":"x","info":{"fullRange":[2,1,2,1],"adToks":[],"id":3,"parent":5,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-3844147-x23yOOCkAGZv-.R"}},"rhs":{"location":[2,5,2,5],"lexeme":"1","info":{"fullRange":[2,5,2,5],"adToks":[],"id":4,"parent":5,"role":"bin-r","index":1,"nest":0,"file":"/tmp/tmp-3844147-x23yOOCkAGZv-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"operator":"+","lexeme":"+","info":{"fullRange":[2,1,2,5],"adToks":[],"id":5,"parent":6,"nest":0,"file":"/tmp/tmp-3844147-x23yOOCkAGZv-.R","index":1,"role":"el-c"}}],"info":{"adToks":[],"id":6,"nest":0,"file":"/tmp/tmp-3844147-x23yOOCkAGZv-.R","role":"root","index":0}},"filePath":"/tmp/tmp-3844147-x23yOOCkAGZv-.R"}],"info":{"id":7}},".meta":{}},"dataflow":{"unknownReferences":[],"in":[{"nodeId":2,"name":"<-","type":2},{"nodeId":5,"name":"+","type":2}],"out":[{"nodeId":0,"name":"x","type":4,"definedAt":2,"value":[1]}],"environment":{"level":0,"current":{"id":1792,"parent":"<BuiltInEnvironment>","memory":[["x",[{"nodeId":0,"name":"x","type":4,"definedAt":2,"value":[1]}]],["#sink:output",[{"nodeId":5,"name":"#sink:output","type":4,"definedAt":5,"cds":[]}]]],"globalEnv":true}},"graph":{"rootVertices":[1,0,2,3,4,5],"vertexInformation":[[1,{"tag":"value","id":1}],[0,{"tag":"vdef","id":0,"source":[1]}],[2,{"tag":"fcall","id":2,"name":"<-","onlyBuiltin":true,"args":[{"nodeId":0,"type":32},{"nodeId":1,"type":32}],"origin":["builtin:assign"]}],[3,{"tag":"use","id":3}],[4,{"tag":"value","id":4}],[5,{"tag":"fcall","id":5,"name":"+","onlyBuiltin":true,"args":[{"nodeId":3,"type":32},{"nodeId":4,"type":32}],"origin":["builtin:d"]}]],"edgeInformation":[[2,[[1,{"types":65}],[0,{"types":72}],["built-in:<-",{"types":5}],[3,{"types":4096}]]],[1,[[0,{"types":4096}]]],[0,[[2,{"types":4098}],[1,{"types":2}]]],[5,[[3,{"types":65}],[4,{"types":65}],["built-in:+",{"types":5}]]],[3,[[0,{"types":1}],[4,{"types":4096}]]],[4,[[5,{"types":4096}]]]],"_unknownSideEffects":[],"_ambientAccess":[[5,{"reads":["#options","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}]]},"entryPoint":2,"cfgEntry":1,"exitPoints":[{"type":0,"nodeId":5}],"hooks":[],".meta":{}}}}
```

</details>
</li>

<li> <b><code>request-slice</code> (request)</b>
<details open> 

<summary> Show Details </summary>

The second slice criterion `2:1` is redundant for the input, as they refer to the same variable. It is only for demonstration purposes.

```json
{"type":"request-slice","id":"2","filetoken":"x","criterion":["2@x","2:1"]}
```

</details>
</li>

<li> <code>response-slice</code> (response)
<details> 

<summary> Show Details </summary>

The `results` field of the response contains two keys of importance:

- `slice`: which contains the result of the slicing (e.g., the ids included in the slice in `result`).
- `reconstruct`: contains the reconstructed code, as well as additional meta information. 
                   The automatically selected lines correspond to additional filters (e.g., magic comments) which force the unconditional inclusion of certain elements.

```json
{"type":"response-slice","id":"2","results":{"slice":{"timesHitThreshold":0,"result":[3,0,2,1],"slicedFor":[3,3],"freeNames":[],".meta":{}},"reconstruct":{"code":"x <- 1\nx","files":[{"path":"/tmp/tmp-3844147-x23yOOCkAGZv-.R","code":"x <- 1\nx"}],"linesWithAutoSelected":0,".meta":{}}}}
```

</details>
</li>
</ol>

The complete round-trip covers validating the messages as well as starting and stopping the internal mock server.

</details>

The semantics of the error message are similar. If, for example, the slicing criterion is invalid or the `filetoken` is unknown, _flowR_ will respond with an error.

&nbsp;

<a id="slice-magic-comments"></a>
**Magic Comments**

Within a document that is to be sliced, you can use magic comments to influence the slicing process:

- `# flowr@include_next_line` will cause the next line to be included, independent of if it is important for the slice.
- `# flowr@include_this_line` will cause the current line to be included, independent of if it is important for the slice.
- `# flowr@include_start` and `# flowr@include_end` will cause the lines between them to be included, independent of if they are important for the slice. These magic comments can be nested but should appear on a separate line.

<hr>

<details>
<summary style="color:gray">Message schema (<code>request-slice</code>)</summary>

For the definition of the hello message, please see it's implementation at [`./src/cli/repl/server/messages/message-slice.ts`](https://github.com/flowr-analysis/flowr/tree/main/src/cli/repl/server/messages/message-slice.ts).

- (object)
    - **type** [required] _The type of the message._ (string)
        Only allows: 'request-slice'
    - **id** [optional] _The id of the message, if you passed one in the request._ (string)
    - **filetoken** [required] _The filetoken of the file to slice must be the same as with the analysis request._ (string)
    - **criterion** [required] _The slicing criteria to use._ (array)
    Valid item types:
        - (string)
    - **direction** _The direction to slice in. Defaults to backward slicing if unset._ (string)
        Only allows: 'backward', 'forward'

</details>

<details>
<summary style="color:gray">Message schema (<code>response-slice</code>)</summary>

For the definition of the hello message, please see it's implementation at [`./src/cli/repl/server/messages/message-slice.ts`](https://github.com/flowr-analysis/flowr/tree/main/src/cli/repl/server/messages/message-slice.ts).

- _The response to a slice request._ (object)
    - **type** [required] _The type of the message._ (string)
        Only allows: 'response-slice'
    - **id** [optional] _The id of the message, if you passed one in the request._ (string)
    - **results** [required] _The results of the slice (one field per step slicing step)._ (object)

</details>

<hr>

</details>
	</li>

<li>
<a id="message-request-repl-execution"></a>
<b>REPL</b> Message (<code>request-repl-execution</code>) 
<details>

<summary style="color:gray"> View Details. <i>Access the read evaluate print loop of flowR.</i> </summary>

```mermaid
sequenceDiagram
    autonumber
    participant Client
    participant Server

    
    Client->>+Server: request-repl-execution

    alt
        Server-->>Client: error
    else

    loop
        Server-->>Client: response-repl-execution
    end
        Server-->>Client: end-repl-execution

    end

    deactivate  Server
	
```

> [!WARNING]
> To execute arbitrary R commands with a request, the server has to be started explicitly with <span title="Description (Command Line Argument): Allow to access the underlying R session when using flowR (security warning: this allows the execution of arbitrary R code!)">`--r-session-access`</span>.
> Please be aware that this introduces a security risk.

The REPL execution message allows to send a REPL command to receive its output. 
For more on the REPL, see the [introduction](https://github.com/flowr-analysis/flowr/wiki/Overview#the-read-eval-print-loop-repl), or the [description below](#using-the-repl).
You only have to pass the command you want to execute in the `expression` field. 
Furthermore, you can set the `ansi` field to `true` if you are interested in output formatted using [ANSI escape codes](https://en.wikipedia.org/wiki/ANSI_escape_code).
We strongly recommend you to make use of the `id` field to link answers with requests as you can theoretically request the execution of multiple scripts at the same time, which then happens in parallel.

> [!WARNING]
> There is currently no automatic sandboxing or safeguarding against such requests. They execute the respective&nbsp;R code on your machine.
> Please be very careful (and do not use <span title="Description (Command Line Argument): Allow to access the underlying R session when using flowR (security warning: this allows the execution of arbitrary R code!)">`--r-session-access`</span> if you are unsure).

The answer on such a request is different from the other messages as the `response-repl-execution` message may be sent multiple times. 
This allows to better handle requests that require more time but already output intermediate results.
You can detect the end of the execution by receiving the `end-repl-execution` message.

The semantics of the error message are similar to that of the other messages.

<details>
<summary>Example of the <code>request-slice</code> Message</summary>

_Note:_ even though we pretty-print these messages, they are sent as a single line, ending with a newline.

The following lists all messages that were sent and received in case you want to reproduce the scenario:

<ol>
<li> <code>hello</code> (response)
<details> 

<summary> Show Details </summary>

The first message is always a hello message.

```json
{"type":"hello","clientName":"client-0","versions":{"flowr":"2.17.20","r":"4.6.2","engine":"r-shell"}}
```

</details>
</li>

<li> <b><code>request-repl-execution</code> (request)</b>
<details open> 

<summary> Show Details </summary>

```json
{"type":"request-repl-execution","id":"1","expression":":help"}
```

</details>
</li>

<li> <code>response-repl-execution</code> (response)
<details> 

<summary> Show Details </summary>

The `stream` field (either `stdout` or `stderr`) informs you of the output's origin: either the standard output or the standard error channel. After this message follows the end marker.

<details>
<summary>Pretty-Printed Result</summary>

```text

If enabled ('--r-session-access' and if using the 'r-shell' engine), you can just enter R expressions which get evaluated right away:
R> 1 + 1
[1] 2

Besides that, you can use the following commands. The scripts can accept further arguments. In general, those ending with [*] may be called with and without the star. 
There are the following basic commands:
  :controlflow[*]     Get mermaid code for the control-flow graph of R code (star: Returns the URL to mermaid.live) (aliases: :cfg, :cf)
     variants: :controlflowbb[*] (:cfgb, :cfb)
  :dataflow[*]        Get mermaid code for the dataflow graph (star: Returns the URL to mermaid.live) (aliases: :d, :df)
     variants: :dataflowascii (:df!), :dataflowsilent (:d#, :df#), :dataflowsimple[*] (:ds, :dfs)
  :execute            Execute the given code as R code. This requires the `--r-session-access` flag to be set and requires the r-shell engine. (aliases: :e, :r)
  :help               Show help information (aliases: :h, :?)
  :normalize[*]       Get mermaid code for the normalized AST of R code (star: Returns the URL to mermaid.live) (alias: :n)
     variants: :normalize# (:n#)
  :parse              Prints ASCII Art of the parsed, unmodified AST (alias: :p)
  :query[*]           Query the given R code (use 'help' for more information) (star: Similar to query, but returns the output in json format.)
  :quit               End the repl (aliases: :q, :exit)
  :signature          Inspect and extend the signature database: `query` (identical to :query @signature), `info <name>` for where a function comes from (identical to :query @function-info), `add <path>` to mount another database/source, `download` to fetch the full-history database. (alias: :sig)
  :version            Prints the version of flowR as well as the current version of R

Furthermore, you can directly call the following scripts which accept arguments. If you are unsure, try to add --help after the command.
  :benchmark          Benchmark the static backwards slicer
  :slicer             Static backwards executable slicer for R
  :summarizer         Summarize the results of the benchmark

You can combine commands by separating them with a semicolon ;.

Commands that accept a file path support two path prefixes:
  file://<path>   run the command once on the given file or folder
  watch://<path>  re-run the command whenever the file (or any file in the folder) changes
                     Press Ctrl+C or enter any other command to leave watch mode.

You are running flowR v2.17.20 (use :version for details). Check for newer releases and per-install upgrade steps (Docker, npm, source) at:
  https://github.com/flowr-analysis/flowr/releases
```

</details>
				
```json
{"type":"response-repl-execution","id":"1","result":"\nIf enabled ('--r-session-access' and if using the 'r-shell' engine), you can just enter R expressions which get evaluated right away:\nR> 1 + 1\n[1] 2\n\nBesides that, you can use the following commands. The scripts can accept further arguments. In general, those ending with [*] may be called with and without the star. \nThere are the following basic commands:\n  :controlflow[*]     Get mermaid code for the control-flow graph of R code (star: Returns the URL to mermaid.live) (aliases: :cfg, :cf)\n     variants: :controlflowbb[*] (:cfgb, :cfb)\n  :dataflow[*]        Get mermaid code for the dataflow graph (star: Returns the URL to mermaid.live) (aliases: :d, :df)\n     variants: :dataflowascii (:df!), :dataflowsilent (:d#, :df#), :dataflowsimple[*] (:ds, :dfs)\n  :execute            Execute the given code as R code. This requires the `--r-session-access` flag to be set and requires the r-shell engine. (aliases: :e, :r)\n  :help               Show help information (aliases: :h, :?)\n  :normalize[*]       Get mermaid code for the normalized AST of R code (star: Returns the URL to mermaid.live) (alias: :n)\n     variants: :normalize# (:n#)\n  :parse              Prints ASCII Art of the parsed, unmodified AST (alias: :p)\n  :query[*]           Query the given R code (use 'help' for more information) (star: Similar to query, but returns the output in json format.)\n  :quit               End the repl (aliases: :q, :exit)\n  :signature          Inspect and extend the signature database: `query` (identical to :query @signature), `info <name>` for where a function comes from (identical to :query @function-info), `add <path>` to mount another database/source, `download` to fetch the full-history database. (alias: :sig)\n  :version            Prints the version of flowR as well as the current version of R\n\nFurthermore, you can directly call the following scripts which accept arguments. If you are unsure, try to add --help after the command.\n  :benchmark          Benchmark the static backwards slicer\n  :slicer             Static backwards executable slicer for R\n  :summarizer         Summarize the results of the benchmark\n\nYou can combine commands by separating them with a semicolon ;.\n\nCommands that accept a file path support two path prefixes:\n  file://<path>   run the command once on the given file or folder\n  watch://<path>  re-run the command whenever the file (or any file in the folder) changes\n                     Press Ctrl+C or enter any other command to leave watch mode.\n\nYou are running flowR v2.17.20 (use :version for details). Check for newer releases and per-install upgrade steps (Docker, npm, source) at:\n  https://github.com/flowr-analysis/flowr/releases\n","stream":"stdout"}
```

</details>
</li>

<li> <code>end-repl-execution</code> (response)
<details> 

<summary> Show Details </summary>

```json
{"type":"end-repl-execution","id":"1"}
```

</details>
</li>
</ol>

The complete round-trip covers validating the messages as well as starting and stopping the internal mock server.

</details>

<hr>

<details>
<summary style="color:gray">Message schema (<code>request-repl-execution</code>)</summary>

For the definition of the hello message, please see it's implementation at [`./src/cli/repl/server/messages/message-repl.ts`](https://github.com/flowr-analysis/flowr/tree/main/src/cli/repl/server/messages/message-repl.ts).

- (object)
    - **type** [required] _The type of the message._ (string)
        Only allows: 'request-repl-execution'
    - **id** [optional] _The id of the message, will be the same for the request._ (string)
    - **ansi** [optional] _Should ansi formatting be enabled for the response? Is `false` by default._ (boolean)
    - **expression** [required] _The expression to execute._ (string)

</details>

<details>
<summary style="color:gray">Message schema (<code>response-repl-execution</code>)</summary>

For the definition of the hello message, please see it's implementation at [`./src/cli/repl/server/messages/message-repl.ts`](https://github.com/flowr-analysis/flowr/tree/main/src/cli/repl/server/messages/message-repl.ts).

- (object)
    - **type** [required] _The type of the message._ (string)
        Only allows: 'response-repl-execution'
    - **id** [optional] _The id of the message, will be the same for the request._ (string)
    - **stream** [required] _The stream the message is from._ (string)
        Only allows: 'stdout', 'stderr'
    - **result** [required] _The output of the execution._ (string)

</details>

<details>
<summary style="color:gray">Message schema (<code>end-repl-execution</code>)</summary>

For the definition of the hello message, please see it's implementation at [`./src/cli/repl/server/messages/message-repl.ts`](https://github.com/flowr-analysis/flowr/tree/main/src/cli/repl/server/messages/message-repl.ts).

- (object)
    - **type** [required] _The type of the message._ (string)
        Only allows: 'end-repl-execution'
    - **id** [optional] _The id of the message, will be the same for the request._ (string)

</details>

<hr>

</details>
	</li>

<li>
<a id="message-request-query"></a>
<b>Query</b> Message (<code>request-query</code>) 
<details>

<summary style="color:gray"> View Details. <i>Query an analysis result for specific information.</i> </summary>

```mermaid
sequenceDiagram
    autonumber
    participant Client
    participant Server

    
    Client->>+Server: request-query

    alt
        Server-->>Client: response-query
    else
        Server-->>Client: error
    end
    deactivate  Server
	
```

To send queries, you have to send an [analysis request](#message-request-file-analysis) first. The `filetoken` you assign is of use here as you can re-use it to repeatedly query the same file.
This message provides direct access to _flowR_'s Query API. Please consult the [Query API documentation](https://github.com/flowr-analysis/flowr/wiki/Query-API) for more information.

<details>
<summary>Example of the <code>request-query</code> Message</summary>

_Note:_ even though we pretty-print these messages, they are sent as a single line, ending with a newline.

The following lists all messages that were sent and received in case you want to reproduce the scenario:

<ol>
<li> <code>hello</code> (response)
<details> 

<summary> Show Details </summary>

The first message is always a hello message.

```json
{"type":"hello","clientName":"client-0","versions":{"flowr":"2.17.20","r":"4.6.2","engine":"r-shell"}}
```

</details>
</li>

<li> <code>request-file-analysis</code> (request)
<details> 

<summary> Show Details </summary>

Let's assume you want to query the following script:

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
.

For this we first request the analysis, using a dummy `filetoken` of `x` to slice the file in the next request.

```json
{"type":"request-file-analysis","id":"1","filetoken":"x","content":"library(ggplot)\nlibrary(dplyr)\nlibrary(readr)\n\n# read data with read_csv\ndata <- read_csv('data.csv')\ndata2 <- read_csv('data2.csv')\n\nm <- mean(data$x) \nprint(m)\n\ndata %>%\n\tggplot(aes(x = x, y = y)) +\n\tgeom_point()\n\t\nplot(data2$x, data2$y)\npoints(data2$x, data2$y)\n\t\nprint(mean(data2$k))"}
```

</details>
</li>

<li> <code>response-file-analysis</code> (response)
<details> 

<summary> Show Details </summary>

See [above](#message-request-file-analysis) for the general structure of the response.
			
_As the code is pretty long, we inhibit pretty printing and syntax highlighting (JSON, hiding built-in):_

```text
{"type":"response-file-analysis","format":"json","id":"1","results":{"parse":{"files":[{"parsed":"[1,1,1,15,10,0,\"expr\",false,\"library(ggplot)\"],[1,1,1,7,1,3,\"SYMBOL_FUNCTION_CALL\",true,\"library\"],[1,1,1,7,3,10,\"expr\",false,\"library\"],[1,8,1,8,2,10,\"'('\",true,\"(\"],[1,9,1,14,4,6,\"SYMBOL\",true,\"ggplot\"],[1,9,1,14,6,10,\"expr\",false,\"ggplot\"],[1,15,1,15,5,10,\"')'\",true,\")\"],[2,1,2,14,23,0,\"expr\",false,\"library(dplyr)\"],[2,1,2,7,14,16,\"SYMBOL_FUNCTION_CALL\",true,\"library\"],[2,1,2,7,16,23,\"expr\",false,\"library\"],[2,8,2,8,15,23,\"'('\",true,\"(\"],[2,9,2,13,17,19,\"SYMBOL\",true,\"dplyr\"],[2,9,2,13,19,23,\"expr\",false,\"dplyr\"],[2,14,2,14,18,23,\"')'\",true,\")\"],[3,1,3,14,36,0,\"expr\",false,\"library(readr)\"],[3,1,3,7,27,29,\"SYMBOL_FUNCTION_CALL\",true,\"library\"],[3,1,3,7,29,36,\"expr\",false,\"library\"],[3,8,3,8,28,36,\"'('\",true,\"(\"],[3,9,3,13,30,32,\"SYMBOL\",true,\"readr\"],[3,9,3,13,32,36,\"expr\",false,\"readr\"],[3,14,3,14,31,36,\"')'\",true,\")\"],[5,1,5,25,42,-59,\"COMMENT\",true,\"# read data with read_csv\"],[6,1,6,28,59,0,\"expr\",false,\"data <- read_csv('data.csv')\"],[6,1,6,4,45,47,\"SYMBOL\",true,\"data\"],[6,1,6,4,47,59,\"expr\",false,\"data\"],[6,6,6,7,46,59,\"LEFT_ASSIGN\",true,\"<-\"],[6,9,6,28,57,59,\"expr\",false,\"read_csv('data.csv')\"],[6,9,6,16,48,50,\"SYMBOL_FUNCTION_CALL\",true,\"read_csv\"],[6,9,6,16,50,57,\"expr\",false,\"read_csv\"],[6,17,6,17,49,57,\"'('\",true,\"(\"],[6,18,6,27,51,53,\"STR_CONST\",true,\"'data.csv'\"],[6,18,6,27,53,57,\"expr\",false,\"'data.csv'\"],[6,28,6,28,52,57,\"')'\",true,\")\"],[7,1,7,30,76,0,\"expr\",false,\"data2 <- read_csv('data2.csv')\"],[7,1,7,5,62,64,\"SYMBOL\",true,\"data2\"],[7,1,7,5,64,76,\"expr\",false,\"data2\"],[7,7,7,8,63,76,\"LEFT_ASSIGN\",true,\"<-\"],[7,10,7,30,74,76,\"expr\",false,\"read_csv('data2.csv')\"],[7,10,7,17,65,67,\"SYMBOL_FUNCTION_CALL\",true,\"read_csv\"],[7,10,7,17,67,74,\"expr\",false,\"read_csv\"],[7,18,7,18,66,74,\"'('\",true,\"(\"],[7,19,7,29,68,70,\"STR_CONST\",true,\"'data2.csv'\"],[7,19,7,29,70,74,\"expr\",false,\"'data2.csv'\"],[7,30,7,30,69,74,\"')'\",true,\")\"],[9,1,9,17,98,0,\"expr\",false,\"m <- mean(data$x)\"],[9,1,9,1,81,83,\"SYMBOL\",true,\"m\"],[9,1,9,1,83,98,\"expr\",false,\"m\"],[9,3,9,4,82,98,\"LEFT_ASSIGN\",true,\"<-\"],[9,6,9,17,96,98,\"expr\",false,\"mean(data$x)\"],[9,6,9,9,84,86,\"SYMBOL_FUNCTION_CALL\",true,\"mean\"],[9,6,9,9,86,96,\"expr\",false,\"mean\"],[9,10,9,10,85,96,\"'('\",true,\"(\"],[9,11,9,16,91,96,\"expr\",false,\"data$x\"],[9,11,9,14,87,89,\"SYMBOL\",true,\"data\"],[9,11,9,14,89,91,\"expr\",false,\"data\"],[9,15,9,15,88,91,\"'$'\",true,\"$\"],[9,16,9,16,90,91,\"SYMBOL\",true,\"x\"],[9,17,9,17,92,96,\"')'\",true,\")\"],[10,1,10,8,110,0,\"expr\",false,\"print(m)\"],[10,1,10,5,101,103,\"SYMBOL_FUNCTION_CALL\",true,\"print\"],[10,1,10,5,103,110,\"expr\",false,\"print\"],[10,6,10,6,102,110,\"'('\",true,\"(\"],[10,7,10,7,104,106,\"SYMBOL\",true,\"m\"],[10,7,10,7,106,110,\"expr\",false,\"m\"],[10,8,10,8,105,110,\"')'\",true,\")\"],[12,1,14,20,158,0,\"expr\",false,\"data %>%\\n\\tggplot(aes(x = x, y = y)) +\\n\\tgeom_point()\"],[12,1,13,33,149,158,\"expr\",false,\"data %>%\\n\\tggplot(aes(x = x, y = y))\"],[12,1,12,4,116,118,\"SYMBOL\",true,\"data\"],[12,1,12,4,118,149,\"expr\",false,\"data\"],[12,6,12,8,117,149,\"SPECIAL\",true,\"%>%\"],[13,9,13,33,147,149,\"expr\",false,\"ggplot(aes(x = x, y = y))\"],[13,9,13,14,120,122,\"SYMBOL_FUNCTION_CALL\",true,\"ggplot\"],[13,9,13,14,122,147,\"expr\",false,\"ggplot\"],[13,15,13,15,121,147,\"'('\",true,\"(\"],[13,16,13,32,142,147,\"expr\",false,\"aes(x = x, y = y)\"],[13,16,13,18,123,125,\"SYMBOL_FUNCTION_CALL\",true,\"aes\"],[13,16,13,18,125,142,\"expr\",false,\"aes\"],[13,19,13,19,124,142,\"'('\",true,\"(\"],[13,20,13,20,126,142,\"SYMBOL_SUB\",true,\"x\"],[13,22,13,22,127,142,\"EQ_SUB\",true,\"=\"],[13,24,13,24,128,130,\"SYMBOL\",true,\"x\"],[13,24,13,24,130,142,\"expr\",false,\"x\"],[13,25,13,25,129,142,\"','\",true,\",\"],[13,27,13,27,134,142,\"SYMBOL_SUB\",true,\"y\"],[13,29,13,29,135,142,\"EQ_SUB\",true,\"=\"],[13,31,13,31,136,138,\"SYMBOL\",true,\"y\"],[13,31,13,31,138,142,\"expr\",false,\"y\"],[13,32,13,32,137,142,\"')'\",true,\")\"],[13,33,13,33,143,147,\"')'\",true,\")\"],[13,35,13,35,148,158,\"'+'\",true,\"+\"],[14,9,14,20,156,158,\"expr\",false,\"geom_point()\"],[14,9,14,18,151,153,\"SYMBOL_FUNCTION_CALL\",true,\"geom_point\"],[14,9,14,18,153,156,\"expr\",false,\"geom_point\"],[14,19,14,19,152,156,\"'('\",true,\"(\"],[14,20,14,20,154,156,\"')'\",true,\")\"],[16,1,16,22,184,0,\"expr\",false,\"plot(data2$x, data2$y)\"],[16,1,16,4,163,165,\"SYMBOL_FUNCTION_CALL\",true,\"plot\"],[16,1,16,4,165,184,\"expr\",false,\"plot\"],[16,5,16,5,164,184,\"'('\",true,\"(\"],[16,6,16,12,170,184,\"expr\",false,\"data2$x\"],[16,6,16,10,166,168,\"SYMBOL\",true,\"data2\"],[16,6,16,10,168,170,\"expr\",false,\"data2\"],[16,11,16,11,167,170,\"'$'\",true,\"$\"],[16,12,16,12,169,170,\"SYMBOL\",true,\"x\"],[16,13,16,13,171,184,\"','\",true,\",\"],[16,15,16,21,179,184,\"expr\",false,\"data2$y\"],[16,15,16,19,175,177,\"SYMBOL\",true,\"data2\"],[16,15,16,19,177,179,\"expr\",false,\"data2\"],[16,20,16,20,176,179,\"'$'\",true,\"$\"],[16,21,16,21,178,179,\"SYMBOL\",true,\"y\"],[16,22,16,22,180,184,\"')'\",true,\")\"],[17,1,17,24,209,0,\"expr\",false,\"points(data2$x, data2$y)\"],[17,1,17,6,188,190,\"SYMBOL_FUNCTION_CALL\",true,\"points\"],[17,1,17,6,190,209,\"expr\",false,\"points\"],[17,7,17,7,189,209,\"'('\",true,\"(\"],[17,8,17,14,195,209,\"expr\",false,\"data2$x\"],[17,8,17,12,191,193,\"SYMBOL\",true,\"data2\"],[17,8,17,12,193,195,\"expr\",false,\"data2\"],[17,13,17,13,192,195,\"'$'\",true,\"$\"],[17,14,17,14,194,195,\"SYMBOL\",true,\"x\"],[17,15,17,15,196,209,\"','\",true,\",\"],[17,17,17,23,204,209,\"expr\",false,\"data2$y\"],[17,17,17,21,200,202,\"SYMBOL\",true,\"data2\"],[17,17,17,21,202,204,\"expr\",false,\"data2\"],[17,22,17,22,201,204,\"'$'\",true,\"$\"],[17,23,17,23,203,204,\"SYMBOL\",true,\"y\"],[17,24,17,24,205,209,\"')'\",true,\")\"],[19,1,19,20,235,0,\"expr\",false,\"print(mean(data2$k))\"],[19,1,19,5,215,217,\"SYMBOL_FUNCTION_CALL\",true,\"print\"],[19,1,19,5,217,235,\"expr\",false,\"print\"],[19,6,19,6,216,235,\"'('\",true,\"(\"],[19,7,19,19,230,235,\"expr\",false,\"mean(data2$k)\"],[19,7,19,10,218,220,\"SYMBOL_FUNCTION_CALL\",true,\"mean\"],[19,7,19,10,220,230,\"expr\",false,\"mean\"],[19,11,19,11,219,230,\"'('\",true,\"(\"],[19,12,19,18,225,230,\"expr\",false,\"data2$k\"],[19,12,19,16,221,223,\"SYMBOL\",true,\"data2\"],[19,12,19,16,223,225,\"expr\",false,\"data2\"],[19,17,19,17,222,225,\"'$'\",true,\"$\"],[19,18,19,18,224,225,\"SYMBOL\",true,\"k\"],[19,19,19,19,226,230,\"')'\",true,\")\"],[19,20,19,20,231,235,\"')'\",true,\")\"]","filePath":"/tmp/tmp-3844147-6QCj1lYDY7Ek-.R"}],".meta":{}},"normalize":{"ast":{"type":"RProject","files":[{"root":{"type":"RExpressionList","children":[{"type":"RFunctionCall","named":true,"location":[1,1,1,7],"lexeme":"library","functionName":{"type":"RSymbol","location":[1,1,1,7],"content":"library","lexeme":"library","info":{"fullRange":[1,1,1,15],"adToks":[],"id":0,"parent":3,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-3844147-6QCj1lYDY7Ek-.R"}},"arguments":[{"type":"RArgument","location":[1,9,1,14],"lexeme":"ggplot","value":{"type":"RSymbol","location":[1,9,1,14],"content":"ggplot","lexeme":"ggplot","info":{"fullRange":[1,9,1,14],"adToks":[],"id":1,"parent":2,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-3844147-6QCj1lYDY7Ek-.R"}},"info":{"fullRange":[1,9,1,14],"adToks":[],"id":2,"parent":3,"nest":0,"file":"/tmp/tmp-3844147-6QCj1lYDY7Ek-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[1,1,1,15],"adToks":[],"id":3,"parent":90,"nest":0,"file":"/tmp/tmp-3844147-6QCj1lYDY7Ek-.R","index":0,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[2,1,2,7],"lexeme":"library","functionName":{"type":"RSymbol","location":[2,1,2,7],"content":"library","lexeme":"library","info":{"fullRange":[2,1,2,14],"adToks":[],"id":4,"parent":7,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-3844147-6QCj1lYDY7Ek-.R"}},"arguments":[{"type":"RArgument","location":[2,9,2,13],"lexeme":"dplyr","value":{"type":"RSymbol","location":[2,9,2,13],"content":"dplyr","lexeme":"dplyr","info":{"fullRange":[2,9,2,13],"adToks":[],"id":5,"parent":6,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-3844147-6QCj1lYDY7Ek-.R"}},"info":{"fullRange":[2,9,2,13],"adToks":[],"id":6,"parent":7,"nest":0,"file":"/tmp/tmp-3844147-6QCj1lYDY7Ek-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[2,1,2,14],"adToks":[],"id":7,"parent":90,"nest":0,"file":"/tmp/tmp-3844147-6QCj1lYDY7Ek-.R","index":1,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[3,1,3,7],"lexeme":"library","functionName":{"type":"RSymbol","location":[3,1,3,7],"content":"library","lexeme":"library","info":{"fullRange":[3,1,3,14],"adToks":[],"id":8,"parent":11,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-3844147-6QCj1lYDY7Ek-.R"}},"arguments":[{"type":"RArgument","location":[3,9,3,13],"lexeme":"readr","value":{"type":"RSymbol","location":[3,9,3,13],"content":"readr","lexeme":"readr","info":{"fullRange":[3,9,3,13],"adToks":[],"id":9,"parent":10,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-3844147-6QCj1lYDY7Ek-.R"}},"info":{"fullRange":[3,9,3,13],"adToks":[],"id":10,"parent":11,"nest":0,"file":"/tmp/tmp-3844147-6QCj1lYDY7Ek-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[3,1,3,14],"adToks":[],"id":11,"parent":90,"nest":0,"file":"/tmp/tmp-3844147-6QCj1lYDY7Ek-.R","index":2,"role":"el-c"}},{"type":"RBinaryOp","location":[6,6,6,7],"lhs":{"type":"RSymbol","location":[6,1,6,4],"content":"data","lexeme":"data","info":{"fullRange":[6,1,6,4],"adToks":[],"id":12,"parent":17,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-3844147-6QCj1lYDY7Ek-.R"}},"rhs":{"type":"RFunctionCall","named":true,"location":[6,9,6,16],"lexeme":"read_csv","functionName":{"type":"RSymbol","location":[6,9,6,16],"content":"read_csv","lexeme":"read_csv","info":{"fullRange":[6,9,6,28],"adToks":[],"id":13,"parent":16,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-3844147-6QCj1lYDY7Ek-.R"}},"arguments":[{"type":"RArgument","location":[6,18,6,27],"lexeme":"'data.csv'","value":{"type":"RString","location":[6,18,6,27],"content":{"str":"data.csv","quotes":"'"},"lexeme":"'data.csv'","info":{"fullRange":[6,18,6,27],"adToks":[],"id":14,"parent":15,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-3844147-6QCj1lYDY7Ek-.R"}},"info":{"fullRange":[6,18,6,27],"adToks":[],"id":15,"parent":16,"nest":0,"file":"/tmp/tmp-3844147-6QCj1lYDY7Ek-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[6,9,6,28],"adToks":[],"id":16,"parent":17,"nest":0,"file":"/tmp/tmp-3844147-6QCj1lYDY7Ek-.R","index":1,"role":"bin-r"}},"operator":"<-","lexeme":"<-","info":{"fullRange":[6,1,6,28],"adToks":[{"type":"RComment","location":[5,1,5,25],"lexeme":"# read data with read_csv","info":{"fullRange":[6,1,6,28],"adToks":[]}}],"id":17,"parent":90,"nest":0,"file":"/tmp/tmp-3844147-6QCj1lYDY7Ek-.R","index":3,"role":"el-c"}},{"type":"RBinaryOp","location":[7,7,7,8],"lhs":{"type":"RSymbol","location":[7,1,7,5],"content":"data2","lexeme":"data2","info":{"fullRange":[7,1,7,5],"adToks":[],"id":18,"parent":23,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-3844147-6QCj1lYDY7Ek-.R"}},"rhs":{"type":"RFunctionCall","named":true,"location":[7,10,7,17],"lexeme":"read_csv","functionName":{"type":"RSymbol","location":[7,10,7,17],"content":"read_csv","lexeme":"read_csv","info":{"fullRange":[7,10,7,30],"adToks":[],"id":19,"parent":22,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-3844147-6QCj1lYDY7Ek-.R"}},"arguments":[{"type":"RArgument","location":[7,19,7,29],"lexeme":"'data2.csv'","value":{"type":"RString","location":[7,19,7,29],"content":{"str":"data2.csv","quotes":"'"},"lexeme":"'data2.csv'","info":{"fullRange":[7,19,7,29],"adToks":[],"id":20,"parent":21,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-3844147-6QCj1lYDY7Ek-.R"}},"info":{"fullRange":[7,19,7,29],"adToks":[],"id":21,"parent":22,"nest":0,"file":"/tmp/tmp-3844147-6QCj1lYDY7Ek-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[7,10,7,30],"adToks":[],"id":22,"parent":23,"nest":0,"file":"/tmp/tmp-3844147-6QCj1lYDY7Ek-.R","index":1,"role":"bin-r"}},"operator":"<-","lexeme":"<-","info":{"fullRange":[7,1,7,30],"adToks":[],"id":23,"parent":90,"nest":0,"file":"/tmp/tmp-3844147-6QCj1lYDY7Ek-.R","index":4,"role":"el-c"}},{"type":"RBinaryOp","location":[9,3,9,4],"lhs":{"type":"RSymbol","location":[9,1,9,1],"content":"m","lexeme":"m","info":{"fullRange":[9,1,9,1],"adToks":[],"id":24,"parent":32,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-3844147-6QCj1lYDY7Ek-.R"}},"rhs":{"type":"RFunctionCall","named":true,"location":[9,6,9,9],"lexeme":"mean","functionName":{"type":"RSymbol","location":[9,6,9,9],"content":"mean","lexeme":"mean","info":{"fullRange":[9,6,9,17],"adToks":[],"id":25,"parent":31,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-3844147-6QCj1lYDY7Ek-.R"}},"arguments":[{"type":"RArgument","location":[9,11,9,16],"lexeme":"data$x","value":{"type":"RAccess","location":[9,15,9,15],"lexeme":"$","accessed":{"type":"RSymbol","location":[9,11,9,14],"content":"data","lexeme":"data","info":{"fullRange":[9,11,9,14],"adToks":[],"id":26,"parent":29,"role":"acc","index":0,"nest":0,"file":"/tmp/tmp-3844147-6QCj1lYDY7Ek-.R"}},"operator":"$","access":[{"type":"RArgument","location":[9,16,9,16],"lexeme":"x","value":{"type":"RSymbol","location":[9,16,9,16],"content":"x","lexeme":"x","info":{"fullRange":[9,16,9,16],"adToks":[],"id":27,"parent":28,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-3844147-6QCj1lYDY7Ek-.R"}},"info":{"fullRange":[9,16,9,16],"adToks":[],"id":28,"parent":29,"nest":0,"file":"/tmp/tmp-3844147-6QCj1lYDY7Ek-.R","index":1,"role":"idx-acc"}}],"info":{"fullRange":[9,11,9,16],"adToks":[],"id":29,"parent":30,"nest":0,"file":"/tmp/tmp-3844147-6QCj1lYDY7Ek-.R","index":0,"role":"arg-v"}},"info":{"fullRange":[9,11,9,16],"adToks":[],"id":30,"parent":31,"nest":0,"file":"/tmp/tmp-3844147-6QCj1lYDY7Ek-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[9,6,9,17],"adToks":[],"id":31,"parent":32,"nest":0,"file":"/tmp/tmp-3844147-6QCj1lYDY7Ek-.R","index":1,"role":"bin-r"}},"operator":"<-","lexeme":"<-","info":{"fullRange":[9,1,9,17],"adToks":[],"id":32,"parent":90,"nest":0,"file":"/tmp/tmp-3844147-6QCj1lYDY7Ek-.R","index":5,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[10,1,10,5],"lexeme":"print","functionName":{"type":"RSymbol","location":[10,1,10,5],"content":"print","lexeme":"print","info":{"fullRange":[10,1,10,8],"adToks":[],"id":33,"parent":36,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-3844147-6QCj1lYDY7Ek-.R"}},"arguments":[{"type":"RArgument","location":[10,7,10,7],"lexeme":"m","value":{"type":"RSymbol","location":[10,7,10,7],"content":"m","lexeme":"m","info":{"fullRange":[10,7,10,7],"adToks":[],"id":34,"parent":35,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-3844147-6QCj1lYDY7Ek-.R"}},"info":{"fullRange":[10,7,10,7],"adToks":[],"id":35,"parent":36,"nest":0,"file":"/tmp/tmp-3844147-6QCj1lYDY7Ek-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[10,1,10,8],"adToks":[],"id":36,"parent":90,"nest":0,"file":"/tmp/tmp-3844147-6QCj1lYDY7Ek-.R","index":6,"role":"el-c"}},{"type":"RBinaryOp","location":[13,35,13,35],"lhs":{"type":"RFunctionCall","named":true,"infixSpecial":true,"lexeme":"data %>%\n\tggplot(aes(x = x, y = y))","location":[12,6,12,8],"functionName":{"type":"RSymbol","location":[12,6,12,8],"lexeme":"%>%","content":"%>%","info":{"id":37,"parent":52,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-3844147-6QCj1lYDY7Ek-.R"}},"arguments":[{"type":"RArgument","location":[12,1,12,4],"value":{"type":"RSymbol","location":[12,1,12,4],"content":"data","lexeme":"data","info":{"fullRange":[12,1,12,4],"adToks":[],"id":38,"parent":39,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-3844147-6QCj1lYDY7Ek-.R"}},"lexeme":"data","info":{"id":39,"parent":52,"nest":0,"file":"/tmp/tmp-3844147-6QCj1lYDY7Ek-.R","index":1,"role":"call-arg"}},{"type":"RArgument","location":[13,9,13,14],"value":{"type":"RFunctionCall","named":true,"location":[13,9,13,14],"lexeme":"ggplot","functionName":{"type":"RSymbol","location":[13,9,13,14],"content":"ggplot","lexeme":"ggplot","info":{"fullRange":[13,9,13,33],"adToks":[],"id":40,"parent":50,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-3844147-6QCj1lYDY7Ek-.R"}},"arguments":[{"type":"RArgument","location":[13,16,13,32],"lexeme":"aes(x = x, y = y)","value":{"type":"RFunctionCall","named":true,"location":[13,16,13,18],"lexeme":"aes","functionName":{"type":"RSymbol","location":[13,16,13,18],"content":"aes","lexeme":"aes","info":{"fullRange":[13,16,13,32],"adToks":[],"id":41,"parent":48,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-3844147-6QCj1lYDY7Ek-.R"}},"arguments":[{"type":"RArgument","location":[13,20,13,20],"lexeme":"x","name":{"type":"RSymbol","location":[13,20,13,20],"content":"x","lexeme":"x","info":{"fullRange":[13,20,13,20],"adToks":[],"id":42,"parent":44,"role":"arg-n","index":0,"nest":0,"file":"/tmp/tmp-3844147-6QCj1lYDY7Ek-.R"}},"value":{"type":"RSymbol","location":[13,24,13,24],"content":"x","lexeme":"x","info":{"fullRange":[13,24,13,24],"adToks":[],"id":43,"parent":44,"role":"arg-v","index":1,"nest":0,"file":"/tmp/tmp-3844147-6QCj1lYDY7Ek-.R"}},"info":{"fullRange":[13,20,13,20],"adToks":[],"id":44,"parent":48,"nest":0,"file":"/tmp/tmp-3844147-6QCj1lYDY7Ek-.R","index":1,"role":"call-arg"}},{"type":"RArgument","location":[13,27,13,27],"lexeme":"y","name":{"type":"RSymbol","location":[13,27,13,27],"content":"y","lexeme":"y","info":{"fullRange":[13,27,13,27],"adToks":[],"id":45,"parent":47,"role":"arg-n","index":0,"nest":0,"file":"/tmp/tmp-3844147-6QCj1lYDY7Ek-.R"}},"value":{"type":"RSymbol","location":[13,31,13,31],"content":"y","lexeme":"y","info":{"fullRange":[13,31,13,31],"adToks":[],"id":46,"parent":47,"role":"arg-v","index":1,"nest":0,"file":"/tmp/tmp-3844147-6QCj1lYDY7Ek-.R"}},"info":{"fullRange":[13,27,13,27],"adToks":[],"id":47,"parent":48,"nest":0,"file":"/tmp/tmp-3844147-6QCj1lYDY7Ek-.R","index":2,"role":"call-arg"}}],"info":{"fullRange":[13,16,13,32],"adToks":[],"id":48,"parent":49,"nest":0,"file":"/tmp/tmp-3844147-6QCj1lYDY7Ek-.R","index":0,"role":"arg-v"}},"info":{"fullRange":[13,16,13,32],"adToks":[],"id":49,"parent":50,"nest":0,"file":"/tmp/tmp-3844147-6QCj1lYDY7Ek-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[13,9,13,33],"adToks":[],"id":50,"parent":51,"nest":0,"file":"/tmp/tmp-3844147-6QCj1lYDY7Ek-.R","index":0,"role":"arg-v"}},"lexeme":"ggplot","info":{"id":51,"parent":52,"nest":0,"file":"/tmp/tmp-3844147-6QCj1lYDY7Ek-.R","index":2,"role":"call-arg"}}],"info":{"adToks":[],"id":52,"parent":55,"nest":0,"file":"/tmp/tmp-3844147-6QCj1lYDY7Ek-.R","role":"bin-l"}},"rhs":{"type":"RFunctionCall","named":true,"location":[14,9,14,18],"lexeme":"geom_point","functionName":{"type":"RSymbol","location":[14,9,14,18],"content":"geom_point","lexeme":"geom_point","info":{"fullRange":[14,9,14,20],"adToks":[],"id":53,"parent":54,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-3844147-6QCj1lYDY7Ek-.R"}},"arguments":[],"info":{"fullRange":[14,9,14,20],"adToks":[],"id":54,"parent":55,"nest":0,"file":"/tmp/tmp-3844147-6QCj1lYDY7Ek-.R","index":1,"role":"bin-r"}},"operator":"+","lexeme":"+","info":{"fullRange":[12,1,14,20],"adToks":[],"id":55,"parent":90,"nest":0,"file":"/tmp/tmp-3844147-6QCj1lYDY7Ek-.R","index":7,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[16,1,16,4],"lexeme":"plot","functionName":{"type":"RSymbol","location":[16,1,16,4],"content":"plot","lexeme":"plot","info":{"fullRange":[16,1,16,22],"adToks":[],"id":56,"parent":67,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-3844147-6QCj1lYDY7Ek-.R"}},"arguments":[{"type":"RArgument","location":[16,6,16,12],"lexeme":"data2$x","value":{"type":"RAccess","location":[16,11,16,11],"lexeme":"$","accessed":{"t
... [1030649 more characters cut, run the example to see the whole response]
```

</details>
</li>

<li> <b><code>request-query</code> (request)</b>
<details open> 

<summary> Show Details </summary>

```json
{"type":"request-query","id":"2","filetoken":"x","query":[{"type":"compound","query":"call-context","commonArguments":{"kind":"visualize","subkind":"text","callTargets":"global"},"arguments":[{"callName":"^mean$"},{"callName":"^print$","callTargets":"local"}]}]}
```

</details>
</li>

<li> <code>response-query</code> (response)
<details> 

<summary> Show Details </summary>

```json
{"type":"response-query","id":"2","results":{"call-context":{".meta":{},"kinds":{"visualize":{"subkinds":{"text":[{"id":31,"name":"mean","calls":["built-in"]},{"id":87,"name":"mean","calls":["built-in"]}]}}}},".meta":{}}}
```

</details>
</li>
</ol>

The complete round-trip covers validating the messages as well as starting and stopping the internal mock server.

</details>

<hr>

<details>
<summary style="color:gray">Message schema (<code>request-query</code>)</summary>

For the definition of the hello message, please see it's implementation at [`./src/cli/repl/server/messages/message-query.ts`](https://github.com/flowr-analysis/flowr/tree/main/src/cli/repl/server/messages/message-query.ts).

- _Request a query to be run on the file analysis information._ (object)
    - **type** [required] _The type of the message._ (string)
        Only allows: 'request-query'
    - **id** [optional] _If you give the id, the response will be sent to the client with the same id._ (string)
    - **filetoken** [required] _The filetoken of the file/data retrieved from the analysis request._ (string)
    - **query** [required] _The query to run on the file analysis information._ (array)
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
                - _The dataflow query simply returns the dataflow graph, there is no need to pass it multiple times!_ (object)
                    - **type** [required] _The type of the query._ (string)
                        Only allows: 'dataflow'
                    - **environments** [optional] _Whether to include the environments of the vertices and function definitions (default: true). They make up most of the answer, so leave them out if only the graph itself is of interest._ (boolean)
                - _Either returns all function definitions alongside whether they are recursive, or just those matching the filters._ (object)
                    - **type** [required] _The type of the query._ (string)
                        Only allows: 'does-call'
                    - **queryId** [optional] _An optional unique identifier for this query, to identify it in the output._ (string)
                    - **call** _The function from which calls are being made. This is a slicing criterion that resolves to a function definition node._ (string)
                    - **calls** [required] _The constraints on which functions are being called. This can be a combination of name-based or id-based constraints, combined with logical operators (and, or, one-of)._ (object)
                    - **expandLibraryInternals** [optional] _Expand a reached library/built-in leaf call into its internal callees via the signature database and match constraints against those too (default false)._ (boolean)
                - _The dataflow-lens query returns a simplified view on the dataflow graph_ (object)
                    - **type** [required] _The type of the query._ (string)
                        Only allows: 'dataflow-lens'
                - _The abstract interpretation query retrieves inferred abstract values_ (object)
                    - **type** [required] _The type of the query._ (string)
                        Only allows: 'absint'
                    - **inference** [required] _The type of abstract interpretation inference._ (string)
                        Only allows: 'df-shape'
                    - **criteria** [optional] _The slicing criteria of the nodes to get the inferred abstract values for._ (array)
                    Valid item types:
                        - (string)
                - _The taint query conducts taint analyses and returns their results._ (object)
                    - **type** [required] _The type of the query._ (string)
                        Only allows: 'taint'
                    - **defs** _The taint analyses to run._ (array)
                - _The file query finds files in the project based on their roles and path patterns._ (object)
                    - **type** [required] _The type of the query._ (string)
                        Only allows: 'files'
                    - **roles** [optional] _Optional roles of the files to query. If not provided, all roles are considered._ (array)
                    Valid item types:
                        - (string)
                            Only allows: 'description', 'namespace', 'news', 'vignette', 'test', 'install', 'data', 'documentation', 'license', 'virtual-env', 'manifest', 'startup', 'environment', 'source', 'other'
                    - **matchesPathRegex** [optional] _An optional regular expression to match the file paths against._ (string)
                - _The id map query retrieves the id map from the normalized AST._ (object)
                    - **type** [required] _The type of the query._ (string)
                        Only allows: 'id-map'
                - _The normalized AST query simply returns the normalized AST, there is no need to pass it multiple times!_ (object)
                    - **type** [required] _The type of the query._ (string)
                        Only allows: 'normalized-ast'
                - _The cluster query calculates and returns all clusters in the dataflow graph._ (object)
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
                    - **includeCallees** [optional] _If set (and slicing backward), continue the slice past a function-definition boundary, also including the definition's binding and call sites._ (boolean)
                    - **perFile** [optional] _Reconstruct the slice as the project's files, reported in `reconstruct.files` in loading order with their paths, instead of only the entry file._ (boolean)
                    - **reportPackages** [optional] _Also report the packages the slice calls into, i.e. what this selection needs installed rather than what the whole program loads._ (boolean)
                - _Provenance query definition_ (object)
                    - **type** [required] _The type of the query._ (string)
                        Only allows: 'provenance'
                    - **criterion** [required] _The slicing criterion to use._ (string)
                    - **restrictFdef** [required] _Whether to stop on fdef boundaries._ (boolean)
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
                            - **argIdx** [optional] _The index of the argument that contains the library name._ (number)
                            - **argName** [optional] _The name of the argument that contains the library name._ (string)
                    - **remoteFunctions** [optional] _The set of remote functions to search for._ (array)
                    Valid item types:
                        - (object)
                            - **name** [required] _The name of the library function._ (string)
                            - **package** [optional] _The package name of the library function_ (string)
                            - **argIdx** [optional] _The index of the argument that contains the library name._ (number)
                            - **argName** [optional] _The name of the argument that contains the library name._ (string)
                    - **sourceFunctions** [optional] _The set of source functions to search for._ (array)
                    Valid item types:
                        - (object)
                            - **name** [required] _The name of the library function._ (string)
                            - **package** [optional] _The package name of the library function_ (string)
                            - **argIdx** [optional] _The index of the argument that contains the library name._ (number)
                            - **argName** [optional] _The name of the argument that contains the library name._ (string)
                    - **readFunctions** [optional] _The set of read functions to search for._ (array)
                    Valid item types:
                        - (object)
                            - **name** [required] _The name of the library function._ (string)
                            - **package** [optional] _The package name of the library function_ (string)
                            - **argIdx** [optional] _The index of the argument that contains the library name._ (number)
                            - **argName** [optional] _The name of the argument that contains the library name._ (string)
                    - **writeFunctions** [optional] _The set of write functions to search for._ (array)
                    Valid item types:
                        - (object)
                            - **name** [required] _The name of the library function._ (string)
                            - **package** [optional] _The package name of the library function_ (string)
                            - **argIdx** [optional] _The index of the argument that contains the library name._ (number)
                            - **argName** [optional] _The name of the argument that contains the library name._ (string)
                    - **visualizeFunctions** [optional] _The set of visualize functions to search for._ (array)
                    Valid item types:
                        - (object)
                            - **name** [required] _The name of the library function._ (string)
                            - **package** [optional] _The package name of the library function_ (string)
                            - **argIdx** [optional] _The index of the argument that contains the library name._ (number)
                            - **argName** [optional] _The name of the argument that contains the library name._ (string)
                    - **transformFunctions** [optional] _The set of transform functions to search for._ (array)
                    Valid item types:
                        - (object)
                            - **name** [required] _The name of the library function._ (string)
                            - **package** [optional] _The package name of the library function_ (string)
                            - **argIdx** [optional] _The index of the argument that contains the library name._ (number)
                            - **argName** [optional] _The name of the argument that contains the library name._ (string)
                    - **testFunctions** [optional] _The set of test functions to search for._ (array)
                    Valid item types:
                        - (object)
                            - **name** [required] _The name of the library function._ (string)
                            - **package** [optional] _The package name of the library function_ (string)
                            - **argIdx** [optional] _The index of the argument that contains the library name._ (number)
                            - **argName** [optional] _The name of the argument that contains the library name._ (string)
                    - **statisticsFunctions** [optional] _The set of statistics functions to search for._ (array)
                    Valid item types:
                        - (object)
                            - **name** [required] _The name of the library function._ (string)
                            - **package** [optional] _The package name of the library function_ (string)
                            - **argIdx** [optional] _The index of the argument that contains the library name._ (number)
                            - **argName** [optional] _The name of the argument that contains the library name._ (string)
                    - **interactiveFunctions** [optional] _The set of interactive functions to search for._ (array)
                    Valid item types:
                        - (object)
                            - **name** [required] _The name of the library function._ (string)
                            - **package** [optional] _The package name of the library function_ (string)
                            - **argIdx** [optional] _The index of the argument that contains the library name._ (number)
                            - **argName** [optional] _The name of the argument that contains the library name._ (string)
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
                    - **search** [required] _The search query to execute._ (object)
                - _Happens-Before tracks whether a always happens before b._ (object)
                    - **type** [required] _The type of the query._ (string)
                        Only allows: 'happens-before'
                    - **a** [required] _The first slicing criterion._ (string)
                    - **b** [required] _The second slicing criterion._ (string)
                - _Query to inspect which functions throw exceptions._ (object)
                    - **type** [required] _The type of the query._ (string)
                        Only allows: 'inspect-exception'
                    - **filter** [optional] _If given, only function definitions that match one of the given slicing criteria are considered. Each criterion can be either `line:column`, `line@variable-name`, or `$id`, where the latter directly specifies the node id of the function definition to be considered._ (array)
                    Valid item types:
                        - [required] (string)
                - _Either returns all function definitions alongside whether they are higher-order functions, or just those matching the filters._ (object)
                    - **type** [required] _The type of the query._ (string)
                        Only allows: 'inspect-higher-order'
                    - **filter** [optional] _If given, only function definitions that match one of the given slicing criteria are considered. Each criterion can be either `line:column`, `line@variable-name`, or `$id`, where the latter directly specifies the node id of the function definition to be considered._ (array)
                    Valid item types:
                        - [required] (string)
                - _Either returns all function definitions alongside whether they are recursive, or just those matching the filters._ (object)
                    - **type** [required] _The type of the query._ (string)
                        Only allows: 'inspect-recursion'
                    - **filter** [optional] _If given, only function definitions that match one of the given slicing criteria are considered. Each criterion can be either `line:column`, `line@variable-name`, or `$id`, where the latter directly specifies the node id of the function definition to be considered._ (array)
                    Valid item types:
                        - [required] (string)
                - _Either returns all function definitions alongside what they and their formals do, or just those matching the filters._ (object)
                    - **type** [required] _The type of the query._ (string)
                        Only allows: 'inspect-fn-props'
                    - **filter** [optional] _If given, only function definitions that match one of the given slicing criteria are considered. Each criterion can be either `line:column`, `line@variable-name`, or `$id`, where the latter directly specifies the node id of the function definition to be considered._ (array)
                    Valid item types:
                        - [required] (string)
                    - **natives** [optional] _The native routines of the analyzed package (as the signature database records them), whose purity and concurrency the calls to them inherit._ (array)
                    Valid item types:
                        - (object)
                    - **maxDepth** [optional] _How far a value is followed back through names and calls when deciding what a formal stands for (default 6)._ (number)
                    - **only** [optional] _Infer only what the formals do, or only what the function itself does; both are inferred when this is left out._ (string)
                        Only allows: 'arguments', 'function'
                    - **formals** [optional] _Keep only the formals written as one of these names._ (array)
                    Valid item types:
                        - (string)
                    - **props** [optional] _Keep only these properties, named as the ArgProp/CallProp/SemanticCallTag members they are._ (array)
                    Valid item types:
                        - (string)
                            Only allows: 'Forced', 'NoDefault', 'Alias', 'Value', 'Shape', 'Flag', 'Resource', 'Written', 'Nse', 'Callee', 'Presence', 'Bounds', 'Atomic', 'Handle', 'Lazy', 'Injectable', 'Deparsed', 'Optional', 'Required', 'Guarded', 'Pure', 'MayPure', 'Throws', 'Invisible', 'Generic', 'Method', 'Scope', 'NonDet', 'Ambient', 'Configures', 'Ffi', 'Lang', 'Strict', 'Concurrent', 'Primitive', 'Random', 'File', 'TempFile', 'Network', 'Process', 'User', 'Interactive', 'CommandLine', 'Glob', 'Graphics', 'Console', 'Database', 'Opens', 'Closes', 'Reads', 'Writes', 'Prints', 'Narrows', 'Edits', 'Statistics', 'Transforms', 'Deprecated', 'Eval', 'Html', 'JavaScript', 'LoadsPackage', 'AttachesPackage', 'ChecksPackage', 'DetachesPackage', 'Declares', 'Frames', 'AsksExistence', 'GetsIfPresent', 'ListsNames', 'ShowsValue', 'SetDifference', 'EndsDocument', 'RecordsPlot', 'SetsParentEnv'
                - _Returns what function definitions ask of the calls they return from, for all of them or just those matching the filter._ (object)
                    - **type** [required] _The type of the query._ (string)
                        Only allows: 'inspect-fn-guards'
                    - **filter** [optional] _If given, only function definitions that match one of the given slicing criteria are considered. Each criterion can be either `line:column`, `line@variable-name`, or `$id`, where the latter directly specifies the node id of the function definition to be considered._ (array)
                    Valid item types:
                        - [required] (string)
                    - **kind** [optional] _Keep only the conditions the function checks itself, or only those R checks for it._ (string)
                        Only allows: 'explicit', 'implicit'
                    - **onlyPure** [optional] _Keep only the conditions failing before any side effect._ (boolean)
                    - **formals** [optional] _Keep only what is said about the formals written as one of these names._ (array)
                    Valid item types:
                        - (string)
                    - **builtIns** [optional] _Also state what these functions of R ask for, written `name` or `pkg::name`._ (array)
                    Valid item types:
                        - (string)
                    - **natives** [optional] _The native routines of the analyzed package (as the signature database records them), whose contracts the calls to them inherit._ (array)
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
                    - **package** [optional] _The package to inspect (glob wildcards allowed); omit for a summary of the loaded databases._ (string)
                    - **function** [optional] _A function/symbol to inspect (glob wildcards allowed)._ (string)
                    - **version** [optional] _A version spec: an exact version, a glob (3.*), a semver range (>=3.0.0, 3.x), or a release-date bound (<=2026, >=2021.05 in YYYY.MM.DD)._ (string)
                    - **parameters** [optional] _Keep only functions that have a parameter matching every one of these names (glob wildcards allowed, position-independent)._ (array)
                    Valid item types:
                        - (string)
                    - **requiredParameters** [optional] _Keep only functions with exactly this many required (no-default) parameters, excluding `...`._ (number)
                    - **flowr** [optional] _A spec over flowR's own built-in view: name(arg, [role], name[role], *) [prop], e.g. p*([alias]) [invisible]._ (string)
                    - **callGraph** [optional] _For a single function, also render its transitive call graph as a mermaid.live link (`--cg`)._ (boolean)
                    - **callGraphMaxNodes** [optional] _How many nodes the rendered call graph may hold before the expansion stops (default 300, `--cg-max <n>`)._ (number)
                - _The resolve value query used to get definitions of an identifier_ (object)
                    - **type** [required] _The type of the query._ (string)
                        Only allows: 'origin'
                    - **criterion** [required] _The slicing criteria to use_ (string)
                - _The linter query lints for the given set of rules and returns the result._ (object)
                    - **type** [required] _The type of the query._ (string)
                        Only allows: 'linter'
                    - **format** [optional] _Print the findings in a machine-readable format instead of the human-readable summary._ (string)
                        Only allows: 'text', 'sarif', 'github'
                    - **rules** _The rules to lint for. If unset, all rules will be included._ (array)
                    Valid item types:
                        - (string)
                            Only allows: 'deprecated-functions', 'file-path-validity', 'seeded-randomness', 'absolute-file-paths', 'unused-definitions', 'naming-convention', 'network-functions', 'dataframe-access-validation', 'dead-code', 'useless-loop', 'problematic-inputs', 'stop-call', 'roxygen-arguments', 'software-has-license', 'software-has-tests', 'no-leaked-credentials', 'undefined-symbol', 'unused-import', 'syntactically-valid', 'unclosed-connection', 'overwritten-file', 'unescaped-arguments', 'namespace-access', 'class-string-comparison', 'description-metadata', 'documentation-mismatch', 'non-ascii-code', 'true-false-abbreviation', 'bogus-return', 'package-hooks', 'global-environment-modification', 'namespace-tampering', 's3-method-consistency', 'foreign-function-calls', 'dependency-declaration', 'call-arguments', 'package-structure', 'compiled-code', 'package-metafiles', 'rd-files', 'package-data', 'package-runtime', 'secret-exfiltration', 'process-state-in-session', 'code-clones', 'call-contracts', 'interactive-functions', 'autoload-files', 'notebook-cell-order', 'project-entry-point'
                        - (object)
                            - **name** [required] (string)
                                Only allows: 'deprecated-functions', 'file-path-validity', 'seeded-randomness', 'absolute-file-paths', 'unused-definitions', 'naming-convention', 'network-functions', 'dataframe-access-validation', 'dead-code', 'useless-loop', 'problematic-inputs', 'stop-call', 'roxygen-arguments', 'software-has-license', 'software-has-tests', 'no-leaked-credentials', 'undefined-symbol', 'unused-import', 'syntactically-valid', 'unclosed-connection', 'overwritten-file', 'unescaped-arguments', 'namespace-access', 'class-string-comparison', 'description-metadata', 'documentation-mismatch', 'non-ascii-code', 'true-false-abbreviation', 'bogus-return', 'package-hooks', 'global-environment-modification', 'namespace-tampering', 's3-method-consistency', 'foreign-function-calls', 'dependency-declaration', 'call-arguments', 'package-structure', 'compiled-code', 'package-metafiles', 'rd-files', 'package-data', 'package-runtime', 'secret-exfiltration', 'process-state-in-session', 'code-clones', 'call-contracts', 'interactive-functions', 'autoload-files', 'notebook-cell-order', 'project-entry-point'
                            - **config** (object)
                    - **tags** [optional] _Lint for every rule carrying one of these tags, e.g. cmd-check for the R CMD check rules._ (array)
                    Valid item types:
                        - (string)
                            Only allows: 'bug', 'deprecated', 'documentation', 'experimental', 'performance', 'robustness', 'rver3', 'rver4', 'readability', 'reproducibility', 'security', 'shiny', 'smell', 'style', 'usability', 'cmd-check', 'quickfix'
                - _Dice query: selects only paths from the given start nodes that reach the given end nodes._ (object)
                    - **type** [required] _The type of the query._ (string)
                        Only allows: 'dice'
                    - **from** [required] _Slicing criteria for the start of the dice (forward slice seeds)._ (array)
                    Valid item types:
                        - (string)
                    - **to** [required] _Slicing criteria for the end of the dice (backward slice seeds)._ (array)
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
                    - **includeCallees** [optional] _If set (and slicing backward), continue the slice past a function-definition boundary, also including the definition's binding and call sites._ (boolean)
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
                - _Reports which packages export a function name, its signature/details in each, and whether flowR itself carries a built-in definition for it._ (object)
                    - **type** [required] _The type of the query._ (string)
                        Only allows: 'function-info'
                    - **name** [required] _The bare function/symbol name to look up._ (string)
                    - **packages** [optional] _Restrict the package list to these names; every exporting package is considered when omitted._ (array)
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
                - _The alias query returns all aliases of the identifiers given as slicing criteria or node ids._ (object)
                    - **type** [required] _The type of the query._ (string)
                        Only allows: 'aliases'
                    - **criteria** [optional] _The slicing criteria of the nodes we want to find the alias for._ (array)
                    Valid item types:
                        - (string)
                    - **id** [optional] _The NodeId of the nodes we want to find the alias for._ (array)
                    Valid item types:
                        - (number)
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

<details>
<summary style="color:gray">Message schema (<code>response-query</code>)</summary>

For the definition of the hello message, please see it's implementation at [`./src/cli/repl/server/messages/message-query.ts`](https://github.com/flowr-analysis/flowr/tree/main/src/cli/repl/server/messages/message-query.ts).

- _The response to a query request._ (object)
    - **type** [required] (string)
        Only allows: 'response-query'
    - **id** [optional] _The id of the message, will be the same for the request._ (string)
    - **results** [required] _The results of the query._ (object)

</details>

<hr>

</details>
	</li>

</ul>

### 📡 Ways of Connecting

If you are interested in clients that communicate with _flowR_, please check out the [R adapter](https://github.com/flowr-analysis/flowr-r-adapter)
as well as the [Visual Studio Code extension](https://github.com/flowr-analysis/vscode-flowr).

<ol>

<li>
<a id="using-netcat-without-websocket"></a>Using Netcat

<details>

<summary>Without Websocket</summary>

Suppose, you want to launch the server using a docker container. Then, start the server by (forwarding the internal default port):

```shell
docker run -p1042:1042 -it --rm eagleoutice/flowr --server
```

Now, using a tool like [_netcat_](https://linux.die.net/man/1/nc) to connect:

```shell
nc 127.0.0.1 1042
```

Within the started session, type the following message (as a single line) and press enter to see the response:

```json
{"type":"request-file-analysis","content":"x <- 1","id":"1"}
```

</details>
</li>

<li> Using Python
<details>
<summary>Without Websocket</summary>

In Python, a similar process would look like this. After starting the server as with using [netcat](#using-netcat-without-websocket), you can use the following script to connect:

```python

import socket

with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
    s.connect(('127.0.0.1', 1042))
    print(s.recv(4096))  # for the hello message

    s.send(b'{"type":"request-file-analysis","content":"x <- 1","id":"1"}\n')

    print(s.recv(65536))  # for the response (please use a more sophisticated mechanism)
```

</details>
</li>

</ol>
