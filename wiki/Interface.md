_<span title="an overview of flowR's interface">Generated</span> from '[wiki-interface.ts](https://github.com/flowr-analysis/flowr/tree/main/src/documentation/wiki-interface.ts "src/documentation/wiki-interface.ts")' on 2026-12-26, 17:25:03 UTC (v2.17.23, R v4.6.2), do not edit directly._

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
Query: linter (27 ms)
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
        - **shareQueries** [optional] _Answer the same query only once for as long as its result is in use, and all through a linter run._ (boolean)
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
{"type":"response-file-analysis","format":"json","id":"1","results":{"parse":{"files":[{"parsed":"[1,1,1,6,7,0,\"expr\",false,\"x <- 1\"],[1,1,1,1,1,3,\"SYMBOL\",true,\"x\"],[1,1,1,1,3,7,\"expr\",false,\"x\"],[1,3,1,4,2,7,\"LEFT_ASSIGN\",true,\"<-\"],[1,6,1,6,4,5,\"NUM_CONST\",true,\"1\"],[1,6,1,6,5,7,\"expr\",false,\"1\"],[2,1,2,5,16,0,\"expr\",false,\"x + 1\"],[2,1,2,1,10,12,\"SYMBOL\",true,\"x\"],[2,1,2,1,12,16,\"expr\",false,\"x\"],[2,3,2,3,11,16,\"'+'\",true,\"+\"],[2,5,2,5,13,14,\"NUM_CONST\",true,\"1\"],[2,5,2,5,14,16,\"expr\",false,\"1\"]","filePath":"/tmp/tmp-1048370-XIFEIr6KfHv8-.R"}],".meta":{}},"normalize":{"ast":{"type":"RProject","files":[{"root":{"type":"RExpressionList","children":[{"type":"RBinaryOp","location":[1,3,1,4],"lhs":{"type":"RSymbol","location":[1,1,1,1],"content":"x","lexeme":"x","info":{"fullRange":[1,1,1,1],"adToks":[],"id":0,"parent":2,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-1048370-XIFEIr6KfHv8-.R"}},"rhs":{"location":[1,6,1,6],"lexeme":"1","info":{"fullRange":[1,6,1,6],"adToks":[],"id":1,"parent":2,"role":"bin-r","index":1,"nest":0,"file":"/tmp/tmp-1048370-XIFEIr6KfHv8-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,1,1,6],"adToks":[],"id":2,"parent":6,"nest":0,"file":"/tmp/tmp-1048370-XIFEIr6KfHv8-.R","index":0,"role":"el-c"}},{"type":"RBinaryOp","location":[2,3,2,3],"lhs":{"type":"RSymbol","location":[2,1,2,1],"content":"x","lexeme":"x","info":{"fullRange":[2,1,2,1],"adToks":[],"id":3,"parent":5,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-1048370-XIFEIr6KfHv8-.R"}},"rhs":{"location":[2,5,2,5],"lexeme":"1","info":{"fullRange":[2,5,2,5],"adToks":[],"id":4,"parent":5,"role":"bin-r","index":1,"nest":0,"file":"/tmp/tmp-1048370-XIFEIr6KfHv8-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"operator":"+","lexeme":"+","info":{"fullRange":[2,1,2,5],"adToks":[],"id":5,"parent":6,"nest":0,"file":"/tmp/tmp-1048370-XIFEIr6KfHv8-.R","index":1,"role":"el-c"}}],"info":{"adToks":[],"id":6,"nest":0,"file":"/tmp/tmp-1048370-XIFEIr6KfHv8-.R","role":"root","index":0}},"filePath":"/tmp/tmp-1048370-XIFEIr6KfHv8-.R"}],"info":{"id":7}},".meta":{}},"dataflow":{"unknownReferences":[],"in":[{"nodeId":2,"name":"<-","type":2},{"nodeId":5,"name":"+","type":2}],"out":[{"nodeId":0,"name":"x","type":4,"definedAt":2,"value":[1]}],"environment":{"level":0,"current":{"id":118,"parent":"<BuiltInEnvironment>","memory":[["x",[{"nodeId":0,"name":"x","type":4,"definedAt":2,"value":[1]}]],["#sink:output",[{"nodeId":5,"name":"#sink:output","type":4,"definedAt":5,"cds":[]}]]],"globalEnv":true}},"graph":{"rootVertices":[1,0,2,3,4,5],"vertexInformation":[[1,{"tag":"value","id":1}],[0,{"tag":"vdef","id":0,"source":[1]}],[2,{"tag":"fcall","id":2,"name":"<-","onlyBuiltin":true,"args":[{"nodeId":0,"type":32},{"nodeId":1,"type":32}],"origin":["builtin:assign"]}],[3,{"tag":"use","id":3}],[4,{"tag":"value","id":4}],[5,{"tag":"fcall","id":5,"name":"+","onlyBuiltin":true,"args":[{"nodeId":3,"type":32},{"nodeId":4,"type":32}],"origin":["builtin:d"]}]],"edgeInformation":[[2,[[1,{"types":65}],[0,{"types":72}],["built-in:<-",{"types":5}],[3,{"types":4096}]]],[1,[[0,{"types":4096}]]],[0,[[2,{"types":4098}],[1,{"types":2}]]],[5,[[3,{"types":65}],[4,{"types":65}],["built-in:+",{"types":5}]]],[3,[[0,{"types":1}],[4,{"types":4096}]]],[4,[[5,{"types":4096}]]]],"_unknownSideEffects":[],"_ambientAccess":[[5,{"reads":["#options","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}]]},"entryPoint":2,"cfgEntry":1,"exitPoints":[{"type":0,"nodeId":5}],"hooks":[],".meta":{}}}}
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
{"id":"1","type":"error","fatal":false,"reason":"Error while analyzing file sample.R: GuardError: unable to parse R code (see the log for more information) for request {\"request\":\"text\",\"content\":\"x <-\"}}\n Report a Bug: https://github.com/flowr-analysis/flowr/issues/new?body=%3C!%2D%2D%20Please%20describe%20your%20issue%20in%20more%20detail%20below!%20%2D%2D%3E%0A%0A%0A%3C!%2D%2D%20Automatically%20generated%20issue%20metadata%2C%20please%20do%20not%20edit%20or%20delete%20content%20below%20this%20line%20%2D%2D%3E%0A%2D%2D%2D%0A%0AflowR%20version%3A%202.17.23%0Anode%20version%3A%20v26.15.0%0Anode%20arch%3A%20x64%0Anode%20platform%3A%20linux%0Amessage%3A%20%60unable%20to%20parse%20R%20code%20%28see%20the%20log%20for%20more%20information%29%20for%20request%20%7B%22request%22%3A%22text%22%2C%22content%22%3A%22x%20%3C%2D%22%7D%7D%60%0Astack%20trace%3A%0A%60%60%60%0A%20%20%20%20at%20guard%20%28%3C%3E%2Fsrc%2Futil%2Fassert.ts%3A127%3A9%29%0A%20%20%20%20at%20guardRetrievedOutput%20%28%3C%3E%2Fsrc%2Fr%2Dbridge%2Fretriever.ts%3A137%3A7%29%0A%20%20%20%20at%20%3C%3E%2Fsrc%2Fr%2Dbridge%2Fretriever.ts%3A106%3A4%0A%20%20%20%20at%20processTicksAndRejections%20%28node%3Ainternal%2Fprocess%2Ftask_queues%3A104%3A5%29%0A%20%20%20%20at%20async%20Object.parseRequests%20%5Bas%20processor%5D%20%28%3C%3E%2Fsrc%2Fr%2Dbridge%2Fparser.ts%3A112%3A19%29%0A%20%20%20%20at%20async%20PipelineExecutor.nextStep%20%28%3C%3E%2Fsrc%2Fcore%2Fpipeline%2Dexecutor.ts%3A173%3A25%29%0A%20%20%20%20at%20async%20FlowrAnalyzerCache.stepTapeUntil%20%28%3C%3E%2Fsrc%2Fproject%2Fcache%2Fflowr%2Danalyzer%2Dcache.ts%3A132%3A4%29%0A%60%60%60%0A%0A%2D%2D%2D%0A%09"}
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
{"type":"response-file-analysis","format":"json","id":"1","cfg":{"graph":{"roots":[0,1,2,6,5,7,8,12,11,13,14,15,16,17,18,19,23,25,27,29,30,31],"vtxInfos":[[0,[2,0]],[1,[2,1]],[2,[2,2]],[6,[2,6]],[5,[2,5]],[7,[1,7]],[8,[2,8]],[12,[2,12]],[11,[2,11]],[13,[1,13]],[14,[2,14]],[15,[1,15]],[16,[2,16]],[17,[2,17]],[18,[2,18]],[19,[2,19]],[23,[2,23]],[25,[1,25]],[27,[2,27]],[29,[1,29]],[30,[2,30]],[31,[1,31]]],"bbChildren":[],"edgeInfos":[[2,[[6,{"id":15,"when":true}],[12,{"id":15,"when":false}]]],[0,[[1,0]]],[1,[[2,0]]],[7,[[8,0]]],[6,[[5,0]]],[5,[[7,0]]],[8,[[15,0]]],[15,[[17,0]]],[13,[[14,0]]],[12,[[11,0]]],[11,[[13,0]]],[14,[[15,0]]],[19,[[16,0]]],[18,[[19,0]]],[17,[[18,0]]],[25,[[27,0]]],[23,[[25,0]]],[29,[[30,0]]],[27,[[29,0]]],[30,[[16,0]]],[16,[[31,{"id":31,"when":false}],[23,{"id":31,"when":true}]]]],"mayHaveBasicBlocks":false},"entryPoints":[0],"exitPoints":[31],"returns":[],"breaks":[],"nexts":[]},"results":{"parse":{"files":[{"parsed":"[1,1,1,42,38,0,\"expr\",false,\"if(unknown > 0) { x <- 2 } else { x <- 5 }\"],[1,1,1,2,1,38,\"IF\",true,\"if\"],[1,3,1,3,2,38,\"'('\",true,\"(\"],[1,4,1,14,9,38,\"expr\",false,\"unknown > 0\"],[1,4,1,10,3,5,\"SYMBOL\",true,\"unknown\"],[1,4,1,10,5,9,\"expr\",false,\"unknown\"],[1,12,1,12,4,9,\"GT\",true,\">\"],[1,14,1,14,6,7,\"NUM_CONST\",true,\"0\"],[1,14,1,14,7,9,\"expr\",false,\"0\"],[1,15,1,15,8,38,\"')'\",true,\")\"],[1,17,1,26,22,38,\"expr\",false,\"{ x <- 2 }\"],[1,17,1,17,12,22,\"'{'\",true,\"{\"],[1,19,1,24,19,22,\"expr\",false,\"x <- 2\"],[1,19,1,19,13,15,\"SYMBOL\",true,\"x\"],[1,19,1,19,15,19,\"expr\",false,\"x\"],[1,21,1,22,14,19,\"LEFT_ASSIGN\",true,\"<-\"],[1,24,1,24,16,17,\"NUM_CONST\",true,\"2\"],[1,24,1,24,17,19,\"expr\",false,\"2\"],[1,26,1,26,18,22,\"'}'\",true,\"}\"],[1,28,1,31,23,38,\"ELSE\",true,\"else\"],[1,33,1,42,35,38,\"expr\",false,\"{ x <- 5 }\"],[1,33,1,33,25,35,\"'{'\",true,\"{\"],[1,35,1,40,32,35,\"expr\",false,\"x <- 5\"],[1,35,1,35,26,28,\"SYMBOL\",true,\"x\"],[1,35,1,35,28,32,\"expr\",false,\"x\"],[1,37,1,38,27,32,\"LEFT_ASSIGN\",true,\"<-\"],[1,40,1,40,29,30,\"NUM_CONST\",true,\"5\"],[1,40,1,40,30,32,\"expr\",false,\"5\"],[1,42,1,42,31,35,\"'}'\",true,\"}\"],[2,1,2,36,84,0,\"expr\",false,\"for(i in 1:x) { print(x); print(i) }\"],[2,1,2,3,41,84,\"FOR\",true,\"for\"],[2,4,2,13,53,84,\"forcond\",false,\"(i in 1:x)\"],[2,4,2,4,42,53,\"'('\",true,\"(\"],[2,5,2,5,43,53,\"SYMBOL\",true,\"i\"],[2,7,2,8,44,53,\"IN\",true,\"in\"],[2,10,2,12,51,53,\"expr\",false,\"1:x\"],[2,10,2,10,45,46,\"NUM_CONST\",true,\"1\"],[2,10,2,10,46,51,\"expr\",false,\"1\"],[2,11,2,11,47,51,\"':'\",true,\":\"],[2,12,2,12,48,50,\"SYMBOL\",true,\"x\"],[2,12,2,12,50,51,\"expr\",false,\"x\"],[2,13,2,13,49,53,\"')'\",true,\")\"],[2,15,2,36,81,84,\"expr\",false,\"{ print(x); print(i) }\"],[2,15,2,15,54,81,\"'{'\",true,\"{\"],[2,17,2,24,64,81,\"expr\",false,\"print(x)\"],[2,17,2,21,55,57,\"SYMBOL_FUNCTION_CALL\",true,\"print\"],[2,17,2,21,57,64,\"expr\",false,\"print\"],[2,22,2,22,56,64,\"'('\",true,\"(\"],[2,23,2,23,58,60,\"SYMBOL\",true,\"x\"],[2,23,2,23,60,64,\"expr\",false,\"x\"],[2,24,2,24,59,64,\"')'\",true,\")\"],[2,25,2,25,65,81,\"';'\",true,\";\"],[2,27,2,34,77,81,\"expr\",false,\"print(i)\"],[2,27,2,31,68,70,\"SYMBOL_FUNCTION_CALL\",true,\"print\"],[2,27,2,31,70,77,\"expr\",false,\"print\"],[2,32,2,32,69,77,\"'('\",true,\"(\"],[2,33,2,33,71,73,\"SYMBOL\",true,\"i\"],[2,33,2,33,73,77,\"expr\",false,\"i\"],[2,34,2,34,72,77,\"')'\",true,\")\"],[2,36,2,36,78,81,\"'}'\",true,\"}\"]","filePath":"/tmp/tmp-1048370-CzVMk5bi1XQE-.R"}],".meta":{}},"normalize":{"ast":{"type":"RProject","files":[{"root":{"type":"RExpressionList","children":[{"type":"RIfThenElse","condition":{"type":"RBinaryOp","location":[1,12,1,12],"lhs":{"type":"RSymbol","location":[1,4,1,10],"content":"unknown","lexeme":"unknown","info":{"fullRange":[1,4,1,10],"adToks":[],"id":0,"parent":2,"role":"bin-l","index":0,"nest":1,"file":"/tmp/tmp-1048370-CzVMk5bi1XQE-.R"}},"rhs":{"location":[1,14,1,14],"lexeme":"0","info":{"fullRange":[1,14,1,14],"adToks":[],"id":1,"parent":2,"role":"bin-r","index":1,"nest":1,"file":"/tmp/tmp-1048370-CzVMk5bi1XQE-.R"},"type":"RNumber","content":{"num":0,"complexNumber":false,"markedAsInt":false}},"operator":">","lexeme":">","info":{"fullRange":[1,4,1,14],"adToks":[],"id":2,"parent":15,"nest":1,"file":"/tmp/tmp-1048370-CzVMk5bi1XQE-.R","role":"if-c"}},"then":{"type":"RExpressionList","children":[{"type":"RBinaryOp","location":[1,21,1,22],"lhs":{"type":"RSymbol","location":[1,19,1,19],"content":"x","lexeme":"x","info":{"fullRange":[1,19,1,19],"adToks":[],"id":5,"parent":7,"role":"bin-l","index":0,"nest":1,"file":"/tmp/tmp-1048370-CzVMk5bi1XQE-.R"}},"rhs":{"location":[1,24,1,24],"lexeme":"2","info":{"fullRange":[1,24,1,24],"adToks":[],"id":6,"parent":7,"role":"bin-r","index":1,"nest":1,"file":"/tmp/tmp-1048370-CzVMk5bi1XQE-.R"},"type":"RNumber","content":{"num":2,"complexNumber":false,"markedAsInt":false}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,19,1,24],"adToks":[],"id":7,"parent":8,"nest":1,"file":"/tmp/tmp-1048370-CzVMk5bi1XQE-.R","index":0,"role":"el-c"}}],"grouping":[{"type":"RSymbol","location":[1,17,1,17],"content":"{","lexeme":"{","info":{"fullRange":[1,17,1,26],"adToks":[],"id":3,"parent":8,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-1048370-CzVMk5bi1XQE-.R"}},{"type":"RSymbol","location":[1,26,1,26],"content":"}","lexeme":"}","info":{"fullRange":[1,17,1,26],"adToks":[],"id":4,"parent":8,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-1048370-CzVMk5bi1XQE-.R"}}],"info":{"adToks":[],"id":8,"parent":15,"nest":1,"file":"/tmp/tmp-1048370-CzVMk5bi1XQE-.R","index":1,"role":"if-then"}},"location":[1,1,1,2],"lexeme":"if","info":{"fullRange":[1,1,1,42],"adToks":[],"id":15,"parent":32,"nest":1,"file":"/tmp/tmp-1048370-CzVMk5bi1XQE-.R","index":0,"role":"el-c"},"otherwise":{"type":"RExpressionList","children":[{"type":"RBinaryOp","location":[1,37,1,38],"lhs":{"type":"RSymbol","location":[1,35,1,35],"content":"x","lexeme":"x","info":{"fullRange":[1,35,1,35],"adToks":[],"id":11,"parent":13,"role":"bin-l","index":0,"nest":1,"file":"/tmp/tmp-1048370-CzVMk5bi1XQE-.R"}},"rhs":{"location":[1,40,1,40],"lexeme":"5","info":{"fullRange":[1,40,1,40],"adToks":[],"id":12,"parent":13,"role":"bin-r","index":1,"nest":1,"file":"/tmp/tmp-1048370-CzVMk5bi1XQE-.R"},"type":"RNumber","content":{"num":5,"complexNumber":false,"markedAsInt":false}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,35,1,40],"adToks":[],"id":13,"parent":14,"nest":1,"file":"/tmp/tmp-1048370-CzVMk5bi1XQE-.R","index":0,"role":"el-c"}}],"grouping":[{"type":"RSymbol","location":[1,33,1,33],"content":"{","lexeme":"{","info":{"fullRange":[1,33,1,42],"adToks":[],"id":9,"parent":14,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-1048370-CzVMk5bi1XQE-.R"}},{"type":"RSymbol","location":[1,42,1,42],"content":"}","lexeme":"}","info":{"fullRange":[1,33,1,42],"adToks":[],"id":10,"parent":14,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-1048370-CzVMk5bi1XQE-.R"}}],"info":{"adToks":[],"id":14,"parent":15,"nest":1,"file":"/tmp/tmp-1048370-CzVMk5bi1XQE-.R","index":2,"role":"if-other"}}},{"type":"RForLoop","variable":{"type":"RSymbol","location":[2,5,2,5],"content":"i","lexeme":"i","info":{"adToks":[],"id":16,"parent":31,"role":"for-var","index":0,"nest":1,"file":"/tmp/tmp-1048370-CzVMk5bi1XQE-.R"}},"vector":{"type":"RBinaryOp","location":[2,11,2,11],"lhs":{"location":[2,10,2,10],"lexeme":"1","info":{"fullRange":[2,10,2,10],"adToks":[],"id":17,"parent":19,"role":"bin-l","index":0,"nest":1,"file":"/tmp/tmp-1048370-CzVMk5bi1XQE-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"rhs":{"type":"RSymbol","location":[2,12,2,12],"content":"x","lexeme":"x","info":{"fullRange":[2,12,2,12],"adToks":[],"id":18,"parent":19,"role":"bin-r","index":1,"nest":1,"file":"/tmp/tmp-1048370-CzVMk5bi1XQE-.R"}},"operator":":","lexeme":":","info":{"fullRange":[2,10,2,12],"adToks":[],"id":19,"parent":31,"nest":1,"file":"/tmp/tmp-1048370-CzVMk5bi1XQE-.R","index":1,"role":"for-vec"}},"body":{"type":"RExpressionList","children":[{"type":"RFunctionCall","named":true,"location":[2,17,2,21],"lexeme":"print","functionName":{"type":"RSymbol","location":[2,17,2,21],"content":"print","lexeme":"print","info":{"fullRange":[2,17,2,24],"adToks":[],"id":22,"parent":25,"role":"call-name","index":0,"nest":1,"file":"/tmp/tmp-1048370-CzVMk5bi1XQE-.R"}},"arguments":[{"type":"RArgument","location":[2,23,2,23],"lexeme":"x","value":{"type":"RSymbol","location":[2,23,2,23],"content":"x","lexeme":"x","info":{"fullRange":[2,23,2,23],"adToks":[],"id":23,"parent":24,"role":"arg-v","index":0,"nest":1,"file":"/tmp/tmp-1048370-CzVMk5bi1XQE-.R"}},"info":{"fullRange":[2,23,2,23],"adToks":[],"id":24,"parent":25,"nest":1,"file":"/tmp/tmp-1048370-CzVMk5bi1XQE-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[2,17,2,24],"adToks":[],"id":25,"parent":30,"nest":1,"file":"/tmp/tmp-1048370-CzVMk5bi1XQE-.R","index":0,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[2,27,2,31],"lexeme":"print","functionName":{"type":"RSymbol","location":[2,27,2,31],"content":"print","lexeme":"print","info":{"fullRange":[2,27,2,34],"adToks":[],"id":26,"parent":29,"role":"call-name","index":0,"nest":1,"file":"/tmp/tmp-1048370-CzVMk5bi1XQE-.R"}},"arguments":[{"type":"RArgument","location":[2,33,2,33],"lexeme":"i","value":{"type":"RSymbol","location":[2,33,2,33],"content":"i","lexeme":"i","info":{"fullRange":[2,33,2,33],"adToks":[],"id":27,"parent":28,"role":"arg-v","index":0,"nest":1,"file":"/tmp/tmp-1048370-CzVMk5bi1XQE-.R"}},"info":{"fullRange":[2,33,2,33],"adToks":[],"id":28,"parent":29,"nest":1,"file":"/tmp/tmp-1048370-CzVMk5bi1XQE-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[2,27,2,34],"adToks":[],"id":29,"parent":30,"nest":1,"file":"/tmp/tmp-1048370-CzVMk5bi1XQE-.R","index":1,"role":"el-c"}}],"grouping":[{"type":"RSymbol","location":[2,15,2,15],"content":"{","lexeme":"{","info":{"fullRange":[2,15,2,36],"adToks":[],"id":20,"parent":30,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-1048370-CzVMk5bi1XQE-.R"}},{"type":"RSymbol","location":[2,36,2,36],"content":"}","lexeme":"}","info":{"fullRange":[2,15,2,36],"adToks":[],"id":21,"parent":30,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-1048370-CzVMk5bi1XQE-.R"}}],"info":{"adToks":[],"id":30,"parent":31,"nest":1,"file":"/tmp/tmp-1048370-CzVMk5bi1XQE-.R","index":2,"role":"for-b"}},"lexeme":"for","info":{"fullRange":[2,1,2,36],"adToks":[],"id":31,"parent":32,"nest":1,"file":"/tmp/tmp-1048370-CzVMk5bi1XQE-.R","index":1,"role":"el-c"},"location":[2,1,2,3]}],"info":{"adToks":[],"id":32,"nest":0,"file":"/tmp/tmp-1048370-CzVMk5bi1XQE-.R","role":"root","index":0}},"filePath":"/tmp/tmp-1048370-CzVMk5bi1XQE-.R"}],"info":{"id":33}},".meta":{}},"dataflow":{"unknownReferences":[],"in":[{"nodeId":15,"name":"if","type":2},{"nodeId":0,"name":"unknown","type":1024},{"nodeId":2,"name":">","type":2},{"nodeId":7,"name":"<-","cds":[{"id":15,"when":true}],"type":2},{"nodeId":8,"name":"{","cds":[{"id":15,"when":true}],"type":2},{"nodeId":13,"name":"<-","cds":[{"id":15,"when":false}],"type":2},{"nodeId":14,"name":"{","cds":[{"id":15,"when":false}],"type":2},{"nodeId":31,"name":"for","type":2},{"nodeId":19,"name":":","type":2},{"nodeId":25,"name":"print","type":2},{"nodeId":29,"name":"print","type":2}],"out":[{"nodeId":5,"name":"x","type":4,"definedAt":7,"cds":[{"id":15,"when":true}],"value":[6]},{"nodeId":11,"name":"x","type":4,"definedAt":13,"cds":[{"id":15,"when":false}],"value":[12]},{"nodeId":16,"name":"i","type":1}],"environment":{"level":0,"current":{"id":148,"parent":"<BuiltInEnvironment>","memory":[["x",[{"nodeId":5,"name":"x","type":4,"definedAt":7,"cds":[{"id":15,"when":true}],"value":[6]},{"nodeId":11,"name":"x","type":4,"definedAt":13,"cds":[{"id":15,"when":false}],"value":[12]}]],["#sink:output",[{"nodeId":15,"name":"#sink:output","type":4,"definedAt":15,"cds":[]},{"nodeId":25,"name":"#sink:output","type":4,"definedAt":25,"cds":[]},{"nodeId":29,"name":"#sink:output","type":4,"definedAt":29,"cds":[]}]],["i",[{"nodeId":16,"name":"i","type":1,"definedAt":31,"value":[19],"iterated":true}]]],"globalEnv":true}},"graph":{"rootVertices":[0,1,2,6,5,7,8,12,11,13,14,15,16,17,18,19,23,25,27,29,30,31],"vertexInformation":[[0,{"tag":"use","id":0}],[1,{"tag":"value","id":1}],[2,{"tag":"fcall","id":2,"name":">","onlyBuiltin":true,"args":[{"nodeId":0,"type":32},{"nodeId":1,"type":32}],"origin":["builtin:d"]}],[6,{"tag":"value","id":6}],[5,{"tag":"vdef","id":5,"cds":[{"id":15,"when":true}],"source":[6]}],[7,{"tag":"fcall","id":7,"name":"<-","onlyBuiltin":true,"cds":[{"id":15,"when":true}],"args":[{"nodeId":5,"type":32},{"nodeId":6,"type":32}],"origin":["builtin:assign"]}],[8,{"tag":"fcall","id":8,"name":"{","onlyBuiltin":true,"cds":[{"id":15,"when":true}],"args":[{"nodeId":7,"type":32}],"origin":["builtin:el"]}],[12,{"tag":"value","id":12}],[11,{"tag":"vdef","id":11,"cds":[{"id":15,"when":false}],"source":[12]}],[13,{"tag":"fcall","id":13,"name":"<-","onlyBuiltin":true,"cds":[{"id":15,"when":false}],"args":[{"nodeId":11,"type":32},{"nodeId":12,"type":32}],"origin":["builtin:assign"]}],[14,{"tag":"fcall","id":14,"name":"{","onlyBuiltin":true,"cds":[{"id":15,"when":false}],"args":[{"nodeId":13,"type":32}],"origin":["builtin:el"]}],[15,{"tag":"fcall","id":15,"name":"if","onlyBuiltin":true,"args":[{"nodeId":2,"type":32},{"nodeId":8,"type":32},{"nodeId":14,"type":32}],"origin":["builtin:ite"]}],[16,{"tag":"vdef","id":16,"source":[19]}],[17,{"tag":"value","id":17}],[18,{"tag":"use","id":18}],[19,{"tag":"fcall","id":19,"name":":","onlyBuiltin":true,"args":[{"nodeId":17,"type":32},{"nodeId":18,"type":32}],"origin":["builtin:d"]}],[23,{"tag":"use","id":23,"cds":[{"id":31,"when":true}]}],[25,{"tag":"fcall","id":25,"name":"print","onlyBuiltin":true,"cds":[{"id":31,"when":true}],"args":[{"nodeId":23,"type":32}],"origin":["builtin:d"]}],[27,{"tag":"use","id":27,"cds":[{"id":31,"when":true}]}],[29,{"tag":"fcall","id":29,"name":"print","onlyBuiltin":true,"cds":[{"id":31,"when":true}],"args":[{"nodeId":27,"type":32}],"origin":["builtin:d"]}],[30,{"tag":"fcall","id":30,"name":"{","onlyBuiltin":true,"cds":[{"id":31,"when":true}],"args":[{"nodeId":25,"type":32},{"nodeId":29,"type":32}],"origin":["builtin:el"]}],[31,{"tag":"fcall","id":31,"name":"for","onlyBuiltin":true,"args":[{"nodeId":16,"type":32},{"nodeId":19,"type":32},{"nodeId":30,"type":32}],"origin":["builtin:fl"]}]],"edgeInformation":[[2,[[0,{"types":65}],[1,{"types":65}],[6,{"types":8192,"cd":{"id":15,"when":true}}],[12,{"types":8192,"cd":{"id":15,"when":false}}],["built-in:>",{"types":5}]]],[0,[[1,{"types":4096}]]],[1,[[2,{"types":4096}]]],[7,[[6,{"types":65}],[5,{"types":72}],["built-in:<-",{"types":5}],[8,{"types":4096}]]],[6,[[5,{"types":4096}]]],[5,[[7,{"types":4098}],[6,{"types":2}]]],[8,[[7,{"types":72}],["built-in:{",{"types":5}],[15,{"types":4096}]]],[15,[[8,{"types":72}],[14,{"types":72}],[2,{"types":65}],["built-in:if",{"types":5}],[17,{"types":4096}]]],[13,[[12,{"types":65}],[11,{"types":72}],["built-in:<-",{"types":5}],[14,{"types":4096}]]],[12,[[11,{"types":4096}]]],[11,[[13,{"types":4098}],[12,{"types":2}]]],[14,[[13,{"types":72}],["built-in:{",{"types":5}],[15,{"types":4096}]]],[19,[[17,{"types":65}],[18,{"types":65}],[16,{"types":4096}],["built-in::",{"types":5}]]],[18,[[5,{"types":1}],[11,{"types":1}],[19,{"types":4096}]]],[17,[[18,{"types":4096}]]],[25,[[23,{"types":73}],["built-in:print",{"types":5}],[27,{"types":4096}]]],[23,[[5,{"types":1}],[11,{"types":1}],[25,{"types":4096}]]],[29,[[27,{"types":73}],["built-in:print",{"types":5}],[30,{"types":4096}]]],[27,[[16,{"types":1}],[29,{"types":4096}]]],[30,[[25,{"types":64}],[29,{"types":72}],["built-in:{",{"types":5}],[16,{"types":4096}]]],[16,[[19,{"types":2}],[31,{"types":8194,"cd":{"id":31,"when":false}}],[23,{"types":8192,"cd":{"id":31,"when":true}}]]],[31,[[16,{"types":64}],[19,{"types":65}],[30,{"types":320}],["built-in:for",{"types":5}]]]],"_unknownSideEffects":[],"_ambientAccess":[[15,{"reads":["#options","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}],[25,{"reads":["#option:digits","#option:width","#option:max.print","#option:digits.secs","#option:useFancyQuotes","#option:scipen","#option:OutDec","#option:*","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}],[29,{"reads":["#options","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}]]},"entryPoint":15,"cfgEntry":0,"exitPoints":[{"type":0,"nodeId":31}],"hooks":[],".meta":{}}}}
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
{"type":"response-file-analysis","format":"compact","id":"1","cfg":"ᯡ࡙䂼ࢀܠ墠⹰ₛ⨢灓䤦栱䀭&℡ᤨ೨‶™堥樲Wؠ㰤䠧〬檧ᅎŢ尵礻ᬅᜲ╌⋈夥峴獊嗳䧊彬⢳ʰfጡ䊐Ōlဢ䲙獑җ㘱瞠傱▊祵ᄨ咸䕍ᖳ䮦嗵㢔ᤉ㛎άᜀג䀢㰠ተ噧0䨫րٔᓺ僪ö⅞ᐭ䬱怫熆㢀⃒*呋བ༲⻱拐挗笧䉬ᙇؠᗢϧ玑ᥙℋ⹌ṧܴ眱䋴  ","results":"ᯡࠣ䄬Ԁ朥ᢠ⹰ڀ■㚑䤦檲ⲐŒ≎ĸó⻀ᬵǸ吠拀ຨ㠠禥Ꮚᐰᨀ㢦瀠‣怫₱⧠ᝪ劭᫺⨡䲂ƴŔƄ¤ȄȠ峀˙憮牲凃㮓✾㸢䉧溔㤦⫋㗈L⨠ጳ౬怪ဣࠠ吡稠䄽ຠበเβ嫹籡㉮唦㴵᱀૦ᗨˈ඲â፼仂⃎晀吮㥳䰚呕睎⽟аⱊᔁ甥⏈兕ਦᬧ䲛敔Ⲱͳ敫玱畖Դ㎿Ⲏ㔊瀍吮❔ٕ垤柺㹃㻲䒦椾†犍倅㦩嬻䛈声←厯⩔ⵖ䏁᭸崹䰸㥍憅䱩玭፿ᯄ偬ₔଠH₶\"晠ȉᘠ᛬φᥒԥ䔨<䵃ˡ䥩U孄〸Cㄠѳ唒$䙠ǰjဠఌ傠猚⸩だ䡰ዦ䏲栠໠ݒ℈斒啡­]䨯✨栠௡٠䀰ల旴䂶3昣㩠։ᔥ娠⭘,㜗ⵄ瘯ԡ䏖矝瀖΄˖ጻぐᨶ橕䲈ៈ䪮⦸ㄪΡඩ激ᨬᕦ㇚Д䲀ᅃו⌴纆屣ʊ⡭⣢⥘᪞峬璞組ⷔ〽垇塍灎ഭ⪬ஶ㖕ἰ㭜ᰳ⭃㡤燅ה絈ඣàᔰ⧍浰岊䐸䑪渜夗͵僄∭䜣₍撡∰عげɋഹཛⶃⱠ硄မඌ઻羘歨᥆⦦妖◨神⡋Ց⥈料Ⓤⶋ┢䜿⧻㮝ⳛ笪佣ޝ梚ူŠ佃⚘⽋掙漳ℙᤞ䴚得樛㽿浠Ê撊匰ᘥͨᒈ摈ק愃梣┄ቹ罘榡Ά▤奖⧫㥾⁉ձⅉ╼䭊ᔵⶋ匦殰氹朡唋⇙擀Ἁൗᒣ⒭棩ゎଇ峕ᢢ庛Ȣᵈ࿨䡴䌢㉙ᒣ⊪ሢ浠攠⦛♢摝淠ཀ恶愎ẛ嵫涚澛招吱ᶈ彗戙灩ᰧⵢఄᠻ⊦ᄝḧ壃ᒄ烓ᾦⳂᎆ䢧ᙴ㓞娥杀朠〹Ը啋⟈➖᣻ᭈૻ宋⭥᝞殡㹣䧃ފṘ㍍啘杙惙棾枠ນ仚㝿ᯘ໶ᐻདྷ另⫞፶ԇ宑坦噄嬞曶ႍ͆粺佔ڰೇℕႥ璾寅傣ᆦᦁ媅炫ᡧⲲច䣕奦⻰ࢗ椃優ᘶᑵ墮ᗧ维ࠬҧ潭ٱ᳴⓸ᰛ䉘㪶ဤ㣄⃈ᨄ䁘ắ㓾冯僡妧燼Ẅ࣋ᱦ洛ṥ᳭尻䊱∆䮗剎䂟Ὢˏᮈ䊾෈姓ⵘ傷ࡄ劶厔喊㌌家⊰ිଂ噠ϟ具娊姬䆥䏯䇞㫴ׄ®㪱㷴瓴ῶഅ㶤৕㹔䧍㹬曹㥤ᛒӔ囕帛䪿⓷䔘絎罴罏㇄㑗㏵㙗৭㕕ᔲ璯፸浍൹堘㌘湩⥼㲅䀱塯喩婯㖵╽妦璢ᠬ凉㔽⚸ඃ⚉㒬屠⤨ʢ㬠༃璌ᇏ攍㨔㐵ᰢ䁜疅ళᑖ⮋᷏͒。ʭЦ㍲双毁ऋ⎉㚧綟ĸᢧࠫ㩐୴季ド侠၊̆嘤纱ፙሢ஘ᝠ摊眒ⶈ-汀瘥㤴ᕳⵕㆰ娣ك⓴厂x٢䭮㓃ۡ⁌䫆⠡繠叀၌伜ᛜᣤ⢌ጢⰪ⫤ᇃჄ٤ᣉ唔侈纯ƐР?䊃偾։Ѡ犋⑁捨䩛䥃剆↭ᄠ瑵宑ᨠὰږ咥F䌠䥠慝׹䡐䃡ࠣ昣痠䴾凌бㅲ͘㉂ᐺ刐ᙳ຅䓰๤ᙆ䎁倸䃧ᐠ璛其□烃⃩ж᳁ˠ3䆉ᚫ涂⸘怬Ϻ⹤Å኱య呦䢡䐵⒕᫳まΈ允੯⁠㕭纐జၩ卌૦婮䛊ᡩݝ೺Ꭴㅀʃ䑕ᇬ㲆⚂Ϡ瞷⁧༠ユđᝡ䕚␢⍥㡇ੴᭂ呐䮠ࢡᣁඓ党桲ⵄ੠㯚ឨᓘԂ绤䲐!๲ᕸՎ秴〇▸牢峇ᬯ፠嗎ǥ䙡䖮⥛ӳ憐䉙ª䊴⸪〪੸夫䣆⾫ិ媊൨䂀㞂㭢勐唡烂⇀Մ墅䁨▥娩ٲᛡၹ∅㻨䦨ᣒ⁅䆶㰒⤐ૌ⁸戏樠惖墱㶨冟䭾ᅅ娴̀慱㜀ფ尾珍኱杚┚ዎ䋵Ⱁ൵唦䅭 ଠ䲠Oᇷ喆堖ᬮ嘳Ⓘ㕩敞䟊睕檚⬢䵗噺പ㭼曅⃧╋⁸枡桀ѱこᜐ䐣稼ّᅱ│噙ዊ䈞♴䅭㤺㡏⃛⌱㍲善嶈囝䗕㛵঒咲瞃⫽Ⰼ絴⑦冠⛝楋⒴ⶀ㗶䷈兰ࠕͲ}叻哳歇嶩␫啙հ倱椠筵ⴙ⃛ᥭ歔㡕㶕ᄚ墔斖栭᫽崾刻篌ᩉ㉔榒携ఠ䢂̅狱Ⴎ䙋ᒣ䭉ภ⑎畲Ὁ⁞⤴䣣ౢ喻濂⬪ᚤ㭤ᝪ灋䪯⅍䕳䘝圄烁ఓ㇗ⅺᒂ約⌄᮴㱰▘㱫ⓕ寣㙈澔㐶ಠ㋆⦅呗ሼ嗪㳗㔙⟺㥴嬪䰥઼汱䡑䏐㭋⃑ف⿖䤅嗚帉檬―䮱ᷦ偲技㭯㫴疘׎傆㫡槽᧿嶫堋䟎➋❬⾀ⅾ䒊勻榭ᶿ㒮䒻忚嵖䄗྆堍朞ᡍ㡜Ꮕ嚌⦴氐祭㞊䱖墹㛼ᦳ䍙洪〶⒈ឋ⩬ᮌ佥瞈ᓿ滄㧹州墝檚浚䎗㔙瘎潥穣湫ᕞ瘉㚇⪺筌桓㕣畞䒡㻗歌俽縉䀛ܧ䮬礛丑嶡嗋㒄吱ͣ㶈㈦岀ሺ䀯曶₺ᛯ䤳琴又㣫梛੨第宁ᖥ幺ᆬ᭻㉛⭐Ժ搦ᮈ橐压ណጾ犽吔㙐ᔼ㌇綜㜀੶Ɨ伶澼懊歵૘䮍噽插㬴灏⮐⴮媸憭᪕䷼㍥㸋窝棧ネ⫭ܭ䔻喫廃᭐世㊺亃ᬏ㗯䃧䱭垺৿嬞罛涰砯儘ྨ槔ए䘲穜᪸墇㣕ܩ㽺⯋倄界棎䰵橞⻼岄ݹ䬸繎߀条繾䳶ᾱ敋᷻梋䟼絉䬚溝嚟㝭㬍儡璅痐ḃ䐩ᖊ䀺゛皉禍绺溊ۻ渜᧻䱺柰塦ࡻ渡眯嘅ฃ絏ⷚᶑٞ於儖U䠙❊弆㞳嗛朊㩻祲孻㛯熒✥牍䮼侣汾栞㷯懽᠙㻤媂噬磎ᗺᵥ䶞⏫滧ඞ㯔微燖朳㥖ᳺ㚳彻㦯嬛䋿̪儫旘忭㓜䋪疥䝙Жុ溚ៜ牾䴀⿫罝᠁㴓甍᧙㲷ᗿާ累㘅ཪ楼矪巷禹揭㿋篳埭㟏ⶃ竉Ϗ෦垕秛㷁糇俗ᆾᓦ怡⾀5᪍㎁㤥塛嵜ࢌ睨㫛帵漍孻⏂垍缌洣娛䤍ഈཱི寗䈥∄䄋寱䶵瞂捇寧側䨎筰Щ嘢搉侟壁䎜昍፱款䰼簂愑ᨮ䖼焇䭹㢠᫜栌漲宅厣䬄潬㧿䷜嚉澒刳埝⧌獺ࠟ傍ᾀ惱礙亼ᗇ䄞ث匣洊涍碖䖜友悼端冝昲ᝫյ唝妅ᝡӫ嶕⠄䝬㫃䩢䰎ᵯы乣䈃ݦ嬋嶴瀈㝮実哼㶇缪㪈⨬眎䅥奐™紂₴ד叼ᆅ伿㮀㤑䘰ᵶ礤⢢㒆ིѧ岣刉ℇ塇佉樷ऋ㪙吩఻僱ᠸ⠼稃焈Ѹ∼紆悻ۘ㋜∸䝓榘㌜฀⼻窦䣃㤁漵ဳ们⨲❸䓇䧃䤺棒毳䝂Ȉネ箌㧔ఆㄅ篸㟃氁ጡ䖔㤂䘎瑧ܴୌ䯌㽁ߘ⼂匷厑䙼⣭⌰ࢹ䑟啬Ⅎ罐䐻䐜䜁㴳㦻䐭町壁夠⽌‿ऋ⃲ሣ彋祄䓔㚼洶䣔ᢄ⬬栳䎌✂佃確愜ѹ堂猺⢲ӽ剜ᐸ笺䓰Ⲽ琿Ӕ磄⤬紾㢸㪓䮢⦉㄃寒⁢盄磭᢬⡔଍烃歨Ᵽ㈳磢ݹ䯝䨰獵Я勼Έ棊㭔❣梹夝ג㞃ㄏ墳ބ㱳㸽擳䝯忂Ჴᝎ└ⱼࠂ磃硷塣珊碩ֵ䫳ኽ磀竬⩭缲歀▞䐲篆Ҹ䙢╲㜇↛䯻䍲伊撲範㣢头⒢ᨲ⃂操ᒥܰ⴬咹⤆᫲㪣਀播ۊ⭣䲱夝❸⋲䜻彵禶⚜ᚰ甇䚨㿣⬆ᔒ寚㕽ĵ瓹╈ㆂ઼墰术孢㾍಩禌⫣㖿擾ޥ厳ጽ㓕禺⾲䘹ⲳ⓺㣌丰礚撵ᡳᖊᔗ䔺㯂涻㽔晟庰㺺罟⚟吲儾ҫ㭇呓ႃӱ妎Ả†]ቄ紾㚱䨼䚚剖᥸侬湄しń㘗㹧Ì爄啄䳇⣪癹䯛ᕦ獝䚕ࡌ䍦叽⧿侠䲇杗⧳乔洄歜椳䥟ョᵞ康ఐ埧孈祁疭㞄篷娝煸帅啝ㆺ䰓㛄⃃军಼懧䣙㦓䧸圵畏㥇兘䬆杮樃ঐ䃅屓㧄⦌寅᭐禾䭄矇ῷ樏储堘úᇟ砌栦淢ᧈ䪬倅ナ媑伢乇偋溶⡄䷑䃀䕄俟㐴㍃㚐ⲃȶ揪䅨ⴃ㋄݄妌⬼愶㩄╵䨄筧᧱㥒⨸掆⣎帪⦼䈇♅╎ⷂ粈筘京⿲升僑滆⤼䜷ト◁㟣ᔆ汊煜ค丶ⵑᗷ࿿⬆ⓙ憯඲䓙ው熲പ椴㭕◺犋ڵ嫸঱৲瘅ᣘ㸯䬠᱅ୋ氠Ն䶛珽ਙ捈憘絶梡翭奩ᐳᲁ偌⚁≲庹੬晹Ѐ厹⽋办㌧檥㖫⊐獶叉拏ᖗϋᐵ׮熑ஂ剉曭源岴岵Ȩᵢ搈妵㔩ⅴᎫ᮵㠩⶛ે桅䣎熜絬៥籉㶕⬾忥竈䥳名ᡑ䝪溙緺嬉७絫㸖岙召ʆ䬦巅‐䊈᮸堡烩䁩䭐冩㿫㮠ௌ墉緗妎歳ᩭᩍ䆑橜媕平暒୎嘭ሖⶓˊ儕◮⎌嬁居矋掘䋨姵ᤨ窟櫈潑㥨敿㱡免窊䭾⩹嗉ᢎኊᩖ傉屏湽⩱儕狋պⷥ曙䃆㕰拑囵ᝪ忞玩嵶纎Қ䫯ᥭ罪൭᪏ᣩ⧏඄欓∠槉刼歞⍖摪㎔実ᵞ୏橶母叕ᓩᶴਮ塍઩ᵬ㵥吅减偠⮎夅櫊ᱳ毢徕█㚪射帕䕋䕿欫反㓎瞱ᰭ哉寯祤᩹ၵ஋炃宓寥ᅈ㞉厁姞慎௝宎ᘍ⛈溋Ⱍ廍ῌ睩ᯕ堑愈占櫣嵭嵍危嫦壭⿭᭴᫧ᖽ帩枞匓嶍㷋澙Ꭻ宖憋᝼㱋嶵⧌ຕ窅儵؍孥⮾壍怸箐䉞巙⿈疋㍗巵哌Ο㬵᥽᳍ㅭ㩀⡵稏ど⩠嵝囯官ސ㍵氖⍪簎Ἅ瘈确窝兑㈾筺嵿囅㻉ݱ穏ᠹ⯮ٽ᫦嘌怪㺜≒䕲峣咣ⓦⵂ欷㒮⢩ෲ睷䃟☀ɶ憵೛ࡌⳲ䶰ܬ摴Ƞ⧑⠦槎䣒挲㽉䑨⹃甾壎䝷✺ܱ穌┮⑂Ꮆ娹昛ূ昔㲫ⷃ᏷㣭擵଒⠤塧昅⊽࿩⊕㰒垕㚎⁧ᬑᷕ擮㽿᮸㦖㊯㥴㱥帝ៗ୿䫋剝勨㮓㫱働‹ᄕ٨姍堼፾ସ㢣歰ᨧ嚣䀏ӹ寁偅䮌侃稨㜉∾ᓥ抇庭焫㭮ⲑ崑⾌潢⫊ィ橊ދܯ弞搌庐毘㺝͌彲樠ㆽ獏ⶖ㬠厅䠏䔍㯆㉱砎劇䯫妳彊཮♐ㄳ嬋䭧戦㱣㺽㞙⠂廽䓊䴀㩪Უ▪敯ߎ㎕宺愘篫ᅙҌ᪁݊寳㫯䭸䪎ᬍ䛏⹨朄嬓ఓ䄃㷊㒓廍Ҟ嵣凣㿲烾䰞㼱ᤈࣿ窔㽕㧓Ԏ✢匎涿徎曙婵ι⍱枲㥩↋⓷篜冓䚻Ⅽ智㾳࠿垃柁㑥䅨⎻㯱㑭娺ㄗ㪈吓ٌᮖ⟰㠫䅼侻♇偳淊瓤劚㓽࠼ᓼᙑ冶䑺儒ᙗ孋঻墇枸㶫m挛أၫ►ዪ晩㛓暹彽៹嶍ࠌ乫ᛊ囫ᡉ┇ᚉᚕㆌ峴㰙㛋潻૨⭁㘣磻㵤囋櫍ㆮ䫣ލ㽋牬⬐ᬧ崻毎㍭穕㞓浺侂ᩕ岋ⅹᔌិ傫嘊⌔⮑啋䪻箌嚊㙭Ќ㬜树㈚䉻Ὢ埃埣填ዼ㩀Ჽ⠬⵷圠㦩役洇ᬳᔝ䎺紛ᚮ剽倎咄㜙㑻甋ᦛ☪㉋⊸ᬍ㞻ヹ瓹溆㚍ㇻ惽歽ੰ㟹扺㓭ᝐ㩻᫻甘ᙠ㭝ၿ๴Ⱊ㹣ۼ儐曯㊫䘾嬈䯓㴅ⶒ㿌暛㗅䖸䝮矁ᨋ៺˯埂㠋䙺⼀㘬ᮛ䏋㥸㛮ㆳ媪䜁㊃㱻姼熁瘾㲛⩜᫥図㫻徎ᲄငᏽ㳸㔏篨矛㈌欈ᜟ㨛➍૩眚㢻ܬȎһ㖃ᛉ儇櫾㖛ᙙ廷栍㿵廾㬟㝽㡛⮹የ眿ၙဤ⊄睳喝䢌分㰉㙆罾玞ᒐዛⒹۧᙗ㗫ⷹ罳矘燓緺欐嚱嵻➹䋨ཅ㪫ʎ㇥଄痽⡟ㇽ☿㠓睾㻠噫㩙㽛̉⮕㕳絻刉砟㵻਼䨙嘢筇ᠿ䧻㙀瓇㭹䇮២ᕭѝᾄ㫨羙ᑟ䗹他㽛ټ⻼⚙徽❋㇠季㔇烿ᳩະ縭䛜泡矜畻瓚ᖙ㠒癳た㳶㝪玻澺䘏枵㷇㣝䜓˿㒷ř★㛤睝㇜旡濤媋䛻昔佝军ા㈇拢篝◙⧻۴總᫚ถḘ㿇㟪ᨈ⛳切嚏᧫⽌疧盙姣䭹㫛ݟ⻧箼碥幺爎砞礳⧟ෲ竁㉇罜巴ߎ瑷ლ畾๘窣ҙㆆ漞淗擾ঀ亯㰇ચ◗⚘Ꮇ沉䷸曍㽗毿巠㫪犙滼嗢杘㧇嫚嶒࿀滓卝ฉᔏ尯㛝杮ຕឧᎾ暗៮喳痟㧸彜翧懳圚Ṓ紓哽丘曹磇ປ䫤⸵㋗╸᛽⹩照㊜☍ἇ柗ࡸ挄源㩇ម㏤亹疯冹揺ឪ瞗䋟ؗ⺆ㅷ珯⧰㋽㑛ᮕ槤櫧㿦礊➐⛇㵫ᇘ毹⌳ᖇ晸痢☫嚏㠍痬‚籧穭䗺彧岯㞘噯佽璗㶙䧡役烇僚ߣ瀓糗篽ⷵ庥籗力桯瞢弭➚缐侕禯㒞㶃Ễ夣徚㈝߹竿亜㸙⸽㯯㻼䟶伫㱏䒩优廎榿႙䯮㼌瓗㗸ᇿ⺨珫䇞ᐏ㾍线䈘灤溕犯䳙㳼渴砿粊〛㻛ẵ窺ᏻ亨篋毧ᦍ璔瓿㜯㲳ョ䊒Ꮫ憋㓙滠㤛樧⇜‗揹✵絴瞣徾䑘瀁篈眚㡇Ⓙ߀⅐⵵὞簡皋䌮׺抄㾸Ờ樇房㇭ؕ᳽ፋ絫皯䠡ଚ䀲⇕ổ禙欟㻝偒翫㴮瑭甍峾会⸎篟章޻⟧「䐗惢Ý⶿狏䘡窚⠅矔绅ᣓ抏㠼⸖࡜⃰絷眯嘎ᇊ瀸㊿滒Ӷ⥏ߙࠗ泸缨㸌疒屜⌚「埉๝碻ⶀ簍嘒㿪Ñ緥わ䡡㖋䄉羺婦җ栟㑼殒濶缾ᴄༀ␖戙ԋ⎫缎竵⨏㰢䂖䥩ëⴔ੗屁⥫倽柌຋硧恛⃝ድዸ㹁ೣۉᛄ⠣橬昺䙍ᇔ䇲ಬ扗㪲挥ദ⌉Ʉᔻᆡ夥䛫憤䄡Ậࡄ԰扃ನ⍑೦঳Ɱᡵ䜖ሌ䞃ᇩ๗碦挷ේሑ圄Ͳ瘷燊␡ᯜ䥫㐤⚒灖紫ᴌື䇡㨦㬉ʯ繰箿最欢Ḯ䡗㾛絾咟䊞䜊ȷ綻繈ܵ悀䑢Ԑ寿ᮗ䍰睵廾栦眄傓幊ФẰ礜ᨯ৻ჼ崰โ坡䘘䐳ᖸ䅸墀ᴗᘢ⻑恐č粬儘⊡ᑒ氺䂭愡婘ᐻ⑜ⸯᑥ烅㷗㗠♡த眅垭๔磢ኻぢ编׾㾃㷑ನ㠞㼉㰁Ѻ㹀ܘᲷ᱂⁖㭠㽏䌉瓨㍡㑧㸉䒀冔ᤒ᫧ㅤ侓䳨䢭ᱩ୏弒多揀侴江㪰ᖀ杂歲Ϻ為Ύ౛Ԟ䞥᤺䧑㺌ѽ⇠䷜प⑏悿䌮砀㻞ᣉ㔳䒄暫㫚᯽㳅悯㉂䣤䎅ඤⶼ㋊砺偽㻨䑂᪨䍴࠭摓⣙粜痴⯲絥愅⯖Ə㡸ჷ㤣ᘒ削為⌽௄⼁崙㬌⢹绎Ӑ᫨殼⚩穉ཟ⎡曷儱㔧縸ႈㆁ׀ᴀ咃竰S夘䏛ล幡࠙炄䲊⺖櫆ᐸ窂౗国⤍ȸ璲倱寚䜼忉ↁ稂慰䃝澑呙礩涳癓呾孥枅₋⺕䝹洈厣⠒㱕壥㱼瞧咱槤簵撗慈䘦᧏㋔䎫晋ᜢ捴圴㩑乛㼽灥戄稒᥯੢⦯癍ᤕɓখ厑㘋㜵䒐䈚ࠎỿᆃ攫ᡙ㎏∹儷乑ᬤ欹䣝䈕䝞შ夂କᝳ礋粀䤄⽆㿤ᔺᾲᅡҦᨤ簬ᆬげҩ挿㊼㘩㲻悷碂䆫䝈Ộ䬂䁩⩖ⓕ⋓২⚞搥ᰀ࿞বر᪀䨕昩䅜礘␬畘㪖䡥掇㲆氯䔡┈涼⾬䙑䓭洁熂㑩㙆榀矒য়ޑᡘ䃂籭ࡔ⣰⍄ব㖩੆朳沂ㅞ煎ᩅἣ牭ხ愭掴佤❑綘為ࡱ廠䜴ᗯ㥕䖫珸䣒搔䣌⼞䩤★≵䪯䞇惸䯃ɫ㹙䣖掸侀㕾丧墶牯ᅱ⑈ᰤ瞲䆖橊宐ኰ㌤㨩杇ʱኇ䥲➥ፄ猂⡭⹍ӥፓ೦䕩ᴧܸ⢆䦚䐲ႈ䦂㥫楔⒣Ꮹ㜛䬑忛丸檙䤧竲ᔘ䶳瑭㹍棢ᵾ஄⡉卅ᬊ䉢㘠╊ᖍ೼ℨ曨ࣥ卛ᑰ婁䥦挳㩽廸᧽᱔湈ᅮ绮㤅⊂䲪⭁磄㔴䪜槭篝Ᏽ㋲奯⿲僓搒且㌁筦欵㊍े✁棨總澪ㅑ據匂ଲ㗩ц㢶䡠爜䜑ᇴ境淓扟ೢ㱤䵂ⲹ埻ℹኂ਒䛄ᯨ杒੫൚㓓嶆仢㘹൅榹࢖䧧䜱ᔿ㵳傳ᩞἩ夳癒ⲡ˅⬴⪆᧴┽ᙴ崲磨ㅙ䂯掩䬔㙹ῦ漷晱噍⟮᫄恽瀓㵜ⴟዞ䪰⠉楧挱抃廼柙ᠤ歳糨䍉Ⓓ刲䫖⃎屆势ځʲ敚浌朝圓ᅇ㽿右盄㍹勄䃋ឤ଒簋ᑬ䒌ᶭ㍅擬ൽ䰌⏩檅媻♭妛䗻ᓬ潳Ꭺ杀㒮㊦䬆㩩硥⚹皅奜日᠌瑒ถ╕璲獑ㅈ㍉≆璲⊑妘؉洙℣䫩婟㓈䱌䪷兙ⓧᎽ䋊㦮㣒᭴凓⓮杍݆勒烖ⰹ劸庹㷍姽斮ᳬ䱽ᗭ䝆⣷㊕㔺⟹約Ƹ庣榐գᗘ獝⋫援岬劙燲㫎痆妹ま樄景ᢔ䴓㤷剗ⳓ利今⃹അ㼿檉禊来ូ掓寮湗㲻嶥ੈ⭺倵ྻࡴ㦌攢桔䆒ன൞岡㈰⪚㿡䆆嫅䉳神⒜恄勳ީᡊⴞ犅䵆㎉䥱樵氨䙭֔ᑐ䒭ⵂ䣳刻⃚ೱঁ庥ᒀᢏ灜ី櫲Ф婔梱ऩ䐔⑑妄挺噮奅䓶Ꮸ峐滩㙐ᲽザŮ⋸⡄ᶥṥ燞慯ሼᜒ࿀䅖၅ᾑ猟䰧弑樇ㆼ㪘ệ◹ᚼ䎳၊㥄紇㍢伄㎙㥅㶰຃㸥ףᬜ䘫早㍐㳕狁ယ⊉ヅƹ㹨ᦞ᛿Ấ槼ᑊ䧷ᣚ㌐伩₩䒅箹繠祌ᗃፘ稼叨㩙挍㎑䮷弹筆戅煩᧸ᓤ嚄姓灌㵃卜䌸盩↉岶⪷㶣妡❠専䡲ব̀煫猵ദ㒥堤䶁䥥湹᜷᪢䢓傗僓õ劭෪⎉禇甉㑮槶䜟Ꮌ巃่哏㌼㍼⤡㷥䘄檸㙪廋朥ᮼ䶝Ŋ㝉̇玥୪㴥䣦ぽ濄嫭ᖍ浼縪滫坄㽊㊏伖㥅䆹䶁䑬᧴ឦᣬ尒攨罔壏猧䨞✑਄᱾⥶ᧇᓘ彠厂Ὧᵂ罫卓亩㼅ค智ᦁ㧸磢僬徲旨Տ咿ୋඉ䕅ȶቴↈ۷柤工㥊吔僓劽援䬎㯉ᖶ箸䕺楥ក嫢䊝ឩ壚磲⨮䦩勅┇s⥾奷ᑠ偗⍪席糏㽀䩝侉㪎繷ၻ䞻旫ᙥ潪䖒Ⓣ䃙䪪⭹⼹㶵灷便喝种晟Ὺ䞒篩㽀粣捥ⲁヅ昶╲⦏照ᚂ傼勋㏩⫅ᳺ䩜⿉㍵ᘅ᩿ᖋ◭╜墢珳⽉橖䌜⯧ဟ䩅㮷⵲ᥳ嘀ߒ奒䭋惩ᛂଌ探⤕┥೵慳疛禞啂兊垢勌⭐杝䫉㏑ㄅնㄅ嚒嘅⛹៲堫溯㡊瓁䪹ⷕ㳹ᓶ䡰Ҁ嗆圔峸柲ኬ㭚甁䬐ⴥ〵䈷Ż晭㦀听毪晫僎瓌ጏ⬒⵹ケ疴㠅⢑嫈噆冪䀫懊À㫗ધ⯉⏱㞥ᶱᵣ斄ᒰ凲洋⅋୔竁櫞⪴⊕痵㥻⹶痭杮凲佊娫狁㋽抶⡽パ粵䕱妒ᕌឌ崙㛳㋍浍ଛୈഭⓉ䟵泌絥族哦弚夋್⭔嬇⭫⧾㵕う㍱ɲ異♺垺嬋罈滂粧⫘䠥⪕待ֿ發槴咵杺娋㻏݉䋨牻⨭㓹篶ᕽ䕵☇ᛊ娢尋⏎ዋ䛏櫩Ⲡ㎵棅᣾፺մ⧲偒䍊囎燎ዣᩋ㙍⁭幕婲畨䶍敽沆始篰⋑嬑⨣⦍㬭䍆曆ṡ昋攖嵠椺場䛞㴈毵⽮⹕宴፿䶗甡䐺嘠凋䲎潲✀ᭂ⹞㋭ご磱ͽ啖椩傆偪䖈慁粤᪯ⱹ㽑噖䎶䍷䴸㝖嵰䊻棊ᇁ窵ᰛ⧶㵭䮷∍㥣☑垊垚䁋ຌ㇅狗ᩰ殃㿅时ٻ⎚ᨀ㓹呺敒㯌৘㚪殥䫁㤕䁗յ淇䵒㠚坆畢纏ዴ㳋⍛⨫ぶ㊵嫴斧ⷵᕦ囊佺᫉៿嚿䬦棽↭䧵ೱ孷啻㑨Ẇ朻熊姙᛬峉璙㲉秔ɼ፼数埗ᚶ澳د扜窵叒䢋⟭⛗䢰䭨㖷㞁愶令௯巆ᛧ嬂栻㴽ઇ⃺ݩⷃ㚝岦倻ௌ䷃䛼氞淫㫭犔᛺➑ⷯᝆ儮僭८䏌㜊㭰桧⤹Ꮷഽ纁涌ᙴ佰末䴬㒷䌖䏄㌉ࡥ⍇⴪ᅰ攂៬᧒≅㉍㹷⊝೽ɱ▄㦦和ᢋ⒏䧸䷂節欨㣿⋇ബⶑ匄嶦䱰祙䕏ᄼᠳ⁺Ҏ盟紅ᫎ梭㲭⻖⣽இ䗑㚘ᴖ煚䧏ύ仴歲漳㸅卖ྵ䭶դ琣啒䝫䄏ߗ竣⪲檓㈽準峹➕ⴹ㗰嵆䯽㊎廂絔㮦⣛⯽Ⲗ緻㭦䵴㖉唢䳻╋槕⢨窇⤢⽝⻄櫻⦥嘔癇壮恛䤯㭃他简濳ⳍ坴⫳枇㸜␷忮军ڪ廌磱㩍஗☍疇๵䖗嵯嚕孾睻伭痈Ựᬈ沽⸍䋵⏳ᾌᵀ䖹啖䖺㪉῎㜆㪘剩㻭糗䆾ա瘓ᙵ咦纛㓏䋈磽媻⥧✕曖ࣽⱦ奄㟕后漛ᆋ巀级孝ే⑝ଔ寰満綸簞嶨䤃掉畗弌小涻⽍ゖ叾▙綐㚁ᢚ甚喊矎㺤㈥桉⠣緔潲徂奒喜侦笛簒埔༸ڑ檫⼽䄔ৼྑ婚嚜᝽࡛␌᫓ǀ牯⼛㝖礗㹲ჵ㥬矓崞缺⃋㿔圔䫙櫍☽履翿⵮淥瘍婾櫭昍槄᛫ዀ᧿✍堭毰ྌ㕢༿庬扻搏₇䓊⭏槁㚣尮绷澒̣睇墊䤦渺҅ᜒߪ泀睝樮柰ヴ䴭嘠㸆匧㱑ථᾝ᷻⯣㾅瞗˹瞏㖠ᖱ寡旕㤏䂟໤ޤḾ䔣ን俰瞧浑ൿ庴䑪砸⟀ᆧ窨᪟⑃㒵䉜㮽秓ᔈ㙆垧ニ䒋ⓚ嬲ṧ㥃㌬掹⤎⏁㝸ぱ润簻䂐䳡۪Ẑ秝⪬䟾佪ⷲ೅᪠並㸋碟Ʀ㭺ᥰ牝ອ偕棦∇༔㤪亚ⷐಆ䫘㪛䡨磣䘮䱓及␆䙋ᮦ符夼炃ᾎވై澢抭ᙘ烪掿咿嬁杦⎋⛚἗ᰄ᪈煣મɓӺ䏻喏ᵒ佧⮍ৄⳘ✖ỻ‣ឭቖ礔㫀ಛ哆幦憊♻ໂ䠘᥈禃࿶坱ヸ㷄೴ㅮ嵧帺ಆ伌檂੤怶掯屐䦝喫㒂㙞殚ᐎ㧍櫤ᬇⷍ⮳稗Ṙ彪ᤶӐ㗁ዒ➋ᱛሓ婑栤竩㕕矿睠䎀乒㹚摇⠽䕆ۉٛ椄炃䞭揸䔊捞ٟ嫁姧暻Ꮥ⇬篎᳍㿃歬᠋㔁䎤乊㪘禃昽᪒懇ஆἫ⛝㬯矺ԕ෺㔼㌁姆᳌沀№劝ᤴ⿳侴ᑐ瓼঍ཚ㒤䛧ʾ狔ᇯ⛶澕⽣ט籒ᕢ厷啊㿄䫆㍴❭㻰穉ᦸ箝㦭畝ೡ吔䴺㍦乻↹㊋ਓ篖ᴎ㺕㺔⛳攗楬䰪㆑晜⺺彅᧫䝽ὁ⿃屯湑፼厔౏孹傆祩ڑ᧐普⾌牓⁬忏㄁厑乗忹䈇οઈ姪⯯㘇⹣⢦濷箟㵓仂㽙禊搹᚛ষᬎὬ擭敋翰憈捫睊㈑䋓ᾇチ僱౺༹ቦວ时扆䑆睃R᢫ᡄᯝ⌃㭦໱䁍Դ᙭ᢒ䗓ڸ涥咫ࠠᆋ⋍䈨ױ㋽̶ɫ㞃崾ᨌ᳥澭伌壝梋ઞᵛ㍳ᚶ孕ㄑ珴䵦パ稆㶼庛挋曶ᷜ济୭㙕㓯経㕶㺊䇧䴺⢟᫇❮ᡌ浝篭睰ΥͿ異㣅穻ᮽ嗞䈔ᯠ导犃晬Ӟ೰䯫娮巩暺䓊庀䈉ភⶇ㆓బᓓᓭφ「㬙羧橺⟓稍᝹᥇㏫洬湛僳珽琲㨥兆挹ኆὨᚖ⺌檃孍ཝ⾉玩ᦩ㬹䎛ቻ㦘ᬕ䚔嶼揣䟯坓ྐ஭້㟩櫌᾿㷖朔✄弈稳㿭╝羏䭆⺆㱑禷疌妃㓒⚒ᳪ殝泏晛│搀ᚴ㲉厛䕹䦘䋽អ⹕㿾ⅵ拓简⮧࿞㡡䧧⑊纕绐㩂Ჿ⩃O೑䗓玁晅さ䣛⥸幝ᖻ᝺槴洅屴ḽ洞⭎⸵ス箶䎈䢋昒嚥Ꮴ粓弬㛖匒ጭ⾿彙揊油綊ᗏ⛷Ὤ櫋愚௳ⳲᵷⳂ呕囇޽ඇ䈑垡ᯄ渋盦峙竼款ⳍ屙侶⶙☕圉泺旃淎ᛗ捨卍ⵎ㲹䱖斾䪂䷊㯮夸猋㫭㙳㬁䤹഑㇉忧燬䂞旙獤妬檋٭答⬂䷿⺵㪩䤇ịນ私ናⷆ硋ᑮ᫒枕⌱ⷝ娞呛儽ᶟ↾嚱婐灓憕凟峷氀ຏ嘺䒇䉹斁䃇᠋澚歵㪍淖羉᭰汿堥籆⾹厄พ⠉孊桳䋖緐㜁㍹盎㻖䂗碸秀ᦽ柍嫣⁻ⷅ滐᳨殮汫㍩湗፹ໃ淇寕嫮煻཮痟眉孖使垉浶㦿ॏ᧍ឧ橶招猍ෛ㤌纵⸧㆕嗗᭎罝พᘾ峄槻݌彶監䌲⺛㉽丆⓹䞙⸒㛐ᨉ〻Ïϗ⫦満減㟕䚦ݽ纝嶸執ᨢ焻祮ⷒ仿㭈呖㶈{檹᥃ᗁ盻ᬺ珓⦎廓ᜏ㐑䶍㸍尫僿ކ䳯ࠁ尮捻幯毘૆䯛ⶥ㑙忖淿䇘痮真屮磡㖴凗期㯖漳㞝悶࿾㶄ষ睇幎琻ᨍ䯛糹ᮉ䵷ㄑ䶖㕾΍㸒簻姺敝〽潝缊╷࿕㕞䧖嵻ᶍ㘘๏ⱡ瞓纎⼉礊叧㒖前䮆桛妃Л䋐㱎悻࿏忚䈋浿濯㱣嬮曻ᄋᨛ♁ᬮ瑋朏䯓系⮛澚㉣䜇曾ᾙḎཱི尭┧֏淜⍪ᑹ筽夝䓶祾愀嗉眐㤞潵㨌⯒园㖞⼸煙䠺ᩙ乄Ϻ࿔㱁戧帍ₘ㌋޼滪㠃妷宻ᤌ緔眘㪢拄ເ◳⤼௲睔䢥峛ɉ↉ⳅ㩐奷⬫䤴ᘺ椠ⶺ皯ᡥ䆭䑿毌䗒佖⛉窫喥棕剑摶皌ᣥ熪ⱸ㯊父ᙌ⹘⫥䴏炝㈆᷸汘羽厮剞⽉ȉ矼㳖㽻㎆橘㇢ᮍ窅廃甇ᩘ垂ฝ嚿没惫掌仜刕㬭࿤㊝扯ᢈ多旲盦㲚朵ऽ燜燱㮓ᷘ睃俗Ṛᄈ峣༯役箳½㚔ਃ㯀Ấ罣橇ݼ䪅䐃亂㸑畧廌ኜ䙯߷Ⳅ皵瘖⫭ഃ㺻བ凂∇䛤廞ụ獎ἀ稽䋮惪ⴃ斵乮㸔渷羿㍘ਃ叠岤琪嚦౛榛ᝨ亮㦡疇漌秛滵栒㙸狶巯䏽构◧࿅妹朅犬䦞稇筟呓㻩俯翿㇘Ⓧ㛾㷬暧悭梔戎䝬 眭勎灙ヴ揤⿬㸓㵛燸䚞燸寖ᴂ竆昮作䬏囷亅㫑搇ᜍ㺛缗ᝦ尠留䧇孟ΛⰅ枞尝䄇䢭⊝؂篒ಐ粋䉶糜㗄ǡ⻠᳥粇䁬燖㳤圷❨笃毎䋟㬜ᘅ伵㫅捓᩽㍰؟坠床状圖䮈㧓搝〃展禛磌ႚ㗲➲呿㒄婎巎ඔ⏌噆㢕惛⳾暝ᘝ⬸巪珃志幙᫗绘乷嵵摛ㇾ⮐嗾嬪ỗ㖩䎏斸Λ䷞因婡曻ᮿ䞟磨堂Ḃ祃焎勚Ĝ䦢໡㬑憛᤮㛳ฏ坋呶烫喎䄊ܕ䷶⻫⿽⎷།咳،⎓峖痣宏糘᷂殤緞᥀㞫冏઻㗿㗰࿆箵暏ӎ朘䯅澅㤑揷⧿澓夞稊泊种挏毸ܓ㷯潁庮旛䷼㧕෡ད崗㪝砿ড়Ἒ氘ῑ㱣曣䦼㎜绳坧矲看䔎慚刚㮵囙媝梯䀼ԝ⇪瞈乥㸛粿▹抑専澞㼟帷撍䄐䷪⍈岯ᑠ烖㟿嶘Ⱋ瘧㲙梗㑜䞕㸏㠒ᴁ片帿⎽伔尟༉㰥渗奞皝弞朻帞翝氯䷚➎ᯆ῔碸粱ᄿഞ䈉侇幚熛珏⏝ሔ䰑ࠅ㡳棗䁟墕⛢᎕潩簣捎嫝̇Ⱀ侏㧃珋哞㥜Ϡ⿍崫廻秏㪟秉娎滮氾籏ㄾ⌑⩡᠂ⴲ猋昿ʞ戒㯛Ẵ㥋甇ྴ㚙䰋伺忙照廯溾稐琟瀒௃氍ٞ禔ఐ΅监疧䷎Ჟ撄稄ώ嫭㧫瑞㬟௶ྫẜ箧罿玟ਝៀ瘷㳁應泟徔ᾓ᝱渶罻侾ٝ⨇䯽澙婥紛䡝ۣ̄巼ᛔ᮳䂫㉔梹吅㰚൉痁⚽᭙坸̃߬䭳勩畛ⲭ⻥䊶৹ګ綱扨੓}ᾼ䜃ফ⹓ᣀ㐑㩘⳩殥硌旿憇℥᱃矲ㅮ儙ಢ⊸㹑篢獤欑ማ坽❊ᐻ壳疩∲搕叼㿺㣸㧦⌵ਛ槩ᾌ⽜䈠㾭ᘲ榾埞ᛵ⍞㼬䯡ണళ桋厡形⌨֣㊲岆೷♌Ðठ!⚕ 䨩ƫ°ఠ孠橦䀱ᰥ䂀Ԗ㲉䳄犰桲֧䈝ᣐ⤓欫㯷㇧㶲盛柎ᕻ稐䟺㪎竓癅燝猜ฌ侁崽ㄻ坏䗛ⴝ➫㙭㳋禯嗞䌟ொ彎柋綜ᛟ䮡氏ᛝ㺸⑗牁᎞橤㐥忶绻焚Ϟ伙㰈桗㹄ė睈澟ᥫ矦Ğ粒䠿沟ඟ朘➷彋夛柷䥝綛᫸濩㻎璷硎ᅙ丗柆溗㡥束惟幓ⰙᘠȰ嵬執嚥糺噆۟☙嘼忘䭋硗栨ᬝṊ㠝䀆耏玏州⸛昭微绛笗溬㼜ࠜ爰㽆攓㤩玊渿怋ព⨝创ऐ3䅮῜罙ἄ嶶槎牋撅嵟⟾ผᇫ዗嗤䷳牑缢櫥絕竳௏幤㻞昱㠙຅堆㟩翃吷续紽篟癭ଏ巿㷀依因耖ဧ矫桀罠惰ͤᨵᘠᾷ俏㟮䨝纘㌐儌`犣潙暿巟ᠵ珵朗䃷ࢡ瘝᪚㠑⸀㊳宠^ᗎ䢉㠧䃳 ⁒翘窋纄Ͳ䇿玐䄟䋿ڡ娣眛栮㰈恝忓ÈÌʛ秾Ā῿䮠耞⇙嚣⾧樯᰽䑈⁙‡ɸȲ䁏栀⣟स紣嬛䁦ူ愪忙¬ᤀ㒀ּͮ஦ᩀ幺㋈ᐧ瀓堉ず恻罛ǿ傸ڗ熀᷿嶠朡Ĝ㰥㰬汉埨ᠠ⃀䅁ʬ窯焠ᚗ塠䃾橼杛ܗ࠵䯽䲴䃙≯㳣秨౯欽婋㯾嚢䙙ᴗ䔂偃ᦌȒ冔؅咨ᙿ䵀嘞ሢ焦䰬搾せ႙彋ŭ粌ۗ矐᨟壀砞ᾜ渥耒ဃ㾻恼䡬Ɗתبጠ⎼᫞ࢢ☘పⰴぅね罕䄩̒楄௚રⰀ屪ಢ归⠬䀍塕翍䂯纮μڴྐṰ⅐㧡⪢濣⸬л㡞傍杦䆢ϧ窩爴⬳岀紎⠢ሥ纷䠇桑㿚睢帪ɴ窬୳檏ͯ׮ⵜ樧㠔緬粣⁡罁຦㶫㇬ன⃐⌟⯡䵹䘧Ⱇⰸ•恶悺ś̒ѢੈᔀⓀ燡㊣尥愮繁㡗恲ლ䈗əޯ⌄ᑠ⋟㯡ጣ庢బ櫣硅ၦ傠Å瀥ݠȴ᳨㝀硁綣Ⴅ┭砂㡃恹愙ℨ䊊݂௘០㘥ཾ瀼䈥㶕‱R㦫睹繒㴀ҙ痍槁僻㥁ⷽ怦䐭䜁⯪ゐ㍕広煵ڊ杴ᯈ㽲ὁ爢䂥㈪倾㑔⢅傢䄮Ʌբິጨ㙰䀡բ圧簩㨺䑙㕂ㄝⓩ䊙ۆ૴Ῠ䀀礔絣睠匫䨂㑑䩆愌憀䌖؆ࡘ᥈⤀淁ᥣḧ愫昭⡉⡪ᄛ䇗◱э㎠ᖨ㏉ှ屢⩺㨭จో⏑Ⴂ渴屶歀ຩ憗䜰筡ⴝƚ⺒瀌ᶯ矊卉úȳ֤य़澠㴟⇁㞣ㄤ㸩樹汈⡴䀫↝䌙␆ଟ曠⣐槡ણ炤簯ᘲ&炋僃繗䌐՜ࡀᔰ㧐潁䛣焦漩ᆪ汏炂आ⻏䍖ߞ৬ᨘダ倁ᜣ䀛洨ĸ瑜㢂Ⴊ懪䋽߱堈ᘈ≟㟎⣣俛⛲䦆珨ᡤ潯ṳ㴔㮦ස愛䆏ᗾ䙜➧椭ኃᡃ栭ヾҕ䎀䑖જ᷈⣿ዼ恢᜚キ瘰恟墕僁懎ɧњ઼♸⿠䠱䫢⪤₫格硆Ҋई⢉䍞й॥ತ∐曌䁣䜚㌬䀋቎䂖ए憧Οܮ์ᩘ⢨燀ቃᩥ䢫粂㯤䢈ċ㊋籄穠ળ曘㼏ᅁ⡕供㜭㸂忤ゞ烸⺧䉬㬾௄ṑ䆰縢柨亲ပ᥄ቔ羾䣥䇂⎘ᄹজᆸ⎀唡称ᾧ撪縰᱐墓䤟憒䋴䒠Ȣᇄ㐨喁氈奥漩㰷䩌☡⤓ሚ䣬䟖ళ交Ⓢ䣁㥃礤⪬⤴牙⑫䣵ᇄ◍桮ൂᕘ㲨樚䩃ᢧ洕⮈現ᒓ佭仏崇碎༪ᓔ㉈甾癃䖚抮疌屜埈ཱུǩ␘䟦ഥ૴⨨縁㻃碁㪫ᠸᑃѰ棛ህ⊐䙙௢ឈ㘰榁竃ᜦ᪪椼楶瑻ᰱᅆ≩⅝࿌ᯡៈ呑绂䕤庬ശ⩄㒇棡戃␐䜝ೈᱤ㧰垱ポ㎥㾔⤂桘瑺⾟ᙋ䍷堲ဏ䓤⅟㹑剣爧⊬⠹⑍悲竫痯ׄ燧欥䪿㙮㚥㔛ა㸫᮲ྦж㼈絺↉䓷⿟孽ⓢ̰⤙稐㔆柵剘壳㫸籍榫甉慏䦫㽮伸㌘㖫䰀埠刲彶∈屺䔉ྸᎴ㮰䝱䟃灥嘯䌺㑓ゃ㾁刂䎐䝢৊ᯠ㯨梞孝䭧伔然困ᑿ儚ሒ混Ԍ皂ሸ➛ᬱ㪂ᒥ঩⤎婂ろႫ冸˩ख琲᲌㎰槑滃祦ⶬᔵ㉘咃罛㈏⎱䑙൦Ḕ╨愱ⷂ䀤㴭弇牋劢㭺ᇳ縝ё໺ᠼ⪸没⩜მ㏵〄偑㞷澘溜≲夏玮乌⍈桡ઃ㖤厨㴲⌲ಕ壎慴ο禁चᾼ⫈䓱枃擧砫᜻ይ槄㴥戔擦է௤ᰴⓘ桱䪃ᮦ㴯ဌ俲௔ܠḱ挦竧堔梴㙘瓡毂㗠䆮䊦ْѻᲑ熹戱䙟皾ᾌ⫰䆁᭢௤ࢭ唰ౙᮠ䃙愤揝ѓดṻ䠤睡ヂ泉᧓⼹䓬䡸㢨慵掴ӧඬό喸痀ⴢϦ掄㼲䔹籬⃲Ȝ䉇䖺੦ᄌⰈ发2罤᪬丶ɓᑲ㣕⅃掁䑻༲ᓸ㰸峀ᢃ曧㦰ലќ䉯磧㆟䏈⚃ྒᶬ㺈毑䓝㶘㶬ጵ癍㑰潺⺻⏀✀凫浻䡘棆ക厛䎔猎㹖≲䬲ㆇ⌱楅மᴼ彟ḩ䘲䦧ᡮ為繝ᲄ䤖糲⋖ࠐ䡲ᰜ⥨穑ዣᔦ桫䴿⅐㲃惰ㆶቘ♣૑ᴪத䜩䭂剧ⲩ搳ṏᲅ⣟燎፼䗵૦ᝢ㧈䢞䤲搛皨漽䃺屰⢹纕戣䘦璎ᥗ剝஑㤌⡄ʮ焴寷䒅梾熬䌬䭒૜᎔㳤焑桃㥧籩墼穆汶プ凛·䝤䦑ᐔⷤ怱े㒪༼቏扫磣ᇍቸ╁๨ᛸ⪄娱刳嶦㩫ਰᅒ䉰䒬ㆃ䍤┬䡺ᔩ喘撦祍ủ焒焿兌⁹ᣎ䇪ኚѧ㙬⟔ㄠ䇱搲ᱦ๮笶⥓岒潪䥸Џ䔀ࢉᩒ⧄姑ᚲ汇匯㼾楄ࡲ擼懃⎼◃ఉᜲ㪈翱䕣ṅቮ帲ᥛᒗ擴熽⍆☤䵒ፒ┨磩㠲浆➪ʸ煔઀䔊凢ቖ⛭ഒṂ㜸䠩檂ᗤ䉰强⇻㲉ᢸ纇ᎀԍ໥ᄴ✄兩憣瓦楩ᜏ╀技崬ড়᷊➲擜ᮢ㶰柩䑳睥晨䲷祊池ᓼ⥒␑Ⓝ྾ᬲ⪈燒畂孇䂨⊶機⑶ᒨ㇈剘✤䷵ᡶ垤䋉䢲ᑄப傾奍撉ᓆ凳䎕⤙઱ᚲ█侮Ꮓ㳄乬㊲੆ɡ磽刎搖䒿ඎጴ㝤毉礲।挮㌷౔扸响⦗⏺䜜乁‒ⱄ嚑即忥ᱬ኿繊橽⢯঄勜▸亭ᰂ⤴椑欲㋄弫⊲┰檘൰䦖Ꮲ➻痒ᗲ⩄壱䌃፧ப䊰䥖੽哑ܗᦜ䝔༡ᷪ⪰壂ᬂ绥ৗ圷䥐粙㢡䇴掗٦爭ᱬⳏ✮䌳㟤⃕眰侽ᑡ墤焯Ϣࠆ䲵᩺⹰ᰑ䓲ῤ撮ʿ㉇劘ᓂ熠ድ❢丢ᮊ㠸磉浳䵅൨Ұ㕃઒ᒴ䉆劋☾伉ჺ㋴罩歲ṥ⽨䢹浑橭攔䧡敀ⓙ現ᘊ▴烆ᙼ䰚䎪梻ᯰᲣ擙ॷ揮㮇瀵Უ帄泡᯲㇄番Ⴚ塃᱾瓠⤧匵◯঩ᄪ㕴屢畲淇⽫暴繌㊎ഇ懯叆✜ಃὒ⹴封石病䅬㚸幄䪏瓀㈟又熖䫂ᘠ㔤俑⠲㥇瞬䆹໴矓㤅纐㋻䑠䪬Ꮴ⣤䭑◳羛䨐猵᝾エ὚㺜戵䟁㑱䉳䡸礶犽ࠣ䖬毅偆厯ᾉ㇄⳱碹䳹আ◇ສ冝䬣䘑寃槳ⲙ䈣䈼Ⲧ㯚߶ᦱ嘯̩ᩒх棬樼ⵖ抃ƛख़挋➺乵ᙦ㧔䒹毼㚚ë圁ῴて㾊Kቦ管余ᬢ⨬䈡哓织੯岰珯⊌甈戇⋰搾璭ᵸ⬬有壳矆♨ⲵ⁚ᚒ擴構ኩ⒆䩱ᆭ庋ᕉ滳呧宪帇≎纰瓼䨄㸒ⓑ౉ᝆ╟㚩㧝叆䬕ᴷᵟ䪘㓬ঊ㍵ᰗൽჷ弤䥈䈲憇捭䪰⍞⪕Ă᧧变朲䴕ᶇ伸放椲㷇曬弽⫭⏖ⴎ天㡎▬嚳ᰊ㶴暩᧓炄շ▸晝ɪ泡嘢⏷⒐䷻᳐㱌义Ⅲ忦玭䖺⍔穫墪⥋捠◾灙᩶⦐寉毝碥ᥩ㶷䭝癶烯奨ᐄ昦䱣᜴⑔圆⚂☺哪ષວʆ沵㺕㎈搶䪵ኪប喉⓲ๅ䵩ⲱ㕍㊗瓬榣ወ暊䨑ᣮ⮔岉㱒ⲅɪ㺸ⵊۋ瓰⅐狙日侧ቂ⛴缹䒒໅ྪ㪺䝕㑹⳥妸玗䝝䲰ᮮ⬄䟹䋒徆侭⠃兄亐㔄ᥔ䍰昣佣፶⣸灹ᷓↇ䇯涿䍍亞璮㥉利⒕佭ᯮ⨴嚉㿲䆅שִ杛㩣瓃⨅史ܺ຋២㎼筹溓ᶇ緯Ẻ浛᩼ᓲ熊狧✩倒ᡖ㤄滙河绦ⓨ㜺ᵃࡿ唉妆玆摁䭧ፚ❼犹׳⮇⧨⟫⥔⪍ⳇ㦒䃡晞஗ᄶ㣂㶩Ợ猄Ꮸ⮴浌穥ಫ榠抑䞘䣽ᱎ⇌紹ू匇兮ㆷὊ٬岮᧐玚♋七ᙂ❔婁䩳垄㗩䢹㝞冹᳀㛇቎杒乏ᐊ╌梁␣ݤ倫綴㗮幵ⴂ䫠珖柗䦗᧾ⱼ摙䖲➆㽩玹՜窀㲵㤳獡旟䮢ᄮ㦼妉䦓怷൭䞹ぅ㺜峘㥣猞䛇䨯ᮝ奌橩⁓仄枕Ꮍ㝋ᚊ炼妇牧⑿你劎ゼ矹Փ㷇续容❑㪃㳥㉂匉昫䲿ᨾ⑼捹〪〴歮羵捋穿粱礠௧朆䤯ᴎⱜ棙ٓఆ㡬䁽嵒媄ⴊ槕勺攛䱯᠎➢咒ᧂ粇硎澴䝁㧌侀᧱岦搮䤻ᭃ墔磹ጓ̤惭沱ᓠ᩷ᓛ妍ʯ杶〧ᵡ⫫ϙᴢഇᡎ侷孃纋瓹Հ劵⑀⨃ᤈ⾢祉‪䛄㯭u潌ⅴ㳃⇍停ᚐ⭭ዊ⅌䤙搫4ᨬ労湆癠泥ᥱ綝䠈⬖棤⩬凙粒␶榪Ꮉダ繢沬㤯猍朝獻ᘌ֔䁹愽Ķ璮ࡺ惔ᅧ䋘ԣ犜ួ䰇ጪⵜ烩䄫〆ᩉ侾慒Ṥ䊰䥑狸曝ຨ導㙂焙攪交㕭⮶癒繸ᶍؔ㶔ᖄ䷎᡾∬稙噳坄੉᡼懬籼沲䘗㊯害䯐嬑优接硳㴷ɋ़棝䆉⤘稒ଧ朘ⴈ妚ㅂ咉殪‶湏㡽嵜ᆘ穉՝犄ᛔ⪘廱⯌䪙䶲̇晉⒵何ᅨ䳲䦙玦旞㛨墁⪯ඎ申愻䯨塾๊慯ᒻՀ㸇♟䤍櫬‿╞ⵒ⚄瓭猳椱晠夅ೌ粭橀˰ᆆ↔㝞⦤㚄䲃妰៵前ⓥㅂ縌ニࢂ桯份ㅞ⽒伋昑㯇噅䢍⋖⇍獞᠔⮐婁㘔歹⼪⒅埬⁴幝梆㳓պ୐ᖩ牣ᄖ⏀䨙簪㤇㵮汼㝊纍擂䗸䪮᝸⧠娺㋌䕥⠒ᢆᎫ㞳㣍ᱻˑ䕍㎡ម⵴匑㽼緉֫䐷䵎ⱹ⛡ॾ䋄☓Გᖌ⿫ፆ㤘晅拒䝤煋皿ݽc勂╵்䪴墌⧢䯅⾪溵湈穹繋楪劳榊䯑擮৿ၲ㷝⛙ᝳࠆ浈洴筑ᚎⲳ◱䫭ᒧ૴呐㘻ᗅ欓ᇥ煋犰惸䦥拕楏獽ᓂ侔墖⨼熅叓尷䣭඼ŃⅪ⋝秗㏍ᜂ⿌岞⏴凅Βⶵ燬پ泙ຄ瓔缉ਜ਼䓆⿐塊㕈䵩㪲࿧᱊ࡲ惀ㅢ㒯㦤㋝栗䤤吉⏂䂙纓崷⣭䩻㳞⦌糈֟ੌ䚬⢼巸⊂䊥⦪䠴⅌繰ፕཚ岬Օ䫐ᕻ俴审ヲ必㜓䐹呮㎆屯ㅡ犫㥝䮮ᘜ珔偩㕒䃎❪℅ɋ晶᳀妐ૌ懀⮾ᗞ〟ሙ┢䂥☪㞶屍㮳磑穢糈Ԡ䫝጗䷂娩㥜籥䡊䱷呌橼䝚䪒殌⇸ર営猣᪥㟂稵৓䇥㴕ၱ⽇皕㔤ᕕ狪឴䥳፡㴒祌朒షϩㅷ棇禛થ☌ଛ擥侠嬙ⰲ漥䙋漴敉᥺᳕䊓⋿䗣ભ┑⵲䯾⪒候┒䨴簁⡹彝ẜ狑ᖺఇԊ⪲墥│笅ⲓ⠇്摼٪奸匮敪㸟ᨾ⼅ᆶ≹ີ笒䄆䣉๱⋕斛䋫ᗞ⫘ᜟ䶼堵㒜峥窪⛥敏᥷糝敷૩ՠ⨿ᔽ䫒坁㯲榅彫悷ᗫ⡴㷬ᖂ狘ᘛ猐嗲䰌弊⹊朅䉣宵牍湲勐兹̂㥃⭷ᓩⵘ啡㴂庵戅٫桊晼᳚禉䫖ᘏ牌嘶⹭ᴙ㏊姹㭊㌷籊澴狘Ž⫣唭⭘吺ର嘅ア㶩伪䟅糌⡱⫌ര⬊啩੔ᜏ䨺峙⦊噵箄砷擉᥸勘憘⫳׸⪏明৤娭⨃᧥䇪ᇆ盍晷㫄ᆑ⬃唼ାᖽ⦼圱㌊䎵㻋༇㽈ᵵ䛁⦃⫇嗼⩺坨⾇ἕ␔奵罋彷槅絹ӕžᣡ嗉㎣ᙽ甬囑ゔ䆥㇓⢴搮╱兕╶ኲ䧙珪枴ⵜ岫嚢䘁䥪ڛ㍊屼狐啸磆奘樾ល俦幵ズ敵⯊ⅴ㹨捶㋞疀拤䄾⩋⛳Ⱔ彭㓊䱥磓匶⫈⑲⛙በ೸ᗼ歂噎ௌ動㙊廙⛪еొၴ桖⚌ಥ嗥੡噰⧞ᡩ⒪日窳䛷䧎籴㫚䕭䣻㖳఍哰乆倱㦪淵ᎊᓴỊ౴櫄ㆄ⌛䕉櫠嗇⩷᫁㍚梵êサᝋ⑱⃔ڂ䓟㔩⫃ᔎ⧎偮㺊媵爫঴⏋ڻᛒ农嫖㇢ᥩᔣ灢柢䤫㹮㺃岴೫瑈ᙐゼ墦╎兕橾૓᫩⚁㭅㔴ᑻ៊㦾㝭友䳵㈎㋅窙休䩉㝸俀罒䫷凋፳䍗祩Ҽ㕪䩞啓⬚埍㤲䚙欋⥴凮൵坚ᕡદ昀檻喎ⱪ匞劌戩砊㡶๏ݿ㽇ᕴ㫴㬙⬖哙⽶幙㗊僁簋೵淏⾿ૂ奢狱㘛፟囶ⵈ噕㽜童㧫ᬶࡍ᩿䣜楧ᓎ斲檯ᕜ䥜廕⇜纵㼃૴愓呵仜䖆᪤疟䯸ᝣ仒囱㛪悵戻ឆ⭎÷絣涆磄㗕洟和⺌堣㵣㊵噃⁗懊亲峂⎕磾瘔ᬒ哧⫝̸圽㬚絵尊䧴⸑烱櫄妙檡ජ止嗟⼲忶⸲哕ᶓࢵ˗⬄ᛜ㾺ዬᖳ☗ᕈ棪巽㈦珩ળ䙅޳⒄摒祱嫋疗匏ᐽ䩡別⼺䦭ʊ໴绊啾曍䍣⊼疼᫭垜ࣖ崾⣚乕妓㱔彊畿⋈▏⫪瘝⭌㓣⤞尭Ⱊ埕ᣊ㯤௬ࣿ盘⵵ᣠ㗛୪㖠櫏ᅳ㟒嬅嬪歶凈㡹㻕ⵧܜ旸樬㕞⧩反㦺琕嚋煕⃎᥽仞ᵠ曪㖯⮆❕⳩呓㭆熭槫㫶抈䳴盈卢⽷㖍毽埡ⷴ嵅⫆䍉৊ჴ㡪䍸໔庛㬗඗ሳᓎ⩬岭⯆剶⪓ౕᯮ・ㅫ㙼ە㕥勈呤椉ῥ㾦䁵㢺۴穋瓼䧎㍾㬓㔥歜啻⸂嵺㷊狅疺捖㚈綦曊㍧ᬁฒ᯷䖨槩⦲㍂碅䜺䘆䢍㙸壎㕼᫛䷗獒唗⿔埽ㇲ嚭悻惖暌典᧟獾ᓈ䷨媿囂栠䥦⌶扭嫊ე妏䳿仚䵲更䅅⬡㘄棚复㡪掵嶻ʇ䢊ⱻ䗉㶦⌑᧲ᬊ㝘椶剃ⱺ䞕ঊ▅媌嚇但ⵦ䛙㖏ᬈᔤ泣Ꮓ㑆丕篪瓶㷨㍹捍͹㋟Թ毎嚳⪅寃㓺䈱ᅻୖ௏ૹ囒⮉䜀⵻ᮅ㝛⼋昵㇆傅敺㨵秈ደ燗ᯑᚠ疄᫽呰浗់㼆䐭╒偗ࣉ䃰旒歨⚿䥭୹㗺沜儋㖜响㌺⃖嶌᭿䷃殕囝෾寁㚪氕巾㸶絕䃺ㅔ⃌ᓶ病浢囹嗊ಙ吾ࡁ徃⵷ʍሺ䧖䦏盵᭜⶜㋊⵾᫓㔘淲僣㎊烉ྺ狋⚏ヸᗈ喂㫖ⵤ㉙㚝⼢异㫖塍ᦻỖ珍⓷ॠիᴶ䔽婖㖖棎叻㱖䥭䣺䫖ຊ䕹⧇絯媺丆ᯧ㟴溦匛㲶獭༻㡴ඉ婽盓厄㪼浌㴓㝚⡍幎▼䛕↺嫶从䓷㷈筷⊱ᕗ⭗㝒滽唫ⵆ䱍䮋䭖瞋㺻㷅஝眀嘍厷䐭⻡媹圦暵簺ᵖ亍签嗙嵩ᛶ痷᪺㞶冉尖㻚䌍㨻嵕佉⻶᝽Ꭵὦ䊄䫪㡲⢾史ச䵅喕皇Ɽ帴廙䥮嵵畄ⷷ圫ౠ؍᡿㎹㹪篴Վ汈㻕䗖壡亪糷㒐ヽ咳✮䈭㾺◕໩⃸痕ᶚ۩唽匛㔧ⶤ厾⼜繍㕻㕖夈仾描ㆎ圪ⶶ䯈㝲漑忧☆婕⾺囖஋Ӿ睖枒ڲ疔⯅㓟⣑崩⎮咍㟻ỴᤏǴ換筪⻿涺媴埂ⶊ毋㚖䉕޺㓕࣋勶䳀㵦㋓ᷟౌ琪櫓尓㣖痕侒䙕ᆈỶ⻜妟勔崡㯌㒙洫嘇⹪耕⧋㉗᫐₲䫈ឈ㬎旀㫗䐰湕假㻼潭叻痕㶏ӿ௓で⺧畮寚哑泡嵧㭶中犺硖ඏᖲ᷄䞵ݤ涟嫎㕸渮婷㎴泽叛⍶ᤏ癱㋿㯒❺嵀Ɖ攍⪫圧Ɫ歙䷚㑷瞌㽸㷀㉦໙ⵙ䰞畠⢯ᓻ㟶汍≚䄕揮歺䏌䞙㪪᷻ኳᠡ栽崻▂沍潚㿔撉㝳ᫍ杹㲰疽欶嗭浱劦㈮畽椊⮗ㄋỲ䧖死⻧旋᭚皣漋匋∾墍夋儗䏯檳痓ઁ༟ⵋ᭨疒潃堕⫚彽㻓娆⮯䉾㯌ᦜ㛎幮ᰖ䓘治友㜆災絻侗ᛉᳶ篟喧溺嶆孵ᨹ⸛彮㩎簽㵳ࡕል䁾៌ྗỗ䗜篔㠓椰垧㌖穭ࢫ⌗ऌ⋳寑枓團䧁媖㜖榢婯⠺嶕䒋䫛秊摱೅ঁ⼟浔㩹墟嘣帣⪾敽旒甖玈㏹㏉侄᜝൞笲琩⸭嚫㊆昽睻⮔按嫼㉈⽵弈չᬫ產榆剿㮆損堊㌕㧈旷⏈玚ᴁ浪筧㓋滛弿㜎泝壪㏖Ἁ׿᷍ʓ更㚿㩭睴⣕嬧⻖斝ۺᮖ娊ᶶⷆ敥㜂絜孫癣楶兿㛞汝籛䷔ሎ篻㟗൪Ữ⴮笣瞖槍叶㚛ᮅ⠕ϗ㗨掱㯁๨⮂㵩⪮璵溻兯ⱚ媝ペᔄ䶎喽俉垎㻁⵼ᨣ㒣添徳⢺佝愛簖ᨋⷾ㷑宑缘㵂筻㞙⦰徏⮾丝ߺ研䠖⑸俛旆⻭熯᭄㓁ⴻ嚥㷃ᛍ決⁕㘉䷱ῂ垀ƴ㔱㮷㐤櫺彷が䵵攃絔‿柾㿙ݨ更㴲篰畛桠㟯⦞戝䆚焗؈擶㿍㾛಼ͮ㩻┧涏媷⾆簕ॊᖹ䄏毾᫙䝯亠඿窠㗰᪻吧㊶祽䳺吖樎_◔ďǍ淶㭺痖濕僿⮞厝ḛ⃕㽊䡐߆⃺Ǚ;筐ໝ⨤峀恞檣尛ᒔ㕉ᓱ濕筷㼗淹㬔ะ栶德⢾嬽ኛ榕睈亲俕厎弒Ίᮉ㛸ṗ呇㈬ॅㅚ⏴樗ྲྀ߲╌伈㼔䪽ᅴ猠䝕֚哑㘋⩈㔎䵨梘氪愽ᶚᘔ甸嘚ɲౄࡨ䆦⚔੠瑟句䎆䡞ᚸᩖ竂䏕澃強ោ疩䶁䩁刪ʷୃᒎT䁘⃦وᔇḞ他ㅐ濂㘿獂ऺ存ඃ䎈Ȓᅍ㕶䧏弈㵒㎦䤁ണة㸳ᚌ䪫⩐秀׊Лফ㤗া㓽礱㺆ⱕ㬭ヾ∭䍷ߖྻ䏸㨐畬牤忡ᩂ纡.儭瑑∕᥂㭔枴᧩晝⽇ᕣ熧ച೮㐇Ở䥾ᇊ仦䂺೒⦈㛇ⷁ粽઼播㨻ᯋ⋥暕嶎丣ۢ⎊ߓŐҁ侹䬩危椿㨯ᛒ䐶停䠥ᅜـࠞʸᝀ⩠䄹┭㊖榽䒔ྡྷ嵾⍦䂺཯Ⳣ沆㎲收㩧ᬋ墦㑗坦Ⱨጙ畚䟗噒ᷳ坠ᅄɐ㖃䒡䌠嬭噛⍏咃᷼䘪⏑ݴ抠᫱䊑宨叵᫂ⷦර繇ⲕͩ㉳㯼矕淕ኰ㐠ࠠㆡඦᡦ箨獄冺ℕᆒ˄晾મ፳߃ᕅ庭笅穜㜿棰䛟䌱㰡ൎ攬㎴ɑ媰⣦⍰挽␧ಂ\"㇮ⰯХཔ◩Ԡὄ࿀兦✠⩠榸ߺ侶ᇹ㨪䘪㤺ᧈ㻈烱䝞အ㰘▬⣋柶晦竳᥃䚙ᔔῂ注約⿰潒抶㣕\"Ო⦴戀劤ޓཕ矬㲁݈☐懑场䑆斢怨獑倪झ籘ر悼Ǖ⎡冄䅦තᬺ崮縮䁗⠵䱆ǻ⍼ᦴ㧬⹱瞃嵒㵃✽⩔㍈䣮୓ᥣ䘠В䜺ᆆ據䣦凨ፓ䟽ɺṿİીᴠ⍚⡭傿ᆤỌ儇㈎ㆵص毡Ὴᰀ✠〳㩫⁮₺⽻冢䣾冩挺㮠⎉瀄㞘࣠ᰠ䠁磃䌾ᔢᘩ∨仳⏁Ű修ỸⰔɀᡨ௦呁ᠦ䒮沘㶎਋ࢾ䀢⃶ӄ坚ዦⵅ㩆厂㗶⧹ᙆ䔚人⎨ŗ⁑ᯕӤ斩尠㙆濢ท幓䟧䓿ঢ㸢♆ĩự䉄愠ᢳⱆᥘ為猽኉澩偙፲㫋惨掳凈熚珨䴰刢䪦兞Დⓦ几厶ᦔ倘䇐පैⲳፆ屮坧楚抃[ਘ厥ǘ俌გ㦈灩炳䨱癮ᠧफ़䒃士䧶䡒☼ₙᶱ䱰ᠤኳⵇ慭ܹ䠩㍘ᓬਞ㼓樺俲ủ挠ᴘР〠㨠偢䀦縵ၐ硤䁌僕ʈ⌒Ҵ烩䩳捇㹠ኾ⬸怤х凛ጳ*侈懪㤄瑮泃牫╭岸啝慭唁ᇒጴ⳺事傊㣴敮敃咝Ꭾ㙥ᵞ檏㈬匾ↂ侵᭪㗰ῤᝳỆ絬ں൒᪕ᠢ⨎恦䆸佅ᵪ㍔絉妳㇡獯確ᣄ媌┊樋Ꭵ⟹䜵Ḝ㙴緩考癀㝬ຸ槳㪓⺠R㙓⡇䤚娹㕟ⓗ഍榺ူƽ΢䁪㜠̑䋀几#哟∖ֺ㯝⳱䝀୧溆᜽ᒨᢛ⌨⒂䡅ၙċ༴合ҹ戳縀堢ᾧ嵜椬㔝㈁⏭䚧禪᪑䋺ᨠ↲憌ᮮ熫复ᣩ痉ㆸ䒇䠄⅚Ā᠐ᮠῠ奣㜛气᭑့೤䁟₟ď瘏㉻䠐Ꮜ⏈曑䛯ഠ䠡尣搴ま愗〽乒杗慠૿ී瑺Ħ㐢丽碍㩬炭㏹泘穆⚬㘓ᴑ结ठ缣ⶹ᭚皜洅娋㍤䇯䉓ᰕॆᄱ涜䒠ડ樥䐦娦}娖簮枭慛ᩔ̌统㯓细廯⏡筙暯泠㧂 ੣伤໔ּ竐ຓ⏡皈஺ᝒ⺋๗爑ᷠ絺⃠ư୘ᾈ➳䴰⓭ઐቛỐ甉䲲㎺琠Ě垿捝㍐䴌多☋杩䳼❆㥬琹畓愡㓬怠㍓溁汞ၐ㍢ᇭ๣ᡤㄒஹ僣䠇糮ֹ⹒/㴈姳ℂ某žؚ㨬杄ⳓ柦掠ᚺ⭙ਮᵊ娐琂祃世灸㷌砜⻓௦㾢Ꮊ᭒二洄䂕獶暍亷ᨓ澌燹珓历滮洠筐溋䨳㦼ᡍ朣们⣌ᇼ楑剃⠷Ẑ恺㘌ಚ浌㨆഑杏็Ṯ㴄Ⴅ秓䰶᧭㮾杖䜷ᴝ䶘䃉ìĈَ㚳姆ᦓ䘤ᗮ䅂坓⺈䋩ד㺭曒ተ宎㭋㚥悫䰇⏀䑹ˆᆂ⋴䗋梣檼亍ᢳ幜犙噰咇ᩁ瞿体Ệ哦凝獘杗仉泚㇇⼹䈳檁߭劤㬣㺟䦝禾之⛕䟘恊㩐硹䌝ⷧ㌭᡾㮃䛿㤀睅岙䦛^䐢ీ狈嗸⨠㿂ᦃ犤灝ㄖ纡紡䛑㜵測⊗㺮縵䴝漮᭏淶ᯘ惼䜂䭸⯬ྋ棭倠澮倣◚‬ᬑ䱞揮ㄇ༮暩䨂ⶹ瑩㻦᥅䪈濰歖ℨ擕䦓䴮◂ఖ⥋㛧殏姀漎箽禛㙖怋矹㯎瞡⻕㷔ࠊⷘ櫨ㆀ祦勵㲦㔗咏㓛῕ऊ匭獍狸硠っ旗噅擮ƶ军ᢂⓐⰥድご䬳ᛪኄ嫨䍒潅䞣ʶ㦬⎎ၗ竰㞄㺦畵ᜬ೴孨㘟㓡曝䚷బ瘋ᓛ傓筤໓䮌ݔ㑐幾ᴲ纁刾➶ဠ༹㳔ᦅ瘨旴䰃ᘫ٬尙㋠‵磭≻Սゎ翲⦂ᾓȁ嶭毊⽰Ῥ摷㗦梎㣫搗ᅾ矵勁㞖㛬緬ඩᑩẒ㰘抙唓ᬶ•㱺ő䚋⓾᧕珎ᙎ倊᫚㶂Ι垫㘰㹍⾽࠯熏➀◉㻡ᙥᓐ̩㤈扅䷫痝嵌扽ྏ䌹猋⽏⒏᠒⊬嬙㥪栅哫᱑罍䄿擔㯩筬弌㵘孨ข浵剗⎵䊵ᨦൖ䅽狞⟝᭼皵ฉ稧ᚂ幻姲睵⹋康官ॺዘ疕╓喯䮃ᙙ璛狅㶲暵俋䁶绎ᙽ㧱䢉美Ằ斪篃瘲欽媰濮穣斶攔Ἂ僰ᖞჹ滺祂圪ཱུ猛嶒棪濣瓶ཌྷ浹ᆠ疑斳嘁䰏᝽Ⱳ婍㈊窵湫㋶瓍᭿忳㷫⃠滵䮾㭣⿒庥㧪槛ʝ♶൏ᐌ᳙燁᫫ȉ給簉盆宮⎊漵璓㷧ӌቿ㟧䶎㬁㖶ǥ埆⺶容㰊欎䍋䏛烏༉㋜㦊ὼ㜞紵圧甌弅㇏⌲夝价䵎爼⛞篇瞥旛揢㨱乩᥊㢠᩵疫祇㙏焸㣓犞㵦秊他䇩྽ᣲ㬤纚瓴牗篬䴿䒨ঀ&厱塨㴡ⲏ嚸払ኞ⤌嗺ᭊ䠛ಡᣂ柦梑瓴渠ᒏ咹՝⎘䣸业ᬦ垸滑廱仦檠ࣣॷ晍䞻繟䎞ᴬ丛ஊ䜤溹䴳㝕፽㷳ᅡ瀢挢㕝庀椝ጃᯆ㞄潘䖑༂ؠ➨᧐␠籦帩ẕȬ䂔Ðħ䍋ࣀྯ孰ᮨằ嘡漡䀮䪢㴑碍⁅㇒䱬6㷃๰㱻ᣗ烯セ⧚ọ剌嘋ᯃ⚔溱ᣳ冶杰羳彠㥣牧╪喊䛱᧰Ꮱ㚪滹䗓㴠ᾰந㜰ṁ㱡㧞户扛䶩䡾㙫ᯧ攄᪴⠀˖↍䋹䠡இ⠺偫⏩¦湅宫ザ檠Ó乗࣭㚻◙厂圈ⷊ孹㜵Ⲋ᩻㱶獽⯘悁㪮⓻ᗑ⋻㜝䨃⏞䂚津屋㳖懰㡻᐀▂糾甭ஔሯᦩ䁌â⏥宴Ԗ楍妫ῧ玌禩佑⌵戱涡᭫杖∽娼㷦῟ᦻ䩖箌瞽Ŗލ@硨匡㞚沍巓֖牍䱨ᚇŎ约㷝决⨣淭ࢵ䄐澃峱ଖ縍泻ⱗ㾬绺呛ސ㱀ᶼ尘儁溣廴Ըᾰॻ⢗ᚌ懺㏒枛⬂ᷓ尝㙱渭廛㺮旬巻ງ澎⛻㷚ब伄嘏尘☪㦚ܬ㗮梩映ቆ殏柏䯜枈㤕碕㭼矬浲Ώ㪆⭽杛奖㴏嵦⏙㮀⻺ᷮ對ᵑ涫幇㕖稍哛ᓖᔬ焸⯈㞁⻱ၴ࣪瞔洣廑܎捽曚ၱ↬㌥淜檚໥ୠ篽⚮汃嵛㪎納䃻燗慌ᛅ瀪灎⠩偦⣟䈞≞ᤴ㽌熄᭑䭧掍燹!ℷ㑞硻㭥皁⁔䃭Ѯ矰ǀᐇṣ⯹縬⾌廯灊箌䞋滗廱䁮羈㖛慰喣漬ៜ䈼簼倷䌵睉↷徠෾汄㕛劗⪍㻸壑厗盤㸀簞ᇕɸŷ㣜据匛Сᬉ㗿发ނ✈㸖㬴⶗澣幗㌾獤᧛Ꮸᜏ۸嫔侒P硴簉皝Ƞ岌㶾拀哑㴗溇↾埛䞇廡搹筥⟩泫妗び䔝䍛嗖ᰍ㒻䮖牒㶧箉眤₧壓㇊痄➠ᔖ࠾䠦珞㾏圅⸓㬩瞏淭䎠籠ም您沰䊮忻䭞羗Ủ⡫⍄眫氠ڵ䐫࠴䠼倳ĲǪըࢰÙ亠爗嘣瞠㧟࠼ᣧ౶箮眇濉峇ノ䴣簧⠖ှ᱿佽ᄘ䇦ρ挸་徑㗄畣治彗嶎˿㪯ស⠷傘⤋睍࿅⋜৲ߝ痻䌗㦍䯿ἧ!扅ၕ箅瘠⇪ذ甔ო曀⩡၁䯽⢯Ȧѕ㷌㯯末氢䟏㕞羘㦧⠠犣弣៝爸ᛷ倮箺ၕ⃀Ǔ㡾溣䏛娗⏮勼䢐⧫⇳䙵簋砄ῲ⫰秎䓰⹧甯櫌㔍ᒓ㒘目䎳定པ‸䀗沁橍箹㌮⥭䯺ࠨ㐭澹㶢篵県᱘㪐綁曠঻䳗嘌屛㢜尺或偈Ñ䇋澏޷㍑柣䶠֯㌽䉢⒒䤚弌⏐ၞโ␘㬩ਁ棴☧®昌䉦埞᱅ሪ⧨䟱༫涌㴔ࡑ竝婧࿖᭯䑚撛ត䱵⏖琙࿝湴㹈羶緟ڈ犯㑭㒿粝儗㶎䏾宭ຬᵦŐ竱盬㦧Ắ嘽乞䲚夛⌶搛傥瞤ºߔܮ犰ස欗䆎ᄪಒᤅਆ䒞䝆䄼᱄㰱⬁翝疛弯ᅃ⯸弤㘰弔⨌傅眾ᶨ㳨紎柑彑ၮ礼⤠ᒜ⎞䥨Ꮽ㬘刜慀㯷㘾瓬棇碗噑癤©ȷ摚Ѯ䞸ǡ⎠Ԍ࡜᱑䍢㈠⃁㔡怮Ĺ⨗␖Ⴄ©ʊ㷬෉渠ఀ㵮ᢀ൝⪙+E䁍恆仃Ɗ㾂ոዳ崫᎗礏眸佖供唙よ❢凝᳨沈ৣ䣻冖惣ɠ䰡‥直涸杢眙ᑤȶෘ฽硈吡汭ᱟ牟㨽䐦灮恲恥?لঠ࿤ᠠ㋠搠怢ߕྜྷె慷‽䈝ưࠏ沤٠Ḩρ柠⑴㚗&⁙砿悳悽䁠ٔ٠ὰ■灀乓ٟ᚜ᤈ㧨琑I♥ľڢࢺቄቃ᧮搡紧亘㘯扗縶懸䎐ڢߜႃ匇᭱汢坚溗ޔ乌瀠䴖惌㈆㷡ߌᩳ率ৠ廢㵞Ⲥഄ᧼䢕箟硤Ĕ䑤㚐旓甇᭱嚡索源尬栿㎡柃侇ὺӼ確ࢰ့ᡏ嚠䧻⨨™?禢䤗倔⎠ٖΙ畦ᓳ䖖ᖾ⏼嬣ⴗ⺴௕枼დῡŐ࿂搠㞇ॉ橁㶡Ẑ崏恠刪ឲㄈ庸庘秩毑昧志劾ࣹ㰩堻ᛶ䧾ឺ瓃̰؂繉捣䛃兏承໿䪖䀱⨚㏎䟖俵ᵚ㦔糱ᓭ嗇䕎⪽䠦᪘樹槹号✶乭␊㰡ළ棳炠ⵡຽ瓛⦖甘旯和޵䄩ⴚ㧪ؠῳ䱇ᙧ冾捘䯟ഊ滲㎬䞸䟙䛪庲狅昄ஷ㝏籾簤কጌ◪䯃᯷惯䋺ϐ甠ᱫ恇僆欏拜㊜䬄ᘑ渋6佌Ņި҈ীϡ瓮濢Ⱖ␬儒噃ௌ⇨懩㡲籨ᓫ懇㕮押㴧榓⤧扑3⡚᜛ˀŪ㡹昐⤠ᗰ㚼瓞斚㔃嘁䮭᜾矻砹㰊絪Ꮛ僷ፎ䩼瓞⭝㌀易⊗❫⻬尡ߔ疅淋䶷⍎窿泟咒紉旬䁿⟎⾺ᾦ㤒礹絰ᲇ㦝䫥糜ឞ㼗ொ㬹⼲岙Ʋ熕籋幀砠兿勞焩䬘☞⸌僼ㅹ渿奠碠఻甓䣇畼䖢⪔欙☋Ⱁ坰傕ᵘ㫺糵睫绷痏㙾㓜㖜嬜明毃寈濭ẍ㹚篶燫稐李纽⻙寛㬎䇯䰟୯⽐泝㢰筊昻兀῏䴽绛䀠ܞ䦇ᯍ宮縛ᵦŪ礮爻䚽唰枃慡䦗܆㡜䮤㝺⻑嶭㾊皭笠⻇䉰⍿䳚䬪✐昆氋❨湶弳㵲箭焋䟇ݎ䆿㧘ڝ㬁㤇䰑㮾⸳Რ崨စ箭䋻忖勼䗞綖ଇ且⢞㟀♝峫㶪羶箬⦨ㆎࠏၛ叚༛ᗼ宥➪温徍㦲篍絫䛗䲏㚾囙掑ᬃ㘑䮣㞤準幹㥆竍治嶷灮㵁⧙厙㬚渝᮸栖滷ɛ㸢഍程叛⹏榍䀢䞚權淦㑿㟊盌滗㹢ȭ汄␠䘰¿䗘䞔ጟ娌yᰐ滰⅋㹦燉烛擷ᔎ㧼Ꮯ➔伏ฆ寣㝤瀓岻㳮盝樬㐇㌏板㷜垙㊟僽寛㯾⸾巔熆粶昃䵞ຏ揾䧠瞑ଟ瘗㯰Ꭳ湇庋咢ؽ沑䓗ⵆ忿⏝䪓⸾ⷣ⯍㝍⼇尽㪺窽斋仗税姿燝ė㔋㷺殽瞆漗屻㭚甝曻喳ڏ睽毛੐漕䷳㯠垺㠟廕㡐秽恫気੍⑜恞棣*ᠵど厂佲嵩妧ャ渠ጯ᥯崮㹦ė༁Ϫ宨ྫ溇彠绾盍罻炯与ຼ௘ᶞ✄帛吣瞸ị嶙㢖簅悧丗乏䑞绿儘戆☙ࠇ瞜滈㺹仱燣翛皬͡枀ⓘ咕劜揮涼垎倒峠ъ籵畿⥷ⵠᕽῺ喞崆嗹䱦僜ῇ忧㹶犭瘧惷劑差竞ሯ欁㗣㒞ཡἤ㰾㻞֠ʋ峷ǎ嵿⊘澓ሴ⏱㰘ဉἰ㵨糩矍磛嵧䪏᛽࿘ྤഗ恢が࿇源㱿㯡璹溤◡端ᕠ㍘ᒫ䴌䁎㐄ᐥ仨²Ō癹綨㸷昖濢㒢ᆗⴕ⧧㎧柫癐ǖ㢌窂௓侇橠恿孤五㮘朘玱⃫ẩ͡㶼珙璫徨㡏孝ᄽ洙娘׮柳朧亠崾㱙皓紓緀础绠㪙ᙗላ槹殪佄♧䰥㲱䭊曧击⠏㳽緘再稈㤌灾A⹸䀋峹ఫ登怯㓡癜૚ᖒ⬑嗹Ⱇ࿄ທ⍵㩖ݵ濧涀ᢿ恟囙ԙ予⌒⟈俣⺒㰨絖畕挀扯ʰ柣曞㗚䨘䰎㰌㟋潰㵏㫦熅潇爯ㄿ՟矙ᔛ✀ᨑ䑀杼㈘Ṩ䑀ᕳ戙䵯ᔿ䳿፜㔖䴑௦富机∾㸔䑌珳械⦇卸͝⭞ഗ䰶姡框侌ᆆ㸞㪹绹皇瞇戡㶾抧皔娎໴珵倝ṇὺ穛㗓溓䴇䗯筜坚ᴕ̄琘䁝枦䇮㶚祜翙朇昇箾玣჆悥Է㨞傆㯛ọᴴ絎灋翿⍈慾佡㇤㞛㼙巩߻⁀忻庴翱耓瓬摏ℎ慃䬠痖ؒ⨆搲潼ḹಚӥ焪ᬷ繯攎᣼妛➓Ȇ␖㮩ྙ濹㲇㴅璕樇槷檏߾禛ᔖ㬐⯲㟯㯫䅥㺝ێ纝扷揷⥾䎼斚ࠦ⬕吖㐋枽᾵㼶㵵石翤▇勡喿㖚ᷜ椬㏡垻掌ᇆ㿑ܹ窋糷揀ǯ池㚘䆖娞簔玸ះἸ廡㹼粙揷耇淯廟⺟㼙㨀ᰏ埀澗Ὼ㺦粙眻繧䊏⽠揜䖙䱂䌙刨冧⽞䁗Ñ㰎㺳壦ワ楡缙偁支␫噃䡿澏忨巠ӂ矼淑媏ി὞㓼圕朗᯿柣༵思礮ᶨ矴戻椗⥏ᮢ夞珛ؑ搜ិ࿒忪幵㵥瘃紷埐⨎壜䦝䔛䘋嘈➢⼱ẉ㲚υ産棳楏ᐿ擟纬匑㰲ᐍ៥埭幤㲒竩绝憷孏㷎䳞撘䈜稀㰏栞漳晛Ῑ㷖繋盛檯ھ௜⼡㔜䐕㰂埅㨻庹懊罌篛毨㼏ᝡߝ疟ഘ㘜簞埆杷帶㱺緝獾碓䫯㇮盟嚚∙瘅簁ပ栏忲籑㳫程猇漇㿿継笖㴏前柋松㽅䖠碹緞濗䈗㭟喀⤘紗慨ᘇ྾ࣔ㺧㸆碃綂֯筿⍗簽喞䀯徇縛࿕㬣㻫ĭ繗㏧槧䉏◾湝ԙ櫒ᐖ嗸俺澨渹㻉窥ޫ柋嚿՟ͽ功⸕ᐍ⟦宪⿓〄糄緳燻熷氯帎窞⒝᨝㰕ϥᰘ漸Ἀ糹縬箈ᑓ綿氿叝滝唜琋䁔埗Ύ幜籊笣瓋篇朏ແ寜㖛漕嘘᠈枹佭俢缺窫罓械ฏ⭾ঝ宺☕અ៶῔弧Ḫ緞穋綷気朇糞▝綘ș⠘ߥ⿐㿚懎䍵篡ԙ紧䄏㟮憿庝㮖笁⻔࿔£㼶ấ㴋罧爣䛃废紞梜梯椫ᘓޱ眲亯氶纠ԫ箧廀槞粝ᣘਜ䘞ं濅僾ṑ㻧䀑罻惯亿奟㩍会ጜ同ϣ㠔㟄瀲㺽绅纗羏猗囿⛿䒘Ԗ优深忘ဆ湮屈綛炝橿埿⌴忀ٛᾛ簖㯵簙濉亡緪破䨯朓瞿࢟㺟∘ؚ崨៮埖ࣁ㹯㹬碫禛洿拯䇯⦞爜㼘〉氋矼彫佩糚磼瘋惏悏翾㿞ĝᘔ坼埨㠘缳橩⃒䎼画羰ಏ㷡ɠῺ渭性㠶翼⹧罶ތ眠ᒟ䄿湾杼М㘘∝ᰆ䟊䍲绝崫笎牏纚欟⋿婐Šʧ㐡栻࿙㽰漗簿终猽慻䇟䥞㣝༚㜙㰅㷣濷㼨Ṭ罨禗痫疿禗烏Ꮬ䉡縘朒縈律睯孪ἶ彭᭳缵嬵箞❎彭羚═ã缱➕✸⡘k火ཀ✭⎉❤Ąù᝵彫弭従❨ཻ弬佯㼻徛缯㾎潣ὔ༿㼾⼪睠罜༮‷㞌ᮎ㼢五á笮徊Èâ䝗眤¶í㨾伲D摙၎ὒ澙㽭䡾Ăݾ彉〫缰ྋ罋㾕㝛罗㾝ὒ¢侌侃ὲÓᾗ罪·彁㽗彷伶䜻圿弿罐䢇⁰羒㼻⎝Ā᝻垇ₓ¿徖ࡅ倬栿弹圮ࡏ杻圧余⁼佋᜿彖佻垔ě漿徔¨B偛Ð䠤偟⁙‿À䃘0䄟Øℿ往䃙‫朰ύ坯₝倿徎à䂾㍔䃰缴厔䃭ࡈ䂼䃋⌦䡷°坿罼ཋ㭅䠴杆佷ཬ杸罰ὖ罎侖ဵ⽈㾕⼴罁侒枘㽽⾃潄㽳潃⽤㽮枈徔㽫⼢羜㽂羄彇潲缬彷⼯潋侂㾏澇⽚罂徊㽢径〶罺䃜倶㼭¡漽ô潥羀×㝊䍱Ğî⢖彡㽖ā㼮ªᘣ䄑Á掎x㮄၃罩យ画䄚㭛䄍⮑὚澉ÂùąÇ㼹Ç缼伷罿䄕Ă佭Öé潿傝ð缸㽻垞⡙ጿ彊恐Yࢎ圿彊㝰羘䃆✯Ĕ✲䃟徟୚Æ彎㽹⭇䂮杶ÿ圭羓䃳ᥢ⃳ࡁ掔Ö䝮䡁È㞊⃘➖䝷䄌ęµὣ录㞜ě羇㼴ཟ䂵ÄཥÏ㼪Ā⃋ὼ潩潟罺Ěª㬮㜤ºℂ₿㝪ྈî´悖祦₽‱᜾࠮࢛䃋ཉᜭ⃈箈⼵㽜坘⾇ྕ㽙彡ἯཱྀἽ㽱὿ྜྷ㼩ἣ弻罭弹ᾜ⽳㾛㽂⼺案=❈⢘ဦࡤÅ㽤眧徕ύ㽄体㼽ὧ㽶⾎₾潃ᾅ睵ç罀ℇ弱⃍Ě彳ࡠ罷౑䁰罷⎋ば羛⎛ð罝彻圶朴䄎䡻均⽻块⽻坔⢃ËąཇἼ⃅㩘၊⾎硏林⠼⁂‬愊䞛⌻″❴伦㽧⾎䡊灒灔惾㆘䁗⌽杂惯፽恏ゅ䝘D偰悇䝿掅႔䠹F笷Ὀ羆侀㾙⽵䄜朿὾來䂢ᝠ彘㾔罃潾䂺弮怼缳⽜罸彬㼻⼼㾃᭑䃉䃂㾒罗⽯潊羃伪㽅䂫伦缺㽒往潭惻杦㾔ᝧ杚彀朦彄ᝇ炘ᾊ䃕潟い梗㬣偌罀恺䡫挮悓惓⼬塉㡩ℏ孀坽⃙⃞⽲⃡❰ᎎࡈm⃭㩇梗桩弴Ô垚┲Ⴉ弡㽌»℗䃛₹î⃶⃢¡ℂĆთ÷缾⃘惨ἰ⃿块徖㼴惉潐䡊羜䃔笴࢛౻圳•笿徕䝬嬿彛恸⃐䡴䃁羔惼὘B䃑➋ÔѰ罶䃏ë\"ᠤ၏Ò杩ჟύ坎侇Ě㼿弳⁏ᾋ»Ⴥ჊愍బ㽪愘ᝓ·ᄊ惆㞅㆒䃠㽕悸羋板悤缦䃨㾐罝惴缣悰彮䃮构㾃愞䄜罛潢罻⽼㽛愔弧惩䃪缹䂳Ù䃀ᾚ羗⽅䃔⃶羄ᐱᄗ⾎罾羕䄁₩猡Ⴅ羕྆彝䂥㩊ტ捡灿佼ჺ䍰᎚僩彍嬪₏瞈፱徚╗桅㾊潼圪⁃⃹弬杭㽀桔⾅律⃫罻₤睼ă㽇ℐ伷⃰愚⽹儖⃜ă弭Ὓ㾍ὥἫ徖Ⴇ罖澏䃶⼸患儏㾒僡潳䃗弰Ⴥཧ宜悻掋Ě枒愉侒悩罰罳Ⴌ₸ုãႿ従Ⴔ䄅杲惟僿傠ᝓÀ㄁ᄍყᾙᄎ悿弮ࡈy恥఺惯Ⴕ惪䂡ἵ潘羕潤缽感ὰ僶䄞侖䂬罨傳惶朴㽞䂫惇ᄘ儁䃤僻悲羛惏潇愉䄒罬僳侙䃣杯惜債䂼枚㽊张Ⴌ恒儘惻ᾄ惊僀º僦Þㅞ儌坆傥⃒℀㭮傽缦䝵࠴恪‽Z၍息ၚ₼孙ナ⁥オ₅ラ眶⃣㽶჏䃈愐惠⃣儗㾞⃕þ漫ὗ彥༳睑⼨⃻坃₅ၴ⃷Ÿ儗僼ᾄ䃐䢇䍪僻圼䡮ॅ傓㢗ݿăჯ儐⃐䡯¿彫筃偷僧㹫rₕ➉⁻₋䝿僗Ⴞ㌠ㄛႰゴ焔炤⍬䃲愌烌ℐ罱㹼₽䃁ㄔ宕ゥヅテ➙㹚ᾆ傡捋᭲热ド༲掜孝罎傢㎃缭ᶆ炠྅㼺潚ვ彵儛ℕ僙ć缨愒¢®ᄃン僾ㄓ像羋僈杏¤Đ݄烨᝷Ⴥ焗ჰ烘桴⢊㍨䠬ℎၷޛᮜ烞╢焊儜⃰ ⡽ཏ䝓䃜Ⴊᘮ焟ᡯ睾M⃴Í罛焆₾炼Õ傥睡焟䄁烅ãンノ澓ォ炾Ⴄ惰⃠䭃ěゴ恀烐䠷ー午Hऍఴࢁ杪⃐ग梖祂捌䃐ㄏ債䃏Ĉ䃷⍢䄑᜿彃⡦⢇⁭恬⡤䃃⁥ᄍ౜愙ჸ怿弪杤坱箈䂡睛恅傖祁眺ࣆऄာt⡛䝰羑⃒䄔ჷ坹⬱⁇烪焕缩ル炢潛热㨹ፎ怶烍獖烍ጹࣱ㝮焊潗䃾烠侞焗炳ゥğ烟₠⃯䄓ό罀उ炻チჴ❬⃉筨b✿彇ᄂ惴炴烗Ⴉ⃜₦ù⭅ࣕ罳䄊烝᭭䡗ࢹ㄂⁞卓悎桙ࣗ஍ℙ畓怾ࠠ䢸坶坩Þ༯䄝テჁ焑烝ः僗缫ッ࣯罚㝳ࢰ焓घ羍炴-烧è⃫lܻࢶ⢐᝺࣋छጲ䣒䤝䜬愄»ࢴP焟缣炡ख㝭᭐䣈(䤗ࢲℑࢶ傫䄟ः⡳཭࢔Ď0䡵チᜤ±䢽シ焖კ僦澍ऍ㝤䣱焝झャࢯ罉炬䤌匣Û⍛傡眨ऍృ悫Ⴏ僐䠿僰烏儁Ⴧ僜焘ブ乣烡㄃炾ᜩ䣓䎑ヨ垎彶䢁䣚ᝰ㜤Ą᝟玛炪Ⴥℝ჏䣉㎇焉儚პ烦Ⴡཝ像烡⃅䤄䣎ჴ䣕䤋ἣ睪僐⃰罍䢫笽䣵匧ᄀ䡬⣖࢔ँႣ‣⡊䢪ࢦ䝑杛ऄ烌⣒⢤ᡂ⢯†䃵ნं䂮ࢶख宖ऍಛ笶ऌ䄆⣼䄐㞂悳₎卷ގD⡲悾⣐^⢡⣫䢯ᄋ䣤ュ澗Ἥ愖ペ䄍惍潽惡佔缨儃愈傫澄ᄋ潡䃒ㄋ患佪㄁䄑䃴僝佉䂼彥朦ヿ潆ク惼僆ㄜ償ხㄕ✳悾ムࢪ傯得朲塯松嬿束惧⾓Ćグᜡ䄐ᝂ缢㽌彨ᝐ罰Ⴡt᝻ಛ⢬᝸㝐㼼᜸Ⴝ漢ᝍႋ㩺杄梩䄕㼴ἲὊ᜺ᝳⱚᝠᝃ侂ὲᾃ朲猶䣌䞉℅₠⣦僊炾䢺烟䣙‪棊⃯䤌匿䣶༪ᚔĘၹፉ䤀⤕ࣹ睐⢯焃Ὠ⣖ᄇ缸⣨惁⃩焋ㄛ孛タ弭㹰羉ჵ炬烳ěႪ⣒惢⣼悹境ğ®⤊⣦ࣵ厎羝烑总䢮គ热ᮖ棆梴㌳䄎䤇䣥⃖棦森椞後ࢶ椐⾋ࠥ䝲㢈䣋缦ჯ䄘䣯烥䢲Óヸ惘⢭䄔䤃睩棐䡊偃䣚༶桪䣐䠼傁⢅䝌䃦វ䂺や䭰羇䍤圴ᣦ䤝䢾獻坸䃺ၰ缼ᢤᣜᢨ䃙⁾䣔烥梥椔愞纁⣂僻坊㝿コ⁖⢜䃼枚ᣦᢽკ恮উ䝆ᤖᢦ彤䂺⣻坼࣭‭Ⴭ棻ࣺࢲ⣥炴⤛࣭ࡽᄋ«䤁Ⴇ傴䃐rᣧჵ在ヅᣁ䤚⢺瞑⢢炲棛睭ᬷ椌Ⴊཋ棩ㄇ森ᤆὌ偰⽹㼧䄚┭悞儌㹕ࣷ热ࣙ䢿炽ट椇ᣛ彮ჱ棇彇⤕䤀᣸✧ₘ❺ᣋ݋ე.ࡃ⁙⁛᎜䃶⤐ᣭ࠷䍎᢬W၆捻坚ࣁ箔⡰壖ᤈ夀傥侏儈X䃰ទ᤟傪⤋ᬦཞ㽡䞙Ⴭ佻´ᣗၣは္ᄈゴ厗ガ⣬烿⤐テ䢣梽᢬潿嬻ᣑナ棃࣭ᢩ䡎墻焜孰朡⢓繁ᣧ椒澋ࢁ壂捺け壀⣉¯棘䤐⢤䢣ख潝傱椒Ïᣫὀᣡᄎ禁ݚ䒐烂掕Ⴥ潤硘ℌ'㺜䡈ᢼ㮋灌愔⢽ᢉ羜惃夎ࣼ徉棋䌷᭲⢵炧࣯壌⣆墣䤗僷僝䢤⍥ᣌ䃉罼墰㢳⁘䄙ᣅო椂惭棼惞ᣑ⣶壄c棎ᬷ࣭ᭉ墩䝐壓烨«烾䣳᤬㣱壡䣿 ူ倹㾐眥क嬲㣻ᣙ❽ヸ䣆⽏梡梿棕壟梳僑椏ᢩ椗ᥚ✬壙棏వ䅷僁彔筆棕ᣰျ\\壖⌲㤜䃘ュ焜䄝侜䂱ᣕ烎अㄒᢽ桖杰䂲㤔壿ヌ䄟₍㣧儂ܹ㣅㤁㣆ᣓ䢶⣠㤋杮চ⁾枛傰䂸K㣌士ࣛ恫㤋㣐䡏ࡰ罉惝壽䍨䜻Çúࣲ炩ᣆ夜ࣖ⍘筻ᢂ᣾ࣲ䂼№夅缥㨵㤌㣡䝯ࢿ㭶䡸磿ࣶ瞛ፑ䣔ęᝎ椙声⣯棅夏梵夙䣮澛彶㣭壋ミ㽷杬礄⤒悢᣻圲aႜ䂸ᣔXᤇú႞₎杣㣓གྷ⁘㭷ޏ獋夜㮊恜恈㣪ࣾ礔壴⃬ࢻ㣰罥㣭ᣄ㣤OჷἿႨზ佹⣔ム僄罥⣭⽖䃣惬罎䄌罂ベ伴ᄟ⣋惤彽⤛⾝⤊シ悲㼣伳⤊罗悫⤂彶タ愅磉あ傫潉缷僧⣍夀杪磮㽔㢾ᝬ碫椙⃾壜㣭䡴磰㬬⦁瞒㣋ᢸ㮐Ӊ彣⃾ᾃ℈罓₴⾍㾋恋ℎ焎梧ᢦ潍徊᝙ὅ傽僐惾棼礘伹垀惜ӝ張僃ア磗ᣂ碯᢭壀ჾႭ䢨杉棰烦ࡈ恤佨⃀⡠ဦ礓㠡႖ӄ壳ᤜ惏栧₋き ႜ䃢漴悜䄗ᄡ塤䃨ヰᢩ㤍ళ䢬⤅棩ᣫ惪惆士⢶壇ࣂ烛䣊㬸ҠҼᄊ棏इ梸ұ✷⣡䞔礙畏ホམҹ從έ⃑僯ཫ⃩儔Ԍ碭࣌ӧ⃝࣡椆⽿棟烷ᣖ㣯碤⣷枓ҽ夐礌⃙潩⣤Ҵ・⤚䃂杕磬ヅ⤐傤㾕⢽磣潓惴㼣磘儘弽⤂罓碴傺㄃⣒㼺罏悥䂶ㄋ⣖ヨ჏⣱圴性⤚Ӗ㼰䒲堪棔ᝈ棛杌᝜偘梭㭇౽潴梣潊ై磊Ἶᜦ䒣ӣᢷ瞋棉✦䓭㨾ᣫӂ䞞ㄎύӕ㽤ӧҫ⃴ҷԛᢹ䣗炽僢磋彶㤈⢶㢴䢠࣠䔒磓坋僬䣐䔝椚睨䒥礈䓇礐㽵碬ㄞ伶䄅⤄䓨彈儎䄔䔂レ䓕ԍ⤃磼䓉朣⢢䔔儚㄂䔗愛礒䓧磪䒾愊䒩䢆㽚䓞ソၦ䓐Ⴈ椙⾖䔄ぼᝄჴ䔒杙恤ܷ䔝磹桔ᄇࣉ⃭ᬾᣱࢯࣃӤ磤&彭㩡羁徎傪㤙疊⓸Ӂ儘ұ僄⼥彊罽㼵徉䣝ツ睜⽏ӆ㤁棝䓸⢣䓒磤愒伾⁊磤㣚佨罄ンℋ䒨┄゙⣆䂤䒭碼ネ礜フ⢼⓸像䔌䒿䓱䃊ㄜ䒫碪罋磂䓻礌僲䓋⤓┅䄐⓪征佯⣂梣倢᢫潗漯礍đⓗ⣦悯⣸ᜮ怢ᤍ䃃烿磊䌦━䔖Þ夋ࠦ┘ąℎ极灔ᤒჶ棉✤È擇桬¤㭵㼤ҥ磅䒴ҮⓉ僗Ӣҡ⃾Ⓟ䤏Ӿ℈惡⓯᣸Ⓙᢽ夌⣭ӍႥӮ⢦墹潋䤍ᢢ⒬Ⴓ梤擘း撲⓫棱䔃᣷䣶攈撣掜嬾硤उ䓰፡撷䂻ӆⓛҳ⃱僖⒩傿ཷҸ䢥墾⓯Ң攞┟䄕夏炠䒱⒫僄愘ⓩ潮䢏僰缧㣻፰罊怺擋ే炗㣙ၼ㭉ⓒ䃫䓊䄙⓪彸䓦䃬墵⓸㽭碵⢴䓷䓽碸傲ネ⣽┌㼳磜㽟䔓碹䃺ㄋ磷悿潺罋⓫⤇惐⒰Ἳ䓨ⓖ℈ⓠძソ擪佘ὄ⓸缴┈ხ䒼⒬ᜤᄌ⓼缣碼增䒰ÿ孱撿伾壎擰擲卄桪⃍孀攁撣孀攑撧ཀྵ擥䒹擅彙擕䔎─侅擎⃵擞⃟Ҳ磒擀䒷侗ⓩ潀擺ࢿ恞碷䓰羘औ⃷㣍梷悐悞㤂uᔇó㣉᢫ࢼ㭭恓䒦撣烛攄グ㼸䓅Ⓑ撧䓌デ䒮䃵⣗䓝礍⓲ㄟ撧澝ⓜ䓢㼠⒳Ⓝⓓ⣈ᓆ罿⣸ᓋⒻ⢤ᔂ㢵ᄇ┒罜悘ၖ䃐哷⒣眦ⓕₗ⣀宗┋㩐哟⓻䢠撥㩋㤘咮擠Ԋᔀԋࡔ咵ჩ䓗礁炑夁ċ࢑罢哙䒩撥䔔擮ᔇԎᓺ㣥擞ᓵ夅墵䣦哕撲據Ӵᓊ³ࢰᢻ儋¢哱㣦䄟壓ᄑ磙ᣴ⣓潱㣗僷㢱磺ᢡ磈罓Ⴡ磩㽓攀⽴⡹ᣥӌ潴⢙唅䃽墬ᣁ䤝ჅӉᣍᔐᄉᢡ瞝Ⴞ䄂愐悅䝍棟‫咮嬴䃙⁉壎⤝ě咿ၸZ擥Ἥᔐ焑ⓙ⁸ࢫ筏唍哠唝დ恴偻地㭧外፷傭ᣭ࡛䌬壢ࢷ⁌惴弿徃‴䜥ᣱ㤅佄搬壔㒵ᔘ㒤弣჌䢫笧⼵℀㓺ࣰ㤀梓䓹磃ᔛ⁸䁿>䡓䍲哲8唉⣰佚㔗彡礗ޚ୷磱罶㓘㮖㓚㒦杞哼ࡄὮ㒩羆杢缵⽛䓌᝻⣟Ἣᓩ侍磏攍笿磢⓿孞㔀擼㢺梪ᙞ㓊⓴彆ᓳ᥇漴攙䓔擊䂬攖ⓔҾᓚ㢦响䔝儝䓄䣖咭擲磿㽮彩潉礂⤏备潷㒵棜⢷䂹ბ堺壵烺Ãᓙ⒳ᒠ哇擀儉㒤棤䔗攇䓐彻ᒿ擯䒧ᓇ漪ン礀ᓣ⓰ᓢ䒯ᔀⓛ磥䃘ᓚ㼻枖᝴㣅㓠擢罇䣌唕㓽㓄ᾉञ⢨ұ彚┚▟¡⣶ᔁ儛ԉ攓⃬擳㓚咼磜攞ᒨ⣡ᔂ攁ᔋ㔛㓮哦Ԏ买哹ᒪₘᤕ果䂸㤋äࣿç㺙ᒿ㔔惝ᔒ悭哓咹ᤂގ罘壍㢭瓣擌㓌कᓰ罁⢱⤜䃞ࣺ悠㾙礛擀璥⒰甘䒹㓵⒱例ᓯ撢パ哸瓭⣘弤璻惄甏⢴瓧惔璬催甈ᓰⓟᒪ䓪弱甐咲㜽悍瓧⒩璢羈潂僜瓙孡࣭᭚瓧睊ᒣད䔏࣪瓊⃙恟⁌❙ጽ㒰Ԍ೼೦ⓖᓪ哃㔊咵䓺哎┓㓕វ撡ᓊһ㓞瓁⓭撧㔍擀杠ၯ⁽§ᾆӮ笹咭哾ӹᒻ⣣䢽㣱哟缼㮂朳N坸䁔墣ᒣ梠瓦㓟ᄀ瓓ᓐ瓈⃐僨璧瓜ᒸ瓧甛ᓟ攗瓠ᔄ僷ᓃⓐᓳⓨᒲ䒿ᓋ侌璢儐ὔ䢹೗佲ᓺ僆â೩䜬哣ӀӲ璢೗㹂೓ӗ㹱⠥侜ഋࠧ㸿ಪ‸徝㒪哣㒭㾒ೌ攙攗梮瓅撶哦㤚೽䓦ೲ撮咦ӿᣝÀ䜬ࢿ惁അ瓱哻1朻擨磆擤ೡ䓀䴓⾂瓔എ攈㞌೿ು捞笺⓶烈Ԑ筂Ɒ䲲ഐ䲧Ө䳖瓊ച咺೎瓆哽ࣄ䴂礞瓱ᓃ䒡潻೮ಡፌ4K哹性❬愂惦⢒❋哮⡗唘ႜ䡹唙჉員哌䲤䂩礝㤝ᓍᣣᓓ瓵悫璹⣋瓅ರ储瓕⒯播ഏ操೿擗璤傯瓀ᓏ璣೴瓠⓳⤟甏ᒸᔓೀ಻ⓐ㽨哖೗❛ം䳶䣥筂Ⱚ䴜潭䢚䳰㭉罶᣸擇椑獘ⴍ恷椝₢嬣㒶┙弶璳㓵䔖甗ӯ㽺എ瓤䳿Ӂ䳆ಡ瓔䴁漡漳䔌卮玝úⳅძ䢝æⳅ㤁ೌ䂵唚擣䳹ഃ䳹┙೅礓䴔ゥ⣷攝惕೜セᓛ䳍⒧䳃碠ᓿ䓷䴇⾗䴗ᓟ瓓┏䳠ഏᔟᒥ┈梶䔎ヒ撳䓆䒰㾌ᓔ⓸Ⴌ┞佌ⓑ缭⣴ᄘೀܲ䳊㮄⳷⣵㒤碼嬻Ⲭ㜡擾ࡤ坊瓺Ⓠ䳳ᥧᡷⴂ೦瓉擶┌⳹擝㼬ԕ䓧ᣢⴞ䴟ӡ䳺ӛ㒱䳱┃䔞バℚⲾ㍤沤⎆Ⲿ㍴泏籒ࣲ䝹ᒬ棱磼䳖⳱㢳璤ㄎⳉ⤕悺䃥ಡⴅ⓻瓗攋䳈瓘ჳ惛ᓩⳁ䂼䔇ᔄ瓗䲿璯䲻碳ರⓌ瓟䴘ᔕⳛ杭⳺彴䳊ⴘ沬ᒤὝⳈႣ⳻䴘Ⴓⴔ⒯䓜⒫Ⳗ㝲棄ಷⴊ㜣ᢰ攌哲卵泃坐䡝罂₤ⲩ壶䡝泤ࢦ甆Ⓠ生ⴄҼ⳪ഀ泾ᓾ䴘䲿䄂ⴆ㤄䴖唋ಮ㤎乱品孜㓒㡁⾑潊⣸䠳᭰缠⠢惟㔞ࣰⴅ泿它泑擝ཕ㔃Ӄ沠⡂₠筛䜯ၬ䁧‽実೶䠼偏₄᳝᳴⃎烡僖䳬ⳄӍ㽋泀沼擈⒯ԛ泪Ԇ哫㔕擡ℒⴃࣁ甓䡠⽛ࣇ瀹䲴恏㺃å䳧ܴ⢵䳼惍䳐䡉壠䲪⁹ᓢ洋䤛ഁゾ䡬ᴅゴᲫ༷ಱ䓪䲺ᓤIᴌᴓ堠箑㣂哈㝻pᝳ洖ᓊ咠泎ᓲᲥ擸䲫㔊ԍ䔋㓨泤䤚ᴍ墩䴊侐焘⠯悖䄉ᓐ唝䲼䲿弹⡙Ⴐ᳂䲽Ҵ咢乍ᴕ沸ᴒⓟᲲ䝹ޔ᳤ޒ咢ᴓ泌Ⳬ泠泮Ⓕ洊ഉὪᲶ漾瓃僻㓚Ჸ洀ࣳࣃ⁏泤ᡷᲱ唜泰缧㡔⢜䃎磙ၓ|⤍ԟ⒢璥㪐峙Ჭ洗ഋࢅݯ睌漭Ჭᶀ⼿ⳓ泟ⴈ崂᳸崌擃ᴜⳮ瓄岷ᢽ䒲Ⳉ洔崁洋ᳩ潌玘⡃撽栭哱᳦攏ᴊ岢亖峛Ⳓⓖ岶岱ᝊ᣶峍ፖӞ㼮峽᳒ഝᲺ哣Ჸ䲡峘䳫㓢擁崗ᣫᲬ峎咮㎔洑\"⣁䍧峟₇峪崄唅峞ㅝ崉獨ⲷ䣤?峁捞僁䓰崀㳯弣峲ನ䴃岪ೳ岹儓岳᳞ⓧ没┇洈沩崒擠杓坄⢹焚୻儀筝䳕璠㣹峟Ⴭӻ攂泈䓫瓧撫䴕礊洛瓱⳧瓭Ⓜᓷ瓉ⳇᓄ傣ⓖ泔傥ⳀⓅⳊ㽒䓾沼甄ᐭⲺ䒸ⓔ㳄⣥㔆攗㝮僁䓚岠峩㝩㴐㲮傤घ⒣洂哶䡗梂⓶䳿Ⲯᔈ㳈䳓㒾䳤峫岴峿烲Ⲵ䳷泱䳘└ᓳ䓲惻壜㴜岷᳠烂㴟咥峃䲪䂲泿პ⳪㲪洓ᔐ瓛瓾䔕ഈ甑⳦㲸徘瓇䳝ೖ㳙ⴖ泮㳯䴎㳲㠿䳦缣杕⳪彡㴄ᓍⳔ㲰ბ㳋⳴咪₂ⓟ崔಼哌紞ロ㪓㸽岭⍂納⬤偣ፚ孨砳tࢉ㍻孛獫㴖ᚅ捿ᥰB紕捶倵☧捀ଯ⁇ᰲ獐᳽ᤑ惲糼糶䡂粠箒ݜ೫ᢰ䤚┷笯፨午怴#炉႒糐j糖⢊紟獷卉悹惯孿掉糵⼶㎚糥卜匩䁿಑᳴㌹㍦掏፭泅᳑糀⽗✽㬩粧焚┱⁛糹᭭粸y悮㆙悷糏႙紖倣⭶㍕཯崑㳪厇粫❥㭊䳰ʨ6㭭㪄ဵᄅ㳈㝸ˊ澌㹙粣灸ず糄䡳紙ጾ偘ˁ糤dˁ捰ʭᵢʺ䞝糖㍠䭚݁怮✺僥杪匲ˊ䳰m㩭ࡂˍᎆ˶ᒴ傁⢊䡄倯⃦⡳ⁿ஋獻字᤻垎㎚撹嬢ޒs䉕㌾͆फ़ͼᴫ洶慨Տ䰺屎堾୷嬽䄷桼宖⍉条ᶔᬲ䎛೭❓糖ˊ䳭ࡆ̆˰峃ਨ岮̘⢌̞ݞ˝⬸倰⡙怮࢘䂙ណ桺粶㍁ʧἱː羉字玆紒mࡖ糟崿Ο敥˷䮋搵̚怩U˛㸭́䝳᭍˃嬽̞๥泂ྉᎇ❣˃˥᳃੭㨠2㆜紕Ţ斢焐㖢䎻༢榛⦳Ꭲ䘠஢客瀀㍓ホអ瘯ྡྷ冀䘳㾢斤Ţ灢瓣⽽㠨ᤵᢸᾛ༨Ẁᄰ眉ᶁന៬Ṣ䞢໡ܫ㈫ⅉ໣ࢧ⯭◫ᩢ匟٢櫰ᘢ煢渢䅢曚 Á↝ኮ慩ↇŭ䅬%↝䅢⧕↍ⅲ桝ↈ᧚ƛ᧐䅧塸䙄⁊৛Ⅱ␮慶㏂憚㺚䶡䅶ƞ憎Ů憖冮凈⺂1凄⦴池п䃔⡀▸_၈஭䦴ᩣ慰䦾ޢ␦ſ㹷㇞␭䚁㮶Űᆅ繣⺋␶ᆟ慠ᅣ纏摥ରᆐᅺᚈᆆᑉ䧅冴ᅬᆝ憁瀴⑂ᅠƝ䙺ᆉᯆᅶᆟ湩ᅰ熺N᷈⹷ᆌ䷅凗䡆ο᦯䆗䠤ᣀ炌ᆀ䣞䡫や嶵嶲ᆒ␰姏㐻吰䜠军冢ᙇ冣扚ㆱ㸽彆㇈ቋ倸き姎כ㹐ሠ兯᩹彈ㆣ瑇Ⱖ䃜䁆䗒岤․䆯值洺傓ف倳彉値䀽䦤䁗㧇斠秌‭၁䗄䗓Ⱗߜࡗ஢⋍冖㇀噊㇚ᄸі璠а⇍瑓写掻兾⦧兰䊗瑗冏冘䗟冒ࠩ[沎终㆙ᐲ憎恼ᶱ淅⧏ᆟ溏ᅺ禹槄ʄ纈৊秃䳄⧋㯀が㢛ৄ琧䡘仒 厮榹䁅栤ᆙ纁しㅿ䗅冨瀦㑌ⶬⲕࡅ⁓慯偍ㅧ俛憝䙣㆑㆗Դ熟湴煯j㢫Ŧ凚僖嗅冫ᐬვ䦳慷䘸兵‸䆟纂⑀ű璋宪@涥牶Ŧ熎ƒマⷛ 䁈⹣煿ᆛ䳖煳࿃慺৞煿N煬淝䙥熁й纓熟溓煯}≈⺜㑈Ꮠ巆䀩␢榷緊殪ন熟䑀ᐤ恙样熇䠢ᆘ䅤চ匳㶧砲ॠᑝ䆬䆃䆫⻐囌䇍㺫櫍瑔慧Ü㑙弭彇〶⠤䁜0ᑋ硖緐禿煿䑅⦤ট湤ঈ纀〸空熜竜ၾ⯄উ凔ঌগ✴写桕Ƌ宴[গՀ䥿঎Ɯ䥤微ɮᡟঝዔ湴珝㆞繬ঀ◒内″禺ॼᧂ㷈&䥻倲兡ぜᆬ䗊兺㇛㸸㘶兠ేⱎ写瀮֪缲渱入䥩冝㼹兤㹅兼䰨ㅽ兿䠱̓兲湜㆞硂㆜ⲗ瑇冊ㆁ㦯兿册†㆖㆐ㆌ嚾ㆄ⇕挺冐࠴ʬㆄⅈ⦋军兴⥤䀺ㅼ⥢⥰㆔殤Ẫ⦋४ᅻ⅙硌䦓ᡉ䦖ᆌຂ=⦞ⅰ⧁ᅼ㊆搾↝঺ᚍ䮵䆕⑟ƞ嗇䢟灉竛倧⦎敍⊴䆟ᚣ䇓⺤岷લ䆄↗籊䆜ⷚ䅾屆䆝੒紻ᣅ⧚慵♨楰熶慫⥵ㆃ纈ৎ楤⦷⥱䮯⦛砯ㅠ榘䆖楷Ↄʡ纸⋘ↂ▼楠ఢ楼倲榛ᐪ楧ᇒ博榗ԯ慵♱楰熠!媊஁㪊9㞁㐩䠹␹ⰹ⬣䟿僩保塮㺺㱮⸃䲠ሹ㐹㻉㲲㔹ⰹ㍽Ềೠೠᕵ处߈㐩䜹⼹㲤ञ⼡⾨፭墹⾫䨶㫤હ㬹⩱姁䂹⛚⢹↹⣝䲹㠠௸ુ剱媹䀎㮹㺹㥀ᢌとਠ᷑ㆹ₤᫑⊫ቱ䁹⟨ࡹ⑹ⶹ≉㝰Ꮉⅽቹべ⏨ᙹ㚽䭩她㩹㕹⢑剹ⷳ䌠ѹ⊱䦹⏶㎄᝹⋳役⢰উ夠ᅹ⃇ᓹ㡠൹⦿ᜡ㛹㳹㾹㐪ù㴉䣹㱹㓬剹㗹⋹㶹㫹⾸对⽂ỹ↙䫆す㻪᷑◹パ塣孹㑹ス≹㕀᥀᪨㩙㡹㟹㹹⫹㊹⅙⥙㣑塙⢭䬞㯹⩙㭙❹⫑弹ⱹ℉≹㣙㒹ⵙ⋴ኹ⋙ⅵ凹㣙㍽๰ᭀᏐῄ̠๤Ťᙙ㦹⊫৙◙㡠ᷙ㕙⪤ᵙ㠍䟙㓼࿙㹤޹㜡⒙㗙㿙㇙⣠੽ᗬธῙ㏙㣹㫤๰ນ㸠ƙ⋄㦙⹹゙⎹㍭嶙㺙㋝宙㲙⹣兮ㄙ㎙㤙㶩䚙㽍䌙⸠ᦙヹ㓙⢱㓬伙➙㋹㾙㢙⎙㼙㔙⻙⫆㘙㲙㍽ᯱⓙ⹙㓬䠥㋙゙ⅉ䫁䰥㠙ㅮ⠥〥㠥⯙㐥ₙⷰሥⅽᅀʙ⫆㴥㍽้℥㖙㗄ܥ㰥ⷰߑ⫁䂥☥⬞✥㬥㜥㏹㎄Ṁᤥ⿉♈ҥ⌥ㅮ㚥㍽Ո᮱㷹⨙ⷉ㫤ඥ⺥㲹㬐፭䞥ⴙ⬞➥┉健㈙␥㬉健㞙ⷰ᫙㠍䙠੥㵹⍱幥㮨રⴠથⳙ⩳䵥ゥ⤠љ䊠ሄીة⺠ી፠ᄑⓄᆠӄᘸુ嗛䦥⬞㫥㍽เᮣ噀Űឣ䖙㪥㫤ǥㅀ৥◥㩥⟄ᖹ⣠ࢰীࢰ Ѩ䠸峺栶䋚栻ဨ䠺⠨䠳ဨ䠠*⑨ཡ摨ɬ删ѨரѨʀѨ੨Ѩ่Ѩ௼Ƞข庢嶈ݰѨ ۄ␧⚄␢掍㐤厂 %剱䁷ℑ⬑⧑⧤Ⱡ։⺑⥰矮炾疑⣱⳹ن琉⨑⾕1ℭ൸⹹Ʉɛ㗧㞷攍ŜɄò䤠ѷ㐑ۈ焒㝜ĊɄߢⳂΎ㗡ėブⳮ㓹眔仔ɐਹw∹⽜炖⫉余⨧䳼ӄ֐焴Ң眱ⱡ⸧㗙⿙⤭ೖ⳱ީ⯜ɄިΠĭ഑ʶըܜ⻔ԑ͘㞩⧛໔ܥⰑըݳ仔ǰђ㋩ⷆ䗨הĎ⤠ȩ⺬ډ⡉敱βϙⱭĭ౱⾾囥⫄Ι⧙⧥⢁ཱ⺞⦙⭅⬼ङ⤠̙〒ƌșⰙⷐ҅⤥⺠ْठȥⲅБԥ⡩⻞ɛ㊥⭘ㆥ⥩ċ㉉ⱒ㋼ªѥⴅۋࣩ⥥⡜Ƶ⻔ݥ⹒ㆵⵙ⫥⶙⬼ࡅ⸊ཱུ⬱䋄伦⣂扠⸄垩ࠓ㛠瓟㕧㇟㓗䥳㓊ⲳ听侉⢊⹲ⵣ๠ഫ䢕⸲ⲃ㓖ද֫৑䯾಴何㊝䟧〢煪∺⭖Ƙ㈔ӴԔȁޞǔЂպⴆ⩿ઑÔ矚㉻ҭ⻜ڭ⻔רtŐۉ⾔ԭ⡭⢭⽘眢̖רƈϦ⫭⾭⼭⪥ϭ⡶䩦⤠爄瘭⨱⤉⺕⦠ⴐકⴐീ⪄㎕⬕䬹䬕⫎爕ⶫ䐕⻈猸䐭⧔ح⥍⬭Ɑ⣕ŭ⧔֭⣃Խ⢭⼽⤄き⽭Ⳮ⮭⦽⽍⬶㈽䱍⽐ĭⵍⱭ⣍⸏䩻丠眄爉ڦ䷕⽄九⻦ⱽ
... [46029 more characters cut, run the example to see the whole response]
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
{"type":"response-file-analysis","format":"json","id":"1","results":{"parse":{"files":[{"parsed":"[1,1,1,6,7,0,\"expr\",false,\"x <- 1\"],[1,1,1,1,1,3,\"SYMBOL\",true,\"x\"],[1,1,1,1,3,7,\"expr\",false,\"x\"],[1,3,1,4,2,7,\"LEFT_ASSIGN\",true,\"<-\"],[1,6,1,6,4,5,\"NUM_CONST\",true,\"1\"],[1,6,1,6,5,7,\"expr\",false,\"1\"],[2,1,2,5,16,0,\"expr\",false,\"x + 1\"],[2,1,2,1,10,12,\"SYMBOL\",true,\"x\"],[2,1,2,1,12,16,\"expr\",false,\"x\"],[2,3,2,3,11,16,\"'+'\",true,\"+\"],[2,5,2,5,13,14,\"NUM_CONST\",true,\"1\"],[2,5,2,5,14,16,\"expr\",false,\"1\"]","filePath":"/tmp/tmp-1048370-QWbfC1M8Cwqa-.R"}],".meta":{}},"normalize":{"ast":{"type":"RProject","files":[{"root":{"type":"RExpressionList","children":[{"type":"RBinaryOp","location":[1,3,1,4],"lhs":{"type":"RSymbol","location":[1,1,1,1],"content":"x","lexeme":"x","info":{"fullRange":[1,1,1,1],"adToks":[],"id":0,"parent":2,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-1048370-QWbfC1M8Cwqa-.R"}},"rhs":{"location":[1,6,1,6],"lexeme":"1","info":{"fullRange":[1,6,1,6],"adToks":[],"id":1,"parent":2,"role":"bin-r","index":1,"nest":0,"file":"/tmp/tmp-1048370-QWbfC1M8Cwqa-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,1,1,6],"adToks":[],"id":2,"parent":6,"nest":0,"file":"/tmp/tmp-1048370-QWbfC1M8Cwqa-.R","index":0,"role":"el-c"}},{"type":"RBinaryOp","location":[2,3,2,3],"lhs":{"type":"RSymbol","location":[2,1,2,1],"content":"x","lexeme":"x","info":{"fullRange":[2,1,2,1],"adToks":[],"id":3,"parent":5,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-1048370-QWbfC1M8Cwqa-.R"}},"rhs":{"location":[2,5,2,5],"lexeme":"1","info":{"fullRange":[2,5,2,5],"adToks":[],"id":4,"parent":5,"role":"bin-r","index":1,"nest":0,"file":"/tmp/tmp-1048370-QWbfC1M8Cwqa-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"operator":"+","lexeme":"+","info":{"fullRange":[2,1,2,5],"adToks":[],"id":5,"parent":6,"nest":0,"file":"/tmp/tmp-1048370-QWbfC1M8Cwqa-.R","index":1,"role":"el-c"}}],"info":{"adToks":[],"id":6,"nest":0,"file":"/tmp/tmp-1048370-QWbfC1M8Cwqa-.R","role":"root","index":0}},"filePath":"/tmp/tmp-1048370-QWbfC1M8Cwqa-.R"}],"info":{"id":7}},".meta":{}},"dataflow":{"unknownReferences":[],"in":[{"nodeId":2,"name":"<-","type":2},{"nodeId":5,"name":"+","type":2}],"out":[{"nodeId":0,"name":"x","type":4,"definedAt":2,"value":[1]}],"environment":{"level":0,"current":{"id":168,"parent":"<BuiltInEnvironment>","memory":[["x",[{"nodeId":0,"name":"x","type":4,"definedAt":2,"value":[1]}]],["#sink:output",[{"nodeId":5,"name":"#sink:output","type":4,"definedAt":5,"cds":[]}]]],"globalEnv":true}},"graph":{"rootVertices":[1,0,2,3,4,5],"vertexInformation":[[1,{"tag":"value","id":1}],[0,{"tag":"vdef","id":0,"source":[1]}],[2,{"tag":"fcall","id":2,"name":"<-","onlyBuiltin":true,"args":[{"nodeId":0,"type":32},{"nodeId":1,"type":32}],"origin":["builtin:assign"]}],[3,{"tag":"use","id":3}],[4,{"tag":"value","id":4}],[5,{"tag":"fcall","id":5,"name":"+","onlyBuiltin":true,"args":[{"nodeId":3,"type":32},{"nodeId":4,"type":32}],"origin":["builtin:d"]}]],"edgeInformation":[[2,[[1,{"types":65}],[0,{"types":72}],["built-in:<-",{"types":5}],[3,{"types":4096}]]],[1,[[0,{"types":4096}]]],[0,[[2,{"types":4098}],[1,{"types":2}]]],[5,[[3,{"types":65}],[4,{"types":65}],["built-in:+",{"types":5}]]],[3,[[0,{"types":1}],[4,{"types":4096}]]],[4,[[5,{"types":4096}]]]],"_unknownSideEffects":[],"_ambientAccess":[[5,{"reads":["#options","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}]]},"entryPoint":2,"cfgEntry":1,"exitPoints":[{"type":0,"nodeId":5}],"hooks":[],".meta":{}}}}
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
{"type":"response-slice","id":"2","results":{"slice":{"timesHitThreshold":0,"result":[3,0,2,1],"slicedFor":[3,3],"freeNames":[],".meta":{}},"reconstruct":{"code":"x <- 1\nx","files":[{"path":"/tmp/tmp-1048370-QWbfC1M8Cwqa-.R","code":"x <- 1\nx"}],"linesWithAutoSelected":0,".meta":{}}}}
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
{"type":"response-file-analysis","format":"json","id":"1","results":{"parse":{"files":[{"parsed":"[1,1,1,15,10,0,\"expr\",false,\"library(ggplot)\"],[1,1,1,7,1,3,\"SYMBOL_FUNCTION_CALL\",true,\"library\"],[1,1,1,7,3,10,\"expr\",false,\"library\"],[1,8,1,8,2,10,\"'('\",true,\"(\"],[1,9,1,14,4,6,\"SYMBOL\",true,\"ggplot\"],[1,9,1,14,6,10,\"expr\",false,\"ggplot\"],[1,15,1,15,5,10,\"')'\",true,\")\"],[2,1,2,14,23,0,\"expr\",false,\"library(dplyr)\"],[2,1,2,7,14,16,\"SYMBOL_FUNCTION_CALL\",true,\"library\"],[2,1,2,7,16,23,\"expr\",false,\"library\"],[2,8,2,8,15,23,\"'('\",true,\"(\"],[2,9,2,13,17,19,\"SYMBOL\",true,\"dplyr\"],[2,9,2,13,19,23,\"expr\",false,\"dplyr\"],[2,14,2,14,18,23,\"')'\",true,\")\"],[3,1,3,14,36,0,\"expr\",false,\"library(readr)\"],[3,1,3,7,27,29,\"SYMBOL_FUNCTION_CALL\",true,\"library\"],[3,1,3,7,29,36,\"expr\",false,\"library\"],[3,8,3,8,28,36,\"'('\",true,\"(\"],[3,9,3,13,30,32,\"SYMBOL\",true,\"readr\"],[3,9,3,13,32,36,\"expr\",false,\"readr\"],[3,14,3,14,31,36,\"')'\",true,\")\"],[5,1,5,25,42,-59,\"COMMENT\",true,\"# read data with read_csv\"],[6,1,6,28,59,0,\"expr\",false,\"data <- read_csv('data.csv')\"],[6,1,6,4,45,47,\"SYMBOL\",true,\"data\"],[6,1,6,4,47,59,\"expr\",false,\"data\"],[6,6,6,7,46,59,\"LEFT_ASSIGN\",true,\"<-\"],[6,9,6,28,57,59,\"expr\",false,\"read_csv('data.csv')\"],[6,9,6,16,48,50,\"SYMBOL_FUNCTION_CALL\",true,\"read_csv\"],[6,9,6,16,50,57,\"expr\",false,\"read_csv\"],[6,17,6,17,49,57,\"'('\",true,\"(\"],[6,18,6,27,51,53,\"STR_CONST\",true,\"'data.csv'\"],[6,18,6,27,53,57,\"expr\",false,\"'data.csv'\"],[6,28,6,28,52,57,\"')'\",true,\")\"],[7,1,7,30,76,0,\"expr\",false,\"data2 <- read_csv('data2.csv')\"],[7,1,7,5,62,64,\"SYMBOL\",true,\"data2\"],[7,1,7,5,64,76,\"expr\",false,\"data2\"],[7,7,7,8,63,76,\"LEFT_ASSIGN\",true,\"<-\"],[7,10,7,30,74,76,\"expr\",false,\"read_csv('data2.csv')\"],[7,10,7,17,65,67,\"SYMBOL_FUNCTION_CALL\",true,\"read_csv\"],[7,10,7,17,67,74,\"expr\",false,\"read_csv\"],[7,18,7,18,66,74,\"'('\",true,\"(\"],[7,19,7,29,68,70,\"STR_CONST\",true,\"'data2.csv'\"],[7,19,7,29,70,74,\"expr\",false,\"'data2.csv'\"],[7,30,7,30,69,74,\"')'\",true,\")\"],[9,1,9,17,98,0,\"expr\",false,\"m <- mean(data$x)\"],[9,1,9,1,81,83,\"SYMBOL\",true,\"m\"],[9,1,9,1,83,98,\"expr\",false,\"m\"],[9,3,9,4,82,98,\"LEFT_ASSIGN\",true,\"<-\"],[9,6,9,17,96,98,\"expr\",false,\"mean(data$x)\"],[9,6,9,9,84,86,\"SYMBOL_FUNCTION_CALL\",true,\"mean\"],[9,6,9,9,86,96,\"expr\",false,\"mean\"],[9,10,9,10,85,96,\"'('\",true,\"(\"],[9,11,9,16,91,96,\"expr\",false,\"data$x\"],[9,11,9,14,87,89,\"SYMBOL\",true,\"data\"],[9,11,9,14,89,91,\"expr\",false,\"data\"],[9,15,9,15,88,91,\"'$'\",true,\"$\"],[9,16,9,16,90,91,\"SYMBOL\",true,\"x\"],[9,17,9,17,92,96,\"')'\",true,\")\"],[10,1,10,8,110,0,\"expr\",false,\"print(m)\"],[10,1,10,5,101,103,\"SYMBOL_FUNCTION_CALL\",true,\"print\"],[10,1,10,5,103,110,\"expr\",false,\"print\"],[10,6,10,6,102,110,\"'('\",true,\"(\"],[10,7,10,7,104,106,\"SYMBOL\",true,\"m\"],[10,7,10,7,106,110,\"expr\",false,\"m\"],[10,8,10,8,105,110,\"')'\",true,\")\"],[12,1,14,20,158,0,\"expr\",false,\"data %>%\\n\\tggplot(aes(x = x, y = y)) +\\n\\tgeom_point()\"],[12,1,13,33,149,158,\"expr\",false,\"data %>%\\n\\tggplot(aes(x = x, y = y))\"],[12,1,12,4,116,118,\"SYMBOL\",true,\"data\"],[12,1,12,4,118,149,\"expr\",false,\"data\"],[12,6,12,8,117,149,\"SPECIAL\",true,\"%>%\"],[13,9,13,33,147,149,\"expr\",false,\"ggplot(aes(x = x, y = y))\"],[13,9,13,14,120,122,\"SYMBOL_FUNCTION_CALL\",true,\"ggplot\"],[13,9,13,14,122,147,\"expr\",false,\"ggplot\"],[13,15,13,15,121,147,\"'('\",true,\"(\"],[13,16,13,32,142,147,\"expr\",false,\"aes(x = x, y = y)\"],[13,16,13,18,123,125,\"SYMBOL_FUNCTION_CALL\",true,\"aes\"],[13,16,13,18,125,142,\"expr\",false,\"aes\"],[13,19,13,19,124,142,\"'('\",true,\"(\"],[13,20,13,20,126,142,\"SYMBOL_SUB\",true,\"x\"],[13,22,13,22,127,142,\"EQ_SUB\",true,\"=\"],[13,24,13,24,128,130,\"SYMBOL\",true,\"x\"],[13,24,13,24,130,142,\"expr\",false,\"x\"],[13,25,13,25,129,142,\"','\",true,\",\"],[13,27,13,27,134,142,\"SYMBOL_SUB\",true,\"y\"],[13,29,13,29,135,142,\"EQ_SUB\",true,\"=\"],[13,31,13,31,136,138,\"SYMBOL\",true,\"y\"],[13,31,13,31,138,142,\"expr\",false,\"y\"],[13,32,13,32,137,142,\"')'\",true,\")\"],[13,33,13,33,143,147,\"')'\",true,\")\"],[13,35,13,35,148,158,\"'+'\",true,\"+\"],[14,9,14,20,156,158,\"expr\",false,\"geom_point()\"],[14,9,14,18,151,153,\"SYMBOL_FUNCTION_CALL\",true,\"geom_point\"],[14,9,14,18,153,156,\"expr\",false,\"geom_point\"],[14,19,14,19,152,156,\"'('\",true,\"(\"],[14,20,14,20,154,156,\"')'\",true,\")\"],[16,1,16,22,184,0,\"expr\",false,\"plot(data2$x, data2$y)\"],[16,1,16,4,163,165,\"SYMBOL_FUNCTION_CALL\",true,\"plot\"],[16,1,16,4,165,184,\"expr\",false,\"plot\"],[16,5,16,5,164,184,\"'('\",true,\"(\"],[16,6,16,12,170,184,\"expr\",false,\"data2$x\"],[16,6,16,10,166,168,\"SYMBOL\",true,\"data2\"],[16,6,16,10,168,170,\"expr\",false,\"data2\"],[16,11,16,11,167,170,\"'$'\",true,\"$\"],[16,12,16,12,169,170,\"SYMBOL\",true,\"x\"],[16,13,16,13,171,184,\"','\",true,\",\"],[16,15,16,21,179,184,\"expr\",false,\"data2$y\"],[16,15,16,19,175,177,\"SYMBOL\",true,\"data2\"],[16,15,16,19,177,179,\"expr\",false,\"data2\"],[16,20,16,20,176,179,\"'$'\",true,\"$\"],[16,21,16,21,178,179,\"SYMBOL\",true,\"y\"],[16,22,16,22,180,184,\"')'\",true,\")\"],[17,1,17,24,209,0,\"expr\",false,\"points(data2$x, data2$y)\"],[17,1,17,6,188,190,\"SYMBOL_FUNCTION_CALL\",true,\"points\"],[17,1,17,6,190,209,\"expr\",false,\"points\"],[17,7,17,7,189,209,\"'('\",true,\"(\"],[17,8,17,14,195,209,\"expr\",false,\"data2$x\"],[17,8,17,12,191,193,\"SYMBOL\",true,\"data2\"],[17,8,17,12,193,195,\"expr\",false,\"data2\"],[17,13,17,13,192,195,\"'$'\",true,\"$\"],[17,14,17,14,194,195,\"SYMBOL\",true,\"x\"],[17,15,17,15,196,209,\"','\",true,\",\"],[17,17,17,23,204,209,\"expr\",false,\"data2$y\"],[17,17,17,21,200,202,\"SYMBOL\",true,\"data2\"],[17,17,17,21,202,204,\"expr\",false,\"data2\"],[17,22,17,22,201,204,\"'$'\",true,\"$\"],[17,23,17,23,203,204,\"SYMBOL\",true,\"y\"],[17,24,17,24,205,209,\"')'\",true,\")\"],[19,1,19,20,235,0,\"expr\",false,\"print(mean(data2$k))\"],[19,1,19,5,215,217,\"SYMBOL_FUNCTION_CALL\",true,\"print\"],[19,1,19,5,217,235,\"expr\",false,\"print\"],[19,6,19,6,216,235,\"'('\",true,\"(\"],[19,7,19,19,230,235,\"expr\",false,\"mean(data2$k)\"],[19,7,19,10,218,220,\"SYMBOL_FUNCTION_CALL\",true,\"mean\"],[19,7,19,10,220,230,\"expr\",false,\"mean\"],[19,11,19,11,219,230,\"'('\",true,\"(\"],[19,12,19,18,225,230,\"expr\",false,\"data2$k\"],[19,12,19,16,221,223,\"SYMBOL\",true,\"data2\"],[19,12,19,16,223,225,\"expr\",false,\"data2\"],[19,17,19,17,222,225,\"'$'\",true,\"$\"],[19,18,19,18,224,225,\"SYMBOL\",true,\"k\"],[19,19,19,19,226,230,\"')'\",true,\")\"],[19,20,19,20,231,235,\"')'\",true,\")\"]","filePath":"/tmp/tmp-1048370-uak4DzvGIh7j-.R"}],".meta":{}},"normalize":{"ast":{"type":"RProject","files":[{"root":{"type":"RExpressionList","children":[{"type":"RFunctionCall","named":true,"location":[1,1,1,7],"lexeme":"library","functionName":{"type":"RSymbol","location":[1,1,1,7],"content":"library","lexeme":"library","info":{"fullRange":[1,1,1,15],"adToks":[],"id":0,"parent":3,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-1048370-uak4DzvGIh7j-.R"}},"arguments":[{"type":"RArgument","location":[1,9,1,14],"lexeme":"ggplot","value":{"type":"RSymbol","location":[1,9,1,14],"content":"ggplot","lexeme":"ggplot","info":{"fullRange":[1,9,1,14],"adToks":[],"id":1,"parent":2,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-1048370-uak4DzvGIh7j-.R"}},"info":{"fullRange":[1,9,1,14],"adToks":[],"id":2,"parent":3,"nest":0,"file":"/tmp/tmp-1048370-uak4DzvGIh7j-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[1,1,1,15],"adToks":[],"id":3,"parent":90,"nest":0,"file":"/tmp/tmp-1048370-uak4DzvGIh7j-.R","index":0,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[2,1,2,7],"lexeme":"library","functionName":{"type":"RSymbol","location":[2,1,2,7],"content":"library","lexeme":"library","info":{"fullRange":[2,1,2,14],"adToks":[],"id":4,"parent":7,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-1048370-uak4DzvGIh7j-.R"}},"arguments":[{"type":"RArgument","location":[2,9,2,13],"lexeme":"dplyr","value":{"type":"RSymbol","location":[2,9,2,13],"content":"dplyr","lexeme":"dplyr","info":{"fullRange":[2,9,2,13],"adToks":[],"id":5,"parent":6,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-1048370-uak4DzvGIh7j-.R"}},"info":{"fullRange":[2,9,2,13],"adToks":[],"id":6,"parent":7,"nest":0,"file":"/tmp/tmp-1048370-uak4DzvGIh7j-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[2,1,2,14],"adToks":[],"id":7,"parent":90,"nest":0,"file":"/tmp/tmp-1048370-uak4DzvGIh7j-.R","index":1,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[3,1,3,7],"lexeme":"library","functionName":{"type":"RSymbol","location":[3,1,3,7],"content":"library","lexeme":"library","info":{"fullRange":[3,1,3,14],"adToks":[],"id":8,"parent":11,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-1048370-uak4DzvGIh7j-.R"}},"arguments":[{"type":"RArgument","location":[3,9,3,13],"lexeme":"readr","value":{"type":"RSymbol","location":[3,9,3,13],"content":"readr","lexeme":"readr","info":{"fullRange":[3,9,3,13],"adToks":[],"id":9,"parent":10,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-1048370-uak4DzvGIh7j-.R"}},"info":{"fullRange":[3,9,3,13],"adToks":[],"id":10,"parent":11,"nest":0,"file":"/tmp/tmp-1048370-uak4DzvGIh7j-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[3,1,3,14],"adToks":[],"id":11,"parent":90,"nest":0,"file":"/tmp/tmp-1048370-uak4DzvGIh7j-.R","index":2,"role":"el-c"}},{"type":"RBinaryOp","location":[6,6,6,7],"lhs":{"type":"RSymbol","location":[6,1,6,4],"content":"data","lexeme":"data","info":{"fullRange":[6,1,6,4],"adToks":[],"id":12,"parent":17,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-1048370-uak4DzvGIh7j-.R"}},"rhs":{"type":"RFunctionCall","named":true,"location":[6,9,6,16],"lexeme":"read_csv","functionName":{"type":"RSymbol","location":[6,9,6,16],"content":"read_csv","lexeme":"read_csv","info":{"fullRange":[6,9,6,28],"adToks":[],"id":13,"parent":16,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-1048370-uak4DzvGIh7j-.R"}},"arguments":[{"type":"RArgument","location":[6,18,6,27],"lexeme":"'data.csv'","value":{"type":"RString","location":[6,18,6,27],"content":{"str":"data.csv","quotes":"'"},"lexeme":"'data.csv'","info":{"fullRange":[6,18,6,27],"adToks":[],"id":14,"parent":15,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-1048370-uak4DzvGIh7j-.R"}},"info":{"fullRange":[6,18,6,27],"adToks":[],"id":15,"parent":16,"nest":0,"file":"/tmp/tmp-1048370-uak4DzvGIh7j-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[6,9,6,28],"adToks":[],"id":16,"parent":17,"nest":0,"file":"/tmp/tmp-1048370-uak4DzvGIh7j-.R","index":1,"role":"bin-r"}},"operator":"<-","lexeme":"<-","info":{"fullRange":[6,1,6,28],"adToks":[{"type":"RComment","location":[5,1,5,25],"lexeme":"# read data with read_csv","info":{"fullRange":[6,1,6,28],"adToks":[]}}],"id":17,"parent":90,"nest":0,"file":"/tmp/tmp-1048370-uak4DzvGIh7j-.R","index":3,"role":"el-c"}},{"type":"RBinaryOp","location":[7,7,7,8],"lhs":{"type":"RSymbol","location":[7,1,7,5],"content":"data2","lexeme":"data2","info":{"fullRange":[7,1,7,5],"adToks":[],"id":18,"parent":23,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-1048370-uak4DzvGIh7j-.R"}},"rhs":{"type":"RFunctionCall","named":true,"location":[7,10,7,17],"lexeme":"read_csv","functionName":{"type":"RSymbol","location":[7,10,7,17],"content":"read_csv","lexeme":"read_csv","info":{"fullRange":[7,10,7,30],"adToks":[],"id":19,"parent":22,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-1048370-uak4DzvGIh7j-.R"}},"arguments":[{"type":"RArgument","location":[7,19,7,29],"lexeme":"'data2.csv'","value":{"type":"RString","location":[7,19,7,29],"content":{"str":"data2.csv","quotes":"'"},"lexeme":"'data2.csv'","info":{"fullRange":[7,19,7,29],"adToks":[],"id":20,"parent":21,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-1048370-uak4DzvGIh7j-.R"}},"info":{"fullRange":[7,19,7,29],"adToks":[],"id":21,"parent":22,"nest":0,"file":"/tmp/tmp-1048370-uak4DzvGIh7j-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[7,10,7,30],"adToks":[],"id":22,"parent":23,"nest":0,"file":"/tmp/tmp-1048370-uak4DzvGIh7j-.R","index":1,"role":"bin-r"}},"operator":"<-","lexeme":"<-","info":{"fullRange":[7,1,7,30],"adToks":[],"id":23,"parent":90,"nest":0,"file":"/tmp/tmp-1048370-uak4DzvGIh7j-.R","index":4,"role":"el-c"}},{"type":"RBinaryOp","location":[9,3,9,4],"lhs":{"type":"RSymbol","location":[9,1,9,1],"content":"m","lexeme":"m","info":{"fullRange":[9,1,9,1],"adToks":[],"id":24,"parent":32,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-1048370-uak4DzvGIh7j-.R"}},"rhs":{"type":"RFunctionCall","named":true,"location":[9,6,9,9],"lexeme":"mean","functionName":{"type":"RSymbol","location":[9,6,9,9],"content":"mean","lexeme":"mean","info":{"fullRange":[9,6,9,17],"adToks":[],"id":25,"parent":31,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-1048370-uak4DzvGIh7j-.R"}},"arguments":[{"type":"RArgument","location":[9,11,9,16],"lexeme":"data$x","value":{"type":"RAccess","location":[9,15,9,15],"lexeme":"$","accessed":{"type":"RSymbol","location":[9,11,9,14],"content":"data","lexeme":"data","info":{"fullRange":[9,11,9,14],"adToks":[],"id":26,"parent":29,"role":"acc","index":0,"nest":0,"file":"/tmp/tmp-1048370-uak4DzvGIh7j-.R"}},"operator":"$","access":[{"type":"RArgument","location":[9,16,9,16],"lexeme":"x","value":{"type":"RSymbol","location":[9,16,9,16],"content":"x","lexeme":"x","info":{"fullRange":[9,16,9,16],"adToks":[],"id":27,"parent":28,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-1048370-uak4DzvGIh7j-.R"}},"info":{"fullRange":[9,16,9,16],"adToks":[],"id":28,"parent":29,"nest":0,"file":"/tmp/tmp-1048370-uak4DzvGIh7j-.R","index":1,"role":"idx-acc"}}],"info":{"fullRange":[9,11,9,16],"adToks":[],"id":29,"parent":30,"nest":0,"file":"/tmp/tmp-1048370-uak4DzvGIh7j-.R","index":0,"role":"arg-v"}},"info":{"fullRange":[9,11,9,16],"adToks":[],"id":30,"parent":31,"nest":0,"file":"/tmp/tmp-1048370-uak4DzvGIh7j-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[9,6,9,17],"adToks":[],"id":31,"parent":32,"nest":0,"file":"/tmp/tmp-1048370-uak4DzvGIh7j-.R","index":1,"role":"bin-r"}},"operator":"<-","lexeme":"<-","info":{"fullRange":[9,1,9,17],"adToks":[],"id":32,"parent":90,"nest":0,"file":"/tmp/tmp-1048370-uak4DzvGIh7j-.R","index":5,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[10,1,10,5],"lexeme":"print","functionName":{"type":"RSymbol","location":[10,1,10,5],"content":"print","lexeme":"print","info":{"fullRange":[10,1,10,8],"adToks":[],"id":33,"parent":36,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-1048370-uak4DzvGIh7j-.R"}},"arguments":[{"type":"RArgument","location":[10,7,10,7],"lexeme":"m","value":{"type":"RSymbol","location":[10,7,10,7],"content":"m","lexeme":"m","info":{"fullRange":[10,7,10,7],"adToks":[],"id":34,"parent":35,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-1048370-uak4DzvGIh7j-.R"}},"info":{"fullRange":[10,7,10,7],"adToks":[],"id":35,"parent":36,"nest":0,"file":"/tmp/tmp-1048370-uak4DzvGIh7j-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[10,1,10,8],"adToks":[],"id":36,"parent":90,"nest":0,"file":"/tmp/tmp-1048370-uak4DzvGIh7j-.R","index":6,"role":"el-c"}},{"type":"RBinaryOp","location":[13,35,13,35],"lhs":{"type":"RFunctionCall","named":true,"infixSpecial":true,"lexeme":"data %>%\n\tggplot(aes(x = x, y = y))","location":[12,6,12,8],"functionName":{"type":"RSymbol","location":[12,6,12,8],"lexeme":"%>%","content":"%>%","info":{"id":37,"parent":52,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-1048370-uak4DzvGIh7j-.R"}},"arguments":[{"type":"RArgument","location":[12,1,12,4],"value":{"type":"RSymbol","location":[12,1,12,4],"content":"data","lexeme":"data","info":{"fullRange":[12,1,12,4],"adToks":[],"id":38,"parent":39,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-1048370-uak4DzvGIh7j-.R"}},"lexeme":"data","info":{"id":39,"parent":52,"nest":0,"file":"/tmp/tmp-1048370-uak4DzvGIh7j-.R","index":1,"role":"call-arg"}},{"type":"RArgument","location":[13,9,13,14],"value":{"type":"RFunctionCall","named":true,"location":[13,9,13,14],"lexeme":"ggplot","functionName":{"type":"RSymbol","location":[13,9,13,14],"content":"ggplot","lexeme":"ggplot","info":{"fullRange":[13,9,13,33],"adToks":[],"id":40,"parent":50,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-1048370-uak4DzvGIh7j-.R"}},"arguments":[{"type":"RArgument","location":[13,16,13,32],"lexeme":"aes(x = x, y = y)","value":{"type":"RFunctionCall","named":true,"location":[13,16,13,18],"lexeme":"aes","functionName":{"type":"RSymbol","location":[13,16,13,18],"content":"aes","lexeme":"aes","info":{"fullRange":[13,16,13,32],"adToks":[],"id":41,"parent":48,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-1048370-uak4DzvGIh7j-.R"}},"arguments":[{"type":"RArgument","location":[13,20,13,20],"lexeme":"x","name":{"type":"RSymbol","location":[13,20,13,20],"content":"x","lexeme":"x","info":{"fullRange":[13,20,13,20],"adToks":[],"id":42,"parent":44,"role":"arg-n","index":0,"nest":0,"file":"/tmp/tmp-1048370-uak4DzvGIh7j-.R"}},"value":{"type":"RSymbol","location":[13,24,13,24],"content":"x","lexeme":"x","info":{"fullRange":[13,24,13,24],"adToks":[],"id":43,"parent":44,"role":"arg-v","index":1,"nest":0,"file":"/tmp/tmp-1048370-uak4DzvGIh7j-.R"}},"info":{"fullRange":[13,20,13,20],"adToks":[],"id":44,"parent":48,"nest":0,"file":"/tmp/tmp-1048370-uak4DzvGIh7j-.R","index":1,"role":"call-arg"}},{"type":"RArgument","location":[13,27,13,27],"lexeme":"y","name":{"type":"RSymbol","location":[13,27,13,27],"content":"y","lexeme":"y","info":{"fullRange":[13,27,13,27],"adToks":[],"id":45,"parent":47,"role":"arg-n","index":0,"nest":0,"file":"/tmp/tmp-1048370-uak4DzvGIh7j-.R"}},"value":{"type":"RSymbol","location":[13,31,13,31],"content":"y","lexeme":"y","info":{"fullRange":[13,31,13,31],"adToks":[],"id":46,"parent":47,"role":"arg-v","index":1,"nest":0,"file":"/tmp/tmp-1048370-uak4DzvGIh7j-.R"}},"info":{"fullRange":[13,27,13,27],"adToks":[],"id":47,"parent":48,"nest":0,"file":"/tmp/tmp-1048370-uak4DzvGIh7j-.R","index":2,"role":"call-arg"}}],"info":{"fullRange":[13,16,13,32],"adToks":[],"id":48,"parent":49,"nest":0,"file":"/tmp/tmp-1048370-uak4DzvGIh7j-.R","index":0,"role":"arg-v"}},"info":{"fullRange":[13,16,13,32],"adToks":[],"id":49,"parent":50,"nest":0,"file":"/tmp/tmp-1048370-uak4DzvGIh7j-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[13,9,13,33],"adToks":[],"id":50,"parent":51,"nest":0,"file":"/tmp/tmp-1048370-uak4DzvGIh7j-.R","index":0,"role":"arg-v"}},"lexeme":"ggplot","info":{"id":51,"parent":52,"nest":0,"file":"/tmp/tmp-1048370-uak4DzvGIh7j-.R","index":2,"role":"call-arg"}}],"info":{"adToks":[],"id":52,"parent":55,"nest":0,"file":"/tmp/tmp-1048370-uak4DzvGIh7j-.R","role":"bin-l"}},"rhs":{"type":"RFunctionCall","named":true,"location":[14,9,14,18],"lexeme":"geom_point","functionName":{"type":"RSymbol","location":[14,9,14,18],"content":"geom_point","lexeme":"geom_point","info":{"fullRange":[14,9,14,20],"adToks":[],"id":53,"parent":54,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-1048370-uak4DzvGIh7j-.R"}},"arguments":[],"info":{"fullRange":[14,9,14,20],"adToks":[],"id":54,"parent":55,"nest":0,"file":"/tmp/tmp-1048370-uak4DzvGIh7j-.R","index":1,"role":"bin-r"}},"operator":"+","lexeme":"+","info":{"fullRange":[12,1,14,20],"adToks":[],"id":55,"parent":90,"nest":0,"file":"/tmp/tmp-1048370-uak4DzvGIh7j-.R","index":7,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[16,1,16,4],"lexeme":"plot","functionName":{"type":"RSymbol","location":[16,1,16,4],"content":"plot","lexeme":"plot","info":{"fullRange":[16,1,16,22],"adToks":[],"id":56,"parent":67,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-1048370-uak4DzvGIh7j-.R"}},"arguments":[{"type":"RArgument","location":[16,6,16,12],"lexeme":"data2$x","value":{"type":"RAccess","location":[16,11,16,11],"lexeme":"$","accessed":{"t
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
