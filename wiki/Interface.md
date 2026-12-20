_<span title="an overview of flowR's interface">Generated</span> from '[wiki-interface.ts](https://github.com/flowr-analysis/flowr/tree/main/src/documentation/wiki-interface.ts "src/documentation/wiki-interface.ts")' on 2026-12-09, 12:30:54 UTC (v2.17.23, R v4.6.2), do not edit directly._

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
Query: absint (3 ms)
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
Query: linter (4 ms)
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
{"type":"response-file-analysis","format":"json","id":"1","results":{"parse":{"files":[{"parsed":"[1,1,1,6,7,0,\"expr\",false,\"x <- 1\"],[1,1,1,1,1,3,\"SYMBOL\",true,\"x\"],[1,1,1,1,3,7,\"expr\",false,\"x\"],[1,3,1,4,2,7,\"LEFT_ASSIGN\",true,\"<-\"],[1,6,1,6,4,5,\"NUM_CONST\",true,\"1\"],[1,6,1,6,5,7,\"expr\",false,\"1\"],[2,1,2,5,16,0,\"expr\",false,\"x + 1\"],[2,1,2,1,10,12,\"SYMBOL\",true,\"x\"],[2,1,2,1,12,16,\"expr\",false,\"x\"],[2,3,2,3,11,16,\"'+'\",true,\"+\"],[2,5,2,5,13,14,\"NUM_CONST\",true,\"1\"],[2,5,2,5,14,16,\"expr\",false,\"1\"]","filePath":"/tmp/tmp-1064716-zEMt8fO2ksjx-.R"}],".meta":{}},"normalize":{"ast":{"type":"RProject","files":[{"root":{"type":"RExpressionList","children":[{"type":"RBinaryOp","location":[1,3,1,4],"lhs":{"type":"RSymbol","location":[1,1,1,1],"content":"x","lexeme":"x","info":{"fullRange":[1,1,1,1],"adToks":[],"id":0,"parent":2,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-1064716-zEMt8fO2ksjx-.R"}},"rhs":{"location":[1,6,1,6],"lexeme":"1","info":{"fullRange":[1,6,1,6],"adToks":[],"id":1,"parent":2,"role":"bin-r","index":1,"nest":0,"file":"/tmp/tmp-1064716-zEMt8fO2ksjx-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,1,1,6],"adToks":[],"id":2,"parent":6,"nest":0,"file":"/tmp/tmp-1064716-zEMt8fO2ksjx-.R","index":0,"role":"el-c"}},{"type":"RBinaryOp","location":[2,3,2,3],"lhs":{"type":"RSymbol","location":[2,1,2,1],"content":"x","lexeme":"x","info":{"fullRange":[2,1,2,1],"adToks":[],"id":3,"parent":5,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-1064716-zEMt8fO2ksjx-.R"}},"rhs":{"location":[2,5,2,5],"lexeme":"1","info":{"fullRange":[2,5,2,5],"adToks":[],"id":4,"parent":5,"role":"bin-r","index":1,"nest":0,"file":"/tmp/tmp-1064716-zEMt8fO2ksjx-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"operator":"+","lexeme":"+","info":{"fullRange":[2,1,2,5],"adToks":[],"id":5,"parent":6,"nest":0,"file":"/tmp/tmp-1064716-zEMt8fO2ksjx-.R","index":1,"role":"el-c"}}],"info":{"adToks":[],"id":6,"nest":0,"file":"/tmp/tmp-1064716-zEMt8fO2ksjx-.R","role":"root","index":0}},"filePath":"/tmp/tmp-1064716-zEMt8fO2ksjx-.R"}],"info":{"id":7}},".meta":{}},"dataflow":{"unknownReferences":[],"in":[{"nodeId":2,"name":"<-","type":2},{"nodeId":5,"name":"+","type":2}],"out":[{"nodeId":0,"name":"x","type":4,"definedAt":2,"value":[1]}],"environment":{"level":0,"current":{"id":2260,"parent":"<BuiltInEnvironment>","memory":[["x",[{"nodeId":0,"name":"x","type":4,"definedAt":2,"value":[1]}]],["#sink:output",[{"nodeId":5,"name":"#sink:output","type":4,"definedAt":5,"cds":[]}]]],"globalEnv":true}},"graph":{"rootVertices":[1,0,2,3,4,5],"vertexInformation":[[1,{"tag":"value","id":1}],[0,{"tag":"vdef","id":0,"source":[1]}],[2,{"tag":"fcall","id":2,"name":"<-","onlyBuiltin":true,"args":[{"nodeId":0,"type":32},{"nodeId":1,"type":32}],"origin":["builtin:assign"]}],[3,{"tag":"use","id":3}],[4,{"tag":"value","id":4}],[5,{"tag":"fcall","id":5,"name":"+","onlyBuiltin":true,"args":[{"nodeId":3,"type":32},{"nodeId":4,"type":32}],"origin":["builtin:d"]}]],"edgeInformation":[[2,[[1,{"types":65}],[0,{"types":72}],["built-in:<-",{"types":5}],[3,{"types":4096}]]],[1,[[0,{"types":4096}]]],[0,[[2,{"types":4098}],[1,{"types":2}]]],[5,[[3,{"types":65}],[4,{"types":65}],["built-in:+",{"types":5}]]],[3,[[0,{"types":1}],[4,{"types":4096}]]],[4,[[5,{"types":4096}]]]],"_unknownSideEffects":[],"_ambientAccess":[[5,{"reads":["#options","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}]]},"entryPoint":2,"cfgEntry":1,"exitPoints":[{"type":0,"nodeId":5}],"hooks":[],".meta":{}}}}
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
{"type":"response-file-analysis","format":"json","id":"1","cfg":{"graph":{"roots":[0,1,2,6,5,7,8,12,11,13,14,15,16,17,18,19,23,25,27,29,30,31],"vtxInfos":[[0,[2,0]],[1,[2,1]],[2,[2,2]],[6,[2,6]],[5,[2,5]],[7,[1,7]],[8,[2,8]],[12,[2,12]],[11,[2,11]],[13,[1,13]],[14,[2,14]],[15,[1,15]],[16,[2,16]],[17,[2,17]],[18,[2,18]],[19,[2,19]],[23,[2,23]],[25,[1,25]],[27,[2,27]],[29,[1,29]],[30,[2,30]],[31,[1,31]]],"bbChildren":[],"edgeInfos":[[2,[[6,{"id":15,"when":true}],[12,{"id":15,"when":false}]]],[0,[[1,0]]],[1,[[2,0]]],[7,[[8,0]]],[6,[[5,0]]],[5,[[7,0]]],[8,[[15,0]]],[15,[[17,0]]],[13,[[14,0]]],[12,[[11,0]]],[11,[[13,0]]],[14,[[15,0]]],[19,[[16,0]]],[18,[[19,0]]],[17,[[18,0]]],[25,[[27,0]]],[23,[[25,0]]],[29,[[30,0]]],[27,[[29,0]]],[30,[[16,0]]],[16,[[23,{"id":31,"when":true}],[31,{"id":31,"when":false}]]]],"mayHaveBasicBlocks":false},"entryPoints":[0],"exitPoints":[31],"returns":[],"breaks":[],"nexts":[]},"results":{"parse":{"files":[{"parsed":"[1,1,1,42,38,0,\"expr\",false,\"if(unknown > 0) { x <- 2 } else { x <- 5 }\"],[1,1,1,2,1,38,\"IF\",true,\"if\"],[1,3,1,3,2,38,\"'('\",true,\"(\"],[1,4,1,14,9,38,\"expr\",false,\"unknown > 0\"],[1,4,1,10,3,5,\"SYMBOL\",true,\"unknown\"],[1,4,1,10,5,9,\"expr\",false,\"unknown\"],[1,12,1,12,4,9,\"GT\",true,\">\"],[1,14,1,14,6,7,\"NUM_CONST\",true,\"0\"],[1,14,1,14,7,9,\"expr\",false,\"0\"],[1,15,1,15,8,38,\"')'\",true,\")\"],[1,17,1,26,22,38,\"expr\",false,\"{ x <- 2 }\"],[1,17,1,17,12,22,\"'{'\",true,\"{\"],[1,19,1,24,19,22,\"expr\",false,\"x <- 2\"],[1,19,1,19,13,15,\"SYMBOL\",true,\"x\"],[1,19,1,19,15,19,\"expr\",false,\"x\"],[1,21,1,22,14,19,\"LEFT_ASSIGN\",true,\"<-\"],[1,24,1,24,16,17,\"NUM_CONST\",true,\"2\"],[1,24,1,24,17,19,\"expr\",false,\"2\"],[1,26,1,26,18,22,\"'}'\",true,\"}\"],[1,28,1,31,23,38,\"ELSE\",true,\"else\"],[1,33,1,42,35,38,\"expr\",false,\"{ x <- 5 }\"],[1,33,1,33,25,35,\"'{'\",true,\"{\"],[1,35,1,40,32,35,\"expr\",false,\"x <- 5\"],[1,35,1,35,26,28,\"SYMBOL\",true,\"x\"],[1,35,1,35,28,32,\"expr\",false,\"x\"],[1,37,1,38,27,32,\"LEFT_ASSIGN\",true,\"<-\"],[1,40,1,40,29,30,\"NUM_CONST\",true,\"5\"],[1,40,1,40,30,32,\"expr\",false,\"5\"],[1,42,1,42,31,35,\"'}'\",true,\"}\"],[2,1,2,36,84,0,\"expr\",false,\"for(i in 1:x) { print(x); print(i) }\"],[2,1,2,3,41,84,\"FOR\",true,\"for\"],[2,4,2,13,53,84,\"forcond\",false,\"(i in 1:x)\"],[2,4,2,4,42,53,\"'('\",true,\"(\"],[2,5,2,5,43,53,\"SYMBOL\",true,\"i\"],[2,7,2,8,44,53,\"IN\",true,\"in\"],[2,10,2,12,51,53,\"expr\",false,\"1:x\"],[2,10,2,10,45,46,\"NUM_CONST\",true,\"1\"],[2,10,2,10,46,51,\"expr\",false,\"1\"],[2,11,2,11,47,51,\"':'\",true,\":\"],[2,12,2,12,48,50,\"SYMBOL\",true,\"x\"],[2,12,2,12,50,51,\"expr\",false,\"x\"],[2,13,2,13,49,53,\"')'\",true,\")\"],[2,15,2,36,81,84,\"expr\",false,\"{ print(x); print(i) }\"],[2,15,2,15,54,81,\"'{'\",true,\"{\"],[2,17,2,24,64,81,\"expr\",false,\"print(x)\"],[2,17,2,21,55,57,\"SYMBOL_FUNCTION_CALL\",true,\"print\"],[2,17,2,21,57,64,\"expr\",false,\"print\"],[2,22,2,22,56,64,\"'('\",true,\"(\"],[2,23,2,23,58,60,\"SYMBOL\",true,\"x\"],[2,23,2,23,60,64,\"expr\",false,\"x\"],[2,24,2,24,59,64,\"')'\",true,\")\"],[2,25,2,25,65,81,\"';'\",true,\";\"],[2,27,2,34,77,81,\"expr\",false,\"print(i)\"],[2,27,2,31,68,70,\"SYMBOL_FUNCTION_CALL\",true,\"print\"],[2,27,2,31,70,77,\"expr\",false,\"print\"],[2,32,2,32,69,77,\"'('\",true,\"(\"],[2,33,2,33,71,73,\"SYMBOL\",true,\"i\"],[2,33,2,33,73,77,\"expr\",false,\"i\"],[2,34,2,34,72,77,\"')'\",true,\")\"],[2,36,2,36,78,81,\"'}'\",true,\"}\"]","filePath":"/tmp/tmp-1064716-ytRQIIEPbbCE-.R"}],".meta":{}},"normalize":{"ast":{"type":"RProject","files":[{"root":{"type":"RExpressionList","children":[{"type":"RIfThenElse","condition":{"type":"RBinaryOp","location":[1,12,1,12],"lhs":{"type":"RSymbol","location":[1,4,1,10],"content":"unknown","lexeme":"unknown","info":{"fullRange":[1,4,1,10],"adToks":[],"id":0,"parent":2,"role":"bin-l","index":0,"nest":1,"file":"/tmp/tmp-1064716-ytRQIIEPbbCE-.R"}},"rhs":{"location":[1,14,1,14],"lexeme":"0","info":{"fullRange":[1,14,1,14],"adToks":[],"id":1,"parent":2,"role":"bin-r","index":1,"nest":1,"file":"/tmp/tmp-1064716-ytRQIIEPbbCE-.R"},"type":"RNumber","content":{"num":0,"complexNumber":false,"markedAsInt":false}},"operator":">","lexeme":">","info":{"fullRange":[1,4,1,14],"adToks":[],"id":2,"parent":15,"nest":1,"file":"/tmp/tmp-1064716-ytRQIIEPbbCE-.R","role":"if-c"}},"then":{"type":"RExpressionList","children":[{"type":"RBinaryOp","location":[1,21,1,22],"lhs":{"type":"RSymbol","location":[1,19,1,19],"content":"x","lexeme":"x","info":{"fullRange":[1,19,1,19],"adToks":[],"id":5,"parent":7,"role":"bin-l","index":0,"nest":1,"file":"/tmp/tmp-1064716-ytRQIIEPbbCE-.R"}},"rhs":{"location":[1,24,1,24],"lexeme":"2","info":{"fullRange":[1,24,1,24],"adToks":[],"id":6,"parent":7,"role":"bin-r","index":1,"nest":1,"file":"/tmp/tmp-1064716-ytRQIIEPbbCE-.R"},"type":"RNumber","content":{"num":2,"complexNumber":false,"markedAsInt":false}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,19,1,24],"adToks":[],"id":7,"parent":8,"nest":1,"file":"/tmp/tmp-1064716-ytRQIIEPbbCE-.R","index":0,"role":"el-c"}}],"grouping":[{"type":"RSymbol","location":[1,17,1,17],"content":"{","lexeme":"{","info":{"fullRange":[1,17,1,26],"adToks":[],"id":3,"parent":8,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-1064716-ytRQIIEPbbCE-.R"}},{"type":"RSymbol","location":[1,26,1,26],"content":"}","lexeme":"}","info":{"fullRange":[1,17,1,26],"adToks":[],"id":4,"parent":8,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-1064716-ytRQIIEPbbCE-.R"}}],"info":{"adToks":[],"id":8,"parent":15,"nest":1,"file":"/tmp/tmp-1064716-ytRQIIEPbbCE-.R","index":1,"role":"if-then"}},"location":[1,1,1,2],"lexeme":"if","info":{"fullRange":[1,1,1,42],"adToks":[],"id":15,"parent":32,"nest":1,"file":"/tmp/tmp-1064716-ytRQIIEPbbCE-.R","index":0,"role":"el-c"},"otherwise":{"type":"RExpressionList","children":[{"type":"RBinaryOp","location":[1,37,1,38],"lhs":{"type":"RSymbol","location":[1,35,1,35],"content":"x","lexeme":"x","info":{"fullRange":[1,35,1,35],"adToks":[],"id":11,"parent":13,"role":"bin-l","index":0,"nest":1,"file":"/tmp/tmp-1064716-ytRQIIEPbbCE-.R"}},"rhs":{"location":[1,40,1,40],"lexeme":"5","info":{"fullRange":[1,40,1,40],"adToks":[],"id":12,"parent":13,"role":"bin-r","index":1,"nest":1,"file":"/tmp/tmp-1064716-ytRQIIEPbbCE-.R"},"type":"RNumber","content":{"num":5,"complexNumber":false,"markedAsInt":false}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,35,1,40],"adToks":[],"id":13,"parent":14,"nest":1,"file":"/tmp/tmp-1064716-ytRQIIEPbbCE-.R","index":0,"role":"el-c"}}],"grouping":[{"type":"RSymbol","location":[1,33,1,33],"content":"{","lexeme":"{","info":{"fullRange":[1,33,1,42],"adToks":[],"id":9,"parent":14,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-1064716-ytRQIIEPbbCE-.R"}},{"type":"RSymbol","location":[1,42,1,42],"content":"}","lexeme":"}","info":{"fullRange":[1,33,1,42],"adToks":[],"id":10,"parent":14,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-1064716-ytRQIIEPbbCE-.R"}}],"info":{"adToks":[],"id":14,"parent":15,"nest":1,"file":"/tmp/tmp-1064716-ytRQIIEPbbCE-.R","index":2,"role":"if-other"}}},{"type":"RForLoop","variable":{"type":"RSymbol","location":[2,5,2,5],"content":"i","lexeme":"i","info":{"adToks":[],"id":16,"parent":31,"role":"for-var","index":0,"nest":1,"file":"/tmp/tmp-1064716-ytRQIIEPbbCE-.R"}},"vector":{"type":"RBinaryOp","location":[2,11,2,11],"lhs":{"location":[2,10,2,10],"lexeme":"1","info":{"fullRange":[2,10,2,10],"adToks":[],"id":17,"parent":19,"role":"bin-l","index":0,"nest":1,"file":"/tmp/tmp-1064716-ytRQIIEPbbCE-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"rhs":{"type":"RSymbol","location":[2,12,2,12],"content":"x","lexeme":"x","info":{"fullRange":[2,12,2,12],"adToks":[],"id":18,"parent":19,"role":"bin-r","index":1,"nest":1,"file":"/tmp/tmp-1064716-ytRQIIEPbbCE-.R"}},"operator":":","lexeme":":","info":{"fullRange":[2,10,2,12],"adToks":[],"id":19,"parent":31,"nest":1,"file":"/tmp/tmp-1064716-ytRQIIEPbbCE-.R","index":1,"role":"for-vec"}},"body":{"type":"RExpressionList","children":[{"type":"RFunctionCall","named":true,"location":[2,17,2,21],"lexeme":"print","functionName":{"type":"RSymbol","location":[2,17,2,21],"content":"print","lexeme":"print","info":{"fullRange":[2,17,2,24],"adToks":[],"id":22,"parent":25,"role":"call-name","index":0,"nest":1,"file":"/tmp/tmp-1064716-ytRQIIEPbbCE-.R"}},"arguments":[{"type":"RArgument","location":[2,23,2,23],"lexeme":"x","value":{"type":"RSymbol","location":[2,23,2,23],"content":"x","lexeme":"x","info":{"fullRange":[2,23,2,23],"adToks":[],"id":23,"parent":24,"role":"arg-v","index":0,"nest":1,"file":"/tmp/tmp-1064716-ytRQIIEPbbCE-.R"}},"info":{"fullRange":[2,23,2,23],"adToks":[],"id":24,"parent":25,"nest":1,"file":"/tmp/tmp-1064716-ytRQIIEPbbCE-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[2,17,2,24],"adToks":[],"id":25,"parent":30,"nest":1,"file":"/tmp/tmp-1064716-ytRQIIEPbbCE-.R","index":0,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[2,27,2,31],"lexeme":"print","functionName":{"type":"RSymbol","location":[2,27,2,31],"content":"print","lexeme":"print","info":{"fullRange":[2,27,2,34],"adToks":[],"id":26,"parent":29,"role":"call-name","index":0,"nest":1,"file":"/tmp/tmp-1064716-ytRQIIEPbbCE-.R"}},"arguments":[{"type":"RArgument","location":[2,33,2,33],"lexeme":"i","value":{"type":"RSymbol","location":[2,33,2,33],"content":"i","lexeme":"i","info":{"fullRange":[2,33,2,33],"adToks":[],"id":27,"parent":28,"role":"arg-v","index":0,"nest":1,"file":"/tmp/tmp-1064716-ytRQIIEPbbCE-.R"}},"info":{"fullRange":[2,33,2,33],"adToks":[],"id":28,"parent":29,"nest":1,"file":"/tmp/tmp-1064716-ytRQIIEPbbCE-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[2,27,2,34],"adToks":[],"id":29,"parent":30,"nest":1,"file":"/tmp/tmp-1064716-ytRQIIEPbbCE-.R","index":1,"role":"el-c"}}],"grouping":[{"type":"RSymbol","location":[2,15,2,15],"content":"{","lexeme":"{","info":{"fullRange":[2,15,2,36],"adToks":[],"id":20,"parent":30,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-1064716-ytRQIIEPbbCE-.R"}},{"type":"RSymbol","location":[2,36,2,36],"content":"}","lexeme":"}","info":{"fullRange":[2,15,2,36],"adToks":[],"id":21,"parent":30,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-1064716-ytRQIIEPbbCE-.R"}}],"info":{"adToks":[],"id":30,"parent":31,"nest":1,"file":"/tmp/tmp-1064716-ytRQIIEPbbCE-.R","index":2,"role":"for-b"}},"lexeme":"for","info":{"fullRange":[2,1,2,36],"adToks":[],"id":31,"parent":32,"nest":1,"file":"/tmp/tmp-1064716-ytRQIIEPbbCE-.R","index":1,"role":"el-c"},"location":[2,1,2,3]}],"info":{"adToks":[],"id":32,"nest":0,"file":"/tmp/tmp-1064716-ytRQIIEPbbCE-.R","role":"root","index":0}},"filePath":"/tmp/tmp-1064716-ytRQIIEPbbCE-.R"}],"info":{"id":33}},".meta":{}},"dataflow":{"unknownReferences":[],"in":[{"nodeId":15,"name":"if","type":2},{"nodeId":0,"name":"unknown","type":1024},{"nodeId":2,"name":">","type":2},{"nodeId":7,"name":"<-","cds":[{"id":15,"when":true}],"type":2},{"nodeId":13,"name":"<-","cds":[{"id":15,"when":false}],"type":2},{"nodeId":8,"name":"{","cds":[{"id":15,"when":true}],"type":2},{"nodeId":14,"name":"{","cds":[{"id":15,"when":false}],"type":2},{"nodeId":31,"name":"for","type":2},{"nodeId":19,"name":":","type":2},{"nodeId":25,"name":"print","type":2},{"nodeId":29,"name":"print","type":2}],"out":[{"nodeId":5,"name":"x","type":4,"definedAt":7,"cds":[{"id":15,"when":true}],"value":[6]},{"nodeId":11,"name":"x","type":4,"definedAt":13,"cds":[{"id":15,"when":false}],"value":[12]},{"nodeId":16,"name":"i","type":1}],"environment":{"level":0,"current":{"id":2290,"parent":"<BuiltInEnvironment>","memory":[["x",[{"nodeId":5,"name":"x","type":4,"definedAt":7,"cds":[{"id":15,"when":true}],"value":[6]},{"nodeId":11,"name":"x","type":4,"definedAt":13,"cds":[{"id":15,"when":false}],"value":[12]}]],["#sink:output",[{"nodeId":15,"name":"#sink:output","type":4,"definedAt":15,"cds":[]},{"nodeId":25,"name":"#sink:output","type":4,"definedAt":25,"cds":[]},{"nodeId":29,"name":"#sink:output","type":4,"definedAt":29,"cds":[]}]],["i",[{"nodeId":16,"name":"i","type":1,"definedAt":31,"value":[19],"iterated":true}]]],"globalEnv":true}},"graph":{"rootVertices":[0,1,2,6,5,7,8,12,11,13,14,15,16,17,18,19,23,25,27,29,30,31],"vertexInformation":[[0,{"tag":"use","id":0}],[1,{"tag":"value","id":1}],[2,{"tag":"fcall","id":2,"name":">","onlyBuiltin":true,"args":[{"nodeId":0,"type":32},{"nodeId":1,"type":32}],"origin":["builtin:d"]}],[6,{"tag":"value","id":6}],[5,{"tag":"vdef","id":5,"cds":[{"id":15,"when":true}],"source":[6]}],[7,{"tag":"fcall","id":7,"name":"<-","onlyBuiltin":true,"cds":[{"id":15,"when":true}],"args":[{"nodeId":5,"type":32},{"nodeId":6,"type":32}],"origin":["builtin:assign"]}],[8,{"tag":"fcall","id":8,"name":"{","onlyBuiltin":true,"cds":[{"id":15,"when":true}],"args":[{"nodeId":7,"type":32}],"origin":["builtin:el"]}],[12,{"tag":"value","id":12}],[11,{"tag":"vdef","id":11,"cds":[{"id":15,"when":false}],"source":[12]}],[13,{"tag":"fcall","id":13,"name":"<-","onlyBuiltin":true,"cds":[{"id":15,"when":false}],"args":[{"nodeId":11,"type":32},{"nodeId":12,"type":32}],"origin":["builtin:assign"]}],[14,{"tag":"fcall","id":14,"name":"{","onlyBuiltin":true,"cds":[{"id":15,"when":false}],"args":[{"nodeId":13,"type":32}],"origin":["builtin:el"]}],[15,{"tag":"fcall","id":15,"name":"if","onlyBuiltin":true,"args":[{"nodeId":2,"type":32},{"nodeId":8,"type":32},{"nodeId":14,"type":32}],"origin":["builtin:ite"]}],[16,{"tag":"vdef","id":16,"source":[19]}],[17,{"tag":"value","id":17}],[18,{"tag":"use","id":18}],[19,{"tag":"fcall","id":19,"name":":","onlyBuiltin":true,"args":[{"nodeId":17,"type":32},{"nodeId":18,"type":32}],"origin":["builtin:d"]}],[23,{"tag":"use","id":23,"cds":[{"id":31,"when":true}]}],[25,{"tag":"fcall","id":25,"name":"print","onlyBuiltin":true,"cds":[{"id":31,"when":true}],"args":[{"nodeId":23,"type":32}],"origin":["builtin:d"]}],[27,{"tag":"use","id":27,"cds":[{"id":31,"when":true}]}],[29,{"tag":"fcall","id":29,"name":"print","onlyBuiltin":true,"cds":[{"id":31,"when":true}],"args":[{"nodeId":27,"type":32}],"origin":["builtin:d"]}],[30,{"tag":"fcall","id":30,"name":"{","onlyBuiltin":true,"cds":[{"id":31,"when":true}],"args":[{"nodeId":25,"type":32},{"nodeId":29,"type":32}],"origin":["builtin:el"]}],[31,{"tag":"fcall","id":31,"name":"for","onlyBuiltin":true,"args":[{"nodeId":16,"type":32},{"nodeId":19,"type":32},{"nodeId":30,"type":32}],"origin":["builtin:fl"]}]],"edgeInformation":[[2,[[0,{"types":65}],[1,{"types":65}],[6,{"types":8192,"cd":{"id":15,"when":true}}],[12,{"types":8192,"cd":{"id":15,"when":false}}],["built-in:>",{"types":5}]]],[0,[[1,{"types":4096}]]],[1,[[2,{"types":4096}]]],[7,[[6,{"types":65}],[5,{"types":72}],["built-in:<-",{"types":5}],[8,{"types":4096}]]],[6,[[5,{"types":4096}]]],[5,[[7,{"types":4098}],[6,{"types":2}]]],[8,[[7,{"types":72}],["built-in:{",{"types":5}],[15,{"types":4096}]]],[15,[[8,{"types":72}],[14,{"types":72}],[2,{"types":65}],["built-in:if",{"types":5}],[17,{"types":4096}]]],[13,[[12,{"types":65}],[11,{"types":72}],["built-in:<-",{"types":5}],[14,{"types":4096}]]],[12,[[11,{"types":4096}]]],[11,[[13,{"types":4098}],[12,{"types":2}]]],[14,[[13,{"types":72}],["built-in:{",{"types":5}],[15,{"types":4096}]]],[19,[[17,{"types":65}],[18,{"types":65}],[16,{"types":4096}],["built-in::",{"types":5}]]],[18,[[5,{"types":1}],[11,{"types":1}],[19,{"types":4096}]]],[17,[[18,{"types":4096}]]],[25,[[23,{"types":73}],["built-in:print",{"types":5}],[27,{"types":4096}]]],[23,[[5,{"types":1}],[11,{"types":1}],[25,{"types":4096}]]],[29,[[27,{"types":73}],["built-in:print",{"types":5}],[30,{"types":4096}]]],[27,[[16,{"types":1}],[29,{"types":4096}]]],[30,[[25,{"types":64}],[29,{"types":72}],["built-in:{",{"types":5}],[16,{"types":4096}]]],[16,[[19,{"types":2}],[23,{"types":8192,"cd":{"id":31,"when":true}}],[31,{"types":8192,"cd":{"id":31,"when":false}}]]],[31,[[16,{"types":64}],[19,{"types":65}],[30,{"types":320}],["built-in:for",{"types":5}]]]],"_unknownSideEffects":[],"_ambientAccess":[[15,{"reads":["#options","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}],[25,{"reads":["#option:digits","#option:width","#option:max.print","#option:digits.secs","#option:useFancyQuotes","#option:scipen","#option:OutDec","#option:*","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}],[29,{"reads":["#options","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}]]},"entryPoint":15,"cfgEntry":0,"exitPoints":[{"type":0,"nodeId":31}],"hooks":[],".meta":{}}}}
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
{"type":"response-file-analysis","format":"compact","id":"1","cfg":"ᯡ࡙䂼ࢀܠ墠⹰ₛ⨢灓䤦栱䀭&℡ᤨ೨‶™堥樲Wؠ㰤䠧〬檧ᅎŢ尵礻ᬅᜲ╌⋈夥峴獊嗳䧊彬⢳ʰfጡ䊐Ōlဢ䲙獑җ㘱瞠傱▊祵ᄨ咸䕍ᖳ䮦嗵㢔ᤉ㛎άᜀג䀢㰠ተ噧0䨫րٔᓺ僪ö⅞ᐭ䬱怫熆㢀⃒*呋བ༲⻱拐挗笧䉬ᙇؠᗢϧ玑ᥙℋ⹌ṧܴ眱䋴  ","results":"ᯡࠣ䄬Ԁ朥ᢠ⹰ڀ■㚑䤦檲ⲐŒ≎ĸó⻀ᬵǸ吠拀ຨ㠠禥Ꮚᐰᨀ㢦瀠‣怫₱⧠ᝪ劭᫺⨡䲂ƴŔƄ¤ȄȠ峀˙憮牲凃㮓✾㸢䉧溔㤦⫋㗈L⨠ጳ౬怪ဣࠠ吡稠䄽ຠበเβ嫹籡㉮唦㴵᱀૦ᗨˈ඲â፼仂⃎晀吮㥳䰚呕睎⽟аⱊᔁ甥⏈兕ਦᬧ䲛敔Ⲱͳ敫玱畖Դ㎿Ⲏ㔊瀍吮❔ٕ垤柺㹃㻲䒦椾†犍倅㦩嬻䛈声←厯⩔ⵖ䏁᭸崹䰸㥍憅䱩玭፿ᯄ偬ₔଠH₶\"晠ȉᘠ᛬φᥒԥ䏂䊬㋦⊠fQ冡ʤ):⨰d㘠૦‡栠┰+癰䄒絎Ӑ⁨⠲捣榈.性᥀ᄵ╵₡䚠Ừ߇҈+悦⁠ࠬঃ橠䬠ਆϚ⁥㒵Ǻ㋘ᾳ瓺┌༪Φ皿⏰ദ摥㙆ᮀご໼㖸梏⢿晳ᢂਧ̺য়ぜ๊䘳㨯璸恂⌧㠒ᓜ竘䌤橰嵱䉲㡴滑䴉缚㞷㒁淮篟一⸺ᵿ标ᙊ敞Ꮦ㱘୶⎐䒳┧㜚⠻̡䉊ၓ㷺僙檨ᢨ䧺⤗ݵ僄∭䜣⁍憈涐斡䡾⊈摙授䶂ϡ႟沋〴瀙捺⃩᤬᫫奮ⷩ祡ⱋ䕉⭈ᖅ█䂱氈㭎悉᝞慳桁柘ཤȠ⢃沊侓榛⽻檋漦῱ἷ漚㾏氛⠠᥻ഴ攰䁰᰸℃⏨㣘ᒚၩᒧୟ欺む泪ザ⛨㥎❠礡⑊䔩ⵉ故⫈浔潺爻൙恈ɸ㝀ላഷᒢ┕棩ゎആ崗ᢢ庛ȡᵈܘ䡴䌢㈹ᒠ⌒ሡ浀攠⤧♢摽淣瞀殴惮ᚘ㴫斘潛泛呁ᎋί戙炑ᰥⓏტ涄Ⴆ瓐᫤ಣᶤ䳜ᆆऋብ洂囅㬙᭛͘Ơ撞⫋⶝⹚墦擹‶書涊ᣚ筼ؒ๭њ⣑溹囩浚枙捤筜晕樅ዶᒘ眆᰹庰ʚ䫴Ϧ⬞ᾖ湵杴䓦埻᫤ෂ媷即⚾刡ᓈ᫇悽ᇷ㓴ះ僦⿷೼ᚇ烫ᑤ泲ᓔ⣱樢盺῔Ⅵ䓧状ᛤ㣎ᙷ绞ᾚ槁䱄᫑ጦ羐䌬単デ䃨ἄ⛴㧆㫔㚦窬ᮬ烳Ẅ࣋ᱦ泒ᄆ嚰戶祗ሄ擏ᨠ級⠄洠嘡ʽ㟏䋭䎋⋸屣拤劸匋⚴㋌嘴䂍䞴૒Џશ㠔⬖㐬ᙎ㨬秆埭ၘ㡡媻◄儎忇旌ឭᗢ㉕嗲ㅏ哩቎壙僕ᜏ扶続婇␏尛嫄畖新߷句㑔嘂㙗ᔰፕ䡄挻㼃⥕罴圻䥊ⶮ೐W爅㑮䜕㫉䯀獽ၦશ㖍⯊卣⊋䶁眏ࠪ℠倮怣嶝ඬ㓿㷊㾭⋇p᮵⸙㲁ު䶏㔀晫約燁Ĺ兵嚓哔⨤㚖䘝㾮ട冸ΰߚ◇⩛⇐ᓯ䃖丢瀻糆娦㺱቙ሠ୘ᝠ⑈盒⎈-汀瘹㤴൰洵ㆰ娧ڃ⋴៉⚐٢獪㘙ۡ⁔䣆⠡縫⓰ᘠᜑ櫢⯭඙ۢぅ䉅ⱦᩒ੠摩੺佨຿椐ᜠ䀠Ș♊؀䚰䐠ā婢॔㣍屲ፂ㈤椰ᝥ䷞㏀ἕ㕨⠪㑐༴ث栽䲣єࢠ⺃潼˱ഺ恡Ե桚тᅣ唿υ⤆ⱭɑƊ㑖ഡ䐢䲔㟲⭅䄐燂擧ᔼ傢怠১⁶䪵煅粀ؠᵎ␟⊶䢬T捨䃤ϩ㪱ᴺ⼣㉭匒ៀₕ┞఻粨泳ᘦ拺㝥唤␧㺭ⴳ䅑ဦ㇤᪱ᙂ㋆ㄢ悚犑ᨦ㤐ܬ〨䤼䋡ቨፔ⮣壅⇒ᕠ䓘¨পࣗᬲ㚭ቒ⭄綧儘噫䂖ᐌ䓧 ऍᆵ䖳㞣∡㰊䝔៪㇓㥔Ѻ旍քѹ犣奭ᄷѝ䠨䱋⌓㈪ᱲ䗌⚪㹪礷䷹㕍①⁕㆛♲硵¨允倭ቸ㋠⑅䇺Ң⦆悰瓆犾摩䐨奀ዢ䭋筈牌嘰ⲁ堊0卸䖵઀ิ碱ᇺਣေ⥖摷≼ऒ㚲䦇ፆ絒咲櫋አ䳵浸㒄模曰Ө\"禽⍵㕿゠ᘣ᪑睴⹻甚儓滗叝㓲絵僰巑昺⸬穰媮ᄈ亷䣐ֶ硤Кลᣱ⣄ॺᱲ娣牸ୡ㹶㵑剢樯媞ๅ塵㗡嫤㫞毋㼷籱ᘦ應⣠危甆卻櫆梍㻕涙ઠᮊቮ漍㘳痴䫤刭樼哈⠨璠⏌嘼垽㓁畺ᨻ㻁㨣㟐ൽ㞎喃܊⇁㕩◱孪⭐梀ɣࡗᙶ䒢㪑Ⳅ乹⒐ŀ㯍筕㾶祄㍦ノ曷沵䊫↧唪㋘寡ⳕᕾᙺ䮰⋄⡍延䔸喪玹୰畴জঁ簻⬒⣝⣽◷圻೙䭹ㄬ擇ធ潌涞⤖⹾ᙗ匠拗᪴Ⱜ୴෪䰿᛼⥵䉝㔾厛㫀嬣㬄㭩善瘺৚洳䛺巡䬊䟋橯㞕絏槅ȋ糵Ἕ䂡භ婧㇟ᨃⓊᴤ͆栎䁬僭⁖捙刚秋䜡㙵䅥㫡呌囓⡃嫰ᵂ・䯖⛛ࢯ䓮乩䔉䧿‍䷻㗚埋憜㯄檫哬眴܏窭ᙽ╞嶚㪷㴳⠗Ⲣ生䲦繿Ứ檪⯼ౚ垚࿂₿☖䭛皞砏犴Н_湂儆ₙ朌᢬坽剒㈭ơ委ᤡ⹐อ‷❀棖磧們厈⇍⊅摐ጶ庪皳੢梷̐汻ḹ∈婃䫕═̺搼䜰綎卻ᖎⴹ犭堔䙘ᗬ㾇沉杘粎崔്尼য়ᶫ⇶Ꮓ叇淒᚜格挀瑉發᷇ⶂᕚ⮾忆绋⛧㔿ྔ琹惸巋寅卛姇䆆嚕ᮌ獖壷涭尦䪥従澹猵岹儋㞡渾̞ษ䡼懐幋䢜䭝媗䊎᜻⬽⓷㖄纽京屽Ҙ摨纶禗๑棍௛㘮九Ờ㽛櫗க㤛䦹笼旍㾊⿕杺䚎帣๘䁲廈䇞㛼擖ᕴᛩ䔸涵廻川䗼痗㢈稝濕仱乽夽᧯㿛橑敼崖翡䘥㍈㻶㜕巟曟屻⚜嬾笮Ƙ㰙棘⋰庍䢝௰㱳䒖巨燚嬍❵澔㴤䳋付嗐籇㐼剄碻ᚅ᪌絕⧯ⳳ罻后ᢇ垜枀ᕻ㨜䭱縿Г㚥硞ᘂ窷㚖〒㗯؊犲涜㴬彋掚⼄⧫妒漺㦷䰈忯洖೩ྦྷ䵽弛橗๴殏啩ⶂ澟⻳羕庝掽叀淭䩖ሓ㬠È厃ᬽ筛怍娈ޖ㫽儵简⎔ᨍ䆜㢈㭢⯀⹭礏坂㡒儣粭ྖ⥝庭⾄佁⫇墜㾊Ὤ穓䅵ᐍ眮㰇䰽媀᝽穮䦢稆ᜥ㯧׵㘅嶚竗凜堈㶌㤨㱕㠼㎋嬳䅔攇潔槹䪢:Ñ磛侬Ὺ极㣣嚜ℏἳ夓䗔঎惃⢷䮣㨹极欸⍼᰽វ妿䤝㰴坙棿䃍᠆悻ި㴼砅⮉ڣ僼ඌ㝗离䷍怋罠ᭈ⿌㐾͇㫀䞭琺ⴼ筥䶌䠽䃴؛䃢ȉ䄃媷咵櫅Ⴇ磨₢⤴⃊ᢰ⹜搶箄箅ቃ樂獢毈‽漂᝭砷呢▉ᝮӯ峝稰畊等䁢斀潢套兌帾⬿г䉜帇Ⴤ案㊽者छ㯴㹂ᐌ宏ᮈ™ᘲ惦欥䣣封棈㪌⎜琅徖䛏厢ࠂ烧ҿ心㦎ᤁ䟘㧜༺潩䘀㑬ĸ歳㢟峽叉㜿禕冂田᭪嬠㎑⨴湨ܜ怄焾Ἥݔ☼┼䃡ᯄ⾽㤱䃠億㳣ᢇ坟ڗ䙠分⣧塴☌唹ℊ㣈㩂樻¦Մ❢㴸ଣ䘫依梷፳䕸⃕⠂4㢣孼᠉䜨㫘ⷝ码潘殗幣嚈僡竻對䬻符䓲ㅃᨽἶ䟒㹍᤻վ㫖偳☲攌⛔㵳洼擫䟸ㄜ⌼㽮◼⇣㲱დ梨⏢戳㔏д⏝㖌罠䛟専Ή磳氜㱂㜆佹⑛亥གྷÌ竲㸢緄䓔䔍䌭䢵䣬┧䍲示༱❬₳мℂ◱咲ᐲ伪╌⍜ા೅⑂⮂ಶ梧☼ⳣ崰㓪穋嫝岸ᣔ㮵廳伴璩䓚㵓抷ᣩ⑌㛂䆲壘╔▼⪿ⓚ攥䂬媽ソ笊⯃⪷僓䕶⌂瘻䞋⚅䋲細波卖⾲皲ᤓ䔪⸂碶甚妜㘔ℵ缮堢〜θð☽䐢咲 ȉ⅗梓㖤捥恌奱䩣㲆慵ठ⿥㙥ፕ䧕匌䦻੉ٹ䧃ॄᏼ䅬㇈䆇Ŗ䇥䡨寚偶妊仴䦦㩊ᜃ䧢厦ᭇ䦕睧ᮄ畃姊癜慧灌曄瘌䕘ߨণ侴櫧慔㨋煬䖆൛滳䪄涥㣁ۻ਀䴅ͮ㧋䧷㬇时燻俘唷р祵䳷₧ᵗ৔⤘篇余噟ന瘇絅䘗䤬䶃壄㨀ⱀ瀶啨׸య▴灝◂䲯⚅ॎՙ䡢奇獈㺴䮴娶䳇祸⡼斦塝奧དྷ䢴⯸䔣਴䔴埨禰⩈紴篼伝牰䨶壗旣倒唙Ӎ䦫䤄歇磐礲⧪猦䓀煋䥫ᬅ䵃㦱⾲夶孉☍俊男拟慺⨨埆㿯熁త帆䁁祃㜤琄4䱕矨穇猈ᛑ䣫撔㎳ᖅ士ₜ氅அ氨䅣䯳ᡩ眱䟉Γᒥᙒ禁㊧ḙ࣭纗ੇ၅拎Კ檨孅㸩埔⬺奥曍㲋Ⱁᏹ弓皓ଚ啩⧈熖⯎居ṍ汴琖ᒉ䅌Ύ⪢幎䩍֍各卵㯎㢎琁囎冫慫歄ᇕ䠗則扚写嵊幵层ᚵ⍈䆷猵ᦥ獋䶋Ꮜ峕嗎⶚毻槕李涙⋼埪㳮ↁ歰彮Ꮝᙠ⬨垵惋ಞ੪巡࣊⍩ੱ幥⟍䕫拑峭⡌╤劸媵ẏ╿ᭉ壡ණ֐ᭇᢁ☖⹤ᬕ兙ㅈ喞絭ᶑ獭喕卑忙➭஝宕操Η㖇利帉㵎፠㏈ᐅ‬㹰氝厈應券毞ⵖ桩ᦆ⭮塍Щ厗崉偵偋女᫳᳍ⷈ㷋䰃槭緌ᦊ䌞嚅絪ᆅ櫥夭勌䮅匄儕ֈ㭠剑嫅仮换⩞岵⥯枏毰嵕⽒梉宎彭ゎ⥩宫屍ᢋ慼ᫎᝎ㽅孹厽嚭炍坫寳圍㏯据䫝呭ᯩ፦嫩嬱䌊敷ȳ孆┋煪㫶徱朋円㪖弥崏㷗᪅ᠡ橩ᙵᩧ崭玎ྖ୧卝剌㞃搋嶞䘎એ䉔噉妬絺寅ᠹ⠏澌㨡埽瀉妀穢卹䃉沒瑰㟉䨍悬䫋徕娋羂䬽彍Ռ⮒竺嫝ྏ⽷⮝Ᏽ寭᎟⫽䘩䀪哘り❲⠠㓃ᣌ⋲嬰瓆⢩ජ庵䂠昀vᆴ惋࢘㥒嬱筌摴Ƞ䧑⠪槮䓒匰㽙䑨⸤䶵墲䚦柒η䓑攜䪒玷泅摪洒ᘣ岢䟤喃㮷⩛擀ৡ⾰⫄㩟ጩ堸கᰟጹ従⊉笳᪽఍㭵筹喽夐玂㴓吕愊礋竟弝匋䎂⟰㕍⣊ì⭜ᩣ尓㵸߬棥ᓊ䃿媫᠅㠻₸珫ᚍȊ᭤屲㚣㋈⽹㫇╅櫍惶琐㶍㨊攃匇卥坪㿅٭樍ᨺ刿厚僣梬㯈㉉匝䘭枱穰ᣕಮ❰⟯媹ြ㦔଎挅䢹枔⠏傕䠈᝷㰞圝琿ᖇ稺㥽຺⯏窦ᑣ=乮⚷姓滯û㰛ᥓ㢽ᳱ㮕库䚻熒ݥ彳↏㽧竎勳爆䦔篲㝵䈿犚嶾㟳㟍ṫ綦㵣Ὣ೽ߗ岓⦺㄀㪿壃燍䷇䞞ゝֽ礒橯傖㖼㍨⟨㾩氏㎞朰墓༉糹⟜〫࣎┊ۡ㚳㰻峬娺屣油⌅篾刓禮綗杪㌽湿紊✡㟑媽䎟ᛊ㿽⚸併嫇営㡻孢ᜋ咫煉㴐ۆᎭ㲊儛籗巵絈䳮簚岅ヨ憜枲ᕫ媎Ⳡ➉㒖く橾⚼剱塋洅⋙咓根᳷ᘲ㶓碔崄ᚙ㯱⇖坳㌾噋摺ᬋ晍㋽楺続嬑㧫ս㽲嚃㓙啸Ԇࠇ။䁸圄䯁㛳塺ଃ㋚ㆻ税᭰ࠚ㶚㑸穦ᚍ㩓ῷ嬝ܽ㾫ܴ൱ᙀᄽ⠬䶙៪㥫痓奭ᛇ᚝穸泶㛢㐻嶽涛䫣㇫祿玔㛋㯫浸櫩挰㣻಻᫯❭ㅋ傺䫡♀㑳᷾ᶖ寶᯽ӽᜈ᫵㹝揹嶉皯㖣嵹惣㞎㓻ᅿ罩噴儓㈻㴅埽叻䯫嫯嬿㈩杽䴋圉Ἵོ❷圌僭厈ܖ杈曭泭㋧䨿儻伊䛻嘯㬻⋎㓻砒咻簿峫㋠纭䀻᫧㞵嫽᥻朙ห㟛ᶍ㼒嚎㐫俿㈈᝕㰛㛻刖ڎ᚛硼䈑囸纻䕜望招㷅建挟㜰笳ސገ癁፨ቾ䂊࿛圽㿫仿䜃ᎅ◻戄嚎滛≞枈㚂㝋⟻䴚๯㒳㿼圄信㽇ᬈ廼寥㋻乞曽睞㭋⇿爓瞵ṍ烌⛹㞐嶳फ़稀垜筻㓖宂ᬢ灣啝㛤巏㣫൛⽶保嗝徎禐㏩弳⩘懵俉㶧孛匝亏㤇ᡈ漍種㵱烹ᓧ仰獕₈嶍໲琛Þș矚㈷ᕙ㈋樼筁䣙爑⟊灗獟䄝྘岷ࡻ刐伳㍻䫍㓮⿺㣧撍⛳晚ᱷ桙⾚អᡭќ嗲༉恕〢㺐㭿ኇ⧼凷來妧搎㘝ᬌ耋טሉ⎼爻㷏㋾件皓㷜㊆⸲翍͹✆⚆疛ミ懪嬪㻽梛ㆁ㜤祳瓙⫧矫㻋㵫䏣༊㚁奙宒Άぷ䯸䇼滀竛䵊೽澍㭣ǽ拿ຊ矝槾猌睲ᓷ缹懰ᾋ᦯晾ላ仁缇㲘৯澦牽凞绲廄痩晛湻䉎祆⯝㐞☸徛Მ䯦⨵缷猈䭲⹩犷枻෺幆絇ᵺ喑溠窗ၟᷩ垕熯䥽ᘕ堀痯嵙ᯠ㬬牕焋㤄盩㸗⇛⫂晱ု喽笐♷㼑໙洘ὗ㞝廚㷶孜紿ଉ凰簃ㅯ幈氈༾㸧㣉϶ậ瘓ᣝ滼⺛塯燘昈佩瘛犙ᜅứ犉枛欆狽珙ྞ⨚Ḫ縷਽帇⯔繓䇿替Ẇ㝷䖙䟿溶㩏ᛜ⠚暑ỷ䃼瘚㿚盫ⴝ搉帻熇朙灼㞖秿ጚ婪ᾢ皻䯞篶纆ᓗ峹ⷱ氅粟ෞ៨ᬭ囿煝⯴᩻灛勺弚ď喾⼔筓擇ⴼ笗⧰㌩籦㊿䜶⫙怌管仏㤧⾺ࠡ⇳߳梗ె咯弾䘚㷯ᷜ㺡ᯏ泛✝ೕ⟰䜨䱓爋岲㬘戄⺷纂⬺⁥㾼⸕៨㽆䲀௤䃾Ⓥᜍ俓窣㩗梯㕬ն˽彟Ჩ焳䪾翸䀷Ꮔ渪㩠᷏֝淕⋮Ď汙琍媞ẛ笌䏍⸢簎惷ポổ⿰ྲྀ嶡璟䍒❚样忉ຝ㫍漟⺜杷寢猵㱛盃䦒⸦切㾷廃窃淧జ䈨⿼漤ఽ盻崞㮘=ⶨᛴ砡检䄝䨪毰均㐿煋卡䵛縍䗗Ứܓ⌗᯼勅ン堼戊∉੦঱碉楀䜅ֈ䟃⢬䍄✽ɩ෦⛑ᝦ䘀≡Ò䚐ሙಂ㪬䑀墻⍖䋺⌈㽦✲紤ㆩ摅ᆸ氲ᚩᙑ㲶捣⨌㖙Р✸岉管Ɔ竘ᓟ⍼昩姢愒˺狀㮞㔙氵৞縬ۯ擠䕍᠑寴殈䐓眐㬞䶚凈柅㻶Ԥᤣࡢ䘨Ꮼ⃍⵻珘ⶡ㾥┇ၯ㹧㨗捝Т⤫㱝₿㵒ୋ孁ᵚἈ㾬⌓礜ᑠ䖵嚒ⵡὌшࣅᤁ傛·⁥憾⥼ᴀ䢢⠓㡌缯τൟ䑮ἦ瀃埛愤䝷攷⼽稪ῥ惮ᑍ瑫帖’渱㛘↠פὀ硃 矫䥈⍾୧忡ᔧ䶋᫐㮈ᢠ湣娐ᑃÎᦩソ䩚᝻圈㻒纑箸Ꭸ噄ጒ埪⼷ᵁ灟䡞愥甲恿ᚾҐᠫ̓厓忩伴䋧痝僾㙦怋暭冇ᬶ昀䌽ᄨ⏧䣄㸍ତ⻖យ䀴傁嘬秃月橔ậ篮ޛ尣癤⡞榻⏅墅ᅛڸᖧᇂ搭扈焋峷ㇿ䴁ቛ㞂䑿凬ۼᏗϣᜒ㱙ᬷ䎅吐㦱ዦ㴰႐ⅵ䚤ᩀ梃戨Ɏ够紾ଏ䒦➙䔸䢄内穂江ⳃ溨桑⤖㵇烋䃪ᑧ唶ᶦ慹䒟濈滣禯汘棟⵭໐㳱࢙㞆珃Ȅ䛺᭸碃氩䡑ᮇ≻ㆤ⎮䂤玅碗㈈䖤᧗㠜Ȅ䡕ᝁ戻़㠑兦⌱ѽṳ䕠᡿ᐂ炨⹞ì⶷࢕䲱柘儃汮㇤ւዓↂ⚩㑲⾐䲏坘⇡澥␍墐煂檮᠘潂ಗ幎᣶掁घ☑߹弸⊗ᅢ䜳濨愂ອ幉㥀ˁ㛫䐩瀥䂺偬熍䛓沸狂灩俷佐᣷੓䎑嵦戎疮爟㠶ᐋᆂ嘩㉘礂␐䢂ァ㴛缲⊀৔䕲Ὠ珣籭⑁崠䋋甘㺩歧Ⴙ翍ㅨᦩ椉㶃摭煴࣌就兛劑渤₻恦䩂╎᧝ଂᦪ⅝磂ፑष侑ౄ༵䉹兘ⓒ捏ᗃ枬牂䤆ጯ㒗䲩ヤ挳㾫公䓱የ斳䜔╇ᾄ削㘤≁殙墰㉬⇒Ҫᄸ伳抬䉄擫涇౬㺑⭸匹枮↡稵ᕄ琄澶橃捭拙਑䅩ᘘ⊼劆ਃ䮁ᮀ渲ᖫṁӂ协బ⽩䝇势沅঒䙞ᐄ园Ⲭࡋ┌掌䩺Ⱁ䵨缲媛ঔ䠍淿᮲ブ䙉ჸ扖侬⡩ե媺በ⨐⑩ႀ罝౮൏ᣥዦ䱽勡䏥咻ઔ庶䙼ἔ剳୬㩕ᓎ፟ਞ凉ᥦặ悂湾䜍ᶄ䡲䱭䍞擿綍畺䀁ᢄ樋䯆⥲䓖Ꮄ搲㟓祁Ñጔઐ㔡ᇻ倴◈橒▹杄扄ڪ涡㬾㧥皪⤑悄ⴺ㲌庥❶᎐懳Ⱚ峤ⴄ㶻വ䌎ӥ哋⊓经䗃ᘔ䥲綯籘ᢨኼ䣪㵹碤ᐻ➿ॾ┵溰箂ᓭ䅕甑቙൤ら担؅睏槸䙥ᒿ┣涮偌ྒ搂䬦㳹ↄ枅㱭ᅗ䞽᣸匽烮兌䳜匈䡊㺉來ᖄᎽ䥕ᮃᵹ᧳٨嵔䓀ጊ䢼㬞抅▹矂᧞⟢᠏⪃ᵯ♛哔̪೴㬡⚄沽屯槃◻Ṕ味፩䕚㓘卡䵄㰹ׄ妵١㻎⚵᧠熳竮㵰洝㶱䴌ⅹ䆇䮰ಛ㦜䞞ᄄ緣㣩ɒ瓣嶠俊㐩弅䲷ᑲㅙ柕Ꮐ刢檮Չⴋ㉨ੲ䀉䎦咴癩慔ӭᜌ玒ữᝎ梿㋛䪔⟙弦䦵媛朒敹ቜ穒ݯ཈ᤒ勂া⇾粄ሻ噱ᦡ敟ῼ史䪯祁睠匫䯆㣙Ǔਾ憹⇼ᩴᛲ㼬嵅娶傰Ŧ࢈㱦暥䙭ᆶ搰௨旂ㆽ崨᢭⌵䡔㍹΄憦ဪⅸ戆ᢚॐ䦭匩娢牞愆໙ᦁ䖥Ṣ祃䜉ፘ樒ᦒῨ坆泊珰䧎⇹籤侸⑷⺘♶ᣌ皳Ⅾ㥐࣑㋟䫟䧑ဵ吼๬䕛▖ᣂ绳䫩╊潶Ꮟ௞㫉⤥⺿ⶭ榾♟᷂琒ゔ⹒䳳㏉䥠⋹奄欺晨榦䘝᧬䁓峪́岰㐙䡪㱙氇㶶䪜㥵◾ᄜ捃᧭敗⌜压猩⑥㈄㢽纉䗗擋᭜劓㕯㥕潻ଂⰲⅅ慇垲穴֏➻Ᏼ篽ᎇ畟ë㍁䳓務ἷ⮸㹪䦠月廄綢੏㽗㲨䭛仩⇾症ℰ穩╉稯ᫍᰒ⥊⭍ዟ㉒Ⲿ㙙⁦ټᒅ䘓擇ᐢ淳禗嵕棌爦㚢⭡䠵匽Ɯ榹䒘屌䦢扉㓂⋖䩆䫉䪉㋧侴湹๷撨厜摫ᕮᅞ夠玷侃䇥ࣘ冿冏╪ᒃዠ噒ʫ⣝኷ኊ䫑⩑॥厵冑╚ᚴ忒噢秪≘状珊Ⳡ㲖焘甼暇䔷᠏ᰂ䊄䟨瓀㳹஗瞱⺉ᜄ⎼やᗊᔷ洼晳ይ㇧䃐઱䪟䀵戇♼և稔吻⃒䍊᠗ୌ挀ϧࣹヅ泇汾斖㥈呂ᚪ溢礬歴猜⯮⪉㌅皆䠹ᅦ绲ឲ厀䏫෩ӝ沺㍻䡅㾵怅≹祼ᥟ᛭杘䖳⇮Ⓠ䫱狃䤵≡⨆Թ䙥喙᝽ᜪ犍槭㋚❟䯧灙㧥વ䶲㕶ᖺ䜹杲楌ോ㝝⫂⭺Ⱁ㒵¶㩻晩熹笺圂测疗᫄ᤃఝ丵䛵ሚ垼粋禁敚媲䯋橊ᵑ㹥䩁⮹⨵喵䕰床㦞呂囪禳擫ᓐ猜牑⫉➙并䑸䶕早埔媺廊嵊勀Ⲿ⬬⮙☹偵猂料㺨唦凸擪ᗉ㳆㌊氙⬥⋉径Ꮉ抔ᖋ᠄厂籋䗎㕖Ⲭ䌅ⷮ⏉瑶⩱൱㤺䞭䈗ಋ⚗Ӌ挆䭕⡞ⲕ宴㟯㦉憯ᔺ妜䧊㧈扅⋱㌹ⶕ㎅旷✹涉㘖垶夊圊䏍䳐笙䮮䪾⦅˴º㪗嗶᜚姳ދ幩䫏㌇厛⿝㱕㜴啱綁ᖈ➚排涒睏址欀䭓⤣㭕婕獾祡痱ᘶ嵍؋㭉㽋䫉䭋⻽⧞瑕㜃繶╘㕖堟㊓⟌ᇌ睛୷ⵃ㏖Ỷ䍴㥣痴㕞僬丢㽀ൌ狏㍟⣵〪⵶ᣵᅠඇ昺廦珫₊燑嫁⩕䭺㙅⥷ࠃᙳ㪒撩姚綺嗈䧏䚬ᬋ⪓〙ᖷ璳֏ৠ᜶分䭴偯ᇓ⛞比濨ゕ㧷撵絹䵟咲幚嶒㳪ӏ䳻ᬼഃ㘅纷ོ妝禺ᘩ噒䝊穎狌⛴᪗ⲓ⁵䱖掱疂畒㟣␊䍲ᖊ⋜ˇ੭䬭㗥粦瓱Ӊ㦏喝摚弓璋௿挌嬢ⶃ⽍稤㣻瑣䶲㜥妊溲彊ᛅ✘ᬍ⬓⢙兔僸ㅺഡ㕩妲囒殈䇒ڹᴠⱆ㎅罴坽孫⧑㑠弶攺Ύ⫙ᛍ扆漪⥕䳕罾㪵䵎攡徶䄳掎ᗗዾᫍ⢶㢭⛉哵掣嗱㫮嗘击ᄉ䝜ૈ᪋⣡䓍湆ᓹ歶涡団厗ࢊ綊槊䛡宀⺝⺼ж䨹懙⇍ܐ檢畣嵁ㄤ䋂ₐ⸹༥↤婥契令ᒝ晢拨紬僀ネొශ⸒ܰಁᡱ摳ּ䛢挪ⅅ乻䋙䊶ఁ⸄ķ嘺ᮆ憿㛅媆娹暍绉䜟橸氣⛭ו泸⭿╂暪孆䛺ʋ揀泎橣䩣ℽ嫖໿⭪涭㔥妖玺磫佅嬕䪎沵∑冷㫲㲦䷤瑅婮篻ج寎䜏孧⸛ヽ翗෽㍻ආ琵哖兺國㗕嚸ᯁ歨ㇽ䒷懾撏丂㞸劂惋篏ៈ笐㩯⤋⦙箔௰䎗㕗咏ወ坲❊ෙ祺䮑ⱓ㕵捕揷塯涺䦓ፖ媋㦈曝Ằ㩲滯ⴍྷ国㖃㵋攍唎瞻䢍៎土ᩱ殕㻕璖睽㞛ⴤ㜃呲䏺埊᭜ἒ屼⩵㞚㑦揰䶄涋禅峦乺玌俄䤓㭓毟⇍⽴⇰彴ᵽ㗎忠䜋氈寓㼊笢槣ԉ㤇柱㭯綕甿僾䨛礌៙૘婃涛㬝䘻䧾岆嶑喺尗㞫忎ዄ㼉宿涻⓽㔗忱來媀㔉ᄦ䈛㨎೚⢽䭊洡䊅沘䁙罸υ㒩曌䃪㜌揙嬌㰋毶⦝僘偓歬ষ砕妡哬ᾊ൘㪧種ટ⣽᠔⡟᭵ϳ瞋孞䌊䳋柀Ƣ㬈剩◽ϕᇾ瞑淕噠㼊䎊Ἂ域溼㬰ᮓ㨡䌭娅ᄂᆪ嗊ᗾ篽凍矞勃ᬥ燷⒕ٔ෹㍪㶠皻姁廳娸揁䇝ڸ᥆㩵भ⫼ラ㷀ෛ嗞怛⤎範ᛸ䊤ᱟ㘵搕᱒⍲⏒嗀㵁䥚澉忏Ǖ⨨᭫⽽೔䡒䵸綳埆凄佫ई⢞㫌㭝⺅㽝ሺ^惭㹆ಏ庱砦➌城ƾܳ侳㼭ʮᱜ཰㦋圻ṱ撛ᔺ悑䝘୧斝㟣壷籗▍⏚瑍⃱䠵␽⢜䇴穔ᳲ⃥梯㣿惯␚ඨ㯳஦䀸炘㇔䛬ᣨ瘣Ḗ図Ć妗ళሄ程༹ᛅ㼓筻潉⋃夯緃⍶㶣眎ᱞ䧦䴻ႜ㻷竺ễ㓣亭䇳ᤏ絿౜㒡䱚┾浅ᆿ⊈ẕ㐃䶅硝椎㴠ᔋᠾ假確㟔৴޾潠揣嗥㱙䂃᧘ฌ㮺䇦䄺䷉৓䙱ὰ渝⮭ųὬ␙埼㼱䚓溊ৎ༇㭲ᬀ璃⦬➴歯捘东㠎炦࠽ࢁ䨅笾榏ⳃ眭㞺岜䍶昤㓁缃℻⢂燱⟺ᶗ✃瀔珷ऋ䴫ຠ塩為箉秝熥ޱ注簃㬬єഞ⌱㛽埱濪⸾Ⲅ槵⏹Ỡ碍ㄋѵ羊沌柅屡扆⨾⟖樐䝈᬴揃୬瑝唔厎䵱ᵌ糇罎窓䇲✜欸狣ᗉ⁝䎝搟ཽ堩箊冏ᚘ᫴⬏⮄桉ᤖ䇲㎟Ꭿ瘝屗Z䒮瓝঱䚽ᤗ㊃惭᝱഍喦仏她寧䪸粖姯㫌ẋ⛣ମѝ䔜Γช㑱䅇与廘榥⭭ᣬ⎳け⧻⤲խშ䕰䂬䴏帯令ㄦ◡∤五撆椻狜癓΅檭̍Ⲱヱ㫙淑–ض಍ᝫג瘤低末㱎壾爵㪰态␄形岋䁤㻵య從粛䄼⟆樓䚓᳘懳౬୙ᓼ綺䳙并灇冏䷷㜀ٷỌ泝啬 ⳶෻侏啥缆憺ߔ姤䙯ᬤ洓滬⽝檙厭ᘒ㖉緒㫍ຎ⋹劇Ⲕ猳䋮毶拦䗿ᜢ㦚枺䮺ㆉ⦶៘ᶼ灓᧭᭝棠ጥ៲㒙捇ாঅ䦵䙐ᴐ繓漕፟泼Ꮦ摇壱暆⎻Ҍ㨉止⩲披宭୘惩㏻ᖶ㫡兇䘉ኆ̺更富烊Ṏ招峾ก㙏ᢙ篇ɺ㊒⇂㬌娌籫㻬╗䋰縎Ⲇ㱙綵妹禁◟៨岲窓ᝯ⃳ᓠ㗧亅㲱摶娻窜戎ᝉᵲ烫Ṗ磚䬄ⶺⲖ㬁癶ㆸ矓ો晿⧥⬫㱷᛻䲁捞珆ㆩ⃆妾ᆂ喫牟濲惋杬ዓ櫣Ⱇ㜴㑅廋䒻㖘唟➑ᬊ汍痯㉐卨䌣《㹁懶奺皓㳸枛ᴚ◫䋏慜⫲殾ⶵ㫕粷歾傚ᘄ暗Ṓ硋婏滐峹絧⻕㔱筷撿療疼㏮櫴篋僯竞ೡ䎾乘圁稇⽹䃃ㆪ㫽䈐窋㼖曚䊞ଢ伝㚽テ皻⊑☊堃⻺漃炌㓙ۨ᏶ⳣ㣉呷ᇐᦞ燄㟇䥦翑曮楚泱ญ侥㻆硆ᒍ斄犩ᚹ奬炣㓬ᅓ笉⭔泔ㅞ絖啼亙◪បῊ摋ᆶᙜ礀揾䒽㟈姶ᒾ䧗嗤噣᭒洕㛮ۙᛮᭃ⸃㙕啪፺沏咽䟿ⶤ琋㝌࣑狺嬬嫳㉥緆Ꮍ窀ᘆ㚢嶔戻䭌൝ܘ於坎㟅灖糽柀ⷦ柉ᩌ绻╗帇⋰毱䷛ぼ峗祺于㗡枴Ḯ神⫕❹⫶㗋伋㠵婗⳼淝䷍ᚂ沂瘃唎秒哯⬢法埁䵇拋劑渖眫壟㒋ጏ䛘猛湼䴛㙖囷ૻ咈燥噶唿㤳ඎ兞᳣᭚浧㭵价䖻䞝ᗙ➽壌睫Ẍ⤎仾䎹涑〹戗㧼ᒄ緳篔姒矍᳍䓚⼛歫汷㵅益碫䦒䬚眶泺糛⭵䇛໻ᰑ湦㶭稗巼徖ម㛎嫨戧桗ߚ浤唶⽟㲡揶戎䮅盹㚇屆憹䓯㥟潠⌣丟ㆆ沷幸Ή狀㞛嬡憝墬ො㻠䯇溧囡犖៿ᮟ梮堏州澝ۗ⻛᣿୸ῐ猝林➽妊㸞橃⾶缣昏曑暁୔᾵㝣瀺᭻➇縐༊壧䀝➎㢑ଗᯜḜ濣秷囿殟␃᜿徸执᰿᫚⣬䟥淨珆洖䔫㬺劊㫘㟜纽皲᧱䆓ᵸ֭⿲㰇洌纔؏朰҆〓䓬Þ琥נⲫ坮呯◨䯜テீ売ᓦ㦖昸坢懪癁㄃᫛桸稳֣ᬜὁ羃┾⯝㓺䠟ⴠ砭榮㔸ᾅ䷨໻庡樃堽౛ܕ捨ỻ㊣哇姻撖揔堌㢗㜧✿忛ሂⷱ瞟㓣沜䐹⮝㷳䙶崮涋稿᪛䌔㭍濔瞎礖柹甄揘㝮彑櫻叕ⲟ彻ⷃ᷽㧳縝嵞඙瘖篇外緧䵤篺✅⠄涥ᑵ悖╺⟋昕༺㳹攇ᫎ䇔᧾杳㮀煓掯䙛⿙䘍໷ᠹ棫ࡽ傓仫㐆⶯㞓紶ⴒ㶞⫱᠑嬞眝࿍ⓙ⛰猠帝㻓䚯䄍́⸐⺍巺烻昬㵙᧼ᝉ汀罿㽯緼夊䧁睬壥懻熎ಔ处筎Ử羙⟗怶㦇⎿仞尙畻੿嗔伞啂䶋ヽ栮䷹洒瘄⼑ụ梋ឭٓ滵箝瀓㏫幧䍞欇⦣枎㺥濙޽ௐ☛尒ᶷ㧋䵮呙Ҟ及⾡㳱憧捽ᢟ⃾䝷Ἂ箋罦⛾焞ύ佃䡦畹㍽睓嘚ܡ疫㳆䇮䙚䮄▷嚽㮑碧楅䢝稂柪澝㋓狷Ø㔕沰⼚㿾纷㚾墕Ǩ㜯⻢瘉伯㓛ᤚᯉᴤ㸵㫧⥬溙䛡㮧Ṝ羫䚎⽞㬞㏷⾟孅櫛䕼䏕弊坛澋㤽塏㩘㌈緺濦㫒煛ᛏຑⷥ宇ṃ㬻牗㼾ட䯱㝑㨵敗ᅿ炚攇筤ὐ愩㟗Ὕ沊叾⛽㼽滇>條痭᝻已磛疏ᷞܕ㮤睿嬆縷⍾ႚ㨋㞅⑼猽婎⍘ଏᷡ綛㵭旻➽⦵Ӽ繘Ɒ笅碫狚᜚䷉澵㯎槇曼媕⸏᝕岔睻呖䂞⬘瘂Ὺ㓖瞗⡞皓ϼ㝶嶨疫政睝㌍ᰇ༽㨽歗᯾䐍ᗢ柉俴㛝渽䟮伎䷹濵㱥璗῿℗緾殐㐽・䋆ₘ猚焚ẗ㦭榯䭼䳛Б瞢彆矋徎ໜ༕揄婽㳍抻徽⧝⼃奲㶧㛋䠮犙娙䏠澤㮼欻湟唞昄㝥変盻式倾冗滔㟛䀂瑋碵ᄘ❪ཷ瑙㶻䣵⑘⾋⼙ᾅ㠮绯䧼毕懪埲㼙㭇振榘ܐ緶砖㵓癏⎼㔐ఏ慚忖琎乫窜䘜␈幘㽝絗枾ⴗᨑᝒ怆癇狮ኛዀ䟶䚄經棏睜䬙㧷保ങ盇尯ۜ樂磞เ福䂛㰎煐䷣䎃ổ紁総⋛爋垩⻾㾡㏧㘻㲛➔䚯俀呃⟈楛㺌⎐佦⌜殄匆秶·Åሡ㳒ቯ歆㸖抗怕䃩悠Ⲽ⠬怼ஙῬᒥ伪㝅↔瞲䎏ᧇ㤥߬᧴紀❏䰣稳䏾䴨䔅Ꮲન⶙୤ᒒ㼐䧰୴ᒡ㮯涨㲱Ꮁ䌀㸲↢暁ହ㡰⧸䋫ׁ㡂激⪅月愒⦛඄䌐捣⌧㩒瑧㟰䣢㺁泅ᜦ筵梫߬ɠ ⥽†ኢ⁂恄̠໰媱倮❞〸˝䩮ୈ峂ᨴ兡烟≌ᙜ㫢ᜑڗ眾㺵礫缤ዼ嘝㪨漈窭礧ᑾ渒搒⮝ⷖ媛䕿涝爂树⺽㛓痼ẜ䅰⍟ᾢ絎౏禧⌚ア⾯⏅築ᣰ禝ᘒ埽甊纋総燁㬘䠿⿌傭禅ӿడ丙攥录㾡忍⨮䪚㌁ᇵᨾ㡕泻ឞ̒寫ळນ箁䶮炚㾀޸ྜ箫悗仝Мᶲ』㠠ࡦ男ά妧矪婉ሞ匱娱㸴⌷禤⁂ᐕ⼬彉緫煟狟⬜栗ᢌ羓翯烿䩓చ⿱␵緰㕿橎㘛ㄇ㟵Ὑ姃矇煭ᆝ旾佾翦纫冿炞⑙䮬圿篡懷唯㜒ᄝ惀栒ᣍ眾㾰径⡫簸⏧獿朕य़Ⳟ渝仂砐栁埠羪㐽㺚簽;瘻ટ墠⧞潠昙̤尊㕤䞢來ỗ籷㯿犊怠㝏ⴾ⿼ⷙ帐ํ⿨ᯆ潻噝峯㥦㟻栿䩝ᇾ初ᠨ#猩熞丠⤍ᐡ検〦搖』Iᑚ缦撻縅礨ୠᛏ䌠回Ⱒ㨘瀪䀧䁐忍灢Ņ綨ѿ瑟䎈ጘǀ㧡Ɫ䈧䨥ぅ䀱ᒉ縶ϣ稩䒰ᵸٟ㾺㤝挘ဨᚤ㭦4瀹悸㇄࠙嚼䢠⎟㊞攣⨧砐根紻~㽼ĥ簨԰བྷ橠⨎᳚Ɲ䆡Ⱙ堷い䯋❥ṡ嶴管ᆥ潠⶷ᎎ☢߰ᤕ樎濣澿眱㙃河㰇㞆掫坆ᏺ榼招砮ࠂᷣ՘䄓ۮ̷磨஠ሀ㹠灡䔣℥昑⠾俭⁶㽭ŧ綂ҿ癗悀㴟㦞ጢ‡䰬怦‽ႜ偻Ȅȵ⊔ဓⷰ㗠乴眣Ⱈت砾ョ恵梟ǧ̢Ը␸ᡠॠ䣡炣樦ဖ栻偞ႁ䃤䈑䄶܆ը᫐㫠竡䲢㋚✓ል⁂䟏㽊ṲᲫ檎熟旫哷㰞僜Ⱔ㠭檃㗤ࡷཙ庽䴧笠஬桀㍱Ⴁ䨝⦘ㄑ㚫柲硈繎Ȣࠌධ῰⟰ʡᮣ䌧ㄯ就ᡊၶ䂸䅚̂۬ࡨበ㸀䧜匢㉠嘬堳硃ろᖍ䅙⦖ڲದ䂐⅟ࣁ噩✥簩琹㡈䙕愈×Ή֬ࢨᤐ⦰珡噣⼧夬専䡅籗悬䆻͐筗㟳晷䨷ቁڢ檐㞖嘌濶垻缪䇟巸֟燈ኛ䓯✾獣犪(ࠄ῵偼䍰ĵ愥٣☴ᆐⲰ彡䎣ᒧ攪㊣⑕傧䆳ʾӒ੏材⣠䋡乢䬧㤨堲-ゟᄘ䴞䌙礲ࡿ某㑰祁僢㊤狂䨽㨠墀㎐憪䋃؏熬შ⪀獁ᦢথ央ᠲ䱓炎僾√䎈ᭈ囟擛䓰緞慼懛⫷淇廻㯋㽾ف㴧媛疤ᾁ厠呾⎌Ⳙ儯看㵯䁺挱红㷾煨԰ᇰ⇠洞啱ƥ眯䨦ᑁ噄Ż糄ǲೠὸ⹐厁索⶧ጬ╅摜恾僿䄦䐑٘ૻ∠沸揢䜦༫ᘾ㡐硰⃳慁ΰѾຬὨ㾴⍁搝砤㔯䰴䡃灩倮愹䌙؜ပ毸㻰瓾翽㐥涗砅⯿柕傷洃䉋毊ㄱ昷减ࠞ㙜᣻末耆毧䁥眯皤嵑⡈眙θグ䃞糢ኧ㷥縶ౄѰ惐ᆷ䍂աࢌỈ㧐曁団ྦ匮㸹汕硠僽懿䉃稆ຠᐸバ䢁煢⩦┭砾ⱋ䒖湊懣Ϡ䛶ಢᴰ☨庡㐜䦤Ⴋ㘴䉍ႊࣗ慯嵨祰෨᭿噳⻾㱂优᜔怀⑃᷄焕廈浸篃㈗挈⤰䞖ٍ剛ᨨḌῺৄ圻⁎ࣇ稶掂ᭆఐ氡ᘝ报碮制Ɇ墚Ãᇰ⏆ۡଲἤ⎰撱斣榦㌫ℶၞ⑤䃅ᅲɔ䞑ੌỄ䀐嚱䁂੦墳椾䩐⒊傳ᅏВ䞊஢昐♨嚁㾌嫚⢮⼌чҀཐ⇠㰨䒴໳汤⵳៚ᘼ唦ᴨ愊ỷ濋傩瘬⊆㮚຤拤⮀祱⺣ᕤ䤮唳籖呩烉㻀⏯҅༸ᖘ㡨丁峂瞧䒨㸰䉩硯Ⴔᅽ䏓܍৸῔ⓐ檱擃ḧ檫ᰵ穒墊⢥√≎䓊ඬᛈ㹐己⻃䤤窮Ⅎ⩖撅㼱岝䌍礥揙水㜷◁䧃Ⴇ䄑〶寨⏇㾋份紌㪭ఏ擘㳯េ㗣ᅧ༔叇߱˂὿ໍሜ㫃燛桯䎔᭚沜侚⊒沢匷交罝ࡊᡩ箝獇河䂥ⶨ㺃楘樔Ყ⟻Ꮛ֐㺬粪㭁ぶᛯ厢❞屢笻抬⤱扙⒁炾ᆲ紹ㆾ൯樬⻐痱ࢃ㞥䲫㰶⁛塪ऻ㺸∩䞁ࡼ‟嶗̡栝禹䜭挲௫ᶿᝣṮ䎬秴గ潤⠠䉾㍭㺦墯㴴ᑓ瑥ズ冊≮䠋୚ᢌⷈ硑ໂ灧䲨ᔺ癚澠Ⴇᅸ⌒Щᆒᓘ㇟⩒沂滥欖礿䙇㦽孂ㇻ㰽䟷疒Ṭ㴰昆檂满禭䔷嶣ⱳ䂨煚∨挋ૄᰬ㤠伞ࡂ坧಩攺㉑ᡥ墯ᇶ打䜺०ᖴ喈徎紃É厮〼⹆ࢇ変憭䶺碑獔ᛔじ䲦ဣ洦䐓ܰౝ岁森燧∦ԣࢬ᯼⣸噱ᅃყ䶪樶Ṁ↻Ì煮⌺姎盃榬㣀憑旝滤愪丰婂ឥ㣤⅄捡ҥஞ殭屈曱絘෤洡࠼湒䵋㣯慧投䚿ข᪔㾨圞冣٤ޮ攸汖瑽碩ᆯ⋄䝝ྦᝄ␑ɱ␲䵥㛢眱湐☠ࢠㄣ䑺䒀䡮ᶘ㓸帩ሃ矦Ⴍ甲穖⒗朩煣␛ۃাᤏ亘䵺䚍௦洭ᄿᩁ梗壅凕Ȱ篴૾ᨈ⻘并㸂怤ྭ昵噊咒Ԉ熇拰◅ઁῼ⡨愑尳䏧漨夸⩍ᡫ焞刖˨⚋ไὢ⤈亩ャ䟦桨㔰煜哃Ӑ䆦ᏺ䔯ഊኼ㯈箁歃⽤ڮ搹乎沖㣳ዄ挪ٖ皗敔㗿጑㭣§⑫社幅㑰⣥ঁ⍷ׁ璲┴␠㙁淣篦汫㜹兀璖䒿凚ᎃ䟀买ᖜ㬤丑㎃汄࡯̈́穘呭䣲া⌌⚑঑ᕢ┤箩圳罦⎭椾㹚墓ҳㅩ挒䠘䦦ᠲ⫤楱ড়ᡤ爮㼷㿪岄䝰ळ⍟䑏ൈᐷ刯≩獼廥ᬔµ恟汾澕免͉䟁睶Ể㶨綩Ʋ⟥ᱫ款池汨悺䥦ነ⚩દᅒㆀ共榲澤ၭ䊨䩗備┇ট⏅ݼ亊ᑒ㉐䣩挳⽇灨㴴楖౰Ⓘुᐌ䘙࠱ᵜ㵄洑厌ק噮䴳繛㊒ᓽ䨛屲堥ఖ᧧崸捡⍬䩅ί圹䑅窶烘অ⊪♀䥉᯲㯄淩漂៧伨䊲祖籣Ⓒ⤼䖺▜䮉መ㠄䔩Ⓜ爦Ŭ傻Ԯ䉨ᓪ窾ጅ砹೪᭲✈榩篃晆ࡪ䲷橆㉢眻㈓Ꮲⓟ࿺恰⧸兡墲忧䑮䈻䕟䊞ᓡ㛂᷈䓕特ᄟ僴伾䲲ᓧ㉨絃毾ɥ攒६叅⛢䛁ᘪ⁨瞩䔃㹇Ꭽ༱祒扦唏䤾剚➋ࢵᚪ᪤坩䥲湇㵪篋ᕞ⪅椇䦕ዸ▸䵮ᬪ㵴眩欲夥ᅨኲ恂ታ⦝⸸吇䠙㉎ᅂ⺈䞞㌂帛䀑砌ř࢔┄Ẉ䍉␳ーᦠ䙈嫑⪼㽅树િ祌⩽擶㰯ጇ⊒䣭᳊㨸梉楂秆㕫⢰敘⩷咺ौ刡❒䡭ῲ㦔椱ᓲ佄籩ᢷ煄᪅䣎ॄ᎘◬䧹ṧ峏Ⴉƭ懛岬ᄰ嵋ҝ⼼䘶ᔖ⑖乆ដ⃴簑⦽恅㉭漶畞䪛│䥷ፗ⛦䨉ᛪ㜀変òⱅ䙫㲰㵂扬甃槼絃␡䴉ᙲ⢔劉啰勅ì溌ᵝ煈璽榡北✦䤁ᢚ⸸歩Ᏺ䣥✕檸奖䒎㢶樓㲻秤䦏措㉤涉湍炧ⶐᲲ╃ቷ甇⦩㵛❾㗆ẗ䤿ᾮ㐴㔩ʗି㯱傺м㻂拺∓ง≀㹇⽢Ↄ䌊缒猻ㄡ⚄୉㫲掶˫ཱྀ⃎刿ඬ䊼ㄛકⱎ坫ቊ夛滞沌⠞䲅ᠦ㹔瀹噳㋅吒悾䵉⪞瓂᥆剈ފ䭝ᐨ⌔朑瑳埇棬禽䕁ና೪䇩ኦ䛄䰪ᓺⷰ嬒掲၆乬䥍婓栿㔝愣勼ҡ䪓ឦ㈬傉熲ゅㅬᨸᩆ㢃ᝊᦕ粈摚䰓曒㋔砑僒㗇ᆮ丱番ᚑᓔ⦮綋䟖䴏ⴢ␠᎑Ỳ潥潫▴嵞暊呿⦚ኛ䖏琎ጆ㞔呉ṳ⫇⫬⤈ⵊ檙ࣁ䪚剴篞伺ᔟ䈰䅹䙓㖅ルᄷё㒂㞇⇭㊂斑䶖悶◴戲ᄂ㭥端䨧祃ᚃ䳟⦃㏒暬䷫ᴦ⏬曹㭃ᐥ煯Ẻ㑉媉ᒫ⇮扖曭䣹ፔ㶫㱶੒痆঩㺹⹚䙣䝺ᧈ䉷ԑ䣤៦☕ⰩỒࢇ⻭嶼ౕ㪈಺∃勼昱䲉៪⢤䭩悳嚅կ皰ᭅ٥ვ榈偐昭䤂瀀∌垩৓碅⛪暰ॊ摠哒᧪秢摌䧀᜚㜨庑狳≆䜩喽ⵇ㙴䓌ᇵ΄☽侱ᢒ⛘漡䒒潺罩渱䝝ᙶ᳴᧒卐⑊䶓᫢㊔篩ᓣ὇䍬સ㱓ທ棭㨔猉攡૘ᓮ⼀䐹柒҅狫㶳䵓云崎㧿梿䙱倇ጮ⺠䕹㩓ᣅǩ־ᝁ乺ᴮ渱㎪栙ೡ懜㠌䧹磜㯥ᇬዡҿችᓵ㥖㌷◹䫇ᱸ✼爡╢ⴄ独㮺筐乭ᦞ⦎珱旇䣇ᆾ♔價䳓ᜆ፬憲ཛṦӇ妰叙⟓䲹ᬎ㚔䉑Ⱍ撄畨䎿㙇満峘㦎⊢柝䩂ᓦ⻌淑㼓匄໭笷ᝒ穠㢪⨑玵昂൫᎖㵼秙檓ง⩫掷坝晱㲴Ʌ獛撻䫏ᛞ㊼䨙㣲䃇㒯厼Ʉ㚛ᔍ稖牻柴䮏᧢⒬楙˳ᾅ୩欂ⵁಠⴁ慞䴻夃໻ჾ㏼唙⏼㻤耓嵀᝔᮱攍熰䶘晇亜䭪ⴼ奙厓氆奆ඹ⥟⊜彴榀搓旓䥵ᶺ⢼凙␓㶇䯯疹⽔⪆級祶牯擿䳠婖㬢伙⡓僄曪Ꮋ䵞٨ᬯ礫㎫❍俨ᡞ⿼縱⫒扇ǯྱᝆ翘㳕爛ኈ䖵俕ሚⲭ⌙㠫䇦呫稸䍖暒ഓ禹㎍攀⹖ᤞ㍔䄥滃䐴㡋䔺僝ẚ䋪չ珈ᗷ仟ᎎ㜜堹☪⾄塌ၼ⽎੷᳤⥼ଟ䙙ോᴄ㘼䂥戒ȇъ޶㕌ᚘᳶᦀઅ曯丟捁㟼岥䝳岇ᑨ疽╋㇗㓫ᦫ淽○䭟ẁ╈涥ႃ瘴௬㡰ヌᩩ˒稄珨ᖸⰽᕡ㛜䜉欪犥㑎㞵敉纞䌖祧卨旘⼓ᥜ㰌䄁Գ䀆ᠮֿक़Ṹ᳾私઄⓯䢠嗒䨢綎−涅៩⢲坐剹˳礴௪ᑸⷈ宱㼢唉䎓Ե౉㜲ヂ幹⋛姸獌ᕴ⻗፱㭂歱ࠓ电瑏ⱹቝ䅫⋮֍ୟ撵众ᔱ⸘嫹ဃ䛆䟮嶹櫤屸㳉㦁੦ᙖ伸刢⌸栉叓忄Ꮹ߯皦禧ؿ๿䳎窩䦜懆㶸咹亂ᔙ婡࠿፞㩑ὅ᨝Ք㋉䵤墠ὄ䓑⡍媄犓䬱慿Ꮄὃ᧌籪㯓焔Ɔ⋇Ў刪┴ᙋ汱坊䆍崇ᥚ獆曗䲈定⟐侙ὓḵṎ硺孅㊚泋ℬ㊍Ԥ⢿ᡑ㼛㔙ⷜ䁆ň王烊ㆂ䌅稇Ᏺᙌ⿸姎⎲嵥৲簆祭ஷ᭝慯䢺ᛢ䭿䝠ⶒቂ⒐紎㆓劵䑏喿繅ቴ䋻⤣獍ᖳ౷ἱ㬗ȥ爜㢤剋☊余䥹崔ֺ୮ᙝ䵸叩⬂䟥繪㴆⟮熍罅䇐䔁㥖䨠ᕶ俔尡㱢濥憪઴㣯禺歓榛ⴆᆷ㉲攌ⵈ崺㍂䲑箲燤倨䙰棊ᦀ㳢姁ዞ朙䨛ᓉ「篁኶穊涿棊Ƨ䋌旮䫁晊⮔唲╲䆅榪षᇪ沊䝟楪糲敌䯫ᕌ⫨彡⼜巙㴒༅噈ᮻ͘䊍挃ֺ䭹ᒏ䣐奱㠴継㨪喵⩫⹵擕亄㋍斊剛斌⽢၉㷂䮅享猅׬ֿ烈楨䋀ԣଥᐮⲫጉ㩜勅壓⵨ᑍⲎ㭝拏㔙旡䫃䐼⷗᷎ⵔ睅㫫㞶慬᡻峛㆞狥旺䩊ᙿ䲊ᒖ䴒䤉櫪ࡶ灈湳㳟ᙫ崆䖏琞ھ二呉⒈宅㋲ᾴ⭨ѷ棝ᦏ狺ᘟ䩃敕䮿ዶ㿿Ꮙ⽫⽚ቋ㬬余ž猙䕐⬼◡⬬從㶒溥經摵ࡌ汾䋍ᆘ䫔א⩍朁⧇Ꮦ⭼廅粒伇短Ⅳ呞ઞ㔊ᕯ䩍⒔ⰱឹ⬔怙⫬溙半礼幔榘⾇樀ਡᒮ⬉惎㹌塅番偶ナ梱僞皔䫧䧕䭎ᓁⱲ圦㥪怉⃪橶Ⓢ楲㽆䆞઻Ջ䮦➼⿴偮ヲ䈙ᜫ★湋炱ཅઌ൞؎䪧杺〟ᇋ倢澅欭◥ٌ๺狕窛䬆榃䫜啋䤍ᐉ⯔䅩秳⩴㉊⹹Ⳑ䕥猍׷挔嘷䣪墅㢼殥ᐪ⠄Ⓣ岰㣘祵紃䖬犢堕Ⱶᯞ㵊欥未㜵⣌㹻ೖ⦎ጤ斁ⲳᕑ⤷ᮉ㓴䎵獳尶䀖晷᱕榓拑冂䩝ࠑⱌ做壒簁吪嵷ノⱰ嫄ᖜ䬇㨁⪗ᒍ⪪匕⭲孅⏫᩵僨㞲䵓畡勵喹⯶呂䧪卥∂烱㽒㈇㩉㬰泇奻૞敮⩈䖑Ⱒ嚲㤺纅⛊ɶὴ疼䣁䥵䳑ᗱ⭾唣⹼庙⬢峉嵋䭷瓎ൾ䪰繣猟唳⪂啭⮪帀⫢峵汒碲烨䍲嫉憔ᬛ斱⮆▹⭚夑㺪絵။ࢉ㭎䙼擋熃䫊喒䰖攆⺰剉㾢䱥囲अৎ凌䭙畧᫊㖧䪉圕⯆带㙪䗥⿊ٴ姍ൽ䫂䵠᪣敁䬼擭⯢庁䂪丹櫫ᛵ⽋恶⋛畺櫑㖟⩅喍⬩៾㞊䱾歊㴶ᗌḼ囔疟㋛ㆌ㏸稃⢂嚇岒嫅ᛊႴ㲑娥燡ྫྷየ亐䮿ᬔ䑄兆␓੅ᥒҵ嵥珅屑⚁䒅᧘䪈⦡㎉ͽ㍬普ቫ㪇惐剸㍅俊嵳ᧅᵠϲ⯠⣩㣂叕ⱋ哴竊筱㳓䦂ଋ旨⨴喞⻹擹㳪䰅䭋䞄凌β拝൩欀䗻⮜䐡⨼容⶚䅕堫恴罫乷狔剠⫉ᗩ⮦ݯ⥂坅㈺䣕哫槧懋敵Ṁ啮㢿՚氝村⡾嫥㮚䳅ㄋ啴ᇎ煹࣋⵱⫦啇氌客⿆℩ᯌ洅൫ᵶǍ᭱Ềⶕ㌑姞歨嗯⠮咕⯬湵ᘂ⯶兪ή໕ආ竉┠ᨽᗦ⭶冕ℰ戕恋㈅孨乴ⳙↈ㢫畺⪯ڦ⧞妜⡺单⢋俷൏屶绂敱۴瘛⪌呂眻澅✛㟥۝翩繈歵㫜Έ猏瘐狻氋⭇⑅☤筵ᔪ汖䇈恻⛁䆅犹疞毐㛻⷇૭㱺峥䪋䡔巎䵲۔祲⪣෋䮨唈⻖夝⎼攵墋瀆҈ჷ⋉ඝܕ甪櫱垰溱勍⠂投疋᝵Í䭰懏ⵣ欁滓ਗ਼坸準廅㶲偵᜺Ͷ᧊൷懎浺଀當᭧堙⣌堘㹊潕娫๗䷌ᣱ䧉㖓̉奯欍哣⥒姕⏼䬹簌ᇷ⮯㹾ᇔ߇ធ唸歊垤洠倢ℚ曕୫䩖幉ɷགྷᶄ狶啸䌝ᖳ⵨廭⋈䧕嬺㪷劈㍻⧙繦抨嘙᪲㘴泞屳㱴何⎫敔乊烴潇䎖✚丆᫒唴⮦奍㟦彙ᦋ坴♍硲⫖斄䛛┴ᩓᜓ䢩卣㶬䣭絳嫷䚏䡿㫉䎃檶൷㊰㓄涪嚳ⴆ䲵䰺࿷׈ᑽ始捦ૈⶃ橰㒴橙劙㫂糵㡻䅶勌ൿ䣉冋糴ⷭ᪜牚Ⱁ嫹㻊箅ཤ潔⒋笅ы玛ત㔶屠㜃⺫ᩃ⾪履確ʘ暉劽凕䎚ᛂ䷽⩊╘毐填⭆煍槳㽵䦌⳷婙㎊✀㗅ᮮ㙅ⵙ幋㽨䗭楻䒇ೋ亰ᇟͶ᫅奾୦㒙ⴉ崽㡆夙Ὺයඍ׏廖喔ᴇ䷆孆ះⵞ品ㅆ亭慻策䖍₿䗑㖎岭䷜䫖㛪檉彋␈拍᡻䫗ㆍ䵲㧏୦土⥶櫲圐櫙剞࣪壵漻㥴Ꮟݻ惓綔⌀ⵑ኏♪ⳕ兵⮓⫕ෝ牕⊉❳◖፺䛾ⴺ᫇ᗛՆ呝㲺婍撺ᣔ嚍䋷ො瑶囚䷨宣㘊樵嫻⑶寵㫂⫔熋獵彞䶗㛭䷷ણ嗪椮勳⠆嚍捻Ô滎ɴ㕀宗㊰䷰㐿┫㚒型㱂棥㯔⮅ƍ嵱᧑䍴朆ฎ娧㘌澁心㋆欅ᾋ䙕ろտồᕾ⛙津ᮭ哸橵剛⩖篕奣㇗澋ƾ姁慯㚲ⷚ嫛擦⡽刱ⷆ皍䢲䂵䥩榎磂殇抡๒ᬿ❬㞅屓ㅦ䧍ۊ⩗ᜩ囶ט䵰䫈▗䶁ᓃ盛榢䗚剅ह硈璆㝱桡⍕扌▕檑ᝰ君泽⎔㕞扫䙐断䆇十ב䳥ㅢ㮵䞹䮹哻ↆ悅᯺穖㢌盿๒⭠㜚斄ᬱ䚧⺜啫㘒紙ܝ䦶䫋她秔ᎉ檧䷟᩼吾殒夋㥲總啫⻔糊㉽Ꮮ幽盩疔欏囘汭妓㋸篙੺ゔ盋䇺ⵐ፶ᢸ畇猃唏⨡嵣⛊䦽㫊暖榍źׂ简䬚浖䈀㟬栬娛⦆砍ࣺ更ᴌᣱ䇉箂ᛄ涎㭺ᐺ浍姌巆狩㗻秔䟩⇿ᣐកەᶼ⭄ខ溩嚇⹺祉棚嚔晏ό痖箌什ᷣ˒矿⮑咫∘汒ါ熷㴉羶ᇜ殒仴ᴶᶟ䓺淨樷䀂硽┺ࢗ绩˳旈䝿ᛌ畸䌥㙢氽嘋㢖樭ൈཇ⪏竺Ϛ㮁ԗ流嫄疞溥嗭✪植棺櫖Ĉ旼燊㮀㚹涾᭎疊䡋偓⒎猍揻⯖ᄏȴ৒㞅⻔ᶁᮄ㛺檶夾㦈杍ᢺ槶্国毽垎滮嶡Ⱁ㜽橢匛✦䣵௛緔眍姿❂纝漟浙⥝嗀棜冯㚚噝㌺⧔溋㍿᷃杲ⓧ丞᫋㜙樰堝⮚纽⃚ᱵഊ懿㗘㥤⼊洰䵺睬泻劮㱮瘶䐺⤔攋⏷Ꮐ䭢㛂ⶀ㪅㒳䤝寓㬎宍Ώ㽧ਏヶ⟐睱રᶙવ甊歭媅㕮猕畛⯴ʏ෺⇃佶盟湛娯㨎檧娣㈢屝搊恷₎姲ờ⽰眑疂寚甇䡗姙㘖九╊㭔㶎䯷㏆庝䛼⸜欕瑳樯怍⚾䴤哺໶与䇴柋湳曅嶘㬓㙵乣刯⥺塝礋㎕Ὣ珶ு歮㻨嵭˶瓥湃圷㣀㛽ያ㩕␍䯰࿃䩢仳嶏㯮疧海儿₾暙忺✥䪌㷷࿃幈瓷嵪㬣咝毧壹㺌憽◻暴垉㳿䏞䮗⛍἟櫙睵潗孷㢚௝ㆪ漗㦍ɼ櫈䯒ạ絷歶㜚沿嘵㧢湝ࣲ⸖਎䟽埔ඎ弑緾每璧梉孛㐎䰕䦋᧖缊⿿篌㎉眕清㬫盧⹏巯㖶旉䛒᳕໪狰彅垇廬痐ᬰᑫ榺渏╎䷽䅑皗䨈學俔掓ᬋ䶗箯斀᣷嚷⭾怍ᶚᕗἎǱ翛ཷ纹綰㯧䛟⡿倠筞渽⛚䢔㞏秶⡘៘Ậᵕ疬瑍泏姠桾䳖⯽惕⾏揳矏㝿庿ⶒ笿㘕榓巋㮒䫝‛縖搽⏷㇙罣䜕⸍篐ᐰệ呠皾捭娛啛曯翻Ϗ瞁⬀υ㰓甐ᣋ呿㪎䦝䋛ߙڏ珷⇕供廄Τᶂ砒槆Ꮍⴏẕ௜⡉᦬凴৺洭ຮ㪊㍘癑櫱ౕఢ࡮ᙛज़֫扱⻑შ❶痔綘甉倃姽⸈⥨ࢰ慁਽৻琳ჩ井Ⴏ屑ਕ畾恗䴚Ⓦ癈ංࡁ刨༸㌳ᒎT䁘⍦֨ḯཎ欶器⿀㨻ཪ戬ሽใ婣۰ħ䑿⎉㗰硚挭毦ᨮ఼簧㋰̪ࡂㆰུೖ༂浣׍甭嚄㑗ҹ僩≶䏀⧺൬ᬈ㶎េ曣䓝⬲缢梥稣∳桑㶡ۅ䗳࿮劳僚婞庰ᔮ㈔䦻⏃䞔❄䐑ېࢺ٨が㬲僚܊䂯ۇɘ߲ⲓԭკᵎ∴ᢩψ૬Ӡ劦㒶㡃䉜㐧´犰ჺ䈒∴䝏梠᠘㊀岡⤣≄咤࢞࿔ደ䏨緢࿢⸘㼨老妕ᚤ᤯愽珊戶嶊↵᦭櫂㬒Ứ㕌㝁崠撰烠Ԏሮత氰亥ഞ偤甂᫩૤ตਠᥦᢘ࿡ᝳ⪱䬦癿梍ご඙䯸㋃䡛Վ勡倠…䘧嘻Ń湗呴䚉T䗨఻ᆘ⎘爽᪬ℱ橞侯⣥尣⎫櫧㧹睅控ኰ㧃䭧湣ⴸᥫ㒕ၝ冨®䞖㍨呄㡺ངᐠʱ㺠〔ᢩ⤠♨⇁᦬扤攷ⴕై穁璹穛ࠢ墥猿晇僋༈␌㮂เ̿您枮䳚ڝ撵度剷滖䦈z掏哊ྷა㮇乷ᙾ㭉ᥣ侦ᆣ哧䥆ⰶ⡭p䅏桠⯎㤀ᠻᬹ़♜䲌瑋硚čℽジ]൐璮絑牛䲮猺梫ⲝ䤃潮⍥䞋༓倠࿦Ⲝ䋉ἡ⍠䛏ല⸔Ո擌Ѡ⪠琣ԍ㹞粒噎㪦⍹䟞೓ठĘ榀禡ᰠ➭植僅㲚嵲䘴䏗䚁ྲྀᰡ෧㟰ក捠䘡性弡㘢棡⠷僪ᄉඪᴨܘ攱厃ঠㅀᒂ乕℩䁌␬揟䘹䛸䌔в᫐⺃抠穒Ŀ䅙ᬷ仆የ⌵䚞稪ἆ᝸椩渀呇桬〤慑៧敎৉䈤⛩ᑋ厚ɤ此ᤳРᑯ㼾ѝ⊏㣽ਝ䠬⚞གྷ䐱䌰缲喕ʝ䔡ડ䅟⻊夞ዉ(✼≫ঠ΀͈㱰穇≬点⺠ኍӼ,ፏ戌临ܲ㋢剩哃᥆ᅃ撸䰨怲䓽ᆯ䎬䜜㧉ᵔǄ朏Ƴ晆㩬⯋ᥖ抟⓬䀥ᥦ⛸瞳烎咴澩䟀ᠡ⟠‣#倩ȴ7烉ħ䉄օ෈՞掳ᑇ乮岺慒䰡擲ᇦ⃅မᣂッ៩劳穦撔ோ㒮઒ᔍᴬ匼捯໰僪㯮䥉牳乇粭悿扶᪓ᔈKፖ❕硥ᾒ㗰၄๳㳆խહᕖ⪎哧䧪厢♼伩ᮒ㘄ỉ噮䛇Ѭᗱ㕘ઍ唑ী吏ܤ擱ᨊ㣔濉捐ᧇͯ䂺㝸䀦㔏ᴠ濇垬׶ᥖ䪈夏槹卾偀ÚҥĄ綤゠䕠⎠'⢞䘌ʔ撲䓃珇༭ṣᒤ⢁⌸␲䣅Ⴌ⃌፸▲й噳帀堣澢奒椢唎␲⍉䛩ൕᤫഠᨒᥕ⻧ࣇഽጊ緵䤭凩ⲳ䞽Ȱఘ෠က㭁ᖜ⨛禸䠫窂 偟䃓笿婒搘۶᧴͸䆆⚠␧⸦爿䠯ぇ墒曝㇫烀࣏䩹檝ᑃᨢ弮汗䑎摻ᨇ渼柝憓᧝䏬窑䒠㾡ይ־⭚᚜ⴄ姂⃇愱䰦䄳ؔ໾≠䕠產戢ⴠ㑆ⴛㅙ㌶瀵伺ɶ㊿啹慳ආ爁㖿磣嚏⳱ျ䕦枌ӺĖ㕸௹戀ᬬ绬κݞ㴧㤇懫庍ႀèƼු፩嚨ႇ䞭庺ɒڗ亠?⎓翆徚効଴ⲙ崈ᨁጰ晊佣Ờ༬珹䷐籡⊬乥⍕ኝഅ⁬㏥ّ七ᡆ㚆㟰នኆ暡䦾怩㰧㓪樊㍩䝩ൄང㛢䆹塰䰥䳮䶼⿮㚏棬䮅哶朹㋻᨜ྌ恹叓ᆇሣ᮸䭕ᚘᴗ㽹㐒朵伫᥶㞈൹岓湰৬モ❟嚎侜偔珮䙠Čᡍ᚜矑耖亇憯㦸⢫暞洃姧ჿ来佟ᮖㆼ梙椈澆㘻戥␦〧⁀㧺⍾ᡣ仓挮㠑ə咓 翮昗䝚䒸˪㧑㘀័ⶇ᪏ޢ缸䄫∶⑎೥剗㪓ᣣ槤晋䳒ᴕ׼盙牅⇆Ὥ㮹絚源ⲛ㨔䏠柛侣ᲥĴᏩ弽䛧窅ᨑ〥㪊䥻ၠ厅ٝȝ᥯ᗊ⣱绚唽䭲ܺᆎ汯᤯せ梠⇒瓜䴗ՠఔ៌繰㨥娾⟶ϫ瞋ǲ絑ᒌആ楝往栚懵縻德ஈ檇孏玒㫸㶭㯤ర環コ┙亲猷䜸ᖐ๑(㣻眻沖᠓X峌Ԃ摨䮫㜷繐㱹罘䲡䄎伝⷏櫌඙氩㼧㝞䠣㋛ᾶ炌Ѽ旓ൻ䇇㷐ࠊ癶氷弯⨦徣笚ĭ嶡㝚㆚澺☑ḻ涁⍸崕櫯ཅ䅨哱ῃᐺ㰲⦕ख़●୆ܹ㑓澐⣛㶡䭝碶洔఍寴⷏厎紿嵁㰗㒨ᠷ县⮡堩搛橕ሉ犃⢔➽⇢溣㰨括姩㣫ƅ䅫斷亖噼ၪ熝㌎í䭙ᯊ⸀淉䀂羭㕍纷圔㟉᳕ᯜ珋䆫䮅婜౷槙㮧㫞獽嬚⌗㵍㱟憇磷⧏䏅柫俅̱㵼疽ᡮ㬇喭纺㝟ᆊगী⍍朿ဏ䕱㲴ᛸ⤓窜棬⥋棓滗⌜稞畀l⺩⸋欒羁篫榶棁㹾ᙏᦉ䙝䗅䭥ᜡⲴ☥㼂琵秣漶㵖籿峽ւ䓈滤敄ᨱⷔ峿巛⏸滋㥔坌ᒈ㗻㦁ጅ睆ᅲٲ⺥ᒹゐ磗㳀᥷ኛ幅糘喅㋺僕䮊坜Ⲋ嫹㐂砞姝℻є㿌㓝䖛䃸Ǥ⯀穼ൠᬭ㸾⟅枣z䀯ᜋⱛࣁ猂ạĭ竦⺪夳操忏Ⓥ喽⫃嵺ง䒫欃䖿Ⱊ紝ⶴ彵㥲獵䜝Ủ㹗䵽寋ֆ櫱旧Ѐآ癠ỿ唯ⶶ珝㠦㱷ࢌ⁛䖙ĉ缇䯉៥⶿ᤙ㡆ೕ䔊佷狏牾竐֗櫰ᗲ䬸ざ⸦弥㈓⛅思囶㌭冬ㅵ槟儕筳⭓㫚⾃⹭ㆪ毡屋␛ፕ煿硐█崈⧦ㅂ៩ⰾᤠ˪瓚堳晷₯ۃ娡Ҝ处榳ጹܠ溣ᩤ㗂此 ൌ⌱ᄔǡ夊㈴瀑䔽੶堫䃼䣒抟ॠෑ咟䷘ġ姜㠬揙洪應碌⃹Ѓ斖۵L㍺ူ潱巚㑪瞑睳緦嗭〳ᇙ䎖ᓱㇲᯘ㠔䵹Ḅ༠ِੳ䫦䃮桳燐᎔ഋ䒗ࢾႀΘ䚻ɠ࿤ᘀ猇䡀搧‫?屄ැ㹚䁜⌔䛐஘ؠ̴㌇ߠ甠ᖣ犂ぞᦥഒ䅌涹境㳄碵䦓皰梍䓿ᕑ掐夈䶻Ĝ㟪伓嗳ひƪ͋⹆椬碽墭玟✂㐩ᯰÿǘ䄑؂ߤ㲻噁繁ᓼ䲪厘堦䗰㸮₉⊞Д঴߭抈䍖䟠䳼睼䠨曷⒓᭺ᅌ濪ۓ㒦缉弃刡῏˽秒玜嵱㇚寁㞙槍䐦ߨ瘩栻⋦涌ᒹ੕厃ᜓ⃙ⷧ㞬淤䄧滴ᓭ硨沆ጠ堠䒦⮚㛭䷮卬㙩ⳑ堢㏶檵噞⤷潭⊓ⷛ杭䘩㽡ᬳ❚沩多㟖洠㾐䑇⦣勹槕䮄ᛰ涹e㘪扡弻ば纍䊬⵱ᎍ㑠嘡綆㛥䷋ᰁᅊ渨廋〳䀩槻缀֮᫽৑㘬眈ሏ‶䛿ș夣㲖橇ⱛ繡焎奿樥㮓橀淼㔗㜒溭奄只済࿻勖羌書ϒ劙䛮ㇶᭈ盱漡᳠ਤ暵繅᪗₮⾦㏑殈䛲䗺ૌ皕˃崦㿶笍庻͗㤌䛹◜箏Ꮁ᷹寄瘶潁娱㕮怩睛㢖䒣ၧ发撋㛶搥㯜瞙榢䈬㺸ᶽ披䃖浃㗽敛殂盦ḍ᭸皎洫墛㒂皌⼠紣犢䴢㊫簰ਲ熽珏悶␐媴ㄖ損䠠਱᭢瞥㷗኎੃⑬棤眝Ⱥڦ㹌ౝ倀㾗Ȍ殥ߞ䒂Ợ㶥౿㟖䆧夵ॸỤ俛⑁⟡嵻娫供ɒ㷍ऐó汤䔧㽖粽嶻ウ猎ひᯛ垐ሮ偫,睖洢ᯏ゠ួ⭛⢖ޏúᷜ⎃甇㸝宜睑消䛧㱖睰ෛ冡ဢޠ㯔瞇ቑል珔林䲛嵪೴犤ʳㄗ澏叺Ს⾊䓵㷆⍕皢㠯座ヶ穥呮␗ᒧ璼砯㞑漀䑝㯢㜛浤狟㵞朝䵻㻗䐎㋼௓䮘⼘緅⌿䤍潟嶿㈈ங猃ƃृ౤篙滎㛯巑⃑Ƃʲ޴ʀເ≠祡⤢ሣ筓倮἗偆⢆䇄濤Ô㳦ŝ斛◗皌࿹㺄羘䀬緻筟圹汷⽀祡璠⽚డ㊭Ӻ㋝ⲉ䈙ญᦉ㟭漷岏㚏儴㎛⥦౲⼢璮侏ᛯ巇᭑䃣溿Π࿒ኰ᎛㤖翣攧悗㨧滶偊℀ᄃ淈䎢തౝ䓛⧖㼍Ţ䟖⾗㱐䏈Ē䇿ǧ巹ெ篰ᆛ䷰⠣䓹篕Č伎縂ߵ瞡満垀盢凝玛ⱖᗷ塝珊㐳懫Π孠䜢Ừᤴ㤦殣䙻墖ڣ㴧炟䮏Ꮀ䐁᎑皤ĺ׷朾篽咧᤯⚡摝墑ᄁ⇤Eݹ監滣媠ु缄ເ劯攼ᒇ刣〪凼㷭⤖ྼ涧嫐稤፣周䴯媣ൡ嗛儎Ỹ␲䝆ྤ䶸㣐琎痃埀礯฽◺ႜ⺍戓ᣬઁ๳侘㵷㨱翣纳ᴝᧃɛ幝ⲝ㇧ϼ䍱ྚ⃤㰀翨c枕⒮∼≤撖⾇⠹⏫ܻ䃺ᴛ帰ઈǰ᧻䩡㊭䏽槛呜∛䶧ݹ྄ᱬ㬯㣁祣匀售ᴼ緻ἧ嘧漕䦬傑皼Ὣ嫋㥮緣偮ᶮ帼⤡碙掖䊮揾㨶慹懿嶀義㬳移୆݃羠䄥爵Ɋ⏬°几ࠎƈ綦⾐氡媠瀦⊡┝ላࡢd䄉ᴆ紘ᦳ䆈噮咾•怩〳㡇ᐞ℔佸䉶؄焢羽柈ૠ奍䮼㯛䪌塑搁⢣䛫俋煔ཁ絰ӻਠ㏬䆡Ꮮ⮕㡞᷾ᴱ%䆎͛㤪ᔠ☳礮ả圧☿㔙Տၝ烤䅐$䌠੸ಠఠᶖ✎冣䆆琽堠げE粰䃨ϡϔᔘᣨხ瀠搥ἣ簼㰽堨F䃨:Ӑؤඥ㮻⽯溎卟⚞း┏ၣ恰⅌抐䇔ဈὓ夠罠䖾疠ҭ怤復塷偰ₗ䁬㲡㝹拓掇⍡䶼朦㣭㘨㘧〶ᠦᇉ὆̬繘෸ⳇ俗檼搤檓ሹ弁帱ÝႾༀ䎼㞹滴⦇囮㭠盢ሤ琹᧦㎢杖䆋ṹ䉄ٹ愓䷀㧗檢ࡠ䀮庋ሡᐁ标⇠Ќ縤ᄉ浛潯䜎䶧窐䧯㧵㏮࢖俰₸ԁ㈠๓嶌ര滢⭟暝紏儼࡟朵亣䳘㦸翞洭䅇痖੬⊥绝ⲑ؏ᶞ⃤İ异㤨絸猫瘷ᅦⒽ倣ኝ㔍ሀ厺➂久Ḷ䀳㟩璫敇㈠Ჽ檧ઝ攒⧼❌借䏱㾄籀᭰⣇♎命╝᪮̬㧪搩杪仠Ê㥘繎技ệ忖䚽留᪚ᰬ樌௷殜ᣰ瀁㣂眒ፈҷ碮碣急↟䓃☋ᱽ宷息䐇宒ඥ玃哳ଊ噮㢧ʕ 䘉巬完⽌ϥިಈী㹁歮⿢Ⱖ␢羄ᩑ㏋悚慊愱㥂籨Ꭻ孇䇯㒿ᣝ咧焸䁉呖௝䅰̩ᦔ紘ƣ䜷㉎౾㓜稣ଆਸᑆ❪皓磑㹪獪๋穷繮ᅾ՜㍟挅䘁㒖᜵⽒徑㸴知杋䂷㙎䉽絧㿟ᔔ籂名ឲ⸲Ểᦲ祎繫䫢⑧䩿ʿ䊜宕绨ᷳ᠖⸨復䀊矅渠Ʒ᭏㍿䳘㦑⌋৻䡖ᠨ瞛溓多ㆴދ穛佡厣ࣙ㴮┒嗶⮼⟍⾊怅㾰熵殫咰䩏㝿嫝冞଑嗠ࢆ埝㛙ụ㶂绥珋眧兎઼搠⶟इ⧫涣✺䄞汉㣱㹕恥䕛⧎ࡿ㛜坚ܕ⧲段坥䜮巖֋㇏䥓罀䭏ތ㧸ᯘ䀭≅汤⢮⺩ᱷ՚瘵恳嗷棎浼棚ካ✛䗫ి垙⽾嵓㳚瓵瞫矷峎㲼㫟沗ᔌ◿⯐㞤皦巩㨺磅拰⡠ᕎ⢌᳼绚✏ผ殱㞈湰峰㼋㮭粻曷幖怣䱠᎓澈䷰ᇖᢚ濒嵙㴪纕溫摷Ɏ泼ᥜ㎐笊渕⮻域⼊崩㢊礕桳佗柏仾Ӟ㊐܃᜗⯾埪佥屯᧼भ樣䱗⹷撬旘䶘ޒ伃䷽㝨↵崧㵶秐̻摛ᎏ䙿璼䀨愣㈁ᰝ㭠䟓廠Ԧ㺍攤◗牏坼淝㆗㜍淣寶㞜漞廛㭎烥枫䣇庎浿络ஞᴘชᯉឣ⻣彣㴺疳主挻㡏䊄ლ⚔⼋☒㯬梊湻淁㢾簍扄а綏ҏ珞噜弔清ᰏ䣴湍忝㾖綵狛男ˏ盽⫛垞漑巾箧㝿⻝忓㤎砈ோ烗樎ͽࢿ瞒ᬊⷴ㯹㟒盰沏㻚猱暛檗疏㑈翘忖⾟䡅〣単仌嶕崳㘣渠Я䉯ጋ㟝ኛ弙䷴⮻矖澯峷㵞纣懛寷吾Ỿ寙愒眗渇㯀㝝⹡峋㸎猝癫懇䦏ヿ⏟䎗後㸇疸Ð 㹌㵤猐'崗⚖江僟楘㐪瘮்䠘䬤㿕尋㕉痫䰠睏Ṽ稖禝启昀Ѝ梡⻐ϙĪ珝瓛昗猏瓾櫛▕✳ᳲⰂ⁉⻪幖䟡炝绛列曯១〥綒⬕ᘜ⯳ོ溾峵㼖燭攛玗氎⹞濘ட㼐෠㮪཯潬⁮㽐Ἰ᰻璷堎瑞⏛᪗℻䡰㏒偖仒⏺㭀उ斬㏇㈠⒣嵜窚戥稝㶷焊⇿Ḧ㫄紹朓潻డᆿ͟᢫ഞᨕၤ柩佸䄆㸋㟦歓潀ھ䒣睘ᚐ洌נ⑃朽ὀ⶞㧌竹珇厇⪐施浥౞洌盵ᱎ析⃝䃄習ః翻灯㵁⁬彻䮝ᬓʸ䟾孝滘㼘ͮ爔率桃᧡㰢㓚䄔䞋㈱枪㞨―ɨ箒爅毫硷὏ਫ਼ѣ⎢刘ᗻ堲睕䃬㱷㣑矃緹丫⌿╽拸㤜崫珮䟷ྫྷ滙Ӹ竩ʜ့柀恿湜姚ᄓ眓䷧殢ཌྷ⼯彂縲焝篛支㕯䃼竦堥培⻲灐依溈㵣㮞罣晇檇⭮ཛྷ૙纐甖㠳厷✹ẩ㭫γ石繯峠Ƽ皣䔕甲吘㏏⤅ὸ䌴箬籠œ呰⓮߂媙溜樖⯾㎣枽ἢ帾㽌繓毇孯䆿戠⚞㚚᨞姿⟚枳ό桚ƹ粳榷䬸䌗ּഥ⏟樏䧢柾䤞ḩ㵒䊱ß崔ಗҎ␿㿛娬㨚瘖栔㞠Ṟ䱼绶焲೐㉻厾ဍ㙥ܐ䈈ྩ氄ྺὡ㵂粄羕欧玗㐎⽿櫚㞝朐䏷䠞㝄‍㴫㧥砳沧憻㎝仟ঞ嘪☚䐐毨侃⿭Ụ緅瑀߫扯毁ⱡ暟璢昍槻៌価ႝᲶД珫瓇罏抾䋝䪚䚙⨜Ⰴ埍杒廮漆㪉綳筓䴏廗浞୘欚崉⯡垵⾛仕㾐ǵ牓歷样憿䛟㭝䴞㘞㏨䯧⿅庩㻚耈↙旄Ⅸ䗾䡮罟纗怣⍞➱₆粖抅߄঎ẇ伏ൾ㾾⃛惞䲝毳ࠌ授㛃㴲Е筝矣冃࡞᡼㜠ᕛ嬐淾த὜ᄙ泼纱瞓湧嵏彏繼庞嚚刀昽⠭྿Ẽ㽻㨙缵罧翯᡿癟䫜朖䈇᯵㮢垰循尢緃礃男揗౾湜厚朞䘂搆៟㜮弿崉㭦类燓嚰栏副䗝儜㔊䯷瀇䀲㹞粅焙緗穯仾㧷㮜猗減䰋偡潥ἥ㵎㴽煳瑓䔏᪾勝檟ߖ䴑吆㐙潍ḿ㶎罽砛玗䮇痿⁾崝嚖ᨛⰁ埽〛得㴾絕竻甗曐寯垽灥ຝ䘜䐔㎵便濊濉㵣狦ਯ眯ᡟ㑉ⱜ∛宐䰛᠈ý睷忿忺粮歏姃ᮯ䝿Ⱑ㦛㨖⏥䄙࿘㺴㶣ᡃ眓碯岏剟⣟䲚军稑ᘙ炃འ弈綈篆碻户檁⡿ᶞ憛░搝混ྡ὜䀈緂箎纻柧稏ᅟ୿䔚亝唌ⷤ⟙άἋ㳲穳瓻敯姏㕟࣠㮝桮昋樏㟓ㄝ怔縴絓猹撗䣏ž暟⪜溝ᘅᨃ俠䢖㻾籙秓秋积罯啿溞缚漝琏簁矵柾㸯㲖㪹犋染宏狦兼䪛ἕః⧽偍⟑㹠绘㾢狣棏傃ዟ⬪熟笓戆时ᾼ徧῀Ï㠦㛝缲䃨ා坽᳛ᘑ␢堝柦漪ἐ罈翋盃縇䤿⡰৞ᤛ䌐䬀ؕ࿎応绦絻㶋猕悏疯噞㒜䲙̖␂㠙篜࿒罜㵛㼑瞻憏憏兟Ѐ❚吕∁⺧瑟䝒㹉㳶稾痗狳仿穾紲唞㌑吘砖俓彋偎缒笕ћ棯綛፟⋟䞜㸛⨚㯷濙〖㸵㽎繵絹瀏潯ཞ䈞ȟ欜ࠂည埐㼡䀚Ⅳ祝炗烝劧眰回ᅣ㸫㘗㡟ࢉ箻䇘Ύˠֿ瘝纟⫠冽怠᠐䠏揶怈È缸㿃纁竦檿劗ඞ㭟瓘ܕৡ怐㞥ౠ傡⏺Ҕҧ抿䖕⼞㸟䉛ᮙ栂痫』伬潐㽭箷睗慿朿▟岝濛Ⱎ∛㐅㞥㪁ᇩ㾧㰾経㢛涻嬞悞㽼ယஅ৤搈 乞䴿縏疩暳屈㠡柣Ҟ妙䜆翮㸂矃翆纫缥畟矏扏ẟᣞ礜継看耆爄᐀⸂怋䘆怎缄ㄧఇ༉綀┋䀏䀋䠈ਆ䀊玀㬌耇䀊ҁ䨂‮廣ረ䐀耍ȁ窉䀱ℎ䰆䐌㬁稅栆␁耎服⼍ 上爁不耀=丌堋七ᔈ䠀਄瀄਌܂ਃ堉Ẏ☁态ढ琠㠅琋ᒇ怶崎☂琦ေथ䀡愧ᴉ܄⬃္䴮☂䨏ᐣᰀ㠄䨉܇;ᘎ☇1/䨨倱फਯ琯ᐥ倰〷$〻倾硎☈〿ᐭᨁԎ★琭娮☍怫倿倽䚂瀰㠌ኊ瀵儡〵瀽ᒈ椢倹匉怀Ἁ=☊㠏਋尀昏尅㠊截昅吁昇㠇䨅甉㰇昈㐊ഋ㰆Ḁ簁ᘁ㐅Ḃ簃码簏ᘊ簀ဃ琊球樆洊希崁ဋဂ洃ဋ琉ࠌ㸅࠺ಊ∏爍怷䜦䠊ἀ䀊授‽䀵攢‸䀱怼䀱ހ‶甅䀼›ಏ劍怪㮄䈧瀏䰌✁ᠵޅᠺ‶耀怾␉‌七‸丏‿䈂漏搏᠊怱『堏欆怋怿唎☃吉܀ᔠ抎☉Ⱖ/ᄠ䬎☍欀㠋〾ᘤ倽㨮封༄䒅6栺匊䅦䎇ᠽഉЇ䠀ᠺ㾅大砾ㄪ҇6㤍ᠷ䔁⻁и䴬ᄊ耄氎‾ ؅‵者堻′堂䘎ᰀ怉ᰄ怆怺怃斅怉=8䜋3䀉еἏ栲䰎䀅৫и琯б䌃愡愥л䌈㌄搲㞅弍㨎Ⰹ䐉Ⰶ㠃Ⰼ稊标ᨨ␎刈䐶‏弁​刉␇税憇㈍᠀ᴥ#倭㤋㔉Ⅰ愫呀䘀搌怴搅㈄⬋㈆損᠎吸按吼∅䐵㼈4㐸ᐄ核尋匎ᐃఅᐇᡦᠠ㠆和ᬠ㠀咎☉㠱पᰉ܎ഄ瀴ᆩ܌帉܊⠹܁䔤္ေᜁ封砿椫ȭ؃漧ᴉ産䐤␤琾ऀ咋㐩攀爊ఄ帄ᆦ⸬⬠琼糯࠮咊稫琹劃尦瘧⤇/ਦన宇岄利䤣ါྊ࠷਍Ⰼ渉㠊䨄㰉䨏࠺紎㰇合砂椪䠳㰌㐇㰆ᘉ砉㐍砋Ḏ簇掏砆嘌⠶ဆ琂ကࠁ⠲市ࠍ⠿嘎ࠄ㘇ဏ⠼ఀ㰀ᴎంᴉ㐼܋㐶㴀縫㸋㔁㠍䨥ᆤ紎氢砌ధ⤭ᲁ㰹䠽֬㼢␹瘉綍愥,搹␸嬄ж型ㄢ簼搻杠紪紬⠇䀶㨇憬䰬Ⰽฉᙆ‶ᐲ᠁ᐹ耆堼堳 ‱㼅堳䐻堵䘏堶4⸏爂尃怺༎★樋瀸瞄䄬ㆩ܊㐭瞎☈椀焏〼㐮琶檋倳మ☆咏瀽䌇䈱崉܈䠱倹〢媯ȡ倹甂∲㰉܆䨆戲ఎ☊㐦渇䈶ሱबူ㠃䠷琾ⴀషሴ࠹☉༌夡㔀氳䐄氰栺杪氵渎氻䨀砀㐍㰏ࠁഁ䠳എ㐄簅㐀嘇ḁ簁ᰳ簎⠺⠾嘉琍帅⠷嘆⠸尴砹刳娨ଃԩⴍ㘎倏䈾〈娌܍䈺栳『栶匉綏簶Ȱд䀽␲䀵৩਽䠂ȃ⤁␦⠆溃ᠴ҂紩㨃ง⠅ሃለ栃㔄稀碇Ⰴᐰ氋ฆ㬏ก″ȳԮ氏栃ᐷ吽氌᠍刏氌搈ᰉ᠈᠊ᰃ᠉搁䐲怰㐽堻ᰈ䈺堏䐷䠃㐾ㄣ䈶稧怲琷ᲇ䈴ഄా⨄఼　㠏戲砽Ȥ倽戾☈ሴ瀰刼⢅娶檊఺ध娵甪戸到㠉琾☁愧搡埠劎砵䧢券后࠾㠋洁爸㰍㠆氺㰁氿㠅氰㈾砆䠿氲㈵⨅䠾㈲᰻㐋樎᰸⠹ᰲ琍᰿㈱帍ᰵሴᨅညࠌ尵⠾爱尼䊥尳┏ࠉఎ䈶⺏尺娅缀圂䨽䬌䰋娊瀅天䨱瀌⾆儬䰩␣倣∩尮ᘮ฀Ⰵ夣)☵␣☱␧☰䐾⨼氎ᐲ䐱䈇Ⱦ䐱場䈸堆㐸怏ᰄᨴ缄㠻䈲㠱ब㐤刨砿偆㈴ሱ䀥縈瀳ᘰ猌䠍ᴀ㠋䤯ᐯ%䀥侍倻戺娾ᨱम倾☍䞇娨娱埩〪␣│ᐧ㐢ᤉ娼㴊ဴ瘹ሰ㨲爷琾瀰హ瘼㨾ళ㨸簽⾈玂昽☻☱ԇ栱簻ਸᠼ䞄ึ昺漆ᠱथ瀊䨰冎䨽Ⲁ丹弅㨆⨳✉⨻昵吷‎ᰍ樻䈂㐵⬂䈻 堸਱䈴瀉ᘼ㘿儍倳䀌㾈瘻崌瘰渽⸄ሹ戮䔮愢ⴂ砺渺支值␵砶娆䎊主缄夏䠊䰁䀄ԯ戄弋怢搲ሁ⻋搥Ḹ堺ᐾ者⨷昻主⼈ᘺ帴⸲ᘻ䐶ᘵ䘾怸㠳斈့်ȳ⨎☈嘶㨽&㸱त䄦䴆д㸺紣㭉䨨娤ఴ㨴式ဈ娵〈琵縇 ࠳䔎☌㔤攢琡尭䔩܋㰣∽瀶䰿〿∶⾌㔠⾂ྎ縴䈡䀣㭃伅İ冥ᾇᨮ䔮ᤀ㠄␱冉砺਽砿ᜏ』Ḷ฻匉簴҇ḽ䜏劇⊉氨丸斊搱⻅ℿ䜆丳ฉȴ帽丹㈁帺与常⸱爅帺䈲5漎⸿帲༅⸵優㘶⾉)礎☃ሿ⸰㠈ఽ㨽ᙋ䄲Ἇ䄾娄ৠ愸瀎฼☰⠄Ⲇ儾☼␠⪊㰥洣ℿ玃ḴⲊ㰣愠ㄵ䌄愱ȴ堽栎㐴丁愳耇ㄹ堼ᘴ怺ᘸᨻ帰␼ᄶ值ሲ㘸焦渳ူ㠍琣⮅ᄺ攭崊㠱ᄵ㨱भᄵऴ琿䀅ᄲ䀦ᄻ渷䄿渹綆ㄵ!ㄾ儲ℱ฼лㄦ䤱䤻儷=怦ठ昼✈⤶ᢂ 帼堹′帽愸然焻⤸怳堲⸶䈶⸸༁⸸➏怿ᒅᨱत娵ဳᨼ娸砾㐦戶娵့ᨳ瘿ᄻ揈儷怆ਲ਼砶␼䰯ᐤ⤽ਵ␹儺ḻ␳䀈夽䀏᤾㴎庍Ḹ耋Ⅷ=夹⚀帵昴䐳昼樿昻᠏丼㐻樼⸰ᨺ⸼᐀㠽㐵䈱嘺尅焰హᨻ垉娲崊ွ礵ဲ縰冧ⴈ㔢शश⾉䴋ሲ瘽䚃娽瀽∲㨷倹縴戸࠳椻㰮䄴䮂䄵儦䄸䄹瀶䔻䁪嘶檊㐫䪄儍怬唠ి䔶(┼┾᤽怉᤿ⰰ渌吉࠲䘲氲稳制稷刹稵㰍稷氺砀ᰱ砀ص砋䠺ᰲذ帇䠴⠱زⴃᰶ⠸爴ࠌ爿琋⠸఍ࠂఋࠍ尾䰩䘺椹ᴂ礳ᴃఱ䮀崎䰹嘂崄尿ᰤ᤼ᰲ了Ը嘋崎ᔲ㴅㎀㰴ဩ㴁ᡮ䘵尿㴊㰸䘮㰶慫渌䒀⨆町ᔵⰄᬨЃ亁亂礍̂̋簀Ї%̊ᢃ̇渷䘺掀㤸㰳夾簵䤲夳␵夭ഽ㔹⚉夹户ȯ⊋夿䀶夵夽䀮劉昹丼䐾㤰焼爄焴ᘿ​愼椿愾ᐉ焻唍ᘶ箉㸠㠆∼渳礲်瘱Կ娱洴㔲Ľᬤ့∻Թ〹ሻ爴㠀儿瘱䠅ള䀁䴿䴷ല伀䴷਴䴹ᴷ䴱ઃލ㤋伀㜏瀄Ⲋ⤅✡⤲㤵ȴ樴=‿ȵ㤷耍​㤹䐲椰礸ᄼ༇ⴰ活Ἢ㠲଩र冩䨢ᔧ⤁瀵爱瀰尭☫瀼墏侀㠇ᢂ娵ဵ争܍〽∠㠂̾紼̶〰夶,ऺ瘻礹Կ̵儢㸦䀦┿爹܍欃嘺『攫瀿㔉䌺㐭䌽焸䄵崸⌾䔪ᨰᴻ瀸戵吣總䔽र冤樎Դ渹Ե派户䈶ᤷ椹椸碃̽ሽ⬏〱ĳ椸䔶ఱ᤺ᰥᤸ它ᤰℲފ崴失儲瀅儺ᎉጿЄㄸ䞁ญ簾䨥ㄼ┃ㄵ丼ⴰ椸㐿⤳㤹ⴷ㤱㴺6椴ᄸᄇм䤎䌶ᄂሶ䀡愬㐯ᐯኋ瀱䔵嘿侃䌻ᰢ爬䲉܍甏侀瞍㌴̰ᤳ戲㸴弍#〴ᤳᄿስ洶ᎆȂ䌱ᤏ〾樇ᨭ紲爫嘬砵㸾㨼ኋ䔸碆瘰㨽䄼制ᴷ　ʎ尩䤻ᴳጺ夵夯䬻儵唈ᔬ⑍⌵䴼ȶ椮⬸總☥⬼㤸ⴶ㤰㴶䐹㤵愷区焽帾焺唻ⴰ⢃㭏䄃⢦㘸總縸渂伥㠽䀮埠⤨紴䌸洵琽椰Ժ　娵琲ᬱ䄶က戵ᢏᎀ挻ᄵԿ唴ి椻焰̺䄸㘹ስ挿ᨺ㐬଱瀺〃〰㬶檌ᴱ瘻倎⌵䄼࠳䄳䬱栰ʇ⬴ԋ㌰⌇缌瀌嬂☻ㄩ笹⬱ḿᒆ爨਩ȇ伌丿䓇☾ܾȾ匹⤻ㄽ搈㴰ᘴ<焱ⴵ欷愻尵㴺唉ᘵ儁渱㤉㌿㤫၎縶⤆䀬ဦ疇䴻̴紳〢ା䒆ܻ瀶ᆠ挻瀳樋瀻⌺ᄻᰬ〶ܱ瀹ഉ朻瀄嘹䌱瀰ఠ᜻ᨱ℈朼娱✳䌲᤼㬰ର冫䌼昰䴍ᨴ〿ᜳ᜼⾅ᾃ嘿␠圱琻洹܊ⰰᬳ梆ㄍ့ସऴำ嬸䌰搌ᬹ羈琠夼笴刱砶笾਺掃ܳ笼ḺℽⲄ眰⤼⌍⬼匶椫圁搾串愵⤼帳丽匰䈾㴿耊债䜳帻欼ᨵ䈹眹⸶紽ⴋ瀲 戫瀼紶䀪紶戽∦簧ആᜱढ㐦㮄儂広ᬹⅠ⤪㠂Ĵ⼸⌸砶縿嬱挽洹┲࠰名小㨼㰸稰攵刴攷࠲攵昄䠽氼砃稵攷稸嘴㔿⨊簅㈺ؼᔾطᰵغဆᔻس琈尲爾嘆父縶漹爸似ഄ嬸Ḡਹ㴱唇༻䘿ఋ9眳ᴿ缇ᴹิ䴹眻宀橆崷䰍й崵㼾䐍搷䨽䐄栏搴⨵樌ᐱ栀䜹匳栃⨰㈌ᰎ搉樲欷ㄾ᠃吽؎樿؎༺༳樹¶㴳樽ⴿ爇款ਁᨶ戸愯搣㈈लԨȪ伽㜧戮䂱猹ጵ琱紨琬ᬭ吭嬅⼳瘍ଷ估៭笢ķ挶箋✰冡娾洸挹洲悷⼷̶洰䌹悻ᐄጴ䀢ጳក㼽➏㼼㼷笷娌䞏㼵䔎唵眸昻ㄬ਺Ⰱ䐄缵甲缸⨰ଆ栄␁串䈍缴㐻程樼㴵ᰏȻ°⸸㌰ᄼ㌴礱ᴌਿ༶砵┴匂㠆刲缱刺弼稳࠹后+㠎稸䠽䨌䠴砋水㈼ᘈἴᰳ䠲ἷ䠶ἴᔻ䴂ᔵἹᰳἰᨅᔻᔰ䘺爿ظ䘢弻洊䘵嘤唾澅䜴䠂䠀⬨㤲漶䢰挀电瘬䴨垂町紆田ḋ֯㜻ᤵവႲႲḸ䴻ႵႸ愆⌴Ƚ眸䀫㐿Ⴘ缵䐄傰⨲栌⨴଎栈氋崺愴∃傹·傶䜽䐿匾㴿µ㐶ᐏ爏尶小⼿ᐊ刻┱࠱㠄稶䨌炳㠋刽漹炻漳炾䠸㈴Ἰࢽ㐀ᔰ⠱Ἳ㈲⠹ࢷ᰷Ἱည尿唴弰䢼䘼䢿洊䢷㔳尿丂ケᐊਃ㸃㔰昈甴⢻枃娩㰵甋ᰥ℈ᰰؿ喩⢾ጱ焌梼ℸ⬿笻ጱ窋㐵玃怫䰎⠅ܱ⻃倇ܲ䲀債梷搲傿䐂⨰ᢱ傱⨴ⴳ缵ᐻ傱欳µᢷ±䢷帶サ怶䒷㐵ᘸጽソᜃ┷搰炲碾漵墺稽䨀䠿刾政㰉攺⨍攷㰽䠼簄ࢶ㢷砆ع㢹ؽ㢾⠻㢽ᔳ⠼弾尳撷崋甹ƍ̆弴㜺ᘂ嘂唳弶ഌ撾含ᴅ唸㴎氮紶瘌䤹രʍ䒵ጿഴ⬿⢶椯㒶䴿ᐧഈḫ紲梳Ⴓ眳䀁環素䀻⠇䒻搼漸Ⓒᐿ梾傰༸䜱␎ⴷ丽Ⓔ㴻⒴コᢸ礳䜸➁䬶㜼ళ洶䬸㠋瘺ᴱസႰʇ?璵璿Ҳ㼴璿ᴻႷ璻ȫ紻杫漫㸲⤴҇Ⲱ報ሉ梲ಽⰆಷ梱缸ᢼ欽ȶ愺ᢾ堹༲ⴱ༶ⴳ欴㒷瘂ᨹᐉᘵ椮娰㠂圻瞅嘺」焰縠㠆ぎ箄墼刹撼漽撳ࠉ墺甍墵漻吃漵稲ᒻ炶砂㲼㢵ᒺ㢼ؾ㢶ࢹἷ㈸咹ᔹ⠻ࢰ碰㘆咴ఁ咸唾碼唿⒰墴ᝤ㰴氰Ҽ甲㲰ᴍ㰾ҳ政㰸▍᤼儶䎄沵娈н䤵簳檌䴦к殏㒽璼✁圼撱梿⠃搿䨸程梾缺⨵ವ傸㼏沴㴿ರジ䲽㤼䲽䜹堄撸笹ᘶ䊺㠳簬⼿砾㠺ᬤ䬰冡␢㨼‣ᐮ縻抶倵᜾朴㬴䌱尣㜲ᴽ┸漶࠸氷專炻岻࠺炳墸㲷墼㲼ḋ稴㢰ࢹ㲹㈶᰺ࢴ帇㲵㢿簄咴爼粸强粴碴䢳ࠏ㒿咽᰻䰧Ȥ䠷㊸㒴㌼㒰抻఩唳厅䊷˧㊽㒴儲䤺掉䊸笻⢺眿䓏犴䨼㴦『䊴҄々弽䊻䨿䒺ರ⊺稂Ⓖ⊾Ⓗ傹Ⓐᢱ⊼䈵⊱㐹碳ⴾ8墿ⴶ઼嬱嬷㴸㬵⼿⠳⼽朵✾䔲㬵抱⼾䌵Ⱛ䰫㬵儢樋⼴悸悽瘎䔦挾檽怮䔤檸䢳檶ᄺ䄹戶檺ᄴኾ)戲挳椹戲㐇琳ᐧ⤍䔿琧᪼䮄瀿ᐧ⬴㬇怺媰㘫-䲼簧抵琶䒾璹砆㘰㪸᪲ᾀ㪺㰤䨩܆宂嬹䊈娰ጵ儯紻᲼礈㸶㘸琎☂㐩∺㬵⪵㲾廢ኳ窻媲琸帅戲ᄳ窱㪽䔿!㬽甡ኼጹ岺ᴥ+ࠫ瀫椦ᢅ઺‪㒷┺/䨂䚶唸檲儍咺ᘉ弱椩俦㮋䚲䚱弾વ㲶⚼〆ഊ簊昇撿㴄稲㰀ᒾ稳永㈱ఏ弳:掊⚸ર䊹ર⚺ҋᘀ沶眺簄಺沷䊼栋Ⰸ⊴䪱匲䪺⊶䪰ᲲᲲ༸ソ⊿Ⓒ䂹㤦朿䠽嬶ଶ悶抾∱抾ኻ䲹ኲ墵撻኱粿ኲ炸暳渎炴ᒲ䠺暾励政稹ḅ劺ἳ効簋㲿ᒶᔽἳ㢼㊰弳ᔶ粿ᔰ紉ʺጽʻ⮊簄☾Ⲷ㼴஀縋Ⲵ┽㼱䒻㼻Ⅻ值┲河䊸傰⒰䪶傲ᐴᢸ༷沷ᚾ⊸Ჸ嚵䪼2嚷䪲་㊼⼽抴ఱ̺窴ҷ䈻㸽倱埠㠍㸷〱दڸ᜻⼳᪺挱ℋ爲猷窻䌽溻Ჰڱ倸Ẳሰ┸亻瀵䬱వ኷ゾ䚺漺㚽刹漴暺攴㲼ᒶ劰ἱ劻攼ἱ⚻砍㈷ᒻ樉甼ခᔳؽ皰䢺㊲尹洁㊰唶⺿㊽笍尯溻咻ాྃ㘏爸ະႱ暰ʆẰ環䒶Ⴕ夡纹Ⴛ埤礀抈ᚿ䔋ᰯ琠ư缲亷ા沾亼Ⓓಽᚴ»ᚻಶ帿亹欴椰㌳⊺シᢱᴈȥ琢撲ڻ⼷Ȫ⼷檻䂼⼾爴嘶溿嚼⪱䀢〯ଋࠣ㌽ڷ悻ھ刲㚳岿Ẹ劰㲹氼庳㚿㚸㢿㚱㲱㈼皸ᔺ皷劾皽樀粴㺳ࢳ皺咾㊾咷ᨈ犵碽䆽〃犻㒹䅮埯纼ԊⲺႰܳ眲ƶƷ纸డ␣⨄Ƴвƶᔡ㐂ᚱƶ河䐁油ᚻƵ缳ᚳ಴Ჵ´コ⒱䜵ⴼ⺱ᘿ䪽⸺績⪷猸圵嘹㰬⼱ặ瘿䲶纲冲ㆰㆹ纶Ⲹ䒼⬰梻埪ㆺ҉侎䒶䨿ັ窈䦾ƻહㆼ傽Ʊಹ亳沿崺䪸䆽䈌䆲熺䆽ᢾ熱怾᐀冻䆵䀢䀠媳ᰢᔌ琷琴攣䤀媵攭䲰↸檻⼼↹⼰ሽ⼷熲ᜱ↾撸䀫㨴漳኿┷ằ漶憸庻墰⨅憼ʷ㚾㲹势憼ࢲ皳㈷庱ࢸ㊸粰尲㺻皽ᆾ粻ᆿ⒵⦽犵ʻ犰ʆ䦽暺㼳䤸㞇缫宅䌵尫ຼ䦷ℹ崷㦹嘳ર栌缳梱ᚸ䪻ㆵ亽ಶ氋亲䜰嚲䆿樶⦳䪰䂳༱ᴋ粳犎亇怳ֹሽ㤧怰䖺⪱⪰ᦵグ漴㚵岼憰唶㚿岽ᦼ劻ᦽ炻㚶庻憴妴ؼ㔸ᆶ妲帀㊻ᰴ㊱ᆳ妵ᆿ㢼碹㊶碴ᴁః粶⌵㔿粲合ʼ⢿ᦻ㴊ʸ『ʳᴠ簲঺␽➂禼洆ຽ়璼ᆁᖸ弅抻愬猽Ⴜ✃㌤営离䊱禿䊵禱亹缻禲⊰熲༾ᢸ⦳愺熶䆾⦴小ᢱ斸➇ֽ䚃㖸碄䖽䚀疵垮⼸ऌ⼾尧㊶↲䖹溸ᦾ䖷㨶ᦾ墷ኺ憱㚶㠱稹憸▽憰妱Ҹ皼妳ᒳ庱㢾妿㲹妾ᆴ粹ᆸ䘼粴新唶䘺斱碼怍䘵㖷粷碲㰸⢴ʺ庵㰶Ҹᖱᒱ⢺ᖴ簺掊喳欉হ冴䒵১⶿ᖵ儥瀆抴ㆴⲎ涻㸼亱䦶ᚺ缺傳ƻ䦹傿ㆿ禼㖷⤽欰⺺㖺ֻ䶰撺䲲༏䆴㸢ڴ瘅㸂儍倾య掀㠄ԭ琲洴ᦿ悹ᬃⶰʍ涼治笷⢱Ⲷ椬㶾澏劉䨭琦爩䠤琮殉涻Ⅳ㶷☿㶴ላ涾禽梵喰ᐹ沴⊷ƻ沲ᢰ־欼⦰䲽ᶷⒶֻᢳ䈰㨋ሰ縧⦼䰨㟤ြ榷ᄋᄶ榲㨷⪾窵媺冱␨ল笽䬽ⶰู綂綷㶰綷ʳਹ㦸䊸䀤⎵&綸إ垃✼喺澏⎾喺亿ઽ喴ᶻ喷䦷氁Ⓘᶺⴻ匲⦲־λᶺ嚵⸏ᒆ倎⢱猲抹⪳榾☋ᔬ玎岷㜿䎾ᴶ㦴掱冶㶱ຸ㞏⎰ऋᾁઽⲏ猌掹Ƶㆽ䦵沺Ⓗ昰ν掸熴㖸熴嚽䪴Ꮂ⺵ᒌ㐢ڻ̩疿榽疹܀嬡䔭紵唆〢縴䤴冰ⲿᤍ厺厴઱⻏猋杤㨀掾弍瘎䦹綶亶掳䦱掲ᶿư㖵⒲ι⊶δ䲾㖽㴹滁皈䔧Ჲ暶䖺笸去䬹䅮ற㦾ີ㦸䀮ற䌂⿭娤綱窆䂲䌽ற喵綾ᚳ綳ㆼᶶ⒴䮶ᶱ㎱䪲焺⦸Ꮎᘾ椼ᄴ疾ဤԼ⢂ᮿ琦ᮻ玲㦼冴ৠ殲䜏ʾ⎴ҏᮺ҉䨳⢷⮽宂䨳⢱綼殻ஶ殽禱殺㎿䦰䆳殺䮹䪾䮼嚱β䲷⊾∁ス熺ड示抷檱溳椳⪼ኳ疳䄸憿サ䖰㰃䖿撹㚴庲劲庲Ҽ㈾庽බ▽庾ἶ皰䶽▸㺻Ἴ㺿㢺㺴䘱㺹尲方ᤦ斵㮻㮵Ⴜ㦴຺㦹䅦宵䢶⮽ᖾ㶲✅宵䢺殁␮梱宺☹➷Ҿㆷ涹喺殶缰㮰䮹殶㎰⦺㮴ֿ掱款䆷ᶳ㮷䶹Ჿ㮽咿ᬹ社挵Ꮏ猽Ꮋ嶻疺ᦴ憾ᦲ憹ᦼමᒶ攷ᦺⶾ氮ᒺ㈺▿攽㲻ᒿඵ▰咴䶿޷▸䞻妸斲䞲䢶అ精䢹䞰ឺ਎暶ᖺ宋➹ᐄ➽纻ㄢ索䒿劇១ி䓉瞼㬋ਢ犉ஃ༢〬䄡⪄箎ẁᮂ㍈⚋琩瞹沄権盨岃⚇எޤຄ⮾笻❣瞴涵天瞵垏ᾈƹܲ䦵৬Ċڏ搢䀧帩ሧ瞶 ྾攤ྱ庉ਪⰾⰷ怇岈⾺ឆྐྵ滂檀熭Ҳ儼త澱侻ㄨ⾶வᔆ䞍➻ㄫ搠Ὰڇ⾳!ⰷ♅ⰺᾶ㘢⾲横ྲ䤡澶ᆈ䘣ᾳ澶椢ᾶ挏ދ杤䈠઴ᾶ椣徳䒷㔇᾵ج澸徲侰眵઀㾽劂➵㾻杪#县䓏㾱आᮂ澷䧥Ĉᰭᤏ䄶ᔵ઄羳শ椪+来儠羱⻄{涸䨢ᔣ⤯ਨ吽䄇帮冉༇䢅Ί༃⎃䲿䚁ᾅ儣ྵ៎㿀㧎懁䍉ᖩ⮩㜦䆆⮆ᡄ紡ᄁ䒋䴂䂉壢纰㶶ࢇ┌徺w羹用tw徾Ⓝાx䔭䀥x☆㐡斂Ẇԫᰡ愯ࠬ⌅洢ྶᮁ滎਌䁵Ċ䁻羁琠坡䁻狁毊ۋ䁻䦏璠⁷Ⱑဤ⁺埢⁽礋按窯Ì綍һ⁸技坥冾Ⓥ杠\"⌗䣎哐⮀ⰾĀ⺳㚠⠯㌲㛂瀰⮠Ȱ⮺؜٦㏢㟨グ⦶ਉҨΜ㐵㎌ㄠӐ⾰⭃ᙥɖ喳ӯ㈁׬؜࿇ᘴᇁҵ䝐⢐⌸ᇞ㑀ጹᜈ぀矰ⵠ㒤呐⼴癿䧐⭿䱠Ӑ⸇†2塊ᙗᑍ塈䁌灉䀤㡉灎㡏灈怤ࡎࡌ硍浐⿬䩐䎖⁍稬繒ь灧ᑉ纐ᡏῩ畗摌ㅒ告ᑏᑉ牕牑ぎᙕ͓喫缠堳䁊䩓#㸢ಭ䥑籔䐢೪⒣Ῡ婫湐ᒡ䠡宔ㅕ䱍ᡍ䱊䱎䱋柪㳭僆ᙖ੒㦗䱎抦㡎ⱍⱉ嵐⣡瑊汏ੑ汋秮㇗汌᱊ᘮ屎忯⧮屉ᙐग㷑か‧㷑੒䩕没嗕捖⁍沢න是ⱎࠤ焯䘯緕῭⒠⽑皠窡箂䉈橕ᩢ橗䮠穕偅Ⰲ穓籣㨧ئ䭗㽗㙁籢䉎፭䰂ٓ庣㖢࠷䠦ブ㑰䐣矶礠疅樥┥㏢ᨤ氃ᨠ䠧䥐䠤杔ᓓ杕䐡刦烖ა㖣䄓䄥㿑屳㉉穖狣㩕A¥䝲牋㵥牌簵ᨠੋ⿒੊ၬ纥੏ੌე䩊℡ဢ涯孱ℷ䩈劢偍䞖ⷓᷕ痒䕓ɏ籈嗬㩊㝗ൗ⺬扬睐榲㦕殒ء嬬慐亣㤤籖␤犒㵓ᠥᴣ䁎ٍยⱌ睶ฤ暡ᗗ䤤儤吣瑊撤㝑乷図寯姑穏婍參♊㩈凫晍珆琶M᢬紶ᶒ䩕㊥㰶ᅔэ壠≊否䡏䁏㱈ㄔ籎ⷑ‧巖⹬ㅖᙊᑍ氷楗〠ࠡか癍͐噏㢢噈я㹕噋瀦噍⁎䉫㙌Ⴆ⿬ํᡌ๊ᙉ呡きᎥ沓ཕᒢ㕕㟮喕㹐♏䀢ʠ䰦ᴠ乏ଡ䒠俓⹋㻅䟓㼤Ҧʣῲ桑䯱桒偑㿱偓扣⑊㈳䰆Ⰰ瘧┠䠧湋堢簰度婈笓ёἦ⿫⹍ᡋ⹎柪ؠ坩ぎ尩㦗⹉ᣤ栤湉狑≎ᴤ翫䮒䀠Ң䕑䅈坪ᑊ慍կ琒挡ᙍ僁旭暖穉㿬ⅉޑ扊何ᒦ⁉≍ṉ䡍&ᅏ㨦扏映㱓დ扏㩗㙀滦ቈ疣㖣ቋḣ㽐㚴㋦剉ㅍ剉⠇削俢㉌䦣䩏㉍⩋ጧ㙀橍漦橈怣堥橊㼠䠠ᩈ䩍䐢䩍ᩍ䩋୴婎け檇扈娧垳缣࿶庠⥏牌੎੏橏筓ੌ楎楉䩌ᖐ䕷楌᝖䉭ἠ慍叄ㅏ晊ɒ祈塌ᥐ屉᢭僇ᡏᥗ✬গぉ咥灍ࠦ⤯縤䟨稦Ո紆ὔ恋幌ᱱṳ恍⡍纤၌姖၎ᮥ။桏㊅┥畒埫来亣ㅔㅔᑈく䕍ɖՏ祏㩏柪沦啋棢㦓Ջ塈䕎དྷ䕈簩䕈才$啋ь恐⫵◰ᆦ⡉糗╈疤敏䨦效犥敌扗敏㴒㵒ᕏ㋥亥攣㬢䕗ᕉ䫨㕍ɕᑉ啉徬屈絔浌㕌爩㮗Ս㼣䁈畏光э攥畏൳ၕ篴䍢്壑ൊ୔桋度案科ઓ敌庀ᕋ䵊渥㘠ⵊㅗ䴒䕗ైか浈浏䕐呍僄浉Չ䜖㕉呎䙌狕ᵍ㙔灡畉箁㍒嵏畎恒涣嵏䳐㵋ൈ䵎繉桋㵎䵈絍䵋奖絎ᕎ䕗絍叄͉䫨䍈═䒠 ᬭ⊴ᜭ⇳ᖣᒝᡓᕓᓓᚵ禕㣙᪇宁曃⒗時㬦ϓᝓយ᝶ᬫᓓᜓ叴ƸƸș墒䛰八ᓫឰ䇏奀ź䊞婋ᕁ㭌㭶ᢋᙫᝲ᫷⧫ᒚᑋᘋ᜛壋ᝀ͍ 兲᪋ᓛ旔䉻ᜋᝄε䠑Ș̌᠋ᐰ䄍ᕤ煲᯻ᐻɛ᝛ᒻᝉᕑុᔤ炛ᑛᗙěឣ塵攧ᖛᒧᚢᢛᕪ㢀͛ᓑ栻ᗵᛸ䃧ᗑ㧧ᔲЙᦻ់ᛄ̈́˧ᚧᝲ头ᓇᜨ̦ᗻᘧ䏧ᚑᩇᗛᖌ䂛ᚷះᚻᜠ'ᓞ㍷ᚡ∇ᒍ塐ᕗᙆ⌷᠉᭷ឃ簀㥧ᓛ៫ᒝᮗᜦ᧳ԛᒇ៷ᖇᝄ̵笗ᕛᕻᚸᔯ៵䕧ᙫᝦ᫫ᛛᘥᘯᝏᝋᘛᛋᔑϋᒏᝰ㠷ᝏᜓ只΄,䂀Ϩ䉈䐗ᘻᒝᬿᚿᜨᛷᖏᚇᛑ嫿ᔟ䏿ᑈ䋯ᔴᛟᖿᑟᔿᔸȬ䄘灙䃟_ᕿᕇᗔ䏪П០Ƞ呤䒠圛ᕰ䍟ᐡᡠ吠咧壠咟ᒿ塱敀啠哀嚁ᬟ᠉᪀嗠 呇ᛏᘌ䓿ᙠ吰嗀嗠堛᚞尀因喧ᒀ喰圀呤䊪ᓏᐯᕤ獐嚏០呙ᠡᯐ堏ᑐᝐ圓剄Ð坿ᗐ噟ᚐ圍ᮐ嚟ᘐ嚢᪉ᔨ喠噀è咐埚Ǡᐡᡈ圐哪擨圓古˨噷ᛸ䆈噈噥ᙥÈ器埈嚢ᩅ¢ិᜰ垆䖌䆸嚨埚ǋᛑ壸埀唢᣸嚭ᩘ唰囐喌䃨ɘ噰垏ᕾʞ妘嚑̸咳搤喊䆂㧀Έ嗏ᛲޤ堈啣Ϫp͜䅴ʎᗰŴʈ϶ᚴ䉐ʴ䍣ȶ❤嗈咳朋㪢᧤ǀ㫤Ɋ㪠唈嗔䈴噄̴嚴唘嚚䌻ᔸĲŔĲɪĲȧ᣺Ȉ咠΄ĲªĲʄĲ ũड䔡डᖴ䀠డढ爡ठ䰡ढ䤡ठ\"ᒩÛ䁠⬤⪍Ċ© ô䒠烬䒠和†璌† 嬂ᢸᒵᗵᕡᔠ䖇ᕅᗀ䙿⺳漎ᗢᕻთᕴ瀹旾ǌ瑅䃢偤䃝㜀䖦儶㹙ᖛ⥀Ô瘡ᄁฺ⚇䁙橤䀧䕀⁉曘ၪ眉明暍Ḷ䥖䂢ǣှ๜溳滙ᔠ䕯ᗋ㤻䂴䁪ໜ䃛众ᖒᖊၒ⁘営ゆ兏ᕀĝᗗ䁤䄑凾၌ド³䕖䃾ႃܝᖓㄴ喷䁤䃉J㥚N♳ᕄ棙䂷敀²䁱䁇ᕡᱤ啴䃘喆冔ᔹ⇸嗲啸嗤嗡瘧䂅ᖱᗄ戒喥䈄喴啞⃭䃴嗔嗖Ú嗬嗰Ü⅀¬啬倡၌唣ᖷ惝㚌嘉๖䃼喉ჩ㛫ᕎ⚻䃁ℜ啼傩ㄳᕢ嘛䂾啖䃂喎⚾嗨唲唺嘞؈唵㦲啘啢᡾㛌敱Ყ祙کႺ㜏盃盿盘ᦨ㘢斓๡ᲀ眙攬֘╟列繌֙喐▎兂⸩灋څ曽應啔¦ᛑᢿ㚚凒棑╦恋۞䁺䁾䁜჏惖䁜ₚ׫╩Ḿ䁍啶⚬瀽啷䁽啖䃙ª䁆[ᗝ喌⼝嘍喺䖀₎惙MR斳嗍唣嗓嘍皹䗓ัُ䲥啮ᗻ๭嗻稊ĥ嘊ǯ禼๙⧅嗮ㄧղ
... [48259 more characters cut, run the example to see the whole response]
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
{"type":"response-file-analysis","format":"json","id":"1","results":{"parse":{"files":[{"parsed":"[1,1,1,6,7,0,\"expr\",false,\"x <- 1\"],[1,1,1,1,1,3,\"SYMBOL\",true,\"x\"],[1,1,1,1,3,7,\"expr\",false,\"x\"],[1,3,1,4,2,7,\"LEFT_ASSIGN\",true,\"<-\"],[1,6,1,6,4,5,\"NUM_CONST\",true,\"1\"],[1,6,1,6,5,7,\"expr\",false,\"1\"],[2,1,2,5,16,0,\"expr\",false,\"x + 1\"],[2,1,2,1,10,12,\"SYMBOL\",true,\"x\"],[2,1,2,1,12,16,\"expr\",false,\"x\"],[2,3,2,3,11,16,\"'+'\",true,\"+\"],[2,5,2,5,13,14,\"NUM_CONST\",true,\"1\"],[2,5,2,5,14,16,\"expr\",false,\"1\"]","filePath":"/tmp/tmp-1064716-tIPhVQZxEBx2-.R"}],".meta":{}},"normalize":{"ast":{"type":"RProject","files":[{"root":{"type":"RExpressionList","children":[{"type":"RBinaryOp","location":[1,3,1,4],"lhs":{"type":"RSymbol","location":[1,1,1,1],"content":"x","lexeme":"x","info":{"fullRange":[1,1,1,1],"adToks":[],"id":0,"parent":2,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-1064716-tIPhVQZxEBx2-.R"}},"rhs":{"location":[1,6,1,6],"lexeme":"1","info":{"fullRange":[1,6,1,6],"adToks":[],"id":1,"parent":2,"role":"bin-r","index":1,"nest":0,"file":"/tmp/tmp-1064716-tIPhVQZxEBx2-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,1,1,6],"adToks":[],"id":2,"parent":6,"nest":0,"file":"/tmp/tmp-1064716-tIPhVQZxEBx2-.R","index":0,"role":"el-c"}},{"type":"RBinaryOp","location":[2,3,2,3],"lhs":{"type":"RSymbol","location":[2,1,2,1],"content":"x","lexeme":"x","info":{"fullRange":[2,1,2,1],"adToks":[],"id":3,"parent":5,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-1064716-tIPhVQZxEBx2-.R"}},"rhs":{"location":[2,5,2,5],"lexeme":"1","info":{"fullRange":[2,5,2,5],"adToks":[],"id":4,"parent":5,"role":"bin-r","index":1,"nest":0,"file":"/tmp/tmp-1064716-tIPhVQZxEBx2-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"operator":"+","lexeme":"+","info":{"fullRange":[2,1,2,5],"adToks":[],"id":5,"parent":6,"nest":0,"file":"/tmp/tmp-1064716-tIPhVQZxEBx2-.R","index":1,"role":"el-c"}}],"info":{"adToks":[],"id":6,"nest":0,"file":"/tmp/tmp-1064716-tIPhVQZxEBx2-.R","role":"root","index":0}},"filePath":"/tmp/tmp-1064716-tIPhVQZxEBx2-.R"}],"info":{"id":7}},".meta":{}},"dataflow":{"unknownReferences":[],"in":[{"nodeId":2,"name":"<-","type":2},{"nodeId":5,"name":"+","type":2}],"out":[{"nodeId":0,"name":"x","type":4,"definedAt":2,"value":[1]}],"environment":{"level":0,"current":{"id":2310,"parent":"<BuiltInEnvironment>","memory":[["x",[{"nodeId":0,"name":"x","type":4,"definedAt":2,"value":[1]}]],["#sink:output",[{"nodeId":5,"name":"#sink:output","type":4,"definedAt":5,"cds":[]}]]],"globalEnv":true}},"graph":{"rootVertices":[1,0,2,3,4,5],"vertexInformation":[[1,{"tag":"value","id":1}],[0,{"tag":"vdef","id":0,"source":[1]}],[2,{"tag":"fcall","id":2,"name":"<-","onlyBuiltin":true,"args":[{"nodeId":0,"type":32},{"nodeId":1,"type":32}],"origin":["builtin:assign"]}],[3,{"tag":"use","id":3}],[4,{"tag":"value","id":4}],[5,{"tag":"fcall","id":5,"name":"+","onlyBuiltin":true,"args":[{"nodeId":3,"type":32},{"nodeId":4,"type":32}],"origin":["builtin:d"]}]],"edgeInformation":[[2,[[1,{"types":65}],[0,{"types":72}],["built-in:<-",{"types":5}],[3,{"types":4096}]]],[1,[[0,{"types":4096}]]],[0,[[2,{"types":4098}],[1,{"types":2}]]],[5,[[3,{"types":65}],[4,{"types":65}],["built-in:+",{"types":5}]]],[3,[[0,{"types":1}],[4,{"types":4096}]]],[4,[[5,{"types":4096}]]]],"_unknownSideEffects":[],"_ambientAccess":[[5,{"reads":["#options","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}]]},"entryPoint":2,"cfgEntry":1,"exitPoints":[{"type":0,"nodeId":5}],"hooks":[],".meta":{}}}}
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
{"type":"response-slice","id":"2","results":{"slice":{"timesHitThreshold":0,"result":[3,0,2,1],"slicedFor":[3,3],"freeNames":[],".meta":{}},"reconstruct":{"code":"x <- 1\nx","files":[{"path":"/tmp/tmp-1064716-tIPhVQZxEBx2-.R","code":"x <- 1\nx"}],"linesWithAutoSelected":0,".meta":{}}}}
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
{"type":"response-file-analysis","format":"json","id":"1","results":{"parse":{"files":[{"parsed":"[1,1,1,15,10,0,\"expr\",false,\"library(ggplot)\"],[1,1,1,7,1,3,\"SYMBOL_FUNCTION_CALL\",true,\"library\"],[1,1,1,7,3,10,\"expr\",false,\"library\"],[1,8,1,8,2,10,\"'('\",true,\"(\"],[1,9,1,14,4,6,\"SYMBOL\",true,\"ggplot\"],[1,9,1,14,6,10,\"expr\",false,\"ggplot\"],[1,15,1,15,5,10,\"')'\",true,\")\"],[2,1,2,14,23,0,\"expr\",false,\"library(dplyr)\"],[2,1,2,7,14,16,\"SYMBOL_FUNCTION_CALL\",true,\"library\"],[2,1,2,7,16,23,\"expr\",false,\"library\"],[2,8,2,8,15,23,\"'('\",true,\"(\"],[2,9,2,13,17,19,\"SYMBOL\",true,\"dplyr\"],[2,9,2,13,19,23,\"expr\",false,\"dplyr\"],[2,14,2,14,18,23,\"')'\",true,\")\"],[3,1,3,14,36,0,\"expr\",false,\"library(readr)\"],[3,1,3,7,27,29,\"SYMBOL_FUNCTION_CALL\",true,\"library\"],[3,1,3,7,29,36,\"expr\",false,\"library\"],[3,8,3,8,28,36,\"'('\",true,\"(\"],[3,9,3,13,30,32,\"SYMBOL\",true,\"readr\"],[3,9,3,13,32,36,\"expr\",false,\"readr\"],[3,14,3,14,31,36,\"')'\",true,\")\"],[5,1,5,25,42,-59,\"COMMENT\",true,\"# read data with read_csv\"],[6,1,6,28,59,0,\"expr\",false,\"data <- read_csv('data.csv')\"],[6,1,6,4,45,47,\"SYMBOL\",true,\"data\"],[6,1,6,4,47,59,\"expr\",false,\"data\"],[6,6,6,7,46,59,\"LEFT_ASSIGN\",true,\"<-\"],[6,9,6,28,57,59,\"expr\",false,\"read_csv('data.csv')\"],[6,9,6,16,48,50,\"SYMBOL_FUNCTION_CALL\",true,\"read_csv\"],[6,9,6,16,50,57,\"expr\",false,\"read_csv\"],[6,17,6,17,49,57,\"'('\",true,\"(\"],[6,18,6,27,51,53,\"STR_CONST\",true,\"'data.csv'\"],[6,18,6,27,53,57,\"expr\",false,\"'data.csv'\"],[6,28,6,28,52,57,\"')'\",true,\")\"],[7,1,7,30,76,0,\"expr\",false,\"data2 <- read_csv('data2.csv')\"],[7,1,7,5,62,64,\"SYMBOL\",true,\"data2\"],[7,1,7,5,64,76,\"expr\",false,\"data2\"],[7,7,7,8,63,76,\"LEFT_ASSIGN\",true,\"<-\"],[7,10,7,30,74,76,\"expr\",false,\"read_csv('data2.csv')\"],[7,10,7,17,65,67,\"SYMBOL_FUNCTION_CALL\",true,\"read_csv\"],[7,10,7,17,67,74,\"expr\",false,\"read_csv\"],[7,18,7,18,66,74,\"'('\",true,\"(\"],[7,19,7,29,68,70,\"STR_CONST\",true,\"'data2.csv'\"],[7,19,7,29,70,74,\"expr\",false,\"'data2.csv'\"],[7,30,7,30,69,74,\"')'\",true,\")\"],[9,1,9,17,98,0,\"expr\",false,\"m <- mean(data$x)\"],[9,1,9,1,81,83,\"SYMBOL\",true,\"m\"],[9,1,9,1,83,98,\"expr\",false,\"m\"],[9,3,9,4,82,98,\"LEFT_ASSIGN\",true,\"<-\"],[9,6,9,17,96,98,\"expr\",false,\"mean(data$x)\"],[9,6,9,9,84,86,\"SYMBOL_FUNCTION_CALL\",true,\"mean\"],[9,6,9,9,86,96,\"expr\",false,\"mean\"],[9,10,9,10,85,96,\"'('\",true,\"(\"],[9,11,9,16,91,96,\"expr\",false,\"data$x\"],[9,11,9,14,87,89,\"SYMBOL\",true,\"data\"],[9,11,9,14,89,91,\"expr\",false,\"data\"],[9,15,9,15,88,91,\"'$'\",true,\"$\"],[9,16,9,16,90,91,\"SYMBOL\",true,\"x\"],[9,17,9,17,92,96,\"')'\",true,\")\"],[10,1,10,8,110,0,\"expr\",false,\"print(m)\"],[10,1,10,5,101,103,\"SYMBOL_FUNCTION_CALL\",true,\"print\"],[10,1,10,5,103,110,\"expr\",false,\"print\"],[10,6,10,6,102,110,\"'('\",true,\"(\"],[10,7,10,7,104,106,\"SYMBOL\",true,\"m\"],[10,7,10,7,106,110,\"expr\",false,\"m\"],[10,8,10,8,105,110,\"')'\",true,\")\"],[12,1,14,20,158,0,\"expr\",false,\"data %>%\\n\\tggplot(aes(x = x, y = y)) +\\n\\tgeom_point()\"],[12,1,13,33,149,158,\"expr\",false,\"data %>%\\n\\tggplot(aes(x = x, y = y))\"],[12,1,12,4,116,118,\"SYMBOL\",true,\"data\"],[12,1,12,4,118,149,\"expr\",false,\"data\"],[12,6,12,8,117,149,\"SPECIAL\",true,\"%>%\"],[13,9,13,33,147,149,\"expr\",false,\"ggplot(aes(x = x, y = y))\"],[13,9,13,14,120,122,\"SYMBOL_FUNCTION_CALL\",true,\"ggplot\"],[13,9,13,14,122,147,\"expr\",false,\"ggplot\"],[13,15,13,15,121,147,\"'('\",true,\"(\"],[13,16,13,32,142,147,\"expr\",false,\"aes(x = x, y = y)\"],[13,16,13,18,123,125,\"SYMBOL_FUNCTION_CALL\",true,\"aes\"],[13,16,13,18,125,142,\"expr\",false,\"aes\"],[13,19,13,19,124,142,\"'('\",true,\"(\"],[13,20,13,20,126,142,\"SYMBOL_SUB\",true,\"x\"],[13,22,13,22,127,142,\"EQ_SUB\",true,\"=\"],[13,24,13,24,128,130,\"SYMBOL\",true,\"x\"],[13,24,13,24,130,142,\"expr\",false,\"x\"],[13,25,13,25,129,142,\"','\",true,\",\"],[13,27,13,27,134,142,\"SYMBOL_SUB\",true,\"y\"],[13,29,13,29,135,142,\"EQ_SUB\",true,\"=\"],[13,31,13,31,136,138,\"SYMBOL\",true,\"y\"],[13,31,13,31,138,142,\"expr\",false,\"y\"],[13,32,13,32,137,142,\"')'\",true,\")\"],[13,33,13,33,143,147,\"')'\",true,\")\"],[13,35,13,35,148,158,\"'+'\",true,\"+\"],[14,9,14,20,156,158,\"expr\",false,\"geom_point()\"],[14,9,14,18,151,153,\"SYMBOL_FUNCTION_CALL\",true,\"geom_point\"],[14,9,14,18,153,156,\"expr\",false,\"geom_point\"],[14,19,14,19,152,156,\"'('\",true,\"(\"],[14,20,14,20,154,156,\"')'\",true,\")\"],[16,1,16,22,184,0,\"expr\",false,\"plot(data2$x, data2$y)\"],[16,1,16,4,163,165,\"SYMBOL_FUNCTION_CALL\",true,\"plot\"],[16,1,16,4,165,184,\"expr\",false,\"plot\"],[16,5,16,5,164,184,\"'('\",true,\"(\"],[16,6,16,12,170,184,\"expr\",false,\"data2$x\"],[16,6,16,10,166,168,\"SYMBOL\",true,\"data2\"],[16,6,16,10,168,170,\"expr\",false,\"data2\"],[16,11,16,11,167,170,\"'$'\",true,\"$\"],[16,12,16,12,169,170,\"SYMBOL\",true,\"x\"],[16,13,16,13,171,184,\"','\",true,\",\"],[16,15,16,21,179,184,\"expr\",false,\"data2$y\"],[16,15,16,19,175,177,\"SYMBOL\",true,\"data2\"],[16,15,16,19,177,179,\"expr\",false,\"data2\"],[16,20,16,20,176,179,\"'$'\",true,\"$\"],[16,21,16,21,178,179,\"SYMBOL\",true,\"y\"],[16,22,16,22,180,184,\"')'\",true,\")\"],[17,1,17,24,209,0,\"expr\",false,\"points(data2$x, data2$y)\"],[17,1,17,6,188,190,\"SYMBOL_FUNCTION_CALL\",true,\"points\"],[17,1,17,6,190,209,\"expr\",false,\"points\"],[17,7,17,7,189,209,\"'('\",true,\"(\"],[17,8,17,14,195,209,\"expr\",false,\"data2$x\"],[17,8,17,12,191,193,\"SYMBOL\",true,\"data2\"],[17,8,17,12,193,195,\"expr\",false,\"data2\"],[17,13,17,13,192,195,\"'$'\",true,\"$\"],[17,14,17,14,194,195,\"SYMBOL\",true,\"x\"],[17,15,17,15,196,209,\"','\",true,\",\"],[17,17,17,23,204,209,\"expr\",false,\"data2$y\"],[17,17,17,21,200,202,\"SYMBOL\",true,\"data2\"],[17,17,17,21,202,204,\"expr\",false,\"data2\"],[17,22,17,22,201,204,\"'$'\",true,\"$\"],[17,23,17,23,203,204,\"SYMBOL\",true,\"y\"],[17,24,17,24,205,209,\"')'\",true,\")\"],[19,1,19,20,235,0,\"expr\",false,\"print(mean(data2$k))\"],[19,1,19,5,215,217,\"SYMBOL_FUNCTION_CALL\",true,\"print\"],[19,1,19,5,217,235,\"expr\",false,\"print\"],[19,6,19,6,216,235,\"'('\",true,\"(\"],[19,7,19,19,230,235,\"expr\",false,\"mean(data2$k)\"],[19,7,19,10,218,220,\"SYMBOL_FUNCTION_CALL\",true,\"mean\"],[19,7,19,10,220,230,\"expr\",false,\"mean\"],[19,11,19,11,219,230,\"'('\",true,\"(\"],[19,12,19,18,225,230,\"expr\",false,\"data2$k\"],[19,12,19,16,221,223,\"SYMBOL\",true,\"data2\"],[19,12,19,16,223,225,\"expr\",false,\"data2\"],[19,17,19,17,222,225,\"'$'\",true,\"$\"],[19,18,19,18,224,225,\"SYMBOL\",true,\"k\"],[19,19,19,19,226,230,\"')'\",true,\")\"],[19,20,19,20,231,235,\"')'\",true,\")\"]","filePath":"/tmp/tmp-1064716-0KDr29hQL9NS-.R"}],".meta":{}},"normalize":{"ast":{"type":"RProject","files":[{"root":{"type":"RExpressionList","children":[{"type":"RFunctionCall","named":true,"location":[1,1,1,7],"lexeme":"library","functionName":{"type":"RSymbol","location":[1,1,1,7],"content":"library","lexeme":"library","info":{"fullRange":[1,1,1,15],"adToks":[],"id":0,"parent":3,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-1064716-0KDr29hQL9NS-.R"}},"arguments":[{"type":"RArgument","location":[1,9,1,14],"lexeme":"ggplot","value":{"type":"RSymbol","location":[1,9,1,14],"content":"ggplot","lexeme":"ggplot","info":{"fullRange":[1,9,1,14],"adToks":[],"id":1,"parent":2,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-1064716-0KDr29hQL9NS-.R"}},"info":{"fullRange":[1,9,1,14],"adToks":[],"id":2,"parent":3,"nest":0,"file":"/tmp/tmp-1064716-0KDr29hQL9NS-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[1,1,1,15],"adToks":[],"id":3,"parent":90,"nest":0,"file":"/tmp/tmp-1064716-0KDr29hQL9NS-.R","index":0,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[2,1,2,7],"lexeme":"library","functionName":{"type":"RSymbol","location":[2,1,2,7],"content":"library","lexeme":"library","info":{"fullRange":[2,1,2,14],"adToks":[],"id":4,"parent":7,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-1064716-0KDr29hQL9NS-.R"}},"arguments":[{"type":"RArgument","location":[2,9,2,13],"lexeme":"dplyr","value":{"type":"RSymbol","location":[2,9,2,13],"content":"dplyr","lexeme":"dplyr","info":{"fullRange":[2,9,2,13],"adToks":[],"id":5,"parent":6,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-1064716-0KDr29hQL9NS-.R"}},"info":{"fullRange":[2,9,2,13],"adToks":[],"id":6,"parent":7,"nest":0,"file":"/tmp/tmp-1064716-0KDr29hQL9NS-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[2,1,2,14],"adToks":[],"id":7,"parent":90,"nest":0,"file":"/tmp/tmp-1064716-0KDr29hQL9NS-.R","index":1,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[3,1,3,7],"lexeme":"library","functionName":{"type":"RSymbol","location":[3,1,3,7],"content":"library","lexeme":"library","info":{"fullRange":[3,1,3,14],"adToks":[],"id":8,"parent":11,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-1064716-0KDr29hQL9NS-.R"}},"arguments":[{"type":"RArgument","location":[3,9,3,13],"lexeme":"readr","value":{"type":"RSymbol","location":[3,9,3,13],"content":"readr","lexeme":"readr","info":{"fullRange":[3,9,3,13],"adToks":[],"id":9,"parent":10,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-1064716-0KDr29hQL9NS-.R"}},"info":{"fullRange":[3,9,3,13],"adToks":[],"id":10,"parent":11,"nest":0,"file":"/tmp/tmp-1064716-0KDr29hQL9NS-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[3,1,3,14],"adToks":[],"id":11,"parent":90,"nest":0,"file":"/tmp/tmp-1064716-0KDr29hQL9NS-.R","index":2,"role":"el-c"}},{"type":"RBinaryOp","location":[6,6,6,7],"lhs":{"type":"RSymbol","location":[6,1,6,4],"content":"data","lexeme":"data","info":{"fullRange":[6,1,6,4],"adToks":[],"id":12,"parent":17,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-1064716-0KDr29hQL9NS-.R"}},"rhs":{"type":"RFunctionCall","named":true,"location":[6,9,6,16],"lexeme":"read_csv","functionName":{"type":"RSymbol","location":[6,9,6,16],"content":"read_csv","lexeme":"read_csv","info":{"fullRange":[6,9,6,28],"adToks":[],"id":13,"parent":16,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-1064716-0KDr29hQL9NS-.R"}},"arguments":[{"type":"RArgument","location":[6,18,6,27],"lexeme":"'data.csv'","value":{"type":"RString","location":[6,18,6,27],"content":{"str":"data.csv","quotes":"'"},"lexeme":"'data.csv'","info":{"fullRange":[6,18,6,27],"adToks":[],"id":14,"parent":15,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-1064716-0KDr29hQL9NS-.R"}},"info":{"fullRange":[6,18,6,27],"adToks":[],"id":15,"parent":16,"nest":0,"file":"/tmp/tmp-1064716-0KDr29hQL9NS-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[6,9,6,28],"adToks":[],"id":16,"parent":17,"nest":0,"file":"/tmp/tmp-1064716-0KDr29hQL9NS-.R","index":1,"role":"bin-r"}},"operator":"<-","lexeme":"<-","info":{"fullRange":[6,1,6,28],"adToks":[{"type":"RComment","location":[5,1,5,25],"lexeme":"# read data with read_csv","info":{"fullRange":[6,1,6,28],"adToks":[]}}],"id":17,"parent":90,"nest":0,"file":"/tmp/tmp-1064716-0KDr29hQL9NS-.R","index":3,"role":"el-c"}},{"type":"RBinaryOp","location":[7,7,7,8],"lhs":{"type":"RSymbol","location":[7,1,7,5],"content":"data2","lexeme":"data2","info":{"fullRange":[7,1,7,5],"adToks":[],"id":18,"parent":23,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-1064716-0KDr29hQL9NS-.R"}},"rhs":{"type":"RFunctionCall","named":true,"location":[7,10,7,17],"lexeme":"read_csv","functionName":{"type":"RSymbol","location":[7,10,7,17],"content":"read_csv","lexeme":"read_csv","info":{"fullRange":[7,10,7,30],"adToks":[],"id":19,"parent":22,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-1064716-0KDr29hQL9NS-.R"}},"arguments":[{"type":"RArgument","location":[7,19,7,29],"lexeme":"'data2.csv'","value":{"type":"RString","location":[7,19,7,29],"content":{"str":"data2.csv","quotes":"'"},"lexeme":"'data2.csv'","info":{"fullRange":[7,19,7,29],"adToks":[],"id":20,"parent":21,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-1064716-0KDr29hQL9NS-.R"}},"info":{"fullRange":[7,19,7,29],"adToks":[],"id":21,"parent":22,"nest":0,"file":"/tmp/tmp-1064716-0KDr29hQL9NS-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[7,10,7,30],"adToks":[],"id":22,"parent":23,"nest":0,"file":"/tmp/tmp-1064716-0KDr29hQL9NS-.R","index":1,"role":"bin-r"}},"operator":"<-","lexeme":"<-","info":{"fullRange":[7,1,7,30],"adToks":[],"id":23,"parent":90,"nest":0,"file":"/tmp/tmp-1064716-0KDr29hQL9NS-.R","index":4,"role":"el-c"}},{"type":"RBinaryOp","location":[9,3,9,4],"lhs":{"type":"RSymbol","location":[9,1,9,1],"content":"m","lexeme":"m","info":{"fullRange":[9,1,9,1],"adToks":[],"id":24,"parent":32,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-1064716-0KDr29hQL9NS-.R"}},"rhs":{"type":"RFunctionCall","named":true,"location":[9,6,9,9],"lexeme":"mean","functionName":{"type":"RSymbol","location":[9,6,9,9],"content":"mean","lexeme":"mean","info":{"fullRange":[9,6,9,17],"adToks":[],"id":25,"parent":31,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-1064716-0KDr29hQL9NS-.R"}},"arguments":[{"type":"RArgument","location":[9,11,9,16],"lexeme":"data$x","value":{"type":"RAccess","location":[9,15,9,15],"lexeme":"$","accessed":{"type":"RSymbol","location":[9,11,9,14],"content":"data","lexeme":"data","info":{"fullRange":[9,11,9,14],"adToks":[],"id":26,"parent":29,"role":"acc","index":0,"nest":0,"file":"/tmp/tmp-1064716-0KDr29hQL9NS-.R"}},"operator":"$","access":[{"type":"RArgument","location":[9,16,9,16],"lexeme":"x","value":{"type":"RSymbol","location":[9,16,9,16],"content":"x","lexeme":"x","info":{"fullRange":[9,16,9,16],"adToks":[],"id":27,"parent":28,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-1064716-0KDr29hQL9NS-.R"}},"info":{"fullRange":[9,16,9,16],"adToks":[],"id":28,"parent":29,"nest":0,"file":"/tmp/tmp-1064716-0KDr29hQL9NS-.R","index":1,"role":"idx-acc"}}],"info":{"fullRange":[9,11,9,16],"adToks":[],"id":29,"parent":30,"nest":0,"file":"/tmp/tmp-1064716-0KDr29hQL9NS-.R","index":0,"role":"arg-v"}},"info":{"fullRange":[9,11,9,16],"adToks":[],"id":30,"parent":31,"nest":0,"file":"/tmp/tmp-1064716-0KDr29hQL9NS-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[9,6,9,17],"adToks":[],"id":31,"parent":32,"nest":0,"file":"/tmp/tmp-1064716-0KDr29hQL9NS-.R","index":1,"role":"bin-r"}},"operator":"<-","lexeme":"<-","info":{"fullRange":[9,1,9,17],"adToks":[],"id":32,"parent":90,"nest":0,"file":"/tmp/tmp-1064716-0KDr29hQL9NS-.R","index":5,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[10,1,10,5],"lexeme":"print","functionName":{"type":"RSymbol","location":[10,1,10,5],"content":"print","lexeme":"print","info":{"fullRange":[10,1,10,8],"adToks":[],"id":33,"parent":36,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-1064716-0KDr29hQL9NS-.R"}},"arguments":[{"type":"RArgument","location":[10,7,10,7],"lexeme":"m","value":{"type":"RSymbol","location":[10,7,10,7],"content":"m","lexeme":"m","info":{"fullRange":[10,7,10,7],"adToks":[],"id":34,"parent":35,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-1064716-0KDr29hQL9NS-.R"}},"info":{"fullRange":[10,7,10,7],"adToks":[],"id":35,"parent":36,"nest":0,"file":"/tmp/tmp-1064716-0KDr29hQL9NS-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[10,1,10,8],"adToks":[],"id":36,"parent":90,"nest":0,"file":"/tmp/tmp-1064716-0KDr29hQL9NS-.R","index":6,"role":"el-c"}},{"type":"RBinaryOp","location":[13,35,13,35],"lhs":{"type":"RFunctionCall","named":true,"infixSpecial":true,"lexeme":"data %>%\n\tggplot(aes(x = x, y = y))","location":[12,6,12,8],"functionName":{"type":"RSymbol","location":[12,6,12,8],"lexeme":"%>%","content":"%>%","info":{"id":37,"parent":52,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-1064716-0KDr29hQL9NS-.R"}},"arguments":[{"type":"RArgument","location":[12,1,12,4],"value":{"type":"RSymbol","location":[12,1,12,4],"content":"data","lexeme":"data","info":{"fullRange":[12,1,12,4],"adToks":[],"id":38,"parent":39,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-1064716-0KDr29hQL9NS-.R"}},"lexeme":"data","info":{"id":39,"parent":52,"nest":0,"file":"/tmp/tmp-1064716-0KDr29hQL9NS-.R","index":1,"role":"call-arg"}},{"type":"RArgument","location":[13,9,13,14],"value":{"type":"RFunctionCall","named":true,"location":[13,9,13,14],"lexeme":"ggplot","functionName":{"type":"RSymbol","location":[13,9,13,14],"content":"ggplot","lexeme":"ggplot","info":{"fullRange":[13,9,13,33],"adToks":[],"id":40,"parent":50,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-1064716-0KDr29hQL9NS-.R"}},"arguments":[{"type":"RArgument","location":[13,16,13,32],"lexeme":"aes(x = x, y = y)","value":{"type":"RFunctionCall","named":true,"location":[13,16,13,18],"lexeme":"aes","functionName":{"type":"RSymbol","location":[13,16,13,18],"content":"aes","lexeme":"aes","info":{"fullRange":[13,16,13,32],"adToks":[],"id":41,"parent":48,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-1064716-0KDr29hQL9NS-.R"}},"arguments":[{"type":"RArgument","location":[13,20,13,20],"lexeme":"x","name":{"type":"RSymbol","location":[13,20,13,20],"content":"x","lexeme":"x","info":{"fullRange":[13,20,13,20],"adToks":[],"id":42,"parent":44,"role":"arg-n","index":0,"nest":0,"file":"/tmp/tmp-1064716-0KDr29hQL9NS-.R"}},"value":{"type":"RSymbol","location":[13,24,13,24],"content":"x","lexeme":"x","info":{"fullRange":[13,24,13,24],"adToks":[],"id":43,"parent":44,"role":"arg-v","index":1,"nest":0,"file":"/tmp/tmp-1064716-0KDr29hQL9NS-.R"}},"info":{"fullRange":[13,20,13,20],"adToks":[],"id":44,"parent":48,"nest":0,"file":"/tmp/tmp-1064716-0KDr29hQL9NS-.R","index":1,"role":"call-arg"}},{"type":"RArgument","location":[13,27,13,27],"lexeme":"y","name":{"type":"RSymbol","location":[13,27,13,27],"content":"y","lexeme":"y","info":{"fullRange":[13,27,13,27],"adToks":[],"id":45,"parent":47,"role":"arg-n","index":0,"nest":0,"file":"/tmp/tmp-1064716-0KDr29hQL9NS-.R"}},"value":{"type":"RSymbol","location":[13,31,13,31],"content":"y","lexeme":"y","info":{"fullRange":[13,31,13,31],"adToks":[],"id":46,"parent":47,"role":"arg-v","index":1,"nest":0,"file":"/tmp/tmp-1064716-0KDr29hQL9NS-.R"}},"info":{"fullRange":[13,27,13,27],"adToks":[],"id":47,"parent":48,"nest":0,"file":"/tmp/tmp-1064716-0KDr29hQL9NS-.R","index":2,"role":"call-arg"}}],"info":{"fullRange":[13,16,13,32],"adToks":[],"id":48,"parent":49,"nest":0,"file":"/tmp/tmp-1064716-0KDr29hQL9NS-.R","index":0,"role":"arg-v"}},"info":{"fullRange":[13,16,13,32],"adToks":[],"id":49,"parent":50,"nest":0,"file":"/tmp/tmp-1064716-0KDr29hQL9NS-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[13,9,13,33],"adToks":[],"id":50,"parent":51,"nest":0,"file":"/tmp/tmp-1064716-0KDr29hQL9NS-.R","index":0,"role":"arg-v"}},"lexeme":"ggplot","info":{"id":51,"parent":52,"nest":0,"file":"/tmp/tmp-1064716-0KDr29hQL9NS-.R","index":2,"role":"call-arg"}}],"info":{"adToks":[],"id":52,"parent":55,"nest":0,"file":"/tmp/tmp-1064716-0KDr29hQL9NS-.R","role":"bin-l"}},"rhs":{"type":"RFunctionCall","named":true,"location":[14,9,14,18],"lexeme":"geom_point","functionName":{"type":"RSymbol","location":[14,9,14,18],"content":"geom_point","lexeme":"geom_point","info":{"fullRange":[14,9,14,20],"adToks":[],"id":53,"parent":54,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-1064716-0KDr29hQL9NS-.R"}},"arguments":[],"info":{"fullRange":[14,9,14,20],"adToks":[],"id":54,"parent":55,"nest":0,"file":"/tmp/tmp-1064716-0KDr29hQL9NS-.R","index":1,"role":"bin-r"}},"operator":"+","lexeme":"+","info":{"fullRange":[12,1,14,20],"adToks":[],"id":55,"parent":90,"nest":0,"file":"/tmp/tmp-1064716-0KDr29hQL9NS-.R","index":7,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[16,1,16,4],"lexeme":"plot","functionName":{"type":"RSymbol","location":[16,1,16,4],"content":"plot","lexeme":"plot","info":{"fullRange":[16,1,16,22],"adToks":[],"id":56,"parent":67,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-1064716-0KDr29hQL9NS-.R"}},"arguments":[{"type":"RArgument","location":[16,6,16,12],"lexeme":"data2$x","value":{"type":"RAccess","location":[16,11,16,11],"lexeme":"$","accessed":{"t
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
