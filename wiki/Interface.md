_<span title="an overview of flowR's interface">Generated</span> from '[wiki-interface.ts](https://github.com/flowr-analysis/flowr/tree/main/src/documentation/wiki-interface.ts "src/documentation/wiki-interface.ts")' on 2026-12-29, 14:29:59 UTC (v2.17.24, R v4.6.2), do not edit directly._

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
Query: absint (7 ms)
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

To work with the <a href="https://github.com/flowr-analysis/flowr/tree/main/src/config.ts#L192"><code>FlowrConfig</code></a> you can use the provided helper objects alongside its methods like
<a href="https://github.com/flowr-analysis/flowr/tree/main/src/config.ts#L1086"><code><span title="Creates a new flowr config that has the updated values.">FlowrConfig::<b>amend</b></span></code></a>.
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
        - **limits** [optional] _Where the analysis stops looking for a more precise answer. Higher limits are more precise but slower._ (object)
            - **wideVertexEdges** [optional] _From this many edges at a vertex on, those of each type asked for are kept in a list of their own. It never changes a result. (default 64)_ (number)
            - **dotsExpansions** [optional] _How many argument lists the dots handed on through calls may stand for before the binding is unknown. (default 16)_ (number)
            - **instanceFlow** [optional] _How many vertices the walk for the holders of an instance visits before it settles for what it found. (default 64)_ (number)
            - **pairsOfUses** [optional] _With more pairs than this of a read and a write of an environment, or of a write and a call running it, all of them go through the first write. (default 4096)_ (number)
            - **contextSensitiveSteps** [optional] _How many steps the walk for the functions a value may be takes with the calls it is in before it forgets them. Without the calls, a visit covers them all, which reaches the same functions and maybe more, so the walk stays sound. (default 1024)_ (number)
            - **nameBindingSteps** [optional] _How many nodes answering whether a name is bound may look at. (default 2000)_ (number)
            - **dispatchContexts** [optional] _How many contexts of calls a dispatch is decided for on its own, beyond that all of them share one decision. (default 64)_ (number)
            - **dispatchContextDepth** [optional] _How many calls deep the contexts of a dispatch go, the call of the function holding it the first. (default 3)_ (number)
            - **orderDepth** [optional] _How many calls deep the order of two calls is followed through the functions holding them. (default 3)_ (number)
            - **handedOnSteps** [optional] _How many nodes the value of a called variable is followed through. (default 512)_ (number)
            - **fileWriteLevels** [optional] _How many levels of calls leading to a file write are told apart, their number grows exponentially with how deep functions call each other. (default 5000)_ (number)
            - **codeStrings** [optional] _How many strings evaluated code may stand for before it is unknown, as each of them is analyzed on its own. (default 64)_ (number)
            - **objectDepth** [optional] _How deep the values of variables holding environments are followed. (default 8)_ (number)
            - **promiseHandOn** [optional] _How many calls deep a promise handed on, or a callee that writes, is followed. (default 4)_ (number)
            - **symbolValueDepth** [optional] _How deep the values a symbol may hold are followed to tell whether it is a function. (default 8)_ (number)
            - **functionsOfUnknownName** [optional] _How many functions a lookup of an unknown name may run. With more it is just an unknown function, as linking all of them makes every program one call graph. (default 32)_ (number)
            - **formulaHolders** [optional] _With more holders than this, a formula is taken to be evaluated anywhere, so its names read every binding they may see. (default 1024)_ (number)
            - **classProducers** [optional] _How many producers the walk for the class of one value visits before it gives up. (default 64)_ (number)
            - **argumentRoleDepth** [optional] _How far a value is followed back through names and calls for the role of an argument. (default 6)_ (number)
            - **resultDepth** [optional] _How far the result of a function is followed through the blocks and returns wrapping it. (default 6)_ (number)
            - **callSiteContexts** [optional] _How many argument lists a call may stand for across the calls reaching it, more leave the arguments as they are written. (default 16)_ (number)
            - **callSiteDepth** [optional] _How many calls deep arguments are followed. (default 8)_ (number)
            - **callSiteReads** [optional] _How many nodes the search for a parameter a value reads looks at before it gives up. (default 1024)_ (number)
            - **strictnessRounds** [optional] _How many rounds a cycle of definitions gets to settle whether it forces its arguments. (default 8)_ (number)
            - **guardCombinations** [optional] _How many combinations of the values the arguments may hold a guard is evaluated for. (default 64)_ (number)
            - **guardInheritedSize** [optional] _How many nodes the condition a callee hands on may have. (default 128)_ (number)
            - **guardTermDepth** [optional] _How deep the local definitions and predicates of a guard are followed. (default 8)_ (number)
            - **guardCalleeDepth** [optional] _How deep calls are followed for the guards of a function. (default 256)_ (number)
            - **guardAlternatives** [optional] _How many alternatives of the methods of a generic are spelled out before only the guards they share are kept. (default 64)_ (number)
            - **foldedStrings** [optional] _How many strings a fold such as paste0(i, j) may yield. (default 256)_ (number)
            - **sequenceLength** [optional] _How many elements of a sequence are named one by one. (default 4096)_ (number)
            - **unrolledRuns** [optional] _How many runs of a loop the walk for a value tells apart. (default 16)_ (number)
            - **valueFrames** [optional] _How many frames of calls the walk for a value keeps apart. (default 8)_ (number)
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
{"type":"hello","clientName":"client-0","versions":{"flowr":"2.17.24","r":"4.6.2","engine":"r-shell"}}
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
{"type":"response-file-analysis","format":"json","id":"1","results":{"parse":{"files":[{"parsed":"[1,1,1,6,7,0,\"expr\",false,\"x <- 1\"],[1,1,1,1,1,3,\"SYMBOL\",true,\"x\"],[1,1,1,1,3,7,\"expr\",false,\"x\"],[1,3,1,4,2,7,\"LEFT_ASSIGN\",true,\"<-\"],[1,6,1,6,4,5,\"NUM_CONST\",true,\"1\"],[1,6,1,6,5,7,\"expr\",false,\"1\"],[2,1,2,5,16,0,\"expr\",false,\"x + 1\"],[2,1,2,1,10,12,\"SYMBOL\",true,\"x\"],[2,1,2,1,12,16,\"expr\",false,\"x\"],[2,3,2,3,11,16,\"'+'\",true,\"+\"],[2,5,2,5,13,14,\"NUM_CONST\",true,\"1\"],[2,5,2,5,14,16,\"expr\",false,\"1\"]","filePath":"/tmp/tmp-4001588-7TEZCvEgKx9n-.R"}],".meta":{}},"normalize":{"ast":{"type":"RProject","files":[{"root":{"type":"RExpressionList","children":[{"type":"RBinaryOp","location":[1,3,1,4],"lhs":{"type":"RSymbol","location":[1,1,1,1],"content":"x","lexeme":"x","info":{"fullRange":[1,1,1,1],"adToks":[],"id":0,"parent":2,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-4001588-7TEZCvEgKx9n-.R"}},"rhs":{"location":[1,6,1,6],"lexeme":"1","info":{"fullRange":[1,6,1,6],"adToks":[],"id":1,"parent":2,"role":"bin-r","index":1,"nest":0,"file":"/tmp/tmp-4001588-7TEZCvEgKx9n-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,1,1,6],"adToks":[],"id":2,"parent":6,"nest":0,"file":"/tmp/tmp-4001588-7TEZCvEgKx9n-.R","index":0,"role":"el-c"}},{"type":"RBinaryOp","location":[2,3,2,3],"lhs":{"type":"RSymbol","location":[2,1,2,1],"content":"x","lexeme":"x","info":{"fullRange":[2,1,2,1],"adToks":[],"id":3,"parent":5,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-4001588-7TEZCvEgKx9n-.R"}},"rhs":{"location":[2,5,2,5],"lexeme":"1","info":{"fullRange":[2,5,2,5],"adToks":[],"id":4,"parent":5,"role":"bin-r","index":1,"nest":0,"file":"/tmp/tmp-4001588-7TEZCvEgKx9n-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"operator":"+","lexeme":"+","info":{"fullRange":[2,1,2,5],"adToks":[],"id":5,"parent":6,"nest":0,"file":"/tmp/tmp-4001588-7TEZCvEgKx9n-.R","index":1,"role":"el-c"}}],"info":{"adToks":[],"id":6,"nest":0,"file":"/tmp/tmp-4001588-7TEZCvEgKx9n-.R","role":"root","index":0}},"filePath":"/tmp/tmp-4001588-7TEZCvEgKx9n-.R"}],"info":{"id":7}},".meta":{}},"dataflow":{"unknownReferences":[],"in":[{"nodeId":2,"name":"<-","type":2},{"nodeId":5,"name":"+","type":2}],"out":[{"nodeId":0,"name":"x","type":4,"definedAt":2,"value":[1]}],"environment":{"level":0,"current":{"id":1791,"parent":"<BuiltInEnvironment>","memory":[["x",[{"nodeId":0,"name":"x","type":4,"definedAt":2,"value":[1]}]],["#sink:output",[{"nodeId":5,"name":"#sink:output","type":4,"definedAt":5,"cds":[]}]]],"globalEnv":true}},"graph":{"rootVertices":[1,0,2,3,4,5],"vertexInformation":[[1,{"tag":"value","id":1}],[0,{"tag":"vdef","id":0,"source":[1]}],[2,{"tag":"fcall","id":2,"name":"<-","onlyBuiltin":true,"args":[{"nodeId":0,"type":32},{"nodeId":1,"type":32}],"origin":["builtin:assign"]}],[3,{"tag":"use","id":3}],[4,{"tag":"value","id":4}],[5,{"tag":"fcall","id":5,"name":"+","onlyBuiltin":true,"args":[{"nodeId":3,"type":32},{"nodeId":4,"type":32}],"origin":["builtin:d"]}]],"edgeInformation":[[2,[[1,{"types":65}],[0,{"types":72}],["built-in:<-",{"types":5}],[3,{"types":4096}]]],[1,[[0,{"types":4096}]]],[0,[[2,{"types":4098}],[1,{"types":2}]]],[5,[[3,{"types":65}],[4,{"types":65}],["built-in:+",{"types":5}]]],[3,[[0,{"types":1}],[4,{"types":4096}]]],[4,[[5,{"types":4096}]]]],"_unknownSideEffects":[],"_ambientAccess":[[5,{"reads":["#options","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}]]},"entryPoint":2,"cfgEntry":1,"exitPoints":[{"type":0,"nodeId":5}],"hooks":[],".meta":{}}}}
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
{"type":"hello","clientName":"client-0","versions":{"flowr":"2.17.24","r":"4.6.2","engine":"r-shell"}}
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
{"id":"1","type":"error","fatal":false,"reason":"Error while analyzing file sample.R: GuardError: unable to parse R code (see the log for more information) for request {\"request\":\"text\",\"content\":\"x <-\"}}\n Report a Bug: https://github.com/flowr-analysis/flowr/issues/new?body=%3C!%2D%2D%20Please%20describe%20your%20issue%20in%20more%20detail%20below!%20%2D%2D%3E%0A%0A%0A%3C!%2D%2D%20Automatically%20generated%20issue%20metadata%2C%20please%20do%20not%20edit%20or%20delete%20content%20below%20this%20line%20%2D%2D%3E%0A%2D%2D%2D%0A%0AflowR%20version%3A%202.17.24%0Anode%20version%3A%20v26.15.0%0Anode%20arch%3A%20x64%0Anode%20platform%3A%20linux%0Amessage%3A%20%60unable%20to%20parse%20R%20code%20%28see%20the%20log%20for%20more%20information%29%20for%20request%20%7B%22request%22%3A%22text%22%2C%22content%22%3A%22x%20%3C%2D%22%7D%7D%60%0Astack%20trace%3A%0A%60%60%60%0A%20%20%20%20at%20guard%20%28%3C%3E%2Fsrc%2Futil%2Fassert.ts%3A127%3A9%29%0A%20%20%20%20at%20guardRetrievedOutput%20%28%3C%3E%2Fsrc%2Fr%2Dbridge%2Fretriever.ts%3A137%3A7%29%0A%20%20%20%20at%20%3C%3E%2Fsrc%2Fr%2Dbridge%2Fretriever.ts%3A106%3A4%0A%20%20%20%20at%20processTicksAndRejections%20%28node%3Ainternal%2Fprocess%2Ftask_queues%3A104%3A5%29%0A%20%20%20%20at%20async%20Object.parseRequests%20%5Bas%20processor%5D%20%28%3C%3E%2Fsrc%2Fr%2Dbridge%2Fparser.ts%3A112%3A19%29%0A%20%20%20%20at%20async%20PipelineExecutor.nextStep%20%28%3C%3E%2Fsrc%2Fcore%2Fpipeline%2Dexecutor.ts%3A173%3A25%29%0A%20%20%20%20at%20async%20FlowrAnalyzerCache.stepTapeUntil%20%28%3C%3E%2Fsrc%2Fproject%2Fcache%2Fflowr%2Danalyzer%2Dcache.ts%3A127%3A4%29%0A%60%60%60%0A%0A%2D%2D%2D%0A%09"}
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
{"type":"hello","clientName":"client-0","versions":{"flowr":"2.17.24","r":"4.6.2","engine":"r-shell"}}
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
{"type":"response-file-analysis","format":"json","id":"1","cfg":{"graph":{"roots":[0,1,2,6,5,7,8,12,11,13,14,15,16,17,18,19,23,25,27,29,30,31],"vtxInfos":[[0,[2,0]],[1,[2,1]],[2,[2,2]],[6,[2,6]],[5,[2,5]],[7,[1,7]],[8,[2,8]],[12,[2,12]],[11,[2,11]],[13,[1,13]],[14,[2,14]],[15,[1,15]],[16,[2,16]],[17,[2,17]],[18,[2,18]],[19,[2,19]],[23,[2,23]],[25,[1,25]],[27,[2,27]],[29,[1,29]],[30,[2,30]],[31,[1,31]]],"bbChildren":[],"edgeInfos":[[2,[[6,{"id":15,"when":true}],[12,{"id":15,"when":false}]]],[0,[[1,0]]],[1,[[2,0]]],[7,[[8,0]]],[6,[[5,0]]],[5,[[7,0]]],[8,[[15,0]]],[15,[[17,0]]],[13,[[14,0]]],[12,[[11,0]]],[11,[[13,0]]],[14,[[15,0]]],[19,[[16,0]]],[18,[[19,0]]],[17,[[18,0]]],[25,[[27,0]]],[23,[[25,0]]],[29,[[30,0]]],[27,[[29,0]]],[30,[[16,0]]],[16,[[31,{"id":31,"when":false}],[23,{"id":31,"when":true}]]]],"mayHaveBasicBlocks":false},"entryPoints":[0],"exitPoints":[31],"returns":[],"breaks":[],"nexts":[]},"results":{"parse":{"files":[{"parsed":"[1,1,1,42,38,0,\"expr\",false,\"if(unknown > 0) { x <- 2 } else { x <- 5 }\"],[1,1,1,2,1,38,\"IF\",true,\"if\"],[1,3,1,3,2,38,\"'('\",true,\"(\"],[1,4,1,14,9,38,\"expr\",false,\"unknown > 0\"],[1,4,1,10,3,5,\"SYMBOL\",true,\"unknown\"],[1,4,1,10,5,9,\"expr\",false,\"unknown\"],[1,12,1,12,4,9,\"GT\",true,\">\"],[1,14,1,14,6,7,\"NUM_CONST\",true,\"0\"],[1,14,1,14,7,9,\"expr\",false,\"0\"],[1,15,1,15,8,38,\"')'\",true,\")\"],[1,17,1,26,22,38,\"expr\",false,\"{ x <- 2 }\"],[1,17,1,17,12,22,\"'{'\",true,\"{\"],[1,19,1,24,19,22,\"expr\",false,\"x <- 2\"],[1,19,1,19,13,15,\"SYMBOL\",true,\"x\"],[1,19,1,19,15,19,\"expr\",false,\"x\"],[1,21,1,22,14,19,\"LEFT_ASSIGN\",true,\"<-\"],[1,24,1,24,16,17,\"NUM_CONST\",true,\"2\"],[1,24,1,24,17,19,\"expr\",false,\"2\"],[1,26,1,26,18,22,\"'}'\",true,\"}\"],[1,28,1,31,23,38,\"ELSE\",true,\"else\"],[1,33,1,42,35,38,\"expr\",false,\"{ x <- 5 }\"],[1,33,1,33,25,35,\"'{'\",true,\"{\"],[1,35,1,40,32,35,\"expr\",false,\"x <- 5\"],[1,35,1,35,26,28,\"SYMBOL\",true,\"x\"],[1,35,1,35,28,32,\"expr\",false,\"x\"],[1,37,1,38,27,32,\"LEFT_ASSIGN\",true,\"<-\"],[1,40,1,40,29,30,\"NUM_CONST\",true,\"5\"],[1,40,1,40,30,32,\"expr\",false,\"5\"],[1,42,1,42,31,35,\"'}'\",true,\"}\"],[2,1,2,36,84,0,\"expr\",false,\"for(i in 1:x) { print(x); print(i) }\"],[2,1,2,3,41,84,\"FOR\",true,\"for\"],[2,4,2,13,53,84,\"forcond\",false,\"(i in 1:x)\"],[2,4,2,4,42,53,\"'('\",true,\"(\"],[2,5,2,5,43,53,\"SYMBOL\",true,\"i\"],[2,7,2,8,44,53,\"IN\",true,\"in\"],[2,10,2,12,51,53,\"expr\",false,\"1:x\"],[2,10,2,10,45,46,\"NUM_CONST\",true,\"1\"],[2,10,2,10,46,51,\"expr\",false,\"1\"],[2,11,2,11,47,51,\"':'\",true,\":\"],[2,12,2,12,48,50,\"SYMBOL\",true,\"x\"],[2,12,2,12,50,51,\"expr\",false,\"x\"],[2,13,2,13,49,53,\"')'\",true,\")\"],[2,15,2,36,81,84,\"expr\",false,\"{ print(x); print(i) }\"],[2,15,2,15,54,81,\"'{'\",true,\"{\"],[2,17,2,24,64,81,\"expr\",false,\"print(x)\"],[2,17,2,21,55,57,\"SYMBOL_FUNCTION_CALL\",true,\"print\"],[2,17,2,21,57,64,\"expr\",false,\"print\"],[2,22,2,22,56,64,\"'('\",true,\"(\"],[2,23,2,23,58,60,\"SYMBOL\",true,\"x\"],[2,23,2,23,60,64,\"expr\",false,\"x\"],[2,24,2,24,59,64,\"')'\",true,\")\"],[2,25,2,25,65,81,\"';'\",true,\";\"],[2,27,2,34,77,81,\"expr\",false,\"print(i)\"],[2,27,2,31,68,70,\"SYMBOL_FUNCTION_CALL\",true,\"print\"],[2,27,2,31,70,77,\"expr\",false,\"print\"],[2,32,2,32,69,77,\"'('\",true,\"(\"],[2,33,2,33,71,73,\"SYMBOL\",true,\"i\"],[2,33,2,33,73,77,\"expr\",false,\"i\"],[2,34,2,34,72,77,\"')'\",true,\")\"],[2,36,2,36,78,81,\"'}'\",true,\"}\"]","filePath":"/tmp/tmp-4001588-Vr287JWvJ91V-.R"}],".meta":{}},"normalize":{"ast":{"type":"RProject","files":[{"root":{"type":"RExpressionList","children":[{"type":"RIfThenElse","condition":{"type":"RBinaryOp","location":[1,12,1,12],"lhs":{"type":"RSymbol","location":[1,4,1,10],"content":"unknown","lexeme":"unknown","info":{"fullRange":[1,4,1,10],"adToks":[],"id":0,"parent":2,"role":"bin-l","index":0,"nest":1,"file":"/tmp/tmp-4001588-Vr287JWvJ91V-.R"}},"rhs":{"location":[1,14,1,14],"lexeme":"0","info":{"fullRange":[1,14,1,14],"adToks":[],"id":1,"parent":2,"role":"bin-r","index":1,"nest":1,"file":"/tmp/tmp-4001588-Vr287JWvJ91V-.R"},"type":"RNumber","content":{"num":0,"complexNumber":false,"markedAsInt":false}},"operator":">","lexeme":">","info":{"fullRange":[1,4,1,14],"adToks":[],"id":2,"parent":15,"nest":1,"file":"/tmp/tmp-4001588-Vr287JWvJ91V-.R","role":"if-c"}},"then":{"type":"RExpressionList","children":[{"type":"RBinaryOp","location":[1,21,1,22],"lhs":{"type":"RSymbol","location":[1,19,1,19],"content":"x","lexeme":"x","info":{"fullRange":[1,19,1,19],"adToks":[],"id":5,"parent":7,"role":"bin-l","index":0,"nest":1,"file":"/tmp/tmp-4001588-Vr287JWvJ91V-.R"}},"rhs":{"location":[1,24,1,24],"lexeme":"2","info":{"fullRange":[1,24,1,24],"adToks":[],"id":6,"parent":7,"role":"bin-r","index":1,"nest":1,"file":"/tmp/tmp-4001588-Vr287JWvJ91V-.R"},"type":"RNumber","content":{"num":2,"complexNumber":false,"markedAsInt":false}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,19,1,24],"adToks":[],"id":7,"parent":8,"nest":1,"file":"/tmp/tmp-4001588-Vr287JWvJ91V-.R","index":0,"role":"el-c"}}],"grouping":[{"type":"RSymbol","location":[1,17,1,17],"content":"{","lexeme":"{","info":{"fullRange":[1,17,1,26],"adToks":[],"id":3,"parent":8,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-4001588-Vr287JWvJ91V-.R"}},{"type":"RSymbol","location":[1,26,1,26],"content":"}","lexeme":"}","info":{"fullRange":[1,17,1,26],"adToks":[],"id":4,"parent":8,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-4001588-Vr287JWvJ91V-.R"}}],"info":{"adToks":[],"id":8,"parent":15,"nest":1,"file":"/tmp/tmp-4001588-Vr287JWvJ91V-.R","index":1,"role":"if-then"}},"location":[1,1,1,2],"lexeme":"if","info":{"fullRange":[1,1,1,42],"adToks":[],"id":15,"parent":32,"nest":1,"file":"/tmp/tmp-4001588-Vr287JWvJ91V-.R","index":0,"role":"el-c"},"otherwise":{"type":"RExpressionList","children":[{"type":"RBinaryOp","location":[1,37,1,38],"lhs":{"type":"RSymbol","location":[1,35,1,35],"content":"x","lexeme":"x","info":{"fullRange":[1,35,1,35],"adToks":[],"id":11,"parent":13,"role":"bin-l","index":0,"nest":1,"file":"/tmp/tmp-4001588-Vr287JWvJ91V-.R"}},"rhs":{"location":[1,40,1,40],"lexeme":"5","info":{"fullRange":[1,40,1,40],"adToks":[],"id":12,"parent":13,"role":"bin-r","index":1,"nest":1,"file":"/tmp/tmp-4001588-Vr287JWvJ91V-.R"},"type":"RNumber","content":{"num":5,"complexNumber":false,"markedAsInt":false}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,35,1,40],"adToks":[],"id":13,"parent":14,"nest":1,"file":"/tmp/tmp-4001588-Vr287JWvJ91V-.R","index":0,"role":"el-c"}}],"grouping":[{"type":"RSymbol","location":[1,33,1,33],"content":"{","lexeme":"{","info":{"fullRange":[1,33,1,42],"adToks":[],"id":9,"parent":14,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-4001588-Vr287JWvJ91V-.R"}},{"type":"RSymbol","location":[1,42,1,42],"content":"}","lexeme":"}","info":{"fullRange":[1,33,1,42],"adToks":[],"id":10,"parent":14,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-4001588-Vr287JWvJ91V-.R"}}],"info":{"adToks":[],"id":14,"parent":15,"nest":1,"file":"/tmp/tmp-4001588-Vr287JWvJ91V-.R","index":2,"role":"if-other"}}},{"type":"RForLoop","variable":{"type":"RSymbol","location":[2,5,2,5],"content":"i","lexeme":"i","info":{"adToks":[],"id":16,"parent":31,"role":"for-var","index":0,"nest":1,"file":"/tmp/tmp-4001588-Vr287JWvJ91V-.R"}},"vector":{"type":"RBinaryOp","location":[2,11,2,11],"lhs":{"location":[2,10,2,10],"lexeme":"1","info":{"fullRange":[2,10,2,10],"adToks":[],"id":17,"parent":19,"role":"bin-l","index":0,"nest":1,"file":"/tmp/tmp-4001588-Vr287JWvJ91V-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"rhs":{"type":"RSymbol","location":[2,12,2,12],"content":"x","lexeme":"x","info":{"fullRange":[2,12,2,12],"adToks":[],"id":18,"parent":19,"role":"bin-r","index":1,"nest":1,"file":"/tmp/tmp-4001588-Vr287JWvJ91V-.R"}},"operator":":","lexeme":":","info":{"fullRange":[2,10,2,12],"adToks":[],"id":19,"parent":31,"nest":1,"file":"/tmp/tmp-4001588-Vr287JWvJ91V-.R","index":1,"role":"for-vec"}},"body":{"type":"RExpressionList","children":[{"type":"RFunctionCall","named":true,"location":[2,17,2,21],"lexeme":"print","functionName":{"type":"RSymbol","location":[2,17,2,21],"content":"print","lexeme":"print","info":{"fullRange":[2,17,2,24],"adToks":[],"id":22,"parent":25,"role":"call-name","index":0,"nest":1,"file":"/tmp/tmp-4001588-Vr287JWvJ91V-.R"}},"arguments":[{"type":"RArgument","location":[2,23,2,23],"lexeme":"x","value":{"type":"RSymbol","location":[2,23,2,23],"content":"x","lexeme":"x","info":{"fullRange":[2,23,2,23],"adToks":[],"id":23,"parent":24,"role":"arg-v","index":0,"nest":1,"file":"/tmp/tmp-4001588-Vr287JWvJ91V-.R"}},"info":{"fullRange":[2,23,2,23],"adToks":[],"id":24,"parent":25,"nest":1,"file":"/tmp/tmp-4001588-Vr287JWvJ91V-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[2,17,2,24],"adToks":[],"id":25,"parent":30,"nest":1,"file":"/tmp/tmp-4001588-Vr287JWvJ91V-.R","index":0,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[2,27,2,31],"lexeme":"print","functionName":{"type":"RSymbol","location":[2,27,2,31],"content":"print","lexeme":"print","info":{"fullRange":[2,27,2,34],"adToks":[],"id":26,"parent":29,"role":"call-name","index":0,"nest":1,"file":"/tmp/tmp-4001588-Vr287JWvJ91V-.R"}},"arguments":[{"type":"RArgument","location":[2,33,2,33],"lexeme":"i","value":{"type":"RSymbol","location":[2,33,2,33],"content":"i","lexeme":"i","info":{"fullRange":[2,33,2,33],"adToks":[],"id":27,"parent":28,"role":"arg-v","index":0,"nest":1,"file":"/tmp/tmp-4001588-Vr287JWvJ91V-.R"}},"info":{"fullRange":[2,33,2,33],"adToks":[],"id":28,"parent":29,"nest":1,"file":"/tmp/tmp-4001588-Vr287JWvJ91V-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[2,27,2,34],"adToks":[],"id":29,"parent":30,"nest":1,"file":"/tmp/tmp-4001588-Vr287JWvJ91V-.R","index":1,"role":"el-c"}}],"grouping":[{"type":"RSymbol","location":[2,15,2,15],"content":"{","lexeme":"{","info":{"fullRange":[2,15,2,36],"adToks":[],"id":20,"parent":30,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-4001588-Vr287JWvJ91V-.R"}},{"type":"RSymbol","location":[2,36,2,36],"content":"}","lexeme":"}","info":{"fullRange":[2,15,2,36],"adToks":[],"id":21,"parent":30,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-4001588-Vr287JWvJ91V-.R"}}],"info":{"adToks":[],"id":30,"parent":31,"nest":1,"file":"/tmp/tmp-4001588-Vr287JWvJ91V-.R","index":2,"role":"for-b"}},"lexeme":"for","info":{"fullRange":[2,1,2,36],"adToks":[],"id":31,"parent":32,"nest":1,"file":"/tmp/tmp-4001588-Vr287JWvJ91V-.R","index":1,"role":"el-c"},"location":[2,1,2,3]}],"info":{"adToks":[],"id":32,"nest":0,"file":"/tmp/tmp-4001588-Vr287JWvJ91V-.R","role":"root","index":0}},"filePath":"/tmp/tmp-4001588-Vr287JWvJ91V-.R"}],"info":{"id":33}},".meta":{}},"dataflow":{"unknownReferences":[],"in":[{"nodeId":15,"name":"if","type":2},{"nodeId":0,"name":"unknown","type":1024},{"nodeId":2,"name":">","type":2},{"nodeId":7,"name":"<-","cds":[{"id":15,"when":true}],"type":2},{"nodeId":8,"name":"{","cds":[{"id":15,"when":true}],"type":2},{"nodeId":13,"name":"<-","cds":[{"id":15,"when":false}],"type":2},{"nodeId":14,"name":"{","cds":[{"id":15,"when":false}],"type":2},{"nodeId":31,"name":"for","type":2},{"nodeId":19,"name":":","type":2},{"nodeId":25,"name":"print","type":2},{"nodeId":29,"name":"print","type":2}],"out":[{"nodeId":5,"name":"x","type":4,"definedAt":7,"cds":[{"id":15,"when":true}],"value":[6]},{"nodeId":11,"name":"x","type":4,"definedAt":13,"cds":[{"id":15,"when":false}],"value":[12]},{"nodeId":16,"name":"i","type":1}],"environment":{"level":0,"current":{"id":1821,"parent":"<BuiltInEnvironment>","memory":[["x",[{"nodeId":5,"name":"x","type":4,"definedAt":7,"cds":[{"id":15,"when":true}],"value":[6]},{"nodeId":11,"name":"x","type":4,"definedAt":13,"cds":[{"id":15,"when":false}],"value":[12]}]],["#sink:output",[{"nodeId":15,"name":"#sink:output","type":4,"definedAt":15,"cds":[]},{"nodeId":25,"name":"#sink:output","type":4,"definedAt":25,"cds":[]},{"nodeId":29,"name":"#sink:output","type":4,"definedAt":29,"cds":[]}]],["i",[{"nodeId":16,"name":"i","type":1,"definedAt":31,"value":[19],"iterated":true}]]],"globalEnv":true}},"graph":{"rootVertices":[0,1,2,6,5,7,8,12,11,13,14,15,16,17,18,19,23,25,27,29,30,31],"vertexInformation":[[0,{"tag":"use","id":0}],[1,{"tag":"value","id":1}],[2,{"tag":"fcall","id":2,"name":">","onlyBuiltin":true,"args":[{"nodeId":0,"type":32},{"nodeId":1,"type":32}],"origin":["builtin:d"]}],[6,{"tag":"value","id":6}],[5,{"tag":"vdef","id":5,"cds":[{"id":15,"when":true}],"source":[6]}],[7,{"tag":"fcall","id":7,"name":"<-","onlyBuiltin":true,"cds":[{"id":15,"when":true}],"args":[{"nodeId":5,"type":32},{"nodeId":6,"type":32}],"origin":["builtin:assign"]}],[8,{"tag":"fcall","id":8,"name":"{","onlyBuiltin":true,"cds":[{"id":15,"when":true}],"args":[{"nodeId":7,"type":32}],"origin":["builtin:el"]}],[12,{"tag":"value","id":12}],[11,{"tag":"vdef","id":11,"cds":[{"id":15,"when":false}],"source":[12]}],[13,{"tag":"fcall","id":13,"name":"<-","onlyBuiltin":true,"cds":[{"id":15,"when":false}],"args":[{"nodeId":11,"type":32},{"nodeId":12,"type":32}],"origin":["builtin:assign"]}],[14,{"tag":"fcall","id":14,"name":"{","onlyBuiltin":true,"cds":[{"id":15,"when":false}],"args":[{"nodeId":13,"type":32}],"origin":["builtin:el"]}],[15,{"tag":"fcall","id":15,"name":"if","onlyBuiltin":true,"args":[{"nodeId":2,"type":32},{"nodeId":8,"type":32},{"nodeId":14,"type":32}],"origin":["builtin:ite"]}],[16,{"tag":"vdef","id":16,"source":[19]}],[17,{"tag":"value","id":17}],[18,{"tag":"use","id":18}],[19,{"tag":"fcall","id":19,"name":":","onlyBuiltin":true,"args":[{"nodeId":17,"type":32},{"nodeId":18,"type":32}],"origin":["builtin:d"]}],[23,{"tag":"use","id":23,"cds":[{"id":31,"when":true}]}],[25,{"tag":"fcall","id":25,"name":"print","onlyBuiltin":true,"cds":[{"id":31,"when":true}],"args":[{"nodeId":23,"type":32}],"origin":["builtin:d"]}],[27,{"tag":"use","id":27,"cds":[{"id":31,"when":true}]}],[29,{"tag":"fcall","id":29,"name":"print","onlyBuiltin":true,"cds":[{"id":31,"when":true}],"args":[{"nodeId":27,"type":32}],"origin":["builtin:d"]}],[30,{"tag":"fcall","id":30,"name":"{","onlyBuiltin":true,"cds":[{"id":31,"when":true}],"args":[{"nodeId":25,"type":32},{"nodeId":29,"type":32}],"origin":["builtin:el"]}],[31,{"tag":"fcall","id":31,"name":"for","onlyBuiltin":true,"args":[{"nodeId":16,"type":32},{"nodeId":19,"type":32},{"nodeId":30,"type":32}],"origin":["builtin:fl"]}]],"edgeInformation":[[2,[[0,{"types":65}],[1,{"types":65}],[6,{"types":8192,"cd":{"id":15,"when":true}}],[12,{"types":8192,"cd":{"id":15,"when":false}}],["built-in:>",{"types":5}]]],[0,[[1,{"types":4096}]]],[1,[[2,{"types":4096}]]],[7,[[6,{"types":65}],[5,{"types":72}],["built-in:<-",{"types":5}],[8,{"types":4096}]]],[6,[[5,{"types":4096}]]],[5,[[7,{"types":4098}],[6,{"types":2}]]],[8,[[7,{"types":72}],["built-in:{",{"types":5}],[15,{"types":4096}]]],[15,[[8,{"types":72}],[14,{"types":72}],[2,{"types":65}],["built-in:if",{"types":5}],[17,{"types":4096}]]],[13,[[12,{"types":65}],[11,{"types":72}],["built-in:<-",{"types":5}],[14,{"types":4096}]]],[12,[[11,{"types":4096}]]],[11,[[13,{"types":4098}],[12,{"types":2}]]],[14,[[13,{"types":72}],["built-in:{",{"types":5}],[15,{"types":4096}]]],[19,[[17,{"types":65}],[18,{"types":65}],[16,{"types":4096}],["built-in::",{"types":5}]]],[18,[[5,{"types":1}],[11,{"types":1}],[19,{"types":4096}]]],[17,[[18,{"types":4096}]]],[25,[[23,{"types":73}],["built-in:print",{"types":5}],[27,{"types":4096}]]],[23,[[5,{"types":1}],[11,{"types":1}],[25,{"types":4096}]]],[29,[[27,{"types":73}],["built-in:print",{"types":5}],[30,{"types":4096}]]],[27,[[16,{"types":1}],[29,{"types":4096}]]],[30,[[25,{"types":64}],[29,{"types":72}],["built-in:{",{"types":5}],[16,{"types":4096}]]],[16,[[19,{"types":2}],[31,{"types":8194,"cd":{"id":31,"when":false}}],[23,{"types":8192,"cd":{"id":31,"when":true}}]]],[31,[[16,{"types":64}],[19,{"types":65}],[30,{"types":320}],["built-in:for",{"types":5}]]]],"_unknownSideEffects":[],"_ambientAccess":[[15,{"reads":["#options","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}],[25,{"reads":["#option:digits","#option:width","#option:max.print","#option:digits.secs","#option:useFancyQuotes","#option:scipen","#option:OutDec","#option:*","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}],[29,{"reads":["#options","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}]]},"entryPoint":15,"cfgEntry":0,"exitPoints":[{"type":0,"nodeId":31}],"hooks":[],".meta":{}}}}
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
{"type":"hello","clientName":"client-0","versions":{"flowr":"2.17.24","r":"4.6.2","engine":"r-shell"}}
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
{"type":"hello","clientName":"client-0","versions":{"flowr":"2.17.24","r":"4.6.2","engine":"r-shell"}}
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
{"type":"response-file-analysis","format":"compact","id":"1","cfg":"ᯡ࡙䂼ࢀܠ墠⹰ₛ⨢灓䤦栱䀭&℡ᤨ೨‶™堥樲Wؠ㰤䠧〬檧ᅎŢ尵礻ᬅᜲ╌⋈夥峴獊嗳䧊彬⢳ʰfጡ䊐Ōlဢ䲙獑җ㘱瞠傱▊祵ᄨ咸䕍ᖳ䮦嗵㢔ᤉ㛎άᜀג䀢㰠ተ噧0䨫րٔᓺ僪ö⅞ᐭ䬱怫熆㢀⃒*呋བ༲⻱拐挗笧䉬ᙇؠᗢϧ玑ᥙℋ⹌ṧܴ眱䋴  ","results":"ᯡࠣ䄬Ԁ朥ᢠ⹰ڀ■㚑䤦檲ⲐŒ≎ĸó⻀ᬵǸ吠拀ຨ㠠禥Ꮚᐰᨀ㢦瀠‣怫₱⧠ᝪ劭᫺⨡䲂ƴŔƄ¤ȄȠ峀˙憮牲凃㮓✾㸢䉧溔㤦⫋㗈L⨠ጳ౬怪ဣࠠ吡稠䄽ຠበเβ嫹籡㉮唦㴵᱀૦ᗨˈ඲â፼仂⃎晀吮㥳䰚呕睎⽟аⱊᔁ甥⏈兕ਦᬧ䲛敔Ⲱͳ敫玱畖Դ㎿Ⲏ㔊瀍吮❔ٕ垤柺㹃㻲䒦椾†犍倅㦩嬻䛈声←厯⩔ⵖ䏁᭸崹䰸㥍憅䱩玭፿ᯄ偬ₔଠH₶\"晠ȉᘠ᛬φᥒ⡥䆀⡵#䗩䥔U䓩凰瑈)栅椔䀭⍀ĈEࠠؖ⡠㦝ᜤ塀⑈ঃ∉㐠ހιေ㋙⫀䁦䀾攧厤㐠؀䍀 ة㌊⁫)猡嵀˔䪢洠ᖼ&ᮛ嚲㬧䊠懻㯾砛ǒŻভ堸ഫ㔺晔௴╧ᓬᢥǠ䛤矰ദૃ᣽Ț♐ࢱ䋺冪㽓⹁䅕ᑆ咁ᒼൟ⺆㩟㺰ĺ洸ދ娌஘஦䍵⌥斺嵯䐽伮ӵ䣼ᅘ楢浞䨦惠〪䐴殖呎᫂قዖ罌㷡喈⤱΃䂈ϛ䶋☹げ͛ഹÛⶃⱠ硄%ඌસĘ歨᥆⦦妖⧨神⡋ձⅉ╹⣈啋∡ⁱ搊㮎濈垞慳梁悙ཤȠ⡳撋佫涚澛把ᾆ῰彗戙㼿栛⡠ᕹ൴攱⤙携⃃⍁₎ἤ佤͇Ⴒ瀙捬л᥌ዩ央ⷪ礡⑈䖑⥈料Ⓤ⤔惺爻୙怭ᶊ㞙ᰧ嵃⼅္᧚᥌෡岯ᇆၷ侀䁧┣礲ર恬佅း妋⵻⠹‪⾉䡹࿛㡣携૸Ꮴ⾗▘潛愚垕ੇ⵷漚㽜Մ䃹᠄ᠻ⊦უḤ㢳ኄ炫ᾧⳂឆ䣧ᧄႣᓄێƠ摈慥⡝⅘㣦泹⁶滻ⵚ᳙筼ؒ๭ౘ椑憺㛉歛来潦筜昭旙糝濕壀抛䫾ᕷ磺呅ỻ仙ᬑ᫷箖墣㑮嚶်佔哈ጤ䁘᭕ჾ块僡妧ܓឥⳢᮄ䢧Ṧ㋊ᆖ䀣僥ຨ⣒夂廦㤎᠖倠㡆὚㑑䒶奆惟渲懴悭䃄㛅㳴㒉㓀嶉瓴ῷ೼㶧燫ၤ洂ᾅ䣇ᶈ峬愴杯᩹廘㨠̚⍌䀰嘡䌝㢏⋭䶋拤屣ዴ媸㋪ᶶ㳜唴䂍䑴䫒ဎ绪囬檮㰬ᚎ㘮秖忭ဤ㡡㫹㦭僃ᆦᥜ㮦嘑屮㘉幷▽ᨧᓒܡᚵ妈缪吋᪩᜾凟淵旞屫厼㦿ᘌ癕ভ㕗䢲烗፸楍ஶ๯排╨㏳ᘠ䚢㛌⚲㗌喊竮ᯄࣣ䦭◈畔悋൓〛䨂Ũ‴৸࿃キ㽇㕏净唀਩珋ᒀ䵁祻ⴍ㰹䤟⊲ᨨʆ㋇ⱷↈ武榍မ缢ᤠ卖ݐஔ୦哖䎁⦿À☦寜ޝᅅ此ж硎䃨⌌੺栠෸ℌᖒᑊ卺㖀僔̬⍩呆戠堢䏫嗙⌭䅠Ჵ♰؜⃅撺ࢼ䁽䎤⺈札䊀▥╸䉔਴䃨䬵᪾䨍࿱灎 #硬☨Ⴓ䌄歬⇦䒵㮦⌄♣ൂЈ瞰ᚔɞ値盉Ԡ⚦Ʋ䃢㵓妰ァ⍜扞尣兺᫠䄮ᗀ㮦≂䇊ἦ救晸䴥撢抈㘺ƨಒ䁞䟚ᖄ塞੔䲴䆃䛨抮䅍Ჹ执磠ధ婼䘡ᕋᄸ࿈䚱ƨᵨ界寴帣棂↼你䂊䰜瀿籀准Ⱝ䓔纭⪐丮䌱嫦᪂⿼拨㒇ⲍ䙀侲㢿⎩〠䦔ۨ㉰Ꮤ⮡㣅⁰ଢ咐䮠ࢡᣁຓᝍ⥲㵆ટ寚ྫྷᓘ̂绤䲐!໒ᕹ՞磔㰆冸熢峃᭯፠䬉ǥ䙡䖮⥛Ӱ憐䃊ᱏˤ⫖ノ䕢ᦪ〲ఘ喚⣆却䐢̮Ꮤ㕅հ̪ሺŲⶦⰤ䉸ⷀ䡵ᆌथ盙⫪ዸ䆫ሢⰹ㊟⪪娿候昹绀ఫ㖾੘儴ʭ焲ⷁ⁒ࠅ玆ᕀࣤ尦珍ኳ朦┚᳈䋥⥦ᕶ唦䫕‪沠䲠O໷ᖊ堖ܮ嘳⚾㕪敞䷋坉毚⬢䴧啷्暒⨬⩼媮ᾉ຦㣐ặ硤Țลᢡ⣄慶᳂夢喢⬡㛙ന 巄࣐⡥ɺ㖞凥櫊橫㹴গㅊ曉竽⤠統䂦弉䛁⪩⭋ᵨŶ晵F橄图浴朋口䓄ᇴ病⡰Č孻⒄孹ᷳ嗋仇∣㷷⥇嚧ᛋ瘽⣍෾᷻尻໴ᩉ⿔ബhㄣ㋂械䝤ᖴ䋫ᒮD᎕⤷ᓀᝉ乨憬≯敐ࡋ槅〉Ấྈឆ䁊䪯⟭奿䖤姉㓖଑㓕ᆍ僂綍抺梥汰䊺姺旈䭵ѕ䥥瑦䵋劦⾒ᷢ斌凪㭫䪒䟸Ċ㕞䣋ǌ氙桔֐㨫Ґ䪵⟔ⵦ噠俍Ჶ桕䊰ᐅ屇ᗒ氇⛵⭝囎秉㪯滽᧽瘛娓ߕ欣└䣹疱碈ᙨ棊ݡÑ圛倷ᒳ㖭ú㛞䚌爑⨃㳰ⷆ抸䛁ބ涔䔕㐩綈⹦槳॒ᷲ㰇巟栄捶䋹㮥咽冃桊嗵畚⣇௉ᵲ潬㔏⌚⼏ৼ奫㨴㎑⺚䆽⯏㜔⑝癞妁㻗棳⿳綟剝޼琭氹⵻㨨熾廔ᤫ⹐ĭ‷❀箮▏ນ为盄ᦥ汐Ꮸ媪Ↄ૰漬伡൥䎋儃ᦠヶ‴㍧䢞ᬹ㚮妛ឍῂ㈏㘅ݙ欣㜡᫊߆揯惺น媼廱᰽ᵜ洱㐇ᾚ៞翖㕲䴦ώᖣΎ瓗箅泺檈突瓍眙ⲹ击᧭亭⭗ූ㢻䧒笼綬崀淙寻㳞ᱍ潑浛㚋㷌࿶盕敐⾁儋櫄巇悔ፑ㐗嗝佄淖੾Ⳏ縭们婽敚ធ㲮寖༪耏⇼廃椸ᶫ櫋᯷㵉䄚云埿㤔嬍匞璇㗖ᤣ䐪ᖊ䰋ᎇ᪀晷磴ⱍ䨻䶢⥻ⱝ嬻㖶㣃澹糕䬉ᗋ榾劳嫃眳␒❦垈̸箴壪㜳秜朒㷭䪛᭒㈮ഁ⛤汏އề濘枠墷泑扰獏窙⻔緱ଙ㸅䫟淣峅ⲕබ㶇燎朩揍ᳳ泝哹⠉⫇⽜⸉珯℁⚝眯类ᴇ䝚ீ㡏则侑㶾গἇ緰䘑⇅磟ό幽⸔圾啿焃䖔盜䬉矃悙ਊ嫷晿⯯啨䶀湵㗌䷣澗楞㷔㰋淥羴†⨱妭䔅㖪箞竡䵝།և㭍䌭⮄嬤᪍儣崂୔㠧凜偌ཇ㦽屝䳉㬦᣽噝瞏ཧ尟䮭㜃ᬯ塏庼䘂彳砣作⼈፺ۥ嫔ᄂ卣窉䃍媀䝎ؤጜᠾ⎆硹䙔礀䶛᪰㐝嶌笪ߙ啜㿣➜確僜氿ᵀ奯幌శ影歐Ⰼ䰏来㫯坣ᰅᵑ㤥ᣝ簆ㄓ磃夜篇悻݋偢ᖃ㽭㫵孼ဇ垆嫟䣼涁缲㣨㰭圉䆐׻傜稲ླྀс䷼棁Ὄ⦛弬䴂僽嫋匣䞃䄊ᥒ剝л㬾Ⰵ੢ı㝷ᥱ࿜愵ôѶ侼娺ă٥䋂犅⣽穫刽⪎崪礿䞣嘃Ἰ嫫䡕缂烆秉ᬽ⸎Ⴎ簘ㅝ䔺࣊ڢ䣕琌䣶ٔ⥂壉儚Ӵぽ㨲ἥ䙓䔜欸ܭ磅婽ᴷᵆ䒷䄝ั棘㯸㔜ኄ䞖䘹崢̳筻篘㼝㬄羝㠹僽䜏索䑬⟌䀅䮞宰␠㒬¯䦜䑃┽ᣬே䧼⠼朸䗍奣焺੤䝂⢬⤰澁ހ☣㠵䢢ݽ坂爄❒ؤ⹢ᔀᾒ䓰㋃緊壿⫴⺂巈彂碼㾜昃棛䟫垣娾㤛䛄㬳暎㰱䓹䉣Ḇ㝎头Ⲽ┹℗壬⥢ᄼ擕פ⻔⬳多⟌⻃咰植䕼℔ಿ墸㨼㵍䜹Įؼ㜂瘇ァ㡺⌝紱䝸孜⻌漺累䖎䰂縻碩♻䆤㝃㞙ٲ㪢⨷ԅ⟁匭ㄴ壚桄⮌ᆲ愂⦂⡜㈩⍈戂⌍璈│ࠄ⒳刹ᓹ݇䳃ƴ操䖇䵳঎徔⛦㭳搊㓝祫䐡河㓻ڔⓓ簿⽋秄③䊶Ⴑ▬㏲㸎⒨߻媽䐇✺╶㳓ⴍ⣓碊ㆲᢴⴅ策㽲揈㓓䔼㋣㖽ギ♺⧓㪵Ღ敘⻳堀瓗՚⨔帲羏欘㸝㶿缠♒࠲撲 ȉ䅇栳㒤䳄ᑁ滠瘬䲆ᅞ৘㊬耆୎ᦍ䠴劄卂Ḥ亯ᄧᣤ䅹䱈力╟榰ࡌ洆䝗癛䲀妄ᕎ㨌ৌ䭤孊楦೼淄Ṟ楸ఴ乙寿າྡྷ忦獉Դ䥢峇ݞ凜燴䚤᭮䥸⣸䤆⭞㦸⧰烘ๅ㧦䭼楲婟橅㉂䎤䣅໮ག䛘櫤礭㞘瞤⽛燆灯ៅ䃪滞侜父ݜ奩䨢毛恝湑习䢅緬䖧䣂砶㉕ᥱ甅څ祼⦝䯬瑇ೕⅵ௄榆磍䖃瀲姅歒☊㚲眄毮☛䷒箅م幽侏ś䙇╲䪸泅݆㤵侂备ᡂ㦞⨲噷瑅䤥ⱼ杅േ㻵予乺祋䥽ൿ⵶孈↵㋝㈄㱙槯甘侦㓅ᕝ痜堣潇ᦴ†⥐橿Ἀ㟬祦⯜吙狫繨㋌匹᭏牢㈼嘾籫⚔઩ᜥ⼐ↄ拁ᵕᱏ↔綄埑潌⪂揍⾥丬㕬䪙ᴵ㺭䕠厦ᢵᩋખ䩜壥ǯҌ拙旉᳈ই઱ᡅ㋌沑氇⁎㏏ᖈ䭊喕櫏᩻⋗ᦑ歬⎉੶嬁敏㖉狴庙㠑籽୲帞Ὣa歟ጩ栮⇉䭣Ⴁ׌ƕ䮨攕嗌䑤ఐ᧕ᝍ䆆㎖彥弐繠㋟―⃉ᶕ挪堕禯΋ᎋό和㚒ᯚ៙䟏⎀捈屉Ⓧ具ᬩ叭䍉綜勡忥䃒₊劗 䵫୾婁己⢍ᢖ籌ᅍौᆄ⬅嵍ᣌ⭳拺嬑沉㪚䬑嗅剪ඟ⬦妺ဦ൭ღ園凗ɩᮙ峥犎繬ˉ录䭋卲樹匍璭抃䭀园ᤐ獻䩞幡⧋᎙殐奙ṉᮐ૭宍ᯈ㶗΅孅禋犜㍑漵儭揗㎲嶙㉨᝿᭒婍猈Ξ婖梍䢊ゎ尛庍及ふ寬ᆶ䬈⍴䪅僎㬊㭢嬻咙䲏㮊䭝宭䯯掚嬚屭㽪ㅱ䩂᭕昨➘犳命၎㕳㬳᳭഍㎓䯓垖亏㦞㫞徹纍᭸筪嵙弋Ⅵ㫊媑⦏侅㰽僵欈ࡡ猂峍埍એ⯿庵䌊䃋ਥ傁用᭷਷᠝ⰌĖݍ剅෫ঌ穷ώ㫎惹ں夑╋微屝姵㝮畧利埵䩅羯㱊☸⪱咴Ċ⓬⬲㓍䓺⮴≥惗┰⟲砧新摦⇤Ŀ೚敷串懑⡚棎䃒㻲ⳉղংㆰ䳂tペṃ⁓䗠ظ嶲՞摙ඈ⎷瘮䓯枒ல峎唼ㄒ止㲴Ɣᬒ楷ދ牁ᗽ椉䵼㩣ẝ㳌影毀㘥簏⵳䪒ᬅм睧竜咕㎎煨宐㙝ሹĘ⨷巩㵬䃵ߨ儺៍㞊対對䑊℗㪧摵Ὀ熆ޡ屝汍ྀ寧徕Ⱦ⹱ށ僚碍ᄒ窋壝篌僢䬌卣ឫ儆稸㨚☺幫ڏႝ͊ᾘ⎁ᰳ忯ᦘ㉏媩棪径⚹冱ᢼ杳窀匝崈唞櫃岝ᚿℏ竁喓ዋ䎐ۢ寱ƻ攎琚㔣䚍彩⟈弣༊ඟ㍟叽ಽ㓢檧再ላ熆⚎㥝䈾孬窠㖁➼牮畾㎑瞼ᔈ杺廝়㾶竚凅昻潭狸㠩䀐㺐泣刡䧊━橶㥭Ⴟⴐ᪢渳ろ洍競庖䎻䓮㨲䀓¼崄᝺㚳傌ଚے㒫⒌ഞ➦㛫▎紈揻坓䒺唀♰㭳௏唀竐㈭᰹⓴ᛵ᩽擔瓼᙭ᄓ䑿宍㪦㺫ᆼ恸晴宫⦾㺬林圝䂫榄㫕啩⃭⳼欹㕭䗉洇暵凫㰮撚㊙㠓䪽᎕✕㑋簸䌀⫥カ䦈䫤⭍㛑᥺ۥఅ㛽㖍㫿ᚉ㲣忎˲㟧ᘫ࠽崈堎㒍璾䍷⚍岻㮍嶘ޥ壵᭿⮶ឈ㨁᲏挗宙㦎ቻ幹᠞㈠‬勤㬯帕⽿䶯囯堋媊泵᮶嫝筎䔇᜿巫Ꮏ眙杝㪥泋䛮坋㢻櫹֖➾㹣ᵼ朊㩛ᕥջ曾㮵㴻啾ᜌ㝫㞵狿㓢㛰㵻⚹ᢌះ媋ẽᱦ獈㞕楾嬌坽嶫滻挃ة㭓≻㫢栙㳓ઌⶣᛣᓫ␩㋨獀皽叐㽸㛖弳䣹滲柇〣‏䜓⛋㓉䛺垈๻ㆻ࡚朑☲婳㟎滺⪿㲝៻峽໫㷋⣊἗瘤獻㋊併㴠爵ၟ⋸໾㨣ᘍūⰉउⲌ䴋叆㼧᝸㻿嬧さ懼ވᏧ㠃ཿᇾ癬冧᪌➂砉妩敟㋺督㔥皊漉࿘熓呞Ỻ䎥㯋繜嵰໹᪻岿啵圴烽ݛ䬛ພ㏹╸ᛪ垘珍婘װ᪥徳ᅞ罨វ燳㦐啣㛭㻙惛Ě㟵ᖛᗻ嬚丽㧇❾槯寓ḉࡔ⳴癌礱礏仭俍䚩ࢽㇹ䱣㇕⎾涋箔画佘刞矎㵧Íৠ⽯㑷ப䫢互㴍ᗻ㇫㪂磋䑟䗯࿕媣䳛㼊⽇᲍畾ខ澋㥇嗩ᄌ俢熛⣋ᘄ⻀痻໎嘛到羻Ǹ㢰眛ᔙ燏ෟ䜫㌻㩿⇺材耋᱘呾ྚ甇络滾⍮㽷㉞㗷笛傛忻ច໒灷Ɏ㛩⼱拧毾㞇㉘簓㣙ฎ癸岗熌奧矲瘛㷙缑઒煚ᢏ昀⼪熋ם搕湑㮋仿೬༽㌗ᵛᴟ掰耗啼ϴ⋰樳晽娒㰌玝惺䐌⟣㜇ኘ␀ᙫ㝡䧛␘湯㶕匓䷫杢糧⺟㛢㊓㙳⹘ㅢ⺖煯㰿㻰信㍧潘ؐ亁㲋_७⨪㽇㑽ᰄ๊燝⫚筮笊矕羯槠㭘搽儉磵᜞玏㇜娐ῌ秓仞洗】瞝綿⻱ོ笯⮜殙亱纯ড়Ἅᾱ眛姟㐋杙瓗╘Ⱆ㟂瞛犿䏧仩琫埾囡濒煿匟古篐店房凼簋璏͹㙹幑夗稾㸓団緭睼仦幯孛㠩Ϣ石瓛ᔉ⸄ẓ紇ⴎ᳡㿼綏淚⟽➫ṇ㽞◮友綯כ簘繞㖿ஜ爉纫碯伟稆垹澵涛寿⮋紹盄ཎ硺㈍矃ๅ㥟溛㝜ᷕ⧭洼⳯ᘍ呞䌛緈㏔㻡櫧戈⾬፰⟼缶嵯僿啞ズ昈බ㺝㭋汧Ҍ欗㟸弸痆痄办ᅸ帇㿞廁⣷沏⥼礓濠佻涓㖏属㐚䜈僎溵算想᩽檰旼⃑ᵱ牕坎暛䀺枳㙞祑淠翜委ߩ¾洀琍䐞昙ᬊ徤庍㪏懷㟘猓⁢䃅㳙ㅷ䔞娧б濆幞㠠”⻜抗忭℈ˇ炧価ᖋ怀炇绋稑殟⹴㸕㡙惷㲽琝䏾⥙㸆ῌǞ礘ᗀ潝盖⁏⃴Ȭಯ䌡Ồ㢅汎フᆔ䝃ᣨ䉗㒴⍂䊔⑑剦Ʋ斩ौ䙀Ϩ濃ヹ十⠴㬣ࣴ㎔ͦ㌳㒋冺摍ᄠℂㆭ♑沯㈣䢌ㅑ处ܻ湬燍擳ٜ䚲➬⽁練ĵ網ㅐ⫮୉吁゙ǜއ溽Ǭᯓ塘䥭嵩矀㉁☧䰌矃Ǚ⪘ᔠ䝝䤭㿹弡̫瀥奆Ⴆ堶ࢄ䅅櫶搟⹵爨ᩱℚ涴঳僾ᯛࣇ㯃㻺ࠓ潟⵼栭௱ὢϷ皨巎ⶥ㬊斯⹘䠱悐庝俷塄焕㳶ന〉㞙⸷➧䈌־沫ቢ淕硖͂㶂矤⺡〘檆炑⪂㮤ᰠ徝渪䑂宗㴡ॕ幁㺹㨍②⛳秏⭟ڼ∑畫Ⴏ尬猛䊶㤘➄めᇑ毲抿⛣␮濮杋Ζೀ㛡樦嘈撃䆇֗挀既厓ቆ㜪⍡॥䮡㬚怶ᑳ㺋㣗挐䨽㎇㱚烠㓞ฏ咱夤礹綰缟姤ᦗස犗婙୧⋁છ䩱䉹弋勜ᄤҷ梦ቂ匑≓⤍䍓痴⛡䎤ഷ䑼ㅬ䜸ᑨ咢䞕㉒羀嗍ഀ⊦ḧ漊寁Ἃ㯾汏㇃䲫⫴墭ⵞ૵准梤瘆撟凛਒ᓯ၃劗お瞇綍ૌ㍡ញ⌷ᾬ㇏㬭毅㙢従໱⣳ᵶළ䴮䦘ᅆ䱬幺䙸ᶝ⏥碕޷ἷᶑ๘㽑⛦଱碑ᄬ禒ᏸ嬣㵔剒⭺簾෸⸞抙ഴࡻ慩㩾ၝ”唖䡆磒挬ᐿ䙁繦㸂ಅㆷ孶ᤨ橣ᖗ⑋➝̢౐ⷱ䑥唻疹䇈䒇溨疢ࠖ䏨炽哯जⶑ濦伂悇冘⯾ᨸ窢〨䙖䣷戹ࡂ㘁䏈㴹㒏纳牛毨濃縓䡋墥ȧ࠴㰩ࠚ册粝湳䙪ᷝ㓃ࡨ⹘ঃᶷ௠ⳮ曧嘾呦有䗂ᮧق笪扈磃紦玧䡡䉇ႋ硵燠➖ᠤ惂ྫ⛾為⏴䯂⎎هႾ⟋ㅇ㥳滤䂂ᚫ穇⦟䊷ᔢ㡑则Ժᱸ㇢❡Ⴀ琽冯ॖᣙ扥璋廩ا㶊䉼眈Ⓣᦤ媳塯汋⒡屨琨ㆩͅଲ≭绤➪愤淼偯湆箟˿௒Ȿ䓙䐵扪⻾䑤᪈澂厱[漱籀ࡨ⪱⩆ʽ↬ॡ秡፷ȳ澯⁋瞇摬玲㖑泆唴޺ॄގᆸ嘲妩慊䄜絯ࢪ㴑ᕥ䢽碉ौ⓼ᅸ悲皪畈卲匀㟂㖉組掌抛䨍䜞ጄ䵝ᱮ牃攋挣ඨ⌎彄䜸䢚䈁䗷䤸佲㨭䇾Ӭ䌰䡬②ⓧᐍᩦ凓⛉ḯ㪲窩晙㔜፮䫪‾᳇ↇ㪍煛⑱ᡴ揔Ꭹ㹉烫㱟瑦㨖⿤㚺֭業␡ᛸ䂴⒩ŏ䓐፾䳂㯡⭆✳窔ᅓ䔫替㠘剨㹴㖅䏉つ␹囘㘼剤ᥩ╣ኴ暳ࠗ╆䄗戩䠵墩ὥ岳⩽熯᪃ᓝ㙒㖪ᵞ䣻ሱ亪▱玥⺶抇㇦☠ᆯ㧃䉶㵕咵̀ள䐉φㆌ੤凡禥᭘掂䄷楧ⳕ紂乀㰹汙䠹䲚妸䘾ᅌ䱜⭩㭆ⳏ᱖䥦ⅹ篇冼噾樃䚮ᤈ涃簫捓ᔗ㉎䱶㽹斪䦲Ȿ妴攑ဨ䵒㹫㕏攗刹䴴⁞暆䊲䁤䦣⚓ቛᘢ㳯恘ಸ劇㔖㤱Ӈֳ応幅␧Ჹℽ䞮ῤᴖ㋮伷夹春犼⚏䨆⒥湜䑂㷫剞壡ϙ匮㷱⊇㚵瑧ㅲغ椄敝揮㕌Á掚㎚⏉Ლ涳柝妜祷ᆰ䶒Ѫ⅒唐玂䪺㹉ᧄ綳屮戞撉ᠼ渳㦪ཏ⒵牺烆㣑ᾤ犰⩼㧷积ᢔ徣䝪歔᳔狷䳚⎙毆ය涤程攡ኢ缒䨬὘ޚ㌿獞㸡㕚窻傟楗暽ᑔ耘礮烰儞౪উᡦະ洡⡻⇶䍴ᵃᵢ羠㑏⍻ࢠᆈ❤偪咄䄰⠱¸䧃नᙅⲩ劝ธ⩑䮄睠䘹ㆸ慀˸氲൥⹑䱌片ฆນ߰漸瀿࿜䤷䐷䑠箒⿬箷洙剟䦦✱䈇憻Ɲ礷稠委横ࡏᅖ᳏͌低㫩岄Ƚᙼ׵❧ᢢ䇒寮ßᔙ㋭伒☉指ྸ粞榬枵楼甂仫㍏ⓛ猙䦎⢬挶匱溋禓❅ე橲䇫慈㝛૲ⷮ⠥ⷄ屶㊎բ◤刜䶲ථཟ粧ዪ⣡厙峄搱乾㤼❳ᨠ嘫ʮ䓂撺䭜⪆⌙㒧ࡿ橠᧕曪ᔿ⃸†⩏⋅⏽䱲ⰹↄ特ڕዔ䕸停亳⺯壀̂瓢⹖⫞巇屴粍▭祇ᙴ䧲╌♛缰஼乡㜉⤅况榋䨁ᘷᤲ旓浩䓖㴂匴偩Ⱪ欇䊲皊◗ᔤ曼噫♋翬༭䯁们㫥ᶷ熴奸禼䛃᪄栫❊灚䓏厈休㳉涅發楣⧌▇ᤒ奒棌㣝匞掚ⰼ㿅檵ㅿ䅪交᜝၏̜栫坐ᵅ戶⥼㥱≅౲䲆燹ᖸ圜忒ᝏ濠匏猁义㇅摵斷庙᥮✷ᵜ煼Ṉ䃎敫䯀⢉〙㼵๱ၻ▧ᔏᾏ➲痗煎䲵㋢灮⋙冶悾ᦀ庫碋⨪玓惊㽋泵䮥ⷩ㑹粷䖹ᕩ燖ᓪ塪穪ŏᓙ拮䭼⨫峵᎚⵵熓凯Ղ债滓䓌杅⦌牢Ⲿ㻉戛㪂Ѥ㖫㡚ᖊ獊⳪ⓞ櫶ෆ⧨㙢ၪ᮰㆚榯撎ᄪ㓜歉ୖ૑㋟䩺㟵楷㕿ං㕦◜寊祂ᣫÅൕ㋥⪡㍹⵷ឳ喁啠Ғᲊ憳桊㳝犺⭭⪩㺵徶ݽ檕啤ᘝᅒ椪⃊͉悯㉽⥑㯹睷噶ᛆ昐垌冴澪᷉今䪪⬵⬙⎡绵ㆵඃ慑哇ᖚ楪ⶩ㓄䳒⪓䴍㚕牴穲檆㗣䝎帢忪盯曊粲஡⸾㲥ߨ䚻኏溵嘒嵺榢僈ż拜䭌⽝㭩䯴⪹絭甦垞啜堺ω㻇೗檜⡃ⰵ⿷罺楲סᑴ娺孬珍煁㫺㊷⻭㐉㒋找嵫ᕐ䐭ᮜ漊⚮ⳙ糃毁⫣㏵᱖ᚿ呴嗚▮嶚䩊哩ᥒ䫲ᯓ⻥㞭㪵煽㦟喿埇ᐺ䌺䅍廙猔⭃侽㠭ᚙ㍴絤ڊ垿ᔦ扪䃎㭎ڮ⭐໠㸄Ṷ敿敤ᖢ咁助࣊ᙊ໓糞珑ࣝ⩹ᩕᵿ⎑ด㒂垐姫䍌凎墷⌃⿳㸥ᙔ罴捨㖦㕘妢浊ɬ担㪪ᩤ䠥ㇹ❗ቴ徨䴪⟎Ầ䒻ᢈכۀ嫖⯣㱍ɶࣼ厞㥄㕊噦琋㧎䛉ᛸ歳䤍⃭឴缼㎙䵝噕᠚䚊嚍ǃ⛦⪇瓞㇭氆惲䦋䷓ᑗᩔ爻捪⍒㒺欱⏍㤕۶佷֌䷐曖僆䛔䵌ۄ㚼娵ⷾ∕敷朏୽䷯⤉匢庻㒎෌曡ᳩ⻾㏍厇壹㎐ᇓ㓹冊潺⍈㧐ଅ宼楩㋍䌵僸ᙶວ㖗Ꮘ䲺ዉ㛆拖欴残⹵呶䳶卷ⶓ㞼彜絪䯬巜㬟嫇⤋♍燔ற捱㤯听卜砻⯏糟䚢櫪橍㢶ዴ㢉≅␥ܐ摰未牅ᑄ⍮䧸䐁㟄纱塽䅑↝ـ਩⼫徐ࣈ抁ଶ⌱▄㦖⑻ㅓ犣ۨ偠㦭⌮壩⊩䌌㕱㪁嚧楆其䖫Ԉ兺盻⏭淆囗⭄濋㩭䛖烹ᚁ儱㘎呦糊矏巖焋㍯乇㈥؇ዸᮊ⸞ᓽ冶淺Ȋ᫑瓀ᨯ䯅㮭秗䔸孴ᵐ㓣其呲䪊㯑໰㳄沍⯵曵擾㮎敘瑧ὴ下ㆎߏ˰篵⣶㆙ଖ㻶䮖⴯ᜦ凲箛槊ٓ猋ᨪ榇⣍⃆⇺⮔ḅ㑚囖妋獈秌㓾⩆伓ℕ䡶櫿獧嗥痃帊䙛࣌䟖䛟㨡梽⓹℗Գ㙣㵐᪳勾摺很Ꮑ潿孳⭡㖭翥ằ॥娝痥嬲䉻䖏㏚ۍ橶槯㡂⽔ᇴ割᷎盏岖厊↋╘᳟⯻ⳏ⼝媗绸㾟䦽Ⓙ嬖唻磉峂绖窃椏⓭啗潲厀ᷩ砅嬞粓愋燄㻞匍⾅➽恩㥳ὶ涓甍僞建晲૘Ƴ殠卝㔍ѷ烺歮縍㔻῞燪緈࿜䛲ߔ浠睭栮寽ྗ混皅嗾嘧缊⟏勂܋溛∭策ေ杸絼畁殾䰧ⷬ⿗朅筃቏㐣጗䁘⥯祰ྃ埡湛砼࢏⾁ި᰿Ᵽ⃕俲䮔䌳㒲岺瀋㠌哇Ƣٴ᭕㐽䣵屖嶙ϖ嗒午值㍋ᛆ┎⮇瀟ャ是⧂ル᱐垸㻞榚枌揂盯听ᦃ㩍ᬗ哺ࣦ䅣璳圖椋攊ීǹۉ栰耍捷⛼ݱ秽㛋ᅱ孛ᄼ滒䆣́櫍╃枕W⭨̼ಽ庮妚礿ῗ漞ِ⯛㻾Ю䮿⾛縎൴㙮䅦帼㢝䣚匑淠缍ܭ㲱禓絀璨㏶䴲⤬翉㛌篧湍㙃勶⢨䎂␔ངㆲ䃋㗊湞媴㬗ଯ⧍⾕猻愄ⷛ睮徒慚改燞╼⩄ᾛ⩣బ摕㽣⏽喌㣴忺⛌燑伖䛡潘戽ⴭ㿻椀ᨚ෸㓡僧؋㯍㺯㫘ᬫ㯽l晟ㄕᵅຢ㪑涺ᨹ₟圗檝楔㌝篴ᅗ沜㵠м㪩䍚》⢁䬄ڹ⧤欃瀗㏱ᾕͼ柙宠珦稊ኀ廍給᭢厣ম牕彧疤仠㓁廦ହ᳅懱ۑᱫ㥙橗⥑擽␐䴌㰩桪窺ҏᚰ䜹᳤朵ய㩚斌ᆝల㠩畻䪿ᡝ䇕⟦᣿㊃ⵯ奕⮍ᏽ᠊㐠拦⟮ⲅ眓㳶Ẹ狳㡭㥓㓽ፀ伌ㄉ挋梺Ꮕㆨ䟥ᳯ㉳ᮯ㧷㣷渻㕁勐䌧༊⪐Ʋ❵ᶬ嵳惮㕓愚͔䵷埞簧ھઐ圐䛣椐箝塯㱔䵫Ჟ䓂㽩䞆ʻ矄燃⟡ຄ汳Ⴤ╗䔀樝ແ塑忆ᡪ粑妼䟘ᦋ㗓兖晓攞ḗ哦㐒殦⚿࢕䨓✗Ẍ㎳篗㥘ʹ㍆栒㋱瘫曓ᒓ⚨⛽ᡌ璝殮瑗厬卣⩰偎弬ു௎䋒䏥沜᥽ڧ◸ᥛԲᑈ拲㐄䬎獅⼙䣵洱㦄ᴸჟ凊୒ᚻ傎籨੎ᯙ⌛൮⍱㋽᜹显熢慾᯻啹泒㖹Ⳙㆵ稣ᢌ桓淮⥟礕琐癴山䚆➼್缘曞㑬珣䇭ᅓ烨珄斮ㆹ獧㸎᲍凴筥᡻ⲅắ≟䓿綪䰠㳥嶆汾⻻ᇫڝ⪸籫㛮留䴄䭑枦弙媚京庍Ư婄峇ⵓ䣭ݚ禁猶㘰㔉䴆䲽㏒܏晈ᣲ檅勯ōᾜ厵䳜㲸侻漽や㈝ភ瑒斺ᷭ⥓拠捥࿺㦅禃举皒ӟᝯ欲悓㷶潟㟝珒ⷺㅙ䰆⨋ʖ旱ኟᩌ瀓ۙ㓘⣴⭦೥㠆榧Ⓔ撜䦭➲异燫㍍磝⽠䭽䴿噼䢶冒䊚冭䚼姇⠍众晗攕ᶵ⻈㩕岆玽⦆欕᝝Ჲ‫乷棙ଈᨂ㓛圵出挻ᗎស䷐柳࣮ᅙ洖⯋⿈㞵䭆暸㦆ূ囍ᵬ罵್ᩘ侇䯡එ嵵䪷樋⦃槁᫨⥼纝ᵍ໒拧Ⱅ䰹㷵厇㵺嶆分嚎殠皋ߔㅖङ珋๭㻑戭ᬾ㦛疫ឞ嶒溽ₖ彖枭䯠汝憾嵶䮽归㻪ဲᯀ手浍坛⳪向⾗ᐑ柛်揕ල✦墼粓䅏᧼㔋叏培㥁痶ό⚎禷ᜎ峦繫玄䃴勰ᮙ䶔〵呧孾⺛榡坾Ẫ羍ྯᇽ咗掭眗ᆕ獺⥿疟㧻噜宒汕ᓺ獞᫽䯏⻫㑍䳷掿序笑枿ᡲ絻ᰶ州嫨ᮻⶣ㥒南㭾䟱燖㞙丶棻囌䷛ଋே⸦㺕羒㛻疝瘛㟻ᷔ浕ⲏᓕ圅封琭巉矖ᦽᖟ戔寂湺篫᳎◕厐絚涍㸭伊۽枚෷⮁壨泣㏌ⱝ㛿捈潭㢍憺᣻஄㗤ۦ崮緻⮷⅗ᜒ㍮洹婪糷㲺㺉㗠皆棶秳᲍◖⃫㬱澎匆璗残䪟⊧㬸嬎焕揎叙峧୦⺏勹巗憻枏病瞋沚硫ᨌ㕲ᵡᮯ塷㹵喗䲎矂嗭睺Ḯ獻㞎櫘૾寢㒗㌝嘖䰉徎඾㝱汦玫ⴏߘ⛭每澳㾕宪㹹⃍涿瞻浒熛䳎䛲开⌴῿啖堮哽⡐䏽皻忬憓䋮᧖↓᯶䎶㔑策棸ୋ丟⛳徂捛僖んヷ寃濃㐕晗拹⫉痮䙫怌糛福忝䄟అ⻋㔞傖澹澜凾栜宁憻⃍悔櫢㭍⻄ゖ嬧䉘⎞㳿䘥忨笧⤾䲾ἐ欯ⵯ㛕珶ি掉ᦻ杞屶撻繯緑建孻池矃䠇䮐翝槡ᭃ崁攛柑Ý⥕׀⸨渥壛ై䯆Ὁ㫄㎢白憗㗲楗᥈ⲧ⻰悪㩠憛儑૕汢焠܅痰⋹䙤ⴉփ⇩✉⣊デൈ嶸㍥ᩏ㑾瑎䖑浗ᴃ晫䘾℗差堛屪獛∌⒒ἇ㭂瀇㞞䠖Ṙ⤀搜嚜㭁濧֌䫔囻ൔᷧ峁揇û検ৈ侻婑昧㜍惹܃Ψᶬ珽䂍⋋够䷂䬼䀞秧䜶岞⫼䝯㒪㱽䛮㋿侒␒ྩ岃㪧㊍晘罱捚έㄳ䵶▊崎Ꮀ⫘㮹㾋ຎᏙ㈉寶᷿㩃䐦潝礗䘔坥宑悧܎杕爈䮻ḵ㨫晖䁚旑⇰ར㼡睧☿璛䜋ܮ敂璝汛灚ጂ搂⟙姑態琼ῒೳ筙汀磓窆㽜侉㇁䮨㪏≝ᔾ榓盾术䷈現獎ౚ孓網ٙ㻶猇嶏⺚孢➠ூ翣森浿⒉珠婾㣄籧䆏暕ᘑᝫᰤ㩱槯㙹ᄙ⯐枢ထ瞇䂽忐㨍㰔ᵵ㨋浗偞ᬙ஻伙㭪恷痮ኻ䗠筓᱘硫岏剝᎖⏙⾃ᡵ簛╽䯛瘇煛Ṯ廋忖特ԛ⏐佹㽅矫䔾㑔㘋㯱庺爵䐅⳿֞ᶼဎ㻕粇孼᫿㗯⮷ⷬ甃䋯⻚ܟЋ៣㠥昋㨍⛜Ḗ枺巨㢓搆濒椆ொ漁㮅洇ܚ㦟✗᝟瑚宓疆州➝喩倁夵翗⒎ޔ痼砜岆琳楎Ꮫ㌒ᐍ漛ᡊ敷秿Η᫤ᝊ汶盛䭎ᯙ圈䎹睃㲍枷☚军༛㟣Ხ缻悮ᮿᮋ㧑⾻᷼稛㯼岓ᇤ簎Ὺ瘝敎፺̖㮯併㳎絷㋌௚帝ᵳ侏㧛䉏᜿㄄推㞃㵼猷䅽Ҕ且枂Ử玛儾⻛ྈ㗹⿐秭耇䕿ݺ⇭ឿ嶢癖缿撛缒䟥២㺝皯ᢾ妰欜熆徐皝拪ᣛ䈗◁⿸紵炛哽㚞䏷枸㹞猍搮秝ਇ殫♄篅璯欌䂑␅ᮁ峱焻扎凟Ȁ篆ề崆睯㙞ᄟ㼁伤弹纻䘿᧚戌䯝⻯᯾挓ྏƜ痿埥岻ᰍ掿೘ޛ⯷Ạ纁琓汬ᮘ㼞矗࿐氩༮䍙⇗架ḳ㴎く㱽ⱟ፺㟬㸑牫䂾冝ⴗߚ濇㳵〛ⷘ⼝ᜪ໨㴇垶❛㨊㰙曙㴓烏禸紗㧿佐渉㱋潖◿处᠑Ṭ硙㩯於㶘名᯾尶箇剾௝☘Д径禓斋㛟疛௥朳㶡畗寍䳺┇䌰ᘰ崷↥ㄸ嵯⧬௙Ỵᾳ捣㙀㝉⺠Цஹᵦ䪽㒍⧡⟕ἣ璌უ孄ᯈᒆm権ಫẾ⹭槦䔯ሓ嗣〶䌏䣭砒䋒㦧斥塎缜ᤧ؟䀔Ꮲ䱩⴫឴࿮䏡磷㬫ᪿ璎擆播Ῠ勳披⑿ᯋ君ೈ帉搠༺瑅݆涜ᴑ擊ᅊʂ帨核愾䞽í䘳ᡠⰳᐴↆ擆ㆀ֠䠠*ψ$偨౸Ҡ急娺剔û恌̠ᯑՏ╋ᒦ䈗ᕌ㰉䖧恾墎彮ฃ缗ㇽ㎘ᐉ玭漅窉䴎漘቉䔟⹫㰭燃忼␗⻨濹㿒綗伏⃽䔋栝璆礔ቿ㮵僣៼彋䁋盾勞ⱅⰑ梭㺊≔ݿ綞ฝ㴩徆类璈ᗞሡ小ᒛ䀉⒗挠果奪矣⼵㵕焛䭾保䠅箨崑塃桟˥ஔ㰉㞉㸭皗烾㦹厌㞭噗⡋橳⋞䦅箠¤䝱䘑渁䬉籆嵏渑娙嘷‟ఓ祷砨⌜歉堉㿺粏炏凞嘛昦忚縻篗檬᜝尒爨羋♕稏䒟ᆛ砚ឿ従亵෉㢞瑛昛冗ڮᥜ刚䎐布䏧妡坣໗㲷笶㏰暃䌆⼞㩕簚昑匭ⴱ⾲䒅㻌ᇯ穡晏族䜟᷈㰝ᘚ且䀇ല濕徛⃖紷⇟癀ԏ䯰㮞䃠怘䞴徍ᗯϗ彶弐ʂ磐玝樠プ࢞擝箐⠑ḅῷ䂔㽹缐巼秱癑欣幇எᇸ!硍㡫灼Տ䄬᚞尣䠙㋅ ⁍ᐥ罩㡷粕秈ೀ᲏媠秞娣㘛株䀨恉忝瀶Ǎ糸ڟ狗䶈᜘㻀洢•䈣䨯灅䁖త岸Ȭ樈ྷ槊ἠ匨̝䐦⁠ᧃ:㠼瀰墱˻桮⅀ᦟ䓟֡⬢ယ氫㺧⁞徣æ绬͸ӛ焀ᨀ⓽Ⳟ⃡縦Ȯоㇷ習実縶㵇㢩畎曩䄏ᤞࠣ綘ᛗ⾃SូÁḨЃ稺癠ᒿ式῔䏼吀琬栀㿿⁪₳縤ʂҸཨ ㍀盞䬢ᘛⰮ堇す翁⃷縮絼ҟ焏檟௠粰䰠搣⨫䨤ࡋ䂈⃖笁ʓ秬౐აⴟዡ㢢済ር崬䡕炟䕔䈊籒ְླྀᾟ䛠吞ܢ丧ਫ㠺⡁ᡑ悪䄿懮Ф೘᭰㏗༡⡼䞺϶朋矬熰情༏嵤Զ支抷剠䍎椣䢧绖ᴇ၇㟜罐皫給ݏ煌汷䈒᪡东ᖻ㠒ὣ㡟抽惃縯˼स౏泐゠㦡㖢ᐤ㘩搼р傃䃂䈛ɪߐತᄀ䔀価塢㔧⸮栱俹乛ნƙ精ܸ༔ⷡ㯡⒢檧㸬桫摚_Ⴆ⇹ʡތतṈ㧟ǡ眢䜤攮䈵⡎ࡵ惋婍ᓀ֍炄橗䗀犮ᱣ杩焨䠾࿡備㝾䆵尠穐疯旛傟ʞ焍咦倯఺俲を储⣊䏕޶✄ᱠ㠀䫡羣ʦĪ氷䡞悈僰Ⅎ䏡ժଟ歈ⴀ䜰ண产禅㈵䪹ᢇჴ愺䊙֜૪䯈⼈ઁ䗼䚦楥ⰺ㑈⢙僜慛˥،໔᥈⏠呁㳡ᔧ支䈵恁粲ყ㘰Ξ㡯搰‏乏₞伝㺧䐫櫎׻珔Ăⅹ䳱ᤪ㐠ᆨ⡠刡巽᎘椨㸎司偆䂬Ū䌗笈সᄰ㧐坁䛣榤巅ွ㿪‹僼慼刓ӟ犀ᑸ㄀奡⡣帧䬫破瑁࡮罻慸ЏԀಜម⴬᪁ឣ灧᧥㘹硙ґ䵮戜䍟ܖ༜ᾰ【玡砝㚥¯娾᱆ࡥㄐᇳ䈼⢍皋恽䆐塂ອ歚㬕羆屐䲦焍䘡䐖㩢甂ᥙ幯㖎䏢౦ု圂ᡅ➼ᆘ慕䋼৶જჸ㩀珡ⵣᡦ嘮愳䱆䂟ルⅣ䉼Ү௔ᒈ䳐澡䫢ၤ太䄶ࡁ碝惉ᇬर䗩॒၆ᔨ绁Ⳉ㼥弫簱籋碒䢿愣䌫ܮ์ᩘ⒨燀㉂恤ᔩ㨵୳㟛圯∝糝㰆玈᪵䱠礞โ᫘ 昂ే⯗敁ᙷ㶯ԩ൜ភ崐耆唣Ǳ䱂瀃Ϡ㥘䤒撲⏰䙂䍒ᛏ仨暁࿣妥⠭愻籗ゟ烗ᆠ⏅։ठȤ❨䔱ᦅ祧ᡄᔽɁѫ烄ᇽ≰䙄஌ὸ⏐䚁㹢੦⪬水牏ҍ⢢ᅖ䉁ڶ࢔ᥘ⫐皾窣屦ᨪ揬桊柋⃋暈㱚٩狁月え华㣂妛碩㪌䩀䊡笸懊㵂䯀ಢᩀ囐冱๢ᙤსᔺが㑹É梮⎒ݙ൲᝴㵨箱䵂枫㒪ⴷ剏ᑡ䣻䅯⏌䝞লᧈ㨸禄⭃涤༇䤹穂㒐傫℥䋍Уࢊე㒨揁彂ݻ䌑砋≍ࢂ⣅懠Τܯ熂ᕴ剈圁Â㗹㖑ᴿ桝ࢍ㝦ሃ㵲䓀৚ᇬ䳷᏾ᒽ⾛劗㸄慽䥋՜伄粐嫸䊧ӎ䎟᥮喔≉⪔毅߿⍔墦代б禓煂滳唿♞电圉窕寎琴⾳ჼ冖灚䞀౟漬㓨潱㥃⍧ഭⰾ⿩⑯椉冣䐞䘱ྺᵬ⚐椎䀝暘㚬稵婛梛₨冽ȼ票૟⑗䀻᥁烢䪙⺩व瓮璞䢧儲⋁䕃කᖌ㓈䬌矢昙冫瘻穓౺䣷ㅅ䏽䕱༦䷘㷰憖㨜座ㄨܻ䑍䒍⥈内嵔㭯眮႘㌏㥑埼➦ᐑ䜳嫳ᒔ㺉ㅙ⏪筪䕖ጤ㳸犑ểヤ礩嬵汌䂍缼ᅳ⊊䝛යᇄ㢨堡ポ⚘梭᜷≌㣎⬮廾᳉䚥琮῔㟣㲦溢⯙㸕䠼湀⁰Ö煉≛䘶唲᜼㰸䊑˂䧧ڨদ穅ಕ羉焮扥ࠁତᎬヘ绪挃瓤䂐漲ᑢ屨䃊爋䎉䕩炫搸㞐䕖᨝柤ح㜹ౘでᤋ兴ෛ䛬僰៼⌛ℑ榣でಪᔰ┭籤碳⇿⏟䓭พᑤ㇈灑曃✦媨ጹ⩯ɪ儇煏⍧䘰ઌᑢ⹰≑᠂弫循搳ṑ汼磷ᇸ揈✃଒ᾬ⪐徱⁬弛嚨㇩๗㟈⢽冲巠пາ掞䑘带吃〧毓ᴾί޽ᬻ熼甏䗛ኁᄬⶰ欩⸲⑅䪨紽㿠ࡵ⣹煎⋑䠇ऒᓴ◈桑䕣࿦㪬墿橂਻磖ण≞ѻ๦ᩢ㯐礩ಂ㿤«ࢾ⡏౧䔉ध䷂䞮犈ṨⰤ漑㗜筧洓圹ῴᲃ㣲↨ቹ䜡灑ᨧ厸䘩㩣樦᤭焌摁籴悶तᎾ䕸䵮ἔ㛸嚁炲⩦玩㬷ᩀ岐च঑Ꮛ޸䲚ᝲ㡄䪑㈃ㄥ㡩炰ृ҈Ⓐ䦢ቈ⟯ુᜌⲐ䒩庲⭥ভ䢽癞≾䓘縷⊗䟥瑃揷啧႑⣂撚䮫ܷ䥚㦢䒪↦Ꮓڗ࿶澜⓸罩䔃̈́䞮㎭ㅝᲝ䢫Ź揊䕘䯮᧲㗤洩眳摦ᡩа祉米擾਌ጶ޹ହᡔ⴨澩⨽籄ԭ㒳乒ኝ⤈䦫ቇآ䪱ᡬ㖘煑瘃ⓤ◒Ḽ屈㿎擮ƞ⎪妧珆ጢ⇘䲡ᴲ㈚㙨ဂ羿㷞⾔॑೪▅ໜᾔ⛄劁ἲ儤㡭㸶祜呮彥ᄮኤ➜䤉ᣜ⚤櫲ႃᣇᚮʵ煌沌悩䧥⌺➢䰩ៈ㨄擩ᬳ䵄Ჩ䲱॒䉴⒥䦾≑┙૥ዒ✴嫩弝䥄⹭⒲╟籷ᓃ兽˷墿ฬ‛幈䦒␳៤偯㜽㥖粌㣳঒名␲䌊ᯪ㈴媑篘᧧㘖હᩔ⩿梥熠抷䠜䨉ፊⰸ緩祲䏦ᕨ㒲᥏咜₸⥣ዺ⡂䪭Ậⷄ䩉儳ۅ᪭䒼䵒䑠Ӵ䱠ጹ㢠䩠榒⾏ᡱ巃篦㉬劻䕈璌⣷⧇≻䔵቉ሇ䵈沁矙ᡅ䭶攴㙟屺㼰⧾ዡ╊乁ዊ⪄䕱⑲令䑩㢴ي⩽ә↵叺䕮䡵ᜤ⸴崉Ⳳ僇睮炻䵃⪜ᒥ楢卞♘䶭ὒ⯄凉潃㩥⭯獎㕋沅咿ㇶ匝䙷༪ᵼ⨤䇱㍝哇ᗓἾ㥓㉤ユ⧱᷃䜚䳲瀊⭠媉簳䏦啫碿ᵋ⪄磥槚厫⠊䵥ᙺㅔ有፳㋄惬ڷᐸ᪚僣榙勵┭ලỂⱔ掜ࣲ彥僮⊱䍔婽甒楫዗➂仂ᇺ↸妑礣ළᑫ㶀廮枺坌䦺ᐖᬄ们澲Ⲹ徉渂ఘӱ岵໤㪙⒋ℜ疲㨫凁☥嗄ж䲼偻ᖮ縃⡫ȸ墶㻖ᇅ䕋僰ᚥ䰿᳑࢜૦⨔•㍟׊夆仫Ǚ窋ง溯徿ᩞ᪜䌚棔ᒨ㙒劑壀⣬Ꮩ⓮䳭៪⦀䘉嶜埄捯㒷൏籾磎绋∿棂ࡔ搏䉬䕎⥓碚浩䖹Ő犛㒫⥛䏘䔡仃戚㿔抡㷽楦᫖䆳㱖ڍ┘ᤴ㍾➦侙ᘶ⦔炩朳㽅坮纻᯳汼ӄ䨏吉⒥໓濗䷌欱忳ߤ羖ԃ╏傎䓾榤剉䞚䫄ᭆ╠孉ἂᕅ䬕悳嵝᩾環槒⋈晜₭᨜⑴泩ᗲⶄ፨䂴㷶㢜ⴅ湮ธҚ䥫᛬⪷ᩩ昃ⷆӮ斺絗ᙹ泝憢䶠晭䠲ᦨ㬘俉挲组❨☵慈䚜悲ᥭተ攋痻ᴺ㾌獹ॳⓅ壬µ╄䱲Ⲣ⧌挤䕑ଳ澖⠔噹栲ᲅᴕি屃癥磉奷捎䝒䮻ካ匐瘩燲⮆⫨ֽ⭈ᚈ㓐㦄ገ李䦧Ἲ㉴掂楳㢄卫禺孎٦㔃樞Ꮑ┤䭝᱖ℴ綩⢒竅晨᪴捖䉥㔎㥯収櫌些ឪ㤼粮盜㞅勭⸱䭐㚖᳟榋捛➈伻ᝪ㐌秱≲冦曬䆻㥜嚇ᓤ憨冡晜ധṎ㇌壉⣒棇洨ʰ坛㪍ᴛ㥜厨朥䩝Ꮊ⑼䈹珳䢇᧪缵ᝀ皌Ჸ䥌㋝柣䧍᢮㕼旹ʲ㦛⛬̎䭝ባ沲Ṣ㌩Ԅ䬻ᓬ⊌兙咓徆䧮व㝎♢泌५㏀砣倓ᰎが惙⑒ˆ汨粲睆穬峟䨋卝晞众ၦ⇼䱑ē⒄Ⅷವ慖撓㴍⧍特敕䨙ᴾ㴴䐉㛃爅⤀᮹捞婨㴾ᦝ㎻Ⓢ䣩ᤖ✼乹Ꮂ䜄௩᮴⽌湺㳲禈Ꮹ擦珙ᯮ⟼傉㾒℆ߪ㎽汜ᚔᲹ稌父䞗䡿ᚂ✜愹㰓༄Ῡް┤㺑瓑禕㌥♂䪿ᬎ㜔枙亓୦士᪾捆⮲ᴄ秩㎫枌䷛ᆾ㌼晹㔳耒Ꮼᮿ佛媓ᢴ֥፲敼䳗᠖⯘料凲᳇掫瞻罀㺃Ტ榍獂敠ⶋỬ䮼侙㺳怇篮䤿罂䙰ʣᩀை柵䱍ᶼ㖼氙棓矆⑫憸䑃噺椕䤦碫壺价ᦾ⬼瘥凭奅㑩㪷᏶ஸグᥱ择枷䲃斞㛘ᶙ尒ค㛫䌸罓瑳ʲ構劮擠⤟ᐪ㼬巙㌫甆ᯪ㮷惔穠˪᥶ક⑧佣ᵎ㌬泙痳猄㡏䁰䝗๽㔜⨊犲䞻䳆ᆡ⟰滙㔪⧋Ө⟏䃛↚睽׆獳撳來ᒂ❣⥩嘝䂱䝩离⽏乵ⲡ㤶௧䖧伺ᎁ↬嶥ຒ水㝭Ķࣀᩫ䊿稆ఝ摐ⴐ尾⊬悥淓䈷Ῥ䞶杂↓ഃ⧍ଊ݋䰬᜚⎄癥ⶲ焵ㄯ°ᭆ䱾崁妧⍘暼䬳ᡮ⬌培㐫ᒤ擬᡾滸慻摳Խૼᕴ々ᨡ◜撉↪ĵ⏫㾾⡑憉哖䕠猈ᔐ⼈屎㵴瞥纫摰棭屿⍐ᆃഈխୢ᚟倁挚㏌弡\"猴ᥫ䁃奙ↆ˄䖍厗朐഻ᤩ㽌䊾惂ਧᔔᱼ㻾⚏ᢵᧉᶺ⏉䣩戗䝤ඹᆂ攛樲妱偘暔璚㹢ᗬ敓瘈⡳嫬欈皜的ⲇ⬶槥࿓䲽ㇴⱜ栔甠ฆ㦌䌶厫尶ⶪ㮺୞汾洁䘂௽時⼀ᭁ㘌紁梪罚ث汻ừ垽唖䖬崽⑅䱺旁㴏↙ᶪ⠆牎䦽僷禩䓒䕼૾ᙪ〟ᵉ䀂墥煲༴痪⩽濱Ų㴈◧犒ᖚ佯Ⴉㅂ䫥撪縺剌᩾䓖䩤㢾姸䩀枰⸪楡㊨⾑檒抷䩋厹⣋円泿԰犽ᝯ䦔婑げ䟑ཪ⬅ອ⾺啳穲抶槊ற᠋䮕懑ℜ䄥፪⨇晍ᾷ䣗癡⌟奔玈ᚔ⿟ს㑌摙⋲·湋晼㭝楼ⴚ煨௝ᚺ⸔嘦㢴䂅懫㜒噉硲⹏Ƙ㌃㦱䪁᠈⭏ᬹ⋜入穣吷⩯㑱ᓕ米㳋䔳狶״Ⱔ僱㸜劉㤒怆㭏᱾䳒憗䌞׉̭ڥ䢷Ό㧲寙ⱒℶ揨䱳ა妔挑敶匔ᙈ䣿᳂㾬檩⫪欷罩㶲䓣ॿࣙ䗀㌁ᑺⷤ惧䤂䷙ᨪ޵浊ṵᓆ冟愓斣䨵ខ䦈嘩㧢毥⻪耄㹎Ẽ糀档㒇㤰௻攤⸤呀岁㣥剋羶䝈桺䑍⺚匄৳䩠׽俬嫜䛘咶ᰫᄵफ丸㣣ᆈヽ⼋䯃ᐸ⫼彖➒祩㷫⧅潋♽泃ᦘ崌新ਜ਼曐⦂峱↤珥㉋䟆ཎ಻惓熙ೱ秏䬐嗸䧲壥⠲纵穉ⱷ柪㡱拊ㅼ䊹䔪ୌ砸䪍ḥ␷¹洒來Ï澴㓁ʖ拦敨⯞䬵䭜ᑚ㹑ᢱᓫ瘇潌楸糍禝䬆֚Ⰼᕔ⪘嵁㛼礵擋ᑵ㓉瑵磏六䬑稀珠᠘⠼剑⢪倅㙊湶㺐⁺䓞Ↄ疎ᥪ௕ᗚ⾼尹㖛ǅẢ⮶࿫⹳瓇᪺Ჶ斄ૻᑰ⹲廪✤犅孪ᑷ桊楺ୄⅷ撧ᖷ䬾᝾Ⱌ垵㓪瘵獊呵ϩᕽ㋎䖂檢ᕕ⯟ᓠⴤ僵㘯ᱹ掳䖵啌⸹畟䖜⋹旫૚啡ⱼ匥㑊怹࣫抄凫᩷瓌纞⋋☍䪆埉⽻ᄙ㫂祵ⱃ䝷敍ᵽ䫝㖛૭喦⌆埜⩊妅㘴䂥㋊➴⫊⵽㵃ᕳેᖤ桼啨⨇ᐟ䏪扩⡫䁵擏⾽婏䙠⫨ᕛ珋ᚚ⹼奅➨亥奊䍶慎䕳䓑╥ᴙ᧶䁪ᚪⴀ刭イ箥ݫ㙶⽪䍻䳖啣䋘㔷Ⱇ᠅⣲塵㈒煵⭋䀴㇊ࡶÖ䙵⫯敌૒吹⽚岅㷪䑅佊䁷㫬ⅻ歚䶇孤廻犢哂⤪哭╲咵捪䠆❊㙾㓟ㆅ匚囶䩛ᖁ⩦徉⟒壕᮪ድ㽎ѽᛇ٦櫬ᘒ歡哅ⴁᵥ⯢極䏊Ƕ㗍䩷㣄畨㪰◟䰁噽ⵆ噙⯲䕕皋曷綮㵼ወ㙻櫼ו䯲ᕛⰺ匍⎺床ᣫ捵捌䵶̠䥫漺两絀宔䂄Ꮃ坬䲬જ屈婤睴坪‬夔ᙬ䫐壒ⷉ摝╸籞筓ⵛ䘵特槥晾剽ㆢ䰕䜪⻏ẝ堺俕ˋ獶勈ݳᓒ⹪㬈㖉櫗撳⩖儍㲺槕⇊其⅔ॷ᳘嵢狑ᖛ琍嗡⬚儵⢢纩ራ䕄奪䆳㓈⶝⒱㘞橁嗻ཪ宁ㄌ捥ᐋㆇ㏊煸䭙ů櫉旨⫕撕⥰喡㘊搕曊᧏䅸Ϫᦅ擏男玻㯦⻔ࢹ㓂矕䤋䋴⹉ְ໏妈䊼旡殸呡⥾ᓵ⻺䬙寋瑦终㵸壖統㬏禚䮣䜇䳰娕㖒矵ᢪ實㗭ၰ㣛䶅粬ᖒ櫖圛⧢婍⠦唑ျ电䂋䎾ࣁẘ䫋穅䮓㬙⸃ᦍ㜗㗕䀼Ҥܓ枿櫞妓嫦敕櫟ᡉ⿎巙㐎い⪒⑖㟋ჿ绂䎕墠瘏䪈㜉⯦寍㧪憵斲⼶撎潼䛉ⶊ᫁私猴㗸䨮反㰦徭綋㥵㏋ώ㫅䍯૛嗷㉦埀⪚兹┦絕桋䰅燫մ湍絼۷㖟⭦周淑咁㩦媵⸊૴矏͹䛜Ẓ㬊啧氈㐳】圡う払悺维凍䝻检疒⃗旱᭒囤澉弳㢺搭㐊㧴滍⓶懞΂㥝ഩ㰬㖇䩑厾ⓦ䂭䰻⿴૩惵Ǡ㩩⓶⦭櫋曉⻟᠝㱆䈉ԻൕῩೳ燌㍳沖ֹ檄㞔毉刳♚廵ᖋ棴Ꮜ䓹Ὃⶍڸ丂ᐊ吻Ⲋ儱⨚䩭堺≗滈⃵哙䒇⬛痽⪷㡎瓸偮➆姕祋᮶⪏ⅻ绖却㫥㔭᯵坼⨌ᰓ㯦掵弻浔狌䳰ṑᖋ䊷䷝᭢㠔濺嫍Ⰶ嗭榲䓔囍⣳ཐୢ⚯㹰᭣ᐿ喁姜㉬墭㽊㓵ⷍ⳷毸掑碡粆ᯄ嗚䪇Å㢼奭ᑋஹ僋扸⇊碔櫡㗸寨㖣Ⳙ徫㔒癕࣓⁖柨箳ᛈ୤㫀䵔射㜍⮘᜽ゆ囹徫䈴溉ዷ㧋繁᪠䶳લ㝠溬濫⁉⠵஋䭔礓即㛁䵱㌒疢ᨦ在渂夫㎺嶕䂊㿶䢈嫳䗞厎嚡䔺檽㛍⼉ᘽ㈆䵭᜻杕攢ி◃獫狆⶚嫑埆澅坞⢺拙坣㗆摖棼Ꮼ奷܌䵨䮒㚷⳱姓Ⲻ嘭ⲫ秵冏Ά䓀䍱曱樋櫔禔沦ᝃ➊䋵䔋䩔⽈囲㗋ᮌ媼涩寕㝧ⴹ᡻ⴺ熍↺受䮎᫶ᣕ敹圎ⶾ宙㔨㜥唻㵆䦙硪䡖ᕉ㵺淍Γڢ丁寬㕷Ⲫ凙⿖播幽䜶⦍䵳槊殄眏䶡樸圃⺕喙㺖缍䗻何ᎍ㳺川玚盺ᖻ嬟㕇⡞勳㉺䱕㶊᧴ឌヲםͩ嫹䕝嫉嘷⺍吹㔦怂ᦺ懕㚊ࣼ⧞⮊ʥ䕟㋦嗦梎徃あ㎕㲝㑈䥌ଵ䧲㵮䲹㬚㌵䛸䈾塝㺲䝢䙫欉䟏ଲ椣㤧ጉ畼䨼撋྾幥䋽⮹涂㜈䘖໹獶祶囷൚孈㘞濾则〆棭㔻悵ᢎ᭻仒絫嬋疝㐲ᗿ⨁影侦䛭ᅓՕ乩⋵㻅筠᫯㕠歕㜆洷Ά㤒榍繢㪕㲋㋳巈▕㓅稍寘咾歩啧㧒晭䯻䆔࣭烾姒⮗प瘁⪼睷⦓嫹⺮嶭㥥䂳࢈୶叓林䋺姞㭶ݰ湺堧⍖爭Ꮣ䪷኎³痘纾໏椤㯏㜦毩卹㼖幹涻ᢴ䃍惿姛綕峌ⶥ㪊攙浭嶑Ⳏ乕⍻⺵⬉๳旟䎘⺩斶ᨫ啕梡厳㗎宍䚋⒖㮊痰䋗ݾ暸喣務䜕䐽奤ᇦ繽出ᙇ䞈䊻緙䭴⚠ᶳ㪧ᚧ⥂座ⓢ啍㎫ᛔ➋勽Ϗ᭯招ᐱ卜㞵濛啍㵚杍੻喔Î᧻ᧂវ曲䴼ᰝᛥ櫓強⛮凩⽺絶㬏ᇶ䯙箏㛷ᴼᵑ㑆漣峛㜶䪍ݺ怷缈䷲凈᝷㳳⵼嫠疮漝列⸆䷍ƻೕ愉巰ᅕ䭥⻹淛嫋㟤䢖晭⹤瞵㛋ූⴎ烸䟚槂⻇⥲嫨瑦棃媛⩎寕焺Ỵ爍⫼㯚桇㪭ⴥ㪷㒉楽嗇㖾敵暻嫷甋⵲Ϛ侉朕ᶙ娫㖝欓吗㌢´槻Ѵ儋䓶䏔ݦອව嬊痬栵嚛㍲烍紻ǖಏૼ䟈箄弓畽嫹喹棫孧ⷮ粍朻ᬗ三෼⟀䭽廴疍ᰎ㒔槜店₄嵝⯛ᾖᨈ㋹秅佩⺶⸚笔盼栥埛⓾樕⍚純嫌㷉௘䅰囅䶛ᏽ礦歹尵㦺婅⦛࿖⎋埰姖嵭䛌嵪⨸璮戾廏⍞揩ⴚ⽇損緸痎瞙ỉ嶎ዉ皣氧ᬿ⯮䗝崚䗖意嫽῍ᮌ纹洴竮啛棏啓⫞浽⢪἖綌㗾ⳅ㝫㛕巗婁皍榞庯㯎橍廛箔ຎ䟱珅㽱⻉絖窇矓氧儏Ⲷ挝伲杖堉⪼囆ݭ䣕㗃㰕㞎澿坎ㄞ匝˫ᱵЍ盅ߓ潼廥ⶨ᪁㝭榋嫿㛺箝堳Ḕ斉皻寄޿⼜ര㵏ࠓ⧏ឯ㚾篽洚磔怺捴俕厞᫴縄婠ර欠㈁ⱆ嗝栦ਗ疍ぜ䏘綃庰㷵尜䠄歟庠挞筵ᰦ埕憊ᇳዥྒྷ咧浄ܨᒴ潓垷崶䄝岚㈗爊毸⟇⾁㻴᨟笇瑝润岏⦞磅淋భℏ⿹惕庫梟଀౸ᵣ幀枾渮䡫紖嫉⒴់᎕绢ᵗ宨瓈ḯ坣䨞份瓚外㌊䟿⏇ឃ༌㼙ִ擗⪧曽㍬睨෩ᒵ瓮剷滑9䈴ᘠࣦ効䢇橝⟁⢽㪼䔮戗毄槪➌笄㻧႞䆪ܩਲᧁ劽䊱䍱⨻఍刡䗒ơ༞㰰禆抸䭶ቂീ䷐瑒楦瀣␫䈬ぢ䄧Ь申㚀䤚ኁ洊傱㫐೶ⱖ䀫㘵╝ᣒ紎䂀ᤂې眂ᇀメ埡↎૾嶳䁺偹墶峾ᢾ燕杭ࢁ呄ᆦ企䘺䙡ᢋㄔ憳㢓ݎಀ䴨䠘ݤ࿰ဠ婂庢࿺ᔩ䞊䳔仌㬩祡㔈㱰玮棑岧猉愺⣪桸㕑傂䌬䩊㦴Ყ斆㴱净硦ን摳⬳擑僤悆䏍ו͹䝄㼆㡿ݣ౦㺢⡍ĥ吿ቁ␯ƨĠ⃆רરᅁ剣⨵ҷ禮䉞滓瞣ᆲ㹟㲒༗⹤ヨ楽ܰኦ䊖プᑐ㍅剌击ᦲ㬖⅄䁦ϯ䔠ᢀ玁嫦⤸帨叏Ⲏ䈮ႂ緕๎䂽᧞Ꮪ屢ᗹҒ忦㖤㿝噮侙庚㰶割ڠĠِ⇐ჩ⠪℆牓␮剎‶㓋惋慶㓔え䛱療㭦܀ᴻϸ㫻嶢澟Ⲏ䞒䊚ᣲจ柊⿃咡纬․ِ纤Գᆲ䒙Ⴠ4䈔໨攀㥨㹧㤚ℾቿⅦग␵⏹ڛ呴ᤂՌ㢚妹慛બ礉㒦忺僧ἲ␕ڙ礝پ坨柰㞃溦ć䉁䷵㗾烯㝬䚨冒䍿ɓऍ⁾穸爀姓ഢ傪濥䂟㤩悧᫡ิڄ㡸磑旰倀⊣⽁ᠯ崻ヤᇂ☉۩ᒠ܌㙈篚簶╧ࠣ㬺⯀?䫸瓁箃屦礬㼺佾琧侹簨䁵Ĉψ嘢㨤洼ኹ柝䲕哩噜ᒇ∿爆兞ʐɂᲴ㫩␑愕ᔸ墭㨰妼柳夞⇣౤䟍⏾ɐܠᨘ㗐ས╡憥⢨协夈‰᎓櫩ཤ䖈⇘暤ጠᢰᖬ刹䅕ғ桀␺惢䞪ȸ撌㴘烈ዚś敘炾㉱⢝䦃䑦份䂭ʱὂㆠኩ櫞ᳩ㑬柏兝樠㣤怨䄁ᅸ䱀ނ㤤朿ᜳ⫧㙂碹ᣯ抃ᄉ㱱౯䠐乚䐾噴ᬩ捞ᅚ≮䁢ᅔ兦怮⢄傜❴䳱᳖ɤ沩尠੆ῢ粿湛⢔ィদ䎆璞䌉ᦂ㵢é挠็橯礽⑟䟥剙䦳₶♞笴ԡౄ缩咠兆㔚⨱ᦴ犇अ䳜䍒柙ᦠজȠᠠᴠ桁†缪䠪ⱂ…⡺䂄᎙*㓄敩徰㽇ᴚᠤ⤣柿ⓤ恤反҂䵅᪉抴箩煅ೆ奭״啓㊏瞥⧺╥✆⧈ॊ㡇㬱砃狇猊⪺啛ኔ挬oᎾ⇜䱹ᴪ㗰॥⵳竇൯᪽㕞檕ᠿ䨙Ꭺ⚢佉ᤪ㟴汉䃳⇆亄䚿ㅞ᪇┄槈᎜捻埅᭗榴监䜰緆䭯㤊妵ډ⺠R㱓俧犯斫慕㍑೯ㇳ೪➽¢䐒㜠Α䋀几#啿∖ࠊ㟸捱挳棇㝀堣ਡ⒄ር᧑⁼䆉ນ䨔Ƭ怩成Ⱑ俣຺㒩檀夋ᆲ挽籙೸柍ഠȒ᭖ầᅹⲖἂ䇸⎯凕捪ႽÐఘ෠ကᓁ䎝☘喸䠨䚂‿偟䃀筊壎搘೶໴⵸㖇䚠␤温爪ᡏと磦朹㎋烀ߏ役寍牃ᨡ✮属᲌㝔姙廵㲃Ꮻᦖ付楹䒠㾠端喸孕嚇⳾姂₷慩侚䘍Ш揅≠ՠ產戠儢Ṱ洝溃㌦煭䴺ݖ㩿䫹即宇ឃ涼懨皙泱ၰ☎暢ݺ֮㵸ṙ爀欍䧮县❚⬪礀冸Rćȍ˒㏂̹䐃⹚䢮奈捔坠/咙牓淆બ缿䯎ẓ഍ࠨX朙倃Ḱ࡬映॓笇監焧ՙㆲ䳴⦵ણ䞉俳Ḥ㣬禹筣ὠ珬㦽ᨥ暛U灧厁➒‫Ṝ㙘ࢉ棓⣁ǰ►筗嶧洅⼠弞柳ో᣼㰘љ櫓焇᫮␧ཛ嚟⳦㧰湦晭䶻᣶㦌盰㗓挆泂䮽ⶮ⺅洌ːᇵ枣ಿᣞ恹⠙參㾇新ι⻤ຓ㣨㧐獎ℰⶋᲡ㴼盙岓欐৯⯗䐪䠬怮䁔猪㈢㊇᲏䶼琂⺓紆䡌偺氂⺑ॆת猹殐⹐峾㡚֥猺㘶ᱍ㡾ڠ半㔅㈋捍ᅛ侗ᢦ㏂ນ䄓呆ᔭ枸⍙Ẓ⓫䨜፨栟൳Ѿ㈪و㪳㪧ຆ攉甆᪁➃䙤吇柽Ńᴿ契⪑䬦叽㷙僧也叱煑ɾ惷傠䉁湽ᒹઠ㰈䙸峂ᰯ౒俅㎑绬ᶗ寄్澞匯㴁掝֧㶚䮯橾㭙᝺䇪痽篁疈᪅Ꮐ湁榮檺憘类⒃᲏嶡ᑠ䭕㱷イ塌ز櫐ѫ愲兌扼懧উ˶晱ϔ橽皥棻式♡䎉㤦ᤅ挍橴䟍徕㺬ൻ㭂ྀ泆埗⮺䙍斚箮晰何熝斍◂ఞឹ慔巼⤧ᗅ䅨磰濂甉㤽榑ि▤䰌ڲ⹚᫚嘰洡穫䴦䮕〈ヶᗏግ仄巨䳮玍湹㴇♁撝▛濗⩹፷妛ன歊㑧៿䩗教㻲挅䁽ˣ坎扸〷㦔䮈圄䯎竐璹槣崰猞厍₦砬Ћ䳒⏃垂昉㴸穒⵸滰㬛㶅䄍䶷ग़㢾䅚㊓⋷㨌做ᙠx塤㕩⴩浮⒆揬䱾㥑沊晤秫଼ᇌ⿅Ϝ箲啓ຼ犔堦㣔廜爻䗃⎥ᅜⵆⱆᤪ敛ⳓᡶဠ᜾᳕䶡ଙ旮䭷ᝂ፤姙㺪縁扫㾛ᘔ剿忶ᦕ猅༖൹ᛠ咪梙㎟㼡䢍咶ቴ䐈˝淜ᾐᖪ䷚ۄ㖟 ⏊濥洃䚶ۍɿᅢ㖜ጅ新⇈垚⽺堹㮊羄扭⬛操剻杰▒㋭伱㵓ᛥ疲庙㥖怅勫䃷஗ͼ⯲嗑䫢↱泻ᛕⳌ䲭ㄐ懅峀塷佛捽䅪ঔ櫲㖴⬶嚚⻍䗙㎊缅巋汶⍎䎊㫗䶓ཱྀᘁ㷭㬴ತṰ㪠瀅䒼ö或杽ⳛි勵✐歪獻⿴岹挺烵屋悶㷍婻盜䖆澪㘁殉埳爬嫥㤒皎嶽ᠻ从昏埱䧛ô斤㷥回媶好ㄔ䕎六橶╖楿ᓟ▔ᬝ㗘䛊ᚡ䰪ᤦ㢠୥杋硆‣䕽狑ᒐ挊ᆽࣣ⦍ʂ᫺㪂瑵幣汗Үົ⩑㘧侠-ൃ嚤稠椺ᥜ䢕䫦䗁⏝暣儁嬎塜羵渶噖⡻㠥懑ኄ⫬秶◣⢘濯Ṅ㾆㹵亨䩖吣ྐྵ凕᎐഑䦦ᮢ䜀佑娳㼨懑涳㱧䊍ᗶᵓ᰾Lひ卛⛱丄ỳ㯆摭䮨校粡屠碥焧戩_ࡗ䃛俀䆰ຠᘠऐ亜ᐡሖ模焻剕䂛恐śኗᵞ෈Ὄ㚳⨡䳮娳䨡ஂ〹禶⯠曲෰包㲆揉纫㹶ᔮዺ樶媇曡⑮擢囪丹德⦶濭璈卖煣䳼姙焦W䑱壖㙘䐘䂓㹒᧭䦀㬶ी㳿እ簷桎⡌寱倢涿ث㔆㥀⁻ະ憌瑠䗗ᐪ᛼业ᯑ㛲仔䌅ぶ筍牻瑗侮曺ᗔ坩ذᡙ⍳東侯⿱䫖惩櫃㓡ⶏ㳸痘⮁桗ⷀ寑ᄛྩ多ˠׁ䓠毗憎⋻ҧ⎚㓻ᗆᯗ䚖淑塑㴘縍嚻殀校瓻懟掗㔋ዀᣍ籧䏙ᴓ㛶榍䧻ᤠΏ狣㧕劉景桛孚ᅵ↤䖈⥸भ牛畠ྏ⻺㷞冑⛦䳻捀眞沝奫㴘碽穻炰庠㴿爣䮀曶添ࣴ盃˳墵ㄮ焍澻罖ㄌ竿ᷓỒ盲Ḑ䡃㞎澭庛㣦業兛浡䴍ध₩䀥ӹḜ፬瞉测嗞Î溽甓ₗ㕛ᗸ䯒枏㛾倣孎僁滉指㚖槍斬㺖䌏滽ෘ箆᛼ෘ寏㚸⪋姇㕎礩笻દ༎◺⯈ԭ棦ゕ尘㘤滴甗㝴瞍硛㶖㩀෽ᷓ吽挘汾N̅ºׅ࠘ࠄ∃㙦䋯౥⣓柶໺ᶽࡴ႖䈿ݗ㖾爴㵨擰夏甤樭侏ἃ㡒箹眻䄷弩ɾ爰噛ಖ筠᯼䪮㙊弒࡫瀽垍巡;痁㰠✖唎绽䘫䞚漊⦶ᶂ皸⠧弗㓂孰■妖ஏ為俐䀩⻡⑁篊睖滛嵿㨮磍孛綖䞎㧽䏙ྔいIパ砃洚Ҟ㑸祝奡汦樌线䕞⾕໣㸓ౢ眑油ᴷ㡮绽圛ኗ玍犺妼垍㻲嵯Q眃漨䈗㠮潍歅怯⠎䁝ဪ构Ἓⶮ㭽㚭汧彵㬙ᩝ䰧琖㥀夺忘ᚆ缊㸒ぜ紥海堠ോ࠶၉ၙ⁆ĊɄδરᅀ㊓ᴡ昍㴥努㐼圜 ⏜傋淟塳㼦抝噮栯䐡俻䎏绾⇡ߢཨŋ僠ை罭嫛䠯㕘摞ᗖ率ⰢЊ㰚䃝â䞿㗈穔㘀ະฌ竺埖䮜弅硘F᥉ǯ彏㐢๰✧䟀嘎㔢刭ļ廦䒘ၐ⃑瀓嶈⨲ଽ濨⽀夏䜭⒬劊<倯愅皜䄙嬔௾杤ૈᐠ⚍⯾႒ᾙᔞᷞ޿盒㥈㧑䭞纝墧禔䨽ᗱᨦ䤎⇦縇掙ྕഋ嶵㍄ឝ亨甯伙㑝痛擓夾䏧篠ᅐƘ㼩ƾ欽榧猯ᘽౙ堣厉ᛶḋߖ๷ĸ㻴Ԡᢝ嗨浡唎䙞㢓〲ㇸ揶䋱ྂᶃ嬨瘤᧣摨㜯慀ᱟ檧ĝ戙㶶䞝眯䈈㨨爱櫝狧你崽ㇿ䒜ញል帞ݰⶪṷᣨ猎棃乧㗇㘛፠ᒛ䊁仫⑗䟪๩່㬓㌊ૃ暧⣡娽ᳯ咜劜廻⏊㭃༆ᴈ䙸瞔૝炠፡皡综别咘弒ㆣ᎞ບṌ㼩Ǳ擰֧䢯ై汝㟕䞅懴⑌㭷愭䅷崒㎴᳝旧ḯᎏ䟹⒕˧爚⎪₹࿴渄ᨘ瓎嫸㞸瀯㦍㹜‧攌໩෗䣓䃰șӡрჰᗞ㈠⊽ठ穝憬䁀ᑍ⁘ŕ⃪㺈罉汹印⣡䪼㢢嘪簽⨄ѭ➒乘䉠ˠঀᮐ⋇㵯㦠啛䀤㔏˥⏞椓䝛䷧寊㹸г䀸坮㈠世ᨩㄍ⠨ⶪW㝡䌭墛㰹枽坅ࢡˠ眣緒ԵE৫ࠎ䅗̘६禹ڐሐ㜀㴁䀣ᘦ…7巀篓⁭櫚Čဈಠ⮞摀㈢疧洩㸣䊥㏘Rŏ䌞ھऌȠ㇀㈡窢Ⱗģㆧ凾㎾䞽俛ᾨٲ㍘ᤐ㐰⭐元ľຖ 核玣え懘˗睖Ǥᮠ㐰Ѐ崾❜媨㢕㨁傕枓䅜ㇻ}৸ɸĨ瀡ᶣ䙥欬爡ȅ〣⮽朝Ῡ޿㡯Ѡ㝨⁦欯⭚ນ㔺栿健枫䃭˖㾌珹撓痀׮嚁ढ纒̚桀巕⃤၀ǿ᱉ɉ櫓䛰瀠䛡མ䄦窛⼞㏠箄㙽ʔሢ筙箤㊇䢰☣摹$洉伶䑪ၓ侧 㫚伤ࢫ甇甇␌暺ࣥ斁⧠秜ℐŞ瀁ᡴ瓎䩐ㄠ噎ἽⒾ㹛挕䘉␀ࢰ⃅᱆㶴爪ᔓ罇ཡ㚿⩧媛厘樄䯍⠆井ᷩ㿴牱ᇳ䛇⚮暾¤媝㔗⨆䯣➦几捚㻜禜ෳ湰〡Ế䅝牳稸᧥嶩䀱乭沒ᴨࣥ昍尧晗䉽佚ሮ甆旭␖ថŘ嵹䨒縆୭渐ఀ帎㲧熐ސ⨊ⷨ坴什©㼧㢉狠㉰碠䚡ᨤ䰰䴃籅䂄䃐ဝ⎮㧜ࢌ഼ᢷ䥮烣╝榝ጄ◲叛❕㞨Ⱥ䆱㟸ᔠ㊳䳯⾡⑙榕ጞ⨏䯃᠕⹪ᅉ㪷㭿廋歷牰繂᫞嚪㔆嘚䯚圪⸭ᱚ㵒犉立盇͏㮎曟ʢ㌝⨇呋杞倜廹㷈瓤燫墇䮖⹾敾䚑猔⻢ⷤ埱⾲引㨷涅羋偷჎䚏⻝ᢛ㬜ᗺ榼偠ㇷ溜㣈㘕柙箳狎ቿद⶞㔎瘚毥ដ俐慭㻴煌Ȼ糷济䭿㫛⦚嬆樑䮥坻〞ᷕ壒疅揳䵧䃯ए᳘௞ഝ暇ᾓ垩࿿湉如稄ᰋ箬ߏż抦㶟᝿瘆ඨ䠧め⋥㰃㼵氍槞㛮冠勛ઝᔢ⨐᮸㞀澄忣㠺甭毋檷奀棿竜涝ܔพ䯍₦⹔快㣦甉枋万ᤠ筿燛ᯚഛ໩毲㞊揩巈峆矡段䚨皏糽滝殕甉痼巋᥶漙徑㭺㐦᳤❗妃甎勻!眎瘀ᰁ㞵⹴帉㷊罅掋瘠⦎䣼旜ဧᜎ㗶䯥埡濆廃㰊眽慻妷ⶏᙼ痟厕甀丝䯂㝮⿷ɦ㦞㼅抻漧ᮮ঎緞™ጎ渒㑦㞮溬湷㶚㈕籄␠昱漽拞箜粕希孠溣岣㹦獅撘ӗ啯ᘿ◙ޓᬌḝ古㞩湶峋㭺畝愻榷淎¼瑡掕伏෮㰝㝧⼭崳㩎纈ӛ姗㌎厍㳝幝漐中㮷䂻¹廒⽞竭爨⟗ላ᷿炸㾟眐ⷧ偠眸ᆇ嶫㸾磝牻夗⤎ᏽ懛羖伐ϲ㰙矑濣徉㥾維瞋皗㭏ݿ৚ᮟ弍日毊㟨㝿廩㽰筽笛綗禕ᡞ⧻矕ప堳㰟孼澿嵹䦠ౣ渠⤯式῾欥ஔἒЄᮠ࿿澅峇㪡炽悛璗愠ၜ㢞侜弋ท⒕瞷澓幀硎窕治戗塖搎悸◝∖䐛Ꮞ䞕渷湰硱笍籄ǀ䏐ʼ⢛摕刍㜉␋.俲峠Ӫ綵牿⹷ⵠսじ溬⬋&䡒堔ὡ≐紮秅揋慘㬆⵿ण㖞ᬓ嗸޾堂湠㱧㽼箜ଠ᳷减浼⛟亢爒㸚᮹矼ṇ彇㭶窽捻窗嘎⺿㗜徚ㄧ槯䂤悂Έ䰻㹀祃擻䲇厢施⪤⚘⤥᧹T朲恓ᶰńʬݓ潪౏同㾦椬ⴗ㛳⒉᠕丰彯壠୹糓禨䛯䶿⤣纟崠㨎渍ᮝ亇ɬ穄థ撓猇㱎⣡䃜ⴜҙ㐜栏杫ἷḝ屇ؙ玓端ᶿ㮿洧䄫瘶吚ᑿ‹潛伄祢㻼拻爻紿㮍㊙⤕䤕䦃栛矖䆘̕㠲皂櫬崀⾿㉾勞ᤑ䬋ᗮ⮰㞙⿌㵨䗑睙继䂤⛀九⫝̸ྚ爟嘛䞸獬ᙂ㼘粺瓍礷䩯䇎✥䊜ᒡ㸬㗣⯟ྌẃ怐穾糅慇砯⭮௽抜ङ㨝Ꮸ䠘࿾俕帡䛐ຏ婽䬀精߯珞ᶗ引昔㎦ࢅ ᾢ窦灥畓紀瓯ᦾ᪚ሬ樏᧡㏲恥伓¶㿺๳掤ワ㟮͝歞ഔ洘䀫㎲對乘䇬砢獓擷儇၏孟૝ƕᴋ㧵ఙ杻ῤΎ㷹王愇攷㗯ԁ睝ᴓ⨊⯤堾篃倕͓幹粉熷氯㙿会楡䢫䁔噉㯆➒Ṑ㺜绎狫懻檯㲧罜㒝㑎ⰱ囯枢ᰒ瓓㺪㮧湉籫羗᜿惽ʜඞἚ㘐ࠚ⽴庂㵄社窳昧炯㠿᯾㯡窞昒᯷ឺ恜弡ฒ緾硽灷楯仯⋝У斕⨎琧࢓佌ᒅ㺀ʉ箹推⭯䋮ᵜ喚甞嘗叶埡似↚㸊硕礈ࣷ激㿗ο⚘⼟洐簎涥促倍㳺糕碓竷倷䝾⮽ປ洘瘝毮珯⽇ḯᾼ糜瓫緗䒏乿凟嗱䆔椭䣹矦⎤⾨帐ɹǳ怠ӓ弬ᣙ∉Õ䃙礛竷䄷婎ⱏ䬽䜓㞄緷ᘜ澞⾳㳜笄瞻秿⭗ク൬络ট䊌䟿н箉⹡㾸绰ᦃ罋慷畐癞䫜儧漋縕ហ俟滼㹕㤑纫篧煏འ兞⮙爜戞㗾៚त彏Ę祅疫椷汯疏煝殛焜䨓䐆ᯰ濭归㽆磩禽结䈯ʾ㯽ઞᮜ槨⯷1⾷䅊㶡粵犥窗䍯姾狟枚⣈嘛摒堌ៅ亚㺊秼㇢᎗䛏䫮㯝䚜ᬑᨔࠉ垳濓ὢ籺筹犧溓瘏㖿ᑽ澟㺔崉毳矷⿩㽿㳚禁∛洇濏簱ࡿ惘应ህ橚箣ὰᣐ绨窤㪝榥㔿ঁ佞炝✟ᝦ堋᮶ވƺ㽠́瘍繣僇ᛞ涝♝㏗␔搈ឫྂ徸糸粵㌫綯籏拾岞䮜ԗ搉嗩௡ὤ彂㺲缃琝扯耗䊑⅜䛚਒封⟯ࠊ濪㻘㻉緅燗浛厏拞ⷜ˟宗吖稍傟➦㾙㸴祆犣糯沇犾䲟䞝娝ᘁ栖㐇ᾫ庵㽎礓盋毯文෾㫜̝ഔ␯㯨⿎杳ᾛᾥ罕熛櫷汿俯㛞澝␔䰒篧埔忳侽㼼翼玷滯祮∎絟៺ᘖ弇槽玠林Ύ彁娋癸᷏縿图埾簡徛⧡俲㇢ཚᄚ⏝㤋甝每䕣庞˾஛樠ᰌ揸៱潶Ṹ罢罎ଫ燧瓿ؿ壝䮟丐ᐖ⌎濬⿱᾵緭罶畇箏硯ඟ犝㘜⨘㰅Ꮺ倌⿜Ὦ籲羮秇糫嗿䟏㞝㮾䀨簇≋瑮䞝幬绝稽眹櫯夏᭞㻟ਟ唑戶Ⰲ䴟忎㽍䏙絵燢඗瞿纾纟㞚䐞ᨃ娄〃漾♂緣糹玛晏䔇喾礝⾟弐㨑篮῔㾎怑翞籇瀿獒ྛᬯ湀Ι䊯搸ᰞ灁Ⴧ矗ΐ׼֠᧟垷༟喡歛䀩瀂珽怍㟜美㷀翙糦硿淗ɟ疞庝唁’帋ⅿ䣟ᄍZÃ簓潁挟昞┼ϜⰜ爛』࿽㾱滩㵉筗粗拿綏₿停⨜㰚ሒ眈⒃὏㼧㺯篇糦掟养┾㡝娛愚擕翪翾➇佁⇠ͿĈ稫禗㰟篗姰礏穂筧㣋砿竐种篐築砨競禿秉硖穿禉穽礉磓礒磀禒ş礁筁墪㠠Ԡ߽㣓磆磯簈愰ޠՋ剔碰㏩α笠ش㰁᫰Ԩ㥕硪媑祋祂磠܂稿篠޲穀ٲ穋㩉箿磶窋㤞禀ݽ秖箋㣼砽㤹碦㤏㭚Ȗ硎㢞㤏㰌笊ᩈޞ㠻㪐䎷͆䄏㬭㦐䅞㠻㫴秪z㨐礏㭴砻㤰Һ礏㤰Ѡ̵Ȉޤ䉅ȚǪø՘נØ߸٢ए㭘תƚ筲㤏㪚ȍď㮐ϸ٘ژ㦤ؖ等ᮤԈ䆘ӤܲA秠ʸܕ㯿筀站㢨叝碮筹硪穷秴磮稝磔箧篔稆㬣筧窣硖㮣礬穣簊礥磣筇碇禥秇祃篃箇磌篃硅窃磈݅礷秞笃秺笷硔ᎅ笄Я祼祶㤹¯箵祑㯥孁嫐߰ے䃱秳㦰ر筍ᯫ勬Օ祋厐̳孁ˏ笆竒⪌ܝ完Ґт禲礐ާ㡶簘秉㪻碉笨Ԑ窨Խ竻窬ӿ簏ᬖ砻㧿祳嫙礏㦛Бᤏ㥶ƠɈ䅕㤏㡹㨖簘֙xт㫄Ъ竪娀٬ڙ㦒尌߶㭓票ۓ碑㦟竴珢޸䋓㤰ޢ㢔䄆稛婰ࠟ箂Ѡѵ㣭稏禽笤筀һ禲޻碨ۀѿ硒稯窇㥜԰㡟祢ࠀޯ壑㠲܈㡢㩌ՂްԱ竿㪒њT㤑㨐䆐䄌؂۸䌐䅠ƪࠕ笢稭硑笛筫禭篺篫碑笼ࠐڼܘ秋禘筍窋禅ŠĈâ㮢䏡Ő䃢঩篍筻窯㦍笭㠻笊Ի箺р׀ڿ磲ջ稨ӻ箨֦穒܉碵箸䃛笿媢ޤ䆺ᢈ۷堺ᰈؖ碕㨖筶㢤֨总㡾竜ծ㮈ҁ䍈ֈѢЮ祢Ӑ凡Ȳ礃䅞㣚䄂ĲĦ޸⋫Ɋ㡭㤋ę箐ƨ捷ƷƬâᯤĊᬾæչᨎɱì㧠ͅʦm嬛ŭ嫉䃨ɷ塹笮穊Ն㥽⎝稄ܝ秮稴ځ㧙礣祧箔祴Ѵԙ箊秮Ҭ磴ݣ秖㫣社硃祔٥筃磅穅笇秺穅禔ރ笔ҷ篅禷笔䄬ٮ笅窶սʳ稵碀ٳ箋㪵祡㣟ġ礮ؾ㰅Ǩ懁㢖˧礦ô䊎ᤞݴѮ䌼⇒ߦ箙㪪՜祯窟硕竒⥪֪Ջ勾䅞䅓祐ܝ㭞ᩁٓ稕窩㯊ۭ簏笐נӤ祼ՀӼل竲֨ׄ窚܃㬒ٛ筳稚љ㮤䏺篤ק姀䁸总㢺媜Ӏä㥅娤ԺΜޤ䊤ח稖箊᯴䍄ࠒ㤏㭂䈖笴ոٸÓ䁁Ÿ܆㫑ߪ砻㯴笸ݾԏ㢺Ů箩ډࠑӆҌ㧎݆ޡ㧈цۆܴ答炄ٹ硴稛礄վا簄ޮъ穮ѧ筮ێ箴ֳ碖ϧ笊穇笥篴Ҏ׌箉孔և碌秃磾碔Ѯ㤾ތ砬߈؇砬Ңܬࠍ̵㮢䃮㨦硗硑ҬѨڇ㣱ֵ礿㧦穵禒寁֓穂ٝ㭌ӣᨄᰅՓ磍塲ɟ㧖ᢠࠁᩞ䂫磴ᤸ硲ϱ穫穆㩢砢ᮭ秫穭碟㩠Ҽԋ秧㫂筕㫩笩硦ܻ筠ּؕգ㰂礍秺ҩ竍砱ղݚۼڱ߼Қމ禚ְٛ筞ޏ㡈۷夎ᮩֶ㮈ج箈ԗ稖祉֢ӡxשԏ㣉ҤܹӔ᧽ޭᬉژ㥝Ҏ䅆ݝ礻㫔ၦл㦐䅠ǮŨ懆ړ玹Юٹު笮ץєᇹՙ确ה穧磙Վٴ֎窙ӎՇ笺磇窎࠙ގӔԥٮ㢥ރޥӅ穥Ӟ箾օ硷磹چ₾㠵确Ξ硱ێ㨉ƅӨ祬ݭ孁姵ٯ祌ݯ簒۴烓߯穴㢈䃆ɲĈϱΎƙ̂ߋ專惠̓ղ+ѲīԲҫ㪲ٺ޲ܱն硍ѲՍۚ՚ќ߅ٱࠍ㤖碝ǈؖ示ˉ̢Әਥ穩߮A笤ޤ䂼᪅л㬄䎐䮷»䇸㫸щٽױ۔ቸԏ㠻娽ʽڻ牸ʲƾ㭡竺̼㫽ع߽ڧٝۈ߽٧ޭᩤۜۧҹڹ禒⭢ޅށ篒߳硫ࠓثݲ㪰ܒܵԯᢓ碇ի۲竆᧍ᩏ祵֞ᣵչ䦷ן㪫箕ܲ֐֭܁ѭࠁѻ稱ԨњָߋײڋӳՒس㫜ڽࠟ礟墧ء㤹ާࠒ竉ԑł䐃ᥤ䆢կђ䉘܀ڡ܅݁孷ր穜㨒ӌޟ笜䂆礓笐Ϊګ۸䃮ЏԼԕҊޭӐ立Ԡ磋Ջׯ㦗ֱѽ穞ߍՂ܋Ոл㤶䃛؂㩇礏㮇媻л㧀䆖㢂ߟӆƶȱ䭆ᥤםݽԬոݛ礩لکۦď㰊䋲䍚Ǝǂ䀻㯾ȑڝҶؤـ䟜֗堷媲䊽߾ηȱ䧗㨀䛔Ⴟ媰䝤Ѱ䑯ڹՇݏݶᦒ嬿ԗ᧵筡ѰԿࠏՋ匑ᦖηӃ᫁ࠁᤐ䓻㨢篟㪐܏箐ѿ٩稐߭ыݲ׋ۋ㢋ۍڀݟԋލߛޢد婱ᨖ秴ۦѝҤ䇽ՏӢٽ㭁夨䕆秓ߐ䒓ࠈ抸䜙㣰ٕᮾǖ䈐䒍堨䕹䮾Ȑ䏸䘑㣷Ӵᦨ䕠ҧ㪊ը䓗ٲۨ䙍ұ߿Ӎޱ׍ދ؋㭜؋ޤ䎉߈䕯Ԉѽݢ㧠㤏㯥Â䆀䙴㩠â࠻㤈䛄䖺ᤠ؄䒛ه͇֮ѓۢӬ׸䐺䆸䜇ߓ֏۴狘䕠Ϙ䜏ԯ㧪ΐʤ䂫ш㰂ӆ˔䗌ᮏ篷ި䙗ֲ޼Կ秗ߚҗٻ硈䞗Ո䕟٤䖏㭤䗔䙦؍ӗ㪟۔ዮۉՄ䛔ჽۤ䕽߱Խчظ䓇ѵ祐䘰ࠟ硌䔒Ե۴䒵ݓ㪼䞱㪝㰟筡㧿ᠿڔ䛸䄰ќ䜓ᪿࠔ䔘䓵㨘䚍竿ټӿެ䗼ҿ礗Ѥ䒏㥱ߏ㪅܋כѓᠻ㥦ԉݧࠈ䑂䒐䉠䟱к̊䋄䠉л㭬笈䞯ԃگޤ䊀䞦јנ䒩ۑ㫸Ұ䒀ư䓙嬰䝁ɲ䓰䞦۳㢤Һǵ᣸㮐Ϣ䋜ݒ䖠˒䟒䠌䟄ܪ笣ڝ簛禳ڮܧ穙窧筣Վ碴Ӯӧ禣硎ҙԡ۴ࠉۃєׇ禺窃إࠇ稂䘇稾ў笳Ҏ㦾ۅ碳ޚ笪䘅竾ٳ҆ͳڢ䙢䗦Άו壞㪺䞾禈ࠊ䔞㫎ࠞ㫊䟾管㦊䑡㩥壞Ԩˡ㮌䆾㧙޺㭁㪞є᎞Ӹ扊笷ʔ硻˔֡篁穗᫷᫂㯱㡱㢌私秠Ǳ㨼ᡑ㤸䟀筑嫜䛞ٜ䞼䑓㩼䠇֔䓩ל䞓磔䟡ȑᥜ䔪㨆䝶䒜䗫Ѩ䕗ٿ؜䙚լ䘢䝍ܢ䝬䝿磒祢䘖秜۔ძ爖篑Հ簖䓝ե禮䜂䜄䐲䚭䍈߸۰䒚̲䛦݅٢أِ䝑㢼䞔䕶䑹ᨵԶ䑸䗴䚶䗪Ύ䞣ᦉ墬㯗㮰穷Թ妾䛫Ҷ篫ךպۖ䐨و䒖䚤䖖䞤䝈䛬䛱ԩޖ䄏㥰笐稖笅В䃬㥤хѠ䑝ǔ堻ڼᠻԴ䛌䟷ᠻ㬘ױȖ硁䚡䟡䒘۔䖠Ä䟢䜦ݝՂ䑿˕祂䃁䘢߮᯻ҺŒ䏤ӆ㢱䖱䖻ٲ䙬㮱䟮ł䌚Բ䞘ئߠ䖲䘉ࠞ㬞䜖㤂䠂䝝܂䕩ީ،䟱нҤҁ䞈䔊㨤Ԁ䓗㣄ڮ䐣׋઴䟩夅ܼ䝑嫱䜎䟻㨇ґ婓孾䔑㮅Μ碗㩾䙕礉䒨䛷ޘ䜕ݖ䠘䕿݋Ԥ䑹䗿٬䑟տ筒简ٽ娲л㢮䛔Ⴢ䆐䄺ǪЉᯤհ䒌䔈䊼᧱䒀ϙ̶ᦂ䠊䂗寙䗡䞽ڽӌ䔓筠Șܞ㢯ٮ䔑䙴㤂㬰竕禔㨤ь笈лߙ;&߬㤝݉᩻ѧށ䙂䚵䠖篰䒴䟎䝬ޙ㨹䒯ǐ䓂ӡ۴犎͔䠚㮛ȿ灀䓶䑴᧕䝆ᣳʕ䑖䛾䕖䔬䝨䛗Т䑼݋㫞䝼ߞ䓬䖢䛈䟬䘱䪐㰄⊛ڂ㡍䛬ᰅ䠙䞀»瀴䀹ᤏ㤮䛢䕌䛡䠗竢䓍䠇笍䖌᫹宑䕅䖮䕂䗌䕥䟩֬碩䚁䘽䟥䕤ؗ稘ܩ䠑ӎ䛦߮䕑䟤ڛ範ݵ䕓ݑ夕䘬㪙䒩㮀筂ܥ㫂ࠈ患䒕䝔䔫ڥВ㢔䔪㡃䟵ٔ点䞿ֹ䜜䞬䚬䚠礿礢䕭䙟Ԗ䙙䝤䞲㨙䘖䈸㤏㰇猰䚬㧀̨宀Ơ㤜ӸE䛷媙ˉ或簝үߤی篤ݮ䟈䙲䑃䕤۶㫘ߓ䝱䟻դࠚk䘽Ԩ㦓䛤䟱䜆䌸Ԍ䙰䓥䘾㮐䯲Ö㰍Әޫڋ䚈䚙䔋䑝䓮䓓夏㣖ۍ䜒䍯ظߤޫԧ܋䔁䞵䗑䙲ᰏ学䋔䒛磒׎䞆䖯竾᫃䗽㡣䚏ռ䛒⮛䞓ޠɪ㦕䖗㢧䐭䒲ԭ䑋ܬ䠐ܿ祭䞭䚗۹䖤䔳䑙䞢䕳碧䘖䞈ر䕼䌰ĩϤء䗀̡䜸ױВŖ㧫䛔ጺȝ壸㭿ᤍ䛔㭶Ȇ䚝ӷ䝱䜢ݠ䖋䖩䒑䓩䙵䕀ģԛ碣ߞݴ確䟹窪䐴љӣݙڙ篣ת䑣硖㨟ޙ݊䜙׊䓊䔎ۦ䜥ߥ稃܊䘺䝚䠔ҾجڳҞѫ˅֎稗碽ٺ䒞䜚㢇䛳砰܆䞧䔇Ѽ䠎䠛䛴猛㭏姛㣢䮾䚕筐ٰ租䛱秪ѫ笭祫窭祢碕ҵ㡘秊ֿԁҍ砭ٍ篋磭ҭҗԜ䑞䕭ۺש竭ࠍ筿չ䙞䑬䗲筇䟹䟻祤䔦㤍ߛݐ䅦Ƥ窓䠜䄡Ї䒻䈩ʰ▂䝾䛢䛞䁚Ɏ䆊ó㫗䐢碅䚈竫熕䂀䙩䘮䛓䚌䘐☢ᨈ䖚䒂䚗䒵䝽䞵䠝䛒қ䝟礳実䘶䗉䜶䒉䚈実䜒㯽篾㪧䖑㧈⟎㤢祕ߪӕѢ磫笠⛊խ窜䚹䙠⠑窀✃䛄硇䖀␢䓇䘀⓽硢䖈▞䟝ێ䒴簒䘗䘪䝹п䜔䉣ު䖯䙪䑎窴ۮك۪䗧磯䝎܎祊䐾磊䛇碃ݏ䖃ڊ䠎҃禥ڏ䘳ڷ福䛥ԯ䒳箺䞳硞ݱݘ⠅䎶䗡㨦䑳Ҧ䚖ަ䓙突㥦䓎磻∣䕵禄烻׿䘎䙕䒐䓔䊅ݨ㩑䓁ٱ祹䪵竪܈☟䙑碭秕Ե㡭窠Ⓒ♖䘬䝻竂礃䖭䠃䚖䘳䜀♨ћ礚׳ڇ䜒䖽㮛碝碭禝箣ԧ禆㯹ю礴ۣٯ䚤⟮ޤ╎ׯ䗴я䟣稙ھ硄⒊䘎ߔҏ䘷稊䕥ԏ䚅稏䜺䔘⓾Ԧ̄◅ӳ֍ڨ凞֝窦䛦䉛對̞؆㯮¨㡇磎ӯ⏴▒娔❔⑈⑟䒶䛸䊵祋勗簓筵ڟ䘄ᮂ┟䐬┭礬␠⒬⛑禬◢秷٬✘䙨䛭ݹ䠜䒀ⓞ䕇䗞䟸❌☥㩛砲⟌▗䜴䐿㢘➌␠✌➄⠌⒧箠Ƨ穙ܴԤ❪䛙у࠙端䖙ݼⓤ♏䙃篊䝥箃݄⚥њ竜▏䟜☼磥پԜ☎͎㪡㯱㯥׮㮢䅾禿䓭䚒⓺䙹䄆Ӝҿ᪺➅䓦稼䙓є╡〲⟨⒟竔♸䛸䀲☟箔䕖㥫Ɨ墈╹䤰ئ⛾䂰ԈⒸ稬☮ֲ⛫碠♲⒃䑠❬⑸⛬♒⓸␳䔱ݭ䜳䓟ؓ宮䕥نШ─ጵ䗰䔒♀ϩ䒖Լ䒎䜆䠟箦✦⚚♣䟓稾䗶⑎᧍ᬃ䄠䝃䑴ᯖ☼ظ箫笲⛦☸Ⓤ֕Ն◾䑫㣬⓸╸◨䒤䝒♌⠄⛇䓌┚㤢┓炔䍽ؖ稻䓑ᠡ䘗离ӟȖ箘ૃ墌☣ؒ▄չ֣Ԫ☘⚪⑪䘣祪䗣ּ◙Ӷ㡤╼❤➺秤⟼☮㣏䗊❜⚊䠃Ԕڜ┊⒅砳箜╮礄⚴╳Ռ⠉穑䜚䒢⓹禢♴⟎穁㰞ۢ╃ܡӡ塉䛇֡۾ᮖ♡޸䞚␾䖹᫦䂂Ӎ墚⚖▝墚✖✟䠖⠗䗦┸✮➁ڮ☟㮮⒬䗬⛧䚆⟗ےⓈ䟒⟏㭺❤䒚✞䜞˷䛌䔠䚜ࠕ䏍䒚N䛞Φ̰䜰i╋䝢䘾㤩֎˛䗄߆ࠖژ┌┪䐺✪▪䑾␤╾♪⓾⛪◾✙硞⟪╞◃׼⟇秞♄╜✃֞◄✏䘞☊䖄␺␲▎穅稆ϡ´ҙ♺⒒┐ΚǊɞ㩣嬙♨墙❚▴䜸䝑墋䔥⑖☛䟂ⓔ䉥☩ݨ㢿䕫¦☄ᮗ筅⠔❦⑱║祱┮➬╲☭䕬◚ё⛧䙮✤䓲磮▆◑⚞䗨՝簋ܽԽ䖽䔩䇽䕠䑷箈ٗ䒎䈩䓋䟎⛤ݗ䓙䟷䔛等ߕ④ې╂䊕┓窜祂䄭⠜碄㎳䖠é֌䟛݋䔈䇭⛩۩Ⓧ♎ۦަì㡎䘚ƍ♕墤תĕ䙒䓔ᨽ✙ˠ¶⒩筩⚛ܙ◪ȟݽ◗磭♦ӽ➾ǅĄ䚙Ǎ孍䖈䕸ݩ䛔ሌ᮳䝀䓚ɦڥ礏㬺ˤ㩝䔣◣穝⛢䖾磸㥩④▀ˍ⟣╄ӝ⑎䟠ºͯؑ܀Ծ➚䅠ˤ̘Δ䇌ᧅ⚰Й➄ڠ礳✚㪻爝姸㰀嫚䊗穳⑗䓳┳➶㥅▙㧬笿䟳➺竪碯䓃ȯ䐺⟪礼♙Ҥ␹⑾㥿䗇ݑ孓❥⟉䑴᭓▂⚥笱⠁ᮺ祦❕ࠟ䛕خ◑稅⒮╧䔵⛆⑮║Ⓗ硵⛑□❵✋ࠓ䓅䝅䑮䟦܂䑂ࠟܩ♉◘▹ރ⠗䘪⒉➾␫╴➯䝾⚼⒫❯䙼Ⓓ⠎筞⟃۞♚䙜⚃篊ⓜ➔ל┳ڄ⠊▞禫⟁═厺硕䕣䕕䠈懬箐䗒䟟䐫稂⟫司ߒ䖱┲⑊ٱ⟋⑲⑋窸⚃䞸▵⛣㰋Ⓚ٭䙵✻⛭䠀╙䯙⠑⛤ю䛅ݣ♫守ةⓗ㪻爖砠䐤ئщ◕␮䒕╝䖯⛘߷稥䞫䝅ߤך᧣ⓠ䑏⟉Ӓ䘇☝䗛䗩䕛▘⚾⛛▮գԉ╮֛⒣祯䑼⛾♞␧▹╏䙹⚧┇窞┊䖊⟄␺䘊⠏䔡ⓗ⚙◍㬎˯⒖ʡ䛃Ԧ竅Ӂ♶⛚▒嫏⛉䖚Ⓡ◔♀̠曈╻獂㰑ᡋ⚦⟮Țà昲⚅┷➅Ⓑ⚕ڋ⛱➋▮✋♑⟆⟬◷┻◮⑘❨ڇ㤡ʚõⓜ׵☢ࠕ┭❰⛗▜☯␫䙫䚯⑵䘦ۮ碸ɕ㫤䑛╇ڏ◉➘┡⚉⚯䘫⚛☉➛◡Ⓙ␹▿⟎ۼ♿⒧⛊╄⛿⚔׹✞❧╟☡✅箙⟏㮰摬Ӛ➴䜆䑀敀敫♈☝㤸攇犝㡀昪䆬秠昄ᢻ煻獸杀擋⒲○❊ҋ♆▀昵─敷⑒⟾䝸␰昻▬䕵♗◬䐰⚘㫗䛕❕┩䛐書Ζ㠾◩䙂☰ո摲ĥ筇╖ⓜ䝄杯奾⋸柫其Ѓ⍋☈⛋␸◘暷■➷❆┋┘旖䖱҆⑌⟷✰旒♘┚㬈晰攮㣟č◮ź㮺᫦۲䀲㤍⛒䁽⟡4䀭┑؄㡐擡䞭♤杤末䞯◐斃Ⓣ⠒⚳◩▾✏⠘⚨昤❦䔿⛾⓪◢╤➿⛤┧⑹⑈晾筹⟏䛹⟿⟹⟈朏䕙▞硗⛔暥⛁╶⓵䛾ᰄ柵䕡ԁ♟䠈懜杕稗祱䞔●篫凃⠜搷Ⓚ栈╊Ԡ✅⒘枠◱⛋穸⓷ⓚؤ枽硗▄窍ѡ☓壷ᧈڂ树ڼ䇈܂柫䞳䛽䜌䗬晨☾♌朾⚣ӌ攏┓☏⒌有▌斴ܿ▔篪䗪❃߯䙊◨杊⑜♈於枊䓈晼旈撄⒈暞签ܡⓆǙވ晎⟂朢⠚䑪磡③┛⛾с▗祁⚠Ⴁݨ❿䔳娜攎㢜斠攚⚈宊柈➐䠐䆗妇✂❘䘄᫹䆺敘攴擘撴晢柘斷❲➜䛲✵ⓨ䘘敮➵➀ⓒⓂ枚ժ旌⒂栖䞂枭ᰂ暘㦦枾悀䜕▢ҙ⟌䓐曬査⛩䙛➲昮ӛ┨旛▪▨摒末♨杒朹◒摊☧➹␥Ԓ斧❈曄␪柎㡙ⓧ❟⚪摳ҡ⑺䑗┢✴❡⑴⑊朆杢␡٢⑊䗴⒊枫⒁⚺晹㢠晖❣䖹ᨮ斍㮤䉏磻✄枏ӻ⚢杘搮⚴撀杢摴曢擂笀撵⑂柨䔚曮⑒һ⛿笮䖿˩⒖簞祛ӗ㦦ĉ娖笜䇢䑨禶⑶⒫夆䛾᥮攠䓯墒㢮曇⛸䍞枌қ妼㪙ʄɚǍ壮栛嬞敠О枈篮旺晎晚斴摬␵⓲▃䟚暭䠀村⟴攰明撤昚ߜ笈䒔栖䖔旻獈ؔ摸㰖䘬枦ݦ撐┫߸摲P暲摄昖摇▄猅ƚȞ搡斁⓴䗂╈♀ɑ攫֡攣壓䓅☄树撅⑎朷╎摆❚旡曚摁撎撚杞䗴昰攤昚撳䖤暧奯✣笑⛦搩䗬晬撠j䎑ޒ␼䖥♞景天擂⚠柄擔䋸ƺ̄㮿堢朌۴爵㬩晡暩条李摩晧䖘柱ⓩ敁暚杴晇䔎摔柁昗ܒ⤺˩◡䇦撯⑆搻㥭䍂䏤ԺК㦸Â䘹敜映杁婙方柞枠昵㥋吜砩曒⬅教擦ⓙ柕բ柙摗ߡ晷⟲⓴斤䟩敂晖祉朆❤䛧ᣢ䎕♒曘╆摐䗱擏ޯ窜笮擥⒑朅攑㫗爍ġ栈悰⛕竺攵旀斩朸⠅⒙摵擆☙旧䖆⛵搥旁晜ܖ䘓塦枨ς䓔ᮍ昚̍杅搠搸曾ᮭ曐䘊摹晀ƽ曓㧵ش◹摪ץ♵׽摡敭本⟀枩枴據枩積敵敞䟖䛍旸⑕摎➋㭺䟬䠖䙌䞛寗䓫䝥䛕攉擱杆暄ۆ柉⟆旌枉◲搿➨枌晊昆昛␶暹☼朶擊⚼斶擹◿♧➊❼暜⛼时栅硖昄⟁晢䟧➕旝奝摝稕杫▝嫓机旍ᩞ䈔⚭書䌓斔ⓝ斅◝擭擱ⓢ枀料敍暵✝書♒✤曂曌☄秈䓢䚛н䒎䄭⒍❛ۣ撈䛾摌晃杛❃暪木昼⒛⚌更▃撖柾✃栌曨晷᤼撶朳擿⚳栒枳摟❥Ӽ曧⓳斺䗳搢⚢䝞Փ敉䓓映䗳Ҹ柑摴ᨫ旳Ջ压爅更烧摪婅ĥ᩹娀₸π䈓ᯣ娏ᢥ姘惏⬈⃧斮ᩣɯ倾ᥟᢚ<Ꮗᦕ攧攫叧撞擔䃧构显᫧果攀㩹ᯙᥦÀĿéɇ斠͇敒䋇柿᩽ᣖזہ☪᩿婹ᢇ斒ʊ᯿夥䐹ᦃ玷杶➅᢯杣᫥⚑敗柿㨺㣓尓擔䃮Ǐ朵堯擠ϖࠒᨪᦏ摚㮋嫗政ɉƯ杨磅撽昃玏暮暏枏敋十ȩ߽昿ޜ㥥⚴㪿敀ã晄晖՟撯Π栟曓㪠ß杜䓔䂠ᚴ㦯摯朒⬰㤮ɒ㧁╢ᡮ㮅ᡠហ暠ŋ儈䊠ᔪ㢀ᚢ曅В䅴䍅Ⱥې㤿˸妴㰖ᰗܿᬰ㦿ᧀ㯚Ĉ䐇栈ᯰᡡ櫲桓氘儐䬺媉⃕䃰墭墌௾䇅奲ᨮ㯤᭡娧方ᨊ㡣᮰ɏ撑攈䏀ᒀᒏ斻傅✀ᓢ䎀0ᒒ窺ͪ宏ᨢ䏮Ɛ䏤ɪ㧖䏇旱ᣩ楑ᡰᑝ奰ᔇ昴䃈凰᚟核ᨆ櫐ᓛ⊧悐៶hƐᔻ焐ᔂ㣋㫗∴⥒尟⑞柡奊㪨ᓈ凿斻克倠°ᰆ汣ȵ搵■ᐷ䫺࠶珹咸ۘ㐵怡㐷䮡缣䦸㒻琴છྸ挧䂸妹Ո䀣ȷ䰷䉊㕣᠈ӣ犅硡猣悤⣩欩桡㎂ȴ環㘨⡻x全昹㡛尴᭻䄺Ǥ簴ҹ䈷Ⰶဣȵᗰ Ѣ੺…௢ଐ଴઀ǂੴஂ௴੐Ŕ௔ல୞䱉䷧琕屒૚⅂`䷒୷呠&ਨ屜ત௲䱤ਤ䶦௚ਦઅඅ಄ରu෼䲚抠⇔Ѩઙ磠șƟᶂ䲔⅒૫ጲ↲℡截₄A尤䱎௤઻ර೶䱎૮ଔ抓卹ᖡப淎૱ↂఎାਡ䶞卶ஔ䱰㷾୏玮猸泞ઞ଻Ɂజੁવ棰ű沄఑ப沙碜䄀ᱪ↯䲜䆨○θ䶂ʺ∓㗉஑浼山ைત↽⁋ᥩ੍౤働൷၃ඓ炭磃൞ᅽã-䶀⸎燾ᅩ௉動磽ා↺惴؄ń⳸呂ƽ璝Ʀ梕ǩ䄻焭í祭DȔ䱄ċ䱚ⶻ䶂Ĵⵘⶊ悈㸀䃜嵡ᒵઃද僣෇偀⃘⒠⃗畐ᅕజᲕం䴕ਸዿℭ஭௸⵭ர䁨N拳瘜׍ன⅜௎᳆洞涖淒䲩జ઩૧䵖䱏⋡ஊ㥧䰮䶋䎝崣ȝ䍈䱧⅜䅲඲ĵ᳡䴫N䁨੧独ƫઅⲙ硧Ƴ₦汉䆳℀੹ੰ洼㘃ᔖ஥ᵺ緃થ楳ఞி൛ઈˁ䕐੊൵х⶷ᏼ⇡Ҕ䷶୍槉஠䶬ટ率牺⁰沗ሤ䴧௚ளӶ䷸$௷ன઼搹Ⅷ૶ୠ䱇ଘçூ涇ூ䀷ୱ活˗జ૗஌⎥䍡୍㍶͓ᇼ䱓狥Ǟ䶙ᕋ泇ૉ洞⁆î䄯૜䂱਻થᆶ࣫泟䂴⧟ଈ౎瑇田斘೷㗞琤ഌ刊੸ҥᇕ砭祛ǒ䁄ȀȞ⇿䁿捐縔㌸汏䅤ઠ䰜ઠ䯒㌣IĦஷ狨䨫㲊౿૿୆৉૮䈀ா㍘牱䈇犢䶬㳛ଷ淸䯨䪵榺珛ᲄଘ䪣淿嶈䭎汙୊¯䳎ⅇ੖ஔᄤ䮶࡙਽植்ฎ焨爙௟↺悥੏ⵒ硷㇥ਫș₉䁄ǅா焅੄惍வజ䅐ᣵ੽兽ଯ䇽ે獝૿䁄੭ஂíଣ୍੓啣੄ഴ䭚ွயⒽଽࢌ䯕கక௝ੳ䲭੼䫼䩍દ峓㓜䫻䴡捏䅸䪥榄䰜஄䪢଼丏ચጒഢૼ䷿屬帄૊ⅴ୤ÁȠ䆧෽䫢塠ᅅ䱕界૜痌੺ⷸ୿慘ੂ淘௕憘ૼ૒ॴⷒ䳚௠㉊䭹崚੒䪳ਿ୹ᐦ䬨䴒䨶尪䭟䁨ଡ䍪䭹䷪䬪䈒૧畡Ⓚ䬱∊䰎熌઺䰌଼௏↼ச᳍ᱚ䭄䣚䪥梮௠㍦䭹尠-䍰紫䍱杪ᑫᝫ坫㝫瀼䳜䅭祒咓䓳甲Ⲽ搡睪㝫ᱪ嚅彫㝪䬉甠映昡Ꮽ筁㩝猈䃪⃫ᑀဍࠡ⛁䢍ძ┍崪࣫ê㲭殌惫窃ⲵ岬䒠⍭䠡ᑡ㞬士䀌ۓࠠ壪⣫䤠涂䉠倡禪棪䑁䍫㕙岬擫㹠ᓪ哪†㣫䀠磪䱉瓫擫ṡ䳪檍㡲ⵁᳫ೫峫⳽瓫ڼᠠ哪墭棫䦫穐⋪ຼ拫壪リ泫烫⤡䤡⋪㳫┘䣫䫫⫫䋫䫫ᮁ拪孭ያ㓫勪㫪冱䳫Ⳬ泪奙瓫㫫࣫恓ᛪ⛫嫫䤠ᡣ᰼䋫哫惫ᣪ㫪䦬仫ᓫ狪吓㪡曪偹ᛪỪ⦬櫫抬㛫滫溬䇫䋫妭⃪㓪奪ც凫僪㻫ル籡烫燫∼䓪ƭ⳼犡夡ᶠ絀ᠡੁ䩀⻪ᣫ㕘姪㧫䈡秫廪㑁㣫䢌◪䜀旪䩁囪䓪㗫㧫旪䬈犠䘡絀⁹຀ῡ旫ת勫㙀淪ᷫ،奂瀠㷪⳪૪绫嵀ϫ瀡ᷫ䏫⏫㳪当緫淫只䏫ᑬⷪ歬只⏫痫㷫۫௫絁⏪曫嗪䯫ᯪת槪糫ࠠᯪ毫慁ګ凫⻫㕙埪৫ᗪ繭㞭矫⟪௪ⵁ埪䬉ठ㟪䗫穐忪࿪溠俪䱈翫⿪䰒忪䬈⹫忪緪ⵀ။翪䕫ㅡ㞬お⁊Გ။恋၊㯫偊ᗪ溠␪ࡊ෪柫無⳽⥠ҫ竪㇫Óⲵыᡊ䠠烫䲍摋Ӫ柫摊䬈㈠㑊ዪ⑋皒䴨㑊揫৪呋㞭ొ㱡㡊濪ّ瑋ὼ栠桋㇫㟽䉋か僠犠ᐠ着唡⾪琠唠所岠抡ఠ抠ム柽扊䡊罽䉊䬈焠ఽㄠઠ䰽寫≋㕙㩋ड穋ي᱋ᗪ㩁⣪†䘠䒠䴠䒠 ≤䂉曶䄘ᗶ䃹d䃰㹤䂹d䀠r≠ሮ≠⢅ဠ̠≠岠≠ጠ≠剠≠ 䕂⁅₋‫଀૚䁂₉⁂⁂㍂⁩ᬰ9ᬰ M㒬ጪ⦪禪弪匜煪䆪歗⫷ྗᆪ椪抧㴗㕪斪吶̪‷◐8ᅀ⻻؂瀇ஈ⨀ᅀ㒴䠠㛛੐१△ǃሷ㗀⿨ᅀӐ⅘ऐච㙒䲓㳯㇄痀አ惨ጪᕪ柏㫒砬櫪䷼圀╀ටഀ‷㌪渒盻㛪滪䭪乒亨ᾪ縀ᅀ㱠ᰠ୪瞨Ӑ⩠ሂ痀㞨᫣ᾪ渐㾪瘀ᅀ⩠⦼亠ၳ⑪織⹠ⷀ਒措璀Ⅺ噮ڨ㲰໪喸୪紒匜硊啀৪囪䑊愨䆳Ǫ倒䃜燪䎀姪䠠ת䁰஀ᗪ䷪涠Ṋ只琠ʰ䠠Ϫ浈੐㏪篪侄毪峇㗀៪橨⍻ࠠ࿪峴戀Ṹ忪歈㭊痀J在⑰Ꭺ璀ᭊ楷㍐䙊櫢暪佗ቊ墬ᙄ䔲甲澃㶹୻㩯ᢛਧ᭬卣ᗧ㧗෧⟲绛⥪䜼䖈䧣㶄䲢滊撄炲忧㹤璘x矢箨த箻㮹⛼ᬗࠇݲᥲ槐ᐸ節⛀⟀Ἠ⠐ව㼰ᮢ幒愘䮨χㇳઘߊ一៊睊䋀ঠ♪珊忊寊硈㾧㠰┰⹠ୠࡒ䒊毊䂊䲊猛ஂ淧㝨Ǌ囊䕣ᚊ搜斠绊斠搢燊珇⧊姌秊垻㫤嫋ᱼⷊ䥧ᜄϊ䷀Ꮚ濊犊篊槈り䷀࿊祸㎊硈⮊畃ᲊ梊碊厊翊篊檊䗯㲊禠࿀ொ儊璊杓᪊䟲楅ጪῴ皊球⌊恒羊䔲湠ᬊ䓋ધ৊痌夬䗊狊玷ᖊ䷊彘⟰⎄㶊嚊劊唊凸⟊
... [46078 more characters cut, run the example to see the whole response]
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
{"type":"hello","clientName":"client-0","versions":{"flowr":"2.17.24","r":"4.6.2","engine":"r-shell"}}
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
{"type":"response-file-analysis","format":"json","id":"1","results":{"parse":{"files":[{"parsed":"[1,1,1,6,7,0,\"expr\",false,\"x <- 1\"],[1,1,1,1,1,3,\"SYMBOL\",true,\"x\"],[1,1,1,1,3,7,\"expr\",false,\"x\"],[1,3,1,4,2,7,\"LEFT_ASSIGN\",true,\"<-\"],[1,6,1,6,4,5,\"NUM_CONST\",true,\"1\"],[1,6,1,6,5,7,\"expr\",false,\"1\"],[2,1,2,5,16,0,\"expr\",false,\"x + 1\"],[2,1,2,1,10,12,\"SYMBOL\",true,\"x\"],[2,1,2,1,12,16,\"expr\",false,\"x\"],[2,3,2,3,11,16,\"'+'\",true,\"+\"],[2,5,2,5,13,14,\"NUM_CONST\",true,\"1\"],[2,5,2,5,14,16,\"expr\",false,\"1\"]","filePath":"/tmp/tmp-4001588-oVlrZeAKCl4H-.R"}],".meta":{}},"normalize":{"ast":{"type":"RProject","files":[{"root":{"type":"RExpressionList","children":[{"type":"RBinaryOp","location":[1,3,1,4],"lhs":{"type":"RSymbol","location":[1,1,1,1],"content":"x","lexeme":"x","info":{"fullRange":[1,1,1,1],"adToks":[],"id":0,"parent":2,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-4001588-oVlrZeAKCl4H-.R"}},"rhs":{"location":[1,6,1,6],"lexeme":"1","info":{"fullRange":[1,6,1,6],"adToks":[],"id":1,"parent":2,"role":"bin-r","index":1,"nest":0,"file":"/tmp/tmp-4001588-oVlrZeAKCl4H-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,1,1,6],"adToks":[],"id":2,"parent":6,"nest":0,"file":"/tmp/tmp-4001588-oVlrZeAKCl4H-.R","index":0,"role":"el-c"}},{"type":"RBinaryOp","location":[2,3,2,3],"lhs":{"type":"RSymbol","location":[2,1,2,1],"content":"x","lexeme":"x","info":{"fullRange":[2,1,2,1],"adToks":[],"id":3,"parent":5,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-4001588-oVlrZeAKCl4H-.R"}},"rhs":{"location":[2,5,2,5],"lexeme":"1","info":{"fullRange":[2,5,2,5],"adToks":[],"id":4,"parent":5,"role":"bin-r","index":1,"nest":0,"file":"/tmp/tmp-4001588-oVlrZeAKCl4H-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"operator":"+","lexeme":"+","info":{"fullRange":[2,1,2,5],"adToks":[],"id":5,"parent":6,"nest":0,"file":"/tmp/tmp-4001588-oVlrZeAKCl4H-.R","index":1,"role":"el-c"}}],"info":{"adToks":[],"id":6,"nest":0,"file":"/tmp/tmp-4001588-oVlrZeAKCl4H-.R","role":"root","index":0}},"filePath":"/tmp/tmp-4001588-oVlrZeAKCl4H-.R"}],"info":{"id":7}},".meta":{}},"dataflow":{"unknownReferences":[],"in":[{"nodeId":2,"name":"<-","type":2},{"nodeId":5,"name":"+","type":2}],"out":[{"nodeId":0,"name":"x","type":4,"definedAt":2,"value":[1]}],"environment":{"level":0,"current":{"id":1841,"parent":"<BuiltInEnvironment>","memory":[["x",[{"nodeId":0,"name":"x","type":4,"definedAt":2,"value":[1]}]],["#sink:output",[{"nodeId":5,"name":"#sink:output","type":4,"definedAt":5,"cds":[]}]]],"globalEnv":true}},"graph":{"rootVertices":[1,0,2,3,4,5],"vertexInformation":[[1,{"tag":"value","id":1}],[0,{"tag":"vdef","id":0,"source":[1]}],[2,{"tag":"fcall","id":2,"name":"<-","onlyBuiltin":true,"args":[{"nodeId":0,"type":32},{"nodeId":1,"type":32}],"origin":["builtin:assign"]}],[3,{"tag":"use","id":3}],[4,{"tag":"value","id":4}],[5,{"tag":"fcall","id":5,"name":"+","onlyBuiltin":true,"args":[{"nodeId":3,"type":32},{"nodeId":4,"type":32}],"origin":["builtin:d"]}]],"edgeInformation":[[2,[[1,{"types":65}],[0,{"types":72}],["built-in:<-",{"types":5}],[3,{"types":4096}]]],[1,[[0,{"types":4096}]]],[0,[[2,{"types":4098}],[1,{"types":2}]]],[5,[[3,{"types":65}],[4,{"types":65}],["built-in:+",{"types":5}]]],[3,[[0,{"types":1}],[4,{"types":4096}]]],[4,[[5,{"types":4096}]]]],"_unknownSideEffects":[],"_ambientAccess":[[5,{"reads":["#options","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}]]},"entryPoint":2,"cfgEntry":1,"exitPoints":[{"type":0,"nodeId":5}],"hooks":[],".meta":{}}}}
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
{"type":"response-slice","id":"2","results":{"slice":{"timesHitThreshold":0,"result":[3,0,2,1],"slicedFor":[3,3],"freeNames":[],".meta":{}},"reconstruct":{"code":"x <- 1\nx","files":[{"path":"/tmp/tmp-4001588-oVlrZeAKCl4H-.R","code":"x <- 1\nx"}],"linesWithAutoSelected":0,".meta":{}}}}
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
{"type":"hello","clientName":"client-0","versions":{"flowr":"2.17.24","r":"4.6.2","engine":"r-shell"}}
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
{"type":"hello","clientName":"client-0","versions":{"flowr":"2.17.24","r":"4.6.2","engine":"r-shell"}}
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
{"type":"response-file-analysis","format":"json","id":"1","results":{"parse":{"files":[{"parsed":"[1,1,1,15,10,0,\"expr\",false,\"library(ggplot)\"],[1,1,1,7,1,3,\"SYMBOL_FUNCTION_CALL\",true,\"library\"],[1,1,1,7,3,10,\"expr\",false,\"library\"],[1,8,1,8,2,10,\"'('\",true,\"(\"],[1,9,1,14,4,6,\"SYMBOL\",true,\"ggplot\"],[1,9,1,14,6,10,\"expr\",false,\"ggplot\"],[1,15,1,15,5,10,\"')'\",true,\")\"],[2,1,2,14,23,0,\"expr\",false,\"library(dplyr)\"],[2,1,2,7,14,16,\"SYMBOL_FUNCTION_CALL\",true,\"library\"],[2,1,2,7,16,23,\"expr\",false,\"library\"],[2,8,2,8,15,23,\"'('\",true,\"(\"],[2,9,2,13,17,19,\"SYMBOL\",true,\"dplyr\"],[2,9,2,13,19,23,\"expr\",false,\"dplyr\"],[2,14,2,14,18,23,\"')'\",true,\")\"],[3,1,3,14,36,0,\"expr\",false,\"library(readr)\"],[3,1,3,7,27,29,\"SYMBOL_FUNCTION_CALL\",true,\"library\"],[3,1,3,7,29,36,\"expr\",false,\"library\"],[3,8,3,8,28,36,\"'('\",true,\"(\"],[3,9,3,13,30,32,\"SYMBOL\",true,\"readr\"],[3,9,3,13,32,36,\"expr\",false,\"readr\"],[3,14,3,14,31,36,\"')'\",true,\")\"],[5,1,5,25,42,-59,\"COMMENT\",true,\"# read data with read_csv\"],[6,1,6,28,59,0,\"expr\",false,\"data <- read_csv('data.csv')\"],[6,1,6,4,45,47,\"SYMBOL\",true,\"data\"],[6,1,6,4,47,59,\"expr\",false,\"data\"],[6,6,6,7,46,59,\"LEFT_ASSIGN\",true,\"<-\"],[6,9,6,28,57,59,\"expr\",false,\"read_csv('data.csv')\"],[6,9,6,16,48,50,\"SYMBOL_FUNCTION_CALL\",true,\"read_csv\"],[6,9,6,16,50,57,\"expr\",false,\"read_csv\"],[6,17,6,17,49,57,\"'('\",true,\"(\"],[6,18,6,27,51,53,\"STR_CONST\",true,\"'data.csv'\"],[6,18,6,27,53,57,\"expr\",false,\"'data.csv'\"],[6,28,6,28,52,57,\"')'\",true,\")\"],[7,1,7,30,76,0,\"expr\",false,\"data2 <- read_csv('data2.csv')\"],[7,1,7,5,62,64,\"SYMBOL\",true,\"data2\"],[7,1,7,5,64,76,\"expr\",false,\"data2\"],[7,7,7,8,63,76,\"LEFT_ASSIGN\",true,\"<-\"],[7,10,7,30,74,76,\"expr\",false,\"read_csv('data2.csv')\"],[7,10,7,17,65,67,\"SYMBOL_FUNCTION_CALL\",true,\"read_csv\"],[7,10,7,17,67,74,\"expr\",false,\"read_csv\"],[7,18,7,18,66,74,\"'('\",true,\"(\"],[7,19,7,29,68,70,\"STR_CONST\",true,\"'data2.csv'\"],[7,19,7,29,70,74,\"expr\",false,\"'data2.csv'\"],[7,30,7,30,69,74,\"')'\",true,\")\"],[9,1,9,17,98,0,\"expr\",false,\"m <- mean(data$x)\"],[9,1,9,1,81,83,\"SYMBOL\",true,\"m\"],[9,1,9,1,83,98,\"expr\",false,\"m\"],[9,3,9,4,82,98,\"LEFT_ASSIGN\",true,\"<-\"],[9,6,9,17,96,98,\"expr\",false,\"mean(data$x)\"],[9,6,9,9,84,86,\"SYMBOL_FUNCTION_CALL\",true,\"mean\"],[9,6,9,9,86,96,\"expr\",false,\"mean\"],[9,10,9,10,85,96,\"'('\",true,\"(\"],[9,11,9,16,91,96,\"expr\",false,\"data$x\"],[9,11,9,14,87,89,\"SYMBOL\",true,\"data\"],[9,11,9,14,89,91,\"expr\",false,\"data\"],[9,15,9,15,88,91,\"'$'\",true,\"$\"],[9,16,9,16,90,91,\"SYMBOL\",true,\"x\"],[9,17,9,17,92,96,\"')'\",true,\")\"],[10,1,10,8,110,0,\"expr\",false,\"print(m)\"],[10,1,10,5,101,103,\"SYMBOL_FUNCTION_CALL\",true,\"print\"],[10,1,10,5,103,110,\"expr\",false,\"print\"],[10,6,10,6,102,110,\"'('\",true,\"(\"],[10,7,10,7,104,106,\"SYMBOL\",true,\"m\"],[10,7,10,7,106,110,\"expr\",false,\"m\"],[10,8,10,8,105,110,\"')'\",true,\")\"],[12,1,14,20,158,0,\"expr\",false,\"data %>%\\n\\tggplot(aes(x = x, y = y)) +\\n\\tgeom_point()\"],[12,1,13,33,149,158,\"expr\",false,\"data %>%\\n\\tggplot(aes(x = x, y = y))\"],[12,1,12,4,116,118,\"SYMBOL\",true,\"data\"],[12,1,12,4,118,149,\"expr\",false,\"data\"],[12,6,12,8,117,149,\"SPECIAL\",true,\"%>%\"],[13,9,13,33,147,149,\"expr\",false,\"ggplot(aes(x = x, y = y))\"],[13,9,13,14,120,122,\"SYMBOL_FUNCTION_CALL\",true,\"ggplot\"],[13,9,13,14,122,147,\"expr\",false,\"ggplot\"],[13,15,13,15,121,147,\"'('\",true,\"(\"],[13,16,13,32,142,147,\"expr\",false,\"aes(x = x, y = y)\"],[13,16,13,18,123,125,\"SYMBOL_FUNCTION_CALL\",true,\"aes\"],[13,16,13,18,125,142,\"expr\",false,\"aes\"],[13,19,13,19,124,142,\"'('\",true,\"(\"],[13,20,13,20,126,142,\"SYMBOL_SUB\",true,\"x\"],[13,22,13,22,127,142,\"EQ_SUB\",true,\"=\"],[13,24,13,24,128,130,\"SYMBOL\",true,\"x\"],[13,24,13,24,130,142,\"expr\",false,\"x\"],[13,25,13,25,129,142,\"','\",true,\",\"],[13,27,13,27,134,142,\"SYMBOL_SUB\",true,\"y\"],[13,29,13,29,135,142,\"EQ_SUB\",true,\"=\"],[13,31,13,31,136,138,\"SYMBOL\",true,\"y\"],[13,31,13,31,138,142,\"expr\",false,\"y\"],[13,32,13,32,137,142,\"')'\",true,\")\"],[13,33,13,33,143,147,\"')'\",true,\")\"],[13,35,13,35,148,158,\"'+'\",true,\"+\"],[14,9,14,20,156,158,\"expr\",false,\"geom_point()\"],[14,9,14,18,151,153,\"SYMBOL_FUNCTION_CALL\",true,\"geom_point\"],[14,9,14,18,153,156,\"expr\",false,\"geom_point\"],[14,19,14,19,152,156,\"'('\",true,\"(\"],[14,20,14,20,154,156,\"')'\",true,\")\"],[16,1,16,22,184,0,\"expr\",false,\"plot(data2$x, data2$y)\"],[16,1,16,4,163,165,\"SYMBOL_FUNCTION_CALL\",true,\"plot\"],[16,1,16,4,165,184,\"expr\",false,\"plot\"],[16,5,16,5,164,184,\"'('\",true,\"(\"],[16,6,16,12,170,184,\"expr\",false,\"data2$x\"],[16,6,16,10,166,168,\"SYMBOL\",true,\"data2\"],[16,6,16,10,168,170,\"expr\",false,\"data2\"],[16,11,16,11,167,170,\"'$'\",true,\"$\"],[16,12,16,12,169,170,\"SYMBOL\",true,\"x\"],[16,13,16,13,171,184,\"','\",true,\",\"],[16,15,16,21,179,184,\"expr\",false,\"data2$y\"],[16,15,16,19,175,177,\"SYMBOL\",true,\"data2\"],[16,15,16,19,177,179,\"expr\",false,\"data2\"],[16,20,16,20,176,179,\"'$'\",true,\"$\"],[16,21,16,21,178,179,\"SYMBOL\",true,\"y\"],[16,22,16,22,180,184,\"')'\",true,\")\"],[17,1,17,24,209,0,\"expr\",false,\"points(data2$x, data2$y)\"],[17,1,17,6,188,190,\"SYMBOL_FUNCTION_CALL\",true,\"points\"],[17,1,17,6,190,209,\"expr\",false,\"points\"],[17,7,17,7,189,209,\"'('\",true,\"(\"],[17,8,17,14,195,209,\"expr\",false,\"data2$x\"],[17,8,17,12,191,193,\"SYMBOL\",true,\"data2\"],[17,8,17,12,193,195,\"expr\",false,\"data2\"],[17,13,17,13,192,195,\"'$'\",true,\"$\"],[17,14,17,14,194,195,\"SYMBOL\",true,\"x\"],[17,15,17,15,196,209,\"','\",true,\",\"],[17,17,17,23,204,209,\"expr\",false,\"data2$y\"],[17,17,17,21,200,202,\"SYMBOL\",true,\"data2\"],[17,17,17,21,202,204,\"expr\",false,\"data2\"],[17,22,17,22,201,204,\"'$'\",true,\"$\"],[17,23,17,23,203,204,\"SYMBOL\",true,\"y\"],[17,24,17,24,205,209,\"')'\",true,\")\"],[19,1,19,20,235,0,\"expr\",false,\"print(mean(data2$k))\"],[19,1,19,5,215,217,\"SYMBOL_FUNCTION_CALL\",true,\"print\"],[19,1,19,5,217,235,\"expr\",false,\"print\"],[19,6,19,6,216,235,\"'('\",true,\"(\"],[19,7,19,19,230,235,\"expr\",false,\"mean(data2$k)\"],[19,7,19,10,218,220,\"SYMBOL_FUNCTION_CALL\",true,\"mean\"],[19,7,19,10,220,230,\"expr\",false,\"mean\"],[19,11,19,11,219,230,\"'('\",true,\"(\"],[19,12,19,18,225,230,\"expr\",false,\"data2$k\"],[19,12,19,16,221,223,\"SYMBOL\",true,\"data2\"],[19,12,19,16,223,225,\"expr\",false,\"data2\"],[19,17,19,17,222,225,\"'$'\",true,\"$\"],[19,18,19,18,224,225,\"SYMBOL\",true,\"k\"],[19,19,19,19,226,230,\"')'\",true,\")\"],[19,20,19,20,231,235,\"')'\",true,\")\"]","filePath":"/tmp/tmp-4001588-kjn4fmJ9ng64-.R"}],".meta":{}},"normalize":{"ast":{"type":"RProject","files":[{"root":{"type":"RExpressionList","children":[{"type":"RFunctionCall","named":true,"location":[1,1,1,7],"lexeme":"library","functionName":{"type":"RSymbol","location":[1,1,1,7],"content":"library","lexeme":"library","info":{"fullRange":[1,1,1,15],"adToks":[],"id":0,"parent":3,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-4001588-kjn4fmJ9ng64-.R"}},"arguments":[{"type":"RArgument","location":[1,9,1,14],"lexeme":"ggplot","value":{"type":"RSymbol","location":[1,9,1,14],"content":"ggplot","lexeme":"ggplot","info":{"fullRange":[1,9,1,14],"adToks":[],"id":1,"parent":2,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-4001588-kjn4fmJ9ng64-.R"}},"info":{"fullRange":[1,9,1,14],"adToks":[],"id":2,"parent":3,"nest":0,"file":"/tmp/tmp-4001588-kjn4fmJ9ng64-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[1,1,1,15],"adToks":[],"id":3,"parent":90,"nest":0,"file":"/tmp/tmp-4001588-kjn4fmJ9ng64-.R","index":0,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[2,1,2,7],"lexeme":"library","functionName":{"type":"RSymbol","location":[2,1,2,7],"content":"library","lexeme":"library","info":{"fullRange":[2,1,2,14],"adToks":[],"id":4,"parent":7,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-4001588-kjn4fmJ9ng64-.R"}},"arguments":[{"type":"RArgument","location":[2,9,2,13],"lexeme":"dplyr","value":{"type":"RSymbol","location":[2,9,2,13],"content":"dplyr","lexeme":"dplyr","info":{"fullRange":[2,9,2,13],"adToks":[],"id":5,"parent":6,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-4001588-kjn4fmJ9ng64-.R"}},"info":{"fullRange":[2,9,2,13],"adToks":[],"id":6,"parent":7,"nest":0,"file":"/tmp/tmp-4001588-kjn4fmJ9ng64-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[2,1,2,14],"adToks":[],"id":7,"parent":90,"nest":0,"file":"/tmp/tmp-4001588-kjn4fmJ9ng64-.R","index":1,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[3,1,3,7],"lexeme":"library","functionName":{"type":"RSymbol","location":[3,1,3,7],"content":"library","lexeme":"library","info":{"fullRange":[3,1,3,14],"adToks":[],"id":8,"parent":11,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-4001588-kjn4fmJ9ng64-.R"}},"arguments":[{"type":"RArgument","location":[3,9,3,13],"lexeme":"readr","value":{"type":"RSymbol","location":[3,9,3,13],"content":"readr","lexeme":"readr","info":{"fullRange":[3,9,3,13],"adToks":[],"id":9,"parent":10,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-4001588-kjn4fmJ9ng64-.R"}},"info":{"fullRange":[3,9,3,13],"adToks":[],"id":10,"parent":11,"nest":0,"file":"/tmp/tmp-4001588-kjn4fmJ9ng64-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[3,1,3,14],"adToks":[],"id":11,"parent":90,"nest":0,"file":"/tmp/tmp-4001588-kjn4fmJ9ng64-.R","index":2,"role":"el-c"}},{"type":"RBinaryOp","location":[6,6,6,7],"lhs":{"type":"RSymbol","location":[6,1,6,4],"content":"data","lexeme":"data","info":{"fullRange":[6,1,6,4],"adToks":[],"id":12,"parent":17,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-4001588-kjn4fmJ9ng64-.R"}},"rhs":{"type":"RFunctionCall","named":true,"location":[6,9,6,16],"lexeme":"read_csv","functionName":{"type":"RSymbol","location":[6,9,6,16],"content":"read_csv","lexeme":"read_csv","info":{"fullRange":[6,9,6,28],"adToks":[],"id":13,"parent":16,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-4001588-kjn4fmJ9ng64-.R"}},"arguments":[{"type":"RArgument","location":[6,18,6,27],"lexeme":"'data.csv'","value":{"type":"RString","location":[6,18,6,27],"content":{"str":"data.csv","quotes":"'"},"lexeme":"'data.csv'","info":{"fullRange":[6,18,6,27],"adToks":[],"id":14,"parent":15,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-4001588-kjn4fmJ9ng64-.R"}},"info":{"fullRange":[6,18,6,27],"adToks":[],"id":15,"parent":16,"nest":0,"file":"/tmp/tmp-4001588-kjn4fmJ9ng64-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[6,9,6,28],"adToks":[],"id":16,"parent":17,"nest":0,"file":"/tmp/tmp-4001588-kjn4fmJ9ng64-.R","index":1,"role":"bin-r"}},"operator":"<-","lexeme":"<-","info":{"fullRange":[6,1,6,28],"adToks":[{"type":"RComment","location":[5,1,5,25],"lexeme":"# read data with read_csv","info":{"fullRange":[6,1,6,28],"adToks":[]}}],"id":17,"parent":90,"nest":0,"file":"/tmp/tmp-4001588-kjn4fmJ9ng64-.R","index":3,"role":"el-c"}},{"type":"RBinaryOp","location":[7,7,7,8],"lhs":{"type":"RSymbol","location":[7,1,7,5],"content":"data2","lexeme":"data2","info":{"fullRange":[7,1,7,5],"adToks":[],"id":18,"parent":23,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-4001588-kjn4fmJ9ng64-.R"}},"rhs":{"type":"RFunctionCall","named":true,"location":[7,10,7,17],"lexeme":"read_csv","functionName":{"type":"RSymbol","location":[7,10,7,17],"content":"read_csv","lexeme":"read_csv","info":{"fullRange":[7,10,7,30],"adToks":[],"id":19,"parent":22,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-4001588-kjn4fmJ9ng64-.R"}},"arguments":[{"type":"RArgument","location":[7,19,7,29],"lexeme":"'data2.csv'","value":{"type":"RString","location":[7,19,7,29],"content":{"str":"data2.csv","quotes":"'"},"lexeme":"'data2.csv'","info":{"fullRange":[7,19,7,29],"adToks":[],"id":20,"parent":21,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-4001588-kjn4fmJ9ng64-.R"}},"info":{"fullRange":[7,19,7,29],"adToks":[],"id":21,"parent":22,"nest":0,"file":"/tmp/tmp-4001588-kjn4fmJ9ng64-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[7,10,7,30],"adToks":[],"id":22,"parent":23,"nest":0,"file":"/tmp/tmp-4001588-kjn4fmJ9ng64-.R","index":1,"role":"bin-r"}},"operator":"<-","lexeme":"<-","info":{"fullRange":[7,1,7,30],"adToks":[],"id":23,"parent":90,"nest":0,"file":"/tmp/tmp-4001588-kjn4fmJ9ng64-.R","index":4,"role":"el-c"}},{"type":"RBinaryOp","location":[9,3,9,4],"lhs":{"type":"RSymbol","location":[9,1,9,1],"content":"m","lexeme":"m","info":{"fullRange":[9,1,9,1],"adToks":[],"id":24,"parent":32,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-4001588-kjn4fmJ9ng64-.R"}},"rhs":{"type":"RFunctionCall","named":true,"location":[9,6,9,9],"lexeme":"mean","functionName":{"type":"RSymbol","location":[9,6,9,9],"content":"mean","lexeme":"mean","info":{"fullRange":[9,6,9,17],"adToks":[],"id":25,"parent":31,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-4001588-kjn4fmJ9ng64-.R"}},"arguments":[{"type":"RArgument","location":[9,11,9,16],"lexeme":"data$x","value":{"type":"RAccess","location":[9,15,9,15],"lexeme":"$","accessed":{"type":"RSymbol","location":[9,11,9,14],"content":"data","lexeme":"data","info":{"fullRange":[9,11,9,14],"adToks":[],"id":26,"parent":29,"role":"acc","index":0,"nest":0,"file":"/tmp/tmp-4001588-kjn4fmJ9ng64-.R"}},"operator":"$","access":[{"type":"RArgument","location":[9,16,9,16],"lexeme":"x","value":{"type":"RSymbol","location":[9,16,9,16],"content":"x","lexeme":"x","info":{"fullRange":[9,16,9,16],"adToks":[],"id":27,"parent":28,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-4001588-kjn4fmJ9ng64-.R"}},"info":{"fullRange":[9,16,9,16],"adToks":[],"id":28,"parent":29,"nest":0,"file":"/tmp/tmp-4001588-kjn4fmJ9ng64-.R","index":1,"role":"idx-acc"}}],"info":{"fullRange":[9,11,9,16],"adToks":[],"id":29,"parent":30,"nest":0,"file":"/tmp/tmp-4001588-kjn4fmJ9ng64-.R","index":0,"role":"arg-v"}},"info":{"fullRange":[9,11,9,16],"adToks":[],"id":30,"parent":31,"nest":0,"file":"/tmp/tmp-4001588-kjn4fmJ9ng64-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[9,6,9,17],"adToks":[],"id":31,"parent":32,"nest":0,"file":"/tmp/tmp-4001588-kjn4fmJ9ng64-.R","index":1,"role":"bin-r"}},"operator":"<-","lexeme":"<-","info":{"fullRange":[9,1,9,17],"adToks":[],"id":32,"parent":90,"nest":0,"file":"/tmp/tmp-4001588-kjn4fmJ9ng64-.R","index":5,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[10,1,10,5],"lexeme":"print","functionName":{"type":"RSymbol","location":[10,1,10,5],"content":"print","lexeme":"print","info":{"fullRange":[10,1,10,8],"adToks":[],"id":33,"parent":36,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-4001588-kjn4fmJ9ng64-.R"}},"arguments":[{"type":"RArgument","location":[10,7,10,7],"lexeme":"m","value":{"type":"RSymbol","location":[10,7,10,7],"content":"m","lexeme":"m","info":{"fullRange":[10,7,10,7],"adToks":[],"id":34,"parent":35,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-4001588-kjn4fmJ9ng64-.R"}},"info":{"fullRange":[10,7,10,7],"adToks":[],"id":35,"parent":36,"nest":0,"file":"/tmp/tmp-4001588-kjn4fmJ9ng64-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[10,1,10,8],"adToks":[],"id":36,"parent":90,"nest":0,"file":"/tmp/tmp-4001588-kjn4fmJ9ng64-.R","index":6,"role":"el-c"}},{"type":"RBinaryOp","location":[13,35,13,35],"lhs":{"type":"RFunctionCall","named":true,"infixSpecial":true,"lexeme":"data %>%\n\tggplot(aes(x = x, y = y))","location":[12,6,12,8],"functionName":{"type":"RSymbol","location":[12,6,12,8],"lexeme":"%>%","content":"%>%","info":{"id":37,"parent":52,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-4001588-kjn4fmJ9ng64-.R"}},"arguments":[{"type":"RArgument","location":[12,1,12,4],"value":{"type":"RSymbol","location":[12,1,12,4],"content":"data","lexeme":"data","info":{"fullRange":[12,1,12,4],"adToks":[],"id":38,"parent":39,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-4001588-kjn4fmJ9ng64-.R"}},"lexeme":"data","info":{"id":39,"parent":52,"nest":0,"file":"/tmp/tmp-4001588-kjn4fmJ9ng64-.R","index":1,"role":"call-arg"}},{"type":"RArgument","location":[13,9,13,14],"value":{"type":"RFunctionCall","named":true,"location":[13,9,13,14],"lexeme":"ggplot","functionName":{"type":"RSymbol","location":[13,9,13,14],"content":"ggplot","lexeme":"ggplot","info":{"fullRange":[13,9,13,33],"adToks":[],"id":40,"parent":50,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-4001588-kjn4fmJ9ng64-.R"}},"arguments":[{"type":"RArgument","location":[13,16,13,32],"lexeme":"aes(x = x, y = y)","value":{"type":"RFunctionCall","named":true,"location":[13,16,13,18],"lexeme":"aes","functionName":{"type":"RSymbol","location":[13,16,13,18],"content":"aes","lexeme":"aes","info":{"fullRange":[13,16,13,32],"adToks":[],"id":41,"parent":48,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-4001588-kjn4fmJ9ng64-.R"}},"arguments":[{"type":"RArgument","location":[13,20,13,20],"lexeme":"x","name":{"type":"RSymbol","location":[13,20,13,20],"content":"x","lexeme":"x","info":{"fullRange":[13,20,13,20],"adToks":[],"id":42,"parent":44,"role":"arg-n","index":0,"nest":0,"file":"/tmp/tmp-4001588-kjn4fmJ9ng64-.R"}},"value":{"type":"RSymbol","location":[13,24,13,24],"content":"x","lexeme":"x","info":{"fullRange":[13,24,13,24],"adToks":[],"id":43,"parent":44,"role":"arg-v","index":1,"nest":0,"file":"/tmp/tmp-4001588-kjn4fmJ9ng64-.R"}},"info":{"fullRange":[13,20,13,20],"adToks":[],"id":44,"parent":48,"nest":0,"file":"/tmp/tmp-4001588-kjn4fmJ9ng64-.R","index":1,"role":"call-arg"}},{"type":"RArgument","location":[13,27,13,27],"lexeme":"y","name":{"type":"RSymbol","location":[13,27,13,27],"content":"y","lexeme":"y","info":{"fullRange":[13,27,13,27],"adToks":[],"id":45,"parent":47,"role":"arg-n","index":0,"nest":0,"file":"/tmp/tmp-4001588-kjn4fmJ9ng64-.R"}},"value":{"type":"RSymbol","location":[13,31,13,31],"content":"y","lexeme":"y","info":{"fullRange":[13,31,13,31],"adToks":[],"id":46,"parent":47,"role":"arg-v","index":1,"nest":0,"file":"/tmp/tmp-4001588-kjn4fmJ9ng64-.R"}},"info":{"fullRange":[13,27,13,27],"adToks":[],"id":47,"parent":48,"nest":0,"file":"/tmp/tmp-4001588-kjn4fmJ9ng64-.R","index":2,"role":"call-arg"}}],"info":{"fullRange":[13,16,13,32],"adToks":[],"id":48,"parent":49,"nest":0,"file":"/tmp/tmp-4001588-kjn4fmJ9ng64-.R","index":0,"role":"arg-v"}},"info":{"fullRange":[13,16,13,32],"adToks":[],"id":49,"parent":50,"nest":0,"file":"/tmp/tmp-4001588-kjn4fmJ9ng64-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[13,9,13,33],"adToks":[],"id":50,"parent":51,"nest":0,"file":"/tmp/tmp-4001588-kjn4fmJ9ng64-.R","index":0,"role":"arg-v"}},"lexeme":"ggplot","info":{"id":51,"parent":52,"nest":0,"file":"/tmp/tmp-4001588-kjn4fmJ9ng64-.R","index":2,"role":"call-arg"}}],"info":{"adToks":[],"id":52,"parent":55,"nest":0,"file":"/tmp/tmp-4001588-kjn4fmJ9ng64-.R","role":"bin-l"}},"rhs":{"type":"RFunctionCall","named":true,"location":[14,9,14,18],"lexeme":"geom_point","functionName":{"type":"RSymbol","location":[14,9,14,18],"content":"geom_point","lexeme":"geom_point","info":{"fullRange":[14,9,14,20],"adToks":[],"id":53,"parent":54,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-4001588-kjn4fmJ9ng64-.R"}},"arguments":[],"info":{"fullRange":[14,9,14,20],"adToks":[],"id":54,"parent":55,"nest":0,"file":"/tmp/tmp-4001588-kjn4fmJ9ng64-.R","index":1,"role":"bin-r"}},"operator":"+","lexeme":"+","info":{"fullRange":[12,1,14,20],"adToks":[],"id":55,"parent":90,"nest":0,"file":"/tmp/tmp-4001588-kjn4fmJ9ng64-.R","index":7,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[16,1,16,4],"lexeme":"plot","functionName":{"type":"RSymbol","location":[16,1,16,4],"content":"plot","lexeme":"plot","info":{"fullRange":[16,1,16,22],"adToks":[],"id":56,"parent":67,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-4001588-kjn4fmJ9ng64-.R"}},"arguments":[{"type":"RArgument","location":[16,6,16,12],"lexeme":"data2$x","value":{"type":"RAccess","location":[16,11,16,11],"lexeme":"$","accessed":{"t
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
