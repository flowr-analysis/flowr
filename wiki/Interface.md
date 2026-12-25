_<span title="an overview of flowR's interface">Generated</span> from '[wiki-interface.ts](https://github.com/flowr-analysis/flowr/tree/main/src/documentation/wiki-interface.ts "src/documentation/wiki-interface.ts")' on 2026-12-25, 08:41:51 UTC (v2.17.23, R v4.6.2), do not edit directly._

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
Query: absint (13 ms)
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
Query: linter (25 ms)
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
{"type":"response-file-analysis","format":"json","id":"1","results":{"parse":{"files":[{"parsed":"[1,1,1,6,7,0,\"expr\",false,\"x <- 1\"],[1,1,1,1,1,3,\"SYMBOL\",true,\"x\"],[1,1,1,1,3,7,\"expr\",false,\"x\"],[1,3,1,4,2,7,\"LEFT_ASSIGN\",true,\"<-\"],[1,6,1,6,4,5,\"NUM_CONST\",true,\"1\"],[1,6,1,6,5,7,\"expr\",false,\"1\"],[2,1,2,5,16,0,\"expr\",false,\"x + 1\"],[2,1,2,1,10,12,\"SYMBOL\",true,\"x\"],[2,1,2,1,12,16,\"expr\",false,\"x\"],[2,3,2,3,11,16,\"'+'\",true,\"+\"],[2,5,2,5,13,14,\"NUM_CONST\",true,\"1\"],[2,5,2,5,14,16,\"expr\",false,\"1\"]","filePath":"/tmp/tmp-1605893-jsFxQa55sJhT-.R"}],".meta":{}},"normalize":{"ast":{"type":"RProject","files":[{"root":{"type":"RExpressionList","children":[{"type":"RBinaryOp","location":[1,3,1,4],"lhs":{"type":"RSymbol","location":[1,1,1,1],"content":"x","lexeme":"x","info":{"fullRange":[1,1,1,1],"adToks":[],"id":0,"parent":2,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-1605893-jsFxQa55sJhT-.R"}},"rhs":{"location":[1,6,1,6],"lexeme":"1","info":{"fullRange":[1,6,1,6],"adToks":[],"id":1,"parent":2,"role":"bin-r","index":1,"nest":0,"file":"/tmp/tmp-1605893-jsFxQa55sJhT-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,1,1,6],"adToks":[],"id":2,"parent":6,"nest":0,"file":"/tmp/tmp-1605893-jsFxQa55sJhT-.R","index":0,"role":"el-c"}},{"type":"RBinaryOp","location":[2,3,2,3],"lhs":{"type":"RSymbol","location":[2,1,2,1],"content":"x","lexeme":"x","info":{"fullRange":[2,1,2,1],"adToks":[],"id":3,"parent":5,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-1605893-jsFxQa55sJhT-.R"}},"rhs":{"location":[2,5,2,5],"lexeme":"1","info":{"fullRange":[2,5,2,5],"adToks":[],"id":4,"parent":5,"role":"bin-r","index":1,"nest":0,"file":"/tmp/tmp-1605893-jsFxQa55sJhT-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"operator":"+","lexeme":"+","info":{"fullRange":[2,1,2,5],"adToks":[],"id":5,"parent":6,"nest":0,"file":"/tmp/tmp-1605893-jsFxQa55sJhT-.R","index":1,"role":"el-c"}}],"info":{"adToks":[],"id":6,"nest":0,"file":"/tmp/tmp-1605893-jsFxQa55sJhT-.R","role":"root","index":0}},"filePath":"/tmp/tmp-1605893-jsFxQa55sJhT-.R"}],"info":{"id":7}},".meta":{}},"dataflow":{"unknownReferences":[],"in":[{"nodeId":2,"name":"<-","type":2},{"nodeId":5,"name":"+","type":2}],"out":[{"nodeId":0,"name":"x","type":4,"definedAt":2,"value":[1]}],"environment":{"level":0,"current":{"id":1478,"parent":"<BuiltInEnvironment>","memory":[["x",[{"nodeId":0,"name":"x","type":4,"definedAt":2,"value":[1]}]],["#sink:output",[{"nodeId":5,"name":"#sink:output","type":4,"definedAt":5,"cds":[]}]]],"globalEnv":true}},"graph":{"rootVertices":[1,0,2,3,4,5],"vertexInformation":[[1,{"tag":"value","id":1}],[0,{"tag":"vdef","id":0,"source":[1]}],[2,{"tag":"fcall","id":2,"name":"<-","onlyBuiltin":true,"args":[{"nodeId":0,"type":32},{"nodeId":1,"type":32}],"origin":["builtin:assign"]}],[3,{"tag":"use","id":3}],[4,{"tag":"value","id":4}],[5,{"tag":"fcall","id":5,"name":"+","onlyBuiltin":true,"args":[{"nodeId":3,"type":32},{"nodeId":4,"type":32}],"origin":["builtin:d"]}]],"edgeInformation":[[2,[[1,{"types":65}],[0,{"types":72}],["built-in:<-",{"types":5}],[3,{"types":4096}]]],[1,[[0,{"types":4096}]]],[0,[[2,{"types":4098}],[1,{"types":2}]]],[5,[[3,{"types":65}],[4,{"types":65}],["built-in:+",{"types":5}]]],[3,[[0,{"types":1}],[4,{"types":4096}]]],[4,[[5,{"types":4096}]]]],"_unknownSideEffects":[],"_ambientAccess":[[5,{"reads":["#options","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}]]},"entryPoint":2,"cfgEntry":1,"exitPoints":[{"type":0,"nodeId":5}],"hooks":[],".meta":{}}}}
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
{"type":"response-file-analysis","format":"json","id":"1","cfg":{"graph":{"roots":[0,1,2,6,5,7,8,12,11,13,14,15,16,17,18,19,23,25,27,29,30,31],"vtxInfos":[[0,[2,0]],[1,[2,1]],[2,[2,2]],[6,[2,6]],[5,[2,5]],[7,[1,7]],[8,[2,8]],[12,[2,12]],[11,[2,11]],[13,[1,13]],[14,[2,14]],[15,[1,15]],[16,[2,16]],[17,[2,17]],[18,[2,18]],[19,[2,19]],[23,[2,23]],[25,[1,25]],[27,[2,27]],[29,[1,29]],[30,[2,30]],[31,[1,31]]],"bbChildren":[],"edgeInfos":[[2,[[6,{"id":15,"when":true}],[12,{"id":15,"when":false}]]],[0,[[1,0]]],[1,[[2,0]]],[7,[[8,0]]],[6,[[5,0]]],[5,[[7,0]]],[8,[[15,0]]],[15,[[17,0]]],[13,[[14,0]]],[12,[[11,0]]],[11,[[13,0]]],[14,[[15,0]]],[19,[[16,0]]],[18,[[19,0]]],[17,[[18,0]]],[25,[[27,0]]],[23,[[25,0]]],[29,[[30,0]]],[27,[[29,0]]],[30,[[16,0]]],[16,[[31,{"id":31,"when":false}],[23,{"id":31,"when":true}]]]],"mayHaveBasicBlocks":false},"entryPoints":[0],"exitPoints":[31],"returns":[],"breaks":[],"nexts":[]},"results":{"parse":{"files":[{"parsed":"[1,1,1,42,38,0,\"expr\",false,\"if(unknown > 0) { x <- 2 } else { x <- 5 }\"],[1,1,1,2,1,38,\"IF\",true,\"if\"],[1,3,1,3,2,38,\"'('\",true,\"(\"],[1,4,1,14,9,38,\"expr\",false,\"unknown > 0\"],[1,4,1,10,3,5,\"SYMBOL\",true,\"unknown\"],[1,4,1,10,5,9,\"expr\",false,\"unknown\"],[1,12,1,12,4,9,\"GT\",true,\">\"],[1,14,1,14,6,7,\"NUM_CONST\",true,\"0\"],[1,14,1,14,7,9,\"expr\",false,\"0\"],[1,15,1,15,8,38,\"')'\",true,\")\"],[1,17,1,26,22,38,\"expr\",false,\"{ x <- 2 }\"],[1,17,1,17,12,22,\"'{'\",true,\"{\"],[1,19,1,24,19,22,\"expr\",false,\"x <- 2\"],[1,19,1,19,13,15,\"SYMBOL\",true,\"x\"],[1,19,1,19,15,19,\"expr\",false,\"x\"],[1,21,1,22,14,19,\"LEFT_ASSIGN\",true,\"<-\"],[1,24,1,24,16,17,\"NUM_CONST\",true,\"2\"],[1,24,1,24,17,19,\"expr\",false,\"2\"],[1,26,1,26,18,22,\"'}'\",true,\"}\"],[1,28,1,31,23,38,\"ELSE\",true,\"else\"],[1,33,1,42,35,38,\"expr\",false,\"{ x <- 5 }\"],[1,33,1,33,25,35,\"'{'\",true,\"{\"],[1,35,1,40,32,35,\"expr\",false,\"x <- 5\"],[1,35,1,35,26,28,\"SYMBOL\",true,\"x\"],[1,35,1,35,28,32,\"expr\",false,\"x\"],[1,37,1,38,27,32,\"LEFT_ASSIGN\",true,\"<-\"],[1,40,1,40,29,30,\"NUM_CONST\",true,\"5\"],[1,40,1,40,30,32,\"expr\",false,\"5\"],[1,42,1,42,31,35,\"'}'\",true,\"}\"],[2,1,2,36,84,0,\"expr\",false,\"for(i in 1:x) { print(x); print(i) }\"],[2,1,2,3,41,84,\"FOR\",true,\"for\"],[2,4,2,13,53,84,\"forcond\",false,\"(i in 1:x)\"],[2,4,2,4,42,53,\"'('\",true,\"(\"],[2,5,2,5,43,53,\"SYMBOL\",true,\"i\"],[2,7,2,8,44,53,\"IN\",true,\"in\"],[2,10,2,12,51,53,\"expr\",false,\"1:x\"],[2,10,2,10,45,46,\"NUM_CONST\",true,\"1\"],[2,10,2,10,46,51,\"expr\",false,\"1\"],[2,11,2,11,47,51,\"':'\",true,\":\"],[2,12,2,12,48,50,\"SYMBOL\",true,\"x\"],[2,12,2,12,50,51,\"expr\",false,\"x\"],[2,13,2,13,49,53,\"')'\",true,\")\"],[2,15,2,36,81,84,\"expr\",false,\"{ print(x); print(i) }\"],[2,15,2,15,54,81,\"'{'\",true,\"{\"],[2,17,2,24,64,81,\"expr\",false,\"print(x)\"],[2,17,2,21,55,57,\"SYMBOL_FUNCTION_CALL\",true,\"print\"],[2,17,2,21,57,64,\"expr\",false,\"print\"],[2,22,2,22,56,64,\"'('\",true,\"(\"],[2,23,2,23,58,60,\"SYMBOL\",true,\"x\"],[2,23,2,23,60,64,\"expr\",false,\"x\"],[2,24,2,24,59,64,\"')'\",true,\")\"],[2,25,2,25,65,81,\"';'\",true,\";\"],[2,27,2,34,77,81,\"expr\",false,\"print(i)\"],[2,27,2,31,68,70,\"SYMBOL_FUNCTION_CALL\",true,\"print\"],[2,27,2,31,70,77,\"expr\",false,\"print\"],[2,32,2,32,69,77,\"'('\",true,\"(\"],[2,33,2,33,71,73,\"SYMBOL\",true,\"i\"],[2,33,2,33,73,77,\"expr\",false,\"i\"],[2,34,2,34,72,77,\"')'\",true,\")\"],[2,36,2,36,78,81,\"'}'\",true,\"}\"]","filePath":"/tmp/tmp-1605893-kWuG2KpUl7dD-.R"}],".meta":{}},"normalize":{"ast":{"type":"RProject","files":[{"root":{"type":"RExpressionList","children":[{"type":"RIfThenElse","condition":{"type":"RBinaryOp","location":[1,12,1,12],"lhs":{"type":"RSymbol","location":[1,4,1,10],"content":"unknown","lexeme":"unknown","info":{"fullRange":[1,4,1,10],"adToks":[],"id":0,"parent":2,"role":"bin-l","index":0,"nest":1,"file":"/tmp/tmp-1605893-kWuG2KpUl7dD-.R"}},"rhs":{"location":[1,14,1,14],"lexeme":"0","info":{"fullRange":[1,14,1,14],"adToks":[],"id":1,"parent":2,"role":"bin-r","index":1,"nest":1,"file":"/tmp/tmp-1605893-kWuG2KpUl7dD-.R"},"type":"RNumber","content":{"num":0,"complexNumber":false,"markedAsInt":false}},"operator":">","lexeme":">","info":{"fullRange":[1,4,1,14],"adToks":[],"id":2,"parent":15,"nest":1,"file":"/tmp/tmp-1605893-kWuG2KpUl7dD-.R","role":"if-c"}},"then":{"type":"RExpressionList","children":[{"type":"RBinaryOp","location":[1,21,1,22],"lhs":{"type":"RSymbol","location":[1,19,1,19],"content":"x","lexeme":"x","info":{"fullRange":[1,19,1,19],"adToks":[],"id":5,"parent":7,"role":"bin-l","index":0,"nest":1,"file":"/tmp/tmp-1605893-kWuG2KpUl7dD-.R"}},"rhs":{"location":[1,24,1,24],"lexeme":"2","info":{"fullRange":[1,24,1,24],"adToks":[],"id":6,"parent":7,"role":"bin-r","index":1,"nest":1,"file":"/tmp/tmp-1605893-kWuG2KpUl7dD-.R"},"type":"RNumber","content":{"num":2,"complexNumber":false,"markedAsInt":false}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,19,1,24],"adToks":[],"id":7,"parent":8,"nest":1,"file":"/tmp/tmp-1605893-kWuG2KpUl7dD-.R","index":0,"role":"el-c"}}],"grouping":[{"type":"RSymbol","location":[1,17,1,17],"content":"{","lexeme":"{","info":{"fullRange":[1,17,1,26],"adToks":[],"id":3,"parent":8,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-1605893-kWuG2KpUl7dD-.R"}},{"type":"RSymbol","location":[1,26,1,26],"content":"}","lexeme":"}","info":{"fullRange":[1,17,1,26],"adToks":[],"id":4,"parent":8,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-1605893-kWuG2KpUl7dD-.R"}}],"info":{"adToks":[],"id":8,"parent":15,"nest":1,"file":"/tmp/tmp-1605893-kWuG2KpUl7dD-.R","index":1,"role":"if-then"}},"location":[1,1,1,2],"lexeme":"if","info":{"fullRange":[1,1,1,42],"adToks":[],"id":15,"parent":32,"nest":1,"file":"/tmp/tmp-1605893-kWuG2KpUl7dD-.R","index":0,"role":"el-c"},"otherwise":{"type":"RExpressionList","children":[{"type":"RBinaryOp","location":[1,37,1,38],"lhs":{"type":"RSymbol","location":[1,35,1,35],"content":"x","lexeme":"x","info":{"fullRange":[1,35,1,35],"adToks":[],"id":11,"parent":13,"role":"bin-l","index":0,"nest":1,"file":"/tmp/tmp-1605893-kWuG2KpUl7dD-.R"}},"rhs":{"location":[1,40,1,40],"lexeme":"5","info":{"fullRange":[1,40,1,40],"adToks":[],"id":12,"parent":13,"role":"bin-r","index":1,"nest":1,"file":"/tmp/tmp-1605893-kWuG2KpUl7dD-.R"},"type":"RNumber","content":{"num":5,"complexNumber":false,"markedAsInt":false}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,35,1,40],"adToks":[],"id":13,"parent":14,"nest":1,"file":"/tmp/tmp-1605893-kWuG2KpUl7dD-.R","index":0,"role":"el-c"}}],"grouping":[{"type":"RSymbol","location":[1,33,1,33],"content":"{","lexeme":"{","info":{"fullRange":[1,33,1,42],"adToks":[],"id":9,"parent":14,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-1605893-kWuG2KpUl7dD-.R"}},{"type":"RSymbol","location":[1,42,1,42],"content":"}","lexeme":"}","info":{"fullRange":[1,33,1,42],"adToks":[],"id":10,"parent":14,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-1605893-kWuG2KpUl7dD-.R"}}],"info":{"adToks":[],"id":14,"parent":15,"nest":1,"file":"/tmp/tmp-1605893-kWuG2KpUl7dD-.R","index":2,"role":"if-other"}}},{"type":"RForLoop","variable":{"type":"RSymbol","location":[2,5,2,5],"content":"i","lexeme":"i","info":{"adToks":[],"id":16,"parent":31,"role":"for-var","index":0,"nest":1,"file":"/tmp/tmp-1605893-kWuG2KpUl7dD-.R"}},"vector":{"type":"RBinaryOp","location":[2,11,2,11],"lhs":{"location":[2,10,2,10],"lexeme":"1","info":{"fullRange":[2,10,2,10],"adToks":[],"id":17,"parent":19,"role":"bin-l","index":0,"nest":1,"file":"/tmp/tmp-1605893-kWuG2KpUl7dD-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"rhs":{"type":"RSymbol","location":[2,12,2,12],"content":"x","lexeme":"x","info":{"fullRange":[2,12,2,12],"adToks":[],"id":18,"parent":19,"role":"bin-r","index":1,"nest":1,"file":"/tmp/tmp-1605893-kWuG2KpUl7dD-.R"}},"operator":":","lexeme":":","info":{"fullRange":[2,10,2,12],"adToks":[],"id":19,"parent":31,"nest":1,"file":"/tmp/tmp-1605893-kWuG2KpUl7dD-.R","index":1,"role":"for-vec"}},"body":{"type":"RExpressionList","children":[{"type":"RFunctionCall","named":true,"location":[2,17,2,21],"lexeme":"print","functionName":{"type":"RSymbol","location":[2,17,2,21],"content":"print","lexeme":"print","info":{"fullRange":[2,17,2,24],"adToks":[],"id":22,"parent":25,"role":"call-name","index":0,"nest":1,"file":"/tmp/tmp-1605893-kWuG2KpUl7dD-.R"}},"arguments":[{"type":"RArgument","location":[2,23,2,23],"lexeme":"x","value":{"type":"RSymbol","location":[2,23,2,23],"content":"x","lexeme":"x","info":{"fullRange":[2,23,2,23],"adToks":[],"id":23,"parent":24,"role":"arg-v","index":0,"nest":1,"file":"/tmp/tmp-1605893-kWuG2KpUl7dD-.R"}},"info":{"fullRange":[2,23,2,23],"adToks":[],"id":24,"parent":25,"nest":1,"file":"/tmp/tmp-1605893-kWuG2KpUl7dD-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[2,17,2,24],"adToks":[],"id":25,"parent":30,"nest":1,"file":"/tmp/tmp-1605893-kWuG2KpUl7dD-.R","index":0,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[2,27,2,31],"lexeme":"print","functionName":{"type":"RSymbol","location":[2,27,2,31],"content":"print","lexeme":"print","info":{"fullRange":[2,27,2,34],"adToks":[],"id":26,"parent":29,"role":"call-name","index":0,"nest":1,"file":"/tmp/tmp-1605893-kWuG2KpUl7dD-.R"}},"arguments":[{"type":"RArgument","location":[2,33,2,33],"lexeme":"i","value":{"type":"RSymbol","location":[2,33,2,33],"content":"i","lexeme":"i","info":{"fullRange":[2,33,2,33],"adToks":[],"id":27,"parent":28,"role":"arg-v","index":0,"nest":1,"file":"/tmp/tmp-1605893-kWuG2KpUl7dD-.R"}},"info":{"fullRange":[2,33,2,33],"adToks":[],"id":28,"parent":29,"nest":1,"file":"/tmp/tmp-1605893-kWuG2KpUl7dD-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[2,27,2,34],"adToks":[],"id":29,"parent":30,"nest":1,"file":"/tmp/tmp-1605893-kWuG2KpUl7dD-.R","index":1,"role":"el-c"}}],"grouping":[{"type":"RSymbol","location":[2,15,2,15],"content":"{","lexeme":"{","info":{"fullRange":[2,15,2,36],"adToks":[],"id":20,"parent":30,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-1605893-kWuG2KpUl7dD-.R"}},{"type":"RSymbol","location":[2,36,2,36],"content":"}","lexeme":"}","info":{"fullRange":[2,15,2,36],"adToks":[],"id":21,"parent":30,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-1605893-kWuG2KpUl7dD-.R"}}],"info":{"adToks":[],"id":30,"parent":31,"nest":1,"file":"/tmp/tmp-1605893-kWuG2KpUl7dD-.R","index":2,"role":"for-b"}},"lexeme":"for","info":{"fullRange":[2,1,2,36],"adToks":[],"id":31,"parent":32,"nest":1,"file":"/tmp/tmp-1605893-kWuG2KpUl7dD-.R","index":1,"role":"el-c"},"location":[2,1,2,3]}],"info":{"adToks":[],"id":32,"nest":0,"file":"/tmp/tmp-1605893-kWuG2KpUl7dD-.R","role":"root","index":0}},"filePath":"/tmp/tmp-1605893-kWuG2KpUl7dD-.R"}],"info":{"id":33}},".meta":{}},"dataflow":{"unknownReferences":[],"in":[{"nodeId":15,"name":"if","type":2},{"nodeId":0,"name":"unknown","type":1024},{"nodeId":2,"name":">","type":2},{"nodeId":7,"name":"<-","cds":[{"id":15,"when":true}],"type":2},{"nodeId":8,"name":"{","cds":[{"id":15,"when":true}],"type":2},{"nodeId":13,"name":"<-","cds":[{"id":15,"when":false}],"type":2},{"nodeId":14,"name":"{","cds":[{"id":15,"when":false}],"type":2},{"nodeId":31,"name":"for","type":2},{"nodeId":19,"name":":","type":2},{"nodeId":25,"name":"print","type":2},{"nodeId":29,"name":"print","type":2}],"out":[{"nodeId":5,"name":"x","type":4,"definedAt":7,"cds":[{"id":15,"when":true}],"value":[6]},{"nodeId":11,"name":"x","type":4,"definedAt":13,"cds":[{"id":15,"when":false}],"value":[12]},{"nodeId":16,"name":"i","type":1}],"environment":{"level":0,"current":{"id":1508,"parent":"<BuiltInEnvironment>","memory":[["x",[{"nodeId":5,"name":"x","type":4,"definedAt":7,"cds":[{"id":15,"when":true}],"value":[6]},{"nodeId":11,"name":"x","type":4,"definedAt":13,"cds":[{"id":15,"when":false}],"value":[12]}]],["#sink:output",[{"nodeId":15,"name":"#sink:output","type":4,"definedAt":15,"cds":[]},{"nodeId":25,"name":"#sink:output","type":4,"definedAt":25,"cds":[]},{"nodeId":29,"name":"#sink:output","type":4,"definedAt":29,"cds":[]}]],["i",[{"nodeId":16,"name":"i","type":1,"definedAt":31,"value":[19],"iterated":true}]]],"globalEnv":true}},"graph":{"rootVertices":[0,1,2,6,5,7,8,12,11,13,14,15,16,17,18,19,23,25,27,29,30,31],"vertexInformation":[[0,{"tag":"use","id":0}],[1,{"tag":"value","id":1}],[2,{"tag":"fcall","id":2,"name":">","onlyBuiltin":true,"args":[{"nodeId":0,"type":32},{"nodeId":1,"type":32}],"origin":["builtin:d"]}],[6,{"tag":"value","id":6}],[5,{"tag":"vdef","id":5,"cds":[{"id":15,"when":true}],"source":[6]}],[7,{"tag":"fcall","id":7,"name":"<-","onlyBuiltin":true,"cds":[{"id":15,"when":true}],"args":[{"nodeId":5,"type":32},{"nodeId":6,"type":32}],"origin":["builtin:assign"]}],[8,{"tag":"fcall","id":8,"name":"{","onlyBuiltin":true,"cds":[{"id":15,"when":true}],"args":[{"nodeId":7,"type":32}],"origin":["builtin:el"]}],[12,{"tag":"value","id":12}],[11,{"tag":"vdef","id":11,"cds":[{"id":15,"when":false}],"source":[12]}],[13,{"tag":"fcall","id":13,"name":"<-","onlyBuiltin":true,"cds":[{"id":15,"when":false}],"args":[{"nodeId":11,"type":32},{"nodeId":12,"type":32}],"origin":["builtin:assign"]}],[14,{"tag":"fcall","id":14,"name":"{","onlyBuiltin":true,"cds":[{"id":15,"when":false}],"args":[{"nodeId":13,"type":32}],"origin":["builtin:el"]}],[15,{"tag":"fcall","id":15,"name":"if","onlyBuiltin":true,"args":[{"nodeId":2,"type":32},{"nodeId":8,"type":32},{"nodeId":14,"type":32}],"origin":["builtin:ite"]}],[16,{"tag":"vdef","id":16,"source":[19]}],[17,{"tag":"value","id":17}],[18,{"tag":"use","id":18}],[19,{"tag":"fcall","id":19,"name":":","onlyBuiltin":true,"args":[{"nodeId":17,"type":32},{"nodeId":18,"type":32}],"origin":["builtin:d"]}],[23,{"tag":"use","id":23,"cds":[{"id":31,"when":true}]}],[25,{"tag":"fcall","id":25,"name":"print","onlyBuiltin":true,"cds":[{"id":31,"when":true}],"args":[{"nodeId":23,"type":32}],"origin":["builtin:d"]}],[27,{"tag":"use","id":27,"cds":[{"id":31,"when":true}]}],[29,{"tag":"fcall","id":29,"name":"print","onlyBuiltin":true,"cds":[{"id":31,"when":true}],"args":[{"nodeId":27,"type":32}],"origin":["builtin:d"]}],[30,{"tag":"fcall","id":30,"name":"{","onlyBuiltin":true,"cds":[{"id":31,"when":true}],"args":[{"nodeId":25,"type":32},{"nodeId":29,"type":32}],"origin":["builtin:el"]}],[31,{"tag":"fcall","id":31,"name":"for","onlyBuiltin":true,"args":[{"nodeId":16,"type":32},{"nodeId":19,"type":32},{"nodeId":30,"type":32}],"origin":["builtin:fl"]}]],"edgeInformation":[[2,[[0,{"types":65}],[1,{"types":65}],[6,{"types":8192,"cd":{"id":15,"when":true}}],[12,{"types":8192,"cd":{"id":15,"when":false}}],["built-in:>",{"types":5}]]],[0,[[1,{"types":4096}]]],[1,[[2,{"types":4096}]]],[7,[[6,{"types":65}],[5,{"types":72}],["built-in:<-",{"types":5}],[8,{"types":4096}]]],[6,[[5,{"types":4096}]]],[5,[[7,{"types":4098}],[6,{"types":2}]]],[8,[[7,{"types":72}],["built-in:{",{"types":5}],[15,{"types":4096}]]],[15,[[8,{"types":72}],[14,{"types":72}],[2,{"types":65}],["built-in:if",{"types":5}],[17,{"types":4096}]]],[13,[[12,{"types":65}],[11,{"types":72}],["built-in:<-",{"types":5}],[14,{"types":4096}]]],[12,[[11,{"types":4096}]]],[11,[[13,{"types":4098}],[12,{"types":2}]]],[14,[[13,{"types":72}],["built-in:{",{"types":5}],[15,{"types":4096}]]],[19,[[17,{"types":65}],[18,{"types":65}],[16,{"types":4096}],["built-in::",{"types":5}]]],[18,[[5,{"types":1}],[11,{"types":1}],[19,{"types":4096}]]],[17,[[18,{"types":4096}]]],[25,[[23,{"types":73}],["built-in:print",{"types":5}],[27,{"types":4096}]]],[23,[[5,{"types":1}],[11,{"types":1}],[25,{"types":4096}]]],[29,[[27,{"types":73}],["built-in:print",{"types":5}],[30,{"types":4096}]]],[27,[[16,{"types":1}],[29,{"types":4096}]]],[30,[[25,{"types":64}],[29,{"types":72}],["built-in:{",{"types":5}],[16,{"types":4096}]]],[16,[[19,{"types":2}],[31,{"types":8194,"cd":{"id":31,"when":false}}],[23,{"types":8192,"cd":{"id":31,"when":true}}]]],[31,[[16,{"types":64}],[19,{"types":65}],[30,{"types":320}],["built-in:for",{"types":5}]]]],"_unknownSideEffects":[],"_ambientAccess":[[15,{"reads":["#options","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}],[25,{"reads":["#option:digits","#option:width","#option:max.print","#option:digits.secs","#option:useFancyQuotes","#option:scipen","#option:OutDec","#option:*","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}],[29,{"reads":["#options","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}]]},"entryPoint":15,"cfgEntry":0,"exitPoints":[{"type":0,"nodeId":31}],"hooks":[],".meta":{}}}}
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
{"type":"response-file-analysis","format":"compact","id":"1","cfg":"ᯡ࡙䂼ࢀܠ墠⹰ₛ⨢灓䤦栱䀭&℡ᤨ೨‶™堥樲Wؠ㰤䠧〬檧ᅎŢ尵礻ᬅᜲ╌⋈夥峴獊嗳䧊彬⢳ʰfጡ䊐Ōlဢ䲙獑җ㘱瞠傱▊祵ᄨ咸䕍ᖳ䮦嗵㢔ᤉ㛎άᜀג䀢㰠ተ噧0䨫րٔᓺ僪ö⅞ᐭ䬱怫熆㢀⃒*呋བ༲⻱拐挗笧䉬ᙇؠᗢϧ玑ᥙℋ⹌ṧܴ眱䋴  ","results":"ᯡࠣ䄬Ԁ朥ᢠ⹰ڀ■㚑䤦檲ⲐŒ≎ĸó⻀ᬵǸ吠拀ຨ㠠禥Ꮚᐰᨀ㢦瀠‣怫₱⧠ᝪ劭᫺⨡䲂ƴŔƄ¤ȄȠ峀˙憮牲凃㮓✾㸢䉧溔㤦⫋㗈L⨠ጳ౬怪ဣࠠ吡稠䄽ຠበเβ嫹籡㉮唦㴵᱀૦ᗨˈ඲â፼仂⃎晀吮㥳䰚呕睎⽟аⱊᔁ甥⏈兕ਦᬧ䲛敔Ⲱͳ敫玱畖Դ㎿Ⲏ㔊瀍吮❔ٕ垤柺㹃㻲䒦椾†犍倅㦩嬻䛈声←厯⩔ⵖ䏁᭸崹䰸㥍憅䱩玭፿ᯄ偬ₔଠH₶\"晠ȉᘠ᛬φᥒ㋥䋈<G፣ᄈᨸ䅠⤑▵ះ礱ಠπ´†៹℠昔尲悡Ⴠ▭߅倠ᷟᒤ椈䖂啡-]䨯✨栠௡٠䀰ల更䂶3昡㩠㦉ᔦ娠⭘,㔖ⵄ瘯Ԡ䏶柕渗綄᳖ጻぐᨺ桕䲈߈䢮⦸ㄪΠฑ矏栭敦⇚Ȕ䲀ᅃ۔⌴溊屣ʊ⡥⣢⥘ખ彬瑞絀ɖ婐㛧㗻朐ᜭˈ䜓䭅㲿ࣻḼ໋ᇘ⊁劦嫝ᐭ䆠愅࠱匍⡼ᕤ౤◍U䒛䃊䋄ථ͠宲ʨ ㋠搴瑔㈼瓕ۑȁ㿅偕塒㐝㇍ႄ䲦඄瑛ᜅ㲠刴⊸傴勌偵曅务䎷垍᷎剽㶥⟁ξ灝ࠨÁ䞡啝柅盝㟟ៜ䲟⊜⿛甝忉ѡ呟烌ے㘣⁠アڬ䊠屼੝劂๢࢑ᓠǓᓢⲻᔄ㲿ᐵ䋈圵ዔ垴䫅啬痎⇑厼ݳᛚ瞳偕⹲Ƴ毃ዡ尫䮓檂֙瘨ߔ倻煁⤬ө牲ʪᑨە纴Å㚹ֱ㯗߼Ǟ⦣屹疔឵燜矒睰⊅嚝⾧珡ተೕЯ䢀囎䱡⡡佣ಱ代㢙䡂嚑ි摦侣㶅඼Ƽà㈤㉴ᚮ匽沝㒌偓㖍ᛍ౼㷎̙݆䐽咈獭᭤皽㏜珃嶾Y猺烼㹮矻Ⱡ㉝╯࣊粕ⰲ侍敼൸事㷋ⱡ婌䨒㔨ྻ悄ຢ⁌঺羲੍㎞䬣汱䨻♾࣓ҕ䥂皙ࣔ⁥洠ޝਗ਼Ⴢ憃ջं屿浠à俜೰攲䵤䦢劘▦⦂ަ䩲ᵲẊᡕ᩠⧲壿ⷦ⁞᫣Ԉ泒䑭䵃皅᪓榸⪽溑㎛⌈Г瓜夠䅸īܑ岫ᭅ喫熑ѫ䦒㍫ᔆ⾒㥤⤡嬡⩊摀㸛敧᫊崐᡹㳸 ⶀ婡烧ⴶ嶆ᥢ㇟⯦ᡡ᧢暞೷┄濓╼廲ऒ屻䮊漜敷咋扢㵦剺㨊䬁䧮櫾㩆捶孆卼湷৔ㆶ旫ݫ㇙ዄΑ䬡䎞㹇掖彆䫍㾇䷲ҁ楺僴媪㏵ۑ嚲曅Ṁᒤš涠ޒ穖ó㹖䬘᪒両ℎ㋐䚑刽ᗵ䛳䆹੫¡偠୑ᔺ拚ࢦ婶䶉翪☁堤姈㮠䯄䂵⛔ᬬ䴘ണく␰㰉फ़婀ビ䆔ɢ㞀劶䀠滢ށ䮱↵ዲ⭅׀ࢀ᪕⍖ဥ䂴ᣔ穢ᢌਡ擒㊠ဆ䥊䂨恂乢ᇝ壪㢌ጢⱒ⫤Ǆ僄٤棎唔䮈㺯ƐР?䊁めҼ݄娲౔Ӎ峒ὂ㈰椰æ㲾㏀ሕ7㕨⠯摐ࢴؽ楽䲣Ъᤆሕ恽໱嘤ࡑ⌢㱒ᄴձ硆⢮㋤栮☶繣ヰౠ⎴,㗰⭅䐐䇂攄़傢恼䊝楾፟䘠恍匄࠮⥙࣠嵠㒨ౠ橫⤰䇅灞䔲ᔇ㨤Ŵ䀇 Ḥ䵒憌㗄ಒ偤梒᢭兑㌺縶Ṣ捆挌⤥㳓䖚㱫d䯀劳ቡᏂ尳䕊ʣ夤◠Ѡ䱰䃙⪫শ䚲᥈匣嗲籱◠✵瘤掠(玱૤⧗䷂㽕౧ᰴ攥寙ᨡⵈౌ㈨ⱒ仹ʳ备Ḵⅲᓻࡰ㦁೥ᠥ֜⫝ᓽ⢊∡Ǜࣺ⪶䋈֥भợᘢ⅌᫰␪䥖ҡ箌喅榌₥䤡ᘤ壟䵥⁥〢䬪罰ĥ櫠䘌⒪繪碩᫰倹В旒䂦ጀ᮹㒴䭙᥋椅㈶ᕪᣊ嫋橵勀倣㘠♠7䞋䫕⮛Ꭶ⭟፯ૅ㋏⋵殴畝ᖠ䚣毭ầᷖ㎲䂂包劑孯㑳䖡瓀≀߰瀹䐪䕆઱攵⭲̟ᠪ勍栭ᐵね全凈⫂Ⳕ㍾挊妊磑਩ⴷ冖㔚仉]⣠ͺ璅偪⛏毋⋴⣈Ö兇㛮槆㝽Ἄ╁໑旪䊢ޕ孺⍅嫉榽ೌ痚ျ滚䥝㱘㊯㎊後溩槽惲▁兪‽⪀ɣ࠻ᒶ䒧婁Ⳅᙹ⒐ŀ寊䣙┡㥴玦ᒂኞ⦠䅱䷊ᡰ౐竡㱵玐ᘶ泏拢⽴婷׹巻䣚楱㡢熘៶䳆挘ქ屛淪亚擒筃⚵楣ᛙᜁ㋖⤅᷅敹⠍ᮿ⑷䄖㝡操䇂母祳洵廛曃⮻ℕ㹨砊八⇾泍杵㴣唢㛂娍ⶕ⮑瘦伍伏⼳㎼ፎ娛⟄䝣Ⲭ⍾ㅦ女娨έ矽ùⲻⲘ߳⸖㎇༜䓊̚玣ひⶦ傧㊟☴捶࣠丁䁮憿⯳函ᐞ㑆嗈ឋ㾕䠤伊咹儳毪㗵痲⃛䪘哴掖嶆伔㟃滨婝⋝嶡ښ⚆ǣ⑬潽瑨Њ㺲斝矸㏿尛翄㲠搬峸෸ㆼ⻦⃡๔᮶䍁痦A吠⓴༆伺秞᧣僙⍈㿧Ⴥ஁⬬䌄᠁刃渒橵懚▕㹧暝㘳ㆶ椋្盱穆Ḗ幸琝㹖瀬⬶珯店䶀䲻䘙᧍䵾Ꮝ崶纈䘡摮ዾ⻉䕼ᦲ廫⇲ސ熷瑔癏ⳮ咶擦疿䛛ᩭᓰ卮㻧⺂㟼是ᜏ祆㡛ⷨ䀍惚䌨㣺ᆙི揔拤ᵊ岺䎥渽㚖ᶵ㥛䔫ᜇ㝍ᝧ⪅䩞ᗽ槳據渊㡎䚄᪂䌼ᬍ矾劄㼇ᾋ࿲㵽㶈習ᦚ涮䄂ʪ䫅窥夓糳ᖀ怖䢖ௐ洯㛺ᕛ卟஼⩛䅒㯪皗疒䭎暯ᄕ泱粳创帡䙝敌㪻䔔滓㲽ᛯ泍翺珠娧ㅜ䭱㚶巖ᛳ繍ǲ侫䬉'⪷⫓៎乷崀東曌嘉䶰⒎揋᧓ӿ㎤矷亝睞竾磵Ặ庝᫠㱳䚛䏬簮娒⟹暿ൽ᱅潝樉砷碚崤ᩎ䘙㩴涜毦䱷皺埅緿䖝Ⰸ磿甑噕禶嫫畲ݻ段⼋⎚篽穮ᾙ⺍䲍怅ᠠᕔ滭槫⬻䛿㚵⿺㛼娮烻⫹㛣ٛ㊍㠤᭣渤㌿ⵘ練䜇㓧ಡ⻺䙬圯̺Ỻṏ㖯᯻㿫䙿㇗ᠧ⁘監爇⚛墷欜焇⨤桞仰癏㜚䯠圞啧șᇮ⼅爭ᨘぉ弆㆏ⲉ燱ᨮ㙀氚ۣ的ఏ╘糺仙甇ତ៫溁ㅛᴦཱ䇓盀律呛ℬ஍ປ䝸噛畋q䗫㼙〰嚺ⱐ缜๟㱙凷滊烟㫛᫳⹗燷❺ῠ湝㆟ग़摂ڶ狡〤⡅ố㒠寚烥滛ㅠ绹ၐ皩࿰傧緺˴刯ᔸ㱴Ử叛㸥ủ䫙⚰灥䷭晙偰犛惵Ω࣯ἧ桛ṓ煰猥橔㻶垀䂁䯹慜࢐䍦G凲矏Ῐ⻫໱喏Ҥ㯨ሑ烈䑧篩↣痈䶚ుƺྠ剺ᩙ㹬ி㺘䟡伝५ধᩌ慵バ登杳㸲烐䋘屗䄻࠸纹矰↎ཟၺ⿫懷盷Ḛ痳✚瑗:䩆ㅣㄟ㣙㿤ᆶ䇄䀚㹻猁ཀ糥绺ᅐ加珚恕渺࡛ⱦ婝ᇃૠ癤⌤Ộࡈ䏹੆Ṥ煀硆Ꮴĥ动勧叠㩦ധ⦥⡛溊౏㚈懽䓽ಘ䨚⯠爒瑋஧ٝ憹࣓⨀♖暲ഏ৘ۼ冄瓈䕛⩁㆚঄孧癙䦋ইᎥเ⻉疄筧湘憀疔⬛׽㹶೘䦛❮愨獋⭛㥐⧸䠬㘊㱅噿஝࿧㝯熡త䳇䷱䉗዗ˆ䁆䧔熨䚧扝ㆈヤ䚧ࣥ燢࠯ᙦ⁀䧗㟃ㅆࡄ冄䦰泅摒䦱ৈ歧ᙞ儦䪈仅ߵ⦌৐汚ٟ㺝์痆屝Ĺຏ㣧䑂⥳ਔ供摈᧴䠿㋆ॷㅜ睤硺⟳㇚ঈ以畍⧵直全䵊椧烘筆㩒⻵䤕ᷧ❆熕璔嫙᫵槯嘐䐘罠ᇯ焌砘䅔㚻䕀䠠/┩⽧䷌ዊ᰹糫侸㍲ၪ࣬扲⎢䲡喭䚃㊑ᶡ岬ኊ㍃恡晒ႆ㋪Ⴞ祪⟓猍晹䋯剿ዖ៹Ð៞剙᧡端⹽南ᑑ淨⚈劑曾粒䡴ડᎹ塊劍嶫ⳁ㿯侻፶ᅞ٭↘琔ᒥ⧫婱剮ᑎ秨㢂牚᥹殨એ⌱悉繮灡ଃᆱ杭溗䋽ᾞ徯碟掭朾彯ƥ尣ᤙ滭兣૿᫑俯⊒⋟ᚱ᥌žᎳᘾ≫ũፀ嗾桍䱼ጴႩ婨憈䰮ቹ涨煽ድᖥ⹯慭㏤凙兎䥠୐ᙁ岓㙡᷆ᇅ㥫䱫䯭佥畯ⅾ挲改懪ᡷ䫰壥絮乯੯暑ฒ⺐䭭᫙笮ձ縍ᗙ獊㩾凾៙㛖籿䊯᫅壉矙狠ة泬匠ũ㵷㳷⁞㝓炿勄⚹␓⢰䤆ᒹ♒䓈⊱┡✍噺ˮ⯆⾵効沱噅╋㥱犩ᗑ↪κ愋ռ㬫敳㓹㯰㉫㘆ૺ奖㑢ⶵଖ磥㔒ᒽ⋜敊㶪⪹挔啓半⡶᳃噮ㅌ紃ᴔ宸Ⳋɺ㫫▐㜊䅻㓍☥㨃慳峋禋従䵸㳇砢⊪煾羟┠㧫઺狰枭㱒卹ഗ㤞╃䃼▛呹⥒㠲䲨种∪ᦰ狪᜗坫ᐻ唒撮∂շ替哣⎢źત㕽∃䣴坴㔱㉋⑹ᔖ嚰㮊⓴䫥䐶㟪罾ἠ㗶⠻㭼㪵䘋㰻䚱䭂垺Ⓤ板抹㙽㇣⎽⫛呗幒漲璥ᚃ㷲⵳䛕ឲ⟋ᵽ櫌梠៊㒠ᬗ䣭娲䓴精摁∼پ哃៞⼭㍰伟摓㌢䭷䣜׆㶺᭾勍咝㒊۲ڡ㘺⦳䋵囱㖔⸺伱⫤㝽㻒䊺礆晹嗒⽾⋮㠃㮺灵໚ᒋ⊓糴᳍أ⓺瓲ᜂ癒㤃յܓ䑷▒໹ᛛ㔈⺚⣺仔㒜⌺䵱県㜾㜻深櫢㘦⯚穻嫸瓂㌬哾ὄ痳↊ᒉ㌆㓍㖺刍伅㟝⅊櫸⼞㖅ㄋ濺ừ㒷屺剿ữ៷㬛ོ漇喱⩳㧲圜甍㟭彿泂琯㶃祺⻤ិ㣛奺㛨㠑㪚ᚱ愋㑫ⶓ㖲ઠཏ⧻㉿⫷㚜㷺䩹璵រ⼺ᵹ♯穾⑃ᕂಊ䫴䨡畂暋୔以浍䩂∀䟄䡏榘µ墅⍎扞౬䎅⯡ॉ壈ᶈ坨奋歌䲥⤥㆑䩬儠䩘嶎ᇀץ怢ౝ䠥ĄⰤ㥃಼䕌睉㤵Ĉ⻦ག咇䥠|潍ᕐ矾☳⫿˲㛞㲺৿ູ哳⊊࡟✒๓⤲噿䣵噟㨌᳹嬈ໟ⿦⏾⻶᠋ⳛ湱ⳓ堟㸺䑙⫄㘰発⯿ᛇ噋㷓౜䨂㛄稥㷳猌䱎䍋ϰ㫬䷀燆揵给撫䋺䉵㛊甒㜪䕚↲乤滋璠櫗㒏㚦忏↳整摂婱຾㒦⁇䢆਀俊㩓䧿᫺咨ㅓ兗㻸䱟㰪॓亿㓡╇巶䧦亟ⷆ湶䪹皒₇㜼⇊哻⇓╒ᒥ㙬㘊୓櫎昿㊢灓㧧䵀獳直᜖䶢漇䏹Ẽ༵⿇ン䋗䵯䌋ὖ᧵癕㜝᯼勶呐瞚枼懰⛐怶‥᭰琠㢊ざ缛㨤烫ᓶ਍䵿⾆䑾亰ᒼ滫ॕƷ瓴笇忾䧁畢戇λ绑㓜汫㗸庯䱗㧺䷶ᒶ瑠稚Û爞Ⲣ恶ᵐ亶ᔪ甦⋒㫮個㯆暳䭜໸㴶䍗⼔⻪抦ፕ∕甂暆⿇ᦽ畄熇篳勀⻌戣瓗໦⼹㑆獶䃏䳿⦻䁲曢䟍㥷᝗旃疄爇ボᗭ㚊椷拒䗢俻♶⁖ᣐ౴瀇ӛ旨甿㵶燚ᘆᜋ┦Ᏺ⸝ⱆ榲䛐峇䵣␆ᛝᜂ亿営⻿ጊཬ揳㍟䘙倆矻䓑㳮撠ဝᓞຣ瓱㞻ࢾ妪㖿⦷៾绌漂㑗䭼㦨浟⸊⫓◺䵶憜ᥗם浑⒍㥑ᘉ㭖磣᧞渙ⲱ㠆淺瘍浼棗䥴㸝❔礧屻嗄波杶᏷⸈㚺皚䷚䗫ⵏ㒆⌾᧩䶖懶㷔痞泚枷㻾痵⻦暗༇ᷘю恖㭔෬ⷒ眚懟㺭涼橖乸⸉渊羖䁟㨏溶攖翶㷠༻⬖狽稒䷾爦᝖⎵伖㸧⥷␗汢灺志溿睱渷翛䇑ⶺ氯㛾Ꮆᶜ湫棳烌㘂毻⒜Ӂ涕㒶ǹԑ澘禇Ồ紏⻮框绕嗥渓㦗泞෌璱殗凞⏏ⴝぷⵘ㸈ⷱ翫ಐ⧉⹾痖ᣑН伱㱳ⷹ揌晙枮彺֡”◆惸䷱῀愖չᏤ⿱缧库⻉㘙撆淚揅᷏╯㣗∘ᾛ㱏᩼䎽瀒溷⚐昙瀚盹㾴帋渧喖᧳㋖㟹耆ᆔ㐈盱攊㗙⶯ὶ敗ᗶ䷿ḉ䅮碖掼沑据呴縀Ⳟ碎䛸Ꭼඟ㘖屶䖩ᶻ⪚榕䊢༅瞳䲟琋⹾䃏壐㳕ᾏⳏ๹叧ମ欓㞿叁唘櫏⢓຿⺿㌮඙眼ῂ䗎ݜགྷ亇㛫ᇐ琎ἕ翦ൟ෿溶㊯䟕琑待朋嗷䰀溠慷恔嚨㿥♖䮟⦷὆殇旙緁屃潊攒彽层矇榓᐀ῆ穷➐媫嵬是ỳ㰙庤㭪⢑⏒㛵矷疑㐌᳒疮⇘㧢῎滯䔾㨒布槯䚔⟸㼻ⅎㄙ琅杜社௸㣉帥泇㎝ଛ湁柎叒宂泍礖殘ᰘ䀕棺ᗝ⠌ഔ擷劔П᱾犎ⴞ淖㽡欎▞叼㿟䭯绹捠璧㏦哖篥彙焬徐䍭䵦㋮施㎢᷎琿ᶛ᠎㸢泾䬞঱㝅摯欒ᰚ㵶㙯䞖۝㼪✖↔嗠纗❞冑喿河湎唝猅㷱繏㗓⠇㸩ⓞ≴㮫滃枲枙ϛⴵ燶庿涧渚㈬Ố瀈㸩䔛爞㎰乕皻䶞៶幫浞ᶟ৬緷筟ὸ応给懿渚䀂㵃糶ₒ淃庯桎㽔㟐巽憏礞㠅屳浳圞Ꮥ㲗磟栐䍴煝崉灛华㥘伏㿋Ẵ᪖澋῝㷐߻坭ᖣ燳呞ℋ䐆琷䛏㨹惟ᣵ̖緭ऱ㷷猩䕚様☌޴弉簏橩č✖Ὼᜡ崁烟微挛〆⾰绠ᨣ氷⋌㤒⁁⽨岛凪僺⮚持綶功穿泿វ翑矸歞糠໷䢚䬚幃瞼Ǌ㰛旯ᶜ䭔仾䄃甃玨喞ⶹᐋ⢪㺍㢒汧Ȝ簫㿱⽞崲痙堞䌛耄㚻Ƭ硭槠圝姒揷ᮃ㳘砀⨾疉и䆶囄箍慀䬣眒啥᝹Ћ㐣䂞粹㌃埇幰ޛ挠犽ੵ䇪㼤ᶜਯ䈎浘篮憧ヹ䇴䷲ಭ捀ࣣ劁౪෱ὦ焺٨䈴⓲ᢠୃ⺬厁䲡损禴㙡Hࢢ䱮凉Ҷᇌ䳲⺬ᴨ᣻㉷↖⟹ᄄ䭣๫汎䓖᯼䖒່乔㲤w෼㐺二⤛怋俚氻ᨸᢿ⣝ᰐ揨༼䖗玩唆䬦根ߎŭ竰ⓠ恣緵㯫⼻粹燫幁璙䠹䟍盯禇柯ࠝԔ䡆᜽㕻眰㇡䁤6澰Ɯ⬗惻⇽漯៯Տ㸒畨ノ璦㨆檶䆵㭧提幄笮௭㽟峥癘▖ḛ嬎㡷ᚒ竟潿⺣ᮒৰ煐䌖凩䆮䔦‿ѣ縦禘᝗∜缭燡䃵嵤௄㌦㹧ྈv۠۳挏⣼演࿶罽㲱౳䔱䯛吰䂆䅶ܭ䋣ऌᓐ䟢㮙粉ୣ夲ᘛ焴め慶㦐ᎇᄼ㌑偆㾋䌕ଟ亱爊渇ん㹎ߛ歈焜າ灉罰嶞ྛ䂾ޥ䔂澸䇀㡒᱀敝₩䡉潙΁༠ℱ憹夽囐ѯ憰珍㞒獻⃽∫凋崮㍙ര㢑ơ堣戀䥂ᐫ᱓䮐㳵੟䭑䮛჊垸ሁك槏㧵氭䩉ᄘ捝ྃ䠁湦紿碟兩㦶戨摍疬㉑㹰䏛璬♁➦ᮊ璋憍䗃怷ヅ⨮♝ࢢⷍ࿛䔖ᄘ⛪ᶦ憠ईᵸ柽砬ᩇ睂̩੘㐁Ꭷ煂޾縷պ኏ස箫寨妉̽੏姡⛥犏ᱧŶ孎昈涝ᖩ牑彺⊺〴⃶睙洺Ა㈃䞪ጨ汣厩䩕焗⊊噤ㅑ㒤梂䲉⻼碆ဤ䨝㬨懰䂢⊺畔㣑獧☆߆真䔖Ꭸ梃筵੘⣬ᗿব⏾眧ऻ粏ŷؘ᎐䗝息˽㜺Ჽഏ剁⡇ℵಌঐ䚞᫸猳厒⹍࣍瑑୴⿺吥㜷取儦㨎Ꮥ㚂ڨᡏᤊ㐫ရ䉆続ᛊ侹ህ䞱Ụ疢ȫ兆䓨⌘焼㘩࿦چ璄䤦❷揠敬普剀嵎ጿ஝䐩̛䨍牶溰⑦ᴤ䢲厫ु撤ኼ䱼ㅱ皛怷ςȎ▁ᥤ涢⚑晎垃戨䣿䢩扤䢵⁭爖⧎Ẅ羣㜬ぎ够ᐘ䶀↩ᙤ䢎沑㇌◙ᡴ䞳ご翠ᔍ㕢曵䳉៥ᰲᒀ䧡✩ᥘ哂焯ॖ㣈剴প㟾敧抺咂⥈Ү洗ળ堫⥖䮝⌑࣪㣱嵅ा㱩㇇ܹᆀ渃太㕙㔐ጜ䬊㰱㟦䫏㊋暱➞ᇸ懝庮癛࣠ኋ༟埩箤沽⊈᫶✑⵨㧕ኯ矮Ԙ⋟୏嶱໺傽涪燳秾ᰩᙃ嬩╉㾝͢息䝩叧㊵媎⧷䑲ᐈ揲㡩ๆ澆Ό䪼㌉䥻㌇ᱨ繟䚖ᾔ䔳壨ѝ瓀䈧ਬ㡮狆弳橸熝┝ሠ忲਩㱍悻厰䪣䵡拘唷ቬ槙ڎᝁᢜ㮮勺䳝̯૲ⶉ糤冼侹兦➸ᦈ䅲僪ᕆ烀ቮ俦␉۹া㷃䧜擑ᅬ怃湪噙咠∻਒㠱ڄ䯄暗⦁䔥ᤏࡲͯ絜ᓋ厜瑢ㇺ͇Ⓐ䉤᥹߫恭ᴝ填恍ᓁ㸅书ォ▇ࢲ嚍亄▕溌梒╪凳哽㌉倚⃹♘檿ᱨ᥎➃惴䛓ݭ哫撪吙ූぱෛẹ窋᥎栕ဧᡳ౨䥘泉Ꮶ䠶㊞哦セ᩵猈٫ᗐ䶢㣮⿮ⴜ᏶䱶ⓡ斅䰿๦㼛┧ᱼ畽嗭ń᢬牽ྡྷ⯹凅斅硭㺌♕ᆌ尕◮㍆洖剢ຖ㵙䞥庽窌穲㨭ာ烲毩㝗泖玷඲㖑⌅ኽᙦ䧋⒯჌璓揭䝒㲫∳䳘➙攇㖰灣妇♖ᆔ厒⍯彊彭獼䯭堥擆л♹禡䙷៤䈓Ŭ㍎崖㉅ྰ⧑྇স䢚祖尓ᔜ痽䋬㕁├䍉䋉ࣁ游䨴桹⇍ረ槲ᗀ售湒桺䍄よ⩨昷噪椿粍܈䤩❣䙁瑉㊞䍶╈づ䐡䑺ᢕ䜃ڸ楐断匪⣄ሡ䖶࢑䆢斤岎䤻䛏ሗᎠ淂̗݀䄉啧䨞⬲ਆ䤺嚀Փ敲ᯜ漌௩歏壋糊伆┾刴煏⪂ե杘囋୲早ࡂ峥玧௶㱅㚆⾿寁װᗿᰬ䊃摉䥒䊷爮䮞㘹䈄ᆳÖ䤷梺ጼ乲燨Ú㴕㈮䰩␎囆碶ʅ▖⟤剬侪ᅵ᭛㲠䮳俾ㇹៅ䉷䚛䕲ܕᮢ䱫‫䓚唗丅ඎ┩呧綼纄ᨉភḩ㥍䙊ⵅ抣揬⩜Ⱉ⤅㊰⥺ᥥᚱቲ睌敉Õ挓牳䲡㔖↵挻亙ᦗ▻ᒢ瓒浈䃐紝妯䱾䦙㐷Ἳ᳔ℭ板ᑢ懓坬Ⓟბ䪵శ⪉⨶徳٠禁暉᢬绢歉ၗ㍟猌⪾㪡劶枾⦟ṁᛶ᭤凫瑪䃔犬汦⺒㸥̇籷妒Ք晹ᛴ䏫Ω惔粠扑⵫䂅勉㹽亐早ؓṟ੪ᨮ˚㋱㌴伶Ⲗ׆㘲ㅣ熋ᭌ屜斫忯ⳗ糢䰟仹ㄵ嶷ᅿ妑榧ᔡ᭲之䴑㋄泫䮺⹅✅悵ま╶ᒯ៻᪔痓塊ᫍ犩扞⾖⻅ᶛ㶱⼨ᦞ枣ᥒ悒咨擌હ㉥ⲥ㝅盇ళㅼᗅ䜍ᛌ峊么⫒勎䭰⠬▙䂇ᮻ祽⥭ᘷ᷊晫Ⓦ拃勃獉⿄≅ആ楾祵祶囊坈立⍎Ⓜ㋴䫆ⶾ⚥⯫ᒹ䂄㺢埉ዔ帲拎䋐夝ጀ⣜♆㳆ㆰ窂㗩基ᕼ眳Ӯ嫉⃜⩻⼀サἧ敲╽⛽ᔢ᪺巒ຮ募壗᳂ࣕ❕⺄嬳禒䇮桚凯Ꮚ榨睵檫ᏽ⢥❅䤅牱婹爘囖喘祂ᖪ❂㫰૳䪽㋉汵㱲↌֭栲帀䰜峱⋗夐樷⨟䈕㿷ਅ䶒痑ᑒ做歃杋糈嫧⩫⺕㵑ᦵ䦏᩵㕚䒦届刊䣂⍔竑玝⪵㸵抶敹⒗疈㘊唲燊Ӯ彋Ჿᷜ⮝⎙伧㸹⚍畚啻ᅦ稪撏付ۏ吁ㆢ㇙㳶浶↣稟ᛥᥔ晣㯋潤᳛欋ⷬ┕潷特ᖆ旲埖厚痪巏廃ଅⰛ⯭㒹ས捹喜㘃坑多禒㏈惚勔⭭⨴㮭僆㹱ͮ㦄条囪熊᳋Ⓦ嫤ᨣ堊庅䳦歴奦ඳ⦚帙ᨋ⣨廛㓫捈ࣦ㥭ᚶ⓸喂甹嗀夺渒㒉䛃⫮⋛૆⯕宴䵿啣㒦嗮咆䭒⟪䉏ʾ᪌氃⇅ⱻӸֈ䶸⚢傚䠓痏ὶ⛠婖⸫㴹毶䲲卻喊㜔処珃ṋ⻇䳄嫖䰑ⲕ惴❱䮋ഠ㟉僜啪䯍㭒櫵歼࿉㚭㈶᳻Γ䷅哚圆娣䇴秄䜘㎅䴕♭Ô烷滉䈘㓪徴傋䒊䗔᫅⯆泳☕䇴୼ஐ浿咗␚潃巎œ勛嬛ⱙ⺵了ٸ筻主响咸筊䋩㧅檺宪䯋㩭喷ヽㆉ淖᠚徂仪䒏㷏㛛䫌䷎⟍ඛ὿歲涣㓝场兊ڏ◗⬖䫒棴䚍壔楽殁⸝ᘣ带嚺斈硼໇ᭁ棻ℭ湶桾樧جᔐ棲㲩攪࣫剖ᅤⰉ帴火ᅰ憖ቢ≂丅ف⣥桕෬⓱学㤶潈煁䛦ᡬẃᓢ‡䱓⌙䐌㎸⦁֧瑲礷倾ᣁ嫄垺䝫ᣗ朔᨜櫥ߵ撕絳婺ᶤ㖃᫆䇪㆏Ó᜝㎌汤㨍懶廷睻嘃㙤尰媋㦊Ǉ匐挚⸚₥ᚗǱ⾰疃┩兔敻ᷬ扂✗狄潪ℽ䛔件㊷巁㖶។剋⎊៚ᛉ嬞泮㑝淚䇻熉ᵃ㝽墆抛又勎泫ᩔ次╝຅叿構ᷫ㞽検䑚䃊䏇亭抙Ⳇୱ箖ᚸ瞂旮皟ჺ扚ው懁✓媴澋㉍笖滸ྙෑ癱勾格渌㓏⛒㬋棇▭㐕壶煯㴰䝇床峺⯊ϐ亻⫹洦㲅㗕㧿;畐疋᱾䒓☎᷉ສ笐浧ℵ䯔ㇷ亱縆㚹崒䒊綌ⷕ笂㩃椏⸍䐯濷䮝攦嗆偞緺䐏㿞峯篳漟㹮ⴖ㝵ᾇᵓ瞓埚固宫狙㺡⨶⾾⟭ด᫹Ė綾瓠㸎尦᷋◓嚠签⡀濪琬朰䥵綯礀㔾䈊㈈杒㛎ᬧ楟㲣⋗⳻䵦㶁盵჈些淯⅁ᔊ੠ᵑ㴭ḭ㄄殜䵍㖌忞抒ᶍ嗜↦㩿潚┅崮寻⃣欔㖏ῆ帛刌叛༊㩚䲏⛅ヴ⾺侔㈃疀㶾䰻寋䇌⛂⶙棍㞍ᯔⱟ⭵䐅瓊⚖氦ҏ䂑⇸㮼ᮟ㉣♦厁焅絾࿗厞枛ᤋැሀ窘亟ⲵࡅṴቶ䎎摍十扺爿㏌ഘ䟶樠籭ォㇻ䊜ᶻ疷唡癦⤊࢏ᆱڸ瀗⇝ᜯᩒ喙⎗簈㑖䊧᷈ҁ纵ݾ䰣㦃炭⳱棷紸೰㸾汧⮏璐Ǥ䜶ㆀ籹摔㹠睨揘䒄㰗ⓧ慑撆ㆫ嬆Ა烃䖯ਗ਼焑旬䛌㜐吻㪉◑䛿䝘俈抍㶬⑘ӳ姍ཤ失梲᠋⫝㇡ᬂ᮪⫍̗ٖ䤊⥎疁兑缧倽濗ሏ䙂桭Ᵽ羭ܴྋฑ㑥ၖ佦㎐䊊狣簐ᡤ敕㼔偗❢畀㒟嘦多₾槉ңۑᤳ㽝祅湗檦Ư೏崑儓ވ䂝滙᪗淐煭烔࿵⓳䍔䵂㪞猓刽⽛凪䟏涄歵犗㙒⤗浆㟑喉淆抨傐⨄ⱡ 㰮棆౑Ⅰ捗ു桾䋧氍㲄礗䝨ུ澝䵬ᱞ攕Ꮷ皤㲡䢛儾㊟ᳯ横Ấ枃㐶呛䝽厧ణ婞珇吼䇞曶⩙栠熣䆭቟Ὠ盝擝懡欚尿窌ㇾٵỐ浳懶嫲㊘㏺东㔹媧␾㟔嚩筭ᢃⶳ盯ፑ䴝ᥝ嚀啮䭦曌㏅৾᩽ḟ⮕汮╘䩹䍢吲㦁實Ⓔ䲒廖櫣ᨡ≓ᵮ㭞䴇Ꮕත汉瀚঺牔⇅ځᲟⵓ婯畒祲捧࿭劑坧ᠾ㊁㦩♐䫰㩳ʦ㢌⢏ٌᗔ䅰磛瞦⯛䌉㪦␁め㤺婫㲲崾㞨僒⒪紩ⲫ⌸ប㑢煥綔呸㝺䗦璈坐姩婈寖牋㪾⁑㶁䫮眽⳥☉෶㦱傇ヌࢊ庠樼⷏⯝㽬捔棷测༆㦾秦璉໑᧍䟏ᥬ恑㯭畗䞋紥㑚㻱䰆吽ᲄຳ⟪淯⏙濯撲崗䷕䲷幑弦ネ懤ᨒ⠌᯼梓献䣸㤚䌬些ᑮ粆ῌ庞㇫➯Ổ箳媕楘羟Ꭾ俲呉缷䳈抝樑✓棲摹㋭⽄彼卵䱊㶲昺僊激旂扸姼淍㛬ⵐ㴗௟㖤㺞澆ㄺ঒ựឪ买畓㡭㭔澜ጱಯ唱崆綽⦈憠珝ᶿ伳␭坐ആ⨑⽖弚昊憎▔旴噛Ὢ羃幌ỻ猇䎢⾘㱅䎶傽桐喩ឪ婜愃㈯❑⬊᎑䳉㯱耚圾᚞嘄βᶹⶣ࣌棕ૡ淧坊㢡⫆Ȼኋ熳᜼ⴂ牓绍䫘᫶⭵ⴅ㙕并垸ᖆ秽䚞棰撓濍擔枖㌹㮅㈙紦䖹抓◿➎床憫෭嫙礋୞砄㾵栧㪿⛝斣☩橲滭ᵗደᴙ吞ඩ㐕撷⣸㺞仙垿᳀柫䲍糖Ӹ厷๎㰵甫劸䉵ᇆ堖椕㤋㵌᭕䣧揳࿣㱁敇㵾⎐秹᠆娌樋㭌籐䅭⎘൙㩍兖਍ஞ痌杊帺拃凎⟱甔綀潎ㄭ婶僽榞姳圻὚棫䯎睝㬍⏌洤㜅䥖௎妘䋓䠜夊粋哖᳐✓䮭్㈍暇姊㪐ී柊孺怵界䱚繳ᯪ睱㕌圷竿䷃㟙帬秓㬯䷑挅寱汮㏥喷ں䛝㫵噹ᷦ濣ᯏ巗ᜌ歂汝㰕祷硉⮊䷓䰓᷆烓ා㗚ㄎ宝⳧ㆂ懗৳ᶔ䧳㜙嶸恻粎寑价寂濻㸒卆秸底淩坜䤚棋⿏⍚⍭宺ဝ㵽將໹厐嫚㛟ᴮ段僎晱玄㰝昋㛭慇ㅾኖ෾㚲嶌柋ȍח㫩⮹ⶫ㫍穆᯹Ꮪ凼ߊ㖶糛禎筸绲寞澙㎹䶖櫺㮎䇭㘸᪎搵ᜍ濖滪斑溗㲍瞖䧸檛喫㚅幞竻䭏㭚ỳᕃ⺠猕曦潾ປ深暷娚珫祌⧔Ǻ箙侃㧝䎗瓹澕暽囩ヌ羵Ϗ煒㼚玡于㏭眆城徍ϯ癐㸯㍛氿㏐䭯綡瀇㰁渚䗿㶜☟歫媲粧⹗ᗜ嬘宙溞㐵匯儎䄜旎๺嫑㞧䔏᷒泭㵷㗇㤭儖ͺ枃ය໑崴掃砍ፕᬌ筓⿯㔙窦ᑙ⾃␇砓⿡捻䃌䏝᪃ᭌẪ䠙惚䱍䣴⼖੤㆕ଫḵ⃛ᝠ䘒盔䈆䈶㮊↕⌴ᙕ核⹽塎ါ溎嶃а஥爐䜉ᯈ䗒៭沑岫喦⣔ㆁ筕啛彥䇗౹ᤙ䖫垛壄歳䆌ಙ䇦⭑丑㰣䰖痾㤌槢盌㹎簛攽❒⇥㰄減ワή稽㾀ᗍ皔㴩樧䛏叛ྱ歑ⷛ弽匷پ℔᧴ཱི彡炛䆾沞ም䝦俞ㅝ綶叿溁⏢㜆㥀瓋⟯咛ᴟ䝂䴛ᇓ䌯対洗㶭⋢妆澇冯媓۳㖐浿ㆃ䈧䉞崔⏁伷娺璇偯䚖缄枒Ὤ眓䋮㿿ບ減❋幋❣缾嵑碆ᎻᲤ秪妊婽㔖ϱ⩛庅崕㎿೒伅䝷᳠玃䌖Ꮉക㏜࿶㺖瘋㞏熒⼇䞄澘縓䀯䴌厐⯼⯵嬿䠷ⶽ榙官⟁稍㖠摷ᱟ洝䷣亮欆攇ӏ㪟؀㖨尶扃湓⣟猝஥⻦㯁笷̎熝旻䞪ἳ桫妺棟緖⮠㙶㢙樍䂿ᖗ椃݀忲翃欇ٞ䎇䎫砘㬊灧䮽ᆓ旭果弲瞋䂏㑚㤉毹࿅婭混瞾▟㴔䬱ֳ㐓䥺Ǿ㶈Ꮊ⾬ᬭ絷㸍䦉⶞歱潸矋樖䝘℁᷎些孕綫⹽玙෪㜯漬纻亗㈺㴒ⷱ機峕籷妾ஒ凢栟溡堣翖ᓟ亄෦皷Ẏ瞇᛽↛໫᜾畀皃犖᝛眚㰄湱㷙槝᰿⣸秲堒೘璭纎Ә紗縁澧婹禗罾䞛㋶䠋度盋崚惝䳁爍⹘㫖瞗県㪛ข⬢᱂笃䄎៟嶎搗ݷ㺱犛䡮府⇤坖䶨瘓䁇ⓞ梓冬渤娭曋佯⹝⭤㟺ⷔ矛吿ボ徖ࠓ　练拫矿ᄜӿ标作熧妶㏿㬙彂㝞㰞晷◽斝∑࿴涂砫䢏䃘ș䆭⻗࡞綧曽⶘哧ᰛ嶗㗙䰿燛䈑箤῍㱹綯㊮儙⸟㍙嵮礛݇墝㦗ࠁ‐礝汯ᗼ㆙◢焷ೊ筫洛䀺刑䯈濁㦭纯㣿⯴揾佌㼒瘃差⢘挟珛⩎⧥睗㏽ᾝ㏱Н盞縋䃶旟ጊ៕濠㴦玗ㄌᔞᙻࠌඡ礫䯧凝㖀᠍Ả縍拷䭜瞐㏲༱㲑紇圾Ꮩঈ䏤徇㧣曷㓼続᏿埲䞞畃榾撚殏᠔䨹㭿⚯䡜憗剼ឬ㳵糧便Ϛ䬉堃Ồ筣箯䇯窗握㟽㹾瞇冏୺垏掭幦種拍ཝᡔ憡〆䇰偎䵨~௟䍶੠夁≽䄉㊔梄కӄ糰嶩㷪⯇縮䐆⇩矁㲼摺䨁⟠粻ߎ仩敘倹䀢អ⛉約媾瑵㞝澥ٝ磢怶⌍㸌⼗廠妧戫ऻኒᥟ؟㴨层揩㩆瑴࿕㮒㣱彇⢞璅撶摪ᖴ炲Ḷ噑␋⊥䊔ⳗ㌄殖౵琹㳭Ẑ㸶Ᏻ㢀帠案愾䁽ᜅ☰塧䰳ᑕ拑泆ↀ禠䠠*ψ$偨ࡸҠ怦娦剔û揬̠䟑䕏╋ᔚ䉾ᭌࠉ֧摶堫Ἀ࿳潹孝徔绫⾻㷕煕昿ᶟ⢓毴ܙ᭱矷嘌┛⼃埲㿍䀛枾䌽珽睅⧅紫ᙿ禝ᜨ堀⏪绐䛏䡓ᬝ咠桽㸭穗朔原丙㟡僶籨ஏ买༟助澬}禅෿◝✚握潞罾炰笖劙ଐ䏑⻐笋曯㙟㭓燬琅庑絃皮垙ᚖ燻彍 Ⴑ権㾈嵯攥喨㐗♂ⱪ罈䋏嬩`᠝䅍㾫秷斟䎟ฑ⿮ふ糷睿緞咂㠅忇ᇽ翜㑏ᗝ䯔㐉獆㱫㌍伾㮜孇寴㿁侑縱縚祧爻栻塷ᠮ悼㗙攒⠂槺⨦罄檈㇗硋犡ߟ妤ẞ␜୲ఖ氎㿮橅羒纆粏篦䋗掏困ᷞ◱ရࠦ㰁琵忟偷縼␦㩁眫斛䉧⍆ῼ矘㤶㬏௮垬朰繏岩㡔㈖渠㔏㷎½倥䇱䨊嗱Έ㍀Ẅ堠Ȑ↔᛬䁒㫜ٔŹ籐ԇ矿涠╈㈞⸑⠚瘔⠴⁄澩«㺄ϋ硰ઠՠ⇟⸀娣丛栩䀏᮲栽硽ₓ䇸䊤ƴ؀■㘸⟸樦湴栵ⰻᾠᅼ绊粐ކ䗙⌠ነഀ瑱娤İ侫䁄羱㾃ǆϏ硸ྜྷ๠㛟┡笜㐥栭㰈恅恡୙㸡䃜Ԙఐ᩷䯿ཾᄣླྀ耗༇翻㟍简绽䵣笒㔃⾇䍏ᄾ䠣䩻㠫翌໮|䃗⳾㲰Ҙ೿滉ࡀ漞ᴢ堧䈯栴䡐恪₽㹆˫禸೏榀⼟๡༘ࠝᰮ䀆濰Ὃ䄙Ⴘèƴ঴ఀ⺙ᓞㆣ⠥澤栌࡞ၿ㉐䆧綆٤న洰㜈ᱡ➢ध݃䰸 悂惔䈆Ώ筸ැឰ㇠䅡㣠笧ਬ缤㡛恩悪䈕㳊֗獫揿䈡⎮|Иᾐ瘋对箼瞂㛥帒楲噛晫䯀撮㼝㈙崑䠷Ύ㗚焥ġ椴ۏ癳撝儚a䂬ጤ䈫尻偆ょ倣ǿȶ۲ఘ᫐㍀喡沢㘦爪氿䡁䁸჋̛ϼբ཈ᚐ⦰䁂ᙣ㜧悇尿俩⢊户䇑͆Ҝज़ؐ㨠࿡幣䬧刨ȴᑈ࢈傰∂䊸ݥǬɰ♰䱁㎣⣊㰔㘎恞珗₲Ṳˊ᧥瓔ᾈ㠕ቾ法爊匕嬇毠⧇睡廤䊚ڱ烛曅䂀痾㏩᎙崧䨷沱⢛惖⇳Ⱦڒ෴᭪ް愡䍣缥嘬Ȳᑑ忖惇ǛͅҠΐᢐ㏠瑁厣效ጨ栵㡇㿋ᄅ∌䋳֊ఌ䇈⼈⎁刼ᦧ甮昵㿷ᡠ儕䇢䍖ض଴ᴀ㰰痁䡣ᖦ攨緇٣翞Ⴅ乨䎃੊炬ፃ䩻េ᧢ᜤ娪࠵痰ᢚ⽨缂σ筎ྔ᰻幟Ⲿ䆣ϒ᠖ᐢ偗╍ネ缕䏰݆ઌ᪸㕰箌㰢栙␣爺⁀㢞㄁或ͧҶ୒╈⋐䠠掣喤儅帾ᡞ硶䃧懋ࡵѤॠႦ᷐寡т態㬨ⰱ籇ᢟ჎⢢䐏筰୔Ꮠダ礁䍡Ꭴ䂪嘻ъ毜Ⴧ↯洷ԣᘟ橋媛‡Ᵽ箙⢩簈巸ᢃ住溁䋽ࠗ熠ᵻ介┾淼㞦䘩ℾ俪ѭ悸ሊ䤀䛬ගᲰ㼠䘱㻢塥㈭愷ぉ翑モᇅ䏫Ҙൂᵘ㰨炱產瞥昐㘶呒⒓ヵℲ⋰慁ඌἣᅀ䲱禢牦㼨搽䉐㢉傱戆䋧ڶࢼᩰⲨ矁⩄䗱ゖ㨹௢ₔ⼡᫸෱ԯ皈ᓾ偯廜箥䐭紆㯸ථ⼭測渒篶瀮䖉ඟ⺱俕ᜦನ㸲ቒ਴䤔懖⏙שฌᱠㅨ丱ජ硦岨ᄱᑐѹィ䅺⍠䞱಄ោ぀墱⭃て䲯䄿剝⥅䣮憌㓰䚵࢒ᲈ㥨灁嫃ᚧ呱娵ᱎ桦焆䛾紱Ґ৒汗亨愞ق篫岒⤍䑁ⷙ㭖ᅾⱘ䚦ഀዔ㠗ቱԜㆥجऺ橛ᑢౄ戙⊱∵ཷ易ฐ滞槰⍥猩ᨰⱏ硻䢠ᆥ⒠䕕༒፸ⷈ獁ໂͥ僠㴺ّѬ₮懦⋶焭ྜᙴ▀堁❂㾧⪪紱ᩈ傇䣻ↀ⎕㫐ൻ怴㧏ၱ囜ഥ燗䤌῰ₖჁỌ≤篑࠻摔䤈䥁⳼爛稯焳糶矄✼㹢璀嫤瓈∗䮲ቮ応ᔘビ墦⼩⺪缵㩽ׄ䅓皱⺥䃇⺬ㆂ╚㨑ᣭ柢叞୊伜緱礫皑䅥䛽⯀熝璦ု䘴ف⡨ᢸㄨ㇡䗣ॏ悬⣰篱㇃硥咫唾婃徸⾛ṿ絫爛睛櫘㊗㮞₵粚篶☆᳧㡬⣝冴ᶶ㨽๺ᔠ➨璡口㈧亩窉㩆䔤ࢼ凷͚䒹ຜᎠ㣈廁֣☘ᒪ⌴削呪䣂懀䏷ݜ㓂ᛠ㪨勱ލ᧚儭斆婈ῆჿ⅔瘜䘽瞼ၧ夃⊶䊂㐙羓ḻ๜湘㭑ㆹ≳礻౬ኌ㳨姑滃剤㘕䤶㿢翆ࣼ熵⊧ۃ൲ᑼ㯸崶䝢䏚ᚩ㨵才㏄㢯⇜Ϋ䗴㘖᱿ᗀ婖䟬ᴧ眯䔱၅柝啎煑搇秧๯瀀⢘嶁峃健溨ኮ㙃ᲆㄜœ抓䙙௮ნ⃘老畃慦㸓礶῿ಚ漮焾揰穔െᄴ㈛ᑱ愣Ⲉ⠒ⶁ㹐硺掃懃㱀㮭皁暴㑞㊡ȃ࿧⺩䰂ṍ籬倯熳挌䖿牸ᰜ㒈纑燃盦⚨㔽ᑆ㒖ᣂউ絁⋽ชᘬ㲘突刃㢃窭ᬺ䉓粞僗凿䉞䜞੾ᆈ⌸焱⽂㩤熨㘎幗㡭ࣃ㋰ዖ碳௥晬⮐盱棂㔦ᚔ琺糽ʆᝲ⇜⏼筦௞ჵ䈘䲌䔂㝦䡮炶ṍᱤ磇关捲ۯఞ὜◨婑䘲䔦㒪挲橁ᱳ碣ᇩ扁䜁䝖ῢ㑌₩炳⹸ⶭ簶煎䉠Ҧ৫抨䝭໲᭔ⓘ堩ѣ䩄⮫྅恅㡬ҭৎ帋䒯砖ᙣ䆗㕑緃㓤澷匵⹆ឣ䵓ौ担᩾හᶘ⬈䜩⑰屆〨 籒䉩⤊ॶ搛݃ࢱᣜヘ璩灣㹆塯碳㜦扩ҷ爂⋨▤䭁ᤲⲤ䶱ẳ᧧瀨ᨻⅆ沝ӛㅩቜ䛨䰑ᐄ㚐湑倜殛䀗㬺婌ᒃ墿ㅠɪ⑍෼᰼㟧ᨩ坣寤䱪䜼晇㪠䣋৊̢♡ඹኼ➤掩⋃⭅㾫璶ᅐ㊍墺凾ዦ♕࡙ᠬ㢤梱㾲ⅆ䋠ⲿㅀ≴ᤄᇈ劍ᣤ䣹Ṵ⺘玱係則岯唹䙂㊁撼㋅挑䞷೾ᵲ┰浩灬篤垫穄托㝝ैቮ祜䫾ᑋ䞘䨁瞲ह㮴帵ဥ剠┘⦼ጌ⚔䯰ᐪ㧤唩ែ惇羬碸╇瑦奟凐勒䗔䡅ǲ⪀坩Ể儧兯粲ɦኜ䣼⨎ᐑ♨䤹ᑪ㠈䑁㤲楄ᑨ劲㥂ɹ擫煤搈䗷ಂჼ⑃ኩℂ怤榨䀵敄φӨ懕ⱞ✂㌙ᑄ㑴筩煲嫆╬㴽᮹瑮彃⦨扭ⓃడḔ㠤旉熳⥅塮墳祉ᱱ䣈䨗⎘⠊䭥ᬐ⣔噉ᄳ桥敨碰╜橲唌䉳≨䝕୅ὔ㰤啉䃂䙇ʫ㪆䑓梃ᒿ⇥ጝӅ牡ህ峄䢑ტ瓧䎩咲ੌ䢔㢪™匐▎ცῌ㉿㓩ѳ䅅Ѯ⊸ⵋ䡺攘ㆵ卭✬䨡ᄌ㥴猩恃ළ慯⪳ᐳ⪈₭榋十⅌䳥ᴲ㳔烱㢲孄ቩ沺᥏㉪⒳樉቟却࿄液㜧㿉ṳ矛㭩؁婐粑䴶⦾勹➚䣉ᰊ⚴䯩䚂叅祪窉祀沙惒ष剳ފ䪑ᬺ◤粉纲ᕦ睩⚾䙚੫Ӭ榳Ꭱ⍎䬵ᢪ㬔䆉䁳◄潫檴䕞窐ᒿ䇏⊿➨䢥ᘂ㞄煉綳Ⓟ暪緄湛徿璻測揋䐰瓙ᬊ㐬䷩绲㲸侭ᎄ㯯痄罬幰ጲ䛠ࢉስ媰砸皂屒㦨ᔍ晔֯⒙ㇿ㳩砫ಈ╯儠ᣑ▕䨧㊔㐎߹俄ᾓ᧶㏐寣癶᳐዇ℶ疂གؑ唅噁厮声措磉疉᧘⚄欉糳濥⽨㺶㿻Ბ唘䤪劋◆䲳ᔌ⺐糮ል䊆簗ذ൓沛⼰঎匛♗ਝᑚⴘ山⨝杄享⦼൜ො㣉䥙厌❱䢫Ṣ⩌䬹ⴃ碅煮⚸䥍穾ⴅ廧ቻ䞷ㅱጢ䵤䂞ួ㲛狯ጼ扌屵ᣲ漇拪擉䣋៤⫌䚹ቸ⏓箬⺾忮噸Ⳝ樓Ꮊ杪三ᯏ䠘屹柲ই睯漾ϱ≫壳䦎抽⠛癆ᕓ僄壹洲ᎄ⻫戆⻠抛㣃ॷ抲⡍倅ሺ㔬改ࣲඇ㛫冹嵄ઞ泖奩劦┱䪥ᆨ㸟⽹ᱢ㽸ۯྋ桟ች洞港㍂䞎ଯ滰Ⅼ殑Ս狛孮昉⭇皃ⓙ樂搨◍䭵ᨶ▔囹㯳㒅リ䪳䍆⪌⓭䤼㏖♢伃Ẻ☴弹䪓梆⍬庼݆䙡ᑻ槗ᑶ✍䫽ᬂ▼硉㚒岅㫬媲╌䙳㒡ᥥ㏱姖亙ጿ䄬䶑॓⎅⓮㊻㥙⺉磷奓㎴撝䱇Ḗ㤬濹◲ᮇ⧫攻❒ᙠ崈夲献曓䦝Ữ㙼戉ೳῆޯڱ問了ഈ楬㊱⌫䰨橎ㆼ廹暒伅◩㮳ᝂ檁甙㦾狮旺䰋ᬌ㨁㔞⇓㞄嶓⎳坝檁啪ㆉ㷹☲౑ᛎ⤐怹䃳撚㛕亹卋㣓ⓢ৹叝枾丗ᔘ㺼䲉̈́燄煬⚿୚婩沿ॼ爵暾䫇ᕦ㱌偙✒ȅ׬ㆸᝆ他ᔐ㤽狭▗乩ჺ‸堉紙笅偖劾ᵛ䒋擽爆㲛◷䯱Ნ㛻㙙秽㤅⢒㨍㭃沌羓঴䎣䣵䣃ᖎₜ䵙ॲᲧᯮ੪潊㹱泮秉刯◶䩝—㹤笩缒Ć߭宴歀⺃Ⳁ秺䌂ћ䱸ᬞ㧼燹ဒ䱅揨⾻㕃ኋᓿ構獋䛲䲽᧎㠬䱙ⴒք㵬劵ᭇ๣佪䦬呤摮䴍᪂㲰䘙ଓ䮅⽂ળ⽛牽㲬᦭琝昺䧽ᇶ㘔䲙〒ἆ။羻材๰ʴ⧚剫⒯䢿ᤡ⅔痑ᠫ瀇࣯㺿ὗ纅℄ְ㍰ᛋ䰕ᄋ䍼碹氫嶄䮴洱痮㎮椉⹅㊝␾੏ᛁⱬ喎窳அ㞕ڲୟ䆀ʧ祍䉡曑侀央㏌圥℄⫇㧪箶㵙䅷⢰֫ዧ晕䤯ዾ㜬䒥Ƴ狇⑎䎳捃窏ʥ׿卒ⓥ౧᮲㭌䩙ഒঙ੯න̀䅾㴁榯ᎆ搳䴎᪔㯘䖩淍┆⦠⺴ୁ䡨唏ԭ玜ᜯ䱕ᴡ㉜氥ᤫ畤硏䡸惚兠䌛ֆ␜ᒨ⼿ᐱ㨜䡥ګ愴柫䁳ᅚᅻ⊪ᆪா曖䡆኎✌䯉涓娵䃭ӄ筞檓㣔姤஀族侣ᚁ㞴旾横ᜇ囪び⣕ᱽ⌑գો⒬⺈姮㒬粙嬒ᴵ汊䚸罔ⅸ˞攝୾ᇦ䮃᥎㢂弉冪琇⵪暷ъㅱ̄秭䐲䟴ࡸ倠㜢䙥㶓焵⃮䶺⭘湩䋩Ņ猚ࠌ⽳ᘳ哂皹⟜峤ਓ䔉慩暟ᤌࢢ掅䗸䙰ᖆ⚔͞溤皇▪毆䧱S⒥ㅘ⵼摸昇掃᢫Þ剌椚糫ⱄ⤰ᙳ㝪䗕㎮ᚔ⪘儁♄汹眒瀅⹌䑵㥕㲓壕䕢㋰ᔄ乚Ხ㵤橙㒫椄ၫ桻兙ʔಱ椧⋧⟀⧸坪㻛ᔥ౪㭛ⱊ呿罇湨匞㦇੺栀ࢴ奁㇂䑥ຓ䦄歗待䣋ቲ匟椸፱ᓄⰀሏ卲俞䐳ǧ慊ၶ筟ຒኮ楴岹䟂Ⳑ媴㋜磒嗒ᔵ续徰Þ纈匎䦂獡搰ຐ姦ㅴ剹䖪ẵ垮䱸哅ⅼക㧛ઠ摒䤣ᓑ㩬慹ဢ⾆࿬汼フ↑䔕؆૭ᑆ⢻汐ヸ烅䞪皶塌䁰㭒⥴䌉▎䮫ᗪ⵫ᮾ㯲䖅涫峄㟫ᨆ屛㹹瓽禸狺Շ催咎⢰斅挒䮵ね昂䩔்˹䬄獳ᙻ䠼妹⢒珥汳禷◬ᙹ罝憗糵⥾்៷䷔堎㜒栥«䭆㸬䁳⅂ṯ拈㦳䮿ᑀ⢸岫崌䋅ฃ玵ൊ噲㓂㏍㊼ؕ䮕擩䥅比⽲湥⑫涶㻫咽泘乮宋稕戞擺ⰼ嘙Ⱳ䀵篪分Ὂズ棆橿ˀ՞୮ᛐ⨜寱あ者ݫ呅⣊㑳ᓖẏ೾禫狯牭䦢孑㩒珉嬂厵᥮枼⃧⦑ⴍ斨䮗ᑎ⿼姹⾂咁獪➶ἃṷ⑂祱抧䗷䯨垆⴯Ṏ⨢眵坪漇㡉瞷㣝军狆ᔠ匊ᛑ⳴ᩁ㸂珔᠓♴❏᥶˟䕵䫩䖑੸䒩ⲡᝑⵜ摅⚣椶Ử摽˞犆ૅᦪ⬀吡䡜婾ⲏ㈅烼䑷幡ᅱ糌䕫˻攠⩎ᘱ䶐孺㨒崵䁪懅瓉宵棇⪓惿敠஼咄▒廦◲箵㜫〓歨ɾ⍖๴ૄ禷㉳枢⵴屖䀟ࡵ惪榚䍊掵峏嚄㌑Ẃ⨪ᔳ佗ቮ⥒奥慲䊴䫍㼸Ⴧ㙱䫼旁ਨ撐⶗ᣵ㊪ޥŊ澶汏楹䫌⥣䬈㈌⪕ި⮒少㬂張熫瑶扊⾴泆ㅠ⬄◘Ⰹ▏䯌嶒㔪掅㽋ᅶ౉䆶泏㦉䊤ᗴ屌ᐱ⫐嚹⬒極Ⳬ槦㣍䪷⫘վ⫂攥⭌哤⻒傕⨺丅揊㴶᳋瑱拇ᥳ䌘㖷૎圑⬟ḥ⼊偅彋䉵杍ॾ泆ᦋ佌ը⫔᚝⺲做ⱒ滅Ѫ䘶㥬Ͳ䓞ᕺዕᕝ䮐⛭Ⳕ๱⁲䑕䗊獇ᛏ宻ۏڅ檰ᔾ⪺哞ⴐ僥㷈栅⏋崵M㱽㉏ඊ櫶ᥙ⭖坧俪働Ⲻ兵䡋਄㙍ɵ⍳ᚚ粵ᕕ䯾坁⺆垡❍ⲵ䳴其偫摲竔溈ᬉ喤⭍ᑍ⧒劑⻪焅榊張Ê፷ᛛ㖞᩽嗾⪌ᙑ⠮儂㻪癕及羷从ݷ囅憇ˣ㕛⫍⛞⡯ᰩ⏊䏉⯓礵ˈ䥵Ӆի᫹ᨛ牦埣䱳ᜍ㬪睕㪋埦੍弹㽝⣉犾哸䮑筝熉థ傿㱮崱ಷ೫呌Ⓦ普䙒▮債椪䧓ᵩ⩥ᨶ㩫՚⟎㦼入䦛䳞㺆瓜斒⯱ⷌ㑿⻑测⋶⽏୿⍎买㬜㗍㎅噃⪜念⟌筵王ᵵ䅍ᾱ㥓↌勉ᖮ氝خ䦖堕㽲䤥㑬ᶷ⭈╽䅉ᕾ䜴啃́啍⭊嶦㡂卙❪愵䏏ὺ㭞異䫏┩੒杂ಳ毭⁒尭「サ僌ঽ䣃䶟櫎㕪⬝ᜓ⽟ễぺ宕Ĉ⦵矍楿盕ⶍ⌃畚樶ڮ⺔傭⍚剕䰊⦅懯桻㻒浪ܘᖸ੔ᙓ⪞寺⬦矵┪牴孋൲㽐ᖊ䳓㤴㴮ᔓ䶮季㦪噵榊䱗₍敺懂絼Ӱ঴欰㘈䱨宛佄嫅咫簤枑ࣿ䃄ঈÜ඿櫖ᛥ⩁厍〚刅崽䢏悿᫆繨ک㖀ᨹ摠欯ᠥⲒ絵抋⁴ᗌᕺ櫕ᖚ㋲ᖧ⬈㞞Ɱ冪⑼盕弻䙷粎ンǓ⎜ˏᗈ檜呝⨚咣⟲夥残㿴独ࠉዘ⍸⫸╙ᯣᑨ槼塾✪柕籋廷䇏潳⇃ᖔ⚪ᗲ殲㟈濶卥㯜淥䲺ㇴ嗉㓼凋൦嫪嘑ᩳ咿⽹᚝ⵆ壥㤫擵㊈⃹㇀嵷⫙奝⯳昦⮟洩Ⳇ瘭ᛳж䛎哾筂㕹粻煓卹䚴Ⳕൾ⊼绵䔻͖ω⣱᧔ઁ᪭ൻ⭓噧ⱶ埕㥺灑┻㝗ڎࡳ䛌畤̖䶉樫ᙅ䫱嬓㣺塭฻埵㢊⳷㻚⍤ኲ瘌ᨽ垸檖圝⃼啭Պ㕗㧍㵺㓚㩡挊姞橜㐿ⴰ兢㼆熡⁺ྴ䆍兲䛂յ匔㗀ᯁ噜ඩ墝⴪攙⦻何墊松ב⹷ⵝ෪ઉ執⼲嗎㓚前ⶻ≖福ࣽ⻈纈㣣◪䭤朣⮬忭ⰺ抅圻珇岎ᅱঢ়ᕴ⛁䶦⬲㗍⮅傍⎶毭傺犤㖍奿໅䕳ᛇᔩᨦᕓ佺延㵚筍偻澃᫉板Ǟ惃欒昜嬨㔟⾵嗺て篅柹䬶ࡖ泱痗΁岬ⴧᮊ㙭ⶱ幾㹦嗭ƺ嫗㺉櫳㗌ṽ嚨㧠宇撉໅坓㿆柭ᮻ曔抉೶拙ᵠᛲ⸑吕㞔瀘嬋⊺癭⪋㥖惍䫾⃖᥿四㕬欣㑖⣑徽㶂斺䤻ᱤ֎䛵盎⍬檵⸂摥嚡瘫᭫㬆抍˺浕䮉ݰ৅䎃囊ⷝ᪉㘛⯅嘃↶弩䭻㣷䚈ヸ絛熊⛅浓᩺垒橈愵㻖埍㬺㻗碌澲峃疛㛏喽媏坖⣸寻ⱘ嘍汻瑛檊໳盌ⶓ✉淁ቶ圊淶养㊶佭揲絖➈⛱䛀料⪠⊺櫛޼ⴣ妻⩂泭ᎋ柛⿍乱㷙疍᫡⶯樣㝟⹥卅㔶粹㶺ᇕ⍍懰ᷛ箌㜁涺⯻喃砜槽㜲侕籪ᾘ៊ትᆲ俈競䡢則噲⵷ⵝ㔫⛚ↂ㲕坠琌擌挪壖◓՜晌ሓዐ垲壞帋揖Ռዿ緆ݺ媸㖅嫀㒍⢕傋⧶暙䡺曷↊㵸畎ஊ最嗺ᨦ圎௿ᮨㄳⰍ綺ᒕㆋ哻䗔䎀ڢ⸊孜㝒渠徉㭮祍橊悗澈㨿ᓋ宇嚼ḝ宫唪汥儛㳚楩䖌㤷⋌拽痁嵷泡浔㪶旱棁峇㫕፭痻应䦋滽ṟ杯଀䵶㫏圹準圶夦匁₊㟗ᝊ笴௔卦Ჽॄ㯣碟⫢匵㇖䅭彻ᐶ崈୾珏签⼂ⵠ㩳㜹⭱寇⍖忥箋厵懪懿凚坳ঙ䔨嫪疷⦞嫭㢊䂲欺ᶕጊ廲䯏տ⻅ⴺ⬒ॾ❜啣Ⅶ琽穻᣷ᎈ类䍃卤溪ⵈ㪎ᑡ浽囇⢎礙Kᕷஊ啽㗆睳᳛帖孆睽ⵆ决☎孵૛ⶔ㱳擵㛘楽⻻㖗密瘱洵唛⓮滭ݛ撗䛊䛴㧉嵩朜ⶣ㫇㒉涉嶗◪淽摚厔婎曾䏍㮞ừ巐㬹㔶氙剻⨜濽㼻┕Ȍ祻㫒佮䛺渂婵晾欋媣⇦六ᇓ䋔挋ⷱ⻎来䵎䲮㩑瑥榱嚷㈧ᇽㆅᓠ⺉楾㯏᭠༕楲櫫㗗䥩唓㽮猍柚㧕ℏ⯰⟛⭼໖懃ᮣ攝湇堗㣎妵ऋ仗㏊⭶病⼥⛞⸁㯝㚞滭漯ⷖ扝曛⬴孈᡾ී䶛嫬㶒篈瑋湪切㱆垽懚嬖ଋዺ柄䶒᪵浦竉瑽棽喗㳾簬ћͧ㋊⟺⯌୨Ổ絼稶㚥瀒嚇ㄆ䐕罺╔短䊁♒垉໩ⷍ䨨㜍榓咦⠖晅↊垤ᡎᕾ叆來伐ස㬕㙜欉堷⭖檝些ẕএ㷵㵄畼⛋㷛宠瑶䴿埇㋖沥ᏻ粄福ỿᯊྏۘ喢篰㛎⾜廙◎孕ॺ㭥徉䫻瓚筥˗䨑䬮畧毧冿㽎䣽暛䙵厎侴৞⵶㬃⶝狾癕䤛弧㋾砥⚚㜖厈៳翈彧Ẩⵅ䩢睗棖帝⾎寵ᾚ䉕氍庁峎♻⼙ᕁ笋坅澏償⇆狍䳛∑䞉旽⇀ð級෫簗㚧⯷廟㲾攝堦梇⨌査⟋㮝Ễ痿㪷眯椣嫟〾犝⎋䘕⠏ᗷ仙箉仢甾檶略楻剋㿾硵䄚噗Џ惺࿙杵ຣ嵤ޛᔠ瀌卟〡尝瀦―済㕲科潿绕㷦拞㓮潶尓⮡壭勺ਔ族灐篌佼崁Ϭޢ瓮ⲏ垍䆎璊欛ⷕ倻⹿⿀ὢǅ΄㮐ຕ槟岠朶䞝瓚帔䞋帏杻ྮ䴈习⳸⤓ଢ濥ή琶剫⊔ᒀ㣫檧縠橉疲抉ᛯ⤳味僁汞劼䫦┋㦺噃景桎‱ტ⅔ᤷ恎Á泆停婢棐硑ϮΦ伢挍夆ፕ䏤䍨Čٔ婱尠椦炥ధၴ帬ഢȰ慞䒸㍼嶨ᡨ㡹㝋ᘻ 㬶᧑籙㺗₊矌ᡷѐฐ窊ɕ㞳⻥瑅⠪汓妊㰭㢽ㄍ恦ࢁ屄ᆧေ䘾②ᢛㄔ懃㢓ێ໮䢨䕄ᝤ࿰အ婂庡ၔᬣ嶎䳈㼚㊩礔䄈㕎䓬焕⹚版ᄸↈ㐨僵ኲ䍓殤甄ᩉ憨櫁拑Ε旡喬㑑ळ⠭䰩䃍ۗ埔ᡄ㬈॒攰ൠՁ੦㠸䀨Ȳぼ䃉øㅢᥨ㾯䖮穣硦Ү䨒ཹ揜儏⨢⍪痸䌴ί⾆♸歞㬰劮៊琋⢎䁒⒘り扰¦Ӗ෩㲱娀ᵦ洭੧ㄭ⋳⣲琣ㅆ䠧坯⌙䈯ሜ❸ᄧთ渻秈㗸珏ܲ惰@Ŧٖǁா˴书㒣橥搣঵㰡粊朆䚁ॺ᳀⎈潼᷃㠧ⷛ㢐嘅喲䠻冯␊⃝෕∔㪰࿱䐠æ䝐⊀㉓䴿ሴb䡾䅹಼ϛ惧⩇Ṟ៝粬೩㪨咋ჿ澎ᶨǸ䊫༶ᅂ品湃祧ⵁ᠔ቑᏕ⋔仭੟⅗嘙仾娠ᯑ甶溧䧨朋ᘇ現ᤊ抌偗憬掵㌄䶶Ი㮌䍡呃ᰕ倵㱬㡉曜掙ᆹ༶ᮏ梠ຠᝰ䉸☠ཡ汓撒夗㫔䍕䞔⎖Ḵ㍎䒲枃୒礮瑠/斌㲥巑䭞獓ᾭ᥊稦噅ᘤ⁊䂔Ą癤Ԣ㬲᳑䝑幦單漻䉒甿磹ㄗŘǩ碯⮱⨘抚劬ⱦ㊮楏ᑖļ❷偮怦䂬Ǡƞ஌ᷱ兰冀橂ሹ⩚࠴Ԛ䕞㹟⁂d䃼㭢ঠᐳ䒧ಗℹ䔊椽栰⑊恕䞪Ј攴㞨罈ዚ繚ዦ炻ᑗ䒌❳䑥㇤❨侱ᣠ।浿㚄婇ጨᢾ␂㤹䔋঺ࠨX佋䟁⌤笑嶨繆䙒Ҹ⅚⼸⍖↷搃殉笴ŊΤ橸䲳៦删ࢿ䥜ㆦ-䁌傩․䷉ᧂ㶌ᜐኳ㠠ᑮ㾠՘⠣━嵍Ꮔ䙆Ñᢑ䛤惩挠乆䫧㢽䅝滜攟ၫᐑᴼ䲩᷒㺆㷩止݆㈣ⳮ㥓粁暃ㆲ卝䜠䵿 ؠݠ㨨⠡ῢ別䬨䠡䨦偹Ҿ↢䶱ᴪ㋄籉侰䃇䒮ᠦĦ噑ᓤ悄匮ᦔ䴹ᢛ沰瓩弳玜奬Կㄥ⪔晪ሚ╵⚵梵ᵊぇ㬱傽忧ᕮᐪ㦸⊕桗䧿ጫ♻߉ṗ⭴绉捳曇ⵯ媾☨ઑ⓯⧐却✾乥ᧈ㉘ᢉ挳Ꮀ捬㢼䵗અᔑ䧹卽櫬侽᩺㹫ᄉ䶳ۦ牉㚻㹒 9Ĺ堃゜㢯皻䣄䚚唑刨®䅡∥ᮠǘ湰㄀!檏傛ȭᡧ櫈掰㫃ڧ㝁䩢㑐熬቉⑎‼䀴癔猔ব攉成Ⱐ⿣㲾㒩檟ᣡ燫偿恦䷂䚠୒律ԃ嵼䒻✔㛀亻棺爅࠮䆈؜܀ࠐᱰ凞挝⫬␢⍑ဧ栿恸Ϫ泞㈜ԋފ᧌㫓䍠ሣ圧㤡఻塘㰳㎴梕硰߷悌时斁䴠皤渽↱炆ⳳន盉䜢၍❼㳌扠ῠ綆᫮ⶾ歛嚟⳱။炄柝⏩䄤㠟ᅀ᳀㪡ㄢ嚣佄㚚㜩姝㢆昭{ṏ涌槉巓㯐໭係㭒皈䠢ʯ㏞͍ǧ᳌¼焐ᔆ槬㎻⎥㲔ഋ␸Rȍb㯂ጹ搃㑆歮ઔ捔坠/岙䩓孒棬⪻䣉ẋ೭ᠼ㎘晞䰳ḰѬ映⥓܇໣焤絞ㆭ⣯榹ᶣ䠉佔ᯆ㋬涹羹ဠ௭㦺ᨣ暛E炗卽ĥ丶ᦄ㒘瑹炠熆擒▾筓ྷ洏侃ກᠵ仑昮㧘瑙嫓आ嫮␤佗嚀洆㧨绦杭侻ᳶ㖌竰ීጆ況䮻䁡⺕泳廲ᅕ暣ຢ᨞㮿မ沃姝⬱z糢ƈ⡈㨐獮↰⾋ạ㌼滙粓⬑৬̯䐪䠬怮䂔猩ݵㆇᡒ⎼砂ẓ̆⡍偾氊⺂ᥖ׊猹ᰐ⽐廾㑚ඥ礆ึ屌硻Ạ䢕ᓥ㇮玨Ǜ众᩺㯂ƙ儓嗇攬ឺ⯌䚚⣫䦮搆㋬ⵊᴁ೜畈Ꮠ㸆劖྽ᯁ擅䀤榭男ᆲ䰺ᤆ㛋⬚䏃垔亭ḽ焏Ლߔ湢ӽ䂏‡}刂㶌ᔠ࿱ᓱ㥡堾ᢁ澁亸掼᫜๣梍原⯾桱籛㘖ȸ恖㿃㝬䮔⸁ږ砓氁垟⯒䚣会ᚵࡺᲽᲖ䞹ؕ⑁ᝊ禤墢䄲慔㰈嶛¦承䓖㺱ዪֺ㑰ࠎ暨ᷱ壓≡狭⌊縮倸ᇴ毋⥣㺨㵵檛㝫檱啿㺌糝ᰲ痛㰊佛濒֟䖲ௌ峰拔宻滻᱅庀䢶ᖣ≾㤷概᥀昄䭆ݲ⵮ἧ废㞾䟝࿺碔氉௷矁㌐↴㶁孪Ⳉᯠ㈒絡䱣䤚Ζ☕瑘榆㟟伤瑇᝖䠹᝙㡲௅痫庶碱扻峙⁁猁囱䭦㫤෭澗奿㊮摽㲷彏晹ٹ䂒嶆溼͠噂င样塳⒦罽᜺Ⴌ㻠睜揇⌆⡝ந朱ಪῪ㣸礹䔓樇ʔ∓䩞㍊㳠਌㏘栌⼏Ṅ㝰翑橞㬹湍檓㣑㺄㣯ᗝ䬸㨮⶿㟲懁ḵ孎垨䣎⹾瓙槄梍斤䭸坞ೄ壴噒箾伝䉷ር䐏䋳႓⊜Ҫ⭥᝗ᝲ尥㎃›柝ȧ૖㐺㿹ֆἿ∆⺔㴁Ⱡ|㪒疮ᇋᑶ㵍䵿⋟榎ŝ旋⮯ᚍ⸂弹㹿㪺篫ષ䩶ઊῸ毝ć殀䌤噅㓌彧囒碵碝᪷ㄯ࠾᷻᥷㌅曛䏱ⴽ๜ᩙウή偺慩㇍≿䛛㟼櫠旫⯣៍⺸棣匒磅宦㺛奎㹿硗ᦈ嫼筟䬹ᛋ噿浹㟻⿵桋䈧㕍㐾䟿㒅嫠◖欧尩⊖庋ⷺ揅䗫㣷⛏筼⛙䖉ጊ㖼⭯ᛁⶻⵍ㜒梵泝杷Ⓩ⌉糞疄嫲痏⯭竏畴俠㇚恕國㈻ⳏ呾͓䓏♷㦾獼圏ൿḅ㔘紩絅⨆ࡻⴤ打媚┅䗦揝⧰湏Ბナ搠 ൊ⌱ᄔʱ庺㒰樭䱃㱫峎烺ᑘỉۨ秬ᚘ㘰宐ã㕄拥穓穫㵳壿懗ᖙ挎䐲᭴9伈䝃㉆根䳳橗㱯⬿睘ຯ䜁䘄⎂䜘测園㕘Ḡ㒀㋇㏭䕼㙖厃✞෗࠾ნ⃠ȑ͖Ҡ㾨⯠㷬ち䠮䀶(硙⭨絕ʘ䈉඀ᜐఠչ巭侤樢⬶ᓵv㌮ᢅȥ墸૬犭婳㧆浃㥻槑檑✈䦷捱㝙љᶓ㡲Ŷニ巇⋍柍棤䮝曬㐣ᯰÿϘ䔑ข៤㦻癀Ł⳸䲫㎈場⨉Ⴎ㟩⊞ܔප᥍䲈佗柠糸禼䠫朇⒟ᯚᄢ泪ث㥆檭匽桖ᆏ惺旒䮆ᜟᗙઃ㚒测剣Ь᳥祳ᵖ牉書ᥓㆉ朝⸉宖䁺澙宩६灭䟰ᘡ⟯䉠הஜቈⷭ௬㰀丗⥷Ȃᖍ綃柧暄囿䍜̹忆䷬᭼㜇俲⦛㚠Ҙㇳᵠ疌峼㗝䮋㛬䁮孅ㄅⶕؓ㢖懦⫈揗㩃䬣䇝އ圉淣將㙬䶈嫛㧢對䤐篗䢎ખ揜箓⠤し惉㛐澑忧㑮撽擋翗二嵤淑ᦴ་ⷽ孌䰖洝ɧ㫈Խ䃻ブᤍ弖巑琽棵ḄᎸŰ䴸寤㿮碽籓㰁挍⧺槗媓省❉㮴砐濍尧㜆揭捛ᷗ喍ㄦ楔㺂せ᷾定盙汽帻㦮搏⋛Ɩ䒠て௔掜儙嶩㭪璡≆᭬Ö筭䙻㬱།檽⷗箛栠ᷚ㭠矵涣弑㑕ហ㶡ᥡ粢楢䤫礠壱㈁㎩ႚை孶ᘮ渽䠠樰㭢ྤᯐ䪊ਣ␴椌瞕ϊկㆾ睤Ⴠ̗䨍ԡ柞⒏⠸ᄖ㬨眖䍷岵಼㥝到Ⰰ㊢为柚┰弑嵰匽瘩涽庢㈬猍潛临Ἇ᷾ᯉ吲怨巅ᮘ䞧汀ɷ╎相࿻劖ᾍ᛿剷ᾕ眒巿㯚ሉ澍嫴о溌࢛妀戌⏺稯岅紁燢䅅س沙䰚㻮瘽疛匹܍凿矒㞐㻹巢䤓皑洝璿㌘疝䌛▕Ḣ䏿ߓ簥滼帅箥ḟ氿尠穠᪽俛媗ᰏ緾㗑垇㻭ᇯ䤛瞨ȿ失Ծ桹櫚㤖Ტ⿻琀㞙ỠⱠ墡⒠攡ᠧ⠱ာ側䂩s䴈܏㶀ᄘㆻ碡溮祧៘羚✊↷简ⷠ᷀㲠碦碙祣帯栾䠢⯁䀻⤌帔尅ߤ‑塧椄Ν椛⻠Ả慠俑咆ᩅ灮䣵睺潇徫ㇾ欘ᰠ⌹ᒣ䟸矜Ħ⡋ϧ僩矵ŲơǾ獤ᰰ桁洍姺ᷞ枏爧䢖㯶䋲⃉᪠͈Ḑޛ⽁⺌㴧័熥⨪ᯩ瘨ể小㧡澱槛が㈿☳࿑ᾖ᜙䲹ݪ瘙Ϥ㲰筈淽歨璯媬汸৓Ğ土⃪᷽ใˈ㤓჋ͣ䞛℡窣⸐矔依伞䏣ߦດ᳸ݳ㴶綽榧献䮠瑜樥:ᡛ᷽焜砚Ỹ㧐౑悃䑨Ⴎ愿姿碚ȶ懴␧ܱ჌Ḋ䊠礁揝塨眯ߠ㑞碛焙Ἄ搗⁍ပ溓夀瑖暭治毗㤽⮼⒓㞏अ揅㫵米⊄㯢㞨戃沧坓爾恜⢒⤗⠹⏖宜絊᳉Ὲ緁緣彧ম๒晛崬侘 ၻ 㝉Ίᷯ㶴ሰ歧皮悾瑢㒟搨懰⏽ࡽ฻濓寐紲ᶽ瘐掁䨌粺攡澂ᇱ帔㬣瞛嚐喘炱抰ቧ䧗璶幚⯋㘺乐ωޘ䟹Ἕ崒㽼᪐ᨠὀ塀橜怪Լ[〱焎䝘ㆰȥǈܠᐨᅮ甿墤ဤ␪⨖〹➐ƿϪ㻭ࣉ汳搠Ⱑᘢ㜥⪑఺⨛ࠪ恺丨ⳋ妕๸ቕ瞓焖畮䬥粖ㄾ㤗㧳㺦䆬᳊ؓㅠऍ矇Ꮦ綎圦㏙Ꮒၐ塍恟㝡⋀ӂ㲁纱巰癁殣嬦䬥ᰨ簮ᠴむkưƠԎ毽䳰ɍ亡嬥稦‹徲࠹Ě或䅿ࠁ⡹渠ಠⰀ䊣➦㬡0根}₶à䍬ᎈ纹淃厇ᛯ戠咺丨㰪ѕ䲈䣀䚛ᶰȔ࿹棸੐渡业⶧ㄭ怪С砶䝣乍⇌ᮼ翈Ɠ䴀㜸໢ᝧ䚐℣㑘叄惥仧ȋp玉欘⯇歡溼⟺揢ဧ刨ሕ䍅俛ᱺ䓔Јઓ紀捠疼᭝㚛洒桄琋ᡤ䆿἞㳔数नࠠ࿭੡犐㴊瑘3・亄㈕᰷ㆹ珽嗐᳡㦿䮥亓洇䉔㏘၆ĴⲠی瑎᭤═凮᡼㰨瑭䌞♁ந᭲㝮ᳩ媠睆枳戻㱡瀢ў犑ᔞ೤も,⽙ᶄ㽈㇥殫䶫ူၡ՘䚛⤏⧻஦偆俵ᶺ㻠݉第⻇㈠⪼ⓝ᪓䴢槢厰ࣂ临弨ô҉楫咷ᕎۀ⃢媟ޅ槬䂛➀Ľᾴ㪂ㅐ៳牛罯庾͙ฬഊᇭ௴䏼團復㵸ⶴᳫ䪧ឡᬠ壙㹞猚乊䷛炷懍Ј㪠ץ樃殳獓幯㢦ኑଃ昗帋º俥àިীᓞ࣯ῢⰦ␯愀映珋惦憵戩㰴穌ᡳ窷╮箾╜䦓⤿扑#⢒᚛ˀŲ㒹稐⢧㕏≼ᓘ禖唎嘔䮭ᮤ焏䆀Њ狵粴㵷໎㪾⫛檞ᚗ◿Ⱍ៺乤岉㹴病烳櫻廎Ⴣ䵘ᦙ甸秩䯓᜶⼞ᴉỒ焲£綷櫖乽㢾ᯖ㤎䗿ᶰ堑〘帍㨒瓥渠㾷ᣏ㝽䋟㤠挍䨛䢀᢫眶澄㱠ִࠋ琧勏䉿ढ䶝欃䧻偺圻⺄弸㴊瓕癨㇇敏᭼ᛛΕ欙㗡厽ᝰ澱床㫺爑绍䨇㭮广盜窛⚔్䯃圮⺠䊤ڒ珤痫簻䂎緬Ớ㪕ਥ瘃㇦㠐杔⇵䖥व縍忷犦峿歘䘯挛滨ᰒ垫⻊怑㽺燉悋岷炏䭿▦䮝ጕ☄气㠟䅑巍㺦燉畫盷侯Ӿ䳞᎓猔䷵䰒㜼県峌ᙄ㺕捥畇᎗峎י玑猙䷪㑶㟂癿࿻㸶盥畭堠଱㳾㣿玖ល淲࠱㞜俾‪㴦罅祳佷ⶏ絾擟䎙ᜆ㘖ᯝᝈ漅巋㿴緅獻乗ᶏ磼穧殔眀瘎巳㝇⹍徴狖礦旫䱧䣗Ǿ窼䎗伉痻ᯙૠゝ庛㢒㤠֤⏧㺏⼏䨽㞛?۸寬࠲滤幣㩶玺ᙻ岗槏૿⏟䶒企෺㯵坨溳弃㾴篍悻滷䎏㼿ොᶘ⼔眉毧௅濈巳㣎热结侗➰毿ᷛ禚眜暗㯅眱၀䌛㮌㧽漱帗䓎⇿╣ޞᜍ෬篈睘潧廋㦾炽碛犗㈏᩼㗟侗ᬈВ箼矋渽ᴻ㶇㒕濳敗㏎㓼⻙宕㬛䬓篨㟥࿯弘ߎ罩⌧䉻ࢰ〠⌠嘭⼍盿寧瞑㞨㷠Ձ篽縛羗倏ዿ㿘⾛缀㸆䮩瞹測帟㾮稣皋䱗ⴏԽ₝媐㜆К篘ཻ濭嵳㮄㲣竻君㐿炍࢙ᄟ挋Џ䮼ྷ澔浰私瓎佰㵸湏似弾椟ᮍ㜙叴堉⽒廇盪燈ཋ创ˏ掽〧⤢⬎䐕〨矵⻠㱢䞊确ộ獷扡⵿䛜▬爊⸄篹✫亦嵩㴺盵懋徯福ࣾ碞殙戕䏦ᰔ矎ᾂ㵏㻮綉稧瞷❮埀䳟㠷ణ㷡㮻ឆ漰㼏㤬炐㽓䕰䣮䕁捛ဧഃ᥂㏒D䁳᷆㾂ࢥ撝栐ⵀ㦾图㒦ᔂ娄௮侅丫ᱸ䋌獹窰㰇ϱᶾ囻⧞洊㡘柂 供ᳮ㬼硙耓糯偧ଡ଼❙㺐娊㧯淢㣯亷Ọ竹盙盰ᰰ羀㕜匽├㌈⏮⟴ᐌ垍忡塑竖盛䯗〗暇溟䍓᰷䁘䯈埸㜄⯜縮眯䕐ㆯ䓁♝㋛Γ䬊揨䑭梥⼌㽵䂊ः水㾯☾獿岝䝒憌ᐏ䞥栨座帤綦硕竟⡯漾捾䫸䔑䘊ᐂ䯤砀ἷ彯㼁碳晇狗㲎ɝ劚छ⼋Ᏸ䟀᢬྄ℏ珩灘縧䕗î䡞ᡥᔞഔఌ䰈杺⍮㸔䉬烳械⪇的ⵝ㍟㔒䌓叹⟮ࢣ‏ᲀࠉ绤߇疇戡㖼抧嚖ᨇ盷㏩俭ṛḺ絻㝓濓䤷㿯䎿᝚嬝紃㐘䀵査῍㸌繂罙炼㬇掿啞朠晧䄢ੌ玿䞏䃶㾊㢅熓甓桛ឝ㓀㦜㴦䜥Ќ䟺᠈῍秎皝敧猷㔾㽝᎜綐犔堵⷏倄瞔㌆縄耓減傷ဏᣜ櫙羛་䐘範侔影怘祺疭瀧敏䍎㭽ᦝ✜甕䰄㞫㹶皷ƒ縤㏫烇彏抾˝᭚ଔဧᘅ➸杻侊㹪糠ࣳ癷暇拡妾ᖛ暝樕⯮燮࠺幵㴶㻵篋绰·癀㍞㽚䴒㸛娏班侥⿍㹾翹綛绷廯瑏滜嶞亟娙簗Ճ侻俥㴾㯶犅涷咏㻾喣Ý㼪̙别ᇓ⽤⛂℁㪎㿮妄㭯 ቎籐掅߄׶Ǩ⏏⭾塽怦䈓ᴃᴍᰔ匢᧙ⴶ穄ओ挛珯䛧䒝ᗷ碘檗痥ࠓ᧴䀘⍋尥皵捋䡏䧿ᙟ狜䌛㈘嘅ᡞ睮Ὡ㹂箑烵揧橏ɿ慜⛟䔒爖䯨篹᠛Φ崴䓞࡫淰ㅏ怾૽殚侚吝ⷭ᠒⾜ 㴹㦅縻禷绗૯ᙾ㟘ᔔ⼒␐㏑澁俯t粣癋柷䊇秾樀斟⚜帓摊矇⁪幗㴶㭵珛歷烯≡ߜඞ㚑ᨍ姩堉估䀍㻾罢羛梓渏扎熞❜㼔瘁㨎柷澎彷Ლ紝犓燯伇⡎ၿ疡缒弈⏩俳碑忂ᷡᮒ燘گ樗ᄿ塟原ሗᅡ䟪ㆧጾ䆉⃪纠٣戛䠧翏涝値瘒ᤚȒ⮪⁠彸羸縵箵环涫湟癞礛䌑⬕Ḁ們坂䀄ⶩ罥秇恇喏悾磜䛟⸔☂⟣ߺ濲㺠㳶礡緇旗缯絟㧾㮘ᨖ㴂稞㰎。Ẫ㹻㥉繛盯唏筟廟㝞烌琑㯻俄᜾㸵㶙罽灓矯圏畿斾ڟ漒ᨏ⯱砏ⁱ㾭殥穧礷瑏泯᭾ᢝ挞ⴒᴍ㐚ᾴ弧ẖ㱚糫紋搗䜇峞㾜▮喛樝ࠕ澳ណ倄䍼翣縶笋噛䘯Μ䞥ሚ刉執淖㿎䙦ᵋ堉µ掳纏禗㩒؛紝⢄㟩䠑忄⽆羢稤㍗熈㑏ܾ旟梘圞吙௳Ⱃ恞Ḯ繤穻疫箏湏祟嬝ᔟ㖗堟縛ޥ睊潄绯㺍綫欏箏䍟㞟痜చ㐆❻璆䝣幌耒笀ࡋ搏䣏ຨຜ⨛唞截Ⱋ⡆俦痼罻ԓ箹羈㋏Ế纝∛漘ఔ㐃㏤㿦幱羾磕疛粓丏ᖿঞ琘㼚縉篶⾷潘縩縔䇫縗矷皛㌮ṁ筜ܜท㡀䠣箻䇘Ύˠ˿溫枟䫡施怢砓⠑濮䘈¬繊羷㫋缦籿揗仾佟ቜ㙕 ᗣ䧟䢟ႍǺ׃篷糁猟嘞社䗘⸓㠙㟬㯘㞇㻴粽綍粟歯崗吞༞羘真Ⱁ砈⑏㿻澫彋௾硖愛䔟㥖尜狸㊒椖䀓Ꮲ乿纋續串买傐W惚ự⼌湀ŭ盔Ị缜㼚纵廬ỵ幖縠἖纑ṧ㼇㺷繚㻩Ặ乣绢ḹẎ繿䃵㛘຃缏繗䛼噜什Ȁƾ⺗纕渹弔䪴ŐŪ琭Ṅ©椒⃕㹂绀໚ᡌƈํ㻐ƅ⺊縢㸦繨ŧ繈ƶ縴延縸ĩṸƷ㺚㺘Ŧ㻹Ḧ₤ƣ廆溁ဥẮ䁣廩㻺䘥Ἁ㹣庮䁏仆湼Ⴋ⁉倥ẘ廼ჷ仆滇Ṓ䃖縦☥ṵỆ溴Ň帥Ẵİ¥⁆ıᄑ⁞䁒䁮ľƐ~ǎƀ䈥ẾŒ䂾幄严Ἆ䂛‥ỼÎȎƬ晑ţ幊⛑ǚအũǤ䁈㺐öȂ⼆㹯纲ờӁ亅Ḷṱ亡绵繮㼕ḫ廲帱纒幋廠绑纼ᄑ纻幃皰纀纵乐繡㼚庉纈织帱㹹縸绑㺥缑㼙绘繥纶式庫丹㻉㻹㺄繅ƣ繗缁幷ἅ㹒ẵ㼄Ȑ㙜ƌǌ催㺕㸤Ɖ廯⼔ƥ᳋ƜŪ瓼ÿ㙨ℋ繼乏䙧ȓ癇Ǡ溛繲Ų㻸Ƨ縭廄廈ļắǉ湭帹湶纒ǓŤ溗縣帿⁚ţ幵ǆ湞悢☥ḵ䂀jႭ⸥ṇ乣廁ľₖư仹ĲỤŬ縸盼嘷ĵ乄㹓纄㺓纒ᐸ䄶ᄐ暴Ġ亽Ⴜȟ⹤䈊ຠ价ƐȐ幢ƨĴ幌ỗƄ廒Ǐȟ湜἗ĺ㺰Ậ幮统ț㛾纮ᙄƫȃ绫Ȕ⹀Ǥ䅸䇔Ɵ繐昬ǂ䄴䅺䁴㼜ჼჇŜ⺘䚜ၰª䇣㻬㻠帳㼌㹳㻶Ṽ㹪繜㻐廴䆫㹿滢Ũ廢㹈庋㺪㼂㼈㻖䁚À丰傐⃬Ⴐ䊻㸧繒㹛㻦縵⁚绪㺧㺭异ǚ㹌䇴幒ƈŉề店㼘ț⹽弁庅㺟Ř䁣幆䛺ǚ䙣廀䄱ႆ细湅乱łᣆ渶廊ǣ亦ĸズĦŨ䅏㼅᳝ъ•灷伕㚑䅑䁺䚆䢨⃊丱Ắ⁻廼Bᣕ惩ゃĉܑÕ䅓乹䅶♉ࢅ䌐©⃡䂣㛬㬅䇽晅盞缏㼅ế㻂廳ǟ㺅Ŏ㺵ű纍Ἁ乀纑繞㺵亩续ţṚ廐绡㸽Ŧ廨纊㙝ő㹣ģȅ繩㸮幅繄纃ȅ练Ɛ䆓䆴纥㺧伇ἁ䅑䅲ᓀ㹥Ǔ弞悑倶眛‭ġ䃕Ⴛ䚍䃰纡㹆壈䆷㚎⸪䄯Ỹ䅼绘䈔䫊䆪䅪璗僯偽㹪䆚ἆ㉈↜绥廵ڜ㹔䄨Ȋ㹡ạ䇧㼌䇇㹈ƌ䇬䇘ǿı䆯⼁䈔績亂ḥṄ⻉ȁ眈ႆᣆ漜䁩瘥ṳ໱㜁Ħ䁉䆳⛎Ǳ䀥Ẻ䘭Ⴙļ乬℥䆶Ȑ‮ƶげ⇮Ɖ丼⇎㻆溕Ặƙ㸼∂度źⅱť䅫།ǹ䆙䅚Ŧ⇧⹙ǤǶ㸥Ƴ㻳幡纓師䈟㻭ừ䅑绾㻻䅻䆺廀⇛䆍Ȑ缇帹继䆨绹纸缝Ǹ绖康䈘练ǚǖ弗䅵绑为↪绷仫亭绬⅓Ņ㼁弔⇃红䆄Ƥ㼐㙸↩䙣㹔ŻƔǼ纥᳹ↈ⇓㘴䄗滿䚔㺭䙯倲纪扲纃㺆Ồ繚䈒缞偰度䆎䁗Ȋ绲㺺纘⻂㻶䄻㼇繻㹂Ŧ缘庝⇚繄序Ȟ䅘ƻ㼏Ƥ⇍庼䆁幟ș↏䄶ცȟŞ伄䙛䙬∙亦ȝẦǝ繣幊ℨ䇰ₖĪ⇗溏仚℠⻦↷ℱၺţ廚ș䈇⇆∆渮ᢉ䄥ỼၰS䀲ᡃ廤䚙ƞ绳䄡繻亯䅁绩丵ū庠绱繕Ǯ↎∀纭Ȟ㼎℧弍ǧ弉繧䇆庽ķ幋ẝūḸ縥纣仗↻ẁⅤ縳Ƶ繳Ǳℴ纤ၴ繥㻏䇦㹋Åƅ渹⇌ᒖ溅⇳縲䅘䈟绚ᣵ⇭溤Ẻၩ䂴䁚₻䀾⃄䈅ِü慴䂜愴䀢戜ȁ滔䇓ℬ䆞䇓↲ƭ帴⅁䅴⇩↫⅄溬∋℮ᠦ䁊⃐䈖ˍȊℸH㺱ı၇ۉⅣ庙ၒ䄐x-皪⅃ṇ⅟⁧Ⅳ弔皧‧ↆ粶Ä䀲伐㻶䃛ืⅿ乷∞慗↚↬曡懠䜑Ǌȁ懥䇿⇅䄰⇗Ẓ㙂慞憂戜慄亙↱䆲䄯㛚㛂懜懩懍㸱ძ缅⇈昻纘䜙慏湅弍⇦䈛纆䅐溒慯Ƴ∕年廳⻪慏Ǌ憢Ỽ䅻ƟƮ慺懚Ⴔī皦⇷⅁戝懜帨䇼⃨値曱უ慈绮㛱懪戢䆔愤㸬成㙅憸ỷล∐℠Ɵჹ廗滜Ĉ↰şṛ慴䄢Ȑǆ䆔䇵懨Ƭ䇯ƿǤ↸Ɩ续憍廴↙溟ĺǆ湅偪℥Ḧ憏⇰?憳ุႸ䅏慩䁅䄇剨丩Ų℥ḯ䄮Ń缑䈉Ȃ⇢ℱႚ僔傮䀻䁸テ滗䀢⇩ƭ䈁ǐᄮᠹ亁⺍皡ıႰh‸ć劍湸ᇽ懗䂫⃨倧ຯ绨䈜䇑憒Ẓ㙳䀧應憯⼉憘皂繛慪甜☽䀥慓晥慏䛼ᄾ溰滛縵憬䆎䅤ℭ憌Ḫ戈Ū愷㹊戗憊慔⇂Ṛ癯㹮懆湮ヨ严Ἓ䆝憡愣憡懙Ȕᄩ弐㚢ሗ⻐↭㼋懚ᡆᆼ慐皭⛇䀽僜ᅂ囪䅏䛇䄜႖ᆼ⻅懘ℽ⅒懇繕愳⇲ᇷ懲Ǘ慷慍慼䈊懐Ṋᅊŧⅅ࠳懃戆Ơ䆶p๺ᄬ倿严ḺᇖȚⅉᅫๆ䜀źᅈĖś湟↦ሔ溒㙎ᅰᇆᅌ憐↌憖Ⴥህᇶᇽ慀Ǽၢ懌⹩䁒䁭ᅲ戅廾ᇄ⅘庲ᅇ繝ᆪ慯ŭ懡ᄪᇍ憁ᇪᇄ䚊Ļ⇮皖愩ǻ↊ᆀᆯ∀仇℮ᡭǯ㹓憲㪓戛渫慃㙂䆍ᄽᆻƉ懌慲䆥ᲴĽᇠƍᅀⸯ曛懿Ỳ䆷ᅀ㻷ᆧ懲愤⅞ሇ戒慷繒ᅣᆒᆗ戓∁䄪Ţἆ愽憗⇮憻Ⅱ憯仦∀儱၈倩ƚ䁚偩ᆹᇸᆍ乚ᆗⅆ⅏∜Ⅳ幉Űᆂⅼ⻮Ĵᇤᆵ㚄ሟ䁤ᅴᅵ㜁Š湱Ȝ䂕⚆໼(僊ƴ冀ô凔共愥ᇅ䄶ℳ庖㻓䇄懖⇁缅ȁ纀懍Ṯ⇀绰憻䄰纐懩績⇉繨憈慞⇈慽伞↸慈恡↗弝Ƙ愸㸤懎幤懄繾幼凲愄懯䆉䃥㺃ᅒ 兑䁘炑⅊Ƥ᙭䅃盗Ⅿ並Ƽၲ←纶⚳ự㹿伇䆠⹡㛠㹢⹛ဲ仴绪乐⻙ₐ⺟䆱繨⹄䙀纈⻘繸㹘㸿ₘ⺐乃伈㹘懒缋䄄⼑内䛄śᅌ縿㲴ŷሜ暧ᇌᇧᄹ憒ᓹ儯ሜ昷ᆒ←•♗ᄥ庖ქ况兯ᅽᅏᅝᇞᄶ缞ᆝᄷ繡ᄲſƪᆯ憺憬朑䆗恣幼Ⅿⅈ冰决⛈凁ᄃ冮儸兓ズŢℸ冎ƺơ幅䇓慥ᆧ溛ህ凸6✂䈙↌ᇬ㙕兀ĵ养凊㚝།漄Ἔᅑ⹇冽ᆢƭ免廭刑溕愺㸣⅓ℿᇁ䇔绗缍懝凚Ⴕ⃧↤Ẉ儉ᄮ᣹ℜ傃ษƥ⻉ǔ怱ᛩ䇇۩䈙ᅰ儭曆满ǔ⁣帨㇀ㅨ㆞ȍᆀ©ᆀ冩䅁懃兿凭簬冩⇆湇乶戝繬僉Ƒ乄㈜䂄ㅣ帴㇣༄㇓䃨偔慈ᄫ准滂∊䁐ᅣ建ᇉᅨ冞慈冣愰愩Ǜⅻⅳᆳ☸ㆼㅓ⼁ĸᄤᅹǣ儻ᅃ䁻ᆏ縹冱㚷写兌渥刌ᆖ႔㈌⺹₿ḽ漇冭䜋䁕⇦ᢘⅆ䆬ṵ慒溏ᇕ懍凳⇣ᆽ减划ǉ废Ƃ䅤ㇺลẢ䃼ဦ䁒䂩⛉Ƥሃ愱ჇܔㄸÎ⁥䜊ᆚ僭眎㆐ㄫᄤᆏ懗滰Aūᇠ䚳凸缊ᆍสḣ㹍༁ƓỦǩ䇎⁦愐䆳༏⅊♆憃凘㇗䈋ᅌ克刉凬绵㸵ᅛ刊㆛凍Ⴆ㈕ᅒ怢懽຾ㄮᆉ㙮ᅏỾ⁨五怼㈕凷兇懒憶㆞ᅏ再兖Ƕ㇟ᅗ㹜䄱ሂć勌໱ሄ䙨丹Ƴ幤ࢀ䇸Æ粥ᄟ兿儣刉䇀凋ም缛∉䇫ㅴᆥ繂⇻܆㛨凙䈜㈗⇢ㅔㆨ䇱㈖慗ↂ㆛∜䄑ㄩȝ繁ȓᅗⅫ凹䆓凬㈘ᄨẒㅨ*ㇼ皰↗ṝㆍ㈝ㅿอ㹛ƥ⇚ᤎ仞惷ȼㅪ琢懡⃢纚ㆇȆ㊈煦㈜仂ᆽⅭ元ㅍ冃ㅖㇿᅃᅳ㈉Ḻ懓ㄤ也儮ᡣ党ᓚȧⅽ㺈âM皻冸ㄠㅖ)ㇾ䄎″ᢠ䇻㈈應ǫỉżㄱဴㆈ熢ㆈา熦慄㆓ᅾſⅬↅ仒煒熾ヲ↽愮ᢧↂ焬ㅂ懕仢ㅶ戔䃚熤Ấሚ熦煏⅓准溃๋ㄫㇾ๦Ķǉᅹ慃凸ㄭᄲⅫㆊ癑儍ᅔᇫ冻ᇋ儿绷㙘焾⻪ẋ懵ᇍᄞ熫縤ᆢ乵凂繕儱焣㇧憆㇇愶㇂ķ愯冄ℷ懖ㄡ䅁ᄫⅪᆽ炔縱煠冦ň㇆湄¢⃉Ơㆈàㆶǔ₏䃵个焱Ⴆ䁟㚆໗昢熐₥ၖ㹈ᅭ爗㇔燚ᄀᆗ㇆滂煠焵ㆻᆌ刞繿䅵Ṛ儲庖⇀愠縢冰慢凛幂凐慩繍ŉ繳兲冧䅋Ởↈ戒冇䅪冩冘绥纺凗䄱⇅繺兿幑↩↺座㇒恩Ⅶ凾溣ၗḬᇷ㚗燻內ᅵᅇᇚᣯ燊㜈勇兝㹸燚㛿煬㹉⼕↌㺱仭⅖Ḧ䆓㹦䅧战Ⅳㅽℶ䅺繾䇆繊㸣∂ᇝᆒ㹃⇾䆆缃⇤焣ᆿᆏȉ煳ℴ爏兴煾乽懶恌ေ䃣⺠䄠倠⃅煦瀢⁴ਊᅊㄥẗ炖䁫债䃿⻐䅹帲仉Ǥ∣えᅲㅐ盼熊⇜ㇷ㇚ᇚᄝ熩㇅㇗㇒ㆣ爒ㅞ燢䆜瘠৊㇐燘Ἐ瘠ঌ伇丬纱煼ŕ兺फ乩⺺䅒繃熀ਚ䅥⺰ਅ懰৆ㆣ温焧㸡ᇱỘਖळㅄ煤঍憱䆔√ো∊煣懯繡亏㹖㼟⇃煓幺Ⅽҟ㹳焮∀態䇭ẋ䆕Ļ䇴绅乫煛䄨慾⇨愻燒分廝ś燸憇䇊凷䆉㺤愵织爄縹䢚凞冴憁䈚湆冝ҿ䈀⺅৛亝朂幡儲盳ӫ庁凈⸷ࠪহ∔⺾ॏ爙冏熥儬ŝং๬ㅍᅏ䚅㸺䅠ौ㸭ⅆ৳㹄⻪缓㼘燽ᇣ滨廳ⅉ熇缄ↄ熖ㆹ熟ᇮ繆⼏䇓ㇾৣ庒৴滣熡৶Ⅰ憁জ凳爒廋䇕ŽṎ⇂冩द懋焨绲先懈纒冹খ弇䇡⅊具䆧爁↏幇煭ѱ⇿䈙㸡䄚兓癴憛॔憾兕ਖ㺡六Ԑ⹀⅐憠⇓䁠༓煩य़␽ॵㆈ䈐㜃ौᆊ㈝ऺ㇍ႅ㻈煜ý㸵√ㅳ㘴䦠ৃ㹳ीঀ廓্ℶॆㆵ懖फ़䅮ষ慻ৄ燡䅟ᇰ䧤৔√溍纾䄙燬凞ম⼞শ⅚䈇ਃ爓䅜冫䈜兗ৱগਕǈ䦍䂂凫焲兏৾∏े䄸慹ऩ㹙ਟথ१煠䥗䄯䆒䥛䃘㹯休创⁈ㆺ廷度凁ᇥ仔䥊䂵䅗亟亍䁈㇑弉Ⅺ㇃㛔䥊৻Ɗহ㛔䦅兒䃵仒悁⹚঄䅀Ʊ䦗僴Ʀ঳ॺ䆭⇀৬䧓㹐庶৯ᇐ਌䅋९冋ণመ঻ह燃ᅎ䥝儧ু憅ㆲ⇼焱ƾ燠熨À熷⹦ላ儱䧐⃱䥡䥡爏爛再ሑ䧱䥼ᆑ値䄰Ǘᆥ᳘炣䥦ứ䧦ড৆৑∓॰৹䨑焺縶䇋৶ㅯ儤ਕ懅䥹爟ᇱ䇐䨛㚽ႀᅣ幯ㄩ☶戝缗㇏恣庎ː眂䧙Ǉথǒ䦀䨒䥀慷ऱ॓燗॰憸䧎↸䧯ਛ䆋熁㺉िहে䇿৛燦䧁⇠䦠䧤级Ṅ戗䥯䆕द儢䧻䦸恅す兡৐⹨䧡儩绛习ℸ䤡㸾∀⇘䨀熒㛃䥷Ƥ䧊৛ƶᄣ䥇Ǔ㙂䥑䤢滴⤳ਔ䥉䥓চ䅓䦍↌䦂ሆ㆖ਃㇼ䥅䧋䧥䦤ਐ⨃ᅙ熷Ẏ䨛㚔⧉ᅢ䀢熟懼Ↄㄙㅏ↤凯䃁䁬燤ª⦊熽爑䄻䂕䧧भ䥗䥶ⅿ㹶䧠憁缀k䆱ঢ刋䄯ফ燻䅿䦨懏਋熇庞ⅿॸ绹৿৙ठ䤥঱ⅰ⥁৴⦮䨝ř䂐⃋䆞⧮䥹燴⨎䦆儻㚡䤤Ⲟ⧞䨓懵㈐㘦爁⦼缆ᇡ熨⨍缐晝绷煣䧵凄䥷熔⹩䤬⦳䦥ǳ䦓ৌ⥾ᅗ决溙䦂ŋ䤻জ䨄焢⧹爗纋↝减ㅧ㈇ㅼ灱ㄮᡝ煰凿㇋ᅢㆯㄸ儽煤ㆵ䁙䃽⧽煃⧁ॼৼè僝⤽⥩廨傃⨏ẩ桽爀⅂ং煋ᇽ憒⅋䇒ⅳ⤼燠䛁䂃຤兞䄛⧄兗⅒䂨燐å㇁ႇ⥝㈄凉䇪⧮愴䧍䤲兌য⥐ㄮᡂ䨇刺⦝爎ℓ㙌৫ㄧ⅒ㇺ憏⧚투䃮慱㸥Ầ䂁๱ŏㅌআ庫⨀槁㺆༗⨉䈐楻⦐楨槇䁉ℊᆿㄡ偾爒ㅚ⧖䃑Þ]ᄋ܉⧄Ď䤼净čἄ槦円籟㘶຤ᚷ煽纔槣⦬樄椥乙⤤ူ㻬槝绥亨繲帪䥈悃燰⧎㻯䦏䤸⤦儯燭䧷㘼椽䧛凲๼槈煱㻃৸熨纙⧲绳ॳ䨉䤰হ䦌⤤燫५䨙䥵⦉熜⨋䧎ঢ⤭⦲ै纥䅗ㆳ兲⥟憲戅ㄲ䥀煚⥒䦚⧰⤦⧜兦⥪䧵Ǐ䦓熲榝ṯो燿䥖⧟䦖⥻焮⦡Ⅾ⥁℧燆䨀⦧熶䦀䥴⺪ㅑ⦒㜇帩⦐然ᆖၓṼᅔ兟煴䦟熒ᓎǔ刃䨙⥺榥⥚樆চ槅⥙䦦榘क़঴⇜䤽充䤶樕⦟Ǟ⤢焴䁀㈃仉ǟㅬ↣䧮Ɔ籣弈ၮ楂ⅿ⧝熪燛⧻干燐僭₦憽燾Ɠ槉Ʃ䙈様冋椱ᄔ冬凉Ɯ䅟↎楴榠戚⦷फ़槷ঞ楊䤲椠℺䧡槺䧁槚䦟䨚䦶庮⥦䧮⥆䨊刃ǆ䥩楁ঽ樞⦋⻻䂡庤瀷焨绤癭繉榀熑懷㙅榤点楁䦆✙榤䇓䁞䁐亢⛊樌渨ᥨᦔ䦺榬䤼㻬⧥⧌䧕椫䦐भ樗兆槒ᅕ⥜䦍楻䧽映ℎ䀭⦧ू㈐癣⦍熜∉ย熽⨀丯㇋ᆃ⥥湐瘫幆-⻑>㈘槎榳䄡ৗ䤾楁ॾ榪䧇楠缞榆⧢刑॓榶⥁槶⦗椱榿ঠ⥯榣ŏ槀⥗䄩椿槀䧿底⧴ᦉ⇱⦘䧽৶紈ᨒ樕ㅽ溈᥹籍渨ᦢ偃Ṉᥥ儮ᤴ䃐縺槠৺䆉䥘᥌䥕榫অ⧪⸵⧩煄᥿ᆄ᧍榕⨅䧄७⦀ᅵ縫榦ƃ⧖M乷䥈䈘⨀ᦼᓆ糶粮᧝।䦩⥽䧍္ᦞ䂎ᨐ昵䀠䣮ᨔ䩅ᥘ⇕Ⅶव榒繵槓䥹䤭冕樅⥦榵⥄燜⦁᨜⤵঴煢䥆⻦᧔᥸H§⥓䂦仆䛹䇔傸产⧌傷⨊ᣍ熃⤬ढ燠楀䥳ȑᨔᦪ᧮槷䥂᧲䤧楂椲᧧概楁兏䨇椡榷椩४ᥗ楊ᧉঊᤠ⤦䥠⥑榟ग़ᨙऺ刚᤾⦙㺡⨁䆝ᥱ⧻ᆉ槷㘵᧹ᧄ⨐爎盯烊㛄ㅻ䀥榥慥楿㙀姺ਔ⦸᥾ᥬ䥞᤹䥊繶਌䦫䥤᥄Ⅽ樍᥍榽ᦏ冎ढ़ᧅ㹛䤧৕晚Ť套ↇၚƄ奺煫⨗ज़⇳槛槌冻ᨌ兓䇥ŧ榳煯䤧᧪䤽ủᨊ䧇ᨒ᥶⥉এਗ樖⤺᧱槯槑楃ƀ⦎⧠䦿楑⇅ਛ伅क़姽望২⧶↨䧟䇭ਏ䦸⨈䧽缐懸䧀ᥭ䧥ᆜ癰夫仰ᦄ⦺ㅦ套湏™ႁ⺀妜ᄰ奃䥶姇丸ᦾᧉ䨐夰幌⦘᨞ᥭᦡ᥍᧡ᦍ᧵⥸娆椱᧛ਘ妨⤽慄妬朁姠䘴妬曱妈礍煌ᨗ㆞⦑ᦳ楰凳⥞ऻᨙƬ夠慛ᥑ↲ᨖ∌妇榼妒᤺夶⧜姪᨜姖⧽Ţ套ᦺᤷ䈗ᦑ榏榗䅲夦ᥒ娕৐⥰䥽᥁姙ḿ䇾凂廊姨䨟䈊䧭Ṻ奈䥺䦳偘䦞䧿ᦼᒖヶ妟᧡䧆妜☮夶姚ძ纟憅᤻憟憅槐奎姸ᦎ姘ᦞ᧨娌⤼䥡ᨏᆮॼ⦋䤼䅡奓ㆊ拋ᦽ㚧ਟ廝幛簮Ł䄊㙣废္䇒ॎ椭䦽ফ憿纟Ⴛ妡焪槥戟夤䄮瘧༎₹Ė䄓㜋姚᣹‾䀰㥰㥾盏渭㘳䥕ᥭ↕᥅⦾夤᧙䥞姇夸娞夿Ȅ᥷夿凓㇏Ầ⇏恣ᥩ䄖粺ȃᥦທⅳ᨝⤩姆漇⤹ᤴ䀢熔妵ㆳ妆ᥟᨀ㥰°㥚Ṅ⨓夠姍႐㤢戜㥠怮發煔⥳癲㥐姮奬⦛姞ᥨ娓䥖ৈ奼䤥䦈套憤㨁ᦽ姘夳ᆄ源槤皋弊ᄲ⦲熊⧆渲僜↿夦ᇉ᦯煣盒㦢㦽䤣থ᳖æ䂉๧皹⥱煙฾㥻娒㧺椨姚槪㦭᧸㨕樊㥁ᥥ䤽ᦡ姚㦶榟Ħ䂧ঐラ好⧋ᦋᄥẫえ僉Ħ䄎了Àᅿ妭䧈Ṓ榼ᔜ๶᧤䤭ㆨĜย繩廲㥏䜏Ṯ夬䦐姛太缛奡㦣ㅁ㧭ᦺ㨝መ㧆榱㦷姱㨍樛㚑曐傧䦻偼ᦆ↔ᇖ㤥㤿㱕㧥㧙᧮㦂纵㥴㼘ㅵ㨔㺫㦒㦕㥛姚䆪㦨夫ধ夦榍㦁㦞好㤡奝㤪妝㤧৑娂凭܇㥞䂷㥖㥼㤤⧷㚴ण㺓奮㥄䦨o㧍䃅↶Ć憾㧚্ჵ⅝ো㦬⨞㦻㦡㧻㥊㤰滧姘㥶ㄧ㧄ᥧ㤰Ụ㨎঵ढ़ং䦄ि妼᧩㦉奇榩㤣燙㨛楬妧榾榛᧦⦧ᥥ姑ਆ⥡榇᧩ु㺵妹绵妯楂奺ᦂ娘愲奯ᨎ⧺凰⧒夳ᄒ妘Ơ凲椦妼ᐠ礯㻳㥹楩⥢秺ॿ㨃ॐ㦖ၯ値䤾ᦋ㤪㦭㥪㨀秡㧊㦤ᨛ㦇姭槺㧸央㇔ǫ⇁妿冶兌ਛ㇣㦸秳榺爌ᥫ⤼㥣焬奃熗䧛᧌奇樂榥姦㨄稒᤿䥘⧴礧䈁極妱槢奸懂娕娂姚ᦲ夶䥍妄憍妒奏䇝㥑䈜禋凷㛒祬ㆮ㥠㦎渴䂄䤮♚籫㦭䚹称༑⃁☥㚙ࡆ8ဢ昰瘧昧ळ\\䬌曎䂹稃䙍ₗಬ䛱皎Ṳ砹會㤢祌恙秢㦨¹礮癬䚥䙹禒ᑇ皶⛾瘱䁈g恒ₙ禀%祬健禯曱₶煣䇴⻬㪣秲庴暅秃✚☵祴休庍礡䃫礫妨ë礢缆乒皸煽㈓继稘㜓祐ã䆬㫃䄷禾⃃禍․㙴曲Ệ᤯㧱ᴗ禽祳䀷稗ມ䧲种ၨ⃉⧰ใ祧恐情祉ၟ姛ᅙ⚠Ճ惹椠ց䤮⛀ß㨟⹨ؙ໋秴曜䇇㘣䁇༔憨£乙⛈֐׎䁪瓚შ؅ۄջ姩ℜ僵Ⴉ№䇔偦䁒囂ï祋檻滂㛣幁㛨๾䃚ვ秙㫌ۏ窞઼ܖڨ囊⡽ゔᛝ㛫ȯ儑㘴䙽丹㬕圔㫍禜䙲丰昴դך၄ׄ؟祒㩐奴א僸Ô֬ฬ՛晬ՠ僓䃼ᄑ¢丽偅禴晌ԥ溌Ԥ฼ף䘢為ᑜԴڜՏઃ犇ᙂ֯炂֡㘲ֺ灲ձ⡔଀㚑祵䙪բ⚺ᔛ禺ᑪ琠D缙穪墥津妀崥捖㨥甖䯆ጥఠ㌥ଥ⥀આ昊窦ᎎ㘥ⳡ၆う帖ဠ墥ᜥ⿲⠰ᘦ掶䣠縰᳠⑁䛒䕢稰相梥੤斢⨶娢ࡲᦦ㘮₥㤥ࢼ䠥ゥ⭆ҥ伙墥▔ Ř䋢丩䋤䌊˝ʸt䋣ˠ匬䋌䋥值䊯厐ʺ㌢䋳ㄎ䠨ጲ䋮˷ 䌈枀䊡䊳✨㎉䋮粩䋩⍉⍭ˆ掜ᮓ唀࠯ň傝子W恗枘匼✽䊶፩ང䠨ʥˊ换䠹㝁፻䌝系䋋䌋䋳粬ღ捆捥⎏㮛䋌ᡫ单ㄷ䋗䌍䊣怸䢏䊷糨ʠ⋀⋋ጸ⌈㍹岥⍐⊧ፔx㭭ʲ⌜᭕ㅏ၈ކ㍖ˏ႗焮悸䠷儆䢒द⋴㭍㬷紝䌁ࢇ⢖๊⋓⍽尫⍱㢐捔粃㹨捿䒇‰恣㎘உ岏䑊⊦㔍㹤挻桮塥ƙஈ䔨䀲絏‬婙⃶Ოₓ㹃 d匩獋䬶獸䀺₅எஆ墊མၚᜤ֕⌈捃瑰掃ⱨࡦ妀ࡐ̬䑽⊯ܣ⌝ፃ⋗栳⋴獓⊫⋸䁋⊲k壗䵏ƛ⌂⡝ⴜ峀ᘿ孵嬼厒⌝紒⊩玍卓棛⳽಑獃厄ᴏ㞟⁯リ፱梗ႈ⎄䁵➓卓+假䌇玜悒抧୕ㅁ怴梎孊〴梌ˮ⋋玓敹唰䌎甼挘拆੬挜⋗峾挆®兒˜〈䆈ݕㄦ⠰⅘卨ጽਦ⊰ጧ̐˷糏䳍଴p㭓擁፱拮粶℧᎖!mʽ抪⊯ᤩ抷㹉拐ጹ拞I抰孨ʵ抲ࠨ㎝挝紝挆²䑭ˑ⑗䜵⍭N‱卋笹坙拢ྟ䠩䁓偓抯၏䊶抷挊ᘢ箏灮筟䢇紳㴡絢㶌綕ℰ͗䖋㴬䐮䋁ℽ㹣㺖恬倩 ⠯瀹箖獋抴〼匷挝粷抾紟₎甁抷掐₴坷挝䢗拯拵甦⋓值ʽ䣈B዆਺ዪዮ糎ኢ༧డ岶杭ʡዄ᳒烲粯挝孾⋪䀳獠ዠ㍲䌁ኽ找⋮ه⌚汁⊬琱⊿桮墑⋓恘ஐŏ䰹⋜悞⡚〩%⊬䊅⋝ᡛ⊭⋿ႚ䚍⋏䱯⋣炏⋀夗梃⌗桳⌓⋮୫⋄ၰ拻⊬䵨拥㦅ኧз⋒ॗ⊰㉛ጝ⋣⌇ኩwዀ抰抻⋫㬴㕿ኢዟ䌎畋瀮኶゙ጝ紙ኸ䋇፨⋝焘䊯ፒ热圽̊䡦̈倿僟恥ᵷ₈䌜倪䌘洸ዖ̼累ʸ歏ʿ栿ʹ ̆⠠䋪⌿暕଼厁䋂ˊ勂匨䡑䌌勔拓糙ઁ匝ಏ㭢勄䌂勃˲勲愒勊糰!劽扉㌯䴫Μ涂椼㕯ʾ塱˺怩̃㹩˴复ᝠ䌎匔值厓䋂ʩ匘㌠#⽴ᣢ潴ⷲ擢溬㷲揲珲烿㈇⡳६嬼䕔搢汧ᤠ᯲史徂楼偒珲勚㵠ᦠᦠ⩻Ǩ╰岪⑒瑒唨ܜ戠ৈ㰻ɒ䂧㼜穒䑒坃ㅣⱒ畄絅❃ᅀᣳ㈠═㗻⅒䓻Ṭ戠⅒癒牠≘悰ᐠㆂ湒焨ᣲ䅒橠ⵒ瞰㵒捒䪛㉒瀠⥒未❃㭒最❒䙒果䃒嵒箰ㆂ䵒秇ؠ⍒噃Ṓ窂嶨Ò瓒坒煒潒婒孒狒䣒儢勒曇೒籓Ò䇸Ⳓ仳㳒䭒慮ǒ牤૒佒归䟾㧒䵔ᝒ湛⥼淒笜ⓒ䎳ǒ买欧Ӓ䱒獒呂籒孒彟ߒ䍒兒嗒竒牠㿒犃㷒栛㛒忒篒碒绒嚃្屒䅒粒剒掲删⩒岻㿃ᛒ剴暒勚ೀ㙠㮀㽨ؠከનፒ抒慮Ẓ䆒炠㆒傒檒䥒簻֒䇘ᖒ犨ᚒ敒䎒憒疒溒冠èლᩨ疒榒繒禒垒簠ྒ搠⠐ᾒ睒涒嫒岻ೀᄒ尠ऒ攳㤒䏒祣ഒ瞒皛⤒尠ޒ䎳଒簠ᾒ峒矒湲愒䃨㤒櫒痒堶㜒䜒玒䕒䅂歨㨒朒䑨⧂䊒䄒溬В䪒洨◳㗻ఒ挻బ歨В勚≠␒䋒倒䶒尒恳ࠒ䮒瘒戠䀒勚ႂ䀪槒溬ప氒䯀ւ痻Ȫ堒缜䰪琪氪俒絅㱠〪刪䎫ਪ砪导渪勚㉰⥂燒缒焄溬ᤪ帪媒弰㰻പ嘒导䴪曳〉弒妒䭢〉䔒尒窒痻ಠᜪ匒幃㼪眰⅀娠ᘪ䈒䠘墪截䧀ೀԠᷨᕠࠂ崠ᕠ⚠ᦰ⌠ཀ͗ᒪ娪果矗㱓ᱠⴧⱠ᳀㴧㾒怪戠Ẫ扠ƪ冪眪堶๒䠠ᆠᅀ፠ᅀ ࢱၚ㧅偎օ偖‱ၜྱ၆‱ဠ4䢰Ⴃ䢰ᄹ␠àࢰᝀࢰӠࢰᒰࢰ ᅨ䠡⠲栲拟糒栮倨䠠-⑨౬摨ె戠ๆ戠 ׉ᆩ慦ㅱㅴⅺ⮺⥸ㅶ䪾伂㼎慴繷ㄡ圂㼅ㅳ椮慪甲娦ㄤ␪宋ފ塢ᴬ㰤␢劲(គ䘧䤉㊇咍̉㐥ɹ∥⺀℩㞄♻຋ᨅ璹㐡倴ᤩ慨楱瘉๴䪶她朁尩␦ㄅᰥ紇⥲ㅹ儯ራ好㌪甼♻儧煻㰤␯ࠧ*申焭ᘪ䠮㱹㐣焮墇煻嬲.祲䘪䠠玳倥澉㐢〫䚫䠭㐢⹲(煹బ⥱篬㥵␧奺甸ᅶ眃奻ս奲㥷䄾ᅵⅳី䕻氱㥹祻㰠ㅮ墋㥽羷䕴␠祴刲$祻┢䘪祿煷㸪宅祾境祶䤥⮂'祶)尮਩ॻᢇ䬾ॲտ尥敹㐮վઅ敲奵չ䕳塵兴⁽ջ奲ᆪ䜲穳亷≰ਫ⮉礅很䄋↱⎏穽愂玎⥾⢇扳䔅̵≾㍂㢎沶䁾礆హ༠ସѴ㎊啳‥熅嶯ވ紀牡⩾㘥̺琮吮琯愥縥㐧戨ࡺ♶Ἲ焩唍犍笩畵㰭畹㐫䠧ᐢ〭䥲畿畾畱ԡ焆ȩ☫䠢栭ٵ൶畸൷൳ᾁ汻ҍ㮈㕽‿հ㕵̿㤏〹偿墌ᚽ䱷ᄊ㕳ᶾ฀攥炽㌃㕿禧㕷䤊禨畵㐬畷畺䵱畲㔢൵㐫畲圮浱ԩ浹⒀䵾൹൶浰൱畾䵾䐈䵾〥琪當ᵻൽ暁䵾啻━篢⵵啲礅⨁ټᵻᕺ椦൱ൿᕾⸯ吆㕽㖱㕼玆ᒷ⵰ᶠ浻尨㙬浳
... [46032 more characters cut, run the example to see the whole response]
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
{"type":"response-file-analysis","format":"json","id":"1","results":{"parse":{"files":[{"parsed":"[1,1,1,6,7,0,\"expr\",false,\"x <- 1\"],[1,1,1,1,1,3,\"SYMBOL\",true,\"x\"],[1,1,1,1,3,7,\"expr\",false,\"x\"],[1,3,1,4,2,7,\"LEFT_ASSIGN\",true,\"<-\"],[1,6,1,6,4,5,\"NUM_CONST\",true,\"1\"],[1,6,1,6,5,7,\"expr\",false,\"1\"],[2,1,2,5,16,0,\"expr\",false,\"x + 1\"],[2,1,2,1,10,12,\"SYMBOL\",true,\"x\"],[2,1,2,1,12,16,\"expr\",false,\"x\"],[2,3,2,3,11,16,\"'+'\",true,\"+\"],[2,5,2,5,13,14,\"NUM_CONST\",true,\"1\"],[2,5,2,5,14,16,\"expr\",false,\"1\"]","filePath":"/tmp/tmp-1605893-hQjefz0G61P7-.R"}],".meta":{}},"normalize":{"ast":{"type":"RProject","files":[{"root":{"type":"RExpressionList","children":[{"type":"RBinaryOp","location":[1,3,1,4],"lhs":{"type":"RSymbol","location":[1,1,1,1],"content":"x","lexeme":"x","info":{"fullRange":[1,1,1,1],"adToks":[],"id":0,"parent":2,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-1605893-hQjefz0G61P7-.R"}},"rhs":{"location":[1,6,1,6],"lexeme":"1","info":{"fullRange":[1,6,1,6],"adToks":[],"id":1,"parent":2,"role":"bin-r","index":1,"nest":0,"file":"/tmp/tmp-1605893-hQjefz0G61P7-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,1,1,6],"adToks":[],"id":2,"parent":6,"nest":0,"file":"/tmp/tmp-1605893-hQjefz0G61P7-.R","index":0,"role":"el-c"}},{"type":"RBinaryOp","location":[2,3,2,3],"lhs":{"type":"RSymbol","location":[2,1,2,1],"content":"x","lexeme":"x","info":{"fullRange":[2,1,2,1],"adToks":[],"id":3,"parent":5,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-1605893-hQjefz0G61P7-.R"}},"rhs":{"location":[2,5,2,5],"lexeme":"1","info":{"fullRange":[2,5,2,5],"adToks":[],"id":4,"parent":5,"role":"bin-r","index":1,"nest":0,"file":"/tmp/tmp-1605893-hQjefz0G61P7-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"operator":"+","lexeme":"+","info":{"fullRange":[2,1,2,5],"adToks":[],"id":5,"parent":6,"nest":0,"file":"/tmp/tmp-1605893-hQjefz0G61P7-.R","index":1,"role":"el-c"}}],"info":{"adToks":[],"id":6,"nest":0,"file":"/tmp/tmp-1605893-hQjefz0G61P7-.R","role":"root","index":0}},"filePath":"/tmp/tmp-1605893-hQjefz0G61P7-.R"}],"info":{"id":7}},".meta":{}},"dataflow":{"unknownReferences":[],"in":[{"nodeId":2,"name":"<-","type":2},{"nodeId":5,"name":"+","type":2}],"out":[{"nodeId":0,"name":"x","type":4,"definedAt":2,"value":[1]}],"environment":{"level":0,"current":{"id":1528,"parent":"<BuiltInEnvironment>","memory":[["x",[{"nodeId":0,"name":"x","type":4,"definedAt":2,"value":[1]}]],["#sink:output",[{"nodeId":5,"name":"#sink:output","type":4,"definedAt":5,"cds":[]}]]],"globalEnv":true}},"graph":{"rootVertices":[1,0,2,3,4,5],"vertexInformation":[[1,{"tag":"value","id":1}],[0,{"tag":"vdef","id":0,"source":[1]}],[2,{"tag":"fcall","id":2,"name":"<-","onlyBuiltin":true,"args":[{"nodeId":0,"type":32},{"nodeId":1,"type":32}],"origin":["builtin:assign"]}],[3,{"tag":"use","id":3}],[4,{"tag":"value","id":4}],[5,{"tag":"fcall","id":5,"name":"+","onlyBuiltin":true,"args":[{"nodeId":3,"type":32},{"nodeId":4,"type":32}],"origin":["builtin:d"]}]],"edgeInformation":[[2,[[1,{"types":65}],[0,{"types":72}],["built-in:<-",{"types":5}],[3,{"types":4096}]]],[1,[[0,{"types":4096}]]],[0,[[2,{"types":4098}],[1,{"types":2}]]],[5,[[3,{"types":65}],[4,{"types":65}],["built-in:+",{"types":5}]]],[3,[[0,{"types":1}],[4,{"types":4096}]]],[4,[[5,{"types":4096}]]]],"_unknownSideEffects":[],"_ambientAccess":[[5,{"reads":["#options","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}]]},"entryPoint":2,"cfgEntry":1,"exitPoints":[{"type":0,"nodeId":5}],"hooks":[],".meta":{}}}}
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
{"type":"response-slice","id":"2","results":{"slice":{"timesHitThreshold":0,"result":[3,0,2,1],"slicedFor":[3,3],"freeNames":[],".meta":{}},"reconstruct":{"code":"x <- 1\nx","files":[{"path":"/tmp/tmp-1605893-hQjefz0G61P7-.R","code":"x <- 1\nx"}],"linesWithAutoSelected":0,".meta":{}}}}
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
{"type":"response-file-analysis","format":"json","id":"1","results":{"parse":{"files":[{"parsed":"[1,1,1,15,10,0,\"expr\",false,\"library(ggplot)\"],[1,1,1,7,1,3,\"SYMBOL_FUNCTION_CALL\",true,\"library\"],[1,1,1,7,3,10,\"expr\",false,\"library\"],[1,8,1,8,2,10,\"'('\",true,\"(\"],[1,9,1,14,4,6,\"SYMBOL\",true,\"ggplot\"],[1,9,1,14,6,10,\"expr\",false,\"ggplot\"],[1,15,1,15,5,10,\"')'\",true,\")\"],[2,1,2,14,23,0,\"expr\",false,\"library(dplyr)\"],[2,1,2,7,14,16,\"SYMBOL_FUNCTION_CALL\",true,\"library\"],[2,1,2,7,16,23,\"expr\",false,\"library\"],[2,8,2,8,15,23,\"'('\",true,\"(\"],[2,9,2,13,17,19,\"SYMBOL\",true,\"dplyr\"],[2,9,2,13,19,23,\"expr\",false,\"dplyr\"],[2,14,2,14,18,23,\"')'\",true,\")\"],[3,1,3,14,36,0,\"expr\",false,\"library(readr)\"],[3,1,3,7,27,29,\"SYMBOL_FUNCTION_CALL\",true,\"library\"],[3,1,3,7,29,36,\"expr\",false,\"library\"],[3,8,3,8,28,36,\"'('\",true,\"(\"],[3,9,3,13,30,32,\"SYMBOL\",true,\"readr\"],[3,9,3,13,32,36,\"expr\",false,\"readr\"],[3,14,3,14,31,36,\"')'\",true,\")\"],[5,1,5,25,42,-59,\"COMMENT\",true,\"# read data with read_csv\"],[6,1,6,28,59,0,\"expr\",false,\"data <- read_csv('data.csv')\"],[6,1,6,4,45,47,\"SYMBOL\",true,\"data\"],[6,1,6,4,47,59,\"expr\",false,\"data\"],[6,6,6,7,46,59,\"LEFT_ASSIGN\",true,\"<-\"],[6,9,6,28,57,59,\"expr\",false,\"read_csv('data.csv')\"],[6,9,6,16,48,50,\"SYMBOL_FUNCTION_CALL\",true,\"read_csv\"],[6,9,6,16,50,57,\"expr\",false,\"read_csv\"],[6,17,6,17,49,57,\"'('\",true,\"(\"],[6,18,6,27,51,53,\"STR_CONST\",true,\"'data.csv'\"],[6,18,6,27,53,57,\"expr\",false,\"'data.csv'\"],[6,28,6,28,52,57,\"')'\",true,\")\"],[7,1,7,30,76,0,\"expr\",false,\"data2 <- read_csv('data2.csv')\"],[7,1,7,5,62,64,\"SYMBOL\",true,\"data2\"],[7,1,7,5,64,76,\"expr\",false,\"data2\"],[7,7,7,8,63,76,\"LEFT_ASSIGN\",true,\"<-\"],[7,10,7,30,74,76,\"expr\",false,\"read_csv('data2.csv')\"],[7,10,7,17,65,67,\"SYMBOL_FUNCTION_CALL\",true,\"read_csv\"],[7,10,7,17,67,74,\"expr\",false,\"read_csv\"],[7,18,7,18,66,74,\"'('\",true,\"(\"],[7,19,7,29,68,70,\"STR_CONST\",true,\"'data2.csv'\"],[7,19,7,29,70,74,\"expr\",false,\"'data2.csv'\"],[7,30,7,30,69,74,\"')'\",true,\")\"],[9,1,9,17,98,0,\"expr\",false,\"m <- mean(data$x)\"],[9,1,9,1,81,83,\"SYMBOL\",true,\"m\"],[9,1,9,1,83,98,\"expr\",false,\"m\"],[9,3,9,4,82,98,\"LEFT_ASSIGN\",true,\"<-\"],[9,6,9,17,96,98,\"expr\",false,\"mean(data$x)\"],[9,6,9,9,84,86,\"SYMBOL_FUNCTION_CALL\",true,\"mean\"],[9,6,9,9,86,96,\"expr\",false,\"mean\"],[9,10,9,10,85,96,\"'('\",true,\"(\"],[9,11,9,16,91,96,\"expr\",false,\"data$x\"],[9,11,9,14,87,89,\"SYMBOL\",true,\"data\"],[9,11,9,14,89,91,\"expr\",false,\"data\"],[9,15,9,15,88,91,\"'$'\",true,\"$\"],[9,16,9,16,90,91,\"SYMBOL\",true,\"x\"],[9,17,9,17,92,96,\"')'\",true,\")\"],[10,1,10,8,110,0,\"expr\",false,\"print(m)\"],[10,1,10,5,101,103,\"SYMBOL_FUNCTION_CALL\",true,\"print\"],[10,1,10,5,103,110,\"expr\",false,\"print\"],[10,6,10,6,102,110,\"'('\",true,\"(\"],[10,7,10,7,104,106,\"SYMBOL\",true,\"m\"],[10,7,10,7,106,110,\"expr\",false,\"m\"],[10,8,10,8,105,110,\"')'\",true,\")\"],[12,1,14,20,158,0,\"expr\",false,\"data %>%\\n\\tggplot(aes(x = x, y = y)) +\\n\\tgeom_point()\"],[12,1,13,33,149,158,\"expr\",false,\"data %>%\\n\\tggplot(aes(x = x, y = y))\"],[12,1,12,4,116,118,\"SYMBOL\",true,\"data\"],[12,1,12,4,118,149,\"expr\",false,\"data\"],[12,6,12,8,117,149,\"SPECIAL\",true,\"%>%\"],[13,9,13,33,147,149,\"expr\",false,\"ggplot(aes(x = x, y = y))\"],[13,9,13,14,120,122,\"SYMBOL_FUNCTION_CALL\",true,\"ggplot\"],[13,9,13,14,122,147,\"expr\",false,\"ggplot\"],[13,15,13,15,121,147,\"'('\",true,\"(\"],[13,16,13,32,142,147,\"expr\",false,\"aes(x = x, y = y)\"],[13,16,13,18,123,125,\"SYMBOL_FUNCTION_CALL\",true,\"aes\"],[13,16,13,18,125,142,\"expr\",false,\"aes\"],[13,19,13,19,124,142,\"'('\",true,\"(\"],[13,20,13,20,126,142,\"SYMBOL_SUB\",true,\"x\"],[13,22,13,22,127,142,\"EQ_SUB\",true,\"=\"],[13,24,13,24,128,130,\"SYMBOL\",true,\"x\"],[13,24,13,24,130,142,\"expr\",false,\"x\"],[13,25,13,25,129,142,\"','\",true,\",\"],[13,27,13,27,134,142,\"SYMBOL_SUB\",true,\"y\"],[13,29,13,29,135,142,\"EQ_SUB\",true,\"=\"],[13,31,13,31,136,138,\"SYMBOL\",true,\"y\"],[13,31,13,31,138,142,\"expr\",false,\"y\"],[13,32,13,32,137,142,\"')'\",true,\")\"],[13,33,13,33,143,147,\"')'\",true,\")\"],[13,35,13,35,148,158,\"'+'\",true,\"+\"],[14,9,14,20,156,158,\"expr\",false,\"geom_point()\"],[14,9,14,18,151,153,\"SYMBOL_FUNCTION_CALL\",true,\"geom_point\"],[14,9,14,18,153,156,\"expr\",false,\"geom_point\"],[14,19,14,19,152,156,\"'('\",true,\"(\"],[14,20,14,20,154,156,\"')'\",true,\")\"],[16,1,16,22,184,0,\"expr\",false,\"plot(data2$x, data2$y)\"],[16,1,16,4,163,165,\"SYMBOL_FUNCTION_CALL\",true,\"plot\"],[16,1,16,4,165,184,\"expr\",false,\"plot\"],[16,5,16,5,164,184,\"'('\",true,\"(\"],[16,6,16,12,170,184,\"expr\",false,\"data2$x\"],[16,6,16,10,166,168,\"SYMBOL\",true,\"data2\"],[16,6,16,10,168,170,\"expr\",false,\"data2\"],[16,11,16,11,167,170,\"'$'\",true,\"$\"],[16,12,16,12,169,170,\"SYMBOL\",true,\"x\"],[16,13,16,13,171,184,\"','\",true,\",\"],[16,15,16,21,179,184,\"expr\",false,\"data2$y\"],[16,15,16,19,175,177,\"SYMBOL\",true,\"data2\"],[16,15,16,19,177,179,\"expr\",false,\"data2\"],[16,20,16,20,176,179,\"'$'\",true,\"$\"],[16,21,16,21,178,179,\"SYMBOL\",true,\"y\"],[16,22,16,22,180,184,\"')'\",true,\")\"],[17,1,17,24,209,0,\"expr\",false,\"points(data2$x, data2$y)\"],[17,1,17,6,188,190,\"SYMBOL_FUNCTION_CALL\",true,\"points\"],[17,1,17,6,190,209,\"expr\",false,\"points\"],[17,7,17,7,189,209,\"'('\",true,\"(\"],[17,8,17,14,195,209,\"expr\",false,\"data2$x\"],[17,8,17,12,191,193,\"SYMBOL\",true,\"data2\"],[17,8,17,12,193,195,\"expr\",false,\"data2\"],[17,13,17,13,192,195,\"'$'\",true,\"$\"],[17,14,17,14,194,195,\"SYMBOL\",true,\"x\"],[17,15,17,15,196,209,\"','\",true,\",\"],[17,17,17,23,204,209,\"expr\",false,\"data2$y\"],[17,17,17,21,200,202,\"SYMBOL\",true,\"data2\"],[17,17,17,21,202,204,\"expr\",false,\"data2\"],[17,22,17,22,201,204,\"'$'\",true,\"$\"],[17,23,17,23,203,204,\"SYMBOL\",true,\"y\"],[17,24,17,24,205,209,\"')'\",true,\")\"],[19,1,19,20,235,0,\"expr\",false,\"print(mean(data2$k))\"],[19,1,19,5,215,217,\"SYMBOL_FUNCTION_CALL\",true,\"print\"],[19,1,19,5,217,235,\"expr\",false,\"print\"],[19,6,19,6,216,235,\"'('\",true,\"(\"],[19,7,19,19,230,235,\"expr\",false,\"mean(data2$k)\"],[19,7,19,10,218,220,\"SYMBOL_FUNCTION_CALL\",true,\"mean\"],[19,7,19,10,220,230,\"expr\",false,\"mean\"],[19,11,19,11,219,230,\"'('\",true,\"(\"],[19,12,19,18,225,230,\"expr\",false,\"data2$k\"],[19,12,19,16,221,223,\"SYMBOL\",true,\"data2\"],[19,12,19,16,223,225,\"expr\",false,\"data2\"],[19,17,19,17,222,225,\"'$'\",true,\"$\"],[19,18,19,18,224,225,\"SYMBOL\",true,\"k\"],[19,19,19,19,226,230,\"')'\",true,\")\"],[19,20,19,20,231,235,\"')'\",true,\")\"]","filePath":"/tmp/tmp-1605893-GjzRtNJuWN0U-.R"}],".meta":{}},"normalize":{"ast":{"type":"RProject","files":[{"root":{"type":"RExpressionList","children":[{"type":"RFunctionCall","named":true,"location":[1,1,1,7],"lexeme":"library","functionName":{"type":"RSymbol","location":[1,1,1,7],"content":"library","lexeme":"library","info":{"fullRange":[1,1,1,15],"adToks":[],"id":0,"parent":3,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-1605893-GjzRtNJuWN0U-.R"}},"arguments":[{"type":"RArgument","location":[1,9,1,14],"lexeme":"ggplot","value":{"type":"RSymbol","location":[1,9,1,14],"content":"ggplot","lexeme":"ggplot","info":{"fullRange":[1,9,1,14],"adToks":[],"id":1,"parent":2,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-1605893-GjzRtNJuWN0U-.R"}},"info":{"fullRange":[1,9,1,14],"adToks":[],"id":2,"parent":3,"nest":0,"file":"/tmp/tmp-1605893-GjzRtNJuWN0U-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[1,1,1,15],"adToks":[],"id":3,"parent":90,"nest":0,"file":"/tmp/tmp-1605893-GjzRtNJuWN0U-.R","index":0,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[2,1,2,7],"lexeme":"library","functionName":{"type":"RSymbol","location":[2,1,2,7],"content":"library","lexeme":"library","info":{"fullRange":[2,1,2,14],"adToks":[],"id":4,"parent":7,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-1605893-GjzRtNJuWN0U-.R"}},"arguments":[{"type":"RArgument","location":[2,9,2,13],"lexeme":"dplyr","value":{"type":"RSymbol","location":[2,9,2,13],"content":"dplyr","lexeme":"dplyr","info":{"fullRange":[2,9,2,13],"adToks":[],"id":5,"parent":6,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-1605893-GjzRtNJuWN0U-.R"}},"info":{"fullRange":[2,9,2,13],"adToks":[],"id":6,"parent":7,"nest":0,"file":"/tmp/tmp-1605893-GjzRtNJuWN0U-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[2,1,2,14],"adToks":[],"id":7,"parent":90,"nest":0,"file":"/tmp/tmp-1605893-GjzRtNJuWN0U-.R","index":1,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[3,1,3,7],"lexeme":"library","functionName":{"type":"RSymbol","location":[3,1,3,7],"content":"library","lexeme":"library","info":{"fullRange":[3,1,3,14],"adToks":[],"id":8,"parent":11,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-1605893-GjzRtNJuWN0U-.R"}},"arguments":[{"type":"RArgument","location":[3,9,3,13],"lexeme":"readr","value":{"type":"RSymbol","location":[3,9,3,13],"content":"readr","lexeme":"readr","info":{"fullRange":[3,9,3,13],"adToks":[],"id":9,"parent":10,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-1605893-GjzRtNJuWN0U-.R"}},"info":{"fullRange":[3,9,3,13],"adToks":[],"id":10,"parent":11,"nest":0,"file":"/tmp/tmp-1605893-GjzRtNJuWN0U-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[3,1,3,14],"adToks":[],"id":11,"parent":90,"nest":0,"file":"/tmp/tmp-1605893-GjzRtNJuWN0U-.R","index":2,"role":"el-c"}},{"type":"RBinaryOp","location":[6,6,6,7],"lhs":{"type":"RSymbol","location":[6,1,6,4],"content":"data","lexeme":"data","info":{"fullRange":[6,1,6,4],"adToks":[],"id":12,"parent":17,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-1605893-GjzRtNJuWN0U-.R"}},"rhs":{"type":"RFunctionCall","named":true,"location":[6,9,6,16],"lexeme":"read_csv","functionName":{"type":"RSymbol","location":[6,9,6,16],"content":"read_csv","lexeme":"read_csv","info":{"fullRange":[6,9,6,28],"adToks":[],"id":13,"parent":16,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-1605893-GjzRtNJuWN0U-.R"}},"arguments":[{"type":"RArgument","location":[6,18,6,27],"lexeme":"'data.csv'","value":{"type":"RString","location":[6,18,6,27],"content":{"str":"data.csv","quotes":"'"},"lexeme":"'data.csv'","info":{"fullRange":[6,18,6,27],"adToks":[],"id":14,"parent":15,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-1605893-GjzRtNJuWN0U-.R"}},"info":{"fullRange":[6,18,6,27],"adToks":[],"id":15,"parent":16,"nest":0,"file":"/tmp/tmp-1605893-GjzRtNJuWN0U-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[6,9,6,28],"adToks":[],"id":16,"parent":17,"nest":0,"file":"/tmp/tmp-1605893-GjzRtNJuWN0U-.R","index":1,"role":"bin-r"}},"operator":"<-","lexeme":"<-","info":{"fullRange":[6,1,6,28],"adToks":[{"type":"RComment","location":[5,1,5,25],"lexeme":"# read data with read_csv","info":{"fullRange":[6,1,6,28],"adToks":[]}}],"id":17,"parent":90,"nest":0,"file":"/tmp/tmp-1605893-GjzRtNJuWN0U-.R","index":3,"role":"el-c"}},{"type":"RBinaryOp","location":[7,7,7,8],"lhs":{"type":"RSymbol","location":[7,1,7,5],"content":"data2","lexeme":"data2","info":{"fullRange":[7,1,7,5],"adToks":[],"id":18,"parent":23,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-1605893-GjzRtNJuWN0U-.R"}},"rhs":{"type":"RFunctionCall","named":true,"location":[7,10,7,17],"lexeme":"read_csv","functionName":{"type":"RSymbol","location":[7,10,7,17],"content":"read_csv","lexeme":"read_csv","info":{"fullRange":[7,10,7,30],"adToks":[],"id":19,"parent":22,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-1605893-GjzRtNJuWN0U-.R"}},"arguments":[{"type":"RArgument","location":[7,19,7,29],"lexeme":"'data2.csv'","value":{"type":"RString","location":[7,19,7,29],"content":{"str":"data2.csv","quotes":"'"},"lexeme":"'data2.csv'","info":{"fullRange":[7,19,7,29],"adToks":[],"id":20,"parent":21,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-1605893-GjzRtNJuWN0U-.R"}},"info":{"fullRange":[7,19,7,29],"adToks":[],"id":21,"parent":22,"nest":0,"file":"/tmp/tmp-1605893-GjzRtNJuWN0U-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[7,10,7,30],"adToks":[],"id":22,"parent":23,"nest":0,"file":"/tmp/tmp-1605893-GjzRtNJuWN0U-.R","index":1,"role":"bin-r"}},"operator":"<-","lexeme":"<-","info":{"fullRange":[7,1,7,30],"adToks":[],"id":23,"parent":90,"nest":0,"file":"/tmp/tmp-1605893-GjzRtNJuWN0U-.R","index":4,"role":"el-c"}},{"type":"RBinaryOp","location":[9,3,9,4],"lhs":{"type":"RSymbol","location":[9,1,9,1],"content":"m","lexeme":"m","info":{"fullRange":[9,1,9,1],"adToks":[],"id":24,"parent":32,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-1605893-GjzRtNJuWN0U-.R"}},"rhs":{"type":"RFunctionCall","named":true,"location":[9,6,9,9],"lexeme":"mean","functionName":{"type":"RSymbol","location":[9,6,9,9],"content":"mean","lexeme":"mean","info":{"fullRange":[9,6,9,17],"adToks":[],"id":25,"parent":31,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-1605893-GjzRtNJuWN0U-.R"}},"arguments":[{"type":"RArgument","location":[9,11,9,16],"lexeme":"data$x","value":{"type":"RAccess","location":[9,15,9,15],"lexeme":"$","accessed":{"type":"RSymbol","location":[9,11,9,14],"content":"data","lexeme":"data","info":{"fullRange":[9,11,9,14],"adToks":[],"id":26,"parent":29,"role":"acc","index":0,"nest":0,"file":"/tmp/tmp-1605893-GjzRtNJuWN0U-.R"}},"operator":"$","access":[{"type":"RArgument","location":[9,16,9,16],"lexeme":"x","value":{"type":"RSymbol","location":[9,16,9,16],"content":"x","lexeme":"x","info":{"fullRange":[9,16,9,16],"adToks":[],"id":27,"parent":28,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-1605893-GjzRtNJuWN0U-.R"}},"info":{"fullRange":[9,16,9,16],"adToks":[],"id":28,"parent":29,"nest":0,"file":"/tmp/tmp-1605893-GjzRtNJuWN0U-.R","index":1,"role":"idx-acc"}}],"info":{"fullRange":[9,11,9,16],"adToks":[],"id":29,"parent":30,"nest":0,"file":"/tmp/tmp-1605893-GjzRtNJuWN0U-.R","index":0,"role":"arg-v"}},"info":{"fullRange":[9,11,9,16],"adToks":[],"id":30,"parent":31,"nest":0,"file":"/tmp/tmp-1605893-GjzRtNJuWN0U-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[9,6,9,17],"adToks":[],"id":31,"parent":32,"nest":0,"file":"/tmp/tmp-1605893-GjzRtNJuWN0U-.R","index":1,"role":"bin-r"}},"operator":"<-","lexeme":"<-","info":{"fullRange":[9,1,9,17],"adToks":[],"id":32,"parent":90,"nest":0,"file":"/tmp/tmp-1605893-GjzRtNJuWN0U-.R","index":5,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[10,1,10,5],"lexeme":"print","functionName":{"type":"RSymbol","location":[10,1,10,5],"content":"print","lexeme":"print","info":{"fullRange":[10,1,10,8],"adToks":[],"id":33,"parent":36,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-1605893-GjzRtNJuWN0U-.R"}},"arguments":[{"type":"RArgument","location":[10,7,10,7],"lexeme":"m","value":{"type":"RSymbol","location":[10,7,10,7],"content":"m","lexeme":"m","info":{"fullRange":[10,7,10,7],"adToks":[],"id":34,"parent":35,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-1605893-GjzRtNJuWN0U-.R"}},"info":{"fullRange":[10,7,10,7],"adToks":[],"id":35,"parent":36,"nest":0,"file":"/tmp/tmp-1605893-GjzRtNJuWN0U-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[10,1,10,8],"adToks":[],"id":36,"parent":90,"nest":0,"file":"/tmp/tmp-1605893-GjzRtNJuWN0U-.R","index":6,"role":"el-c"}},{"type":"RBinaryOp","location":[13,35,13,35],"lhs":{"type":"RFunctionCall","named":true,"infixSpecial":true,"lexeme":"data %>%\n\tggplot(aes(x = x, y = y))","location":[12,6,12,8],"functionName":{"type":"RSymbol","location":[12,6,12,8],"lexeme":"%>%","content":"%>%","info":{"id":37,"parent":52,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-1605893-GjzRtNJuWN0U-.R"}},"arguments":[{"type":"RArgument","location":[12,1,12,4],"value":{"type":"RSymbol","location":[12,1,12,4],"content":"data","lexeme":"data","info":{"fullRange":[12,1,12,4],"adToks":[],"id":38,"parent":39,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-1605893-GjzRtNJuWN0U-.R"}},"lexeme":"data","info":{"id":39,"parent":52,"nest":0,"file":"/tmp/tmp-1605893-GjzRtNJuWN0U-.R","index":1,"role":"call-arg"}},{"type":"RArgument","location":[13,9,13,14],"value":{"type":"RFunctionCall","named":true,"location":[13,9,13,14],"lexeme":"ggplot","functionName":{"type":"RSymbol","location":[13,9,13,14],"content":"ggplot","lexeme":"ggplot","info":{"fullRange":[13,9,13,33],"adToks":[],"id":40,"parent":50,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-1605893-GjzRtNJuWN0U-.R"}},"arguments":[{"type":"RArgument","location":[13,16,13,32],"lexeme":"aes(x = x, y = y)","value":{"type":"RFunctionCall","named":true,"location":[13,16,13,18],"lexeme":"aes","functionName":{"type":"RSymbol","location":[13,16,13,18],"content":"aes","lexeme":"aes","info":{"fullRange":[13,16,13,32],"adToks":[],"id":41,"parent":48,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-1605893-GjzRtNJuWN0U-.R"}},"arguments":[{"type":"RArgument","location":[13,20,13,20],"lexeme":"x","name":{"type":"RSymbol","location":[13,20,13,20],"content":"x","lexeme":"x","info":{"fullRange":[13,20,13,20],"adToks":[],"id":42,"parent":44,"role":"arg-n","index":0,"nest":0,"file":"/tmp/tmp-1605893-GjzRtNJuWN0U-.R"}},"value":{"type":"RSymbol","location":[13,24,13,24],"content":"x","lexeme":"x","info":{"fullRange":[13,24,13,24],"adToks":[],"id":43,"parent":44,"role":"arg-v","index":1,"nest":0,"file":"/tmp/tmp-1605893-GjzRtNJuWN0U-.R"}},"info":{"fullRange":[13,20,13,20],"adToks":[],"id":44,"parent":48,"nest":0,"file":"/tmp/tmp-1605893-GjzRtNJuWN0U-.R","index":1,"role":"call-arg"}},{"type":"RArgument","location":[13,27,13,27],"lexeme":"y","name":{"type":"RSymbol","location":[13,27,13,27],"content":"y","lexeme":"y","info":{"fullRange":[13,27,13,27],"adToks":[],"id":45,"parent":47,"role":"arg-n","index":0,"nest":0,"file":"/tmp/tmp-1605893-GjzRtNJuWN0U-.R"}},"value":{"type":"RSymbol","location":[13,31,13,31],"content":"y","lexeme":"y","info":{"fullRange":[13,31,13,31],"adToks":[],"id":46,"parent":47,"role":"arg-v","index":1,"nest":0,"file":"/tmp/tmp-1605893-GjzRtNJuWN0U-.R"}},"info":{"fullRange":[13,27,13,27],"adToks":[],"id":47,"parent":48,"nest":0,"file":"/tmp/tmp-1605893-GjzRtNJuWN0U-.R","index":2,"role":"call-arg"}}],"info":{"fullRange":[13,16,13,32],"adToks":[],"id":48,"parent":49,"nest":0,"file":"/tmp/tmp-1605893-GjzRtNJuWN0U-.R","index":0,"role":"arg-v"}},"info":{"fullRange":[13,16,13,32],"adToks":[],"id":49,"parent":50,"nest":0,"file":"/tmp/tmp-1605893-GjzRtNJuWN0U-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[13,9,13,33],"adToks":[],"id":50,"parent":51,"nest":0,"file":"/tmp/tmp-1605893-GjzRtNJuWN0U-.R","index":0,"role":"arg-v"}},"lexeme":"ggplot","info":{"id":51,"parent":52,"nest":0,"file":"/tmp/tmp-1605893-GjzRtNJuWN0U-.R","index":2,"role":"call-arg"}}],"info":{"adToks":[],"id":52,"parent":55,"nest":0,"file":"/tmp/tmp-1605893-GjzRtNJuWN0U-.R","role":"bin-l"}},"rhs":{"type":"RFunctionCall","named":true,"location":[14,9,14,18],"lexeme":"geom_point","functionName":{"type":"RSymbol","location":[14,9,14,18],"content":"geom_point","lexeme":"geom_point","info":{"fullRange":[14,9,14,20],"adToks":[],"id":53,"parent":54,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-1605893-GjzRtNJuWN0U-.R"}},"arguments":[],"info":{"fullRange":[14,9,14,20],"adToks":[],"id":54,"parent":55,"nest":0,"file":"/tmp/tmp-1605893-GjzRtNJuWN0U-.R","index":1,"role":"bin-r"}},"operator":"+","lexeme":"+","info":{"fullRange":[12,1,14,20],"adToks":[],"id":55,"parent":90,"nest":0,"file":"/tmp/tmp-1605893-GjzRtNJuWN0U-.R","index":7,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[16,1,16,4],"lexeme":"plot","functionName":{"type":"RSymbol","location":[16,1,16,4],"content":"plot","lexeme":"plot","info":{"fullRange":[16,1,16,22],"adToks":[],"id":56,"parent":67,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-1605893-GjzRtNJuWN0U-.R"}},"arguments":[{"type":"RArgument","location":[16,6,16,12],"lexeme":"data2$x","value":{"type":"RAccess","location":[16,11,16,11],"lexeme":"$","accessed":{"t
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
