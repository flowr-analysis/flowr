_<span title="an overview of flowR's interface">Generated</span> from '[wiki-interface.ts](https://github.com/flowr-analysis/flowr/tree/main/src/documentation/wiki-interface.ts "src/documentation/wiki-interface.ts")' on 2026-12-23, 10:19:05 UTC (v2.17.23, R v4.6.2), do not edit directly._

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
flowR repl v2.17.23, R grammar v14 (tree-sitter engine)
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
flowR repl v2.17.23, R grammar v14 (tree-sitter engine)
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
> For example: `:df watch://analysis.R`. A path with spaces can be quoted as in a shell, as in `:df watch://"my project"/analysis.R`.

```shell
$ docker run -it --rm eagleoutice/flowr # or npm run flowr 
flowR repl v2.17.23, R grammar v14 (tree-sitter engine)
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
flowR repl v2.17.23, R grammar v14 (tree-sitter engine)
R> :query @absint df-shape "x <- data.frame(a = 1:10, b = 1:10)\ny <- x$a"
```

<details open>
<summary style='color:gray'>Output</summary>

```text
Query: absint (5 ms)
   ╰ $12: (colnames: [{"a", "b"}, {}], cols: [2, 2], rows: [10, 10])
   ╰ $0: (colnames: [{"a", "b"}, {}], cols: [2, 2], rows: [10, 10])
```

Retrieve the shapes of all data frames in the given code.

</details>

To run the linter on a file, you can use (in this example, we just issue the `dead-code` linter on a small piece of code):

```shell
$ docker run -it --rm eagleoutice/flowr # or npm run flowr 
flowR repl v2.17.23, R grammar v14 (tree-sitter engine)
R> :query @linter rules:dead-code "if(FALSE) x <- 2"
```

<details open>
<summary style='color:gray'>Output</summary>

```text
Query: linter (9 ms)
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
(`defaultPlugins.*.1`, `repl.plugins.*.1`, `server.regexTimeout`, `engines.*.wasmPath`, `engines.*.treeSitterWasmPath`, `engines.*.rPath`, `solver.sigdb.additionalPaths`, `solver.sigdb.downloadRepo`, `solver.sigdb.autoSync`, `solver.sigdb.installedLibrary.paths`, `solver.sigdb.onDemand.enabled`, `solver.sigdb.onDemand.repositories`, `solver.sigdb.onDemand.cranMirror`, `solver.sigdb.onDemand.bioconductorMirror`, `solver.sigdb.onDemand.cacheDir`, `solver.instrument.dataflowExtractors`),
unless you pass <span title="Description (Command Line Argument): Keep the security-sensitive options (e.g., the R executable) of the flowr.json found in the working directory or a parent. Only use this for projects you trust.">`--trust-config`</span>.
To analyze code you do not trust, use the secure mode (<span title="Description (Command Line Argument): Run in secure mode for analyzing untrusted code: flowR does not start R (or any other process), does not access the network, does not search for project configs, and ignores security-sensitive options in every config. Cannot be disabled once enabled. Can also be enabled with the environment variable {italic FLOWR_SECURE_MODE=1}.">`--secure`</span>, see the [security policy](https://github.com/flowr-analysis/flowr/blob/main/.github/SECURITY.md)).
To inspect the current configuration, you can run flowr with the <span title="Description (Command Line Argument): Run with verbose logging (will be passed to the corresponding script)">`--verbose`</span> flag, or use the `config` [Query](https://github.com/flowr-analysis/flowr/wiki/Query-API).
Within the REPL this works by running the following:

```shell
:query @config
```

To work with the <a href="https://github.com/flowr-analysis/flowr/tree/main/src/config.ts#L166"><code>FlowrConfig</code></a> you can use the provided helper objects alongside its methods like
<a href="https://github.com/flowr-analysis/flowr/tree/main/src/config.ts#L1069"><code><span title="Creates a new flowr config that has the updated values.">FlowrConfig::<b>amend</b></span></code></a>.
The schema below documents every option; the ones you most likely want are:

- <a href="https://github.com/flowr-analysis/flowr/wiki/Interface#configuring-flowr" title="Configuration Option (boolean): Whether source calls should be ignored, causing {@link processSourceCall}'s behavior to be skipped.">ignoreSourceCalls</a>: ignore source calls when analyzing the code, i.e., ignore the inclusion of other files.
- <a href="https://github.com/flowr-analysis/flowr/wiki/Interface#configuring-flowr" title="Configuration Option (boolean): Whether load calls should be ignored, causing {@link processLoadCall}'s behavior to be skipped.">ignoreLoadCalls</a>: ignore load calls when analyzing the code, i.e., ignore the loading of r-data files.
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
- <a href="https://github.com/flowr-analysis/flowr/wiki/Interface#configuring-flowr" title="Configuration Option (array): The default plugins to load when creating a new instance of FlowrAnalyzer">defaultPlugins</a> and <a href="https://github.com/flowr-analysis/flowr/wiki/Interface#configuring-flowr" title="Configuration Option (array): The plugins to load in REPL mode">repl.plugins</a>: the plugins to load for a new <a href="https://github.com/flowr-analysis/flowr/tree/main/src/project/flowr-analyzer.ts#L241"><code><span title="Central class for conducting analyses with FlowR. Use the FlowrAnalyzerBuilder to create a new instance. If you want the original pattern of creating a pipeline and running all steps, you can still do this with FlowrAnalyzer#runFull . To inspect the context of the analyzer, use FlowrAnalyzer#inspectContext (if you are a plugin and need to modify it, use FlowrAnalyzer#context instead).">FlowrAnalyzer</span></code></a> and in the REPL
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
        - **quickStats** [optional] _Whether to show quick stats in the REPL after each evaluation, with `fancyOut` including how much each phase contributed._ (boolean)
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
        - **fancyOut** [optional] _Whether a status line tells what the analysis is currently busy with, e.g. the file and line the dataflow analysis is at (automatically disabled on non-interactive terminals)._ (boolean)
        - **respectProtocols** [optional] _Whether `file://`, `watch://`, and URLs (or what looks like a path) in a repl input name what to load (default), everything is taken as code otherwise._ (boolean)
        - **query** [optional] _How `:query` presents results._ (object)
            - **limits** [optional] _Limits how much of the result of a query is listed._ (object)
                - **bullets** [optional] _How many top-level bullets to list (default 20), 0 lists all._ (number)
                - **subbullets** [optional] _How many bullets to list below another one (default 10), 0 lists all._ (number)
    - **server** [optional] _Configuration options for the server._ (object)
        - **regexTimeout** [optional] _For how many milliseconds matching the regular expressions of requests may block the server at once (default 1000), 0 does not limit them. The same holds for everything else in the process of the server, but nothing outside of it._ (number)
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
        - **disabledRules** _Linting rule names excluded from the default rule set (a rule requested explicitly via a linter query still runs). They add to what the kind of project disables, an empty list replaces that. Usually set per project kind via specializeConfig._ (array)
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

Nowadays, instances of the <a href="https://github.com/flowr-analysis/flowr/tree/main/src/project/flowr-analyzer.ts#L241"><code><span title="Central class for conducting analyses with FlowR. Use the FlowrAnalyzerBuilder to create a new instance. If you want the original pattern of creating a pipeline and running all steps, you can still do this with FlowrAnalyzer#runFull . To inspect the context of the analyzer, use FlowrAnalyzer#inspectContext (if you are a plugin and need to modify it, use FlowrAnalyzer#context instead).">FlowrAnalyzer</span></code></a> should be used as central frontend to get analysis results from _flowR_.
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

For more information, please have a look at the [Analyzer](https://github.com/flowr-analysis/flowr/wiki/Analyzer) wiki page, which explains how to construct and use the <a href="https://github.com/flowr-analysis/flowr/tree/main/src/project/flowr-analyzer.ts#L241"><code><span title="Central class for conducting analyses with FlowR. Use the FlowrAnalyzerBuilder to create a new instance. If you want the original pattern of creating a pipeline and running all steps, you can still do this with FlowrAnalyzer#runFull . To inspect the context of the analyzer, use FlowrAnalyzer#inspectContext (if you are a plugin and need to modify it, use FlowrAnalyzer#context instead).">FlowrAnalyzer</span></code></a> in more detail.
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
Please have a look at [flowR's Engines](https://github.com/flowr-analysis/flowr/wiki/Engines) for more information on alternatives (for example, the <a href="https://github.com/flowr-analysis/flowr/tree/main/src/r-bridge/lang-4.x/tree-sitter/tree-sitter-executor.ts#L27"><code><span title="Synchronous and (way) faster alternative to the RShell using tree-sitter.">TreeSitterExecutor</span></code></a>).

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
However, matching the regular expressions of a request is limited in time, so a request fails if they take too long (see `server.regexTimeout` in the configuration, `0` disables this).

Every message has to be given in a single line (i.e., without a newline in-between) and end with a newline character (which is optional for a message of a WebSocket). Nevertheless, we will pretty-print example given in the following segments for the ease of reading.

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
    "flowr": "2.17.23",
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
{"type":"hello","clientName":"client-0","versions":{"flowr":"2.17.23","r":"4.6.2","engine":"r-shell"}}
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
{"type":"response-file-analysis","format":"json","id":"1","results":{"parse":{"files":[{"parsed":"[1,1,1,6,7,0,\"expr\",false,\"x <- 1\"],[1,1,1,1,1,3,\"SYMBOL\",true,\"x\"],[1,1,1,1,3,7,\"expr\",false,\"x\"],[1,3,1,4,2,7,\"LEFT_ASSIGN\",true,\"<-\"],[1,6,1,6,4,5,\"NUM_CONST\",true,\"1\"],[1,6,1,6,5,7,\"expr\",false,\"1\"],[2,1,2,5,16,0,\"expr\",false,\"x + 1\"],[2,1,2,1,10,12,\"SYMBOL\",true,\"x\"],[2,1,2,1,12,16,\"expr\",false,\"x\"],[2,3,2,3,11,16,\"'+'\",true,\"+\"],[2,5,2,5,13,14,\"NUM_CONST\",true,\"1\"],[2,5,2,5,14,16,\"expr\",false,\"1\"]","filePath":"/tmp/tmp-1848628-02JSCqyDXUGH-.R"}],".meta":{}},"normalize":{"ast":{"type":"RProject","files":[{"root":{"type":"RExpressionList","children":[{"type":"RBinaryOp","location":[1,3,1,4],"lhs":{"type":"RSymbol","location":[1,1,1,1],"content":"x","lexeme":"x","info":{"fullRange":[1,1,1,1],"adToks":[],"id":0,"parent":2,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-1848628-02JSCqyDXUGH-.R"}},"rhs":{"location":[1,6,1,6],"lexeme":"1","info":{"fullRange":[1,6,1,6],"adToks":[],"id":1,"parent":2,"role":"bin-r","index":1,"nest":0,"file":"/tmp/tmp-1848628-02JSCqyDXUGH-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,1,1,6],"adToks":[],"id":2,"parent":6,"nest":0,"file":"/tmp/tmp-1848628-02JSCqyDXUGH-.R","index":0,"role":"el-c"}},{"type":"RBinaryOp","location":[2,3,2,3],"lhs":{"type":"RSymbol","location":[2,1,2,1],"content":"x","lexeme":"x","info":{"fullRange":[2,1,2,1],"adToks":[],"id":3,"parent":5,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-1848628-02JSCqyDXUGH-.R"}},"rhs":{"location":[2,5,2,5],"lexeme":"1","info":{"fullRange":[2,5,2,5],"adToks":[],"id":4,"parent":5,"role":"bin-r","index":1,"nest":0,"file":"/tmp/tmp-1848628-02JSCqyDXUGH-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"operator":"+","lexeme":"+","info":{"fullRange":[2,1,2,5],"adToks":[],"id":5,"parent":6,"nest":0,"file":"/tmp/tmp-1848628-02JSCqyDXUGH-.R","index":1,"role":"el-c"}}],"info":{"adToks":[],"id":6,"nest":0,"file":"/tmp/tmp-1848628-02JSCqyDXUGH-.R","role":"root","index":0}},"filePath":"/tmp/tmp-1848628-02JSCqyDXUGH-.R"}],"info":{"id":7}},".meta":{}},"dataflow":{"unknownReferences":[],"in":[{"nodeId":2,"name":"<-","type":2},{"nodeId":5,"name":"+","type":2}],"out":[{"nodeId":0,"name":"x","type":4,"definedAt":2,"value":[1]}],"environment":{"level":0,"current":{"id":1613,"parent":"<BuiltInEnvironment>","memory":[["x",[{"nodeId":0,"name":"x","type":4,"definedAt":2,"value":[1]}]],["#sink:output",[{"nodeId":5,"name":"#sink:output","type":4,"definedAt":5,"cds":[]}]]],"globalEnv":true}},"graph":{"rootVertices":[1,0,2,3,4,5],"vertexInformation":[[1,{"tag":"value","id":1}],[0,{"tag":"vdef","id":0,"source":[1]}],[2,{"tag":"fcall","id":2,"name":"<-","onlyBuiltin":true,"args":[{"nodeId":0,"type":32},{"nodeId":1,"type":32}],"origin":["builtin:assign"]}],[3,{"tag":"use","id":3}],[4,{"tag":"value","id":4}],[5,{"tag":"fcall","id":5,"name":"+","onlyBuiltin":true,"args":[{"nodeId":3,"type":32},{"nodeId":4,"type":32}],"origin":["builtin:d"]}]],"edgeInformation":[[2,[[1,{"types":65}],[0,{"types":72}],["built-in:<-",{"types":5}],[3,{"types":4096}]]],[1,[[0,{"types":4096}]]],[0,[[2,{"types":4098}],[1,{"types":2}]]],[5,[[3,{"types":65}],[4,{"types":65}],["built-in:+",{"types":5}]]],[3,[[0,{"types":1}],[4,{"types":4096}]]],[4,[[5,{"types":4096}]]]],"_unknownSideEffects":[],"_ambientAccess":[[5,{"reads":["#options","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}]]},"entryPoint":2,"cfgEntry":1,"exitPoints":[{"type":0,"nodeId":5}],"hooks":[],".meta":{}}}}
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
{"type":"hello","clientName":"client-0","versions":{"flowr":"2.17.23","r":"4.6.2","engine":"r-shell"}}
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
{"id":"1","type":"error","fatal":false,"reason":"Error while analyzing file sample.R: GuardError: unable to parse R code (see the log for more information) for request {\"request\":\"text\",\"content\":\"x <-\"}}\n Report a Bug: https://github.com/flowr-analysis/flowr/issues/new?body=%3C!%2D%2D%20Please%20describe%20your%20issue%20in%20more%20detail%20below!%20%2D%2D%3E%0A%0A%0A%3C!%2D%2D%20Automatically%20generated%20issue%20metadata%2C%20please%20do%20not%20edit%20or%20delete%20content%20below%20this%20line%20%2D%2D%3E%0A%2D%2D%2D%0A%0AflowR%20version%3A%202.17.23%0Anode%20version%3A%20v26.13.1%0Anode%20arch%3A%20x64%0Anode%20platform%3A%20linux%0Amessage%3A%20%60unable%20to%20parse%20R%20code%20%28see%20the%20log%20for%20more%20information%29%20for%20request%20%7B%22request%22%3A%22text%22%2C%22content%22%3A%22x%20%3C%2D%22%7D%7D%60%0Astack%20trace%3A%0A%60%60%60%0A%20%20%20%20at%20guard%20%28%3C%3E%2Fsrc%2Futil%2Fassert.ts%3A125%3A9%29%0A%20%20%20%20at%20guardRetrievedOutput%20%28%3C%3E%2Fsrc%2Fr%2Dbridge%2Fretriever.ts%3A137%3A7%29%0A%20%20%20%20at%20%2Fhome%2Fostwind%2Fgit%2Fphd%2Fflowr%2Dfield%2Fflowr%2Fsrc%2Fr%2Dbridge%2Fretriever.ts%3A106%3A4%0A%20%20%20%20at%20processTicksAndRejections%20%28node%3Ainternal%2Fprocess%2Ftask_queues%3A104%3A5%29%0A%20%20%20%20at%20async%20Object.parseRequests%20%5Bas%20processor%5D%20%28%3C%3E%2Fsrc%2Fr%2Dbridge%2Fparser.ts%3A112%3A19%29%0A%20%20%20%20at%20async%20PipelineExecutor.nextStep%20%28%3C%3E%2Fsrc%2Fcore%2Fpipeline%2Dexecutor.ts%3A189%3A25%29%0A%20%20%20%20at%20async%20FlowrAnalyzerCache.stepTapeUntil%20%28%3C%3E%2Fsrc%2Fproject%2Fcache%2Fflowr%2Danalyzer%2Dcache.ts%3A133%3A4%29%0A%60%60%60%0A%0A%2D%2D%2D%0A%09"}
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
{"type":"hello","clientName":"client-0","versions":{"flowr":"2.17.23","r":"4.6.2","engine":"r-shell"}}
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
[visualization with mermaid](https://mermaid.live/view#base64:eyJjb2RlIjoiZmxvd2NoYXJ0IFREXG4gICAgbjAoW1wiYFJTeW1ib2wgKDApXG4qKnVua25vd24qKmBcIl0pXG4gICAgbjEoW1wiYFJOdW1iZXIgKDEpXG4qKjAqKmBcIl0pXG4gICAgbjIoW1wiYFJCaW5hcnlPcCAoMilcbioqdW5rbm93biAjNjI7IDAqKmBcIl0pXG4gICAgbjYoW1wiYFJOdW1iZXIgKDYpXG4qKjIqKmBcIl0pXG4gICAgbjUoW1wiYFJTeW1ib2wgKDUpXG4qKngqKmBcIl0pXG4gICAgbjdbXCJgUkJpbmFyeU9wICg3KVxuKip4ICM2MDsjNDU7IDIqKmBcIl1cbiAgICBuOChbXCJgUkV4cHJlc3Npb25MaXN0ICg4KWBcIl0pXG4gICAgbjEyKFtcImBSTnVtYmVyICgxMilcbioqNSoqYFwiXSlcbiAgICBuMTEoW1wiYFJTeW1ib2wgKDExKVxuKip4KipgXCJdKVxuICAgIG4xM1tcImBSQmluYXJ5T3AgKDEzKVxuKip4ICM2MDsjNDU7IDUqKmBcIl1cbiAgICBuMTQoW1wiYFJFeHByZXNzaW9uTGlzdCAoMTQpYFwiXSlcbiAgICBuMTVbXCJgUklmVGhlbkVsc2UgKDE1KVxuKippZih1bmtub3duICM2MjsgMCkgIzEyMzsgeCAjNjA7IzQ1OyAyICMxMjU7IGVsc2UgIzEyMzsgeCAjNjA7IzQ1OyA1ICMxMjU7KipgXCJdXG4gICAgbjE2KFtcImBSU3ltYm9sICgxNilcbioqaSoqYFwiXSlcbiAgICBuMTcoW1wiYFJOdW1iZXIgKDE3KVxuKioxKipgXCJdKVxuICAgIG4xOChbXCJgUlN5bWJvbCAoMTgpXG4qKngqKmBcIl0pXG4gICAgbjE5KFtcImBSQmluYXJ5T3AgKDE5KVxuKioxIzU4O3gqKmBcIl0pXG4gICAgbjIzKFtcImBSU3ltYm9sICgyMylcbioqeCoqYFwiXSlcbiAgICBuMjVbXCJgUkZ1bmN0aW9uQ2FsbCAoMjUpXG4qKnByaW50KHgpKipgXCJdXG4gICAgbjI3KFtcImBSU3ltYm9sICgyNylcbioqaSoqYFwiXSlcbiAgICBuMjlbXCJgUkZ1bmN0aW9uQ2FsbCAoMjkpXG4qKnByaW50KGkpKipgXCJdXG4gICAgbjMwKFtcImBSRXhwcmVzc2lvbkxpc3QgKDMwKWBcIl0pXG4gICAgbjMxW1wiYFJGb3JMb29wICgzMSlcbioqZm9yKGkgaW4gMSM1ODt4KSAjMTIzOyBwcmludCh4KTsgcHJpbnQoaSkgIzEyNTsqKmBcIl1cbiAgICBuMiAtLi0+fFwiYnJhbmNoIG9uIHVua25vd24gIzYyOyAwICgyKSBpZiBUXCJ8IG42XG4gICAgbjIgLS4tPnxcImJyYW5jaCBvbiB1bmtub3duICM2MjsgMCAoMikgaWYgRlwifCBuMTJcbiAgICBuMCAtLT58XCJmbG93cyB0b1wifCBuMVxuICAgIG4xIC0tPnxcImZsb3dzIHRvXCJ8IG4yXG4gICAgbjcgLS0+fFwiZmxvd3MgdG9cInwgbjhcbiAgICBuNiAtLT58XCJmbG93cyB0b1wifCBuNVxuICAgIG41IC0tPnxcImZsb3dzIHRvXCJ8IG43XG4gICAgbjggLS0+fFwiZmxvd3MgdG9cInwgbjE1XG4gICAgbjE1IC0tPnxcImZsb3dzIHRvXCJ8IG4xN1xuICAgIG4xMyAtLT58XCJmbG93cyB0b1wifCBuMTRcbiAgICBuMTIgLS0+fFwiZmxvd3MgdG9cInwgbjExXG4gICAgbjExIC0tPnxcImZsb3dzIHRvXCJ8IG4xM1xuICAgIG4xNCAtLT58XCJmbG93cyB0b1wifCBuMTVcbiAgICBuMTkgLS0+fFwiZmxvd3MgdG9cInwgbjE2XG4gICAgbjE4IC0tPnxcImZsb3dzIHRvXCJ8IG4xOVxuICAgIG4xNyAtLT58XCJmbG93cyB0b1wifCBuMThcbiAgICBuMjUgLS0+fFwiZmxvd3MgdG9cInwgbjI3XG4gICAgbjIzIC0tPnxcImZsb3dzIHRvXCJ8IG4yNVxuICAgIG4yOSAtLT58XCJmbG93cyB0b1wifCBuMzBcbiAgICBuMjcgLS0+fFwiZmxvd3MgdG9cInwgbjI5XG4gICAgbjMwIC0tPnxcImZsb3dzIHRvXCJ8IG4xNlxuICAgIG4xNiAtLi0+fFwiYnJhbmNoIG9uIGkgKDE2KSBpZiBGXCJ8IG4zMVxuICAgIG4xNiAtLi0+fFwiYnJhbmNoIG9uIGkgKDE2KSBpZiBUXCJ8IG4yM1xuICAgIHN0eWxlIG4wIHN0cm9rZTpjeWFuLHN0cm9rZS13aWR0aDo2LjVweDsgICAgc3R5bGUgbjMxIHN0cm9rZTpncmVlbixzdHJva2Utd2lkdGg6Ni41cHg7IiwibWVybWFpZCI6IntcImF1dG9TeW5jXCI6dHJ1ZX0ifQ==).
			
_As the code is pretty long, we inhibit pretty printing and syntax highlighting (JSON, hiding built-in):_

```text
{"type":"response-file-analysis","format":"json","id":"1","cfg":{"graph":{"roots":[0,1,2,6,5,7,8,12,11,13,14,15,16,17,18,19,23,25,27,29,30,31],"vtxInfos":[[0,[2,0]],[1,[2,1]],[2,[2,2]],[6,[2,6]],[5,[2,5]],[7,[1,7]],[8,[2,8]],[12,[2,12]],[11,[2,11]],[13,[1,13]],[14,[2,14]],[15,[1,15]],[16,[2,16]],[17,[2,17]],[18,[2,18]],[19,[2,19]],[23,[2,23]],[25,[1,25]],[27,[2,27]],[29,[1,29]],[30,[2,30]],[31,[1,31]]],"bbChildren":[],"edgeInfos":[[2,[[6,{"id":15,"when":true}],[12,{"id":15,"when":false}]]],[0,[[1,0]]],[1,[[2,0]]],[7,[[8,0]]],[6,[[5,0]]],[5,[[7,0]]],[8,[[15,0]]],[15,[[17,0]]],[13,[[14,0]]],[12,[[11,0]]],[11,[[13,0]]],[14,[[15,0]]],[19,[[16,0]]],[18,[[19,0]]],[17,[[18,0]]],[25,[[27,0]]],[23,[[25,0]]],[29,[[30,0]]],[27,[[29,0]]],[30,[[16,0]]],[16,[[31,{"id":31,"when":false}],[23,{"id":31,"when":true}]]]],"mayHaveBasicBlocks":false},"entryPoints":[0],"exitPoints":[31],"returns":[],"breaks":[],"nexts":[]},"results":{"parse":{"files":[{"parsed":"[1,1,1,42,38,0,\"expr\",false,\"if(unknown > 0) { x <- 2 } else { x <- 5 }\"],[1,1,1,2,1,38,\"IF\",true,\"if\"],[1,3,1,3,2,38,\"'('\",true,\"(\"],[1,4,1,14,9,38,\"expr\",false,\"unknown > 0\"],[1,4,1,10,3,5,\"SYMBOL\",true,\"unknown\"],[1,4,1,10,5,9,\"expr\",false,\"unknown\"],[1,12,1,12,4,9,\"GT\",true,\">\"],[1,14,1,14,6,7,\"NUM_CONST\",true,\"0\"],[1,14,1,14,7,9,\"expr\",false,\"0\"],[1,15,1,15,8,38,\"')'\",true,\")\"],[1,17,1,26,22,38,\"expr\",false,\"{ x <- 2 }\"],[1,17,1,17,12,22,\"'{'\",true,\"{\"],[1,19,1,24,19,22,\"expr\",false,\"x <- 2\"],[1,19,1,19,13,15,\"SYMBOL\",true,\"x\"],[1,19,1,19,15,19,\"expr\",false,\"x\"],[1,21,1,22,14,19,\"LEFT_ASSIGN\",true,\"<-\"],[1,24,1,24,16,17,\"NUM_CONST\",true,\"2\"],[1,24,1,24,17,19,\"expr\",false,\"2\"],[1,26,1,26,18,22,\"'}'\",true,\"}\"],[1,28,1,31,23,38,\"ELSE\",true,\"else\"],[1,33,1,42,35,38,\"expr\",false,\"{ x <- 5 }\"],[1,33,1,33,25,35,\"'{'\",true,\"{\"],[1,35,1,40,32,35,\"expr\",false,\"x <- 5\"],[1,35,1,35,26,28,\"SYMBOL\",true,\"x\"],[1,35,1,35,28,32,\"expr\",false,\"x\"],[1,37,1,38,27,32,\"LEFT_ASSIGN\",true,\"<-\"],[1,40,1,40,29,30,\"NUM_CONST\",true,\"5\"],[1,40,1,40,30,32,\"expr\",false,\"5\"],[1,42,1,42,31,35,\"'}'\",true,\"}\"],[2,1,2,36,84,0,\"expr\",false,\"for(i in 1:x) { print(x); print(i) }\"],[2,1,2,3,41,84,\"FOR\",true,\"for\"],[2,4,2,13,53,84,\"forcond\",false,\"(i in 1:x)\"],[2,4,2,4,42,53,\"'('\",true,\"(\"],[2,5,2,5,43,53,\"SYMBOL\",true,\"i\"],[2,7,2,8,44,53,\"IN\",true,\"in\"],[2,10,2,12,51,53,\"expr\",false,\"1:x\"],[2,10,2,10,45,46,\"NUM_CONST\",true,\"1\"],[2,10,2,10,46,51,\"expr\",false,\"1\"],[2,11,2,11,47,51,\"':'\",true,\":\"],[2,12,2,12,48,50,\"SYMBOL\",true,\"x\"],[2,12,2,12,50,51,\"expr\",false,\"x\"],[2,13,2,13,49,53,\"')'\",true,\")\"],[2,15,2,36,81,84,\"expr\",false,\"{ print(x); print(i) }\"],[2,15,2,15,54,81,\"'{'\",true,\"{\"],[2,17,2,24,64,81,\"expr\",false,\"print(x)\"],[2,17,2,21,55,57,\"SYMBOL_FUNCTION_CALL\",true,\"print\"],[2,17,2,21,57,64,\"expr\",false,\"print\"],[2,22,2,22,56,64,\"'('\",true,\"(\"],[2,23,2,23,58,60,\"SYMBOL\",true,\"x\"],[2,23,2,23,60,64,\"expr\",false,\"x\"],[2,24,2,24,59,64,\"')'\",true,\")\"],[2,25,2,25,65,81,\"';'\",true,\";\"],[2,27,2,34,77,81,\"expr\",false,\"print(i)\"],[2,27,2,31,68,70,\"SYMBOL_FUNCTION_CALL\",true,\"print\"],[2,27,2,31,70,77,\"expr\",false,\"print\"],[2,32,2,32,69,77,\"'('\",true,\"(\"],[2,33,2,33,71,73,\"SYMBOL\",true,\"i\"],[2,33,2,33,73,77,\"expr\",false,\"i\"],[2,34,2,34,72,77,\"')'\",true,\")\"],[2,36,2,36,78,81,\"'}'\",true,\"}\"]","filePath":"/tmp/tmp-1848628-g6txM0lkXF4f-.R"}],".meta":{}},"normalize":{"ast":{"type":"RProject","files":[{"root":{"type":"RExpressionList","children":[{"type":"RIfThenElse","condition":{"type":"RBinaryOp","location":[1,12,1,12],"lhs":{"type":"RSymbol","location":[1,4,1,10],"content":"unknown","lexeme":"unknown","info":{"fullRange":[1,4,1,10],"adToks":[],"id":0,"parent":2,"role":"bin-l","index":0,"nest":1,"file":"/tmp/tmp-1848628-g6txM0lkXF4f-.R"}},"rhs":{"location":[1,14,1,14],"lexeme":"0","info":{"fullRange":[1,14,1,14],"adToks":[],"id":1,"parent":2,"role":"bin-r","index":1,"nest":1,"file":"/tmp/tmp-1848628-g6txM0lkXF4f-.R"},"type":"RNumber","content":{"num":0,"complexNumber":false,"markedAsInt":false}},"operator":">","lexeme":">","info":{"fullRange":[1,4,1,14],"adToks":[],"id":2,"parent":15,"nest":1,"file":"/tmp/tmp-1848628-g6txM0lkXF4f-.R","role":"if-c"}},"then":{"type":"RExpressionList","children":[{"type":"RBinaryOp","location":[1,21,1,22],"lhs":{"type":"RSymbol","location":[1,19,1,19],"content":"x","lexeme":"x","info":{"fullRange":[1,19,1,19],"adToks":[],"id":5,"parent":7,"role":"bin-l","index":0,"nest":1,"file":"/tmp/tmp-1848628-g6txM0lkXF4f-.R"}},"rhs":{"location":[1,24,1,24],"lexeme":"2","info":{"fullRange":[1,24,1,24],"adToks":[],"id":6,"parent":7,"role":"bin-r","index":1,"nest":1,"file":"/tmp/tmp-1848628-g6txM0lkXF4f-.R"},"type":"RNumber","content":{"num":2,"complexNumber":false,"markedAsInt":false}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,19,1,24],"adToks":[],"id":7,"parent":8,"nest":1,"file":"/tmp/tmp-1848628-g6txM0lkXF4f-.R","index":0,"role":"el-c"}}],"grouping":[{"type":"RSymbol","location":[1,17,1,17],"content":"{","lexeme":"{","info":{"fullRange":[1,17,1,26],"adToks":[],"id":3,"parent":8,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-1848628-g6txM0lkXF4f-.R"}},{"type":"RSymbol","location":[1,26,1,26],"content":"}","lexeme":"}","info":{"fullRange":[1,17,1,26],"adToks":[],"id":4,"parent":8,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-1848628-g6txM0lkXF4f-.R"}}],"info":{"adToks":[],"id":8,"parent":15,"nest":1,"file":"/tmp/tmp-1848628-g6txM0lkXF4f-.R","index":1,"role":"if-then"}},"location":[1,1,1,2],"lexeme":"if","info":{"fullRange":[1,1,1,42],"adToks":[],"id":15,"parent":32,"nest":1,"file":"/tmp/tmp-1848628-g6txM0lkXF4f-.R","index":0,"role":"el-c"},"otherwise":{"type":"RExpressionList","children":[{"type":"RBinaryOp","location":[1,37,1,38],"lhs":{"type":"RSymbol","location":[1,35,1,35],"content":"x","lexeme":"x","info":{"fullRange":[1,35,1,35],"adToks":[],"id":11,"parent":13,"role":"bin-l","index":0,"nest":1,"file":"/tmp/tmp-1848628-g6txM0lkXF4f-.R"}},"rhs":{"location":[1,40,1,40],"lexeme":"5","info":{"fullRange":[1,40,1,40],"adToks":[],"id":12,"parent":13,"role":"bin-r","index":1,"nest":1,"file":"/tmp/tmp-1848628-g6txM0lkXF4f-.R"},"type":"RNumber","content":{"num":5,"complexNumber":false,"markedAsInt":false}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,35,1,40],"adToks":[],"id":13,"parent":14,"nest":1,"file":"/tmp/tmp-1848628-g6txM0lkXF4f-.R","index":0,"role":"el-c"}}],"grouping":[{"type":"RSymbol","location":[1,33,1,33],"content":"{","lexeme":"{","info":{"fullRange":[1,33,1,42],"adToks":[],"id":9,"parent":14,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-1848628-g6txM0lkXF4f-.R"}},{"type":"RSymbol","location":[1,42,1,42],"content":"}","lexeme":"}","info":{"fullRange":[1,33,1,42],"adToks":[],"id":10,"parent":14,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-1848628-g6txM0lkXF4f-.R"}}],"info":{"adToks":[],"id":14,"parent":15,"nest":1,"file":"/tmp/tmp-1848628-g6txM0lkXF4f-.R","index":2,"role":"if-other"}}},{"type":"RForLoop","variable":{"type":"RSymbol","location":[2,5,2,5],"content":"i","lexeme":"i","info":{"adToks":[],"id":16,"parent":31,"role":"for-var","index":0,"nest":1,"file":"/tmp/tmp-1848628-g6txM0lkXF4f-.R"}},"vector":{"type":"RBinaryOp","location":[2,11,2,11],"lhs":{"location":[2,10,2,10],"lexeme":"1","info":{"fullRange":[2,10,2,10],"adToks":[],"id":17,"parent":19,"role":"bin-l","index":0,"nest":1,"file":"/tmp/tmp-1848628-g6txM0lkXF4f-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"rhs":{"type":"RSymbol","location":[2,12,2,12],"content":"x","lexeme":"x","info":{"fullRange":[2,12,2,12],"adToks":[],"id":18,"parent":19,"role":"bin-r","index":1,"nest":1,"file":"/tmp/tmp-1848628-g6txM0lkXF4f-.R"}},"operator":":","lexeme":":","info":{"fullRange":[2,10,2,12],"adToks":[],"id":19,"parent":31,"nest":1,"file":"/tmp/tmp-1848628-g6txM0lkXF4f-.R","index":1,"role":"for-vec"}},"body":{"type":"RExpressionList","children":[{"type":"RFunctionCall","named":true,"location":[2,17,2,21],"lexeme":"print","functionName":{"type":"RSymbol","location":[2,17,2,21],"content":"print","lexeme":"print","info":{"fullRange":[2,17,2,24],"adToks":[],"id":22,"parent":25,"role":"call-name","index":0,"nest":1,"file":"/tmp/tmp-1848628-g6txM0lkXF4f-.R"}},"arguments":[{"type":"RArgument","location":[2,23,2,23],"lexeme":"x","value":{"type":"RSymbol","location":[2,23,2,23],"content":"x","lexeme":"x","info":{"fullRange":[2,23,2,23],"adToks":[],"id":23,"parent":24,"role":"arg-v","index":0,"nest":1,"file":"/tmp/tmp-1848628-g6txM0lkXF4f-.R"}},"info":{"fullRange":[2,23,2,23],"adToks":[],"id":24,"parent":25,"nest":1,"file":"/tmp/tmp-1848628-g6txM0lkXF4f-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[2,17,2,24],"adToks":[],"id":25,"parent":30,"nest":1,"file":"/tmp/tmp-1848628-g6txM0lkXF4f-.R","index":0,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[2,27,2,31],"lexeme":"print","functionName":{"type":"RSymbol","location":[2,27,2,31],"content":"print","lexeme":"print","info":{"fullRange":[2,27,2,34],"adToks":[],"id":26,"parent":29,"role":"call-name","index":0,"nest":1,"file":"/tmp/tmp-1848628-g6txM0lkXF4f-.R"}},"arguments":[{"type":"RArgument","location":[2,33,2,33],"lexeme":"i","value":{"type":"RSymbol","location":[2,33,2,33],"content":"i","lexeme":"i","info":{"fullRange":[2,33,2,33],"adToks":[],"id":27,"parent":28,"role":"arg-v","index":0,"nest":1,"file":"/tmp/tmp-1848628-g6txM0lkXF4f-.R"}},"info":{"fullRange":[2,33,2,33],"adToks":[],"id":28,"parent":29,"nest":1,"file":"/tmp/tmp-1848628-g6txM0lkXF4f-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[2,27,2,34],"adToks":[],"id":29,"parent":30,"nest":1,"file":"/tmp/tmp-1848628-g6txM0lkXF4f-.R","index":1,"role":"el-c"}}],"grouping":[{"type":"RSymbol","location":[2,15,2,15],"content":"{","lexeme":"{","info":{"fullRange":[2,15,2,36],"adToks":[],"id":20,"parent":30,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-1848628-g6txM0lkXF4f-.R"}},{"type":"RSymbol","location":[2,36,2,36],"content":"}","lexeme":"}","info":{"fullRange":[2,15,2,36],"adToks":[],"id":21,"parent":30,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-1848628-g6txM0lkXF4f-.R"}}],"info":{"adToks":[],"id":30,"parent":31,"nest":1,"file":"/tmp/tmp-1848628-g6txM0lkXF4f-.R","index":2,"role":"for-b"}},"lexeme":"for","info":{"fullRange":[2,1,2,36],"adToks":[],"id":31,"parent":32,"nest":1,"file":"/tmp/tmp-1848628-g6txM0lkXF4f-.R","index":1,"role":"el-c"},"location":[2,1,2,3]}],"info":{"adToks":[],"id":32,"nest":0,"file":"/tmp/tmp-1848628-g6txM0lkXF4f-.R","role":"root","index":0}},"filePath":"/tmp/tmp-1848628-g6txM0lkXF4f-.R"}],"info":{"id":33}},".meta":{}},"dataflow":{"unknownReferences":[],"in":[{"nodeId":15,"name":"if","type":2},{"nodeId":0,"name":"unknown","type":1024},{"nodeId":2,"name":">","type":2},{"nodeId":7,"name":"<-","cds":[{"id":15,"when":true}],"type":2},{"nodeId":13,"name":"<-","cds":[{"id":15,"when":false}],"type":2},{"nodeId":8,"name":"{","cds":[{"id":15,"when":true}],"type":2},{"nodeId":14,"name":"{","cds":[{"id":15,"when":false}],"type":2},{"nodeId":31,"name":"for","type":2},{"nodeId":19,"name":":","type":2},{"nodeId":25,"name":"print","type":2},{"nodeId":29,"name":"print","type":2}],"out":[{"nodeId":5,"name":"x","type":4,"definedAt":7,"cds":[{"id":15,"when":true}],"value":[6]},{"nodeId":11,"name":"x","type":4,"definedAt":13,"cds":[{"id":15,"when":false}],"value":[12]},{"nodeId":16,"name":"i","type":1}],"environment":{"level":0,"current":{"id":1643,"parent":"<BuiltInEnvironment>","memory":[["x",[{"nodeId":5,"name":"x","type":4,"definedAt":7,"cds":[{"id":15,"when":true}],"value":[6]},{"nodeId":11,"name":"x","type":4,"definedAt":13,"cds":[{"id":15,"when":false}],"value":[12]}]],["#sink:output",[{"nodeId":15,"name":"#sink:output","type":4,"definedAt":15,"cds":[]},{"nodeId":25,"name":"#sink:output","type":4,"definedAt":25,"cds":[]},{"nodeId":29,"name":"#sink:output","type":4,"definedAt":29,"cds":[]}]],["i",[{"nodeId":16,"name":"i","type":1,"definedAt":31,"value":[19],"iterated":true}]]],"globalEnv":true}},"graph":{"rootVertices":[0,1,2,6,5,7,8,12,11,13,14,15,16,17,18,19,23,25,27,29,30,31],"vertexInformation":[[0,{"tag":"use","id":0}],[1,{"tag":"value","id":1}],[2,{"tag":"fcall","id":2,"name":">","onlyBuiltin":true,"args":[{"nodeId":0,"type":32},{"nodeId":1,"type":32}],"origin":["builtin:d"]}],[6,{"tag":"value","id":6}],[5,{"tag":"vdef","id":5,"cds":[{"id":15,"when":true}],"source":[6]}],[7,{"tag":"fcall","id":7,"name":"<-","onlyBuiltin":true,"cds":[{"id":15,"when":true}],"args":[{"nodeId":5,"type":32},{"nodeId":6,"type":32}],"origin":["builtin:assign"]}],[8,{"tag":"fcall","id":8,"name":"{","onlyBuiltin":true,"cds":[{"id":15,"when":true}],"args":[{"nodeId":7,"type":32}],"origin":["builtin:el"]}],[12,{"tag":"value","id":12}],[11,{"tag":"vdef","id":11,"cds":[{"id":15,"when":false}],"source":[12]}],[13,{"tag":"fcall","id":13,"name":"<-","onlyBuiltin":true,"cds":[{"id":15,"when":false}],"args":[{"nodeId":11,"type":32},{"nodeId":12,"type":32}],"origin":["builtin:assign"]}],[14,{"tag":"fcall","id":14,"name":"{","onlyBuiltin":true,"cds":[{"id":15,"when":false}],"args":[{"nodeId":13,"type":32}],"origin":["builtin:el"]}],[15,{"tag":"fcall","id":15,"name":"if","onlyBuiltin":true,"args":[{"nodeId":2,"type":32},{"nodeId":8,"type":32},{"nodeId":14,"type":32}],"origin":["builtin:ite"]}],[16,{"tag":"vdef","id":16,"source":[19]}],[17,{"tag":"value","id":17}],[18,{"tag":"use","id":18}],[19,{"tag":"fcall","id":19,"name":":","onlyBuiltin":true,"args":[{"nodeId":17,"type":32},{"nodeId":18,"type":32}],"origin":["builtin:d"]}],[23,{"tag":"use","id":23,"cds":[{"id":31,"when":true}]}],[25,{"tag":"fcall","id":25,"name":"print","onlyBuiltin":true,"cds":[{"id":31,"when":true}],"args":[{"nodeId":23,"type":32}],"origin":["builtin:d"]}],[27,{"tag":"use","id":27,"cds":[{"id":31,"when":true}]}],[29,{"tag":"fcall","id":29,"name":"print","onlyBuiltin":true,"cds":[{"id":31,"when":true}],"args":[{"nodeId":27,"type":32}],"origin":["builtin:d"]}],[30,{"tag":"fcall","id":30,"name":"{","onlyBuiltin":true,"cds":[{"id":31,"when":true}],"args":[{"nodeId":25,"type":32},{"nodeId":29,"type":32}],"origin":["builtin:el"]}],[31,{"tag":"fcall","id":31,"name":"for","onlyBuiltin":true,"args":[{"nodeId":16,"type":32},{"nodeId":19,"type":32},{"nodeId":30,"type":32}],"origin":["builtin:fl"]}]],"edgeInformation":[[2,[[0,{"types":65}],[1,{"types":65}],[6,{"types":8192,"cd":{"id":15,"when":true}}],[12,{"types":8192,"cd":{"id":15,"when":false}}],["built-in:>",{"types":5}]]],[0,[[1,{"types":4096}]]],[1,[[2,{"types":4096}]]],[7,[[6,{"types":65}],[5,{"types":72}],["built-in:<-",{"types":5}],[8,{"types":4096}]]],[6,[[5,{"types":4096}]]],[5,[[7,{"types":4098}],[6,{"types":2}]]],[8,[[7,{"types":72}],["built-in:{",{"types":5}],[15,{"types":4096}]]],[15,[[8,{"types":72}],[14,{"types":72}],[2,{"types":65}],["built-in:if",{"types":5}],[17,{"types":4096}]]],[13,[[12,{"types":65}],[11,{"types":72}],["built-in:<-",{"types":5}],[14,{"types":4096}]]],[12,[[11,{"types":4096}]]],[11,[[13,{"types":4098}],[12,{"types":2}]]],[14,[[13,{"types":72}],["built-in:{",{"types":5}],[15,{"types":4096}]]],[19,[[17,{"types":65}],[18,{"types":65}],[16,{"types":4096}],["built-in::",{"types":5}]]],[18,[[5,{"types":1}],[11,{"types":1}],[19,{"types":4096}]]],[17,[[18,{"types":4096}]]],[25,[[23,{"types":73}],["built-in:print",{"types":5}],[27,{"types":4096}]]],[23,[[5,{"types":1}],[11,{"types":1}],[25,{"types":4096}]]],[29,[[27,{"types":73}],["built-in:print",{"types":5}],[30,{"types":4096}]]],[27,[[16,{"types":1}],[29,{"types":4096}]]],[30,[[25,{"types":64}],[29,{"types":72}],["built-in:{",{"types":5}],[16,{"types":4096}]]],[16,[[19,{"types":2}],[31,{"types":8194,"cd":{"id":31,"when":false}}],[23,{"types":8192,"cd":{"id":31,"when":true}}]]],[31,[[16,{"types":64}],[19,{"types":65}],[30,{"types":320}],["built-in:for",{"types":5}]]]],"_unknownSideEffects":[],"_ambientAccess":[[15,{"reads":["#options","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}],[25,{"reads":["#option:digits","#option:width","#option:max.print","#option:digits.secs","#option:useFancyQuotes","#option:scipen","#option:OutDec","#option:*","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}],[29,{"reads":["#options","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}]]},"entryPoint":15,"cfgEntry":0,"exitPoints":[{"type":0,"nodeId":31}],"hooks":[],".meta":{}}}}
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
{"type":"hello","clientName":"client-0","versions":{"flowr":"2.17.23","r":"4.6.2","engine":"r-shell"}}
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
{"type":"hello","clientName":"client-0","versions":{"flowr":"2.17.23","r":"4.6.2","engine":"r-shell"}}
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
{"type":"response-file-analysis","format":"compact","id":"1","cfg":"ᯡ࡙䂼ࢀܠ墠⹰ₛ⨢灓䤦栱䀭&℡ᤨ೨‶™堥樲Wؠ㰤䠧〬檧ᅎŢ尵礻ᬅᜲ╌⋈夥峴獊嗳䧊彬⢳ʰfጡ䊐Ōlဢ䲙獑җ㘱瞠傱▊祵ᄨ咸䕍ᖳ䮦嗵㢔ᤉ㛎άᜀג䀢㰠ተ噧0䨫րٔᓺ僪ö⅞ᐭ䬱怫熆㢀⃒*呋བ༲⻱拐挗笧䉬ᙇؠᗢϧ玑ᥙℋ⹌ṧܴ眱䋴  ","results":"ᯡࠣ䄬Ԁ朥ᢠ⹰ڀ■㚑䤦檲ⲐŒ≎ĸó⻀ᬵǸ吠拀ຨ㠠禥Ꮚᐰᨀ㢦瀠‣怫₱⧠ᝪ劭᫺⨡䲂ƴŔƄ¤ȄȠ峀˙憮牲凃㮓✾㸢䉧溔㤦⫋㗈L⨠ጳ౬怪ဣࠠ吡稠䄽ຠበเβ嫹籡㉮唦㴵᱀૦ᗨˈ඲â፼仂⃎晀吮㥳䰚呕睎⽟аⱊᔁ甥⏈兕ਦᬧ䲛敔Ⲱͳ敫玱畖Դ㎿Ⲏ㔊瀍吮❔ٕ垤柺㹃㻲䒦椾†犍倅㦩嬻䛈声←厯⩔ⵖ䏁᭸崹䰸㥍憅䱩玭፿ᯄ偬ₔଠH₶\"晠ȉᘠ᛬φᥒԠąӹ㨤⛩䠠楬䀤〡㒺䲠༇⥠W፨憰2䐠̛ᑀ˞䮢ⰰሴӑ儔娠ϐǬ䠠Ꮅ⵵⡀ীߒ䈉愺\"硁䠰ȣɹ窰ዠʙ䂾䠩ⵅ‮䀪朠Ƭ绛Ⓗ䈁⁨懷疚䆰沤囤掌ئ䁚⛓ഫ申㇪㌬Ⅰ瀳═༧⇅⣪㝡Ƴత⒀໸抴⿷ࢀ䵪ࢊᡪ✩䵖㦽ၟ☪ຬᯛ瀗䗜ף₋㈂狧ⲇ抎枧Ί撎ࢺ㓀༟┣むᡅ∮㚛⨷ͱ̱ध‭㒾瀺娴䉀㘼͠㷩Ťဲᦀ㈰⪺ᤩ㧺卸䄐␸Һ氣ᬡ⓶䡒♷ے๫䤒繨⪪४⫪祹⧊孲Ѯ罧娖䍭㤮ા䆮⏤穀ဢ䎾፲签対穞㍹科纭碞濷簞䁚䂡嫤梆ࡊڦ塄棨⠯䝁㏱ϩ瑜夡䓳ʦ景Ӓ癳䮒幠⢪ㅲ⣪㥱⣊婋᭖岦揮㠫◺淩□⽤檙␾➎䙫ΐཋ斉䐵珸ဥ楠⿤䋄ᠳᅉ␮ᓺ㭡梦⠢䥚㈶∾游窦拑ࠑ⯫棾㯡神痽⁩㭽窞`˩灎樰Á䏺ౕܹ桛䖹㍀䕹扖斱ݒ䝙浅Թ䡑㪦㠣è壦䕰ͺ㮑᛭奠໫姺䙕㨮尫爼䴬㯱⧻ᬍ姾㩎早䐮㰠珬ⷧ㠥ϸ皑僬穵ņ唩竔◝害㣕⥝售仑ΈՀᓴ◘㒠畞߭嵍Э䗛ҭ屌㙹≆暱筂䕙橛ᗱ䧴½晌瑢䖣䚵⹇䘑ₕ£ᅙ穓↲◕ᥑء炱ಅ䐹້ᡎԙဩэ絇ඁፇْ䊐䝹቎枱䝊䓙㭭攆⣐⮙૫疫倨៲თ摚烇䄻᎖ᚌ㭱ᝅ戵ៅ೫ᛱ峛搵ᣄΌዌ喰ℐཱུ于垓炁㈓⢀ⲕ↉̓Ọ⸕͓ԭ區倁⊃⵭㊇ⷭ䫇❻ᒅ㗍ෆ氞⫟櫕楑ừ䁝ṋⴅ⾹〼㜳䶚㞳嶈䩫湍ᡆ妄檷⁊䵆牪䯗㖂㒳ⶆ㑳ᝆ岓✉ɐ⪋⤊㵳᤺卢樉⪘䁲ࠥĖ煿棸፫穚煤楊㠥Ι㫶ᭆ墒呖䝹ڄ䁂Һࠪ昵⣸睢ᆍ˸ᴯ稡㉐ö㌮္璀ᇈ຦恓ἣ浄נ〔ඛ␡翄␦梠⋹װᴫ巒䧺㓆࡛ݼ䔮咖䝹劭Ńӳ㕙墠ᘦ䩵凡壣ばࣄᦴ 䑉栵⍐⣔क瑺䅣ジঁ楶ၭᩱၒᏥ㛇則␬㰫䁀 縳ຣф烹໰䢉僅㼁䣙র卨䄚ᎍ籭į吢巊Ⅰᧁ䁴偐ὦ的ీࡤīᄚ瀮䖈欢Ф員сࢪǈ簷ᕇᦂ㐧ᇺᧁ墈ـ᪇刞䭹ᘯ䉭୅峄犤ତ婚ǔ⪏এ挠〩榒༤惌䒀⇁ᩤـ䵇咖䬣侻ግၰ索㠒惠፦⚹ざ᫳穝⡂ⱚ౮欸榪㾓ཁ䚽㇖ἢ繽Ƽ㰢⌸Ʉ崡ᔙሩ洵惜⥰ᐥ䃊Ʌ怤⁬⡤崋䣴㒱䥹ᐼ座拒⸢碰狆ᰠgⲭ噌䲜ⴻ秒楘Ⴡ⥍審倵㦍ыၒ恴Ủ㒐局檡૫ऴ怢冥ᠠ䕬⨱䡼䕡➘檮䉽䃐‸ᮑ⏀椸⪠㡱ჰڲ汒恄ዠᴤ䏉㮀䡿㟪⹳ᛤٹဲ態Ḛ咘١J̗甠偰泸工Ⓢ⒩ǰ倹ª嗖䪶ጀ㮷㒴䣙ᥟ榵⨵䥠⒊囊ᩭ唠籺ʄ!㲮廋᫈㡘⻑䴬碊ᝏ穝ⷙ坷䀾庉廚嶈孰橭ᚦ㵏ⶂ擜条¢䖠ⳟ䉀ၐ灉䚪䕀䫩抵ѻⲠ峣狛桭ష傃剨姍⬒⧪㝲ú宋ࣅ⮑⿓䦎嘮㻊ቃ⣠፵瑵宪ᛐᯘ䇗㋈К䇉渍媉畓淤別氕嫈⡈璠㷍噂命ဥ㘎喠⇚䢝≛㝧㐦涊۝欕϶൴夻㓞媭ؠ⑑Β䖈䠷✵䩩斴䜠ሢ竉ᾴ偟ᘪಇ䙂ℵᠦᕙ勃Ծ䍛㰴୼咢榊⪲⠽佋ؐ屪㣅਽ശ孱ᕖ呏拢⺵绽֊廉懚䬏♖ᦓᛒ稺⥮⼅幰㬜垵绬ۓ␖╬ဆ泊ᛄ᭍ⱜ渄㍻寎婧ℷ継普燊擒᰽㏼ᵖ嫛比ᦽ⢔瑿琾匋窳涳᷽叓喛ᒆ窀੕䠬㖌叁㩄樝栯䬉嗦ႛᯟ㝕磿昶灋垄ἥૺ㗈㙇ᛒ❴璭̋㕎㮋ႏ䬍祘௸㓆ኚ檕㩏㣌⸺籺稽᳽ȼ嶊㮌㵷឴磯瞏…ሉ䧍ḭ䯸ࣷ債咔᧕㈗ὤ䋞簌噏樝ᵐ͠㈦⏼݀緯⃽䆹嬌ᗴฃ凗㑒ݼ〦ൠᙏ惠䴙䟫稔౳瑔斸㡧䣕௱⩍ㅤ⸵䤺ᷤ壃䩰毗崻䖦℈癐卻ᘎ㌹猝听癗癢匆䎊㜀ᩴᄀ伙炽淔ἳ᷿㵚嵆⟂㫇Ⅽ˲⾣䤎䬕᪕ⷴ㍕㸊窋槧㫌狽֭䒈妺ᷛ᭐世㊺亃ᰏ㗬磧佭垼⇀㬞瓠䯂ク↕ᛮ瑮⋡ഃ晹盘㽛ゑ枭埮犀⸸䓯૥ⲥż㈧⾽㒖病㭷ߟ⚂抗凾῵慜妵ῄᛒ縉䜚溋垟⓮竣匡岀ฎ᪣䐥ᔺ䀻䮛枫ㅷ䆆澊㛸ᇒΏ籞௸㱦⡠ỹ挍⤕浹淿巧岃๵族〢沀⭘獔樝帆䍜ϕ帧䷜ᝉ㯮ڎᙅ濗懺坉䑜㚴㼂䵒⬸篆㌛༫盟㗡ṕ撘楲㯓擸玉啯΍枞而囻忍䐬囲篯綘涄㏮榌犫窔䈐⴮䖝⻊怇䘓䮪瞷㌙༪慿ਲ徾哛⯦禫䍜垕睷⸂―烽嬑岕栊劎壗൷歖縖Ў伞猏熄洟嚨%⎻˻查溬盯਻仫源列ၹ緣ੁ牃৻ϫ伆匯㦹痣Ȭ勻㴻屶ṏ㖃㯻Ꮻ盉爛‧磵湢㚠梚⟵㹰烷̚׮䅁㟯᳙ૺ幧痽ਙ㇬㫰痧ਘ痭应兇ᲊ泱᫽畭㎻䡛繃㐛ᔦ⁁⫃烡㤙׭䅳畽ഛ籠幬ࣿତぞ䅨璀穸懫ᙓ卋㜙㇥㪛瞷܉ⱙᙜୋ⨛硏↮ॷ⢈濨乭ゝᐉ෣䩯獗ཻ忪漝㌟ⵛ摖ۮ睡Z囹⅙畏Ⱔ盷滘せ㰦ϵƇ䙠疉⋲盚癇⸥ቆἌ剀寸㻰⪥▰䑤ᷳ晒囀単㷢㸺ࢀ殧勶⛐疇↧ᩘ憖埿㶤䀦弎૟஧ོ红ຐ炦濧Ǒ勊ᥙ⑒企཯ⵦ扄㻠瀫ছ呅㹝੿ⴘ䱞㼚ഈ乥㙌᚛࣫㣚㟪⸮ตሒ汓䆧眸櫙硔ㆍ࢘枥牄ℰ矟㭺䷥缆矽◛ⷴٵ੸棹翢㛛䓀䠠椴ſሙ౧ߦ䆭ঠ䘻剔⚨౛ࢸ偎汹འ凥㱛ǔ㏠䏸ᣤ刑癀祤叺临ನ报㏾ᇔଈ燦⇵冽偘䛦塉䦵琈䚻㡃戕盘䭆佨ㅍ瞘哧⳼↓࢓㒥篮滣㇈絙橉ⅅ卸䭛契䨅相皥孴熆๏♅ใ⥇ఴ滄⹒戗໐䜤࿡㫏င數љ幢࿤帋᫯愯瀨俧㽯熷値塧Ŏ⦮炁ᷨ⁎䧪䢄櫉ቕ॰坤撇ᅨṘ俴桚牜Ỿྏ᷹क़凯㍄奦䡒兴䮰糄ᑓẑബ剄㥐槬亘继乀愦䲐欚湀纣૷⼤ᯰ⤷癟ӥᵆ瘽炴垙╁㆞䰿ⵇଢ଼漅啴䊇៼姳炫ລ柬焽୴涆ᇨ榵侼禥⿪爙れ罧ⵁ槮ઘ笛Ց槂䥬帚嵛焿刨尚ôᆿ琼急䅑䠠ৄ䠠/〈罢ⷜᐊᔡ勨恤㏒᮪棬žᕒጹ䓨勒㈩ᔾ瓩ኆ㉸涹๓ၾ㏊ᆾ䕩ڈ片Ữ瘩檓̮ᄥ⧬媟⊻ᦞ㲐ẝ劯᧹Ꮾ䅯㎆៹ક矂搝᳑Ѩ㑸狴ᙹ㫬橬珕Ᲊ㱌⹡૘務㆐⹥䎊槙帐⊵㷭ᥥ䞭㚊獕橥揪䆓厜᫶௬痏探᎙䁭宺㶸娩䃨㘪挱ᇖ䒩≨஠宩ᛳŨଧ◹哮䞼સ方䔑ၲஓ῾呉ㅯ琉᠙◩஼珺ộ崖瑪珄剥໫䥠卷ỹ✭⯄捯ᵑ伔䢟㌸徙ᩪᚊ掹懥番ই᱇ᯑ㛯煶૫澵冒㟕㍅暉巨㞭䋄巩榖㚞琄墙曈╣䫯ễ䠐窋縞ሱ嵊ㆀ紿ᘠ柨ᚍࠠ੡᪯斚ఒ奺㋲吡㫪㢇䍄ݍ⹓恼彮坬⧪к⒤ᗙ⊳䡵犰☶㴪⎲僰嚒⺒⚳ⳡᝎ⃋掇ゾ⓺㳌ㅶព嗜╫嶳ᤘ毱⟜㈲䋳唯埪▾挜᙮㳊娳抬⑉Ⓤ䰍䋭ӽ㸺尃ጋ䟵㟃佴櫅ᓕ㸊ᑹ竳᭱㕪܎㲾噾⭫垱罀┣⃫䀄㌀摽⅃䢽睫ᛄ㿽死㌅培⢺㽻嫇壙ℊ糃䴁⫪⢓獶拲唸㕭✼૝⑃Ⳋཱུ擌㖐㘊⌶檼㒕➻⦲䬒㠣♳究ᜓ垅㿭掿ᛉ㙝⭳ヸ㳱ᖻⱋཽ㜕曃㛋棴⌒匒㢃摶ᣝ暋㰊⦅磒㚉㏳婵⛝ᝲ㲊⍶᫜梠ʊ㒭᪯䯭嘳䙺拿方㦺瀺曵団⚝᳹ᛄ斀⃂榴⤇ᗧ偺䨁犱㐻㊣拲仼睽㜪治⻢ណ☋廹䝶堃⍺彿亿唋㺃楳⛣㒹≻⨱ۤ㟶㶋㎿⻊吩㈻૶弪ᓻ⧺寂眆瞃⩊混䛗г㬜嫵欟һ岺䇹⛻杳┋㓵ࣀ枞⥳᡿ᛅ呮⫫ճ任㙡㯛๻˝埡⅜䋾⻁啷⣺୼绢ᓫ㸺坴溦坋₃滶⌖疛㙪巵㭄垪⺫⥰拠㖿゛䧷猐㓯ⲛ屸ཀྵ眵⇛Uۀ哃㌂棵崐෼㛋寶囪困煋堲甎埚ㄚ絽璡圚ₚྻ⊟硢㉃ᕉಊ䫴䨡畊晋୔囥浏䩂⎔䡕灏榘ε墅塍戩౬䎄ᓁॹ壈ᮈ睨妚歌䲥⤩㆑䩬儠㩞᭧ऌ幅筂ᅃ䧺Ԅ䎣儬塜䬄㝀㕗൜啅楅e篜䅴৹糘❷⬧ୱ㌅呟➂俵㬍嘲⣚῰ᛏ疷㐍Ṻᛟ甯⛛䑗ỉ瓻㐦⑕⇦敠旓᯺ヵ㙐惛㷶䫔࿄獋翼ἕ䙗⃇հ⇘㔰罆珼䛂൏➜㜸⦽朴眺皵廮瘳㟺篶璣瘧㶧翉懛析牂伉㻰䶣㱆⳹৖㗍㈛墹嬎㞬枋濿暲睄緫⥑⻐痁㍆慝䧠圠緆䴽㫵瓋㗛㚾圷䓜枛答䇟哀潻㿷⧋仌撚㡐因咡⣋ㅲƧ䶠炧叶ዙ桰牫᣽⇡佥㢇潗Ǒ仟⊆᩼罃砕❪属䆾೻ਓ籞᪹壭ㆌ⅟⧌些䉇矹姌眽䞆癹䂤ೱペᢁ䳄侲㡻网▵䳿⏇㝗挛二☶佷㣨埥⎛棚擬⺜笷䥻泿佪⁷᝙䇀⹔朇氾׶䲩⑋僜槖䷢掓ࣗ樄⵺㔶狖禥ⱐ箋䱟廠䑳₶⇱喸᥌楛⃼ᘓ៌熷᧹媭嗒淕㯰㦤䴼瓃ݿ斬嘪皷坒ᖼᛢ潇䛙樞䳗ㅶ瑛Ƨⶦ簆ሻ圕⻦獶㻒傽⹆椺ᏻ拨⾪玪槜䷧㞰移ᑕ㖡介㏺ᣓ丝䵚犆⻟䖮า纇䓘姾ྡྷ⢒•Ę疠⺋燔ؚ〚榜兝件ⶓ㶷礻曣丰㗫忶㦯ⱊ〷㻑ᗈ㜄棷ߗⷉⴴ淖ざ⦯倃坖戼䆢氮ↆ營已溻㳗揲槊渺湺῝墿溺㱪ᛑ䜓滖朗淟㗱䵊掷䓿盶ཬ毳㍐ᷳ直籛瓵㺬ᙽ⿷槱姠澢晆བྷসᑦ玗◺㦪䞼罓䗝㻌Ế瑷嗖㗟澥㇋余䶨ᶼ㏗䫗䷩⛀罺ᝓ犺᳊㝊ŷ嗪浻㋊⧗⏱ῶ湺㵑㓇䳩㚧沗૞❡涖绺✘Ḃ暇ῇᦴṷ㢗ⓚᬒⵧ㨳Ꮨ亦㜻㕛∇㺥浒桖ҙ壂Ḵ㮷䗵ญ汱瞖杺緆㛶纮㫹疢絗⤉㷲乡続壓ξ益爗練ᶷ涊朚旚一嶞籮渹ᏟὩ瓷௸清睖琮滶ఙ⴪㎯冑厶൬筯࢛各ầ⪯Ở䏁⻱曮೗㏜Დ㦗㗼珎⾍䞷䝗斿甶息ᢛ珜唄景ఄ揧呥⛷⽖㼮浡眖彟㶿䷥曆ژ䮲洩璛⃓䯫㜈⌶妑ᯔ屑潎㕰⯄ⴵ涛㋐寸⾵絮㣐຺弧┚ඝ狰⒮沶揞紓ἤ篷ʖ೔᫹敃ᶝ妢⧀⟎矒琞巙殖⥙玱帎楏⶚㯄漅攗妑ⶶ沆楮埑௛巉搃岟竢潞窮掓䫝徻㪓硝綥疃紾㤙䟹 矆₝ኺཌྷ綯੹ం㵬㯗㣕㳗⿝毮៸ߊ䀙␿涖ߔ䠁篏俻毞㚱攆䝶䧍平熻䄔஬㱛㠗⦓䯙岵滶Ნ宪䳥或緹尞᳃枏唒׺㽣㺾ᦜ㯆㲩斿笘Τⵖ笎崟ᯗ嚵敯䌱㟪彚矋㖓瓡滁燽徜㏑浭⪷怱䐍㽫粭ℐ䄛᱋爿熴垸㸕缣ᇐ䠒Ṳⅎ嬕㏆乭疿厘㞶㼻簮ԖⰓ㼕櫇㲞᠁摷砷ᘖ㯣嶔熯㘙縊綄乮畺盻廉歗埙䷰罝歮⌟渗⽃溺炂修緮朮ǟ៎崇瞇⯒⠂ộ煇Θ䊽浏携䄖俼ཫ⪏ƕ㿹峑爦✘寊晝羟㑾尋㸑燎眑䀌ྗ愎ヲᷪ夳屝琿䯾戛娏Ꭸ⸮ః渷᧝紑ⷹ⭁㱾瞿䤮䘘⨉疼㺱樑䴽Ⲕ䨖仧朽㸎擺冖ᙸ砂඾㨵㪨⬯↝⬒෴缬ʟ犷嫮暘婄ᾭẖ楋ⵋᐔᏢ㼹籵㋗嫆〚㼍珊ớ㩛槠珝崀᫱伣㳄甗乡澛⤡ዅ噗㣠Ꮿ⎜紒ᏱÊ͞ᓳ嫎吥欎䁹㹭㣏拷㣽憵䯳ᾐ㷂㑷噆紘嘏媺幑婐ᙀ緝᠗淳⅛丛灰ゞ笙夈濐㹂䫍漟㺍‗㟢悧㸟熇埞ἤ䀿㪹漀ݵ␧⿜樯篩缧嶻猭夡㨚嶀徸庇硧⊇హɕ瘠塚䠺⍱岄⤸㩫ᆵ⅚ቸ棃⃨嵄悵⍑䧶▉ᚌᦰ吮ᶡ䒚᪚ᦩ䙕ᣳ僤`႑ᮄ罢沀㤣䚡ᅘ䪒⮭ཀ磾犅䎾☑忦簤榈₇䄹箁䩠䙥瘬ᇱ悭涼࿀⤾㜧倌恬↌Х懠揭倬㿡彘ϔက◞壘∶㾧㸠ᣅ栀帬㈨㏳ភ㴲৫企泒›ᾢ仼础ᯯ㥭໓⥼ὖൃ珳䐎悉㶉㎠܋筄⎀圜ᄕᶺ཰䈫癄䤞睚ሊ⾬㻃㫇拠栢劁忾烩Ⱒච⡞㡧琊澿晿դኍゼ₭䑐òಋ㖀䀖क़ᮉ㮧ẃ碈ጨ偢Ⲫ盡ࢾ汃玛傊⊥〲⢔汀˭倗⳵嬯ࡈ䃂⑨૯实籥琈⑳䆿殼Ṩ曝ᒫ⿠㽺⏸ರ∁岚䌌碉⻏ҧ漐傢渐牆㮄巿㛔▒㢥䖋炖ẀՈᄠ棂倨㩂⢽΁ঢ়䁡岦ి䡺ƥټẨ欝᢮懻झ䐕௤⨾⍥㤀㾼Ṅ䜷滏┽∪届䢻䊍๨⻱٤ ᖤ绪㭪ី塢㲗㉒焏䈺㈔、㽥礿࢐ᇚ穈ᬣ׽⤪巽Ⴇ緁બ⩱ᣧ愲⚵⻝変政㺽㜕羹⣑汇㐩䪖ⵤ㰽⑬弓姫滭㚃㨐㡘棳䍭य़䌁匥ᠾⲎ图ЦႰ羃縭噇䄈揇玔␞愦∵瑻盼䟾‐儹㈪ɞ⃀报ࠢ㥡榐埈碘爕䖈᣸庢熫乙च工煬㎱淧名ゆ㇖Վ湠䬍⇖Ṅ䝓䋯པ⦑㋥ⴵ汥㉵䑶᳧Ь疨筲㢷捹घ㸑佤瘷翕熣簚ẗᾂ砐啰㢱⎧଴⨱⟥梺翀廒䜫悸熢䦨幙㣃᷐൴ⳮ痤ⴊ䲐穸䘊ᦤ夣ڪṉ壂∦畄ⓞ揈⤹㲉ॠ❿殈攳砖先Ⓑ䊀䪛偡㟤㴶汪ঃ珲ኋܲ悯᥇䓉粧ਗ䒑亙䜵㊓兖⒜✤糃䟴⩙ᤆ嵟೐➑ธ㬋䑽䇸␲᷄䧃㳔ᅀ撫⊬䭬ⲩ‥坈ʀ兴➐ᦰ䌼≬⃭㞐䊸䲒⩉梥墻粌㌟䗛枴䵃䉶੍佐捁ࢢ⁉厛ȼ劲ƂⓀᅄ䌃⢯ὸ僿峖ಷ䬑啄㏏੶঺✼ឤ戜䘓ᇸ墯扸䤒⿞㯧㢾ᑳ憡ݹᕘ䌳溭㙚⒲ኞഌⓩஈ笻㱷ॾܦሤ梃籯⃥ٝᵔ෺㺩ᥤ朸䑢ส䔲梄猝儲㥖綔ዱዬⅉ姅ᴂ㢞ে䝦汗╳⭩啔撪ጁ䣒ド❥㪴੸劅ⓖṯᇳ涪擷烓匉瀤㗾急⺴矟ᆆ墯渤䒂佬䩎Ď勈厚⸮磥箈䲘⥧⒭ᤩ⊜᪮勼㔃ᐟᐦ⩒悄暳䱶䦚ߤ惔崢楨毸䒼㈳㘔㲩ფ岶㷃ᇯ☥។慂沪捇甃剛༜㎉絺ĵ物ᥲߍ៤侲ɨ畈咯嗒ࢆ⃡硅㺽ྦ⧟❌整滣糫涰ⲭᎥ䮺㥉Ꮶ劵٣Ǹ栝ፗ๳㋱埻ᓍ劈亡嚹㒆䪼汹ṯ娧ጌ欳䇮䡏碣㎩䲊➱ᯄ᪺ʊ䆞①椤洳凫⭗唗包੤㻹䗧䀃ቴ嚒⑈⮠岕੨ϣࢵᏳ୲㪉來༽皈娙䛰ၤ翓枪歆⳹洅䧪㜊䖅伌噭᧊曝᷄䛒৪ཟ瓜㐒佚◾㈅↎๩姍⟽Ỵ啓ת䝆㲲劸㐊⽁暆Ⓔ晶姨╇ᛓⱲ箪泤೏㋡侺⃑䗄尽ڂ㧐擇᯸暒㾨ᕂ笴㎿瞠❡Ħ䨆喢禮枋ᮬ槲⯨ፍ᳂㎒䬮㼹稊碽幹夯⒄ဢ噢࠭䙄糆㐇।⤩ᗦF⢐䚵ި捰歩剔璷Ɏ႔₸ⴸƳᒆ梈攊᮸戡ར㩆䉷⌤ࡢ䈄঄到ⱦ奓┆ᦐ喃ᓢ庡䱞挶Ʈ⁸㧦綩㲂塥攎ᯌᬒ㿀Ŗ稨፭⊙䫪ⷎ巤焿屣祽敟ᐌ䑒绨秨䔊獀ⶶ㱙揸羷嚃憱撴梜痒珬ㅁ撯珕଄⊙%垵庂Րᝀ墌横⨮ǫ㔝犼ⵗ䗱Ⴆ䮸晽妁➝ᄢ嘓Ύ㝊㒣થ䩑⎲斚綼㾠礶ᚶᱜ䈌䡎罟拆励倞➉晤䮳湼㦀៥棜瘒帔⍖˚右䡡㜞毇³乽榈ᜏᤔ硪䍕⍊勻ቢ䣎㹅އࢾ晫猊䕗ᗂ䮒瓑ⓗܮ献౪㝑檴璿޲槎Ҙ嗘嫳㙉ᓋᴍ䓇䢼☉␆⪆熁樕ᛣ᳜楫䵉㚾咥ⱖ䤉㧉寄刳榅ᦝᚕᠢ呪㵭䅗˘䭥烞ㅅ䣇ቶ亦ㅠ柉᳒桓᥏͜ⴞ珬⽪㩹℆䞶⚃旄摘娒嘫䁍㹜唗୎ⴑ㥙摷疿ƈ㨍ᗂ坨硂浯㳃ʪ䬦ⶾ㠅㌇䒶㺀榤ᛩወ綒殨棃㤍୻䴥㷙㒶㮻忎ॆᛢ夬籊勬壀勔㲎Ⱁ㒵掇兹㙧㫸គ妬砫ࣈ㓚犣䯛ฑ⾅奷洶㊙嚉ࠇካˊ⍒⫇ჟ䭢䠥ⅅষſ䕭禀含ᄪ睙ຖ䋙糞獥⭄ℵॵᅳ㆙ᖋ⑉椂䃫K升海ਮ䳶∥䥴␿畸乁撏ᒢ䩋⛩Ӑ櫐䩑⹊◥究批㕡↠呬呢䰄੬狉Ⓙ⮔ⷞ㽥簇剸ᖅǖ▫ጜ䓓㥊竟ኲ樢⧵㯥㬚ἲ㕴织ᙻ澄䗫ᇊ⽚̉⪩⽾ⁱ⇶孱╮祴堙᧺弣⺯᫁䬞効⡁⣁孴癰پ䔸╌崊凣䙋ⳅᒼ䫥⥌㠺⣴甴矑◚哶ᦄ䴊䁋㱟㓾橃⭵⬅䇶㕺庁ᦑ嚮匚枲᧭杔ዡᏏ⤭㸦憴⵺᥵嘃ᙸ奒䕌澳ൎ㌋୫⢕㷹❵ㅂ奨奕圗ᱨ氒暬㛘笆毅⼽♕⪆Ͷ䗄║暒潜嵫総⫙竿獿⮡⒕䃤ɳᖋ早圙᪺瘋彏卆ዻ㏓⦆㫵灖坻翝喜呶偊䔢⿳滛ዝᎶ亂⻵⚶፷ㅳ斅ᜱ⚺竔曏⭜犧毝ⳃ㝹Ֆ湷䕝斍ᗖ嶼砋嵎㇜泝玴濁䍕⁔᝺㺞֨╊᫪䊝෪ᛙ崅ᐆ⸅㕅慖ⅸ纋嗢嗶圪柋拊㛁勏獎侳ⲵ䟆ࣻ㖷敄㖼帺櫋᪊㻛⚨嫼䡶㫑፻岰㕫ඟ嚀媋㞊戗ᝓ瓑䫋䵌⥅ᥖ⚸妟ᗾ㒄壩ᙫ♈Ốᛃ毯兝㏡㏵絻፠㔶㞆斆尝㽱拏嫧檄棵㪭嵔ↀ䙪㦒㔞劺乺㓎ۖᚿҌ毡℩ጦ⾿䶄൑歙娒⮺㢉䕞ۀᑝ介⫕ㅖ僳ₚต嘾勔祻䣋懃圙⮒櫖㕭ヷ潰䮐⵩㘹孴巫ⵏཝᛓ浒棆ノ橵᤼⍰旡✡呶栺▋≟䜋䏷⭍㎕⫗㝼䎗㥇㟌塸曫濫拍㫰存伫⹵ɕ㫴寃涋ᖱ厏≺䎊凞挔巿⿃ⲕ盗绷矔瘗㙹呮疺姉Ǉ᫾᭪死⩴ሴ⨺ᆵℽ٨楢嵢嵀㑊ू↺ઁ⨤ℴ㒊楔ሼᕡ巢冨籌ᣠ⋵䧊ସ㸒䦦摰‾擓ݨ夃Ⲫⅇ䣙ヾ䍯ⁱ╥㼹幭ͻ䷐㘓ᇚ硊寊⇊ૺ媁〓⏵絅˽䍨ⷷ㖥忒䣺ᇨᏖ㬈䮩潳☍澕廳筯㸷⠊兖䷻甍เ峀窻熇㐽䗗繱杸ළ㝣兔䋫ᰐ⏙溿᭽殕ⴍÖ㷴武ٸ眛厮翛ᔌ䗙Ạ᫂照Ⓗᄤ⏾➒⶘甌⿆䥋澎㳋勆᫠䠧ㆽ姖ㅻ㵭姓䞑府杚梮珇ĉ䩼涹㛽ሄ㳹⭷䶨瓛垩ᯛ滋ᣑ囫嫋渕㙝䉵滲὾ⵝ㟃፲䛽⸎㗀㪮笕⵫★⤖䄶䮜ᛆ㟀属做ㆉϔ└筇溅▕猤緲從㶋瘷卶朚☍楈壍䭑栳㙭珶篸卾Ṋ曲徶產綉⫝̸䛡嫷⸻⻝簗篸罠爘೟塞䍚䨏绞㚢嬹⯓▍䒶柺呧ᕻ㙏取娲༌㫉滸摽⹏⿭渔᫾⽾緐ྃ妶岛礋㇂䇔ٻ瀀昽ᰬ瓺乫☐ឝ徦绊ਊ᫚歱۟橪䒅炖㏹ސ楙眓ᖀ欦࢏ゆ攽殜漳㻍䥗⁑⍨ᕥ៕屁綛搿⢔䛐筐ᭇ㬣ઔ摜ᶄ洷咅勴哻妈孉伎孳漟ⶽ⴬磵佬綮㙢⡺挧峩䇙㻘᪤溅儍兕櫲ᕮ綜ཀྵ忞涧ࠌ潘纯稣ൠ滩绔㓺箛㴨ອ忆䊧㞋範暲ܳ湕⡃⻵俱僸᷏㬵呔烴稹棞滘㬽桏⎣匭㡞ユ⏜൩匬嗺ࠏ෈纱޺ᦟ嗃术拺焙␎໿奋ḧ䚌咐ው䙇⮙⢝㈯晓㵼瘃璝ᇱ䑚崹ዶ峖⮈䐛䚅碭៸⥿⎛㓍ⲁ栵䌿䇲穝梸箅į⯴ᄌ挮഼㻦梋∎Ⲕ仵䞀Ằ敍ᤖş䣽⌣瘇᫦䡆房桂㼖㩂᧰篃,汜礒⌮㢜ㄥ㩧漌撗熸ځ氰濣Ἥᖱ浱掭琫欼稧燩ⲍ廕䟖ᬐ縣ȭ೰㍾描眔堮爦玊㢖ݎ᭑ᪿ㉃懅桟⺇ᨗཇ泡焣ẉ⒝㻂筞ᴸ璳熭ⱕ䄟揳ཟ孱灆⠈㷋૛歪Ἧ㬝ⵔ㥛ඃ෼五儒劊ഹ⢌ݣ✵⹔甃䋗九儅掫ᤔ㏪剦䪼኉໽橱濽㋣ಗⱕᤎ⍓ూら慧槉҉䦩ߒẤ揣塯㕷ヰጨ杈㊩珇䄽㪓䚬⟢ᢴ笳⮭碀侾ż柪㠡忇Ⰾ⪔ǃ婩ᨀ瑓Ą⥛侎匯癈㒒吲❌Ⲏᜇ孹ὔ牝䔮㙔ᓊᖽ瘝儨唋ܹ暅刘枯䨟㱳䀔⊻䓤㐘倚㶿ܛ䒺濛燒⛕ᮐ杳䣯⥙㓼揳䱌㭙澇⚿皒弄柶ᶒ⸳䏬浗澎揤ག㍖沆⪋暓᫑✫ᱼ涹楬⩭樰䚜疨曄Ԫ流ெ䊾䣕梁⥦↳ᡳយ䜏䡋墿ዚୁ⯘メ੕渱㛤摍䑳垎搩ᅨ卂灨⹗Ს⋓㭜㍸⟦唵㴮兼⎵丂め罦氼಄懠曬Ḭ扭⠭䍝唅ጠ上㾁枆䗮㣌禾橏Ფ涳毭ཕ潷渑呑弾䔆ܺ㒄禴穟ᶇⰓ཭ㅕ瓺໫䴄㫙䶆Ƹ溋㕍杀ὧ㧓烮瓛䎚㏱丩゜䨦㶽ঃȑᘧᣈ戓ᩕ摝➈玚嚆ヅ椦䩻㺙仵ᛳ欨捫⋭㓛࿔⍳ᓻ僉滂殸ᩕ⧭晀᣹⸙㍌磚泡琍倊㎅䑫​務康ڼ嫜橣ᓮ㯼᳭␖ྮ㥪抷⨽⊄⦥客婐⠓䰄絞玕㏠໶㑑嬶⌸熂懎ᙲ导瞫㛭࡙䫽Ꮺⱒ㯀并Ⴚ忐嗋抁᥊漓ᐶ毹烷Ꮿ伞報棶梼梄ᗦ垈ᢪ爭خ㑰礔⮛Ь㈡䝷ٻ泫熳ឲ尾㳫緬學䔋䭼޴怅構ſῙ䧺䨪壩䗫⇯曔ং欱㑵㥚啶亹㶆㧗固ᾼ簓旵᝗穵㎚ⷕゅ籶䙼▍་園⢲悋瓍ېየ殀溾ㄭ勦綺綀ି堕Ḽ柝䟌癛擪毳㗍㾭燦∋⦀姍嚁帜瞋卙⋟܃୏఼ዉ堦ॼ嶉ᗬ᫝溒拫俷ⵑ泾᭢䴴㾅盕祺䶛瘖⛉崄戋䔭ǟ夏䯵⽉㨩怺䅿⦁嗖㚺姲漋Ẍफ़崒ᬷ⿊㣹潶㝽▟↩㞶帺欕穭党ƅ網೭㱵帚罺㺟⨏ᝊ嫶琻ᦍ捘✈卌渻㾆犂羻娮熥笮弆瞍玍拐ᛪ᭢淃㉍䖚䫽ᮑ淕㞽幦❻㞌ㆲ擩᯻㩩㋍嗆㞏ᖏ⧌板᤮棳㈗獖㤄㭔೺劍噖ࣻ䕅䘗䝚孴篋ㆭ᭗㜟⮉⿽㍾䵇Ꮾ䮚㳛ᙤ徶犋侎㰋᫯安䶯㕅䂗䃺ޘ坷㞊峀熕樭Ⓔ孧᭘۪㼽紶⮻ᮖᖣ搋Ṓ硻䦅㏚✘嬡畷㐩噶䇍䮆㸑ص徾攉ᯭ侊⬌䯔畈㐅捧嫸㎗ⷆ簕墮悉⎍ž滨簇瀉ㆍ檖囿瞃⧡癑嬶杛䠍Ⳑ䵡␕氥㣽硇䓼⮞縒瞞幾橓᰽槴ȃ去濍㷝洜䮌坌ᗬ̯嵴⎍⺌ᣔ以箦ᕿ㪭䘻㟺羗槱码᳁晓㰾廐⇤此Ḩ產倗刏ᄟ䖬暋廁筓值㛞棫㰛泠眭朮ⰺㆈ戎瞣㇢㫕廔䍛㜚߳ⱛ㖣䬖ᗾẁ䷑噠⹎琋戽䯔⫼䝞ᗞ币欗瞽厀ሓᬼᷪ戧服ₕ༛᯷ฯ䯮䵨摉Ǝ≺䊄㔷㚥椋⛇楃א⽫妥泛ࠤ⟩לɰ忱䴫⌸ヘឆ⠌ᾋ厃ớѼᯘ䖳㯼㝂疁攵⣕㝺䔼ᶿ㗣䈮⧽焝Ḟ฻ⴶ狧庮ⳗ䤈䝏洱厵照滼籒㈅㛨㴑樛棬㗟攄玞⾨縭撮䅟㪓⏼欘涡櫧䕯媙㻺⏷沇ぃ劆᷸ം䏙ᜌ㹹悻喿廘䴄柄ᾳ㰍䵗绹礋ᛓᩞ⠩磃䷌㚝ὴ双ῷ὞崶Э㔏⏾㘮瀆珇殏㝙唗௣洌獁泮䍜侘猁ᛣ墒擛᜿䰍维䮟沞倾擖潛㿊㧕ဈ㽤硇◶䊜㛮䝀弌碭戯კ℆淳ᚧ媤甇崌沕᛫宔Ḥ箓栖❚箝揾∴㡺粛⠔䖔䔊氞ᶏ㏫摗畹ԕ帐᪃專⋓恼Ί◷㯇⻑㺕弝潻ᤙ䮫࿓宅竧ᄼ⺖ᇴ篃ᷫ㈝崗糘⾛涭䚾㭊楧೎毟⛵杊⳼筋䇗狚植帊⻵㦪澇Ḽທ戙淛瓺翳筏杘Ę㐈孧楘樍ㅎ㆙㒖៖Ὡ㱪耖ዺ礏䦧❴㮕懧槥斑◢坼砜筤ⱦݽᾟ氃垸峵柛浽յ׵殹注瞎姯ਫ਼妙௎東㤕梻䓼宝喽埗伪耕棏л媘ኼ漋录減㑼矛㎒浞嶌砋是櫛彝嗍⽍姵榳㵿凕䍦ݦ庍ᔍ湖峟夈嶫穆㰘淧ᱽẙ✚寏᳚畋睎彘椛毭乫㼩爲㤍ƙ屪眡已燳炎嵝܋ማ丯㡥潛揼௒◬埝幙㒻晲㫮弘㰑渡嬼祧䄏༔矇矟㙫端⿝紇ਅ滠绍惧嫽ಔ䪃㝗洔瞝殮灜䜕珨ι寭洗࿌㷞ข࿉屳ㆻ繎仸㼃琉⾿㪦疻䩼监緫狧澞緪䭷᷻⼉හ໗㴅䞗曼㤓ᏻ㜹ⵑ瓆媦ゟẎࠞ濝వ綩ݼ礗⾜枳廚綧䎗燜纒ς漷㻯㮇ࣾ䆜伞柦Ἵ媃朷竛漏叁࿴秦稛份ӝἌ睶彨竇痭௿嬙ࠇ俋張筗៬ⴒ䘐⽝徧㹫弖濚䒜⠕寫᮴畷忾䤟宂ඇ⺎烻捏僛ℛ柣〈繕緗⑼侖痸ެ仡熫纾循∆㎨ẽ㤽扷㪎ᾝϰ侥必硧䐅䵽㜍吟潼糃泏⛿ບЕ⾧往窋䲏瞕ޅ᠔⾼㶋穕䞿⌛㷫枑㼘缓惇᚟愚栆㛲硽捏㾽㌓枍ࡵᄡぎ窬煞僎⎗⥪㺢旁ళ劜⨙䜌᱋吡ӣ獇攄扵㩶⅑師嬳缚㙕䛳Ѵ矄㢨乖ᯉヺ乼ヂ祥寞ÕਟḄᛤ籎籮ၺڲྴ亀嶈Ⰿ嘴∞憌ⓝӷ䠯惢՛⯌ྫྷ俬㐸䮄㱎⑷剁搦矬ᵳ剟坃唉⌏ౠƙে⽢㓢嗯眸⮲䘂䴔㞡ᨾᡷ具☻ㆤ昳ମ攭ࢁ寎䙸ㆀሠ\"䴊!ᐲƶŀᠠມ咭㦫àḌ磰奥救僤䦯చᦀ爂㘾ࠗΟ㮋ょ◞̛㋥埘㾬煴明˟㘖䚢⾂缋繏䥼Ԙ⼉៿ᰱ祉儿仯滲⾢⯐憷湿㗠ᘕ⍲彌ዋ灀䛟㕁ᨧ〝㼭粝ӿ㎜⸒㐵弲û灴㷞Ⳅ㰃㽙▗玏叵␴㷠〕㼽箹嫿㏻؎㟻⼬礛⽭嚶眞࿿尜㴽璷烆㪛喋毛὎縺䥷\"ࡽ⌷穯հ吜犔忷悇罸᚟復栅⿐ሓ簈卿⌟㘖忡彦羷硸▟嘝堎瀚᤻纏棄㜞嫱瀇⼽得獟䴎縝؇淼ហ瞁繺呚禛瀡暇䅏὾۝橛ԑ紀俤㟃佚烻紺⦱䝯潬ᇔ⋞┱䬚塥‍媠徶彋纮傏禷畗澟奔◞殜亢渕嬢翸䀳彿⁍籣Ǜ狑⢱塧⌾⼜傘夕ጀ࿷્歋湼㲏㢹牺散䌯മ爘䆚栐฀忨㟂ã᳷㲐ࠠЁ㔃疵洬Ȓ緅⎀ઁி张竞琝ؘ瘒⠺⁘濙ē㺴ˋ筰ઠୠ㻟␀آ丙ᠯ䀄微桕硣⁫䇘䊤t؀■ĸ攜Ḧ吕঩偓ῖ䄌繘̔҅џ愭ؠᴀנ冂䈮繋ἠ䂁䃂ņͫ禸࣏榀㈟ഡ㬝琦ᠩ㰂恋杁嵹㻁䃜Ԙఐ፫尯С䳽㡘簑ⴊ㯷嚽杀繣籣篙㌯旷䔯㵦栣创笔嬇䏪䆥澁廾䶰Ҝ䝰ᕦ塀䈞Ңჳဓ怹࡙ၽ䈫绦ͬ׿烐ᐚઠ䶞Უ倘Ḑ㠶翵徫䂰͐ư͈჈០嬡ᴨ匘❀䰵䁌ႎ䂳纓ȱ⌭冨ᤔṀ握⩔䤤నⰴせ⾺⃻缆ȿ筸ැឰ㇠䅡擡符ଡᐼ㡛悉悪䈞嵝祦燈ᦓ什痮ڣ㳛ⶔဂ䷺㏈㽮纓ḏ㣈犽栟喏⩁佽㚙搮 偔姄ቅȋ綒箫焼䙐㰑㗡⢢㏰昫栏ᡐ䁂悿䅄ϲӌࠤᇐ⛠湡涣礧ᠫȶ灵恲䡃䆾ρּࡉ⃨∺ፁ⦢ⲧ䈯尷琹䡤犇䆑ʎل඼仨㨠❁橣䬧縪搸ѐ⡣㼽䅮̖֪ྸ⤨⩰祡玢勈ᤐ樅恙䟒ᄗ⻤䎺碍瘠ႇ嗀柺礬∦Ǘ∎廳ߍݾ䇘㴃穏爸᷅墯㵁¢㰙⸫瀉䁍⡲籶√Ж㈰೟悈➰凁㖢嘧礪ȴᑄࡨ僗㼂䏼բ௔ᭈ㙐娡⃐થ帪‌呖り僥∊䎂՝ɬ᯿ᝰ午澣ᦥ縬搳䱛ၠ働䆆䎥ݘ૔ᄨ⸘ᦁᡣ皧⊱嘏寿ᶫ僢∏䰠Ҵ㏳昈⷏Ⴁᷝ纥儕丵´纯Ù纓崸㪔ㆅ⣀㕱ᒠ唣埱攭瀋៱ᡳ㄄戕䋹ڜऄḐ⩠⇁廣糂猪䀇⁀墎惢䈛̮Ҙठʐ♰僌䯣熧⼪栻ⱚゝ焜ư⊇傊ඌᮘ㷐搁㵣侦弨倷汄梀焛ǣ䍍ݩᙈṘ㛰攁ᛕ⡨᜖吻揩ࡢ炷♫䌘Э厥榨㮏㠡፽ဦ̬殌౒₏徟缎䍲簁炬ὀ⩐办ⓙ⁥១嘷౎硽悦憊糳ӄ೟挘⭐封疣ᾥ氭䀁㑗硵償愳䎠䖚ሲẠ⅐䐱兂撀匨㰿剈ᙜࣷ䇦⎜⢖ഄ᭄⟐稱矣綧猪ุⱄ㡾ऋℤ⌠䝪ඤሏ䰟ݎ㧢媚ԓ琳≌准ᮀ缋䌸䚐෤ᷘ㼰找⻽䦙㢯倊⑐みऐ噇䐋䭺⃿悱䌀恡⡰≥⬮憨㉑墒࣮慤ȷ⇁൸ង㌨堁䝂㾦䔩㤾剐䒆䤟ǵ⒔䞡नᬤ⊒㹱ⵣ儤嬫᤻䩓揅䤇懼䊌䖵ࡲ᧐㋈瘱❃㡤纷愺⡃摴焖纕槟秵眀ᬈ㇏㣶䚢糘ㄬ爅䑍傂ᝳ⹰˃筯熪᠏䑏㽡帍१䤯焹忻桖䤊懚⍺䞹ളǴⴟ១拃ͥ䠯䤱籔㑲䤓⇀䎫мࢴဤ⠨枱ঝᖤ㐫崹ᡍ呸䣼ƌ䍁䖱䕒᧴⚚ߡ⥂⽤撫㴱䡖摨梡憃⎴䜝ੈᬄ⚈禁棍炧䊪ⴿ᱈瑼㝆㜋⏱ݔ࿂ᾁ宯Ṏ卜碧䐭朊瑟ᯜ畡弇⎸㦝敍椳䑦〶ᦔ供樴┈ᢲ⺺✱䤀絺⊉䁷⛟忁༪㵀甚䈕౅䋵刬壒乐簨寓玸₯䒫㵮府⤚疬合៣ザ⑱㻔䋎䚅࢚ᶴ㰸䉑盃健昬ᔹ摄徰棞↪⎡ݵ඀ᱤ㞅⋱澝䀛䦩戂㩐ᑹ匿ỒᲝگ琔წ㑠怮暂ҥ綪娉♔ᇌ䃮ㅨ╦筽ദṐ㫸宁⃐佧窪ဴ癝瑦ᣯ典揞䔁൲፬㟯⏁罜䀛ᚬ儻濮ᒟ㽀ƻ≣䚥໤ᣗ妨摱椃入␨匳祬瞯࣒ⅼ抋䩲জ䍌㵈揦ᯂ樘㎬ℵ乎污⤄ㅯ䊨ݿ玲ၼ㻨槁燃滤䀑ᄵ⡉䒂დ⹕搊ߧ࡬懔Ⳙ厑淃㺥棴禉ᖿ㒏⼾䇐΃磞瘂ᆔ⁒࣡⸜槦᤬伻ٚ㲘䢧憓扰䑏୦ᯨ㣰庁嘂㣥ନ漵癇撆佄ی捸祔ঌ拰㧘仱圂㯥埕ㄱၒᣌ㢳帧指ᢓઁ沘⢘携ᔣ⏤䂭㼿ᑝ粅处⣹戽䖖ൊጌⰈ寑ᕂ㕥⚯紺ⱞ咐ᢸ慭⎎䓕ࢦṢ㜴㚑ဃ境憬朱㉊䊊₺ঠ፽䞞ࢁ᠔Ⲑ䅑≂䓧㲮漾≗㱦ҩຕ挠ӎಎᄷ傗〖捜ᇤ̮㬅੆j棘Řኯࠟ嚬ᜎᲘ偡㈳㵥Ⅴ傳繈呦パस⊠▁डᴄ⦤嵱睃ӥ㒩Ⴕ㱟㾭壈ㄱ̻ࠐ䴳ࡂ⪘炩ܳ窧ᱯᔺ煛౯棰਀䍭Ǚਦ᝔㐟˱࠳亥粪㼀੉換཭ीͣ䖭兆។⦸傁㐳哩瞩∵䅛䑠惼म㑲䛱ۄẘ␸䜩ਂ屆ɨᤳṒ⒒嚔懦П䞆ඩᅂ⫈咩㲂幆剨嘶楚执Ⓛয⏚⛬䪥า㑄梞ᴂᦤ٨紲幍扢⒯ম旆䒉஁Ἣ墸叁⬂擥㮯笽≏ብ睘৔抡ᬂ燇Ⲣ▨䋮ႌ↦澯渰懣Ệ䮄燯捳䕬䫖ፒ≄峩〃⦦穮䤿楆ኆᢧᆋ捦☞ࠦῒ㴀喩㾲ńᙨ傿᥀ં攎冽ጙૌ䬥ᓜ㢈憑䡳湆⚭沿䙎ઇ壘٨ኴ❍琯䬴⛄竾粳䟥㑭6独籶㝛漍揪ⓓૉᣭ䟘嫮㪲晇⏕ᜇ㐬硱ӿয়Ꮁ℅ৰᴬ㠴庢㺳嬛ⲯ朷䕓㊜⒲熬Ꭹ➬䶺ᥒ㌀炱ᬳ዇ɬ抰ᅃ઒ᒶ⧸包➢俥ᰢ㮄光◤筆填Ⓓ幈牤㽮⻵扴⠏ਅᚨ₟͉䊲ࡄ奭洶湑檁ᜡ⛛䎬◿ྠἿ刘妢ଲ⃀ᅯળ啖灴唛ㅱ፰䜂䷁ᑼ㺤湑ᡲⱇ㱫䢺ᕋ⪓⣄⦈剱┢䩒ᮂ㤴ዩḲ懤穩䪺Ք檒㔑ঔፄ⟆䴼Ჲ㙤䍱䪢໅緔䂸瑧ኟ彫䦡緎▍ࢂዼ㍄䑱⇌㮧ও渳၁ᒝ⒡⦭እ⓲फ़枷嗄溉丳秇ᙬᚿൖ㱨ᒴㅚ籪䛶䦑᱒⨴掉嫃テ浬檵䩆᪟擕槜፱╾䡴ٺⓔ燉ᄳ⣥䵪⪼⹂㒉㣆॒፩⟨䣩ᣂ⻝ᕉ帤溦楯圱兓檗儏⤵叺Ү䴈᏷俧ฑ惲潆亯伍ᵍ䲪㢫ㄯ刵j䮭៊㨈紑柲篅ٯ嚲᥈窇䒳楹卻◈఑ᘤ㖔禉㸳旇潮හ䙋㩾ಽ樋Ꮇ䑵஝Ờ⥄䷁牒݅ᴕᄰ䑒䩯後国托樰炎ᘦⶐ樑䡒㢦䒑₴祃㷛ࢱᥤ䎠柜丟ⴣ何ད璝攪㈗猱䧰Ɫ✾䣊揾祫圶ᣯ囤೑֔⨥犕同߽ך嶏廖ᇌ朁㝉懌㦀ᛑ⎔㫧稔⣁㝱参米ㄫ匉ٸ䫃᷊㌔洹呲俇ఓㆸ啃䙺㓤䤥ኾᨙ熣᪻䀬琂ㆽ㷇砯它㥚ᦽ撫燞బ⒗ੑᗪ㖈个僲࿤ި䯡䩚᪎ᑌᦕ䊫⚎䫍ᷚ㝿㑹ᓲӆ⵨纰ၞ㞶碲䧱嶤曟ㅳᜊㄘ畑绲⟦ݬ₼ᵎ♹⓴়剽❴䰻ᶢㅘ䨹Ѝ㏄䀡༶㙊器Ⳝ楗䎏⟸亃ᰜ㌟⌑枂痆卨㚿୒⚔炡᧕㲝䝚䭙᜼㺌溾ᛝ⮥㜓医兞牲䓋熐㌮䛽䫂ᛂ⤬戁஬彆⍩‹孅㪖洐娕㍋⛹ᖵᢖⅴ歹୲⫄㶩纴Ƣ䪟瓞奃ᵤ斢㊱慆⒌捉⊳帊㜪禅ᭁ♻औ৿㎋䛉䰛ሒ㑋ḩ凸咤婯ゼ嵝剭ಬ᧛㌺擑䨘ጚ㙌槹ᶳ囇ᡬ䨻捞੨᳆㦀特擾促ᢊ⃔搉䓳≄ࣨ䊿ݝ窊哾㥿卯╃䩝丌㟌濑㊓⻅䓪掺͇๷唉᧥Ꭾ♭䡋ᇪ♘囙愕瞇抯Ḅ孛⎠䣪ᦂ劊曦䯋ᇚ㈼䟤女㼦懮ᶶ歁๸擒ᤳᎨ♛䳣ᴎ⨨䑙⍲矄◭庴捍亞泅䇒班▌丗ᷦ╄䛉喒嘒ӭ⎹坃䑠沽㥴扝⠋伣ᢎ㼼庩ⷣ⏆౯䆵敍䱻卞⤠爺⠀䪮䳲⑴捱䚓升᧭檲呍湴戯㥍㏝柫䬃ᛄ㿼檙ᳳ柅ֺᷫᝌẄ岨祏Е☕ಫᗨ㎼屩乓僅᭩熰དᶬ焟⦽卸犦࠮ᆶ㚨歎Ⴢ䘄擑ី❔溔洓㧹猎朇䡮ᕚ㾴樹澳梅䆫྾潂⒎೸稓球曞䮫Ꮾ㫙ঁ纒氇ᯩྼཙ纖ಮ稁爸柜৴᝞㯐埙緲䒆ཫᶹ絙媗甕禷㎇֏仺⪛垠弙⃃篚࿫ඳ畅ຄ㤙ᨆ㲪曭伅ᶞ⒰䷙㰓䮇毩恌ᕝ㙸磁㧍牥擟伞៖㇤伉ؒ߆२疻杝⩯䓠؅厊暧䶗ḡ㉜禉椒儇⭯䪾䙆ᚂ紏祶原撲䥷᪡㯌燙毓❆⿩綱❐ᲅ獊弐ኯ枧஛ᣬⴜ煙ળ絋凯᲻筜ᢟ㣠㨖牏ݐⱥ᫡㐢氙፳㈴k䁲㭘䚂˕⦣猤ᘩઐ冚ⷜ殥ᢃ指⟯޵ო湬䌎ؐ஘ᙋ买峎⁼奉⩭栵㉪䂹⽆ɱ碢祲㈨ᓩ䩀忂Ⳝ慹ଓ搵⯪㞇湉ᱽ㳺㥏䣲䙐Ⱟዾ㧢庱爒户屉瞵烇湢峟儢௓┨⣣ቁ⥰䔙寲့㔫㚪棖ᆗ䊤՟獤ࣺ乨嚾㿮ᗹඒ㞇㑍⢻僇Ű㢣׹㍤㬅䩖⪞㿴変▼ࢆ❮偻⽖ඣ䋅楠చ᛻ࢿ᝞㞔凹皪縇៮ẹ䵀ƀ⋀禷ઢ■ⲿ᱑∺ᑥ⼒㈵婌ᆱᣞᆔ䔄׊ஔ㧀Ⳏᩬ㭄嘥䑒稶䯒挀ᵅ癦炳禷抩暰⥈冎⊢晙干杦淬榸楗䲔✡㇘綾禫嚓ᩌⒿᦹ䝓ⵀ吪妸崦俏՛ᦥ᰼斳燄嗚ֿ⮹㬹᫦㨖欳⧯ⲋቿᥦ揈媠+ᕇ䎌寥ᄒ̴婋侷乎ⅼ᳤禽ૠ➲䭂ᦾ⦂犹Ⱃ墷嵮掹歐慾⋃㦻牚Ү㟔淰Ⰼ狥涓᪵⡈呷䓉㮹抦㤷୅ᕼ⺴嵎㌟ⳅ伫´㩏瞾㭞㒒Ჩ妺ுᑮ䷩ẛ俔仅䶫⛛榩᡼⃍३勀榹੣⚸䥘嘳亢櫂㗓Ƈ䶮喼Äᅫ岼᥆劁旪⸏჉㏲乥௓樴൉Ჿ瓐熀㋖ṷባᙂⷙᬖ⽌濺䞳梶䵏⩳僊湡烊㧻⶝㫺⸫ᅉ␢嚅侪理獋㩷ᝀ妃拂旾䫵朚ⱸ嗁㗒祙盫橆Ứ▻䣉ॸ⣔䗰㎾㰌⤡怹ⱐ縑㬪唴缃厴潕煣⌀䕎ਧᗘ⺠幑⏲礅㼫伵߭瑴罓ᦈ䌌散੄ᒁ丘咵ϼ瘅ު⒇४⑲磎ࡢ䒥䕛捲条ᛠ吹㍌崱嫪㦇歉決䓌憓㊸昄੪搶瑻፡⻼媅₫␇Ὂ䩽䳊禇糎㥞૆ᚽ␟ᠬ−䨅筫綴彌籶糂ᆄ糯旸য়ᘱ⡰差⥢瓥ᔫ㌵呏㚳௽ᅷ㒸☉㍀堏个ᯉ㖒儉ഓᆷ奯Ᾱ湌楼泪ԫ㎏摆ⷀ嵱₤紉ㅪ䰵筍慸瓟֓劼⦗௽᜞⸐忡㿢佥䩋䈴ᵈ籶烎䖆僨䕰ஔ咟俲婙㥴担攒ⷅ磯ᜱ彙ᙳ哹昝㉕ᘋ㋴城⛒棹ㅋ掅罬䥷壜幫㋿ᖍ䰄围䷤冥㯒嘵䵋枴棌广㋆ž㌛䖃䬟᜹⿜倱⇼樅᱊⥵烍兾ࣆ散૛ᔼకТ⪒哞❊扥偪屷䅉ᙱ浏䖖粽旛犤圀⸮ᮮ∬绅囊᮶眒湵䏶ᦂ೻ֵઇ╆⵪Ὦ㟒慵೫䕷㓌๿㋃憀擺喪ଘᝈ⼈兦㇢牵⚪水悫ᕰ䉊ẅ⪸禼ઋ♙⡯ᴅヒ者䛋u㲭纲ˈ♶㳙昆䰜唭俯ᐵ㟊冥球灷狨䕼⣊ᕵ䋟ᘀ᲏朼ⴔ澁⥊峵瞪嵇⹎⵳糛ᕱ䫭商⯖垼⽒嵥Ⓤ喵䏊㵦ᣩᵽ჉噪檭䥤⭆៑ⵂ姥⼊堾ṋ搙嫌恱櫂牷⬕䕄ᴤޝⶅៗ䣂姙᥊⽵擈婰勌ඇ撣昑祁ዴ⵬幉⨺䖵ᢊ亵⫈ിۊ疍狼嘟版吵⫂嗅㋪塥౓弶ᆭ捽ࣟ൭⫫喕⬱咑⠢働㼊俅ナᆉ䃎皃浞䶞䋦㘘੢嘰⥴帵⯪䂉䖽宴⭍湶⭟㦉拨㕪樶哋⺵ឭ㶼淥堪ٴᇉᅻ⚬䕪˧昉揱噍⳦囍㸒乕冪㜴痊羶拃㕡嫻啦橉圡⽼唩⍂楥ⲫ䎆㻈᮷哘幤㋢䖳終坁ⳤ噱⛯⽕檓糵殷纏䋴䊶Ἰ乢瓠娃熛揂ᧄ兞࿜⩐塳ᣤ獅樢嵓慖㌹᠐呶ᅌㄠᤕᝓ櫥㥏㦳擓晿኿ᦴⲥᜫ焴囅⋗⌉㭪棷ᗏ୳勒ⶎ㢴畤殡ᕊ⵨婹⽚缵垳ɵ⭎ٵ䭆ն拘ᗘ疖ᕛ⸺匒ⷺ䧱燋嚴ᴒκᡛ֜櫝嗁ఝ喋⾇ᬉ㖊滕痊ऴ࿬Ჳ仒ॿ匜畕欫咝⢞尵⻒牅猋☆⯈ͽ⻖╶዗啜櫍ᑅⱵ桊㖌圕⹴⋴緊ñ㳝䆉櫮⇣䩀㛇⹂剭⼢氭ߊᨴ杏ᙼ⭙Ζ勴ൿ⭫圿䳡嬝⣲䔎棫揆㿊⸽绘䎏窾敱删㝣ⴞᅍ⺦矡ػӶ壎ヾ仄▟ಶ嗜⫫ᙀ毡孽㝼包⽪獶灖࠲䓏疖ܖ㖄ર㗦⽢哅Ɐᓵ⚲㍵撍浿㩙冁笅൒牎啐湆姃㱚彙牋祴盍୳໏涑㓇䄩歀ᕇ⽪嵍⽺墕忐㌷䧊疳拑殾䜋甲ᮞ既Ⱨᆉ俊畦ʒࡷ绎壱䓏Ίଖ㈖ᯡ垸䶱尮ⷦ眩༺䭵࿊㢲拇䆛ⴈහ櫖埙〞孳⚜嶩㆓燷棎ᵳ৑卼㲿෇歺㒢⵿ᖽ╆尭Ǌ執嫎䂱ˎ絴સශ䨠㮦⢌咰䩒䇱尻᳷炉͹㓆庅⛩啊⨻枰湍ⱞ⾚濕Њൕ㲋ⲷ৊ͷ⌄㖽᩿䞔漯ᝦ㿆祵䆻焧⁉὾减捻⚠䶦殢㞇⾁妝Ω䙭渻ୖ恮᝸⽀⎑䊭䶂岪㝩⧑婳ⓤ䕭㺊延⢌峽⇕ᖍڠ瘏牒咮ⲡ嚽‶扭䂻ᇵ䳋瑶ᛑ⎋狌㕝᫺Һ䱅壣Ⲇ劙ᘒ⨇Ǝ䳺ז㎘᜙䷃⮏坢氁剽⻺繥槪ཅⓏᡳ᭖捸櫝攳⬳ᒼ激匃⛆桭縊㓔溏拶㫀䶛೟䶇橓⟫⤅孕⪦箭緊ᅕ⣷⭵❭繦圛䵄婆㟒浒吥⮶䢭呜立䷎眅䧍㆕嫚Ể⯰㗎⬥堊⸚喕焻თ█筻ᗊ䯕⛎䷪嫎㛊歪屓㴊炕㗋囕緫敷㗄ᎁ囚䷦婢◲淒呓㜆圥暺焷䚋挴ׅ᭨ᚳ㕝㍠嗃䶭掾㮺䏹佣䮷Ữ竾ዜ宛泍䷷挡啶汼ᎁ♶倕䳜乕杬⫱෍ᮝᜋ槐殃㔧⳪刽♺絵๊ᵖ׭㳹Ὕ玄⚡䶲୕嘜⻶喋⍦楍‐䥕⚋ヶⷃ䍥㜇嗱⩶ᑎ⹼ᲃ⊒榭䤃嬴忌ᓿ症΀㚴ᖈ嬴唼濟᠝☆撍ᱺᣵ熍þ罜㭱᛿൚娧杆楦寝⪶塭殺燵ឌ糲巇ᮚ囋ᇟ᩺㛒榒ᱻ␮弍⧪ት䷌囲寳宊拋㘐䮳㩟⬬広⡦渍䷪ǔ๋狷桊⍣䜜╮ᬩᗗ⹄姽㒲扮娊ᒶ㼒剺擆㵶䙾䋛䠹៫઄彯䥸普嫈Ჷ柏毄⋱ド୳㬚揜晻堓ᚓ㮍׭ず⫕犨䖿㋜ͺ䛤ᵎⰋ㙮⽯ᤕ㕲侵₊ㅴ残劽Ⳑ⮌ᜁ⸝⬽㚮爄捱帚効揻⽷皌ჸ㧃஋眐渏媧㗜歳嬻⍮囍ⵛ坷䴈㨹狗⍼暺㔫ᮁ៚濣傧䴦氵఺ࣕ䞓ᇿ㷂䝡㫛෯嫼睉ⱜ屜Ⅾ匦╚侵⎍⧺ᷗᮑ­渟᪒㝕⵩偳⓶்悕ᆕ焏ᗶ⛲枞⚫ත䬰喨楫妩Ⳇ疙磊㒔济筽䗈殐ڤ槑孴㠙桍咧⌖緉ᦻ↔福׹⏒浲朁ᗌ᭶㔏ཹ尕㗎孕摺╖皌ᣳ䓙ڔ䛾渒孵ਰ䯈垷㩚䪽䁲䩕愎傿䷈ঁ㛽ⵡᩫ㚡濫娛㙚櫕⡚䝴愎系৖睭猉淄橰睜澀ᒶ㫮咶᫛䝥槌ⷽ櫃ㆁ໕䷯檽㚱毓幧㗺傍⎪䑖笉䣿毙❡⻫嶾ᯎ瞘澭屫㎖揭恚䄖`ᷳ䟗厀拌洵⮀甞歚娎⊖䊍抚䗖㏏櫽凒䵵⻺♧媬矮ⶪ媇㼚琵壚俷挏ⷹ姜⭲ધ浲嫱盙梎岓⭎檵ǻẔ܏⛴ᯁ嚞ớ䷟㬬呄滽幫ⰲ敍៛Δ梈ᵱ秓睧狵浿䯋╒泳幗㭮爽㚚侕儋槰㷉畺勧ᶶ琙璡佝匫▒掍僋窖᷍Ϲ࿭孮朗㵠㍯㝱榝嘻⬾懝喛䜗܎ᗽ㟌㝽溩嶗䬕㙛涑创⣾湍᎚ᾗ㇎䓽篖᭲㼙ԡ㮅呕ⲹ廯⏪䑅湻᱗璉淳懐ᕰ⺦涑㪝㓷欵姗≶䘙笚榗毊癲⇅㙣́㔺⫓痧槯傿⍾庍冻嫗漊Ǿ俕ކ㻏ᴫ嬚㘇渽夦㷢楽䁛眔Ⰸ柵⿇⍺⛐嵱㗐眹桁孻㺴擽狲晗⌗濺⥍垖曉㷈媛矃檯妥⬶癝埛慗嘏叵㉃㽬织䖓竩矆⡱塷◂疵㎛৶ఎᗹ嗄徍廠帅箍㟯淿姯◎䔖ẚᷖねỽ䧉⦄⽁滍窆瘚橫屳㷖初㺚⚔㭏⦺᏶䝱滴兙㨳奧⮞ḧ㩖砍㗻Ǵᄉ䁖⿆㭳曙浃筷癎浕唳⒂䐣ਚ狆堹⟷㟉Ɩ纤Ί㱋䕛⣠墟㪴䑝㝻疕〾梿ᇷĕ缜ͨ箲瓃沝够㙾徝䲛〖搉灓珒è䇟帚毺㚐᭝ዏ㣡畝厛稔м瞹㟝㭶廰界᫩㘣毕Ḣ⌮枚炚ᤄ倈௼始⎌ỵ巤㨲甒㈺岯⒊橽惻熷‌偐埆瞠ଽᦜ戾窡㋁⑌⟄⵴㙚Ϸ⟎婤䋨Œ❞ᵣֹᑓ盄喳僁呞焵㬉峨琁Ꮞ⊠ᡫ‱ტ⅔᮳喲ʊ╣૭㩢Ṗ׺巼嫚睚满烣ス⎋ѩڰᲄЈ䳃㠡別愾ᠮ⃃簭㫆㥏䞝Ր氕ᡨ㍹䎈嘻‥䢰ổⱹ㹯↘ௌὧʈቐ☐㗂ŵ䨂ᳪ恃⡐ᲆ唥㵾ᨸ痒䱐愲⣣⒩挮㉄䱝墆ロ岙䍷ޯӌ␢ς8ࠠⴱὢሽᑍ单嵾䴂並㐑竝瓈㟽㓬筢乚ᴯ⛂↊㐨僠愩畀籦୯⢺䆨櫁歞墝甯෴㑑ष⡝䰩䃍ܜ柔ᡄ㘈ઊ巀岱祂੥㠈䀿籚ぼ䃉$㏱溤㤗䒲晣⃱碬䴦│㍌Ⲓᇁ痍Ⴅෂ᳇揂ᮨ㤕繛᏶焿ᦺ椮⣼窩૤䜈̈́䙦௩┠⒀⮁庆稵窫Ꮖ䤟傎ဵ䶕໻˚᪭៚検數溓忡疩ႌ㟓侎ີ嗡㉲ڠĠṐ৐၈挓㛄牓␾剎‡尴僑慏囔㋦仱䥂ݦᜁᴾϾᯣ⮠憪ṛ࡝စܔ㗄៱惴罧⤢̸䀬ಘ崸䴦⍒儒ⅠIဈḟ㳑઱Ⴏ漖搁滃ᄁ䳀棊䚒෡㙴㢠ᮨ㓑妃䬈Ԋ佺沅㿁ᇮ☂㫊㪼䀦ࡉ⡿⌘㻦崯䶩⡨䭁᣼侚⹀⨒䉿͓˕傂㗤ᘡ孲䴢傤濡䂜ẉ悭櫹⩒᧴೨糑歃㨠絣ঁᠡ洧ワᇔ䍘粸琪ᾕ߸焱壃䈊挩笸⯀?䧸甫㞃╧攭㼻⬵琷䥦Ⱘ䁵ĈɈ唢㸤猌᷾嵓㞭欿ƍ滄 ণ䈎ʐÞẾ嘘璚京抦૥缼燼Ĵ➝ᇧ恦ĀɟE؈泈ᣐ唱䤬៌Ღʈ㣣↩䁑ᆚ঎ᧁӠᙄ㖃塇㖬婤‣琨ቝ〦搓兌㌄ᶌ㱴Ž㵅ⱦબ焺ᔉ揝䥼㑜᚝䁭±ᭂㆠʩ櫞˨㑮昷兕柸㣳ন䣌☰ϑẢㆯ啁眳嬰籭ᱠॗҀㅌ䘶搅٧哪ṈŴܩ瀃᥆ኬ柈ᅟኇ㈬;ⅲ䐑ὲ㵤涔ㄳ剆瀣䢻㼨ઐ偆䨛೺➙ᐣڂ㏂é䓠䘠ᱯሺ䉗ʇ䓥䧓⁶♾祙Ḳ㞄缩墳䝆㈣⳩㥘咍擸愲吝䠝àܴĠఠຠᐰ倡徥␦ḱ။ᐽℒজ䂥ᥲ㛄恈ၳ㚝ఠ₥牴䪝䔏↘叉♻哶ᾎ妴泿㙳ߦ檫ᳩफ़⢊哢崲叅❄䲴ᰳ嵝㶉畳⁇㹯㲧祙㊒ᓷ⁠䢕☺䵕ᦊ㛴揉䚀⃇੯ᒻ՚劂ᔟ⧈吘ⳙᔭᢂ㲎咉䩳燆穯ಹ⑔ⓟ⚋⑌卙☥欍᳄幈狉务婫๬#ዣἜ㐯峉䭅睇热皽匡-核ᑀ厐×ൊ¼ ᵻ穀瀡区䛕ຝᨤ㾒ᓄ፣庤慀䩤娦搰汸燌䢈暠䰿ˠजߩ獨⻇䖯༽崮縸㔋㒈O䤈宔Ẁ柭噯ࢺ旈纭䎄湚琡䁿悎eػ牏棌扠㱓डơ縢ϵ䳹⬿怾墮僺捋ᵔŀᮐ㞰壠Π廠᭔斻⾥]㹚暗㚈Ҽ᎐檑甁ই灚✒⾣᚟㌼娍挲Ğ΋᥶㪌絹曓涆䒣䔦ፗ甮婐ᆤ䊩µǴ֨ͤච廓㴤۬ⷢ᭒㐤泱㾓㏭⛍俧䇖㦽໹䏓≡۷ᶽ砷㐲᳽よ珇䁓㯧ᱮ㲼缼ฃ㍇ⵀ怡䠠尨琼ᆽ࢈枿ౣᶜ㳌ㄠᩓ֔ 綧乃ᷓᲬ況朽切棬㡤捝䚕甎ᨁĘ暀ĳỎ㔌ἰ᯳α擬璼ㅙ⠺䴓⇊㌬暹伻န͜涹秀ງ堢漥嵚窉䤉ㆶ⎥˹๘戶㌴ਗ਼⣓㞆㬐㶽乕ᚂ㤯娅Ⲟ映䀧᩶㰼浹撠分嫬疹❒凿ⴁ娃㏊曭䱚Ö㾼箴↓ϑ䗮ᶻ፰吼崈ㆰ⎿曳玟ᦔ〧婹嚃妆䩃斸ݔຍ搢ؕ㌰៣乷᪮㶮ٙ䚎碡⤡䰡栤亟禪晴珖◳倜⓮㶼焥爫⶜ׯ兀惚⺓ᵮ֦ఋ曧⍐夝⫢綥末ヱ䷴悽ᥓ᪖戻㦮猯䚔⃯Ḏ㻧㈹䄓ᨆଈᆿ䩕媇夙↳ஊ䙑䶃ᳪഌங敮帇ङ┉〣窆❻䘴厍ࠝCṜ啻䷹ⅾ㞭䦭䣤⹐旣煉ȡ悯兠䅓濥ᾖઠ〈♹糀氨䱓埆浳弙䕎稬疐槰㝷⨾䍕佺⮕ᑮ廰䟒捰㺣幤屚瑟涨㺫⹾箽簷ᯧ渼იঈᙐ◠ẚӢ⼶©㭸੅綱ᢶ煎㏀ⓘ䆛थ䈅嶨߆畳⽩寫♁罍沪㼗ᰉ௻䂌㋩岮網篪⾗泉㺷㫅晽Ɗ⾱䞹磟䯯拣戒Ẽන⍔宓淕ළ䅨ᓰ㿃羌ȳ榝य़◄䰎ځ畨ᤫ廀焖寝庚井ᬕῶ㏈⾟ۆ嶢ᯢ໺ㅉ㴍㨄䎽ྶ἖䠻⦰峣♿⺬凝ܟ㩆ᾳ槕ԅ哾傶䡳䉼峕榆狱ቸ䮗ᚈќ怑叵㹑䡽ַ㎕搼ƻ寂烽㚳ൠ୏矬嬇幏⦅筽洧匕⤎盰㯊瞽໮ᎊ᜸皈巪ෂ搠▫曧┚冾燳农㴖ማᥳ柼䶯ᰢ㶂水ᱰ棇岴䤺禾熕㵫䖳珢䬥ⵋ湅㟰總⇫≬ઠ兽ⳋ㉼狧○䯬嬓ۼ復㾪搁牫㲶⍌ᶍ㳚矐杺Ƴ涾笷ᝲ彟冦⺵厍璷Ȗ㐼ၚ࿜ଘ㺯⮴珨༶犧℞㸵絫灼疸᜸䀤岔狸㙓⮸城⵺姥㯲愌㷫㭷ཌ剸珺ᦁ䫱幌Ḓࠜཙ漙㡏▆䡣ʶ愭䘌⋵㇋㝱ǲ毵娢ධấㅠ翞徍ဠ㭎伋屟妁勱旼⣦噰槂崛ƪ牅窋ᮝ囍穽嫘ᦞ櫢ጇ䯵管⻨ṯ◷⅗⎝徶䋕縏孺㛋ΐᘛ᷄牊Ⳬ樋弰瘵佣拫㇍ଐ漊仸㬒ᵱ殢凧⺔岽㍠㪕皋姶㨑ٺዓᲄ䫱㘖櫈ިำ唊厲揶䌋㾷富䖉硜ᇒჶ䈈䏌埽嗤ᣫ夃⪡䪫ፇì愽㝞溟䬀䨑⮚ា佯ᬵ㴽ǰ♃㦂晍炿㥑᪨䜌秖㹊噠 ò剑य‣ฟ吉♻俾ợ㡦摱烋๛撎⣺↍怸䛷㇩獢㪞砩嫃㱨抹崻ٗ㴩᣺倪梛䫺ෞ␌㛛佧⌳㮦惉礻ㅖଈ粼ਯ!ᠹ⨉ፈ曦उ寳㭜痤㮨估〣㱧䶢 戽炖珈ႄπ֠ɜ᪭碨嵠ṁͦ堨簦?橖獇憕ε䎪ㅐᆹ潢ա憌䋼䵚冑✚↡⭆㝚俉夵㲆曠⺻仆ଋ㳸ᒧ窢⫴䧉⭂㞌₅帓㮆೭琠⿠湀㱢碣然朗࢟࠮㙆⍙彌ӊ抠㮻ᩱ㾠̧攩䮖晟䷳灡㞷坄+㧲ᑍ亨烖ઢ⋹㇝᪑䞉.ᬥ㛒湅娃㙐媍养֔弁䆥ᣛ䊂哠稅宦⛌ⰦƋ㘆緍慻杠嶎˻䒡咒⛠ᠶ§柢↥墫㸲಍圳男粬㣼淑᝵Ꮏ㨉痯㟔氲䍠࿆玉嫻⍖Ϭ⃢㠂Ḱ䓡偽導倶渽妰࿶糌㔻㻁䆍⻹梩唡༝㑝䠳N潽夻㮖慭䌽₇䪎Ⴜϝ箅眑ᾝఝ杒㠳嵴ᤄ矰ៃ⿡妎䣿ⷖ➗⡌〺㮒嚖溙弧㿖濭呛滖➎樻ᷖ䞂ቐ渞㮗㚙⼃忌㋆檽卛≡⡂〣⅖箕壤嶺㬪痏䁋巇㠖穵壢斗ഏ᧾淑玕囤ᶣ㡼瞮湕宧㳝㴍䃛ᯖត׹䗗㲌⼂৭㯴盅滁ᩤ㩮糦㷛䦖ଋŠ穝䰵㜋䨟容ᵝ濵᫻㈮疽廛ທᶎ෻権熖㕏Ī䃭Œ䐢ࠒӑ妃纇ी礦㝻據༒᷊ࠧ 䐓如㴪༤ڈ璖㩂ദ樣侟Ữ䐠ဵ瞱氡ُ㹨棰ᡁ጖⤍ヾ㟒ᔶ堠┄㰈⇥ĺ墔Ͼ範㶛庥瀡຦㟞➈⼖᷾␉ذ䶫倯㸎灄⻀䬡㌌䧾佻ᾁ2嶢䡿㚞沱孷㞶痄㋛丗㏮痻淓玓伔᷈箫ゃ涯ίゾ杄ሃࠆ➭ιᢡ侙㶈樆筨盻滃嫧㚴粍棛樗ज़矺ϔ➟嵦䶭㬻眠᱋唐ା繝炨ᾗ䊏⟌䂕㾚Ȅ涽㮀睫涧岧㚞擱璛䠡࠼濺稯㺅Ỡ慔箌䆿潴琷㲮澰Ⱡ墡⒠ᔡᠧ⠱ဢ側䂩ȃ䴈ӏ㽞榴㧀䭗無㴺ય⾊滮Ḕᮘ盥桀㹀ඞ昣棃㦗攬䑛࢚‡⺦⌦㞒潯⾰繆淬绐启琏笥稧ԩ㻮击ᣗ䅚⇗弋㲮繍䊀朗抡怢㢩␱㻻Πࠪ䂘ờ٧㷈ર␨㘮ᩃႠℬ澌漍᧖ࠟႜ䊯塞樠ˀ濠氽粦秛琰㻮䐭⡈Ŭ潃彀禎抝䙳塧࡬呜㣠徉㻾ทፊี榺ͨ磁瓁漛䐠礿甾淝⎝⇻ᶽࡴ眭Έ㶬ு禚忴̮氽Цᨥ㟭䇶㸓޶໭͸㪨砲Ս屧朖瘼ᱛ⸢ㄗ⠴Sݗᆕų弸省曠㓧য㴨托಑़ᇴࡗݱჼᴊɕॖ毣嬧グĿ䴢Ғङ伓㷵䝞䂌ῤ㣗㔶甭䂧╗㜍䗱ᒚ⺃ሓ帉疯ี楷热q箉殃ྯ⨼ៈ咚殚刓弽ݝ㟊㩔㵲㻱磣椛ㆮ଼瑥Ⲕ稹༐䁓⁮䇞湲ߴ㳾篭礁ጯ紼ዼ璕㄂爀推Ėཛ潗徐緢᤽䘐ᎁ䤎粻攦愁ሕ掠㏗໇涗⬷Ⱁ絃䕀䲮‼޽粐坠䨫ᱸަ㟵氯ᰄ簮毩嶐秠栠ʧ₢椓8ᒐ]䁧䆚ḱ䙠ᠴເᰡ勀敛㒝戰䀱၅✥䁵ᷠޜ້愴⛇㥯အ〤堫尷⨌ゅ❣愭Ჺ䖣Ҟ練඀䓶淯揿啕Ⱞ凸౥掍晭窺ǐ燈ḽ䔠䯗䆼ㇸ䰬ഇ价ከ䁂愗Ν嬥ઠʩ䶧穦佣㢦渣氦ⱀ偣烤䅐$䌠ॸಠఠ⾖䈌ᚧ䱁琻堰げm緰䃨Vಔᱰ⣨⫮瀠搧ਠȦ㰫堨Æ䃨ȺӐതᇦ੻ˮ⦏㭝皞ဵ─偳愐ℳ⎲㤤㩙沠₀৯䛠ɦ瀤濪汗ࢎĐ∗䁼㺼玊ᮨᴇ旯徍⧠⸧熱汘沔朤႖䏪㽬͹窐⮰മ⺿䔥窐琿槲綿䱂£⌢ὸ㭹撓䷈㭡ƣ᝞⸡㐽娇㏞枃伍Ŏ㱭Ѩ᠓砷㭡̌㔡Ⴁ&糶␱❷伎䎠Ֆઙ浦Ᏻ涗־ϻᜨⰬ姾䡰᠓俘⍆㹢ʀ๥䠠ᛮ࣑㑥儫崒㧧䃾䓄⼋⍱㥣㣩犝䷛Ŷ⊽Y㰩堽ԋ㇮ᜪ疃̰Ԃ灉楣殃䅏䉿㛼«Ȫ⧢㏶䞆丵ὺ㷔獊཭燇奏㊽䠡檒樦樞叛❦丨抺㣲籀ݰᗇⵎ䩾欣榘甖积厹Ď仠ʚ㿈絳䀸⢇⇖㞌⍚⫝ഉᇻคި⟤屉㵩ྴ໫䡇㱡瀢磟ᑛ猅乖下焇愛澙ز瘑糥朽὇籢⥚䀡ጘἕ䁣➶Ų䏤ŔӰ̀䊇㠁ᘣሢ₞㴮䗶MႷツ幪㬶൉瀤㪷浮繿㴦榓⤯扑3⣲ᜧˀղ㖹縐ⲧ൮畽㕘庘唙嘄ᑵ➻俏䆀Ɗ獴ᯋ歷㻎⚼ۛ᪜ᚔ旮䮹⠶〆巩㱒熉擫卷㍏皿啙窥㌕槭䮠堖⽡ἉᲦ̅猽宷笶沮䈤禐箍刼ⷈ坉⹄廹㵚簵渠⡷䓏佼拝▐北䨗䠨ᣊ瞝洪㳩枴࠻䭛⫎㉿ठⶑ匑嗾叉埪⻵ 㶦緉榋价ᗏ晼ᵟ⶟⬄ж母嬨潦帍㷡㔉杤ḇ㝮❼䅜ښ㞜ᨙ巋垦拹碙㼟㾖抍䜷䂏ᷭ廚֗ਫ瘛䨐㝽䂶溻焌笸๋濻ႎ䔼㑠妧ԭᗸ厯䠲俁尹㢊翩挻扗㇏⩼懘涖䜆ⱁᮣ➋⻴席㽔粅悻䣷ᶎຼໜ咒䞈瘇ᯏ⟴漼廳㬬秘ቓ攀⚎卬姝ௐᖂⷰ寷垴滝Ო㨆癐䏻哗翏ᔍ䀧ᢢ᜛㻸尉田ㅣ幕㸯㔭曋廗祎䫿㗛媒包෦宥Ⴊ⽑弳䀊纽惻旇⎏㭼ⳛᮚ殜丑殯❴漙汽㳴ଅ憻汞枏再ᥟ㆑掊Ḛࡏ㠅溝従㲰碵摛殗ℎᅂ…ォ礔ⷼϞ᜽侀˯ᮮ皢ś屗┏䛼叞⎓众ฆ䰅㝤澕忋㩾璅罛暗ᖏ姿௚ڪ⼊淣䰓埮⿋忳㲖縤་獗ᆗȿ㳛ீἜ㸟䰖眹兛彏崾硝悭氰ㄎ䊎՚ᒙ缆ᷬ宥⢒瀃忏㿶缭溛剗ᬯ௿痟⎜伕㘖ᰉ瞈瀑徏㵾窍怳缗歏߽仛潒㼜䈕毦㞷湽彿㯘灊瀛勗檯俼磚瞞犔䏥ᶨ䡐ƃ˶Қ㿩繋夻捖ౝ怢ㄚᔚ࿌尉០ḵ崭㹡炉畛启䗎嫿䂚掖土䏾㰍埐Ṅ㲳㱚羙泛恷殏ᗼ炙垞㼖瘝毶㟭濸㺐窘燩箫澠㾎Ď璟熘犈桅䰱ឥ࿇呸祻㏎糫噷ᠠ㥽狜䰀⬇⡑⯜ߺリ岻ӊ琣檛䠯䔏䍽ᓝ疕✪崇Ⰲ⁓⿊淕㲍Ճ氧滷唏抦⛚撮㸦䩌殸俈湓彍㧾盝橧朗᤿扞矛ℜ甃З寞磶⿼݆ǖ粝溻浗ി冼ᡠ䨱ⴆ呂㏌䢉仨ǆ㷬䦹沠ी峯禿㢦憗ᾍ籎䡲杻㞺⇪㲌粥璇綇䫯晃᭝㚝␰ק㑁杻㚔氮㰴೓械ᠷ㇯⮽ࣘҩ̛㏨ᇽ侻἟ᴌ篼秙砓眇䎾杜ཚ㨬䈠ᰧ➬捥ứ徴祒ڤ秙䏷小ग़沚淙䈗淵ߑ䋿ṟ屚؀ࠅ斧絛猸஠䆚⮞䬁搖⯼堙⺁帵㤑籂ប㞯૏㑢⟘㘫ਖ㸐⟖埁Ἰⶕ㵩申溋䈯ľ奝৘┟穉ᐕ灨俾䇂㻎䗩癃烛簯¿᭾ොछ匕Ϩ㸔ྶ潪㾚㩚縦᫠㧞榖殡⪞愓⨁減䮸枭 Ṃ繦粹怨䏯ঔ妼窚ሧ䴄አ栂柣ἐ庬窉燢ᚇ标డ卟㢠䴒洘䀻㎤倽亶㾝帼竓翇愇᭾宍㚟ບᴊ㨞柹杧ὠ岼缰໙磰㧯潿㮼㝙崔㴞琂灼搣矧Ḻʇ㯓磳睏抾˟Ḓ㊣ᄳ᱋矶看ರ縥盽祧䔯⌿罜޼䌖㈂ስ〦宀弝澸慍痣竁矀㼾壜㊘䦛ማ\"箼㟰ẹ㶇㧩罻潇䆗盾峞䧘官列琟㠟ᮩ徥㳆統煋漧嶗楿嶾斚ࠨ⬕只㎳枽ṵ㴆㭵石灄ᆇૠ▼疟᚞ᨀ毾熮ࣦ怕㽶㭕熋旰➇湀᭟Ûⴕ㸄㨘௳侔⹀峮㧼程氓䬇὿坝ᾜ崘ฏ氐㟛倍ợ㹜箭紓慗激⓾⋟欥䆔績ؓ③䢮思Ύ҂筼怫㋨憾 ▽笁䟪ཨ៌♈࿿࿜䣛䀦⌖峵㇔澭湓㲑峍瑨᠇䰗Ⲯ挩⤘ও尩唐᮱瞁⺸縐䑟㬫槧籏圾狝૙ᖚ䘁㨙⯚塍↋㾢䛥琳斋䡯आӜ⊚጗☄䰋៥㞲㺗干確珅炷佷穾≞೛㜝䨅䰎⟄င幭怍㪙瑛楧篷獟ල࿟ଟ㜒㯦多佼㽾Ɖ炧熗勏㺰⯟䓧⬐ⴓ㰏䢍瀎䆕㸎绌碋椗槏禾䒣侞嬓洅㐟㐛》 続翝羧憓吏擟㑾匚笙㨍㨇瞿朡徝䀎㢷⮓礓䞿㦂䍾⚛戗渔帕個碄㻸山祳㸱禯搗᳿ٜ䋟朙䧩埧ဍ᭢念㽠˿㸝瑫祣ぞ校笙䲒枃ᗥၘ⽎ 帑繥砨溙傿Ἶᣝ䔝喛伎Ᏼ俜⽒㺄ⷩ竳磇扯䝏࠾唃唚䶙名Ꮳ៮澚㹰㹨納璇斛䦿礿曼࿛猚ㄺ旿叅ၖ㽩෻㳚筳橷䍯᧾⺟枛㨘嘐ࠒ堎俋忚䏎糵痛筷恿巾㍜䌘ἔ㘁娌柳漫Ὅ㱾砬ࢷ濃䇯ᵗ㟟ᶘ㼙䰚㨚⿷潫俒簵耕縛抿怏ዟ℟疧Ẕ䌀氭珇徏㼿Ო緋硣絗伳侾㵀䜛ฒḦ䠅߷矣㾚繶ࠋ爝稠᠗ῧⲞ㤏璧笚௠ߖ容⿆籂箽缃息垯◟棞䔝焟爀砑倂〘庖糄篻纳綏乏ⴎ檝Ⱀ樛尜矮俭㞧㼄㿻篦绫惿尯卟䂟䴜༚⼎〇澽ࣿ刑ᾝ絞簗朋掿壮䵝岚⚛梤ဉ珯 翜絣簓盚O妇揀竜⚝ؒ䠄篤⿥佽俑緺秧羯稗䩿㝿䘜㌚亖⠝篮⿀潿忿㴞籋矲ᣏ梏夞ၺ煥㊩ฎ਷瀸澧䅤䅿巼෠ᾐᘠ弟䠽ࠛ嘠洎P翪弪ὔ⽠Ι痃添䜻㦟姟廝刕攓Ꮂ翞矝؞␜䒔ഈ֯倗樋尞砝ᒛ༕㠉ឦ漥ᾤ㳖紱礏筛瘟㙾寽帚㰗弞ᯠ矞⾂徭榤䍱皝橷紟ᰎˍမૻ奘⹚堙ዸ޺%砚祘ᕛⅡ怢⾡ⲛ㹛䨸䕘急怦ⓙ候ᔙ䦛漛柚ₛ瀘ḙ’瀛候㮚瀙௙䴛ἙῙ゙缡ᕸ䡙欛ቚ⡰㣛‧㯻⤘弚䀥曻՛栦怤ࣸ窘䠢䃁ᒣᬙ䮚䇛䲂㠦䑙㬘斢倚瘙殛丘唘⦛ᮘࠥ⼘Ἓḛ⒛㮛甘㸙⬘䪙䠦弙໘⪙縘纠俙䀘≡崡КⰙИ⺛甸俙崡罙⯚㡢嚠㍠俛⸙㡢彙⯘ẘᔠᐥЙ媙⯙ဥ⾘俙ဤ•䪣Ⱔ≣ኢ̠ᔠ㰥簥怠ȧ㰥䄨俛簤ᔢཛ羙⯘紡ຠ俛㠣㰦簦榹ሥК咻ሤ瑡䈤㈧णㄙ怡ᰥ糛䀘䐙娓ȓ䐚枚崘ᖘĘ尙㪛㢢喚∘㖙ᐙژ୙戙君̙᭚㐘ሙ᭙刚⌙⶙琘挚䮹挚ఛ㈘ਘ䰙皙䰚䨛㶛Ⱊ羚氘㶚猙冡ᰚ⨦ણᨘ䯘庚⛘㨘ᯛ欛㨘պЧ㠥㥠㤘嬘堙ؙ椘޻㘧Фࣻ㠠৻傣砙ܚ㤋严㻺⸦⇙倧瘚〥༙变㟚搦㦘漚珚ࠥ瀧ࠦ㸚䠦嬘䀚⦹⯚琥߹紘俚綠Ҹ俚次䀢ᑣ嫘俙潙Л∥⥘俚尦ਦ▘滙⠦㨛䤚㘤㣺渦᭚ᠥ吧ᠤ౺㊑焧䱠ࣹဧ䅚㩡砥੘⤧瑘⅘ḥ䐧䔛殘㜚唛␧倧៚ᮘ㮙㸥漚㤦箛⠘ⴘ⯚ᱸ缛儧ਥ耛࢘㣺椧ᴡᩛ瘥㧚ล堛䲂┧椡ᩘә硡㡡⸧ⲙ䓚唥Ϻᘚ✚ᲛᲚ嘚፛朚䫙㘘䔘殚ᤥ圙៘夦Ⅳ┘㫘榛攚站焙ᴠ琠慚ⅣႡᡣ䜫搥ⴥқᇚኘ渘丙渘瀦㊛ḥȨ̰ᰤ縥礤娚禙吥ⴛ䱡㐤無Иⴸ䰧䤹⼡⯚ℤ≠ᴥ⯚歘ሥ撁⯛ᶛĤ杘Ⱖ烠ధ䰥儧洙㥋ȓ咢០彚嫻挦ጡ甸矡㩢畛⊛標査㠡撀殠拡䘢㈻戣欦坘猧Ⲹ煀ห怢加⌢ᥚᤊ⬥宸毹ᴘț᪙Ș⨦卙標冡㴚窛樤烛級戚吘㡣君瞙査መ㨥暛䶛则⌚稦涘إ爙اఘ猚ᾙ猘䨚嶚᝘☧⨛☤徚春ᄧᰚ獂ࡣ䬙ᨘ䠧Ⳙ欙ℙРმȚઠヘ᷻ຠ眦䌢橣㜻㬢刘⌘湁䔦拸㣺硠攠纙ᠥ攥䀦㬙㔤ࣻὠ㽣䘛怤ዛ岹ゥ䘛䜚倧䴧候㴥〦㸥帥ࠤച漚帛̦ઙ縦否嬛否ᒛ弘͛䞚稱漧㈧揸偡沁⯙䴡㏻䄤倢托ዸ俚ἡ匧䚻㰤ጠ俚甹灣爧祘俚兠尤傡尦Ⱑ煣ᒦ㰧獙碤紙⯙㪘ᰥ樘俙䴠㴘ᒥತ≢థ⯛༦猤ତ琥Ⲥ➚毘㖨䨧ᴚ朧斛␘ᘤ㍛ᜥ垚圦ژ吙̛眧娤䶛₦༧㨦㈚澘ఛ伥稥ጘນ⼥ਛ嶛ἧ⼥徘嶘氙猙⨘弧昤ᜤ尚㢤㶙⎙㰘㊥ᘤ禘墥娘͛庛㒘哸ࢦ匸ؘ傥玛ؚ㤊䪧䘙ᛸ⤡☙ᆸယ嬻彣◛㢘ഡ㤛甦礙嘛礚㲚᜚嚣Ԛ粘䢧夥䢤ᔙป䊛紧ঙ业ⴤ⸚大䛛⸚会渚⚤⼙㸧帧帚帧ₘ礤ચ縤吥⌥ᢤ挤ಣ䠥Ĥ琥Й㌤≡䚙刧⚘Ⱕ䠙Л㒤儤ᅘ儧咤≢璤ሤ沦榺庥ĸ䬧ᨺ㺤㢥ଥ⯚炛匧ᬤ俙㡡†ᜡᒀ䔦成Ფ朦␘ម搛ល搘圦紙圧ᐘ㜤粧粦ሚ眥䌘ʥ侘稦⾛琙伤ᶛ䊥澚⊦徘报⺙抦ద亚እ㝙氚ἦᰘ䎚岥佘僚ᨛ⽛㼥໚缥ત᠘哸媦᫚ؚ⪥ฦ㊓㦤⋚⧸㑣匢⤠琡ᢢ眠粣⤦⏘䖥⤣䖤⤢▤⟚ḧᤤ暥␧〤搥⢤⢤㚦梦礧ᐧ礦゚ħ㐤䍘≠䴣咢ᄧ氩㨥璤〣ㄛ戤䶦勘ધ㈦牡潪嚠淢᱘㒤ᚘấ᳘噛溧䤻偛彡嶧篚丒Ⱒ䤠ᕙ儘ᴢ䉚ⲥ⃛ⲥ⎦䲧㺦䉡控䐢刧ĥᎦ䬥沧䬥悥ᯛ䗺斥䖤▥⥚ؐ⪧嬙⪧岸怣㎧斧珘㌺᲻㠘᪤➹ᪧ䨹⮧翙媥䴧⫙瘘喦␧㴧喧夤悙㚧⢧㤤疧㮥疦⌥怙䠦ඥ㶤籙尧…৺⎤䃛⎧➦沦稱㙠兢熻䥙溧碣汘⳹ਤ↤㎤ᬚႻ殥䢛ṙ纙஥䘲瞦梚稲Ԣ砣唤ဦ昛侤ᤧᮧ䐧⚥宧䢧嚤瀛䌥㖦ᛚ㚧ᦘާᘦ皦仚ට琦匧匢㒤俚ⶥƧ‣d≠偠筙䤧群㽢ラ匹刦纤俚弤溦栘ጦ爥撥⒧஘兙崠眠ㅢ戤䴣䒦㈦Ƨ匤て䄥篺௸⍣ၧ傠〢リߘ䡤瑠灚嚠兣乙Л纤㒚ㄧ嘤栦Ớ᠛⾧玦द傤堧堛侤ᗱ確笣⮦╸㔧䨸䑧טᮧ⮚㆙ᤤ␦瀙〘㖤徥ᾤ‛犘㾦Ἑ㾥ޤħ墥慘綥ߺ‡ㅘ俘Ⲥ庤接庤接塥㞤焤哹⑧᠚攥禧攧䲹⊓⑥֤≢⼡硢⼠筡䑤狸⑦㤋履•㱥Ә摥烑摤⴦䂚喧宦徦甚㖦呦႙箤㑦Ⳛޤ⧛ަ瑥ម粠垤倢ឥ氥К索⛻౦奡Ø俚峡౤≠䱦䩤ⴹ性౤倢儥厦✣塤湘㘥⒁㘥᪺ɥ汤㯛硧तФ婧ൡச稱ဧ㠡䉣▥磛․٥ᖥڥḦᮙᑦ㮦嚤䌤ࠧ徤箚㾥犧ቤ瑥ԧ䐠䄦䯹眻嶥判⭙ⶦᄤÚ㶤⺥牦沦Ⱨ⠥㳙栧匠ᔢ䙤攧婤ᱥ傤ᔤ䙧⣚Ჹဥ惘澸⾥炥䘳ṧℚ幤澧旚宦ᑥ夦ᦘ执搧㸥梧㚧疤弛䴚墥㐦䞦䉠亦㙦控㽛Ⲧᅥ交ၥ亥ഠൣ牦੥梛筙➥ధ庤䭠ࡧ㴠簦偦撧Ӛ㰦ἢᡧ櫹桤䂡⡥ᡤ᫺䒤⇘ሥ䴣檻汛㠣ㅣħᥥ䀢奧奦厥塧缙捚țᲤ佘ᦥ搘樤∛䀢ᐙᆦᨧ窛ᨥ㜦娤⬙歙㐚㨤琘㈛⌚伦爘ধݛإ⊦䰚漧䦤ἦ昧త春⦥ၥ劧弤ᨘᕘ⬚犦怘ὙὛ䫣⬥彘⃚ᦥᶛ䰧⦧罙ʥⲺ嚘⊥匘䃛Й缤愙␚㼤ᨙ僙¥冢ペ䮺㞘ࣘ䚙䮠畦朚ᄙछ䣚⣘䉳⣘罙ບछघ睛Ꮉⱥᩤ┧․幧㦻⹦玚஧禧湤⹧獤侧桥獧〢ⲹ幦墚堥䭧⭧暸繥碙繥瀥♦Ť呧ŧ晥ᐦ㑥ᙤԤ咚噤慥灹⯘昑Иҥ枧控ᅧ䚻照嶛䲤稦戧曠ద⒥Й㈤థ㊤㞧沧㍦栦獤᭧碸थᢥत巺汢㹥睤笘偦炥此᧻佧ࢦ澧摧澧繤㮤㭦䅤箤㟛㭧⼚筤浧筧Ⅴጥ䯡੦孢ಹ℧弡倡晙別棛㈥榣䉹И丹篹⃤橤㢧⮹⯚∦ᢡЙქ䃤僤䈦⹥䀡๧❥❦❥ጦ稳侢䜙ᡤ᝛㈥潛ᶥ䴣奣㈥卛䣦⣤尦ᜡ潩䙙⣧棤欚戧।䝥健䥦䩧来੤煦䱦枧䱧磥慚Ấ㢦⺤ᒤ癤ሥュКአ坥ࡥ穤ਧ๦⠥㝥㡧䗺ᣧ睤ฦ湤ѧ䲃♛盛㶧㱥槻䮚汣㜢媦摧ᖤᑥ孤Ŧ⼙Ŧ䌤䅦疤㽤䄛㑤羦⓺⤥䝧ౘಥ倡㡠䴠ᔠ಻㈤ᡤႡ℥篹ᣤ〢㲡䬹⯚୙䡥兠㳥棥糧篚eầ‡∧癦接䱧控ዤ爛梙ᥡ䀠⹚䒥㚙Ⱕ⃦㲣ඣ剧䁧Ʀ咺涤烧烥烤塧咚ᓦ乤㺘չ೤禤஦㻘㬛䲃櫦屦稳絙綣砓偦歧䆚池㫥医榣㫧᭤宥䳥梧学⳦㭧⳥彥搤怛泧ᙦ᳦ݦヨ硚⩀俚ㅙ爥枙䡁℧〠丐੠å屧⾡慧㷸ᒤ⠛⺦㌥匹爥漤ጧ㘺泺照猦勥൤Ⱗ䓧㶧⋥穦拧䚺ⓥ⺥䴠ዥ判⠙∥ủ䚻坦猧ᝦ壧䈤ᓤㄥᓤ稙ͣ竧ٚ㳤ⓛ䢙嬙᫦ྤ޻⇥㫦穦䯻㲣䊣ᢛߚ殦㤊▦㇥⮘䉦䳧潧䳦ὤ⛧ὥ≥扦‛䧥泥㸛怚⓹䥘廥䧚峤湣䈫ၧ䙙倣Сൻ⭧ヤ瑢氢ዦസ㇧㈥䆥磧㈧皛㈥䩧枧棥燦๦Ȥ㇥⋧ᶧ㙤ȧץ产歘ᗥⶥ㧥⣧ӧ桥廥瑧⡤䮥孙䓥ᗧ椠෥梘灙潫෤㶧匦ᝥ⯙晛囧ᛧɚⰧ氥੧㎥煦烥䦚囥綦⹦⫤耛䇤櫧દႹ燥懧瞦ཧ⟊Ϧ㠛桦╘竤೦婠䏛㔦ᮦ䉦䢤≦ᾧŤ晧瀦㮧⛤㸤槧縦ⴚ䯚揦ລඤ㢥僥⯘䠢䒢ᶥä䃤ᰦᢡ㼠孛ᗧ嫤䴣㻻汚⾹盦稳Ⴀ੠ե灥牛᯦痦ᄧ昦ủ噦啧㷤㝧䬧祤␙礘憤䕥ᜧ憤㲦ᆥ㲤冧戙冥娥ሚㆧ㐚ʦ琚熦দ䊦㕤嵧ጚ捤絤昧畧䨚൧猘劧榥䵤斠㊤䶘以䞡⠙ቤ搡珦厙ㄦᩧ㝤哹珦୤ᇧಙ䇚⏧㓻㪩ߛ䏘昛த翦㤛ᘛ㤘朚դ窤冚㘛窧᜘瘚潥䉦ʚ༘洤⣚攘⚤ᔙ⚧䉤ᾤ带紤ᚤ偄ᴧᚦ⢦⛥晧扤ᙥ㏦ᢤᛥ͛ට枧ᡢ挢嘦䋦Ţ䂢ᶤ淠䒠桅੦哦㌧㽣ᴢ涠產ǘ篥↙㋤≣ቫۢ戦擦ᇻ秤瑣ấዦӧਚ⑄◤㺥巤Ủ祧⫦ῦ㡦⇧嵢䲩⧢禧୦ᱦ宺F祘ᶥ⏧砧ཥ瑄✘㪤礚望㪥ദԙ⁇㘙ᮦ繦䛦悛┘句⳦ࡅ⧦泦ብ㑧曥˚Ⅵ瑄䞦ߧ䆤ᴛ➘եᲦͥ媙俥䈙䕤ᐚ㲥㖙ᨦ㜧交៤ᕦྙᕤ༧ㆧʥ熤㕤ጚধ㕤䦥䘦⻥㌙Ⱊ榥嵧ἤ䵦劥剧ᵤ柘♡㼤ᢥ໙Ⅷ䫣䭦ლⵤ㼦㮹ᖛ¦◺ᲂ⍤摳烘汀⇤㣙ె硤ཤ㩥ཤ揥瑅摚挧瑅੘壧沛F㪥䱆ത㘙窥漣⁄汄孥汇䂘᱇⳦句㤦彥ࡄ筥居筧㸘缤䙄籅纥⫦䐘Ɇ䟧㪧䟦䉆䕧㍘≄查≄敤扇㜧冥⚚ቆⶤߧ埧啤澘⼤知㉅略ਘ⦤㾙⦥൦੅☥榧羚⹅䬛ᦧ㌣ⵥ曧坘ວ絤¤ᖚ䍥፠䂧ྚ៤僘₧䑛䌚ʦ悥緦㦦剘䙅忤ྤ䭦池欛勸砠ܛ☘燧岻簘৤癢甤嘙㪤晆窥漤ڤ圛䙦孧Ḧ噇ᑧ⧥㭥㙇彤癆㽥癄㐧䥇珥ݦ塥缛✦ɇ↧Ș⟧⨧⹄ᆧ窘ᨧ㲧柦兇扅眥扆幇༧幆挙剅ఛ㹄牅⑇知繄൦Ň࿥੆俤䩆䃛ᄙ灺㍧ມ僤䶚ᾛⅇ䴘楇浤⑂彛嵣彛㬡僤ῤ㡥乥⛸䕆ॄ䏦嬸嵅․⹤孙䞠惤⽦竤揧‧䍇ὠ値憚♆䱅䁄ⱆ⁇晇ⱄᏧڥᏦ䚦扥̦居⛥祄曦妤᳦ԥ抸Ꭷ摄兦䑄㑲䫧ԥ䬥橥㩄睦咥捆⍆穇哦㑅湧ས捅Ⴀ惧ѥ፡⁥٦⑥筇渤♅✘䁄ഥᆚ晄奄ᙆ㍄♤噅㜚᱄ࡇ另୆㏤Մ慅Նᒚ缦⓺㩢ၥКⷤ墹К次⭇䶹ᇸ俙尨佅䇧ਤ䟥䨥朤岧䅅敆樤╦≄戛≆冦啅粦商㕄熥㈘㟧熧剅㕦⼤繄ປ䰛漦࿦䵇ኧ䵅䅆ⵄⅇ橄妦⩄㝄็硰ͤ憥ᅇ䍦䂥Ṅ୚ᜢㅅㆤ吲㩆煇耘㣺⑁⁦孇汧孆㓧䲹݅基᲻෤݆̈́㤋⣄࠙F䝅♄卆❅冚䴤杄㥇汇杅噅᱅ᝄ屇箤䡇㾦㱆䯘嵆ඤ嵆䋤¡㯦充И⁧ᄧࡤ擥⌣ၧࠢᓄᰥ㗧դ䝤眢籅歅ဢ↥╅䟤故潇岥樦湇὇湆彄㐙៤幄啥㕇㽄㹇挙畇তെ䦧Çບ䃄䅄੅⺘⃆樘尘嵄ᵅਚଣႡᨦ˅ᵄ䓄䕄㔠ᵧ䇸͇昲˄組ᩧᑇ巛䓇ࣄ湦䣆㩦汣棄⭤㵢⠙⍇⏦ဢ䠛⿧౅ፆ䁅Ɇ卅晆奄恆汇০㥇㣇㥇獇᱇呧ࡆ坆槤剦ݥత绥㋇⒤∙溦᧥昧榥篦๤溤痤䭢㯥䝥欢ଣ绥䑇䛆⟤璧Ƙ兢䓥Ấ曇产⛇㠢䃃㫆㋧㻦哅ݥ囆ᨤ咦曄秧䐡⌡晛⥦̠໇楦䲤ᔣ竦ᥧᨻ仇粢怠歅榘哆囧䥄ᔡ䁤פ࠘囄亥Ệ⼠㊣䲧㲠囸㷤⢸溧擦稳瘻㫅ൡᥡ羦囦ጘ俚䴡托ⓥ盇᚛廆㌦ᶛ汛ᓄ产ᇇ㛆⇄挚リ㓆䋦绥睡ߥ橥⽅絡•戢簡ͣ嘹狆䠣䋇䨦䀣ښ⧅濦专㻺᱘浆㋅䠘ᧅ䛇ᧆ⧆⭙⿧ၘ㚚⿧࠘歛㈚喛䉄ɠ䉅⃄級ᕅᆦ扅彇⽘㦧烄哹㧆͇穇ᑘ秄ࣹ⾚棇⥇㈚ፅᣇፇ૆壄䴦ڦ恆Ꮴぅ㥇♦磆ഛᝅ嚦᫇㏦䭇ៈ摄爛ଧ滧照焥⯚擆૥洚橤瓅৅Ʉ⹅⃇潇䕤◄㞙╧ᕄ娦粦ⳇ眦㽄剄罆畅㹆᳅抧᳇䘥峄ᰘ㳇氚㝚䵤䩄壚壺櫥⛻㈘㑆ᇧॆ婠㚛ѥ奦翦ܚ籧岻㰧奤䝅甦痆␘䫅❄㍅১偄၇⫅䷆ᝄ⷇磄ቦ曥᫄噦祈˅Ⓞ⤢䃤䣥凄婄ᒥ⁦㰦丐擆⛣巆ᇸ燆෧竄Ⱖ嗥㊦˧旧ំ睇张ệ篘㟅К㥧㥧㈧䕄ㄧ㷇╇朥緅ೆὄ䳇圤彄啄ⳄㆥⳆ埥幆泄畆㹄㉄Å᳇㉄࿥牅࿧䃇峇叆䬛篅˄৛眡埅浇߆熧⎘犥旇䔤汤䯅哤䣇珅㑆碸悆瑅⸓ᅘҸ㗄㹦ᜢ̢傆ᣄ毅ૅ毇病ⱇ壅ᯇ恅帚䷅ὦ櫅磇櫇㙇㯄淄緛䴚䂠索䕆嫅⯚寥䛇篥ᡅⓅၦ癥竅็様ࣤ獘䰡嫚戢⋥籇ߦ╅乄槇զ೅⟧ೆ◆查⿆䏅扇彅ㅇቅ啥ῇ泆揄嶛揇忇൅Ꮖ⨘榤俦⃅ᖘ䋇Ⳙᢅ栙烅₆Ⴘ丐傄䙙ዅ୧悄㭆ل沄ထṦゅ䕠᚛傇ՙ岄⤣创㗆炇䝇嘛᥅壆හ⫇ᯆ䢆寇䢄ӆ祆㯄᫄梆䡆淆淛Ĥ篦竅㫆ᗤཆ漡Ⓞ࿆䔤ⲇ悤忧㲄⶙珄㿤ᔧ犇⤠㷹潂㲇緻暁粄᥇♄❅ʄළ奅ළ㍄䷄⊅䧤⢄㯅⢇祅抅Ӆ梆䯙䲆䕅〠倡ໄᜢⵚⴺ猥ᥣ㩙໅㥡滆墇實䒥ᯥ⋧ኄ戧柆ៅ盅㊄↥࿇瓄俆䬛緄湅撅湇⍦ᒄ旆濄⏇ⳅ㽄䊦罄᳅㒇⊤璄Ⱈ䵇峅ņ㳄翇ੇಇ୅宻窆拆壛拄㣸㯻䪥硤㓦勆婢纄ࣻ怠⣥眢䯆⥇⸧த⠚棤ૄ病炅朘ࢇ卅ࢇ奇ᙆ熘彦宛䷄梤抇⢅庅㽧禛情慅仸⮸琤䦆䲧习琤⦇ụ劆嚅㓆㷆ဢ瓄⒄潅⒆俄撇俇皆䳆຅敥䏄亄㕅亅⏅泆ؤ忇畇㒆繅溅璅⧢Ẇ叄標弤斠ᩄ情ⅅ熆㝆嗱჆¤Σᅄ婇ງ䂦ツ䠛テ矠ᭇ䗸憇䆆悇ዄᲅ䣆容ඇ娛ѧ硠˦䙇⟊᳢涅憇粆᥅檄⁆䫇❇ࢅ䩄寄ㆇᾤ祄ୄ熅㪅熇坅宻ᖅ抹䦆榻䎅Ĺ⦆榻⎆唀㯦筙溦ˇ㢄嚄ᒥ曄㷅祧䒇⽅ե䗄皅俆χ√⿅䳇⿅䂧㬣៧ᕧ濄泄⺄揇օ揄溅䖄䃆㿅䃄ಅ㳆斆䩇ᔙⵥᖄჄ善ᅇ␘僄兄濇㖆₥僇䮅杢烅ᑅ組汤涇潘䶇沅ઇ䲹➄瓥㠛繠巄⪇䲃㠘巇⯄檄壇檆ࢄ䊅ᙆ⫅㣄綇≧寇ㆆ㪅୅惄㱄ݦ祋篧竹ݦ֛䄚〩尦⌢瓹Л繢产历ᑆ絇㏄哻垅ࣇ懥ॄႆ羆⸤㷻乛㲢㈠崠固垆汣犢紡䄄℅揧⮛楅䝄嶆ʅ嶄ᯄ内᪆杇冄⧥獅⊇綅侄均㪄䭅⾇៊ƚⲥᾣڇ匡渐త⚇ⱙధ⚄坤ᚅ⯛竧Ⲅ⤢㊇็㊇䞇㾆Ⴘ愆▧䄆ⲙ沇忧᫧℆䄅‣礅䆠㷸氠Ù℅ƅ┄炅㞅痄瞇ᆅ瞄䛤྅杅྆瀥綅櫆ᐦ΄⾇熆ๆ⇅᧸瞘Ⓟᎆ厅盅惤瑢ୠ䒤⽆㞤犆㎤礅攅ᗄƄنအ秤ࣸ䫛㋄ె婠㴆㞇ᄆ檆億᜛億唅澥䊅⫄㔆焄ቧ焄甇侄皧अ㐤䴡ݧუᎅ亦⛅眧௦ୢ兣㈧毥ᒡ䰢兤乥㤇緤Ṙ濹ᴄ勄崄䫘ᗲ↙涆嬺⬅ᶄᔇ炅ᔅ䫆ᙆ唆䌆྄焄㤥焇㔅ťआ⾅㐦⎹慡睇㓢⛇嚆㝥洇㞥䗰欆ԄĆᲆဢ⬄әᰑຠ攆ဣ⡆䜛攅紇㞅儇ʆ᪆䊄䢅䌅嬅㮦⌆㬆㭧㬇甅仺掇䐠ㅧᨹ伆̠⼇猅㾆ଆናᜄ㧚᫥枆婢ἄࣸ媥ెᜄ㼅浦欅圆ᔄ㜄᪇䫇瞄嬇唅眇噇䌅䌤祇༇΄ᧅ浤ഄ⡄㙥໤匇篥包㙧ጄ㾆࿆㎅䁆緆玅妇玅ᕅ查ຄކ䮅濆咄伧咅և罄䖅殅ÆᏆᮄẅ䵇Ẅⵆ䬛斆⽘⩆挆浧娚㺅㏇漄穣㼇娘䬅䶆Ɔဣ稆ₙ⣄⤠壥㼄☄ॆ紇ᣇ缆̆㜅ȇᬄ眆嬆獇嬄༆⢇⌆अ΄Ⅷ⬙㮇䡅䞦囧慤㢦包厇㗤܇哄ᑆ㈆䨧㈄ೆ妄䗇⟤㦆அ㦇◇ਆᕦ亄⮇了則῅⨆殆畦樄േ繆☧Ꮕ▇牆翆ᜦ娇䩆惄㨆慆⪚₆犆Ⴛ彣䙆ઇԆ婡ᐄ䙄ᗳ㘑⬇䨹㐄姻ኡ䊹䫺揠䰢偠禺懸瞻懸ؓᦻ紡㐆✺憣╒༻ᏻⴥဃᎺ䜇ⱦ犺琅ᇦ㊑㐅䪇ᏻ㐆㤈࡚枺挠倢ྣ撣琅䀢ఇ奣ఆ澺人淤䜤湚ᤈࠇ෻䰄忻⡢ಹṠආ犺᠆㰇䲀ࠄ⬇䳛᧺ᜆԣ砆枺栄怢䜦寋䜧ဆ粣ࠅ㪠滙በ㤠㠄ἑ〇㠆污ဆ൚ᗺ᲻傠ᣆ㴅ਖ਼䀆楄ᄘ瀇憡᠄ 射獧ⲹ耆治✄‴ᗲ䀠耇⟊怵䩙䦹夣㔻់䡚䜣硙ῦအ❚犸ဴ௅㴠ᗰ瑡怶嬺࠷⯇加䕣⩢劣ᴤ㡚ྡྷᕹ瀅樺⯘榻Ԧᦻ俻䠡ᐁ䖹伋核⼉⨈䀸樈卺瓂竣⡻ۻ刪形䱘⤻ݙ斋䄺䛣搅漹ᕘᚸ䠵瀴瑠࠶࠶ᜇ෱ᶅ䠵慣〢⠵֛䴢決㞻Ţᜡ㡣戢╘筢䰄㔸㳪ኆᠷЙ⠣ᠵず䀣ෲ氇ࠊ᠊䀺к䉻砷忢з䋻з෢䐶勀槪␵绣␴㯊搶һ䠣搴ႇ෰ᗰ 䤛珼䷂૴૧䁔ୌ泈ଓ汔䶴尬଀¬୶䄠䅩䶊෬௮嵌ઓ̀䵕ⱗ呠ǂ਼ટ◅⇰撢ⴃĘÅõ͇搵Ԉ⃣ㅂ஫৲Ԡⰸ֦▆඘ᴜ૖ⷦ儢୒䲍ᰶ䴂੿獺⇂ਵ栠$ㄪ挩ጫ焫搫ᨪ〡䤪㨫⤫稪ᠡث䘫夫⽬易䠪ప⛢ുᄠ恭䔫ఁጫ䦽縫᧲䀍Ƚ䄫噬㌪⌫ࠡጪଈ涬匪Ϭ༪ⴍ綂@ḥ㐫㲴怠徠|७礙ᄡ瓓砒ќ瞓㤌Հ㈡嫼Å伪㜪༫眫伫ஒ涭⪭䈍⼪ᣁ⤫Ἣ弪穭䃲笪ㅀᩝª䪃₫悫噭炫ါ曓炫涭晜䤍ஒ栠䤍宍㲴繡ᎍ瓭ᘪ繡㱄嶣缫㴩䈡⩣㖣ᜍ䀪⋠嘒緀滀犹㒪嚭摐㚬⻰冭ᇐ䜘ㆭ缰ạᆡ㫬が稩㼱㒪䳲嬘ậ࿀㶀䨥爠ቍፔᄠ㰕Šᔈ窠員㙩䚠朙暠ሠ٬ሠ嗭ᵍ痭ㄠ㒠ੌ᱌涀ᱝ䡡䠽۴媪熬㟰ᆭ㵐恁㟄@中報ڪႤ暠⚫Ⱂ暫氲㿁ᚫ嚪汍㚫桠␠㞂笕湥享ၰ末⻽Ƚ後宍㥭ᒪ䒫䌒榪⏬᭬耂咲挩䏭亅䈌⇼↠⇢ᑬ叁幡傭䤡㪼獬■㝡㐪м昡㖪癍㲵掠ᧁ΍員睁ܪ奁禪溝✫紫䟃⎜⦪̉嶫⨓ࠡ嶪ଉ圤䐫攬Ꭻ咫䯵Ⳁ₤䱬ܪ有䲫⁬㘪琫䥀䂪煲沌⠠儌俠୭厪砪䲥๭氠ȡஓ䞫㏭㲴玫优஫恬䮪簠஫䰪䪃宪⑀୬枪⎪枫掫ᔱஓ燀缽寭ᚡ䍬Ⱂ㹠⮪瑜Àጠ坡㞫kᶫ垠䁢犸ᘌῡŀ⁫جᔕ瀔႕澔簭䯕朔甔匱洫粥嬘ܘ㶡㥠ሡ瀡Á⿡ᑳ⒜֓㤍柠箫懜ࡓ循敒↡ϳᎫ縒慭᥼㾪≁ᨠ羫ኍ㖢坠ᠫ᱂倠Łᰓ䱪౪㜫傢ⱪଈ經㶽ஓ扪࢒䒭㔭汫羫啘ʫ篭ᚡᘫ㖢墫㘪䠳䫠ᖸʪस溪ᚱ⊫б披㶀努垡偍䳥䫑犫䖠⋁瓠ሡ䪫ሐ檫㊀享媪᠔窫筑㺪ߠƪ䆂㿁暪↪৬嚪㚫ㄠ皪冫ຫ᧴熪席曑䊫啠Ẫ⹫庪矁湫䚫⚪㹪ሡ↪Ū䅪ສ匍Є慪䷬䪃抡籪̈剫榪⺒ժ儫乭夂僒挩ᄫṭ෢壽樫啁㨫∠ᢣ䁠㲫‡ᕫØᗙ氪琭⑄బۅ瑴簫綀Ȫ䶠ሠ䈪䜘∪㢽ᚽ㸪䪨哠⃭ᐒ㿰䉬碝㥭䌪砫⵪ҍᕫ╪㦫敪ϭ⭫ᙑ䈌㕪प番ᯬ൫䔢䵫⟬庡䭫攪ᰪ嵪尫◄ጄ絪㜀ͪ↠䍫Ḫ⍫帪捪截宍㾸卫喪㍪㯑珀扬Å୪ࡒ孪ҍ挪歪旳៣湬⃫孫ଝ㭪猫Ꭱ㐪䝫橪杪犸ᵪܔ䡫娔灤㝫筑澑睪㿁䍫࿁⍫⦍捫ᒭ፪ᣜ彪管ᶠ㽫䔡崨Å圪砫ძ䃪刡⃫დ旳匫೪僫啫皽㕫濡烪უ䝪嫌䣪⟸⣫૴㘭戵㵪壪渫Ḫઠ帪᳀㸫䓫凹Ὢŭ擫㍪祭獪̉㓪ࡒ⃪䕬ᅀ س⤃Գ⡚斯ֹᲚ攦敦攳㻗亁☽皌㥴椰熟盁䃆斦斥◳檮敦攪甕ù㚧ᄟ熃о敾斴჋票6值㜞敼⹏㦨明敼䜒䙞旙䔣暼䙤䁩⛨Ô₨⚩旓㛢禩旱早=㇂⁰µ䗑旤၌攩旉Y昞ₙ攥敀é无É斂璼䚅旛䀵昁敃䘕旙旾₵䗹昆⸸%斜㪑攻▹ᴕ敽斵旵旕斩Უ斦份旭敗؃既=斮✕斑䡝斲⚝日攣旅斫敩敡敉旁昋方ࢵ旼㚹旛旸䢓攱ါ旉䙜།旾敥昀斞昋昇昉䛣敻敕敛早¤ℷ昙敳斘և斾䘯攤㙡䙷旞攩料䚻敾◡敢⃁无ᔹ敎㨟攪琪䃹]䄝းªცႥ斠ᖹᲐᔨᗢèᕀᕔ჻敊㘸ᕶ灸ᕪႿ攨ᤤᖨᗸᗐᕦ#რ⳥ᆐøᗈᘑ昈ᕴᘐTᖦᆔᗤᖡ旀ᖘᖨ☪䃬ᖐÌᔴ✔ᔲ๗לᗴᕥ皌ᔴᖮ⛂ᘐĔᗝ旷昏ᄣ曲ᘌᕈᕵ敯旃敝ၪᕢᔧ敎㦺ᗤᔪ璶䔠ᖬᘆᠦᖼᗘᕡ⚨♆ᗢᖘԦᘚᖦᘝ旦ᕘᖾ䄆ᖂ璩Dᗳ㧎ᔪ琡▖ᗋ昆᡾ᗆᖾ䃔֨⚞ᕶᔨ᥾ᖾᗾᕗ攣朑®ᘕ☑⁡ᖎᗤ䗱ᔪ甉℄䗫昒ᖷ分ᡉᕑᖨA敊㙹ᕰᗳ橹ᖋ✙ᖒᖈᘆᡒęᗊᕼᗙᖨ☵ᘜ ᗢ禕ᖺ僜予1ᔪᖿ燹ᗮ昴/ၵ䗂Ⴚu䂶䂬¶䀨恶᧍ᔥᖜ⻍ᔪ璑ì໑j䃌ฬᘖᗖდᖩēᖫᕵᗘᕚၑ敀fd䁭d䀠B≠┆㭠梵㭠沠≠㑞≠䲠≠ ⥂⁞⁂†犰#B⁼䁂″B⁲⁂†eᅀી۪᷀殪巀ᵠᅀ ᪱အᦱၝල偌䶨P偒䘸嵊斚散╫乪ᕢ敡ෞᮣ築╱䕩ኁ宣篆敯⑕Տ呦桉䐱ံ涵ᅠ௄瑙瀱ဪ䩨V嶠⑉⎵䦪り஽偟搠硉㦡д嶲㥤㧆枳命偞䁰搸嵖ᕡ珋涭憈喛湮灅ၝ䏀倨௎ᖒ敺㺔喌喏咒㥮䐽斃瀱ၜ‼O咗䐬塊‽煽偗䑚憽敡汽偉啠⑊⁃乨.䀸⧇斕ᩎ‣倪䖁敼〲ᖂ✦䐲䠬喂㑏咖䖛淒喗啴喇喙ҁ䦢啯䕺⪒喟ぺ啨&啰⡛〶啮喍䀼㕱喔F䡨!啳ᐠ⑑喝斕砶涥喚憵啺␣ⶭ啸⧎灔⡝啷ᐡⲛ敳喑灅㕽倫啤⧅㖐喛啤㕾慨▔湧啵ၐ㕺媑妙䙟纚冻䳓ⷙ寞嶱淄㶮慯ॷ䯝奷䶺ᖈ㱡ු౼湼疋ॴ㑿㟂㱉懛暚硡乧䗌㘹ᯗ珍॓⦝偉懟偖倯倿ћ硝倰䡏
... [48475 more characters cut, run the example to see the whole response]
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
        Only allows: ''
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
{"type":"hello","clientName":"client-0","versions":{"flowr":"2.17.23","r":"4.6.2","engine":"r-shell"}}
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
{"type":"response-file-analysis","format":"json","id":"1","results":{"parse":{"files":[{"parsed":"[1,1,1,6,7,0,\"expr\",false,\"x <- 1\"],[1,1,1,1,1,3,\"SYMBOL\",true,\"x\"],[1,1,1,1,3,7,\"expr\",false,\"x\"],[1,3,1,4,2,7,\"LEFT_ASSIGN\",true,\"<-\"],[1,6,1,6,4,5,\"NUM_CONST\",true,\"1\"],[1,6,1,6,5,7,\"expr\",false,\"1\"],[2,1,2,5,16,0,\"expr\",false,\"x + 1\"],[2,1,2,1,10,12,\"SYMBOL\",true,\"x\"],[2,1,2,1,12,16,\"expr\",false,\"x\"],[2,3,2,3,11,16,\"'+'\",true,\"+\"],[2,5,2,5,13,14,\"NUM_CONST\",true,\"1\"],[2,5,2,5,14,16,\"expr\",false,\"1\"]","filePath":"/tmp/tmp-1848628-i0rXGNOnVnjC-.R"}],".meta":{}},"normalize":{"ast":{"type":"RProject","files":[{"root":{"type":"RExpressionList","children":[{"type":"RBinaryOp","location":[1,3,1,4],"lhs":{"type":"RSymbol","location":[1,1,1,1],"content":"x","lexeme":"x","info":{"fullRange":[1,1,1,1],"adToks":[],"id":0,"parent":2,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-1848628-i0rXGNOnVnjC-.R"}},"rhs":{"location":[1,6,1,6],"lexeme":"1","info":{"fullRange":[1,6,1,6],"adToks":[],"id":1,"parent":2,"role":"bin-r","index":1,"nest":0,"file":"/tmp/tmp-1848628-i0rXGNOnVnjC-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,1,1,6],"adToks":[],"id":2,"parent":6,"nest":0,"file":"/tmp/tmp-1848628-i0rXGNOnVnjC-.R","index":0,"role":"el-c"}},{"type":"RBinaryOp","location":[2,3,2,3],"lhs":{"type":"RSymbol","location":[2,1,2,1],"content":"x","lexeme":"x","info":{"fullRange":[2,1,2,1],"adToks":[],"id":3,"parent":5,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-1848628-i0rXGNOnVnjC-.R"}},"rhs":{"location":[2,5,2,5],"lexeme":"1","info":{"fullRange":[2,5,2,5],"adToks":[],"id":4,"parent":5,"role":"bin-r","index":1,"nest":0,"file":"/tmp/tmp-1848628-i0rXGNOnVnjC-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"operator":"+","lexeme":"+","info":{"fullRange":[2,1,2,5],"adToks":[],"id":5,"parent":6,"nest":0,"file":"/tmp/tmp-1848628-i0rXGNOnVnjC-.R","index":1,"role":"el-c"}}],"info":{"adToks":[],"id":6,"nest":0,"file":"/tmp/tmp-1848628-i0rXGNOnVnjC-.R","role":"root","index":0}},"filePath":"/tmp/tmp-1848628-i0rXGNOnVnjC-.R"}],"info":{"id":7}},".meta":{}},"dataflow":{"unknownReferences":[],"in":[{"nodeId":2,"name":"<-","type":2},{"nodeId":5,"name":"+","type":2}],"out":[{"nodeId":0,"name":"x","type":4,"definedAt":2,"value":[1]}],"environment":{"level":0,"current":{"id":1663,"parent":"<BuiltInEnvironment>","memory":[["x",[{"nodeId":0,"name":"x","type":4,"definedAt":2,"value":[1]}]],["#sink:output",[{"nodeId":5,"name":"#sink:output","type":4,"definedAt":5,"cds":[]}]]],"globalEnv":true}},"graph":{"rootVertices":[1,0,2,3,4,5],"vertexInformation":[[1,{"tag":"value","id":1}],[0,{"tag":"vdef","id":0,"source":[1]}],[2,{"tag":"fcall","id":2,"name":"<-","onlyBuiltin":true,"args":[{"nodeId":0,"type":32},{"nodeId":1,"type":32}],"origin":["builtin:assign"]}],[3,{"tag":"use","id":3}],[4,{"tag":"value","id":4}],[5,{"tag":"fcall","id":5,"name":"+","onlyBuiltin":true,"args":[{"nodeId":3,"type":32},{"nodeId":4,"type":32}],"origin":["builtin:d"]}]],"edgeInformation":[[2,[[1,{"types":65}],[0,{"types":72}],["built-in:<-",{"types":5}],[3,{"types":4096}]]],[1,[[0,{"types":4096}]]],[0,[[2,{"types":4098}],[1,{"types":2}]]],[5,[[3,{"types":65}],[4,{"types":65}],["built-in:+",{"types":5}]]],[3,[[0,{"types":1}],[4,{"types":4096}]]],[4,[[5,{"types":4096}]]]],"_unknownSideEffects":[],"_ambientAccess":[[5,{"reads":["#options","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}]]},"entryPoint":2,"cfgEntry":1,"exitPoints":[{"type":0,"nodeId":5}],"hooks":[],".meta":{}}}}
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
{"type":"response-slice","id":"2","results":{"slice":{"timesHitThreshold":0,"result":[3,0,2,1],"slicedFor":[3,3],"freeNames":[],".meta":{}},"reconstruct":{"code":"x <- 1\nx","files":[{"path":"/tmp/tmp-1848628-i0rXGNOnVnjC-.R","code":"x <- 1\nx"}],"linesWithAutoSelected":0,".meta":{}}}}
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
    - **noMagicComments** [optional] _Should the magic comments (force-including lines within the slice) be ignored?_ (boolean)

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
{"type":"hello","clientName":"client-0","versions":{"flowr":"2.17.23","r":"4.6.2","engine":"r-shell"}}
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

You are running flowR v2.17.23 (use :version for details). Check for newer releases and per-install upgrade steps (Docker, npm, source) at:
  https://github.com/flowr-analysis/flowr/releases
```

</details>
				
```json
{"type":"response-repl-execution","id":"1","result":"\nIf enabled ('--r-session-access' and if using the 'r-shell' engine), you can just enter R expressions which get evaluated right away:\nR> 1 + 1\n[1] 2\n\nBesides that, you can use the following commands. The scripts can accept further arguments. In general, those ending with [*] may be called with and without the star. \nThere are the following basic commands:\n  :controlflow[*]     Get mermaid code for the control-flow graph of R code (star: Returns the URL to mermaid.live) (aliases: :cfg, :cf)\n     variants: :controlflowbb[*] (:cfgb, :cfb)\n  :dataflow[*]        Get mermaid code for the dataflow graph (star: Returns the URL to mermaid.live) (aliases: :d, :df)\n     variants: :dataflowascii (:df!), :dataflowsilent (:d#, :df#), :dataflowsimple[*] (:ds, :dfs)\n  :execute            Execute the given code as R code. This requires the `--r-session-access` flag to be set and requires the r-shell engine. (aliases: :e, :r)\n  :help               Show help information (aliases: :h, :?)\n  :normalize[*]       Get mermaid code for the normalized AST of R code (star: Returns the URL to mermaid.live) (alias: :n)\n     variants: :normalize# (:n#)\n  :parse              Prints ASCII Art of the parsed, unmodified AST (alias: :p)\n  :query[*]           Query the given R code (use 'help' for more information) (star: Similar to query, but returns the output in json format.)\n  :quit               End the repl (aliases: :q, :exit)\n  :signature          Inspect and extend the signature database: `query` (identical to :query @signature), `info <name>` for where a function comes from (identical to :query @function-info), `add <path>` to mount another database/source, `download` to fetch the full-history database. (alias: :sig)\n  :version            Prints the version of flowR as well as the current version of R\n\nFurthermore, you can directly call the following scripts which accept arguments. If you are unsure, try to add --help after the command.\n  :benchmark          Benchmark the static backwards slicer\n  :slicer             Static backwards executable slicer for R\n  :summarizer         Summarize the results of the benchmark\n\nYou can combine commands by separating them with a semicolon ;.\n\nCommands that accept a file path support two path prefixes:\n  file://<path>   run the command once on the given file or folder\n  watch://<path>  re-run the command whenever the file (or any file in the folder) changes\n                     Press Ctrl+C or enter any other command to leave watch mode.\n\nYou are running flowR v2.17.23 (use :version for details). Check for newer releases and per-install upgrade steps (Docker, npm, source) at:\n  https://github.com/flowr-analysis/flowr/releases\n","stream":"stdout"}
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
{"type":"hello","clientName":"client-0","versions":{"flowr":"2.17.23","r":"4.6.2","engine":"r-shell"}}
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
{"type":"response-file-analysis","format":"json","id":"1","results":{"parse":{"files":[{"parsed":"[1,1,1,15,10,0,\"expr\",false,\"library(ggplot)\"],[1,1,1,7,1,3,\"SYMBOL_FUNCTION_CALL\",true,\"library\"],[1,1,1,7,3,10,\"expr\",false,\"library\"],[1,8,1,8,2,10,\"'('\",true,\"(\"],[1,9,1,14,4,6,\"SYMBOL\",true,\"ggplot\"],[1,9,1,14,6,10,\"expr\",false,\"ggplot\"],[1,15,1,15,5,10,\"')'\",true,\")\"],[2,1,2,14,23,0,\"expr\",false,\"library(dplyr)\"],[2,1,2,7,14,16,\"SYMBOL_FUNCTION_CALL\",true,\"library\"],[2,1,2,7,16,23,\"expr\",false,\"library\"],[2,8,2,8,15,23,\"'('\",true,\"(\"],[2,9,2,13,17,19,\"SYMBOL\",true,\"dplyr\"],[2,9,2,13,19,23,\"expr\",false,\"dplyr\"],[2,14,2,14,18,23,\"')'\",true,\")\"],[3,1,3,14,36,0,\"expr\",false,\"library(readr)\"],[3,1,3,7,27,29,\"SYMBOL_FUNCTION_CALL\",true,\"library\"],[3,1,3,7,29,36,\"expr\",false,\"library\"],[3,8,3,8,28,36,\"'('\",true,\"(\"],[3,9,3,13,30,32,\"SYMBOL\",true,\"readr\"],[3,9,3,13,32,36,\"expr\",false,\"readr\"],[3,14,3,14,31,36,\"')'\",true,\")\"],[5,1,5,25,42,-59,\"COMMENT\",true,\"# read data with read_csv\"],[6,1,6,28,59,0,\"expr\",false,\"data <- read_csv('data.csv')\"],[6,1,6,4,45,47,\"SYMBOL\",true,\"data\"],[6,1,6,4,47,59,\"expr\",false,\"data\"],[6,6,6,7,46,59,\"LEFT_ASSIGN\",true,\"<-\"],[6,9,6,28,57,59,\"expr\",false,\"read_csv('data.csv')\"],[6,9,6,16,48,50,\"SYMBOL_FUNCTION_CALL\",true,\"read_csv\"],[6,9,6,16,50,57,\"expr\",false,\"read_csv\"],[6,17,6,17,49,57,\"'('\",true,\"(\"],[6,18,6,27,51,53,\"STR_CONST\",true,\"'data.csv'\"],[6,18,6,27,53,57,\"expr\",false,\"'data.csv'\"],[6,28,6,28,52,57,\"')'\",true,\")\"],[7,1,7,30,76,0,\"expr\",false,\"data2 <- read_csv('data2.csv')\"],[7,1,7,5,62,64,\"SYMBOL\",true,\"data2\"],[7,1,7,5,64,76,\"expr\",false,\"data2\"],[7,7,7,8,63,76,\"LEFT_ASSIGN\",true,\"<-\"],[7,10,7,30,74,76,\"expr\",false,\"read_csv('data2.csv')\"],[7,10,7,17,65,67,\"SYMBOL_FUNCTION_CALL\",true,\"read_csv\"],[7,10,7,17,67,74,\"expr\",false,\"read_csv\"],[7,18,7,18,66,74,\"'('\",true,\"(\"],[7,19,7,29,68,70,\"STR_CONST\",true,\"'data2.csv'\"],[7,19,7,29,70,74,\"expr\",false,\"'data2.csv'\"],[7,30,7,30,69,74,\"')'\",true,\")\"],[9,1,9,17,98,0,\"expr\",false,\"m <- mean(data$x)\"],[9,1,9,1,81,83,\"SYMBOL\",true,\"m\"],[9,1,9,1,83,98,\"expr\",false,\"m\"],[9,3,9,4,82,98,\"LEFT_ASSIGN\",true,\"<-\"],[9,6,9,17,96,98,\"expr\",false,\"mean(data$x)\"],[9,6,9,9,84,86,\"SYMBOL_FUNCTION_CALL\",true,\"mean\"],[9,6,9,9,86,96,\"expr\",false,\"mean\"],[9,10,9,10,85,96,\"'('\",true,\"(\"],[9,11,9,16,91,96,\"expr\",false,\"data$x\"],[9,11,9,14,87,89,\"SYMBOL\",true,\"data\"],[9,11,9,14,89,91,\"expr\",false,\"data\"],[9,15,9,15,88,91,\"'$'\",true,\"$\"],[9,16,9,16,90,91,\"SYMBOL\",true,\"x\"],[9,17,9,17,92,96,\"')'\",true,\")\"],[10,1,10,8,110,0,\"expr\",false,\"print(m)\"],[10,1,10,5,101,103,\"SYMBOL_FUNCTION_CALL\",true,\"print\"],[10,1,10,5,103,110,\"expr\",false,\"print\"],[10,6,10,6,102,110,\"'('\",true,\"(\"],[10,7,10,7,104,106,\"SYMBOL\",true,\"m\"],[10,7,10,7,106,110,\"expr\",false,\"m\"],[10,8,10,8,105,110,\"')'\",true,\")\"],[12,1,14,20,158,0,\"expr\",false,\"data %>%\\n\\tggplot(aes(x = x, y = y)) +\\n\\tgeom_point()\"],[12,1,13,33,149,158,\"expr\",false,\"data %>%\\n\\tggplot(aes(x = x, y = y))\"],[12,1,12,4,116,118,\"SYMBOL\",true,\"data\"],[12,1,12,4,118,149,\"expr\",false,\"data\"],[12,6,12,8,117,149,\"SPECIAL\",true,\"%>%\"],[13,9,13,33,147,149,\"expr\",false,\"ggplot(aes(x = x, y = y))\"],[13,9,13,14,120,122,\"SYMBOL_FUNCTION_CALL\",true,\"ggplot\"],[13,9,13,14,122,147,\"expr\",false,\"ggplot\"],[13,15,13,15,121,147,\"'('\",true,\"(\"],[13,16,13,32,142,147,\"expr\",false,\"aes(x = x, y = y)\"],[13,16,13,18,123,125,\"SYMBOL_FUNCTION_CALL\",true,\"aes\"],[13,16,13,18,125,142,\"expr\",false,\"aes\"],[13,19,13,19,124,142,\"'('\",true,\"(\"],[13,20,13,20,126,142,\"SYMBOL_SUB\",true,\"x\"],[13,22,13,22,127,142,\"EQ_SUB\",true,\"=\"],[13,24,13,24,128,130,\"SYMBOL\",true,\"x\"],[13,24,13,24,130,142,\"expr\",false,\"x\"],[13,25,13,25,129,142,\"','\",true,\",\"],[13,27,13,27,134,142,\"SYMBOL_SUB\",true,\"y\"],[13,29,13,29,135,142,\"EQ_SUB\",true,\"=\"],[13,31,13,31,136,138,\"SYMBOL\",true,\"y\"],[13,31,13,31,138,142,\"expr\",false,\"y\"],[13,32,13,32,137,142,\"')'\",true,\")\"],[13,33,13,33,143,147,\"')'\",true,\")\"],[13,35,13,35,148,158,\"'+'\",true,\"+\"],[14,9,14,20,156,158,\"expr\",false,\"geom_point()\"],[14,9,14,18,151,153,\"SYMBOL_FUNCTION_CALL\",true,\"geom_point\"],[14,9,14,18,153,156,\"expr\",false,\"geom_point\"],[14,19,14,19,152,156,\"'('\",true,\"(\"],[14,20,14,20,154,156,\"')'\",true,\")\"],[16,1,16,22,184,0,\"expr\",false,\"plot(data2$x, data2$y)\"],[16,1,16,4,163,165,\"SYMBOL_FUNCTION_CALL\",true,\"plot\"],[16,1,16,4,165,184,\"expr\",false,\"plot\"],[16,5,16,5,164,184,\"'('\",true,\"(\"],[16,6,16,12,170,184,\"expr\",false,\"data2$x\"],[16,6,16,10,166,168,\"SYMBOL\",true,\"data2\"],[16,6,16,10,168,170,\"expr\",false,\"data2\"],[16,11,16,11,167,170,\"'$'\",true,\"$\"],[16,12,16,12,169,170,\"SYMBOL\",true,\"x\"],[16,13,16,13,171,184,\"','\",true,\",\"],[16,15,16,21,179,184,\"expr\",false,\"data2$y\"],[16,15,16,19,175,177,\"SYMBOL\",true,\"data2\"],[16,15,16,19,177,179,\"expr\",false,\"data2\"],[16,20,16,20,176,179,\"'$'\",true,\"$\"],[16,21,16,21,178,179,\"SYMBOL\",true,\"y\"],[16,22,16,22,180,184,\"')'\",true,\")\"],[17,1,17,24,209,0,\"expr\",false,\"points(data2$x, data2$y)\"],[17,1,17,6,188,190,\"SYMBOL_FUNCTION_CALL\",true,\"points\"],[17,1,17,6,190,209,\"expr\",false,\"points\"],[17,7,17,7,189,209,\"'('\",true,\"(\"],[17,8,17,14,195,209,\"expr\",false,\"data2$x\"],[17,8,17,12,191,193,\"SYMBOL\",true,\"data2\"],[17,8,17,12,193,195,\"expr\",false,\"data2\"],[17,13,17,13,192,195,\"'$'\",true,\"$\"],[17,14,17,14,194,195,\"SYMBOL\",true,\"x\"],[17,15,17,15,196,209,\"','\",true,\",\"],[17,17,17,23,204,209,\"expr\",false,\"data2$y\"],[17,17,17,21,200,202,\"SYMBOL\",true,\"data2\"],[17,17,17,21,202,204,\"expr\",false,\"data2\"],[17,22,17,22,201,204,\"'$'\",true,\"$\"],[17,23,17,23,203,204,\"SYMBOL\",true,\"y\"],[17,24,17,24,205,209,\"')'\",true,\")\"],[19,1,19,20,235,0,\"expr\",false,\"print(mean(data2$k))\"],[19,1,19,5,215,217,\"SYMBOL_FUNCTION_CALL\",true,\"print\"],[19,1,19,5,217,235,\"expr\",false,\"print\"],[19,6,19,6,216,235,\"'('\",true,\"(\"],[19,7,19,19,230,235,\"expr\",false,\"mean(data2$k)\"],[19,7,19,10,218,220,\"SYMBOL_FUNCTION_CALL\",true,\"mean\"],[19,7,19,10,220,230,\"expr\",false,\"mean\"],[19,11,19,11,219,230,\"'('\",true,\"(\"],[19,12,19,18,225,230,\"expr\",false,\"data2$k\"],[19,12,19,16,221,223,\"SYMBOL\",true,\"data2\"],[19,12,19,16,223,225,\"expr\",false,\"data2\"],[19,17,19,17,222,225,\"'$'\",true,\"$\"],[19,18,19,18,224,225,\"SYMBOL\",true,\"k\"],[19,19,19,19,226,230,\"')'\",true,\")\"],[19,20,19,20,231,235,\"')'\",true,\")\"]","filePath":"/tmp/tmp-1848628-WO4jYQQBBoo3-.R"}],".meta":{}},"normalize":{"ast":{"type":"RProject","files":[{"root":{"type":"RExpressionList","children":[{"type":"RFunctionCall","named":true,"location":[1,1,1,7],"lexeme":"library","functionName":{"type":"RSymbol","location":[1,1,1,7],"content":"library","lexeme":"library","info":{"fullRange":[1,1,1,15],"adToks":[],"id":0,"parent":3,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-1848628-WO4jYQQBBoo3-.R"}},"arguments":[{"type":"RArgument","location":[1,9,1,14],"lexeme":"ggplot","value":{"type":"RSymbol","location":[1,9,1,14],"content":"ggplot","lexeme":"ggplot","info":{"fullRange":[1,9,1,14],"adToks":[],"id":1,"parent":2,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-1848628-WO4jYQQBBoo3-.R"}},"info":{"fullRange":[1,9,1,14],"adToks":[],"id":2,"parent":3,"nest":0,"file":"/tmp/tmp-1848628-WO4jYQQBBoo3-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[1,1,1,15],"adToks":[],"id":3,"parent":90,"nest":0,"file":"/tmp/tmp-1848628-WO4jYQQBBoo3-.R","index":0,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[2,1,2,7],"lexeme":"library","functionName":{"type":"RSymbol","location":[2,1,2,7],"content":"library","lexeme":"library","info":{"fullRange":[2,1,2,14],"adToks":[],"id":4,"parent":7,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-1848628-WO4jYQQBBoo3-.R"}},"arguments":[{"type":"RArgument","location":[2,9,2,13],"lexeme":"dplyr","value":{"type":"RSymbol","location":[2,9,2,13],"content":"dplyr","lexeme":"dplyr","info":{"fullRange":[2,9,2,13],"adToks":[],"id":5,"parent":6,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-1848628-WO4jYQQBBoo3-.R"}},"info":{"fullRange":[2,9,2,13],"adToks":[],"id":6,"parent":7,"nest":0,"file":"/tmp/tmp-1848628-WO4jYQQBBoo3-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[2,1,2,14],"adToks":[],"id":7,"parent":90,"nest":0,"file":"/tmp/tmp-1848628-WO4jYQQBBoo3-.R","index":1,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[3,1,3,7],"lexeme":"library","functionName":{"type":"RSymbol","location":[3,1,3,7],"content":"library","lexeme":"library","info":{"fullRange":[3,1,3,14],"adToks":[],"id":8,"parent":11,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-1848628-WO4jYQQBBoo3-.R"}},"arguments":[{"type":"RArgument","location":[3,9,3,13],"lexeme":"readr","value":{"type":"RSymbol","location":[3,9,3,13],"content":"readr","lexeme":"readr","info":{"fullRange":[3,9,3,13],"adToks":[],"id":9,"parent":10,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-1848628-WO4jYQQBBoo3-.R"}},"info":{"fullRange":[3,9,3,13],"adToks":[],"id":10,"parent":11,"nest":0,"file":"/tmp/tmp-1848628-WO4jYQQBBoo3-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[3,1,3,14],"adToks":[],"id":11,"parent":90,"nest":0,"file":"/tmp/tmp-1848628-WO4jYQQBBoo3-.R","index":2,"role":"el-c"}},{"type":"RBinaryOp","location":[6,6,6,7],"lhs":{"type":"RSymbol","location":[6,1,6,4],"content":"data","lexeme":"data","info":{"fullRange":[6,1,6,4],"adToks":[],"id":12,"parent":17,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-1848628-WO4jYQQBBoo3-.R"}},"rhs":{"type":"RFunctionCall","named":true,"location":[6,9,6,16],"lexeme":"read_csv","functionName":{"type":"RSymbol","location":[6,9,6,16],"content":"read_csv","lexeme":"read_csv","info":{"fullRange":[6,9,6,28],"adToks":[],"id":13,"parent":16,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-1848628-WO4jYQQBBoo3-.R"}},"arguments":[{"type":"RArgument","location":[6,18,6,27],"lexeme":"'data.csv'","value":{"type":"RString","location":[6,18,6,27],"content":{"str":"data.csv","quotes":"'"},"lexeme":"'data.csv'","info":{"fullRange":[6,18,6,27],"adToks":[],"id":14,"parent":15,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-1848628-WO4jYQQBBoo3-.R"}},"info":{"fullRange":[6,18,6,27],"adToks":[],"id":15,"parent":16,"nest":0,"file":"/tmp/tmp-1848628-WO4jYQQBBoo3-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[6,9,6,28],"adToks":[],"id":16,"parent":17,"nest":0,"file":"/tmp/tmp-1848628-WO4jYQQBBoo3-.R","index":1,"role":"bin-r"}},"operator":"<-","lexeme":"<-","info":{"fullRange":[6,1,6,28],"adToks":[{"type":"RComment","location":[5,1,5,25],"lexeme":"# read data with read_csv","info":{"fullRange":[6,1,6,28],"adToks":[]}}],"id":17,"parent":90,"nest":0,"file":"/tmp/tmp-1848628-WO4jYQQBBoo3-.R","index":3,"role":"el-c"}},{"type":"RBinaryOp","location":[7,7,7,8],"lhs":{"type":"RSymbol","location":[7,1,7,5],"content":"data2","lexeme":"data2","info":{"fullRange":[7,1,7,5],"adToks":[],"id":18,"parent":23,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-1848628-WO4jYQQBBoo3-.R"}},"rhs":{"type":"RFunctionCall","named":true,"location":[7,10,7,17],"lexeme":"read_csv","functionName":{"type":"RSymbol","location":[7,10,7,17],"content":"read_csv","lexeme":"read_csv","info":{"fullRange":[7,10,7,30],"adToks":[],"id":19,"parent":22,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-1848628-WO4jYQQBBoo3-.R"}},"arguments":[{"type":"RArgument","location":[7,19,7,29],"lexeme":"'data2.csv'","value":{"type":"RString","location":[7,19,7,29],"content":{"str":"data2.csv","quotes":"'"},"lexeme":"'data2.csv'","info":{"fullRange":[7,19,7,29],"adToks":[],"id":20,"parent":21,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-1848628-WO4jYQQBBoo3-.R"}},"info":{"fullRange":[7,19,7,29],"adToks":[],"id":21,"parent":22,"nest":0,"file":"/tmp/tmp-1848628-WO4jYQQBBoo3-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[7,10,7,30],"adToks":[],"id":22,"parent":23,"nest":0,"file":"/tmp/tmp-1848628-WO4jYQQBBoo3-.R","index":1,"role":"bin-r"}},"operator":"<-","lexeme":"<-","info":{"fullRange":[7,1,7,30],"adToks":[],"id":23,"parent":90,"nest":0,"file":"/tmp/tmp-1848628-WO4jYQQBBoo3-.R","index":4,"role":"el-c"}},{"type":"RBinaryOp","location":[9,3,9,4],"lhs":{"type":"RSymbol","location":[9,1,9,1],"content":"m","lexeme":"m","info":{"fullRange":[9,1,9,1],"adToks":[],"id":24,"parent":32,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-1848628-WO4jYQQBBoo3-.R"}},"rhs":{"type":"RFunctionCall","named":true,"location":[9,6,9,9],"lexeme":"mean","functionName":{"type":"RSymbol","location":[9,6,9,9],"content":"mean","lexeme":"mean","info":{"fullRange":[9,6,9,17],"adToks":[],"id":25,"parent":31,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-1848628-WO4jYQQBBoo3-.R"}},"arguments":[{"type":"RArgument","location":[9,11,9,16],"lexeme":"data$x","value":{"type":"RAccess","location":[9,15,9,15],"lexeme":"$","accessed":{"type":"RSymbol","location":[9,11,9,14],"content":"data","lexeme":"data","info":{"fullRange":[9,11,9,14],"adToks":[],"id":26,"parent":29,"role":"acc","index":0,"nest":0,"file":"/tmp/tmp-1848628-WO4jYQQBBoo3-.R"}},"operator":"$","access":[{"type":"RArgument","location":[9,16,9,16],"lexeme":"x","value":{"type":"RSymbol","location":[9,16,9,16],"content":"x","lexeme":"x","info":{"fullRange":[9,16,9,16],"adToks":[],"id":27,"parent":28,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-1848628-WO4jYQQBBoo3-.R"}},"info":{"fullRange":[9,16,9,16],"adToks":[],"id":28,"parent":29,"nest":0,"file":"/tmp/tmp-1848628-WO4jYQQBBoo3-.R","index":1,"role":"idx-acc"}}],"info":{"fullRange":[9,11,9,16],"adToks":[],"id":29,"parent":30,"nest":0,"file":"/tmp/tmp-1848628-WO4jYQQBBoo3-.R","index":0,"role":"arg-v"}},"info":{"fullRange":[9,11,9,16],"adToks":[],"id":30,"parent":31,"nest":0,"file":"/tmp/tmp-1848628-WO4jYQQBBoo3-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[9,6,9,17],"adToks":[],"id":31,"parent":32,"nest":0,"file":"/tmp/tmp-1848628-WO4jYQQBBoo3-.R","index":1,"role":"bin-r"}},"operator":"<-","lexeme":"<-","info":{"fullRange":[9,1,9,17],"adToks":[],"id":32,"parent":90,"nest":0,"file":"/tmp/tmp-1848628-WO4jYQQBBoo3-.R","index":5,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[10,1,10,5],"lexeme":"print","functionName":{"type":"RSymbol","location":[10,1,10,5],"content":"print","lexeme":"print","info":{"fullRange":[10,1,10,8],"adToks":[],"id":33,"parent":36,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-1848628-WO4jYQQBBoo3-.R"}},"arguments":[{"type":"RArgument","location":[10,7,10,7],"lexeme":"m","value":{"type":"RSymbol","location":[10,7,10,7],"content":"m","lexeme":"m","info":{"fullRange":[10,7,10,7],"adToks":[],"id":34,"parent":35,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-1848628-WO4jYQQBBoo3-.R"}},"info":{"fullRange":[10,7,10,7],"adToks":[],"id":35,"parent":36,"nest":0,"file":"/tmp/tmp-1848628-WO4jYQQBBoo3-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[10,1,10,8],"adToks":[],"id":36,"parent":90,"nest":0,"file":"/tmp/tmp-1848628-WO4jYQQBBoo3-.R","index":6,"role":"el-c"}},{"type":"RBinaryOp","location":[13,35,13,35],"lhs":{"type":"RFunctionCall","named":true,"infixSpecial":true,"lexeme":"data %>%\n\tggplot(aes(x = x, y = y))","location":[12,6,12,8],"functionName":{"type":"RSymbol","location":[12,6,12,8],"lexeme":"%>%","content":"%>%","info":{"id":37,"parent":52,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-1848628-WO4jYQQBBoo3-.R"}},"arguments":[{"type":"RArgument","location":[12,1,12,4],"value":{"type":"RSymbol","location":[12,1,12,4],"content":"data","lexeme":"data","info":{"fullRange":[12,1,12,4],"adToks":[],"id":38,"parent":39,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-1848628-WO4jYQQBBoo3-.R"}},"lexeme":"data","info":{"id":39,"parent":52,"nest":0,"file":"/tmp/tmp-1848628-WO4jYQQBBoo3-.R","index":1,"role":"call-arg"}},{"type":"RArgument","location":[13,9,13,14],"value":{"type":"RFunctionCall","named":true,"location":[13,9,13,14],"lexeme":"ggplot","functionName":{"type":"RSymbol","location":[13,9,13,14],"content":"ggplot","lexeme":"ggplot","info":{"fullRange":[13,9,13,33],"adToks":[],"id":40,"parent":50,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-1848628-WO4jYQQBBoo3-.R"}},"arguments":[{"type":"RArgument","location":[13,16,13,32],"lexeme":"aes(x = x, y = y)","value":{"type":"RFunctionCall","named":true,"location":[13,16,13,18],"lexeme":"aes","functionName":{"type":"RSymbol","location":[13,16,13,18],"content":"aes","lexeme":"aes","info":{"fullRange":[13,16,13,32],"adToks":[],"id":41,"parent":48,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-1848628-WO4jYQQBBoo3-.R"}},"arguments":[{"type":"RArgument","location":[13,20,13,20],"lexeme":"x","name":{"type":"RSymbol","location":[13,20,13,20],"content":"x","lexeme":"x","info":{"fullRange":[13,20,13,20],"adToks":[],"id":42,"parent":44,"role":"arg-n","index":0,"nest":0,"file":"/tmp/tmp-1848628-WO4jYQQBBoo3-.R"}},"value":{"type":"RSymbol","location":[13,24,13,24],"content":"x","lexeme":"x","info":{"fullRange":[13,24,13,24],"adToks":[],"id":43,"parent":44,"role":"arg-v","index":1,"nest":0,"file":"/tmp/tmp-1848628-WO4jYQQBBoo3-.R"}},"info":{"fullRange":[13,20,13,20],"adToks":[],"id":44,"parent":48,"nest":0,"file":"/tmp/tmp-1848628-WO4jYQQBBoo3-.R","index":1,"role":"call-arg"}},{"type":"RArgument","location":[13,27,13,27],"lexeme":"y","name":{"type":"RSymbol","location":[13,27,13,27],"content":"y","lexeme":"y","info":{"fullRange":[13,27,13,27],"adToks":[],"id":45,"parent":47,"role":"arg-n","index":0,"nest":0,"file":"/tmp/tmp-1848628-WO4jYQQBBoo3-.R"}},"value":{"type":"RSymbol","location":[13,31,13,31],"content":"y","lexeme":"y","info":{"fullRange":[13,31,13,31],"adToks":[],"id":46,"parent":47,"role":"arg-v","index":1,"nest":0,"file":"/tmp/tmp-1848628-WO4jYQQBBoo3-.R"}},"info":{"fullRange":[13,27,13,27],"adToks":[],"id":47,"parent":48,"nest":0,"file":"/tmp/tmp-1848628-WO4jYQQBBoo3-.R","index":2,"role":"call-arg"}}],"info":{"fullRange":[13,16,13,32],"adToks":[],"id":48,"parent":49,"nest":0,"file":"/tmp/tmp-1848628-WO4jYQQBBoo3-.R","index":0,"role":"arg-v"}},"info":{"fullRange":[13,16,13,32],"adToks":[],"id":49,"parent":50,"nest":0,"file":"/tmp/tmp-1848628-WO4jYQQBBoo3-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[13,9,13,33],"adToks":[],"id":50,"parent":51,"nest":0,"file":"/tmp/tmp-1848628-WO4jYQQBBoo3-.R","index":0,"role":"arg-v"}},"lexeme":"ggplot","info":{"id":51,"parent":52,"nest":0,"file":"/tmp/tmp-1848628-WO4jYQQBBoo3-.R","index":2,"role":"call-arg"}}],"info":{"adToks":[],"id":52,"parent":55,"nest":0,"file":"/tmp/tmp-1848628-WO4jYQQBBoo3-.R","role":"bin-l"}},"rhs":{"type":"RFunctionCall","named":true,"location":[14,9,14,18],"lexeme":"geom_point","functionName":{"type":"RSymbol","location":[14,9,14,18],"content":"geom_point","lexeme":"geom_point","info":{"fullRange":[14,9,14,20],"adToks":[],"id":53,"parent":54,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-1848628-WO4jYQQBBoo3-.R"}},"arguments":[],"info":{"fullRange":[14,9,14,20],"adToks":[],"id":54,"parent":55,"nest":0,"file":"/tmp/tmp-1848628-WO4jYQQBBoo3-.R","index":1,"role":"bin-r"}},"operator":"+","lexeme":"+","info":{"fullRange":[12,1,14,20],"adToks":[],"id":55,"parent":90,"nest":0,"file":"/tmp/tmp-1848628-WO4jYQQBBoo3-.R","index":7,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[16,1,16,4],"lexeme":"plot","functionName":{"type":"RSymbol","location":[16,1,16,4],"content":"plot","lexeme":"plot","info":{"fullRange":[16,1,16,22],"adToks":[],"id":56,"parent":67,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-1848628-WO4jYQQBBoo3-.R"}},"arguments":[{"type":"RArgument","location":[16,6,16,12],"lexeme":"data2$x","value":{"type":"RAccess","location":[16,11,16,11],"lexeme":"$","accessed":{"t
... [1030334 more characters cut, run the example to see the whole response]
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
{"type":"response-query","id":"2","results":{"call-context":{".meta":{},"kinds":{"visualize":{"subkinds":{"text":[{"id":31,"name":"mean","calls":["built-in:mean"]},{"id":87,"name":"mean","calls":["built-in:mean"]}]}}}},".meta":{}}}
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
                    - **call** [required] _The function from which calls are being made. This is a slicing criterion that resolves to a function definition node._ (string)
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
                    - **includeCallees** [optional] _If set (and slicing backward), continue the slice past a function-definition boundary, also including the definition's binding and call sites, if the callers can influence what the slice holds or it has a side effect like printing._ (boolean)
                    - **perFile** [optional] _Reconstruct the slice as the project's files, reported in `reconstruct.files` in loading order with their paths, instead of only the entry file._ (boolean)
                    - **reportPackages** [optional] _Also report the packages the slice calls into, i.e. what this selection needs installed rather than what the whole program loads._ (boolean)
                - _Provenance query definition_ (object)
                    - **type** [required] _The type of the query._ (string)
                        Only allows: 'provenance'
                    - **criterion** [required] _The slicing criterion to use._ (string)
                    - **restrictFdef** [optional] _Whether to stop on fdef boundaries._ (boolean)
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
                            Only allows: 'Forced', 'NoDefault', 'Alias', 'Value', 'Shape', 'Flag', 'Resource', 'Written', 'Nse', 'Callee', 'Presence', 'Bounds', 'Atomic', 'Handle', 'Lazy', 'Injectable', 'Deparsed', 'Optional', 'Required', 'Guarded', 'Pure', 'MayPure', 'Throws', 'Invisible', 'Generic', 'Method', 'Scope', 'NonDet', 'Ambient', 'Configures', 'Ffi', 'Lang', 'Strict', 'Concurrent', 'Primitive', 'Random', 'File', 'TempFile', 'Network', 'Process', 'User', 'Interactive', 'CommandLine', 'Glob', 'Graphics', 'Console', 'Database', 'Opens', 'Closes', 'Reads', 'Writes', 'Prints', 'Narrows', 'Edits', 'Statistics', 'Transforms', 'Deprecated', 'Eval', 'Html', 'JavaScript', 'LoadsPackage', 'AttachesPackage', 'ChecksPackage', 'DetachesPackage', 'Declares', 'Frames', 'AsksExistence', 'GetsIfPresent', 'ListsNames', 'ShowsValue', 'SetDifference', 'EndsDocument', 'RecordsPlot', 'SetsParentEnv', 'DrawsPoints', 'DrawsLines', 'DrawsBars', 'DrawsAreas', 'DrawsDistribution', 'DrawsTiles', 'DrawsPie', 'DrawsMap', 'DrawsText', 'MapsAesthetics', 'ArrangesPlots', 'BuildsTable', 'ContinuousScale', 'DiscreteScale'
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
                - _Returns where the value of a node comes from, as the origins it reads from._ (object)
                    - **type** [required] _The type of the query._ (string)
                        Only allows: 'origin'
                    - **criterion** [required] _The slicing criterion of the node whose origin to find._ (string)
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
