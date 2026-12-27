_<span title="an overview of flowR's interface">Generated</span> from '[wiki-interface.ts](https://github.com/flowr-analysis/flowr/tree/main/src/documentation/wiki-interface.ts "src/documentation/wiki-interface.ts")' on 2026-12-27, 13:25:14 UTC (v2.17.24, R v4.5.0), do not edit directly._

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
| **<span title="Description (Repl Command): Inspect and extend the signature database: `query` (identical to :query @signature), `info <name>` for where a function comes from (identical to :query @signature --origins), `add <path>` to mount another database/source, `download` to fetch the full-history database. (aliases: :sig)">:signature</span>** | Inspect and extend the signature database: `query` (identical to :query @signature), `info <name>` for where a function comes from (identical to :query @signature --origins), `add <path>` to mount another database/source, `download` to fetch the full-history database. (alias: **:<span title="Alias of ':signature'. Inspect and extend the signature database: `query` (identical to :query @signature), `info <name>` for where a function comes from (identical to :query @signature --origins), `add <path>` to mount another database/source, `download` to fetch the full-history database.">sig</span>**) |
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
flowR repl v2.17.24, R grammar v14 (tree-sitter engine)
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
flowR repl v2.17.24, R grammar v14 (tree-sitter engine)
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
flowR repl v2.17.24, R grammar v14 (tree-sitter engine)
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
flowR repl v2.17.24, R grammar v14 (tree-sitter engine)
R> :query @absint df-shape "x <- data.frame(a = 1:10, b = 1:10)\ny <- x$a"
```

<details open>
<summary style='color:gray'>Output</summary>

```text
Query: absint (2 ms)
   ╰ $12: (colnames: [{"a", "b"}, {}], cols: [2, 2], rows: [10, 10])
   ╰ $0: (colnames: [{"a", "b"}, {}], cols: [2, 2], rows: [10, 10])
```

Retrieve the shapes of all data frames in the given code.

</details>

To run the linter on a file, you can use (in this example, we just issue the `dead-code` linter on a small piece of code):

```shell
$ docker run -it --rm eagleoutice/flowr # or npm run flowr 
flowR repl v2.17.24, R grammar v14 (tree-sitter engine)
R> :query @linter rules:dead-code "if(FALSE) x <- 2"
```

<details open>
<summary style='color:gray'>Output</summary>

```text
Query: linter (3 ms)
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

To work with the <a href="https://github.com/flowr-analysis/flowr/tree/main/src/config.ts#L191"><code>FlowrConfig</code></a> you can use the provided helper objects alongside its methods like
<a href="https://github.com/flowr-analysis/flowr/tree/main/src/config.ts#L1081"><code><span title="Creates a new flowr config that has the updated values.">FlowrConfig::<b>amend</b></span></code></a>.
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
- <a href="https://github.com/flowr-analysis/flowr/wiki/Interface#configuring-flowr" title="Configuration Option (array): The default plugins to load when creating a new instance of FlowrAnalyzer">defaultPlugins</a> and <a href="https://github.com/flowr-analysis/flowr/wiki/Interface#configuring-flowr" title="Configuration Option (array): The plugins to load in REPL mode">repl.plugins</a>: the plugins to load for a new <a href="https://github.com/flowr-analysis/flowr/tree/main/src/project/flowr-analyzer.ts#L230"><code><span title="Central class for conducting analyses with FlowR. Use the FlowrAnalyzerBuilder to create a new instance. If you want the original pattern of creating a pipeline and running all steps, you can still do this with FlowrAnalyzer#runFull . To inspect the context of the analyzer, use FlowrAnalyzer#inspectContext (if you are a plugin and need to modify it, use FlowrAnalyzer#context instead).">FlowrAnalyzer</span></code></a> and in the REPL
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
  "optimize": {
    "simplifySearches": true,
    "filterEarly": true,
    "shareQueries": true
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
  | `replacement` | A comfortable way to specify replacement functions like `$<-` or `names<-`. They are named by the getter, so `names` registers `names<-`, which R runs for `names(x) <<- v` as well. | `{ type: 'replacement', names: ['[', '[['] }` |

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
    - **optimize** [optional] _Which steps speed up searches and the linter, the results are the same either way._ (object)
        - **simplifySearches** [optional] _Drop steps of a search without an effect and use cheaper ones where possible, for searches that are not built explicitly._ (boolean)
        - **filterEarly** [optional] _Collect only what passes the filters a search starts with, instead of collecting all nodes to filter them afterward._ (boolean)
        - **shareQueries** [optional] _Answer the same query (or an independent part of it) only once until the analysis changes._ (boolean)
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

Nowadays, instances of the <a href="https://github.com/flowr-analysis/flowr/tree/main/src/project/flowr-analyzer.ts#L230"><code><span title="Central class for conducting analyses with FlowR. Use the FlowrAnalyzerBuilder to create a new instance. If you want the original pattern of creating a pipeline and running all steps, you can still do this with FlowrAnalyzer#runFull . To inspect the context of the analyzer, use FlowrAnalyzer#inspectContext (if you are a plugin and need to modify it, use FlowrAnalyzer#context instead).">FlowrAnalyzer</span></code></a> should be used as central frontend to get analysis results from _flowR_.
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

For more information, please have a look at the [Analyzer](https://github.com/flowr-analysis/flowr/wiki/Analyzer) wiki page, which explains how to construct and use the <a href="https://github.com/flowr-analysis/flowr/tree/main/src/project/flowr-analyzer.ts#L230"><code><span title="Central class for conducting analyses with FlowR. Use the FlowrAnalyzerBuilder to create a new instance. If you want the original pattern of creating a pipeline and running all steps, you can still do this with FlowrAnalyzer#runFull . To inspect the context of the analyzer, use FlowrAnalyzer#inspectContext (if you are a plugin and need to modify it, use FlowrAnalyzer#context instead).">FlowrAnalyzer</span></code></a> in more detail.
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
> make sure to call <code><a href="https://github.com/flowr-analysis/flowr/tree/main/src/r-bridge/shell.ts#L316"><span title="Close the current R session, makes the object effectively invalid (can no longer be reopened etc.)">RShell::<i>close</i></span></a>()</code> when you are done.

You can start a new "session" by constructing a new object with <code>new <a href="https://github.com/flowr-analysis/flowr/tree/main/src/r-bridge/shell.ts#L133"><span title="The RShell represents an interactive session with the R interpreter. You can configure it by RShellOptions . At the moment we are using a live R session (and not networking etc.) to communicate with R easily, which allows us to install packages etc. However, this might and probably will change in the future (leaving this as a legacy mode :D)">RShell</span></a>()</code>.

However, there are several options that may be of interest 
(e.g., to automatically revive the shell in case of errors or to control the name location of the R process on the system).

With a shell object (let's call it `shell`), you can execute R code by using <a href="https://github.com/flowr-analysis/flowr/tree/main/src/r-bridge/shell.ts#L197"><code><span title="sends the given command directly to the current R session will not do anything to alter input markers!">RShell::<i>sendCommand</i></span></code></a>,
for example <code>shell.<a href="https://github.com/flowr-analysis/flowr/tree/main/src/r-bridge/shell.ts#L197"><span title="sends the given command directly to the current R session will not do anything to alter input markers!">sendCommand</span></a>("1 + 1")</code>.
However, this does not return anything, so if you want to collect the output of your command, use
<a href="https://github.com/flowr-analysis/flowr/tree/main/src/r-bridge/shell.ts#L277"><code><span title="Send a command and collect the output">RShell::<i>sendCommandWithOutput</i></span></code></a> instead.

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
    "flowr": "2.17.24",
    "r": "4.5.0",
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
{"type":"hello","clientName":"client-0","versions":{"flowr":"2.17.24","r":"4.5.0","engine":"r-shell"}}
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
{"type":"response-file-analysis","format":"json","id":"1","results":{"parse":{"files":[{"parsed":"[1,1,1,6,7,0,\"expr\",false,\"x <- 1\"],[1,1,1,1,1,3,\"SYMBOL\",true,\"x\"],[1,1,1,1,3,7,\"expr\",false,\"x\"],[1,3,1,4,2,7,\"LEFT_ASSIGN\",true,\"<-\"],[1,6,1,6,4,5,\"NUM_CONST\",true,\"1\"],[1,6,1,6,5,7,\"expr\",false,\"1\"],[2,1,2,5,16,0,\"expr\",false,\"x + 1\"],[2,1,2,1,10,12,\"SYMBOL\",true,\"x\"],[2,1,2,1,12,16,\"expr\",false,\"x\"],[2,3,2,3,11,16,\"'+'\",true,\"+\"],[2,5,2,5,13,14,\"NUM_CONST\",true,\"1\"],[2,5,2,5,14,16,\"expr\",false,\"1\"]","filePath":"/tmp/tmp-5306-O24lveUYYEk9-.R"}],".meta":{}},"normalize":{"ast":{"type":"RProject","files":[{"root":{"type":"RExpressionList","children":[{"type":"RBinaryOp","location":[1,3,1,4],"lhs":{"type":"RSymbol","location":[1,1,1,1],"content":"x","lexeme":"x","info":{"fullRange":[1,1,1,1],"adToks":[],"id":0,"parent":2,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-5306-O24lveUYYEk9-.R"}},"rhs":{"location":[1,6,1,6],"lexeme":"1","info":{"fullRange":[1,6,1,6],"adToks":[],"id":1,"parent":2,"role":"bin-r","index":1,"nest":0,"file":"/tmp/tmp-5306-O24lveUYYEk9-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,1,1,6],"adToks":[],"id":2,"parent":6,"nest":0,"file":"/tmp/tmp-5306-O24lveUYYEk9-.R","index":0,"role":"el-c"}},{"type":"RBinaryOp","location":[2,3,2,3],"lhs":{"type":"RSymbol","location":[2,1,2,1],"content":"x","lexeme":"x","info":{"fullRange":[2,1,2,1],"adToks":[],"id":3,"parent":5,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-5306-O24lveUYYEk9-.R"}},"rhs":{"location":[2,5,2,5],"lexeme":"1","info":{"fullRange":[2,5,2,5],"adToks":[],"id":4,"parent":5,"role":"bin-r","index":1,"nest":0,"file":"/tmp/tmp-5306-O24lveUYYEk9-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"operator":"+","lexeme":"+","info":{"fullRange":[2,1,2,5],"adToks":[],"id":5,"parent":6,"nest":0,"file":"/tmp/tmp-5306-O24lveUYYEk9-.R","index":1,"role":"el-c"}}],"info":{"adToks":[],"id":6,"nest":0,"file":"/tmp/tmp-5306-O24lveUYYEk9-.R","role":"root","index":0}},"filePath":"/tmp/tmp-5306-O24lveUYYEk9-.R"}],"info":{"id":7}},".meta":{}},"dataflow":{"unknownReferences":[],"in":[{"nodeId":2,"name":"<-","type":2},{"nodeId":5,"name":"+","type":2}],"out":[{"nodeId":0,"name":"x","type":4,"definedAt":2,"value":[1]}],"environment":{"level":0,"current":{"id":1784,"parent":"<BuiltInEnvironment>","memory":[["x",[{"nodeId":0,"name":"x","type":4,"definedAt":2,"value":[1]}]],["#sink:output",[{"nodeId":5,"name":"#sink:output","type":4,"definedAt":5,"cds":[]}]]],"globalEnv":true}},"graph":{"rootVertices":[1,0,2,3,4,5],"vertexInformation":[[1,{"tag":"value","id":1}],[0,{"tag":"vdef","id":0,"source":[1]}],[2,{"tag":"fcall","id":2,"name":"<-","onlyBuiltin":true,"args":[{"nodeId":0,"type":32},{"nodeId":1,"type":32}],"origin":["builtin:assign"]}],[3,{"tag":"use","id":3}],[4,{"tag":"value","id":4}],[5,{"tag":"fcall","id":5,"name":"+","onlyBuiltin":true,"args":[{"nodeId":3,"type":32},{"nodeId":4,"type":32}],"origin":["builtin:d"]}]],"edgeInformation":[[2,[[1,{"types":65}],[0,{"types":72}],["built-in:<-",{"types":5}],[3,{"types":4096}]]],[1,[[0,{"types":4096}]]],[0,[[2,{"types":4098}],[1,{"types":2}]]],[5,[[3,{"types":65}],[4,{"types":65}],["built-in:+",{"types":5}]]],[3,[[0,{"types":1}],[4,{"types":4096}]]],[4,[[5,{"types":4096}]]]],"_unknownSideEffects":[],"_ambientAccess":[[5,{"reads":["#options","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}]]},"entryPoint":2,"cfgEntry":1,"exitPoints":[{"type":0,"nodeId":5}],"hooks":[],".meta":{}}}}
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
{"type":"hello","clientName":"client-0","versions":{"flowr":"2.17.24","r":"4.5.0","engine":"r-shell"}}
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
{"id":"1","type":"error","fatal":false,"reason":"Error while analyzing file sample.R: GuardError: unable to parse R code (see the log for more information) for request {\"request\":\"text\",\"content\":\"x <-\"}}\n Report a Bug: https://github.com/flowr-analysis/flowr/issues/new?body=%3C!%2D%2D%20Please%20describe%20your%20issue%20in%20more%20detail%20below!%20%2D%2D%3E%0A%0A%0A%3C!%2D%2D%20Automatically%20generated%20issue%20metadata%2C%20please%20do%20not%20edit%20or%20delete%20content%20below%20this%20line%20%2D%2D%3E%0A%2D%2D%2D%0A%0AflowR%20version%3A%202.17.24%0Anode%20version%3A%20v25.6.1%0Anode%20arch%3A%20x64%0Anode%20platform%3A%20linux%0Amessage%3A%20%60unable%20to%20parse%20R%20code%20%28see%20the%20log%20for%20more%20information%29%20for%20request%20%7B%22request%22%3A%22text%22%2C%22content%22%3A%22x%20%3C%2D%22%7D%7D%60%0Astack%20trace%3A%0A%60%60%60%0A%20%20%20%20at%20guard%20%28%3C%3E%2Fsrc%2Futil%2Fassert.ts%3A127%3A9%29%0A%20%20%20%20at%20guardRetrievedOutput%20%28%3C%3E%2Fsrc%2Fr%2Dbridge%2Fretriever.ts%3A137%3A7%29%0A%20%20%20%20at%20%3C%3E%2Fsrc%2Fr%2Dbridge%2Fretriever.ts%3A106%3A4%0A%20%20%20%20at%20processTicksAndRejections%20%28node%3Ainternal%2Fprocess%2Ftask_queues%3A104%3A5%29%0A%20%20%20%20at%20async%20Object.parseRequests%20%5Bas%20processor%5D%20%28%3C%3E%2Fsrc%2Fr%2Dbridge%2Fparser.ts%3A112%3A19%29%0A%20%20%20%20at%20async%20PipelineExecutor.nextStep%20%28%3C%3E%2Fsrc%2Fcore%2Fpipeline%2Dexecutor.ts%3A173%3A25%29%0A%20%20%20%20at%20async%20FlowrAnalyzerCache.stepTapeUntil%20%28%3C%3E%2Fsrc%2Fproject%2Fcache%2Fflowr%2Danalyzer%2Dcache.ts%3A127%3A4%29%0A%60%60%60%0A%0A%2D%2D%2D%0A%09"}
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
{"type":"hello","clientName":"client-0","versions":{"flowr":"2.17.24","r":"4.5.0","engine":"r-shell"}}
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
{"type":"response-file-analysis","format":"json","id":"1","cfg":{"graph":{"roots":[0,1,2,6,5,7,8,12,11,13,14,15,16,17,18,19,23,25,27,29,30,31],"vtxInfos":[[0,[2,0]],[1,[2,1]],[2,[2,2]],[6,[2,6]],[5,[2,5]],[7,[1,7]],[8,[2,8]],[12,[2,12]],[11,[2,11]],[13,[1,13]],[14,[2,14]],[15,[1,15]],[16,[2,16]],[17,[2,17]],[18,[2,18]],[19,[2,19]],[23,[2,23]],[25,[1,25]],[27,[2,27]],[29,[1,29]],[30,[2,30]],[31,[1,31]]],"bbChildren":[],"edgeInfos":[[2,[[6,{"id":15,"when":true}],[12,{"id":15,"when":false}]]],[0,[[1,0]]],[1,[[2,0]]],[7,[[8,0]]],[6,[[5,0]]],[5,[[7,0]]],[8,[[15,0]]],[15,[[17,0]]],[13,[[14,0]]],[12,[[11,0]]],[11,[[13,0]]],[14,[[15,0]]],[19,[[16,0]]],[18,[[19,0]]],[17,[[18,0]]],[25,[[27,0]]],[23,[[25,0]]],[29,[[30,0]]],[27,[[29,0]]],[30,[[16,0]]],[16,[[31,{"id":31,"when":false}],[23,{"id":31,"when":true}]]]],"mayHaveBasicBlocks":false},"entryPoints":[0],"exitPoints":[31],"returns":[],"breaks":[],"nexts":[]},"results":{"parse":{"files":[{"parsed":"[1,1,1,42,38,0,\"expr\",false,\"if(unknown > 0) { x <- 2 } else { x <- 5 }\"],[1,1,1,2,1,38,\"IF\",true,\"if\"],[1,3,1,3,2,38,\"'('\",true,\"(\"],[1,4,1,14,9,38,\"expr\",false,\"unknown > 0\"],[1,4,1,10,3,5,\"SYMBOL\",true,\"unknown\"],[1,4,1,10,5,9,\"expr\",false,\"unknown\"],[1,12,1,12,4,9,\"GT\",true,\">\"],[1,14,1,14,6,7,\"NUM_CONST\",true,\"0\"],[1,14,1,14,7,9,\"expr\",false,\"0\"],[1,15,1,15,8,38,\"')'\",true,\")\"],[1,17,1,26,22,38,\"expr\",false,\"{ x <- 2 }\"],[1,17,1,17,12,22,\"'{'\",true,\"{\"],[1,19,1,24,19,22,\"expr\",false,\"x <- 2\"],[1,19,1,19,13,15,\"SYMBOL\",true,\"x\"],[1,19,1,19,15,19,\"expr\",false,\"x\"],[1,21,1,22,14,19,\"LEFT_ASSIGN\",true,\"<-\"],[1,24,1,24,16,17,\"NUM_CONST\",true,\"2\"],[1,24,1,24,17,19,\"expr\",false,\"2\"],[1,26,1,26,18,22,\"'}'\",true,\"}\"],[1,28,1,31,23,38,\"ELSE\",true,\"else\"],[1,33,1,42,35,38,\"expr\",false,\"{ x <- 5 }\"],[1,33,1,33,25,35,\"'{'\",true,\"{\"],[1,35,1,40,32,35,\"expr\",false,\"x <- 5\"],[1,35,1,35,26,28,\"SYMBOL\",true,\"x\"],[1,35,1,35,28,32,\"expr\",false,\"x\"],[1,37,1,38,27,32,\"LEFT_ASSIGN\",true,\"<-\"],[1,40,1,40,29,30,\"NUM_CONST\",true,\"5\"],[1,40,1,40,30,32,\"expr\",false,\"5\"],[1,42,1,42,31,35,\"'}'\",true,\"}\"],[2,1,2,36,84,0,\"expr\",false,\"for(i in 1:x) { print(x); print(i) }\"],[2,1,2,3,41,84,\"FOR\",true,\"for\"],[2,4,2,13,53,84,\"forcond\",false,\"(i in 1:x)\"],[2,4,2,4,42,53,\"'('\",true,\"(\"],[2,5,2,5,43,53,\"SYMBOL\",true,\"i\"],[2,7,2,8,44,53,\"IN\",true,\"in\"],[2,10,2,12,51,53,\"expr\",false,\"1:x\"],[2,10,2,10,45,46,\"NUM_CONST\",true,\"1\"],[2,10,2,10,46,51,\"expr\",false,\"1\"],[2,11,2,11,47,51,\"':'\",true,\":\"],[2,12,2,12,48,50,\"SYMBOL\",true,\"x\"],[2,12,2,12,50,51,\"expr\",false,\"x\"],[2,13,2,13,49,53,\"')'\",true,\")\"],[2,15,2,36,81,84,\"expr\",false,\"{ print(x); print(i) }\"],[2,15,2,15,54,81,\"'{'\",true,\"{\"],[2,17,2,24,64,81,\"expr\",false,\"print(x)\"],[2,17,2,21,55,57,\"SYMBOL_FUNCTION_CALL\",true,\"print\"],[2,17,2,21,57,64,\"expr\",false,\"print\"],[2,22,2,22,56,64,\"'('\",true,\"(\"],[2,23,2,23,58,60,\"SYMBOL\",true,\"x\"],[2,23,2,23,60,64,\"expr\",false,\"x\"],[2,24,2,24,59,64,\"')'\",true,\")\"],[2,25,2,25,65,81,\"';'\",true,\";\"],[2,27,2,34,77,81,\"expr\",false,\"print(i)\"],[2,27,2,31,68,70,\"SYMBOL_FUNCTION_CALL\",true,\"print\"],[2,27,2,31,70,77,\"expr\",false,\"print\"],[2,32,2,32,69,77,\"'('\",true,\"(\"],[2,33,2,33,71,73,\"SYMBOL\",true,\"i\"],[2,33,2,33,73,77,\"expr\",false,\"i\"],[2,34,2,34,72,77,\"')'\",true,\")\"],[2,36,2,36,78,81,\"'}'\",true,\"}\"]","filePath":"/tmp/tmp-5306-CYimHI9029nA-.R"}],".meta":{}},"normalize":{"ast":{"type":"RProject","files":[{"root":{"type":"RExpressionList","children":[{"type":"RIfThenElse","condition":{"type":"RBinaryOp","location":[1,12,1,12],"lhs":{"type":"RSymbol","location":[1,4,1,10],"content":"unknown","lexeme":"unknown","info":{"fullRange":[1,4,1,10],"adToks":[],"id":0,"parent":2,"role":"bin-l","index":0,"nest":1,"file":"/tmp/tmp-5306-CYimHI9029nA-.R"}},"rhs":{"location":[1,14,1,14],"lexeme":"0","info":{"fullRange":[1,14,1,14],"adToks":[],"id":1,"parent":2,"role":"bin-r","index":1,"nest":1,"file":"/tmp/tmp-5306-CYimHI9029nA-.R"},"type":"RNumber","content":{"num":0,"complexNumber":false,"markedAsInt":false}},"operator":">","lexeme":">","info":{"fullRange":[1,4,1,14],"adToks":[],"id":2,"parent":15,"nest":1,"file":"/tmp/tmp-5306-CYimHI9029nA-.R","role":"if-c"}},"then":{"type":"RExpressionList","children":[{"type":"RBinaryOp","location":[1,21,1,22],"lhs":{"type":"RSymbol","location":[1,19,1,19],"content":"x","lexeme":"x","info":{"fullRange":[1,19,1,19],"adToks":[],"id":5,"parent":7,"role":"bin-l","index":0,"nest":1,"file":"/tmp/tmp-5306-CYimHI9029nA-.R"}},"rhs":{"location":[1,24,1,24],"lexeme":"2","info":{"fullRange":[1,24,1,24],"adToks":[],"id":6,"parent":7,"role":"bin-r","index":1,"nest":1,"file":"/tmp/tmp-5306-CYimHI9029nA-.R"},"type":"RNumber","content":{"num":2,"complexNumber":false,"markedAsInt":false}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,19,1,24],"adToks":[],"id":7,"parent":8,"nest":1,"file":"/tmp/tmp-5306-CYimHI9029nA-.R","index":0,"role":"el-c"}}],"grouping":[{"type":"RSymbol","location":[1,17,1,17],"content":"{","lexeme":"{","info":{"fullRange":[1,17,1,26],"adToks":[],"id":3,"parent":8,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-5306-CYimHI9029nA-.R"}},{"type":"RSymbol","location":[1,26,1,26],"content":"}","lexeme":"}","info":{"fullRange":[1,17,1,26],"adToks":[],"id":4,"parent":8,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-5306-CYimHI9029nA-.R"}}],"info":{"adToks":[],"id":8,"parent":15,"nest":1,"file":"/tmp/tmp-5306-CYimHI9029nA-.R","index":1,"role":"if-then"}},"location":[1,1,1,2],"lexeme":"if","info":{"fullRange":[1,1,1,42],"adToks":[],"id":15,"parent":32,"nest":1,"file":"/tmp/tmp-5306-CYimHI9029nA-.R","index":0,"role":"el-c"},"otherwise":{"type":"RExpressionList","children":[{"type":"RBinaryOp","location":[1,37,1,38],"lhs":{"type":"RSymbol","location":[1,35,1,35],"content":"x","lexeme":"x","info":{"fullRange":[1,35,1,35],"adToks":[],"id":11,"parent":13,"role":"bin-l","index":0,"nest":1,"file":"/tmp/tmp-5306-CYimHI9029nA-.R"}},"rhs":{"location":[1,40,1,40],"lexeme":"5","info":{"fullRange":[1,40,1,40],"adToks":[],"id":12,"parent":13,"role":"bin-r","index":1,"nest":1,"file":"/tmp/tmp-5306-CYimHI9029nA-.R"},"type":"RNumber","content":{"num":5,"complexNumber":false,"markedAsInt":false}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,35,1,40],"adToks":[],"id":13,"parent":14,"nest":1,"file":"/tmp/tmp-5306-CYimHI9029nA-.R","index":0,"role":"el-c"}}],"grouping":[{"type":"RSymbol","location":[1,33,1,33],"content":"{","lexeme":"{","info":{"fullRange":[1,33,1,42],"adToks":[],"id":9,"parent":14,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-5306-CYimHI9029nA-.R"}},{"type":"RSymbol","location":[1,42,1,42],"content":"}","lexeme":"}","info":{"fullRange":[1,33,1,42],"adToks":[],"id":10,"parent":14,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-5306-CYimHI9029nA-.R"}}],"info":{"adToks":[],"id":14,"parent":15,"nest":1,"file":"/tmp/tmp-5306-CYimHI9029nA-.R","index":2,"role":"if-other"}}},{"type":"RForLoop","variable":{"type":"RSymbol","location":[2,5,2,5],"content":"i","lexeme":"i","info":{"adToks":[],"id":16,"parent":31,"role":"for-var","index":0,"nest":1,"file":"/tmp/tmp-5306-CYimHI9029nA-.R"}},"vector":{"type":"RBinaryOp","location":[2,11,2,11],"lhs":{"location":[2,10,2,10],"lexeme":"1","info":{"fullRange":[2,10,2,10],"adToks":[],"id":17,"parent":19,"role":"bin-l","index":0,"nest":1,"file":"/tmp/tmp-5306-CYimHI9029nA-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"rhs":{"type":"RSymbol","location":[2,12,2,12],"content":"x","lexeme":"x","info":{"fullRange":[2,12,2,12],"adToks":[],"id":18,"parent":19,"role":"bin-r","index":1,"nest":1,"file":"/tmp/tmp-5306-CYimHI9029nA-.R"}},"operator":":","lexeme":":","info":{"fullRange":[2,10,2,12],"adToks":[],"id":19,"parent":31,"nest":1,"file":"/tmp/tmp-5306-CYimHI9029nA-.R","index":1,"role":"for-vec"}},"body":{"type":"RExpressionList","children":[{"type":"RFunctionCall","named":true,"location":[2,17,2,21],"lexeme":"print","functionName":{"type":"RSymbol","location":[2,17,2,21],"content":"print","lexeme":"print","info":{"fullRange":[2,17,2,24],"adToks":[],"id":22,"parent":25,"role":"call-name","index":0,"nest":1,"file":"/tmp/tmp-5306-CYimHI9029nA-.R"}},"arguments":[{"type":"RArgument","location":[2,23,2,23],"lexeme":"x","value":{"type":"RSymbol","location":[2,23,2,23],"content":"x","lexeme":"x","info":{"fullRange":[2,23,2,23],"adToks":[],"id":23,"parent":24,"role":"arg-v","index":0,"nest":1,"file":"/tmp/tmp-5306-CYimHI9029nA-.R"}},"info":{"fullRange":[2,23,2,23],"adToks":[],"id":24,"parent":25,"nest":1,"file":"/tmp/tmp-5306-CYimHI9029nA-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[2,17,2,24],"adToks":[],"id":25,"parent":30,"nest":1,"file":"/tmp/tmp-5306-CYimHI9029nA-.R","index":0,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[2,27,2,31],"lexeme":"print","functionName":{"type":"RSymbol","location":[2,27,2,31],"content":"print","lexeme":"print","info":{"fullRange":[2,27,2,34],"adToks":[],"id":26,"parent":29,"role":"call-name","index":0,"nest":1,"file":"/tmp/tmp-5306-CYimHI9029nA-.R"}},"arguments":[{"type":"RArgument","location":[2,33,2,33],"lexeme":"i","value":{"type":"RSymbol","location":[2,33,2,33],"content":"i","lexeme":"i","info":{"fullRange":[2,33,2,33],"adToks":[],"id":27,"parent":28,"role":"arg-v","index":0,"nest":1,"file":"/tmp/tmp-5306-CYimHI9029nA-.R"}},"info":{"fullRange":[2,33,2,33],"adToks":[],"id":28,"parent":29,"nest":1,"file":"/tmp/tmp-5306-CYimHI9029nA-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[2,27,2,34],"adToks":[],"id":29,"parent":30,"nest":1,"file":"/tmp/tmp-5306-CYimHI9029nA-.R","index":1,"role":"el-c"}}],"grouping":[{"type":"RSymbol","location":[2,15,2,15],"content":"{","lexeme":"{","info":{"fullRange":[2,15,2,36],"adToks":[],"id":20,"parent":30,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-5306-CYimHI9029nA-.R"}},{"type":"RSymbol","location":[2,36,2,36],"content":"}","lexeme":"}","info":{"fullRange":[2,15,2,36],"adToks":[],"id":21,"parent":30,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-5306-CYimHI9029nA-.R"}}],"info":{"adToks":[],"id":30,"parent":31,"nest":1,"file":"/tmp/tmp-5306-CYimHI9029nA-.R","index":2,"role":"for-b"}},"lexeme":"for","info":{"fullRange":[2,1,2,36],"adToks":[],"id":31,"parent":32,"nest":1,"file":"/tmp/tmp-5306-CYimHI9029nA-.R","index":1,"role":"el-c"},"location":[2,1,2,3]}],"info":{"adToks":[],"id":32,"nest":0,"file":"/tmp/tmp-5306-CYimHI9029nA-.R","role":"root","index":0}},"filePath":"/tmp/tmp-5306-CYimHI9029nA-.R"}],"info":{"id":33}},".meta":{}},"dataflow":{"unknownReferences":[],"in":[{"nodeId":15,"name":"if","type":2},{"nodeId":0,"name":"unknown","type":1024},{"nodeId":2,"name":">","type":2},{"nodeId":7,"name":"<-","cds":[{"id":15,"when":true}],"type":2},{"nodeId":8,"name":"{","cds":[{"id":15,"when":true}],"type":2},{"nodeId":13,"name":"<-","cds":[{"id":15,"when":false}],"type":2},{"nodeId":14,"name":"{","cds":[{"id":15,"when":false}],"type":2},{"nodeId":31,"name":"for","type":2},{"nodeId":19,"name":":","type":2},{"nodeId":25,"name":"print","type":2},{"nodeId":29,"name":"print","type":2}],"out":[{"nodeId":5,"name":"x","type":4,"definedAt":7,"cds":[{"id":15,"when":true}],"value":[6]},{"nodeId":11,"name":"x","type":4,"definedAt":13,"cds":[{"id":15,"when":false}],"value":[12]},{"nodeId":16,"name":"i","type":1}],"environment":{"level":0,"current":{"id":1814,"parent":"<BuiltInEnvironment>","memory":[["x",[{"nodeId":5,"name":"x","type":4,"definedAt":7,"cds":[{"id":15,"when":true}],"value":[6]},{"nodeId":11,"name":"x","type":4,"definedAt":13,"cds":[{"id":15,"when":false}],"value":[12]}]],["#sink:output",[{"nodeId":15,"name":"#sink:output","type":4,"definedAt":15,"cds":[]},{"nodeId":25,"name":"#sink:output","type":4,"definedAt":25,"cds":[]},{"nodeId":29,"name":"#sink:output","type":4,"definedAt":29,"cds":[]}]],["i",[{"nodeId":16,"name":"i","type":1,"definedAt":31,"value":[19],"iterated":true}]]],"globalEnv":true}},"graph":{"rootVertices":[0,1,2,6,5,7,8,12,11,13,14,15,16,17,18,19,23,25,27,29,30,31],"vertexInformation":[[0,{"tag":"use","id":0}],[1,{"tag":"value","id":1}],[2,{"tag":"fcall","id":2,"name":">","onlyBuiltin":true,"args":[{"nodeId":0,"type":32},{"nodeId":1,"type":32}],"origin":["builtin:d"]}],[6,{"tag":"value","id":6}],[5,{"tag":"vdef","id":5,"cds":[{"id":15,"when":true}],"source":[6]}],[7,{"tag":"fcall","id":7,"name":"<-","onlyBuiltin":true,"cds":[{"id":15,"when":true}],"args":[{"nodeId":5,"type":32},{"nodeId":6,"type":32}],"origin":["builtin:assign"]}],[8,{"tag":"fcall","id":8,"name":"{","onlyBuiltin":true,"cds":[{"id":15,"when":true}],"args":[{"nodeId":7,"type":32}],"origin":["builtin:el"]}],[12,{"tag":"value","id":12}],[11,{"tag":"vdef","id":11,"cds":[{"id":15,"when":false}],"source":[12]}],[13,{"tag":"fcall","id":13,"name":"<-","onlyBuiltin":true,"cds":[{"id":15,"when":false}],"args":[{"nodeId":11,"type":32},{"nodeId":12,"type":32}],"origin":["builtin:assign"]}],[14,{"tag":"fcall","id":14,"name":"{","onlyBuiltin":true,"cds":[{"id":15,"when":false}],"args":[{"nodeId":13,"type":32}],"origin":["builtin:el"]}],[15,{"tag":"fcall","id":15,"name":"if","onlyBuiltin":true,"args":[{"nodeId":2,"type":32},{"nodeId":8,"type":32},{"nodeId":14,"type":32}],"origin":["builtin:ite"]}],[16,{"tag":"vdef","id":16,"source":[19]}],[17,{"tag":"value","id":17}],[18,{"tag":"use","id":18}],[19,{"tag":"fcall","id":19,"name":":","onlyBuiltin":true,"args":[{"nodeId":17,"type":32},{"nodeId":18,"type":32}],"origin":["builtin:d"]}],[23,{"tag":"use","id":23,"cds":[{"id":31,"when":true}]}],[25,{"tag":"fcall","id":25,"name":"print","onlyBuiltin":true,"cds":[{"id":31,"when":true}],"args":[{"nodeId":23,"type":32}],"origin":["builtin:d"]}],[27,{"tag":"use","id":27,"cds":[{"id":31,"when":true}]}],[29,{"tag":"fcall","id":29,"name":"print","onlyBuiltin":true,"cds":[{"id":31,"when":true}],"args":[{"nodeId":27,"type":32}],"origin":["builtin:d"]}],[30,{"tag":"fcall","id":30,"name":"{","onlyBuiltin":true,"cds":[{"id":31,"when":true}],"args":[{"nodeId":25,"type":32},{"nodeId":29,"type":32}],"origin":["builtin:el"]}],[31,{"tag":"fcall","id":31,"name":"for","onlyBuiltin":true,"args":[{"nodeId":16,"type":32},{"nodeId":19,"type":32},{"nodeId":30,"type":32}],"origin":["builtin:fl"]}]],"edgeInformation":[[2,[[0,{"types":65}],[1,{"types":65}],[6,{"types":8192,"cd":{"id":15,"when":true}}],[12,{"types":8192,"cd":{"id":15,"when":false}}],["built-in:>",{"types":5}]]],[0,[[1,{"types":4096}]]],[1,[[2,{"types":4096}]]],[7,[[6,{"types":65}],[5,{"types":72}],["built-in:<-",{"types":5}],[8,{"types":4096}]]],[6,[[5,{"types":4096}]]],[5,[[7,{"types":4098}],[6,{"types":2}]]],[8,[[7,{"types":72}],["built-in:{",{"types":5}],[15,{"types":4096}]]],[15,[[8,{"types":72}],[14,{"types":72}],[2,{"types":65}],["built-in:if",{"types":5}],[17,{"types":4096}]]],[13,[[12,{"types":65}],[11,{"types":72}],["built-in:<-",{"types":5}],[14,{"types":4096}]]],[12,[[11,{"types":4096}]]],[11,[[13,{"types":4098}],[12,{"types":2}]]],[14,[[13,{"types":72}],["built-in:{",{"types":5}],[15,{"types":4096}]]],[19,[[17,{"types":65}],[18,{"types":65}],[16,{"types":4096}],["built-in::",{"types":5}]]],[18,[[5,{"types":1}],[11,{"types":1}],[19,{"types":4096}]]],[17,[[18,{"types":4096}]]],[25,[[23,{"types":73}],["built-in:print",{"types":5}],[27,{"types":4096}]]],[23,[[5,{"types":1}],[11,{"types":1}],[25,{"types":4096}]]],[29,[[27,{"types":73}],["built-in:print",{"types":5}],[30,{"types":4096}]]],[27,[[16,{"types":1}],[29,{"types":4096}]]],[30,[[25,{"types":64}],[29,{"types":72}],["built-in:{",{"types":5}],[16,{"types":4096}]]],[16,[[19,{"types":2}],[31,{"types":8194,"cd":{"id":31,"when":false}}],[23,{"types":8192,"cd":{"id":31,"when":true}}]]],[31,[[16,{"types":64}],[19,{"types":65}],[30,{"types":320}],["built-in:for",{"types":5}]]]],"_unknownSideEffects":[],"_ambientAccess":[[15,{"reads":["#options","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}],[25,{"reads":["#option:digits","#option:width","#option:max.print","#option:digits.secs","#option:useFancyQuotes","#option:scipen","#option:OutDec","#option:*","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}],[29,{"reads":["#options","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}]]},"entryPoint":15,"cfgEntry":0,"exitPoints":[{"type":0,"nodeId":31}],"hooks":[],".meta":{}}}}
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
{"type":"hello","clientName":"client-0","versions":{"flowr":"2.17.24","r":"4.5.0","engine":"r-shell"}}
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
{"type":"hello","clientName":"client-0","versions":{"flowr":"2.17.24","r":"4.5.0","engine":"r-shell"}}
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
{"type":"response-file-analysis","format":"compact","id":"1","cfg":"ᯡ࡙䂼ࢀܠ墠⹰ₛ⨢灓䤦栱䀭&℡ᤨ೨‶™堥樲Wؠ㰤䠧〬檧ᅎŢ尵礻ᬅᜲ╌⋈夥峴獊嗳䧊彬⢳ʰfጡ䊐Ōlဢ䲙獑җ㘱瞠傱▊祵ᄨ咸䕍ᖳ䮦嗵㢔ᤉ㛎άᜀג䀢㰠ተ噧0䨫րٔᓺ僪ö⅞ᐭ䬱怫熆㢀⃒*呋བ༲⻱拐挗笧䉬ᙇؠᗢϧ玑ᥙℋ⹌ṧܴ眱䋴  ","results":"ᯡࠣ䄬Ԁ朥ᢠ⹰ڀ■㚑䤦檲ⲐŒ≎ĸó⻀ᬵǸ吠拀ຨ㠠禥Ꮚᐰᨀ㢦瀠‣怫₱⧠ᝪ劭᫺⨡䲂ƴŔƄ¤ȄȠ峀˙憮牲凃㮓✾㸢䉧溔㤦⫋㗈L⨠ጳ౬怪ဣࠠ吡稠䄽ຠበเβ嫹籡㉮唦㴵᱀૦ᗨˈ඲â፼仂⃎晀吮㥳䰚呕睎⽟аⱊᔁ甥⏈兕ਦᬧ䲛敔Ⲱͳ敫玱畖Դ㎿Ⲏ㔊瀍吮❔ٕ垤柺㹃㻲䒦椾†犍倅㦩嬻䛈声←厯⩔ⵖ䏁᭸崹䰸㥍憅䱩玭፿ᯄ偬ₔଠH₶\"晠ȉᘠ᛬φᥒᕳↁ桒⡩叀:傩䕵Р⼠Ᏻဠ䒄=$儠Þ攨൏匀䬤ҥŌ㑝ᚠČሢ䁴ᕴ࠿⠣泀窐䚦ਰ搨ġ䅌⵨অૠ❨୍ዀ⭠և!䜎䗄仡烀₊澗ᵾ俌䖶抃㘦͡⸚妭Εু敓فₐ㻆ᴗ㷞泈恗⃂䦬Ʉぶ梂䫯䮨ね┫ᔸ╇ѭ⭉亴⿄f⭦೽㟻泾́况儖㦃ᘳ煓㏣䃵㉗Ѩᩰ⭧务塐ౌ儢᪽唫䳈䆨䒵倦娯㢅⴪≀沐ᨮ嵀儨Ь堹ܼڬ䚼ᚡ噀㰲ȝ竖l㾴㗄ಳ፣ⳛᔅ岿ဴ䊸咴㋜協ᚴ<ẫ㎌㫜猌ᕝЍ寎瑠‥]窱煜枥狝ڭ珃絝璜⾻焜忕؝◞偭ด悞冰倻ণ篂ܲ࢞㜝ᇆؕ䳚঄沧ጄ㳟ᐴ⋘労狂僔䧕㗨㘤玠䩥兼功皕窣䥔⹵咄塗ߓ๲䱡⽝䄠皴ڜ⑊↡ᤴ䩡Ⅹठ嚯加ᒭ十㈶眀㯏勪傛๝仉睝៕災樠䣔ླ疜硈䠢ᛁޒ౅呢炖䤣䱾䯳ᡱ䧣⚞࣒䒒䶢婰ઽ㺼à㉈㑵曖嘽䱭㏌倣㊌ᛅ஽᷎̙݆䐍摰癭䮈炼厬狂ᶾY獒畽溆瓻ಏ埼է๊屹⸂㞍扽啰䯊嶣ⱡ娤侒㔤權⁜䢣⎊侣涘楣嵺ซږ॒碙䱂噲⭃ψ˻呮梥ଣ৪䱫ஂᾊ̚㱭獆䍀䷊≴ଝ慘ᾫࡄᶳₘຒ⁔଻橲Ṣ㪊ಅ棶๓㡹䡃ᚑ৒䭿含掳䡌ྗᴡẝᜒ‪琒㰺壶ↆ惔ᅴ⹀ㅼ⡭ঙ噫⦚⸪⁖曫㥹Η潱⯇╣Ḛ୓ᠧⴝ⾆䡄ẋ崋⣲䢇ⷲ棦ࣧ㌀槧ଜῶ紓ົ㎜椝է凋䊈㨶忔㬶爄忲怿⳦狰淧狉಺搼ガ䌞兲灲⪭撵ᓏ匟⫧猐毦稍᥎䡃ɫ⫚哵ৎ偕䚺䩫䐥Ⴀ⠫〡渾䛧櫯嫴瀚噳䁈৫ᛁ婖̥⋖婐㍂纠㽰䁴罌噇≀ⶶ䫳彿刺㽴毹徳傟㋂娻l簥繟懵ᚹ絾䢲沲ʓష․ᛖ楁㐠܌႖Ù਩⡍೒ぺȦ㻃⪍ㄠⰩ䇳⌣↦惀ቨፈʞী.ѥテ吜ਲ戃⹘㘳Ō๊扞劀刦≐却穣㓂䞡㠤 ࿢ㅀㄥ咧Ѻਨ᪈僼縸ᅒࠩ⊜嶩倲窠◕⑈єᠣਦଈ囬䆤ረ䁆ㅏ⸧䣹඀₮૿捣ᄱ↵ྠ勀獌⚥ヮ㑔ᬭä࡭੃楫ዣ梞勤涴๰䆀)揀㍤䩡ᆜ〦ᝁ悈ࠨ䘡檝①戨劺䆉翦礂⋳䝋偀㋅彘ߞ劷儦ᓂ䪻拝䕥ᚩ抐䠤棔൨ᴶ⦶࿃ᕐͼ崡䲘ȦᠡӚݩ煊熒ᗡⱲ偈֡⩗䗠Ѡ䱰䏹μ咱ᴳㅍ涽Ủ扼ˑច䙘 䜡ൌ墵㳒ᔒ䋰㦞㩲疳䧀᳴罜捀㳭ᑍ䢉䃘⇌妥繤ᘻᠧ祘⸙灳 嗥િɍ䍐 歑㗀⥠⪠恱ჰळ摒恄ዡⴤ䏩㶀䠴劒构ⓤ޹ဲ愫ጘ⒇窶ᯩძ甠⾱Ⲁ峤დ旯ࢱ⴪ư㭋歯燂⸬㤶䥨厦ቝ౷纄坘䳋䫽➺⨪h堘搠Ƙ曚⮅⯒⡹㈺ᾖ⩺⤔╴㥶垡㛈栽⳰熘⨂䅊缥ឹ᭧㔃䖡擁䉀ᑰ瀦䒒䕆狡昅⍴ˏἒ䋅樕ᰆₕ児婏બ⧵㝼挒墋烝௅ෑ▂嚖㋊ቕ⣠ർ瑺兊壂椕⣔൩ઠ௉⪰ύ۴⚖埽䱪⅍⛩ૉ功্ᙬ唽操㘒ᖡỚ䤽⟻ዕ㛚殏亯⿕旽甮曈՟஝Ṵ怤䌰ᵎ暩ϔ⹹⑔奨瀢ℷ➕ᥪŒ礁ڐ掅壳㵜塰ц媞㾶厇撆棈⌜梒⁲թ哺ᣊઁ㪒䆘ྶ澶⋸ባ㋰⵪俚绗梩♠䥹ᑲ携䤺⯅ٶ婬唍㓐ⷹ☢㦜㞨怊⛀ᰵၙ䷅垻ᣊ⭗㽴ᕲ㓚仭眕ⶩ塝揚嶋⍃孇㔮䶓ࡺ憈⻡湽ㇼ瘋呆淉⚷ぁ瞎ᘾ翏懀淔ࠪയ崠楪᫟㺭掝瑆猾㲡⤙̊͟ᶻ᫙ث㞯孢咁圸囤ᠳ畛ⵂ㼇ᢅ嬇⾬䭺疰Ϯؚ涩⟴ᷥ୚仙㲄熱攒⹉眈㫵Ẕ䅝䮩㯛墏⚀क礉瞾䒤弋汌㯰絥㌚濃竻京ᤍ䵑嶡ᖣ㕣瀻絽ㆈ㈠岀࠺䁌⸡䪋㈇ᤃ峽喰㩫傓䠞㸬⮊ᖩ剉⋿ᮻ䫳甧噶ڛᠨ纍ࣵ䒱畍匚⵺入⍌卦嚝堚渡禄浙淩㧨ଳ佑௾㪫巎᠛㚏᭯ྜྷ咹秄檽彠卾㗆㯗兝ᖕ缔ᴅ煽淼ᭀ䍝䱧䲇⚜ᩌ穕┕䴞嶸ටḣ槓㼑䨶岋盻㐽⌚浘濿⺾氍兑琁㭯䗓寂歘姨⽚ᅹ交༽溑ݢ璯̅㫴晌箆佃亾痝彋潙⬷弸埆栊爗ᓳ⵺㰋ٶ弝䙘䃜峉⻂㜼浔䕯暝燼ⷠ㮣⭭׋㗗ࣕݖ是姮洁纻懣屃僮ප廘撒皿劯᥺⧽䲌ᐃ㱭劕ᮏ㍗㜘ཙ揖ˬ⴩歚名墳䣚្㵛犖㬅牽狷㔥䓞⦥㵧從䞧㒆⇌ᯬ牗燻⳹揾㷫㾃ઓ䵉瞾㾛丹狔㏶㦇罚ⷀ㠿㪝朥㫊ᐞ⾧╌䘚⽕㣞綸㷫碝ឃ硷嘟̵洼嗹痋畍嗻櫄ۓ坒島ܞ癛碽ữ啂彼㾧〠⪁崻涱Ⳍ㬗䋝皳炣ᫀ᛭㛨ㅻⱊ巣਻㝣⟙䋻滅㙷໤Ň㘯⤸⻢䛷㒯⭈握皏熃௹ⷰĮ眳ↈ柴㹕垿㱸珪㼄ଇ⬚㋪฻瞷ᓛ狹些盳Ț毿㚞琭♛ͤ曭炭▹灁纽㊛℧㯼从㓇⎉㷺㸬஠徺᧪婒砛᭛恑⇲㓀䜋Ӧ䄢盏ጛפ栥烫ᆙ㋪幼ཏཙ⡅䆲痳⿉毸繵㇋⛚⿻⹫嗷㻚㽬Ⅴ炰耋䷲ʟ癀犛姵Ȗ猳Ф˨ň㉖㼁⁌䆧皐爤Ϩẇ㔯ᘤ滪ḹ␐岛泹᫲੯ᠹ㑞䈉烏⚘㑖䄰㕯Ⓓᑘ檥璧ঙ㝬廻瞀敥ⱖ໼ਗ⼧毿䆥⛧ゥ燾缞ॗŤ䉇廒ఏʥ䩌໑ဓፘ㩟℠砏⳥⋮㻫࡫ᆦⱍ儳圧⍧埴弛燐䛥๋䆮੷㿈佤绵㝷㨙㗱噗珷୸䙟ᅽ㚟⽹圠䅀Ǆ᠛湱狡ੀ擤㻼ᅰ㌠妋≜ঞ㞗Ⱖ手ٜ੠縹剘䙴哨嗻㉗Ĥ矠䁥⑌以ৗ೥㳢䄵งᕧ摔兤俈佻䱉冼ଈ䧤㡓兾器潦ॡ帢స妸䑍幦焋ᣤ䧰冘䠠䳹峼䧴焇ᵤ瑞㇊෰彘౎ल俯᪦䥚䄠琷ㆥ狯ㄭৄ懤婘熍ॄ嶥之儷੟⡚嗶熇瞐縊㱙穯ਐ懚揯䧆瑁㇨ⷨ⨉匨塸≊৫㊗Ⱥ絍漑బ䵦სध㙅ᷛ剕সཤ丧⏫ਂင撤᏿纾䥈磆機Ớ༿㳆䡆亲䮸畅埸应䫿⩺ൖᙬ䥧སᅝ䤣એᝇُᇮ伸偄摋᪒ࡴ嚆߱ᄫ๴倚啓↹仰冄㙛Ầ໳ۆ癌慅䧸燇䭁ີ矐缚䵅ᇷඐ巧ⵊ繾࿔䯤孓帿಄Ⱈ煄 ϳ籧処栩⊮੦㌆搉䒬䉿㊁Ⴑ攭柖ᖋᄹᐪ䇔㉣欹焖悕ඒᢹ冯䟀匳枙ɨ剨᳙歉㉮皈狂晎勮噼᱋ᮁ㴨⹭㌰ḙ䜒ࡳ㍻欑囨੤扛Ꮜ⻯暂厛Ἑ䑱䪅㌅ዑ䉭䅴卐壥ⶪ乮捲旉括斨瓫዆ͫㅠ䪋昙揵樥勼᎚ޮ忋疾ឞϫ㾹峽᎙཮宨Ꮭᘩ⟯穫嶈崡埩ٲ⏣១Ῠ⶿牐Ṧ㣮ƍ඙᧾屬䆚㏀剙㖨๵㍖ᵱ㈬劋ੰ删昮憚ષᓑ罎璎੬徥Ბ㟈䍠圑ᓨ䅺㏴入榩䅺㲫ᱞ᢬憎㊸岵䋯Ⲓ片ၚ乏熆厇៥暯㫋≐媑㵯ᱫኰᇙ吐比䩜ᤑ㥈㪑ଯᄌ᠒粉爠੣櫫杚ᬓ⦺छ杖划穹Խᙠ⊊〶糤᚞㑊紺㋔҄‫೏ರៗ䰪涻㳧ᒉ㧪广挦ᑁ⪪㶳ὦѸ⿫啿Ⓛᙃ䖒㕼㋅垥⢂䑸劼✭㠳ॱ犢敊⚋瑼዁枝㪫板ˠ㙮㘽厽抲呸⣋睳㫪噒⸻䲸窷ѕ㼃䵻ዻ笘㩊⑴罷✟巓碿媧斉⊋侳᪣ᙄ㸲扴嬄⚽䙓ᙸʬ⑆⮊ㅵ潕ᒰ㖃ݸ壽禣㺋峽ۺ◁ⶣᖱ压坃⚺沿棌㩖㜽⽳䛛ᒝ㲪忤䪣哑㕋䢏沼撽⮻櫻䫅䠅㆜屲徝䔊㪓䅰擀垫✪为攓⓼⩪疁䛽曕㾒૴勮嚜⻪‣檺␕㜄⎏碢㜍⅊呾᫸䞳㺃ᓱᬊ㙍⩻䭸༴⠞ㆻ歽㌖吰⥺䓿曝㛙㶪䃶㫊┙⬋敿咤㟈㡺殷㚬㡖₪狵૶㜃㶺๺໱➇╋甉土嗽・㫾滹穃・檼㛳ѽ⽈敳㔪嘥╲䣳㛫䞩㺱ት峆哺◊壸甌❆あ⩹仈ᜳⲋ⓱້埅㶍凿᫺垞⺻栾㬴瑧䵚潹弛៥㎻䱷漍㘓㔊䡸ᜓ⮯㎝ɶ⻾㓯㑪燼䄇嘱㻛㙱付咭⪃秹绞斗⽊ఋ溼堗⃺ఄỸ㕣㒛㪲⼋۽㦓䅹⻚呩⇺䯴皵皃㹫声溮唙ᤓ嵹廼䨦ὅՅ䥳ᝥ敀ㆊ䧅ࢱ畎畠୔帠焎楮䭑Ꭷ區ㅗ㈔䕠․ᬵɍԉ䍁儳熈崤嵎⤹䩀Ṧ㶂ㅥ䤤䖄⚦夶哤孅ⳳ䰌億⫉㈓䡺ጄ倠ܻ䬪做垰ҽ瘍ⅳ懺⃨皰㚋ٻ໻㗶㉒ᄾ㌋疧啛㞉媨࿝⨧ά纷ᚣ㷪抱粡㞀甫Rᚠ㚄梦硱擹㙥➲亸囘佋㗚ॖ䧟咯夋濼䇿哴祆ձ܁病哺玻ګ㠀糚㥞㼙癏⫳䯳峛⛛Ⅻ滰अᜧ⎺庾ᔏ൤⤛ٿ燊㖂埇㓵ೄ瑹≇㟵঻᜴爦摵亪䴇⸛൘㧞矄矪㿺惫㐠炦⭟໰෷⣆᯾̝伏Ⰺ⥗⃪佪㫆ᥳ嚷瓀痫ᥱ挆亀擻媾槫乯➝γ榴㟻㎒͞⇁䵲ᯢ滳↯㗰氠➰给భⲍ湚⦣任嚇怿ᦷ朦⦆࠴ফ痌纻䧹姀ឌ絛ㅚ积ຼ攦䥓漟俴瞫᝹ײ畯⣳围Ȋⶥ㽇㗸⨆ⱟ⏦ⷹ⋚䳱㰇楽滄ྒ慷奘Ἅ䚢撚浚⪱ᖄ漋㝗ؚ噺㇊䣛㒴⸎㒇棞᨜㟚㧛俹勰މ㧽卵ສ⳧㦆烔䓺⵿ⴲ䳱媽作枊博᫰晄瑺罝䪾ⴷ㾶硟纸⸺牺⁞ᖨ垒⩶⽘⛗䳋㘦⹿ƿ侮╶凖喢渆⌧䰍嘐⼊硻坐丁ⲥ㑶ᖊ⇤Ɀ䊦⻶弔渞䤒壐懤梠ᐜǽ罁嘲歗䓐㺿඲抻滖㻏〛䟷⭳㻦ⴄざ䦱䶰瑚浻⿰槎ⴶ搻ᗗ旝⳶欪痛䧑⳷㕗䶶ᨉ⼮涷敟ᗽ渘愧嵝嶭氢玷桙嘒滔澖揰㷎佯ㅗ䁜㗧㓖礷㟉㘊೤玚ፗ㗇睬撺他⚩淚洬獰䧛仄⺖೰昆㝤瞆ⳙ䷖ⷾ渪ᇛ⧵⿾晗㿟෗ᐡ懗睒䶷垠漮埚旹⻋㕆㧷䷅⹀潒䒚抲淊␖☵緾ⴞ竖翛ⷼ಺㴮䂖↰Ὰ氮⍑φẻ叻瑝盿䐮桚ゝǝ眠Ⲗ獒瘃皋㔚梓ᶰ伞㶇慕䢠沖璪Қ໾ᴽ㵷ג縈氼⍇ᵕ⏹㬾累嗳ᚩⷆ缛⯒මಜ汖彐縜氯◯沖㧗溶灯䕾㦮䷶焗庙Ꭹ㘡撦ࣚ㗙ỏ⪧毲差滺畫盗Н瑁焛ڐ妳Ọ㟯㏚৫Ḛ牆䯛㏸哑綗㆑斲᲼燯䡾玫乱灷咓珓ửẮ恔秂巹涖⊷ᗒᵲⵊ㳳؇涕枷粜ׄ妊确㹲䮬帟㢎拿宱ⷯ㇖㦞䛶漬緖䆙淵ᾖ篺ឹ受๬泏⇙䔲Ɫ⤮繛⮹䟵糮晴毕喌痎㞓᮰弉珪䝕嶸府掮㫟巑ᶙ潶⟔窩幜淎䷻Ͼ礆扎䮛仨滙磗冐䯢嚞枫㮛ธ㜭絎ᏺ崉ᾅ活宿Ᏼ⵺爮⺰Ͳ嶃槫炜գ᜘攚叚㏄澚燎瓑娋᷿㌗䆚簎㻣玗㽚⎽渷₏䗻⟘渽社羞ᯓ汑檏孶޹㺖ⶮ猚緥⽍淫⮒㠕徑息└ᐒ㰭澎欕⠈ⲭ礏痚㯴㒺挏ₒ柅ᴦ縂瞝䗾渕⼶䀍吘亮狏揝Ⱂⳁ恇Ờឦ屹汾嚕㋆⺣総皙毋㸯幎奸⠒᳋犿஺瞺㼟┎暷珡޾繻囜搌緭磿憗ߓ䀃煿ؕ┅ⲳ搶攕缓㛅籮䟞瞴㶛砮㉶涢岃稯ᴓ叏ဉ璷㈙Ḙ繲汒䨟箵喁找ᨕ᠀渻淛嶐埾屍篫䘔᯷㴽秿ᦛ␄洋犎ᤘ给羆汏ᄗ௖缼狾⸖翃粊滾䦟߱ᵒ㑝匞ଘ㸆㒬仭塯斗ᔝᨖ疫喏㖝堖䗦䇸ঁ毙⺚㭧悇爐箺㮕簳匩姎悚ㅏ⿔幼硣搕ẝ儑燤罂摈瑧媾䶙䜀秄囐ٟ漳⸍㐨睬婍㗈ࡏ䶎⊙ᾎ綿繓䭅承Ǽ昒ぉᬨΒ犠⋶䕚ଏ垾ᨼ磪掿أ㴖㫻ą綐਷堦ᆘ吋疰ẫ墰ᛯἝ搨Ώ᤾嵟疟哾ᅛ㿎㿛≗᪭澠䬣ƕ濠澓ο烐⵶㲘䀃޷绖ҍ慤≽∨G͋籄ಐ≮ࢦⰎ岣Ỿ祓澷᭵〪相Ὗ梸㖌͐⊰䩮ᆴ擼ᣴ䟣๣牁棨⍶䤊☑౦ᢁ♥冰汒ᯨ䨞ʬ䁁ᨽ≱䥴㜹ኄ溲⩠梎䘫ႚ⫩歀娳㉎戄⃑䴄欸乮ᡥ摱ቘ涒ᢜ䏓⁍眠礙猛䁾ᘘ㶅◇常㪫梀䌌㢖⻩⃬㲿琋州搙ᘊ㾹媣㡐᥀䖔嬕㡂筲ˬટ厡玤㗃悃盳歸ᥠ縍帕寷徛㸛瞼傞⒚渴㗜∃筛ⴠ牣渮⡈ᅵϰྛ䆞俙᠌䎮䆕㦭榝㴍墑姭䄘⊶ฦ墮‛簳ほ亷ۋ樠瀢别桞妟ᶋ璃䁞ⴚ服䞫绿ٍ槽ᑼ桑偕焝㐠㘟态耛㾎ࡥᅣ碠᫡⤝烔㏰㎆㷠瑰ⶺ咤箌捎ᙯ㨭⪠掝碨緫䚞㶬琷崱簦ㄵ忚㹀磢ᒐ撜尭᱋炢≎஼岱⮹ࠎ⾸冗׃櫠燃氫ᓾ㞎⊧构⮮℥㤹澿໤稜ᗗᾜ戨㡁区᳖র⟾楤ᐽᾩ⺘䛫滀摥ఒ桕ࣸ▔য়彡各ₑ䅌檸ሀ燢暫硗梡ʫ獄㱡È々⑦ㅔ䓷每Н熪ᯧྲྀ終眔㞱扦夿璇ᆡ䝲भᡌ瘨࿽潪⍡ະ㰱奙搰叕滦䟪ḍ㾍䠪槶㽳⌽ヰㄮᑧ㼃咏游䚁潫㜜䚬㱀壅挝ઓ堁懪䬼埙㇁䞄游喝㖬牽ོ⏏㖃姑瀚簷悉燙礜း曽㶩㓡潫䊽瘴␱塺䜰庳㛒٢ὀ唃箭䉛㵧拴౤㌡擦瓊䲊໚䝲ᇟ⊕妪ᡟウ挀䡤㏑揤渎籠⇄䝺ᅸ绌і㡝ԍ㶉࿌∑䖦䌍炝盏䔲ቸ䠂帒ᅘႱː㌨ゑᢤ⢵㚨缔窡ẗ≣ᑖ䉚Ә˝團䍮秧ἁ࿒婱磎ᕷઃ殯ⱏĊᐕৼヱጧᔄ碁熇䞴ⴇᬲ⑫⫾䃀̍໌⮁欙漼璄䧎䐼挐刃尩⡣䣯䉛೔Ⲓ⿥㢿撈↢䘑ᠤ挢⎪旤ⓩ⋭㉨ⴶ糤悲篇䅪╆Შ檲欫≓㣝⏗༷䝩㳥環㲂䥥䕸ሄ䆔嚪ぼ䔁掠仂㼁㬙⊲㑻凭碲᐀埃朒˹磠䍘伦䡑d䌽㡴↎簑Ṉ撂扬俢⓪劇༘刎㥄唳ઁ㇫䟥ᧈ櫣媯⥝ᤋᎳ独㞁汦☏㊃ㅬ☲ኘ即⑪ᕒ碣Ⳉ䧌㩺㫧瀏≺冬⟒揫ଳ孩㉓撾⌌ᐄⷉŤܴѰ熶✥᎟ὲ动䕕佌参䡲⢶偪Ⴐ䪒ঊ❅ᩱᛜ婯╟歕半䢒⒖峆墿悛থ⑃憄唽⊨㡱棛縏ঔ⎉⼦⺷⪛憎Ⓧ澴尭䖩癝㸾ᐜ䶚㾩዇⼷࢈⤩ޝṄ摲罪䥍➏䕣癴㼶ৄಱ⯒䥑穅᝔硓乴䍍ᓔ粁䧿嶉㱇焰⪁फ़䝃᪄如摯浑ദ㋋嗜⃆㜤新扳㇗⟫ጄ翩㰮᥉⳺卟౶㰑⪇笱➺姽ᢋᱣፒႬ已Ҹχ஬㙹ӤႸᙶǀ故ᚸ娲䝨ၐཝ䊑௦㏹ਥ溸֡Ầ◰᚟❲㶐㭏ጼ㌌䮦㼹❆掴㙽੄摻晬溌ᓪ孏墪汾䠢㛱ಅⲾx熰ѡᥘ寓ቮൗ啟㘆൴⦱⾇ᘹ偿奂搧ኴ暲ዩ晇ӓ卻䲮ヹ獥玱௙䦾㤥ᩴ傓敯剚㝦⏡瞙厉噋⺽牡娄旞ᐄ史繩᝘唗叇䢬⫙灄嶻⺀樌擯澬屲⬫⹟泴ኛ䨮⨹䦄嬋剣ᅵ☣ለ䆒㭫ᥞᴔ㉕焚ㆉ揆河噺㤱敏ᡬ猳畮䝃彬獰㞌⟞渇⦻幽奮ԩᘨ叓掩坏潹⌻傎ㆦށ牥䡻ٙմᡂ㹣㱓咨僞沩Ո⑦થ㼢ↆ䘦ኟ䝰俥䩄⣩梅ൺൡ᭤ഺ⒉⥏拦ጔᴈ㽢䙔౅打౦఼囦দ癥㇔慷ႚഃு⹗ീತ㋆仞㡹Ḥ缁ٶ煛ւᯘ䰓珫㽝⌇፧䥒㳹珦喰乵熧␠卤䧳㣭歜甝㎷䮘㗩㛤Ặṫㅗ╔悢䷓༓潈ӄ猚㌢⩑ῇ縌ㅥ秀ᖧ⒨䳲㟪睎糽୲俱⃱⦅眲ž妎ᑕጼ䩒燨幆拊啰⦐⧱怷妿٭眎䖸姧๫偋擞瓼琀⨜㮎㿤↌䆔⇀ܕᒜ硫Ⳮ絕糼஛㈻޹焚ᜳ䩦䔽曚昬瞓䥍睕ግᏲ⩑㄁઴ᴈ䚏䘀ᕸ埔慫櫫壆磠௕䢘㍅᜵䁲㡭☆ᖻၤ䍪秵㕙匀掘䷆ぉᮤྐྵ⺚׵撿ᖢ沂⨩䓊粩䪬盱⎑ᦴᾷ準ঁ杘呜癪偋ᱚ勛䪍થ䯉䲅樌悉┧឴庼啪き᳓紕琓䯪⧅殇஻㙶斢┕᱄罭䟭篦⤉粣灴₌⨷ٰ塱旑ᜣἲ嚫傷糌ⳝਬࡑ⍉屚徼妜षᖼ層斫⣪୷糧䩢ⵧ䕙㊶祺䕭⤢咂姜噊ᆓⳌ宖匎ⵎ㘵ヤ癸暉ᕝᐭ᛬罪Ừ擑䪿㊰䲹㜙Ԛ㘻妐㥸⚧ᬬ䩊彍ⳅ唐⯮ㆥ⁶⫧羽㖌禚秓⟪厜忨䃘䳯଺⽙⩙ࡶẳ㥺啔撊弊届ᗩ櫌ጞ勁ࡕ⩅⩷唌湿ᦃᓬ朲忄ो糞㓠琌Ⲟ㿙ၶ๶֚敦◌劒瑊䅊佂⫚᳅⹥♵ᢴ㎿⦇兡垻斒䯋稔᝗磠⊃⽷屵浵淅窘⧝ᙤ墐瑫䛎糕㢶⮭䧱㶵ᒶ㥶䦓禹❖嵚友嶪૞⪺毺⼊㏅沆梺㪘㧦囖峌孂᷏ۛ挏粢໙⼵ᷚɷ嶜ᔯ⢡ᯊ劋⻫Ὗ勔橦䣭ⵥ䉙ƺ㕨ᨆ噄妊嬝㍎⻞㋵檙⹑⿵㦆㿃浠㔻ᗃᥜ儋䕋ᕉપ刽ⵝⴵ㛴ᕺ㚖疁呁垚冒࿏繖嫴ᮩ⭡⸕ᚇ畷楴╦呒博䪳ᷯ曔ⲯ日䮹㨹⡔฻疅离嗠娺䤓⻏ᇎ᫯⩲ᇒ㾅䱗坰敹痢埘岌䟣ⓨ壇㪼⭉䥃㗅⫹䕺፳攩嚩፦犊璌仛竾咰๱┡䳷徽䵳ᗙ嗮吹Ƌ矪ᛈ૛⯅䭍㆙૴ᖾ犒䶤㓳ᜊ愊嵯婋೤⬻⪳☭奶ჲ庄դ㞖壊徫ᇎ㵀䫍᫕⭣㐉溷彺㹪㖳呑幺区䋩㇕䬛ᨡⲓ㎭⠇࠶嶈ⶮ咟᫆䄺䊍滐䪴ୈ楉㡍㨅ᙶ୲啍䛏ᗚ硺幬痘䛞橚䱫⤞竴┼晸痔㑮坈熺㣔⁗竱䭌樇媉᭕狿ᵻᘌ㒒峔坊ୋᗅ嚪嫬⪫㷭绘ੰ᭡槩㟸帊渳墋䫛曶捛ⷩ㴕⻦㳶卿⸊咩咶䍺Ⅾ凔㚣᯦槡⭍㝔狻皐෌㝬壚砻殉⻔圈ᯖ棽㋍⒇⫱幫槞㓛淆僺ኈש嬒婎欋⭙株ᓲർ᷸団嗜屺㯨◅܄㮧Ⲗ␍㳛䝽䆍ۥ䧄ᗶ٢ⱖ摃䍜䍊∁囄報᢯ᄠ䕐惔䭢琩㤬瑑䑸⣜凁唲㡶᤯բ癐奲㣚㴨䣀䂅䠦॑䢁ष履ᆘ懒ᢎ䵂粫㌬⣆㛞᯦ⶽ⦍㭕壷₧ര㖑儮伻෵䇍峈猖滍⟭៖汲㭷唸㝕實䮊㢋州✌玣⬍㾍堵㱻䖚丝嗛岖寺⦉㳌䬈拀䨺㠍縘䵰孤ᑺ䔣咲䡛Îᗄ嬛⯄滫㾭╖ӿݤ秠䘟Ꮖ曒筋⏄ᛈ㪄気⹭沗䭫䞃⦍㓾崊凔ⵌ䟉笘橧⵫㽭࿴㋱ᮆᘬ癨Ⓢ壳㳫绅㊳㮸氧㽍க䎅㝸ᶰ㛻庖挺䘋桢梺孽毽⁍Ѷ᫴㵳䗎㓇孆䪻垌ો໰筗渰㟩䐶䧾⽥ധ啱墺䄛榌᧎⤄箂䠣ⵝ䞑獿ᾐ᷋㕎峞䷛㦬䏇漈㮖櫋㌝慔篶፵㴮ᔠ庮嶛旍Ὴ皮娤濧㥵༖啿ஃ疕㒔儈琚窌緐㼗窐ⲻ㟖㧥䳰岑嵶㘡峪姛穱ⷒ滕字煿㐣㮔䪁ì׮疺ጡ縧䐑䟔盏㪝⿗㗍棗俻惧儷眕嗾罺攍㷉绷橿楀渝濖ཉ羄榔ട奕‛䮈ᗛỂ寍楋⎣㘖௳ލ甲භ圔禒瀾ӡǩᯝ欰矽䯗㟹ჴ΍睕᏶汻矈槆ൈ筈䤗㝭デ⧶ᮍᴸ寳嵪夛㉮傞⓹孬⾻㍥䘭所㄀π痐㈡䄒⟏⿂懕狌᨞Ⅳ瞕љ睳ⷂඐ㽾殧焏₌Ẳ稩極⑁㰕灔㮖敡ท圾廊徏҆歯䯘ᠶ❣ഗ翵佺⍙眸㞾䮺墉撒Ǣ㭜᷺㤭ࠗ䧺椝䎇㘯ᜆ樦渾咏༈ݑ⨐扝礯晘乥ᵷగ嫁篪⤨傑⣱厂ᵱ㹃翴査䭼縚౏咅ဦ᤹ᢋᇰ⬞棿㡝បᇰझ妧຾梞檒ጹ₁廓穖Ἐ澣㷔灒❳⎥ཧ品篺⨽ғ冯䬁৻ㅃᾴ欌愂緌ກዔ憪宏ㆾٜῨ焍确ɜ⤘䵺擷唁祧₼咀亭䝻械狣伖湽ൿ搕㙂㬾啚ᎭᲚ㤓䚉⼆⊝ᆶ桙䔉崯ྻ倡䬦⼿抃㜎᫬ᴘ睃䮅㙓彠䎛瓞度楧䪹ῌ৔݂榫⑝᤬癔筷Ꮫ眗奮牆ʸ勅ჭ࠙䱬⥃業ᡚ䣼吉ొ㸮榦⬹⟄焍䙭᷋㧃≶祜ᄎ卞亘ᛑ啦䚾䲍䨌غᠩⲭ堮⯽㔑͈亰㻁䑧瀪獉峚⩻䥴筣杮繸ᤈഫ⢬㰡寧◉ʟ᧲⠐潴砃䭭汜买Ᏺ咃共嶆Ⴝ巑廋箣榤燃䓮㕕㓱損ළ塉綒຺曒⧹窫Ი癳屯敘ₐᘙ盖㺁哧油粚懚㉥఼瀳䜷Ő⾊挦俌㴹嬆傻ኃ䧈檰⠰稕⥙ࡒऍ卑䖼㉞呦㥂㔹䍢௸㎲ල⪰਱↗ḇ䭰忮孨瑍烋⌫摸⴯䉽↰娽រ䛒瘐墠зଏ棥⻱૵漱ⷤ冤癭ᅮ嵖ᥬᾃೢ乒ᯃ৞䜫Ụ淳㧬㵐崓䴹ᕶ㰉埧ᶻῃ㦧䰜滼牵曭ၜ┃ᐍ伾㞱䂇䚽皁᧖䨧᲌瑅哯潘侙稃䷭剥噆㠭亙燪ᙣ䵺㲃緭棚哦Ε䵑㙼䖚⤍劎䣒䜖㎌暃⊄㱻⦄ᘈ堚ぅ繊炿沐㚠⛮珜猥㭭Ք紗婣ᖪ㽪䬇Ꮏ岚㦹⚦ᾔ泓垭䙓⌊䭿矉㍱昦ⶪ榓⫂䙣᥈綫嬖㣐㳳Ꮨ礑㛉熶ᛨ㷗嫙޾梌祓⇯祔狣琎攔㉩䲶劽禕槇䜢㉐糓惎ᙴ䫺䯋䲗廙䅧㙺ᓚ䨘޶Ứ殫ೌ⽺㋵畾㗘㻩喷⒊ঈᦾ✨Ṱ汫⋌ⓕ綋䯿॰㞒ᱦ኿ᖊ㧒៊屯八孷ᓒ଒珵䷖啁告᪸䶈⭥䚻᷼旓搯ዝ挅畧ⱹ㿥粇噿皔痡܂帨撍㓭呕棴๲ⱄ㛕侶᭿䦆嘋⮫ⱼ敫緍᫓⳩珲ฦ㥩炆卹檁ᘚ✬帊扣ᙬᣕ㭨歯ⶭ㧆籗፼ך㗧᛾⺒给慯≔⌏⍮仩㷀灖孼֓樖߾ṟⱋ曏勞┕䗏ⶊ㎙䈛᝸熙懬㬚墫⼋捬繟⤗ঢ⸃㻵䭧ᵹ⚘丒⮪嬼瓋⽌ǐޅ⭉ຍ㖊䵆ᡪ冗㖦嘥孊翽㍍㟺⽻⭖ഉ㾅䎋䣸ᦟݔ㜘徐晓箏㇑ᜓ氃〃ち慖䢹䶄䷥㚦但懸䮯ᛝ㤊毴汵㐭羶ᑸ㎗ⷢ⛠ᡖ敻⎎䵟㜔⯑噈㢭䴒∻檂᧣曃ᤶ盓↏㫵䫱ᷞྗ居繷≿䮁Ớ犳湶愋儏囗ዤ㬪ⵧ㓅䲗᰽⎖巎栝ᶊ抳榌ᇙ眚㮁䴕㎕纖三ᭆฃ圽崺濣䀧巟嵺㮧朮㬞椆绸ⶄ曪㜭弖㿃姆㏲Ⳳ絡⾣㟕痶僼ᶔⷳ栋ᵎ睫欗瓙伓懹潒㚵憖⏾的畉癫嬆疫㈘び盼气㓷㲝嶗ø㞗㷜⟃弅ⷛ完㯐ᕷ㮇潇㠆䇧杹溑Ǥ圃帾紻ࠏ௹ଛ㷾྾㮡䯷㏾庚缥眪弞櫛琇緑㑔淙䱹怕䀮櫿ޘЙ晻嬡望䝮㯚㼌ᭇ⻯㷭愯煻玙Φ❰㿖揓㪴Ꮨ伋箛ྻ㤞紗低ᄁ⶿睒氞疻潍梔Ȋ绅仵㿝男竸ट緖༽弎玻簼㿛㿕孌ήᮕ䃷偘焒㶼㟇娴㭫ཱུ䯐猇氂⺰罕摧Ḃ㏝稂੄㍁㎽縸浨䋭ՠ⸫僢簷∗Ɖ峨ᚴ㚢淁ᦕ䊕凔涢ᕋ哒ど⡽ᣣ׍㫌㇢犁㤷烐冓偪ᔧ㥞䷧合ᚆ䶴ሸ㻺悳昿䍕儔ᯜⰸ秒簖≻㆏䎴㙀㿴敋盗傝㽰氐瞫㮞擗縻斈㛱櫞幾牫䔿檚囹嘊湌懐堻䷹涕巓࿄塮櫧਎悔䞜ߒ汽㒣䝮ณ宇熬㙤㬌炋䟔狑㓵珦ᾬ笃栋⧍⾇஗ᛎ᥉摛与䣚刂栊ả㔆廖䒹℗⏈࿸㫹泻䷯ɹ㛩䠍᳻㒓悮❝甒਋༦䀑㗻⦎⒒挋➿滜坃宯㿿⊊䶯乊㪹㇛ႏ㗓㕭➻㛧㏃劮⟿椆ϐ⾸巹縋⻌㏗⧧Ɨ滅㮽礖ཹ夅淼㙦㧙猷懗ᶳ䗣杦㕜祡笗燼ጌ᷏乔乹抷╭妑ᴍ᝵埲珽穏⧿瞔᧳ྵ㲒⎷ẽ㦘槹篨弳培寗㷿绲௛來工慧籼㟞溌埔沲罭䚯೼撒姰嚆㣹洓⚽晙嗽䬨ᷔ炓䱎搭徛厷掚㶄槻㣭禗㇠⤮᱌㟓禖⹝嬌Ⰱ穜㦲⩷䠽淩秫坵᱊磉欚站儏⏕⿌㻹瓞౽Ვ㜔ឋᶆ椹縖䛟㎖᯶濤㷪挛歿๑ᨉ᯵汚絋叏痸ᜍ⏝癝㣌榓␌榛痽឵屒璻协剛ጛ喯䛚㣑慭ᴄ掖᛼㝣Ể灋毶ѝ佦⎻⟳㨿㲣ॼ⹓䷰យ崲熊椎⁚ㄒ䰐ཱྀ㻝撙篎烷܅垇Ⳇ爻掦懟楜揇眐棍抛卿௑መផ垖磝䧦線䴀㯼湕౻◳ඍ槕圜΀消瀫畎㻟ᜅ嘕⼬㬝溛浾碚෣㞵ᙦ简槯晸缌禮濎㡝眇ỿ準㷽ᵹ䷏㕣唛糉弙毪倏㲁文媽ߚ縜ീ崒畻摢嫟濉บ潫㣃綗䄔滶㧹綀㼌㧻䭯㗞ଋ緱⽸穲個宯䪛搑ឥ忚稣吏撛ᔁ同ဝ㴵⣧ⅾ函㻼佯䔡畳り寙ᬇ㮴〙㦾梯䏾戶椌䞵沆纛嚏෭᧘向➨巁溇稿礝⨑㟾伩絛帿ⷙ娞惎澣㯍沯❜䡄渇ាᶩ筧庖暺崒禭Ủ㺃甗㈬㑝ᨋݣ帠牛矮換ᨉ⯄徐縥皗偼㖙Ѓ䞷汘㝩耏奯欒䟋參㳦碋佝䶜᧯価岕㳫峖槙ᄘ៖ῄ䠨䯧ʰ姹紉،甞㗮䍨䥛珘⌰乚⟁≦䒽᮲憛簭ج䌳䣨へ䲤׆௚ྐྵՇᄵ咬恚ఆᦁ㷎棣㡻䣟˗晖穁㖽淟㽞ⅾ瀎兽瀥凿攭Ԍ矇忑✑਼ᯜ㡻ਗאⱄ炂㌤⾞↍Ꮥᆬラ氏岼๣䨌䖖ᢠăX઄爔叉⡎䬳ᔐ絣䌭㩗᳒㔰䉢㚀哅朩ᭉ椓۬ɠ ⡍†ኢ⁜恄̠૰ʱ倣䝖〸ͽ䖮㥉㓃樱ᴮ焿⏬ᴌ⫢ܐ幨倁嬵璽紎ㅸ⊉㮶⼧嵽歛ᇜ䳑巰㸃㰬篥紾斚焉䞸ᾛ㸖縯塄备⠋䗄੓糯紁ⴘ㟝俲ࣙ缴㞿䊳用៨徂纾䥏瓟㌟樾⾩ĵ罪տ牱嘑䀦彔冋熇眾濛笀䠆伌糳懯㩅嬞昅御吵秷住份漛栛ອ竄纏ˌ侔導倃᮰爠!Ҷ僳獋៟䝎↷澲ヂ掇瑤ຝ䡯籈㾥爓焿䃞㸝జ⿸罓ޯ煟攟ᘔ⍚㾹组䎿縲伌ᘔ⏯澆禶租䐽羛怓ᆈ᳖礝沇淝复緇㺥㧕淟櫝甛⯡㠣簳ჯ漐缟ᘠᾺ劣窓犿溧౟㽞稜曂᠑䠅៥㾸㑙㸪粍ŋ瘒য়墠㫞㝠娘紦氂ㅠ枵伭ᙎ㵘㬙癑承夕㧞ࣼઘ燴漋㟮凄澐Ἂ㲫硵熗拧嘟ޞ௼㓈#煾瞪䨟噭ㄞ᚝ῡ䠖Ⴌ࿸|ᙰƓ絸٠ࢷ洠♿Ⱑԝ瀥․›俪砪¬纈ʗ窇惔௜ݰ㔀晁℣┡栲怵ੇ彍Ǿ緟祓焿瀟䏪‡䨝煣䰩㿣,㡄灤ᢜȻ氖℠፟屟⃞ㄣ刘␫䠍၍㾢´绨Ͱڋ烠ᛷᵽ፞彠㨥琨ᠸ痿㿞彔帾㢨箐牝泛喷ᦞ䁜堙Ⱁȃ⿾濝缨Ậ嶂墻灻手䡏㮞忍瀚湢瀰潧䂟彇Ġϧ稨໐ᬀ㳢ⴞ༣戧᠒䠰紮r㾟Ļ絵祈໿涿䵠䠠ണᠡ䠤䐽ᐿ⁶æ㤔粧礟獐᭰⋠絡‣ഥ፥䧇ぜ瑃䃵䇮ʹᅔీ˰ⁿ➡☝ሦ堕䠿ၐ႒䄀䇱䂦چܨᙐ㝠䓡梣Ϛ戮猄⯢⟅ㆄ滇綟㠭烟捐㫧㔾ᎌ吧ゐ㰏㽸羿㮉ẜ䵻礉犀ᔧᏟ⬡弜ṹ獖㝩⡆哕⃟縫ɿ牸य毐㨠㻡㡢洧อ砺㡀ၿ⃀䈈ˎӢᝰᕄᒀ皡箣ጧᙶ∱犵࢈罠繫ˌߚǐᬱᶀ䎡晢㕨尮࠶灌~჏ȍɮޔரᱨⵟ㽡ᔣ̤⤯࣋㡆䡴⃉䇙絤秤ࡏ总䟏ඎ㻜⯘姕့䁁涶⃂廊㷭ᩛ瑨ᴏ偏Ѫ῍洐ᄒ∴ぐ㾹㑆ℼ䍨ኂਰᏯ䁰梡ࠣ䊤ब琳၌⡹悲ℷ˩ދ瓄ᧀ⼀拁穣㚥䀕䰺し䁶惚䄢ζߒཤ᧨㻠䗰䝢礓ㄭኮ灀灧僃䅞ϝؘ༴ᯰ㉰楁唣㊤渨弪ు灲僝纙緋竜౗抽䡗ဎⳝ栘猗竇呟炕畏ۘɪ窒ㅔᨨ₻㡁∽Ⴄ䨮䈲厥䁸絉<ˍ恒ট䄈⥐叁噢墧礮㐵䱊⁞ნ慬傝ߏ牠 ₀䡡↢⌥㐩.ᡎ䢟㼨懼̆Ӧ௔ᗦ᧰䫡ᯣ罁㤭☰屝ᡪ烝䆋䉗Ӡ࿬ᑨ⣐抡ዢ㊧₳бⱁ⡵ェ㫣摵к౟澠ₐ砎侢⶧㸫㘹㿨⎢ᝪŸഏ篦炟檈⨟╾᠜ᦻ㩖娹恂硵⃋慕΃ٌྫྷᛨ㮿〬ᄣ̛圬稹屋偮炥Ż緅оපᒘ㋐威䟥㎦扇丶≃ࡲ焀Ȝ⎳Ҍ਄ህྰ毁嗢急梭昵籋㡡ミ⇥䈣ڶఢᝈ㠨䨁婣༦玕嘲硊ҙ筦἖㴔媷煀ṿ䲠玚ਣ䪙㇖倶叡䞽Ĉἆ䊉橲傼ᄌᾪᾞ湂䑤儩ᄶ䑘⒂炪ᇫ䍄䟞າᎸ⨠䌱淢㴦眪⤿屜䢊䢮ᅀ⋘䘸੢ኀ㠟ᢱł繥Ҩ㸱ԩ碆悬刄̼מ৤ᛘ㡈瞡㥃౧䊮ㄵᑒ灰フᄱ͔䝶ண⟏刨秮␜᪥┖檀ỷ⮺℁庆⋧嬺牥掰⌨幡׼Ԥ䤐綌⡂桺ጯ㼖㢘䔛猒ኴ㙂ḁ䓣祦㌪Թ籃傜䢿愱⌟݉ࠢᔴ塐畁ൂ憧伬┵ౙᑺ㄄ᠫ⌆䚰⋪ᦔ㘐䁱˂⭧梩ᔶ੐墆梶ᆵ⍢ݵംᗄ㝿Ô䶽折ᬫ䄄汎Ѵឌ庽⌻㠺犭涟䌧ᶆ嬜庘᎗峄ᩎ㟁₶绾況؁তᴄ㶏⬬࿭㱉粔ᑇ糹䅐❸㹇㴾穴䁳ˢ䟟ᬪ⚤橁漓䔁䟾࿅⑪㇩ᶑ稸柧時墁⛚ㆥ奚编᐀िᎡ嶇⃴簱ݰ熔ൔ⥈糡ὂ技⺮倅቎㾴㽹ᆋ⍪䓝ཊ‘ⶨ䦱ᕼ㏚᪬ㆀه㏐棁懄㵻֣ླ懸┨斱ঢ়桥気䌰ᵷⲑ弱儡㱧ޭ࿔湰㡴ᣑᏂዤ犮䨭ᙃᢞ愙ㅁ⊾䑉ࢴᗔ⩈昡ぃ惉纯嘽毿ၲᣛㅫ൲ߋଊኌ⨸曦㵣ュ✓漃ᯥ呰ᤄ㇉峦䙙ಜ樷䜶║㝂०縪熧扃汷壅创ȷ穝౶ᴔㅨ傑噃兤甫嘌硗呷⽢Ṑ⋾宇ଘᤇ䣸玾ಣ圙ᔑ切剈梉⼰↹掍䠋ഺ᷇咐穑⭣፤䏅㬿㑖㑹棒梵挎䝍ி捼ⅸ棁♃朧Ω簾Ɂ咞ཙ溱挱䕗爎ἤ⿘粑炂ᘛ竒༱㧳ϗㄈ㇒ഛѯમᦜ♘䩑଍໤峐᜻涽䂑㣉儾⌹ۏজẔと捡⬂妦ห笷⹀᲏烗冡䉞䛥࡚ᨤ⤈榑羱旦⌯⼵őᢄ处᣷⋷䐭㜖ᬢ㖈弑㋂ߥ᮪唾ⱆ咁棈幉㲏砻睞᣿怃♾ႃۦ澮ᬸṑ⟂㮍渶持䚁଎ᒰ㿯ᅡ娂翥ᗐᄳ᱔ɼ焐তጐ◅ມ᧜㜰䔩䉣㺦ή₲剗㒐惊⇧䍯ޝూᲔ▘璁剂ᗧ灩崴ⅅᢖ⣼ৄኀ☪ୱḘ⍤利ૂ⡇⸨ᨮ剀扽⣧㩚⍯䒗౏恠ヨ嘖捂ⷧ刮ℴ九枿⣀⇙Έؤ䳳洟䴸旁寙乤ⴣ䈽᱓牒磒爒Ꮼ╈䱺ዂ㘤共ᅣ橇瞫渳⅕ɾ䓏关͒➀仩ᮂ䀄៑Բ岃ࡨ䂹㵬䊀僢䥾䏶䝘䶚ᬂ㭤忲⁃瑄ぬケ毫Ⱶ浗䄢Ⓧ㢐䩀ᒞ嚫מ滃㤊ᆕȏ橒沐䓩煇糏䖉盥杜⥄篤絝匧ఫ㬽㱎剤ᐭ燴⋽Ҙउᨴㄤ佩喃䷧穭梲౎ᒁ䒹০ዒ⚸伒Ꮂ⊟ᙁ䚳ྦྷⱬ墺楞抛僧ॽቪ♥୉ἂ㹰稩磂ㄦ籮娆呖枼Ⓧ↑换⑇ก᮴㣻ខ殙兄ڭ䒵湏枸Ĺ煻ፄⓏ〡ᣈ䪐瀩☃㉆碭咿恋牫僓䧒授䜢䩶ჼ⭤仱箲桅㱯غ祆力攟䧗䉌⒰丙ᩄ⡴弩㚲琘撯䂹⅙ⲕԗ儰卜⛵മሾ帗ằ熲榒ࠪ᤼⁅੽礙䥙收➄ఱᚼ㻟⊎㘳ፇᬬ沿ླྀ䪛弱㈛ቝ䔀䷅ჰ⽄䍉䃂዇᥯圹兗力ᒦ⊛␔♊䳡႒ⓤ槱ᚲˆ牯犼ᕛ䢈唔⥒扽╒䷎ᵊ㖴柉㖂㩅桬咴問槞㽓熽拶▢ஊᏋ噯㾑峜ქ⤓ฆ㙎濖ᒵ䦣⍭⒛㚾ᾌ㔸盩❃Ⓞ極㤼ᙊ㻕⒨⤖剹ڦ亭ᾔ≴早羂᭤單洴䵃䩥Ⓡ䥵ዉ⓭అ᤺㏸惉想懇Ἡ粶ᕐઍࣞ椨ሧ⛪䮑ᙸ⏤惩桲伦慮タࡊ烙⽨⻳጗ᩣ㎹ᢼ㍀箑ͳ䱇ĩ如ᅌ档壜煅ⷄ⒄䢽Ṍ⤄䏉Ӣ呤瀁儰៤㨻唋䦣匯䘾ഽᔪ㨄尉ṳ淄楬皷╞碑撬⣭ጷ╦伵ዚ〬笉劲狅㝬䊵敝玨擟ਟ⍸♖ຮ፺㙘姞浲㱇䉪康Պቯゼ໐䴐㩂俒ᔚⱃΉ癜硊彔摄ߧ౼ଡ଼㇟䰺⅓౛晰䨤॑㡌婒⦩ノ恚Ꮚὺ㈈簾禩䡑Ն⤫ὢᑌ泥僐猹䋷䲉Ὕ㬜拉篢඙椷䓘䂉㞲䇇ჩ亵浕ٰ彵樑剝⛼䤮ឦⷘ橾硳榛ཪ䲹商㊗坳ᆷ匿䓊䪊ᤕ䜴涱ⱃ煄炬⒱ᩆ橻㒬⠽匃ס䪕ᰚ㴄喹瑓嵇ïʰⵆ塤ࢢᤱ拓⚟৭Ꮽ䙯⡑渲ϥ⣩禱䵉㊙㓁঵厨斟ൃᐜ㆏⡹紃沆箂ᜲ浖俛瓣䦆ሰ枹䦫ᐚ⮁ Ḃ勇੪傹䍓㩡ⴅⅇ押暆䠩ᄚ⡄罾ᰂᒆ૯䌄也⪁儅䨅㎑➆䭕ᰬ⅄綉➃⿄䀕㖸൝汧ⳳ䦑㌹➠౫ᨪ㇘嘹ᇒ榅䛫冸㵑໕㝥滿拯硁൫ᔦ⽨极纽¥棫庸捏ઃ瓚楶叼㡕䱴␢㧌翉㭲ょ⋬㪽歌椿瓘৥⋷╅䣽៲㯴䏩緃㢇岯㶽ᐪᚙ࣎姳劰撛ࢲᴊ⟔歡㣲΄敪ය䝞㲠擴椮㐗⑥㓲揌㈌廑峲ۦ廮嶽䝜৉墱熞㐕笝䣕敖㡌䌡⫝珧ଆ㬺ᙟ㙩䳣奿午䞖䫾᙮㞘䕙Ӳ皇䩬㲾͜㪖᳼㧉␑旮䳪᠒㪔煙Ꮢ㇄ฯᶸᭌੵ洄槻匉本䲓ព㧬䉡翓厇㔭䲻呍ઙ䣗Ỉ⊜⭹๔ሜ⌘乹ḽӆ⵮㺶⛥ቨT䤴勴健䧧ᔮ⼼䱙禓㢧ⳮ⮻㍈㩽擔㦼匝▃䫡ᴦ⪔廙౰ൄ㶬Ꮁ歈湯ⴘ奢䊵敘䣛ᛪ㢔婙ᓲ揅卯冊ⵀ人唝牨叨曛䬓Ἆ⟈磹勓㟄扬ִ᝞䁣䣶ᥛ㌷䕧䪷ᯪ㓬柩礓ᚇ䯯疹⽜溅洁奚ቓ摐䩓᤮㝜妹̒ᶅ௭䧂⽎๹㳄礫獉摻乿ᾒ⻜䛙ܓ慻Ꭸ玉᭝㚕㓖㥉ϻ暙䬩ზ㪬緙婓⿦笨庇睊媑ྊ奙扄⒧䥅ሮ⧔穩㷒嬆揩殳Ὑ㪟瓓㥇犷杳䩰␊⛼笙໓嬇暭亶㍗㺖惪梶㍅♃䧓ጂ㕼糉ᷲႄ㖪ジ杏⡫㲨⺎㎢▊䤏ᬞⴛギ庒⪘囪᪵㙛䧌ࢭ䥻㊡昂猿ᎈ㈢朙樓忄Ꮸ績❘繪峴祵⍷攬䭠妘㡢凹Ⱛ؄෫枱睖๪≟椤પ♨⥯ሦ㬬䋉㘒デ勩冿煝⢖ⳡ憯獭碕ഇᶾ␌䦉嘪噥䫨灺奂慣糼夰䌡朠⭁显㧔䆹位搅ъ侴僂暌ʠᤲ੡♏仏ᚾ⚼穙彲䘶⥪ѳ᝖٬紌׊૬栏䳰弶㱂䖙䢪࠷≍傽㝞庝Ჳԧ刽放䲟汿巬娉⧼漅૫炻獍䆁咺ģ琏林ປᴃ坘䤙៲ȵ౫塳ད↌崟ᅄ爵栞䩟ឱ⩢纥ᣂ悆㇯䡼≐ㅪ⋱֊ઐᜒ৸ᘱ㲂䭉㴪⦆咨徻ᣘ憍泏祌ዒ栛䳐刁⽔繹㧓ׇ澮எ罐煠䒿娝琛ה⿥ᗲ䑼渱ᶲ倃緒挹寷౮澐㸡Ḅⅉ䩆ቆ㋁͑䐡氦⓭ຢ䟹僌䳕ഒ㍑穴䍩ᳬ╬幞斡泤㗴榶⟦⊮䲪㸤ⶂÅတ墨⿂熹䨓䤷⇪ⱻ×沁̄秤௄ᔿମ႟侼䴥⡜琴曩Ҹ惕ઝ⋈榭઼ᘗ䠫ᔑⷢ筥+ᴵN瑵ᅗ八攞䔸ஜ䜋䳄凑㷴浅⦫᜴滭紲⭐䚑拟祏ଯⰆ䷐剩⣏⟹媬桤ṏ牻罒噠㴄䇕原䞘⸧᫗僘纹ࣜĶъ䩵Óƈ⌜䦀̚杲ⷰ壉㮂狅竃⪶唨䶾ツ熗ʮ䗷揹ᓟ䴄圞㣌悅弒吷㿭愈ᝍ冈䒢⦶䮊枍䨈帶⊜亙悪䌷楮ᮺ❌癤⋭䕞䭍撒⭍澦㓢竅㰓ʵ㕊׃ハ榟⌎㤱ዝ斀癔兺ⶌ涅嚵䕉{㓐ʘʪ䇹䭂據⦴匡㷲梡砫ጶ絉຾坏ㆂ⌇┫௩ᗫ乸庱⢼嫥৫ଇ柨䱵壌妍㳂䖷牪ᐼⰉ梉⩋㍙䥝ⴅ乏㎻᭜妅ഈ攭ହᕔⰄ凹㗂情ᓫ⼷߭⊊Ὃᥲ⋯榫੷ᛠ⡧Ꮑ➒榅㐓樄晌枷ᣓ摲狘祫૲ᒪ䭰妱⻺㱙⧫㮵䃍䑻壒֞抠旚⊹ើ⾘ᔖ㡲碅ثᆴ畮禰糎墈碿㨃搏❜⼌庹⾢磎䛲搈⏯ε住⥨犸ᗰ੉ᚎ⻬᪥㐪別ᣈ⠷੏ㅱ彗ᦟ猏䥊ਰ咄⣼剑ㅜ缵᮲璶䡍⁽䋊ཌ㌊旡䬟柞⻴冑㜒糹昪㴄Ī᩿ೞ䚙坔⻩䰈喔⬜妹㗔焅ƫ扷ᝎ౰Ⳕㅼ糏╀⬴啊ⶼ冮⬪䌅๋癵䥍䅲峞դ㓤ᗒ⮼埩⹌僉⏪䴅緪㢄糎椺⣎熙⊧夷䩨數⭃ჹ⽪嗥嵳ἅᯮᥳ㽔斔漦纆䭮ᘧ䭬喅㵓ߥ຅瞓㹇኶拊ոӎᗎ䮅ᜑ⻰姲ⓒ瑵㷫ㄶ摍溸࣑㥣䫠喲⪗旎⹏ᘵ㓜槹㛊坄ロᾸ዗്Ჱᔤ嵋ᖴ⨬傪゜䨉檪坺᫐庵潁㊋㊷煇䯒察ෂ圙㋪棅歋抴罏異૛䕠૶唪⮲斕⹠圱╪澵ㅋ坷ᫍ⑵ዄᕬ䫜ցఎ哃䬕ᆥℒ紅Ӌ䞶≫᡺嫎䖓崄⥹⯻ԍ⣒ᤁ㳸箅嗓⾴䍏羾䫆噥⬏嚌㐛ᖲ俔勂万⢵琫⎵▭亾壟畵᳠㕯⪚垰⨼尙㷌庅硒欤䛋澶ᫀ繤欙╠㈡哷䨦圵⅂桕᱋埆㋩噶䛛▝㊽▭䬜坖ⷘ傕☸笥ᚪʶ䗍ᵴ╚榟˫喞⯅ᚳ⮔坅ト䕕᧊哵ӎ㵰嫄ʝ᪯䥁க朥⡽ộ㠊歵事卶၈᭷᫓璑嫝榩⨪埽䬀庭⬒吙䳋⑵潈ᥲ泏ᖗ崇Ԫ歭ᘣ୪帍㳊姵䫊㣶㦳⸀߫䚖ᢿ๿䱙氃ࢉҩ⡬䃚兒ࢷ䅌媢慪㢔䲸╊ᤄ撔Ꮇ⢠Ú犹愵⪅兏⦱䓋ᎩἾㅸ䰕樉䰼匌⻪曕䠳嫷䋊昵ⓘէ⪧嘈⮊ᛗࢇ᭍㪢縵঳↵࣌炱杒ⵧ変㕑䭦╃⥒偎㳪䧵求漵櫩奲歔浸㒳䦄殘圗⾊唵ₚ泵ᱝ䏵巏ͱ勒൷㌈㗯珯◴⿜巩⵲狹ᄊ㙦ᗌ橼囘ẏ㊿׬⨽䅕䱄廍⸊怅䝋禷䛉᮹瓏嶑笎㕑ધ呰⩺劅⏺森痋琴㳯役潋䦚䌞ा㶺ᗟ⬮厌㶄墅୲ᴸ揎繻㋇㶔甃妀ᬫᑠ橞嗭㊺何堻歚⡏㭼䫓浽㋾㛚⬝堉Ⱈᄁ⣪炕撊⸴⫯ݵ⭃඀ʵ㗿檍ᗧ⧥䘮…夭⯋䁖ۍþ曄湰ૺถ横ᗋ伒忭⧲䛕ኋᷴⷊ絵㛔㕭媽㔮ፂ嗰濶僣ヺ昵活䦛悍ཻ㽓╩⫩痂ᮛ䑦⭡員➦拹㷊壇Ὁ⍾给捰勷൸峟垽」慉㈬粭ڊትᒊ摺㭕⍴欄㨔᪀㘻⧆姎⩆姕䚊цಉ墺曄掗㫓ෙఛ坠汈埭⹢檵禙㡷㖪ᆼᇜ楸䔝乼ᎇ咕侾入⫆潅䎪⯷瞓失慗䆊嫆ᗀ੸堃⽓❃㝦卵㇪㱶䲊ʾ㇝⎂㒴䵮櫲㞒䣩寝㽜犥懋剷ⷋ攻拕斄ګമ櫌㕛⧑平㗺爅◓⫇䟏⪻㻗浧䛈攡檅嚼氇ᙜ⤊忹ୋ毶㽉ჵ廂ຑ᫑䵺橺噬棙៍⾆峭䟑䉶ཊ፰僀㕭櫁嗬毶㜸泹堓⾪瓭Ⓕᙕƌ㾯᫔ஂ櫛㥩⩶哙伉床㔔曵䁽孴ゎ瞱罎ᥡ⫮䴹抏圫䮙嶭㻌湕〫ሄ璊ýৄΒ䔘ⶳⰛ╂氥十∪涭䥫⍔ↈ絷ˇ᎒曬ธਡ㒈湲匍⁺媵䘋⛸檏惾慏୦欞㚇歜㑯ㆀ埣ⷒ猕䞪硔姪似ৈ䍨獘Ầ呅曺䬙塋㲆淵発ዖ暉狷᳞ᕳᚫ⸏⫍㕢梏⋑㱨孕㢺✄㦊⎵⽎歧棣䷝⪞䛪棫ᚓⅶ绍ᄻᇴ㋈䭻ۋ亁占疨櫫␨洮岕ⴺ笭⾌㶵䊉罰ᧅ摰暺ڀ将ᙺ標幙㶶巕⹻዗墭狴㧏啠嚷ⵅ宥㗌漚凓⍢爵沫旗綉ၰヌ䆗䔃熢檛敿⧥吶ⷜ嗭䘺摷應射໛⭣䛢嘉措围棻Ꮱ⑌䚅ொ⍗ᦌ擳্䭡⛾槖嫛㝬⢕埫㉆嶍Իთ努㛴㇏፼ᜍ消㌱㚖橲巻☊䳍䪺懕烈䛺䫊᭹⪸涼ᯎ㞮湅勾䟦悢ᓻ㡕厈罺秅䚖㛩ൕⰃ嚑亇Ⱟ䮏ᜬ㾫繚⡰坼Ӕ⍉澊䈦Ⴧࠇ⪤廢䣚圪㡫◷惕䍣䟥ঋᢺ疤組⦓ࢎ啡ܲ敞籫秔囔᛽˘实䛲混娲曾檨倻ㄨ侩㞋睗⪈橸ৌⵧۦ䶑媻ᑆ毙倧㍋ໍ፪ₕԌ罼⇖䭧曆ᶭ⩸癈丙廧ㄚ扭㯻ṵ㢍඿淔䮀盧㥰櫊ᓀ槈嗕√淭؊⿕Ὀ瓻嗎❢眗ֿ孑坧⩳娾㠚䗀耊ີॏ狾巔⮅܅෴ᩛ㖑毽哳㵔窵憊乖ᴊӽශ卬竑ᵲ橄睹栽匝⿦悭仪䫵䄊硱ᇍ⵺眇ⵇ媥㝺澃卣㭮䡽篻㪴᥌兺緐➔⺬渍⎃㘉殦堛℺囍緊㇘⦏仸嗔啥匑ਂᩀ癜焓帾㗚擙爺樴̎竸ⳁᎇᚽᵑ⯚坶渭屩⿮䔭喻僗ᮍ䋺淉Ī૮ḙ௘瑞溵刻㨖䩽烺㖕㬉㣻௅癭狦帑媯ᮘ檽忕⟓㶽枺毷⦏Ǿ秕㮖竅䷫㫛啰榒寛㳎䬙秛㓵寍෵彅㞛嚶㗘૏㔝浱ᷗ㪒揵欻䃶ᶋ壹䗅䎖ᜃᵴ婧㑕樝怍⯦䳕䰋⦕洍䧴篝᭢伃ⶎ絀皯傖૥㙦䟽揺Ⳗᒊ滽߀剿滽ᶓ㨯㓶檕師㻖欽䛻⮔⾌䏱察橜ᴀ嵛㭢瞿䱧墛⸦䩝繚捇亍㞼䇍䥩ଌ㷼ᩕ㘹⳥ᠧ♮䰅»冗Ԍ曰拏卧絓ⷱ牛埉殃哯㷄䭝姛哶ȏ⓷⟃㮋ᜌ万宒㐫欰冏㘾娵吋⣗᷏⋱⧐缻⛗۬䮚硋榗ᖗ㱮䷽㲚劔㢵㽻睁枉滏㗮㫤㚤殛培⩦澌㫊㔖㺊珰⯕殌⛖洳⭍矣澹厏ㆆ川罚愔檰竲義ֆ漌䔥笧呃歉僗㷏㓝䤚⋉ދ⵺擄ᾒ弌嘄⪿呥櫂厣♞煝ⵋ┕៑᫻䯖佲滑帛檍㟛栲复㠶凕ᾛ⽷猏叺㷉䶘Ẹ⶷嬥眚˰坿㏾䒤㑺⃴་篳㏖⽻皢ᕹ挨㠂浵廽䶗⾝䰻懤ࠊǴΈᥦἆ᧹㰚研濅奘↮炖ᕚ片㺉珴⯜潮盙綽Ⰻ男澇哿⤖唝傚ᚆⷎ㯺壟ᎈƻ浥ᫀ㝄浉墁⎾牝ሊ㌔Ћ䯻⃙⭹亢ⶊ媎㜃湫峕Ⲷ䏽⊚瀖㌉㷹翙ᾕ哜嵹竷瘵檒媠沂缝ؚ弔ᚌ柴ⷛ侉廾㶻競瞏涗嘠紡滭䫺㬴☉恜濄㶞ἃ嵂歠皹汷媣Ⲗ九喛৖嬍磸⟋⽾圗涕᜕᭳橯圇╞吽๓⥚愉熶৯䙤Ἳ⣐楰眡びᥲᾪ㠶砑絲௉匼⻀䞉ᢤᘾݕ䈈敃嫎䊮曚㟀᥃㱤碡࢙嶌␾吡ަ⫉Չ淧䤯㪚渍䖻儀䱭⬮渭ၹ咭⥩⎐Ǆൢ᱐㾡唙的屐祭㴿ᄝ楯ࡇᦄ橴᭠±ေෂ⚜ᝠ⟉呗᜿⡀ろ烦܂盆拞䦠㥰೸౺⤮翵姅⫽ؼᙬ䌡炒ໞ⏨ヰ烁䇘ኧ紬᭩ѥ簾∻栰Òሎ䋇潨₽㫡犕傝⧷磯㪧࢓愆㬃廀䩐癴䕘㢯噦ུ͡ḯⅎ硟䏝傿䈛䐚䃮ಱ櫎媩㵽♮炧幀㔥ᦡᠺᄎ䳸䌯ٝ,浂່ॄ੨洝ࠢᾧ䘫䠵ၜ㫝䏾ᱡ硁欧撧〓㯣㎦中戒屐䋼࣫ֆၾۅ槳ྤ嘩⒱斕斕⢵栣ҩأ⚑ၠ悚惑ᛨ投ӽ㐱䟀晁䍈倦㉒ᙈ㴦㫈㓠ᢺ烿䒋̠橾䣣崬挮儔㞈ⰺ$怺愲ᅯ杣䒨暰ㅨ岠慓ㅣ斣㣠⣿㺁⏹䕥ഋ䜴㓣㻏મ䛝猲⤧䩘咉⑒凖哊䝲ϊᢠৈ狮⦆䡧䧂ቢ䀬䤣栮罕࡙ᅱྑ䡘ㆨ椁綣礰咭焾杹⒖焜䑎繴捅槃瘐㌀焠ⲃ摫弭䤈ᐋ碋㈻桺ᶘ䩝˦ᡨ㎊⒢▾妼䂋暐⻏礭ᑖ砲墆䶸ዅ䆀ວð㘨ജ⠦Ȇว◇ヷ ⍐䚝෢ᯀ૴ᴶঠ櫱യ㹋䇻磓ࣺ㬗⡉䟮༳೘㱎噑䬪!粑䛀嫢⶘㒸榑檃倡ಭ⭀䐥⠮䀬䕽搛䚝‰听㺨拄㤃掦㛀㜾హ假%戔ᷢ璷ဇ⾱䔐沱䦕㼧⿡㸾᪥㰨怼烨倵༅܆łᎬ窃傠箮㌼䣆稢ၗ䑆揘Ⴘ$䀬㒽ⴑ䆨坡⹃䬤幜⠧⌺ຯ揕ԙ䟨䇣嵬⸑抃ᴋ㏁㼸ᬣ粏磼 ጷ惙筆┢ぐ䈩柾⡆ጠ悽䣧ʁ\"ਃ掠綰信潜㚤瓤س笧㹱碆㡚⊚ᤑₜ像䘳෎᧮啀ᐑ晘ᒼ〠氥┣਽ӽরጴ⠕̞“ㆠဩ䚳䊠౮䑲ㅘ撚Ԍ়ࢼ✸Ɂᦣ嚨澩樳榝ڡҸԉኛӸ䧐☒✐侘䆰Ն㩩欃碼悷㲼єᅫ㤆砨Ơ䊠Ɯᕀސ䒠ᓃ唤῵劇┕ঢ়Ꮤ⟼䊉ᮛ棠ဨ⍃ๆጡⲽ䣦㊛䔂㪿䗜㍊ Გㅘ禨⁳᧦ྭ䯌Ւ慻擯䧼ᷯࠎ稱槈⫠⥬礳敇⩬᲼儿⊅扈⨐厱⟂以ᾪジ፩宀浆呬梺Ş᪐攊❶ㅹ❀事嗪イ惉欳歆嘮治๞⪉攑զ参⠑༫做㋢䀠᥉樅揗㲜໩ᬤ应桉䩮㵆抢ኻ䀤沖⠠瀠Ċ篱ᶠ㊾坷⒕䈣ᇚ痹䝒⁤ᶱ䨂ᵄ٨嘰糦煈ᔊ.甓倻䆦䃐̿ٲ㹲ᅉ䉨滧䝢⾦救ⴺI爨庩߾㠬㙱戦仱䯤ۧ≃洡‷砻䀿恒ↂ籃筳ᢰດ扠⣀㾠䄖枎⼬Ư灃ⱓ⣵ㆉ䰺°˘২⢀໡∃㦺ὠ២䁐彖㍧篅ʈˌᡐ烑䉂⊆▯券䵢咎ୃ㇪㌲Ğ˓ᯆが熹獓嚆䒢㞢絜甲☦懯粩ƅǴ֨པଠ氖⺆㳭禿単ᚊ桐姱㌷㇥丹撶㵌械☵禇稤ⴥ᭖ⰼ泾灻嫶枍俻ᡟɘ曡澮䪰〠搤両娴ᣨ[卭ᄠ壵ᰐ㞔斥 ὼ玷⚄杽‒と罙緳䖱཯㹤楒窘※榸¿❣䶻ߤÔ疄㵃旇欬书͙࢓峤ᧈ㎔㩝Ʒᾦ㣜ह瘠㏠獮㬿⍕璖ࣨ℘⍣ґ伥؍侬楹导ᖇ冘矕ፗ㼼䳳㇯恚暉個ᢆ㥀Ὑ䭓㚆໯瀒㭓圷䴞傞㌱粥䵥ᴖ㝪᯹䈸徆㋯㸉核ປ⤆戅獾敷䳪球滌绱曓ઇ䶬疻歛㈵洃ᧃ珦枣䶻Ύƌ眍㱠咠映琣孒糣捃妻糼晏䳛ᠶ㮜摹罞⾇儳᾿筘䟝純צ獽儀Ⲩ灡㒢攥弈៬孮伻奐争ᳪ⡪吒ძ䲇ᦧ戩㛉簶㌆杮஻懺檛ᴙ㦪ူ¾䵗ᴰ˼絇㮓ⲽ祮ᯌ壥㊆ყ倫厬宱癪᨞ビ噂▃፜暳捀瘪㴯砻䪶⤡烈ɞ䉞䓪๠湣К⿚瀻燺濟ኩ滨浪审䓿瀁枟⢶搕䠛ྷ媉仱毄檜仌嵹媸຺添᪈枯ㄎ䀆婌•噔毮ା䘌怦ᝫĸ忎ኂ泥憼ଶ滯扄䁖₂奪ụϵ㮴ฤ毋庑㑮條䓛或⠺拶◝垃滚͊ڧ曝歐㎻⠞䏐̇⩏ᰏ⣖䢆㧃㮍஑㲏珤幩ฺȔ໭厣⥏≀擕ㆇ䄇❻େᰌⰽ咑㢀熖瘝ᕺ湏♼姱ₕ印嬇綺簜㐸᳟傋㴎䣅㻛䅌⠈㦹榏↿䭣ᓝគⵆ怹㢲碅媭形捏䱸‹ᦟ㍮☌Ǌ峯琰ᣟ兝㹞佽座湔㐹⯳无榓磽Є宊⻏⥇堲罾乽瀚ᶭụ䝔ಜ礂㨄玌ᛳ佣瘳Ꭴ楑䗳㴆Ɍ媿ቖ檀戡㧭掴ფ⾜䔪҄浬档䱪੏ㅋ沨冓䤓倵క⪂޼庴㧂璢㗫祼嬩湺೜䦁⒓昔䯏ឆླྀ弭溝㚅巽妭執格揽緘૯㺩淣抔ಋ渑㔪毆焍ယ䅍᩹ӑূ⣮㕴䌷៦ഔ庩㏂敂㽋䌶⍍ṻ宪㆜㌈嗌䰂嘠禤塰㝒槁嬭൲␮瀋Ⳟ䇓择ᛊ䭗匔༌嶯唂篎絭䔛ખ⚐叼糢栻◖⭯ə⽄㌅㙆޵䋲崷咃瑸૝㖑⿐喤ᠳᛥ⵬姑㽀滥瓋瀅㽌⺍⡕濑⫳⻟⯛⭫⽩潵㭠稵䤝塶壵⍽᳛㝑᫪྄毨ㅳ⸶坭㮖ፕ嗋䞶㧎浻ⓗ䶁櫪ຌ䰎ឫⶣ⮕㿡䃨斋ᢊ敍柊◹妊奡Ứ⭭坕ⵛ䢀㏊緕䉋ଧ㳃ᅹ⅜憝ଅ爖୸囓囮᭎偼簫ᗀ䞧䵯ࢹ嵐⒇唣疱உ䙢⃨帄న篤Ạ忶䕯瘽ố㲕᳻痼⎹柘ⷜᾝ㸥宠␋≆㉬䮾௃檶ۧ疺⎄㯟⼞嶱倚檠㑣⑆╮氼⇱䖙ܘ෎୘嚓圱墲㳄粐㰠࣡㹯ி匰⒊䛭෴ᰁ⇀͞ӑංᛤ㶨ሡใ伢❞Ħ⁚x惾硰ě懈᫤㯈欠垠怡䭨井㰦偘㣆♆ɣᶱ䵈ᵭ䪻䷆➮碻๚•竫䐻ô㘲亐廥㜄熭憻晖ⱋ⓾⒣ᚠ䬓痤ᮅ毌滩席˦拤ᖨᬰ〡污ඣ掙䐳䒞᯳Ⴄ瀆ۅ㙆曨㹈㟡ạ务姜ാ⛺硅ᮕ殲I巉૆繤㪻楡᪎þ浚⪊刦ᗇᯖ㙬潾威㗃ᝍ䮻ᘴ‰纥ቐ䎁䜐嵒宼⟉ບ̫㕆牍玻孠ㆎᓼҫ窆⋻栶ý曜⇉壳㘂͍挫嵗㮘ō窥ㄶ囤ㆻ氐Ⲋ湱幥ڠᚭ吋䫖ᒮ᣻䷖渼䓤丐寥㙺注ѫ㜮ᑭ歰敗㶏摥䪤㮔㉒搩䃽㜚淅堻㞦璑噻ყ⎏棠栆渲㜁ⶣ࡯㠆湱壴ਸᨐᶻ◗䓌Ꮎ緛箌䫦淦孒㜄洍嶫㻶皱杻ௗ幂勻䏘ᮇ✝涱宴ᓽJḧ㎘猠ḃⴆ䦯凹緑ኗ㱞Ḁ㮔㙾ౙ徢摮栽䬻傖㛁㛸⽩ލ圐ⶣ宠朁浽屧㮖湙䪕咖羺⧸揔␼ɖᶢ实ޙ氳妁−૱犀૖繭⫻᝾ឌᔍ⸕嬭㞉浕墧㯖楥惴帡ਧ┤ᨪ┫硓摯⏾䝑䲤䄁ར熱滻受塁嚤⼪枞≆Р⢐ᇃ≽徱ψ൰◛ᮖ◡巽ᷙ簱滠ᇽ⁷ʽ涽嶁㪖綴⦀擃➌Ⴄ漭ᐫ儝嶣椎砀/㈖扐㝻⒗碏掹ǚᮎ⼄嶷࠺䅌ă岣㒸歝䈠ᘴ䔎囻緝យ㜐嵲篯㟉测店㋎積䍛䵡欍䛤毑渻⼎帘䣰䛇䴖ᦾ㱒ᓽ嶕嗆Ȍ仸ߒⰨỪ㶮㭈圌ອ廏㨖罍縃憗䥁䯹ド瀫⻮嶶ࡲ砈湷孎嫞緝笛㵖疌槿埞ޑ建帆⯍着ȏ崏㴈ኙ懛瘵䜎塠࿙䧡༉涠ò墡ㄢ䤦䨢〮偂₉⃉Ĳͻ᧰ܾ章⌐བྷ焠ᔹ冣瞕ỽ涢ᬹ睈⬏幀Ǿ掝甃̖㧶ၞₚ‥䊦6⏄皤ⵆ᧠狦瑭桻䥖㛃凹樦琸ਫ਼㷦⍒棯˴䔿㬶甍医捖Ȏ㞣䀪ㄲ䠾㸗㭯懅ɠ㻚ખ浰ᕀ瀁漏②䄩Ƞỷⶾ嬡百⍙ѯ㣜ຣ吠楠⾣巽㤭ᎍ栯巹౒偰͑嵛㌞抝䶳⇖⤏繌僈℈ノ㸜箄㛡ᘰ㦁⢬眣拻ଖĎဥ墔ℚ嵩А射๕祰㮫㦳嚣庳瞖䈡甧䰎瞜漋Жަ䅘ᲈ㾱ೡ祝瞨Ḯ簿朢ゑ吪,⎽㨺䇱潄㤰玀ᵃ䩧礰娼瑘ߚ儘Ш䏿ं࿜∨㭵߆扣篛估爽ഠ⢔儘໡⏵悉⇴Ί寰痆枩媛⺗䘽罖㢖㄂䠥䏓ᯢ疼᳐偯洺༣克㼦挼屙籟⮔䇴⏼箾ལͰ㯎封纣瞨Ⴏ幃㉙⢜椂瑉渁¦䂍ϭ峄˨恝璻ૢ䰼⳹ゝ焭䇧ώࠁ癀̐㬯〾瑣徨Ė寠㖥᷒劕ᐻ␞尚ุ⽃宠焖犥㓧纮尼៺♝ᤅ䋒ᑪ㢻盩泫徢挩涍抳䖱信䂧㤩Ġሆ䤀{Ǘt㋣ט㘠畠㠢㾢抔ङ䑁B․乓Ĳ㢜੩楔㥇ᱯအ〤堦尺䨈ぢ⟬Ⅻϲ㤞㒞洍瑫䔆㬍䊺ᘬ复䩅㇤玲簭΢㶧䀔ϤӠਡ焏竼⪝ޕ䱤⁮ㄋ䈆澜䕠ࠤ殣珀ᗡ䞤൙Ůᰩ㱑ၬîრȶ̠̀ɽ䋛㇁扊ᴦ㘥琬䀦㼤ၒİ⊍Ӿར嗳尠ᤡᯢ㼣眡㘢!偒Z䅌¡ȸ⢆竳憻ヮᆿ䐣楞ᰯ㠤࠳ᢞᅖె㭀ੈᥓ竐朱尠㐓欬戻䀤ࠥ焗໳᰺䚂হ潓系粑Ꭲᲅᬣ欥塀塵ࣘ倃Ϛ㸼Čᾳ䦀䅮㈡╚䤯侟木䂗⠻ڊಚ㾬炊˰⣀㳮㎣ഢڒഒᨂ㎫⃙乬愲¼瓙拰ɛ敠⡀‣ཛऩ਋㎳儀ŕ䁖㴢઴猽䷇禗竢㌤㪖刡㧶㎺च侜₸Ӂ㈠ῳ剸夰໠⭙⚕偁儬ࡧ朹倍乯帣ゞ璍則⯶碣怠䊓仄׫հ惤`巢㿠玽☫尷㫖梽倠抓唐ሓᏜ✼仙὆䇃ラ挫癇㈠咿⪤犛┛䧼~➄便䄱㳄籀ᵰ㭇剏㡼祘檯紣姤厹â仠ʪ㥸砐慳勇毖⪿⥿⪐̉䌖⸝᭨⿐忸捪෥毣堷㠠ၽ䅌䦙✥䋒䨖ဿເǡ㢸缘漽漐฀嚡塜榕ጐ绯ᏫQ∂Њʈ൐❳䘐䬡䤣矿ᕩ紋2䠿⣈⿰弲ǂ煩秓繇㉎Ղᱦအ唬䌇ぴ❭ᱞˠ絥猫焷捎㒽糘冟䌟仢㾒ᝁ】␙㢪磩珫獇岆䱿䣞⚥⌃ᗴ⯚៌伸峚ؒ砒֫楇䝰瘌՜漤ᔆ◯ఏݹ䠘巓婼ૉ炐ࢷ̯¿叺Ɩ䞏◦䰄᝼⸺忩㱲纆絫䆷❀偿炿$爾䙙㷍箮ི䋭㭅㜅箸♇䳏兾慝ᖜ挘䧷Ϩ埔⹄䄁㷪煵甴ፇ扏瑽奝嗛ଜ嘅௶᝵〆ᳵ㯊牉毣狀䏗઼嫚কᆞईⁱ៚㙑⹍㥮㡕湫桰ᇏ䌋绘䥝ᄬ噐ᑍ᠖ဆ帘ᢦ簹瑐㈷牆⭼⁤ᆕ猙׵毂✩⼖心㻪痕椋䷷ɎṾ૝縬⬒痹⯚⟗⻼Ὶ䔌筵玫絷柏㊽廙◜唊೻漮圠仚Ḽᣥ㼭樻熷䂎抿۝揓仗丂ᰌ៊⻠ƈ䚦缦懣徣穐勿ೞ⎑ᰭ؊比㝸⽖広㾪物攋竷㩏ˢ㗛斚挀嘞殶✬⿩徍㫂瞕籍浗䟏㉽䕙㶒枎⧪偶㞍⸠䎝㴊痭硑䙋禎ࡠۘ㎘᜘ฐ寐╞湲䳉㪺礠Ҥ㣧ᢏ炿㟼⊜ഖ+ප㜵䅮干㦪煭死滷掏㣿痟➘㜈䷪㯲㞆漮工㯮矩立䷗窎使淚㎐ጟ䘋寏坟『渝㾮羮{璈䄎栽䅈䞐伅䊸ࢉ㠑䞅嵆ᰎ磍攳䆐斏湼௘掛伃牖宼㝹⺓屻㩖盍洋套挏坾ⷞ厓㔢巻㯦坌⚽峟多续緻杗堯嵼ㅾྙ嬜䈛㯭䁀滫呿㾄ᕕ映⢀勡⇼᛹䮛܏༓篘Ï漳徯㵶籭擻媗淏壽㏟侖弒丞㯽㞥湎徠磂燝溃痗๎㯼ᷛ熟弅渐䰃矺㝝徾ᨊ砙䨛䰗摎埼帡徔༑䛷箿睌ᖕε䞢祑楑唯狖♾⣛ᦓ\"旵䯚㹖⿵Ϲ㻟ペ৫䛐坎翾凘Ğ䜈ЎⰐ堘灣伥㹄ਵ测呸䨎≜䯙侒ⴗ㰶X坉⻢尥㶱産撫繗ԿӼ痙᎚㜆Ϯ⯽တῸ嶖㧾燂Ϋ暡棠⡝᫛℘ግ上䴕➤჉ݚ㹊௉癄Ǉ㈠䚾֡᪖․䠥友⟬⃯ᾇ壞ૄǳ浻犰㢼絛溙਋槫反࢞丣ὲƼ絺ᙓ浻⩗冿䜧└␱㨂㎢柗侼⃎㿩秐烇湯䧮՞⭙ᚑᴌ娉⟊俵亍áƖЃ竨ȯ᪎噜璣幒㶌☎ަ䤔ᾊ汸礎禁悱罯ेᎢ砢䦝匄䓸጑佨潧幆Ւ纅狫疷ཏ㙽㢝炣戛ᨓ䮽ᣵ․㽇㫱罃瀄᢯ᎆき咙䤝朮⏦尉睛】捈繪畃畋澻ാ᝝㒛掐㜘痼箵睥澬㿏㫆盳殛刯美渀㣛冪ğ䈨罻ྛ澹彛㢑罽秧圠圿媾嚞殟㴐槴炃⟆丢㴲Ӕ琘䑇巇炿ើ⊛㤙ℱᏨ玬đᾸ䃤耔籠ၓ欻ჯ䱠犛井䨑䰜㏅枵Ὗ὎㽬繹泇䌇િ戡୛樭⨏䯥㐂札ᾋὔ罥硌ỄῨ䋮㪠综ᔐ攟琜䐪矀彩⎢绚ϻ樗ᔋ柽ⴠ䴙嬐㏩߮眤䞆㾫㪺瑸ࡍ哯៷䌈⶞⊔࢖爾枿䢷ẜ张綾稣洋䌗ʏ祿៚ᖝ稇␏柪垻澵㸢竎簫毓櫏ᦜ̏朤䌖࢙嗫᯸⼸Ṽ㶦㩥瑀᛫枯ு䱠媚㒩䘜樖ៀ低ᆍᰶߔ硫槳瑯剾涮⡠匒☍樕៺⾖䈉㺚޻㜹獇灯ᣮ䷞櫻攔䴁ᨊ㐂伹亙㺮㿬翫织杏媾⋞֛ଔ樛搄埶來Ἁ屦罵紻磚圇犰⥃官䉐紉秿uഁḠh㘒㮦䨾䠳ⱶ侥俛㶞㨋Й渥翃⵿ᴏ㧟槛㘈䡁埿×瀀塞红竘቉峷ᤏ฾呜缒ޑ㏫ࠅ倌ᾱ㷹㢒煝ឧ䮷ހ䧽ᶘᴕ㨗ؑ柀均䇄㵜罪琋篫氯㱏嫾⤩⤛ण㱃枷⃯὞㸋㣣爓緷濏⌿络ₛស㬛㷰᠑❽亝ἑ㯑紫愛掯㲝烞㕛㤑戏⧣≔⽧俓䀘緭瓴ὗ幏⋾Ӝᴢ጖⸍槹៊潴徲㴲ߍ皳涗协囿奟ᔝ㌒⨔篧᠑杼弊㾉砽痻瑷䤏䇾揝⭞僈樎姶㠊ㇾ⾂㳮罎燥熯䋘᯾吏姰招縞䉃矚ὢ澭㼫垓箈爛栧᱿倡忘ྑ缇ᵻ偲⡡㹒„突瓓涧稏哿ᱝ䄜洝ᨻ㐟ࠔ⠟澽㲁硣紙甇䏯甿⢝ҟ⮒瘀䷢Ⰼ‗ἐ簵糱炃渇痯潾䖝㺘刞稏⏻ఛ Ờ籝㼌疈ᩳ匿⡿㗾嫜✐䘙ᯩ瀯ဋ弘粂簳簮ܷ症䋾⹣஘䨚⸁ᐔ侪瀄忝Ṅ緍犳溷势烮ᥝ⍝⨒易尛᠌枼廹㸉繛篫盇樏⍞㪞䞘ଖ㐉別侩〜㿌缎㱡໹淏嵗ữ悿㪝綟厂៺H徍悿㾡㵁籎怏恟ㆿ倣篙⹖ఆ㏴ᾱ砖忕!綁狓煏栿渿操㚛焕Б毺殣ྦྷỲ徨篫祷紇儿瑞㽝㇚戛兇߲လ ⿊粻㷋磝爧䵿嘎ᔝ悛紛Ḗ淰毮忭ဳ峦羱ྚ༃岏᡾痾ܜ爒且㠊៉濯㼜㽑˥籇眷泿΁玞ᵜ洬☆Ꮼ俕录怄组紬织旗䆻㕞㮟䪝ḕ吜矺㏳弿乍缆㳛瞗桷淿懾ྟ䖙䰒ʺⰏϋࡩ伅㽞u痘ឨ㮛㗡尠㜢怯砀绨㿒惾伀ʧ篓獧掫彟⺿෽şᾟࠀ毷俁佣༏峇碞縂؄௨歡㚡㾘↖ӗ„㾶⍈⾑緁窾笋獛斟⚞廝៘㘞␄嘓⿳༿㿙繓㺂㧎古ି琿ὼ㧚愝嘎簊㦲罎㛡὿㺝稯泚䤟̟傽煘ʧ;㰭޽ឰ⼇籧帞熷灧噿皟ᢜ氜㠐㬛䀉࿺羌罈粓簭瓋珏爯旇痾῾㨘̏瘊羥羾㽣㼰碿琇泚則稞喭⛘Ԓ‥ش䡟潶弄発ᡟ繨ພ㼋繊溻绐㹅㻚Ṁổ纾幆ḭ纳漇⻭纕㺼纍纵準溁应滶ờ㻑幮滽绾ტ䁂绖繌䛰幕ỄƤƳ乮湴ჳ⃱僰幩⻴ဣ乮湞Ỳ䂦Ậ⻰幾Ṯ渿纬廰帿縰YₔǾၱ⃂䃲䁜ŢƐBȜŷ˰廢ǲ䁕亳幮滎䀻⃰廼ĜƢǀ暊ł纚✊ȒၲŚŬ䚐჌Ų⹝縩庿⹃ဲ繃㺉広㻎绞ṙ平㹂㻪纁Ỷ丫㼊繲㻞乺繫㻞主㸪㻡任㻭庛㹦縧㻚㼆繝廚㻶绉乄Ʀ㼃廦㺝幮繐悯㹖ő纨ṽ乘Ů㹇滗幾漚㙀Ɵ绔倾㻲⻯绾㻣Ợ瓹ƀŌᓼ?㘨₥绔ṙ欅Ɠ㚵ǫ⸵纛繵绅㺎庐ń㹍㺄㻰ṈǬ维㻩Ɣ溷纽總朘ł绂㹮滬倸⛰廅䂀BႡ⻰廔湂缒ƿ฼ƛๆƂ纆Ʃ纇漚㛕Ş乯纸ŏ繀纏缐⳻źဲ☿纋๵ǫ繽溓缇ĭĻ缛Ἐ纐㹍Ǜ繨Ȑġ弚Ậ继繍纈Ǒ缍㻯縢绂縣㼋Ǘ繝἗缑䁘狡傔໛ţ⼉繧✏绷İ䆞໰⼔ჴ့ǳḤ䚔ၰH䅑㸴䂑㻈绚伋ẋڸ绉㻸绛ẗŐ㸯ǰŧḡ⹤缄᜙㼇ọ偰Ziບ仍Ӥဵ䊄续ŐŴ纗ỊẔ䅈㸬绹漍ȕ㹨ƿǈƇ繼縸Ŝ縵溮㼟Ř䁂络䛞⁂缌䜔ł缔繮渾乊Ȝᡮ溽弘ȉ仴Ů烤ŴǋƠ䆏㱃ᄒ†焝企㚒䆱䂜䛊ゕჴ为Ừ惹盼Ĝᢙ恑ゃ欑䘥乺䇢⚏䣣̐Q‡䃥♎愉眆䆩暾癣㹺亶ň廜㺩Ģ㼒繢㼀.ȇ亓㼂㺊纴်缅廹盋㺾ũṔ庻㺪㼚繆繊㺡Ȋ㺧㹣弚㻝廼庇弅ẖ纑ȄǑǷ㼑Ŏ纹廳幮䇞䃏㺍乡庽㹒䅫廻亃㸹ℂᡇ仭䃹䇞䂥ჭ䛃䅚縥䅃栻Ś帲⻨䄣ẉ繦幥ƅ樸䅈䅌ᔇ偗僡㻈䇶庅橻䆒䛱㼅纄䆘纠ắż䇯ǏỏŴ㸼䇨Ȇ漕缂䈈Ķẽ㹿㻘ţǰ庇弚Ś皀Ⴆᡮ溦䄆盰庙໦㛰幷䀳Ǿ჊š缒䆧庐fǐ丿䄦䇬ǐ⁼ƶą偨⇜Ŷ亟䇳㹮溞Ửȍ䇰度䁹帿䆤∀Ⅶ䆅ໞƦ䇋亄ƚ䇦䆧滊㌆ƨ幑䅜㼕休䅐悖ơṪ绉䅊缉䆲㺙䄾ƴ弋㻚繻㻥䈞ŅṴ㙡Ɔ缝廵䆇㸱Ɯ幷㻱ŗ㹆㼖縳庶㼍䅤䄣仼廾绞缏㹟ƿ㻽㻝争ģ縹ŘḸ嘧䅶䙧䇠縪⺳缐Ⳇ⅛䇅㘴䃰繷⛿庐漖ℨ绡☱㛑㺠㼑㺬ℤ䆮⹸纰㻄䄰ȗƇ䆴䆤繇Ổ䅄缜䅏Ḵ䈍ƅ㻴縵㻨㸤㺥㹏Ţ䆨ǏỂ䅝Ǎ㹚∍红滝䅺ႏ䅯₄Ū䆍䘿䇮仴ȑỴı繂繸⇫ư‼ƈ⇾ၘ⅊Ǵ↱ۭ℥⛄⇀服Å倨⅔⇾ႊ䇰廴ၰ³䃢ᡆ䆔Ⅹ廱䈎Ṷǲ纍䇒續↙帼⇁Ị繜∜⇫㹙䇒㸢⅓䆚縬带縡Ƃ∅䇡Ʋↁȝ庱Ƶử䆭䅕䇭䆫ů㹀⡭乽䇩䃺↝Ʃ晒䅟㹭漚㛷傞渥Ő䆱䘤䚏ↆ幻໲ᄑ䂴䁚t₋䃮₠Ĩ乺ᡐğⅴ䁠愴䁀戀ĳ湰ő⇍ŭƕ縨Ō縿ƞ广Ư䅹↲䄽经⹝㜔Ȓ‫ƪ˾ǘℸ§廪Ǒ຺⺚∗ຳȊ䃲䄐x眈ⅉẕ↏⁕Ⅺ䄭盦ぃ籼Ų粶Ä䂘乛并䃪໺䇍ℾႂ愦㻚䆃乊ƺȘǒ慝⇷纓䅣纯㙰憠懠憿ิ糫䇏绋䈐Ⲱ懢懰戊戞㹙繏ီⅥ普Ⅹ䛙纓Ẩ繎䂭Ż繇繛缈憢䄧總ŧ纸憂䇝ȍởƛȟȌ愤懾ဿ纓癭↴⅍⇡戏⻾ᄓႰ偏⚞ძȌ‾纲㙃↘籗缉Ŏ㼂⻣繆懦⹤ấĹ缐Ⲷ懟⇒ᤃ䃜Û䅠Ħဥ慉晪湇䆵縤縹溮憀Ữ懢䆉↎愹ⅶ溾戝Ɣ㼟ŤŮ滹倸⇰廄戝⇰Ý懾ႀᄁ乇ƽ我䂥䁘犉ₓℚ䇳仰康ⅵ⇰Ěǜ䚦Ɛ⻰床僄僢䃋䃐傪Ț䂀⇒ᢝ⇝ℱ䃰幖並⹑盲Ȟ慷䃳⁘犱溧戇愨‸°僎䁗憁憪懠䇟㻉曅慰䅠湋䇹慺ᠿ慌ᒈ⛍䃆憢ᛵƀ䨠ᆂ溻⼅憡∄䇡Ⅸ憷䅕㻷䇇缏ǘ漉ℯ䄾愠幾愭⹞慂纼ŧ憰7໰幥䇂懁戂懡慏懩憗缚㚀ሏ↛Ź懐䈐ⱴᆙ懧㚱♧䄕偠ᆤ嚷Ĥ䙧䄔၌ᇐ⻎ⅉᳰ㻇䇢ἇ䇷⻐ň愨ᇅ滗䅈ᆈ憈ᇡ常ᆘ憮湕⇙ࡑ慈±憬Ńƶ㘤ᄴ僓付ᆠ♂纤ᄤᄪ䆫约ᅘᆌ㻌扩憦ⅉ懝Ἆ偼ᅰ\\ᇴᇰ䇿憔ᇠǬሊ傳⼞憓综¾ႀ懑湺ᠿ繾ሐ憹㺨懮懂ᇩ↕應⇌纭懈ᆹℯ⇘懵溣Ȃ$ƌ䛥∞懽懾ၱỸᅋĭ⅓戁戕⇒ᣙ䈖ẋǆ䅪憹ǉ朞ᅕض⅏庞ᆾᆏ企溓纻亃晥戀愦ဿ縭ᇈ曗Űᆢᇥ㻐ᅕ愾幉⇝ᅭ缗䇲ᅑᅍ懹ⅸƲ乔戙⇞懀晥↲癭⇲慍Åሙᇽ∉ᇚ䁊偺ᅚᅻ๱乤ሓ乴⇤ሉ僛懚ĢŰ⇫懦Ǘ憷憡㙯戒Ⴗ皷懺ŷᇪᒴ愥⚦䂁⛜໼儘ǯᆀÏሏᄪ懴圔⇣㸳⇑䇬⇳ℳ㺩䈖ȓ∘廮Ĺ䄹ᇫ∎ŋ㺋⇳䆕弄ⅻⅅ䅦绬庛Ⅎ⇕䅚㹶繧⇒Ⅺ⅑ȇ−⅍䆳幀冭乊惗⇥癝䄵滏䆐炶䆣仫丨ဵ庱Īⅳ乞Ǔ予凜廋亶缓仂縻乇惫幬ℴ凤⺧乣䅐恃䅣ҥ廷丱Ἒ恁ȇ幋䂷弁曡曧ຟ伏亅἗个刅伟仏慏ↅሕሜ冭ሙŔᆿⅳ㛵ᆀ䆍ᇹ绒ᣍᇸ¢♭ᇞᅍᆚ刈⚡ᆰǱ⅁ᇨ憁ሖ憧繈慲ᆏŃለᇍ憟ŕ湓ᅮ溬籂縠∝㹴Ⅻላز懝幮渦ᇝ⅃ヤȜȗᆚǤǾ繥ᆔⅅᇦ√㙶冮冦冮ᇺ慟或円凶儵⛊⹩๱漏漆戁㼅兮兡Ⅲᅁ⇵慨ᇕ愾兎慾共ᇣᇭ憞冃ᇛ溘ǰ幅⃕ⅻี傼⚳į䂈y๺ƿ会Ǥ愚ᙂ纽ئ⻓准ሙᇁ普滒ƴ⁂绋决刋儲ǲ䃜ºᅄ↱凅临ǒᠻ怠縯懹会ǔ測慱繴儚Ħ乷冦䁗冹ሗ戉໗关䂰備⇊䇧ᇡ凰⇐∗ᆑ凒ᢹṛᅂ繑册慺ȅⅅⅩላڀ凒ᠱ⃊䆮䇜Ƈᇯ憟ᆹ凼᣾湕写兿愥凮ሏ㙕刏庌ሖ㛭ᆵ။䁶憎™ᆵ懢ᆴ纐ᆬ缂ᆾ兂䈍兞冽凒ሞ凾慒ᙗƓƬ༘ↈôᄚ䃲䀼✚ŗᄣ凒᡽ۏ儸.⃾䙮滧憱盰停ㅯ兵↉ሙ懰řᆍ∛ᅀㅻᇴ㛯渠绔懝↙ỔǓ儮ℊ惮₠℣↚⚯ᅱ儧冭䆥ᄩ戆ᇈ㇎㸲⹉ℜ湺愧Ś慺ᡄㆬል恀我ໜㄤ㈟㚞۲乌僟糟凕凰ሕ兝ᅭ冝ሁᄣᅽţᆬㅴ允廌ㄩᇼX犰๪ᄠ䚳慐⇉廱炔戔〩ᛣ凾၁刊䅉ᅫ凱缊䄹ㆇ凱愥ㄭٜ㙠㇚䆊ㆽ↹䆰㇬ⅼĪㅰㅐㅪウ䃪ㅺű纒ǅ⅊Ɖ出䅩冿冇懨ㅠ䈄ᅀ䈚㘡ㆳ慄惡ㆃ缛ƶ↧źᡳㇾ㇡ㅶ㙮₞⃐乞ᆮเ愻㆖庄㇖懡ᅍ凁ᅷ䈝ᄱㆣᇇ㇞凬ㇽ刟Ǐ๢㇪庼ㆧᄕ̓懩ຈâq盶刍ㅠ⁖J㇮看㈚ǣⅡ懴㛠ㄩ会ȟ划႗兛ㆀㅨະ熄慷兺ž䂐熅Ⅸภ爁憏兮エ⇳ᇷᇍ㈕丬戔䂡丰㇘爘煻ື皤燌我几盰幹ູ㇉ㆪ๔Ŭŧ懊懠焧克戉ㅇ盖䁛兂绌㺄ᆶᄴᇉ晛ㆤἆ༓ㅵᄦᄜ焾ㆲ溼♻㆞܂煁ㅽᄻ⸭儮憇㈛繍刕憱ᅭ㼎憷ㄷ總㻴冈⹝刏䈉ᆻ兮湄ÜℚƉℌ儃凬ƴ⃯䄞么燒ᠦ䄓㛜๦䀱亓ƅ䂹䂝㇝↮爙㇒᢫划႓懴Ǝ燐㈄⇶㇔↩憃ⅼ㹀㼉弃㻖Ƴ㼌⅓㺼ⅮǡṎƭ㇜∐出繾ƢⅥ䅈兂∈凈儵䇒兇㹅ἁř亘儭䇢弘凮繄刕乀⢿䅎乱纵∗⇃ᇽ乚熺弃㆏懠⹚熸ㄡ湮ᅿ⇀湚燊⻶ስ凁㹵凡漝燴盨繠㸩㼘䇩㺊↉㹘縵慭ŵ憩⅔䆲ḱ↩™䇽ᇎ兪ṩ⻜䅋爔繱⅔ㄷㆽƌǑㅗ䅬ㆺ無兩㇠ㇸᅄჁ䁊ṃƏ႟䁆焦灜⃗熲ㄸㇰ康烖䃞ℊ䁓⸫ƚ幨会ľሽオĨㄥㅟ㇌ℴ⇛ᅁ憰ड熻ᆍ↶ㄭㅼ煈ㇺ兩纟㹃焽爃繎ㆥ儩晃燰亳ᇖ儫⺘৸䇬Ṉ绠㺈繞∀㺞⅛Ṗ憓熖愦滧ỗ䇔㇍刔ㆊ煭我㆒ᅙ⇴冘ॸᅡ熆ል⸺丬↠公ⅾỄ凴ᓓ↪绑焫⇼↫㻐凖㺾仉爙䅨儭幌度绛⅙爛ⅸ凼凑Ț㻧Ⅳ廇⇅熑Ɠ慂ऽ䆒燖㼕煽兽㹝㺐焆兛亘他㺴乂凁䈂儥弇乲充庉ゖ㇉懠⺤঺愿ⅽ煆免ᆘ৸฿八纈䇢璮㹤৘䇄঳焸纇幓無ℨ慎刖戔ধ燈慞光৾兇熌ौㅲ䄮㸿凼য়ᆝ缜ठ凼㸱煌→纆伀儲র儩燰兹䅋↑ἒৄ慢↹燛㻂↍床স兵䆧℺ग़঒∗㺧六䅤冦঵熄创乢円ॷㅥ为⁶ਚ克庣䆮জ皻₃䇶乳䁈ຒ㹓䈎২঻ǉ朁फ़०冞এ㚵Ⴎ㺋ㆰ⅁ছ䈐ⲡ纛ㅉᳶ>⅄ळ熋ṳ燑ॄ䇴ঽᄴ㈒燩঍űㆪ照焷㇇燔㸥ƽ㺷৚焥∁凜঎滁熲纳↑䅦਀ঀ兑燡Ắƫ⇲৵庐凋↭ਉ燨冭廈兊਍঑仙焧⅘兝৥熚ম縷℩Ő䨁ṣ亟亻₻冴帼帳ঠ䥜Ď䃪䂔兖側䥔䨇儦↽ຣ绅ᇃ㙠䨈ॢ煶Ⅵ㙬䧇Ɠ缞丽愓冇৥憵ဿ缂䨇傫纬Ṙ䆾↘䄯॑र㹴਄㈓熴ㅈ㻱ㇺṸ懿গ䇟ॹ৷ㆽ㘭ㅶ㈐ↀ४Ƽ燝绥ᅻਓ䇚冀䆒䦲䦛ਙ冸क़ㅒ䦂䧰ℓ刟懁偃憲煩䙢ࡃ憪䧤ਃ燾↯ਊ䨉㻏ॺ䨏৴䄦䦬ॊ焸慌ৱᆟऩㅙब㺙॒ᛕდ慂纄爌♂绅䂀ॢ晇㚴煲⃥䧀䧷縰䦬⇅ॐ䨅प绩䄰冂㹰八ⅈ䧒঵弈䤻⇭ॸ䥹爛㸸冺㸤䤥燘刕䅄䦪Ω਄䥃ব冃৖এ㻦䥳ॖἝ䆓ৈ廂凁傫्䥭丳䆋਋Ⅳ倳倾৶ᅖ傡䨕Ŏ䥸ㆎ䧽熅欛䧥癳⺘煂䥲䥤ㆨ·䧇ৡ䦱ਗ३㺊䦴঱䤩ॐᇻ縿ংᄧ燎慩䤽兓䧯䄵湠䨟Ȝ䥧憿䂾焫偃憠↝ユㄧ成ㅡ䄓懤(⤸熒㇡凋䃶䧆ǆ䆵䦢৵䨃䤩䄵ਐ䧮ল७䧨䦺繉熙䅭ह煽䧍৹熘䨊ॽত䧺৤䥤冇↕Ẅ䧍䆘⦾䁂䦔䤶纹䁐⃮Ȝ⤬䥠⥂䥌䦢ऊ⇟㈗䦜⧍ჯⅈ৉暗䥠绮ㄫ㇎ㄦᄒ⤲✁總愘ঞ܊⤧看㚃煾↢਄ॉ㼇䃯঺䧔৙湿䨎刚䦲ᄬㆹਇ缟঩㈘慡儿䇕焺⧡兢㸼懸℩ƞ煭ㄥᅌ懊䄾燁兎燱䇸∞煞熀ਃẰ儀ㄭ↚庰僁⨑ǩㇾ爀H↭⇙ᆸ煩⧈↉⦀H⇞⨀Ⅱ䁹༗ᇂ䂙⥡㙊ǲ䁳ㅫ⺄ǅ⦎⃐Ćㄤ㻨⨏煬䧲䀣憌䘭⦩⦷਀䈑⃑兮℅㜏焹ㅵⅨ㈒၍ڗ㇢ㄋ慪䇪㻰带䁚๊ǰ㇃⥛㹈っ⨉Ờ๨⥓⥸9⧫⦹㈈⦲ㅝㆫ儉允煱䆁煖䃑ÞĎ偕ۺ⧔兲绀āỺ⥽㻎爜຿暴幎⧵ბ紓㛗⧇⨗⧅ㇴ⥕燁缎伊㹸庐䦧乌⇳㸨䦼⅐凋䦍乒⧻ৃ㛇⤢䧔ᅇ䨐ⳇ⥶㛪㼞䥙橌廚⧗ু䤦⨁䧏䧓煱䦆⨐㻑䤬य़䦍冟䦑㆖⧉䨒ᆹᲀ焼冠燠爛ᅛƃŐ⤸⥛⨆ᇸ⥅৶ŕ䦂ਕ䥵ভ䥕৭䦄⦈䤴⤸䥪৻↍০纔⦽श繲↥熕䆣庝म繃䨌⤵煍ἔᙜ焳㆜爊㺵ᅢ䥂熋弟憏ᄣ煐繣焤䜜ȏᄯ䧪䥱৊䤻ỳ煆⤧ㆩঔਘ楉਑䤱ᆩ䧽ǩ䤠⦍慒ᙲ⧊䈗ᇵ爊䇠倴燋ሕǜŲ籂繣慫ĥㄻ⤰ㅰ煰燂Ǟ槂ㅯ凱楟㜚Ŷ䙫⥼į䂕⧾ႿᇿሚƨআŌ樁熌榼⧕䥩䆠楤⧵৲凎ǩ爜楒঴⦸䧪ज़⇘䤽弔⤲槽६⥣䥌⨚प楊⇯㸾椩爜⧵※䃾缘烵煻−廵燪槼䥦ↈㆴᇚ榿憽燸㇐楺ᡦ榵⼞慳䃂䂧ุ♨楽湋榋槃熈樚⧼㺦⦶樞⅏ਏ䦁ㆿ䦖榿৪熮槨ᅖ⦨ᄺ爖⦉䦔溟䃎䃠䦉⥭ㅐ⃩ს⥀℡⦾⥎纄成煭㇌㻧分乆!⻑Òㅖㆣ䄟ሃ⇌楳℥椼槥槃ż⅄⨅楒জ⅍䧵楢槸䦕槂椭樂槁Ƭ⥖绬⨝ৌ⧆㹅代४楓䥯椩纖䧪憴ᒲ紒系槰槦冧নĔ᧋樞紁湋榼偉ḻ椤䚌᧼ᥛ楪䦗ঁ䥏䧤䅧槆⦧㇖楷槭其⨉ॗ椲ᅉ䨌ॳᆷ煟椪ľ⤱楮滖n爅䥨्煚兾਒簢ᥬᤧॲ煼ᤴ䃴䂂瘪⣜᧢瓁癷ফၗॢᨈ樛榸概᤺䧶椿䥩ਇ槿䥿৶⧤槖⤲䆠⤼⹴᥏楸H%⦳䂌亪䇺䇄儁ล⧔偕⨏槎煭㇯焰⧭㇓慾⤺᤿䅱⧃ㅸ⦛⦰䥠凢ঐ᧱熓ⅼ榉䇨ᥩ燈ᨄ⥵榢榞Ŕ⥝䤽ঝ䤺ল榣䥒榅焣ত初਄᧳幢⥡ᥜ仴ᦚ᧒⦹盃ᠺ榫ㄦზᦴ㛷刋䂚榮Ⅵ纬㚳ᨚℱ৆楯䨈縶楯ਂᨎᧇ榾᧲ᦱㆷ槚䦦䥞ᦪ᧹঒⻙⇳फ़慡暄ȇᨀ⅛ႄǷᧈ煣⤹ᅨ熬椰ᥨpᦁ熈绘⥶㺥榵ॠ槤⥜槄⧫঒ढ椽䥴⧕楂樂↭᤬⤣䥤䧍槤ᨍ楣ঃ䥶㹗ⅳ䧽䇄樉䧇ᨓ䥢৳廣䅋䦜樃䇋ঁ纻䧝䓻䥔᧜䦈眓᥅乃᧪⤩朄奫榛愬ဦ⻳ᦆ懓᧢甆〬妢᥁䦛楀㸧榋ᦎᥔলᨆ⥾ᦶ⨊熒ᦞ᧗榧᧽冶Ẉ妓䥩ㆷᧀ曒娋ۗᧀ暪夵磻憨曉ᨒ刊她ሙᆑ⥙⥙ᧃ↙᥵䨙榿ᨐ᥉䇟ᦅ椵ᧀ榵樈ᥕ᧢↕ᦅ䄭᥽庰奺তᥐ妒榣ঽᤨ姊Ⅸ奍仳䧈妔溝䅼ᐢ儱煫䥮৘奋঳䅫ন兤妃楁䄳樖㇉曌姕⹓椸४⥸ন©委娒კ纔槶ᥳ繏႔楆槢ᤸ槂᧦⨋ᦜ奖椢姻᧤㹞᥂姮樟䦞奆䤩ᆏ榋悉⨓幱座ᇉᱠ煮湏်䅚ᦃㅊ槍熴ᓹ奡䦹懬ᦞۣ妵Ƃ皯慮₹䄅㛙娐ⱍเ懓姴ấ奮᥼奎ᧅ姜奘樜妘極奪燒᧟䦕奄椡ᦎ椩ᇃỂ慇愁ᨑ䃪糤őᦼ໠㈑᨞⦊奂繳㈔ᤴ䃉᧹槖䤣ᤰ榴ᑫ奓妓奫䇞ও樞঵ᄟ奰K奟₂盿ㆺ⦥癐㦫ᥥ姮᥅妑১楡ᄵ妛妛᤮榛᤹ং姎樇熮⧮癑楎ƀ⧝楹ᦿㆩ⤢僠↝姿夣娚ᦟ娐㦧䧓槧䧀㦨Öæ䁖ຽ盷䦖况ီ⸨㨋妄঻奈㤲ᨈ㧂Ả奇ㅕ奧姧燘㤭妑ሙ√䂉⧀ゟ槾⦱榦焢偰儚Ț䃲了Kᇼ爃楶ᄸ囜㦬㥉姢煜㦽盝溚廐㥙欃Ἄ妯䥂᧋ᤱ䧸楇樋煻ᦸ㦤槬১娞᥯䆇妬䛆曠僙䤫傑⥿夹兄她刏愶㧦᥀㥌᧶㧰⸹簻‫妎㇑㥖㥫ᦖ㦤䅜妏䦈㤾ᥲ᧎㤲㥤椾㧲㧇娘㦠曪娂ċᆱۥ㧂䃅㧚㧑娚㤲⺩㤱㧬㥌ᥗ焠缀漖↤਑㥊⧍㦶জ㦼夢㧨㥶樅妹㦵姹㧛ᤦ䥘㤪ᦘ㥔ᅏ䅼ড划乥㆓ሉᅚ姹᥸爞㦉᧴㨚夶Ř⥦姊ⅿᦤ⦨ᨑ爆奀榁妠姵᧠奕槢槔⧘ᤰ奭椤ᥒ⇎娘灄ᦍ᥽᧯㻾姳პ夲䅔凭燔㦣ᦴᒏ⇾঴妉姟㦶খ⇣懳ॼ㦮໷僛ৈ榮ᥝ㧱ਖ㥸樑ह㦻᥹㦑䦎㤭懂娃㥒㦡ᥲ姪᧣Ɠ㧉᤯ᦄ㨒ㅋ㦩⥡㧛⤻㥐᧰䥥ᦟ⨂य़ᧅ楅幈ᦶ夭ॠ妪৕᨞書ᨀ妮姷㥰奍槍᥅燄䨐夼⦨娄凨妗⅓䥯⅛䥜渴䃛ਟ㨎䧗䥲礿兌ᐢ粶㦀䩪禄噱⃴☼㚇うĀႩ✛㚍昷燬恍癀j礥䛠愄汰䘦癧ỉ礖晁㦳槢⛊秃ᦵၪ禶ᤦ盪礤䛗癌㛁䁈k愂ℊ禀º祴僺稃暁⁴煡䇼䦃䘾祬眚祙☶☳ćဲ禸⚱禮秌㧽皟米⼃䁜乄盱滬妗溹祌㛁祐á䇐㪃䘹禴⺸百祫悠ₚ稁ဩ秢⛅礰¸癴妨ĕ租㛃๷䨍㦵ဨ℗䨄☵票惵禸ẚ㧜燮♽禍恭秃礲⛀禞ٳ禕㛵礠曯眝㛝䁐ຑ妨É仮⛓祭秀Lᔒჳ祩䛛秡䦑ℌ儙ၑ⁬䇄偦䀩℆悿⼄㫒乀朑弉㜇眄砤映۴剠٢١⩂嬂䐥㡭むᛉ㙾ʷ僱ຠ䚑伎㫙嬀楿䰤亵♯禺榵ᄒၛ秛礽禲ᑤ१秠僸Ç秀ื礲ᚁ‿ၳ䃴ᄑ⼕僚租✈䫈ẗ礠䆰晦禺瓆禳立笖稾⣭ኑᘮ䣟祵䀲ğ稂粠շຌ两⣑橧四ۖ禅⚼买ֺ瑐ֲᑌᐠD㞙憔थ搥ༀ吥བ㐙殖细ᰥఠ㰥ȥ⿠ῆ婦ሥ㬾㈥ⵡ䏦㼆峦杠थ樥⏪倀獺ᓶム稰䳠෡㍒秢簰㡸ㄥ綤⼢ⶆ怶偲⊦⠮ḥ䪚瀥傜䠥䱆椥攙थᘴ ũ˒疀䊹̃糔ʸ%ˬ˭ᎅ˵̉傕̙厙系糸䜲䡨䁝掝ʸ㌰䌛杤⬸泀᭑᜿́ፐ䌄紀䌂⌲⍤ˤJ⎒ፉ壇灍Ŋ⬤䣐悉杖ጡ哔䊸᎚睰䠺紞ˤ䠹l㝬ፊ䋣厙璣ࡁ䌒䊪䌌粰ࢢ⍊䌊䌙來ࡊ哚䋤卦⍆䊶䋴䋽悟࡮䋟卡紊崀᭞䊡䌁ጹ䌁䊶᳣䋪༳孤˔3孚学⍷ၝᮐ㍒˷ႜ礯℟࡝焒䡯ㅇ䊴筈紐䡧粫䋐簻䌞⎍䑡⌱㠣⍿ⲑ㹃⍏ѧ⁠悖㎔୍䈯л䌇唞㹋⍳桦塶ƙ୘唨䁙͸䡳穭⁄偍䉝₉㹃 .ጩ0獄䭨獸䀺₊஄ஊ墏眸ဣ筬ᔬ⊳⍌汝⍁ᰯ灓᥇瀽絒⊤㍂⊫ጲ⌛桒⊻㌪⋊⋸䀺⊲:壅紽Ŧ⋯撜䋬存ޙ孺宇ጿ䊱ʿ䋜獆卪梼糾୮卙䌐 㽘!ム፞桇ျ΄䂊❾卓C倦䋻笫⋡怦䋦⎞悈梄孀႒ၪ䁬䊡ㅰ|猹൐ʯө㞌箇፯⋃䊶ಠ抶੆⅝粼異拋䋚甪⠫䅶ጬ䊽㩇䋽挪˯䌍䊢䋑挴=嬳灈ʨ拆粧ⅉ垖!d̜抶᭦⎈抭㹸挝掘拞x抪ʯԔ抴ࡈ˂抱˂抰拼䑤ˌ㠹䞔捭,䢌卡箌坤拍䝷䠩䀣偪指ီ䋧紖持䩗㭋瀷ࡡ抶̡Ό紦浯糇㵱ⶊ綟⢇ʽ獌㠡㹱㸶怴倩W䢓炓攋漿泏昭灌拗㽔洖拫ಿ‪‰䋥洊ፆ༮拶玎抹஋₣倵粴烈ࢇፉ䃧抱˿拻抶੿Შ杤̀እ㬽⋝㲷护䣟䋪䁎猱抭千㳐ዿ䌌恕䍔ଠ⌝⌻籆屰⋷桦堨⌃恳猬ᆀ౸⊴ጘ⊨繤⌆㰴⋁ᠦ⋬⊯₌⋣⠻粎⋥灾⋑ᢧ桲⊧梒⋪⋤ஊ⊤႑⌚⋤㶉⋾浓♠⊠ၕԮ⌑≦ዢ⌂⋖ኩ.኱⋑⋚⋤圧ⴡኸ猯ӭ炏挂੄኱˄጑ˉ፩䊮ࣉʥᎋザ᜴̜䡫紆獳₿悞獣ˌ傃˷糩楕ᵆ䥵զʶ墆ʿ⁶̕ᬠ̕㡀̎˓䚚இ፟ˆ糑ˌ偀䋽ክ⋉䌁㩠䋣዗ᄃዹ˳ዌ˟䣫ኣ˰@劷久獙挆ᵡͧኤᖇኣ㡷ኧ桖˳栮˃᭎ˀ⍿ዄ傇ጲ䋆糨勯፹ఠ#ུ⁢佴⵲市嚬㵲捲獲䡛㦗㔳⢛ࠌ椠ࠂ怷㝛⿀᭲卲悂徣ヲ獲䬪㵠ᦠᦠŋ᫨ⱟŃᓲ䳲嘨Ⲝ潢地㺻⋲嘋়戠۲擲牃ឣᳲ䇔烚ቃᅀ⹳㈠ϐ⣻ㇲ紛ࢢ燲滲牠x漰ᐠ⧂绲爨㡲妕ቃᷲ宰ϲ史䠠⧲瀠㧲攪㯲緲厰㟲毻ᾣ⁒柲灒䒳㯲佇ؠᏲ口ǲ曂嚬㑒攷ⱒ䧲䫲忲竲橠㉠౒䡒䐻᎜牒炠⧂淲泴᱒獳ɒ毲簶㯲䥒婒䬲囀㿲怆ᕒ氄⹒椻᪌捒籤ᅒ哷ᕒ妰搧⑒珲糲凲噒戀佒揲䵒渨᧲晒牠გ䷃㍒榻Ⳝ坒痃ࡐ䝒瞨ۃⳲ䯲纲寲珃⣒叀່㫲曒嗲犜䫒䬪㓀㙠஀㍨ؠࢨᢨὒ懲妕㇒槒炠ג囒嵒纻ⷒ廘㷒梨⛲䢢䯒姒䏒凒冠୨ࠆ㖸ؐϒ嗒扒䆨㓀ῒ簠帨尠を俲穒絒䍨㢒習䏛㒒沒桒劃ኒ撒䪒怳࿒哷⚒䲒篒䢒䕒嚬㺒沒濲䊒篈⦒憒樧᎜喒墨ପ㥂櫒罒妕⎒狲浒罳⣻⮒䶒媌排䎒厒痒簶≠⏒䞒攪ᄒ绒厜儒䬪ࣂ羒梒敨㔒宒壒䍢棻㴒瞒泜甒唒䴒熒䆨㱠ㄒ匒攪༒礒媌伒䬪ᱰ᧢奒嫒桤妕⨒焒仒檓㘒戒泜瘒䍳㸒籒䘒秤䵢㸒岒箒渒棻ಠ⠒窒井‒笰⧠娠✒竒扇⠪䌒叀㳓Ԡ⧨ᕠ㞂崠ᭀᕠ⬨٨⌠٨ᡐᮘ䟒犜擗ҳᱠ‧ⱠⳀ〧ᆒ砪嚬Ḫ扠Ī優堒壒粨Ỳ䠠ᆠᅀ፠ᅀӀᅀᷓ׀Ȓ䠠㙠ᅀ༏ᅀ♠ᅀ ᒱ။綱ဲ楨!䀱၎‱ဩ䀱၉ေဠB䢰ᇘРእⲙ␠ເࢰ ൨䠽瓨䠧竢栻ۤ +≃ॢ䙢兢喢哿᪂塢囅ᚍ悽汢妜圭ᎂ微ઔ寀ᵢ䁸۪Ѩ୶榐嵙毺Ѩಥሠম洂ٿ摄沘ӴѨ̒Ѩࡌྮۼ΀ʔ劌殳惪ᆈѠᛲʁ椂庂嚻᙭揽憙᫘२௡湘ཙ欜峼嵖掲垲只ᴂ删ߢ喘Ѩ༰ܠϪគࡌરո冈ނͰ柢寜࿢嚘ѨરçᏀ൤楂嶭ரֈঌ删ňظಂ堙䵂Մல劆Ϫဢ嘩⥒啨ੲ席扲嗈ᡲ停嗃Ò宲專Ṳ奲娄ླྀ൲孲宀࿒峲崠Ƥሠࣲ婪ം˲凲備ᛲ吱憈ෲ夲ж擂嵤曘д࿲孪҆Ṃ呒变ؒ冈੒孤昒劲兒勒嚰嫜剐奲৒媜ᅄ户濍᭜劎Ԙ劈ๆ浵杮櫶泾抰忴右桔商溲孏ᆊၕᗰ拴傂ݚ჉Ṥ污溟渾Ɇ῰弆挝჉擪榛ೋ晙殈䖄双ࡪ崈ۈଈརজঈפ෠应屁Ẃ॥泄欖Ϫ庘ߪ冈ரୈʀෂ廪告嗪堒¬戤Čர˰͔孊姪削壊屾昀尸涪厊ɪ宪優寰塪婑槠ᢠ塕ᢪ啊Ῡ楪僫ᵪ奆澱Ὢ彿࣪噿櫱˪妈۪塊凊巪及๊妈J尊؊堒Њ吨泊啊半娊届巪嗊嫳拊庀ȈǪ夺僊屜淊叙៊偕᧠Ḫ勧ᆊ奔嘺呪奲ॊ嵊妊幄ඊ冻ដ厯ᙆ攬攊坮ഔޣ܊傊廊墺庮௪刺坲ည傺彊哺噊勺删z帺债壺傾ဵ᳊嫊强坊姊岺厏ኘ墐暺叺宺儜咊寺唬剚嘸嘩⬺剂噪嬁慪婺兪๺夊大ഊ嗘୺咴弊彚ჺ出塪೺哊
... [45903 more characters cut, run the example to see the whole response]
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
{"type":"hello","clientName":"client-0","versions":{"flowr":"2.17.24","r":"4.5.0","engine":"r-shell"}}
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
{"type":"response-file-analysis","format":"json","id":"1","results":{"parse":{"files":[{"parsed":"[1,1,1,6,7,0,\"expr\",false,\"x <- 1\"],[1,1,1,1,1,3,\"SYMBOL\",true,\"x\"],[1,1,1,1,3,7,\"expr\",false,\"x\"],[1,3,1,4,2,7,\"LEFT_ASSIGN\",true,\"<-\"],[1,6,1,6,4,5,\"NUM_CONST\",true,\"1\"],[1,6,1,6,5,7,\"expr\",false,\"1\"],[2,1,2,5,16,0,\"expr\",false,\"x + 1\"],[2,1,2,1,10,12,\"SYMBOL\",true,\"x\"],[2,1,2,1,12,16,\"expr\",false,\"x\"],[2,3,2,3,11,16,\"'+'\",true,\"+\"],[2,5,2,5,13,14,\"NUM_CONST\",true,\"1\"],[2,5,2,5,14,16,\"expr\",false,\"1\"]","filePath":"/tmp/tmp-5306-rze8Gg1B419K-.R"}],".meta":{}},"normalize":{"ast":{"type":"RProject","files":[{"root":{"type":"RExpressionList","children":[{"type":"RBinaryOp","location":[1,3,1,4],"lhs":{"type":"RSymbol","location":[1,1,1,1],"content":"x","lexeme":"x","info":{"fullRange":[1,1,1,1],"adToks":[],"id":0,"parent":2,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-5306-rze8Gg1B419K-.R"}},"rhs":{"location":[1,6,1,6],"lexeme":"1","info":{"fullRange":[1,6,1,6],"adToks":[],"id":1,"parent":2,"role":"bin-r","index":1,"nest":0,"file":"/tmp/tmp-5306-rze8Gg1B419K-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,1,1,6],"adToks":[],"id":2,"parent":6,"nest":0,"file":"/tmp/tmp-5306-rze8Gg1B419K-.R","index":0,"role":"el-c"}},{"type":"RBinaryOp","location":[2,3,2,3],"lhs":{"type":"RSymbol","location":[2,1,2,1],"content":"x","lexeme":"x","info":{"fullRange":[2,1,2,1],"adToks":[],"id":3,"parent":5,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-5306-rze8Gg1B419K-.R"}},"rhs":{"location":[2,5,2,5],"lexeme":"1","info":{"fullRange":[2,5,2,5],"adToks":[],"id":4,"parent":5,"role":"bin-r","index":1,"nest":0,"file":"/tmp/tmp-5306-rze8Gg1B419K-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"operator":"+","lexeme":"+","info":{"fullRange":[2,1,2,5],"adToks":[],"id":5,"parent":6,"nest":0,"file":"/tmp/tmp-5306-rze8Gg1B419K-.R","index":1,"role":"el-c"}}],"info":{"adToks":[],"id":6,"nest":0,"file":"/tmp/tmp-5306-rze8Gg1B419K-.R","role":"root","index":0}},"filePath":"/tmp/tmp-5306-rze8Gg1B419K-.R"}],"info":{"id":7}},".meta":{}},"dataflow":{"unknownReferences":[],"in":[{"nodeId":2,"name":"<-","type":2},{"nodeId":5,"name":"+","type":2}],"out":[{"nodeId":0,"name":"x","type":4,"definedAt":2,"value":[1]}],"environment":{"level":0,"current":{"id":1834,"parent":"<BuiltInEnvironment>","memory":[["x",[{"nodeId":0,"name":"x","type":4,"definedAt":2,"value":[1]}]],["#sink:output",[{"nodeId":5,"name":"#sink:output","type":4,"definedAt":5,"cds":[]}]]],"globalEnv":true}},"graph":{"rootVertices":[1,0,2,3,4,5],"vertexInformation":[[1,{"tag":"value","id":1}],[0,{"tag":"vdef","id":0,"source":[1]}],[2,{"tag":"fcall","id":2,"name":"<-","onlyBuiltin":true,"args":[{"nodeId":0,"type":32},{"nodeId":1,"type":32}],"origin":["builtin:assign"]}],[3,{"tag":"use","id":3}],[4,{"tag":"value","id":4}],[5,{"tag":"fcall","id":5,"name":"+","onlyBuiltin":true,"args":[{"nodeId":3,"type":32},{"nodeId":4,"type":32}],"origin":["builtin:d"]}]],"edgeInformation":[[2,[[1,{"types":65}],[0,{"types":72}],["built-in:<-",{"types":5}],[3,{"types":4096}]]],[1,[[0,{"types":4096}]]],[0,[[2,{"types":4098}],[1,{"types":2}]]],[5,[[3,{"types":65}],[4,{"types":65}],["built-in:+",{"types":5}]]],[3,[[0,{"types":1}],[4,{"types":4096}]]],[4,[[5,{"types":4096}]]]],"_unknownSideEffects":[],"_ambientAccess":[[5,{"reads":["#options","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}]]},"entryPoint":2,"cfgEntry":1,"exitPoints":[{"type":0,"nodeId":5}],"hooks":[],".meta":{}}}}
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
{"type":"response-slice","id":"2","results":{"slice":{"timesHitThreshold":0,"result":[3,0,2,1],"slicedFor":[3,3],"freeNames":[],".meta":{}},"reconstruct":{"code":"x <- 1\nx","files":[{"path":"/tmp/tmp-5306-rze8Gg1B419K-.R","code":"x <- 1\nx"}],"linesWithAutoSelected":0,".meta":{}}}}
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
{"type":"hello","clientName":"client-0","versions":{"flowr":"2.17.24","r":"4.5.0","engine":"r-shell"}}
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
  :signature          Inspect and extend the signature database: `query` (identical to :query @signature), `info <name>` for where a function comes from (identical to :query @signature --origins), `add <path>` to mount another database/source, `download` to fetch the full-history database. (alias: :sig)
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

You are running flowR v2.17.24 (use :version for details). Check for newer releases and per-install upgrade steps (Docker, npm, source) at:
  https://github.com/flowr-analysis/flowr/releases
```

</details>
				
```json
{"type":"response-repl-execution","id":"1","result":"\nIf enabled ('--r-session-access' and if using the 'r-shell' engine), you can just enter R expressions which get evaluated right away:\nR> 1 + 1\n[1] 2\n\nBesides that, you can use the following commands. The scripts can accept further arguments. In general, those ending with [*] may be called with and without the star. \nThere are the following basic commands:\n  :controlflow[*]     Get mermaid code for the control-flow graph of R code (star: Returns the URL to mermaid.live) (aliases: :cfg, :cf)\n     variants: :controlflowbb[*] (:cfgb, :cfb)\n  :dataflow[*]        Get mermaid code for the dataflow graph (star: Returns the URL to mermaid.live) (aliases: :d, :df)\n     variants: :dataflowascii (:df!), :dataflowsilent (:d#, :df#), :dataflowsimple[*] (:ds, :dfs)\n  :execute            Execute the given code as R code. This requires the `--r-session-access` flag to be set and requires the r-shell engine. (aliases: :e, :r)\n  :help               Show help information (aliases: :h, :?)\n  :normalize[*]       Get mermaid code for the normalized AST of R code (star: Returns the URL to mermaid.live) (alias: :n)\n     variants: :normalize# (:n#)\n  :parse              Prints ASCII Art of the parsed, unmodified AST (alias: :p)\n  :query[*]           Query the given R code (use 'help' for more information) (star: Similar to query, but returns the output in json format.)\n  :quit               End the repl (aliases: :q, :exit)\n  :signature          Inspect and extend the signature database: `query` (identical to :query @signature), `info <name>` for where a function comes from (identical to :query @signature --origins), `add <path>` to mount another database/source, `download` to fetch the full-history database. (alias: :sig)\n  :version            Prints the version of flowR as well as the current version of R\n\nFurthermore, you can directly call the following scripts which accept arguments. If you are unsure, try to add --help after the command.\n  :benchmark          Benchmark the static backwards slicer\n  :slicer             Static backwards executable slicer for R\n  :summarizer         Summarize the results of the benchmark\n\nYou can combine commands by separating them with a semicolon ;.\n\nCommands that accept a file path support two path prefixes:\n  file://<path>   run the command once on the given file or folder\n  watch://<path>  re-run the command whenever the file (or any file in the folder) changes\n                     Press Ctrl+C or enter any other command to leave watch mode.\n\nYou are running flowR v2.17.24 (use :version for details). Check for newer releases and per-install upgrade steps (Docker, npm, source) at:\n  https://github.com/flowr-analysis/flowr/releases\n","stream":"stdout"}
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
{"type":"hello","clientName":"client-0","versions":{"flowr":"2.17.24","r":"4.5.0","engine":"r-shell"}}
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
{"type":"response-file-analysis","format":"json","id":"1","results":{"parse":{"files":[{"parsed":"[1,1,1,15,10,0,\"expr\",false,\"library(ggplot)\"],[1,1,1,7,1,3,\"SYMBOL_FUNCTION_CALL\",true,\"library\"],[1,1,1,7,3,10,\"expr\",false,\"library\"],[1,8,1,8,2,10,\"'('\",true,\"(\"],[1,9,1,14,4,6,\"SYMBOL\",true,\"ggplot\"],[1,9,1,14,6,10,\"expr\",false,\"ggplot\"],[1,15,1,15,5,10,\"')'\",true,\")\"],[2,1,2,14,23,0,\"expr\",false,\"library(dplyr)\"],[2,1,2,7,14,16,\"SYMBOL_FUNCTION_CALL\",true,\"library\"],[2,1,2,7,16,23,\"expr\",false,\"library\"],[2,8,2,8,15,23,\"'('\",true,\"(\"],[2,9,2,13,17,19,\"SYMBOL\",true,\"dplyr\"],[2,9,2,13,19,23,\"expr\",false,\"dplyr\"],[2,14,2,14,18,23,\"')'\",true,\")\"],[3,1,3,14,36,0,\"expr\",false,\"library(readr)\"],[3,1,3,7,27,29,\"SYMBOL_FUNCTION_CALL\",true,\"library\"],[3,1,3,7,29,36,\"expr\",false,\"library\"],[3,8,3,8,28,36,\"'('\",true,\"(\"],[3,9,3,13,30,32,\"SYMBOL\",true,\"readr\"],[3,9,3,13,32,36,\"expr\",false,\"readr\"],[3,14,3,14,31,36,\"')'\",true,\")\"],[5,1,5,25,42,-59,\"COMMENT\",true,\"# read data with read_csv\"],[6,1,6,28,59,0,\"expr\",false,\"data <- read_csv('data.csv')\"],[6,1,6,4,45,47,\"SYMBOL\",true,\"data\"],[6,1,6,4,47,59,\"expr\",false,\"data\"],[6,6,6,7,46,59,\"LEFT_ASSIGN\",true,\"<-\"],[6,9,6,28,57,59,\"expr\",false,\"read_csv('data.csv')\"],[6,9,6,16,48,50,\"SYMBOL_FUNCTION_CALL\",true,\"read_csv\"],[6,9,6,16,50,57,\"expr\",false,\"read_csv\"],[6,17,6,17,49,57,\"'('\",true,\"(\"],[6,18,6,27,51,53,\"STR_CONST\",true,\"'data.csv'\"],[6,18,6,27,53,57,\"expr\",false,\"'data.csv'\"],[6,28,6,28,52,57,\"')'\",true,\")\"],[7,1,7,30,76,0,\"expr\",false,\"data2 <- read_csv('data2.csv')\"],[7,1,7,5,62,64,\"SYMBOL\",true,\"data2\"],[7,1,7,5,64,76,\"expr\",false,\"data2\"],[7,7,7,8,63,76,\"LEFT_ASSIGN\",true,\"<-\"],[7,10,7,30,74,76,\"expr\",false,\"read_csv('data2.csv')\"],[7,10,7,17,65,67,\"SYMBOL_FUNCTION_CALL\",true,\"read_csv\"],[7,10,7,17,67,74,\"expr\",false,\"read_csv\"],[7,18,7,18,66,74,\"'('\",true,\"(\"],[7,19,7,29,68,70,\"STR_CONST\",true,\"'data2.csv'\"],[7,19,7,29,70,74,\"expr\",false,\"'data2.csv'\"],[7,30,7,30,69,74,\"')'\",true,\")\"],[9,1,9,17,98,0,\"expr\",false,\"m <- mean(data$x)\"],[9,1,9,1,81,83,\"SYMBOL\",true,\"m\"],[9,1,9,1,83,98,\"expr\",false,\"m\"],[9,3,9,4,82,98,\"LEFT_ASSIGN\",true,\"<-\"],[9,6,9,17,96,98,\"expr\",false,\"mean(data$x)\"],[9,6,9,9,84,86,\"SYMBOL_FUNCTION_CALL\",true,\"mean\"],[9,6,9,9,86,96,\"expr\",false,\"mean\"],[9,10,9,10,85,96,\"'('\",true,\"(\"],[9,11,9,16,91,96,\"expr\",false,\"data$x\"],[9,11,9,14,87,89,\"SYMBOL\",true,\"data\"],[9,11,9,14,89,91,\"expr\",false,\"data\"],[9,15,9,15,88,91,\"'$'\",true,\"$\"],[9,16,9,16,90,91,\"SYMBOL\",true,\"x\"],[9,17,9,17,92,96,\"')'\",true,\")\"],[10,1,10,8,110,0,\"expr\",false,\"print(m)\"],[10,1,10,5,101,103,\"SYMBOL_FUNCTION_CALL\",true,\"print\"],[10,1,10,5,103,110,\"expr\",false,\"print\"],[10,6,10,6,102,110,\"'('\",true,\"(\"],[10,7,10,7,104,106,\"SYMBOL\",true,\"m\"],[10,7,10,7,106,110,\"expr\",false,\"m\"],[10,8,10,8,105,110,\"')'\",true,\")\"],[12,1,14,20,158,0,\"expr\",false,\"data %>%\\n\\tggplot(aes(x = x, y = y)) +\\n\\tgeom_point()\"],[12,1,13,33,149,158,\"expr\",false,\"data %>%\\n\\tggplot(aes(x = x, y = y))\"],[12,1,12,4,116,118,\"SYMBOL\",true,\"data\"],[12,1,12,4,118,149,\"expr\",false,\"data\"],[12,6,12,8,117,149,\"SPECIAL\",true,\"%>%\"],[13,9,13,33,147,149,\"expr\",false,\"ggplot(aes(x = x, y = y))\"],[13,9,13,14,120,122,\"SYMBOL_FUNCTION_CALL\",true,\"ggplot\"],[13,9,13,14,122,147,\"expr\",false,\"ggplot\"],[13,15,13,15,121,147,\"'('\",true,\"(\"],[13,16,13,32,142,147,\"expr\",false,\"aes(x = x, y = y)\"],[13,16,13,18,123,125,\"SYMBOL_FUNCTION_CALL\",true,\"aes\"],[13,16,13,18,125,142,\"expr\",false,\"aes\"],[13,19,13,19,124,142,\"'('\",true,\"(\"],[13,20,13,20,126,142,\"SYMBOL_SUB\",true,\"x\"],[13,22,13,22,127,142,\"EQ_SUB\",true,\"=\"],[13,24,13,24,128,130,\"SYMBOL\",true,\"x\"],[13,24,13,24,130,142,\"expr\",false,\"x\"],[13,25,13,25,129,142,\"','\",true,\",\"],[13,27,13,27,134,142,\"SYMBOL_SUB\",true,\"y\"],[13,29,13,29,135,142,\"EQ_SUB\",true,\"=\"],[13,31,13,31,136,138,\"SYMBOL\",true,\"y\"],[13,31,13,31,138,142,\"expr\",false,\"y\"],[13,32,13,32,137,142,\"')'\",true,\")\"],[13,33,13,33,143,147,\"')'\",true,\")\"],[13,35,13,35,148,158,\"'+'\",true,\"+\"],[14,9,14,20,156,158,\"expr\",false,\"geom_point()\"],[14,9,14,18,151,153,\"SYMBOL_FUNCTION_CALL\",true,\"geom_point\"],[14,9,14,18,153,156,\"expr\",false,\"geom_point\"],[14,19,14,19,152,156,\"'('\",true,\"(\"],[14,20,14,20,154,156,\"')'\",true,\")\"],[16,1,16,22,184,0,\"expr\",false,\"plot(data2$x, data2$y)\"],[16,1,16,4,163,165,\"SYMBOL_FUNCTION_CALL\",true,\"plot\"],[16,1,16,4,165,184,\"expr\",false,\"plot\"],[16,5,16,5,164,184,\"'('\",true,\"(\"],[16,6,16,12,170,184,\"expr\",false,\"data2$x\"],[16,6,16,10,166,168,\"SYMBOL\",true,\"data2\"],[16,6,16,10,168,170,\"expr\",false,\"data2\"],[16,11,16,11,167,170,\"'$'\",true,\"$\"],[16,12,16,12,169,170,\"SYMBOL\",true,\"x\"],[16,13,16,13,171,184,\"','\",true,\",\"],[16,15,16,21,179,184,\"expr\",false,\"data2$y\"],[16,15,16,19,175,177,\"SYMBOL\",true,\"data2\"],[16,15,16,19,177,179,\"expr\",false,\"data2\"],[16,20,16,20,176,179,\"'$'\",true,\"$\"],[16,21,16,21,178,179,\"SYMBOL\",true,\"y\"],[16,22,16,22,180,184,\"')'\",true,\")\"],[17,1,17,24,209,0,\"expr\",false,\"points(data2$x, data2$y)\"],[17,1,17,6,188,190,\"SYMBOL_FUNCTION_CALL\",true,\"points\"],[17,1,17,6,190,209,\"expr\",false,\"points\"],[17,7,17,7,189,209,\"'('\",true,\"(\"],[17,8,17,14,195,209,\"expr\",false,\"data2$x\"],[17,8,17,12,191,193,\"SYMBOL\",true,\"data2\"],[17,8,17,12,193,195,\"expr\",false,\"data2\"],[17,13,17,13,192,195,\"'$'\",true,\"$\"],[17,14,17,14,194,195,\"SYMBOL\",true,\"x\"],[17,15,17,15,196,209,\"','\",true,\",\"],[17,17,17,23,204,209,\"expr\",false,\"data2$y\"],[17,17,17,21,200,202,\"SYMBOL\",true,\"data2\"],[17,17,17,21,202,204,\"expr\",false,\"data2\"],[17,22,17,22,201,204,\"'$'\",true,\"$\"],[17,23,17,23,203,204,\"SYMBOL\",true,\"y\"],[17,24,17,24,205,209,\"')'\",true,\")\"],[19,1,19,20,235,0,\"expr\",false,\"print(mean(data2$k))\"],[19,1,19,5,215,217,\"SYMBOL_FUNCTION_CALL\",true,\"print\"],[19,1,19,5,217,235,\"expr\",false,\"print\"],[19,6,19,6,216,235,\"'('\",true,\"(\"],[19,7,19,19,230,235,\"expr\",false,\"mean(data2$k)\"],[19,7,19,10,218,220,\"SYMBOL_FUNCTION_CALL\",true,\"mean\"],[19,7,19,10,220,230,\"expr\",false,\"mean\"],[19,11,19,11,219,230,\"'('\",true,\"(\"],[19,12,19,18,225,230,\"expr\",false,\"data2$k\"],[19,12,19,16,221,223,\"SYMBOL\",true,\"data2\"],[19,12,19,16,223,225,\"expr\",false,\"data2\"],[19,17,19,17,222,225,\"'$'\",true,\"$\"],[19,18,19,18,224,225,\"SYMBOL\",true,\"k\"],[19,19,19,19,226,230,\"')'\",true,\")\"],[19,20,19,20,231,235,\"')'\",true,\")\"]","filePath":"/tmp/tmp-5306-Nh4AK82sMyC5-.R"}],".meta":{}},"normalize":{"ast":{"type":"RProject","files":[{"root":{"type":"RExpressionList","children":[{"type":"RFunctionCall","named":true,"location":[1,1,1,7],"lexeme":"library","functionName":{"type":"RSymbol","location":[1,1,1,7],"content":"library","lexeme":"library","info":{"fullRange":[1,1,1,15],"adToks":[],"id":0,"parent":3,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-5306-Nh4AK82sMyC5-.R"}},"arguments":[{"type":"RArgument","location":[1,9,1,14],"lexeme":"ggplot","value":{"type":"RSymbol","location":[1,9,1,14],"content":"ggplot","lexeme":"ggplot","info":{"fullRange":[1,9,1,14],"adToks":[],"id":1,"parent":2,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-5306-Nh4AK82sMyC5-.R"}},"info":{"fullRange":[1,9,1,14],"adToks":[],"id":2,"parent":3,"nest":0,"file":"/tmp/tmp-5306-Nh4AK82sMyC5-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[1,1,1,15],"adToks":[],"id":3,"parent":90,"nest":0,"file":"/tmp/tmp-5306-Nh4AK82sMyC5-.R","index":0,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[2,1,2,7],"lexeme":"library","functionName":{"type":"RSymbol","location":[2,1,2,7],"content":"library","lexeme":"library","info":{"fullRange":[2,1,2,14],"adToks":[],"id":4,"parent":7,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-5306-Nh4AK82sMyC5-.R"}},"arguments":[{"type":"RArgument","location":[2,9,2,13],"lexeme":"dplyr","value":{"type":"RSymbol","location":[2,9,2,13],"content":"dplyr","lexeme":"dplyr","info":{"fullRange":[2,9,2,13],"adToks":[],"id":5,"parent":6,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-5306-Nh4AK82sMyC5-.R"}},"info":{"fullRange":[2,9,2,13],"adToks":[],"id":6,"parent":7,"nest":0,"file":"/tmp/tmp-5306-Nh4AK82sMyC5-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[2,1,2,14],"adToks":[],"id":7,"parent":90,"nest":0,"file":"/tmp/tmp-5306-Nh4AK82sMyC5-.R","index":1,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[3,1,3,7],"lexeme":"library","functionName":{"type":"RSymbol","location":[3,1,3,7],"content":"library","lexeme":"library","info":{"fullRange":[3,1,3,14],"adToks":[],"id":8,"parent":11,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-5306-Nh4AK82sMyC5-.R"}},"arguments":[{"type":"RArgument","location":[3,9,3,13],"lexeme":"readr","value":{"type":"RSymbol","location":[3,9,3,13],"content":"readr","lexeme":"readr","info":{"fullRange":[3,9,3,13],"adToks":[],"id":9,"parent":10,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-5306-Nh4AK82sMyC5-.R"}},"info":{"fullRange":[3,9,3,13],"adToks":[],"id":10,"parent":11,"nest":0,"file":"/tmp/tmp-5306-Nh4AK82sMyC5-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[3,1,3,14],"adToks":[],"id":11,"parent":90,"nest":0,"file":"/tmp/tmp-5306-Nh4AK82sMyC5-.R","index":2,"role":"el-c"}},{"type":"RBinaryOp","location":[6,6,6,7],"lhs":{"type":"RSymbol","location":[6,1,6,4],"content":"data","lexeme":"data","info":{"fullRange":[6,1,6,4],"adToks":[],"id":12,"parent":17,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-5306-Nh4AK82sMyC5-.R"}},"rhs":{"type":"RFunctionCall","named":true,"location":[6,9,6,16],"lexeme":"read_csv","functionName":{"type":"RSymbol","location":[6,9,6,16],"content":"read_csv","lexeme":"read_csv","info":{"fullRange":[6,9,6,28],"adToks":[],"id":13,"parent":16,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-5306-Nh4AK82sMyC5-.R"}},"arguments":[{"type":"RArgument","location":[6,18,6,27],"lexeme":"'data.csv'","value":{"type":"RString","location":[6,18,6,27],"content":{"str":"data.csv","quotes":"'"},"lexeme":"'data.csv'","info":{"fullRange":[6,18,6,27],"adToks":[],"id":14,"parent":15,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-5306-Nh4AK82sMyC5-.R"}},"info":{"fullRange":[6,18,6,27],"adToks":[],"id":15,"parent":16,"nest":0,"file":"/tmp/tmp-5306-Nh4AK82sMyC5-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[6,9,6,28],"adToks":[],"id":16,"parent":17,"nest":0,"file":"/tmp/tmp-5306-Nh4AK82sMyC5-.R","index":1,"role":"bin-r"}},"operator":"<-","lexeme":"<-","info":{"fullRange":[6,1,6,28],"adToks":[{"type":"RComment","location":[5,1,5,25],"lexeme":"# read data with read_csv","info":{"fullRange":[6,1,6,28],"adToks":[]}}],"id":17,"parent":90,"nest":0,"file":"/tmp/tmp-5306-Nh4AK82sMyC5-.R","index":3,"role":"el-c"}},{"type":"RBinaryOp","location":[7,7,7,8],"lhs":{"type":"RSymbol","location":[7,1,7,5],"content":"data2","lexeme":"data2","info":{"fullRange":[7,1,7,5],"adToks":[],"id":18,"parent":23,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-5306-Nh4AK82sMyC5-.R"}},"rhs":{"type":"RFunctionCall","named":true,"location":[7,10,7,17],"lexeme":"read_csv","functionName":{"type":"RSymbol","location":[7,10,7,17],"content":"read_csv","lexeme":"read_csv","info":{"fullRange":[7,10,7,30],"adToks":[],"id":19,"parent":22,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-5306-Nh4AK82sMyC5-.R"}},"arguments":[{"type":"RArgument","location":[7,19,7,29],"lexeme":"'data2.csv'","value":{"type":"RString","location":[7,19,7,29],"content":{"str":"data2.csv","quotes":"'"},"lexeme":"'data2.csv'","info":{"fullRange":[7,19,7,29],"adToks":[],"id":20,"parent":21,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-5306-Nh4AK82sMyC5-.R"}},"info":{"fullRange":[7,19,7,29],"adToks":[],"id":21,"parent":22,"nest":0,"file":"/tmp/tmp-5306-Nh4AK82sMyC5-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[7,10,7,30],"adToks":[],"id":22,"parent":23,"nest":0,"file":"/tmp/tmp-5306-Nh4AK82sMyC5-.R","index":1,"role":"bin-r"}},"operator":"<-","lexeme":"<-","info":{"fullRange":[7,1,7,30],"adToks":[],"id":23,"parent":90,"nest":0,"file":"/tmp/tmp-5306-Nh4AK82sMyC5-.R","index":4,"role":"el-c"}},{"type":"RBinaryOp","location":[9,3,9,4],"lhs":{"type":"RSymbol","location":[9,1,9,1],"content":"m","lexeme":"m","info":{"fullRange":[9,1,9,1],"adToks":[],"id":24,"parent":32,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-5306-Nh4AK82sMyC5-.R"}},"rhs":{"type":"RFunctionCall","named":true,"location":[9,6,9,9],"lexeme":"mean","functionName":{"type":"RSymbol","location":[9,6,9,9],"content":"mean","lexeme":"mean","info":{"fullRange":[9,6,9,17],"adToks":[],"id":25,"parent":31,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-5306-Nh4AK82sMyC5-.R"}},"arguments":[{"type":"RArgument","location":[9,11,9,16],"lexeme":"data$x","value":{"type":"RAccess","location":[9,15,9,15],"lexeme":"$","accessed":{"type":"RSymbol","location":[9,11,9,14],"content":"data","lexeme":"data","info":{"fullRange":[9,11,9,14],"adToks":[],"id":26,"parent":29,"role":"acc","index":0,"nest":0,"file":"/tmp/tmp-5306-Nh4AK82sMyC5-.R"}},"operator":"$","access":[{"type":"RArgument","location":[9,16,9,16],"lexeme":"x","value":{"type":"RSymbol","location":[9,16,9,16],"content":"x","lexeme":"x","info":{"fullRange":[9,16,9,16],"adToks":[],"id":27,"parent":28,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-5306-Nh4AK82sMyC5-.R"}},"info":{"fullRange":[9,16,9,16],"adToks":[],"id":28,"parent":29,"nest":0,"file":"/tmp/tmp-5306-Nh4AK82sMyC5-.R","index":1,"role":"idx-acc"}}],"info":{"fullRange":[9,11,9,16],"adToks":[],"id":29,"parent":30,"nest":0,"file":"/tmp/tmp-5306-Nh4AK82sMyC5-.R","index":0,"role":"arg-v"}},"info":{"fullRange":[9,11,9,16],"adToks":[],"id":30,"parent":31,"nest":0,"file":"/tmp/tmp-5306-Nh4AK82sMyC5-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[9,6,9,17],"adToks":[],"id":31,"parent":32,"nest":0,"file":"/tmp/tmp-5306-Nh4AK82sMyC5-.R","index":1,"role":"bin-r"}},"operator":"<-","lexeme":"<-","info":{"fullRange":[9,1,9,17],"adToks":[],"id":32,"parent":90,"nest":0,"file":"/tmp/tmp-5306-Nh4AK82sMyC5-.R","index":5,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[10,1,10,5],"lexeme":"print","functionName":{"type":"RSymbol","location":[10,1,10,5],"content":"print","lexeme":"print","info":{"fullRange":[10,1,10,8],"adToks":[],"id":33,"parent":36,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-5306-Nh4AK82sMyC5-.R"}},"arguments":[{"type":"RArgument","location":[10,7,10,7],"lexeme":"m","value":{"type":"RSymbol","location":[10,7,10,7],"content":"m","lexeme":"m","info":{"fullRange":[10,7,10,7],"adToks":[],"id":34,"parent":35,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-5306-Nh4AK82sMyC5-.R"}},"info":{"fullRange":[10,7,10,7],"adToks":[],"id":35,"parent":36,"nest":0,"file":"/tmp/tmp-5306-Nh4AK82sMyC5-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[10,1,10,8],"adToks":[],"id":36,"parent":90,"nest":0,"file":"/tmp/tmp-5306-Nh4AK82sMyC5-.R","index":6,"role":"el-c"}},{"type":"RBinaryOp","location":[13,35,13,35],"lhs":{"type":"RFunctionCall","named":true,"infixSpecial":true,"lexeme":"data %>%\n\tggplot(aes(x = x, y = y))","location":[12,6,12,8],"functionName":{"type":"RSymbol","location":[12,6,12,8],"lexeme":"%>%","content":"%>%","info":{"id":37,"parent":52,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-5306-Nh4AK82sMyC5-.R"}},"arguments":[{"type":"RArgument","location":[12,1,12,4],"value":{"type":"RSymbol","location":[12,1,12,4],"content":"data","lexeme":"data","info":{"fullRange":[12,1,12,4],"adToks":[],"id":38,"parent":39,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-5306-Nh4AK82sMyC5-.R"}},"lexeme":"data","info":{"id":39,"parent":52,"nest":0,"file":"/tmp/tmp-5306-Nh4AK82sMyC5-.R","index":1,"role":"call-arg"}},{"type":"RArgument","location":[13,9,13,14],"value":{"type":"RFunctionCall","named":true,"location":[13,9,13,14],"lexeme":"ggplot","functionName":{"type":"RSymbol","location":[13,9,13,14],"content":"ggplot","lexeme":"ggplot","info":{"fullRange":[13,9,13,33],"adToks":[],"id":40,"parent":50,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-5306-Nh4AK82sMyC5-.R"}},"arguments":[{"type":"RArgument","location":[13,16,13,32],"lexeme":"aes(x = x, y = y)","value":{"type":"RFunctionCall","named":true,"location":[13,16,13,18],"lexeme":"aes","functionName":{"type":"RSymbol","location":[13,16,13,18],"content":"aes","lexeme":"aes","info":{"fullRange":[13,16,13,32],"adToks":[],"id":41,"parent":48,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-5306-Nh4AK82sMyC5-.R"}},"arguments":[{"type":"RArgument","location":[13,20,13,20],"lexeme":"x","name":{"type":"RSymbol","location":[13,20,13,20],"content":"x","lexeme":"x","info":{"fullRange":[13,20,13,20],"adToks":[],"id":42,"parent":44,"role":"arg-n","index":0,"nest":0,"file":"/tmp/tmp-5306-Nh4AK82sMyC5-.R"}},"value":{"type":"RSymbol","location":[13,24,13,24],"content":"x","lexeme":"x","info":{"fullRange":[13,24,13,24],"adToks":[],"id":43,"parent":44,"role":"arg-v","index":1,"nest":0,"file":"/tmp/tmp-5306-Nh4AK82sMyC5-.R"}},"info":{"fullRange":[13,20,13,20],"adToks":[],"id":44,"parent":48,"nest":0,"file":"/tmp/tmp-5306-Nh4AK82sMyC5-.R","index":1,"role":"call-arg"}},{"type":"RArgument","location":[13,27,13,27],"lexeme":"y","name":{"type":"RSymbol","location":[13,27,13,27],"content":"y","lexeme":"y","info":{"fullRange":[13,27,13,27],"adToks":[],"id":45,"parent":47,"role":"arg-n","index":0,"nest":0,"file":"/tmp/tmp-5306-Nh4AK82sMyC5-.R"}},"value":{"type":"RSymbol","location":[13,31,13,31],"content":"y","lexeme":"y","info":{"fullRange":[13,31,13,31],"adToks":[],"id":46,"parent":47,"role":"arg-v","index":1,"nest":0,"file":"/tmp/tmp-5306-Nh4AK82sMyC5-.R"}},"info":{"fullRange":[13,27,13,27],"adToks":[],"id":47,"parent":48,"nest":0,"file":"/tmp/tmp-5306-Nh4AK82sMyC5-.R","index":2,"role":"call-arg"}}],"info":{"fullRange":[13,16,13,32],"adToks":[],"id":48,"parent":49,"nest":0,"file":"/tmp/tmp-5306-Nh4AK82sMyC5-.R","index":0,"role":"arg-v"}},"info":{"fullRange":[13,16,13,32],"adToks":[],"id":49,"parent":50,"nest":0,"file":"/tmp/tmp-5306-Nh4AK82sMyC5-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[13,9,13,33],"adToks":[],"id":50,"parent":51,"nest":0,"file":"/tmp/tmp-5306-Nh4AK82sMyC5-.R","index":0,"role":"arg-v"}},"lexeme":"ggplot","info":{"id":51,"parent":52,"nest":0,"file":"/tmp/tmp-5306-Nh4AK82sMyC5-.R","index":2,"role":"call-arg"}}],"info":{"adToks":[],"id":52,"parent":55,"nest":0,"file":"/tmp/tmp-5306-Nh4AK82sMyC5-.R","role":"bin-l"}},"rhs":{"type":"RFunctionCall","named":true,"location":[14,9,14,18],"lexeme":"geom_point","functionName":{"type":"RSymbol","location":[14,9,14,18],"content":"geom_point","lexeme":"geom_point","info":{"fullRange":[14,9,14,20],"adToks":[],"id":53,"parent":54,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-5306-Nh4AK82sMyC5-.R"}},"arguments":[],"info":{"fullRange":[14,9,14,20],"adToks":[],"id":54,"parent":55,"nest":0,"file":"/tmp/tmp-5306-Nh4AK82sMyC5-.R","index":1,"role":"bin-r"}},"operator":"+","lexeme":"+","info":{"fullRange":[12,1,14,20],"adToks":[],"id":55,"parent":90,"nest":0,"file":"/tmp/tmp-5306-Nh4AK82sMyC5-.R","index":7,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[16,1,16,4],"lexeme":"plot","functionName":{"type":"RSymbol","location":[16,1,16,4],"content":"plot","lexeme":"plot","info":{"fullRange":[16,1,16,22],"adToks":[],"id":56,"parent":67,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-5306-Nh4AK82sMyC5-.R"}},"arguments":[{"type":"RArgument","location":[16,6,16,12],"lexeme":"data2$x","value":{"type":"RAccess","location":[16,11,16,11],"lexeme":"$","accessed":{"type":"RSymbol","location":[16,6,16,10],"content":"data2","lexeme":"data2","info":{"fullRange":[16,6,16,10],"adToks":[],"id":57,"parent":60,"role":"acc","index":0,"nest":0,"fi
... [1030055 more characters cut, run the example to see the whole response]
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
                - _Returns the dataflow graph, on request with a simplified view on it and its clusters. There is no need to pass it multiple times!_ (object)
                    - **type** [required] _The type of the query._ (string)
                        Only allows: 'dataflow'
                    - **environments** [optional] _Whether to include the environments of the vertices and function definitions (default: true). They make up most of the answer, so leave them out if only the graph itself is of interest._ (boolean)
                    - **simplified** [optional] _Also return the graph reduced to definitions, uses, and calls, which is easier to read (default: false)._ (boolean)
                    - **clusters** [optional] _Also return the connected parts of the graph (default: false)._ (boolean)
                - _Either returns all function definitions alongside whether they are recursive, or just those matching the filters._ (object)
                    - **type** [required] _The type of the query._ (string)
                        Only allows: 'does-call'
                    - **queryId** [optional] _An optional unique identifier for this query, to identify it in the output._ (string)
                    - **call** [required] _The function from which calls are being made. This is a slicing criterion that resolves to a function definition node._ (string)
                    - **calls** [required] _The constraints on which functions are being called. This can be a combination of name-based or id-based constraints, combined with logical operators (and, or, one-of)._ (object)
                    - **expandLibraryInternals** [optional] _Expand a reached library/built-in leaf call into its internal callees via the signature database and match constraints against those too (default false)._ (boolean)
                - _Alias of @dataflow with {"simplified":true}._ (object)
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
                - _Alias of @normalized-ast, only its `idMap`._ (object)
                    - **type** [required] _The type of the query._ (string)
                        Only allows: 'id-map'
                - _The normalized AST query simply returns the normalized AST, there is no need to pass it multiple times!_ (object)
                    - **type** [required] _The type of the query._ (string)
                        Only allows: 'normalized-ast'
                - _Alias of @dataflow with {"clusters":true}._ (object)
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
                    - **from** [optional] _Keep only what lies on a path from these criteria to the `criteria` (a dice), which fixes the direction._ (array)
                    Valid item types:
                        - (string)
                    - **provenance** [optional] _Only follow the dataflow back: cheaper and coarser than a slice, as it neither tells the calls of a function apart nor follows into the functions called._ (boolean)
                    - **withinFunction** [optional] _With `provenance`, stop at the function definition the criterion is in._ (boolean)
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
                - _Alias of @static-slice with {"provenance":true,"noReconstruction":true}, for one `criterion`, only the ids, and `withinFunction` is called `restrictFdef`._ (object)
                    - **type** [required] _The type of the query._ (string)
                        Only allows: 'provenance'
                    - **criterion** [required] _The slicing criterion to use, the only one of the `criteria`._ (string)
                    - **restrictFdef** [optional] _With `provenance`, stop at the function definition the criterion is in._ (boolean)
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
                - _Returns what flowR knows about the function definitions of the program (recursion, higher-order functions, exceptions, properties, and what they ask of their calls), for all of them or just those matching the filter._ (object)
                    - **type** [required] _The type of the query._ (string)
                        Only allows: 'inspect-function'
                    - **report** [optional] _What to report about each function, everything if left out._ (array)
                    Valid item types:
                        - (string)
                            Only allows: 'recursive', 'higher-order', 'exceptions', 'props', 'guards'
                    - **filter** [optional] _If given, only function definitions that match one of the given slicing criteria are considered. Each criterion can be either `line:column`, `line@variable-name`, or `$id`, where the latter directly specifies the node id of the function definition to be considered._ (array)
                    Valid item types:
                        - [required] (string)
                    - **formals** [optional] _For `props` and `guards`, keep only what is said about the formals written as one of these names._ (array)
                    Valid item types:
                        - (string)
                    - **natives** [optional] _For `props` and `guards`, the native routines of the analyzed package (as the signature database records them), whose purity, concurrency, and contracts the calls to them inherit._ (array)
                    Valid item types:
                        - (object)
                    - **maxDepth** [optional] _For `props`, how far a value is followed back through names and calls when deciding what a formal stands for (default 6)._ (number)
                    - **only** [optional] _For `props`, infer only what the formals do, or only what the function itself does; both are inferred when this is left out._ (string)
                        Only allows: 'arguments', 'function'
                    - **props** [optional] _For `props`, keep only these properties, named as the ArgProp/CallProp/SemanticCallTag members they are._ (array)
                    Valid item types:
                        - (string)
                            Only allows: 'Forced', 'NoDefault', 'Alias', 'Value', 'Shape', 'Flag', 'Resource', 'Written', 'Nse', 'Callee', 'Presence', 'Bounds', 'Atomic', 'Handle', 'Lazy', 'Injectable', 'Deparsed', 'Optional', 'Required', 'Guarded', 'Pure', 'MayPure', 'Throws', 'Invisible', 'Generic', 'Method', 'Scope', 'NonDet', 'Ambient', 'Configures', 'Ffi', 'Lang', 'Strict', 'Concurrent', 'Primitive', 'Random', 'File', 'TempFile', 'Network', 'Process', 'User', 'Interactive', 'CommandLine', 'Glob', 'Graphics', 'Console', 'Database', 'Opens', 'Closes', 'Reads', 'Writes', 'Prints', 'Narrows', 'Edits', 'Statistics', 'Transforms', 'Deprecated', 'Eval', 'Html', 'JavaScript', 'LoadsPackage', 'AttachesPackage', 'ChecksPackage', 'DetachesPackage', 'Declares', 'Frames', 'AsksExistence', 'GetsIfPresent', 'ListsNames', 'ShowsValue', 'SetDifference', 'EndsDocument', 'RecordsPlot', 'SetsParentEnv', 'DrawsPoints', 'DrawsLines', 'DrawsBars', 'DrawsAreas', 'DrawsDistribution', 'DrawsTiles', 'DrawsPie', 'DrawsMap', 'DrawsText', 'MapsAesthetics', 'ArrangesPlots', 'BuildsTable', 'ContinuousScale', 'DiscreteScale'
                    - **kind** [optional] _For `guards`, keep only the conditions the function checks itself, or only those R checks for it._ (string)
                        Only allows: 'explicit', 'implicit'
                    - **onlyPure** [optional] _For `guards`, keep only the conditions failing before any side effect._ (boolean)
                    - **builtIns** [optional] _For `guards`, also state what these functions of R ask for, written `name` or `pkg::name`._ (array)
                    Valid item types:
                        - (string)
                - _Alias of @inspect-function with {"report":["exceptions"]}._ (object)
                    - **type** [required] _The type of the query._ (string)
                        Only allows: 'inspect-exception'
                    - **filter** [optional] _If given, only function definitions that match one of the given slicing criteria are considered. Each criterion can be either `line:column`, `line@variable-name`, or `$id`, where the latter directly specifies the node id of the function definition to be considered._ (array)
                    Valid item types:
                        - [required] (string)
                - _Alias of @inspect-function with {"report":["higher-order"]}._ (object)
                    - **type** [required] _The type of the query._ (string)
                        Only allows: 'inspect-higher-order'
                    - **filter** [optional] _If given, only function definitions that match one of the given slicing criteria are considered. Each criterion can be either `line:column`, `line@variable-name`, or `$id`, where the latter directly specifies the node id of the function definition to be considered._ (array)
                    Valid item types:
                        - [required] (string)
                - _Alias of @inspect-function with {"report":["recursive"]}._ (object)
                    - **type** [required] _The type of the query._ (string)
                        Only allows: 'inspect-recursion'
                    - **filter** [optional] _If given, only function definitions that match one of the given slicing criteria are considered. Each criterion can be either `line:column`, `line@variable-name`, or `$id`, where the latter directly specifies the node id of the function definition to be considered._ (array)
                    Valid item types:
                        - [required] (string)
                - _Alias of @inspect-function with {"report":["props"]}._ (object)
                    - **type** [required] _The type of the query._ (string)
                        Only allows: 'inspect-fn-props'
                    - **filter** [optional] _If given, only function definitions that match one of the given slicing criteria are considered. Each criterion can be either `line:column`, `line@variable-name`, or `$id`, where the latter directly specifies the node id of the function definition to be considered._ (array)
                    Valid item types:
                        - [required] (string)
                    - **natives** [optional] _For `props` and `guards`, the native routines of the analyzed package (as the signature database records them), whose purity, concurrency, and contracts the calls to them inherit._ (array)
                    Valid item types:
                        - (object)
                    - **maxDepth** [optional] _For `props`, how far a value is followed back through names and calls when deciding what a formal stands for (default 6)._ (number)
                    - **only** [optional] _For `props`, infer only what the formals do, or only what the function itself does; both are inferred when this is left out._ (string)
                        Only allows: 'arguments', 'function'
                    - **formals** [optional] _For `props` and `guards`, keep only what is said about the formals written as one of these names._ (array)
                    Valid item types:
                        - (string)
                    - **props** [optional] _For `props`, keep only these properties, named as the ArgProp/CallProp/SemanticCallTag members they are._ (array)
                    Valid item types:
                        - (string)
                            Only allows: 'Forced', 'NoDefault', 'Alias', 'Value', 'Shape', 'Flag', 'Resource', 'Written', 'Nse', 'Callee', 'Presence', 'Bounds', 'Atomic', 'Handle', 'Lazy', 'Injectable', 'Deparsed', 'Optional', 'Required', 'Guarded', 'Pure', 'MayPure', 'Throws', 'Invisible', 'Generic', 'Method', 'Scope', 'NonDet', 'Ambient', 'Configures', 'Ffi', 'Lang', 'Strict', 'Concurrent', 'Primitive', 'Random', 'File', 'TempFile', 'Network', 'Process', 'User', 'Interactive', 'CommandLine', 'Glob', 'Graphics', 'Console', 'Database', 'Opens', 'Closes', 'Reads', 'Writes', 'Prints', 'Narrows', 'Edits', 'Statistics', 'Transforms', 'Deprecated', 'Eval', 'Html', 'JavaScript', 'LoadsPackage', 'AttachesPackage', 'ChecksPackage', 'DetachesPackage', 'Declares', 'Frames', 'AsksExistence', 'GetsIfPresent', 'ListsNames', 'ShowsValue', 'SetDifference', 'EndsDocument', 'RecordsPlot', 'SetsParentEnv', 'DrawsPoints', 'DrawsLines', 'DrawsBars', 'DrawsAreas', 'DrawsDistribution', 'DrawsTiles', 'DrawsPie', 'DrawsMap', 'DrawsText', 'MapsAesthetics', 'ArrangesPlots', 'BuildsTable', 'ContinuousScale', 'DiscreteScale'
                - _Alias of @inspect-function with {"report":["guards"]}._ (object)
                    - **type** [required] _The type of the query._ (string)
                        Only allows: 'inspect-fn-guards'
                    - **filter** [optional] _If given, only function definitions that match one of the given slicing criteria are considered. Each criterion can be either `line:column`, `line@variable-name`, or `$id`, where the latter directly specifies the node id of the function definition to be considered._ (array)
                    Valid item types:
                        - [required] (string)
                    - **kind** [optional] _For `guards`, keep only the conditions the function checks itself, or only those R checks for it._ (string)
                        Only allows: 'explicit', 'implicit'
                    - **onlyPure** [optional] _For `guards`, keep only the conditions failing before any side effect._ (boolean)
                    - **formals** [optional] _For `props` and `guards`, keep only what is said about the formals written as one of these names._ (array)
                    Valid item types:
                        - (string)
                    - **builtIns** [optional] _For `guards`, also state what these functions of R ask for, written `name` or `pkg::name`._ (array)
                    Valid item types:
                        - (string)
                    - **natives** [optional] _For `props` and `guards`, the native routines of the analyzed package (as the signature database records them), whose purity, concurrency, and contracts the calls to them inherit._ (array)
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
                    - **origins** [optional] _Answer where the function comes from instead: every package exporting the name and the definitions flowR has built in (`--origins`)._ (boolean)
                    - **packages** [optional] _With `origins`, only consider these packages, every exporting package when omitted._ (array)
                    Valid item types:
                        - (string)
                - _Returns where the value of a node comes from, as the origins it reads from, or forward, where it lives on._ (object)
                    - **type** [required] _The type of the query._ (string)
                        Only allows: 'origin'
                    - **criterion** [required] _The slicing criterion of the node whose origin to find._ (string)
                    - **direction** [optional] _`backward` (default) asks where the value comes from, `forward` for its aliases, everything that later holds the same value._ (string)
                        Only allows: 'backward', 'forward'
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
                - _Alias of @static-slice, between `from` and its `criteria`, here called `to`._ (object)
                    - **type** [required] _The type of the query._ (string)
                        Only allows: 'dice'
                    - **from** [required] _Keep only what lies on a path from these criteria to the `criteria` (a dice), which fixes the direction._ (array)
                    Valid item types:
                        - (string)
                    - **to** [required] _The slicing criteria to use._ (array)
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
                - _Alias of @signature with {"origins":true}, for one `function`, here called `name`._ (object)
                    - **type** [required] _The type of the query._ (string)
                        Only allows: 'function-info'
                    - **name** [required] _The bare function/symbol name to look up._ (string)
                    - **packages** [optional] _With `origins`, only consider these packages, every exporting package when omitted._ (array)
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
                - _Alias of @origin with {"direction":"forward"}, for several elements at once, given as `criteria` (answered with locations) or as `id`._ (object)
                    - **type** [required] _The type of the query._ (string)
                        Only allows: 'aliases'
                    - **criteria** [optional] _The slicing criteria of the nodes we want to find the alias for, answered with locations._ (array)
                    Valid item types:
                        - (string)
                    - **id** [optional] _The NodeId of the nodes we want to find the alias for, answered with ids._ (array)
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
