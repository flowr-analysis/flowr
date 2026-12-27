_<span title="an overview of flowR's interface">Generated</span> from '[wiki-interface.ts](https://github.com/flowr-analysis/flowr/tree/main/src/documentation/wiki-interface.ts "src/documentation/wiki-interface.ts")' on 2026-12-26, 20:12:47 UTC (v2.17.23, R v4.6.2), do not edit directly._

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
Query: absint (7 ms)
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
Query: linter (13 ms)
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
{"type":"response-file-analysis","format":"json","id":"1","results":{"parse":{"files":[{"parsed":"[1,1,1,6,7,0,\"expr\",false,\"x <- 1\"],[1,1,1,1,1,3,\"SYMBOL\",true,\"x\"],[1,1,1,1,3,7,\"expr\",false,\"x\"],[1,3,1,4,2,7,\"LEFT_ASSIGN\",true,\"<-\"],[1,6,1,6,4,5,\"NUM_CONST\",true,\"1\"],[1,6,1,6,5,7,\"expr\",false,\"1\"],[2,1,2,5,16,0,\"expr\",false,\"x + 1\"],[2,1,2,1,10,12,\"SYMBOL\",true,\"x\"],[2,1,2,1,12,16,\"expr\",false,\"x\"],[2,3,2,3,11,16,\"'+'\",true,\"+\"],[2,5,2,5,13,14,\"NUM_CONST\",true,\"1\"],[2,5,2,5,14,16,\"expr\",false,\"1\"]","filePath":"/tmp/tmp-3248612-ZWEB4P4as5VT-.R"}],".meta":{}},"normalize":{"ast":{"type":"RProject","files":[{"root":{"type":"RExpressionList","children":[{"type":"RBinaryOp","location":[1,3,1,4],"lhs":{"type":"RSymbol","location":[1,1,1,1],"content":"x","lexeme":"x","info":{"fullRange":[1,1,1,1],"adToks":[],"id":0,"parent":2,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-3248612-ZWEB4P4as5VT-.R"}},"rhs":{"location":[1,6,1,6],"lexeme":"1","info":{"fullRange":[1,6,1,6],"adToks":[],"id":1,"parent":2,"role":"bin-r","index":1,"nest":0,"file":"/tmp/tmp-3248612-ZWEB4P4as5VT-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,1,1,6],"adToks":[],"id":2,"parent":6,"nest":0,"file":"/tmp/tmp-3248612-ZWEB4P4as5VT-.R","index":0,"role":"el-c"}},{"type":"RBinaryOp","location":[2,3,2,3],"lhs":{"type":"RSymbol","location":[2,1,2,1],"content":"x","lexeme":"x","info":{"fullRange":[2,1,2,1],"adToks":[],"id":3,"parent":5,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-3248612-ZWEB4P4as5VT-.R"}},"rhs":{"location":[2,5,2,5],"lexeme":"1","info":{"fullRange":[2,5,2,5],"adToks":[],"id":4,"parent":5,"role":"bin-r","index":1,"nest":0,"file":"/tmp/tmp-3248612-ZWEB4P4as5VT-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"operator":"+","lexeme":"+","info":{"fullRange":[2,1,2,5],"adToks":[],"id":5,"parent":6,"nest":0,"file":"/tmp/tmp-3248612-ZWEB4P4as5VT-.R","index":1,"role":"el-c"}}],"info":{"adToks":[],"id":6,"nest":0,"file":"/tmp/tmp-3248612-ZWEB4P4as5VT-.R","role":"root","index":0}},"filePath":"/tmp/tmp-3248612-ZWEB4P4as5VT-.R"}],"info":{"id":7}},".meta":{}},"dataflow":{"unknownReferences":[],"in":[{"nodeId":2,"name":"<-","type":2},{"nodeId":5,"name":"+","type":2}],"out":[{"nodeId":0,"name":"x","type":4,"definedAt":2,"value":[1]}],"environment":{"level":0,"current":{"id":118,"parent":"<BuiltInEnvironment>","memory":[["x",[{"nodeId":0,"name":"x","type":4,"definedAt":2,"value":[1]}]],["#sink:output",[{"nodeId":5,"name":"#sink:output","type":4,"definedAt":5,"cds":[]}]]],"globalEnv":true}},"graph":{"rootVertices":[1,0,2,3,4,5],"vertexInformation":[[1,{"tag":"value","id":1}],[0,{"tag":"vdef","id":0,"source":[1]}],[2,{"tag":"fcall","id":2,"name":"<-","onlyBuiltin":true,"args":[{"nodeId":0,"type":32},{"nodeId":1,"type":32}],"origin":["builtin:assign"]}],[3,{"tag":"use","id":3}],[4,{"tag":"value","id":4}],[5,{"tag":"fcall","id":5,"name":"+","onlyBuiltin":true,"args":[{"nodeId":3,"type":32},{"nodeId":4,"type":32}],"origin":["builtin:d"]}]],"edgeInformation":[[2,[[1,{"types":65}],[0,{"types":72}],["built-in:<-",{"types":5}],[3,{"types":4096}]]],[1,[[0,{"types":4096}]]],[0,[[2,{"types":4098}],[1,{"types":2}]]],[5,[[3,{"types":65}],[4,{"types":65}],["built-in:+",{"types":5}]]],[3,[[0,{"types":1}],[4,{"types":4096}]]],[4,[[5,{"types":4096}]]]],"_unknownSideEffects":[],"_ambientAccess":[[5,{"reads":["#options","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}]]},"entryPoint":2,"cfgEntry":1,"exitPoints":[{"type":0,"nodeId":5}],"hooks":[],".meta":{}}}}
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
{"id":"1","type":"error","fatal":false,"reason":"Error while analyzing file sample.R: GuardError: unable to parse R code (see the log for more information) for request {\"request\":\"text\",\"content\":\"x <-\"}}\n Report a Bug: https://github.com/flowr-analysis/flowr/issues/new?body=%3C!%2D%2D%20Please%20describe%20your%20issue%20in%20more%20detail%20below!%20%2D%2D%3E%0A%0A%0A%3C!%2D%2D%20Automatically%20generated%20issue%20metadata%2C%20please%20do%20not%20edit%20or%20delete%20content%20below%20this%20line%20%2D%2D%3E%0A%2D%2D%2D%0A%0AflowR%20version%3A%202.17.23%0Anode%20version%3A%20v26.15.0%0Anode%20arch%3A%20x64%0Anode%20platform%3A%20linux%0Amessage%3A%20%60unable%20to%20parse%20R%20code%20%28see%20the%20log%20for%20more%20information%29%20for%20request%20%7B%22request%22%3A%22text%22%2C%22content%22%3A%22x%20%3C%2D%22%7D%7D%60%0Astack%20trace%3A%0A%60%60%60%0A%20%20%20%20at%20guard%20%28%3C%3E%2Fsrc%2Futil%2Fassert.ts%3A127%3A9%29%0A%20%20%20%20at%20guardRetrievedOutput%20%28%3C%3E%2Fsrc%2Fr%2Dbridge%2Fretriever.ts%3A137%3A7%29%0A%20%20%20%20at%20%3C%3E%2Fsrc%2Fr%2Dbridge%2Fretriever.ts%3A106%3A4%0A%20%20%20%20at%20processTicksAndRejections%20%28node%3Ainternal%2Fprocess%2Ftask_queues%3A104%3A5%29%0A%20%20%20%20at%20async%20Object.parseRequests%20%5Bas%20processor%5D%20%28%3C%3E%2Fsrc%2Fr%2Dbridge%2Fparser.ts%3A112%3A19%29%0A%20%20%20%20at%20async%20PipelineExecutor.nextStep%20%28%3C%3E%2Fsrc%2Fcore%2Fpipeline%2Dexecutor.ts%3A173%3A25%29%0A%20%20%20%20at%20async%20FlowrAnalyzerCache.stepTapeUntil%20%28%3C%3E%2Fsrc%2Fproject%2Fcache%2Fflowr%2Danalyzer%2Dcache.ts%3A127%3A4%29%0A%60%60%60%0A%0A%2D%2D%2D%0A%09"}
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
{"type":"response-file-analysis","format":"json","id":"1","cfg":{"graph":{"roots":[0,1,2,6,5,7,8,12,11,13,14,15,16,17,18,19,23,25,27,29,30,31],"vtxInfos":[[0,[2,0]],[1,[2,1]],[2,[2,2]],[6,[2,6]],[5,[2,5]],[7,[1,7]],[8,[2,8]],[12,[2,12]],[11,[2,11]],[13,[1,13]],[14,[2,14]],[15,[1,15]],[16,[2,16]],[17,[2,17]],[18,[2,18]],[19,[2,19]],[23,[2,23]],[25,[1,25]],[27,[2,27]],[29,[1,29]],[30,[2,30]],[31,[1,31]]],"bbChildren":[],"edgeInfos":[[2,[[6,{"id":15,"when":true}],[12,{"id":15,"when":false}]]],[0,[[1,0]]],[1,[[2,0]]],[7,[[8,0]]],[6,[[5,0]]],[5,[[7,0]]],[8,[[15,0]]],[15,[[17,0]]],[13,[[14,0]]],[12,[[11,0]]],[11,[[13,0]]],[14,[[15,0]]],[19,[[16,0]]],[18,[[19,0]]],[17,[[18,0]]],[25,[[27,0]]],[23,[[25,0]]],[29,[[30,0]]],[27,[[29,0]]],[30,[[16,0]]],[16,[[31,{"id":31,"when":false}],[23,{"id":31,"when":true}]]]],"mayHaveBasicBlocks":false},"entryPoints":[0],"exitPoints":[31],"returns":[],"breaks":[],"nexts":[]},"results":{"parse":{"files":[{"parsed":"[1,1,1,42,38,0,\"expr\",false,\"if(unknown > 0) { x <- 2 } else { x <- 5 }\"],[1,1,1,2,1,38,\"IF\",true,\"if\"],[1,3,1,3,2,38,\"'('\",true,\"(\"],[1,4,1,14,9,38,\"expr\",false,\"unknown > 0\"],[1,4,1,10,3,5,\"SYMBOL\",true,\"unknown\"],[1,4,1,10,5,9,\"expr\",false,\"unknown\"],[1,12,1,12,4,9,\"GT\",true,\">\"],[1,14,1,14,6,7,\"NUM_CONST\",true,\"0\"],[1,14,1,14,7,9,\"expr\",false,\"0\"],[1,15,1,15,8,38,\"')'\",true,\")\"],[1,17,1,26,22,38,\"expr\",false,\"{ x <- 2 }\"],[1,17,1,17,12,22,\"'{'\",true,\"{\"],[1,19,1,24,19,22,\"expr\",false,\"x <- 2\"],[1,19,1,19,13,15,\"SYMBOL\",true,\"x\"],[1,19,1,19,15,19,\"expr\",false,\"x\"],[1,21,1,22,14,19,\"LEFT_ASSIGN\",true,\"<-\"],[1,24,1,24,16,17,\"NUM_CONST\",true,\"2\"],[1,24,1,24,17,19,\"expr\",false,\"2\"],[1,26,1,26,18,22,\"'}'\",true,\"}\"],[1,28,1,31,23,38,\"ELSE\",true,\"else\"],[1,33,1,42,35,38,\"expr\",false,\"{ x <- 5 }\"],[1,33,1,33,25,35,\"'{'\",true,\"{\"],[1,35,1,40,32,35,\"expr\",false,\"x <- 5\"],[1,35,1,35,26,28,\"SYMBOL\",true,\"x\"],[1,35,1,35,28,32,\"expr\",false,\"x\"],[1,37,1,38,27,32,\"LEFT_ASSIGN\",true,\"<-\"],[1,40,1,40,29,30,\"NUM_CONST\",true,\"5\"],[1,40,1,40,30,32,\"expr\",false,\"5\"],[1,42,1,42,31,35,\"'}'\",true,\"}\"],[2,1,2,36,84,0,\"expr\",false,\"for(i in 1:x) { print(x); print(i) }\"],[2,1,2,3,41,84,\"FOR\",true,\"for\"],[2,4,2,13,53,84,\"forcond\",false,\"(i in 1:x)\"],[2,4,2,4,42,53,\"'('\",true,\"(\"],[2,5,2,5,43,53,\"SYMBOL\",true,\"i\"],[2,7,2,8,44,53,\"IN\",true,\"in\"],[2,10,2,12,51,53,\"expr\",false,\"1:x\"],[2,10,2,10,45,46,\"NUM_CONST\",true,\"1\"],[2,10,2,10,46,51,\"expr\",false,\"1\"],[2,11,2,11,47,51,\"':'\",true,\":\"],[2,12,2,12,48,50,\"SYMBOL\",true,\"x\"],[2,12,2,12,50,51,\"expr\",false,\"x\"],[2,13,2,13,49,53,\"')'\",true,\")\"],[2,15,2,36,81,84,\"expr\",false,\"{ print(x); print(i) }\"],[2,15,2,15,54,81,\"'{'\",true,\"{\"],[2,17,2,24,64,81,\"expr\",false,\"print(x)\"],[2,17,2,21,55,57,\"SYMBOL_FUNCTION_CALL\",true,\"print\"],[2,17,2,21,57,64,\"expr\",false,\"print\"],[2,22,2,22,56,64,\"'('\",true,\"(\"],[2,23,2,23,58,60,\"SYMBOL\",true,\"x\"],[2,23,2,23,60,64,\"expr\",false,\"x\"],[2,24,2,24,59,64,\"')'\",true,\")\"],[2,25,2,25,65,81,\"';'\",true,\";\"],[2,27,2,34,77,81,\"expr\",false,\"print(i)\"],[2,27,2,31,68,70,\"SYMBOL_FUNCTION_CALL\",true,\"print\"],[2,27,2,31,70,77,\"expr\",false,\"print\"],[2,32,2,32,69,77,\"'('\",true,\"(\"],[2,33,2,33,71,73,\"SYMBOL\",true,\"i\"],[2,33,2,33,73,77,\"expr\",false,\"i\"],[2,34,2,34,72,77,\"')'\",true,\")\"],[2,36,2,36,78,81,\"'}'\",true,\"}\"]","filePath":"/tmp/tmp-3248612-TzeDtNmZp2aw-.R"}],".meta":{}},"normalize":{"ast":{"type":"RProject","files":[{"root":{"type":"RExpressionList","children":[{"type":"RIfThenElse","condition":{"type":"RBinaryOp","location":[1,12,1,12],"lhs":{"type":"RSymbol","location":[1,4,1,10],"content":"unknown","lexeme":"unknown","info":{"fullRange":[1,4,1,10],"adToks":[],"id":0,"parent":2,"role":"bin-l","index":0,"nest":1,"file":"/tmp/tmp-3248612-TzeDtNmZp2aw-.R"}},"rhs":{"location":[1,14,1,14],"lexeme":"0","info":{"fullRange":[1,14,1,14],"adToks":[],"id":1,"parent":2,"role":"bin-r","index":1,"nest":1,"file":"/tmp/tmp-3248612-TzeDtNmZp2aw-.R"},"type":"RNumber","content":{"num":0,"complexNumber":false,"markedAsInt":false}},"operator":">","lexeme":">","info":{"fullRange":[1,4,1,14],"adToks":[],"id":2,"parent":15,"nest":1,"file":"/tmp/tmp-3248612-TzeDtNmZp2aw-.R","role":"if-c"}},"then":{"type":"RExpressionList","children":[{"type":"RBinaryOp","location":[1,21,1,22],"lhs":{"type":"RSymbol","location":[1,19,1,19],"content":"x","lexeme":"x","info":{"fullRange":[1,19,1,19],"adToks":[],"id":5,"parent":7,"role":"bin-l","index":0,"nest":1,"file":"/tmp/tmp-3248612-TzeDtNmZp2aw-.R"}},"rhs":{"location":[1,24,1,24],"lexeme":"2","info":{"fullRange":[1,24,1,24],"adToks":[],"id":6,"parent":7,"role":"bin-r","index":1,"nest":1,"file":"/tmp/tmp-3248612-TzeDtNmZp2aw-.R"},"type":"RNumber","content":{"num":2,"complexNumber":false,"markedAsInt":false}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,19,1,24],"adToks":[],"id":7,"parent":8,"nest":1,"file":"/tmp/tmp-3248612-TzeDtNmZp2aw-.R","index":0,"role":"el-c"}}],"grouping":[{"type":"RSymbol","location":[1,17,1,17],"content":"{","lexeme":"{","info":{"fullRange":[1,17,1,26],"adToks":[],"id":3,"parent":8,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-3248612-TzeDtNmZp2aw-.R"}},{"type":"RSymbol","location":[1,26,1,26],"content":"}","lexeme":"}","info":{"fullRange":[1,17,1,26],"adToks":[],"id":4,"parent":8,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-3248612-TzeDtNmZp2aw-.R"}}],"info":{"adToks":[],"id":8,"parent":15,"nest":1,"file":"/tmp/tmp-3248612-TzeDtNmZp2aw-.R","index":1,"role":"if-then"}},"location":[1,1,1,2],"lexeme":"if","info":{"fullRange":[1,1,1,42],"adToks":[],"id":15,"parent":32,"nest":1,"file":"/tmp/tmp-3248612-TzeDtNmZp2aw-.R","index":0,"role":"el-c"},"otherwise":{"type":"RExpressionList","children":[{"type":"RBinaryOp","location":[1,37,1,38],"lhs":{"type":"RSymbol","location":[1,35,1,35],"content":"x","lexeme":"x","info":{"fullRange":[1,35,1,35],"adToks":[],"id":11,"parent":13,"role":"bin-l","index":0,"nest":1,"file":"/tmp/tmp-3248612-TzeDtNmZp2aw-.R"}},"rhs":{"location":[1,40,1,40],"lexeme":"5","info":{"fullRange":[1,40,1,40],"adToks":[],"id":12,"parent":13,"role":"bin-r","index":1,"nest":1,"file":"/tmp/tmp-3248612-TzeDtNmZp2aw-.R"},"type":"RNumber","content":{"num":5,"complexNumber":false,"markedAsInt":false}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,35,1,40],"adToks":[],"id":13,"parent":14,"nest":1,"file":"/tmp/tmp-3248612-TzeDtNmZp2aw-.R","index":0,"role":"el-c"}}],"grouping":[{"type":"RSymbol","location":[1,33,1,33],"content":"{","lexeme":"{","info":{"fullRange":[1,33,1,42],"adToks":[],"id":9,"parent":14,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-3248612-TzeDtNmZp2aw-.R"}},{"type":"RSymbol","location":[1,42,1,42],"content":"}","lexeme":"}","info":{"fullRange":[1,33,1,42],"adToks":[],"id":10,"parent":14,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-3248612-TzeDtNmZp2aw-.R"}}],"info":{"adToks":[],"id":14,"parent":15,"nest":1,"file":"/tmp/tmp-3248612-TzeDtNmZp2aw-.R","index":2,"role":"if-other"}}},{"type":"RForLoop","variable":{"type":"RSymbol","location":[2,5,2,5],"content":"i","lexeme":"i","info":{"adToks":[],"id":16,"parent":31,"role":"for-var","index":0,"nest":1,"file":"/tmp/tmp-3248612-TzeDtNmZp2aw-.R"}},"vector":{"type":"RBinaryOp","location":[2,11,2,11],"lhs":{"location":[2,10,2,10],"lexeme":"1","info":{"fullRange":[2,10,2,10],"adToks":[],"id":17,"parent":19,"role":"bin-l","index":0,"nest":1,"file":"/tmp/tmp-3248612-TzeDtNmZp2aw-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"rhs":{"type":"RSymbol","location":[2,12,2,12],"content":"x","lexeme":"x","info":{"fullRange":[2,12,2,12],"adToks":[],"id":18,"parent":19,"role":"bin-r","index":1,"nest":1,"file":"/tmp/tmp-3248612-TzeDtNmZp2aw-.R"}},"operator":":","lexeme":":","info":{"fullRange":[2,10,2,12],"adToks":[],"id":19,"parent":31,"nest":1,"file":"/tmp/tmp-3248612-TzeDtNmZp2aw-.R","index":1,"role":"for-vec"}},"body":{"type":"RExpressionList","children":[{"type":"RFunctionCall","named":true,"location":[2,17,2,21],"lexeme":"print","functionName":{"type":"RSymbol","location":[2,17,2,21],"content":"print","lexeme":"print","info":{"fullRange":[2,17,2,24],"adToks":[],"id":22,"parent":25,"role":"call-name","index":0,"nest":1,"file":"/tmp/tmp-3248612-TzeDtNmZp2aw-.R"}},"arguments":[{"type":"RArgument","location":[2,23,2,23],"lexeme":"x","value":{"type":"RSymbol","location":[2,23,2,23],"content":"x","lexeme":"x","info":{"fullRange":[2,23,2,23],"adToks":[],"id":23,"parent":24,"role":"arg-v","index":0,"nest":1,"file":"/tmp/tmp-3248612-TzeDtNmZp2aw-.R"}},"info":{"fullRange":[2,23,2,23],"adToks":[],"id":24,"parent":25,"nest":1,"file":"/tmp/tmp-3248612-TzeDtNmZp2aw-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[2,17,2,24],"adToks":[],"id":25,"parent":30,"nest":1,"file":"/tmp/tmp-3248612-TzeDtNmZp2aw-.R","index":0,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[2,27,2,31],"lexeme":"print","functionName":{"type":"RSymbol","location":[2,27,2,31],"content":"print","lexeme":"print","info":{"fullRange":[2,27,2,34],"adToks":[],"id":26,"parent":29,"role":"call-name","index":0,"nest":1,"file":"/tmp/tmp-3248612-TzeDtNmZp2aw-.R"}},"arguments":[{"type":"RArgument","location":[2,33,2,33],"lexeme":"i","value":{"type":"RSymbol","location":[2,33,2,33],"content":"i","lexeme":"i","info":{"fullRange":[2,33,2,33],"adToks":[],"id":27,"parent":28,"role":"arg-v","index":0,"nest":1,"file":"/tmp/tmp-3248612-TzeDtNmZp2aw-.R"}},"info":{"fullRange":[2,33,2,33],"adToks":[],"id":28,"parent":29,"nest":1,"file":"/tmp/tmp-3248612-TzeDtNmZp2aw-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[2,27,2,34],"adToks":[],"id":29,"parent":30,"nest":1,"file":"/tmp/tmp-3248612-TzeDtNmZp2aw-.R","index":1,"role":"el-c"}}],"grouping":[{"type":"RSymbol","location":[2,15,2,15],"content":"{","lexeme":"{","info":{"fullRange":[2,15,2,36],"adToks":[],"id":20,"parent":30,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-3248612-TzeDtNmZp2aw-.R"}},{"type":"RSymbol","location":[2,36,2,36],"content":"}","lexeme":"}","info":{"fullRange":[2,15,2,36],"adToks":[],"id":21,"parent":30,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-3248612-TzeDtNmZp2aw-.R"}}],"info":{"adToks":[],"id":30,"parent":31,"nest":1,"file":"/tmp/tmp-3248612-TzeDtNmZp2aw-.R","index":2,"role":"for-b"}},"lexeme":"for","info":{"fullRange":[2,1,2,36],"adToks":[],"id":31,"parent":32,"nest":1,"file":"/tmp/tmp-3248612-TzeDtNmZp2aw-.R","index":1,"role":"el-c"},"location":[2,1,2,3]}],"info":{"adToks":[],"id":32,"nest":0,"file":"/tmp/tmp-3248612-TzeDtNmZp2aw-.R","role":"root","index":0}},"filePath":"/tmp/tmp-3248612-TzeDtNmZp2aw-.R"}],"info":{"id":33}},".meta":{}},"dataflow":{"unknownReferences":[],"in":[{"nodeId":15,"name":"if","type":2},{"nodeId":0,"name":"unknown","type":1024},{"nodeId":2,"name":">","type":2},{"nodeId":7,"name":"<-","cds":[{"id":15,"when":true}],"type":2},{"nodeId":8,"name":"{","cds":[{"id":15,"when":true}],"type":2},{"nodeId":13,"name":"<-","cds":[{"id":15,"when":false}],"type":2},{"nodeId":14,"name":"{","cds":[{"id":15,"when":false}],"type":2},{"nodeId":31,"name":"for","type":2},{"nodeId":19,"name":":","type":2},{"nodeId":25,"name":"print","type":2},{"nodeId":29,"name":"print","type":2}],"out":[{"nodeId":5,"name":"x","type":4,"definedAt":7,"cds":[{"id":15,"when":true}],"value":[6]},{"nodeId":11,"name":"x","type":4,"definedAt":13,"cds":[{"id":15,"when":false}],"value":[12]},{"nodeId":16,"name":"i","type":1}],"environment":{"level":0,"current":{"id":148,"parent":"<BuiltInEnvironment>","memory":[["x",[{"nodeId":5,"name":"x","type":4,"definedAt":7,"cds":[{"id":15,"when":true}],"value":[6]},{"nodeId":11,"name":"x","type":4,"definedAt":13,"cds":[{"id":15,"when":false}],"value":[12]}]],["#sink:output",[{"nodeId":15,"name":"#sink:output","type":4,"definedAt":15,"cds":[]},{"nodeId":25,"name":"#sink:output","type":4,"definedAt":25,"cds":[]},{"nodeId":29,"name":"#sink:output","type":4,"definedAt":29,"cds":[]}]],["i",[{"nodeId":16,"name":"i","type":1,"definedAt":31,"value":[19],"iterated":true}]]],"globalEnv":true}},"graph":{"rootVertices":[0,1,2,6,5,7,8,12,11,13,14,15,16,17,18,19,23,25,27,29,30,31],"vertexInformation":[[0,{"tag":"use","id":0}],[1,{"tag":"value","id":1}],[2,{"tag":"fcall","id":2,"name":">","onlyBuiltin":true,"args":[{"nodeId":0,"type":32},{"nodeId":1,"type":32}],"origin":["builtin:d"]}],[6,{"tag":"value","id":6}],[5,{"tag":"vdef","id":5,"cds":[{"id":15,"when":true}],"source":[6]}],[7,{"tag":"fcall","id":7,"name":"<-","onlyBuiltin":true,"cds":[{"id":15,"when":true}],"args":[{"nodeId":5,"type":32},{"nodeId":6,"type":32}],"origin":["builtin:assign"]}],[8,{"tag":"fcall","id":8,"name":"{","onlyBuiltin":true,"cds":[{"id":15,"when":true}],"args":[{"nodeId":7,"type":32}],"origin":["builtin:el"]}],[12,{"tag":"value","id":12}],[11,{"tag":"vdef","id":11,"cds":[{"id":15,"when":false}],"source":[12]}],[13,{"tag":"fcall","id":13,"name":"<-","onlyBuiltin":true,"cds":[{"id":15,"when":false}],"args":[{"nodeId":11,"type":32},{"nodeId":12,"type":32}],"origin":["builtin:assign"]}],[14,{"tag":"fcall","id":14,"name":"{","onlyBuiltin":true,"cds":[{"id":15,"when":false}],"args":[{"nodeId":13,"type":32}],"origin":["builtin:el"]}],[15,{"tag":"fcall","id":15,"name":"if","onlyBuiltin":true,"args":[{"nodeId":2,"type":32},{"nodeId":8,"type":32},{"nodeId":14,"type":32}],"origin":["builtin:ite"]}],[16,{"tag":"vdef","id":16,"source":[19]}],[17,{"tag":"value","id":17}],[18,{"tag":"use","id":18}],[19,{"tag":"fcall","id":19,"name":":","onlyBuiltin":true,"args":[{"nodeId":17,"type":32},{"nodeId":18,"type":32}],"origin":["builtin:d"]}],[23,{"tag":"use","id":23,"cds":[{"id":31,"when":true}]}],[25,{"tag":"fcall","id":25,"name":"print","onlyBuiltin":true,"cds":[{"id":31,"when":true}],"args":[{"nodeId":23,"type":32}],"origin":["builtin:d"]}],[27,{"tag":"use","id":27,"cds":[{"id":31,"when":true}]}],[29,{"tag":"fcall","id":29,"name":"print","onlyBuiltin":true,"cds":[{"id":31,"when":true}],"args":[{"nodeId":27,"type":32}],"origin":["builtin:d"]}],[30,{"tag":"fcall","id":30,"name":"{","onlyBuiltin":true,"cds":[{"id":31,"when":true}],"args":[{"nodeId":25,"type":32},{"nodeId":29,"type":32}],"origin":["builtin:el"]}],[31,{"tag":"fcall","id":31,"name":"for","onlyBuiltin":true,"args":[{"nodeId":16,"type":32},{"nodeId":19,"type":32},{"nodeId":30,"type":32}],"origin":["builtin:fl"]}]],"edgeInformation":[[2,[[0,{"types":65}],[1,{"types":65}],[6,{"types":8192,"cd":{"id":15,"when":true}}],[12,{"types":8192,"cd":{"id":15,"when":false}}],["built-in:>",{"types":5}]]],[0,[[1,{"types":4096}]]],[1,[[2,{"types":4096}]]],[7,[[6,{"types":65}],[5,{"types":72}],["built-in:<-",{"types":5}],[8,{"types":4096}]]],[6,[[5,{"types":4096}]]],[5,[[7,{"types":4098}],[6,{"types":2}]]],[8,[[7,{"types":72}],["built-in:{",{"types":5}],[15,{"types":4096}]]],[15,[[8,{"types":72}],[14,{"types":72}],[2,{"types":65}],["built-in:if",{"types":5}],[17,{"types":4096}]]],[13,[[12,{"types":65}],[11,{"types":72}],["built-in:<-",{"types":5}],[14,{"types":4096}]]],[12,[[11,{"types":4096}]]],[11,[[13,{"types":4098}],[12,{"types":2}]]],[14,[[13,{"types":72}],["built-in:{",{"types":5}],[15,{"types":4096}]]],[19,[[17,{"types":65}],[18,{"types":65}],[16,{"types":4096}],["built-in::",{"types":5}]]],[18,[[5,{"types":1}],[11,{"types":1}],[19,{"types":4096}]]],[17,[[18,{"types":4096}]]],[25,[[23,{"types":73}],["built-in:print",{"types":5}],[27,{"types":4096}]]],[23,[[5,{"types":1}],[11,{"types":1}],[25,{"types":4096}]]],[29,[[27,{"types":73}],["built-in:print",{"types":5}],[30,{"types":4096}]]],[27,[[16,{"types":1}],[29,{"types":4096}]]],[30,[[25,{"types":64}],[29,{"types":72}],["built-in:{",{"types":5}],[16,{"types":4096}]]],[16,[[19,{"types":2}],[31,{"types":8194,"cd":{"id":31,"when":false}}],[23,{"types":8192,"cd":{"id":31,"when":true}}]]],[31,[[16,{"types":64}],[19,{"types":65}],[30,{"types":320}],["built-in:for",{"types":5}]]]],"_unknownSideEffects":[],"_ambientAccess":[[15,{"reads":["#options","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}],[25,{"reads":["#option:digits","#option:width","#option:max.print","#option:digits.secs","#option:useFancyQuotes","#option:scipen","#option:OutDec","#option:*","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}],[29,{"reads":["#options","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}]]},"entryPoint":15,"cfgEntry":0,"exitPoints":[{"type":0,"nodeId":31}],"hooks":[],".meta":{}}}}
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
{"type":"response-file-analysis","format":"compact","id":"1","cfg":"ᯡ࡙䂼ࢀܠ墠⹰ₛ⨢灓䤦栱䀭&℡ᤨ೨‶™堥樲Wؠ㰤䠧〬檧ᅎŢ尵礻ᬅᜲ╌⋈夥峴獊嗳䧊彬⢳ʰfጡ䊐Ōlဢ䲙獑җ㘱瞠傱▊祵ᄨ咸䕍ᖳ䮦嗵㢔ᤉ㛎άᜀג䀢㰠ተ噧0䨫րٔᓺ僪ö⅞ᐭ䬱怫熆㢀⃒*呋བ༲⻱拐挗笧䉬ᙇؠᗢϧ玑ᥙℋ⹌ṧܴ眱䋴  ","results":"ᯡࠣ䄬Ԁ朥ᢠ⹰ڀ■㚑䤦檲ⲐŒ≎ĸó⻀ᬵǸ吠拀ຨ㠠禥Ꮚᐰᨀ㢦瀠‣怫₱⧠ᝪ劭᫺⨡䲂ƴŔƄ¤ȄȠ峀˙憮牲凃㮓✾㸢䉧溔㤦⫋㗈L⨠ጳ౬怪ဣࠠ吡稠䄽ຠበเβ嫹籡㉮唦㴵᱀૦ᗨˈ඲â፼仂⃎晀吮㥳䰚呕睎⽟аⱊᔁ甥⏈兕ਦᬧ䲛敔Ⲱͳ敫玱畖Դ㎿Ⲏ㔊瀍吮❔ٕ垤柺㹃㻲䒦椾†犍倅㦩嬻䛈声←厯⩔ⵖ䏁᭸崹䰸㥍憅䱩玭፿ᯄ偬ₔଠH₶\"晠ȉᘠ᛬φᥒ⚢ᔨ<㨩捁ᠠ⦚㒷倡Ậᨢ䇒戠ឬ䀣倠䩀7況ƅ穼ঀ䂰偅䚧勰=䀮㉠≪勊䄢ഠ㶴཮ࣰ⥢ಡ@ᡅ䏉Ō慸̉ȅ剴ΈÌ瀠ᣳ櫔䧸Ḵج涾毇氕䤒汬㛠悈ැ歑倾兜᳆ヤᐮѕ揾濟澵౦琸⥑䁤䘦漬⥙斑ة品⫃ӄ烩䶍᧳ؔ䀨授慻眇㮻恼ᩊ帽杌૲㹅㚘㠦噦炩⍪Ί穰ᬦƧ䩀፫嫁㥵ࡑࢱ娠殁眪嗁⑤ථ͡᮹動䆶́Ꮁ冱㎵剕䐯ɠ翁因䦿熭㒣ኅ梋ង岯᠅ʨ匴ዔ厵થ嘢䎷厌ᶾ呼㶥⟀ώ矽ࠨÀ䟁兜枥狜㟑叝璟⒝侻焜徯盁翙㑔䦴℠₟圣ڬ䊡沌ౝࠤ䱣׏皭ᡟ嚄ᡫᎅ᳗Ⴉ㲠刵⋘咴㊢噴嚪㗍㤭䊼瀪䫔比䰣⻁冒䠤䭽ಶ܁事䥳ࡋ某‣务⾩ըう⚲䡄⭂‭吔倥Ꮤ摌䇽尾研禔ः⟋坝៕痜䯚䐲嚳熝澾̲䂄伒ౕ剣炎䴢ⱡ䡒塩䷢ᙡ໓䑽䥊檗⮲㏟厠ᠬ䜭䫅嗵⎫ௌපʌⶵ勂ௗ㗠彁擰Υऽ⧚漼厬玽呷㏠ݜ敽毗份㭳ပީⴃ斗૊籣淘⯝⸲䵯ㆋࡖ䎋䦂ǈ㎏⤡઄൲灮䴋婪௲梃ျ䙮୒碅䱂㙩๻撐甠筭࡚Ⴢ撂֓ඃ汯浠羏௝㓰戳ඈ亢㿘⚦䦼ᾲ恤ྒ‬൧᩷⭧⡿⽣㤖൓暞૒䒍䵂๺栭ↄ玒䖫榧⁏俅繧䧔䅯׷竤⳸嚬⮫䐢⩪䧊ⳕ榆⻫慨۹禁⭁㼗歋ⴅ⾇â挆⃯Ẋ糲Χћ⫔媒਋穢峢礒屇⎚嵇፴帣㍹޻ஒ欝╷傊≬㢶㾧⹯卼夡給㩷䎊幇掂呎࣢㊬ጁ劻㾺⦭撵ᛧٸл磪婆捦幵旫᷎䡃ͫ櫆囵䧞剕⚦䭫䐥Ⴀ⠻〡湾䛤᫏囵ᾦ平䁈෨圁噗ͅ⫕嫐㍁绒ヰ䂬磋⬥殺ᔦᬻ⌞ῧڟ棭Ǩɽᳲ唭僸ኇ悋✡㠭绳ⴣὨ䤼䤠׌ீ∲㬹ዔ&瘰㬤岪ˈ嚢壨ⴣ́傊ᇑĹ种ᬁ䎀倪⒳ᐣ㽟䧰Ⲱ❶ఱ㒉᱖ডᘩᖂჱ䡲͂ᑰ檚⏔慧䃘Ƞ/慑⡏ɔ䉀㤵到凇䕍撱椳ၦ䢠㩜汘䴡矈[⩢䂃↠Ӏㄎ䤌搸⃀䐣㌾笀⚯⣶Ȩ棎䅰ℱਵ⤘͋ݒ抈݀ஃ⇐栬‴淂庼奌ަദ♙ㄅж 乚Ô㓋ॏ挠〮榒‘ᒴ䒀Ễᩤـ敍呩潲砳ውና崢ˊ⠐悿摦䚹ぶዲ㩅⣢す瑺梼ᆩ3แ咮ㆃᅓ࠶͜崢Ი̦ᠧ䓚ɉीऺᗠ汲偈֡⨸◠Ѡ䱰䋙ᮺ呉ᚲᥗ浽௤㉼Ǒ྇䙘 䝉ཌಳ㴊᠒ዸ㥁㙰䶻䧀ዱ⵨⭀˫ᒍ䲉烘∌䁥ⅪᘥᠦՌ⩥ᙂ䗞⦙௽汕᫄†ᣑⷂ⥸⪠硱ჰʲⱒ恄ዠ洤䉉⎀䠬厒⾄ⓤyဲ憫ᘙᒂា၌ヷ甠ふⰥ䲪〦௘䢰洪ưネ᭤ⷂⸯ㥶䥨㎽ዝॷ४嚲徨櫍⿴㊊値搠Ƙ仝⭕⟑塥㌺㤕⩮⬔㵷㦎已堤條⋰條妆㕏穚ⱺ峢㴖䄡Ꭻƹ㞤⁐儀ㆩપ✵懩ᗀᝅØଅⷲ൘ᛀ淇烂⺥䭴ൌⷊ盚宑㟦ॠ㐺䠢᪬ŕ坦㕕囊嚺氋㛵䣈ǖ兄眎泆⽾Ṍ╁⻁擪䊠䝨Z禅料潪睹允帋咷殣嵋㭞嗶眎仝漭ੵൔ哓窦Dᢡ㦅㑨σ૪℅䩧2Ϛ咯䩰ྶ✸㉦჎曷梵䊫⇧儫勘孡Ⳗᕮᑺ䮳䊤⡍廲䖈冫㎱૰敵煡ខ䈽⫒⥴䯵◷嬺೉䩹⤯⒧ᖒ佊浞ⴖ乾ᛢ匡⋗᬴㰬ஔ໪氿ᜌ⹵≕㘎厚㫀娣⌄㮑咄举৚欳䛺帞䌊⟓正⾔ស唾俫⨏潝቙඄㌻㦮᭪兗ᎇ睠ᙰ最ᾃᳱ継巧罆⩡㋙惤ᙶ槌ᇺ栽児淫坆ᶸ䙄杭ⓤ盩便盭槕ᵻ喁㹚㊒䓯㶖炂睎犽◟ḭᓟ巺㱼劐㭯⍮ȥ甹䰦䛸寝߱ၯ匛䖽筟㽮羟瘡羓ㆮᲓ⹗ウ㋚᛬ưⰬ竵僨░䁐㔠嵕ͥ埧満⚻ㄬ㕃ᓁ悿᫴⧔瑼த吷綟ݰ橏ࣤ㝥ᘉᨚ⩣旚䷌姘璛䭖塱ᣠ哑嶼痁宠⥳ᮎ㨒ẕ̄矬拰瞩椉樖梫潔᎟㡛ઃ᠚燴壊侅䟏槾䜔϶ᴨ籷㯔垚犴⬙ູ盫娧ⓓ哳㎹厛皔ڼ碌峬෭䠔♐㭻࢟珣偦䊘ᛐ瑏நᵅ侈ᶱᶫ䛶䟲㗺᥉྇⎕綞穂晸䯝ᷫⵚ瓢瑷檓ຈ㬼仵⿾搌⚇梓䛕綇勶㚠ك᷌䄇เⓍ⩠溻坒⴪儫㾜码㮎ࣦඍ孛ⷜᮢ⾗涧㩧㤔的ኯ䍅泱筌狻尞䙟敹┖姂位罔樌涝糾㯒⡧⢕杌⯇ۗ佶翼נᵉ䱛⻘㣽ᖔ䞙㓎ঝཱུ汔㘑䶰ⲈᎫᥭ歞䶄燶ຕ矾绿礝ᵶ暙ៈ㰗曲ୠ灷ঔ⼹磜ᓠ⿥䴘៙綔熜⢲纶㌜庪䫝㞃㺉䩟旜籋Г⾅㲖⸀࿊板妝ⷞ啂㗃㣵囖㟯㟾唍皮漶۷翛!⣦慖玲噏൞潊濒ឩᑽ拖חⷆ浑⅞展淏帖渮㕶㞰㵻檆儗޻ᒎ惦篓䟀唳挖耑熧氽攡砮㏀嶷枾ẓ⿔̰斾翗ྡ㖅戠碗綦Ო⣎樔゜屪滎⏑揅ⶉ⾮磴Ꮂ㕛暺孓ႇ線朖䨬྽ᵜ惮㺐恻́擞琮箫㐸Ლ嘔仍ς毁嚕柑䉥檁ณ人⸜䴮䙥䏆綤ᛎĬỗ᳼ᓾㄬ殭緕歶嶐㾡嶺欞᎓㖧絉況ࡕ寊נᵡഒ䖲浽没Ь憻巹檡䏥⒍㓐ᅁ㐳᷒⋣浦Ȫ䞱Ⱦ漾᳄⡴⋍洆䋳⢚㸀淁㈐ֵ䐓掁䣖㒂経ᾊ帖㫞粒扁༬䧗䈬氁氐ᑹ䰳⑮㤭Ꮔ⎳東碪ྦ䉧濮溫䗞䏁⇮囷垧␇挡ᴩ㎦挤ᨡጫபⴅ棎◱濓䉋欁ܑ埐掖ᵾ峔忘䏏ⷊ尔ҝ縕攞䎐槑嵭搦檨Ɐⲟ濶䀖䑵傉డ澵粼⋈᳑ῒ⒒౒ᛖྒ₆掑▱㑨⾾⌑桱摗悕泪ពભ႙ᷨᔩ唐䂉㔲ᗱ洕㑩挣⚑維に⊚៶宩⦠挱惎搓垷䈾ᬑ籮ߛ㲆ᖆ礩瞥峚歱檗咍ᴺዑ㙯䧃ፙᐶ䌫㑳ͬᩞ疪ௐᶇ殁ய屠収᧡㺬岏̯沮⦖㊛㑾ቁ㞫硸䳞᝶徨统掗⠩ࢩʌ反杢箳寂區Ὡ⚕䂎Ᏸ懖璭⑯巒ᖩ癯ዙ⸒ᅦ堮ኍ൩ጾ戮ㆵ⍉ᓁ㥩⡭ሲᓱレᲝ˺Ḷ䌓ᢉ㍫攁ԇ璈抍᪮枯ᾨ另ᶡ䤪⥘厄᥉㦭窟㵴᰹㩮ྪ匈፹ᣬ檓ቋ᳡⫨犑捜᪞䍯ᱩⵍᕎ㍭璗ዒ斉䞨઄爻ᩁ䄗撇戢ᜉ埱ѫ紟⸱砓皟緡ᣨ䡯暛堠ߋӏⅭ䄲ലം昖䣂ᆲ唬⚓䖣㊫೿柩呲㠸⒫墴⒳璆⒲ч坒㔲伥◇吒伆壕☣库嘺ݍҶ㚒昁峪税⨂䊵島搾₲匳ᄂ㦗䅢ࡺҢ杁㚳༁⵭ء㒒᰸̍䔸▲笻䊥碁㽳⑳䋉歎⓳⮻ⲷ߸㡲䌳峌ᜑ⇲欄璩䔾⛌➰歟䚤⌒䂾㝄稚㰬㜈ഗ昮▫汾೴䠞␫䁳䣬ז㥓㠺䳈ំ☫ᦾ┘᜗儫ସ䔕݂↳水攙ᕮ❳桿狮▐➣੿惙ᒬ♪䩶ʮ敱⏜㶽澙䠉㹲䬳狐ૌ⿪ᘷᲭ╯偋லᴓԼ⡪஺攕笺㩫⚹ዛ䝵㉊䠋㓢囥⟢ᑿ瑵ᗿ佽➹匓旟堳瑶䬏篛᠜ᮡ₰ ᒼ㕏䶔ᰆ୉আ⨜䖵⍓漑䨢乄泀ṩ䳂帥᳒Ṏ⸅ᰴ獃攬⠿঴桗⦢⨂盆㩏֚䷊佇ࣚᔦ䦊壥嫜֩⢴䥘勚秴䪂冇ᕟ䔧࿢恺ࣻ䕺䩊恔ፒ畷⢦梶㇥㧻睔愴䵁喭䥟㖦凟㥻⾊渋཈ሎ亟E䉇◉』↵䁛敪丒墆ᛕ㖶⦬競囗ᆖ⻺掶屢Ấජ皆壦⨝䮺晴李瘅䶦惗⇉ඕ䩂䯵凐⨅⭂揇拒ㅽ䧂哆䧂䈜櫆噷૚妼⾠塖睂喆⻶座痏䖐榽㢶ᇝ㤲楦䮆擉啑⮶屴姇ด䖔繗㫃楺Ⰺ溵⥁秗䠻⣵⅂㕔䊺柫䛮ऴ検儅僃ǔ氢絖囚敬淒寴዇㘌浈绶揻䷊渚䙴㗔ⷁⳢ烘䓐巙⡂痔⋖渎ચ椶㇙☍䱶璥ዋ疔⹚惶仅ױ涂癶滌⵼⢼粷⻋ⷠ榦䇗ⵁථ৘痗櫚嵱⿖珶ᷕ嗸櫷᪷巃▾渊昇竝嶄栬撕仔᧿䵤勶၀ך沆懕ヹ渏⽮嗻᳚ḧ⧮俴ὀ㥽浒妖䫇䕡⧚䂵ூ嵎૎惤毁㵋牾毴埁ᕪ涸矴ۏ䶟⾺娪篏縅椦筚߁淅棚耗ᝳε䯐圙⟜⵲⸄弦᫉妀῎䋔㫛煽⣾慕㵘䵞䮡万ۂড梜䕫̪剕አᵪᦢ扭ᛑ᭩㊨䣸ᜉⰩ穾è爹☨墰␃ᛑ⿓♥⁀Իઢ嚢琫ᙑВ䱤䊀❹㖫咏圖ᗹⱨ๨⋧ዔ⧨笳⌙璙㗪湠樮ẙᗂ幪Æङ㳋䏕稐佶樷⧘緫ㄢ䊕㣒綢桶䪅੍ᦛⲞ皖Ứ痜歶䈬כψἦ礕劋緳氡椯ⵖ庖䯼䎗泓姭洚洷╏☐΅䁮㗒්䧡礄ૄ嶵䫩紥䟔洳棖儭ⷄ䎯ⴡ傥○൷璎䴯哑纻橆皷ᢗ㵗俾傇応畈丩樗⍑ḁᷴ摬᳚Ꮫⴆ殶໇䵵ṩ䵯㯊絢楖嘬䋕͙ᯘ倭祎洴ᶶ唬濊΅Ἄ殖⪗浨⥙䠕㳾匼⹖滔゗ㆷ᧪癯ל㴤ᢐ瓛ࢎ喙Ỽ䃮乜͸熙䯅燇焾梁倉ᢊ祌Ẩ翗潟᪊Ẻ擹粅ጥ溗Თ恔ጷ泖ᲅ事㌰⫃ڗ⃎፹䡩懭㺋敱椞孬歃Ꮍᰅ仗䋞జ䱥䊵柂̓᥉䟷庂叙涞羮争̓毚卯俅右䨵恎㖈概⻊䒴溏㼝Კ䙖▅௉步嬔㆞䎾以瓮熖㐘徹熶ᚈ結ૅ岸榇㚔夢獖ⶊ፤䷹䚅ῃ䬪弙敖檓綅䣙歭⺜௝ᷙ棌ẝญນ䂍⑜朅᥶䰔⎇䭔ఙ姯篈௭ᤥ岍䆝匰崉呍⹞疻䳦䤵ẜ毣ᾘ䯕巆欳᫥專熇㵩ῥ嬭潃䍤娠墔䁖㘄媭敌俎䷫ⳤ塮綃㗷棭协੅䬯潈䇯䎛䮧欜偗予㵂滵塴ⵛ䇩夡槌▘ϫ溵攷ₙᖍ氍拌➙⮥庭夆Ꮨ௢⽍徖᪀⯅槍䵵ඞ寭岍姍⾊⯍嵾杷ɇ啳἖圍䅅歪帅独剆㮇櫒䛭噑䭁玆縖抃㯯毥同纉㌵怅沍㖞᮵屭䏵ڔމ庍煮澍珪渌焽率㬠橍瀌ߔ宀ᴥ倏⺊尟嫊愬憖䟠㼣瓔䷝᮰᫕琼ৎ毽墕澍ຟ将搽羇ᮤ䯀ࡹ猵䤆䷳微洏俇氘占䍎冐᮰⭽䄽㧌ᯙ廽寎瞊൘ᰝ砌傁᭼䳎娏柂簖䪃丽澃猨㲂椿曵筧寪桖㾐㎢廃簎઒ஂ㺥嬄紏吔㷎籽攆箍彥崮㮙⟾䲕搏絒ێ塓篎ᛸ柴嵓昼យᶻ⯫渕焃䵁復敦㦏ᦼ㦓䲕ԋ終㴓式஄⭆嵭娛┅寮䮏⬼悁簊㥃撌徍䖏姶繴㖌孴㽃仕炚㤠㱕汏උ᠂岻緭᷒殃὾兽㷛㵞樋䆴ހ᷺㺜椌⏟⠟Ⱙ䟎欋氕㢆捽ⴙ㯘㧹嶽皔᭽㬫枕⬕札Ὡ牼ጇ㞠嬻䧼̈叡㮻縎㺁砉⹻濮圚ឭ僻以㾛㜣㧃䈌匟Ⰲ㽫圦柊㜬㰫哿᤟៶屋娅愎瞰罆䟾ႊ㭋ὣ嫯枂栔墩疿㚈ᯀ礋筌∉杘翭畾成㞴㸪扟ྙ඗ᭁ䲿᫙௳㢸泽㎎⭙夃玿∛䞋㰥兟㿐箩㷻国疞෽ᢳ䙽憜㝒橥湾℟懌禣擮ᢕ⠗㴒塅ἐ䯼ズ梗㲌㮄墫䱞䏤᎟㽹䁞䘈ྗ澋嚗☂䥮婻糜搄啑壇䉝䨉៮篃仜ᨍྂ絉䇝外ι縋槜篕⯥峗䞾䨋栄緵匄Ḁ殶湏咿伟柉岇羜ℙ楷㤍筝縞ߒ缟ሿᾅߑ樛篛搈⾛㐧粼洙䰘㬧杼㐌坆紛伽戛⾢㮏冟ሔ忹㾗偼Ⱆ⯵硻坍昋䜭耙溝ఙ忪縞䣾礘耘ᵫ涍Ē椦浏璃䦾樺燍瞲仗㢳ⵟ⽸⍶槼㔰疔眽婞给ʆ䎩丸㰝汏ῌ⧷⿼⽻᳗犷䷪䒺ᜇ⾡缆笮䋿૝ؖ૤笭㸒㍏䢆暛廂௜噐ן⽿ᵭࠖ秽羜籯猟塮碚䔅➺⺕娠ሧ〢䐔毷⽱䷠౳匶拘简ྩ櫼穵湠彝栫嗳¤緐౽兒ᛙ叆毆㪌嬰᷷₝憕揰杳粓感凞瀛倄漅礣櫠凝㘗濱͈岍烗噎繚族恻亢ԟ濗”ᷯ徉ȸ獛婡春㸏ႍ噰Ӭ柟ႝ᪖㷿繎෻ˬᛄ⺳撆ᥐ䜍ᆨ掰暩䙒䣠㉄燰⎱咄䬱ಈ常①࢈朢㾱ف棨䉓ࠬ㛈◄窤䲃夷儆ᨼ䖃㾨ใᲾ捇䢼゙ᒁឲ剡燛摨է榀䋝㈕⳥㔵経牯伡ᗸ抍忚㼎⭄ᆀ皝⠨ࡉ⽞Φ琨㯮ܤ␾ᖴ䈙᫤ᓽᖝ玒揼惈㷨ଐ㕾ᣛ傇炖ੇً滿⌕䈪矺佑ʍ埇剡朧攆ΆỐ㩯槯ణ⨮⇪意帙烠ま婺琴殲看ܣ慏™樕ᡒ༮ϴ༐㊡嬤怄㚺廞㫛歇㘜⸨援ព́ಫ弾䉥帰ェ戍ࠤḐ农算导涎粚㘏屡恥ᰴ恸ǎ栵搏ឌ▓⧡罁啲य墌批弋熡窝㦝捷≂娮≜杵糶ࡐ㊂ᔛస⏃仦穟拈眢稐矮惀䏮ఴ㔾慤瀊炛༎Һ᧠䫌⒭ལ筶⎧厔⵶⨦㰃摠ᄠԢᱟᛝ䬂剌ࣙΈ㜴ㅡ羙㨋ᾪǊ䛊䨋ጝ娩ⱄ⽭䲏矴㖶䍤昌㑾慯禺ᅧっ吮塉ཚ̜睁䊎偦甿埔抦穚ᯐ口Ḭ㉕烢㶜೻䁮⾤Ɖ撷ᆞ䝲ढ़Ꮭ㔗ᙄᤆ敠൥就⣦ሺ⯉Ư㫪ᑛ⢜⏐䟽睕Ι畣丢忘匲䒖刉䝇撀嚂ຑ晉棜捭ࣀ㣚徦㬺翍Ȋ礮ၳ㺜ἑ䷳᭺挏炘┊籥ᬼ䇁戄笐ᆈ矃䗖繌浞挽燇䔖㪛̳㲈㇃䙽愸磬ᐗ嫪㽼抂ቒ庱ᴙጴፗ囀榁旱฽᦯⻿㣽緇ດ₱ᛥ⸉䦳ᄠ᥆慨盜瞫毡礊ᘎ௤⤩㎘ਆ䆫ል䠘ẘ楂玱癙ᘱП眨ⁱ偅∵ⲇ帪㩦ᤠ圕倯䅀䭙搅ত共ᧉ昿塢ㆫЫ泐會⬮湃ऌᐌ矹䢮䏦ᬺ䧉ऽᯒᗸ崅嚨ॄࣛ⏉௘㌾穅栀ⷓㅔԘἐ欳Ἥ㟣磮⋯न➩ウ┏抄ℶ┋掐礂扨珢ⓝᎁ௒ↁ獈咷ᶺ䦉䞁憸漂㡩楈棝፿ࡒ⢩⇙岺㢙Ẇ⠙ᑈ恳椖奖䤘Ᏺ䡎䘁䝇商沑Ẍ➅ᇨ淜ᶪ祟烱̣ढ㽉௻∽㡨刍塢ᰏⰳ催䥘ᾉቴᄠᘎ䗥ᔳ枦⥦㯊Ộ曃桬⟣┊搐೿啞ጦ㞇⒄⥙碑፴殳䖯㥒礒≱琿䡩篦Ⰸ籽ऻ⟦ᗠ䨃ⶮ㥇㓾ᖬ䣜❶佇㤰ʏᄣ䜡ᶘ挣ի๊ԋ岀䥳丩烅挿ᢒফ竁᳟ᱲ㠮㗸⒭絷㛤ⶉ嵄ᬶ⪄皦▅។乲栓ᙂ䒧㓈䲎䛑婄油㪈᦬☹ị㷲㿴婛李ፊ園ㄎ彅̾檅ㆶ➦ᩈ䐢ਬ乊⤌㲅ਓ乱ᇆ⛋ᢒ兎䒈ᛘ犂獬摡㒤劗ध䄹泥炽ᒞ䤴姃ᑀ笳溨㍞䂤ⶍਚ⫩珅঺⩣৯砶ỗ㕲䙭⭇梵㊺倔◉㹆ᦰ恠⦘显⠔礝Ⴏ界ᒦ扂䫚Ⳣᑇ光ٶ刊╫ᧄ剳婯Ͼⴎ㌵䵦㍉扥යⱵ煘撮ᨤ䷢ө㝭䄝㍖䵆⢩犇ࢰ⾩ㇽ䗻毸朅瓯牖泭㎹件㖹Ễ✾ቲ∘┓ᜠ壴࠯߭栿ค䨶ォ槆㐻᪊䦞查ᦤ扲㋭ⵎⲽ䊋伮㥶♆紵⚎⧸攽ᜏ☌৪ᕗⲲ勲䡖㬉♆㎾ṯ燿稞ᗳ㯲䁮⍭哛㍎ग़╪➆窱ᑲ䇑䑵泜埓惩筃㤎珁佤⦉ට΃䒚槉暛ᙜ咒㝬Ƀⳑⱚ䩞㼹ᩇᎶ炒᥷摵Ꮌ獂嬳䗩୧取䷡余湇᪻扣ᨛ撷፜杲᠆界⢰勁஖㢙⥇篡䡯۹Ш枰䭨≐璺桂䉠̈㓁ᤸ⨲ᤢ䘻ᄠ⋃⚨グ㑟⊍ಶ◱䖄㖰㨸䁛׽Ԭᬈὣᙑ〤犁ઢ╘䗦ㆦ⹨燄憏ᆚ؃᎓ሕ㝅㢥粆䬶⯙秆儶徳禸䐰ၜ渲䏨⭅ೱ玵乘⻉ፅ䢲⿃䅺摛ዧㅲ⧪⽍᳣㏟䭾⋹ಇ檼穩ỏ␷᏿ℂ燫坬᣽⎢䤆⫙⧤ᖱ癩ᥪ❥ᒨ皪ይ棇⣸㎶侦⣥ᓄ༺Ƌ䗱攲ᑸ栝ᣨᵗፀ䪻ア⌱ݤ氅䦇娀᠍ᔄ䬲ᓮ寣ᴔ㐓倌㞙ᨉ㺼f؄⮷ᶢ硫Ⅾ坊዁叔画๩剹呵᩺ǂ摣វ亪宨ݟ⋍ዖ෤㢹䕄牺㲏䘙ម器八可䏡拑⒉ຑ㋅ᢴ垶♧兎⑝ᚌ瀂⽮㓐Ӡ⍰Ⱎ㤉ᚆ䉲㺅㦝ᙤ嘼瑪⭎当⋉䯥众̩寉ゴຂ斏擘刜䖪㓭Ⳇ挚撖Ⳃ⑅ᒵ亸⚂祧ᖜ嵲䅫㕊䃕䣪㉗䨨㈵渄̳㚝敉寀倢插泯䑆眨䫙䲘₥㇈ᜲ兲煷撫᜿㓫्䳗崉㋑ཀྵ⑙ጵ䎶㆜纵◌強Ⱚ櫪᝗紂⮖⾥㔉尘⺾纑旎䕢峤晋杊穑⫳㍍䮚₵ᐷ婸㹳既▤傰啋䨨睳猜揞⤎⭥壇澷偰ᘝ携ᲂ䤣♊㋂તઑ⭘⪙ఘષ奫ħᒠ屜罋癯㹝૊匎䫮⑵玅牸䅵姨ᔷᑪ稍◮竎ჱ᎚ⷡ㿅ྶٶᫌ䨃ⓗᥔ勒ᩈ嫗犤䰞Ⲷ⎵䄅海屦◁晜်呲灏⽍⪻㏥⾭⚙⮦み㒏嘕䠚嘢䎲၍嵎匕⫝̸⻑㸥疵⍹喕姺圴嘧ᴓ㽯ዙ᫣⫾⻅╡ႅ㹼敲慶哬怌榋獎ˈ䃰⩱⭕㐙䣵嵹Ẍ㧐圃ᕊ申࣎Ó嫇⯒⡵㷥㎷橲⊃╿搽怲柳ᏉZ㫨ᎇ⺢◹䂄ھ੦㕡榭ც䓳䮯ುࢢ殏䰙⮂u煇湷ᘖ噶寪疋仌䝒拡檾䫹㲩㏶ៈ䶍愫昼嗺帊棌泒˩硵⢉ふ㋊皳㥮禗ᔊ徂䘋㈭统生歅๕⾚䰅潺嵬⦆㢎叼恋ࢌᣙھ⬽Ⰵ㴭ᩕ䍹㦝䄾嗸傺䬺㋗ᓞ罩᭨樍⛅ჷ筴楤社♕᠂䭫ಌ结匙㒇⣎✥垅即▐ා榧桌溊ᇯ㝒㊸᪫⮣ⓕ慖㥺፥㘂㖸ጘ咻㷈ໃ㋁欣ઍ₞ᛶ䥸煱ඞ图啲䚻䇈凗ڈ੎⫑㬭乇⹺ᶟ䖜䘤垦火╎㳍䜇㌚䠣⼥⢷ᝰ㶊煌囡嶩㮺ࢌ秅㓑᪗畣⿭幔嵿印ⷉ㝢奍⟋翫櫚⪵ᮿऎ䛕懫ྲྀ義奚㒭僴浲ڍ峕哆᬴毫㽵឴⳼⭵䵊ӹ呫Γ皈䇏᫇ᭊ涓㫍Ⓐᚰ䕡䘕㞙壶䒺梉㗃ۍ獷䲍⺍烖竹㵬喚斢彊夻䆌㻐᛽ᭆ毃⍍䍖曹綋㕽᠅庆䪋ᚏ㳆䫒宯ః㹅痵她嵧䶅啁嚖盢ណ㗜ଋ孽⢍㵹篖⤰孿ⴽ呴剦決䇏ᇏ嬅⪿⻮㍭㓕嫷筬涤圃圪繛䟨ᗔ紈抡侖㶍灑ࡵ䡿ٙմᑃ㤪Ԭ璹䑖઩ρやط娴椦摐䫐婔溩ᩑ㨫䌅䣺෨㾥柩汣桨䘛ᐔṂ疭ቋ壢爹୴ㆄ䙥Է☴其渞㕡崆瑈桯䏈⛺媱欓㥉ὖ沱䞔丕呞厮恚ᆏ泉挈嫴楇㰍౶⣿㪊啞皁彦囋㇌㏜ԏ毚⾆㺕哴⇴嵯඾瑬埖屛䗌᷎㌃娶ⷽ⤹抗數㵾ᗗ㜛厶䥫ਏ棟嚯㫾殫ⲽ╷䏳፪ⶐᛗ嵖䌺Ċ埊羆㭸洧╝炖ᝲ㕷Ḓ䜬嶺棪ຏᣟ᫛㭃ᖅ㝝癶ᇽ嶙㖎瞽将惺㜏䗂Ἂᨢ椫㹝籕ᓹ୲ᗤ㓥僾楚ᾋ燪䜇毄欛㚹␴粷ཿ嶯㠗史愚⮋⟄櫈㮥䣋ⶕŖᷰ纞䄥甎嬜熛⠉⻕囉寺澏⼍捗緳疀㵗圧嚞梚媈參廈ݥ⯥⸕Ⳕ㽳潷畑ր岾敊ொ燕䍹揔矅Ⰴ灖㟸䱭稖眛ᡆ䀧㛎⏕㻴㯷滉哝࠮绱᭬㦧➕夒妓㘌Ꮥ⛫婣樀産᜗㷱⾔㶔疗僮君ȼⷕ价䭳渿㮭墨桜劌ᶟ瑏傮珛䰉゘᳕簋漠猽媗䑚㊜䴷ԕ壁䅚࠺ᏌǓ⯾椋㧝䓕ㅳ徕ᷔ㗒ᰟᵓ濋潟㻪യ榇䊵㣵柈絃▆嘦事完㧋ỿ稺珯⮕‬埴・͆ྵ嚁烋㊊婊憻∤ᡃ⥙泺ၚᄒ̶ླ奁枪ᠸ䛋㴌ٞ倐慣ɔർℊ䏄ཚ憾朦㐎柇⇗᩿᪲╃䌬䅺òφඛ嘜璦票὆懢䚠⹈懣ᆭ᱘潥絅宼嶪癚䟏繓᜚䛺ⶠ稝㉴߲棰綍ปℱ吅圊巗㚤䛐౿㽣Ʈ巶䣲斒嚬〶咧❌域䆧完᪛⻝斶ᙞ㽫䌾ᓨ㹱焋夸櫋ㇶ䭒焘牵㼗癚羁搏痈㝓ݧ伽寛凤䚎᯽妣箭ٚ䪞痰疐㸁宛⋌䲍˜㪋湛⠃➭繒䃢ⵠ⥅囑咚堽ѐ崌嫁᪇㲳则ᛶݢᏧཻ䪑嗀˩೏❸䟇泘羭瑭瑙䓨䷇㛐㤑毺⢺濖缕䙩ᢙ㐃᦭⽷ᣨ䐈疴㻑堃榎ʉ⨜⯧ⲟ⼣ₖ䳳絡揁྿ጨ堚淯䒜⨋䝅ᡬ䬳ᥬṗ嵩㴪䵗幖狆礿᥋櫀䠀᪫Ⓝ浮兴壠Ꮏ㞚㣩噚䚹䛕䦥ᩩ⯸搂⹭忶࣬ሜ伧⣼唦ㄼ梎ክ␖楠䛍⥭櫶䥣⸉༜㾩噧尹窔竖☳桀緕笭㕑徚丟འ㦞眛堍濛滚䙁ᦗ哳㠭፷統ⷉ乩ᮉ窪抾梂⧇㪫ᦗ㗳ᱮ㉱甆⎃ಌ㔾䫆ዏ㊞妽㎯樯㓃僮孚ᕾ吆࿌㓩澦㠸㒏Ƴᩎ牯⑃๗ⵘ᪙Љߛॲ⽛籐㒺⊜䍤ㄷ⼐֖穯楝԰፫壃୩侷䯀Ⲯఆ⚈㮥嚧璎坬巶ᆡ㑂妭㬋ࣂ⋠䢭漸㇦厗ᲁ᡻䙳ژ溑暛⢺岇€➽Ẵ擓ᒕ敗䔗綵佅喦宆拈҇ᜠ松㒌悍อ睓ⓥ⎎ൿ啮拇ڹ皈朞朳Ḩ溕硬䝜ڒ፫俺㥙揇去ᆘ姭䊫淤熓૯᝞⽻掬⼌㘑怪᪻噞ㇽ柉ᡔ打熮㓒㴝経伀㭹粓ᮾ庌○⚃୬戓ℋ䟽ऄ終䰪卅庆㨍璔䗰ᗨ婲搣ᕎ᱖勫捵එ㐜匶反妈⇖ᙒṜ㧣َཚԝஸည㧑翻爾ই◸⚨ᢒ掽簵䝙ͺ凰㟰㽞澶亿禑▷猱个憃僎㱞䃤⮛瞉㻉珻䣍⦅棤嘯ᬻ㓫៴坘጗㷶⸤㌩劇䨾ⷂ◮㮼巓㊣朇峓䴗妅⵵偹彧㜾䫐廀嘷ᤪ暫畏勚崏卬旊㋥愻宾ڙ姑ޕḊ栳揭盘᫶⯣⽑㩕梶䎻ὑ旱曄墊擋娕罀感絖吥㍵愒椏ᶓ函嚯Ὼ曓磭䥓૥Ꮲ࿑㲓ໆ刎▆ʼ䟉京漋৴⽐᳨䥏⿓堦哷㳮൝汈䛓Ὰ挃⽎㮳狡涞〚歙䔷㊿㪛㗛✺嶘翋㗯᭽ӧ᏿෣㼵坶憺▊疻嫬巚禳㼬癝䫳⏩侩㞙撶ᨿᎈ䖧♨峊皻̯ㅜ勶氕ⴍ㘵䬆ጸᶊ㈙嫙已緋ᐖ㗜碟᭝⺦夹璧晾䛁绘柌ᡖ昻乯䛝攄氘ំ㨦楗䊸ⶎ䇙箶孺僓Ս様଍⬺渹㨕埇慾ᦝ燈㞏๚棃絍᭑拱䮷⹻㔽䷶⏋忖淫៯ᢚ穋⻅䳷ԞⰘ渵㈕囖૽䦉⸙ᛊ帮瀻ݷ塐䜇卣啻㧅策憎䎀巍柏⡒摓ᔍᇘ᜔㏶濃㩍娇拻枟Ǯ県左玹幬朸✜ƹ䷭㸍糖彻⊎◆ء岷压⫶篑༓㰉汣㟡沖疼侖ᗀ暛夦玫椌噑泿୭琩㉝盧Ⴞᾀ织囀矒眓㟎旘䉪篔ജ匆啖⭹厗õ㜇ὶ枛䰏ⓒ替⭗瓠㖭䢷ƽᶂ縄瘲彖払撎ग़䫭⏣溾㔝徇揼庚筅ݍᴞ惋Ʒ⛑宂Ţ佀ᨭ䕗ᛉ璚丅㙠㯘氧渍᫹Ǿ筎໓㬣䲖໺ᶍ緶៯婮燛㼏⑑䈄㵣溇ㆵ絛᣿ྌ構晡橎璧ጎ䫶⼓ᯋ漱㪸䜗啺澔ᶨ๰㽎煳ᜍ姗圉ጻ亿㬭屷斻玟㨔ว弦牧䠮摛ྜྷ尙ె㎵壶⑞ຆⶢ㜋亨䞽檰䡶紀巍ጫ啢棚皍纚⍩㨠嶢栫䐠ֺ̂Ȁⶈ椥櫚へ௞Ꮽ嫕渱₠摌㒤㥞嶣ׁ㵂棢塸憕挰Ǽ㟢窧Յₑ刂孺”㏃泓痽玝⏨矎属箅㤿㇐仳爍ᷞᳵ䦶嵜㤊妸服嫒昛峖ෛ䫭現ᶟ㼌其㮋儐嫠ร嵺暓倿槖甐搁游秳䚶♜䎏䎮盻⬎獳碍珈䛸䠖ᵘ綝䷖揍䚊㏳俬㽙檛癔ᚖ√㔴ầ欅埖㑚㞗᧪㘸㨡榧ᢇ囜þ䠌᰸燳缗⍝㞔揵❙媖箻⬽⥚䈍䝭秼繓壮瑹䟘槷༝ẃ⁧᲎㺚笗枰痈繙櫮]̃㐀แ㪛⎋桿Ǜ׭៰ᴋ㢫䧮湛ᴘ໫຤㫙歞儾㓑䇣᎘屒ㆭ䧆ў掙刂癪標纛㩴ࣛ⇥㯾⿲璽Ẫⱙ洞㨝๤㴁滕Ў痓昑ᜥ࿧㭑抖䋛၈㐋矤㤐羫滮Ί洑滝᱀硙祎磸⬊䯙㜨墉狛⚽儸Ą៉༊猫绎ݟ䌈玾໔御揧Ė֘᧠嫽ⷸ皽坏絼㴜ুᚅ㮕沷䋔⦒刂垞ỹ剭北ß唏緲圝忬憷灾᾽嗨㭠汗㶓偏ۘ⌘珃睾㥞縇㐍ႜሓ㝂怕㞋枇൸㾗Ї⹂࿶羧妾㲔凷朥徚琝濎ᗞ綍ᆊ潕㹩㡗䆯䂖ฟ㜦弣ⲃ璎淸噝揖坉ᾴ悗棽䖟㘝箱䵪瑫懶糟᪃珜潝㵻⒝徿改眉㞕Ẑ磕喏歟⼈盭滵宁涷烽憕懱埼岖篫岗ⓟ甖⬓潑㸹緓䍭熙ཽ睏ỡ痻罏仺礟ᯏ⿳樕畷㽿喕ᴖ䟕漈磻抎⭜猊ᯎ枘㻣曫ଽ汐丕䞆涂縟ᘏ䏘㬕竇⻓㺹竝呼忷䬒䞤㿞瓋傕ʸ俙㷅滔ᭃ綛暾⤚槪඀㼎焻搾淜Ἁక暐窝柗漍箜ᘒ࿖崂羫䨾嵜戗ᷡ–弍碧姼ख縚䎫岱糛嬖嗸创㎦滺㾃掷⌼悐揬㟹左碣憾囘硉ᯔ࿑㵭纯ᇾ澟揰歖㱯㞇帾ຝ㼃绒㗳᳻㛇ㆶ椚⏨᠄㵉瘇嶗⪚㜘枭ύ㨶緗ẽጟᇱߌ㼖縷䄲㛝➛⛈ῳ㤶沗Ş㮚缔矯Ⲛ獝䘓䒚̏箿埪岁竛ᖏ殒Ⱋ州㼵㢓愗備嘇垱圚紫猇ᩝ⎌且⾍㷆紻䚏᥽䤉២๧熇㼯瓞ᅑ叄侼ᥞ㷣ఇ紈⣣秪௤ㄕᭇ䒁罓ਐ撠Ⲍ䧖糚7呎㉴伶❩疄濟Ɐ篡壆ᬔᾳ䔡䰦ᔘ㄃㫪㯑嬫礶漙䢀➜皰弙僛᾿ԛ禨㻂㭈ⴤ墾㊜慫ױወ漮 䬋┇䋕㭩绑ޢ液犗夼⑈ⰻ剳䣣᡾␂厪㻊㯢捄啐猕Ὣ㔉旍亘⇁ᆧ崹㩒ᰈ⒁ᝐ㙱䮩㗊琥䌆ŀ ᑎ倠ॡအ〲ƠΈ㕨栦ᎷᠬȎ恭ᦴ买ബ⣀硿倶ा඀䶚Ṃ堝濺绳擷߽愖尀䞭㺍狗✾䄪༎縅䞊ᡫ缋嫞斕᜜坮㵂㱗䦴擃చ਩㻅籼ٿ䜕昔慂彗Ӌ獲⇀ᬞ気⿛栭穗擿䍡丑ဥ忹⍻糪ⷞᠧ尃䩧㼝紒溯䗟⬛䎐⿇崓㝗祲冚爌树⾥弦櫯㈏༙࿫孉䴘缍䠎⍨0䬊マṸ⠍拙ᦳ细ᇔ妟摯᠓Ҡ⎇繾⫞稟Ⰾ㾽㼕繏筐匟䰙⿵彴㋷罿䅨丟䉟柍ἢ穝碑ᦿԜ卷㼸峸熇傟懊峊⎩乙汧磍璚渏块᭚䇜㚻⦔圤忤犰䱵绲紱₏炁ি䞟˔ᴜ欚ဒ㪬㿨忁当繉六箻珔এ䋸㘞戠眘㴠㠇琩澨禆纯綂笑爫機䝗Ⱦ៕呸㤑耏濺箨㼼ึ⳥孟ㄠ᯾䰠峎ㅜ㈙⼒ᜄ■?շཌ堣矈堔弢俲堺㽲㨹簵秀൥䆠℟⒡ᰣ笙瀮ᰀ⁌徱ÈDϋ磾݀᝿加帞樘嚢⾣樫ᰥ䑈⁹⁮ɸȲ䈙䝀ⲭȡ唜䠧吔瀊䁙ᐪ䂵⑐GͮˣЀ㒽㜴琢簚琐氃偐徾䂲约ɏ笰૏晠⊠䏞樢憐෴䰏琩恫䃗ǎ㵃㨍㙕挧哷ᔎ砜䠉䌗怀摠ᾯœḲᴧ磅ぅ洓嫯₡娄ᔧ笑㼉]疼㾗琾̻榘๰Ḱ╲᪡渜ĥ∭屯忶ႎ䃳縦͟∰࣏抰⬟ෞଣ㠚ᰑ堲.悆R΅˘ව῰㒽⃡瘝㸤倯⠾ᡀ娹඀䇷⃢ټಏ⤰㍠瑡䰢焤倗栾㿸悉䃔䆶ɒۦøᶸ݀仡朢笤਩㜊矯㟓缽Ḽ泾㬁獥曧䰟ܡ卜㆚尗渋恛ᷟĜ໬ɢ篚猈ᒊ屃㔞瞁ሧ树䨆ⷯ偣䄅纤ㆮؤ࿉䩐⭟ӡ䈠匧嘔ሳᡍ灲₯䇉ɶ߄ીᰐ㝑ⶡ楁嬦ᰪȿ塟䫁悵⒴䎦ݲఐẐ㏰ᕁ䁉圦䈩ᰱࡐ愽ᄈ,䊹ߤමἐㆀ䦡癢㘚嘪堾塇䢀愠™䐒۰࢟惗䀠䥡旜䲙怑㈋ї濗㽍廝紣篴ༀḹ䄛ㄞĢ㚦䀨琾绺㷎჈ǝθ傪࿉䙈⼀檡䥢挧┮⨸攦ႃᄌȊ䉹߬੐ᗈ㐀䝁澢岥ḕ爿ぐࢉ儁ↄ䌀ޫ瑰ᛟ䙰簤ᩢ栧䌪вࡆ瑉ル㱑䍵ц඘ᢰ㥐牡浣䬦甬爽ぐ梟悷烙䎡ֺ෍☨↠与䙜攦ᾐ⤀ᗡ梜Ⴖ弝沱ј璈ክ䰳⇾楽ᢦ◗ဍᛱ㎴羋幤壄èྯ恸㹠䕁拣ࠦ⬨䨶㡊ᡲ徙ᱺɕ票ڄ᳸⾴ઁ䰝␧匫ⰹ䡃ぶ悧ŀƖԪ๣䈸〪ᢁ䋣僃䬨尸Ʌ਼傺戂䍰篶஬ᮘㅐ縁֢侥䰩怏呍碗ッ⃝䉭ࠖ਻ₐ庠煡◝渘␑〱㗠㏃償㺼̇Ք࣓樿䯏≾㚢疚休ਏ᧱枦⽸繎㶄оഐᲘ㯠樁䁉䁧⌬㰹ᡆѽ焜ō䋹ߖཐ᧸⃰戂泣粥㼬ਲџ㢐涟慼⊦ԑୌᤸ㚰媱㥑恦渭ĳ拲碎冋戊綀䕖लᄘ㗐媁໢ᦥ㬮䤴㑃Ѽ䣜慙䵊筂ࢤሏ劗㤁竝皥⨭ᄷ䞶傇煎Ŝ㱧Э㌯撗䷀䧾୹俘 ؿ㳻㢈㺛Ы綟ґ࠸ዄⅰ䣡ൂᨧᘒ㰰㿮㩐䣙䈆⋤䝞૒ᬘ㮰涱࿢綤缫俧籞Ġࣣ慢ㄘ䛅࿉䏄⇈吱Ń璤悬㘻䁞҃烅䆥≄䝹લᯐ孀綱濢੥瞗滥⯽濉⃯㺚㱇ѕ眒ᵘ㉏ᾱ凔ᑦ熐⸾㏫ᶳ杩仍ϝ۹熤ᣤ␛ᴎ煝亚猗䪥⩁₄弲憰⏴䞾හ᫴╰筱峃᪦Ⴊ簼⩋ᢆ惞↿䉦䐼੪ᒐ╈涁䉑畧纪ত橈ಟ㖈ᆸʒ䗡୒Ⴄ⟈刱㵢㼥庩瘻䡞①烍剣䉼䗥甼ᵔ㦯੾⽂ᮘ粬ێ≗㟐炾ţ籢䓎ପᙟ崏㝡⁕碤ʕ烪糰ֳ潢䈱Იၫ坈≯䦥⍞坱猉栔⯈桠扐὚㸹᳙䓔䐆Ꮃ䤫᭞ʼ̨沂䣅柦牙❙વ᷊㨫牄ᜅ噯⹜㏂䞤⺩ḷ剖⡀ᤐㄧ簫窹௪ጬⷐ潱摂ࣧ⨫⌾ᩏѻ㽻ઔ⌚㬱ౣ滠⚐淮ᗃ此㏔儱婓ᯍࢽ刍̍ࠍနቡ䢏ᬱ䕃ਘ兡唼䁋㿍棬冢⍐ܻഊᴬ㯈科㢃ቦ傪∂矶沜焛ㅐ呛箺珲扤ↈ侞◃䛨㶨ခ毬䱭ऐ纴抓㢨ౚᙀ┃㹁⭠糤ኬ唳穔⡿棋冒〭䗽ඬᦠ⤟ᑑ厂⧦ⲫ町穚汮ࢫ⇾揋ᥭྒᘏ埰俞秃᧤ᄭ㘆䃻䏀⾊ᆜͧ妚଼὜じ峮σ䱦⼓筬姴瑧㣰慽拔䐣ཪṐ⿘䍁䈂⛥ậ䌲穅ѩ⣷㈓㲪ԇ಺ᶈ㞘稊硝以堬疂幖㢑᢬ㆬȮ磨烆‌㱈䲢Ѓ䇦婓戻ਫ਼⣔䃖爎ϯ䝉৶ᷤ⽸澑㤂浧Ḭ㴺摕ᡮ僑燏拾䖵ೢᅴⴤ励櫃៧ど弽ొ粐ᤊ懚⎊䖣௞᜸☀劑戂ᙧ࡬嬹䱋ၽ䤄ㆮ⎟媟຾ᷳ䂨揑≃פ嶪¶癔⯋僠凄拤⚚ࣤ᥂⬰砡ᔬ䜺䎩ᴶ琫Ⲝúৌአ䟰䡒᱄䣨朩ң䧤硯ष慆撀椗兙䉈⚭ฬẢ⚤昩啂瑄溨嘷噄ಗ㢳㊦揆ԯઞ᪼☘嗑㾣桥Ѫ愴牝౷磷ᇓ括㨟ଠ᫠⏋ፖ㤳Ϙʮࠎ瑘ᒕ㣰凰ዉ䗅燆ᰃ嶦㚼䉢箦䤮傾㩉ₓ⤋兑扒䕾૪ᬰ⏈䖩渲ե厯由乎抙ҧᆱᏻ䞴件ᥲ㐸冩伲⁦౫ļ慊剽ㄖ৯̺⒊ుᴔ☐椩Ĳ䣧䪪㢱Ϲ撅儜ᄮ搝䟱ࢪႇ弸熑❣◥䏷椶䏭㑦ྒ㈗崇䓭ഒᐼ₏㑱瀌㩆䘗ሿ免折攋煣ᐘ䜀俚ᕒ₤梱∳噇憯炾籃璒攏凝Ꮎ⠔丑᝴㣤䃩冲㜦幭ۏ煞ᡯ攜冟ቍ䐢䷑፼䢈䑩䨳Ԧ㔑ጹ䥅羸़㆛≟篂百᪲㌗㩩䀝ᯪ儬洴G㲖ᣵ師扔⑭㒿湣䤤䣲巣⡆㖩㢱⥒璃ӕ塘ጊ⟧໪Ც⳸椑ᬲͦㅯ墻ቋ璞バ⥥䉾ⓢ䥵⁴瑈ἲ櫄寴⊲㉋䉰⒩⨈勅❪ዥሪ㬨汪㖲扅⴨䢵奉沔䓠ॉጶ䔳୾ᜏ䎘松⸂硘嶔ᄾ兞山磹皨㧀ڜ䏱ᣊ∴曉ᕳ僇㕫લṗ䉡唖䧲博◪䱪჊⥟Ʃ椃縤ᡮ碶ᥙ⩽ᎂᤁ匢⛬亞ὒ㑄娱换嵄煭Ƚ乞玬碿熬劤簏ೈ្㲴䏉䑣⁄扬挵䥍檘睟኷Ꭹ⠉矓橇䇘䬱焢䕅䛇䔼⑇篓䓤榱掳⚼৉ᮜ㐄羑泃卅ጩ⊷᥈呢擀⤮ቫⓌ䴥࠺⥔勉䡳˅䍩ڻᐣ⩾墧䆓刹٣ಞឺ㡄䆉䁲䗇ک⌺㕑⫚磶榤叞䪗獅Ἔⓘ揉䪬倚孬漶䑛㲊䔋⦕拃窨࠽ኜ㿴娑৲⫁⎮人䵄抓剃ᆷ厕❾俵Ẽ⸘沉恳ๆ䅨䜻͊㩤ㄗ䨐勶悾䤹Გ㭴按⻂噅全憸䙜ቩ哈䨅匷ր画䤨㷛㑁Ỳ獧歪纰㥇窑撣湎勋䟖伋殲㐬笁検ႅ祓匶䟸䋆ᾀ仭ᅢ㬃熛槂ᱸ篾梼᳥㼓䔁夯䲜嶉ŉᲉ礫ຢ樯䭬疨㵓ࡻ−䬼堦ⲁ嵲仼綬Ꮋ嗢棂嗰პ凲ང睬亷嵈穰哣ሕፕ穱䳑ዲ⑄帉۲禙➭ⴻ之囇咯榐䉢朑䪍ᔊ〔砩坳嵨伏ॗ埓ᔏ⤷㶝⓯抣ᯂ㞴彩繲Ṅ杨粼ᕏɱ够᧭፱⛔伾ၬゐ匹䰽唺士㤾䭉䪍㔘湳䎂斱ྫᰚ㼴䌶࠲爸牭缽浖㑹澜䦗ጪ▉挺䫼㗬䣞睓碆㳮ᖰ䍗㾨咭㸯捰朜䥽ቢピ坹㨢憆㶯ࢹ奘㚍僼ㅦ泯㤑伋᫜㟌巑ᑢ$周窶免㢕ᢩ姅沣ћ䞻ᭈฬ愹ዓࢄ♂᤾孉剾哈槔㉇䖺亩ᅺㄌ庑嗢קෑ溋廻羯ⴞᤡ㸟⛲世፼㑬埉こ緇ྪ䦱敀䢉┑榘㍞搱䭪ᑦ▌祹²埆㛯暺嵇㙧┌ᦻ厐敜䨭ᑶⲬ绑䏳槅慬暶㵌噷攍ı又擵䭽ᾚ㬴圉ဂ磄滭䒵ⵋ婩沲⦕卍㪣䯶᳑堟⩖ᾤ瞇乪戌㭇梛ⳟ⇗ባ䘦ମᙲ⢼培劒㾇䧫玹❃㚒璺㧻㎢柳䣽Ἲ⟄燙ኒ枥䷯溾啃᪛峍⦳ᐙ朆仇᎚㚼巙楲䭄烪㺽繠⚋瓖᧧屜䑑൅ጶ⌌澱㹒姆噓㨿歕ຒ炫䧍㊋⚽䮡៎ℤ厶㲒嚠䩮犾扆ڑ᳥妌珜暸专ᛈ⪼痙ē㜄ㅪ᪳ᕓ璃璤槮牋擆䪴ᱦ⏼坙⾓撄編㒰ᝐᚍ瓆秼断⚧䲃ᦕؔ挡㟳盨懯ᶻᅑ婵泄㦩㊢䐡䯅Ẩ∌䠹䲓抇䃩掰㊴粞Ⳓ祆獽杍䱥᭾⫼磉悒浆ヮ㞷്平崆㧛厣╍伏ᦺ㒬夺Ẓ㺆囪⊷睞庚೻禔㎫♛䮳慎◔洙⤓〛㏫䮱歉㱢㳢ㆨ玳晳囅᮪嵜搩䴓䣘㣭ඳ㥇࢞岸儲̂䐳供ၶ㰴歙⼒ឧ䷯亳㱘㺕Ⳁ妃珬ࣩඏ᱂⪤䞙堓ᘄ㧫㎹罞灲僡秦⎈ᖍ䲵ጺ㧜䢙䚒戅䯴䮹ཅ噶ˋ䧑琅攷෻ᢡ▜爥Ꮃᗧᑨ殽婋⺎森ᦃ㌛┚仱᝖㒢䭙嶂ᰵ䧩暷⽚纟撰㨋厅♟䶀崞⏬笥ਫᩦ㧯䨽杗䆙瓁ሟ獌ᓱ䨠壒㺬攙ᄳ怴⇬媴㭚婰䄆⥩ቭ尌瘡Ἄ㧔䡥㗃ዘ㑎1䝉皘洜ה挫曘⅏Ḽ⇢䋹✫炇忨冰჆湰䋛稃牻摑䪟៌㔜漱个圦㷪ẽ罚序粴ᦠ狰擿䷋቎⫂堥獳憇㾪媵僀ᱮ㴙Ւᐍ➞䩠埍ග助熽瞅勩䡱䭇⺖჈儹શ㨅䲙፱◼嵥㌪簵婉䲿睐ŷ⋲儬獠ᔒ䥟ᗑ㫄稙⏳尶ᔮ暻壒噰᳋֞ૢ⒠⯐宪⿂捹ଡ଼琇絗缻㕙኉嬪⦡㷘碄䭯ᑆ╌䞉挄ଵ嫩౹桅㆞㲢գ吜㣩俛斯䑇Ԫᚃ徹䳯㌼⟳♣ἶ䣲Δ柮䛇擰僬庬捒碶အᒱᙂ晥䚉ㅥᶅ䟁㉶ᭂ䇬罞❓†峯⬲⑐乾⌒礥௞枿䰀墼㷂䇥享䌆ᑏ喽Ὑ橴䋘䥰䯕擢⽻惎⻌妙斒੄䅋▎坛ቴӁ䗻ᎀ⓮珰嶶⃢挞〉〇䡌ᑹ⃑ੰ匝䔠୥ᗳ䩿ᨶ㑤猹⛒犋⑍樂᭚牼㳮夨ઊՇ䪸埶㵲䑙㦫᷅㏨䑴壅䪋孖⦥崱᛹冻᧩Ⲕ䤥玫ḅ䵍䜻杚䅶²䔭狪ᓰ༰偩䇀䑹叹സ៬耎ᓙ⦆⒵㥤䷐㢊⸳᠌㭲幩絪Ն廬ᮽ擓ㆂ㌞╥ଘᐣ䫔吁⡼淅熪焸尐䁴ਜ਼熔换斿匍ᗥ买尉Ⱔ笙琫΅㕏Ѽ䯶Ǝ峜ؐ䭒ᘰ⹡ᱡ㮔燅䜫⚶孏᩷惜抇㋨楯મ៻䷐勡ⴂ嬥ᷫ✅⹍㡱ɉ內䊴旊䏳ᘼ⬴垂㑢槥㋳኷♈ኵÈ䪌岽և㊫ᖚ⥌偍䏸溅寓樶㕌恺瓟祮˼秫䫔␻䮓ᗙ㽂嘅㐒涶㱏悽烈福䊳數㈽旜ⵏᦙⓢ玥⼲尶ᩍẰ糇繥᳦⇯䪍ᔧ䤰倱Ɫ唙睙䤆⁉㩵сኄ⊠ਟંᘢⶍᰩ㔢婖にᰅî澴ᣆɰ⥌㨚ਫ旎⤺Ȿ㚌凅Ӫ粷⽈慸糃䉣抮䗧䭿᠁⭜已㻢玅ᕋ桷䵎山⋍亓⋄ᥕ獔咪⻲叹⋂簅䉋旘ᵈᶺ࣊຃沱昑狧ᙽ䤡Ⴖ⊈悹䡊喷凩噶ፙ皊抦旨⮴嗁⻸圎㾒疵歫㙴ᣈ呰罜祱ા◕୎ᔴⵒ埾㼒工䱋娥拊癿⃐檝䫆ᔿ䪼圤Ⲕ嘑㠒悲⤳ㄅ仗㌌彇斕没敓୞ᔛ࣯᧎㺒撵䈬䱤്䥵ೇ㡦犸ň⮙ᕥ⣪埙⽊䴥汋̅૎ࡴ䫄熃䫃㦉⩎ᔗ࿈壾䜂䫄୊羆糩檼ᓞᖎઽᖬ⭾ᓅ⽊刑㰪哙䆫玴界❃拚ᆜ᳸䘒ዠ囇倔孑㥂䍉ᦒ状ᝎⱹ兇䧁化秫⩻ᛉ⢺廅∸崵ӊఴᣂび棂祠᫃ᗱ⪏ឱ⻪奥㝊䡕关却䟬ޱې㔤紆ᕡਫ਼ᑷ࠸嘱␊䢅祫௧㣪祸佒㆝ᎇ唵䨣ᗝ⸣ᅅ㛒潵竫泅擏㬢ᵖᥤ⬂ᕸ፬ᓥⲺ岄⃊丵滫ॶᡌ呸ࣀ敻ᴔ嗋⫬ᖅ⮐忾╢煥璊琶䟮ᕺᛁ敩櫑兿䬜坪⺷᰹㢂埵Ꮝ瀴⧊⡴櫕㺖嫄妵䯡ᒩ个寞㑊䬅㖪澆㝌䕲⋉ᦍ┊ᔶ爥喣⡚垅㑺牵絊ヶೋൽᛍ溌嫛旨櫢߼⬖屍⬺毸ᲊ敶㗍ㅾчⶅ欂㔫䨠咚⩖对㯪履彊厶嫊⑵˓喊㬎喥洋ᓝ䶆偕㮽㉅ಝ೥抖㌵系刵ዕᥤ綄㉐呑侩➸䕞䴱㮧瓩ቲ桬䥿՘ᙍႛ垹䧷⦆デ⨶ҝ㴚ᖩ㉲噋栧አ⺑䪽垓⾑ᯭ⁲罕䭪䯆ૉ⭷᫏䖘峓啔殺擪⦢娕㵚棥㭲¶᫉杼櫂檉撱㒡䭁ᒿ⻰圥⽲獕猊Ὁ࿨汹ᛅ㕻擞㗈氓稫⦺叝㳂引筪ᕵ嫌嚲仏⵩㪫亪䰖➇Ⲛ弱㋊䏮᧪⹙௎䃴曐籿⪤╳㊣僦Ȿ嗭㘺傕怋毷翋♴囐↔㒰ท⬜簍佚岽⢺廕毋珪㵎᭽瓊䶇兣畔卍嚩⵫ᐹ㙲琕睫⿵ら㍱绝ㅧ泉㕄᫴埛⵬凹⮚僕始呔㢒朵囏ᵯ犮ᘌ㋘嚦⪨圮㥦䏵㒳日㢋⁲ው๰泎喸ᰀ♁⧡嚰䡚਩䕋罶ω㭻峙ᥬ䛇攴᭪ᕰ歁ვ⍺厅瀋÷೉㡸䛎⵮⪨瘜樯៨模妭㕺摕䄳僶㽌❾㛐㦕⬙租ଊ址眣濥ㆠ妅ᙓ屔ˊ孽Ⳋ略䛜祶ᰎ☸⺖叭㒪洉㈻慕⣨捸潚᎖᫑㗘橅嚑ထ弭㍊清ᘲ怅⣉㑳⋆占ⴅ㕱ᮗ哤潶怍㹆刜㽪ᇉ݌㮍凖疎䚦唳ੇᝳⱱᦲ₌娭䴫晔䋏⑿㛋㡻᫂禊戨㖴楾叾┴ᖙ䭋䀆⿫浽廈㍲䛸畭ᰃ團涉圭㲊恭ڪ䣷䳉瓾㧏厀ۚ䶹䰜᜽⬹媕㰼罥ோ౔ҏ歶㻎ƙᫌ疴檶㚐楹娩⽆漭ࡪ燊㒌ⱺ⛌ᥤ罭懊ᴽ圭⽉嫝㋆楹场᩵⏌⣵燀䕯䜘旧᭓⛊䴉劓ₜ塭Ά͗檎೸槔㎉㓀ⴭ㈩嚢殒媱⏪欭᡺⛷⿋᭶凑ஒ܉໓䯀嚑⮔坁㘲俵㞌ᗶ炍姅敞掕⋟෯ᮣ嚰湅娭㷦䚅伺Ʌ緈狴嫑捥⛷㗣ዾ㜤漮尖㇚㈹剻䁗H㺹◖䎓䬚ฌ⮯坪涢呃⨶尭拪䔄啊㵰䗅畡沧痈寃昏ࣥ営㑦䌎䈺⛔ঋ᫴◗卧嫽喧䭂㓒淙嘞਺磕ċ櫗ࢊ䊳ᛎ䮛䊴㗺嫱呸⡱律䀆揍䁺৴⚍ૼ⓹፯拤䦓ᰊ咄櫞墣㝚䭵喻⡖গ⃾׆΄⤙ⴱ䯌歗໨嫋◆牱㚺⽕巌⛺䳏ㅤ⛿业媌ᝐ⫍夓㲖䛍⤺♴ஏ䭵嫆歮櫆ⶴᯌប⫭幓⤁≭断南䨭䳷磎畾䛬䵡⏒㕚⹑咫㓦崅唋䱖䯋㽶ેஃ㋊ⵤ᪼㔣⦑嵛⌔弍༺ߗ่勼巇箌㜚⸌琓㔤欮刓⣖怽߃㫔彉筲᧔喂檵ഩᮋ㕬濍屙㕆挙䅻汕憉➸ූ䶘因Ż理ᕟ⭮匝⹶歉汻ᆵᖌ䪯♈Ꮃᢼ㻯㷈⢯⻤嫽ⰿㄕ媥⩓Ⓠቸᙟ嶏՞ᶨǊ卓璶᭩⫬絅᭓狧᥉憊擒滓䲣䷿岃㔆氝倳⪖埭ྋ᯶檎㋷秉⦄碷ⵦ᯽⢈欭孁➄攁䴋៶ᚍ᭲僆㺔犾෯嫅㗂洕孋⦒居ኺ໷㾎⽻緔殓䚽᷻⮟栉根忛㨂簭㷓乷㦈・旑䶍⫢ᶖ㯧ᑙ沼击ⱶ䐭䩚扷⤈竳Ò୷亡涬㪧㖄⿡廇⤆䁽㣺䆕⪎ᛶ存ݾ困ᷠ⩬瞠涕咳⋮琥䄻ẕ䧉竸毇䦟囄ൎ⬏噳搪嚃㘖六ы㽵჏ᗵφ䭸㔖斕㭰璫⧁忝㠶晽坋ᆆ殯⢳凙定依ප匬㖱瀟杭ペ䛭挊掗㴈䷽㇏䳞᲼䗦孔瘥瀝尷➖䗭㭺㝗䦋楴㗅㮏梩涺婚㗡欉叡ㄮ溽哫絕⫨䗷䋈疅㚯巋ቶ瓕歝垧⳷Ľ⁊汔䃈宏毖྇㚷ᴽ⩮畐歛塷㊷ᄾ㽚磗⦏䭶㧄᝿⚷嶉嫾畎檧怇㪎䥝㗋┈㛏哭巟ᄹ䒪㵦㬯㝔澘勗㙎寍嶋㷔浫⓴㏺毋㚣ฝ㮙睙橛屗☖䘭ⶺ时㾊ㇳ㇖暢䫮㕳㬎癵梛嵷⤮矩ᑛ瑴揈替㧓ބ༕㷰㮉㘝溣勯㬔ᦩ秚笔᪋峾旌⹸ڣ甧㮽៚澓媝⺮䋅Ԫ㶕ᗭᙺ哈╺峇浸穲ᓻ⭨彏➆堍൚佖玈ẳ壑䮛ấ润䌭㙛溣ᱯ⯬䍝⫣潗㪌϶⟃涅暴渓娺眧䣣唋㦎坍㍚⟉希姳ᗚ杷എ巨笝㘛濻囉㲮晽ჺ兺椊竰⯁䞞ẩẛ᮪ĭ⠭ቕ㉦庍䀊㖗硍毾ێ潡弄絬猉矇涣冋㸮皝傺摗ᎋ仸㏑ᾍ䢧㷈抺睛榏咝㾾䴽㟻し㸈㟻毉彺Ẫ続㒣璀⨍岟㜾依秼ԕ␍⻳࿐㉸缍㵅嫏斶涛傋㯦䐽媚✔朌⿾嫌敪缋ⷌ窖呇橏儯㑼漝ん昔帍撆每祾⻯㵽㫯由楧劻屾瘝῔渗槏ॹ姖涖暿ᷛᭋ埪ᄆ墓⥪媝㠓䃷䠍仰㏌ཱྀ欙嘀㪉申棋媏⍞捱瀦Ė堌こ㟊㾋᜛㵅笠භ浱廒⽒桺欚ẖ氋挿⿛ă㻰ᕷ箰༩⷟奋㼞湽໛爮灏ᷰ嗌⎎ᛁ縘寘෧歿呀篺拽䚻㐗敫偖廗睲缟巗ਤඟ槜ᆀ穚甝攨燵ฎ㫾ǂ⽼Ỵ͕⭖畖潩受㜖彽盺व呈凾濕嗑歨渏殪痓ⶃ坆㶮抹乚ᅛ⫁燵ᝤ暐竮疁ᇦ倠⊺䯽⑮吶ȋ抖ਾᑚỏᏘ笋᥅᳞䌴䌩Ȳᇁ䗚匩ᔮ甇⤡狼梜伢庪㵱ㅌ○ଡڰⲄ⻉ೃ㠡刡愲ᠪ⃛ᱹ䯛⪳冝ِ皭ࡨ亸撈ᘻ‭䢲ᖺ䱩㹗⃰ಠٸ㋎ჰむ琁㪷㶎⭯䎦䂊備墀୦竎瀣滕῁扄䆦䔳غ摪ᢝヤ懓㣳߮เ侨䐘፤៰㶧䤃ሾ坰晁瞹֔䌸䯚⏔᱇瀙圲棑Ҽ䔬Ԍ梮᪨桑∁ᵊ疥䞲⾤㊨烰ᕣ⥚㒷扠理㤡僸⑍₶うÔᲓ዇㐠ใ䜄牷¤樫䤿ቃ㽤ß愳̄ըҩ␱嬽㬊Ზℽ㸊䒜⺧漭ᦵבสᾷ⋤Ӂ䙃⍓Ϸ抔䩝⢕侬仚©ᄁ䁒⹄సᓸፅ唸绁᥍㑑䤥䐰匴:䚔⒏䊎充Ṯ⻬堑䶀㠻ó㢁滎䎊盥䇀`Ҭ࿌ᕂ❜ֈᲬ椣咫䠦ፂ硥㡂䵭ఢე㨯૱凘᭦綷猗儈⯱ᵅႇ⏎䙴䏚᥆䨈畀㟃ࠡ㺮盇桏⒐娮⑈ოǿ灑๲᮱橣幦Ⴌᯈ窯ᒛᄇᤖ疨x䌓ဆ᧢嚿ೃ煚㐚∖毃⢉⣽∂⏜紕කΌ㑉叁嘒棛䃛⌼⨊媫ᑙ硣ᣲᲘᅫ䆀ÍࣰԨ㬝搧΅ฯ櫙䞁…⏙䠓྽֞ݠψⳬጠ䟀㘹⑛⻓Ꮭ㫜㻽჻ೢᴛ橈监它禔#礻ౡ㕄噇㝁戠柧咶崣⩟伢ဵ⁚Òᘟมᩛങ䛚塃沝斮⼸窥粓ゝ䂼×䛻堐嚜㽎壈㩃曧攬㼼¯䒕栧っ⁦ĀϿߥ̈烈౐┰嚢䑶䬰ʈ䤍䙗偱ᅴㅎ᫁Ӡᩄঃ㏧྘婧㨠ल堥㈂䃦ᦘ疁ᴻཎ䢲勚㼊支弸剱崧ԝ吻怤⚨䲀ł㣏归Գᢜ䝃⢿䐋⊋瑝৭ࢬ☰͑ᴢ㞗尩橅Փᱬᱦ煝ʛ䄸䘼䌲⚱༴͢㉄瓁䡞奦ᭁ␦慟ഥ侬;¹′䆑ᱲ㹤斔ಳ䉆瀣ࢹ㼫犓㤂刞䊊⛵ຉᬩτ技⌠ᙇ䩯刕ɔ㊚戩䨃₆♾竹ᰂ㖄縱䮳䅆巵咃榾䊍礝ᾘ⍒ì敩‑જȠᠠᴠ䡁‡㼪䠰㱂‶⢺䃜မῢ㠴硉椳ⓠ繮⢼〫ር⤌⨆Ꮚᧂ倉ᩪ㏨紑䜳⎝楯礼ᕙ㊆够֒卖⟪䴵ῒ㵈猩䕅嗇涯岼祖爻攉䧰卽Ê䳵ᯊ㏢ᇉ獳囇㵭䊻慛ኈᔜ䦰叾ℚ倄瀺㍤橥ン磇⍬☢䒮᪖♻ਐ⎉♒倓固㉈椩儕䐡孯旰&⊦㌘栿⢽勇㖬憹浛夾⓴傐⢞✀Ŏᾴј 㪧璎惯⟧哊ᮚ䀐戄२䚧⩐䉢ᒬ⤣䠿Ὑ痎䆱䴞᷾֠Ἐ޳⚱浯㉢㉐ⲅ䤀樀声£军㈼㰝廱济્嗸㴽⋨岑桙ß䃼Ğƒ෷枿乹䒠ᢆሣԣ簢俋ឞ碙Ჟƺ慚䗋Ì棰Ҡ㗠湣䌢瘣㬯ⴉ井㸴Õ窋ἐ㧀ῐ旣޳暦䖻⬍㕵㕄姫Ⳳ枷౨Иǌ煹燓ᖆ櫬㖺ሪ㸠䴟呱ᠠ䘢੄޴ݰᙀ㋰ህɺ疿歘㚉⳩妻₆晍䵧䋖㚝۹巓≠๶ᶽ㠵㐼᳥と猧䈍㫧ᾮ㢼絼⨃ࡆ⅘怡䠭ᰧ㑔৭ࣨ暏ຣἳ岬繽 ὾玐昬摃ᤶ᭸翙䩓䩀ဣ冿㕕䚘‮ᦸĘ柫任ߤิ桤॓畆剉㺡卙⚘቙᧺㐔春禚̾㳬擰⭓氠ឣ⺾ᵕ暏ᤓᇬ䇌䟌㐓Ἢѫࡹ䯓֘滭⌻綉皙ᣴ娙ࡒ朝俫ᰮ㳌牠㾓疇᫭Ꮏ爂予渡姣⁦朓窻ᢊ㶼殴⺓䱑积涽䓰ᑘ崟几⍂絽伝ゼ攬䥑䑤צ㿮綿筐嚑摚㦵㏠ᝣ亷᢮㓎ਖ਼緎碡⤡䰡栠亜刹䖄珚䔕习孮㲌渥秓㖜㧯罁⃘⺃ݦֺ஫杧⏰娃棢禥欫௰汎娓結溁♳㦶琜䝔↯ᴎ㎩⼑缪㈇僮޽क़犛崘稕碳柡≥Ѫ㗸湮杞䒜Ⱒ㺹琇ᅾᓿ㇦㎣筃ෙ瓱澢抑䐠⧧ǘᗃ䅥氮稠ࡋ䵃捣慰̝ઇྴডᆧ笕䈸䡝䏊℁ᬘ嶥ᬲ畃橰㆟╡摣ၺ⤆㈋忽䟜୩缞浯窮䛑ঞ㘬怛ዶ㗽炈兤乙珸ⓟ䗼悡៫̤壒ᨲ籅娔䢶᧭概塐姍括⼜Ϝಯ瞈ᴏ姷ヺ瑍據ࡕ䘌據寑ᆝ竂͙㯽璳⡖傰慾剣䨦⍨޹己叮椎ؑ㍀⢊ⴵ珉㳦E檈俰ؖ匭㓟粣匔◯Ѕ㷁瑕佧僥崖䩎䯺䌖昹㚃瓉ᚣ旀涇Ꭾ璧湩㩠籞礣䤛塍⊶泞ᯬ௕㮝䯞᝱㏴審ʒ秅䟡ஶᅏ࠮峒ႅ孳庾㸝ᚐ榢槃埻㞄抣熷ブ匎⳰㿗፬⇙䰜ᮑ⹟漬呷ⶍ㒹䓆䩌効㒪冃ᑚ䖰Ð曔】ᣄ嬬濙䆫݇᢭Ჾ墠ẛ礅ᡓ୉ℍ䃏ᯄ奝㚩坞笷皅⹢㣕⒔慌᧭䬰㳡〛㐣桦ਵ囎杩ノ᩽᳑忂澲ᘖ䭈坾೤巙㰀羞䂝ⲅĬ劌㛵㷞㎚ᖴ巢嬼番⣖净綆快凚猔㾈䟸ゐ侍凿㚃㱕⵴奵්掗Ӥ㵷烍乺᫛¬ጅ旳⭽៭ⲫ棥㒠璵䨣⬛涗ٽ桑仌㌈܇⮍媏呱梵歒砅篵妚Î絺˘埊睵倭䯃宑⟊峉㠽噰㢋⁝ᇍ๸㓝ඐ欑ă⮸ノⶺ姙㊺矅獽ⱷᘺ浽櫌ࢁ欖溫⯂笖盈Ὥ㻀瘊妋ڋ罍䐊囑㯔卷⇰⭡垎ಊ甭㫺篥浫嵷᷍慺ӓ඗嫼㗖䰝圳⼫有㔊瑳㛖䦻ࠕ₈௲䦔㥺◿㴹ᚫ⽬庨㡠斕焣叚㻌䒌⑗▏ຝ㧆⮨y⻗ṳሠᡵ玕塦㩏䆸ཚ˦栺ሕ匸⟤侂᭣㊂珑慃瘇ᩀ 桲ᬩ߀ҭ濳ᑫ犄⼽䇞ᪧ܇ᖼ叕䞈浭┢淠ᴭ䃑ෆ墎᣽㇛䎒⬔嗉૤㛈Ώᤠ٦灭䉳䔷ᒍ刿≱ⲙगบ᮫⟡侭✃㽎䏩攀砠冣ાཕ䒖壪䷕᭜㞼⋘䞑̠Ꮴ㣸ሠ㹂⼦㝜䄦⁚xĝ慈代炒൪А㟀Ⳁ祃♂㝘㸫⡒᱈匳ĉ仈斴ဆ柭墻ぇ䥭⣿჆文⛻⧙ᮐ䟔泸ճ㛴繽㖠ᯠ〣♃狑掑ടդ寎㜩戉庠ଘפᮨ༰幂䳹ㄫ焢朘撋ᮥ䅌⿤䎧旈෤㝨䳗䦎১㧔㸫曭䴄䀾㙚⌙峱ဆ癰⁻੗ٮ䋽㒦斁囪ⷈ孨㠂㢭廫㽎䦌P⥧ᢏ勿͓ᮗⓢ出孮㝆濺ڋ㨆晄ળ劆潠堢㑑ᠿ㛿䶠寁ሚ沥岳㘳嘭勻Ⅷ檇㑻͟৺眒东⢈Ǵ沁奊㉜羥㬸㬝緢⪽⷟⮅會ⶭ孒Z潃䏓ㇴᯭ桨唹᫂⇼梦ⰵ䫬ᷕ⁇㠖涽岺㻤権氻⿖⾌滹㝰掓眓渉℥♝Úᶜશ纍䟻炆䔏䌡Ꮢᖛ桃丟孩㛼漣妋㷖粚滻⿀䞏㫺⏔஀攙淒捲㛻倘䋴ծ械㈨䰠࡭㮸繙➄伜嵫灲睩濝嫳㿢噽僛檖⮍槸窮宕洳᷍孵㚤⇓屛㘲ߍ䇛ᒗ▭⚿⏝ⅹ⼑ᶱ㰐✰濽壹঎硽糚ၰ熮匣䷐垐⫫⒇㭕➶漝彷㧂፽曻浡乎⛥瀮ざ⡑偦⡟䈞⎎᧞㬜Ƅʫ㕦ℌᇸ傥娷㰡嶦ፐ刊⊆䄇㸈ὰഓ着㨏㼡⟞侓≗炌範䜓澷嵱䜮枈ປ慱斢⩨⏘䈴籋㖻⁍矐ⅷ峱༠ᛝ塨䲖冣ᇽㅜ冚䜕Տ㯎眥汲ܷ㞖籮椛Р㌍牧揟ន⛧巤Ò瘷泳尛㇎怽捛႗䈎䘤䀨Ḽἄ㷌䢬䟏䴓ᷞ㼾浈ჳ䨱㩬現䏗⾟㉑巡箰㠙满嵿㸖笽淛煚瀍ㇿ䯉瀬Ụ㷡ࢎ皷澩氟ゞ怣椠瘖缏᳸㏔殛⻰㷅⯿ᅣ涠㩟㬈ଙ伃▕煂ౠ⟓㍈滢ᶠò墡ㄢ䤥䨢〮偂⁹⃉Ĳ˧᧰ɾ災捈፡ڏ戡㩒挼廩帟厰♿潰唠籠ᄝ性ї࡬䁚ₓ愜ǭ䦬º䙔涩᡻㼳䱣伻㭖ຍ櫸窤➏⠧傘⢳盵ཬ⃜ǲໝ䭻Җᆏ篻Ҫ㸮#䑪₶ś浰喴ೡ缈ɛൠ咣䁥傚儶д࠼簌瘮汃堥~矝漐䴮倢攣㸫ℓ摂⶯₆๕⃀׳ギ眣䄛ٶኍ秼川Ⅶ∕䙍⃆ཟ沞ᦰ罎声㱧म䙌㼿⒙咁⣼䏺㬪໛湄㿗櫁痍䥮യ牮桚ࠠ㐬濍τ筙眬Ἰ㩨篁癍塧ᴖ翠ⱜ㟓侈仴߆瓕Ĕ㰈秂Ằච䆯㐼䉛㒖ठᇨ࢛ܱሌẊɕġ秣洧Ⴑ崽㱟䥓焏懢ḉ䠎䆺ᴇ墨緮抉槛㒗᰼⊑撘⺑ሄ緎Ⱀ䟮Ύ协榺ፃ䃋煛眾摙䐏ᄉ曲䎲䠁䃴᳹䣈痁汄㵧弖媢穟碞尦㇢ḁæ䄍Ý峄ৈ杝扻廢ⴽ拺ಒ1刑倳ކ๚Ṹ㱼ඁ溃䉛㐁章ᇼ祙䨶䇡揖ݣ眙ཀྵ廔ɀ̃䔛撮ᒴ幟䯏䔡丰ϩࠄ砂㭒㨛㜄瞄䀐灁幢偦咙䀼੘V愝恽ഐ捀Ȫ፰ภ䑱ʾ橙ㄨ 䡘双悲伀Şƴ灺๳烇䠠堢Ⱐ渤唜ᠤ厶ᄅ䇵Ẁ壿㬮犑厓ख㕬䬦粔ᔲ槬䀣㹦䂲Ị§ㅠᗣ篇揗㶌圡㏛ⓝ䠽ў⅞䃯±ᩨ箤月ର㗠涣䖤丧常䡆_ࢀƫưƠ̎柽橐䆥亢嬢ڒ戮忂࠹ᆖ䊿Ĺஹ渠ಠ吁徣䞧嬡(根]₶Š䍸斫㲹癍嶇ۯ戣撼丠㰲в㑮ࡶ䆥㭀ైᯓ廐㼱尡氕ᬢ戻䁄࠽热༖ྮ㰼絙惰ⴇ槠Ṑ涣疥ഗɖ塮⠙佧ϛݔ瓒ǳ叇楁ᐎ欱劑甠ऒ憢栍侍∖㾼篔Όᅀݠ㖾᭜皕㐬㧲㑂ℝ也ᵺɗ㫈ႤР理᥃㝟梮 氦琙య❵泆㼗㚌͓狚㟯䎾㡣ڛȤ怴䗴❐伧Όϸ㢥懠潤ᑏ⊃呦ᙕऀ㜄䷖⮼也渂ޠA搑礷禕憣ࠧᆚ攋ᇥጚឬ⸵༒㭠࿩甠䀐Ⅾ搡壞⪝⤵⧺䶭⟼⺊ᾊ㠶㽴ჳ䫇据檼䵥䪓挞⨟災⠚佄崺㱍ઉ戬㼇㋡幍ⵚ攦6槯搚䌳ŝẓ弔缉石焀癠倎۸䂐ផ䘈参⃶倔庴㳂眠᪫䬷َ๿ᓼ弢㸭廻䡦ឯ๻๫娒灩樠ᬷ忖⚾Ⱐ┯࠰栳ⁱ㻼⹿䉸٨Ɂ焼྇䯡竡໠熕挘䠢䰍✮⽴彩㮔ౠӴ㢫满⠣撽䚔簴䁒瑍➜〒巚ʲ硅晫炷ᆖ昛ⓟᖝ┧扑⯦棕⸵ᱩ㢊盅擳岷䵯㥽磞ࠩ吥◠毢坣⺅Ἒ䊠緅甘⺷᭯┾嵙妵稤昂ᷓវ絈䵹㹂篮泽涷ಖⅽ糛֟⬉旡䮷䂻Ǽ忢ᤒ㇤ᑋ洷ˇᥣ壤⿖攑⼘ᧇ埍杊䶅㦦I璋䋇竎ɽⅢ䪔䤞◸䯑堂愡廊㣲牕氻彷敏䮎⇙䦑匎㘁⎣杚⺄ν㥺翎砸⦷捏孿犕涞ᎄ䗿᷒ណ↾巘揲熕痫痷嫦ὼ沽⢡⬾ਠ⯗寠๟౓㻌縸᱋睇䬀厢㣙続጗䘟殶❳⺺帶䆊稭灻撰ͯ;擙ও䬖ෲ䮩在漺崣㶶皉纋䏇䲎皾囚ᦓ䜓㗾᮫ឆ䅢͹㵂畩綻南㏏ᓼ峜䔣✟䋙寮㝾⼩涠Ց೭維奛㟏煛壡㮟⬋瘏ᰌ埝⹥Ἣ㱦癍穳慈ď઼૝ஓᬌ᷿毥㞚侵峫㹦缑範˷●乿㗞掑嬗ș䯽㯌䞭帍㵧㸨焋甪⾏ࡡ壚殙䴦淤嶪◅瀎䱓䊄絹瘠௷晏炮․ウ✷淿ᐞ㠒潅怑㥶瑅瑛䓗䕎ᇼ䗝⮝܀⸐簑堑濅彭㭶秅捻穗଎攼笻殝伟෴壢㟡㜫岐㭂磽沼጗檏嗾寛澓㊜ы密搎矤疿㨖緭琄ῗ漏懼ǟ瞜欐㷬᯾砝⾣彧㨾繅縻䴗⤎珼凚㧚伃෵宬眤㛾䆇㥛㎽牵朗ẗ寽克㋝㼘ⷲ䏪睷⺯延ᩡ灮矝碀狠痾廻㮙㼒⻮ߘẘ澝㥡ŝ潋傗栎⇼䇛㾙ἂ෭ߏ研ẟ嵋㰞癝湫怯ᔏ᫾䂜ᦒ弒϶毣㞙湭岳㫄猠ᢧ椯Ү璾࿚俔∗ϣ毐䤚䅊慑㪘爘楧泻ᗗᅿ⋝䖟ଇᘂⰄ坈࿗⇅㫠˄ፋ縗ਾ㷿ߚ㾖匊嗹᱒玅⾩u㬊絵簛嵷樾㋼嫝爵䀩嗧⯪埽⺊廧㤾稝溛䬯㇏㿾⏘焛ᬙᷧ咀༧滱幍㿬矄ྦྷ䚳㲎庼ෝ枟甋䁀㐐⠩⽣嶦㴜᤹杒ಇ㈠⒠ፚ⚒戺׸綷焊℀嶆㸴特枓夛ఠ䖽䠠㔞ⴘ䁅㐈僵亯⋖㹻㋆秓攀庾䒣彜皙ᴇ؇玡杌₧Ზ㸌継抓碠䗮⾍䧧皛㔪㐂栅枖䆀䎛щ碸穇䗇璏瘦挧⮠⼘燱㯖Ⰺᾶ氿㫎筃抲䗯后㚢砧斘ଓ㔜ሉ悯ᾥ履㭴电映౷㣎ਚ犚▒䬈揨玳࿅㈊䎸竌झ緧慷嬾懮桽礜爇嘀⠋࿓潜㿝༑熲Ԙ❷዗繞岛疘我Ḑ毪ཱྀỸ㱤窦秣澇籯㔎哽⦞ϟ㟱䩄䑕繚瀘㸻媡绝濳䃐䷠⾌犛椗䨗儡➹恥ᾃẴ穄ࢹ怩╯㓮㕟㌤暛娻᧻ѳࢭᾶ潔繌烋緇杯⟮㵜廻㚟樂叫㏍⿫㙦㶖㦹砂ఓ棯汏䛟ڟ亖᨜㧲枩俋῭㳮㭇˙殇夠ᶾᢵⅢ亗吪仮஭✥ຠ㱚㮃඀᣿⣛䗡䝝য়涒㤑ϣ栒矜὎弘ז縬渇䊯唸▢⫾㴙掟䋊㟎❰紏嶗㣑甫汳匯氡⿿ট挞戜䯼尐睳潆弤穮砋箧挗壿䙀Ο匜ฉ䰆㯶⾢Ṓ㺒绩簹煋䙨䣯⻞֞䚜ᘞᨈ堒倞ᅳᴶݬ絋楷峏ھ垿ᖝ㔚嘂娕၊杕乸䄬禜灓殗箇࿯囝勘䴟帜氁矗杶帶㳺綼狓纇瓯䝿挊㚛⺖瘏㧢箤価帹㲦糌࠙战7⚱祃疚稦尿؅㨅Ꮪᢊ㰠·封嬫ᑝံ塸⻇ᱺ繢眠ᔫ斓≏懟悘⦼⼂Ꮆ㟧᝭忎㽼㷌㶧溫笀竇䷾咙㆜␇䈯ซ῔㸜緢篫瀷憯㘱䙜㋟㬮−ఒ᠈⿂澁㺵㭜ԃ朷䮯傾䋾஘礚་搛⯧࿸庪帩絍畍沷剗≿ᙞ增侟ᐝ◥᠚潑ẘ㽍㯔系紻䦇撾ᯮ劝掓甛寠㏚杜庤Ж砣縹經像ኾ揜⢸休ᘚ㯴埇ₓ怊㱊籽狳杓䬏຾毝㪘漛侞姿⟆柚弦䀞筝粛縯樏㧯䟟⚙䘖ᴞ氜࿛濗倍㻾穼甋戗盯懿ᮼ⺤ޞ᤯ɓ矴㟠—綃䅙绡愧啇®⒜⧞樚䈞ᰚࠞ૵㽈罉娭癋稠㸯ఏ⳼毛㘔璄ਚ緍ཟẔ䀜碃炃籤く私⃝䲛朑搁ⷿ㮻࿥⼌㿢粳砃景势㜾⊞军ਞ䘂⟶៵彨弆粟㩍繝綏屗剿⏼⮟⮜Ⰻ⠚㮾碧亍͚㡓癬疛孏ℿᥝ㦞暐؀㯭俗⿝ᅧ㷐⌵粹檗䞰᧾溝檞⼗䴋柪埜枊怜粊緌焷翤⡿⒟憟̜嬕జ㐍珘徸缆㴺祫睙浏端䳟⮿㌘溕嘯᠐௽枴徠㴾㦔焦曫硻廞熯笚唋䐍ϭ枻坬繚线㺠ຝ瘑睿垿㴜濙望吰㠏柽ྶ㽕ƭ簘㳧搷欿灾㎜Ⅰ᜞⸀⟲澩ୋ㼱㰤箻犫耛婏䰀ᣝ礚䨕⬀砛箢⿓湮絶缩熗慯呯ൟ筜ኛ䔜ȏ刳㰆⿔♟⅔㩓翍擯䰯ỿ暝箛猞崈㯹ῤㄟ㻪㾪縧狚ᐿ䳏㘱珞㴛⹖愻栜垸㿋弿ᾔ硧皯算塿巿ۜྙດ㸌氜⿜羇庲紳篕玛瓟潨Ⳟ䈜獀矑ㄕ户㏏⿏䂝㴎Ђ掐㜠ⷠ堢尝妕瀂塑㏘ý绐嶉㢔紏愩絟厎̏ḙ䜗Ⰾ᯵௦復庥翷㡊〪4ⷀ筡⒝˘割怍䀎⏮瞜瀓㺑系篏擗槿㥟圝唜團ਚ寢㰓䀊㾧繖禿笏橥ࡨĿ楜縙ऐ㬍䬖而孲Ὰḁ緧㸬渟滟擩橉挪ܠຜ˃槟櫽樠᳾晣愫擏梟拏正榟梗暏瀝憏斟斏死枟挛浫断滜摃懨ȟ椻敩槩映ᄠ᫯损捃澧濢䙠ᬠ὎䩳扠ەൄͷ溻敁懒࣠Ꮱ泷湌ߟ瀍梠᫇氭抠᪏撠᳣歇揉溗涠ᮏ澟意擻歫梓攗愣戉昲Ոਏ梷槈懕涛樏效ޙ懕滢པ঺Ǖ曵懢ͩ柍揓歈เ዇懕桛柍晠ᗛ懕晠ᄠtᘲܴైୈހጀᜠ܀ᤀᰐ⇕欀ᭈഋ桩懕漈ϔǕ淠ऀᴀᕬ愰ᨏ潄椰ᧂЀᜰỈ潲຀᾵欟渏楤棒ȗ憇戹渗恋氿汳拤ɋ椇渿挥戯欇洿擲ȇ椯漿擛搇沿标檿样毛揋抯涿楓憛挷檋惙憋汿潓沷憷晿淰ᾯ栰ᩯ掴ѷ瀋悓撳晷暧檓揝敩槠᳠᧪१歷殗歟朅潟漳䃐ᷠᎄ淠ম梤ǟ挓歸毐ᴖ濐፮滧悠᷏旧櫍湍摇暟楀ጽ梗斠Თ掠ᶗ感櫐ᔟ洗懀ᨏ洇柍濪෤懕湸ؠ݂ɵ懕惕樏扐ᨏ涀ᚰᴣ憰ᱠᚓ敩沐ቹ控敠‟潆漳䢨᪂΄晠᠑悐ᆻ漕樠Ꭸᚐἠᰕ榐ᒟ涐ኟ敻暠ᤳ愐Ἕ攐ᡫ敀ᮠሣ椟毖曝桠ᜨᝐ၎涨ᡮু沨᫐ᵠဠᇩ恨ᷨᥱ来揢ǢநỠᶂ෢Ԡ่ၗ捧摗杧瀏棧湗歏楗潏月౨ᙀᏏ攪ϧ檩泗柗槏恚Ԡπ఩樹淢䃢௸➫澷所ᱻ歙濏毗濧浇抏惣授ᆠᤐᅀᴐშᬐፀᕠ᭫橷成៞漄Ǖ撈憌ਏ揈梀ᨏ沏柍恹昰ṃߍ梋柍旰៍暪ીᏀ᧻期憰᯲̤ফ捁ڙ枃ِѨȸ᮱揈消Ӊ淵湯悋湃๼౼xᘙ估ಈ楙朸Ẅ朹৐⼠´иґ暰棄າ̀౾暇淫擈᮰ᵿ扛澇怯攇愿浳油是歋数᩹支愯橹欯棰᧋憿抯換梯掿懰ᑿ欷恿掯曀ឯ恐᪷湿榛汯挋愹掷慸ᇗ棋摟棨 ደ䐛樹濫掴ĥ斎比ܿ枷捲೘櫸ఇ捚එ໨᥷枅晈ᦓ曯惷懯歸浈Ṉ὎䄚ଚ෯椠ᢐῢ䴤៷涻懸懈ᣏ扨᯽淈ၝ杣晀ᒗ潨፨ᥝ杨ᮟ昈ᅐᐈ៨᭫歯惀ổ昲ಋ械ᄾ撢ƃߍ沈Ҿ懕慑椶氰ᢈတᘲะᇿ樏撈沰ᣥ毀ᄙ檀ᜤ΀ᦀХɄᾀᒹ棤ᠯ柍汳檀ᆘᇕ沈గ毀᳄ᗤᚸ᫃༯漸ၙ梸᷄ᴨừ汘র᯻湴ΰᶇ枰ជ桰ᄇ渠๘ᩰ᤿湰ἇ惘ᶘ᡹洯棘኿滛拘᷋沯拆曰ᆯ揰ᏘᷰႷ溛濰ᮋ撘ᑐᢘ᢬տ溘᰿捤კ棿泿湐჻悳慤ᵐᗝ歐ဤᬦ梤ᳯ濼֓滯捠Ḭ憴ᷯ浖慨߯漬欕泞挚׭扏洆潈ṏ扗楏泈ፏ沋敗曧槈᪟潗挫棗末滏悈၇洈ᕣ晨ᖤ᙮ྈᐃ懏援ᗏ汀၀ሳ掤ᡤẠጐቤហᏇ栈᪂।ᨏ挟橨曘毀ᐹ沸ዳ沸៿樏捄ᖀ᎔ౄᕤ᫃݄ᘰᯄᓰ溔ᩔ滄ᰲඔᛢфោ᫃Ըᇕ懢Ԡ൘ൃະᾳ䢄᠏沄ᖇ澳汘Ṏ䨿湛扰ᕳ政澄ᝰ᝘፰ᢿ曳欄့漄ሷ暋昄ᇘỰᴷ淘ᗰᛓ氄Ῐᶋ澯槀Ậ᱐ᄴᮇ湌ȥ楯檸༴ᧇ柇擔Ჴᜣ檴ᆧ曪湴ᦍ抨Ꮄ၈ᇒݬᓟ毾櫂ࢸ२π൤ǘ༄۠ứ懒̠໬ᕨ׬ᅨϬᜠᚤᗈᖐၔᾤṅ敨ᦗ斈ᆀ፻樈ᖗ杔ᓨἐᇻ敬樏梈ࣄศẀⓘὄᆠധ樰ᘲ࢐撴៍液ಚ⽔ڎց楄ᛛ斀ᅄᕑ梔ᇕ槎濔ߔᢏ䦀੨੉昧授ב暔ḙ懀ᦔ‐殔ᧀἸᴰᢸᘼោᛨṷ慩摖晃摌᧬ᷬᡩ楠៨᪨ᴶ樖漼ቌἽ梸泟怪౴ᑜ橴ṇ⋟慴ኤẐẤᖃ敌ጝ涤᫴ᮤᑤፌቫ拇溟昝旣晬ᩤᆕ怸ᲔᏜ掀ᨠᖮ旄‌ᆔ៼ᚳ潄ᇤપ֬毹悔ᱜዪഀᔼፐᅷ捬ᕩ摼ή抣曐Ⴛ漳䃜᫬ኔᯠňῬᶂक़ড়ᑨᅌ᫴ᦤ᥼ᑀገᅔᜈ᭨ለឤὝ済ὔჀዀ៍楺Մᇕ濌ᴔᴠ̜ᘲҢཹ榨ᄜᢸ౸ਖ▴ӔಸᾔᘲĨᎀᴠࢰ៤ᇈʰዩ懕撊࣪Ո໘পߍ掘৤ᤔṸᰰᔸǕ抹曾榾楪ߔ᎘པਖ⻽榢ᘲ࿞桢ᬰቢᡜጨᨔ‘᝜ᥟ柜᲼ᕭ檼Ṗ懒௜ዸཎ䧤滸޼ᢂ晧漨槢ᄍ戓殝潊˴᳏慔᎐Ꭴᝌᎏ杼ᚗ惼ᾐᶜᫌᓝ滼ᤨᔌ᯾椠ࢩ懕槄᠌ᬙ怼៼ᵜኴ᭜᱃۪濢ᵟ押ᣬᚨᇒಂᤍ昲ʘϢʘ׺෢Ὺ攠᭸掂ᔠނᨅ桂ᥴ᩼᥌ῴᲜᵂថ᳌჌ᶟ欈᭔Ⴔᮜ᳝抳悌ᕱ๜አɜᲀḐᦀġ懂ዪങ斢ᛂᯄ撲ኲᘲཨȸᄠᇂአԨῄᒠѠᴼᴞ曪挂ᜂኂᓢᚂᚼḬ湲ᲊ಻槂٠ᷠȲ߬ል懒Ӳ᳐毠ᄝ濠᣼ᮈኜᭌᰲῲὼᓌᖜ᳼ᾏ昲Ỽ᫔᷈滔ᩢᔜᵤ᧔႔ᔤǕ檔ᕑ愌᫃ӛ挗旻楊汲፜ጼᦧ渙䇲ᯨᕲᨤ᮴ᡈᢸୈೲᖨᨠ’溜旜ᛲᶂ٠᎒ᇬ濜῟歗憤ᅼᲠ᠂ᐳ怲ᮐᣌ᎟捔ᱤᨲᛌ፫捯愗沙渲ᢇ梸ᘸፒᖔ᎙怼ᜪᵤᰢỒῈƲ᪢ᗾ擹毼᷂ῼᶪᤔᇤᤸᔀᯤᴧ朠ഢᥢᣲၢᆠѢᎆ澢ᢤ४ᅢᤸṭ昰ᲈʹ憁淠ӊࢸᳪᘠ૪Ừ᤼ᮽ昔ၘᐔဿ桛椴Ẅ᜹晘ᰬ᥋敘ᅰᬿ浰ᓳ攬ᐘᜯ暿槛梯拰᢬᫘᧘ኬ᭓暬ኛ淘᦬ᆛ涬ẛ溷水Ḵቯ瀔ᦘ᱇涘ᩬṒᤉ昪ጉ洸ஸᔆ憙殷悋枙息殱抸ᜄ᡼榪៛欙栄ᐙ怶昛摀ࠥ毰䩉涘჉春洘᢬थ桼敛懄䦹机ᗘᒥ枥撧暥湹溍ࡥ柹湓梧沧敓梼止ᢂ᩠ᶒḛ殒ዐᲒ᝟昤᭠ᱺᐺᇬ戠Ẓᬤפ枒᳞椒ᶠ઄湌ᬒᆐἒᐂᨒᠲ᥂ᆟ昒ᐲ᚜ሲዼᅒᇌ᧼᰸ᦜਏ泤ẸᏄႪᖔၜ᎔ლᬬცᵮ昰ᤀᙪᜈࡪἸ᣿憸።ቲჯ摺ὺ᫺᭔智ᶍ浲ዢᄒᱺ᣺᫷渢ᓺṇ⏱懽摂᪤ᇺᙼ៴ᎈṂᵼ៺ᩀᵼᵔᵨὂᐪᣂᙚᱨ࿺֢ᰶາᘲִొੑ挰ᚵ械ᕬ2旌ᒐ旌ၲỒṼ柍瀀ᕤਏ憦ᬦᖦᘀᆒᘠࢲᛄ᝚᎔ᱦᤃ暠תᴴ៍惕榌ᲈ۪ࢰ᤹捦ᝦ᳂ᥪᄚ᳦᪪ŬᲢᗚ᰸ᱪᩪᨏ槂᯾榪ᗂዔᠼᮄጰᷔᇔᕒ‐恦៦ᅅ氰Ảᩢ᪰ፚᵢᕌ⏒ῂ្ᣯ殚᪚Ꮗ波ណ涂૦ᑧ愂ᚶ淜ዲۘ౼ዯ䘂ᢜሒᡀၚᘚᥔᐚᦜ᭼‚ቚᰪᾠề汈ᇲਨᏁ棄ᚠǢ࢈ୈτ械ᙢᓒᄦ᛾潦ፘ̄ྸ柍涢ዾ溪ఆ᳦។ᝒኔᴠ0᪈֪᱆ᓚᏆ掣湦ᳱ氰ቓ激ᗌጄߌиሜጔὄ沌ᬪỀᆔᩦ᫨៪ၺᘶ敷憴ཬ᪂ኒᓬᕈ᣶Ờ᩾昄\"ᵬ௦ᜤឨἳ䴉恊Ӏ⯶ụ扂Ᏺᰳ戚ᥨᡒၚᰚὌᙒ᭫栦ḣ淠ਖⳡ攲ᩨ怢ቪᦇ悾(ᶠ䞲ฦᔮ楚ᴸጪ᪚࡟洸ᇖ᪪છ永Ố檆暶Ꮔᓚሼᅆἶᎀᢶᕆᡦ᪦ᲈʶጰၟ怰გᗤᏚᨼᏤ᧦ᰀᓆᡲᢠ૆ᕬႂὶ၎桖᷶ᗸɖᓜῨẂᶂମᶩ栆ჲḈ܄д˩櫲᳞揬ᶮᲤẆᙖᩨἚᅨᖟ殆ẜၤᄆဪዌဦᬻ怸ᄁ晜ဩ昆ᮒࠀ⾢ᯱ暠ీૺ櫺἖ᧂ஀શᴌᖮᢰἔᗂᢰ᪋械ῦ᫃æᾮᙆᏡ捎ႌᦌጰᐈ࣎ᗔᏡ扎ᤌᥪᜆҔႶឌᇎᲚ⽨ॹ慆῎ᢎ᫂᎘ಎᯎᤔṖਏ橑槖᫖ᐁ柀ኀᖢἼ᱆ᩦ၄Ỗጡ澈ƒᨏ捶᷒᝶ᬼ၎澮ᛥ梮Ꮖṇ⠾ᖂ᫃഍毄殮ṇ⤾Ỻ០ቮᙂ᙮᪠ᵖᠲ᭖ᕂᔆᶊᤏ梙槥愪ᨐᵤᎦ៍扠ߤࢰᤦᚠദ᪀ᕤଘ๹滎᫃҈̖憁抜悖ᬮ慸මࠖឪằ擾ᠿ歄ᕿ沸᛾᱑暿槒ᯚ዆Ὸᨗ惧摘ቊቘᆄṊᐯ掄ᥘᅳ浘ጿ歘ᤄႿ洄ᙹ挬Ἧ泊᫘᫊់滊ᲬᎯ淊᡿歓柊ᐴᖛ梊ᅿ把ᚘၬ᫸ΦᎹ恟比ᖊṤᎾᘻ曆ᩲ᩠Ꮎᗆί慺᪒ỲᎾ᳆波ℑ拭恼᥎瀞ᕧ晏汗潧杴ᵏ氺˧檃泴ႜᩂẟ毈ᾃ梏濗晔Ṽ᷺ᶆṇ汔ᷴᔈᚡၒᑚᑒፂቒᤆὖᬳ潮ᐦ᥆ዚ࣢ุฃ渐ᐪ$ɾᚎ௤ୡᔶᰩ械ᔞྈƌৈ٭渨ᴻ橉械Ấ◶ಢ὆ᔮ恎ሢᙁ὚᮪ᣚᕁ᳚ᗄᩦᤖᨮែ᤮Ệᙃ戡ሞ᳜ᇐ၌ሡᓩ殊အၣ恏歭毁ᨡᵴḡᓈᔡ᪵杏次჏挚Ḃᒠᬫ毺ኾᰒᡚ᯲᝻浀ᘲᯇ梴ᒁᓂᡞሔᇝ氏恊ᘗ檄ᚊሿ橘ᘿ捞ሬងḯ測᳞᭰ᒿ挄ჰᨊ᧞ሄႬᏞ᛹懊῞Ựᢞᩙ栴ẞᎬᄋ昴ᄨᅞᴊᖘᡷ浯澗椗沮Ԓᤘᾷ昺ᨥ溌ล攺ᬘᥛ挥梺᭛敝ࠎῒᷲڌᣢᚚዶᲮዲҴ὎䩷柶᥈ዲ౑ᧃ抁ᣈᡊὴᴡᦁᘫ洚Ἶᗺខᇴᄁၡፖᵮ᠚ᩡ᎗截ᄉ枘ᓖḎᬗ檇斳渔ᠱ᠔ᑱ᠗樱ᐬḱ᥊὞ᵊᓞ὘ᴱῌ᳚ᒱἬỘᯞᐄ᧰ᦱ៘Ꮁኘᡐᮬၱᾬᰗ恌⍱ᩱត棔ᗄॱቺᰛ檄᤺Ჺӱმ淌ਘ១洬ჰᵎǱᛪ湑ᶴ៱፲ᵁ慬Ⴖ揠৷濯搡ᅩ⻿桮ᯒ൧慨୧慏戹溁ᅗ溵斁ბᷲႾᢡዑᔁᅮᣇ榏懑᝖ᙱᜐᏑ႓恩ᮾᣀᕢᘮ἗撄᪑Ύ氱ၰᙊᘱᅳ慘ᨬᔱᜱጱὊὰị擊ᐷ沱ᜑᚱ៞ᰄ႞ḑቿ民ሴ‑ᲊᡱᖞ᜙氧斢栨比Ξ᫈᧮ةᰣ橩Ხઙ椊ᨙ涞቙晟溩ᕩ愉ềᒮᎩᇒĉ᝺ᙄṹ桜۾枚፥樠ᐹᄚŠᨓ楩჈ᵩῃ搫掉ᓴᶁᣑạ᳑ᇩṮᤁᕔᗩẾᗑᯩᬆᛕ氼ᮔሊᰰᣪᣁ᭶Ὶᅟ欦晠ᄹሹḉሾᘹẒ፹ᕘ恴歁ผᴾመ櫹᪐ᅑጹ፴ᄡ፩ႹᣴỈᆆႡ᰽澁ᛩᦹᾆᭂဲ᮹᫼ጅ温ᒓ毖戆ሢᨏ憎᷄樏湸Łᧂઌ洮懕枀⏙ᙹ᷒቞ᶰᰔᅉẑሱᕞፉᳱᄱᕊᘬᣉᄑᣉᔑᇞỉᬑᖿ撬ሑ᪬ᘑᆬᐑႊᡯ悉ᆞᤛ憘ᰩᱬ᭞揩Ⴓ柑ᕱ᮰ᬩᴺ᜘ᭊ ҩ᏿惊ựᅹᩃ恎槹ᰤწᶩᆚᇤ沺নᵖ昉ỹᅩ₎၉ᝈᏹ᪁ᵑ᭩ᢹᑙᱮᓑ᫇晙ᅂᅙ᧩ᕙᩒᨥἁᝀ၉းᘉᖢḘ৾ᒨᰐᡖ౶ᤔᇚᔘȸྡྷᱠɅ᷎ႌᯤỘᗒᦸᲑေᙞᐱᚙᕉᑰᖄᅊጇ掙჉Ⴉᝊ᫞ᤙᛉᳰᨄ᪱ጊἙᗊᨙဴΈᐙᲘឬ᪊ᚙᄉᎹ挷涸ତ՘ᔅᄞᾉụᾊᢺ޸᦮ᐮᡐ䔅ᴞ᳁ᬞ၎摥ᐅᖩᘞ᫶ዲవᖣ或ᯔቑᲆᢠ௿桜ಁᩥᕑါ慥ᡙჩ᱙Ṗ፣来ᨚქᦠᶹῺᆾზṡῑᔪᏔᚖᶖᖾ࣒ᯡ᪊᯾ᥡᇒᮌᤸ᣾ᕚዾၘ᭄៾ሱ᳖᷾ჵሢᄓ檪ǵᜓ曕శᄾᙄዒᕎᛒᣲᙄᥘᩄ᪪ๆᗤሸੑ懚᱈Õ᥶昰ᭈମ᩹ᕬ滕ᗶ᧕ἰᙅᘸၩᭈ༜᷈梕ኦ‎梕ኘ಴ߍ涖準ቤ柔ᣆ᫃ැ汕ᧂܢᔈظᄷ懕撈ر昰ᵆᴸΉ摕ἕ᰷憁濕᠕ᐭᵕᴌ―ᦕᇚἠਖሺў᭩⿪ᩞឈରఀෲ೐悵᩠ૈݴᆲͳ憭ᎊ᫾ᖁ憉ឭ᱿䌖桭ᆭ᫳枞ᢵᄄရ殞᷿梳櫘ቋ憙ᘥ氱ᠯ歉ᎄᥰᄄᡷ湟报ᬦ湭᝹ẚᯆᙑᥭᵵ恴旛恥Ἠ毛洹ḓ毹ᚁၙጡὑᦵᳩᩙ᫩ὥᛑ᪾ၵᓼዥጆᘣ曈楎ᆪፁႸᏂፁᯥዤῥፅἭႄᒙᡘᓅ᪉ẙᵉᖑ᛭ᶙᮑᮙ᷅ᓋ泉ἱ᫉ᓰዊᢅ᪯旉ኅኋ暅ᯊḙᘴឱᒊᇓ掅ᖞჂ挞ႚှ᢯樵Ố᥺Ḭ摓懢ᛪេᗷ汩២᪽ᒵᵍᙥ᪵ᝍᝑᵗ掁ᦆ᷺Ꮅᕖᛍᔁᚾᡵፙᩚḣ椅᧾ᅨ̦ᜉἕᱎ沸Ḝᾀᢏ䨏樜ᐰᶂᵅ᝵᭎᭎ἀἪӴॅ჎᣿械᜸戭ᾀ᱅ᨏ槪ᷪᢰᐎᝅᖰᶍᚑᮍዅᦄ᫭ᖙ᎑᭳捘᧭᤬ᯅỞ῅ḍ኱ᰍᲅᚋ槊ွᶯ昙ᆅሽ᚞᠙኉ᐩ᝽ᴅႭ旘ٝᬉᾶ᳊ḋ洴ᔽဵጽᬦ椀ỪᏱ᷆၍ṇ〝᭕橢ፘైԩ淤湍ᢁᚏ䔣ᶽᕩ᭴Όᓧ溵Ⴭᵥ᪹᭥ው᮵ṽᖹᓥቡᗍᖾậ怤༈ࡉᇼᦉᨨ᫵ᇵ᳡᧾ᨢᵵ៽ᐁ᥵ᆠʀ౵欰ܶᰁႭᖍᵑṞ᫝ᠬᱰᶑᇅᴍᗅἘᜍ῝ႱᴑᴙᘊᲝḄ᚝ᆱᦝẅ៰᮱ᮝᶅᦞᔛ旍ᱣἉᲥ᨟橠ᄣἣ῭ᦥᡍᢠ䜣ᪿ䤕愣ᩊۛ挣᭠ᚃᅨဇ敍ᢣ៹ἹኣὍ᡽ኹ᜚ᦣẹᲾᎣᥙᱡ፮ᑵᙡ᳨᩵ᘐ᷾᭵ᝣᔖẌᆘ৾ო៚ᯒᠵᕹᶃ᧳漽ዜỲἳᵨԎ料ঃḬ惾晩ၸ昡ኵᩗ澽ᛈᆵảᜃዩሃṔጁᙳᕮឣᰃᵽ᷍ភ摣኉楤ᖠʠӕᵘ߉樸Ἰᣪຩ擕᧪๶᳾ឲ۵Ụᇾᴖ᳒᏾ᘳᯀ᝕᱉ᡠ᧣ṉᠿ泅ᯣᛅΰᙰᧅᏝᴱᾙኩᨍᜬ᥃ᧉ᪝ᒋ樑ᝃᐽᶝᲊᨽẞᾝᎷ欅ᄉ滃ᥬᒑ攮‎ᬦ斳ᒒᯱᘵ῱ᢠē᳆恟擦ᬵᾒᳪ戓᧘चᥴᅩᎽឳᤡၳὩᚣἡᖵთ楳ᾡᅳᡡ᜽搃᧑ၣᭀቷ慬Ỽቼ懀ẫᗤᆒǀᶫᇎᓎήᥓᲇ泆ᇣὅᩞᶭᎍᐩᛝᵞᤍᗝᛱ᫓យ៝ᄄៅᘍᗞᐍᵃ៓ሙ႓ᒞ᰽Დᓃဩᄽᐩᑬᨺᨩᜁᵙ愩ᠺᄘᤥḌܩዽძመፘ಩ᢥᚩᧃበ၎挭ᨓᠣ᨞ႽḞំᰓḪᇢᯢਸ਼ᨹᅩⶆҋብᐫ᜹ᕏ樫ᒹᣩ႟操ᶵᖣᙽᬫốᵳ᢫ញ᷑᝙ካṋᛮ榫ᕬ氋‐殫ᕬ栻᧏ಢᳵὄᔅቝṓᵤᡫᘏ汫ᦍᩫᲙᑊᐗ栥ᕫᦙᐐᩆᡃὫᬍ᫸།ᛞᙃᔙႅᕃ᜙ፃᏉᠽᷫᒓ᪞ᰙ᳃ဥ᰿摋ᢸঊᗍḥᔩᵱᜋ挘ᭋᶻᅳ惋Ⴅዉ៸䠘ዋἨ᪥ᢋᣕ椓ᐣῃሣᑛᘣ᫃˟毥ᆳ᫜ဪ௥᷹ᆋᒣᤃወ᪣ጃᓩ፥ᩳᜫḒᖜᅽᇍဣ撫ဳᛈ楡ᇶ晣᜛曻掌ᩢ᰸૆樏怪̸႙ᬨΏᇨᬦ浛ḜṞ栟氣መ欛ῐᔎ毑朄রĈୖ歛ᇒִȈရᠧᐎ攚ᠫᾃ᭍ᔃၽᜡᑽ቙ᄋᴫḭ枵ἈᬋᷩἋឹᏍᎆ➓旄ᄜ૳ᢸ֏䫀ᗳኁ拔᯳ᓵ᱓៍欮ᒃᅨळᢑᰎᔛᚴ቞栛ᔠ'᳃構ᇁᢽἳ䨧ᏬủာԎ掀શᰧᶂ࿮Ⴃᬹ᳛ᖋᜧᡳḫᢧᤫỴኧᙻ昃ᣥႫᦧᩋᣖᜉ慾敮杫ᗥᄻᅓᯮᗾᇕ捊ۤᄛᴳᴽ᥹቞摇ቛᗋᒳᩇᖇᚱ撞易᳞扁溋ጧṥᶋᕥᄫᾋᔫᷛ፼ᰃ៛ᆧᎹᢛỌḣ梈٣ᜦऻὒၫႇፖڪࢰᢈഉ暀ఢᓁ᎓዁၎指᧧ᐉᖥᢠɁ潎䜓沋ᬓ愓湇ፍἇᵇᘫớឋ᧛᳍ᣇ ᯛᮣ᫇ᐷᖧ᭙Ꭷታ丼漪૙ᣞẍợႄሉᥟ摷ៃᴓᰉᏜᑷᝥ板䏔ɇኆᙗᱷᮽᾳᙷᎋᣍᕷᲧᰇứᰇ᥽᧍ᓷ፽ᔴ氻Ṁપᓰ淗᱈ௗ኷ᣪ氝ᵢ䍡ṦᶇᗧᏋᥗẗᡴᦀڌᅗᢠ๴ᒁᬇᅇᄃᕇ᫛ᴃႧᬃᇗ暹᳗ᚧᆜᠷᕽ᰷៩ᨁᅱḁᐳᴌኖ᧷ᫎᏎቓ᪇ᱞႻ᳝᪙Ꮳᦑ៣፫၃ᷝ᧷ᛓᣫᤑႝያᇉᬙἑቻΐᯘᖝჃ᠙ናឝᠩᠥ᝻ၷ敯懗ᎊᘯᷭᗃᐵᑴᴗᦷόᡥᛯᅱᮗ᱑ᄗጚ๑ឃᬗᬧሗἧᲹᇛᆣᗛᎆ‗ᕳჷᐯჯᡣᘥ᪫ᅡᴪᬎ攻Ồጻ῔ឫუᘮ᢭ᢻዻ᲻ᾰდᇝẻ᝞᦯ᇭᶯᏅᓫឯᗓᦿ櫰ᱻᇫ᪅ᗫᶱᅻ᳓柫Ᲊᵯ᭻ᗙ汋Ὧᩋ ᳯ᫋ᖖ慨঩ሤᡗᶷ၏ឩၴ滏䁷᭸洿፮朴д澶愾ʀಢ໴昮曜愮泌ₜ欈ിᡘ泴ı䗘淬扶枇ࢼ擧ᝢᦴ朿ᷧᇒിᚳᷘ挿ῢ䚡揦游ʠߜń¿ᘠҿᛪʿᆜ攴ΎỸᕬᚰ棿ᮽ悲Ǩૈ掆ⱔ洒௷ᦴ摟ᕿᩇኞ泀⁴楘ʉ浮愗ᓟᛉ櫎楴柿ጠǸᭆ◸᳟ᑸ˿᫴຿ᒲ՟ᄗ俟ᧁᏜ῟ទ汥ᄗᢤЅᥴ泿ៜԬಟ᾽挳ኗᣬޟῼ֗ᢠਟᎄ樠ԇṇ〟ឱ拄憿Ꭱ抖濸๩椦歓榴搠帟ᨠཎ䧂 刘梠壛ᒴొղ´ʈὡ柜Ƃ毦慝ⶭ摆殡杬毞槂޿ᛏⴿ◇⻳⇛⺏⎐䞗˶๢揶漰┚߁晨曹櫙⛒渝᪷ᤦ湉杔抠帟ᧂ 墠儗ᕂ事ᚠ弪චঠ吻抈๊泜截͘Ǣ༰৥旺ڿዄ淸愲ᡠ劖池傡昈Ղ䙠孠无戞⨎〉揅འ卸ŀ࣠埏䳠嫱慕淹ࢢⰨ晿᪴梉毠埠帵᭤潎䀠ɯ⾾ډ灺ၸḮၸ㎅䁶侄劆ᜏၷ(偿ᨣ簤⚅ㆇ掌簄ᎇ఼ʏ庆擂)灷偸捈䔥织ጠ澃愭䰩ȴ㵆ᑃK䖮灺はࡃ皍簨ᧉᢂ愇ぱ恰ྰڄ灳抃灻ᾲ椩灿ᝠ ጐ⾩授⸐⽠⢰⦠Ш⺰⸨⮰⣠p⩰Ⲩ⬪㙟䬿䷶玨⬉Ҩ\"㑨⻄ㄠΈ⬬烼㈋ǈⲢ㈀⨂㔈ⲈⱠΈ⢴㒴゛䯌㈃㖧ఞᗠ⭴㌠֜ի૲㓜㒨̧ि䶟体䭌㏩ưҦ爂じ⣟䦉Xⷸ⯸Ⱐ䦎痌㏌㞴㓊㉘⳥ب⭘⣘⼚ㅖຸ⨚㘿乴ㅟ䢐⦉ʘ⦘⽒㠘⡺㈻䤘ⴘ⡊㍠ڧ゛䳤⨃㍴㔒 狾㒖௩߶ᗌ૘⸰̲৤ٗ㚤Ⱪ٩ۯ䠱ޕƳ柤⥔㙔䍔㝫Ĭ㋿䏷挬〤䚔ج˶㄁㘲␘䟤ⵆ䭷掬㏝ڋҰឰı㖘储ܰ㈒ɸ更ͪز⁔ɗ慔°ǲグ͎㊉㛎㖨ǄƱㆁ㗋Ł疢ג炒冴⢬㙵䈬㚥䄡ɷၴ⡶䙴〘ᙔʹ⻟ヴ⤝˴⮮ㇴ⯴ⶨT⥀כ౗啔⽅Ԁ⹛䭨㆛㙻㓪㇤⾘ⱠǤⰎ㍺㟰䣮䴾ナ㊝ຖ琔ԖूソΒ͜㙨ɴ熺㏬͚נ⭠獐Ǭ⢵㍴㐼ӭ̋㎲Âӈθⵐ䘎㏑圣㐗౬⤬〇⛌⥤⻫䪌⢀४በ⣄噘ᇇ㍴ㆅܘ᜚㖸ⵗ╄⫈˰⯠⧄Ⱇॠاゞκ㌌⫸Ⳅ၊㞀0䡼ⷤ⧓ᘌ⿗栌Ⱒ㐼Ⰰࠌ⹀⼼Ⲽ⺧㝒㙼⼬⹼⢀ૈ䂛䡭֘癆㙉к㜿䢲砜㕌⾠%¸Ś˼⾒ʤ⹳啐䃜⨴晏㎞ࠑХ֟匛卽唿偦咐プ唙傸䕈⽀ၭݷ懷掌ê°Ҝ⯐$ᅃ,⺨獗ㅞڼ⧏疐⣜⭩䰔䤌⾤㐤ଙ瓜⩴㓰ۜⷻ㓄⫰ј琬⭌㊠Бڿ䨪㙂⼬⩂⢎侷⎋䢌炛侂ⲣ䳊཯佂⼡犄ⳈÆ㗙ՄⳌ⣩̂ⷳ䊄⪿⃔ⷍ䞄⤆䔄ⰝڋȄⵜ̡㌋枳䐴ⷬصۆ°Դ⹋䂴⪳Ŕⶴ⻔⭆״⏔ⷾҔ⣠ϐڔ⪞°۴ⷴ⪁㟴Ɫܔ⹔⣣吔⡠㚱斄⭔޶吞Ҡ㛝Ւ⵴⽴⳴ⴝג⤔⬔⩔ⶊ灂喒⯎㐗൞߂〇✲⼬⼲⤐⯒ㆬ⸘、➐ⶒ㓊਺猰⫉ưⴰ۹జ㔠ݪ〙找昶㌽吢⾟喥Ꮆ噐⮋ՐⰔݐ〓㊀ⷷƀⷐ⭬恱㓪よ⼟乊⧒ㆈ⹪⽮䵪⼦㘊⹑䓊㋪Ⱀ⧪⩾㏪⣨ࡊ⯄⹨⯪ը⭵僀⿛嘀㐏ᇊ⭗ϊⴝÐ⯝ː⹤疀⹻㈣➊〇⓸⼟䨺⧒〠Wൡ㑏൥ᵏ㑈沧ᵌ嵎嵌䂖ᘒՐ㟓凬捨瑭䒔㌣嵊嵎㙈ᣪ絎嵏䯇吣ᠣᠣ狒Რᡯ烄͎͏Ⴆ忒․媢劐䍈翕姩㒧䍈͌牑ᑕ͍䙏͍⍉%䕖‧㬥䇐牐⍏وፉ⍎␤ණ焢䀠晋⍈Ⴅ炭噐牕ፊ礧ፌ华捎䍍捋䍍␧午渤㍌ፊ汋卋ፋ㤠晉ፉ᪐怤华৷⍈൏䔃半୊㍉捎#捎僄䭋⪖୎獎翨⭎ࠠୈᕓ卍䙡୏奓୉卌捎␢歊ሡ䭋䭈䔄歊摢㍎噕≌‣ᭋ勧⭋Ҥ歎㐖゗獉͎半㢯歋瘒㭈半ᭉ㍍䭋㍈ᭌ㭈♐孎ੑ獏㍈筌݉契穑㭋͏͔䝊䍈奉㨥䍈௕䝏炒ፏ♑奕䨦搣㘣璠怣䢠⢢华䝏䔀杊李ࠥ李筏䝉模᭎纂ᝉᮡᝏ䢦⭍㡎坎杍ᝏ䯅䨢ᠧ璥㺇妡㼥ᝏ杈捏͕㝏㝊染⒮睎㍏ᝍ㍈ௗ睏䀠睊ཋ坋ැᣨ佋䀢佉ᅖ㝈ᕗ低睍୍㭏䄫睋㝏䀦ཎᭊ劕⽉佉❊汈Ὀ⢧䯆橊䝍睏䔇Ὃ䝊傦э䇖彊὎翯ὋὈ彏ୈ沤␣ᝍ彋祗彏坉㳨罏䯀積㽋歏͔É彉㨥恍䇕Ì㽍㡌ÈÊË㭉Ì罏È䫔䃍罊孏䐡奒┢扉歈潏疨沢惊⃉䍎焢劐Ⴭ住ৰ჏䯁䠥჏⽈ᝈ沢僈焤჉翮჈ௗ僈Ṍ孎旭ナ戫‧䃌潈犖烋Ê․㭐値㲢否幋倢吤栦๎ᒤ〦ᒢ䌢噯烎䃉㳮㮑奓䐢傕䐧䨡傑睋㽎墥⣌␧⣌棉ཌྷ彌梢捊ᠢሢ㐢ሠ!लG᥺啺΄Ĳơ礲ʄĲȒĲȀ㤲ɣᒠ8Ĳ̄Ĳ¸ĲʲĲ ɉण㮠䀠౴㾵ⴡ模ठ!咩Ƒ䲩$涤沩 Ô㉑呉㩋穊桋妒奊ᩋ∼䫼䷼婋䁋刽Պ攀㣫焣挈䖠䋀䒡䮌ޫ⦂᷀䞠䒡扲‡⬌繁㤼晭➠ᑬ䒠侫䁡׭㡀⌌䛪懭䍜⺲嚠⨣̀焼敊㥊ٓ烼䷽厍殡ᒠᘽᎡ⾼㑋៫䳢୊䭋㻂ᕊ†粠㞠䒡焠瀡㻃ṁ拡⤡宪嚡ṁ䬬粠䞂㭊ហ䒡⤠嚒嚠㨠䅭繋統㤠㚠秪†ᙊᆠ᥊ᅙ⩁剡୊䧁㻃汊ْ罊咡ᭋ瓼ᭊ熣⭋婊ᅳ჋匫ً徹㭋㹡ඡ筋݋㘠⣋杋倠剢‡❋ೀ繀ᝋ⹋១䮌坋㔼嚡睊⥁ᖌᅊ䅬ᮠ慠⽋᳀䖃㹋潊箠ೊ嚠彊Ⅼೊፋ㽊烋箠摊泽峋㐍⋲㝫噁奒援㊔㖌值Ȍ瀽⑓撍潪䪅呉緡䃋∂㙭ܭ㖳㠒䢂㔍礽箼㈀䜬䷭Ꮳ勊㐡્䒑ㄌ㞼盩ի嚠䢃⺠᪡溠㱁⿡嚡屡㘪磫䋂乀檼ṭᾀ盋ហ໊嚡㤡犠☡ोᛊ⻊㛊僁皫⁡满㤠ⴡ䃫绋囊滋䇋㐍⬪梴Ὣ徸⫊ᐣ૊ᾬ䧋䫋嘣㠓嘣䀫ᚅᓝ嫋Ↄ伪ڍ立ㄘ紙ᨑ䛋滃粰曊構ᇋ⻋㛋ᛁị嚠介䞀凋㗋盋播⇊㻊绋介䷊䇊ⳬ⁲†懋映庠囊㗊㷋䵳⡫䓼ݼো嵀佳卋伽Ϝê᷊䋊䣫ொ᫊漼悲秊ड़立愓ۋ○ઁ潡㉱ᗊᛊ巊⏋⸁ⷊ⇊䧡෋䏋ǋ
... [46126 more characters cut, run the example to see the whole response]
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
{"type":"response-file-analysis","format":"json","id":"1","results":{"parse":{"files":[{"parsed":"[1,1,1,6,7,0,\"expr\",false,\"x <- 1\"],[1,1,1,1,1,3,\"SYMBOL\",true,\"x\"],[1,1,1,1,3,7,\"expr\",false,\"x\"],[1,3,1,4,2,7,\"LEFT_ASSIGN\",true,\"<-\"],[1,6,1,6,4,5,\"NUM_CONST\",true,\"1\"],[1,6,1,6,5,7,\"expr\",false,\"1\"],[2,1,2,5,16,0,\"expr\",false,\"x + 1\"],[2,1,2,1,10,12,\"SYMBOL\",true,\"x\"],[2,1,2,1,12,16,\"expr\",false,\"x\"],[2,3,2,3,11,16,\"'+'\",true,\"+\"],[2,5,2,5,13,14,\"NUM_CONST\",true,\"1\"],[2,5,2,5,14,16,\"expr\",false,\"1\"]","filePath":"/tmp/tmp-3248612-eOIPbjdI2pBT-.R"}],".meta":{}},"normalize":{"ast":{"type":"RProject","files":[{"root":{"type":"RExpressionList","children":[{"type":"RBinaryOp","location":[1,3,1,4],"lhs":{"type":"RSymbol","location":[1,1,1,1],"content":"x","lexeme":"x","info":{"fullRange":[1,1,1,1],"adToks":[],"id":0,"parent":2,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-3248612-eOIPbjdI2pBT-.R"}},"rhs":{"location":[1,6,1,6],"lexeme":"1","info":{"fullRange":[1,6,1,6],"adToks":[],"id":1,"parent":2,"role":"bin-r","index":1,"nest":0,"file":"/tmp/tmp-3248612-eOIPbjdI2pBT-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,1,1,6],"adToks":[],"id":2,"parent":6,"nest":0,"file":"/tmp/tmp-3248612-eOIPbjdI2pBT-.R","index":0,"role":"el-c"}},{"type":"RBinaryOp","location":[2,3,2,3],"lhs":{"type":"RSymbol","location":[2,1,2,1],"content":"x","lexeme":"x","info":{"fullRange":[2,1,2,1],"adToks":[],"id":3,"parent":5,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-3248612-eOIPbjdI2pBT-.R"}},"rhs":{"location":[2,5,2,5],"lexeme":"1","info":{"fullRange":[2,5,2,5],"adToks":[],"id":4,"parent":5,"role":"bin-r","index":1,"nest":0,"file":"/tmp/tmp-3248612-eOIPbjdI2pBT-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"operator":"+","lexeme":"+","info":{"fullRange":[2,1,2,5],"adToks":[],"id":5,"parent":6,"nest":0,"file":"/tmp/tmp-3248612-eOIPbjdI2pBT-.R","index":1,"role":"el-c"}}],"info":{"adToks":[],"id":6,"nest":0,"file":"/tmp/tmp-3248612-eOIPbjdI2pBT-.R","role":"root","index":0}},"filePath":"/tmp/tmp-3248612-eOIPbjdI2pBT-.R"}],"info":{"id":7}},".meta":{}},"dataflow":{"unknownReferences":[],"in":[{"nodeId":2,"name":"<-","type":2},{"nodeId":5,"name":"+","type":2}],"out":[{"nodeId":0,"name":"x","type":4,"definedAt":2,"value":[1]}],"environment":{"level":0,"current":{"id":168,"parent":"<BuiltInEnvironment>","memory":[["x",[{"nodeId":0,"name":"x","type":4,"definedAt":2,"value":[1]}]],["#sink:output",[{"nodeId":5,"name":"#sink:output","type":4,"definedAt":5,"cds":[]}]]],"globalEnv":true}},"graph":{"rootVertices":[1,0,2,3,4,5],"vertexInformation":[[1,{"tag":"value","id":1}],[0,{"tag":"vdef","id":0,"source":[1]}],[2,{"tag":"fcall","id":2,"name":"<-","onlyBuiltin":true,"args":[{"nodeId":0,"type":32},{"nodeId":1,"type":32}],"origin":["builtin:assign"]}],[3,{"tag":"use","id":3}],[4,{"tag":"value","id":4}],[5,{"tag":"fcall","id":5,"name":"+","onlyBuiltin":true,"args":[{"nodeId":3,"type":32},{"nodeId":4,"type":32}],"origin":["builtin:d"]}]],"edgeInformation":[[2,[[1,{"types":65}],[0,{"types":72}],["built-in:<-",{"types":5}],[3,{"types":4096}]]],[1,[[0,{"types":4096}]]],[0,[[2,{"types":4098}],[1,{"types":2}]]],[5,[[3,{"types":65}],[4,{"types":65}],["built-in:+",{"types":5}]]],[3,[[0,{"types":1}],[4,{"types":4096}]]],[4,[[5,{"types":4096}]]]],"_unknownSideEffects":[],"_ambientAccess":[[5,{"reads":["#options","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}]]},"entryPoint":2,"cfgEntry":1,"exitPoints":[{"type":0,"nodeId":5}],"hooks":[],".meta":{}}}}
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
{"type":"response-slice","id":"2","results":{"slice":{"timesHitThreshold":0,"result":[3,0,2,1],"slicedFor":[3,3],"freeNames":[],".meta":{}},"reconstruct":{"code":"x <- 1\nx","files":[{"path":"/tmp/tmp-3248612-eOIPbjdI2pBT-.R","code":"x <- 1\nx"}],"linesWithAutoSelected":0,".meta":{}}}}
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
{"type":"response-file-analysis","format":"json","id":"1","results":{"parse":{"files":[{"parsed":"[1,1,1,15,10,0,\"expr\",false,\"library(ggplot)\"],[1,1,1,7,1,3,\"SYMBOL_FUNCTION_CALL\",true,\"library\"],[1,1,1,7,3,10,\"expr\",false,\"library\"],[1,8,1,8,2,10,\"'('\",true,\"(\"],[1,9,1,14,4,6,\"SYMBOL\",true,\"ggplot\"],[1,9,1,14,6,10,\"expr\",false,\"ggplot\"],[1,15,1,15,5,10,\"')'\",true,\")\"],[2,1,2,14,23,0,\"expr\",false,\"library(dplyr)\"],[2,1,2,7,14,16,\"SYMBOL_FUNCTION_CALL\",true,\"library\"],[2,1,2,7,16,23,\"expr\",false,\"library\"],[2,8,2,8,15,23,\"'('\",true,\"(\"],[2,9,2,13,17,19,\"SYMBOL\",true,\"dplyr\"],[2,9,2,13,19,23,\"expr\",false,\"dplyr\"],[2,14,2,14,18,23,\"')'\",true,\")\"],[3,1,3,14,36,0,\"expr\",false,\"library(readr)\"],[3,1,3,7,27,29,\"SYMBOL_FUNCTION_CALL\",true,\"library\"],[3,1,3,7,29,36,\"expr\",false,\"library\"],[3,8,3,8,28,36,\"'('\",true,\"(\"],[3,9,3,13,30,32,\"SYMBOL\",true,\"readr\"],[3,9,3,13,32,36,\"expr\",false,\"readr\"],[3,14,3,14,31,36,\"')'\",true,\")\"],[5,1,5,25,42,-59,\"COMMENT\",true,\"# read data with read_csv\"],[6,1,6,28,59,0,\"expr\",false,\"data <- read_csv('data.csv')\"],[6,1,6,4,45,47,\"SYMBOL\",true,\"data\"],[6,1,6,4,47,59,\"expr\",false,\"data\"],[6,6,6,7,46,59,\"LEFT_ASSIGN\",true,\"<-\"],[6,9,6,28,57,59,\"expr\",false,\"read_csv('data.csv')\"],[6,9,6,16,48,50,\"SYMBOL_FUNCTION_CALL\",true,\"read_csv\"],[6,9,6,16,50,57,\"expr\",false,\"read_csv\"],[6,17,6,17,49,57,\"'('\",true,\"(\"],[6,18,6,27,51,53,\"STR_CONST\",true,\"'data.csv'\"],[6,18,6,27,53,57,\"expr\",false,\"'data.csv'\"],[6,28,6,28,52,57,\"')'\",true,\")\"],[7,1,7,30,76,0,\"expr\",false,\"data2 <- read_csv('data2.csv')\"],[7,1,7,5,62,64,\"SYMBOL\",true,\"data2\"],[7,1,7,5,64,76,\"expr\",false,\"data2\"],[7,7,7,8,63,76,\"LEFT_ASSIGN\",true,\"<-\"],[7,10,7,30,74,76,\"expr\",false,\"read_csv('data2.csv')\"],[7,10,7,17,65,67,\"SYMBOL_FUNCTION_CALL\",true,\"read_csv\"],[7,10,7,17,67,74,\"expr\",false,\"read_csv\"],[7,18,7,18,66,74,\"'('\",true,\"(\"],[7,19,7,29,68,70,\"STR_CONST\",true,\"'data2.csv'\"],[7,19,7,29,70,74,\"expr\",false,\"'data2.csv'\"],[7,30,7,30,69,74,\"')'\",true,\")\"],[9,1,9,17,98,0,\"expr\",false,\"m <- mean(data$x)\"],[9,1,9,1,81,83,\"SYMBOL\",true,\"m\"],[9,1,9,1,83,98,\"expr\",false,\"m\"],[9,3,9,4,82,98,\"LEFT_ASSIGN\",true,\"<-\"],[9,6,9,17,96,98,\"expr\",false,\"mean(data$x)\"],[9,6,9,9,84,86,\"SYMBOL_FUNCTION_CALL\",true,\"mean\"],[9,6,9,9,86,96,\"expr\",false,\"mean\"],[9,10,9,10,85,96,\"'('\",true,\"(\"],[9,11,9,16,91,96,\"expr\",false,\"data$x\"],[9,11,9,14,87,89,\"SYMBOL\",true,\"data\"],[9,11,9,14,89,91,\"expr\",false,\"data\"],[9,15,9,15,88,91,\"'$'\",true,\"$\"],[9,16,9,16,90,91,\"SYMBOL\",true,\"x\"],[9,17,9,17,92,96,\"')'\",true,\")\"],[10,1,10,8,110,0,\"expr\",false,\"print(m)\"],[10,1,10,5,101,103,\"SYMBOL_FUNCTION_CALL\",true,\"print\"],[10,1,10,5,103,110,\"expr\",false,\"print\"],[10,6,10,6,102,110,\"'('\",true,\"(\"],[10,7,10,7,104,106,\"SYMBOL\",true,\"m\"],[10,7,10,7,106,110,\"expr\",false,\"m\"],[10,8,10,8,105,110,\"')'\",true,\")\"],[12,1,14,20,158,0,\"expr\",false,\"data %>%\\n\\tggplot(aes(x = x, y = y)) +\\n\\tgeom_point()\"],[12,1,13,33,149,158,\"expr\",false,\"data %>%\\n\\tggplot(aes(x = x, y = y))\"],[12,1,12,4,116,118,\"SYMBOL\",true,\"data\"],[12,1,12,4,118,149,\"expr\",false,\"data\"],[12,6,12,8,117,149,\"SPECIAL\",true,\"%>%\"],[13,9,13,33,147,149,\"expr\",false,\"ggplot(aes(x = x, y = y))\"],[13,9,13,14,120,122,\"SYMBOL_FUNCTION_CALL\",true,\"ggplot\"],[13,9,13,14,122,147,\"expr\",false,\"ggplot\"],[13,15,13,15,121,147,\"'('\",true,\"(\"],[13,16,13,32,142,147,\"expr\",false,\"aes(x = x, y = y)\"],[13,16,13,18,123,125,\"SYMBOL_FUNCTION_CALL\",true,\"aes\"],[13,16,13,18,125,142,\"expr\",false,\"aes\"],[13,19,13,19,124,142,\"'('\",true,\"(\"],[13,20,13,20,126,142,\"SYMBOL_SUB\",true,\"x\"],[13,22,13,22,127,142,\"EQ_SUB\",true,\"=\"],[13,24,13,24,128,130,\"SYMBOL\",true,\"x\"],[13,24,13,24,130,142,\"expr\",false,\"x\"],[13,25,13,25,129,142,\"','\",true,\",\"],[13,27,13,27,134,142,\"SYMBOL_SUB\",true,\"y\"],[13,29,13,29,135,142,\"EQ_SUB\",true,\"=\"],[13,31,13,31,136,138,\"SYMBOL\",true,\"y\"],[13,31,13,31,138,142,\"expr\",false,\"y\"],[13,32,13,32,137,142,\"')'\",true,\")\"],[13,33,13,33,143,147,\"')'\",true,\")\"],[13,35,13,35,148,158,\"'+'\",true,\"+\"],[14,9,14,20,156,158,\"expr\",false,\"geom_point()\"],[14,9,14,18,151,153,\"SYMBOL_FUNCTION_CALL\",true,\"geom_point\"],[14,9,14,18,153,156,\"expr\",false,\"geom_point\"],[14,19,14,19,152,156,\"'('\",true,\"(\"],[14,20,14,20,154,156,\"')'\",true,\")\"],[16,1,16,22,184,0,\"expr\",false,\"plot(data2$x, data2$y)\"],[16,1,16,4,163,165,\"SYMBOL_FUNCTION_CALL\",true,\"plot\"],[16,1,16,4,165,184,\"expr\",false,\"plot\"],[16,5,16,5,164,184,\"'('\",true,\"(\"],[16,6,16,12,170,184,\"expr\",false,\"data2$x\"],[16,6,16,10,166,168,\"SYMBOL\",true,\"data2\"],[16,6,16,10,168,170,\"expr\",false,\"data2\"],[16,11,16,11,167,170,\"'$'\",true,\"$\"],[16,12,16,12,169,170,\"SYMBOL\",true,\"x\"],[16,13,16,13,171,184,\"','\",true,\",\"],[16,15,16,21,179,184,\"expr\",false,\"data2$y\"],[16,15,16,19,175,177,\"SYMBOL\",true,\"data2\"],[16,15,16,19,177,179,\"expr\",false,\"data2\"],[16,20,16,20,176,179,\"'$'\",true,\"$\"],[16,21,16,21,178,179,\"SYMBOL\",true,\"y\"],[16,22,16,22,180,184,\"')'\",true,\")\"],[17,1,17,24,209,0,\"expr\",false,\"points(data2$x, data2$y)\"],[17,1,17,6,188,190,\"SYMBOL_FUNCTION_CALL\",true,\"points\"],[17,1,17,6,190,209,\"expr\",false,\"points\"],[17,7,17,7,189,209,\"'('\",true,\"(\"],[17,8,17,14,195,209,\"expr\",false,\"data2$x\"],[17,8,17,12,191,193,\"SYMBOL\",true,\"data2\"],[17,8,17,12,193,195,\"expr\",false,\"data2\"],[17,13,17,13,192,195,\"'$'\",true,\"$\"],[17,14,17,14,194,195,\"SYMBOL\",true,\"x\"],[17,15,17,15,196,209,\"','\",true,\",\"],[17,17,17,23,204,209,\"expr\",false,\"data2$y\"],[17,17,17,21,200,202,\"SYMBOL\",true,\"data2\"],[17,17,17,21,202,204,\"expr\",false,\"data2\"],[17,22,17,22,201,204,\"'$'\",true,\"$\"],[17,23,17,23,203,204,\"SYMBOL\",true,\"y\"],[17,24,17,24,205,209,\"')'\",true,\")\"],[19,1,19,20,235,0,\"expr\",false,\"print(mean(data2$k))\"],[19,1,19,5,215,217,\"SYMBOL_FUNCTION_CALL\",true,\"print\"],[19,1,19,5,217,235,\"expr\",false,\"print\"],[19,6,19,6,216,235,\"'('\",true,\"(\"],[19,7,19,19,230,235,\"expr\",false,\"mean(data2$k)\"],[19,7,19,10,218,220,\"SYMBOL_FUNCTION_CALL\",true,\"mean\"],[19,7,19,10,220,230,\"expr\",false,\"mean\"],[19,11,19,11,219,230,\"'('\",true,\"(\"],[19,12,19,18,225,230,\"expr\",false,\"data2$k\"],[19,12,19,16,221,223,\"SYMBOL\",true,\"data2\"],[19,12,19,16,223,225,\"expr\",false,\"data2\"],[19,17,19,17,222,225,\"'$'\",true,\"$\"],[19,18,19,18,224,225,\"SYMBOL\",true,\"k\"],[19,19,19,19,226,230,\"')'\",true,\")\"],[19,20,19,20,231,235,\"')'\",true,\")\"]","filePath":"/tmp/tmp-3248612-wugHWR9Yr5sL-.R"}],".meta":{}},"normalize":{"ast":{"type":"RProject","files":[{"root":{"type":"RExpressionList","children":[{"type":"RFunctionCall","named":true,"location":[1,1,1,7],"lexeme":"library","functionName":{"type":"RSymbol","location":[1,1,1,7],"content":"library","lexeme":"library","info":{"fullRange":[1,1,1,15],"adToks":[],"id":0,"parent":3,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-3248612-wugHWR9Yr5sL-.R"}},"arguments":[{"type":"RArgument","location":[1,9,1,14],"lexeme":"ggplot","value":{"type":"RSymbol","location":[1,9,1,14],"content":"ggplot","lexeme":"ggplot","info":{"fullRange":[1,9,1,14],"adToks":[],"id":1,"parent":2,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-3248612-wugHWR9Yr5sL-.R"}},"info":{"fullRange":[1,9,1,14],"adToks":[],"id":2,"parent":3,"nest":0,"file":"/tmp/tmp-3248612-wugHWR9Yr5sL-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[1,1,1,15],"adToks":[],"id":3,"parent":90,"nest":0,"file":"/tmp/tmp-3248612-wugHWR9Yr5sL-.R","index":0,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[2,1,2,7],"lexeme":"library","functionName":{"type":"RSymbol","location":[2,1,2,7],"content":"library","lexeme":"library","info":{"fullRange":[2,1,2,14],"adToks":[],"id":4,"parent":7,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-3248612-wugHWR9Yr5sL-.R"}},"arguments":[{"type":"RArgument","location":[2,9,2,13],"lexeme":"dplyr","value":{"type":"RSymbol","location":[2,9,2,13],"content":"dplyr","lexeme":"dplyr","info":{"fullRange":[2,9,2,13],"adToks":[],"id":5,"parent":6,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-3248612-wugHWR9Yr5sL-.R"}},"info":{"fullRange":[2,9,2,13],"adToks":[],"id":6,"parent":7,"nest":0,"file":"/tmp/tmp-3248612-wugHWR9Yr5sL-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[2,1,2,14],"adToks":[],"id":7,"parent":90,"nest":0,"file":"/tmp/tmp-3248612-wugHWR9Yr5sL-.R","index":1,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[3,1,3,7],"lexeme":"library","functionName":{"type":"RSymbol","location":[3,1,3,7],"content":"library","lexeme":"library","info":{"fullRange":[3,1,3,14],"adToks":[],"id":8,"parent":11,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-3248612-wugHWR9Yr5sL-.R"}},"arguments":[{"type":"RArgument","location":[3,9,3,13],"lexeme":"readr","value":{"type":"RSymbol","location":[3,9,3,13],"content":"readr","lexeme":"readr","info":{"fullRange":[3,9,3,13],"adToks":[],"id":9,"parent":10,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-3248612-wugHWR9Yr5sL-.R"}},"info":{"fullRange":[3,9,3,13],"adToks":[],"id":10,"parent":11,"nest":0,"file":"/tmp/tmp-3248612-wugHWR9Yr5sL-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[3,1,3,14],"adToks":[],"id":11,"parent":90,"nest":0,"file":"/tmp/tmp-3248612-wugHWR9Yr5sL-.R","index":2,"role":"el-c"}},{"type":"RBinaryOp","location":[6,6,6,7],"lhs":{"type":"RSymbol","location":[6,1,6,4],"content":"data","lexeme":"data","info":{"fullRange":[6,1,6,4],"adToks":[],"id":12,"parent":17,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-3248612-wugHWR9Yr5sL-.R"}},"rhs":{"type":"RFunctionCall","named":true,"location":[6,9,6,16],"lexeme":"read_csv","functionName":{"type":"RSymbol","location":[6,9,6,16],"content":"read_csv","lexeme":"read_csv","info":{"fullRange":[6,9,6,28],"adToks":[],"id":13,"parent":16,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-3248612-wugHWR9Yr5sL-.R"}},"arguments":[{"type":"RArgument","location":[6,18,6,27],"lexeme":"'data.csv'","value":{"type":"RString","location":[6,18,6,27],"content":{"str":"data.csv","quotes":"'"},"lexeme":"'data.csv'","info":{"fullRange":[6,18,6,27],"adToks":[],"id":14,"parent":15,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-3248612-wugHWR9Yr5sL-.R"}},"info":{"fullRange":[6,18,6,27],"adToks":[],"id":15,"parent":16,"nest":0,"file":"/tmp/tmp-3248612-wugHWR9Yr5sL-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[6,9,6,28],"adToks":[],"id":16,"parent":17,"nest":0,"file":"/tmp/tmp-3248612-wugHWR9Yr5sL-.R","index":1,"role":"bin-r"}},"operator":"<-","lexeme":"<-","info":{"fullRange":[6,1,6,28],"adToks":[{"type":"RComment","location":[5,1,5,25],"lexeme":"# read data with read_csv","info":{"fullRange":[6,1,6,28],"adToks":[]}}],"id":17,"parent":90,"nest":0,"file":"/tmp/tmp-3248612-wugHWR9Yr5sL-.R","index":3,"role":"el-c"}},{"type":"RBinaryOp","location":[7,7,7,8],"lhs":{"type":"RSymbol","location":[7,1,7,5],"content":"data2","lexeme":"data2","info":{"fullRange":[7,1,7,5],"adToks":[],"id":18,"parent":23,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-3248612-wugHWR9Yr5sL-.R"}},"rhs":{"type":"RFunctionCall","named":true,"location":[7,10,7,17],"lexeme":"read_csv","functionName":{"type":"RSymbol","location":[7,10,7,17],"content":"read_csv","lexeme":"read_csv","info":{"fullRange":[7,10,7,30],"adToks":[],"id":19,"parent":22,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-3248612-wugHWR9Yr5sL-.R"}},"arguments":[{"type":"RArgument","location":[7,19,7,29],"lexeme":"'data2.csv'","value":{"type":"RString","location":[7,19,7,29],"content":{"str":"data2.csv","quotes":"'"},"lexeme":"'data2.csv'","info":{"fullRange":[7,19,7,29],"adToks":[],"id":20,"parent":21,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-3248612-wugHWR9Yr5sL-.R"}},"info":{"fullRange":[7,19,7,29],"adToks":[],"id":21,"parent":22,"nest":0,"file":"/tmp/tmp-3248612-wugHWR9Yr5sL-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[7,10,7,30],"adToks":[],"id":22,"parent":23,"nest":0,"file":"/tmp/tmp-3248612-wugHWR9Yr5sL-.R","index":1,"role":"bin-r"}},"operator":"<-","lexeme":"<-","info":{"fullRange":[7,1,7,30],"adToks":[],"id":23,"parent":90,"nest":0,"file":"/tmp/tmp-3248612-wugHWR9Yr5sL-.R","index":4,"role":"el-c"}},{"type":"RBinaryOp","location":[9,3,9,4],"lhs":{"type":"RSymbol","location":[9,1,9,1],"content":"m","lexeme":"m","info":{"fullRange":[9,1,9,1],"adToks":[],"id":24,"parent":32,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-3248612-wugHWR9Yr5sL-.R"}},"rhs":{"type":"RFunctionCall","named":true,"location":[9,6,9,9],"lexeme":"mean","functionName":{"type":"RSymbol","location":[9,6,9,9],"content":"mean","lexeme":"mean","info":{"fullRange":[9,6,9,17],"adToks":[],"id":25,"parent":31,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-3248612-wugHWR9Yr5sL-.R"}},"arguments":[{"type":"RArgument","location":[9,11,9,16],"lexeme":"data$x","value":{"type":"RAccess","location":[9,15,9,15],"lexeme":"$","accessed":{"type":"RSymbol","location":[9,11,9,14],"content":"data","lexeme":"data","info":{"fullRange":[9,11,9,14],"adToks":[],"id":26,"parent":29,"role":"acc","index":0,"nest":0,"file":"/tmp/tmp-3248612-wugHWR9Yr5sL-.R"}},"operator":"$","access":[{"type":"RArgument","location":[9,16,9,16],"lexeme":"x","value":{"type":"RSymbol","location":[9,16,9,16],"content":"x","lexeme":"x","info":{"fullRange":[9,16,9,16],"adToks":[],"id":27,"parent":28,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-3248612-wugHWR9Yr5sL-.R"}},"info":{"fullRange":[9,16,9,16],"adToks":[],"id":28,"parent":29,"nest":0,"file":"/tmp/tmp-3248612-wugHWR9Yr5sL-.R","index":1,"role":"idx-acc"}}],"info":{"fullRange":[9,11,9,16],"adToks":[],"id":29,"parent":30,"nest":0,"file":"/tmp/tmp-3248612-wugHWR9Yr5sL-.R","index":0,"role":"arg-v"}},"info":{"fullRange":[9,11,9,16],"adToks":[],"id":30,"parent":31,"nest":0,"file":"/tmp/tmp-3248612-wugHWR9Yr5sL-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[9,6,9,17],"adToks":[],"id":31,"parent":32,"nest":0,"file":"/tmp/tmp-3248612-wugHWR9Yr5sL-.R","index":1,"role":"bin-r"}},"operator":"<-","lexeme":"<-","info":{"fullRange":[9,1,9,17],"adToks":[],"id":32,"parent":90,"nest":0,"file":"/tmp/tmp-3248612-wugHWR9Yr5sL-.R","index":5,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[10,1,10,5],"lexeme":"print","functionName":{"type":"RSymbol","location":[10,1,10,5],"content":"print","lexeme":"print","info":{"fullRange":[10,1,10,8],"adToks":[],"id":33,"parent":36,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-3248612-wugHWR9Yr5sL-.R"}},"arguments":[{"type":"RArgument","location":[10,7,10,7],"lexeme":"m","value":{"type":"RSymbol","location":[10,7,10,7],"content":"m","lexeme":"m","info":{"fullRange":[10,7,10,7],"adToks":[],"id":34,"parent":35,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-3248612-wugHWR9Yr5sL-.R"}},"info":{"fullRange":[10,7,10,7],"adToks":[],"id":35,"parent":36,"nest":0,"file":"/tmp/tmp-3248612-wugHWR9Yr5sL-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[10,1,10,8],"adToks":[],"id":36,"parent":90,"nest":0,"file":"/tmp/tmp-3248612-wugHWR9Yr5sL-.R","index":6,"role":"el-c"}},{"type":"RBinaryOp","location":[13,35,13,35],"lhs":{"type":"RFunctionCall","named":true,"infixSpecial":true,"lexeme":"data %>%\n\tggplot(aes(x = x, y = y))","location":[12,6,12,8],"functionName":{"type":"RSymbol","location":[12,6,12,8],"lexeme":"%>%","content":"%>%","info":{"id":37,"parent":52,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-3248612-wugHWR9Yr5sL-.R"}},"arguments":[{"type":"RArgument","location":[12,1,12,4],"value":{"type":"RSymbol","location":[12,1,12,4],"content":"data","lexeme":"data","info":{"fullRange":[12,1,12,4],"adToks":[],"id":38,"parent":39,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-3248612-wugHWR9Yr5sL-.R"}},"lexeme":"data","info":{"id":39,"parent":52,"nest":0,"file":"/tmp/tmp-3248612-wugHWR9Yr5sL-.R","index":1,"role":"call-arg"}},{"type":"RArgument","location":[13,9,13,14],"value":{"type":"RFunctionCall","named":true,"location":[13,9,13,14],"lexeme":"ggplot","functionName":{"type":"RSymbol","location":[13,9,13,14],"content":"ggplot","lexeme":"ggplot","info":{"fullRange":[13,9,13,33],"adToks":[],"id":40,"parent":50,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-3248612-wugHWR9Yr5sL-.R"}},"arguments":[{"type":"RArgument","location":[13,16,13,32],"lexeme":"aes(x = x, y = y)","value":{"type":"RFunctionCall","named":true,"location":[13,16,13,18],"lexeme":"aes","functionName":{"type":"RSymbol","location":[13,16,13,18],"content":"aes","lexeme":"aes","info":{"fullRange":[13,16,13,32],"adToks":[],"id":41,"parent":48,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-3248612-wugHWR9Yr5sL-.R"}},"arguments":[{"type":"RArgument","location":[13,20,13,20],"lexeme":"x","name":{"type":"RSymbol","location":[13,20,13,20],"content":"x","lexeme":"x","info":{"fullRange":[13,20,13,20],"adToks":[],"id":42,"parent":44,"role":"arg-n","index":0,"nest":0,"file":"/tmp/tmp-3248612-wugHWR9Yr5sL-.R"}},"value":{"type":"RSymbol","location":[13,24,13,24],"content":"x","lexeme":"x","info":{"fullRange":[13,24,13,24],"adToks":[],"id":43,"parent":44,"role":"arg-v","index":1,"nest":0,"file":"/tmp/tmp-3248612-wugHWR9Yr5sL-.R"}},"info":{"fullRange":[13,20,13,20],"adToks":[],"id":44,"parent":48,"nest":0,"file":"/tmp/tmp-3248612-wugHWR9Yr5sL-.R","index":1,"role":"call-arg"}},{"type":"RArgument","location":[13,27,13,27],"lexeme":"y","name":{"type":"RSymbol","location":[13,27,13,27],"content":"y","lexeme":"y","info":{"fullRange":[13,27,13,27],"adToks":[],"id":45,"parent":47,"role":"arg-n","index":0,"nest":0,"file":"/tmp/tmp-3248612-wugHWR9Yr5sL-.R"}},"value":{"type":"RSymbol","location":[13,31,13,31],"content":"y","lexeme":"y","info":{"fullRange":[13,31,13,31],"adToks":[],"id":46,"parent":47,"role":"arg-v","index":1,"nest":0,"file":"/tmp/tmp-3248612-wugHWR9Yr5sL-.R"}},"info":{"fullRange":[13,27,13,27],"adToks":[],"id":47,"parent":48,"nest":0,"file":"/tmp/tmp-3248612-wugHWR9Yr5sL-.R","index":2,"role":"call-arg"}}],"info":{"fullRange":[13,16,13,32],"adToks":[],"id":48,"parent":49,"nest":0,"file":"/tmp/tmp-3248612-wugHWR9Yr5sL-.R","index":0,"role":"arg-v"}},"info":{"fullRange":[13,16,13,32],"adToks":[],"id":49,"parent":50,"nest":0,"file":"/tmp/tmp-3248612-wugHWR9Yr5sL-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[13,9,13,33],"adToks":[],"id":50,"parent":51,"nest":0,"file":"/tmp/tmp-3248612-wugHWR9Yr5sL-.R","index":0,"role":"arg-v"}},"lexeme":"ggplot","info":{"id":51,"parent":52,"nest":0,"file":"/tmp/tmp-3248612-wugHWR9Yr5sL-.R","index":2,"role":"call-arg"}}],"info":{"adToks":[],"id":52,"parent":55,"nest":0,"file":"/tmp/tmp-3248612-wugHWR9Yr5sL-.R","role":"bin-l"}},"rhs":{"type":"RFunctionCall","named":true,"location":[14,9,14,18],"lexeme":"geom_point","functionName":{"type":"RSymbol","location":[14,9,14,18],"content":"geom_point","lexeme":"geom_point","info":{"fullRange":[14,9,14,20],"adToks":[],"id":53,"parent":54,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-3248612-wugHWR9Yr5sL-.R"}},"arguments":[],"info":{"fullRange":[14,9,14,20],"adToks":[],"id":54,"parent":55,"nest":0,"file":"/tmp/tmp-3248612-wugHWR9Yr5sL-.R","index":1,"role":"bin-r"}},"operator":"+","lexeme":"+","info":{"fullRange":[12,1,14,20],"adToks":[],"id":55,"parent":90,"nest":0,"file":"/tmp/tmp-3248612-wugHWR9Yr5sL-.R","index":7,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[16,1,16,4],"lexeme":"plot","functionName":{"type":"RSymbol","location":[16,1,16,4],"content":"plot","lexeme":"plot","info":{"fullRange":[16,1,16,22],"adToks":[],"id":56,"parent":67,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-3248612-wugHWR9Yr5sL-.R"}},"arguments":[{"type":"RArgument","location":[16,6,16,12],"lexeme":"data2$x","value":{"type":"RAccess","location":[16,11,16,11],"lexeme":"$","accessed":{"t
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
