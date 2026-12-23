_<span title="an overview of flowR's interface">Generated</span> from '[wiki-interface.ts](https://github.com/flowr-analysis/flowr/tree/main/src/documentation/wiki-interface.ts "src/documentation/wiki-interface.ts")' on 2026-12-23, 14:13:28 UTC (v2.17.23, R v4.6.2), do not edit directly._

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
| **<span title="Description (Repl Command): Inspect and extend the signature database: `query` (identical to :query @signature), `info <name>` for where a function comes from (identical to :query @function-info), `add <path>` to mount another database/source, `download` to fetch the full-history database. (aliases: :sig)">:signature</span>** | Inspect and extend the signature database: `query` (identical to :query @signature), `info <name>` for where a function comes from (identical to :query @function-info), `add <path>` to mount another database/source, `download` to fetch the full-history database. (alias: **:<span title="Alias of ':signature'. Inspect and extend the signature database: `query` (identical to :query @signature), `info <name>` for where a function comes from (identical to :query @function-info), `add <path>` to mount another database/source, `download` to fetch the full-history database.">sig</span>**) |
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
Query: linter (6 ms)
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
{"type":"response-file-analysis","format":"json","id":"1","results":{"parse":{"files":[{"parsed":"[1,1,1,6,7,0,\"expr\",false,\"x <- 1\"],[1,1,1,1,1,3,\"SYMBOL\",true,\"x\"],[1,1,1,1,3,7,\"expr\",false,\"x\"],[1,3,1,4,2,7,\"LEFT_ASSIGN\",true,\"<-\"],[1,6,1,6,4,5,\"NUM_CONST\",true,\"1\"],[1,6,1,6,5,7,\"expr\",false,\"1\"],[2,1,2,5,16,0,\"expr\",false,\"x + 1\"],[2,1,2,1,10,12,\"SYMBOL\",true,\"x\"],[2,1,2,1,12,16,\"expr\",false,\"x\"],[2,3,2,3,11,16,\"'+'\",true,\"+\"],[2,5,2,5,13,14,\"NUM_CONST\",true,\"1\"],[2,5,2,5,14,16,\"expr\",false,\"1\"]","filePath":"/tmp/tmp-688562-KN0CTlONhlnu-.R"}],".meta":{}},"normalize":{"ast":{"type":"RProject","files":[{"root":{"type":"RExpressionList","children":[{"type":"RBinaryOp","location":[1,3,1,4],"lhs":{"type":"RSymbol","location":[1,1,1,1],"content":"x","lexeme":"x","info":{"fullRange":[1,1,1,1],"adToks":[],"id":0,"parent":2,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-688562-KN0CTlONhlnu-.R"}},"rhs":{"location":[1,6,1,6],"lexeme":"1","info":{"fullRange":[1,6,1,6],"adToks":[],"id":1,"parent":2,"role":"bin-r","index":1,"nest":0,"file":"/tmp/tmp-688562-KN0CTlONhlnu-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,1,1,6],"adToks":[],"id":2,"parent":6,"nest":0,"file":"/tmp/tmp-688562-KN0CTlONhlnu-.R","index":0,"role":"el-c"}},{"type":"RBinaryOp","location":[2,3,2,3],"lhs":{"type":"RSymbol","location":[2,1,2,1],"content":"x","lexeme":"x","info":{"fullRange":[2,1,2,1],"adToks":[],"id":3,"parent":5,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-688562-KN0CTlONhlnu-.R"}},"rhs":{"location":[2,5,2,5],"lexeme":"1","info":{"fullRange":[2,5,2,5],"adToks":[],"id":4,"parent":5,"role":"bin-r","index":1,"nest":0,"file":"/tmp/tmp-688562-KN0CTlONhlnu-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"operator":"+","lexeme":"+","info":{"fullRange":[2,1,2,5],"adToks":[],"id":5,"parent":6,"nest":0,"file":"/tmp/tmp-688562-KN0CTlONhlnu-.R","index":1,"role":"el-c"}}],"info":{"adToks":[],"id":6,"nest":0,"file":"/tmp/tmp-688562-KN0CTlONhlnu-.R","role":"root","index":0}},"filePath":"/tmp/tmp-688562-KN0CTlONhlnu-.R"}],"info":{"id":7}},".meta":{}},"dataflow":{"unknownReferences":[],"in":[{"nodeId":2,"name":"<-","type":2},{"nodeId":5,"name":"+","type":2}],"out":[{"nodeId":0,"name":"x","type":4,"definedAt":2,"value":[1]}],"environment":{"level":0,"current":{"id":1613,"parent":"<BuiltInEnvironment>","memory":[["x",[{"nodeId":0,"name":"x","type":4,"definedAt":2,"value":[1]}]],["#sink:output",[{"nodeId":5,"name":"#sink:output","type":4,"definedAt":5,"cds":[]}]]],"globalEnv":true}},"graph":{"rootVertices":[1,0,2,3,4,5],"vertexInformation":[[1,{"tag":"value","id":1}],[0,{"tag":"vdef","id":0,"source":[1]}],[2,{"tag":"fcall","id":2,"name":"<-","onlyBuiltin":true,"args":[{"nodeId":0,"type":32},{"nodeId":1,"type":32}],"origin":["builtin:assign"]}],[3,{"tag":"use","id":3}],[4,{"tag":"value","id":4}],[5,{"tag":"fcall","id":5,"name":"+","onlyBuiltin":true,"args":[{"nodeId":3,"type":32},{"nodeId":4,"type":32}],"origin":["builtin:d"]}]],"edgeInformation":[[2,[[1,{"types":65}],[0,{"types":72}],["built-in:<-",{"types":5}],[3,{"types":4096}]]],[1,[[0,{"types":4096}]]],[0,[[2,{"types":4098}],[1,{"types":2}]]],[5,[[3,{"types":65}],[4,{"types":65}],["built-in:+",{"types":5}]]],[3,[[0,{"types":1}],[4,{"types":4096}]]],[4,[[5,{"types":4096}]]]],"_unknownSideEffects":[],"_ambientAccess":[[5,{"reads":["#options","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}]]},"entryPoint":2,"cfgEntry":1,"exitPoints":[{"type":0,"nodeId":5}],"hooks":[],".meta":{}}}}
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
{"id":"1","type":"error","fatal":false,"reason":"Error while analyzing file sample.R: GuardError: unable to parse R code (see the log for more information) for request {\"request\":\"text\",\"content\":\"x <-\"}}\n Report a Bug: https://github.com/flowr-analysis/flowr/issues/new?body=%3C!%2D%2D%20Please%20describe%20your%20issue%20in%20more%20detail%20below!%20%2D%2D%3E%0A%0A%0A%3C!%2D%2D%20Automatically%20generated%20issue%20metadata%2C%20please%20do%20not%20edit%20or%20delete%20content%20below%20this%20line%20%2D%2D%3E%0A%2D%2D%2D%0A%0AflowR%20version%3A%202.17.23%0Anode%20version%3A%20v26.13.1%0Anode%20arch%3A%20x64%0Anode%20platform%3A%20linux%0Amessage%3A%20%60unable%20to%20parse%20R%20code%20%28see%20the%20log%20for%20more%20information%29%20for%20request%20%7B%22request%22%3A%22text%22%2C%22content%22%3A%22x%20%3C%2D%22%7D%7D%60%0Astack%20trace%3A%0A%60%60%60%0A%20%20%20%20at%20guard%20%28%3C%3E%2Fsrc%2Futil%2Fassert.ts%3A125%3A9%29%0A%20%20%20%20at%20guardRetrievedOutput%20%28%3C%3E%2Fsrc%2Fr%2Dbridge%2Fretriever.ts%3A137%3A7%29%0A%20%20%20%20at%20%2Fhome%2Fostwind%2Fgit%2Fphd%2Fflowr%2Dfield%2Fflowr%2F.scratch%2Fhunt%2D1222%2Fwt%2Dmerge%2Fsrc%2Fr%2Dbridge%2Fretriever.ts%3A106%3A4%0A%20%20%20%20at%20processTicksAndRejections%20%28node%3Ainternal%2Fprocess%2Ftask_queues%3A104%3A5%29%0A%20%20%20%20at%20async%20Object.parseRequests%20%5Bas%20processor%5D%20%28%3C%3E%2Fsrc%2Fr%2Dbridge%2Fparser.ts%3A112%3A19%29%0A%20%20%20%20at%20async%20PipelineExecutor.nextStep%20%28%3C%3E%2Fsrc%2Fcore%2Fpipeline%2Dexecutor.ts%3A189%3A25%29%0A%20%20%20%20at%20async%20FlowrAnalyzerCache.stepTapeUntil%20%28%3C%3E%2Fsrc%2Fproject%2Fcache%2Fflowr%2Danalyzer%2Dcache.ts%3A133%3A4%29%0A%60%60%60%0A%0A%2D%2D%2D%0A%09"}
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
{"type":"response-file-analysis","format":"json","id":"1","cfg":{"graph":{"roots":[0,1,2,6,5,7,8,12,11,13,14,15,16,17,18,19,23,25,27,29,30,31],"vtxInfos":[[0,[2,0]],[1,[2,1]],[2,[2,2]],[6,[2,6]],[5,[2,5]],[7,[1,7]],[8,[2,8]],[12,[2,12]],[11,[2,11]],[13,[1,13]],[14,[2,14]],[15,[1,15]],[16,[2,16]],[17,[2,17]],[18,[2,18]],[19,[2,19]],[23,[2,23]],[25,[1,25]],[27,[2,27]],[29,[1,29]],[30,[2,30]],[31,[1,31]]],"bbChildren":[],"edgeInfos":[[2,[[6,{"id":15,"when":true}],[12,{"id":15,"when":false}]]],[0,[[1,0]]],[1,[[2,0]]],[7,[[8,0]]],[6,[[5,0]]],[5,[[7,0]]],[8,[[15,0]]],[15,[[17,0]]],[13,[[14,0]]],[12,[[11,0]]],[11,[[13,0]]],[14,[[15,0]]],[19,[[16,0]]],[18,[[19,0]]],[17,[[18,0]]],[25,[[27,0]]],[23,[[25,0]]],[29,[[30,0]]],[27,[[29,0]]],[30,[[16,0]]],[16,[[31,{"id":31,"when":false}],[23,{"id":31,"when":true}]]]],"mayHaveBasicBlocks":false},"entryPoints":[0],"exitPoints":[31],"returns":[],"breaks":[],"nexts":[]},"results":{"parse":{"files":[{"parsed":"[1,1,1,42,38,0,\"expr\",false,\"if(unknown > 0) { x <- 2 } else { x <- 5 }\"],[1,1,1,2,1,38,\"IF\",true,\"if\"],[1,3,1,3,2,38,\"'('\",true,\"(\"],[1,4,1,14,9,38,\"expr\",false,\"unknown > 0\"],[1,4,1,10,3,5,\"SYMBOL\",true,\"unknown\"],[1,4,1,10,5,9,\"expr\",false,\"unknown\"],[1,12,1,12,4,9,\"GT\",true,\">\"],[1,14,1,14,6,7,\"NUM_CONST\",true,\"0\"],[1,14,1,14,7,9,\"expr\",false,\"0\"],[1,15,1,15,8,38,\"')'\",true,\")\"],[1,17,1,26,22,38,\"expr\",false,\"{ x <- 2 }\"],[1,17,1,17,12,22,\"'{'\",true,\"{\"],[1,19,1,24,19,22,\"expr\",false,\"x <- 2\"],[1,19,1,19,13,15,\"SYMBOL\",true,\"x\"],[1,19,1,19,15,19,\"expr\",false,\"x\"],[1,21,1,22,14,19,\"LEFT_ASSIGN\",true,\"<-\"],[1,24,1,24,16,17,\"NUM_CONST\",true,\"2\"],[1,24,1,24,17,19,\"expr\",false,\"2\"],[1,26,1,26,18,22,\"'}'\",true,\"}\"],[1,28,1,31,23,38,\"ELSE\",true,\"else\"],[1,33,1,42,35,38,\"expr\",false,\"{ x <- 5 }\"],[1,33,1,33,25,35,\"'{'\",true,\"{\"],[1,35,1,40,32,35,\"expr\",false,\"x <- 5\"],[1,35,1,35,26,28,\"SYMBOL\",true,\"x\"],[1,35,1,35,28,32,\"expr\",false,\"x\"],[1,37,1,38,27,32,\"LEFT_ASSIGN\",true,\"<-\"],[1,40,1,40,29,30,\"NUM_CONST\",true,\"5\"],[1,40,1,40,30,32,\"expr\",false,\"5\"],[1,42,1,42,31,35,\"'}'\",true,\"}\"],[2,1,2,36,84,0,\"expr\",false,\"for(i in 1:x) { print(x); print(i) }\"],[2,1,2,3,41,84,\"FOR\",true,\"for\"],[2,4,2,13,53,84,\"forcond\",false,\"(i in 1:x)\"],[2,4,2,4,42,53,\"'('\",true,\"(\"],[2,5,2,5,43,53,\"SYMBOL\",true,\"i\"],[2,7,2,8,44,53,\"IN\",true,\"in\"],[2,10,2,12,51,53,\"expr\",false,\"1:x\"],[2,10,2,10,45,46,\"NUM_CONST\",true,\"1\"],[2,10,2,10,46,51,\"expr\",false,\"1\"],[2,11,2,11,47,51,\"':'\",true,\":\"],[2,12,2,12,48,50,\"SYMBOL\",true,\"x\"],[2,12,2,12,50,51,\"expr\",false,\"x\"],[2,13,2,13,49,53,\"')'\",true,\")\"],[2,15,2,36,81,84,\"expr\",false,\"{ print(x); print(i) }\"],[2,15,2,15,54,81,\"'{'\",true,\"{\"],[2,17,2,24,64,81,\"expr\",false,\"print(x)\"],[2,17,2,21,55,57,\"SYMBOL_FUNCTION_CALL\",true,\"print\"],[2,17,2,21,57,64,\"expr\",false,\"print\"],[2,22,2,22,56,64,\"'('\",true,\"(\"],[2,23,2,23,58,60,\"SYMBOL\",true,\"x\"],[2,23,2,23,60,64,\"expr\",false,\"x\"],[2,24,2,24,59,64,\"')'\",true,\")\"],[2,25,2,25,65,81,\"';'\",true,\";\"],[2,27,2,34,77,81,\"expr\",false,\"print(i)\"],[2,27,2,31,68,70,\"SYMBOL_FUNCTION_CALL\",true,\"print\"],[2,27,2,31,70,77,\"expr\",false,\"print\"],[2,32,2,32,69,77,\"'('\",true,\"(\"],[2,33,2,33,71,73,\"SYMBOL\",true,\"i\"],[2,33,2,33,73,77,\"expr\",false,\"i\"],[2,34,2,34,72,77,\"')'\",true,\")\"],[2,36,2,36,78,81,\"'}'\",true,\"}\"]","filePath":"/tmp/tmp-688562-8lj3aEach0MF-.R"}],".meta":{}},"normalize":{"ast":{"type":"RProject","files":[{"root":{"type":"RExpressionList","children":[{"type":"RIfThenElse","condition":{"type":"RBinaryOp","location":[1,12,1,12],"lhs":{"type":"RSymbol","location":[1,4,1,10],"content":"unknown","lexeme":"unknown","info":{"fullRange":[1,4,1,10],"adToks":[],"id":0,"parent":2,"role":"bin-l","index":0,"nest":1,"file":"/tmp/tmp-688562-8lj3aEach0MF-.R"}},"rhs":{"location":[1,14,1,14],"lexeme":"0","info":{"fullRange":[1,14,1,14],"adToks":[],"id":1,"parent":2,"role":"bin-r","index":1,"nest":1,"file":"/tmp/tmp-688562-8lj3aEach0MF-.R"},"type":"RNumber","content":{"num":0,"complexNumber":false,"markedAsInt":false}},"operator":">","lexeme":">","info":{"fullRange":[1,4,1,14],"adToks":[],"id":2,"parent":15,"nest":1,"file":"/tmp/tmp-688562-8lj3aEach0MF-.R","role":"if-c"}},"then":{"type":"RExpressionList","children":[{"type":"RBinaryOp","location":[1,21,1,22],"lhs":{"type":"RSymbol","location":[1,19,1,19],"content":"x","lexeme":"x","info":{"fullRange":[1,19,1,19],"adToks":[],"id":5,"parent":7,"role":"bin-l","index":0,"nest":1,"file":"/tmp/tmp-688562-8lj3aEach0MF-.R"}},"rhs":{"location":[1,24,1,24],"lexeme":"2","info":{"fullRange":[1,24,1,24],"adToks":[],"id":6,"parent":7,"role":"bin-r","index":1,"nest":1,"file":"/tmp/tmp-688562-8lj3aEach0MF-.R"},"type":"RNumber","content":{"num":2,"complexNumber":false,"markedAsInt":false}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,19,1,24],"adToks":[],"id":7,"parent":8,"nest":1,"file":"/tmp/tmp-688562-8lj3aEach0MF-.R","index":0,"role":"el-c"}}],"grouping":[{"type":"RSymbol","location":[1,17,1,17],"content":"{","lexeme":"{","info":{"fullRange":[1,17,1,26],"adToks":[],"id":3,"parent":8,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-688562-8lj3aEach0MF-.R"}},{"type":"RSymbol","location":[1,26,1,26],"content":"}","lexeme":"}","info":{"fullRange":[1,17,1,26],"adToks":[],"id":4,"parent":8,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-688562-8lj3aEach0MF-.R"}}],"info":{"adToks":[],"id":8,"parent":15,"nest":1,"file":"/tmp/tmp-688562-8lj3aEach0MF-.R","index":1,"role":"if-then"}},"location":[1,1,1,2],"lexeme":"if","info":{"fullRange":[1,1,1,42],"adToks":[],"id":15,"parent":32,"nest":1,"file":"/tmp/tmp-688562-8lj3aEach0MF-.R","index":0,"role":"el-c"},"otherwise":{"type":"RExpressionList","children":[{"type":"RBinaryOp","location":[1,37,1,38],"lhs":{"type":"RSymbol","location":[1,35,1,35],"content":"x","lexeme":"x","info":{"fullRange":[1,35,1,35],"adToks":[],"id":11,"parent":13,"role":"bin-l","index":0,"nest":1,"file":"/tmp/tmp-688562-8lj3aEach0MF-.R"}},"rhs":{"location":[1,40,1,40],"lexeme":"5","info":{"fullRange":[1,40,1,40],"adToks":[],"id":12,"parent":13,"role":"bin-r","index":1,"nest":1,"file":"/tmp/tmp-688562-8lj3aEach0MF-.R"},"type":"RNumber","content":{"num":5,"complexNumber":false,"markedAsInt":false}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,35,1,40],"adToks":[],"id":13,"parent":14,"nest":1,"file":"/tmp/tmp-688562-8lj3aEach0MF-.R","index":0,"role":"el-c"}}],"grouping":[{"type":"RSymbol","location":[1,33,1,33],"content":"{","lexeme":"{","info":{"fullRange":[1,33,1,42],"adToks":[],"id":9,"parent":14,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-688562-8lj3aEach0MF-.R"}},{"type":"RSymbol","location":[1,42,1,42],"content":"}","lexeme":"}","info":{"fullRange":[1,33,1,42],"adToks":[],"id":10,"parent":14,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-688562-8lj3aEach0MF-.R"}}],"info":{"adToks":[],"id":14,"parent":15,"nest":1,"file":"/tmp/tmp-688562-8lj3aEach0MF-.R","index":2,"role":"if-other"}}},{"type":"RForLoop","variable":{"type":"RSymbol","location":[2,5,2,5],"content":"i","lexeme":"i","info":{"adToks":[],"id":16,"parent":31,"role":"for-var","index":0,"nest":1,"file":"/tmp/tmp-688562-8lj3aEach0MF-.R"}},"vector":{"type":"RBinaryOp","location":[2,11,2,11],"lhs":{"location":[2,10,2,10],"lexeme":"1","info":{"fullRange":[2,10,2,10],"adToks":[],"id":17,"parent":19,"role":"bin-l","index":0,"nest":1,"file":"/tmp/tmp-688562-8lj3aEach0MF-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"rhs":{"type":"RSymbol","location":[2,12,2,12],"content":"x","lexeme":"x","info":{"fullRange":[2,12,2,12],"adToks":[],"id":18,"parent":19,"role":"bin-r","index":1,"nest":1,"file":"/tmp/tmp-688562-8lj3aEach0MF-.R"}},"operator":":","lexeme":":","info":{"fullRange":[2,10,2,12],"adToks":[],"id":19,"parent":31,"nest":1,"file":"/tmp/tmp-688562-8lj3aEach0MF-.R","index":1,"role":"for-vec"}},"body":{"type":"RExpressionList","children":[{"type":"RFunctionCall","named":true,"location":[2,17,2,21],"lexeme":"print","functionName":{"type":"RSymbol","location":[2,17,2,21],"content":"print","lexeme":"print","info":{"fullRange":[2,17,2,24],"adToks":[],"id":22,"parent":25,"role":"call-name","index":0,"nest":1,"file":"/tmp/tmp-688562-8lj3aEach0MF-.R"}},"arguments":[{"type":"RArgument","location":[2,23,2,23],"lexeme":"x","value":{"type":"RSymbol","location":[2,23,2,23],"content":"x","lexeme":"x","info":{"fullRange":[2,23,2,23],"adToks":[],"id":23,"parent":24,"role":"arg-v","index":0,"nest":1,"file":"/tmp/tmp-688562-8lj3aEach0MF-.R"}},"info":{"fullRange":[2,23,2,23],"adToks":[],"id":24,"parent":25,"nest":1,"file":"/tmp/tmp-688562-8lj3aEach0MF-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[2,17,2,24],"adToks":[],"id":25,"parent":30,"nest":1,"file":"/tmp/tmp-688562-8lj3aEach0MF-.R","index":0,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[2,27,2,31],"lexeme":"print","functionName":{"type":"RSymbol","location":[2,27,2,31],"content":"print","lexeme":"print","info":{"fullRange":[2,27,2,34],"adToks":[],"id":26,"parent":29,"role":"call-name","index":0,"nest":1,"file":"/tmp/tmp-688562-8lj3aEach0MF-.R"}},"arguments":[{"type":"RArgument","location":[2,33,2,33],"lexeme":"i","value":{"type":"RSymbol","location":[2,33,2,33],"content":"i","lexeme":"i","info":{"fullRange":[2,33,2,33],"adToks":[],"id":27,"parent":28,"role":"arg-v","index":0,"nest":1,"file":"/tmp/tmp-688562-8lj3aEach0MF-.R"}},"info":{"fullRange":[2,33,2,33],"adToks":[],"id":28,"parent":29,"nest":1,"file":"/tmp/tmp-688562-8lj3aEach0MF-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[2,27,2,34],"adToks":[],"id":29,"parent":30,"nest":1,"file":"/tmp/tmp-688562-8lj3aEach0MF-.R","index":1,"role":"el-c"}}],"grouping":[{"type":"RSymbol","location":[2,15,2,15],"content":"{","lexeme":"{","info":{"fullRange":[2,15,2,36],"adToks":[],"id":20,"parent":30,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-688562-8lj3aEach0MF-.R"}},{"type":"RSymbol","location":[2,36,2,36],"content":"}","lexeme":"}","info":{"fullRange":[2,15,2,36],"adToks":[],"id":21,"parent":30,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-688562-8lj3aEach0MF-.R"}}],"info":{"adToks":[],"id":30,"parent":31,"nest":1,"file":"/tmp/tmp-688562-8lj3aEach0MF-.R","index":2,"role":"for-b"}},"lexeme":"for","info":{"fullRange":[2,1,2,36],"adToks":[],"id":31,"parent":32,"nest":1,"file":"/tmp/tmp-688562-8lj3aEach0MF-.R","index":1,"role":"el-c"},"location":[2,1,2,3]}],"info":{"adToks":[],"id":32,"nest":0,"file":"/tmp/tmp-688562-8lj3aEach0MF-.R","role":"root","index":0}},"filePath":"/tmp/tmp-688562-8lj3aEach0MF-.R"}],"info":{"id":33}},".meta":{}},"dataflow":{"unknownReferences":[],"in":[{"nodeId":15,"name":"if","type":2},{"nodeId":0,"name":"unknown","type":1024},{"nodeId":2,"name":">","type":2},{"nodeId":7,"name":"<-","cds":[{"id":15,"when":true}],"type":2},{"nodeId":13,"name":"<-","cds":[{"id":15,"when":false}],"type":2},{"nodeId":8,"name":"{","cds":[{"id":15,"when":true}],"type":2},{"nodeId":14,"name":"{","cds":[{"id":15,"when":false}],"type":2},{"nodeId":31,"name":"for","type":2},{"nodeId":19,"name":":","type":2},{"nodeId":25,"name":"print","type":2},{"nodeId":29,"name":"print","type":2}],"out":[{"nodeId":5,"name":"x","type":4,"definedAt":7,"cds":[{"id":15,"when":true}],"value":[6]},{"nodeId":11,"name":"x","type":4,"definedAt":13,"cds":[{"id":15,"when":false}],"value":[12]},{"nodeId":16,"name":"i","type":1}],"environment":{"level":0,"current":{"id":1643,"parent":"<BuiltInEnvironment>","memory":[["x",[{"nodeId":5,"name":"x","type":4,"definedAt":7,"cds":[{"id":15,"when":true}],"value":[6]},{"nodeId":11,"name":"x","type":4,"definedAt":13,"cds":[{"id":15,"when":false}],"value":[12]}]],["#sink:output",[{"nodeId":15,"name":"#sink:output","type":4,"definedAt":15,"cds":[]},{"nodeId":25,"name":"#sink:output","type":4,"definedAt":25,"cds":[]},{"nodeId":29,"name":"#sink:output","type":4,"definedAt":29,"cds":[]}]],["i",[{"nodeId":16,"name":"i","type":1,"definedAt":31,"value":[19],"iterated":true}]]],"globalEnv":true}},"graph":{"rootVertices":[0,1,2,6,5,7,8,12,11,13,14,15,16,17,18,19,23,25,27,29,30,31],"vertexInformation":[[0,{"tag":"use","id":0}],[1,{"tag":"value","id":1}],[2,{"tag":"fcall","id":2,"name":">","onlyBuiltin":true,"args":[{"nodeId":0,"type":32},{"nodeId":1,"type":32}],"origin":["builtin:d"]}],[6,{"tag":"value","id":6}],[5,{"tag":"vdef","id":5,"cds":[{"id":15,"when":true}],"source":[6]}],[7,{"tag":"fcall","id":7,"name":"<-","onlyBuiltin":true,"cds":[{"id":15,"when":true}],"args":[{"nodeId":5,"type":32},{"nodeId":6,"type":32}],"origin":["builtin:assign"]}],[8,{"tag":"fcall","id":8,"name":"{","onlyBuiltin":true,"cds":[{"id":15,"when":true}],"args":[{"nodeId":7,"type":32}],"origin":["builtin:el"]}],[12,{"tag":"value","id":12}],[11,{"tag":"vdef","id":11,"cds":[{"id":15,"when":false}],"source":[12]}],[13,{"tag":"fcall","id":13,"name":"<-","onlyBuiltin":true,"cds":[{"id":15,"when":false}],"args":[{"nodeId":11,"type":32},{"nodeId":12,"type":32}],"origin":["builtin:assign"]}],[14,{"tag":"fcall","id":14,"name":"{","onlyBuiltin":true,"cds":[{"id":15,"when":false}],"args":[{"nodeId":13,"type":32}],"origin":["builtin:el"]}],[15,{"tag":"fcall","id":15,"name":"if","onlyBuiltin":true,"args":[{"nodeId":2,"type":32},{"nodeId":8,"type":32},{"nodeId":14,"type":32}],"origin":["builtin:ite"]}],[16,{"tag":"vdef","id":16,"source":[19]}],[17,{"tag":"value","id":17}],[18,{"tag":"use","id":18}],[19,{"tag":"fcall","id":19,"name":":","onlyBuiltin":true,"args":[{"nodeId":17,"type":32},{"nodeId":18,"type":32}],"origin":["builtin:d"]}],[23,{"tag":"use","id":23,"cds":[{"id":31,"when":true}]}],[25,{"tag":"fcall","id":25,"name":"print","onlyBuiltin":true,"cds":[{"id":31,"when":true}],"args":[{"nodeId":23,"type":32}],"origin":["builtin:d"]}],[27,{"tag":"use","id":27,"cds":[{"id":31,"when":true}]}],[29,{"tag":"fcall","id":29,"name":"print","onlyBuiltin":true,"cds":[{"id":31,"when":true}],"args":[{"nodeId":27,"type":32}],"origin":["builtin:d"]}],[30,{"tag":"fcall","id":30,"name":"{","onlyBuiltin":true,"cds":[{"id":31,"when":true}],"args":[{"nodeId":25,"type":32},{"nodeId":29,"type":32}],"origin":["builtin:el"]}],[31,{"tag":"fcall","id":31,"name":"for","onlyBuiltin":true,"args":[{"nodeId":16,"type":32},{"nodeId":19,"type":32},{"nodeId":30,"type":32}],"origin":["builtin:fl"]}]],"edgeInformation":[[2,[[0,{"types":65}],[1,{"types":65}],[6,{"types":8192,"cd":{"id":15,"when":true}}],[12,{"types":8192,"cd":{"id":15,"when":false}}],["built-in:>",{"types":5}]]],[0,[[1,{"types":4096}]]],[1,[[2,{"types":4096}]]],[7,[[6,{"types":65}],[5,{"types":72}],["built-in:<-",{"types":5}],[8,{"types":4096}]]],[6,[[5,{"types":4096}]]],[5,[[7,{"types":4098}],[6,{"types":2}]]],[8,[[7,{"types":72}],["built-in:{",{"types":5}],[15,{"types":4096}]]],[15,[[8,{"types":72}],[14,{"types":72}],[2,{"types":65}],["built-in:if",{"types":5}],[17,{"types":4096}]]],[13,[[12,{"types":65}],[11,{"types":72}],["built-in:<-",{"types":5}],[14,{"types":4096}]]],[12,[[11,{"types":4096}]]],[11,[[13,{"types":4098}],[12,{"types":2}]]],[14,[[13,{"types":72}],["built-in:{",{"types":5}],[15,{"types":4096}]]],[19,[[17,{"types":65}],[18,{"types":65}],[16,{"types":4096}],["built-in::",{"types":5}]]],[18,[[5,{"types":1}],[11,{"types":1}],[19,{"types":4096}]]],[17,[[18,{"types":4096}]]],[25,[[23,{"types":73}],["built-in:print",{"types":5}],[27,{"types":4096}]]],[23,[[5,{"types":1}],[11,{"types":1}],[25,{"types":4096}]]],[29,[[27,{"types":73}],["built-in:print",{"types":5}],[30,{"types":4096}]]],[27,[[16,{"types":1}],[29,{"types":4096}]]],[30,[[25,{"types":64}],[29,{"types":72}],["built-in:{",{"types":5}],[16,{"types":4096}]]],[16,[[19,{"types":2}],[31,{"types":8194,"cd":{"id":31,"when":false}}],[23,{"types":8192,"cd":{"id":31,"when":true}}]]],[31,[[16,{"types":64}],[19,{"types":65}],[30,{"types":320}],["built-in:for",{"types":5}]]]],"_unknownSideEffects":[],"_ambientAccess":[[15,{"reads":["#options","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}],[25,{"reads":["#option:digits","#option:width","#option:max.print","#option:digits.secs","#option:useFancyQuotes","#option:scipen","#option:OutDec","#option:*","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}],[29,{"reads":["#options","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}]]},"entryPoint":15,"cfgEntry":0,"exitPoints":[{"type":0,"nodeId":31}],"hooks":[],".meta":{}}}}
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
{"type":"response-file-analysis","format":"compact","id":"1","cfg":"ᯡ࡙䂼ࢀܠ墠⹰ₛ⨢灓䤦栱䀭&℡ᤨ೨‶™堥樲Wؠ㰤䠧〬檧ᅎŢ尵礻ᬅᜲ╌⋈夥峴獊嗳䧊彬⢳ʰfጡ䊐Ōlဢ䲙獑җ㘱瞠傱▊祵ᄨ咸䕍ᖳ䮦嗵㢔ᤉ㛎άᜀג䀢㰠ተ噧0䨫րٔᓺ僪ö⅞ᐭ䬱怫熆㢀⃒*呋བ༲⻱拐挗笧䉬ᙇؠᗢϧ玑ᥙℋ⹌ṧܴ眱䋴  ","results":"ᯡࠣ䄬Ԁ朥ᢠ⹰ڀ■㚑䤦檲ⲐŒ≎ĸó⻀ᬵǸ吠拀ຨ㠠禥Ꮚᐰᨀ㢦瀠‣怫₱⧠ᝪ劭᫺⨡䲂ƴŔƄ¤ȄȠ峀˙憮牲凃㮓✾㸢䉧溔㤦⫋㗈L⨠ጳ౬怪ဣࠠ吡稠䄽ຠበเβ嫹籡㉮唦㴵᱀૦ᗨˈ඲â፼仂⃎晀吮㥳䰚呕睎⽟аⱊᔁ甥⏈兕ਦᬧ䲛敔Ⲱͳ敫玱畖Դ㎿Ⲏ㔊瀍吮❔ٕ垤柺㹃㻲䒦椾†犍倅㦩嬻䛈声←厯⩔ⵖ䏁᭸崹䰸㥍憅䱩玭፿ᯄ偬ₔଠH₶\"晠ȉᘠ᛬φᥒᴠă㋊㨤⍀Ü8東栠楚ᙃㅠgਦ‡栠┰+癰䄒絎Ӑ⁨⠲捣榈.性᥀琵╵₡䚠Ừ߇҈⽁٠䀰ల援䂶3昣㩠䖉ᔣ娠⭘ၽ瓺┌༪Ʀ眏㷿瘦摥㙆ᮀご໼㖸桏⢸ᙳᢂਧ̺৿⁔๊䘳㨧璸恂⌧㘪ᓜ竘䌤橰嵱䉲㡴滑䴈缚․㏔ㄍ枛忭灎ഽⰷ玶ᖅἳ孜ᰫ⭃㡤䧅ϔ絈ඣâᔰ᧍浰崊䐸䑩渜椗ݵ僄∭䜣₍撡∰عげ൘䴹མ洳Ⱡ硄ရඌʻ罘歨᥆⦦央◨礡ⱉ䔩╊攥ⳉⴻ┠䜿⇹㬣ⳙ笪佡ޝ梚ူŠ侃⚘⽋掙潳ℙᤞ䴚得樛㽿浠ê沈匰ᘥͨᲈ摈ק愃梣┄ᱹ罸榡Ά▤妖⧫㥞⑈䖑⥈教Ⓤ唻⚻歼䎀杘ۄ洭杅ėⲊ峄ൄ㝦▣㠷ᜅ哤ଓ氰ԉ₞≢券঱擄Դ⢰ފ͈Ũᵒୁ瞎Μ嬧㤓漊⾋殛漵滀䒻⌙弯枢─ᎊ࠿ტ洴ᢧ甐ụೃᎥ䴜ᦅࢻᩧ泲准竰᝙͘Ơ摡⫋⶝⹛墦擹‶書浺ᓚ筼ؒ๭ћ⣑溺㛩捙朥杤筜暕様糽濖壀沚䪾ᅵ礊塅ỻ䛘᫑ᳵ筶墣㐹ᐄ橙忴䂅ᴧ咤ះ㫽ᚤಬᣩ۳ឤⳢᶄ䣛ṧ⵰ᆖ䀣彥ຨ⣐壢囤㣎᠖倠い὚㑒䓆兆惿渲憴墣懥ᄥ₯ሡ惔㷄笔㺤۬ឮ焓ၥⴂᮅ䢧᭹⼀昷➗ቹ弁㨡級‶㳛ⰴ碝㢎⋭䎊挘屢ጄ効匒㦷岼儴䂍䁵૒ဎ缒园⪮㰬ᚎ㘮禶忭႘ㇷ׎叆僞墅ᘌᾮ嗑屮㗉問ഹ嗆⤙噢ᜅ嫗㽒吊ᬑ᜽◿抽旌㢮ی狎䛂㇎✅⩾ᇄ挺ం狣勘湩⤼㲅䂁偭嘑剭㗕∼紿撢ᢔ始㕽⪺ള⺉羔屠⤨ʠ㬠༃璌㇏昍㨜㔵ᰢ䇼喈ᘃ⑚⪋㷏͒。έТ㌲凶㝡ࢋ⮈皧綟Ḹsᬧ࠮ƅ烪ᬢ䴘Ģ偖㖀㰉ळ䥀⃗䆔٢តቖ䀠滢ހ⮱₰⫒䡺Ʀ㇂樳ㄠⰪ↫⭕ʪ⦄䕒䀺禉ᴢ咆ȶḸ滓ⵘ㘳Ō᥊扑劰刦⊈勴穠璞䞡㠤 ࿢ヰ㜥㒤⇒වႳ⁪ᷮᆲፀ⚱Ô㋻㢺?⠢㭴䊠卣©₁ẹ注ᡠ您̆ȕ悕൱嘤ࡑ⤣汒ᄴᵱ硆⪮㋤桖␶卣ヰౡ⎴Ô㷲⭅䅪㇃⒰഼傢怠৩㑶乭免粀ؠᵎ∠劰䢬T捨䃤ૅ㪦棐⼢㑱፮⟀ₕ✞㠫縰⃳ᘢ掺⭥唨✧ຨ洳䁑ဤㅤ᪱♔㏦ㄣ恷䯀㶯P挠墷₥ᵄ繍⋘Ꭺ⨥ÐᕡӘ¨পࢷᶓ檩ቲ⽇緛傘幫䁮ᐌ䓧ò䅃ᖯጏᕦ繴媮㡏䩓㞒㐢嬀ᑸ搨娅ϒ䵌ᜨε炨⩥⃆A↫惑઀ਵ磊印揑昨Ȧ癏㑊⴪倶੄ᨡታٸҤ塛₰敌氲؍好䭅墡ୄɸ⦇㼥༡䫠ؔἝ․ઋķ墲ᘙ㘂ቛⅠ㈨ᘆ渢౫䄎⛲⤼狄欒拂⹵ἶ唺墉⭪䅠ܶ¹ ⼣囊立瘶ૌ卩Ἂ仪㺧⮎◵㩶ƺ៊婒⦪ੵ┰ዄ孁梽᪑ぃᕠ㙳稼ёⅱⓂ婙拆歠怆Ŭ咚㇅˔࿔ᄰ喰嚊ǝ䕕㫶ㆁ៪ខ⬍⸌嵴␦冠䛝槫⥴䥭偺疊媪ᔠ㽷啀໻᷊䱝㊛墴䍚掷ᔪȽဧ㖵䞴珃ᕽ㵥·坲㟍ܬ再罷涻弋䇗㭣㲹㔵♲傄檸°戡旅兀交⭉බ⤼h㜊刾⥠ṽᲱ䴸䒰⪀ᡶ㎜䘴ഫ峐ⲵ糼ե彊⛘䫕ẵ慮㞖光⋔⾼硼䍘垪碞孋⵲⽤㔦൉䡚⢅♺狻䛪᳋䪖䞵㊯墡窋㻑⪣᳷ϲ傧䗎嬵㓶筦発囉曟⽙ㇸ㖙ᦧ䓅⮯Ɱ殒畻ݴ㬕瀍ⷵᷛ彛㻐竄獮佮瘤؏ጋ沭䩓ථ䄡燋節ᥖ厂撑䐼₌氙⥴ו梦惔宭㢬䔟㕙囊ᇁᢍ漿䖲㛺㊏杢狖ᓠ眥䒿槈复㲳練䍛毇櫔䦔垑⢉䨏◾䘔緹఑㗆柄杨泬怭疩縌㺩ڝ基ⰿ嘛榏稠栭߈ྡ栊曈ᬭᱲ䅼㞁擦↋䘠⇈Μ䶅燯ᤙ潖䆒㵧梐❁㬮ᮞᗩ䄸ℰ壍ችⰁ庆ᒟᣈ溭儂㝒紿㋮⻺㽢揾濫沌ٓ㿎⃸洑庋燏ᠳɻଡ㬊䆂ᜯ㒗䞌佁屽ত平㳞卵具䚏㬔糚䞁䴵甪᷋淋ୖ㭶㜺৞晀Ք廿⺭尠䬏塻奴密沸ㆀ瘴稿ǲ甍硾㛴㥫৿箬纊䄆媷⒕㧺⾉嬉悥淫啟㖹ギ䚋殔緱ؙⷫ稊搒Ήߴ緩䌚澍域㭮㫽刡咁瘇ᾛ坘᭖個り丫⹵䅪汽汎渄᳻瑿寸嫇҃݁焍䎖᷵畋᷵嫛㩗ሬ㞖Y䞙ⶭ压溑䃼縗ᾣ忔䐞㓯ƀ⺲糙┘᱓侈栞㰽瀷ࠌ┋㌃ี碗ጒ岃榾ᶼ㵛棿䲇䶇㚑ᨼ璽弙ṳ䞻寺㢡㋻瞥瓇ⴟ߹筟壌瀊瑺省簇刑杳箿㐒㭊晼ᘂ璷哝⺭级䒟ᝅ㊯䰂彥猿縚居䍺毶⦋矵┍ゎ櫋噭毜Ꮷ汳僽⦱屯ઓ㐠թᮉ妼亍㜏捔砣唭企睌᧺ᔴ它¦榛侌㼎佼᡿䔌搩⌰竱䖴ሄ挧壧娌爆❿笗䕝இ筧㢯䘼䰊洹竅彝䊃₶㮏冱匂竷䴜嘀㵮㮐㋍栆⍬ԧ姜敦潢㥆墽຋殎禰Ⰼ縎¿᯳亜栵⵶ۀ㑍෋䍩篰㩭఺傠㣐⁼琴㶝ޓ䣌簍䭍礆哝䔠⭠椐⤝ଊݳ稨㻜ȉ൛檋䧍嬇㽝㢕娜䜍歗磙屵檭㝔௭応吻睈׍䞼䣆眽ߍ叽囬㱤ұ䌣ฅ䄀祛偱∇䃻堰㈌糋䨲ר␝搳筪Ѡ㞽樵侊礇塼䰿ጥ竰ⶢ檆⼧ך勝临梳砨⤼ḹ㽈歍ם㇃㍩ڗ䋃瀁㝄笆兣⨌僁秈㹌ᨺ䣂⮈␽䴰愎㭰㷂ᬷ惡䞸⑽氏ㄑ㠥ች氻弫䔬ㄝ妀ᢰ߼㕽夸ཀ孿埣㠋圧簋䴕܌㞀᫬ⱃΎ⚁妎Ṣ‣⑀֜䠄儶ą䝍乂ダ䣙᭄◽痋嬬䚈㻂欂ბ䔀㧤戊斂䟽哃㈄玘碢Ↄ儴僄◌㦽഼㣝؇僣甾墳۸➜䆥愝磋壍༼擓߃䴜⌿䓫ᡬ≢皅Ⴒ㬢㳼溈墪ӳ倍㺆撢稼㎳ᬶ୆欈ⳣⲵ哈㪇壝㪶ݵ簒⫢ጉ梮ۮ䷢䤋情㨒⻜碳䣋礘㧌㼹絟䔎䀲ℷᒾ硤☭炴壺䑛夲梁䓰寂ㄢ墱೼◜㜽㓏䣢䓽冬撴ℒ䙲㒢唰僅☶噂಴㔑ᥜ㪝✺棣┷免㛍攘㣜⁳▃⽧⚪㧳漱ᔑг婲㌹䳪䟬〝䨃⤅▟բڸݥ礂㬴ᐌⲵ砸㢓䘼㓩擔㷱ᘷ㤇Ӹ⫒㜿䭻⑜㻓㬸洗ݖ⯣ک礗◞䁂倏綀䛟俲搵罦℟孒†]ౄ紶㙖瘬䄆䍟朑ඬ剥恇ٟ䫸爧ㅆ㨈ะ䯄ॉ᧘६撛㥽ᤢ南྘獟妙䯈竄ᩐ㩆䡼䠷僒奊㝼䶆睎樝਴婚૩娑䪏㣥孊ㄽ亰桧敛䚝仇਴噌奃䤈夅㙂㥄⫢执ᡃ⦓䨂廥乘昶䫘嗆湆槕乧஧硐䕁埼渊ཌྷ榞औ搛繈ᆠ䵗ᕄᣌ㘡䴠簄壞䦰।䀷ᅯ礨ം刧剌敹ଢ䮅牞ᇩ伯⥅⏰䇌㙀垅晁⧔䱤瘴㥃ؓ串嬶杗֖ค䣆ў椭䲪烦ᓗᆂඏ㮄㯮䕷们匴扐㧋੐䂶烍乚䨪榅啟䕘⹳᥹્㻂⹼疧⹋凫䶪圇࿹爒⶘綴ཞ䡧䵲䨆繐ሇ䫲紷経৿炤縄4䩕柯㩋犣᮹箖ᥡ淟ᢡ⣪奬㍒᠎㛌冁Ꮞ挅哫㦙፜孁潌ㆂ厰坕罌㊀⪤兵㹋㒉⮊凡࣋ᅴ⮨儉ۍ㕭ⰼ墵䦯㞱ᶅᘅ橭癩殸嚕䈑֎⮴澵ᒪ嶞劎幹凮ᚉ叇ẉ櫌婷ᐐ埞㟋噳⮥ᔕ㣈兦崺沙囑畹牿搩翍榇糍根ೋ劐猶喅旊檊櫌垅࿈⚙沼唥᷉䆔㱜冹䏈Ε⎡偞Ϋ嶎勇ῑ稓嵤䪙ᏱБ榫檂宭Տ授䋈咵ᩉ╿欥奭憌斋ப宕Ë斘簪呉䦈䎡㉋ᙵ۩䍲狄務篌䦜尙ፅ䋌捰䏹哅້⦗揚娉廋᎖䫓ᏹ⏗ʂ੠੕᩠䵧擆欩͍䶈嫣ᴡ䚈妛屶吥孏⶗娲姭ᑮ㥩᎖嬥纏䅮䬰孭㽍䎛੹榥惊᭼ᩘ囙㫌㶃䎾塉埉⮛樻樕ඎ綔捲六ଊ͡婫⑙欍դ᫭唭ݩ䍸婭宍㥏守峤厶妋௔䯂坅例ઘ௜ᡭ⻎ᎀ㭩写犍殟叉墽収❷獬哕甊䍮泓囕⛳⭤૙呩⊮᝿᪾恍я䢅㩣ὕ㑈⾉䍍嘭ᦋ⍫㭽埱༎⭻㬑凕㴏掶实十耏╨笉娭܉垆劎巑〽熜穎宥狎⾙挽卵瘈捷㫑孅Ꭹ澜⭽ႝ羊ᾚ䯝ᧅ彪ྕ犦宙ᇋޚ⡊⎸᪳咨敄⦂嚶攱ᅚ✊砵瓜ƪ桒憷ㄹ䔺⻒羂䲪䁠Ŗᔧⴵ樆⢂⠆ᣑפ㻃䬵棪䶌⏒梷沠⤮⋠掳壉旇愒⮱岾哼㔒᭡㲴Ǚ漒奷䝫猁ᠣ࿮Đ䰹嗉⚈ᄓ筹厽Ἀ獶殩ᾡ㓭ᝠ樠㖣⬉ᄁ㊖ᕞ䒊䮕封垥格溂嬀㷝㨺筢❈劣Έ䪚߫决彊ý᷒廩刺來Ꮨ孝㍮擭嬥欁笌喔瑱幅⠾婬ڼṳ㲽ᓵ⳿忝ᰑ殠㩘㰚⸼幯ۊ῅㟪➞㉬帹簏䁦㮹嬳汎ㄛ稫巭⌍玛䮟噽儉祢ቺㅝ炊ჰ枾㤣月㶄査巙䘼唎箛孳ȉ武ۣ咥ᆉ⪘笚㑳䢍攓⬇嵍倽㴕樽営和糫宆㼍ஊ拠៺姵㘿忑穔埵渿ᾏݍ俣䤈䶼㮠ᵕ傺ᦝᬏ嚽䎼㾞౮㼓㎾悄ୟ崥ካ䆚❐㳳タᵮ❬ᾳ⮉敧枪㘓ⱺ潬柄垫᪼䪒⫰㡋へ㋨᭵ᩋ纾䚗✦㶕桺㞔᫭᪫䮫⾘村㧝█哢ݵ咣ᘼⴟ䉩剫意⬘⍏巓氍波殹㔳ࠋᥫ᭮㜝湸羖櫎㿫㒻╦坒㔓⍽垁⨱㡳捿֗暨嵓曊ヨ㜑拋吿唛垮屋䙹惮嚁㵝㡹ᙲ㛅㒫঍煹块洍෮嫦㙫ᖻݸ籿媶㻣⽭ⴉ៶㹫䶻烸ďᘫဤᘳ嘋ࡽⅤ✝㎕梺㽭䩿娥崏⭲⛟嶓緋羃⚥㤓ᅿ㴈܋墋䑸甃㘨娍祻桻㝷㙑⁽全ᚗ㌻⋺櫴ᙯ㙋㵿᭯⚱弻簺绥䉷婓୸拳㙺彣ҍ拹昶㘑⻺ዪ柿⛓㐍˧坻╛刊㌞晹䀙棨狸嫙㤅஽狯ᭃ㮓˹剾瞫㐛䯏ᄏ⛿㯋䭻䭼嚍㠓㭾瞇䎵㵥㪼癠皿㹧៻㓨ݯ㈛ᨋ孭ླ㒑橚⎝㚽卣竌唅睻䀓䡞⦋ڀ窙坽Ὠ㯛ḱ⇹༖㓁ᥕ᧑Ԍ㠗㤎䢿仠㟐瓛㢽㾛㝣で烹⓾樥㴻޼ᥨᭈ瑹፾缍ສ㪻䙙㜉੸睓孙曧ྡン箼ᜏว淋ϼ৪氕㓝兞圜⿠眓⥞儝๗娧汼睰⻊㛧ʊ㫺䪛㼧㻼∃瞰礱䵹彾杳怋噼ۮ࿅垧䓫ܒ❼剽቙㧴⻼筷皻଍㛾㈇墖嚗␜簓䳼⨖㛞啉消䗶侚珓Ⳉ䃭㞹墷Ꭺ因漈碻卸ǵ߱㍋⭹昜丬浗盺䇱ᮀ穷Ὧ盲ཡᥫ懸ࣾ亿ᅛ悺徔睟᝷呭㮥体喇惹׻「燷瀉峹⌎㣗㉛痯嘤硗㓞Ỹ倐㠇曼䷮ᰒ瓋搽朇༧巧坞⸁孫㲋塿଑ڜ粋㿹२昮癓恞日皸疛珙弅漯嶗℈樉້劧᧎竬癰杛㑫縑昡秫᧟枅济㤇⻘䏷―嶣ᇞ⋶漁珗⏘㈊ῑ嚗ಝ㗿㬆盋Ở䏡ủ忧ዋٖⷡ缫擞深♄耛䨻⌍ỵ罯㥜㏢俕罓敞ᘒ暎炧䵚ᵾ䪔紗湒䞌㬢㝫⍞㼟⺛⚇↜㘅侑⊡䂙廽佅硧ࣽ┗⹖㏧ᢟ球㨳㘇ʹ☛盒繗඘ン´琯嶝⬞㘭砭䤜䋩徭媷玜绡垵窏᜜叭ਖ焏⁚㰍ࠒ罇䃝璙੎稏桞㬑᝘㹷㾚୶枙稗炸௦ฺ疧翘⠐૥畿痻狦㾅睿禚攙–箏䥾寪㛦秡㓼㖙㻽穟㷯௽砆睏灻⇩㜂籿痛㟮牛糿〙拽᝾緭㕼䂞奙ࠊ瞶帯穀拯Ԝ垓⧦㽗⴯燜䨎䤋⏊ྦྷ偡ᥭℿ㑽ㄕ仵㾓ᴃ烿导┛⪇从繤㰏慩Ṝ䮓珫眫絯瞏䫾ᖚ紅㿋㫰ۿ悯㘌搯⭹羝㳓矧亡掚圂澩ṧ娟枿「䰬䧸¦沄璖䆾Ø℁矏婊㥯朧ⷼᖔ䗯╯ⴷ瞟哮䆚缄⁨庻箇⎇㊝碕⟡杮岟偟䁡娥᠄⟃ǟ筐᧿\"⤑ᷲąˋ琀㛞符คႋ♂Рᙀ滽庒⏰╓粛矗䐡㏺ࠁ恹⚈祠Ⴭぽ〭⡋澎汙砊夡䄘篤ᆸサ፴䔠⵨䳣⣩制䣺↱䱦㝲Ⲁ凟␽ᆤ䋃ቐ歀壴䨰䤠Ᏹ䄤㴰ᙤ天䒆᦬䦂ݢ噖沧桻మ≙۰Ꮁ笮克䚯႘澒᳣但⒯捗䠬焠售֘參篝㐫寒橏⸽挐偝὇᳃㠐㻞尦琇䆵໲ط惠牜氩忱ᄌ㑧煨⃎冪孉嚮ḯ守Ẑ亝Ԕ翵⽰䈫睟䖡ઘ渵➦Ⲡ㪠ខʢ⼒⡑⭅ᷲಿ䓎ⲥ䦏㮮䅜磵枠䬝疔ၝ㼳ɨ໿䋡悙ⰺ߆目㦼ᒟ᲌⠒㉪ჼേ厨㬞৚㘍炑ᇵ稆旧㩃㼪ᯨᄚ≾㈳䋖瀹礽ᖽᇣᩢ፯㾜ガ㱌ݠʒ瓧凶摧㸊䑽溵㡝汳⺽䈑勬Ὡ洔೸㜚Ȧ搏䑬✛ӕ梐位嘫ϫ㭨㸝眄ぁf䟮ႋ䈟立戀抢椑㱍涙⎏㛧屎堙ㄲ寐円礢᷿₂帗ɚ჊呅຤⬞塤‿Ѽ冨䐲櫇்ࠬ珹ýН࿀㩞䌤瘼៑准ݎ橪༝暫ቘ䝛ʈࠨ㇡筦桄ᯂṥ磚ᄐ獂砖⑓梽㶜ഄ㕱䫧怋ூ帢䕋攈撣ᄩ০₸䌄ॏ尡Ҥ放⫗ƥ㡊ἠ䪃㷒⁒䢴ɕഛಖ㖧榌㎥๻ֹ⯐晅䶓⡧⽃䏅痐㪡⹥⤲㎭ᇷՅ渰綃Ⱟ⍩䣒糘ງ䞡潥䌏㶢湖䑾ᱻྂ垭᭫匿簵㏌⼁⇤漷㟄㆝筦ᄘ沃Ꭽ无欹捦ᖇ傶Ц᜶䲒焹䖎ἇ༂ݒᩑ㬢揌煽嘑ᔘ棦侩爀禾᧸淂喬⯶墩ˎପ凑⟦攰䊘勁㪜ᰈ戜瀖惷碨䐟૰䋾䫸ܿ⊂窻㨍橘璽掩䅕烳嵹ග⤩擧⠊䊖⇫䜄ᤩ㑄澖恃瞝ϐ䳣勪ɦᐄ⑱শұᆈ祃✨噊䔍᎘䣍䉶悤ᬰ粛ǲ⛛戈叄們穃磟⍐䦫嘖歅䟠ʐ亀⒢ᜀ櫜↫ਜ਼ᝬ崉瞨⧩磤墷庼ƌ磁ᙷጂ᙮䆫ⓝ⏞痼⽑㱆र㢑㈍㢎晸䔲㼮繋ӿᎈ䨲↱ᥚᲶ皬䤨䗙Ἐ䰝ᱬ晘⃰扢ཌྷ忑寤䂶⇐爀❳椤捂剩啋惚叧牤㺑䕅኶䉪⥋䔧曘毽媯㷣㄃縕෤ヱ㵇猳䪉写⒣恴唢ݷṋ䔅匏ৌℾ㩆⪾Ვ⧐ᯚ᭄洂澯ㅃ擆勜䲏仩㋻粳㉹Ở⚳搠碲ᅫP㓋厾৚ㄩ磇Ⴐ岄槪❭ᆤ䎝ᜩ䟨惼጖࿢㒡寇ࢰ⢴幖ޱ῔攲╪䟸ᒧ⋢ෘ㐱⎪崷ѲⅠ曑᭗ගᶮᕐ瓇䲘乚⤂惤窴ઓ兖祓ᄸ彳ㄯ䡚⣘ኗᖪ㸂祇吳矌纒磭ᚠ䘣ὄⵗ⣃厝ご⸹症㊰㊎⦌䜾Ậ嗃Ṯ䍋᣼㉮两☉䰘Ჽ暐纄枡∐羔ཬ剆䴝洉䬊㏆繆²撥⨜䙚ቘ䐳ᳬ䥀洇ክ倆␹Մ㐻瞨奰摼᧌乃嬬䙫ᒤ㍖䱜⳱糅砂㢆㹉⑻ᷘ女磮㍐㢦ᐕ䪌⏺៧ᆶ抉妭➻᳴潂丯惱䲷͚䱆⩡匆窾ᒟ⥼撇᳤嚓䃫ുᓐ㍔ி佺円ⅎ䁦煘؜᳟⫹᥮ᡃ㓥㋖乶ⓑ巆掾ⱡ椥杶ᴀ倲杬㭒ᓧ捜প⇙犇夵碇煢桇៧⻒೯㕉沢㋕伳屑䗪搱ኂ稟╬涔䣲椪♐ⴅ⋔ધ宾櫙ẳٮ㇁是჌圜䫪᥄䢳፫௺㮖檇➳⊒㧛柼Ẽ匳厭⽘沼猕琐㹙樅ⶾ⺀䩅暩ᙼ划ᗯ⃊崐匮犴⻙栶Ⰻ㺇㜗撿ℬ稂ᷪ呿ხ恤㙈㫁暤⒌椴䜍ዺ൰窨䌫呉⍦䎟㳦暲E凚䓰䪔ᯂ↭୆᣹㉵䧬ⓑᡥ憧᲎琸或ᡬᰂ㲪ņ㱫掙䉎➑䦁垰素৆ȁ秅ᵌ皃㋭晓紐玧䲮㮉剧䞳ឱ⥯枃ᶨ檓潮෯磱嵀⹾㬙ӧ檿㩾㦨ᛟ‐澂ও孏⤧㉥फ़ⱉ嘉₷⫅祟ᨣ᎜岳廭ო➒૑䡿䐥ᵅ堏ᙥ䗿撯ᰜ䓝翭壔磬㎠⠩⿙慄㪸㹫ᦚ撴攢簭な穄洘ૉ䢑㮙潅ᰌ煿䧖搥ᶢ䪒ᕌ哂ࣼଽ矡⻅庄恵癳㧀摭᫼䣓⩯幫⢣કࣩ▉ᄄ㛦ພ煆䕸婜璓ᐨ佞拏拺⪑⋅Ѕ穾㪂禷╿ἲ瞪㸯㥏拉狪ⱎ⚙指瞺㩸▆窥Ჭᒂͯ㭅㳂ଲⲹ⟹ↇ኱Ⅰ㧝柁櫔峒䝒བྷው䰒⥶㋱੧籱嚙┬䞵ᆢ番䓬ㅓ抶∲⻮⊹๦爏㦒ᖯᔤ帟ཫ᜗⋓务䯹从㗹ఄ繺⚎ᖭ旿ከ太梫Ⓨ㋱淧ぺ㍩◇⤲奠稐撌墬憲磈ᓕೲ፵䱥⢵䄄兲禩昀ᘩⱬ岂幋獃䶖挩⫦ㄅå஺䅫敚曕ሴ䑫Ὁ坍沢ఀ伹㼶ሶ奲䦛ᗥ⟄儒疕ルᣈ⫍Яવ䤑㈄掷ㅩ◍ᝌ彬浂泬᫞磺䯑⺌㏹當湿恲ᗒ咲圂坫Ⴤჭ૊䫉⹭ゅ⢷㹾㕸斟᛽၌䷋⦭ⓞ櫮⬔睲➵䍙౿敦⥘➄届䒒Ị䝇㔏⮪⨡⿵䝶䁰㖎喉暦圈嗪櫏ㇷ挈檅⬥␞剶導█▴堔僊樒㽫惆ᢦ⮛ⳕ⟺ᙵᔶ敪刖嚢叨友濫Ⳝ拺歌⿍㫥䊵᭱䙫㔧᠚嶌畋䇉哖⭱䮸炉ⷑ⣴ၴᵶ痨 埊寲埌盄⒪⪐⣭㛙㯵✃䶓ᗶ囎宊笊์僔㮙匶Ⲷ⌕ጴⅲ畭㖎嚌墚盫෍泇櫓櫗侣㸕佘㹺ᶒ嗐☻ᓪ嬒ᫎ籕嬂⩧⾭⿑槷㽰ᧀ⥔唬奈紊姊ŏ嫂崵೨ⶕ䠅㼰畵ദڸ刜毋৏㫎᥃橅ⵒド彷佶涜㖉噊嗺渊懌杘ےᪿ⦉㙭⩕影䖓斿呉嶚爓ᗯ⛊࣬欠濟嘁⽥獶͡㖖噡屺炝捶睂嫫戥⻍⨵々䰸≸嘐喹᜼䰊皯㛀䚺ᩎ䡽⼞ᝅ䠆撙ර昋ⷊ恪↋ዅ挀ተ⼊ㆭ᧴嶶Ოᖌ㑷愚䪢⯎燜۾ᰇ瓽き䲵焼䎈䷈㞩度䶪⟋⭑璡ᰄ次ロ࠷㭲♮ᗷᕥ准曋╎槇撠機⼉ぱ࿄ۺ䮏╬㠞嚊禺ⶭ㥔㔜对爃ⷙ䇊Ἂ屿籱棧ⴆ彋⺊囗⒯᪒⬓⣑᫗ཹ䎓㗶䔁坆劒᷊㳉⫌⪛⼫≕绶玸ᵶ啨᠕妚活⽌仌狋婒玽㨩プἶ卼⤠坄宆䐺粉ᗚ䓒嫶䯻㾕ᡵ僷շ啇㚾嚖汻㢍槚礑婺槛⏥㯖哻䭭攭❝寶沋和絘጑檥࿃Ⱅ፵楷穠ḕ攣兒系३䳇Ⴕ宆䣇᪥䊦䒊⢈撲ᩴᇲᬫ窑娳䊡䧘〈㶄桪Ѹ糖䔚᧚ق潣♕⣥儆䢿ᇑҁԵ癮ᢃ䚳ۈ卐秨ᩎ棨稭ઔ⥸⽥䷕▹⵬妨㜩其婤⋉罇曄㮮ૣ㔽戊᫹㮐⸄瞼僮幼Ԋ痈伇橾沕❭哶ድ窒⶘㔞党怋⚈ǅ⛋员殼㧙榵綾䲆ᄷ㔍喲汚⢌㯏ጇ㪖⶗㔍疆䧴୰㗴皥嶶䖻ⶩ磉眀穩渽ⱝ⧴⏰㎅㷭㙤弾哻਌Ⴠ἟䩹榎㵝ᕄ㧽◅师砗ἆ孌焈ᷓ櫂竨俋㽙ⴖ⽷⎕浪㛼→屫瞍ᇖ̜⩗䵏⧝㟔勳㚂㔢⛹ᶮ壻目㭃䳬尉滏≍䠙曺͡ⶀ电廼摚噮柜囼筊濯㘵䌔ー⽪ḛ疎幾熻એ㣍嚵⩚湯⼉笖㓾㭿ⴽᓗ噚烻⹉篖⢪౒潞㜝槔ỹ掘槞末Ữ竃ᴏጻ䫸ᮙ⫗㮍ᮖ噻精疙痶嵶扚琊䫜撠嫁欗㣵䉖滾歶綽㠄崶瀦皮㟛盔୏業㤣ྶ综ᦋฆ㟿匠羚倈ⷐ囅寏ស㵉ᨮտ㞀ੵ㗁⭞䀧琎䫄ữ㭦浠橝ಕ埾垯㸕ᙹ多傛瀻⏔ợ篃桭㲒Ⴕ⧺彬㴾ཨ㋦翻嘉䷒ᛥ۴࿭⥩㭕磰獺燅呰㹺囻৬翆້稸ᡝ⦣耖櫼䝢絑圮娡崒潉㟨䜈卵⩽⬾第竹⎉ᵂ౏ኡ撛珯Ӎᛮ竞⡯⼽┕੒佴斤༢嚲窧䙏恖滽橤梗ㆣ㴬᭶䤀̹࿐㈞猚Ḍ碑䢭篳㒅㾣ㅶѐ殙⏮౸㲞宧ᔉෝ盖箉槟⒅欯㍷澎㕩ᒤ㸬塧琐䒍㚸ᩅ䳀粝粩㑝罠揩ബㅆ憕ػ゘懒窺櫛㮣岖硘ݱ搏נ奬楦媉ⲉǱࠕ⼗㓣ٔ牕㾍ᖛ໨ゑ笺ⴸ相ᆻ᭢ἧ㣍䴔䱙億絭㬈㉵㺦⌿㲟曯䛒Ἐ瑱榭⪷睭䏕瘳做䎚攸ῂ৪䛤ᰲⰍ䪭⥓焔┳ᰘ㞡歧È㽕⇡汧洎㱹Ⱔ払⃼⎘伍墱倛̺ኘ㈃学ᩐ燝ီ⥕惢ⶀ۬㧠獦䴌䛄冪᫡ᦄ簣圭㣂ॹ縍甝嚜濳笺㒟滻ܒ橰疽∖↳䓷掎㗪ど瀚ऍ⒅⧲❇佄捳中䁞㽤Ϫ㑚㝩泻Ȍ㊁憯㯡᭔損మ牐Ꮦ丝匲浇ܺ㪑缔➿泤瘝旔䡖䁦洺╪㞑珊県㲇⇿♲ᨤ瀙䥔w奬䴨ບ㌩䬛㼼䂘䚯㏗氥寍捭孚㔘㐆侊⹚嗇咹⿇䧓᮱᧫㝓户獜僫終䶧⿦箇㊹柞⧇䠁濌涙彗⓽䎃䏘䴿卮垇ᆿ粑仠⟴橔晍ӯݝ㔛ጾຮ庹洊㈻碗Ǟ曍ⱼ痳∯߲⳹˼盰剰絩ై呚⍁㫸䝱ᵽ⒁穥慦ъ睨囎季婒㧄⋙䨔≑傤㺤თ憂Èⷨ厃㛚䩍毅⌟࠭桸㷦掖㲈塯䛫࠘晞匚ࢍ傖ƚصẘ楳垭冰䕧搊亵娹屆ሾ緟ᇁ厞⫝̸枝瘄㢸徂ͩ䱳咶䵧潎᫚㧦䙏Ე纳׬㈴崁㍋䵵捭⌶㴾㆜敶ៗᦿ㥳⛭ੴĒ挴們㰚槫ᔾঀഐ歟Მ㧅偭ݚ綊搁畴㏑理ᘍ沛ț♴庬灃掬䇺㣻ᶟ䱧⤩˪㜸嚏☀爾᫼盓䕮滌ⓠ㏌඲㯥䜦ᶼ緐◛ᚘ᪠澣ᠭᩲԀ獧乆㉙犇傾沇ᖳᨺἏ⩓孹䓜杫厣眞㼉䰓䞿榁ᖿ➲宆妣̯勔ആ⬳ಾ㸅盇發峑斥䘻ᢲ泹䲯峚攔嚯䶌㊙䵚䩿喐ᖼ更娨捫Ῥ㩔⵸吗䮰㌵竣劽ᕞᇨ⬲廒仓ឭ໶㋽ⶊ佒㈹癶㼿ඟᖾ杤徼恣Ǯ潔槙⬯䵢㗉稦券暍秌朏栴洳巎嫟嬄ൽཻ哥睷爕疞᎟⠎彨爋፯ộᣪ㎼佪慕望礊綑ㆿ嚤ᫌ⋃◎ǖക协䶀㞉剆ൿ廘䶰ᯟᦦ檉ਸ਼⹞☴⍇⺎᧵籷碾⎝䖴坬官炋綵峗拫歵⻍㕾岧ჾᖀ䫲圏᡺晫圔櫚园叏优㸭峖乿悕἖䟹崈揳⭌⻔䍭㏷ⳃ㺀罶Ⓕக姒坭姦檳㏯埽䳳᯻ⲳ㎙套嶨禙ȅ困ᦤ涋傏㗗擧珳。ⶆ䆆机抝峮㚍ۘ牳収⭓嵽Н൅㑍彶棽஛䖬嚾岶槻₎ϛᜌ琈祕㢉岇⹸㮅ⶪ垄廈畓⍵橗猝ᰏ䲷㽁緍橺燓☈皫᭰擻沎ᇐᜑĹ滃㍕缇O㯏痧㝦媸旻⬮᧔͹㯮ⲵ㰕漍瞼亍ⷼ㞒巈欽窮䵵䭸㭐๧㗽硷卫䞄ἦ᜙墿㯳䆌睛㫭安ⴇ㑕庖奸ទ巹矯㓺攳ͭ៘囪篹筷〭纻櫹垘Ͻ眉株惋o᧑໩挸侗㷅旘緿枀㸋皧州掫㯏㏗獳筸潀猁壷核ᎎ㈈ݱᡶ澝䭌廷䭓澊㭭瘛繸㎓綥矀㸧₝㔕嫑朁毃妗ṹ劖煺従㦾垧廖歛⹏ゞᛵ㮘᷌㝽幖朒ᄏ⧵ᚃἚ毻ਿћ眄፠ờ㰭抷䇽犘瞙睫妁秋嚏墛ۤᵨ᳟㊣悮㟹ᦓ䗩⬿墱祻⤾㩰⇱㯞砒㟍漣⓽⤜丕໹᫆枛⨽梐䓣ݍ永瀱䐚᷸ႈૃ㘮怜檥犰਴̝օЫ帥欫ၿᾔ⻸៥澢瞥Ƨᩤ獬嵽旁ゃط扊憙⼜俶ⅉ悫冥ࣟ慒䕳׈子收㌮军⋺ប⾔ὥẌ箿滷⮣瀉ả烖癚䧜㸏㙔Ế歧㜼畖盼猾泭㓑咷罺儝䦩暜岎綋縎寙۱箛⻤眭䖮⍼കЁ侌㳡汧Ϭ⟚廠柲Ộ絵峮ṟޜ★倆孱熋⃤ʓ㋦寡ὑ埃䠽慛洖ψ癯崁繇击⋘伏ᰋ䵸瘞嗶䇕૔㶷㬣Ბ犛㮼岚ǵࠒᵜᡵ椯䂽羒㏊瑉嬙獧榌屓ᇼ㶕ⴌ炃宗ⲑ㎚ෳ༮㽑揋塾亝ㇺܷ῿㺭櫆㱾㾄琛予㱁縋ʬ䢝缑⌵测㺫䟮᫿箜懯᜞㲻⚷☼毴凨⮌ḻ㡺綺屛槸瘈〚㺑缃↿ⅵ昈䠖ᾨ羍厯ᙟ愋గ睫痹珧堬峕ᘍ杒岠絣䳯ཙ΋ⶠ⾽璡罳䘏痖棬❺峒篅昖䛛ᴄ毢捲娅男䭿▝㘀垻滹㾭䣎≿䲈喢⿨㥹涛凵斟ዸㇴ浗㦹梖◸䔁∕⹺媅瑗஬疜࿗ᰚ峙卉屎ऺऄ㏬瞱㦀懧Ӿ嶔丆ើ峫㼃滖⽟皅⏼潈㿭簇外厐勶柚ᳮ㭫灏ⅻ䄌ః㝹㪾綷硿定㗷㜣ⴖ碙嗎˘༙淗圞―矝⌿䯗ą㭧徑᠃敖擝禓㏠俖㧠糗旼㖒น揑濶睔䘖泟玊ᯯ᪃㤶欇়粜㸑旖嶾緹棎磟ଋ搑濾㸑琇儧➑娍ݚᴚ磛䫎瓝⑇㗮瘮㷍渝掽⚕巻㝖ạ癓玆漊ጁර⹳㣶朷⧥˙਒䞲帟㡀樿㋞伉秌ᾫ㮝戧࿎㎚䔞枌沱籹摶捰䪐拸䟮壼算⩜ࢸ㮗᝸ὼ罧甧卟ጚ⎺♁岕沧䥌儓盺ྍ╞眝䂾ɽ喏㸗溷㲕籯᫼羑㺹࿽ഡ燫积咜崜殭ὀ罃祗叿֞㷨侂带璧朿᪙繁篲⺦浜狯᾿勿∓㭚沞羇䡏䟻㪜ఉῘ㭌法㸼⎕⳿⏺๻㱃瞺篝宀箻借展电ᡞ̗Ϧ㞫噁甋猖ᆙ潝氕乶壅檓׿ᓑ㷥啭㱙秋县㷸漃௨濼纭敯壿唑Ϥ矵㿪呋泮ⲙ獝淕⺶㼑溏ṟ嬗搇⿚㴌㑇挮続涍㞸๷㴥捏๵羕枂❔ᕴ䯮䠷ൃ┅䋹෴◉汽ڥ犖⡭✻㓫怞ݣ㍃ᔇ傩ௐ廉炁↥㙯ᅡ-ᱰт㍯摺棚牊ᙈ媙܏ẕ桷枈௬ᕴᦳ忾㵁攃矁䢘⬛氿摏呥悠Ἢ瞴瓎䫩ጌ墷䤨㼨妩᢫✹䣞兼慨籃礲ᝯ朏㨼幾ກ㮓䕴磗歩㱑僱䉝Ӛົ㑇傿ᠶ⣋䞍䖔⋣猡ဠ4❰)₰࣐ड䀧㐵⒈ϗ侸ؠ྅㞱䪖⢭զ⣘濱ଢⒽぼ㱘ᔧ䵿Ϛ瘘㮧⽧㻝秷箝㬿㸉侠䒁篗䋏墛厔尝༐紝竗⇜揜琈濇⤫狴囅⌟ఙ㡩㽶ặ憤㦝㴸堕ⓦ䋋燏囟矅氟⿣㾭ٗ扠厜犡㠃ᑶ粀Ώ孈眝㘇ട᾿㶣紓⏞圜ଚ濨㾬㐏漿暜ԅ簘廠㱤汇ᕼ⮞漁࿱Ἢ㭒嗿擠0䴊㽞۞ͮῘ橥绞य़櫠吔澺㿒紡ি优䬙栅〙罕绷烟峣చ〙䀆糱䵿涞乢簒擟ṯ㱎爇旜䣾矯筙弹珿盾縟࢖㮱㝋ḳ㓛歊玏惓䔏⬮झ忙␑ฎ෷䜪罒㫁ㄳ磳ٳՏ噤ೞ䘰簙亂栌埸羣味縥紕硿灭ҏ䓿π㎜团瀖ိ㟫栽㽠悯紼⩼ኗ怷䦏㪎݌䓺ᚖ庎௷柑ᝈ弈㸟碒㋾杛嘗ཾ෍怦喐砊㯫箴羂ٹ㴔瀠ЀȈ៾㡐径ȋ絰֏疈䏟䬠䩰縜㜲ပⰀ偐䁮徂Ħ絨ҷ着ᔠአ斞㯠㐤氓倰翫伭傋瀦䅴ҠԨ཈Ꮰ䬠籱俒ဩ槂䁂⿘ҔƔᇳ简৭φ䘠ᔀ姡㢃ȭⲈ↧a羌繦ɬ޿睐ᘚಠ妞ਢᘛ⠭倻㟡䂓䂵ં粣ʘ༐ᰀ〯ఞଡ଼疚尖؀䏴៓⽢⻜Ή䰐୓挷叓᱾᧼‧⦕娆࿵ឹ澔帼᷷㯠॰Ꮚ䜊⁡攜焧㠐怶ࡏ₂₣ǩɵ笸࿯檀⣟֡Ⱍ夤瀔小ぞ翝㽚籎̄䊀̀ੰ㹰ྡዅ縦噗హ忲ゖ䄉䇛綆Ѥ൸攰㜈ⱡޢ丐ራ㽫䁈羲惓纆͏祸৐᮰⇠繡磠笥ਫ㼤㡋恩愒䆻岻笶珕擜䠷ƾ泼䚛㰓瀻矵璻⃥幾嶜堽焿慀ⲟ㵎椣倦搨䖌᪲ᴢ䂥给㰥竭❘ᓿጀ娡唝㜦琮稯偐䁁䃥䄤ζׄఘᖰ㫠乡ⶢ礧栩ȶ㡿ほ䂨ↅˮۈྯ晐⍠偡垢㜦䈫尲摚灱婇䅑ȹל྇ݐⶰ䋡੣⤦縫ⰿ硟䡵㾍䆮ΖҪତተ㈰槡㣔狋䗅嘆恈ៜ཈๼;㢍爟暨㟟♁果箙㆕戼䯮柇罀湢䴶氛ᆓ戒ᚰ此穢娥ශ栱俻⢔↚䋙кࣨᦀ㞰䁁Ţ䂥Ԭ䀊ᑐ炛ࢃ䅖䍕㉦੖䴸╰囄㣣愦堕֦呎琬エ稩䐉⌊ഄᐐ㖀媁疢粦㘩ᨸᑉ悈ჼ惥ϥբ઀ᐼ勀羞᜝⻻Ẓ朋彥࢐㍗⺠ᷝې໤ᡇ䱠堡媣ᰦ‮ᤈ旲ᾯ㭱☰崔煨ٰ፨⩰疁䡰斧攭䘴摞ᡧ惄䆘˄Њ஌Ꮺᵐ瘞⨢妤瘨ᐺѕ悞クǶ䏁Ծസᝆഐ䨁⑱ᖧ渪Ĵ┶填惐ᆃ丅磾攘᫏伐䪁ߣᤧἭ堷㿬梛炫∝䏡жਜ᱘⻰戌ݢ瀛堬䶂瑃㡧弶幭͍䣔గ桀㌯㚮秼㢚笓⸰෪篒疂⇁䉓棧癿沘⤠樁奢ጧ伨嘹㱛焙䇗䐏Ұྌᒈ⯐嶡ợ暤ⲳ显灐墏烸繜∢ࠑ૘ᡄ✊࠱敢婥擠䄱呕兛悥㹗䊯硁ඌ᥄㈐䞁䳣嶧㌭瘹䉄桖ए愲䎍߱備摛䨇Ȗ籽厥曕∼桝࢑ḽ帡沷ڨಂṀ㦨明坣ᮥऐ䨌᯷㢜䄀籖䤷策眫ۀ⾨壞䴣斧㒮ऻᡔ⑮僻慍䊨Ձજᇐ☐涱㟣䊤ᒩ)籉⒎ऍ牅䈳碉౒ᆘㅰ獁曂媰ಯ嘵⣱墛ჹ栲⏲չາᙴ㙨嶱祂岩痰ำ䉅摽挶Ǐ籜䟟瘌搸ⱏฎ᝼喙㜗串㽲榠㽩١紲碧琥毰⦈呖ᣃບ怬泯۶⨣⢹ℹ⌅ա৲ጤ㘑ᰱᖜ給Ⴌ夼䉔咊ࣳ⇠䎓ݵࡘ᭴㪈昲⯂e᪪男ጾ璈ᤄᢽ⋒䒳戊ა☈䖱ǃ潦㬮ശ䉛璁⃌ᅶ䈡䑦疺ᜨ㲐崖初狻ᄭ礻ᱝ㑺杀划岖䝎ପ᫘㧰昆噃䆦䇲榍`㡴ౠᚗ㷱硝睈▯䈫Ѐ★澛偤ᐋ⟹剙㰹㬓紅榔ᑷⰯ䫇ㅞ暰拤㗴䐋天促✲ᚐ糹秔矀䪎宿㝘㺜咥᠓室ٙـࣾᇠ⊒䝊௪ᢸↀ庞҂㲤催ȱ⩑䂋䤉䜍ϊѮऽ敘㚋ᷪኂ⚙㴬派᳻㒗涏⻡糡妶琬ᢝ䵏ㄾ㣃⮸⺨稠㙍㾭梡ᆗ⍭䑝ේ└⫸共㟂╧ᆬ紷ቃѧ傦Ố䋧ӛ࿦ᾨジ侱侃䍺耐洱壬懁㝔晘䉷Ԕॎ៰♠䜱剢哒⅃଼䩞⟌㤕ȑ捔䙇ඊᖘⓨ墱␜⠚庬⌹乆摨椛ㄭ粮⤃ภἋ䆈柶⣃摦ᨬ渍癏羢烙兎絕大म樿䉠績㞤䒤䲖渰䇣ࢷझㆊ≎ң຦Ღ᰸汑㰢揧ⶬᨱ䱘梔礔ᆵ⌜䖉璃棘㺈焱䊌瓤垪考᱂岇僭燞抋䟷㖆╬⾘濎⣄඙⛓ܿ桂ᱹ棵暇沴֗୚揼㵈䜞盃奦ީ़ṟᑷ愞兖扞䗻ഞᐔ⛈愁⋣ç⾫刻㹏⒝磄焰搋Ⅳກᨚ刘椩爃摅㎬傶䙏境䣬ㅣ䌽䞄〠᳧䀤焮㪣瓧ᚬ簋ṟ碖匮廡≜䘧௺᰼℘䑱绝甦ܑ䀳届Იル儬ዃՐ䠾ᦠ⢘氱卂⤦硭㼻㙕硵Ӣ䅔዆䚨乌ᲂ㓐榩掂䓀ᾬ炳ⱚၽホ煼Ꮽ䕖௠Ḑ㵘䔑歃濦冩显䙘⊍ҵም巀祑瑾ᕂⅧᬾ䫽Ḙ砯⼹⹌䲀䄞ἔ⍢䗠䷣擼⤈溩ባ⟸树娡⑐碊䣥঑挐◐䴫Ĝ⡄劁䋂⬤㎨䒳ቊኝ䣊兮Ꮌ䓘俁᭲㟘絩³െ塩ಹԣ䉴ःᆶቧ䔸ඉᷨ㛤䔩笳ɄᲬ䴷楎䊖ᢥ幞䍜奏ై擷僯ㅑ〳繤綮圹◰}㢦ᆥኸ䛳౱敀⨠樑㴳柧ᾶష籍ᑲᑃㅁϬ┰䦹ቢ⺄天䖳籇᙮䒱籏瑼ⓩ↣᎐⚅਑ᤪᯤ吱䦳ṇ₭㈱㙄ኜ擴憣⋿䚔䬚ᰪ㖄厱敂硥岪房繉梂ԕ憗ዧ㪄䯮ᕤ⁈弒岳绥㥗圽♑屶䔃庄募ᦎಙᳬⅈ嬂Ϣ塆屨䊾祃抇撹䆆推❂䭒‒⩨䙉ᒂ壇㩯഻穌⢓䒭䤨˼♕ఎᾢⰸ壩桲䣃慩槍ᥑ瑵䔇儲叱◸佊ᄂ⡤嫩㱲扆㕒吸瑞垧¶ᇠቅ㣍࢖ᬖ媴庺⸂㛄䊨䢰䯤Ꮂ⼰熧⎰ⓗ॰昸㌘灈ᰲ˅啨㒳Ռ㊓ⓘㅦ励䕯ଉᙔ㊩⊱び畤啮崼᥋⩷䓭⦐匜♡ࡥ៊╘䇉獂慅硬⚳ᕙᩯ愩凘匊䓭ૹ᠜➘滩ო㉄ᨮ耍繒ុ員媰ᎂ簄䰿扻䍤䇱抳Ǉ墮ڷ၌䢄ቄ凚扲䞦䩅Ȓㆰ愩峃⋇ɫ᤺䕘呧┉⥙拟䓆侵ᘘ㋴彉㞲珆ը⺵祔Ѣᒽ⨑˕ۦ䡊Ἲ㊘摩䫳㧥敨挶䵞媝儍䧨රⓨ䲕ᝂ⊨噩瀲嗤ⵓ笲兇㱺䓿⨛⌝㭒䬞揂㱘汱㐲㩸杨暼ْ᪘撳ㆫ剥├䬵ἤⶔ筩⇃姦䚬㺳嵗办璡䦧吅Ϯ䪸ᚦ㵴摑糲咆ɮ⺻橛ژ⓼ᤢᏑ╵ຝᣊ㹄揞۳丙ந羌ᵛ摧夂㬜巒╮病ᰦ㟰剩∝⅘̨ጼ湔㪒獮⤳刲㯕ɩ滬㠫㽢⟝多禫䬳˱⍎❡ㅘⰪ㩀̶ፎ䥠楮䪜䄚⪑合㍝㈹䳚乺璵䝌ʉ濎䵸扞皽䤙㨑+熻ⲅᄈ䚙㶵⠒䩝Ღ㭔糀⚳璆ⶬㆾⵞ究璷⨜ᴲ┉燹ኲ㜷⤱噲⁆๮ি絇ቧ咥煔涖䖡䰽ᄦ✄皩図╆宯㖂祆劉ഒᤪ䍯⟁俵᭒⵿⑹rᗄ拨⢲ᱞᙯ೻⥕ʪ擒侃樍䊴䞉㛜ᅯ㤲́䩵攐兝㏻稕䢅抔ⴘ抹眃瞲㮮亽湑ځ夃椴㎊杇സ䔔㨘妉曓冇烮溴㥇籡㤏⧶䵟Ⓟ䦻ᷠ㧴孹楣⊇㋯ᶴ৯᚟杂䦰㉀ۅ䢆ᘵ䌏܊䌲㇥囫咵Ռ抐唍娘䦖敕䲵ኊ␘䫩䩲ⷚ羬疴≘䪝哨冄⋲枷࣫Გ∤槩凒ኆᖕ4敊㚓ޏ槧⍇禵䳫擆㒖☩ᗓ塄Ǫ಴݁੸Ⲭ᥋双ⓟಧᓒ㓴䱙㥲䒅歩ᆿ㭝㚐ⴀ㥪䎈朘亘ᱎ⟔眩ᚓ箅姬ʱ杕䙳瓸䤼㐑╛ూᑪ⻴䤱ݳ⤅ᵯ䢹≓婩擠ᦒⷀ▢ᓙỂ㾘儉矓ٛ৭ᖶᵝҿ泴农猡曽ࢇጺ㱌䡩寲ᯅ烩伲Ձ⪚擮ᦁ厉晢䲗ᑊ⡼咉浲㒄䏯殴䕙亂惗㧬㊡⛪䧽Ủ⟼務焲䈧乯奆坐ɪᳯ奟勷䛣䨻ᖶ⟔乙䄝い䷯䂱ᱰ亄䄋娗ᏹ▴佇ᣖ㊼澹㺼ࢆ˫ᆱ孆器᳨祍ኃ敪䤗ᚊ⋰睙Ⲃƅ⫫㞲橋㚘㴙‷单Ֆ䂷ᇨ㯜呙⓲҇⭬娲絎᚜磇娐䎕ᭅ䣷ᶾⷔ栩ಒ哅痩඲坌㚑崜姆猪撲仿ᕾ㩈楙殓文ᯮྰᝉ溅೮秭䌇染产ᝎガ桉䖓槄寮喺ὃ幪ഐᆁ玠ᙂ䦿Ჸ㖼燉ဒఇ໪㽃ⵄ≲咸⇃䐛⒏侹楾㵄䷹涒翆㇮ප䵰䩩粢䧅狾摷䡄ၧ䫗ϩ嬓ម妮犽⥛䒟粱祢≿擯䵍ᛲ⦬侙ᙓ爅៨྿楏悟岨楹匥旕༿ᥞ⣨嘉ន拄汮䮲歈癯棤秤㍖◞䡫ሚ⥌款䛍ⷄ๯⎻䇴䱣波秧玑擝䩵恮㌜淩氒泅曨犹扂嚝˧禢ி斯䦀弞♼栙⸫瀶睯紻惈㺝峚㦡牯┠⤫ᩁ⣺ᆉ᷒◅᱉䡹睇ં˿㧎㱰ᛇ䲱ᒮ㵼嚙㌪椅Ӯ桱幏Š䥜䧓ᴑ枔ำ橡㱟┥㊓吵㥫ⷅᵏ暕ც姾ਣ摇࿐吡㬔欉カބ≉璳罉ṿ系ؔ犣木⬠報⇐絥ⱓശㅭ㖾㕖媀約Խ㍝⛋伋ኁ㣌煙䴫⤴◑桴兟濘䴂祙㈧➿䡡Ხ㚂曙䅭೧悑ڽナ籣ˇ祽ੌ⟵丙ᴔ∼琥末〷⡭㑰僋慴ࢠլ਼ᐤⴠ制㡂塙ዳ圴፪㑷潍䙢峖䗏刨䙩以櫁▏ᅙ嶫㰇勫⑲ፙㅸ䲪ㄡ揦朰⻙ፑ㟌春欒ᘵ⡋䔂⣌刪䳻幥״昹䳳Ꮼ⯄ᶹ纃䩑ਕ⯈䀩₉䳙栴簢䅳状ᶆ㐿㍨⪳狦ᨓ壬噅侫䙣㬌緼暓獗␆⺢燥ຫ㸶㛫呱თ῏招楣஄ᗽ䡅Ἒ⡫хဝ滥应඾楰纞̅☔卯曝䭤巑㵢旙ᡓ❧瑯䆺孄煽䋓䗿቎ᚁ䲋ᡑ㎔䋅ᶒછ㔐⎵ᣕ汪⽃刓હ᧢Ⳬᯁ㬼䄥̪★俫ុॺ⊉ᔄ䕿㍷㤝仵捡ⶍ㋹犪童緪婹棏憐㲹禛㋸ᕥ侴峱㍲崑湓ጵ᭭⩸婝⦛儜敍獜孈䩤埉㶂翁罳ߤ੉垴⣗皈㓺烓卻暼⽬己㿂縡䝫㸆㧪笼翢ㆁ㣎妾䬱ޚ⩆ᗁㆂ穥̓Ƶ䅈ဇࣇ橡勩娈䯆暂⧟ႍ勢宑吥Ⴑ⧪♰罊兠䋔斲䩓᜖⴩ᶹℌ溅j崄ṉ玷惕ᥤ化礹䯾ᚫ伿ᘑ㰪Ᏹ௪େ⑏籸᳉㺜䌛攵ɧ៏䯦៦㳼刑䚴厴ᙌ䤄壝Ǖ㋺焭洋ᑗ௨囙␌咅㶫徆ح㙴㣅ᦘ劺䕖䪷╓䩬Ό㎢喉㜪㰵၍㲴㳈ᚕ匎昑䍿៊ྜ幁㢪滁削爇䣉婀䃅㺂䋰▭剄晽䨡ᴩ⟲粆䓽㎴͈䞴⽒䱱˰敄૰咀⼿慡㧒帙㬓㮷潂咻敗亓拦Ԥሼើⶴ弎Ⲫ挙੊瞵䙎兽勋妉猎䖬Ⱌ⚜⦂垉⩜搥⦒㜷䉉幰佈ঃ挑䖋獚݄䡨妾➂伙ᅋ㟙䓏䉿˅ㅭ㌍癯㐋ᚈ䣏ᤥㅑ㲹⚂嘶཈奷⋊料挂椭㊼噾⸜嶙䀒䦵澓ṷ䳈⊲磗▟䋜榏䫠ᒞ⾘䘙⃪沙妓⸵㣎⾻罄উ癉ᕊ䬜呦⨲堵㨪濅᧫ⅶ暐ᜈ㝈暬䪵敔搄喰⹞ᖩ㜜䊹燳瘇眭੷䋆䖇㋴嗯䪛ᝪⱕᕁ◪怅〓尶䳌硲ᡟ֟㣺䕏䯪啑Ⳋ待⍊日嘪㾵㛍敳嫍憀૓ᘓ㲴ត࠲剹㦘炵ị≵算॰䓑癯䫼娚䪬ᛁ⩔唦Ⓦ槅秒䥶ⵌᵶ᝕پ䬕嗷⫱☜⯚僵›⪉曊婷ૉ楱啙䅭䪢槚剎咤⢋᢭㶔嵵ᜫᱵ凊㕼ӕ㺁㋱斨牓暕⩨凙㖘箉⇫纵绋桰峃傗䌴ᖧ㷭摭⫓ℭ㮒祩磫擡䩊㞽ۉ㕩⪼㘐歸哾䳺岭⧲庅瀒յÈᵵᛛ൫Ӽ㗇⮌啬䱆帑㢺浵สᱷೌ㕸竟㕸澏ᖔ⋧᜷ࢢ婼ぬ潵塋㽵䋍儷╒ᕠ᪭䖁䯰ᗥ⺔桱╪僡擊壶ⳍ⵾䫈䵵櫃㘓爿◠Ⲋ奥㩂䒁縫㑴佉ݵⱜ穧拝㗳玛៣ຒ壍ₒ緵㎊ṵ嗌孻⛕Ÿଛ⸳䫫ᖗ玆审⺒撵⃪欷筮䕶㝟ᅼ䳟㕓⪗ᛍ埤壌ⴿㅅ粽⒴㊕猱擗⚝℡ㅭ҅䛲⺕͎䄐禹♫ᚄ䲅㉶Ị㶝䳈㺮㈼㌒⺸⬆㍥⛑⽒瑹牡欰㳒⵪⫄疠૯៍⭮ᶵ㜊動㝊➅懫ᶱ盍ƞ佩斅技嗾瞆匍䀊痕⽲Ỷᯈ徺۝֓᫖ᇍ欲哻䮌弽㈒䄵穋㚶⻏婶㻆畮㫃ᗱ欚哤⤢哙⌌篵兝筅㻎ճ竟喃条嗒Რї⸆垨㾺厅汪ⶵ捋扳㐱ᥤ媺㦀᪮嘱⯋ᔣ⩜嚅堺状⿋敷瓟᲌⊯甾䮍囥⿖凉⫚䈙ⲓ㗶畏㭱᳻絶拤䔡⩐咳䫼厩⤇࠭⌲瑖應暼惗奫ۄ㖌ᮓ囃⪖屙㯪噥窋匶翈⥸⑍梅㬋瘙牄唿䬆基┦柕㥊♔׏䕸ǀ熌櫕ᖴ父埖⡮峕⤚毥⥪狴硪䁷Ǆ浢۪㔈毉呞⦦幞㘴檕૊癴㏏⵽糋⎁䫰䶒ਫ啝⡩ᖍⷺ岮㐻ඛ横պ婛䟓媡嘁⬰哠乢壪␺璭捫債ⷫ㝿㽀絰㪵嗧櫶嘤沷ẝ⑆絵ઋ慗屉煴磙卿䛲啇⬂㖽⡩嬰㴒笵溻⛶⧏᭵⋙畿ଗ◥䩚囄䣤壅⍄淹ᝪ媴䒉壿拞嶝䛩ฅ珦嚰溺吣⑺攭ဠ᩷⧨ằ囘ᶋ⛰甦歎ᖅⶁ媳㪆塭犐ᅖૌ呸㻉禝暴疱˳嘶俶娙⃴班ᒺ擵湉䒱㕐嵢曶嘚ଲ擌櫿᪁䀚囙忲稇㚈摵婕㆔䫈啤᪄晖⦎峅⇆䡊宒ᶷ◊死ᛁ敷㲥㗺ᰀ㟼⵶妳Ⱳ淭ᚻ織䚈˿ঢ়ᵤ曄䴱檀ᕧ⽩崫ㆶ纭挋癗濊礱䇉綃媷痵毌㔊⯹厫℆幍۪⑖ঋჿ盗॥ᴙ喺⫂㝒樹卍⁆啍㣲㓖序፳᧗厌㬐⧱᫠ᛤ澅噓㎶桙ၻ䓵⚉᫾秗繗બ㗜⬁㖨淩墫ⵢ塕㦫ᡕઈ㰃䇃摢ુ啸ᖑ㕴氆忣╶槭㜻䁖烎磲准᎓崖䴻⮢㛲歩夂⾊糭ᬪ㫖纍㋽㋇⶞᫫榩᭳㒳⧣᲍⸆罍冪ᛶ憏䏫㇆涘ଆ疯樽垝⭺ታ㜦祑犺䜄䛎͵ෘ獬㜙คᯢᡴ䣘䗋₆窱㮺הẈ㫾້殄ᛏ㦛劁㜆標帣ⵊ翭䞣Ô্ᛰ㗞⶚㜃⴫孂᠔欒屋➦狭ڋ⭕綌統ᗍ宑✀浛捣㠀棙ᥳ⊌壵ጺ㻵獒ዶ㧄䭲䜟奩嫍㓆淽僱⣶䑍㹺委ᦍ囲巐㎞㜁䶥学㜋⨥叛⦦䌹秺悔䙊䑼佚橽᫾൭娧㓖氱妃⌶䶕嶺䭗͍盿䝚原䫕䶆᭗ᜦ灱剛㑺孑≪⥛秲ト᝿嵷⑥疴䩅棹䳑㊚䍅禔㏶ビ併ᅷ׃娦㼕ᱷ坙䶇櫳䷬䛑ᩍ寷㪕'廆䍭曵渔ᩀ㔱⨣卉㔮烥ᰫ➇㢉擷䣯፷甋淍嫐㟖濝兆㈖炡Ⱥ忶ᖉ䕿ዃ筴❁涊嬴㑆洡妋⑌捙ᵚິ䄌囼痖ᙧ圚涒寺呾橥嚲㶆嘥㑺ᖶ䣪噵淌ᮈ঒ᷙఛ㕘楙圇㢶煥ൻ䈓⢊㜄槒㭫ᛸᵓ寊吺䳱婭ぎ戍瑺ִ廊ᙶ竇殄ካ㨆㨨砏䷷Ꮣ㙶毵綺ቖᴊ㝼珃᝽༁淸䶟㗻䣳嫃㑌怽摚ଧ䬈囹ໟ➕⼆Ǣ嬬㔁歎孆㼮禅℺涖ㆌ沍䗙२㋱嗦௲瘮栻弇↮䗭緪檖㇌ᗻ嗂䮞囩巎爢盭溔忾㭖岕攻底шㅴⷌ㝵⫨桿䬔畝氤偋㈮圹嫛欶䖋㰁⻀㙦滋഼氇ᝈⷻ匛㔲欅矻綔䌩ᷴᯓ杻滜涋害垉毛吳㭚䚍⫻悕ឌ૸䷝瞑櫘ᵖ娰瞎欅媻㥆䕽䟛䫴È擼߈⮈Ẳ痜㉶砑伵冇ざ矞堋╖ᅎ盼᫐䎄㜂෭婧⛘歽滋⺊炜⮻篶梈台懞殉⻬啜宎ᗁ溛儧❖卍凛䧗㗏䇼ⷊ㹽ởᶀ嬹眒殻彎⠾滝皛୕欈⋱ௗ歿笈帆᫁瘱溚⻷㔝ㆽ柺ᇖ很ᷳ⧊筮級䷿娣吵槞ᕛ㣎搭ㄋ皷三䷹㟀ྍ犽㷏㬟㝋櫳寄Ⰾ猵⑚㈖᳈毺狃䎌曶㷖窰㐸樗庾㣦悝⡫嵴澌姷㷐⾇㜁㵩㩏桊漷徫㥶䥩↋璕殕୳㐧䪕曫崱窪瘊楞噻䀎獝糋┕娏ᏽ䟓➚盓槴箭疨⻯夓㻲禍瘪䴕⿈㵴⿅ᾋ匘㤮穴ᑕ歴偆◎札愺宔෪㻴䋏潲ỗ涵窺眧洏塗㒯ヽ㉻᫷步秿䟞Ѹ续絑橾瑺榿噗㫶服๻࢖丌翶䷐佡盍㶠窋㜷欁岣⦎稍ଚ咗坍㯾╓㍡仭巤㩚眃௑叭㗞勍䦚抚‏⏻緧彸眞緺尕琡潱傭⽞盵崺ὕ窏㫱᷐㾕漗緙劭瞝渥囏⺖䏽ԛ搗珉寳忑徱亽嶙⴯皶⹟廗⏾斅㾌敕ᰉ䟍毀䃳亴㵧㫱疅槢堽⬎䰽戚浕紊杹槈佰⺲㴾଀ඃ滀㐇㎡䌝渧䰖枍⿿₅൯⛆Γᩤ೵濗嶧⤡礅嗛ᄔ〿䷿௞℃㻫紵᫥砛泃壭⩎䴽猫㇔昈僳䯌㘳༛帺㋸矄熛泙ᮮ柾ᩪ㚳ગ羡᪺㶗ℱᶲᒥ䘁㗨㒌᫦ᒽ湪亄喩㦳稨刨⑀䢕ޥᘄ䔺䩰瞧⚰㏍∯䜒⨉旬獍ቆ夙ࢉƂ≹佪ᮠീ㘱冣㈫⟬௕㎼䱷桃ڟ⤤䛚䏆亁娠ನ㌺巃ఇ㨲ং懣ᣦ䃣ɿҺ庠縥㢌䘣檡继昂以䖺㮂帹ࣿ刔ᵻࡐ株ャ喦挬䷤䱒㢙䲔≿愊႞䂠ձଔ๾䉣咝䥘㈔㸂䢙矐崶䎙ڧ嗡こᛩⓁ䓴押⚡爼㉰⢂又伂䏃⦱ප᳷ⳝ㋁廚嚝㔬䉡樫㌢ぃ⇍㇭ߑ࿚ň奤᭰๨㲰並ဧ缬䰷၊․仠䛴擑泧滧ⵁ噃捡催㈻䉖ỏ䤂ᇎ㼊ᇸ䐄ᲶᖆⱮ冹०䯶ᖬ呗‾ቜᡵㅈãλԇ淃ߴჅ੦㺣墥焆咊汓㝅撣檊僾抷䴞ό㦣ᰊɛ㨸稂媲䡔(ñ䄭䉀┇䚓ᖱ䵀媱㤢௅አ场⦩刞匆䝨䩺ᡗඈ瞞宾㭧᎛ᧄ㩝䨥棺䡗␝⡝ໄ̔ㄠ߱旬啜㒮獦撥7ሯ偦⍇êₒẃ娨殸佃憔犮Խཱིⓝ䑈夑㇂ᖹᝪṈ㭟䜱䋑䔴㲴ऽᲣ稫㶗䳜䡍䛺೅࠿ĸ盱放Ầ噳㊤弭⬳廏ኌ壃惿傺݁Ϳ䚠婒燡湖囵剓䲏ᤅ梗炔Ú䎲慐˺ඁ扣຃䤭䃐䉙䧥外❝ᤤ緋แ㙓ᩯ䐠 纚搈ⶇ唴ḃ峲ᨑ杅ὡ⫧⟠䐥搳⋟燚±ᆫൄ᥄帨歬坨⿧啥尩怯卖礎இ掳殔㋂᪴ㆨ搑戠怱ኗ⤻帤〮C硼⣮䚪䌫qiㅱ桠⹡ᶯ埉紡ࠤቂ燪࡬`䰲⼎嗨氱戠你繃⬣ታᴲ挵ጂ䐙₅権梶᣸紩籃痱塮浥慟䊎Aৗ炒粛ᆱἸ⥤璫ឃড㑯㒇児䀱䓸㒁಼䝫๸䄂㞂ன䜽㌐㉐礋ॐ粊 ⡴ፂ⟿࿢᫒㦃ɩ澨ᬠ奢ኤ煟ኔ䔒瑉ጤ♐ıᤒ㡰ᅩ努敇⫤梻兑Å┃F፽橡ຓࡒ㿏哰ㆳ夹䔣c煑䊁擣熹㊌䷞ᤧ晝㍉殃ᶰ〣侠䀦'‽偉₏慲ķѨӪ᭰࠘佁幬撽祗ኇ摇䨖掬`䋋ೲㅐ቉皬僆㩮哩ᙛઙ剁䦤厰⟸䐅᧜㵩⼑繳ᦕᥭ㊺৶䒚侬刕䤓☪䴞ᦒ㼄෩决罆崢籦ᕚ⪜哴j叵➊䳆Ԓ㗸ᣰḳ὆繮媸Ր咔㠧⧊ᎊᗚ乑ᰊ㛄橉溳⇇➮䚼╟Ⅽ㓴樂䎋⚅栠́͒粐࿁⇼協䫡俍ᱼ䄠ឰ⡈但瀢᜼⨢ᰠZ吔⾀㛇儙ᔼ爬窇焝撂䢕ߔㄤ䑉Ѳධ➹廦㺢憿㨯汔栶g灐ÏνῚ㖲ằ纃笜䲮☴㚭>礩殖䐈甗঻㉨打己紃失亠栫簭怯瀰働㹙粅䱨̦ㅀ࿰ῠᔛ厸澃簡次樳ⱙ㍆䁄ޒࡈߐҘ涆࿰嘐倮埽⳻圏憺§ּ᰼㶨塹抾ၜ噳䖿㛠岊ⳤ䁟䂊栅䰻᩶㋌浹兀琀壮絢Ϋ碃彂⁥ₕƂˍܜ⧌瘑㛓Α㫯ധ歓俨洑槳㏗㇭仒擖㶌械‵箆㸤津ݕⰼᳱ灮廱枃俧᳧ಘ柚橮暰〠搥丧娤攚䑸㍷䞧囅ᾤ㬬晽 ᾞ猰晌散Ặ፩゙屓⪀࣭ᆿ嵒䚘›ᦸ¸柫俻ߤĔ绦㋃ʆὣ䦹ፘन䳥᧊㍛檝oᯆ㿜ᆹ瘠ᚇ畯㌸獝岔㡇⧾㌱℔瀫᪖㿯׹殎緕ব䉃᳥皉㣯姹㐞朵乨о㫌絹䊓׼嫬疻歐嚐泽傃㏹晙⌇᧣ྼ曹啕伣䗭紻籜纈᳋禪Ἇ柽䵆ᢶ㣘栐࿓㾆乡⁺⭔Ƙᴉ㧐玪灃井瞨રೠຠ㤇碴ᦄ❛㩹ᴟ扴琉柀⻠幷掼祂ራ䌆׵偺僜庘㩍؀ᨔ᜸⽐壝৽Ⰹ堳弊䷬宼攮᪝∤秎珐䘰䴹䢾㨬碙炽瑦癭䟏͝粞ം᧴倮惷䲖ᥲ㻝㗇⽳䅪湒⊺㑓⚋掜Ƣ廉沪穂玳Ř瞗㹄∨㶣潤Ĥ゚撊汊ÿ倿儒䛐ᑐ熡䡵ጛ⟕䰉ی䂂ᄍ✊綜篆ฆ疧婃㸾涅氛㉶ോ忲珂㿆⻰絺ࠄ窔ᮑ㖐揥墺⑱幎㴕㹇熟ᠠ◪恡᠞Ҥ嬩㫫Ʌ琫璨秶ႏ䁚⿜⃺㝩͍妼㗷因怀榊䉽₦皖縉㟶ࢍ᝽缁䮿孵㚈ᮨ㠨涍ᄓ燻挷䩼ᦍ㢓挒఺䭳㳿叴巩ࢺఔ௭ᚷ礲䉾②榊ጓ䆸䯝ᜂ〔引唏㇎䅫绒縭挏೘࢝綜▾浙᠖瞤᳝匏⩁䀭⿺燖᪈瑔㥫㌖ֻ䎆⨖ⵃᔸ䒒燅槫灺ᦦ婺峑⁆猉囉ⶦ㨰ജ峥⡒紦䅭ú楎➐擒⏗Ė⊴◙ឱ矬嵧忑㙁槽碧垛ᢹ䕚㲙崋㧵ୀƬⳢᾢ㵔眫㡓Ȇ積ᚹ㉲媒戰禳୳曬ⳏᴰং櫁嬕ᚽ粴堣壐叉⫡稅ᵼ噼ⴂ媥㻒呹汋ࠡᎬ๿㛨䖄猓◴⬷᛺ⴁ䛙㔐穅瘭墶ᴕ濍ᝰ䑀᪔䆫෍㪁痟ⴆ喲籦嶌Ớ㿷牻動䋌掦Ửఅᗕⴹ㝮打丵剎弶ṳ籹᫖㦌欜≫䰁ᙑ⽺巙㮊缅緋䐧疗ṽ商寕欉绌͒孒ᘂ弭卒朞䂝ᐦ嘖撉߶֕╧㪻ℋᝈ༡⬭㏒櫅先⣶伈ᅽ䛐榞᫪ᗳ㺈噳⹤孭㖪漅之治ཌ䴈ዟ䧃↑ᗥ┨剆⾜岽㵒祡泫চ綗吿勛ೌᮨ㘐⨦ⷁ⼌忍৺惝㞋⟐燎ɸ⛐ᶜ欚ᘁ歽ᚍ⵹毕㈀玾掍溛渖簽೑禊҂痯⯄㰖㠀᭽㛿⢡䃾ሧ䭎᥽ⳗᆐ㓢䗦玨ǹⳈ异㛂漿㘃ሊ糏㑸㹚᪮株ᇥ厈✬Ⳳ⽣㴨槩箃祷橀 榲ᤩ߀ಭ䃳䉪傎夋ṙ斏܂ฎ理➥ಁ季㷠ጭ炳᳆揭漽൮排㴌嗭珄㛈ďᤠŦ硭柳䡖➯䂻凟Ίᴿත௜坑ฑ妷ⳬ窐㰠ᣡ奮䞿佳ⓕ✚丞ᮮᆼ⋘䆠༂ઌठ⼱垠容₣ွLA炤㚤ℊƑײ᫠Ḁᠠ䥳ᮾἣ吸嘨⦩䂴柔㏪+㰆扭画⥗ੌ婤狛厎哢䷠㌸❂泒଴㰈ᭈ⹨Ⓢ䋏ヾ䍗㲅朒ⷸ椚㟀Вʑ̂෤ި㍗汣㱤姖ᤦ朑だ卺‼湲䔜ࢶ痭箻ᤡẎ甧⨪噙ၓⷀ尞㜢浰ӆ㕦斩纳☵᳎㋻㧝䮚ᜒข䏣㙲泫啣Ьቱ涳瓗㡸曺楟ᒑ曽ⷩ寑停沿ًࡦ毈ྻ悱⓬☡〢ठ᜜偣寡㠚漭ᦳ㻼籔㎨旖喬僿Ⲥ宁磸఺縺㛐濭弃㮥䘍娠∀乮图㧔䮄㜃偭孾㛂⌃᳾㐔ऍ皬畱箏呠嘧Ί༚䐳宇㜚滒庳㷬㬍矻∁瞏਺揜箇⡀傞⃉㙞澉寜㘈᧱兛ॷ㺢櫸ϐ殃㛳ⷍ宀癷呣孛㗶甍灨咖穮⻸揖䢜企᷂⁈ᅐǡᦫ㼨澽兛ᦕ埡䗾Ꮥ掔伎୩㬤睉泍姇㜊ᶍ灛ڗℍ⫺戭ㆍ⋄ḃ寽㚮溓弚㺮糑普禖ᔌ׽䅙冁眅䑓㰜皅椢䒔㺸ຍ䳛具䵀᷹ᕜ宏眒帕࣊癚友妋㯈檊⼠㬣犢䴧劫簯牆熦⍼栆⊗⵶ᇶ瘽䠠爰㭣瞥㏞儴䈴ᑚ䣉儱漚єݜ揨ປῡ䨍叼㜭侘䣾㷒篺ᨁ渍ǯ㡊ዐḩ䔗䡣侧䨯墓ỵ琲簐沤䏧㇮琩桻桖㴏׷㯔瞗戮偫â矦沁ḿ゠ɽ湨屰㾏◺槚瞑D帙篟㙻恋ရ㋎瀽捻໖乍ϼ䀤⸴Ἐ㶿ℌ枓ཧ塈ᷰ九䮹埆㨌懽埗夥໿㶦珔㜧溻宿㬖熭嗛抧Ⰾ㿹䯉瀤Ỹ㷕烮皷漴ᠠ璞栣椠⪖尌緹濟➏㼀㶹壡癀Ჿ峩ݨ紝杓䰗㈏劥⬼䞑Ἀ偸䃑ũϪŐݰᅀ㳀咡ण⎹校澚恞硃ᰑƽဒ䍏㢎暭睃咧䌋䁞ာ㾘ǯᖱ㮃櫘ᴐ㵀͎䌠ۃ䵖ٌ᛺ᦺᄟ䜁෧ჾ睧澖̔ପʝ櫃声垣婥埕宑Ỽⶲ簇愀Ǹ䓄๞擝䀨祠䰾Ấ⟕吪䡄в篪ሀ䃡ǯ㯎愍抛楠؏㯿漮儊\\傗恅盜䃙嬔ॾ絤᫈ᐠ窎ᏻ悐㞙缋৒挼དྷ㭨㲸♞抝侓㈋刼旰㍖ᄝ盫市䏉ຄὣ现甆淴㥛͠䨾ԡ⢒獉ᕚ䎲筢­̻煏ゾ杝座̮䘿㑙堦厊ᛮ㶳ކྷΈ㧴Ԡِປ渁攌穙墓〠㈏⎰䡡๢ᴇ帐瘤ۣ塨笮⅂ⱘ᪥ā懩㷀䡙砉䲘㬐祮犃最況縼䯻Ҟ㮍໸⷗篜拒ᷤ㣄±禭䵅Ⲯ㌈䰕⚮ᄙ㔑⇛䟹༼朄㯋ぱ替㊧潗┽呝祓⤋⇺搎䟃࿔ㅬ㯚ࢾ硠⧀ݠ㾎⤠橓侅朘჆䝍ྡῈ䟈窈უ䁧嘵☼᯹柛ㄜሮ㶫炦愳泙᫪࿑罽懧⺗➬乚璬礜燱䏥ᬸ➾ᳫ嗥཮У䒧俖䚇ᥟ⿞⢃爬灔^⃰≴㳠ਪᰠހ∁亮ਲ਼ဤԻ⠮ࢢ俊ῑрѨᱳ亀䥮瀠弡䪓䴮⨐叨xŌƎɴ硈ɳ笰䫡檿偹䂘夢㤓㧐筅⛫̴㤣উ晠⻞፠璼姽̫庍槦傎嬴Ŝ柖ᢨࡌᮐ࿻偱⠡ࢺᢝ⒎瑛࠭怽䅅䍮^౨ጠྨ〡□䠡䀨瞓滺ᠵ૎䇻К̀Ϳ夨ಠ就筣価烋䴎,䂓灟䅇䉛 ʈಠǀ䬡恢☶㒜䴙函㎦栂Ɯ佮ɜത۬㡨㾦ᶽ䠣稭洀氯䒎U緭䏑܀ത྘⍧㻮囃墤ຖᴇ眃䱹悞ᤍ䃉䊬玢Έࣇ擡禿䜧ጮ㔂塞嘆獮伄䁯島䉀௄⿣䖦ֿ孚媣㐯核玥愆䃋ᳶ㲌秹曰⤇᭐䒠὚纓㐹༚倢࠰y丄䔄篙睸ᮓ䣯㥢咆㕘垅᧧嶫〹丵梞㨼绢౓簰ጠቌ䀧ᚒᦵ≙ᠥ杝佴ն❢琮ᜫ䐻ზ『㈔狙攋绾႘Ĕ倁ཱ㦷⡈ᢠ㔷噯༼ゾ㆚挞⤀Ѩᄜ侣ᵴ㻴穉想凇峱檌㕟熔ᔌ䁂厦傦乵Ἲ㭴璊ᙳ怨䥎િЦ樯唆◨䮳➪⿝⏨㱜纜૳癰〡㚼䩜ቑᠻ槻ḓ᝞为㨚㢨灖籍治乎䉼粂ᦒ㌅灆悚ឃ檼忳䅳㶜ഘ᷀㴮倢壘㲒ᖗ໿䮢❡⾼峍奔禀ᅈ㱠捠䴢劮ږ縲恒⁨ޡ倨嶀Ͳغޫ彇憀ʿᓟ䪝崌⨌䯊䡾ᆨĺ䔱㯸ᔠ⾳壮⾣њ⦐ጊ◴Ⰵ➅〄嶩㠷㉿乫䵷䩱敼᫜檘⬛⧿᧭ធ⾓⊺㲊狅怨⻇ൎẢ䫘䊭匆⨎䯜䞐瘽ὺ㹒瘑痍䵣⭏ᙽ圢㏝擖旫ᖪ⠈療澥㠪缄஫嫷㝏㑽怤禓厔瘀⯦ᜩ㛒䆡䑿㛩白䝇着⽽⧽斗挘䡀氆坌來嶉㻠൉缴ᛇ⥏䍽ǝඐ嬌ฟ毵៳⾶滕㾺烅熋寧⺱穾೙媑嬕槥䯄㭾俌嵋࡚紴椋燧⩏ώ宼嶕礚瘍毛揯⻻ͭ寷浹灰ぷ璯‼ゾ⢫⬶਷ே፟〒屩㩊痥椻櫇໎፼ל䎔᜞☘殡坭、忉㱦睕畳磷◎疌㇙䠩✎樆毓᜾伐ᾚ㯺箜瑀ᶷ溗᳌㧚㎑㬕旵ᯈ偔漶湓㬆瑅敭堠挰⳾㣻㎚ខ渒ࢎ㜻皖⌓㵡࿭火恗এ≾䇝ஔᬒⰠ㮸㟡湁屃㸲紭攻姇㵏⭿䷘殓䜏⼛᷽㝵㚩忨怏㬞才寗⛇ÿ嗝⚩㜟䇮䷼瞯⹢≠߁ྑ疻寷昖ᗾ性燝眆塘ᮥ❍⸵忕㨮絍犋璷⢎浽䛜⦙漌ⷴ㮱埝濣彋㽦炽欻劗涗ӯ㗟掗團С寣坦睩廩寎礆Û箷张囼㥞嚟⼆⻄ࡇ㜭䙒ᲁᡞ电枻潇忏䷿૞䞒ἄ෱䎨矊⽣巗㰎繅瀋䳗⧎狼濞⎔圍෻呵㜻潕廉ᶾ窽悻绷䘏䓿៘࿙斔縀ᮢ䞥湜強㯜㌣繍瞛䅡ᖡ珛㷜眆帎ᷔྐP㱗㣞短減垗圏䃼䗘ྒ་縂尞矞潃废㸾縝杫瀗ᗎ䞽嗜➚㌈Ўᯯ❀ 嵒ἡ禽披嬳⠯ᤎ炟愛┞϶篤ཿ㝤㶷㻱䢈໌ᬷ僎ᡯ撝䷝଍⨌⮸đ⼲崫癪緈ോ樧ⷱ᥾ඡ斘∇渑ޡ㟄ὦ念㲓ټ立煀嫎絿ᓢ徘᜙練厹柷惐Ǖ㨊睵拋厯㢎㉡⢜䮓∜揰毁睝漸㻃㻇㳕拳欯ฏـᵛ㠿రЕ਍垘溘㿇䀔炐㭓䕰ხ祂⍛ဩ̚ᨌ㎲ 亳ῑ΢牞渘⚰䑎妿ՙᚖ̙㛦B杙侬↶㣌絨ؓ䮈囯䮎哾㚝᰻叱ၯ枽乇᳁㨑Й碇忣冿͞Ὑഘ崆㧣珙枳ἆ㽎㢔༤៸Ⅿ涀޼ኘᤧʞ崄⏩಼噴㽍宩瑽犝籃⎾ྮ朥瀬猄ᗳㆳ瞖䇎㸣㰛㌵湋䉷Ⓨ罼募椗愰搐珌坆〺䊸窎考旧䢷款⇯⡾礘爉㩓䟫࿗湚怌഑瞲ഘ⽷዗㹟↞᜕̞搌㮧眿漕Ύ㸦琝橇䫗ਏ歽浟䔚戔ؽБࣈβ㴋嵩緣櫫漯㽮圁㊚ڑ稔෸㐗Ļὥ欴羬瑨ᅓ摂ા榿⪝昩䴟㑖➶࣍ẏᵔ繌竳糓焠䫮ㅣ⭚甓箍娏⠒位併㽍娹痹揓澇熾ν⚘纓᨜‴珃ℓṭ㱎㺼狓疓端㧠ᦱだ䊩ᴀ桁ᷱ伺亩㾯㣅玏庴㕏䟁ᤁ៛ゔሚϣ染㞳湄㷱㪱璆⬇沯田斢⫽崚ኌ㵼㟎⟘䙝Ȣ笥̫翻噏爿㑞῜Ԓ编ป箽⠔ῢ㽰粩痓癇笯筮廝㴡笘យ㡍ឹ睼ẕ庠翶狫滓孏℠⥽犟ڞ崃᤬㏒E’㶴縑હ擐㪇兿൜▟唝ᘙ君࢚倒張㵚ǌ绤將㺾毟孚纛ᨀ䘗琞栓亭㻾㼼窋禇式䖾囟䶙嬖娀吝垤揬Ẃ㰹㪋㸋惿㶏櫠}ᾢƘ椡䣶垿※䆨幷ᥳᲃ᫇䀠ऻ㺐৒䏲ԋ෌ና廏䉎⪃羘亟ຐ清Ꮾ⯩庩¼硡皓楗䷞ߧ㸽ຽ㶞挞ࣾ࿉ℜ㟌ψ継緃港垏㴿楾穂ᤝ䬜䱃㮬濠征㱢䌥畵挐ί呿絾玞徐战⸈ᮤ⿽「㳂礔ګ朷瞗ㄏ壜⢛儗䘟ᰈ簛瀟滋㾲粝特控䩯怿೜㊟㜘ം硎⟿濝忙㵃؅瓮w犇ㇿṠ➙㨥Ḏ叴埵捌ᄇ㹪篬磛揇勏ᗿ㨏歙甔洃Ⱏ➿濦志㲾緽羙羗勯⃞䟞疞嬖㸘篥矅杝ᅶ㷎㩓篂ᣋ䍯䶿燾墛⨕⬠᯶㯪ឮ⽗Ё禒瘻玛䒏ⱞ㒷घ♐䮖寺!⿰Ő㴿㦖癝㋏畿䆯值府椖稇␛៴埔㺞㹍Й犃瞫儯䳾╾䆘喓㈂௨便ཛྷ㹢㰣㸻猽縷濱䑿Პ䔟喗爈将អ⿡ᾼ㷉㮳翧桇福㓟࿝折㼜㴎桓吕ᾔ彔缍㻳痠ᖷ庿滾ڝ㦝弓椤栉⟡⼶㾷ⅹ笵狢᪗嶿ሖ㋜媞㨞樈䡒瞵⾾㼫侙纒㰇氿羿াゝ䌘ᬐ㸖ࠔ查佐㽂缥罝皋癏棚磞盜㝜㤥崔؎ҝ朧㹮綽糫焣灗坑ࣖ琽ᬚ༡䐒⏩⿒㭔罫õ糙素ᄛ氃竞㒶穤䖔稓渞ㇶ彺῾㽱笋炃斤㴿羾槜ܛᤔᰟᰛ࿌᠃㾱㹭絻牣歗夯䅞டԚⰕ؂⠚澸睲澘缶移穻澏岗梾䪞ଙ⨞斚Y濸瀚໱᳦ڍ睝笏䂇沿㩞䍚器簏ထ信澜忺䂮稵繛摷疿媾Ğ䭝伛ᘐ࿢執ὀ羋ḙ粧燛繟仏᷿䎽瞘؟䌕‑垴㾸繍㲃絝綯盷丏澟ໞ䱞㢥洅氟ၗ⾛䄤䄿嫼෠ސᘠᬟ䉞ᰚ嘬ⴎ3㿴怆總ᴓ緹粧礋治ẟ⇞䦟ܓ㬒ᰚ摡羖渲潪ڴྈᇰĿ┿炯⠝們咛䘚㞢坥彸簩翞獇潗滿˿㬝䊚䨘☂封濊澭幐⹽筮禂捛撻䄾唞擺〚ᮁ∃⏳侩ຉᙟ箿瓩瑳呈㠡២ᒛ崐挍耄澀∍᠄؁怆堇ᰁ漈㠇堋㼀㠍ᰋᜌ㠄䀄戁瘇缂☆猋☋戆搧瀂弍㮉攃耇者獌吊者㤋✄;耀粂⨂․䂧ሯ䰀七䎇㲉‽愆Ⰲ7䬃᠂搁7؅?0ਇ怎༃怋䘃ᬄ䀿尅瀉⸉㠌㰏䴃娍礅圅戄थ戋搯☊ᴇ㴃း紁甋搢倵戊愨娪䴥戅欆愡㴁甈⨏ᐤ㠁包戏䨁甇䀶帅戇䀱(⨭倲यਧ琯ᐩ〿〷(瀳〲х戀瀿ᐢ崍㸁甉琧娥戍怣〷〺⚌࠿☋犂࠾儮瀹࠼␡Ї$〼猄砎䨉ㆀ太砉渏吉昄』渂簌Ḇ簏̉㐌စ簈椫㐇䴁ဆဆ樍ဌࠌ嘇ဍࠀ倃琉希倈ఉ倇洎倈㸈值㸊䠉㸅ఈ㘏倄䘣䠅䠷㸂䀲戈縈䨋瀅䰇䀀㨋ᎈ怽‾攢␀Ⰼ Ⰺ 栋䋭ᠼ怳᝭怭箌䈯 6ề堿ᾅ堽笆怈㠉怎漍怍4缁尊缅專䀅䘌䀂⠆戈Ⰾ䀃稣ဿ☈ခ甅瘥抅戉Ⱖ#ᄩ⬅戏匏☃瀸┊〶Ԅ䠵吂䠽䀵ȋᎇ堲ⴎ䐄‹䐆耇㲃мㄠ粇䀶⤇礏耈七Ⓠ䐻礂慮㼊<搎;ᰉ怶㠽怹ᐋ㠹封䘃㠹㠶㠌☊ူ堾䀂渉䀹н伊弍耎䐲慯⠌Ⰸ䐻䋣䐸琮⤄挅ᐦ愭堵䐷㲉愥,ᐲ氎␆氉␇㰃␆᠋Ї氈搄㠶␲㠶ᐉ⬀堆ᆁᰅ؇津#値ԁԯȧ℮сᐆ吶爈猡爅堅搎吲堆ᜁ㠿堉␶對␰琼့␺䀆်圁䰎䀃䐯☈㒁咅戍咃倿☂封甀ⴈ࠹椡甃嘁甀㘁甂䔠倾倲伎о沀夬刭朮㴇⮃琻మ咉㢡椤唋爏䠂ᾍ怩椭⸮⸦ᠥ协࠭䰱ᴁల㊋尮☬ᤇ(䨪ఢஊ㲊䰼溌⾃吆砉氃清砍䠻砊㐀ဎ簅⨌䴂ဎᘂ⠾ဏ㐏簏ḇᘄࠉ樃⠶嘁ࠊ厀栲ఇࠌ栰䠊ఌ栾栱అ栾䠍ః倅㸀䰄簀ⰴన⠇崈吀甅琹䋩縁砇渋瘯മ㞏娫簄భ⤤岎氭᰹⠶庢搳䰍㮎ᐹᐸ‹㠌‹䢆ᐴᐳᾀ䮈紦紪栉䐿※䋦Ȳ栌氊怀␾怊堌␼䜃丆␳1ਈ⸅漍專ေ␺琹瘎琰堵㠈甊㰊㴅္戂फЃ࠶ྎ⪇ㆡ甊㐠侅戎ᤅஅ戇㰩砲त࠿》琷࠰䠲攁倷¯☄᰾〹〠洠䈮〴䴇∶㐁甀Ḁ〸㰵戊㐭昁倰刾戰䰽冫ဉి洍ఱ制е㰂䠱氾䠿㰉䠱ഈ㰳砎戤ḏ砇䠹⨉簃㐎⠶⠵ᰵင帍⠺帏ဎ嘉ࠄ尰ం尿嘂ఁ個洉尻ᨆ䠋ᴋ尻栴л䠁䲩∸㘁々「⠂း縂㴇┇娏㌌ሆ䢃Ȼಇ⠏а栃搴㍌䨺栍ᮁ␡栉ڍ䈎朋䨶㼏栊䰨᠎氅␂അ稍碎᠋稌㈌吰䈼㠱怶搊ᰎ؅吽堍搋㐷県䈵态㐵欅爍吱樾䘆小㐻8琵䈼琺ᨷ䈺䀿␵㬎ေ㰽ἁ稢砺఺岁倽䴋఼樋఺瀏☉ሲгȪ〺ስ戍ሸ࠵刿⢂㨷檂券ड㨲愯戹䀂ढవ戆愥+ᰨ冣刼䰷刷ᐽ㰿䨄㈽砀Ḋ㈷砎 ᰿䠱簈⠽㈷㈾᰷簈琀布ᰶ琊ࠏᰱᨈ尴倌尸㸆尽爲ᴂ㘉栵䠀ਲ਼栿爼ਰᠹ崎̊ᔂ䰅ਸ਼琼溅琿਴㜋ᎊ紤 㬀ȴᒃⓅ☹‍澌儬䰩␣倧∥尡爧‹ᄎ夣,昵␦昱␡昲怹㼎怽樺㠵㠱䘂ᨱ䈰䀂⸄ျ␿䈹䜀搼伄焃值刨зあ琀ሷᰡЀ࠲ध墋ਲ਼࠵䤡Ὀ娢㜮ㄅ〾ሿ娼砲द〰షč㌪䁎〷埩〪␪ᔌЇ㐭焎刻紌倵瘼刴债㨷瘷檆࠽ఴ฽刵䀌䰹簴ซᎋ显瘿显昸┇簸∻☵冃昷昺昷฾Ⰲभ 䨲Ẁ⨸怍ᐡ眍攋ᔢ吻᠋怷㼁ᘼᨿᐍᐍ1ᨽᘶἍᨰ∾䀼嘾甅〽耀徉瘾納瘱游䰳ሽ戬䔢䚎ढл渴攧〼搾ᠿ娈ᮀ耏丵ଇȈ堽弎夥丸昽冭ᰫ怢ᐵȵข常㠰樺吴樳樹䈷㐹⸷=㠻ᘻ䈿ᘿ⸸嘸渰娿ေ甊ⴡ㘲ऩ嘱甌侏㸸戲䄫н㸼䰪Ⱖ⍇ಎ࠳㨸㨿栾〳㠅户⤣戸砂ठ㔯┫搩尮䔧瀼㐦戽冯㨷㨲Ľ冢䴀ଆ澁瀾⼇㰨娦⍉⼈䄾儨㾉䄱࠳䄰昊稰槥䀶Ḱ䨽ȁ帰丳☰䐲※䋬帿✀䮁抉氭丿冈␆Ễ愼朌⨸⸵᠊怶4䈹⸺䈵尅ᘶ⸇帺਌㸳␴䄢䀎㸽䜀娵㘲Ԋн澉 䔅戆刼㨳瘺⚂㨺ḱ⠍䰉฽㮁愽☱㜃ℸȻ䋯儸帾儦㰥ᐦ㰡洢愼ᖃ堳Ⓛㄵ%ㄲ挅愺丄搈䈱㈃帾ᘺᄱ܌ᄺ㠃ᘸ䀲㸹ᄿ㠰Ȅ渳㰵嘻渹倷娽澉〥Ă儴攪紅戊第儿ᤍ⠱甏␨㒇耂儲䀣㘺渄䀪ℽ儱ᠱḽ㮀焴焰ㄶ☄丽㞌椢⤸㔣ฌ⬏ᐭ怤थ显攎大䀰椼ᘸᰊᘰᄵ怴ᄰ㸶ᨸἎᄲ琺㸼ᠽᄵἂઋြ⒂娾⼋㸽冬⠵嘵ऴ帼紉㘾࠱娺฻䤸䀯䤰ሎḰ猋䀽耆椿ᠽℾ䨻ℱ攋夻䌄笍耈́㺉Ƚ昹ㄧ䀱㤸椮椶怴␵椺␳椺⸸㸵␰᤹ᨴ᤾ဴ㰊圀㘶∱各娰హ᤾㨰ู㨶Խ㨸失∸㐧唧र䤽澄洎渿☃ల戳ļ఻〸ĵ听Ľ娱䄱䀥䄻㎃䔼䈧䔰ℼవ笈࠺㐢⪊ㄍ怠䔭ఱ┶%┳┺夹䀾稳䨀㈹砇䘳昇氺簎㐄ش᰾⨂᰽簆ᰲ䰈ⴉညⴏ㸳طᰵ琏ع嘋⠸栱父ᨅ父栾䘷尽核䠃䘿栽稱䲤䰂㰾䰬☰嘼∶⠎吮䰹㴍紏䘽嘂倵䘿娣㨱ᔾ布ࠆ倎紀明縄ာ̊ᡨ☽唴㘡崍̏㰺ḏ̂⸣⨇甿ᔰ㐀䐁稥䌍Ԁᴍ嘪䘴ഷ!䌎ഴⲆℱ☳夼䰯ᐧ㤺䨿簴ㄷ☺‴䴲䴺䐾㤽䀤㊊帽㤼椫㤷䴶᪉帻愸␿愺⸸ᄹᘻ椾⸾ᨹ礻⸶㰳ᨳᄷ宄Բप៯☀戽渼倱Եహ渿☊儷㨵ᬠ倳〸ℽ࠰倱〄䰲ℱ฿䀈䴼ሿȩ抇ж䴸㤼ㄼ㤵䴲ⴹ忡Ⰽ椅⼅䈆愳厍崰礷愱然ᘸ༂礳ⴶ礷椶ᄰऱᄷ⸼ᤰ破嘻ᄻ琻洨䤸津劅砲簦䀬ᤎ࠰⌃࠽☯熏☇墀଀̳䤳᤾⺁甅瀻∯☁̳紵̺瀿⤶+ऻ瘿琿瘼䌽ރ⿯┶਱甏匌㘺㐢攣࠹ഃ䌷䌷ᤱὀ㴳ሼ┼ㄣ࠾ᴱ甆咄ĺ指Իľ儫樄䔹刾儾儨ሱ倲失∶娸࠰䌰ᴼᬂ房䰲渻戽洶失夻䀅夸䨼ᝠᤎ弆䨽搴㤳昰㴴按䨣㨍⼇崶ᐼ匷栍愶焸樲㴾㐽焻怂㠏怏怼〿䘈ᤴऽਲ᤻㠌␫䐹洵儇ሶ䀦愬㐯ᐩ劃࠷䄿᤾儯墏䌷ᰪ爧䲁甌䄼澊䔨猷᤽娽᤾儣栍瀵Ծ㨺挲栵渴䄼椃&䈅Ⰸ椂戴ᨅ倰̺爠㘡爨戸稻犋嘺Ժ䌾԰⬴ℶ฽ᴿല䐋䰆⤲ ḹㄡ尫⤼甍瘡忭䔵㤼椹ㄯ⬷ಃ☤欿Ⱦⴾ焵樼礷ⴿ帱㴿欵㴳䈳㴴洰渲洳⢆⍄愎⢫㘴⊅ᬱᢅ䬲तԫ埫䤦紾洽㸯☆ఱ∾瀅娺షಏ࠴䠍⌺墆㎌挿洹刱Իᤶ⌲଱樃挸䌺̺㐡ା࠾瀍瀽挾戹ᴹ఺ᴾ䔶䄳嬂⬴噆ጾ⌁ጸ㨍爮欳氩欳ḽ✆ 欼ܱ椄猻⤱昼ਢ攄椾笎夯ܰ⸺焼⸹椵ⴽ椾㴸㌷怽⸰洲ᄾ㌲☿㴱㸺噋䔎猸大㌳㤭ᡃ䔳椆䀬ဢ澇䴷㬱猳〩ଳ瞎爡檪砶嬵ଶ厌䔱洃࠸ᴿᄷ䔿ܼ夽愂᜶⌼㘾࠿琩᜾娽愂稻娸朿䌰㨵ᤳ㬽㘷ᰡ὏␩ⴊ娸瀻昵圸儷㰡圷圷ļᴱ甏ⰿᬿ攧渷倳࠽า昷朱Է⌼⒇㘿␯⤿☄搵⮏笱㮎⬽㮊䜽ḿऋḹܼ椣眳猄笇攀ⴲ欴ⴺ༶ⴲᘴ礵䜶㴱⸸ᬿ匰်㌵礴✿唻礰甀県Ị洱∳̱甂 ረ㘱紵細〻∯搮ⴏᜲढ㐣箊ㄆ㐠洏砵Ⱛ䰪笷Ļ⼽朶挰儴帷總圷挿Գ笺ጲ放砍氱攲㈷ഏ氱㈼ᘌᰴ⠳簊⠱᰹ض簰爾琉市爰䘻ᔴ䘸㬳ଳ栶ఋ爲㸏爰娈ਾ唸〉唹ᘦਿḃ嬴⸩瀌✹伾⠉夾℺弉༵ℸㄲ崱䴻携༲厏䵃崷Ⰻ丰氆缺␆⨻ᐺ政ᐽ稃⨻氇⨰؅帲⸸㌿᠋㈄尌堄ᨹⴻ䜶⸹欈封⨭㐲尋°ᬿ¾礴琰✷焻㴳礶䀊ाᤲԏℨᐩ爊砰ԨȨ㘲㜠ሪ₷猺⌰హ紨琥㘭吩笈вชᔃ࠸牎笧瀸ጾ洶朳砊㬺㨽ସᜳ碅㨻强眼码ж⬿瀉䞍缿夰缷ጺ崳昽缴攂∸椄䜻⼊傸猬稍ᐴ᠁氂᠅⨱䬋⨰搊½欳匷᠂樻堋焴㌿䜽㴶㌻䂱㠈∾ဿ礴砾Ⴜ䠻甉䨁渁稸Ἰ㼼簅攻䠳改㈲غဆؼᔰ琊ᔱ⠿Ἳصᔸ倂弾爼䘸唶張弱䘻倇弽尷栰㼶ऴ㰳ᰄ☶ᬺ⠊∴电㰲̆田⠁电̄䘣̈⺆ḇ甹Ḏኣᴹᠻ䀹傴崸举䴼丳㤸梲ᄁ⌶༼䜹ㄡ䰅ᐱ␡␌᠉⨽氄½㰢³愽༷°༆؉セⴸ伲㌻ᢺ伶㸲✵✇ᨹ梲炻㨴昁炻吏缹稸㐌㈻稲Ἵ放⨈ᰵ㈼ࢴ琎ظ樋Ἷ㈳ဈ爱琇سࢶ洇ᔿࢺ核䢼唻栶Ⴖ唶䢻䘳炵䢲漃崄⠋䢵ᴃ刬⬢䴽氶⢷㰿枀簽Ἳ嘬簻愅ؾ簵弧⢴⤶䢋梿㼾⤲梹⤸䀡䰃ᝧ》Ⰹ栉缳Ⓥ䒳缳傾⨱稰シ␄ス᠍匽帲㴽ᢼ㌾䈸✿⒳⸸✿ザ䀲墺圄Ⓘ墴攲砋㰃墽点䢼ἶ㈰ضἴခἺؾ㢺ࢹᰱᒾᔻင爻⠴弳ᔸ確弿ࠀ䢹弶碳弹㘂唰」㸃碻尨䐏㴎ി娣̿ḋ帇唴墹撻఩ᢡ㴆甥㴎氣̿瘀⤸ܻᎄⒷႾ䒸缺梸༳怢䈍冧䀾ⴄ⸤̼欽梴ⴽ耇璸素‽傿梳ᐸᢹ稌ᢸ吶ᢽⒾµᢱタ⒵シ䜶䈼撳䂸ҲऻᄺႵ㨷ష瀶┲ጵ儽㼰䴶䢋璷Ƞಶ䒵⬰༸䀮ⲿ璹ᲈ愿ഢ䐸಼待᢬沶刉಻傱⨳ರ吱᠏氊コⒾス㴳焰墴撽䂿怊撼洶☊墼Ҿ䀎椨㨿☊圱劏☉Ⱗ悴㚃ޅ戊灁岴Ⲿ眿漵氰簄ἰ㢴ᒶ㐌㢻攺㢺ᰳ㈳Ἶࢳᒻ㢸弰尸咾㔷ࢶ弲䘴唽倎碹咴਱唰ᒽ唼⢻唸ҿᨺҰ簎ұ⢵ұ㢼䴇ᰧҷἱ䬨䒵Ⴓ䀶䢆沰㠵ⲿ眼場㍀䊲ȿᤂ璾傼⢉圵璼Ⓓ沺⒳墾⒳氊ᢼゾᢱ椳༱¼䲾㠺Ჳゲᬷサ䲼后ေ㒰娲璸䤳簪漾㢿☎⪄ᘷ瀶ᴼ‮ణ䔿抰ሼ圴᜻琹尪炵ᴷ笷岲᠏撴㐄㲿稲㲳甸ࢶᒶ㢳ḅ㲾⠳㲰弼爿㲵ࠄ咴粲咲碶咶粱咷倏弳咽粻䊲㒼栻䰯Ȭ᰻㊶㒷㴼押㔲型䊷坫㊰璲ⲵ眶䢃䊹戺璽Ⲳ䊸箄⒲ᄊ㼵ą䊱䊂瀆㼷梱刅沶Ⓕಷ沿⨰Ჸ䲼缇Ⓗ⊰伿焷⊲伹Ჾᬺᤵ嬍ఴ笱瀄㬰匫娺悸》ఴ漵崩挳璺ସⴠ暁抿ȫ䤫吅ሾ⪿悻總怬䔩⪶ର稌䔬檵㨄䂡✶,ሴ㨽㘲ኻ䄼ሾ挾⼌ሿ簉ాబᤈℷ琣᪹⮈࠿ᐦ欸Ⲻ⚌媼ܺ媵࠴ኺవ璿ᐤ縼⒋媲̾朿〆⍎኶䤾爫ᮋᬼ䤳璸䠷嘴㪽ጮĹ嬷琅戂㐢ऋ㬴窹琇檱窵䀪ㄍ媰వ嘂ሷᄳ瞀ڶ㰢䨧猼笴ഩኽ擊䠻撼ᴥ+ࠫ瀥椨墁઺․㔱䠺-⨂䚼∸漾㄁䆂㼴瀍䚳箋䚲䚳䴂ળ䄣縏䚺瀁ျ⠴ḇ稴朥稰ᒸ劶砸ᔹ㲻唾☵犼ᝢ⚷犼䊱䨾夢⚳䒷理િ҉币ಽર⊾砄⊲ᢴ吲ケᢼ㴴ᲴᬲᲶ䪶᲻ス䪰抸砹庌Ⴐ倀Ⴑ儽଺縼縳抽撻刳㰉炷撰㲻咿ኺἰࢾἿ改ἴᔻ㈽ᒽػᒷ㢽ࢿ⠸䘿劺尺咱尾咶䢱碴娆㊰㰱崆⌉眽Ⴖ䢉帅搴堻暹ㄠᨃᝣ〳┴ᚾ愽┵傲⨿含缽ರ½⨷಺⊰䲹䜹⊼Ჰ㌷ᘾ䪼伸洴ᠷ䂾嚰娳㊱抱␭紼ᴃ࠾笱值沵〷埥抲ᬨ嬽ކ㪵漻᜺᜴瀻Ԭ樥㬱ᜱ〃࠸璇窾䄼ẽ冧┰攳࠶眴㚶䠵炶㚰ᒱ㚴㢴劽㚳⨁㲲ࢿ㚿ҹࢹᔾࠍᔻ劸粻ࠌ碱ᨉവ倁栵咵䘹碹䘽碰ᒱ⺷㊸䜃尠ặ㒳⺷ည瘆਴ິ㤅з儸亴械㤰傴缺䊹纲傼㟩ԅ抏ຽ䐷ᰧ琤Ʒ䊶ᚷ缱ᚷહⒿ治ᚻ欷怂䪶䈺䲵⸾䲾Ჰ吂⺰炻ᨺ圈ȩ琠Ա㰆洵⾀漸檺䔻⪲⪻瀼⪶⪸₶䨋琿ം〡⬋ࠤ଼ℵኼ㚽墰ἷặኳ䠾㈵㚺ᒳ㚾ᒶ励ؽ㲸皻㲽劳庶爿庼粹皳爽皹䘻皳ఃᴉ㺱娀犾့䆶ᠸ璳㼰梸ƹ椄䊱ܰશ梽冹崾⼆Ƽᔡ樂ƻ✂ㆱ␪琊ᚰᢷ傴ᢻ沷ư䪰䆳ᰏᚷᢰ撷焼嚱䪼⺵ᄼ墳䪽ဿ⢁↼ж圱✹㬵砵㰡抵Ế฻ʾ纶ⲹㆸ嘎ຽ⬴ⴷঽ␯㞉㲮ㆻ䋯⾂三徊亷ㆳ沸¹亵⒱䜱⊴䲷亳怱䂺⦿ᢶ䪵䪹㌽⸈縆冰↲Ⴔ縧᪻ᰧ唄㒉ి┠砌䔾攧䬷ނ↼檽₱抿㪻䘽↺ᜱኲ憽ڽኾ䚾崈㲽憼ᒻ憰⠲劺庱ᒾ庵ʵ⠵势ᒳ励ᆻ嘀㊸㺺粲㺾粺㊵碵粼冸ҿ⦱犾ጹ冶䢉䦵线Ⴑ຿ጹㄭ㦲厎瀄⌲治䞌禽尤亽愶␏䊽ƹ氉ᚰ⦿ƾ⊹ᢼ䪵⊲䆳⊾䆲嚽熼स抹琶墱ނ⺃ူ䖾戾㤣ဲ䖼঵ᜳ↶ࢶᦻ笱ᦶ憹氳ኹ憿墻ᦴ暲㢴ࢴ妸ᆹ㢼ᆹ⠻᰷ᒿ㢺皻ࢹᆳ妱張皼㊳皱粿皲ਹᘣ粿確㰵䆾㰷ֱ⧨⢴ʻ㰲ʼ妵崋Ҽ瀊妱簽঺搹䞎禺∽暷冹ິ溏ᖿ㼈愴䴠଎缿䒶匲ㄱ喰㌉ƻㆽ沾亸ゼµ亴⦼ֲᰁ⦾熽ケֵ熲撶嚸炻ֻᲿּ䔴䖷檆䖺⚁疲䡭ľ↳ሻ㊷溱溱挼朼⬷漷䖿刱明放㚼▸ؼ势憺劸簾氥㢶ᔲᆾ妷►父皸斱皸㊲斿妲㊺䢱㺼㦼㈽斶ᤠҷ斾䰀ᖸʹ昌ʽ由▾ʲ簺ʱࢽʺ纲✃়ᝯ㌩喳㦶璳纱璾抇喸嬉丽ᐪ績䦴㍍ 縱沵ƶ人᠏䦿ળᚴַᚴ䆺ֺ社⦰嚰䀷㖹䲶ⶽ䪵㌹䖼殄ڹ⒥☊縍娶ఫ朱甍ᐥ嬻漼ⲱ㦺Ⲽᝪᶾ沾ܱ⤼⢃㶵堿㞉琡昹䠤琫ᮌᶾ夫夊綾綹瞌亸䮂Ⓕ禿傻ƺ㖸⦶³亲⦲嶶⦰⺹熴⺿㖱嶳⦾䀁㨎刴榼䔲榾㟠倱榸ㄅ榷Ά↷⼹⼼ܻ埫犂〳岹Ⴑ况㶹䧭綾爦綰刋冿㶵ᾂ綽⎻綰粋〬紉綰禺朰㖵಻䦼㖱Ⓔθָ礱㖵㈈嶳䜳λ⊷ξ嶳熽䲽伵咃溳⢷猾抺ᦰඹ丱ᄬ戺⎵া⎱暹⎹掸喿⎿Ҋ掰粎䬊禱䊄㎾ᶸ㖻ર熿掴熷ᶸ䆻亵ξ␱ᄻΰ墽⦻熵㌼㐫嶸䌬厳᤼檵᪵戍笢䔣࠼㐬甆〣縺ጴ䒽夶䢊㎰䦳Ⲿ䬏开稅梼待㨅掳સ⊲β⊶θ䪱βֵ㖺䆹䂿ⴹֿεᎿ䂰娺຋Ԥ岵崬檹঺⬹厲ຼᝤ䮻厱䒼⢄䮴挎䌰䮼⢂₵Ⰼ䮾ᚷ禶䮽ᚶ⊸Ꮏᶷ㎶熻䮵㖱䲱Ჰ疺✳⢅疾ါԿ⢍᮷琫᮱㶰ܹ㦼ᝡ殱✋ጷ㦸傳⬺殳䨹〯礼㎿҅☸梵ા㎺䮹㎾䮰Ꮄ㴻㎹μᮾִ㸰⮹Ꮍֱ琱伸梵撰়娴瞈න∱檷ᦵ玻↾ᦺᰣڲ㚱憸㈿ẽ඲ᒰ妷඾▰䶲ᔱ劲䶵ࢽ庰碷庽妵䶻妺確斷ᆾ斴㦱䢸䰀⠋粳ᾈҼ炾暻⮹䧤㮶⠀殾璹䒶➺∻宻梾掼椪紪䒳ㆽ掴㖵ᶱ亳ᶿ段㮲熰嶳䮷㮱礰箾᮰䎺玻⦺☰ᖳᎼ渱᤹箵挹䖻玲圼଱墻岶රẺ޵憷炳憺㲻඲庲暶庾劲ࢹ劰䞾帏▷効䶹爽䶳ᆱ䞲䢽䘽䞾㊻䞰☳斷粴ា☾ஹጺ➱␪䒽ி冰架瞹梳ᝢ埦殱䊇瞵➏ਣ኏䮌⒢〢䄩㺃宁庈紽是徊'瞰Ᲊة㣡岍㺁琦侯຃ᖵ簴䪈ྐྵ瞸䀧瞺䦹岏瞿厾䄌㊄犈ᐢ䀠㸭ሬྶ*ྲ攮ྺ暇媏ⰸ氹ᎊ㲆㾌㊅྿䚀娺窂䟩侻儴䪆澶㊅家瞂⾹㨂㔉➏➸䀭ᰦ᾿掄澳$氶䟢氽Ᾱ爡⾶樫ᖇ䚏戉㶵厴判徻侵ᾶ唎ក䮌䈫犱ᾴ㾵䦳央⾰㸣ء澱徼宱⎱〉犻侺㾰粊 㮶Ể羿ᒁ澲咂獇䄈ᰪ愃儾⡫洄䪎羼喾琣ᝮ優羳Ⓨ~ᶼ䨨ᔩ⤨䨯吿┦㐮ㆊ広它ᏄȂᎇ䄋殈䄎…塨 Ὲ慉࿇傉篅悅瑡厩欪ↂ㮌塌紧ஂ⒆洎㧄斌涹ȋ⎎ᔎ᪃䁳Ⲿ儦~qᾶ入ળ{ԭ䀯w℄䁽ᖍਤԧᰦ愯ࠧ攁洩ྻ䚆䁱吁䁽殅䁴參柪&全侴埀჊È㦅劮⁷Ⱑဩ⁽埭ⁿା匃⊠孁燎ᔬ➶ஂ恽抎‥rv兣ᝠ\"≏䬾冐⸀⩎ࠀ⩓だⵯひ㔲眰⮠Ұⱺ؜Ǧ㚳囈㋶焳ガਢ㍵ㅰ⤠Ɛ⽰⶝ᜡĻ凚䟏㊴׬شଠ卌ᛁΞ䊐⫔♸᜞㉁ㅕ᜸㚀睐⤎勐⺣㇐⧌ྐⷯ䦐⦷†5㡉剰㑈硍䁈ࡉ䀡硎ࡌ祓ࡈ怠䡊䡉я嵔翭㪔䑋ࣤ䐠œ䟩 㑋ڗǗᑎが᪕ぎ㑍柨㑉䯄†䩐俩ⱏ燓㖨¥⠲䔤潓'爦㺗⥗⢢䑋ⲫ䒠⒧׭撡䠢க塏ⱉ噯ⱎⱉ屋ⱉ屏䩔汏⊣硍⬳汈᱋欩్兕焕᱉忮ݫא届屉嘩ⱋ䩑MɈ㹓‡䏐俪䉏燕⬲礢䂖潓⮭撥ֳᘨ䒣䂬㒥≋瀡⏔毗⿮恍䉍焀≎ᩐǥᩐ䮦ِ㧦氅ٗ籥㨣ؠ歓Õ㹅籠≊፮Ⰴ㩗庠疠⠷䠢ࣖ䋰䐢俵礠禅樧┥嵂ᨧ氃ᨠ䠤楐䠣ᝒ㓖坕䐡刢䣒ヒ㖣愗䄦औű牏ِྤٗ᫣¡ְ¥⯴䚦੏卓੏Ր䩈な约䩍䩈プ䩎℡အᶮざ縵⩊ᙄが吕㖩䶒╕䉉噭䉈ཐⵕ溨〓ཷ睓妰ᇒ嘓䀡㬪ᅗວ㤡睶␢⪗䕐ᘠ崡汊录晓ᠡ䙈壕⬶ล⚣秐禮儤吡䑎玣穈ᨖ䱏ר㮑࿒║晉噩晉䯇到䁈〪㔲叕⬲㊢ȳ⥐Ŗᯃ≏繒⡎忯׫䨠Ⴅくᙍ柮䘰◗〠ࠠ俫癋䉉㦵噉戕౎Ŕ㙎才్痓㙊㗒㼥が้噬๋ᙏᑠ俭㞡㲔⩔栢ᒤ畑忖ඖ㙎矗粠䰣ᴠ么礡籎恋⹍焆័缥碠ṏ߰၊࿱巳㋶U嫵U橊ؠᑉ倵㞡Ⰴ氀瘤攠䠧䀠ʥ㼡ī䚩嗫דἤ癈㬗峪咭攥⓬آ坨噈擩䥗⤗⹈Ფ湎湍䧳≋ᴣ翬ᒬ•䀡碧矬⅋䅍柮簪ⅉ䯅ᗨ㚐俫ᅋ绮炪䟪湌潒ቌ否ፑ岢㙊晋撤克ⱂቍ䒀橈㛧቎ⓤ剏纠疡剏ḥÑ戁廤㉏昤ડ匠䠥㉉巠牊䦡⩍牊绐੏㛧橏漤ᩈ怣堦ᩉ㼠䠣ᩋ䩍䐠⩎婎⩈᝷婊⮲煎㡢橌⥍㹋အ⥍੏ੌ䩍ᩉ䝑䩍楏楊⩌疕⭶᥋块ׯἣ慏僃ㅉ噫ㅎ㡎奕⦩穉割㡊慗绮榓灌咦⁉䫖☯縦南㨥Պ䌆c恊偖䇱揵⨶桊᫕桎㾠偈ג偎殡偋ᡉ摇┥絓埫ⓡ煖欢╖呉L╈㹕ՌՎ穋墫幗啌㥗Ո⦔䕏㼥䙍䕎恍啈⑏恉ᢴ၎冰啱桎疣桌ؠᡋ敊ᡈᕉᡋ檒ᕉ⥁ᕊ䙋ᕉᇡ亠ॕ塎啌䅌‡㕈㹓呈㕈義櫪ᦱ浍㕎炨䕌硊䕉ࡏ㮫䕌ὐ╏攣畍╉桗╈甴敉廣၉敏桌ᡏ度ᡊ⊕偎ⷕᾀⵏ㥖渥㘦ⵎᐠ䶧ጢ═ⱉLᵎ浏╗䅈ᵎ䍏䩑ᵍ㑍ย畉Ⴌ嵏⫕畍昁╍こ幏けளᵱ൉ᮣൊ级㵎䇤ᕍቖᕌ㈔ⵈ͏ᕎ║͍塏͈浉浈ॐ◐ ᪭⇴ᚭ⍓ᙔᗾ᫓៓ᚓᝠ㨉㣩᯷塲ƹ妁ᑩ䒻夦ēᒓᘯ期⟌䉫ᚓᓫ叴ƸƸĪ娼䆓秾ᩋᝋᖰ䎥᥀ƺ䋩墋ᖟ婄晀Ћᑋᗒᰄ᫋ᐲ⟋ᚻᕇ宋ᝀʣᜫ勒ᠻᓶ⑛ᒻᝄϵ䘩Šfᖻ᠀䌥ᙻᛛយϛ᚛᝻៉ᗚ̠ǻᚄ狒ᨛᖎ'ᙛᜇ摧ᗛ៙fᓛᒺ㢀ʛᛂᮻ᠍៌䁧ᝇᘧផ᫻ᘋᛄ̈́·ᓧᒠᖇᗊ㣇ᑞᡧᖂ⋇ᙍᯇᔛᜁ㉷ᔡℇᓻᚧ᠇ᝄŷ᜷ᒍᑗោ≇ᑅ婷ᛦᥐ㡇ᓋលᕕ៷ᐷᛡЯᒛᔲ̇ᓗ᝽娗ᕚ᯦ᨧᔃ墁᧯៕䘯ᑋᗆ᤯ᗋ៷ᒏᖋᜧᔋᘑȋᔏᘐ㫧ᒏᓫ只΄̔䂀è䇨䆛ᖏᔹ䮿ᙿᜨÿᕯ᝗ᖧᜓ੟ᔻ䍟ᛨ䂗ᔯ晀ʟᕿᓟᖿᔸȔ䌡ㅄ䗠ßᗿᑻᜁ㏪ 埠Ơ啈䑠唟ᜏᙰ䈇᝽嫠嚠喇婀噠圿ᒠᒀ埠喀唱ᤠ呅尀啀囿ᗇᜯᚪӠ嗠喰囟ᘏᗀ嗄᪰唀問២ᥐ唟ᓫ卪ᚏᝠ唹䪐哀嗚ʙᧄᬐ圀咍ᚐ咐喐咇ᙸ䉄ǰ囀吨圫全喭墠ᕨ哫匉ឨ嗷ᔹ䣈嘐坥ᝥǄᢈ在嘟ᓈ坈囈咯ៈ坨嗚˦ᔈ土ᓫᙸ䏤^ᭅ͢ᓷᙰ嗏ߌ䇸嚸堏᝾˩壘呈咍ᓘ嗭᪘呰埿ᛍ᪘唧ᛀ國᝽壨Ĥ哐嘅ᤘ咧䔸啰咒㧀˘坣Ϫp\\䅴Ǝᐨ䊈ŴǒĴ䉐Ĵ䃣ƶ⑄喘嘟ᑛ㡞᧤Ű㫤Ɋð㥠周坔䆴噄t啴圤圓ॻᔸĲŔĲ ©ड掸洠汴洣㈡णęढ㈡ठ!⒩ť©ŕ䩠,©ƒ©l©ũ© Ĵ䒠締‡ോ牊†甠䒠 橤䄈晤䁢㛂㙤䀠z┸憔㪵ڵ䬵ỹ段䪵ߦҎ笎檵㔵㺉㦎枵⚵⺰ᘴݱᗀ䌰≠旖ᢖ⽒㛰Ꮰ≠ŉ᭠䖖ἰᘞ捆珠盀≠楠≠䦀䝐∀ᬠ⨅ᄆ䆾危᭠礡ư争瞵旮粜崙➵绹啁䷠䩠匮槠矮缵渵䟖ት㉵ݱ崅田况㯠≠碠㠠ݱ眰䦀咠䧥ᦵ抐ㆵෑ᭠况⯠≠咠ᵙ䶵᥆ֵ犈岠㭠尅ဠີ⣠䮵劙᩵᭐ݱ䢵突䕵牵ߦ攰㥀創࣡䩵᪵䐠䵵⩠吱䒵ٵ㯠斤䖦ᙵ⨙㍵≠癵煁ဠ乵穰ἰ眰䖦ŵ䑉ŵ檮᭠慵⒰䫖兵ǉϠ䳑煵癰罵᭠䥵㘰烀亵⣠㽵挾䪁᩵櫡ᕵ㯦͵浵ㄸᱩ⺅屌㐙દ墰᫖梾徖႖Ėᤙ䚦枙熅杖宵䱩潩⎥綦ᓵ⍒䁑烩翹央ጉ⤐佑䮥䍖ڹ䗁䜶棸㢖㯮⇄磅厀狵睠ⵠ你⥠砀孠㹀㌥傅⿁ܰ㕮暆א⇵毠ᇵ惵䕠ጠ⎵廵৵ǵࡰ窆灀犀岠ᚠ斅◵绵⧵㗵ᨖᦥ瘮珦庂⫵拵➮狵宮
... [48443 more characters cut, run the example to see the whole response]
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
{"type":"response-file-analysis","format":"json","id":"1","results":{"parse":{"files":[{"parsed":"[1,1,1,6,7,0,\"expr\",false,\"x <- 1\"],[1,1,1,1,1,3,\"SYMBOL\",true,\"x\"],[1,1,1,1,3,7,\"expr\",false,\"x\"],[1,3,1,4,2,7,\"LEFT_ASSIGN\",true,\"<-\"],[1,6,1,6,4,5,\"NUM_CONST\",true,\"1\"],[1,6,1,6,5,7,\"expr\",false,\"1\"],[2,1,2,5,16,0,\"expr\",false,\"x + 1\"],[2,1,2,1,10,12,\"SYMBOL\",true,\"x\"],[2,1,2,1,12,16,\"expr\",false,\"x\"],[2,3,2,3,11,16,\"'+'\",true,\"+\"],[2,5,2,5,13,14,\"NUM_CONST\",true,\"1\"],[2,5,2,5,14,16,\"expr\",false,\"1\"]","filePath":"/tmp/tmp-688562-QoScx7w64rOn-.R"}],".meta":{}},"normalize":{"ast":{"type":"RProject","files":[{"root":{"type":"RExpressionList","children":[{"type":"RBinaryOp","location":[1,3,1,4],"lhs":{"type":"RSymbol","location":[1,1,1,1],"content":"x","lexeme":"x","info":{"fullRange":[1,1,1,1],"adToks":[],"id":0,"parent":2,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-688562-QoScx7w64rOn-.R"}},"rhs":{"location":[1,6,1,6],"lexeme":"1","info":{"fullRange":[1,6,1,6],"adToks":[],"id":1,"parent":2,"role":"bin-r","index":1,"nest":0,"file":"/tmp/tmp-688562-QoScx7w64rOn-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,1,1,6],"adToks":[],"id":2,"parent":6,"nest":0,"file":"/tmp/tmp-688562-QoScx7w64rOn-.R","index":0,"role":"el-c"}},{"type":"RBinaryOp","location":[2,3,2,3],"lhs":{"type":"RSymbol","location":[2,1,2,1],"content":"x","lexeme":"x","info":{"fullRange":[2,1,2,1],"adToks":[],"id":3,"parent":5,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-688562-QoScx7w64rOn-.R"}},"rhs":{"location":[2,5,2,5],"lexeme":"1","info":{"fullRange":[2,5,2,5],"adToks":[],"id":4,"parent":5,"role":"bin-r","index":1,"nest":0,"file":"/tmp/tmp-688562-QoScx7w64rOn-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"operator":"+","lexeme":"+","info":{"fullRange":[2,1,2,5],"adToks":[],"id":5,"parent":6,"nest":0,"file":"/tmp/tmp-688562-QoScx7w64rOn-.R","index":1,"role":"el-c"}}],"info":{"adToks":[],"id":6,"nest":0,"file":"/tmp/tmp-688562-QoScx7w64rOn-.R","role":"root","index":0}},"filePath":"/tmp/tmp-688562-QoScx7w64rOn-.R"}],"info":{"id":7}},".meta":{}},"dataflow":{"unknownReferences":[],"in":[{"nodeId":2,"name":"<-","type":2},{"nodeId":5,"name":"+","type":2}],"out":[{"nodeId":0,"name":"x","type":4,"definedAt":2,"value":[1]}],"environment":{"level":0,"current":{"id":1663,"parent":"<BuiltInEnvironment>","memory":[["x",[{"nodeId":0,"name":"x","type":4,"definedAt":2,"value":[1]}]],["#sink:output",[{"nodeId":5,"name":"#sink:output","type":4,"definedAt":5,"cds":[]}]]],"globalEnv":true}},"graph":{"rootVertices":[1,0,2,3,4,5],"vertexInformation":[[1,{"tag":"value","id":1}],[0,{"tag":"vdef","id":0,"source":[1]}],[2,{"tag":"fcall","id":2,"name":"<-","onlyBuiltin":true,"args":[{"nodeId":0,"type":32},{"nodeId":1,"type":32}],"origin":["builtin:assign"]}],[3,{"tag":"use","id":3}],[4,{"tag":"value","id":4}],[5,{"tag":"fcall","id":5,"name":"+","onlyBuiltin":true,"args":[{"nodeId":3,"type":32},{"nodeId":4,"type":32}],"origin":["builtin:d"]}]],"edgeInformation":[[2,[[1,{"types":65}],[0,{"types":72}],["built-in:<-",{"types":5}],[3,{"types":4096}]]],[1,[[0,{"types":4096}]]],[0,[[2,{"types":4098}],[1,{"types":2}]]],[5,[[3,{"types":65}],[4,{"types":65}],["built-in:+",{"types":5}]]],[3,[[0,{"types":1}],[4,{"types":4096}]]],[4,[[5,{"types":4096}]]]],"_unknownSideEffects":[],"_ambientAccess":[[5,{"reads":["#options","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}]]},"entryPoint":2,"cfgEntry":1,"exitPoints":[{"type":0,"nodeId":5}],"hooks":[],".meta":{}}}}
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
{"type":"response-slice","id":"2","results":{"slice":{"timesHitThreshold":0,"result":[3,0,2,1],"slicedFor":[3,3],"freeNames":[],".meta":{}},"reconstruct":{"code":"x <- 1\nx","files":[{"path":"/tmp/tmp-688562-QoScx7w64rOn-.R","code":"x <- 1\nx"}],"linesWithAutoSelected":0,".meta":{}}}}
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
  :signature          Inspect and extend the signature database: `query` (identical to :query @signature), `info <name>` for where a function comes from (identical to :query @function-info), `add <path>` to mount another database/source, `download` to fetch the full-history database. (alias: :sig)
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
{"type":"response-repl-execution","id":"1","result":"\nIf enabled ('--r-session-access' and if using the 'r-shell' engine), you can just enter R expressions which get evaluated right away:\nR> 1 + 1\n[1] 2\n\nBesides that, you can use the following commands. The scripts can accept further arguments. In general, those ending with [*] may be called with and without the star. \nThere are the following basic commands:\n  :controlflow[*]     Get mermaid code for the control-flow graph of R code (star: Returns the URL to mermaid.live) (aliases: :cfg, :cf)\n     variants: :controlflowbb[*] (:cfgb, :cfb)\n  :dataflow[*]        Get mermaid code for the dataflow graph (star: Returns the URL to mermaid.live) (aliases: :d, :df)\n     variants: :dataflowascii (:df!), :dataflowsilent (:d#, :df#), :dataflowsimple[*] (:ds, :dfs)\n  :execute            Execute the given code as R code. This requires the `--r-session-access` flag to be set and requires the r-shell engine. (aliases: :e, :r)\n  :help               Show help information (aliases: :h, :?)\n  :normalize[*]       Get mermaid code for the normalized AST of R code (star: Returns the URL to mermaid.live) (alias: :n)\n     variants: :normalize# (:n#)\n  :parse              Prints ASCII Art of the parsed, unmodified AST (alias: :p)\n  :query[*]           Query the given R code (use 'help' for more information) (star: Similar to query, but returns the output in json format.)\n  :quit               End the repl (aliases: :q, :exit)\n  :signature          Inspect and extend the signature database: `query` (identical to :query @signature), `info <name>` for where a function comes from (identical to :query @function-info), `add <path>` to mount another database/source, `download` to fetch the full-history database. (alias: :sig)\n  :version            Prints the version of flowR as well as the current version of R\n\nFurthermore, you can directly call the following scripts which accept arguments. If you are unsure, try to add --help after the command.\n  :benchmark          Benchmark the static backwards slicer\n  :slicer             Static backwards executable slicer for R\n  :summarizer         Summarize the results of the benchmark\n\nYou can combine commands by separating them with a semicolon ;.\n\nCommands that accept a file path support two path prefixes:\n  file://<path>   run the command once on the given file or folder\n  watch://<path>  re-run the command whenever the file (or any file in the folder) changes\n                     Press Ctrl+C or enter any other command to leave watch mode.\n\nYou are running flowR v2.17.23 (use :version for details). Check for newer releases and per-install upgrade steps (Docker, npm, source) at:\n  https://github.com/flowr-analysis/flowr/releases\n","stream":"stdout"}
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
{"type":"response-file-analysis","format":"json","id":"1","results":{"parse":{"files":[{"parsed":"[1,1,1,15,10,0,\"expr\",false,\"library(ggplot)\"],[1,1,1,7,1,3,\"SYMBOL_FUNCTION_CALL\",true,\"library\"],[1,1,1,7,3,10,\"expr\",false,\"library\"],[1,8,1,8,2,10,\"'('\",true,\"(\"],[1,9,1,14,4,6,\"SYMBOL\",true,\"ggplot\"],[1,9,1,14,6,10,\"expr\",false,\"ggplot\"],[1,15,1,15,5,10,\"')'\",true,\")\"],[2,1,2,14,23,0,\"expr\",false,\"library(dplyr)\"],[2,1,2,7,14,16,\"SYMBOL_FUNCTION_CALL\",true,\"library\"],[2,1,2,7,16,23,\"expr\",false,\"library\"],[2,8,2,8,15,23,\"'('\",true,\"(\"],[2,9,2,13,17,19,\"SYMBOL\",true,\"dplyr\"],[2,9,2,13,19,23,\"expr\",false,\"dplyr\"],[2,14,2,14,18,23,\"')'\",true,\")\"],[3,1,3,14,36,0,\"expr\",false,\"library(readr)\"],[3,1,3,7,27,29,\"SYMBOL_FUNCTION_CALL\",true,\"library\"],[3,1,3,7,29,36,\"expr\",false,\"library\"],[3,8,3,8,28,36,\"'('\",true,\"(\"],[3,9,3,13,30,32,\"SYMBOL\",true,\"readr\"],[3,9,3,13,32,36,\"expr\",false,\"readr\"],[3,14,3,14,31,36,\"')'\",true,\")\"],[5,1,5,25,42,-59,\"COMMENT\",true,\"# read data with read_csv\"],[6,1,6,28,59,0,\"expr\",false,\"data <- read_csv('data.csv')\"],[6,1,6,4,45,47,\"SYMBOL\",true,\"data\"],[6,1,6,4,47,59,\"expr\",false,\"data\"],[6,6,6,7,46,59,\"LEFT_ASSIGN\",true,\"<-\"],[6,9,6,28,57,59,\"expr\",false,\"read_csv('data.csv')\"],[6,9,6,16,48,50,\"SYMBOL_FUNCTION_CALL\",true,\"read_csv\"],[6,9,6,16,50,57,\"expr\",false,\"read_csv\"],[6,17,6,17,49,57,\"'('\",true,\"(\"],[6,18,6,27,51,53,\"STR_CONST\",true,\"'data.csv'\"],[6,18,6,27,53,57,\"expr\",false,\"'data.csv'\"],[6,28,6,28,52,57,\"')'\",true,\")\"],[7,1,7,30,76,0,\"expr\",false,\"data2 <- read_csv('data2.csv')\"],[7,1,7,5,62,64,\"SYMBOL\",true,\"data2\"],[7,1,7,5,64,76,\"expr\",false,\"data2\"],[7,7,7,8,63,76,\"LEFT_ASSIGN\",true,\"<-\"],[7,10,7,30,74,76,\"expr\",false,\"read_csv('data2.csv')\"],[7,10,7,17,65,67,\"SYMBOL_FUNCTION_CALL\",true,\"read_csv\"],[7,10,7,17,67,74,\"expr\",false,\"read_csv\"],[7,18,7,18,66,74,\"'('\",true,\"(\"],[7,19,7,29,68,70,\"STR_CONST\",true,\"'data2.csv'\"],[7,19,7,29,70,74,\"expr\",false,\"'data2.csv'\"],[7,30,7,30,69,74,\"')'\",true,\")\"],[9,1,9,17,98,0,\"expr\",false,\"m <- mean(data$x)\"],[9,1,9,1,81,83,\"SYMBOL\",true,\"m\"],[9,1,9,1,83,98,\"expr\",false,\"m\"],[9,3,9,4,82,98,\"LEFT_ASSIGN\",true,\"<-\"],[9,6,9,17,96,98,\"expr\",false,\"mean(data$x)\"],[9,6,9,9,84,86,\"SYMBOL_FUNCTION_CALL\",true,\"mean\"],[9,6,9,9,86,96,\"expr\",false,\"mean\"],[9,10,9,10,85,96,\"'('\",true,\"(\"],[9,11,9,16,91,96,\"expr\",false,\"data$x\"],[9,11,9,14,87,89,\"SYMBOL\",true,\"data\"],[9,11,9,14,89,91,\"expr\",false,\"data\"],[9,15,9,15,88,91,\"'$'\",true,\"$\"],[9,16,9,16,90,91,\"SYMBOL\",true,\"x\"],[9,17,9,17,92,96,\"')'\",true,\")\"],[10,1,10,8,110,0,\"expr\",false,\"print(m)\"],[10,1,10,5,101,103,\"SYMBOL_FUNCTION_CALL\",true,\"print\"],[10,1,10,5,103,110,\"expr\",false,\"print\"],[10,6,10,6,102,110,\"'('\",true,\"(\"],[10,7,10,7,104,106,\"SYMBOL\",true,\"m\"],[10,7,10,7,106,110,\"expr\",false,\"m\"],[10,8,10,8,105,110,\"')'\",true,\")\"],[12,1,14,20,158,0,\"expr\",false,\"data %>%\\n\\tggplot(aes(x = x, y = y)) +\\n\\tgeom_point()\"],[12,1,13,33,149,158,\"expr\",false,\"data %>%\\n\\tggplot(aes(x = x, y = y))\"],[12,1,12,4,116,118,\"SYMBOL\",true,\"data\"],[12,1,12,4,118,149,\"expr\",false,\"data\"],[12,6,12,8,117,149,\"SPECIAL\",true,\"%>%\"],[13,9,13,33,147,149,\"expr\",false,\"ggplot(aes(x = x, y = y))\"],[13,9,13,14,120,122,\"SYMBOL_FUNCTION_CALL\",true,\"ggplot\"],[13,9,13,14,122,147,\"expr\",false,\"ggplot\"],[13,15,13,15,121,147,\"'('\",true,\"(\"],[13,16,13,32,142,147,\"expr\",false,\"aes(x = x, y = y)\"],[13,16,13,18,123,125,\"SYMBOL_FUNCTION_CALL\",true,\"aes\"],[13,16,13,18,125,142,\"expr\",false,\"aes\"],[13,19,13,19,124,142,\"'('\",true,\"(\"],[13,20,13,20,126,142,\"SYMBOL_SUB\",true,\"x\"],[13,22,13,22,127,142,\"EQ_SUB\",true,\"=\"],[13,24,13,24,128,130,\"SYMBOL\",true,\"x\"],[13,24,13,24,130,142,\"expr\",false,\"x\"],[13,25,13,25,129,142,\"','\",true,\",\"],[13,27,13,27,134,142,\"SYMBOL_SUB\",true,\"y\"],[13,29,13,29,135,142,\"EQ_SUB\",true,\"=\"],[13,31,13,31,136,138,\"SYMBOL\",true,\"y\"],[13,31,13,31,138,142,\"expr\",false,\"y\"],[13,32,13,32,137,142,\"')'\",true,\")\"],[13,33,13,33,143,147,\"')'\",true,\")\"],[13,35,13,35,148,158,\"'+'\",true,\"+\"],[14,9,14,20,156,158,\"expr\",false,\"geom_point()\"],[14,9,14,18,151,153,\"SYMBOL_FUNCTION_CALL\",true,\"geom_point\"],[14,9,14,18,153,156,\"expr\",false,\"geom_point\"],[14,19,14,19,152,156,\"'('\",true,\"(\"],[14,20,14,20,154,156,\"')'\",true,\")\"],[16,1,16,22,184,0,\"expr\",false,\"plot(data2$x, data2$y)\"],[16,1,16,4,163,165,\"SYMBOL_FUNCTION_CALL\",true,\"plot\"],[16,1,16,4,165,184,\"expr\",false,\"plot\"],[16,5,16,5,164,184,\"'('\",true,\"(\"],[16,6,16,12,170,184,\"expr\",false,\"data2$x\"],[16,6,16,10,166,168,\"SYMBOL\",true,\"data2\"],[16,6,16,10,168,170,\"expr\",false,\"data2\"],[16,11,16,11,167,170,\"'$'\",true,\"$\"],[16,12,16,12,169,170,\"SYMBOL\",true,\"x\"],[16,13,16,13,171,184,\"','\",true,\",\"],[16,15,16,21,179,184,\"expr\",false,\"data2$y\"],[16,15,16,19,175,177,\"SYMBOL\",true,\"data2\"],[16,15,16,19,177,179,\"expr\",false,\"data2\"],[16,20,16,20,176,179,\"'$'\",true,\"$\"],[16,21,16,21,178,179,\"SYMBOL\",true,\"y\"],[16,22,16,22,180,184,\"')'\",true,\")\"],[17,1,17,24,209,0,\"expr\",false,\"points(data2$x, data2$y)\"],[17,1,17,6,188,190,\"SYMBOL_FUNCTION_CALL\",true,\"points\"],[17,1,17,6,190,209,\"expr\",false,\"points\"],[17,7,17,7,189,209,\"'('\",true,\"(\"],[17,8,17,14,195,209,\"expr\",false,\"data2$x\"],[17,8,17,12,191,193,\"SYMBOL\",true,\"data2\"],[17,8,17,12,193,195,\"expr\",false,\"data2\"],[17,13,17,13,192,195,\"'$'\",true,\"$\"],[17,14,17,14,194,195,\"SYMBOL\",true,\"x\"],[17,15,17,15,196,209,\"','\",true,\",\"],[17,17,17,23,204,209,\"expr\",false,\"data2$y\"],[17,17,17,21,200,202,\"SYMBOL\",true,\"data2\"],[17,17,17,21,202,204,\"expr\",false,\"data2\"],[17,22,17,22,201,204,\"'$'\",true,\"$\"],[17,23,17,23,203,204,\"SYMBOL\",true,\"y\"],[17,24,17,24,205,209,\"')'\",true,\")\"],[19,1,19,20,235,0,\"expr\",false,\"print(mean(data2$k))\"],[19,1,19,5,215,217,\"SYMBOL_FUNCTION_CALL\",true,\"print\"],[19,1,19,5,217,235,\"expr\",false,\"print\"],[19,6,19,6,216,235,\"'('\",true,\"(\"],[19,7,19,19,230,235,\"expr\",false,\"mean(data2$k)\"],[19,7,19,10,218,220,\"SYMBOL_FUNCTION_CALL\",true,\"mean\"],[19,7,19,10,220,230,\"expr\",false,\"mean\"],[19,11,19,11,219,230,\"'('\",true,\"(\"],[19,12,19,18,225,230,\"expr\",false,\"data2$k\"],[19,12,19,16,221,223,\"SYMBOL\",true,\"data2\"],[19,12,19,16,223,225,\"expr\",false,\"data2\"],[19,17,19,17,222,225,\"'$'\",true,\"$\"],[19,18,19,18,224,225,\"SYMBOL\",true,\"k\"],[19,19,19,19,226,230,\"')'\",true,\")\"],[19,20,19,20,231,235,\"')'\",true,\")\"]","filePath":"/tmp/tmp-688562-si3d11KBHQW7-.R"}],".meta":{}},"normalize":{"ast":{"type":"RProject","files":[{"root":{"type":"RExpressionList","children":[{"type":"RFunctionCall","named":true,"location":[1,1,1,7],"lexeme":"library","functionName":{"type":"RSymbol","location":[1,1,1,7],"content":"library","lexeme":"library","info":{"fullRange":[1,1,1,15],"adToks":[],"id":0,"parent":3,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-688562-si3d11KBHQW7-.R"}},"arguments":[{"type":"RArgument","location":[1,9,1,14],"lexeme":"ggplot","value":{"type":"RSymbol","location":[1,9,1,14],"content":"ggplot","lexeme":"ggplot","info":{"fullRange":[1,9,1,14],"adToks":[],"id":1,"parent":2,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-688562-si3d11KBHQW7-.R"}},"info":{"fullRange":[1,9,1,14],"adToks":[],"id":2,"parent":3,"nest":0,"file":"/tmp/tmp-688562-si3d11KBHQW7-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[1,1,1,15],"adToks":[],"id":3,"parent":90,"nest":0,"file":"/tmp/tmp-688562-si3d11KBHQW7-.R","index":0,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[2,1,2,7],"lexeme":"library","functionName":{"type":"RSymbol","location":[2,1,2,7],"content":"library","lexeme":"library","info":{"fullRange":[2,1,2,14],"adToks":[],"id":4,"parent":7,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-688562-si3d11KBHQW7-.R"}},"arguments":[{"type":"RArgument","location":[2,9,2,13],"lexeme":"dplyr","value":{"type":"RSymbol","location":[2,9,2,13],"content":"dplyr","lexeme":"dplyr","info":{"fullRange":[2,9,2,13],"adToks":[],"id":5,"parent":6,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-688562-si3d11KBHQW7-.R"}},"info":{"fullRange":[2,9,2,13],"adToks":[],"id":6,"parent":7,"nest":0,"file":"/tmp/tmp-688562-si3d11KBHQW7-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[2,1,2,14],"adToks":[],"id":7,"parent":90,"nest":0,"file":"/tmp/tmp-688562-si3d11KBHQW7-.R","index":1,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[3,1,3,7],"lexeme":"library","functionName":{"type":"RSymbol","location":[3,1,3,7],"content":"library","lexeme":"library","info":{"fullRange":[3,1,3,14],"adToks":[],"id":8,"parent":11,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-688562-si3d11KBHQW7-.R"}},"arguments":[{"type":"RArgument","location":[3,9,3,13],"lexeme":"readr","value":{"type":"RSymbol","location":[3,9,3,13],"content":"readr","lexeme":"readr","info":{"fullRange":[3,9,3,13],"adToks":[],"id":9,"parent":10,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-688562-si3d11KBHQW7-.R"}},"info":{"fullRange":[3,9,3,13],"adToks":[],"id":10,"parent":11,"nest":0,"file":"/tmp/tmp-688562-si3d11KBHQW7-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[3,1,3,14],"adToks":[],"id":11,"parent":90,"nest":0,"file":"/tmp/tmp-688562-si3d11KBHQW7-.R","index":2,"role":"el-c"}},{"type":"RBinaryOp","location":[6,6,6,7],"lhs":{"type":"RSymbol","location":[6,1,6,4],"content":"data","lexeme":"data","info":{"fullRange":[6,1,6,4],"adToks":[],"id":12,"parent":17,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-688562-si3d11KBHQW7-.R"}},"rhs":{"type":"RFunctionCall","named":true,"location":[6,9,6,16],"lexeme":"read_csv","functionName":{"type":"RSymbol","location":[6,9,6,16],"content":"read_csv","lexeme":"read_csv","info":{"fullRange":[6,9,6,28],"adToks":[],"id":13,"parent":16,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-688562-si3d11KBHQW7-.R"}},"arguments":[{"type":"RArgument","location":[6,18,6,27],"lexeme":"'data.csv'","value":{"type":"RString","location":[6,18,6,27],"content":{"str":"data.csv","quotes":"'"},"lexeme":"'data.csv'","info":{"fullRange":[6,18,6,27],"adToks":[],"id":14,"parent":15,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-688562-si3d11KBHQW7-.R"}},"info":{"fullRange":[6,18,6,27],"adToks":[],"id":15,"parent":16,"nest":0,"file":"/tmp/tmp-688562-si3d11KBHQW7-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[6,9,6,28],"adToks":[],"id":16,"parent":17,"nest":0,"file":"/tmp/tmp-688562-si3d11KBHQW7-.R","index":1,"role":"bin-r"}},"operator":"<-","lexeme":"<-","info":{"fullRange":[6,1,6,28],"adToks":[{"type":"RComment","location":[5,1,5,25],"lexeme":"# read data with read_csv","info":{"fullRange":[6,1,6,28],"adToks":[]}}],"id":17,"parent":90,"nest":0,"file":"/tmp/tmp-688562-si3d11KBHQW7-.R","index":3,"role":"el-c"}},{"type":"RBinaryOp","location":[7,7,7,8],"lhs":{"type":"RSymbol","location":[7,1,7,5],"content":"data2","lexeme":"data2","info":{"fullRange":[7,1,7,5],"adToks":[],"id":18,"parent":23,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-688562-si3d11KBHQW7-.R"}},"rhs":{"type":"RFunctionCall","named":true,"location":[7,10,7,17],"lexeme":"read_csv","functionName":{"type":"RSymbol","location":[7,10,7,17],"content":"read_csv","lexeme":"read_csv","info":{"fullRange":[7,10,7,30],"adToks":[],"id":19,"parent":22,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-688562-si3d11KBHQW7-.R"}},"arguments":[{"type":"RArgument","location":[7,19,7,29],"lexeme":"'data2.csv'","value":{"type":"RString","location":[7,19,7,29],"content":{"str":"data2.csv","quotes":"'"},"lexeme":"'data2.csv'","info":{"fullRange":[7,19,7,29],"adToks":[],"id":20,"parent":21,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-688562-si3d11KBHQW7-.R"}},"info":{"fullRange":[7,19,7,29],"adToks":[],"id":21,"parent":22,"nest":0,"file":"/tmp/tmp-688562-si3d11KBHQW7-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[7,10,7,30],"adToks":[],"id":22,"parent":23,"nest":0,"file":"/tmp/tmp-688562-si3d11KBHQW7-.R","index":1,"role":"bin-r"}},"operator":"<-","lexeme":"<-","info":{"fullRange":[7,1,7,30],"adToks":[],"id":23,"parent":90,"nest":0,"file":"/tmp/tmp-688562-si3d11KBHQW7-.R","index":4,"role":"el-c"}},{"type":"RBinaryOp","location":[9,3,9,4],"lhs":{"type":"RSymbol","location":[9,1,9,1],"content":"m","lexeme":"m","info":{"fullRange":[9,1,9,1],"adToks":[],"id":24,"parent":32,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-688562-si3d11KBHQW7-.R"}},"rhs":{"type":"RFunctionCall","named":true,"location":[9,6,9,9],"lexeme":"mean","functionName":{"type":"RSymbol","location":[9,6,9,9],"content":"mean","lexeme":"mean","info":{"fullRange":[9,6,9,17],"adToks":[],"id":25,"parent":31,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-688562-si3d11KBHQW7-.R"}},"arguments":[{"type":"RArgument","location":[9,11,9,16],"lexeme":"data$x","value":{"type":"RAccess","location":[9,15,9,15],"lexeme":"$","accessed":{"type":"RSymbol","location":[9,11,9,14],"content":"data","lexeme":"data","info":{"fullRange":[9,11,9,14],"adToks":[],"id":26,"parent":29,"role":"acc","index":0,"nest":0,"file":"/tmp/tmp-688562-si3d11KBHQW7-.R"}},"operator":"$","access":[{"type":"RArgument","location":[9,16,9,16],"lexeme":"x","value":{"type":"RSymbol","location":[9,16,9,16],"content":"x","lexeme":"x","info":{"fullRange":[9,16,9,16],"adToks":[],"id":27,"parent":28,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-688562-si3d11KBHQW7-.R"}},"info":{"fullRange":[9,16,9,16],"adToks":[],"id":28,"parent":29,"nest":0,"file":"/tmp/tmp-688562-si3d11KBHQW7-.R","index":1,"role":"idx-acc"}}],"info":{"fullRange":[9,11,9,16],"adToks":[],"id":29,"parent":30,"nest":0,"file":"/tmp/tmp-688562-si3d11KBHQW7-.R","index":0,"role":"arg-v"}},"info":{"fullRange":[9,11,9,16],"adToks":[],"id":30,"parent":31,"nest":0,"file":"/tmp/tmp-688562-si3d11KBHQW7-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[9,6,9,17],"adToks":[],"id":31,"parent":32,"nest":0,"file":"/tmp/tmp-688562-si3d11KBHQW7-.R","index":1,"role":"bin-r"}},"operator":"<-","lexeme":"<-","info":{"fullRange":[9,1,9,17],"adToks":[],"id":32,"parent":90,"nest":0,"file":"/tmp/tmp-688562-si3d11KBHQW7-.R","index":5,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[10,1,10,5],"lexeme":"print","functionName":{"type":"RSymbol","location":[10,1,10,5],"content":"print","lexeme":"print","info":{"fullRange":[10,1,10,8],"adToks":[],"id":33,"parent":36,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-688562-si3d11KBHQW7-.R"}},"arguments":[{"type":"RArgument","location":[10,7,10,7],"lexeme":"m","value":{"type":"RSymbol","location":[10,7,10,7],"content":"m","lexeme":"m","info":{"fullRange":[10,7,10,7],"adToks":[],"id":34,"parent":35,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-688562-si3d11KBHQW7-.R"}},"info":{"fullRange":[10,7,10,7],"adToks":[],"id":35,"parent":36,"nest":0,"file":"/tmp/tmp-688562-si3d11KBHQW7-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[10,1,10,8],"adToks":[],"id":36,"parent":90,"nest":0,"file":"/tmp/tmp-688562-si3d11KBHQW7-.R","index":6,"role":"el-c"}},{"type":"RBinaryOp","location":[13,35,13,35],"lhs":{"type":"RFunctionCall","named":true,"infixSpecial":true,"lexeme":"data %>%\n\tggplot(aes(x = x, y = y))","location":[12,6,12,8],"functionName":{"type":"RSymbol","location":[12,6,12,8],"lexeme":"%>%","content":"%>%","info":{"id":37,"parent":52,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-688562-si3d11KBHQW7-.R"}},"arguments":[{"type":"RArgument","location":[12,1,12,4],"value":{"type":"RSymbol","location":[12,1,12,4],"content":"data","lexeme":"data","info":{"fullRange":[12,1,12,4],"adToks":[],"id":38,"parent":39,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-688562-si3d11KBHQW7-.R"}},"lexeme":"data","info":{"id":39,"parent":52,"nest":0,"file":"/tmp/tmp-688562-si3d11KBHQW7-.R","index":1,"role":"call-arg"}},{"type":"RArgument","location":[13,9,13,14],"value":{"type":"RFunctionCall","named":true,"location":[13,9,13,14],"lexeme":"ggplot","functionName":{"type":"RSymbol","location":[13,9,13,14],"content":"ggplot","lexeme":"ggplot","info":{"fullRange":[13,9,13,33],"adToks":[],"id":40,"parent":50,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-688562-si3d11KBHQW7-.R"}},"arguments":[{"type":"RArgument","location":[13,16,13,32],"lexeme":"aes(x = x, y = y)","value":{"type":"RFunctionCall","named":true,"location":[13,16,13,18],"lexeme":"aes","functionName":{"type":"RSymbol","location":[13,16,13,18],"content":"aes","lexeme":"aes","info":{"fullRange":[13,16,13,32],"adToks":[],"id":41,"parent":48,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-688562-si3d11KBHQW7-.R"}},"arguments":[{"type":"RArgument","location":[13,20,13,20],"lexeme":"x","name":{"type":"RSymbol","location":[13,20,13,20],"content":"x","lexeme":"x","info":{"fullRange":[13,20,13,20],"adToks":[],"id":42,"parent":44,"role":"arg-n","index":0,"nest":0,"file":"/tmp/tmp-688562-si3d11KBHQW7-.R"}},"value":{"type":"RSymbol","location":[13,24,13,24],"content":"x","lexeme":"x","info":{"fullRange":[13,24,13,24],"adToks":[],"id":43,"parent":44,"role":"arg-v","index":1,"nest":0,"file":"/tmp/tmp-688562-si3d11KBHQW7-.R"}},"info":{"fullRange":[13,20,13,20],"adToks":[],"id":44,"parent":48,"nest":0,"file":"/tmp/tmp-688562-si3d11KBHQW7-.R","index":1,"role":"call-arg"}},{"type":"RArgument","location":[13,27,13,27],"lexeme":"y","name":{"type":"RSymbol","location":[13,27,13,27],"content":"y","lexeme":"y","info":{"fullRange":[13,27,13,27],"adToks":[],"id":45,"parent":47,"role":"arg-n","index":0,"nest":0,"file":"/tmp/tmp-688562-si3d11KBHQW7-.R"}},"value":{"type":"RSymbol","location":[13,31,13,31],"content":"y","lexeme":"y","info":{"fullRange":[13,31,13,31],"adToks":[],"id":46,"parent":47,"role":"arg-v","index":1,"nest":0,"file":"/tmp/tmp-688562-si3d11KBHQW7-.R"}},"info":{"fullRange":[13,27,13,27],"adToks":[],"id":47,"parent":48,"nest":0,"file":"/tmp/tmp-688562-si3d11KBHQW7-.R","index":2,"role":"call-arg"}}],"info":{"fullRange":[13,16,13,32],"adToks":[],"id":48,"parent":49,"nest":0,"file":"/tmp/tmp-688562-si3d11KBHQW7-.R","index":0,"role":"arg-v"}},"info":{"fullRange":[13,16,13,32],"adToks":[],"id":49,"parent":50,"nest":0,"file":"/tmp/tmp-688562-si3d11KBHQW7-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[13,9,13,33],"adToks":[],"id":50,"parent":51,"nest":0,"file":"/tmp/tmp-688562-si3d11KBHQW7-.R","index":0,"role":"arg-v"}},"lexeme":"ggplot","info":{"id":51,"parent":52,"nest":0,"file":"/tmp/tmp-688562-si3d11KBHQW7-.R","index":2,"role":"call-arg"}}],"info":{"adToks":[],"id":52,"parent":55,"nest":0,"file":"/tmp/tmp-688562-si3d11KBHQW7-.R","role":"bin-l"}},"rhs":{"type":"RFunctionCall","named":true,"location":[14,9,14,18],"lexeme":"geom_point","functionName":{"type":"RSymbol","location":[14,9,14,18],"content":"geom_point","lexeme":"geom_point","info":{"fullRange":[14,9,14,20],"adToks":[],"id":53,"parent":54,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-688562-si3d11KBHQW7-.R"}},"arguments":[],"info":{"fullRange":[14,9,14,20],"adToks":[],"id":54,"parent":55,"nest":0,"file":"/tmp/tmp-688562-si3d11KBHQW7-.R","index":1,"role":"bin-r"}},"operator":"+","lexeme":"+","info":{"fullRange":[12,1,14,20],"adToks":[],"id":55,"parent":90,"nest":0,"file":"/tmp/tmp-688562-si3d11KBHQW7-.R","index":7,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[16,1,16,4],"lexeme":"plot","functionName":{"type":"RSymbol","location":[16,1,16,4],"content":"plot","lexeme":"plot","info":{"fullRange":[16,1,16,22],"adToks":[],"id":56,"parent":67,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-688562-si3d11KBHQW7-.R"}},"arguments":[{"type":"RArgument","location":[16,6,16,12],"lexeme":"data2$x","value":{"type":"RAccess","location":[16,11,16,11],"lexeme":"$","accessed":{"type":"RSymbol","location":[16,6,16,10],"content":"data2","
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
                - _The dataflow query simply returns the dataflow graph, there is no need to pass it multiple times!_ (object)
                    - **type** [required] _The type of the query._ (string)
                        Only allows: 'dataflow'
                    - **environments** [optional] _Whether to include the environments of the vertices and function definitions (default: true). They make up most of the answer, so leave them out if only the graph itself is of interest._ (boolean)
                - _Either returns all function definitions alongside whether they are recursive, or just those matching the filters._ (object)
                    - **type** [required] _The type of the query._ (string)
                        Only allows: 'does-call'
                    - **queryId** [optional] _An optional unique identifier for this query, to identify it in the output._ (string)
                    - **call** [required] _The function from which calls are being made. This is a slicing criterion that resolves to a function definition node._ (string)
                    - **calls** [required] _The constraints on which functions are being called. This can be a combination of name-based or id-based constraints, combined with logical operators (and, or, one-of)._ (object)
                    - **expandLibraryInternals** [optional] _Expand a reached library/built-in leaf call into its internal callees via the signature database and match constraints against those too (default false)._ (boolean)
                - _The dataflow-lens query returns a simplified view on the dataflow graph_ (object)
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
                - _The id map query retrieves the id map from the normalized AST._ (object)
                    - **type** [required] _The type of the query._ (string)
                        Only allows: 'id-map'
                - _The normalized AST query simply returns the normalized AST, there is no need to pass it multiple times!_ (object)
                    - **type** [required] _The type of the query._ (string)
                        Only allows: 'normalized-ast'
                - _The cluster query calculates and returns all clusters in the dataflow graph._ (object)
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
                - _Provenance query definition_ (object)
                    - **type** [required] _The type of the query._ (string)
                        Only allows: 'provenance'
                    - **criterion** [required] _The slicing criterion to use._ (string)
                    - **restrictFdef** [optional] _Whether to stop on fdef boundaries._ (boolean)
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
                - _Query to inspect which functions throw exceptions._ (object)
                    - **type** [required] _The type of the query._ (string)
                        Only allows: 'inspect-exception'
                    - **filter** [optional] _If given, only function definitions that match one of the given slicing criteria are considered. Each criterion can be either `line:column`, `line@variable-name`, or `$id`, where the latter directly specifies the node id of the function definition to be considered._ (array)
                    Valid item types:
                        - [required] (string)
                - _Either returns all function definitions alongside whether they are higher-order functions, or just those matching the filters._ (object)
                    - **type** [required] _The type of the query._ (string)
                        Only allows: 'inspect-higher-order'
                    - **filter** [optional] _If given, only function definitions that match one of the given slicing criteria are considered. Each criterion can be either `line:column`, `line@variable-name`, or `$id`, where the latter directly specifies the node id of the function definition to be considered._ (array)
                    Valid item types:
                        - [required] (string)
                - _Either returns all function definitions alongside whether they are recursive, or just those matching the filters._ (object)
                    - **type** [required] _The type of the query._ (string)
                        Only allows: 'inspect-recursion'
                    - **filter** [optional] _If given, only function definitions that match one of the given slicing criteria are considered. Each criterion can be either `line:column`, `line@variable-name`, or `$id`, where the latter directly specifies the node id of the function definition to be considered._ (array)
                    Valid item types:
                        - [required] (string)
                - _Either returns all function definitions alongside what they and their formals do, or just those matching the filters._ (object)
                    - **type** [required] _The type of the query._ (string)
                        Only allows: 'inspect-fn-props'
                    - **filter** [optional] _If given, only function definitions that match one of the given slicing criteria are considered. Each criterion can be either `line:column`, `line@variable-name`, or `$id`, where the latter directly specifies the node id of the function definition to be considered._ (array)
                    Valid item types:
                        - [required] (string)
                    - **natives** [optional] _The native routines of the analyzed package (as the signature database records them), whose purity and concurrency the calls to them inherit._ (array)
                    Valid item types:
                        - (object)
                    - **maxDepth** [optional] _How far a value is followed back through names and calls when deciding what a formal stands for (default 6)._ (number)
                    - **only** [optional] _Infer only what the formals do, or only what the function itself does; both are inferred when this is left out._ (string)
                        Only allows: 'arguments', 'function'
                    - **formals** [optional] _Keep only the formals written as one of these names._ (array)
                    Valid item types:
                        - (string)
                    - **props** [optional] _Keep only these properties, named as the ArgProp/CallProp/SemanticCallTag members they are._ (array)
                    Valid item types:
                        - (string)
                            Only allows: 'Forced', 'NoDefault', 'Alias', 'Value', 'Shape', 'Flag', 'Resource', 'Written', 'Nse', 'Callee', 'Presence', 'Bounds', 'Atomic', 'Handle', 'Lazy', 'Injectable', 'Deparsed', 'Optional', 'Required', 'Guarded', 'Pure', 'MayPure', 'Throws', 'Invisible', 'Generic', 'Method', 'Scope', 'NonDet', 'Ambient', 'Configures', 'Ffi', 'Lang', 'Strict', 'Concurrent', 'Primitive', 'Random', 'File', 'TempFile', 'Network', 'Process', 'User', 'Interactive', 'CommandLine', 'Glob', 'Graphics', 'Console', 'Database', 'Opens', 'Closes', 'Reads', 'Writes', 'Prints', 'Narrows', 'Edits', 'Statistics', 'Transforms', 'Deprecated', 'Eval', 'Html', 'JavaScript', 'LoadsPackage', 'AttachesPackage', 'ChecksPackage', 'DetachesPackage', 'Declares', 'Frames', 'AsksExistence', 'GetsIfPresent', 'ListsNames', 'ShowsValue', 'SetDifference', 'EndsDocument', 'RecordsPlot', 'SetsParentEnv', 'DrawsPoints', 'DrawsLines', 'DrawsBars', 'DrawsAreas', 'DrawsDistribution', 'DrawsTiles', 'DrawsPie', 'DrawsMap', 'DrawsText', 'MapsAesthetics', 'ArrangesPlots', 'BuildsTable', 'ContinuousScale', 'DiscreteScale'
                - _Returns what function definitions ask of the calls they return from, for all of them or just those matching the filter._ (object)
                    - **type** [required] _The type of the query._ (string)
                        Only allows: 'inspect-fn-guards'
                    - **filter** [optional] _If given, only function definitions that match one of the given slicing criteria are considered. Each criterion can be either `line:column`, `line@variable-name`, or `$id`, where the latter directly specifies the node id of the function definition to be considered._ (array)
                    Valid item types:
                        - [required] (string)
                    - **kind** [optional] _Keep only the conditions the function checks itself, or only those R checks for it._ (string)
                        Only allows: 'explicit', 'implicit'
                    - **onlyPure** [optional] _Keep only the conditions failing before any side effect._ (boolean)
                    - **formals** [optional] _Keep only what is said about the formals written as one of these names._ (array)
                    Valid item types:
                        - (string)
                    - **builtIns** [optional] _Also state what these functions of R ask for, written `name` or `pkg::name`._ (array)
                    Valid item types:
                        - (string)
                    - **natives** [optional] _The native routines of the analyzed package (as the signature database records them), whose contracts the calls to them inherit._ (array)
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
                - _Returns where the value of a node comes from, as the origins it reads from._ (object)
                    - **type** [required] _The type of the query._ (string)
                        Only allows: 'origin'
                    - **criterion** [required] _The slicing criterion of the node whose origin to find._ (string)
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
                - _Dice query: selects only paths from the given start nodes that reach the given end nodes._ (object)
                    - **type** [required] _The type of the query._ (string)
                        Only allows: 'dice'
                    - **from** [required] _Slicing criteria for the start of the dice (forward slice seeds)._ (array)
                    Valid item types:
                        - (string)
                    - **to** [required] _Slicing criteria for the end of the dice (backward slice seeds)._ (array)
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
                - _Reports which packages export a function name, its signature/details in each, and whether flowR itself carries a built-in definition for it._ (object)
                    - **type** [required] _The type of the query._ (string)
                        Only allows: 'function-info'
                    - **name** [required] _The bare function/symbol name to look up._ (string)
                    - **packages** [optional] _Restrict the package list to these names; every exporting package is considered when omitted._ (array)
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
                - _The alias query returns all aliases of the identifiers given as slicing criteria or node ids._ (object)
                    - **type** [required] _The type of the query._ (string)
                        Only allows: 'aliases'
                    - **criteria** [optional] _The slicing criteria of the nodes we want to find the alias for._ (array)
                    Valid item types:
                        - (string)
                    - **id** [optional] _The NodeId of the nodes we want to find the alias for._ (array)
                    Valid item types:
                        - (number)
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
