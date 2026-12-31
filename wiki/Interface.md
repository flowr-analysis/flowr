_<span title="an overview of flowR's interface">Generated</span> from '[wiki-interface.ts](https://github.com/flowr-analysis/flowr/tree/main/src/documentation/wiki-interface.ts "src/documentation/wiki-interface.ts")' on 2026-12-31, 08:11:51 UTC (v2.17.24, R v4.5.0), do not edit directly._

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
Query: absint (4 ms)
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

To work with the <a href="https://github.com/flowr-analysis/flowr/tree/main/src/config.ts#L192"><code>FlowrConfig</code></a> you can use the provided helper objects alongside its methods like
<a href="https://github.com/flowr-analysis/flowr/tree/main/src/config.ts#L1087"><code><span title="Creates a new flowr config that has the updated values.">FlowrConfig::<b>amend</b></span></code></a>.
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
            - **depth** [optional] _How many levels of calls, or of values holding each other, are followed. (default 8)_ (number)
            - **alternatives** [optional] _How many possibilities are told apart, such as the calls a value may be seen from, the strings it may be, or the methods of a generic. More count as one unknown, and more pairs of reads and writes of an environment are linked in the order the program runs them. (default 64)_ (number)
            - **steps** [optional] _How much one question may look at, such as the nodes a search visits. (default 4096)_ (number)
            - **states** [optional] _How much the walks shared by all calls remember, which bounds the memory of the analysis. (default 50000)_ (number)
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
{"type":"response-file-analysis","format":"json","id":"1","results":{"parse":{"files":[{"parsed":"[1,1,1,6,7,0,\"expr\",false,\"x <- 1\"],[1,1,1,1,1,3,\"SYMBOL\",true,\"x\"],[1,1,1,1,3,7,\"expr\",false,\"x\"],[1,3,1,4,2,7,\"LEFT_ASSIGN\",true,\"<-\"],[1,6,1,6,4,5,\"NUM_CONST\",true,\"1\"],[1,6,1,6,5,7,\"expr\",false,\"1\"],[2,1,2,5,16,0,\"expr\",false,\"x + 1\"],[2,1,2,1,10,12,\"SYMBOL\",true,\"x\"],[2,1,2,1,12,16,\"expr\",false,\"x\"],[2,3,2,3,11,16,\"'+'\",true,\"+\"],[2,5,2,5,13,14,\"NUM_CONST\",true,\"1\"],[2,5,2,5,14,16,\"expr\",false,\"1\"]","filePath":"/tmp/tmp-5326-bYuKSy58sKP1-.R"}],".meta":{}},"normalize":{"ast":{"type":"RProject","files":[{"root":{"type":"RExpressionList","children":[{"type":"RBinaryOp","location":[1,3,1,4],"lhs":{"type":"RSymbol","location":[1,1,1,1],"content":"x","lexeme":"x","info":{"fullRange":[1,1,1,1],"adToks":[],"id":0,"parent":2,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-5326-bYuKSy58sKP1-.R"}},"rhs":{"location":[1,6,1,6],"lexeme":"1","info":{"fullRange":[1,6,1,6],"adToks":[],"id":1,"parent":2,"role":"bin-r","index":1,"nest":0,"file":"/tmp/tmp-5326-bYuKSy58sKP1-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,1,1,6],"adToks":[],"id":2,"parent":6,"nest":0,"file":"/tmp/tmp-5326-bYuKSy58sKP1-.R","index":0,"role":"el-c"}},{"type":"RBinaryOp","location":[2,3,2,3],"lhs":{"type":"RSymbol","location":[2,1,2,1],"content":"x","lexeme":"x","info":{"fullRange":[2,1,2,1],"adToks":[],"id":3,"parent":5,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-5326-bYuKSy58sKP1-.R"}},"rhs":{"location":[2,5,2,5],"lexeme":"1","info":{"fullRange":[2,5,2,5],"adToks":[],"id":4,"parent":5,"role":"bin-r","index":1,"nest":0,"file":"/tmp/tmp-5326-bYuKSy58sKP1-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"operator":"+","lexeme":"+","info":{"fullRange":[2,1,2,5],"adToks":[],"id":5,"parent":6,"nest":0,"file":"/tmp/tmp-5326-bYuKSy58sKP1-.R","index":1,"role":"el-c"}}],"info":{"adToks":[],"id":6,"nest":0,"file":"/tmp/tmp-5326-bYuKSy58sKP1-.R","role":"root","index":0}},"filePath":"/tmp/tmp-5326-bYuKSy58sKP1-.R"}],"info":{"id":7}},".meta":{}},"dataflow":{"unknownReferences":[],"in":[{"nodeId":2,"name":"<-","type":2},{"nodeId":5,"name":"+","type":2}],"out":[{"nodeId":0,"name":"x","type":4,"definedAt":2,"value":[1]}],"environment":{"level":0,"current":{"id":1525,"parent":"<BuiltInEnvironment>","memory":[["x",[{"nodeId":0,"name":"x","type":4,"definedAt":2,"value":[1]}]],["#sink:output",[{"nodeId":5,"name":"#sink:output","type":4,"definedAt":5,"cds":[]}]]],"globalEnv":true}},"graph":{"rootVertices":[1,0,2,3,4,5],"vertexInformation":[[1,{"tag":"value","id":1}],[0,{"tag":"vdef","id":0,"source":[1]}],[2,{"tag":"fcall","id":2,"name":"<-","onlyBuiltin":true,"args":[{"nodeId":0,"type":32},{"nodeId":1,"type":32}],"origin":["builtin:assign"]}],[3,{"tag":"use","id":3}],[4,{"tag":"value","id":4}],[5,{"tag":"fcall","id":5,"name":"+","onlyBuiltin":true,"args":[{"nodeId":3,"type":32},{"nodeId":4,"type":32}],"origin":["builtin:d"]}]],"edgeInformation":[[2,[[1,{"types":65}],[0,{"types":72}],["built-in:<-",{"types":5}],[3,{"types":4096}]]],[1,[[0,{"types":4096}]]],[0,[[2,{"types":4098}],[1,{"types":2}]]],[5,[[3,{"types":65}],[4,{"types":65}],["built-in:+",{"types":5}]]],[3,[[0,{"types":1}],[4,{"types":4096}]]],[4,[[5,{"types":4096}]]]],"_unknownSideEffects":[],"_ambientAccess":[[5,{"reads":["#options","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}]]},"entryPoint":2,"cfgEntry":1,"exitPoints":[{"type":0,"nodeId":5}],"hooks":[],".meta":{}}}}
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
{"type":"response-file-analysis","format":"json","id":"1","cfg":{"graph":{"roots":[0,1,2,6,5,7,8,12,11,13,14,15,16,17,18,19,23,25,27,29,30,31],"vtxInfos":[[0,[2,0]],[1,[2,1]],[2,[2,2]],[6,[2,6]],[5,[2,5]],[7,[1,7]],[8,[2,8]],[12,[2,12]],[11,[2,11]],[13,[1,13]],[14,[2,14]],[15,[1,15]],[16,[2,16]],[17,[2,17]],[18,[2,18]],[19,[2,19]],[23,[2,23]],[25,[1,25]],[27,[2,27]],[29,[1,29]],[30,[2,30]],[31,[1,31]]],"bbChildren":[],"edgeInfos":[[2,[[6,{"id":15,"when":true}],[12,{"id":15,"when":false}]]],[0,[[1,0]]],[1,[[2,0]]],[7,[[8,0]]],[6,[[5,0]]],[5,[[7,0]]],[8,[[15,0]]],[15,[[17,0]]],[13,[[14,0]]],[12,[[11,0]]],[11,[[13,0]]],[14,[[15,0]]],[19,[[16,0]]],[18,[[19,0]]],[17,[[18,0]]],[25,[[27,0]]],[23,[[25,0]]],[29,[[30,0]]],[27,[[29,0]]],[30,[[16,0]]],[16,[[31,{"id":31,"when":false}],[23,{"id":31,"when":true}]]]],"mayHaveBasicBlocks":false},"entryPoints":[0],"exitPoints":[31],"returns":[],"breaks":[],"nexts":[]},"results":{"parse":{"files":[{"parsed":"[1,1,1,42,38,0,\"expr\",false,\"if(unknown > 0) { x <- 2 } else { x <- 5 }\"],[1,1,1,2,1,38,\"IF\",true,\"if\"],[1,3,1,3,2,38,\"'('\",true,\"(\"],[1,4,1,14,9,38,\"expr\",false,\"unknown > 0\"],[1,4,1,10,3,5,\"SYMBOL\",true,\"unknown\"],[1,4,1,10,5,9,\"expr\",false,\"unknown\"],[1,12,1,12,4,9,\"GT\",true,\">\"],[1,14,1,14,6,7,\"NUM_CONST\",true,\"0\"],[1,14,1,14,7,9,\"expr\",false,\"0\"],[1,15,1,15,8,38,\"')'\",true,\")\"],[1,17,1,26,22,38,\"expr\",false,\"{ x <- 2 }\"],[1,17,1,17,12,22,\"'{'\",true,\"{\"],[1,19,1,24,19,22,\"expr\",false,\"x <- 2\"],[1,19,1,19,13,15,\"SYMBOL\",true,\"x\"],[1,19,1,19,15,19,\"expr\",false,\"x\"],[1,21,1,22,14,19,\"LEFT_ASSIGN\",true,\"<-\"],[1,24,1,24,16,17,\"NUM_CONST\",true,\"2\"],[1,24,1,24,17,19,\"expr\",false,\"2\"],[1,26,1,26,18,22,\"'}'\",true,\"}\"],[1,28,1,31,23,38,\"ELSE\",true,\"else\"],[1,33,1,42,35,38,\"expr\",false,\"{ x <- 5 }\"],[1,33,1,33,25,35,\"'{'\",true,\"{\"],[1,35,1,40,32,35,\"expr\",false,\"x <- 5\"],[1,35,1,35,26,28,\"SYMBOL\",true,\"x\"],[1,35,1,35,28,32,\"expr\",false,\"x\"],[1,37,1,38,27,32,\"LEFT_ASSIGN\",true,\"<-\"],[1,40,1,40,29,30,\"NUM_CONST\",true,\"5\"],[1,40,1,40,30,32,\"expr\",false,\"5\"],[1,42,1,42,31,35,\"'}'\",true,\"}\"],[2,1,2,36,84,0,\"expr\",false,\"for(i in 1:x) { print(x); print(i) }\"],[2,1,2,3,41,84,\"FOR\",true,\"for\"],[2,4,2,13,53,84,\"forcond\",false,\"(i in 1:x)\"],[2,4,2,4,42,53,\"'('\",true,\"(\"],[2,5,2,5,43,53,\"SYMBOL\",true,\"i\"],[2,7,2,8,44,53,\"IN\",true,\"in\"],[2,10,2,12,51,53,\"expr\",false,\"1:x\"],[2,10,2,10,45,46,\"NUM_CONST\",true,\"1\"],[2,10,2,10,46,51,\"expr\",false,\"1\"],[2,11,2,11,47,51,\"':'\",true,\":\"],[2,12,2,12,48,50,\"SYMBOL\",true,\"x\"],[2,12,2,12,50,51,\"expr\",false,\"x\"],[2,13,2,13,49,53,\"')'\",true,\")\"],[2,15,2,36,81,84,\"expr\",false,\"{ print(x); print(i) }\"],[2,15,2,15,54,81,\"'{'\",true,\"{\"],[2,17,2,24,64,81,\"expr\",false,\"print(x)\"],[2,17,2,21,55,57,\"SYMBOL_FUNCTION_CALL\",true,\"print\"],[2,17,2,21,57,64,\"expr\",false,\"print\"],[2,22,2,22,56,64,\"'('\",true,\"(\"],[2,23,2,23,58,60,\"SYMBOL\",true,\"x\"],[2,23,2,23,60,64,\"expr\",false,\"x\"],[2,24,2,24,59,64,\"')'\",true,\")\"],[2,25,2,25,65,81,\"';'\",true,\";\"],[2,27,2,34,77,81,\"expr\",false,\"print(i)\"],[2,27,2,31,68,70,\"SYMBOL_FUNCTION_CALL\",true,\"print\"],[2,27,2,31,70,77,\"expr\",false,\"print\"],[2,32,2,32,69,77,\"'('\",true,\"(\"],[2,33,2,33,71,73,\"SYMBOL\",true,\"i\"],[2,33,2,33,73,77,\"expr\",false,\"i\"],[2,34,2,34,72,77,\"')'\",true,\")\"],[2,36,2,36,78,81,\"'}'\",true,\"}\"]","filePath":"/tmp/tmp-5326-MezeLCzTw2uR-.R"}],".meta":{}},"normalize":{"ast":{"type":"RProject","files":[{"root":{"type":"RExpressionList","children":[{"type":"RIfThenElse","condition":{"type":"RBinaryOp","location":[1,12,1,12],"lhs":{"type":"RSymbol","location":[1,4,1,10],"content":"unknown","lexeme":"unknown","info":{"fullRange":[1,4,1,10],"adToks":[],"id":0,"parent":2,"role":"bin-l","index":0,"nest":1,"file":"/tmp/tmp-5326-MezeLCzTw2uR-.R"}},"rhs":{"location":[1,14,1,14],"lexeme":"0","info":{"fullRange":[1,14,1,14],"adToks":[],"id":1,"parent":2,"role":"bin-r","index":1,"nest":1,"file":"/tmp/tmp-5326-MezeLCzTw2uR-.R"},"type":"RNumber","content":{"num":0,"complexNumber":false,"markedAsInt":false}},"operator":">","lexeme":">","info":{"fullRange":[1,4,1,14],"adToks":[],"id":2,"parent":15,"nest":1,"file":"/tmp/tmp-5326-MezeLCzTw2uR-.R","role":"if-c"}},"then":{"type":"RExpressionList","children":[{"type":"RBinaryOp","location":[1,21,1,22],"lhs":{"type":"RSymbol","location":[1,19,1,19],"content":"x","lexeme":"x","info":{"fullRange":[1,19,1,19],"adToks":[],"id":5,"parent":7,"role":"bin-l","index":0,"nest":1,"file":"/tmp/tmp-5326-MezeLCzTw2uR-.R"}},"rhs":{"location":[1,24,1,24],"lexeme":"2","info":{"fullRange":[1,24,1,24],"adToks":[],"id":6,"parent":7,"role":"bin-r","index":1,"nest":1,"file":"/tmp/tmp-5326-MezeLCzTw2uR-.R"},"type":"RNumber","content":{"num":2,"complexNumber":false,"markedAsInt":false}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,19,1,24],"adToks":[],"id":7,"parent":8,"nest":1,"file":"/tmp/tmp-5326-MezeLCzTw2uR-.R","index":0,"role":"el-c"}}],"grouping":[{"type":"RSymbol","location":[1,17,1,17],"content":"{","lexeme":"{","info":{"fullRange":[1,17,1,26],"adToks":[],"id":3,"parent":8,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-5326-MezeLCzTw2uR-.R"}},{"type":"RSymbol","location":[1,26,1,26],"content":"}","lexeme":"}","info":{"fullRange":[1,17,1,26],"adToks":[],"id":4,"parent":8,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-5326-MezeLCzTw2uR-.R"}}],"info":{"adToks":[],"id":8,"parent":15,"nest":1,"file":"/tmp/tmp-5326-MezeLCzTw2uR-.R","index":1,"role":"if-then"}},"location":[1,1,1,2],"lexeme":"if","info":{"fullRange":[1,1,1,42],"adToks":[],"id":15,"parent":32,"nest":1,"file":"/tmp/tmp-5326-MezeLCzTw2uR-.R","index":0,"role":"el-c"},"otherwise":{"type":"RExpressionList","children":[{"type":"RBinaryOp","location":[1,37,1,38],"lhs":{"type":"RSymbol","location":[1,35,1,35],"content":"x","lexeme":"x","info":{"fullRange":[1,35,1,35],"adToks":[],"id":11,"parent":13,"role":"bin-l","index":0,"nest":1,"file":"/tmp/tmp-5326-MezeLCzTw2uR-.R"}},"rhs":{"location":[1,40,1,40],"lexeme":"5","info":{"fullRange":[1,40,1,40],"adToks":[],"id":12,"parent":13,"role":"bin-r","index":1,"nest":1,"file":"/tmp/tmp-5326-MezeLCzTw2uR-.R"},"type":"RNumber","content":{"num":5,"complexNumber":false,"markedAsInt":false}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,35,1,40],"adToks":[],"id":13,"parent":14,"nest":1,"file":"/tmp/tmp-5326-MezeLCzTw2uR-.R","index":0,"role":"el-c"}}],"grouping":[{"type":"RSymbol","location":[1,33,1,33],"content":"{","lexeme":"{","info":{"fullRange":[1,33,1,42],"adToks":[],"id":9,"parent":14,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-5326-MezeLCzTw2uR-.R"}},{"type":"RSymbol","location":[1,42,1,42],"content":"}","lexeme":"}","info":{"fullRange":[1,33,1,42],"adToks":[],"id":10,"parent":14,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-5326-MezeLCzTw2uR-.R"}}],"info":{"adToks":[],"id":14,"parent":15,"nest":1,"file":"/tmp/tmp-5326-MezeLCzTw2uR-.R","index":2,"role":"if-other"}}},{"type":"RForLoop","variable":{"type":"RSymbol","location":[2,5,2,5],"content":"i","lexeme":"i","info":{"adToks":[],"id":16,"parent":31,"role":"for-var","index":0,"nest":1,"file":"/tmp/tmp-5326-MezeLCzTw2uR-.R"}},"vector":{"type":"RBinaryOp","location":[2,11,2,11],"lhs":{"location":[2,10,2,10],"lexeme":"1","info":{"fullRange":[2,10,2,10],"adToks":[],"id":17,"parent":19,"role":"bin-l","index":0,"nest":1,"file":"/tmp/tmp-5326-MezeLCzTw2uR-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"rhs":{"type":"RSymbol","location":[2,12,2,12],"content":"x","lexeme":"x","info":{"fullRange":[2,12,2,12],"adToks":[],"id":18,"parent":19,"role":"bin-r","index":1,"nest":1,"file":"/tmp/tmp-5326-MezeLCzTw2uR-.R"}},"operator":":","lexeme":":","info":{"fullRange":[2,10,2,12],"adToks":[],"id":19,"parent":31,"nest":1,"file":"/tmp/tmp-5326-MezeLCzTw2uR-.R","index":1,"role":"for-vec"}},"body":{"type":"RExpressionList","children":[{"type":"RFunctionCall","named":true,"location":[2,17,2,21],"lexeme":"print","functionName":{"type":"RSymbol","location":[2,17,2,21],"content":"print","lexeme":"print","info":{"fullRange":[2,17,2,24],"adToks":[],"id":22,"parent":25,"role":"call-name","index":0,"nest":1,"file":"/tmp/tmp-5326-MezeLCzTw2uR-.R"}},"arguments":[{"type":"RArgument","location":[2,23,2,23],"lexeme":"x","value":{"type":"RSymbol","location":[2,23,2,23],"content":"x","lexeme":"x","info":{"fullRange":[2,23,2,23],"adToks":[],"id":23,"parent":24,"role":"arg-v","index":0,"nest":1,"file":"/tmp/tmp-5326-MezeLCzTw2uR-.R"}},"info":{"fullRange":[2,23,2,23],"adToks":[],"id":24,"parent":25,"nest":1,"file":"/tmp/tmp-5326-MezeLCzTw2uR-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[2,17,2,24],"adToks":[],"id":25,"parent":30,"nest":1,"file":"/tmp/tmp-5326-MezeLCzTw2uR-.R","index":0,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[2,27,2,31],"lexeme":"print","functionName":{"type":"RSymbol","location":[2,27,2,31],"content":"print","lexeme":"print","info":{"fullRange":[2,27,2,34],"adToks":[],"id":26,"parent":29,"role":"call-name","index":0,"nest":1,"file":"/tmp/tmp-5326-MezeLCzTw2uR-.R"}},"arguments":[{"type":"RArgument","location":[2,33,2,33],"lexeme":"i","value":{"type":"RSymbol","location":[2,33,2,33],"content":"i","lexeme":"i","info":{"fullRange":[2,33,2,33],"adToks":[],"id":27,"parent":28,"role":"arg-v","index":0,"nest":1,"file":"/tmp/tmp-5326-MezeLCzTw2uR-.R"}},"info":{"fullRange":[2,33,2,33],"adToks":[],"id":28,"parent":29,"nest":1,"file":"/tmp/tmp-5326-MezeLCzTw2uR-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[2,27,2,34],"adToks":[],"id":29,"parent":30,"nest":1,"file":"/tmp/tmp-5326-MezeLCzTw2uR-.R","index":1,"role":"el-c"}}],"grouping":[{"type":"RSymbol","location":[2,15,2,15],"content":"{","lexeme":"{","info":{"fullRange":[2,15,2,36],"adToks":[],"id":20,"parent":30,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-5326-MezeLCzTw2uR-.R"}},{"type":"RSymbol","location":[2,36,2,36],"content":"}","lexeme":"}","info":{"fullRange":[2,15,2,36],"adToks":[],"id":21,"parent":30,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-5326-MezeLCzTw2uR-.R"}}],"info":{"adToks":[],"id":30,"parent":31,"nest":1,"file":"/tmp/tmp-5326-MezeLCzTw2uR-.R","index":2,"role":"for-b"}},"lexeme":"for","info":{"fullRange":[2,1,2,36],"adToks":[],"id":31,"parent":32,"nest":1,"file":"/tmp/tmp-5326-MezeLCzTw2uR-.R","index":1,"role":"el-c"},"location":[2,1,2,3]}],"info":{"adToks":[],"id":32,"nest":0,"file":"/tmp/tmp-5326-MezeLCzTw2uR-.R","role":"root","index":0}},"filePath":"/tmp/tmp-5326-MezeLCzTw2uR-.R"}],"info":{"id":33}},".meta":{}},"dataflow":{"unknownReferences":[],"in":[{"nodeId":15,"name":"if","type":2},{"nodeId":0,"name":"unknown","type":1024},{"nodeId":2,"name":">","type":2},{"nodeId":7,"name":"<-","cds":[{"id":15,"when":true}],"type":2},{"nodeId":8,"name":"{","cds":[{"id":15,"when":true}],"type":2},{"nodeId":13,"name":"<-","cds":[{"id":15,"when":false}],"type":2},{"nodeId":14,"name":"{","cds":[{"id":15,"when":false}],"type":2},{"nodeId":31,"name":"for","type":2},{"nodeId":19,"name":":","type":2},{"nodeId":25,"name":"print","type":2},{"nodeId":29,"name":"print","type":2}],"out":[{"nodeId":5,"name":"x","type":4,"definedAt":7,"cds":[{"id":15,"when":true}],"value":[6]},{"nodeId":11,"name":"x","type":4,"definedAt":13,"cds":[{"id":15,"when":false}],"value":[12]},{"nodeId":16,"name":"i","type":1}],"environment":{"level":0,"current":{"id":1555,"parent":"<BuiltInEnvironment>","memory":[["x",[{"nodeId":5,"name":"x","type":4,"definedAt":7,"cds":[{"id":15,"when":true}],"value":[6]},{"nodeId":11,"name":"x","type":4,"definedAt":13,"cds":[{"id":15,"when":false}],"value":[12]}]],["#sink:output",[{"nodeId":15,"name":"#sink:output","type":4,"definedAt":15,"cds":[]},{"nodeId":25,"name":"#sink:output","type":4,"definedAt":25,"cds":[]},{"nodeId":29,"name":"#sink:output","type":4,"definedAt":29,"cds":[]}]],["i",[{"nodeId":16,"name":"i","type":1,"definedAt":31,"value":[19],"iterated":true}]]],"globalEnv":true}},"graph":{"rootVertices":[0,1,2,6,5,7,8,12,11,13,14,15,16,17,18,19,23,25,27,29,30,31],"vertexInformation":[[0,{"tag":"use","id":0}],[1,{"tag":"value","id":1}],[2,{"tag":"fcall","id":2,"name":">","onlyBuiltin":true,"args":[{"nodeId":0,"type":32},{"nodeId":1,"type":32}],"origin":["builtin:d"]}],[6,{"tag":"value","id":6}],[5,{"tag":"vdef","id":5,"cds":[{"id":15,"when":true}],"source":[6]}],[7,{"tag":"fcall","id":7,"name":"<-","onlyBuiltin":true,"cds":[{"id":15,"when":true}],"args":[{"nodeId":5,"type":32},{"nodeId":6,"type":32}],"origin":["builtin:assign"]}],[8,{"tag":"fcall","id":8,"name":"{","onlyBuiltin":true,"cds":[{"id":15,"when":true}],"args":[{"nodeId":7,"type":32}],"origin":["builtin:el"]}],[12,{"tag":"value","id":12}],[11,{"tag":"vdef","id":11,"cds":[{"id":15,"when":false}],"source":[12]}],[13,{"tag":"fcall","id":13,"name":"<-","onlyBuiltin":true,"cds":[{"id":15,"when":false}],"args":[{"nodeId":11,"type":32},{"nodeId":12,"type":32}],"origin":["builtin:assign"]}],[14,{"tag":"fcall","id":14,"name":"{","onlyBuiltin":true,"cds":[{"id":15,"when":false}],"args":[{"nodeId":13,"type":32}],"origin":["builtin:el"]}],[15,{"tag":"fcall","id":15,"name":"if","onlyBuiltin":true,"args":[{"nodeId":2,"type":32},{"nodeId":8,"type":32},{"nodeId":14,"type":32}],"origin":["builtin:ite"]}],[16,{"tag":"vdef","id":16,"source":[19]}],[17,{"tag":"value","id":17}],[18,{"tag":"use","id":18}],[19,{"tag":"fcall","id":19,"name":":","onlyBuiltin":true,"args":[{"nodeId":17,"type":32},{"nodeId":18,"type":32}],"origin":["builtin:d"]}],[23,{"tag":"use","id":23,"cds":[{"id":31,"when":true}]}],[25,{"tag":"fcall","id":25,"name":"print","onlyBuiltin":true,"cds":[{"id":31,"when":true}],"args":[{"nodeId":23,"type":32}],"origin":["builtin:d"]}],[27,{"tag":"use","id":27,"cds":[{"id":31,"when":true}]}],[29,{"tag":"fcall","id":29,"name":"print","onlyBuiltin":true,"cds":[{"id":31,"when":true}],"args":[{"nodeId":27,"type":32}],"origin":["builtin:d"]}],[30,{"tag":"fcall","id":30,"name":"{","onlyBuiltin":true,"cds":[{"id":31,"when":true}],"args":[{"nodeId":25,"type":32},{"nodeId":29,"type":32}],"origin":["builtin:el"]}],[31,{"tag":"fcall","id":31,"name":"for","onlyBuiltin":true,"args":[{"nodeId":16,"type":32},{"nodeId":19,"type":32},{"nodeId":30,"type":32}],"origin":["builtin:fl"]}]],"edgeInformation":[[2,[[0,{"types":65}],[1,{"types":65}],[6,{"types":8192,"cd":{"id":15,"when":true}}],[12,{"types":8192,"cd":{"id":15,"when":false}}],["built-in:>",{"types":5}]]],[0,[[1,{"types":4096}]]],[1,[[2,{"types":4096}]]],[7,[[6,{"types":65}],[5,{"types":72}],["built-in:<-",{"types":5}],[8,{"types":4096}]]],[6,[[5,{"types":4096}]]],[5,[[7,{"types":4098}],[6,{"types":2}]]],[8,[[7,{"types":72}],["built-in:{",{"types":5}],[15,{"types":4096}]]],[15,[[8,{"types":72}],[14,{"types":72}],[2,{"types":65}],["built-in:if",{"types":5}],[17,{"types":4096}]]],[13,[[12,{"types":65}],[11,{"types":72}],["built-in:<-",{"types":5}],[14,{"types":4096}]]],[12,[[11,{"types":4096}]]],[11,[[13,{"types":4098}],[12,{"types":2}]]],[14,[[13,{"types":72}],["built-in:{",{"types":5}],[15,{"types":4096}]]],[19,[[17,{"types":65}],[18,{"types":65}],[16,{"types":4096}],["built-in::",{"types":5}]]],[18,[[5,{"types":1}],[11,{"types":1}],[19,{"types":4096}]]],[17,[[18,{"types":4096}]]],[25,[[23,{"types":73}],["built-in:print",{"types":5}],[27,{"types":4096}]]],[23,[[5,{"types":1}],[11,{"types":1}],[25,{"types":4096}]]],[29,[[27,{"types":73}],["built-in:print",{"types":5}],[30,{"types":4096}]]],[27,[[16,{"types":1}],[29,{"types":4096}]]],[30,[[25,{"types":64}],[29,{"types":72}],["built-in:{",{"types":5}],[16,{"types":4096}]]],[16,[[19,{"types":2}],[31,{"types":8194,"cd":{"id":31,"when":false}}],[23,{"types":8192,"cd":{"id":31,"when":true}}]]],[31,[[16,{"types":64}],[19,{"types":65}],[30,{"types":320}],["built-in:for",{"types":5}]]]],"_unknownSideEffects":[],"_ambientAccess":[[15,{"reads":["#options","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}],[25,{"reads":["#option:digits","#option:width","#option:max.print","#option:digits.secs","#option:useFancyQuotes","#option:scipen","#option:OutDec","#option:*","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}],[29,{"reads":["#options","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}]]},"entryPoint":15,"cfgEntry":0,"exitPoints":[{"type":0,"nodeId":31}],"hooks":[],".meta":{}}}}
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
{"type":"response-file-analysis","format":"compact","id":"1","cfg":"ᯡ࡙䂼ࢀܠ墠⹰ₛ⨢灓䤦栱䀭&℡ᤨ೨‶™堥樲Wؠ㰤䠧〬檧ᅎŢ尵礻ᬅᜲ╌⋈夥峴獊嗳䧊彬⢳ʰfጡ䊐Ōlဢ䲙獑җ㘱瞠傱▊祵ᄨ咸䕍ᖳ䮦嗵㢔ᤉ㛎άᜀג䀢㰠ተ噧0䨫րٔᓺ僪ö⅞ᐭ䬱怫熆㢀⃒*呋བ༲⻱拐挗笧䉬ᙇؠᗢϧ玑ᥙℋ⹌ṧܴ眱䋴  ","results":"ᯡࠣ䄬Ԁ朥ᢠ⹰ڀ■㚑䤦檲ⲐŒ≎ĸó⻀ᬵǸ吠拀ຨ㠠禥Ꮚᐰᨀ㢦瀠‣怫₱⧠ᝪ劭᫺⨡䲂ƴŔƄ¤ȄȠ峀˙憮牲凃㮓✾㸢䉧溔㤦⫋㗈L⨠ጳ౬怪ဣࠠ吡稠䄽ຠበเβ嫹籡㉮唦㴵᱀૦ᗨˈ඲â፼仂⃎晀吮㥳䰚呕睎⽟аⱊᔁ甥⏈兕ਦᬧ䲛敔Ⲱͳ敫玱畖Դ㎿Ⲏ㔊瀍吮❔ٕ垤柺㹃㻲䒦椾†犍倅㦩嬻䛈声←厯⩔ⵖ䏁᭸崹䰸㥍憅䱩玭፿ᯄ偬ₔଠH₶\"晠ȉᘠ᛬φᥒᕳ₩桒:抇䐠㝚(叀<㵅䀤㦠㈠ຠɱ 待У៲火Ȥ䊡ᙔẶ䀠瘠㦲Ť⬵⨨Ȍ傚㡦䀠帨㈤ 悶㛄Ӑ¾〫刣䭩⡕倢姠⟒楇゘⠤Ỗ㷎濟歁旑᣻ơ僶䇌捠㵤䒒䳣ࡰᰠ澯㶞䂎⩒෰࿄挡स㗂ᣆ獵戸፲䉊䘲䧠叕窇∗椠ᇕ冣㙛⻾㞡㢈ᕤ㞼奋攘䛹焀畹෢ጭᑕ嘉₌ద݈䆭ដ䌁⩀扂ⶊ牧尪嚥ᄰ㙘ഢ湨ੁA䬣ၳ僱䢓勴᫤ޢ₟䃶惩倕䛔䆲㈸㖷㊼䞷牢呷ੲ噰⬆勲䃣䯷㚽坲⻝䋇傣侐ẨР僧䃵ἇ化廗䣷帬㿂㹏丐繿䠖償䋐᫩堭ġ䈨ᩒਠ熐⤔₲⤪ᛟ䙔怡妴慌䶰狼垰ૢ䱴䫲干⪶啓囙ۦ亐լ嬋䙬ǎ䃲㧆䷮媬䬦炮㧩⦨ᘇ塀Ỳ䁼䒥⑐ፁ䥨᱋ᅀ᫷穰ʵ媄ᙥ滼ᾐٙ☬熇嗰幷䜓廫嵢শ娕㼏伧ॠ㋴Ⴞ↢嫨ℭ榀㖨ᤦ㬩ᦘ㳬ᅶ⒭⨐❩Ǔ䁓䀸٠䙪䋱檃喯嚭䨦㛍勶冫䟕恿ᄄ梣劭ຉ喈仳嚗乔㯓性ẃ⸻叩滻㦨٧䣊燅➨嘜⼍峋囉भ㟒㖨᭢䦾⛂䵝␤⥰㲏⦨㏌䶈㟈戝㣭憆€姤⛩┴⒕[㚫洰冂㆙▫ㄼⰍ ⾯帴梆ਕⱩ䅟屄䎩ㄦ䐒㰬䇎␥䄳㍩⏈⽯↬匹懆㼨奤㫭ᆖ▌ۡ⪑㧥䨍珀ᯯ勞␧⸡➠歺汌沶䩉䗤่◩奈嫉㵌旁␦泙㽋ှ琉ᔬ糊㐟ↅ㍠綼㖼椦䏍㞿㕺┮瘚⌺慸繾඘祼⎦恽㇓㺌⵿壊窕㑯݂栕䜲慞䮦㩱❣㜺⮃㲮䶄ᅖ䙂想⤨╍䜄䪶埒炉措璈ጥ纻ᝨᆡ▊䍲橉佴ᩆ䍩◤ʰ䁈᷐Ď⽦怺⹦榏ͮ⧠ᐥ晶࣮᪣⋚壺㡓ᄞ恀桠᪐哶㏂ᅍ⭺毿Ὼཟ᪃眏按ῥ⧍ۣ፞Ο〒畋↞矄┖⒡峮װप淌䩺὆࡛ټ䔬咶䥸粭có啎墠ᘣ特喡ࣣば൅䦴ǟᓱ⨽ ✫⠡ԩラ劼ᬩ䂶µㄠ椙णᄤ⯊㵅娿⏠尢 ࠁᡰᒢᩢၥዲ傁勥㜇烡র䍨䁪᠅ᱭƷ吣ⷊⅠᇁ䁘偐督㚄ు偤ᦚ灜䛨欢Ѩ刞ᨹࢪˈ簭ᑧᦂ㐨厓ᇁ墈ـ抈兾䅹ᘾ䈭็沨犤ଧペݔᓌষ挠〶榒ḧ䂠䒀⻀ᩤـ故咶䀣瞾ፍઓ崢Êḓ䀧畉紸ㅪ᳈㹇汴█並䒠ᚯ⃴䗱㊹〦ᥲ䁝旰᳧䀨ㆠ⡫倬䲲㜷ᅼ໥ᔢ䁸ી籼dӥѝ䡙ᕥ॑ᜲỵ格⹅恛ଖʃ䀩‱૧ৗ䭂佄Ⱨࠄ敞壙ᨠⵏ瑌㈨ⱒ仸䚨த᛫ᢏ枢燓`喥ᾶՐဒ㱩⨐⫻㌤ȝ⬱婅ဥ⠤Բഠ兜䍌ɢⱕ偨⊲㘩ͪᝊ癤䱡ֲŌӑ⾤䖟օ㲲૞倩秵䨫ⱼ௜䬑ॕ僀ᤣ㊣㌞㩅惧ᦉᒶ㦂⯲䕿摪䮮䫹⯴䗅⃀ࢪl䀠឴櫅♶筅ٶᇇ眵⇅⽨啧ᦊ砦殭ỷ䵖ᙥ⹏挏牲离㔖䕘堬䨸∠紮ʈ筈剎⤼Ṹ㕀⌒潐⫽ñ㹴Ӻጭ⋑⽥浺痌❊ێ૱♲㭄告侂⫂╵మ嗎䧋拓୍᝶ஞ喱⠦㬅⤠嫿ⵄ残緵䓄˵沩⦺᠖᪪曪ᇺ䩶彂堣毉ǵ緊⥶䯉㛙澕㭴嵾唍檠匑⁑敬hㄥ勌械筩斴䵫ᒮDƗ㞃ᓀ⍊亐抬噳෷巫Ԡ䏋㰅祪㒜窉ଘ⯭❈נ墻ෝୁ㨵木ᖡ妏祄⾢䑚⸙峈篗樣Ⴔ摑ᚲ祈䆹ᛅ婿┻⣪⻦䮥䶴性ᗦ碭绤氣ż̹剻㧃୅⎕疜噆珉沾歵㢳ͼ㏊囔㏻⊔僩囑㧈᜙栽◺ᵮ四ʕ嬴熖Ɏ甂䈋竜ᰭ㭡A徛倣ᕃ㐕椌㗾粊㈇倅瞴⹀㸒姃⪰罔磻㟪稼爒档繖单屆溃޻㚖礑㛎夠㳀寍㢸綣屰㏑橷婮᥌䵅䊺漛⥳坠፹ザ㯋ޔ昢ྏಾ娈䠫櫝ያ㸗塷俕篿㷚椝೹挻墂婖ᑑş姷ᚦ₫䘠䇈å䀾⛶᪓癓䵺儦Ⓤ٘瀅愙㓂梼⌄⨓姑ⷾ忛▟✓Ἥ朁ླྀ焺劺⯅痃璴㳫咒曺濍恏ᑭ掽崇᪡兑琁㘆⣋宂濔曳㞑埼䨏ᱭ䧰ഒ㨇᪛㮚ᯰ垏浣発ᖽ姣㈠㎙䪘䚄曣㳭⎄䵹砍娞忓⁕ᯗ撸↓䝞痔䈄ⷍ玩緕漍廲ᐎ㘶㔈婛⩌珓ἥ毄ᘉ污ㇵ栀硏ऀ⾷㕯⌗㒉剞槎巻㋕猵㺚䦲篌滌ὲ乕痃㻨憋⿰推Ϫ⪥毦懮厐垜䟺ᶥ堧塝㑰勗ᮁੰ掏⃻ᾍ瘻槼ᡛɑಁ兪宴䙎稘⣳ᒅⷾ䚢㩗Ӳ➳㬗历溡掿孠⽥悹㏪㫻煑ୂ獆収⚇㙼☎⺖恿௅ᾷᒓ瞈炗ژ᭣ⳬ⍾ổ疸㷇壗㙞⟹岿㨛盙纼⮚㴇⚛珥尧缛❼羶⫝̸㼅梗ጐ巅歳௏座᳗ݲ穞֊怐ⅾ划庾櫚劺姝⩯⯺絊䶟⼎緝ਃ澚才疧窖%∻ᇝ姵䋦⾈⫾抝悎咙嫍䤭䮃Է㯂嶌梁睰妛䓌䬏畣嬠㤌䈂⎓宱䬌ሂ斈篽嘝䲌筫㠠㻼技ⶉ碯嫔琇஌穯䲣ᴂ弬婣嶜猉᝜奓垜媏强稍埼ǁ䝀欹䧝懁㍼߿䏍ྀ⃎禳䗬ᔀ浯㥯庣〻猦㩶婼羊杘ш⩬ᐾ嵁᭰㾼嘈彁㪺Ὕ榈⽬婷厢昍杪ݐ≼㪃畺礿勍喁圫禋冔㬇圯檨ソ户絓㥠堜䐴佖㣀⻽⊎ğᨠ㤬⛤㱨ڰℜ临䄟㨧唌∉䄋婧䭉㸻ཛ᥆䩣ਊͭװⵝ昁侕Ӱ㰬⨁፥Ժ䃜ᄌ⽭檷䮜氱⣫ӣ䮣弃惚稐㣈处ჼ㧿俣䜏䤀䞗䙣㸏ჲ䚣䙂纈枖䘈䀌縃ᣨ嫯䦃熈カ۔㲔愀棕碷依嘾壣䚐⇣ଇ疃欿䫌欆㽭㡕嬝㬌殁䘄㏌倃歭搀␠㒩羛䩜䡃бᤗ妤㈭›ⵈ䖢㟬漃¸䚁宣࠷䍴䔱労᤹㭌䔀㼼砿烩ڳ䣃圍ᣯ᮰㳂㴉⣙Ҵゲ甽歓ٔ⎣ᴼ㤖Ҕ㏴䤳梢⯷徢̺㎁ۗ僽涊ᤂ㠴㜳耍᭷ᦲ⪽洋⤍׬╢㨻枝ۢ㱲稊傲╰䀌̄ー嬌㻃咰㤆䔼㗃䒻ン䚔㴃ࠂܵ㣼㔜渷㴯՞刃帰㜸笒⓽ь㦓㨪ⵕ℺ஐ䙢⦍༏̿⛛乂ƽ⢤ᯢ㾌䓋㝔䓂⌢梽䃈窂Ɫ粱ᄘ稟䏳䔶ᒺ䘇䝢搇ᒲݳ䉳㌵⓵礷嚳ᰂ䬣ⓥ决䤍梤◒㿃ฉ擁䜄⧲挸ԉچ噣犹䲡硄㺂䪽缵⒈⍒娸ⴕ䖇䃢媎咽䚸㣓嬴㓒柣䋜瘷弳❄⬂⸻㣋♿叢皼礆撗布ಢ羌⒠ 竟ଔ᣸Ő兢佬泻㵁ᄰ丌瑇扉⅙狥ඇ䍙ư㊬炘捌Ṹૃ๤ፄ㆑瀴䊚潟਄丧❘敔䥽䤼摺䗤奵䶧㦄汗∓仌䈥㽁庢ಌ䮘幅娜伸箅疳妙䡴侅彁૲䣌泇ᙀ䥐Ⲵ䘴ᣓㆳ仸䩺㕈夹㘽⦇ᓿ⧌。疚㽈窚䝔殧⽾煷熝Ꮶ濿㧏畗⯇⽝楶瘤埆䅑禞亗വ⁅秡䱨墆硛稓㘜稥䣶ᥠ⧃ང㯧र⭬吷ݕ㈝䳌䛥⩔䄴䦂爴䀩䅸⭢挆ᙏ敽ৢ熵烛໭焰䠶幙ᨀ⵬媷䣊ㇰⵯↅߺᄸ⧬挵ዀ妋੼礇筣䖜⣴䴆磉冎冈稴乗⦇ຄ戧坄缊犲箤Ṗ☖䩂䈅ᶹ线ड़䀢䧚写坢幪㉢យ⛰㺎䩁ⷅ࠯ඔͿႥ࿩֏≬媡璯繣ᔃᰥ㜕Ƌ㊏ᄅ畊㦇䬘潥硌冗㏇惡猭祵⬉ᡅҖ⺕⪬壕ヌಁ਴嶩⇊ɢ⯼徹䕮䵽ત塙⿊兹欀倭৩䎴狘屵猬ᕽ毎兵٭䍳ሾ崁立屳⪄厞Ἢ䖑ି按–㙾጖徙䵏൳珆必ҫ䊈䬶咩Ꮦ䙥䨠庩磬涔⭛櫅戩ⱡ樶Ꮮ傋䵷᫁卩呍づ㏴斕⒎压ጚ᦮۩掫毑宅矋ᆗ礲忕晉╲ഛᶹ揌獺媒壑㳈⿇ஷ柑浪买Ⰹᠵㆎ憃䉹ᚉ殬䦍ⷱ叙ᛋ溜嬴凵ྭ奨ǚ卨㻍峐洞ᾭ᷏䖅૦匱㊋䱥᯦啭׌䭲樣沩㿨㍺櫌囵簬⮁ᬙ寍ᝋㆀ᭮奩潌嵹⬕Ἥ㔪ஊ玍庮端憌孂勭᲋㎝䩣剉ⴎ╽᱕堕寈᭮嫻卞҈᭺劭劁珈ᕉ⯍⹵Î⪂ᯍ冑ㅏ判䭗ᣵ歮㖆ᨽᖩⓨҒ䩓夥⊍൩ᯣ奕㓋ⶴ㬆卵⿭卺ˮ沽焕➋橗垅㣈獳஛嗍庉ᶂਥ嚊㈈澠䭫叭樉ঌ㪰ᔕɋ坭䯳嬵懌䱾㩟对伍斜粛嶵㼏殜紧匭䢉཮厫喁ᯊ⹰⩋孵煏宂笽峝ಋ䥶ᰋ廵㽂ṷ⩗宲ყ擁Ⓚ౲᪃棙┬⵲ೂቝ⓽␢暷䁌᷺⧲噀焔攬∌㺱⠨Ħ拀旃ᵐ敔⪜洰悷◪⍒䐣䤗⵬⣒悱ⳉ僶⋠ඳᢶ敋᪒綴᳒呌㺒䭤岴Ȟ排ⅰޅ琞ᷝ巏䩸㩨ᄽሩ䵡䪃厍嫨䚘⋬喝儑❭汖帣㟌䃧毿崅ႋ㦈叿῭ⰹⅠޥ怕಼ᄎ௹ፍ࣎犃刵嬳▉㞜❲㰕戒ᵻ窰㐕檺┞⯡呝哑ᮌ犁庍㰻ព⛯坝،婲篗ᮉត䥻尜ᓅℏ㎇勥ᘃ䢬ὡ䬜㥭䱱瓭ᭃᢽ獏ӭ筂㶅⊸䄉୓平洍㽣☮㯽㒹禗穸ᆍ耈ᄒ會刣嬌ᔚ章埓Ḍ綒➈ᅳ⥪唚⯕崝搹㥦⯸哳ా᭶勺㆓਎澠珚㲭㮈溟⛨㡓⩢碋寈㼍娻Q琏孃绍ර䙪㿓ᮑ䳸̆㴙⃬ⴜ̢㺝喻卲㩖㠥ⶻ❬♾㈃Ꮎℂ⟛堓㪹煥橁㉽䨌᩵嬠㕫僋擭㨪㓫簏㤓㩈孳橊糺⫛墣⹿䫶☧嗑ၾྋ♪居䲽嵭极㝵୨㖂ᚍᲫ巩೺ᛦ㞭㝪㝳穔刡ⵊ㮴歃幫椊ⴌᜱ፫䰍⊃᯶巓➾涄晦刹ҹஏ曒巫䌋猎ܟ崫͸䮐ۥ㸵⹬䬓昩嬓斉䄓䬀㸓㇮⬄㝵㾻峯⃲糕㘫ᵺ୵栃㑋惉ଙⱨカ琗ᄓ孷嚻忴Ẇ᠈ズဠ翟嫟桕ɼ曱᠗布剿፻坯娋㾖竪每僫沨܂㏳㰽筽⭫簊㧫䋾ͥ㞙㯋櫼憍㚒㩋欉⛳㍦㕋⇽㋹✅㏛弿䃷⛗㻛羸狺ٕ㙻ᚽ漈簗㧳⨈⛰ڭㄍ曺⋭瑍㕣梸澘枍㤝⦾ᎃ坩幛坽⇌氂㮓ᒭ伝ᰉ㓭⢹洓ᙓ㫫寽䆘㚊㋋㯾䛯眃㬅翿国枳㴕〽戅癹㍋ᖉ┖㮓㣋н暁๸屻啯㼑䍟㏫濺圏皋㎣捫∀ཨ㰧㍽Ȑ柠磧᎐筽۝向综ޔເ㯝‭༌枽㒝ඉᾊ࿇㰳Ύ⳸❒​盹ᆞ๣叧䏋⫡㞿㔻綯ⓧ❈獎⏻⇵㯅幋哻彪瞣㴣瞽܇栏㞻缎㧻཮㬛ዸৱ⫮㻳嫸ỷ乄繍^ᄜ᙭㭇ᘌ僺箷ㇻ᭹⥽垀矝硘ὡ倆㲇ᖩ秬癢ㆇ彸䔂皌猵晛⻬⿹㱧掸㧲ૼ纓੘૵࿜窇秃刈ܾ㡷孝⼐厅㩧䩭▗ᯁ㔛仞狿ມ㢶䵺ਗ䮲纷怊จ嬖籋娈㜖⻱勻↻㜀⹛㋇⻺箙牔笃ঽᗨ㙑Ⱬ灬∏䚊絑㫛ᨉ䬺竕䶹㘕濆簷ᵘ禁杗㴷྿㈖圗㩇佝欑眾幗޽㘃㪀現泿؂溓儻᝚ᛴ。灵࿾煮溃㜭⇛☘穷ᕇⳝ⍶猄犫䭸䈓吟≷䲜㥼ມ₅Ἶᾄ癬碻⽸㘍៶㖇專廰⹾痯ᢘ滯晨緛̏痱㪉笻Ϛ␏滦窛穜䷶歡絏໭㈌广ニ◝㥪澭盗⹟燩ἤ癯绝渊彉甫懚᷽㙮犭捿ᷨྐྵ磇䃻㲍滑㏻廍挗糔眳ᇸ嗸益癫摟磧嚥罷獝అ佌士ႛ㗽乚福ȓ䘆⨩癧斘叢牽絯‎ḉ厜灁㏻䭵嚸疿姚᯸⾁窏㲘⯡㽉ᓋ択̉Ὗ嚍ᓛਁ盽粯侚Ȕ䭻㾷璚䇧῔稃㵙ዬ㹇㜿੽ڂ㼞糕䱟చ㽅琻Ν㝷々珷秚祱㼦猏䏚㯦⺈璻涘业ḿ孟⳽פᾂ竿⎸尓㽿碟畽専⼁片ಸཱྀ㿙㼎窺ⵇᎍ搔已㼬糚攊䯺ᾉ緌熠眘寕晷⺼列槿楸緽抽䶞礊䊄殰Ḹ䧷敏❝愖絷Ὀ㷘癟僒牘ህ➦廃㯼態ఢဓ䓦笺ϻ啍፺⨧琊寁ắ姞氟㔄䦖៿㝲紸౭尡᳚‾㖢严㨋殭㭝勖柽¾㲽㋠⦞ᰦ؄ǐ廩礚栯̍䐭㏷㽒З独寎ဘ怂㟐乿榿曱㗬⎓恙䂠岗矷䳡⠛䰺嗎Ἇ筣樟ඣ殒儡ᜱП盡匞焤᰾Ꮨℵ秎⽯៝ഓ旵唸͛㈯堔䘸㬭䰱⑅ᆨ敒ᜬ㕅烻ᄙ৔㐱嗄㪱籪ᆼᡳኈ桖㒭牀羾⎀७ݱᥦ㐰瑮冤䚵ᏴᏃ˨座棵㊕䥍ӹ័礳䲆㤵䙇ᆬᆒ㑨๖岴ὡ浰ඛ忼庚㼏柒缎婲戏㨼⌐ᡞ㮌Ჷ㑰⌾䠚笆澱纪碿檍ý琨䡜嵭㱼ཝ䒡匦 恹戊殐ᄛᔔ嘨偎筎粍爏仾㼙杀ῂṗغ朰夜仲䁉თʴన䕡㐥式ᾧ溫祁淀浽⎐彮㭌᷌疀⸱䖥Ǆ⏗纞ݸᬇע⬑HéΔௌ修ᬘᤏ矆㹓㦃洟២ஐ睲᝴෈ঘ⽺耈耇硿繿妤Ṩ愝䀩つ㽘ⰹ瀹䦾じᐺ暪⇽契䎫⏼ͱ⁁彜⏾甃྾⍘؆䑾ĸ䚏暿そ催᱂Ὦɮഘ㼱玦杆⒅暣禷橈淣⤑え棖ͪ㎻䮱䈑夹揀䆼䒗毧ᅝ㼬混影Ќ࿉媮䶧␽瞴划կ汷⹂㌓⡂ᄥ絔।☲ᴧ〇傟湉稰ᒀ獔☯㡈烳⎜ਔ㾡䌚䤶႟䬇穲Ẹ畃嘑毾罘挭盧䗞ࣙ㴳摱ᅌ䘚ᇨ䂃咠䍴୻Л玗䊱ၥ␶Ѭ仒ߩ斗ᇂ犪筯孄͔熿䓱ݻ吰䏒ᅿ㮊ᐗ㩂ᢓ勫㽣∾࿬㆑彦ᴃ硰牅䕋晸䢂奓ْ强扙፧䜱⯸处汷繞ܐኘ亝弯穃㜾掺㟗䌁䞙ԼѬᙃ䟯⣻ಢႫ䡒㣝抁૾䈑唤ᄱ䁲ㅚ⣆ኧໂ咯⿡ᵌ挬௸㻑塇愱汱燶秞 䥂嚯ᙏ⮜಼ୢ⭾ᩥ欿㱢慁㦘លఃҮᙝ磮紨䨨㡡䰺䈰Ე∄♻ⱟᵜ⁫ᷡႪುઢ㘡侉㹎厼煯㮧操⒝䮬嗹ᣕ拶෠⪩㵧㜰㒑䅪㩜႘樂攲㧵䔂፵㏀〡孥⬹塵㻗䕚ᅄ䯃策㱐磎δង␁盤ⴺ᳇熼☒ሰ䃃㱨Ł䄁捒瘲≱卺ሺ䖾ㇰ❝戀抳প≅⓵䍱ࣼ㝱ⷥ䘍劎㇚⠎Ⴤ憃ᘯ㥟ᵫ⌸ፂ⢑⁅⢷㢍㺱✺ᬈ厝䒮硓棓㴡㊜⁁ๅ䇈ಟ懡䕼ᤰ毜籫ੂᣱቇ眲⋉槥㹀篌䧪䝥ၸ匂煨橅ネ⋴䭬⫩┚㌳塶ᄲ秹ჸ挲Үṑ咲ጪ䣜㽶䩇⬵ᛍ㆗秱᫈䌲泖狹䓍厹ऒ㮱嬪示檟ም䘢ᡘ䖲䅮忷哩⏢䦇卉⣇撸▨ረ⟥ᒤ檲䥩ᑳ⽭ዲ䰕喉ે沼ᶮ⥌☐ᛤ䅳焗ᥒ䜱␌႔㜞㯧ᴾ媇䄷⛵ᜐ殳䮓敖͂換୿ᮩ㽄康抑⥷䛤ሴ籢彫ूᓿ卄䵳䰂ᄙᔷ䗘樚➵擄璜७䵌ೇᑁ䵪㕞梇㠆媎ঘ䠅ၤ矂䣩ᥔ売጖䡦庹䬈漿䧋䇲柱᣸䷲狮㥏爾ʬ䱶⛉࿤ᖵ粅ᦝ䞳櫌坭櫪ჱ䴐≎炢㨡⧦挳᚜㈐␫ᦠ䡓७♕ӣ吐ࠧ垁汦熱皙Ǘ␢澯Ƴ㐭ΰ唎帍䷩嬹孆憷䚃䥑昻᭥ㅓ朕ፇᮒ㍍丌㳖柇缳㒚ᦶ■ᩘ䐣恨乕沩ኦ䨊基㦤唸撇奫҈ᰌ烓绮╃┑㏓໢㔉ᜄ⎰㙹凙枥暄䞽ũᕐ᳒匉઻䆱゙庁婫੷▙ῌ奓⾮祑瓿Ꭻ䩊⸉⨇䌹⹸৮擷ၔ孓吓捖ᔅ䍷ఖ┩漆ι٤姭㤉Ὠ敲ï㩟ᴍ卬䮮ⴹ疛庰婱楖➋᪼碓௨ፉ䓚勃侏䍙ᐹ嬽澶祴攏ᮌ掣ɭɑ泑揋丗䙱܋殰憳墙ኄ᫣㙣ᔬࢯႾഊ⑈㟖≠䨼ᇙ⅟䌰凃↨ 呛熅࠴㆔०冰咎᥄擽ቴ䐑ন㴭㨯僣దඑᓦ憤݃㇘懛ቸ敐嗨庢㣭样೦倚㸹䧅⾴ᚗǿ㮣᧘監ᢩ湙糙獿䭱⧩ሇಶ㙹煊柧ᦘ䇳翮兘璼㊕䭚⽹☆帲犋㈗⚯᳸痳ൗ䃚沧㶗䰢ㅙ庺䂹ಗ榞礸府䠫⇴≚㔋獛䷞❥ᓅ瑿咄姛䜠富殫畮䝙೸珯໑㋊ᐷ᰸瑰֌旣ᶛᯃ♈燻ወஒ⯚❙㠷㼵寏爀奀唰䠢㵬Ὄ኶㊞䦞✥Ỻۭ晸㸫䞅Ể箒⻕͋峄䪛䥩⭩㒶౰㢙☖㡃ᐂ堫ᙍ浀動㎌⻜‥ⶇ渱䦓䗀᜼ᵲ妫⛯慞勼瑺䪉⡑Ṅ榰ક戛摷ᚢ喓䟬惆ᤅςⳞ㲅䍙㑾岔昗朗ᖤ梒乌ཋየ୮ૉ㜅武↉橦᧔祐ቲ绪敋❒匈੮⤞⶙㴆犸極奥擻᧒䂳嵪ॏ千犝皴⪞䄛政歅գ៬ᢒ䱪䃫䓓⋈┞ⴶ㝥紧瑾䩮๏敌圤秫❊ᅂ抴㌥刞∅悴刌争╜哂嵴罋棈潓ଐ嵶ⵍ䷉宴䮳ֈㇻᑓቪ睫絭㍏北㍒⢅㯹䑄♳㺜㸻Ԍ吼昲⇩䍙૯䩶⺊ⰵ㎻ⅿ旅㆟敺卜滝⳵狑彯珠⩆⏥ڵ乹ຘᔯ❼嫊畓櫋㫖଒珕⴩⿉䡧畹অᖊ㥗ᯬ棫单䓗榘䮞⮺⁙㬴ᾷ源ᔧᚢ囒憳⭎᳊ૠ䭇伵㚮䥵ᅽᖔ☉旴刈悊朔峙櫜簫䨜‱棵嘆ᕶ嗖檝ᘴ佪ᅈ᱊ዃ⫞⥼㦵⎇㑶斒┼囄唜䙲䷊仑櫎挥⮵㫕㚵㪱楶ᥔⒽᘼ凊ⷊ⭕䤖櫣⬑Ⱎ䂥⹻䖖渡ᜎ圪緵䁩櫑᪷㍯䰉㕕懇卺兡ຠ撺尬姊ै嫕㼹䪷⮹▕湵౻疌夿殖怊竫⣨佐㫂䭪䱥㳉筴佺䖋㘒咻ᗚ梋炍廐崛欟্┭≶偺經ᦚ圔夲懋瓎仙⒮猓⤶㸒ㆆ晵ڄปԚ农䜋ぉۘ㲷⫨涭⏵撫ⲷ奦උ埲媚僊湊᭝炲㏬⻽㬵ઇࣲ榅㛂咩夒粊≮凉᫺ᩇ⬝⟊䐥ᑼ䁦㖏斆壪事㏌ٿ᫛猫Ⱕ㛵⦆䭰庙㘒旙ᓆ䄻哭㫀㫮匍೦ℵ۶⓽ͬ唨㝏ᄢ愺巈⫗抨檾俥㍭䵶僱穷▏咿Ჺ䔋璋ᛑ䛡㎸榅⻭羴ᳱ掃祤ێ制䏋濩⧟ۡ᪗⡅㤥੗ੴ஌禫ᚥ壊玂⯬滌ᛯቚ橃㟕盄ዸ㾽㘂䕓ᩚ䴻揍䩈朌ⰰਝ⒅ୗ㨅᪕䷙㗮嫪嬻泊ⵓ䬙䭪溋㳍匶⋶獿⼙᠕忔剺癊竇ӌᮅ⬓◑໴牶㶇ㄾ㛉寶嫋䊌◞圀勈椻㽭㇗べ䮋䷹㔛ᐦ䬺午⻌ە宷⥋⨭⷗坱⮂᥵㟏ᴔ侻伒槐㜑ᰜ璍ⳍ珖㫹乴Ȫ㜦嬮噊ㄌ潖ᜍ琂湣⤽⇴ᶾ箎⺃喀卣ᆅ⤬疽ᄆ೒ཱྀ坁䪳㢋⤼ь⏨俢屐ⵁ僆ȼ䎘Ⱡࠂ昷佀梊䐼ᖬ䛰惚ౌ咬⼎䏤⡀ᦄ级ಈᢘ䔾ቨ噐䲭毂䣎⊹䈴⺻㞭ㆴ杸宍䷌㛰⻦砻᲏ϛ䚦璀涎㉙巕⭽玓浖᜽娊稺䶉燙嬌ᮎ殳⭙⃶㭷孬־ᔂ囆律⼊ᷕ眄宾ⵅ⩑䡆ڳ签绦埭帪⛃Čⓘຠ⪪湍⻵⥕㋷掂䴢㗣幜偃㿮槃⳽䭱渫㈽楖緻፶ᶅ儃僴死埊㫐涆䩃沝⹕懴勷厛瘉㞭冫㵚ሴ⩔㒾㎟⹹㣽♔Ƿ䮙巁婻娮䐺㜋᷁䛢箔᝔㫍ព睿玜ᔭ㘾夂䮻䨉䧙⛋娥⳧⑝ตг牢Մ疷幦缋ᒈ⛟廔娬涴⥝ᣇ罺佣峙嗯吮䫻ொ⿚溼扁漗⨽ᷖ⫱㽰䷽皩奾綫K⏖廒橯泛㷍繕燴喛㵊嗥儚浻浏婉绽ᩞ栿⸝水⛳淌燆㟮ᒎ斺㋔滝ᖶ棗㖍ป៲č工ᮠ㴢叛⚮䂏ǁ緃楛㏽潵淲歴ⶇ甐㼈稚㶌矏囲㩾沟☕栗࡚罷洧䢟兔洧怈䵷绅尒櫯ネ⮗૾愊紥督厚碧☍㵌峸ڢ㞠扭⾖䑓睥浻瑨㤡殚䵮痆ᛛ毴溦剝ੇ巳厈⥴皭卮穌甊勔㺹ወ᮲⚍ጵ曱兣ϑఈ〡䡛ⰾ崃櫷潐疙䬯㾿჻嶢ಛ壶䢧᰻埅懘㫰ᴯ㣝粗ᕼࢍ緘฽嗒恧㸍䟗⫯嫢ổ䐅ⸯ禽儚㶟皇媱皚䘽柙曬ᯒᢠ悽༬皴䎝綄瓔㞁槺ϭ㧅Ƿۊᷧ⨣౷㱞ོ䎓ేṮ旤縉⢍猄䏨ᡴ⒉᢬呷ࣿ痳甅孞座琌ᥰȔ䞬᳨搵志埴ྒྷ帐砘㞌䇦⟐῅ᴑ䞰῏㔝疭㹛愎淸༳壱䅦刌⢍眅٢ᤈ縅塧㛰䤗旵㥐マ䬦ᡮⵀ拭嫠ᢸ箣眭牐㭼ጡഴ㙆曓嘌㢌冰♊ῧ㶃᜗䑑ョ㵗ᕦ少嵺ࢹ䟒休扮᪼ⴃ橵㦾ᾐ敔ಂ㊎緦朏翙䈇䜑ύ⮭匬㹓䣥妻ྏ忡漛俋⇄凅➯洤産ࣗ⋼ྔ䏻๝姩会㸈叉ਞ⟩⹨⍣㺄ጸ䣴厬ೄ㭉婧犻τ戅䞳湘⮃捬櫴椁ᕜ䴨㏉矆ḭⲒ凣⛆ᶄ欣窯籺⍬̵畺㑡牆␻⢜ᇘ͙䲎㚵朇ᕕ僳卟ᐬ㈦糵䌺熲殡ᯬ撳㱕啓磥取േᠩ哋椏ᒖ娐⚎梏㌝℗⅐棢㌺乺㢑孧⦈઎崛❓⢴暝䋬ṓᓮ᎒䰰ᐪ庚ⶻᢒ㇖⟞᫐皹慤ݐӣ䕠倇勑细欺䚕㧨❩ᾄ牕䐷硔綄交༤㎉璃✾࿒ᆼ䡺䊁䂥㘸ᒪ杵┙ް嗮娄呋珍剺௺ೱ崒昴䐎ᝰ擭ڐ嫰媬㌈瑑ᘵ毱好ᄶ嗶ᆛ䑃Ԍ䕂盛噔䱎掉䌼㑗㴳庬୕䔋叓俚㽙去楌嚇槯䙛ᵟ㶓箵糵峤啭乀㑩䍆涺ẗሟ⚭ᨌ繓嚷筐注╉䷾ゾ娒掽䷄䗬⟐়樃䩏β婸掛䷱㋉稧㖺㆔崒箱槄皱劮皊洔掤柘卲䑊棋窀◜⮁᯸悍羮伋㳦ז个㤙埕͍઎䬅晇ᯘ檓楮ٖ甉㍏ຬ㍥檷‏⦚冬޻૲捵䊯͜⤛୕皑㿙捆㤑熕⨃៭俛⟕夭ỿⳲ㎣丒㔅縆滮璘䦹ᝅḒ旳䞬ʈヹ㏡ⱌ咵媶⮿㟍㨜䞌屉⪳㠭ᙕ䣷ହ⾾媅昋ẍ㢍䧋ᙨ樲灓湬ࡔ僸䭥Ⱪ㨚殶弴傎牸䟥Ὂ犓㉏⫐係䭖坉㈵匆喽㛒⇨⯵ᢺ灶֮᭓崓㍨ཅ㷥䘊䝸妟䗘柌尌甋ĭ拔ऐ淉仈㧱搼剿䒍㖿ᙖ徲曋⭵୰峪䰛ⵕ㵹爆券ڂ䧀曆廴態㩮೛欘䏬䱑㦖䣶佻ඃ✘㝆堫㪋䝎幼狽㥢䵤㑥佧ຽ䦋℀㛖尪揳㘭幔㽸⯭⿅㙩喫⽼檚稝筎夂槣ಕ竞୽武侜㝱圳ɻ掝嘆䝚幬碻㉷૚ᴉ⭾Ⱓ䀖敷䤼涒權⟰䫂瞋یז⫿嶆⺏剾孷嘹榞昚殱塒漮㒍磖焔㐖澃ㅍ珷捿掟Ǣ㜱ᦺ撻䖎ھ⛳堷ཌྷ㖑櫷哸喈ฟᙈ墆睻ɮ䁐㛪学沺㾍瑶㇈⢑ฉ玤ᷴ籓Ϯ⍒᛭㍢涕喵慚㸺矘☜坤徶繝嬆ᏼ囡毁濍㝅䒖੺䞉▸癘ᵦ盛仭絚欙Ᏺ汃㨍窗↹疆瘜眻湖☻揎ᷚᬏ䌠ߛ㟚媖ߪ຅纱朝塺磭䪎෕癿⍓⒇屹挚䅿Ώ㘋囁屚瑻Ꮽ歚⼎䭵砉㦽口姺㊍ᗢ癧嬌礊⨌䯕朋௃節名島璉垘線眡墎瞛屯⏕敻㯖沗㿪垖柾➗朝䟮廼愣䓍揜Ἒᬯ洷夵定帻ẇƷ垇嫜欞؎૝绵㮇栛㦈ᓺ㦿᧟疠໵弮砧㧬寖ǭ笮亗㪝汖❽供䷢ဂ将礧穮傟㜛㏕ᑇ㢽気㬿ᮁ缙皾⹁慻‌㋷缋᯾ⷰ琣䬜▽喟㸊᠕報耛㘾ᷝ漇ᰘᲟ㎟㗖ⱚ啖疡埀㤁犛᲏⟘ᒖ䰎喷ㄅ柷扽ᄞ㖨䙛撇⸓∷䒊Ⅷᶜ᭺䢥甫x௞䌘ᙣ猢燙ࡎᒅ˴巐ⶤ秃ᓺɌ⯉㈰䥰契䌫䶖ⲃ䋤懒᠁㽂毁੊ނ㼋䛇濬暻摄ᢝ嬞Ꮼᶦ㧁瑗㱸ᤃ㌗癤宂澧ᒌₗ哪⮍㟀疞僶焏ஆ绩㜜ᯪ炍ᇵ㻜弄䮪ῴ竍構櫸⳽ヰᮻ姺痛㌿ⓐ仵䜳滠碮簯㋸嶉ή個珖簃ಌ䒙洀欯㔅㺉昇䙟ക掯橳⵾笶睎⹒⧨㮻溱㫃拯橝Α曝㜩ᥡ睧⠿墕姹嬻䴤妍䦯浙守珡๮㸉戳款ڗ熋孲湨狥歯Ό㳎⏗ྟ孤檻ྼ⪙ᦃ㭀澋㶊䵮ᮍ䞇⏅๯忱昧みᣛ娛歽ⲇ㝳笢矽▗ḑ瘾姑旻岌䚓㨆ᝣ㕛Ꭻ䏯ڊ㴂䈕砃居汛⾿咼姥ឪ䷒繙浏ᗏ匇帔⽳怎摓匿ᖐ牧᝝ᶒ磳娗䣚Ꮧ姗㞛尝刷㮾曛䗢䠘岏㛼泏㓹ጞ䶭༹壨拓僌暑娉獭Ử㧋嶶࡛㔀玸⽨ෞ篇柦窒擳寑丒瞃羲๟䲏㐒發㷕汷∔㲝ቴ垰ỻ䨓䯎啘⬁⦵笕㧁潧㕿ⲝ姩㸸嵘疍瑎歜曢ᨛ皭㾆癗囿䒛䫥篶崼ㅓ楗嗸㬚⯇》塍浧㸌㶞ⴂ獧泲簋嵏ᗘ㌉ᯆ⿄㭅篋瞭㪑㈜䷹擦癍岎䍝⌀⯷嘨㦾䙧歯厘ό̲徼㎻偎秚ጜ櫱湠㪁犷瀾憝㸐稗ⴁ圭旎杹✄ᮧۣ㯲㳧⠎烱ⷤ篆強ㅃ硏㗎眑㸃䜛㪹悗峿唰宓区淳㗍尦惺椀ఊ⺝㽍旋畾ಕ緼篺弐稻䎎ᕌ䜆想俬夝甓໿⺐㸍杝忼皛浛ᦻ⾊䏩笙⧝秷䪿澘懪柕ᴯ㬛尺⃙猊宨䋕㯿⤻竾䮑␚眡睽嚓樚悙沓家例㸵氛兾夘势歗ྴ篧煏ן㬔χ濨等懇氿綒ᕱ䝢峃嶝岿ྪȒ區櫗㥕林ᑿ禓ựྦྷ峤᫱沯ᗸ朜篌渻䥓㣇ㅯࣛ⇼栔‑絳熎庾ਚ㯜ύ㧓满⻿Ηⷹ཮㼰⓻杏ᙛਖ䟜睭᫙挓൝䚜搉矄࿈㵓欮䏜Ą㰏仧㭓楷ⓞ焜،矀岊礧掯៿墖䨟滒俵犯䯇⎙䜐殾㶺籓便ǘ疙䯙㛳㥁硏㙝Ⓙ炷䜥ፓ则䤪洎纓亦䢲㸇⡦Ⴜ㩧↘䚩ṗ᳢尙甬ದᎱ䤂㢹ᠫ䘵㨿ᤪ⟢ᒉೠ㨶晒憋⺱䎐嶱⼥埬㜘Ⅻ᷻㶞㙢廾滂帟秃廪ഩ洏⟝ㅣ煄᱗㿐嬳圫匈┐扆Ѿ繢浇ുಁ䧷濙᰼䎳䲫㙑>掟娄攃瓇䥳人ጥ瀦䅦ஔ᝘㊊Ⴄ䉜慉⟮ᅖ䧲ଧ䰤䀠s䵠Eɠ䋠␦U倥ᇀථẀᠢ嶳๒⢉⟴Ś伀Ὠⰹ法䈭罜䢾懖ᘉḙ溂徤榗ᙾߚ巶㭃㲹㇛悛掘ഗ䘚Ừ笁榯ᡞ箛眜ཐ❑杯䮪␴㐙俅慹翏㶿刱㨖ᒏᾥ်ࡏ䣞挙Ẳ〉㾅硔ṿढᘙ䨪径凋熠۟哂氂栎ỿ㰕悯暽洙口俔◕绫旞ǈᘓ垾⾽巽篯笽น├漥Ⲿ瓗溾捗ᄄ Ĩᛁ吚⭏㺮⩣៿㊂⋦栈䐼綰䠤⢞؃琂ᾡ㺛紷籿夜猯ဂ㿩罋硦㪟ᨛ⒧῜ጽ汋瑧俾朓ᜓ㾨Ḟ篟卂桙㜑綸査㷑減➝֓㗻㿵㸉筷冐П捁保焝竌_櫅Д琅῭ܸ㾞㼓絭≏熯敏䖟⢈㦜ଚ洢Ⰿ爳㿑㸾䃓簚۷沂䃯ᖾൌ⺚㢕稌㇤徱疓㸱尴箃哽殏囃⓾灝檙ఐ嘂知䟋缮縷巉⠠Ђ弇ળ羬䶁繌糟䆯癁ి堠汌倢琚堬䀱៺l彸ĩ縀ՠѠᪿ圐ਡജ栤砐柩㐯㱎偙惌ⅢêǰዠԴ⟞ⴣ弛䀒㐂῿翛䩠Ƴ紲䎸ຟ䌠ነഀѐ簧毳癢F㿘㽡㺂σ硨ய浀⶟ȡᔝ䠦倬氁䁕场嵆㸡䂔؈ࡐᤋ徟㻞㓝溑ख焄㷹㯋ᝒ纠㳏祷焣捿廿㸞࡝೚拑ᰀ寤⮰⾖统ⷿ竼䌀὾䞠翞✢'䠔࠽さ恹䉹績Ϥݏ犰ᾚภ办缢ᰚ嘒⠽忻Ὰ䂰:͐ưҨፈὠ嘡ڑ甙ࠑ耆ざ健䄚䅠̺ن䆳➀㌈⎡喣两呂㐸‥偠彯ū組ۏ疰ὀ぀犡悢熡ة昮ࡌゎ䂩䇱̧㫤༅摷䉯ւ擽⠚羐ก㿦ゕ䞊Ṇ泈ހ炗枞够ᾖ楝㲺少樄恒݇㽶ǝ籜嬆㊎䥰㫉㕡䀜ଧ 堲࿷ゔ䆐䋺ܼฐ᪐⁀彡₣栥⸮䉎偆⑈愍ȗ͆Ռ噤ἅᔰ椞䄜䬥Ⱜ稣うᅚ悧Ǭ䏊䣘ะᜀⰠ幁⼣洤丮琷ၘ䡺㾞䅊̦Ѳ଱⮐⚰呡⦣㨚䔓䐰⿠ᮯ⼺溝㱷㣓㕀ហ⇻ᙡ⋝⪙䵔㰈䡙激⾐䩟⳹灁牤ᒀゟ⦈♢Ფ䡄戴၇侠僱İΥвഈፀⱰ姡ቢᜥ䤮氉⑓⁽惥∔䎍֟疸᪀㞠囡㪢ȧᘯ㈾䑓䢝䃋傮䎑玂ॅༀ℀䟁⎢㸧㴫砾ᑗ傄僲⇊΅Ӽೞਸ∀勁㸜稛Ⱅ㰸㟥ᶰ㜿湹㷯礅琕⟈䀀嘊伭㠤䬐犂㑔ࡡᮐⅤᵁҴ຤᳇֠椚⤠ᰦⷠ㈼羡桲デ⇌䋑ࠒຈᖸ⩠㹁㳣ೀ累〄䁟桠悰䅣ɦֈठ๐⺰羞ࣣ尥昩䘷㑓䙓債䅗䌞→൬ი㵐䬁㶢殤㜩䀿䱈䡱ュŅ䊅աጨᅸⅰ喁箔䏨唨ᨸ㿿`焏溿ɻޜ஌ᦟ䡧Ɏ䨣ᠹ瀗䜀翴桳罪幏緳ᦔ㛔᧠⌐啡⯢㔦挬ⰿ్䢗ὀూ̥篎ഔ᧘⯀企Ԣ尛┨ḻᑈ碅ビ愯䖇Ӥ➼ᙤ⌰匁怣籧ጨ氳摝政ჷ⇋䋠ױ෬ᘘ⮐䆁㽣䖤̭ᘸɎ⢐ࢳ懔䌾܆痌ጐ⨨稖䙝皙瓕᠂⁜徹Æ稴δ禃㛀ᛇ䆯ᴡ桝暧⧰勁᱉氿ਫ਼综⊨䓂ूᚨ㡨持੃䮦⒯㸽ቇᡴ¦ᇻ䊚܎ੲῘ㲰檱โ⁥㢬ᠴ䉄悏网ᄢ⌜䔩࢜Ḫਐ曡ೃ搦ᰫ㸳䑍㢐⤏ƒ⌸䞥ຂᕈ㌀傁㕂ᄦ㒮嘻ͯ⿄ओ乧籕թ狴恝坷ᩡ懜晥䟖ᬄ䗧ၦࣜ䄫尪ұ焚汰⋰橆ྜ皐碩簅牅ᑬ≛憩䐒䚆ਪᨘ⏀粱ῢᅥ缮⤰ɒᓐㄊ℺⋣޾౪ᔸ㥈媁⑐୥暩ၥ䩒璋炠儥≶䟱ॊᘴバ曱ᙃᕦ䈮唹手⒎從㒻ᷤ硖஡擸⸨呎泝ᵦᮐᬅ෺羦ݺ曕糜硆珙⑔⺏Ⅱ᜝廹Å愳љ撚漶ഏ䷺ਘ灈Ⱉ䦢の墜➚ἔ咯ጹ䊯㽶ભӴ⇽睧漳帿╨䪃䥚爐ᣯ䟴⊰愭㫃ג㬝癇栲὇㻚坡唘ᄮ儆琺㑲⤙䅞⍤恽຿敄⺟ᒞ奂武䪩㴾⩟硻ࢳᅊ岇㩕ಂ怬➇ヱ⇣⒚嬫̿Ꮳ塪࣫ᄳ㷰䗷瞦Ὼ坸燞ᇂƘ䜯ഷ㓼偰呑ㅇ≅䔅঴ൌ⍐绡禂ⅥẨ⤱ᑋ㑴⣬ƀ⋡⨝࿌᷷彀剑㮃଺刯⬵橄汴᢭䚚䎁䕭珽捗䗈偑撃⧙䚬㤰糴៖ᙪㆎ∲䜜ഃߤ⏸埑◃笤᠔㴸噙璂䣀燌⏂䔊ோ洐㟈坾䉜づ廖朵硑枱备ḹύ祉燃柄⣰楾ၣ᧦涯欺ᩛ⟈焔ㅶ䍆䜧▖ᾈ㚈姱勱ᗥ溮ⴷῦ屢壱Ⅼ⏮ܧਘḤ⇈績㧽ᇦᆪ㠃湞ѿ㤘爀手簕㈾ᆓ匧㞁梂㈹笨伵๒籬㢴ㄵ洽䓙ぎᏻᶠ熑⧂Ṧ᤭⼲籜璀䣦䅵拓ؼఖ᝼⁘瀁㟃Ƥ㺭䔰㩔ѱ棲熟ᇫ䙦ཾᔢㅐ擑⑑坥垨ඍ癖ʊ棝熅∯䕗૊Ṹ⛈懱⣜⦘瀐ᰎ㹑徿捬幀挭䛿๖ᡜㅯ⊖淼ᛥ憬愵湉႟佂䇓挟䕋あፘ㐤崁瀳х火┽œ㲎Ⴊত䎝ا๡ዄ㞈烡⩣䞦伮紸≘瑪礈懄≋䠀䧚ᑢ═癱尳⑄恬ਸ਼兛硦䓄व≰❼౔ໄ⃤嵱ޔ㩦侨眸⿠䂁䣋盦≻䟄๢ᒼ㷯ά⁣㤦栬ҹ叹羺ᣫ⅗㦼䙺Τᵘ␄㌑㌃片䱪⢸婅⊌ӂ兂䏴⠏௼።㔤庩⿂匦㉮悽䥖承摏ㄪፘ挰䢡ᆚ䲤惁䊲座嚮㢺穕抖䓿剠␈⒀䲁ᇷ䭸旺㞣籩ⶐ炴⁐绍ଫ㻽⊑橂産濴㋸炩䨂⠙⾪樍䗮㱲ⓗ䔚㷆ܸ஖ᶘ⻄硈ฃ呥崨砱楔ᒂҾ䧊掻䠔䷱ሸ⹈憩ᤳ䙅㉭ᢽ片ቤ罌↭ጿݸ䳑᫲㻤篁䜲嵄䩬䔶⥝抜儔਑⊂ܘ仓曈㛯ᱩⵢ燦䉨✻慗ᒑ孎慶秂␭ඩᗼ⿯⠢ᨂ孆⑩⾀Ł⢴焀५掄✑෉ῠⰄ䯁㎳㋦梮ʴ噁屶䒽列ደ▘伬ᬒ⛄篩羳㞤ⱩႻ祔⑰哞঍ጇ磩ྡᥢ㥸甩矂჆㱭唺๘ớ睝ሃ፲爰੒ᱠ┴帑禳姪᙮搸ᅍᲝ㽤溌ፆ❖೹᜾墴篞ᆃ筄㶩悻╁偾⒦⦡≅❒俎ᧂ㟄等穤筧瑬⪹䅀物䓳免ሥ✄倅᱊㮰棉瑲㋤嵪㊻⹚⪋ᓯ⦊抔◰䳉ᓊ㟳㺞㐃ᷥ噫ȶ橇⯌侞燙㱁䕱猻暌⻿㙉ᖳͦ䵨箍Ṟ沊ᤍ䥮⍩❲喒᱌㊝㕩灱盄夭ڽ൞瑤哫䨞扖䓋໺ᒺ⎴䕩➲啅⥩䴷敒᪇壡⧡口❞ਙᙊ〴洱㻲ࡄݭ䪶煌塧䓡䧰劾ۢ亁ἰ㌁㥾䡽卆睔䎇ᥑᲆ№焦厸✢৒扂⳰䏑㴂╻⑨撱ᵜⱱ撧⤩䋈䝿懂၏墔ᯉ殳φྫྷḺᵊઓ擗楜叻⓲䴍ᝪ㼐燩瑱䵆ᝪ䚾ᕅ㪀ക槅ጅ▎䲥ᗪ㸇ࣩ㼳罦塬㘽ๆ媌㣓㻺劘➤䫝ᜪ⩄侁᰼ス炔⊿㉉窈⌦樌㶐⣞ヨ␯䜸尶㲂㾸ᩢ㌸㯴僔в㆐ⵔ㉳ກ⻠㩇⩞媂へἓসㄪ♲୾䉈⳹䗁ㄆᦥ垸楞嶕糥⨗䈺秲ឩ㢠榏ኣ❁䦽ᗺ㔬僞嗳燄㵭岲๏ٻ㣴弐史笾䪹᧊⚄矎千ំᾩ⪴橑疮ᓻᅸ␂━౩ᅔ⛴安瑰᷅挫䆴畗窙擋ᨈ㏚✡伥ၺ⛐䐱ɒᇥ㍬缳䵇䶬佰ㇼሧ䕱䨓ᆺ⦄禉ℳᗇ࣪缺⍇粂潰娙揸攖扎ዺ㚿㰉䎲晄ჯᦳେ窆慟楛担✴䫁ᦦ㎔䅹敢⟥ᳬ暰ु穰┞幗扈昵侥撼㽴懁斳斆煮暶㕘ౢ┚楮捿⒟疋ᠺ㷸䝹厲熆᥯8䭔ઃ㣌᥃㋲断䯃ᢚℽ㖎䗽忥倐℺䭊پ䣮戝ᴡױ䯝ᣦ⼴搉㫲囇岐㖰周ʓⴟ⦖劀来䲕᷶㓲 㠳䕥坪▱嵏劗咧䨛⎐柙ྛፈੌ礱⻓叅შ笱቙橯㓶䆑刦擪䨻᪮⺙é哲ງ睨䖉勧ⲃ泝㇙刭䛝仛ᶮⰳ⧑ሂ纇瘕綱㗪㚐Ⲧŵ㸇䔵暖ᩌ㾌䦹䏒忆⢮皵幌于碪㤩匌枴䲙Ḧ㲔癙岓⥧燫亹䩏犔甂㥇㊃␼ཛᡖⰴ嗹擳寅槮ಸ獎皓䲤䈟㏆枊ඹᯈⴴ禱㝝⡧㱶夼㑃籥碼奜ᴩ♺亝᙭䕄䠠㒲ᓆ哀䖳䝊๾Ჸ㨒玑ݹ乷ᮆ⢔巩㒓᳅絪掵䅚ٴ瓝㨈债⒛ేᇶ⣼佹磒䊥ᗪ㢱㭍䪐瓔㥉勧◆係橺㼽᫉㸄䣇䣭㮵獝湯⤑姅㎏ⓤ䰫ᑎ㺠䎱噒㮆ឪ䞵᝗䪉䳯䨑獌枷個᥾㳼旹懒㩄㏨ゴ㍒ຎ㳓ᤥ牚攷䦳≾⸼妙┒ఆ⧨宼彞牽㲭㤭珢孇आ楖㶌疉㚒⤧寬禶ु㚕ഛ㧔㍿䜖ཛྷ栎⫔焾櫒㧤⑩޲╄๳㔔䦛㋕曧䧷፞㦔耉㎒⠅៮厸偧橭崕礽㏕柭ලᚆ㞜盡૱ᚆ╬⎳㍅把崙⥛剀撋ઁᣮ⽰䮙ࡼ溇ɪ檱潕繹箁ໜ牴磍䩕ᖌ⮳ⰱ඲宅ǫ挆὆梄˭秳珟⑇䤜Ṯ㤜䫙唒啦埪ಶ䃒碐䋃奸ଫ搻䯯ሎ㘼牤㿲е੬䡲佄ږಥ⦋犁⟅䧃 㵰癹䇣ဆ丐甹杛ṧ沲槌ૌ䖵䤀嫒⋢䐙峒ႦǮv⇬ẓ㒣ᦾⷧ攨⪿ᓁ⋬氥Rሴ䅬⾽⽍ṭᴔ㧞劬ᙲ䨨华㘬䴙氫⨵䳯澹僞ᚘ⊪禱ਰᝤⷁᶎ㻜絙ጪ߄ᷪẸ翸忛䳓楳峽攵䰁ᰆⶢ應ᨢЇ濮眼筙揎㢱祏判ᔸ䯐匾ㅢ泙罂┄ᗯ纴㽏ᅴ䌝Ց⋠暃侰層も䩥優樴灍爳塌ᆘ抶⦚ੲ曉ࣟ᭑㣢淹〒ⱅ㋯箹ッ慾㔜妓㌫⟿ึ漞㄂䂩ΐ縇笫㑿䕓动峼ᅛጿ搛㋦᧗圸仾炜ś摢⦴♄♥ΩㆨǸ٩䤽ʯ䧁ⲹ唹犆㈔咦䥙䱪䳜㻫ǹ䟋哳ᙯ婥ູજѹ扢ି烑ࡿ⌃ᦳ玲ᝣ䩸嬡㟸愥攓䐷⑊ἶเ羿Ჺհ㴈ᓭ䤩ᣡ㔴絥⣳വ᱋瞰୉煻䌖䔠୚ᔠ⼈啂㟂䯩纪ᠶ粭殹Ⓝ㆛哺╳୎ᓽ业ቶガ燥䀒⼴ཷ暻ツ䥱⽯奕೰䑜〄尞㋌䂙撣㗆羮硼ݕ㟁㤝ᤱ㰢ᘨ⪴唡㌢桥粲急竮剻僑⦖挅☕⍵ᛊࢻẁ│眥ຫ埧奉㾹操纑Ⳡ旝狈ស䷡桎ⷂ梩ɳᚶ櫮涳棜ᙤ粼秡દ៲乗ᩮⴌ䑥䶪㺶ⷨ牶ⷿډ䌕▗猥ᖊⰫ⎁⿲罥溒ᅅ㷪愌㓂婺泺攠狍ᖪ⤠安〤砥ણ妶⋩㩳ᓆƛ勱Ȑ୆᜚⤽Ỏ⾂扥杪ଷ䥋䮼壝ᅱ᳕䔳䬵柯䢸嗑Ⳓ涙⊫᠄䩈ᱷ槰楴⮆㦲㵹於⾇᭖㳒改棪ശ᥊㑷擃妋⋡╉䭾ᜯ䥤橞⭒剥俳଴坍䁰䝇Ⅾ狲文珳擬⳯ᝑ㏨包㤒䬵剉શ僓ᆍ媘㥳䮗ᖡⶨ寑㈪绥ë㩥᥏Ṿ硉皐匐攬ୃᔊ伓ᄙ⻐椑ᾓ揧潮㱽泝᥿̑⺭卧桧伧ᖾ⽲䤅ᡋ倴⥌湽䱕ֈૄױ⡰᜴⾂凞㝒者澲⨴჈摱峄ㆂ㴞ᕗጉᚰⵠ嶥㈾ⲅ櫫䆵翯㹽哂熍猙姬ઙ搢੔弹㺬秎㑽䦷棊瑵糓ᦋ㔁攣௤坎⸸偹㒂崙⽪⁶ᓊ⩻᳃๶થ攼Ⰼ喲ⶢ務㸪䒉䑋㉷᳏䥼ⳁ⥧䪹昛䪐攙⻲ᩱ⼂祥ߒ឴䣪塶⍁奾䫋䗚卝敗乒厞㓪瓾ܜ暶乌޶䳊敺㌯䘌攎熜❅ᛥ⨪堩⹋⺶敍煽僓剩㌈喛䮂ᛨⷽᠱ㆒䎵䃋ቴ矫⹼⽌ᖉ㳳妍⫎⒁䵟ᡅ✺ⵙᅊӚ⭋ᑴು઀粳槵૎婕ポᗾↄ殅᠂➷㋗㼻⋍禅䫱◶⯥ᔞ《倵㮪䀵囊੷ዪ畼䃎ᅪ䫿ᖂ⯎坕⵨啅⑊䲵㰪愷滉⎵畃ա猙攩⮯ᙤ䭐嫕⺪珙摲奷嬩浱㉑憙外旋㍿ᒦ〟ẵ⛌䕵濌沇筋኿㓙⊻東ᘈ୧ᕫලố䀊啙䂊佴竏ၴ᳗禛Ⳝ昐㋶ҭ⯿ᙕℜ䓵祪䂄ǉ垴ێᕢ⋰㕘⯏⚅䧌嚭㭪綅ᵫඵ糎㙻㣀畬ᤖՍਥᚫⵚ呪㫲缥䯊繷╍፶瓎▁⢪㕓⫉唩⺚僕␤絕ྲℶ痮հ嵝㦏櫶喼毆噀⡖坕㐈燕㷳ॴ૏嶵惝൵狇禹⭨嗾⡒勹⽊矙未૶䵌̶䫛涙⫓喵⪑咓፻怯䮬癑ἽΆ姷挰椩॰䴞㫂㈱អ⣕ೢ䪐璹ᡪ⴩慉烋᝱!㬅ᥢᕴ旂⽳ᆩ⭇फ़Ẃ墵痳榸᳅汽䫭㖰Ꮥ垥⫬ᕩ㠪䝵ߋ桶橍㜰杖ⶕ̜ᔳ፣ᔱⴁᇮ㉺䟑榊ㆶ䙪⍲㋀⺙䪳嗸⋾ᗵ䧒勶㓺墉Ꮂ擶磍睾櫊ᕠ竹啘㶧嗛⼦凅㈺垅梋倇佫呿㳛䥺包奁檌䙋⳴峍㡜澅Ἣ䱵ᶢ㖸ⓝ⵻櫟斮Ⱃឭ⥗ᨉ⿚爕溊ㄵ߈側嫄敧嫱伋Ⰸᒙ俞姾⮲窥縲ẛᩋ㽶ໆ沚擐收叺ᣧ⼜宅➚甉插恖ୈ䃴㻋䶅᪾㗐᯶㩰⾖岵㏺嶅庍㩵総楷硁慱䬀痨橼ᑵ伮啶⌺急ᖋ忴测䝽䖬๠ے൷⮠㘭ⴡ廭⓼倵娻直ੋ⮽狟䵳劭㕄歛呻⬚喍㒊䷕ᶊๆ⋋僿囁䎁嫬ᗺ᮲篠派实㍪䥵䨋≖箨䙶䇉䅯ۥ妛⫑❞⥦弝㧦僅场壙㿏ᵿ淢⦄ങബ橄啈櫨媖㕦哵撓瑔悌᭳⛓⹴⛓㖬樨☸槑᫭ⓦ瞕㌻㤷篎䃸⣏䵼䋵ᖒ禐型੃᱃㳲墩綼屆柈疿Ể䕵⛾▧੷堎珒ᇢ㞢櫕♋‴壏捶㍮⎎䛆喃䪘嚸樥ẃ㵦抉ᒺ仵劎犱䧗㶞㴅ף⯄坻⯪ᯥ㗪搭଺໵Ⲋ㭳㇜压嬃敫㍵➯⽵ᮝ㟺䞭⣪Ǵ旍᳷杌㱱櫟夶⯷嚞⥁嗝∼煕ㆺ嫴嫌䳱㥏⵾曙䴯ㆤ嘾⩆僁₊䷵⇋䳷嚎᣹姏獿ଉ䵩ᭌ㔢梟ཕ㐶拵㮒䥴囉㦽槜檉瓭喠巖咀漏ሞ⹒䅵人᧤濎ஶ秛ඝ⳼㖀ୃ攈模崳␦犩硻፷筪⋸׆Ⅴૻ඲䭦㑢椚圥❆狭䰻破ƈ棼勅浠嫕ᖫ歭壴濡廢⼶䛵續柶㲈侂惏䍻㌅疯ଐ㓓䪾ᰳ⢦焆㡜ۈ◭媵秐⮘曻嘌婅㛬樅坙㹊卍୻潵ⶊ䋿⽥㆘䣖㖑ᩭ撒橧ᕾ⻶䟱䎻㵴纭䫱䭌獢圝ⵂᭃ咅⢶嬭⮼䇆䄋ࣵ䭨ࣺ໘畺ᬖൾ沛ᖤ樞偓◨僭樬惗晌嫳秜㦛ᛛ㕼孅㟑ฅ咓⿊䃍᝺◗֋⳽竃㍦䌄ᗹ௫㠚楀傁Ⲣ瞩搃˴篪彳䗈ᙻ㳋䶬᫨埣⧗搽㭶䎭䋋槧્哱孇䅨Ⲭ攷⩦㝒泩匳ⶶ䅭廳㛕㮎䱰痏䮄⛚洪ᭁ㟅ઍ咃⽆屍淺梆ᆌ直勛孫檹ⶵ᫣㘁⢭媵⩖奵᣻᱗⺏໼◙庯䚡ɉ宐㗆椞嬓▬皍䤺㕷揌熴杸ྶ潮ಟజ㡰僎尩⑦⧾⪥ف✯杵Ӎ䊱㬈ᙅ歩䞷⦽ί䔲歑ᬋԘ⑲猰滒䄮ዪ㼘䰓㓍㑍崥㣖纭勻埔ይ廵ࣀᮂࢿ঎氎㝴棴堳ⱺ䜭䚺燕ᭈ⛷㧀ކ⬽ⵆ䩠甩洞屣㚶䟭♛൴夌⢻秝䞁竤䶗孜喐活Ώ㒶愍䞒僵⩉⃳⣋㕣竻䴫橿㕞⤉寋⹮䌍眫ῖ㇎䝴叔ẏ竫℟樽ᔲ々廛㑶攭攻呔㮊燷巉厚㔕ᗢ檼㙙権崻⇆䴕ㅚ勴┎姰᷅絿䛡ල䪵喡欐元⵺嬍杺⟕֎嫾揆䎖亰帗宕ᑒⳂ嬛の瑽೻浦掋槷ۏ筢ᫍ⸛⪃㡲澽壋㓊䗅焳扔ℌ㴁珜ẋ㫩㨄᫴ᐥ漕塹ⅆ杍ᵚㅷ㫎囼ෘ䥿亪෋ᯁ㝖涥嫻ㄢਵ乛礷㤈㻽ᗄᮓ皴币媊疕榑嬷☌丅䛛燖བ磵ᷟ㖗㎛ᷯ᫷坲漣弓㖖眕▻䮕㯊僲狗㮙⺵稓㮉嗗ⴻ嗞▎篍ᚋ㠵⾉緺兛㞔狧嗶ᮡ噚毑妫▦癍捚哔䞈㗳緟海䚹㖷歲痹涳唗㵖䊽捺漚℉࿄瘵䖌䚯巧婹㙈櫽崯⃄忽嵚玔ྉ围痜஝㛶ᶭ孶瑾沧凗⿴㱙惚㮖䌏Ᾰ䟐筼ڴ㸜㫦➼涏Უⶲ䤵沛屔㖌᥹䕐ݬ亷攡ᯂ眩泭僥⿆簚㍻刄㯏⧶揉供Ⓐ㷓㯉嘣潩坯⎖歍治柖犈௶Ⴢ澌Ổᗇ歱㝛⽥关℞᭭圭䲶笐⯲睊瞘亻嶘竄矑ᖞ導⇮槽⾋井䒍Ӷ篏奴䚾沕⪉皜欇偷㗶汭㛺፶⸏䏿ᧆ澂曛㸞㫡睵ᄕ崟प曽沪ؖ߈⏶⧁㞛⾉㶱箥⤮歺嫩⑞狝泋摵Ὲ䗵⋇ͬ㼂㵺⭩畏ㅕ宷㚾勽㇛篴涏㯰ዑ涐ᛃ㕞签堅濇媛⦺硝᡻៖؈إ僎徇弑҈婡吽気厇㙾對Ɋ姦࢏拺嗝嶺睾綸ᯣ䐯樣呟⥒䙝晓妗笏瓿◒㡣ༀ癊㬄➜樇呷㳾伍㨛ᵷ氊៾柉影盉緀穌晻⺗嫑㽆栣᯺䕕₎⓺⧐慧ἄ㵃檅琧殷孡㥶妽ɺ櫔溍揼䯙㕹ᚧ嵤竿皅榛娟㥞痉㳚娕堌ᗴ狕ø挝紫竝瑌泯呻㮾槝庛ᰕ圎濺矌Ěǽ䶵媖ᑫ槠㳿⒚繝揚⋶䄍᧸埕͸皼㷊笳㛕渑塯⭾廍矺畖卍痴俍杪㻈ᴼ㍲㫡樃ᘳ侬䑞歰ヲ儊ƀ卒刿੐ᚏ焚刷⧆ᱽ㮥ℽ滈ḯ㖥棪⏅⺥ອ㨿⇸℘䌑İ秚屨缧憘৉渥揯㾲པ竻沫ᧁ朸䕶᛼ീᧈ൰䥦瀣␺䈴ゟŉ稌杘㞒䖚ὁ已⼱䝐擴呖䀾ᄠᆋ≬糎䁯⧈㭎ðࢀḁ䘭按⛩㺳j傉堸婲ട凓╵䴬ⱌ䲧缀爹㹧䢁儁∝㡅ࠚౖ丨䐘Ṥ߰အ㉂ấ⟶䡡ᶕ䈄痀絳堑䮕ܰ稿ス㑚縬Ȼƈ㐳愔ጏИ㮜೘ᡢ掐灁悪▕⢵嗴攎ࢇ扆倳ᠳǂ༉䶨㌐痰í牀᪣ብ⒭俱3硄惙Ųϧ⯸㸃䐿Ƚ゜䢖罖畢碉删ஂ㇀䩐癴䃤よ࿊㌪噀帮◳匿ӌ३ᇪ瘏ۨ痰ܩബͬ煀რۡㅉ䣨甩嶀ᇏ⃌₦⣀ڄ㉌゚ڕ䢈䁒ᬆ徠欦ô庱䍚೦ແ璎扸ᨠР⣠嫠ቄ俦䎮࣭ႂ䣙Ţㆂ䗫එ䁱澜慦妪䔾殮ᒉ䎝⼵ອ㴆ቲ޴㣈敨㋃囉⪮刧⩑3⣥串曀䚳⅄䊠ʲ௰༞㔰㥂ᄾ熰㢅ࣱ戛В჉൘ᮧ枨焠⬰ં哤◳␇ፔ嶜୎经ݾ筷⡇樐殄߰婚碵㴡♔᥽⑉➂Ҷ㶆㨡垹潚倄ٰḁ䖂䵒ぢ䬥䀺๣⃸ၓ磀ࠧ䙘ຶ代⺠Ậℹ穕Ҏ䁛⡔ⱆË≔Ἐ圧㠂橃㔊滀区打ߤচແ㩉䞸⠠ࠃ䙙˶ঃ憼畋䞱ᛚ҄㥹ɀᬨ椵箭栤Ҡಉᶒᆪ䠳䞮ེ䋼㱐㍠丠揝㢭ױ⹟从⌽懒⎩䜨痟Ń刨眐ᆠ㠠⟡ᅠ⩟䨷䰤䑮᧔䝢ǐ䓬ㅂ䐈Ѡἱ䶮灢〢㲆ݲመᴷ䟽ǘ䋌֘磀㚬஦伬犦ッ䏚䲛熢ᵯި璃䅩槸ð Fᠡº琄䲬ԟⅨᎿ㷀䱬֢㍃ḩ䈠䑇廃灴ٞ㲐扚৓ࢸ⠌ങ☁䴀杚底㺃牁␤ᔦ粁ᣩ়畒⟔㎞ᴠ̠۠㩰㣀ᡯ梽Ŕ㘷礟燘 ❏䎉᱈ࣤ摥㌳䙦ね悹悥抑䀲ো͈⟧ษᩔౄ恇ㅠ㠁㡮ᒿ慕ኖ⌴䳙ᐋ䙑禢⦰ӆ╩殨⸀အ䀡栮ĪE硴䂽愲β䃴࢟㝩唳絇ٯ¾☣劍矃Ⴌ䝘䱬ג㍃ዩ伳䂜枮傸ढ़៹攄燶ၡ⛤书ᨷ⍴禥ၳ彇㢗渿帄䲚僋Ā各✶⇉ᣲㅴ犨䌳僇慮⊿傣઎ᓢ⦬卆➲佱ᡒ㭤棩枰䳇⪇㊺䅑坯ᔂৢ厌✌休ᵊ㤄翉啳὆䪄㲼ՙ檑ྫྷ䘠㏇⮮漑硐ઊᣥ槴掫ᆈ乚̙τ渠㎃㥡䎠'⧾䈌ࣔ甲嵃ᅠಭ毎晙䤢წ䙏࠹ᇸ₪Іᮩ⃇⠠篆㮭អ怢㸭┙⑄厩ႛຽ˞δ糔㐠Ꮸᆚି㴏棹⏐൛⏯ऻຨ䂔ʠ　㜠㾠撥䘐䠃⚂‥榩^䄞ģ涽勜ࠦῠۑ⛁⫣単㐢⁚瀷ေ䇛§䈆㢝Ԡ憝泭ဉ䨩倪墀憻⦐▩亶Ὠ㹕ձ汌⛦哬␣簦暞䴀姆㍌曹䴲˾Д槴Ҹඦ‒ሣ䨧⠶၂桌Ǐ淙伓 レ桹痀ᆆ拯仠䭐㎪ⳬ姂₸⨵倈೔ڌ狐ד䏠㞈涻子皟㹈熻Ϟᵊ⃠ư͘ஈ⢃အ睬朿ᱞኌঝ樆ਠ秭⺹䦳㪞䱴ㆢ猯⛈䁠ښ㒴渉炠࿆〣㺻ݑ㘿ࡊ❺␔䙶俌ᥙਬ牁垓⢆ロ椊種⺑഑傄㏸ŏɭᬌㆬ毱摃Ⴃ傮ص捚ਧ嬡ᨅ㐐䕵佥燾晬眜Փ曧徢疽卐㚑䴄䀢珌柹乛῟洌筼ὓ͠ˬ␖ଢ଼ઋ洍ᐿ㐐ㄝ仫἗叀⡙盃䶦⯮弃⽓ᗯ䞦娛⍺杉䳖᷶㿌绨ᯓ⚇䟬䶹ݞ㚏ᙅ妻嬑ŲƸǰྌ稓㮬➇堐禼彚皐⳽秱㐜緝䵤↞〼焾䠓ᠶ䷮㭧䃒ᇱ̒״௛冿᯹ᰂ㙴煙犓㓀啯摧᝙事ᶃ燒瘅枸⩽ᵄ㽄掑亓ଇ紁⮺粮਴擺䳰䎸䩌〵᲎坂翙溃坡ᝮᦎ⏹ᒗ糢朸䑵䙬窺⎬䷸Ԕ0㝊ⳇ緢倠細絃ᑙǙد瓞痠㟧㗞幪Ꮫᇕᖎ̳㿟䎽绂⶯欿癞⾉卛⏎䧉祚妕㎊ず㗗㚉冾ợ帟侈墠൸槏ⱌ紶禢౸嘬㆞岉䘓ଦ㥌⿛ᮨ䤠没䖅ᒛਯ⬎⡘ৎ垙拱᷁笲瞧泀㖫Ⲷ筽䟚琬吺ྺ篌惮㚿絮愫䷈序凂流甆䜌㩍挖忠䦅ሸ㒛桛᭮ׄ媨䦲童伣亼癌予㣟孩持䇥混穵㟘妹㦇⊡歭↋倖㘏磰を罡圓嵂䬚璤墿儆⯅溦㽌ٱ穻䓘䶰㋲▱䮊ᮝެ壑゠⪅续岷堦喓῰₂罤笘絝㮚࿘棰㋏➷ǅ栃㨯䦋哚廄佰☝㵙㯟皖Მܼ桑䘃┆⧯塿❖㢛䌜燒疷⠓䴷ᯣ围炮憓淦ⓣ䑺┩㘵峨↮獹Ḅ⳱毹஄晁埀唷畴戨峝ᒋ⋩Ȼ䰒嵖௼帹㊲慨䯫ಶ潎昹壞෼絼旛嵓ා埰᳧帛␵依৻䏤琸毷熚૷✁洿箢⽔崩ㄳ≱皊咧ᝏ䘽瓓গ⌒⊞⭦ᝦ⽜巗ڂ抅棋沷拌ėӐ傞㋳⇖ഺ剨໿潹㺣⯥䥍檶㟅琻泛࿙挗⼚䶩笴癬烇唙勰㭫㙶伤㥺⒅斔☯ᘙ劚ᛈ怸堵㶊煿ニ硑ፍ䕾䳛㆞ℝ䘉⭿攞ⱼ浰㗿ㅵ卽㽷㭶䭾䧾喖䃬ᖱ綐囑啦孙㮎ㅕ䨾擶䢂卸ᛎ䶆癆㗋⭯ᚓ⻺彩㞺懵爼Ჶṏ୻Ͷ疏䆡䣪歐毪ⷯ⩫嗒櫒䅝⡶䷎㕺㮰悇⬛㗤⬶ڙ⃂怂㋢挵嘃ื壌Ἵ拟˰峸஋⃗ٺ伱ḱ㔸篊Ћ儶㒮䉥勐#【柤Ạ㿷䕮Ꮙ类捑ކᗗ殾ݓ坾尐㼚氫㜠䟶䑭ѽ嵔᝻啜ද毴圭䉒ḝ㕠హ粨V㢍㚹ᕒΖ惸ණ毾棰涐庣㔐甭元潆橭✧䀭య擩㦪⍱䠈湑彣㦂᫤ⶨᠡ癃ۡဤ焪硒㦨ࡒǰˠގܗ䊠߾䵠㙁嵦堫㰦T婄王慕ˣ䃒ㅐᨹ䲬ᥡ媌㓼ᇜΌ㤈්䢸埸湅᳃㎨朕暬ፗ沧㲿䧒䤺ⵁᗶ各䟺丸䗓㣆桔✻栠岡ⱡ墧ㄡ戠䷶ხᆤ潬䌳㑸੥咻㭀磀㼦稡䨮曰㒅ᰋ惴混⹨ˆ盄⚻礱媌攥槔Οㄉ痃ᮄ㝼濹孓㝘炮䅻睗䱋C紨ᆟ攉㧁㨵㛘佲ἔश湭䱻㝖皣拽⧔ऽᤍᖯ偌侘䋳㏆篤㙻݇ڌ䌸ɳ町扝ⶨ揹櫡ᗵ嵚㽂ຬڞ♖俍ჹ嗖⻑㛺灁⚄浥嵋㛶晠੻墑኏媧⧟殞∬呓寃ᆶ⁬؋ざ獍僻叧䒌Ꮌ幖亃㜛㢉孜᠀姝徻㬂፰Ҁ⹠ຏ὾⇞宏盠᷒⮭㞄潺䏻㽝č䉻仗罯㫹巓焣ᛲḁ孬៧ත壁∈ű塛寧ᠣ漿᧘⏛༟涿宛憩涣広ㄐ砽簶㊗ℏ價淜殁⛲䷸㬽㛢沽带㒮漍橛䟖ڌ䣹㷞ᮖ仮᷂‰ሑ洂屃塎撽猪瞰嚭匢嗒掙朅⒉㰁⠊澍媋㔮旍獛䏗䳌ۅ瀨偆⠱倲⡟䆾⊚ἔ㖬瑄㪨طಮ໼川䄣㐲确㰒ᄙМ䞡Ժᜍ粨嵡檢淸㯖⸫漅渏惎皞ช˘ᜎ欍嬫䯖泀⬦┹㮉ж砹⁽޽瀎䜗㼠ஈ࢛濖ྏႿ⏚ᮗ㟘淅㯒瞞汲G㱶樁溛С䱉䧺⊩宐༊淶᭢痫浍忇㛎緽䛛㣖ⴍ㔦毚ᬷ⼇㢝㮦瘲⎢Ế㯸皙烨䮖痵嚹ߑ㮄Ἑぐ篝㛱洍᫯䀑⊥ᶛ䬖䖍຺䙘徚朁摮篤Ǜ泐䎷㕮涍簶传笌෹濐殁会巆㭍盕溒᧷㤠௝爛⎗嶯篻ᯓӘ㼆✴㮷㘠ͪ戥䐪␦⠩䁚䂩˄ѨΌ杠ኛ欠䯠磿䐠咚䘠㶹筯㙳垇壁⢞漝供昗姭⌹ₕ從绯涬L䝉漲媘㞡紭撻ࣗᄌ᛼樫吣栰ᑢ箬䟅剾׉Ş慍旻⭗弍㞣䀦ㄲ䡅䀠筒ᦿ䃪Ơ箔ግ竀⩠㿣㷾䢧ȺШ㶾宝㙣汪֒ા榘̧⠠㊡弦篞爾⛧倾ࠒᇅ⃀ă㦖縝甛ẗ燮ၟ俛糸䈀慪ޥ癷洫噀糢䣰㦧Ȯ于ए墒撁圉Ψ㭱㟑浰㷴ĸᚣ嶕稯㑯㷺࠯吾⿗帋㭁矸Ẑ㼀璾曠̻卖∍硘࢔尥䈆偈ñ䁣淯ۧ㚱汣䶠ⲯ椼籡梗億Ἒ䏰ႂ༜≨㨑ు畴⤠䯗刿䆺⟘儖䔒䏵޷㙪Ὶڨ翁炍憧ഗ㐍秼換糥懠㧫ނ皾ฬ㺁₿䩔⎧࿦伬♙ႝ⻌䈇䏪ܺ粈ṅ峩怱熣侨炮㹁牛⢑尴刅渁f䆍ʍ峄˨摝粻ૢⰾ扚ᒓ焲ᇱ偎ݺༀ␐㪯㈾籣羨ᄗ寡㖤州劝ᑗ嶣ޚ㚒潐怇ㅢ嚃䖧̖⌼珍䲜慩ਥᱽ箤ຓ哢㫻㷴棘㔀㐡ṡ⁦ҙ䀫牘愍怵ཐ斎චͰภ、ᢾ䉝ㄨ 䡞ᐌ悤便²㱭٩笳搠Ⱑᘢ㜢劑ఠ䨋ࠪ悔佟䶿徱๸م劓Η慮䬥碚攪売㧩㺦䇂᳊՛ㅠ࿍糇⺗⮣懽㌱࠻䰶灭孿ᅰġẨ爨欈⬰痡涣֢丬常䡆7ࢀkưƠ͎敽䓰ㄵ亡嬥稦‣ᾲ࠹hᇖ䆏ρ⬉渠ಠ⸁徣箢嬡0根}₶à䈬ᖨ綉癃墇࣯戢梺丨㰪ё䲟ࢻسᶰȔಹ獸ந渠ᨘඥㄭ怪т砮䞉倕⋑Ӭ瞹玍幘᧠๓䶦疤㔑Ⱥ塤⠎仧śЄ疖灳䲠⥮㉢௻秢ိ樦憺䌾倃 䓔Јན紀፠䆼䍜䚘䴒桎㐃ᡤ䇧Ṏ㳔ʮ数⨨ࠡ揭扦㚚儼V堦枂ᤆ伃委糎猭叀瘵玽㍙傧唎Щ䁊ୀȝṅ䖱Ԍ˓䪇ⴣ甲潘䦬紁䌖榤ާݑ⹂㻥㞨Ḡᔻѯ㢼绸䘬‰׼Ꮗݯ݀彡㢋㌜Ȩ㩇浮ℽᥟƛ⨣䧭Ꮞ❤係Ẳ㦞֩沠╇䱏Ჽ፡犟䌍ױఁ:䃹Ჱ㻢癥絴 目ʽ㞢ઑ䨬H叟ݿنɊ㽫㡖繳䫇ᇠ檽ౝ⋕憳ଜ஬᜴緸庑㦘৐ᐫ塅ॎᔃᡳ⥙戳燴ᝳิ䶢⥲秜᫰㬧畏ቿ㛾犙〮ᑜ‣⁭ǆފ㳞ঀ᥀ว爈澽〡⤭甩׺᏾〸丨徲㧤笩淰ᘷʰ乃ࠧ⪮ↇ塊zᏆ便ʰࣩ̇梫撷橮繼烜㇗䜯㰶X坁⼑␙㢪煥炫䕇㲆瑽拘㆟┕׶Ⱏ恌侈崙㵂緩熫䏈䜖ᶾ壙䠬ᔃ䗪揹✼眡䈑㿛ぅ橥炷Ắ羿̾᧗帷☞䮤᠕⺄弡㮠ཅ涭彷㕏⅙㤧〉引ⶺ箅毲䋭㼧㌅攫煀ཏ桿㳝䖛礽牑Ꮄ⡱⿒弫ۺ筩熫䍇෎呼䫟嗜㬇ؙொ堄ຊ巑㤴磵焽䭷啡籼憻㸉欑䌏␇孕໳䵍㵮㑕斃䣷㇎䌈Ǚ緝ᄴ嘰ᐭᝋ㠆屋屠भ硓䒀юⅮ四㦘⬓既ఋ坩倲怍㽚碕綳祷㠡摽仜冝䬒瘁ᰚ᜵⹩᷽㪫㋥爋䍷ㅮ䵿㣝㶞羝嗦จ⏁d弅尚繖焻瑗䥎䃽䕙Θ➉焟ᰄ㠀⾴嶠۱̭焭屗⊗勽Ⴁ⎜䔖牊Ꮥ圧⻜市㸒珕眫䅷痎擽⒤厗䬚䷾ᮣ㟬予嵽㻶犕暻䋧㝱瓽櫞䦜笅䓸↾៨矾帩㨢׭毋潛忏䚎ᗝ䵝猈ⷴ㒐僀濶瀛㪺縄爠न䦯ヿ旼ᇵ༖Zු㞰ၑ庍㫶瑭眻晷䲎㥽䫚厜✔瘊㮫圶溭崋㷚箍竴㷗ℏ⬽㌽㮔唝万每㟿⿚屾Ḇ煢䅛幘⬎⋽௸⊜഑ḓԨგ瀃࿫㪘そ烫䫗ⅰ櫿凟殔⬋෵尘垛⻓嵒㧮維擻挗⌏Ⲿⷚ᎖⼃懽宩✮溾嵓㦚篥渋孷࿏⪅㻝纓眅ᶆᗱ矾⻜ἧ㮲積杚渗瘖㉐怠䘡ⰠḒ淙㞑溾࿟㴞糍桁櫗摎叼㗝侑企㸉᮹矫漇怅㵖紣抻湷匏ᕿ䯟犗弊帓ᮺ矌濽岕㲎禝磣耇㉗翽怢羔ᤜ৷㰋ࠋ㙟岰碮琂཰᥸ᡏ匼珏儙⮔缑䯳᠆⽌忍㻒箅柝綷泯๿㓥唩ἅḔ篬㝑⾀㾥㯧਼硋煀像楾⋣đሂϩ㏄埸⽲嶥㠪磃缻懗␿囿悞枘䈗ḑ尜睖溗屷㽡礍硻䏷睮穡㣚愜㼍䷹篜㺊伨ⅲດ穴ݳ屨䍮搢൞Ţ㔌䀩ါ❶佸䂾㯯㦜ᵨχ竗敃ㅙ窒洏ỦO❎俔√㠬絨᪓喈壯疏棾䚕ᰫᏱဥ枩丫ᵾ㦑೙棇曣ኾ՜❞ᔙⴄ娘珒朵ᾊ㽶㷔ܤ෸ᾯ孧⡜沜样ి㹗客ཝ⻨泐翋㧽摛吗な䍜绹丫怣؆䮷止瓆㸠箘㴶碻䦷ᠠ晼ⳛ吅㌃⡏߾ओ值嶋ڒ牃竐ኯ⷏ቜ˞䤛ƃ⏢䟨坚ῠ㸇㷦票㥋屨一楼˺椓㨌淬ߍ眥滤㵏㩑狝瓧潇櫏ᗽⲝ㞧弖䘤Оࡃ結㻑ỡ窝揻杗㜾憽㕞焗嬏⨑焖佴ᕭᴤ穄উ簑ᡯ㭯ᅜ猤㪝娣搅д俣伲㾚㥩耉碠₇䣁䆾㊜淗ഇᐈ➸柬怊渴穬点畓奯೯ᕟ杞唞ဨ娞做佢幋ἶ㺉筹淇洀恉畂繤ᚓ焋䠩⠚⠆Ự㺖㢥牪਷淰庾䷽⿜ᄖ亁㐀寰⿒⾜ʧ㾢撋楫瞳勡↎暞叙冦毲Ꮐ༳湠㺨祙纽缇搯䌎ӽ璙嶓稌Е஭睅瀔㵑㸥禃愛塏ൾᬙ㖙௔尦௫寘⿎渱㻘笀༃攷傠歏幟畟嚟爛ఙ叼⽁ὼ⋺㹌ྉ碷瑯㉾煞⦚┚戮ᐍ᠚〖䁣ốߩ筙睇玏磯஼檛㺔崝ᨙ㎡⽃倓Ἢ窉緻懇䓏兾勞媝礛ᘃ叺垻ྺ庅竦竌໙甘✇犱⥀㦚種尳秤㦷晊᥂㰠°氈眣ᑝၦ壖℧㶖秜眠༓䒓罦絞䓛㏉䖑毱ေ侯濛嶢⪝糢嵣味㧏㿼珊缟ℾ伛ߕ侼ὖ㻂秒瞅澇䂯ξ代Ꮮᴛ㨙␝௉࿆李㷨継眈ḇ嬗੮࢜䲘㴛光琙炙ྏṒ嵠绮璕瘧欗቞罟௝笗Ȕᰝ殰⼱忥ẖ㨔羃瘷掯᰾᳼厘檑爋㐎吚䐸廇㶂簩羻旈↏ɾ◝টẔ甖Ꮵ᠖掴ᇋ㾲箔睻絇䍏䛿庣垙㜖昏Ꮶ倖瀅Ἣᴒ絉珻燇垏䅾ൟ甜䬜Ḁ㰈矊杴ᑺ㷶㳥竌ഈ⛗碿☎㪟宒搞⸽瞾㠂⹗Ξ篑䊋抧䘧↕翞活凑ďఔ督澟㾉㼫睈筃硛欠⭜㢘洞紌߮柕䎴ሖ㵙㦣璓簄㯏惾䒜⺘僚䐓␑ဏ⾺漪紃㯺礓絧楿殿ᢞ璞ᤜ䈏ⷠ㠟倄㼡㷱篆縻熻撏嫏嶼敚ᾖ眞ఎ߄⾺俯Ƙ磽綻懯屐㳾䄁熞媜⸍摉㟉ῄ庄線㫍絫楯婯≠ෝᦟڝ䨊᧶俖潼彛㾆㼍燻磯秿卞ϟ䴛༙㐟䯰矆䢖㺅㱖㲓瀸ޓ殇㝞篼ܟ幒㶈਋㯿显䁩⁥硫畅熯恿㫆ℌ䈟䘚缞≓␣័伍䀏峱䂯熇䩮ⓞᒠ匚焑丛㏤࿌彰㺒缨綕眧泻瘿徰䢝˘ሖ䐜ᘖ䟒㿇Ṵ㹅㡯杷昇奿㪟偝䤞級氖琀㟲圠志彑㨋籕曧䉟噞ᬉ潢䒛⼕嗲㟱忉徱㱭糭畗息寿姟䊟望ਔ專氪澲⾴။㻩硩烇盗仿ಿ↼甝㌚焽䯡濊侷䀔粹筬禗瘓痿绿峜ⴛພᘄ⯭倇忲彇㳋羵翡竤ኇ╾⫞眧焥澓㡗恸ţ縝㪯祸᯳尠椞柞؜皚᠓柾堞位溏彠к瀷璇小⣦椞◞祑ᐢ⠭偛 弗汍㾢承泟殧咎禟峟向瘇߷埿佴⽙縇㥆煷系傏᩟⯾槝澙洃Ѝᗏऌ㹦纑篡瑦罷䃯㔆㘟峻ʑ椏 ࠊ翅绪湧㷤耒ภ༐䘾婽⌼⊙怛䀂஦翽翩縲㳮祧緟啿੟帞稜澙瀅Ϭ瞦῝㿋彿Ć版ᮻ䁟Nᰜ揾㼛倕簒翭ಝ缿羆ੀ伲ᠹၟᾄ㽊罭౰Í笰彄瞃罖罌ἦ㽯⽜ᜫ缿⾆弰澔Ă垊Ὤß⽓྄罺坮睎佛༷缤澃睱缿ࡧ⁉㾇㽷垚伶⎃睧 杷坊ࡹ偈梃瞆㾊࢞杷垖伹‾罺ឃ眿ཷ垝羆澃瞝缨\\傖¿࠸倿‹ⁱĉØy©Ë䆃眹¹›朩潷垗⁍傃瞎)ÉĐ㎝ºúጣęࢅóÆ⎘࡞¬ᝑ缹㽗网弾ὐὌ澅㽼潕㾀侜⽭㼨例❵彽㾕彿❭径侍彚⼵Ὕ彳㽋㽭Ἣ㾍ᾐ䃽ᾎ⽛㽞⽾漣Ὂ体Ἧ㽑⼱漴䄑澛ὡὖ材潮枎佟弯缬㭬⭸Đº⠠ᾟἨ㽅罀归疂䄘Ć઎-孄ဪ羘❐▚䂪筦䂵坤¢彞罽㜣ཅ眮缳ཎ罄¼þ罜úἡ缫ཁ缳⾘潮獚ºđί坆⡬ᎃ眪恐1ࡠ垃眶᜺­Ï䝡Ë偤澅❉஗罏Ὧ罒᭶䂿❿缪䄟罊䄘ᙓ䄍࠿宝羕䝆䃸ᝐᝄ怼㥀栦ܤ²㾜徘ἴ¶罔»羞䂶彾䄕睞㼮弡㼼䃂É䃺⭇༤⽃䄔羛潜実圭罧䄒䄇罨㼹孝羄℗䃠䝯澚ࢊࡇ䃆༥᝜₵㮑瞅佌㾀ὴ弥㽜㽞ཨό偡ལ住䃦缹睳罂径ἲ彶㾋伶案=t䝽❮ંࠪ慦彛佟䃆㾜ὲ偢ᾔᾒ彁䄂᝱䄋羉⃻罋置徑䄕⽨₨㼻༯ᾉ䃱䁞:þ⎟်Ė⌮ºú㽷圯❽Þ౷坎⽚Ĕ朶ç㠺ü東杻£䄛Øへႇ伡Ҟ枋⠼⁂⁽⃷ޖ⍋⁊❍ྗ弢佞ఢ炈塑䁔疘䁞⌢枓₱፷撁䆘X傀悝ᮑ捥ၸ䠹㭙㾑彯ཥ㾔⼿㽷öြ⽱Ἧó枅彩Ἵ㼸你䄟ÙὊ⽪惴侀䃽彦⽐䂶⽃彨䂳彃ύ㽇㾘䃋彴枛⃻徔䂧弤䃷㽘〷彜愁ぽ杯彔悌䄚Ὕ眭₶䈵潞Ἴ潗〰桁㮍傝㼠恢䠶捖怺⼽彴堢䃱宑គ₫䃔⃪䃈㾘ᙚࡈ℆੓梋桨弢⃽罁㪋惸㽯䃷᝗⼿䄆缽㞓缠⃥⃡䃖彼Ğ㼧罢¦㞁㾛㝿归¹䄃眣Ἣ£㮐ࠣ౷坃₋㮃睢䝳ᮃ睻恅䂿࡝¨缽℃潘ø✨჻₾ĘႁëR桂ბË❘Ⴅ彷圠伾á὘ႧἨႦᄔᄆă睰䂫ℋ₪®ᄁ彛×帱䢎ᾔ潩彼患❚ჵ㼢悱ᾐ-㼲惍㽒愒潟·ὖ恣㾍愚悳㽆潓㼶愚᭖悻㽞潎惧㼾惁⽛彯㽲杋ᾞ惏㼩澁Ⴕ㽨ᄞ⽀罫჉愎彮杰ჽ⾜༤⃠㼦䡧惋⍐㼷潓⽑佈捗჻愒嬪⁡睕挸彈捋梔㽥䡬㽵侕似㼽✬归和彁བྷ⁮䃗惊彪㼧朴Ἦ⃂ᾖ㾑ཿ䂯悺彜ἶ㼩⃺㼯伮㾏感⼾㾖彎㽀⾉惩䃕℗ᾍࡑ㾐Ⴅ✿䎖挨ᄇ✶Ä伶Ø缺Êჽ䄈ၡÒႿ࠺ჽÎᄐ㌱儕䌶შ䌩傹౨⠺Ç༹ಃ℃瞊ࡈ9恁ే⃾Ⴇ¡Ⴜ愞ά惁ὑᄕ㾂愐侍㽹ჺ悠䂺潅ᄚ潦惵ᄈ䄓㼭Ⴝέ従潮惃ώႼ枝ႳჃყ彁愍䃷往ᒑ惼➙჻ს罺圭℟形䃒᭰儃⽫䃏ᄜ罺嬠僂羍䞉ࡄ恪‽:ၭ恷၈Ę㜸$ナ₄オ⁴ㄇ愕㞄儎䃯愙⃠⃌»缪儛缢¨⃀Ⴧ㝙❆僾ݥ၍䃥ƅἺã➃漽¿࡮䍰ჷ坤䠹ₘLH箒ᄔ侞傯偾儝℆筃ᠱ纁É㹫r⁼❝澋‶䞁債杮ႵㄆႧ⃩傭モ千Ú½ョℚ睵ᥘ⃇ᄏὂཌツゴハ䞐㾃惋䃳惫᭓ゼキ睰弿࠲罠儋卪羘㜷パ瞇⽤僦₳缼僓罶缠潲ㄜĀℒ㝟惐₠ᄊㄝ瞇罭⃱ㄚㄙ࢝罅箅ベ杵ゴ焎ჺხဨ⡗原ࡽ䃬焒⡉ø⃝惞䝬⭯ホ瞁䞔⃯孭౲烘㽘ま[惙佒畉恚炮䃿ㄉ₶ℊ徟䂲ヲ儎㽯伪ァ䃨焊僵₸烺⮊÷坌株ᄃ眶ヷ坻㭉烤Ⴈ࢓䃑烄怲怼㤬倥倻⃉枃睏儎儈+þ⍋Ĉឃ睵⠲⡧‭怸⡍£⁔ᄙ僠悴ᄈ悃眻❝ᜤ笵¿ࡻ筹值㦈睻焇烻恷炳¯烚瞇ྲྀㅃド缬网ᝒᭆ烠㝟罈゠ãࡐࢿ宔ጮ恷㄂玗モᵘࢩ㞏រ罶烎䃹₾䃁⃏佪ヰ焁䃰⃪僎彠ズャ瞇㝦傹ుÛ烨k䝶ღ愖ვヱ僕モ焃䃰ピ猴ࢼ罨グតჁ㨮ࣘス౳悚ࡳ恚栤ࣂ⮇䃐╡ࣈࣈᝏヅ佸ᾏ䃆罥ℂダ焎焜ञÛ羞烊メ烲ࢦ傷偾傼䑼炴L烎Ù䃫:䝚ऋ࠹枊ࣀጺÖჶჽℍ羛࣊ट炱恠झᮀࢧ潒᭩उ࣮ऋヨऋ䂸È匿ञࢤ炭美O࢔ㄘ睐䢺䎔ࢷ惲㾆℟ㄙ睮炵ऎ䂿愒儐烂अ₻ཱྀ羒ऑjÖ⌶儇炩炿ࠪ惺პ僡傭炿ࡏĖ儓औ炣ボ㹗࣠❖ऑ宝羐䣃愁圳悬⃐㞈䤛䂭缭枑玚焛⽣࢝羞䣔㌶烘䢥ࢤ䤗悠焄䢾㾀烺ᾌĕࣵंࢩ䃁焀Ⴟ律₉❽ࣘ焚䜳⃢䣢卉僯ࡣ䣪ࠢႨო₅⡚࣋ऍ䝈朦ࣔ烆ࣛ䣓«烃⃩Ìᄝ炻ï烄ာW焑ᮍ烯䢨⢖䝃℅坽Ãₐ厞ގp⡚°⣐P⢨⤝シࣄ^ე潊₥悿ྒྷᄜ惓➝僥彉჏ð伿ª惓傭徊惥Ⴠ䂫僕ὖ漻僫㽘枛傮惾⽇僞潾悷㾛彗㽔䃇征意㽔⣑惆束僄ࠠヵ䣩❭䢾杸㡞杈孡杦杜符⤆⣷ܹ傳㼶潡⼵枛㽙朳睸㡱䢥悩悯徝杌偣朵惂潳札ၕ㩧❝⢧儋术杋澛杧枏抇村杪佫澋澒朧㍂烿㝒ᬱ䤅漡䣴₮䢻ノ䣥坞䢷⣔㎈➏⢬፡䢴㾁䤟⣁᎜ヰརヌअࣙ䤅䣥䢥⃴䢡烛ვ䣺ㄆ圪½⃝瀺¤ლ䣭ウĆღࣃ䣜棵Ὣ烓ā塛₩ÿ烓·䢫⃅⼾უェ⤋睇⢰棪南⤀㝮䣪焀棷䃘ဠ椅᝴䜸眿睄ࣟ眾棐棷惥ࣂム焈椘梾炤༬䣜ࢵ䢵₽࣐ოࢿࡒ傒䣗瞒桎ᎅ䄇恔|䞃×末ò〣଺î䍝ᝣ椇उ僐獷坕Ċ်ë棽椋棥¹⁾z䢣䣍ッ䢷棙པ⣫ჷ圶᝞イ罪⠫ã❿棃₟棶ヹ恞メ棒䢨⢚儇䣇炡ऌჼᄒ棢棙䂻䤄為Þ⽢Ⴝ䤙栮僶儜䤕䍐G椙ࡈ偃ℋ焇焗䣟炶घ₳ヷ嬨ᣋㄗ⤟ࣻャࡌ䜺㝊䣔倹佸瞞棟潶ᣔࣲℙࣆℌ儉䣄䣩棲Ἰ椒ㄉ棭࣊僤椙棭₴₭䄆ރ睈⢊ࠣ‹⁮ጫ·炵椙ࡎ䌠᣹恇ႏ⍷垛烸笥ᤓ棑㄁Ă䢹త㾕ê䢣䢢椔ᣛ焋䜯眯梮䜴ტ佖ã棇ၭぷၤჅ僺ጮㄇ梼棱僗梸⃣䃚梣⾑宕恿ࣚᤎईヒ畐墰䢮灴ツ䝅ᣱࣧ᭢⃈掉➆⡿縤ᣁ椘䤞ᣅ࣑棯侙䣙⃿悱䄟惍ࣩᤈ点᝸炼㤸ܣࢿ䍵炼Ⴌ潈碅䄌i㸴䢕棅椔棝䣹㬨Ⴄ罎傳⃚够䤋徃瞔\\倢ᢸ䃋ℋᤃ䣲䤃ᣁホℜᤃ¤缫ᤙ壃ₕÖ僽Ċ梫⃒梸᢫à壗羀墹羑孔壵烒ぬ墥缧瞚ᣯ⤘ᙣ墤壬夆ੴ゠偄㾖ᤆ䃈捛壐傴✬ࢨ梠⽈検墱ᤙ⃞烀⃹椌䣈⃼䣗䞕ᣱ䡙ᣣ䢚䆍烔䝔X箌=箅䂻kᤗ㬷႙瑙䃖壋ᢦ᭔ᢤ末Ûࢶᣏ䣛夃Ï❙ô㣰ᣏ䣵傼᣿棂㣍笪㤜㣘㢠ᢡ傹ా僚㣬ム杪㣶㤁ㄍ䝻筞ㄚ⁖㢿ࠧ࠺ü䞚夊夅ݶĎÛ烓ㄌ㣗梣烺墫筛‧棹傮὾ო壬羜孴㢤ល睳⽨壈࣪䠷壸変㝎፨䣇䌣㣌壩䢼壱棹䤏墩棕ࣘ棌ऐℍऒ夀㜻༳㣸炽椌末²ါ¬偖⢍梾Ċ၎₟❺㢹ౣ⁭实ܱ猬㤞❪怼恵夞㢨磒㣍䂱悶ø碹౜㤒ᣣ䂭億⤇½僆䡙得Ì⣣傹ᄉἳ僂⣍彿❉烄ᣋ儆愒佻儈䄊⤍ლ⣤䂻彦⣣ᄚ¯僆⣖⣓ქ惖恻梺漾壮灄罈炷㢰ㄝ惇⣔➖䢶梯⣖棪䠳㤅ឋॾ椈弮ᤍយ磠ᾄ弪℈傾ྜ㼣ᾚ⃼得墱棱䃴傹ྊ㽖㾂儓㣨棜僕༴垚彬僳磞䂿壂壢ࢹ棌䣇缪壁彽䣡²ࠨ悄坙䃷䠠ႏ㤝㡞ႏ磝ᢨᤃ眫硛₟ိ‹坤礉佄怫¯খ塍²ᢡऄ㣵㽻䤌㢢棔礑僗棖礝䄚䢠ࢵ㢰ࣷ嬵礆椁㝶梫᭦ᢵ礈✡⢮䝃㢤➊Ӝ㡃᝕磈僰ὼ㾐Ἲ₢㽚℈ᾂ㼩䣞ᣔ眴儓伻㢢壮彸棟墰澇磁㽇㢰ᄚҥ棬ᣅ⣕儓瞕❄⤌惔⾍傮⣽催⤜磰佯Ã儂碢⣊患㽒磚惲⤝徊磶潛儖悦碧㾚⣷僶⣖磡悮磍烕Ӏ愄ĉ䠾⤏徛ᄉӅ潁M松䊎⣆札⣅惃朠玂潣⣒澁琢ӯट垉Ҳӓ复㢠䤁䤉ԆਯἽ缦焘ᚄ䓖ཆҰὔ彶Ӹ儞཮ӂ㼿ゾӟァᣩ⃁ᣛ礋㢼ࣱҰ炠㢷磩ҹ愈᣷㣼Ԙ⣤⽬惧öԌ磇ӱႭҢ漣僢⾏Ē惝㽢⢣Ӻ悪磰䃊磣强磪⣮⼫ӆ碥⣧彛㼦⢺佁惛Ӧ佯傱惮䓿僄悟儗Ӏウ䓙悿Ԕ⽭⣘぀䓵惁䔕惹怳筃㾚惽惶ࣱ磔玔䓯ი䒦ᣪ䠯ύ墾H彀僅礇夗䓵礒℆Ԍ䒸働礘傦⃂䓖烤䣲䓡ԛ礔䤂墨烲墲ࣧ㤋ྛ㞐罯⁦䓘⤄潥ԙ㾅Ҵ⤉弱Ⴀ佝僭ҽ⣢礞䔃僝ԙჯ❣ӱ䓫儕ᾋ儕჉䔋㽝ὫԒ侇僄䃞惻ԗ㽶⣧Ԏ礙枍潏獛⤍偾碮ԟᡧ罝瞄Ⓛ⤗₱⣅朾礗㣔羃コ䃔獱Ⓒ䓍㣱圾࣒畱ⓟ⣷䄟❮炃梴䓁䢹碭罭ⓓ档罦ӟ䓌䔄⣼䓺⃋恎Ӣ䒢ㄝ礌㝄ἼࣁӔ䣾烑᤟夑Һ儁烼䢩⣮თ椉⢴Ⴠ⣌梪᣹┆䣖瞝⓸ႍ⓺ᣩ礓変磤缣┃椆੡ћ䂽Ⓚ棪䡤攖䂬䒳⓪⃌┓ⓡⒽ礎һⓉ䤞Ӓ僋㣛㤂擉梸⓬䢽䔙棭࢚䓍ဥ棺䡭為î㢮ጺª怴ԁ㌫它眭Ů撠撬磶䓭債Ԛ朼磎䓢悩ჾ䒩ᾂ⓽ӥᾝԈ侂⤒礃㽪礊⓳ԃ従Ӎჹ䒽ᄋԄ䃖Ⓐ⣕䔖⣎┊ㆇὗԁ┆Ὕ䔈ᚙ愇Ã䔅悲㭳䒹攋✫䒸羓傾抑栨䓤ℑ孔攁伨ࣇ䒫壭ಗ撨㜥⓺ӹ嬥⒬擨僳┌擀ⓢ㼤僾ᤂ䓂擒䓫缪䒱ҷⓑӊ撤ⓞ彄獱⓭₥ⓛ焏恨礉撺Đ࡜ネäᤇ恰悍焂2ᒬᢤ磷坳恤偆䓸⃬磌⒮䔝擜┎䓂悢磞䓼⢡䓙ჳ儉擃Ұ䃊┒⣺Ⓢ䃊⢹䓘䃦碥䒻ԅ䔖⓽擎碹影Ⓔ潛㼼恘ႏÅᓾ⣙椗✿䒵₁⣙ᬿ䓕㩅ᓧჀइწ⭾㢽ᒨ擲Ӊ礒Ӫ䢃ᓬჄ䔞確䜠ᓈ捸缡磤彀ᾟ䓓┐ᔜ䓨ᓄ僻ⓓ佒攁ᤘᓱᢪ擇礄ᒼ䣚ㄗ碲䣻ᒽ₱ᾉ壡僄碼ᤊ㤎僳ᣧ䤛ܼᓘဴ䢑徊Ⴔ礘㼴Ӊ伨⢌ᢸ唎(⡬唁悢哳梤炲Ⴡ僊䣦㣒哲ჹӐ2Ⴚ悫⃰恼䝤ᢿ⁆哰孽¹⁣够┐㍮咯ၸ?ᣓÒᔝ℗䒹⁹炿䌱哲唏‱唊ᓤᣙ孞墻ँÒᤙ࠶䍰㣃烇₝₭ᾃ督⁝ݽÙ墳₮⾄ᡰ㣌侞݁唝咣强咭唓咹唔㤅墥栺梦䤚ᓮ案x䁿W⠺䍧ᓲmᓡჰh伯哎杉㹭孡ݾⒻ⢈羟咸磀㒯咷✨哛႕潞磰㓖漼⾜┝极撥彍Ӊᄜ⢾ᒾ⢱礂烒᭨㓥⒪炫ᓤh㓻墭ᾛᓁ㩖澃⒰ᓌ擾Ἴ攍磋Ⓢᓐ⒲䔛⓸棧⓿ᓊὠ唑ᢺ䒩Ӓࣦ⍬Ө䃛⃑僙䒶Ä擙炢ᓔⓞ攞჌磅㾁攆ᓱ擴㓢┖ᓈ佉擪潲碱䒥擑䓅撩䓓Ӛ碱ᓧ僋ӹ䓥䓡潩ᒽ撧ԕ䔎碿朣ᓊᤑ孖潧䔅Ⓢ夘᚜伤攐⢥磯䓇壾इ㓿䓊㒭礊⃽佼攚㓏ᓢ撺ᾆ㓏感ᓿ壤ᔊ䓗Ⓞ梾㓚略ᒼᒪ⁗㢷ᤝ唋擓䤖䃑É㹜ᓾ堯ᣅ梭悃Â咦咨ᄂ㣅⽍ᣰ㣠ᣂ瓆攂ᓲᔒᔙᣰ⢩ø⣾攇⃩㒦ᔉ㓮䓹㔑ᄙ㔙䄉ჩ擕弲礁䓲⓪ⓒ⣕ჩ䓁ᔉ䓕擱ᔝ㔑ᓍ攃㔃Ⴎⓓ㒹彸甅ᓋ垍恒甞┉⓵ᄟ宀缫㔗ࣣᓒ᭺璮睯擛㒽㣤}甛䃹怿⁃䝬ፒ㓥坳甓瓯㔌㼶Ӡ┖Ӛ㒢䒦㓬ࣛ⒡ҧⓈ┇⒮㓷─咠弻༠႗‹Ӕ᢬椈礔咴ᄘ礊ჸ唜㣼瓼ᣙӁ夓✳ 坸䁥ᤛ咠ࣧ哇Ć瓆ᓜ碾䓖ᒩ撮ᒲ⓬㓵㓞甕㔞ᓡ甍㔁ᓱ瓝㓆⓭擶Ⓣ甖磣ხ⓬⽵ᔟ甎➜䃻䒼㓈䔙㸻甜㓒Ԙ瞋生㹨睳璮⢔佫甘ᙩ㺙㺁೻甕礛瓭磧甀⓽磰⓷璿ᓸᒬ²墻㣊䓑䃿瓦ὴ┘烮碽䄈ഄ磸೻(枑㓽外೧⣮೟‪‵ύ㔓⽠Áഋಿ孨笯䓗プ㓒疇೉೷ᓐᓙನᒰ⒢擓磗瓖㓘ᓲ撵ಢࢭࢿ甃擈瓴ᒹ ഍䣌46咹恶❝₫₲⢛䜶咺⠡哮੔哂哠Ҽᓩ响烣ഘ哺ᒩ㓅Ӿὦᒹ彶瓬⣔㓂├അ㓕悥Ⴊ⒲ಡ璺Ⓛ瓭Ⴆ┕擑ᓇ㽣㒣ჴ䄉甉ᓬ䂦枆ഛ㝸䲹⓫㓙Ⓖ笱䱻ವ┘ᘯഅ᝟棍怷㓷഑ࣖᬥ䳡⤇ᓬ䔊㔔得ᓫ┇璠璠䴅೨⓰璧礐䳄ᓨ䴊攕⃳撫ᎀ猪»䴔Ⴝ䠪§䲣೘咺䣥㤑羕儞擉㓁჌೗¼಺䳥㓐䔎瓲┎ᓋ䔃ӆ惍㒵撽㓪೺⤑甎䲩ᒮ碵䔋ἲ杦ಱჭ䓷ӏ従䳂杚擏ԓ擅㽫撳䓢ೇἭ惫䓧攐䔓ച棷孕䲲枉䴛㓫ᭊⴆᤙ傦࡝ᝅ䳤ࣗഘᙓᢆ⳯೰ᒺ㒽䳜攋┐椏ᓲក瓎焃䴈ⓧ磮㓨璫䳚儌ⴎ孛䴐㍙ⴕ䍇䴐㍅ⴒ粓焄哰ᣅᓒ䢸ം䳳ಯ䳦甒䳬೪䴌೶ᔟ䳜೅㓀Ⳣ⳹擆䴅ქ撡ᓖ䳵撮䳑甊ಣ㔘⳶磉ᓳ㓝擹ᓎ⣍䓃擠჌Ⲿ依䓵潜Ⳡ䔍⢵㓂ⴛ操悲⣇擭瓆䣛䓗擆⳶ᜩ磓ᓈ擢㒮ⳤ洆ਲ缥烱ೊ炩‥焀ᓛ璠⓹೿㓇瓯ᓝ磠璣礗璶㓯甒攑Ⲩ䳟Ⲱ哚畸಴孹ә澍⾄䝑°恌㣷圩⁳ℚ甅㤒Ⲱ墪੬泄攜筥羓ᓢᶁ泦䃉㮖䜷ၬ䂛⁪完泣ࠬ倯⁹洙沲ℏエ傢泗ᒿಯᓟಡⴒ泠䳰䲹⃕೪䔐瓭೬Ⲧ泬丩侖ჳ灤䳄悅㹛⃔䳎ݔᣬ䳃₨್哞唑ಪ‼ᒽ夞泪ᢩ䲪અ泴ベ沦ཱིᓸ䒣甘䓥㬹泈0᳟偉㭄㣠椈Å沤Ჭ䳬攏㓖Ԃ洙ജ攝沣䳁⳪沰環䴕೓洞罍ಯ⓰唗㭀⢗恵彌ᓭⲢ瓱壩唞⢄პ泺梡洝壠Ჴ᳐᳅ⓛഄᲳ⁛ݔݥ泪䠼ݴ᳏㒹ಿ㓬弲泝洁梣泣䲯瓱ⳏ瓺泓䴚泀㣦⌣⁹ҰᡍⳂ䳷䳷圩塨⠫£₉❓s䤆䓦䢱嬮഑孁ᳮᲢ㔇ܾ箞瞋 倡᳤I低ⳍ䲼䓾ⴟ㓒泼᳤ᾜᲱⳢᳳ洏瓥᳈烫泍䡓㍀⢆攙桂哿沶ᴟ洀擿晇Ჾ഑沱睛Შᜬ繍倧᳏碯椇ᴔᳺ㓌ᴞⳉᳯ᳜垁Ⲵ䣿ᲤᔟᲨ瓲᳷磯⒵ⴑ+䣨䍊岿›峠攑䲸岦䢔崐࣎ࢨᴇ䓤v岨㜠儈䒧ᳰ儈䔜洉ೢ泑᳘僿ಥടೞӀ甏᳂岳沲岥᳒岫泟瓉Ӎ䣀೹䃮墼ᓉ墲䣜哆㣤品撲䲦瓒䲬ഏ䳃⳿䲳ⲥ㓓Ⳡ⳿¾瓋ⳕ㒻ⲭ㓛ⴒಱ瓧Ⳋങ䓘⳩璤ⴗⲦ೹瓴ⴏⴔ⳩愄ᒧᄌ㒫ೞ㝾峵崘岴波ᴡ峵崟ᄐ枈ᤄ擄ᳫᒪₔ䓪㓍洏೬ᴑ崌᳜峉岪泀䳵೸Ⓜᳲ崓泅ᳺ僺撠泯─ಭ崍ⳍᲹ墭᳽ⳣㄔഖ䓣⳼┃ⳑ擼ೲ惎甋崀Ⳃಾᔞ璳Ҩ⳶悧⳸䃷岤䂩瓺೯岳㔏峯⳿峇ὕ⣡碧㤀シ撷თ⡋栧䔝甎᳄㳘㳚攆ਡ㹤ᴘ㝽㴐㬸倣ᎏ᭳堳(ࡄ厃宖猪㳶ゖ笰}㲢捦傒㙐⌳㬪㼴簧㍶ᳵ㢱ጣ㳺ⳣࡽ㳉㭞笫瓧墵䳁㩉玁ጰ匨怴灩၃㳐3㳪⡓㲩猨偁㣤惉羑捰糼⾔捋㳼压ጩ䂓䡅㴝厔粹䳭ಔ紞瞎✪㭀粴夙佒純ᮄ粸D惸ᴴ愊糗ၨ紆倮㝐䠨䢜糌ፉ恆粿㳪䢎紂㜠㮑䜽ᒧ᳄ၬᄐ㬨紅瀨に㲮粯㳢ӷ፱紖灣璥粿孰$㴘㝵糗ݬ糠㎈⃡嬡悘މ缫捴杷ጭ糣瓰ઙࡕ糢ᴫ紀ᒤ偖⢜䡘倾₲⢃⁪⬶玃宔┶㝼᭙Ԉ㍻㳐捱♢㌠Ί⥀́̀唱ⵑ⊜屦墐ବ孏ī桋᭿䍘林ᵼ涀㳯暜➝压糣甙࢓粫粧Ჭ㪁᳻糀⢌'粨އ紆獱<㝹悊࢘䁔❚栫㴔掗糌཯紗箏紋筰-㨧㲶̡Ό統ᢆ䦘䮛␨˺怩H̑㸸̋䜺វᑸ畃歽䍹糴撮❴˔˨Ჩઆਠ2Ờ愽㊢渢析㸢伻␜緛⃳㯨㤢尠┢泰ကῳ㠳ⶕࠜ材䥨①ȃⷜ犢嬢冃෹᠐㧍ઋ⒀㴨຀☀妹㴁㸨ⱌ⊢廢ឡ㛓ࠫ⡉ᅣⰧ㢢敝ሢ桞ਢ嘳᪢澜戠㊢猪 ª䅳憢↚䅽繡ŬV䆑Ů䦾䅦%ŵƑ䅴槔繰᧙䆏υ䅱熲䖼ᦨ\"ⅾ厲ᖬ㚉亓涤Ⅸ䧒↔Ⅲ↑ᆩᆣ五㇚ශ沓砶䃄䗎⑸7ဴ珛৒檉↓⊛㺄羶窎ⶪ␬♵家ধⅱ㺁䐧↋ⅻⅥ㺝灹㫔ㆵᆨ⦷Ⅼᑀ槃ᇟↀ慥䅡瀠␢ី慫牴憑毌慼憔↚慯涺%涣亍憚සᇛ䠭⏄ᧇ纛䡞㳘だ⑜梙⑇壇憔綻ᷘ⑄⑒䗓е呈卓憟ᆶ所凐尡冯噘弱凇䉓倨〧ᦦ׆慛䉓憀᪟ἵ冩琣ⱋÜ䀩ּ⪤‼䆼␩紶倪⡆慞偔彑値䁇ত䁈㧒▴㧌‭ိֵ֪Ⱙ޼࠿毆ુᅩ准㘾净乇砹䳓砮纹%ᅭ悱偕ᆕ䧍ᅽ瑝ᆍ姃ᆓᆌ⁋ᅩ 䶨ᚮ䂷ᅧ牍ↆ㶿᷆淝ⷋ䦣憜憅␣憞㧓⦿㑻ᚆ䘾㦷⧗墔察值塰৏㐫䠭䇒‵Ꮯ⦹䀩桏ↈ㺓全灏Ↄᆰ瀴㐺ⶨࡅࡅ⁙Ⅰ壈9兴澭ⅸⅪᇅ冖共Ԩㅾ冂(ㅨ棅繳憳ი᷃ᇙᐥ悻ড燖嵇憞熳Ż㹠᧘憌㙿ᶪ!淉硞榪㆔Ⅳ僗䧛 䀣乭ㆃ慽㫚ㅦ彆㆑燖㆖偵䆗繫物ㆊў槝ㆌ㆝ㅨn∣了᰼揟槆䁛Ю⦨綮⯎㆖掫搤怱栻ㆋ䡌্幨煰攷巋翜$偀ۊ绝庣ể庿ẲǇ嚪ǉ剟䆎秆ᰠ彈彛〺⠤䁆煽䁍悶ౚ兯毇獆硙ㅼ埜䅨熟废停㩲ㅮ㪪恪柈煻㦤熍ᖷ偶䀠Ꮍↇ猴+䑋䦿熗熔Ⅼ७㡨⹤㎣亂চ癲柅幰঎⒘ᆅ⁗㧂熆槍幪ঈ㹘ᆏ畏ᅱ⨬ᆚ∼ᅫ琣ⱂᅹ瀹禦ࢰغᅾ〻ᐹᠤ䀶ᅳṎᆀ䱇ᅱᅷ倩ᅡ呕縨兲硘兦=䁄写砤䀣ᅳᅲ֫ᅲࡂ內ᆂỊ冏㛉匴ᅰ࠺䋀典兟ॵᅭᅽᆝ瑘䥼兢军ᆐ嶤૜䦌㦫牶破ॱԡঌㅡॲ䆌䦪憊⊆䙂䅷燉ၥ⮾ƞ␫纉Əࡿ瀠秋倣䥫杒秛Ɠເ䆳Ⓤ䊯ƓⰿƟ倠䆖䷔ź屌Ÿ䆉挣׋䦴ↁ穯䥯涼Ⅽ䦑冐㹹㫊⦒䦳䦞㮫䥵硏Ⅷ䦓ŨR⥽䆟Ơ⦇ŵ䒢ન⦞尸⦝瑀䅩瑐䅼⏋Ꮜ⦀卜⥱Գↁ究⥯涠!寊แ㯊ᯉㅁ❚埉㿉らㅏ堷䃩剝尖㐊⥾⤣䚸҉₉㛉尒ヤƉら㦥Ềೠೠǭ䶄ᡈ⡽Ή⮉⬤ݞㄠ᭴ಭ徉⬕噑ⴉ㶉㸱䯡䞉Ⰲ⾉㬉␠ཉ夠৸᲍丱崉㩁⸉⬉㥀ൌ㾨ਠǱ✉┤͉㸫ั尉⏨᠉䀉㈉⤉㠠؉⊥й⠉◨ȹ␍傺⸹ⰹℹ⠍䐹㮳䌠 ⼁圉⓱ヤ̹㢻䬹⢰ਉ㨹㔉㕀᥀ጹㄹ㬱䐉㲹㊹㴹㲹⚊ᬹ◉圹⠹㍦йㆹ㢹⨹☹㠓ᶹ☒હ㚑儚㞹⹂ǱⰉ㹏䘣䴹‹㞉Ⳛ嶹㷨㱹〉㎹⡩◰ᒹⵙ䙹㫱唸㾹⭙収㕹⤌ⴹ㶉㧱安〹㋞㩹㽹ㄉㅹ⤠ԉ╹⓹⨭䌉㽹㦥ٰᭀ᷐ᧄ̠Ѥ౤ቹ⼉Ⳛ廹ㇹ㡠׹ⅹ㜤ᨉⲭ叹㝼᯹㑤ḉㄚす⧹⟹⻹⣠ׄḓ૬ጘ߹ⷹ⼹㋄ٰᩙ㸠ᙙ⚤⸠ř㈹⳹㿹ⵙ䕙♙◽䍙⭙⤹ギ彙ⵙベ⠩剙㯩䳙㍙⑙ㅙ㖹ヤۙ⭙Ⓓ㮹⇄৙⻙㫹㩁㷙ⱤᦥƱ⃹⩹㸫࿙㓹⿹❩岍䢙㏙ㄚ⿙㟙㿙㷹゙㟹◰ᒙ⊥ᅀᑙ㹡㦙㦥๱⚙⥙ㄠΙ㢙◰េ㲍䞙⊙㹡⎙㶙㎙⇙㋄Ṁẙⷩ≈ę▙㏎㌙㦥ň༁㦹ヹ㖁㸫ਙ⬙㤉➨ಭ䐙㴣収␙㇉堙✹㘙⻩ヤ٠᠙㭙⿹⋹㲍尥㎨༙㦉㋄ᘥ♴ᨳ䴠ങ⣹ⱦ㔥㞙⤠Ź䊠ᔄીʑ⺠ධીѰᶤᆠᶤȸׄ㌥⤙㏎㩻䠍乀У噀๰ణ廙㴥㍦ấㅀᆥ㦥㈥⇄ȉ⣠ࢰীࢰ Ѩ䠾泲栲糒栻ဨ䠯㯨䠳ဨ䠠*⑨Ȟ摨删ѨரѨʀѨ੨ѨࡈѨÈঈע峜妈ݰѨ ۄ␩窄␭䎂/䎂 %嘱䃁➁ⴁ⾡⺬䦑⪁ⷠ烖瑮熁⮞⳱䓚爑⼁⮕ć⑵୾ഹɄߋホデ懍ٜɄ݂䤠ק㆑֐瘲㍜ƊɄ˼⽂.㑡ط㙆ⵖぉ璴䳔ۀஉÁ ⻌盆ⱞ䵉⢦烼ӄࠀ犼μ瘡⠾⳱䚱Ʋǉ⹓ѵચ⾱αⷜɄިΠѵ࿑ضըތ⵱⢭ޱ⤋ठαⳜɄըă䧰R㓱⫦䗨۔֖⤠бⲬʑ⸜暉⫄׉Ⱶॎ⬶盉⧹⫉⦉ⲞୡⰑⱑ˹⧉⦬उ⢹ⷜڸ⇈㘉⼏䯙⩄9⣂ठȹ⥅Ƒߑǈ㒹⽬䲹⴨瓔ƹ⪩ԫㄠι⯊俼ޓࡹ⧅¥Ⳕɹ⻁ĪȱⲬܥ⡙猦࡙⦬௹⧮僙⥙ⷛ਺⬤劕獢⻎嚳㛊皧㞋㎏㆚皨㖺ⵐ炉ޛ㝉⾰⧎੝໿焿䬈〢⬝ㆽ猯ӳ঩伃㍻䪳ㆦ㏏䠄甼燔⌒⯶ʅⶔݴޔ߁˞˔Ȃ̰⦚ⵥ࣑ن獲㆛ҵ⫝̸ڵ⦥⮴Őˑ⤵⾵⼵⸙Դ⬢ʖרƈ˺⳵⬵Ⱶⷵⵏ㜬⦎玺⢉߅⮑ⱆ䧕⼸爰ि䨰೿䤘㖅⭭䩮㟮ଅ⪅㏞䐅⪵௴䐵⫔ص⮵⥕⢵⻵ŵ⫔ֵ⨕ĭ⸙̭Ⱈ㟵⭵⣵⸭⡵⢵⭕⭝灕⽐̔Ե⹭⧵⩦㝕⣅⭤㛕⺕⽥⬤兺佦⡭⧥⪬㗨ݍ⼧㞐瞌玅⺅䤅ⶳ㕤伕⣝䘕ⷼס䀭⧕⹕⻭⭧ʵ⮭⯉ҭ⫭⻵⸍⹵」⤠ˍ⽵Ⳮ⫵ⵕⷭ⭭ⱕ⪽⺭⼐ྯಜ⺎珐㖚⻍⻁⡡Ⱡ½⫑⽺⾽⨜⬤坭⥱⤪㗍⻊矍ⷊ甕⺍
... [46071 more characters cut, run the example to see the whole response]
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
{"type":"response-file-analysis","format":"json","id":"1","results":{"parse":{"files":[{"parsed":"[1,1,1,6,7,0,\"expr\",false,\"x <- 1\"],[1,1,1,1,1,3,\"SYMBOL\",true,\"x\"],[1,1,1,1,3,7,\"expr\",false,\"x\"],[1,3,1,4,2,7,\"LEFT_ASSIGN\",true,\"<-\"],[1,6,1,6,4,5,\"NUM_CONST\",true,\"1\"],[1,6,1,6,5,7,\"expr\",false,\"1\"],[2,1,2,5,16,0,\"expr\",false,\"x + 1\"],[2,1,2,1,10,12,\"SYMBOL\",true,\"x\"],[2,1,2,1,12,16,\"expr\",false,\"x\"],[2,3,2,3,11,16,\"'+'\",true,\"+\"],[2,5,2,5,13,14,\"NUM_CONST\",true,\"1\"],[2,5,2,5,14,16,\"expr\",false,\"1\"]","filePath":"/tmp/tmp-5326-x5yTFxYzKZe7-.R"}],".meta":{}},"normalize":{"ast":{"type":"RProject","files":[{"root":{"type":"RExpressionList","children":[{"type":"RBinaryOp","location":[1,3,1,4],"lhs":{"type":"RSymbol","location":[1,1,1,1],"content":"x","lexeme":"x","info":{"fullRange":[1,1,1,1],"adToks":[],"id":0,"parent":2,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-5326-x5yTFxYzKZe7-.R"}},"rhs":{"location":[1,6,1,6],"lexeme":"1","info":{"fullRange":[1,6,1,6],"adToks":[],"id":1,"parent":2,"role":"bin-r","index":1,"nest":0,"file":"/tmp/tmp-5326-x5yTFxYzKZe7-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,1,1,6],"adToks":[],"id":2,"parent":6,"nest":0,"file":"/tmp/tmp-5326-x5yTFxYzKZe7-.R","index":0,"role":"el-c"}},{"type":"RBinaryOp","location":[2,3,2,3],"lhs":{"type":"RSymbol","location":[2,1,2,1],"content":"x","lexeme":"x","info":{"fullRange":[2,1,2,1],"adToks":[],"id":3,"parent":5,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-5326-x5yTFxYzKZe7-.R"}},"rhs":{"location":[2,5,2,5],"lexeme":"1","info":{"fullRange":[2,5,2,5],"adToks":[],"id":4,"parent":5,"role":"bin-r","index":1,"nest":0,"file":"/tmp/tmp-5326-x5yTFxYzKZe7-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"operator":"+","lexeme":"+","info":{"fullRange":[2,1,2,5],"adToks":[],"id":5,"parent":6,"nest":0,"file":"/tmp/tmp-5326-x5yTFxYzKZe7-.R","index":1,"role":"el-c"}}],"info":{"adToks":[],"id":6,"nest":0,"file":"/tmp/tmp-5326-x5yTFxYzKZe7-.R","role":"root","index":0}},"filePath":"/tmp/tmp-5326-x5yTFxYzKZe7-.R"}],"info":{"id":7}},".meta":{}},"dataflow":{"unknownReferences":[],"in":[{"nodeId":2,"name":"<-","type":2},{"nodeId":5,"name":"+","type":2}],"out":[{"nodeId":0,"name":"x","type":4,"definedAt":2,"value":[1]}],"environment":{"level":0,"current":{"id":1575,"parent":"<BuiltInEnvironment>","memory":[["x",[{"nodeId":0,"name":"x","type":4,"definedAt":2,"value":[1]}]],["#sink:output",[{"nodeId":5,"name":"#sink:output","type":4,"definedAt":5,"cds":[]}]]],"globalEnv":true}},"graph":{"rootVertices":[1,0,2,3,4,5],"vertexInformation":[[1,{"tag":"value","id":1}],[0,{"tag":"vdef","id":0,"source":[1]}],[2,{"tag":"fcall","id":2,"name":"<-","onlyBuiltin":true,"args":[{"nodeId":0,"type":32},{"nodeId":1,"type":32}],"origin":["builtin:assign"]}],[3,{"tag":"use","id":3}],[4,{"tag":"value","id":4}],[5,{"tag":"fcall","id":5,"name":"+","onlyBuiltin":true,"args":[{"nodeId":3,"type":32},{"nodeId":4,"type":32}],"origin":["builtin:d"]}]],"edgeInformation":[[2,[[1,{"types":65}],[0,{"types":72}],["built-in:<-",{"types":5}],[3,{"types":4096}]]],[1,[[0,{"types":4096}]]],[0,[[2,{"types":4098}],[1,{"types":2}]]],[5,[[3,{"types":65}],[4,{"types":65}],["built-in:+",{"types":5}]]],[3,[[0,{"types":1}],[4,{"types":4096}]]],[4,[[5,{"types":4096}]]]],"_unknownSideEffects":[],"_ambientAccess":[[5,{"reads":["#options","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}]]},"entryPoint":2,"cfgEntry":1,"exitPoints":[{"type":0,"nodeId":5}],"hooks":[],".meta":{}}}}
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
{"type":"response-slice","id":"2","results":{"slice":{"timesHitThreshold":0,"result":[3,0,2,1],"slicedFor":[3,3],"freeNames":[],".meta":{}},"reconstruct":{"code":"x <- 1\nx","files":[{"path":"/tmp/tmp-5326-x5yTFxYzKZe7-.R","code":"x <- 1\nx"}],"linesWithAutoSelected":0,".meta":{}}}}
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
{"type":"response-file-analysis","format":"json","id":"1","results":{"parse":{"files":[{"parsed":"[1,1,1,15,10,0,\"expr\",false,\"library(ggplot)\"],[1,1,1,7,1,3,\"SYMBOL_FUNCTION_CALL\",true,\"library\"],[1,1,1,7,3,10,\"expr\",false,\"library\"],[1,8,1,8,2,10,\"'('\",true,\"(\"],[1,9,1,14,4,6,\"SYMBOL\",true,\"ggplot\"],[1,9,1,14,6,10,\"expr\",false,\"ggplot\"],[1,15,1,15,5,10,\"')'\",true,\")\"],[2,1,2,14,23,0,\"expr\",false,\"library(dplyr)\"],[2,1,2,7,14,16,\"SYMBOL_FUNCTION_CALL\",true,\"library\"],[2,1,2,7,16,23,\"expr\",false,\"library\"],[2,8,2,8,15,23,\"'('\",true,\"(\"],[2,9,2,13,17,19,\"SYMBOL\",true,\"dplyr\"],[2,9,2,13,19,23,\"expr\",false,\"dplyr\"],[2,14,2,14,18,23,\"')'\",true,\")\"],[3,1,3,14,36,0,\"expr\",false,\"library(readr)\"],[3,1,3,7,27,29,\"SYMBOL_FUNCTION_CALL\",true,\"library\"],[3,1,3,7,29,36,\"expr\",false,\"library\"],[3,8,3,8,28,36,\"'('\",true,\"(\"],[3,9,3,13,30,32,\"SYMBOL\",true,\"readr\"],[3,9,3,13,32,36,\"expr\",false,\"readr\"],[3,14,3,14,31,36,\"')'\",true,\")\"],[5,1,5,25,42,-59,\"COMMENT\",true,\"# read data with read_csv\"],[6,1,6,28,59,0,\"expr\",false,\"data <- read_csv('data.csv')\"],[6,1,6,4,45,47,\"SYMBOL\",true,\"data\"],[6,1,6,4,47,59,\"expr\",false,\"data\"],[6,6,6,7,46,59,\"LEFT_ASSIGN\",true,\"<-\"],[6,9,6,28,57,59,\"expr\",false,\"read_csv('data.csv')\"],[6,9,6,16,48,50,\"SYMBOL_FUNCTION_CALL\",true,\"read_csv\"],[6,9,6,16,50,57,\"expr\",false,\"read_csv\"],[6,17,6,17,49,57,\"'('\",true,\"(\"],[6,18,6,27,51,53,\"STR_CONST\",true,\"'data.csv'\"],[6,18,6,27,53,57,\"expr\",false,\"'data.csv'\"],[6,28,6,28,52,57,\"')'\",true,\")\"],[7,1,7,30,76,0,\"expr\",false,\"data2 <- read_csv('data2.csv')\"],[7,1,7,5,62,64,\"SYMBOL\",true,\"data2\"],[7,1,7,5,64,76,\"expr\",false,\"data2\"],[7,7,7,8,63,76,\"LEFT_ASSIGN\",true,\"<-\"],[7,10,7,30,74,76,\"expr\",false,\"read_csv('data2.csv')\"],[7,10,7,17,65,67,\"SYMBOL_FUNCTION_CALL\",true,\"read_csv\"],[7,10,7,17,67,74,\"expr\",false,\"read_csv\"],[7,18,7,18,66,74,\"'('\",true,\"(\"],[7,19,7,29,68,70,\"STR_CONST\",true,\"'data2.csv'\"],[7,19,7,29,70,74,\"expr\",false,\"'data2.csv'\"],[7,30,7,30,69,74,\"')'\",true,\")\"],[9,1,9,17,98,0,\"expr\",false,\"m <- mean(data$x)\"],[9,1,9,1,81,83,\"SYMBOL\",true,\"m\"],[9,1,9,1,83,98,\"expr\",false,\"m\"],[9,3,9,4,82,98,\"LEFT_ASSIGN\",true,\"<-\"],[9,6,9,17,96,98,\"expr\",false,\"mean(data$x)\"],[9,6,9,9,84,86,\"SYMBOL_FUNCTION_CALL\",true,\"mean\"],[9,6,9,9,86,96,\"expr\",false,\"mean\"],[9,10,9,10,85,96,\"'('\",true,\"(\"],[9,11,9,16,91,96,\"expr\",false,\"data$x\"],[9,11,9,14,87,89,\"SYMBOL\",true,\"data\"],[9,11,9,14,89,91,\"expr\",false,\"data\"],[9,15,9,15,88,91,\"'$'\",true,\"$\"],[9,16,9,16,90,91,\"SYMBOL\",true,\"x\"],[9,17,9,17,92,96,\"')'\",true,\")\"],[10,1,10,8,110,0,\"expr\",false,\"print(m)\"],[10,1,10,5,101,103,\"SYMBOL_FUNCTION_CALL\",true,\"print\"],[10,1,10,5,103,110,\"expr\",false,\"print\"],[10,6,10,6,102,110,\"'('\",true,\"(\"],[10,7,10,7,104,106,\"SYMBOL\",true,\"m\"],[10,7,10,7,106,110,\"expr\",false,\"m\"],[10,8,10,8,105,110,\"')'\",true,\")\"],[12,1,14,20,158,0,\"expr\",false,\"data %>%\\n\\tggplot(aes(x = x, y = y)) +\\n\\tgeom_point()\"],[12,1,13,33,149,158,\"expr\",false,\"data %>%\\n\\tggplot(aes(x = x, y = y))\"],[12,1,12,4,116,118,\"SYMBOL\",true,\"data\"],[12,1,12,4,118,149,\"expr\",false,\"data\"],[12,6,12,8,117,149,\"SPECIAL\",true,\"%>%\"],[13,9,13,33,147,149,\"expr\",false,\"ggplot(aes(x = x, y = y))\"],[13,9,13,14,120,122,\"SYMBOL_FUNCTION_CALL\",true,\"ggplot\"],[13,9,13,14,122,147,\"expr\",false,\"ggplot\"],[13,15,13,15,121,147,\"'('\",true,\"(\"],[13,16,13,32,142,147,\"expr\",false,\"aes(x = x, y = y)\"],[13,16,13,18,123,125,\"SYMBOL_FUNCTION_CALL\",true,\"aes\"],[13,16,13,18,125,142,\"expr\",false,\"aes\"],[13,19,13,19,124,142,\"'('\",true,\"(\"],[13,20,13,20,126,142,\"SYMBOL_SUB\",true,\"x\"],[13,22,13,22,127,142,\"EQ_SUB\",true,\"=\"],[13,24,13,24,128,130,\"SYMBOL\",true,\"x\"],[13,24,13,24,130,142,\"expr\",false,\"x\"],[13,25,13,25,129,142,\"','\",true,\",\"],[13,27,13,27,134,142,\"SYMBOL_SUB\",true,\"y\"],[13,29,13,29,135,142,\"EQ_SUB\",true,\"=\"],[13,31,13,31,136,138,\"SYMBOL\",true,\"y\"],[13,31,13,31,138,142,\"expr\",false,\"y\"],[13,32,13,32,137,142,\"')'\",true,\")\"],[13,33,13,33,143,147,\"')'\",true,\")\"],[13,35,13,35,148,158,\"'+'\",true,\"+\"],[14,9,14,20,156,158,\"expr\",false,\"geom_point()\"],[14,9,14,18,151,153,\"SYMBOL_FUNCTION_CALL\",true,\"geom_point\"],[14,9,14,18,153,156,\"expr\",false,\"geom_point\"],[14,19,14,19,152,156,\"'('\",true,\"(\"],[14,20,14,20,154,156,\"')'\",true,\")\"],[16,1,16,22,184,0,\"expr\",false,\"plot(data2$x, data2$y)\"],[16,1,16,4,163,165,\"SYMBOL_FUNCTION_CALL\",true,\"plot\"],[16,1,16,4,165,184,\"expr\",false,\"plot\"],[16,5,16,5,164,184,\"'('\",true,\"(\"],[16,6,16,12,170,184,\"expr\",false,\"data2$x\"],[16,6,16,10,166,168,\"SYMBOL\",true,\"data2\"],[16,6,16,10,168,170,\"expr\",false,\"data2\"],[16,11,16,11,167,170,\"'$'\",true,\"$\"],[16,12,16,12,169,170,\"SYMBOL\",true,\"x\"],[16,13,16,13,171,184,\"','\",true,\",\"],[16,15,16,21,179,184,\"expr\",false,\"data2$y\"],[16,15,16,19,175,177,\"SYMBOL\",true,\"data2\"],[16,15,16,19,177,179,\"expr\",false,\"data2\"],[16,20,16,20,176,179,\"'$'\",true,\"$\"],[16,21,16,21,178,179,\"SYMBOL\",true,\"y\"],[16,22,16,22,180,184,\"')'\",true,\")\"],[17,1,17,24,209,0,\"expr\",false,\"points(data2$x, data2$y)\"],[17,1,17,6,188,190,\"SYMBOL_FUNCTION_CALL\",true,\"points\"],[17,1,17,6,190,209,\"expr\",false,\"points\"],[17,7,17,7,189,209,\"'('\",true,\"(\"],[17,8,17,14,195,209,\"expr\",false,\"data2$x\"],[17,8,17,12,191,193,\"SYMBOL\",true,\"data2\"],[17,8,17,12,193,195,\"expr\",false,\"data2\"],[17,13,17,13,192,195,\"'$'\",true,\"$\"],[17,14,17,14,194,195,\"SYMBOL\",true,\"x\"],[17,15,17,15,196,209,\"','\",true,\",\"],[17,17,17,23,204,209,\"expr\",false,\"data2$y\"],[17,17,17,21,200,202,\"SYMBOL\",true,\"data2\"],[17,17,17,21,202,204,\"expr\",false,\"data2\"],[17,22,17,22,201,204,\"'$'\",true,\"$\"],[17,23,17,23,203,204,\"SYMBOL\",true,\"y\"],[17,24,17,24,205,209,\"')'\",true,\")\"],[19,1,19,20,235,0,\"expr\",false,\"print(mean(data2$k))\"],[19,1,19,5,215,217,\"SYMBOL_FUNCTION_CALL\",true,\"print\"],[19,1,19,5,217,235,\"expr\",false,\"print\"],[19,6,19,6,216,235,\"'('\",true,\"(\"],[19,7,19,19,230,235,\"expr\",false,\"mean(data2$k)\"],[19,7,19,10,218,220,\"SYMBOL_FUNCTION_CALL\",true,\"mean\"],[19,7,19,10,220,230,\"expr\",false,\"mean\"],[19,11,19,11,219,230,\"'('\",true,\"(\"],[19,12,19,18,225,230,\"expr\",false,\"data2$k\"],[19,12,19,16,221,223,\"SYMBOL\",true,\"data2\"],[19,12,19,16,223,225,\"expr\",false,\"data2\"],[19,17,19,17,222,225,\"'$'\",true,\"$\"],[19,18,19,18,224,225,\"SYMBOL\",true,\"k\"],[19,19,19,19,226,230,\"')'\",true,\")\"],[19,20,19,20,231,235,\"')'\",true,\")\"]","filePath":"/tmp/tmp-5326-MglHaE7mF2XT-.R"}],".meta":{}},"normalize":{"ast":{"type":"RProject","files":[{"root":{"type":"RExpressionList","children":[{"type":"RFunctionCall","named":true,"location":[1,1,1,7],"lexeme":"library","functionName":{"type":"RSymbol","location":[1,1,1,7],"content":"library","lexeme":"library","info":{"fullRange":[1,1,1,15],"adToks":[],"id":0,"parent":3,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-5326-MglHaE7mF2XT-.R"}},"arguments":[{"type":"RArgument","location":[1,9,1,14],"lexeme":"ggplot","value":{"type":"RSymbol","location":[1,9,1,14],"content":"ggplot","lexeme":"ggplot","info":{"fullRange":[1,9,1,14],"adToks":[],"id":1,"parent":2,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-5326-MglHaE7mF2XT-.R"}},"info":{"fullRange":[1,9,1,14],"adToks":[],"id":2,"parent":3,"nest":0,"file":"/tmp/tmp-5326-MglHaE7mF2XT-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[1,1,1,15],"adToks":[],"id":3,"parent":90,"nest":0,"file":"/tmp/tmp-5326-MglHaE7mF2XT-.R","index":0,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[2,1,2,7],"lexeme":"library","functionName":{"type":"RSymbol","location":[2,1,2,7],"content":"library","lexeme":"library","info":{"fullRange":[2,1,2,14],"adToks":[],"id":4,"parent":7,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-5326-MglHaE7mF2XT-.R"}},"arguments":[{"type":"RArgument","location":[2,9,2,13],"lexeme":"dplyr","value":{"type":"RSymbol","location":[2,9,2,13],"content":"dplyr","lexeme":"dplyr","info":{"fullRange":[2,9,2,13],"adToks":[],"id":5,"parent":6,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-5326-MglHaE7mF2XT-.R"}},"info":{"fullRange":[2,9,2,13],"adToks":[],"id":6,"parent":7,"nest":0,"file":"/tmp/tmp-5326-MglHaE7mF2XT-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[2,1,2,14],"adToks":[],"id":7,"parent":90,"nest":0,"file":"/tmp/tmp-5326-MglHaE7mF2XT-.R","index":1,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[3,1,3,7],"lexeme":"library","functionName":{"type":"RSymbol","location":[3,1,3,7],"content":"library","lexeme":"library","info":{"fullRange":[3,1,3,14],"adToks":[],"id":8,"parent":11,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-5326-MglHaE7mF2XT-.R"}},"arguments":[{"type":"RArgument","location":[3,9,3,13],"lexeme":"readr","value":{"type":"RSymbol","location":[3,9,3,13],"content":"readr","lexeme":"readr","info":{"fullRange":[3,9,3,13],"adToks":[],"id":9,"parent":10,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-5326-MglHaE7mF2XT-.R"}},"info":{"fullRange":[3,9,3,13],"adToks":[],"id":10,"parent":11,"nest":0,"file":"/tmp/tmp-5326-MglHaE7mF2XT-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[3,1,3,14],"adToks":[],"id":11,"parent":90,"nest":0,"file":"/tmp/tmp-5326-MglHaE7mF2XT-.R","index":2,"role":"el-c"}},{"type":"RBinaryOp","location":[6,6,6,7],"lhs":{"type":"RSymbol","location":[6,1,6,4],"content":"data","lexeme":"data","info":{"fullRange":[6,1,6,4],"adToks":[],"id":12,"parent":17,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-5326-MglHaE7mF2XT-.R"}},"rhs":{"type":"RFunctionCall","named":true,"location":[6,9,6,16],"lexeme":"read_csv","functionName":{"type":"RSymbol","location":[6,9,6,16],"content":"read_csv","lexeme":"read_csv","info":{"fullRange":[6,9,6,28],"adToks":[],"id":13,"parent":16,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-5326-MglHaE7mF2XT-.R"}},"arguments":[{"type":"RArgument","location":[6,18,6,27],"lexeme":"'data.csv'","value":{"type":"RString","location":[6,18,6,27],"content":{"str":"data.csv","quotes":"'"},"lexeme":"'data.csv'","info":{"fullRange":[6,18,6,27],"adToks":[],"id":14,"parent":15,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-5326-MglHaE7mF2XT-.R"}},"info":{"fullRange":[6,18,6,27],"adToks":[],"id":15,"parent":16,"nest":0,"file":"/tmp/tmp-5326-MglHaE7mF2XT-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[6,9,6,28],"adToks":[],"id":16,"parent":17,"nest":0,"file":"/tmp/tmp-5326-MglHaE7mF2XT-.R","index":1,"role":"bin-r"}},"operator":"<-","lexeme":"<-","info":{"fullRange":[6,1,6,28],"adToks":[{"type":"RComment","location":[5,1,5,25],"lexeme":"# read data with read_csv","info":{"fullRange":[6,1,6,28],"adToks":[]}}],"id":17,"parent":90,"nest":0,"file":"/tmp/tmp-5326-MglHaE7mF2XT-.R","index":3,"role":"el-c"}},{"type":"RBinaryOp","location":[7,7,7,8],"lhs":{"type":"RSymbol","location":[7,1,7,5],"content":"data2","lexeme":"data2","info":{"fullRange":[7,1,7,5],"adToks":[],"id":18,"parent":23,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-5326-MglHaE7mF2XT-.R"}},"rhs":{"type":"RFunctionCall","named":true,"location":[7,10,7,17],"lexeme":"read_csv","functionName":{"type":"RSymbol","location":[7,10,7,17],"content":"read_csv","lexeme":"read_csv","info":{"fullRange":[7,10,7,30],"adToks":[],"id":19,"parent":22,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-5326-MglHaE7mF2XT-.R"}},"arguments":[{"type":"RArgument","location":[7,19,7,29],"lexeme":"'data2.csv'","value":{"type":"RString","location":[7,19,7,29],"content":{"str":"data2.csv","quotes":"'"},"lexeme":"'data2.csv'","info":{"fullRange":[7,19,7,29],"adToks":[],"id":20,"parent":21,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-5326-MglHaE7mF2XT-.R"}},"info":{"fullRange":[7,19,7,29],"adToks":[],"id":21,"parent":22,"nest":0,"file":"/tmp/tmp-5326-MglHaE7mF2XT-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[7,10,7,30],"adToks":[],"id":22,"parent":23,"nest":0,"file":"/tmp/tmp-5326-MglHaE7mF2XT-.R","index":1,"role":"bin-r"}},"operator":"<-","lexeme":"<-","info":{"fullRange":[7,1,7,30],"adToks":[],"id":23,"parent":90,"nest":0,"file":"/tmp/tmp-5326-MglHaE7mF2XT-.R","index":4,"role":"el-c"}},{"type":"RBinaryOp","location":[9,3,9,4],"lhs":{"type":"RSymbol","location":[9,1,9,1],"content":"m","lexeme":"m","info":{"fullRange":[9,1,9,1],"adToks":[],"id":24,"parent":32,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-5326-MglHaE7mF2XT-.R"}},"rhs":{"type":"RFunctionCall","named":true,"location":[9,6,9,9],"lexeme":"mean","functionName":{"type":"RSymbol","location":[9,6,9,9],"content":"mean","lexeme":"mean","info":{"fullRange":[9,6,9,17],"adToks":[],"id":25,"parent":31,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-5326-MglHaE7mF2XT-.R"}},"arguments":[{"type":"RArgument","location":[9,11,9,16],"lexeme":"data$x","value":{"type":"RAccess","location":[9,15,9,15],"lexeme":"$","accessed":{"type":"RSymbol","location":[9,11,9,14],"content":"data","lexeme":"data","info":{"fullRange":[9,11,9,14],"adToks":[],"id":26,"parent":29,"role":"acc","index":0,"nest":0,"file":"/tmp/tmp-5326-MglHaE7mF2XT-.R"}},"operator":"$","access":[{"type":"RArgument","location":[9,16,9,16],"lexeme":"x","value":{"type":"RSymbol","location":[9,16,9,16],"content":"x","lexeme":"x","info":{"fullRange":[9,16,9,16],"adToks":[],"id":27,"parent":28,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-5326-MglHaE7mF2XT-.R"}},"info":{"fullRange":[9,16,9,16],"adToks":[],"id":28,"parent":29,"nest":0,"file":"/tmp/tmp-5326-MglHaE7mF2XT-.R","index":1,"role":"idx-acc"}}],"info":{"fullRange":[9,11,9,16],"adToks":[],"id":29,"parent":30,"nest":0,"file":"/tmp/tmp-5326-MglHaE7mF2XT-.R","index":0,"role":"arg-v"}},"info":{"fullRange":[9,11,9,16],"adToks":[],"id":30,"parent":31,"nest":0,"file":"/tmp/tmp-5326-MglHaE7mF2XT-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[9,6,9,17],"adToks":[],"id":31,"parent":32,"nest":0,"file":"/tmp/tmp-5326-MglHaE7mF2XT-.R","index":1,"role":"bin-r"}},"operator":"<-","lexeme":"<-","info":{"fullRange":[9,1,9,17],"adToks":[],"id":32,"parent":90,"nest":0,"file":"/tmp/tmp-5326-MglHaE7mF2XT-.R","index":5,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[10,1,10,5],"lexeme":"print","functionName":{"type":"RSymbol","location":[10,1,10,5],"content":"print","lexeme":"print","info":{"fullRange":[10,1,10,8],"adToks":[],"id":33,"parent":36,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-5326-MglHaE7mF2XT-.R"}},"arguments":[{"type":"RArgument","location":[10,7,10,7],"lexeme":"m","value":{"type":"RSymbol","location":[10,7,10,7],"content":"m","lexeme":"m","info":{"fullRange":[10,7,10,7],"adToks":[],"id":34,"parent":35,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-5326-MglHaE7mF2XT-.R"}},"info":{"fullRange":[10,7,10,7],"adToks":[],"id":35,"parent":36,"nest":0,"file":"/tmp/tmp-5326-MglHaE7mF2XT-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[10,1,10,8],"adToks":[],"id":36,"parent":90,"nest":0,"file":"/tmp/tmp-5326-MglHaE7mF2XT-.R","index":6,"role":"el-c"}},{"type":"RBinaryOp","location":[13,35,13,35],"lhs":{"type":"RFunctionCall","named":true,"infixSpecial":true,"lexeme":"data %>%\n\tggplot(aes(x = x, y = y))","location":[12,6,12,8],"functionName":{"type":"RSymbol","location":[12,6,12,8],"lexeme":"%>%","content":"%>%","info":{"id":37,"parent":52,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-5326-MglHaE7mF2XT-.R"}},"arguments":[{"type":"RArgument","location":[12,1,12,4],"value":{"type":"RSymbol","location":[12,1,12,4],"content":"data","lexeme":"data","info":{"fullRange":[12,1,12,4],"adToks":[],"id":38,"parent":39,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-5326-MglHaE7mF2XT-.R"}},"lexeme":"data","info":{"id":39,"parent":52,"nest":0,"file":"/tmp/tmp-5326-MglHaE7mF2XT-.R","index":1,"role":"call-arg"}},{"type":"RArgument","location":[13,9,13,14],"value":{"type":"RFunctionCall","named":true,"location":[13,9,13,14],"lexeme":"ggplot","functionName":{"type":"RSymbol","location":[13,9,13,14],"content":"ggplot","lexeme":"ggplot","info":{"fullRange":[13,9,13,33],"adToks":[],"id":40,"parent":50,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-5326-MglHaE7mF2XT-.R"}},"arguments":[{"type":"RArgument","location":[13,16,13,32],"lexeme":"aes(x = x, y = y)","value":{"type":"RFunctionCall","named":true,"location":[13,16,13,18],"lexeme":"aes","functionName":{"type":"RSymbol","location":[13,16,13,18],"content":"aes","lexeme":"aes","info":{"fullRange":[13,16,13,32],"adToks":[],"id":41,"parent":48,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-5326-MglHaE7mF2XT-.R"}},"arguments":[{"type":"RArgument","location":[13,20,13,20],"lexeme":"x","name":{"type":"RSymbol","location":[13,20,13,20],"content":"x","lexeme":"x","info":{"fullRange":[13,20,13,20],"adToks":[],"id":42,"parent":44,"role":"arg-n","index":0,"nest":0,"file":"/tmp/tmp-5326-MglHaE7mF2XT-.R"}},"value":{"type":"RSymbol","location":[13,24,13,24],"content":"x","lexeme":"x","info":{"fullRange":[13,24,13,24],"adToks":[],"id":43,"parent":44,"role":"arg-v","index":1,"nest":0,"file":"/tmp/tmp-5326-MglHaE7mF2XT-.R"}},"info":{"fullRange":[13,20,13,20],"adToks":[],"id":44,"parent":48,"nest":0,"file":"/tmp/tmp-5326-MglHaE7mF2XT-.R","index":1,"role":"call-arg"}},{"type":"RArgument","location":[13,27,13,27],"lexeme":"y","name":{"type":"RSymbol","location":[13,27,13,27],"content":"y","lexeme":"y","info":{"fullRange":[13,27,13,27],"adToks":[],"id":45,"parent":47,"role":"arg-n","index":0,"nest":0,"file":"/tmp/tmp-5326-MglHaE7mF2XT-.R"}},"value":{"type":"RSymbol","location":[13,31,13,31],"content":"y","lexeme":"y","info":{"fullRange":[13,31,13,31],"adToks":[],"id":46,"parent":47,"role":"arg-v","index":1,"nest":0,"file":"/tmp/tmp-5326-MglHaE7mF2XT-.R"}},"info":{"fullRange":[13,27,13,27],"adToks":[],"id":47,"parent":48,"nest":0,"file":"/tmp/tmp-5326-MglHaE7mF2XT-.R","index":2,"role":"call-arg"}}],"info":{"fullRange":[13,16,13,32],"adToks":[],"id":48,"parent":49,"nest":0,"file":"/tmp/tmp-5326-MglHaE7mF2XT-.R","index":0,"role":"arg-v"}},"info":{"fullRange":[13,16,13,32],"adToks":[],"id":49,"parent":50,"nest":0,"file":"/tmp/tmp-5326-MglHaE7mF2XT-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[13,9,13,33],"adToks":[],"id":50,"parent":51,"nest":0,"file":"/tmp/tmp-5326-MglHaE7mF2XT-.R","index":0,"role":"arg-v"}},"lexeme":"ggplot","info":{"id":51,"parent":52,"nest":0,"file":"/tmp/tmp-5326-MglHaE7mF2XT-.R","index":2,"role":"call-arg"}}],"info":{"adToks":[],"id":52,"parent":55,"nest":0,"file":"/tmp/tmp-5326-MglHaE7mF2XT-.R","role":"bin-l"}},"rhs":{"type":"RFunctionCall","named":true,"location":[14,9,14,18],"lexeme":"geom_point","functionName":{"type":"RSymbol","location":[14,9,14,18],"content":"geom_point","lexeme":"geom_point","info":{"fullRange":[14,9,14,20],"adToks":[],"id":53,"parent":54,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-5326-MglHaE7mF2XT-.R"}},"arguments":[],"info":{"fullRange":[14,9,14,20],"adToks":[],"id":54,"parent":55,"nest":0,"file":"/tmp/tmp-5326-MglHaE7mF2XT-.R","index":1,"role":"bin-r"}},"operator":"+","lexeme":"+","info":{"fullRange":[12,1,14,20],"adToks":[],"id":55,"parent":90,"nest":0,"file":"/tmp/tmp-5326-MglHaE7mF2XT-.R","index":7,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[16,1,16,4],"lexeme":"plot","functionName":{"type":"RSymbol","location":[16,1,16,4],"content":"plot","lexeme":"plot","info":{"fullRange":[16,1,16,22],"adToks":[],"id":56,"parent":67,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-5326-MglHaE7mF2XT-.R"}},"arguments":[{"type":"RArgument","location":[16,6,16,12],"lexeme":"data2$x","value":{"type":"RAccess","location":[16,11,16,11],"lexeme":"$","accessed":{"type":"RSymbol","location":[16,6,16,10],"content":"data2","lexeme":"data2","info":{"fullRange":[16,6,16,10],"adToks":[],"id":57,"parent":60,"role":"acc","index":0,"nest":0,"fi
... [1030757 more characters cut, run the example to see the whole response]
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
                    - **maxDepth** [optional] _For `props`, how far a value is followed back through names and calls when deciding what a formal stands for (default 8)._ (number)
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
                    - **maxDepth** [optional] _For `props`, how far a value is followed back through names and calls when deciding what a formal stands for (default 8)._ (number)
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
