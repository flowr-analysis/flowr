_<span title="an overview of flowR's interface">Generated</span> from '[wiki-interface.ts](https://github.com/flowr-analysis/flowr/tree/main/src/documentation/wiki-interface.ts "src/documentation/wiki-interface.ts")' on 2026-12-25, 00:51:14 UTC (v2.17.23, R v4.6.2), do not edit directly._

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
Query: linter (8 ms)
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

To work with the <a href="https://github.com/flowr-analysis/flowr/tree/main/src/config.ts#L165"><code>FlowrConfig</code></a> you can use the provided helper objects alongside its methods like
<a href="https://github.com/flowr-analysis/flowr/tree/main/src/config.ts#L1046"><code><span title="Creates a new flowr config that has the updated values.">FlowrConfig::<b>amend</b></span></code></a>.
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
{"type":"response-file-analysis","format":"json","id":"1","results":{"parse":{"files":[{"parsed":"[1,1,1,6,7,0,\"expr\",false,\"x <- 1\"],[1,1,1,1,1,3,\"SYMBOL\",true,\"x\"],[1,1,1,1,3,7,\"expr\",false,\"x\"],[1,3,1,4,2,7,\"LEFT_ASSIGN\",true,\"<-\"],[1,6,1,6,4,5,\"NUM_CONST\",true,\"1\"],[1,6,1,6,5,7,\"expr\",false,\"1\"],[2,1,2,5,16,0,\"expr\",false,\"x + 1\"],[2,1,2,1,10,12,\"SYMBOL\",true,\"x\"],[2,1,2,1,12,16,\"expr\",false,\"x\"],[2,3,2,3,11,16,\"'+'\",true,\"+\"],[2,5,2,5,13,14,\"NUM_CONST\",true,\"1\"],[2,5,2,5,14,16,\"expr\",false,\"1\"]","filePath":"/tmp/tmp-272743-uv97uGkwLbmx-.R"}],".meta":{}},"normalize":{"ast":{"type":"RProject","files":[{"root":{"type":"RExpressionList","children":[{"type":"RBinaryOp","location":[1,3,1,4],"lhs":{"type":"RSymbol","location":[1,1,1,1],"content":"x","lexeme":"x","info":{"fullRange":[1,1,1,1],"adToks":[],"id":0,"parent":2,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-272743-uv97uGkwLbmx-.R"}},"rhs":{"location":[1,6,1,6],"lexeme":"1","info":{"fullRange":[1,6,1,6],"adToks":[],"id":1,"parent":2,"role":"bin-r","index":1,"nest":0,"file":"/tmp/tmp-272743-uv97uGkwLbmx-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,1,1,6],"adToks":[],"id":2,"parent":6,"nest":0,"file":"/tmp/tmp-272743-uv97uGkwLbmx-.R","index":0,"role":"el-c"}},{"type":"RBinaryOp","location":[2,3,2,3],"lhs":{"type":"RSymbol","location":[2,1,2,1],"content":"x","lexeme":"x","info":{"fullRange":[2,1,2,1],"adToks":[],"id":3,"parent":5,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-272743-uv97uGkwLbmx-.R"}},"rhs":{"location":[2,5,2,5],"lexeme":"1","info":{"fullRange":[2,5,2,5],"adToks":[],"id":4,"parent":5,"role":"bin-r","index":1,"nest":0,"file":"/tmp/tmp-272743-uv97uGkwLbmx-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"operator":"+","lexeme":"+","info":{"fullRange":[2,1,2,5],"adToks":[],"id":5,"parent":6,"nest":0,"file":"/tmp/tmp-272743-uv97uGkwLbmx-.R","index":1,"role":"el-c"}}],"info":{"adToks":[],"id":6,"nest":0,"file":"/tmp/tmp-272743-uv97uGkwLbmx-.R","role":"root","index":0}},"filePath":"/tmp/tmp-272743-uv97uGkwLbmx-.R"}],"info":{"id":7}},".meta":{}},"dataflow":{"unknownReferences":[],"in":[{"nodeId":2,"name":"<-","type":2},{"nodeId":5,"name":"+","type":2}],"out":[{"nodeId":0,"name":"x","type":4,"definedAt":2,"value":[1]}],"environment":{"level":0,"current":{"id":1478,"parent":"<BuiltInEnvironment>","memory":[["x",[{"nodeId":0,"name":"x","type":4,"definedAt":2,"value":[1]}]],["#sink:output",[{"nodeId":5,"name":"#sink:output","type":4,"definedAt":5,"cds":[]}]]],"globalEnv":true}},"graph":{"rootVertices":[1,0,2,3,4,5],"vertexInformation":[[1,{"tag":"value","id":1}],[0,{"tag":"vdef","id":0,"source":[1]}],[2,{"tag":"fcall","id":2,"name":"<-","onlyBuiltin":true,"args":[{"nodeId":0,"type":32},{"nodeId":1,"type":32}],"origin":["builtin:assign"]}],[3,{"tag":"use","id":3}],[4,{"tag":"value","id":4}],[5,{"tag":"fcall","id":5,"name":"+","onlyBuiltin":true,"args":[{"nodeId":3,"type":32},{"nodeId":4,"type":32}],"origin":["builtin:d"]}]],"edgeInformation":[[2,[[1,{"types":65}],[0,{"types":72}],["built-in:<-",{"types":5}],[3,{"types":4096}]]],[1,[[0,{"types":4096}]]],[0,[[2,{"types":4098}],[1,{"types":2}]]],[5,[[3,{"types":65}],[4,{"types":65}],["built-in:+",{"types":5}]]],[3,[[0,{"types":1}],[4,{"types":4096}]]],[4,[[5,{"types":4096}]]]],"_unknownSideEffects":[],"_ambientAccess":[[5,{"reads":["#options","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}]]},"entryPoint":2,"cfgEntry":1,"exitPoints":[{"type":0,"nodeId":5}],"hooks":[],".meta":{}}}}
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
{"id":"1","type":"error","fatal":false,"reason":"Error while analyzing file sample.R: GuardError: unable to parse R code (see the log for more information) for request {\"request\":\"text\",\"content\":\"x <-\"}}\n Report a Bug: https://github.com/flowr-analysis/flowr/issues/new?body=%3C!%2D%2D%20Please%20describe%20your%20issue%20in%20more%20detail%20below!%20%2D%2D%3E%0A%0A%0A%3C!%2D%2D%20Automatically%20generated%20issue%20metadata%2C%20please%20do%20not%20edit%20or%20delete%20content%20below%20this%20line%20%2D%2D%3E%0A%2D%2D%2D%0A%0AflowR%20version%3A%202.17.23%0Anode%20version%3A%20v26.13.1%0Anode%20arch%3A%20x64%0Anode%20platform%3A%20linux%0Amessage%3A%20%60unable%20to%20parse%20R%20code%20%28see%20the%20log%20for%20more%20information%29%20for%20request%20%7B%22request%22%3A%22text%22%2C%22content%22%3A%22x%20%3C%2D%22%7D%7D%60%0Astack%20trace%3A%0A%60%60%60%0A%20%20%20%20at%20guard%20%28%3C%3E%2Fsrc%2Futil%2Fassert.ts%3A127%3A9%29%0A%20%20%20%20at%20guardRetrievedOutput%20%28%3C%3E%2Fsrc%2Fr%2Dbridge%2Fretriever.ts%3A137%3A7%29%0A%20%20%20%20at%20%3C%3E%2Fsrc%2Fr%2Dbridge%2Fretriever.ts%3A106%3A4%0A%20%20%20%20at%20processTicksAndRejections%20%28node%3Ainternal%2Fprocess%2Ftask_queues%3A104%3A5%29%0A%20%20%20%20at%20async%20Object.parseRequests%20%5Bas%20processor%5D%20%28%3C%3E%2Fsrc%2Fr%2Dbridge%2Fparser.ts%3A112%3A19%29%0A%20%20%20%20at%20async%20PipelineExecutor.nextStep%20%28%3C%3E%2Fsrc%2Fcore%2Fpipeline%2Dexecutor.ts%3A173%3A25%29%0A%20%20%20%20at%20async%20FlowrAnalyzerCache.stepTapeUntil%20%28%3C%3E%2Fsrc%2Fproject%2Fcache%2Fflowr%2Danalyzer%2Dcache.ts%3A133%3A4%29%0A%60%60%60%0A%0A%2D%2D%2D%0A%09"}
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
{"type":"response-file-analysis","format":"json","id":"1","cfg":{"graph":{"roots":[0,1,2,6,5,7,8,12,11,13,14,15,16,17,18,19,23,25,27,29,30,31],"vtxInfos":[[0,[2,0]],[1,[2,1]],[2,[2,2]],[6,[2,6]],[5,[2,5]],[7,[1,7]],[8,[2,8]],[12,[2,12]],[11,[2,11]],[13,[1,13]],[14,[2,14]],[15,[1,15]],[16,[2,16]],[17,[2,17]],[18,[2,18]],[19,[2,19]],[23,[2,23]],[25,[1,25]],[27,[2,27]],[29,[1,29]],[30,[2,30]],[31,[1,31]]],"bbChildren":[],"edgeInfos":[[2,[[6,{"id":15,"when":true}],[12,{"id":15,"when":false}]]],[0,[[1,0]]],[1,[[2,0]]],[7,[[8,0]]],[6,[[5,0]]],[5,[[7,0]]],[8,[[15,0]]],[15,[[17,0]]],[13,[[14,0]]],[12,[[11,0]]],[11,[[13,0]]],[14,[[15,0]]],[19,[[16,0]]],[18,[[19,0]]],[17,[[18,0]]],[25,[[27,0]]],[23,[[25,0]]],[29,[[30,0]]],[27,[[29,0]]],[30,[[16,0]]],[16,[[31,{"id":31,"when":false}],[23,{"id":31,"when":true}]]]],"mayHaveBasicBlocks":false},"entryPoints":[0],"exitPoints":[31],"returns":[],"breaks":[],"nexts":[]},"results":{"parse":{"files":[{"parsed":"[1,1,1,42,38,0,\"expr\",false,\"if(unknown > 0) { x <- 2 } else { x <- 5 }\"],[1,1,1,2,1,38,\"IF\",true,\"if\"],[1,3,1,3,2,38,\"'('\",true,\"(\"],[1,4,1,14,9,38,\"expr\",false,\"unknown > 0\"],[1,4,1,10,3,5,\"SYMBOL\",true,\"unknown\"],[1,4,1,10,5,9,\"expr\",false,\"unknown\"],[1,12,1,12,4,9,\"GT\",true,\">\"],[1,14,1,14,6,7,\"NUM_CONST\",true,\"0\"],[1,14,1,14,7,9,\"expr\",false,\"0\"],[1,15,1,15,8,38,\"')'\",true,\")\"],[1,17,1,26,22,38,\"expr\",false,\"{ x <- 2 }\"],[1,17,1,17,12,22,\"'{'\",true,\"{\"],[1,19,1,24,19,22,\"expr\",false,\"x <- 2\"],[1,19,1,19,13,15,\"SYMBOL\",true,\"x\"],[1,19,1,19,15,19,\"expr\",false,\"x\"],[1,21,1,22,14,19,\"LEFT_ASSIGN\",true,\"<-\"],[1,24,1,24,16,17,\"NUM_CONST\",true,\"2\"],[1,24,1,24,17,19,\"expr\",false,\"2\"],[1,26,1,26,18,22,\"'}'\",true,\"}\"],[1,28,1,31,23,38,\"ELSE\",true,\"else\"],[1,33,1,42,35,38,\"expr\",false,\"{ x <- 5 }\"],[1,33,1,33,25,35,\"'{'\",true,\"{\"],[1,35,1,40,32,35,\"expr\",false,\"x <- 5\"],[1,35,1,35,26,28,\"SYMBOL\",true,\"x\"],[1,35,1,35,28,32,\"expr\",false,\"x\"],[1,37,1,38,27,32,\"LEFT_ASSIGN\",true,\"<-\"],[1,40,1,40,29,30,\"NUM_CONST\",true,\"5\"],[1,40,1,40,30,32,\"expr\",false,\"5\"],[1,42,1,42,31,35,\"'}'\",true,\"}\"],[2,1,2,36,84,0,\"expr\",false,\"for(i in 1:x) { print(x); print(i) }\"],[2,1,2,3,41,84,\"FOR\",true,\"for\"],[2,4,2,13,53,84,\"forcond\",false,\"(i in 1:x)\"],[2,4,2,4,42,53,\"'('\",true,\"(\"],[2,5,2,5,43,53,\"SYMBOL\",true,\"i\"],[2,7,2,8,44,53,\"IN\",true,\"in\"],[2,10,2,12,51,53,\"expr\",false,\"1:x\"],[2,10,2,10,45,46,\"NUM_CONST\",true,\"1\"],[2,10,2,10,46,51,\"expr\",false,\"1\"],[2,11,2,11,47,51,\"':'\",true,\":\"],[2,12,2,12,48,50,\"SYMBOL\",true,\"x\"],[2,12,2,12,50,51,\"expr\",false,\"x\"],[2,13,2,13,49,53,\"')'\",true,\")\"],[2,15,2,36,81,84,\"expr\",false,\"{ print(x); print(i) }\"],[2,15,2,15,54,81,\"'{'\",true,\"{\"],[2,17,2,24,64,81,\"expr\",false,\"print(x)\"],[2,17,2,21,55,57,\"SYMBOL_FUNCTION_CALL\",true,\"print\"],[2,17,2,21,57,64,\"expr\",false,\"print\"],[2,22,2,22,56,64,\"'('\",true,\"(\"],[2,23,2,23,58,60,\"SYMBOL\",true,\"x\"],[2,23,2,23,60,64,\"expr\",false,\"x\"],[2,24,2,24,59,64,\"')'\",true,\")\"],[2,25,2,25,65,81,\"';'\",true,\";\"],[2,27,2,34,77,81,\"expr\",false,\"print(i)\"],[2,27,2,31,68,70,\"SYMBOL_FUNCTION_CALL\",true,\"print\"],[2,27,2,31,70,77,\"expr\",false,\"print\"],[2,32,2,32,69,77,\"'('\",true,\"(\"],[2,33,2,33,71,73,\"SYMBOL\",true,\"i\"],[2,33,2,33,73,77,\"expr\",false,\"i\"],[2,34,2,34,72,77,\"')'\",true,\")\"],[2,36,2,36,78,81,\"'}'\",true,\"}\"]","filePath":"/tmp/tmp-272743-uVbJku4E1C5A-.R"}],".meta":{}},"normalize":{"ast":{"type":"RProject","files":[{"root":{"type":"RExpressionList","children":[{"type":"RIfThenElse","condition":{"type":"RBinaryOp","location":[1,12,1,12],"lhs":{"type":"RSymbol","location":[1,4,1,10],"content":"unknown","lexeme":"unknown","info":{"fullRange":[1,4,1,10],"adToks":[],"id":0,"parent":2,"role":"bin-l","index":0,"nest":1,"file":"/tmp/tmp-272743-uVbJku4E1C5A-.R"}},"rhs":{"location":[1,14,1,14],"lexeme":"0","info":{"fullRange":[1,14,1,14],"adToks":[],"id":1,"parent":2,"role":"bin-r","index":1,"nest":1,"file":"/tmp/tmp-272743-uVbJku4E1C5A-.R"},"type":"RNumber","content":{"num":0,"complexNumber":false,"markedAsInt":false}},"operator":">","lexeme":">","info":{"fullRange":[1,4,1,14],"adToks":[],"id":2,"parent":15,"nest":1,"file":"/tmp/tmp-272743-uVbJku4E1C5A-.R","role":"if-c"}},"then":{"type":"RExpressionList","children":[{"type":"RBinaryOp","location":[1,21,1,22],"lhs":{"type":"RSymbol","location":[1,19,1,19],"content":"x","lexeme":"x","info":{"fullRange":[1,19,1,19],"adToks":[],"id":5,"parent":7,"role":"bin-l","index":0,"nest":1,"file":"/tmp/tmp-272743-uVbJku4E1C5A-.R"}},"rhs":{"location":[1,24,1,24],"lexeme":"2","info":{"fullRange":[1,24,1,24],"adToks":[],"id":6,"parent":7,"role":"bin-r","index":1,"nest":1,"file":"/tmp/tmp-272743-uVbJku4E1C5A-.R"},"type":"RNumber","content":{"num":2,"complexNumber":false,"markedAsInt":false}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,19,1,24],"adToks":[],"id":7,"parent":8,"nest":1,"file":"/tmp/tmp-272743-uVbJku4E1C5A-.R","index":0,"role":"el-c"}}],"grouping":[{"type":"RSymbol","location":[1,17,1,17],"content":"{","lexeme":"{","info":{"fullRange":[1,17,1,26],"adToks":[],"id":3,"parent":8,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-272743-uVbJku4E1C5A-.R"}},{"type":"RSymbol","location":[1,26,1,26],"content":"}","lexeme":"}","info":{"fullRange":[1,17,1,26],"adToks":[],"id":4,"parent":8,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-272743-uVbJku4E1C5A-.R"}}],"info":{"adToks":[],"id":8,"parent":15,"nest":1,"file":"/tmp/tmp-272743-uVbJku4E1C5A-.R","index":1,"role":"if-then"}},"location":[1,1,1,2],"lexeme":"if","info":{"fullRange":[1,1,1,42],"adToks":[],"id":15,"parent":32,"nest":1,"file":"/tmp/tmp-272743-uVbJku4E1C5A-.R","index":0,"role":"el-c"},"otherwise":{"type":"RExpressionList","children":[{"type":"RBinaryOp","location":[1,37,1,38],"lhs":{"type":"RSymbol","location":[1,35,1,35],"content":"x","lexeme":"x","info":{"fullRange":[1,35,1,35],"adToks":[],"id":11,"parent":13,"role":"bin-l","index":0,"nest":1,"file":"/tmp/tmp-272743-uVbJku4E1C5A-.R"}},"rhs":{"location":[1,40,1,40],"lexeme":"5","info":{"fullRange":[1,40,1,40],"adToks":[],"id":12,"parent":13,"role":"bin-r","index":1,"nest":1,"file":"/tmp/tmp-272743-uVbJku4E1C5A-.R"},"type":"RNumber","content":{"num":5,"complexNumber":false,"markedAsInt":false}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,35,1,40],"adToks":[],"id":13,"parent":14,"nest":1,"file":"/tmp/tmp-272743-uVbJku4E1C5A-.R","index":0,"role":"el-c"}}],"grouping":[{"type":"RSymbol","location":[1,33,1,33],"content":"{","lexeme":"{","info":{"fullRange":[1,33,1,42],"adToks":[],"id":9,"parent":14,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-272743-uVbJku4E1C5A-.R"}},{"type":"RSymbol","location":[1,42,1,42],"content":"}","lexeme":"}","info":{"fullRange":[1,33,1,42],"adToks":[],"id":10,"parent":14,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-272743-uVbJku4E1C5A-.R"}}],"info":{"adToks":[],"id":14,"parent":15,"nest":1,"file":"/tmp/tmp-272743-uVbJku4E1C5A-.R","index":2,"role":"if-other"}}},{"type":"RForLoop","variable":{"type":"RSymbol","location":[2,5,2,5],"content":"i","lexeme":"i","info":{"adToks":[],"id":16,"parent":31,"role":"for-var","index":0,"nest":1,"file":"/tmp/tmp-272743-uVbJku4E1C5A-.R"}},"vector":{"type":"RBinaryOp","location":[2,11,2,11],"lhs":{"location":[2,10,2,10],"lexeme":"1","info":{"fullRange":[2,10,2,10],"adToks":[],"id":17,"parent":19,"role":"bin-l","index":0,"nest":1,"file":"/tmp/tmp-272743-uVbJku4E1C5A-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"rhs":{"type":"RSymbol","location":[2,12,2,12],"content":"x","lexeme":"x","info":{"fullRange":[2,12,2,12],"adToks":[],"id":18,"parent":19,"role":"bin-r","index":1,"nest":1,"file":"/tmp/tmp-272743-uVbJku4E1C5A-.R"}},"operator":":","lexeme":":","info":{"fullRange":[2,10,2,12],"adToks":[],"id":19,"parent":31,"nest":1,"file":"/tmp/tmp-272743-uVbJku4E1C5A-.R","index":1,"role":"for-vec"}},"body":{"type":"RExpressionList","children":[{"type":"RFunctionCall","named":true,"location":[2,17,2,21],"lexeme":"print","functionName":{"type":"RSymbol","location":[2,17,2,21],"content":"print","lexeme":"print","info":{"fullRange":[2,17,2,24],"adToks":[],"id":22,"parent":25,"role":"call-name","index":0,"nest":1,"file":"/tmp/tmp-272743-uVbJku4E1C5A-.R"}},"arguments":[{"type":"RArgument","location":[2,23,2,23],"lexeme":"x","value":{"type":"RSymbol","location":[2,23,2,23],"content":"x","lexeme":"x","info":{"fullRange":[2,23,2,23],"adToks":[],"id":23,"parent":24,"role":"arg-v","index":0,"nest":1,"file":"/tmp/tmp-272743-uVbJku4E1C5A-.R"}},"info":{"fullRange":[2,23,2,23],"adToks":[],"id":24,"parent":25,"nest":1,"file":"/tmp/tmp-272743-uVbJku4E1C5A-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[2,17,2,24],"adToks":[],"id":25,"parent":30,"nest":1,"file":"/tmp/tmp-272743-uVbJku4E1C5A-.R","index":0,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[2,27,2,31],"lexeme":"print","functionName":{"type":"RSymbol","location":[2,27,2,31],"content":"print","lexeme":"print","info":{"fullRange":[2,27,2,34],"adToks":[],"id":26,"parent":29,"role":"call-name","index":0,"nest":1,"file":"/tmp/tmp-272743-uVbJku4E1C5A-.R"}},"arguments":[{"type":"RArgument","location":[2,33,2,33],"lexeme":"i","value":{"type":"RSymbol","location":[2,33,2,33],"content":"i","lexeme":"i","info":{"fullRange":[2,33,2,33],"adToks":[],"id":27,"parent":28,"role":"arg-v","index":0,"nest":1,"file":"/tmp/tmp-272743-uVbJku4E1C5A-.R"}},"info":{"fullRange":[2,33,2,33],"adToks":[],"id":28,"parent":29,"nest":1,"file":"/tmp/tmp-272743-uVbJku4E1C5A-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[2,27,2,34],"adToks":[],"id":29,"parent":30,"nest":1,"file":"/tmp/tmp-272743-uVbJku4E1C5A-.R","index":1,"role":"el-c"}}],"grouping":[{"type":"RSymbol","location":[2,15,2,15],"content":"{","lexeme":"{","info":{"fullRange":[2,15,2,36],"adToks":[],"id":20,"parent":30,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-272743-uVbJku4E1C5A-.R"}},{"type":"RSymbol","location":[2,36,2,36],"content":"}","lexeme":"}","info":{"fullRange":[2,15,2,36],"adToks":[],"id":21,"parent":30,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-272743-uVbJku4E1C5A-.R"}}],"info":{"adToks":[],"id":30,"parent":31,"nest":1,"file":"/tmp/tmp-272743-uVbJku4E1C5A-.R","index":2,"role":"for-b"}},"lexeme":"for","info":{"fullRange":[2,1,2,36],"adToks":[],"id":31,"parent":32,"nest":1,"file":"/tmp/tmp-272743-uVbJku4E1C5A-.R","index":1,"role":"el-c"},"location":[2,1,2,3]}],"info":{"adToks":[],"id":32,"nest":0,"file":"/tmp/tmp-272743-uVbJku4E1C5A-.R","role":"root","index":0}},"filePath":"/tmp/tmp-272743-uVbJku4E1C5A-.R"}],"info":{"id":33}},".meta":{}},"dataflow":{"unknownReferences":[],"in":[{"nodeId":15,"name":"if","type":2},{"nodeId":0,"name":"unknown","type":1024},{"nodeId":2,"name":">","type":2},{"nodeId":7,"name":"<-","cds":[{"id":15,"when":true}],"type":2},{"nodeId":8,"name":"{","cds":[{"id":15,"when":true}],"type":2},{"nodeId":13,"name":"<-","cds":[{"id":15,"when":false}],"type":2},{"nodeId":14,"name":"{","cds":[{"id":15,"when":false}],"type":2},{"nodeId":31,"name":"for","type":2},{"nodeId":19,"name":":","type":2},{"nodeId":25,"name":"print","type":2},{"nodeId":29,"name":"print","type":2}],"out":[{"nodeId":5,"name":"x","type":4,"definedAt":7,"cds":[{"id":15,"when":true}],"value":[6]},{"nodeId":11,"name":"x","type":4,"definedAt":13,"cds":[{"id":15,"when":false}],"value":[12]},{"nodeId":16,"name":"i","type":1}],"environment":{"level":0,"current":{"id":1508,"parent":"<BuiltInEnvironment>","memory":[["x",[{"nodeId":5,"name":"x","type":4,"definedAt":7,"cds":[{"id":15,"when":true}],"value":[6]},{"nodeId":11,"name":"x","type":4,"definedAt":13,"cds":[{"id":15,"when":false}],"value":[12]}]],["#sink:output",[{"nodeId":15,"name":"#sink:output","type":4,"definedAt":15,"cds":[]},{"nodeId":25,"name":"#sink:output","type":4,"definedAt":25,"cds":[]},{"nodeId":29,"name":"#sink:output","type":4,"definedAt":29,"cds":[]}]],["i",[{"nodeId":16,"name":"i","type":1,"definedAt":31,"value":[19],"iterated":true}]]],"globalEnv":true}},"graph":{"rootVertices":[0,1,2,6,5,7,8,12,11,13,14,15,16,17,18,19,23,25,27,29,30,31],"vertexInformation":[[0,{"tag":"use","id":0}],[1,{"tag":"value","id":1}],[2,{"tag":"fcall","id":2,"name":">","onlyBuiltin":true,"args":[{"nodeId":0,"type":32},{"nodeId":1,"type":32}],"origin":["builtin:d"]}],[6,{"tag":"value","id":6}],[5,{"tag":"vdef","id":5,"cds":[{"id":15,"when":true}],"source":[6]}],[7,{"tag":"fcall","id":7,"name":"<-","onlyBuiltin":true,"cds":[{"id":15,"when":true}],"args":[{"nodeId":5,"type":32},{"nodeId":6,"type":32}],"origin":["builtin:assign"]}],[8,{"tag":"fcall","id":8,"name":"{","onlyBuiltin":true,"cds":[{"id":15,"when":true}],"args":[{"nodeId":7,"type":32}],"origin":["builtin:el"]}],[12,{"tag":"value","id":12}],[11,{"tag":"vdef","id":11,"cds":[{"id":15,"when":false}],"source":[12]}],[13,{"tag":"fcall","id":13,"name":"<-","onlyBuiltin":true,"cds":[{"id":15,"when":false}],"args":[{"nodeId":11,"type":32},{"nodeId":12,"type":32}],"origin":["builtin:assign"]}],[14,{"tag":"fcall","id":14,"name":"{","onlyBuiltin":true,"cds":[{"id":15,"when":false}],"args":[{"nodeId":13,"type":32}],"origin":["builtin:el"]}],[15,{"tag":"fcall","id":15,"name":"if","onlyBuiltin":true,"args":[{"nodeId":2,"type":32},{"nodeId":8,"type":32},{"nodeId":14,"type":32}],"origin":["builtin:ite"]}],[16,{"tag":"vdef","id":16,"source":[19]}],[17,{"tag":"value","id":17}],[18,{"tag":"use","id":18}],[19,{"tag":"fcall","id":19,"name":":","onlyBuiltin":true,"args":[{"nodeId":17,"type":32},{"nodeId":18,"type":32}],"origin":["builtin:d"]}],[23,{"tag":"use","id":23,"cds":[{"id":31,"when":true}]}],[25,{"tag":"fcall","id":25,"name":"print","onlyBuiltin":true,"cds":[{"id":31,"when":true}],"args":[{"nodeId":23,"type":32}],"origin":["builtin:d"]}],[27,{"tag":"use","id":27,"cds":[{"id":31,"when":true}]}],[29,{"tag":"fcall","id":29,"name":"print","onlyBuiltin":true,"cds":[{"id":31,"when":true}],"args":[{"nodeId":27,"type":32}],"origin":["builtin:d"]}],[30,{"tag":"fcall","id":30,"name":"{","onlyBuiltin":true,"cds":[{"id":31,"when":true}],"args":[{"nodeId":25,"type":32},{"nodeId":29,"type":32}],"origin":["builtin:el"]}],[31,{"tag":"fcall","id":31,"name":"for","onlyBuiltin":true,"args":[{"nodeId":16,"type":32},{"nodeId":19,"type":32},{"nodeId":30,"type":32}],"origin":["builtin:fl"]}]],"edgeInformation":[[2,[[0,{"types":65}],[1,{"types":65}],[6,{"types":8192,"cd":{"id":15,"when":true}}],[12,{"types":8192,"cd":{"id":15,"when":false}}],["built-in:>",{"types":5}]]],[0,[[1,{"types":4096}]]],[1,[[2,{"types":4096}]]],[7,[[6,{"types":65}],[5,{"types":72}],["built-in:<-",{"types":5}],[8,{"types":4096}]]],[6,[[5,{"types":4096}]]],[5,[[7,{"types":4098}],[6,{"types":2}]]],[8,[[7,{"types":72}],["built-in:{",{"types":5}],[15,{"types":4096}]]],[15,[[8,{"types":72}],[14,{"types":72}],[2,{"types":65}],["built-in:if",{"types":5}],[17,{"types":4096}]]],[13,[[12,{"types":65}],[11,{"types":72}],["built-in:<-",{"types":5}],[14,{"types":4096}]]],[12,[[11,{"types":4096}]]],[11,[[13,{"types":4098}],[12,{"types":2}]]],[14,[[13,{"types":72}],["built-in:{",{"types":5}],[15,{"types":4096}]]],[19,[[17,{"types":65}],[18,{"types":65}],[16,{"types":4096}],["built-in::",{"types":5}]]],[18,[[5,{"types":1}],[11,{"types":1}],[19,{"types":4096}]]],[17,[[18,{"types":4096}]]],[25,[[23,{"types":73}],["built-in:print",{"types":5}],[27,{"types":4096}]]],[23,[[5,{"types":1}],[11,{"types":1}],[25,{"types":4096}]]],[29,[[27,{"types":73}],["built-in:print",{"types":5}],[30,{"types":4096}]]],[27,[[16,{"types":1}],[29,{"types":4096}]]],[30,[[25,{"types":64}],[29,{"types":72}],["built-in:{",{"types":5}],[16,{"types":4096}]]],[16,[[19,{"types":2}],[31,{"types":8194,"cd":{"id":31,"when":false}}],[23,{"types":8192,"cd":{"id":31,"when":true}}]]],[31,[[16,{"types":64}],[19,{"types":65}],[30,{"types":320}],["built-in:for",{"types":5}]]]],"_unknownSideEffects":[],"_ambientAccess":[[15,{"reads":["#options","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}],[25,{"reads":["#option:digits","#option:width","#option:max.print","#option:digits.secs","#option:useFancyQuotes","#option:scipen","#option:OutDec","#option:*","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}],[29,{"reads":["#options","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}]]},"entryPoint":15,"cfgEntry":0,"exitPoints":[{"type":0,"nodeId":31}],"hooks":[],".meta":{}}}}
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
{"type":"response-file-analysis","format":"compact","id":"1","cfg":"ᯡ࡙䂼ࢀܠ墠⹰ₛ⨢灓䤦栱䀭&℡ᤨ೨‶™堥樲Wؠ㰤䠧〬檧ᅎŢ尵礻ᬅᜲ╌⋈夥峴獊嗳䧊彬⢳ʰfጡ䊐Ōlဢ䲙獑җ㘱瞠傱▊祵ᄨ咸䕍ᖳ䮦嗵㢔ᤉ㛎άᜀג䀢㰠ተ噧0䨫րٔᓺ僪ö⅞ᐭ䬱怫熆㢀⃒*呋བ༲⻱拐挗笧䉬ᙇؠᗢϧ玑ᥙℋ⹌ṧܴ眱䋴  ","results":"ᯡࠣ䄬Ԁ朥ᢠ⹰ڀ■㚑䤦檲ⲐŒ≎ĸó⻀ᬵǸ吠拀ຨ㠠禥Ꮚᐰᨀ㢦瀠‣怫₱⧠ᝪ劭᫺⨡䲂ƴŔƄ¤ȄȠ峀˙憮牲凃㮓✾㸢䉧溔㤦⫋㗈L⨠ጳ౬怪ဣࠠ吡稠䄽ຠበเβ嫹籡㉮唦㴵᱀૦ᗨˈ඲â፼仂⃎晀吮㥳䰚呕睎⽟аⱊᔁ甥⏈兕ਦᬧ䲛敔Ⲱͳ敫玱畖Դ㎿Ⲏ㔊瀍吮❔ٕ垤柺㹃㻲䒦椾†犍倅㦩嬻䛈声←厯⩔ⵖ䏁᭸崹䰸㥍憅䱩玭፿ᯄ偬ₔଠH₶\"晠ȉᘠ᛬φᥒѱ䎆䊺ಠҐüᅰ佩凴穚೬‡剒.䀢⢠㊤ڷ榐▢ɢ䂶ᨾ䭠Y䤪ࡊ૊Я吡癰㵘⍠~ђȠ䂀䬶判堠佐᧲˫Ⓢ૰Ź怠ㆧ冉Ꮠ㱈఺婝ᝯ堋ᆅ墸涡䃰⮞嚃⇽⊘㥬憨⠼࿋䛝徟孊ᠭ桗劃©వ常劓䬂ళ⥢敦३憳᫺㏆簉1䫱䋗淮睗䃘㒅㱛乸ᗄ籪洐灕ⲭ愲ڴૹ瓀㘬̫ᑠ䜇㕢獊ႂᅅ㐡団渹⭢䢨ᬼڢ㝄԰䂀斡䡩悈摹憈ංϡၟ濋い栘捺⃩᤬᫫奦২禞⡋ձ⹉╙⣋䴰ᑚ㵖懸略揸⪚Z瞝梠䀪қ申暘⽋掚൛棧穧洙弯昘羊ရ䮝Ⓕð ℝ⍁⁮ᜦཤՅტ氛⍬ဋᥬዩ央◩礡⑈䕑⥈料Ⅴ卺殰汉朢咫⛚擠ጋ疇ᒡⓕ棩ゎԄ峵ᢢ庛ȡ浈ଘ䡴䌢㉹ᒠ⋓↉ⵟ┠⤻♢搽淡瞟⮴惎᪘嶓榛⽻擛咁ᆉἷ漙瀩ᐤⵢ؄ᡫⲤოᘥ壣ᢇンᾤⳂᶆ䤙ⱷ唎判枟✠〹฻䣊්䝖᝸ᭈӸ嬫⍤ណ殡㹣䧀݊ቚ厕幙✹杚棎枠ນ䫛坏ᷚ皶 ྂ工䫾ᥴҧ宐坚婆᪾泶ႍ൅㲺䍖窰Ӆ⃕ἦ瓮叆儝Ầᤡ劆烓ၦⴂᎅ䣴奧ݰߕ梣優ᚆᾶ外᧤维ࠗ磛捭رჷ䒸ᐛ䊈㒶ၸデ䃨ᜄ䁸ክ㓎媭僞冤熼ឧ䳢ᖄ䣻ᣈⴧᚸ䋩欅ଷ塎䀿Ὡ紗ᖊʾ௏瘐姐ⶈ嬷࢘墵ጴ內勷ᖵ䊰ෑ犢噢縏婴妪囮ƥ䧬䈎㓶秄ଭ嫡ㇷ㒴Ᏼಥ㖦爅の䜕㙦⛉ㆈ䗖ὖᜒᘘ䫯⽵䒸煌罄獌㈘㿴㏅㾬䛕㱬⛘䀈ፈ慏畉尚䦸湩⥌㒅䁡垯۵㑯䛥⹿᧺璢ᡲ㫋啭Ⲻ産ⲉުᱠ⤨ʡ嬠༉璌㻊緍ਟ喅ᰢ䅼䖎ඃ㡜⫋㗇͒ဌЕР暪疀崨䝔掅㒿搙ヷ簹做匠狂娻ɬ簩㒀ᜠ忺㓀㐉ॖ婀㽓䆔ɢ➇ሶ䯩䈮悷ᅡᔥ偶⽃₀柴㕤㙀֡㲾㗆屐水éኅ搒⪡࣠₽㱙㵱劐汆ɸ≵䒝☄␬䒱⛉璦槝༢瀨 ᾤ惀温ᰠĀ娢ࡔ㣅尲ᕂ㈠椰᭧䶷ী⼕'㕨⠨㑐༴ح椽䲣єࢠ㚅潼ñ㔺恡Դ桚тᅣᔿυㄆⱭ߱纈㑖ഡ䐼䳔㏳䭅䆐织⒧ᘼ傢怠১₆䩬ㅙ粀ؠ济∟⊴䢬Ǵ絨䃤˅᪢棐⼠㉥剮ᯀ₅℞琳簨想ᘲ掺㭥ᕈ☧⺫ⴣੑ簂㇤ḥ⍜㌰ؤ㳚X砦ِΩ㨨⥲〃橋䁘勀⠫Ŵ⡫䀨䂸傡㥷᳉䥕Ᏺ㟸嵇䟄尠焾枬㠭撲ṹ楆磴⠄◐熢瓁᭷፠◂ƀ噠ֺ⣻ჰ憐䊋Ἧˤ⠪〤ଈ弪汱જ匐ឥ৊ᕨ䀠㎂歬剰唠ヂ⇀᥅ᢅ䁨▢娩ɲ䛡ှ榴泜ⶨÒ⁅䌶ఔ⣘⽌羿⅏模䃊堫Ĵ恄ᜑᅂ娴̀ź㚐彤尶牍ኰ机⚚㳈ዥ⩅强嘊寉䭴Ǒ 䠠̓浪嗊侁オ摔㈌和娉嫆玽⯅〱劚姂儛㋬੿瓴壕㦤禍Ȣ✶R眨䂏⇠⌸ᔴ䉋䎬⩶䐩繠ᝪ毇樰⥡歪ᇦ優曟櫸䍷⶞ᑢ䞆ው⼌ᵴ┚冡ۅ桋シᕺ⣚䠥围唠彻啀໻᷂䷽ⲙ墴䅚囕ᔪȽါ㘅䎴珄M㗶ͧ坲៎ܭ榍㽷洡啛㯄᭩㱖⥠眊ఠ䢂ޅ㋱႖䱋ᒵ䭉ภ⑖畲㝉₎Ⲽラ౤䁊〨⫓Ⅶ੕ۖ案䪢樥拷ᖸ媋乺஁㝗㮂坂橍乘⽣業䗘厧ࢉ⪻㑕⋅癦溁䡺⿅䙼䏒⫫泓䫖宴㊷夡䚉㻱⢣峳Ͳ圦◃ਵ㢯䶟㘮溍竓䬽;䧘㕻䟆嫍⦔垟剚疈棏淽秳疧奇ᯝ❯ぃ佸㞲嘊䛭䧔㭠䴿崡᥵᯸搮㎛瞆眽糩Ⱕ䬏π噺䛈䜄掖䔂丱傼㜌ἳᵖ淲㐆䊏杗㬖㖓㖰៨䖮潩ൖ嵘ლ䪂泺嵏攞䴦暺窝梳㕖甥㢆䪢穬翰㖍矾䒤㼇湌㟱紺㐚翀ܛ堮䃳価嶤嘓㒄␵搝ㆈ㈲岀఺䀲⽡纋熯ᠳ竳涊䝫⢐♭⤵⴪ᙖ幍戜ᾢ⃑孵偖撚囨੗⤘ㅆ卌渦ᤅ䷍瑌㨌糞暚撍恘嗭箿㳯ᥡ奛渞㦋ᫌᜲ璗䝬伙䁝䗡殥敐瘋埆文㮚࣏㔈ẵ婺傳孅ᠡง㥧暎ᫌ楖泺㝾䎼爇ᴻ坛̫㼝পᚮ樼̜ⷁ儹ל⤽擑ᵫ㒧䓞✂滕㧾噥䯃▹潽潹剹㣨盂⹑惭睺ἷ⤌⏬㩓叛䝷孶矁笳ਖᳫ⺞樏㗋⠝ࣥ欼㘧ࠬ⮵࿶曻丶泍̟奻᡻孤㦦㮐瘻㭌ࣻὥ狎搒ῧ᩼䏋㶖璅䫹㼎翓ഒ嬿⚪㻗ᳳ⠓㐗ட砙瀼ᔐἮ硹ழ岇䫼杠睺焍䕴潍ሇ喉䯁ᘊ罷愖㭴偮㇂栃ㅔ泪㖳睼㨗崛䞟搔繻ᄛ῁灌Ϧ沓䉾ᝩἧ挓渃狮䌀廄棝䗡俫嶜⻸㻫㦜⠨猋禙ີ绝基幋䛙揜㷯㫗坌哷⿊䥺擾啧ⱻ毿矊㤛剝䗣㐞ੀ5ʌ厊㥊挑尌㋋箕墷䷼残杭宍䴴㼅䕟㠽䪜☂⍊妋䊬戏è筒伌䲈笤磝䥜澈¾ᦝ䧼〸䂸壏嚝ⷈ⼾㦇䑬昃᜼婷䤜⟎⭓簇崽ฅ㾆笀㑝凂⩂㦗奔皁ℏ稕䐍吴὚㦙䆼巆ᾖ܇仔箃煮㨾䰽⌋Å碈ぼ䯌ផ礓屽ࠁ䭟ነℝ㏀坞׷䁢⬀烳筿䑜砋圦尋䨜䜆殗离双怉➙١廼⡉úڇ刽瀱睁ᦛ䔣ᠶ䃫㈾ᔢ納䍲᣿哭ᒉ㭢۽䙜␴签⮅ᙢℳ㜷ᨆ䥢ᨀ䍠筏䎢ℇᾎ㡣囃䘳ݼ桷䐠嘃伳竷唽栈䭽ᬿ䛜柂჻竀奩ԉ㍉ڳ塂⨁⣨䜯䕣␂椊梸ⵂ碃僆Յ䖣䴴杚䚈㓢氀彭箵宜紻徖䠏喔朹㽧ؔ㧣怴პߘ◜熏㾏ٟ僼「㜢媻峽⣙䠕倝妀ð䑺ڱ‹福䡤⚣ଷ笸䓁乂ᮀ䣰娸ㅵ箊䣄䟄⒵䚊ჶ簀┬礿⌢䑝䣃਎❪ޢⵜ倴ⶈ䓌⁼技磃殸㞂堺棩磺䬂⪃惍橋䧢߈ᄎ䜬⋍ᤱ焑䞨㙔匽㎉ܗ䫽㶎⤊㩴㚽唴壥礂ㆳᲸ䂹硔㦣Ⲿ唁ᫌⷃ䲿傭穮唂嘳彻ݼ㋳䊹䜡▸㜂渺ᤍ㣾䯣අ礗検➔缴࣠⑊㛼㑋㤧㣊㨣璴杸䟌㔳䢻眴䓦⣣㢹坑䑽屜㒂煈笰Ⲳ搲⣪◨ㅲਲ਼Ⓢ䓴⾂Ჷ佡♔➂ڰ悮؏噼㚵棇✔⩽䲸᣾ݚⱳ⼶㎖穨♲㌿璡穈㑒璲Ὂ暷䄃欳咶敔㒓笶壽➌㽲✼䝓䕫䌂岷Ⳣ匒⟃֌洒晜⻳䈱洜◜㷲㸹瓷笜⁃缹㞄砦∬₴ᬭ慰␠'劤柀曶ॵବ熅恉ॱ䫻ᘻ捃ਈ૤穆൅榘ૃ⪅⻶䙤ൄ岚䡕䜄෬奦叹⨉爜䯛呈榪㞼槆塇ֺ䶇㬅㡓养䤴缥睅䦭䤸切ፍ帲ິ䥘篶㆗䩴䋧ᑔ嫊༢疇䝛ऻઍ㸷❍ℬ䧯ᴄ䵄☆乼淆坚榻䶐厇૯↪⯂严䙇⼕ㄔ䰉籍统吨栛筐Ɩ瘬堅ݙ渨䰯⒄Ӛᤳ䴢瀴⃞䗹ౄ䒙惟ᆬ㋬爴獏庈⾸居㣗䖃䥐紇柠戔ਪ燇᝻䨐畲䩚睁帧亘搵䑒ㆽ瘌欵೚䤸ⷄ䖶䁹ㅅ䷢䤷㕓ㅁ⪲硶杒ᔩ⹘璷❶▹㗌夷汉燇炔䘙ى幮⧋ᯅ㓌祚⼘羧瓚禌⠿Ѕ䀬ਙ䣂\"䥆弙ᝤ纁㐁ᠵ歏ƍ䨤妩ݎ᷇⫤᮱㝉ቧ䬰幩ᑉ祰ራᶵ⋮慸䩇晹㌮喙⭫Ṿ棎炌⫈変盌ẚ䮼奉༖Ꮧ㲄᪥Ꮜ࿙䬈Ḇ先ᖑ૔Ữዌ䦅㍡廩䋍⾰厎妁⛏Ნ䮒梵ᛏ岕୵朕Ⓤ涇䊚娑㻊穠機怩翏㆏粣ᄡ罍⪅䩃’ᭌƗ島待疬浧櫀叕瓯䆞櫙ⶹ繷䩠父倵㯏䍶换嚉㆏ͺ᪾峵╎⯞玈婉争▗㎸尕㥭庐嫮壕吷敼᪅兙⢎冄嬨妕䘨䭹⮱奎竌屦珱峍់㕻㎣ⲵʈ㾡嶩写Ὢ广剉剕ੇ羳珡ሠ䧉刬毾⥖桩厗玧ᆕڍⶣ䭶帥痏㍰㸑光溉嶾殃濭⽌஖嫈ቍ㪌ե⬐崭䗫ឝ殅幥柍㕰劽匑揪癳૲勥㿎ᶅᬡ妥礎煡娳ᒍ㗉᭭櫢囡熊污୲旞㫉塣⬌ᅥ筪掋歽囅㱨榗⭝封绋楹᪏ᕩ৉ᦌ㪡帹㿪❠ரᚩ浫㍠䩙廝俎杦㈰徽柖祰宫寍冏ཬ孪匭欈依嫨價岌掜⩽埩㲍⭡ዞ叹༊歡篰姥匏歬犋岍⅊乿篅幅䫊ᱸ⪍嶁榗佭剱唍܈噦᫽妽䵊澙珝Ḛ㾌ᥠ㮬吽偩ݤ毪ⰸ䪶咴Ɗ⃬猴㒵䕺⦴≤瓋咀⯲砡⏀摐⛤Ļವ䖝䕒ᔡX汴૔ே䲠甶③咣ᣊ擌⛃⣋壖撂⟒㽀Ძ®⾂Ꮆ沝敎ⶒ嵷夃摍ഒ⠡玻撅ⴽ࿩䉩㫐彭㐏㮥窠垅㣯➖Џ嗭ᡎኔ㴙弾̎൧窰䀃耉羅㮎帝᰺橧⎠㫝㣎⦃㩠㕣⠸䪊⪞孉䒺斒✛垵吸Ċ㩧勅ⰼ擵樱匁ⰸჵ厨ヅ禉湡⟺㥣㘊⚋吉༑济㖮筏ᡕ羊睨毉刹弍斘⮶墡ᔎ彸➏冽ኹ♡Ζ嬳㴏䔋笫傣㽋䝲智㣡怊垖ݺ㭽岸䄈ࠚ㓍⊺೶⋀噳榨斓ۊ㭭ᒹℌᬧ喳⋎桦ݭ噵ஹ噵暱卝ᒋ䦗✽匓粼⭢犻弍Ꮼ፷婆㉭师ᦙᮆ㋣䇓ඛړ⫃姎䷏䝟岣垔㍪殹墱唉徟竱㏓≫洆㈮偍䪸䶀猶㝡ࡸᲐ䮺㑥⁸㵣嬅塓⑿瑠東㦽圊䪛㭕嗫䐽糭⠞㪳ᅺ⺨ᛏ婝⦏狤䯑嶍᡽孼笠ポ笎⽳♅㖮樼潧捑㴞決䳾窵㾙离ᦏᝯ峖᩽⳽ᛏ埖䙻ஓᚒᴳ㙾㾁枪Დ㳮⫹朙㱋宺䋸笃㦍卿嚂簙ᆋƮ㶓㨸兑疈⫥❒巫㼽⫨᯵㮓琾櫾ޕ㒻䡼愕杚㪭硹岂ួ妻庹⮄⚡晓廊拯娸㵓☿挈⍦幕ቹt㫠ὕ䩻紕៯哭䰈㥺㭖ㄳ憺䔎暙弅κⅱ晽㇥ᕿ᳭㘥㺳䓸宍㛂噋㬏㜋㟅㋻泼絧柲姽砉糬㜶橻ᮾ⛣❡㏋王ͦ均墋୭䋽孨嚋⯿ჾ劅㉳ᨻ嬖笽㰍ǻ挓眯國拸ỵ䯝㮦㖿竦暹㭋惿⻮㰖㡱乼᜔㙯尙䁿䛽㙒㢛絹擺㜎ᘣ㛺嫽矾㞻犻皗暫㵛ዹ照盯㗋崩㈍཯㿥᩟惱在㛙珼㖃༾㲫囨㴑❛㈍塛儉ᮑ㿝⣿庋ܿၙဤ䉤皃僓᳍䛦༇㭫׽Ӯᑐឧ涸ላᙗ㮽ቘ⓹཮ㅧԌ᭦圥㶓㵼䕣࿭㳧᯻攕嘼箻㜌燷暧㏧檺ⴛ砜痉⅘ǰ囤翋῾佰ྭ㑣ᓹ瓵噀獥寻⋬࿦ㄋ㻽㻃ڰ瑽懽∏࿰碽₿仨❹宧䃿懫䫳ᑧ癹㽤㞗㪕㣟᧿矈瘫哚ง瞄炞箾溄國㔧啝ᓧཞ㔛櫝䘞瞡忧䓞̄ᯟ㕻忾稙㘳㕍ۻ䌎⸱㨷˚⨔滢罗ዙ盹〈ㅷ䑞樏䮡ះ≸᧻玬球搈笅ະ拓ⱝ笂瘣㹝⃸瘌஼籧佉漛众㬛㿜᩺☭㩗緟฀⿠熻პ⨋查ᝋ濊⸜ڔ眯佟睽⚧嘛䫼⍩盦皛ೞ儴仚㪗替Ḇὀ瑷᭽ഉ犩寻ߝ窀瞰砹⡗㫹佝䀗䱜箰Ẍ耎筟䷫᝼夯滟ۥኂ繧忚秵ཎㅇ櫻◠⼾妛糝㏪៹縷ᠸ歡㟘竏ᆙ๠ᙕ‛戉淨俉窯媝渆⺄尧፽ǩࠄ烍⥾㴈⻸痻⺟嬎䪽㗇㻙᷐㨬絕㉿修倳⽼姯埌狷孛Ż⹭礝床漁櫿勗䮘⟹㝕粯㽛刎幏㕗䩈ᗮᨣ瘯原曷๵爇㖝Ꮽ弱瞏ઞৠ杤獯煝᠔ᛒ絇嬍ძ㚋疻拝嬉⽣炧杽䏵᪥皧䇜Ӣ̡窿ٽ㘈Ὼ紥䉚㽼⟗㯷稙睵念箏懚啳幕皛璘ᰐ〝綯໽⻺孂灯ङ狩绻籿䅞清Ṉ㯿枟矢罃尹璍䦾孩䢈㟅溴⨧曇㔝ፕ俼ὃ籧㙅宬ㄈ⏋ྴ瘣㪫擊\\጗⿽㎔籖勹噾䝛昅殸㘧筋恏ஜ‒翨笡絏獟䴾㶙Ⰴ庽纥㧷淟Ќ灓㿩㽗汖睏䥎‛㰇哟繷稠ᦋℝ漖旦✮䕧熇嶡嬘‍㮳绐׽损㾌琐寵步紊癿䥞䛙ⴌ殦纤ޤ憱᚜⇐⯢䃜絃㆛忎㗛〷拐⩺稍湀紼Ⱙ篯卥᱇猀ㆎ䟺ਇゑ繥秊恇㾝䦔᷵惆ɽ璗堡√ᨅ瞾⸰ߐᔠ䝵傒俽℘͔ౠ㭡埚ঊᶤ಼ᯖָ൨畁Ⲫ≁೺┱品坱ಉᇟ␽ᇀ䭃ࣨᙄᣡ㱰䡠᝱嘤㽀∨ㅖ䚤ኸ䙰捨歀瑘捍䥝͑径䎰⴬㤯〺ᇸ愒⎬着ⱉ爴䧼㖙̡੹〰䟅泩橫暿㓝ᨑၜ༸䴵瓀⤊樧ਊ澽Ǯѐ᷏ᾝ測埳悹嵫玻啡ט怏炏ƚࠐၝᑢ愮ࡅᝒ粕狴亾◪櫁瞮⸩ֽ泀礜埑䁝୺ෝ嘇勎柘Ǆ㻜㺚櫮梀䪝䘨၀烍籌෿䝞坘戃䢝䈐窿懿㨝⼓Ᏻ弩嵳㈫䨆⎚㠲㟗ƪ夿漟ぢঔࡋ㞀夺ㆨ㉁⩧䜄e䉀ҽ攨獜ガ䁇惔䍙烥丮狙稅⮩曙۩澰棹ⓒ緮㕭䈼໸☪嶧瀳䏉䇫宸ᒐ伜亗ၟ㼻˞૸㊱✥᥋㢀刖䞄戀捃䣒⡊瞘⌑疡嶱㉥ȷ囗ᇠ䜒ᵞ㽂㸔え⤈䋣ඨ㩡戙ᮎx约碚ᴠ攜犬≇佭Ღ剠㛎学ᐆ្㺋笂ᒈ繂㡷埻Ὥ汩౟俱书ㄳ摨䄫䦨᠐䏢䁒㱚箛絝࿏䶱玛ᰉ㢍Łڍ愭ὂ༓翼ᤇ⊪儴ⷾ灤搲ᾫㄷ㣪᎗㩣崗巣ᢹ䱎ฟฎ畤ᑂX百ᩮ揈䕃㦩恜⾘䔖ॐ㣑ᖪ䬹ゅ凙窱數弢窯᝺畩ɧࢪ䗱䞥崷瞧Ǫ֚ᣥ㳌冖ⷥ⤒≩痉州凤ܲ౰燂ݞᄘ孭ၮ䙒㣸拠ྰ⩱䔥朶碍溫䒈ᤗᚣ嶨⿼ᅛ挍࿴㡆ᚊ伷㏁憏׫槷Ἕ垫㧶礏䐏ৎ䉁㙩就⿓㈏䛭沏ᧃᶪ㟵㤟⍥听㼁䣋䈲灳ভ䜀恈䔃咡⹤ޚ⌲࡬㥁呅庄࿜儺㤂榸心䠨᧨朽扬瘷塁ⱦ堇䂁㈌炣扸眜斩㧺ཪ抐丂⪶嫦İ汤㈝磿撰卂䦭⑓䓟ʘऄ㼩倚䈿喰䦮䒩ᤄ穼侫䅒⓹畁ল㨱⯚愺措ㇽ墁ᦰ嘳央奝ࣽኋ࣓嬱˧ࢷ䒉त䖺Ẅ呜᳑党攊拟叒ㆩ婤༁ᒞ幎➘ᜨ䞃ṭ穔咿Ꭰ付どf⪲ɫ熃䓲ᘨ硲Ⴍ䡏⽄ኂ亴⇉ຘኲྲ⥪䛂᷽ڳ侴緻┏屑ཊ㍉͇༸㒑䦻窹ᡨ䗂周噊䂢粈௲⋉揹渰sㆳ㣮ᢸ䊳㤑繟཯䏜䯂⵲滇₹嗇⦇╚Ᏼ䰲Ⲳ䡞Ԙ䋂䲴㒉ᑇ䚻ᒄ椪䝂ᔗҜ業㕙㍃扱ᅜ㝉ഛ犾⊉ƴ✲ᦄ懲i奆㭳剦爤⁩埦墱䟜䧀撙ሐ垳㑩晍哟ቚ䰼㠞編Ჺʁ挂⟳朰栢㕩൚彑匂䢺㡞ࢇ᜿枱槊䕧洙ಜ媯ዧ睾搔䡔⣩惐䲾㱹䦷䠍᦬秣䋬Ŋ烺㉋吪⫉春弲⚋䧗⚖⾔係嶩煌唄ธ䣚⺹灄ᦻ穴ঈᬙ栔䃲厫䙋䳖̭䭆⴩ץ⚿ζ↊⛅ᶸ滂ѭ恃㓙㏇恶⃊௥ाⲊ娙箃ᆌ湒䆫噌浀厹䮬㖡瓺䦻暋ᅭ▻Ọ乒粕籘ᒻ㈻┬ㆹއ檏䚓娈殪ᠬ粂ਪ㉅ᄗ嘇൬㵮⑦ּ呱ẋ䘄አ䛃懴䝩㔍⋅䥚ⶉ妄犴Ȿ⥛␵᳌䙓䕭ቅ唇刯ຆ⧹䬇䨏⺆㥬㪛Ꮌ祓㾭㿩甊㌛௒⋖㫥⟋嚄㇐⚪Ử嶒爮嵄ಽ珝䮎⸡㾇ኰ๯ॐ敏ᓕ㱒჆懫㔃⊅畦㤁價ⴳ㲂禧栖ᖍ੝䱪ፊ瓖ᐑ䶘ㅩ根㢽௙姐敻ᴢ炂旨䅞壕猉༼ⶹᣤƻ㹼ԩ⡀幉㨳㻬⩅ई㏷ఎ␌䊧㢂⢟ۃၴቃݩ唨梤ペ䏄㒈㢄礻ض桪䚰䪔ែརେ瑙㉙బ㚉ᡥ冤沂琤愶ᥬ᠂㲫ń㱹捥䏮ₑ䖁ឲ㴩燋僾ᬯዔ液揪ᅞ䭄㊨ॽ儥ⴊ枻ຜ祶⛀娜囓ྪ叼璬୥㙆㜞清䡼㙤⺛晝ᕬ炓㹨䃄紛᎐⻊❹细殽ኑԦ柚ᒌ爄ᑈ୕⒵戫䤞㰥䑫猸㉤禟斾ᔼ勒㇨奞拌㏛䱎㻎殇㖿䆋榮擵᧜䊼ᾮ㝒ͽ爾䳆Ⱕ₴榲ঝ庖曇ẜ䒣⳪䓊⓯㸋侖⭙✄ቱ庳礹ӟፔ䴫㷨᧼㘩㌃睪㖉ۛ嚰䚆樒枍ᣌ滲搩⭘動㈳䶦∥嘅屺ቬԬ䗤刘宲ⷬÁ彟戢ࠦ兙⌆穿牧榱៕ረ桲埬Ⴣ䴁䬏休⎩䠇䆲剸㺏旄吼缂忪擌᲼䭖〞ⲩ欴⢱޵焧␼婲叫敏㣒ʢ㉊⩊姩㥅䙵皂ᕆ斻淤䆒ᣏⷸ崔狚⥮㰶搅㪳⪫夨⚓‒絲࿮壉ኰ⨰ଥ㬹秆䏍屡䗛䒯ᆴ櫫揯ᣒ㴄㏇䷙ド厧ⴰ㺛◮ᚿᝪ犒睕㋊猑䰏㏮ⲵ䎵᱾䅹斸ᖂ乼緓❉ᝓ狷௞〚㠅墵㱿ॱᘄᔛᲲ桋⥍狂ીጁ亥㶅焆捏ժ᧤唠喀䠪╬㣃ኵ⨹Ⱶ㕵ሷ䂎沏䄴杕᰺䋊竍ᫀ檬⒭⨉㫅⬅⩸斔╣᝺坴䍪᫊畲㋤叆⻁⤡娶㒱墐啋ᓏ晊忍㥊佛㊹猪⩊⟎኶ȱ▃䇿▤劊畋㕋⫒崿੻充㇞ᐷ䥶䅠䅊嚤劒埲潮盂櫆⪨⸺㿕ឦű散啼堛ᴊ楫楈⫆ⳓଋ⮥⽅㢋⎷婼种嗂建凪磬曜᪬玷ⵁ㖕㯅籲楼㖃圊党慓䧌ॻ包⭟⨚ⵕ⳶ٹ઎㔤嗒塚䓫䃈睅዁㎙⽍↉䫷౴予嘛圣旒繪㭏⍎挓氃佥⬕僶㺶乷㖗噦塳ୃ䵍᭛⫼᯿⫅⢭᩵杸⎌痳呩ᶺ瀺䯉ᇋྈ櫡倆⎕堅㝸࡮疰埚喴癫拏囒⫦毅ⷑ⣅汖永祾ඟ垂哬洺総㇍处抃】㗅磶Ӹ䶏㗥⮀倦渊懎ᷦዖ᭎⾂ⲭ⁷㣵ͳ啐㞎圦梕拪དྷⳤ᭵㏽⧎塴⎶䎑甥ᚾ喦勜់䧉挃䨨榙▩堷䳲嶅䶞嗼応恪㪈绗ૐዐ⯖ⴙ瓷垺Ҁറ┭ᆛ࣪寭嫝䬛⪫ⳁ㈹汇徺疆娎㔸ᨆ矊䟈♤竽䫯⠫✭䯷˽㵿⤿ᘂ嬈摺࿎䗉竸娢⮉⅍ᩖᣵ濂丁ᜪᇶ䣄䂉旎❵᮹ଜ㹉歗匽ͷ㨜㑙巫ᨣϬે┙᪋⥣⩾۷僴浿䷲㝕孆瞔᷏兜ⵆ᫢潙➲秗⹴榍旨᠞ᕦ戓㪎⧟⛴実⩫▹⣧杲掌涀㣺廊巋⼴狆朎⬘此⋍榆㉼፬ᗂ㘾咖侺ᢎ⋏㊹᪍෽㷍纶㫱煤ⷀ瑹壖䚺⿏杇⪯嬲櫥⪕慅滻橾ᷳ㞅嵘系൏㙫䜅዁泽⻭痕晸£ץܐ浰獣ɖ㒸⎖䥍āヮ≣㡰᥏֣ш捂悪ᩃ㹤⋙䣤Ⰸ⦄㴻时太嶒ᚸ毒ⓢ噖䱕⋙䋮⃱╦⏰㑳兺憚ᑁ峒䦫䢈秙໏᪝⪵♍᥷ⰺƖ䶎咥弒冺⪉痒殐᭕ⶭ㲽矔፵➞嗩㘺嶢婻礏緒紆᪆溇そ剔䧾杺ㅫ䛍孔峭㨩ۑ漊宽淋㔽竖糸殟䶇ӕ吶纚羋ۓ加窩澡㈕弴۵卻疴璭卲矻㓊䃊Ấ窐⬪⠽ᔖ᯻殚㷍晡勖涺残≃㚲ⰶ⺓⦅㷔శ奯禨摪如槃኎㛖⫏㯻槧㼭㾗毱庝畡睗呚琊ᒍໂ亨筛櫎⁉䳗緷睩䵙喹剞樚綈䏝㫮㮘漇㘽㴗矰⽮ᅕ㝄⬎䒻漊䧅嬓寑氳㟽᯵࿿䖃㦀㖿去⮛⿎忘㛚㯃業⃭志⧼㍸准㜅办䬽䈌ᛂ㻌竇槯₶㕥桼½嵫瘆᢮柋䀹Ż曲篱楘㏽⃵石Ďᴠ瑑嗾䈧䡨˃缓筰ᬯ㗍༖ぞ窝ᥪ圗咺俲爌㏐㔁笓⠽㤣ᆻ䡙䉬敹䠟寡榪伈ễ滚媑ႋ㌭㏖⯱㭮婕疂坾絊ซ⢉廱ٰᶛ∅䯗䝻㾚稗畭咞下倍㇈䆶㨫⩲㍝洮䭾劌緈։Ꮦ狳眊⇟㛣ݰ洠礍⸖仹ą䏰ഛ埡抛刾ᇕẮ᯴淮㑝䩖⑓㾎⎔㛽庶帪彊⟉仗㎨ᡈ緩⭔㧹ᾔᷟ痭ᜮ椓>效庰٬Გ䎣怷⢰店嶵㞄ぞ䴋Ⱦ痍纲ٔᾃ壃Ⱇ䏱䃵⌱មヮ澦厏碘༏㲢ἧㅅ〖婕枔經♤㇈拲ㄺᣎᇗᨱ楿ㄴ怄凾፪␀ྏ嗡䣦㰺撀级簀Ẹ燣ᘉ䟲筶喫ິ㳑粚㔌῞懇稨ᦟぃ粭娌焆䏫㑰㛱燧㨋慍嚣ܫ橐磝䞭凲㮙㴶෪弶䟦ઋ墒㫐̊⸗墽乗䣺╰Ᏽ疴㋑磼款็嫏嬜᪤恃㧖慐宕Ꮽ຤㵔硧⥭Დ㣇ᩎᦓ⬃䱶ᡛ㣦ಋ疩凞抅伻⒇㼎߰Ṅ盝僖ᥝ㾯揀㖣塶䮛⸼撓⳯学漏㺭犬㕕䭪䐕๝就媣䗊僊೽۱᧐橳嫵቟棽竉ဂ㺱慆䎋⪖懺㭕᪒㭳䐯獷士䎠䷝尩寋䚺矙䦪獹ᥔ綳氆ࡕ擬挴᪰㈱箓ܹ翅ਊݥ䲓㴡䖶〰â⎸俚㉾榦昏ᢇ槽筵ᬸ球᪯䵜㽭吁䲧姆娦䬹䚒ấڄᷖ⹣ᱵ灑㔒䏎晁ჱ屇缻⻘囧⮱ᫀ曎㴯絚瓡減ٶけ幆㖾⪍爚栁沌綃࡭ќځᖚ䶨ら糊₼㿞ᦩ䘤ᣭ㎃๯㙛ኈ㍴临㹞扆愼㪂ᇾ㭢᠇⫄☷橮⢈嶵ߐ嫤㋛匋璧䌐৕櫑ฒ攸㑣࿊嶺ᯋ岂⺭穑㑙剘᜕漸⃽┵ෲ兠Ⓠ界ᄃך乖ⱕ捵䉜㟀紳溬䓵䓿⏋亚㣉矇᮸㣝熦晩Ḽ簃綇卑ᴏፑ㚾㑩准㶻槒秅ٖὕ㛃⭭䝚洑猰㛞ぉ簇Ǩ⺕䗒暠Ḉ疣撮煕瓦珏ད㷙坧檾坂㛍❘帘橕柬Ő壴㐔侾㒞昇ڍঅ䧠㮳滔箳嚔唇攖㍨䴼㝙戕䊸儾㻑✷泂祫Ậ棖勧古ډㆮ卺᤻ẑ㧾杊ᴤ粳燮㼳挟⶜⸚ぅ枦璮গǞ竭ᠹ⻃䥏㥔筻ᵏ䳔㨅溇幼௹槲枷殔焍ᱯ塞峴⬵眚㩑伆汸ᦑᧉ䞬姴樓⚮磙೻䏶౒㢵壻Ⓒ⧜㛡窼婊殫ṭ䳕ᳶ䎒ⶵ嚲澶ᚠૃ牸䘸ᱜ⏵嘔㙼ヽ଱ⱑ㗅悊宺皉■柡᭄懣㻍⋹ᳺ⭣⸺㯸沆砋㳋熨☿櫸畣寍繚䬇緳䴑叁窳ᴹ૘ᘊᙋᲊ櫓䆬ͼᣮ䰇ⲕ㿅尧箹ژ⇄ࠁᾸ揓भⳝ泶⯋ෝ㐁䟷㞹⚚৔晬嶸紻⳯ᾰ瓪毐㚞㧖瑧᭼岛㖽䎷᥂㈻㗮⋙愉殐潦㆕徚ॼ㿀税㐏䳬椥䟎拙䬓㍙⿨㟆柶瞾綑秛圞忸总瀕ǐ勭Ⱊ൱㒮桶碄䝃☃噺塄滓碍瓙㫲᯷Ⳗ㌅淇漬掄刌㝅娬瘅夭⛙ᣭ猬疝㴅峷⹹揿病噫⾲縙㗎彁⋫卛ⵐ㟕埋㑿㎞䘞婝漆淕ތᇞ㛳㍮澥冒島╻㦐㖫ឦ婩咋௯燖ጓ㎒漳㧩䡚擼㒆狥垄堮暻淴䇝⵽⯌汸嚀䋆燸䂉䗤矼ᨪ敛㷮ⷔᛧ妈濽㿉磗籾㶐●完巪矓垏䓚ᳫᗛཀྵォ祶澿垇人߃盻ㆻ煯᧘⊂⌭⿪㚁凗㖹⪔淰㜛怀秓䈎䙰⮈寖涳徍侖刻➈₷㘥忒权ˌⓘ弑⭖湣厹竗斌⦙᷅是奼晛⏌㯒磢㮡㝟㭵罗ƻඊ渏㚍弔㚳䭏悝㋤Ᏻ泫㛩兖㽉录绪直栺棍羏⧒䩰㮔沲恜梖࡟ޚ⧄Ӄ嬪焋⬷ₔ唖䯽沭㗍扗⧾℆縜宕῞紧ᇶん懮᭲洷㖝気甉䤒榥眞⪲缛<⫔Șᕀᶻ㘣禇߻㞘緎㞁弁罛帾⿐䳻尋昨署罷嗸㶗᷇囙ಾ擳尾ݗ䬞΅濾㴴烖䞹⤀燕༥ề玛㺔⢡⤠嶜᨞㉎䭩x䯘א璆刉ఫ妔⃕ᆊநç挥固㩀棹桍ರ堸㥇↥Ⱨ∍䒃ш喥暱ᙖ壯ؕਸ਼ੂ悫᜸䀦燙௥与᜵䭗恛㎈縊景嬎渧ऽ租ଛ௨漕㣍濶୽夎淚⛐㲱癧Ⱟ㽰ᳲ䵩倐牙獊䩛羍姒ދ峁枵܎㒑㼖䝊⼋㓛+۸ᤕ૊竆䀉料␾ג䜁珣潋ㄹ嶮ዸ侗ෆ⟄㭑笓೔࢙㕱ݐ什结敖半洆ຳ䚈㵠㿫Ḏ˖໻❚ᱠ秳瑖⣋䝊戃ེ㬍␛↾㱲⇪⮃ắ㔓礖๝㴛羗眦㳖瓛䈾卑⻯氏璯㋍䔯▊儃⏭㝱㴮㦣啍痖惴ᯭ⺼璫綮筘ഋ嘓༉೑犳✬榘秤栂᳂礍爯乘ⴋ弄柩㥆犷ᆾ䳖⇿宻ῲ緓䜖ּ淃㗣஗帎羇჌⇟׷ᝣ඼粫䰍⣛㵝஡瞎㬑漛㦯 ᗾ㭶彪硽煎坼䶀ⷯ㞆嫥歛徎榑嘇㥵ⴈᓫ旯篽䌃叝໚㼅羅玽窚ȟ᜶澚玕䫏擻ଝ姧睆㱭悷⤾㶒䷿涓氰吓䕎㬾宀௛♪椭皅䂾䏀朞坰屐猫䇮⛙䜁௬㫀ẙ歧擽ᚑ挆᝴巇儓嚏᠌䬍殷倓䀌罋搽䦚ⷲ堅庇䀝澮毸㌅櫽亻婕簻崼䴾滫㸑游篳哎䧚崀⯯亥㿕梛ワ៑䜖㞃廍涣旗㋜ᦏ劧᠇她搭瓼㍔痵㝓䶙㭻从ⓗᲒல晬㳽杻㛼瞟则坜徖矫䨏潻嬘㏴㞤㼝戛凾嶟㸔杒応粊惎ᅍ企㫋⮨㰽櫛柔毚弒毋崌縻爏ᇝ㜛㰃乘㲂殧䏿䞓渜༤湁灛栏⑙夗ஷ⾙㰂㇧㣬焗㌁ᬾ濫㘍噎㻼㿼䠞✋嫃筷㘹㟟∈ྫྷ῵㜫箎曙䎂毡ḽ氁磛ᦼ⍶娕矮廾熧憜Ʈਕ疢漛㼳繧斾᝷稟坫廋㠣羯ೝ᥯㶶⽃妀綷畍᫙朔ထ幺禧䒎㛞崟寢㯄筡碕箵甗禫歾ຩ獝泗彜ሗ珲㙨縃沯爿Ν侟矪㶫ᑹ䌚₞㌛糛䞅ᢘ瓷⃜甓Оថ㷂牫檎⡙㨒寔Ṑ㣓礉⭞ট碍侦㳮瓓濏㿼⼝埵๷㫵瀝᩟夗␑圬㱂哧䧶ߘ✈箹幂絝笛௾濕㷨䞑㷥况䔎䚛ʐ寁晖缞照࿿ᄝ㈎《山烇擿⃛圃䎀付㔩桽示塾᝸䛐⿀ἳ咭ग़ಲה៰ཀྵ栢຦晠䌏⇙Ṩ屎䋛ࠣЀ氳൐嶩࿨昢烛ㆹ嵕ᷬᱥ皪⾚ᑇ秡㮸〜片㘷⊗㰶煼ᑄ烰副ㄞౄƔ介悧筇䑌璇䨍ὶᆔ⧒㲪Уᔙゅઆୱ㺁䉏㈗⧴Ⓞ⼈匈⪹䵚囝犂⡾伢崐絢⌯㨲璩困佢⺁䳃ᜤ匵栫׬ɠ ⤽†ኢ•恄̠૰⪱倬❎〸ɝ䬺͈泃樶ԡ煟⁌ᩜ᫡㬓決漬❕瑻剷䩝∔␘往稳矏枍➛㗫⼤㴯啇癿壛⬈ᯛ御㾈申⽝欇᠐╤㉋糏持⬙皝⾦ࣕ群㝿檳用㟩徆绾䦏痟㜟樾澩Ľ竪׿ٱ帑䀧忌军炷痧㮽㼓㟄Ἆ㧻硟㷞۾櫾㝧㱴㤷綾Ὑᜃ្渿᫛瑷懼㚒倆址帧☫䛂$ᅚ䵏殺㨷䰑ż绉䏍ൿ㤰㘘慀ࣅ絼⟏䖞ܝ瀔瀓㾋绬ở䜟ᰜ短഍纗羲ྟኽ眀㞭条縮屰硳㌶枫䄏Ԟ汝綘ᴔ羋䏭箳佌幜㴳稑癯潇啟Ẇ秭厙Ţ栁楧ᾥ硜纵䀫笷቏槏嬟ᩌ㌝笘‗媤翦徵彷纩儍硛燔ԏ䋸᠞戡漛崢砇琻澦奺Ἃ㱮竘獭擟咝ଞ㍝梙耔勉ᷥᚯ㴷໓泼㩊睎惛䙏᣾旽ᒘἔ瀄篤䬠^⪾獉㠥ྲঢ㿥⾼ᒓ纔ᆫ箰೮䥠㼟㚡娢᜛栩專恁忓ÈÌͻ磾Āᇿ䮠瀞稘ᚠ⾡樫ᰭ䑈₉⃡ɸȂ䎫䂀ㅕㆡ紝☦ఐ态ぉᑑ£⑐Gۣͮର㣙ഘਣ㠛䰔ᰋず忝䃚繮Ͽ磐এ滠㎠柞Ḣ經ෲⰏ琸ႈℐ䇭岺禚瀯汀⢟㪦〢ᶙ䒕瀶⥪₄羑圞絮竧熺扗䷏⦾´ø㴓⼍䁒屄₾曱ʨ҄ࡔ䩠⬟≡沢疱瀓搷ぅ翃䂯桬ʻ窴ട欏叠倞漝㸤䀧砹䀬䁝℉₁˪⧬๎⃐ⴟᱡ猢搥嘭暨䵥႕梔䄿ʛᦄૐᎰ⪠繡栜ล怑㠶灜偷䃪䇑䇮ކ׈ᶐ⑀淡䚢檘㤗瞂毸⮷䆁纽ɣ簍眿揷婠䲚ῴ硚ᚐ䨎燡ⶨ䃵⻈ʄ姏燍智䮟✂洢簚䬑㔈妡灡則䅩ϻ烌ॏ滐゠⛡Νಧ㘭ȼ⡜ࡹ℃䄵ϘӢୄ⠀㙨ᗡ₣ࢥ渨拆摝弧Ⴥ䅼䐂לऔ২㰪១㒣伦㈬汫摚_ს℥ʖ֢ࡘᬀⱰ实Ꭳ帥丮䨲兾࢜傦䇝͛⠨௓旧婏ʞý㊛䚗ᨉ၇炡ᄌٟ㖩ߪ爻楇俷㟁坜瓚椮Ύ巶⿀ℌ繦Ȩڿ直ᢡ᮰斡ᶝ¤氩倶㑘⡾愇ƶ䉁ުત᥈㞠䳁¢ࢤ崪⨸䱏ヅ㻉䋵ޡ⃬ἐ⻐䛸嵢㝡匮◤㑎䩎₡⇙䉡Դࡌተ⫰凡᭢ኤ簨㨷љ簵ツ⇎䏎楃搰ὀⷀ䠡毝╻䳐ਆ࿲法侄幐·簔୛惃帗ㄾ搢㊘吳䨁狢㞦羜晥㵣全ϰ᫨㛐憡ෑ⪦縩ေ呕ぶ傾戜䋄Ī਼ᷪა䠞㘢▦个吾㡒炀₰W̵ׁ晴჏䕐䦡㟣䬤㼩爴䉝弧タ䆍䊄ӿ烸៸㠐庁翣笥¯㠽翮桸ࣉ愦䂇ݚ஼ᖖ䂩㯁䀢冘㏓఻寢织⼠懶秀է琸ᑀ㈳᥁礝䠤累ḷ䯦䡡⽇☹籂՞નႤ♀娱曢⡦㌯䷭ぐ濞࣡愬Χڪ଼ሀ⊐緁᱄ᖥ攪䄰呙࢞䃩ሓτ䙌඲Ẹ㹨殁柢Ⴠク樰㒿灶ーᅴɴ䗰ూᠤ㄀瀱燣▦✭椸瑊䑡䤊憛済䠗灜ᆨ㨁⢡ᱼ➹䟔䀿䑀硳瞎圎浢䔾ౠ᳋䊰䚎ㄢጥ嗒䰿㍾䡥࢛ԛ籅᧡๟暄㻨竁垣ᾧ㘔⤽䱙①烗ᆊ∠䒮์Ḅ㐨品㽂ၦ朩䄹俤撃惲兽䊨惖ଜᆄ㜬ᶱ绂⻻㼫愷⩐偣⣂ᆾ≨䛺຤Ṹ㿨嵡䍃玥梫簂桔矘⣶扈ʎ筥ࢠឨ㱟ႁ㦽叚ῶస⫴ぴヵƎ㴜㨧㔓捏䙴ㅱ屑⾥ガ⊨ᩊ呻慅ᄦ綇∞঺ሄ㒐垱ⵂ㹤璭⹇剒Ҕࣃᆯ䉘䒵ࢌᢤ㘈拈矂捧嬭␹汉墉匩兎⋆䞺ऴᑸ㫰偑囂䭧✩ⴴ੐殠Ą兠Ϙ篅ଝ涨㒟ᮚ嵌煦㢮愱᫵傁烧Ṥ㶼硇獜Ἠ岏㪡毣䏒糖纃憬Ꮬ嵯幵҂㦔↷ⵯ倿㹮㢝⪃劕瀉䧫僆䠶㸲ᓕ棫୹Ì㣇㝞ᶰ⤛䪗琂㝺叐徆Ѷ痥磻咷擨⁋᥾⢂䠛ẫ甶䙗ق᢬㈗糋竉෸ᣴ⍨恑剃୧墯ⴳ㭻䒒烶幷⏦֔യ惷䤈籱ᱜ≸栗䀷΅ῄァᇱ䐒穰㚦⣽䅐瑑它ヤ撯䌽ᐱ池ᄇᇮ拑䠆ྖᮬ㍨埑㋢㻧ា㐴屏⛖棹挍㲑֯熂梗冸慁夢狙ኯ渲䩝䱲Êㅙ㷷Ѿ૆滟䵟ก絙侰ᖬᔻɇ咛მ㇣∦䕹ଜូ⾰征䠜ѥ纪㔷䙌岏䣣刚㵬㣧ପᗗ䡧ݡ䳼㟘␪游䯧㢖⭨燉㸐㨠฻櫓咏ゑẃ瞙禩⇯౑瑴碵⅓揓䜇઒ᓜ⪠䬑垂ᚧࢬ䈰♂岜㶆ㅻ∯䕸癿攴㱷㿁㐃佈⎫渵㳤巚⽘熷⍯هल᲼⺰嚡吥㨤➮甾也㤓ᇿ搇䒝໑☔㠰統㞃㍤Ư䴽剜䒛⣹∀捶䓶แὸ゠奱㥂ᕦ傮机ᩞ池ᅇㅻͷ䗰倚᳴㼸失㛃⃧ᚬ甹ٟ䁦梤Ἀ䋀⒪甹撿两樑㄃室␕ᝊ湔瑼Åڗ捎篔੶欢▛㨡∃ᠦ復䰶乆汩Ԏ२扁℟໊ᾼ㑤怩ᲃ䁄䂮䢴婃咕࣎儲⍘ⓞଞᎄ⸈䔩✳ࣂѭ伾ᩑ㲑僞慔Ꮖ䞨佾᩼ↈ禑塣ᑧ঩儼੉⊇༵ৠ͏㧎໮栈⭤汱焂̫ⷧ㜼緤ᓉქľᲡ䫎ডᇂ⋤昁広䏧禫攱㐱䡣炼呯∼♖ຩᇖפ柱᫃綦纪⒱癑䊐ᤆ৒ጜ☥૩ᑢ㻤圩纳摅硯ူᥖ摪ᣬᇁቊ━ఞᎸⲄ倩㧂⁄籮吷ᅟ扢䓿㺞捖䔑෎᎔廘浑仭㳻ᮨ笅扚牠㤓兟渏䝑ൣ攜⌠梎恩⧧循ұԥ璖撼爁ቤ⚬䬱ᢒ↤燩澃恦塯䢿㡃粜ࣲड़ፌ䛌仒ᨐ㎄穉滣ㅆ笪ȸ⹝撒⓯㇉዗䟋ᇈဴ∸嫱䬂Ⅶ㮨匵瑓ʝ擶ᇽˠ▢䨲抷呐䞑ᐳ枛༨猴救籺䄇熍ኜ墔么ෲ⧼⽩▲烥䅪ವ⅄㊋䣤䥐卄⚏दᅪ⌀扉玳䣇Ŭ⊪Ռ悅羞ঀ勂➇ಒᬂ⾄犱γṅ๮碿Ղ䑳僙䤡ኺײ䯾၃啤晁␃ᥤ䎭戴湊k擆㈞拲竿ࢬᆢ㟘滱缃䉦Ɑ䘱囼⒞癉⧡ዱ⑤䡦ᄪ㼴倁䭳橤䮭ኴ慆⊚哹䧴剘♌侭ᤂ⡤傸䞃歆≩抸䵄璄ᓥ⧸揳▘䦊ኒ㵄緉㳳奅⹮圵筶犖㤶ሂಿ嬆炆᠊㽤䐩Ṃ૙枒⠸忴抄⣆䧋絃⚩ज枢⍱ű晢ས崣䚲Մኞ咤䄫掟䗤䳦ᚺ㣘綉⤳㛄塬嘵啟ᩲモ槫ᎅ③䭍ᣊᣴ塉即䍅屮紴╍㱤擘⦉ግ╲侁᫺㆐䟁㲳ᓤ❮匉畁屽ᤓ皅ሧ┌亯括␄䗾Ꮳ⇆Ү猴ᕏ牪㣗煋剱ⓣ੍᎚㰴晉ⷲ曄睯怃穚ੵ哸⥖剟✾俲ዺↄ稉㗲ে୬ಽ㵀≥㓚᧸⏋ⓞ伹ᆺ㊄栩⛲忄䦮䌅⹗ቫᣮ槾ᱧ磒䴮ᩲ❤燱䧩⳥怬᧌ㅎڀಬ分Ꮗⓔ丵ᶂ㛼Ñ㲝ొਗԄ椤侷潩㪺戱䅳畡ͯ徥ᖨփ楚琯䆌柪࿋Ἰ㺆㎺ⅹ䣢橳坸彞᱌̛烒棅㤶厷䳑㸭᳨寄䊷據℟⬉嵳毄帨᪰剑窙哃㺌㎵⒏୅ᛊ㺸䜎㊂忺嵯撽寣橲䴑ƌ∰⟥惞ឭ夤咑剽憥碯䜿͋ɬ璼঑䎌┢䡍፦㌬䫩䣒欤卫瘲癖䊜Ⲵ䥹劚۱ළᎲⴰ悹㝲ᅦ⤫洹兗ᚖ䔓燚ዿ嫜侍ቨ㲸岹繳⇅㦪ⷍ䅖㧁⽱燁槧䜥䩊Ầ⍘捹⯲㢆⡯੥穀ɧⴂ᥊匲杬䨕᣷姴煹翳ೄ⫮㊳浇ᯊ澞楖ⳏ䖒䬙携Ⳍ䢉Փ⒛䍭帅⭍㙸䤅榧緈斥䷃ᖦ⹴燹ᆳ➅ᕯᶰ䭛噻ᓸآ㍀⒅䱞ᣲ⪰䤎燓抆⛬䦺䵺籼洚⤫㊛䘝䰎ᑲ〼䪹摓㡄ė悱ᕇ泞䥒剗⚊ਜ਼ᬑ᪤弉稲ចᇨ⊲㵁橥撦㥚匵∊䢫᧚㜴儸㯳ৈὯ䪴絁ኍ㔝槶刻┾䶱ᑬ⤴潹瀲Ǆ㭪ඳ婁ڃ⤣凷㏠柝䩋ᡮⱐ矹媳撥䧫ڱ❍u᳋ਟ᎐䣦䭙䨶㡼硹矣ކ癯憾煌白㓥㦧勨擬䳵΅㭴絹࢓箄姬唹ⵒ⹿惣⇍㊡ړ䢱᢮⪄皉Eᓆ㉬㪲䑟䙠泔㤠㈺♮䫧ኜ✼眑㲒䡄曭⎼ᵍɨ惏䦼捊曻䪭ဳ嚼䛂⺳цɩ޲睒๳ⳑ㤾爩⠌䩃ᐎ⒬務羒㧆Ϭ冲潜๻㳐秂獹晧䪃ᖦ㩼䱙妒熄ᇪ疴佐䱦ⓕ㥟劜犋䥔摆ㇷ൑兓廇የ䦲⽟橻擠椮㱩旅೗ᯎ⾹⫹㿼℄䋬㎽ᕋᱡ洆姘㏂暛䪥ሂ⿜睙ᘓ❆獮纵⍛ᱨ峗㧏珥攩䊯ႈ⧔⑉卢怄ᗯ瞷睜䩪㳓䥡珵枦刽ြ➜噁搂㦆奫斷桜剩椔և玩朦䫏၊⟧෱⯢⋇哫િ㱙庌㓧礷厹景䢯ᵺ㹜䥉乓හᴯ羻捁䅰崉⃠ர䟛亃Ṻ㰀堥⧼氶篫䁳罋䚇瓔礢牲曂චᆫ䈌嘙壝簆ᮬᾼ⽀䅴䴅ৰ㍪枻倂ᤖぴ攥嚲檅䎔㮼㉟䆀䌒净૛曆䪰嗮ㅜ沥牒汆硊㮸惁嚅甐禦发▨ⳍ᝞㶼䋉瘪濆䣬⁽湵ẚ糲ㅪఉ♑࢛ⅻ塘䠹䞲䧺絪ᮺ⽋ẙ㲺䧃匊⑗ቻ፾゘嶙嗍㐴ⶮȂ摇劇䋰秾੸ᔒදၦ㆜砙未尶届䑺ὈƋ峁֖੤᛾䦿ኊ♜眉漓㕤䉈熾絜ᅽ䅨䗇剗杲ႂ዁⦨傑滳楹௬₳僈檽洝ֆ珒ᑻ䷯ᐦ㭌噱睜睧☬塽㙌㹠䌖䗖୛曑䨸傚㕴嗹␪㰷晭㑶Ն憏Ӯ䕸㉀ᑙఈ垦₂琉䮫㼇⹎➱ࣙŨ糇⨝㏩䗤⦪䂱㺂䱱䖫禅⛪绋僌庛撪礷⋨ᘄ⻚ጸ㚔僆㳃˦网ର˴俗漰n㍅䒹亶ữ凬勚䉪珁ᨖ瑋㍕ⱪଢ亮㏷↓矷⬆⋇㇚⪼䌛㳩ఋ獚溯᱀妶拪ᙪ䣈幞⫂䠥玫㔶Ⱇ命ბ冒岣㥛挰㪿䫷Ắ㨤窩紒㠵䓮䉿䃂ځˍ秆珯暰⥑ᗑ⢗໥ѥ㘄ㅎċ⭍ڕ䋳䗯௥᠔〄Ỷ㸼䍥昒⸶㕋㨲Ӗᅬ挘䘟ᴲᑜ䫦憓娄婥ᐓ㎅畉ၳ筅অ崅套犡旿䮽ჾ㎑᛹ūℇᷩ᱾潅繽勯䘜䌁柫䪐匉⧂寅ףᰆᕎ澽坖ᓄጝ㥺શដ⾤嵑Ⓦ童稝珛䝪᩿筚溕Ⴘ斵Ɒ智⬧ᛱⵒ侥⣒㌄拮晴⹗ᦆ㓿禘௽ᗖ䡤卼㓒佒狫ᮤ⛪噴೐㪔罚易㈭៩二幮しᮅ㍫喆ㅏ亰摞二愁◉䩇斪⪿ᴡ⠂簥㾫㹇ߨp磊⒏㌊䖋ጸ栘⬈啺≲䃁⯪㈷獏⪺坂㆔⋬秪ଢ଼۬⡮ᔖↂ峅洫喴噉ᮽ效抚狥妊૱ᕇว፶㄂祥歪侷位べ糎⺐犤禙䮅᛼⯜弁⫢殙叫⊴㩏ᱺ磇冝璯䘏狞ᘁ⹅ᨱₜ棥Ꮙ挴偌䱲⾤᥵㥬֥Ꮧឃ䷠僙☲繙ᰭᾇ⩒摰泌㪇䜢䦸獦杔䡈庉⣂䈅ੀ万㛬伹䋌祵ફ旘⫅ᒮⴀ呥′工甒摷๊㱱䕅熋狝℡ఈ吮⤟ጡ㯼瓅䉋Ѕ၏繹拐֍泸ᔶᲇᒫㄳᴖ⼗▾䎒㡘㻫䠼⃅橻ᣬ康獗ᕻ䠲峆ㅪ弅୫桵Ռ楹⋌煮䬛☑ጔ吱ⴼ嬉⢜彙⁪Ḵ勎ぽ䋗慯㍗䘍礢᜾⛁ᖵ⎢䣥ⓒµ峈ᕽ㗣楯ᔔ奙玄嘇侲偾⡪湙䗫䅷ၫਊ峌ᦁ䌒妱䰒ᔢ珗Ỗ㸎㐄㨫橶L㱳㓂敦㊦ᔮ஀᠉⯊厑⣪䤵箪簷䣏ᥰ癁䙱哺ᕲ玌埯䦫፺㼪浵カ畵䙌ɿ㳘঄狺昗㍠圸⮼弢㡪囅◫ႆ畋䅸Τ㖏洈嗷牓欎ⵢ崺㥒䨅緊珧ь繱㫙䖐挋喻⮎圹⡰垂⳪拵ϋ䈴棋㹻ὔ異⋇槐歿⟣ⶂ厕㶪巵剋憘嫌ർ竛楪䃿┺ୠ敜䵨念㵂桅椃㊄ჍᎽ૊ᦐᬘ嗀氋曾೻⣚⥒䐙⋋倅等㖱䫗㪃䌌唦⩼喍⿪徕ナ廵璊僶Ⳋᵽ䛗兴ʸ㕕⩸呀⥆奭Ϊ卵ઋཷÎ卾Ӂ类檲䤥䯨咒乗ṅ㼯ƥඪ䘵჉᡾䓁ᖝ梱㗪櫐垉⧢奍⻂砅ᥪ狵ᇎ浲㋈煯㋍ᖉ⭸ᖃ⻒弙㋊壤⿃҅囉䭱嫟熍櫦喪殺咻ⴔ別⚺疙灊傶⃋畸緳䪈⪻熋䯣ᘺ⤊剖‼䷙庋ㆷ睏䙶⤵呋漢㻢抅䚫ਢ湯䯄忾窤⒵ᨰ㦸䀫劚➛懶㊉ឨ哷⽩⸿क杒㴚奏欱擓ྱ士㩄⸜摫甠࿩㓂硕冊摇协╹䳍噮嫂㖚欱哄⧛ድ㖂皙唫÷呏祳歃懈䪰懅檩枥⣟᳀⺂俩⑓፷濩涽廜↓䔄榞歅ᐧ⺒囥⁒早忲ᤴぉ祼ፏ㺍竖⥩㵏䐭⬒充㳚翵࣪峷䛏媅绎ᥠ媲ⲩ䭗嚛⭦帍㉚䵥䀻吧敻糒妟缸䘁⫡ឪ朙ᬣ∪甭俋䳷͋纶壟⥥㪭敵殭ᕮ䰥斣ヂ䇥⸊廴⏍婷廅㖒磣畷୎曇ⵞ壁⠪皕㎊ౕ珋卷ǜ㦟˻㕌檴㚐渺唍㒊䘭摋㠄㭉去䇎亝˅㕤᫤㕍⢱垅ㆪ䔭妋⁗廣̲棗㕵䛴嘂᫃啹ⵦᎭ⭺夭♋Ӵ撉玷ვ捦㳯ᘖ欕䯕Ⳬᚂ㾦砡秫㵴䓎ᾼ峘妈㊷甼櫂圐榌嬵⁦疎╋䉖࢏ݱ燆掏嬝疑珅啽⹆劝⃺䛉֋擴ネࣴ⧃ൺ嫟Ց殜㟄෢儃╚欙曲᧷෈䃺曇ᶙ嫺㖶欫昷Ⱪ峑ⱪ吕咻泷㢌ⅸ㇕浪ଚ瘜橖暍卲屍⠚䍭拊㻶䢍ᓳ潉ᵥ✃疒ᯊ㝃ⸯἃ⮆䤭៫櫶媌歾槟掔䛿䗒ᯚ㔑䧺嘳㴚爭ࢴ籴抋⩷ঢ়畢⛶෥欍啬渚凳ᵆ尕おୗಏ⤏䧃㍹曑㗯䩅圌毨ᾓ㬒揭䀒⇴凋喻ׇ㶘嫁凾᫖ⒽⰑ墫㐜掵痊ࣵຎ㣶⛅玆㬞䵚᭏哝⬺徽⋒堹␒ፕप˵筕Ξ䚠㖹᫗᜚ೇ᝽ⓦ中ᖺⓒ曏⳱勓㍼ᚲ嘝䫮咟䡆廦⡆夅渫棖二ᓾ㧓掉⬂猅⫦橨⿹寍✒槩甊畗䂊ᙷ僎䮎㬐ⵃ᪚坻⹘嗃㶦叵崺楖暌獳旆ᕿ᛺申⪤㝱牪塎≶癍硺瀅沍⵲◙ᵹ᛻旕᫉㖧⡺屣㵶旭ᚺ㹔溋㎵⫘ᆙ⛝ⷈ寘柨⧅ᇎ㩬埅↻⩖ⶈ橶᧟獫⼤冘㵆橩⽡ả◶睕㋍涵↍攲勂栰媢൐孵㙪滹嵋⼺秵摺㾶೎ݾුᶝ⛌⶟櫢⚃⯥屛➄䗥ᓺ䟷疏⛺৚䭩嚮ආ宓㑺氒峣㦶吵⿊㪴劎˿ⶴ୳㊷ⵠ檋㒣⩹刍◖咍欺䵗ᛌ۹ᩓ厈㛔⸝婑㕺⸕幛㬬獭㋋䝷⏬ዹᇊⶎ圉涉婢㐡Ⰳᴊ⪺惹敪橇⯍㙸ዀ孫۠慩ᯞ垆樺嫵≊䌞᥋兖㫉坳峀⭽㛅Ợ娪ઉ䮛摯䉇ᣚㆃ攛⟎ታᆯ䋔䕤ė䎧啲⫩晝⍽㈶₝咕᥉䚭噑⊾夗ᤦ捙ᚈ兖᫝⳸笕ካෙⶬ໺淏歴嚤ⷿ娫䛾泉幫㘌䊭炻泗侓Ǿ畋獷⬕┧珷㔷⹍刵㷘䝍㓓䢖᭍⇱䝕⦚份䗗⏷奭眕岙㠚斉梓ᷔ㿬㩳䳄ᮌ仛甾⭉埜沩喝⫖丕㗻೵廫ー䧇䖞仄᷏気㗁梣嶳㳮唥猪⋩䲉瀄Ꮘ⪡✓涭᭵啾榵嘑⢒展ջ㥴愌ᙵᣔ消່䵆㯖ᛤ欕ᧁ⭮磭桋㈊㴈彈痍΅㪨嶜ᯞ㚺⫣厴㾭⁉⟺䏕洈ô○ក⚧䷡ᬞ㑮⧅咧㺦浲㳻⯔ோ旳㛊㶩㫝ᵈᬔ㕩⧨垶䕲摽㝻ᢔ㶋擿ⷑ嶇Ⓝ旈櫤瓞濓咻㙼䲽䎺懔⣭瓺Ꮕ᝺圂䴺宲Ҟ沠宓⢶䁭祻Ζᖋ礸㗂ᮂ䓌疔᪓㓈楽哣㪎敽⋺⳧◒⧰盞奥㛦嵅㮺疹涋嗗㷺瑍煻嶗彎᷿ໄ㊋滮妴ᮛ㚳⥙嚚ㄎ佽出块掋兵線筹⛿浙㫈㑕⭿ᠧ∊棽ၚ䯔ȍ≶减果䚶ⷵ㫹㑍沧姫㦎曥὚䙖殏㗳Ὤ⩺朆浈笩痃渋啇⤶姽᧺䫔ᾉ⫳㯍孥曌⨏婕喳溛孏㢶叅❊㤕ύ፵節㮑嚢崦㯦瑲㕳媇⌮吽䵛纕ˈ˽减瞂༘ᕮ婒㕕櫩凗Ⅺ扝㺋⟖☉⯾Ꮭ宄亪㶛ᮣ㐼桷峱㺾断⦚儆໋䛿䗓箖庰綒竇㝳淧嵳㣾損ᨻ੕䜏緱ᯜ䅴滆⸖筙皎槌偓♟ቅ侲ㄕ圌⦶⯗犖ڦ瘑㭗પ梷录㈒䘍㓛㙔㌊۷埔䮋伛涷㪭㔚浧嬿㢾粝៺燵⽠❿៟箇滚㸎⪠痜梩咅壎䶝侚䉧礕糽㗛᲍囀嶫孒ᖐ梋口⏾眶፫瘖㶈痺䍛奠㻃嵒箳瞝ি呗⁜勝ʚ㠕਋㻹嗑瞛挒㷽笐䙟椛勎㺞凕Ίഖ欎ڂ变㚍㺶嵩ఝᘖ䢗叇⤦猝៼䮗∎Ώߚ䲖̈嶆఍晧抏徴ㅎ滺㜛♧⎋己淄睷㜟緙㰅嘯漛岵㨖簝橊揔泉翰珋熂㫐緉媿瘞⨠㖗㓾眵縚偔‹殻珘ྑ㺭涡㰀皺桟傇ⱎ熽㘛⠕氌罱㿊杨䚱紽狛盐᨜᷻ず厭‐⹕␍ᥳ࿝⃷䚲㴩窾癆棧徭㭡䠭綊ᓖ㐌曶䃅㦒䜜緌簓㗻椇幀燾巍猚໔暊ῷ᧐⽤ᜁ㸛ખ瘀Ụ巆㜲庹ቚ嵀凇ᇷ᝽Ⱶ䒛ԉᵆ儠⎩浩㥸浅਋䲔刻䔃ệⲙ䙮ᶵᱮ↝ɉਲᡄ⥣幫楀爽䟡刢⧞䅐Ọ崮㧓⓮䃑ǌఴᩡᢱ㷃劭怦䠻Ѩ情́燙榞渥ᨔ㝣ᡅ䅃⺄⛊ᢍJ⊃Ợ䢵磽֌⅐焼㻀惠柠㠏洹䛨䜯℅₫ㄘ攙瓋濕嬳⼎揩⴮⻠瑚ʫ僬懾䌶瀦ྌ᷍椱ࠐڨ⿀‡呦㴫䏟噘⇖痐籛喳猉൰柚砶剪Ϸ⨾⑐㐭ᄝຬ䐃檸瑄᭢渨焿८娊ԭ਽䱆稴僪䘭⁶うtᵖᏮኊ㱃ᝡ熶஧⨣䤯቗㽤_愳̄ըؙ䰁篾ᘴ碷瓩䔏䒟⡎⇘䏆㋈瓒ᦺ亳䶨⤕⡧ಕ娐ཻ撏ყ༘䤚ᆁ䂙乄సᓸ⾹౧➠祍扞䤭䑂攴ò䞷♸✎媭Ẏᭌ砐涀丌㘀㢆⦱戈皫奉͠ सὸ㫤焘棓⤹别⤷ာ☥炕烎ᢊ᪼ⷈ慾⻃᎑窬ᒌᩜ懯枱枍⒆䝒䉺ᵲඈ梊ⷃ咡皬․㩗妱ᤱᇜ棹Ⴠ̄䔔ట奸奨籛ⷷ椾ᐌ⏓嵷⒁␌䞡൱殂ཌㅸ梪䲦キ䥌‭忡छ໾㺌䯱竂ᬚߧ㇇㩨᫧୊樽䍍俏椝挣圌浒䆿;ֶ䯂ᓘᘠ棐ണႡ濣䂈㙱惆ᩞ๥˩੨畑祃㨠ᵣ熁ᠢ洶ヽᇢᷚ㎓ผᶕ͸瀱䁞缊咔欿─?䙸浽փ䅦咖⼺欽夲⤖戨䁵Ĉʈ农㜘璬࡮⳦㮮縸ቿ㲂灠₼ç䝈瓄瓜㱝ⵦ㩣᲼皅喪噐Ĺ䦇倮愚䂬ǠϞΪ˱䅰䆁੃ᯋ佺粝䦑↩䂱ၴ㉮ᣁӠ੄⚃Ↄ妬⊓㨯焲堾ㆹ桦ᡈ睑淪ï䬑摞桧㞬劕ㇴ䟰䣭瀴ᎈ♐᫷澹ܩ牃ΰ确ᬻ⣅稨䓦䐲ጨè䶞ᦎ奤砑獨ᩇ癁梿湙梴⍜⇊据冧唵ʢ㋌⭁汃橛灭夌㹓〣ᑜ⡺Ꮲ⟐低䐂㪤渠㨳栁㙮ਥख़ᡢ┄刉Ꮑᄄ䱬Ҁ๤朩嚹澦ᾚ咾專㐣⓸䚂䀠Ⴘ䲹᪰ˤ汿ڨᤠ嚆ಹ幟㍊䝲⧺掯䙯䁠̠πᄤᐠ栁⤠ޤ␨攽⡜䊗ီ☤䴩ᬒބ掮筀籇⢮粻ᅒ冻攂䨜㻪⚔數䍲㸴穁嬰ೆ勤伹━䪝Ꮂ⨄厰䟀䷲⺃婔獉柀ᠡ᙮岦奞劕擷 ࣹ➒倅᱊㱴瓉劀㭆䡯確㥘ኅ擭⧗ᐙާϵᲲ㭄粤㲳罆⵮ࢸՓ噈ᓵ৽᧽♂䴫嚺ご琩䍅䐡卯劐&☚㛤曬䜳㓆⥛纹䵖ᜢ#倰⢖✀ɮᶴј 㫛璎惕⠋ౄ䂴れ㧑煨瑦䅁湦ᒯ儯暋㇯₀晽Ǣ౔༘֠ᳳ䚱敮ጺ⹞㨥籐࠸­净ʧ⒥槸璸澃ろ喛䌺Ѯ᲎≝倮ƟǘȜҴᚏ䋟დड罬␦稧砱筷殙岟ú揺䂋Ɍ惰Ҡ㗡⹣䌢瘧㬱ⴏ嘣㸴ƭ竫᱖嵈፠ᴁ嶧ℇ樿穖日寚紾㎿焙乮Ἔŀက೓円櫬►䭓ᚈ䠩碄㍞创⃜ᢌ⢰ᙰᵠ墡摢ஷ䭖硱⳩岅㐚䅵䱷烶ぴ筹䲘嶇៳疼᭔␽ᶉ姐䄶䂝䱶Ж゘ᝋ႓ᄆ懭㇦湙檙刬9ó䂖䐎ᣱج椑䟳晚惯劐#熎㠬憮瑞塆ϵ宿͑☲ഔᦳ叐枤ϣᦠҬ潙淐籡❬ⲇ⍐檊⓾ᧂ䡘松౏ᡆ㥰珰⾓劆㯠⦾怡㰧㓩槥揩䛩൴ࣄ㵐妹塰ቸ泬ⶾ恉暙巆伡ᑖ䝓偮ᠶ㴌硹寓熇ሡ宾䭛᚜ᴜ嬥㍪晵䶫ὶ㖈፹劓癰⧭ャ❔㚎當㨇⏫是穻᧞ヰ礁巓䁐໯Ᾱ㭒ᚁ摀֩㎿曝䴇Ḗ㽾Ό湶碡⤡䰡株ຉ嶑㘨珶ᓃ伜↮㜼栥䠫綝䧮兄䃑亇䃬؜ଳ枧ℰ帏≢沥䔫珰䷴Ẹᇾ⺑E㨊珝♔⌗ᢎ㟽㐉属弆罬㮿牕溒㵺搠㌯䟈䀯Ṫތ᪙慣㨇ẇ沁嵝擈持ᦠ姤栖矤㗞㔻嗛´Ǧ㖛ⱳၥ氶稠ࡾ紲ፎ慰ԝఋ᮴⮡产㨭夓ύ篂絭攈ෛ獐ྵ梆刀筮塝嵚啅䒴῵旒孩绷ⴻݖ瘨滻妟⯒旓ᮆ寙澿ůㆋ➻慇௙䁼⾶Α㓴⏥垫䰈㹍y⑨㟌΀◰ͨݎ䯲澹圀拎墣梷➘䮋Ἃ柅ą㴊縀㫀࿣潟冲瑾䎍အ淬ⲏᘋ嫰烫ޟἝప⹡瓮䱲睄ኈ࿱五⩹䅩熕भ◟௖ࠄ矪⵫ᴏ㧡旝䠧気㼷卼䣁匜Ƹ䮠媙疶桩㿯㧺瘕↛䟖֋ͿƓ媯㇊庝䘼兌岃欑ᖅ楫භ᝷䄬哛妅䂞旊䶐ڮ⻰檇刲桡嶑㚛∭≺嗺⿀亓☘䰝ឱᘬ嫗廗㕅矝璶䤖䈿乜ᆛ磧⧨䌲៲䅨夠ǂ棬翾䜆♬ƽ㝜冂㔑䧊損杔Ᵽ᪦㏂檙棃ۦ侮៎ᣜ㙂牟䧕獎䀡佬墭搒磱欮绦ဢܾⳒ⦸ଚ昒䰀埖⵴嫣ߒ猁羫ボ‬ត嫼柅惫嬖䮱ᚎⲷ械㗛⩡扅⢚͍倿䡒䦑ډ䋵ᥘؤ棬墮杒恑绖䑰Ìᜒ˜䊹拺嗭䬺堀ᄌ弑㔪睵䇫¶ઔ㴊拟㭹㮋䇢縑ᯗ矒䮻墠戾揫ᱶ嘔ᵺ೑䂓檈斲⭘㯆嚧⊹㝕㾁䕾⍧獎̽憧疗櫘創⯎ᙣⴶࢥㄺ知咋ᡷݍⱸ⩳㖚㥲ᗛ䥈嚫痂崧已癅扱მ⼗簾㫼䦐箛䭖嵁ݒ⽹殥㭗坅璎㬷ૌᱸ㛘඄匐㗐⭍坕⹢徍㝲潵恵旷䂕䀹㓞㗉᫰ề欶坜ీ᪗傪盵彝否įቾ囷ᶇ潩盺㙊⫫䵲嫎㍪纩璫偍್摾ㇾ溙ჵ倨⍪揹⹶ᤤ㔦濙庫ᑦ橈 殂ᴩ߀ᴭ孳䟆⩭∺ǖມ܌䖸卵䝆偁幨㷠ᨭ禃悇差㤸凘䎔⣡䖰㛈ŏ᳣㋦缉䕋ᱫ淶᤽務᪮䛱ලፀ䜈濄玺㥘Ḡᒀᓇ咍呺墪᎜✂෇ࡎჼ⃠đॖҠ㞨䯠嗭ၡ䠮䀶?㡱⎈籕˘䌉඀ܐఠ⥩ᗬྠ樢䜫擤怢㍊ᧅY巓㇦楩圻ᾧ⌊楽䧖⪀⛧ᆴ亾㛕хᬔ঴ᝄᓄ㙶䙭惺凲㎘ᛥ䲙ᯰſ͘䖑༂Ꮴ᪻㙀㹂㓻ಣ厐塛䧴㹺恉₞Ы㪆糭䲠䭗᪣ᔤ䩜䠸図丛ᮮ㛈ˏᣂ㬆摉䭨婷ᆍ䳾䗝玈壪➆孁㟲㣍䀦ߨ瘭朳⿆㶏撻摘㎏ᜇⶫᠶ㜯䃃䀵㣦氈ଠ㊦ጣ曺嗝ᐱ㜓世吕㘹ก巎㙦פ・䋧ͮ۽㤠ؤ⛮ᑔ2㟦䶥堻㜯䐬ޞ㼀࡯ጥ旜㎈᛫ⷻ₳㛌潤䟌㭖疍䪬㕰⅀咃ᘨΉ㛦䐧ᭋ㙢⎁崱㤰澑䅅ᯖ枌䃽睼⎀㵬ḟᯁᇽzᶜਸ਼畉䴻彖᪣䌧⏝斛⡃混⤃㝾洵媻㈖疲埻㿗䄏⫿䷞އ磸䗈㮲畱漃婄Ңጠ〳♶喯᧿⏞䧢籗ᶬ㭲㞸瘓姧㞮撍慛റ䔎䚅Ꮮ箋᜙❪㭠癵ó孻㎦憽呮ɫ䌍函㏔ʈ࣡淘㸺癹濄琥ڈ畐ύ䯖⃭㺺ᯓ䪘㜝涢㭦㚩潝屋ㅶ扵瓸帠ḧ┤ᨧ┧硏摄捉䠉䷤䈈ⱂ牱䕻⪖‡䡢洣帻県䧨⢕ჳ⁋姴ۈౝ撛嬁਌䏾縫ྔቜ㶸K瘡洍ۯ㕊ᮤ䢛⑀⟣┣ⱝྌ䨲㸘Ù癱溽媬୮滍䑣湖完ौ寒㞏戦偫<盠油ᦏ゠ួ湨ᬖ̌Կᯗ垟弍淤ᯃ㚾氵墻㵎操拃࿩⼌ާ㯙瞓ሩᇣ珫䞯䰸䐯れ⧉䋛志娎癥⷗➒䬃㷦㭑ᴙ氯宋㯎涄㨛㈗楚㰣㯑瞟䉉巬㯲㞺⏿屿㤞璠㹛⽡挏狺䗒➉滼緙含瞨ŏ态̈ę濛ⲽ缏瑢濕⧤໲㶩⃑Ƃʲڴʀເ≠楡⤢ሢݓ倢引䀽灪㠂zᰅ຾椝䛻᳦欎◷㿚ē综ᶽ㰒ᛶ⃰㬠穠ᵇؠᥧኍߺ揕窝䈝෾㹙㜍沈䕧㏈ᷰై众ክ╀帮椻Ỵ涰箞㚳沿Πྂኰޛ┗㿣┡႟㨤Ỻ偊₀Ⴓ泈䎢തŽ峻ז∏㤣㤠垌䳴䏈ò䃿Ň夒ʆ緰㪛ᔹ⫀倣䧒ཱྀǸḚ篡❖溿彇毡突㮛伖ऍ⤍炞䧼䳧Ϋ孏瞸瑤㰀笆⁣幻愮Ἑ䑞姐㙒∀䧄筢ĕϻ牯㰾慽抧支⨽摙堦ᎋ曢帕޺༷Ǩ㣴Ԡᛝ痨ൡ⤎機梓〱函⎷݈üᶴ㴩ā琨㺧炱稿唧檥羘懲㸀䢶ທ䍸㷐瞮慽佧㝠䔼ᗼ碗⾐ᓤᶳ筴ຂ㫤㰨煨ᡃ悻⩛ㄿ劐㠆䴳䈊䘆ᴧ༂ὂᡨ痲ृ梧烡戽剘妥ᄗሌ䏫ݕ໺ᲈ䈈玔ѝ炠䍠㚡仼刣ᒎỨ㈙Ꮆ๪Ῐ㿨瓁烰ધ朮ᩀ⩘័垀戛а篇戕䂧峒ㆴढ़拧斖⬽峺㟙᝴爆揵݀♮ᲨÄ厪Ƽ㐛䆖♮䥛州㊒尴灔~⁰ↄ㳠Ȫᰠᮀ㼀ᚯ㢃ဨԽ⠮X⡬互᷑рѨγ嚀⹮瀡ἥ犛䴿䧫ᏨxŌش縸Ꮃ嬰狠ኾ恸俚甬塂嗪猾皒䲶ǘ琦斓䮜ڠड़发‴懥吅嬳Mᾳ塈えڤⳁὠ枠ソ⢘⒆琻ࡕ悍䇥䉮׾౨ጠ⾨〡䖡䠡䀬㞚滪ᠵ੮䅻͚㮂ǿ䤨ಠ涁㭠侦ಧഎ,䀳烿䃧䏻 ಠເ䬠恣☱ᒒഄ刞㏢栂Ĥ乮\\ԤṔɇ垧ᖽ䠦稣ⴏⱏ䒎=絭䇑܀Ԥᮘᅧ竮囁墢㚞洌盹Ᲊ愎ᢍ䅥✔玢ඈ⭇䓠া䜧夫羋⧩碃❶䅭ẗ徵䱩痴௣ধ়⭚媡㐻桛㏙惦䇓ἆ㩌畹拰ᮇ磰䒢ཞ庑㐡Ȓ倢࠰Ɨ俄䋄睙挈㠠΁Ꮍ撄ᵚប᧵巓ケ俒㩾㺌绢ᷳ尰ጡ㱌䀠暛⪭∥ࡡ柕伢֒₢翺ห祋᝖ฏㅚ翝宊䨝ϜℐĩṲ㮄煩㱐ㄠ屏撽㡝㿘䀴䘙௜䎟恀䁒㵠ࠜᦳ夠婎⊽⩣ઞ᎒⧳ఌ䝒乹䷵ɴ穉敳磇䍰粿ᣘટ簮⧢厡៪伓⇊㲣ǉ捤ጇᵯᥡ䀧檛㤊厷桋⟴睡滺㶷えᯣ右ℹ㓌棞ᆚ熵☚䮷䂻Ĩ嵶ᵒ烮ѭ䘐搀嚢ᑚ䀮⌈燬৊ន⛘䅂㶒皅撍櫇䬡煣戧樤栰羳ఇ炶Ʋǰ㫽ࢥ欠⪰剑瑿楜ନ攜◬叟᠌⿡⅞ѕע篐⨠䅆纽㋛嚭ᔕ䘚⯡᜼⾤嶑㶇ヿ䡫幷ੱ幃ࠥゖ጗䘋ఞ៎䃪徢䕴穅橳橷ᛎ剿۸斖ᔞ◷呥杦亄̊㭲犱瓍晓᭯⅂㱛榗冀昒搚㮰癜湙㨒筥粋斷籎瀠泜⏖嬙昋䡼᠉᱒䂡䐿㲑犳殰叏怎ዜ㆜␧嘀史埒⿙Ỉ㪊狥灳歷Ǐ䉿擞疜欝痿⯥❯⹤弒㸺硁悔⣷䷏፿䵝䶝⮞㗧໥坂ា岿巅㊕曙䑗ͯ孾盚凲䜂䥪䑼㡐僼嵤㣄畸眻亇烡㑼淽㨧┖瘑⮧垄仺帣㳊笕扫僇᥎䉽據疓挍瘄䰕⃲〉巓㴊簭挃曇炎ᙾ⇘嵖稻☂巽ឞ㌁庺ɺ粞欫测኏磽糛⎖䴢ᑆ᮴仪滩弱㥛㊂»䰻㎗尿⻻/圏日ᮻ埩⽙当㲚翭笠ཇ㱰㓿⒠Η㜛瘕寞᠟⽹徵㾆硍栝桗敎捾䗘᪕ᬓ◬氋❋䄍Ἦަ秦猫䍻汏儎䷚℡嬈Ḛ尋ូ眱湇㡚㾅恍搠稱ܾড়农揗Ḍd᮶澰⏛㥊睭琋庈䚎㽽㧙㎗望淠寧㠗⿙忪䀊绵炋梷ႎ禌ϛ⮚䤔Ḑᠽᝓ⽃崡ζ炭慻岗撎㦼䯟ᦗ唅ᇦᰔ睸溇弣㴩Ĥû唻䌎♯域ᮓ┝爵ᯋ㞗⾞峮㾄秽拋䏗⚎籿䖦垜漒縏⮾㜽漡崭㨶瓅摻紗愎僿䏝䎖⧺ᷦிݙ䞉ⴏ㯆籁畛澠䶎彭⏒冩䴙が砇㜭彤㥒㌣渠ᰯ匎߿䯚ᾟ⼖淳㰛㝏⼋当㤚皝査䮗搏㊼Ῑ㮓䈙緿対瞏湆岟㼶病稻瓗刎ᒯ䟙䞟缈䝧丐惐ᾈ岠竒瘣榛澻渾⡝໘כ启ลఓ坵䟤㼕怒繉灋䰠惏ⅽ昗֞吪ᘒ綸坍伂帹䏊ຣ櫐Ꮧ㙎䑝㋛Ꭻ亗ᘑႜ堕⼺怀筪畽梧珷㊐១〧ᖛ⬀嗣⯂埍渻峿㨦牣绛炠爾廼㫞礐匄㘖叠砏澛抭㠨ᬸћ䄳∎勼䟟榟昳㠹涰⣊ỽᶒ⒢ᘉ杒⿇㈠⒢͞ږ房程㸇瀺₠彦㦄窹縓烻డ䦽䠤唑䴘䀶㏈偙乻↶㸻㩆擓攀㚾䒡⽚嚙洔؏䑻枝὾బ稉璙翇儇廯޿筙ങᨄ㧭偘ჾ惒㶦ᦞ瘭瑇呯恆翍ᇟ懓መ㜟㯥睽矄㷺ٛ〶窐⼠㍏湾⚾澕㐼珽᮪㟶Ȅ㴥㤪瘵漋䑷甿怿哥䖟嘡ᗾ䟰⠦ῐ㺅㢊犃悥䮯䬿湞䢘̙持淬僇ဉᆯ䇵㥫㜃榔Ư䈾俼㧜愐∓渃㯠佴ἴ巌繼瘳溧䑯傿䂀ࡘ䢪㿦Ᏻ㇐矣湃幄粔羹畇毯ޏ溾㊙中䨏槾⟂⁡俢䤴缬穳筐ᒇ巀ㆼ塡ᢥ⨕塍⟸柂帺㵔篔ஹ涨㝯珯ᵜᖘ嚝㴂㐂஻札丧Ậ糜繓籠㞇㵠卞疜ຓ洞㏸珅侌忥䆀䜥׹杰⹛ƿ኿⢚璠༔䯽ᒒ〗⃑揫㣀秣缭姯攏慟碘ᆘሂϭ柱࿁ၫʅ峙燪悚碏橮㱬敥紒䬂఍䞦㜷濌㳕㻞瞃桇媏㿏繟㆚瞛眏௿㮴瞦乩㲛疕目熐╏稆煝曙䮓缉Ᏻ另⽢B忄䌔癠ᦇ瓚๾ƽ㦘ᔗ焬᧱〨朢忊㼪糉篙曇䪇⥿ᦿ⤥ẚ樌眙㎮侥Ὣᷮ縻㯳竓文㫮䍞᭞欗崃姾埙伺庆㼺硕窋熇箏୿᫢ᶞச⸝桙㞪。ᖿṔ䏩೛焩娨䡎ׯᯌⲪ⨀$䏿ᛸ䳁璣嫠引洝㯲ை呈⸫䲆ᴕ笽矣测᣾䒣皘殔ฎྼန丮ဒ䶽㤒糧⴯在爖Žẞ⤚Й寺䠈垿Ổ㾜磂ٽ罧䞯䡿ࣟ㋞䆒؜揢៷⁨式廳㵞犻矓掯᫏ಞ岚夑⼝痦㟔⿼⹑㲛㷭瘃眷䡯ɿ筟熜坚䴃☌⟩㟕幸㱚㬀ࣻ旳䮏៿Ⳟ❙璥減ṗឰ栝忼䈮粔౛拇棏ㇾዜ䖟䚝ᘚ㰓⟙⽾䆿㹊籽痳燯䫏憿䂟喘ẙ嘖㐇侽澋幭㰾緽璛碓瓚ֿ掼㮚欭ᴍ稖堥栞潦巩磋ԧ控漃ፏ殣儛侔☀ᯮ毄ᾋᇐ綦ᠫ㎛洠㝏校灞㟚䤘䞀䈑⿆䟿瘾㱲ߣ猓梯摷቞ⱁ㺟䖑␁ᰟླ眴ἡ㷱絑皘˧洿灾塟᎛宙⬆గဘ⿜㺦簰簳笍紷䩏Ɀ抟㯝ⴔ⸟毱䑱坆侄䏩竅獻昻嶏嶂⪟ኙ䚖䨕寧厩栌徒㾖綊௻瞷䄏繾⚟䪛唞㐖㣫ѫ―ệ㴲ֵ筛惓筯拯亟ᖝ⼖嘅姦埵⽞㾡紊禹簧恏垿䏿竜䌙璦జ氖俅ㅇ滥㻥私稳玏䅇⶿૿烼ᘕⰏ尢࿔瞧Ṋ緲䁇煩㟄⾷㉯ᇟ䋹┉⠜䷾簍ₘ㼴㽜祱瓫槏䚯剟獣㒙紐挐縟枱忾澬㾛ᢃ祗氷牏機̞ʛฑ啖ట⿆ᾥ⹅纰絥睗硯䋿ㅟ᧜┛䘚ਚ⟠㯪㿻㻴⯞䑈絫繇浏׎ොᦟ⨜昃ᏹ砄㽙Ỹ䊒绛珫烯猈损˜塡༜簕弘矇忶㹞糮篬笇憗徨◾㾝䚝Б琜ဝ㏰㼨⻃緖㲧眯烷江緾झ䶝尓䲪毦䎷ࣵ侍㻞ߕ珘h⌛෡尡㜢怨〛׹㾪恉伀η磝硻璋统䓞ᏽ㶙☓瘚?埬弧Ṣᷳ羏篍恍着湡嚢洠戕㨊壠翁罒䜈岕礳祽綯棿哿ᶞ㲜氟ᰃ揿䠖矽䀓㿊㲳狅翷喏岇㮟ᢜ┘㌗ܜ㯩㬃罺淗嫸疷簧属琟䐟໛㊙Ԯ9硩ྸ㺨幆ʟ猟檟彟ా̝栙愛⼈怂堉∂怌堈尌怀⸍怈☉㌅⸂戋Ą䰄㌎玏䎅┉耏Ќ⸅瀃夂䧢䀴⾁Ⓡ䨂‧囫ሮ䰃⠅㮆大䀺ć䰆䈃者␄丏耍᠀怃 ᐁ怅笊;爎4ᐅ怍堅ᐎ䀳᐀䴏删㠌碂㠌ऩᜀ琢㠏ဃᒉᜍᨎ်ठ琤㴇ਊ愯ᨦ䴩ᜍ⬆愬┇਌娍ᐦ∎怆倱礉ᜂ䀰嘋倸老/䨨债फਭ琭ᐯ债〷.〴〳щᜆ〽ᐪᴊ㸇ਆ琣娩ᜍ怤〲〲冭琩瀲㠈ኅ瀱儫〰࠵ᒇ⤡倶㌈吇將?☂䨅㠎䨁ᴎ倃甋吏䨌砀̄㐏㰎砈椦㐏ഁ㐁ḇ砈樋㐅簈ဆင琂ဂ琌⠶理帋琉帅嘂Іᨀ倂倇洄ఈ倂㸎ఎ㸎䠄瘉ਇ怴瀎戈䀸殏䎆‰‶攣䐁䰅嬈䐂⠅⏀ᠱ‾䧭怣ބ䈢 ฅ⏃ᠺ㮇ᠽ㬍 耄怳⼏′䘋ᰂ6堊怆怺堁怱䠅总怉缏怉ᜋ㰇ਁ瘧⊉ᜎⰦ+ᄭ䬉ᜄ崂㠄瀼䔉ᜆ渀䀀䨇冏<瀍Ѐȏ䎄堺䴆䀶将ᠽ瀅窈вㄢ┈耎䤎椬‼ᾆ夢䀳й‴䬋耉᠋‵؇䈄3堳䘂怹䘁堎怼ਉ怳怉䰇怊㠍缋噃砳栲䀌䜍п㤁䤂ᠰ弊й䀵窈䐷␹吪䐅愦愯ᠻ⠅窉愥%搳Ⰼ栄刀氊甎稄碂氆␆氋刅‷稆䐱堼᠃䬏᠅ᰎ瘥#倢礎ԧȧ℣᱊搅氀ਁ䐰爍⬌爃搎᠃吴怀␽丆漋朄尉4␽0弃怰䰊␳䐢㠊咁㘢㠍甧ਃ㠺न⬇ਈ䴎瀹椧ਊ帇ਉ帇ဵ嬪ျေ࠸䀍砳椫ȧ؁漩崇ᡦᠤ␪琹 琹㐬ᔆ爉ఊ澍怩椮⸨䬤䰹滏ࠦ咉洀హ劅䒡㡏/ਤమ宍瘠殄刦䤣ဢ侊吉㠆⨪甊㰅吁㰀砅㰎#㰂砂⨂ഀ簄ᘅ䠶䴃䠻砆䴃㐉簂樄⠿ḇ簊⠰ࠍ琉ခ帍琋ဇⴆဿ琌㸈అ帀栺破䠃䲫䄪䠃ం小ంㄩ澄紂紉名䨣紉型娥砏琭⤥ᲊ氩ḏ䠷Ậ䀀枂㌉搷娎䀴搳王搱簱Ⓩ㴢索Ⰽ搲‴ᆨ䰬ⰤȺ堳ᐸ丌ᰎ䐾㼉䐰怼眇吼怷堶?䐸㠸␼㠼␵嬃怵䠏怱ᜊढЌ࠱瞈䄮ㆧਈ㐬ྉᜊ焎焉ᜃ㰥琲檄〵఩ᜊ咊࠾⌉ᜌ䔢㠏氷ਆ)〧䌯ȥ戼ആ∿吇ਃ䨍倽吉ᜈ㐡ఆ戹ሺद尷ਈ⠸ర洌స刹వ砱揋桤㰄渆氹吀䠹渉㰇吋氺䠺砎䠺㐆ᰶᘄ䴋䠾᰿砇㐍簃᰼ᨊᎏᰱဍ帍⠶ࠊ尻嘅ࠁ尳ࠄ栽尸䠃刻娨䌎Ԥ洋倏倎栵㸀☋䈽样缋栺䀃ৠȾȽⰀ槥簼⠆з਼߫ಅȁ儬紡弍㲄✀ỉ䨻弇จஈ稂栀␋࠶ᐰപ氃刉✅ȸ怃␌搋氊᠀ᰇ⨽ᰃ㈋ȹ堹搈㐷؈樸堊㐼3䐲䈺怶䈻場㠱栳堍怰༈琶㠼庋琻ᲆ戼甇ျ⨇ဵ。㠄ሾ砳倽椇戹ᜂሾ瀼制⢃娲檁఻娿崆戶హ砲瀹䰹ᜆ愥-ᰥᆦ㠆刽࠼㰎栎氻爰䘤䠳渂䠼⨆砂㈹ᘍ䠲簃砍稹㈼簰ဏᘄဋ᰿㈺琈ࠇ帅⠼尽帆就ᨍࠈ栵尿س尼稿尽ఏᴄ㰺ਈ琳䠅Ἇ䎇䨷✄⠀ሎᠵ圁␪ญȂ儨䰩␣倫∡尦爧м㜆夣.☵␥☱␣☼䐽✇ᐴ䈶樿樳ᰁ堻㼁㐹倵㐱<ᨺਵ䈶ᜃ㎌ల㠏吤刢砱灁᰺ሿ縆瀺प墎਷ਅ䤭ᐯ%䀠⾋倰ሾ砱娽椆娱䒀瞁漪㿥戵㟩〪␦攅縅㐧㄀刷㴁့娼碀㨽瀼瘼碋瀼ా瘲刻㨶⧩␹਽␷䠄昹☽☼䔀䨲д䨼搽㮈า显漏䰊ठ 䨾抅弆‍搠栀⨹␋ᐳ‷昻䈃昵㼅丶眀䈸ᘸ缎䈳漂ᨲ㠲␹ᨴ်ढ䀻އ㘱㴀瘿㘴戁戳ത䔫ڀ䔊娵戥倄㎍瘱␺簲嬏䎏ื猇戁䀳簻䀂丷瀆弋怬ȿеㄩᰩḹȲ䐽″ȵ丸0⸻樹怃樰㠴ᨱ䈺⸶ᘿ∉ᒂ္琶Ƚḉᜏᘱ㨽*㸺न䄠ⴉи㸲素Ⴢಇ瀲㨹娳爵戽,࠼戶否࠶┉ᜏ唧┠琮尦䔢瀿吧∸࠾㨽琸戲䞏唬⾅㘌娳㰯ᨠჇ企Ĳ冩$䈡䀤䔧ᤂ㠄吋ឋ瘳ⰼ䰌㌃瘇Ḻู瀍簾殁ȉḾ䧣⊎氠临ڄ丰ỉℳ圇㨈栅⨰帱临帵昿㈃爋显愵丄9帷樲ᘺ缊ᨺ㠰戄渽ȡ㠹#᱇ስ᰻⸸ဳ娷;渽娍宏ℱ瀊ᠾาḶ夬儾ḳ箏䪂㰡洭ℹ溆者Ⲃ㰥愫儶⌏䨸䒌愱昹丽愲帽堷主䐺ᐅ倷丌䈰ᄳ怿漊␸戂冭ስ焼渿ံᄲ䞉〥羉ᜍਢ䔢ķ無ᄿኌऽᄼऺ琲考ऱ砾␰⢃䄲垇渽完ㄵ*ㄲ儸搶儺ℷ߮䤹䤵儱儢䀽怬ध☵⌌⤱ᢁ㜆堹昼焽昹愻丽愿举堄焽㐺焺導⸰戉⸱䒃ᨵ⸻嘰∷ᨺ娿焲冥娾娹焾匠娵瘸䤼ᰬ䤵䔃䘳䌈耂⤼мℳ䤵㾅ㄡ⤵б耆㰽⚊耊 Ể䀵夻กㄾ丽ȳ㜅᠏吿⤾丏ㄳ丿㼂椼ᘽ帺ᘷ㐾䜃䈺崅尀ἀ吉㔁侃椿娴㨸㨵ဲ冮户ျ含唥श㴁㠼ⴃᄴ到渲冫∲㠄࠲琿縇%縴䄴⤷Ķ䄱䮌䔿簪䄾䄹䮃∵㬎瀸㐣䪁儍怯ᔬర┶$┲┹᤿射䤿㨹刱吂昌稿㠏甏刾稷昀ᰱ䠹砃稽砆簄簳ᘅ᰼ؾ⠼ဆؾ⠱ظ尸ᨍػ⠱ࠋ帎爿ࠀ䘳⠴䘳爹甎㸅䰿琦䘺䰢ਸᄶਲ礶㔌␯ష䮍崅ᴍ䰻ူ䘻娢㨽㈱于Ա⠵琇㴏ਈ紏㸠縇࠶唺唵紉㰰䘫紁亏渉刬㝥അ甹ؼࠎ̇&縉洍皋礈洁㸂尺І尮Ѐᴆ຀儻䠏᤹夿㔻庄夺儸☼䨰䐸耀㤱夳户ȫ⊅ḿ☶夹䴽䀮劎昿栃⤵爋ㄺ怍䐾帰ᘶ怄ᘰ␲⸰社焱⸲琱㸢㠁∸渴刳礿娵Դन瘾㔲瀹ᬪူ戻Լ〺ျ倊刳瘷ഷᤰⓏ夼ⴳ檀搾䜂℺夼椧ᴷ䴲ᎃ⤏伀䈃䨵⏈椆✥⤽⨰⸻⨱愳樽ⴲ焱常ᨿ愿㤹唻帷䈶᤼␫洡㠸洩ऺऩ䨠ᔢ椇瀿爸縷㨢⦅ᘶ墅ᘰ䤰∷亇਀瀳∢㠊̵紲̽〽ᐫ怤ळሺ瘲㔴戱濮┸∾洰ᲁ嘳「攬࠵甁䌸㐥䌺ᄱ嘹崰⌰䰂瀶ᴷਁ縸䔺戺यሶԷ⸿̻洽ဇ⌵焿嘿礱᤿椵椼碆'̲冭ਫԶļ䄾࠹洵ᤴ䀣ᤸ䜏ഽބ⌸崺Ȉค☵窇崲⌎䨡㨀⼎Ⰵ⏆尪临㤽⤽ㄻ⤲㴻ⴶ㴼∁㴻㤰洱䘶⸳8掄䐷ਁ洲冢䔦愯吭ᐧኌ࠲䄶渺紼猍䌳ᰬ爢䲇ਊഌ猎瞆䀣㌺ᄼ娷椼᤽(瀲㴍娰挲఻⌳ȄⰄ⤃∻樀倵ᘼ爧嘦爩∹㨸ኄ嘽礷礷洽洳☌ጸ䀪ጹἃЏ䎆区圈䨶䴱฻䰈匽伊प㔉瘨⁄䔿䴵⌃⬲ಅ☯⬿ḵㄶ愽匽丱㤸怸椰焳㤿ⴼ⸼㌻㴶礴沀Ⴢℂ⢩ᜂ㎌縦ᬿ梌䬺紽䀩㟫䤢紳箆洽ᨲ㞆戳〄娻琸Ԏ䄾ࠄ戳ᢆ厁Կ⸴挵䬹䬱码挿࠿戼㸳ስ挷瀳。ଷ㬸㐨瀰ᤳሱᴸలᴺ⌷〴ጽ┽᤽ᴸ⬽宄欹⤋㌻戄ऍ䀃䰅ㄨܷ⬺☱ដ爨ਭ⠌匸㄰ể☷ܸ㤽噌㤳⨶㤷Ƚ㤳欹欴椿堹㴾常洳㴸礷䈿Ԅᤴ匋ᄉᜄ⿫Ļ⤆䀬ဢ⾌ⴽ挱儫〪଱例ܼ࠳㨶ଶᎋᄿബ࠳⌰㘶䄼䜷瀼䴁〻ܰ⌹朾挱䌼᜺āᜳ然䄾猦倲挴⤸ଶ礃ᰡ嘿␥䴋ᨾ〸昹圽⾃㰮圻圽Դᴷਂ椈䔼渇攢渲倱朸฻ᄽ䬻吹ᬼ㘻㐣̹䄹࠽䄷笿砽完䜲ܵ䀌ḻ䤶夥眸⤾/─欴⼌༶欶ⴵ匱ⴵ堵ⴵ㤽欹㐴⸵帴✶然ᨱ尌༱焹紲洌࠲†ሬ࠶紶䀡紶倳∪簡䴋ᜱ儠㐦㮁億㐨ⴄ砱Ⱝ䰢笽Ե⼼嬺圾✰䘢縵圲㠏朵缃笲ጻ┻࠴稴唷㠊稴砀㐈㈿永⨈᰾㬺㈺᰿稾䴅㈸⠰ᔻ㈴嘎ذ尴爱ᔻ琋ط帏عး䘱爺漶倀ἳ䲪䌻ഉ嬰ḧ々:㜏椭䘿笻ᴶ༴℺䴳ጾ䴶夼༲ᎉ奅崶Ⰸ䜻崺缻䐄⨼ᐶ栈氆⨹刍栎␍ᐲ愲㤲樿ᐴ؂᠍憌㐸ᰄ堁欵༾樷᠆⨥樲搋医༰㌰ᬸ伴ᬲ✲ᬽ⸁ေ房℮త爂㠃/礠ȫ伱㜯戬₹猹ጹᬾ紫㐡㘮吩㬂砲ฆ攌࠹≋欦㨴朼␪朼᤻悴瘾ି洹漴瘷㜽强㨻䬿䬲瀏䄽宁䉆✠☰缾⬳ᎅ缼㬍唶缽䨻ℵ䜊傽缷Ⰼ⨲ᐶ稌氂Ѓ栎氈㴾堵昼᠊㴾䂻ⴷ愸✽䂻堁尅傾伾Ⴝ漺戋漺氿┳㠀㼸䠷刼䠲ἱ稼㈸簃Ἵἵ㐀ط政㐌嘄ᔺဎⴊᔺ弳ဃض爼根尿ᔻ弼䘹炸㔺唶攆䠍䂾਷㔴ီ㰰兡䢺䘲画ⰾ甽ᡩ甽ㆣ画弮眽瘃䌅債ጶܻጷ߮ਸ਼愂㰲༲㊂⌷ሃ傻缸␊ᐰケ⨻栊±䜺樾ザ䂻欽䜿༾䂴伾椽䈾ᨲ梸炵┼吁㠃࠶炽㠏࠺䢳名炶稻炶放ἱ攼ᰶ㈺簁㈻Ἰؾ㔰弻簇㈹ࢲ市弹ᔸ挵尾弿ࢰ栽弴䢻ᔲ䢾㰎ᘪ䘰⢾䘹㸌✱ᨷ桠甾氺田䴭㰼ࢶᘈ⨃ᰤ羌ұᰴ↥⢺瀍宎梿Ⴝ䰀梶夠䰎䧬《Ⰾ傲匱殃怪䜽夫Ⰰ刅梺⨻梹ᐹ⨾䜴㴹䜷⨶ᢶ㐾䈵グ✾㴹ᢻ∍ᢹਅ䒻䂰ဴ炰墺炲㰍制墲稱墼Ἰ⨇氹稰ࢼҴࢾ簌㢿ἰ琈ᔺر㢾ဎ球ࢼᨁഷ⠽ᔰ䢹爳弼碸唺碳樎縇ƅᨱᐿ଻എ嘁唳怺䒲䜡崏唳㴊氥紱瘋砷䄴䀹眴撷⢻眲崳㜤撰老老䴀Ḭ猊梵Ⲃ䀶璿㴥耏㨄ᐺ栍梿傹栃咹㰬¹ㄱ༿´㈉±ズᢷ༸⸱ᢻゼ⸁焰䌶Ⴜ㨿悰ㅮ䬳䬼点Ⴗ砽⢻ᴸ考璱璿㒼崸愈ⴺ璻ȡ璱ℰ䴣㸶⤼揉漣㸱梷䒸ರ⒲ಸゾಲⒺセ⤼ᢵ䐹セ愳Ⓙ匷⒴ᄹ瀀琻ᢸ掎椩娲㠍㬼⊂㠎Ⱑ䲱嚋箉ᜏ灈岽笵࠼水墱撰攵撴攸砃氺攷㰎攵稴ᒻ稳攷䠺ࢳ㈶㢴弲ᔵ㢵ػࢽ㢱弳ᔴ倅爰唿弾咲唻 䢵確Ჽ刢䜠㤿碼⢴Һḍᴏ㰾Ҳᒽᴩ⢰䀿瘴儳Ⲳ堷㼽䤶⬾儵檃ʻ澀஁圷㒷Ⲳ㊆䊲」傼沲⨼墱栁稊಴ゲ¾欺㤴ᢳಲᢻ䜷欳丈㌸ᬵ粵ᢿ㐰༄㒺␴㒹猽簤漼ࢲ㠅㸶砾ķ挲ఫļ 抸圿㴸̽儴䨪撽䄾撸稹撶粽撵氲攵墰㲳墴㲴ʽ攸㢿ᘲ㢾ᒸ弿簌弸爽㢼爿ᒵᔾ尻ᔸ碻ᨂ粺㸅撴㒷咵ဍ䰧Ƞ᰷㊰㒴抴撼吢㒼㎇㒲內㊹㒵␶簻䘺抷ʴ崲夶Ⲽ椥䊾䨶甫〃夰堲䧩《㼸ᐳ缲沿䊰µ栆ವᐱ಺䐹༽ಽ⊸䈵⊱Ⓑⴰ伵㴴Ჲ㌾ᘽᬉᘸ娾િ嬿木ᤲ悶倇ဿ⼾᤽悲娽琸漾活⼳࠼ሻ⪽撼ሳ㨄䔦挼ᤵ檹䠲悽性团漽戰笼ኼ娳戹戻倳戳砈లఢ椁䔽琧᪳䔳ሽᐤ欷䔶⢊媹爫%䲼搄ኹᬵ䒽ᐡ㸱䒀㪺ኳܲ　჎尡漴㮁抵ᬱ抵⌲冠墂漻縸琮琸琉ᜀ㐭∳㬽悶樄᪺窳簁儈኷窵䀫房㴳窲㰮኱㠿㬸ഩᴱ␵ኳ㐫ࠫ瀥椡ᢍ઺•犵刲琪⨂䚳ါ⿦㮅儅咵䚳䚺㘶઴娼㼾વ势琥䚼嘉昏ኻ焦清撿吇撸㈿檸ࢿᴅ㼱眰Ⓜ䚲䴿ʰ傸䊼椩暲䒸琁䊵Ⲍ嘏璷ષ䊶䨈䪴⊱油匵಻ጃ沺帷匿昿治⊵䂿⊿⒴⪵⧬Ⴚ⠾సႰ挴е㠼ᬧᬵ漶岱刷漳኱ఇኼ攳炸暷炸㲸ᒺ劽⨊㲲ࢰ⠿放⚱㔾㢶⠵ࢳ㲵က㊷ࢿ⠵弴㘄咷弱㊾咾䌋䄵਴殊琏ҳ䀏眼縁ℼ┶傸丱䒵窄〲┴沿Ⰷ缳梶沷梼グᢺⒾ⊹䪹⒵帽⒲嚿䪴䲼ᄹᒋ㊱抱␡伿଻琳ԧ䞆戳㸻倵㟥抸㚲琹㪳⪱㬳᪶戲᜻倊猲漳䌿溵Ჴ簧媵⸺Ẳ㠆┱┼࠵䄽ా岰稸氏漻ኳ岽氰暷渊ἰᒴᰵἲ㲾劷Ἲ皾ࢹᒹ皹㢷劻㲷ᒷ皸咰碸ຽ爺粱㚵⺿㊿欅尬ặ爹伸ဇ㘊䌶າ䤸儰Ⓤ亷Ⴚ⬳暷眵檀亲┃ᰭ琭礇⊄ᚷ夲ƶƳ䊱亴಼␍亴Ⓙ梺⊾¶ケ⊻沷ಱ䂷䪳ザ嚼Ჰ撺਀Ȧ琬撿䈽瀼檻䤪檳∴檹檽⪹⪵溲眽ᜃ简ം〠欋ࠧ猽渳┿ặ┲墷⚼庴ἷ岸劶䠷㚵庲暶劺㈱劶ᒰ㺱皰爳ᒿ劶強ဏ㢰ຼ倎㊺根ᴈ犺ᬀ↹娍ҽႻᴵƵ⤏犽ጰ䒸缺崳冴⁃伂ƴᔭḁƹ傿㟮ㆳƻ傹亼ಸ⊾沲䪹沾ⴱ䪳䪸嚳愺帽セⒾ⺱椱ᘿ䂵↼瀳↾漶嘱㰡抻Ặ刹决㒽冽ㆱ␫㐍຾ܴㆻশḨ㞈㊩ㆲ䧮Ⱞ⚪ᚹ梿઱ᚸ⒴¼熳ᚶ⊱¸⺶帾㴲⺹䂶⺳䆸⪴礰༎冴↶洏㸠媽ᰯᔆ琸ష┡Ԁ媶攣媷Ȧ↾檵₱抺㪼ຳ抿社檳溺岹኱憶㚵岳憳撷憳㚽墶⨄ᆼ㲲ᆳἶᆿ庲عᆻ劽ᆺ㺻㢷ᆿ皻强㊼ఋ洂碱渊冿䆺唁冹ʳ犽安䦸⠇纰ㆸ傼椧㦱Ⓩ'䌹尨亳ℼ亽㮉䌱离ㆿ䒰䪿䦼䪼⒴⦲䆽沶䆰嚷沵熰᲻㼀⪼ᬾ尉䘶Ჰ戍亁ဲ䖳ሶ㤡ေ䖰᜷瀶ᦳ檽䲲㚶吏䊴庱㚲庰劰妴労妹Ἴᆸ皻庺ᒱ妱ᒵ妽㲲㺳皻ᆺ爰㦲㊵㺴冻尶碵ఁ碾唽䂳碷粱㰰ʲ枃㰵攷㰶ұ》改ቡʵ㒱ື䠋禺礲Ⲹ઼揆禿䌱ℽ愢猹璷ℹ喼崏离䦾栉ᚴ熲ֲズ熷ᚱַㄱ䆱⦵䆳熽⦿ֽ粽਋ᮆ䖽瀼疼碅䖽瀾疽ᮤľ⚈ᦶ䄯猻↿ᨽ悱঳瘵ኸ庾㚼唹㚻岶庹㠴㈸ᆵ▲妳►ᆷ庶ࢹ妵㲵皼斴尷㲷㢾斴粲咲㦶咱㚾碻ᴈ㰷㖽洃粳䢷碼ᖾȢ⢰䶲ഉᖸ簶㲳ᖱ纻᤽㼹ᝣ㌥喼喰䊰ƺ劋喺异冠‏嚾䦵窀ᶸ沽䦻䊷傿Ƹ熳亲⊹಼⦺䆺⦱熷䜺䈺⺽䆿》䆱嚲㤡㬼⮏㴲瘃㟡⸆ळभ朷਍搧琱ᦽ砵ষ栽宂ᶻʴḺⲼ揍㶲䊺紷ᤊ爩䠬㨏ኄᶷߩ䨮琢綶綿喾ᚸ㖴ּ⊺䪸帷ᶾְ嶵ּ椹⦺嶵<派ᜋ娎ఴ榸ဲ榼矪ေ榲儈ွ榻Թ↾窵媹㟨ኍጏᢶ眽㦺䤼澌綵*綱ሇ冿⢸ㆸ䀥綳☱⎲㨊紳〢㴁綶夢朷綱ᶰ⊾ᐼ㖴䆻ᶶֽ⼏ᚹ㖽䪿಻䪸䲺ⶻο熱侀溴Ḃ₾抽᜿疹ᜉᔥ玈⎾㶼⎵纹ᝮ掹涿纸璾掾ऌ征ળ搷ߧℋળ䦿綿缸νᚺ㖾䪾㖾ε㖼嚵λ㖶嶳⦷䈿启㴿̪ሳ䖽溷䖵怩ᔬ䔬࠿吪㔆〤縳䲱㶽ਾ⟬㎵⎰璴સ䀧ℎ䧦㨍喵⏏ல㎾ᶿㆹᶽ掽ᶼκ愺ΰᎱ㖳༷㎽ֲ嶸玳μ䲸掃皃ԭᲾ匮檼ඳ渶厾ጹᝤ䮹ஷ㶽㨊䢠஄₴Ⰰ䮲䧦殳⺆ᶻƺ沵ᶸ䆻亼䆻 ⦾熱ο䜸⮸᲻熺㌰戉疾ာԶ⢋ᮽ琯ᮿᄻ⮳ᴹᝥ段暰વ涸璱宽殂☻⢺掵ㄩ䨻⢾亷ㆷƵ掾⨰᮳ᶶ䪻ᚶ月Ꮇ䮼Ꮉ䆶Ꮄ玿㖰།䢲洶嬱抿檸ධ଱⮹㬲厷㨵ᦴ▾මἷᦽ඿撿炼妰皾ᘋ▾㲽᰹㲳労斳妲斵䶿妱㺰冼粼䢰ⶱපⶶᤢⶲ箽䚰炶暿䲹ᝬ㮶崉宿决ິ㮿宾➷宽㸳粰㎲ȼ઱␮梳殶㮷殾䮵㮹䮶¼ᮿᶺᮿ䮹γ㖹ᮾᎲ伸䖾ⶱ箹ᬵ礹⮵玿⪲圿箶㶸޺㚼޳ᦲ▻憾ޱ庹޿ල޾㈴䶷▲䶰斶䶼㺼䞹䶶㺿㲿ᆸ㦹斵䞳㺳䞻於ⶹ碰➵䘺ழ圂枲梵厸离暸䀬紬䒰஀㟡段窋瞽羋ਤ犏அ༢〤䄣⚀ᖋẂᄹ昬瞂+瞱沄樬ᓬ⒃瞉䬉ަຊ宺涰映ྸ䒵ㄫ瞺䦳瞇瞹綺征劁✎ఢ䀫帥ሤྶ\"ྼ攦ྷ庂媊㜵ⰱ䌉ࢉą昆䚎ᒈ掄檈礤瞿⊋⚌䲍劁瞺澷஺唇䞈㮼椩ᰢᾸ䎈澳-ⰵ卉ࢁιᔊឆ⾻帬ᄮ澶戇瘳㦹઀徱*ឃ⎽徳枀஄䈭䊸枽Ḽ椤㾽䒸䊎⾴䀥ةྸ䤣澹劎㾰᾽涸䀨羾䧪\"㾰ⴼ椮羲ᒎ澱䚏č⮏氮ℇ䲻升ⴉઍ羳⎺.䧡儡羵⌍t沸䨠ᔩ⤯ਦ吷┤㐧斊ဤ䎈ᖌ⪴庉焊庄Ċ!儠侼䯎濊䯂ⵇ࿁埃ໂ妍㲮欥䆂ހ⡈紧玉䒎ⴈ濆▌➼窄唋檎․羸璱儥}vᾺ䒌䮰䁳ԭ䀬䁰℆䁹ẁ䁸ԣᰦ愯࠯━洡྿ⲏịਃ䁽⮇䁿揃朦兤⁶㷂⁻㯂ᩄ捅⁹欣⁳Ⱑဧ⁾㟠恲ԃ朆䪥᫁屬涶ጰ殁攉恶全䦺䒎䧠\"⑏䭹Đ⨰⠾İ⩳ㅠ⢯ㄲ㇎熰⮠ΰ⾺Ȝզ㎾匃吾牾〬ज㍑㍾儠Đ⻰ⶍᎥ۟嗍ガ́۬̄ྜ啴዁Ӯ䎐⧐⁈ኞ㊼㉆合㕀燐ⷀ掀⬊㄀⸏伐⧯争Đ⽩怠4硊墥㑉硌⁍ࡉ䀠ш䡋奖䡈急䡏䡈䑉ᵕ快翩⡎⬭ᑄ䐥㹐⑈ৱ%㑏㪕え廬㡍矨瑈㑌‥㑉牕牐ࡌ…੐厒㖭缤а䔤㇓%㸡ẑ䥓籔䐦㡫੗⿯ݭ懕撡䠠ඕ短汎灎䗩㱊汎汈⎭沮ᙑ㱎翐᱋⊢ь䩕ᱏ᱌䱏渢屉ㄑ屈廨㱊㱌楕汎ੑ凫䉈剳‥緐ࡎ≌⇔䩐礢翔ᒤ⽐ᬭ撡朰ᘨ屎ࠡ焮㨫ϕ䯑屏恈䬡㪠⿄扏⩑佤橓䥠穒痧ᰂ穕籢㨦أ䭕罓㱆籤才捯氃ᩕ庣㖦样䠧パ瓰䐥偗⒥槇㈩ᓣ樦専ᨠ䠣䥐䠥杓ᓒ᝕䐡刧烗ა㖡ℓ䄦憗❳੉穖⃣㩔ღ¢憵缠塒庡䩋ፗ䩊嵔⩏偨纡⩋⩍ა橊℡ဤᶩ哴巳橉ኣ塈ᖮᐃᷖු䕓≉㡋≍㝓ൖ溨桩━㝒㦰厕ᮓ稤嬨慗ລ㤦籖␦ઓՓ昣ᴦ᱋短♎ว♌䩔ร⚣姖㎪儤吥䱉玠䙉㼒ⱈ柮ᐆ䙋穊௅ᙉ㡍ᙏ│㰱䁎ㇴ㙋摔䩔㊢䈴ᅑ䱈寀ቊ吧⡍忭屌置抑•ᗗ弤灉㙉凨爰ח〠ࠠࡎ乏≈ᬷ㙈簄癋㹖癋瀤癍嗐噈䔆่Ⴄ灋义㡋么㙉ᑠࡍ䚣Თ沤栢ᒤ㍖濗熑㹗晋碣粠䰡ᴥ⹋㤤䒥䟩ṌⳄ⟕㼣幎爥⡒ᡕ潱ᡗ࿶げ⟷੡ᑊ㭕䚠ᰅᰃ㘧┠䠧䀧粢㼡Ⅼ䈓䫭懖ἣ่栒㳯Ԧ攥⓫稡坪㙎矒㥗䤕ṉ佐幌㇑቉ᴢN婭凭碤䕓尯慉㡎光坯┃ᗬᚐࡌㅎ寒ガ䟪ᅏ஑剌否捖岠቎ᙏ⒡ㅍ䟡前㧄ᩊ婤㉈晦㉍纣㖣㉍ḡ罓ሷ䷦牍映ઢ匠䠧牍珢ੌ䦥橏ੌ稤䩎ⴣ㱀婉漢婈怣堡婌㼠䠧婏⩍䐤橉㩉橉灐穈㡕ो瑦ᩉ濲䩌杠᥋䩈⩊⩋婎ݕ⩌奎奎橊喐⭷奍ᝐ廩ἤ兊௄ॉ㡌ॏ㡈ᥒ籌䕪絓㡋ᥐᔬ疖ࡌ咧⁌䔣⤫縢ፑ㨤╈䌄㜇㍐㹶ၐ矷pᡉ⫖偏㾥偈㧗偏殤ぎ塋ᛆࣔ䕗呉凭效剶㑍䕍َ糫ⲣ㕊ᣠ厑╍硋╌䡈敉笪敏ᣑ敍攡⑊ၕ由ၗ桋㹴ᡈ宦ᡋ稥ᡊ問ᡉ啌塏䪓啈䒀㕊௃ⱉ凮畈剰 ᩭ⍔᙭␍ᗔ᝔䈽᜽ᚽᓵ穎㥙᪄摲ǉ妱ᕥ׌㰚}ᒽᛜᝑ櫝ᚽោ珴ƸƸ͈堼䄎䓄焝ᘝᚰ䅽᥀ƺ䐁嬣៰㥳杔䅣ឝᓲᨒᠣᖦᖝ᭲ᤲ̙ᭀq2⫃ᙿ孥曃៣ᝄõ䐩Šņᙃ᠀䂟䔣ᛄ3ᚙĳᒳᚧ妣ᒃᙣᙳᘳᛙ˳᠍嬃ᕓᝳᓓᑲ⭲᭄ˊ㢀³ោ᥃ᚕᕸ䄓ᘓᛳៃᜠʃᙫ劫ឪ㰓ᝣᓘᓫᜨņ᠃ᚂ‫ᙢᤫឳᓃᙳᛋᗃ៳ᙫᙓᝄċᔃᝑ椓ᔋᓋᜦᢰ㦓ᚳᘣᖋᘻᑻᚦ᮫ᘋᕫᓤ犻៻ᓳۓ᜹䣱曛ឺᡛនᓦᰝᖳវᔣ᠛ᚣ᜹᝚cឍ塚ᯫ៌ᕧោ獪΄ǖ̔䂀˨䏨䍻ᝃᗣ珧ᙇᜨÇᜋᖧᖊ͛ឳ犇ᖻ䎇ᗨ䍧ᓱ攷ᕇᔇᗧᔸȔ䆤灙䍟ćᗇᜫ᝔䍪÷០Ƿᑤ䙗ᗳᘇᑓឍ嫗ᛷᓧ媗ᚷ᜻ᒹᰗៗᘯᒁ᥷ᐥ妯ᗠɗᘫᘧ៥ᒇᗗᛯᜯភᑰ䌗ᐲ⣯ᖗᗓᝑ榏ᚷោ烊ᐧᓻᗣ爿ᚧ៏ᗹᠲ⪿ᑒ寣姁ᘿᐿᔿះᗌ䉄̇ឿᒽ᩿ᖷ᛿ᑲ⩹ᑟ᝗ᙀΟᖿ᝚φᐲⰟ᝿ᑐ㭑殟ោ珤ğᚋᗣ煠吠埅᠁姠嚠哣ᘟᑲ⩅Â់ᑏᘹ旌䏀哟ឧᜑЁ嬀咯ᕶᬀ咭ᤰ埯᜿ᗌ䃨İ嗏᠀噾Ё孰喑ᒛ晐嗊䌽㧀͠唧ᓒҐ埠噣ͪpϼ䅴~ᗰŴʈ̖ᔴ䉐Ĵ䅣ÿ䝐坟暻㡲⧤Ā㫤˪Ȁ㥗ᓠ嗌䉈噄͈囈困喔䁃ᒠĸĲŔĲ ©ढ䎸ⴡၷ㈡ड㾙ढ㈡ठ!⒩E©a䩠,©ƒ©l©ũ© Ĵ䒠巠㩋俪ᚠ甠䒠 橤䀨晤䃬㙀㙀 z椸䦔䴵洵夵䝩㒵ᔵ੪㻎娎ਵ䠅⬰岵㊐璅䂡榔⋠⁐≠懖忖ڼ㛰⏠≠ⅉဠ冖弰䨞െ祦修ୠ濥䌀ആᰰ嚖㒅澆൩Ϯ≠ᄡư䦔⊵ವ棙ㆵ滖痠䩠മ䧠௮粵怅ᔰ奀ᦵ磰௮崵坰ܵᯠ≠碠㠠㖵༰熀咠㗥ୠ༰দܵ嗑ဠ㎵弰咠晙≠ᴠ❆漵犈岠⭠唅ဠጵ࣠ᒵᢼ▵⩠妵㖵ḅ䱉榵᾵᲎uáֵ电⏙恵⦥疵ര䶵ὀ䛠涵嶵嬠㡵掵栠Łဠ䎵㩰弰Ꮅ䜵ఀ懖䮵দ段撰䳖ဠ㮵湁㷠ⓑ޵㙰牵ୠ➵㘰僀匵࣠㉵澾岁ࡵづ搵ᜥ⾵ᦵ亰ᑩ㏅ᮐɅ䵀͖怖䦖㟖娖椙દ僙柅捖熵晚僉喦择ĥ奵㽩㙅縮⿩㤐㖦䬆䙰㯱᭮煶䋸╎緮溄泅掀翱ᝠ㕠㝠⸰᠀䭠幀欥䲅㪉䜰煮㧆濐୵䯠⭵橵奠ጠᢵ捵㭵㍵灰㊆぀ੀ岠ᚠ㿅ཱུ卵ݵή弖檥Ṗ籖յ⥵ፆ⣵綮ྡ祵ྡ’碮ᕵ盹ɾ൵ڹ⵵㽒ᣘ嵵䨞☈͵䭠⍵孵惵獵㍰杵䭠᭵㉐拵灰勵ⱦ㽵坵睵⋵筵獵僵௾罵猠你፵⛵潵⸆ヵ煵籪屮䓵㾵⫦䟉溅竵ṵ岠ㇵ瀖ٖᓵ廹䞥䕖೵ᨠ浵湘ᳵᷠ㮨糵⣵⃵⻵珐䭵嫵ະ૵仵⽵淵❵巵ဠ৵㝵
... [46025 more characters cut, run the example to see the whole response]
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
{"type":"response-file-analysis","format":"json","id":"1","results":{"parse":{"files":[{"parsed":"[1,1,1,6,7,0,\"expr\",false,\"x <- 1\"],[1,1,1,1,1,3,\"SYMBOL\",true,\"x\"],[1,1,1,1,3,7,\"expr\",false,\"x\"],[1,3,1,4,2,7,\"LEFT_ASSIGN\",true,\"<-\"],[1,6,1,6,4,5,\"NUM_CONST\",true,\"1\"],[1,6,1,6,5,7,\"expr\",false,\"1\"],[2,1,2,5,16,0,\"expr\",false,\"x + 1\"],[2,1,2,1,10,12,\"SYMBOL\",true,\"x\"],[2,1,2,1,12,16,\"expr\",false,\"x\"],[2,3,2,3,11,16,\"'+'\",true,\"+\"],[2,5,2,5,13,14,\"NUM_CONST\",true,\"1\"],[2,5,2,5,14,16,\"expr\",false,\"1\"]","filePath":"/tmp/tmp-272743-FX3Rx1NC0WPZ-.R"}],".meta":{}},"normalize":{"ast":{"type":"RProject","files":[{"root":{"type":"RExpressionList","children":[{"type":"RBinaryOp","location":[1,3,1,4],"lhs":{"type":"RSymbol","location":[1,1,1,1],"content":"x","lexeme":"x","info":{"fullRange":[1,1,1,1],"adToks":[],"id":0,"parent":2,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-272743-FX3Rx1NC0WPZ-.R"}},"rhs":{"location":[1,6,1,6],"lexeme":"1","info":{"fullRange":[1,6,1,6],"adToks":[],"id":1,"parent":2,"role":"bin-r","index":1,"nest":0,"file":"/tmp/tmp-272743-FX3Rx1NC0WPZ-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,1,1,6],"adToks":[],"id":2,"parent":6,"nest":0,"file":"/tmp/tmp-272743-FX3Rx1NC0WPZ-.R","index":0,"role":"el-c"}},{"type":"RBinaryOp","location":[2,3,2,3],"lhs":{"type":"RSymbol","location":[2,1,2,1],"content":"x","lexeme":"x","info":{"fullRange":[2,1,2,1],"adToks":[],"id":3,"parent":5,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-272743-FX3Rx1NC0WPZ-.R"}},"rhs":{"location":[2,5,2,5],"lexeme":"1","info":{"fullRange":[2,5,2,5],"adToks":[],"id":4,"parent":5,"role":"bin-r","index":1,"nest":0,"file":"/tmp/tmp-272743-FX3Rx1NC0WPZ-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"operator":"+","lexeme":"+","info":{"fullRange":[2,1,2,5],"adToks":[],"id":5,"parent":6,"nest":0,"file":"/tmp/tmp-272743-FX3Rx1NC0WPZ-.R","index":1,"role":"el-c"}}],"info":{"adToks":[],"id":6,"nest":0,"file":"/tmp/tmp-272743-FX3Rx1NC0WPZ-.R","role":"root","index":0}},"filePath":"/tmp/tmp-272743-FX3Rx1NC0WPZ-.R"}],"info":{"id":7}},".meta":{}},"dataflow":{"unknownReferences":[],"in":[{"nodeId":2,"name":"<-","type":2},{"nodeId":5,"name":"+","type":2}],"out":[{"nodeId":0,"name":"x","type":4,"definedAt":2,"value":[1]}],"environment":{"level":0,"current":{"id":1528,"parent":"<BuiltInEnvironment>","memory":[["x",[{"nodeId":0,"name":"x","type":4,"definedAt":2,"value":[1]}]],["#sink:output",[{"nodeId":5,"name":"#sink:output","type":4,"definedAt":5,"cds":[]}]]],"globalEnv":true}},"graph":{"rootVertices":[1,0,2,3,4,5],"vertexInformation":[[1,{"tag":"value","id":1}],[0,{"tag":"vdef","id":0,"source":[1]}],[2,{"tag":"fcall","id":2,"name":"<-","onlyBuiltin":true,"args":[{"nodeId":0,"type":32},{"nodeId":1,"type":32}],"origin":["builtin:assign"]}],[3,{"tag":"use","id":3}],[4,{"tag":"value","id":4}],[5,{"tag":"fcall","id":5,"name":"+","onlyBuiltin":true,"args":[{"nodeId":3,"type":32},{"nodeId":4,"type":32}],"origin":["builtin:d"]}]],"edgeInformation":[[2,[[1,{"types":65}],[0,{"types":72}],["built-in:<-",{"types":5}],[3,{"types":4096}]]],[1,[[0,{"types":4096}]]],[0,[[2,{"types":4098}],[1,{"types":2}]]],[5,[[3,{"types":65}],[4,{"types":65}],["built-in:+",{"types":5}]]],[3,[[0,{"types":1}],[4,{"types":4096}]]],[4,[[5,{"types":4096}]]]],"_unknownSideEffects":[],"_ambientAccess":[[5,{"reads":["#options","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}]]},"entryPoint":2,"cfgEntry":1,"exitPoints":[{"type":0,"nodeId":5}],"hooks":[],".meta":{}}}}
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
{"type":"response-slice","id":"2","results":{"slice":{"timesHitThreshold":0,"result":[3,0,2,1],"slicedFor":[3,3],"freeNames":[],".meta":{}},"reconstruct":{"code":"x <- 1\nx","files":[{"path":"/tmp/tmp-272743-FX3Rx1NC0WPZ-.R","code":"x <- 1\nx"}],"linesWithAutoSelected":0,".meta":{}}}}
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
{"type":"response-file-analysis","format":"json","id":"1","results":{"parse":{"files":[{"parsed":"[1,1,1,15,10,0,\"expr\",false,\"library(ggplot)\"],[1,1,1,7,1,3,\"SYMBOL_FUNCTION_CALL\",true,\"library\"],[1,1,1,7,3,10,\"expr\",false,\"library\"],[1,8,1,8,2,10,\"'('\",true,\"(\"],[1,9,1,14,4,6,\"SYMBOL\",true,\"ggplot\"],[1,9,1,14,6,10,\"expr\",false,\"ggplot\"],[1,15,1,15,5,10,\"')'\",true,\")\"],[2,1,2,14,23,0,\"expr\",false,\"library(dplyr)\"],[2,1,2,7,14,16,\"SYMBOL_FUNCTION_CALL\",true,\"library\"],[2,1,2,7,16,23,\"expr\",false,\"library\"],[2,8,2,8,15,23,\"'('\",true,\"(\"],[2,9,2,13,17,19,\"SYMBOL\",true,\"dplyr\"],[2,9,2,13,19,23,\"expr\",false,\"dplyr\"],[2,14,2,14,18,23,\"')'\",true,\")\"],[3,1,3,14,36,0,\"expr\",false,\"library(readr)\"],[3,1,3,7,27,29,\"SYMBOL_FUNCTION_CALL\",true,\"library\"],[3,1,3,7,29,36,\"expr\",false,\"library\"],[3,8,3,8,28,36,\"'('\",true,\"(\"],[3,9,3,13,30,32,\"SYMBOL\",true,\"readr\"],[3,9,3,13,32,36,\"expr\",false,\"readr\"],[3,14,3,14,31,36,\"')'\",true,\")\"],[5,1,5,25,42,-59,\"COMMENT\",true,\"# read data with read_csv\"],[6,1,6,28,59,0,\"expr\",false,\"data <- read_csv('data.csv')\"],[6,1,6,4,45,47,\"SYMBOL\",true,\"data\"],[6,1,6,4,47,59,\"expr\",false,\"data\"],[6,6,6,7,46,59,\"LEFT_ASSIGN\",true,\"<-\"],[6,9,6,28,57,59,\"expr\",false,\"read_csv('data.csv')\"],[6,9,6,16,48,50,\"SYMBOL_FUNCTION_CALL\",true,\"read_csv\"],[6,9,6,16,50,57,\"expr\",false,\"read_csv\"],[6,17,6,17,49,57,\"'('\",true,\"(\"],[6,18,6,27,51,53,\"STR_CONST\",true,\"'data.csv'\"],[6,18,6,27,53,57,\"expr\",false,\"'data.csv'\"],[6,28,6,28,52,57,\"')'\",true,\")\"],[7,1,7,30,76,0,\"expr\",false,\"data2 <- read_csv('data2.csv')\"],[7,1,7,5,62,64,\"SYMBOL\",true,\"data2\"],[7,1,7,5,64,76,\"expr\",false,\"data2\"],[7,7,7,8,63,76,\"LEFT_ASSIGN\",true,\"<-\"],[7,10,7,30,74,76,\"expr\",false,\"read_csv('data2.csv')\"],[7,10,7,17,65,67,\"SYMBOL_FUNCTION_CALL\",true,\"read_csv\"],[7,10,7,17,67,74,\"expr\",false,\"read_csv\"],[7,18,7,18,66,74,\"'('\",true,\"(\"],[7,19,7,29,68,70,\"STR_CONST\",true,\"'data2.csv'\"],[7,19,7,29,70,74,\"expr\",false,\"'data2.csv'\"],[7,30,7,30,69,74,\"')'\",true,\")\"],[9,1,9,17,98,0,\"expr\",false,\"m <- mean(data$x)\"],[9,1,9,1,81,83,\"SYMBOL\",true,\"m\"],[9,1,9,1,83,98,\"expr\",false,\"m\"],[9,3,9,4,82,98,\"LEFT_ASSIGN\",true,\"<-\"],[9,6,9,17,96,98,\"expr\",false,\"mean(data$x)\"],[9,6,9,9,84,86,\"SYMBOL_FUNCTION_CALL\",true,\"mean\"],[9,6,9,9,86,96,\"expr\",false,\"mean\"],[9,10,9,10,85,96,\"'('\",true,\"(\"],[9,11,9,16,91,96,\"expr\",false,\"data$x\"],[9,11,9,14,87,89,\"SYMBOL\",true,\"data\"],[9,11,9,14,89,91,\"expr\",false,\"data\"],[9,15,9,15,88,91,\"'$'\",true,\"$\"],[9,16,9,16,90,91,\"SYMBOL\",true,\"x\"],[9,17,9,17,92,96,\"')'\",true,\")\"],[10,1,10,8,110,0,\"expr\",false,\"print(m)\"],[10,1,10,5,101,103,\"SYMBOL_FUNCTION_CALL\",true,\"print\"],[10,1,10,5,103,110,\"expr\",false,\"print\"],[10,6,10,6,102,110,\"'('\",true,\"(\"],[10,7,10,7,104,106,\"SYMBOL\",true,\"m\"],[10,7,10,7,106,110,\"expr\",false,\"m\"],[10,8,10,8,105,110,\"')'\",true,\")\"],[12,1,14,20,158,0,\"expr\",false,\"data %>%\\n\\tggplot(aes(x = x, y = y)) +\\n\\tgeom_point()\"],[12,1,13,33,149,158,\"expr\",false,\"data %>%\\n\\tggplot(aes(x = x, y = y))\"],[12,1,12,4,116,118,\"SYMBOL\",true,\"data\"],[12,1,12,4,118,149,\"expr\",false,\"data\"],[12,6,12,8,117,149,\"SPECIAL\",true,\"%>%\"],[13,9,13,33,147,149,\"expr\",false,\"ggplot(aes(x = x, y = y))\"],[13,9,13,14,120,122,\"SYMBOL_FUNCTION_CALL\",true,\"ggplot\"],[13,9,13,14,122,147,\"expr\",false,\"ggplot\"],[13,15,13,15,121,147,\"'('\",true,\"(\"],[13,16,13,32,142,147,\"expr\",false,\"aes(x = x, y = y)\"],[13,16,13,18,123,125,\"SYMBOL_FUNCTION_CALL\",true,\"aes\"],[13,16,13,18,125,142,\"expr\",false,\"aes\"],[13,19,13,19,124,142,\"'('\",true,\"(\"],[13,20,13,20,126,142,\"SYMBOL_SUB\",true,\"x\"],[13,22,13,22,127,142,\"EQ_SUB\",true,\"=\"],[13,24,13,24,128,130,\"SYMBOL\",true,\"x\"],[13,24,13,24,130,142,\"expr\",false,\"x\"],[13,25,13,25,129,142,\"','\",true,\",\"],[13,27,13,27,134,142,\"SYMBOL_SUB\",true,\"y\"],[13,29,13,29,135,142,\"EQ_SUB\",true,\"=\"],[13,31,13,31,136,138,\"SYMBOL\",true,\"y\"],[13,31,13,31,138,142,\"expr\",false,\"y\"],[13,32,13,32,137,142,\"')'\",true,\")\"],[13,33,13,33,143,147,\"')'\",true,\")\"],[13,35,13,35,148,158,\"'+'\",true,\"+\"],[14,9,14,20,156,158,\"expr\",false,\"geom_point()\"],[14,9,14,18,151,153,\"SYMBOL_FUNCTION_CALL\",true,\"geom_point\"],[14,9,14,18,153,156,\"expr\",false,\"geom_point\"],[14,19,14,19,152,156,\"'('\",true,\"(\"],[14,20,14,20,154,156,\"')'\",true,\")\"],[16,1,16,22,184,0,\"expr\",false,\"plot(data2$x, data2$y)\"],[16,1,16,4,163,165,\"SYMBOL_FUNCTION_CALL\",true,\"plot\"],[16,1,16,4,165,184,\"expr\",false,\"plot\"],[16,5,16,5,164,184,\"'('\",true,\"(\"],[16,6,16,12,170,184,\"expr\",false,\"data2$x\"],[16,6,16,10,166,168,\"SYMBOL\",true,\"data2\"],[16,6,16,10,168,170,\"expr\",false,\"data2\"],[16,11,16,11,167,170,\"'$'\",true,\"$\"],[16,12,16,12,169,170,\"SYMBOL\",true,\"x\"],[16,13,16,13,171,184,\"','\",true,\",\"],[16,15,16,21,179,184,\"expr\",false,\"data2$y\"],[16,15,16,19,175,177,\"SYMBOL\",true,\"data2\"],[16,15,16,19,177,179,\"expr\",false,\"data2\"],[16,20,16,20,176,179,\"'$'\",true,\"$\"],[16,21,16,21,178,179,\"SYMBOL\",true,\"y\"],[16,22,16,22,180,184,\"')'\",true,\")\"],[17,1,17,24,209,0,\"expr\",false,\"points(data2$x, data2$y)\"],[17,1,17,6,188,190,\"SYMBOL_FUNCTION_CALL\",true,\"points\"],[17,1,17,6,190,209,\"expr\",false,\"points\"],[17,7,17,7,189,209,\"'('\",true,\"(\"],[17,8,17,14,195,209,\"expr\",false,\"data2$x\"],[17,8,17,12,191,193,\"SYMBOL\",true,\"data2\"],[17,8,17,12,193,195,\"expr\",false,\"data2\"],[17,13,17,13,192,195,\"'$'\",true,\"$\"],[17,14,17,14,194,195,\"SYMBOL\",true,\"x\"],[17,15,17,15,196,209,\"','\",true,\",\"],[17,17,17,23,204,209,\"expr\",false,\"data2$y\"],[17,17,17,21,200,202,\"SYMBOL\",true,\"data2\"],[17,17,17,21,202,204,\"expr\",false,\"data2\"],[17,22,17,22,201,204,\"'$'\",true,\"$\"],[17,23,17,23,203,204,\"SYMBOL\",true,\"y\"],[17,24,17,24,205,209,\"')'\",true,\")\"],[19,1,19,20,235,0,\"expr\",false,\"print(mean(data2$k))\"],[19,1,19,5,215,217,\"SYMBOL_FUNCTION_CALL\",true,\"print\"],[19,1,19,5,217,235,\"expr\",false,\"print\"],[19,6,19,6,216,235,\"'('\",true,\"(\"],[19,7,19,19,230,235,\"expr\",false,\"mean(data2$k)\"],[19,7,19,10,218,220,\"SYMBOL_FUNCTION_CALL\",true,\"mean\"],[19,7,19,10,220,230,\"expr\",false,\"mean\"],[19,11,19,11,219,230,\"'('\",true,\"(\"],[19,12,19,18,225,230,\"expr\",false,\"data2$k\"],[19,12,19,16,221,223,\"SYMBOL\",true,\"data2\"],[19,12,19,16,223,225,\"expr\",false,\"data2\"],[19,17,19,17,222,225,\"'$'\",true,\"$\"],[19,18,19,18,224,225,\"SYMBOL\",true,\"k\"],[19,19,19,19,226,230,\"')'\",true,\")\"],[19,20,19,20,231,235,\"')'\",true,\")\"]","filePath":"/tmp/tmp-272743-NGrIK6D2b0Qk-.R"}],".meta":{}},"normalize":{"ast":{"type":"RProject","files":[{"root":{"type":"RExpressionList","children":[{"type":"RFunctionCall","named":true,"location":[1,1,1,7],"lexeme":"library","functionName":{"type":"RSymbol","location":[1,1,1,7],"content":"library","lexeme":"library","info":{"fullRange":[1,1,1,15],"adToks":[],"id":0,"parent":3,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-272743-NGrIK6D2b0Qk-.R"}},"arguments":[{"type":"RArgument","location":[1,9,1,14],"lexeme":"ggplot","value":{"type":"RSymbol","location":[1,9,1,14],"content":"ggplot","lexeme":"ggplot","info":{"fullRange":[1,9,1,14],"adToks":[],"id":1,"parent":2,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-272743-NGrIK6D2b0Qk-.R"}},"info":{"fullRange":[1,9,1,14],"adToks":[],"id":2,"parent":3,"nest":0,"file":"/tmp/tmp-272743-NGrIK6D2b0Qk-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[1,1,1,15],"adToks":[],"id":3,"parent":90,"nest":0,"file":"/tmp/tmp-272743-NGrIK6D2b0Qk-.R","index":0,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[2,1,2,7],"lexeme":"library","functionName":{"type":"RSymbol","location":[2,1,2,7],"content":"library","lexeme":"library","info":{"fullRange":[2,1,2,14],"adToks":[],"id":4,"parent":7,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-272743-NGrIK6D2b0Qk-.R"}},"arguments":[{"type":"RArgument","location":[2,9,2,13],"lexeme":"dplyr","value":{"type":"RSymbol","location":[2,9,2,13],"content":"dplyr","lexeme":"dplyr","info":{"fullRange":[2,9,2,13],"adToks":[],"id":5,"parent":6,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-272743-NGrIK6D2b0Qk-.R"}},"info":{"fullRange":[2,9,2,13],"adToks":[],"id":6,"parent":7,"nest":0,"file":"/tmp/tmp-272743-NGrIK6D2b0Qk-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[2,1,2,14],"adToks":[],"id":7,"parent":90,"nest":0,"file":"/tmp/tmp-272743-NGrIK6D2b0Qk-.R","index":1,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[3,1,3,7],"lexeme":"library","functionName":{"type":"RSymbol","location":[3,1,3,7],"content":"library","lexeme":"library","info":{"fullRange":[3,1,3,14],"adToks":[],"id":8,"parent":11,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-272743-NGrIK6D2b0Qk-.R"}},"arguments":[{"type":"RArgument","location":[3,9,3,13],"lexeme":"readr","value":{"type":"RSymbol","location":[3,9,3,13],"content":"readr","lexeme":"readr","info":{"fullRange":[3,9,3,13],"adToks":[],"id":9,"parent":10,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-272743-NGrIK6D2b0Qk-.R"}},"info":{"fullRange":[3,9,3,13],"adToks":[],"id":10,"parent":11,"nest":0,"file":"/tmp/tmp-272743-NGrIK6D2b0Qk-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[3,1,3,14],"adToks":[],"id":11,"parent":90,"nest":0,"file":"/tmp/tmp-272743-NGrIK6D2b0Qk-.R","index":2,"role":"el-c"}},{"type":"RBinaryOp","location":[6,6,6,7],"lhs":{"type":"RSymbol","location":[6,1,6,4],"content":"data","lexeme":"data","info":{"fullRange":[6,1,6,4],"adToks":[],"id":12,"parent":17,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-272743-NGrIK6D2b0Qk-.R"}},"rhs":{"type":"RFunctionCall","named":true,"location":[6,9,6,16],"lexeme":"read_csv","functionName":{"type":"RSymbol","location":[6,9,6,16],"content":"read_csv","lexeme":"read_csv","info":{"fullRange":[6,9,6,28],"adToks":[],"id":13,"parent":16,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-272743-NGrIK6D2b0Qk-.R"}},"arguments":[{"type":"RArgument","location":[6,18,6,27],"lexeme":"'data.csv'","value":{"type":"RString","location":[6,18,6,27],"content":{"str":"data.csv","quotes":"'"},"lexeme":"'data.csv'","info":{"fullRange":[6,18,6,27],"adToks":[],"id":14,"parent":15,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-272743-NGrIK6D2b0Qk-.R"}},"info":{"fullRange":[6,18,6,27],"adToks":[],"id":15,"parent":16,"nest":0,"file":"/tmp/tmp-272743-NGrIK6D2b0Qk-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[6,9,6,28],"adToks":[],"id":16,"parent":17,"nest":0,"file":"/tmp/tmp-272743-NGrIK6D2b0Qk-.R","index":1,"role":"bin-r"}},"operator":"<-","lexeme":"<-","info":{"fullRange":[6,1,6,28],"adToks":[{"type":"RComment","location":[5,1,5,25],"lexeme":"# read data with read_csv","info":{"fullRange":[6,1,6,28],"adToks":[]}}],"id":17,"parent":90,"nest":0,"file":"/tmp/tmp-272743-NGrIK6D2b0Qk-.R","index":3,"role":"el-c"}},{"type":"RBinaryOp","location":[7,7,7,8],"lhs":{"type":"RSymbol","location":[7,1,7,5],"content":"data2","lexeme":"data2","info":{"fullRange":[7,1,7,5],"adToks":[],"id":18,"parent":23,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-272743-NGrIK6D2b0Qk-.R"}},"rhs":{"type":"RFunctionCall","named":true,"location":[7,10,7,17],"lexeme":"read_csv","functionName":{"type":"RSymbol","location":[7,10,7,17],"content":"read_csv","lexeme":"read_csv","info":{"fullRange":[7,10,7,30],"adToks":[],"id":19,"parent":22,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-272743-NGrIK6D2b0Qk-.R"}},"arguments":[{"type":"RArgument","location":[7,19,7,29],"lexeme":"'data2.csv'","value":{"type":"RString","location":[7,19,7,29],"content":{"str":"data2.csv","quotes":"'"},"lexeme":"'data2.csv'","info":{"fullRange":[7,19,7,29],"adToks":[],"id":20,"parent":21,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-272743-NGrIK6D2b0Qk-.R"}},"info":{"fullRange":[7,19,7,29],"adToks":[],"id":21,"parent":22,"nest":0,"file":"/tmp/tmp-272743-NGrIK6D2b0Qk-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[7,10,7,30],"adToks":[],"id":22,"parent":23,"nest":0,"file":"/tmp/tmp-272743-NGrIK6D2b0Qk-.R","index":1,"role":"bin-r"}},"operator":"<-","lexeme":"<-","info":{"fullRange":[7,1,7,30],"adToks":[],"id":23,"parent":90,"nest":0,"file":"/tmp/tmp-272743-NGrIK6D2b0Qk-.R","index":4,"role":"el-c"}},{"type":"RBinaryOp","location":[9,3,9,4],"lhs":{"type":"RSymbol","location":[9,1,9,1],"content":"m","lexeme":"m","info":{"fullRange":[9,1,9,1],"adToks":[],"id":24,"parent":32,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-272743-NGrIK6D2b0Qk-.R"}},"rhs":{"type":"RFunctionCall","named":true,"location":[9,6,9,9],"lexeme":"mean","functionName":{"type":"RSymbol","location":[9,6,9,9],"content":"mean","lexeme":"mean","info":{"fullRange":[9,6,9,17],"adToks":[],"id":25,"parent":31,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-272743-NGrIK6D2b0Qk-.R"}},"arguments":[{"type":"RArgument","location":[9,11,9,16],"lexeme":"data$x","value":{"type":"RAccess","location":[9,15,9,15],"lexeme":"$","accessed":{"type":"RSymbol","location":[9,11,9,14],"content":"data","lexeme":"data","info":{"fullRange":[9,11,9,14],"adToks":[],"id":26,"parent":29,"role":"acc","index":0,"nest":0,"file":"/tmp/tmp-272743-NGrIK6D2b0Qk-.R"}},"operator":"$","access":[{"type":"RArgument","location":[9,16,9,16],"lexeme":"x","value":{"type":"RSymbol","location":[9,16,9,16],"content":"x","lexeme":"x","info":{"fullRange":[9,16,9,16],"adToks":[],"id":27,"parent":28,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-272743-NGrIK6D2b0Qk-.R"}},"info":{"fullRange":[9,16,9,16],"adToks":[],"id":28,"parent":29,"nest":0,"file":"/tmp/tmp-272743-NGrIK6D2b0Qk-.R","index":1,"role":"idx-acc"}}],"info":{"fullRange":[9,11,9,16],"adToks":[],"id":29,"parent":30,"nest":0,"file":"/tmp/tmp-272743-NGrIK6D2b0Qk-.R","index":0,"role":"arg-v"}},"info":{"fullRange":[9,11,9,16],"adToks":[],"id":30,"parent":31,"nest":0,"file":"/tmp/tmp-272743-NGrIK6D2b0Qk-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[9,6,9,17],"adToks":[],"id":31,"parent":32,"nest":0,"file":"/tmp/tmp-272743-NGrIK6D2b0Qk-.R","index":1,"role":"bin-r"}},"operator":"<-","lexeme":"<-","info":{"fullRange":[9,1,9,17],"adToks":[],"id":32,"parent":90,"nest":0,"file":"/tmp/tmp-272743-NGrIK6D2b0Qk-.R","index":5,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[10,1,10,5],"lexeme":"print","functionName":{"type":"RSymbol","location":[10,1,10,5],"content":"print","lexeme":"print","info":{"fullRange":[10,1,10,8],"adToks":[],"id":33,"parent":36,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-272743-NGrIK6D2b0Qk-.R"}},"arguments":[{"type":"RArgument","location":[10,7,10,7],"lexeme":"m","value":{"type":"RSymbol","location":[10,7,10,7],"content":"m","lexeme":"m","info":{"fullRange":[10,7,10,7],"adToks":[],"id":34,"parent":35,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-272743-NGrIK6D2b0Qk-.R"}},"info":{"fullRange":[10,7,10,7],"adToks":[],"id":35,"parent":36,"nest":0,"file":"/tmp/tmp-272743-NGrIK6D2b0Qk-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[10,1,10,8],"adToks":[],"id":36,"parent":90,"nest":0,"file":"/tmp/tmp-272743-NGrIK6D2b0Qk-.R","index":6,"role":"el-c"}},{"type":"RBinaryOp","location":[13,35,13,35],"lhs":{"type":"RFunctionCall","named":true,"infixSpecial":true,"lexeme":"data %>%\n\tggplot(aes(x = x, y = y))","location":[12,6,12,8],"functionName":{"type":"RSymbol","location":[12,6,12,8],"lexeme":"%>%","content":"%>%","info":{"id":37,"parent":52,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-272743-NGrIK6D2b0Qk-.R"}},"arguments":[{"type":"RArgument","location":[12,1,12,4],"value":{"type":"RSymbol","location":[12,1,12,4],"content":"data","lexeme":"data","info":{"fullRange":[12,1,12,4],"adToks":[],"id":38,"parent":39,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-272743-NGrIK6D2b0Qk-.R"}},"lexeme":"data","info":{"id":39,"parent":52,"nest":0,"file":"/tmp/tmp-272743-NGrIK6D2b0Qk-.R","index":1,"role":"call-arg"}},{"type":"RArgument","location":[13,9,13,14],"value":{"type":"RFunctionCall","named":true,"location":[13,9,13,14],"lexeme":"ggplot","functionName":{"type":"RSymbol","location":[13,9,13,14],"content":"ggplot","lexeme":"ggplot","info":{"fullRange":[13,9,13,33],"adToks":[],"id":40,"parent":50,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-272743-NGrIK6D2b0Qk-.R"}},"arguments":[{"type":"RArgument","location":[13,16,13,32],"lexeme":"aes(x = x, y = y)","value":{"type":"RFunctionCall","named":true,"location":[13,16,13,18],"lexeme":"aes","functionName":{"type":"RSymbol","location":[13,16,13,18],"content":"aes","lexeme":"aes","info":{"fullRange":[13,16,13,32],"adToks":[],"id":41,"parent":48,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-272743-NGrIK6D2b0Qk-.R"}},"arguments":[{"type":"RArgument","location":[13,20,13,20],"lexeme":"x","name":{"type":"RSymbol","location":[13,20,13,20],"content":"x","lexeme":"x","info":{"fullRange":[13,20,13,20],"adToks":[],"id":42,"parent":44,"role":"arg-n","index":0,"nest":0,"file":"/tmp/tmp-272743-NGrIK6D2b0Qk-.R"}},"value":{"type":"RSymbol","location":[13,24,13,24],"content":"x","lexeme":"x","info":{"fullRange":[13,24,13,24],"adToks":[],"id":43,"parent":44,"role":"arg-v","index":1,"nest":0,"file":"/tmp/tmp-272743-NGrIK6D2b0Qk-.R"}},"info":{"fullRange":[13,20,13,20],"adToks":[],"id":44,"parent":48,"nest":0,"file":"/tmp/tmp-272743-NGrIK6D2b0Qk-.R","index":1,"role":"call-arg"}},{"type":"RArgument","location":[13,27,13,27],"lexeme":"y","name":{"type":"RSymbol","location":[13,27,13,27],"content":"y","lexeme":"y","info":{"fullRange":[13,27,13,27],"adToks":[],"id":45,"parent":47,"role":"arg-n","index":0,"nest":0,"file":"/tmp/tmp-272743-NGrIK6D2b0Qk-.R"}},"value":{"type":"RSymbol","location":[13,31,13,31],"content":"y","lexeme":"y","info":{"fullRange":[13,31,13,31],"adToks":[],"id":46,"parent":47,"role":"arg-v","index":1,"nest":0,"file":"/tmp/tmp-272743-NGrIK6D2b0Qk-.R"}},"info":{"fullRange":[13,27,13,27],"adToks":[],"id":47,"parent":48,"nest":0,"file":"/tmp/tmp-272743-NGrIK6D2b0Qk-.R","index":2,"role":"call-arg"}}],"info":{"fullRange":[13,16,13,32],"adToks":[],"id":48,"parent":49,"nest":0,"file":"/tmp/tmp-272743-NGrIK6D2b0Qk-.R","index":0,"role":"arg-v"}},"info":{"fullRange":[13,16,13,32],"adToks":[],"id":49,"parent":50,"nest":0,"file":"/tmp/tmp-272743-NGrIK6D2b0Qk-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[13,9,13,33],"adToks":[],"id":50,"parent":51,"nest":0,"file":"/tmp/tmp-272743-NGrIK6D2b0Qk-.R","index":0,"role":"arg-v"}},"lexeme":"ggplot","info":{"id":51,"parent":52,"nest":0,"file":"/tmp/tmp-272743-NGrIK6D2b0Qk-.R","index":2,"role":"call-arg"}}],"info":{"adToks":[],"id":52,"parent":55,"nest":0,"file":"/tmp/tmp-272743-NGrIK6D2b0Qk-.R","role":"bin-l"}},"rhs":{"type":"RFunctionCall","named":true,"location":[14,9,14,18],"lexeme":"geom_point","functionName":{"type":"RSymbol","location":[14,9,14,18],"content":"geom_point","lexeme":"geom_point","info":{"fullRange":[14,9,14,20],"adToks":[],"id":53,"parent":54,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-272743-NGrIK6D2b0Qk-.R"}},"arguments":[],"info":{"fullRange":[14,9,14,20],"adToks":[],"id":54,"parent":55,"nest":0,"file":"/tmp/tmp-272743-NGrIK6D2b0Qk-.R","index":1,"role":"bin-r"}},"operator":"+","lexeme":"+","info":{"fullRange":[12,1,14,20],"adToks":[],"id":55,"parent":90,"nest":0,"file":"/tmp/tmp-272743-NGrIK6D2b0Qk-.R","index":7,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[16,1,16,4],"lexeme":"plot","functionName":{"type":"RSymbol","location":[16,1,16,4],"content":"plot","lexeme":"plot","info":{"fullRange":[16,1,16,22],"adToks":[],"id":56,"parent":67,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-272743-NGrIK6D2b0Qk-.R"}},"arguments":[{"type":"RArgument","location":[16,6,16,12],"lexeme":"data2$x","value":{"type":"RAccess","location":[16,11,16,11],"lexeme":"$","accessed":{"type":"RSymbol","location":[16,6,16,10],"content":"data2","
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
