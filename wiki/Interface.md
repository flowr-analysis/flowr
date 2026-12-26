_<span title="an overview of flowR's interface">Generated</span> from '[wiki-interface.ts](https://github.com/flowr-analysis/flowr/tree/main/src/documentation/wiki-interface.ts "src/documentation/wiki-interface.ts")' on 2026-12-26, 14:27:20 UTC (v2.17.23, R v4.6.2), do not edit directly._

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
Query: linter (10 ms)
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
{"type":"response-file-analysis","format":"json","id":"1","results":{"parse":{"files":[{"parsed":"[1,1,1,6,7,0,\"expr\",false,\"x <- 1\"],[1,1,1,1,1,3,\"SYMBOL\",true,\"x\"],[1,1,1,1,3,7,\"expr\",false,\"x\"],[1,3,1,4,2,7,\"LEFT_ASSIGN\",true,\"<-\"],[1,6,1,6,4,5,\"NUM_CONST\",true,\"1\"],[1,6,1,6,5,7,\"expr\",false,\"1\"],[2,1,2,5,16,0,\"expr\",false,\"x + 1\"],[2,1,2,1,10,12,\"SYMBOL\",true,\"x\"],[2,1,2,1,12,16,\"expr\",false,\"x\"],[2,3,2,3,11,16,\"'+'\",true,\"+\"],[2,5,2,5,13,14,\"NUM_CONST\",true,\"1\"],[2,5,2,5,14,16,\"expr\",false,\"1\"]","filePath":"/tmp/tmp-2256408-t4Rs2ysYiuiE-.R"}],".meta":{}},"normalize":{"ast":{"type":"RProject","files":[{"root":{"type":"RExpressionList","children":[{"type":"RBinaryOp","location":[1,3,1,4],"lhs":{"type":"RSymbol","location":[1,1,1,1],"content":"x","lexeme":"x","info":{"fullRange":[1,1,1,1],"adToks":[],"id":0,"parent":2,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-2256408-t4Rs2ysYiuiE-.R"}},"rhs":{"location":[1,6,1,6],"lexeme":"1","info":{"fullRange":[1,6,1,6],"adToks":[],"id":1,"parent":2,"role":"bin-r","index":1,"nest":0,"file":"/tmp/tmp-2256408-t4Rs2ysYiuiE-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,1,1,6],"adToks":[],"id":2,"parent":6,"nest":0,"file":"/tmp/tmp-2256408-t4Rs2ysYiuiE-.R","index":0,"role":"el-c"}},{"type":"RBinaryOp","location":[2,3,2,3],"lhs":{"type":"RSymbol","location":[2,1,2,1],"content":"x","lexeme":"x","info":{"fullRange":[2,1,2,1],"adToks":[],"id":3,"parent":5,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-2256408-t4Rs2ysYiuiE-.R"}},"rhs":{"location":[2,5,2,5],"lexeme":"1","info":{"fullRange":[2,5,2,5],"adToks":[],"id":4,"parent":5,"role":"bin-r","index":1,"nest":0,"file":"/tmp/tmp-2256408-t4Rs2ysYiuiE-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"operator":"+","lexeme":"+","info":{"fullRange":[2,1,2,5],"adToks":[],"id":5,"parent":6,"nest":0,"file":"/tmp/tmp-2256408-t4Rs2ysYiuiE-.R","index":1,"role":"el-c"}}],"info":{"adToks":[],"id":6,"nest":0,"file":"/tmp/tmp-2256408-t4Rs2ysYiuiE-.R","role":"root","index":0}},"filePath":"/tmp/tmp-2256408-t4Rs2ysYiuiE-.R"}],"info":{"id":7}},".meta":{}},"dataflow":{"unknownReferences":[],"in":[{"nodeId":2,"name":"<-","type":2},{"nodeId":5,"name":"+","type":2}],"out":[{"nodeId":0,"name":"x","type":4,"definedAt":2,"value":[1]}],"environment":{"level":0,"current":{"id":118,"parent":"<BuiltInEnvironment>","memory":[["x",[{"nodeId":0,"name":"x","type":4,"definedAt":2,"value":[1]}]],["#sink:output",[{"nodeId":5,"name":"#sink:output","type":4,"definedAt":5,"cds":[]}]]],"globalEnv":true}},"graph":{"rootVertices":[1,0,2,3,4,5],"vertexInformation":[[1,{"tag":"value","id":1}],[0,{"tag":"vdef","id":0,"source":[1]}],[2,{"tag":"fcall","id":2,"name":"<-","onlyBuiltin":true,"args":[{"nodeId":0,"type":32},{"nodeId":1,"type":32}],"origin":["builtin:assign"]}],[3,{"tag":"use","id":3}],[4,{"tag":"value","id":4}],[5,{"tag":"fcall","id":5,"name":"+","onlyBuiltin":true,"args":[{"nodeId":3,"type":32},{"nodeId":4,"type":32}],"origin":["builtin:d"]}]],"edgeInformation":[[2,[[1,{"types":65}],[0,{"types":72}],["built-in:<-",{"types":5}],[3,{"types":4096}]]],[1,[[0,{"types":4096}]]],[0,[[2,{"types":4098}],[1,{"types":2}]]],[5,[[3,{"types":65}],[4,{"types":65}],["built-in:+",{"types":5}]]],[3,[[0,{"types":1}],[4,{"types":4096}]]],[4,[[5,{"types":4096}]]]],"_unknownSideEffects":[],"_ambientAccess":[[5,{"reads":["#options","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}]]},"entryPoint":2,"cfgEntry":1,"exitPoints":[{"type":0,"nodeId":5}],"hooks":[],".meta":{}}}}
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
{"type":"response-file-analysis","format":"json","id":"1","cfg":{"graph":{"roots":[0,1,2,6,5,7,8,12,11,13,14,15,16,17,18,19,23,25,27,29,30,31],"vtxInfos":[[0,[2,0]],[1,[2,1]],[2,[2,2]],[6,[2,6]],[5,[2,5]],[7,[1,7]],[8,[2,8]],[12,[2,12]],[11,[2,11]],[13,[1,13]],[14,[2,14]],[15,[1,15]],[16,[2,16]],[17,[2,17]],[18,[2,18]],[19,[2,19]],[23,[2,23]],[25,[1,25]],[27,[2,27]],[29,[1,29]],[30,[2,30]],[31,[1,31]]],"bbChildren":[],"edgeInfos":[[2,[[6,{"id":15,"when":true}],[12,{"id":15,"when":false}]]],[0,[[1,0]]],[1,[[2,0]]],[7,[[8,0]]],[6,[[5,0]]],[5,[[7,0]]],[8,[[15,0]]],[15,[[17,0]]],[13,[[14,0]]],[12,[[11,0]]],[11,[[13,0]]],[14,[[15,0]]],[19,[[16,0]]],[18,[[19,0]]],[17,[[18,0]]],[25,[[27,0]]],[23,[[25,0]]],[29,[[30,0]]],[27,[[29,0]]],[30,[[16,0]]],[16,[[31,{"id":31,"when":false}],[23,{"id":31,"when":true}]]]],"mayHaveBasicBlocks":false},"entryPoints":[0],"exitPoints":[31],"returns":[],"breaks":[],"nexts":[]},"results":{"parse":{"files":[{"parsed":"[1,1,1,42,38,0,\"expr\",false,\"if(unknown > 0) { x <- 2 } else { x <- 5 }\"],[1,1,1,2,1,38,\"IF\",true,\"if\"],[1,3,1,3,2,38,\"'('\",true,\"(\"],[1,4,1,14,9,38,\"expr\",false,\"unknown > 0\"],[1,4,1,10,3,5,\"SYMBOL\",true,\"unknown\"],[1,4,1,10,5,9,\"expr\",false,\"unknown\"],[1,12,1,12,4,9,\"GT\",true,\">\"],[1,14,1,14,6,7,\"NUM_CONST\",true,\"0\"],[1,14,1,14,7,9,\"expr\",false,\"0\"],[1,15,1,15,8,38,\"')'\",true,\")\"],[1,17,1,26,22,38,\"expr\",false,\"{ x <- 2 }\"],[1,17,1,17,12,22,\"'{'\",true,\"{\"],[1,19,1,24,19,22,\"expr\",false,\"x <- 2\"],[1,19,1,19,13,15,\"SYMBOL\",true,\"x\"],[1,19,1,19,15,19,\"expr\",false,\"x\"],[1,21,1,22,14,19,\"LEFT_ASSIGN\",true,\"<-\"],[1,24,1,24,16,17,\"NUM_CONST\",true,\"2\"],[1,24,1,24,17,19,\"expr\",false,\"2\"],[1,26,1,26,18,22,\"'}'\",true,\"}\"],[1,28,1,31,23,38,\"ELSE\",true,\"else\"],[1,33,1,42,35,38,\"expr\",false,\"{ x <- 5 }\"],[1,33,1,33,25,35,\"'{'\",true,\"{\"],[1,35,1,40,32,35,\"expr\",false,\"x <- 5\"],[1,35,1,35,26,28,\"SYMBOL\",true,\"x\"],[1,35,1,35,28,32,\"expr\",false,\"x\"],[1,37,1,38,27,32,\"LEFT_ASSIGN\",true,\"<-\"],[1,40,1,40,29,30,\"NUM_CONST\",true,\"5\"],[1,40,1,40,30,32,\"expr\",false,\"5\"],[1,42,1,42,31,35,\"'}'\",true,\"}\"],[2,1,2,36,84,0,\"expr\",false,\"for(i in 1:x) { print(x); print(i) }\"],[2,1,2,3,41,84,\"FOR\",true,\"for\"],[2,4,2,13,53,84,\"forcond\",false,\"(i in 1:x)\"],[2,4,2,4,42,53,\"'('\",true,\"(\"],[2,5,2,5,43,53,\"SYMBOL\",true,\"i\"],[2,7,2,8,44,53,\"IN\",true,\"in\"],[2,10,2,12,51,53,\"expr\",false,\"1:x\"],[2,10,2,10,45,46,\"NUM_CONST\",true,\"1\"],[2,10,2,10,46,51,\"expr\",false,\"1\"],[2,11,2,11,47,51,\"':'\",true,\":\"],[2,12,2,12,48,50,\"SYMBOL\",true,\"x\"],[2,12,2,12,50,51,\"expr\",false,\"x\"],[2,13,2,13,49,53,\"')'\",true,\")\"],[2,15,2,36,81,84,\"expr\",false,\"{ print(x); print(i) }\"],[2,15,2,15,54,81,\"'{'\",true,\"{\"],[2,17,2,24,64,81,\"expr\",false,\"print(x)\"],[2,17,2,21,55,57,\"SYMBOL_FUNCTION_CALL\",true,\"print\"],[2,17,2,21,57,64,\"expr\",false,\"print\"],[2,22,2,22,56,64,\"'('\",true,\"(\"],[2,23,2,23,58,60,\"SYMBOL\",true,\"x\"],[2,23,2,23,60,64,\"expr\",false,\"x\"],[2,24,2,24,59,64,\"')'\",true,\")\"],[2,25,2,25,65,81,\"';'\",true,\";\"],[2,27,2,34,77,81,\"expr\",false,\"print(i)\"],[2,27,2,31,68,70,\"SYMBOL_FUNCTION_CALL\",true,\"print\"],[2,27,2,31,70,77,\"expr\",false,\"print\"],[2,32,2,32,69,77,\"'('\",true,\"(\"],[2,33,2,33,71,73,\"SYMBOL\",true,\"i\"],[2,33,2,33,73,77,\"expr\",false,\"i\"],[2,34,2,34,72,77,\"')'\",true,\")\"],[2,36,2,36,78,81,\"'}'\",true,\"}\"]","filePath":"/tmp/tmp-2256408-vtodQN2xPfRb-.R"}],".meta":{}},"normalize":{"ast":{"type":"RProject","files":[{"root":{"type":"RExpressionList","children":[{"type":"RIfThenElse","condition":{"type":"RBinaryOp","location":[1,12,1,12],"lhs":{"type":"RSymbol","location":[1,4,1,10],"content":"unknown","lexeme":"unknown","info":{"fullRange":[1,4,1,10],"adToks":[],"id":0,"parent":2,"role":"bin-l","index":0,"nest":1,"file":"/tmp/tmp-2256408-vtodQN2xPfRb-.R"}},"rhs":{"location":[1,14,1,14],"lexeme":"0","info":{"fullRange":[1,14,1,14],"adToks":[],"id":1,"parent":2,"role":"bin-r","index":1,"nest":1,"file":"/tmp/tmp-2256408-vtodQN2xPfRb-.R"},"type":"RNumber","content":{"num":0,"complexNumber":false,"markedAsInt":false}},"operator":">","lexeme":">","info":{"fullRange":[1,4,1,14],"adToks":[],"id":2,"parent":15,"nest":1,"file":"/tmp/tmp-2256408-vtodQN2xPfRb-.R","role":"if-c"}},"then":{"type":"RExpressionList","children":[{"type":"RBinaryOp","location":[1,21,1,22],"lhs":{"type":"RSymbol","location":[1,19,1,19],"content":"x","lexeme":"x","info":{"fullRange":[1,19,1,19],"adToks":[],"id":5,"parent":7,"role":"bin-l","index":0,"nest":1,"file":"/tmp/tmp-2256408-vtodQN2xPfRb-.R"}},"rhs":{"location":[1,24,1,24],"lexeme":"2","info":{"fullRange":[1,24,1,24],"adToks":[],"id":6,"parent":7,"role":"bin-r","index":1,"nest":1,"file":"/tmp/tmp-2256408-vtodQN2xPfRb-.R"},"type":"RNumber","content":{"num":2,"complexNumber":false,"markedAsInt":false}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,19,1,24],"adToks":[],"id":7,"parent":8,"nest":1,"file":"/tmp/tmp-2256408-vtodQN2xPfRb-.R","index":0,"role":"el-c"}}],"grouping":[{"type":"RSymbol","location":[1,17,1,17],"content":"{","lexeme":"{","info":{"fullRange":[1,17,1,26],"adToks":[],"id":3,"parent":8,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-2256408-vtodQN2xPfRb-.R"}},{"type":"RSymbol","location":[1,26,1,26],"content":"}","lexeme":"}","info":{"fullRange":[1,17,1,26],"adToks":[],"id":4,"parent":8,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-2256408-vtodQN2xPfRb-.R"}}],"info":{"adToks":[],"id":8,"parent":15,"nest":1,"file":"/tmp/tmp-2256408-vtodQN2xPfRb-.R","index":1,"role":"if-then"}},"location":[1,1,1,2],"lexeme":"if","info":{"fullRange":[1,1,1,42],"adToks":[],"id":15,"parent":32,"nest":1,"file":"/tmp/tmp-2256408-vtodQN2xPfRb-.R","index":0,"role":"el-c"},"otherwise":{"type":"RExpressionList","children":[{"type":"RBinaryOp","location":[1,37,1,38],"lhs":{"type":"RSymbol","location":[1,35,1,35],"content":"x","lexeme":"x","info":{"fullRange":[1,35,1,35],"adToks":[],"id":11,"parent":13,"role":"bin-l","index":0,"nest":1,"file":"/tmp/tmp-2256408-vtodQN2xPfRb-.R"}},"rhs":{"location":[1,40,1,40],"lexeme":"5","info":{"fullRange":[1,40,1,40],"adToks":[],"id":12,"parent":13,"role":"bin-r","index":1,"nest":1,"file":"/tmp/tmp-2256408-vtodQN2xPfRb-.R"},"type":"RNumber","content":{"num":5,"complexNumber":false,"markedAsInt":false}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,35,1,40],"adToks":[],"id":13,"parent":14,"nest":1,"file":"/tmp/tmp-2256408-vtodQN2xPfRb-.R","index":0,"role":"el-c"}}],"grouping":[{"type":"RSymbol","location":[1,33,1,33],"content":"{","lexeme":"{","info":{"fullRange":[1,33,1,42],"adToks":[],"id":9,"parent":14,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-2256408-vtodQN2xPfRb-.R"}},{"type":"RSymbol","location":[1,42,1,42],"content":"}","lexeme":"}","info":{"fullRange":[1,33,1,42],"adToks":[],"id":10,"parent":14,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-2256408-vtodQN2xPfRb-.R"}}],"info":{"adToks":[],"id":14,"parent":15,"nest":1,"file":"/tmp/tmp-2256408-vtodQN2xPfRb-.R","index":2,"role":"if-other"}}},{"type":"RForLoop","variable":{"type":"RSymbol","location":[2,5,2,5],"content":"i","lexeme":"i","info":{"adToks":[],"id":16,"parent":31,"role":"for-var","index":0,"nest":1,"file":"/tmp/tmp-2256408-vtodQN2xPfRb-.R"}},"vector":{"type":"RBinaryOp","location":[2,11,2,11],"lhs":{"location":[2,10,2,10],"lexeme":"1","info":{"fullRange":[2,10,2,10],"adToks":[],"id":17,"parent":19,"role":"bin-l","index":0,"nest":1,"file":"/tmp/tmp-2256408-vtodQN2xPfRb-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"rhs":{"type":"RSymbol","location":[2,12,2,12],"content":"x","lexeme":"x","info":{"fullRange":[2,12,2,12],"adToks":[],"id":18,"parent":19,"role":"bin-r","index":1,"nest":1,"file":"/tmp/tmp-2256408-vtodQN2xPfRb-.R"}},"operator":":","lexeme":":","info":{"fullRange":[2,10,2,12],"adToks":[],"id":19,"parent":31,"nest":1,"file":"/tmp/tmp-2256408-vtodQN2xPfRb-.R","index":1,"role":"for-vec"}},"body":{"type":"RExpressionList","children":[{"type":"RFunctionCall","named":true,"location":[2,17,2,21],"lexeme":"print","functionName":{"type":"RSymbol","location":[2,17,2,21],"content":"print","lexeme":"print","info":{"fullRange":[2,17,2,24],"adToks":[],"id":22,"parent":25,"role":"call-name","index":0,"nest":1,"file":"/tmp/tmp-2256408-vtodQN2xPfRb-.R"}},"arguments":[{"type":"RArgument","location":[2,23,2,23],"lexeme":"x","value":{"type":"RSymbol","location":[2,23,2,23],"content":"x","lexeme":"x","info":{"fullRange":[2,23,2,23],"adToks":[],"id":23,"parent":24,"role":"arg-v","index":0,"nest":1,"file":"/tmp/tmp-2256408-vtodQN2xPfRb-.R"}},"info":{"fullRange":[2,23,2,23],"adToks":[],"id":24,"parent":25,"nest":1,"file":"/tmp/tmp-2256408-vtodQN2xPfRb-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[2,17,2,24],"adToks":[],"id":25,"parent":30,"nest":1,"file":"/tmp/tmp-2256408-vtodQN2xPfRb-.R","index":0,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[2,27,2,31],"lexeme":"print","functionName":{"type":"RSymbol","location":[2,27,2,31],"content":"print","lexeme":"print","info":{"fullRange":[2,27,2,34],"adToks":[],"id":26,"parent":29,"role":"call-name","index":0,"nest":1,"file":"/tmp/tmp-2256408-vtodQN2xPfRb-.R"}},"arguments":[{"type":"RArgument","location":[2,33,2,33],"lexeme":"i","value":{"type":"RSymbol","location":[2,33,2,33],"content":"i","lexeme":"i","info":{"fullRange":[2,33,2,33],"adToks":[],"id":27,"parent":28,"role":"arg-v","index":0,"nest":1,"file":"/tmp/tmp-2256408-vtodQN2xPfRb-.R"}},"info":{"fullRange":[2,33,2,33],"adToks":[],"id":28,"parent":29,"nest":1,"file":"/tmp/tmp-2256408-vtodQN2xPfRb-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[2,27,2,34],"adToks":[],"id":29,"parent":30,"nest":1,"file":"/tmp/tmp-2256408-vtodQN2xPfRb-.R","index":1,"role":"el-c"}}],"grouping":[{"type":"RSymbol","location":[2,15,2,15],"content":"{","lexeme":"{","info":{"fullRange":[2,15,2,36],"adToks":[],"id":20,"parent":30,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-2256408-vtodQN2xPfRb-.R"}},{"type":"RSymbol","location":[2,36,2,36],"content":"}","lexeme":"}","info":{"fullRange":[2,15,2,36],"adToks":[],"id":21,"parent":30,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-2256408-vtodQN2xPfRb-.R"}}],"info":{"adToks":[],"id":30,"parent":31,"nest":1,"file":"/tmp/tmp-2256408-vtodQN2xPfRb-.R","index":2,"role":"for-b"}},"lexeme":"for","info":{"fullRange":[2,1,2,36],"adToks":[],"id":31,"parent":32,"nest":1,"file":"/tmp/tmp-2256408-vtodQN2xPfRb-.R","index":1,"role":"el-c"},"location":[2,1,2,3]}],"info":{"adToks":[],"id":32,"nest":0,"file":"/tmp/tmp-2256408-vtodQN2xPfRb-.R","role":"root","index":0}},"filePath":"/tmp/tmp-2256408-vtodQN2xPfRb-.R"}],"info":{"id":33}},".meta":{}},"dataflow":{"unknownReferences":[],"in":[{"nodeId":15,"name":"if","type":2},{"nodeId":0,"name":"unknown","type":1024},{"nodeId":2,"name":">","type":2},{"nodeId":7,"name":"<-","cds":[{"id":15,"when":true}],"type":2},{"nodeId":8,"name":"{","cds":[{"id":15,"when":true}],"type":2},{"nodeId":13,"name":"<-","cds":[{"id":15,"when":false}],"type":2},{"nodeId":14,"name":"{","cds":[{"id":15,"when":false}],"type":2},{"nodeId":31,"name":"for","type":2},{"nodeId":19,"name":":","type":2},{"nodeId":25,"name":"print","type":2},{"nodeId":29,"name":"print","type":2}],"out":[{"nodeId":5,"name":"x","type":4,"definedAt":7,"cds":[{"id":15,"when":true}],"value":[6]},{"nodeId":11,"name":"x","type":4,"definedAt":13,"cds":[{"id":15,"when":false}],"value":[12]},{"nodeId":16,"name":"i","type":1}],"environment":{"level":0,"current":{"id":148,"parent":"<BuiltInEnvironment>","memory":[["x",[{"nodeId":5,"name":"x","type":4,"definedAt":7,"cds":[{"id":15,"when":true}],"value":[6]},{"nodeId":11,"name":"x","type":4,"definedAt":13,"cds":[{"id":15,"when":false}],"value":[12]}]],["#sink:output",[{"nodeId":15,"name":"#sink:output","type":4,"definedAt":15,"cds":[]},{"nodeId":25,"name":"#sink:output","type":4,"definedAt":25,"cds":[]},{"nodeId":29,"name":"#sink:output","type":4,"definedAt":29,"cds":[]}]],["i",[{"nodeId":16,"name":"i","type":1,"definedAt":31,"value":[19],"iterated":true}]]],"globalEnv":true}},"graph":{"rootVertices":[0,1,2,6,5,7,8,12,11,13,14,15,16,17,18,19,23,25,27,29,30,31],"vertexInformation":[[0,{"tag":"use","id":0}],[1,{"tag":"value","id":1}],[2,{"tag":"fcall","id":2,"name":">","onlyBuiltin":true,"args":[{"nodeId":0,"type":32},{"nodeId":1,"type":32}],"origin":["builtin:d"]}],[6,{"tag":"value","id":6}],[5,{"tag":"vdef","id":5,"cds":[{"id":15,"when":true}],"source":[6]}],[7,{"tag":"fcall","id":7,"name":"<-","onlyBuiltin":true,"cds":[{"id":15,"when":true}],"args":[{"nodeId":5,"type":32},{"nodeId":6,"type":32}],"origin":["builtin:assign"]}],[8,{"tag":"fcall","id":8,"name":"{","onlyBuiltin":true,"cds":[{"id":15,"when":true}],"args":[{"nodeId":7,"type":32}],"origin":["builtin:el"]}],[12,{"tag":"value","id":12}],[11,{"tag":"vdef","id":11,"cds":[{"id":15,"when":false}],"source":[12]}],[13,{"tag":"fcall","id":13,"name":"<-","onlyBuiltin":true,"cds":[{"id":15,"when":false}],"args":[{"nodeId":11,"type":32},{"nodeId":12,"type":32}],"origin":["builtin:assign"]}],[14,{"tag":"fcall","id":14,"name":"{","onlyBuiltin":true,"cds":[{"id":15,"when":false}],"args":[{"nodeId":13,"type":32}],"origin":["builtin:el"]}],[15,{"tag":"fcall","id":15,"name":"if","onlyBuiltin":true,"args":[{"nodeId":2,"type":32},{"nodeId":8,"type":32},{"nodeId":14,"type":32}],"origin":["builtin:ite"]}],[16,{"tag":"vdef","id":16,"source":[19]}],[17,{"tag":"value","id":17}],[18,{"tag":"use","id":18}],[19,{"tag":"fcall","id":19,"name":":","onlyBuiltin":true,"args":[{"nodeId":17,"type":32},{"nodeId":18,"type":32}],"origin":["builtin:d"]}],[23,{"tag":"use","id":23,"cds":[{"id":31,"when":true}]}],[25,{"tag":"fcall","id":25,"name":"print","onlyBuiltin":true,"cds":[{"id":31,"when":true}],"args":[{"nodeId":23,"type":32}],"origin":["builtin:d"]}],[27,{"tag":"use","id":27,"cds":[{"id":31,"when":true}]}],[29,{"tag":"fcall","id":29,"name":"print","onlyBuiltin":true,"cds":[{"id":31,"when":true}],"args":[{"nodeId":27,"type":32}],"origin":["builtin:d"]}],[30,{"tag":"fcall","id":30,"name":"{","onlyBuiltin":true,"cds":[{"id":31,"when":true}],"args":[{"nodeId":25,"type":32},{"nodeId":29,"type":32}],"origin":["builtin:el"]}],[31,{"tag":"fcall","id":31,"name":"for","onlyBuiltin":true,"args":[{"nodeId":16,"type":32},{"nodeId":19,"type":32},{"nodeId":30,"type":32}],"origin":["builtin:fl"]}]],"edgeInformation":[[2,[[0,{"types":65}],[1,{"types":65}],[6,{"types":8192,"cd":{"id":15,"when":true}}],[12,{"types":8192,"cd":{"id":15,"when":false}}],["built-in:>",{"types":5}]]],[0,[[1,{"types":4096}]]],[1,[[2,{"types":4096}]]],[7,[[6,{"types":65}],[5,{"types":72}],["built-in:<-",{"types":5}],[8,{"types":4096}]]],[6,[[5,{"types":4096}]]],[5,[[7,{"types":4098}],[6,{"types":2}]]],[8,[[7,{"types":72}],["built-in:{",{"types":5}],[15,{"types":4096}]]],[15,[[8,{"types":72}],[14,{"types":72}],[2,{"types":65}],["built-in:if",{"types":5}],[17,{"types":4096}]]],[13,[[12,{"types":65}],[11,{"types":72}],["built-in:<-",{"types":5}],[14,{"types":4096}]]],[12,[[11,{"types":4096}]]],[11,[[13,{"types":4098}],[12,{"types":2}]]],[14,[[13,{"types":72}],["built-in:{",{"types":5}],[15,{"types":4096}]]],[19,[[17,{"types":65}],[18,{"types":65}],[16,{"types":4096}],["built-in::",{"types":5}]]],[18,[[5,{"types":1}],[11,{"types":1}],[19,{"types":4096}]]],[17,[[18,{"types":4096}]]],[25,[[23,{"types":73}],["built-in:print",{"types":5}],[27,{"types":4096}]]],[23,[[5,{"types":1}],[11,{"types":1}],[25,{"types":4096}]]],[29,[[27,{"types":73}],["built-in:print",{"types":5}],[30,{"types":4096}]]],[27,[[16,{"types":1}],[29,{"types":4096}]]],[30,[[25,{"types":64}],[29,{"types":72}],["built-in:{",{"types":5}],[16,{"types":4096}]]],[16,[[19,{"types":2}],[31,{"types":8194,"cd":{"id":31,"when":false}}],[23,{"types":8192,"cd":{"id":31,"when":true}}]]],[31,[[16,{"types":64}],[19,{"types":65}],[30,{"types":320}],["built-in:for",{"types":5}]]]],"_unknownSideEffects":[],"_ambientAccess":[[15,{"reads":["#options","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}],[25,{"reads":["#option:digits","#option:width","#option:max.print","#option:digits.secs","#option:useFancyQuotes","#option:scipen","#option:OutDec","#option:*","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}],[29,{"reads":["#options","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}]]},"entryPoint":15,"cfgEntry":0,"exitPoints":[{"type":0,"nodeId":31}],"hooks":[],".meta":{}}}}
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
{"type":"response-file-analysis","format":"compact","id":"1","cfg":"ᯡ࡙䂼ࢀܠ墠⹰ₛ⨢灓䤦栱䀭&℡ᤨ೨‶™堥樲Wؠ㰤䠧〬檧ᅎŢ尵礻ᬅᜲ╌⋈夥峴獊嗳䧊彬⢳ʰfጡ䊐Ōlဢ䲙獑җ㘱瞠傱▊祵ᄨ咸䕍ᖳ䮦嗵㢔ᤉ㛎άᜀג䀢㰠ተ噧0䨫րٔᓺ僪ö⅞ᐭ䬱怫熆㢀⃒*呋བ༲⻱拐挗笧䉬ᙇؠᗢϧ玑ᥙℋ⹌ṧܴ眱䋴  ","results":"ᯡࠣ䄬Ԁ朥ᢠ⹰ڀ■㚑䤦檲ⲐŒ≎ĸó⻀ᬵǸ吠拀ຨ㠠禥Ꮚᐰᨀ㢦瀠‣怫₱⧠ᝪ劭᫺⨡䲂ƴŔƄ¤ȄȠ峀˙憮牲凃㮓✾㸢䉧溔㤦⫋㗈L⨠ጳ౬怪ဣࠠ吡稠䄽ຠበเβ嫹籡㉮唦㴵᱀૦ᗨˈ඲â፼仂⃎晀吮㥳䰚呕睎⽟аⱊᔁ甥⏈兕ਦᬧ䲛敔Ⲱͳ敫玱畖Դ㎿Ⲏ㔊瀍吮❔ٕ垤柺㹃㻲䒦椾†犍倅㦩嬻䛈声←厯⩔ⵖ䏁᭸崹䰸㥍憅䱩玭፿ᯄ偬ₔଠH₶\"晠ȉᘠ᛬φᥒѢዉ棁ଠā䥉䲤෤摂=占i棄磆‡栠┰+癰䃒絎Ӑ⁨⠲捣榈ࣀݒⅢ╲啡e]䨯✨栠௡٠䀰ల懴䂶3昡㩠禉ᔦ娠⭘,㔖ⵄ瘯Ԡ䏶柕渗綄㳖ጻぐᨺ椵䲈߈䢮⦸ㄪΠ䘑矏栯敦⇚Ȕ䲀ᅃ۔⌴溊屣ʊ⡵⣢⥘ખ彬瑞絀ɖ婐㛧㗻朐ᜭૈ䜓䭅㲿ࣻḼǋᇘ⊁劦嫝ᐭ䆠戅ࡑ匍⡼啤౤◍U䒛䋊桲ᄦ採倶牠儨Ĭ堹ʽڬ䎽ᛁ噀㰲ࠜ⋖٭翌㗄ಳᓣⳛᔄ㲿ဴ䋈傴劬偵䪥唣䎷垍ᶾ剽㶥⟁ξ灝ࠨÁ䞨啝柅盝㞱埜䲟⊜⿛甝忏盀eㄵ䦨ଢǄऴ㈴̃灱瑡劒ੌ羬㓠Ǔዢⲻᄄ峏᠅ː匵ዔ厵ૅ൬痎⇑厼ͳᛚ玲䂋儵⹲ڳ毃ዡ尫䮒檂֙瘨ߔ倻煁⤬Ө牲ʫ曅囕纴Å㚹ֱ㯗߼Ǟⶣ屹疔឵燜矒睰⊅嚝⾧珡ነೕЯ䢀嚪ౣ窘ྂ䙱䧢暞೒䑭䵃皚䡢窈඼Ƽà㈤ヂ呎匽沝㒌偓㖍ᛍ౼㷎̙݆䐽咈獭᭤皽㏜珃嶾Y猺烼㹮矻Ⱡ㉝╯࣊粕ⰲ侍敼൸事㷋ⱡ娬䨒㔼瀊⁒亣历䩢㶌潢Ά਻♾࣓ҕ䥂皙ཪ周甠ޝਗ਼Ⴢ憃ջं屿浠à保㓰攲䵤䶣㿘▦⦂ާ੤ઢṨ΢㎖䣦桡䣣೎ᷣ晡૓䒍䭂຅劓榸⪽溑㎚䌈Г璠ⴓ囐⨀竡岫ᭅ喫熑ѫ䦒㍫ᒆ⾒㥤⤡嬡⩊搿帛斋᫋洐ᡸ峸ᨆ⵿ᩡ烧⨶嵮䵢綁䧧塾᥶捱᣶厉⣳曢᡺䭪潕徹⬕඘䶯ጏ癯㋺㡷䙸ػ礊弻䔆婅⌛౭凄夵׿獇㇙ዅ䷲夺Ӻ墺ⓣ䣎⳽㩡హή᫖六竁兔␅เᒤš涠ޒ穖ѳ㹖䔙଒両ℎ㋐䚑刽ᗵ䛷䆹᠑ł䈤㍅⛑⺤⁺৖婯瘜碋纬搽E榠㕳ⴭ䍆㸢婐஠》橶䠝彨䢕儠לீ㈶㮙ᓔ&瘰㬬岪ˉᚲ壨ⴠ䌨傊㇑Ĺ䗉䄱䎀倶△ᐠ缠⧰࠴➞๾姅᱖ডᘹᖂѱ䡲͂㑰檚◔ὧ䃘Ƞ/慐⡏ɮ᮲ⵁغɶ湩ັᤨ㒨ς᛻䓰រ䁃嫄ᐢᨸѪ̮瑮晡䈦Ѡݒ矎ʈ窭぀䆪㐳ȱࣁ⪯䅒䒓ᙆ䎒Òᨻڠ戡⛺ᘈᖲ悘⑳剳䢮ᝀnᴧᩒㆩ栃Pஉ㤻ɀ䩤〾傪∦ၵᛴ䭥ȗ䆳ᚪ㧽Ģ唧節瀂⎚䳐䬴楚ዉⅈᴔ⎈౱䟿঩ლ䣑⬳ž⺠๜cడ找୩㾨棎Ԃ䪡⁌ձⅎBʂ䉉枼櫆⓴佩㾊璾Ẳ瀳䖛ő怠ə⑥㏄渇⣯䲶ᇢג䪍湭ë䶈䅹ȶⳇ㙃⊥愬呐塸烆ƅࡉ䀨⫂䂭̘Ⱂ⯬呔ᄍ妢¡嶨洪䡢吢䊩ڠ撲憶Łᘺ桄ᥩᬤ䊛㙳㊩㙀䋩¶ɸ⿩≠㐨繿擟⠤̊来癈▜⑩嚥èu䷘呑ᜢ峫Ⓞ姦䥾佊惈䮜╵喞勍⠦拠ፀ+旕敺嗝䛣ᖨ桇啱奷冊旬㫜ƕ据瘅楤᪲剉⁓⦒樆⨃娨ʼⰠ旜ᄠ㺧¬ぴ⤨咮ᣉ䊪昙䘽ᖎ䉈䃅ʍ౥ං圲䙲㪰ݵ䭻Ԫ妫ᶸ䭕⟓㕱ሊ䘠᫷⍍䱲㗞廤㗝ᕠ᯴畨ϖ枌卷⢾癅ီ巍敢䄧␣ⵥ㈅ⴉS⺕Ⱐ෴䈊⇽㩻⟶⭿喎寉滀歅價◵忈〢↨ᶴ䭤䏺ヌ剶Ⳅ㠡၇啩峅Ǚ⪓䌴ㄲÉ䁁⣭䔸⣔᫻䃇᫅‶୼吲侍㥨⺥籱䔨嶈䣑嬑⻕䆖ᜂ磎眐⩵ᕬค喚ᇖ䰉ㆷჼ䫒筌犽圅ⳍ癠㚺⿔⩀策╾㗡冋√湃૾嵵做ホ殮㒗疚┱澊἞棕䗼崡侊緓⋟➕杷吾撸漕Ჽ㏺⌷匠懌䁃㶆浝処䠎䂌噭㙒Љ弛᧋䛞㝗繵㯡灉ᛣⱣ⅚㗂㣇ҏ朻⺓᭹Ϝ宎䧿ὣ㥒ᐆ凋憝䕂睷⌋傉欍愙橳䮁檹㽇窛㮚ᯱ睤䷉翍Ỡ䝝ᣎ⌡介㟞穄ሗὩ㇞䠈榿氝PỠ㨧亜܌࣭ណⵀ朼෫↰⬃0模ᆚژ揬幷䳀沾⇚ⵣ屟֨岪憍੢睌ࣾ滥䤽ኺ峝烷䱒զᆡ᪹⮓棧ឍ࿆㇏㐅ݗ殃㜡拆ޘ珯礆流炸漋棵煐㵃噚㊏朂砼ޘ坉巋⻝ᣋ睵収䱛斃ᚈ⢌䍩䱱旸妸滓ӷ㍉嶛຃䙼粍崌ฝ簒☸尳ᢘன㒗ʔᚐ挾勧㕣燺ζ㷍⺕፜獤ڟᙪ恈猃ჺ甊⏇ⱋ䫛巺ㄶ⏙໑竎爉䱉絀㖧橬⟴玍㨚ړ埍‖⌯⿑堼⁑⵴὿ᰎ㾻㋘୶捳囮റ盾戀彣籐䉞瓮➌䟮泮⼕滽洹㋖ⲛ怄捜嫧⧂俍歔樏浍翽⸞㡫亓危㉎巚ີ㹬䈍㑃笵⦢奧䵑᠈箿ᘝ⺑盎䏪䨳喿䛻ᩭ㊛歮㨗征㚽禎䂉㘷嚞毺橃ດ䭧ឿ揀လ濔䰂疵睝侬嶷ⳙ᠐箶㌘儅礕䗲廷䑽標㫏⫘潁総㬉堕旎彵Ꮥ䧙⫎壗矓潴瘗➛୦搞⢠ű⛦㛳炗ⵛ叡ۧ㎗ᑈ㷯晾煥烠眞率㇉ϸ智畡൉固䙎ᒯϺ᣹眑玛⊘㻷综㒗Ἳ䁐ể瑿ᡘ嗦㻜狀䁻㏪⺙㝏Ἒ㝠纈爽㡚㇠縺犏ᕈ৪᪶㖭㮚፾曤ྟù㻬䇀঵ℚ偸㺜犀多ᝢ㹞ᇯᴤ埡䅈ເ屚桙ᘰ獫ԉ૽㺈災᜛◥㪆ྫܥ૰综૰涤ᗰᨷ珧ᵸ潮窚熅ḙ෣囯獗㝹忲仲ಣ㷘偧皫㞰䚚௲Ļ㔗☸盺Ǟ瑠刃恜媁㕛⛛燳Ƒࢯ㍉灉癏㘅⹲⑄ᅖ疓Ӌ䡎乎焿ત桑懩㒳⑚᧷∕࿰嗋㟺慀Ï㎥信戛噟⼧江䆷烠撉䪨亂േでᏲ冱࠿㿸糠廪ࡿݥ柲㸦຿㚦婃ᆋਫᛤ勸⻋猷ඦ㵫⑌৿ഋّ⹼స卤湕慹࠰䡛⿹嚦炟㇛㝴漆琣ᥥ晐㙿焻✂䡄T䐠寨㹢ም烀浤⁅۩ళⰦ盠☨૖ᩧ၏ㆎའ改う癔え璛灘儩睇द䉖↉皨攥婟㇀璈殈癅ㆬ௄榙㩅✌ঐ疛乁䦧合䎛Ṍ㈆㘰哤泼ⅽ狗㽸⩚乵ர䆉ᙁ们䷄熛噝Ⅽ员冧珵ছॴ䇦祓⥇൐漘㟢熶඀燇毳䅕矴揦೰⨎࡫᯦濣爏匘樈繈ሟ઴淙桪牀ૄ糄楑⪑౤塋ᅔᨐ吗ه㕐ູฯφїᅈ㟨緹ै冤ൈ奅⑚⥒൯ᑦ͎ौ䷴絇湛㇧ৰ仆汑㺆䧿⽥嗪楜䵌凧歄ㇸ䧨䓧⍭庂䦸埆篲䨙亗ㆊᕆᨓ癌礘䋣ⅳ牘䭥ᕒ姐珴厇ᩘ憇獘癸歛凷೔綥湙㼜䰀宄㱇⹾য়ྤ嵑绿ࠨ濦ⷩỾ䢣၆ᤧ縴䤠!瑁ᘈ㧖䊕⋠᡹ᐩښ⍑⸹翪拊≃ᬹቷ䙮ዣ枩ᓫ冺㎃恡ᙒၶ㏪ኾ奨ڀ牧ᳮ昨檝Ζᘥ㇬岗⌋᪞ⲑ湯˗ᣎ冨⚘捻橁滬矌掏ፉ֭䉰犴ᑹ⫭⩤珵ᎉ♬慱㵘僙↑乩䍊櫙丑䊹㱍៙淮婳㍵扥緯媚Њ沙瞩㺿䊿氚䂭㿏㎟枎㽬繼剐坞毕Ŧ೐朡䱨㚨ઠ寺Ϯ㞵淀偩哨㇚㌰妹漑↜抁፱ᗓ咋዇ᓙ⵭ᥠ䰇᫮亪塧ᎍᱶ䛭湫㍈儅䓨癨䎩懾मⅠ᎓ᚥǨ⢒搘埁׫⩪ጷᮥ姯憀䩂婵㹉⺔䯮ᆁ䥏㊘尲媮㥏䖂䭻᳅⯵⦃ⷴ嫶侯碖䫏ᣥ弗幸ĿᎹ䩀Iઊ澺琯昆ㆂ䆴䍟杹⋪䤴ˈ枹㻪嵱㭄柍䘪分猘ᒲ⤪幵䫞禞㪲㾷Ს㥮⃲ᖱ⬐嗒⩋ःડ䔫䗊皱̖曱ⵋ抲᫲ٍ㖪䐇䋱晵㲓㼉᲼ᓵ㍝洴ጒា㑼䚹岺硕㉋暺䛏囥㓍ࣽ䜌㬍ㇲ橼璭ᐭ⭪〇磬啑㐝㺽ⰶᘙ㾫⭲᳠ᗍ⮊発䃓孱㜲礲狸᜽⮴ᦿ敩☖㠺೺ૢ咶㞒≾᜘㕵⩫䑿役ᗥ⻜㉸䫢㝅》匰拝ᑲ㑻徶拐㖁㕣᭽۾✥㚜烸ી喵㑪叇⫕晕㘊㘿䛒ᔬ⊪伳竣敚㔓⓺瓡味㬓撹᫑呭⭔‥᪺⋭★厉Ӛ㜙㽻೰䓀ᓓ⒒泶媽嚛㇫戋曃哧䁺Ṵᚻ撫❊䭳㫇嗽☺䣾⬐㝝カ兾眎✃⧣磵⋨ᓗ䑲嶲➍㕳㣛瓰以ػⱊ睲㚾៩⛺㋵㛪睫⶝盱ኬ㕼㎳紺監ߝ㗛嵹烾咳㿊绾⚽ᙳ㴋哶ࣣᘋ㬋繿ԗ㭇ㅃ弊曻ះ⎻夷嫇ᔓ✣ҿ曘砷〻㫲⺰㑯₫ܾ㛧哷㢛໾㒥㗸㜂浲嚶畅⚪᷷⋎璅ℛ㷿໳皣㫚䛽⳶㚻㫊嗰⫹㘫䕻叺㣹皺␦௾笅疶㨧櫺礂㔛㮛枾瓫暚⟛穹⊏碢㑂敂ప䥴䨠㕈暓ࡔ䫤ⵍ䩂ₔ俴ぃ榘̵䂄ᡎ扁ຬ善Ⓤ३壈ᶈ坧ᦊ桌墥⤦ㄱ䦬儠橜᭛ઌ䙄㭄ᅎ␌廥݂䬻䦼䌄㫏㇛䩺Ȅ倫ᾇ䣪䙛澵ҳ琶ⴛȄ曙磇⎃㟷䈐ᗀ㷓姲绷ᘇ㸛⾉猁㔣㰚拹㛟眑㜧㿱ۚ痝⇚㣼圵瘄悻᧱囘ဝ⟓ⱕ绞盀悛桔ἆүⓋ䉼峔侄缋揳Ỵ㟵❇仱檨ཋ㧚絑盨䶛⺦܋盦ྞ妧㩹⨀盳㿳㥳ओ畠㌛ᙲ⪩禤抚そ朄攇ヂ❸ᛯ癭㿓◰ਅ➄耛揺槺矎㻛⫺檡䱜⣆毸续㟱ㄦ䥕⦴ဘ洧慐⋦予⨇ᥝ㨀ර⏇䑕榧㟯⎓௺⋨ෛ㼇彲ᧂ㚏㺧砃庫攭▦䡖憫ぞ㎧䝒i孧⠢୲䨞盛䥚歲ভ係㮋矲碽䰽⾆灿交丷⡛⡽⦿䶄盚史榠堜沦䑻֦敗デࣞ㼺༪㊃᷾䪩┷㥇峒㌜園琶ᬽ䈆䲥␶ൟ新嚔涕嵛㨆唬燚՘擩⼴礶堆᧿ֳ㌶Ǵ㦿╡䣫桰僪Ɀ㪶埵㋴皌狻孕̇痽侺煐䌖ⵚ柪坳施⻈㌇ヸᗖ伪漆⻿׀⽰擇せᘘ࿪扗䱽禵⼮⵷㫚仭⸰恷⬴ᗐ⳵⃶⚾䜁奛㩪⧘秊຺橶᧓欏ެ憦溵᧌ⳬ朷Ⅎຢ⶧•ⓛລ亼煛Ờ朏⿌羌瓞曆歪灗㭓র漲ㄆ㫼㧟ಹ♖ശἘ汶煗僜䷶沝⼺柒秧ᗜ愦૙旨漹⽋ח巎ᕣ㒚嫑㚤泼潷ڶኲ෶橪壶㷪ฒ㵗四⇴ⶖ紷ፚ綉倏㐆獒疽濚療哓ᷕ侹ⵛ慐ฝ垀㡗㧱嶯疎殷秒䏃渒櫗䃕縕⿫㑶䫾ᖶ湋⵺᧓ᗮ枆总䒐緗ⱊ㶫杝網濞泗嫝␂洀梦⣸㗈⿶猺璟榦ὖ㌖け涳敡獪໗廠瞆㛽汜Ӟ斢⺋㎋爒⳴揶⭕疬ẍ⿶ų䏇盎缯策斲䒒歮岘娅唠笪ᥝᚷ汎㚮ᑚ䶫ⶡ玺淲䫱⛾睗奼嗇漑看⊜⫠ⱺ篮⊜㚿濄䛗昳槦漡恏ₘ厺ཉ濋傓淸Ḗ縯૘ḙ仚淮旼⍀䱄⋮㟰巛畎斮⯜旕氱緫懙揜浦瞗䦟巉㞶掫粝ᏺ曩戇犒㽆Ἤ硏㽶⧍㒜糏寜㎾⻊柮啿ఋ㘾撏櫔ᰝⱢ牮珶᮸〙秖ઓᯄⷭ璇႗㖬ⵐ瓏᪝狠┉缶窚糑洘湚綖⏠䷁硇㏙䏋Ọ⛯兟㏶⿤槮ᆙ㫧浌瞏Ẑ㷊ᾱ暮䵶惓忩慫ព渐ố畋஗㶷ἕ瘿甃ఒ痥箪䵘䛄彃瑮ῖ䯣延獎䂕䠓測斾埓㗻嶾㣎ế涤὚籃䢗߿栝绎᭸殼⥀㬯䯛䐜⒕懯ᄚ⒡泍橏䌛௸湱窿焒䮳漄狶₝ᰐ໭戛埐尗䰳稏ᆚ⎾ḯ≻ჾ杲求歾粗寁἞滻ნ㯠ᱭ泶䠆䷜忖掛ᷗ㮸ἓ泏矒篜⾭㢖岎່疘璶䚚堗ᶹ㖇挛痆彫痏㌘㪥㶦樾㶕㞿巋沾ᬘ䠇㿋猧㬖䟂䲡猾䜕㮳㺴歗敝漅㲱磞┛㠜෈⊾গ撪纷櫟昜崔巃⦾㼟䧟㸥恟悐⯍电翺᪝ޣឝ碾㖚倓ῇ瑇ᨕ妹㻹総愖缜絋羿⺙᷂涷羏ΐ➽㲽甖ⴐ㟵瓹朖㧘⾸㾑毞畗㟾緞犾伜᮫廔秛潯ҽഖ᫷卧粒瑗䮲沛⼂䗐㻼祏汕㰜䏓槢ᶘ糽ܑ床┛⸂侾ጆ⣲潛ⓝ决濻ἣ紐痠䈾ᐙ仆㾱ế碏潳ᘜ唔R徕䔜痏䝎笚怵㗜ǭ科櫿ዼሒ៽㼣㗟爏䀶皸眄}纔筃⠛⟝⑖埫ᝈϮ眀㿂ຘ℈䁤晜秡攗׵Ⱀ仧絳Ḃᆠ倾䭚砏痞纀祰Ჟ⧵ॖⷣ影̞ベ卾嘥ࠎ悊ṝ੯櫯㿝洑㿬澐巿煙䠚痘܊綣庢㠠᱇⸝䐖忴¥ʮ牰㼞፺吵ᯓ缙㤧拇࢝㨬㷥㽷巃瘏ᮦ໣㌭⥍␪᢬䉃⭩扗ᑓ⊃හ㐉᷄㐳撌ᤪ摭ቭ䥒ઠ†}⍸ࠢ䂨ფ洹ࡪㅒ搭ሸ揰䦬ᭂ稼捽䣌㓔Ą廢㑧㇍撮᭼䋐編⥇㣩爣ᶠዋ䌞ጦ࠾つ座ㆇ掯᭽ᐭ㽴ᮛμ瓗䐞櫙了悂䳉㮗楝㊢恑灎弬䏨ඟ䎮妹ᰰ恸䅎ڭ旗㏣戭㱄㼣峠࣫䈡ᔤᰅᾦ♡㥗旀癢䠭潥ß䌏ᓋ䡾簥欆っ⸹碰Ὣ୼朩查䭛͗ヤ㺡箥ı⺻䅑ދ江ܣ笖䁋炲⍢玵堁眛倊࢓省Ե⟿㛼䤐㉝㆘䐄ग䥁Y㰼枼ᇞّ捈暣琓⋭✧崽㕠⃁儊搌▢㼃娌ᲀ樽叐Ͽࢽ紩౽乒㙤氹㢁໽㩲ቀ䁂㒨⏮⃐⍋ㅨ⛞晥吺摿ƹ堨ᾯ㑜Å୬ჸ䉂௣ᇾॺࠁ珌䅌٢ᢰ砢䧕⑆⣯䎾㉳䭁䋛ᔻ淊兖䔿⛟᷃ⅵ扝قɲᓐ㫮欧᳏៕Ƿܚᶨ挢䀓䛨⢹̹ଐ㸁☈夸䲞繟Ѵ旨啂᠐٘⤞⌟砏䀦ឧᴺᒚⰬ筢ᬸ搣熮㙒欥⎳ࡿ啑ዛ匱沇紊䓧湖㝢㬫ዹὦΓ੤䤁ɤ丶ₙ充䔿斐䕂䮫屟マ⍅咬✞ụ旀汯䄩䝮ူ䮜㺮ђ壠⍏瘿䐱⽛尾౼⅗䑄Ṉ䲃䨮䩃烎ɝ੤ㅱ啛涂咒终ւ᫗㽽䭕ᡏᣝ掭࡜⫡爤ⴻ঵儥碆᠈䕌垯癊玂ፒ璌⸶珘怱偫燾䞻慸刳冔๘笭Ⳃਥ䱑స䔲x凴䎩Ⲱ矝椗᫢瞙⊳ੜ䮾ᴧွ䖽ǫ䕧懈嬃悴緧Ì揉৬㑾㱧㠋▩凭㦺ᨈ卌ᜭ態垜Ꮿూ⓮㉆䄿㑽繬䕖憯␳೒ࡵ礚᏿ಂ⛾❤墳籤ᇗ䗶ᗤ厥抖䙌㣰ጿࢢ◑䄙䒽傗㚲☓椀時䢖㥇ࣕደ䩔㍩䱅ଽ䊑燖ھᑧĲᾨ奐㞎፼䴻䫩泙⢻㉰化◱ᐰ噳ㅮ禷䣠掛ನ䀞癅缹扢᫱ߛ毤而ᐔग़㾁ኘ়㑉ᑤⒶ䑴䥱♧浇Ჲ㈱㹣㣼͛盼㹉左ኼₒ⥀笶ᐻ㩲硭ῤ㓻≴䣻忞ߋᢰ⩣煽⑂᭟⺲敫揱擪勗ജ➉怛檻媉৕╵⤈淕浬⡒⢦泠䪌㷱情栋ᱲ凐◆ἤ䚃ح橕᎝⋬督䍩䗅☈㲉槄䚶Ṩ晳䙮敋磑ᤉഒ㈁篤ᮁ≸噢❱၉㟣ī㿲瓜ϊ䵇怑⃦⍂౹㈼═ဤ歲䁭㵂⣮単๊⠉佧₳䡤⨁稳捄壳⮨䵆㕉厴䳜┩䎤ᚰⱶ䧇ףᅠ峜➯ⵖ䃭剏௴㈉篇␹䙫櫀ᨥḔ球ⶪፓ䤉Ꮅ倔⛉㯧渌౻঩㥕ᝬ瞳↭࿴㤑粁ച㊩ᭇ妵ɿ楐⟽栬穃枩ͅಣ䋳盞徑ᢅゴ㲊榶䘹ᇔ炢䛪ᅕⳡ⎉䨟䘱ᲇ椇䙩⥼榽ᘷㅓ䣪啚瓒ፄৌ㹙ध玷㙴ᄮ枮ᬨ砲泭歄ᔏ㑝䴯佡粦撰ᚔ檱欫ᒀ塒拨݇欬Ꭳ䥪㑙㭙嚱ຂ奱撹ᴻᦳ㾯剋擿ᴮ䶆◹⬅夶汻㺦撯ၻ㥓䵬淠⤓፱䦊㛹⣧¿牫刅斝᭜扂⼴獕कᷝ䱖㟹洅➁ځ兰晫ᓔ䭅ℓ╜Უ䲱䩾⿹㈅䔅㙢㦅敇ᝇઓ⻫奝崧ቊ䫮⬉徹㞾广㆑期᡼穓೯ந歒犽䷦㯉粅ᓍ⺍圇旡ᦜ勒栭羸僾೪ఱ勁⚲䒆椶Ҍ⊈䅐䍣㉖㑈㉥෦ॱ䯁灪稿儠戓ጬᓒբ洬‽䋩䊌㖔ځ䬸堭ㆠ⑫ܼ䴃⫢❀㣣ョ䣝ԑ䬡䔘䖲噿渦䖫格瞓␩݆Ⲽ᏷㐾⇡戅㾻ຆ祗♇᷌爒❪≗༬爭䩶㦙♇犾嗛䧯❠偣ླ䗫祔岠劮䱧䔙ㆩ侸ᩥ秣╧ᶜ搫⩬棝┍લ䨎㦉哅䎰㊛秶䑠婬䏢Ḫ㱑̝剱盦⫥‵枳ᙢ祢ܓᴼ䵭嶬但˛匀⢾⍹☑犲窒ղ㠩፜䅫Ŏ典ጐ劦䲪㱅ᗥ甅呪䕚䚸凂帒婊睎ዽ஛俱㘙撶ᴉຉ╮ᒷ慬噪Ṭí㳭㏦砑㐊᬴䁾撛།䚟᎜浬㥬十媊㈧瞡㰱眵䠂䅿䗍ផỀ䅓㽯畅ᢠ㈷ਦ⟹䑆≿癶绑ᝣᥒ䉪緬ῠ㲴䪬䱙㰅瀇ܲ㥴禙ᖌ唣໫╭Ü哬珡⽩⨥ଵめ㚔犷ᔮჲ浴潩㍍椔䎠⨩㷹⺇㩳暍憤ᕞ⩛㛂従㝆Ჱ䭰侺∙皓Ȍ繪樝旟ᝒ儒୎೒動㎋௉㋥㡵娂ቾ妀ᓂ夂䩒ᕎ૓દ卍䷉㍅⟆³扳╾祪ᾲ䏫⧩⥬䫼૝䬩㓅ࢵ兵ঈ救ឬ怒兂㩭壜烙㉡⨅㣥㹵๳㩱㥪坌喬囓⋋硜⫢㍅⢑ⓥ⎶敼啹奴斂偘䮫䀨㍍⫞᏾䦳䯵㥦窺ቭ㨄嚤史凊絍ɡⓚ⪴䢅㓩༆繱㖃稑ᒒ墲坋㍌⯷䫻䌶⿠㫑爄ㆼ඙ॺ圽 䓋䣏竉櫨䪣⾕⑕㎵ㅷ婤㔱䖘寜卒⁨Ὅ̄珕⥅⏅㵴䉷䆁啴喜劊俫ძ糈媠⩫⨥㽩䌶䅿᥵㘜嗴嬊綋巌㛞᪾劈䶍㴉瀶关ᩮ㧑昇ᶲ䄋瓬㕘㬕Ⱈ䳵㔕䰶㫍䆘䥽ᛆ奪䆢᧊㹣瞌欬獱㷙♷䖺敺ቲ曣ᎊ籓狪ᣆ炫嗋⫌⟞猶玿繳㔡ᑂ嚼剋៊䫀᫮橭䠵㜉玄ᕱ㥻嘋៴呚孳⿍䛜䎛䮻⨕㨅擷畾禞؁ᙎ厚渓䳋ٽҩ䫍⢩媅Ⓑ㝰畲ට棁冲爋ߋⳚ沸⭝ⲃ✦皴䌌⥥廨㓪屦峊ʗᇜᬈ⩵⪭⒑ጆ湶ᵶญ⣖帚塳ఐ募⃣痉ⱅ䡹䕆䃻䶈稙哎塺孋֬˘⛒此棍ㇵ㷷ᵹ֊喯嚘ᬪ抻孏᧞㴝㈮⺵さ䵔᭿㶊教ᙦ叜洺㇌ዚ擁ጾ⫡▭ᰶ杰㕺㔫哥ᄪ殻短⻃暸ᬔ⮣㙹崙䬶㲕痮Ҙ卲刊咉૜᜘⭂橉㩍䘆拴⎊禒㕴噦䤳櫨◆✈橚䲖㓭໗ᣱ晬痟嗮塶䀻෯⁅峧ᮖ࿽▊㧅磱ᙥⵯ曲⌜䢻ᶑ滒嬕ᬢ歑⻕奕羶硴涂噆冚綪ㆌᇄ櫎歺澵ふ̅⹼ஃ☉㙭媚発忍旇立ᬟ⧓㒊⹖᫼嵹⸎㝡埖噅᳎˛䫟ᯤ湡宭⛕䛲ஜ䶻៕傫㊻玓竑皮殾澫㤕䓕ⅴ殓⵨ᔝ媢䷻廋巂暡吆桋䀕孖ù᫑ׅࠐ湰正䉐僚儖䦊࿳寄庰᡾ň慪ᥔ丩❣ᩅ㹣䋹䣘⨸ㆄ㴹䗸ㆬ嵢ᖸ淒ⳣ扏䱘⋠䧖ᆱ⯁䏰摰其慪ᛗᨬ捊⌖䓁ᓈᭃច㾍碕㝴㭸䴬⒵媌咢䋍ේ盟媕⯧ⷕʔ˷殒⶗秘嘖祛ᯩ峙北毑梵圽ᯚ⳿ᱸ㻀砉⸮皃ᄋ೎㭕欤桛⟭➕ᇲ睲畡㐹埆䛪⋐织滷䷚楉⁝⊗竵㮋ग़㑝ᜎ䕛授዗眈稳⽝㺽垶㶾掜畫㠓ῲ姚ᮍ嗫㛍娘法㓱⅗⫰ㆎ㵔࠙媖毚⒏⇎竬ᯝ檽╭䬕哱፦䷕瑀彾篺㣉ㅚ猛㎬榉⢵ⳗ䯰䁣ᷠ瑍峮塛䖈។圔窡甓⎕潔ᇾ⵼編畊椞寛椎ោ笖端⪙⯍粔竴箊ᵏ㐭叺噉杍槌ầ毞梻㪽㌗埾庫斓䗜墾䎒Ѝɶ䫡䰉⽗⽕ࡖ㮱侎淥埻婺䠛㺊翟Ỵ㩽⣛⡝童䋾㾄疥᝵嫆崧ඊ䂎庰窈泛⾝搕೹ཧ楔瓯槶寒ᠿ絇弌ذ䢟㺣炆磶Ὦ浐瑰㜮唧་柼壇ጷ桝ㄣЬྰƄ溍ᔁ凞堦嘈⿆廆ݮⶠ汕䜔䣼澁䵞ᚿ唾欧ᒕ䟊缎笋䯨⵱旖㍴ό浄శ噡檧毌傓㫛⬱淀杣怕៸惦ᴾ喃圁瘺ሽ泓䆸䝀ṇ㘍浔࿹⎔ϴ㛅奮爦睎⒂ᚹ孄ᶃ㽍弖᛻㍪㷻♈㤦祻℺柁滨䝟滰撹ԯ仳繾⎕瘵ᚰ䦧⤼⋏㋡˗楧㮣ⲯ牚❾ᔸ堈ㄾ䛋∽₝䇳猆槟⦽┖ފ杸㫠㐰㎺儦⺊ҍ暰䞍涟㱃砖㑗⭧秝㛤㟁剺हេ罩投䤐羡籗孽⾆⏛瞢១慧嘾潑⫔宪ᥓ⶝斮䥵ᄍ㧙َᖜ嵧⋬ᲊ༃䚌啘絣ࢮ櫸䚊┭㛇塾琊ⶊ䲕㻀ݟ⺃䩍猭䙓羇掟อ娺䎚⎉Ꮯ缜⮹䮏㓃槕槸ޜ㵸࿷ᰁ渦侰㧄ܕ嬢᳗⳵殕ᩒ㤅⵳ᝯ卒䴦ᴻⓋ凟簂ᠠ淍䙮滹潱᎞瞠㡮奇眽ᇒ䧼䚑ᯏ⡣本䑗൰П㘲㭖硆⧍心㇤ᴥ琄硒刔Îᾆ㶳瞇嵡洛ኸ択刎䛩涸烣ㄯS䮈͊䱸㷞屺弾㩇熺㌯活䲽禭彸夞Ꮇ皓櫩䲧沾͋ㇸ籐ࠨ督䷕ⷲ数厨䲪㘆壇ފ梞國䟅ᮨ漃㥭煐哬㷆༛圑翛ᘿ⪊妼䟽椛㜵縬寿⓪ͦ䱆㲨垧Ⴘ糚ਙف梈璣᠔ୖ罱㍙璶㖑䐧⎼窆ㆬ᫝澬洣ଗॕ愖ㅜฏ帹癋㴼࢏સ栈浛喓偯❶㓻ිໆ㠁圭ᑧᒣ亡಴䝁㧄㺗⡹楊帔᠔䣢狚噅㹪⻘綔⃱䗰ⴻ౫凞䜜ᔫᮂᓢ≈毌⊩஌㚱▁Ε᲎墋䚻Ҙ榹䷧妸ગᨈ㮥ᶧⰪ杬⹖䓸ᖅ䱎㍉斆ؿ璉爋દᷣ⒃㟦㩑ᤈ㎎⒏ᭉ䆦窻潗挀➛᭼珣䰯ፓ焐ᥐ俈忩劧皹⢟וܨ嶈申ೇ兖⌆Ꭻ䴷啥甒㖸矄Ʈݗ泼敩淯㹖拯⍚䰾㋅分ᦊᕘ䫓枕⣜櫃⯬綶䳺焣ᛜ䡡焛ᰒᲂ㦢᠇扂淃८䭟ᳲ䬴⿘帉甶ᗭ农凔䟔壨禫牬恙壛௾云㉚缒栌旍䆷䠛ᠲ篣⡬ࡲጘං⹔㞥纆Ṹ来৒␄嵂濫ཬ˔峪絋俉㠉䁚Ƹ㚕⦯䛂壴窃ᕏ拘㳩紦䱑坵䅇䜑Ⲛ旦㯊ᯟ㜶乮এ䃳䮛೙だ礆ᘬ二爉晽ᶼ慫૎慑ⴀ⯫䴚㈩婶癈牑娀朣殊渍㛮⍚矇㍮එ㌁岆畾᪀㗐❊Ḻ盫懯ⵕ䳨絙侍厎慷剼禖◲嘵便ㄋⱏ⓿僰⮊ⳅ㼁嶇殼ڄ䧏䶻ᡐ瞓砮㫒㌗⬫ฺ㟵徇ᵋⲄ㗫⟔燜炶⳶癔玞揨◢㴞糶䕸㋸ㆹ究彊浳牌㛚ླྀᭌౣ㊱塷䌿⒉䗍杆Ḁ惫䷌櫙⌉䬬仓㙱獇⚼㶛ง埒夼翫㳍曜㡯毥⾼㸅毇㹿厖ⷻ䛝᫺硋␆ٞ朝஼浪㫵䮇簌㢄済東嶬紻ᆍᥔ唘宙㕝㊹嶷磾沓ؒ枍ᤚ祣⿏Ä䓬䬺ೋ㭭漊䶸㎓ⷆ㟕弦糫క磚磣淭⼧㷭䬷䂫玌ᶡ㘲寃ⳫƮ動ܟ௲຅㑙瓗⽾Ε昘⟼屶檻穌槙㤊氊湵㣭䝷懹㎒ᶬଛ᯺羅㤍ǟܗ厨濸㗆憶䔽㟇妬㟃彪睛䇬㣾䵫尉亀ᕕ煖㍹湓痜暝塺礳斍擐ܗ綐沧ヺ猚与嚆淥❔弪掓䣌Ꮭଆ叝垱忺秗∊ஐ㸝瞋ᯂ櫫ঌᏴ盫毧棺㶥碷歴⾋ݸᮖⳎ撫ℌ㯕廨ᮝ涿㽉縖᩿窋☃盙已枻ᷯᏟ⼊㭽⼨㚭潷ၟ善榪䘽岶瘛ȷ泘ᚊ浜于ᑽ泷䄽ឌᆵ皶幂泋‿䙑圖箑ⱗテ淶ⷿ❟㘖瘸㾡煛圵ႛ礑氌⻿㉱昮睼㟰㘇盹ᨲ琅ᦎ毑目ଫ氵㓝敗䒭⾟痤᪔彺瑛搾矛⬆ࠝ⾨燭䑶灚癁Нកⷄ礻汯篝注䝭湣㤝稧ቜঋᗾ䭇尻ᶽ䪲䡴純䑵֨濮䴪zெ⍏来氁ⲁ⬱ֿ糦㏒皈潎栶⌯Ԝ⻤㭷㪁塍㒧奖嶲ᘋ咥勢⡿䣍ץ୽ٱ⚛幭廜⼙ᬪ浰砍䥶࣫億眀༸㴡羻崿㛛挅䰕仧㐹眯♝焜伫ྸ㥡挋␬ߗ㈆㭬㖫㎣做⿾䤍緐ᩍ澱氛糧䡓⨏氞淏㇃䨖牚ㄌϡ࿺㨾珇梍᫓樉Ꮶ汃㿣䒇箼緅ුໍ壡继╗㏘䴕緓Ộ煝磶懴㦛ù癟徚慧⾌翗㞕ࠟ澪㫍崆㗺椗㏶丼᯾爇再淓Ǭᮺᴒῳ炛᝘凈斻两㴹盧ṍ墜Ỷᮏ 㧦沮僟紙㎧❶㦈掇甿໸܏⟂⾈綃砮烘䴉珧ྮ㼉瘻ᖙⱟ娗㯴侄㟓湏⏎▞௻㜯墚眧承䟕▁ࠟ燛㈣敯曈⊙⏒睴㧁恛⬍槒欓❴㔏㬫庯拘ᾚσ瞱㻹濇噾子㘏㮉浳幓䴶出ᴇᶨ⟙䷦穉䌏巙缞⯊弟㕶桏䖾欞䏓伕㿨狧ᘽ቟创ޘ㞒犫燒棞繃௄㛖壖漇揯ફ瓡䞐ݬ璹店㋟矃䍝ᴩ孉璧⽼⦓瘅ݔ巴炦絎᯽猌尝⺦㮉杻枅ᶛ嫧ލ溼秝樗糘挊綮ᚏ峖絗㣤䋖渓权滚綆䬜㥼ⴛ氙㚣䭹楻䵾㚛ⷼ㟓峔絵玎ᇿ㌌朝㛬ὕ擧命⶚㜘㟣᳒禕扷屻ଇ㮩⽭㪵暇⤿店ᘛ䜳┌㉻瓲䫟ᄍ斪㟵㻕⁗᧭Θ樃៙⽒瀩䂧悩㜝˩伱㭕攇ṿ縳我矛倖疃堾嶽କ懱ད嵸晷㼖橖◳ន屰琛挏旹נΦ丹㤭枇෼璘㗡東弯㫽棦毟ᓌ提暳㨎珽慽楑䏭殬㽚猓䄆滙悐寰◙ᩆ糇㈿柘ײ䞞庪䀛狷创宺Ἳ㳂离嘽ㄔ揧㝌㱺璛澏͘樅ᯡ滳㣮燷ⴎ㦒瘙吋཮灧䠾䒞缚及滴㿉綛噜๗⼙睆湡煚䎮篚甓䏎瀋㽙毛乞֛䓼捣徹穛玗ә我箲⹞㬳殳戾┚⸇睒㱩㸍粿ּ⨖䐗—碓皯᱾哘滭睆展㒫尾ẙ⽉ߞ滘秄桧棟ל㗣笡㷧嬓承租戓毬弍἞湯恾檚班㟮电绛窾嫸஗柠ଂ簳毱᫜✖揢㝖໥㏧樾箼ʌ㐜⸤筪梷滝焚᫜垾Ḑ椙壚繚僂⎇⥲㴜槁タ㧼䧦㐟丟䏰䳨煜ు᏾ା缸⊁疳Ѱ…✴͐ࠂ໚剋ⱁ掄ᙁ篙༓Ḹὕ枂䚷㳴ᠳ毾䒣帕ȧ徸⫑ᔿ翬⯮簐఑ᴈ梳俾噅瑿砕㮂⎢筇я∛ᅱ嵥᲻嬈⪸殈昝ւ⣩䬦䌐ᅡ⌨穂瑽埰䣢ẁ䳀儦䎅椫Ϭɠ ⨍†ኢ⁢恄̠᫰䪱倬✾〸͝䴺͈泀ᨿु煟⑌ੜ嫣愝撑⽳㳇㗛祾᚞䈒⮣㞬㩖柗ᎏᄘ毰垖崢㶛痞泺䴂␉⼮秈缝㻝娗ᰧ῵榓珯匀紞Ꮐ⿆থ糰Ɀ⪰䔥᠌怒绾䓏䫞欙ਣ⾩Õ秪᝿ٳ瘑䁁忌医筷濼庚崋ఇ⎆繐纏盼掔௩徽䐹甏硾Ἂ㘇䠁ྖ箋樧⫝̸縐緫䝩㽞稓沜$ၚ䋯䠎䈚翤㥐翉䗍᾿礲؜愰࢑綔⹏抟ጛဎ⾥㻳秬͟ⴜ琓堕థ紷羲⦞䭏ᰄ㏒廔缏睎⭜提瀙翳籼璇䱏㛝᨟⨔๯ᡅ憏Ϝࠓ毠㾗盪姹竾吳ୟ垿㣈؜ీ搑〃ƾᾤ彭绖凗竇癷柟幔㫞䶝㚣㘔嬬㿸䀡弯⃥縝ɗ狺⹫匟㞾氝ᇚ瀒朋恺埌㞅庋㧸竑㖟槛庯⪎倝睛䀓渎ᷯ羾㝃広Ⱳ稲怠ߨ嗪㾨㼹縷懣祶ү湬婟პ堣⌙堐⠅៰ₒå㻈͵節೯榠⨠㘡㴝㞡瀬᠀⁌翁㹫‷愕̧焠ਰᙰᖡᘠ㢃.ࠊL੘¨纰˃穏熠ኴ᩠塔ᠡᎠ朣֪灜䳄籘ƪȰӈ९曀㵟⚡М堦琕怿䁈澱¨峺痙砦ːᎀ⻠央嫵䚘朖漉矡்徝湫㴯㯦矋泠⬟⛾绽Ḙ㸕䘃㟮篙率ໜН筇埓挒Р穊㽑严␨жڶₒ罯ǡˌᏏ癰ᫀ㞟ڡ࿰ᠧ㐑䐴㿯⾡䃳繅籬Ҡ͐ᦠಠᩡ奡㘥䩳㨦桘犼籮䈓糼ݠர῰☴ដἣ㝣簮᰼❨ၢ䃡䅪ͅ禤৿滀㾟㚡崢焦న␷డの〴䅋ό׌ࣨ჻䱗⡖ࣽ☊体堀拢璣彤Ầ㷊⪾玉曠⬋ྲྀ丢吧ㄒඇ䇮㎡ܷ溴ℤޯ煁楟䂒ᛡ⻵㬥㰮坫桖ᾠ惢c̎Հ༨ᩐ⨀擡ᴣㄤ是䐸⁃灭关ƒ↶ߑոỐ㦙Ł抔䒧㨩ሾ灐炇傂⅃䥮ؘ௸ᠰ㊒㥁校ᒧㄩస硊႓惦∙綆Ըྸᛨ㐿㟡⹣㼤礩䶅䡍翗ྊ绞禊ܗ牑欣到旎桢䎊他崁泴垵⃬ỗ糤㮆琏殻䲛ἡ૘ⴤ散爾♠⡥悹Ǣ䌚ڪපᝪᜀ䋁ᩢ䪧䘪栿⑅灳თ䅌䎨ߒཐᐐ㵀䛡ന戤瘨䠷Ῥ⡼籲⇐̣ޘฐបཐ囼ャ犧⤨㰹ࡆᢔ₦⇳˵ݒ๐ᗈⰀ琐㓢缤㌫᠊ϫ㟘ཊ给ʊҒ焋檏ደ篆止⸙䨯္対Ƴ儞Ứ䐂竂෣擰㎃♁䭠删䐯戰灝傚ఠ慻䌤怶ဈᶐ⊰淡⤡ત欮犫౐羮¤憓̲ь੸ᆀ㮰翡捈约㨑昱H塰傣䅁䋅ܶ୘ᐘ㫚ᗡ೹瀤㠑ḵౌ硤惫憚ɯ碊ොዸヰᮁ嵣榦⓰㗸梟ヽ㚶㲧џ甍池㏐䮲燢ゥᮕ〱翡ࡷ缬湛ⷘх砟昈⫳အ糸⾦䐓㸲灃硨犝懁䌯ת๜᪘ⴠ涁ᕢට琪㘹呉㢪ヮ↶̕՞രᤀ㸴༁涢䒁墯績ᑄ墙惽懖䉋֑ଢᏤ㴐嶁磣ඦጮ㘼ቛ⡢࣑ᅨ∭ׁ判Ꮀ⫿ā巽弘⴨ἅ㑙徫罢ᄻ㱬竼瞀ᱛ䊑ᖱ寽暧樭簍≉㢐㪙⻋䊑߅珤ᔎƨ碡溝㦦ԭㄼౌ䡧ऐ愨ʇ⎑ସᗄ⾨嘁嵂㞦夨᤿㱝增僄ጁ⏓٥ྜዄ㸴㲱㋢纀┭ᘽ੔涺䣤兵䉰ޡࣜᕐ㵈䂱㵂䉧Ⓐ␴㉑硾ࢺ檆⏒ٻ營慷巏න㮜⎦ᓒ䈰≖梊ख纎粖筴࣢ᚈ㬧㯁⻜繦䛖稸࿣㢓罂ᡒ⋀Տ玪ᐤ⑀䠱竂ᄦ㒨䄼橊Қ儗䇩䌶Ғ࢜Ṅ⍐䅱淂䱥㨩ㄿ䱖ᒁゲ冸兊䝉඲၈囈凱擂璦₭㰹䩚璋ヴ䈗⎰䗃坒ၔ㊠僱Ἔ䭦沪ᐿ㉄偭働⚆氧㫙ൂᇠ㲨桁䩂஥縓ⴰ੓ࢉ澏ื㶙氘玜栊ែ㩞㤸䱈ಅ᐀甿禸罠᚝Ӕ䈳爁Ⓨ䥇↬ᚂ偸Ȓ沩⟳Ꮌ慰㹙ᶶ੣矩歯壽ⴘ暝㢤ᚕ稹屗璖焇優⋾䖞࿺ḧᠨ办揃㒧ᔫ䘺呕咈ᣇ终㔢卭ਵ抈㸱៞ᡜ䣥栮ᐿ溯▧༩憈㸖㫭௥潔㗗☱ᇂ俺粬㐴♀⼽ࣞ岯≚݋ཊẦೈ翱ⶃæ疮̽㱆Ѷ⣱憤㱪硷瘌ዤ峸泂ⰽ睺䚫夿๕಄椔㇐䎨䖃ೝ涕嫻ᴁ怜呤綯㬊᩠⁸㨶ㄳ紅䚌ࡶᡨ㡘畱㥃潤༨ᴳ㡁v缭ᅉ⋮䟶ঊᴤ⬈凑⥔搥ᶩ税䉝沂梬熥ʍ䓃௖ᣠ⥛⏑䱽䧥⍑ᄴ⹑ࢎᢿ缛㷫䚚ဒ᠌㻘暁⥃ᣀ皯氷婞⁧㣃慽揕䝦൪៌㾨愑ⓣ䏤傩䌿⏵ᱳ總ἕ粐䕟౶ᛳ䁷ᮞ垝⡙岩䘀婐㢇壇໾掗䜛௜䠴␠ァ㬃亊ྫྷ紻ᐤ籰フ㈇払䘽ุᏼ⠸秱ႃ㇧⺩攸䉃墏ღ爜䎻䛝ඎᚢ⤀利濂⫧䬯䔿ᑒ᲏ࣛ焣捎䙟ഘἤ∸䦱㾽⏧ឮἆ繈ᒢ澆Ậⴇ䓍畈ᔄ⣰䳱㘃槺嬗䌷㿫Ѥ眻Ṙ洌碍ପᩢ㿰礩␲懤ᡨ䘴慖粔㢬刘ኲӽ൬ᑢ⽈綡ⷂ䇥મㄵ免岈オव⊴䗰䰚Ꮒ㑀庩㼂㩤ඪᢱ慇⢑䤂৆≭䓟ฎ恂㋙ᡁ䎍姧枭⸇⩪㑰┎ἐ䏷䖱ऽ戢㫨嗑ὃ縘⮭਋厴ॖᄕ憊ፌ╋໑ጔ㛤唩療៦㢭н㹑咖䤝ㄯ搔䒕॑ᩄ㯈䤩粲怦㑩缶Ԭᱣ䔔ᣔባ䝴圮ᕨ㷤危缂ᝦҭ䄰㉜ಎ⢩ᆊ㴡ࠕඞᅜ⨯◑ʣƙ㾯倷⯭౥箍♋揮婚ঋ枝䗰䩁ڣ၆⮩卣瑁屫Ⓡƍ᎖䒘൉ᆢ㏘䜞䣣喦亪ಹ煖力⣭剂⌎䞐䣑ᖸ⨈慩朳⇥汯粸ጧ剫㢷অሲ䟼䳉ᔒ㫄縑㘲畇幬ᤵ慟扯ҹ䧳㶁䒢ౙ昲㻿ѩㄳ歆汒劏繒ឧ㽽䤮嵜䔃埦ᢒ⑯݆欃㈑圯䂲⛰ᱡⓩŠ剚☢䵿枒⩿⠱䞳㷧ṩ咷Ս犐䄯䦳ሾ䟈䶜᠒㟄歉ኲⳇ慡ʵ楏劋䒰ᆣኁ⛐䴹᜼ℴ䓩㌲卆䠭⊱㟮㊅䤄䤷娏積疾Ꭺ↠呩੬ᭅ洬堄㽺⊝坎纒፽Ӱ๺᱇䪗Ღ唲Âᥭ㒾ᕔ੠ᓉ⨌协䙊仡ᔼ㜤䲑∂瞦溮઼楇牵䔆⤲卪䗒䨕ᰪ⧤岉䭳絅㥨㔽Սᑨ擖冃ᐊ⒊䰑Ẃ㍀影㑲竆ګ搵牑ಆ㤄㇆勶✇ೕᾼ㸟↑ᤲ筅摮倷橲䪋唋曣糷୼⟅ᏛᏴ䗩潲狆╫Ἶ湖牠㓮⥰劙❊仭ᢌ㱔榩˲嫄㵭સ扈㪑⓱樖ኈ❆䱭᫄ⅴ攉╲姅火ڷɗ扳⒠䨉ᦆ✤侹᠇冄嵡ᨃယ噮㣇ⵟઆ攃湎挘碷࢕႒∤啉慍❆ၯ㒽ቒ犉礋䥂緡♲੪ᐺ㦤䆩⼳䟇㊨䚹啄⪙擀ᦋ匠暂䔉ᗚ【䪉៳织䩨̵͟≨㓣ঐ㌓⚐䲭ẚ㗡㎱ୂ旅䥭及䥞穪擻㇘县⟍煍᣺㲠䴁俳旇䥪᪳恈犆ⓗ層ᖁ碴጑槮䲥⾮ં垘׵猴䘸⻈❡䡟䲺⃓လ汀㙇Ş俜䔛㼒搄椵♺✸ᚢ掶̫ࡸ⯎䱸秨⢜版岁&熺Ⲑ⤗渧戧Ⓛ䶭Ꮪ㹔忉纳䨛㥩悼᥈窛ӆᦾ㷛Ӂ瘤ᤑ嚬碦Գ䉄℩嚴絑摬⓫榑ᎍ⟛皔ᘚ㺐䞉႔⩇綮㸲嵂ᑳ䴁楎㉗□伽ឦ≘䄹༲糆啭愵ف䆵ഔ⥡㈭┑䴫ᯇ䑤䑹籂内玭䒵ᅉ婽哗ㄫቲ╌䴋挊╌畉Ⲳ侲殭䬰䅁暑礀ᧈ᎒朁䢥ᕏ寘䞹惲庆䍩禺ᅏ暔᝽⥷吕♯ෝḄ↬庾当㗇᫯嚴≝䙸磾ṩⰲ枑为ὦ㰤穩繒滅勬䤴䅅ɯ₤榛匰о䦁᭚㯤绹⻢殅椐涳⍆噽ಾ姣䋓䞭଼ᢖ✬䎉壓涇拭为浛窍泿槮淛⑭Ꭱቖ↴䙹䋂妇坭ƽ᭑䉱⳾⧐卪朸䱁ᣚ⤬璉♲內㋯↰䵆二偹⥨ጠ䠅䦻ថ␌䰹垳㧇啫ᆸ䍜噶፳妺㴁䙽䤫ᘢ⮷Љῒ䶅䌒⼰ୌ築泮᤯ᴲ斷ࡆ᫔㤄暂凒夆繩掶䍖⡖䔐᧚ጩ擮伓Ἢぴ䍩侳䣇㹪Ἴ䅂㙫泷ᨔ猹枋亇ᨈ卸孙Γ߅ᛮᮻ晳呲ᓢ椠䌭Ӑࠧᑎ㡌窑䌼嗄䵯ΰ牊⹤䔟㥐牘撲俕ᱎ㡜寁篼ầᇪ彃Ňቿ㔜儺犃❳䷧ቈ⽌叙䰲͆巬綴㝀⪇峳㨄㋓杁伻᪦⬄纙汓眅㭴㮴䑹湣撬槳勽朱乻ᩦ㔔摑੒ᒐ拯㠂॔ᗈ峰㧵口攇ಧ᫦㶌䲙㦒爆㫩庿䡎穭沴禽劄㯚䫎ٖ⫼嶙ၒง穯㞲㩓庉㴗㨅獍焪万Ὼ㭜啙拃嬄ヮ殴潒灬僗妧犕䝡䩃ᬦ⟜睙㼒彅୬ҹ⭔媀㳀㤨揇䝌䯻ዖℌ撙棒沅柩瘾䏼皜Ფ禍劳⤞使ᚾ▐煠岳䯄毩澵坞店焜㨊␆柟䱻᷾⏼稙䬓᠇⯬厵畏ž粢׮㋞䞎俇ዾ☂㏙瓲䠆㳩㲿敋乩崜榇剱☛佈ᠶ⽾㚾ℳ疇䋬侹ड़⊔˹禍㊖▹疱Ⴞㇴ箉含綅罬澺桚纍˼禗獾昋䱪Ữ␜杙㕲✅䧨ࡱ㝉皕峯慳㌸ᑓ亀哮㨜䆥䃳䐶࣭ၹ罜䅶⩏㥵牊㤊倛ᚤ㎌坹૳‵䗬ㆱÒᙴʶ夠੮无⣝泺㒴瀥䔒仇Ꮹⴱ䥀㚀䳇擝剑敿䧠崖⛢幙㓲叅㡉ᖳ䵔慥㴓؝珈ᙻ䯨匴㛼昹䥣墆塋౮惈兢洎Մ犜▕ೈ封⡢楾䆒ᣅ䑊抶ᩍ㖤㳍囮籂笊㎫᝔⌌備ᔪ⠵ᇫ⁰⻡皆梺֣匈᙭䡈圖㈬殥拓䔆䩈Ⴐ䍜乴㔊䗶ஊᛸ⯗ᄁ⇼厥ᚒႆ婉ၾ棟㆑䔞׽ଟ摾䦠属㬔峾罜搇クx歇Ű坟爍䲍⛣亸墡⡜爥䲥䬅削皳╃提䲲ં㊜㤓农楬㬏⚨嵓㓧㽖猵ㄸ⁪䳹椘縚ࢉ䴆ḥ䉇ູ㗱攛劐ᦵ䧤ⱭἫᦔ絰她佢溲ٸ䡱筓娵噍桿䃝ⲁ㲮⧲紎ᗘ⢘坚≼潱耓ቅ䶬米⿪㱨㳽夭㋄ᝑ亿Ẓ䙼屁⦫⻤晌⑷ᣊ঒ⲫ⛉㏹ᜄⵘ嫌㛢对睒ḇੋ汼ᓜᅥ罟ֳ䉤ᛚጀᒊⱌ嘊祪曄摊䑾磀ʈዕ☀䬲ᙢ⬏↵伌汅䇓ӓ۫㉾坟⦎粭䘛狾旭䵔囱Ⓜ䗅羫䛥幋䡱ᓐᅲ糣⦕㍟䘜⺔夡Ⲃ䍾ফ䙸ᑊ´僖ㆂ᳕稊੗杌⯩᫑㇬坅稪㲶寪ឳ೓䅼㌓◿㍍ᚪ⹬态␂媅⾫⁇⻭ѽ䳄ㅴ糨䕧㏂ᛠ⺼პ㵲囹滒Ⰶ端空佃ࢊ᳌ⅸ૗撒ⷌ实㮲稩幪Ꮔ巩汴❅⪃挙榭ቾᐧོ孾㶂䷙玫电⪩ぽ㣇㥡ⳝ旑䰎៦⾌対⯂瀙従䗄半ኲὌ㮣助ծ䮧ᝨ⯥፞㡢泙㸲焴㫮乴࣒埅㓏ㄫੋ៬猬卹⌒嶅䣪ఴ忪᡾烄慡报椶ఈ䞾ⷠ庥⬒䅥ப墅汊㑽⊭庖ુ▏䯟撞⽗ᬑ㊬篅快኶䴯癲ݗ煼匀ᔪ䭧ᕣ䶋ሉ㙜报ᛲ䠵䭍⑰೅๼ዔ㧖㊞㥩獜帹㌒繥⣫丷ᐨ੻壐祢㊤⤵ୟៅ䱲剥㥪䌥牊ശ⣏幸泏䦋粻焺⫞撱䢂帎⦔姞歪̆济硁≀ն㊾ᖰ嵦ᐫ㜸塪㊂嘞禒䢦ᗮ漽Ӓ▒૬㨚⭗៶⻼庅㞒斵⪲帄㱋᾵烒䅱押䗈⮨啥⣢器㣪清䜪䷀࿯⥰㳆敷糞՜狲嘨⼜巹㕒恙᧫䄴敋y狗⮤棥▖ఫគ牮ἡ⬗వ瓫㖄繌⢹㳿λ䞅旋䍷ᖈⲪ厂⽢殹ⶫ㑶彍奶バ煡થᔹ⪊ᘺ⭂厙⠈玙㍊氵௨灶罐⥼櫲唵玾ᜉⴭ毱㧪甹‪畵惉ѾὌẏષ◀⪵ᓛ牅Ἒ™圹勪䦅呉橿㭏⥪檣▴ክᛉⲷ柕⫪煵㌓㰷䩌⵺㳏▟檨旄Ⱇ朅⳺唞⃊䳵ጒᴄ硋ᑱ⃄畳૏斂䯃攖ⷊ嬥㠼崅㯋挄㭈數ӕ忐ድ熾䩟⑋䬲嘕ㄪ俵䃪ᤶং摺ೂᕼ᫅ᖇୖᜣ⻸崙ℊ宅秊僷烉䍸筛⺊櫠㘋⨿晼⫺媭㾺兵䎓⠆⇎捾⫉㖇瞓喰⯧䜖⪴巖㸪捵䤪ྲྀ獉祿䳏斁㌙祂⨲᝽⫛ᗥ₊䶶⇊䛈林䬱᫈剴櫀㕗யՋⱪ宥㒼瑕及⬴乏䍸㋇ᕦ欉⧉勖ល⥟ᙡ㥊畔漪吴穊啳㓒畠拲煣ૡ朻⢨垹⦘犎ࡋᎵ⷏䞱Ӝ╿Ⲷ㕲⪣ᖪ䕆ᒩ㲸橅⥓Ř牮Ԉ档ྡྷ䲼☄䭸⪈䍼ᛆ⢲眪䖕Ⓑነ睷卐࿕ዃᦀ綒㮫಄佯䦲煮倡ⲵ泩ⅴ໇䵺檵ᖾ樰Һ⦌匙㡺凵曋嫅㗎⩸Õᶐ⬑溮䨨榙⤼嶽⩜砵ᕪŵ❎穳㛄⹠猋ả⯱ڲ瓰匍㮺䆵床䯴Ὅ㎺廟㖕䪨㕸氃孬䫶宽⫌梥㔋߶Îή廛斏礊㖇Ⱳ檕⪢圮␊俅挊ஶᙎൽዒ䐨㋹畼氇域Ȿ妥㠺玅怋惴嗈ô槨Ͳ㪫嗀ᬍ᠌䤞Ḩ⠪䨕၊ⲇỏ㕰瑒涑㋱ᖿ⪵枊ⷓ氕⺚喥愊῵ࢎ⽱忤䍸ᬅ㕑歵嘠滾嵣㙂仕⊋㵴䧉涸㛉䎔۳痆檓哝〒居⮦痕把‴᫏乺ự㦆ܒ痑秱暓⽪徣⭊䉕儺忴৯湵ᇉᕬ䛘痉⩕呫⪎᱃ウ梕妊ᑵ潈⭶ᇋʓ䚿㖸櫡䟋⼶啣㼺䘕㸋喆濏䢿櫈綛捹൐ᰈ笙⧆巒㎦癑睃ߨኌ橷瓔捦ۇ㘟受敫Ⱃ௎㡆吅㘊䋶㓏兰嫌ⵠ㬊旖ᭆ喎⻁ ⓪恭缢塷凎᡾৉熄⛆䴩掘⒠殩嘣ℼ䌭炲㦵㏊棾㻙ᶅ竝൙ᮠ⑄渔勩䉪妭擜ᙕ地枽䣊兰䚥痲歟囥Ⲝ張㍔璕场ᑖ㻠徱⫒憄媠㔵ᬉ斧Ⲉ巕㧂写去䠄㇈瑲㵑䕯峭㘒ᮗ吧俾峁㩗⌭⠻⥖㒍䃽ᝇ⍥嬍㖇㏚哿ⱑ墳㼚傾琺䡵ᙋ絲槍浻⚻䦮ᩃէⴙ咙⭰亵岋ヶ㆏ݳ坑獧⛜啷ઢ㜂棉᭕⎚枥眺㣶纋ᵿᇔ㎀᜘䶨孶㙕㟚峣⾪娕夫啶廌´姄妊ۆ㘅䭫埀⤺妡㍜淭漺ݔẎ䵿曁䭽⚱㔴ன㛒氮忓₦懭⍊佖䳍勼㧕予᪤嘇ᮝ嚔⿒叴⥒䬵Ὺ紻壈嬼录⎀狆嘀婸㛕Ⳟ洫⏊汍䃋᯦و劽竟䍦䋊旸૿嗸椮匵➊彅㍺杔ঊ楰槄祰曕旎毩㟿䥘ᝍ┺睭啻㵔烏瓵㗇憓ૡ秌⨽㜋⤂孙◶奕カশⷪ卽凝䍨ዥ䴩ኑ䕄䥹嚣⣆婍猺泵䏀獻䇆掎嚨浂ᨻᝦ淼偍⛆怕爺硵ᎉድ燌䉯䜝⶞ᩓ㐤濪嶻⫆复刺⹖ⶎ糽㗏互䭞䕎⪬᮶棬咳㈦䩭䨺ᄇ磋ſ巂օℋ畈ᰒ㟖沽槻Ⓠ䰕㎳懖媎䕶ᵎ䮞೰䴶尓㔲瀖卛❶巭移䫗⽊勼䛚⢑嚱涯䯷㙨欩嘓㲄惭⁚牔抏䳶᧎䍤朑Ծ⪭堒沚嫣ⷊ秕ύ秷璌᝱ᗗ䍰㜅ਉପऩ侊ܯ呬秾Ⓖ䤘ʔ璯滋আἦㅭჷࠞ㓼䡩㶸煅Ἃઆဥ⍩ⓟ♥䙁ㅺ疉ᙌᔾ嚆≸絅⦂Ⲷ操⣈ᇄݲ囿⤾毟㘵丝弻㻆帽劍昚憏瑵旙⍽竛㗩ᨮ嬡焕妛ⶦ儽฻㻕澈㍳懄ᕿۊᵁ婑㐮椝嶵⩖毭㹪㿷愋绸䏆宓礑斤櫎垒椥啓㍚擙䅺溴৊ॸ䇄⯛櫧Ḅ㮼癱檶旻⚮價╚䍉皍⧷嗌ݿ᫊䴲ᯭ㔉棵弋㢣ƽzĵᒋ發痀涋囼ᴺᫌ瓥欼幉⑶嘕̋ఆ欎Ỽ䗞涃孇畏季㓆澝喫㐖乍፻ᒧଋ䛷槐ប曋◠ᯝ㘖୍唋㻊劙儓擵̎殷ⷎ㍢⻬ㅭ専ᖱ殍奋㶆煭∜塖ⴢ壷淗គ圜帊㬪皉滉凛℮慍硓ൔ儋۶◛ښ㜂㪯狀盎梛徐ぺ䔍椻᝔㿧䝳㧈宍ᅁ祕⫢璹橥嚇㔖䖽橜។嬈ॽߝ坱㋑ⷼᩕᙞ橱ặゎ箽㳛ϖ粎秽⋍獺嚲啬嫎㒘檩峳⏮棽⽛浕ឌ瓲巀幤漝㧺㪆瓝澜叛ₜ呝ዺ簉罍堁Ǉޚ䜒帘㭝㜭嗓壻㞎忍囻憗༉᝼෌嶗㛫෹㮼孽殽囇⾐纥⪻潕䵏⫹廅ᕶ嚧ᘃ⩦痆泅峯㪶糕翛洗榍曷⋌垓ᜄ᷺孰疖⻝季㗪䝮甊ᐅ⌈ɴ╃᎜ۡ檸箻㜄漽ⷷ✊熭ࠊ໴܊ᗊ緀٭漂㴫孩矀⎏ᾫ⮾䊍冋取师緿⟂潽⊨Ḅ嫈囇殙庿⽖泽㋊䀇弌㥰寁孡榅嶉抙㛰ࣻ块㿾潖竻化槏淽ˁ୼Ệ緮危㝪橼店⹶滭պ嬖漉毲嗍㭥἟畳嫭攇渻娗⻢矽犅㾕䇆៵㴽䆌绩洣᫋癏治攅ヮ䈍彬՗ᕕ篷叆㎄ᚽ巧窏㞢攋叵≞淕劊⣔㮊࿼终㝹弅縔獊㑝涭刓⍞溽䵻ဍ㽽翏ṡ团緯ᯀ甙洽叟␾䑭縛✔⬎瘱旚垌ệ給᫶盪ⲋ幏⓺瘝ⅻ梔扉ᇵ䟀捿㻼㶯檿㠶狹兔埖岵嚝䂖ᐌ秿㇘㮌Ǹᶅ笽画澑劏⊼砣瞊㋵⸌䇱必獹Ẹ洼ܮ啳欧墪ブ幕瞚㑔ㄊ篵幄⾈ᛓ涶㨥㛬汀㽀時渍ࠛ㸖〿䏲翏坺჊ϝ㵟疠ᯯ嘗㝾思焧ೖ揎右悘煥䆵綶窞皆氛囯☮槍ᬧܖ␾䡮ߓ掔⛙̪ᩈԢ橎奓㬴殝䪊ȕ悏娳៘ჼ庯ᅉ㬣㝓⹷卋⬦斕䙛ྛᤊ匼电൛༆畄糘畓઩װ䪊‘姉᷷礎睶˨❹↪䌣樥䞩汓᥇㣬暨῁Ղ䉦ҡ梁❷做䍛Ք䂳㘛ṻ店ສ⨔⼰壂㖧䒦䠴㊑䲔凘òāԸـ䝼㋒㰉䇆㺧ᢓ招ࢀ䢹ᣛ⢌᭠ڱဣὤ溜睢攱汜䜤⠨こ烩௶矑柣䮤㕰㿸弪妚ܕ笋㊦䌤戋壳ݲዬᡘバ拼㋣箦㠸ᙅ縦梈䡚䑷僊簁ᗱ椳ᚗ䄿㐆䨵䤚㩣瑐滄⺡∍᥉ᷪ෗⼮䢈ˁ弽၍᪅㦬ᑒ䧷ँ塳౴䪺ཱི皳廰瑄ᛀ歐ጣ㨸㐋Ἢ㕉ᇷ⃲⭍Ƅ䇩޲ӟ∠ 䦢爥␫㳡জᾑ᥈䬱೑氕˨摰㵣粦⴨ㄺ䩛ᪿ秛ࡪ䌤䙩ᔩ湴ヰ瑥♮ұ烢娾ሢబ汝ዎ䊾刄畒Ὡ໤ඍਠͧ痤柇坾ᾼܾ暇砽ㅠໍ丸㱧姯⛴䩡倠•䘠㘨Ւ縸ఢ䚉ô䗨࢕Ҵᩘ維㚯ᦰ㩟ឩ棩尷␚㪶㡶煃榧௱癰彦橣紾൨ಕၐㆨÁ䚓儩垄ㅊ᭄ᐠ岰庡倗㌺⤸⣣༘⌲㊋啂ᰕǈ癱絑縵汣᦭㌹慠❭↶疨g禲Ả桝⧁䵅㵦㽠⟎妾䤿壺洡䍈攳๙煎抸株㙰㐀䚁ၕ瑮㢥䀬٣‴ᄫ稀অ䙘᪮磲๧᪡㤸噓撎䀷⠼ⱆ{∼ᣨ㝸汱氆瑪‣笽≟ፎ⤇ໞ揸䘠В㬻䯍沘侦ᆿ掜捖∊ᥫதᙥ㠳发瞺欽੘椡壤切⡠✶޸ৠܘ痑奅䐠㾬礋⣯䒃䲀仾挠ᅤ畺䗜ҀภḐᱰ㺭ઢତ儦ऐ燰䀼䃉་刚लு༃⨰䰡≡噗Җӵ䒗℞჋AṈಃຸ傽糁㤚缸縍⢀ӧ熪╱则䚖Ĵ੤粩䘠䩇䌘獅兛ᡡ䓴仆ጳx予䎂゠Ω吳穛屯ᅋ䅗択戠䦼䍝৤㎂⹄㱰瑄ᒠ዁㡯缺榱粉攑䙂᎞ႌƅѪ࿤浩䴳◰⑭䢻䀡⊙簠⧢䀺❌ㆉᴼ㯄瑄Ƴডఢ㢹䉘䓓ᄂ὆䠶⚭Źớ汰$ࢳɆ扬䨻告卅擴䧗ᐜᒄ̉䬒㌠ԘР〠㨢ၢ䀬縵ူ硤䂬兕Șᨪ㣄摉塳⩇䦢ʺ橘怤о冤匼⛚୑Ṫが㕉縃獆⬙㊼㙞戲唍䦮ᴵ✑ᔵᩅ䡀Ⓣ倶⼊ଈ笾቙⪊哼䦰፞⟼䈙᳒ㄴ毀ᾨ嫇畮᪾㕚檝唟⧨卽⚴亥ᥲ㸴柨ó಼䍮ᢿ楙ℰ擲⨑厑➬仢ᭆᓧ⍉峳泆崈຾ⵞ䒃礔᨟映è࣬Ⓙ⦶⪈䣦ᇄ㌣䠙䓉ᲔЪ၉尠ᷧ犣ܠ.垝ϸᐉ畅ᵦ㽬㺢ᒡ梋僐⑂䣼䁪๯ⲇ樠ጹ毀⾢䚡〣弣2硃槫厼䛫ྒᱨᯨ纁⎈栠侱䪑乗秥㎼嬯⎋⠣೰曼ㄈ༠忠渠缠夯䰈俭ⳤ䁄㌲Ȝ٠㜫㯆㠼㾠ᶂ浢㖡嚐栤䂕愎⁃Ζڌ皖ⓞਠ㌚඿硛ᐳ‧ョ䌧抦໫ᩬ㣘慹皃▇牀喸䠧砠洆娋㍚朕䰻ᩄʜಹ埈⫰㽠㷴␯ᐮ偌‪ျͬ媻ὖ㦌歹䷓歠盬ᶾ䞤皍㌫姗㍤䆾ᖛ᷐ᦈř斀┇ޡ㤓❑事ᴖᱛ捜⚺⃠ư͘ྈ๣䴱ᣮ弿帋ڟ䋆᨟映揬冹浕篽೧燩獸杖℃᯦㔔悹炠⊆〢䦸㝗㘿ࡃ⇽䡴柔䶢᳈ˠჄᵓ₱址侺㍓梕栢禮㍛懙侀І㧴灹禃䯀⿣ڿ୑ਬᴴ姿㍫ᘝ修ᠳ▸桂ᜃ儇㮯䎿⭕ປⴄ䁩琚札侇ẫ殼擼דᅠ囮ᐕ孔檄崛ᑒ獛か俛Ằ㯈⛙碃ဠ伯Ǘ罖璁㯙䩥㌹妵䶠墮㇌槨Ɠᶆき掻坘亝๒㧎ἑŲƸǰ়瓄ऒᴇẩ䶺⃟亚洚؛㌲絫佂◡㕼牆愫嘷寭ݠ烒᭫䋯מୡ刘⵭ᤴ㚄櫤㞓弆୮㑠⽔ẉ嶛爞ਫ朱佯᫈㯔穩椓䘆㑠‥捚䨾氾秊㺧杧吣᮳徃ॉ瘓㚆捴倸Ò嗲宲熨K䟔䦬ᬸ䡡ᯐ⸈䁁揗Ṯ嶥″穌皎⡚ʆ༘ᤫ曫⴮嚣琧ℬ爏ќᣒ羔⺭ϑ㮂㞈῟婧⯎廕㫛㝶怊㻾翀佢Ӂ䏪崥᤭瘖歈ᦑ䮾⑥ᅍ猦䓑ⰶ጖䤘䮩ᛶ㍄屎㺩஡媣坦⍖ᜉ✸痑彤⺨䎞竂࿗槟嚠繢泝ݚ䅶ᧈ凲䢕杪廬嶤壇俪溳恗䲥湾䅑浍ᵑ僥榗ሢ㐯桯㬃Ь幤䱒畅嶣撛䍕ည嗺ேዣ盜䬹横⷗污攫⻞噭筛㨯澌⋶㿞淖昜㶑竬౬嬝惘繹䤄玶慌悂峓榖猟仍㸯ᚲⶀນ㜃㲅崃䔃䄭ഏ೹妇潿ᛆ帊ب༴婀ㅙⳅ椣䏚କ㙺䫺䢘㽭ǭ௰❬佷⯱㦴å䠠撇䙏犾ቜ䚂㴅䗵␘➩൯Ḣ㾂燥伓儠⹌┏䆍ᏌⱧ䘑症ᇜⶺᬔಬ焅䁁ឦ❏ܓ㓒ঃ勫扔⭗᜚⽜໥㑒眵俣㒶࢙帋嫲⦛጑伝̰垻睶沨㭻㩁恋伛䃌琿ᓘ習勯⻛㖜㉖㓢帞㜴叻㙾⁽ⵏᅾ䭉榑Դ◓⮗ᛑ⸂⁩㤒竵棫孷✚ဍ埳疔✰式䗝㯬疐疙ㄫ㵆䱣歲帕噽˜䯈瞓ᖳ巯嫮矒峔沞凫䣷⼭ɻ⵫ඏ綤▤毽ᚳ⺂嫠ᦊ枌Ꮻ᭶⽎唗嫜ⷞ殀庹䭯䗩ⳗ桹㨊榅暣尚ୗ㊍߼姜૥Ƹ絆ܠަ嶺⇺罵䲋⍶ᝌ㎅᫓ঙᬐ痴殣ᝧⲆ奀♒瓕事発协氉嗸ඏ啱㗤㵅均ⷄ渎搩⡞吊櫷绍琸绒凞垔㼞嶛堘ߒ夎㏂毙侓并࡮౻␇ፘ㴉䖬፳柂㭺Ϥ㷔櫥洓弋ّ⛁懗ㆌ❼⒊㌠Tಮ䉣栭⎘ഔ槮琐⠛侧⅃㡊滩糃቗兛㠥懖晜⫾標⏼㝨洮ὃ㜂檭唠㐆•棿৙᪓䬈᧌䎲㌙⵭␳㛦斉䘳╗ય嚽獕᰾Tひ叶៪䲁᫳㏆桭䱰栠澣ᱥ㢮焳戩ࡷ䂛䵀䆰ຠᘠĐⵧ䄛㖠助簻桖⡼䢽䧛䰿˴౶ᙉ唠⚆崪攣בᠪ糷৙ᰉ➺−婓ㇴ敭䤓䍖㘣㓸畟糺恍瀸½䣥⸁ ㈘捍侻䭐⚍ᱡ㢦焦'䒉塖㟸䄘䟓㩒৭冀⣆婠䈒横焯模ⷌ家ㄜ渿Ы㉝㥀㾻㚰↎㑣כᐢ᛬䶳Ᏹ㘱ฒ律㶶煍䘻撽厍૿纆眨ప凼孖ᙐ位屒ヰ旍枻ז皡㫸םनྷ⡀孌Ś౬͛㨶籍䡨穗婏⯏ੜ掓㜊ධ伈㟰佄犛䀙䐬↞嵖碍磿ⷜ䧫盺!灾⚖淕弓ㇶ羍䲠绗䖂峹᷒ệ瑅淭࣊偢↔ᝌҦ焽嫀毖枎滹䅟Ή䛳燠㬣恻ഩ汇㶨揰࿃㟠㦎岻佟慼令な㯲噳嬧㦶短呛滖䞏⥎卐䞔ቐ涫它㙡䵷⬦㾮恽ᵛڗ䡮〥⅚箄件傚㯸䙏䆫嫇㚬炭喨֗㌏䗹Ϝ枙樾涽㤌眮湕嫤܂枽嗻ᇖ㞍⋺௟ᎄ⼀❕㬴皩ŀ䒷㚨溍憬ᮖ猏罗粥璍ᡊ渊㭊皺⏛寊㗖獽死涗愍姾䏓熔いA烒䂭ǲ䘜ؒᓑ氓⁌煀ش棗咚໪᷿卛ₗ䐓嶂㸪ᬤઈಖ窠㔠傡爣໯瀲筙睔℞O㭨罰ߡಖ植皠㟗䴹䩦㸎假惺⽺ďㇲ۝坢砠与䉥Ꮦ㞅ᓽ渁㬯㚿ป崗㠂୰■⦖♍廼ᣩᾁ_猥㭘傡测忳㍮挩欛濖⚎䇾ߚ枓图帍℁睜Јຯ㬾獄ਃↆ枬䖸ᢪ侄㶈榬㯨瘻澌䠇㎮段夛䟦̈矿⿛ᮁ㼊巼䢋睥ߍ᭟㔾晝您⾗䬍ԋ•缄Ѝ孺睔ℋ塛㊞獵糴帡栌⁛䟒Ⲕ磻稄篼䀿洄琇㛾怠㓌⁸䃄䆅¸ψࢰᙰ⩠䒠槬琤埝ᾎ䩑偒少ฒ䇏㈞抍綃爖̊恟䂚‿绬Ϭࠀཏ瀞ム࢈潭䄻⅛刼䳽㧞玈ἆ䒒㮚䁝Ţ䎿㟈珒☀㚰ฏ㫻㟟சᠦᶳ炐Ȍ≲ֿ㋡砘Ⳁⸯཡ寸樥␬ȫϵऐ₀䂃幗㺜淝矨北Ќ瞥梕6⡛瀶ݾ⁒沚؏㧂մਠ捖渌䡞揞㞍ᓢሏ管ᰴῬᆿ㝞桵䙃ԯ羹㦹䢛箍㛡丄乙༴ᴣ癰稆浣懞䴮㶌犑梒劅䇰䀣›籸ῇ奐皁棰֧炯幮勾ᢚऺ戍䏅悦໕Š܈炎䭰㥛↯丼氣ಜᤂᇪH䜩㙑沤㬢ഁ籄㎧䵠竀䑟㢒愘ሦᷮ㐞༢᱓塸燘ᭈᡧᘯㄼ׸㇗䞀∀❂䟉้τ㾃㈘棃耆䴜⧂摜ቓ瞑+搂䜦㍪Ḛ䝈燁扐ᚧሊ㔽瑝Ҭ椐㼀搉䝆᧌ǽΏ㱀ࣰⷀₗᒢ഼៞䲐擮掴寱๺Ᾰ㳐盾矃殛ಖ⸾㡣㟚㸠氻㶿፹Ⅾᶃ彘穞狽嗧亰弾湜墖䊈❷搟晘倹慠㳿㈑掳灛⏆嗣✣‣爥ɝ⏬`几ϖ>Ј瞦ᤠ羱᪠瀧પᔑ创ࡢd䇅ᾆִ眠ᨐˇᡰ䪿䕜䀥䀲恆灕✱䂅ḗ˴炊ሬ㼛䴱斠䉾睓ྎ唉だ❠ㆷྗ᩷梈ᦳ睛ঠᐣ份̤ᮚ盯叮㰂㩂+˼Ю栴⨠䩇ᘽ夻崮戽㡛〩び䆗䌲Ӡంఠঀ㈠〠㷸ߓᨴ࿓偖惞䃨ȷ癢̀ݸ㻰᐀䍃୛䀣ဤ簯瀩瀮恀Ⱥ̀߈ዠ㠰禤⦎㍙◒洍娘䀵፳䄯֭͡౩碥徇㈠㺢ݟ欫焻䁁㽓ㄌ⇘͡۾ன撓䗈润஼ഢ⺓᰽捍墁堩侐₍´璸ᓓ夀䝀䠿⭥㪓ွ槼䡙箌㡤Ț䅮㏐泓澇ୱᚠ紡亟ᰤ栣㏆栍倛Ṻڼ笺ᰱ椇䭠紎唤Ⴁ/䴚⑾❧从䎠і௙慦᯳熖妿緺ᜣ䰿᧶䡿朳佘⃦㾢ʀᥥ䠠嫮盳呤儮ᴏ姶௮䑘⻋ℱ㤅㹖拽䱻ᄯ䲎神㷘㊊ᐫ᏾掬〟ᡦـࣥ殳岧廧᱿㣘㑗縲ѐ叨札ပṪ㥔皉扴ົᵯ≽䕛ဪ唁呉厭⠆俕ᴁ䏴烅硠⛀据䩽ⓘ嘦匊樉珻❇戍ᾅ̠ԉ栳乮῀㺼䷾窜暋⣨㐘䝓♤㈒怂煅痦ᦷ୎⼢㘥㆜⒍旣ᱯ嬷憯䆗徒෥渃嫃廧㳯㢥ን ◨ḝាĲ䏤ĴӰፐ撇栁ᘣሦ悜㴨㧵瀣デイ崪㨶ɉ瀘㲷ᕯ湽崦⦙⤻扑#⠪᚛ˀŲ㲹稐⤠䗰᩿䫜犙⬏☖➖睓磉㲊煪ۋ歷䕯╿ᕙ䤩ጅ◤吣៚仦怊㫲璉殍竇櫏⩾ⵘ窤㌜秣吓឵ཱུĥ姒耉瓽悇䛗๼䟽揟㮎ᛰ⮸圢⻖嶙㯤༠៫䙃⣏䅾䱝䖑ጝ䨛䠰ᠻ瞘弲᫪ਕ熽䳈䅮≿ण䶐匂嘒毰⢒佌ậ㬲秅扸㡗䵮㍽擟ඐ㔛◲毊地湍᱊㽺狁洓巇ᤠ㝼盚窗甓༁氛᜹ᱮ嶈孚癞澵濷㼆ӿᵛ嶗!痧燺㟸䝴₹䊥ص潃矛⅛泾᭘䘧ଟ䧫摠㟥⺱復㴊缭糳䲷畎⃼啘䭛匊㘞䯫⟓⺁巫㱔珅毋拗䲎䑏ⵝ排㌟ง䯢㝦県廹㵼й撐՗套㑾⛾⇖ण䷠宪堔湳⃑㺷㯸澻杗㟏᪍䀡ᢥ朗䜞⏍笠矝彁ж繨硻炷冏䃾嗘ẕᔝฆ吉㟰滪屭㡶狕窋狗㆏᩿嗛⎝欀昖ᯯ᯦⽬幚㩖矕瞽䂇㊏˦ⷙ冐䤟䇼ⷀ矏❚嵛㼒簀ᦻ浛嬏汿嚼䀨愵爗ᰈތ⼻Ỡœ㡵栻筷椏፼叜䎛ጒḂ㯥ឺ滧律㡮粭憋䛗䦏⧽㇝粜甿ᷡ寢矮侖忣奖炕滫秗恀暢仜翗┆䷿㯒㠭漹彗㣢ㇽ翛耆䡁㻽㬹瞜⒑緥⯏Ꭳ湃弯㠲糝粛䳗⤏叾翛侒圊㸂篌睺溓巏㧔秕烻眗⊏筼䧘ᾜ㬘縅᯳瞔⼙⷟㴊盁移侷垏⿽倣㞘ᾂᠥず睟㜝崓㲪籣渠⤯Ȏ⋿ၧ➑欆ḗⰘ着ḷ巣㶮竕抛砗〿⏼㇜䄝琣㗾ᮦ睛滌帏㱡皍礧厷䙗瑼৺儓∉䧮߆瞘Ἶ巨籁痰彰⦸ṏ漽Ԉ椒宛㛢⯄坉⻲弣㣪疵猝月峎堡咠ᖗ√塗篐㜼ỽ˵㭇ོ懋煀⛏䍾歧夑ᜑ揿簖ⅸv席㺊筵毧泗┎㏽碛➙ἁ㸆㯾༨滶嵠篶災箋䍗Ⓙ▼ತ妘㤺早㯲㞧澙຦㤄᡹拈ᒇ璱熽䠧䚙䲩᧹2₉乓ῑɢ畞稘⚰㳮完ᩧકⴊ؋➪来乬⃶㯌絨ᐓ䮈滮宍㓼皕᰸㏱ၟ栝伇ẁ㸑ଙ耓欇剎厽彙䴓ᴈ໹ᱷ杋侨ⷎ㽹皯困㰰ᾀᕞ㌼┑弜恼れ㡇漘ᶪᰅ㯃殍嘗ត琌璟娤ء縕偾Ď⿢屪壤㍘ḇ杷磎媾ዙ䀬䬕ᘛᾔ垺䃬㸨䃑祙櫧啸ہ㙟Ŧ礔戊㗫⮷ྌᚢ㺘箊瘳栛澯Ỏ䮼⾠Ԟ䤸簰氊孁ὑ㰠羶焳繇圯Ȿ㱟Ꮬ䔚开⏮ᮭ睷滲㼡䛐૏廽匀ᄾ奝䒙႔㬁⫨㏚ࢥṃᲸ縊猹拠凯㒝䦼檚ሮ䴝咣➼柭ὰ廔穉盢ះ搇డ嵟墠甛ⴘ䁝㏳᭭俸䁬缜癓磷澇ֿ戢暘Ƒ㘄䘎⯩佋Ὅ㷌穼秓皓盯❾攂㝘ᴞ⨖㡆㈾笣伕ϳ嶹珉熷店珮泝楤䢧ῢ琊ߋ侐⚄㰫则綕瘧抯篏䩜㼼✙眔቉〦宿ἒ瀐园矩瑛䁗焏瑟⊟ஔ䘖㷫ަခẠ㹃㭍熽画屯举㫾ҟ殒昃㸘㞮⽱怀㴄穡灋惇䮇ᅾ䈠㋝ᔛഇ㨅⠉⿉侅㷴簑ඹ磐⺇敾ֿ媟⬐㲍䈶埕⽅侕䀊翔ࢋ篰ၛữ⍟檚皟帋㛴枡杫῍㽬箕瞋砓䏏积滜Ú洒⌑㧧堝俻佅㲾㪅瘻烿ҏ乾喠䃟弦́刾␳潾䇷q㪎㝧ↄ㍯煡ܚユ支␳噊ᑧ⾖忐巠ע瓼竑旯殏嗾淘᜔␾琎ߧ保䠐粑㣼ࣴ氋皯㹏撜硣濐㈈௱䟰⿂归待㪥磔ط䶯ዾ癝㆘㤕ጅజ㧔『ᾩ㵘示竣糗厏楏㵿粘ඔᐘᐈ倊澠ẑ㷶缁笳溷問᛾忝Ҟ✒甏෵㏬俴䞙㺷㯩硋殠ハ珠╝䄛༙ᘛ剄码ᢒ当ᷮ紒Û槰૏旾▼㖟⼓嘟叱ွ潣ὠ粺穝繓翯秏⯿矜澙ຓ㘊氍矍倗广㹞綕紛經氏ⷯݜ綘䬧䄺ḇ⠄Ὶ湗帉罟ට櫛痯宎ℼ⤘禕弅᯳ᯔ瀜ᑪ绱紛㻫湷琠㈿俿㥙䯗┡堘搟坾㘡㸸礥簿䰷䬿猿檂ⲟ料∳縉㟤⼲䀘翵㽜ȃ撷粿竿౜┛礓㩀䯬瀁Ὅ⽢㾲羁綽橇䪿䛾檟ᮜᦙ名尖促इ住ẚ㹖籭澷妗惮ϟ䍟ᨒḒ柤埔彲忊㵮羊͛慷紏╾⺝យ甞琕㰆埪柝ỗ㰬硕砇痓䣯໯Ɲ䶛Ἒ娜᠜柋濖彇Ὼ禫珓秷䏏䓟㭟㩣㼚䰗㨖墝枰⺕䊞紭瞭挏樳㡗松淘稦氄塃⾢ῇ㸾㲄㤜㭯悧絟熮࿿•㾗粅縗栎䀏溥弊߃簫磧焏灿ⲝܞ䌒ᰎ௷ྤ⽜㺜㸑纑灇煥沿౿珿䔘ḙᐏట⯠侊缆纍紡緗戧滿᩿⪞⦜ḛ伏橓៳徉ẚ␗㼅絇㸔็䍟㥟ႚଘḑ矸埮䑏㸩絃ד筳繷掿◱亟獟洪嘃叧侰㾻応縬續簷焗杧㢟⎼ም␒紅―矔罯佽㻥穫缷沓䙟擞廝捝㸒揓੃ᒟ⽰僿Ħ緼ࡄ੝最渡审〣堟⌙怅な析{羅綍矂稠╟⤿᜼゘ట⼉俱ྶ䀜ᘍ緈糱ฒᰄව㭡ᒜ⋞ቓ‎䀁凡᠐幪尠縃痍櫗䋿᫾䪞丟ጞ㠖寢➰濶纀㾵竈碒ᡄȯᯟ䚜傚官Ⰾ᯿ᘅ罥㘴㹗㵭籧榟洟䗗淾╟ʧ,簫⏱㿣ࣷ䧿翰M㿮⿣㿪㷫㿲寷嗣⿶෩㟸ϡ⟶䯢濥㷣⟬俤矢翱濫砱困䇠培既䊦䷯翹мP䟩⏳翤X䁀[ࣦ古䀸Ԯ␴執᯿盰挶䁎Ǧ埢Ⱓ緽㿡⟦C෧㿻䏸濶㷹⟬濿㟵Iⷡ䯧៼翥Ꮻ帼秬珿⟧⓸䷺翴ሱ栬⏺㧹秡ϥ毬⏱栭秸䷽䈱㐥ᨡϿ嗣䈶秸䷨珶⠥෱㗬⏬司䷴X毡ϴP⠣灡Ͼᐧ栶⠶恔ሹ恆懰吿⁝恎%恓毬䧡Ͻ栯㐡ϻ䀰⠻恞䳬၌⏥⓼ၓ∡恆ၟ⣻Ȭ恝旦翨柷C濡矸叩矼⯻毯濪叽䐦⯳矨Όש柷矬῭䈢ῥ㯪㻸࿠࿺姬࿧柱姲࿠篦࿩Ὸ៾࿥߫Ῡ࿠忢篺៧῰忿῱㏮៷࿥៧ၗᐴ俬翯෶ ៦ᯧߨ培䛵䁞䁍䨶䟬埪⁝翲埢䁃磾そ䁛ࣻ䀰໹С㿫珣磧き㻯こ埬㟻䟳㿱⿻㿮L⟡K⿬ 練Ϩ翿㿼⁇忳㷥せH糽⁌⏻矸䷳氠ⓡϢ堬.∮嗡ϸ旬⏿恃搡Ϫ恅၍濡⫯Zけ翥时淨灊姱俢翺緪埣ӥࡄ戻ࣴD৿く᯶緯翿ࡔ灋䁗㿻௹䏺灙@⁞䯡灆Ꮴ⁘翥灘矹Ꮻ旣灜⏿䯫⣾ࡁ翠䁖ᛶ淯ࡒ昷⇭ࡅぃ࡝た䊿䡎栰⡃䗧䈣䈠䡙䁊戻䈪&⡓基总埡䟷埫濠㟲௪⿽䟦⿭栬䡂㟫⿪㟿װ⟨䯮⟹߶栧′৴ਾС䈭塾Q㟮灗௬丿௦⟴桝⿦灎ⷦ䡝⟾桀Щ灇㟩䡃E䡒凬矷⟤戮⁉ガ〬⏪棲氬⏤棠恌⏣㟸䷬姤၂⌸䷬篡⁐סϱਥ⁛⁆ࡏ寳䡛刮а䯤ℶ秹樧ࠨ䠺ᡕ㿤棪栭⧤Ᏸ俪㻻䀢⌢尢ᘲᡅ䝾်森㧵ᡚ擣ऱま1ᐸᠰ⻺嵹␭ሦ•廽၈叿埴㯷濢㯽矮柫矸Ῡ右᧯矼῭柺姪ῦ偏可⯼࿷柾Ὺ࿪峹偋⛹ῢ毬៣偃ῥ࿸㧵⁗偁篽Ῡ篯偈じ忼㯽៨俲⧫៬そ㷼积០ߨ‼׹矷ᐾ׶滿㐲偀ᠪ刷㣭場࿻柴椠㿺俹䛡⡉⡊晴㿼䁜㿣Ӷљ㻽㓾稥稡俨@灟䊽у俰寰㣯⡒[䁒灖J෣桏㿿桎䡞㗯桄濠ᡜこX⡍Ꮲ俲翠柧⁗ᗾ၆ựȢ挸䷨栽ỡϲᇺᇰ၄⠿灔ሴၑ忪ᡁ߮)ၓ䧫ᡓز恁к恒怫ਡ⑎恃᧧䑞柸䷪古恔忡Ϩ栺柫ᡟ⑔⑗ᡔሧ㡍ᡓᡓ僼摔淣䡃Ꮀガ᧢㡙䟪㡄け᧠Ὼ㯨偑叴῵柣㡝㡛⯼ы㡞偗㯬毱῰硕偃ῤ硘㧳偑㏼៲硜篰す㧡៮硉య࿩摍堽䑀忠᯺忩㏸ᯢ⁜俺栣槿忿Z⏯䫷эᣠ㰬䁃翩љᎸ呁俩㛢䠧俲ⓥ埭淶呐⿨寫埢䠧埬⿪᧢௴࣭䈸㟺援㟿⡁⿢寴ਨ桕揭㟬桌䯺D䑗䁊⟥㟵桖㟤⟰濭䏱H⁐翡䡙灝^䑈ᡕ᏷៬ᡅ䑞⁋灉ᡀ磫ᡐ姧⁛叧⁝忬⏣⑊ࡖ৪ࡅ⑔ራ⑄ၒ摈ሩ瑛Ῥ⏣⁇⁎⑚矴巫傱ᡁϣ䈪&㠦⌢⏮࡜㡈㯢査၄忷၅摐偁柸偄ῴ偓摇摐࿪偓柷摛㯡偗㡉偊篸ᑏ㡖篸硊២៹࿠䱚ᑕ㏶ᑃ⁀く῾硝篴忭䱳៤俤珣硗㑚᯻䡐呖淹稩᯽࡙信燿䊽䱓ᯯ廵∩ᠲ䠧‮䐳㠣搩䁀凰挦 ⱊ䠸ⱂ䠴ⱖ䏨䑜䡇䁎ᷪ䡜䡂䯱䡊䑁寢恑桟䏻ᑁ䑕䡇対䳬⏤⠹␼࡟⁮偛⑃!߸၇凶ᗷᑊ秬⏫ሡ乱㐢渮懵⑀㏶瑛Ꮻ傺ࡖ䣤Ụ℮㾺恙⾲怴䠲⧼⠺栨ᇬ摟秣ᡊ᱑瑍⁂摎ᱜ㓲၁⁉ᱏᡘ౓䡊њ䷦俺ⱈⱄⱌ䧾ѓ䱌㿻䱐曻᱖ⱑ㗳᣽㓦㿮呕ೡ呋翤ᷠ䑌灞⿢灈㑅ⱌ䑚䡙㑀翱灍㑒䑈矰ᡍ灀汊矠瑎恏翯绱瑆᱂摌㱊摔ሽ㈡ਠ䳸䧺瑛䐦懴囿ᡆ摃᱌緶淲层嗻ϵう緹Ꭳ㱀ᗽ㓪㠷䀶⡂ⱊ戰籏峳䁑ⱀ桔⁉桓ⱓ桝屚䯵㑛ⱚ籗ⱕ灘⏺䳹⁘䷤娭⑁Ϣ汏瑚7籔ሱȵ姧ࡓ籉ᠤ堹ɽᣪၓ瑁Ϣࡒ瑏忢⑑ၛ䗡ϯ⨮䨱栣㠥ਸ䷶砤⑇瑎塐ၚᠡϫ᧫廯ỤᨮəУ9ɳ巿ɔሲự㐡਽株䉒㱏Ꮻ䡒巧䡞ᯰᎬ籈⡖痫䱕⛹Ꭳ䉟禯䓣堪屆㳪䟸䣠≁淯珨⿰䑈嗼㟰㑑O䁆䯫桐矼䑜恉㷽㑇屓㑏屈巷㷲汛灒-塸䷴摔㱇秽⁜摉䉕㱝϶淬≃䱘⡛䉉᛹Ꭺ扏䱉໱哴砣娨≟ۤ≃ࣴ砧䈥手䗹呞局㑉屎≕ⱟ䁞籖籗桋屖䑃㑝硋⟫P汓∰摛汊ᨦ㱈恛灒怤⇡϶ᐩ਻ɕ⇯≐擣ቃీ扚ᡐCቅ'汌所呐㿶淫扊'扚手䉐屇䉅䁙扟⨪㿺᷶⠻䀸ሼⱀᷰ挴C剁ⱚ≜灒㑙届ⷸቁ≔ቇ桅≜ϰ⁄翯ⱋ㑜ᡜ‱⁘棨瑚䉛籔ር史恆瑞瑃秳汊၌瑕ᱚ摐ⱹ䉐⻱ࡐ䁏䡏翯剙ぞ剑ш屙Ꮇ剈䗷翩ᠶ⠴ש糫ѐ䡖牏翹牁刿剈㷶≑桞≋㟼㉙≅Cⱝ≚቟ⱘᡉ䑞汒矸巨汐瑓滶᱐棤扁ᱝ☺ɍ㉟⠧⨿ቋ秠䉃姲᱘扜㱏ੇ瑘⑁ᡋ恁Ƀ⠺⑁䉓∦䉜䉞团䩀Ь䉎䉁困၏痤၈栮哳恝ਡ⁕䩌=䩞ၖ翭ၔ柳濳ၛ濧㧹ᑆ柶㡐ῶౝ摁౟矩్㡈࿵ె`摎Ῠ毡ῠ硘篷ౄ៼篱࿬硘䱎篡ᑜ䱍毶ᑖɒ౓ᤣ៸俸秡䱇ᑏᑘ嘦秳曾积㧡塛⁎ᑝ秿摊擴㏯ే称䱈䠸׻䊨ߺ᧠䀥硌橖ׯ硉డת峮㯽ץ叨尬ᑏ埸㘢߮㧾ᳩ৬㧹߼硖ᩜ߽߲䗫᳼扆淡䗣牐ߥ牟᱆扁剎扇剏ᩛ硋牝䧯᩟䓸籛削戴^к婔䡒籗牚籟版濰ਖ਼F䑚㉎䑌੎㉏㑓灗槡ϫ侬⏯䑗寣ᡙ੓⩚᱀䩓∰扔ሳ戥⁐⠶䩎၅⁝ᑙ㱐牛ᩗ߷ᩑ牁婒擳䉘ᡖ扉滮婊婗㩎埾ɕ牎⡋峰㇬丢籀㉑屈㉈ቕ屍ⱑ≍B㉘੍≊濷婓≎Ϡ㱔ሲ否Р䉑娯ቔሻᐠ⨲㇪ၕᑃ瑁琻勸汊烸汇汋傫㨬⏣恖䐩ٗ恎䉒㧾၃恗䀽ቈ摂㩝瑈㩐徻䩓ᑄ㩙㣹汈根䨾ၞ᧬䙂䙃㉜䉌ㇲ䙖㠡਷㑓Ʉ䩘䷪棱ə၄摀剛ਗ਼㩒㩄扂㱞቎瑁ُ㉍㉄瑄၌'ً傶ᐡᡗɚ䉓䙑䉗C㩖぀仪穏㩁䷠穀ǲ穞Ɍ䟭扏盤籉刽㠮屟䱡届Y෹ⱄ㉑穄ቇⱃ属䡉籄੃穚Ϧቝ灚䳤䡔ࡀ懷⑍#䈤⠶⠠擾၊䩑汋廡䙃5搼壸䷰䉃廩ਫ晖䙒瑕㉋傾濶⠡瑈摀♋橌ᙓ৸䏠䏷ৰ၊㏯⁘汕搿ⰲࡐɟ瑅ⓦ汜㓸摞䳬噟㷭᱅㱂剚щ磰晑淡ќ呆牐挾噟㱔ሣ槫氲⁼䩆婃燣噝᣺䰻噉婖穔晓⿵婔㉀ਗ਼晁籓屎晝穒橜ਜ਼穔㣹ɫ䇴儡ϣ᛹簩㙉ム噋傿爩⾷ረً傸㩎੟㙟☫忩ᡍ৽َ㱗穀烦曷੍瑅瑟ٔ♑㉞ቓ㉋傪瑔⑂♊ၓ忡ᙛ㉍㉋癜㏩癜‵㩍ᡑ㩘䩑恌㩀牜❨牂燶噀⺯噏击晀◫㱄⡂呐挮๋噕剔ⱘᐳ䧫剃燳่晓㈤晘䑘㉛⿪㙉㑒㙌ቒ㉜㉁晍Ꮽ籍拨䧿穌৽時爽恮Ɉ㇭8‭勻2Ǡࡆ性癘棽搧⸻灘癄៾၉࿾ၖ㩑ቜ䉓๗㉎Ǻ⹒汙汊ၗ校⹔瑎Ǩౚ瑜䉃昤恈♒䩖ᙙ癎䙞䠾姸瑅恊ⱐ湐㻲ỡ习湃汎㩚㘬⏲㇪⑘㯯䨹ቇᙌᙛᱎ療㩉ɗ汐绮栽剕濭㩒้♉翶淯๓㱍ᇻ㱓࡞㛠⹕剛淰擧่❺ṛ牋緥婈ϭ婌乙籆晚䑂ቛ婊ቑ晞㙚⁜俨⧿婃琫ᡂفϤ䀰␾၄ٍ,ل恖䐭砶姭⹝噄⠨໦懸栭姴ࡒ堧ᠬ♎㩕幘⹞ٓ∶ɇ⁋幊♛䙜๖矤㠶摌柨⩟橄⩄橙摜⩕摒⩑⯩㡌偝㉖⩋៼姺ῶ偖ῢ࿳ౚ࿻ౝ⩇姭偆ᩒ篫偊ᑏ⩚硙橂䱇࿱ᑘざ㹅ᑃو姳忢瑍硇ṍ槠幙䱅䉕䱁䗠幒牟㩘婐穉刾ṓ盩⑫巼䏯俵俤Ŏ䟵⡔⿩䟼⿳⡛呉㏣䟿呙婐ቐ桙⿺㟢吾㑃㟢㑌晊㑅屙桗⿰䯫Ŕ䯵穙穞灕穋婖䡔੕繋穞㉋汓懪ࡑ䈢ᠠᏻ灗爰Т幂渠␥䅌ᙕ♉ᡝ種栲氳⠣痼ࡍ珷䧾ၞѿ嘳ɖ♀癏也幖⅏䙟ੌ⏢⹍僢噙橋瑖࡝᱆噓᱙䛻瑲緱噍ぅ๗⋲ŝ䧪੔ř埻痤T慊ō呍⡃呔揲⿧呚⿯呖⿸㙈乒㟹⿴䅃婍ⱒ䅛桚乆濽ࡒਗ਼橍䡞䅝䡌㹈練ృ⡑摎繌⩟၃矼>㡎౑㡞叹㡜偕㡝㹍㯳㹓㡝ీᑕ⩟㹈៣⩈繀䱂ᑓῢ硜繌䱋࿡ᑘ橑硁橀ᠼ橍ᠥ繐ᅁ汋硏橂װᩈ俸ᩇ氮ᨠі㯹ײᩑ㯲ы⅍㱁䗪慗繝♟繓♑9䑊⇹䙖ṗ壯៹⡄⿱䟶ᩎŋ呇ᗩ慖௪≇牕ŕ_䟳慜乂䅓Ṋ䅏慒⁖痭Ᏻ硎ቔᅎ翢ᅊ㹊ᅚ兆ᅅ᧮㡍摉㹙ᅅ㹂偙ో右ᅂ汇㹅⩃⩈ᑀ織篴ᑈ兇⩛偕瑔䱒䱒繐橜ॊ党柶䱎兙㻮㙛峼煈ゥ兗硓兌ᩐѝ煓᧶㠡ǫ柯摀ㅁࡕ䉏䫾ㅐ婊牉噑削戯៽ᛧ䀩執俦屃࣡忿џ䱥⡆慆řㅓ呁慑ŗ⡐义ⱏŎ㟴乞㗬䅉[慐煗慁ॖ䅇⟿ⷡ䥐幄ᅏ䩟寺煒㡙矴⩟濾㹆౞叡㡃摆⩃㯮⩅౓煛㹇㡇煋౔毤ᑟౄक़兕ᩍ࿪硜兖硂繚ॆ䱙叾橛ヾ繇ᙛ⯮毡兔珺䥆橄塎橜ࣩ楖秣繘牐䥈ṃ楔ㅂ埧㱐挪⥒婑牖姨㰫廧噎ṏ翺ᥞ稼_珥䥉ㅃ⡕ㅍ䟯ᗹ慓ㅑṛㅙ㷷ㅈ੐⥅㑚㙕≛屘煉晟屔㣵⅁癁ٕੇ瑙䩔㹜剀䥋繉磴Qᥖ᥄᥌Ṕ⡈䡊᥎жᥟ䉎ᨤɖㅔ≐㥄灟⏺ō᥊㹃ᥛ⡋᥃ㅛ䥊籟᥃慐奋慏㟦㙌奌⥝寱䱇␰幍刦Ɍ⏪湕䓱汓忣㉞簶湎␹໿㉌ᅑ\"㹐⩁⥂౎煙⥖ᅑ煑㹇矹㹑ో⥝ᅚ偍㹋煟⥏㯷煍⩟ᅐ繐॔楘ौ繝࿢繀橛࿣㧩ᑚᅖ्兞兌⥉॓牚㹒⯿硎⻣ज़⥘ћॕ忭౗䒢愠ṉ࡙䛴ℤɄ䥏繚牜䥃ᓴ㥕ф摊⥜穟♑ 湘ᥜ㥕ᥝ⡊㥃䥗呎㥀቞積ŝṖ灍ṟ䥋ⱔ奒ቚ䅆乖濽楜⑍䡖䕀䉇砸⹕ࡗ灔㘫㙖၉㩘䀴ᠮɅ╞⑄ᅏ幘䠣㠷湊噐牞⥁摑⥖Տ၁煂⩍⥑ᅃ⥅㡋摞⩗⥉⩛煏祐楖࿸楔៨॒៤ॄ䱑毪楞ᑆ楆Ձ祊⥅楋ῧᠾЩ㡘ᕍ楆⁃楕⠶橍囩䕈ᕏ刪俻ⅉ磱䕜⑓奙๙噊戩ᕄǷ癔癘㥓ᇩ繈㰺慐௵䥝ᥝ䕝ㅓ䟵慇䥘乀奍屟ㅈੇ慒濣㥛⟸ᅍ瑓癔癈㩃矽⹄⅘ぐ㹀๚做恗⹀娫䳸⹞зሡ石⑈㹎⅄⅛䀡ਤ♎ᙍ珡਼㕑ᑊ㕋╌)⑑ᙛ汛⹜)⑑㡑⑚㕒♍僴ᠲㇶ䩇栠畑䩔⑖⠯噁奞䳼畛搶$噖ၝ╉ᡚ䥖⠠ɟ乑忸ԡ乕畉⑔砥ᐠ扝搥㛵㙍৲瑞♓∤烣畓∥ɉ栶ᡟ柡ϰ栰⑝癏㕁敊⑋╘㏦懡畕㙄篹⑄ᅅ൛畖䩞(栦㱄⑉䉀敖栶့怯樧ロ忿ᕒᕜ౔9史䵅刭ᾨ໮懸䋱繅忢秹⾩䵟凥樫忻⯯ᕞ䗢㏷䵍䵌毦⯩祗戬叶՞柼敊偍煓Ջᳰㅂ扙䛾䵍♔ᥜṐ挩ⵝ᛿柧ᕟᛸ៥ᥐ啒㥟基㥑慇⡛ᥞ㥉ṑ揪啉穅㥘⁍㥘╜套Ṑ幙⅓凧ᡙᙓ假⁄ɟ䑁╗╂๜㹀敎Ŗ煆ॄ敀偞ᅉ煕祅煝祒ῦ敃㡇祃ీ楏㹈楀兘՛⩍敌Ւ楜॒Ւ兗敃篾ᕈㅉ磬毬呀慍ᕉ刢㏿䉛䀣䩋ⵟ䊰⠣䩙䕏ⵕ䕀浄啘浓䕅ś䕇ㅉ㥚啟䕂乍穝㥔翳穖乏⣶ᕁᡖ䩘䙉ᡊ忪ၝ浚䉙⾬⏨ɀၗ穇╛商⹆⹕恊忨ᙖ䙑㵞仾။棭൚䉙砵╇䑍䩒嵗䩕၄ీ⩃၎祇濩⥐ᵎᅒⵇ兊⩍祓⥂ᵇ⥊ᵏ⥆ᵑൟ㡏ᅈ硅敄ՙᵋΰ敗Ὼ繝ᵇ敖繁祟嵙ᅘᕁ吻㠽ᑌ丸䙅⩐᯸䙚䗠᥅奀⺿㵙ⵋ奐慃ᓴ嵋෼㵃⾡ৠ⓼嵖緶㠧栻̀啝呖ŝ䥐㟨浖㥌啋ㅙ嵑㥗䕎籆啓婄⥞啛嵆䅓㥏෰н栺⥙啘䷸㕓幀๋䅘⹀㹃啎㵝⅊ᡕ᧤怶嗶ဪᙏ╒๗浆䵆㹁祂絙祊ⵙ煊ᩊ敍㹛摃祚ᵇᅟ祍絙敋⩔硋絔兜Ջ敋偈橓ᵕ矬ᕍ䍟◿ᑙ奒剘ㅋ͋䵟ᵌ᥎婟͐䍄慃⾨⨠㏷͖牟͓捈䍖慄䍞慌䍓䥄测䕗Œ啕嵒浞䍘⥆测Ṅ╟慙晇穖੆ɉᑇ≘⍇乍幑契♞ⵇᩕ套捂䠼࿩捕ⵅ捃捀卛࣢堯焻捑㻦㌷ⵘ䍍䥈ፋ⡜䍉Ņ慊䍜፝慖䍂䑘╖啑䍅穎浏婄ᡟⷽ䍎䅋%(畆㠨槦ᡍᡎ䨭凨畍䨮畛⌤㕁㕟䍚ᙓ⑕ፈ湞㵄⍚⍇浘絞摏浈敁⍚ౘᵅ祄偖絍⍃祃⍗ज़ᅑ偎ᵉ敁ᵄ楉ᵈ䱝敌免ᵂ兀́硃篬⥈㍊ぅ䱎捂㻦㌨卛奙Ꭲ卓ᕏ廳忦䙎䕖婋峬ୋ㠺穒≙䥆嵎慂⿸ፃ䕒䍗ᥚ䍜浒ፊ晝嵀煖ፈ煁啀ᅇ㑛㥘ᅖ峽⁄䭔⑘爽⁂䭊㱅癝☡㕗啒祈䵇㍌ో၌絘敐獊絇灞౔獕ᅚ敁絛祉絛⍑故偎獃絁獔繛絙獏絕獌捐͆ौ橞՞ख़䍌煉䱗橇硜⯤ᩋ兝՜獟㧤чॗՓ㸠䕔片⅚ୁ汅ᕃ♄令歊෽㓶昰ᙎᥗ壦歄旿捈啍䕙୔啙Ŝ啁㥃ୃ卑⟻屛南୔⥉⭁ፔ煐䭜珻们䭞䳼᭍僪䭞䳺᭖³ɇ幃㉔͈⍝㍅⹋浊祆祄結敞祀ᵝ䭁ᅆ経ᵎ絈э堡⩋㹎敗祐ᑀ՝絟⍜ᑔՂ⭘捅獚楆⭝獆䱞⭐秾䱐ᭋ㥔᭙्⭇濣⭝ज़⭚׷⭇Ց⩊㨿Շፓ㩉磡歏⅀屜䕄婗䓷䈶歟禦㿮╊半戹㭄䕖區፞卉୑卄ፑ嵃歌浉⿻歝ⱍ≏歈╎ፏ卜⥍䡀๟囤ᅓ寲ᯭ汚䉄ᠻ⛬⏻爹ᡋፎࡐ歗䡙䛽㭌㥉๜歗壷筚䕛㙞䉝搳္珦ṛ差䥃磸燴ⱜݓ⏺嵎単啕歁嵕୆≏᥋歀╎䍛ୌ筊㉏ୃ孂奋≇Ꮆ珧ᡞ簬㍉ᠧ⾥⁚㍂懭瑎㍁ᡁ᭘䷯噉⾥ⓧ◡䭛ፖ捆๐Ꮆ݌݂ݙ͕ᕂ䕑;䝊>݅珽㓶怣秵㭗滷义歟ⵙ䟰浏㭍ݐ㉍升䕋ݓ华ፗ݊也୑ፆਖ਼ǩ㵙㡚╉᭍㉆㕏⹕筊∡᛭䝓筜㭙♀⺼❏䝀ݘ䣶杛ᇲ绢ୃ燻ᗡㅂ㥖嵎❞嵂䍝歕協㙆䍕❇歋十䍟歉䍖㉊筚䳤⠤ᅞحፅᭋᡘ杋䀷ᨱਾ၉幎␬怵੉奇獓䝓刭杔䕌ㅖ㭀ő;ᗵ珧琲❑'珦❓杅ㅛ杙升ᥝݝୈ筐ᝄ筗歄᝜筟ݜ᝗嵄㵡ᳪਠ祖䭀๖⥓⅃䝁ᕁᯭ珮杜ㅈ❢坃䗰䙎歏旺㝝杅䕑୞ōㅕݗ杍୙❅嵘筈奘筎啗卋❒奞໶᭜‣੓僰睇核睓ᝓ繗獀⺹䅀䏬㝀坂ㅆ睕堦呒怹䑅杗䷶呄ㅑ݋㭙ݗ㭅୕㝞坝㝀ᝃ嵋㝉均㝜䅒筕䍟ⷹ䑉啁⁖ᡙ㉁َ䭁ᝍ癒⹍᭑䭎摙䭘⩜ⵀ獅⥈獙⍔ᵕ⍇䭝⍒ᵟ䭌孙終字⍄⭚孎㏶孈捕ᵊ⭑孊ड़捏濵孔㈽孜᝚ཛᵁⵑᕃ睚橌歜㝑呅睊慙睞ㅌ坙稸䥓㭙歎嵅݇杅卍㝟杓ݘཊ浑籍址ᭃ坌╓孎䅋䍕㙞ཏ坃㍝汅㍂杀塉䭒ᅟ㍇ᭇགྷ䭝⥚⩌獞絃煑絔佐⭆獘⭈՞獀捑獅ᵆᑁ孛敉孚䱙余硍孂橀䝟ⷳ硓佗ፀ⺬⽙䙏ᝅⵐ୐挼Ὓ㥟禲⾦㝃࣡ὓ埾ᐴᓢ曲Ḥ怩ȳ哶໠糨ᛲ晢㣫校὚㣥吰䎸磡Ỹ㑃圮ⵈ㝇ᵋ亹὚Ὂ戡Ὅ滺继݂͊慆ݙ彄曢ᠥ7㰺␵Ὄ=Ὑ䨳Ὗ䳺ᐮ湟塆䗺嵥糶⯸盷ὑ绯瓢〦ྪ材Ṛ擲㽘南滣彁緿◡们坊㠳㽄更㽆 㡑२㡗㽓搻彍吡⫾ሱራ筍䉉␤罞彉刧㽋⧲仹燸᥌坙йᕁ僫彗㰦ధὊ网㽐䕇ᓽ罀㰵͓燣楟禴-睗壢Ó⣺㽛䠷⣤㵤䇠㠷䇦ぎӸ㧧ᓺÄÔ?禳∲Ø䣧Ú嵙ᐠ⨢刱ᐲ桍䇷㰪ᐠ滤㣻≂⛤䇪糽Ǵ3∸彅❩䃡佥䃣瑪õ૪礳嘡䋸㛼ၱ稨懮䣧姷㋼㒮͚๘⻺⧡㓼䀦೰坓∻ÇÌ块⺾㝆∨㰪਻$䃝䯸栩拷㳿父㠣䈾ဨ⧣娻὘相㵴⏺⛴淮䃅䳶㸷⺩䃏ͩ惩ൣ惢ያ䃙縧䃌ᛯ䃟⸠⃎䔠♯㋢嵫筂⃐⓱⃞罚❿禠$䢿መ樰哀塠嫀噶橠嶾滄浅毀圠࿀壔ఘŬ杤拰浠叱歲रǨ೬恿ᬈਰ厀倲⹊&⑦ųᏢθ͈ខ⁈⍢ͣర嶐丰⍢搘ഽ⣐淡昀剀刿ὸ栀嶄愰堰娰怙䀠Fࡿ慤᡹ࡲ偼⁳+ࡹ偿ࡳ偱䀧偰ぺ䡴窋羿zぱᎊ䰹ʏ⁲$ᡳഅ҅笩桲䓍桳䪊ᡸࡴᡴ和咆⮸䀡咅犇欻縬࿡⁶熆&簡紇劅♉ࠥ㲹㾿䀉㮽⻋䤣ု܈኉㡽ၱᢰѶ㡾㡺澱焱粉㡵㡹ᄳ㡲䔯ࡷ咈硼硵䡰㰦硷䨁硵綳硷硽㊉ѸѾ和Ѿ媆䀬䞆⮰⑲㎇咅爢ᄋ⚍▻䤣坊氲硼ဤ刾ⰳ㮉⁰䤤䤬擈㔤産擦⑳㒌↧㒂㚉瑧妠埧಍碬琢త㚈ᆄ䑩碦⑹暸俥璋㴡欨၏ါᆇ潁࠭⿋爥䣭否☤䑠㐢埬㐡ဠ㊁ု⺋概溋ࠣ␪冋憄欭∏ȯ⌌磌呰䲀傥ಂ㒬į❋縠災⊥呹暋呷窏呿悱紤㑲㑽憆㑼䈢‣㬳⟃㑾ʪၻ┃஄ޅ它䪌⑺徸䀬⑱ẅ媆½ζㆈ㪂樽眏琢ู⊆ᴮ爩䢌䠦唁چ〡㨯㡲纄Ⱳᰯ㡷咄ᰢ䴨ᮎ☭㤧䡺摳㺅㇎䢅綱䱽౵杮ẋ卂q汳‼噋䁹焻汰梇咈攦硋劋䡰㝣⑵⠡ほ羹硿Ʒ䞂䀥ފ㲸ኋ塇౴⑎媎怠ဦ⮾屲⑲Ọᱸ㟪ᱷ‡㤡ᱹஏ羴椯ᱸ℩ၵ屷౵屿糭ബᡱ䊋㱹氃侸⤬᪋ᾱ爮搣Ɀ-礡ᠦ㨮ᱷ怤ډ塻㱶孡⾊縧焣礨⟂恿俎ψႄ⿂ႎ䂤桷䁍ഩ៧៮氩䨡ဩ籷〭硊⌮౵✉㞌㸩ၰ籸ࡻ㱴澿琡␧㱴ֺ઀؍礌Ᲊ倬籽⚀摶㨬䁲㤸Ꮋ焣䪈й≷౶扺≿糭殶洆⮳扰ྉᄴ籲米䧩摼㺊㺈㱷籲䑹塿扳塩摼獯㑱䮣ಏ㎠ᑻ紡欬ᑶ㰯Ɔ㏮Ρᑷ䰠ᔭ☡ဣᑳ枯ᑹጭ㑲呴䅌瑱呲碦瑳帡瑼଱素㑳瑾二㑺㑻࠮㑴౵㑹৊౳㗂䄠剳⼨瑾㉾味ƭ㉳呷呰牱ါ瑲牶特㑷欆ᛅ牾溅網㸢扵杣ቷ౳ቲࡼ犆Ѽ>ࡸ⊉ᄴ圅ࡱ⤥偿ᖉ搿簯䡺,ࡿ䨤⡹埁兊ύ楍嵉㦄灻索灻ᐦ灲攡灿⒆呩冃䪋桲~⩱桮媀ᡱ䩼䱶澲ᡳ䩲樷䩾ᡲ縯㡼⩹塻橿梎ɱῄ俈煁⋏⩽欭恻Ⱑါ恰埯恹䔍匉灱橶☤㡳䑻沀᩷橺ठ ㊺䀸⪺䍚⭂ⱑ䃚⫚⧚⹴੒甪ド䣄Ǔ㒂ⶁ੨瀬ߚ⻚⩚⹄㈚⧚〜柈͐͐ӑ㔄ܠ倁☦⴦⽁ο䴘琂ז犦⪂璗ジ䱦⨦ⰴ㓈㜦⥬⣢〴㉄j㙠ӂʜ㇦ⴰ瘌㇦⭦⹨ċలʠ߬⣦⡁ܤⲦ⵨݆⼒ӆ⻆⤠Ϧ⸠F⠷‴㒆⳼چ⩦⺑䪉̆⣆⾒߬⭆⿲烠ۆⰃ哦⸺⻦⢆⬶⦆⮆⤆Ⱙ挆⮶Ⰶ⮬⹶⫴眶⻤㌆⪬䂶⯣㊶⯆⦶⹨Ƕⷦⶦ⾆⡦⢆⹖⹆⹄㛶⵨䄶⽺㛶⭬㌀瘶⬦ⷆ⫪⿆⩖Ⲗ⣬㞶ⵖⱶⴉ⼔㌖⵶Ⱘ〖》ຖ⨦⿬㆖⢦⻦⢮⦦⯒⩠ŕf⦮ⶳᆛ㘮⢮〜斴ۨތȉàαqǆ⪮⹩惮⫮⸰׮⥖⮮⿦ⷖ牎⭗Ŏ⾱Ȯ⤠⫎⻮ⵎ⽮⩐؉Ҝ撓ڞՎ⿮⫦ⱎ⦎⾠Ύⷩഎⶆ⨖Ⳏ⸎⮠ࠎⳂ㐾⹇㘌㖴Ծ⼾⤎ⷎ⺎⸉ԎⲶⶖ⻢࣢ㆾ⩾ⷎⶮ⫁Î⺃ヾ⾠Ҿ⭣㐨⿾⮠ʎ⽺㉔Ⲯ⼎ⱑ䃞⻾⦔Ъ㊜㇞⹮Ⲏ儠⣞〜摨Ӟ⺶⹩枞ⷞⴊゞ⯎ⱎ䱠ޞ〜憒⤞⡖⹩愡⨞⮵㚪ʜァ⪞⹦⨳儡⸡ⴡ⮖⣢㞨͎⧾⿘⦡〞⠳䭡〜晪ф⯶⵾⮙౑䟡⽡⦔n⺃㕁⫖⣤㕁〜憰ˁ⥾⡎ⱑ䟁⼂́⾮⾦⺃ㆁ⹧㎡〆⩑䗁⾎獠١⭾ⷙఱⲡ⬖ダǙˈڜ⯀ˈӰҼⱉҀщƦ֌䴱⨁⮬⼖盤㎨Ҁ疨޴ڀ猎ⴞⱑ䋱ⱨǱ⯱⨾⽎⳱ݦ⤠ɐɄʈɄ Ĳሤ杔娣⃌娦搢ሧਢሤ搢ሠ\"䤲ʰ㤲ͣᒠ8Ĳ̄Ĳ¸ĲʲĲ ɉढᔢⴢ䱷㾴䀡模ठ!咩Ʃ䲩ä浄沩 Õ㉐̈䙊♋塊珒䵁Ջ㩋墭᧽緽穊恊櫳⣼啊晊㯫ㄢ椙䖠䂀䒠宍届᾽⏁䞠䒠㯲‡挍㹁Ⱌ噬枡浠䒠循Წ嗭㡀眍㣫燭፜㺳ᚡ䨣絀̉ᕊỜ䟪‫䭊泼ᮡᒠ㘼厠㾽ొ埫楳ᭋ孋Ể磫ᩁ幋㞠䒡焠瀡ỂṀዡ⤡ቪ䅊䧀㹊០佋㹁⤡劓煋Ⅼ態ᓱ㤡嚠秪†癋ᆡ祋ř⩀牠孋㇁Ể叫䒬⃊咠䝊ᭋ⃋䑃႒泥竪⡋澍݊嶢❊†杊繠䶠ᝊ坋㘠㣋ᚠ㝊橢†睊瓁㹀Ṁ㬭幊០完哋ഽᚠ潋䥀ඌ†㨡Ⅽᮡ慠彊況禂⅋㽋箠峋ᚠË慬峋ୋ䃊棋太橋ī僊孊ቑ榍㝪噁ಲᔘ䴭䶍➼⠽䠍᱓劌Ὣ剜彪涍䕋⃒֒⃳も綪ᾭᜬᶲ〪㼼䫓㈀圭巭ುᬒ㐠ᫍ㍐㚽侼䶩╪嚡ゃ⺠᪡溠㱀⿠嚠籡Ḫӫ拳เ媽㳭஁廊垡㻋ᚡ㤡犠☠᥊滋ǋị⃁᳭恡ᑡ㤠ⴡ⃪㇊ị䇊ো䰍笪燜嫋仁䛋怣჊᢭秋墭⃳㋊䵁○ྪ┽曊叓㼪䯢ㄓ䄙䳭䬐໋Ⱌ烑介䗊槊䇊廊⛀懊嚡绊㖁槊巊㻋璬䧋ᇋ凊Ǌϋ燋短૓䧋映庡滋᷋Ꮚ৓塪桝़梴̈ᗋ拊‫◊䃫⏊旋ࠠᇊ凊呪⊍㫼ᛋƃ㗋ⶍ痊益䷊
... [46115 more characters cut, run the example to see the whole response]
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
{"type":"response-file-analysis","format":"json","id":"1","results":{"parse":{"files":[{"parsed":"[1,1,1,6,7,0,\"expr\",false,\"x <- 1\"],[1,1,1,1,1,3,\"SYMBOL\",true,\"x\"],[1,1,1,1,3,7,\"expr\",false,\"x\"],[1,3,1,4,2,7,\"LEFT_ASSIGN\",true,\"<-\"],[1,6,1,6,4,5,\"NUM_CONST\",true,\"1\"],[1,6,1,6,5,7,\"expr\",false,\"1\"],[2,1,2,5,16,0,\"expr\",false,\"x + 1\"],[2,1,2,1,10,12,\"SYMBOL\",true,\"x\"],[2,1,2,1,12,16,\"expr\",false,\"x\"],[2,3,2,3,11,16,\"'+'\",true,\"+\"],[2,5,2,5,13,14,\"NUM_CONST\",true,\"1\"],[2,5,2,5,14,16,\"expr\",false,\"1\"]","filePath":"/tmp/tmp-2256408-hD2BwnUePn4J-.R"}],".meta":{}},"normalize":{"ast":{"type":"RProject","files":[{"root":{"type":"RExpressionList","children":[{"type":"RBinaryOp","location":[1,3,1,4],"lhs":{"type":"RSymbol","location":[1,1,1,1],"content":"x","lexeme":"x","info":{"fullRange":[1,1,1,1],"adToks":[],"id":0,"parent":2,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-2256408-hD2BwnUePn4J-.R"}},"rhs":{"location":[1,6,1,6],"lexeme":"1","info":{"fullRange":[1,6,1,6],"adToks":[],"id":1,"parent":2,"role":"bin-r","index":1,"nest":0,"file":"/tmp/tmp-2256408-hD2BwnUePn4J-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,1,1,6],"adToks":[],"id":2,"parent":6,"nest":0,"file":"/tmp/tmp-2256408-hD2BwnUePn4J-.R","index":0,"role":"el-c"}},{"type":"RBinaryOp","location":[2,3,2,3],"lhs":{"type":"RSymbol","location":[2,1,2,1],"content":"x","lexeme":"x","info":{"fullRange":[2,1,2,1],"adToks":[],"id":3,"parent":5,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-2256408-hD2BwnUePn4J-.R"}},"rhs":{"location":[2,5,2,5],"lexeme":"1","info":{"fullRange":[2,5,2,5],"adToks":[],"id":4,"parent":5,"role":"bin-r","index":1,"nest":0,"file":"/tmp/tmp-2256408-hD2BwnUePn4J-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"operator":"+","lexeme":"+","info":{"fullRange":[2,1,2,5],"adToks":[],"id":5,"parent":6,"nest":0,"file":"/tmp/tmp-2256408-hD2BwnUePn4J-.R","index":1,"role":"el-c"}}],"info":{"adToks":[],"id":6,"nest":0,"file":"/tmp/tmp-2256408-hD2BwnUePn4J-.R","role":"root","index":0}},"filePath":"/tmp/tmp-2256408-hD2BwnUePn4J-.R"}],"info":{"id":7}},".meta":{}},"dataflow":{"unknownReferences":[],"in":[{"nodeId":2,"name":"<-","type":2},{"nodeId":5,"name":"+","type":2}],"out":[{"nodeId":0,"name":"x","type":4,"definedAt":2,"value":[1]}],"environment":{"level":0,"current":{"id":168,"parent":"<BuiltInEnvironment>","memory":[["x",[{"nodeId":0,"name":"x","type":4,"definedAt":2,"value":[1]}]],["#sink:output",[{"nodeId":5,"name":"#sink:output","type":4,"definedAt":5,"cds":[]}]]],"globalEnv":true}},"graph":{"rootVertices":[1,0,2,3,4,5],"vertexInformation":[[1,{"tag":"value","id":1}],[0,{"tag":"vdef","id":0,"source":[1]}],[2,{"tag":"fcall","id":2,"name":"<-","onlyBuiltin":true,"args":[{"nodeId":0,"type":32},{"nodeId":1,"type":32}],"origin":["builtin:assign"]}],[3,{"tag":"use","id":3}],[4,{"tag":"value","id":4}],[5,{"tag":"fcall","id":5,"name":"+","onlyBuiltin":true,"args":[{"nodeId":3,"type":32},{"nodeId":4,"type":32}],"origin":["builtin:d"]}]],"edgeInformation":[[2,[[1,{"types":65}],[0,{"types":72}],["built-in:<-",{"types":5}],[3,{"types":4096}]]],[1,[[0,{"types":4096}]]],[0,[[2,{"types":4098}],[1,{"types":2}]]],[5,[[3,{"types":65}],[4,{"types":65}],["built-in:+",{"types":5}]]],[3,[[0,{"types":1}],[4,{"types":4096}]]],[4,[[5,{"types":4096}]]]],"_unknownSideEffects":[],"_ambientAccess":[[5,{"reads":["#options","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}]]},"entryPoint":2,"cfgEntry":1,"exitPoints":[{"type":0,"nodeId":5}],"hooks":[],".meta":{}}}}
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
{"type":"response-slice","id":"2","results":{"slice":{"timesHitThreshold":0,"result":[3,0,2,1],"slicedFor":[3,3],"freeNames":[],".meta":{}},"reconstruct":{"code":"x <- 1\nx","files":[{"path":"/tmp/tmp-2256408-hD2BwnUePn4J-.R","code":"x <- 1\nx"}],"linesWithAutoSelected":0,".meta":{}}}}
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
{"type":"response-file-analysis","format":"json","id":"1","results":{"parse":{"files":[{"parsed":"[1,1,1,15,10,0,\"expr\",false,\"library(ggplot)\"],[1,1,1,7,1,3,\"SYMBOL_FUNCTION_CALL\",true,\"library\"],[1,1,1,7,3,10,\"expr\",false,\"library\"],[1,8,1,8,2,10,\"'('\",true,\"(\"],[1,9,1,14,4,6,\"SYMBOL\",true,\"ggplot\"],[1,9,1,14,6,10,\"expr\",false,\"ggplot\"],[1,15,1,15,5,10,\"')'\",true,\")\"],[2,1,2,14,23,0,\"expr\",false,\"library(dplyr)\"],[2,1,2,7,14,16,\"SYMBOL_FUNCTION_CALL\",true,\"library\"],[2,1,2,7,16,23,\"expr\",false,\"library\"],[2,8,2,8,15,23,\"'('\",true,\"(\"],[2,9,2,13,17,19,\"SYMBOL\",true,\"dplyr\"],[2,9,2,13,19,23,\"expr\",false,\"dplyr\"],[2,14,2,14,18,23,\"')'\",true,\")\"],[3,1,3,14,36,0,\"expr\",false,\"library(readr)\"],[3,1,3,7,27,29,\"SYMBOL_FUNCTION_CALL\",true,\"library\"],[3,1,3,7,29,36,\"expr\",false,\"library\"],[3,8,3,8,28,36,\"'('\",true,\"(\"],[3,9,3,13,30,32,\"SYMBOL\",true,\"readr\"],[3,9,3,13,32,36,\"expr\",false,\"readr\"],[3,14,3,14,31,36,\"')'\",true,\")\"],[5,1,5,25,42,-59,\"COMMENT\",true,\"# read data with read_csv\"],[6,1,6,28,59,0,\"expr\",false,\"data <- read_csv('data.csv')\"],[6,1,6,4,45,47,\"SYMBOL\",true,\"data\"],[6,1,6,4,47,59,\"expr\",false,\"data\"],[6,6,6,7,46,59,\"LEFT_ASSIGN\",true,\"<-\"],[6,9,6,28,57,59,\"expr\",false,\"read_csv('data.csv')\"],[6,9,6,16,48,50,\"SYMBOL_FUNCTION_CALL\",true,\"read_csv\"],[6,9,6,16,50,57,\"expr\",false,\"read_csv\"],[6,17,6,17,49,57,\"'('\",true,\"(\"],[6,18,6,27,51,53,\"STR_CONST\",true,\"'data.csv'\"],[6,18,6,27,53,57,\"expr\",false,\"'data.csv'\"],[6,28,6,28,52,57,\"')'\",true,\")\"],[7,1,7,30,76,0,\"expr\",false,\"data2 <- read_csv('data2.csv')\"],[7,1,7,5,62,64,\"SYMBOL\",true,\"data2\"],[7,1,7,5,64,76,\"expr\",false,\"data2\"],[7,7,7,8,63,76,\"LEFT_ASSIGN\",true,\"<-\"],[7,10,7,30,74,76,\"expr\",false,\"read_csv('data2.csv')\"],[7,10,7,17,65,67,\"SYMBOL_FUNCTION_CALL\",true,\"read_csv\"],[7,10,7,17,67,74,\"expr\",false,\"read_csv\"],[7,18,7,18,66,74,\"'('\",true,\"(\"],[7,19,7,29,68,70,\"STR_CONST\",true,\"'data2.csv'\"],[7,19,7,29,70,74,\"expr\",false,\"'data2.csv'\"],[7,30,7,30,69,74,\"')'\",true,\")\"],[9,1,9,17,98,0,\"expr\",false,\"m <- mean(data$x)\"],[9,1,9,1,81,83,\"SYMBOL\",true,\"m\"],[9,1,9,1,83,98,\"expr\",false,\"m\"],[9,3,9,4,82,98,\"LEFT_ASSIGN\",true,\"<-\"],[9,6,9,17,96,98,\"expr\",false,\"mean(data$x)\"],[9,6,9,9,84,86,\"SYMBOL_FUNCTION_CALL\",true,\"mean\"],[9,6,9,9,86,96,\"expr\",false,\"mean\"],[9,10,9,10,85,96,\"'('\",true,\"(\"],[9,11,9,16,91,96,\"expr\",false,\"data$x\"],[9,11,9,14,87,89,\"SYMBOL\",true,\"data\"],[9,11,9,14,89,91,\"expr\",false,\"data\"],[9,15,9,15,88,91,\"'$'\",true,\"$\"],[9,16,9,16,90,91,\"SYMBOL\",true,\"x\"],[9,17,9,17,92,96,\"')'\",true,\")\"],[10,1,10,8,110,0,\"expr\",false,\"print(m)\"],[10,1,10,5,101,103,\"SYMBOL_FUNCTION_CALL\",true,\"print\"],[10,1,10,5,103,110,\"expr\",false,\"print\"],[10,6,10,6,102,110,\"'('\",true,\"(\"],[10,7,10,7,104,106,\"SYMBOL\",true,\"m\"],[10,7,10,7,106,110,\"expr\",false,\"m\"],[10,8,10,8,105,110,\"')'\",true,\")\"],[12,1,14,20,158,0,\"expr\",false,\"data %>%\\n\\tggplot(aes(x = x, y = y)) +\\n\\tgeom_point()\"],[12,1,13,33,149,158,\"expr\",false,\"data %>%\\n\\tggplot(aes(x = x, y = y))\"],[12,1,12,4,116,118,\"SYMBOL\",true,\"data\"],[12,1,12,4,118,149,\"expr\",false,\"data\"],[12,6,12,8,117,149,\"SPECIAL\",true,\"%>%\"],[13,9,13,33,147,149,\"expr\",false,\"ggplot(aes(x = x, y = y))\"],[13,9,13,14,120,122,\"SYMBOL_FUNCTION_CALL\",true,\"ggplot\"],[13,9,13,14,122,147,\"expr\",false,\"ggplot\"],[13,15,13,15,121,147,\"'('\",true,\"(\"],[13,16,13,32,142,147,\"expr\",false,\"aes(x = x, y = y)\"],[13,16,13,18,123,125,\"SYMBOL_FUNCTION_CALL\",true,\"aes\"],[13,16,13,18,125,142,\"expr\",false,\"aes\"],[13,19,13,19,124,142,\"'('\",true,\"(\"],[13,20,13,20,126,142,\"SYMBOL_SUB\",true,\"x\"],[13,22,13,22,127,142,\"EQ_SUB\",true,\"=\"],[13,24,13,24,128,130,\"SYMBOL\",true,\"x\"],[13,24,13,24,130,142,\"expr\",false,\"x\"],[13,25,13,25,129,142,\"','\",true,\",\"],[13,27,13,27,134,142,\"SYMBOL_SUB\",true,\"y\"],[13,29,13,29,135,142,\"EQ_SUB\",true,\"=\"],[13,31,13,31,136,138,\"SYMBOL\",true,\"y\"],[13,31,13,31,138,142,\"expr\",false,\"y\"],[13,32,13,32,137,142,\"')'\",true,\")\"],[13,33,13,33,143,147,\"')'\",true,\")\"],[13,35,13,35,148,158,\"'+'\",true,\"+\"],[14,9,14,20,156,158,\"expr\",false,\"geom_point()\"],[14,9,14,18,151,153,\"SYMBOL_FUNCTION_CALL\",true,\"geom_point\"],[14,9,14,18,153,156,\"expr\",false,\"geom_point\"],[14,19,14,19,152,156,\"'('\",true,\"(\"],[14,20,14,20,154,156,\"')'\",true,\")\"],[16,1,16,22,184,0,\"expr\",false,\"plot(data2$x, data2$y)\"],[16,1,16,4,163,165,\"SYMBOL_FUNCTION_CALL\",true,\"plot\"],[16,1,16,4,165,184,\"expr\",false,\"plot\"],[16,5,16,5,164,184,\"'('\",true,\"(\"],[16,6,16,12,170,184,\"expr\",false,\"data2$x\"],[16,6,16,10,166,168,\"SYMBOL\",true,\"data2\"],[16,6,16,10,168,170,\"expr\",false,\"data2\"],[16,11,16,11,167,170,\"'$'\",true,\"$\"],[16,12,16,12,169,170,\"SYMBOL\",true,\"x\"],[16,13,16,13,171,184,\"','\",true,\",\"],[16,15,16,21,179,184,\"expr\",false,\"data2$y\"],[16,15,16,19,175,177,\"SYMBOL\",true,\"data2\"],[16,15,16,19,177,179,\"expr\",false,\"data2\"],[16,20,16,20,176,179,\"'$'\",true,\"$\"],[16,21,16,21,178,179,\"SYMBOL\",true,\"y\"],[16,22,16,22,180,184,\"')'\",true,\")\"],[17,1,17,24,209,0,\"expr\",false,\"points(data2$x, data2$y)\"],[17,1,17,6,188,190,\"SYMBOL_FUNCTION_CALL\",true,\"points\"],[17,1,17,6,190,209,\"expr\",false,\"points\"],[17,7,17,7,189,209,\"'('\",true,\"(\"],[17,8,17,14,195,209,\"expr\",false,\"data2$x\"],[17,8,17,12,191,193,\"SYMBOL\",true,\"data2\"],[17,8,17,12,193,195,\"expr\",false,\"data2\"],[17,13,17,13,192,195,\"'$'\",true,\"$\"],[17,14,17,14,194,195,\"SYMBOL\",true,\"x\"],[17,15,17,15,196,209,\"','\",true,\",\"],[17,17,17,23,204,209,\"expr\",false,\"data2$y\"],[17,17,17,21,200,202,\"SYMBOL\",true,\"data2\"],[17,17,17,21,202,204,\"expr\",false,\"data2\"],[17,22,17,22,201,204,\"'$'\",true,\"$\"],[17,23,17,23,203,204,\"SYMBOL\",true,\"y\"],[17,24,17,24,205,209,\"')'\",true,\")\"],[19,1,19,20,235,0,\"expr\",false,\"print(mean(data2$k))\"],[19,1,19,5,215,217,\"SYMBOL_FUNCTION_CALL\",true,\"print\"],[19,1,19,5,217,235,\"expr\",false,\"print\"],[19,6,19,6,216,235,\"'('\",true,\"(\"],[19,7,19,19,230,235,\"expr\",false,\"mean(data2$k)\"],[19,7,19,10,218,220,\"SYMBOL_FUNCTION_CALL\",true,\"mean\"],[19,7,19,10,220,230,\"expr\",false,\"mean\"],[19,11,19,11,219,230,\"'('\",true,\"(\"],[19,12,19,18,225,230,\"expr\",false,\"data2$k\"],[19,12,19,16,221,223,\"SYMBOL\",true,\"data2\"],[19,12,19,16,223,225,\"expr\",false,\"data2\"],[19,17,19,17,222,225,\"'$'\",true,\"$\"],[19,18,19,18,224,225,\"SYMBOL\",true,\"k\"],[19,19,19,19,226,230,\"')'\",true,\")\"],[19,20,19,20,231,235,\"')'\",true,\")\"]","filePath":"/tmp/tmp-2256408-Zg29qCHkQX0Y-.R"}],".meta":{}},"normalize":{"ast":{"type":"RProject","files":[{"root":{"type":"RExpressionList","children":[{"type":"RFunctionCall","named":true,"location":[1,1,1,7],"lexeme":"library","functionName":{"type":"RSymbol","location":[1,1,1,7],"content":"library","lexeme":"library","info":{"fullRange":[1,1,1,15],"adToks":[],"id":0,"parent":3,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-2256408-Zg29qCHkQX0Y-.R"}},"arguments":[{"type":"RArgument","location":[1,9,1,14],"lexeme":"ggplot","value":{"type":"RSymbol","location":[1,9,1,14],"content":"ggplot","lexeme":"ggplot","info":{"fullRange":[1,9,1,14],"adToks":[],"id":1,"parent":2,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-2256408-Zg29qCHkQX0Y-.R"}},"info":{"fullRange":[1,9,1,14],"adToks":[],"id":2,"parent":3,"nest":0,"file":"/tmp/tmp-2256408-Zg29qCHkQX0Y-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[1,1,1,15],"adToks":[],"id":3,"parent":90,"nest":0,"file":"/tmp/tmp-2256408-Zg29qCHkQX0Y-.R","index":0,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[2,1,2,7],"lexeme":"library","functionName":{"type":"RSymbol","location":[2,1,2,7],"content":"library","lexeme":"library","info":{"fullRange":[2,1,2,14],"adToks":[],"id":4,"parent":7,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-2256408-Zg29qCHkQX0Y-.R"}},"arguments":[{"type":"RArgument","location":[2,9,2,13],"lexeme":"dplyr","value":{"type":"RSymbol","location":[2,9,2,13],"content":"dplyr","lexeme":"dplyr","info":{"fullRange":[2,9,2,13],"adToks":[],"id":5,"parent":6,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-2256408-Zg29qCHkQX0Y-.R"}},"info":{"fullRange":[2,9,2,13],"adToks":[],"id":6,"parent":7,"nest":0,"file":"/tmp/tmp-2256408-Zg29qCHkQX0Y-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[2,1,2,14],"adToks":[],"id":7,"parent":90,"nest":0,"file":"/tmp/tmp-2256408-Zg29qCHkQX0Y-.R","index":1,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[3,1,3,7],"lexeme":"library","functionName":{"type":"RSymbol","location":[3,1,3,7],"content":"library","lexeme":"library","info":{"fullRange":[3,1,3,14],"adToks":[],"id":8,"parent":11,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-2256408-Zg29qCHkQX0Y-.R"}},"arguments":[{"type":"RArgument","location":[3,9,3,13],"lexeme":"readr","value":{"type":"RSymbol","location":[3,9,3,13],"content":"readr","lexeme":"readr","info":{"fullRange":[3,9,3,13],"adToks":[],"id":9,"parent":10,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-2256408-Zg29qCHkQX0Y-.R"}},"info":{"fullRange":[3,9,3,13],"adToks":[],"id":10,"parent":11,"nest":0,"file":"/tmp/tmp-2256408-Zg29qCHkQX0Y-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[3,1,3,14],"adToks":[],"id":11,"parent":90,"nest":0,"file":"/tmp/tmp-2256408-Zg29qCHkQX0Y-.R","index":2,"role":"el-c"}},{"type":"RBinaryOp","location":[6,6,6,7],"lhs":{"type":"RSymbol","location":[6,1,6,4],"content":"data","lexeme":"data","info":{"fullRange":[6,1,6,4],"adToks":[],"id":12,"parent":17,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-2256408-Zg29qCHkQX0Y-.R"}},"rhs":{"type":"RFunctionCall","named":true,"location":[6,9,6,16],"lexeme":"read_csv","functionName":{"type":"RSymbol","location":[6,9,6,16],"content":"read_csv","lexeme":"read_csv","info":{"fullRange":[6,9,6,28],"adToks":[],"id":13,"parent":16,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-2256408-Zg29qCHkQX0Y-.R"}},"arguments":[{"type":"RArgument","location":[6,18,6,27],"lexeme":"'data.csv'","value":{"type":"RString","location":[6,18,6,27],"content":{"str":"data.csv","quotes":"'"},"lexeme":"'data.csv'","info":{"fullRange":[6,18,6,27],"adToks":[],"id":14,"parent":15,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-2256408-Zg29qCHkQX0Y-.R"}},"info":{"fullRange":[6,18,6,27],"adToks":[],"id":15,"parent":16,"nest":0,"file":"/tmp/tmp-2256408-Zg29qCHkQX0Y-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[6,9,6,28],"adToks":[],"id":16,"parent":17,"nest":0,"file":"/tmp/tmp-2256408-Zg29qCHkQX0Y-.R","index":1,"role":"bin-r"}},"operator":"<-","lexeme":"<-","info":{"fullRange":[6,1,6,28],"adToks":[{"type":"RComment","location":[5,1,5,25],"lexeme":"# read data with read_csv","info":{"fullRange":[6,1,6,28],"adToks":[]}}],"id":17,"parent":90,"nest":0,"file":"/tmp/tmp-2256408-Zg29qCHkQX0Y-.R","index":3,"role":"el-c"}},{"type":"RBinaryOp","location":[7,7,7,8],"lhs":{"type":"RSymbol","location":[7,1,7,5],"content":"data2","lexeme":"data2","info":{"fullRange":[7,1,7,5],"adToks":[],"id":18,"parent":23,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-2256408-Zg29qCHkQX0Y-.R"}},"rhs":{"type":"RFunctionCall","named":true,"location":[7,10,7,17],"lexeme":"read_csv","functionName":{"type":"RSymbol","location":[7,10,7,17],"content":"read_csv","lexeme":"read_csv","info":{"fullRange":[7,10,7,30],"adToks":[],"id":19,"parent":22,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-2256408-Zg29qCHkQX0Y-.R"}},"arguments":[{"type":"RArgument","location":[7,19,7,29],"lexeme":"'data2.csv'","value":{"type":"RString","location":[7,19,7,29],"content":{"str":"data2.csv","quotes":"'"},"lexeme":"'data2.csv'","info":{"fullRange":[7,19,7,29],"adToks":[],"id":20,"parent":21,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-2256408-Zg29qCHkQX0Y-.R"}},"info":{"fullRange":[7,19,7,29],"adToks":[],"id":21,"parent":22,"nest":0,"file":"/tmp/tmp-2256408-Zg29qCHkQX0Y-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[7,10,7,30],"adToks":[],"id":22,"parent":23,"nest":0,"file":"/tmp/tmp-2256408-Zg29qCHkQX0Y-.R","index":1,"role":"bin-r"}},"operator":"<-","lexeme":"<-","info":{"fullRange":[7,1,7,30],"adToks":[],"id":23,"parent":90,"nest":0,"file":"/tmp/tmp-2256408-Zg29qCHkQX0Y-.R","index":4,"role":"el-c"}},{"type":"RBinaryOp","location":[9,3,9,4],"lhs":{"type":"RSymbol","location":[9,1,9,1],"content":"m","lexeme":"m","info":{"fullRange":[9,1,9,1],"adToks":[],"id":24,"parent":32,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-2256408-Zg29qCHkQX0Y-.R"}},"rhs":{"type":"RFunctionCall","named":true,"location":[9,6,9,9],"lexeme":"mean","functionName":{"type":"RSymbol","location":[9,6,9,9],"content":"mean","lexeme":"mean","info":{"fullRange":[9,6,9,17],"adToks":[],"id":25,"parent":31,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-2256408-Zg29qCHkQX0Y-.R"}},"arguments":[{"type":"RArgument","location":[9,11,9,16],"lexeme":"data$x","value":{"type":"RAccess","location":[9,15,9,15],"lexeme":"$","accessed":{"type":"RSymbol","location":[9,11,9,14],"content":"data","lexeme":"data","info":{"fullRange":[9,11,9,14],"adToks":[],"id":26,"parent":29,"role":"acc","index":0,"nest":0,"file":"/tmp/tmp-2256408-Zg29qCHkQX0Y-.R"}},"operator":"$","access":[{"type":"RArgument","location":[9,16,9,16],"lexeme":"x","value":{"type":"RSymbol","location":[9,16,9,16],"content":"x","lexeme":"x","info":{"fullRange":[9,16,9,16],"adToks":[],"id":27,"parent":28,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-2256408-Zg29qCHkQX0Y-.R"}},"info":{"fullRange":[9,16,9,16],"adToks":[],"id":28,"parent":29,"nest":0,"file":"/tmp/tmp-2256408-Zg29qCHkQX0Y-.R","index":1,"role":"idx-acc"}}],"info":{"fullRange":[9,11,9,16],"adToks":[],"id":29,"parent":30,"nest":0,"file":"/tmp/tmp-2256408-Zg29qCHkQX0Y-.R","index":0,"role":"arg-v"}},"info":{"fullRange":[9,11,9,16],"adToks":[],"id":30,"parent":31,"nest":0,"file":"/tmp/tmp-2256408-Zg29qCHkQX0Y-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[9,6,9,17],"adToks":[],"id":31,"parent":32,"nest":0,"file":"/tmp/tmp-2256408-Zg29qCHkQX0Y-.R","index":1,"role":"bin-r"}},"operator":"<-","lexeme":"<-","info":{"fullRange":[9,1,9,17],"adToks":[],"id":32,"parent":90,"nest":0,"file":"/tmp/tmp-2256408-Zg29qCHkQX0Y-.R","index":5,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[10,1,10,5],"lexeme":"print","functionName":{"type":"RSymbol","location":[10,1,10,5],"content":"print","lexeme":"print","info":{"fullRange":[10,1,10,8],"adToks":[],"id":33,"parent":36,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-2256408-Zg29qCHkQX0Y-.R"}},"arguments":[{"type":"RArgument","location":[10,7,10,7],"lexeme":"m","value":{"type":"RSymbol","location":[10,7,10,7],"content":"m","lexeme":"m","info":{"fullRange":[10,7,10,7],"adToks":[],"id":34,"parent":35,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-2256408-Zg29qCHkQX0Y-.R"}},"info":{"fullRange":[10,7,10,7],"adToks":[],"id":35,"parent":36,"nest":0,"file":"/tmp/tmp-2256408-Zg29qCHkQX0Y-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[10,1,10,8],"adToks":[],"id":36,"parent":90,"nest":0,"file":"/tmp/tmp-2256408-Zg29qCHkQX0Y-.R","index":6,"role":"el-c"}},{"type":"RBinaryOp","location":[13,35,13,35],"lhs":{"type":"RFunctionCall","named":true,"infixSpecial":true,"lexeme":"data %>%\n\tggplot(aes(x = x, y = y))","location":[12,6,12,8],"functionName":{"type":"RSymbol","location":[12,6,12,8],"lexeme":"%>%","content":"%>%","info":{"id":37,"parent":52,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-2256408-Zg29qCHkQX0Y-.R"}},"arguments":[{"type":"RArgument","location":[12,1,12,4],"value":{"type":"RSymbol","location":[12,1,12,4],"content":"data","lexeme":"data","info":{"fullRange":[12,1,12,4],"adToks":[],"id":38,"parent":39,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-2256408-Zg29qCHkQX0Y-.R"}},"lexeme":"data","info":{"id":39,"parent":52,"nest":0,"file":"/tmp/tmp-2256408-Zg29qCHkQX0Y-.R","index":1,"role":"call-arg"}},{"type":"RArgument","location":[13,9,13,14],"value":{"type":"RFunctionCall","named":true,"location":[13,9,13,14],"lexeme":"ggplot","functionName":{"type":"RSymbol","location":[13,9,13,14],"content":"ggplot","lexeme":"ggplot","info":{"fullRange":[13,9,13,33],"adToks":[],"id":40,"parent":50,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-2256408-Zg29qCHkQX0Y-.R"}},"arguments":[{"type":"RArgument","location":[13,16,13,32],"lexeme":"aes(x = x, y = y)","value":{"type":"RFunctionCall","named":true,"location":[13,16,13,18],"lexeme":"aes","functionName":{"type":"RSymbol","location":[13,16,13,18],"content":"aes","lexeme":"aes","info":{"fullRange":[13,16,13,32],"adToks":[],"id":41,"parent":48,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-2256408-Zg29qCHkQX0Y-.R"}},"arguments":[{"type":"RArgument","location":[13,20,13,20],"lexeme":"x","name":{"type":"RSymbol","location":[13,20,13,20],"content":"x","lexeme":"x","info":{"fullRange":[13,20,13,20],"adToks":[],"id":42,"parent":44,"role":"arg-n","index":0,"nest":0,"file":"/tmp/tmp-2256408-Zg29qCHkQX0Y-.R"}},"value":{"type":"RSymbol","location":[13,24,13,24],"content":"x","lexeme":"x","info":{"fullRange":[13,24,13,24],"adToks":[],"id":43,"parent":44,"role":"arg-v","index":1,"nest":0,"file":"/tmp/tmp-2256408-Zg29qCHkQX0Y-.R"}},"info":{"fullRange":[13,20,13,20],"adToks":[],"id":44,"parent":48,"nest":0,"file":"/tmp/tmp-2256408-Zg29qCHkQX0Y-.R","index":1,"role":"call-arg"}},{"type":"RArgument","location":[13,27,13,27],"lexeme":"y","name":{"type":"RSymbol","location":[13,27,13,27],"content":"y","lexeme":"y","info":{"fullRange":[13,27,13,27],"adToks":[],"id":45,"parent":47,"role":"arg-n","index":0,"nest":0,"file":"/tmp/tmp-2256408-Zg29qCHkQX0Y-.R"}},"value":{"type":"RSymbol","location":[13,31,13,31],"content":"y","lexeme":"y","info":{"fullRange":[13,31,13,31],"adToks":[],"id":46,"parent":47,"role":"arg-v","index":1,"nest":0,"file":"/tmp/tmp-2256408-Zg29qCHkQX0Y-.R"}},"info":{"fullRange":[13,27,13,27],"adToks":[],"id":47,"parent":48,"nest":0,"file":"/tmp/tmp-2256408-Zg29qCHkQX0Y-.R","index":2,"role":"call-arg"}}],"info":{"fullRange":[13,16,13,32],"adToks":[],"id":48,"parent":49,"nest":0,"file":"/tmp/tmp-2256408-Zg29qCHkQX0Y-.R","index":0,"role":"arg-v"}},"info":{"fullRange":[13,16,13,32],"adToks":[],"id":49,"parent":50,"nest":0,"file":"/tmp/tmp-2256408-Zg29qCHkQX0Y-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[13,9,13,33],"adToks":[],"id":50,"parent":51,"nest":0,"file":"/tmp/tmp-2256408-Zg29qCHkQX0Y-.R","index":0,"role":"arg-v"}},"lexeme":"ggplot","info":{"id":51,"parent":52,"nest":0,"file":"/tmp/tmp-2256408-Zg29qCHkQX0Y-.R","index":2,"role":"call-arg"}}],"info":{"adToks":[],"id":52,"parent":55,"nest":0,"file":"/tmp/tmp-2256408-Zg29qCHkQX0Y-.R","role":"bin-l"}},"rhs":{"type":"RFunctionCall","named":true,"location":[14,9,14,18],"lexeme":"geom_point","functionName":{"type":"RSymbol","location":[14,9,14,18],"content":"geom_point","lexeme":"geom_point","info":{"fullRange":[14,9,14,20],"adToks":[],"id":53,"parent":54,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-2256408-Zg29qCHkQX0Y-.R"}},"arguments":[],"info":{"fullRange":[14,9,14,20],"adToks":[],"id":54,"parent":55,"nest":0,"file":"/tmp/tmp-2256408-Zg29qCHkQX0Y-.R","index":1,"role":"bin-r"}},"operator":"+","lexeme":"+","info":{"fullRange":[12,1,14,20],"adToks":[],"id":55,"parent":90,"nest":0,"file":"/tmp/tmp-2256408-Zg29qCHkQX0Y-.R","index":7,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[16,1,16,4],"lexeme":"plot","functionName":{"type":"RSymbol","location":[16,1,16,4],"content":"plot","lexeme":"plot","info":{"fullRange":[16,1,16,22],"adToks":[],"id":56,"parent":67,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-2256408-Zg29qCHkQX0Y-.R"}},"arguments":[{"type":"RArgument","location":[16,6,16,12],"lexeme":"data2$x","value":{"type":"RAccess","location":[16,11,16,11],"lexeme":"$","accessed":{"t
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
