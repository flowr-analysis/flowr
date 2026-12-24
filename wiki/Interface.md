_<span title="an overview of flowR's interface">Generated</span> from '[wiki-interface.ts](https://github.com/flowr-analysis/flowr/tree/main/src/documentation/wiki-interface.ts "src/documentation/wiki-interface.ts")' on 2026-12-24, 12:37:59 UTC (v2.17.23, R v4.6.2), do not edit directly._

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
Query: absint (6 ms)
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
Query: linter (64 ms)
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
<a href="https://github.com/flowr-analysis/flowr/tree/main/src/config.ts#L1069"><code><span title="Creates a new flowr config that has the updated values.">FlowrConfig::<b>amend</b></span></code></a>.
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
{"type":"response-file-analysis","format":"json","id":"1","results":{"parse":{"files":[{"parsed":"[1,1,1,6,7,0,\"expr\",false,\"x <- 1\"],[1,1,1,1,1,3,\"SYMBOL\",true,\"x\"],[1,1,1,1,3,7,\"expr\",false,\"x\"],[1,3,1,4,2,7,\"LEFT_ASSIGN\",true,\"<-\"],[1,6,1,6,4,5,\"NUM_CONST\",true,\"1\"],[1,6,1,6,5,7,\"expr\",false,\"1\"],[2,1,2,5,16,0,\"expr\",false,\"x + 1\"],[2,1,2,1,10,12,\"SYMBOL\",true,\"x\"],[2,1,2,1,12,16,\"expr\",false,\"x\"],[2,3,2,3,11,16,\"'+'\",true,\"+\"],[2,5,2,5,13,14,\"NUM_CONST\",true,\"1\"],[2,5,2,5,14,16,\"expr\",false,\"1\"]","filePath":"/tmp/tmp-1250157-mz7xPSXUuWtC-.R"}],".meta":{}},"normalize":{"ast":{"type":"RProject","files":[{"root":{"type":"RExpressionList","children":[{"type":"RBinaryOp","location":[1,3,1,4],"lhs":{"type":"RSymbol","location":[1,1,1,1],"content":"x","lexeme":"x","info":{"fullRange":[1,1,1,1],"adToks":[],"id":0,"parent":2,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-1250157-mz7xPSXUuWtC-.R"}},"rhs":{"location":[1,6,1,6],"lexeme":"1","info":{"fullRange":[1,6,1,6],"adToks":[],"id":1,"parent":2,"role":"bin-r","index":1,"nest":0,"file":"/tmp/tmp-1250157-mz7xPSXUuWtC-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,1,1,6],"adToks":[],"id":2,"parent":6,"nest":0,"file":"/tmp/tmp-1250157-mz7xPSXUuWtC-.R","index":0,"role":"el-c"}},{"type":"RBinaryOp","location":[2,3,2,3],"lhs":{"type":"RSymbol","location":[2,1,2,1],"content":"x","lexeme":"x","info":{"fullRange":[2,1,2,1],"adToks":[],"id":3,"parent":5,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-1250157-mz7xPSXUuWtC-.R"}},"rhs":{"location":[2,5,2,5],"lexeme":"1","info":{"fullRange":[2,5,2,5],"adToks":[],"id":4,"parent":5,"role":"bin-r","index":1,"nest":0,"file":"/tmp/tmp-1250157-mz7xPSXUuWtC-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"operator":"+","lexeme":"+","info":{"fullRange":[2,1,2,5],"adToks":[],"id":5,"parent":6,"nest":0,"file":"/tmp/tmp-1250157-mz7xPSXUuWtC-.R","index":1,"role":"el-c"}}],"info":{"adToks":[],"id":6,"nest":0,"file":"/tmp/tmp-1250157-mz7xPSXUuWtC-.R","role":"root","index":0}},"filePath":"/tmp/tmp-1250157-mz7xPSXUuWtC-.R"}],"info":{"id":7}},".meta":{}},"dataflow":{"unknownReferences":[],"in":[{"nodeId":2,"name":"<-","type":2},{"nodeId":5,"name":"+","type":2}],"out":[{"nodeId":0,"name":"x","type":4,"definedAt":2,"value":[1]}],"environment":{"level":0,"current":{"id":2179,"parent":"<BuiltInEnvironment>","memory":[["x",[{"nodeId":0,"name":"x","type":4,"definedAt":2,"value":[1]}]],["#sink:output",[{"nodeId":5,"name":"#sink:output","type":4,"definedAt":5,"cds":[]}]]],"globalEnv":true}},"graph":{"rootVertices":[1,0,2,3,4,5],"vertexInformation":[[1,{"tag":"value","id":1}],[0,{"tag":"vdef","id":0,"source":[1]}],[2,{"tag":"fcall","id":2,"name":"<-","onlyBuiltin":true,"args":[{"nodeId":0,"type":32},{"nodeId":1,"type":32}],"origin":["builtin:assign"]}],[3,{"tag":"use","id":3}],[4,{"tag":"value","id":4}],[5,{"tag":"fcall","id":5,"name":"+","onlyBuiltin":true,"args":[{"nodeId":3,"type":32},{"nodeId":4,"type":32}],"origin":["builtin:d"]}]],"edgeInformation":[[2,[[1,{"types":65}],[0,{"types":72}],["built-in:<-",{"types":5}],[3,{"types":4096}]]],[1,[[0,{"types":4096}]]],[0,[[2,{"types":4098}],[1,{"types":2}]]],[5,[[3,{"types":65}],[4,{"types":65}],["built-in:+",{"types":5}]]],[3,[[0,{"types":1}],[4,{"types":4096}]]],[4,[[5,{"types":4096}]]]],"_unknownSideEffects":[],"_ambientAccess":[[5,{"reads":["#options","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}]]},"entryPoint":2,"cfgEntry":1,"exitPoints":[{"type":0,"nodeId":5}],"hooks":[],".meta":{}}}}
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
{"id":"1","type":"error","fatal":false,"reason":"Error while analyzing file sample.R: GuardError: unable to parse R code (see the log for more information) for request {\"request\":\"text\",\"content\":\"x <-\"}}\n Report a Bug: https://github.com/flowr-analysis/flowr/issues/new?body=%3C!%2D%2D%20Please%20describe%20your%20issue%20in%20more%20detail%20below!%20%2D%2D%3E%0A%0A%0A%3C!%2D%2D%20Automatically%20generated%20issue%20metadata%2C%20please%20do%20not%20edit%20or%20delete%20content%20below%20this%20line%20%2D%2D%3E%0A%2D%2D%2D%0A%0AflowR%20version%3A%202.17.23%0Anode%20version%3A%20v26.13.1%0Anode%20arch%3A%20x64%0Anode%20platform%3A%20linux%0Amessage%3A%20%60unable%20to%20parse%20R%20code%20%28see%20the%20log%20for%20more%20information%29%20for%20request%20%7B%22request%22%3A%22text%22%2C%22content%22%3A%22x%20%3C%2D%22%7D%7D%60%0Astack%20trace%3A%0A%60%60%60%0A%20%20%20%20at%20guard%20%28%3C%3E%2Fsrc%2Futil%2Fassert.ts%3A127%3A9%29%0A%20%20%20%20at%20guardRetrievedOutput%20%28%3C%3E%2Fsrc%2Fr%2Dbridge%2Fretriever.ts%3A137%3A7%29%0A%20%20%20%20at%20%3C%3E%2Fsrc%2Fr%2Dbridge%2Fretriever.ts%3A106%3A4%0A%20%20%20%20at%20processTicksAndRejections%20%28node%3Ainternal%2Fprocess%2Ftask_queues%3A104%3A5%29%0A%20%20%20%20at%20async%20Object.parseRequests%20%5Bas%20processor%5D%20%28%3C%3E%2Fsrc%2Fr%2Dbridge%2Fparser.ts%3A112%3A19%29%0A%20%20%20%20at%20async%20PipelineExecutor.nextStep%20%28%3C%3E%2Fsrc%2Fcore%2Fpipeline%2Dexecutor.ts%3A189%3A25%29%0A%20%20%20%20at%20async%20FlowrAnalyzerCache.stepTapeUntil%20%28%3C%3E%2Fsrc%2Fproject%2Fcache%2Fflowr%2Danalyzer%2Dcache.ts%3A133%3A4%29%0A%60%60%60%0A%0A%2D%2D%2D%0A%09"}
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
{"type":"response-file-analysis","format":"json","id":"1","cfg":{"graph":{"roots":[0,1,2,6,5,7,8,12,11,13,14,15,16,17,18,19,23,25,27,29,30,31],"vtxInfos":[[0,[2,0]],[1,[2,1]],[2,[2,2]],[6,[2,6]],[5,[2,5]],[7,[1,7]],[8,[2,8]],[12,[2,12]],[11,[2,11]],[13,[1,13]],[14,[2,14]],[15,[1,15]],[16,[2,16]],[17,[2,17]],[18,[2,18]],[19,[2,19]],[23,[2,23]],[25,[1,25]],[27,[2,27]],[29,[1,29]],[30,[2,30]],[31,[1,31]]],"bbChildren":[],"edgeInfos":[[2,[[6,{"id":15,"when":true}],[12,{"id":15,"when":false}]]],[0,[[1,0]]],[1,[[2,0]]],[7,[[8,0]]],[6,[[5,0]]],[5,[[7,0]]],[8,[[15,0]]],[15,[[17,0]]],[13,[[14,0]]],[12,[[11,0]]],[11,[[13,0]]],[14,[[15,0]]],[19,[[16,0]]],[18,[[19,0]]],[17,[[18,0]]],[25,[[27,0]]],[23,[[25,0]]],[29,[[30,0]]],[27,[[29,0]]],[30,[[16,0]]],[16,[[31,{"id":31,"when":false}],[23,{"id":31,"when":true}]]]],"mayHaveBasicBlocks":false},"entryPoints":[0],"exitPoints":[31],"returns":[],"breaks":[],"nexts":[]},"results":{"parse":{"files":[{"parsed":"[1,1,1,42,38,0,\"expr\",false,\"if(unknown > 0) { x <- 2 } else { x <- 5 }\"],[1,1,1,2,1,38,\"IF\",true,\"if\"],[1,3,1,3,2,38,\"'('\",true,\"(\"],[1,4,1,14,9,38,\"expr\",false,\"unknown > 0\"],[1,4,1,10,3,5,\"SYMBOL\",true,\"unknown\"],[1,4,1,10,5,9,\"expr\",false,\"unknown\"],[1,12,1,12,4,9,\"GT\",true,\">\"],[1,14,1,14,6,7,\"NUM_CONST\",true,\"0\"],[1,14,1,14,7,9,\"expr\",false,\"0\"],[1,15,1,15,8,38,\"')'\",true,\")\"],[1,17,1,26,22,38,\"expr\",false,\"{ x <- 2 }\"],[1,17,1,17,12,22,\"'{'\",true,\"{\"],[1,19,1,24,19,22,\"expr\",false,\"x <- 2\"],[1,19,1,19,13,15,\"SYMBOL\",true,\"x\"],[1,19,1,19,15,19,\"expr\",false,\"x\"],[1,21,1,22,14,19,\"LEFT_ASSIGN\",true,\"<-\"],[1,24,1,24,16,17,\"NUM_CONST\",true,\"2\"],[1,24,1,24,17,19,\"expr\",false,\"2\"],[1,26,1,26,18,22,\"'}'\",true,\"}\"],[1,28,1,31,23,38,\"ELSE\",true,\"else\"],[1,33,1,42,35,38,\"expr\",false,\"{ x <- 5 }\"],[1,33,1,33,25,35,\"'{'\",true,\"{\"],[1,35,1,40,32,35,\"expr\",false,\"x <- 5\"],[1,35,1,35,26,28,\"SYMBOL\",true,\"x\"],[1,35,1,35,28,32,\"expr\",false,\"x\"],[1,37,1,38,27,32,\"LEFT_ASSIGN\",true,\"<-\"],[1,40,1,40,29,30,\"NUM_CONST\",true,\"5\"],[1,40,1,40,30,32,\"expr\",false,\"5\"],[1,42,1,42,31,35,\"'}'\",true,\"}\"],[2,1,2,36,84,0,\"expr\",false,\"for(i in 1:x) { print(x); print(i) }\"],[2,1,2,3,41,84,\"FOR\",true,\"for\"],[2,4,2,13,53,84,\"forcond\",false,\"(i in 1:x)\"],[2,4,2,4,42,53,\"'('\",true,\"(\"],[2,5,2,5,43,53,\"SYMBOL\",true,\"i\"],[2,7,2,8,44,53,\"IN\",true,\"in\"],[2,10,2,12,51,53,\"expr\",false,\"1:x\"],[2,10,2,10,45,46,\"NUM_CONST\",true,\"1\"],[2,10,2,10,46,51,\"expr\",false,\"1\"],[2,11,2,11,47,51,\"':'\",true,\":\"],[2,12,2,12,48,50,\"SYMBOL\",true,\"x\"],[2,12,2,12,50,51,\"expr\",false,\"x\"],[2,13,2,13,49,53,\"')'\",true,\")\"],[2,15,2,36,81,84,\"expr\",false,\"{ print(x); print(i) }\"],[2,15,2,15,54,81,\"'{'\",true,\"{\"],[2,17,2,24,64,81,\"expr\",false,\"print(x)\"],[2,17,2,21,55,57,\"SYMBOL_FUNCTION_CALL\",true,\"print\"],[2,17,2,21,57,64,\"expr\",false,\"print\"],[2,22,2,22,56,64,\"'('\",true,\"(\"],[2,23,2,23,58,60,\"SYMBOL\",true,\"x\"],[2,23,2,23,60,64,\"expr\",false,\"x\"],[2,24,2,24,59,64,\"')'\",true,\")\"],[2,25,2,25,65,81,\"';'\",true,\";\"],[2,27,2,34,77,81,\"expr\",false,\"print(i)\"],[2,27,2,31,68,70,\"SYMBOL_FUNCTION_CALL\",true,\"print\"],[2,27,2,31,70,77,\"expr\",false,\"print\"],[2,32,2,32,69,77,\"'('\",true,\"(\"],[2,33,2,33,71,73,\"SYMBOL\",true,\"i\"],[2,33,2,33,73,77,\"expr\",false,\"i\"],[2,34,2,34,72,77,\"')'\",true,\")\"],[2,36,2,36,78,81,\"'}'\",true,\"}\"]","filePath":"/tmp/tmp-1250157-qqFI7QCIizAZ-.R"}],".meta":{}},"normalize":{"ast":{"type":"RProject","files":[{"root":{"type":"RExpressionList","children":[{"type":"RIfThenElse","condition":{"type":"RBinaryOp","location":[1,12,1,12],"lhs":{"type":"RSymbol","location":[1,4,1,10],"content":"unknown","lexeme":"unknown","info":{"fullRange":[1,4,1,10],"adToks":[],"id":0,"parent":2,"role":"bin-l","index":0,"nest":1,"file":"/tmp/tmp-1250157-qqFI7QCIizAZ-.R"}},"rhs":{"location":[1,14,1,14],"lexeme":"0","info":{"fullRange":[1,14,1,14],"adToks":[],"id":1,"parent":2,"role":"bin-r","index":1,"nest":1,"file":"/tmp/tmp-1250157-qqFI7QCIizAZ-.R"},"type":"RNumber","content":{"num":0,"complexNumber":false,"markedAsInt":false}},"operator":">","lexeme":">","info":{"fullRange":[1,4,1,14],"adToks":[],"id":2,"parent":15,"nest":1,"file":"/tmp/tmp-1250157-qqFI7QCIizAZ-.R","role":"if-c"}},"then":{"type":"RExpressionList","children":[{"type":"RBinaryOp","location":[1,21,1,22],"lhs":{"type":"RSymbol","location":[1,19,1,19],"content":"x","lexeme":"x","info":{"fullRange":[1,19,1,19],"adToks":[],"id":5,"parent":7,"role":"bin-l","index":0,"nest":1,"file":"/tmp/tmp-1250157-qqFI7QCIizAZ-.R"}},"rhs":{"location":[1,24,1,24],"lexeme":"2","info":{"fullRange":[1,24,1,24],"adToks":[],"id":6,"parent":7,"role":"bin-r","index":1,"nest":1,"file":"/tmp/tmp-1250157-qqFI7QCIizAZ-.R"},"type":"RNumber","content":{"num":2,"complexNumber":false,"markedAsInt":false}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,19,1,24],"adToks":[],"id":7,"parent":8,"nest":1,"file":"/tmp/tmp-1250157-qqFI7QCIizAZ-.R","index":0,"role":"el-c"}}],"grouping":[{"type":"RSymbol","location":[1,17,1,17],"content":"{","lexeme":"{","info":{"fullRange":[1,17,1,26],"adToks":[],"id":3,"parent":8,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-1250157-qqFI7QCIizAZ-.R"}},{"type":"RSymbol","location":[1,26,1,26],"content":"}","lexeme":"}","info":{"fullRange":[1,17,1,26],"adToks":[],"id":4,"parent":8,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-1250157-qqFI7QCIizAZ-.R"}}],"info":{"adToks":[],"id":8,"parent":15,"nest":1,"file":"/tmp/tmp-1250157-qqFI7QCIizAZ-.R","index":1,"role":"if-then"}},"location":[1,1,1,2],"lexeme":"if","info":{"fullRange":[1,1,1,42],"adToks":[],"id":15,"parent":32,"nest":1,"file":"/tmp/tmp-1250157-qqFI7QCIizAZ-.R","index":0,"role":"el-c"},"otherwise":{"type":"RExpressionList","children":[{"type":"RBinaryOp","location":[1,37,1,38],"lhs":{"type":"RSymbol","location":[1,35,1,35],"content":"x","lexeme":"x","info":{"fullRange":[1,35,1,35],"adToks":[],"id":11,"parent":13,"role":"bin-l","index":0,"nest":1,"file":"/tmp/tmp-1250157-qqFI7QCIizAZ-.R"}},"rhs":{"location":[1,40,1,40],"lexeme":"5","info":{"fullRange":[1,40,1,40],"adToks":[],"id":12,"parent":13,"role":"bin-r","index":1,"nest":1,"file":"/tmp/tmp-1250157-qqFI7QCIizAZ-.R"},"type":"RNumber","content":{"num":5,"complexNumber":false,"markedAsInt":false}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,35,1,40],"adToks":[],"id":13,"parent":14,"nest":1,"file":"/tmp/tmp-1250157-qqFI7QCIizAZ-.R","index":0,"role":"el-c"}}],"grouping":[{"type":"RSymbol","location":[1,33,1,33],"content":"{","lexeme":"{","info":{"fullRange":[1,33,1,42],"adToks":[],"id":9,"parent":14,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-1250157-qqFI7QCIizAZ-.R"}},{"type":"RSymbol","location":[1,42,1,42],"content":"}","lexeme":"}","info":{"fullRange":[1,33,1,42],"adToks":[],"id":10,"parent":14,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-1250157-qqFI7QCIizAZ-.R"}}],"info":{"adToks":[],"id":14,"parent":15,"nest":1,"file":"/tmp/tmp-1250157-qqFI7QCIizAZ-.R","index":2,"role":"if-other"}}},{"type":"RForLoop","variable":{"type":"RSymbol","location":[2,5,2,5],"content":"i","lexeme":"i","info":{"adToks":[],"id":16,"parent":31,"role":"for-var","index":0,"nest":1,"file":"/tmp/tmp-1250157-qqFI7QCIizAZ-.R"}},"vector":{"type":"RBinaryOp","location":[2,11,2,11],"lhs":{"location":[2,10,2,10],"lexeme":"1","info":{"fullRange":[2,10,2,10],"adToks":[],"id":17,"parent":19,"role":"bin-l","index":0,"nest":1,"file":"/tmp/tmp-1250157-qqFI7QCIizAZ-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"rhs":{"type":"RSymbol","location":[2,12,2,12],"content":"x","lexeme":"x","info":{"fullRange":[2,12,2,12],"adToks":[],"id":18,"parent":19,"role":"bin-r","index":1,"nest":1,"file":"/tmp/tmp-1250157-qqFI7QCIizAZ-.R"}},"operator":":","lexeme":":","info":{"fullRange":[2,10,2,12],"adToks":[],"id":19,"parent":31,"nest":1,"file":"/tmp/tmp-1250157-qqFI7QCIizAZ-.R","index":1,"role":"for-vec"}},"body":{"type":"RExpressionList","children":[{"type":"RFunctionCall","named":true,"location":[2,17,2,21],"lexeme":"print","functionName":{"type":"RSymbol","location":[2,17,2,21],"content":"print","lexeme":"print","info":{"fullRange":[2,17,2,24],"adToks":[],"id":22,"parent":25,"role":"call-name","index":0,"nest":1,"file":"/tmp/tmp-1250157-qqFI7QCIizAZ-.R"}},"arguments":[{"type":"RArgument","location":[2,23,2,23],"lexeme":"x","value":{"type":"RSymbol","location":[2,23,2,23],"content":"x","lexeme":"x","info":{"fullRange":[2,23,2,23],"adToks":[],"id":23,"parent":24,"role":"arg-v","index":0,"nest":1,"file":"/tmp/tmp-1250157-qqFI7QCIizAZ-.R"}},"info":{"fullRange":[2,23,2,23],"adToks":[],"id":24,"parent":25,"nest":1,"file":"/tmp/tmp-1250157-qqFI7QCIizAZ-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[2,17,2,24],"adToks":[],"id":25,"parent":30,"nest":1,"file":"/tmp/tmp-1250157-qqFI7QCIizAZ-.R","index":0,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[2,27,2,31],"lexeme":"print","functionName":{"type":"RSymbol","location":[2,27,2,31],"content":"print","lexeme":"print","info":{"fullRange":[2,27,2,34],"adToks":[],"id":26,"parent":29,"role":"call-name","index":0,"nest":1,"file":"/tmp/tmp-1250157-qqFI7QCIizAZ-.R"}},"arguments":[{"type":"RArgument","location":[2,33,2,33],"lexeme":"i","value":{"type":"RSymbol","location":[2,33,2,33],"content":"i","lexeme":"i","info":{"fullRange":[2,33,2,33],"adToks":[],"id":27,"parent":28,"role":"arg-v","index":0,"nest":1,"file":"/tmp/tmp-1250157-qqFI7QCIizAZ-.R"}},"info":{"fullRange":[2,33,2,33],"adToks":[],"id":28,"parent":29,"nest":1,"file":"/tmp/tmp-1250157-qqFI7QCIizAZ-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[2,27,2,34],"adToks":[],"id":29,"parent":30,"nest":1,"file":"/tmp/tmp-1250157-qqFI7QCIizAZ-.R","index":1,"role":"el-c"}}],"grouping":[{"type":"RSymbol","location":[2,15,2,15],"content":"{","lexeme":"{","info":{"fullRange":[2,15,2,36],"adToks":[],"id":20,"parent":30,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-1250157-qqFI7QCIizAZ-.R"}},{"type":"RSymbol","location":[2,36,2,36],"content":"}","lexeme":"}","info":{"fullRange":[2,15,2,36],"adToks":[],"id":21,"parent":30,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-1250157-qqFI7QCIizAZ-.R"}}],"info":{"adToks":[],"id":30,"parent":31,"nest":1,"file":"/tmp/tmp-1250157-qqFI7QCIizAZ-.R","index":2,"role":"for-b"}},"lexeme":"for","info":{"fullRange":[2,1,2,36],"adToks":[],"id":31,"parent":32,"nest":1,"file":"/tmp/tmp-1250157-qqFI7QCIizAZ-.R","index":1,"role":"el-c"},"location":[2,1,2,3]}],"info":{"adToks":[],"id":32,"nest":0,"file":"/tmp/tmp-1250157-qqFI7QCIizAZ-.R","role":"root","index":0}},"filePath":"/tmp/tmp-1250157-qqFI7QCIizAZ-.R"}],"info":{"id":33}},".meta":{}},"dataflow":{"unknownReferences":[],"in":[{"nodeId":15,"name":"if","type":2},{"nodeId":0,"name":"unknown","type":1024},{"nodeId":2,"name":">","type":2},{"nodeId":7,"name":"<-","cds":[{"id":15,"when":true}],"type":2},{"nodeId":13,"name":"<-","cds":[{"id":15,"when":false}],"type":2},{"nodeId":8,"name":"{","cds":[{"id":15,"when":true}],"type":2},{"nodeId":14,"name":"{","cds":[{"id":15,"when":false}],"type":2},{"nodeId":31,"name":"for","type":2},{"nodeId":19,"name":":","type":2},{"nodeId":25,"name":"print","type":2},{"nodeId":29,"name":"print","type":2}],"out":[{"nodeId":5,"name":"x","type":4,"definedAt":7,"cds":[{"id":15,"when":true}],"value":[6]},{"nodeId":11,"name":"x","type":4,"definedAt":13,"cds":[{"id":15,"when":false}],"value":[12]},{"nodeId":16,"name":"i","type":1}],"environment":{"level":0,"current":{"id":2209,"parent":"<BuiltInEnvironment>","memory":[["x",[{"nodeId":5,"name":"x","type":4,"definedAt":7,"cds":[{"id":15,"when":true}],"value":[6]},{"nodeId":11,"name":"x","type":4,"definedAt":13,"cds":[{"id":15,"when":false}],"value":[12]}]],["#sink:output",[{"nodeId":15,"name":"#sink:output","type":4,"definedAt":15,"cds":[]},{"nodeId":25,"name":"#sink:output","type":4,"definedAt":25,"cds":[]},{"nodeId":29,"name":"#sink:output","type":4,"definedAt":29,"cds":[]}]],["i",[{"nodeId":16,"name":"i","type":1,"definedAt":31,"value":[19],"iterated":true}]]],"globalEnv":true}},"graph":{"rootVertices":[0,1,2,6,5,7,8,12,11,13,14,15,16,17,18,19,23,25,27,29,30,31],"vertexInformation":[[0,{"tag":"use","id":0}],[1,{"tag":"value","id":1}],[2,{"tag":"fcall","id":2,"name":">","onlyBuiltin":true,"args":[{"nodeId":0,"type":32},{"nodeId":1,"type":32}],"origin":["builtin:d"]}],[6,{"tag":"value","id":6}],[5,{"tag":"vdef","id":5,"cds":[{"id":15,"when":true}],"source":[6]}],[7,{"tag":"fcall","id":7,"name":"<-","onlyBuiltin":true,"cds":[{"id":15,"when":true}],"args":[{"nodeId":5,"type":32},{"nodeId":6,"type":32}],"origin":["builtin:assign"]}],[8,{"tag":"fcall","id":8,"name":"{","onlyBuiltin":true,"cds":[{"id":15,"when":true}],"args":[{"nodeId":7,"type":32}],"origin":["builtin:el"]}],[12,{"tag":"value","id":12}],[11,{"tag":"vdef","id":11,"cds":[{"id":15,"when":false}],"source":[12]}],[13,{"tag":"fcall","id":13,"name":"<-","onlyBuiltin":true,"cds":[{"id":15,"when":false}],"args":[{"nodeId":11,"type":32},{"nodeId":12,"type":32}],"origin":["builtin:assign"]}],[14,{"tag":"fcall","id":14,"name":"{","onlyBuiltin":true,"cds":[{"id":15,"when":false}],"args":[{"nodeId":13,"type":32}],"origin":["builtin:el"]}],[15,{"tag":"fcall","id":15,"name":"if","onlyBuiltin":true,"args":[{"nodeId":2,"type":32},{"nodeId":8,"type":32},{"nodeId":14,"type":32}],"origin":["builtin:ite"]}],[16,{"tag":"vdef","id":16,"source":[19]}],[17,{"tag":"value","id":17}],[18,{"tag":"use","id":18}],[19,{"tag":"fcall","id":19,"name":":","onlyBuiltin":true,"args":[{"nodeId":17,"type":32},{"nodeId":18,"type":32}],"origin":["builtin:d"]}],[23,{"tag":"use","id":23,"cds":[{"id":31,"when":true}]}],[25,{"tag":"fcall","id":25,"name":"print","onlyBuiltin":true,"cds":[{"id":31,"when":true}],"args":[{"nodeId":23,"type":32}],"origin":["builtin:d"]}],[27,{"tag":"use","id":27,"cds":[{"id":31,"when":true}]}],[29,{"tag":"fcall","id":29,"name":"print","onlyBuiltin":true,"cds":[{"id":31,"when":true}],"args":[{"nodeId":27,"type":32}],"origin":["builtin:d"]}],[30,{"tag":"fcall","id":30,"name":"{","onlyBuiltin":true,"cds":[{"id":31,"when":true}],"args":[{"nodeId":25,"type":32},{"nodeId":29,"type":32}],"origin":["builtin:el"]}],[31,{"tag":"fcall","id":31,"name":"for","onlyBuiltin":true,"args":[{"nodeId":16,"type":32},{"nodeId":19,"type":32},{"nodeId":30,"type":32}],"origin":["builtin:fl"]}]],"edgeInformation":[[2,[[0,{"types":65}],[1,{"types":65}],[6,{"types":8192,"cd":{"id":15,"when":true}}],[12,{"types":8192,"cd":{"id":15,"when":false}}],["built-in:>",{"types":5}]]],[0,[[1,{"types":4096}]]],[1,[[2,{"types":4096}]]],[7,[[6,{"types":65}],[5,{"types":72}],["built-in:<-",{"types":5}],[8,{"types":4096}]]],[6,[[5,{"types":4096}]]],[5,[[7,{"types":4098}],[6,{"types":2}]]],[8,[[7,{"types":72}],["built-in:{",{"types":5}],[15,{"types":4096}]]],[15,[[8,{"types":72}],[14,{"types":72}],[2,{"types":65}],["built-in:if",{"types":5}],[17,{"types":4096}]]],[13,[[12,{"types":65}],[11,{"types":72}],["built-in:<-",{"types":5}],[14,{"types":4096}]]],[12,[[11,{"types":4096}]]],[11,[[13,{"types":4098}],[12,{"types":2}]]],[14,[[13,{"types":72}],["built-in:{",{"types":5}],[15,{"types":4096}]]],[19,[[17,{"types":65}],[18,{"types":65}],[16,{"types":4096}],["built-in::",{"types":5}]]],[18,[[5,{"types":1}],[11,{"types":1}],[19,{"types":4096}]]],[17,[[18,{"types":4096}]]],[25,[[23,{"types":73}],["built-in:print",{"types":5}],[27,{"types":4096}]]],[23,[[5,{"types":1}],[11,{"types":1}],[25,{"types":4096}]]],[29,[[27,{"types":73}],["built-in:print",{"types":5}],[30,{"types":4096}]]],[27,[[16,{"types":1}],[29,{"types":4096}]]],[30,[[25,{"types":64}],[29,{"types":72}],["built-in:{",{"types":5}],[16,{"types":4096}]]],[16,[[19,{"types":2}],[31,{"types":8194,"cd":{"id":31,"when":false}}],[23,{"types":8192,"cd":{"id":31,"when":true}}]]],[31,[[16,{"types":64}],[19,{"types":65}],[30,{"types":320}],["built-in:for",{"types":5}]]]],"_unknownSideEffects":[],"_ambientAccess":[[15,{"reads":["#options","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}],[25,{"reads":["#option:digits","#option:width","#option:max.print","#option:digits.secs","#option:useFancyQuotes","#option:scipen","#option:OutDec","#option:*","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}],[29,{"reads":["#options","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}]]},"entryPoint":15,"cfgEntry":0,"exitPoints":[{"type":0,"nodeId":31}],"hooks":[],".meta":{}}}}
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
{"type":"response-file-analysis","format":"compact","id":"1","cfg":"ᯡ࡙䂼ࢀܠ墠⹰ₛ⨢灓䤦栱䀭&℡ᤨ೨‶™堥樲Wؠ㰤䠧〬檧ᅎŢ尵礻ᬅᜲ╌⋈夥峴獊嗳䧊彬⢳ʰfጡ䊐Ōlဢ䲙獑җ㘱瞠傱▊祵ᄨ咸䕍ᖳ䮦嗵㢔ᤉ㛎άᜀג䀢㰠ተ噧0䨫րٔᓺ僪ö⅞ᐭ䬱怫熆㢀⃒*呋བ༲⻱拐挗笧䉬ᙇؠᗢϧ玑ᥙℋ⹌ṧܴ眱䋴  ","results":"ᯡࠣ䄬Ԁ朥ᢠ⹰ڀ■㚑䤦檲ⲐŒ≎ĸó⻀ᬵǸ吠拀ຨ㠠禥Ꮚᐰᨀ㢦瀠‣怫₱⧠ᝪ劭᫺⨡䲂ƴŔƄ¤ȄȠ峀˙憮牲凃㮓✾㸢䉧溔㤦⫋㗈L⨠ጳ౬怪ဣࠠ吡稠䄽ຠበเβ嫹籡㉮唦㴵᱀૦ᗨˈ඲â፼仂⃎晀吮㥳䰚呕睎⽟аⱊᔁ甥⏈兕ਦᬧ䲛敔Ⲱͳ敫玱畖Դ㎿Ⲏ㔊瀍吮❔ٕ垤柺㹃㻲䒦椾†犍倅㦩嬻䛈声←厯⩔ⵖ䏁᭸崹䰸㥍憅䱩玭፿ᯄ偬ₔଠH₶\"晠ȉᘠ᛬φᥒ৪冀⡵⌦╪㈠ᛆ•ᠡੵ$ⶳ唈㹬䀣倠䩀7況ƅ穼ঀ䂰偅䚧勰=䀮㉢㑪勊䄢ഠ㶴཮ࣰ7䄬䂠းዣ咡ᘠᏬ֔䄒楊ǔv㠠ಅ畺┌༪ʦ㛏ⷷ琦撙㙆ᮀご۸㖸桯⢹๳ᢂਧȺি㿸࿪䙃㨫璸恂⌣㙦ᓜ竘䌤橰啱䉲㡴滑䴉㼚び㒁淮篟一⸺ᕹဇᙊ敞Ꮦ㱘Ͷ⎐䓃┣㞚⠻̡䏪ဳ㗺僙⪨ᢨ䣺⤗յ僄∭䜣⁍撡∰ਹげࡉഹݙⵃⱠ硄ယඌʻ罘歨᥆⦦夨仪㦎⯨Ա⹊▉❊ᔫ▉‱済㭎柉᝞慳桁柘ཤȠ⢃梊侓榛⽻沋澆῱ἷ漚㾏氛⠠᥺ഴ戥䃠椦ഹԣ㤘ᒚ္Ყୟ欺だ泩ザ⛨㥎⏫祁⩈╉⍈ᖅ▉厚殰沉朣哋⻛擀ᜊൗᒠ攕棩ゎଇ崕ᢢ庛Ƞᵈܘ䡴䌢㊙ᒣ⋪ሠ洠攠⥛♢摽淣睠恶悾ᚙ崫斘潛泛呱ᖋί戙灉ᰥⵢఄᢋ⊦ႣḤ㤃ᲄ烜ᆆऋብ洒ᇄᄝᨦ杠朠〹ऻᕫ⯋䜮ჹᭈ˹孋❦᝾殡㹣䧁ܺᙛ卍奛❹潛梾枠ນ䛘㝿Ꮨ໖ᠹདྷ實⬞፵ԇ宒坦幄嫞曶ႍ୆粺佔ڰˇ₹嗅ჾ块僡妧ۓᾦⳂᎆ䤛ᅦ⵰ᦖ䁣僧ຨ⣒壂廦㤎‖偠㡇潚㑑䔆奆惿渱懴墠ᇅᄥ⃯ሡ惹叆㇔ᢄユ➮焓ၥⴂᮅ䢧ṯᲬ渶ԯቻ弁㨣級⠵㲻∴碝㢍⋭䖉护屡ኴ劻匒㖴㳼头䂍䡷૒ဍ纪囯⪮㈬ᚎ㸮秶忭ဤ㧷؎密儞咆爌ᾭ䜕㱭⚧ᙶ㒫㢮ᜅ嫔ⶏ湷㵆充揉㰘叙㺾ᖳᘠ䛵㡬⛭㩭॑㇥ጸ敎ൂ砘㋘湩⤶糎䛕㑮⛍ㅦ⯶㽽ၦƷ啭ⷊ厝⒊䵱繯ࠪ℠倮怣川ඨ㓿ⷊ㼭㳇p޵ⵃ㲅۪䶋㘀晫籠懁¹極嚋储痍㑖䘝㾡ട䦻ΰۚ࠭⨻⇐ᓯ䂀ᄢ絺樟䠉ॎ婀⃗䆔٢ក剶䀠滢ށ䮱⁵૱⭉׀⢄ᨭ⅖ဥ䃄ᓔᡒᢌਡ撪㊠ဆĨ䂨墄亜ዜ獰⢌ጢⰪ⫤⇅Ⴤ٤ᣁ唔䞉㺯ƐР?䊂傎Ҽ 煺Īᩤ囼䤽ᅒ҉ࠧ⍍䞩倾窠Ꮥ⑈ٔᠤ䨦ȉ们䆤ب䁎㈏⸤椕඀₫଀ᇣᄱⅵྡ㋈獌⚠ᣡ㙔ᬭäਖ਼‧⋽ዒⱗغ٫䃱攨ᘠ¼㨡㐹⬲⿦໲父ѡᒨ恝⑔䐬₊ⷈ嚺Џ᭥ी傚ȥ⩯玠瀈榶ᶂ㩅⣢㡙璆樸熨㽳แㆼ楶᫳せ旰ᇧ䁈ㆠ㱫傂䦲±兼ץᔢ䁸ુ䉼dӥЫ䫙啢䦉ၳ续棜⃅怷ਖ⊃䀠Ғ䣪恉寮兟ᕍ⎼அ೸㲺ηᔧ炨⩌奡泦䬫䈱搱ⲡᆐ⦠⡰挐⫥ᠥ؜ⳉ呑沓ȣƧૺ⪶䋈֥भI᳣ᘢ⅌۰␪䭖Ң笼垅䦌⁥䤡ᘴ奿䥦䂅〢䌭㽰ĥ᫤Ⲥ屪垨䢍ԡ䡀垻⠬ㅎי⭩ⓓ亳庡⩘䤷糒啺⫏⬝⍺硲X堤搠ƙ໅⫵⿒塵㌺┕⪖⼔浳㧎垠Ễ槝⋛䦦僴敌غ⥺糪㴖䄡ʫĹ➤⁏儀ㆪપ┵凮ᗖ奋Æ⯽ჲ䆊ۺ᢮᫨⭕㼹㔼⇊㛓੭⢵㭒喊澁櫂⟵న㖎䥻⛄䩍ⷴ䁝㙱⠧竽⤠⻳浴樋Ꮳ䓄׵Ქ⡰⤋嫋㔊糈嶹✋ᩋc㪰綈㪅㮈ۡ樭㷵甧嘻擒᫉㢗甬hㄠ猒械ݢᖴ䛫ᒮD̕⤯ᓀཌਨ暬≨ᕐొ㧑〉ڤ㭸ᐶ瓎ʲ澵䑴▔嬫磏媩┵兼犠嘽䨼⯥籚䍪垦擖ᑉ⼔掚๦઎㋍掅๵旛⏫奧泠歔㽸員纏糢橣勸浵偛寊歕㛷絹普䇈ᒢọ䃷ⷶ嫛盒墽⮖殎目䈊⻟⥝楙叡妛ĺ筈眗⎞㋦祰⛄樝栣䬉姦ႛᯟ㝖礏敪偎垄ᬥ狴㗄テ柉❕⒮ᕫ㘁撿槮涳罘喡㙇䆁宯ⲡ㺔⾖䅫缊➽ⷻ痺⋇毁毒煭㔞眔࿂ỉṋ⍚ൊ为咐ᡕ㈗ὤ䋞簍ᙏ樝䳐͠㈧ϼ݀痯⃽䋵旔㊄ਃ懕㑒ർ〲ൠᕏ感แ瞺ঢ⪍扱唔圫䊉ઐ旖ㄉറ䈵ؕ塳ᇖ㍐Ժ搦䛼䘵棳᛽粲㇮⧺彦揾濪亀㙆渠╲涙篩秴ླ兛⸗兆揄穇⪕擠⺣儉໰൳䃬畵㦶斗ᝁ敌➁促甯ᶨ泛橙㎻ឈຶ晳⇬㎝睙眻㧩夓Œ嬿油㆔码籭ዡྥ繏໔庽㗒ᐆ傷愉᜙潴拻參兽槜婧˖卒炶▘术⽯ㇺᾉ䦸ᐚ弳⛒緩䜚⺃垟㭯㫭匡咃痎᪣䐮ᗊ䀻ஓ暫⹵䅨ẍ䘹ᷨ⯻瑵矸廛䒖橡痔⤁ᵽ界姺ῃ䟚昌化翵䞙⎮㎍ỻ庌㐅尧嗜ཕ傯䪒ᙲ穬懻ᴫ溜琜岄䋒È琶⬛殅欼㣊⻷畺庽㽓毒➑噯৙ᰌ浗⨟ⳙ俻縇㰳ᚑⶐ籎愑ຣ焎粏ᵥ䓟▲耍樗佁ま丈彅暖䫲弅䬏䯪籷抡卛嫾ᤂ嚷祾〞ầ滞؝㦋䎖殿啩ᶌ潵⟍ⷷ漯絝綥಑⹖/ጠÈ㎇᭳䣶Ĭċᕀ㤍䴭㞅嬣婊䟼ᆈ䃢ᠧ夌琇ଲ⯗䢼ᚋ▄ђ䈌Ⳍ笶᧝䥝ᾂ侏媠⾬搌杗㥯䳝আ洭㭏䁼㨈危㡷䎔ᱣ⽻稃䇝䦄漼㡿伽⚆ྂ㫉ᒼ㚇潴橙嚣耄᭿塐⦼威ή祀㶝昇瞆桏嶢房杸㨀㝢水ギ檐⍌嬀㾅樐⫝̸௉坲始䷱挄Ⴭ㯿仌Ḅ罇栻喴瀂㝎実䋽㶇罚㫈㘭༊䅸ӛ䄣̏洯㮍䅃境㑴Ⰽ形堽㙃抄ⴌဃ烐ର⥃刎⃘穰㸌糇䪅Ѥ⻽溊ʟ姤㭜ⰳ悱榏娣嘽僒ᣔ㥭䠏愊箿崕Ḳც壗剢оར䕹幕攀僊㮤ⵜ画ऑ笙喽㷌检嬐㍂㴉ㄆ磩䖜欶ヶڌⷃ㬼⽉㫸ⴜ㡏ヾ䙘₃滌ᄒ寋宝为坉ٟ尽倊殃㢟哽篎㝫㪡嫂଼ᭀߎ䐣ᄵ㐺≠㐅彃ࢦ䝌㠼焄䣴ߍ崢⢹Ճ处㜣洂ྏذ㏜䔷㬲䙑䳃⾁⤄磳亢Ⴑ佘ܶ䧃ܽ梨㪨⫢笵愕䒫嚝‬䞕ᣜ㻝༶烈㬒ⷝ礿䒨竨㯝爷㍥د䛽΋⢦㯴ㆣᨲ壩硒⎃Ჲ䣢ᨸ┃儋彭⟥䚜㴳咳۱̂主ᝃ竺宲䬋䝁䠒㇜ⲻ㒷ל⃃ඇ炷砤㰃忋磫氜ⱂ䂷ᔛ㫰圄企儘߲㶽䢹䣔▌㬢墹䃜䘂⊂㞌⣒Ҳ㦬撽⃊䙲╣状傺♔┬檱攜硚㔂窽愕┺⮲ଂ䝛䗷䝭皼擽䕚㘃挳჉䔗䊽縄傼擴㵝શ೚█ℂ㢴㢭➓孲斳徝䑆⎼ᘲ㢹搫婽ᜱ㒧ڿ峲Ḳ焁䓿嗒㖂ᒩ䗚㧌弱絀䖟倭℻缠撯吲掉岚Ҡ 竰伔˹慉⨁䩌撅滽৛㍨渺罙媑䰢坧孈䅒ʯ᪅Ỵ䤩狀笸桏姠俬愆㏳秬์懅ᥝ憇஼禧ๆ奇珌僅⿩熮䢰枤嵔⦳ர䳥╎ㇷ俀䆄ᅔ泋෢礇⭓⧻๔䝦䝔庬䬷⃄磏㻦㏐恳坄唕䯟༄㡋㦍䡜帉ཟ慦畜俧ɂ礠仗⪚͆خ焬簅ݕ溨䯠咇ㅛ漟䣨榷緻ᅀⱬ三⣅ᥤ䪢沘㍖؄䡢儛筑㈐䪀况䝟䕛੼榥糊妻灂彦я㦭䳧㎄೼䗮䬢䅆㭒⦴瀿㳧㓁⥫਒䬶啘ᕅ䴪朵❆ᕆ丂嬛壟ᕃ඄䶧矵㨜䳔塶湘䗎ຼ捶⣐礯垔䨇嫵☇䨟⁆ოᖠཆ〧潂ी ⤸橿ᜈ㟪ㅶⰕቡ撨ᆬ㍌吥歍撞Є帥䡍㢬㱈ᦹ硎晧䪰婞͏䒅㌒壞᥉憜欐凉歯璃⯄岁冨兢⫥ᒵ婉▏㊮偕Ꮝ←牵᧱ͨ澷ḇ櫺湌啰ᰇᾥ曭檌獏橅㦒媍㍗⤕⛯㢄⯕槕㶐疋糝᨞㾩Ѧ䫲厙惩䂗䮵ᰅᅑᦆζ妡䱩奦檳ᇹ淈㇔੼巪⳨ૌ剧滁翌᥻జ壙拌୨⪲澕࣋䖊岾廱奏溓ᯠ卥弓冊⨸嵩ᑍ剠嫠⎵㹋ஊ畇ḭ曊७櫪偅䌑ୢ᪊增煍⍫毗ậ巪䮜嬌囵穤籾ᩴ帉㕍疆䫉ឹ珖ඏ᯦卨䧏㳌沁ṭ࿨͵ᬲᐙ棯ᦏ屶喱山悀嫾契嚍浬୙傕溊榏ᮆ奭冈嵮持囩౉ͭ娤᥅ޮ䕦᪽屉֌╲寛ᵉኌㅦ嬫ᠭዉ梉尕嘭భ䍥寮妥㎎㶄ᯮᵵ䷮孭扗፽㭫垀䬅壽ឈ⦛⮯ል⻊筯⭏៵῍፼ด忭㏊≼㪳坭乎ƚ殑᫝ⷈⶑᏹ弾ᴈ緁檙函䳊ᝩ媥咍਎ឈ立儕㮎䭣寭吣枈巒㋛涆俉癬吓弝ઋⅹ㕸嘝㶊沁⩊嶕ሌ坠⩍務樎岒ᬨ宍昉ᅠ占㩣⼭彮ᩗ娉侈ᎏ助怉绉幰櫡ቕ羌哈㇊⭲⠧咳ᡌⳲ欷㒮⢩ෲ⃵䃟☀ٶ憵ಧत㦀㖴 壆⋀ဦ䶪䁖䶔禶ໂ撨⪰猲㓂䟌⇃㗷壖斂⟒䃀ᲧჍಒ㻤棓㸎⦒段櫓䜾█枲䀠峾⭊焍㺌ጫ咣㧩历剏差Ⰺ➍䩀㋭簊㥾歼嗭眏⭧箢㪣ገ䍶߹”娊ᅸۂ嶞᥌捵ڂ㣍३䃻㫵怍㺌殜⌜揽⺫⃲㫘噹㌊֎婫婽㰻ᩮ⴨㽵㨋⎂窪ヽⲊ㞏䎈㳅⸈ㄟ璸㖙ᘽ䭃媕࣮卹箉傽䈈䓺櫂㓭樿㶆㭪ᇭ䔕枒⟊㐳椋羅㮥岍氻桱ߢ彝箊ഓ搒㩓㶾写➵嘕㠻筠獲㆓涊䎍橘傍䈌惥㏒㎣殽羅娨㙅岹ᄑ⚅勹ᆹᔔ䈺滝╌җ⬩廅昿潢書㞙ℎ䶸㫀ፕ伎㆜止㓕ඹţᯏ幦ㆸ杼⚖墓⠎ᳫ笓尓⽊䝶宎㛡䲸䋥㬎㿳㲼儒៤ᡑ磎掛橻孑喏䳪✰〫窼崈嘪墍∉崄ᙕ㶥㵯意⠁㾓ۍ㳳⯕㥣囋⽻宑坣⦹穬朑㝓ɼ䒂杣Ოᖽ䝪Ѓ庱䔏厄⛳孋ᙽ♻៳ᇫ㡊猉朞㋋繽欀嚟喳ᅸ⹸嚙ᚋ摽䖔圄峫᣷䫪寞圝敻狽♰かᢍ̅橾㌫勸檘᠁墋⮮᫪㚍᪫瓹㖚㬴刉䦿㿖箑㐍⣹楱ᛠษ檹$˩ㄽ睽唇嚰፫剗ԁ氣㘝甈㥶氿崅烻㦋簀㡻斺繧⠟呋碎囧੅夓怾㳹୓㸣瑾㞇杻彥╻ᴅᜆ囋璹攓♐㓝䓽斛睺㷳⨊᫲᪻㍵⑹Ę箪㖋౹嫤柑㏻䘺㫾稫䀍㝺ὴ眗㘋侗ώឃᷓ䃾朄㵹㛭痿ᑲ⛊㴻⋾伃♒セ慹维ហ祍⯸ᔉੱ㓧㞽ᔍ矀㘓堿盦⪃㱻ᶍᖟ䯰㗋嫿᝽༕㎞每固爱㳻㙟᫥⩀绻䱼県࿆㨚妼∖瞰硛懻暨Áṛº⳧埰獛㖻Ԗྺ㣛渮⻡๣㑧Ҿ㾅⏙㮹牝漚੄缻୾缞砈盚戾垀未㸧呼䈇࿆ᷧ䪼㻧们緽畾✆囡㘛婟稄从傋Ẹ㛰༢矱䷭ǥ睯⦋ᕞ䇶᠑儋䵘∏导珅㊌价㪃冇潺戏坖ホ屚⻰㙷㩡僼㽩๮㙧幼秳⻈炛ᩚỼ㚁媛კ㇦㠎ᬕ滚䃴』㣋᝺㼟曕嬛揿料㞐㏋⓹䍸今剅⮋瓾⽭ㅋそ䮒亣ㇻ从盦伝ᴋ⑟宾乘ょ柮ᨔ欢㴛倏㯅侉㛷穽娓␌硩嗿䔖㭙㬇幞ↆ湯増嚫绡濜絗ᒎ׺㟎籷察战勘竗糹槼⻰炷㟸׾漯㹇瓚☞國㶷奙᫠曑瑷⥸ⷬ垹㾗丌㸅⾾緇ṹʝ⽰磷Ⴜϼ矌耋仛姲湁篷❞䏤㞁瑗㹘则仦疓৞台人ョ㏻牱〆烹癙廼圏ニ⊘జ‘竖淚䷤爧养妋稖彚㴫楘㐍⨠ぷ᛾搁式愷熿ᘝޙ症᫜票᏾琽৊䶜涞炯䩝冨ఇ㘶傘㊘Ṁ塧ⴊᴂ幉ỗኙఙΎ敯皹㰏癎窞䙟㐙睢禛⬞弛抓㚏㳹納⹵牗泊˿㩤犷䳜䷲Ṙ坯旨篬窹煅姟ჸ⸴瀿ྭ嫷㛯᯻帋ࠑ橰纓壾᥸廰ᅏ䰊䯸ẅ熿䝚柦睨笷懟䘈澡呿䶙᠏㮤穟哺巡廻㟟峾糼἞婯搼৭纕粷䞟ᙿ㻱燍䩮Ⳙă䮽⬅禯拯ඝⲓ埥㴮ᴣ獳䋎澊᠆翍牣墝毦ゕ⇳磼䭘緍獷兞ὸÃ䎪㬑䦕枯㼝๳痸䞝啃㙷䫾喙㴃⟏˥窗殟⻝搑⏤垇粻疟庡砘ఋ㟟㻛㡛旳⩝䰪W彁絠ಇ堮澘ᔉᖳ纼竉愗㴝炓盿䂵紞獩䀾ᛛ嚌ީơ爁漓ཽ瞆偙朸㶓疛唞ယጂ恵續ԟ捗ᐢ玒⡄愅峛᝗䗞焘ᠾ激ᘭ᡿撷╜ศњ൩͋㞗䙡侙攂ί庯禺浟᝜监珹Ă㕔ಯ吢⸺㬣䰽␭Ꮸ撃ガᵃ࣯ჭ६㊱傄⺰≧ᇒᡦ᥈浖⪭ᩀ䁳⍘ढ䂨ࣤ崺ࡦㄪ擦᫔䓰妬孆稲掝䤮⏑䇤Ꮁᲀ祋䚗ቬᔒ⩩幕㲦ᾈк狅坡䱛琼⁭乛秇柟Ǭ懐෮䂳系獟仡撚紆䯉㸡㭘ᄟ㐢洒ᯭଦ籜๪䞮縤檈ၩ㚖碢橀欣℮˼啴帉犨⒞㤥瘌掤绕秼ᢰ䪣崓⡑欭̮ఠ䡾嘚ል精䅶㠸᧐椣ೱ彾Ā泈ྷ孞䷹崃灠䅋Ҝᖥ〢(䡄第㴠㛘㗡ҧ吂翓成䒲ጛ㯣䈭ͬᙯ汈㚗尞垘䈼ኼ璇㩖愠扌焮䁏潑䔎犤㥁ᡥ⬇Ѿ㸣媭亠䥍ନ勾ἢȶ副䮞ⶺㄸ旉ᐴ܌ῷⴢ䬑㉕烲≙ର⫖㉧䗃⒅㺗وშ伢Ԓ硍羓⋹ଟ嵾ൻȶ㢅ᄷ҅湝④➓䋷ល嘄චⲦ⸦爎禲↓礂滀䨣ᨬ≛₠⵶౺屾瑦☇呮書䒻殨摝昨⯰䣗⊱࡯䱁勩૎႟兩㥼ᡷӂ温扑強⎻煌║ⷛ夸慼䚩慨囜粫៸睳┡ཛ䱑ၦ⌹ⲗǪֵ梠炝⤯拺您綵࿳匡ㇸ瀱᷐帶䓂ᛐ婂ᬪ晈愒ϼභ䳡籥ဈ᮹凅䚊ᰐ怜浔㡟䣱⍑珄ⰱᲛ䌈撏Ǭ䙊ᒐ涣縩᱋夕塺㘔⿑⽦樏碔䇡䘡渠椃ᰨ嫺ᢼ⎃ཱི䑞櫚值䱦公ҁ溸朝᦮濻ᤃ̻࢓伱䐛瘺㑧燞ܼ᡿྽Ω籋彛簿ௌ㺱䧦༱竔ⸯ嬱᫨栔䈬癄ℎ抛炨㴁绤́⊀兹㌪ᨸ䵃憨㩗漦挓஢⤡ḉ刲摺ǫ䙭䢇᫂砬ぜ罍⊨࣒侑唈༻䉱熋塸Ꮏ㮴னᅋ碽巏฾䛱;洵ዖỗࠛ欘玂簯ṍ墡ᶏ୏䟱䈛〄ɱ湀Ⓗ摈䢂ၭौ㣥Ჷ冢⩩ᥥ挷όᆩ䟩Ფ縣⡮㗻㣀㶗ૢ㾑榚ഹ俛ᚤ╸ᱯජؗᥟ㞋⍍ন⛩嬋欴瑥Ŭ䓥拤篂汨癊䣮ጟ༄➩㽥碰౳幀֡ᘠ埜Ⅽ㛲咸捂侢⺑៙犸屾⺪◈┙ળ⚓ᥔ絴≲䫲ⵉᵄ㊰扱兔ل暘浲ឬ╇擳䋜侒㌁㭥窷㊄䤯ࠃ拗⯂⼩浓罣叝ଘ⮡幥皰᾿䥣䞕ᭀ縃ㄨ⡔璡厀䨺♩ؙ撲扶䅈⟉᭛س⥭橝ᓽ絒䡟孉፦犹㟋ग़չᜏ⼳佯敶夑⌈伪㴉䙆਍炑檕◄滤捳Ხ㕇墾⏱䰨㟩⪄ľ窔⇴▝ᄸ桲ᑕ捕榟厇඲㺑㇆ۄ屦Ū❧渗ⲝ㍨ᕞ㔄剓ದ⏎汆璷䲉䄦┶Ჟ㛳⹫ᙊ磋⊾䧆⼊揅₿⺴纮♽ዸ痲⫩๧磆剑ᆊ▲ඇ䬷硴䈞┩ᠴ潲㫫Յ礉⏇൰㹑ᣅƲ㉴⊚⣽ᩏ˳ዪⵊವ劁䭺⭉㶤ᆼ㊏᧨曆᪬䃂摯⏨᝺⎈䪜㉱䗙⪶籭⧾朳᫋ͳ喫ᛡ璩拍䭶⣉⃤ʾʃ奎ۇᚔ䝒滮䉃洙⎂並⍁凉䛂ຬ槫׭⚸盃ᡮ݌䃵匔䳀⃑Ꮴ犵๲ᥙ族懤䖲喯㕆复㋋䪬◹അᲾ粖㦞枞Ⴜ緜屮佘哉獷⁚㊚څĹ穸䧖⛓捼唵剪獐ಾ㊱䤦ⅉや㠊䒮凲杣᷐汓硯䍓㒣䎵䴦㓹䀚ˇ㩼祩斵ოճ瑬ཚ唆ዷ乖Ⲿ䋇㰀ƅ䥅◃Ὤ禒㵩䑔紒劑䩾ら㬆攰湿ṫ笝⃄䃓㾂摇䍼䈤え㗄ᄺ㩩䅛ࢭؔ䁒ಬ唭縦儑䦚൅ౄ⡫ᨿ儻Åኔ᳒㹢᱌‧䌞䋦ஔࢁ欸䘿焤䕡Ꮤ⼃ᓣ杁㣶シ䧝ؑ巰缸缊ᚆ燋ᠧᄬ傓⿩ݝ糐猁䢮㰙≄恷纆礵䐿“疲❯ὗ瓙㌾ࣉ娥椄➶犅਌ܟ滌畓囫ི泎勰⤚㈩؇₳䅿榘ᕥᔗ⢜䡬ώ㴎獔䰕妉缆䎸ẚ榦✶ᒌ疫թ⃐ӭ㏉ड㇥瀷妿㋋䕬◍斂䐒Ḗ磇罯᎛༒ヅᮆ媺ɨ▬朢ᔌ孓ᅈ䕚ጁ叙䴺⼙ᜄ䞊►煆㪗‗㣓桮㽗峃૲⥑⍅焇റㆂ᧍窹ᙌ旃弯壔咲䩸矒⩱昄඼犏祕ᒏἢ䠍ᓬٟ抲狖ⶥ䋙శ癴粞昉最弍㸫公㝋洈琏䭲㿹঄౲䥿㥸䕒檂栓晉㧵㌂⍜⵶⿚粵ᩰॣ䕽ᙶ晲搬ᝬ硐沷Ꮜⵆ㽙⸄⦽抇⦍⒃ᠲ耜浏孞狆㍐⬡㬥㶆嶶祬┨⑊Ḍ䤪䇵⹓⋼ʔ⬎⪅ἅ▲侶憞⯇榲拒孮哗犻௩ූ⠥䔄Ẅ䖘ᄮ❚ᒒ欒ṏ⽛ૹ爫仾⿥䉷᩼╭熧柔岜填ྫྷ⽆䫉按〉✙䆵噳癧ᖳ៏濂䳪㳋繕ᾞ⪖੹⎉ࡵ䞹㖔ᖷ䛢弼秪ᰯӉ✾䬑䪡⫅╶恻㩽▗䑔坬䅪࣍᝘ዒ⯰⣅㈅ 兽㗉唠摆ᘒ僫糪ݨ村䯔⢹┹孷繿㖁䗜哫ၜ䮫穪䏠䣅㉥Ⱀ⽅䟇⹵⊟喦呤岊䌲⇈寳欅⬓䵵㜵玆⹴আ喑囼升ݪ⟩⛃媶㍁ఉ㍕來澹㕯断喒岲筼ᗋ㽙檯玧䡂㉙ⷻ䞸䥼㥥擖吂噓彯䑂̊民䫚㌵厴啴▟㬊嗢奊硢Ӎዄ䎝⮢䦵☡ࡦ䬁䶕祹啎屨獊ྲ締媱㊫ⶮⓕ榵䳋ᦆ痦ណ娪漊忯㫀竾毣⿑㜅㽶㺺ų晗ѿ᪪上ᣉ᳔⪧櫕⪝⼵ḇ஺浠খ暞剘砊ǎ㭓嫈䨠濕䒉纛᝿ઈ啩ᛕ愊䙄介煠⫷⫒⿍ⱕ岷཰ቸ嗖䜴吚媒ᴒ盓ᴗଯⳣⴅ⭄ၿඈ畗៧ᅚ堊䧬募܊⮇〝㚞㍵ñ㕨෣ᐹ摌䐺䬨湓䪸ᯙ⽍ㇵ㹷Ӳ畹䗫ᗁ周兒䟌泙嬍ᮈ潝▹䝥⽼ඒ䷁囉喪羋࿌槛ڭᯧ⸿冭͗❻噩䷔喹僚柫䂎⿧䛵檼潽␾㝕Ԃᎇ䶎噸ሊ告纋潅竨櫫瘫㱩䯵卶⦪祹摩徚䱺ᒋ䗗檤宔橫⑱ʹ厺䵰㗕柑劰䃪岊姗ᪧ擻仠ⶵ痧⫷冉㖐㐩喅▋楎廐⫚殥⾋㞭⥖康⭱榒㝑屓⬻城盐䳿哝⮡㟍強拼䅠ⴿ噃␴䩺㿎㳑⛖᭒氣㆕䭖狰䥺䶜㟌ጆ悻䖉忴囐⫝̸棋㴭⫔ǿ孬㘐唉宦橻໳ᷜᛶ婴棣㩍佥㫱㦞ᕄ呃学璺窎◟ង㯚ⵧ㒍⿔㣱᭱׌᭭失㤪㤫烯ᄖત㇁⣁⺰䨼創儅Ӑ庢カ⭆墪द䏆丁⺄縴㨴夡䛽Ո洙ᶨ̬䣗㊁䎌㖱い䜹乨兺䛇剈嫂糣橈睁暻⫗ඣ〒硖峾孢斻㚩告倒෍ᅉ嫚᭿⩉㩵Ꮦ⠎䮁昈圼垎堃撋ໞ䴫㎪燃⟥㬵湴䶇◎盪傒毪唏ො櫩嬞溨再㑇᳸ռ无吺Ღ峜築Ⳓ囿ᮁ瀓┕䃕使ẛ㖡味干婊伫㗊ᚮ寑気⼍ỔỸ⽳淢ⓝ婮粻ҏ⛆ộ⌨ⵠ㫭䰦䙿ᮘ斦眶岎䪚ᯏᯋ㬗᪗⫯㔭⢔糵㭲㴣囸傖盪䳫懚彝䭛榋ⅵ欖ㇻ⽳嶆枂䀾今氌㷞䜇孋䵏▭瞗⏳ζⷝ畆‖撺֏燘໕嫇楋⏭ࢗ䫴㊔ᶙ瓟卶掚篩泃弇૱淿⌽ᢕㇸ㾙ᥣ嘃堢懺ᵯ揍瓝⩩泛䢍১᫳↰㻴痧孮慍甉໵䪯䦧橿⎌⠄图羊樶畁壒奺抉淆廝娫椯✭ە侰⎘̥ॖᤡ摻簋ᇓ圚篃⫙⣝‘䏼❠浬㝿媖減ᾏ忛県实湁⽍箕坶羊㴨㟬坡嗚హ寒拽尒樠秝ʗ௼㭬䏨咭兾焺弌ᢔ䓿㬱椰縕匯䑘榊Ω嚤嵁昦昋䢗勑媛殩㵁∬ഏ䵰綥咯崦夛֌ᡑ܉筓湜㭝潖嬸ù᤺囦墮䜦塊㳛㻨嵝汵㦣㼤ᱛ⍳䎡皾嬁䓋㫈碒㫡寑仨箣䰆㦷䃥丑瓈㴞槫ĉ湚䈄畟欧㰝ᑗ䅿ᾒ␍෣嫲䮦瞬撊䬊琊ᩃ⌍↮ї⾃䎥杩厦兛綉ॕ皨箟⮵⓵演ࡸज䨝畉Ḧ塧ႈ䒒㳅婭浨䳽႖桗झ͟癐㮎嶦獭ゕ㺹ᬱ⳸縍⳹ᓾ䞟ϰి咡偢䬻㲅㇗䝄ὸ緝侬牐䂛夿ᙟ圴学ⰺ䒃↩窎ᨈ琪㺮柰᣿紫琷⾾熧䬽巂㇃᫆ᬫ➣઴ষᤁ⍢์㴚瀧⤺槅座㈾⬠河گ杸儜Ꮽ朤㦠涺✿姜䇢ɱᩋ㜃〔柰䣼絘䵲㛁毦ᔻΈ໗寁ᤙ堃ỷ繟ᤌδ㟠㵦奦瞨䢍㇖穐᷈棵弯幅㹳⍟㓔ゝ⊛碸岜㺱⟱ẩ坣ޯ瑙ՠϣ໪㩑䛇‼沁✏䝀⢫㕳㝯啘Ӻ啴㙒㙑䄂渼咁䛉ٖᣐ朎⬮巏烾推┤ㅔ椫擥䷀满♔临晃洭湔生⎰番㎲篆ҹʈ䦲篜᧟〕祵牗彺叴䱌㱱灆犿㲍ᆫ筻櫟⛓夭歓壢䐆䵈㦉䋭⨹㲙ী㭔Ჿ㙃ㅯ扐嚖浯ఴ㍉䖇焊窝㻒㭌὏⚃î⻷䓬́丮岞焊⠸ẅ瓵柃᳟△Ὥᕖ㔌㷭ర㬋⇦摏ጪ剆㰘㙲᪥㚰㧿Ⅿ⒒睃ೢ僩ⱉ䯚抇摥溯䱽洸◲ㅞ䚦ᢨ帥碪ᙒ⯚⊵㰌㞱⊁᜹㗶熬憾᧬ᐃ㚆㚾⟚ᆬ∽᷹弃拮翽䥽畨仄㾖䠧殼⪚ㆮ斆ᭌ硓祬䩚㽧㎩㜮ᬹ摇熾㹋㧎笧ᯜ拳߯ᄆ᳦攳五㕙婆㎽璜⨙杯౼恣⌬棟⓮ᗮ畷䇞绝╌⚉䖽柅ᨗ⚳园楒ヺ玝㞑ㄩ懆៉榀◈ᶳᮤ羃湯博咐夢䰱㒴旧䣁㽋∔篡潂爃̭᝞ᴊ䮮皾㦬疆䚹仟妿䜘ᰬ熝㕕੓熛୨ᗱ㺞箦ㆼ妙佞ᛞ῏劽⅌ɚ䳢᏶䳄㡥庇䑽䦃ਙឋⱲ灋敏ᝒଁ፭眲㧞楇堽ᯥ⧽昰㖂玫羗མ䄜友౹ら噷㶼溄槜垐Ḳ碓免弃擲䥄ඈ媑亇惫ᛚ▯穊岔漹ⷔ櫚甜⭅⽏幊梧椺ׂᘋᛗ沂枝ۭ⁔ഓ㎆ⱗ娵䃶悿檇姨囲溪繣䧌૘斗昂⼈婵攇⢿ⶀ姹曨嫤擓䩎䣲匚䮧⽘㞕獷婾᧝瘓尔如看ネ恔㳢͉ⱒ㭶悲᥾ඒÞឝᷪ綳筎扸⫳䮡桞⨱椧愾ⶒ䇳㭶槀撫峥㛝㝢珕ⵖ㽵瑗媻࢜ㇳ噢樚ⶳ淬㫐㋻慍䵅㛹凶ᆿ煉痁噾孚滃憎ә竪㏿ⷿᰕ掻ቼⵍ㘆㙖嵂棓れ⣞፰⬲ⱕ㔹糇烽ɘ㛻ធ᫏㬋㷌Ŗ拴寐濃㿜䗗∌碎᧱嘳ᷖ昳笄᳑⛳ᕯ侳಑浖䭿㦂䇛⫈᷶篃綎姞⓭㖥䒓㯕弇斿ᮝ娖إ岋⮣斎⻟㛿捗⿸㒅擖♻ゖ盝⠅嫜筋ᯮᩕ᫷፬嚋㒎淆䑾楘ෙᜇỊ璙耖ᷝ⋯ᰁ䷣㶽朧ࣾ沆ᗋ圫帎活枍䯑眈ᐇ七㦙犋ⲻ㖆㾜囵媎㡛㧍⚷攘㮎」㔽狻೺璁䬼扡⴦扳汬⇝睹尝滱㎭宊㻿熜㘋޸嫂檛ỏ滞⻳㶵洿ạ䣷⽽嚔㶯嚇਼懛῎ᅕۧ䮖倆㰅晆៿΄淚垢州浫ώ擲睱᭪伐㹝屶槾疇ڲ䠚夞炋怌磕㌀孭㜉㞅滧ǿ⮙㪰盍ˬ痫畧叟竴䮠渋㻽敷᷾➇㗼筇弆洧仮ߞ㄃筙ⷠᲭ棗⣾គ⸚䩽嵈澻䣯孞ӡᮂ䙋㲉剗⚻型疭矠㹊疧⠾寚䦌ݵ⼐緽湆嵼䄑竼㙟嫖粑Ἦ㒘仭䐙ീ繍巷ў掟嶡癏Ἄ竛䠏৑ᇶ䜼亠礅朗乼摅税೿ᦇⅦ䊦䒉杣؃⩭⏮䀷ᔯ珕亾䌰گ䰫眄⃚琮䛰ⶔ၎普妿䯂⊢°廲ۦ⎱摾垔愸⹘斥䪪㡻⣍栭஗妁濛䌽䫖滩䝜ᲯῚ䖮㯔च揔国弔曛்淖煤箘῟っ粮ᱻ侚⸔圷弯㊇㴌灒ȝ㯁Ḉ簌撖䊸Ξ樘盯屖縧掍ᡚ燿止᳸疽梮_Ꮩ綱㞂崊碇䍎撕ග䝤Ὄ笍䌗㹚⾚秉倝徙㲻㨽⛾ਈ檣璔竄喯ݟㄘ珎བ媑箋猽䗝㨈术⻸瑝噦ᩚĒ⎷仱㤔㷧䖾㲔ሐ䝞ὒ〫䛮⯽庇␌毘梡撇㡼痑懼㮨尻㛭度⧿焎㏆⸱ⷙ櫓箿咕䃵߳Ṵ宣斮㉞ጆ㸙瞨㤖敧֌⢓㋳杊澌睫乻䑈ㄔ㮜᠗庅灙夌俓䉹未⻂絃爮㝛ഒ渌⽆ᷥ橝罭⒖维堃ἃ寭燷䈋䮔䏬圩嬱盛悼皔໾柶嚯勽佯䙟橏旃㘢嵮牷獼㆘權⬪丢秓筶ӛᬍ搇⾚嫦暙壔沐嗿䜯ᶭ㤃楖㑝̗⎼橁㤽䚻䗍矐㇡箾⽇浙筎৾墅௡伩㺎攧䱽溑䇯坠彊㪻描潞䬌᧛盜㬂珷唿攄嘙毩廏㫍洮旘㌟⏎伋㺡糋⛾亙易叼崗㯫沎ᒈଉ嘋⹩᧖敷紌暑ᗻ栉彯㉛樮㧟ᦂ㯥⺓夾滷㼬䮐斂砀嵳㩕ᢗ嗜甖௼暮㦡籗㠼䶖淺㠈尾禋噎䋞伉ⶵ矐㡎猗ෙ᷑缒⯹崃崧庎哝眖㯺⿷必搭✏Ζ懫ᜨ帔纝堾㨍漆ᮻ癍㵒捗䓾゗渂༷廜犧縯㞈礃ࠚ穨㭠沧耏֐燾ᝡᶳ㈛愿䰒欇㷟溁㰅斋ᤎ妘㘌奻怙㌉住㒜䈟䰈Ί㳲掓䤔广㗠瞰浚玛囇擜㶙␇堓㨳瀧埾䔞縇൓ⷵ棫缏䌘߳癓泃毛灞ޗ⏼㟓渪珻䆏㻻Ἄ⯪♀穅熯湞瞿㻣ྟṲ结羯㻛਑柞竗峬緙显攚琜佧氺瑆䡗䛙稚䟁乘砣浹函䦟⋴ፌ㱲㮚熾䏞䘄䮾ἱ樞羯⽽咗Ѝ圦㷞盝䌎ኝ㒙㮠ἒ竘榻㙼⤜⯹䟞㹕耇吿熙䈘ុἾ㩍稇᰿够侵ᚩⷨ獋柇ಛ爊初ᮘ幫濗籜ܑ嗽ᴵ循䣮䵩ᑈ纚≘伈⼱巴势罝ᇀఉ᱈擃ᚆ⌋i價䥀很デℴ㊔冿潦掸桐敮ᐦ〵⼑䉕沸㌫窾ṩਖ⇗㽓啢䏿洏䔇秀槡祩縏㒼䙦慷濶Ꭳ牎䶘ğ攊םಪ㴧竤䄪㙮⧮撑ፁ㍳嫚ੌ␑各㿂↉潽㝢凭䯰㠎䍊䎖拈ឤᨺᡇ具₝⺤س猢攺桡嫉䑸㺀ሠ\"䴊!ᐲĶŀᠠ㚡咭*㨓àฌ磲᥮攡儗㌯చᆁ㈃嘣㠜協糋筯⃞甐挌矌㾪甏栃埛∅埸廧㫣櫯ᱜ䌔缊濊廢㩻惾嚿洓㝱㹃Ⳡ䉿⦝ᜣ៬ⶒ繐䣏甜⬝咰栭㿕緷爔Νฒ㠁傆籨Ə湱圜㊶澬ȍ箅ᇿ盼䤟␜㞑㷸竬憎⊚㤕緹廖祎枏导ᜓ秩猩㾲咷碞Ş᯾栞広磛炣⯞〰A״↝⃰弸怋デ獬ቹ㌟䢾⿆ࢠ䇯慼喟琞埪罚縋牿満昘堊忋㽨Ꮟ懟杂縞奫彞喖缏䖜窘䠛德癱尓濿䐇޲䄜䈋䩑ⴁ◼㾴畯㹔巔㠱瞿欋᢯ࣞ㧡ᰚⅦ瀍៴Ⱦ羚ࡹ粯篇◯曏崟⏈䰝䘚ฑ怌䴴濙彛₶糍䉟癀ޏ台⎞á〘掷Ᲊ淭忐㽆ṇ㳝篵煃⶝䠠焎㍝ߘ᎐ḏ䛩篐筶囂嶡㯲卫暹尗ऌ 籚岃㉇痉ⲿ匘⪞櫡樚㴴栀執弳纙籕篨เ῏咠燞爣昚⠪䀭⁆忍灚ȕ簸ӟ玧䖈ጘỀᐢ•䈥䨩灅䁞ᐤ繈ʳ窊❠ᚿ匠䚞縜㠦劢根梦4瀹悘ぢښᛸ䞠⃠䄡挢䘚䰭᠁ぎ羵Ċ绔Јћ犀ᴀ㙥ⓞ䃡ḧ㰭砻ⷾ㞷笤渽絢桁爀ᮁ哻㼡曝㮘䝳㬎U偷㍤廰Ί稁玠ẗ奣Პ憜ᰘȨᆤࡓₜ⃮䑚̯硤੨ኞᔟᆡጣ堛䰩纡⁒忖₧繖縌ݟ犏潠䗠粰䰠搢䨭䨣灅䁪䄕ᬂ練ԏ璨ჳ઀皞ঢ൓∫崧ࡖ樣畤䈚̆ظཷ檰⬟ᦡ尜嘤氭搰灟ႜぽ䅥ɿ䈼ଐᲐ㳀䬎䪣ƙྕ䈌緢ⁿ实漋㶻笇ᘠᅯఇ⥎篼஛ㄐ倌寫徽伩嚊帀Ьࡿ杀⃮㲡嘜皋羗獦㡁窸惽绁ϐ܈সἐ゠㳡⾢䐥刪ⰷ硍ゕ䂼䆻ِ̒तἨ侀审ࡢ攦丯砺偐ႅ悬ŏιп珘ᣈ㏱⏡墢䲤ሬᡫᡃ䢇惊↫Ξڄဘᡈ㛟ᛡ䜢㬥䔫Ȳ⡒ࡩ愋嬊╽窟瞤ᓗ寏ᑶ䀜殙ᄖ〷㑖⡢朶䄪ᳺ܊ㄕ懷劗㍒䑢㶘㻳瘏ᷮ㾹ფŎ㱽揲ফ⣨㬀昤客稧ᦇ怶㿿⡯უ⅋͌ࠒࠤᑈ⠰䣁堝护ศ焤㡖梊纘憾䔳߼๬ᘰ㖰埀ⓣ᪳唯崤汏㜮儈¼䍓ԜࣨᎸ⭀䃁ඣ⚧Ԫ㠺їᡑ⃩ⅰ䉸݂ხ柗䫷Ɂ焣⟚␗ἃ短࢛ㄬ∗▝ޜ烎潋呟㹁ᝣ䊙मᜋῼ➢ý᰹㳍Ũɰ៫ૐ杤᫣⪦☯嘽ᡑ塧ㄚ⢿˄:ฌᏪᝐ縞ᨢ֧㘨ᐺѕ悉クŖ䏁й⇜ჳ༐矁剐⦤是帰硆ႋヺ懞ᑿڒྜᖸ㐐櫡ΰ㘥‗ᨰɒ桸焐ↅ䍠䕮থ⸝ᇰ畡揼⵹䌫窏䗵ࢄ⾚匋䊡ᬚ੹淘㋯ᖖㄜҧ甗سῲᡩ焈憂ⶃܢ䂢ᛀ㉿ᗡ摂҂悮㸾摓塻炯憄఼̛ܺក㢐䗁扄▧尯ᘶɎ䡬儓䅻縅ܤྡྷ᝸▰吁䵢儦Ⴎ㰽ɝ⫊ࣙᄸ∴䖞ဌᾸ⢐憁ᇢѥഢᄲɊ⡷儗䙢ϻ祱ࡦ撨ⱏ઎穃%⌕ᨉ䛱ˋ⽢㩛䉘䘎ബቋ夰姾⣢⎺ὗḹ㢭㾹挱ᆒ䋤䑊૒Ỗ੨勞㓣䤥倐⺯቙っ䣅ᇟ䎼䠞ഴỄ␠ေ䵂⑤➲攺ᡀ撘惃ᆺ䠪䗖ൃ˸㋨庱㍜㙤࠭ᔷ㉜呶क䅵≴䓙୲ኄ咁㤁扂幤獐㨵⡏撜炼⻎䌯ߚஃ櫘⯥㡱̩䞺墮羈౐瞿箏⼁緤㭯癄ᴿ徨䩱䅃䎘璩᭍䩃⁹䢻䆯䌎өගᑔ㮰侁筂捤ܨ䴻䉘࢑ㄚ创̺䑍஌⋴㒬ᐱ绂䣁㪨䤳橂撓棬溥⏾㏆ࣷ汔㰈棱濣捤炫ᨸِ傁ऋↀ掕㦉瘿星屶ᜡ㪣ᘉ㚨ㄲ♠㿇杭懸䍐笂෼ᷰ㦯⽡㽽櫘ҭ䶈忸㘭潾ഏ䷚੝癈⢳偢⽚࿝䔛Õ㒪䜤⺪罽ࡺᧉ礣症戯咿⭨如敚ვ㐅⧦⋊୚仪ᓎ⅃珶ᯯ䐠ឬƑ̘椩昇౗④ზ冨捚䛝൬ኬ㣈䆞⿂␦オ挷穇ಊ䤜ᆝ糕壮ईቃ姰籱㟌溥瓐㬃癑䑠䂨分㴅㯑ಝ涇徐涾廝㱤䤯琳㩈ᤰ䤊瀰扎ԅ౒឴㈴ⱑ矃Ღఐ挷摛ҀႺ冾䌶䒟瞀ᵷ䈛┞ⰽ甤岒玄毷㑶剞嚬掘磥ம᧤⅘䫾ᄃ呛༩䠰㣭ᒌ墬况䋍䑆৖ᷴㅴƑ⋂ἤࠨ怂ᩔ岖ᤒ熘⎊䘐ถᛠ㋓Ꮑྜ㴦⦮㤈注嶫㢠繌≛䗕牚ᩀ㹘傑䔂㱦⺨ތ䩉柀帬爏დ䠉৮Ỵ⽘䱑箂沥枭樰幅沚₿刎押䙭࣎ᷔⲨ廔彂ᰤ樨䥇⯪䱪為㈈䍃䘍૭搿囘獑壃ⳤ⦬䠷ᷥᱣ礔幜拆䩈ାḬ⊘疁⨂烤枮缽቗粌䢴䆅⎷䒛ൾឬ〨䡑ৢᖦ䡨㴺橝粍壩ᇴ᎘⟣ઘ၂㫨憑㵢౅ഫ昲㑔ɺ磀ㄤ揸➉ඓ擔㮘攱嗂㛛嚪✳濠㣺ㅬ⍣ᨨ஗梔㙘傁ㄢ歧Ψ洵࿾粕棧焨䖿䛪䖞ᚠ⊤䝱㸲♥庭傱穃ᢘ䓥ᆲᎴ䐣ੌᡰ⇈粩楢屆↬㢹繈䩌ᣇঢቕݯବ桔⏤匑ल日缩䢿䙝撁ᣩ懾∽棷৤ጢ㊧㉁澜ᆚ䊨䜼案㿖Ⓠㅂ˶㦀俎᪗俀縩夣汑ς刵㱜ѹӻ懁Ꮑ䞤倁Ჟ庘䚁3㲦ቩ⼼䥅䊅傠䨓≒➯ษᶼ⨈䱩紂嵆⡯ⶫ橘⊌⓱ॉ̚➆࣊Ḃ䀈湑㼳⎥剬ҹ䥄㇟壦ộ᎓小ฏ懜㣄殑翥䭤㠯㘌㩀⟉棎ᇟ緬␯ంᑜ㠹ሡ憢慆攢䌵䁙⡣墼⋈拙ژ䣹ᒲ㫈䩩嘲እ䙨炷灒㉻礉䨓ᎆⓘ䷠ᤲㅴ⋩ᦲ凥扪ᠶ奍沃䣉৞፼䗵றᴪⅤ峾ኂ敇毱Ჲ緣⊟罐焷ኔ❀䮎᪢Ⱐ䂁奼碥⩪㲵῾炽碰⹶ረ⑲ೠ⦘⒤汉吢䣂繪⨾ࡆ䊃墾䦈扡✝डၪ㪈潒ൃ筄♭઴┼⪖䃙䧈制⑃ࣥኢ㤸恉➃欛傩ᜰ᥉䉰撽䦎⌆䚙༹႓岴犩ᗃǤᜯ⢻㹖䩱侚⥨ቪ⠈䣂᜷伄昑ἃ埥筗眵姪璛擦盖Ꮀע䢑Ꮲ㽴泀娃勅義ᔷᕘʞᔍ䦤劆䜣થᮊ☴犡嚳ၧ婫粹ᕉ㊄ᒔ⦨卑Ⓦ乭Ⴒ⯤塉椳䍅५沲╔䒗喒ᄴ剒ᰙ໖悴⡈䩁ལ恇⍨瀳௥䩲䝹憾淊ᦘ㛉Ử㕏൚繲ൄὂ㡬ᕏ᪟㒭⦥剅⑖ౕី䠴穑垂䁅煩碾䵉⪅帵⥭厺䠆䴲Ⴊ❴剉羲灧㹫ᚱ㵂婻䓔ᅘ劗♵ഖᕔ㯸暉扲㧆䥯䀊浑檔Ү樖᲏䛱ࢠ戴㭤埉⮲⠉侮䔴ㅞ犇⽉湡勽楎ഭᦂ㱔悎瘝癅䕩⺵啙੯磤榔ቪ䕞䳦ᯚ⮄埑瘃䫅㍮ĵ剈ኚ咿䥸㈿ԁ亜រ⢴⸉澲漤Ὣ㸸⍑䉢唝樏叨暞䫃႒⏳⿮䗝㯥妫Ჵ兓橺烦⧷ጁܨ଎ᲂ⬘䯉Ϣ㓅ፐ㨍ᵞ劑ᘨ丽⃂㯃瀶ᱳ䡸䉮Ằ櫥弐呆䄢ⲑ❅೒扥橈௩櫰典悪榔ᚇⱡ妰䋪࿆夅䃺掊㪓炉斁ݽ὞厃咧祕刹嚣ڒ瓸樅博⑑佽ἑ࠴熑淲䒄彮サ㕌ڋö纟台╲侣探⃄䍾䥒㭤侭ᒾ䭇࢟哪䥕ಾ➽༅ᒘ⸄窹⋍爚ᝩ冹啞䙵瓉⥦劅⚋甃Ẋ㮬椹䬃盅ᑭ䬃叻習箌妭振䐨癞ᐈヌ罹㙂⏇奫ᖻ湐䡪䲫ড়印架瀵ᓄ咘科↣ↆ棯ִ捞᩼擪椺紷䖺䧍ᡒ㰴綉㳒၇⤅窿絕≩睷⧠㍔◲亘瀏䊌俉᮳桄䫯紇੉♰ಲ㛊㌧䓵䤙᤺Ⰴ䝩ᷓ柇㹨⚺歉ᩱ沮姇㉍➽乫ᦖ◔搩㯼䳦㋬⸲൘ᒏ㓤ॲ㏝╧ડᨖ㹬氹惣ڋ⢪皴䍊ₙ䴱ᙓ協暭♁᧖㴬樉䟃扥盪䎱嵘檗愘奼㋳➕們ᛢ㤔嫉ᆢⅆ盬䎽商穾咨奬参搴∥ᗮ〤䉹䶳⿅䁭河㕀♵㣿榹泩䟿旣湆㨌捡ヂև廪ᖾ⥂粉ⴑ樅㉲秉俠漲伈䡹暓屄⇫ξ杆ᚇᲴ槤㎵摢䤹၎Ⱄ甹憒卆姫வ୎ᩫ೐㦌㌐柘䡸ᵺ㐴姹㫲䤅磬㚻睐♪猱椣㏩䑮䯷ሊ☌卡ࡓ淥⊯㬆故䱼沤ᧁ㵉最䬭ᐮⱇ᫹∳Ƈ→涰睄⹳峂榋叚ⓣ严ᴾ㹴潙㟲撆ཨ冺َ橨唟㨐匣杛伷ᘮ㑜毡浣އ審ᶳཁ๼㲬椩狵敕ࣷ᪮✌䙹Sḛ㢬㶾畔ڒᲺᥬ揰秀之ᚎ㰌䝉秓將绪ⶽၒ幺೬儭爣朅ി᰾⬴䴙溓ᶅ㯩⮽睛᪚峮भ㌈擝ট៖⊜䱺焓儇烮抾睑ᚅ哥秝琘擏下ᵼ㙬叉兓塇物ධ盯㯋泎Ṹ䐓柔ി橚⤏㤮ጒ嬸幮↼孖纊泹槃⢥♓俟ᓚ㰼䤙朓♦寨䁲㕊Ų峄姐૶⤾䩯ᑎ㰄捹䀫䶄䭪⊢Ë⢋㑷秆叿柣䬋᷾㙤抙怓䓥竨䀷᱙檉䓟妡Ჾ文䡗ᦒ⣼䅙̲犄惨ڳ筝←㓒մ爿欌烶戮㮌悥捃䈶塌䞾惃床㓝榜獁♱䡠塞⁢䀥笫䗄䏬䮷孌ŧ᳖奲ਵ攓䮐坁㕄猙⊂ᔤᵪ䶳幐㙲㝬禛珓昻䮛῁㒸憩᧒䘄ⷨ徺⃑㚋擜জ剔擊Ꮍ᭾♯㶙ت瘵涩㾽Ὃ㪘⊯禱૟旵ഹ១〜儙ᣲ丆坩ふᝌↇ⊀䗎獢ᗣ䮿ᭁ◂䠉Ԫ帵扎⡴㥕↊˓儭搀☴䥫ᾶ⍂䇉椂␘㣕䶷䣄䅥ⳙ橳劍敟受ᦌ㫂澥媪ึ⑉౹潙具島䕞猴៵䴈妦㑼琙஫䀶ɍㆵὝ䚇梮ו匵✑䮠契㙂䱁碫⨇㗩允佘㙲拼妉ஔᗌ⺷ḃ䋯๥䰳䘆绫眾ボ幪೪ؔ᱒稓௛桌㬿᏾⺔⺅䖪ᐍ⡥ⲂeǶ㌷ⅳ珓၂䩽ⰶ䆕ⵁᩯ⬶獊挶墴ᙾ㏰尋༇梌㝽y暳睧翩㱼惕扤㳂煷୼ᒱ䪨宮㪐圑ⶓष召宷ŀ粆ʭἉઐᚿ௠嫪╢愥Ꮒ嶚癊宸ݐ熍Ⳋ䗢䯚ខ䣘嵞⹌捥ᤫ 湏澿㑉Ţ⊵ঊ૴❉䮕᧔ℤ兩ٳ礇噌Ꮂ㽐幪ኽ䖈䨶暚⻟ᵮ㪋ⵙ㊫⍰㛪ֱ㙘④紁祯獥ᐢ䤨图㤌璥冫皴⻭䉲濠អ勷☓வថ຤寠⽒砹㴫纴ో窺㽋傊ዳ֨㋑暂⣀劉㠼燥䓫✴䕉瑶ᓜų䋬旖䯓ᓼⷬ叁㽒汁ᝪ⠵ቋ঵ӕ⦌枕▐䭕᙭䬤嶱㡬盥澍Ⴖክ咲⣘㲁Ԓ〬球ᖺ⪘嘶⋲卹缫〇旯璷㓘㦜㳾禍ਾ᝾੬嗱⦢侅ᑲጅѫ䚸ᣖ⹻岷Ծ狘ᐾ䨀喈㕴戥䶓㪵叩殰壅⦙撪斘玓昃做ᢁ㝲嬅揜ၶ❮宿㳶湽ⲧ敽䩯ᔨ⭜嵞⌒竩殫劷䙏ᆷ㳊ㅶଓ◯䭍ᖾ⾘弙⩼栅⩈猆繍䞿磇幠ଘנ䩊筚⹼呹⪒娥滲㦇䭍๹Ⳟ६䲩旗Ꭹ朸⽟ቡ⮴绥㑊㔆䩌䵇峂军ᕆ㧸⫈嚾⦏ẙ㉲瀅ᠫ羴簵灿㳅劚䪴敏䯏➯䤘嘾Ⰲ磅㵢㩷⁌⎽惀斀ૡ㧠⫷撝䧩᧞㛀䴅⡋䉴惊噰䓊埀㋤ᗙ௷ᒶⶠᇬ㒰媑杜ᶶ㎬㹼磇տ䋍ᘘ⬌嚐⯲倩‪夵乊䊵ཌぺ㋚䕶䫺ᗱᐈ坹Ⰼ嗸╊忥Ṓ汵᳈煰὚㆗ଁᦀ⩁ᚒ䱸孙㤯⛾൪上ݩ檌ᵕ㥨⬄ᗭ⪊⑥⵮ᶂ⁚㔥ᇹ㐴ཋ⥹⋏ᖆ䫾䘕ஸ埯䶂听㍊浵੊㥴橎㢶磍祱⫀䕅⯳ᗐ⬨妙⢒焵ݪ䰄㲪᥷旦ㅿ傹㘺塑摝䫟᳘㦂揅澳ࠆ䀮畻ᛨ憙峰嘙ଖᚹ噔庥⤂昵捋卶玭㱷䋛煵㓹祤⭝撮⣪徑㲪灕痊朶㛉兽嫉Ҏ檩ؓ⪟៹⡿῅⤪⳱珊ࣶ⻏啰⃑喒㤭攢⩐ᗮ⫝掾㿪墵ṋ㖵͎眲ポ楪ᶎ楩⏗ᙳ㌺傇Ẕ崥縪愄㛉䄰㭂ൺᤒ啌⭊坍⾦喵㻼䦵傋⦷䳈㻏棁匣઩䒻勥噍⢶崱ズ瓕㉲坷惌乴哇畫⪿ᕷᱚ呆牟ᑚ␊灵惫彶ൌ൰㣀ඉ勉啨毛᠅⮺前⓴竕ㆫ❶潊䭺嫑൯䋷㗓⩵׃Ⰺᥞ㌺䟕ڪ䝷⇋繾䫚啰ጟ㗤橠呕⼤幭₊榅囊㶇睕䅹੘纉峆㔪㌣⚦ⵏ᳹⎺䫹ᱫ㮵煈搏㯭亷猼㻯㵔⃒⥓៮峬絞晪⻀䗴帻㍛␭ἧ᦬䭒㦗ⶓᣎ巬畮冤ᴛ㥊⣇獘沎ଢ䢆捆埰⤦刜ⰺ創ྊ㚷⏊䩳ۆ禉媮溉㌫ᐻ⼢嘵㯪䒹桋⬶ᝎ᮷廂▇櫓礭䭹喸ⱈ幡✜宅ࣲㅴ徫䕼㳃▎વ畖⨨׏ⱂ凝㙚啵␃㫴䧊游哀綞⋹ᘚ敲᜙ⵞ姵㜢底伂״䧩ᢻ㻌᥮粠㧵㊿垜勵朹⻜珕䄊ॷ乏ͽ绌羠猕痚⨼嘃⬻ᰣ㥚痵ă䖵෌䅼㻆ͭ幚ㅀ˕ᑀ潞ᖝ㻒䢅䛫᠆㑊喼⣜嵱༻֏殒嗫⭒勶㾊羅⾊㦵㟎㜳⇍斒˻妎䰎撚⽡娼㭢眕彪㧶ᅉ䜼䓙䶔䬂甥௣ᔴ⣏ᖣ⪢嵙ԣʴ旌⽲გᙵ劯㔤⮑┃⩺忮⠜兕嬺⻶ࢉ⍰⫔ᶝ䚤☇䨶垛ⶦ弽♂投䔲⓷痉⣰懎浦㪳㔪ᮉ嚩ⲣ᷉⟊崭䠢戉ಋ烼神絥䋮♶ષ㤣⻪偣␚扵瞊⑕⏪䍿绍ᖀڡ咦⭜㒼⯑场≄羭࿪筵ً㞼燙窊⫪එ民坙⾈品␦吹㌭⩗䧯⣰竜ឬ኶ബ୾呓൩喍㟊䷕绊ၕൌ惸盋䵵䛪⅊⨶梔⥉单㐚祭勋㙷ʋ䣸狟卪櫼榋Ⱆ㑨殖刽⋪崵ಊ焧ው᳽㳜獽⚡䴷⭂㛰溩凞⼌磭പᝦ矩掳瓄╹竬䘎Ⱃ坻ⱑ厝ⵦ恍䫒ᡕҎ扲ᇅ絽䓑ජ櫈◴⪑孃⸆唭ῑ畔痌癴槊⹫⚧䵛⭞ᑧ⣉圞を䲕᪻爷䊊峵拖䎈۾ᖦ檄圻⺁巃ⰶ尭离᱗⃨᣸⻅䵼᜔◙᩻ᙟ⣹啾㮺惉ᬻൗ㲍ᓴ⇋綑曁减ᩮ嚤棙堍ㆶ煭Ƌ䣵׊z様喅ᛅⶰ櫓ᛲ渉孳㼶柭ں㿅ᒈ彷秌㍠⢺ᆳᯑ杳ഥ堅㥆绱ᆻ砵㙋畼⃘掏檬嬟⨴啛⡾坋℆奭廫剕傩⫹廝獥囫䷿厂囫⩾彍ㆬ绍➺㌆ᣎ᪸㫏絥ۼ㖝ᩞ㓵⳵帓⛶䍕ᢺ籴⧋ី዁偷ᛗ⸀寋ᖄ⡢哓☶漭吺◴ㅋ᝼䗒➺⣾㘓氙坻ਮ墓≖䝭ϊ㣖喏䣾嗃掁ᛤ淤嫹斯䱶妅㱚班䤋⏔掋拰 䶚Ⓜ涪ᯎ晢泅ᨅ⡻੥ၺ⬶墍梸㳾宎盎෰嬥㖄涍厳㓦䐕䣪恛ⱍ⋵െ㭰㳧൴嫃唆涑姍⏢羙ⷺ䓖䎍峼໕祹᜔㔴媷㚞楽倣㺶盕ࢻ寗䜀㛿廉喊曆บ犋㛠潖弣㋺爦∼䡶綎擹ǀᮚ曀涻᪃ᚐ敧慢嫚䅅㬊䒶ኔེⓌ暙ዺ䋶ᅏڗ⧄彌⺲據ᡍዦဤ湤柣ⲛኯᦼ䯧呃爓᷎嬫㔕嚽‡柋惲ෆ玒㛩ഹ孵场丞匃⟆庍獻玵䝍ɻᣄ⚙㛣瘈૫᝶汩嚍⹏ו矋䠻㶎⳰⏖箟嚡晄㫃ᘣⱜ僇⁆䯙⿪涅唎瓱⫝憋囙◛歫㗺涩岃⢮䟚⏻併䇫䳴峅ᵪ犢ؘ㬤竁浢堻⧮伅欓擢炌呿䇛⭠眐涉䮧㓨溭匧⿔滲燫⁶及榉浌抈囊浭抠㕄母倵⛒昕⯻䡖ᓮ擿㏎练仇涥᩼瞅樑寋␖凍墓֕榎ᗴ瓙䮇圞㜟ᨽ㑳二卷㒌嘥竚㳗⌍፽ᭉ宕相ⴠ婥㟾毩刳䁗▭牛ᒤ斌Ǻ珙厐嫊⵽ᬵ攙榴帞㏢唍堊䧕崋仳୩⵲ᣧս䉦疺涣姛⅖伕˪斕䂉⇷৐筫圃淓ᮤ᧝ⱱ棓㵆夞䲻ᮔ朊嗳富⮃皢䵈媪㖘浛剫㴎僽⾣ᾖ㔌䭹ᷞݩ滞帒宜㜔ⱊ帧⫪懍䣺扇㇈槶燕⹼ຠᶻ戢瓥涅帣㶶娽ⴻ⚔ᝎⷾ㻐ᝰ⬕巍㪫嘱歹咫⋦䖕㓚嚡ᩨ⺽㧄佸㚥ⵧ᪉盌䯧僯㜎耍忚棖Ἃ᷷嗌ݸ㫰؍ᩜ皔溣婗ㆾ俽曲▖甉䏿反䭿嚮⸈㪙甈毆劳⾶䆙ᛚ剷戌嗿׎▒⼎嶈箚砖瀋妫ゎ狝庳⬖羏⯴˛憜开ᶣ孠矮沙儧㥮师㦒✕㼊歾㟙ṿ壵嶠竳噅椧帉ⰾ䈙࢛㳔焎ń䇃潫㜁ⶈ᪽㝃泐志㉾响╄፵攋盹ṇគ廁浦種垧渓垑ゾ獝ߚ濗៏᏶䷉ᾛ滻ᅵᮓ㗋梍ძ㍾摦洛㽔㳎䷵矎絲Ἑ嶊䪉喹栽᤯㿰婭歛䷖淋寿㛞╪⼖昈箅㚃涽喫㐖澝ᯛ縕漊ᏽ᷈ނ仛丑穾瑎桗嵯㽎咍㪛垔䣌ɷῂ澘溲涌箰瘇洇弳㎶揝湺墖䰌姾⿀⮐廁⵻㪋琨汥広≶瘭滺㭕䡓泳࿕罨໼ᥘ竟㟉瀟名⸺䄝稛℆ЍᏰᯕൾ庠䵊橳疆歯徯⍞咝㫊㽖✏嗏巉抴Ƨ㶕㯗矀䣓唯⫮而䐚⭗ȉ悱淂⾟廌巔ص疳欏妻㢂帝'ᐮ‌࿵埘㽪㚠䷏㩰䟴⮀㍟⊂倣ⴛ犴؏⎷悙⯅㛊㖍⮽笨᧤ᗵⱡ戣↛ᘕဍ௲㿗澊Ỏ涵歈睤瓧歽㚥パằ᮲ᤍ䣢⟥䞋⑇ҀⳠፄ痄叽㻬䍅幚捱戸䐀坢厨端᤼綞䂴䌩Ȳཁ罅ʱ⤭曵澅刬營仵湦Ს⯇≸䋶Ɗീ䱩䩳楦瀣␽䉔れ䇴ӓ囁灃༚ׁ恪Ⴐバέ瑖䀧ᄧ捻碲縎䆏䰸㢆ჰ⢀琀ࣖ㒈㚄⎹䂊偵壤捦禙㛘搭䯯Ẃ㪧㒂ᨻ䙬梔・⇋㢽ٶర䶨䰘፤⿰အ橁庢泳̪嵾䲬並㎑磝獨は哬䑣ᒦ椭䃒ᨯ࢓䞂√╜㪼曔䌺䀨絁獞⤵婡䟉Ძ䢌ሶ偻ᠳĪမ么㤨淰㖙⩁᪡牠ᒤ灑O碄惙ŲS嚘㌳吓っ䍒䇀ℼᨬ䧹嶘夆ᶐⵁಫ儂෽⃇ዑ䝒淶ဥ㉔ồჰ仚©ေ䄋ไਸ᳸⇑㔹㻁祋≝琣䑋䬴Â䞥磎⊎嶍Ḇ㱬瀐嶃㐸⿺⏿⯂佢廭光͠ സჸ♤ᐥ槳ह刯⤷်癲⣒灂᥊ᣎ⫈糡㫃㎑᪮勪呚෦儓☣⍙↭࿉Ք㱭ᳱ橠䭦ဣⴺ㥥珫झ≼䡰Ȓ⎚ߤ㊐˄㾣嵓播㈕凲࢈ᨯሐ䍠ⳡྒᬁ⛃ট᳑ᚥ䂯㤋吁Ⓚ夋ጁ瘜䟒࿢ᨇ摰篰ƃ坍支垷㩗嗠૎凰㫒䂒䎿Ļࠓ偢⹸ᘡ槱ധႯ⿮䁴ẑ悪⭨⮂Ậ㬸欈Ⱀ㨡嵠ঁᠮ洬ヹᇠ䍍ჳ൲ᾕ๸纱奅䢦≈ହீ?䡸澥ባ偦岯༸噚8⤓㱼႔´⧾ẩҸ羸䪃₧徸ᯉ)㲞呻䂼,䜗൒Ⱡಘ珚䚬ҧ沭篍燸Ġ➗偎悦䂬Ǡߞபࣱ煰憀䩃㓪摕⠻呐凿倱â⌮᳁Ӡ਑娳⩚⼮投㒡琠ቕね揥Ŭㄜ᧬ぴʿਃ熔枮䬺䑘䀫㨴৬⏗䄀䱁ᣠҤ煿Ẅ㑆喬セ䉐熳琮৕ಘ☰1ᣃଙ契嬃欱摬ᱤ兞碚常䚌捼䙛圓瓱Հᓈ⠳弋䤭梼䅗ഹ侬;ù₲䁱 㪤滴ᜳ硆瀢Ⴙ㼥㊐偀䨁䋢✁窩Ợ㮤护ᒳ䘡Ѭ娖ᅚ粝㤂䨃⃪➾笴С୤殱亳窤婯咁妷劙䔒壶ፒ|撑Ờ㪜Ƞᠠᴠ䡁‡㼪䠸㱂⁆⢺䅴ᆙג㏤澩澰歆ギᠡĬᒒⓤ恿ᎊᥜ䳩᧳ጘ繩夳⎜Ⅿ匸焢䪍┇澄却䮂䳅ᾪ㐨氩䆳⹧䍭ℾ沪㊜攇⧳ᄢ⠜₅᫪㎴潉䅳⋆⦣ⲹ䅝択攏১Ꮅ➼䳓瞄却摩粪竆ѭ᪸䰣䊅哺ὖ单檢䷭Ἂ㜴旬摳੫፬䗰&➚㣤瀿ࡃᙆ≊㺺䵛∢3偰⣶✀̮ᾴɘ 㫗瑾恵⟁砪ᡑш毬濰抰╁爻⣢भೡ䑃ㅆ截‣ᮔ٘㣰ᘠ簁♯ᩡᕕಗࣼ㇆縤䜌ブ䚠੕ು僡䪦ෘ䎕甀ಌᅀ爙ࢮ䄈؜܀ࠐѰ滞紜糬␤絑့栿悙紪巾㈜̋ऊ׌Ó⍠ሣ圠礩ధ塓汹㌻᧵硰˷楌掖䑁䴡Ꭵ嘾㍙⎵䴖冿ᘼ枟憓Ḽ㐘ɠῠই˭ᖹୖᚂ⳱ၳ烐朝℮䗘㯨兀㳀㪡ㄡ嚡䝍ᚇ࣌姓㤒札ɋ`拌睉竓㤑᫭嬆歛嚈䡜ˣ㍞ˍϛᫌ਌焐⥎徇绮ο措岎甕䐸RЍޘ㧂9埣ᜋಬ¸͒ᝠ/䇙石փ㽭ኹࣄ源೴岀㏀昮侣Ḱब映౓䴇監焤ᵟ夰⣩榻䎗ᅪ₃ḩ͜擄๓㫦溢㮼፛帤䴖k总☮䴄䋆㭘璐⵳窇ᅠം㍞忥䴗䮍㚉畍亡䛖㏬滹罓䞇䋮␢㝞ᚒ⳰㨇噒朅䱋ᨶ㳌曰⫓夆᳃掽憨亏ⴅ围珖䜎಻᭷䚌篇㭓┈暭΂๗㺞泠娇ၟ晥䳟ᶖ㺼揹室⾇ⓛ戥␦〧†㦪䡙斣丆ᔮ㠑᱙撓怇翭嘓䝞䂤̒㧩䘀័ⲯᬽޢ暙ī∶⑍䍥ჟ犀ჱ㧶䡅曫侕ᳱৼ站怃幛ᷬ㺹㝕揘࿇ᆪ╿⛏໐䈎㚴Ǹ㤓㚜可㳬㕛擙捏䨅珀Þ仫椻惭䲏㈖㵧ᶬ…癙珽ᵕȾ悯儠䃲渡᭦ઠ〈ම㳃Ⱚ㑛ෛ❶凶㷶竩呵氣ᛟ⍦揵榺ᢔ侎䦲矌徍ᦗ㵿⫄༿橫嗷⟡僾ఛ᪚㘹䃑᯳ᄷ㇩式਌〆ґ㥸᧥掱圷湍嬄磛纛ᅘ眊෶媗㝈樫傇㽞刕䄦㕎᰺䗿柌ē⻗Бឌ睷殍婋㙡嘣Ϛ䩵⴦㝒ㆎ➹䗍䐃㲴砱䇩㈧妶㹫粰⧀罧ჿ硔匚Ȫ䯾ᛷ㖏氛婷⽮恫“ᶖഖ䃱জྍጵ嵫竁㘉澫夒ㆦ剫熚䍌笋ὖⱣዥ禹ᙼᴆ⻸娭䣒烅䫫濺禧噸磕⁋㌞㛥嵌簞皔墉㮏㏡䂣溚䈮程䁒寅䮃᫄ЎزⳢ弪儍㒮操䞧㳧Ἷ承単⌉㧌傂ᙠ͈姼㓧䀑普⿇෭摾ᙐ冟嵲䚆獊ម䲣ά㙜昱炽皝焛檕棛獂爡䘉⎎䆬⸓⿕ᬒ箁朮၉Ὅඓ擟ʡ挒昂䮋ᘶ凘壹㰪椁侫ᶶ㪕痉灔㭾殊细攸䩗睳⽋抇姾䟍ֻ戯ශ峐㓑ጆᗳ綞稳槄弥㫸疋㮃公䓃╾⨀⢧狢嗵䬠垵ⶴ巣৒絵盫፷䗕橿ॵփ佨⼛㶐坺ⱂ当嶧℡汫溷埵Ⰽ 榉ྀ昌⯸ޗᚬ幛崊淯᤾ཝᠲ㵺囋ᖃ癜嗇ஞ噍稢彉㛊櫅䛋ヶ࢔㘇⾼忏⬐▣⯵㬌ྔᴃ柯∶䧙䐺煍卸硗㏌⾆Ƽ毯媽⼌婍㏈粯㙫欷㥏㵻䫐⦗欟旺次坵⶘夭㨪知䮃⮛䣍䮎䋛㷔᝸箐嵇歂⸚ⲋ咧⯅屽ὺখ※嫝炁彷睆緯䲨丨姃剂撵會然䱊ਔ勝ᆏᤆ䑑呖䄡ശᬺ㺘抲栻㩦楮㑽䉞犞⊠-੃グ稢僾嵐ઝ哦熪球⣠瀞弘㻄稭縻き尣䃽Ṗ溑⌋৑咄㛛丒ᾩෂ攭唠㨆‣僾㇗犖┍榺ᶴ䞐泱寄㖸翉尶婖⌊䲼ਯ&ᠢ⧪ᮬ垫䳸̳㱴敥玨圱湀怤碫ᬤ䀯䑋情枰⃨ݠଠ႘❋墜媡屢ڭ〶砬䑅术䆊֤͋技๓㔹㊢᳻姑掕員ᗷ䍔ᕩ⺩弳て曙啋┸序હொ㎟ቔ扚⮰㜞䰡ḫ㺆沼ᴻ壁倡弡㢦焣户䒕ᬼ↜↉山䯆磐ள䃁ڎ⥤縣琧ᐨⷒ㢶㚯䃹嬓Ჰ૭杨筗ᩂ᳽䨬玓܇痢⮍ᅩⵥ崫㥂瞑漽㛖ㆌ䗴涬ح䤞䧈ᯌ✚浩Ḅ㐈Ὅ䦻⋗冏津ᗝ㎆ሢᨍ௟⁸Єᢸೖ懭去傱ඍ撺࣓䎃磨涿᭲ᚓဍ夳㮪ഠһ凇Ό⋼攁̾忀硘᭦㘪澕妻㍀્奸乷ᡬ冽ⷖभ⩈⑕వ䂟ⷍ巋㇖禍囻⹗䶌磸繓㮌盡淮孙䛁湖ඪ㨈ࣱ尀プត宸Ŕ䞒ᠪᶵଯ㝆涹壓㌖泍系ላ஍㻿⷟⮓㜞ᘊḀ矿ඓ哧㶮簑映忧ㄍ㤿叜Θ౻ᶡ宩⛈沨哞৮沍湛睰侍巄Ꮧᮇᛵ❲㯟㚡汳大㕮撩䕃媗ख़秺樥䞈䡒ц㯞㞘睋幧㻮栴ǃ瓠崍⓽燷垓ᔈ減嬳㚥浭塇㬖烥棠䠡䏢攦ᨯ┷硏撉掘䚉丸䠁㱈瘍哛အ摂皥漦➓≉ш⡸ၓ∣娔࿈Ῑ枰ख㾣緺ߟ⸼ἂᇈ筩眞漌䁯㡊ዐᏱ得䡢侤癓㐯἗⑴箺ሀЍ¯㼮氍桛㝗⑮盺珂㞀漟䑍₶ƹ渡姬㽾愠ࣚ㺗➏仸䇖䞇仠ৎ篗㞂渫峱౎皍盀宗ḡ氬㯜瞛桎禸搎瘪لᬗ㘆ⴉ䒛ῖሏ绻្玆甕㶥㰕櫙樯座ㇶ痝坃␖ए⹥瀭ᾉ滠䑣㭅䟱溄犿ㄎ朝椠Ზᜎ䟺寒⮔⻤緁Ⱃハ潟嶿㶲ܱ䌛檆䰎㷸攬ᒎ团㶠ò墡ㄢ䤥䨢〮偂⁹⃉Ĳ̛᧰¾珰㵈፡䪏戢᩟攩ỵ㸊㰎㞋湄犟㱠ڝ減੶⽮墸傕℔䀨崬䝄濿怏㦳妣汻乶乣忼㟝氳桌ᐶ篢䟆ቾԉ৞泍濛Öㆠ⏽ἧ!扅ႆ笩真䋪@甔៽䛀⩡恀ᏽ⢯ȦФ㷅孋㞝渜䆯㘲ࢹ梧⠡㊣张⟝爴朇傂篻偰Ι帗㔡犽䠋淗岎ᗹ璩愎挳㶶篔๤⪐㤷ⱬ斣䗻溗劎婦ҕ愚ྯЃᰎ傱渊0礸ࡣ垹ᄯ㱬ᏺࠠ㐬澦㶩ݒ༄Ἲp羁橣劧ࠠ⨿㏿៕吪T䐋䡺䂱湴㻰玀ᛃ啧㔹⫂ᱟ䧑྆懸ࢍܱᄔᶤ䃰翊ᘝ级Ԗ⅃䯽漮ㄒ或Ḗ䜻䂒䇸㡯㌁白宧゗␼⇺珉इ懥ၟݤ㝸乤㤷⹿䍔⬧ٷ㲖癚䒞獆ᇡ⸘䠖紤᾵备檱汣塨ᾗ政•㒙儣初桿㯢ƭǺ͛㥨౱䒛南悦⑝䧔焗ሜ䏥ݙ癪Ỉ㩼ແ篃䊛㐁ۢ緻ᥝ䨶㈐ᶽ筸㚖潌㱩撑涃抧䏖岭๙ோ䔵丽綣䝙䘩᷽幒㷒‘␰彁⡀㉜怪Լ'ち灦䚘ㆰȥৈܠ⠨婮夼㢤ဤ␹䧮ぶ➐ƿ㷕ש纳搠Ⱑᘢ㜣犙థ䨟㡁➦冀悯帽׸擙叛䳆斡ቛƪ唆‡彃⃸佅汰ѐ璉粽䓠⍯䔏奈䐨ᘫ㠹淰⣈°么㳤㾔Ψ㬀໡ዢԣ漬␳?䑐Å䃨à߷㚎皈Ⲫᝡ涡紣ု⿹Ь䁽〧Ⅿ䇐咬眠٠⨐ῡᏢᶠ䀤㐬䀾偫Āℌ㋩怔筆歓亇無㱮Ԥḭȱᩄ⑛䍅仨̚݌炌࿤㜠笝曠㢦瀭ȧ㱈Ꮚ柶偘䋶㪌皖窼ഀ漸盡坣㪓䄳㐣ᐄ惱俧ċ؀煸᫥䦓㵯牠寺䗢ဨᩍ懡䍑侫ὺ䋔ఈ৓紀占榼㍝暚ⴊ桃㏤桤䂗ᶾ㫔ԡ異Ĩࠠ寬੥ኙᴚ瑘Cぃ倄㌍ᢇ〹瓽熐峡↼ჽ㚒ⴃ䈳吘၆ŘⲠ٬瑈嵤㥐Ữᖼ倩噢̈㨴ఞ஼㜗滆ᶟ㮦璳侻㱡瀠煘剹䌄⻄も¸⺩ᲒἨ碠Ⴋ焷㇗ᒽ倦功㔓መ另❒伅ῴ✳㉉溫嵇㈡㲾᪥䪐ᔞ⨐吜⢂佘弨Ӵ൉箫猷䫡籽ᕙ亓唝⧸m⟩ຒය㬩́糳磛⭮猎ʾ࣪▂䘃௯ౙ℄幼㻢眠ᜫ欳ᵏⴀ䓼弢㸠廧䢂᠛ཨ弑浒㏤ᘳ吠䩏瞌ⓜ堤䨾၁偆䀻縍᳟Ӑರ؝稈塎堣咠冭⌖䘑႟瀼⺙Ἁ㾔ϥ曄ྨ戡ہ塽瘪䀷䔇吇悬ཙὥ㼄繙榳䉷ࡰ沼㭜弥䀱ᘅ⠬坩⿒庪㷪繉憹墷幏甲ⓙ喟⌈☄叱᠑⿤届㤄琊ᩫ崇ᤡ㉿據岓Ⲍ౔巅᜶丯交ò綦紫摛䭏乾⣜඘㌚ᐩ䮱મ⻌廨㦒磥缳䞰ࡑ⤍䉝燽䨯㗪䖨埢悉ỵ㴂眵羳祷ᙏ沼Ә嶓攞嘇⯦圲⼵᳕㦪瀤᷋棻毎䕿㫘䃜唖㨉硕⠚⺦廊ד㩕浰ۻ問炏哘Ⲛ䌈ᄉᗃ堅暶嶊㩒竕怩剗皗⩂⻥䊫㌔ᇱ巃宦緳Ṧ֒繩竘㔀ᩎ板壛料⌇瘀叶᠗⽺幝㲶ݭ澫寷檎畽㻚㆒笏痴䯸䞺ᄡ弣㣴禑氻査ࢎ⩽ඩ䉛܀⌛䐐㯄埑弳㱺爭禋曠璏ᥘᗝ掝嬑໸s࢘澛氽㮧㏍礨⥗䢝潀⧜䖘጖ᘁᐇ块⾪巑㪪瓭癨㝗宏㳿廙厜ጊ⨗毢垢佄引䀆狉翋䩗Վ⍼䵛ක尢㘐ࡉ垐湨᳷嶺睮棻仳殎䇼帥⮒枂䥤౽㝺滢≠ߑ缻嬧㉎㧾急䗚㬅ȧᯫ埶潹廽㱰玵燻圷ᮏ㽿᫟ម笋䷣⮷㟞潮ᴦ䐶灕祻囇冏੿䗚䎙ᜒ叔宴ᝑ湉ใ㽬籽潫烗咎⭽叝ㅔ⼇嗸⑨ႚ湈氷㸃嫝湋尻匎㖢⷟斜眗痣᯺眿》嵷㶚羍羛䓇ᅎ廽㫘瞞ᮟ渗㰄砝湣彉㨾焽悱咗ᦏା揝ዕ弚渜⎬椓潯汲〞熞浦ఠ䣡ᖢᏙ矞弘䨋᷈ྐ㲷㽖畭懻樗⯏廿敞ᾖ眎嗫ᯌ཭⿹忀羖竽懛俗䕮综ૺ㾛漘ᷧ䧅ំ俣巉㬞癝繽娷佗࡟ႚ抔ȕᷨ߶Ꮀ῀䀁㶪㿈ଌष灆㦯ҟ痐ឝ昇䰏៞⻂怙㰪砡瞔ࡷ䎁慾傛វ∁䘅㮢ཹ⿉悇᭪籨ዋ婻擎䦁⿜愕欁䷾惒圥ၯ䉲䋊窃戋受㜏෽࢚徑眃嘙篾㞴ớ峩㧁緉翋审磠⿽梜ྑ➚෴尋⠛ϣṵ灲ᗳ夠坯妰㵛ဢ␧槿厮ၿ主泟˲ȹ璍獨穮ঽὛ攗ംᨉ䑄杉俉>㾍ࡹ璍梻糯ʠ檚ሪ㴔姫㏚枵乏᳔篘㛳懓漇嚿㶼㭙溕洋吟⠞枖䈀䌛ѩ耈珛篈漏Ş缼᝝掔䫤䟱審滱屏㤱ⳓ綽䴀帡㩽泛क撛㏩宬䎥㚥Კ㦠؅柫棞㽏᪢ᒘࢯ㢥⏸Ⱂホ满↸绱糥睧寓᰷楽沞ᤝ⬙巡簇န漎嵸縂縓獋䦯嗰湟炛徚爑搕篯㞧濨㴕㺹灍矧洗䈐㪿䃦堬㟽⻲炀倒ᖞ䊧㲦瘳碛曑⭯㑁⊛媟ሎ痳吗ƳἚ⊚㵩瑨៳傲䲾䆼犝纗䨚ᐋђ伻乐´礂ࡳ祓焠哮熌㍘焨樈稝⟩⿥仯Ḕ綢纙竓瞇溾䵞窟ࠦ洀栠柕⽝俻Ậ簼煓皐㚄⌖施產揝樄⧣篊ྸ怍篲䒱ϟ弼㒗嘾ࣾ罾⌣㐧㏲㯟ྋᾘ㲨呙疽浦ᦀ泖筟䚸剰ฌ䨉对⤊἗巢网班朧翯㐎ќ⿜㎚㼝損箾㠗渡巂硒窭恛偗៖㛜熟嬘㔍緩ឯ砄廘ɲ罜ଳ稩珇懮䥞ᦞ窜昝ᐟ䑠杅䆣Ẓ第灳瞷礃嘰˜禚䚜ᘔ⯣傑⾱矓Ỵ篬熳惓姻⋯䵝䭜Ɨ焣叭㎵⽇仵㰡㷵磋梇仏䵾竟䚘┘㘊㐅垿ဝ⻑㻺緥絸ܓ䐐㯯䵁焾会琾׼p៹柔晌䇩瀠ɾ澺∼儔䇚扙ݵ罛曗䈷洇মᶜ榑玅氈㟂⃋ᾠ䀘㠢ㄧ悫䜀᳇筼৚牓ㄑ߮ḉဇᾄ㵼绅瀵桋緯端ⅼ䳤㔩ฅ琔㟗侭⹞㻅㽜҃緰яᐎ㓼掙㮙㈘ಕ䠊Ὗᾈ縜糱瑅稷窏塾痾厜⌖朙ఁ瞹佹度弸䇴点皧䅏稾懿䊙ྙ਋᧵េĞ⼂㻶翅珮䇗烘ᙿ纾定礮渙样៎潱伙㸖稵煳械ㄏ檿㟟Ꮈ伟焪㯸矵⾒弟㱊综瓋碇殿䷯䶽羟⼖琓㯦埞枝ღ㴮㣳瑸罋兯忿᧟竚䨝圤߬氍ᜨ㿘≡紕紧玃䢪呞䦜䓾挒昑燲ྭ瞐矒纶׫级甇䲯䮾灼焝崝㢕⋡࿵཯Ṩ羽㯎磧戴┿灎彞ಟ㈕䬁揳〒Ὤ㾡㳑紥燷簷朿⡿ʞ࢜得؀⠀េ‟⼚帆絹箻纓䷀絯功➽Ԟᬉ䏥ៅή彴糶篅翛憷䩯䛾ᵣᮛ㌖渃䰁修濅Ṭ紖者缹泇意䪾拟ⴜ㨕ᘒ㯣➻Ὃ徼簡㴓磛祷耏ᗾ䍝垞漑帛柶矠彜疢簺礼甄ಓ搇嶁厾Ῑ檐崛ৢ柙㝎忐᷀ǫ睱暛皏渿㸡嗟秘Ⰷ椘߭झზ帲㨭瑖柷琠⎿䴛Ⱕᘙ䐜埮澻侘㾴㻵粙籧檳娯垾տ庞▗初堍䠁忽㹐㼕穞翷瓋惿憟癞↜专搝巿ྴ濄὜㲆箻瑍漿羯㳿攞圜产䤁∌倂⼻㺁幉緔狯燳䶄緞ㄟᆢ樖䨕䯾俛⠦㽣᰽܅硳瓯緿Ǿ᚝⪜暙簞标⟱᭒徇㿪翌磋积䰷ᄟğ㴞Бࠓ姸ᾠ弽丧Ἆ禔炗烬先♰⛞慣㸮㘗㠰䠧㮻䇘Ύˠி紫冟⫡熽怦᠙ఝ〉㨈ēῆ巂㰞筯湋吿Ḿゞ㊗ᐘሌሿ摟䣖䈍ȅ羡煩㯟澟ㅦ呼ᬟ䜜氈௭㯼࿼㻦絆翃秭望洟⼾⣞᜙瞞䘘㘈䦰䡤幅嶶纁笆粛嬯᝾䐜拺焒伀倚枠Ꮷ缛耂㲄甪ภ㨐儿䇞៝怛侅Зᾭ࿜纷緦笃糭榟厗‟ώఝ厝掝㎜䤝Ǽ繝磜ῼف瘝ଡ଼⻝Ⓖ砜ဝ䛤⦝⸜榜᣼〝砝洍⥜␠報牠梜唜垌䩐堣ᐼᦝዠ㯼搜#㓽ঢ়堠睽琜㐝䀢琝吜ⷼ䀢摜㎜糼囝怣氜ኜŝ١㬝ӝ䚼慀亡ܝ඼宼䓝͜抬䓜亡㮼ჼ汀䭠ᧀ䓝昙惭㈣ܝ፝㊡烝≼䓝煜ჽ瀣ዜ䓝瀢ဠ䕠爢慀ॡ㺡㊠㨢䘢瀠☣稢₤䓝䘣㊡ਜ炼䓜ạ筠䓝尡稣أᣬ渣ܝ㱭渣ᩀ嘢㸢⊬塁⨣㩽尝濽挍洨㚽兝坜᜝䎼篝圝䥜ᱠ䳜➝眝徽窜ឝ伝ⱁ⼝巜ฌ瞝垝ঽྜྷ᚝榼⾜䖼畝澝ȝ溜㾜ሜ喼戝䯜府珝㺝㈜䯜⍜䆝竝ㄢ祡झ氢秜獝㆝忽烽殬燽क़䐢㠣泀䦝㤝抝⦝ʌm̢␣洍尠儍䡡縝發㦭㌣➍猢❽搣”琣吢吝燜佽⬜䬜⑝䰢笣䊜冝玜ဣ䗝ᣭܜ果ჼ廡ᑬ䓝ᖠ怠牀⥼䓝ýܝ瘣Ṡᨣ⼼℣◜愢〣椝㢍䬢ঽ䦝ᰣ挣ⷴᒴ£♁洍瀢㜼ଣ筜硽㠝傢欣瀜凜㶜紝㇜㐣ఢ乜Ⱒ‣㐢䰢ࣝᬢ欜怣✣氝磜犝ⓝ沵倢熜ผ瀣炢攁∼䂣ᬜ廜渜䩐傣㒢椼ѽ屁汀ア倝榜Ტ朌擽⦠ᢜ᝜牜⪝ⴜ䩜㖜䭡Ҝ橜䢣⒜⢢掝⶝穜沜⌝Ỡ倠㨠ᔽຽ㩑瑁悤㢢Ü墢盼欌ਣ敼惝㌝媢ড়ボ᎝粜⬜吢Ңᴢᬝ抝Ⱌ㆜⒢眍漣後બჽክ爣ܜ嶜溣掬⸣扐ჽ㏜ჽ௝刢椰䈢刢弣䜜キ洨⩠́䮼֌㢠䒡犬因ැ嵀粼♝ㄜญ尡扑ᗠ⦀挠ℭ焠બⶼ红⩬墱略瀠䥠↡㰍㻠㘍冢◭爌宜朜ㅝ㮝㓝ⴣ溽㜜䷝䤢奜伜䚝㤢ᆝㆼἜ礢弝侜㼝⾜缝勝㼜䈜⺝ᔢ羜ẝᔣ䈢初爝唀戣ണ產漢ⶣ⎽侽焜厼Ⱍ巼ຢɈ埝儣瓝澼㬌ݠ夣ơ㕀⎭涠ྜ᚜猁㼢䬽婽㲣璢挢⠢ጣᥘ局倡Ტ⌉俀῁䖝砢ဌ䩐徢䖜㤝␝劣ග挝⢢綝嬢ᐣ㬢嚣笢జ碣㪣䰜⊝⣜ᰢಣⰜ⤝㰢帣ぽ縢伌䡀噐ჽ䚠㼌䓜ⴼ丽รڡ㜢慁⸢؝ܝ犭ģ䑼䓜⣁䨢ࡠ娣ᘡҀ䱣㨢纽硢㪜ჽ䥜ჼ᪜䓝䚠籢慀ᠡɢ䵬憣㴽ԣ↣ួ∣喽殝ౝ炍愣ᗝජ㓝᜜殣᪜䞝媝➜༝奝纽វ⼝䚝ঽ漜㶣礣弜ዝ㼜┢缜攣徜㔣厣戝ᖼ玢產ℜ纜爜䴣ᄜⴣ䨝圝珜Ⴡ㖽⛜娝Ṣ嘝Ң䮜⮝崢ⱝₜⶌ⻜b┝ྡྷ⫽栝廜lᅣ㦝㶌ᒠ毼䱭䢜ᒵ激甝孀ജᒠ斝䊢ຼ喝䅼ᴜ䒝溡欢撝恢⶜̝Ὕ汌䎝䚢ᢣᐢᙝጜڢ㙜㒜嶜猝粜ଜ⹝暣䬝ܢっ䜣嘜ஜ㮣♀ᡣƣܜㆽ瑣憽刢╝刢昝ܜ屢ἢだᨢ汢⯽箼⸢㉣剢剢ᑢ扣ᣭ᭣㯀↣㉣ย榢䓝汀倠㎡剐牣ᆣ疣ᄢ㢜檜圝痝橢眝㪜⤣༜椣嶣˝➣涠暜垢⋜侜嚝䎣䔢皜ȝ掣攣噣溝㙢㵜䄜ணℝ䮣๣⻜湢痝ዡ㡁憜झ宣ኝͣ䅣簜仜紣狼䥣丝䠢ㅢ䲣噁楢络☍⩁䦡ᒠ㨡瑡ᮡṡ㾣氽續ⓢ咡擢ᒡᓢ瀝ᓼ”╢思梢㬣浢䣝䧜ܣ灢䜣•㚢氝ᬝຢ簢ᜢჽڠ⩡⼢瘥䙢獢忝丢慀猭档ܜ㥁㊡瀠堡娍汣ᕜୣ⋣伽ἣࢭ‌ী㰘娣ܙᘡ⒡ಽ⿜㚠嘽纣⭣礬㛣≢∣㛢໢䵭ḣƢ⻣憢杣ᕘᒢ㴢ࠝ仝㢌〠瓢擢ᓢ炼䠣䂣侣₢籜Ǣೣỽ纭ㅭ帝䥢㽭禜岬燣寽粢ᇜ⁣搝挝ᐝᵣ滼峣Ⱓ㕢厜ࡣ嚢䟜䒣䋣朣珬娣㠝䠌⭣止孢㗣⒢橑ᭁ䣁ਣ獢慁෢䳁آ倣㞣㿼䠜罁ᑽ\\栜㡼᠝ᥙ䧣晽ㅭʡ㰠岣唜m揣旬搣槢ᐢᐝ塜᳢偣㧣墣秣ᚢ暢ˣ䗣㚢⋽婍ȣ拣䦠ᱢ䓜㋢幬倠⟣䴽䡁¢ߢ῀㽅㺬帣㭢䓝⮢娣㘝呢応瀠䄣Ҽ䓝竁瓀亠ᮡ检ჽ㞡摢橐庣ยㆠ䓜Ƽ؍∌ᇀ㍣㞠䭠㽅㧼恃姽あᠡ䣀ạࡂౝ犝᫤廢Ⅳ熜⻜㏢兢珼懣㗭渜Ꮲ⌉摭ᶡ燣ⷭৢᒵ摂⓼⧣懝䕣珢ᬢࡣ思⎝碣ぢ浽嵣ᯢ氣寢䋣⃼既ㄢჽ亁缼䓜㽣团痢唣䞽ᡃ撢巢ᏼ⻝㑂䫽⇢磣⠣ᥘੂ䓣䒠㥭➡巁ᑃ牍ଢ岭➡局婂䑽瑃䝝佝⁢ಝ᧢䯣ၢ汃ע᱃㢢Ṝ㵢寣⊜⡣籃ࢌ殜獢唰ἢ㱠䷣汀ⷢၝᘡ」≂䳁޽恃ဠ≃扢⅃㴽ঢဝ≂⠡ᨣ剃⎡塃棣Ⅳ索㵀ق倠䙃ੂಢ₣䑃УᩂہḜ橑瀣尠⅁哣׽㠜╃䳢᛼泣ᬣⱃ猜耜癃\"糣โ㱃乂◣⹂塬尝ࢬ㺣姼䟢䉣换獣⼣䭣ⷣୢ橐㤢筢撣ृ㉃ࠜ᡼ᕃ̬⸝䩂⾣䲢獃Ⴃ㠝㞼寭ᏢУ噁瀣歃擭ࢢⳣ䢢恣泣噃畃汃姢灢ใ屃幜浂㯢㧝巼䫢⋣ܜ嵂ኬ㵃監戣໣潂捂࿢䉣窡㫀䅃ᅂၜ禽扂剃㛢ቃCẢأ⿣㑣䄢䡃䡠⡂妍桃ᩁ県灃帣ࣃᩉ狢䵭䚡ᥬ⨽尠ુƢ壂怠㣂磃滢ू䠠੣宜䩢ޣ檜⨜㜜督涢ལᶣ佢垝⽢㞝夢ὣἜ形Ԣ⏜㋝晢â⎢Ꭲᔣ浜⃢㔣癢絝產䮣羜⮢儝⩢憝ᮣ榡洣㱂གྷㆠ㸀⮽滀殽殣⎍癢乢箼峃䩬畜徝䞽ቂ䒡垼箣瞽಼̩ᆜ㲽⾼祠䞣⬌癑ⷜࢌᷝ羼⫝䁼࿜恼ၼ䉨偽宼⻃矝࿝嶽ǭ千㻢ᾬ㭃ៜᭃ⌣兣ϣㅣᥘ⇂䈠ᭂ㠝䦡㊡灠ᑭᭂ羣孂歃堠䩬啂㴜㕂ⱃ䯢㙃糢⚢ע׃坃䡣浃㯢湃ὡ∣呣១ܝѢ◜佃季㋜⃃㗣䷃ᩀ扃ร㎀䈣稢棂縢䈢㹢ᆣợǃᣣ咢ূ䧃ᧃ懃уୃ懢≈⇃䧂妜⿣လ口垌ᔽ唀珢݂㊢䝃㕂秃❃㙃权᱃䵂坃䣢⹃旃惼䓜啠繂☌ⷀ剬眣侠栠ഽᡣ疽縣哠ํܜ猬؍⿃煂䉣᧬ჽ㘢瑡ܝ㿂塣翂ᘣ㊡㰡ł᭢代䅁ෂ⟠夝⡃࿃㗂嶭⫢ᘜⳁ縣⺽ࢃ䚡䢃䨣㎡⫢⯃ᢂ⡂㆜CჂჼ㑢᪠ῢ棃淃☼䃃嗣ⷂ䛃㱣⍃㯁።捣佂㜬怠悂橐煡Ảݣ姼ヂᡃፂ擂䏂婼ᤜ㢂Ꮓ礝ᇃ磣䉌㢃炜㩃瓌穂ᒵ殠ᥣ擼䱂㧃Ṝ畂浢ൂ篃療槝ଝ㵢Ţ籂⟂⤽ⲣᵁ伢ሽ籢校汁ڡ㊡ቭ縣䣂ៃ獠䃽㢂湡ㆬ䉃竀稍⣀暃㢂㍢終橑攜瘣䍃≢ቂ䆣恃¼停夝₽ร䵜䨣拢湠ۡ亣䴼䝣㱬ᣂ㜭ෂ䮢ፃᷣᒣ〣㢌犂㣢䩃⊂⩂䩑ᦃ⏢慁窽廠ᨥ⒂⧂㓣噀䖃㺬㓡▃筃啃㊢寂❃⪂杂㳢ᝃ᪂ᵢ乃◃㝃㰢㽄нṃ竢䡬㶂ᴬㆃᩀ䃀ܙ祁埃後㗃庢܍瑢ᘝ卢溣㺭濢Ĝ柃⌭檍䃂ස纃ස祝溂娣ẃ䲃Ⲃ媁䚠㺂帢ᘜ瘢͂ᑣ緃纣巂Ⴣ嘣痂Ợ塃粂悝㢍ᖂႽ暂緣㸼ϣ䙼䏢䩐⾂▃Ճ␌ṠⅡᔝ秼НⱭᓢ䄂懝♂╣疃㧃ං⧝⯢ఢ㬢ᯣ㲝媃ˣ俽婌㨽ᅀ䚃嚌ჽᨘぃᔼ校䈡ᶬᧂރ⁠㘡㺂Ă㎍ᜢᎂ纂抌ᮂ甂ჽ撂෢境愂帢熽☣ă㢃ࢂ帢纡崂፣ᐽ❢獣䔂⢂璃怠箃䎽⫣璡⦽ಃጃ匃☽眍㌂嫢慀幁ܜഽ濢⪝糀㹂ᆃ恂ǢෂႂÜ䓝䌌₃ܜ㰜㼢概缢ᾭ愃澃欽ᾃԝ噀圃橂㫼剬敃ݼ㑼姃Ⳣ㄃䪃寂䶃㯂ⶃ篃ᝂ⤂ᶃⰝ絣䤜漃གྷ刣㤃䐠䉡縢㥡ˁ矃㱢瑠澡䦽̃փڠ枌⨼⚠㦽伢喡㦡枃䁂娂㔃㫢㚂俣ಃܜ䴃⒢倢ᝣ䪝嗝䶣湣㝢ण䞜挂ᶣ泜㩣椣宂Ⳃ٣㞝泂Σ᳂♣⏜罣缜ຜ㏜䃢Ĝ䛃羝ẝ⋂㺝僢ዃ䍜勃ャ↜繣˜玃䏡繣ˢ伂棣ᖢᣢʂ᡼漃䊃㜃徃孂漂⊌ᙤ秽竽⥢籝⠃䐍ʢ墜ᖜ⊣㢜抣珝ኣ疝ઃἂ㩜ᕢ咜ᕽᶜ璝㕣௣嗽唀匝ڣ啣㽝⌜㧢檂缂᪃怳ⵃᶃ㪂緼ɂ䲂盀ుᆠ敽ᜢÁa㈂圁ɠ⠲䉂䊃܃忁皠囡᪡㭽⼢滝Ⓗ縣湥΀Cᲂ橐⠠ᔃ㓃殃Ƣ盢淂ባ団笃䦂Ⓝ㲃ࠠ䥂専⥃Ẍ堃簃ಣ㦃䗬堃碽䮝஼斃׼戲ᶼ湽ജ䊣墝砃祣碜ኢ疜崝毃時婜敢啽檃ᢢ׃毢屃ȃ倳䈃Ờ桢刲䍢ᰳ㰝嘃朝坢㋃焢庼ᩢ⸃果渂⽣緜市泃綣敜縂䎣♢⎣㳃䐃᫃␃㾝䋂搂吃刜嫝纜⹢モ䨜烢᫂ᗽ੐䣢䡢☲䅢៝㇃埝曂Ꮌࣣ㏢ޝ㛃ᾼໂ㕘羼䠁ྂ慢᡽☲т⊂徂凃䲢┲䰽⣣ூ孃ⵁ碂剝㈳㠃朝ਲ਼洝䨳ᴝూ樲᧣ᨳ㽝娳⚢ز稲߂ز◂䘳ᰣ皣⣣戃昳ᮜᗜᓂ儣嘳瘃ⶢ瓂䤢ೃ⸂ᥝ㩢ᤣ穣㶣㷝渳䙢帲Ѓ揜䐂ᾝ糂Ĳ厢䄳ᐃ⯜უ嫃ዃ僣⮢ଲㄲ囼焲客लͣ㩠斁㭂哂澽䣠᾽ឣⳂ枣㎡吽暝᳂㞣朂瞢⻜ലୂ㦂䭃噀㆜䆌㰡ぜ⥣呂愂炳堂䴳䴝ᓃⴳ抢垠⨳ᴲ疃ᯂ墢Ὕׂः⻼䤃稲媂䈃呜挳㍝䢳ጲ瞃Ⓝ´ᘳᓃ猳儲橣ฃ瘲⬳า欳渃ᤣ㼳潢㬳΢㽣帳Ђ掣䜲噢搂㙢⋂ᜲᄳ㐃愜ਝ勂眲➼保၍绂ݡ˜૜ૂ㝃冽咳䫂ু⫂殝၌⪲炂ໝ廣専侃ᜃ䢲Ȳ㥂纍眃䢳燂Ᵽ䦽䏡濃㔳⧃ⵁ瀢ຳ俁ࠢ㈳奢䴝㥢ੜ洝ᢳ倃⨳㢲ᙂ㴲Ნ紳偣屃̲Ȃ撳زᒳ◢ᗂ嫃剣笂ౢC䝼匳牣Գ⥂䇀溲灠亲⇣奂䑃嚳⺳㠝溳濂摂䧀Ⴃ亳斂摬ᖳ⬣ള庲爲砂祣纲倃墲晃崲犢ᕣҲ倲冲涃峣ㆲ抝ٽ挳⼳ຣڂ⯽ܜ䬂ቭ䫢ᘝᢂ࿡⬃牠㾍榳杢㌲ජ猲箜㘲涣䬲ᥜ婢嶣䳂⸲嬲㤣ḂḲ䏜ባʲܳ䊲␃⊳ĳ唣䄳ኳ拃嫝ᜳᄲ↜㓂ᤲᛃ焲✢◭㮢ᴩ箣坢㛂弳䞣箲ࣣ枢³ὢ珀Բ₳巣㢍㸁ᖳ禲侢參㥂੭㖲ḍㅬ匂ᚲ⼂䞍稝ᄃ甜㠂梲儢ᢳⶲᴳ液௣ᙂ憲ဲ㨲ⵃ㶲倲⌲熲皢咲呣ຣᡳᜢ㾠䘂⸳ܜ䡀䳢B㷃䐠憠ぃ屳ౢ㫣ɂ柂ᮠ✃℣牢ಲ殲瘃䲳㓃ⲳ督害ལ婣Ჳ串漝市粳Ḳʳ笳㚝ܳᙣᵝ˂௜朳㎢瞲㐂ྲᄳ㜲剳౲檳ᔣ㦡灠㩣噲᪲〳౳⪡ㆢ⚌ᚳ㉉噳䚲㡂咣㢍⡲呣ᚳֳ㲕平├ềᘜ喲摽☝Ⰲ▜ඳ䴳梲ⶲཛྷ䕢䑳䱂嗼ҳ秢䒳耜湝䤂ㆳ味β瀲ল佂➃䅲⮃曁̓屣勃刣稃璃┃㍣䬃؃㗃㨂朝屢敳琳࿢滝䣀ಂ⯽䵳它䕳尠堰㚂怠Ɫ㱣嫢㍢Ᵽ婣䱢⵳┃尠憠഼棃㺠፳妌⸣㊡ᖂ榳礭獲㹡〠ঃ㒜㱲溢炳㊡柢Ă؝嵲⍢孳➡⥡ംṡ綍܃ஂ㍣岃ᩁጬ㚃忣亠⍣ᾜ䓜䚠③ᑢⲂི揝筲溣㟜⨼籲彲έ䍳܃彲䝲棃瀠䞂節ς塃扳ᥠ倡ㄡ㸠䇁̬慳␡๳㘃†㥝ࣳ㪽ܘ枌樼䪲䅲昜ᣲ稃壳ࣲᆼⰃ桽൝䰃䘝冽㼜䳜㉳⾼㋂㪜牳夣岳⸲Ḍ椝₳㢌䓳㹳灲䖳ࠠ䓲䆍ᾝ桲岬㋜庲杝඲ⴲㅳբ劢崳䑳↲䥳᳢㶲⒲䌲ᥲ䟂旃女䊬ᘃ⎢ల正咂埢䑣掁䎂䜝瞃撢僳砂䲳↝㘳ण七河⤢串箳䩲渲䙣粳➲ᩲ澜ᙣâ垳✲㞳朳惢劳䙳琂儳瓝䡽䥃㡃㢌㋜Ⴓ攲抂眀㚜摃㣂栂灜㊃Ɑ稢磃疲⋲兲硳拳洲煳儂碳ॲ嶳䥳狲偣楳涂γ䟃⫲庄噲Ⱳᒠ࿃嬃䨌盃瑣ᖳ㨣ܘ汲竳呣䉳╲࠳捃瑣洂㹢⢂竣䴂⡃已Ꮃ侠᭳㨢䏳ܜӂ䓃縣✂扲⮳ᝢ⛳殳犳割瘳㉲ⷝ牳㮲穢㶣٢䞳㬳橲㳃罢縲亜㩳䃣Ỳٳ廳瞳愲绳侳圝旲㙳彽宠ϳڲ䨣♢曜繣ǲ㰳䇲ᾭ৳唀懲眂摬ㇳႣ㎡㺠Ἵᑬ˲硼R䁒⢳ᅳ㡳ᖝ槲墳Ѳ姲↳ᶳൃ紲ㆳᑳ䶃䗲⫲ᣝ絽`Ạᰜ㊝䍢ჽ灡祀畳④䓬ⱳ☃ⷣ㷳㯀൲ዼ㐳庼☡䥽ㄠ溃۳ृ䛲⣲ㄢ௳曲七瓲⯳ೂ㛳毲䞳᯳箳寲仳㯲婲滳߲抳穲癣ٲ㈝劳ླ♲ǳ䫲◭塒瘜ၲ牃䔲朙恓ᳳႳ参᣼恒標ㅬܘ朙䋁ᕜ⁓௼R♒ၒ⧲偒ਲこƲ㢳姂瀃紜䡒ᆲ̲૳冲䗳ᥲ◲昳簢庂╲䕲昂ჽ㘡娃㒳ᰳ尳⢽榃䇂ᙒᒠ依忳ࠃ⺳兓Ꮰ⌈娍炲ৣℂ≈⥒噒㥣爳䶳ဃㅳዳ䆲ᨳࡓ憲⥲⹓׳網幒ᡒ嬝䩒ች㰢堠⠠卲㎠劼䦣纣瓁礼即泀歳ђ稂࠲堲ⱳῂ繒ⴢ淲洃│右䮲ᄢ㘂䶢⩢᱓᮳ᛲೳ⬳㥝㛲潢綢໲橲≒晢篲䜳ឲቓ垳ᵝ⃣⫝⟲䙳柲㜲犳儲癳Ⱌ⩓ᰂᅒᜂ瘌獐煒ᔳ噁ᥒ⊌䢂审ㇲࢳ楒ᤌ⽓戲ᅳ噓㺳⊢睜洳こ᧳〃姳瀂⹓╓憳敓Ⱓᕒ嶃啒涼⎳஌槭∢䣒ᑢ杁∢棒ᑒ㚂ᵳᷳ⍓≳捓੢ታ卒剳᱒河獒Ჳ୓籓r⩳⭒➳峂᭒扒⊲㭒Ỳ筒ኳݓ㉓㻲❒ం⾲焜澲伲ᾳ烒䅝⛃⤳㓜羲䧀r盲缲អ➢᳂恳⿳坒泳ᄌ归ᶽ睒ᇳ⃲ᢂ摂㱀،潒楓燲≉皀嫒奒㺲㥒纲祒ዲ。勲ॲ惒╓秲楳⒳Ṓ䩓〳ᡒ秜徲塬⣓ᣬ滒㜬ᣓᣬ廒䜐C啳㱢ᅀ㮃Œ㣒≳弣史ፒ嘳珳䓓㍓屒圢佢籒ᬲ᯳哒寳໲瓒㸳᭓婲珝㭓ഢ廳玢㻳䝒㈜੓峒ᮣ㳓狂໒徳漳㾲喣弳勓䳳纽缲☝⁲妁恲⚳㰳牃᫒皃婓懲䈲摬ᷓ䯼橑帜埢晒≉ϒび䋳奒䶲⛒ÒƲ涳灒䕓䀣㋲⯢㛓᎜僓墢ビ໓㡓旣夃稣㗂ל盜樽㨣↠ം䓜罁⍣⅓⦃ⷓ濲崉⏒疳緣Ȳ傳ⵀ㟓䡲慁匽ᓣᤠມ綍䏒m⿒ṡ濒≝䧲Ꮢ拳⛒᧲Փ๓⃓乓囒桓⡓㼃桓ビຣ᭝团࿡൓䦠團䈢浒ܝƣᵓả绒佲⭲䙒ᒠⱲ捓ς橒㍂ᾬ㿒倠翓ቜ⫒㷓ࠡ撓ᒓ俒橑㘡箼忓ᥘ䲓ۓ⋳关䂒䃓ₒἃ悒ᒝ㧲狲傓湒綳僒໓椂㥲彲夌ᷜ䉃䱲⍒䇒帜剁犌䮳䒓៓Ṳ撓攃┲ࠂནⵀ沒䄽㐌ⅳ㲔䅼㽓Დ叒ѳ䃒ᛒ䪂囒摳䡒䗳傓䗂抒朢ᗃڠɳ䢀ǒ壒൲ᷳ址勀⣁縣樃牠昡彂្ṳᅒ⬽窓ひᇃ巒࿓ࠠ䅼⌉孜ሳ᯼滝沓⧳偒岓癓煲嚒႒㚓⹒⡓䊒味ຓ䒣婍滭チᎲ呒࠲䒒ྂ⒒䇂崉熒巒㿳ࠡ熒ѽ瘙筠Ⲓ禃䶓䦒㙓㥒暓祓曓Փㄳ䕓妒დ妓⯒琝毓抒塬㻓戠罃礭᎓㺡厓䆒䇲檒崉䠲夝᪓矓㩓⾣涓ॣᘠ䫢ڒ䞌䥢┳䚒䛓Ꮣ罓喝暒㲓݂ࡒ௒ʒ䯒䊒ײ盒ᕒ֓⡣睂┲㒲拣܃⽂斒犓㮃▓ɳ柒愣ⱒ卓汓凒䬲獒㱒୓劓৒ɓ䧒䉓⧒䔣枳┣扒姓䳒㧒⟲秒柳乢៳儝妱⾳椲糓嘜གྷⳳၲ箌ޒ䅢疓煓ࠡ楢唲⡲ᒡ碃ⶒӣ㔒㔲䞒䂓嶒曒䆲悒垓碲㞓秂ᑲ禒桒掓䘲⼳˒ኒ嗃厂ⱳ壒䉣⵲䕃挂͓ᘂĒ㏳ፓ䩣䄒曲㇓ᩣ⯲䳃ᓒዓ㲲㓓彣歓槒೓孓䤒䋃䟳剒泒愳ᤓ᳓绳䗓Ơ狂ḍ旒ጲ䔓橒┓妼䴓咓冓激コㅭ欘঒㦬㼒⩌ॡ癭ঌ㈀☡䡀ᓭ澍ᏬኒṐ劕紙†㼓තⵠ侸厬篭溡吩Ǭ喓䏂⩭缓媓ࠠ㼓䥓䀽䁒℃㫓忒ؓㆍᆡ㐳䗡Ȓ怡䈒ⳁ∓寬崡▢瀡斣簜㒕琍䩬ሒ䣭婌杬⤘ᨒ㰂慬渒絬ᮒ䩐В熒ች复甓ⵁʠ搓ㆌ欃专ᖢ㒔吒䊼഍昒篠⁠Ḓ簜濲䮒ɑ吒ᔓఒဠ⤌㬼桲䘓ィⱭ䡠㹲掌Ⱂ暡挌ी䥁ᦳཬ栓Ϡᇲဓ洍†箒岭〒掌ḓ䣬ᴘ⸽Ρ䐽⚳ࠡᖼ慬‒ᇳ†⌉ᩀ瀒ᒴါ䧲⥡ˁ啀䥡⪢㠼篡兡堓⏴ኒⲌ⸼䯭䀍搡ନ䶭砭ਭ㈕㦔૴—瑵彌ᩱ嶀桌疌椥⿀刼䢬䖼撔䩴伓⦭䲽཭倪ᇳᩁ怪ဪᐓ≬㽓〫チ堠ࠫ壜⚡泍∠ⱽ㎡汁焠㑽巁戒࣭喬⅜ᠪᮌ堪㈒́版਒ਭ渔䈕㫅␪୍搫态ᐫຍ含܁㐫䫱况ఫԲⰪ呭版ᔓ版⌈ ⓞ祼䜖לף愜ת㚨֡瘫♠儂֐²ի⃟䄐晹ق㩃⹌㚞䆯䛖眖֊Եڄ⋀Ⴠ狓ᙱ䃼კ䀿䆛㉕䋴ၡ壖֤䒉ɨᙃ䙝ᬍڤໆԹ䱬ו樶Պ♮ՙ稖Ղ琠\"ܥ੪⪥朥㠥ĥᠠ眥愥伥氠漥弥椥׆〙䦖Ⴅڰ䢠ె岆ᨊ潠⪥❮屶矶啙ᩚ报テ媥ᴙ⪥ᙦ噦渥峦ᔶ䫑䀀ᐢᐥ૱〠㟠緮煆毉庥⯆吥䒰น祹ᬖ粰ᤠ㪎⩆䖥ᴙ峦㦥禥搙湡F湦Ṧ㡖斥瑰׆慦ඥⶥց嶥丩ᰙ䎥⛖刮Ꭵ㎥ᕆޥ䈙щ嚰恥ᆔ㐠ῖ渥䡥壖慦潀堖㒆ᙖ潀炲峡⢰怱暰磲呥႖綥⒰氥ᡥ坌硥䕦ந敦笨❦❘㶜ᝦ㾨ᝠ僠⦆ဆᱤᾨ硥ⲉ㖜ͦ䟰⻐礢礠昶昒ࢠ⠚㽀仔浠ೀ㳤͠⎜፠ठ䥆ठആ⊶崆墠᩠渶戶ᛐ␾础瑎砪湥㝦碨ݦ᳘ူ㷒䀀攚䃠Ⅵ⊆入潆煥簩῰⥥ᥥ䈶㥥摀ሠ㗑㼒ࡢᕥͤ㥹㾥ᬖ㏖凖テᡥઙᡥ䜆ᇆ琑䑩༆哆唁瀠Ⲟ㠠㎁⑆⧰ཀឦ撠㹮㧆㌠䯀㖥㜙棥几㖥慦懠೰᫖઀೰䀙氥܆緪㓚䊥痦ᶎܖテ⳥ၥ溉⋥ᆔ䙢䠥噆狥㇖慦♰⁢䯆纥ⶔ呥局┥瘙䊩ᐠ៖㧩⩆⫥उ䓢壆瘠Ġ渥绥塥⽒嫥箜童篦䛥㸠童☆㛥໥ῖᕆ⇥ઙ⇥㋥⪨渥磰掮繦䴠ኰ嫆嘖竎曥匮羰ঠ珀䧥佀㶥攥ᬾ᭱㭔礖㠀缰䏥甥爲༚攦砚㕢倚焪䡚ᱤⲥ宆磰疜ᶜ໠Ⳁठ砠p栀摉恞熥曖᐀䟆痥ઙ痥紙à䬉૥ಹ筆厾෥ਆ淥洶磡ⴠᑮ䝥俬⠠㼰缙⑅硅ᴙ管摅ᆔ拙ᳮ渥㉅㹡رङ㑅૱䉥䪠娆䰖⧥⢰宖䩅䖤䉥⡔略㗨㉥巈੥䁐⻐橥㏠砆禌瞸٥糠䅰᪀ठᙥ庘癥楐敥ṥ៊繥晸㵥帀ͥఠ㬠⍥⠀ठ卥奥墠祥⭥╥䦪㭥怦㾼ብ恀⦒浥樘ᕅᅥㅥ॥፥㾆楥嵅絅䕥絡༺捅̆䊩吀㱅ᚔ㙅ઙ㙅㬥嵆宥◱┸嬥⍆ر城㸥檰ᄥᣀ䣡翠㲆潠僅⡼櫼㰥椚ȥ䈦т津瞸䘘ਥ㫠ठ⨥㶜ᨥ䁮ᅎጥ璤ೀ惆⟢因䣸称窤⩆劥उ䓅皖僅䃅潥ྐྵ䲼⛅匸㡖ࣅᜥ⣅分儥壅氥ۅ䢥㜚ߥ䴥勲䦒㈥廐᳅à㳅̥˅⌥⋅⥮ዅά㋅㧆嬙Ꮈ称穆嫅拥幚盅皖થ曅㤉ᐙᄴ緅໅罥⻅窥ӥശ绅珥Ӆˀ⇅簥ഥ㨦㑲燅ᴥ䧅㴥峅糅䟰䋅㥖䗅摦勅➾嗅ⷠ䫅墘櫅忾⦥淅᳦Ꮕ㷅棆檥噆緅ヅ掾珅圥棅ァ㣅䆥㝠䇅㭔ᓅ䞪Ⱊ絺৅⮐⧅῰俅仸挥㿅旅䭆₅病烆᫅ᕆ榥उ碅ᣆグ ͑吪䋑咆㋸㊱੶㌖㋮㋗筧瞛ፌ笢᳄㓬擯ݒ>㊮㊨㋎〈㋮㊱㪚䁓SZ⬣䠫碱ઙ㋥㋒࢏ፄ样⽕㊸㬼糽㋙㊲⎎疅㊿⊠ᎂ⍂ₚ厄〯掓㊳笨甓㋣㌄䁂壁၈(挃㌜ࢂ糬亂⍇㊿့㋗㋟㭭㋋㊽㋴䀿㋭恟㋝㌛㊰猇㊯ဨ拧㊩ᜬW㊤䌳㋶勅ಏ㌘猟㋫㌀㋎㩔狁✤犨犺᳼猁x狸厏㋬⑤狀⎄狯㋴犰猒犫㋠狌猀猄䁚狛㋢狺狘搲狐䡒犿⌢ܸ狅㊯㋃勓㋺犾狟⌬犦猌狤于狣⍱犢猈峉狊壞狙㋰掞犵㋓㌅犭㌕ዷ₍㋼ᭋ⍹狁紋ࡽ犱㩹₌䀮悞䠬Yࠥࢗ㋵独亃狳猁+猚狭犽 犾䡻犫㢛猙࡝狰⋤W狓犧狃狃!䢗暁ࣘ'狋狳㊻狠ଘૐ䣰૯犭狪ࡀ狼᭹⁈૘8ૄፐ઺ܺᲴીૐ筸ଟ狸匼ଘPૄ犡狛䋨ડ䡬૬犷狀桂૘૫狌ଈ峚ઢૐ䡉⊵犨ૅౖત૷₋ጯ捎૦ଝ狶䡖઱㩤䂖઴猋ࡱ଎પ㍞૏猎㓱઱㩽ዑଊ猋ࡥૉ૾劸倯捵ડଏ狥થૅૡ独亘䁧狤૕䋭ૹ૾ᵃ઱㨴偈⋪狒଀匋ࢋଃ્猞့⽧૶猈峧઱㨹W૲ଋ狚䉗ઠ狇狤犯掏ા႓઼捐䫕⢜❔଒ଆ⃸䫕ૣ㌪䡊䂍拚J䁭J䀣࠲䡦2䡸む棤䬍଎㒽㞖㭘䂔ݸ䂙⁬ސ଑૶䢒䫤䁪䬊䫠䫤૭ࡃ㊰CB⁆䁂⁑⁂†獋⁃ો₌䁂⁷潂⁬䁂†Iᅀ㐧ᅀ㫒䠠Ơᅀ⹠ᅀঠᅀ⥀ᅀダᅀ⋀ᗀ፪撪䠠ᵠᅀ ᪱ဴᦱဳ෋නဿာ䘷ᵝ▃╤╷ᇕ敵▛ᶷ比篏䕧֔ቭ篔篓╯␽Ձ咊桑䐱၈淜熞珄瑑瀱ဦ橨#ᶿ䐨習䦹瀧⠱ဿ摏㡒㦮к嶥奻妳⟙玱၀䁰搷ᴳ斟㏊✮㹮ᕶᮦ灅ဪ䏀偑玫斍▅ṱᕩᖁ咅妆䑘斍瀱ၜ‼A咇䑄塊⁓ॼ敺㐤整汨X斅瀱၊…乶斝䦲敿⩎‭倣ո倴ぅ斂❊䑜䡑ᖂ㑁呠䷀䖅ᖜ喕ᖁᕺ啿備ᖒ䖋␼啵ဴ҈淍ᖏᖍ瀼慀憳ᕴ纉啱။ᕧࡨ[ᖝᐿ䑇䑀憿ᕽ㉿ᕶ⎵偀啪⑖ⶨ.䁝䧆瀤⡈喛ᑔⱢ敤喞瀰㕵倴喃䦰㕶ᖌ啵ᕱを喗祾喑ᖘ䘰⶷ᦄⶪ঎ⶪ羸緗緆皇桁⇈奡緂❀硜㖗᪀⩻瑣翗Ź㖚㕢ි厢㱜憭⚑䷄技嗃瘠家珍䥜⥿䡜懗倦倧偗ы硕偟ࠩ䆕妜➻偗㖉䦠ᱟ㕵灀畵偎⁜倩䁑敨異厸畿㕱᧘࡙ᡎ‫⁂奢畯㖘番畫᪞㕽ຯ⑅㖛䕪喅㕮揆䁥㖆
... [48420 more characters cut, run the example to see the whole response]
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
{"type":"response-file-analysis","format":"json","id":"1","results":{"parse":{"files":[{"parsed":"[1,1,1,6,7,0,\"expr\",false,\"x <- 1\"],[1,1,1,1,1,3,\"SYMBOL\",true,\"x\"],[1,1,1,1,3,7,\"expr\",false,\"x\"],[1,3,1,4,2,7,\"LEFT_ASSIGN\",true,\"<-\"],[1,6,1,6,4,5,\"NUM_CONST\",true,\"1\"],[1,6,1,6,5,7,\"expr\",false,\"1\"],[2,1,2,5,16,0,\"expr\",false,\"x + 1\"],[2,1,2,1,10,12,\"SYMBOL\",true,\"x\"],[2,1,2,1,12,16,\"expr\",false,\"x\"],[2,3,2,3,11,16,\"'+'\",true,\"+\"],[2,5,2,5,13,14,\"NUM_CONST\",true,\"1\"],[2,5,2,5,14,16,\"expr\",false,\"1\"]","filePath":"/tmp/tmp-1250157-KTNYrkb3UFUv-.R"}],".meta":{}},"normalize":{"ast":{"type":"RProject","files":[{"root":{"type":"RExpressionList","children":[{"type":"RBinaryOp","location":[1,3,1,4],"lhs":{"type":"RSymbol","location":[1,1,1,1],"content":"x","lexeme":"x","info":{"fullRange":[1,1,1,1],"adToks":[],"id":0,"parent":2,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-1250157-KTNYrkb3UFUv-.R"}},"rhs":{"location":[1,6,1,6],"lexeme":"1","info":{"fullRange":[1,6,1,6],"adToks":[],"id":1,"parent":2,"role":"bin-r","index":1,"nest":0,"file":"/tmp/tmp-1250157-KTNYrkb3UFUv-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,1,1,6],"adToks":[],"id":2,"parent":6,"nest":0,"file":"/tmp/tmp-1250157-KTNYrkb3UFUv-.R","index":0,"role":"el-c"}},{"type":"RBinaryOp","location":[2,3,2,3],"lhs":{"type":"RSymbol","location":[2,1,2,1],"content":"x","lexeme":"x","info":{"fullRange":[2,1,2,1],"adToks":[],"id":3,"parent":5,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-1250157-KTNYrkb3UFUv-.R"}},"rhs":{"location":[2,5,2,5],"lexeme":"1","info":{"fullRange":[2,5,2,5],"adToks":[],"id":4,"parent":5,"role":"bin-r","index":1,"nest":0,"file":"/tmp/tmp-1250157-KTNYrkb3UFUv-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"operator":"+","lexeme":"+","info":{"fullRange":[2,1,2,5],"adToks":[],"id":5,"parent":6,"nest":0,"file":"/tmp/tmp-1250157-KTNYrkb3UFUv-.R","index":1,"role":"el-c"}}],"info":{"adToks":[],"id":6,"nest":0,"file":"/tmp/tmp-1250157-KTNYrkb3UFUv-.R","role":"root","index":0}},"filePath":"/tmp/tmp-1250157-KTNYrkb3UFUv-.R"}],"info":{"id":7}},".meta":{}},"dataflow":{"unknownReferences":[],"in":[{"nodeId":2,"name":"<-","type":2},{"nodeId":5,"name":"+","type":2}],"out":[{"nodeId":0,"name":"x","type":4,"definedAt":2,"value":[1]}],"environment":{"level":0,"current":{"id":2229,"parent":"<BuiltInEnvironment>","memory":[["x",[{"nodeId":0,"name":"x","type":4,"definedAt":2,"value":[1]}]],["#sink:output",[{"nodeId":5,"name":"#sink:output","type":4,"definedAt":5,"cds":[]}]]],"globalEnv":true}},"graph":{"rootVertices":[1,0,2,3,4,5],"vertexInformation":[[1,{"tag":"value","id":1}],[0,{"tag":"vdef","id":0,"source":[1]}],[2,{"tag":"fcall","id":2,"name":"<-","onlyBuiltin":true,"args":[{"nodeId":0,"type":32},{"nodeId":1,"type":32}],"origin":["builtin:assign"]}],[3,{"tag":"use","id":3}],[4,{"tag":"value","id":4}],[5,{"tag":"fcall","id":5,"name":"+","onlyBuiltin":true,"args":[{"nodeId":3,"type":32},{"nodeId":4,"type":32}],"origin":["builtin:d"]}]],"edgeInformation":[[2,[[1,{"types":65}],[0,{"types":72}],["built-in:<-",{"types":5}],[3,{"types":4096}]]],[1,[[0,{"types":4096}]]],[0,[[2,{"types":4098}],[1,{"types":2}]]],[5,[[3,{"types":65}],[4,{"types":65}],["built-in:+",{"types":5}]]],[3,[[0,{"types":1}],[4,{"types":4096}]]],[4,[[5,{"types":4096}]]]],"_unknownSideEffects":[],"_ambientAccess":[[5,{"reads":["#options","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}]]},"entryPoint":2,"cfgEntry":1,"exitPoints":[{"type":0,"nodeId":5}],"hooks":[],".meta":{}}}}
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
{"type":"response-slice","id":"2","results":{"slice":{"timesHitThreshold":0,"result":[3,0,2,1],"slicedFor":[3,3],"freeNames":[],".meta":{}},"reconstruct":{"code":"x <- 1\nx","files":[{"path":"/tmp/tmp-1250157-KTNYrkb3UFUv-.R","code":"x <- 1\nx"}],"linesWithAutoSelected":0,".meta":{}}}}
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
{"type":"response-file-analysis","format":"json","id":"1","results":{"parse":{"files":[{"parsed":"[1,1,1,15,10,0,\"expr\",false,\"library(ggplot)\"],[1,1,1,7,1,3,\"SYMBOL_FUNCTION_CALL\",true,\"library\"],[1,1,1,7,3,10,\"expr\",false,\"library\"],[1,8,1,8,2,10,\"'('\",true,\"(\"],[1,9,1,14,4,6,\"SYMBOL\",true,\"ggplot\"],[1,9,1,14,6,10,\"expr\",false,\"ggplot\"],[1,15,1,15,5,10,\"')'\",true,\")\"],[2,1,2,14,23,0,\"expr\",false,\"library(dplyr)\"],[2,1,2,7,14,16,\"SYMBOL_FUNCTION_CALL\",true,\"library\"],[2,1,2,7,16,23,\"expr\",false,\"library\"],[2,8,2,8,15,23,\"'('\",true,\"(\"],[2,9,2,13,17,19,\"SYMBOL\",true,\"dplyr\"],[2,9,2,13,19,23,\"expr\",false,\"dplyr\"],[2,14,2,14,18,23,\"')'\",true,\")\"],[3,1,3,14,36,0,\"expr\",false,\"library(readr)\"],[3,1,3,7,27,29,\"SYMBOL_FUNCTION_CALL\",true,\"library\"],[3,1,3,7,29,36,\"expr\",false,\"library\"],[3,8,3,8,28,36,\"'('\",true,\"(\"],[3,9,3,13,30,32,\"SYMBOL\",true,\"readr\"],[3,9,3,13,32,36,\"expr\",false,\"readr\"],[3,14,3,14,31,36,\"')'\",true,\")\"],[5,1,5,25,42,-59,\"COMMENT\",true,\"# read data with read_csv\"],[6,1,6,28,59,0,\"expr\",false,\"data <- read_csv('data.csv')\"],[6,1,6,4,45,47,\"SYMBOL\",true,\"data\"],[6,1,6,4,47,59,\"expr\",false,\"data\"],[6,6,6,7,46,59,\"LEFT_ASSIGN\",true,\"<-\"],[6,9,6,28,57,59,\"expr\",false,\"read_csv('data.csv')\"],[6,9,6,16,48,50,\"SYMBOL_FUNCTION_CALL\",true,\"read_csv\"],[6,9,6,16,50,57,\"expr\",false,\"read_csv\"],[6,17,6,17,49,57,\"'('\",true,\"(\"],[6,18,6,27,51,53,\"STR_CONST\",true,\"'data.csv'\"],[6,18,6,27,53,57,\"expr\",false,\"'data.csv'\"],[6,28,6,28,52,57,\"')'\",true,\")\"],[7,1,7,30,76,0,\"expr\",false,\"data2 <- read_csv('data2.csv')\"],[7,1,7,5,62,64,\"SYMBOL\",true,\"data2\"],[7,1,7,5,64,76,\"expr\",false,\"data2\"],[7,7,7,8,63,76,\"LEFT_ASSIGN\",true,\"<-\"],[7,10,7,30,74,76,\"expr\",false,\"read_csv('data2.csv')\"],[7,10,7,17,65,67,\"SYMBOL_FUNCTION_CALL\",true,\"read_csv\"],[7,10,7,17,67,74,\"expr\",false,\"read_csv\"],[7,18,7,18,66,74,\"'('\",true,\"(\"],[7,19,7,29,68,70,\"STR_CONST\",true,\"'data2.csv'\"],[7,19,7,29,70,74,\"expr\",false,\"'data2.csv'\"],[7,30,7,30,69,74,\"')'\",true,\")\"],[9,1,9,17,98,0,\"expr\",false,\"m <- mean(data$x)\"],[9,1,9,1,81,83,\"SYMBOL\",true,\"m\"],[9,1,9,1,83,98,\"expr\",false,\"m\"],[9,3,9,4,82,98,\"LEFT_ASSIGN\",true,\"<-\"],[9,6,9,17,96,98,\"expr\",false,\"mean(data$x)\"],[9,6,9,9,84,86,\"SYMBOL_FUNCTION_CALL\",true,\"mean\"],[9,6,9,9,86,96,\"expr\",false,\"mean\"],[9,10,9,10,85,96,\"'('\",true,\"(\"],[9,11,9,16,91,96,\"expr\",false,\"data$x\"],[9,11,9,14,87,89,\"SYMBOL\",true,\"data\"],[9,11,9,14,89,91,\"expr\",false,\"data\"],[9,15,9,15,88,91,\"'$'\",true,\"$\"],[9,16,9,16,90,91,\"SYMBOL\",true,\"x\"],[9,17,9,17,92,96,\"')'\",true,\")\"],[10,1,10,8,110,0,\"expr\",false,\"print(m)\"],[10,1,10,5,101,103,\"SYMBOL_FUNCTION_CALL\",true,\"print\"],[10,1,10,5,103,110,\"expr\",false,\"print\"],[10,6,10,6,102,110,\"'('\",true,\"(\"],[10,7,10,7,104,106,\"SYMBOL\",true,\"m\"],[10,7,10,7,106,110,\"expr\",false,\"m\"],[10,8,10,8,105,110,\"')'\",true,\")\"],[12,1,14,20,158,0,\"expr\",false,\"data %>%\\n\\tggplot(aes(x = x, y = y)) +\\n\\tgeom_point()\"],[12,1,13,33,149,158,\"expr\",false,\"data %>%\\n\\tggplot(aes(x = x, y = y))\"],[12,1,12,4,116,118,\"SYMBOL\",true,\"data\"],[12,1,12,4,118,149,\"expr\",false,\"data\"],[12,6,12,8,117,149,\"SPECIAL\",true,\"%>%\"],[13,9,13,33,147,149,\"expr\",false,\"ggplot(aes(x = x, y = y))\"],[13,9,13,14,120,122,\"SYMBOL_FUNCTION_CALL\",true,\"ggplot\"],[13,9,13,14,122,147,\"expr\",false,\"ggplot\"],[13,15,13,15,121,147,\"'('\",true,\"(\"],[13,16,13,32,142,147,\"expr\",false,\"aes(x = x, y = y)\"],[13,16,13,18,123,125,\"SYMBOL_FUNCTION_CALL\",true,\"aes\"],[13,16,13,18,125,142,\"expr\",false,\"aes\"],[13,19,13,19,124,142,\"'('\",true,\"(\"],[13,20,13,20,126,142,\"SYMBOL_SUB\",true,\"x\"],[13,22,13,22,127,142,\"EQ_SUB\",true,\"=\"],[13,24,13,24,128,130,\"SYMBOL\",true,\"x\"],[13,24,13,24,130,142,\"expr\",false,\"x\"],[13,25,13,25,129,142,\"','\",true,\",\"],[13,27,13,27,134,142,\"SYMBOL_SUB\",true,\"y\"],[13,29,13,29,135,142,\"EQ_SUB\",true,\"=\"],[13,31,13,31,136,138,\"SYMBOL\",true,\"y\"],[13,31,13,31,138,142,\"expr\",false,\"y\"],[13,32,13,32,137,142,\"')'\",true,\")\"],[13,33,13,33,143,147,\"')'\",true,\")\"],[13,35,13,35,148,158,\"'+'\",true,\"+\"],[14,9,14,20,156,158,\"expr\",false,\"geom_point()\"],[14,9,14,18,151,153,\"SYMBOL_FUNCTION_CALL\",true,\"geom_point\"],[14,9,14,18,153,156,\"expr\",false,\"geom_point\"],[14,19,14,19,152,156,\"'('\",true,\"(\"],[14,20,14,20,154,156,\"')'\",true,\")\"],[16,1,16,22,184,0,\"expr\",false,\"plot(data2$x, data2$y)\"],[16,1,16,4,163,165,\"SYMBOL_FUNCTION_CALL\",true,\"plot\"],[16,1,16,4,165,184,\"expr\",false,\"plot\"],[16,5,16,5,164,184,\"'('\",true,\"(\"],[16,6,16,12,170,184,\"expr\",false,\"data2$x\"],[16,6,16,10,166,168,\"SYMBOL\",true,\"data2\"],[16,6,16,10,168,170,\"expr\",false,\"data2\"],[16,11,16,11,167,170,\"'$'\",true,\"$\"],[16,12,16,12,169,170,\"SYMBOL\",true,\"x\"],[16,13,16,13,171,184,\"','\",true,\",\"],[16,15,16,21,179,184,\"expr\",false,\"data2$y\"],[16,15,16,19,175,177,\"SYMBOL\",true,\"data2\"],[16,15,16,19,177,179,\"expr\",false,\"data2\"],[16,20,16,20,176,179,\"'$'\",true,\"$\"],[16,21,16,21,178,179,\"SYMBOL\",true,\"y\"],[16,22,16,22,180,184,\"')'\",true,\")\"],[17,1,17,24,209,0,\"expr\",false,\"points(data2$x, data2$y)\"],[17,1,17,6,188,190,\"SYMBOL_FUNCTION_CALL\",true,\"points\"],[17,1,17,6,190,209,\"expr\",false,\"points\"],[17,7,17,7,189,209,\"'('\",true,\"(\"],[17,8,17,14,195,209,\"expr\",false,\"data2$x\"],[17,8,17,12,191,193,\"SYMBOL\",true,\"data2\"],[17,8,17,12,193,195,\"expr\",false,\"data2\"],[17,13,17,13,192,195,\"'$'\",true,\"$\"],[17,14,17,14,194,195,\"SYMBOL\",true,\"x\"],[17,15,17,15,196,209,\"','\",true,\",\"],[17,17,17,23,204,209,\"expr\",false,\"data2$y\"],[17,17,17,21,200,202,\"SYMBOL\",true,\"data2\"],[17,17,17,21,202,204,\"expr\",false,\"data2\"],[17,22,17,22,201,204,\"'$'\",true,\"$\"],[17,23,17,23,203,204,\"SYMBOL\",true,\"y\"],[17,24,17,24,205,209,\"')'\",true,\")\"],[19,1,19,20,235,0,\"expr\",false,\"print(mean(data2$k))\"],[19,1,19,5,215,217,\"SYMBOL_FUNCTION_CALL\",true,\"print\"],[19,1,19,5,217,235,\"expr\",false,\"print\"],[19,6,19,6,216,235,\"'('\",true,\"(\"],[19,7,19,19,230,235,\"expr\",false,\"mean(data2$k)\"],[19,7,19,10,218,220,\"SYMBOL_FUNCTION_CALL\",true,\"mean\"],[19,7,19,10,220,230,\"expr\",false,\"mean\"],[19,11,19,11,219,230,\"'('\",true,\"(\"],[19,12,19,18,225,230,\"expr\",false,\"data2$k\"],[19,12,19,16,221,223,\"SYMBOL\",true,\"data2\"],[19,12,19,16,223,225,\"expr\",false,\"data2\"],[19,17,19,17,222,225,\"'$'\",true,\"$\"],[19,18,19,18,224,225,\"SYMBOL\",true,\"k\"],[19,19,19,19,226,230,\"')'\",true,\")\"],[19,20,19,20,231,235,\"')'\",true,\")\"]","filePath":"/tmp/tmp-1250157-SAzSuXn1xhlC-.R"}],".meta":{}},"normalize":{"ast":{"type":"RProject","files":[{"root":{"type":"RExpressionList","children":[{"type":"RFunctionCall","named":true,"location":[1,1,1,7],"lexeme":"library","functionName":{"type":"RSymbol","location":[1,1,1,7],"content":"library","lexeme":"library","info":{"fullRange":[1,1,1,15],"adToks":[],"id":0,"parent":3,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-1250157-SAzSuXn1xhlC-.R"}},"arguments":[{"type":"RArgument","location":[1,9,1,14],"lexeme":"ggplot","value":{"type":"RSymbol","location":[1,9,1,14],"content":"ggplot","lexeme":"ggplot","info":{"fullRange":[1,9,1,14],"adToks":[],"id":1,"parent":2,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-1250157-SAzSuXn1xhlC-.R"}},"info":{"fullRange":[1,9,1,14],"adToks":[],"id":2,"parent":3,"nest":0,"file":"/tmp/tmp-1250157-SAzSuXn1xhlC-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[1,1,1,15],"adToks":[],"id":3,"parent":90,"nest":0,"file":"/tmp/tmp-1250157-SAzSuXn1xhlC-.R","index":0,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[2,1,2,7],"lexeme":"library","functionName":{"type":"RSymbol","location":[2,1,2,7],"content":"library","lexeme":"library","info":{"fullRange":[2,1,2,14],"adToks":[],"id":4,"parent":7,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-1250157-SAzSuXn1xhlC-.R"}},"arguments":[{"type":"RArgument","location":[2,9,2,13],"lexeme":"dplyr","value":{"type":"RSymbol","location":[2,9,2,13],"content":"dplyr","lexeme":"dplyr","info":{"fullRange":[2,9,2,13],"adToks":[],"id":5,"parent":6,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-1250157-SAzSuXn1xhlC-.R"}},"info":{"fullRange":[2,9,2,13],"adToks":[],"id":6,"parent":7,"nest":0,"file":"/tmp/tmp-1250157-SAzSuXn1xhlC-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[2,1,2,14],"adToks":[],"id":7,"parent":90,"nest":0,"file":"/tmp/tmp-1250157-SAzSuXn1xhlC-.R","index":1,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[3,1,3,7],"lexeme":"library","functionName":{"type":"RSymbol","location":[3,1,3,7],"content":"library","lexeme":"library","info":{"fullRange":[3,1,3,14],"adToks":[],"id":8,"parent":11,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-1250157-SAzSuXn1xhlC-.R"}},"arguments":[{"type":"RArgument","location":[3,9,3,13],"lexeme":"readr","value":{"type":"RSymbol","location":[3,9,3,13],"content":"readr","lexeme":"readr","info":{"fullRange":[3,9,3,13],"adToks":[],"id":9,"parent":10,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-1250157-SAzSuXn1xhlC-.R"}},"info":{"fullRange":[3,9,3,13],"adToks":[],"id":10,"parent":11,"nest":0,"file":"/tmp/tmp-1250157-SAzSuXn1xhlC-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[3,1,3,14],"adToks":[],"id":11,"parent":90,"nest":0,"file":"/tmp/tmp-1250157-SAzSuXn1xhlC-.R","index":2,"role":"el-c"}},{"type":"RBinaryOp","location":[6,6,6,7],"lhs":{"type":"RSymbol","location":[6,1,6,4],"content":"data","lexeme":"data","info":{"fullRange":[6,1,6,4],"adToks":[],"id":12,"parent":17,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-1250157-SAzSuXn1xhlC-.R"}},"rhs":{"type":"RFunctionCall","named":true,"location":[6,9,6,16],"lexeme":"read_csv","functionName":{"type":"RSymbol","location":[6,9,6,16],"content":"read_csv","lexeme":"read_csv","info":{"fullRange":[6,9,6,28],"adToks":[],"id":13,"parent":16,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-1250157-SAzSuXn1xhlC-.R"}},"arguments":[{"type":"RArgument","location":[6,18,6,27],"lexeme":"'data.csv'","value":{"type":"RString","location":[6,18,6,27],"content":{"str":"data.csv","quotes":"'"},"lexeme":"'data.csv'","info":{"fullRange":[6,18,6,27],"adToks":[],"id":14,"parent":15,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-1250157-SAzSuXn1xhlC-.R"}},"info":{"fullRange":[6,18,6,27],"adToks":[],"id":15,"parent":16,"nest":0,"file":"/tmp/tmp-1250157-SAzSuXn1xhlC-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[6,9,6,28],"adToks":[],"id":16,"parent":17,"nest":0,"file":"/tmp/tmp-1250157-SAzSuXn1xhlC-.R","index":1,"role":"bin-r"}},"operator":"<-","lexeme":"<-","info":{"fullRange":[6,1,6,28],"adToks":[{"type":"RComment","location":[5,1,5,25],"lexeme":"# read data with read_csv","info":{"fullRange":[6,1,6,28],"adToks":[]}}],"id":17,"parent":90,"nest":0,"file":"/tmp/tmp-1250157-SAzSuXn1xhlC-.R","index":3,"role":"el-c"}},{"type":"RBinaryOp","location":[7,7,7,8],"lhs":{"type":"RSymbol","location":[7,1,7,5],"content":"data2","lexeme":"data2","info":{"fullRange":[7,1,7,5],"adToks":[],"id":18,"parent":23,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-1250157-SAzSuXn1xhlC-.R"}},"rhs":{"type":"RFunctionCall","named":true,"location":[7,10,7,17],"lexeme":"read_csv","functionName":{"type":"RSymbol","location":[7,10,7,17],"content":"read_csv","lexeme":"read_csv","info":{"fullRange":[7,10,7,30],"adToks":[],"id":19,"parent":22,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-1250157-SAzSuXn1xhlC-.R"}},"arguments":[{"type":"RArgument","location":[7,19,7,29],"lexeme":"'data2.csv'","value":{"type":"RString","location":[7,19,7,29],"content":{"str":"data2.csv","quotes":"'"},"lexeme":"'data2.csv'","info":{"fullRange":[7,19,7,29],"adToks":[],"id":20,"parent":21,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-1250157-SAzSuXn1xhlC-.R"}},"info":{"fullRange":[7,19,7,29],"adToks":[],"id":21,"parent":22,"nest":0,"file":"/tmp/tmp-1250157-SAzSuXn1xhlC-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[7,10,7,30],"adToks":[],"id":22,"parent":23,"nest":0,"file":"/tmp/tmp-1250157-SAzSuXn1xhlC-.R","index":1,"role":"bin-r"}},"operator":"<-","lexeme":"<-","info":{"fullRange":[7,1,7,30],"adToks":[],"id":23,"parent":90,"nest":0,"file":"/tmp/tmp-1250157-SAzSuXn1xhlC-.R","index":4,"role":"el-c"}},{"type":"RBinaryOp","location":[9,3,9,4],"lhs":{"type":"RSymbol","location":[9,1,9,1],"content":"m","lexeme":"m","info":{"fullRange":[9,1,9,1],"adToks":[],"id":24,"parent":32,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-1250157-SAzSuXn1xhlC-.R"}},"rhs":{"type":"RFunctionCall","named":true,"location":[9,6,9,9],"lexeme":"mean","functionName":{"type":"RSymbol","location":[9,6,9,9],"content":"mean","lexeme":"mean","info":{"fullRange":[9,6,9,17],"adToks":[],"id":25,"parent":31,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-1250157-SAzSuXn1xhlC-.R"}},"arguments":[{"type":"RArgument","location":[9,11,9,16],"lexeme":"data$x","value":{"type":"RAccess","location":[9,15,9,15],"lexeme":"$","accessed":{"type":"RSymbol","location":[9,11,9,14],"content":"data","lexeme":"data","info":{"fullRange":[9,11,9,14],"adToks":[],"id":26,"parent":29,"role":"acc","index":0,"nest":0,"file":"/tmp/tmp-1250157-SAzSuXn1xhlC-.R"}},"operator":"$","access":[{"type":"RArgument","location":[9,16,9,16],"lexeme":"x","value":{"type":"RSymbol","location":[9,16,9,16],"content":"x","lexeme":"x","info":{"fullRange":[9,16,9,16],"adToks":[],"id":27,"parent":28,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-1250157-SAzSuXn1xhlC-.R"}},"info":{"fullRange":[9,16,9,16],"adToks":[],"id":28,"parent":29,"nest":0,"file":"/tmp/tmp-1250157-SAzSuXn1xhlC-.R","index":1,"role":"idx-acc"}}],"info":{"fullRange":[9,11,9,16],"adToks":[],"id":29,"parent":30,"nest":0,"file":"/tmp/tmp-1250157-SAzSuXn1xhlC-.R","index":0,"role":"arg-v"}},"info":{"fullRange":[9,11,9,16],"adToks":[],"id":30,"parent":31,"nest":0,"file":"/tmp/tmp-1250157-SAzSuXn1xhlC-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[9,6,9,17],"adToks":[],"id":31,"parent":32,"nest":0,"file":"/tmp/tmp-1250157-SAzSuXn1xhlC-.R","index":1,"role":"bin-r"}},"operator":"<-","lexeme":"<-","info":{"fullRange":[9,1,9,17],"adToks":[],"id":32,"parent":90,"nest":0,"file":"/tmp/tmp-1250157-SAzSuXn1xhlC-.R","index":5,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[10,1,10,5],"lexeme":"print","functionName":{"type":"RSymbol","location":[10,1,10,5],"content":"print","lexeme":"print","info":{"fullRange":[10,1,10,8],"adToks":[],"id":33,"parent":36,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-1250157-SAzSuXn1xhlC-.R"}},"arguments":[{"type":"RArgument","location":[10,7,10,7],"lexeme":"m","value":{"type":"RSymbol","location":[10,7,10,7],"content":"m","lexeme":"m","info":{"fullRange":[10,7,10,7],"adToks":[],"id":34,"parent":35,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-1250157-SAzSuXn1xhlC-.R"}},"info":{"fullRange":[10,7,10,7],"adToks":[],"id":35,"parent":36,"nest":0,"file":"/tmp/tmp-1250157-SAzSuXn1xhlC-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[10,1,10,8],"adToks":[],"id":36,"parent":90,"nest":0,"file":"/tmp/tmp-1250157-SAzSuXn1xhlC-.R","index":6,"role":"el-c"}},{"type":"RBinaryOp","location":[13,35,13,35],"lhs":{"type":"RFunctionCall","named":true,"infixSpecial":true,"lexeme":"data %>%\n\tggplot(aes(x = x, y = y))","location":[12,6,12,8],"functionName":{"type":"RSymbol","location":[12,6,12,8],"lexeme":"%>%","content":"%>%","info":{"id":37,"parent":52,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-1250157-SAzSuXn1xhlC-.R"}},"arguments":[{"type":"RArgument","location":[12,1,12,4],"value":{"type":"RSymbol","location":[12,1,12,4],"content":"data","lexeme":"data","info":{"fullRange":[12,1,12,4],"adToks":[],"id":38,"parent":39,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-1250157-SAzSuXn1xhlC-.R"}},"lexeme":"data","info":{"id":39,"parent":52,"nest":0,"file":"/tmp/tmp-1250157-SAzSuXn1xhlC-.R","index":1,"role":"call-arg"}},{"type":"RArgument","location":[13,9,13,14],"value":{"type":"RFunctionCall","named":true,"location":[13,9,13,14],"lexeme":"ggplot","functionName":{"type":"RSymbol","location":[13,9,13,14],"content":"ggplot","lexeme":"ggplot","info":{"fullRange":[13,9,13,33],"adToks":[],"id":40,"parent":50,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-1250157-SAzSuXn1xhlC-.R"}},"arguments":[{"type":"RArgument","location":[13,16,13,32],"lexeme":"aes(x = x, y = y)","value":{"type":"RFunctionCall","named":true,"location":[13,16,13,18],"lexeme":"aes","functionName":{"type":"RSymbol","location":[13,16,13,18],"content":"aes","lexeme":"aes","info":{"fullRange":[13,16,13,32],"adToks":[],"id":41,"parent":48,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-1250157-SAzSuXn1xhlC-.R"}},"arguments":[{"type":"RArgument","location":[13,20,13,20],"lexeme":"x","name":{"type":"RSymbol","location":[13,20,13,20],"content":"x","lexeme":"x","info":{"fullRange":[13,20,13,20],"adToks":[],"id":42,"parent":44,"role":"arg-n","index":0,"nest":0,"file":"/tmp/tmp-1250157-SAzSuXn1xhlC-.R"}},"value":{"type":"RSymbol","location":[13,24,13,24],"content":"x","lexeme":"x","info":{"fullRange":[13,24,13,24],"adToks":[],"id":43,"parent":44,"role":"arg-v","index":1,"nest":0,"file":"/tmp/tmp-1250157-SAzSuXn1xhlC-.R"}},"info":{"fullRange":[13,20,13,20],"adToks":[],"id":44,"parent":48,"nest":0,"file":"/tmp/tmp-1250157-SAzSuXn1xhlC-.R","index":1,"role":"call-arg"}},{"type":"RArgument","location":[13,27,13,27],"lexeme":"y","name":{"type":"RSymbol","location":[13,27,13,27],"content":"y","lexeme":"y","info":{"fullRange":[13,27,13,27],"adToks":[],"id":45,"parent":47,"role":"arg-n","index":0,"nest":0,"file":"/tmp/tmp-1250157-SAzSuXn1xhlC-.R"}},"value":{"type":"RSymbol","location":[13,31,13,31],"content":"y","lexeme":"y","info":{"fullRange":[13,31,13,31],"adToks":[],"id":46,"parent":47,"role":"arg-v","index":1,"nest":0,"file":"/tmp/tmp-1250157-SAzSuXn1xhlC-.R"}},"info":{"fullRange":[13,27,13,27],"adToks":[],"id":47,"parent":48,"nest":0,"file":"/tmp/tmp-1250157-SAzSuXn1xhlC-.R","index":2,"role":"call-arg"}}],"info":{"fullRange":[13,16,13,32],"adToks":[],"id":48,"parent":49,"nest":0,"file":"/tmp/tmp-1250157-SAzSuXn1xhlC-.R","index":0,"role":"arg-v"}},"info":{"fullRange":[13,16,13,32],"adToks":[],"id":49,"parent":50,"nest":0,"file":"/tmp/tmp-1250157-SAzSuXn1xhlC-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[13,9,13,33],"adToks":[],"id":50,"parent":51,"nest":0,"file":"/tmp/tmp-1250157-SAzSuXn1xhlC-.R","index":0,"role":"arg-v"}},"lexeme":"ggplot","info":{"id":51,"parent":52,"nest":0,"file":"/tmp/tmp-1250157-SAzSuXn1xhlC-.R","index":2,"role":"call-arg"}}],"info":{"adToks":[],"id":52,"parent":55,"nest":0,"file":"/tmp/tmp-1250157-SAzSuXn1xhlC-.R","role":"bin-l"}},"rhs":{"type":"RFunctionCall","named":true,"location":[14,9,14,18],"lexeme":"geom_point","functionName":{"type":"RSymbol","location":[14,9,14,18],"content":"geom_point","lexeme":"geom_point","info":{"fullRange":[14,9,14,20],"adToks":[],"id":53,"parent":54,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-1250157-SAzSuXn1xhlC-.R"}},"arguments":[],"info":{"fullRange":[14,9,14,20],"adToks":[],"id":54,"parent":55,"nest":0,"file":"/tmp/tmp-1250157-SAzSuXn1xhlC-.R","index":1,"role":"bin-r"}},"operator":"+","lexeme":"+","info":{"fullRange":[12,1,14,20],"adToks":[],"id":55,"parent":90,"nest":0,"file":"/tmp/tmp-1250157-SAzSuXn1xhlC-.R","index":7,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[16,1,16,4],"lexeme":"plot","functionName":{"type":"RSymbol","location":[16,1,16,4],"content":"plot","lexeme":"plot","info":{"fullRange":[16,1,16,22],"adToks":[],"id":56,"parent":67,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-1250157-SAzSuXn1xhlC-.R"}},"arguments":[{"type":"RArgument","location":[16,6,16,12],"lexeme":"data2$x","value":{"type":"RAccess","location":[16,11,16,11],"lexeme":"$","accessed":{"t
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
