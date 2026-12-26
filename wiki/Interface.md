_<span title="an overview of flowR's interface">Generated</span> from '[wiki-interface.ts](https://github.com/flowr-analysis/flowr/tree/main/src/documentation/wiki-interface.ts "src/documentation/wiki-interface.ts")' on 2026-12-26, 07:26:13 UTC (v2.17.23, R v4.6.2), do not edit directly._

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
Query: absint (11 ms)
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
Query: linter (14 ms)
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

To work with the <a href="https://github.com/flowr-analysis/flowr/tree/main/src/config.ts#L175"><code>FlowrConfig</code></a> you can use the provided helper objects alongside its methods like
<a href="https://github.com/flowr-analysis/flowr/tree/main/src/config.ts#L1064"><code><span title="Creates a new flowr config that has the updated values.">FlowrConfig::<b>amend</b></span></code></a>.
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
- <a href="https://github.com/flowr-analysis/flowr/wiki/Interface#configuring-flowr" title="Configuration Option (array): The default plugins to load when creating a new instance of FlowrAnalyzer">defaultPlugins</a> and <a href="https://github.com/flowr-analysis/flowr/wiki/Interface#configuring-flowr" title="Configuration Option (array): The plugins to load in REPL mode">repl.plugins</a>: the plugins to load for a new <a href="https://github.com/flowr-analysis/flowr/tree/main/src/project/flowr-analyzer.ts#L258"><code><span title="Central class for conducting analyses with FlowR. Use the FlowrAnalyzerBuilder to create a new instance. If you want the original pattern of creating a pipeline and running all steps, you can still do this with FlowrAnalyzer#runFull . To inspect the context of the analyzer, use FlowrAnalyzer#inspectContext (if you are a plugin and need to modify it, use FlowrAnalyzer#context instead).">FlowrAnalyzer</span></code></a> and in the REPL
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
        - **shareQueries** [optional] _Answer a query that several rules of a linter run ask only once, which keeps the results until the run ends._ (boolean)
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

Nowadays, instances of the <a href="https://github.com/flowr-analysis/flowr/tree/main/src/project/flowr-analyzer.ts#L258"><code><span title="Central class for conducting analyses with FlowR. Use the FlowrAnalyzerBuilder to create a new instance. If you want the original pattern of creating a pipeline and running all steps, you can still do this with FlowrAnalyzer#runFull . To inspect the context of the analyzer, use FlowrAnalyzer#inspectContext (if you are a plugin and need to modify it, use FlowrAnalyzer#context instead).">FlowrAnalyzer</span></code></a> should be used as central frontend to get analysis results from _flowR_.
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

For more information, please have a look at the [Analyzer](https://github.com/flowr-analysis/flowr/wiki/Analyzer) wiki page, which explains how to construct and use the <a href="https://github.com/flowr-analysis/flowr/tree/main/src/project/flowr-analyzer.ts#L258"><code><span title="Central class for conducting analyses with FlowR. Use the FlowrAnalyzerBuilder to create a new instance. If you want the original pattern of creating a pipeline and running all steps, you can still do this with FlowrAnalyzer#runFull . To inspect the context of the analyzer, use FlowrAnalyzer#inspectContext (if you are a plugin and need to modify it, use FlowrAnalyzer#context instead).">FlowrAnalyzer</span></code></a> in more detail.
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
{"type":"response-file-analysis","format":"json","id":"1","results":{"parse":{"files":[{"parsed":"[1,1,1,6,7,0,\"expr\",false,\"x <- 1\"],[1,1,1,1,1,3,\"SYMBOL\",true,\"x\"],[1,1,1,1,3,7,\"expr\",false,\"x\"],[1,3,1,4,2,7,\"LEFT_ASSIGN\",true,\"<-\"],[1,6,1,6,4,5,\"NUM_CONST\",true,\"1\"],[1,6,1,6,5,7,\"expr\",false,\"1\"],[2,1,2,5,16,0,\"expr\",false,\"x + 1\"],[2,1,2,1,10,12,\"SYMBOL\",true,\"x\"],[2,1,2,1,12,16,\"expr\",false,\"x\"],[2,3,2,3,11,16,\"'+'\",true,\"+\"],[2,5,2,5,13,14,\"NUM_CONST\",true,\"1\"],[2,5,2,5,14,16,\"expr\",false,\"1\"]","filePath":"/tmp/tmp-2550272-SQVAfgoN5ppc-.R"}],".meta":{}},"normalize":{"ast":{"type":"RProject","files":[{"root":{"type":"RExpressionList","children":[{"type":"RBinaryOp","location":[1,3,1,4],"lhs":{"type":"RSymbol","location":[1,1,1,1],"content":"x","lexeme":"x","info":{"fullRange":[1,1,1,1],"adToks":[],"id":0,"parent":2,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-2550272-SQVAfgoN5ppc-.R"}},"rhs":{"location":[1,6,1,6],"lexeme":"1","info":{"fullRange":[1,6,1,6],"adToks":[],"id":1,"parent":2,"role":"bin-r","index":1,"nest":0,"file":"/tmp/tmp-2550272-SQVAfgoN5ppc-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,1,1,6],"adToks":[],"id":2,"parent":6,"nest":0,"file":"/tmp/tmp-2550272-SQVAfgoN5ppc-.R","index":0,"role":"el-c"}},{"type":"RBinaryOp","location":[2,3,2,3],"lhs":{"type":"RSymbol","location":[2,1,2,1],"content":"x","lexeme":"x","info":{"fullRange":[2,1,2,1],"adToks":[],"id":3,"parent":5,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-2550272-SQVAfgoN5ppc-.R"}},"rhs":{"location":[2,5,2,5],"lexeme":"1","info":{"fullRange":[2,5,2,5],"adToks":[],"id":4,"parent":5,"role":"bin-r","index":1,"nest":0,"file":"/tmp/tmp-2550272-SQVAfgoN5ppc-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"operator":"+","lexeme":"+","info":{"fullRange":[2,1,2,5],"adToks":[],"id":5,"parent":6,"nest":0,"file":"/tmp/tmp-2550272-SQVAfgoN5ppc-.R","index":1,"role":"el-c"}}],"info":{"adToks":[],"id":6,"nest":0,"file":"/tmp/tmp-2550272-SQVAfgoN5ppc-.R","role":"root","index":0}},"filePath":"/tmp/tmp-2550272-SQVAfgoN5ppc-.R"}],"info":{"id":7}},".meta":{}},"dataflow":{"unknownReferences":[],"in":[{"nodeId":2,"name":"<-","type":2},{"nodeId":5,"name":"+","type":2}],"out":[{"nodeId":0,"name":"x","type":4,"definedAt":2,"value":[1]}],"environment":{"level":0,"current":{"id":118,"parent":"<BuiltInEnvironment>","memory":[["x",[{"nodeId":0,"name":"x","type":4,"definedAt":2,"value":[1]}]],["#sink:output",[{"nodeId":5,"name":"#sink:output","type":4,"definedAt":5,"cds":[]}]]],"globalEnv":true}},"graph":{"rootVertices":[1,0,2,3,4,5],"vertexInformation":[[1,{"tag":"value","id":1}],[0,{"tag":"vdef","id":0,"source":[1]}],[2,{"tag":"fcall","id":2,"name":"<-","onlyBuiltin":true,"args":[{"nodeId":0,"type":32},{"nodeId":1,"type":32}],"origin":["builtin:assign"]}],[3,{"tag":"use","id":3}],[4,{"tag":"value","id":4}],[5,{"tag":"fcall","id":5,"name":"+","onlyBuiltin":true,"args":[{"nodeId":3,"type":32},{"nodeId":4,"type":32}],"origin":["builtin:d"]}]],"edgeInformation":[[2,[[1,{"types":65}],[0,{"types":72}],["built-in:<-",{"types":5}],[3,{"types":4096}]]],[1,[[0,{"types":4096}]]],[0,[[2,{"types":4098}],[1,{"types":2}]]],[5,[[3,{"types":65}],[4,{"types":65}],["built-in:+",{"types":5}]]],[3,[[0,{"types":1}],[4,{"types":4096}]]],[4,[[5,{"types":4096}]]]],"_unknownSideEffects":[],"_ambientAccess":[[5,{"reads":["#options","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}]]},"entryPoint":2,"cfgEntry":1,"exitPoints":[{"type":0,"nodeId":5}],"hooks":[],".meta":{}}}}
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
{"id":"1","type":"error","fatal":false,"reason":"Error while analyzing file sample.R: GuardError: unable to parse R code (see the log for more information) for request {\"request\":\"text\",\"content\":\"x <-\"}}\n Report a Bug: https://github.com/flowr-analysis/flowr/issues/new?body=%3C!%2D%2D%20Please%20describe%20your%20issue%20in%20more%20detail%20below!%20%2D%2D%3E%0A%0A%0A%3C!%2D%2D%20Automatically%20generated%20issue%20metadata%2C%20please%20do%20not%20edit%20or%20delete%20content%20below%20this%20line%20%2D%2D%3E%0A%2D%2D%2D%0A%0AflowR%20version%3A%202.17.23%0Anode%20version%3A%20v26.15.0%0Anode%20arch%3A%20x64%0Anode%20platform%3A%20linux%0Amessage%3A%20%60unable%20to%20parse%20R%20code%20%28see%20the%20log%20for%20more%20information%29%20for%20request%20%7B%22request%22%3A%22text%22%2C%22content%22%3A%22x%20%3C%2D%22%7D%7D%60%0Astack%20trace%3A%0A%60%60%60%0A%20%20%20%20at%20guard%20%28%3C%3E%2Fsrc%2Futil%2Fassert.ts%3A127%3A9%29%0A%20%20%20%20at%20guardRetrievedOutput%20%28%3C%3E%2Fsrc%2Fr%2Dbridge%2Fretriever.ts%3A137%3A7%29%0A%20%20%20%20at%20%3C%3E%2Fsrc%2Fr%2Dbridge%2Fretriever.ts%3A106%3A4%0A%20%20%20%20at%20processTicksAndRejections%20%28node%3Ainternal%2Fprocess%2Ftask_queues%3A104%3A5%29%0A%20%20%20%20at%20async%20Object.parseRequests%20%5Bas%20processor%5D%20%28%3C%3E%2Fsrc%2Fr%2Dbridge%2Fparser.ts%3A112%3A19%29%0A%20%20%20%20at%20async%20PipelineExecutor.nextStep%20%28%3C%3E%2Fsrc%2Fcore%2Fpipeline%2Dexecutor.ts%3A173%3A25%29%0A%20%20%20%20at%20async%20FlowrAnalyzerCache.stepTapeUntil%20%28%3C%3E%2Fsrc%2Fproject%2Fcache%2Fflowr%2Danalyzer%2Dcache.ts%3A146%3A4%29%0A%60%60%60%0A%0A%2D%2D%2D%0A%09"}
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
{"type":"response-file-analysis","format":"json","id":"1","cfg":{"graph":{"roots":[0,1,2,6,5,7,8,12,11,13,14,15,16,17,18,19,23,25,27,29,30,31],"vtxInfos":[[0,[2,0]],[1,[2,1]],[2,[2,2]],[6,[2,6]],[5,[2,5]],[7,[1,7]],[8,[2,8]],[12,[2,12]],[11,[2,11]],[13,[1,13]],[14,[2,14]],[15,[1,15]],[16,[2,16]],[17,[2,17]],[18,[2,18]],[19,[2,19]],[23,[2,23]],[25,[1,25]],[27,[2,27]],[29,[1,29]],[30,[2,30]],[31,[1,31]]],"bbChildren":[],"edgeInfos":[[2,[[6,{"id":15,"when":true}],[12,{"id":15,"when":false}]]],[0,[[1,0]]],[1,[[2,0]]],[7,[[8,0]]],[6,[[5,0]]],[5,[[7,0]]],[8,[[15,0]]],[15,[[17,0]]],[13,[[14,0]]],[12,[[11,0]]],[11,[[13,0]]],[14,[[15,0]]],[19,[[16,0]]],[18,[[19,0]]],[17,[[18,0]]],[25,[[27,0]]],[23,[[25,0]]],[29,[[30,0]]],[27,[[29,0]]],[30,[[16,0]]],[16,[[31,{"id":31,"when":false}],[23,{"id":31,"when":true}]]]],"mayHaveBasicBlocks":false},"entryPoints":[0],"exitPoints":[31],"returns":[],"breaks":[],"nexts":[]},"results":{"parse":{"files":[{"parsed":"[1,1,1,42,38,0,\"expr\",false,\"if(unknown > 0) { x <- 2 } else { x <- 5 }\"],[1,1,1,2,1,38,\"IF\",true,\"if\"],[1,3,1,3,2,38,\"'('\",true,\"(\"],[1,4,1,14,9,38,\"expr\",false,\"unknown > 0\"],[1,4,1,10,3,5,\"SYMBOL\",true,\"unknown\"],[1,4,1,10,5,9,\"expr\",false,\"unknown\"],[1,12,1,12,4,9,\"GT\",true,\">\"],[1,14,1,14,6,7,\"NUM_CONST\",true,\"0\"],[1,14,1,14,7,9,\"expr\",false,\"0\"],[1,15,1,15,8,38,\"')'\",true,\")\"],[1,17,1,26,22,38,\"expr\",false,\"{ x <- 2 }\"],[1,17,1,17,12,22,\"'{'\",true,\"{\"],[1,19,1,24,19,22,\"expr\",false,\"x <- 2\"],[1,19,1,19,13,15,\"SYMBOL\",true,\"x\"],[1,19,1,19,15,19,\"expr\",false,\"x\"],[1,21,1,22,14,19,\"LEFT_ASSIGN\",true,\"<-\"],[1,24,1,24,16,17,\"NUM_CONST\",true,\"2\"],[1,24,1,24,17,19,\"expr\",false,\"2\"],[1,26,1,26,18,22,\"'}'\",true,\"}\"],[1,28,1,31,23,38,\"ELSE\",true,\"else\"],[1,33,1,42,35,38,\"expr\",false,\"{ x <- 5 }\"],[1,33,1,33,25,35,\"'{'\",true,\"{\"],[1,35,1,40,32,35,\"expr\",false,\"x <- 5\"],[1,35,1,35,26,28,\"SYMBOL\",true,\"x\"],[1,35,1,35,28,32,\"expr\",false,\"x\"],[1,37,1,38,27,32,\"LEFT_ASSIGN\",true,\"<-\"],[1,40,1,40,29,30,\"NUM_CONST\",true,\"5\"],[1,40,1,40,30,32,\"expr\",false,\"5\"],[1,42,1,42,31,35,\"'}'\",true,\"}\"],[2,1,2,36,84,0,\"expr\",false,\"for(i in 1:x) { print(x); print(i) }\"],[2,1,2,3,41,84,\"FOR\",true,\"for\"],[2,4,2,13,53,84,\"forcond\",false,\"(i in 1:x)\"],[2,4,2,4,42,53,\"'('\",true,\"(\"],[2,5,2,5,43,53,\"SYMBOL\",true,\"i\"],[2,7,2,8,44,53,\"IN\",true,\"in\"],[2,10,2,12,51,53,\"expr\",false,\"1:x\"],[2,10,2,10,45,46,\"NUM_CONST\",true,\"1\"],[2,10,2,10,46,51,\"expr\",false,\"1\"],[2,11,2,11,47,51,\"':'\",true,\":\"],[2,12,2,12,48,50,\"SYMBOL\",true,\"x\"],[2,12,2,12,50,51,\"expr\",false,\"x\"],[2,13,2,13,49,53,\"')'\",true,\")\"],[2,15,2,36,81,84,\"expr\",false,\"{ print(x); print(i) }\"],[2,15,2,15,54,81,\"'{'\",true,\"{\"],[2,17,2,24,64,81,\"expr\",false,\"print(x)\"],[2,17,2,21,55,57,\"SYMBOL_FUNCTION_CALL\",true,\"print\"],[2,17,2,21,57,64,\"expr\",false,\"print\"],[2,22,2,22,56,64,\"'('\",true,\"(\"],[2,23,2,23,58,60,\"SYMBOL\",true,\"x\"],[2,23,2,23,60,64,\"expr\",false,\"x\"],[2,24,2,24,59,64,\"')'\",true,\")\"],[2,25,2,25,65,81,\"';'\",true,\";\"],[2,27,2,34,77,81,\"expr\",false,\"print(i)\"],[2,27,2,31,68,70,\"SYMBOL_FUNCTION_CALL\",true,\"print\"],[2,27,2,31,70,77,\"expr\",false,\"print\"],[2,32,2,32,69,77,\"'('\",true,\"(\"],[2,33,2,33,71,73,\"SYMBOL\",true,\"i\"],[2,33,2,33,73,77,\"expr\",false,\"i\"],[2,34,2,34,72,77,\"')'\",true,\")\"],[2,36,2,36,78,81,\"'}'\",true,\"}\"]","filePath":"/tmp/tmp-2550272-8rUUdDxFpcQi-.R"}],".meta":{}},"normalize":{"ast":{"type":"RProject","files":[{"root":{"type":"RExpressionList","children":[{"type":"RIfThenElse","condition":{"type":"RBinaryOp","location":[1,12,1,12],"lhs":{"type":"RSymbol","location":[1,4,1,10],"content":"unknown","lexeme":"unknown","info":{"fullRange":[1,4,1,10],"adToks":[],"id":0,"parent":2,"role":"bin-l","index":0,"nest":1,"file":"/tmp/tmp-2550272-8rUUdDxFpcQi-.R"}},"rhs":{"location":[1,14,1,14],"lexeme":"0","info":{"fullRange":[1,14,1,14],"adToks":[],"id":1,"parent":2,"role":"bin-r","index":1,"nest":1,"file":"/tmp/tmp-2550272-8rUUdDxFpcQi-.R"},"type":"RNumber","content":{"num":0,"complexNumber":false,"markedAsInt":false}},"operator":">","lexeme":">","info":{"fullRange":[1,4,1,14],"adToks":[],"id":2,"parent":15,"nest":1,"file":"/tmp/tmp-2550272-8rUUdDxFpcQi-.R","role":"if-c"}},"then":{"type":"RExpressionList","children":[{"type":"RBinaryOp","location":[1,21,1,22],"lhs":{"type":"RSymbol","location":[1,19,1,19],"content":"x","lexeme":"x","info":{"fullRange":[1,19,1,19],"adToks":[],"id":5,"parent":7,"role":"bin-l","index":0,"nest":1,"file":"/tmp/tmp-2550272-8rUUdDxFpcQi-.R"}},"rhs":{"location":[1,24,1,24],"lexeme":"2","info":{"fullRange":[1,24,1,24],"adToks":[],"id":6,"parent":7,"role":"bin-r","index":1,"nest":1,"file":"/tmp/tmp-2550272-8rUUdDxFpcQi-.R"},"type":"RNumber","content":{"num":2,"complexNumber":false,"markedAsInt":false}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,19,1,24],"adToks":[],"id":7,"parent":8,"nest":1,"file":"/tmp/tmp-2550272-8rUUdDxFpcQi-.R","index":0,"role":"el-c"}}],"grouping":[{"type":"RSymbol","location":[1,17,1,17],"content":"{","lexeme":"{","info":{"fullRange":[1,17,1,26],"adToks":[],"id":3,"parent":8,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-2550272-8rUUdDxFpcQi-.R"}},{"type":"RSymbol","location":[1,26,1,26],"content":"}","lexeme":"}","info":{"fullRange":[1,17,1,26],"adToks":[],"id":4,"parent":8,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-2550272-8rUUdDxFpcQi-.R"}}],"info":{"adToks":[],"id":8,"parent":15,"nest":1,"file":"/tmp/tmp-2550272-8rUUdDxFpcQi-.R","index":1,"role":"if-then"}},"location":[1,1,1,2],"lexeme":"if","info":{"fullRange":[1,1,1,42],"adToks":[],"id":15,"parent":32,"nest":1,"file":"/tmp/tmp-2550272-8rUUdDxFpcQi-.R","index":0,"role":"el-c"},"otherwise":{"type":"RExpressionList","children":[{"type":"RBinaryOp","location":[1,37,1,38],"lhs":{"type":"RSymbol","location":[1,35,1,35],"content":"x","lexeme":"x","info":{"fullRange":[1,35,1,35],"adToks":[],"id":11,"parent":13,"role":"bin-l","index":0,"nest":1,"file":"/tmp/tmp-2550272-8rUUdDxFpcQi-.R"}},"rhs":{"location":[1,40,1,40],"lexeme":"5","info":{"fullRange":[1,40,1,40],"adToks":[],"id":12,"parent":13,"role":"bin-r","index":1,"nest":1,"file":"/tmp/tmp-2550272-8rUUdDxFpcQi-.R"},"type":"RNumber","content":{"num":5,"complexNumber":false,"markedAsInt":false}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,35,1,40],"adToks":[],"id":13,"parent":14,"nest":1,"file":"/tmp/tmp-2550272-8rUUdDxFpcQi-.R","index":0,"role":"el-c"}}],"grouping":[{"type":"RSymbol","location":[1,33,1,33],"content":"{","lexeme":"{","info":{"fullRange":[1,33,1,42],"adToks":[],"id":9,"parent":14,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-2550272-8rUUdDxFpcQi-.R"}},{"type":"RSymbol","location":[1,42,1,42],"content":"}","lexeme":"}","info":{"fullRange":[1,33,1,42],"adToks":[],"id":10,"parent":14,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-2550272-8rUUdDxFpcQi-.R"}}],"info":{"adToks":[],"id":14,"parent":15,"nest":1,"file":"/tmp/tmp-2550272-8rUUdDxFpcQi-.R","index":2,"role":"if-other"}}},{"type":"RForLoop","variable":{"type":"RSymbol","location":[2,5,2,5],"content":"i","lexeme":"i","info":{"adToks":[],"id":16,"parent":31,"role":"for-var","index":0,"nest":1,"file":"/tmp/tmp-2550272-8rUUdDxFpcQi-.R"}},"vector":{"type":"RBinaryOp","location":[2,11,2,11],"lhs":{"location":[2,10,2,10],"lexeme":"1","info":{"fullRange":[2,10,2,10],"adToks":[],"id":17,"parent":19,"role":"bin-l","index":0,"nest":1,"file":"/tmp/tmp-2550272-8rUUdDxFpcQi-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"rhs":{"type":"RSymbol","location":[2,12,2,12],"content":"x","lexeme":"x","info":{"fullRange":[2,12,2,12],"adToks":[],"id":18,"parent":19,"role":"bin-r","index":1,"nest":1,"file":"/tmp/tmp-2550272-8rUUdDxFpcQi-.R"}},"operator":":","lexeme":":","info":{"fullRange":[2,10,2,12],"adToks":[],"id":19,"parent":31,"nest":1,"file":"/tmp/tmp-2550272-8rUUdDxFpcQi-.R","index":1,"role":"for-vec"}},"body":{"type":"RExpressionList","children":[{"type":"RFunctionCall","named":true,"location":[2,17,2,21],"lexeme":"print","functionName":{"type":"RSymbol","location":[2,17,2,21],"content":"print","lexeme":"print","info":{"fullRange":[2,17,2,24],"adToks":[],"id":22,"parent":25,"role":"call-name","index":0,"nest":1,"file":"/tmp/tmp-2550272-8rUUdDxFpcQi-.R"}},"arguments":[{"type":"RArgument","location":[2,23,2,23],"lexeme":"x","value":{"type":"RSymbol","location":[2,23,2,23],"content":"x","lexeme":"x","info":{"fullRange":[2,23,2,23],"adToks":[],"id":23,"parent":24,"role":"arg-v","index":0,"nest":1,"file":"/tmp/tmp-2550272-8rUUdDxFpcQi-.R"}},"info":{"fullRange":[2,23,2,23],"adToks":[],"id":24,"parent":25,"nest":1,"file":"/tmp/tmp-2550272-8rUUdDxFpcQi-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[2,17,2,24],"adToks":[],"id":25,"parent":30,"nest":1,"file":"/tmp/tmp-2550272-8rUUdDxFpcQi-.R","index":0,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[2,27,2,31],"lexeme":"print","functionName":{"type":"RSymbol","location":[2,27,2,31],"content":"print","lexeme":"print","info":{"fullRange":[2,27,2,34],"adToks":[],"id":26,"parent":29,"role":"call-name","index":0,"nest":1,"file":"/tmp/tmp-2550272-8rUUdDxFpcQi-.R"}},"arguments":[{"type":"RArgument","location":[2,33,2,33],"lexeme":"i","value":{"type":"RSymbol","location":[2,33,2,33],"content":"i","lexeme":"i","info":{"fullRange":[2,33,2,33],"adToks":[],"id":27,"parent":28,"role":"arg-v","index":0,"nest":1,"file":"/tmp/tmp-2550272-8rUUdDxFpcQi-.R"}},"info":{"fullRange":[2,33,2,33],"adToks":[],"id":28,"parent":29,"nest":1,"file":"/tmp/tmp-2550272-8rUUdDxFpcQi-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[2,27,2,34],"adToks":[],"id":29,"parent":30,"nest":1,"file":"/tmp/tmp-2550272-8rUUdDxFpcQi-.R","index":1,"role":"el-c"}}],"grouping":[{"type":"RSymbol","location":[2,15,2,15],"content":"{","lexeme":"{","info":{"fullRange":[2,15,2,36],"adToks":[],"id":20,"parent":30,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-2550272-8rUUdDxFpcQi-.R"}},{"type":"RSymbol","location":[2,36,2,36],"content":"}","lexeme":"}","info":{"fullRange":[2,15,2,36],"adToks":[],"id":21,"parent":30,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-2550272-8rUUdDxFpcQi-.R"}}],"info":{"adToks":[],"id":30,"parent":31,"nest":1,"file":"/tmp/tmp-2550272-8rUUdDxFpcQi-.R","index":2,"role":"for-b"}},"lexeme":"for","info":{"fullRange":[2,1,2,36],"adToks":[],"id":31,"parent":32,"nest":1,"file":"/tmp/tmp-2550272-8rUUdDxFpcQi-.R","index":1,"role":"el-c"},"location":[2,1,2,3]}],"info":{"adToks":[],"id":32,"nest":0,"file":"/tmp/tmp-2550272-8rUUdDxFpcQi-.R","role":"root","index":0}},"filePath":"/tmp/tmp-2550272-8rUUdDxFpcQi-.R"}],"info":{"id":33}},".meta":{}},"dataflow":{"unknownReferences":[],"in":[{"nodeId":15,"name":"if","type":2},{"nodeId":0,"name":"unknown","type":1024},{"nodeId":2,"name":">","type":2},{"nodeId":7,"name":"<-","cds":[{"id":15,"when":true}],"type":2},{"nodeId":8,"name":"{","cds":[{"id":15,"when":true}],"type":2},{"nodeId":13,"name":"<-","cds":[{"id":15,"when":false}],"type":2},{"nodeId":14,"name":"{","cds":[{"id":15,"when":false}],"type":2},{"nodeId":31,"name":"for","type":2},{"nodeId":19,"name":":","type":2},{"nodeId":25,"name":"print","type":2},{"nodeId":29,"name":"print","type":2}],"out":[{"nodeId":5,"name":"x","type":4,"definedAt":7,"cds":[{"id":15,"when":true}],"value":[6]},{"nodeId":11,"name":"x","type":4,"definedAt":13,"cds":[{"id":15,"when":false}],"value":[12]},{"nodeId":16,"name":"i","type":1}],"environment":{"level":0,"current":{"id":148,"parent":"<BuiltInEnvironment>","memory":[["x",[{"nodeId":5,"name":"x","type":4,"definedAt":7,"cds":[{"id":15,"when":true}],"value":[6]},{"nodeId":11,"name":"x","type":4,"definedAt":13,"cds":[{"id":15,"when":false}],"value":[12]}]],["#sink:output",[{"nodeId":15,"name":"#sink:output","type":4,"definedAt":15,"cds":[]},{"nodeId":25,"name":"#sink:output","type":4,"definedAt":25,"cds":[]},{"nodeId":29,"name":"#sink:output","type":4,"definedAt":29,"cds":[]}]],["i",[{"nodeId":16,"name":"i","type":1,"definedAt":31,"value":[19],"iterated":true}]]],"globalEnv":true}},"graph":{"rootVertices":[0,1,2,6,5,7,8,12,11,13,14,15,16,17,18,19,23,25,27,29,30,31],"vertexInformation":[[0,{"tag":"use","id":0}],[1,{"tag":"value","id":1}],[2,{"tag":"fcall","id":2,"name":">","onlyBuiltin":true,"args":[{"nodeId":0,"type":32},{"nodeId":1,"type":32}],"origin":["builtin:d"]}],[6,{"tag":"value","id":6}],[5,{"tag":"vdef","id":5,"cds":[{"id":15,"when":true}],"source":[6]}],[7,{"tag":"fcall","id":7,"name":"<-","onlyBuiltin":true,"cds":[{"id":15,"when":true}],"args":[{"nodeId":5,"type":32},{"nodeId":6,"type":32}],"origin":["builtin:assign"]}],[8,{"tag":"fcall","id":8,"name":"{","onlyBuiltin":true,"cds":[{"id":15,"when":true}],"args":[{"nodeId":7,"type":32}],"origin":["builtin:el"]}],[12,{"tag":"value","id":12}],[11,{"tag":"vdef","id":11,"cds":[{"id":15,"when":false}],"source":[12]}],[13,{"tag":"fcall","id":13,"name":"<-","onlyBuiltin":true,"cds":[{"id":15,"when":false}],"args":[{"nodeId":11,"type":32},{"nodeId":12,"type":32}],"origin":["builtin:assign"]}],[14,{"tag":"fcall","id":14,"name":"{","onlyBuiltin":true,"cds":[{"id":15,"when":false}],"args":[{"nodeId":13,"type":32}],"origin":["builtin:el"]}],[15,{"tag":"fcall","id":15,"name":"if","onlyBuiltin":true,"args":[{"nodeId":2,"type":32},{"nodeId":8,"type":32},{"nodeId":14,"type":32}],"origin":["builtin:ite"]}],[16,{"tag":"vdef","id":16,"source":[19]}],[17,{"tag":"value","id":17}],[18,{"tag":"use","id":18}],[19,{"tag":"fcall","id":19,"name":":","onlyBuiltin":true,"args":[{"nodeId":17,"type":32},{"nodeId":18,"type":32}],"origin":["builtin:d"]}],[23,{"tag":"use","id":23,"cds":[{"id":31,"when":true}]}],[25,{"tag":"fcall","id":25,"name":"print","onlyBuiltin":true,"cds":[{"id":31,"when":true}],"args":[{"nodeId":23,"type":32}],"origin":["builtin:d"]}],[27,{"tag":"use","id":27,"cds":[{"id":31,"when":true}]}],[29,{"tag":"fcall","id":29,"name":"print","onlyBuiltin":true,"cds":[{"id":31,"when":true}],"args":[{"nodeId":27,"type":32}],"origin":["builtin:d"]}],[30,{"tag":"fcall","id":30,"name":"{","onlyBuiltin":true,"cds":[{"id":31,"when":true}],"args":[{"nodeId":25,"type":32},{"nodeId":29,"type":32}],"origin":["builtin:el"]}],[31,{"tag":"fcall","id":31,"name":"for","onlyBuiltin":true,"args":[{"nodeId":16,"type":32},{"nodeId":19,"type":32},{"nodeId":30,"type":32}],"origin":["builtin:fl"]}]],"edgeInformation":[[2,[[0,{"types":65}],[1,{"types":65}],[6,{"types":8192,"cd":{"id":15,"when":true}}],[12,{"types":8192,"cd":{"id":15,"when":false}}],["built-in:>",{"types":5}]]],[0,[[1,{"types":4096}]]],[1,[[2,{"types":4096}]]],[7,[[6,{"types":65}],[5,{"types":72}],["built-in:<-",{"types":5}],[8,{"types":4096}]]],[6,[[5,{"types":4096}]]],[5,[[7,{"types":4098}],[6,{"types":2}]]],[8,[[7,{"types":72}],["built-in:{",{"types":5}],[15,{"types":4096}]]],[15,[[8,{"types":72}],[14,{"types":72}],[2,{"types":65}],["built-in:if",{"types":5}],[17,{"types":4096}]]],[13,[[12,{"types":65}],[11,{"types":72}],["built-in:<-",{"types":5}],[14,{"types":4096}]]],[12,[[11,{"types":4096}]]],[11,[[13,{"types":4098}],[12,{"types":2}]]],[14,[[13,{"types":72}],["built-in:{",{"types":5}],[15,{"types":4096}]]],[19,[[17,{"types":65}],[18,{"types":65}],[16,{"types":4096}],["built-in::",{"types":5}]]],[18,[[5,{"types":1}],[11,{"types":1}],[19,{"types":4096}]]],[17,[[18,{"types":4096}]]],[25,[[23,{"types":73}],["built-in:print",{"types":5}],[27,{"types":4096}]]],[23,[[5,{"types":1}],[11,{"types":1}],[25,{"types":4096}]]],[29,[[27,{"types":73}],["built-in:print",{"types":5}],[30,{"types":4096}]]],[27,[[16,{"types":1}],[29,{"types":4096}]]],[30,[[25,{"types":64}],[29,{"types":72}],["built-in:{",{"types":5}],[16,{"types":4096}]]],[16,[[19,{"types":2}],[31,{"types":8194,"cd":{"id":31,"when":false}}],[23,{"types":8192,"cd":{"id":31,"when":true}}]]],[31,[[16,{"types":64}],[19,{"types":65}],[30,{"types":320}],["built-in:for",{"types":5}]]]],"_unknownSideEffects":[],"_ambientAccess":[[15,{"reads":["#options","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}],[25,{"reads":["#option:digits","#option:width","#option:max.print","#option:digits.secs","#option:useFancyQuotes","#option:scipen","#option:OutDec","#option:*","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}],[29,{"reads":["#options","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}]]},"entryPoint":15,"cfgEntry":0,"exitPoints":[{"type":0,"nodeId":31}],"hooks":[],".meta":{}}}}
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
{"type":"response-file-analysis","format":"compact","id":"1","cfg":"ᯡ࡙䂼ࢀܠ墠⹰ₛ⨢灓䤦栱䀭&℡ᤨ೨‶™堥樲Wؠ㰤䠧〬檧ᅎŢ尵礻ᬅᜲ╌⋈夥峴獊嗳䧊彬⢳ʰfጡ䊐Ōlဢ䲙獑җ㘱瞠傱▊祵ᄨ咸䕍ᖳ䮦嗵㢔ᤉ㛎άᜀג䀢㰠ተ噧0䨫րٔᓺ僪ö⅞ᐭ䬱怫熆㢀⃒*呋བ༲⻱拐挗笧䉬ᙇؠᗢϧ玑ᥙℋ⹌ṧܴ眱䋴  ","results":"ᯡࠣ䄬Ԁ朥ᢠ⹰ڀ■㚑䤦檲ⲐŒ≎ĸó⻀ᬵǸ吠拀ຨ㠠禥Ꮚᐰᨀ㢦瀠‣怫₱⧠ᝪ劭᫺⨡䲂ƴŔƄ¤ȄȠ峀˙憮牲凃㮓✾㸢䉧溔㤦⫋㗈L⨠ጳ౬怪ဣࠠ吡稠䄽ຠበเβ嫹籡㉮唦㴵᱀૦ᗨˈ඲â፼仂⃎晀吮㥳䰚呕睎⽟аⱊᔁ甥⏈兕ਦᬧ䲛敔Ⲱͳ敫玱畖Դ㎿Ⲏ㔊瀍吮❔ٕ垤柺㹃㻲䒦椾†犍倅㦩嬻䛈声←厯⩔ⵖ䏁᭸崹䰸㥍憅䱩玭፿ᯄ偬ₔଠH₶\"晠ȉᘠ᛬φᥒѪ勈報⌢ᆰ¼䲫ݰļ畈ೡɑ㥊䙠ǰjဠఌ傠㌚⸩だ䡰ዦ䏲栠໠ݒ⁮䖂啡-]䨯✨栠௡٠䀰ల更䂶3昡㩠㦉ᔦ娠⭘,㔖ⵄ瘯Ԡ䏶柕渗綄᳖ጻぐᨺ桕䲈߈䢮⦸ㄪΠฑ矏栭敦⇚Ȕ䲀ᅃ۔⌴溊屣ʊ⡥⣢⥘ખ彬瑞絀ɖ婐㛧㗻朐ᜭˈ䜓䭅㲿ࣻḼ໋ᇘ⊁劦嫝ᐭ䆠愅ࡑ匍⡼ᕤ౤◍U䒛䃊桲ᄦ採倶牠儨Ĭ堹ʽڬ䎽ᛁ噀㰲ࠜۖ٭翌㗄ಳᓣⳛᔅ岿ဵ䋈圵ዔ垴䪥唣䎷垍᷎剽㶥⟁ξ灝ࠨÁ䞡啝柅盝㞱埜䲟⊜⿛甝忏盀eさ䦨ଢǄࡔ㈴̃灱瑡劒ੌ羬㓠Ǔዢⲻᄄ岯᠅ʨ匴ኴ喴ૅ൬痎⇑厼ͳᛚ玲䂋偕⺉唓囃ዡ尫䮒檂֙瘨ߔ倻煁⤬Ө牲ʫ曅囕纴Å㚹ֱ㯗߼Ǟⶣ屹疔឵燜矒睰⊅嚝⾧珡ነೕЯ䢀嚪ౣ窘ྂ䙱䧢暞೒䑭䵃皚䡢窈඼Ƽà㈤ヂ吮匽沝㒌偓㖍ᛍ౼㷎̙݆䐽咈獭᭤皽㏜珃嶾Y猺烼㹮矻Ⱡ㉝╯࣊粕ⰲ侍敼൸事㷋ⱡ娬䨒㔼瀊⁒亣历䩢㶌潢Ά਻♾࣓ҕ䥂皙ཪ周甠ޝਗ਼Ⴢ憃ջं屿浠à保㓰攲䵤䶣㿘▦⦂ާ੤ઢṨ΢㎖䣦桡䣣೎ᷣ晡૓䒍䭂຅劓榸⪽溑㎚䌈Г璠⤡毐⨀竡岫ᭅ喫熑ѫ䦒㍫ᒆ⾒㥤⤡嬡⩊搿帛斋᫋洐ᡸ峸ᨆ⵿ᩡ烧⨶嵮䵢綁䧧塾᥶捱᣶厉⣳月徃ஒ棃徹⬕඘䶯ጏ癯㋺㡷䙸ػ礊弻䔆婅䗼橭⤂େ㇙ዅ䷲夺Ӻ墺ⓣ䣎⳽㩡హ᭴᪶公竁兔羹Ṁᒤš涠ޒ穖ó㹖儘᪒両ℎ㋐䚑刽ᗵ䛷䆹᠑Ħ䈤㍅⛒崱˰䷕凟〇䍏璆ℇ繎䀢⪺梌ᥓ瀵匠尧㽾勔瀍穤䏍ࠠ⸀崣დ審◀Wィ墅摰敩㒵䱢栤ᠭᵳඨƀㄬⵔࢬᬥÒⲹ‧祭ຠ䃂㤐䌕䵉懐䰩ラ⬰ڸ䊰ᤳ⋚史ⷁ穜נဠন䇸ነ#䦈硐栲宑䑤䓨⇄⁭ప湆䁻模໵Ⴠࣰ恂⠸㯂㭒ذᡂY䗝㠭≴㖡Ȭ⭀䰰䑥Ŵ㸩䩃䳑ᨷ∥䣰汔̰Ր棏⃌䬩愦䪲乤㥢֢礽κᥒ䒧熠ᠫ㓙Ƣၼ≐ᝰൂ̰⪲橫✡篦䦶䕙溡uᘘ傏煃⵬墓ࢉ䴼員ᐽ婃㔔⃤澱䘰䵫᢫ಡ⽎䂖Ḡ↬⺣犔䬘檪灮ᓈਢ恵ల瀢၆ᑀ乹擊≮⓴䰖坮燉ᜡᱷ堳ม՘䑶⩭帵ङ䦂ᱠ卉⛽擰֊pᖰↁ䪖扔ࡼၪ䛕僝䖁㋹䀨⭂漮˸Ⱂ⯤咴ᄍ妢¡嶨洪䦢吠䊩ڠ䒸憶Łᘺ桄ᥩᬤ䊛㙶㊩㙀䋩¶ɹ࿾⋁⋓㹽ٟ⠧紊摌ᡳÀ埤䒺桰ಢ祹奢䌲火䳔䩫᱉ᘈ㋍ଅ㼷㱲哊廅⵰å䁆†௣㖪峋㶹䍋ࣲ䞪卒埀檫䢕㰬痦䜋暨䪂䒵䥲Ӊ⫭媛⊼Ⱛ╼ᄠ㺧,⾴⥀咮ド⋱⨙ॶ琦䀫ࡆ榤⃴䆑唚笵⪫ⵥၹ氤廊㶳⪩ݴ〾囚ᆋ报⣪䝲ą庵‫櫕␢ᮓ㙳்ྖኰ筽圅Ⅰ㷂沢䏉犤璠⧊㫌ࠕ橮畁據痛橛㟶型城悌冕❉剰ೊ匠ሸ䁹⃔⑝倪敂㋪⎠य嵴䇪⠣䫇᱑⌱ጒ䰧狴殱䊥∕堫᧜⬞㝗▎ᔺ殷˨⥥囷ᘐ墪玪ர晰ㅶᒁ氿䪺樭Ᏻ噠ᓆ⃉⚵榜෩ፉ㋖⧺๵䫾栛䧁窥␬㍷斆吻暼ⶵ籒㖽巺⣋檮ₖ疊⚁䦍滒潕᧵㔵䮋௙㫴⸗垄皚看঵ᰕϸࡧ屫⟔᫨払洤ͦ䰎䂌偭ᙐ͉崚槃䝞ⱶ繵㭡恈᜝⯣楔嵢㝇㢟䟋㴬䓶䱖䒺稞ᨓ旵渞㈶搭狢槖剺䱎嘪伙ᮽ歶ᷪ㤋⪄㯴篲㞈亶幻⼝Ṵ揲ง埉៚穄᜗潩ㅞ䰋⦯欝´౑㞆沑朌ˎ˃Ꮰ笻痫↰⬃0樠জۘ爭崏๶宏⪊Ᵽ㹘㖐嶈ࣚ寑ㆍ斖ుⶲ瀋惴㌡䙦ᒂᦃ㺵㝍໒盱穦ᬖ湻㎠ㄇ䂄㞼箯曬๥箍秓⭵㣒⼝塛ኛ栞穏㭴ᑉ䂃媲巳㝱収䟺अᝈ┍ࣩྲ庆ⵜ敜㍑㏑嶇ো图碍怨园殾㴗῭缂洰灪㊆ᛵㄍ⭷䔍橞欐岇㿜朠筆洘ဋ➽ይఅ橾␉榧䳘叹㚯ጃ㭔繏筮促䆽Ḃᴭ௵㵗咸矞枺瘗狻⽺㠌䙮思犛殴狉廆㙼筕▀ᕩ簹ⶽ峣呝尌纪珇ڰ榿儁൵椽揫廛橘旬徖忡䝙㦭᎗ⴡ戧⛏宻媐宎灎儎♥慍䗰眍䂽ᛶ㣍墔厪癷䬅ར普䫾䲃䢛᷐缭粙ฆ㌺嚞᭩竿泥ᵳ叙熷炇㗜ⶰ砇䌌㿱㎾殜ⶩ塘䗃墿䂑ⷥ㡿䦒⸵穼㌃ᆅ煡旝橷撛涕硎฀᭑瑝؍》捌㗧櫄ᛚ㝪廷᜕砛盼仦ᔭ堜娠ˇහ洮⵸ࡑ叄唉浞㡖ⶤᕝ枦澒⋏崖瀎ϔߟᶣ楶ᜑ揅ᗽ楦✲䞽済椖ԑ㶲㲍或䪔熰粞欎ℕ័䵯櫎䓒៖㴤櫞帗仛ਁ潾䒐ᖧ喋擡Ḩ段糐ᘺ㲓ᕁ᳛机᭓ႇ籈ᡞ濔枨紫❡ᚖ䎺϶搶⺖滈ᶙ攡ጓ⢌ⴸሮ昬澹⷗桶占炞緧╾䜑ᾶ甤ẞ帯ᗓ㷕浶穥忝Ⱝ愞掕㗋緭懶ထ痜䐍榒䞔⡤˓愮ᠭⷑ㰰ᰶ累涱炰ቾᄯ㢋㷨殡⯒冣ᔨᄖ⟒狎⦄ሱ唒㧈৉洎䠮឴ⵇ淁稕ᡲ緧掾㪮墜屠෡术⎣䏷旱▔殶ᶬ殮卒䚴䉩氱ᔓ➥⏈ᓁཕྭ≷摎૴憶䌇扼ؓ桢扺ỡ㖩f籅溁Г▵䎅柞皭塰䎯榁įⱽ䍏朁沕㎷䈺撎⠑ᮺ瓭憎忱ᒄ扠携—渿籠ͨ‭㳛攰☡⪮䑿涂ᜡ繐⑼ፔኡᒨ梓≐ᢆಮ恶⎂᤾㲩䞱̪ᢾ㊓䡹⍞浑䢩曔Ꮇ淑▭汮痤湎㺖剻Ή᪑丨璁籷░縮ᢈ崚ᵾƮ徸䉦᧾䭖䢏㵸民㉬䊐紆዁琯偱䎫櫑紕梃ᐔ᭱ᶭ⪃⍽ʶଯ灬山ⅾଯ⯗ኪ揁㮬Ớ⌾ᯎ㫑㱣甜ጞ俴қ粞἖剫寕עᄩ䪭䪂ӽ欩咨⊊⎲ᢩ㑬዆͑ᙁक撍渑ၱሮᒑ፪ᕑᥩ傟却ᡎ㌓剦揵ᗑ᙮晻ᐗ槱卮垯⋯橹䜔ઈ䉬滾䤫ઘ拽ၞ⨨剫帉潉晬⩴綵᭞紕晫͓ᮾ滭璂綕ᗞ⎩澱㏮᧩ఓ炙刺ᦑŮ婮岊柎漯忋掿⼑ϴ籰⊻ᘞ羫仏縄ᦈ#檢⯱厃璹䕤㠍䰈೴⛢塓ྼ䃋ヂ⍲ૌ崓宧孃㢷೚ᡆ⦭␼䳉♰㵝怹ⓛ枦モ䄋攚⚮␒㒸ⳃ◫丼㎲為秡⵽㦁䌊敦㛒ሺᢦ攗䊃溺䳿⟆⠤ᶽˌ柈⥃㶵䊽♁⃒瑸炳ࠌⲓܱ㤋䘺㋵⡵ឞ⟸㬃౸峊斞〽伳热束䐂ĵ磋㩪Ⲫ缵瓰ѱ㚂ᦳҤᦦ⨓ᮆ䎍ᛞ㌵⠼抨撂㈂ឋ糸擱幒爌⃀ᕆ⿜⦾⣔柉㣪み⣻䒑㗫㑴唃⒒㋳㴬ዖᘌに眹೓ᜬ⻒䑼✲᠎┓恵ԅՔⷔ䡺抵䑑⡊؀撡摊ⷪ㏂᳭䘊⊒㱶椂叁㯃Ż棪暥㓪⮹烕柺⧌漿焇⟩㒪Ј㳡娢┒†rུ⽕桷侪忄㽁稚ຜ剧ᅟ▉࢘僤灇শ⺯4泐䧠⢒栴ᑃỗ䷀乷㳖Թ⭴癶㭗ᕳ䭢羶ダ瘇⯢硵寰䗂亪䲤䃉◲䭲盷孉ᖐㅪ勅勆嫺䴒纅㭍㸶倚慷㣀楅⠲啵杅⼌⤪嗆曃憲⣼䏅᫉榏眘号嫅┱ૺ搴盞祺⨬溴緥祸㊺橧໡ඹব縥煙㘌呬佊ᓙ姣Ⳃ䁖狏奬⾆廷䯿䕼୊姄懘ᕰ涐塵曜ℤ犪瞚ờ㗯⬢祆燍奴⤚䆤秆㩟ⱨ䙷筜໛⨼偔ᝋᖆ௳㻇勴疰槢祴祋⵷⼲丛櫊╈櫼獷凁◩玶砙ཋ唾䳂ུ椿嗯Ⴛᡆ哆禘棲䅔㷨䵻㑠楖䍂䶿䫆噄槆癶⿆粙泉䶎榆䋔⃉ⷼ毶嵆໇ⷧ⭶姗秜瘅䪐䣕ᯬⷿ䷚擗滚ⴲ䳮怚姅敨ᛂ牴壛疘ㅴ䢶ළⶺ䶄忷篓䗦橊硖䯈啵棎汕⯚痕⩦懚᷆╛䮲弆㇀秸滜殇⩀ᦤ浆䓷ᕜ䷄泆䶗⧂旔瀜沘᧝ᶍ⦎皔ዟൔ⿮杗绕䆠梦妖䓉ี⣌䗗穖淢䲪䎗䕎綑⢞䣷寀㶫๢紶绎׺溡執݌縨⦐䧔久ևൊ禖翀涓氡淅濩㶭⪖婔嵃ි澊攰ŀ㹅ᄬᥨ⩪uᒆ⦩橢扭ᛪᅁ婷檰ጉ㰠ˏ勈គᬯٹ㊤嘩᣸吽㑷↹ញ晠䋉őშ䙱rᶽණ噪ቻ᠁⻪ⴿ㋝䍱ƛ⹴猇ድম湲椗አᆙṲ⪡泜硆寍痃⿾磷৚ᶳ⮜瓶俆嗕滤䈹罅᷷歮珻泙丗溒䮭珕凣歡簔介Ќ䥌耕䭏ϓ浩墴ᏈΗ⩇⎕䂛浍䱶畦㳩䧯消䢇勛乃欒纔ோ䷀汽ԕኆ愢歩嗗⪀䏹ᩁ笄䢑纄ᶲ䭷埊䎻欣㜗ઊ䨃猺籤㲓ⵋ๞熶攫Ⳟ灬॑䴥ὂ䢖珁ᎊ涞䵬抋⦜⻡斛㿚ൗึ景⫋⹗⢶䞙犔ϑⱉ玮䏙ⶅᴎ䠖⪞϶殞愄⪟㎈Ᲊ燥㒳絳櫙秬ႆ淽ᵼ巄ᷔ䍋澝ᬖ嵃㷁ু柗᭄〮瀥ۂΌ毾䒔࿖㏳ⶮ䨗揌綩棞犕ᛄᏖ⬩䚗䡙玘宎滬忏帑ᰙ凮杤獿殦䁴㪘ග廎微㉄⤯᲌䩍ᦊᏏ᪡篮㻋巽䣶箵祃䯚瀙筌૜㦀浖䭯❗̢峎硎䗄⮖涥牗憛㦨娹牌䚔ᅻ榙们才捓᪮峬篁㌠橹倄嚚䰙ॺ䛭ẋ㍛油䟬㧒௟᭵坎糅፧瞉約㳈Ⱃ瀑壍䙆ᖲ娭䓮ዎ⯊毉䲕⪕λඅ竌纀獠岼滌炌琜徭旮掋ጴ媘緗䶟匨岝቎⢂Ꮘ堻ᠣཐ區Р癍χ൙淾収ঝ揎奅䟏忋氓Ⱙ拵綆縔峹厶廆⭥往屮ஓ䭣湙牭媈┦壩嶏⺐㇩帡磍厖歲孽準䪖句婵絬⎘巙壵庅䮘喳漂甗劏䥽ᢍ佬᫅家宍痌㮙嶖嬹䏎䞓☃妕庴䍚㮔ල䁬囨ፔ役渖Ε㯻ᶣ氎抜ᬧ᣽漏㦟㰚姍晴Ą歙῎昌旓字寣䋻澐珄㪝䁏㞒ᯄ㿪䠍㖉博寽歬⤈⵴㩕烌溁㵭尉揆څ测尋ݴ箋渉嘤䃵⛩揬庩䅎恒ᶨ㦮爼ᕕݩ桀疵ឈ儬奄䚌䞄ᰒ夞圍獄䟐ᭃ熄྇絧思碽᎔⬷嵭䌾℉䟡嫭䐍㦃䠏婚祭㦚厠怃灎磅枚嫍䗶㪋枤ᦥ焮籕ඒ㣁毖ᦘ⪁ฮ偽Έ㛮嬗ㅍᄛ掑桃Ώ᚞㯋᳣怷ជݏ⺃吶䎏㍤㵵䄽⎏䶞⩫䴖残䥫仩䄵椏杭毫渽ଝ痹尾玽䌄孽㲫似ஏ䝼⠳昭ԑᝢ堻墼侞ච㽫潮㌀㏋漣湽ⴏ熈崊䙏佐㮮᱋暏ଚǅ㾠祼ഒ垄廋䴾欝ܫ孓桬ⴁ⠒溵描㤛᤮㢫筽征ជ》怏楚䞲㽝湯䜘ྻ⧓災夞㝝濭厥᜚࿥庫曏圎ៀ娝碾眛؛㹕牜ⓚ❇㶍漄涑䠙㿕嚿垌㯚㩅攌⬐昏䴕䣿㶎埞堧嵍ș址緝縿ᜂ྽㬃睾䤚ᮎ㢥䦍ሌ筞㵧焷紒㝍㺻寬䌝䟘缙漽∎枩ᾷ嫽䟛⮻㶧秔標ស梗瞾䶃៲ⴣ獜℗⾖盛犼㆏嘊㤠焎ῌᵳᶛ籇弋搜稑祌缘⾟㿋挎Ȉ䧷廓䢞ฎ⾷⦝泞壙⽂㣙扞匈⾕濙婞☃ဉ綵䚞勘澺湇掼瞙栕穏⠏᪋㞵姻䉟⨈㠕姃倽憄߮槫穜ଘᾰ᧳履䬗伿㺯啿兎侴娕榾叜⽉綇哽ἔᾤ糽旝万ᯥ寯籜㴏㝝絝僆䜔忺碻旽瘓㼦继䶞˯༩塇秜䯓䝶紽㤖Ԏ潆䳇䉟㓤⿁溕⦺捇ᙼ林䧼彅ᶛ㕳基羋沃䗆什磫扷㰼吗槪ἠ礶㙏䴮㰪䘂忊欁ᠥ暿㤝ฐにᾂ᳨਒城᣺倊垪⻮竁抻ᘝ椒ᓳཙ⒰ふ如嬛ᖏʢ幙祊⳿ᇔ怑寤ஏ汵盍呮漚杋➦廎笽漏ᄝ⵲䁝侄Ό瞵᪆琤䧉䁱䪢磵漿ḣ䰕勰䃫ᴼ嗟嶡⸙怆旂漜ޏ擏ഢሬ㯿̀̃煏廒ߋ〆ぴ廍㢐᭗భန桹羀啿矿䩎嗘尋௙㜍篻杠撢ؔQ䄈Ⱡ஗妚ྛ宁㮷䄾棽昞㴬ᶦ昲劊䡤㈹Φ暳㢈⡺䔊ᰐ揲⭩䡆ࣰ㉅䠺⌻ᲄᔣ箅儬䙎䇨梂⊭䩐㑑`׌⍹௰活㙧冯䓖ြ䲃෨晒岪ホ䢲⇑刄䄚熆偻⹏㧀᜗㔜㨨௦㬼ɬ珆壡û厁徥䇵稇丷ᆔȮ癰置綯皰㜪☦紂悙㺌ٷ櫧ᎼĨ玤潡Ɫ஻喪ℤํ㞦溂Ѷ挰䲢丮ỶႩᴄ಍吡䚙刾㮨绊ݫ滀旹却὾㍯巐࿰⺖ԛ瀰㢖๧޸᥿㯢朩塁徐㶓炐㽞≛嘎㾤⩺碘᫠䰼ⲗ䱤䣥Ⲙ৬䮺㙧痂義Ạ䖳湀畂欑㡁㼸≲ࣕ䥡憻堈叏幐ґ䦫ዢ䠮≕キϣ睻ᴱ睺ㄷ傋䇘Ԅ⢿ᣜ☪㉃佐㴵瓯态㼧ႋ暯᚝㣼ᥧᷣ䈱恙䃦⎾ຄ⬾湧嗁撄ḷ׸ᓿ㟢粩ࡈघ嶜僇䇾⪙↌窐䙪ዯㄣ䩶䇸梴˶༇䊖థ࿅呮懸䜊ᆧኝⰓ⵺⤏Е炟咱厛㴵ち繴䔿楧ɣႩ㯶䝫綽ౄ⃑㰙Ⰴⲛᅯ禜ႍ࿣縬࡜ᄁωá報梥耊ౠȁ䘗撗〽㊐䁘㽈΅ॳ幱Ǹဴᷘ晇ь⧀䛣⦨扖㽏帇皤㠎䌧瘵䎳⺭䑷橠䕃䖫穜䣳⍉໔㚡づ䌴䯍ㄷ篘ᾳூ঩㉃嵒换甔㴁並㺅瑠ᄡ䐪ረ焃Ⴈ㹑᭔嶲ࡰ㕁棥㸃㿇匑䓌ᴗ⫃欨䟳ピ揗૤❱㶥⿄㱤幇䓜ᚘ瘂ឬ癖惏搌ො㇡巛⬶ѳ爔䖭攐䄳⺭硔烖挢ऌ㞱⯦⸳撐∞䠖ḟⷝ䆪兔㣧捀䲬ㅡ爻ᐲ㲔ȓ䒭䛇㷽Ͳ⩇惫ɰ乬℮洤サ䂖凂䠎ៈ幂硫⿶ᣂ⊨伂㨖䨧伵㡥㇖䕨ᙘ亳瑯噕磆᏿ஔ⪡㙆㸷⿅熛笜ᏸ繜籨७彿糡ㄼ㜁孇ℿ濓㙳䕺椠璲䢮⥕捴Ᏽಯ卩崤㌽䉵ᙦйី冲䶭⹝梯糜伌㋩䩅Թ⪨军䟹ጘ揬乪ⅆ㝶Ꮨྌ⏩剅㢳瑿懝䘡ῤ梢䆭痤ᣐቤ䢢⥁煄悹ቴ凹▄᠏၄瞒⹁睑縑㌇办෤㒵屶䧉◹Ꭸ䈃㡬㗿Ӵ綮ไ㗩带ே籥庡◾ᆥ㠳㒩噢哉㓊仺㣩㚉帷婧儭⠍ᗨ䏲晩䗴佈䌢䨊㼑⼚䊴ᓘ⦀ڽ攴䴂ㅬ⅙⤄፱௳冉䵦ソ劙⦋☉ᆴ曳ٮ篴磹剌一ㄦ୥㠺֩榶楶᠔䗲渪嵂⬻劒䶘㖱埅玁抏৭➱ᰈ卲ᄨ絋笰ኢ上㤞ᩇ渰ᩣḲ➅敄奒捫䩎⒠簴䣳刎峅暶䑲⥫Ⓟኧ⻣楬ṙೌ危䱂㴹扇盎㑽⧘朩ሴ梳ຬ㱁墡㍵䮎弉ಆẾ抃⧐榖ᦈ幵ṫ癟撿粤䥊ぶ珅⍀ٴ㇣ⓦ᪬検⮭济ݕዔ഑奉涥方䱮ঋ᥋ᑠ䫓䱩⥛播㋺仦䀑⇤活綧ᦤ栁⦔䠭⓯晍ಳ㍉䭖Ⰶ䮆榰⩭妼䒣⤰䭓䧮絔瓞卽䧔䊑Ț⊶ϔ⤢擩‏῕ય୏洐琣䡺⡙ᦄ䎴㏜奫穋​ł䛩䝋Ⲡጳ䩚㬁唅派亍普䙙ᅜ玲Ɑ㙞咫㎾仯䗉ὅ⶷牠煽❺ᵼ繒㙫歂ᢾ㊦䰆⒉澆抸Ɽ繲柁ၜ䲝徕ⵋ᤟尨ౘ㖙᫅➻忉㇁ѱṧ▃⊔獁棬掷仚❙掇⊊㚚妻柙᦬䯲ׯ敞泣珩燶₹琇䜵ʄ爀ܣῬ互淩摒䑲䨒ກ僁窧墀楇ٍᏀ䛤᪩紪⌻剡ඊ࠹ᑦ唺L桺䑀䭨攢⧀ᄧ梾⎜ব⑹ໄ唸硱净懎䌬ᯃଠ筇౐捝䑌㚸㤄匹昰礷傖᧚ă⊲巩ᥕþ狰䳼☹旆䎶䩨礻▯Ი砓惭䝐唍珬䮡㭹枆ඈ䢘Ԧ擏ᔢ攒⶯㩐岧்䧦⸉ЄҸᱷ椸ᖿῴ䘓キ獚㢢୦䨖㯥ࠅ↿湩䗒支ᘼ䋓ᙏ᧥ഘ᎓仳䈉ᐶ຾習㦘昫⼰挓拰䃛ᳱ叀⦵嘥卅籶⺃䔭ᘴ婝ဳὪ㭘̒䫐ⴴ㷹ᢷ灳㺎╤ផ▫ᓳ㩉䵅䭩㎲⮕偌䍚㭌㏆┱數嗔垪毫壆洉狕䲾哅㣸≷⺅┾ᙠ卲瞫畍潍撹碉䰀⺹4ᦿ庇總☦Ả䮪Ⴍ兌⓫牅ഖ⸩䲤ቶ妜⦦ᙅᔜ橫ϯ䳘㲱㲱乹❅䲦橲㒉䧍ᖌ嫬仫ߔ惒ኽ⋊⫝喅 籵♼٥暅′劒撪㍟䢮䯚伩㯅ᑶ穰湤⦘᝗ሬ殒玨拱㤍ର௱⵹ㄘኲԦ凓ំᚂ尓懨㗢ଅ㎒⺥ㅑ᮷䠹噦秮ᖔ埽㻪⤐ㅐ沬⮌⿟埥檆煰㩬秥ᑰἔ煋ᗫә狯᳼⻡らྷ⾵癰斗杖ᒲ佝䙎狖ವ吁侞㽱倇䞸啼⦲嗢奊盪擉剌哚⎩䫮㴵掶繵䖒՘噀叜絓⵬㍕ʰ䪯侄䔙㊴絸㖅ᕘᙗ፪柜ᤨ浸㋞污ᔶ⡞徇瑴䲜楦ᝣᮊ榫楏ᣌ૱珒⨵⨵䒴੻籦啐积‟⻒ᓈ㫍ઽ㶥⥙㽙✶᩹妇唣囗椌楋竌៹᫐勉Ⱖ⦾璦ᄶٻ啶哆᩺剄㳈囏䫥䨥⧍⩙滷ͷ䩿祥᝖善紒⁈哎⪧ኮ⺮㡕厶⍽溳業᠂咔䦃浨㭐⓱毅⸴⊕翅❱皉啿ᖆ僪䓳ᷨ䳟ጟ㎫⠥⛵ᗵ浻散嘜唆ᢈ尃ᣋ滋⫒ዥ⻀㣉矴ᠳⱣ愬䚘吺晋埍⇜狝墢૙ⓙ䂵ݱ⹠⦽᝹ၿ㷂V獚ዋ玂ⰹ㰅୴►΃礰㕶䝒碄ୈ壉㋍歬ࣺ䑵ᑧ汿㵪එ敺ᐢ䴺䧊懟Ⲽᩏ⧽㼭廴婶඘䷷ᙩ完璋俋⃐⢬᪽玳⩅煦ࠉ禆㘎殆嬠簣䳎⹞媮ᯆ⪽喕ၴ㉿掆痩競屆涺么໅⪲䯝⣀㙵䶛敻䎅痪㚞ᡦ簪ᝋ⫉˞橈溆⪭㟴擿玏嗂ਔ哦䃪曍㇞㬛狆⻕㦕湖᳻授ᗘ䞢塆凃࢈㛐䬟獔欕ⲕ倷棾煢䷵ᒥ哊䢊ㆋ⧃檿ᭊ槳㙕➷瓼炇畉㞞忲浊煎筀܎唀ਣ⃕㙴౶·ᗲ攢匜漂绌㫟ⓨ犤澖䑭ᕦ㓽玖ᗧ☙妦毫犊ב⛚櫏⥳ⴅࣹࣗ㦚嘐噖屚ᱺ⏎ὀ皷㎲殖⢍㓔䛲捶㖌㞗Ừ翫玌ˌ嫔䪼泍㣍櫵峽嵹清㖻ᇶ建ⷎՙઠ嫑ᔍ㏡བྷ件கⷊ垦峲旺媌煈䬖䮕⻃㤕牷ᇶᒔॆ坑冶耋巒୒乼䌸え㖦抧⡺⢋┅׉槲㌫㵅ピ⋑఺ℤ䮥ဣ佋慮䐢᛬䱂䋨䔭瑔⻩਴⡀ᎄᆥ摿冢䘞ᅈ啐䭢㯆⣝⊥䍔⪻㏭翕曳劰ᶰ㞶娮笊⺋䇋糷⯒涧㼍䇶糶ᵽ෣㡕劖卺䪉㗀䛌㯺梗㏍ॷݺ經淮皾彯⌺唏●笓ᮞ汍㕩掔僠宐ᷠ嘵崆喊奌䏃㛌璁欓㾕⛷䬾䎂ⷅ␭冼翋璓⏓㚾歑欳㿕崕滵死┯ᜡᕼ䯻綌ᧈ欗䩬渝Ⳮ樹槻ኅȪ䘆峐䭻௏⥅ዄ窶楒勽㔔ӱ佹ⷣ瑵兊杺ए㍁㲾䩛ⱙ⏽梕㷱㭭畤㖁䉦添༎⇞犷止⥇㗕嘗孵綊㗴唣ᘖ䵛刊旒檼媷⬿⳽႔叶ޚ楓眆ᔮ穛娍䋖廃箷樚ⵙ㘔固䝼綎垛嵾癛檋ᇀ䫇樻浟⹕慙竰䷙᷉㑧從咚㸋ᇾ仪Ⴙ⦙᪉槖♷㎎ⶏ砅唦嬊よ滚溷⬐澿㻽搔ၛṱ男瘌圖匒ᰌۙ圈ڗ漫㳹еɱ厌̮瘧嚞䉻┉䫋䇉ᷣ洏㪽尮䚀睉̀㔗Ἶ䛹✊傜滯竇漧㵝怖㏹঳͙矷坾䠦㗫绂㌎㓊㎝耗㟵⾉㦐෣娺妧桑痏⛢稬橛⣭䪔ᑙྗ㴧䮭厺䇛㯉㿔㺹䯿湯␆㹗⟺玁䍰෻媁挛焏ゑ໮ޫ漀燍帮㷿想䐄㜛勡啺戾ᒛ囮厚漐痥㜔卼㕠⍘ത㔧ધ܍䷓䛜嬝恋㙃⋗㿰䤜෵Ⓒ㠡箦䰏⒅㺳毠᧐爣і᱐㶃癟䔬㟖刦ྉ櫞ᜀ篰᰻埣眗摔湦㕃碤㫇⓳嚉ႅ凂櫺᳀揃樬ⷻ⃵崦䓻壡䌊ఋ孆ㆾ尫溰楍Ⲭ๳䣷㕻砄㔑凜矍淍憠筈檛㹕᜔幵晿䏘ᗿ发䪢倏㇝⇳䛂Ự搝⺮叿僯綝೸徑猧ାㇰڱ涰洕㬮牝礁ㅐམ㑱湇缈❉㇂㩶ᴤ盍儗搵Ӭ用䛮᯾翜嚎ႜ㋵ݙ着瘝⑯乓儊፿癃ᄮ扦匾抅ᇧ䜓溘穭垮໱Ԋᕜග㄁俦犻粋㲱ݸᳵ⠳䟕ϸ擺搃哴㥚丛叏䉅峢ઃ榻┃筕稂ᓽ云࿂㯱淦簾⒐㈊⛲ᦘ掣㊕क़ங瘖౷冮濦㤗粈ƺ⟔湠睭嚄፻奿吏ใ⇾盧㏈犟Ǟ窝儎ゝ╄㵚椝卓穚㍕ᩆ㴿傚拻㮿槤癳猯煙ㄅ縄睞ቬ楇檿ኀ↿㪛ᇛ㩍啕䩝ഇ䏑䶢り槇堋咅ᨖ❡予籃Ů≐獥揚ർ㼱榆⭋岗᧽窑條㍵ମ侰䴀猳໊㹾嚛匼檌ᨍ❼ᮋ㷣म偝寂卞ཊ㭱犇槍⚚ⓝ䙠撇ⲥᘹᒪ枃┌痰廲᳚唩ツʞ㭴㝜塽ę䗽ᤤ嵢៬䓃‶ᙅƞ⻍ವ涱㹥㼱಄㥒䕺瞸歐喭猭壬ᆠܓᣀ桳͊୛熾䍅䳼メ篆ᖹ䪗擱݉Ώ⑝熬䯻㄃㎊伦㨶梆Ἤ䗟抩᭪ῴ禃ၭ偕⤘ᎀᚌ㲆䤆嚿䓆槒رῬ殁ਗᵞ⌓喅䵎㵥柇㒻抇榬䛗᣸渙䦯穑哽㴫㦚㠩䚷枼咊秶箔孔碓篮䝟▇፠䪬墑潇䜻䟑ਉ晨嶯䲫煬ౙ䔙㐐俉㭥滇ߊ榔ㇺ᮹ᯌ⒳㙏睘㋱緦⵶㒞缷璼঒秿⚄ᱬ汝煍泙ግ禐丝健惇ṹ⊉樎䞜壤淳㲯᝘ჩ獽䲎㢺䠋宾㆟◌♻ᡈ悵Ӎ⍗⾎ᐆ⶘㦅䘧纹㊍ᬈ☿ᢒ絓䙵烐ᤁ⭳䱚㉵円抾時䖵ᛈ尪漽n佟⬜㌹ⵕ㶱篚䶿ㆀ秃ᜆᵨ瓫惌捱⣿Ⰹⷜ㏕岧她ඞ昋⠒嶯㈹䉏૓उ⯥侵㬉收啻⦍㖨柝ᡴ欋⌔滜┋஛伸㜵杻ᵸᏄ刚ᚚ帤烳⅏竞壭獖ⷾ㾕湶䍊㺎⓼櫦⬶㠭繮據笌氏⿭㐅拷䩼⺅㖢噷᧴渻䊬ᣜ㓫川稉㯙剧䶨劑䶸㙵㘂縻䓎竗洃௶࿝庉個਼㒛洿䰐寔撻˭曚⋼獎䱎㤪玆罻厖嗜㪊湔滍垔啙磤ᰀᢑ㢙圷垍拋എ囬屦牣喯Ӛ䜈䯗䶌㎵嵋щ掟庣䚙ᡆ澳ᡷ⛘๱஄檔㈕䋶`扙㗿坶壶濽䂎崌᜝㎹斷凭欂峸疘痤坃ᯙソ䜔䥻㛪ᭆ佹㑙䙖沺掓ᜑ暅徒湫愄ᓖ⬅ᯁ潳㸽浖㕸΍懭嚱⬸摻巎͟嬌⮍⺑㮚爆䷽ẁඣ⚍婔滻ᐛ珘᭸寣㓢㤙掶ᎎ犇⋏㛼妚棋劍⯙竭㮹☟傕瓆䅸极䶢⩻従仓䇍⋞܂㬴柕㒔佗⒈ᾑ窡㟍壜揞崌姖㿄篖⺃㌍咶佽媜巙㠄宿劝▍ᓛ⼊孛潵㏖䄖畹嚓㧹ᩇ床綻⥬篒㛿㯢຋㝭簧杼㳒瘍ᜀ㭦惛➎㿚ᮖᮓ渖楖皇ⳉ䦈溯ᛷ尡煫⿌嗞玘ࠊ湗㷹疆慸ናᇰ㘣Ẫ烻䃚㧚洉⍗渿庽潖⠉䚙廸睯嫠练ᨎ宽ዺ䏴ᱷ㴜崯嗹ދ㷃ڭ媺牛禯ᯓǣ⭀濠燽漮៼䃹ḋ睳嬊楋⮏ߔ缈ᇕ䷗㦡䟻堻䤕淲ྥ↜糄暗彑ᄩⅼᢓ形潵絶珀⍾㨠妷ⱥ塏竂˧㦀⻨愥坢≈䔀⻤ņ核ⅽඳ≤䌊嵈ⲋ媃ض㌫⣛֭୽˱㏻糷៝䢭ࠒ涳㣍䫻りⶎ巒♸㲡涧䵍Ǜ䈕武Ნ㟕䱷ჾ℈瘐曺㴱眛犯ゔᜓ᮱⳨煅堖祽ល⏟睷姉綛愍ᵺǳ߽泔癆稯Ⱦ殌㷽㝹彿⃻匽溸ምୗ汻㶃喯˼䤇ⷉ侼㶱璋㜿䛔猄毛漛㟼翗ⓒ慂丕࿶楙檧翏ڝ༛⊨圿㗣睮惸ۏ反ແ寻㡧仭㗛ୠ䭨淅㧳勆໿⎐䏂瞆㽕⠛䁾旔姠ݛ䔠罳崧൛ē㎨睸㥒掋紽㛘欄᝜᾿㒣䂮埼櫂珤⹐㤕✇㵵溔挝㥳溝嬃籪滼ႍ玨໊㹱熍唼㟗稀嗻浲烽歮❻匃䎧โ堵柇伌憟懲㮇ᾓ㦃缗㷹⃬痑亻氅沛堌༆ጟ䍓ἰ牽矅ᕟ⹄嫓䞨塶篫怼ᢑ◦栝ᶌ燒吮䣚㯟䰖矕㥑疷絿妓߇ᜱ圌珫搖ᙾΚ秬⸨㯚朷ݾ槲稗⪘泙㓝䔇䓺ጒ巹⽶㭻ⅷ䴽疜嘖東済绋氮嵟愇㨃乃㳞擷⯗矱洌㞍佅㖽煚刺✚准⺦巟㵗濖῿ᨛ枤峭㳓熏㽛ⴃ⎠⼴㨥皷栾殐㈒㠕㠋㯳弮␭ᴊ᯹䚦㹽桗㏬᎓䈘⮘᳆缝憗ᚽ挛狑⻯Ⴕ殇᝿䃾椛埕ẚ癫痦哼匏氊⹵㭮搷㢙⶙ૣ㏰徎珔妮ۙ➀簟潮幕染ௌ⚔϶坩侂綛䚎揚㬟ᯅဟ婍撷稾㟟稓㟯⵶篃嫎ᵛἑ䮦渰㪍惫ƿ拔㘑㦗渊㎃䩎⏾⎟审坒娽拳塆◟䮽睡ᱞ簛哎㢙⤏ߕ༇㱃皯罼熾嫪砄㺐秋梎僘➈䟽潻㨰箫窌㔝吜ဃỼ璧犾奻嬙渔ố埥熗䧽緖竪染庶究媾ә匃☁䝷㢅烧⩟ಒ昔侱崉猁悏峚䰓篱㽽潻䞍厖䐈瞘໰搩㤯磸唋ޯ佽㬙枭六洒⮌綮㹹紇姎⡚ᕁ➭⿖尽洛停ភ⦄༶ὡ瞷旖㖘碁ޣṿ忙桷᜽ẝ缘瞲嵞砮圻䊸笕糏⸨筍糏ᾌ璘㸀⽬瀌簧粖昑稅尜廻㸎咯⻭ߚ揽䟀♉纛䜎ᆙᨈ䐈徢ᾑ稓ሴᢊ糥ׂᨘ筢伬仃┉䋰亊༩犥ᒾ⛼ស紝լ伳悫फ़䯁瞮ସ⵹͇ᤵ㒬怸懙Ṭᾳ冭᡻⣈矜䋜㽁▽弽姿爗珞僝瑨 慟璦֦䡱縷㮢㟜㨰䧢䙩ᾝ熂❤羘↋Ꮝ႖ⅷ㠿থ僙垘ᾥṸ戠㖬䘇䎢䏢㝙松㌬௠ഥృ桓倱卢ᴨ禠㊼尦水摌ཐठ!⏕ 䨩ī°ఠ正䩦䀱Კ䂀खř㓆㊿⠼䐭ـᘔ䋣⏫ⰸ࿗╙砛嵿⺜ᘎ宬⻖穙殗懜䪉⯧ᜬ㺬罗繚扜枅Ǥ潢砽珯富眒ᷣ縆㲕磍ň崛憧俞㺷7恣↟桪᠍ㄲ籴䂈೟猜Ⱂ稵㻵磷惰⶜␣埮⤚绲䢏燞Ả㊬瀇㽤栭榏⏽࿟⁸⾧ᱠ㢣泾ႛ漛礊征尓桏᏾ᄛ仡枏溫㈝䢞䨺盫ᯞ氠ч媽倏㝃緊㣜᤟⦡ⵀ归ጫ烢ူ⨛䮲〔翅线慿▜琓䰾㼥紷矏攸昘怤濪耝ݗ粹扞氚嘜佑湬粧獎斞昂垮绕᭡竗䈌Ί㇯澥ྛ㼁㳑㩥瘃杚屟ດ稝䫋␕Ἣ࿪塜㽐媩籥窏琡䪿䩿἞᭰ࠛ㐕Ⰼ㿦ᩆ徍㻖䆕礥ß撏䬟֞岱嘛㛱ሆᯮᯐ㝩序籱櫗疊曫䟟㮆玌峛栮ἈT箦潪ḷ嶧祾炠ᚹ噏㝴 籢㶽惠උ∪ট㽞⡱Ⱊ桢⠆䁛ጦý缂ʐ݋珠ỏ䂠纞∢倠䠩᠋㰼䂕罊Ʋ祍ʿ״ݘᶨ⡠ᥠ瘤堡涪ަ⁡඙Ƒ紴ч獿拀╈ሡᖈ〢✡丮䌣恸⵵䔈ϗ秇熷槀⭟㚡崜稦倖ြ⿬䂙㽳㻗綡狋嘇怸໠䎡✢୙⸓䈎懶澺眠红˜碟玏滇叿ක恽゛㸒愁㗤័÷婼㱉櫒㊫樿奣☾朢㘤᠖琏Y㿏䄌汈ɗ礘ନᚑޟ②ⴢ䠚琩㺨⁐徢ℓ縦絬ٰ૏憀␠ᖡ䰠搡㈩䨨灏ኻ倷Ģ೼ـศውࢀ犞掣姓簭崤ࡅਡ൰䆊Ϣڀનᢟ䝠䨞̢䘥ረ倲䡎ᡊ悼怹͖߸໸Ꮀ⊗⹾漝ᔤᅷ皎Ựᾪ伹廌Μ禢ૄ指䆃ାᓍ⣛ῐ爏㛡濊㞀纍˧祫〳湀⚟ɾ∕孓瘫׈㡅㿇䄅ǈɦ߼ସᄰ㩿Ł䦢⼥戫㰸䡑を₻绿̻੸லǐ㛠䁁ᶣ僊䤩⭮⑀ゞ䉳䆈ʎШ㓘ᠰ⊰䡡娑⌦ࠧర摛⃉䇏̆ظ஄᩿䦀埡㰝椤ᾧ簽䡗と漰⇕ϸї玨ⱷ䨰簞啝攥玶耄㳷翕℟纕㶢稖砗扅匰明呜∥䝔琻㶸⢖㙱∇ϥ֘ໄᨈடᵁ䞣⪧ḭ䐳ᡟ₆儗䈌䍞ڒ࿴ᛐ㞰䶡ဠ嬦Ԩ㫤౟ℨド⇨ϣܬಬᨸ㣜ು㯀护㠫ః⎽₄⃸懘ЃҒ䑬᚟咠䪁㌢⬧㤫ే硟䢑働娰斈ق্桰㷯᎞∝┥洭䈷ᯰ㏟㭚缃㱶磂ஃ暫净営᭣岛䗔ҋ壠瞼䥉r̞␆౿柰Ⅰ冁Ꭲ▥中刴呞䡴䁆⇭䎆ז๐ᦟ叐橡喣欥㌩昴ѕ奁烾䇜縚޶ೣň⒀樁஢ĥ⬯縱摱⢔⅗䋵ݒ࡬ἰ⭰䋡ᵢᲧ䰮瘻硐桿ムⅆ䍥⨄པἨ⊏፾☣▙✨փᱞ䞷㽜ᇕ㸒ߵ石榋储冾෣叹嬓䴀ౄ䢗⃸ȜㄫґཻࠤⳐ昁⡃垦漯怿ɕ䡲ࢳň⋛ֳሄᶀ⣰嘱Ⅳ汦搭䊥扑⑼呾ᆒ䌜ڡ໘ᷤ㡣␱橱ɦ悫帺汞゛㄄ᇉ䍰䕩਌ᆤ㭐䃁俢㊛洀؍恒梘ᄬ⇀ɻ磱皼ỿ嶠䲎岔஧ᄩ眀擽䟇傷ᇭ粝ޠ൓ⷘ⊟⪼嬩㐙猨⤺灘碛䄀ᆁ䋉ڶ෌ᩈ廐瓞燰䉧☩㘰䉙ᢉ䤇慼䉌䗞඲᮸㣱㠁㠣㾤伮椻ԭ⒕レᢵ䋔䓉ྍ搰㾨庱䰢奤ಮऻ䩔⑩䤑ᆆ⍄䠆ၔᦰ⛨瘱ᬝ㊙耖䀊ע࢕坹ʎ⊽窟珝䬏婗㯞ᄼ䢥崫砈毽ࡾ㮕慍Φ媯球朸䨠璡㣂ܤኪᰴ䩘帽⣽ᇰ⌻Ӥ༊ᾘ㣨搁嵢榥刨昳ቓѹ⣎䅎╘䞽ིᡐ㴐擁᫂狂᪯紶卦璕烛刊䉹Ն໴ῴト突瑂⍧第唈翸㡹༷纬ȸ䜱তᩤ㏨縱潂殸戄⸿牕ᖺჀ冰䉪ԧ疈᠈ⲋᢡ澉ṙᢃ㺏杼瞹Ⅰ亽ࣱ秽烧河啦㱘憕吙娳烅删侴嶈ᙜ扌‫ཀྵ湯䝦╞冤ٓ嗵І㤠及䕆㹌絲⇓牄Ꮉ䉟⧱㉢罧檫憭㩍咒僬纑䈾䔹ౢ៴⨐狡៣皤猕愱矠傆ᤚᆑ浫欃൲木㚐珁⠜䟛㮕簇恈埝㝊ㅈ㳢䖗咠᫤Ⱀ仑ᅢ竧䂯熨㙜⾣惽繆抻ֻ௪ᜬ⫸廁樣Υ冪夃㟩沖棡繖峹寙௦ᅰ㏸嚾ᶼ巙粫笿濿Დ⼱繘䌮䓪ᇼ῾䁸䱱狃ᇧ̮䜹㩀Ҁᢺ∑揃܏矿旴❈揱ஃ佤⒩嬱牗緝壕元䌓䑳යᔨ庈从㰜捤纭Ẁ䗳宿ଠǋ㲠ࠐठሴ⡠濁烃セຨḱ湀塷㤀ㅒ䄃䗶࡮ፏ䢘槑ሃ曧犯䌽㙈呩㣫㹣䊓䐡留䖬◸䬶㊢古ᴪ社矲玨杫伎䊓嫷ੂᵓ哯Ỿ爝瓦唄䠶湛瑴㽿兵⌲䝿ෞẴ㼘䍁泂᪤Ἠ簰䙍瑩⣯凖⏀ѿੜᦢ⌈瘩异斧㮫憪ٟⱽ用ㆯȨⓣੁᇸ㸘扑䍠噤㼫⼵乂㑫僉冠㶽䚿ㄣ扤㷸失梍⭥㠬圱婗䁭㢥熕掤ҿနᥣ剴ձలࠥ䆪崿⅍ᒔᄬ兯γ䝟൮ᙄ㵘毱埣ᦦ䪨傲㩝㱼䃋燭⏎䙐倃ೢ♘盆㘲ᨤ㡩ऻق扫椓ᅣ⍌䝃ல᪬㡤崡㛬乧⢲上癑䓐Ҹ૫␗㧮ࢩᷜ㬇⛱㩂ぇㆫ䂻寽傂ԔⱠ䠩ࠎ૎ෂ㶌㊱┣氘⼯眵㱆ᡯ䒾冞ፍ䐤䰺ᶴ婨彁歂⣧宨㢴剉抙┏ĬᏏ䟘䶑ᨂ⣸絁䙣䏦ࡪ㴼ⅇ䉻棄㇖ጤ⟌圩ጧ䌸瓱⤽䴦⑫㬳⛿౹㣓㙜ⴈ婓㘖ᅃ䍄䪩堲ཛ涐₵ᛡ⎾惊य़䎔ⓐ䨂ႂ⩐畩ഢ僥悫咵慀呴攋ि⋺⚤䤉Ả㓄睩䩢ᕅƮ㔰ᥚ籽惊䤢⊊▬䴁ᅒ㮤䚑ᾢ籄䉪紻䡛粈ყ㇫ባ㠠䦊樜⅄揁厌ⵦ坓率奊屡撦䈛揧طଠᶨ㚸珮␳犩眭₸ొ犅⢻䤾ቡ℀䩑អ☨向熲揦♯䊽汌䊗攄⦌⍚◪䍉ᠪ㟄庩ۃᩧ╨䄼᥃咍⓱燏捌☤争ᰲ㚄䄁禳癤䑯堏◵嶲佌⥌ʑ▟甡ᅤ⇸嗮橂偆䟗ࢼ桛ቡ棐熺ፎ▪䦴Ŋ㣐䩱䪲矤ީ䰍敔抏ᒵ⦭ፇ䔤䨵၂㹨䯉㝲枤㵮ʰ⍴ઓ⤐⥾匾┚䩵ጜⵘ悉ဃ櫄景Ⴗᥗ糜烧ሚ叡㤉㗺ᛒ⹄䧉◂磆傗ᜰ牁≺ᒺሕɝێഃ淣冨烎時⑚⊯劸⑗ᯂ⽔ढ़ɹ☞హỪ㼄垩έ但ಯᢰ楂㲚㔏㱍᏿ڭଭ᠒㇤䴩㥳㇥ݨົԶ᪍悥K厗窕ਅጪ⾴屉⬲桦ᅬ檶े⪗夑幱᎞䤱ํ჊婤曩牃䥆᙮⸃幉㡺潖㌄厪ޚਫ਼ሼ≻⏉ຜ╆᝭㊶嵕⑰甍楃厳➮伾ၔ⡔竉ჲ珆抯ڰ՝橰ᓀምᎅ⛼䧲Ḧ㍈椉ᔃ㵧⃩Ⴐ䕗墐哛य簶┟ாᆪ䀘䒩槜◇潭᜸絋沚ᢷ榉ኴ▍ࣆၼ⺈桱橳橅榯撿Ⴑ䲗䜶ㄨ籎窓咶᎗嫁ረ篝汈▯媬ᝲ⁼➜㸿㴩禝熳ჲŬ簶↥ࡺ斮吏ᙕ׃ἵਗ਼疪㨋喔ǌ⯔煁ं䢅ᝬ憻⩌٤ᔖ冩掐斸俣Ὺ⤔籩⊌篺⢯㔏ṁ婠猲廗厢毷ゝᭂ㳴洑坢囇剫ኰเ籤焊㈛∻䠞䮿泪❤羉㨲凅箨⚹Ց暄ಷᦧ勵⒌亾᪪ㆯׁ糳น圪ܻ㑝㉰Ⲧ᥁㊿⑱伫ᱶ⽯ᶉ栲ᲆ呮Ἲ๔₟೉纽只㡹件ᖆ㠬婹呒籧泮⨸繏檞璠榳卷䖊䧭ᆚ⽔宾ͳ嚤⫮〼⹞䙨Ң㆒዗䠓㑱ᯜ㿸州⚢䷅皮ༀ䭔粘㤞夫勚❹䮅ᮆ㵌䣹䳒ຄᾪ㦿畕᪔泬燺勣㌆䲩᩶⫰䂡濳Ꭵ⫮㔁癑䚅㓏姉ኋ❺䰪ᰆ㊸翹㣒➄業ଌ湒䐪ӭㅮ卙笖䥫ᵴ㧤嶹ߓ䪤䱯崼獞剡ಯ䦢劌▆侽ᆮ䀄痹ၒ㟦坯↵㡙㩰擱奃ኒ攳䶓ᾶ㸩ヱ史䦚䜖㺷啑㙡㔅姐珁ױ䡋ᇖ⮄䅉嵜呥㳬䎲屓穷僷ᇼ㊉䜑䲚暜㣄特⪓·㇫嶸ㅈ⥑䓶㦏ዿ䐪乊᙮⒬䧁䁒垅㗩璱౑乨ᐭ椢ฃ✀伕ᾢ㨴澩䎓⫅ᩮ亱啜乹瓯奉ᐈ奾䫐撊ⶌ壙屲曅櫩嚱Ł卄ⴚ樒玢䛥丮Ꮶ⏌洖盲牪੬㊺ᕒ皘唄ᦱ厦朋䴰䲂㨌擹埒ゅ❬玾穕劈㓤᥹獽┇䠦Ꮞ⛬䡑౒㞇㙨㲵䭁塡峸⨏Ꭽ攤䳭ᚎ㚌篊䧃紆䜪ⶸ๘⺅⳱㧵㏥撣䶏ᝇ䟸氉劃⢧沐ᶵ絑⹯瓄禟勮旃䣗ᶾ㪼價⥲渆ứ⨹潀窗㳗᧡卭敷丙᥮⠬橹涒稆ᯩ䨯㝞⡭㒁槧獽曜䬏ᒎ㴜䚉Ᏺ㼄秫ᨷ䕨䪁笿姮⊁族䠧ᥞ⠼䲩硼恇摯θ歎䧂紅戄揁暑䩾ᓎ㹌䉙㇔䤆ⴠ㊺䝀٦峻祸珍曅౟ᴤ├哹匓榧惯㒳浚籤㔚礯牻敟亏፮ㇼ杉枓㻄৩㶿煍癱ഞन㈠ᓯྠ倾㐢姲ᩓㅅ潭޺㕓㚈⳱פ厖旞䯾ᴶㄌ䥾筳➄㑬ၰ᭎纉˯⥮猳⚅ೀ剾ガ楙⾲堇桎㔸惙ᒓʺ㧯牵傐⯷ᗪ㣢弥樫卅翯瞻睃圸᳑Ԣ狪晖倓᭦㩢唙ㄒ爴⏬⁹㕂ᆌ峴֑珠ᘿవ潼㬢安㩳㮤竬⾍浉䩮䊲ֲ劍枰Ⲧጁ⊔宥侳ᘅь塿੏㺝粣祌ఌឆ撐偾⮴写㞒怄㷭䆵睏幥䊴⧹揈䜇ૃᮊ⤌䁹叔櫻ǭ喴捚濚梨妌㌮❣䱾᭸䍢剥䝽尅ࡌ宻僇ᅹ˗秛剆敔ⵟḞ⎼垢᧳崅䩋ᴱ⣏↔㔉↌ૡ▎亇ᇴ㇂栙涪ⴵ䯫汽睓憐䋂奠஖⒠Ⱀ尖⏯ૹᲂ倵ى䁶烰䲐̛盌㌖杈䭠囶㠔圁仓夨Ӫ䐄杶ྯ䝊િ䴱穽獱ǆ㎸咹溃䔛哨䣢桰劂䴞૪㍥䔔ᒩ滆㆔ᥞⵒᔛᘣ䬶坿♪壣᥸ⶹ礁㝶ᚱ▵㚥ᬓ嘷瑨㞶罉ᱯ̂秎୬៙䵔ቁ㮌捖䄒⟺噪Ѹ୚Ɛ⳸ؒ૥ᙀみᵼ㶬瓥䡪ᰇ⅊桴䭋ᅶӪ䗙ஙᓼ⹵ኁⒼ烅᱃⼷䁭缻斠㾬ⓠॲኄᖶ伯ᩑ㉜磥⢪㈄嫨䉼㥅埃朧嚨獳擗஄历嬜䌥㬒㘵⩎憾᭟䥶拊բ䭫►⬈嘆⟂墩淂㌷ヰⴻ㙖Ⅴ峥弓㏋⓫䮔厊㥒竅斓䨇撐娌畓䥨㌎◬௣ᘺ⥭ᡉ⓲沅燃柇ᣮླ獖ᆚ˚ቲઅ᠜⮴堩⸢担ၪᄅ獊䎶泐奶ʵ㧞䩲᠗內Ẇ⭸攩ᵫ㑅畋ⱽ䍟ດᣈ旦䪛旡䳟ᩱ㍂禅掫⬵丫塾㣎᪅拼㥌牟攺⯌凙ⷂ䞥ຫ䂦䕉礰孄㺀峑礰ૣ㮙畔刘凲桙泪࠴⵮䑼彈偢崘䖐犘箮⦂ᣑ㺒淙寒喵⹎碾㳖妁⊸斻䯬ណ⳯᎞㦂癥ᑒ唶཈㎸罎兴㊝㨐⫀染䴗Ṿ㷂樵䥽熵幉֏佩禟䌘禴厷䞦睬儉ⱂ叅ࢪ切䮴䱵୅㹠⋽冓ૠ坄⬋Ტ⁒処⃪嘴⭉眳擙㥭㌂ᖙ㍨噜ⷀ吒㄂滑㷪塷畉慻ᑏթ犣؍珿明䭼妙⠜瘅打㞶⣏ᆽ棒楪㤢敗叅ᘬ⺁汑㹲硥୲⍚࿷繾寵↊紀ᖩ犫ᚏ䫴嵾㴪漙⮓箶吭䅱潈䖎ⳓ秛ୠ同〟ዅ⩘媵崓塷槪楲惟փ扢礥ன敾⭂厙⊪嶱㾓䶶⽯ࡻ⹲↍勠㧽䪊教⾂嵥⦯ㅑታ㶺啉๹瓑ᆀ䫻滘பĴ亙Ϟ㛜扵☪憵䋊ᡱ્亜䫶䘅犴咪䳓ᯙ㡊窵㖫᩵䂯び勓䆁䌎׋䮎ᝦ⿌尞㓪繵慜呵䋭ࢷ繏冀⋮昖⪵㤖⣾ᗖ−亅㿪䎵旬祴ˁẑ使ᖺ䩫ᗋ伊哑⡊䫥始稷ᛋ楺嫅牥狤ᖻ⫝摭ⵃỎ㈪搙ᜲ⥴ᛈ屺罛ڟ櫑榱⪖ᑉ⦪唑⳪䅵漫缇䕉ᕴཌ喖ᔕ姁୓ᒱ僔印㛊秎洍禶嫩㕶兘妍ᔁᔽ勚喈䤚寵⚊創絫烶擊⍿㣆䅶狚՛䬢哓⬚园⺊瑕⛃ᯅ懌൱壒ᦚ欕旦⮒垍Ⰶ垙㘂绵᛫㴴泎挰ᣈᦹ櫊嗝䨵ᕽ⸜圅㜊䱥篊纇磉Ჿŗኙ擲昈玣ᘕ⴬廭㉺杕ᇊ兴凋䭫૙熜⫮熖歋ᝅ⤥ᒙ㱺歱䞊奴䣋൸磜䖂嬓ᕭ䰊搽⫔妲㡜媅࿪⻅孒ɾ磀㦋匎ᗑ牭嗤Ⲛ峺㗏࿅ᰪ纷੧㔬㯦࿓ᤄ仌戢㯔䁄兆䀓㙅㕓ࠢ੮ே屐䦐夂╰⵩ᓄ皎姆㩥㚹ᩫ㪅楋攄噁侣ዽ㫌絤囙㜲幱㖺罵ދ➶〫牶嫐ඖ⫙㗒䬪昍⡰刑⺪埥㔪䗅泊歳締॥櫝㕤抩獊ⵅᦽ㞪槕ᾪɶ槏㘎㭎㦔櫁㕓檷ᘭ⡾倭K猕棊๶⮒兲⛉㉲㋊㔺欗喗ぞ底⯓કᩊ愪䅎⡿子գ૎ᨋ玾呔オᥙ㊨⮑ȫ媶ῌ慼ᛇ畳䌇㤱䬷咟⤮儑㋊堑瘋綷坑捹ᓟ冐۽⹛巇撬⼜埮㟨劥搫濅捕ླ୑䖆̘㦍⪞死⨊嗩⩪䰵㨋ϥ᷏㮶䵆㙷䌋ɸ歗囖⫮廹㕒䬑矓埧Ꮛ癿囇㚀犬瘎䮺善佖厲㜰缾໋厶竭乿ㅋΎ劳䔹㎔唿䥼弝⹪䯕儋⣶䇏ᮼ曈⍡壚㦞殐嗅⩺垣モ嶭䒋价ᇊ㣶盍൮檿甶⨳ᕹ⬥潥➈俥䶊⁖憓刈懖㹰粶ളૡᕕ⫮効↭ᑅ携射㥈୾燅㪔䫡唡ᬐ攤漆婢㞺犵纋㛷⟏孲ᛋ掊⫥唲此㑬ฺ元㾢爉֋㕕ᗍ罱廍䇇拐֪ᮮ歈決ጏ峔弚⳪䕷㠩ጲ哊ㆎ䛇๾䭮♻⩑塽㋰㪙఺ŷ檊㽸槗Ν⌇㧃ሬ哫⩒嘝⊼㯕璊࿵ઌ䥱燇䦜櫑㔮玜㘼瀑幃㧂播眫㵖⛈捳ᇙ䎃猙භ欂㞯䵻Ⴝ⇒劕ℽ᝴俊䃱䧆Θዸ䕙ᭁ᦮ⷞ帥テ滭氻俴ຈᅷ䅘玆拳䵠檒噉⧉帓㬆婍䬺ⅵ僮㓳ۘ祻⚻඘狾㗼⤙偁⤴塕㈻ᅕ䧏愱ᓑ掾ᬃ⤤橓ᓯ䲷ᅼ㠒搩⎊u䜯ᖼט皈଄ⵢ⮁ᘖ柠卙∪䖭ת噗滭勿剄獲笂൜橰呧⣛᎓㯺炭徊㇇緊㳳◗畱粤㔵᫚㔴⨉塁㝶滵㙺⫷૎ೱ჊⥩欝畩᫸ב⪁噑㒺懕活ᓵ啎卾歏斋欛瘆ᰕ㑔樖孝⵶拉亻潗㪉᮳嗏却櫨涛ᯃ㕔湕布㗆悕皺䍴㖊ჺ᫄䎈✐畉媞㘱成嶭◶極㝻敵繎罶ǈ箤ۚ嗇毀㗐楰堫㒆才帻勗嫈泴㢣Ẋ㛲ⷪ審㛊潕宔㡚再浺┷消䛼᷊ֈഛ䷂樷㙫佸彫⎊䅍咋◗ঈ䓵໒斅ಠൡ媠㟚汩养凖磾丂ᩖᑉ䋾淖͸嚧嗼ᬰ㕂洭嫎㱖稑ࢊⰴ㥫磷竝㮌嬓䷖煎㞤澝哋▖呕䩻པ忭曻෇㪏盓䷎橎㖤涽噦⾖䜵梺Ⴅ㮌漎ᧅ䖄曏旉ᭋ㕊⮍僓➪尭洋࿔቉卲緂㦝᫞墢㌱ᜩ䥤婆ぇផ䱪䉑塱⣡ㄯ㡳㪩梘粩ᙫ垎妯儠㜴䩪㷷⥊同䋶価䴅ㅦ㎹ᒴ甠چ㓦拍㓻棗皍շ䷍綀✋⵨Ⰽᗦⲕ塓㊦疍㛵燵ㄌ❳⽍⎑笀◬㵸㔱棞剧ℶ淎␺⋘册惴双䮗櫵ᷰ㩓竡濥勝㒦巑獪窖䋒潲ᧆ榞ᬍᶿ䯝㘁涱嚽㶶別歚㩔ᒍ๳淒䝡㫴බ䇰㑊浥充⃶巭ᄺẕ〬仸燘宖嫶ⵈ㩼嗁楹፣┖崭灜㫵࿎㥴痎㍹竦喫ᯒ㙅檵岷⼷᯵⚊῔槪绲秏╡ܛർ欹㞁沌塵㩚櫕䏺䭗㦉޲࣏䭪⚡⵵劥㝧䠭屙ⅎ炍㲻ດ斏ുၑ䵹㊷ᵃ嫼睸漽嚙⃖䎭悺䖔Ĉ垻ᵉޘ᪰ᶰ歜㖆榉嬭⨮䧽瘳燔ᦌ⛻潏ᖍ溲布㰗㠟ⱚ廍⣮猵ፚ˵䴏嗰௕孭盘嶡封㗕泼ᾳ㿪攕⎪凖ඉ䛶篎չ漁嵿㮰哮歍剫⭎婝᳚䛕乎曲篟Ṷᛃ䴥㩎眐䬙勫⿮䃭਻ƔƉᇱ䏈岈᛾ⷌ⪩噼吞勦⭦晭ᛛᷔሊㄿ仛㝡ͭ七欓㪛ⳞᶷⓆ湽䲛慷㈌哲ᯉᮞẽ淠㨮皡沛噯㨎畍埛忖沊秹绞ݵ漍洬穜敎琙帖⃮甭揊痗ɍ⽰懚啯嚠㸜箓ᛍ毚堫⻮盾ݛⷄᙌ旵ờᮚặ疙媑㝫⳵啛㫆犍ක瞕㘈㷴巜ݪ眔嗁兒咝棽吇ⓖ俽ʛ㯗缍⇰㷈ྀڰ㸏䫡㚹梥床⾾紙䉛柷挎௱寃⥲Ở᧒嫂䘍槖呯㡞䥝ಛܔ⡏⟷緔潥ɠᷟ㯚矽洝叏ⱍ൥炃烴樊哴旀熇⋽ᷬ箈囓濝喝≶䉭櫚᜚৏狳᧗正ⲻ喾箭垛椷勺Ȿ䂝杛珔ᐈ⯽濝⮎ᛨ綥㯇㓽槯姏⌞椝䔚侕⦈ݹ⟃ᖓ䋾綐㩢㑁潗嶺゜總↺䆗≭奵⯊⍨㌨嶫㩠๹样嬫⭆嶝㴺⭔ⷌᣵ㮣喔⤍䵈筴圳澷偕⽖哕䈻枔栋᡾埂潻㻀緪㩓㐾⹽巅⳶瘝殫吖嘎緿⟈òി旞ૠཾ九儏⯒䎍嫛恖ↈ姿⫊杭㻘㷍㰋瘛浟忣⯎绽᠛㶔燫旴₈㝪廼㵀檩㑰ᰱ宓㼡䚵㨦㹔ᠿ痱㗘潶囯䶖媿痏⮅奿㧶眣岋㗖䌋䷽柛㾑᫈㷰寳嘫湃募㒮䈭牚⇔廋卼濐矑㬈㹬据碞㇁⛬㷄㜴ᙚ紋䖨㒫イן粀乜㭻嘑漈⁇⟊ባ䎁ᩑ⥉䬷滜➂䔿僜䆢∤䙈㩝㕄♣؍䀲㒦箆㓋垩崾廏嵩㪨↴佶ᭂീ撨䯳⥦瀣␵䈴〤䈕㣀༻㟰侚ᯁ伲䂰ݐౖࣵ䀥ᄴ喇Ӝ紎䍙ࢸ㏆ðࢀ搀ᠷ⤑᷍▵㱪倥墅汷奮瀡涳ᗁ旸ວ䢱㨹䱛梒渠戍䌱⍁ጞͱДРન埁Ĭ椏䉲㯮࿒ከ䎵殝≴ᵧ揮䮸嵢笋缬䃔ᨬ䢝像໨ᜉ܂ໄ眤㶰橥⋚橪㥘๢ᑜळ⠥䰩䂅ެ攷䈊伨痰┅䭠᥁㉡撥⿱G硄惙ŲǢ⤘㩽ⱁ籞ٛᄭ縿䉒৲⚋ຬ䐐䞥毑Ǝ姰䕬壑ᱫࠣ㤾睴䒏ჽX䤐愔朲ĬڌƲ䭢཰⏴焽⒮戯᪪⍮匪卷⼦䍧ƖⰘ囑㈕㾯呐佫⇏⽒㙅䇀`ʬᕂㄜ䀸咬椢咫䠣݁ᒄ㢜䱕๜围㢿᝱様給纖഼梈梀ᶬ玔⢴䇭๺᭲ඈ痊ⷃ咡皬․㩘媲㻁ᆪ䒹Ⴠ΄䌔ՠ㡸煨婧ℭ㸿咨撗烳呁⍑߄柑梉໤Ᾰ惑熔淴愸ਖ਼ῡट潾疂㩱ิᡓṰ毰ⶃ㳴㔯㱱ੲᏰ宸依ӹ↯䐕䖫寫ᾢଠ䀹ڢ䡢怄㟿眸瀸╛㩝ᄲᣴɨ浑奃㨠嵠䚁ᠧⴶㄍ໒甯㱋啃犕୸疱涕恦▮ဥ噜ᝠ_ˑ砶⫦䔛毎幕ᙋ桄冢碌䄈È厜ㄲ୑傹猊⊅᤺㪨粍ゕ䂼Ĉ絯༔ᛜ㓽⩦੣幦⒴ԍ缬Ꮢ橍灃Ǐ䊂䃔㑴ࡸ㲨悧⊮䈢吥樲⣯梐䡍Շྰ䊀ؘ硁䉅左枘ᩧ㨫焪塞㈂䄊᧹໢Ὺί䜑篾㒧瞭伸剿䜣Ꮗ〣⃨❰䲀ݢ㩏䆑普᱆硭ᬿ⯈⊘ሩত⚣⊰叄㎸拤ⴳ嬱瑬༸瑭憶რ凙ᤱၺ२Ŋത摸缽ᙇ灮碿ⲣ&怶⡤傔❤䶁ᣖҤ攩尠㑆࿣沼ᐭ䊄ツ䦺㻭䝂˩ᭁང熠㤳䲽ᑯ椾≶劈栦䧫廥Ɵ䍑ᠴ㢄槁㺳તઇ಻幚卌磬䀭ᤨ⚜∿ ؠݠᰨ⠠࿢判ᰈ䠮䨦倡綮☤余ᶒㆤ祐γ岡Ⓕ⢧ኂ〰⦶䉒✴䲷⻬㒩㝑䑳⣆ᑊ㊾楜ⲗ傰樁㪹♲乢ᵨ㴨殩棳焢奬Ⲿ㹝㊝摍䨕ᐎ⛚ąᯪぴ玤ㅳ勇敯檸祕⪐⓫䨁ᎎ⚜䁕ỳᓴ柩竚囆摬㪸䰮फ哨↿掛䚈䷋璪䀘猶㳳懆痴㊾絜ᝠ99笳╓ᱯ劽瑄ڎ多撁Ꭾ䀡⁙ᮠक़湰㄀!櫯傛}ᴳ幈秉䟰粱㲣ਹ㑈षഎ䒝ፒ㩬暠Ҧ㬈᠀净Ⱑ埡ⲻ咩⪘䣪ㇲ⏉ϩဈ曍ഠᯊ㥮仦5㥰ᜋ䏿ℭ刌䰳䘽Ļ琘෠က❁䖝標䖸䠤ڂ 偟䀶篬壱搘૶۴㵸ইڠ␧⸮爢ᡗせ壊枆㍫烀ݏ兹坙繣ᨡキ汖䝔⫏ᨌỤ尥书ᨶ㍂ѹ䒠㾠૮►歓ᚎⳢ姂₧惱亚䔍Ԑ瘞≠㥠產戠儫塙ⴈ兵㏆燵䰺Ӷ㺿䝹关綆㈂ල㫬㚔泱႒ᖶ朼ٺࠖ㥸ၙ戀⹽⇯䎼䝑䜧㣸⧼捐îϺ浤⑓揧⁭夈䍜ژ⺠?ޓႆ傮㼗牟⻋峴ᦺူƁ乵ᡦ㱀ह䰠咇׭涧戮ኛ㈶ᨋ厯ێ‴䟦〲֙潀抇ⶮ崤ཙ⚓㰭ᨌ·䀮䲍ᲆ㪸猈␐၀〣妸䔪厫䳭娕ʖ枲筤㚺䡌懖ビ⧦滯䖼筝ᚒ‷㨙㎪曃䱆煶㛌捹哓涇嚢疽❒攽ᳺ౬玆曢㜇Ẕ㴐缙䫂䠆嚘斕፪纆䝛禿悎晝䵙̡㍌瀙濓紆Ǭ凢ݕ旾၊⁓ZC䴷⦙䴼稱ⲓྩ燮ᎿÙƊ⾺㦤䒐៓丅ⱡ㩢暙澈ਸ਼ᇉ⡹僗ↈ稱㪰县ޚ䱸䇎㝼耑媨䈇䷭Ľ㝖ⓑ@秠㍝柆丗ᤎ嫃ᠹ吃嵨⏬Ţ䔩犛Ꮂ秜伍➧咸截㷜粹殝㪦檫㬑㼈ಐ妠燻Ự䑨᎖ӝࠤɞ䰑䯐吢彥䳡攰悇∟涾娽㚵梋厏㛡川帋ာ咎㔱߆啴▣㕋㩜೹欐㐏⪴璣挍㈭後ᖷ璍˫䗙嚎ᚇ㢘娢䘂癔ఈ戦漧籼Ӛ疸ጘח撹箪癓櫐㬀瀥㌝为ᓄ簻㹴Ŕ徘ἒ緮⯌๕滏峷㏡睫煻⾴糎㻿炊䝻戞竽朧㙞璑ヰ秥矮挑╏䔐㛩熏ᡗ䖪惞ᜒ䗴塨䣲瑅羝㏻ᘮ≸瓜玳䮁咹嶼竢瞢潙汀畚簣ྛ楎氍姼㿏ᶎ▬Ṉᜧش屯ⴜ畂᛫᾽敏Ụ哓熆勲㄃䭡ឨּ怟娣㌅庝ᣛ庅嗊៿㦘杠旵ൣᚊ咬廚屋℞棍䦶籷⿏棰畎㣡ͪ獊☺⇨峪Â搠㺫ᬊⷬԏ㝔䪄W㦾⍆⟋యᨾ㢂璙洓儡班䱹㹗⟥䁅䗱㣶ᙩ䷋ଔబ禅炾䁷䚭ᨹˑ0㤖斺្᳛ⅴ屙㭲筂kᎷ烏主ӑ㦏瞆ᬋ㷅ඎ⴫亹ㅞㇾ澽秚⼖⌏᫙凝猂ǁ㵿ᛄ໬岏嬛䀅嶪䕶Ƭ㙼憪֎ರ剭Ⱋ៊⻈᧷欪懅懋暷䛏梋㓚⯟૥嗊ർ尌ഒ沙㙿㨅䖝殶凈ွ廷ם㝪Ƕ嗝孓㫅椅㾂瑭Ή疶榙敢۟㕤᫥◝䯺埁⹦寵㽲洬⧫⍷杏捼寻杗㽬㬋ᕧ᎘ౘ᪗嗟↎伝㞚嘔戏ࡖ寈罧嗄嶓ᚼ睚畹㒈翵䶋ᥠ痏⃰㛑։嫴ᖨ毤˃Ⲗ妭㿯ׅ剋卷㽔✉塕榙禗拕緔᪦฽㚐㯯❕弒眧⻌♹廓榃ㄏ䇭帞筫⽱梇⸘溮瀃䐠瓏殻≾⶙⋶ዐᎊ៛䲡㛔Ĩ桸䰳卆ʬ竀⇗斄⣬⒌㌠T墯ɣ栧䎉甈⦺⮙䘻伕❣㔦湉䡃瑖⁻㠤⇙Ⲍട㧓捝⤈沁帵㗄ܭ帻ᚤҍ⠣ᑔΊ䔘⇏昰㙸漤皅㋂捁欻憔噭✧䀭వᔃ෽௒ᚌé壊も绤㐠㟡ใᱥ㢮焤䁇䑋惕栀⃨ݠଠᏌ^ਠ䄚㔦㢫町恍瀸²梋伏Ӵ5©䓠抆⴨攤秖玘ᓲ䦾吔㭨І᭱െ癭䁃寝傎呹┌ஂ唐嵻᯹ᅅ冈幣㏪洑汻筗ᇁ壸㢤焥戬W࠳ㄔ濑̑ࢆ碄঻⋡♎Ȗ欪┳硗傌傑㝃≙対̆悚牠❖ⵃ峻⢩玆⡗䷂᯲᠜汒奫㼶犭亳笊綍勾ௌ嬨షᗔ卬㞚ভ徲㱈篰ջ᭗喎勻娧⮙朄␦揸暞䃐ňㅐᮍ䞻⽖䅁㫾⥓ᆏ礀⸀桮ᆆ洶Ḛ㵖編ၐ⥗ᣁ倣䧕᪑ᜌ槕ଠハ窕䛪㖆狍烻ᗖ㈣᫸ծ㎟Ӡ竍寡ᆵℤ䆈⹸ẵ䑛㛖ޏ㛺ᷗ玄ۯ懒ᰏ㜾溥宄㡖洑橛䣣泌㴠婖簡᜗ᗷ宱㝕fG㛆纍疻❱㾎㱇緟⮝㜈仭寛㞢⏕庇ギ昉申剖ႍ燻Ꮤ␾Ɇ0ᐂ㞁ഓ塇㱎唘ࣛ䊗ᎎᓸ㒮ប伙ᷙ寿㜶淹墓㝮涍楻ⱡ晎䇿淑殐真්琛䙀滫忧㟮砩䨃ࣗ⩑෽珜᝷爨㇔怳㘴氩槗㞴皍埻ח唍᛹⯐ޖ挈恨¦粅ĺۅఘᐄ㊃㐇洨扠ࣉᆒ⣠ᶸ㭀ŨℍӾ೮碩案ఱু盻⢫吽⠼㷤箊႟Ƈ妯㐘ᕝ穃㵡弥叺皩夻ỬⰪ惚ኃ潁ўǚ竰ᶛ㚱،娷䀧娴弖ᷖ㮚癨潃墣㔎滽侨䵡ᘢ׿ט瞛M嶤矒⁝媛㒦梽硓㔷挏⟻㇘垝漒巺寊盕Λ崐ʀ㿽悛環䮭ᦹ⹒暏≄㶡痗❫澣嵏㔮淝侻滆ᴎӽ≹東㻧渔㮆瘤睟孧㱎宝忛Ė籃淹䵟ᾅᏗ縂Û真汋宗㺾揽笛⾗મ⽅瀣得绰㷄揫䟯侧己ઞ睇⭛ᤖ#▂ˤՄ͈Ӡᵠ䒠㊢判␪ງ‥㶯⃴冭ƅ徨ƈ箴↛皗䂎庺珙杸ȈΠ宂㙧滢ᤀ碡漲檸ᥧ犌Z䷖冃,凙将㟪浳娫㡞擿ш戗ኮ◄帢椪缝ⶸ筱㟃ʷ属ܠᛤ╀∖ᘍ㾡䨠愑琬㸕⁴䆠⁷婱༤ب⦛⶗毬揺ਡ爽弆砵ݰϞÏ㘄᛭䟀朖橁ᕡ•ஆỶИ㭽癮淐㰩湁筙愛或咍伺䒜᝺䳰䐇宓睤᳄牨盦橣敛䫖礎甠稠儁圎➅ߢ♋洨ߴ׏䋝璛洯㨽ധ梗焇扒䷀䟅皬Ჸ㩼ǁ獰ᐠ⴯杂㔣揙椊懭䁾䝽๺ࠤ㪈簲ᯣ堰⬯⅁ⱘ樣唠᛽䎪管ၼἺΐ爁粽榛熯溠౞җޖ缓榶޼皛溓僨翃ك尛塦᤿׷栈䴸⇮䖡ᵷདྷ἗⺰玱湣繧਼࣡ߎᒚ儘ስ␀䢣ໜ᲎¸猾硠ᇀ孡ྎ⤡䩚⾖朁傭ޭུ潴㯰痑秃䐠振嘎䯾墖愦ự砣け矌䶅Ï㈱瞃焻炯ܾʗ岒㤂䡌⏬㯝؎Ἣ哥࿼”淧塦璾㻼ⵜ示㠺?ႨცẀ%ภ᷐❸୧౑䠥粡吧4ᒎ✵࿸䈰Ʉࡉ筐デ㠡価䕙⊡ᔗ䨄L¶ŗê㢬щ綨ր䕮䡌埻⢮ⰵ⫭㦠箙❫ǜ㰝X曙䫞䍠ؼ唥㧚ء懥6㬧㙽᱓妶ᄰxᜀ䟖Â倧⅐㄀䣽梖ᄋ䇻kʼלᢰ☠漰怠䬣ဣ<㼑〹傃ֽǖؔ٠ଟ㈰ᤠ㫣皤ἠᤳ᧼9§悟ʯĠჰᤠ嵡ᘣ䂧棬厞ᨒ䷊杕俤̩᪼࢘ᨨ㦸౯伬孛ဣ琽娞墏ࣼÏ离ނ෠ᨨܐⶮ嶿䵧ㄫ洈㨃淲㡓䂌㋻ֽع欤۰㹮䦣㍛ศ爢ǹ㶳❒ƍᷩؿ㽽Ѡ⿈➦ጬ獞㚞㔲栯偁栓䁭ƶ㣌筹痓旀䇯暁ड庖紒桋ᶵₘ၀Ŀᵩ೩玓嗰瀡۠坙࣪㪞⻢㐇㰆悓ˆ㤃㹀࿓嬨⃯灠䰦࣒8姷縵ࢴ₇Ზ㧐៥ԫ枈ⱏ቎糿忐撋䇤ฆ⟏眑Ϡƅ㓩羳䂧஁䐢⣘㊗撚⼂(恬〈屳弞तᎳ翇犯⪽㣛㨭唎⨎同Â亖惊㭀൉懈ࢷ犱犿畟ઝ縧䨔䰁:䅕ứ㧴煱ᅫ篈ᷯ䚾ྥ᪝䨬%吗䟙Პ䃚㻷ㅐᷳ楻⽮愼竻᷑挙䘓ὃᝆ⹾ʌׂ灈燫紷⥗⟠ྠ㟞爹䗭揶ᜢ㫌侑ˤ甠৫埻㵯ᘢኧ䐠㐩假ᾟ✯慌̈́ࠀ狚ᜫ嘠㕀䇀磘犔ᘫ䨒䯩⠋严ᷩ㸥ഘུ«ỡ⠣Ҽ䚖⬂娴䯉❢⾅Ῡ㬲筆璼⨐Ⱑ䵽⫝ኩ焸䁉9椕⺄䆊㫲矉潴኷ŏ⩿啘榜ጘ㗢叱埚⺄Ἆ㡒獀ೳ熷ʮຼ䇺妚甇⼕䰖ᯖ⹈侕婧リ瑋德ᴮᅽә⶚猚䗼/᠕殮徥㳂筩編8䦖།ᥚ㶟⺛ᓮ⯞៤䀪帩㿄絕瑫䕤囏ቾ绝⦑ᘩ嘐ᐱ坪倘峉㪴盅捳泻ࢎ੽曚㲛甿☁䰓➋⺹浚㵴܉撹䁞㷎剏໿妖⎋ᑓ毋౎⸪ᵽ㧚皘治殀凗⬛䭘䘨ଅᇴ嶡ᵪᆨ恢䒪竩牴㭇濎ͽ᳚⎒欂◸毸㞣⽔帣㪦爭粋屗䧏ࣼ䫞⎖ᔞ㘅⸔㟫⽉幺㽺皅王斷嗠Ẽ䜤᎒⌟㈘↦⬼溹嵙㣚畭橈ൗ槗೽㧞禛䞌1䐶㟓盹弫岖粤ᮻ乣㙯㱽狙䎘⬐ⷢ封㜦ཥ怛㤆ㅍ秋皷减䪾䇝䮞匞ⷬ殽ៈ溽⋋㣖燍笻䖷増孿燞榰㜎绱寒ᝧ⿽岽‚窽煔ᗗ↖ʬâ㮟㜘ቄZࣷཹ廝㠴㝽瘠ᬻ⿏㻼给䮔⬈㘄少១濃嶗㦲瀭扛哗ᄏ⪿懚䶔ᜒᷲ寄睦俍᷋㳦皽獽盗䴏᭽痞Ī࠮昁毓孍潩抷㮒簀᫻媫帎౾₦㮐掄⇻௓睢⽞帓㤎灍燋悗₎⋼ߛஔἊ㸈篷矁漅崗㤾筕暛癧㒏珿矜殚䒅㸎ᯌ砋濩ຏ㿺籭箛夻氏罾牛ឞ猂帝㫤མ瞞ᱦÌ౽暝䘗䙯ᗿ゛䀫䈍巽箤࢞漞張㦺簭沛塗怏ჿ翞䮖缂㸜㯾瞩漠㽇㸡绍瓫堯᲎堼盘᎓Ȉ丂᷶ࠄ⽙楿᧡甅礧䈗ᩎ桝ㇺᄒ∘⺾倲ᡌ⾀仢ṱ繖慽瑷壏煾ዙ綜䬕ᗾ縔堝佒怉䂊٣竐З翎叽䫝Ꭰ⺒嘑ႊ坝⼚廰碊綃樛䣇৯浾䓚疓⬗嗽⮸砂澧屐籲瘝粛倗焎⅜凘焗Ἇ㨞箣ओ濌צԡ簄捛䐯㘎㙿㵝爾䴂吠㏴䣁仨ʦ㩬䄹沠ीᣮ熿墢䆟澁籆䠴染㜊⌒㡌琥织庇೮䙁୙᚝␡秽㑦染㟄濶㪼௳械Ⰷ囮⎾პ碡純㐓我俣ᾏᶬ綼煙朓唇榾ୟ杝娯ȧ氱⠐揓漶峷ᩩ爤窵煇ٶᩞ替䔞⼇䇠决俇濍̐̂琵浧䃃᧡㝟绚䖐唆ᗬX圩⽃祅㣴ࢃ澤ㆯ䗁♟㋘夘Ԫ揵ߠ㟖Ἕ䶰帑紃恇愗䠏呜ⓙ爱欕ሡ碎堙㠜䀕㰩缝揧振圾`⊞Ԙ圀槾䯎ྫ澛揯䀝඀ᵿ㽛◠⥟Ⓙğ戛ᷥ὏⟴ᇒ㸚㿱煅桓嚁⶿⤚⍛ᔔ␶᨟ॊ低瞳ỡ㿉玳禤㭯௮ᠢ媟ㄤ樘娑r村⇫ᴔ粛㓹翇敯ۯ櫞曹ഖ洅娇㏩佝了㳞㮹炥疇簇㍾㎿䝛ⴘ崓㐌灄摭盻Ἂ͇㹓楳䱯嶿羌世劦ᄹ㾦ᱸགḮ᱒媙纍箧䲯毎牞稱ܓ⼅僉〲尗Ṱ濷⮭狩毻潗ᾏ摞㯛㾐䘗巭ߐ侔ὂ㼲翥盉湛累䋿䫽䔖ก᏾珊⽞徉㵶߅糜澧幗⠿ⳝ㠧㌞㰯᏷倢佁丽㾦䀅紹灷䕯ἱা㲣ଔ琢Ⰳ⠉⿓䞸⇪窵疹煷狏筠ᖿ墢ഔ紀㏺砆枏倆㼁㳕緛文漏卿䭞䝘嬝㴊毸琝″丷᲌籉矻礴ߏ喏㗜榛笙ᝯ秽␼䡚忛㽀䕢籼磚峨媾 ⑭窍䛪ཨ෌㸏᏿㯟მ䀣縄㨄㧍矂ḹ⽆穄ړ甧䗯⓾✘ᣞ碘⪅瘅管᷸㽘⍏廱爓睧矯乾⥽勝⦡䬀汐᠔澶ῑ㾆碮礫拋稀✾ᣜ岛朖爜௿簀㟨府㹘罥眈ጷ冏ㄎ䓝䓝ԑ∂㗩㞢瀂㿂㸺㴕缳珷䆇ḿ⥝㛘攛嬋Ᏽ㎮⽢Ʋ怄縬糙磇䄏Ɛ䋟捝༑㘼㰊㐝傲庺㳪箽烋珇兀旾櫟⭛甗ⴋⰀ柯濆怗㹡而矛檇丷彞䟟ݟᬓ㘒氒栋⾷徍㳾縍狙筸ᬇ䁎㫣㝘⶚圙⠙Ⱐ濄⿞౒塃煌ᔯ戗䣾橏㌘㆝ℍ0堈ᾏൗ㷚絫瓏彧ગ嘡庙椕稏ؙ࿟伯޸⍱竪祤ᷛ䚏み◟夛夝؀⟿䞮ᾲ㻘縕纞瘃罟㼿㑿䎝憞ㄞܗ௤俬濿濄綩纾牫祏奏嗏ᚿ⮚ⶐ㴞樚㯕Ὶ潒㷒竳移睯堏Ṿ矞㩢᨞⨘⯹侺們乇㷆㪽疹盯纇皿௝㪙⬒帛桇侦䝳ῄ溎篵珛灏垇緾ƞ㭜ຜ㸂篼珐忡㹂緣紉໓榓潏㣟䁼ጚ溓娕⸞澣伨㺣㶽幋獷珌⹿夿條ㇾ嘖㒏刐嵎䢇〉᱆穫㔻稠⟗䑦喌ᬙሔ氜砏柪‍㹬㳱笋爫罋籏眾婿᤟↘ᰆ㠌៌⿢翘籐縃熸┷欿䅟㕿☟丞ᰓ縈澢⿋㹟市罍秣狗祏⭮箾標⨞坹稢Ꮶ⽍幮翖筛箳挏睏寿㆝ᆥ帔Ḟ研௑濕ῥ㳝箉眗暗泏࿞௜ᴞ甙ⴟ砆垠㿠翛ả籕礿愗塟梟䆜依ؖ㸜᠌Ή潈耍㵛窏㲁槤㏏ࡰ澡嶝渨ሯ漆炎û䃐ķ笀繿狐㺇㠠ᘟ澟䨚圄濺、༹㾓ඨ簩歯瑗懟檏禜劔砓ญ∰偁⁖䄍́硁罽⢟䤟य㟽椝̐搄⿮㞷瞺纑㱇㪮糟斧竟嶟夝㜝㦘渙̓㟨ྐྵ‑缻㭛㥟浍祇⶯杝扝瑆䀔䀍ᐞ⟀儀̿ձ碻皻䐟嬗⑞栚క丁㿯࿅翫㿧尶絷緁尠˄簱嵗緸㰻粗糑巎䳀㷰ᷲ縓嵒粗巿粿籰糋㳏糉ᶯ屰̧෹⳪㱨é億䂐籿紹糴ⴐɠᴪ緘崥綷紸紅縟簥嵤粕粶縈̩㴸̄絩㰭緖籉㴗Ḗ㴪ᶘ㳲㴢⃲㴽Ǡ㸃締㲶㲅തΏᲑ屸ℶ䄳⃲㳆絸⁯Ბ峖㲅ƫ㷠ʴ̎䂑嶹ᲅ÷㳲㳔ɀĪ䆄΢∂䂝ǔ͜糲㶬άᰬϠ㱌Ϗ㷑ᳲ㷽Ė䃲㷘Ȕ̬ȩ䱼Ϡ㶤䵼˴∔ϞӲ㵵౐⁴˘峲㲹㴀ͮ綝᳙紣ᴘ僎粽籪㷸䀥㷺䆧㱥㲳ᵝ綾糌絾紫᷾粝紫᳞紼絵㱣籼緓䳼緣縞籡緭㴯㷡縜籭㵏ᰳ絳絩惤έ㵯㲱䇳紽綒䂲籵崲㰬䄑簰Ȥ氫峮注Ȩιℨ籉巛籐ɦ䵨σḐ̪綥様ű涰䃧綢嶁ಆȾ洆͈˟緈Ο綈Л巷粠˸㳷絠΃峴˶絧崕綂㲶屠㴮簩䷠㲲ʑ嵝䈈䳲㱋àǄ⇪峲㸔巠㶌ɜ䃲㰪㰯練簡稀ɻ細˻簹Ⲷȫᳰɦ˰総糴ⶡʬ‸峔͞ḆȾ㸋喁̓⁴ᵟ綒岚縇綅縅ᶓ㷖ɀ̖θϕ紶糸͖籘Η緑䱢ͪ洞̭岚ʰͩ尿紁Φ͘ϣ㲯屲㢱̍qΥ桘⃀Ÿ∁Ϳ続ख़ϙ̊綨絞㴔㲔緙粬㳈紙絚緬㳶Жϛ岄粤緪工紤Ⲧ糅籒䃀ZᴣḄㆈℭҫ㲈ˑʱ㰵緆糸簵̆絣岖̟岸ϑ㱗縅ήϗ籩ˉ岴粬Ⅽ粬ユǠ㵵ಢ䇠㸅ഄϠ㶊岑岓᲼ʘゑ崕㲑岭㳄͖憤̈́΢ˍ緸洤⦴䂫憯ᵊ沑©]Ʉḅ್Ḝ㷱綕㲘か䈂惽͋嘂õ౧Უ͔䱱ჶ؀Ĳ䆣ĖḈ瘃ʋ䴓沍緢̍糙㳂ɺЛ㵪㴧㰲˽緊㱌絇㳒κ㳻Č絞粣粞綼籕㲪ʡ籪ʃ粜緃籁糊ɤІ㲳絇ᰱ綊ͱ禺ʂ粳ᇐ₪尧˺ɋ㲶嵲粟᲏䃿㵂Ȭ粝䇃↭渖䇇㶠届⃇೻Ƨʵ㸛ࢅ憯続˨渙ͮ㷰ϡ͐ɲ㣿ȸ巏‿⃪粙ɨɲ㤟ˉ米㵹線縈粅絗緑΅ɷ綖ɠБ̮͸Ƞ㳀Ƚʖ絝㶑綘ʹ籺࠭㴴˲㰣洀ₔゑ岭ǃ泲㱦ᵴ渌ȭĎ΢↼ͫ緽͠紀ĢЉᳲ㸁⇠㴾絔͌Ð怰䅔̃ᶨ䉬粑屪㷴΂縐䋱籸䍤䊈䋃΢₼絃͟Ḙϛᷞή綃ˢʒ㲞㱯ʛ㵯̙㱛ά紲Ⱦ綛ϝ縅㳏ɺ㰣緒ɧτ䍷㵣籇ϕ㰪˜糆㲇Ɇ㲃絁簧᳭㴳終縁簺ʷϾ˻˻Ɛ嶡↛ᱽ㸓綐䏽㵰䌖緍č᳚Оω̡ˮ池䉣ඊ綼峡̒緩続ࢂ䈠䍦汉ǯ届紐綁ฏ⁹籒㨊籉ĺ籥ȣᵺ紗⁚糬㳽È΀䐕К糁㶵ͅ緸糭͈㷀䌭Ϝ㵚屵Ⱥ䍵緭ΑȰ䏍ɸ̩ɰ䏸ˮˋ㲽ʔ䃐䈹㵣˝·౸䏳᳄ͺ㳄ϋ締㸘䍞ɔ͞Ϙ䋲㴤䊼Є䌄䎄䉄䋏ᴄ䌖䎢ⅸ䈴䐌˓˲㵸⃀$ㄴ䎞δ䏔糛㰽籗ϻ̂͛Ϡ䏽緬籲͌綸⇌紬䌧ά䉚㰿ΒΞ絗㳣絇ό䋗㶌䋊ʭ㷇ḇμ䍷γ籷̺͜䌾䍷᱑縙ᲗЍЗνλ糉Е淈⡭已䏮屟̲䉁ɲ㢒䈧粜₴₳ŉĈ䅗\\䀹綩浴むÉ䋉Ɖ䉉ȉ䍱Й屑κ䋖΀䈸К䊸㱶粰䌥䍠憢䉑崹̗緬岖沑尭ƴ䃾ɬҒʤ䍠紼΢ⅶ൐䊑屒₿收䅍慬ᶔΘ䍶䏅䉺ࣞ˲㲉洮䄶䍵祌ũșᰠ緍Ŝᶣ˖䉪ഽ䉚䵄䈩䵽䌾෼ͣ͝䏃̯綃οʉϙ浹䊉䌉䏑Ḃ䌹ʛ粲䋾沣䏹䈱巣෹ⲧ籒䉘䳒䈥ళ䊏岙届䊅Κ綍̛岚䌧尥䎠ʥ䏢㰩ȫ䋥䌦䉅䍩η屆䍔ȿ糱氽䊖䋽䐋䍷巴Ϙ䄁‱䱑ᶶ䉻䌉ℬ̀Н䋂䋨浳䊰㵮᱃䍩䍴〧䍐㱺ࣇƘĠ䊹䉌ⅇ䉞巳䉀䌇糀䏓䊀䐈ɍ˂㶓䎸㴚䉫䉮ȴ糣㴗粤΅䊳-䎢₵䋮䏀ï䎢℀⇋᷁ʯ䈿ⅽ◒䁶䇣Џ᷶䎺͔πÜ˅ఢθ峲㲕⇉ℽW±ₑ嶏ǈ䉺झЌσò㰳᰻涳汯ℶ䎏Ķ䅽☋嵀⎋尰≐ā⅖ᵍ綝䎞Λ䉘ㆣ㳇䈹͎嵦ώ泴ⴇ䈸嶈䱛ĳ䍡䶳䐋呈⎹峳䍳㱓䋱̀䊟絑ʣ嵗䋚䏓䋍̓䏗䐀䉖緺˰䉽ɞ䆶䊀䃀⍀ǁᳲ㷄䌋䎿ᷖ䊄⎹㲅䕉̓嵂䌐⋮洈⋛緣䎨⊀汲㣴≉䍯ŘⅯ»⃈⎛䰶ȥഔ⋀,⍘屾㰷䍊䋓䊮ʓ䌫䐓㴌⏘⋗䎫䌘⍫䎩ʦ䌭糅䋸䏎籛䉰Ż䈴ˎ͌\"浄⌉ℿ᳤⏰䷠㳄⍄≝ο粂≭䐄≧Ĵ⌖ᶴ␑䌚̪䱌⏴⊨⍟˦ɲ㣬⍒≉䋔ϘĢℹ䌠ᵴオ≆ಇ綸⊷䍸⎙䉘⌠Ϛ䈼∮͇嵥䎗䉳帗䍖氤ϱೆ䎋屯䊐䊆䉤⋾ɿ䋦ᳶ䌮䌆䊝䊞ϔ斲⊩ᱩ屈尿綪⍡ɔ⊒≨≹І⋐巹ⳔΟᲯ䷇䋪≌⅖⊯ϖ⍶ϊ⏟縝巊䉆縊⌼⎰䊺⋕籥䊗䍑䏫䌽ʑ絢䌯᳦䊻㸘͆䌍浖䈮䋽䏞⍴恃˄̕ÕⅢ⏢⎞ᴋ᷄⍤ν䏜ˈ䎝ˌʑ帜ϵ¸䉰≺ঝ洰⎪沱⋴ⁱ⏰⍜ϱ⏔⥵䉚䲭Ē䵌ʅⅣȩ⋠©⍟䏩ʴ䌻ɴ䏨純緂̬糔䌎絬緾䌾絊㵲Ϟ䏲ȧΓḞ䊵䍧Вϧ̡糌䊻ᵪ̌䌜簺Ϫȷɢ絼䈱䏼䏅⊺̍㳜䏓τ己䌲縎␗ᶾ∮綩[息Ჽ⃯ᵱ䎕㵄η̏Ს䉔业㲌䋥⋟᳜洯ʤȟᲦࡵ␂絠嶒䇠屏ɧ㷀帀峝縀嵥⏀綀籞䇰峡Მḏ㴼䋟㰨尣⍓ේ̑䌺‹⸖⊍␉䴨⍍嶶⋔⏪∿糖␉丏粳Ȁ䄈䲖⋲Ჳ⏳⍓⏴䳙䐏岙䉷䌈ύϷ䌫㵘粎≺⌎∿㷀ʷ崽᷾⌁⍯䇠㵨䊮縖䏤Ʉ䌻䉊˂⌒Π≆憤Дʑ⊜͟䍫紓絆≉秆∮崰綰̓⏐+⌃⊖絔⏭洖⎳⌇≞䳄汚᰻屽嵊籉籟䌫⏱η䌌⍷䋫⌺≤綘⍍ʩȤ⍜⍅䉎˴⅊䅤⋐㳴巠㷒䆙…ᱜʜ䉜ȷǉ䅟䍶఻淠㰶ి⊐䌫䲑屌Έ䇌̀l̢䏠扬Θb⎖䉛⊞∰挏⋏磩⋀抑帔巕䊭9⅟䍣ᵐ提抜⏰⎚Ა掇ā⇑䎠⎁⌜ȸ䌱⊛≡≻泡⍖䋛⋣̭䉜Ϧ⌮䈦⊈䋠Ā扺ং䆝ͮ䎋岢˻⌲⊰Ň⌀㷇≱浗⌶⏒≩䋟ι䉄扙͒䄎㴻岈⋯෷ƒ䏶ℷ䉮⊺䉫⌙䋷䍯⍋⍴ϋ⋼⋺⌋⊤␉ɾϴḐ䋰Ÿ‭Ą䵟䍑⎿∻涨扐ż䅳಑巀⌋氱⇌戨挶䌚⋴↉粅V䍛⌄∻䉢抢洺᷐㱪糖Ḍɦ㲄П⍼䈕䁞ˏ䏮䎤䴑⌾෽䊭⎮䊤挰d挣㱯絿ȴ扫嶩䋩籧䉌ⅴ扉䌍᳝䀰׈推ʇ䈺⅊挿䏉䂊挆汔揶˸⏮⏎⌀䉏≎⎺⍸㷚搘⌗Ⱦ␋≡浽␸ᶪᅭ䌿䌸䊔絨ሎϐu秒∄䴜λ␝ʚ⊠挋縝͆扐⌢紜ʆഔ淡⍣́⍒揆䋚⎭䉶䎚⋚㲼͘扜΋索掦⋶挢揸扚东䈧⌈䏨掜̤抛䏣⏛涮㷜䄺換ƺ揄㶧䊄扌›捺᲌戾巹⸉䎢䈉粴揧網淼䇁拠䉒㥺拊䉖ȭʔ扯⋘⌑Κ䍼␚揼⋏⊦护⏱ᴠ抭᱌揮⃜؀⍚ᳰƤWⴇ⋘拴↌Ď揳氱损䋎䈸抄汁⏬慟䏂⋦ᱨ拁扸扠ḙ护䏕䉜Νe掆䉠᳹掙揰⍼悴ͦ⎱⌜掷Ჿ昉ūᶮ掵捵掞ᶝ淵扎探⇼⇠㰦᳆拦揼᷄̐䎞Უ䉁⎞⌅Ɇ拷洍­䊻䈤㳆⎐⋲⋨況拄㲧䊷∤瓽挪≙ᷓ⋸崽屽淌⍓䎫⊯⍫⌓䏫⎄粚拋⌚扗䈦搕総⍎屐䎝揜⋄ɟ⊑屨Ĥ䅟䉿⋰ÿ⊴Έ䃿ƫ᳅扺भľ涬ᶭ᱾͋ľ拁⏉䴶揅拾˿䎮抈捠∽插挤⢝Ᲊ⍥˴䐔糱綽紹⍽綹⊛͞䌛Ȭ䎝縛渝縛Ι⋬䌞緡䍡䊥∭⏜糁䈼䎁䊁紺Њʁ䊱䏷ɔ䐖䁟␅㶋簶䎗Ѓ抍ᶳ挮㶆⍙栣捄搃⏄排⏪⎝拄浔䓗␐㱬⎎崿抨緹綥˨緛扪䈡㳏ș緅ή⋺揦糥縌㲵綆絚䋔捣捆紵籊䁭ɵ籤籃揶糯⎑掃搑挦户岏⍋䌻⍞̈⁃Z峎Ϟ℠䃓捍怤䈐ᏼ扄搝οℍ¢䁕¾崻掾㷂探℘◾憠⌘扺ࡰ¹搛搖掄≻捃͍搊˒捞扂䉃⏻緺℺䔗嶪扃㵃䍂泿掉᱕⊿捒䌁掚ࡕ䋔㱟捨綺緟抙綐䊡㰥綣振⊌㶚峃拚捰ᐔ抍ʼ⍏⏰ጴ精⋢䍾⎤≞揍絛挎䐍絻ɱ䊎簧招ʧ捥㱧搔䐇㱒̝粧̣紡䎣緬䌇捌䉜緡䉥⎷指ΐ䎆㳷抷ɗ扶㱜䏗挛拗͑糳¯据ʍḄሢ偳≯˲ሣȇ䋠岱䁀巓䴳᷽⎾糤ঽ捃⊗巒ሷ≰㲏扶⏪⏒Ꭵ楲綊掖∺ⅺ፴ሪ䉙粪䈬㳔ዪ䎈素፱揺捁㰰ጔ揷緯⍰Ꭼ挤⊭糑䍦䉳扆⏎䊓嵔粻ʹ䌉⌵␛掾䏔䏛˜ኾ糞䈺㸛͒˧扬䊢ጙ≢ሥ≗㳇ʷ抂ዯ㷂ቅ⌁䏷揯㳗戵⍼እ䗗͵⎋⌗ᰯͿ㶍⏙㲽⎪ች⊌糷᲏ˠḌ紡䍊ዞ抮㳮浚፩糄፪扚Ꮡ䊂沘Ǫ粳䊴ዴⱫ粱揶−䏾㵟扔Ꭺ䐚ፅϪ䉱掌∬Ꮡ揣揦ᐙ䍆ያ㳵⋌ጲ㶱ᎌᐍ揲㲶ቹ㱶ዛ搎䉼ኗ捖ዃᷖ፜Ꮂ̖፧掜ዙ⎇㲙⍬䌒Ϯ፼紥⏢Ꭵ⏇˂ፊʎᏊЕ㸂ኾኲቾፙᎊ㴕⏇ᷜ䐛ᶡ₂ቒ፝㱑ሢ儳᷿᳕ͯጂ搝㶤Ꮮ拮氭ጊኹΛ絴〭ዳ⍘䎫ᴭ礟⋺ና≷⏳⎽Ꮟ↿糚ኑᏴቂʟ扅̡㸟抸⏙䐔኿嵦፬ጰቕ絉ተᏉ፞ሳ技Ȩ䱒戤ቸ䐞␌ϩ崶ጽ扇⋊፤᎝⃔˝፽ዣ䋄扪採戺‫ጀ䄟⎥楛憏䍪⏽ኈ䷃↏䎝ጪ䋟搑ᏥΙ綣ዅͣካ⏣፥紬ፚ搓䋼⍬ዉፃ挃捒ቐጳ扲緑䌗籺⇶䏠㲕推䶿⎋粜⊏䈕挄䇡泓ᏻ掎䉂϶፾ᎂϙኹ⍊㶔䏜ዲ̮ᐜብ፮ኇ扡䋢ቃ緎Ꮺρ䎃糁簾ኵታ綾Ꮒ絙፲ᐍ⏲ድ⏞ኤ⦯̉␞ᏯΙ浏ϧ戣aፋ縏ͧ₿́Ꮿ挢㢋ቶΫᏏ捫ᎏ捴䴻ጆͦ淍ጋዸ屵搉ጥ˴ፙ綻Ɉ緻ᏔባᎩባ捩ኬጧ጑控ጃ፧ደᎯ扇ጾ⌉ገ䌗緍ዀ⊟ȋ抐䎏䋨䊦悲拠⊧⎨ţȀ⌤勸䐅拴′⏸቗Ð⏧∴⏗ጨ厗ፙᐗᐂ;䊖ጙዹ␖ኞ䍠匞䋇捥Ꭱ䉌䍅ᎏፁ䐅ሿኣ⊢紵ጅ∲ጱ糳絵ቲᐉᐅ㷪ʓȀ䂾粼匕፵尭ት­Ꮙ涐勦ࢼ叭᎑䍍የ沐卾挰匷∳⎷∺₢叧䌒懶拐判瓋紭秿揚᎑ሣሩ፛ኩኌ⏨剃ᐛዦዑ捈剧ኰᏆጳᎦ拕峋䉸䈯戲匁⍛̦∤䊻拸扮捴慸戵户ᎋ手揞᳋揢Ȥ䊋拘፿䏘ā℺吜抎㴁⃚劾㳩偩揠Ř䊢掭䋤另勘䌹ዠŘ䍇掣ͣ&Ბ⊝ƶ剪沼ʅ:捓ቪೖ厞抖勠≤吝αኅŏ䌅౮剄厹捫絽Ⓞ劑岆泝͆挶䈤扺ࠠ搇፡ᴯ䍭䋬ʸሶ抑⎀拝ʕ㵦吞剼綬Ხ卞厡司䋡勐割䇼抎捷₄劲⌄厛⃀ƂƜƝ⁆ข卨\\叹ኗȗ手緵⏋捬ᶰⴑ友簩匾沩卑剓ᷪ勘Ღ㱩匭秓Ḟ簥㳖Ꮬ⇴䌛扬粯᏾䈮Ꭾኗ˯搀㱀浉劍ኡ扰剚Ꮙ券峷㶂厁ൗ㵾㲲吝ጨ匣ቛጟ招የ厛ቁ㷒勃቉ጰ䌬挑挪匩掌ኙ挈拢扁䍙挭剡ʎΘ叄厹ᎄ叉⊼ቻη᱖ኴ剾䏹卽⎧搙ኜኡቇ戢ቮ኷㳥ᎇ扎ᏼ紬吕㸏ቷ搅ፅ≼䊱粭⍗扵᏿᎙㶨岴≤᎚渞綁ᎹЍ፟㷋ᏘƩ≅別ดΩ⎻ኚ፻ጚᎨ刦᎔ኦቩዒ勩ድ綒刧ᐒ匍ȳ᎕北紼単叜ʑ⋰捞厠剸䏘压嵵秠㷏䌌ˡ涎去扅戥捬˩涼戨控厺䂑屣ൡ印⏇剺३⏩≍叓ው匼ኗፎ縍剽籜቙剽叴別ᏽ劬䊔协ኝ叏ሬ勎ኬ劣匎ጃ綿ቌ厵ጅ⎱䍙ሻ厼匱巗Ȝ䍩惀揬䍽㳀掃割␃却⏳剄ሲ䎰区፴䴟劁·aḈ䵓匱ˠ㉀㌲匝ረ却䐅剨劵剒創劸糵劑͋厰ᎎ⊬抉Ꭶ䍵崠䇽9፤ɻ⏺勚卨ጻ吅⊏㲤䍥搊効ኖ拏lƚ嶂ǜ捍匱反卷刾䌴剗剴厙ቝ絽卯Ꮩ劮ጥᏇ抯吔华ቂኅᎬ厣后ጂᏏ卿ዃ危紏㵼吇崨㏢䐜勁፩岀㋺ᱢ吊ጠ㌳⌖⏔㌰і⋠㐙⃚㳀㎉嵬㉉Ǟ緅吀㎚ዥО㲣ጵ史匔ᎊ␅̓ፐ㏬ጒ厈刪匐㋜⎏␗絿䈵⊈㋄˚厌ź劕岷劲⎓ዃ⋌㎵㲳匍ጬ㋕磬㈸峋汱Ꮘ⋱ቲ㣲㌀㉻጑ራ匼㈵劔ሠዣዼ㋶籜㐙䏃጑㲈劐㏕匜㏣䍝㳴㈹ዐpŶ劇UᵝΣω↊ᵶ厹⃲搄㇒⁚午䌋抜把厢㈧剸䐚合㋗ቘ㐄勷北ኘ㊽収ɞ䈤㉙⋯ቝ剏Ꮭ匔卢ቯ卄㌏ዡ籬卷把̾ሴ㎏厲Ꮄ㋵⌺㌜匃刢厛涱〲㏄፴㇒㋄涋縐拽ዸ帀Ð拗ũ憌㎒㉲匫匩ጦቪ㍮⋱把䊒勜㋋劜㊋句䌸台䋇ᐆፖ洓丘̱㊈䊮∘ͱ㈻换㌈㌶南።ʆ㋶ጆ㏘㏼᎘㋗厖ኗ勽厞䏙∯卖㋧Ʌቄ㏅጖㎇̅ᎄ㊮㉿ጱ䌴㉓絗Ђ糟ቇ沟Ꮗኞ᏿㵎素剪በ匜Ꮟ·šፀ匿˟劆⌙古㱾㋞㋏换刺ሬ㎉⸅㉾⏋ዘ₼挝戤瓌惕㌐劅到㉺絲厼㌡㊛፪㉈刧ፊ㎼⎥䋕勆ጊ㍇ᐇ嶟ረ䶱㈩䱽㌾෱㈩䱝㊄ঠ⏫捈㏷¼剢㏦㋦␉拆㎑㉷历㋘㌛戽劙ቩ㋴匊㷩㋔卉㏙卤㋖㌝厪Ζ㋯吖㊄㍏匄㏣卌吁䋈㊴㊽絟቗ᱞᏁ㎟᎒ሠ勯Υ㌥዗Ϡ匏̢ዀ叅㋇∩糨涕㈬崵㌔㌁ያጰǻ㊵嶢₧絭剌㊏粥ŭ厓厲包厭㊪㏛ሯ⏭㋫午勍㏫劍㊃搃Ꮑ㏮Ϭⴈ㎺洹኿㶝㴕䎋屣Y抑岥#Ќጝ䊀厅㌢㤧㊻ጡ捝掁೏㏰叹ⷒ䁝Ǽ䅒ȍǦ涧㋴ⲿ㐉䍿㉴㷧㎅匰㋇㍨印㌇㌛኷㈺⋐㏊㎍㍷㋫䊁㊤⋎㰽䊏䅺㊳ĕ禤˚㐔ᵤΚ㎝Ν㏠㰺扵禤䱔岑㉉ʂ㋮泟㉿㋿㏿Ƞ㏛㎥匰Ũ狀㌎洿㊌ȏᱟ㋒㊸犒㌓匒㈼㋺綰㉼㉫卒占爷㉕劑把㌍㎋厀玨㐝̓糝緼托別扦㋲㳥⁈䍯㊐⏯㋤掛泸猥厏㈥ഹ戸帘᳾㈤甔猟㌭㍔ᐞ㋲卭㎇㎡㉦ቐ㉊㊤犘⍁㋗糤珷㍅భĹᏀ愣㌊匄珳拥∁₟⌍ᳬǳᏻ推狨洬琎㐁ጰȘᲉ粎㷕㎁ಾ㷸片㈠獬牭㎫务㍀ቍ㋡㋎⏐㋀猈劕古猗縝䱁↺卶㌤ከ獴獻㉀涂獔狢判疂牙ɰ揂獜崊琕㌌㐓勘獪䈡㎲狭㍌玠Ꮜ玔所牆ᐌ獀ʀ犼牡泝㏤¡≪൦犝Ǧ犤ቔ㎀叺ℐቪ絛㎍ሾ㋪挊狲䍌U䉸獴を䎊ኬ琌㊨刪㊘珬牸⋚珼㊚獑握㍒牷㏒琍㊸北ᵐ䈶ኅ䍭䍶捴惚发㏮搄玴狆⊱厉∩㋃㈶㋾䏗吃㌤㎋㏯ዉ㏞糏Ꮴ㐝卯匣勓㉏势᎓㌶㲏口匏割ዙ㍫㋑糤爾玙勴獙梖犌ፊ玵㏢匰ȑ珵㏹⸏ⅺዖ牌⁉狨挖牺爮珘犫厪㍚獲琇㍍㎌牼≤珀牜⎕厖粋䲽㉖嵪叚⍞≜猧劘䌪獎卣㉉ʞ珛戴吞犩㌶㎯ቶ㋙卡珶㏡牭␙⎉㏁牓㎁猹㏥⊓㉹㐄㋹㍮㊌収糾ᐒᐋ粀爯ʑ狪猑牉ፄᎳ叉琍猱ᏹⷅ稊琋嗽牉渂䁼䳔泃恬Ȁ⅊䲡洷䴽ᵵ䑹ᓝǽ牛౺䃽夷ౣ浪帊煃䵪琒揂䳝牶爺⇽珍氯浀㎁承拯൯䳸汃XᏭ䂝狠ĝ爹‣环䷂䀭拋̓师瘓珵泥ඔ⁅೯氢䱆Ǝ₢珂下狳犈狓獯崕ᷩ泉爺⃇ț狸淋犀ǋȱᖋɧ獜䂫獹䷸涂∂⁛獮秇珛玧爵ᵥ淹ⶰ䅾挧猰×獑Ꮫ㶇犁䆣猷犳牿ς䴗犞䱵㎗琉Ꭵ楠Ȕ玁ഏ獄᰻ౣ爧哐ᰧƸᵲ⌰ś᷂䴿狢獠ƥ棴∏爥ഠ஝Ꮂ䆙⃪Ⅎ䁕ʈ᳗䁬⸇猻ോ䋷䲹዗䶀ᵽô⃃猣畱瑛疔൓㖕瓠䗒を烺怨ⷺ淂֏⅔᱑಻᲻瘇౜㣊ጥᵞ䱠ૢ狴†ଠગ珵梺狠ੁ⇐ŀ௉㶭Ų䈍䂡嶇Ÿ∂Y᲻₣爻ඉᑪ匰ૐᶰ୩䲫懵槰௯痻痈ಅ◜㘐ఄ儨஋Dƨવ票஁᱕ᵥၰ㐠涻㍤捙消ਸ䵸௛珵榥栠hἒ枬㘪氫ܘᰪ妌倪਌扭㽀Ȫ瀠䈫ୡ㾠ᣬ㡭練ሪ櫣啁ᄠ硭勍戓⺠㘫爪柄僀渕Ǎᆡ᱀㦡岢ⰴ↥ᑁ奐嘪☩儤㡌䜘潄紭఼تୌ䘪禂ಭ☫ᩭ瘫帒㘫䌈 ˖םѵԮ؀ּՐN՜֎׸>վՂւ⛧秭礡Տ⥡ֿ䛾癵ա伙Ֆ礿䳥ױ⛕׽祵ռ䛼䙛禢䚌㘭ㅿ恖ːֲ䚀䄗乤⚊ၡ䆯☭禑ၢồ㥀㛹ၒh測⚓֩ᧅ䚅䜌嚢䙓ՙ礨䆇䙷ؓןㆫֵ♋֋ԯ⚡ԧ䂞♰ḫ禛׷ᨁວקֺ✗ևշԷլ਀癛禈Ā皓㚲䙾‡㛘暨վ⃊∥䄻֛ʼ⇩䆧㙛ؑ၈לႮ倩㳐䘊䜃䢺䜉〾䛞塪籾䘿࣮䁁䁪晠ᛂ䒏࣐䘄楲籁䚷働㄂̒Ü᛻⨱6۞⃍䱺䂄惰䔚䂊糦䀲☲%昧ᛅ曑T䃂ᛔ᜕ヤἐ⁼༄⪼䕞䙒墎䛠堠ၔ牿恿竁倢䕴曢䔡⛂䕴ॏ倲䕲䗴ᙒ䗨⁄ㇷ㬟ɪ䔱䠥׍繀煳⻱⚰䖷秤秮䖽暳⛻凪㇝н昫⚬ᆮ漞䃶戈⚣儎⃛䛩R伏✙䀷ׇ⃐暆q䖜ֲ䙣䂩働㜄恷Ⴡג㨼図䫈ᩃԬ䜞䗓㛱♞䕎䔢㨥䗢甄䉠ؕ櫅䗰䔣檔傿ȯ♁պ瓨䕵òק祟׿楄㙈ğ㛋䤬☵䖁㧂䌌圌\"[稝䖌㚲䛵䖸㻡؏䜕䖜Õ䕻晵਍䖘Ⴟ♣䗠䕣䕅䗥࡛礤瀯ຸ曜䂷晍社₌䃩䘐b䀳₳䗛䖉䖄智儱 㱹癯恞ၿႪ㨪ܛ犚٩笔ئ竂ࢹֺ䋲簪納䂹′'䖖ȵゖ䔠䄶ဧ悿✋䗠䘋䖹稞䀴䃵ֿ奎⚏ḻ䗂䚺{䗸月䖇‿礱兰þႽ稐═◠䔯Ĩ◢甙㥕乛秤□熞䗯祈☆᜘䖵Ë朇შ䖇䕥炄□礘䖤泊䕛灄䔤ࢄ䖿働ゴ䖇䂠ᚠɔ㢔䖙䃜僴怲l䔾磌䖂オ䕼䗊᫜䔭塚䖻悚䕎ㅏ傂䕦䖁暲䗲䗑Ò䔶䔪䖙⩖䕠܌◷ऊ䖒╺䔡䂪╢䕂䖊┲æ䕺╚☒䖜登䨦┵晵ধ惸┴ᓬ◠䗬◶զ♗ל䆊ᙶ؆⚬ᅃ⼌օნ֓曟ȟ䁒圁ؙ₱՘ة⪘܋ㄎዊԽㄊ؞䂺־㙄Ԧ炄ؚד䒲ᛱ⛅ց㦡▩⛡ဵמ▾䖹᧊ᢅ☊᣹♁▮ց▢囱₱◸䕀å□磼晒竴ኩ▖狭牉▶炉╏偺ַ做Պ㚚ָ䚙▄愃֥䗐䛵┬⸠&ỈથỈ㧅塅ᒼׅ◅ᗅ㫞㵎ᝆ⬖੠㵖౅漖⅖਴病旅槅ŦᏅᗅ憔窠㌠㌠ⴶᶰᷱ庤毅寅ሰ圙帙㹀㏖⟅堖➙ڰ俅⯅橦ᜊ篅⽥㔶⩦≠囆搠䩀ࡖႅǖ橙ႅ㿅撠䫑䅀⠠ュ尰崙䟅咠碅潀䒅撅外埅怠ࢅ五⩦䲅䷠沅⿅恥⊅҅着ュ㢅㵮ఠ撅ᒦ䂅䫅ର⊅媅ᲅゅ粅࿅ಅ嚅㊅漙ᚅծ㪅َ⊅撨窅⧆䚅㒅悅ಅ憅傅㲅ʅ䂼ↅ摨ᲅ⯖Ⱉ禅㟨檅癶ↅ壁خ⪅㯅咅宥璅撠⪞ⶅ⒅榅ᕅ浠妅皰අ僦突䖅䁦庅䦅䶅ユ㖅悰ݦᶅ߅悅壦ᎅ爰㟅⯠࿅྅梅‹῅྅憔ᥠ沠盠⺰ఠ椰夰ᒅ㞅ᒼᄅㄅ愠䤅侅ᝠ຅㉖㤅玐ԅᤰẅベ㔅焅䔅愅⌠溰㟬㭐ࠀ䔅椅₅夅̅砠⌅焱㠠包岅厅炅㏖ᥠ䬅㠠欅瑆㬅▅抙朅䌅ᔖᬅ㴅癶漅砠包څ嶅罅ଅ溰㬅皅玅彰䈅嬅䴅羅Ⱉ娅缅悰॥垅猅唸嘅ៅ܅݆ࡖ丅渮ベ嘅憔䒠㘅⚅ڰ搅⸅⾅ḅ五琅縅ỹ搅憔ⵅᐅ熅ᒼ䠅అᝠ堥ࡖ堅尅橙䠅ࠅ⠅㶅㔶碠┅烅ⅶ倅ⴅỹ‵憔擀灥内刅⁁唸栵怵澅ఠ㏖䐵؅抙䐵燆㐵ህᤅ唸ᤠ㐵笅⾅捰㏖簵湀瀵橙刵数婮㐠者㈅㰑␵䮆ਠ殰⪠ⷥ㨠⪠䴠䛥幠䘠幠ᢀ੎ᨵ琵Ś䞎َ㢠爮墠㥠䨮㌅吅䐠ᄵ䒠ㄵव䈵皰翅ဠ⌠≠⚠≠ ᅂ 獫⁀૫₌䁂†ὂ⁬䁂†Iᅀ㘧ᅀ㏲䠠Ơᅀ⹠ᅀঠᅀ⥀ᅀ ⊱ဢ偅停䕭祽‱ဠ:䢰᤹䢰ᜭ勰ޭ䐠 ୰⌳亦⋎⋜䋀᳚⋖ဴ⋜⋁䗮ⷵ已⋙糕⌹ዔ丬೛恕ྸ堯稨䠶㛪ࣞ秠㨸砨䠨╒栾⻻戢⇣⓬砽吨䠰磈䣻ᳫȯ仴೏泸㏤楒栨⁗刳亣዆ዊ罇勁䷮␲䠸懪㠹秧˝㳚佃㠨㋜昹秡⋗樤拖砨䠾ီ&㋍戢ⰵဪ㣒栭戢ヤ拙㙄'㋛戵ဣ❄'‥擾拃ഷ်株᳄=⋒ᠢዐᎩ∰㋘㋆㋓峝䷲㋉狁䗡狊䠶ɞ⓬㋊⋓狈㋔塋ዏ㋖砾アラ㋘㽔ૈ䠵㋗䑄=㋚䨻戫㋔拔簶㛿㋂ヰ狑ሤ囸狅擳㠼ᐬ狙䨱ᙖ拒狟㠠䫒栦狍擠䫋勞狍狔塅狛ᑚ䫚刦ᛵ㓞楑ӆሲ曧㧦仵㛳㻻෯䛴罛烨瓐Ꮃ嘶䫀⣪ᕊ栭ラ䫂户穇楛ᓫᇾ⟮ḭユ峫层❂曤䳺笨槪秦岺ᓄ氬⫕栽⠽栳䈱簪栯䐿⃂ೇ対戡⧪擦丰櫊砸櫒样ီ⠤怠዇⫝̸櫟⫘ਪ䳼в䐷ဥ倶瓉櫏⫒櫍櫂㻻ᣏ䫑维䧬⫀⋖ࣲ⫁䗵界壌磪᫉罙ࣣ毮⫉晈烓ᛩ⫆择猭⫂⇼唳⫔⫏穇櫂櫀櫘樦櫊栴櫘ᨷ櫀嫈櫓ࣣ櫞櫑櫌櫌嫕櫟㳧䭄3櫜怫样⫟᫞嫛݈ӓ罄䧽制᫈⫞嵵畊瓚嫜⫇瓘㫂仦⫇㧱᫉㗱⫁ㅍ᫒⬣᫗㠭ጻ᫂᫏᫅櫔䘢嫝櫕判嫍嫍㫜䨣㫑嫎櫁櫕嫙櫏櫁嫞篹嫛櫖
... [46112 more characters cut, run the example to see the whole response]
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
{"type":"response-file-analysis","format":"json","id":"1","results":{"parse":{"files":[{"parsed":"[1,1,1,6,7,0,\"expr\",false,\"x <- 1\"],[1,1,1,1,1,3,\"SYMBOL\",true,\"x\"],[1,1,1,1,3,7,\"expr\",false,\"x\"],[1,3,1,4,2,7,\"LEFT_ASSIGN\",true,\"<-\"],[1,6,1,6,4,5,\"NUM_CONST\",true,\"1\"],[1,6,1,6,5,7,\"expr\",false,\"1\"],[2,1,2,5,16,0,\"expr\",false,\"x + 1\"],[2,1,2,1,10,12,\"SYMBOL\",true,\"x\"],[2,1,2,1,12,16,\"expr\",false,\"x\"],[2,3,2,3,11,16,\"'+'\",true,\"+\"],[2,5,2,5,13,14,\"NUM_CONST\",true,\"1\"],[2,5,2,5,14,16,\"expr\",false,\"1\"]","filePath":"/tmp/tmp-2550272-8EIXM8Fk6Ke2-.R"}],".meta":{}},"normalize":{"ast":{"type":"RProject","files":[{"root":{"type":"RExpressionList","children":[{"type":"RBinaryOp","location":[1,3,1,4],"lhs":{"type":"RSymbol","location":[1,1,1,1],"content":"x","lexeme":"x","info":{"fullRange":[1,1,1,1],"adToks":[],"id":0,"parent":2,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-2550272-8EIXM8Fk6Ke2-.R"}},"rhs":{"location":[1,6,1,6],"lexeme":"1","info":{"fullRange":[1,6,1,6],"adToks":[],"id":1,"parent":2,"role":"bin-r","index":1,"nest":0,"file":"/tmp/tmp-2550272-8EIXM8Fk6Ke2-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,1,1,6],"adToks":[],"id":2,"parent":6,"nest":0,"file":"/tmp/tmp-2550272-8EIXM8Fk6Ke2-.R","index":0,"role":"el-c"}},{"type":"RBinaryOp","location":[2,3,2,3],"lhs":{"type":"RSymbol","location":[2,1,2,1],"content":"x","lexeme":"x","info":{"fullRange":[2,1,2,1],"adToks":[],"id":3,"parent":5,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-2550272-8EIXM8Fk6Ke2-.R"}},"rhs":{"location":[2,5,2,5],"lexeme":"1","info":{"fullRange":[2,5,2,5],"adToks":[],"id":4,"parent":5,"role":"bin-r","index":1,"nest":0,"file":"/tmp/tmp-2550272-8EIXM8Fk6Ke2-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"operator":"+","lexeme":"+","info":{"fullRange":[2,1,2,5],"adToks":[],"id":5,"parent":6,"nest":0,"file":"/tmp/tmp-2550272-8EIXM8Fk6Ke2-.R","index":1,"role":"el-c"}}],"info":{"adToks":[],"id":6,"nest":0,"file":"/tmp/tmp-2550272-8EIXM8Fk6Ke2-.R","role":"root","index":0}},"filePath":"/tmp/tmp-2550272-8EIXM8Fk6Ke2-.R"}],"info":{"id":7}},".meta":{}},"dataflow":{"unknownReferences":[],"in":[{"nodeId":2,"name":"<-","type":2},{"nodeId":5,"name":"+","type":2}],"out":[{"nodeId":0,"name":"x","type":4,"definedAt":2,"value":[1]}],"environment":{"level":0,"current":{"id":168,"parent":"<BuiltInEnvironment>","memory":[["x",[{"nodeId":0,"name":"x","type":4,"definedAt":2,"value":[1]}]],["#sink:output",[{"nodeId":5,"name":"#sink:output","type":4,"definedAt":5,"cds":[]}]]],"globalEnv":true}},"graph":{"rootVertices":[1,0,2,3,4,5],"vertexInformation":[[1,{"tag":"value","id":1}],[0,{"tag":"vdef","id":0,"source":[1]}],[2,{"tag":"fcall","id":2,"name":"<-","onlyBuiltin":true,"args":[{"nodeId":0,"type":32},{"nodeId":1,"type":32}],"origin":["builtin:assign"]}],[3,{"tag":"use","id":3}],[4,{"tag":"value","id":4}],[5,{"tag":"fcall","id":5,"name":"+","onlyBuiltin":true,"args":[{"nodeId":3,"type":32},{"nodeId":4,"type":32}],"origin":["builtin:d"]}]],"edgeInformation":[[2,[[1,{"types":65}],[0,{"types":72}],["built-in:<-",{"types":5}],[3,{"types":4096}]]],[1,[[0,{"types":4096}]]],[0,[[2,{"types":4098}],[1,{"types":2}]]],[5,[[3,{"types":65}],[4,{"types":65}],["built-in:+",{"types":5}]]],[3,[[0,{"types":1}],[4,{"types":4096}]]],[4,[[5,{"types":4096}]]]],"_unknownSideEffects":[],"_ambientAccess":[[5,{"reads":["#options","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}]]},"entryPoint":2,"cfgEntry":1,"exitPoints":[{"type":0,"nodeId":5}],"hooks":[],".meta":{}}}}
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
{"type":"response-slice","id":"2","results":{"slice":{"timesHitThreshold":0,"result":[3,0,2,1],"slicedFor":[3,3],"freeNames":[],".meta":{}},"reconstruct":{"code":"x <- 1\nx","files":[{"path":"/tmp/tmp-2550272-8EIXM8Fk6Ke2-.R","code":"x <- 1\nx"}],"linesWithAutoSelected":0,".meta":{}}}}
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

You are running flowR v2.17.23 (use :version for details). Check for newer releases and per-install upgrade steps (Docker, npm, source) at:
  https://github.com/flowr-analysis/flowr/releases
```

</details>
				
```json
{"type":"response-repl-execution","id":"1","result":"\nIf enabled ('--r-session-access' and if using the 'r-shell' engine), you can just enter R expressions which get evaluated right away:\nR> 1 + 1\n[1] 2\n\nBesides that, you can use the following commands. The scripts can accept further arguments. In general, those ending with [*] may be called with and without the star. \nThere are the following basic commands:\n  :controlflow[*]     Get mermaid code for the control-flow graph of R code (star: Returns the URL to mermaid.live) (aliases: :cfg, :cf)\n     variants: :controlflowbb[*] (:cfgb, :cfb)\n  :dataflow[*]        Get mermaid code for the dataflow graph (star: Returns the URL to mermaid.live) (aliases: :d, :df)\n     variants: :dataflowascii (:df!), :dataflowsilent (:d#, :df#), :dataflowsimple[*] (:ds, :dfs)\n  :execute            Execute the given code as R code. This requires the `--r-session-access` flag to be set and requires the r-shell engine. (aliases: :e, :r)\n  :help               Show help information (aliases: :h, :?)\n  :normalize[*]       Get mermaid code for the normalized AST of R code (star: Returns the URL to mermaid.live) (alias: :n)\n     variants: :normalize# (:n#)\n  :parse              Prints ASCII Art of the parsed, unmodified AST (alias: :p)\n  :query[*]           Query the given R code (use 'help' for more information) (star: Similar to query, but returns the output in json format.)\n  :quit               End the repl (aliases: :q, :exit)\n  :signature          Inspect and extend the signature database: `query` (identical to :query @signature), `info <name>` for where a function comes from (identical to :query @signature --origins), `add <path>` to mount another database/source, `download` to fetch the full-history database. (alias: :sig)\n  :version            Prints the version of flowR as well as the current version of R\n\nFurthermore, you can directly call the following scripts which accept arguments. If you are unsure, try to add --help after the command.\n  :benchmark          Benchmark the static backwards slicer\n  :slicer             Static backwards executable slicer for R\n  :summarizer         Summarize the results of the benchmark\n\nYou can combine commands by separating them with a semicolon ;.\n\nCommands that accept a file path support two path prefixes:\n  file://<path>   run the command once on the given file or folder\n  watch://<path>  re-run the command whenever the file (or any file in the folder) changes\n                     Press Ctrl+C or enter any other command to leave watch mode.\n\nYou are running flowR v2.17.23 (use :version for details). Check for newer releases and per-install upgrade steps (Docker, npm, source) at:\n  https://github.com/flowr-analysis/flowr/releases\n","stream":"stdout"}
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
{"type":"response-file-analysis","format":"json","id":"1","results":{"parse":{"files":[{"parsed":"[1,1,1,15,10,0,\"expr\",false,\"library(ggplot)\"],[1,1,1,7,1,3,\"SYMBOL_FUNCTION_CALL\",true,\"library\"],[1,1,1,7,3,10,\"expr\",false,\"library\"],[1,8,1,8,2,10,\"'('\",true,\"(\"],[1,9,1,14,4,6,\"SYMBOL\",true,\"ggplot\"],[1,9,1,14,6,10,\"expr\",false,\"ggplot\"],[1,15,1,15,5,10,\"')'\",true,\")\"],[2,1,2,14,23,0,\"expr\",false,\"library(dplyr)\"],[2,1,2,7,14,16,\"SYMBOL_FUNCTION_CALL\",true,\"library\"],[2,1,2,7,16,23,\"expr\",false,\"library\"],[2,8,2,8,15,23,\"'('\",true,\"(\"],[2,9,2,13,17,19,\"SYMBOL\",true,\"dplyr\"],[2,9,2,13,19,23,\"expr\",false,\"dplyr\"],[2,14,2,14,18,23,\"')'\",true,\")\"],[3,1,3,14,36,0,\"expr\",false,\"library(readr)\"],[3,1,3,7,27,29,\"SYMBOL_FUNCTION_CALL\",true,\"library\"],[3,1,3,7,29,36,\"expr\",false,\"library\"],[3,8,3,8,28,36,\"'('\",true,\"(\"],[3,9,3,13,30,32,\"SYMBOL\",true,\"readr\"],[3,9,3,13,32,36,\"expr\",false,\"readr\"],[3,14,3,14,31,36,\"')'\",true,\")\"],[5,1,5,25,42,-59,\"COMMENT\",true,\"# read data with read_csv\"],[6,1,6,28,59,0,\"expr\",false,\"data <- read_csv('data.csv')\"],[6,1,6,4,45,47,\"SYMBOL\",true,\"data\"],[6,1,6,4,47,59,\"expr\",false,\"data\"],[6,6,6,7,46,59,\"LEFT_ASSIGN\",true,\"<-\"],[6,9,6,28,57,59,\"expr\",false,\"read_csv('data.csv')\"],[6,9,6,16,48,50,\"SYMBOL_FUNCTION_CALL\",true,\"read_csv\"],[6,9,6,16,50,57,\"expr\",false,\"read_csv\"],[6,17,6,17,49,57,\"'('\",true,\"(\"],[6,18,6,27,51,53,\"STR_CONST\",true,\"'data.csv'\"],[6,18,6,27,53,57,\"expr\",false,\"'data.csv'\"],[6,28,6,28,52,57,\"')'\",true,\")\"],[7,1,7,30,76,0,\"expr\",false,\"data2 <- read_csv('data2.csv')\"],[7,1,7,5,62,64,\"SYMBOL\",true,\"data2\"],[7,1,7,5,64,76,\"expr\",false,\"data2\"],[7,7,7,8,63,76,\"LEFT_ASSIGN\",true,\"<-\"],[7,10,7,30,74,76,\"expr\",false,\"read_csv('data2.csv')\"],[7,10,7,17,65,67,\"SYMBOL_FUNCTION_CALL\",true,\"read_csv\"],[7,10,7,17,67,74,\"expr\",false,\"read_csv\"],[7,18,7,18,66,74,\"'('\",true,\"(\"],[7,19,7,29,68,70,\"STR_CONST\",true,\"'data2.csv'\"],[7,19,7,29,70,74,\"expr\",false,\"'data2.csv'\"],[7,30,7,30,69,74,\"')'\",true,\")\"],[9,1,9,17,98,0,\"expr\",false,\"m <- mean(data$x)\"],[9,1,9,1,81,83,\"SYMBOL\",true,\"m\"],[9,1,9,1,83,98,\"expr\",false,\"m\"],[9,3,9,4,82,98,\"LEFT_ASSIGN\",true,\"<-\"],[9,6,9,17,96,98,\"expr\",false,\"mean(data$x)\"],[9,6,9,9,84,86,\"SYMBOL_FUNCTION_CALL\",true,\"mean\"],[9,6,9,9,86,96,\"expr\",false,\"mean\"],[9,10,9,10,85,96,\"'('\",true,\"(\"],[9,11,9,16,91,96,\"expr\",false,\"data$x\"],[9,11,9,14,87,89,\"SYMBOL\",true,\"data\"],[9,11,9,14,89,91,\"expr\",false,\"data\"],[9,15,9,15,88,91,\"'$'\",true,\"$\"],[9,16,9,16,90,91,\"SYMBOL\",true,\"x\"],[9,17,9,17,92,96,\"')'\",true,\")\"],[10,1,10,8,110,0,\"expr\",false,\"print(m)\"],[10,1,10,5,101,103,\"SYMBOL_FUNCTION_CALL\",true,\"print\"],[10,1,10,5,103,110,\"expr\",false,\"print\"],[10,6,10,6,102,110,\"'('\",true,\"(\"],[10,7,10,7,104,106,\"SYMBOL\",true,\"m\"],[10,7,10,7,106,110,\"expr\",false,\"m\"],[10,8,10,8,105,110,\"')'\",true,\")\"],[12,1,14,20,158,0,\"expr\",false,\"data %>%\\n\\tggplot(aes(x = x, y = y)) +\\n\\tgeom_point()\"],[12,1,13,33,149,158,\"expr\",false,\"data %>%\\n\\tggplot(aes(x = x, y = y))\"],[12,1,12,4,116,118,\"SYMBOL\",true,\"data\"],[12,1,12,4,118,149,\"expr\",false,\"data\"],[12,6,12,8,117,149,\"SPECIAL\",true,\"%>%\"],[13,9,13,33,147,149,\"expr\",false,\"ggplot(aes(x = x, y = y))\"],[13,9,13,14,120,122,\"SYMBOL_FUNCTION_CALL\",true,\"ggplot\"],[13,9,13,14,122,147,\"expr\",false,\"ggplot\"],[13,15,13,15,121,147,\"'('\",true,\"(\"],[13,16,13,32,142,147,\"expr\",false,\"aes(x = x, y = y)\"],[13,16,13,18,123,125,\"SYMBOL_FUNCTION_CALL\",true,\"aes\"],[13,16,13,18,125,142,\"expr\",false,\"aes\"],[13,19,13,19,124,142,\"'('\",true,\"(\"],[13,20,13,20,126,142,\"SYMBOL_SUB\",true,\"x\"],[13,22,13,22,127,142,\"EQ_SUB\",true,\"=\"],[13,24,13,24,128,130,\"SYMBOL\",true,\"x\"],[13,24,13,24,130,142,\"expr\",false,\"x\"],[13,25,13,25,129,142,\"','\",true,\",\"],[13,27,13,27,134,142,\"SYMBOL_SUB\",true,\"y\"],[13,29,13,29,135,142,\"EQ_SUB\",true,\"=\"],[13,31,13,31,136,138,\"SYMBOL\",true,\"y\"],[13,31,13,31,138,142,\"expr\",false,\"y\"],[13,32,13,32,137,142,\"')'\",true,\")\"],[13,33,13,33,143,147,\"')'\",true,\")\"],[13,35,13,35,148,158,\"'+'\",true,\"+\"],[14,9,14,20,156,158,\"expr\",false,\"geom_point()\"],[14,9,14,18,151,153,\"SYMBOL_FUNCTION_CALL\",true,\"geom_point\"],[14,9,14,18,153,156,\"expr\",false,\"geom_point\"],[14,19,14,19,152,156,\"'('\",true,\"(\"],[14,20,14,20,154,156,\"')'\",true,\")\"],[16,1,16,22,184,0,\"expr\",false,\"plot(data2$x, data2$y)\"],[16,1,16,4,163,165,\"SYMBOL_FUNCTION_CALL\",true,\"plot\"],[16,1,16,4,165,184,\"expr\",false,\"plot\"],[16,5,16,5,164,184,\"'('\",true,\"(\"],[16,6,16,12,170,184,\"expr\",false,\"data2$x\"],[16,6,16,10,166,168,\"SYMBOL\",true,\"data2\"],[16,6,16,10,168,170,\"expr\",false,\"data2\"],[16,11,16,11,167,170,\"'$'\",true,\"$\"],[16,12,16,12,169,170,\"SYMBOL\",true,\"x\"],[16,13,16,13,171,184,\"','\",true,\",\"],[16,15,16,21,179,184,\"expr\",false,\"data2$y\"],[16,15,16,19,175,177,\"SYMBOL\",true,\"data2\"],[16,15,16,19,177,179,\"expr\",false,\"data2\"],[16,20,16,20,176,179,\"'$'\",true,\"$\"],[16,21,16,21,178,179,\"SYMBOL\",true,\"y\"],[16,22,16,22,180,184,\"')'\",true,\")\"],[17,1,17,24,209,0,\"expr\",false,\"points(data2$x, data2$y)\"],[17,1,17,6,188,190,\"SYMBOL_FUNCTION_CALL\",true,\"points\"],[17,1,17,6,190,209,\"expr\",false,\"points\"],[17,7,17,7,189,209,\"'('\",true,\"(\"],[17,8,17,14,195,209,\"expr\",false,\"data2$x\"],[17,8,17,12,191,193,\"SYMBOL\",true,\"data2\"],[17,8,17,12,193,195,\"expr\",false,\"data2\"],[17,13,17,13,192,195,\"'$'\",true,\"$\"],[17,14,17,14,194,195,\"SYMBOL\",true,\"x\"],[17,15,17,15,196,209,\"','\",true,\",\"],[17,17,17,23,204,209,\"expr\",false,\"data2$y\"],[17,17,17,21,200,202,\"SYMBOL\",true,\"data2\"],[17,17,17,21,202,204,\"expr\",false,\"data2\"],[17,22,17,22,201,204,\"'$'\",true,\"$\"],[17,23,17,23,203,204,\"SYMBOL\",true,\"y\"],[17,24,17,24,205,209,\"')'\",true,\")\"],[19,1,19,20,235,0,\"expr\",false,\"print(mean(data2$k))\"],[19,1,19,5,215,217,\"SYMBOL_FUNCTION_CALL\",true,\"print\"],[19,1,19,5,217,235,\"expr\",false,\"print\"],[19,6,19,6,216,235,\"'('\",true,\"(\"],[19,7,19,19,230,235,\"expr\",false,\"mean(data2$k)\"],[19,7,19,10,218,220,\"SYMBOL_FUNCTION_CALL\",true,\"mean\"],[19,7,19,10,220,230,\"expr\",false,\"mean\"],[19,11,19,11,219,230,\"'('\",true,\"(\"],[19,12,19,18,225,230,\"expr\",false,\"data2$k\"],[19,12,19,16,221,223,\"SYMBOL\",true,\"data2\"],[19,12,19,16,223,225,\"expr\",false,\"data2\"],[19,17,19,17,222,225,\"'$'\",true,\"$\"],[19,18,19,18,224,225,\"SYMBOL\",true,\"k\"],[19,19,19,19,226,230,\"')'\",true,\")\"],[19,20,19,20,231,235,\"')'\",true,\")\"]","filePath":"/tmp/tmp-2550272-La1A109UT3fi-.R"}],".meta":{}},"normalize":{"ast":{"type":"RProject","files":[{"root":{"type":"RExpressionList","children":[{"type":"RFunctionCall","named":true,"location":[1,1,1,7],"lexeme":"library","functionName":{"type":"RSymbol","location":[1,1,1,7],"content":"library","lexeme":"library","info":{"fullRange":[1,1,1,15],"adToks":[],"id":0,"parent":3,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-2550272-La1A109UT3fi-.R"}},"arguments":[{"type":"RArgument","location":[1,9,1,14],"lexeme":"ggplot","value":{"type":"RSymbol","location":[1,9,1,14],"content":"ggplot","lexeme":"ggplot","info":{"fullRange":[1,9,1,14],"adToks":[],"id":1,"parent":2,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-2550272-La1A109UT3fi-.R"}},"info":{"fullRange":[1,9,1,14],"adToks":[],"id":2,"parent":3,"nest":0,"file":"/tmp/tmp-2550272-La1A109UT3fi-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[1,1,1,15],"adToks":[],"id":3,"parent":90,"nest":0,"file":"/tmp/tmp-2550272-La1A109UT3fi-.R","index":0,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[2,1,2,7],"lexeme":"library","functionName":{"type":"RSymbol","location":[2,1,2,7],"content":"library","lexeme":"library","info":{"fullRange":[2,1,2,14],"adToks":[],"id":4,"parent":7,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-2550272-La1A109UT3fi-.R"}},"arguments":[{"type":"RArgument","location":[2,9,2,13],"lexeme":"dplyr","value":{"type":"RSymbol","location":[2,9,2,13],"content":"dplyr","lexeme":"dplyr","info":{"fullRange":[2,9,2,13],"adToks":[],"id":5,"parent":6,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-2550272-La1A109UT3fi-.R"}},"info":{"fullRange":[2,9,2,13],"adToks":[],"id":6,"parent":7,"nest":0,"file":"/tmp/tmp-2550272-La1A109UT3fi-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[2,1,2,14],"adToks":[],"id":7,"parent":90,"nest":0,"file":"/tmp/tmp-2550272-La1A109UT3fi-.R","index":1,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[3,1,3,7],"lexeme":"library","functionName":{"type":"RSymbol","location":[3,1,3,7],"content":"library","lexeme":"library","info":{"fullRange":[3,1,3,14],"adToks":[],"id":8,"parent":11,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-2550272-La1A109UT3fi-.R"}},"arguments":[{"type":"RArgument","location":[3,9,3,13],"lexeme":"readr","value":{"type":"RSymbol","location":[3,9,3,13],"content":"readr","lexeme":"readr","info":{"fullRange":[3,9,3,13],"adToks":[],"id":9,"parent":10,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-2550272-La1A109UT3fi-.R"}},"info":{"fullRange":[3,9,3,13],"adToks":[],"id":10,"parent":11,"nest":0,"file":"/tmp/tmp-2550272-La1A109UT3fi-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[3,1,3,14],"adToks":[],"id":11,"parent":90,"nest":0,"file":"/tmp/tmp-2550272-La1A109UT3fi-.R","index":2,"role":"el-c"}},{"type":"RBinaryOp","location":[6,6,6,7],"lhs":{"type":"RSymbol","location":[6,1,6,4],"content":"data","lexeme":"data","info":{"fullRange":[6,1,6,4],"adToks":[],"id":12,"parent":17,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-2550272-La1A109UT3fi-.R"}},"rhs":{"type":"RFunctionCall","named":true,"location":[6,9,6,16],"lexeme":"read_csv","functionName":{"type":"RSymbol","location":[6,9,6,16],"content":"read_csv","lexeme":"read_csv","info":{"fullRange":[6,9,6,28],"adToks":[],"id":13,"parent":16,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-2550272-La1A109UT3fi-.R"}},"arguments":[{"type":"RArgument","location":[6,18,6,27],"lexeme":"'data.csv'","value":{"type":"RString","location":[6,18,6,27],"content":{"str":"data.csv","quotes":"'"},"lexeme":"'data.csv'","info":{"fullRange":[6,18,6,27],"adToks":[],"id":14,"parent":15,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-2550272-La1A109UT3fi-.R"}},"info":{"fullRange":[6,18,6,27],"adToks":[],"id":15,"parent":16,"nest":0,"file":"/tmp/tmp-2550272-La1A109UT3fi-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[6,9,6,28],"adToks":[],"id":16,"parent":17,"nest":0,"file":"/tmp/tmp-2550272-La1A109UT3fi-.R","index":1,"role":"bin-r"}},"operator":"<-","lexeme":"<-","info":{"fullRange":[6,1,6,28],"adToks":[{"type":"RComment","location":[5,1,5,25],"lexeme":"# read data with read_csv","info":{"fullRange":[6,1,6,28],"adToks":[]}}],"id":17,"parent":90,"nest":0,"file":"/tmp/tmp-2550272-La1A109UT3fi-.R","index":3,"role":"el-c"}},{"type":"RBinaryOp","location":[7,7,7,8],"lhs":{"type":"RSymbol","location":[7,1,7,5],"content":"data2","lexeme":"data2","info":{"fullRange":[7,1,7,5],"adToks":[],"id":18,"parent":23,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-2550272-La1A109UT3fi-.R"}},"rhs":{"type":"RFunctionCall","named":true,"location":[7,10,7,17],"lexeme":"read_csv","functionName":{"type":"RSymbol","location":[7,10,7,17],"content":"read_csv","lexeme":"read_csv","info":{"fullRange":[7,10,7,30],"adToks":[],"id":19,"parent":22,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-2550272-La1A109UT3fi-.R"}},"arguments":[{"type":"RArgument","location":[7,19,7,29],"lexeme":"'data2.csv'","value":{"type":"RString","location":[7,19,7,29],"content":{"str":"data2.csv","quotes":"'"},"lexeme":"'data2.csv'","info":{"fullRange":[7,19,7,29],"adToks":[],"id":20,"parent":21,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-2550272-La1A109UT3fi-.R"}},"info":{"fullRange":[7,19,7,29],"adToks":[],"id":21,"parent":22,"nest":0,"file":"/tmp/tmp-2550272-La1A109UT3fi-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[7,10,7,30],"adToks":[],"id":22,"parent":23,"nest":0,"file":"/tmp/tmp-2550272-La1A109UT3fi-.R","index":1,"role":"bin-r"}},"operator":"<-","lexeme":"<-","info":{"fullRange":[7,1,7,30],"adToks":[],"id":23,"parent":90,"nest":0,"file":"/tmp/tmp-2550272-La1A109UT3fi-.R","index":4,"role":"el-c"}},{"type":"RBinaryOp","location":[9,3,9,4],"lhs":{"type":"RSymbol","location":[9,1,9,1],"content":"m","lexeme":"m","info":{"fullRange":[9,1,9,1],"adToks":[],"id":24,"parent":32,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-2550272-La1A109UT3fi-.R"}},"rhs":{"type":"RFunctionCall","named":true,"location":[9,6,9,9],"lexeme":"mean","functionName":{"type":"RSymbol","location":[9,6,9,9],"content":"mean","lexeme":"mean","info":{"fullRange":[9,6,9,17],"adToks":[],"id":25,"parent":31,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-2550272-La1A109UT3fi-.R"}},"arguments":[{"type":"RArgument","location":[9,11,9,16],"lexeme":"data$x","value":{"type":"RAccess","location":[9,15,9,15],"lexeme":"$","accessed":{"type":"RSymbol","location":[9,11,9,14],"content":"data","lexeme":"data","info":{"fullRange":[9,11,9,14],"adToks":[],"id":26,"parent":29,"role":"acc","index":0,"nest":0,"file":"/tmp/tmp-2550272-La1A109UT3fi-.R"}},"operator":"$","access":[{"type":"RArgument","location":[9,16,9,16],"lexeme":"x","value":{"type":"RSymbol","location":[9,16,9,16],"content":"x","lexeme":"x","info":{"fullRange":[9,16,9,16],"adToks":[],"id":27,"parent":28,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-2550272-La1A109UT3fi-.R"}},"info":{"fullRange":[9,16,9,16],"adToks":[],"id":28,"parent":29,"nest":0,"file":"/tmp/tmp-2550272-La1A109UT3fi-.R","index":1,"role":"idx-acc"}}],"info":{"fullRange":[9,11,9,16],"adToks":[],"id":29,"parent":30,"nest":0,"file":"/tmp/tmp-2550272-La1A109UT3fi-.R","index":0,"role":"arg-v"}},"info":{"fullRange":[9,11,9,16],"adToks":[],"id":30,"parent":31,"nest":0,"file":"/tmp/tmp-2550272-La1A109UT3fi-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[9,6,9,17],"adToks":[],"id":31,"parent":32,"nest":0,"file":"/tmp/tmp-2550272-La1A109UT3fi-.R","index":1,"role":"bin-r"}},"operator":"<-","lexeme":"<-","info":{"fullRange":[9,1,9,17],"adToks":[],"id":32,"parent":90,"nest":0,"file":"/tmp/tmp-2550272-La1A109UT3fi-.R","index":5,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[10,1,10,5],"lexeme":"print","functionName":{"type":"RSymbol","location":[10,1,10,5],"content":"print","lexeme":"print","info":{"fullRange":[10,1,10,8],"adToks":[],"id":33,"parent":36,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-2550272-La1A109UT3fi-.R"}},"arguments":[{"type":"RArgument","location":[10,7,10,7],"lexeme":"m","value":{"type":"RSymbol","location":[10,7,10,7],"content":"m","lexeme":"m","info":{"fullRange":[10,7,10,7],"adToks":[],"id":34,"parent":35,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-2550272-La1A109UT3fi-.R"}},"info":{"fullRange":[10,7,10,7],"adToks":[],"id":35,"parent":36,"nest":0,"file":"/tmp/tmp-2550272-La1A109UT3fi-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[10,1,10,8],"adToks":[],"id":36,"parent":90,"nest":0,"file":"/tmp/tmp-2550272-La1A109UT3fi-.R","index":6,"role":"el-c"}},{"type":"RBinaryOp","location":[13,35,13,35],"lhs":{"type":"RFunctionCall","named":true,"infixSpecial":true,"lexeme":"data %>%\n\tggplot(aes(x = x, y = y))","location":[12,6,12,8],"functionName":{"type":"RSymbol","location":[12,6,12,8],"lexeme":"%>%","content":"%>%","info":{"id":37,"parent":52,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-2550272-La1A109UT3fi-.R"}},"arguments":[{"type":"RArgument","location":[12,1,12,4],"value":{"type":"RSymbol","location":[12,1,12,4],"content":"data","lexeme":"data","info":{"fullRange":[12,1,12,4],"adToks":[],"id":38,"parent":39,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-2550272-La1A109UT3fi-.R"}},"lexeme":"data","info":{"id":39,"parent":52,"nest":0,"file":"/tmp/tmp-2550272-La1A109UT3fi-.R","index":1,"role":"call-arg"}},{"type":"RArgument","location":[13,9,13,14],"value":{"type":"RFunctionCall","named":true,"location":[13,9,13,14],"lexeme":"ggplot","functionName":{"type":"RSymbol","location":[13,9,13,14],"content":"ggplot","lexeme":"ggplot","info":{"fullRange":[13,9,13,33],"adToks":[],"id":40,"parent":50,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-2550272-La1A109UT3fi-.R"}},"arguments":[{"type":"RArgument","location":[13,16,13,32],"lexeme":"aes(x = x, y = y)","value":{"type":"RFunctionCall","named":true,"location":[13,16,13,18],"lexeme":"aes","functionName":{"type":"RSymbol","location":[13,16,13,18],"content":"aes","lexeme":"aes","info":{"fullRange":[13,16,13,32],"adToks":[],"id":41,"parent":48,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-2550272-La1A109UT3fi-.R"}},"arguments":[{"type":"RArgument","location":[13,20,13,20],"lexeme":"x","name":{"type":"RSymbol","location":[13,20,13,20],"content":"x","lexeme":"x","info":{"fullRange":[13,20,13,20],"adToks":[],"id":42,"parent":44,"role":"arg-n","index":0,"nest":0,"file":"/tmp/tmp-2550272-La1A109UT3fi-.R"}},"value":{"type":"RSymbol","location":[13,24,13,24],"content":"x","lexeme":"x","info":{"fullRange":[13,24,13,24],"adToks":[],"id":43,"parent":44,"role":"arg-v","index":1,"nest":0,"file":"/tmp/tmp-2550272-La1A109UT3fi-.R"}},"info":{"fullRange":[13,20,13,20],"adToks":[],"id":44,"parent":48,"nest":0,"file":"/tmp/tmp-2550272-La1A109UT3fi-.R","index":1,"role":"call-arg"}},{"type":"RArgument","location":[13,27,13,27],"lexeme":"y","name":{"type":"RSymbol","location":[13,27,13,27],"content":"y","lexeme":"y","info":{"fullRange":[13,27,13,27],"adToks":[],"id":45,"parent":47,"role":"arg-n","index":0,"nest":0,"file":"/tmp/tmp-2550272-La1A109UT3fi-.R"}},"value":{"type":"RSymbol","location":[13,31,13,31],"content":"y","lexeme":"y","info":{"fullRange":[13,31,13,31],"adToks":[],"id":46,"parent":47,"role":"arg-v","index":1,"nest":0,"file":"/tmp/tmp-2550272-La1A109UT3fi-.R"}},"info":{"fullRange":[13,27,13,27],"adToks":[],"id":47,"parent":48,"nest":0,"file":"/tmp/tmp-2550272-La1A109UT3fi-.R","index":2,"role":"call-arg"}}],"info":{"fullRange":[13,16,13,32],"adToks":[],"id":48,"parent":49,"nest":0,"file":"/tmp/tmp-2550272-La1A109UT3fi-.R","index":0,"role":"arg-v"}},"info":{"fullRange":[13,16,13,32],"adToks":[],"id":49,"parent":50,"nest":0,"file":"/tmp/tmp-2550272-La1A109UT3fi-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[13,9,13,33],"adToks":[],"id":50,"parent":51,"nest":0,"file":"/tmp/tmp-2550272-La1A109UT3fi-.R","index":0,"role":"arg-v"}},"lexeme":"ggplot","info":{"id":51,"parent":52,"nest":0,"file":"/tmp/tmp-2550272-La1A109UT3fi-.R","index":2,"role":"call-arg"}}],"info":{"adToks":[],"id":52,"parent":55,"nest":0,"file":"/tmp/tmp-2550272-La1A109UT3fi-.R","role":"bin-l"}},"rhs":{"type":"RFunctionCall","named":true,"location":[14,9,14,18],"lexeme":"geom_point","functionName":{"type":"RSymbol","location":[14,9,14,18],"content":"geom_point","lexeme":"geom_point","info":{"fullRange":[14,9,14,20],"adToks":[],"id":53,"parent":54,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-2550272-La1A109UT3fi-.R"}},"arguments":[],"info":{"fullRange":[14,9,14,20],"adToks":[],"id":54,"parent":55,"nest":0,"file":"/tmp/tmp-2550272-La1A109UT3fi-.R","index":1,"role":"bin-r"}},"operator":"+","lexeme":"+","info":{"fullRange":[12,1,14,20],"adToks":[],"id":55,"parent":90,"nest":0,"file":"/tmp/tmp-2550272-La1A109UT3fi-.R","index":7,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[16,1,16,4],"lexeme":"plot","functionName":{"type":"RSymbol","location":[16,1,16,4],"content":"plot","lexeme":"plot","info":{"fullRange":[16,1,16,22],"adToks":[],"id":56,"parent":67,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-2550272-La1A109UT3fi-.R"}},"arguments":[{"type":"RArgument","location":[16,6,16,12],"lexeme":"data2$x","value":{"type":"RAccess","location":[16,11,16,11],"lexeme":"$","accessed":{"t
... [1030278 more characters cut, run the example to see the whole response]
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
