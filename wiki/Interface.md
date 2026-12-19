_<span title="an overview of flowR's interface">Generated</span> from '[wiki-interface.ts](https://github.com/flowr-analysis/flowr/tree/main/src/documentation/wiki-interface.ts "src/documentation/wiki-interface.ts")' on 2026-12-19, 12:35:25 UTC (v2.17.23, R v4.6.2), do not edit directly._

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
Query: linter (10 ms)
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
<a href="https://github.com/flowr-analysis/flowr/tree/main/src/config.ts#L1062"><code><span title="Creates a new flowr config that has the updated values.">FlowrConfig::<b>amend</b></span></code></a>.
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
{"type":"response-file-analysis","format":"json","id":"1","results":{"parse":{"files":[{"parsed":"[1,1,1,6,7,0,\"expr\",false,\"x <- 1\"],[1,1,1,1,1,3,\"SYMBOL\",true,\"x\"],[1,1,1,1,3,7,\"expr\",false,\"x\"],[1,3,1,4,2,7,\"LEFT_ASSIGN\",true,\"<-\"],[1,6,1,6,4,5,\"NUM_CONST\",true,\"1\"],[1,6,1,6,5,7,\"expr\",false,\"1\"],[2,1,2,5,16,0,\"expr\",false,\"x + 1\"],[2,1,2,1,10,12,\"SYMBOL\",true,\"x\"],[2,1,2,1,12,16,\"expr\",false,\"x\"],[2,3,2,3,11,16,\"'+'\",true,\"+\"],[2,5,2,5,13,14,\"NUM_CONST\",true,\"1\"],[2,5,2,5,14,16,\"expr\",false,\"1\"]","filePath":"/tmp/tmp-1135284-DgpKFTm4shob-.R"}],".meta":{}},"normalize":{"ast":{"type":"RProject","files":[{"root":{"type":"RExpressionList","children":[{"type":"RBinaryOp","location":[1,3,1,4],"lhs":{"type":"RSymbol","location":[1,1,1,1],"content":"x","lexeme":"x","info":{"fullRange":[1,1,1,1],"adToks":[],"id":0,"parent":2,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-1135284-DgpKFTm4shob-.R"}},"rhs":{"location":[1,6,1,6],"lexeme":"1","info":{"fullRange":[1,6,1,6],"adToks":[],"id":1,"parent":2,"role":"bin-r","index":1,"nest":0,"file":"/tmp/tmp-1135284-DgpKFTm4shob-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,1,1,6],"adToks":[],"id":2,"parent":6,"nest":0,"file":"/tmp/tmp-1135284-DgpKFTm4shob-.R","index":0,"role":"el-c"}},{"type":"RBinaryOp","location":[2,3,2,3],"lhs":{"type":"RSymbol","location":[2,1,2,1],"content":"x","lexeme":"x","info":{"fullRange":[2,1,2,1],"adToks":[],"id":3,"parent":5,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-1135284-DgpKFTm4shob-.R"}},"rhs":{"location":[2,5,2,5],"lexeme":"1","info":{"fullRange":[2,5,2,5],"adToks":[],"id":4,"parent":5,"role":"bin-r","index":1,"nest":0,"file":"/tmp/tmp-1135284-DgpKFTm4shob-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"operator":"+","lexeme":"+","info":{"fullRange":[2,1,2,5],"adToks":[],"id":5,"parent":6,"nest":0,"file":"/tmp/tmp-1135284-DgpKFTm4shob-.R","index":1,"role":"el-c"}}],"info":{"adToks":[],"id":6,"nest":0,"file":"/tmp/tmp-1135284-DgpKFTm4shob-.R","role":"root","index":0}},"filePath":"/tmp/tmp-1135284-DgpKFTm4shob-.R"}],"info":{"id":7}},".meta":{}},"dataflow":{"unknownReferences":[],"in":[{"nodeId":2,"name":"<-","type":2},{"nodeId":5,"name":"+","type":2}],"out":[{"nodeId":0,"name":"x","type":4,"definedAt":2,"value":[1]}],"environment":{"level":0,"current":{"id":25,"parent":"<BuiltInEnvironment>","memory":[["x",[{"nodeId":0,"name":"x","type":4,"definedAt":2,"value":[1]}]],["#sink:output",[{"nodeId":5,"name":"#sink:output","type":4,"definedAt":5,"cds":[]}]]],"globalEnv":true}},"graph":{"rootVertices":[1,0,2,3,4,5],"vertexInformation":[[1,{"tag":"value","id":1}],[0,{"tag":"vdef","id":0,"source":[1]}],[2,{"tag":"fcall","id":2,"name":"<-","onlyBuiltin":true,"args":[{"nodeId":0,"type":32},{"nodeId":1,"type":32}],"origin":["builtin:assign"]}],[3,{"tag":"use","id":3}],[4,{"tag":"value","id":4}],[5,{"tag":"fcall","id":5,"name":"+","onlyBuiltin":true,"args":[{"nodeId":3,"type":32},{"nodeId":4,"type":32}],"origin":["builtin:d"]}]],"edgeInformation":[[2,[[1,{"types":65}],[0,{"types":72}],["built-in:<-",{"types":5}],[3,{"types":4096}]]],[1,[[0,{"types":4096}]]],[0,[[2,{"types":4098}],[1,{"types":2}]]],[5,[[3,{"types":65}],[4,{"types":65}],["built-in:+",{"types":5}]]],[3,[[0,{"types":1}],[4,{"types":4096}]]],[4,[[5,{"types":4096}]]]],"_unknownSideEffects":[],"_ambientAccess":[[5,{"reads":["#options","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}]]},"entryPoint":2,"cfgEntry":1,"exitPoints":[{"type":0,"nodeId":5}],"hooks":[],".meta":{}}}}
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
{"id":"1","type":"error","fatal":false,"reason":"Error while analyzing file sample.R: GuardError: unable to parse R code (see the log for more information) for request {\"request\":\"text\",\"content\":\"x <-\"}}\n Report a Bug: https://github.com/flowr-analysis/flowr/issues/new?body=%3C!%2D%2D%20Please%20describe%20your%20issue%20in%20more%20detail%20below!%20%2D%2D%3E%0A%0A%0A%3C!%2D%2D%20Automatically%20generated%20issue%20metadata%2C%20please%20do%20not%20edit%20or%20delete%20content%20below%20this%20line%20%2D%2D%3E%0A%2D%2D%2D%0A%0AflowR%20version%3A%202.17.23%0Anode%20version%3A%20v26.13.1%0Anode%20arch%3A%20x64%0Anode%20platform%3A%20linux%0Amessage%3A%20%60unable%20to%20parse%20R%20code%20%28see%20the%20log%20for%20more%20information%29%20for%20request%20%7B%22request%22%3A%22text%22%2C%22content%22%3A%22x%20%3C%2D%22%7D%7D%60%0Astack%20trace%3A%0A%60%60%60%0A%20%20%20%20at%20guard%20%28%3C%3E%2Fsrc%2Futil%2Fassert.ts%3A125%3A9%29%0A%20%20%20%20at%20guardRetrievedOutput%20%28%3C%3E%2Fsrc%2Fr%2Dbridge%2Fretriever.ts%3A137%3A7%29%0A%20%20%20%20at%20%2Fhome%2Fostwind%2Fgit%2Fphd%2Fflowr%2Dfield%2Fflowr%2Fsrc%2Fr%2Dbridge%2Fretriever.ts%3A106%3A4%0A%20%20%20%20at%20processTicksAndRejections%20%28node%3Ainternal%2Fprocess%2Ftask_queues%3A104%3A5%29%0A%20%20%20%20at%20async%20Object.parseRequests%20%5Bas%20processor%5D%20%28%3C%3E%2Fsrc%2Fr%2Dbridge%2Fparser.ts%3A112%3A19%29%0A%20%20%20%20at%20async%20PipelineExecutor.nextStep%20%28%3C%3E%2Fsrc%2Fcore%2Fpipeline%2Dexecutor.ts%3A189%3A25%29%0A%20%20%20%20at%20async%20FlowrAnalyzerCache.stepTapeUntil%20%28%3C%3E%2Fsrc%2Fproject%2Fcache%2Fflowr%2Danalyzer%2Dcache.ts%3A131%3A4%29%0A%60%60%60%0A%0A%2D%2D%2D%0A%09"}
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
[visualization with mermaid](https://mermaid.live/view#base64:eyJjb2RlIjoiZmxvd2NoYXJ0IFREXG4gICAgbjAoW1wiYFJTeW1ib2wgKDApXG4qKnVua25vd24qKmBcIl0pXG4gICAgbjEoW1wiYFJOdW1iZXIgKDEpXG4qKjAqKmBcIl0pXG4gICAgbjIoW1wiYFJCaW5hcnlPcCAoMilcbioqdW5rbm93biAjNjI7IDAqKmBcIl0pXG4gICAgbjYoW1wiYFJOdW1iZXIgKDYpXG4qKjIqKmBcIl0pXG4gICAgbjUoW1wiYFJTeW1ib2wgKDUpXG4qKngqKmBcIl0pXG4gICAgbjdbXCJgUkJpbmFyeU9wICg3KVxuKip4ICM2MDsjNDU7IDIqKmBcIl1cbiAgICBuOChbXCJgUkV4cHJlc3Npb25MaXN0ICg4KWBcIl0pXG4gICAgbjEyKFtcImBSTnVtYmVyICgxMilcbioqNSoqYFwiXSlcbiAgICBuMTEoW1wiYFJTeW1ib2wgKDExKVxuKip4KipgXCJdKVxuICAgIG4xM1tcImBSQmluYXJ5T3AgKDEzKVxuKip4ICM2MDsjNDU7IDUqKmBcIl1cbiAgICBuMTQoW1wiYFJFeHByZXNzaW9uTGlzdCAoMTQpYFwiXSlcbiAgICBuMTVbXCJgUklmVGhlbkVsc2UgKDE1KVxuKippZih1bmtub3duICM2MjsgMCkgIzEyMzsgeCAjNjA7IzQ1OyAyICMxMjU7IGVsc2UgIzEyMzsgeCAjNjA7IzQ1OyA1ICMxMjU7KipgXCJdXG4gICAgbjE2KFtcImBSU3ltYm9sICgxNilcbioqaSoqYFwiXSlcbiAgICBuMTcoW1wiYFJOdW1iZXIgKDE3KVxuKioxKipgXCJdKVxuICAgIG4xOChbXCJgUlN5bWJvbCAoMTgpXG4qKngqKmBcIl0pXG4gICAgbjE5KFtcImBSQmluYXJ5T3AgKDE5KVxuKioxIzU4O3gqKmBcIl0pXG4gICAgbjIzKFtcImBSU3ltYm9sICgyMylcbioqeCoqYFwiXSlcbiAgICBuMjVbXCJgUkZ1bmN0aW9uQ2FsbCAoMjUpXG4qKnByaW50KHgpKipgXCJdXG4gICAgbjI3KFtcImBSU3ltYm9sICgyNylcbioqaSoqYFwiXSlcbiAgICBuMjlbXCJgUkZ1bmN0aW9uQ2FsbCAoMjkpXG4qKnByaW50KGkpKipgXCJdXG4gICAgbjMwKFtcImBSRXhwcmVzc2lvbkxpc3QgKDMwKWBcIl0pXG4gICAgbjMxW1wiYFJGb3JMb29wICgzMSlcbioqZm9yKGkgaW4gMSM1ODt4KSAjMTIzOyBwcmludCh4KTsgcHJpbnQoaSkgIzEyNTsqKmBcIl1cbiAgICBuMiAtLi0+fFwiYnJhbmNoIG9uIHVua25vd24gIzYyOyAwICgyKSBpZiBUXCJ8IG42XG4gICAgbjIgLS4tPnxcImJyYW5jaCBvbiB1bmtub3duICM2MjsgMCAoMikgaWYgRlwifCBuMTJcbiAgICBuMCAtLT58XCJmbG93cyB0b1wifCBuMVxuICAgIG4xIC0tPnxcImZsb3dzIHRvXCJ8IG4yXG4gICAgbjcgLS0+fFwiZmxvd3MgdG9cInwgbjhcbiAgICBuNiAtLT58XCJmbG93cyB0b1wifCBuNVxuICAgIG41IC0tPnxcImZsb3dzIHRvXCJ8IG43XG4gICAgbjggLS0+fFwiZmxvd3MgdG9cInwgbjE1XG4gICAgbjE1IC0tPnxcImZsb3dzIHRvXCJ8IG4xN1xuICAgIG4xMyAtLT58XCJmbG93cyB0b1wifCBuMTRcbiAgICBuMTIgLS0+fFwiZmxvd3MgdG9cInwgbjExXG4gICAgbjExIC0tPnxcImZsb3dzIHRvXCJ8IG4xM1xuICAgIG4xNCAtLT58XCJmbG93cyB0b1wifCBuMTVcbiAgICBuMTkgLS0+fFwiZmxvd3MgdG9cInwgbjE2XG4gICAgbjE4IC0tPnxcImZsb3dzIHRvXCJ8IG4xOVxuICAgIG4xNyAtLT58XCJmbG93cyB0b1wifCBuMThcbiAgICBuMjUgLS0+fFwiZmxvd3MgdG9cInwgbjI3XG4gICAgbjIzIC0tPnxcImZsb3dzIHRvXCJ8IG4yNVxuICAgIG4yOSAtLT58XCJmbG93cyB0b1wifCBuMzBcbiAgICBuMjcgLS0+fFwiZmxvd3MgdG9cInwgbjI5XG4gICAgbjMwIC0tPnxcImZsb3dzIHRvXCJ8IG4xNlxuICAgIG4xNiAtLi0+fFwiYnJhbmNoIG9uIGkgKDE2KSBpZiBUXCJ8IG4yM1xuICAgIG4xNiAtLi0+fFwiYnJhbmNoIG9uIGkgKDE2KSBpZiBGXCJ8IG4zMVxuICAgIHN0eWxlIG4wIHN0cm9rZTpjeWFuLHN0cm9rZS13aWR0aDo2LjVweDsgICAgc3R5bGUgbjMxIHN0cm9rZTpncmVlbixzdHJva2Utd2lkdGg6Ni41cHg7IiwibWVybWFpZCI6IntcImF1dG9TeW5jXCI6dHJ1ZX0ifQ==).
			
_As the code is pretty long, we inhibit pretty printing and syntax highlighting (JSON, hiding built-in):_

```text
{"type":"response-file-analysis","format":"json","id":"1","cfg":{"graph":{"roots":[0,1,2,6,5,7,8,12,11,13,14,15,16,17,18,19,23,25,27,29,30,31],"vtxInfos":[[0,[2,0]],[1,[2,1]],[2,[2,2]],[6,[2,6]],[5,[2,5]],[7,[1,7]],[8,[2,8]],[12,[2,12]],[11,[2,11]],[13,[1,13]],[14,[2,14]],[15,[1,15]],[16,[2,16]],[17,[2,17]],[18,[2,18]],[19,[2,19]],[23,[2,23]],[25,[1,25]],[27,[2,27]],[29,[1,29]],[30,[2,30]],[31,[1,31]]],"bbChildren":[],"edgeInfos":[[2,[[6,{"id":15,"when":true}],[12,{"id":15,"when":false}]]],[0,[[1,0]]],[1,[[2,0]]],[7,[[8,0]]],[6,[[5,0]]],[5,[[7,0]]],[8,[[15,0]]],[15,[[17,0]]],[13,[[14,0]]],[12,[[11,0]]],[11,[[13,0]]],[14,[[15,0]]],[19,[[16,0]]],[18,[[19,0]]],[17,[[18,0]]],[25,[[27,0]]],[23,[[25,0]]],[29,[[30,0]]],[27,[[29,0]]],[30,[[16,0]]],[16,[[23,{"id":31,"when":true}],[31,{"id":31,"when":false}]]]],"mayHaveBasicBlocks":false},"entryPoints":[0],"exitPoints":[31],"returns":[],"breaks":[],"nexts":[]},"results":{"parse":{"files":[{"parsed":"[1,1,1,42,38,0,\"expr\",false,\"if(unknown > 0) { x <- 2 } else { x <- 5 }\"],[1,1,1,2,1,38,\"IF\",true,\"if\"],[1,3,1,3,2,38,\"'('\",true,\"(\"],[1,4,1,14,9,38,\"expr\",false,\"unknown > 0\"],[1,4,1,10,3,5,\"SYMBOL\",true,\"unknown\"],[1,4,1,10,5,9,\"expr\",false,\"unknown\"],[1,12,1,12,4,9,\"GT\",true,\">\"],[1,14,1,14,6,7,\"NUM_CONST\",true,\"0\"],[1,14,1,14,7,9,\"expr\",false,\"0\"],[1,15,1,15,8,38,\"')'\",true,\")\"],[1,17,1,26,22,38,\"expr\",false,\"{ x <- 2 }\"],[1,17,1,17,12,22,\"'{'\",true,\"{\"],[1,19,1,24,19,22,\"expr\",false,\"x <- 2\"],[1,19,1,19,13,15,\"SYMBOL\",true,\"x\"],[1,19,1,19,15,19,\"expr\",false,\"x\"],[1,21,1,22,14,19,\"LEFT_ASSIGN\",true,\"<-\"],[1,24,1,24,16,17,\"NUM_CONST\",true,\"2\"],[1,24,1,24,17,19,\"expr\",false,\"2\"],[1,26,1,26,18,22,\"'}'\",true,\"}\"],[1,28,1,31,23,38,\"ELSE\",true,\"else\"],[1,33,1,42,35,38,\"expr\",false,\"{ x <- 5 }\"],[1,33,1,33,25,35,\"'{'\",true,\"{\"],[1,35,1,40,32,35,\"expr\",false,\"x <- 5\"],[1,35,1,35,26,28,\"SYMBOL\",true,\"x\"],[1,35,1,35,28,32,\"expr\",false,\"x\"],[1,37,1,38,27,32,\"LEFT_ASSIGN\",true,\"<-\"],[1,40,1,40,29,30,\"NUM_CONST\",true,\"5\"],[1,40,1,40,30,32,\"expr\",false,\"5\"],[1,42,1,42,31,35,\"'}'\",true,\"}\"],[2,1,2,36,84,0,\"expr\",false,\"for(i in 1:x) { print(x); print(i) }\"],[2,1,2,3,41,84,\"FOR\",true,\"for\"],[2,4,2,13,53,84,\"forcond\",false,\"(i in 1:x)\"],[2,4,2,4,42,53,\"'('\",true,\"(\"],[2,5,2,5,43,53,\"SYMBOL\",true,\"i\"],[2,7,2,8,44,53,\"IN\",true,\"in\"],[2,10,2,12,51,53,\"expr\",false,\"1:x\"],[2,10,2,10,45,46,\"NUM_CONST\",true,\"1\"],[2,10,2,10,46,51,\"expr\",false,\"1\"],[2,11,2,11,47,51,\"':'\",true,\":\"],[2,12,2,12,48,50,\"SYMBOL\",true,\"x\"],[2,12,2,12,50,51,\"expr\",false,\"x\"],[2,13,2,13,49,53,\"')'\",true,\")\"],[2,15,2,36,81,84,\"expr\",false,\"{ print(x); print(i) }\"],[2,15,2,15,54,81,\"'{'\",true,\"{\"],[2,17,2,24,64,81,\"expr\",false,\"print(x)\"],[2,17,2,21,55,57,\"SYMBOL_FUNCTION_CALL\",true,\"print\"],[2,17,2,21,57,64,\"expr\",false,\"print\"],[2,22,2,22,56,64,\"'('\",true,\"(\"],[2,23,2,23,58,60,\"SYMBOL\",true,\"x\"],[2,23,2,23,60,64,\"expr\",false,\"x\"],[2,24,2,24,59,64,\"')'\",true,\")\"],[2,25,2,25,65,81,\"';'\",true,\";\"],[2,27,2,34,77,81,\"expr\",false,\"print(i)\"],[2,27,2,31,68,70,\"SYMBOL_FUNCTION_CALL\",true,\"print\"],[2,27,2,31,70,77,\"expr\",false,\"print\"],[2,32,2,32,69,77,\"'('\",true,\"(\"],[2,33,2,33,71,73,\"SYMBOL\",true,\"i\"],[2,33,2,33,73,77,\"expr\",false,\"i\"],[2,34,2,34,72,77,\"')'\",true,\")\"],[2,36,2,36,78,81,\"'}'\",true,\"}\"]","filePath":"/tmp/tmp-1135284-FXHWKHhAck10-.R"}],".meta":{}},"normalize":{"ast":{"type":"RProject","files":[{"root":{"type":"RExpressionList","children":[{"type":"RIfThenElse","condition":{"type":"RBinaryOp","location":[1,12,1,12],"lhs":{"type":"RSymbol","location":[1,4,1,10],"content":"unknown","lexeme":"unknown","info":{"fullRange":[1,4,1,10],"adToks":[],"id":0,"parent":2,"role":"bin-l","index":0,"nest":1,"file":"/tmp/tmp-1135284-FXHWKHhAck10-.R"}},"rhs":{"location":[1,14,1,14],"lexeme":"0","info":{"fullRange":[1,14,1,14],"adToks":[],"id":1,"parent":2,"role":"bin-r","index":1,"nest":1,"file":"/tmp/tmp-1135284-FXHWKHhAck10-.R"},"type":"RNumber","content":{"num":0,"complexNumber":false,"markedAsInt":false}},"operator":">","lexeme":">","info":{"fullRange":[1,4,1,14],"adToks":[],"id":2,"parent":15,"nest":1,"file":"/tmp/tmp-1135284-FXHWKHhAck10-.R","role":"if-c"}},"then":{"type":"RExpressionList","children":[{"type":"RBinaryOp","location":[1,21,1,22],"lhs":{"type":"RSymbol","location":[1,19,1,19],"content":"x","lexeme":"x","info":{"fullRange":[1,19,1,19],"adToks":[],"id":5,"parent":7,"role":"bin-l","index":0,"nest":1,"file":"/tmp/tmp-1135284-FXHWKHhAck10-.R"}},"rhs":{"location":[1,24,1,24],"lexeme":"2","info":{"fullRange":[1,24,1,24],"adToks":[],"id":6,"parent":7,"role":"bin-r","index":1,"nest":1,"file":"/tmp/tmp-1135284-FXHWKHhAck10-.R"},"type":"RNumber","content":{"num":2,"complexNumber":false,"markedAsInt":false}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,19,1,24],"adToks":[],"id":7,"parent":8,"nest":1,"file":"/tmp/tmp-1135284-FXHWKHhAck10-.R","index":0,"role":"el-c"}}],"grouping":[{"type":"RSymbol","location":[1,17,1,17],"content":"{","lexeme":"{","info":{"fullRange":[1,17,1,26],"adToks":[],"id":3,"parent":8,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-1135284-FXHWKHhAck10-.R"}},{"type":"RSymbol","location":[1,26,1,26],"content":"}","lexeme":"}","info":{"fullRange":[1,17,1,26],"adToks":[],"id":4,"parent":8,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-1135284-FXHWKHhAck10-.R"}}],"info":{"adToks":[],"id":8,"parent":15,"nest":1,"file":"/tmp/tmp-1135284-FXHWKHhAck10-.R","index":1,"role":"if-then"}},"location":[1,1,1,2],"lexeme":"if","info":{"fullRange":[1,1,1,42],"adToks":[],"id":15,"parent":32,"nest":1,"file":"/tmp/tmp-1135284-FXHWKHhAck10-.R","index":0,"role":"el-c"},"otherwise":{"type":"RExpressionList","children":[{"type":"RBinaryOp","location":[1,37,1,38],"lhs":{"type":"RSymbol","location":[1,35,1,35],"content":"x","lexeme":"x","info":{"fullRange":[1,35,1,35],"adToks":[],"id":11,"parent":13,"role":"bin-l","index":0,"nest":1,"file":"/tmp/tmp-1135284-FXHWKHhAck10-.R"}},"rhs":{"location":[1,40,1,40],"lexeme":"5","info":{"fullRange":[1,40,1,40],"adToks":[],"id":12,"parent":13,"role":"bin-r","index":1,"nest":1,"file":"/tmp/tmp-1135284-FXHWKHhAck10-.R"},"type":"RNumber","content":{"num":5,"complexNumber":false,"markedAsInt":false}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,35,1,40],"adToks":[],"id":13,"parent":14,"nest":1,"file":"/tmp/tmp-1135284-FXHWKHhAck10-.R","index":0,"role":"el-c"}}],"grouping":[{"type":"RSymbol","location":[1,33,1,33],"content":"{","lexeme":"{","info":{"fullRange":[1,33,1,42],"adToks":[],"id":9,"parent":14,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-1135284-FXHWKHhAck10-.R"}},{"type":"RSymbol","location":[1,42,1,42],"content":"}","lexeme":"}","info":{"fullRange":[1,33,1,42],"adToks":[],"id":10,"parent":14,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-1135284-FXHWKHhAck10-.R"}}],"info":{"adToks":[],"id":14,"parent":15,"nest":1,"file":"/tmp/tmp-1135284-FXHWKHhAck10-.R","index":2,"role":"if-other"}}},{"type":"RForLoop","variable":{"type":"RSymbol","location":[2,5,2,5],"content":"i","lexeme":"i","info":{"adToks":[],"id":16,"parent":31,"role":"for-var","index":0,"nest":1,"file":"/tmp/tmp-1135284-FXHWKHhAck10-.R"}},"vector":{"type":"RBinaryOp","location":[2,11,2,11],"lhs":{"location":[2,10,2,10],"lexeme":"1","info":{"fullRange":[2,10,2,10],"adToks":[],"id":17,"parent":19,"role":"bin-l","index":0,"nest":1,"file":"/tmp/tmp-1135284-FXHWKHhAck10-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"rhs":{"type":"RSymbol","location":[2,12,2,12],"content":"x","lexeme":"x","info":{"fullRange":[2,12,2,12],"adToks":[],"id":18,"parent":19,"role":"bin-r","index":1,"nest":1,"file":"/tmp/tmp-1135284-FXHWKHhAck10-.R"}},"operator":":","lexeme":":","info":{"fullRange":[2,10,2,12],"adToks":[],"id":19,"parent":31,"nest":1,"file":"/tmp/tmp-1135284-FXHWKHhAck10-.R","index":1,"role":"for-vec"}},"body":{"type":"RExpressionList","children":[{"type":"RFunctionCall","named":true,"location":[2,17,2,21],"lexeme":"print","functionName":{"type":"RSymbol","location":[2,17,2,21],"content":"print","lexeme":"print","info":{"fullRange":[2,17,2,24],"adToks":[],"id":22,"parent":25,"role":"call-name","index":0,"nest":1,"file":"/tmp/tmp-1135284-FXHWKHhAck10-.R"}},"arguments":[{"type":"RArgument","location":[2,23,2,23],"lexeme":"x","value":{"type":"RSymbol","location":[2,23,2,23],"content":"x","lexeme":"x","info":{"fullRange":[2,23,2,23],"adToks":[],"id":23,"parent":24,"role":"arg-v","index":0,"nest":1,"file":"/tmp/tmp-1135284-FXHWKHhAck10-.R"}},"info":{"fullRange":[2,23,2,23],"adToks":[],"id":24,"parent":25,"nest":1,"file":"/tmp/tmp-1135284-FXHWKHhAck10-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[2,17,2,24],"adToks":[],"id":25,"parent":30,"nest":1,"file":"/tmp/tmp-1135284-FXHWKHhAck10-.R","index":0,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[2,27,2,31],"lexeme":"print","functionName":{"type":"RSymbol","location":[2,27,2,31],"content":"print","lexeme":"print","info":{"fullRange":[2,27,2,34],"adToks":[],"id":26,"parent":29,"role":"call-name","index":0,"nest":1,"file":"/tmp/tmp-1135284-FXHWKHhAck10-.R"}},"arguments":[{"type":"RArgument","location":[2,33,2,33],"lexeme":"i","value":{"type":"RSymbol","location":[2,33,2,33],"content":"i","lexeme":"i","info":{"fullRange":[2,33,2,33],"adToks":[],"id":27,"parent":28,"role":"arg-v","index":0,"nest":1,"file":"/tmp/tmp-1135284-FXHWKHhAck10-.R"}},"info":{"fullRange":[2,33,2,33],"adToks":[],"id":28,"parent":29,"nest":1,"file":"/tmp/tmp-1135284-FXHWKHhAck10-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[2,27,2,34],"adToks":[],"id":29,"parent":30,"nest":1,"file":"/tmp/tmp-1135284-FXHWKHhAck10-.R","index":1,"role":"el-c"}}],"grouping":[{"type":"RSymbol","location":[2,15,2,15],"content":"{","lexeme":"{","info":{"fullRange":[2,15,2,36],"adToks":[],"id":20,"parent":30,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-1135284-FXHWKHhAck10-.R"}},{"type":"RSymbol","location":[2,36,2,36],"content":"}","lexeme":"}","info":{"fullRange":[2,15,2,36],"adToks":[],"id":21,"parent":30,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-1135284-FXHWKHhAck10-.R"}}],"info":{"adToks":[],"id":30,"parent":31,"nest":1,"file":"/tmp/tmp-1135284-FXHWKHhAck10-.R","index":2,"role":"for-b"}},"lexeme":"for","info":{"fullRange":[2,1,2,36],"adToks":[],"id":31,"parent":32,"nest":1,"file":"/tmp/tmp-1135284-FXHWKHhAck10-.R","index":1,"role":"el-c"},"location":[2,1,2,3]}],"info":{"adToks":[],"id":32,"nest":0,"file":"/tmp/tmp-1135284-FXHWKHhAck10-.R","role":"root","index":0}},"filePath":"/tmp/tmp-1135284-FXHWKHhAck10-.R"}],"info":{"id":33}},".meta":{}},"dataflow":{"unknownReferences":[],"in":[{"nodeId":15,"name":"if","type":2},{"nodeId":0,"name":"unknown","type":1024},{"nodeId":2,"name":">","type":2},{"nodeId":7,"name":"<-","cds":[{"id":15,"when":true}],"type":2},{"nodeId":13,"name":"<-","cds":[{"id":15,"when":false}],"type":2},{"nodeId":8,"name":"{","cds":[{"id":15,"when":true}],"type":2},{"nodeId":14,"name":"{","cds":[{"id":15,"when":false}],"type":2},{"nodeId":31,"name":"for","type":2},{"nodeId":19,"name":":","type":2},{"nodeId":25,"name":"print","type":2},{"nodeId":29,"name":"print","type":2}],"out":[{"nodeId":5,"name":"x","type":4,"definedAt":7,"cds":[{"id":15,"when":true}],"value":[6]},{"nodeId":11,"name":"x","type":4,"definedAt":13,"cds":[{"id":15,"when":false}],"value":[12]},{"nodeId":16,"name":"i","type":1}],"environment":{"level":0,"current":{"id":53,"parent":"<BuiltInEnvironment>","memory":[["x",[{"nodeId":5,"name":"x","type":4,"definedAt":7,"cds":[{"id":15,"when":true}],"value":[6]},{"nodeId":11,"name":"x","type":4,"definedAt":13,"cds":[{"id":15,"when":false}],"value":[12]}]],["#sink:output",[{"nodeId":15,"name":"#sink:output","type":4,"definedAt":15,"cds":[]},{"nodeId":25,"name":"#sink:output","type":4,"definedAt":25,"cds":[]},{"nodeId":29,"name":"#sink:output","type":4,"definedAt":29,"cds":[]}]],["i",[{"nodeId":16,"name":"i","type":1,"definedAt":31,"value":[19],"iterated":true}]]],"globalEnv":true}},"graph":{"rootVertices":[0,1,2,6,5,7,8,12,11,13,14,15,16,17,18,19,23,25,27,29,30,31],"vertexInformation":[[0,{"tag":"use","id":0}],[1,{"tag":"value","id":1}],[2,{"tag":"fcall","id":2,"name":">","onlyBuiltin":true,"args":[{"nodeId":0,"type":32},{"nodeId":1,"type":32}],"origin":["builtin:d"]}],[6,{"tag":"value","id":6}],[5,{"tag":"vdef","id":5,"cds":[{"id":15,"when":true}],"source":[6]}],[7,{"tag":"fcall","id":7,"name":"<-","onlyBuiltin":true,"cds":[{"id":15,"when":true}],"args":[{"nodeId":5,"type":32},{"nodeId":6,"type":32}],"origin":["builtin:assign"]}],[8,{"tag":"fcall","id":8,"name":"{","onlyBuiltin":true,"cds":[{"id":15,"when":true}],"args":[{"nodeId":7,"type":32}],"origin":["builtin:el"]}],[12,{"tag":"value","id":12}],[11,{"tag":"vdef","id":11,"cds":[{"id":15,"when":false}],"source":[12]}],[13,{"tag":"fcall","id":13,"name":"<-","onlyBuiltin":true,"cds":[{"id":15,"when":false}],"args":[{"nodeId":11,"type":32},{"nodeId":12,"type":32}],"origin":["builtin:assign"]}],[14,{"tag":"fcall","id":14,"name":"{","onlyBuiltin":true,"cds":[{"id":15,"when":false}],"args":[{"nodeId":13,"type":32}],"origin":["builtin:el"]}],[15,{"tag":"fcall","id":15,"name":"if","onlyBuiltin":true,"args":[{"nodeId":2,"type":32},{"nodeId":8,"type":32},{"nodeId":14,"type":32}],"origin":["builtin:ite"]}],[16,{"tag":"vdef","id":16,"source":[19]}],[17,{"tag":"value","id":17}],[18,{"tag":"use","id":18}],[19,{"tag":"fcall","id":19,"name":":","onlyBuiltin":true,"args":[{"nodeId":17,"type":32},{"nodeId":18,"type":32}],"origin":["builtin:d"]}],[23,{"tag":"use","id":23,"cds":[{"id":31,"when":true}]}],[25,{"tag":"fcall","id":25,"name":"print","onlyBuiltin":true,"cds":[{"id":31,"when":true}],"args":[{"nodeId":23,"type":32}],"origin":["builtin:d"]}],[27,{"tag":"use","id":27,"cds":[{"id":31,"when":true}]}],[29,{"tag":"fcall","id":29,"name":"print","onlyBuiltin":true,"cds":[{"id":31,"when":true}],"args":[{"nodeId":27,"type":32}],"origin":["builtin:d"]}],[30,{"tag":"fcall","id":30,"name":"{","onlyBuiltin":true,"cds":[{"id":31,"when":true}],"args":[{"nodeId":25,"type":32},{"nodeId":29,"type":32}],"origin":["builtin:el"]}],[31,{"tag":"fcall","id":31,"name":"for","onlyBuiltin":true,"args":[{"nodeId":16,"type":32},{"nodeId":19,"type":32},{"nodeId":30,"type":32}],"origin":["builtin:fl"]}]],"edgeInformation":[[2,[[0,{"types":65}],[1,{"types":65}],[6,{"types":8192,"cd":{"id":15,"when":true}}],[12,{"types":8192,"cd":{"id":15,"when":false}}],["built-in:>",{"types":5}]]],[0,[[1,{"types":4096}]]],[1,[[2,{"types":4096}]]],[7,[[6,{"types":65}],[5,{"types":72}],["built-in:<-",{"types":5}],[8,{"types":4096}]]],[6,[[5,{"types":4096}]]],[5,[[7,{"types":4098}],[6,{"types":2}]]],[8,[[7,{"types":72}],["built-in:{",{"types":5}],[15,{"types":4096}]]],[15,[[8,{"types":72}],[14,{"types":72}],[2,{"types":65}],["built-in:if",{"types":5}],[17,{"types":4096}]]],[13,[[12,{"types":65}],[11,{"types":72}],["built-in:<-",{"types":5}],[14,{"types":4096}]]],[12,[[11,{"types":4096}]]],[11,[[13,{"types":4098}],[12,{"types":2}]]],[14,[[13,{"types":72}],["built-in:{",{"types":5}],[15,{"types":4096}]]],[19,[[17,{"types":65}],[18,{"types":65}],[16,{"types":4096}],["built-in::",{"types":5}]]],[18,[[5,{"types":1}],[11,{"types":1}],[19,{"types":4096}]]],[17,[[18,{"types":4096}]]],[25,[[23,{"types":73}],["built-in:print",{"types":5}],[27,{"types":4096}]]],[23,[[5,{"types":1}],[11,{"types":1}],[25,{"types":4096}]]],[29,[[27,{"types":73}],["built-in:print",{"types":5}],[30,{"types":4096}]]],[27,[[16,{"types":1}],[29,{"types":4096}]]],[30,[[25,{"types":64}],[29,{"types":72}],["built-in:{",{"types":5}],[16,{"types":4096}]]],[16,[[19,{"types":2}],[23,{"types":8192,"cd":{"id":31,"when":true}}],[31,{"types":8192,"cd":{"id":31,"when":false}}]]],[31,[[16,{"types":64}],[19,{"types":65}],[30,{"types":320}],["built-in:for",{"types":5}]]]],"_unknownSideEffects":[],"_ambientAccess":[[15,{"reads":["#options","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}],[25,{"reads":["#option:digits","#option:width","#option:max.print","#option:digits.secs","#option:useFancyQuotes","#option:scipen","#option:OutDec","#option:*","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}],[29,{"reads":["#options","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}]]},"entryPoint":15,"cfgEntry":0,"exitPoints":[{"type":0,"nodeId":31}],"hooks":[],".meta":{}}}}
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
{"type":"response-file-analysis","format":"compact","id":"1","cfg":"ᯡ࡙䂼ࢀܠ墠⹰ₛ⨢灓䤦栱䀭&℡ᤨ೨‶™堥樲Wؠ㰤䠧〬檧ᅎŢ尵礻ᬅᜲ╌⋈夥峴獊嗳䧊彬⢳ʰfጡ䊐Ōlဢ䲙獑җ㘱瞠傱▊祵ᄨ咸䕍ᖳ䮦嗵㢔ᤉ㛎άᜀג䀢㰠ተ噧0䨫րٔᓺ僪ö⅞ᐭ䬱怫熆㢀⃒*呋བ༲⻱拐挗笧䉬ᙇؠᗢϧ玑ᥙℋ⹌ṧܴ眱䋴  ","results":"ᯡࠣ䄬Ԁ朥ᢠ⹰ڀ■㚑䤦檲ⲐŒ≎ĸó⻀ᬵǸ吠拀ຨ㠠禥Ꮚᐰᨀ㢦瀠‣怫₱⧠ᝪ劭᫺⨡䲂ƴŔƄ¤ȄȠ峀˙憮牲凃㮓✾㸢䉧溔㤦⫋㗈L⨠ጳ౬怪ဣࠠ吡稠䄽ຠበเβ嫹籡㉮唦㴵᱀૦ᗨˈ඲â፼仂⃎晀吮㥳䰚呕睎⽟аⱊᔁ甥⏈兕ਦᬧ䲛敔Ⲱͳ敫玱畖Դ㎿Ⲏ㔊瀍吮❔ٕ垤柺㹃㻲䒦椾†犍倅㦩嬻䛈声←厯⩔ⵖ䏁᭸崹䰸㥍憅䱩玭፿ᯄ偬ₔଠH₶\"晠ȉᘠ᛬φᥒԢ䓱⨱#䨱䠠传ᅻᛨ⠠ڠ༉◁Ⓒ$ㆰ2䐠̛ᑀ˞䮢ⰰሴӑ儔娠ϐǬ䡊啺啰″ ㊣槢ᨠ̐↰ဤ̤娕၅䟫]ဲ婪䈍5丠̺緖䥛Ϣ䄁緗洔͡天ⶩ䛸భߔ䶆ᨧ橇⍲䘸䊡恆功氯ͪ冴溡祆ᠨ䣣深䕀巎ს᪴ჴゴ丽ᢍ㍚὞䶷洸➛帎஘஦䃷⎥斦孯䒽伮۵䣼ᅔ楣涞䨦惠な䐼椖呎ۂق጖䀺湝恕㑉ࢣ㄀ᨡ湨ੁā䬣გ哱䠫囵᫤ޢ₠⓶悉倨⛔䆲㋸㖷㊼䞷牢䑰䩲䙷䫪䵱嬀ⲓ穽䟔ᩋ䂐唔Ґṧ儡4ᔑᬇ化廗弓᪯䖯瑏且绿堗维࠮噆䵓İ㡖䅆䙢䁜ㄩẨ᙭⇅䀯䚸ᡖ㉘△㈼宵犢塳લ婳䪪䕶儹凕摖ᚓ䀺㛴渪␬穆巪⃒㎔㉸ᮣ㤾⍬⃏ỡî䨠繄ᕁ䂹Ū⁑㫵嬖䡒䀴凳გᾖ炧塔ᘐ㞨庾䬑店䈕⼊౭嫏帒纘ᩭǖ傣礬໳⇨レ䆼ⓩᦘ⋬ᇶ⒫娄㇬楨⃯ȓ塓䀸٦䙴⪠᪳厪㙍䨣㘽囷凫忕恿ᄄ桃嚨亹宎仓应⸬⿓性Ẁ湻俫溧㶮ه峋煵⁭嗢☍崋䧈䧍ₗ㖨᭣䦞⛀ⶣ␥⧐㚎楈⿏䶸⢎慃㳨ᅶ㢭妄⇬冹⚯ເऌㅇ∴Ⲍ㣈煼➨ψ࠺য庺ം◊䨐䀗Ԑ浌₨祪䅐⯩(⺍楸挪᥸ㆷ搘㋪ᅖ㒯头⧭婎⭐䗒叫ᘿ⑽!㺲׾㻵՜úᯱ㎅嬑ㅎჩ㕋☹㪮斾⽊䕀ᮂᕅⲠࠟ㋏㍕㎽̫޸䎜淈ஶ収ł柋樈₎ᦘ眨ᎊ抉፺暏ᕺ㋺⍫▋ⷶ堐喞姌䨑穿绉繸杪瓫Ãタ⮳㒾此屼煉乖䭆壘Ĵ慗ቴ嗙⮃⢸歳Ⲻ㥵涸㝨ᆠ卺䝳欉䣵ᨶ䝨古ʰ䁈ௗઞ䛡ᨿ䇷੆䥳䁈Ꮹ囱兖䐅⻐㪨㍇纀⓰䃬泋欭桤සᮛ⌞翨䚟泬⇨ɝФ㕝僸᪇恛✡㠭缝➉翷璩ེူ婁㨥ⅷ㑲孠愧ニ䣁檶梋Ქ偘ズ㛅ᬰˠ爼婸ᴸ㘪Ȅ䵒䀿煀ᴤ⍎厁ℿ᫒䎁ᠲ慲噀䵙Հ㉅䖍⟄䝧撘஠†ĜጵА━㥍儰槂╽抱ᤳ჆䢡㩊涘䴣矈͛⩢䁓↠擀ヾ䌌搸℀䐣獞笀ᚨ棶Ȩ㣎䆐ℱਣ⤘ᭋ䝒抈ཅ婓⇐栬⁴揂纺奌ឤ䴦ⓙ㤅ж 乚۔ઋॏ挠〱榒ܥ⃔䒀⇁ᩤـ畇哖䴣ླᎍᙳ㴢⠐感慦䚹ぶዳ㩝⣢⑛瑶樸熨㽳ുڹㇶᬢ㹽ļ㰣䌸Ϥ崢ᓹဩ䴵惼⥰ᐥ䃊౅怤⁬⡠峋䣴ᒶ䤹ွẫ扒⸣㢠獆ᰠg㒮嘬俜ള秲湙惁⧭叩倥㢍㡋ဲ恴⻦㓐局檾੫ᄴ怢傥ᠣԬⰱࡴ䔡⎘檶䊽佐 ᪑σ⦈⪠塱ჰʳⱒ恄ዣ洤䋉⮀䢏㗪乵ᛤɹဲ懫ᘛᒈޡ㿬˷甠ၷⱸ姤Ⓚ⒩Ự倹̪䗒䫆ጀ宻㒴余楏梵㈶䥿䟊曊᪕唠㱼ʄ!㰮囊ᫀ㧸⛑䴴碊❋穽⧙᝷䄎庈廒巈孳⪕ᜦᵍⵢ杜❡Ò䖡䳏䉀ྰ灑䒪䕇଑撵硽Ⱐ哢狋桭ᐶ偣倨䉎⪼⽕ù扺压ᗒછ಴疟㈊兄᫪惩卲善喵⻄ȋ㍊䀿堊䠤眃ⴔⰬ෴䧤刹殕勈⡐璠᷎嘢偽ဩ㖎嵛Ớ䧝ⱙ㝻㠚羌۽椭畦൴卫ψ梀ɣ࠷ា䒦㩑Ⳅ๹⒐Ł柝篵⾶攴㋦ᅆસԵ泴冥ݣ淌ఓ㙷ũ㙊煎圗ᆥ㡴◸岫皵஻ザ᭲ᘂ䅊䪾湣ᛱ░⶚凐墄Ƶᥫᓁ䊰狎⨅㷇教Ⰽ䂓᫿≶⃾㓪憏䇲潣⫵׊媚痚死ⲡ㹧㔺瞊↱ᰍⷰᵣ啊毘ᢽ㛕㑯眔㿄ở⭙╖㴾冚撜᪀ቕ䡔㚌揆㩤欝栫䪉凧₋᭟❔礏搶偉圤ᬥ狲㘒㍺抖篕⢯攓㑎Ⓖ熉ᡕ奐ସ㐷ڜ❢縷瓬䶖崶᧹湈䷳甧櫇囫呗㍭;甉幹༃桓淵卹㠱⇒䩃✕㖝癞䒦㻷潌࿵絟埪⠿笠梘䃸ෙ䐻填櫖䙬䇼㹗㚦₋䘡⇈ͩ䰻爏ᾙ彚䇤㉇媱䫰漬煪ᗂ摼挐屋䉚㬩㫊᎜䚺犯楪ญ犍㊽撃湻媜䫦㻰⮼撌曼Ū氿熿ᰳϐ匶峆ንឯⲔ❼䵽抾溰墍㕘疻卷▋欷㟴懩⾉洩巓ᣓ婵⏶㼺皙ᬼ絖潫䶑箽䷯ᮣ႑绉伷䊑ᚱ敮⼐䱥渽༔岽⅖㗂㒷䤅㰙癌㋴痵崍旅楽咛ម睶߇ໄ沔㈞᱕淿ᨆ寝ߴ緉䌛⺛域⭍章泦ჼ爐ᱠ䥱唞嫖庈娵ⰷ㛭ဍ盺ᶼᬫ౐⍨Ⰿ洚睬抮⳵ಛ珿刖ⴅ矗繌㿫沃ᮉ盾玃ἣ䛽З㤷井޵㕆ڎ໹硾ሄ᳅淌ᘛⴂൖᏕ㍛斏⛊祽毡Ყ巻ߕፇ孔䴮㪻唘㝼耎Ǻ泛曻ª櫯ጕ㖅瘯㴊ᝮⁿ懰㹯牸㛔岷䆙䟹㽚硞⸪熲⯮ⵗ好⯯⍿ⓛ⿧緎䔏〉ᗎปᚕ簊刾彗㿿㐠㖏㾀䀉怽䣾᝭倛⢠tגⷜ粽擮ഔ↵涖欪屒箶ථ漡㏑嬩焣汾䣕㟎帎浦䟕凋䓃朖晔綢㲞撾㿔ල恆株⾤᳇柮岗⿂籐᭺㆓澱ⳋ溮坰徶ᶔ曎棐殯͗潶䊕ީᱛ欺᭐⛗㱳┆爮羸氡敡䠯䫈糰⹞䃖柉㰻ⷖ娖䏚尷摾廷偪緥擡燳䗔崋擎沗旜ᔵ梞ᬑࡩ紓桁␑ᦵ瓻沶㰗㖱崿檎廓㾧粠惁㪒⡴ഽ檢ₗⶺ䍓旁堬篜䷝溪琯懙氣淮嘫ࢗ䋰№䒬䞻ᒨሖ⿐૞⣢ኾབ䫕ι朎⴮⾸尬ᴶ̒塰屬ᛡ⺗៞緷◡༯溽䋼὞未殮⏐Ỿᣰ啙ᶄᕮ〗ѽ峊ጱሕϟ䵝Ş匯ぶ␐氂䘯枱䍶ά疬瑱疖᳡䳑塳䐘ᾁ⺬灥捕拎ƮᲓ⌚ᩁⰮᎨ⶜ᇶ᎖㾹岇↎研෌捊Ṗ䀔ᖠɂᮈᩥ旞ⴱ我偽⊀᪦搨憪≮曱ᱷ箺͖ቦ䰪硸扄ᮡʫ冱⊃污劬➭᱈ḩ㔕䒑㘂Ⴎ䎭柃揻⪑綨㉧≄懡Ж埙籼ᄑক牨捾᎚⭒䡴搌杁㼑寈渆ხ檭⡽ቹ槁癮ֱ挔᷑㨑ễ䋅溩炐犔簥᡾欫ᗍ䍎᳚⹩璍掤ᾮ繨塽掻斞焯㱡崜ᄞ⾬纯挗⠑Ⴎ寒㲅ᾎ稵岤ϳ朱娮ூ⎱᱆呬䙳㑒ᖩ嵩囈拾ᴺखኋ浩ቱ刯ᒅጴᭉ攩割拣ự啪㉹粭Ⴙ洨ぢ屋榉ṯ媑綍ኑ䅩⯃厒ᩉ䦪瞤劆ᅱ罨ⱼᎊᙺ嚓㉽Еᯁ烐橳⊦᷉ณⲈ珬ᓹ狩ࢉ匒溉ܩ嚉⧘ᒆ朔㙳掦ዹⓩ徧搜Ἁ᠕粐∡ᏹ䈑ɴ淗ॡဠ>䨲红學⓴⨢ࢴ༨旄ㄍ࠳瞌✂乒ㆾ梣攀㕒вⓆ᪆ⶬ搳䳙䛇干↸咯曐ⓓ嫉᳍♎㚓⡲䞕旃娃⸼操⟶㏣ඏ䓜䑬⹕ᶹ❾稢㟒犸夘☮㥲⎽䊵毊◕桻ݶ䖣䎼㨿ᴗے㪸㌁㢵杶㯂ᮿ䊽擒㧒າˉ社ⷲ濈ࣷ簕怃 㳠ћ䡓⾰哷㦍䅂䢽糬ᮁ啃羹䓀ᔂ㲴碼䴐稀㩑Ծ䳨ᗧ䒣偽䴞秡⿒澺ഄ᜶㑼䏎䊶䔊➫ᖶカ⟉厒㯏㣫䘬♌㉹㽙ᐲ㏜㈵沺ᒉ㪲ࡻⓝᖯ壣ᙺ拃᠈♋ųᲣ䗮㍲䕱䦍᭎㞜殾ጂ娎㮓典⌊孺㾓䊼శ壚㐂䩽磀䛉⟳㑵㴊ᐟ圓悲 ʱ䛉禾䆜䆆ᣂ奿倜璇狐զⱬ孷䙌Տゃڇ᳜䥐⾒假獃ᖥ䨒湵糔夶ೢ䥵狆啗ௌ䭴᫂嚤⨰圇拝㖩⬴唴篾⇐ⱚ儙㳉լ⧪廄滗⤥⺚廤⭁內౔眶⫄◵⻘䈛㟾唭䲊䃇ࣟ㫍䭂䝵嫫啽㈊䪶ⷴᇟ⯂瀚͎堬⠼糶೑㗟䵒塔囟禋⻒䣆泈䨀Ⲓ沚祫ᥢ嚴愘呑չ⸪瑔⻁㧼⫢秷⟱戗⶚弥Ọ纸榘歔灉ᔴ眚哅絀ⷓ⻆䚧Ǘ䕵俪䔆૒ൂ沄䇆ᯰ╫䡦偱䓆煈殪糔ᯩ奪榏૗擓嗧伊䟆竘䷞䫄庄滸㔢漺䵂⛝犫㚤敗筝稚Ɽ廸Ⳙ敨๺樦Ꮕ䷄⧒繦僡旻⪒佖峏䵺泀他揊ฆ槸䂷❅䇞⧯㓖烗凈檖䂧ⓕ淸泮䔷⑝ⶲ䠺熗໎㖚渼䨵◌㦞癖䑕ⷒⷕ浿◵懘┮洲塵櫑渝ས巄ọ瘎樐柖ᓀ䵞橆媴䧀疄沨皴䯛斑洜浖畉㖆⪆妕ⳃᶌ櫮叹南᷼澯Ɣ篝ᕴ济姕杀ᗆ沾弶េ巫濏㎖拕崩⽂嫗♕ᗄ滶徖病㈗洦䴙䟌夲滚焗磊㦫侦紖ᇕ㬕櫔峔埁ⶶ次寖῝嘚珦埖矔祾作窴႓╣ⴤ䣶ς匁䋉൩‮勬惑፫Ɑ務≄ᝪͶʝហູٳʼ☱磫噼䪁ុઢ㚦琫ᐽየ䡵ᄆጹӪွ⏤ῑ㛪扯㉡⁙ଡ๡扇ᆫ㷪⹺猚咑揫ትተÿᯫ敲ᷯ䦤娖ǆ䴩橒世᧕᷋ⸯ✗䣓㖤৺纗㻭昜渎倗俕͘ᴂ怯り㶖漄䑶硜䏮泎启廆ο⹪甴终綨ᥩ恬ߍᏹᩖ䜴拋䕡⨡懔㊊洤᮷ⷔ䂔䎱Ⲛ慬寝㵄⧷᯦燞绦眖匭⤻椷䮁䑥㓚ᴠ渶嚘ᛚ縔此䴙濏緰ᥬ嶴珚ẙ椞䉮ீḐ⧉䫭㊏䔠ᢾ嗯媉෕䯩彆埅淣᫦滮䧬卽漌糮ϐⶹ⽰䨭翍Ќ⳹昮媎珁⧙喕乄楖櫘焮櫔槎檲搭庙ⵔᤖ紬矉纛歜彵暊同᲻ᠡ䅏獀޻ҕ䁆㕨Ḟ櫭⿌ແ᫹硯᧒Ꮈ塄䱬⃝絎⥙堕纀Ꮇᥴ穯᪓።墉淶犒╏ᩉ穏⢔㍯椎磄⪓ⶇᴒ溶ƈ㨕ḡ妴ゆ㴰嬵盌䖓厓漉䉎᱁浈庵僭䢃ఒ巁減㟒㎬ᴔ䳬墐絩᡹䕗̀ఔ䳞灭槄斻ᯰ目权珯濠囶ປ䮛Ⱪ冗㿆᷉ḥ烍᫔⭌⧡潮旟厈棁毬涎⯷當埭悒匾怅济ᎈ஍᪥塖疜⸚孭磌䷘氇ు佬▒椶嶵橏᫏ᮍ汜揌ɐ丘尖彏淣䍗䤮䠥⦊᷾奚䘗䍁䬨భ抗䳂Ꮔ㊩廬㧒ᯥ෺潖䞍⭢潰喎ᩈ歐尾䶖එ஗⪙䷅ⶈ䗒對憌㭜区濽紴᎖厵岥䛤殉吃歝囏溟簘ᥕ伙宁猲Ⲏ䅬₅畹夹䆍ㆂ㎣寥猬ক䍤崕琸瓐篞塽翏嚙㭉濥♧濌ᮤ仮氕⎌䦛孪妌⺈篿怒厌ĉᮭ嫝操ℜχ瓁煬㞓珯弙簬ㄎ䜿帶堌ඈ߀壎席も⟵奭玍憕宆奁枍玛尘ⲝ戾嵉毘庹瀉儝殑尮瘆䦋䏙儠⑇➏捫ή渼啭㎬壹䬌䎄善㴅块⤓緔㽙梼ᤎ❇帣沼ᮒ筒槝呴玆⯝孃氬勄實㸓独㖙䕣殃咾㕅句⠫䱕疃㹽ᬣ䪽ᆏ吙ᬃ樎礝䯮以溿ᓘ㬧瀖溄͋ܢ怓忍恄Ꮾ㩃䗺䤄去壃杕忋柜娓䈌綈妇⻩瑍⻛ូ侍硵▒ᝳ佋巏䙖៪宝凷椙ㆺ嶃昏匒㟡㵫昏䆏ៀ㯐欄℉㶶塻婏⌄吃᧳爿甖㐈㵍夌䦌䬶㲜疿⛟搅巉絏焉枤㷞䭏㬏䠁忒攼瞞ᎅ൙䍼䜎㮠㭐䝬夘筧ଫ糾ڞ篗㼧拍㻛巣㾝剽㜅᜷岳礅羖ต屛倽⨄睍嵕秿夃封㠹䰾㔚З㿦庼嶀权屇祕ᬏ瞢嶋剤元址繃粄皇堌氋眍折珐罻翵洌㝀湭燿⯜㟁㥁暌䬀䖪條䱽எᝊ徧兝嘏曻㭧䳾羌ழ᪻䡾樑濓梇䅽᨜毌续噜箎ࠏᯛ崭ᄄ秜纛冾喘ਃ孓䢔⛊㗫㘛替嘃溩檅炎䈆⿘礓䃽⃈㟟ᱫ嗟枌俨絝叜樞✸紃懝埇༵㾌攴往侙硧羗䔙瀒㯻䦜༈彟娫偷猌睙ᦇ晟娒彺㫾啾ἔᾎ忋䞷ŋ毸㴻槴盱㯩ࢷ塭☍ᶌ幻䝏皊ྪ稅狜ؕ⽘㩯䡶̋〚歟穝瘛潭漃溏縖欨㤚䂿ஜ濓磻徼䨒翂溿ޜᔕསᴍ瀠␮瞘ࠋ榺亯祷感ǜ搔嗸Ὁ䳇瑓䚞㿊䴁箯ು殧␃㕌਒翴罧Ჷ㙮剾⻘㐋⾼幏氕敧ຝࠒ㟲漳粷灖壞弙㌆澯㸵祰檫ⰽ〩᯵罓㱵砙儾㪸眎⟈窴笅淏ۜ沓叢啳峭ᐿ刮ล澅恫䊐֓惣ཝ㻳嗥⽥䶇㠎䀾㛘΄ₚ繄ڦ歏ќݖ䏩⼪▤矯庡䌘瘅Ⳟ滴算涟ᅽ笖㳺睟㷘୐⼾ܘ纃ん㻨᣻搠怜ᔐ㯮嬶˫爏䌞捩➥⫘໬硈ᖗ⿜ᴔߡ欩籣瓰㿊␙倾㏄౜ᮖ޸⵩畄⣬㉱෺₱䓁ⴰ䲃ᆠ撽Ꮐ䃃⣨歁㒾㚉䡴ĠТഹ恤੗Ⴋጰ䚂⫨䵂ᣳ僳ೖ␔˦網๫㑑搣䆈䄃ϩ乓岡デ䡜㌑乞瀨᠈႞䆂祦⛟㍌ᰓ⻷॒Ϭ௿䤆Лⰺ節↔墤ᵇش帐㡜弻綧矟䩎⠥怷⿇㪏簐᳷㠝某㱇徟緄ਟ峚尹渷濌䄫櫭榗ឌ䨭⑊ፕʑ㇋售纚核឴≟ࠀዟ㣝䄖ᡄ䝲ϗ皩垞䨦ⰾ㢞檷װᣟ㶣ሮ峹䝲籼ภ㶡撤₅灪䅜߷桇㱼ሔ翸佅□ൊ䝶ㄤ∱ႃǱۛ渨堢爨䁖羈᱾౻壾㒤ᓍ⮰盨䖈Ꮀ咝栭䶢䮕䊉㑯䆡㭈吇塺㸧ے滛㇣撐偁⽓䊃㎧䐞搚⤴䟙缂ؒᚣ⍂ギ巹⃁░畻嘖␘в濐⇳㪤ᩀ硣ᗳ剟炼崬ᑳ乁硺㸊叔凅㰞擗㐝瀨㷳ᄝ痒൤┚孙水ড䄤㤸ῐ䦢溑硋ὊΗ㜓卑㽦痋㞺૔䟼ᵨ倽⺯⧮笶⍝୔㯱䜘ȱ⒀䇍祤ᛉᡣ㜯ᕹ椔沼࿇䥮䚛搽ғㆾעᅷɂ䪩⇵殄ϔུ⽁䵥➍䁬皻؈ႅ⁝Ы繷उ㵬೯䢱䭧⎃⏅ㄸ䘊ᰟⷣᦖ੊缦⊾೏厡姤ऱ硲噞䙾ᱏ㉽䎫◠㢬嵳㐌㠡⁦戵弤煲䝜ᙷ㳃炪ߵᣤ˒౅岱㑦俍粝仨〰᫟ใ֫托磓⍫ॄ㫱澦傺㾭熅⨡Ὠ嶔港䙚ý擈㞘㾮癥㸻瑵煠樜ჸ箝羭๞磲የ䪬Ⱙྚ✼䖻光گ槯ⰳ崒≉㢴⋛ฟᖑᄉⴉ屭仚ݶᯘ庂䄐ᙈ棂揹ន唑墹ⴱ㱬䦖䖌᎐䀳㝔هՊፀ䱬㨩盦丆寓৤❻橯㢃䀬ɉ棖ብࢬ㑑㞛䜰ቤ৯䛢ᩄ䋂ϓ♖圬挬䧰㮑ᕇ揆办焬殁ᒘ熂➪滯┓手౒⫑殧䲻技ǹ⒆浤䚼䅪穎擯扒䦂㭊ངἴ౯᳕嫱ᘸ笳⊪੖ஈ掴疬⣎䠤จ⩽ং⟄Ⴀ珌ࡩ㷡ᝨᦒम䰎䕄缍䲝凡⢁ᶨ䚲⠶ᩌཛྷ᎔䬅傎ᨥ䪸牵ᆾ▫⸄玢⹬党筋ቑ凒⸑ن㸷恣䧚䛑ᄈ羃䆭幜䓝叇咬▮缚┵Ѱ䧳䖃戈歴ね畎Ԟ右ౢ⢉㨙؉㪎ㅛ٢䪿㳲婩๧⒴剶什⌁₇㤰⿕槻ⓩ比䍳⸨ᵀᒹ抪䷒㞡筅㼺ٰ䅕䒯⍴惂畯噋㒫㒺䴢⦚䡤⼎穴Ž╆ᔉ㴃ᐐ൜Ἣ㶄供䶑攫䛅䁷僞ᡭ᳄噳⌐ᩋӭነ䩪⦉㢆㴀䙹ᅨ改Ꮨ癲⤗啚䲫Ꮡ䱰㷱埧ጾ粞἞Ձ᳌偣乬捕擮፛烦⍹健漼檟਀םᱷޣὭ歍䴑Ᏼಲ⾾啦㌹ઙ⧳▂ᯐ擒僮䭛⒲掶侶㳑崛嚼⚉ᥙ⟋ᕴ曒Ზ歄┎劜ऌヹ▆㊱ⶠ㇌ӽṬ䢃棬䑂䓧卉伴㟩ކᦴ皍盘曇ᐔ拂᳨͐㓎⊣唁䙞ㄋ㔻䁯ᆚ䓭ᠼ峲缅㧴ᴄ吅番㖉䒇᮵亟湆○ᕬ䊓ɩ=愊牽䯦┉䤨঺⩱夳斩掼倳啪㚶唉ᘃ䨂㪙㌄媾ʃ夽❛቟ⶒ环㭑अ⋄伖≉稙綽塤妝攓䁜䱒懫䭛Ὠ狶䣾☙⨅欵㚌稙☽Ꮷㇲ竭ᵃ磮戠⣺⋉咆瞵墥ᦥ枑ረ岒㹭὏攓爪䦌㗹岫妺੪刁┻ቔ怤ԫ烸僁೪উ౦ຳち戶䑃۴ᝃ͢⍂⣸ヵ෺ತ䯁̲稳凟⅋ኴᳰ戠㱍౎捯⁆૑䪁缰⑴र拎ᩌẒᎬ⬩㲯梏ಥ䧠㊉捄抾ٲᒰ栗ế⸲⯯ᩂᬱ爵䶭岙䀶喹㙱㤯◯ნ䑼䯮彄挔犤玡㢹廧ஶ报姬׀忨涪㈨䩁䳤䋇ຆぉ᜷ጸ↜ভ斓ᮈ濓灏筏㣬᏿䶬䣥ᦄ䱿䊞纤⑽ហ瘂₪煗磽㵌䧦╙嚅孍š娎ᚇ᠌垫癌㓠峸唯佡ヅ㪇戸⯝嫘ᓷṲ乕㟨⹉瞉籷ฆ⑚䩻䚿࿖䕊枫ỷ႓وⵟࣈ੮ไ㭅̈́㱷䦆槓朿គ姓筪❉䣹⏑玘ⶱ㏆ঽ๺攨ᜨᇤ淳♭敗ᴀᏼ䨲塅∹㸎ų楝ᖬ柲䎒慬͙岤䪃䵲⽥Ῠ晱纚▣曫ᱜ籒翫ཛ䴃㋥䧾ゑ篇㙸亃晏ᛱᜒ䋌湌牚૭犟ೊ⤙箛慶㊍敔暷ᙘ嘪ᗭӉ䳮匐⹾⩅ྵࡰ繩ժ新婕܃ᩊ湚拉䬬࡜ⅉ业䴹䦘㧟擣攪淃壋⅑ଋ䮺⠩⊵稅㩼煺ᕯ婑Ẕ兒杉ፄ撦䬎䱅⸵ᮆ䷂穨◯ᚴ喜糋媐䥞糏㌹⨙㨙䒶徽ᦊ☉ࢢ嘜儒ᚯᣒ૥㋌⫕⠥ဤ枷䖔單ᗓ濒殃彯捑⪳䭶⬎⬉ழĻ煬↨ᒷ᪢巓瓪㳎ᢴ⬅৏䂱梷纵祳㧰坒幫ʲ泊⥊ᓸ⨼瀮∹䍧θ䪈ᘜ唟ᙸ僋⻊拃䫍⭖】◱⟧Ꮈ㖄ծ䰋᠀番滌磛㴏௵⢵⯵ᚶɿඛ▍⚔岺䇫師坄ᒸ䭓⮩㔡䭵繻养秼啫ᅺ䏊惊㫂ૺ歌⿍㷵ᬶ㵲Ɨ啭䞤已䞊ᕍ⽘ᬕ犊Ⱪ⻅煶ݺ楬㗀䔮ᛲ䲂珨彑㴆␐⸉㠉፶᜶㖗旹嗩យᣳ秉୐嫤淍⬅㹉෶祴㡵㘀呧៚䷂罵ૄ䒢䭧ⷥ⒕ὶ敾涊㔫᜘ᇨ簝梍哟嬚䨥ಉ㛹᱕╲ɣ昅曝᥼堊么ᇐ猀剒྽㢥恗扼嵪啐㠆Ớ禊࢈㽩ڽ橰櫐⻕ᅴ᭽熓由喃ᯒ炲㿉勓嫪䯛⳥㩭篴⣸絵ത哼嗊䘪⟯孉䜉⩸氕㦮⍷䠇橦䇑ᓀᲝຊᚕ䟻瞑䭥亣䀅㗵惼ᎁ懂㔱喲纳業ۅങ᫱䬤⮅殅䁰㖞敿⛩⚼䥳か廏嫳㏢淳⢕᏶烿⎕嫍⚞徦呻㿏㳟窯㍭⬯仭⯩磶൸᤾㔦昆䧃ࢍ秀⪺歄濽㍭ᗵॷ厄啍咴固翊福⋎ᚬ玛⥵∕擗煸㍸ⷀᗩ寊抋浩旂曫欟⿎㺵⁕㍿ঈස⦭⻼玺ᬩ䧝Ҳ气⭍㚅梇㉍纒ජ噕嚦爔ᢏ擟綌᩿⢫⯍⡆ࣺ厕痧᛾偖祻⫋故ᛆ檪⦗䨉倦᣷啲㖱㑝廦洋ᲈ曛䜅媷⤦㾭睔浴፡流斎噆妫㯋᷈䒶嬻⸡ⲍ叶孷妌涯㕾屦匳䫏㷈㜑婦殳㙙凕ɰݴ涳圣倠斺⦨ǀ㌅拵ู㲥橂⩤⡠䙅Քቃ⴪ᔬ璪僫ᲩƁや㘶ؼ冫⒰䧔ᗂ␅㱏䲿䊳औけ䑥䖗䑾㇎撳Ӹ浐岪猫Ჱ⌖䉯⑱㕥伺幡湤旱⚒塆枻ऌ滈盧⭱梳㒱⛕䣸㶋ⷉ㔃宦娊哉歅⛂㩑ⵃ⌍牕ዱ➚وᚥ峺䤂㞌旌紆᪆滒ソ秕東ݣᕜ㝣庨柚碕䕅ኤ㮡⮹㣥㫗⭰≪攩㛣咚璋䆉泙૦㪭煯㷚愔ㇸᮖ䷣㙧売尋㞈䷂च㮱副⇝傔澰⭽禠㜵呒嘌᪯獔㊨᩼檣㊙嗷懿㞁㶧㜡Ⲗ碻➋㯜眊䵋欗㰍婔㫵嚞ᷩ甯嬂彺㷈ốᚿ孎⿮⍵絔ݿ彣඄咹忊緺⠉付㺥嫘棯⨽筕䫴ୠ上␷嚲冚᥉ោ皦嫗榏㸍夅⧶喃姞唛泆摪侎Ꮙ⫳䫩殏≝㝆榽澖ᷔ睟堮瓺又ۆᛐ㯌洖㲝ຖ⟷暐ɶ盙僞淚䀾⿄ǵ筌喦∣㌔˱⽬̾咅嵮䈦Ў埴绂ᮻ淩㌣焗㵳䃮楞痱徒粛塌⟊㬈婗唟ⵝ᭔ᝲ⮆䬟甆ᒲ庛㍮櫰݋⼠掝䠬牺❠Μඪᭁ戛ઈ絙Ȇ㫛⥃㨣⃗䧵ჴ㕖೧啀垦揈统擗笧椟ⵕ㩷㿴宂瘖㛍宺紧琉௷Ạ⪳呐挲倅᷽嵫嶻瑸ㆡ喦嘏䢀⇪猰ᯟ䐽悮䑞㽦䴾畿傞沚ḋ忝囊䙒治⅁堗࿴㪃㸝宣凁摚ᄽᗆ໾ܷ涣⫍ޔ䓱惹䍼൧ᠶ溧〿悚绖̑橳㯍䄕䣌烩ᵹ༈㼁渻刻䛒冿ސᡰ粵⚭晐❨䎎撯忲刣剭჊ᇯ岂ỻ㦞撴౒惱䎌ชⱑ穧昿៍県䜗殯⽃㱗ᑓ止問㟥刑櫦堸碊狧窋涭㩝㼭㋰ओ⏢༴㲑堛樏ҋ⇬ᷓ泧㣕㮮箴䣠ଖ囄㊮摜䭏秌ㆾݞ᫧㤕嬭⩗瞅稓ೀ㐾楦∉濂∉䜓䯾⩝⼖⅚絮嗝癔㐮恦၍㒞殄♚᨟⯃扸桓࿀夿ံ厑犜䰈ಅ㻄㨩ᵐ瘃冯羶ⓤ揶ฝ屚哊㒾绗ᚥ䚻沄痣ၮ⑞备䍚䷅坁嗇Ⓨᧈ䆦㨥ᶙ⺍糔䕙℀教Ԉ㕔怦煬⪕䈅⛷溗⢳㏦䞵᎙⏛瑲㵾俧窽㇎䧇۴榐籣㜮䅑㔘፳ඌ㒗⾧濍䊇ʲࠞṕネ㈔㵓皅挸ߍ嵉烒琋䪟⢥♼矤灓㒯͜疊ෆ侚㷉䲧帾ᓈ纣䟿涄㙍㘅ř㾋㸆䵪凑瑆ᦽ緃妸☳浓⡣杭Րⴈ綌瞼㓪埆㩊゗槚枬ṧ㕳⛭凵ò㍺䴄㏑璇㌸㢎ᦷ➚格翍⇬契᳭縌亗傪箛嘈㒃匞笓ᩔ淃ਭૼⳤ⧅侭䅢潛ɑ⤦䋶䦥梁㯄䶔◿⡤Ӳ甸椙㳚˫梳⌯⇔㕷₁愵ؽㅌ㺖ᆬ᥂仛剋毖⋠䤭橸⧦᎔岌墛䚊ᚚǂ䳇ႎ嚇峲檡〔燽ۮ॑を旼༢㛹爆县庆㇮封ᾼ椃ٯ⽑㾓ⷣ仒㺌媆繉䦘䪣獐⿔濝∛毰䓿㐄ฝᩉ橇娫⺒㌘䝊櫼樃甊㣚㡺⧄休㻙撆妻悗爕 ೲ桕䁬潕ዽ玖ⶮ㧩俧⾽犝秕ᚽᵥ㌓慯呞甛ᵅ亓婕ച౺嚇Ọ⠔᧤戃撯歞愚綊侑㦅渇撽䧛爘ࠒᮼ瘁䑯䓓㶀玎⽆㉙䡍ᚸ঎昚䞜墽␓݌૔狨⍇ຜ姱婆⚗榆滣ឋᴋ䁓ᓍ͕择ጺ䵹ゅ癷ᒼ皑壓柯⭉⡋ᗘ䵘㳴榋ຮ㥵曧啽妗ㆷ簙ᤲ灋׭⳽匈⭋䴜倥罓Ⳏ䖋㛸嚖滤斫孵ዝ峪又น内烷᥺ẋ爙ᜤ塳⻝Ïⶆጂ挩佌㹑拶⦾ⶎ☞ޒ徚樝ᕍ祜⃣⭟⸵㪾筦ݼ㽔䋮嚫Ⳛ繋毎煚嶭ⵞ㑝㽶竇䋏ڗ凗囃ἦ晓獕᧻᫫绥⻙㑭奶੻ፑ秖宕᭡䟫䞷⇘甖歉圝㬉䡷㾻֟禨埂᳻❱࣭拐䣡䕪俑㿵掇ͺ㶐䷰穎張∳可ӓ泫⍜浾㍭撶瓻᪁䶿ୡ巨簻᫏姗狲∊沉㛸獶溿玐瘌歱宓⿃㮕絘磿⯯໅㟙毛᤼Κ旑坩崛⽋俯楗笓浐ᛳ㣍䕦ṹⶉ劶㜊ὺ渓㫏糕曭溺漥㢭淗䣺㋘瘊ᇠ歚瑻抏㫟椑䮎溹㯙峗↿㯂᷑㠌⥶治⧏緷ᕵᯅᡩ㙱喗湺犉窼嘣墦掋ݯ櫝笔畭⻲勵拺吹筁淦ܫ庖磛榏巐ᬙ䬵澏岳㖗䫿⚎昒㚰ᣜ瞋朏㗚漓ᐔ沝㭅渚㔏殄縌暇Ὸ紓䎯懛朚㭥䰫㆑僗ຈ嚋⊦܂ἶ棫廎柚⻾ᯅ矅㴕楷⽹妖榩圾୶欛廭ⷒ⣫㭬住㻽俦掹凍㖰࿇ᱰ皓㾭㽖仯琗添㯦佦奿⎂⸝嫅娸揻猌ⱴ弜㘥減㻕櫗嶸䄈ᇁ睰ᬰ狣㶎࿔䅦ጛ擧㶉歗燽喛ᛀ瞹潭❫㈎יᓽ猅佼㓍糆䗺羔䐙瞩ᾶ汓㜌࢚廯㮔Ὸ㵕嬺㟺殅施㙴㮁橛䎌傞懴፨἗㫅秖౜宐ᬋ㜙姡獛୷炔ǧ筝⼰ች圜旸⾂䏶枝姎涛༎јᇳ㭫࿀㐍翃敺咓昇晃殆溽ຏ篜伉ϊ෸瞝猇๙ǉ縜䏙渁堫纕ᒎ⢘䙂癐岥潩絅ノ׌ᚅ池ᙞ⑎⒔坶䙊眈榥䃛啟唋⼑䌨姲᫦嬺䣐兢憴⾱㜃ࠡ佀寝⋉ད᱁琛眿㿙爏箼ဟネ编⹟礝⏚矠㫱烳意൓ȏ䜱ế㘖垖弎節䇈㛭嬩⇛洽ᢐↈ⍈亨犭玮籸溟Ụ圑ᯚ掫⼾ᒘ廾杽⳰犙端瑜洚縋乣孠摕䵭Ǚ৿燦Ჲ娣捳ポℏ㇍噍岒樧⑯沞䨙喹ᾨ礵䓮⯹䤚㷙࿜榘珻ಯ幒竳柠ᵵ㠳悗ーྍூ圔㯾渧Ѝಜ㼍㯽治㼳积ᓍ劈冰⾏廡猷䴕翸秿䟗ಃ㟖欷⻽䴏䫯乣ᨑ憋煿⶷ė㬻渴㥭眗⅟̄㖳㈮㳇⁇潍碚㜂㭶ᴢ秋檗஽Დ䴖图燥粶収⭞㬄朲崰絋淶♻䴈仧埞㩵璋喽䇖嘝㮜幠箃琯㯽䄊䏶⺉㻈攇絼篐仠䞔峈㼧㩎楛ᲃᏜ๑ῥ曓夼暟ሌ対᳚好狯ᓛ紁௳฼⿪箻ᴼŖ༞䟅崖ᰭ䕶ポⶆᯘ伨᳑指ჾᢐ既᭢岆疫䫺奜橏᫜睛䵱悷昬巑痧䞒忬牑拯䩜㜟毕༣㹙桇擿獝⛳ឱ岩漣硗࡙䔛櫎⽛㡩楛ᑾ᫗渀堛ⲇ㑛嚚⡩㬊㯭暩㧦撷爿ங∞瞳岌墋䁏ᩜ崋㷫⺗㿍禷⣾ಓด➺呟倳抎炼弆审⿟ᷝ懧篾≒ḟ᧙浚羽倏䱺䬆痗佝㾽篷粍ធⷫᝋ᷎璍傎᭜ȟ䰋澔㴣澗嬦↟෱矰㹱圾尿㦺漓ϋ⽺嬴盷懄⟞维枎Ḿၻ妶彜⬕䏒渣㷁耗⿍ኝ差篛崜簝ዶ⷟㌏篮⾭㼅瓷滼൜ףླྀ᳁籋瀛Ͱ戚䑇᫦⺕杗㱞Ű␖᮫╩烋栏檜㮄上ṗ㷅悛ᓼЌ⪎枞帊祻枖歝樄揨㘳⽝泷㩞䎖⃺䐉峺矅壏⯞㼅玹漨箽盍׽勔᫲朴㷩畧翮㒜̎៾滣㺁纋奝ᮕ؎滱涙㲍庾柙猊峸枬糋朇ል䉟㧶㭶㻺ृ䣖Ꮬ初᠛䝒纓纅峞䦖磯଴彊簛硾㺟妏枵῕㶛⺏綾䌘㨂漦㑢㷧劧㲞洙߶㬧㤵篃泿⢖᏾㜲㼲癣冎ⶾ؍ข幋㽾硗⍜⶛ⷼ歡㳵秗孎䳻ᾙη幌㦫烯盜㼔䐉佇㽅絡炔崌男ᐊ䣈ⴢ晤䊿桹ᆻ唍᳡㚢╯ⵚᣲ⏄ᚠᔈ⺄䚽ౠᆒ攚ᯡ㶂⅟䛣ᣳ变䢢䚀ҫ笹෰᧼慴Ⳉ厳慣छ珚䊴㺥橉爫䃳⨖⨌䚲甃燢啞′↚庂㻰媉灥ઝ⪔ㆯኻၨ偠ᝯ䬡䣆ㄙఆࣂ涿↿≣⋸枾䂉䑗痛潃ኩ攀㓏Ŕᙐ柀坠絣Ѭሶ۪ᔰ╓⺤塢恄 ʩ樠ňሡᘢ⁐ȍۉഠ઒ଡ䁇沑卒䧪㇁ᄑ༻稲懃悌᦯⮦㴕◲䭜ὲ㜗塞᫼縄ߊ䫠缝戯п⏞ㇱ垱㼣竷妻᯿刓堞滬絛拯洮匓⹅态垍䎏州⮠㰛⛇㾸▗渡ྜ橢㐯怞縧羚࢞战䠄案繄Ư潈礟ᥨ俦é粒䪿䞿᏿ᜍ宭ິ硣敛̞唔揶罻旵牀皿捿䜃寓丬縅縏૜ጚ䧠矰羥㾋䖼$ፚ䚏尖ḟ᳋快灝綋ȗ畖 䗿࠰戜㖲㸓ဍ矫羠㽀绳縓˯瞿棟也ⴸ嘝氘੥ 殳Ῐ獷廔㲛㣸犟渻䵯⏾洅栘ὖ⃍⍸篚⶙ܛ㷰㨽爱殓䑧 ޼រ瓃老筸♗㽺〭儽硈䚗拢Ƞ琬ሜ弚怨㪯J㿈㽄ũ元筧璔ି嫸㨡戠䨘素瀄భῗㅔ師㸝奍睵捈䏏ㄡ⫝徘噕㈅寠段羓ƶ˂箮剭恝奇⪎⻜㛺儓ḁᓶ࿈樠㱽䭒㠨㻃恞澴咞Ƭᄧ笨ྗ攠㒟࿞༣ሧЖ䠾࿶⁼羙ŰĴݏ矜ˀ⶟᪡Ⱒ̒洤弨㐡㡇ࡰ䀪䀪ӐףƓ០皺缣㸚ȯ砀၄ၺ⠰Ǡ梀îμशી槒娐∧䈫࠵ࡒ㾬₹缑ɰш੿泀㕠䪞ണ殓痵尌ఠ偱₲䅙嵨䢒珰ᮿ䊻㺞࢜徘⎖总硯瞵º䛑淖᭲矀ᦝ峷ૡ፝粚䟕〺峭徥彜䆽縄恴ภ᫰㠺ᠡ™甤㨮瑭R႔⃤Ƒ˟⇨ࡿ桐ⴠ䊞㒣ᠦ㠒搲'ႆRóȵ̴থ⽊ೀ槒㮢簧⨮оE炜ᐧ檭Ў䃔ཤ᷆巀塡㞢ᄧ㸖琰䁖႒ä䇩Φ߄സᢸᐰ纀䦣Ⴆਮ䈻ᡒ矓潽纪㴆燲炐့姫ਞ㈣ΐᮒ䔀毦䁭區㸧α㭸略惿䜗ᑞ孔ᐋ尯ዡ灛翍似Ṣ樁ݻ琠ᯠ㻀嬲➢䐚帬ီ硈䡤䂾䅿˩؜੨ᑐ〰䣡產㒦儶搰刢⃦࢞⅐䍗䧊ஂ⢨⭰滄ᵣ䈤焭ᭉ䑙偲ზ䄺䤕ݠTᣈ㐀楁纣撤⴩〄уၨ჻⇒ᘉٚসᬨ㮟㲾⬜簘㤩⸇揰忚䵭Ǩ敫稾睏汈㞧ᖞㅢ・㌪ḉ߰姙侑✈䴿㪩斔ᯉᷰ䏡浢㔦儭稩@䡷⃃⅄䌚Ԝࡨᚈ⊰旁⩣嚧猫娻䡁䡪シ⇷П竼ࣴူ⟰握監伦㬭㘻咯档栯⇑嶣ْ䑄ᘸ㣰䒁Ǣ̧䴨ȳొ梆₤憔䉿䅮઄᪸㑯⭁渼咹备栰䱱羪✲ǜ䊞碥狸᧣䎳ঁ㤌㬻䬬玀㿫䡳織湏綅ӣ疎➙੠㞡ร㎥㠬䊢汉㡻ゴ⇋䋽祤攰ጠ⩠㢁绢糂ܭ‴偄㢐ბ䇀䏡؄ठԨ㧰䃌⛢愀傫丱䌫桺ღᇢㅗނං‗垐䇁屃ާ炭簴≅ၦØ憄⋏ںǜᲸ⼐旺疵猥ຕ渋珹ᷟ侐ᆬ峟ڸ෋曧壐䜾ᵔ岛碗䈁ᑊ箴儃幕䎻秶ऊ榐⸰戱㼢஦⨭ℹ瑅㢎儜√䌩ܑఌፀ㤐咁㏣⤤⼯䘳ቢ㡣僊ᅮ䎹сค✈㫨緡孂愃᢫⸱ਜ਼㙛ࢠ懠椑ցഈᎤ⼨宱ɂ➧ܯḺ᱒碏䣤愲∢䝮໌歄㫠䲎埢㑪ᄑ᰻䱑᧗炭Ḣ䏁㩿痰ὄⓈ瀱䒽⁤唖ऄ䛭߅侗縸ח感疨杤†淞䵣殦⊯夺ࡉᒗゼᇝ䋄ࠑూ‐㢨噱剂㚦犨儻㱆䒐幡刓䎦䙎ംᒪੈ籱㙄照㜯◭扙摬棾䆉∤䑍ਲᬸ㪰礁㳂匦ʯ帳䁇㾾ò八̋篥焜ᲀ㶀彁㐜ᩦ宗㴹⿿ゎ䢾ẵ䊸ޕ珙源⧧㬡啣ᙧ䨫Ը㩎撚ࢧᆳ⊼䖨྽઴㰀穱གྷ୥㲮攳牉ҿ䣪ᇴ⊢䟣प᳸⤸䧱祐ݤ榨憬㩔㒉棧ᅁ䏮䞃ൔᡄ㊰狱߃垥Ậᔽᇧ⁢佲帠㴨٪੐ዄ⣟㺁ៃᬦℒਵ剅秓⽻纖δ礆ইⲄ㘟᢮祣዁Ö琂˺⻊Ὢ䉅Კᆃ瞱仢僦㖨൐䡹䀑↍桧⑜徒㼊痐壔䛖ឥ䵿໨窝嵙㘐ᯏ槯⾫ቓ㩦籗抻癴᱗半ᛱ౐౥Ⴏ派ᩅ火ᣝ憂ɇ站০ᶔ㔐繑慃睤㘬懍㭧㞬྅庪⍶簝㌩愫嵨喡癝砊㤐✆ـ瞤ᣆ瘽⌏㫘࿌ẏ䋨救穃哥᦭匽ํ㢌㢣℩掆䕽ྺኼ㜈瞱兂橧㐮ᔸ橇ᱹ⢶㉁ᰫ䔊烻搘㙸偑䛜ᆚ䔬地恞悛⤆ƽ␋䒹曮殈᫸罱婂ࣤᄭ㜳੝岊ᢩ儵㧐䔛玠៤⿘䙱棢ӧ㦨朵㭵䔢惆决扂⯦㔮楌㨘䷡漍◦橓氵修槔⼺绵帉㨹໌ᓙ䓨傾悄烦䎪Ἶ呇㑭䣝兘儉䖽ର᎜ㅘ䝑ᯂ峤䒩ⴾ৷珚ダ㺹䌐劒࿮Ḝ⽐瀑吳婦掕⬄實翈ӛ纍㶶ت㘣曌㨤䛑䠌㵦㔲砰㹓㒂Ӱ凨Ꮲ䓰佡ᗼ㾐筑䣢䎤ᾫ✶ᱜへᄛ⇄掾䓮ຎᑔ⠠牑㇃柤墬䜳䔱䲉磋䨸ኀܲฎᒼ㿘晱䠃硄禯ष晊⑱⣌᫹揫䒟࠯╸ⶀ椡᫃搦ƨ㔽珩咉睅㆚⊮԰ਚᔀ⌷఩ᓝ灄巣ܽ恄粈䒮熸⍏䝅घᮜ㓤縑佃㉄犮ጰ兒㢄䢭凅̤╳ัᇂ㮌㨩紲汥ᨪ渶湀折䓎䆲ᏼ䝨䵩ប⹤流欳歧䦪ᘂ嗧⟂悢į糸┿獻扵坻ᦡ忣㣁㢒⼰慑ⱳԅㆍ⍵䛷ঐዿ䆆⼑အધ您匵㟨⊚䔚㇢ヤ⟃ආᏸ⛄湑㪳⧤ᩯ⒴䙤䱫┛憱Ꮀ䝤䧱჈ᣄ䴩㴲㑆ኯ䒵ᩒၥ梳ⅲፙ䒱೑ὂ㞸姩楂⿉徨伹穃⯑惨ৎ፴䘰䷊ᅠ㉕ၑଜ䶙䬭⼸㡜埀ⓧƭ粅ڈ㌩ჸ⟠幩ᜂՄ㙬䊥奉牦ᣃ৏ኯࠌ䤙ᓔⰄ礱䔳㽆ྭ⢽婝㉥⓭䧑጑╂䟙ᶒ㈄䅂Ⰳڥ癮✾ㅍቱᢳ䦯⊉␫ାᑌ㏄奾冂㭻填璾໥㯜磒纫戠䔠䪜᪓䊄義⑲拥ɭ⊾噊ѻ罍㇝⎶⑀䯅Ḽ⬄偡䄢棦३沲䩉ቮҡ熘Ᏻ䕲䫩ၴ㛤䂩捲兆煬㊿䕙䪇哶⦅ቘ䟒䨬ᕲ㫴瘩瞳㡆㹨㪶቉ᢓ咼䦓Ќ⟎瞞ᐪ⃠矱ᑲ㭙纯㢿摊੻ᎍ䆑峌ܘ䭵Ḭ⽘瓩丂痥晫᤾क़ਥ擄⠱拭⛴എ᷒⹘炉ጳ㛅祪Ჰᕋ䣉攌䧍ቂ➂䭱ቔⓄ埉ⴳ入湫窸⥟磁䒿㹎⊻⚦䯕Ḻ㇄撉糂擧▬机繃剢㓎䦙粚⛌૊ိ䣘濾؂幄䬓಴Ɂઘ傠䦺剳┹ഁᯊ㍸䰱凈絧ά㜵琲婮ᒊ槨䏭⑿അႲ㯿ᙑ᭳叄孪༰⅐⩺森樇ኛ⟲䰍ጲゔ椉ڂ⏄奫縲案ᩤ璲⦓≲☼䠣ᖂ⩔按㾲岸Ŭ㢸䵍碒ᔎↇ瑬Ѣ䤑ቼ㍨妑娲秆氯⪹ᕎබ璮৶巏◐೥ᰴ㖄繩ٳ緅⎪䆵汈䩲ಾ⦆ኄ⛖举ᆲ㠬璉⻲ᗅ䃩᪱畋䙺ԏ⧒㈵ǒ䢝⇪㥑ᝉῲ⇆橯኱ㅂ᪎⢿䥀㏐晬ㅊᩢ㐦૑ᜳ密஭欉Փ抟澚फ़Ꮶ⓱䡍ᕒⳬ挹ŝ㩻₨仧߽沅Ծ㻨紥殡〷溯䭤௑ᒁ教䘖಩⟹沓呄ᙾȺ㧫畇憥䡥⹞欰ㆄ㪐ᆁ癓⿑஍㺄ⶴ⥼䐹掶ヿ࣮喤᥁έ俇㏫੻哫䥒㍀柞䦮ὺ㯘爹㰂磦ެጲፗ㩱ӧ懐厥䠏矲ὦ㋈爞 罤煲ಾھᩮ㤊᨞഼攕䢡Ṍ㭴嘉瑳ẻ䲪㺵፝檇ഊ姕匂⚞亙ᰏ䇌物⛓盅杩༾歝剱䴖ↄ᏷䛋঵჻像㆑懒⍅ᕬ暌㵄毄擉妀␓ちએ既⿏༩纅篤Ὥ而孒嚊洋䤤卖昑估၆㔬獹⠃΅䕶ᶺ᭏ښ瓶ূ⶚⓯ཻ栣傄缉᭒牥䛫倲㵂墁㔇ᥓᎋ۠乢⤚㮂㬹ᱲ䄄歨瘱孕♷瓌ॳ協斦䣅Ꮖ㒬媁䟣⍅坨䪽楜穱೯愣㏳␣གྷᣊ㹸汮筒ᎅ⮭ᦹٙ悑᳙⇗刵غ伍ᅶ⫔槉㟳殆磪媸䥃♹ᔆ㧺㈮暩仅ῆ㚴䕙廳㭧ǯ䦼ᵋ࢔ഃ眃助ѣ䯻᭚㤄箉ⅲ䜄䕫䚽煐ં᳏兀劆曆䮑ᢖ⫬烙ϳ哘䆮º啁暄岣繪⋾朤䩫泦⌀禉眜Ą嗪喾㝇䚍崃ষ⎖搼䪧ᥪ⅐墹ⱓ䜅義ⶱ͍ṭⳁ槷ኴ朂భ᝶≤瀉⚒㏄姯殸ᕏ⚘䳅楏捕熪䬇ቌ➼哉ᒓᑇ⪨޶⍖皟烱㥇工攆㒯጖⎘呑ᘢ࿹㻯檻慉⢉ⲵⅦ剭枡䭗ᵮ⌨䛙۲⽇淩枿孉溗᤮榍牴⟏亳ᕮ⵼䵙㡓આ惩窿͖乳剎⤧䏕朒䨳Ầ㰄獩垒俚֨昺㭄晴㲪ঀ峱搬䧛᦮㭔渹⩓㤅ử冻潗嚈ᓝ嚈勺墂䭇ᴚⅰⰉ倣廆ხ犿⽇⺃㳝㥧牟炿䱏ᬊ㴜䦙丒堇㟯徻㽊湭粵᥯狟ⓟ䲇ឡ䀔䭹䁓伆審ၳ罔⪁甎秽㋯☗䢃ᦖ㣟ା〪ેϫ㈼幍宫⢫滳犫⛯䫾᩺⻷⌙纄灧硭撼坅窊峬؉珐᙮䫯ᳺ㸜嬥߂؇ᑪឳ⅃ƒ焔礪㋋昦঍எ㽢審ܓⰷ⇯亳ㅆᩫი㤾爱枓䣽Ხ⡢橙纲٘㇯ࡵ䝁扴̘⥐୆搨⾠導㌔匹秓揺ᛯᎼ⽐ຉ㳍礶卡暋伝῞⭬罉囓伆䱏猱僌䅺⊪՚௫杻䲥஁ⅈ䶙䭳㰄牍恶罞剧糆䦸㋬ᗛ䫮Ṝ⟢侙㼫ȵ竮ࡵᙛچ佡⅂獈摋ಛῇ娌䱥䐜ಅ৭Ҿ獚Ὄअ稃嵰ᝇ䫰媾⍂䠉㪒宇哮ぼ棍ڑ䌙॥੽⒴⵨劾㌜䕥疓吴橋ㅏ⃗ᄺ䲽妦੺ᔼ⮈僚⏂眥瞒者㫪昰❋粐ˀ䖒匣撯什ᙞ㚠摥⦫〵積䑵啚⡮哤䕯斲ᗀⳐ嚤㋂伙Ṃ伵罪᡺烕㒁峳稆௎Ⓜ⥦ᚩ✂帙Փ眵䣄㱻䣗⺞⌖ק牽栂ⴈ勚┌俥㏒匇➨ླ嵒暐紐ԯ爡篖炿ᆝ唔䛉纪࠴峫᰿Ὀ疵伽㈜ᤕ䕴灖ᱳ寄੹ᎂ匉ᘖ▵慫∲擸奝؂杔瑫ᅏ䗄ᛅ哓欛勩甏坯収彼娚縒枻吮ዑ㬯࢑▓┴⹏⑹⃓ᅮ拐㥝戬ᖂ⦘厩ⶼ䐁⼫強䕭瑴䝀摼⋚渢犧撆仓ᄡ㬼禑燓ᐅ垫米⹘媌擳ᆭ㤳敼೰庡㭢喥ቫ堵㵊㡲惛ॾ㳈攡䮟撰借ፊ塇ᛎ䂫㋇⻫溺ࣖᥫዃ楋拂ᕯ䦸嬖㕡⪅妓ଵ⟶儫筅㺃勩᧹䪩ᚈ俬孾㌤晅未▶姫㖴篰ᥨ㳊攥ಳ┛䶤壧剒翅⇓㲷٪䟉歕奸㳤⺻⸑映⾰华ↂ剥䳪䷧ᵈ汹㣏ᦕ挌Ԭ珝ᓮ⸔婹⮒汙૫ሷ͏灲ᓂ呸勡䗴Ꮞ⟗劣湑ⱼ擥ᛝ䱆氖ʹ嵏嚜拯奲䯞東Ё᠖₈童ᳫᬵ嵎汰惋㚆㳂攧ஓ旮ⱈ垩⮢掁㑊掵੨容⽌䥣據䕹਺ᜁⵅᾥㄜ安穫ᰴ㹍䚵棛憍Ӈভ涋ᚒ⣓᝜㠲伅ᇒ屴♍̾泉ᦉ狢㥝䩏ᙂ⫝̸哖㒒溅呪ྶ❊ᢽⓟƍኳפ⯸垵䧜庥⼒犵氓Ⓐ桎偱Ⓧ煓紕ᕎ૿ᓗ䬟ᣩ㐂朵師ἆ籍ٷ糜᥸ᓭ易䪙ᕖⰄ宆✼砵㼳儶罍䱻ˆ▜ଌ⹊ર基⶞檥ㅪ䘵⮪䙷おぼ糘妋狢ᘔ䩮ᒘ⮃ẑ㜒毅磊吴汎兰൞憂⬉敉⬮ᘚ⧒廱㣂䜵晫焇㣏憾⩚㚚犨整ኁ枆⸢兦〤䏹煋Ⴖˋ冴櫂穴Ҥ䗨ਸ਼柩⥨冁⥪煅ᕋ甶䌭ᕴ拑湫ૂֹᐜ䒱ⷲ嶵㽪湵篪䙴ૉ᥾ⓖ䕧匌䕩⬐嘩䵪峾⎢涵嗊㿘硌噺擀ż䌇ᤠ⫺嘉⤊噑⯊攆椪礄䂯嵽ᝄቸ⬁溨⮍ǈ⥢偩⫨屵ⷊ吵瑌奻᳌疚⬍ᗵ⫶呭⬦墅㽊旙罢琷盎慶ݑ憃ળ嘅⯌垽⫊媑⛊枙⃪簶繊䥿磅䎹㌍旾⮗ᚢⴢ幞∲䐵榪䅷⏮癰僄媚㌁Ṩ䫨噭⼼嵕⺪伱⢋❶ࡌᵬ⃇╶⫤㔦⫆垍ⵦ干⾊煵啊Ꮗ׋捶䫉㕻ଘ㕷⫞ᓽ⼜幭㰊䝅k疷䄑Ѵⱕ疎愎唿⩄噂倊嗹⟉㨅㿋⠨ᙯ庴᳍ㆌ⬉㘜樲啋⼝᝕㜺䄵ᢊ䭴㋈䦴位涆欄㗚䊖嗃ⵒ冭∂堉㶫䥷曊㞺ᛌ䴤愗䖺橦窞⸦᳙㰤孕⎵惆㳎䙴ཌᅽ⫑ᖧ䯯姀盖圡₊彙矒䠶ԑⁿ筄ᶙ⌐㘎䭑垄⮮岕㈼猵ʫヵᵬ嵲奝㖙૓煄䩃埫⧂壍⚊孑⚫㻵㯋剾囂畤嬔痷⫟ᖳ⮄唆㊺畾檊㋦槉ॸ狞ᦀ匒痢䪍哯俖弾K䑵ᥪ䤛疯理䟴⺱劵☂緭䘺⪫ᢏ䭤ᰱ浪盦畈Ⰸ癚去笃☎捌㊛೫Ḍ㋲努羃ֆ棕\"⭕ㅣ㫝ᖣ檸䖀⬖塹✺枕׋巷凯丄廓ᶍ權斬ȭ啳⾜廵㬣❵王潷庩䡻௿啮㪮᪰∱ᓑ䶖嬣⾺䔵崫ࡔ緉⃸仑㖈˱燺殷啙⤬帎☪者㫪垇෋ࡺ㛂Ⅺ唋缛檱㢾⿶川个樕烋猆䀒䕾整䅠竦ൣ樥吽⢈唙⏚䏙瘺桖㢊ᶱ仟㥪竛啓ૈ㘥獭᧝ウ塆焻♕糉畼曊५䫊痪⎆札⯎婕㖬羕⦋⇴旈䍵盗⎒ܝത੘㜤⣡巣≦喡ṋู炈潰⇙畱ۓ㗹綵⚒㝁娯嗦淕樺ᾄᒏ統૖桒ષ㕐᯴㕃⠩勽♚丵ᖊ绵Ꮟ綮ᛍᵺ糲与檸㜯⮶怊㥬璕䩫ష⪉佱䍕ᵱ᫯Նᰎ晭㌗ᴥ㿢䃥℺∷吐ᝲӇり⚫㖄᭞囕઻ᦃㅏഭᇋ឴粌㓷燉嵸㫌ᖵ᫡摑⥣ᨳ㍪燥㢊͖◌ቱ凞Ε䋖䵵௓⒇䨉媣㚚壕٪緵婨杹杗䍯狃男㍆㔬⬯⌹⟪欉䜻ᛶ竈癴૛፶䭺疎㌕╈棠ⓒ㵢椵䜊⡅䯪棺滞䖋ڳ䷢㉾㝇⹺哂⇆叅⚻織㷉⍵⋗㕸窤᥾檮咤桟ᴓ⿆箥ℊவڋɷ員啫煟东⮇䟀沌噃⣚梵お乔ˈ䋹⇘綏櫜䴯师㜲淹平㾆坭᱊壕榈᣻䗎厞ᜁ⦇ખ㛂櫸巂⌰慵ົ揶׏游嗏ᅮᚦ⸊宩呭愥叱⠆斕⡺㲤㳎牳᧘╽泶ⷅ䋻អ沲孃㶤粭娺ఇ憌橄ۘ卬⪦අ᭩㑴澵喭⨆狍ⵋ㷴៎泵㧔᭫✋䕃毺㝷䡕巃⡺唕㘺慖ಋ拱囂玂竈䴮ᯍ㘋⣑吡㼦纕↓㍔獬Њ⻆恤峯ⶅ嫯ឪ渕嬬⮆免䵺≅册筱ồ౴㚼浊媟援桍弻㐺獭䴻㋷䦌䝰囊䮏㛦樑毇埲洟ᡭ㍊憍݊㫵䲉惾㭁疟曠ᕃఊ䠒淾儱㷶玭㻋㛕䖋䞺淑⍧䳛楊ᮅᧈ洍従⹬猭㧻粅㎎拺棟ẙ曵淃嬱䙆梽噫㝶䕍⋋㏖ඌ挼㗆䦉圅渝᪟㙤潽坻␈棭嗫҇岋箷仑歵㜇⶛䮦㟩恬呉♦厍楊ᳵ卉Ꮅ䱤厃皻祀牓㙯⶟ᣛ㩖姭壻Ӕ䝉۾᷆王⛉淃橠癟䡙国∮䚵⡚漶ᦏ㞳ቊ፷暲淋櫝㠗䱖屃ⓟ৕耂狤᧏ɲ㷘⮃㛨ⴷ寶㖘殥厛㮦❞潒状媐⩸៭橏笛瘁㋵ᓔ䎢ᒥ䔺Ⳟᵪ紨ᶨ䖸䀡浊徍㫆䫝䑺⦇氌㓽㔶瀻䜚₋廸拡筢㛶ᵬ剿㖡榠ᒣ㤆勍ǺÕ᥉፴峛ͪ犢ᨃᬤ㖒椠儳㞶粽ᡲ㢗憐⇱䧞翔዗൑牜㛙下曻⩶䔽横咔㆏喿淔獳檱Ḑ㯂㠀ຒ忣㞼樽෫⵶ש卷旙妗⌃涀孯㒪潝峻㌖䛭᯳媗ᒌ⮼揚⭶囬ᗕ㍿㞣依唷⻎坽࿫ᡗஏ啴䏉᝸㌆嘎⭚瓸橩垃ㄖ籽ϫ୕ⷌό⻕㎓罼䵷嫓㯖溻具Ⅼ啽Ṛ㩕礊奶囈掓᛬ං㭖瓕欹婉ⷪ禹湻ᾕ㳉痼ׅ好䴟ᘙ劦琵毕嶗☶楽毺䬶㰪䷼໅䝩ᛄ浝嫢疋俸坧㩎䌽ᗊ燔㮊ױ䟀ޘ㫛丈毳㝵每᭧㭖䫽嵓珵ᤎ᣾寛ជ歲淌毫㑄泍巷㍎維嚚睉ᧉ⧱⻀坵漁癇殎癪潃副♶墍㥻晷㪊ⷲ㗓箎ዦᵃ宩疮浇囧㥖䕝⤊唔弍ػ⯀❻䌓ⶣᯞ砓淏⻯㠆伍哛´᭏䪶ߎ䶓ᮙ䷄᯲㕌涰姹㵮䷽㇛屄ઌⲿ珆ᖦ圉㷓㬒垦澷僋ヾ狝Γ⬖愈㷴࿋宖嚪祠㯇㙲漃儻ㄊ寽梋㕕ދ㳴⟋䎃⺭帍疂㖌睾剦㮾圕ޚ㯴伌䏴ᗚྊ仱ⵃ㩔盢殲得ⴾ䳽礚玕歨ⷳ◒ᝲ廷䕿寃畒滜囿⨖䷩䩊䨖㤏櫺Ϛ䞎擥㶰㭃癵⦣塟㶼挅ḻ抗䲋⧹旚❴曍Ȗ箙眽浿忷⧎疞䡋恅戋௲淛潿嚩崦励㑃⮯剟㨎媝ګ壴簋俷濅⾁Ệ㵹䯱瓫泧堧㭭ⷥᇔิ␏㿱䥟᭬㼆㵥寭畂哗妗㎾榝ౚ㴕ᜐ²⇗ޔʯⷢ筼㚫槎弩㌞好⦚ᬖ耋᏷ំ稺䲰̵⪨启洣ካ㷞䢝潢㬔枍⟶࿒ᮌ缞ḓ稩噏渳怒⫶濽㸻羖峍淴ߍᝰደ㶛箚疗䴥咟⽎䬩囚Ėпੳ毦౲἞斠氝疵䳙塠硞玕ሧ䆡⥍ぞ篟涋曠痴ڟ疈᯹友‡廍㓺吗⨏Ǿ₟උ૦㶊笓盵⠵宮䮎捵氦ዧ県⓾嫅畿ỷⶠ⊋瑧䯏圠懞埝䵛丗䬏忹⏁͢漖痔宛瑰ᨎ娟㧡殝䟚殆➏࿺䷎慭䈝㵔㮑痳橗僯▖匝狪朖ȹ㸾旚䫕廍絑㭃妁檜楰憆毝珚Ҕ㠊ᇾ៏Ē䇺ط檜敿〓᎝Ⓡϔ卛നൌ㧼绌ሸ橀ҳ⧿埁㏴壏䥌䭨榧㌭翊䣈Ǘ厩摟僥ტ₤䇸㮉⍄ૣ疥婢払㴵㯰䯞㞈బ⧺懹⇄঩ኆ⍈渠㒢㡥䘨ᡒ䃝∉ᚌ╿≜ᶭ∲֮Њ澦校偂圂⬶澣梒冟ّ悺ܬຜ࣎娽粙ᇑ▨横ܧ繣佤䛏ᵷゴ曘㈎༁岄ަ䂯Ḻ宦碑ࣤ絥䔟䃔∝ĠǂḈ㘝䁍㪕犕琇獎䋁夎䡧٥秴ᛧ暇⦁䵮ᦦ᪷䛅ᨫᢆ杧竛ᶊ琼疭‴㍯弫৅;ᬮ昲紣墝僎偛ᠳȖధౘㅈ珰થ孡奂牧撩忱O硴惙Ųd❉༯䮿ⳅ粼恻᤼⩸഼⣩偵䏃ۭ䒨埔㥕फ✰㦧盦䔿᧸䀣棺憭㺔Ĳ≃˫ᱨ᱐א糓બ⼡婶咏桇࡭婈ã๞侦䒉㑪ռ⢘翂章䁜旍ऄ孖ᙋ奉͠ ସࣸᆴⴥ偓ഹ刧⤷အ暒⢖ਇ歆ᢼ⚸碱ڃ玐妬㐕㤍㯧䫞⨢揙↫ಉՌ㿵᳑橠䫦ဣ⬼凪፫⤔吼䡰Ē√ˠឌ㳄㵃嶂嚭稔౒撐ᨿ凇⌮㭘䅻৖២吚綽ὦ‚┻㬾境ᚌ则ટ⃠㚬烿ಘ玍ৣ㾅斴猾ᄇ䲈敎⢓瀳㈋㔒⏫ˠᨦ⧀䨰氘含濩ᰯ奿ᦍ⍚䆕෮ῴ㝠߈ᅌጠ淃Ļ瑟叀叕笕掎冯࿒ᣉ旨粁爃⑌#礗ཋ停㸈箱䄳垃孀䌹䖡ࠪ倽E૴➈䶱䈇Ⳙ熱獨㗧㚭嵣ᅖїၮP妃ܿ噀B㖇㵦Ⴣ禦忴ᴌ¬珏栯〳⁦ĀϿߥѸ擈࣐攱暬攸Უ⊜楶憩䁱ᇺࠡềӠᩄጃ䭦Ɐⱦ稠श塛ਂ䁆ᥭ䞩ᶈ⌝㺙ℳኜ⊬媗ౙ崲┆创惒⠄䲀Ѳ㬏佒⪳䦤ᩭᨓ䩗稧⓶䑝ጨ,乑ᡧ沄矬欳㍆เⲺ᧰犖זਞᎳߺ२͊Ʉ毱䮳繆奬䲇㥚&-䀼僩⇬丙ᥲ㫚Ꮹ岳㠠੬徤啘⠠ᔔ䕀十䝢䶤䂪ㅐᆠ↳獦窔圻禰䪌栲⨔㻥Ġ⃹ᨔぴ澱䲠ᣒ㥯ࢻ敒ᅺ㓩熪ᐂ䁀ƠǰҢਠఐ咠⏢ሡ㊣吩⅗䠺叾➜丙ˊ㻐熠ᠰყᵬಿ㑎檚ᓥ凫瘒䩺∭Ḻ㿮冉橳㹆୭㰪↍᪆㔊୻ᶄ籨侬Ḛ㓔濰ॳ㋆戙ڼ㕕栿截槕医⛖䴍᯺㚸ૉ璳⽆畬粸㕚㪉唟笑怷❔䷪Ớ㷴眉皳Ệ庄᤻䕚㊒ഋ樆぀晞佚᪖ᲃϠ石筆!䥹乙᮫ᴄ署缳皇⃭❠䀪琴ਵ⧘ ⚵Ʈ ້紿堹榠捡䘩乾ᯙɲű灨▇䕁㤠ᖳ㲃ሿ᧯ₔ䋭ƀߞɴ槄ǳ⧧ၯ⺥㼩㪙婔q咇ⰿോ㗬ㇸ朏䀄㋦╓缹㨢偏灗_䃶䌣禯甖ㅀᶹ䒠㹠缡᠌✁⮯灏Ⱗ⤍㇝人°৘Ꮸ㒀㻠澀⎸泭矢䀿弰獉檾䚈ϜᲨ沼姣瑧ᦚ䜑ᄀᲀि熥ऎ晄Ȝخ㐌癙翓䄇䇭त䨣ⰷ樠瑪⎁䔲Ŋψରન⪁ㄆҨ⎿ᮥຄ栬㧑缑杖䵇᦯ʼ灖᪓ആ䒡壉杜⡖桓㨞恃僻俽ᔎ㷼矙䅘⑇絮墹䀣ီ㠡桃ᵺᄙ亁Ḃレ竇ὓ⑌ 粏亓ᠦザㆁ磣㰇糯⦤ଡ଼ᚇഈ威Ă暀ūᦎㄌἰ⹓⬹狯ʼ⭙⠹ⴎ懕㌺昮บ֞㯌澘Ǔ氡垠冹捓咆㣾凑䄦䟆ॻ᪪Ƈ᛹纓ㅴ໯为癜皐㤋妪玠⛋䶛᷎㠌牠ḓ℆⇭箿焎ຒᴔ㧿㎑栍GᲾ㗪᪙燸娇᧬琌⽛Ⲋ䤁ؕ㳤᝽㣯㑮䌌橆ᯓ⨷嗯㶹㤡憟泣צ珫柅仗Ṝྔ幀⩠㌠㨠箻ᩐি崒ㅡ珟ধ亯ᴁ㷢毿ᔓ周ɏ枿佼ᆝ⋠ו獺ᙘ礈寱も瑔ᧃ犇䱮⦹㒠㺈糺্࣏柯俳ᢓ嬜椫ݓ佦獬禹ࣅএ絯䧁㐉ℽ䌠壸ヌ筌掬抇嚶㉼歔⭏栧᧻緘㶖橙狦抱䤴㰃䥝䦪䡃瘯㴸Т皬儾烈Ξ䃹䟪ी緣ⴚ≔尻䗰䏘晶眄斜⬊ฎ毊ί䭎獣刻晛␺䅼䏙កấϰ捅៻㙨偼磙晖౦敌煠哛㯪ፕ◢惕់ϴ彄ᣲ秅悌嚷ᱎ偄ᡞ䯒ă⺿嶥篊౾倹ㅻㄡ禝ㄧ愕笉᝵ႍ潥܁嶽ُ癤ᨗ怋㾹㸓䊷槷Ἷ㬅䯶㷆旗湅ᢖ⸄䙭ؚས儁⎷⢲乿㓞ৄℒ纶ⶪ㫹㒘ᤅ孰爅悵儧䠯ࢎ㯶䂐⾍㻬ϒځᘭⵘᣀ憅巽ㄷ巫੼᝕ᆍ磤/捰埖⽡⇉㜪愅手㭈䵏ᅸ⠺䖗ᮚᘒ䏂㯀ಢὁ᧟㼵位帚䓌劎㸲梇䦻⇏唾篢ృ橰㾳‵瞫♇ㅬظӝ䨨የ䭻䚝ಓᷞㄜ硱恓秇೯澿ᅗ∣紒◀இ䛭ᖠ壩㆒୅忑ཷ㥌₎᫚䟛ᣳᖩଳ㷖扢妓敲段滫Ṷ࣌搒⋒榈⫾ᆮ䯒㬀盘ᵆ帓㘡䣝砧噖簹傿炟㽶۳崳᝞⺄泅㡷㶺坣㾶਄專ە㫿߉☄嘪䅣⹭痨䌪澅籋䒦ਦ捹᳟ග猂㗱սᝍ㑣歭ㅇ⵵幋⺚低沍⚎ᇆ猀嚡嵢穎監洗凊溵揕络‡žͰᙔ૳侕䬭囹⹴媔䋺橕箋⒣᷏໡⋐䶍૽廏嵰ۦⶠ琛嵒枎畋℧㜖㩻䫔橅éᖼ嶇㩐࿮嫠㣚眡䖋簧✬㽊滗⶝玦旝死ᙊ爾寉㴺揕罋掶柏㭺䯡㦔⬒旯䴲圎毒⢙㙚悵反渊⻕ㅻ㫻ᶜ䬏疲殇窐෭伈㗊皱䁘帆♯籼὘㖝䔐☑㫁㋢ⴚ῞㝳廰⃃翆囍ι罷䟧䛻秴䬷䛔⊪Ŵ㘲འⒻ篆絬᣻ㅒ㺜㕐䷰䮼䝞乓ᬺ䱆滇㜠幗㛦䒼ṝ撌㕖䶱ᮇ䟲Ⲡ³㕠չ䠠楖ᚍ䦽櫘窀枊শᰃ⢬泉强ゆ棭制዇㊣怣䘫᪛䴓稞፾㚜沩庑ଂᷤఠ伱஀䠡碣㰰紒йĈƀį͜㣯坰ᮨ䃱嘣漡䀩⊠糱硽⁚ヺ䱬ö㻰䅰⥻⋗㚌抿姒䊕刱嗀尛❼滊⼄㝶珐綳䳖祂⣄嫗厈ട৖对㚌悥庠Șפᮨ༰幃⋼焫焮᜘摤寅䆺䴉ի㵪ᰐ㿀峁涌泥旜㸠圗处䂙㙚⌵嫱੶慰㥻奖ᓬؽဤ玗囧ⶦ嬯橤⡽怋㒥垌ࡐ梷纎Ӿ墠箒ᓿ竔孫㞎浚ݻ㾶晄卖罠堢䃚त囹ⷰ䣧㞜⺽墢栶㲬⮨矗⛏㤻㷗撔غ罿ᮜ㛚泺廉檮洠ᄐ⋇红ᛸ旒宏囯涹[㚔惚尧ㅐᠽ筢൱ℍ㑢嘬掆伞渐㯠睁渊媚テ瘽乛∁ए䘹珒䞗⡔〯悽㞒令岆㐈࣑䣛筷榢৻㪭箖縹ᶭ尟㝭ᕳ忇㧈ᖽ䕻߇紮㧹婘厒⼐巂⃨ᅐđᤃ㓶桽䣛⑍០෾䯗玚欘帊件癍沩崛㑮歍乻▖羍曺戦疋瑓ᶭ㮧㙁洹᫋㶈昽棚➖匍෾煕䊍✃巜䣮皰夢䁌㦸਍緛Ö≉ᏽⵞ箟་帙㯤癝澳嶡㵕ហ⩡ՠ暢ᥧ縫示㤌爓㐑ᇙΘ夬㹮絽攨㷀篣⧸畕ԧɚ㒟㮦䇕×徏㻰倐㾛疖羣㯻ҫ澆䢟左㬧⃇渶䝱Ỏ用㣀۷皡៺璦ᾝ僜9箁ဥ洧帊㊖睽墛ኽᨌ叿碫吲恉巵᮷暬㌿塠֎潄㹈岗⌌承⟘暚滣緜㯑僽䜇嫱Î砍廀⌗䮀䯹༦⾂延␨ጸᛀ䶀屑þ篸痳羖甍⟽沮澝仨㷵掚瞁淟孧㛦瑿᧛熧ᠾῺ↉瀴弙㷁ࣉ瘤汙橀簡撣姻࿖猌翿柖宓漟綸揥着Ű㴠稈ᴥ䶛呌瘍㤡䂗槠盠緍ࠠǅㄢ戥ሠ吤怽⁤䀪䅲ɄԎ㏀ࡣ樛䙱暣䋿䐤Ⲑ⨸綴ݚ瘼涓崷⥡碠ࠧ刮ↄ灜忑℈ȁ䐊ޜ䙐Φᯗ㹡柱䶧捖ᬚ疣傚㾗堯偸⠷癣๱⛜ǲઝ䛻疗䶍ᑟਧ!扅႓筪༟䁊ð純ᵽ盀⩡恁ᑛ⢨䈮џ巀㭀砝渜䌒ဎ潹澧⠠ઢ㼢⢓爳ᛯ傕筺ᇵ⃀ث㻎灣漛ἶᴎ瑟ₚ᝱戔慓笷盼澬Ა璥役涧ಖ挌忾唍椉戚ⲷࠉ㛽≫屔ȁ穐ឧ澂㸼粺⢔း栴㽅ݭ砝沤㬨焱灃䶠潗疏緺䒓अ㡀⏽⁰ăЛ嫾ॎ礃剧ᬡ朼乛ҡ⤊刟市䜰₲ᱤ䉨珈ჴ᧻㒮䨼䉡撗帯ᇡ␉㬯໗̅Ո瓁曃孛愖㨿⫼㒒⧰㇫⎪₍༺澬᰸璥亟㪈㬮ବ廹㒪䔈㇬冱䝫㟦὇甐秖濇⳧㼮慀噞濔㤆爛Ⅷ䜯⇵漨͔ई᜽敀烦㸎笼䕓䤋㈝提䢋໭Τ㭈綢ᩃ紛羗䤽㡧⯖㸨汚已卙Ⅱẋ廰粤瑝䁹冕墽慘䒑㺁枖Ꮔ᜘兹憰㣤焇㭳䠛媝潂朣‧爵Ȣ揬À几ƖȾѸ澦ᤠ⁰㪠瀢䪡㔉㈇ࡢd䄍Ḇ眠ᘐ㏇硱⺽ⵜ䀥䀲恖灯⟱䈍ᰯؔ粊ਬ㠛䇱澬྿៚媊⠴搀ᠩ亄§畔ۉ浽䔠႗㦽䇼ߛ䴅⻠ڨ䁢悗̃崥ઠᅩ䑧䵦ར㢤渥氪ⱌ傝烤䅐Ș䌠๸ಠఠ攗娍暥䣎琳堠げ絰䃨϶࢔ᱰࣨᇮ瀠搧ਧ簪㰳堨Æ䃨ȺӐत᪁ᛧ⻮嬾坟⺞ဧ攌傃惐″↪㫄㿙沠ὀ⏯ۡ籦瀦忢汇ࢎÐ↗䂌㵜綊Ꭸ؇寯㤏⧣丩熾汑٦枘ზ䍺㵬ٙ犐㎰圮喡奸Ὑ䴁␥縚籂ģ≲ᰘ㹙澓痈孠粢潜⸡㐱㨒玭朧侍þ㡭Ѩᴫ愷孡ȼ㔢Ⴁ%˦␣❀⺎䎠ٖမ煦♓榗繀筙ᜯ䰠㧮䢜ិ付⋶㱢ʀᶙ猓景枼ㅢ剓挏႙㲞ᜣ偔≎᯿㔮睽凋ͯ堾⊹䔮唇棲䯄ᛱ䆨ŉ㷴癄柱嚷ᵎ翷羦䄦㔊娂揀杖俣Ṧ㺵І翳妷䭮搠㵚㔡ഛ槴㏟⟘ㄣṙ㸰ψ౓玷歏喣峝䚞̝᧲㏐I俆Ḕ琚ྐྵ施憇˓欮䭘䊐唍Ǳ喣ា⾲⌅̪瑩漰㰠㕏岮勝㎩玒籉砵箾ₔ忂㯲瓶棋䓇⠡ټ珸֙〹ᑜ″⁭ǩ敶㦞ঀ᥀ᖧᷱ䞼漢ᬦ⌸昉厱ㄆ借䁙㾔皵毰ஷ檰㹃ࠦ᪤熕㴑ဿፍ使ʰŽਅ沋仇৏繿〢㪔㞎㿋䯴«⿆峍㦔牕淳岰⭏⹿╤֐ഔ痰㐏េ俾涚㪺眅晓矈惏ၼ搥֞ଘ䧶䨐け⹆Ķ㮻サ湫絧⡯㖍⫙ᖓ⬜㗷毌埊⾐ḥ墦爱樻䅷筆㥢䃢㿜箟⨇䢔㝒砅₺㵒籨ᜋ掷燎佼Ⅴ㪑ऄ瘙䯏ᝲ慩崚㻚羅洋炇὏ཾ⛛᎝ങ槻毱䜬癢岅㼚燈Ⴭ忷Ėý拚甌܎刊φ⎪⿑弿ᦦ窹筋尠峏挭凘瘯㮔ᾲ琈悅⾚Ὗ峤碠൤㦸塱㕾㿾沠ᬀ䷺毀៖佹崚㷒爅梻篇殆繾⻘֓ആ痵ᯛ㝁侜庍㲖续摥岇ࡏ抢፝玔┟丗壈垁ႊḣ㵩㙍滭摇武䛍痟⮘㌖⸚㑘㞆ຝ࿧㡖禅班堠匱᫾瓻璓圔خ㰑堘癭崭㢆熅掋浗⣯图⧝ඞ㬁渓毋埮濫嶙㾖狭残恷于䮍緘ޜ䴈ᷮ㏐砀癃忥㴨ࢵ澙梬嫗姾傤➘༎ⷪ㰖䞡㛇岃ᥦ瘲ሠጨ㑮嫾㇟⦔崖(䷲睈ၻ忍㣖痕曛䯗㬎乾㷜㞔眎昁᯷㝠⃻屽㫞縍桋块磮ώᏙ綒ઘⷡ㐁㟥俧ŧ㳋㌽祋去㘏㯿勛瞗ἓあ尞Ꮐṙ嶤䚢஽羑圗湦࡟௚ᮓ⸿෹㯻砇湩幻㻎珕盛捗箏៽姟厝䈈䏣箦矄὾市㰭Ͻ琋洗࣏㽿⋚ஞ尯縈ࡱ着湅廑ᧀ笮甧䛷熯䧽₟䎒ᅿ䏫⸍篱䇋͏㽧㞽筻䎽ᠡቝ怦䤗弓ϡ簒༵澯嶛㵞碝绛䤯㪏䷿咝㞜朑縕ޮ㟔ỽ⏰礞簽牋砗翎汝ǜ焞ᜈЄ寇ᬪỄ㸹㰱猐ᡧ檗⛗੟ᒚↄ㐢晎䰝ᰃܢ㹝夛㽵燋獷囏ӿ嫜疑愋☯⯌:√廈篌ڍ烫喗⽠㍿⧡⽙㰰痤涹圭偒㼀神珕滰嘠柎ݿ⥢ᶜ⨖渎䟌俷溍巿㪆焕擧纯㌾Ԏ応夘戍᧧毼䆩䇌㽐簾笵綧䇃㋯皥ݚ唭ⴃሣ㏒-俓ፖ㭀ɨᷓ枇乁嶽㏻ᘧ洃䘛淆䡶俇ự㷹祙碓榨姯玿⤦憖洧㨛淏᭻侅ͼ穄e愓縇煎䑽佛㺚稟צஷ伿便῁㶜癅砇堇䝡ࡡ綠ⴟ沜搗ᰞ佦ₘ俱少㍶槭塯矖῿旞䄒ᅩ௿ᇙ惜ò徵㤩翤欷懗⍮ڢ⊙䀤欅嘅彖坚䈂㱨䑩疙祇絸⛀楝䅡ᔙ⼏Ж⟹址Ē㵵I绫滇䭯劾婟䪘⢹⨃቉砺侥ᾮ嶿㩁獭涷卯䈾睾⢛椒笓吏宾㜰Ἓ揆㤣඀ᱟ㇛ᗠ䍝㿜ஞ༄ⷧ売栔ᅆ㹶㶩珕盓攱灿挈孙ⴔ␣娖Ⱝ佇癿䎉ࠌ篓檇笨县䡼〦ᴙ戠珼琂+伂䅎㫙箮瞓淯疿宼⎟㷔稐稞玳柤⾾㸢稊礓簇碠䟯䚡纘朞紉稐ឿ枀怇Ά⍿㢙烰ホ煏纽㪞瞙嘙ῃᑉࣜȩ憐纑珣棵䅏梏㵞写घ暝寪簖䉲䆆漂缋㉂䂗懇⥦庡ᦞඟ昕䯹➪㝲弎峪礎炃捇緷ྏൟῚ瞗∍Ⰶ⯙㞏瀝嶳寍珋燗䄗‏癞⏘䴚崂毰䂖埓ἋḞ㱹羋淓描㖿Ȿ㚞礭娍桇堝佞幠俐䠕縋璓傏ჿ亣᝜焠稗׽栐ᾛ伨崜筭皥縇檏⯯槜Ƙ㺔؍珠ៜ濹師㺢羹类户疏ⷾώ㖟圛嘖塙஧炴⺺␄䖭畄紤·圶㭁ᙧ㬐\"ⲿ䬬⹰穠ᜂ䓝∖丏䗼‗供䶯㾳㯣瑽⤏≠⣟柜⊟抜⠆䯍总♑巇姶籱慯湗旗㺼᫝ጝਂ䰅垮坽⾉㽍߅窳擫嘯ᙿᩞᯞ⶛䨃⌗᠑⿜彶忴糩筋箋琇䰀⋟犝娜嬏䰙簂ဋ廨㳎籵簇暧䄿ି察㻞᢮䴚㧳ޣ⽌ậ㶬絕痠᳷昀ᦿ㒜涛戗㘙㏳矮偏幽㼖㾕珓炓砏凯㻟羜ܞ㨈䠨တ澋于㺎㺭羓暯埯ᡟ᧞᎛碬东稇枴ភ人耆罣秷猯标熔⃞罝嬛嘰׭௝む⿚㱥絑ଫ硯籏兞╘唝炡ᐓ寴個宬朶耖ῒ㐈ᆴᏏ栠㉝ႚ⨟ማⰎ澫䞊㿌窩繫扫溿橿撯塢┗欚䑞簔伮㸥㱹秩瓼端畯◎䕟洞伞㐍丕宪倛⸶岙縛罋窻筯敿䵟㴘ؔ琓帄៝濝溗㲊礚紥筓濛儏⟟ߝ஑㸂姲⾻潉㾐耞㸉छ煬Ꮟ⻮汿徛昙縀埩柂忟弝㵮㵙琧指梏偟纣欟碣Ⱋ俽⿊怉强紑穣缧燏簇㡞ᶜ᎞瘟Ѓ߶㠞忝ᄦ紶祇箌㳻懯兏⫝刟娥䴆㠓㟄坎―漽罌ߗ福竏⼿㸡冘䯐㠇夘䠖䊝ᆱ怍穂㲣粁淟䉿揟优利㰆ᐕ矊〚䀎緲粛磫擯媯㍞償妚娜熔࿯濩⽚Ἴ绮织ଇ搿壏䤞废▙ࠗᘞ㯱䟖佴Ṛ㴛㾚翛攷剟䐇倡⌟䣉紽㈍䟶མ繭㸃窹祫曓禘哞䬝᚜焠瘋᠓埊㿋偟㰮㱚؋愇煿暟䬜崒崋俴㟾㽰䀃㻡縷窙瑿筿ᯮ⢞昙朓᠍ࠜ忢濤繫㶗庨笂೗汈࿡ᗟ眦बě㡗}恸/糰㵟獸ઓ尠㐞欞琘Ӕ〔℮怑矔ᓻ㽠ƾ犏毗侯➞瀞㏟套礯爣倳偂保䏗ᇟ翀ㆱ䯄矔㾻激ᾡߚ㾽寂瞷宿侣俊矛㮲p⿚徾㿏⟞埜䔨␬⾰篑垩㏃䟔㯎忋㞳䶸ⷊ厰䞹志㟕✥pv厭厴ᐼY硐⟐矃ᦡ叓㾫濟濊㿓侭箪矂s篒k⟊`䁢ῐ⾴ាi微x枿γ羨係䮳緑循Έ微⯍q䙇z䁲ପ枩 ਢ䡊侰瞶ᶱ䘡䂁䎦澪䟏់澬矀垼矔㾯俜ῒ瞪|ᾲ瞪垽羣ާ羡㾠柑㾥ᇙ㾾x⑋偙㾼翘ㆫߟ柘ₐ⁦ீ宧ђ桚㐫޾毇ќீ寘អ偋⟏䮫޼柀寇ྫ߇dQ⠢⁸⑂⠿ဢ倾⁩⁼9₁⁭Ⴋ߉⁢偗玮࿀寗倡栫ߗAₑₛℿဧₙ㾯䧇⁶䐭₟₈ㆮњ⁺⯞枼淉Ὑ㎭㿎俍瞣㾣瞦⿙ῖ⿛㾻垷㏍ῗ㿁⾬玿㿝ᾬ珋Ῑ⾸㟐翟ᾤ࿍⿘羢ྰ徲㞢ྸ徴羸₄徶ྯ⾻⿒羪ᠢ徺翞࿆a禿䂃羳䟉d箳䶥䁱䂇ᐲ濘ަ䂇羢箨䔿恵䁲ୗ.᷊ࡐ~厯冴ၣ綬ၺ俓濍䂟v㿞߃䂁䞢䂋䂘䂛䂚䂄濛篖i矊姀宮⿙㿗堥䦫ߕ〸\\䑌殫޿寙㿃₄厶⁽Ꮨ悏範悌濉涱喢႔珚䁸⿊澺⦨䔿ႉ䐿ᇇᏌၥ⮲害傒ၴv႙宠䂖䟂健節⾰䁻䂑䟚ၳ㯁ၭ㟑ၼ䂉䷌⾷ၲ䁼澪䂊ずʭ䱏䎠傌ᯗ䟈ၧ傅偼揆䯏чд偾ឨ䔯дK偹澩ឹះ忕㏍澹琣澪➳澢傐㿖傅俇濘㿂㿍➷場.䀵ᎤᑂࡃЭ炤ᾱ篒偰埜㾵➤㿌ぺっ➫䁦偾ၶ偲垮偮㾱ႌ䂐ၡ㿄⿇箮弸恙㾢㇕塙㾯呀寕ၸ⑇俀寘玻₄䙀寜㟀寋⿌⁶ై⁬⁧ၹ矚應Ὂ䠦簼ல涮ေဣつぽ假厱➨澩緗D䘵㠴䰽も勜⁂㇝珗を⦶ሸნR⠸ざ嶠憤灡秐綢⿅瞡᾵埝㾫悚⿓㿆⿘R恻瞧㾭ᾷ㿛Я㾯瞩綳ᾮ恹某㞻ᾥ⿁悄㞯ᾷ䷉悀忛⿋⾧染⿒࿇⿊ྴ徫珏⾢翖ྰ澺⾪炐〸濈ூ῝ߕ゙ྰ䀵ப⿞⠳௄㷁栯炐〭⑀ে〫Ᾱ⿞ⱗၢ䮳䷇傗偨未濍傔侧偫傍緝䧃琻琱徻y䂈䙊ぁ忉澯殰㾽䁠᾵宼s䁨䂉䞬ᾥߑ゚偹ま健へ⾡㿚῟䁷栫ߓ⾰悙㶲х䙀容倳㶫޽揝ⶫߝ灋ろ槁⁼〫ޢㆨ恮䯖䢀炊⁲࠮₅䁎ᐫ䢞₇㏁䡥῀宲柊ₚ࡫޹偐濖䢐⡸␭悀寐࡯べ玿ゔ⡨炅㾠ڴ悂⿔柁῕垣炉ῂ悊枻㾻炊悚柚恷炆悊徤珟㿎悀翛῅⿈ࡪ㟘ࡷᾤ羳⿘忔ࢂྩ玭息柂ࢄ⁣悂࡫ႂ忖㈮䡻⿙㟎翗⡤澪䡴ெ徬ே恩羢ែ䶯࢐䡰硄侻ࡺ濕✴桵徿ᇋ瑂ޣ忁澺㮥ါ德総傖俕澷徾侢⟏忁俟徤瞭䁴瞮ߝ䂛澧ិៗ濎゜r傖備ᮼ㾾毖ぬつ埒㾢瞮ႁれῂ䡡を䢁࿊䡶⮵ゔ澭だⁿびと৖䡰珌ₑ柌₅翙㾯䡻ၼ࠶⁧䢜޶஻₌⢎懆ᢍ槐灶ᢊ௃䢚ᡨ柙㿛に߇д<灌䙈灷❂⡭炒⡽灿玺⡪ᠹῆ⢅ῖ⢇㾷矟炖恠㞭ࢀ࢞恧ᾴ࿈羵⡱悔ྪ㟙恫⿅悌羦㞢ࡽ悔忒ࢃ恧⢃ᢞЪ忘澮ࡴ澾䡈梀ߗ恫羳䶪桧㞧羰傌㶱䙎塿㞶䐬:䑊ぅီ䀣ࡖ瀷䡉䁣嶱䘹墝倥塵塥ိ墕䁸䡿e梄䡦႗桪㿃梓篝桦⁺䁦w䁵䟉ႈ䖫り䡓ႊ₾悟䡦'࿋⁸⑔ᆦ䢙㿖⑂䳒栵屌⏇䡥枪ᡶᾶ䑖⁫ޢ巑栢ᢈ㽅䁉ိ叓ླ墔嶦ᡩதₖᡥᇎᡷ⁳㡥ᆯⁿほ㡼⢁灂䁷悘梜濗⑃墓墕墄厫࢞塼梐偤巙塵ါ塣毆澸⑟翊桳䧚梈搶梑宸つ䡦ゆ႐䁷梜䡢埏桧䂟桨⿞偦䁮xᡤ⁢ᡳ綴⡽㡶ᢍ碖Ᾰ⑆摒ᑈ妸去ႏࡆ翚ⶵᡧ墯㡸梒䂙碘毇䞨ႛࢃᦢ碏翜ߏ;傛❌偄Ҝ偹梔梌硪䢖㾾ば㢎硫節梗䂉碉䶨⁫ば䢎㡯Ꮐ翉ᢔ<㡩䢒џႁѻ瑚ˏ㇏⁳䡫ޢ塮⁣翀宽䢖偈恮厫߁呃ᑋ倶灚ᑓ⁩偅䡠悒炙䡭䢖緁告綷㶢ᢝ灒桚˚篘䒛℻μ䑿₂䑽䟜⢗㢝ࡣ⎻㞼҈碐ၡ塵緕䑌Ѫ寝䦹䧗あ硷᧒碘憹䑦宺ޱ៉桧墊ၷ塶碏墇梟塸䁯梆㾩ぼ埆矑碀ᢊ㎹硶䢃碛႖緄-炤⡡恭硾௝㢍硢䁶䑸᮳䶭䒛翞䒘碁塵᦭⑍䑩墑ဦ槙灅〥䒃禼႗ᇙ灏ю⒖䮽䒘瞪႙梃ᮬt䡪Ҙ䁺ҔᾦѤ䂛䒈㢙を᾿ᮤ㢈⡭Ꮜ㑓碒ₙ㾯倹涫ߜ⡊ᑐ䒟䐸⒄⦰撄⑰摣る撁㡷㡲/碆塿㡱嗑⑴I⒒⒀傊⒁䑫␺摦撘Ѳ䑳(␽墟⎮䁱摿憩㮦硺႗䒀䁾碄ᾫ⒋䑦㾺瞿梖Ѡᢛ⒟㯆ᾰ₂凄ᢊ箷䡴ᢗ摡㡨⑭忁ᡭᏊᢛℿ炁垡|⑩偯ၨޥ撕傄ޭw羬ޢᒃ健பִѠ䡫⑇ᒑ姜҃䑵⑦䞫䒝撖ႃ摹ᒝ管硡ၱ硬䁧撎矝ߊ㢀⒞㢄㡱㢏摮ᢞ᡾ᡴ⁤ᒃѸ⑍珞呄摮஫ߍ枴⒀⁣㢑㑈撀悝でྼGѺ䑰ࡊࠦ\\䑲ⶬ䒂咒ᑗ停呫₈⁹偊槔⏗6ᐿの呸>呡咇㡢䁹埍ᢍ㾼悃ᡳ㿋㎲恶⢋埛᡽ῗᡣ῏灩⾯ᢐྡ恸ྨ羸࡬㟐塭⡸塻枬翌ࡷ柜翃悋⡬࢛⢓悝㏚࢒徶ࢆ〠梛摦㏐桦ᾴ灢ற஠ொ灬⁲ࢆிᡲ⦨周塰㑾ர寞ࢅ྽㿒墈澣௑ࡪᡓ௜离ஷ஧垩㡀㑿ྠ侷桇័䮻珈䮵悏௄䯟࿔䮰俌ᑣࢂ䶾ᑥྶᑰၶ撒ᑽ傕✨瑡࢑姚ᑻ䢂࡙䧖ᒝ墕䐨瑲璁ᒉ密碟塪偮硥ᑳ⒞ၨ㢎偲㒘㢆῀₝ゅ硙㿑䡱ᡬ⢇ᑮᢝ碐⑘咄⢙䢂汈ₕ䢑ᡱ₈₏⢇ႊ▲撖嶶塤梌ᶺ璂⧂ᒕv䁪ᑨ䔰౰槀巋҉摡㮱揕ᰵ摢Ҋ偭⑯墅ᑺ傋撀㢓⒍摴䁻悎ѧ⒉瑻҈䱐咓㐤摸⑎⡐吵描⁯⮰恭ᠭ◙㿔ᆪ緝ಜ摤ᑫ㧀寝₝࡙㿛ಕಇ౵⁢偏@摸⡫㡮㑻Ѻ网咗⢀宿宦㡹倻ᐰ恣㎴䱬䲙㾼䲙揌䲜灒ᐨᢓ⁧瑻Ѭ呼咙㾳璖緆珈呬⢝璛炏₌ᡠᒈ⁸ 䲛⅜⡑ᢈ䒊箸悕瑦䒂撜⒌㯋䟜౨ಆ䁢寖䂕䑒䱿ᇆ灞⒟ශ⒘懟䲙⑻壅⒂җ塭䯔䢊傓䂁碞璕ᒁ璍ᑡ㾩璗䏃偧⑃ၠ⏀⡺GЩ倢値⦰悒䒒᡹౪綪䱦[䡌燙ႄ䑹㷖ⲋ౲ᡢᢟ撜ߔ#₈ᒃ㢑䲟ゐ呷Ꮔ䞺8&揙䡳柜₝ಛ䡁堷䠩䡹ᡯ䦲㡧ᒗᑣ璍璚䑢撂O瑼䷉傃࢖⠾塪⒄瑨ҕ✨ⱶ⑶㎯堰®䲟ࡪ瑫␮沏㇍ᡞ沈䢆瑭撚瞮璊Ѷ҆ౡ瑼䡻摿䒝ᒆ䢗Zʦ䏙∱㢛Ꮋ沋憨汹ಖ(㼾⑉಍ᶥ瑧゛ᒍⰭ羧ぷ汨㒍䡰ᇔⷁ䱬⒔⑷ᒏₔ᡽Ɱ⁣ⲍ槅䲏ₕ翓ⱶᱹ倣⁪ᱸ⡷瑯ほ瑦䲍₃䱼汢沞緖䒂៏䠩汿〹汰ѡ䑣仑沞揎ⱦ䯋⷇䡈⠮双ౣ亭塷ᱸ瞸ⲕ撓䒖璔Ⲏ璖ಎႇ䑫摼ⲏ䑽ᑾಇ摨㇈厱ⲛℵ瑩崭€䒑掺P䀣㗖Iέၭ䀫ⲟ假ᱰ悅ᢍ㢗䶸呢㐰恾䲗⑲呿Ᲊ䲁䏍岜㡦㢒ᱹ⁩屿ᒄ玳岃岗䱓䡫ᒂᢐ⑲呹塢玠ᒂ䳝၀㲈⒝灐㲈㲛ℷ䑙㾵揌咕矀呏①沙ၴ碑ғ㡬汣梇沛嶭䰿ಙ㾱偯瑫䲐߂䶿ᱧ䟋⏇䲙忕❑㱡摶䑖㯄⦯Ლ䯉叛塥沐岍撕沝⒍汳䂝沚Ѭ岒ⲇ㟚䡣㲓ᑵ౵现恩P䠰悙౺Eಊ₝ࠧ瀼珋岀綩偎ᷔ⏙做珃ၭぞ〡ᱴ㲒籰ᱰᑲ屶䑓ҙ䱤⑰咙Კ咕炞᾽ᢙ㑼枬㒃㿓ᢓ瞣咎⾺悇灾柇ᢃΊ呠翏ᡰ翗咐墀塿咎玠㑴ࡤ塨㑤忓⡬塮㒄㑨ɢ塵籷⢗ౠ㟕翜ᢂ㑳汦㏟㱼ូᒐ瑣㲘瑭傚沜桮䁣㲇䶿咦篌䟃忀ⶾɫ嶮桵濍灡桭ឱ梏⮨だ㾱ᑤⱨ㿄ぼ毛侲㾿濓㱵沆に梈垯ះ俋ɿ墘屳摻客Ᵽ沗㱯➡偡౥碊⁳єぅ⟟①ᑐ࠸籵尰䠬䊙ႛ䱧ょ琳偕堮偖ᯓႝ偖៊〰悘䣈汓⁽䲍ᶡ屿䢉岙岂Ვ䱴撀䲚㲋⡴ᑤ悞㲀璕Პ巑ʚɲᑸ౴瑣墑ɶ厪㒞ɡ澨r宿䉩ɥ澶侹ʙ粀゗⮿徭ɣ䑳㲕⑲ѱ殠䊞ぼⱽ汰䉷㲊塩硺䢃ᒐ≠籣䊗瑨箥呹籵呱ῄɳ㎭粋㿋ᢃ呧灧ᡫ呶恫粑⡠ࢇ咟ᡯ咅⡯籼㞹悟粐㒘徳⡷⾨ɤ㒀឴㒊翉⊆㒆࡭及応ʌ屳ᑿℹ㒕ஸ扲墑种垩ࢁ巔慝㒍䙇௙刡㱾忀ಐ⊛䊈౷䲘౧≲୕ち汹撕䐩扤⟈≿偮俞梄≡俕ɣ៌⊉侶瑩やび④⒉゜ⱷ䑲䢃沌岞㿎ࡨᢎ≹呣䟁≬悞梕咐抚⡳炝咅⊝粎⢃粗炋呱枣≼㡹⡨࢕⿋≿῏籧⊀ʝ⢗㒕玴塪࢝恸ɼ徳恰抝瞴塜扼抖࢔䂐ᢚ墉㒁࢕埕㒂㑉ࡠ྽≽௅࢑䏉⿏᡽࢓䉢⒂䶥抌梆ɤ碕❕ひ଱翝徲碀≯⶯ 岖搻忆俕找桠は忓⾱俈ひಘる执濛抛㱬ⲇ㲃⑨䊈⾰ᢝޤ劈ᡰ④硼⿕㾵矒⿊⢄ታᡦ⢍粌ቶ柕⊓呻ኁ⡿瞪኉⢐ࢇ籥⢄࿕⡮ች⡠ʗ⊁ኘ㒎㞱ቪ羮࿝力埂ந䯁桔ɵʍ羻⑸珌剮䰺㑻呌㊜㉰籦塿瑪撙淊㊎批㲗䱫␹劜瑢值玨硃ಉ扮寇e㊃瑗}⮵抎梙ɽ扵ʚ劍ɼ≩ᑤの劆౧扺㾧㱺⊁剦⊟䑫汰䲝䉡ᢑᡮᯐታ䊏㡿碐瑳}㉵㉾䑤璇䉦沙撙傂牧燉䒂㐸傕㉣京䉎犅抛徸⊟偼⟊劐ゃ折Ⲓౢ≤垲⊚౪≠犗抋摱劆≩剺墀柉䷚Ⲝߙ㿊㲘⦺㢕翂䱷ֽᶫޮ⃐ઑ粄悈ቭ剪⢝炝劍呫㾫災籫剣籭⊛剷ᢛ劊ቯ劇ᾷ粏呶ኛ⊄ࢎነ㊕悈㉫⢘㊜墔㑥ቨ抑ᯐப墍በኝኔ抃ኝ㿓ኍ㑹ࡲቷ㏜瀷ቧ和琦承ኋ䲂䶡牲႒牦ʊ牶ʉ䦮牬ႝ涹剾牺㮴䩱犂劓㉤⊙犔⊅牰岜⊄ⱻ抏㉾功俀犇扫牨牿⟞瞹劀⑴䪐呿灖类ኅ႔汏汴㲆咑$〬䑽䪂䲘ᑮ粝ぶ灎㲔ᑤઉ籸ኍ剬੥ੴች呫ᢚ枪恳呦悓类呷力籺኏剦ኟ功咀㉴羾ኄ塸㑩ੲ翀扴㉿䪁岑翐珘忞あ࠺恾⩤抏䂊㉦做㉯綡㊌䔾⩳㟌牲沂䶨㲙⩰剨䩨剱墉㊝䦥羨硒瑹扫␻⩭σ㊑牲剫㉲䪑桬≵牶剶➦䩬䡶䪆偳犔岐犓沙剫ᒀᒛ吤ᱬ᱿㑊ᱳғ悌⁦籶䰹䱿撏犑㑞姙䪂࠾⑞῏䡶橣劏䢎䊒ᐮ橭必橳籥檋沓ಕ㱻䢙䊃碓䪘;䢊悋䡵橵䱥ᆤ〵揜呿ဿ檌涻⁢偑汴犎懈᪍Იᩴ㲃䩧れ劙㊉Ҙ緜᪃檆⩻䢙瀺⠤⢇䡃淆㲘⒞⁣䲛ℸᇎ粅䉏ѳゝ⾫߉倵⎻₆ᱧれ㞠਱᪕柔⏌ᩱ㢍᪇檓᩵⾥偦᪐咖Ე瑞⊕ᢄએ吴L⁏䁀㐿懗⩺㉯䩾瀬ɹ習㒚粌⏈䖴媅羬媎ᶼ婸婢媛⪎堭ྺ婻␴ྣ埔ቿ䑅籦⩥ᾰ⩻灳粍⊘抒ɰ璌ᶸ媁㊐҈䩷⪌ʛ⪘劝⾽㲗ᆴ࿏⪜䪘⊍㿋㉺剩桨橫扸橯㉤橾璊⊔橭ᒏ扯㱸䉢屭䉦綡䱥䉱䱵䉶䱎犅ѻ塾≷硢⢟᪙籤ቦ⩼ઓ灱媋瞵⊒੻劏㿝⊟灦੷呶੿剩恠㊞ੰ㉷≱઒⩿⊉੺⩺࢟玮嗒摼犌ᶴྣ⪞扷䊕䐣枲ୁ⁡呫媕䒞呢ಚߚぉʉ犗忁桯媐檊䩷㊖剤屿ɯ扨㩴屸㩾䩼檀⒎⪙䩥၀籲㲓᪒抖䡲㪊篈㽅䩪㪍䡻䪆檂檄ᒖ䢛岏⢉Ⲁ੭屮羰恡ㆳ᪊篋灝䪁䢎咀穰恾㱸灦㪑≽劖㪙≢ઓ劕῁㪈⩹婺ગታ⊙⡬⩵㩼⩭㩢⪁ઃ⢑ઃ㪊⪘ʙઐ澥⩥ࡹ䪇収灝窇〢㊏⡾羻㪎㉧㪈崯穧䲍婳⪉䧈窘傜瀿၃Ꭵ䧐穬߃ړ٨≿⩢䩷媀橣抑侽ʕ犚䪀㩬Ɀ㉠㢃牺窂Ⲙ㪈䊅ゝߐࡗ停橹瑤䱺籩檙䡶籮䊊翜㢓岛䪌⯍ᶻ㎩䀬毌‮ⲏ᪗硠ڌ恩⊐ڃ剥⊑婡㪜ቪઑ㪘⪉㪗劙㩠塮੤࢈墇≪㟞ቼࢍ悉ኟ≿⿓玤ɥઁ⪌䙠⯖忕⩪ʖ扴㼧٭婳Ლ䯛ڏ㽊ᯃڈ吥柋٤౲♥ျΊ婧徭扪剬穥犟ڇ㉵ੰ䙲穻䒟ɺ౶౯扦穼屠⑤㢂檞籿屶䚀寍䀪粘੬犏硭⪄⚀〦⚕ڌ⚗ᆨ㼴㽒♿ᇕえ≊⚃᧐晼剼燄穮♹牾⚒䩡⚓抅汻៘橨䚄橱よ㪄䙵⚟抚㎼䚈牣砠᩼灈㏃はゃᐿᎠ᪇ᐤ汣᷒䙹橲䊙䩪᪝♤ᑹ橭窋⚟穷䩴ઝᡡ媖ٮ㩬ን䙼ኃ㒄ڊ੩㩹婹㪓⊖આቻ䙢㟍㪇䙲⪜ࡤ㊈ɠ抆ڙኍ埐⚖暈♮㊂汤⚈嵘景⚖摣亶ᚇ䷕羢䲔䩳ⶡ᙮瀸窝䑢劖⚒剬暅ʌ穪䪆功婲暐䙸屪窘䚐㢐䊌檕⚊῞瞾ࢀᶲ禤ⁿᙸ⡹搤⁰噣♵穽岖䚑䚚㪋暙ɶ㪇晨پ㩥႘ڍ䙱㪙ࢇか籩⢄⪆੫䙸ᚕ㪛䙡੽㪊٣㪏䙳㩢ᚚ⪖ٵን੭኎౯ᙠ䔬扱ࡿ堫ኒ扠ᙧቧઙ羷੯♆批嶩ᙨ桬♮ᙯ凜T䲉ᙿᆣ䰩Ⱨ⩮寈㚟寇٧婴穥ɽ濍᚜暘䢂暕䯒暓ᙦಋᙶ҆暏㱽੧犆ᾠ噷₞㙥ᆨ噷ₑ㙩⹀䑡檀੾⪆䙸噬ᡯ橥㾥Ᲊ䚘ኙ䙼嚅䚈ٯ晲઒嚟暝䚒ኃ䚆嚓䙫⊌⪖ቲ٥恡噡ቱ嚂羼墓㪇⢅ኈ濕ቢ㑧᙭嚞ᑥ籺⾲扫ௗ㚛ੵࢋ੦噼ℯઘ⚅媅ٿи㙿嚐剺⒓槁癴㙲ୟ翕҈晽摕Ѽ䪅ᙠ檌晰橽ᙠ䚈檃ᙩ♣摹♷扤䚛ᚍઑ剭⚏巂橮涫ᒑྱ矖㢊篘〹岀宿摇ん暕ᢇ噯悂䶵皁犃Ჟ噪碟ႂ㶦咇䡆⁓偃涭皕緖๴N๰➣癩犔暔穭᚞♦剻癣ᙪ㙳᙭沐㩦㙾瑶㚄㪗墦឴⡾暀⁡晼㽈⁩暘⏀ₙ暑᡺䚀寑沟♥ၙ䩿穢ຏઁ㲌᷐Ꭽ塩ຘ⟗㪙㲁๯倮๾๷ࡹಞ岘㚎ᚖ乯偳㊇婭濏ڛ㉳扲㙻ɧ白犌ⱸ㪊穻ᚚ⊟皋犀๠审穷灚悉䩵㚍穽㙪ᩡ㐹䢜ທ碂ຖ墂䷍䀶ர䩧䉯㩺犕䐰⹿ᆵ䎱ᙲᏈϞ乷ځ亍抑亏媜穱♣ɣ๻㱳ພ剮䩯䑧ᙪⲗ墩倫ᑢౕ㙡籧亙㾿పᐰ恢籢䠹䁏ᑬᑾ癫䊌ᷔ⹨⹾扪井䐵䎲ଶឮ乯冷⺜⹬㙥๼㙰ぼ晭ກ⚚゗㊇皙ᒗ癭了㙾⹩ႏ嶽䡚ᱶ䰹橴乿乬乶抈嵏⹫⹱㉡扬Ҏ䉿䲈䲗⹾⮡湿⺃皂䪓癿٨湢暙亝๤溒⊕亓ທ皋๾҆Έ㚘䀠咎懋湿ၛ溝⺛♦ᙢ濑湶湭ډ皂T䊗Ⲓ梆桮扡຋涤Ṷ忔㚉湯ڙ湩乿媒㚅毊㚃๴湣溅⚌湯䂖⊌Ṱቾ㏘綸Პ⢘噺᱾橪ᩪ湴嚔恻暒皜恹⊋㙢嚐⪋剷㚊噱⢏㚌ښኜ秋䚎噤ᚒڈ皗䚐ʑ噦ډኀ⚙嚌皅嚜皝亞瞳ᑥ媃⺈崪桮技ẏ⚘懜庌ẝ涥ဩ扴ṫ⑋琥扶⚙๵ᚅຜ㚕๧㉵湺䪚⺍溝犝準⺚晿皎౶晧殭噳乡ṯ摪㷉⹻屽㚏岕層噺㪗㢃㙤婧暌㑷暀⪞㪏暞⿓ṻઋṰᙳ䙨ᚅ㩸翗Ẅ羨癴 ɯ⊔墀庄皉噫㪖㈥嚘搭ક嚀ቬ废ኌᷖ庚䲂庚ຒ庚幨ᡲୗ彁溘憵㹺係⠽⧐涴㰩䁒Щ妫嗈֠寐朶妿倵㺝熻⡑歘৕㶤ᑘ熹ښ᚞皓ᡍ㹮湱䘵㺂㷘Ϋچ箵䒟ষΨ䷔〪^硌䡝㹸C㹻ᑓ㺊֬᧌㱩炀ޠ憲纗巀ㆷၐ㇌εф⧃摟习ಟᵑ纄繤⺌纆ហ⯍巜纔劈䞫繨䷞繬I炗䳙炇纗䡊繧⡈䷉纑㩧⚞✠ţ繫⑌假繪Ꭱ㊆庂J࠶⩺侪纞砼ᠻ㹯ိ纟㢅䱙⪏㩶Ꮚ㉲ୈ,⺟৑Ɵ凉勛㺗墭⏐灜变桩玨榹ƞƇ倲ଶ䐩Ũ䕋ż䪊⡐吵⑒⠢な䏞砬⠩繻仏毅䶭⎬֫ψ6䑏㹡ƿ盐⺠瓛໖↳ƭ琽⸥尲䖡涯⃓瑓ⶲ凎珘滒Ắ人溜⦤㎺৙$䙘⹫␶䐫ƋƂƜ䔿⹷ƌᑖOƖ埙倳嗈䀭䯜灇ќ⁉叅か㹠㇐䅡埈䆘ᷘ䅯亦籜䕔䆐㛐纭糃ᣔᖯ削䅣〤䁚䅰㽆䅷Ꭿ䯒⨼峍ඨ繵Ვⶽ发䅭䆔ż冲ଠ)᫞㾩䣁㛡⒘ỡ㱍価ⷝ忩䷡⌠ϡ⯡䀐ᙹ嗮䠦䛧䛭䂺㻄ቀک䟵埮䐠ࣁⱁ⻤圬ᲊ䰼ᢆ㞤ὐᗰ㪢䗐嚤ӆÁ㫱߀乥倐ॶ䘁卣䵁⽡㭸䜞㭁㋩品⽁⣁⤫ x僄⊿ヌ僛䃁惆*僙惆僈਽惎3惙㐱僇ೳÜ罕僒曻塞䓻僃㸿ブ姽ჟὌ֣ベᓨ烏ჟポ棣棱×棤⛸癏簯ၰ⃗滬#砫׬ᓰ⾲ီ㙁ራÀ惚戯ሦ‶䷲擬ࣘ套棧㣾擯ࣀ烑䳰䣍⟢ࣝਦ僄᣶ࣞࣙ᱃僊ሬ㏥࣌Ü䍞௣࣋ࣙᓤ䣏ა䣀Ꮾ仱Í.仯絤ᣧ搬盨券刲曧搭ɫ㡁ࣘ‭摆㡂໤网ረⰫ录ㄵ樶枰⣉᣸┥᣾⸩壻㬨ᾥ壷焽格ᠴ᳥䋠䢻焰⣙ⵋ澠壾稷嘣恾‾拽兢ိჿ搭庯⠢䰹ᢸ栬ᾼ栢•ᓢ‹峿㋳㳶ဦ䠽拿⋽嘩⏱Ц䇭䕾棍壶匡壠圤ȡ♯簩⃘ᠭ棏ⳳ棒罛棝⅋稯检ᣗ⋨ᣕФ䀮ํ⭱桢ᣊ攣პ◷⇷໽盤㓷䣔惎浑*壖糯瓠䅁㽄⊦糥ᙿ໻ᷨᠢ屑ⓢ㨳搿❹ဳ槺䳬怪琺࣋䇰㣜㠺ࣄᣴ㠽ᨯ㛲䰮爽烃ሥ壖䟻烆罝壂壟亡㣗ࣁ㣟⁉౭䃑䳱࡭⟤ᣥ䨪䡻⓫僄溢⣊倨დÑ䣔㽗⇥,仡簸惏㣏ო桾擽䀠‱Õ磄⛠磕戨磓僖䓴磏䀸磆˦罖磈䈸惃磗ࣃ磟⁜儱Îᨧ৿㈳‸刲瓢罋携䓺㣞/爢〢琿磅ӎ㣒砸䑖枿廭簿房爺ჳ⃶䃻⃢惷桪惷სᣑਲ䋡ノᨻ澠ᾫ堻ᐢ‽ӎ怾䡲稤壔෬ִ簡磄寬惚ᐿᐦ㽈ᠷ㵇㣚厶䡃⟮ӄ˱Ӕ曦⣂琶䃞⛪/戤㓲ⓌⓏჍⓚ濫∮搽㧱ÇⓛỼ㵚⣾Ӗⓗ滵⣂ˤ⣚爢⣗ӓ栿ⓝサ⣁䆺ᣀ㼫⣐䄧⣟嘷嘿⣂砹䋩癢圤棐堸⨶䰢•棔Ἲ检昼ᣁ棇᫹棊ጩᣏ㰥ᣌ噋稧棃ᣋ峿棐ᣖးᣏᣌᣞ㵨壋䃺洣⣔к䅾ᣎºᓃ棋棁ᓂ″ᣅᓍᓔᣗ㗶᭫ᓇ㳦罜⠥ⓟ亶擗ࣖ擐僛ᓭ罈ᙄ僂⓰擉差惊別惖ᐬ㡐б⣔ 僐吿僐ᝬ䓄㽪მ㋦჏稭⃔団⃈渫⃕Ⴭ⢢䰥瓻㽓紮㨵傳ペ壖䍅刬㓎擬ሬ㓝哑壝网䳤瓐哧哉淯哕簺ࣈ㓂⃗僜㓖枮泰Ὢ㓒჎繺ა㘶჈ᠾბ㓑კ㓙ე᧵㓄妽㓚䳳㓗䬮㨰吺䐤㓫ド䃒瓏䣷ピ瓀ᅓ哐烛哞扆瓜僟哐˵惁瓘Ⴣሰ瓘烴䓖⃓⽴剤敫瓊渧瓋稡პ稩მㇸ೙⣭㓉矼ೇ㠽堲ೊ擴◤㓠ࣉ䃉ೈ瓝傩೙್㑜瓚厠Ⳋ瓃೚᧶瓌㣅ዯೄ㓉瓊ᖩ段瓙୴惼䓈瑳瓖㓛瓞㓎჆䳇✥㓑䳔೙䳂哵䳋㓔㓧㓟烏㓘པⳏ䣠 晕ௐ噕֌周嵳䎌垌儌嚗渥杴汓ᅇ᩠ࣄ块梞永ഌ後庌叒ᢠ<儌咥佰ڀڀঊ悒ࡡቂ䄼唼兢টᒠຊԆ漼峅挾氼嚼帼劈漝⌼哸壬沈摨৴沠̬婎䡼喖濔墠ࡼ嶼岰ϖ᱄Ԡ߸宼塢બ偼媰୼射ོ壼删౼尠੼剳䲈滼巘ৼ庼囷ዲ\\坼娄߸卼倵憠ࣼ呈枼屌咃\\卜嗼叼埼已೜尉歜剜宨姜局՜径恜妩ݜ埦惜勼嵳䒜圹૜咼剼媼囼岜叜垰妜媡嘲Ҝ司懁楜崼峼嵈ῤ漜塸柸涜圴忈ໜ堺လ劖ᘜ兼尯Ḣ娜僼埨數渜嬼偼婘摼厜劼壆悢唢妼劢咥䃈ධ׸߲ƠགࣂӼ咢嵳䞢偢局ౢ媢尢宜壆慢弞բ僂ज哠僢塢嵢客咀࿲ȥ䌆̜ൢ婢徼幢嗢张Ϣ幒ῢ巼厜导唆惈ూ圠ੂ壄湂埮濤捂巢嗾時峢姢忲࿢彜吜弈ᣬ拂张โ囜嵂孂壂廦枰傂圠Ǣ径栈墢塂咃ஂ墼孢啴欮椂劁懨擠宂咥䢰ނ壜嶂Ђ唂嵢Ͱ嬂勢塄吂咥䊴専府咃ल堲刈ന嬮欲异冼儇⤲儲唲尜剂估͢吲傲婎䶲喢媲埨檴෨媜寂崢ᒃɲ厲刈ຢ嬮敲塲合敲吔潲参噢咃ི̀兂孢孲婎䇲寤ਲ卸埲凊׉暠Ʋ埂嵚ᩒ圲咠μ慠ྒհࢤ剂Ǩר౲࣠౲ܬࠦᥒ岲婜墠ල柨朰ཁ欰ӈࣁ恂堂勲࿒墰࢒岒嗲吲嗂μ删ҀѨӰѨ Ʉ␣溋㐠⥲-䠤␬搄␩䠤␠%ቄذ牄n⤠PɄרɄŐɄՄɄ4ɄŴה˙⠩⤠ψɄ Ͳሠ䭒ሧ᧒姒ሠ\"槨披厼噼听噷ᚲ唼坸㭓㦠竔埸垼⓲坳䌷ᐬޫ冶̡䄲ϝ娒ᜥ旓窌嚟⒠ǎ枵硨懊䉚礲ដᯯᨀ䄻夷ᕗᩜ碆䛺¤ج䅔㩒垲圣旗㬏㫋㡉ɲͤ㫪ȁ㧲嚼國㦎Ɗ呆䌶䝒咠\"埾ĲϤǠ̶䚘䅫˄!᛺ʘ䈜ᠢ咣䖺坾Ĳ˄ȉ撠Ĉǵ᭢咳⌄Ϻ°咠͜哦̲咴燈䊊垊圶䕈咨偦啲Ŧ坍غ嚗夾¼坤囝奆堎ں垺吥˖ɺ坺囸̆噚坠ƙҠϺ噒䈘䅚嘢噿ϝ壚啌㫺ʚ哄䋭定嗵ᮎɥȚ嚒䌭䙢嘦嘾ʖ固¦呕᪖噊垦咆咔ᖌ圂ᗦ喊器措♛ᔸ恬旅䣪ᡍ嫟㬟奐㡈擹夛ᝣ奊㢴猓宸啐ᖉᗺâᣮ埂ᐾ嗉碹
... [48235 more characters cut, run the example to see the whole response]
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
{"type":"response-file-analysis","format":"json","id":"1","results":{"parse":{"files":[{"parsed":"[1,1,1,6,7,0,\"expr\",false,\"x <- 1\"],[1,1,1,1,1,3,\"SYMBOL\",true,\"x\"],[1,1,1,1,3,7,\"expr\",false,\"x\"],[1,3,1,4,2,7,\"LEFT_ASSIGN\",true,\"<-\"],[1,6,1,6,4,5,\"NUM_CONST\",true,\"1\"],[1,6,1,6,5,7,\"expr\",false,\"1\"],[2,1,2,5,16,0,\"expr\",false,\"x + 1\"],[2,1,2,1,10,12,\"SYMBOL\",true,\"x\"],[2,1,2,1,12,16,\"expr\",false,\"x\"],[2,3,2,3,11,16,\"'+'\",true,\"+\"],[2,5,2,5,13,14,\"NUM_CONST\",true,\"1\"],[2,5,2,5,14,16,\"expr\",false,\"1\"]","filePath":"/tmp/tmp-1135284-Kjto2qW1VYn3-.R"}],".meta":{}},"normalize":{"ast":{"type":"RProject","files":[{"root":{"type":"RExpressionList","children":[{"type":"RBinaryOp","location":[1,3,1,4],"lhs":{"type":"RSymbol","location":[1,1,1,1],"content":"x","lexeme":"x","info":{"fullRange":[1,1,1,1],"adToks":[],"id":0,"parent":2,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-1135284-Kjto2qW1VYn3-.R"}},"rhs":{"location":[1,6,1,6],"lexeme":"1","info":{"fullRange":[1,6,1,6],"adToks":[],"id":1,"parent":2,"role":"bin-r","index":1,"nest":0,"file":"/tmp/tmp-1135284-Kjto2qW1VYn3-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,1,1,6],"adToks":[],"id":2,"parent":6,"nest":0,"file":"/tmp/tmp-1135284-Kjto2qW1VYn3-.R","index":0,"role":"el-c"}},{"type":"RBinaryOp","location":[2,3,2,3],"lhs":{"type":"RSymbol","location":[2,1,2,1],"content":"x","lexeme":"x","info":{"fullRange":[2,1,2,1],"adToks":[],"id":3,"parent":5,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-1135284-Kjto2qW1VYn3-.R"}},"rhs":{"location":[2,5,2,5],"lexeme":"1","info":{"fullRange":[2,5,2,5],"adToks":[],"id":4,"parent":5,"role":"bin-r","index":1,"nest":0,"file":"/tmp/tmp-1135284-Kjto2qW1VYn3-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"operator":"+","lexeme":"+","info":{"fullRange":[2,1,2,5],"adToks":[],"id":5,"parent":6,"nest":0,"file":"/tmp/tmp-1135284-Kjto2qW1VYn3-.R","index":1,"role":"el-c"}}],"info":{"adToks":[],"id":6,"nest":0,"file":"/tmp/tmp-1135284-Kjto2qW1VYn3-.R","role":"root","index":0}},"filePath":"/tmp/tmp-1135284-Kjto2qW1VYn3-.R"}],"info":{"id":7}},".meta":{}},"dataflow":{"unknownReferences":[],"in":[{"nodeId":2,"name":"<-","type":2},{"nodeId":5,"name":"+","type":2}],"out":[{"nodeId":0,"name":"x","type":4,"definedAt":2,"value":[1]}],"environment":{"level":0,"current":{"id":70,"parent":"<BuiltInEnvironment>","memory":[["x",[{"nodeId":0,"name":"x","type":4,"definedAt":2,"value":[1]}]],["#sink:output",[{"nodeId":5,"name":"#sink:output","type":4,"definedAt":5,"cds":[]}]]],"globalEnv":true}},"graph":{"rootVertices":[1,0,2,3,4,5],"vertexInformation":[[1,{"tag":"value","id":1}],[0,{"tag":"vdef","id":0,"source":[1]}],[2,{"tag":"fcall","id":2,"name":"<-","onlyBuiltin":true,"args":[{"nodeId":0,"type":32},{"nodeId":1,"type":32}],"origin":["builtin:assign"]}],[3,{"tag":"use","id":3}],[4,{"tag":"value","id":4}],[5,{"tag":"fcall","id":5,"name":"+","onlyBuiltin":true,"args":[{"nodeId":3,"type":32},{"nodeId":4,"type":32}],"origin":["builtin:d"]}]],"edgeInformation":[[2,[[1,{"types":65}],[0,{"types":72}],["built-in:<-",{"types":5}],[3,{"types":4096}]]],[1,[[0,{"types":4096}]]],[0,[[2,{"types":4098}],[1,{"types":2}]]],[5,[[3,{"types":65}],[4,{"types":65}],["built-in:+",{"types":5}]]],[3,[[0,{"types":1}],[4,{"types":4096}]]],[4,[[5,{"types":4096}]]]],"_unknownSideEffects":[],"_ambientAccess":[[5,{"reads":["#options","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}]]},"entryPoint":2,"cfgEntry":1,"exitPoints":[{"type":0,"nodeId":5}],"hooks":[],".meta":{}}}}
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
{"type":"response-slice","id":"2","results":{"slice":{"timesHitThreshold":0,"result":[3,0,2,1],"slicedFor":[3,3],"freeNames":[],".meta":{}},"reconstruct":{"code":"x <- 1\nx","files":[{"path":"/tmp/tmp-1135284-Kjto2qW1VYn3-.R","code":"x <- 1\nx"}],"linesWithAutoSelected":0,".meta":{}}}}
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
{"type":"response-file-analysis","format":"json","id":"1","results":{"parse":{"files":[{"parsed":"[1,1,1,15,10,0,\"expr\",false,\"library(ggplot)\"],[1,1,1,7,1,3,\"SYMBOL_FUNCTION_CALL\",true,\"library\"],[1,1,1,7,3,10,\"expr\",false,\"library\"],[1,8,1,8,2,10,\"'('\",true,\"(\"],[1,9,1,14,4,6,\"SYMBOL\",true,\"ggplot\"],[1,9,1,14,6,10,\"expr\",false,\"ggplot\"],[1,15,1,15,5,10,\"')'\",true,\")\"],[2,1,2,14,23,0,\"expr\",false,\"library(dplyr)\"],[2,1,2,7,14,16,\"SYMBOL_FUNCTION_CALL\",true,\"library\"],[2,1,2,7,16,23,\"expr\",false,\"library\"],[2,8,2,8,15,23,\"'('\",true,\"(\"],[2,9,2,13,17,19,\"SYMBOL\",true,\"dplyr\"],[2,9,2,13,19,23,\"expr\",false,\"dplyr\"],[2,14,2,14,18,23,\"')'\",true,\")\"],[3,1,3,14,36,0,\"expr\",false,\"library(readr)\"],[3,1,3,7,27,29,\"SYMBOL_FUNCTION_CALL\",true,\"library\"],[3,1,3,7,29,36,\"expr\",false,\"library\"],[3,8,3,8,28,36,\"'('\",true,\"(\"],[3,9,3,13,30,32,\"SYMBOL\",true,\"readr\"],[3,9,3,13,32,36,\"expr\",false,\"readr\"],[3,14,3,14,31,36,\"')'\",true,\")\"],[5,1,5,25,42,-59,\"COMMENT\",true,\"# read data with read_csv\"],[6,1,6,28,59,0,\"expr\",false,\"data <- read_csv('data.csv')\"],[6,1,6,4,45,47,\"SYMBOL\",true,\"data\"],[6,1,6,4,47,59,\"expr\",false,\"data\"],[6,6,6,7,46,59,\"LEFT_ASSIGN\",true,\"<-\"],[6,9,6,28,57,59,\"expr\",false,\"read_csv('data.csv')\"],[6,9,6,16,48,50,\"SYMBOL_FUNCTION_CALL\",true,\"read_csv\"],[6,9,6,16,50,57,\"expr\",false,\"read_csv\"],[6,17,6,17,49,57,\"'('\",true,\"(\"],[6,18,6,27,51,53,\"STR_CONST\",true,\"'data.csv'\"],[6,18,6,27,53,57,\"expr\",false,\"'data.csv'\"],[6,28,6,28,52,57,\"')'\",true,\")\"],[7,1,7,30,76,0,\"expr\",false,\"data2 <- read_csv('data2.csv')\"],[7,1,7,5,62,64,\"SYMBOL\",true,\"data2\"],[7,1,7,5,64,76,\"expr\",false,\"data2\"],[7,7,7,8,63,76,\"LEFT_ASSIGN\",true,\"<-\"],[7,10,7,30,74,76,\"expr\",false,\"read_csv('data2.csv')\"],[7,10,7,17,65,67,\"SYMBOL_FUNCTION_CALL\",true,\"read_csv\"],[7,10,7,17,67,74,\"expr\",false,\"read_csv\"],[7,18,7,18,66,74,\"'('\",true,\"(\"],[7,19,7,29,68,70,\"STR_CONST\",true,\"'data2.csv'\"],[7,19,7,29,70,74,\"expr\",false,\"'data2.csv'\"],[7,30,7,30,69,74,\"')'\",true,\")\"],[9,1,9,17,98,0,\"expr\",false,\"m <- mean(data$x)\"],[9,1,9,1,81,83,\"SYMBOL\",true,\"m\"],[9,1,9,1,83,98,\"expr\",false,\"m\"],[9,3,9,4,82,98,\"LEFT_ASSIGN\",true,\"<-\"],[9,6,9,17,96,98,\"expr\",false,\"mean(data$x)\"],[9,6,9,9,84,86,\"SYMBOL_FUNCTION_CALL\",true,\"mean\"],[9,6,9,9,86,96,\"expr\",false,\"mean\"],[9,10,9,10,85,96,\"'('\",true,\"(\"],[9,11,9,16,91,96,\"expr\",false,\"data$x\"],[9,11,9,14,87,89,\"SYMBOL\",true,\"data\"],[9,11,9,14,89,91,\"expr\",false,\"data\"],[9,15,9,15,88,91,\"'$'\",true,\"$\"],[9,16,9,16,90,91,\"SYMBOL\",true,\"x\"],[9,17,9,17,92,96,\"')'\",true,\")\"],[10,1,10,8,110,0,\"expr\",false,\"print(m)\"],[10,1,10,5,101,103,\"SYMBOL_FUNCTION_CALL\",true,\"print\"],[10,1,10,5,103,110,\"expr\",false,\"print\"],[10,6,10,6,102,110,\"'('\",true,\"(\"],[10,7,10,7,104,106,\"SYMBOL\",true,\"m\"],[10,7,10,7,106,110,\"expr\",false,\"m\"],[10,8,10,8,105,110,\"')'\",true,\")\"],[12,1,14,20,158,0,\"expr\",false,\"data %>%\\n\\tggplot(aes(x = x, y = y)) +\\n\\tgeom_point()\"],[12,1,13,33,149,158,\"expr\",false,\"data %>%\\n\\tggplot(aes(x = x, y = y))\"],[12,1,12,4,116,118,\"SYMBOL\",true,\"data\"],[12,1,12,4,118,149,\"expr\",false,\"data\"],[12,6,12,8,117,149,\"SPECIAL\",true,\"%>%\"],[13,9,13,33,147,149,\"expr\",false,\"ggplot(aes(x = x, y = y))\"],[13,9,13,14,120,122,\"SYMBOL_FUNCTION_CALL\",true,\"ggplot\"],[13,9,13,14,122,147,\"expr\",false,\"ggplot\"],[13,15,13,15,121,147,\"'('\",true,\"(\"],[13,16,13,32,142,147,\"expr\",false,\"aes(x = x, y = y)\"],[13,16,13,18,123,125,\"SYMBOL_FUNCTION_CALL\",true,\"aes\"],[13,16,13,18,125,142,\"expr\",false,\"aes\"],[13,19,13,19,124,142,\"'('\",true,\"(\"],[13,20,13,20,126,142,\"SYMBOL_SUB\",true,\"x\"],[13,22,13,22,127,142,\"EQ_SUB\",true,\"=\"],[13,24,13,24,128,130,\"SYMBOL\",true,\"x\"],[13,24,13,24,130,142,\"expr\",false,\"x\"],[13,25,13,25,129,142,\"','\",true,\",\"],[13,27,13,27,134,142,\"SYMBOL_SUB\",true,\"y\"],[13,29,13,29,135,142,\"EQ_SUB\",true,\"=\"],[13,31,13,31,136,138,\"SYMBOL\",true,\"y\"],[13,31,13,31,138,142,\"expr\",false,\"y\"],[13,32,13,32,137,142,\"')'\",true,\")\"],[13,33,13,33,143,147,\"')'\",true,\")\"],[13,35,13,35,148,158,\"'+'\",true,\"+\"],[14,9,14,20,156,158,\"expr\",false,\"geom_point()\"],[14,9,14,18,151,153,\"SYMBOL_FUNCTION_CALL\",true,\"geom_point\"],[14,9,14,18,153,156,\"expr\",false,\"geom_point\"],[14,19,14,19,152,156,\"'('\",true,\"(\"],[14,20,14,20,154,156,\"')'\",true,\")\"],[16,1,16,22,184,0,\"expr\",false,\"plot(data2$x, data2$y)\"],[16,1,16,4,163,165,\"SYMBOL_FUNCTION_CALL\",true,\"plot\"],[16,1,16,4,165,184,\"expr\",false,\"plot\"],[16,5,16,5,164,184,\"'('\",true,\"(\"],[16,6,16,12,170,184,\"expr\",false,\"data2$x\"],[16,6,16,10,166,168,\"SYMBOL\",true,\"data2\"],[16,6,16,10,168,170,\"expr\",false,\"data2\"],[16,11,16,11,167,170,\"'$'\",true,\"$\"],[16,12,16,12,169,170,\"SYMBOL\",true,\"x\"],[16,13,16,13,171,184,\"','\",true,\",\"],[16,15,16,21,179,184,\"expr\",false,\"data2$y\"],[16,15,16,19,175,177,\"SYMBOL\",true,\"data2\"],[16,15,16,19,177,179,\"expr\",false,\"data2\"],[16,20,16,20,176,179,\"'$'\",true,\"$\"],[16,21,16,21,178,179,\"SYMBOL\",true,\"y\"],[16,22,16,22,180,184,\"')'\",true,\")\"],[17,1,17,24,209,0,\"expr\",false,\"points(data2$x, data2$y)\"],[17,1,17,6,188,190,\"SYMBOL_FUNCTION_CALL\",true,\"points\"],[17,1,17,6,190,209,\"expr\",false,\"points\"],[17,7,17,7,189,209,\"'('\",true,\"(\"],[17,8,17,14,195,209,\"expr\",false,\"data2$x\"],[17,8,17,12,191,193,\"SYMBOL\",true,\"data2\"],[17,8,17,12,193,195,\"expr\",false,\"data2\"],[17,13,17,13,192,195,\"'$'\",true,\"$\"],[17,14,17,14,194,195,\"SYMBOL\",true,\"x\"],[17,15,17,15,196,209,\"','\",true,\",\"],[17,17,17,23,204,209,\"expr\",false,\"data2$y\"],[17,17,17,21,200,202,\"SYMBOL\",true,\"data2\"],[17,17,17,21,202,204,\"expr\",false,\"data2\"],[17,22,17,22,201,204,\"'$'\",true,\"$\"],[17,23,17,23,203,204,\"SYMBOL\",true,\"y\"],[17,24,17,24,205,209,\"')'\",true,\")\"],[19,1,19,20,235,0,\"expr\",false,\"print(mean(data2$k))\"],[19,1,19,5,215,217,\"SYMBOL_FUNCTION_CALL\",true,\"print\"],[19,1,19,5,217,235,\"expr\",false,\"print\"],[19,6,19,6,216,235,\"'('\",true,\"(\"],[19,7,19,19,230,235,\"expr\",false,\"mean(data2$k)\"],[19,7,19,10,218,220,\"SYMBOL_FUNCTION_CALL\",true,\"mean\"],[19,7,19,10,220,230,\"expr\",false,\"mean\"],[19,11,19,11,219,230,\"'('\",true,\"(\"],[19,12,19,18,225,230,\"expr\",false,\"data2$k\"],[19,12,19,16,221,223,\"SYMBOL\",true,\"data2\"],[19,12,19,16,223,225,\"expr\",false,\"data2\"],[19,17,19,17,222,225,\"'$'\",true,\"$\"],[19,18,19,18,224,225,\"SYMBOL\",true,\"k\"],[19,19,19,19,226,230,\"')'\",true,\")\"],[19,20,19,20,231,235,\"')'\",true,\")\"]","filePath":"/tmp/tmp-1135284-UgMe6qqxm4fg-.R"}],".meta":{}},"normalize":{"ast":{"type":"RProject","files":[{"root":{"type":"RExpressionList","children":[{"type":"RFunctionCall","named":true,"location":[1,1,1,7],"lexeme":"library","functionName":{"type":"RSymbol","location":[1,1,1,7],"content":"library","lexeme":"library","info":{"fullRange":[1,1,1,15],"adToks":[],"id":0,"parent":3,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-1135284-UgMe6qqxm4fg-.R"}},"arguments":[{"type":"RArgument","location":[1,9,1,14],"lexeme":"ggplot","value":{"type":"RSymbol","location":[1,9,1,14],"content":"ggplot","lexeme":"ggplot","info":{"fullRange":[1,9,1,14],"adToks":[],"id":1,"parent":2,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-1135284-UgMe6qqxm4fg-.R"}},"info":{"fullRange":[1,9,1,14],"adToks":[],"id":2,"parent":3,"nest":0,"file":"/tmp/tmp-1135284-UgMe6qqxm4fg-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[1,1,1,15],"adToks":[],"id":3,"parent":90,"nest":0,"file":"/tmp/tmp-1135284-UgMe6qqxm4fg-.R","index":0,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[2,1,2,7],"lexeme":"library","functionName":{"type":"RSymbol","location":[2,1,2,7],"content":"library","lexeme":"library","info":{"fullRange":[2,1,2,14],"adToks":[],"id":4,"parent":7,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-1135284-UgMe6qqxm4fg-.R"}},"arguments":[{"type":"RArgument","location":[2,9,2,13],"lexeme":"dplyr","value":{"type":"RSymbol","location":[2,9,2,13],"content":"dplyr","lexeme":"dplyr","info":{"fullRange":[2,9,2,13],"adToks":[],"id":5,"parent":6,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-1135284-UgMe6qqxm4fg-.R"}},"info":{"fullRange":[2,9,2,13],"adToks":[],"id":6,"parent":7,"nest":0,"file":"/tmp/tmp-1135284-UgMe6qqxm4fg-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[2,1,2,14],"adToks":[],"id":7,"parent":90,"nest":0,"file":"/tmp/tmp-1135284-UgMe6qqxm4fg-.R","index":1,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[3,1,3,7],"lexeme":"library","functionName":{"type":"RSymbol","location":[3,1,3,7],"content":"library","lexeme":"library","info":{"fullRange":[3,1,3,14],"adToks":[],"id":8,"parent":11,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-1135284-UgMe6qqxm4fg-.R"}},"arguments":[{"type":"RArgument","location":[3,9,3,13],"lexeme":"readr","value":{"type":"RSymbol","location":[3,9,3,13],"content":"readr","lexeme":"readr","info":{"fullRange":[3,9,3,13],"adToks":[],"id":9,"parent":10,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-1135284-UgMe6qqxm4fg-.R"}},"info":{"fullRange":[3,9,3,13],"adToks":[],"id":10,"parent":11,"nest":0,"file":"/tmp/tmp-1135284-UgMe6qqxm4fg-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[3,1,3,14],"adToks":[],"id":11,"parent":90,"nest":0,"file":"/tmp/tmp-1135284-UgMe6qqxm4fg-.R","index":2,"role":"el-c"}},{"type":"RBinaryOp","location":[6,6,6,7],"lhs":{"type":"RSymbol","location":[6,1,6,4],"content":"data","lexeme":"data","info":{"fullRange":[6,1,6,4],"adToks":[],"id":12,"parent":17,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-1135284-UgMe6qqxm4fg-.R"}},"rhs":{"type":"RFunctionCall","named":true,"location":[6,9,6,16],"lexeme":"read_csv","functionName":{"type":"RSymbol","location":[6,9,6,16],"content":"read_csv","lexeme":"read_csv","info":{"fullRange":[6,9,6,28],"adToks":[],"id":13,"parent":16,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-1135284-UgMe6qqxm4fg-.R"}},"arguments":[{"type":"RArgument","location":[6,18,6,27],"lexeme":"'data.csv'","value":{"type":"RString","location":[6,18,6,27],"content":{"str":"data.csv","quotes":"'"},"lexeme":"'data.csv'","info":{"fullRange":[6,18,6,27],"adToks":[],"id":14,"parent":15,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-1135284-UgMe6qqxm4fg-.R"}},"info":{"fullRange":[6,18,6,27],"adToks":[],"id":15,"parent":16,"nest":0,"file":"/tmp/tmp-1135284-UgMe6qqxm4fg-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[6,9,6,28],"adToks":[],"id":16,"parent":17,"nest":0,"file":"/tmp/tmp-1135284-UgMe6qqxm4fg-.R","index":1,"role":"bin-r"}},"operator":"<-","lexeme":"<-","info":{"fullRange":[6,1,6,28],"adToks":[{"type":"RComment","location":[5,1,5,25],"lexeme":"# read data with read_csv","info":{"fullRange":[6,1,6,28],"adToks":[]}}],"id":17,"parent":90,"nest":0,"file":"/tmp/tmp-1135284-UgMe6qqxm4fg-.R","index":3,"role":"el-c"}},{"type":"RBinaryOp","location":[7,7,7,8],"lhs":{"type":"RSymbol","location":[7,1,7,5],"content":"data2","lexeme":"data2","info":{"fullRange":[7,1,7,5],"adToks":[],"id":18,"parent":23,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-1135284-UgMe6qqxm4fg-.R"}},"rhs":{"type":"RFunctionCall","named":true,"location":[7,10,7,17],"lexeme":"read_csv","functionName":{"type":"RSymbol","location":[7,10,7,17],"content":"read_csv","lexeme":"read_csv","info":{"fullRange":[7,10,7,30],"adToks":[],"id":19,"parent":22,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-1135284-UgMe6qqxm4fg-.R"}},"arguments":[{"type":"RArgument","location":[7,19,7,29],"lexeme":"'data2.csv'","value":{"type":"RString","location":[7,19,7,29],"content":{"str":"data2.csv","quotes":"'"},"lexeme":"'data2.csv'","info":{"fullRange":[7,19,7,29],"adToks":[],"id":20,"parent":21,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-1135284-UgMe6qqxm4fg-.R"}},"info":{"fullRange":[7,19,7,29],"adToks":[],"id":21,"parent":22,"nest":0,"file":"/tmp/tmp-1135284-UgMe6qqxm4fg-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[7,10,7,30],"adToks":[],"id":22,"parent":23,"nest":0,"file":"/tmp/tmp-1135284-UgMe6qqxm4fg-.R","index":1,"role":"bin-r"}},"operator":"<-","lexeme":"<-","info":{"fullRange":[7,1,7,30],"adToks":[],"id":23,"parent":90,"nest":0,"file":"/tmp/tmp-1135284-UgMe6qqxm4fg-.R","index":4,"role":"el-c"}},{"type":"RBinaryOp","location":[9,3,9,4],"lhs":{"type":"RSymbol","location":[9,1,9,1],"content":"m","lexeme":"m","info":{"fullRange":[9,1,9,1],"adToks":[],"id":24,"parent":32,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-1135284-UgMe6qqxm4fg-.R"}},"rhs":{"type":"RFunctionCall","named":true,"location":[9,6,9,9],"lexeme":"mean","functionName":{"type":"RSymbol","location":[9,6,9,9],"content":"mean","lexeme":"mean","info":{"fullRange":[9,6,9,17],"adToks":[],"id":25,"parent":31,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-1135284-UgMe6qqxm4fg-.R"}},"arguments":[{"type":"RArgument","location":[9,11,9,16],"lexeme":"data$x","value":{"type":"RAccess","location":[9,15,9,15],"lexeme":"$","accessed":{"type":"RSymbol","location":[9,11,9,14],"content":"data","lexeme":"data","info":{"fullRange":[9,11,9,14],"adToks":[],"id":26,"parent":29,"role":"acc","index":0,"nest":0,"file":"/tmp/tmp-1135284-UgMe6qqxm4fg-.R"}},"operator":"$","access":[{"type":"RArgument","location":[9,16,9,16],"lexeme":"x","value":{"type":"RSymbol","location":[9,16,9,16],"content":"x","lexeme":"x","info":{"fullRange":[9,16,9,16],"adToks":[],"id":27,"parent":28,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-1135284-UgMe6qqxm4fg-.R"}},"info":{"fullRange":[9,16,9,16],"adToks":[],"id":28,"parent":29,"nest":0,"file":"/tmp/tmp-1135284-UgMe6qqxm4fg-.R","index":1,"role":"idx-acc"}}],"info":{"fullRange":[9,11,9,16],"adToks":[],"id":29,"parent":30,"nest":0,"file":"/tmp/tmp-1135284-UgMe6qqxm4fg-.R","index":0,"role":"arg-v"}},"info":{"fullRange":[9,11,9,16],"adToks":[],"id":30,"parent":31,"nest":0,"file":"/tmp/tmp-1135284-UgMe6qqxm4fg-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[9,6,9,17],"adToks":[],"id":31,"parent":32,"nest":0,"file":"/tmp/tmp-1135284-UgMe6qqxm4fg-.R","index":1,"role":"bin-r"}},"operator":"<-","lexeme":"<-","info":{"fullRange":[9,1,9,17],"adToks":[],"id":32,"parent":90,"nest":0,"file":"/tmp/tmp-1135284-UgMe6qqxm4fg-.R","index":5,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[10,1,10,5],"lexeme":"print","functionName":{"type":"RSymbol","location":[10,1,10,5],"content":"print","lexeme":"print","info":{"fullRange":[10,1,10,8],"adToks":[],"id":33,"parent":36,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-1135284-UgMe6qqxm4fg-.R"}},"arguments":[{"type":"RArgument","location":[10,7,10,7],"lexeme":"m","value":{"type":"RSymbol","location":[10,7,10,7],"content":"m","lexeme":"m","info":{"fullRange":[10,7,10,7],"adToks":[],"id":34,"parent":35,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-1135284-UgMe6qqxm4fg-.R"}},"info":{"fullRange":[10,7,10,7],"adToks":[],"id":35,"parent":36,"nest":0,"file":"/tmp/tmp-1135284-UgMe6qqxm4fg-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[10,1,10,8],"adToks":[],"id":36,"parent":90,"nest":0,"file":"/tmp/tmp-1135284-UgMe6qqxm4fg-.R","index":6,"role":"el-c"}},{"type":"RBinaryOp","location":[13,35,13,35],"lhs":{"type":"RFunctionCall","named":true,"infixSpecial":true,"lexeme":"data %>%\n\tggplot(aes(x = x, y = y))","location":[12,6,12,8],"functionName":{"type":"RSymbol","location":[12,6,12,8],"lexeme":"%>%","content":"%>%","info":{"id":37,"parent":52,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-1135284-UgMe6qqxm4fg-.R"}},"arguments":[{"type":"RArgument","location":[12,1,12,4],"value":{"type":"RSymbol","location":[12,1,12,4],"content":"data","lexeme":"data","info":{"fullRange":[12,1,12,4],"adToks":[],"id":38,"parent":39,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-1135284-UgMe6qqxm4fg-.R"}},"lexeme":"data","info":{"id":39,"parent":52,"nest":0,"file":"/tmp/tmp-1135284-UgMe6qqxm4fg-.R","index":1,"role":"call-arg"}},{"type":"RArgument","location":[13,9,13,14],"value":{"type":"RFunctionCall","named":true,"location":[13,9,13,14],"lexeme":"ggplot","functionName":{"type":"RSymbol","location":[13,9,13,14],"content":"ggplot","lexeme":"ggplot","info":{"fullRange":[13,9,13,33],"adToks":[],"id":40,"parent":50,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-1135284-UgMe6qqxm4fg-.R"}},"arguments":[{"type":"RArgument","location":[13,16,13,32],"lexeme":"aes(x = x, y = y)","value":{"type":"RFunctionCall","named":true,"location":[13,16,13,18],"lexeme":"aes","functionName":{"type":"RSymbol","location":[13,16,13,18],"content":"aes","lexeme":"aes","info":{"fullRange":[13,16,13,32],"adToks":[],"id":41,"parent":48,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-1135284-UgMe6qqxm4fg-.R"}},"arguments":[{"type":"RArgument","location":[13,20,13,20],"lexeme":"x","name":{"type":"RSymbol","location":[13,20,13,20],"content":"x","lexeme":"x","info":{"fullRange":[13,20,13,20],"adToks":[],"id":42,"parent":44,"role":"arg-n","index":0,"nest":0,"file":"/tmp/tmp-1135284-UgMe6qqxm4fg-.R"}},"value":{"type":"RSymbol","location":[13,24,13,24],"content":"x","lexeme":"x","info":{"fullRange":[13,24,13,24],"adToks":[],"id":43,"parent":44,"role":"arg-v","index":1,"nest":0,"file":"/tmp/tmp-1135284-UgMe6qqxm4fg-.R"}},"info":{"fullRange":[13,20,13,20],"adToks":[],"id":44,"parent":48,"nest":0,"file":"/tmp/tmp-1135284-UgMe6qqxm4fg-.R","index":1,"role":"call-arg"}},{"type":"RArgument","location":[13,27,13,27],"lexeme":"y","name":{"type":"RSymbol","location":[13,27,13,27],"content":"y","lexeme":"y","info":{"fullRange":[13,27,13,27],"adToks":[],"id":45,"parent":47,"role":"arg-n","index":0,"nest":0,"file":"/tmp/tmp-1135284-UgMe6qqxm4fg-.R"}},"value":{"type":"RSymbol","location":[13,31,13,31],"content":"y","lexeme":"y","info":{"fullRange":[13,31,13,31],"adToks":[],"id":46,"parent":47,"role":"arg-v","index":1,"nest":0,"file":"/tmp/tmp-1135284-UgMe6qqxm4fg-.R"}},"info":{"fullRange":[13,27,13,27],"adToks":[],"id":47,"parent":48,"nest":0,"file":"/tmp/tmp-1135284-UgMe6qqxm4fg-.R","index":2,"role":"call-arg"}}],"info":{"fullRange":[13,16,13,32],"adToks":[],"id":48,"parent":49,"nest":0,"file":"/tmp/tmp-1135284-UgMe6qqxm4fg-.R","index":0,"role":"arg-v"}},"info":{"fullRange":[13,16,13,32],"adToks":[],"id":49,"parent":50,"nest":0,"file":"/tmp/tmp-1135284-UgMe6qqxm4fg-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[13,9,13,33],"adToks":[],"id":50,"parent":51,"nest":0,"file":"/tmp/tmp-1135284-UgMe6qqxm4fg-.R","index":0,"role":"arg-v"}},"lexeme":"ggplot","info":{"id":51,"parent":52,"nest":0,"file":"/tmp/tmp-1135284-UgMe6qqxm4fg-.R","index":2,"role":"call-arg"}}],"info":{"adToks":[],"id":52,"parent":55,"nest":0,"file":"/tmp/tmp-1135284-UgMe6qqxm4fg-.R","role":"bin-l"}},"rhs":{"type":"RFunctionCall","named":true,"location":[14,9,14,18],"lexeme":"geom_point","functionName":{"type":"RSymbol","location":[14,9,14,18],"content":"geom_point","lexeme":"geom_point","info":{"fullRange":[14,9,14,20],"adToks":[],"id":53,"parent":54,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-1135284-UgMe6qqxm4fg-.R"}},"arguments":[],"info":{"fullRange":[14,9,14,20],"adToks":[],"id":54,"parent":55,"nest":0,"file":"/tmp/tmp-1135284-UgMe6qqxm4fg-.R","index":1,"role":"bin-r"}},"operator":"+","lexeme":"+","info":{"fullRange":[12,1,14,20],"adToks":[],"id":55,"parent":90,"nest":0,"file":"/tmp/tmp-1135284-UgMe6qqxm4fg-.R","index":7,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[16,1,16,4],"lexeme":"plot","functionName":{"type":"RSymbol","location":[16,1,16,4],"content":"plot","lexeme":"plot","info":{"fullRange":[16,1,16,22],"adToks":[],"id":56,"parent":67,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-1135284-UgMe6qqxm4fg-.R"}},"arguments":[{"type":"RArgument","location":[16,6,16,12],"lexeme":"data2$x","value":{"type":"RAccess","location":[16,11,16,11],"lexeme":"$","accessed":{"t
... [1030230 more characters cut, run the example to see the whole response]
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
                    - **includeCallees** [optional] _If set (and slicing backward), continue the slice past a function-definition boundary, also including the definition's binding and call sites._ (boolean)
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
