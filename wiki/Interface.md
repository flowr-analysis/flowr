_<span title="an overview of flowR's interface">Generated</span> from '[wiki-interface.ts](https://github.com/flowr-analysis/flowr/tree/main/src/documentation/wiki-interface.ts "src/documentation/wiki-interface.ts")' on 2026-12-24, 12:03:14 UTC (v2.17.23, R v4.6.2), do not edit directly._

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
Query: absint (8 ms)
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
{"type":"response-file-analysis","format":"json","id":"1","results":{"parse":{"files":[{"parsed":"[1,1,1,6,7,0,\"expr\",false,\"x <- 1\"],[1,1,1,1,1,3,\"SYMBOL\",true,\"x\"],[1,1,1,1,3,7,\"expr\",false,\"x\"],[1,3,1,4,2,7,\"LEFT_ASSIGN\",true,\"<-\"],[1,6,1,6,4,5,\"NUM_CONST\",true,\"1\"],[1,6,1,6,5,7,\"expr\",false,\"1\"],[2,1,2,5,16,0,\"expr\",false,\"x + 1\"],[2,1,2,1,10,12,\"SYMBOL\",true,\"x\"],[2,1,2,1,12,16,\"expr\",false,\"x\"],[2,3,2,3,11,16,\"'+'\",true,\"+\"],[2,5,2,5,13,14,\"NUM_CONST\",true,\"1\"],[2,5,2,5,14,16,\"expr\",false,\"1\"]","filePath":"/tmp/tmp-582025-OBl87CX6eEQS-.R"}],".meta":{}},"normalize":{"ast":{"type":"RProject","files":[{"root":{"type":"RExpressionList","children":[{"type":"RBinaryOp","location":[1,3,1,4],"lhs":{"type":"RSymbol","location":[1,1,1,1],"content":"x","lexeme":"x","info":{"fullRange":[1,1,1,1],"adToks":[],"id":0,"parent":2,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-582025-OBl87CX6eEQS-.R"}},"rhs":{"location":[1,6,1,6],"lexeme":"1","info":{"fullRange":[1,6,1,6],"adToks":[],"id":1,"parent":2,"role":"bin-r","index":1,"nest":0,"file":"/tmp/tmp-582025-OBl87CX6eEQS-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,1,1,6],"adToks":[],"id":2,"parent":6,"nest":0,"file":"/tmp/tmp-582025-OBl87CX6eEQS-.R","index":0,"role":"el-c"}},{"type":"RBinaryOp","location":[2,3,2,3],"lhs":{"type":"RSymbol","location":[2,1,2,1],"content":"x","lexeme":"x","info":{"fullRange":[2,1,2,1],"adToks":[],"id":3,"parent":5,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-582025-OBl87CX6eEQS-.R"}},"rhs":{"location":[2,5,2,5],"lexeme":"1","info":{"fullRange":[2,5,2,5],"adToks":[],"id":4,"parent":5,"role":"bin-r","index":1,"nest":0,"file":"/tmp/tmp-582025-OBl87CX6eEQS-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"operator":"+","lexeme":"+","info":{"fullRange":[2,1,2,5],"adToks":[],"id":5,"parent":6,"nest":0,"file":"/tmp/tmp-582025-OBl87CX6eEQS-.R","index":1,"role":"el-c"}}],"info":{"adToks":[],"id":6,"nest":0,"file":"/tmp/tmp-582025-OBl87CX6eEQS-.R","role":"root","index":0}},"filePath":"/tmp/tmp-582025-OBl87CX6eEQS-.R"}],"info":{"id":7}},".meta":{}},"dataflow":{"unknownReferences":[],"in":[{"nodeId":2,"name":"<-","type":2},{"nodeId":5,"name":"+","type":2}],"out":[{"nodeId":0,"name":"x","type":4,"definedAt":2,"value":[1]}],"environment":{"level":0,"current":{"id":1613,"parent":"<BuiltInEnvironment>","memory":[["x",[{"nodeId":0,"name":"x","type":4,"definedAt":2,"value":[1]}]],["#sink:output",[{"nodeId":5,"name":"#sink:output","type":4,"definedAt":5,"cds":[]}]]],"globalEnv":true}},"graph":{"rootVertices":[1,0,2,3,4,5],"vertexInformation":[[1,{"tag":"value","id":1}],[0,{"tag":"vdef","id":0,"source":[1]}],[2,{"tag":"fcall","id":2,"name":"<-","onlyBuiltin":true,"args":[{"nodeId":0,"type":32},{"nodeId":1,"type":32}],"origin":["builtin:assign"]}],[3,{"tag":"use","id":3}],[4,{"tag":"value","id":4}],[5,{"tag":"fcall","id":5,"name":"+","onlyBuiltin":true,"args":[{"nodeId":3,"type":32},{"nodeId":4,"type":32}],"origin":["builtin:d"]}]],"edgeInformation":[[2,[[1,{"types":65}],[0,{"types":72}],["built-in:<-",{"types":5}],[3,{"types":4096}]]],[1,[[0,{"types":4096}]]],[0,[[2,{"types":4098}],[1,{"types":2}]]],[5,[[3,{"types":65}],[4,{"types":65}],["built-in:+",{"types":5}]]],[3,[[0,{"types":1}],[4,{"types":4096}]]],[4,[[5,{"types":4096}]]]],"_unknownSideEffects":[],"_ambientAccess":[[5,{"reads":["#options","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}]]},"entryPoint":2,"cfgEntry":1,"exitPoints":[{"type":0,"nodeId":5}],"hooks":[],".meta":{}}}}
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
{"id":"1","type":"error","fatal":false,"reason":"Error while analyzing file sample.R: GuardError: unable to parse R code (see the log for more information) for request {\"request\":\"text\",\"content\":\"x <-\"}}\n Report a Bug: https://github.com/flowr-analysis/flowr/issues/new?body=%3C!%2D%2D%20Please%20describe%20your%20issue%20in%20more%20detail%20below!%20%2D%2D%3E%0A%0A%0A%3C!%2D%2D%20Automatically%20generated%20issue%20metadata%2C%20please%20do%20not%20edit%20or%20delete%20content%20below%20this%20line%20%2D%2D%3E%0A%2D%2D%2D%0A%0AflowR%20version%3A%202.17.23%0Anode%20version%3A%20v26.13.1%0Anode%20arch%3A%20x64%0Anode%20platform%3A%20linux%0Amessage%3A%20%60unable%20to%20parse%20R%20code%20%28see%20the%20log%20for%20more%20information%29%20for%20request%20%7B%22request%22%3A%22text%22%2C%22content%22%3A%22x%20%3C%2D%22%7D%7D%60%0Astack%20trace%3A%0A%60%60%60%0A%20%20%20%20at%20guard%20%28%3C%3E%2Fsrc%2Futil%2Fassert.ts%3A127%3A9%29%0A%20%20%20%20at%20guardRetrievedOutput%20%28%3C%3E%2Fsrc%2Fr%2Dbridge%2Fretriever.ts%3A137%3A7%29%0A%20%20%20%20at%20%3C%3E%2Fsrc%2Fr%2Dbridge%2Fretriever.ts%3A106%3A4%0A%20%20%20%20at%20processTicksAndRejections%20%28node%3Ainternal%2Fprocess%2Ftask_queues%3A104%3A5%29%0A%20%20%20%20at%20async%20Object.parseRequests%20%5Bas%20processor%5D%20%28%3C%3E%2Fsrc%2Fr%2Dbridge%2Fparser.ts%3A112%3A19%29%0A%20%20%20%20at%20async%20PipelineExecutor.nextStep%20%28%3C%3E%2Fsrc%2Fcore%2Fpipeline%2Dexecutor.ts%3A189%3A25%29%0A%20%20%20%20at%20async%20FlowrAnalyzerCache.stepTapeUntil%20%28%3C%3E%2Fsrc%2Fproject%2Fcache%2Fflowr%2Danalyzer%2Dcache.ts%3A133%3A4%29%0A%60%60%60%0A%0A%2D%2D%2D%0A%09"}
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
{"type":"response-file-analysis","format":"json","id":"1","cfg":{"graph":{"roots":[0,1,2,6,5,7,8,12,11,13,14,15,16,17,18,19,23,25,27,29,30,31],"vtxInfos":[[0,[2,0]],[1,[2,1]],[2,[2,2]],[6,[2,6]],[5,[2,5]],[7,[1,7]],[8,[2,8]],[12,[2,12]],[11,[2,11]],[13,[1,13]],[14,[2,14]],[15,[1,15]],[16,[2,16]],[17,[2,17]],[18,[2,18]],[19,[2,19]],[23,[2,23]],[25,[1,25]],[27,[2,27]],[29,[1,29]],[30,[2,30]],[31,[1,31]]],"bbChildren":[],"edgeInfos":[[2,[[6,{"id":15,"when":true}],[12,{"id":15,"when":false}]]],[0,[[1,0]]],[1,[[2,0]]],[7,[[8,0]]],[6,[[5,0]]],[5,[[7,0]]],[8,[[15,0]]],[15,[[17,0]]],[13,[[14,0]]],[12,[[11,0]]],[11,[[13,0]]],[14,[[15,0]]],[19,[[16,0]]],[18,[[19,0]]],[17,[[18,0]]],[25,[[27,0]]],[23,[[25,0]]],[29,[[30,0]]],[27,[[29,0]]],[30,[[16,0]]],[16,[[31,{"id":31,"when":false}],[23,{"id":31,"when":true}]]]],"mayHaveBasicBlocks":false},"entryPoints":[0],"exitPoints":[31],"returns":[],"breaks":[],"nexts":[]},"results":{"parse":{"files":[{"parsed":"[1,1,1,42,38,0,\"expr\",false,\"if(unknown > 0) { x <- 2 } else { x <- 5 }\"],[1,1,1,2,1,38,\"IF\",true,\"if\"],[1,3,1,3,2,38,\"'('\",true,\"(\"],[1,4,1,14,9,38,\"expr\",false,\"unknown > 0\"],[1,4,1,10,3,5,\"SYMBOL\",true,\"unknown\"],[1,4,1,10,5,9,\"expr\",false,\"unknown\"],[1,12,1,12,4,9,\"GT\",true,\">\"],[1,14,1,14,6,7,\"NUM_CONST\",true,\"0\"],[1,14,1,14,7,9,\"expr\",false,\"0\"],[1,15,1,15,8,38,\"')'\",true,\")\"],[1,17,1,26,22,38,\"expr\",false,\"{ x <- 2 }\"],[1,17,1,17,12,22,\"'{'\",true,\"{\"],[1,19,1,24,19,22,\"expr\",false,\"x <- 2\"],[1,19,1,19,13,15,\"SYMBOL\",true,\"x\"],[1,19,1,19,15,19,\"expr\",false,\"x\"],[1,21,1,22,14,19,\"LEFT_ASSIGN\",true,\"<-\"],[1,24,1,24,16,17,\"NUM_CONST\",true,\"2\"],[1,24,1,24,17,19,\"expr\",false,\"2\"],[1,26,1,26,18,22,\"'}'\",true,\"}\"],[1,28,1,31,23,38,\"ELSE\",true,\"else\"],[1,33,1,42,35,38,\"expr\",false,\"{ x <- 5 }\"],[1,33,1,33,25,35,\"'{'\",true,\"{\"],[1,35,1,40,32,35,\"expr\",false,\"x <- 5\"],[1,35,1,35,26,28,\"SYMBOL\",true,\"x\"],[1,35,1,35,28,32,\"expr\",false,\"x\"],[1,37,1,38,27,32,\"LEFT_ASSIGN\",true,\"<-\"],[1,40,1,40,29,30,\"NUM_CONST\",true,\"5\"],[1,40,1,40,30,32,\"expr\",false,\"5\"],[1,42,1,42,31,35,\"'}'\",true,\"}\"],[2,1,2,36,84,0,\"expr\",false,\"for(i in 1:x) { print(x); print(i) }\"],[2,1,2,3,41,84,\"FOR\",true,\"for\"],[2,4,2,13,53,84,\"forcond\",false,\"(i in 1:x)\"],[2,4,2,4,42,53,\"'('\",true,\"(\"],[2,5,2,5,43,53,\"SYMBOL\",true,\"i\"],[2,7,2,8,44,53,\"IN\",true,\"in\"],[2,10,2,12,51,53,\"expr\",false,\"1:x\"],[2,10,2,10,45,46,\"NUM_CONST\",true,\"1\"],[2,10,2,10,46,51,\"expr\",false,\"1\"],[2,11,2,11,47,51,\"':'\",true,\":\"],[2,12,2,12,48,50,\"SYMBOL\",true,\"x\"],[2,12,2,12,50,51,\"expr\",false,\"x\"],[2,13,2,13,49,53,\"')'\",true,\")\"],[2,15,2,36,81,84,\"expr\",false,\"{ print(x); print(i) }\"],[2,15,2,15,54,81,\"'{'\",true,\"{\"],[2,17,2,24,64,81,\"expr\",false,\"print(x)\"],[2,17,2,21,55,57,\"SYMBOL_FUNCTION_CALL\",true,\"print\"],[2,17,2,21,57,64,\"expr\",false,\"print\"],[2,22,2,22,56,64,\"'('\",true,\"(\"],[2,23,2,23,58,60,\"SYMBOL\",true,\"x\"],[2,23,2,23,60,64,\"expr\",false,\"x\"],[2,24,2,24,59,64,\"')'\",true,\")\"],[2,25,2,25,65,81,\"';'\",true,\";\"],[2,27,2,34,77,81,\"expr\",false,\"print(i)\"],[2,27,2,31,68,70,\"SYMBOL_FUNCTION_CALL\",true,\"print\"],[2,27,2,31,70,77,\"expr\",false,\"print\"],[2,32,2,32,69,77,\"'('\",true,\"(\"],[2,33,2,33,71,73,\"SYMBOL\",true,\"i\"],[2,33,2,33,73,77,\"expr\",false,\"i\"],[2,34,2,34,72,77,\"')'\",true,\")\"],[2,36,2,36,78,81,\"'}'\",true,\"}\"]","filePath":"/tmp/tmp-582025-pXUYyuSxshKz-.R"}],".meta":{}},"normalize":{"ast":{"type":"RProject","files":[{"root":{"type":"RExpressionList","children":[{"type":"RIfThenElse","condition":{"type":"RBinaryOp","location":[1,12,1,12],"lhs":{"type":"RSymbol","location":[1,4,1,10],"content":"unknown","lexeme":"unknown","info":{"fullRange":[1,4,1,10],"adToks":[],"id":0,"parent":2,"role":"bin-l","index":0,"nest":1,"file":"/tmp/tmp-582025-pXUYyuSxshKz-.R"}},"rhs":{"location":[1,14,1,14],"lexeme":"0","info":{"fullRange":[1,14,1,14],"adToks":[],"id":1,"parent":2,"role":"bin-r","index":1,"nest":1,"file":"/tmp/tmp-582025-pXUYyuSxshKz-.R"},"type":"RNumber","content":{"num":0,"complexNumber":false,"markedAsInt":false}},"operator":">","lexeme":">","info":{"fullRange":[1,4,1,14],"adToks":[],"id":2,"parent":15,"nest":1,"file":"/tmp/tmp-582025-pXUYyuSxshKz-.R","role":"if-c"}},"then":{"type":"RExpressionList","children":[{"type":"RBinaryOp","location":[1,21,1,22],"lhs":{"type":"RSymbol","location":[1,19,1,19],"content":"x","lexeme":"x","info":{"fullRange":[1,19,1,19],"adToks":[],"id":5,"parent":7,"role":"bin-l","index":0,"nest":1,"file":"/tmp/tmp-582025-pXUYyuSxshKz-.R"}},"rhs":{"location":[1,24,1,24],"lexeme":"2","info":{"fullRange":[1,24,1,24],"adToks":[],"id":6,"parent":7,"role":"bin-r","index":1,"nest":1,"file":"/tmp/tmp-582025-pXUYyuSxshKz-.R"},"type":"RNumber","content":{"num":2,"complexNumber":false,"markedAsInt":false}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,19,1,24],"adToks":[],"id":7,"parent":8,"nest":1,"file":"/tmp/tmp-582025-pXUYyuSxshKz-.R","index":0,"role":"el-c"}}],"grouping":[{"type":"RSymbol","location":[1,17,1,17],"content":"{","lexeme":"{","info":{"fullRange":[1,17,1,26],"adToks":[],"id":3,"parent":8,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-582025-pXUYyuSxshKz-.R"}},{"type":"RSymbol","location":[1,26,1,26],"content":"}","lexeme":"}","info":{"fullRange":[1,17,1,26],"adToks":[],"id":4,"parent":8,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-582025-pXUYyuSxshKz-.R"}}],"info":{"adToks":[],"id":8,"parent":15,"nest":1,"file":"/tmp/tmp-582025-pXUYyuSxshKz-.R","index":1,"role":"if-then"}},"location":[1,1,1,2],"lexeme":"if","info":{"fullRange":[1,1,1,42],"adToks":[],"id":15,"parent":32,"nest":1,"file":"/tmp/tmp-582025-pXUYyuSxshKz-.R","index":0,"role":"el-c"},"otherwise":{"type":"RExpressionList","children":[{"type":"RBinaryOp","location":[1,37,1,38],"lhs":{"type":"RSymbol","location":[1,35,1,35],"content":"x","lexeme":"x","info":{"fullRange":[1,35,1,35],"adToks":[],"id":11,"parent":13,"role":"bin-l","index":0,"nest":1,"file":"/tmp/tmp-582025-pXUYyuSxshKz-.R"}},"rhs":{"location":[1,40,1,40],"lexeme":"5","info":{"fullRange":[1,40,1,40],"adToks":[],"id":12,"parent":13,"role":"bin-r","index":1,"nest":1,"file":"/tmp/tmp-582025-pXUYyuSxshKz-.R"},"type":"RNumber","content":{"num":5,"complexNumber":false,"markedAsInt":false}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,35,1,40],"adToks":[],"id":13,"parent":14,"nest":1,"file":"/tmp/tmp-582025-pXUYyuSxshKz-.R","index":0,"role":"el-c"}}],"grouping":[{"type":"RSymbol","location":[1,33,1,33],"content":"{","lexeme":"{","info":{"fullRange":[1,33,1,42],"adToks":[],"id":9,"parent":14,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-582025-pXUYyuSxshKz-.R"}},{"type":"RSymbol","location":[1,42,1,42],"content":"}","lexeme":"}","info":{"fullRange":[1,33,1,42],"adToks":[],"id":10,"parent":14,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-582025-pXUYyuSxshKz-.R"}}],"info":{"adToks":[],"id":14,"parent":15,"nest":1,"file":"/tmp/tmp-582025-pXUYyuSxshKz-.R","index":2,"role":"if-other"}}},{"type":"RForLoop","variable":{"type":"RSymbol","location":[2,5,2,5],"content":"i","lexeme":"i","info":{"adToks":[],"id":16,"parent":31,"role":"for-var","index":0,"nest":1,"file":"/tmp/tmp-582025-pXUYyuSxshKz-.R"}},"vector":{"type":"RBinaryOp","location":[2,11,2,11],"lhs":{"location":[2,10,2,10],"lexeme":"1","info":{"fullRange":[2,10,2,10],"adToks":[],"id":17,"parent":19,"role":"bin-l","index":0,"nest":1,"file":"/tmp/tmp-582025-pXUYyuSxshKz-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"rhs":{"type":"RSymbol","location":[2,12,2,12],"content":"x","lexeme":"x","info":{"fullRange":[2,12,2,12],"adToks":[],"id":18,"parent":19,"role":"bin-r","index":1,"nest":1,"file":"/tmp/tmp-582025-pXUYyuSxshKz-.R"}},"operator":":","lexeme":":","info":{"fullRange":[2,10,2,12],"adToks":[],"id":19,"parent":31,"nest":1,"file":"/tmp/tmp-582025-pXUYyuSxshKz-.R","index":1,"role":"for-vec"}},"body":{"type":"RExpressionList","children":[{"type":"RFunctionCall","named":true,"location":[2,17,2,21],"lexeme":"print","functionName":{"type":"RSymbol","location":[2,17,2,21],"content":"print","lexeme":"print","info":{"fullRange":[2,17,2,24],"adToks":[],"id":22,"parent":25,"role":"call-name","index":0,"nest":1,"file":"/tmp/tmp-582025-pXUYyuSxshKz-.R"}},"arguments":[{"type":"RArgument","location":[2,23,2,23],"lexeme":"x","value":{"type":"RSymbol","location":[2,23,2,23],"content":"x","lexeme":"x","info":{"fullRange":[2,23,2,23],"adToks":[],"id":23,"parent":24,"role":"arg-v","index":0,"nest":1,"file":"/tmp/tmp-582025-pXUYyuSxshKz-.R"}},"info":{"fullRange":[2,23,2,23],"adToks":[],"id":24,"parent":25,"nest":1,"file":"/tmp/tmp-582025-pXUYyuSxshKz-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[2,17,2,24],"adToks":[],"id":25,"parent":30,"nest":1,"file":"/tmp/tmp-582025-pXUYyuSxshKz-.R","index":0,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[2,27,2,31],"lexeme":"print","functionName":{"type":"RSymbol","location":[2,27,2,31],"content":"print","lexeme":"print","info":{"fullRange":[2,27,2,34],"adToks":[],"id":26,"parent":29,"role":"call-name","index":0,"nest":1,"file":"/tmp/tmp-582025-pXUYyuSxshKz-.R"}},"arguments":[{"type":"RArgument","location":[2,33,2,33],"lexeme":"i","value":{"type":"RSymbol","location":[2,33,2,33],"content":"i","lexeme":"i","info":{"fullRange":[2,33,2,33],"adToks":[],"id":27,"parent":28,"role":"arg-v","index":0,"nest":1,"file":"/tmp/tmp-582025-pXUYyuSxshKz-.R"}},"info":{"fullRange":[2,33,2,33],"adToks":[],"id":28,"parent":29,"nest":1,"file":"/tmp/tmp-582025-pXUYyuSxshKz-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[2,27,2,34],"adToks":[],"id":29,"parent":30,"nest":1,"file":"/tmp/tmp-582025-pXUYyuSxshKz-.R","index":1,"role":"el-c"}}],"grouping":[{"type":"RSymbol","location":[2,15,2,15],"content":"{","lexeme":"{","info":{"fullRange":[2,15,2,36],"adToks":[],"id":20,"parent":30,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-582025-pXUYyuSxshKz-.R"}},{"type":"RSymbol","location":[2,36,2,36],"content":"}","lexeme":"}","info":{"fullRange":[2,15,2,36],"adToks":[],"id":21,"parent":30,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-582025-pXUYyuSxshKz-.R"}}],"info":{"adToks":[],"id":30,"parent":31,"nest":1,"file":"/tmp/tmp-582025-pXUYyuSxshKz-.R","index":2,"role":"for-b"}},"lexeme":"for","info":{"fullRange":[2,1,2,36],"adToks":[],"id":31,"parent":32,"nest":1,"file":"/tmp/tmp-582025-pXUYyuSxshKz-.R","index":1,"role":"el-c"},"location":[2,1,2,3]}],"info":{"adToks":[],"id":32,"nest":0,"file":"/tmp/tmp-582025-pXUYyuSxshKz-.R","role":"root","index":0}},"filePath":"/tmp/tmp-582025-pXUYyuSxshKz-.R"}],"info":{"id":33}},".meta":{}},"dataflow":{"unknownReferences":[],"in":[{"nodeId":15,"name":"if","type":2},{"nodeId":0,"name":"unknown","type":1024},{"nodeId":2,"name":">","type":2},{"nodeId":7,"name":"<-","cds":[{"id":15,"when":true}],"type":2},{"nodeId":13,"name":"<-","cds":[{"id":15,"when":false}],"type":2},{"nodeId":8,"name":"{","cds":[{"id":15,"when":true}],"type":2},{"nodeId":14,"name":"{","cds":[{"id":15,"when":false}],"type":2},{"nodeId":31,"name":"for","type":2},{"nodeId":19,"name":":","type":2},{"nodeId":25,"name":"print","type":2},{"nodeId":29,"name":"print","type":2}],"out":[{"nodeId":5,"name":"x","type":4,"definedAt":7,"cds":[{"id":15,"when":true}],"value":[6]},{"nodeId":11,"name":"x","type":4,"definedAt":13,"cds":[{"id":15,"when":false}],"value":[12]},{"nodeId":16,"name":"i","type":1}],"environment":{"level":0,"current":{"id":1643,"parent":"<BuiltInEnvironment>","memory":[["x",[{"nodeId":5,"name":"x","type":4,"definedAt":7,"cds":[{"id":15,"when":true}],"value":[6]},{"nodeId":11,"name":"x","type":4,"definedAt":13,"cds":[{"id":15,"when":false}],"value":[12]}]],["#sink:output",[{"nodeId":15,"name":"#sink:output","type":4,"definedAt":15,"cds":[]},{"nodeId":25,"name":"#sink:output","type":4,"definedAt":25,"cds":[]},{"nodeId":29,"name":"#sink:output","type":4,"definedAt":29,"cds":[]}]],["i",[{"nodeId":16,"name":"i","type":1,"definedAt":31,"value":[19],"iterated":true}]]],"globalEnv":true}},"graph":{"rootVertices":[0,1,2,6,5,7,8,12,11,13,14,15,16,17,18,19,23,25,27,29,30,31],"vertexInformation":[[0,{"tag":"use","id":0}],[1,{"tag":"value","id":1}],[2,{"tag":"fcall","id":2,"name":">","onlyBuiltin":true,"args":[{"nodeId":0,"type":32},{"nodeId":1,"type":32}],"origin":["builtin:d"]}],[6,{"tag":"value","id":6}],[5,{"tag":"vdef","id":5,"cds":[{"id":15,"when":true}],"source":[6]}],[7,{"tag":"fcall","id":7,"name":"<-","onlyBuiltin":true,"cds":[{"id":15,"when":true}],"args":[{"nodeId":5,"type":32},{"nodeId":6,"type":32}],"origin":["builtin:assign"]}],[8,{"tag":"fcall","id":8,"name":"{","onlyBuiltin":true,"cds":[{"id":15,"when":true}],"args":[{"nodeId":7,"type":32}],"origin":["builtin:el"]}],[12,{"tag":"value","id":12}],[11,{"tag":"vdef","id":11,"cds":[{"id":15,"when":false}],"source":[12]}],[13,{"tag":"fcall","id":13,"name":"<-","onlyBuiltin":true,"cds":[{"id":15,"when":false}],"args":[{"nodeId":11,"type":32},{"nodeId":12,"type":32}],"origin":["builtin:assign"]}],[14,{"tag":"fcall","id":14,"name":"{","onlyBuiltin":true,"cds":[{"id":15,"when":false}],"args":[{"nodeId":13,"type":32}],"origin":["builtin:el"]}],[15,{"tag":"fcall","id":15,"name":"if","onlyBuiltin":true,"args":[{"nodeId":2,"type":32},{"nodeId":8,"type":32},{"nodeId":14,"type":32}],"origin":["builtin:ite"]}],[16,{"tag":"vdef","id":16,"source":[19]}],[17,{"tag":"value","id":17}],[18,{"tag":"use","id":18}],[19,{"tag":"fcall","id":19,"name":":","onlyBuiltin":true,"args":[{"nodeId":17,"type":32},{"nodeId":18,"type":32}],"origin":["builtin:d"]}],[23,{"tag":"use","id":23,"cds":[{"id":31,"when":true}]}],[25,{"tag":"fcall","id":25,"name":"print","onlyBuiltin":true,"cds":[{"id":31,"when":true}],"args":[{"nodeId":23,"type":32}],"origin":["builtin:d"]}],[27,{"tag":"use","id":27,"cds":[{"id":31,"when":true}]}],[29,{"tag":"fcall","id":29,"name":"print","onlyBuiltin":true,"cds":[{"id":31,"when":true}],"args":[{"nodeId":27,"type":32}],"origin":["builtin:d"]}],[30,{"tag":"fcall","id":30,"name":"{","onlyBuiltin":true,"cds":[{"id":31,"when":true}],"args":[{"nodeId":25,"type":32},{"nodeId":29,"type":32}],"origin":["builtin:el"]}],[31,{"tag":"fcall","id":31,"name":"for","onlyBuiltin":true,"args":[{"nodeId":16,"type":32},{"nodeId":19,"type":32},{"nodeId":30,"type":32}],"origin":["builtin:fl"]}]],"edgeInformation":[[2,[[0,{"types":65}],[1,{"types":65}],[6,{"types":8192,"cd":{"id":15,"when":true}}],[12,{"types":8192,"cd":{"id":15,"when":false}}],["built-in:>",{"types":5}]]],[0,[[1,{"types":4096}]]],[1,[[2,{"types":4096}]]],[7,[[6,{"types":65}],[5,{"types":72}],["built-in:<-",{"types":5}],[8,{"types":4096}]]],[6,[[5,{"types":4096}]]],[5,[[7,{"types":4098}],[6,{"types":2}]]],[8,[[7,{"types":72}],["built-in:{",{"types":5}],[15,{"types":4096}]]],[15,[[8,{"types":72}],[14,{"types":72}],[2,{"types":65}],["built-in:if",{"types":5}],[17,{"types":4096}]]],[13,[[12,{"types":65}],[11,{"types":72}],["built-in:<-",{"types":5}],[14,{"types":4096}]]],[12,[[11,{"types":4096}]]],[11,[[13,{"types":4098}],[12,{"types":2}]]],[14,[[13,{"types":72}],["built-in:{",{"types":5}],[15,{"types":4096}]]],[19,[[17,{"types":65}],[18,{"types":65}],[16,{"types":4096}],["built-in::",{"types":5}]]],[18,[[5,{"types":1}],[11,{"types":1}],[19,{"types":4096}]]],[17,[[18,{"types":4096}]]],[25,[[23,{"types":73}],["built-in:print",{"types":5}],[27,{"types":4096}]]],[23,[[5,{"types":1}],[11,{"types":1}],[25,{"types":4096}]]],[29,[[27,{"types":73}],["built-in:print",{"types":5}],[30,{"types":4096}]]],[27,[[16,{"types":1}],[29,{"types":4096}]]],[30,[[25,{"types":64}],[29,{"types":72}],["built-in:{",{"types":5}],[16,{"types":4096}]]],[16,[[19,{"types":2}],[31,{"types":8194,"cd":{"id":31,"when":false}}],[23,{"types":8192,"cd":{"id":31,"when":true}}]]],[31,[[16,{"types":64}],[19,{"types":65}],[30,{"types":320}],["built-in:for",{"types":5}]]]],"_unknownSideEffects":[],"_ambientAccess":[[15,{"reads":["#options","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}],[25,{"reads":["#option:digits","#option:width","#option:max.print","#option:digits.secs","#option:useFancyQuotes","#option:scipen","#option:OutDec","#option:*","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}],[29,{"reads":["#options","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}]]},"entryPoint":15,"cfgEntry":0,"exitPoints":[{"type":0,"nodeId":31}],"hooks":[],".meta":{}}}}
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
{"type":"response-file-analysis","format":"compact","id":"1","cfg":"ᯡ࡙䂼ࢀܠ墠⹰ₛ⨢灓䤦栱䀭&℡ᤨ೨‶™堥樲Wؠ㰤䠧〬檧ᅎŢ尵礻ᬅᜲ╌⋈夥峴獊嗳䧊彬⢳ʰfጡ䊐Ōlဢ䲙獑җ㘱瞠傱▊祵ᄨ咸䕍ᖳ䮦嗵㢔ᤉ㛎άᜀג䀢㰠ተ噧0䨫րٔᓺ僪ö⅞ᐭ䬱怫熆㢀⃒*呋བ༲⻱拐挗笧䉬ᙇؠᗢϧ玑ᥙℋ⹌ṧܴ眱䋴  ","results":"ᯡࠣ䄬Ԁ朥ᢠ⹰ڀ■㚑䤦檲ⲐŒ≎ĸó⻀ᬵǸ吠拀ຨ㠠禥Ꮚᐰᨀ㢦瀠‣怫₱⧠ᝪ劭᫺⨡䲂ƴŔƄ¤ȄȠ峀˙憮牲凃㮓✾㸢䉧溔㤦⫋㗈L⨠ጳ౬怪ဣࠠ吡稠䄽ຠበเβ嫹籡㉮唦㴵᱀૦ᗨˈ඲â፼仂⃎晀吮㥳䰚呕睎⽟аⱊᔁ甥⏈兕ਦᬧ䲛敔Ⲱͳ敫玱畖Դ㎿Ⲏ㔊瀍吮❔ٕ垤柺㹃㻲䒦椾†犍倅㦩嬻䛈声←厯⩔ⵖ䏁᭸崹䰸㥍憅䱩玭፿ᯄ偬ₔଠH₶\"晠ȉᘠ᛬φᥒᕠĀ䑸ࢵ⍄〠⼪ᢩ古䚎སば1ಠπ´†៹℠昔尲悡Ⴠ▭߅倠ᶠຄ䉑૥⪢:ᐾ丱傜䈹Ġ⁐▻⤢Ⱐ➸ഉą剴ඈÌ瀠ᣣ泔䧸Ḵدⴾ䯇氕䢒汬㛠悈㗀歑儎兜᳆ヤᐮU捾濟段ದ琻楑䁤䘺漬⥙斑ة品ૃӄ烩䶍᧳㸔䀨消慻眇㮻恼ᨪ帽杌૲㹅㚘㡚噦炩䍪ඌ穰ᬦƣ䩀掓嫁㡵ࡑࢶ娠殁眢嗁⑤ථ͡᮲ʨ⁐㋠摄瑔㉌瓕ۑȀ䠿灕堲㐜㇍ႄ䲦඄Ჷህ糀嘵⋘劵㊢坕ᚴȽẻㄍ㫂爌ᕝ=㯞瑠‥ɜک獜឵燜䚽璃絃皜澧猜㿕ࠝ斡剭䂈နၡ冰假ண߂ʲ䢁㘝准ࠕ䳆অ泇ᜅ㲠刴⊸債勜創ᚪ㗍㤭䊼灊䳔毌䰢⺡冒䠴䭽ಶ܁事䵳ࡋ某⁝务⾩ըう▲䡄⽂⁕吔倥ᗔ摌䇽尾研祬ଃ➫坝៕痜䯚䘳ᚳ熝澾²䂅呁幣˕䡢௲恻౓ږ൒硥䱃噩௒▚䨊⁬研瀦Ʊ憲僔㫈玂疣㊠䶫㓔㑢眍㠷摙ᨠ狂⏊・掴熼珍ଌ砡枹⯚眓宾榃绁煋岙⸂啠䲛㜪矋≳⨌ⶂ۱劗䧉㍿⤠䩴୳炎䬊㪊࿳梃ᐺ⚎དྷѵ乃㙹ࣔₙ洡筽ౚჂ暂֋ྃ᲏浡羟௝㓰愳඘䦢㿘↧䦂Φઘಣ湨֣⣶伊棺ညᢎ᧢暞೒䑭䵃皕㓚ǈⲼ湱㖚䌈ؓ瓟䤓嚰⨀竡墫ᭅ冪熑j䥲㕪擦⮓妘⤡孞ⱊ搿娚斋᳋泰ᡸ崈ᨇ䵿᩠焛⨷ᶖ䥣㵡䱶塾᥷⍱᣷ᎄ塕历䣂獹z䭪欝▇傊抌㲶㿒㶷ᣢᠻᨒ夻Ԛ墺઩㡦঴ぎ䗫ͪ㇙ዅ壱䬠䎞ᵶ掑᳷䫐㴕忉卪檦勵䦾呔⛆䭫䐥Ⴀ⠻〡溾䛠᫏䛵ἦ乳䁈෨圁噐䍅⫑媐㍁绠⃰䂬磋㗓偤⫲媋⌞ῧڟ棬䇨ʠ䦛劭䅆㸣¨঺栵穤䤄䠠ⴀ崡დ姩◀Wィ塅摰бⳤᚡ䆠槵᣸䀶̰䋱䶐懐⠣ቩ䨡⯳┈ૃᡀ宐䎑䵩懐䰩ど⬰ڸ䊰ᤱ⋚史ⷆ穜נဠঢ䇸ᧄᄭ䥍༦൜⦎ᢨ䢹є䐩儶旤栯㵠ᇺ刴ĺఠ┣Δ➆⃢ത※ᤗ圡呪䛐ၦ䖐ඁ䢨偊䟠᥸㦶፡夠夺ඦ䂂ؼ倩兎乹ᘣ䈭ᕅ犤ଠnᴧᩔ助᠃Pஉ㤿紴層ぎ债∦ဵዴ䭡䆘ǂ䒲㣽Ġ啇秠㠗ƚ䳐猴榺᳉䅈ᷔ㶈乞䒠↨ჴ䅑ᆶᦨଣṽČ㰣̸ä崠ᓉᘑ唵怼⥰ᐥ䃊ᡅ怤⁬⡠峋䥴䒼䧙᠌⺽排⸠㢯㏦ᰠg㢯ᙼ䧜ᔳ禲汙惆⥭䷩偒檠䆃ဢ憴㛤㓐屁癧䉁⤶ʸُ̥ˤ⦠⡻扪䥢໫ᡀ္墭卉㑊䁸⢰栨䤬ᦀሲ懍ɡᓃと⟒斖⢶戠Ⲱঁ䖵縄㐧䬠ᛰ氕0⫌Ѷ扨尅ឨ䧍ԡ䡀喻⠯兎י䭩⑓䊲⯫઩㥷㱺咊廁ⵊԠᱰʄ!㰮嫋櫇墸⋑ത磊㭌稽⧙᝹楸ಈ廜棩㩈⥵ᖠ犴泻⟔䧥䂬姢ျ梐åեኪ焇઻⤢羸Ւ嬈ڴੰ⛳Ѣ噢姈ۖᓵ歹䖤午ᶥ⯕㯒畱်䘢᪷❍╲▶䆋嗊毨吡絾咠㮌盪ㄕਆ扲ഊ๬呈࢔䀽垶⹳伔喕㔴඾嵩廄ᷲ䗗絿㚎篎۽洭㊎咵ᥫ纳⪀ɣࠧᚶ䒧娱Ⳅ㙹⒐Ł寊䢙┠禄熦⒂ቡ⦠慹䶒ᡰ呖狡㉷玐ᔶ糉ᬂ⽴穷ՙ巺䓅૱㚓憒ം幋戚泍敩㴱怈㓆℉↵ᥫ䪎ᭈ狎⻺ṹ䫾戧槍童⨬獼ཪ䈾ᛚ汵卻活妊嫇ᬝⴅ䞁圄显ኵ⹝ㅛⷫ妍浱毷㿕㝴眎納竣檳䵚㵛堰ៜ䯏㉖⣬㗺Ч䛏溠Ⳃ丌㘦᧓竓㮮繴唢䶔⇐ⵍ捼⍂㿺୐㪨桬᭷䠂撻㚹–ベⶪず嫙嫫䩯䞎┞畁伕樕縊ŋ呴᪄穒矁㵞略䉺槓楓剖㍐Κ択笿≣ᾋ眶ࠊ纬尝TΣ樧悕杀滠櫪乒ሪ燁峔ᤣ⹐อ‫狋ឭ㴛攙䨫䨊ὣ䅙׸㣻磎☨縪䋥㒲烺廚壓峥⎔㚧৙䰈綶㥶殚଺箞⪓绞ᮐŊ秏䟜恬ॼ⸥毎ؑḽ䏺ᶉ㬶䞁❤煏ᔞ⿉喌嘃᯽㵖⻃墇䖒䉮粭䡅伆ਆ姻ᱭݚ䷡㴇᲍晆揯意沟⊄䎾溧⃓⵫埖ᆙᛸ䤗ⓧ㛩爿䖸㸧敒ᷱ㏯呻⛷⬤ᝲ矣噼⏃ᬕ嵒瓢煷猜篑糮潾剕同☷榓盝緺㗷嚰ك៌㣤เ㣉⪟ⶣ濔寒勗ᮇ孰瘶眒ྍ穌Ḍ⵳䉑䎜粖懔砊窴⼚泽崽䤦ᢛ䀌揜囦槜位筗⧯潍忻ⷠ㩳ບ㥂煛羊࿭⠼姾⻉緋ㅇ⮷䲘埀状嘜⻑桜爈㽦繝䚻ᡭ筜䷄矶⺃盞珬୼圙絚皠窇挒ఞ罻෗ل罭琏ᰥ䔞枼羻絳୎䱷㌑⼷㓞ᥙ㼴ⅼڦ秏Ϸ⽊禯⚜ᩕ懌Ὦ廒歿㻊ℋ⎖嗽㚎澏彉琍䍮ᖭ候䦠t槕䷎㴍桞繒↠⵽懖̒⋇崇洎≷淁燝汆⛲㟍类榖堨䞫ᗃ擦⟗䟋洳漖䀩燝岧攎砨恱㷓潞㒔⾣ᴈᕺ䆖䮹㵷ⅾ搓㫕㵪檮亗⎱ⰻ涞愗᷋㵪䡮伒⛃䳨Ḟ䇔緅̀᭮ሓᛘ縈ᬮ嚗懛ᴸᡁ昫࿒籔ỡ㘗φ絇╶ḗ炎ⲓ⍎␗垵ⱱ擎゗墒ᵤ᳾悖毓ⶕ攞Δ痛籭揶【厢䏀惖⨪䁸ᕓ次瞗囂ʂᘶ启䒁㵩♦氪䛎ʁ⸸簫巃ാ洖㹱攼䎢ᖎ睕曒䏳洡⿆䎔ᮾต஡䋊ᒁ጑墇Нॾ䰕᾵䎋槮͖ࡣ䋼ᚱ㲔䡼㗄ቮ₮⟉⌶浡㿓秃⎲Ⴖ挮侢⊔Ᏹ㪮珞㵓浱▫Ⲛ籖Ặ熔塮ⴗ櫱В災䍚ᄁ㐗ᖬᲱ戺疓᷆帉ਁᛗ殫紭暚掕ᯐಪᥑ⇓翊䰠ሱ䭡剈͞⸒ᐶ䱤⍶怾梯ₒᗍપᷗ䊂␁ቦⰬ㲎᳣斖ᩒ㣄㵹⾖∯摢㳩湡恭➣崫↾甫にᶊᗮࢗ䲃ᶺᕞ孳㑢ᵎᲮ殮㢇ᐎᆩᄗ⑵䵦ឆᤩ瞥尦扱⪓ᑭ᱊᫁ᘯ䦫ኲ泑䡵俄ⲙῑ祯珓ᵹẞ㴯咞㷗憑⬩ᱻዮၶᜨ⯗⎕᫺幫⯟ፃ➚簒碃糾ᨚྩ溷挢ᰑ८寅再椩炩⡬ኀᦱ⒨₂ነ昹ᐭ管涵ᳩᒭ喠午渾婐ႁጒቡ䊭ኜ䍅ᣁ੩䲅∶၎㩭沊ⳬ᭡խ剮厌ᇱ宭⮩Ⲓ橹୫媊⍑ᎡⅨ瞨另ḉ缒⡬匽歑刖₅㌶ዱ懭⩺糫ჱ懪檄粵ᓹ絨ᱥ䊭Ბหᩤ嶍ჹ㋐⿆猻櫹Ŭ㩳⵾᜚弫㿟琢᨞Ử`፦懘਩ Ĕ悹璙塠㿒咸ⲷ㪦㸲焲䒸旀⹓ⰰ磄枂⼣⦳䢸箒卒ˎᓾ栆㨲㎵伺䜌㓣厱⳹曏唂檍愆斎⁢㚷ⳋ笡㱢䭦潉֖㯜ጳ瓉䘦㙲◄ᴔᕁ➂ᖱᴚ⛁㎂㒺Ჽ❋䍲專㢵敫徝塴㒬㦔㇓嚵東ᐬ㢪伲礏ۚ㘝Ἷ焏䞻䥝呿磟ⓡ䁓攰ᳯ朩丳p䓄▛僫⢸㌔⠎⒪⦷䓔朄㙝䐺捲ކ㣂⨍ᓔ笉㉃ᱼⳡ毲⪒ᱸナ柮⒍䉻ⳉᖒ⫲㜶૞♹⊬ខ泂㦗噣乷磜旙㊳䐏⋕Х⮪䅶杆欙㽣ࡽ壑摩⿪䮼㍃䘩⬫ࠋᵼᙘ↓ѲႹᗿ䤓牲㴗䘘㴒⩵⌞磾Ⱐ䂻䳒〠ᒨ㗯䦔Ⰷ㓝礹Ɫ䆷ݗ秆〜咆⭙啘໒淹⏽ᨖ⹄厶篥敔⧲䠆㳛ᗾ⤧ҷ壉㹭ప屛奇כ伄匦睐ㆍ䰴夷՘亴⫝̸祅勀妒䪄欤狙⚙⩠姶૑䗥⼂竆ᥜ愵⠲羱坘◕⯚䑷啊ᕍ䱬䏅㗩槧䮋ݵ佃繟๪窶翳▁࡚瓶ᣖ㔵侺礆ᛍড熪噆楧ॹ༢䛵泊֮⫬滴勀㹳⧀囦ᕍ⤷瘂其מට甪罧䋜▱⪶瑷凖ᔲࡇ᯶ዌ⦊⮢矴჌ɹⳚ䁕㑆㻋ൊ桔׊畫凘呗歒喐樲䵴硎煚㙦烖凚圖䶲噕嫇ඎ䴊繖哌䦣Ⰺ䃷㍤c⧄⣷幦㜀䵆彗⥄ᦈ㉺畔壖丆⿆䋖ᧃᇷ㖆䅇姎Ẽ榢竔⡞ա䴶槕壘浾⻴側歎渕俊䡖ễ㕏⤸枇廉ᗼ橆潗峐疹⳴匴䫈ൢ毴䣕䇌ⵆദ懆ᇘ樂潘䔗ᷖ嵜ⶾ叴ན෍⦔筵㷏ഷ䡆宖竄䶏䴎祕≛禦⡮廹Ꮨ崭湬獗㉍䶰⧮䯹㧖ԥ泶冗߄崭⣖䧕痆渇ಶ䨙⹑淝ொ挔䣞ᖃच慔㗊ॏ殸熕㿔斦潖禆㿄畢燼儗䟛ᙵⵔ䉗⯏䅒歡䌔ᯐ礯珷ᬖᓃ槪⬔䐯⽌䴟珜䡥䩸ᠵዉᐠ橱䳆ႉ֨婫ᑤ䄉ᯊ恧匐ŋé٭䐼ᴹ֩網㉊Ġᓸ吭㒷⎹ƨᾨ护ᘹᦨⱮ⍊㇑㛩≯㌞⁙ଡ๶扇᝿㷪⹺犚坑揪ⴹ牰߯ᯪ敢ᵏ䢤憕棆㕧殺䒇ᅁ㕶怢稖巍ᶋ⿤愤㍗ᵝ⪞启岕続济挄篜ඵ槚䠢翗䆂⻼䏶᫚□ᾌ毷ᯕⴱᬚ呬㳛嶟⤼䨯病㈙⥢妗ໂ巈ᳩ䗔を⻶滊甖炝ᐘⲲ峕准绯⹁珆䢓渄ḝ┮⽚䍁ৗᚵ岄匾ᮮ倇㲄敔民勴ⳕ᷋⫞暖䊋㗰ⱉ惵筟㸜潎崄ߝㄿ湙昷もⴽ„縭᷇华梆湭ᯁᗂ䯹殷ઋ嵆悂爯檒半䡡娯于升᭖偏䭙叛犾秅ᇎ玠῎乬㱝淋渹篆䚋啴Ỿ䴬ⶶ秝䶱壵曵揯溩戗暘綫Ḧ樔嚎䶸ઙ穧ʖ旗梒縕珏洿᷂泬抂厑ᨾ濮䆛縍৙瓔㊐㶤ᱥ烧ᗟᎏᴚ绬暋珺桩䤗悚厕清䗮㑔㸑ᰂ猄⟕㤢壼噯֋卢ఞ殥࢙㵄ᨐ湕ᓃః᫥擮矒㖧᦮䁚⧎♇濣ᨖ忂緀⳨瘕㏉䯻⢞纕ઃ䰒尅䌧忉Њ庂喕櫞瘐展糕窄ժ澏⯯㭂㏒幅杌悋䮟ᥤ恏ט௚棉攅䟟䗚嫡灶淞ᬠὸ壍榀㏸溟㬔涇渏᪣梟㍀Ġ碕䁂㖒塞汆㲊䴴婺妴ʎ䮷欢䶴⃈䧛ᦵ筍䧈獀岭櫌䮈夥安惍殎ତⲍ竮ᯒ⬹弡総㎓琄毭䒌㖙⯠樂圏捎͕᫵瑗❶෶૙筯瞄⮧墙弇ྙ嬾涍䣯彬㍻沞䏎孯㸉⭽母䞝欳尜畏Ꮦ䯧嶽忍㚓㔼榅枍╊簐㻽桌્簙怅漌㥉ᬮ桝廥྅ᭀᯩ娎寊޷嬭瘌纆ᮝ滰䫎ႍח庂弼൒宸ᶉ砌憚䞘⪐緮䶙ᮂ஖䬕ڔވ弣淎℄ᰞ淁恄箈᷀䠽撖愇痡䡣奍㲘斴崕樿➃ߞ壮紌濑㰁ṽ绷⏏★ᰙ位ᾟ疅峃淶┎㵈栣瀮ᗔ䕏ᬡ䬼㔅㯎㸚氬紜㥥尾垿崂䟏彡䢼媋筕娝汍羛叒㸉粼嫒欪⥳柅涕䟞䦣反愅歧㎕䟛ᄗ揘喬疼ᤄᜬ塽塭焙朤㾃儿ᾛ䭱怃圿⭙Ꮙῖ咼᫞䞥㺙樏䌍ⶌ妓珍槧ⷤ㳙䬴ጌ珱彽帍ܘ❚崳晾汆㴠㡭䎍̜毯๥劾佝宻渖亇ⷫ⟘応吇甅捱湻凴䴍渫ὓ攍㶄浞媆崏囀ᮮ㼋嚍⌋矦㭻父㞛㟅姽碽⤖㶇㯫婯㊆㮑⪃糿焕ᖤ㰼櫼ܙ༻㸃摖ሎྡྷ㣇娶→㸚峐婟殃༳㰣孽ଐ㍶宍䔭唁瞛⣲啿ޟ堚Ᵽ䍿缅߭䀑矏䖖柘䬧目焀凌岛勼欍朸⾧傼⻊佅⮭乽㪏则㲙䶽厜䕍桻䫞笕㭤籵槖ஜ俥峇䥜匈涄㯇廎約◇㺇懞㈌殨帣䩏ᔛ渗㿧烹梏ୃ⡅砧⬈枓ḛ祏䘉垞疋䳿榓㐖㼧坽ᘌἧ᭷矼瘇旉㩫䛞掌㝢峔洼䶏澒㾐䓏厏ཝ㡇彼渌叅缃䇔ḑᝮ缓楞ᾂఉ㪥䍝㸈漡㳩瓿屐ὗ㻕作㮉忁౓囖䦁ᾆ㲬䓜吚⿸礧嘾㐁⾗槯紝琎 㣽回清筹㯽统┑ᬳ稸九䌂䔱㱻嗟⌔发㵇羗䮌䜢㥊娟㖆ൊ泤瓟䃶⚚椋矋ỡ㢓拻ⷽ㐕߾㾎浃甮婞⇸玎෈盆㮮撿㋭ጕ⳥ᶖ㱖㔧䑆ᱛ砂⒥盰簇欯㏝⠑叿敄㱽珷忮璛Ⰹề㧭攟ם紖㟺漵巯玫䲾ߺ栽埕Ǜ㡃歯ℝ甔篤睱綸ਡ匎㥉Ћᚓ祣旻⏌䌕嗫祬ʰ盠ㅚ⭚㠂㟚㪒笰ᶽ㍌ࠓ⡕缸㱟煃侎ᄦ簀悙㻟堻潀䳝✑⭺⭫ʘட将折᰾宷组㧊揗㕝༐䡀眬屭ᄠㆾ澛䀺灳㘶媓扷࢝嵰⁙瞞咔犣ᆦ盡㌭⥍┊᪐擲㜬浂娿თ⣔㐱俄皲䉪ᇂᣋኈ橪と‷䣮ɽਆ⑹ᣤʤ⒄楓⇺ᦌ䨈ậ筄Ჲ梃䢛ͱ೦޲ⲇ㥄慯ᅄ侃⯨⠪ደ侕㶹垮凎ᰤ㠄޻䇦ӓ⯟ण昫၂坵㶯瘟䣞焥核⾲✋䨙映湼Ⱙ坪ù尻甀㝞䴥砶濏㩚䨤᱿ྜྷ䦗ⷿ徐䌠౛䩁揘Ⰳ⎽我ԡ械䰢㐑⡞Ïȷ疯䦞త堅䁺绩磕梀䄣樒ၑ䬨㱌ཀ㤁摤䈲ⳋ廡߰ỗ⌣㜩㡁୍緸ຘ㳾垥倱掿䆟֨Ḑ奂☔籈ᖟ緿㓫ᐖၧኃၭ㼀䓲 ⏢䣔⧫佐ᳪ睳䘞怓券໗ഘ寝湕ዢ⸑ⱞ坸䗶࿰㜡᩺热塧⸮㮇梐摼䒩㽴烳吡ࣘ㑡㌛⸲䦸ᆳ㫊枟㏵瘓ᯠ卣糾ফ䔞癤礄ႃ⛟ߗ愭¨绨Ã岥ಔⲞ典⼀࿔ᅀ㭈᫇⪣Ҩ௿楏⋈ष䝡㆛儱墆ᅻײᒈ嚜㭒㧡ࣃ綩ࣄ㍾灻܂⒈漖䞭捽㩜ဨ㱍䃰౾ഔ㦱ᨨ澂ᯎ⪞䚼柑ᝃॐ㓱ᭆ䵄ग䔾ᢦ搳矄ᇸ䕯浈楼႓珧䵤Џ᠍䧦䇻唻恡㻺ۂᯀ亃㪬汆䥖̫௿䄁᷉ีゅŖӰሸ䷃縫ࡊ䣸䉁හ⣡囦᤾沒懾䙺ᠭ⾃᫗ቒ烁戨儼≁∛␵౼䇯䓮Ἰ劣オ♞ࢴ掩吷䏑⴦㌳岖ㅞᬆᕏ㺂䘮ṟダ涵眀⏚䯤紾悰℣䕊湘䏃丩忼睱籅ஔ⏡䳻悸⊑繽䓶ᏸ枝纮๐ᤎ∠倌₞恅␱⊐凌穖ᵘ媝㎮⑃㵴䈱๼㠲အ甆屡乨䑺ከ尥㮯⅟㣜振౔⍞禚炴巉㈉䕾᥸七瘫㉎械哠亇弁≋㘺籧冦╁ἐ熳䱰牚棓ኣ਄㡡㆐ҶᲔ⅃碪ᔈ紕ㆨ⑊睉⍄䯛婩♅⚉箱৫秉ᚤ勭ᩬ慛⒢掔䵐ざͅᢶⱪ䦌☖ᙵ㼣┐㹒㣘䉀䭯庩⥺ᢾ㲗䇶ъ成愃罖抳㝞Ꮛ࣌㑁⹆䌿撘ㆢ䟺᱄䎂厫ᕒ㽈Ꮗ眇丱⣇⪾࿖亘姝棄䟽క敇眤叕௰⪶㵥儀㑺⧘䚕汸摝奪ᥘ䓲⏼䱊㇡㫥ⲵ⾸䦕硟懠尃๨繝缣勞ਜ㏮湄᪻籰ॠ䙤ᴫ⠣ྮ᫢瓔䑄䭁庑庙䐃જ楄嫉ᛐ䫳ᚓⵕὫ受珓佩㌥炴摽楎☽ᕸ渃晭毩愋糆焪☑岙嬻㩦冿䞖Ḙ䜳祭哭哟籑佊䱑恥㺱ᲀ⧱䓱ᳬ䓂í⋥წⱆ䶲㟖⤚唸◌⥇ѣ᠗ἃ⭨Ṁᕃ揲䯤⓱㏥䴱㲐妙◝ጔ礳繯噏͇揥ঌスᯅ皴犉ᥪ査槤怲⫫对瓮刭㐒㐱⩆匂瑲突✵栬坓斗䭁Ӕ搕䣬┬军ᚶᚔᤲ晽╌図䚩浀䢩劒伦⥹剆䶱㿑⧬暩ᡔ縝測啜筐琖䶂㪹䟄⦽羿燖䓳ᘰ综Ὡňⓓ厒犌㛩僆ᐲᩬ儫䒣ᣈ晢ᎆݹ¡㊃矺㹉䢆綳ὀỉ➁ᵌ盳କᩞ⤆Ꮻလ㥹囄䞼Ὶ妽᭱ዯ㎂癩歁擝㍱䯊ⴹ䴅⪌㙣ዱ搨ᒔ䀣瓬絘㽞剕业⅙纻ڷᲓ妒䙻朌瓬ữ䟩㓐塝㔎⃡ⱇㄹ䎢᤹⠂ၜ昒䏨ⵄ㳈狧䷮㛑䭄涶⑽妬㩟毌檒㟮⽁甖ዷ䳆⠞㊅䆏乽᥽⑓῜䦒抭Á❧㍙䪲㮹垆⚲箣ڄ掴䮰欬攫呂≎ൺ☁䳁㔲稹⢐䙕Ԟॢ䍨歁z⍕ॡᆈ❤┸ᙢ冲摋ႈ擲㜪紩ᣥ桡䈬㘸⟤焷籧⣕䙳޼䆃Ⳣ⽄稱捷↼㍴⡹戇㜷㹶汚䞫ᗄ擒㩪݈夞猅䰾㱙乹㼺Ẇᦾ❽⪔瀫䅭兛ⴐ਷䲡⦙甇䞿㶿㈇⬽‐瞲㯭⃏㳰ኼⰫ䗥㣤ᶴ䡳妘ᓛᡜ桓䩨䝑㔖牔䱑╉挶㚳忂ᦹⒶᣜ䥓ữ壛᳒ይ䣂㊙宺䮷窋具⑒ἂ䄪噏䫫抠஀⠥䯞ⷛ羷㲛⦍ᐷᯜ冓繨Ὂ㳜㉂⣎㬎㐆扱㹡ড়攧╖㎓⠪⽍峱㍲Ⱆ⣥Ą䱵䦛秒朦概殓ࡏ᭎抾ጹ䳂㜹杧熲纕☎䚘ឲ會睩壈泿ૉ休⠁அⷁಏ⤸ᝯᎄ卵ᅌ坔㋨吐⾩⍡⠷晸侧㤩গᆲ侓♉ṙഗ搒⥾⫱媇籿㱮ᥬЭᗌ崒湈峃拸⯀⧙⟥⊶㞷澢ᕡᙻᵻ㗒䝍䭨㋈⋂⦤㒉塇䚰ↄ旪䛎ᇂ笃婉罗⊴䪲䭩⼡瑚乿٩䅒撧᨜䄳畉໲᳧䬖⶚㏾㊵ඎ禅◉寲Ẓ啲畋❓䝣㌑ⷹ⏩綶汲䅩ᗠֲ努秳䟯孛犨匀࿅䀅䑅晲ᚐᖫᙟጬ噃敭䯷ㄌ䩟䣑Ⱉ具؅䙹懜䓠儂倫擈ფ狇⪳亃䮡Ẋ㵺澼ᘄ无循筫廊祙ʿጫ䰲⿅㞶ٶ晢䅃ᖺ噔忪忬㋁岥ቹ⩲㮅夊傳白嗀啟᷼彊㬯竪ૌ勑⫙㩕ᵶᅱ㊕暁ឯ氺屓ૈㅅᲵ⫀ⲉ⏅༚捹啻㖙林攒䃂ݏ瓜勃狱⸹㱉ᢶ繷ঞ㔠坺噺庫憲䍞欟㎲ᐮⶅ䅷䱹奧嗅咇Ἢ劋畭⭖Ჱ፱⫡ⵚ筆ㅰᶇ䖊垾区䭫毨ᕊ窲䭙ဂ╕⮆⌹涍绽堝᪜亊瓋曂㋚珆䱸ⶵ⒵欍皝礦ᕌ庲䫫᥋㽈竲Ͻ⤵ⴕ怄╵啴嗅ំ岒敋㗌㻙⫍䬧⶝∅䄥湰䆚嘘㝆史檊ێ剎⬃⩑囅⅑ᡆ攸岛㨩ᜁ凪䋪峉⇇䪭剁ⱝ⿙ⱔ佳䎀ᕛᗸṚ怪᷌ۆ❬毱⻚㛅䩔彺撁◗ᗦ奊櫓㻏㯴䫠ᩴ渣㒭煅䃼嶙喰㕎ᴦ縅糭䵋⋐㏌⧕㖞䫴商պല㒁商樂㊈䛐✁檝Ⱙ◕ਇࣼ煺䶔䞱忺嚻壊ແᬗ檺䶉⎙磶瓶ᶑᗯᔕᎣျ翐姈㓎ᯀ䷅㞭ႇ坽䕰ᘎ㒩寚狫篍ⳗ最环⿢き㥗䕻絺ⷺ坪儶傋禌❗嬄玿畝⪭ᵔ㫿ப⵿喥堜睫䅍瓕䚿叇䭎㐅䗴灼ྸ斜㜕⾆岲⇳ݩ曡㉼潠㎕乴ⴍ⮊෕㟁偊徻僎ፙ嫟⭻⼝♙摵壻㙨൵ᚦ壿ᗺ㸩拑˝ᩒ梻ㆭ䳗❾䆎ⵓ枷ᕪ構嚍曕㪩䫪滛⋍㑤㳳睕㘀囶厤剓෎㻜圙᫺桓⠕᯷窺⩢甤撂兦惻媌⧙匄孟⿙⧅幇䛹㚠᷁ᖹ嫬欢彎曜ຨᭁ毓✶ಧ篭䢓ڙߐ扒㔪㱗㒮䌙Ꮪ☉থ㐱䒏⡨䖭Ө攙༫㍃梹⎜ग़ື㡥䐠ᗶᆎ䛛ᄬᒃࣣ㉏ౌ爥઄㉝ťᔷ昶册ඛ㖪岲為䞊囁欇牣⯍㬮咖牴浧浖ᔝ厖硺䄈糋ར㩔檝⹍比ዾ䮈渋昘垖圓↋叛咹櫚欍⟍ᐆ૵⹰᧩䔓ᴮ埚溋䏊囧㬗⾬䄕竕䱽፳⸍橦勐䍳ᎈᇚ窧嬆棭㦽棗枲ཀྵḑ㝱嵮捲⠶㕖仼⨴瀛⅝䂖᧷⏓浆囓客䬋捌珘ᕅ∻亹➍ᜄ嫷㞍嘙皙墮瞻䤍睁囒穱䣧㗍渆绶噲㵑䓇僊䱺΍䧔亸筟犚」䐔࿿ེԬ瘺姌縋ঃς㺻ᩙ瀃㭝嫆懾劊紨畛卺䯚⤉擗㓯㬟泧㟵㼕࿴ݢ涡疱勾煛᠏㟘㛢ᮈ濳㛝῵೺ᱩ䷏០㽊机 ⷒ㻕寑ㆿ㻙䔩箍㞂◎㐽徎䁝氍᷇朓寗瀓㳝䠹矶綍涧眃墜笺Ԋ₈仸嫻欯⏝惗䧽潪ⷱ矿圾熻竍ᧅ缙櫿沴㦍䓤䫰䂏綑✇倡䏚氎໰ۗ浏⎣帔懽ñᖜ࿷剴䕪Ᲊ׼缐橋浵㴣喅岵ㄏ嵕畑嵖䬺䨼㷄˱箨Ἷ㒣〕⟿捦淝夶划ᳲ琿淙㻪尔ᨠ烝⁉櫶愉䎷㙼厾缚爍䂟䆡䩨檫⡝᪶寺䄘䏎ഞ弁榲攍煖⇧穢⹎㿽∯ぽই細疤㏝ᗋ尸⇋ᢪ欠Ậ妣⌖剒疚敢垁島䜊㰺碚纳刣⹰纍⚬ὼ䄈䏅ಝ帾䣻ᠺ䲎⇫欙௵★᳗߰䄟幫㓔㈱孧搼䳢ᇀ璆乍♃⃕㶳棲൛吷卶惦枎ಓۓځ⣐筃⪯♙⑭䎑杹ბ叢䫎Ⲝ㇔ߊᬏ㱌᤭⧹ჭ⌵嬙ᾡ绦猺㷔绀䚷ⶈ綽皯⽍儂娑ง墱罧ظ濘懨Ⱄ䤗㴽澮♟澕䎮ᐼ㰩䨍䔹ₜ৒䝁Ἓ⚳伬㥐僾揕寲㾁琣岎ᗆ峔䋙涿㪣䝔湜玌⏖瞔㹺揦⃈ᢙህ咦῍㲳࠮⥕䤕ᐇހ㾖嵆⢸ᒉ廂䝡ᣟ△喬⑘䭴Ꮜ⧿姩盇帽沛᛾⠕Ძン䡅右禈␇ရ⮩亪⡪滋ڄᮮ欳⅒丕䥞瞚叁皊㞦噚㪸ࡏᇙ氆 搳㻴䵜烰涌䲊凩氧㠼⊑↢ܙᨰ狭㝯䃹僬䦷ཊᗖ洦眿ⶰ盆ީᦀ摓䥗塑䤄͚ജ㥚癛㪽䲟戇➇亏④ᓭ㡚擿揞䖇ᐎ嚇爻悗ᨄ⟛Ἡッ坬䡑儐卒➚㻪濆㖿⿥熴䛾ᵴ汓億㕕û㍽ᓦ㑴䁇㟏揕↪勣⽐泳犬〉⣧⤽仧巑嵦㎋碁庠䛱Ẉ暵欇Ʋᔅ͜環哣ᤪ汓咪䋂䊈⤷㖨㔱㗸憟⓬ᖔᛒᐅᱎݴ㕥㬴㙷㾥喕咎坻Զᅧ涂㽢ቍ毊⌝㪄Ⱁࣽ榤Ⲋ㝵䙓۸材䎭ᖺ⿖⧟⚬側楃䷯ᕝ峻帀ฎㄹ䈆媸㿗ᇳ朑涟ぃܭᙐᴄ☰伮㬄減㚹䦂㪳㋇ⰿ㨝᧯᏷ᴁ㌫䴑哙瑲⮿䇈⚵笩ᢍ௭竮䥘洚⎈瘑㫹䂶Ḻএ⧕៬棲柕䜯⽛⩺挸࿾㒙窆岼亇䨌岽Ἃ⧫偕ୖ杩㏱▶㝞挶ጾ㆝㦬≮涘疣瞬⻹㋸䎱亗噙埻ᶌ㒑᧦➭᪐炓ᯯ㳑夕吃伜㏑噻਎斀妢嫔娴砓旮㩕⓬⮬ಎ㼵圇ॹ溇䘁⭭ 橓ᠮ㋔⎁͙⹾㜖晦湿᪂ἂ埃ᩊ筓翵ᅘ瓣䭬眖㨮灧ி喜ᗱ⛈Ḡ䩋⺬೐䤍㍪䷌惹䦚෈劊旜✚姨悋㠯ཱ߰捦但㾵咶䎼ΐ旴嬿᱅ⳋ៮籗䳠ⰊⳚ㧅櫷婿ⶋỦ囲孼旋㣍͜⽺⏇⾦㪵潷楼暚痘枅ⲏ㦋愯ϼ攊㍷盝㝅罶ಎ䶀㻇稺Ῥ畣ຆ乕䔇卯㪍㞫ᑧᩍ淚⧏⯋Ღ挩梌啝拻唡㔃㯕屇㰹媕෪絤崜熃续Ớණ歖䷝㭱楷涽櫂嗁笞奟⡋唖櫓紆㴬嘉㽡繆稸ᶃ䗃囬奚浳幌ᇝ㌅毯䷹㗹簆ᓉ⮌纩៥它剻堭廛澕毓⽑倦濷୹࿄⸗窡寊捻碴⋝ℕ揱൪㕹櫣⳾╝䷎᜖෼篋ẍ᫔䜜䯔䵻㮁䪦扽஋ැ✳届慫嘄㽷⍮㦜瀓㷩䏇繾箎痺綢孶捝㡆䇞皔⮛ⰲ㟍孷ᱸ疓䶭䭘ẚ簻୮㙐ᜐ䬢࿃㈮晖䲹枀嘑垏ᠰ◻塬ⵕ䃽匪滉㶍恶ù喟渕㠋墅㡛懋㛹ᔃᬱ涊Ὁ籚䒼ᶟã㞁幖慛਍䷜伀䭈港㾱來⏹㯅族䜓實璓ው巑ᳮ㎞Ⱪ楽䍆ᓻⶐᷕ櫡屦戻䍎寓໧㮑涕㙑溗恛瞙෢㜥崴⅓櫎竺缛涳洵㍝紺㰿侘业䛳⨺挧喏埗⻥嘙垏㦈ֆ㍈湗嶶㝀㶊稧揌⿟༜߷汽㮝嗶⡘㾞᧴➍嬡㭛䥌◞维尘漐灣俚旼喖痠໌泤汋܏⾴滤ࠛⳐ翈炇柺▉妴噶ᱡ烅缎ⷜ卲孫⽟㴅緗⹺ᅝ旗݄㣖簛柮撘圗宧ཷ㹣䙇ᓾ⤋㷺㜠ᘇ㠫਷䒄ᝩ↜ᧈ侥扐ጋ䆊⻶௚ౠਫ਼摌⭖䌓傜ᒔᶥ䱮歄┛⺡䎨封ᩥ冥摱ᡵఃӱ㳂崷⩉㨽⋐砗媂秛嶎㒞媖䝝喠㗭瞖扜᤟㊬團㿒禛翌㇒绵䞏洀羽咧傺䟖㷩嘿溑榛甎ў✂䝾ᴉ㋃尻嫾㖙䏈㛔㦦睧୍仚㜗ޜ漸羝睮㍞ྑ㚧堚梖抡ᙄ⛞壾ߥ淯㿽哯⓻ᤇ淁ໟᰴ掛⨽⃻燼䨓瘏㣞媯眻䪟⋇䜵ῶ洛⚼䱗۩嬦᳿㿓堖嵛➐ৃ⫨㯖汻欽⺕ử綿泇㎉擯㹿ស綾侵嵾曛ਿ侽✚䆀Ợ砫䬶࿮㲍嶣㙁㴬渧溍㢓瓲ݤ滇㪃殮ಹඈ䳑嚌㻙揫笼὜㳫弎洘㨍甆䓟ᤔ琙曩㵻㛙澾箌敵⠟ἓ㍫汶泸洃䷸๺㽥綷⌿憝ሀ氒Ἥ㚒揶۞䃨⯛࿑㯞炻㱾翐☗槧᰺㟳嬗Ṟē㷫⬻壵榧ി嚐樆枽《硓畎䛜猀㷃亱㯐攷愽䟚ሃ専Ὓ㉋垷䍙叁৙囇᡺晷ូ䦑爚䏠沠瘓耇瞷厕䪻㮹岮涇浽Λ嘋啽浺翅屎㣙ᤇ綃笒涙歛Ӽ⺞㒔⛖ᱴ㪻篶拘Ӌ痧乨㭕湗㞽૱稍䵟畲矓曎凾狇⯸瘻㴸疷Ἇ媝⾒݆峽㴓宮֔复ௐ湑㷡梗垌ᶑ焘矓㛚玍纎搌笈小⿈㹵欃᷍Ꮮ凫㰕ợ᯶獯ෝἐ殮侭㧃㔧⃆材縜㞙ⵖ箻ාϛ嬊⎺ᬽ㫭瀛᝼掑伏宊಼㘋柮䮪殎ᇵ丣㷍砗៖巷嗠࿸ᾦ簧撎淚忠篾⹍㽙是ڵ愗㳥砃ῌㅋ緆牟切ᗀ྿㷣籃㟿䭛建埓ᘚ絻儿函⼆Е漺溃晳ḽ㻛␊ộ嵷㒛昮͜刌簔潍Ẋ♻䜽旐弝ᵯᰠ矧糮㢛伃凿⽟㩽曗楝殖巨搒㸡站䝎ӻ漌޶㌓㾕獯᏿㔕嚠瞌㱁焃嘎也指䞾⿬礪楧䖼粚⸆浭摏幇涿绞缐᮲ḵ〝掗嚽᎝巸媽ẙ翣婖滘夏枱ྛ㡶く噟⟔ᷡ侁㴹瑣氆廻⨁⎸帶㤦獻׽Ę㼐ឌⲿ㘫潊㩙܂䞡⼷㢭揯偟ଔᜆֹ浆㓧殿緙嘋௱殗㩣笗ࣜ岛丁矦篪甛䂖⿙ᜂὟ༠姨㋄纖䃘⢓␰⺴ᔥ掓⡸䔈⍈伦ↁ㱦ಿြ䋰˭Ӭ亥筢ɋ⯝Ꭻࣞ籖ݦ沿≯牀䔙ᱱ㓂嗩呼冑牳弙潁⁽く⼜ឍ澗䈖惢摯售䔍矀㹘⢩٦ຨ缜䧦௉Ὄ䂥䖩㖴沼⊢㹸ཇ䎗摹᡼ὐ紳爠ᶭ稄垾䐅佽ŵùビ传㑄〯ⅎ䂶甩㑅春䩪焉ㅽÐ峠␠%৴\"⡄Lɠ〣⴩⤺d猆ƠᏸԄ㊽䪝⁹呎ᰔˠृⱅ⽕╱珛殏ݜ⌌稁㛛㾻欓䗞愙䗫廲沑熡爾ỿ䶂巶忂緎粷勗㬓⸠忷ᝁ䱏棟஧జ槩㼈↷扱禝⩠㑒徊粋羚㛟㬟氀档㹄ٗ筈㎞ᥡ㟦v緒䎏䊾嗘㰒㟮笝歆溏峎⶙矫࿾簤ủ縯殟؉毨忖箋江䕽罜㯼䤠ȳᵫ柭己缘ὉᲟ哦⦢⾹ࣅ翁ဨ㔞㡀堆㽪繯经曞稞映忂繫絗暬ଝⰘ牍忿杖缇房บ斒㮫朸礗恏歾㰒ᴊ澮籕瓅哻岚渎箨Ở㰫㮁瀳文䜳⒞瞱㐚㻷嚠忬⿈҅織ၳ篏炎亿兿༞ݰ簚琑氈㿡ᨡ彃㻖䁭穻͟池ዿ㯀欜纡〔埅履宣㼲瘯綘祮眍洧巟ୂ珼↚䖑䶁寿忟羔Ἀᴆ㯕瓓渞嶍ゾ܄!硟㥭⊠Ⴖ嘠䊞砢䨘堒‼䨣㾹才绪絤ڀ૷涠⽿⸡䌝砥․ံ⿦砩ê纄͏簃擔জᝰⴀ㙁℠攥堲怿ਵ癉Ȇ䲄ٶѯ櫨奟㓞搢㧀ዱ䀡᰺㡎ౙǌ䑇Ⴠ೿憿䵠䚡Н娥㽣怼⿠䂉㾂Ǆύ硰ཐፂ䑿㿀嬣瘦ᰨ䨏⿮羽ó⻯ᷴ笍砉瀇䲏㕾砝㉻堩耂ᷬ₠㽩⹡紩㠠ฉ晷堠砆䨼性℁娉ၚ恬㼸Ʒ戃秘ਨὉᏠ嬞┣ℤ启д埽⁮㽭ș粔ܿ瞨᪟峿ㆡజ㘙ᰀ堻ሳ9l䅒䀼ݿ疵ഀ㖱⮡☝爦ဪ砶ᡇ悙卟ŗ™ټศỮᲀ愠唢匦∪栴㿯⁡䃤䅆βۦݸᚰ☘㛡㬣㬧㈭☍⏶䂝朢䅱㴸ߛ町拹䝯ࠖ倝悤⚒瀲䏹殳ᤷ㻓㵐簑灛桇塠䉾廹∥⠖☀懿㵁愙缝̷篘ุჀ㴀䟀攢伦☬ሺ硎ぬ⃽ƑДф๸ᒰ㲠濡⼤ᬥⰬȵ䡟ゟἾ䆓糪㌼ૄᙳҀ檞↢敓⸨в㡞灳㑧䇰ƾՒসᔰ㸀筁侢岧㸩爻㟠滚⃡⇠䎥ى燀ឰ∰缎㍝傦尐⸊翩㞥₱檥渙嫫㛈ᲇ䕫⦾ᄜ㚧ㄭ伄ၜw⃲⇂䏀ԫ烄ᜠ⼀畁㎣⌥椩⨿┱䡦­↏ІҜഄṿ䖀榡㖢粤䀤堵塆恰ო䇂哩ުബᭀ㱐品ᩢ冦ᔯ䩯ᑖ瑄僨竒綯㋀໿滈㾟⊁噢ତ㤪ⰺ䱛䡹䃟䇹䂭܆਴ᕠ⃅ᡁ孌伛㦔ဎ㗵盟᝘∅˸ق഼ḟ䗉〞䘍ấᨬ㦉Ϻ㯚㶐练糆䯾⊰ŀぐ玲૨ኦ攮๭ᑙᙦ懪糄͒ৠᛸ㥐极⌣嶤㌯䅏摇ᡨ=䈙䎧㈶฼䊘㓐威狢㊧缨噭ⱖ灸僚戔䍵٬ড়Ⴘ▰佈㙢⠙࠭樺塅ႏャ†䈧Һ਼ዺ像ᓾ棼ᢦ暑㠇既˞獡⺮䈫塳剎汲䌞ᵡ䀝博砬ँ局⦬瞖䆞䍚ۈ瞃䐘㤐熁䆣䁥擧Ḷᡒ硸⃔Ő≻סඨᢤム稞瓣⡦㌮昽ぃ硾グ⇽ʯש䐜Ḥ⋒±棢籧ქĹⱌ匨⃁ᄳɤ䛾ຨἤ㷐仁⻢窤第昷汃҂䣡愱涒ڥ牋澤⑫♁㞝㚤怓ᐶ翮㢓傣享䎉棾玜曘㙷∦䂍箚紮抁㣤ₕͺ哳緅ᦑ୲Ꮴ㽨䀱䣢㊥ನ㈲቞ᡸ䣛戆∿Ձ૒ኤ㞰氁ⳣᬤᒬ縼剐碀彨⤊⎣٢䋲᪴␨羡᫣➦け䘼硖㩉䣍↲⋞ܵࡔ‐⍀励卢瘘଑ȏ㿲ࡷ僇繳䉨䞽㖼ᯇ嶳᠞㷽㑤在伈⡈㾢坒ر簣߅≪ᬿ䕈涁䵃d⼫䰌ቛ㾷⣸ᆙ≄䙌ొᔘ㫨䰁櫄澤⪮രⱈᢔ䂣再␘䜽ࣘᇄ⹬ằ䏂怐㪮䄳䩋䢤ᅗ⋄䗆ਘၔ⻨僱䝂㕛䴩㤷䉙濛䣞Ť⎿竢ൂἨ≧ᕡ◢㔦㩳挾瑄䶺棈∜Χ禍ৼᑢ傊㾮珝䤚⼔㒦䟤Ꮘ嵺擐ⶑ磝狇擲ዜ㈶䨜婀ᒃᐇ篫ׅἼᛑᲙ䐱㏇插᰿⹮剌儘娒ᔃ㒼溹❫㩎䂙笲ఇ愶ۈ剈㫂ࠦ堐攺㩘撖羌给⋬䝽ऌᮔ㩨瑑嬝䡪瀖⨆ᱝ宵⮉冝㗜䓮ฒე⍓ዱ弝ඛ䫑ᨂ♊㑫㼿⇌⏂䖚゠႐⸈䮡࿂㩧此㔹ɖ᡺ã㇀拎䞣ൖ᤬㨐沱ὂ㠘✐⸺牅౰笯暾⎨䚉嗹潔ℰ羱㗜፦⎖Բ毴ᑯ伶䆯崫㤂ईᧇᙈ奐Ẃ१㼭ܴ㡜᲏椄ᡱ抡䗀෿榔㣸抑䭂睧窬嬵⽬㒛壒煾㷠䣺࿮ቱ䟋ᤱ㽃ᑤ崬ᨆ瑉垯殉⹵抪ד悪᝼⩈䕎哤ᱥ䧃洷桄⿅ჯ函揞䝦೪ᔤ⿘䡑妢৤ⲩ☲Ṇ⑩⤇㈉执Ճાᵗ䴧৮烃䟘⬓༱噟ၴ歄↼㱱ا盭氿䫘仾Ḃộ瞨ܰ㹁⢳㣫ℂͻ䝒ᅞሸⴘ墁⼃ᇥ⾯嘽䑪硫悡煝≁䘕ඞၔ㹨燁⿢ᡇ宯ሽ䅄墎Ӑ塝扃䖥䠚ᆜ⭙⾑⛣嵥ጮ樼繜沞僴䇐揈╵࿗慜㻷ᚑ燢寤ᤑ䴰⹆௖ᢴ滘搊筍ਞ檨₟㒩儝᭤㵖洴㹅⒐ҹ⁺据ԋग़ჸⴈ䑡ሳ㱆窮ℱ⅕ၵӬᅔኼװ䩌ტ㞨匩ۃ硄ƭ椲橌ҝ⤅煼Ꮼ┻ുᒼ㲤䗑㑃綤Ც愴牜⊆㤄ㅲሸ䜇ંጨ㪐噑⌂㣧未缲ŋ䟊棻漑ᐏ㤠෎ሠ㻘嬱䜃碥τሰ㱗㑳䓿憽掜┲䈎᎜♘厁簃᪦ⱫႽㅔቼ䤒兂፭ڀ䷊፲㭸抡浂湅ᅧズ慙梟䓉䇭፻ࠅఁᤘ⁤䶱勃䉇汭ࢾ᯳粇壈滹挿娠ৎᔧ䷟㷁⾜䯧⑓ഃ濬屪椏ㅙረ䙑࿩ẩ䄤省ی㭥ߥ璹噟剱䓡䤤ዳ焰二Ἴ゘向㦲僦ѫ簷ㅂባ䓮ᅵᏘ䓘䪊ᘔ㵈瞡憲䓂䙭䊺᧽犛䉯䥳ዡ䜜䭖‒ↄ揱䇃嵇ォ巀੒≽夆纸㴇䞃㎅挌㣘猑ɲụ厒笱瑇汬ҭ冱⌰╊畉᳈徐稩䜳⩧皨䊹煏ʔᓡᆚ拒䞽ਁᾘ㚄䙉ᔂ濦嶲㴻䕍岗ᓳ焣́♿࠵ᑒ㛄䳀硲櫆ಪ઻㹄⩥䓑⥶ኪ䓸䬩ᾄ㋈䣱⮂᧤涨⌇॒犉⽙⹅̠ⓐഌⳗ䟿ᵾ㾝ڊ呬䂺䏽ࢊᣋ䥛ፗߚ㍘揂⵸叩≱ل㰨碱ᥔ⒗擀䧣搆⑝ີᙴ⁰狩Ẳ惇ክ犱慙䉤㓑䥃Ꮬ╊䴁ჲ㏈棉ᦲۄ徨璸奝Ѽᣨ䤨揍䒐ඖᥔㆴ攁䞃ᣥ暨劶䥄屭ཱུ熤揷䕪燭惺㯰䖾倣䕄槓㊰湾ᒊ墹绉劙♊䰅ᦺ╴剉㒨䑄⺬Һ楘ኛ⒠⦽ኳ✢䥹ᰪє䆩ឳ懅杩亹ԣ⩢ⵍ⧆ᐕ䝾൥ᤜ⃈犑篃⧧ㅪⲵ嵌檘磗璳扠❯ਤ棺⬧᪑β痆䁨娼䑌㯆澚ᅖ势姺価ᡲ㾘傉৳狅の亱䵝抁瓨楷办⓾䤩Ớ㓈偉即⽦惫璾䵛᩽Ⓦ椨副➺㍝ᡢⳤ勞◳凄坭䚹䕞᪜兣ⅆ剾䕤䶝ᘢ⌣ࠉ班棦摯估䇱㱿瓻仴⊿᫶䯅ᱬ⌄俉ҳ均絮ᚇ௨ᶳ㢺ㅌᡠ妔ᘩ止伏⣑䟜唪偧㌼ᙍ㈯ᤄᜂʲ㰙݇瀗䵇㹞⚱窅㊒ᆉᙑ俔夆㺥ᶁ笴瞧懯䮿⹨ᖂ罘匓梻桎ڙ碢ᥒ䈊➊䲉ᖿ䔬䲉縲璇潩Ⓐ珢檚撵ṗ֝䒲䣦Ჲ◔䏁䎳ࣄ垬⸻⣢岆磼䧻Ꮰ暲皅ធ㝫ゑᅣ㢇ṯ憰䕏暙甁⦡㊫Ⓕස᥊㊠䬹墹◧彩缾ϵ⛂Ⓩᇭ匫䛖䱱Ẳ㡬湎࠳甥⁬㐵䭍嚄䴆ᅻ䉧窶ㅡሠט礉䓃Ꮔᕮ禶⭂ᩡ㓩䈝掷⠊䮉ᢊⳔ簑ᖼ䪙⋭嬷⏺档夏槛㉛筅䫔朚㋰姩穲抄玫ƿ繗ᚍ擩夥㈾┎䡻ᘆ✤嫉狓撄⽯‽⭈㱨Ⳛ奠Ꭷݙఋᴶㄅ̡Ꮢ媘罯ᶿ捛徽杠ᦝ㉒朖䤻ỘⲌ忖㳒⾄禱儂-ɼ泙⨚ዣ⑦๑ᡊ⋌仉³咆㛭⺽孃ږᓌ᧬㎈✵䴭ῚⒼ審⏲㧄渫暻ൢ㊔悭姥勖暶䯇Ⴚ㈔瘹ۓΑ⻬䶁捕濛Ⳳ⨃泗㨑䳅ᒒ⪨䅊煼Ệ۪窰ੴږ⳧姍Ͼ㣒䫰桶㵸枹㱓炄糩綱祂䙿᳊㤢犉攫䫥Ⴚ↼籑⹲䔆姫ᘴ䍇晩೅↡Ͷ旀໗ᄜ㔬磉寳⏧൬嚲Քࡸᳺ⤻Ꮝ➩䯩᠊⦠廩墓Ⱗ懭挹㷥≿㽕ड़ϕ暭侯᦮㨌䕑⧒⏇⡗ᒹ敔ઓ᳝槅㏞操倓ᛈ⡌䴹ₒ矅╨ㆸ䵝硸峆㧎獋搬䷄ᷮ㤔溉ຓ䬇⎭垰ݝઐ㳃⧖≋⛪仍ᤶ⶘坎≳步㽩䎶㭙Ṳ岴姘⍮⟋䯂᫘ⴼ枎盓继狪ⴃ̓幹崅奨㎝敔丿ᚦⶔ䏙朒伅⭩㮲㝄嚑糊社玨昗䡣᠂ⴜ媡㬓唆櫬㞳ق㺒㓜⧾璺智ືሄ㙼籹姂嶅ዩ➻歊ẋ僎楂㎨㧽䫹Ꮎ❌廙ᙃ簇挓ဋ涣䩡ᴖ礯特暗䶙᷾゜琱ఒ䈇僮徹㹦⪀ˢ㦤ੋ敟䬏ᅸ㿜竉㠒㺅䣬宷筊᩠㴀妟Ꭱ暧䲿ါ媜焎⋌怶ࢫ䖽捌䩢岥৷⶝碼䳩ᇞ㭄䡱渓䄋偈ᒶ桋ů坽৵∸ᜳ侗ᩮ㬘䶙爪竆淭羲གྷ㪋㳦㨗爱⠈⭪ᢁ⟜杙գⰶ㡎⊱⍇䅫Ⓙ礭牌ា伩᛾㡢嫩砫ކ唓皽ݔ偲糇⨄≦㩽䮃Ἂ⍜柉㑢嬆揩⾁䝋߆䌌㧸஗שጽᜆ⒰敩猒瘵ອᾼホᑥʲ榑勢擿䬉ᝡ₢涥㞓瘷姯㾷՝䅢ᓷԫ叼ស䭐币Ⲝ澥♓伄爮䒹㕐䩱泸妙捀ᗨ䡾ᭁセ㲥䒓恅î瀲͙ᆓℕ՗ፀ搻俙Ꮑ㽂则◓倄᱋ၺ⣔慭ⴎ䕛㌽杴⪝Ꭶ㮂培昪䁦忪玲烁炇糪ᦽમ᠐Ⱏᑂ•秥熒Ẑ䁊䮲歛柌Ӛጃઘ枲䦠勞♂䱩瘓焴㗬⑻ᵤ垼㲵䕲㍢壩䶝摾㓄᭰⁍㓦ᓮ଼卒׆ᾓ᧌捔更ᕓᢠᱠ庹㧱┚೨଺冨Ⲁὓᨋ冉礋勓ᢃᣦ㤶妃皇断冉柾䖫䳂⇙ண⒝䵗Ꮡ㬂䦩忓ᖄ嘖㱸ݕ煯䊨䘆匢ᚨⰝṁ㟴䉅Ԓ皥Ꮼ䑱㭟➻咼٪௮Ⓢ⻯ᱫ啂弙ಫ娷祈ᑿ⣈兾抩䦑掘៷䪴叱♲䰉䛒᷅⵫侺♋䙳㒤姰ட▢⨏◉⚨䃹丒ೆ呈ɵ䵫๡㲭囈䭍˭䰄增⽢秅⡳ᚶṏⶳ㝅煤哗䖮厅ᙧ侴孞⒂䚩娂䂷⑋㔈坍婵ᔑ冪ఆᚇ䱸徖❼緶㷝稇㑬᮶筊ᾠ勧祢䩨ᓐ⢹Ჹ⛲垥㭪✶ያ涸䙜ຐ⊸姁௽ᚽ伫ᨩⓒ䄙橳ႷᇮƵ彟⥸⣺旛拶ᖈ⥤厡Ⳅ䕩䞲ⶵࡊま泗ⲙᲠ姤ᐙ曆ⴿ៹⚢䮙柃紷ྩ湸惍奡瓫▾牺ᚊ䢘剱㮤懥䥪榷╉ற磟慠拶ᤠ㏶ᩊⷕᯎ㔷ω網焄絉䊀僚癮勻妚䪶ᐺⷯᚱ㽼嬅⢔䜆睬ᑰ䳑冃挟㦾૚᜖⸷ᕱ㎔怅ᯪ暷ࡈ㹸棉祽拆䕉㎙斴ⰷᅱ⧜䘅冓嘷罊㩻ࣇ຿挘猙䫄៫䩌啑⾗¹喓⏙杈Ɒ峑ղ猗ฺ୰场⽼喱₰潅ㅜ礷㝏ᅷ峒䖉˾㤲䩧数⿃ᆙ㜜碙དྷ甴⣋㎹勚䖓䋺ᖍா僂䢂垎⦪耙㼪汴⏬౰㭅榎㋵׻挡ᘑⱭ榓啄佹盲ቄ楮晽竧媔үᕬ吋ᘦ䲌姑㕪日䘳㬴烋㹵罖料䌛◇੨啙⩒囊⬪狉䟫㜴Ⳉ灺糐祰粯敚⫏昉⼀⣦ⱜ眉࣒犵叭䒺瓂㢏ય╰ఄ☙⮰傮ぬ柶ㅋᖴⓎ噶䃔֊挔䘁䪑杭䯠匹㺌媵篫♴㭌㱱烚㊉狽ᖵఔ喼ⵂ喵㸈䦵̪呷狍㔸⫙⡼檴嗧ન哑⸜妵㽏5↪൷峌⹶僐㖘䮐䔳䯝ᕮ⵿ᙹ㘪䖅ҫ橇䋌梶ು奦拳░⭼⑅Ⳳ傕㓊昙媓吶⫌年჌幠᫧֤㉿旊䬗Ὁ૪䃄䗳ݶࣈ䍲䪪喔ᬇᔷ⪧ᗙ⤨尹♤䭵ফ㲆Ӊ凌ዝ囟张旪ୋ䔳⼚夵⪻⭉෫泅ᓈ㎎嗬䖌᫶Զ狼ថ⻲嘭㻼䕵Ⲋ僴橉塽䫞ᦎ⬍喨殿ᚾ䩊婉⊼句璊徵勎㞺拚禃ݙ◪ዎ嘳⧚娅㗥㠵㕪凋ỏɹ㫖㥬粰唭˰笋⢪嫙⹪稵⛫ဦ潉敿救ᥲ⫥㗀歈឵⹺夭⃪䵵䞊卵⹏湳՚⵭૝啞狽啱伌健㥺稅䢊櫵濯ㅱᝓ䖇㌸稝⯱杁⮷ᐅ⿗Ᏽ罋▷ᵏ➳櫃當㳩ᗵ掵ᘇ䷖剕㍂啑煱犄⼒⦾˽࿈❜㨋倩ᒨ斛捎䒲珈摍箤೫㑂坺䥰䕼᙭ႛ呹俇擩⦿⭅㭓ੈᖪ牾⧴K䴅ᘟ⬃ᚍ⢈尭ⷺ病籋୵㷎ㅶ櫖啶㋍㗿拼䗇⧿᪱㍚絹㓭〴ˌŽ⛝疔ዯ嗶樹呷⸚嬖♊篹ċ煷ՋᎿᛈ祦窥喿䫯᜽ⷾ刜⭒絵䐋᭄Ґ䦱什妟૜廥䮓坮⨘坑ペ帕挋䟶䯋嵾ᭀᩳ᫪ㇼ瘏፦Ȿ嬹㣪窵᧊޷㿎㰵泓㶟竅啛歆ᔡ矾堉㙓㜵俳䵷䝏癹˘涆劸ᕨ班哃䬪儝㿔䂡䇳Ǧ⬀㭲๝綀᫯畦ப嗍倆娍㰺僕㊊瑔峊Ѱ⛄㦝᪶ණ猾埐澡匕㽚偵⃃玵͉嵲೅亯櫈喥特喨ૼ圝⮺洵ẋ洵绫慷绌喜䜏㗢殝哆伱圭㟬儹ᄊն婋䭵惌⥳䛔⤢氌埜Ⲓ廍㴊䜵氊瘉࿍⁴䋌嵧⳯╠᪓咕⩱უ㯊伭䌺⠴₈㶼峂ڐ欇甧獆囸潗ᵾ㩦忙▊V㇊፫⃓熍⌑㕋橍ᕫ⸐ፍ㒬恭庋䅗⪎僰狏兢㫼㕑ᩒ⚠⪁姦㉢䥕恪㈷嫎䱹櫄▍₺㗚䬉圸槖味㳦䒅䬻䘅姈圊⧙㶑ۍ喋歊㞿䤖幱㑌䴭㪺⋴᪋ୱ嫏㎊窮昆⮖吤濺圍Ⰴ咕⸋⹕予維䛔ⶂ㬏䖲犠嚬榷᪝㨦嚕⫝嶇劋䁼ુƚⲼ䴨⫰㘋ⵑ壭㯧৅䈺䵔溉㓰㧌䍼ゾ䷻歈⛍⭚嗑㞆瓵綺睔盉碻ᛉ玁朄嗧ᬸ嚼氉嵵㨔甡᫲⩗ى歲⻄捿㌣㔮䰔♭㓆刕䵼呅䃫㥕慉⑼䋈榅㫹ᦱ䮪͸溌嘃㮺䕭䱺♧⦋奻◖找ᛈ䴤媨㔲淙厑⿦䏭៪ᓔᖍ檲㳊䍮ᚨ丝ᬬ坤橮嬳⮪籭㲺㖷Ⓧ沺哋䭣ʾⷎ勘㕀滩幅⣦䦕硻䜺嚎惷竅க曍⸈宆呧⻥弓㜶䙵畻ㅶঌݱ勄䮎囒ⴽᨭ㔤桶录㑆岭䆊湗亏䝱㗌≾ᬆⷺ櫴㝌桿ᄕⶦ猙ฺ掊㊏狼䇐⮌ᚤ䵲⩔碀⢻ṋ㹪疕嚋勗緋ᓲ㽕涅᜗㗦婼㞆椙吞Ệ嫵崫᫗掉ჼໍ厈㫧丁氛㙧ⳁ呛㱆悥澻͕ⶍ᭼歖殐圅䔸᪲⛕ⷁ嘫⚆䙭睺㟷噭烼᭟䍹ᣍঋᩪ㟰ⲽ初⡚堕㓺䞵ណ㣶৅⮀ᓕⴣ᯶喧ຉ嶥⳪楍漺⣶⍤⺻ᇄ獠䌑禱ᮟ㙺渙岽ㆦ伍᧜棧䚍ヵ瓛⎘ᛋ痣ᯘ㙀⣖呖⫺孍ᖻ㉵宊Ḁ勆嶂ἠ么糎笴ᅳ᦯䒚殕硍媄Ⱨ渽滜䥿ᣪ☝欤⢓ౠŝƲ塞紸勤奍ᣬ㝵侣䴖㸶痙禌楍⣳㡖唍扻⑖徎㰻结ᮄ༔攰⫭Ւ沥屙㈼燹㇫ᩔ⮏⩹㻏ᶀ⫓㗡⭏㐱殥呧㌢巕㱜ᡵ᷈䭲监ᖟ㜅᷷勓㛎潳婔ブ渽࢒㋋ᄋ缰⧜垯㜰㤨卽㛇䧍婅⩜禽潲桗妉ⶆ㇀ᮚ曒ᷪ䘐㟓⾓ᅛ㔶䢍䁚懗箈僱緍杷皯ᶹ䮴㖉浱叇㒂䐥潋柶燒囼㥖㆙盯ⷝ⯝㙹沞怋⤶栮儺䖄箊ͽ䯐殒彼嵊㪉㕡汖変㎖繕ᙺ◖ऋ᛹旋⎅㚽െ櫦砈泭摽⫒掍琺Ɣ宊惶比䝧㛋ළ獙嗦檝傻Ⅾ坭֊⅖崍⧽糘䕵䊸浖ᨮ瑨溝嫊㚖羭絺௖笎Ṳ䳄殄㛓⸔媠ᙸ㋽剓⤮瀑။殕䃊ױ䳜庈⺨ⴧ毫ᑾ榥哓⟶喽囻䕕㬐痼㝑箝滃嵂䬴癒ࢭ屛⩖痽塚᫔㌋䧽嗆㭵愖䷾琇❹⫗ᮯ㷮潥Ὶ弶氳棶Ǖᶊ滸巃涸ص梧厓嚆啕㢪痖槌斺ⷀ⎙ᤄ㴲婖㖳ŏᾡ⬆耍㑺妗༈㣼ূހ滕ᶸ㊟㠆涭庯㯦䬩恛眶厉ᷴ㳅玒盯浣㨿⚽⧛埝㣎瑝恖瞌⓿巙ᎁ盥෧媤嗚毋忯⇎狽㻋⮖綋䗸䗙ঝ嫷畒嫚癨櫇媭⫼狝敻✗勈Ᏹ埖睶廙⴨檾瘊潅嬗㬾忙䤛⥶揎୷䷏浠狭᷀ᯗ㛻氓夣⥆娕惚櫆∊懰寔条䛏ⵢ婫矢⢗噋Ȿ箍尻夵㮋ࣲ࿁睸㻐Ḏஉ琵歷崻ゾ曝抛ޗ➉紴䷄އ⛥㸉娧睧浶序⒞劭⽛圖繌Ϻ歞潨ủ⵮抆瘹檢孷⯊涍侚⡔國嫷巛㾂ዸ庽㶱㔌桯垃㹶窝⍺ᾔ垌࿿❝⽾㻮嶗㯕眘湯岻㊾绥栛⽖㼋揽篇൦媰ก㪱⢏瀘屭⴮橭ౚ⟔↌៶竀⾂曁㶳㩥盾桫婕㉶乥Ⱥ砕䠈揱Ὴ⍻漗洣㫃盋澟屟⹞炝瀛ਕ狊俷埍ὡ廮冹窮围洙厪㶖䐣⮚倯孴㕷䳌ᆔ溣ᵦ欆皐澗巉㜚綍碛䶕〿䗵寖枊Ửᔮ㮇☖歀㻠挺䊭⸦Ṕ⹏偐翉ᾙộ浏㮛砚ܣ彟⪡倅ᡛ㐯ᗲ䂝㾑㻀㵭筏瓊ⷿ婀箾烎ペ柔㸍懵௉ᅬ⻤㶻㨣睯傷孽⺸綕䚃㒖㩠你描ྦྷ㫺吩Რ዁ツ埽㌫ĕ湚䍱ሹЈ⋬㵠伋ᥢ㫦௝щల၄ㅣज़㥂㈽਎曃␳᭹◝㷗Ⱅ癒浫ᄶᑄ曑䳰椥⁪↾䩗:⁌ᅃϤ೯䕷㩫㄄埱崬´Ҥạᛈ懔࠮⯶ᄷ殔ֹӣ䍐ڣ̧ἧŐយ敐㱷籵ȝ䀨彰翳ࡎ癌栰娿Ѧ梖ħ∟摽چ༔᭗P箁歉榨㾡呦索%∫栽嶿モං⦩掩⌿❨䪧按ἓ㌴Ⓝ嶀ᆤ亦䆲࿑浨ㅯ傚汮⇉Ⴏ㈿ହᅸ尹ଳ䣿↪೨擴ஆʀᥣ䖃稀ᄸᨫ廣㍥࠭⃹ᆒ↸ౠజᅐ⹠咡䑈⤌扸ৰ⺣㫆㆗㴩ౝ疨㗆㚲屮䑧䡹墥睲䧸晭ጂ☜䝧呫௨㝠ไ᱐ᦂ⠣̣ᬮ柫उ炑Ḙ䞒⇑ڎ⭈狸὞䍩故ↆụ妽繇ⰻЙ竲秴烫拥ኰ㐠ࠡᆠට䉪ྡ嵍ᆺ⁕ᆒК故࣎ᙃ㛃ڄ窮砀ᩔ㜨棡ེ亩⒬奮杔㦈竱檰孧嵳洽␨璂S凬瓡䱩༆䋩Ԡ݄⟀䩦✢䩠㉐卉䤊Ἲᷘ䭚⊪ᴄ㨨捽ᬰ溃㳦娴੘ᙎ࣮䳄⎬䩅౯⽤㤆㳁柀爝刐樿流叄椀㇈༐䣒䎿ǋ،㛒๸ሁ࣒ഥႩ⿤䂖๱恘᫥᪲Ṭ㪸挈Ⱀ㨡ᵡㆁᠢ洶ㄗ憼援㪎祗ⶌ㦈࣑箕ඕ⶯ა/杌㯢䣬喃湚枭䖮沣ᙝ㹗ၚªᔿ౤䋬㝽㬲䭃⢦滀漺昵ぇS澂捣欰ƾἎ坃Ձ斃璦䲗ߊ棧揅栧〣⁦ĀϿץֈ烈ა礱梷䟊吩樦ⲗ栨䃡ᇧྰ䊀ଘ猩剞ᾦ䅙ᩣ㨫焲塞ㆹ桺᣻垑毪ಥ䶮䖃䯧ၯ㤿剿䜼Ⲝ৤Ꮸ♐ˁᦷ殹ጩ綃汆܊奋慐⊌䈢ᎁ全⩒᫃僬⪩涨ᩇ缬⯥烨揃䓼嵕ࡲƪ䎡ᮂ㗧⨩伽䀱の䀡䀣〳ᐢ⢊Ꭲ♐低䇜௤渠ਲ਼᠁噮ਦ॔ᡴ⓺ᇢ䌲⚄㈱Ẳ㣠ҩ䓑㉆宮ᒽ氄㐥⓿ڂ䂠း丹᧲㕖ᤫಠ絒穭⥈ᥝ撞ᔍ㇯⁐ů䁠̠π᫰ܨ᠁⤢த␤攣⠢䈯႖⚰䱙 㔄篨ඳᑧణ¡䬳犂〿䦹ల➄䲂⻬ツ拤ኳ僆微撇ᦵઅᔉዂ㺊ሂ䱅Ấㄤ祉煅㇆楬崣ᥑ㊄ᓥチ፞ᅒ侅ᷪ㔠Ὁ慳拆䦠油煑⪑擺ঽ华⟥༮ߊ㙄攄፳扇⵬☧慞檌矇⨚ㇽ✶丕ᦺ㈨焑倳ᧇ䡸#ᆝ὜㓎䥉䁞扪㽮暼匡/䡈ᐻ᎐ǧ෪ȼ ᵳ穗ぺ匬絅ිڴ㳯專Ũ䊱᢬ɣ岤⤭䠳䴎▾䆡䷭᷾֠Ἐᦳڱ╭ጿቖ䲆徵ᆱ䊭净ǩ፵滸竔嵎䉜ປ݃婚ᲆ∣倲ƟǘȜȄᇏ卟Óठ㽬␦稧砳羌䞃沟Ś恚䚋ь烰Ҡ㗠湣䌢瘭༾⳥ᙅ㸴ŵ筫ᬙ壄㍠ু嶦櫥㵷㍐ಐᦤ㇠䐭棧ณᢰࠐ੹烓ᖆ括►䭔␴簢᧿⡠煾඙摨݈ເⱠᗁ䊦斾扏ᚈ湂妣⃪杓秋᣺㧌缌㛓獙㫯疺ሪ拘泣䃫₾晋Λᡜ଩忹悓愆夂㜺畔椦,䂉惛ⅴ䷈䘦㿘朿ⅅ矇ㅛƾↀ'泼瀉濾乛ì㯍㝒ډ䈸ᦨ㏧⛁伨Ʀ㌠ḹ皓㮁碠亸ᣥᒜ甇䧼㍸晪࿯ῦ㳸旰ྒྷኇ䚡䦾怡㰨瓷₊㍉䙉ෳᢊ㣬籈႔ᚆ曭ⶨ孕緥㯁䪎㎔复䱮ᢖ㡌秹棓䤡ⷮ▾䭒ຂូ妥㍪晥介Ổ໌繙䝈䔆㢃Ꮈ᭝悈泩姫ₛٕ㩿ᯓ汧䋒⸓揹矯㼠㭔皑搿科㎏柽亇ᬖ㓎߹汆碡⤡䰡栤ຍॼ噰玉秣亜⒮㴼耙怫䖜৮၃Ú五疚㦯㎘ឧ‰塰呢撥夫௰梴ʼ凸窔崙㦬偿䛴℗᷎㰨给眽ἇ彯宿猹溄晧㫿受䟈䐗ᥪྌઙ悽娆՘䔉〢檌➙䙟ፋ杠̝᯻凍℁欶搌䴭歒⊧沕䎺㸲ѽ䈏‡ؠㆄ㶌ᔠ濰ᓐ祧根梓䃴曫㷋簘ྃᆠ㍜㡡塝⺛峔稍ỹ႟榔䇡㷈珏㘛࠽ᑲ㡦敎咚嗛ⱻ䃜ಎ♃䖹Ỹ䑼⼆Α㹸ϥ䟡⼶㹏䴃磟纏捀ۃ淖ۜ矸’帲漕ẽ狻梖朌懼㏂६Ứ嶐穐తᦋ屧㗞盽眛㷑宼壞槧ዠ㎚⹫⠪⹙癝䱲杄⊈⿱䜗㔬哘䂦勠☍͡᜺⴬涒幗Ⳏ傣皶∮㩿濳⯅⹿ỉϐ簋瑖潟嗟⇶嘝ໝ䗙ᐺ߱繆㋱憡庍氶⺅璭೒瓅嫫㳛䜚㙽磐⁇㋮㚰◦䜊嚤婳⡀給摫些䎔扼硜䂖ଂ㕔А⮄ී氨㵆✞宝ㅭɍ撸㵑ࢌ峥㦩ୀô⿉䲷◨根嚳ဠ淬Կ楕溃⻃ᗑ␜⟡䶈岾㊨罁庫梜♏⟈岪ㆅ⣱᧮縞䛏侖᨝慹᠅揊眨Î噿ᓑ妙䵗䗍䰀囎ฤ堲募℅秕὚ᷚ滉㡐㷔䵴ᗤώ笂ⴿ梫嚇₅牫қ䍏ⴉᇶ禜紆兤᪝㶌⸄幣͊秽᳋䝉⹌ᕿⳒ֙⫵▼᣻៵⼌峵㰲筵瞽浛㺕᰹૶⿘୰懇㛽ᘰ㝓氉㰀櫵弭䰦㟔ᐾєᏲ⮄昉㴲㵞⹔ᮕ㽺ϵ䠦⽶⾀絿㣗疀䂈ᘊ䮊圊Ⲋ嶡嫒㺦瞣᭻ฮ㠉ήǒ坥㻀廕㳭ⷬ框ᴫ⼅癋޶巍኉㟷㷅ྛ昈⭥坽ⲹゑㄠῑ拫⊷廌䩽竜֖嫠㗵Ⱎᙣ⹢对㴪爡宋ᔋ烏،⋘余歨⻸䮈垯⴩倉㉚炅之孶䤕❿௴䯈㙑㦱நé⾨巂㥂栱䚹䇇䒵宸┍㐪ऋঠ㍊ᙕ椭⌣㯼枵彋ဠ 㖑༤䏰ʦ漉恳ጇᄭ罾ݫΚ⌀තᏤ䪀溭⁩淠ᰭ䘃䡗䊭䄻ᇗ΁侢ค᭴Ǒ䲠ͣ㣦翩煋矧㼮㼹懔᪦䜞ය⮠⠁ೱ幢暄犐㰠⣡९ᑺ凑坤⛸䷾献Ⴜ⃘䆠܂ڌठ伱ឣ䮺₣ွLa灜圤⊊ڑ৲᫠฀ᠡ䫱䮼Ἡ吤噎঩䄘暄リߓ㎆涭䝳๖ᑯ᩠勓ᎄ哿චጭ曶ₙ寄ቔ毰ᙰᲱ䫲ᑸ燶䢊㓧㬃ᯡ㞃⇩庠ଘᇤ㎨圱湂哻ㄥ焣✈撍ᮥ䅼䱣炒४А⁻ፖ暌搠姕吥⠬处䁅㜼淹墓㕠ᦙ尃炦ᾭ峹懕ஔ曬⷏ᮏ⟘瓕夫㲥唬⁐♷ᒏ⬸墫殚⓸冣ᰙ㛚滦䝓㒜ӌཋ᱇棬☡〨庈ቕⶹ‫㚼濽ᦓ㳨笭喓烰乀䛸ṝ揘㜝ᗐᢵ緤汭ẅ㔦栩䧻㐡Ϡ䲺稧䮈曰ⷶ宖䃆湹岩ಬ愭矰䗖㉓啦ⷖ儬塏瘏宊ሌ滍娩Ʀ硥䑣㳦㮏⻼༠㮐擬ḃ宺䇣˞ԫ㌨桱惻匆䤌凿⣜䰡盻吩孏㞪潭徛㓩㐍嫻ᗖ殏䇿䥕綊໳㬗⁶䟑漞᳠ဘ揍籛ⲗ瓎⾧叜䞕༄榶⭠❙濓姧㏈༽媨ʗ伱৻㷝䮏䈹ᷟ寊䂊湍嫇㉪燍浛冔̌᧺ሤ䄹伟඿ᬶჵ澓幢搪˱檀绗ኌㇼ 㞋ᓨ淛它㜾渵岻ㅎ瓍䣋燉㰡఩䨤㐾䨯灿䤓䘯䳄ஈ⡂晸敻妗⑃㚥漮➍≑ш⣕ᅳ℣嬔߈࢙箰ᤗ徣ϻߐ渺ἐ⑽⁷偳氣巺̾灴㦀䕳㌍Ⴅἣᐭ㄄㷬篒砀ć帩®氽絻牆完嗻币㞘滯䑭₶y滨屒㳾愠㈶亗㣀滹珑㮊✟ᶼ䤝瞎涑ỹΎ缽叻⋗ᖍ䱽఩0尻嶯㮾䅒⃳ᱼ㌲ཤ㿛暝ᝬ揽緛侗㉅ᷚ筡✞ൗⰏ㪖怭盛湛栌߾↉瀵漛巵灆矢渓嶩澞榝搛删䌏滼᧝ᾎ漁ᷙ筮眆惛够㋞捄᥃縇㓮緻䲭徕䥨ᶴ笠ǅㄢ戥ሣᐤ怽⁤䁒䅲Ʉࠖ㏀՝節穱䚢ᓿ䐥㒟䨺㷥㮻㞓എᴷ⼞碠㌛⠗哏㳾燻℞䈉ᘸȅ౩妟㦖癇ܧ婖嚆狽翖儾伎傗⃐偛泪ᶭƘහ⺛槖ᘌ氥৙玆Ἁ硘Öᅉϗ奯㠜ٰ⤧߁㌏唢刮ĥỲ䑘ჰ₃涝婻㌾瀄ʛ欗㯣⑚䀣ᐭ砪㷯ღ㟽Ǉ妱䛊Ԡⲻ妗瀾毽ᅑޙ⼕ϛ府๦ৗ夏㐦揚弧摌䚣ɚ炛қ䞔␙⎂䠀洟快㉁櫿㢧⭗䴛ᗆ䢒侈⁞偣㹹眄Ὀ㵰璈ᵣ宧愮਽㱙䟕儇∂瀪箺䃀ŦƯ㧜ẽ捧⌮㘢婚㒜ण懵␀䣮འ䄸㴩ઁ硄㺧Ͱ怍䱙⟘दỿヤ䤜⠌Ṙ㶷㿱淰ڧ漯猏囼懓➐ሆἤ䟉杢ᵿ屒㏑礫↞哱ㄿ凾燼㤟䇾⇡߉໻濄㼬Ł歃咧繇Ծ⳿咝+凬䚞䟗ↅ漨ɔஈ܍敀祦㈏೸ȿᄑ⇧揕ࡊ໴᳌㻈焠᭣䆛ᤗ䘽䉡䟖㸠汌帓Ꮉ⁳洘㡷㲞欭掛䲜᜼䉘刦ऐ䛧㪫䟨ⶑ⏳䚟㜱烩敇爗ℛ幢並䀻搪ќ䞸š⎠Ό࡜૱猬㈠䃀㔡怪ĭ䧡⏖Ⴄ©Ē㫬ߩ渠᐀䅮㧃՘犙+E䀭愂俣̒㮂๸ٳ毃ᒯᵁ䬢⻖⺝滶⦲愗๠或᭎㷏僰ڧ㋗玌䆡捛㔎⼈ᶪ<籱౤6৘܍案吡⡬㑛䅛㨭䐺灖怲慇ȏلঠᯤᠠ拠搠怢ᯕ㞕బ䕇⃍䂝ưӏ撤٠㘨㷁⟠塱⚗&⁉碏怳怽䁠є٠ᝰ■぀⌨ᑚ䚐儔娙㐑Ĝ❇>ʢΆౄᯣ竮搣㴢㚟嘻扗j纆惸䎐ʢϜփ殇⭰池㭝皓㮔乔炛ೖ恴戦㫡໔Ꮃ技㓯⎡䦢俟箌槬䀫⟒⁛湪愰৲ᘁ䓣瓮疽ⵦ䃛洎㠩偢查之᱖㳔Ϲ曬ᅀ潠涾ⴧ䂒启Ȥ珙ᄉ᳎㧶ॼ恓买ㄸ啮᧾䚙㞜汜㐄亗佛Ố䘔眤Ӡ㜫ဠ禼㾁⢦☼㨓㐋ƌ䦀崣䙢瑪秭䍻乖䶌盻劙㾏࡜Fߔ仙ῲ弬ౠࢫ畇㎯٭⣙冖ᒟ簤࠶❾倒᱊㣂罴൳擇൯堠՟抯ᔌ䀸収᠊侓↊㨴耜ᶳ傷愠᪠啙ও挌◱吤ऋ丶⊎㱔瘠ᣳ䏧煆ጡᵘ叒尤仠价⟘争汲墂秥玿ᙰൎ᤼䣛䀦⌛䣹䰚㣢㝏䂿۔ˁ樠ഷ厮垯懾㦚䔝昙䰋㮺佌Eިী㫑⽮⿢Ⱖ␩羐ᨺௌÊ⃣⍑㺄瑌ᖳ撷ᅮ䮿㥞熙⤳扑C⣘៧什ࠂ㈹樐ᬧॏ汽ӟᦑᔛᘏ௑ᯄ煏䆀ۊ硵犴๷勎犽勘⪔暞☕⯥្仸嵩㴴獅祳䣻⫎Ⴢ㕚⦝甤⼊䰝❒Ǵ庉㳨緅绳侧❮ٿܢᦗ焚伄ḗ᭞⽼巙҂筕竫摰㭏䒵䲺焫猈䗥Ꮧႀㄧ氭弃妴ଋ砛ⓏⱿध㖑⬊䨋偌埃⼘岈㭊翵穨⫇兎捾竞㶞⬀㗲叙᠏⸡彪㼺綑睳媷䭎獿ⵘ⶛匘໭⸅坲盶崨壺糎抵巷䬇筼䵙妔㬃嶎ᰚ⭪ᄊ拢䄒纖朋憳㊎䖿䌤㆗㮑痪⯞堉⼸岭㪴筵恫䯷ǎዣ姝熞ግ嗨ᰟ悀澦岝㪴繅抋傧⧏⟠ൟ䎑䤑ฃ㇥埈澽ᴄ烦绦漫殻〖㮎様厞㌟ช㑣埌矙ഋ㿆煥硭堠⌱ᓼ⃽ᯝ揌م尟ᜳ皋䅒㪚硅瑳敷ㆎ㕿磙続朓嗤ᮥហ滙崫㱴筅瑻摗঎ヽ嵣檓ᜆ㗼害✪漇䵋㲔狍牸嫗屏瘎猿㧑㜉о毸眦潖ĳ㺳㖽狉掷×ဢ桡Ვ✆渍Ꮒ某ƛ䵓㹡˭掫寷㺏㧂㧞箑欗䷧宾垡澞弧㨺耕翻呗䅯ዿ狺䞛ᜈ樜容㯨渽ᴉ㹮碅瑀ㆷ䷎㢍䯝垛ㆷᷫ悜睦澩ᓏ㸾簲Ȩᗗ੖嗿㤿澐省䨌咇㟬澡弗㾖礭淛惗式㻼寘ޞ漚◨审矽⾿岯㶦絕罻糷䖏叽ᛛ侚嬁㸚毅㰘⻕嵗⥞眕摣店张׽º䄟玚弘を惥滮潻㼀籞癇ఠᐾ瀡傛垑㼁巵篶㝗漧巿㲎絅珛増╏矼緛㾕欓瘘㮽➱漁屯㮮畝硄 ᗎ䁠䂜掖ȓ⸛䷼ဘẩ᳌㱖秾箱丯吿杼˻樯⬶䗷䰎⏒Ἒ溭尪簵瑋硷柏ᅿ⋛崮ᗡ塤垤ị˛㣪缝戴ॷ劐姯㬢㖜⬗ᘒ䲃ྌ滛怒㸼罵枫疯ᛎ癟㧛綐戜ⷭު࿀湣庸稑籝扛䜇‏毼౤溕ざᡜ㯙૿†㽋㼁畨淳曡⓯散㵝撠ഌ䁟珀杁乩Φ㲬盤Ы䮛᠀ᩣ䃜⚑攛᧯玱嬸œ὆㩑ஹ罓畀⯮ⷀ歙ිᎊ娄灶佤䈏᱖䀌甥篤ᐇ߮掿窞甞㴏古琁杯佧ᷜ᰼翈ᢓ甇㡀㻣㊚欢匌㷺㐝ᄟ䝟ⵏ㧻㓃撍瀗䊎导㯍洟▚㡏nើ⿸伲ⵙ热燻犀唾〠䋛֐២ᗦ傍࿜ᆔ㶖㾪犆Ỉ↯ぱ癞䢞疞㈃䋡Ⰲ⁥⿼㵎䠙糽燧執㫏ؚ岝̜欕ᜍ䞨⾾ᾤ帛㤞瑝柛崯¿幟秞䎜戔ᐔ㰝俲濬浻矅قᆟ౯ឧ㏽瓛⎓冕槿刴侾佔䀑㸔烄㦇缃岾憽ठ䚟摨同㏲俹䀳ḍթ瓢ệ爇᪾妿檛暜†娔⡂杍Ẏ滶㾉硳竓勏ᇖ㵞᭟嚒洐㐏➹俺忛ᶬ缰୓犓搇⍿掽ݚ些㐱㏶➹恹䡐⁢䀼篈᤽罯奮Ӝ䦞ᗖ☏⿆工恸煠㹰㻃兪笇廗炾扟䉘毌ค帐␲恹㙎㱥壷⌻纳乣坡㽞勚ސؓ瘙ࠂ༽漢㸂稦羃炋硗⠏ᣟᓜ䶖娘䯺柰᣶ǝ㹲礁筫栧伯䙿▿ᦚࠩଃ᏿叙杹䦣ᶰϩ珫惇侨ᣮ䖡捚ଝ⨔Ⰵ➩⿕Ỹ䉴禵睋绰ㆇ㙀嵜潘甘帎姰栃⼦廭㷎絢痹璇瓯Ǯ፞䧢䴗洟Ⰵ堎䣶徇Ὄ筼登玓喏牾㻞⬣㺐縣秣␪␊彝ǎӢ箼紲䪬劾 Ⓧ穂⋪ཨௌᛐ緾桿徝ҧ̗ᴆ㈟⼺渻汲屭瑨ᾇ墏剮ঢ়⸔冞尽㔕毃矤䮼ᶁ缟㶀ᩳ偷޿機ẙ㌕ଆᘏɝ༩⻩䏷㩑窫捗䭷ି᱌ᆙ多欏揩䟼⿍瀘岌ࢊ箲Ԙ≏坡䣜忙玛丛巨倁㝘忱㹐翥竓疧喷ʎở㍚榟缓䏢⠔㟩Ά㶾ݩ焧綷巏Ჾ㷟㦛㔯渟䯰矡⾮䅧㱴缵絘榤┏ㅿ⦼枚㔟ᘞ㰌㷒枍ὋỊ紉眛漓宇熿悝佚漒ᨇ柾瞳⾳῭㺥竕獙榇线ׯ㾽㥚唒娚簔氅῵ㆀ翇㰭玦漯䜨⑟⇞㟟छ䐓ࠖ、᯵徙㿜㻣禣泽䄧㐡▝婘ሟ㨑珦䟶濏Ὀ粜硺ؓ惧䬷䰏პ㋝ঔ؟ᗵ䟶 幄籘緞珧泈弿㏠惝ᆟ㈝丒䏸倇矔Ṛ忰纳琳筳岿ゾ汜篤溝崊槽㞴㝩漲㱒笀ӫ筯宏嵟㛟杜猘㐚๏ៈ枣幜䌮磓繳滇檇৾勜ᴜ㔔␮㰂埗Έ晜紘䍵簗柯嬏ぞ㯜̛欝帅姯㎰弧廭㽬磕睓牏䷏置㆜Ფ⺝紛ȵ矉㞋ẖ續籾維札啿᫟ϣᄛ昞ช盩。悅㾰夔䐒畩湗氛㖱㔜溛ᾘஈ䟺䟇倈⿨緜纘㟼琇纯婟⧜㤙ฐ匏埢ஶἢ㻸粘罭甫璏环㡿ൾܞ丝᠁緵ߡ眢澥縶紮经癯剿≿慜㶝吒吐儇璈❔怖绯㱛秇揳槿噾沱甜帘䘫䯭澳‗㾷≝縵瓢ಗ疿᜗ዜ弙暘琋矢垲柾㸡縊礳㋛獷徿ゟⶾ̘漜ఘ簞石澇倁籥筝男挏総⤗娽ᱤ㚜瘕硋垽怢₷沎܀טଠ㆟ⶎᘜ⬢暗2怂「㾻亭绅簁瀻憸䐯冕䴜䎜渑弎Ё枨濰Ǆ㼤䐙ࠒ۰᷀狞㒿㤹ဖ‑ሃᯁ㿓㻽廫筁瘍熏峿⹞ஞ㘞⸜⸉䐚瀝㽝绉㷜ὗ獝罫䚿粟恜⥾倖殕弑᏾翄〛紡᳟繟抳均⡰瀣侧䤙㨘䷫翂笤὚細缋罗挫斫掻滟扻櫟瀃濽樠Ꮯ柏湝惇沏樘Վ曨ڟ恃泝渟期掷揿悓澷星梸ଟ濸怶枳扠ಅ䭄ྦྷ惯握曒ࡠᝡ斷慌ݟ栟潧捏揷泟渕渠ᘃ拗枻氠ᬝ敇淟每棿懗朠᪉浕攳漠ᵫ澉栲൝柨ҟ洯潈浝撛撟柨ນ澉波Ô઺൝末拢࿙澉涳捈߽杅浝榳澉杩捈ࣛ浝梀ᄠtˀᰲܴจҀḇ浝斀᷁満ᒟ澀დ暩浝月௔൝淠ڀᆀፃจ฀ᒟ濤搀ᛂڀᰐⵝ歈歲ව᧥漳悗梠ᓻ掏暳暗曫榿悇曤௻沇柫朏扳改攗手文欗掇栏敛测樗泳房搯昿泛樿政滛瀇欿愯搷抙梿暿抿沛悯檋濘溛洷潙斯橝椳懓拿滍溷滿慪楠ᱠỪභ曝榠ኧ朰懎䩐ᵠὪ淠ඖ撤ş来淨棐῾泐ᄕ潟怠ᨠᖻ恻曏憫懏惟楇椠ᛠṇ昝拣柠Ⴍ柗梟澉檇澉樌ͤ浝湸ؠൂ޵浝攽撟挀ἄ߀ḑ洰ᦏ梠Რἧ掦滐ᶹ憠ῠᖠṯ欳䨨ᒂཪ梀ᶱ洑戟漻搤漨ᔑ扰䭠Ჵ瀟惧擟憫某᪫椝洫撐ၻ旟桨Ꮰᯰᖐᥝ戄杂䗣栨ᚷ択摰䎭挟您ተ䩯柿涠ᇎ䪨ឈα沥仢ԠˢːჃ殧懢࿨᝷滯执槯殏慧揃柯曷恏搓杠᠓涨ᣠᠫ段泧戫楏渫柺Ԡπñ搉濢䍢(ⱗ棧樍潏慗湴՗摇捗濐ᠠᑨᾨቨᵣ氳漋湻悏曓抷悟推ҟ懈浀Ế擈櫀ᒟ扵撟溹樀ᇲྉ構橀ᴙ浝抪ीჀ‐ኟ揂潒ӄ྾ߙ澶戈ᴸ݈拳໲้殃暯拾淠ǲռټِ୧⼰ຸΌ戸᫄淘٬Ǳ朠´иǖ搌ଆ梸ᙼ沾朰᪳挓搉澏沰ᷲഏ澳憰ᨥ愗溇樏惲ްᎹ朗瀏想歋攇渗晰᳋瀗愿数ᰇ捰ጿ毋滹惰ᕀᗋ沿扙櫰ᳰ᢬ৰᗸᎸ Ư櫙戳擇撂Ǿ漙標毇急梬Х櫸Џ瀈ղŘ枘ሗ楘ᶍШᆽ榷汈៓殷曨ᔨᛒ௨ῨᲥ䤚ܚٷ撨ᣯ旣ࢸկ歷擥淐ᓈᠠឨᐽ恨ᄈᇠᄠᑻ橨ᤈᯟ欠᝕愳浕殯栝悽椸ᚥ搰ᆅ殴濃ྉ撈࠾浝揱樆最ႈԐᰲ؀ᙿ樈ᐧ朠रᕩ椸ᢩҟ新ႀᦀú༤᤹湤ᮗ澉添槀᪯浝撈ǫ椸ᕄფጸቑ氿樸ᄸተ擄ύ梳潒༉書ṧ滻意旻揸៻柸ᱳ戏榇湘ᙘᑰጘ᭛氿惛樿拋昿椿棘ᨯ揋棘᤯梋振様ᭀ᱓欯懰ᆿ抯椏悋愪ǹ澿桿揰ḝ洽枤᠋櫿朧战Ꮦ氤ᔤቯ搘ស滨ᐤ挴ᆈ曱揶慨瀔控懽⬚˯治桧慨ǯ棷渉揯欵濯捧潈ᦨὠᶝ推ᚃ櫈ᰫ恗懈᳏披惠ἤᙗ挃棏棴ᦈዏ損悐ፇ澻枈ᗠẤᛗ挠ጽ榠᪘᷄ྤᬳ撟晀Ế浘椸ᒹ检᭳检፿撟汄ᰐᴤ߀ῤᵝ橄ᨀዄဲߔᣰᵔᝄፃԸᢽ瀈ᶸᵝ拢Ԡ൘уܸከ滄ኗ悰ត杙濘ᔏ涗毸ភ濸Ἇ桘ᲄᚄᩘၰជ浛扰ᴇ搗歘ḿ栯歹浰ᄄၓ攄ᛘᒋ撿梯术淘ᨄᯘḄ᧻慌ςƵ悷水ᦐᴽ月ᗓ息淍溴᷿愨ᵐ᭪涴ᱬᔻ捃̠ӂࢸ२π୤ǘ༄٠ᖣ氆歬ᕨìᅨӬᰟ楴ᣈዴᯐዟ槏毴᫗汗族授ᙨሴᖤᥨᶆ橀ᒟ悈ӄؐᒀ⠿晄ᆠЧ戀ᰲૐ枤ᾉ榲໊⃔ڎு技ᡄ᧔ᜳ柱栐Ế捞滾ࣟ䂀Ꮟ䦀੨ש氛消Ñ比ᄙ游ጌᯔ᪙捀Ეጐ瀀ᩀᐌᬸᝫ澔Ἐᆷ洮滬Ὤᣬᚩ憅敐ᙯ檧斖樼᧬ᑕ游怶扟憴ᇼ慷淧Ⲽ᪝治杧柬ᵴ᳈ᦻ桌Აᚫ淠ῴᢤᾈᏏ憤ቔᰝ悟抌ᰀ᫔ጟ恞棄ᜌ᳄ᓼύ樑澮ಪԬ昲ఐᗤο梆枔Ꮃ䒠ᝨឩ憟栒ࣥ挣殟殅澟欳䆼ᕬᛂक़௠H᨟愻惜ᗐ჈ᚻ殼᫴᳠ᑌṌቼᄝ晼ᢐᅌᮬᕌợ敨ᛂŀᾉ橺ҌᰲೌᦔᴠΜᷱ撢بᆜᤤᥨ▴೔ࣀ᧤ቄ៘ႀᴠ౤ḰỈۤᔸ൝悊ཪߨ໘ສྉ掘ཤፃ8ᔢᰢᵾ悊౾愋櫔᎘Ô⹽悢ፃࣞ溢ᠰᖢᆏ濼᥌⡜ᄴᑐᗣл拜᤼ᩬᴼፐႣ惜Ქ䕤滸ʼᓂ暼ᢄ惢᪍朕憨ግ朤၌ᗜ᡼ᒤṼኤነᚤᲤ᩻毠៟濠ᵼᗤᚌᵬᤠ਩浝浘᣼ᮙ樌ᓼᛄᐼ᱐Ꭶ曢Ꮍ攼ᰘጼᬳ䧂ᚍ恠Ổ折ǺӢᘶ楟汩⊘Ǣಂᵥ榼ṌⶼỜባ捴ᇭ恼ᶈᔠᰃ柢῜៴᱔ᙂᲜ᱀ἔ໔ᡱ෼አǼỀᒟ漈؞潂ᓪ඙浝洆݂ὄᴲቑ懈漟潂አ࿀ြၜᛂᙢᎦ概ᔠංᗂᕢᏂ።ᬳ䎲ឲႂᰲࢀᷠ࠲ˬᚎ慲ᅐ槢ᗷ淢ᚐᔃ毜ᏴᏜᡂᏀ᷏悜ᅼᐂᩔᅂᨖ捔ᖨ杔ṲᖜኔეỔᘐᦙ沌ူᓔ‌჻梠ౢᡐὨၥ擽⭲Ḩᶤᙬ၆曒૒ᴟ殠ᆘᥬ昤Ṡᆂࢀ្ᒻ枂ᬤῬᓲᐠᩌ᱌Ỡᩌᨂቌᆐᡫ氂၀ᨴᶈউ栂፼ញ浝搸᭄ሌ᳄᠒ኔᘜᤸៈߊलႲᵬ᥹棂ᒔዼᰰᝤ ᤀᾉ怢᫤፥技ᚢᆠƢᏆ檢ᒤສអ ᾕ樀ᒈִ愀Ⴊੀᡪᘠ౪ᱤ፨Ἰ᫸ዻ揇撰ᐄᯄἔῄᨔᢄᐔᴗ栔Ⴗ憹漗怿氬ᵘᖄṰᎄ὘Ṱᔬჰዘሄ᭰Ộṓ朄ḷ抬Ḑᬔ᦬ᒘ᪸άᔒᗙ朒Ꮩ扶ಸ႙椙欷懋惀ᗘᆙ搿涙慰ᰯ殙杰ᑨଙ拎䴛懸ᖬ჊ᢌཙ栥滎扐䡛檨扛春洬ᄧ樛濹戌怩滹旌ഄሊᜠԧ晙氼榲შ᪠ᯒᔛ淜曒႕浢Ṭᇨጟ抒ᜨႺᶠೄ棜Შᬳ䲒ኺ᯴櫜ᯬᄂᓽ枼ᴂᯢᬂᦒᮈ᩼ᡔቂᤒላ敼᎐ၒᛂ౏䒟楤ᛇ撽氀ᘌ᫛擂᳼ỺፃÂᜀፖी ᾢᬈªᨀ᾿怨Ἰᨺ᳒ᩎ䦺ᵤ洺ၭ懒Ꮞ擲՚᪺ᱷ栜ᚺḤ᦮拚Ꮊᗢᆒᱻ悤᫏曲ធṺ၂ᩂṨṂᶐ᪜ ᰲŴǔᲣ捅撟斴ࡊǱ怰ᑤူ὘൬౤᫐欅杌ᚲᰲкԀᜠ඀፤ࠚဦᴚᾉ澀ᯠĲᰒḈዺဪ᝺᥿乪᠄ჺ៸毌ᒈ˪౤္沦᪦ᕂẪ᫱暦ፘಪژἪᨰᦚዤᐢᒟ淺ᵾ椪ᴌ᧺῔ጪḔᵒᄦᩒ᭺Ṁؠæᛂ̴ດ᫦᧧歒᫂ᑜኅ桯惱橮૨Ⴔ᠘ᆂΦᆧ檂ᚮ案ᇽ⛘ழᚒᛜᱏ沈ᷧ摺ᾨ᎒ṇ拠ᇲῚ᥺ᴈ῟悦注ჺᝁ慄ᚠˢ͈Є汤Ꭲᶚፃې殦ᆠ̄સ析ᒢᜎ撆ᶼ拌᫔ቒ᝜ᴠ͈ϔ᭄᭦ዘថᥱ抣海拑最Ᏻ泀ᝌጄ࿌Аᷱ斔ῤ滌᫴櫺ᭀᚔᡢ၇⃒ᚽ擒ᇿ林䍆ቬỒᬺ᧒ᆂֶ᭜ၼӬ᭱抆ᅆᯮ梒ᓲউ昌P⩦᧚ჲᷚᴫ毚᫲ᜂዲᓗ梚ᗲḂኚᴒᵼႂ⩡栲Ẍ᪤毶῰收ᖆᶠා䎲ൄ昰ᦜ࠸ᑒኔ᝿拔ᾉ戩櫤Ἷ昰ፐ櫆攪ᬌᵦῊᣀᙒ᪌ᦆᛂ۔ფዦူ᝿昆ᥒᐚ᪖᧳擦ᙿ欪ථ樀Ὼᡦᥪệ晚᯦ᷓ擽╶Ἔᵬ୶ᶟ橃殶὚ᢠȖቶᩦᲥ䓬ᐴ཯楽拢ᷨ樮ᭆ᷒ྂ჆ᔂኈ᫶ᛟ扺ἂᱨỶᘂᲚ᥌᯲ᚚፌ⒩濖გᶒÀ⪢ᣱ暠ీɾ抺᧦ᮀຖᖨ朄഑زᥖᐆᩆ洪ᳮᾉ湦᛼Ẫᨮὦᒀᝮᖦᯌူᐈ࿮ᣔᝡ殔Ổᅮᚦᗔ᱒ᓳ晎፬ၹ潔ᶀ᭎ᵎᵾ棞滊⽨ݎᰲ༂ҟ浸ᑖῪȲᘶថᨼᒔጦᗦၖᴶ枈͈਒Ჟ溲ᑢṚᆶ᦯䴮ẅ湜ᤨᯂᛒĎᡶᆍ浄浲ᮕ泩揬ᗚᇜᏢᒮᩇ拶Ỳᙌ᰾᦮ᒜᶮᶅ戋戎ᥔቀᡤᗹ汤በD౤ᾚᚠचᧀ፤ଘ޹橎ᰲ࢈Ζ淁懜森ፃܤβΏ攢᡾ᖦᘐᐜ὎ᙦჄᷦᬰᲗ旇攔ᶊᦳ惪ኰᨹ挏悄။涰ᑘḏ澰ᰏ栬ᱰᬘᩰῪᘬᥰ᱊ᾄᩊᬬἿ梔ᕊ᢬ደ᫘ᭊ៘᛾᫸ചᕛ潖᡼ÿ时ᗙ搎Ḵᣒᱜ᳝搎ᥐၲ᱆ጎᒒᐎ᱆渂ⅽ憣溂ᇽ⨤⩮5晈ჷ晧擷效ἓ捈ᦘ݈ኻ潆᡼ᣆᙏ榃楗桇怸᳴‎ᦒ᧭毧漫槴ᰡᶒῚỆᨾኮᷲᷞᵺẚᦎᓦᇌ懔惵昲ဪ$ʾᚎ࿤ডថ၆ᠸᨚވঌǈক敾ᚓ梸౤Ấ⁖Ԣᆔᦚ፮᝜ᓡ᛺ዮ᭾Ḫጐ悶᫺ᕪᠼᬖᡬᝮ斞ፚᬣ檞ᑲᰆ桁ᅩ曊ዑ明᭩楁ᄞᮓ揈ཷ橧旯欞ቴᕧ晴ḓ渞ᮺἮၺᵗ栾᫠ᱼሾᾒᮒᗆ὇涤ᴾᭁᬾᆚ᫄ᇇ捪᥈᷄ᬔ᷻檰ᒇ渠ଏ昔ᖰᡳ掰ᘏ托᧪ᮇ淪ᅘᆄጇ招桊ᄬᯊሯ敞᜿慊ἬᏘἄኛ潞᪬Ჯ溬Ꮚᬕ橒য折Ꭿ憁ᤛ摀ঘᅂ伷殊ᆌྊ᎘ᤊၛ樥挊ᔗ殶எᎭ憁ᲞᎶᡲ᜺ከᆁỡ恦႒᫬ᆂʷ橈ၴṈᑴᗃ拷戞ỷ桏搞Ꮠᚐᐫ挡ᘾᜡᒁẐᚱ᪁ᔾᬈၦ᥂ᒶᶎὝ殁᳾ᾁዞᖗ攁᧾ዪ᷾ሁ᯾ḁ᪄ᾇ揪ᱞሬፘἇ測ᘇ慞ᘱ፞ᙊΉ椱ᬄᜱጱᛰὓ泞ᢱ႘ᲱᶬᥑᲷ歑ᦊᶱᾏ涘Ἲѱṛ棙椘ს搬ᬘṱ១ẟ掦曱ᥢ፱ቁ᝱ᯡ恦ሮᏠຣ條椮ᱩ⩿檒ᥞ棁ᅈ᳾᫁᫷樞Ṵᧁ᠎ᤂᏁᦈេᑼᑔႚ᪐ႁḾዊᅻ椳撩ᦁᦎᏡᫍ涏槄ᬞዑᴑ᜔ốሔᡳ榰ᒄỪῑᐁᡰᡉ᳌ᒑᩞኑṞ᤬ᥞᦑᵞ᎑ᓰኬᾑᏘᝊ᫑ᷘ؊ᴢ氊។۞ሞᗞᖮẩᇊỾ࿙朊࢙櫞Ⴞၐᚶ႞Ꮦ柉ᵱጺ᭱ាᓲ߉Ꮢᯤឹ桼ਚᳱ፲ጟ洉ᤚ༟拃攞ᓁ᥈ᮩᯱᘞᜮᰞႮᩩሾ᫆ᇟ戂Ắᄒἑ᪚ᵌẬ旡᲎᪔ᏺ᜶ၢბ᱘શὸᩢᘺᡥ戉ᬤଉᴩᎉᬩញᢠࢀᨉᨚὢἺନᜉᷧ⇾൹ᐉᇱᴞ᳁ᱴᏱႋ柱ᅴᑩᾺᙇ汑ᜡᄹᘠ᧟洹ᲁᬹᴒᎤឬᨑẚᛲුᒟ擎Ḅ枚᝿敂ᄜ׎᭄ఖ潾ᵪ᣾ἰỸᇩᇫ早ᇾᏩᱱ᫪᏾ᰔᡉ៑ሩေᨬᅉᨇ构ᆑ᭰ᖑ Ⴟ懘ទፊ᧘᳉᧩჊᮱Იᔈ᧙月ᘑጛ斘ჸᮘ។྘ᔹ捘఩ᑞᵚߞűᇂᕹ᧐᡹᭚᠖᭹ᴥ᏾怶曎ჩ፹፭斉ჹᱧ擹 ᫹ᵧ懁᰹ᡑዽ揹ᷜᩑၙᕩᅩኁᅨᣇ曓柉႟斉ጲḘѾᗚ൹ᕤᙖɖᰰၚᔘȸઢᱠ෥ᧀ᥎ᇮᨈỘҟ泩ᑢᓑ᧙ẗ拉ᤁᯙᳪᯩᜁῩ᮰ኄာ᠁ᩉ៪ᬇ晞ᦙიᶙ᳘ᭉጿ楊ớ浊ᪿ擞ᚬᷙ៉ᕛ歰ᶸܤධᖅ᳊ላ步ᴸṖ檥ፂ䖅៞ẉ៦᷍憥ᑆᥜᢴᬳ䊥ᓤỡ懞ᘞ流ᷨ浿槞ựᖥ᠉Ꭹᮥềᇷ旁ሹቩᱥ២៹᩺ៜᡙᅑᨙᕥሒᵔኖ὿梪ᒇ湒Ḝᆿ揖ᓦ᠏恄ፙᬪᴱ擥ῢ䩾ᯖፃ֖ᅒᥡᲪ͒៝消෠ಪݵ᝜ᛵᲅ侮ᘠ௤Ḇᨑ恅႖ᯤᷤኀᯤᙵᨀሸǱ恚ḈՕᖶ樀ፈȖᾪተ棕ᘄଠહᑇ查Ḓᒩፈྜ᭮ᙿ揵ᠸᏕኘ಴ۮᜄ߶渒ἜᵵኪᇌḚፃਢᤈ࠸ᮀᮾᅖၚḦᔕᜇ梕ᣖị淁毥ሕᖠߤᦎ᫳悂ⱅថ᪖ᰚᲶᆹṅẴԠରఀ৲Ő昵᩠ˈ໩ᨈੳ播᫊ᶸ֌ᢟ滞᥿榭᎖毁漊ཿ殭ზễ ƭዛ毻淩ដᬔᮗ杅ᰏ柾—ᓊၬᄩᏖ播ᑁᅜἣ毡搵Ὢ棛戵ᚩᨿ椞᣹ᔵỸ္᛹ᐹẒᨡᑥ᝴ቑႡᢁẵ᨝汙᤾ኜᮮ᝾ᅦᗖᘸ᳂ᗖᔜ᫥ᷬὑᝒᄔᓾᅅὪ᧩ᵅᚰጁᗾᚇ梙၉ဩၞዅᯪᦄ᙭᠗檑ᖙ់漊ḯ棞ᝉᄙỰῊሄᴙᔑᦛ拭አᦉᨿ清ᗭᬎ᜛潢ᷠɪ῭ᇽ⚀ቪᦥᡴጞዹᵈṍၩၥᣲᵍ᪮዆ᬡᙥ᱂ᒚᥥ᜹ውᳯ䦅ᵵᅨԚ᪉ḕᷮ检ዥṲᏏ䒟殴柍ᘰᨭ፾ᱎᷮ᾿掆៮ᇽᵙᗥᏥᗕᰲ٪ᅪቅᴖᾔᴭ᪭ኍᷙᚍᴁ᝭Ῑᗑᙳ棅ᇪኙᘥᕘᤍᐱ᝘ሱᩓ淅ᤄᄱៅᔱ჉ᔙᜱጙᷙ᩽ᶅ᱕旘෽ᧉ᪉ᖄጋ悦Ꭵ方Ặᅪ漽ᡆἴᐅቆᥤ洽ᯝ涢ፘจࠑ捤欽ᇨḝᰝ᯼澴ᤵᶩᩍጵᭈẽ᥍ᱩ᷹ፍ᯹ᮽᔹṥᅺᓍᝩᵕ怤܈ࣩᎵᾉ找ᖭᓦᾡᵵᝊᬆትᱝᳺ᝺ᘹ技வ欰ಆᩚᩝộᛩᝪ᧸ᕅោẰ᧑ᖍ᷑ᒙᮍᵳ桞ẄዝᠱᶄờᚑᕉᗝጬᏝᔯ柝ᢅᲬ‍ኅጷ殅ᛓ溣ឯ温᰽ዒᠣ᝱欥᱁ᬝ᚞ლዃᜀ⩽渝᱊ӳ瀝άᢏ促ᰣᖩᗱ᳷檽ឥ᜵᧹Ჱᬣᶽᢤኵᾃᚵᒣၽኣờ村ፀᕾᱵᡵ᫽ᴐᆘ൵ᩅ኶ᤥᡥ柃ᅨԇ昽ᕜᗒᨳᅜ榙ࢃᬳ侾憩ᚸ暃Ჽᷱᦃᬵ῱ἵᡥᗽ撵ᱺᵩᙑჍቻ桽቙ላ潃ᣩᖠʠ͕ᵘ೉槈樸Ὢੱ捕ỪǕᎣᙾ᭤ᕵ᥾ᑵᎋ汣᛽῍ᛄᙝუጔᓣᓪዣὭ᝝ᬊოᲙ᳅Ṙ᫅᫝ΰግᗅᜍḱὰ፞῅ႬᐍᣉᲅႱᦛ操ᙳᜅᾝᆉᓽ⢳ᇭᴎᩁᆂғ᱆板榦ᚥᅃ榓᧘݁᫯戣ᒽ᳹ᚳ἞ᚽᾥᴣᗹᗧ殳Ꮍᩥᢣ᾽ᇶ፩ᕺገᘙṙᮤ憼捀ḫფᚒ̀ᴫ៖၎᩵ድᶁᛙᇄ᭪ᢰᣣ᪍᳣ᆍ᫣ၘᶍᅓ᧣᫸෣႑ᚙᲑᴍ᥉ᨱᣓፉᩃጄὉᅃᣞᕃᗓ᪯櫰䎊ሙᦤᡙ慔ᦱᖊ᷄ᰑဥᥓᏌЩᕿ泝᜘ᣃᰨᴮ殓Ịᶉᜥᮉ‖ἠʦនὪ澆ଅ涞ኩᮞᇎ䃋ፍ檃ᰉᘣᷯ愣ᾩἓၑᦽᎳᜣብᝍᥩ–ᆮᱳ᳍ᗗ我ừᨖ椫ᰀឋጐ欫ᰀᔋᅗ๾ỳᙄᖅᑣᰃᐚ᢫ᚹႍῳᚫᡓᆫ᱓ᖫᩓᛣὝᘁᓅឍᵓᄍ៣၊၃ᬍᗋ掙ᯅᙃᮑồႝᐍᒝᣫ᜙᳙檱ᦵᙙᎋᦥ䧫᠙Ḥϫᾫᡳ戥။Ꮳᑋቢᄝᇂ᧢࣋Დ᝚᭹჻ịᲥ䉟攜ἳᛒǻόᑍᨣẃ᜞ᯯ朓ᶃὶᕍᢋᔃᳶኋၳጃါᆋᲡፌⓦቶ榎ᮛ捻悌Ṳ᰸૮ᵝ栒Вᒫᯡ᭻႓ᩎ䏻ጥᔎ᳻ᢄ撛ᒥᰲִ༈܄রྈ߶旻ᚓ᳑掛លᖎ潁ᛯ汍ᗋ዁ᏋỹᡩᩛጣᘓᒋᲵႣᚮ፛ẋᜃᏆẚᲓ棄ᄜճᢸએ䥀έề浔ᓳ ᅾᾉ或᷏俤毀ᓺ፣ᆲ᱋ᔴᢓᔛᔠ஛ᝃ曃᧭ᤳᤛᶛᱧጛὪ浮᫚ᅶẎ掀ঙ梽᧱᪳ᆃᬓᖃᦳᎃᣟ梵ᠧឳᅩᵛᚋጹΆ᷶᎐ᇽᎰქᨋᤸᰋጔᾉ敊ͤᎧ᤭ᒠহᇑ朖ᩎ䝧ᅋểḽᚓᓧὪ挵涓ᱩ⿇ዧᶥᴵẳᤣ់ᖳႋ᯷柧ᐓᕛួ᧲ᘧቇᦋᦁႈ঎ᢦ؋ᐚ᧵ᰁᒟ渖ʪ༚ᦉ暀Ъႍᰳᓽ⒇ᄳᰅᛒ̵捯曵ὧዱᓲઓ懋ማၛᙍ᧧ᇹ᠛ᨓᑑᎇᄃᰧၔᨧ᱇᫫Ὓᳯ䨌欪ŵ᯳᤻᭨Ίህᤣ挷ᧇṧᄷᆂ·Ꮸᜦᬷᚎ游೷ᄵᔓᎥᚇᯋቛᖨჶᶇᅛሠជ᠓ᄇᾷ᥼ἃᨖ挋Ṁਪተ敗Ḉ͗Ꮶ᥷ᛇᦶỷᙧናᜩ‘᳷ᚴᦀ׌ᄛᓲδᕱᲇቍ᷷᷋ᐛᆽῷᩏ斷៚ᰓሧᑇᑙᔇ᪣ᬒἒᦣᭌᣖ᭖ᗚ؇ᅕᕎᇳ᫙᭣ካខ᥅᰻ᵭቓ᭝ḻṓ᤻ᣝᕓᇪፓ᜻ᇅᮄდᒻᏅᕫᯛ捫ᤙᒅὫᆛ涻ắ漙ᓊᓍᘴᐽቋᓽₗᴗ᭷ỗቹᱯỊᷗᛱៗᢠଚԩ៻᧷᪇ᇧᆳᚷ៷ᙛၗᙩῢါᡇᩗᾗၷᰫᶋᴳ捺ፖ᲎渋ኔፇᢖᡅṷᲫᤔ᲍ẫᥝᦫ፝ᾐᝦợᎍᐥᗪጻᢑᛅᛝὓẑᅫ᲻Ჯᾙ᝞ẻắᢝွᖯ᜷殻ያቔᾬሷᩎ䝯ᓱᛗ᪛᲍慨ʷ沥䓏䋷ᷧ∏Ḟ朴Ą悶澩ʀҢլ歖捜抡ᅐ΃ଢ଼Ⓦ⨠ȏ᳼䍰恺䔴۞椡檶榿఼澧᰼Ḵ渏ίᓲȏᬳ὘樏ᗾ愡拄枖游ʠߜՄఏᘠဏዪ࠿Ꮬ攴൸᭸ᮥ愰梿ዄ房᪬悦榔悯䚿Ểᅸ᳿Ễ檓ᓲ௿፯槉涮捯ᥘ౟᯼潿ጠݸᒯ䄰晟ᵉ森承ៜత૿ᯣ濞ᕷᠳ也ᅧἷṟᒑ檥፯ᒤӤḞ棟ᒠബ˟តᣬᡜܝᢠটὪ樠ᇽ⾟ᒱ沬樿ፌ␁濸š椴ᖗ䋹渴攟ᶟᨠಥ䛂ğᇎ䐠妥ᒴࡊŲ´ψᡡ柜ऴՎ毪昿᫦柅泜搡湠۸擝⾟⹳⢀櫨仢⢫ྗ׶Ƣ戮捐ⴚࠆ涨歹梷⨐枝᫇᣶揩柴樠嶟ᛂࠠ吠卯ᝂ䄵Ḡ嬪චԠ嵻沈ת橀૽捘ˢ༰೩懺ిᲬ惸悽擦搁抠夿ι݂䬿ᆠ呠渃⮠坫ྠ弞ࡠ徆池寎੠姹೭⼚昐湚᭠孤湠འ姃ᡰ沥䀠ɯ侽撉ぶ恸⸡恸厍zྌ媄Ԡၷ$ၰ娣簤䚎ể㍀嬄掂ల粏ᾉみၹⷤ⯏䔦䟍ᖁడ愭䰨ȳ獂㱉ℨ䖮ぷ䉣ᡂ䆂⁀㕇梆ℋ偹⁰➺䟨ぱⰳふ侸䀩ぼ䋠 ዐ⹄啈ⷐ⢠ⴀ⦠Ґ⨀⺐⻠֐⾐⤰⹺㖏䭦㘐⣶࿨⒨ۢう㎾儠Ո⸔狨⡐⭴琊ト⡈ⵈⰄ㠄㇇䱠Դ㏛ㄛఞېᎠ⽝ଠ֜Ӝ矢ㆱ䠐⮹ඩީܽ৩ưކ牐⺸Ⰿ䣻䣑ј⢸Ⲹ⢧ॵ䨢㚸⦸⮝䮸⽥ٺㆶᙸ⵸⤈⿼ܩѩ狸⵿侒䢨㗸⿸⣌໘⩘⥌倘⹢捠؛㇇䤤⸎ㆶᔒ̟㓦㊃㔒ωቌ༩֡ࢉؓၤ⡷㞠⥦どц㌍֕⊤⫴㠂䇴㒾䌔㞷䓷戔㔘䊔جƶ㌞㛤➘䊤⡆䱷惔㟝ԋ԰ឰց㒒储ٿ唔ܯ⋴ͪͯ䟴׷晔°Ȓグˮ㍉㟮㖨Ǆ؁㕁㚋ϡ玢˶疂億Ⱄ㝆䄔ル䄡ȓᐞՐ㍀ࠄ⦸爴⪲ㄴ⥀䬝ܴⲴ⹁㚴⩢ŀݻࣙ嗐ᑴ⥨䋀【矢燛ㄻ㜪㜤⫿䠧ཱུƎ㜺㇟൸ร㝓Ꮫブ琔ϖൢ㜽ΒȘ㙨ܴ瑺㍐ݚѸ⺏䢬⸼Ѹ⦶ᐼխד㍱ӂխğ䵠⺎㟧ᕤ囨⫛搔Ⲕ⣁⃬⠤〛ࡌ⹢晘ᘠ⨢㕌⬴ㆶኅܘᇚ㜈ⵗ⁤⼄ڰ⭟䬏䣑Šً㑼䩐⣌⻟䢴ါ㞀0Ǉ䰌⢤⺇曌⽣猈⪜㟌Ⰰ׌⯋ㆌ⪉Ό⯡Њ㐼⦔ⰼ⥌ⱈ䇇䡇Ә矹Ӱщㇿ㔊璌⻏㠙¸՚¼⾒ך㕠⽼⺎♯㎞ȑќ⨭喷哫咶刣劀㓒冿嚚䅨⾄ቷ杷掌ê°ޠ%ڞɢ䦣牻䲋ㅞЊ㝼⦔⽼ⶩ䰔ݎ䭌⡩䢒㉃烼⺾㛼⡣㕬൚ԟ们佗㜑ܪ㆘ࡢ⦔⧢⽎乢晋佌燇䩂⶝䶇焯乢⽝௤Ⳉɉʃ㕬ଡ଼⦰ⷩՂ⺯䏤⯻ⅴⷴ㛤⋹䕄〝ԋÄⵜԞ㠏晝䗄ⷬеۆ°҄ⵋ䆄⪳tⴄ⨒º戄⯅䛴ⷾ״ⷓଝԴⱔ⠮ゴ⪴ⶨƴ⽔⾴ⵚ囔⢅兡ނ⫐䍴⤫偲ⱥ䉲ⰴ⸴⽲⢰ɔ⻲ⷲ⮴⣷㏥呒⩎㜽൞ˢ⣁⚂⦔⺂⣐ⷲヘ⬔⤎坐⹒㎝䬺瞀⣉؀⪪ߚజړᔔت⸙捞㏜⤎ဣ匑ᇂ叠⥲䁀⧌°ɀ⳷慀Ⳉ疲燰⭨⍪Ȋ㊬ᚌϣ䏂㋶ܪ㟨⻟侪⿅㘪〒ⴔ⪳ࣷ⟊⦢㔪⪦眪⶞Ѹ⺪ⵠⷊ⸨ⱀ㖳圿厴᎟ᝪ⨋ӪⰔ۪⣰ⷪ⫰⿪⹴瑊ⵌ晊ⱺ㛏伩䆽ʂ㉐⻊ⵐ⦊⿅㙈⢊⹵䰪⣷⛺ⶊⶇ猪⯐⢪⢾㐀⼊Ⲃ⮪⯪Њ⢝呰ⶀ噰⩹リ⭰⫪⧪⿝Ϫ⼤獀⤻㜪恺⫒㓼͊⧯䃊⭆ܪ㔸⻟䡚⫺⦪㍈⤎固⤪⩚⾊⥚ⴊ⻱ペⶪ⦔؊⡿▆ㆷ噪⮷啪⣒儺⭗̺⬝֚ⰹ䛰⧤㉊ⷃ瑺Ⱊ⹺⢪㖪㉐⤦ⵐ⺦ⶪ〫〠R൦ᑊ൤㍌䍈毆㍍㍏㍈ሓᜐ㥗某別⧗⅏▪沓ဢ獋㍌ᙎ燷୏㍎ↇ吣ᠣᠥ⏐Ტ攨毃䭈⭉Ⴂ䥒‣᪡懕⭌忖槪㒡歍䭋剕睲⭍≨睵剒ሢ㕖•͍ே᭏㗐ᑏᭌ᭎␢喨ढ䀥َ᭍患浊ŕ剒㭊礡㭋㭉$孎&孋帆筎㭋㤧筋䏖牕ݍ筏ݏ勖筌檐怣㭉⑑ᭌ屍䔇䝎䪔❈孈歊孎歍␦␠❈䝋坖忯❎ٌࠥ㭍⁢❎䉑❌筋❋杈坊杍⥎樦݌搆筏坋孎ᝋ坏繣ᝈו㝉┭႕䝏㭎⭊筋坋睋ٗ筌ݎ㝌璥睍ْ㌬ᝉ䣐睎␢䄯睍㭋䝍䙔⭈筊㕊筋⽏⭌㝉忭焦歎潌ゑ㩊㩗勑䨦搣㘡璠怦䢥䢤ཌྷᭈ毃Ὀ彎ࠦ彈㝏Ⴁ杉淐㽉ᮢ㽉䢥歉㩈罌彎㽎ↁ䨢ᠥ璡ƅ䒫䀦㽍彍❋ⲢÉÊ䟕䢯Î罉潍㽊݉懑䃏䀥Ï䃈䃊Ὀᑋ⃋䀠惍⅐Èו惈䃎❈潊⼪Ŗ჌⃈ݎ杉⃏㽎Ï䀢惌䝎ቴ働䢦ↇ੏⽊ཌྷ䔇ナ⃎㨡奒㝶烎惎忯ニト烋彊Ŕ␡㽍烎ᵗ烉罈ᑈ䣎ↆ楍࣊䃈墤⣉烌䕉懕⣌࣍ᡌ⣈⣊⣉坋ⲧ䐤䣏⣉淔ᣏ㝎棏勒┥Ɋ坋჏⚫Ⲥ壊ᣋ潌帡懗壋ᣏ矬‧壋䕑㣍჌烋ⲡ䠡㣎働潊歉淓磊焥䣎忩Ӌ㩍ន‣棌潈暮䓋⣊䌡䨠倧岢否湏炤栧㈤ᒤ〤ᒦ䌡ⲯ䓊棋㣈宗勓䐡悕䐣䨣悔䃏棈墡ᓌ␣ᓈ哈Ӎ㽋⢢ᭉ\"ᠢሢ㐢ሤ䨢ሢݔ娥ᣉ&搢ሥ缒ሤ搢ሠ\"䤲@㤲ǋᒠ8Ĳ̄Ĳ¸ĲʲĲ ɉढ箠䀣橴⑶ⴡ模ठ!咩Ɓ䲩8涸沩 Õ䉑⌈㕊畊態☪坋敋瓌⋽⯽幊手峲ৣ━᛫䄣嵀䖠₀䒠⎍㾍ᴘ淀䞠䒠籲‡഍幁़⩬䪭怠䒠罀䒠ዡ━Ϡ㘠ᛪử嵝嫃ᚠሣ絁⌉ཊ厼䗫☫壋⓽殡⿢㚁㞽佋䩋箓Ӌ娽Ꭱ⛂Ὂ†⍊㞠䒡焠瀡⛂湀ዡ⤡Ꭻᚠ湀ጬ⍋厃ᚡ峋幁⤡㪓ᚠ㨠๭獊ӱ㤡嚠㟪‡አᆠᝊ瞘䩁㉠䓊哊㝊湋狊咡ᓊ඼㶌ᓊ↣Ⓤ啋擊૊昌⎌㓊瓋㹡චೊ䳋㘡⛊᳋倡ɢ†泋瓁幁᳋⍋០⎌糊ጬˋी妌ᭊ๬ᮠ慡⋋況ᆃ㍊ዊ箠ǋᚡ勊乬ǋᣊ狊嫋ᴪՋ䜪竊櫊ᵀℂᳪ䁬䥓ᚄ礭窍፼挍⾍།ࠪ攭㜃⋫礍䫊燊圁瓌ῃ瀝簒欭࡫⢬⩽㈁嚂笪ઌ⾒ᐡ䋌姑羍➽絩䣪⛡ᗊ⺡檠溠᱁⿠嚡㱠㨪䃫⸃癁劼晬䮀ϋហ䏋ᚡ㤠犠☡݋巊揊緊Ⴠ㌼恠擡㤠ⴠ૫ோ㷊Ꮛ⯊㸍妫渜׊橀旊䗊▲⟊䜽稣簓
... [48368 more characters cut, run the example to see the whole response]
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
{"type":"response-file-analysis","format":"json","id":"1","results":{"parse":{"files":[{"parsed":"[1,1,1,6,7,0,\"expr\",false,\"x <- 1\"],[1,1,1,1,1,3,\"SYMBOL\",true,\"x\"],[1,1,1,1,3,7,\"expr\",false,\"x\"],[1,3,1,4,2,7,\"LEFT_ASSIGN\",true,\"<-\"],[1,6,1,6,4,5,\"NUM_CONST\",true,\"1\"],[1,6,1,6,5,7,\"expr\",false,\"1\"],[2,1,2,5,16,0,\"expr\",false,\"x + 1\"],[2,1,2,1,10,12,\"SYMBOL\",true,\"x\"],[2,1,2,1,12,16,\"expr\",false,\"x\"],[2,3,2,3,11,16,\"'+'\",true,\"+\"],[2,5,2,5,13,14,\"NUM_CONST\",true,\"1\"],[2,5,2,5,14,16,\"expr\",false,\"1\"]","filePath":"/tmp/tmp-582025-rNLGB4TAwe1J-.R"}],".meta":{}},"normalize":{"ast":{"type":"RProject","files":[{"root":{"type":"RExpressionList","children":[{"type":"RBinaryOp","location":[1,3,1,4],"lhs":{"type":"RSymbol","location":[1,1,1,1],"content":"x","lexeme":"x","info":{"fullRange":[1,1,1,1],"adToks":[],"id":0,"parent":2,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-582025-rNLGB4TAwe1J-.R"}},"rhs":{"location":[1,6,1,6],"lexeme":"1","info":{"fullRange":[1,6,1,6],"adToks":[],"id":1,"parent":2,"role":"bin-r","index":1,"nest":0,"file":"/tmp/tmp-582025-rNLGB4TAwe1J-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,1,1,6],"adToks":[],"id":2,"parent":6,"nest":0,"file":"/tmp/tmp-582025-rNLGB4TAwe1J-.R","index":0,"role":"el-c"}},{"type":"RBinaryOp","location":[2,3,2,3],"lhs":{"type":"RSymbol","location":[2,1,2,1],"content":"x","lexeme":"x","info":{"fullRange":[2,1,2,1],"adToks":[],"id":3,"parent":5,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-582025-rNLGB4TAwe1J-.R"}},"rhs":{"location":[2,5,2,5],"lexeme":"1","info":{"fullRange":[2,5,2,5],"adToks":[],"id":4,"parent":5,"role":"bin-r","index":1,"nest":0,"file":"/tmp/tmp-582025-rNLGB4TAwe1J-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"operator":"+","lexeme":"+","info":{"fullRange":[2,1,2,5],"adToks":[],"id":5,"parent":6,"nest":0,"file":"/tmp/tmp-582025-rNLGB4TAwe1J-.R","index":1,"role":"el-c"}}],"info":{"adToks":[],"id":6,"nest":0,"file":"/tmp/tmp-582025-rNLGB4TAwe1J-.R","role":"root","index":0}},"filePath":"/tmp/tmp-582025-rNLGB4TAwe1J-.R"}],"info":{"id":7}},".meta":{}},"dataflow":{"unknownReferences":[],"in":[{"nodeId":2,"name":"<-","type":2},{"nodeId":5,"name":"+","type":2}],"out":[{"nodeId":0,"name":"x","type":4,"definedAt":2,"value":[1]}],"environment":{"level":0,"current":{"id":1663,"parent":"<BuiltInEnvironment>","memory":[["x",[{"nodeId":0,"name":"x","type":4,"definedAt":2,"value":[1]}]],["#sink:output",[{"nodeId":5,"name":"#sink:output","type":4,"definedAt":5,"cds":[]}]]],"globalEnv":true}},"graph":{"rootVertices":[1,0,2,3,4,5],"vertexInformation":[[1,{"tag":"value","id":1}],[0,{"tag":"vdef","id":0,"source":[1]}],[2,{"tag":"fcall","id":2,"name":"<-","onlyBuiltin":true,"args":[{"nodeId":0,"type":32},{"nodeId":1,"type":32}],"origin":["builtin:assign"]}],[3,{"tag":"use","id":3}],[4,{"tag":"value","id":4}],[5,{"tag":"fcall","id":5,"name":"+","onlyBuiltin":true,"args":[{"nodeId":3,"type":32},{"nodeId":4,"type":32}],"origin":["builtin:d"]}]],"edgeInformation":[[2,[[1,{"types":65}],[0,{"types":72}],["built-in:<-",{"types":5}],[3,{"types":4096}]]],[1,[[0,{"types":4096}]]],[0,[[2,{"types":4098}],[1,{"types":2}]]],[5,[[3,{"types":65}],[4,{"types":65}],["built-in:+",{"types":5}]]],[3,[[0,{"types":1}],[4,{"types":4096}]]],[4,[[5,{"types":4096}]]]],"_unknownSideEffects":[],"_ambientAccess":[[5,{"reads":["#options","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}]]},"entryPoint":2,"cfgEntry":1,"exitPoints":[{"type":0,"nodeId":5}],"hooks":[],".meta":{}}}}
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
{"type":"response-slice","id":"2","results":{"slice":{"timesHitThreshold":0,"result":[3,0,2,1],"slicedFor":[3,3],"freeNames":[],".meta":{}},"reconstruct":{"code":"x <- 1\nx","files":[{"path":"/tmp/tmp-582025-rNLGB4TAwe1J-.R","code":"x <- 1\nx"}],"linesWithAutoSelected":0,".meta":{}}}}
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
{"type":"response-file-analysis","format":"json","id":"1","results":{"parse":{"files":[{"parsed":"[1,1,1,15,10,0,\"expr\",false,\"library(ggplot)\"],[1,1,1,7,1,3,\"SYMBOL_FUNCTION_CALL\",true,\"library\"],[1,1,1,7,3,10,\"expr\",false,\"library\"],[1,8,1,8,2,10,\"'('\",true,\"(\"],[1,9,1,14,4,6,\"SYMBOL\",true,\"ggplot\"],[1,9,1,14,6,10,\"expr\",false,\"ggplot\"],[1,15,1,15,5,10,\"')'\",true,\")\"],[2,1,2,14,23,0,\"expr\",false,\"library(dplyr)\"],[2,1,2,7,14,16,\"SYMBOL_FUNCTION_CALL\",true,\"library\"],[2,1,2,7,16,23,\"expr\",false,\"library\"],[2,8,2,8,15,23,\"'('\",true,\"(\"],[2,9,2,13,17,19,\"SYMBOL\",true,\"dplyr\"],[2,9,2,13,19,23,\"expr\",false,\"dplyr\"],[2,14,2,14,18,23,\"')'\",true,\")\"],[3,1,3,14,36,0,\"expr\",false,\"library(readr)\"],[3,1,3,7,27,29,\"SYMBOL_FUNCTION_CALL\",true,\"library\"],[3,1,3,7,29,36,\"expr\",false,\"library\"],[3,8,3,8,28,36,\"'('\",true,\"(\"],[3,9,3,13,30,32,\"SYMBOL\",true,\"readr\"],[3,9,3,13,32,36,\"expr\",false,\"readr\"],[3,14,3,14,31,36,\"')'\",true,\")\"],[5,1,5,25,42,-59,\"COMMENT\",true,\"# read data with read_csv\"],[6,1,6,28,59,0,\"expr\",false,\"data <- read_csv('data.csv')\"],[6,1,6,4,45,47,\"SYMBOL\",true,\"data\"],[6,1,6,4,47,59,\"expr\",false,\"data\"],[6,6,6,7,46,59,\"LEFT_ASSIGN\",true,\"<-\"],[6,9,6,28,57,59,\"expr\",false,\"read_csv('data.csv')\"],[6,9,6,16,48,50,\"SYMBOL_FUNCTION_CALL\",true,\"read_csv\"],[6,9,6,16,50,57,\"expr\",false,\"read_csv\"],[6,17,6,17,49,57,\"'('\",true,\"(\"],[6,18,6,27,51,53,\"STR_CONST\",true,\"'data.csv'\"],[6,18,6,27,53,57,\"expr\",false,\"'data.csv'\"],[6,28,6,28,52,57,\"')'\",true,\")\"],[7,1,7,30,76,0,\"expr\",false,\"data2 <- read_csv('data2.csv')\"],[7,1,7,5,62,64,\"SYMBOL\",true,\"data2\"],[7,1,7,5,64,76,\"expr\",false,\"data2\"],[7,7,7,8,63,76,\"LEFT_ASSIGN\",true,\"<-\"],[7,10,7,30,74,76,\"expr\",false,\"read_csv('data2.csv')\"],[7,10,7,17,65,67,\"SYMBOL_FUNCTION_CALL\",true,\"read_csv\"],[7,10,7,17,67,74,\"expr\",false,\"read_csv\"],[7,18,7,18,66,74,\"'('\",true,\"(\"],[7,19,7,29,68,70,\"STR_CONST\",true,\"'data2.csv'\"],[7,19,7,29,70,74,\"expr\",false,\"'data2.csv'\"],[7,30,7,30,69,74,\"')'\",true,\")\"],[9,1,9,17,98,0,\"expr\",false,\"m <- mean(data$x)\"],[9,1,9,1,81,83,\"SYMBOL\",true,\"m\"],[9,1,9,1,83,98,\"expr\",false,\"m\"],[9,3,9,4,82,98,\"LEFT_ASSIGN\",true,\"<-\"],[9,6,9,17,96,98,\"expr\",false,\"mean(data$x)\"],[9,6,9,9,84,86,\"SYMBOL_FUNCTION_CALL\",true,\"mean\"],[9,6,9,9,86,96,\"expr\",false,\"mean\"],[9,10,9,10,85,96,\"'('\",true,\"(\"],[9,11,9,16,91,96,\"expr\",false,\"data$x\"],[9,11,9,14,87,89,\"SYMBOL\",true,\"data\"],[9,11,9,14,89,91,\"expr\",false,\"data\"],[9,15,9,15,88,91,\"'$'\",true,\"$\"],[9,16,9,16,90,91,\"SYMBOL\",true,\"x\"],[9,17,9,17,92,96,\"')'\",true,\")\"],[10,1,10,8,110,0,\"expr\",false,\"print(m)\"],[10,1,10,5,101,103,\"SYMBOL_FUNCTION_CALL\",true,\"print\"],[10,1,10,5,103,110,\"expr\",false,\"print\"],[10,6,10,6,102,110,\"'('\",true,\"(\"],[10,7,10,7,104,106,\"SYMBOL\",true,\"m\"],[10,7,10,7,106,110,\"expr\",false,\"m\"],[10,8,10,8,105,110,\"')'\",true,\")\"],[12,1,14,20,158,0,\"expr\",false,\"data %>%\\n\\tggplot(aes(x = x, y = y)) +\\n\\tgeom_point()\"],[12,1,13,33,149,158,\"expr\",false,\"data %>%\\n\\tggplot(aes(x = x, y = y))\"],[12,1,12,4,116,118,\"SYMBOL\",true,\"data\"],[12,1,12,4,118,149,\"expr\",false,\"data\"],[12,6,12,8,117,149,\"SPECIAL\",true,\"%>%\"],[13,9,13,33,147,149,\"expr\",false,\"ggplot(aes(x = x, y = y))\"],[13,9,13,14,120,122,\"SYMBOL_FUNCTION_CALL\",true,\"ggplot\"],[13,9,13,14,122,147,\"expr\",false,\"ggplot\"],[13,15,13,15,121,147,\"'('\",true,\"(\"],[13,16,13,32,142,147,\"expr\",false,\"aes(x = x, y = y)\"],[13,16,13,18,123,125,\"SYMBOL_FUNCTION_CALL\",true,\"aes\"],[13,16,13,18,125,142,\"expr\",false,\"aes\"],[13,19,13,19,124,142,\"'('\",true,\"(\"],[13,20,13,20,126,142,\"SYMBOL_SUB\",true,\"x\"],[13,22,13,22,127,142,\"EQ_SUB\",true,\"=\"],[13,24,13,24,128,130,\"SYMBOL\",true,\"x\"],[13,24,13,24,130,142,\"expr\",false,\"x\"],[13,25,13,25,129,142,\"','\",true,\",\"],[13,27,13,27,134,142,\"SYMBOL_SUB\",true,\"y\"],[13,29,13,29,135,142,\"EQ_SUB\",true,\"=\"],[13,31,13,31,136,138,\"SYMBOL\",true,\"y\"],[13,31,13,31,138,142,\"expr\",false,\"y\"],[13,32,13,32,137,142,\"')'\",true,\")\"],[13,33,13,33,143,147,\"')'\",true,\")\"],[13,35,13,35,148,158,\"'+'\",true,\"+\"],[14,9,14,20,156,158,\"expr\",false,\"geom_point()\"],[14,9,14,18,151,153,\"SYMBOL_FUNCTION_CALL\",true,\"geom_point\"],[14,9,14,18,153,156,\"expr\",false,\"geom_point\"],[14,19,14,19,152,156,\"'('\",true,\"(\"],[14,20,14,20,154,156,\"')'\",true,\")\"],[16,1,16,22,184,0,\"expr\",false,\"plot(data2$x, data2$y)\"],[16,1,16,4,163,165,\"SYMBOL_FUNCTION_CALL\",true,\"plot\"],[16,1,16,4,165,184,\"expr\",false,\"plot\"],[16,5,16,5,164,184,\"'('\",true,\"(\"],[16,6,16,12,170,184,\"expr\",false,\"data2$x\"],[16,6,16,10,166,168,\"SYMBOL\",true,\"data2\"],[16,6,16,10,168,170,\"expr\",false,\"data2\"],[16,11,16,11,167,170,\"'$'\",true,\"$\"],[16,12,16,12,169,170,\"SYMBOL\",true,\"x\"],[16,13,16,13,171,184,\"','\",true,\",\"],[16,15,16,21,179,184,\"expr\",false,\"data2$y\"],[16,15,16,19,175,177,\"SYMBOL\",true,\"data2\"],[16,15,16,19,177,179,\"expr\",false,\"data2\"],[16,20,16,20,176,179,\"'$'\",true,\"$\"],[16,21,16,21,178,179,\"SYMBOL\",true,\"y\"],[16,22,16,22,180,184,\"')'\",true,\")\"],[17,1,17,24,209,0,\"expr\",false,\"points(data2$x, data2$y)\"],[17,1,17,6,188,190,\"SYMBOL_FUNCTION_CALL\",true,\"points\"],[17,1,17,6,190,209,\"expr\",false,\"points\"],[17,7,17,7,189,209,\"'('\",true,\"(\"],[17,8,17,14,195,209,\"expr\",false,\"data2$x\"],[17,8,17,12,191,193,\"SYMBOL\",true,\"data2\"],[17,8,17,12,193,195,\"expr\",false,\"data2\"],[17,13,17,13,192,195,\"'$'\",true,\"$\"],[17,14,17,14,194,195,\"SYMBOL\",true,\"x\"],[17,15,17,15,196,209,\"','\",true,\",\"],[17,17,17,23,204,209,\"expr\",false,\"data2$y\"],[17,17,17,21,200,202,\"SYMBOL\",true,\"data2\"],[17,17,17,21,202,204,\"expr\",false,\"data2\"],[17,22,17,22,201,204,\"'$'\",true,\"$\"],[17,23,17,23,203,204,\"SYMBOL\",true,\"y\"],[17,24,17,24,205,209,\"')'\",true,\")\"],[19,1,19,20,235,0,\"expr\",false,\"print(mean(data2$k))\"],[19,1,19,5,215,217,\"SYMBOL_FUNCTION_CALL\",true,\"print\"],[19,1,19,5,217,235,\"expr\",false,\"print\"],[19,6,19,6,216,235,\"'('\",true,\"(\"],[19,7,19,19,230,235,\"expr\",false,\"mean(data2$k)\"],[19,7,19,10,218,220,\"SYMBOL_FUNCTION_CALL\",true,\"mean\"],[19,7,19,10,220,230,\"expr\",false,\"mean\"],[19,11,19,11,219,230,\"'('\",true,\"(\"],[19,12,19,18,225,230,\"expr\",false,\"data2$k\"],[19,12,19,16,221,223,\"SYMBOL\",true,\"data2\"],[19,12,19,16,223,225,\"expr\",false,\"data2\"],[19,17,19,17,222,225,\"'$'\",true,\"$\"],[19,18,19,18,224,225,\"SYMBOL\",true,\"k\"],[19,19,19,19,226,230,\"')'\",true,\")\"],[19,20,19,20,231,235,\"')'\",true,\")\"]","filePath":"/tmp/tmp-582025-bIMIpHXb3wX0-.R"}],".meta":{}},"normalize":{"ast":{"type":"RProject","files":[{"root":{"type":"RExpressionList","children":[{"type":"RFunctionCall","named":true,"location":[1,1,1,7],"lexeme":"library","functionName":{"type":"RSymbol","location":[1,1,1,7],"content":"library","lexeme":"library","info":{"fullRange":[1,1,1,15],"adToks":[],"id":0,"parent":3,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-582025-bIMIpHXb3wX0-.R"}},"arguments":[{"type":"RArgument","location":[1,9,1,14],"lexeme":"ggplot","value":{"type":"RSymbol","location":[1,9,1,14],"content":"ggplot","lexeme":"ggplot","info":{"fullRange":[1,9,1,14],"adToks":[],"id":1,"parent":2,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-582025-bIMIpHXb3wX0-.R"}},"info":{"fullRange":[1,9,1,14],"adToks":[],"id":2,"parent":3,"nest":0,"file":"/tmp/tmp-582025-bIMIpHXb3wX0-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[1,1,1,15],"adToks":[],"id":3,"parent":90,"nest":0,"file":"/tmp/tmp-582025-bIMIpHXb3wX0-.R","index":0,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[2,1,2,7],"lexeme":"library","functionName":{"type":"RSymbol","location":[2,1,2,7],"content":"library","lexeme":"library","info":{"fullRange":[2,1,2,14],"adToks":[],"id":4,"parent":7,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-582025-bIMIpHXb3wX0-.R"}},"arguments":[{"type":"RArgument","location":[2,9,2,13],"lexeme":"dplyr","value":{"type":"RSymbol","location":[2,9,2,13],"content":"dplyr","lexeme":"dplyr","info":{"fullRange":[2,9,2,13],"adToks":[],"id":5,"parent":6,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-582025-bIMIpHXb3wX0-.R"}},"info":{"fullRange":[2,9,2,13],"adToks":[],"id":6,"parent":7,"nest":0,"file":"/tmp/tmp-582025-bIMIpHXb3wX0-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[2,1,2,14],"adToks":[],"id":7,"parent":90,"nest":0,"file":"/tmp/tmp-582025-bIMIpHXb3wX0-.R","index":1,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[3,1,3,7],"lexeme":"library","functionName":{"type":"RSymbol","location":[3,1,3,7],"content":"library","lexeme":"library","info":{"fullRange":[3,1,3,14],"adToks":[],"id":8,"parent":11,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-582025-bIMIpHXb3wX0-.R"}},"arguments":[{"type":"RArgument","location":[3,9,3,13],"lexeme":"readr","value":{"type":"RSymbol","location":[3,9,3,13],"content":"readr","lexeme":"readr","info":{"fullRange":[3,9,3,13],"adToks":[],"id":9,"parent":10,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-582025-bIMIpHXb3wX0-.R"}},"info":{"fullRange":[3,9,3,13],"adToks":[],"id":10,"parent":11,"nest":0,"file":"/tmp/tmp-582025-bIMIpHXb3wX0-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[3,1,3,14],"adToks":[],"id":11,"parent":90,"nest":0,"file":"/tmp/tmp-582025-bIMIpHXb3wX0-.R","index":2,"role":"el-c"}},{"type":"RBinaryOp","location":[6,6,6,7],"lhs":{"type":"RSymbol","location":[6,1,6,4],"content":"data","lexeme":"data","info":{"fullRange":[6,1,6,4],"adToks":[],"id":12,"parent":17,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-582025-bIMIpHXb3wX0-.R"}},"rhs":{"type":"RFunctionCall","named":true,"location":[6,9,6,16],"lexeme":"read_csv","functionName":{"type":"RSymbol","location":[6,9,6,16],"content":"read_csv","lexeme":"read_csv","info":{"fullRange":[6,9,6,28],"adToks":[],"id":13,"parent":16,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-582025-bIMIpHXb3wX0-.R"}},"arguments":[{"type":"RArgument","location":[6,18,6,27],"lexeme":"'data.csv'","value":{"type":"RString","location":[6,18,6,27],"content":{"str":"data.csv","quotes":"'"},"lexeme":"'data.csv'","info":{"fullRange":[6,18,6,27],"adToks":[],"id":14,"parent":15,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-582025-bIMIpHXb3wX0-.R"}},"info":{"fullRange":[6,18,6,27],"adToks":[],"id":15,"parent":16,"nest":0,"file":"/tmp/tmp-582025-bIMIpHXb3wX0-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[6,9,6,28],"adToks":[],"id":16,"parent":17,"nest":0,"file":"/tmp/tmp-582025-bIMIpHXb3wX0-.R","index":1,"role":"bin-r"}},"operator":"<-","lexeme":"<-","info":{"fullRange":[6,1,6,28],"adToks":[{"type":"RComment","location":[5,1,5,25],"lexeme":"# read data with read_csv","info":{"fullRange":[6,1,6,28],"adToks":[]}}],"id":17,"parent":90,"nest":0,"file":"/tmp/tmp-582025-bIMIpHXb3wX0-.R","index":3,"role":"el-c"}},{"type":"RBinaryOp","location":[7,7,7,8],"lhs":{"type":"RSymbol","location":[7,1,7,5],"content":"data2","lexeme":"data2","info":{"fullRange":[7,1,7,5],"adToks":[],"id":18,"parent":23,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-582025-bIMIpHXb3wX0-.R"}},"rhs":{"type":"RFunctionCall","named":true,"location":[7,10,7,17],"lexeme":"read_csv","functionName":{"type":"RSymbol","location":[7,10,7,17],"content":"read_csv","lexeme":"read_csv","info":{"fullRange":[7,10,7,30],"adToks":[],"id":19,"parent":22,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-582025-bIMIpHXb3wX0-.R"}},"arguments":[{"type":"RArgument","location":[7,19,7,29],"lexeme":"'data2.csv'","value":{"type":"RString","location":[7,19,7,29],"content":{"str":"data2.csv","quotes":"'"},"lexeme":"'data2.csv'","info":{"fullRange":[7,19,7,29],"adToks":[],"id":20,"parent":21,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-582025-bIMIpHXb3wX0-.R"}},"info":{"fullRange":[7,19,7,29],"adToks":[],"id":21,"parent":22,"nest":0,"file":"/tmp/tmp-582025-bIMIpHXb3wX0-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[7,10,7,30],"adToks":[],"id":22,"parent":23,"nest":0,"file":"/tmp/tmp-582025-bIMIpHXb3wX0-.R","index":1,"role":"bin-r"}},"operator":"<-","lexeme":"<-","info":{"fullRange":[7,1,7,30],"adToks":[],"id":23,"parent":90,"nest":0,"file":"/tmp/tmp-582025-bIMIpHXb3wX0-.R","index":4,"role":"el-c"}},{"type":"RBinaryOp","location":[9,3,9,4],"lhs":{"type":"RSymbol","location":[9,1,9,1],"content":"m","lexeme":"m","info":{"fullRange":[9,1,9,1],"adToks":[],"id":24,"parent":32,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-582025-bIMIpHXb3wX0-.R"}},"rhs":{"type":"RFunctionCall","named":true,"location":[9,6,9,9],"lexeme":"mean","functionName":{"type":"RSymbol","location":[9,6,9,9],"content":"mean","lexeme":"mean","info":{"fullRange":[9,6,9,17],"adToks":[],"id":25,"parent":31,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-582025-bIMIpHXb3wX0-.R"}},"arguments":[{"type":"RArgument","location":[9,11,9,16],"lexeme":"data$x","value":{"type":"RAccess","location":[9,15,9,15],"lexeme":"$","accessed":{"type":"RSymbol","location":[9,11,9,14],"content":"data","lexeme":"data","info":{"fullRange":[9,11,9,14],"adToks":[],"id":26,"parent":29,"role":"acc","index":0,"nest":0,"file":"/tmp/tmp-582025-bIMIpHXb3wX0-.R"}},"operator":"$","access":[{"type":"RArgument","location":[9,16,9,16],"lexeme":"x","value":{"type":"RSymbol","location":[9,16,9,16],"content":"x","lexeme":"x","info":{"fullRange":[9,16,9,16],"adToks":[],"id":27,"parent":28,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-582025-bIMIpHXb3wX0-.R"}},"info":{"fullRange":[9,16,9,16],"adToks":[],"id":28,"parent":29,"nest":0,"file":"/tmp/tmp-582025-bIMIpHXb3wX0-.R","index":1,"role":"idx-acc"}}],"info":{"fullRange":[9,11,9,16],"adToks":[],"id":29,"parent":30,"nest":0,"file":"/tmp/tmp-582025-bIMIpHXb3wX0-.R","index":0,"role":"arg-v"}},"info":{"fullRange":[9,11,9,16],"adToks":[],"id":30,"parent":31,"nest":0,"file":"/tmp/tmp-582025-bIMIpHXb3wX0-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[9,6,9,17],"adToks":[],"id":31,"parent":32,"nest":0,"file":"/tmp/tmp-582025-bIMIpHXb3wX0-.R","index":1,"role":"bin-r"}},"operator":"<-","lexeme":"<-","info":{"fullRange":[9,1,9,17],"adToks":[],"id":32,"parent":90,"nest":0,"file":"/tmp/tmp-582025-bIMIpHXb3wX0-.R","index":5,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[10,1,10,5],"lexeme":"print","functionName":{"type":"RSymbol","location":[10,1,10,5],"content":"print","lexeme":"print","info":{"fullRange":[10,1,10,8],"adToks":[],"id":33,"parent":36,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-582025-bIMIpHXb3wX0-.R"}},"arguments":[{"type":"RArgument","location":[10,7,10,7],"lexeme":"m","value":{"type":"RSymbol","location":[10,7,10,7],"content":"m","lexeme":"m","info":{"fullRange":[10,7,10,7],"adToks":[],"id":34,"parent":35,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-582025-bIMIpHXb3wX0-.R"}},"info":{"fullRange":[10,7,10,7],"adToks":[],"id":35,"parent":36,"nest":0,"file":"/tmp/tmp-582025-bIMIpHXb3wX0-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[10,1,10,8],"adToks":[],"id":36,"parent":90,"nest":0,"file":"/tmp/tmp-582025-bIMIpHXb3wX0-.R","index":6,"role":"el-c"}},{"type":"RBinaryOp","location":[13,35,13,35],"lhs":{"type":"RFunctionCall","named":true,"infixSpecial":true,"lexeme":"data %>%\n\tggplot(aes(x = x, y = y))","location":[12,6,12,8],"functionName":{"type":"RSymbol","location":[12,6,12,8],"lexeme":"%>%","content":"%>%","info":{"id":37,"parent":52,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-582025-bIMIpHXb3wX0-.R"}},"arguments":[{"type":"RArgument","location":[12,1,12,4],"value":{"type":"RSymbol","location":[12,1,12,4],"content":"data","lexeme":"data","info":{"fullRange":[12,1,12,4],"adToks":[],"id":38,"parent":39,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-582025-bIMIpHXb3wX0-.R"}},"lexeme":"data","info":{"id":39,"parent":52,"nest":0,"file":"/tmp/tmp-582025-bIMIpHXb3wX0-.R","index":1,"role":"call-arg"}},{"type":"RArgument","location":[13,9,13,14],"value":{"type":"RFunctionCall","named":true,"location":[13,9,13,14],"lexeme":"ggplot","functionName":{"type":"RSymbol","location":[13,9,13,14],"content":"ggplot","lexeme":"ggplot","info":{"fullRange":[13,9,13,33],"adToks":[],"id":40,"parent":50,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-582025-bIMIpHXb3wX0-.R"}},"arguments":[{"type":"RArgument","location":[13,16,13,32],"lexeme":"aes(x = x, y = y)","value":{"type":"RFunctionCall","named":true,"location":[13,16,13,18],"lexeme":"aes","functionName":{"type":"RSymbol","location":[13,16,13,18],"content":"aes","lexeme":"aes","info":{"fullRange":[13,16,13,32],"adToks":[],"id":41,"parent":48,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-582025-bIMIpHXb3wX0-.R"}},"arguments":[{"type":"RArgument","location":[13,20,13,20],"lexeme":"x","name":{"type":"RSymbol","location":[13,20,13,20],"content":"x","lexeme":"x","info":{"fullRange":[13,20,13,20],"adToks":[],"id":42,"parent":44,"role":"arg-n","index":0,"nest":0,"file":"/tmp/tmp-582025-bIMIpHXb3wX0-.R"}},"value":{"type":"RSymbol","location":[13,24,13,24],"content":"x","lexeme":"x","info":{"fullRange":[13,24,13,24],"adToks":[],"id":43,"parent":44,"role":"arg-v","index":1,"nest":0,"file":"/tmp/tmp-582025-bIMIpHXb3wX0-.R"}},"info":{"fullRange":[13,20,13,20],"adToks":[],"id":44,"parent":48,"nest":0,"file":"/tmp/tmp-582025-bIMIpHXb3wX0-.R","index":1,"role":"call-arg"}},{"type":"RArgument","location":[13,27,13,27],"lexeme":"y","name":{"type":"RSymbol","location":[13,27,13,27],"content":"y","lexeme":"y","info":{"fullRange":[13,27,13,27],"adToks":[],"id":45,"parent":47,"role":"arg-n","index":0,"nest":0,"file":"/tmp/tmp-582025-bIMIpHXb3wX0-.R"}},"value":{"type":"RSymbol","location":[13,31,13,31],"content":"y","lexeme":"y","info":{"fullRange":[13,31,13,31],"adToks":[],"id":46,"parent":47,"role":"arg-v","index":1,"nest":0,"file":"/tmp/tmp-582025-bIMIpHXb3wX0-.R"}},"info":{"fullRange":[13,27,13,27],"adToks":[],"id":47,"parent":48,"nest":0,"file":"/tmp/tmp-582025-bIMIpHXb3wX0-.R","index":2,"role":"call-arg"}}],"info":{"fullRange":[13,16,13,32],"adToks":[],"id":48,"parent":49,"nest":0,"file":"/tmp/tmp-582025-bIMIpHXb3wX0-.R","index":0,"role":"arg-v"}},"info":{"fullRange":[13,16,13,32],"adToks":[],"id":49,"parent":50,"nest":0,"file":"/tmp/tmp-582025-bIMIpHXb3wX0-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[13,9,13,33],"adToks":[],"id":50,"parent":51,"nest":0,"file":"/tmp/tmp-582025-bIMIpHXb3wX0-.R","index":0,"role":"arg-v"}},"lexeme":"ggplot","info":{"id":51,"parent":52,"nest":0,"file":"/tmp/tmp-582025-bIMIpHXb3wX0-.R","index":2,"role":"call-arg"}}],"info":{"adToks":[],"id":52,"parent":55,"nest":0,"file":"/tmp/tmp-582025-bIMIpHXb3wX0-.R","role":"bin-l"}},"rhs":{"type":"RFunctionCall","named":true,"location":[14,9,14,18],"lexeme":"geom_point","functionName":{"type":"RSymbol","location":[14,9,14,18],"content":"geom_point","lexeme":"geom_point","info":{"fullRange":[14,9,14,20],"adToks":[],"id":53,"parent":54,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-582025-bIMIpHXb3wX0-.R"}},"arguments":[],"info":{"fullRange":[14,9,14,20],"adToks":[],"id":54,"parent":55,"nest":0,"file":"/tmp/tmp-582025-bIMIpHXb3wX0-.R","index":1,"role":"bin-r"}},"operator":"+","lexeme":"+","info":{"fullRange":[12,1,14,20],"adToks":[],"id":55,"parent":90,"nest":0,"file":"/tmp/tmp-582025-bIMIpHXb3wX0-.R","index":7,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[16,1,16,4],"lexeme":"plot","functionName":{"type":"RSymbol","location":[16,1,16,4],"content":"plot","lexeme":"plot","info":{"fullRange":[16,1,16,22],"adToks":[],"id":56,"parent":67,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-582025-bIMIpHXb3wX0-.R"}},"arguments":[{"type":"RArgument","location":[16,6,16,12],"lexeme":"data2$x","value":{"type":"RAccess","location":[16,11,16,11],"lexeme":"$","accessed":{"type":"RSymbol","location":[16,6,16,10],"content":"data2","
... [1030241 more characters cut, run the example to see the whole response]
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
