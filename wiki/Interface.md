_<span title="an overview of flowR's interface">Generated</span> from '[wiki-interface.ts](https://github.com/flowr-analysis/flowr/tree/main/src/documentation/wiki-interface.ts "src/documentation/wiki-interface.ts")' on 2026-12-23, 17:00:08 UTC (v2.17.23, R v4.6.2), do not edit directly._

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
Query: absint (2 ms)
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
{"type":"response-file-analysis","format":"json","id":"1","results":{"parse":{"files":[{"parsed":"[1,1,1,6,7,0,\"expr\",false,\"x <- 1\"],[1,1,1,1,1,3,\"SYMBOL\",true,\"x\"],[1,1,1,1,3,7,\"expr\",false,\"x\"],[1,3,1,4,2,7,\"LEFT_ASSIGN\",true,\"<-\"],[1,6,1,6,4,5,\"NUM_CONST\",true,\"1\"],[1,6,1,6,5,7,\"expr\",false,\"1\"],[2,1,2,5,16,0,\"expr\",false,\"x + 1\"],[2,1,2,1,10,12,\"SYMBOL\",true,\"x\"],[2,1,2,1,12,16,\"expr\",false,\"x\"],[2,3,2,3,11,16,\"'+'\",true,\"+\"],[2,5,2,5,13,14,\"NUM_CONST\",true,\"1\"],[2,5,2,5,14,16,\"expr\",false,\"1\"]","filePath":"/tmp/tmp-1379899-PRRN2b5xFgY8-.R"}],".meta":{}},"normalize":{"ast":{"type":"RProject","files":[{"root":{"type":"RExpressionList","children":[{"type":"RBinaryOp","location":[1,3,1,4],"lhs":{"type":"RSymbol","location":[1,1,1,1],"content":"x","lexeme":"x","info":{"fullRange":[1,1,1,1],"adToks":[],"id":0,"parent":2,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-1379899-PRRN2b5xFgY8-.R"}},"rhs":{"location":[1,6,1,6],"lexeme":"1","info":{"fullRange":[1,6,1,6],"adToks":[],"id":1,"parent":2,"role":"bin-r","index":1,"nest":0,"file":"/tmp/tmp-1379899-PRRN2b5xFgY8-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,1,1,6],"adToks":[],"id":2,"parent":6,"nest":0,"file":"/tmp/tmp-1379899-PRRN2b5xFgY8-.R","index":0,"role":"el-c"}},{"type":"RBinaryOp","location":[2,3,2,3],"lhs":{"type":"RSymbol","location":[2,1,2,1],"content":"x","lexeme":"x","info":{"fullRange":[2,1,2,1],"adToks":[],"id":3,"parent":5,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-1379899-PRRN2b5xFgY8-.R"}},"rhs":{"location":[2,5,2,5],"lexeme":"1","info":{"fullRange":[2,5,2,5],"adToks":[],"id":4,"parent":5,"role":"bin-r","index":1,"nest":0,"file":"/tmp/tmp-1379899-PRRN2b5xFgY8-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"operator":"+","lexeme":"+","info":{"fullRange":[2,1,2,5],"adToks":[],"id":5,"parent":6,"nest":0,"file":"/tmp/tmp-1379899-PRRN2b5xFgY8-.R","index":1,"role":"el-c"}}],"info":{"adToks":[],"id":6,"nest":0,"file":"/tmp/tmp-1379899-PRRN2b5xFgY8-.R","role":"root","index":0}},"filePath":"/tmp/tmp-1379899-PRRN2b5xFgY8-.R"}],"info":{"id":7}},".meta":{}},"dataflow":{"unknownReferences":[],"in":[{"nodeId":2,"name":"<-","type":2},{"nodeId":5,"name":"+","type":2}],"out":[{"nodeId":0,"name":"x","type":4,"definedAt":2,"value":[1]}],"environment":{"level":0,"current":{"id":1613,"parent":"<BuiltInEnvironment>","memory":[["x",[{"nodeId":0,"name":"x","type":4,"definedAt":2,"value":[1]}]],["#sink:output",[{"nodeId":5,"name":"#sink:output","type":4,"definedAt":5,"cds":[]}]]],"globalEnv":true}},"graph":{"rootVertices":[1,0,2,3,4,5],"vertexInformation":[[1,{"tag":"value","id":1}],[0,{"tag":"vdef","id":0,"source":[1]}],[2,{"tag":"fcall","id":2,"name":"<-","onlyBuiltin":true,"args":[{"nodeId":0,"type":32},{"nodeId":1,"type":32}],"origin":["builtin:assign"]}],[3,{"tag":"use","id":3}],[4,{"tag":"value","id":4}],[5,{"tag":"fcall","id":5,"name":"+","onlyBuiltin":true,"args":[{"nodeId":3,"type":32},{"nodeId":4,"type":32}],"origin":["builtin:d"]}]],"edgeInformation":[[2,[[1,{"types":65}],[0,{"types":72}],["built-in:<-",{"types":5}],[3,{"types":4096}]]],[1,[[0,{"types":4096}]]],[0,[[2,{"types":4098}],[1,{"types":2}]]],[5,[[3,{"types":65}],[4,{"types":65}],["built-in:+",{"types":5}]]],[3,[[0,{"types":1}],[4,{"types":4096}]]],[4,[[5,{"types":4096}]]]],"_unknownSideEffects":[],"_ambientAccess":[[5,{"reads":["#options","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}]]},"entryPoint":2,"cfgEntry":1,"exitPoints":[{"type":0,"nodeId":5}],"hooks":[],".meta":{}}}}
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
{"id":"1","type":"error","fatal":false,"reason":"Error while analyzing file sample.R: GuardError: unable to parse R code (see the log for more information) for request {\"request\":\"text\",\"content\":\"x <-\"}}\n Report a Bug: https://github.com/flowr-analysis/flowr/issues/new?body=%3C!%2D%2D%20Please%20describe%20your%20issue%20in%20more%20detail%20below!%20%2D%2D%3E%0A%0A%0A%3C!%2D%2D%20Automatically%20generated%20issue%20metadata%2C%20please%20do%20not%20edit%20or%20delete%20content%20below%20this%20line%20%2D%2D%3E%0A%2D%2D%2D%0A%0AflowR%20version%3A%202.17.23%0Anode%20version%3A%20v26.13.1%0Anode%20arch%3A%20x64%0Anode%20platform%3A%20linux%0Amessage%3A%20%60unable%20to%20parse%20R%20code%20%28see%20the%20log%20for%20more%20information%29%20for%20request%20%7B%22request%22%3A%22text%22%2C%22content%22%3A%22x%20%3C%2D%22%7D%7D%60%0Astack%20trace%3A%0A%60%60%60%0A%20%20%20%20at%20guard%20%28%3C%3E%2Fsrc%2Futil%2Fassert.ts%3A125%3A9%29%0A%20%20%20%20at%20guardRetrievedOutput%20%28%3C%3E%2Fsrc%2Fr%2Dbridge%2Fretriever.ts%3A137%3A7%29%0A%20%20%20%20at%20%2Fhome%2Fostwind%2Fgit%2Fphd%2Fflowr%2Dfield%2Fflowr%2Fsrc%2Fr%2Dbridge%2Fretriever.ts%3A106%3A4%0A%20%20%20%20at%20processTicksAndRejections%20%28node%3Ainternal%2Fprocess%2Ftask_queues%3A104%3A5%29%0A%20%20%20%20at%20async%20Object.parseRequests%20%5Bas%20processor%5D%20%28%3C%3E%2Fsrc%2Fr%2Dbridge%2Fparser.ts%3A112%3A19%29%0A%20%20%20%20at%20async%20PipelineExecutor.nextStep%20%28%3C%3E%2Fsrc%2Fcore%2Fpipeline%2Dexecutor.ts%3A189%3A25%29%0A%20%20%20%20at%20async%20FlowrAnalyzerCache.stepTapeUntil%20%28%3C%3E%2Fsrc%2Fproject%2Fcache%2Fflowr%2Danalyzer%2Dcache.ts%3A133%3A4%29%0A%60%60%60%0A%0A%2D%2D%2D%0A%09"}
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
{"type":"response-file-analysis","format":"json","id":"1","cfg":{"graph":{"roots":[0,1,2,6,5,7,8,12,11,13,14,15,16,17,18,19,23,25,27,29,30,31],"vtxInfos":[[0,[2,0]],[1,[2,1]],[2,[2,2]],[6,[2,6]],[5,[2,5]],[7,[1,7]],[8,[2,8]],[12,[2,12]],[11,[2,11]],[13,[1,13]],[14,[2,14]],[15,[1,15]],[16,[2,16]],[17,[2,17]],[18,[2,18]],[19,[2,19]],[23,[2,23]],[25,[1,25]],[27,[2,27]],[29,[1,29]],[30,[2,30]],[31,[1,31]]],"bbChildren":[],"edgeInfos":[[2,[[6,{"id":15,"when":true}],[12,{"id":15,"when":false}]]],[0,[[1,0]]],[1,[[2,0]]],[7,[[8,0]]],[6,[[5,0]]],[5,[[7,0]]],[8,[[15,0]]],[15,[[17,0]]],[13,[[14,0]]],[12,[[11,0]]],[11,[[13,0]]],[14,[[15,0]]],[19,[[16,0]]],[18,[[19,0]]],[17,[[18,0]]],[25,[[27,0]]],[23,[[25,0]]],[29,[[30,0]]],[27,[[29,0]]],[30,[[16,0]]],[16,[[31,{"id":31,"when":false}],[23,{"id":31,"when":true}]]]],"mayHaveBasicBlocks":false},"entryPoints":[0],"exitPoints":[31],"returns":[],"breaks":[],"nexts":[]},"results":{"parse":{"files":[{"parsed":"[1,1,1,42,38,0,\"expr\",false,\"if(unknown > 0) { x <- 2 } else { x <- 5 }\"],[1,1,1,2,1,38,\"IF\",true,\"if\"],[1,3,1,3,2,38,\"'('\",true,\"(\"],[1,4,1,14,9,38,\"expr\",false,\"unknown > 0\"],[1,4,1,10,3,5,\"SYMBOL\",true,\"unknown\"],[1,4,1,10,5,9,\"expr\",false,\"unknown\"],[1,12,1,12,4,9,\"GT\",true,\">\"],[1,14,1,14,6,7,\"NUM_CONST\",true,\"0\"],[1,14,1,14,7,9,\"expr\",false,\"0\"],[1,15,1,15,8,38,\"')'\",true,\")\"],[1,17,1,26,22,38,\"expr\",false,\"{ x <- 2 }\"],[1,17,1,17,12,22,\"'{'\",true,\"{\"],[1,19,1,24,19,22,\"expr\",false,\"x <- 2\"],[1,19,1,19,13,15,\"SYMBOL\",true,\"x\"],[1,19,1,19,15,19,\"expr\",false,\"x\"],[1,21,1,22,14,19,\"LEFT_ASSIGN\",true,\"<-\"],[1,24,1,24,16,17,\"NUM_CONST\",true,\"2\"],[1,24,1,24,17,19,\"expr\",false,\"2\"],[1,26,1,26,18,22,\"'}'\",true,\"}\"],[1,28,1,31,23,38,\"ELSE\",true,\"else\"],[1,33,1,42,35,38,\"expr\",false,\"{ x <- 5 }\"],[1,33,1,33,25,35,\"'{'\",true,\"{\"],[1,35,1,40,32,35,\"expr\",false,\"x <- 5\"],[1,35,1,35,26,28,\"SYMBOL\",true,\"x\"],[1,35,1,35,28,32,\"expr\",false,\"x\"],[1,37,1,38,27,32,\"LEFT_ASSIGN\",true,\"<-\"],[1,40,1,40,29,30,\"NUM_CONST\",true,\"5\"],[1,40,1,40,30,32,\"expr\",false,\"5\"],[1,42,1,42,31,35,\"'}'\",true,\"}\"],[2,1,2,36,84,0,\"expr\",false,\"for(i in 1:x) { print(x); print(i) }\"],[2,1,2,3,41,84,\"FOR\",true,\"for\"],[2,4,2,13,53,84,\"forcond\",false,\"(i in 1:x)\"],[2,4,2,4,42,53,\"'('\",true,\"(\"],[2,5,2,5,43,53,\"SYMBOL\",true,\"i\"],[2,7,2,8,44,53,\"IN\",true,\"in\"],[2,10,2,12,51,53,\"expr\",false,\"1:x\"],[2,10,2,10,45,46,\"NUM_CONST\",true,\"1\"],[2,10,2,10,46,51,\"expr\",false,\"1\"],[2,11,2,11,47,51,\"':'\",true,\":\"],[2,12,2,12,48,50,\"SYMBOL\",true,\"x\"],[2,12,2,12,50,51,\"expr\",false,\"x\"],[2,13,2,13,49,53,\"')'\",true,\")\"],[2,15,2,36,81,84,\"expr\",false,\"{ print(x); print(i) }\"],[2,15,2,15,54,81,\"'{'\",true,\"{\"],[2,17,2,24,64,81,\"expr\",false,\"print(x)\"],[2,17,2,21,55,57,\"SYMBOL_FUNCTION_CALL\",true,\"print\"],[2,17,2,21,57,64,\"expr\",false,\"print\"],[2,22,2,22,56,64,\"'('\",true,\"(\"],[2,23,2,23,58,60,\"SYMBOL\",true,\"x\"],[2,23,2,23,60,64,\"expr\",false,\"x\"],[2,24,2,24,59,64,\"')'\",true,\")\"],[2,25,2,25,65,81,\"';'\",true,\";\"],[2,27,2,34,77,81,\"expr\",false,\"print(i)\"],[2,27,2,31,68,70,\"SYMBOL_FUNCTION_CALL\",true,\"print\"],[2,27,2,31,70,77,\"expr\",false,\"print\"],[2,32,2,32,69,77,\"'('\",true,\"(\"],[2,33,2,33,71,73,\"SYMBOL\",true,\"i\"],[2,33,2,33,73,77,\"expr\",false,\"i\"],[2,34,2,34,72,77,\"')'\",true,\")\"],[2,36,2,36,78,81,\"'}'\",true,\"}\"]","filePath":"/tmp/tmp-1379899-zGahXwn56NfD-.R"}],".meta":{}},"normalize":{"ast":{"type":"RProject","files":[{"root":{"type":"RExpressionList","children":[{"type":"RIfThenElse","condition":{"type":"RBinaryOp","location":[1,12,1,12],"lhs":{"type":"RSymbol","location":[1,4,1,10],"content":"unknown","lexeme":"unknown","info":{"fullRange":[1,4,1,10],"adToks":[],"id":0,"parent":2,"role":"bin-l","index":0,"nest":1,"file":"/tmp/tmp-1379899-zGahXwn56NfD-.R"}},"rhs":{"location":[1,14,1,14],"lexeme":"0","info":{"fullRange":[1,14,1,14],"adToks":[],"id":1,"parent":2,"role":"bin-r","index":1,"nest":1,"file":"/tmp/tmp-1379899-zGahXwn56NfD-.R"},"type":"RNumber","content":{"num":0,"complexNumber":false,"markedAsInt":false}},"operator":">","lexeme":">","info":{"fullRange":[1,4,1,14],"adToks":[],"id":2,"parent":15,"nest":1,"file":"/tmp/tmp-1379899-zGahXwn56NfD-.R","role":"if-c"}},"then":{"type":"RExpressionList","children":[{"type":"RBinaryOp","location":[1,21,1,22],"lhs":{"type":"RSymbol","location":[1,19,1,19],"content":"x","lexeme":"x","info":{"fullRange":[1,19,1,19],"adToks":[],"id":5,"parent":7,"role":"bin-l","index":0,"nest":1,"file":"/tmp/tmp-1379899-zGahXwn56NfD-.R"}},"rhs":{"location":[1,24,1,24],"lexeme":"2","info":{"fullRange":[1,24,1,24],"adToks":[],"id":6,"parent":7,"role":"bin-r","index":1,"nest":1,"file":"/tmp/tmp-1379899-zGahXwn56NfD-.R"},"type":"RNumber","content":{"num":2,"complexNumber":false,"markedAsInt":false}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,19,1,24],"adToks":[],"id":7,"parent":8,"nest":1,"file":"/tmp/tmp-1379899-zGahXwn56NfD-.R","index":0,"role":"el-c"}}],"grouping":[{"type":"RSymbol","location":[1,17,1,17],"content":"{","lexeme":"{","info":{"fullRange":[1,17,1,26],"adToks":[],"id":3,"parent":8,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-1379899-zGahXwn56NfD-.R"}},{"type":"RSymbol","location":[1,26,1,26],"content":"}","lexeme":"}","info":{"fullRange":[1,17,1,26],"adToks":[],"id":4,"parent":8,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-1379899-zGahXwn56NfD-.R"}}],"info":{"adToks":[],"id":8,"parent":15,"nest":1,"file":"/tmp/tmp-1379899-zGahXwn56NfD-.R","index":1,"role":"if-then"}},"location":[1,1,1,2],"lexeme":"if","info":{"fullRange":[1,1,1,42],"adToks":[],"id":15,"parent":32,"nest":1,"file":"/tmp/tmp-1379899-zGahXwn56NfD-.R","index":0,"role":"el-c"},"otherwise":{"type":"RExpressionList","children":[{"type":"RBinaryOp","location":[1,37,1,38],"lhs":{"type":"RSymbol","location":[1,35,1,35],"content":"x","lexeme":"x","info":{"fullRange":[1,35,1,35],"adToks":[],"id":11,"parent":13,"role":"bin-l","index":0,"nest":1,"file":"/tmp/tmp-1379899-zGahXwn56NfD-.R"}},"rhs":{"location":[1,40,1,40],"lexeme":"5","info":{"fullRange":[1,40,1,40],"adToks":[],"id":12,"parent":13,"role":"bin-r","index":1,"nest":1,"file":"/tmp/tmp-1379899-zGahXwn56NfD-.R"},"type":"RNumber","content":{"num":5,"complexNumber":false,"markedAsInt":false}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,35,1,40],"adToks":[],"id":13,"parent":14,"nest":1,"file":"/tmp/tmp-1379899-zGahXwn56NfD-.R","index":0,"role":"el-c"}}],"grouping":[{"type":"RSymbol","location":[1,33,1,33],"content":"{","lexeme":"{","info":{"fullRange":[1,33,1,42],"adToks":[],"id":9,"parent":14,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-1379899-zGahXwn56NfD-.R"}},{"type":"RSymbol","location":[1,42,1,42],"content":"}","lexeme":"}","info":{"fullRange":[1,33,1,42],"adToks":[],"id":10,"parent":14,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-1379899-zGahXwn56NfD-.R"}}],"info":{"adToks":[],"id":14,"parent":15,"nest":1,"file":"/tmp/tmp-1379899-zGahXwn56NfD-.R","index":2,"role":"if-other"}}},{"type":"RForLoop","variable":{"type":"RSymbol","location":[2,5,2,5],"content":"i","lexeme":"i","info":{"adToks":[],"id":16,"parent":31,"role":"for-var","index":0,"nest":1,"file":"/tmp/tmp-1379899-zGahXwn56NfD-.R"}},"vector":{"type":"RBinaryOp","location":[2,11,2,11],"lhs":{"location":[2,10,2,10],"lexeme":"1","info":{"fullRange":[2,10,2,10],"adToks":[],"id":17,"parent":19,"role":"bin-l","index":0,"nest":1,"file":"/tmp/tmp-1379899-zGahXwn56NfD-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"rhs":{"type":"RSymbol","location":[2,12,2,12],"content":"x","lexeme":"x","info":{"fullRange":[2,12,2,12],"adToks":[],"id":18,"parent":19,"role":"bin-r","index":1,"nest":1,"file":"/tmp/tmp-1379899-zGahXwn56NfD-.R"}},"operator":":","lexeme":":","info":{"fullRange":[2,10,2,12],"adToks":[],"id":19,"parent":31,"nest":1,"file":"/tmp/tmp-1379899-zGahXwn56NfD-.R","index":1,"role":"for-vec"}},"body":{"type":"RExpressionList","children":[{"type":"RFunctionCall","named":true,"location":[2,17,2,21],"lexeme":"print","functionName":{"type":"RSymbol","location":[2,17,2,21],"content":"print","lexeme":"print","info":{"fullRange":[2,17,2,24],"adToks":[],"id":22,"parent":25,"role":"call-name","index":0,"nest":1,"file":"/tmp/tmp-1379899-zGahXwn56NfD-.R"}},"arguments":[{"type":"RArgument","location":[2,23,2,23],"lexeme":"x","value":{"type":"RSymbol","location":[2,23,2,23],"content":"x","lexeme":"x","info":{"fullRange":[2,23,2,23],"adToks":[],"id":23,"parent":24,"role":"arg-v","index":0,"nest":1,"file":"/tmp/tmp-1379899-zGahXwn56NfD-.R"}},"info":{"fullRange":[2,23,2,23],"adToks":[],"id":24,"parent":25,"nest":1,"file":"/tmp/tmp-1379899-zGahXwn56NfD-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[2,17,2,24],"adToks":[],"id":25,"parent":30,"nest":1,"file":"/tmp/tmp-1379899-zGahXwn56NfD-.R","index":0,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[2,27,2,31],"lexeme":"print","functionName":{"type":"RSymbol","location":[2,27,2,31],"content":"print","lexeme":"print","info":{"fullRange":[2,27,2,34],"adToks":[],"id":26,"parent":29,"role":"call-name","index":0,"nest":1,"file":"/tmp/tmp-1379899-zGahXwn56NfD-.R"}},"arguments":[{"type":"RArgument","location":[2,33,2,33],"lexeme":"i","value":{"type":"RSymbol","location":[2,33,2,33],"content":"i","lexeme":"i","info":{"fullRange":[2,33,2,33],"adToks":[],"id":27,"parent":28,"role":"arg-v","index":0,"nest":1,"file":"/tmp/tmp-1379899-zGahXwn56NfD-.R"}},"info":{"fullRange":[2,33,2,33],"adToks":[],"id":28,"parent":29,"nest":1,"file":"/tmp/tmp-1379899-zGahXwn56NfD-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[2,27,2,34],"adToks":[],"id":29,"parent":30,"nest":1,"file":"/tmp/tmp-1379899-zGahXwn56NfD-.R","index":1,"role":"el-c"}}],"grouping":[{"type":"RSymbol","location":[2,15,2,15],"content":"{","lexeme":"{","info":{"fullRange":[2,15,2,36],"adToks":[],"id":20,"parent":30,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-1379899-zGahXwn56NfD-.R"}},{"type":"RSymbol","location":[2,36,2,36],"content":"}","lexeme":"}","info":{"fullRange":[2,15,2,36],"adToks":[],"id":21,"parent":30,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-1379899-zGahXwn56NfD-.R"}}],"info":{"adToks":[],"id":30,"parent":31,"nest":1,"file":"/tmp/tmp-1379899-zGahXwn56NfD-.R","index":2,"role":"for-b"}},"lexeme":"for","info":{"fullRange":[2,1,2,36],"adToks":[],"id":31,"parent":32,"nest":1,"file":"/tmp/tmp-1379899-zGahXwn56NfD-.R","index":1,"role":"el-c"},"location":[2,1,2,3]}],"info":{"adToks":[],"id":32,"nest":0,"file":"/tmp/tmp-1379899-zGahXwn56NfD-.R","role":"root","index":0}},"filePath":"/tmp/tmp-1379899-zGahXwn56NfD-.R"}],"info":{"id":33}},".meta":{}},"dataflow":{"unknownReferences":[],"in":[{"nodeId":15,"name":"if","type":2},{"nodeId":0,"name":"unknown","type":1024},{"nodeId":2,"name":">","type":2},{"nodeId":7,"name":"<-","cds":[{"id":15,"when":true}],"type":2},{"nodeId":13,"name":"<-","cds":[{"id":15,"when":false}],"type":2},{"nodeId":8,"name":"{","cds":[{"id":15,"when":true}],"type":2},{"nodeId":14,"name":"{","cds":[{"id":15,"when":false}],"type":2},{"nodeId":31,"name":"for","type":2},{"nodeId":19,"name":":","type":2},{"nodeId":25,"name":"print","type":2},{"nodeId":29,"name":"print","type":2}],"out":[{"nodeId":5,"name":"x","type":4,"definedAt":7,"cds":[{"id":15,"when":true}],"value":[6]},{"nodeId":11,"name":"x","type":4,"definedAt":13,"cds":[{"id":15,"when":false}],"value":[12]},{"nodeId":16,"name":"i","type":1}],"environment":{"level":0,"current":{"id":1643,"parent":"<BuiltInEnvironment>","memory":[["x",[{"nodeId":5,"name":"x","type":4,"definedAt":7,"cds":[{"id":15,"when":true}],"value":[6]},{"nodeId":11,"name":"x","type":4,"definedAt":13,"cds":[{"id":15,"when":false}],"value":[12]}]],["#sink:output",[{"nodeId":15,"name":"#sink:output","type":4,"definedAt":15,"cds":[]},{"nodeId":25,"name":"#sink:output","type":4,"definedAt":25,"cds":[]},{"nodeId":29,"name":"#sink:output","type":4,"definedAt":29,"cds":[]}]],["i",[{"nodeId":16,"name":"i","type":1,"definedAt":31,"value":[19],"iterated":true}]]],"globalEnv":true}},"graph":{"rootVertices":[0,1,2,6,5,7,8,12,11,13,14,15,16,17,18,19,23,25,27,29,30,31],"vertexInformation":[[0,{"tag":"use","id":0}],[1,{"tag":"value","id":1}],[2,{"tag":"fcall","id":2,"name":">","onlyBuiltin":true,"args":[{"nodeId":0,"type":32},{"nodeId":1,"type":32}],"origin":["builtin:d"]}],[6,{"tag":"value","id":6}],[5,{"tag":"vdef","id":5,"cds":[{"id":15,"when":true}],"source":[6]}],[7,{"tag":"fcall","id":7,"name":"<-","onlyBuiltin":true,"cds":[{"id":15,"when":true}],"args":[{"nodeId":5,"type":32},{"nodeId":6,"type":32}],"origin":["builtin:assign"]}],[8,{"tag":"fcall","id":8,"name":"{","onlyBuiltin":true,"cds":[{"id":15,"when":true}],"args":[{"nodeId":7,"type":32}],"origin":["builtin:el"]}],[12,{"tag":"value","id":12}],[11,{"tag":"vdef","id":11,"cds":[{"id":15,"when":false}],"source":[12]}],[13,{"tag":"fcall","id":13,"name":"<-","onlyBuiltin":true,"cds":[{"id":15,"when":false}],"args":[{"nodeId":11,"type":32},{"nodeId":12,"type":32}],"origin":["builtin:assign"]}],[14,{"tag":"fcall","id":14,"name":"{","onlyBuiltin":true,"cds":[{"id":15,"when":false}],"args":[{"nodeId":13,"type":32}],"origin":["builtin:el"]}],[15,{"tag":"fcall","id":15,"name":"if","onlyBuiltin":true,"args":[{"nodeId":2,"type":32},{"nodeId":8,"type":32},{"nodeId":14,"type":32}],"origin":["builtin:ite"]}],[16,{"tag":"vdef","id":16,"source":[19]}],[17,{"tag":"value","id":17}],[18,{"tag":"use","id":18}],[19,{"tag":"fcall","id":19,"name":":","onlyBuiltin":true,"args":[{"nodeId":17,"type":32},{"nodeId":18,"type":32}],"origin":["builtin:d"]}],[23,{"tag":"use","id":23,"cds":[{"id":31,"when":true}]}],[25,{"tag":"fcall","id":25,"name":"print","onlyBuiltin":true,"cds":[{"id":31,"when":true}],"args":[{"nodeId":23,"type":32}],"origin":["builtin:d"]}],[27,{"tag":"use","id":27,"cds":[{"id":31,"when":true}]}],[29,{"tag":"fcall","id":29,"name":"print","onlyBuiltin":true,"cds":[{"id":31,"when":true}],"args":[{"nodeId":27,"type":32}],"origin":["builtin:d"]}],[30,{"tag":"fcall","id":30,"name":"{","onlyBuiltin":true,"cds":[{"id":31,"when":true}],"args":[{"nodeId":25,"type":32},{"nodeId":29,"type":32}],"origin":["builtin:el"]}],[31,{"tag":"fcall","id":31,"name":"for","onlyBuiltin":true,"args":[{"nodeId":16,"type":32},{"nodeId":19,"type":32},{"nodeId":30,"type":32}],"origin":["builtin:fl"]}]],"edgeInformation":[[2,[[0,{"types":65}],[1,{"types":65}],[6,{"types":8192,"cd":{"id":15,"when":true}}],[12,{"types":8192,"cd":{"id":15,"when":false}}],["built-in:>",{"types":5}]]],[0,[[1,{"types":4096}]]],[1,[[2,{"types":4096}]]],[7,[[6,{"types":65}],[5,{"types":72}],["built-in:<-",{"types":5}],[8,{"types":4096}]]],[6,[[5,{"types":4096}]]],[5,[[7,{"types":4098}],[6,{"types":2}]]],[8,[[7,{"types":72}],["built-in:{",{"types":5}],[15,{"types":4096}]]],[15,[[8,{"types":72}],[14,{"types":72}],[2,{"types":65}],["built-in:if",{"types":5}],[17,{"types":4096}]]],[13,[[12,{"types":65}],[11,{"types":72}],["built-in:<-",{"types":5}],[14,{"types":4096}]]],[12,[[11,{"types":4096}]]],[11,[[13,{"types":4098}],[12,{"types":2}]]],[14,[[13,{"types":72}],["built-in:{",{"types":5}],[15,{"types":4096}]]],[19,[[17,{"types":65}],[18,{"types":65}],[16,{"types":4096}],["built-in::",{"types":5}]]],[18,[[5,{"types":1}],[11,{"types":1}],[19,{"types":4096}]]],[17,[[18,{"types":4096}]]],[25,[[23,{"types":73}],["built-in:print",{"types":5}],[27,{"types":4096}]]],[23,[[5,{"types":1}],[11,{"types":1}],[25,{"types":4096}]]],[29,[[27,{"types":73}],["built-in:print",{"types":5}],[30,{"types":4096}]]],[27,[[16,{"types":1}],[29,{"types":4096}]]],[30,[[25,{"types":64}],[29,{"types":72}],["built-in:{",{"types":5}],[16,{"types":4096}]]],[16,[[19,{"types":2}],[31,{"types":8194,"cd":{"id":31,"when":false}}],[23,{"types":8192,"cd":{"id":31,"when":true}}]]],[31,[[16,{"types":64}],[19,{"types":65}],[30,{"types":320}],["built-in:for",{"types":5}]]]],"_unknownSideEffects":[],"_ambientAccess":[[15,{"reads":["#options","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}],[25,{"reads":["#option:digits","#option:width","#option:max.print","#option:digits.secs","#option:useFancyQuotes","#option:scipen","#option:OutDec","#option:*","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}],[29,{"reads":["#options","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}]]},"entryPoint":15,"cfgEntry":0,"exitPoints":[{"type":0,"nodeId":31}],"hooks":[],".meta":{}}}}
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
{"type":"response-file-analysis","format":"compact","id":"1","cfg":"ᯡ࡙䂼ࢀܠ墠⹰ₛ⨢灓䤦栱䀭&℡ᤨ೨‶™堥樲Wؠ㰤䠧〬檧ᅎŢ尵礻ᬅᜲ╌⋈夥峴獊嗳䧊彬⢳ʰfጡ䊐Ōlဢ䲙獑җ㘱瞠傱▊祵ᄨ咸䕍ᖳ䮦嗵㢔ᤉ㛎άᜀג䀢㰠ተ噧0䨫րٔᓺ僪ö⅞ᐭ䬱怫熆㢀⃒*呋བ༲⻱拐挗笧䉬ᙇؠᗢϧ玑ᥙℋ⹌ṧܴ眱䋴  ","results":"ᯡࠣ䄬Ԁ朥ᢠ⹰ڀ■㚑䤦檲ⲐŒ≎ĸó⻀ᬵǸ吠拀ຨ㠠禥Ꮚᐰᨀ㢦瀠‣怫₱⧠ᝪ劭᫺⨡䲂ƴŔƄ¤ȄȠ峀˙憮牲凃㮓✾㸢䉧溔㤦⫋㗈L⨠ጳ౬怪ဣࠠ吡稠䄽ຠበเβ嫹籡㉮唦㴵᱀૦ᗨˈ඲â፼仂⃎晀吮㥳䰚呕睎⽟аⱊᔁ甥⏈兕ਦᬧ䲛敔Ⲱͳ敫玱畖Դ㎿Ⲏ㔊瀍吮❔ٕ垤柺㹃㻲䒦椾†犍倅㦩嬻䛈声←厯⩔ⵖ䏁᭸崹䰸㥍憅䱩玭፿ᯄ偬ₔଠH₶\"晠ȉᘠ᛬φᥒԳ⒀¼'α擨-آS࡭≫䠣ⳬᬭ䍀ĈEࠠؖ⡠㦝ᜤ塀⑈ঃ∉㐠ހι႔㋙⫀䁦䀾攧厤㐠؀䍀 ة㌊⁫)猡嵀˔䪢洠ᖼ&ᮛ嚲㬧䊠懻㯾砛ǒŻভ堸ഫ㔺晔௴╧ᓬᢥǠ䛤矰ദૃ᣽Ț♐ࢱ䋺冪㽓⹁䅕ᑆ咁ᒼൟ⺆㩟㺰ĺ洸ދ娌஘஦䍵⌥斺嵯䐽伮ӵ䣼ᅘ楢浞䨦惠〪䐴殖呎᫂قዖ䓌㷡喈⤱΃䂈ϙ၈䈡䍌٠枃⍀ឋⲋ࠾ҠÃⶢ匠Ἲ椦ⓩヶ⻫㥾⁉Ա♊▉⭊ᔵ▉䃱搊㮎濈垞慳梁悙ཤȠ⡳撋佫涚澛把ᾆ῰彗戙㼿栛⡠ᕹ൴樧䃀攥ഹԣ㢤ኚ္ኤ䮟机぀泫ザ⛪㤾⟪ց⩋䕉⍋故╧匦殰汹朣唋⧛攀Ἁൗᒠ擭棩ゎଇ崕ᢢ庛Ȣᵈň䡴䌢㊙ᒣ⋫ⶊ浠攠⦛♢撝淢ཀ恵悾ᆛ嵋掙漧櫛呱ᶊ得標灉ሧⵢఄᠻ⪥Ⴃᄤ㤃ᲆ焓ၥⴂᮅ䢧ᇆᄝᘧ杀朠〹Ժ⣊߈✮᣻ᭈૻ宋❧᝞殡㹣䧃ܺṘ㍍啚枙棛棾枠ນ䇙㝿៘໖ᐸ佒實⬞፵ԇ宓坦幄嬞曶ႍ୆粺佔ڰ˄悹嗇ჾ坔メ喧ۓᾦⳂᎆ䤛ᅤ㌊ᙚ䁣僧ຨ⣒壂廦㤎‖偠㡆὚㑑䔆奅惟渱懴墠ᇅᤧ⃯ሣ惹叆㈔ᢆユ➭炫ᡧⲲជ䣧ᶋᳬ渴术᩻弁㨣級⠵㳻∴碝㢍⋭䶉护屡ኴ媻勊ᖴ㳼头䂍䡷૒ဍ纪囯⪮㈬ᚎ㸮秶忭ဤ㧷؎寅儞咆熼ᾮ嘑屮㘉噶㒫㢮ᜅ嫖ⴿ湴絆充揉㠘叙㺾ᖳᘠ䚢㛌⚲㗍॑㇧፸敍ൂ耛䨘湩⤶糎䛢㻎⛲㤆⯶㽽ၦ๬㕍⏉匣ⲉ䶍ṯࠪ℠偮怣岝ඤ㑅᷊㺭ˇp޽ⳃʅ۪涇㐰晧絠凁¹楳嚋储⭪㛖䘜羡ട䦻ΰךࠫ⩻⇐哯䁖丢瀻級䛳羯椲⻔⁡ぢ琢䉎情嚠ý䈮慷ᅢ啕卶㤫⁐扔䵢㙀֡摉㓐⩐水ǩ⪅搪㨥⣬ьɅ㴆䚐汆ɸੵ䑃❁␬䑑⧉璾椝༢瀨 ᾤ拀縩ᱎ⛔∼㒩⯙剖⊄ᣲှ䙻༳⁝甠➊䡰ʈ〩ᐬᏳᶹ̨ⰱ\\揾尭冺᫠䄶ᗰ㘨≂䇊ἢ救晸䴥撢抈㘺ƨኺ瑯其▥烃ⓩ杆᳁ˠᲢ楍઩扫磠ధ婼䇡䡃ᄸ࿈䚱ƨ൨畕占搂攋↼你䂊䨜ᡏ禱准ⱕ䓔庭⪐丮̹婦ኂ࿬捨⇅Ɑ䛠瞷⁇༠ユ)ᝡ䕆┢⭥㠷ੴԡお䜩㠡࠳ਰᝊ狵ᕇ劆⠛㯆磬䮠⹏汩䜠1捂喳ᐏ፤繴妮㡋䩓ㄒ㐮⼋⸪搸夅Ꮠ䵌ᜨે䌂摥ᠧᓡ☡Ⅳତ∵ᆟ䣾ૅ僧㗬ࠬؼ➉⩺ીᘴ⑔˄欬堩Ӑ孡၊⋸ራ沒厶◑̶␤塒斞ᔺƀ〓Õ絠ж欶ᒑॏ煂◔ᐦ⃢庌勑䓘ᜇⵅᏮ٩穅ⲥ剿爊姊ڭ㕠༵¹ ⼣嗊䛏皖໌፩Ẋ䧪㺷⪎◵灛嚺ៈ坊ᓴ檽╡䝪⭠姯ǰ‬熀㍋炨Дᰢㅂ兩拌㥅㸵⬠ᕐ峈穃┥吷㐲᪊⫌䭒嗴䀶哺䉎⪼⼌㉳喝䟊䒰橐᣷嵅㔂秈ڮ៍ೊ忊‫媛⪸㶄碑ᒦ㪽ナਢᵀފ喿ᐷ␢⵻喀ゎ劏⴮ⷾ渞卻Ǘ㭝㾖䎅ᑦ䵋嚣↠ब⁼幺ሱ棥㊰㦅ᇠҧỊ␅ᐧ敓䤸ㆨ䦥☢䖖㝈慣傮欥系ᗠ剻૘䰛ⷨ慼ᔲ癎⋻╥ᛸ▭太磀䫅⿕↊囊ᢊ勻溭ٴ敌嚧牣䫙➶皿ច࿕Ǭ澝ॽΙ卋בݫ㌭᭹ྲྀ圍圁澥㽶㤳咋ᥔ䘧㔕ޕ哎嬊هⰽ活縛壛㻘窄箕㓬百䔾庸ҭ㈭රᾉັᯟ㨠犺㚑砺曏槭幛礥含嗩ۡ㳔䵪ຩ䗈䦵᥃䃒洫䛺搫獛⹬˶้確嬍⪫ใଦ圷溻♗⼥ដ䵻❱旅ᩓ㷻棞䢛劓⚣⌖ȵ盥ᔺٍ⢝⟱၏圚斳篟㭯羀༡愓ƨᮓ⡗テ㫚֙ʘ撏⴬䍷త䍰ƫ㡟揾㼓㺕ȴ洮ᥦఱ剉⋔ⲫ䱾ଥ㱧ށ៨抷櫭畦䆁䡺᪬擺敛䓧峇㔝ද㷀坙惼䷘ʵ硐፞㑆㮕ۤ箕澖啩爏໩澳䃘䮀籚勍✽㎖ക⶚溿㩑櫋泛⇃㸻暚䚎端捽但掿⛛榓湞獳㨆࢐๟䕓拨俣䡹◳夳ࣟ䏸熷巖໮琿姣㜓沿珺ᙓ⋞⮡⾷ಾ欇㔾嵩⳵䈋樈弽㒛䞕のᚙ⠉᧏Ὢ㋞殼疿湓ớ㑠㴹綋䝀焢╺吚勺秂桵ぱ宺䗗碔䜖漭䋶റ户篶㽛䩕㮶㎖瞁瘸綶㥫渟⬿犮ᣭ檗㟙彮ĕ㚡掍ؒⴓ纽䘑㸍㢚啪㸮ෙ๘䍯ଚᴉ瓚探秏⶟䜭ㄿ⩤侌楔ᴊ㙳䃽㦿尛旚瞋㘢ᗄ従潼ᮉྒྷ橽᳢窽悔ண幾⯒圙憟㋢弅䳚⎢德抨垇奏⬁忂惭ᘍ㻵䮟ߝ㡗囔㠍㈚咫埭絶笕嶝羝叿壛㱱᯿畤\"勭庌琌眦㦇夬枉睸⮛偍㼎䖀稱夌䈉杓⪧䳭㬆䆚⪍京湃྇壑丌䨉笴箝䀢粂睡ᥠ⑜ᐂ彨㯋府̋℀娇噽օ⽣礎夝ᤊᵈ㤃夝嬊潺⬳噔㚀䵎磆䧬搵羁嬝劢ဿᔱ秀䲝̊惩磎媜繏佦ߏ妣样⃤㡐ⵍ儉䮉檵䮝ᤌ嵽秫嶕ᘴ䮎ڵ䔜簻傧݋䑕堈❦対刕܎敧窻富瀉㝞媟䚼爳͇㫀怌⮄儌碷䘣它眼ᰍ丢Ȃ䂳慀⫕ᆁ㬽㤳䜣ऽབ⨰㘍澀ᕜ僨㱃省玉⥰ㆽ漎ᾕ߰◢榃ጸ㣓䃢䴴・⨏仢‭⽗ٿ姢䟆㼡՘⡢㠍䂸段ᒽሱ❐䗇䛂ㄼὀ㰙壜樼徎䙏䚝䘷ὝҔ㭃ᬺ୽䟅䱼ᰉលԚ徘㘱患禬╽㰲᣶䟼⏣㤼ᄐ㧿䷌✌罓㨎䋼圂ͪ䙌⒍䀎ᮍ恰␠㒢ï䮜婂䐍₦䝠㴬椲ጤн塭䠽㙬䗀㄃ḵ䂺ᬀ㼍璌⣘礰ⳃ䨅➒ѤⅣᨇࢺڔ⤂ᄂ梮氌㶂ⰸ撪笔㵬尾烚祼㦲⟈ᤆ秜㊂嚆ჹ䟹䩣㸋㝁孴⺽㔸儂櫌㦼沰擒禌⭣ⷂ㣳Է䌳ܾ唃䐪❳朱ホ䕸㶣簏ᴷ䘒⋍簴潡؂㜔䶋焛簘㰂忋碫氜㑂䂻ᒧ㯰圅总Ⓟ⟲╵ल䓨⧂≒䣈ྌ☊␼㤶ཏח圍Ҵ⣇媲㓂␱⣪⛨⹳爱佸䒦ㄳ沰㓆╜⾂朿儝⑘▜㜿弡䚋䞣瘀ᔓ礿岃ຽ㮖箪㏝኿᣿␯䚲䖶睒棊㹒䰆ⳉ箥季㐊㤖䛊⛒ई㒪旮ⳣ᠉㣜寶⿂嚿㓇ٜ⶜䊰璱❆㜜⺵礗樤㘜ࢯ砮‣₸撟筲␠'嚤係ᛮকಠ䦇停᥹৥ᒄ×ਹຬ䊇䥩ᨘ䲯᪇ृ᧬㋬笺䡗᥵཯ˇ̈́㨃䮇ᬧ㕉䄧༢攄ⵏ冭䣟⹛睎榧䤌爅⃛奓ฌ祘篡㆞䩸籇橔㧊ൌ涄㕚㥺䩔渴᝟ּ⹼棛杜慕ー伛慲庆䣂䏤孅㤺煂分⃉楞ঋ㨄㫧煡ໜ䁄淵Ṭ⤤䂆欹ㄨ佻ɧᅘՠ⧤玊䃘ԣ唌䪅⏶֬㓬䊛ࡑՙ䰏਷ᣛ禔东指׶㦍୼亙㩙㥲⹂箆擟䥋䮌掤嗢ㅇ䪸䞘⑏夬⯜畆୅ㅬ瞂嫆Ӄ伃䧸殅磓ׅ珪䣚ᯪ夲畔伇毺憲⬄哙᭏㦒⡜卷拞旇䭲䐛嵅纟ศ亶ᣀ㸯䬠ᐇ獊䐠Շඛ珽ਙ䳉ᥩⰟᖅ汕懂ʶ嬹お⾧⫆ᤅ簩ኜ୼幩⑌禐ራᚥ懮⡨⩙᭙据噠䪷᾵㇕増Ꮝᙶ棍஻⭾᳅⻮䱼㔈巾椮Ⅹ欧搅拫ㅾੇᙵ䴮熚ᐄ屵䘒慦䏎圭世䥵挊叱⟌㖂䮺圕版絩䳈勅經ẗ⩏ᧅ⯯㿀ጡ必—ᥰ㏮弱⑪箥䩲᠎㗉奲欌塭濉涃涼忕并晰咅ᡙ㧍ㅩ⬬዆Ꭺ֎吁婵篌犆᭘ጕ憭㖖᯺巭ᓮ╹Ḟ嵉㵍୹櫒堆㇫䮄娾姉ᢈṨ䭭娵ߊ孺牱卵㒌ᅩ⢙ᑑ㉍ಎ牕嘕擔粉ᩔ刉ⵌ厎䫉ᙕ懍ඎ㑠๕ᩢ䶛攆挩⍉ㅯ獬哭堩㍪檁嵞ຈ䮂㍐ᾱ哬ᑳ䮃恍䔗㦐尕兡ㆎ❮㫎厥噩坡૗ᴕ⾈掫⬑廍俋林毕坑㓎卡宬幍ᔯ͢ᬋᛕ᧫垅Ⱈ儭֍⿙்复䷶㭳㫑夵圍掋䐑喞䶌畿䎭晭䄈卭狉岕᪌䒀㋟ᣉో䮂毧ᦅˎ杭婀嗽݉䆎欀弾䆋ក歋墍秊㽡௅圭䯌㞝⪵忱㞍ᅻ㭝卅伌巂⫥᭥ᓏ兠᭯偝┍祸ᯇ婝⹈ޤ窪彽<䎀⮱冑和湸ގ፵⸍⭥⪈サⰮ㩷⫽ႝ廊窟⪝´篪儿緡ᄱ犄哎ㆊ⽲ไ墳⒌⛲᳂ሷ┣⬢㺷䀹Ⲧ⦢儻ತ攰ဌ榱⠨拀ෆ崢攋ⓒስ␥䕴㎂ᴻඣ䗖✲㶶ࣁ旍ಒ绦棚⸎⦒殷櫋䜾ⶈ枲䀢糾⽊礈續ዋ妣׏ᥲ氏巑䠌嵶権᡽砏率筫刖ཉஏ笧嵽∽侄篍刣戼僣㍀㳹ฉᡪ娸㾽Ἅ▊۲ㆵ䀊ེ戻徳ˏ愌ᬨ㞳娊⎁ܷ州殨ᔖ犪㎭孬潧㨩名帍㪞稣団㿰焍狘ㄱ䞐彨❡嘳暈䔋᭶儝ⱨ海᫦㷕㠋玑㪲㜅ᒿឈ㭰决傺擠⪠㛳䚪嵪箵勽᭫⯓掾㷝㶼ℏ殰㯍‍唅晶㱝氿䭠⮠塵ᣎĝ杠っ⨍ঌ痨ㅅಊ僠曂呓㞽䄈晿幓畊㿁笚巅主℗ݍ䤙㸻ඔ淆僖悻唆♝渳㰈洆㪮淓孈悜߈偽瑗⚂⛩ᑍ㾿ጒ柏廳ᮽ煽晖ᴫ䟍層⬂廝㑹㉦ᙞ㖫Ⓣ癯曅Ύஸ愀ᘺ㶓㘫˫➤尵⡺㔋➁㻙ѽ瓲ᝍካ好㴜堈㗕☻潠⏩徫意⬔ശ㢽ႊૹ䫶ルഈ涚歹㫺ḏ洜✮㉱ϋ猚⨥㍫⮾ଖઁ㮳⍸瓿➻僋娹䄝坣㘓焩歺嚃㇋潾⢖嘳㢭爉煤ᛥ㇥哺⛣嫨㔍਼嬟♵刍瑾曾朽ㅓ杻挛ة㝓≸⳯ۡᡙဦ|㭠᭕㣼˽᜝㣞䢺杫᝙囫㲩獡昨ጅ」ᴛ堅ါ὿଄᪒㢋Ͻ圄圪㫻栽ᔛ朑掻優℞㠛ὓ壻滩㙭噻㈎㔅㘭㭍矺沗癭ᙅ獿⍹登㶛㛻嫨朵㻫⊋筫ۆ㨉ᦿ盩窊㘽㪌徚੎尋㔏Ⳡ㛡㴳箽䔔௣㇛ጉᴙ⋮㞹⋺徆๯㉋⫽ᬏ盢僵➸朘཮ᇻ╽曤剰㟍玾禕ྵᎵ罍櫥㝍兵擽凨伋㭍溿᪃柄卣㙝䖏ዀ竛徉፼ྑ㵓࿵䴒๋呛ቹ൹ᝃ唩৸➝᪭劽ᄕ徜眹㠻籘沁สᗫ⌌䛶矨珛叉㼃᪋㝧翽嵬筡㚻ᒐ廩♀盝䱾䈗㩵ㄛ㼌༓睕㶝勹⛰⽟㙇在䨏仄犋؈㛲窻㈧垍׼圥ᇧ⣟⨓݆㗇љ槲๣奧ཻ∀嚈綇穽娎࿹哛ᬊ㨇ᛖ淫⎽猗笫㿧ౙ税⯒㵇ؔ㇣毢嶋ួΊ㝀玛侻弗枂絳絘☑㜤牝ၾ日媔ẫ䳟ช〈箷櫏昂ᜪ竝᥿䷬ᛪ盇汿箕⺣岝竚票Ꭷ㩫击㹹亢㘋ŝڊಌ粱໚洞ᕰ᷷対㧿⽼秛撸稐澗㢷ᛙḂ㚒粛ⳟᜓ㟳㣇䯿؍潴缑⹛絡㚿㕧凞斎滭啙㰺缜筑皯沘揬伒珳恚䦕ڶ盧Ո䗱὆ᗻᱼ庋图稇琈ЅἜ尯㛝Њ⌐痷⠉瘏ᩨ粓䏍┆湉热ₜؚ‍君ᓞ昌澪箋癚⸙⟂羛弈淿ྱ緗⪞˭ề坯瓚ḃᾤ糯㶘Ȝ᜻㖗些下橪糇↯ᯥ⺽㏵᫞穠癰焎⿚ᨈ睆奫〯⇶廅癦႟䁽倅焯㣬Ⱄᾚ瞡ࣿ䏹้ἷ䶜娃♆狯⧘ᰓậ瘧粝ᗹ庚祳ṛ௰珫琫ଝᷡ潚ョᬘ绵㽒⭇嫉㭭湴离⯸曨㺾秇憛盻嚱筭塖⟧㾇㶧罻䰇⿓珓ᗾᏱ๼炳ǘ↖眷簭䂝⟮ۅ套Ü忬澸焣掘⸅㈾矟ᩋⷵ徘烷実ῶۛ翗梌ᷲ妃巽瀿叾∙娇Ꮠ⼖ਃ昷⧜紖ⷩ⭡㶾玿儮؛䨁痌㸱欑䔽ಕ਒任枍㴎惺䆖晻㠌෎㬅㢨⌯Ɯ⬔෤羔ϟ璷䫮⚛ᩈ῕Ỗ橋╋㿜ᐐᏼ㾉綵㓗䫆倘㼅玪ṛ㡛懠叜崇櫡依㵄焗噡⾛⤮እ囷㭠ᷯΝ㴔Ꮱêɞჳ䫎ᐦ欆䂉㺭㭏泷᣼憱䯣ὐ㳂ぷ䙆㴛ᘇ嫊廱塐ᩀ巜᠓淣ⅻ䴛瞰₞㬚夀澰㻢䣍期Ẍ–㟼愛㴟皇䟞漧7㫉満յ⠧࿝⨫篱羛岻甭䤡娘嶏Ὲ廇箧ⲇ㐸ɓت刺䣀ωসㄻᩪ楛⓲ᢨ淂֭牐ಳ劔঴㔹඄ᚰ曩凖䓠ଈ朢⁰ᄦᢰ掂৬╹ৄ㔻稹ㆶ摞䃸濒㶬ń㢤爷ా➑伄㖥Ṧ䥏䛏ሀᵫĢḯ⟫زϲᏐ₮ܧ垄災ƨ竘᚟ጣ儭た枖Ⱦ㊠∞笚怵偿ǭ磥渰樝渗罹᝿ΐ㚰㺾೙帀䢖⹯օ䄠䤝犒現¾㳪ゕ啪ㄚ墁࿎伏㤣⨋ֽ翳⿩ᆋ͗眧䔌⢘䈿侱ኧ秙悯ঝ刑෥ᾆɠಳᬞ枤▏灬ơ祂ឿ஝㽓籒ᄃ㒤炤♁$䢍ⶫƟ宩潻׽洕࿽₤⌢ऄ㏖ᑧ㮎࿋渣⨴ᦠ煢历棯ォ㴉൹嶞盚ऻべǫ墦橨探ῶ屚䢭㶉ൿ忞䙥報ၫ慘碥漐䥽Ἦ߻烡ͻ爄㪖ⓙ徇㒒狑ڪ搀噝‬⡜é⍀ດ♱洦ᄽ㷟řиឰ樢ԭ屛ࢵ綑ૣ弱掦㐅忑ᇙ禺ᦐ䗃䠑屄惦Ε৵䯡♦ᴲ撝绲宯擇㳃ᲕⷬჁɂด㘖繤瘈ᒓ庠ێ❀梂抩䃼眴䍎獨㼞硦挷ᒜ㇨䜳⥷ྍ媔䟯✻㲟杴㒖燸ʉᷞ憂ذᡩㄣ㦪ቒ༢掻ເ㲱䌚䤆垥โ׼ᅸ瓼綩嵹䤃⵹ࣰ␁⛦琲⟊嚯妶ᜀ倝␄㹔筀戽࢘⢑䨘䜽瞸焼确ᷠ岂吕乖݄掛ㅬ㕱㓥ᬁ汥䇲秮歏᭕ީ柾惢推狘ⓑ⭤圳㲍兠䕿暗㡃嶫硎夈Ꮗජ㎱ᾥ嬳瑡懟究ၟ′䤩噘歎ጁ㙰⠮楤ᔂ粛ᅓ䞄ᣈ僝䦪ᡕᤏ捦昁咖博㜾㎦ㅣ樂Ῐ䶣௖ᩄ䢳择ဋ励挙ໃ⒙ㆄ☮ᅤ呃䁪ㇼΚ揽哰⸑䟘о翓ৗࠜέ㿃摯᭨⣃氧ഴ⡪烧ሾɴ冐䗱ᬘ梲ફ乕घᱵ౅僩☙≋撝ᄸ⠊ᖤ曬䚯晏ԍᏭਅ䢩͇ⴴ㊆ㆎ☖ፍ㖝祬ॊ擈඀ਨ⥪浅㤶➬䧮⚄栨䦳湭癘⢰揜䯖山嚚⌻ҋ憳䑖ὤ䰜̗ख़é኷೤ⴚ⊤缍呮ᅊ▆ᛄ懂ᩭ╜焜ሯ睜㧡⇙Ჷઙ䨅䦹Ụ囥侭䩘ᒦ፩໊Ⱁ棆䢰ҋ䦭⛳戨䯝狗䑚䒰ጎ䢴㒑Ä窴੻凖⟜⢸䌃梫嗬⾔捖䧞䫡᳧咺₂榮㡼ၤ熂凗ⵖ哠㌏ঊ㼉尚㠾㷋兆硵ᥥㇲ䱮穃㓔ዂ෺けཇ⬵媙⫣䝝 咂横ी璱ኮ䱠⢉岦Ⴕኒ॒⑭ᄩʜ羑䵻㤗Ђ䭯堹周༲䩱熉⟞῟ⱜᒪ៲礖捸䥆㟞⒆㰳⊅䨏Ⓕ漈灢啮捛䣼㊅䴏䂹⛄溿㲄ᛥ◫Ṭ缳⤬䅜;双䱚₉䓋㺼呱穌施ာ幓ܯ獒ᥡ㈶丶⦉瓅ହ䩬ᨔףጌ潓䣬⍊䒰琄畊㣆媄涱斩榑㦽᝴嗬൫㕚瓢ᢄ୆⯩٤粱乲䅲獏✔䙣璑䝆ޝʞ䲪⩞᳆圸㎶ƺ䝧⬽⊳羖䵖䭹右垺ⰹ⾄↼媘始♺ᶴ䤳৩仠ᤍ厜伂㔖緅✽㙶ⅸ斚᧌悓嫮❋᳝㋳䴤㐩㄄ᖸ窀劀⚻ᄤ悳᛫ᕃ環吉䬪⥱㑧䮼屷繑╌搼廃妨୔ೳ䍔乜㑹另璹ᙫ䆓攎ሀ揜焫⽑漨玵䪟両洧砱粚滢ԣ⁜忂嶯ݔ✢匭䫚⺚ᴄ⌲窅ᨉ׃ᠢ䙓廲὞Ӓ爽䪪㋙奄䞀Éⅽ䄨楰䢭ᴯࣥ剩ౚ⛡ᶨ㺥ढ梂䜍Ҭ䍰哣擇Ҫड䌬☸ㆄㆤ噢冷↨Ɛ卐狣溧䱎挶®⌱㡄㶪㲎墙撎ᦌጒ࿁繐稰ፎ㊕๒〒㞆盡皛㧘➛ᴜ亲焐幝粤琁䨾⃹ᅦឲ䙱ਠᜦᱼ䗜๩捃精㌟ാ㯞⊅»嚉᧋暕ኢ睳冮卂㲣猉䷰⻹吅灱⹩৮枋᫄殓塪୐拮犝䪦⿹睛ࢱ㺙楓✵ᐜ暒ʬ⭋䃢狵垠␥ᛧ㤋ṥ䗷攋Ⴌ廌⯪W糩ͣ䠩⊹₵⦷年㨈暝ᡔ爒ቪ㍔㔟勷ࢤ䚌亅⦅兾⧍㪁ၨ剫ứⓝ䥅㶝䩟忹勧⩿ॵ䗦搴儔䖳䕏⃑拉珵䦾⛉㖶㾶扽◐ᚌ呴䈫ᝎ⃍匜玢ⴉゆᖄ穻㙣ᤨ♎ᆨ翳⡯ⳕᵻ珽俞⮼ݘᙹ٪槔օỏ㾓ᙋ擘䳿੪䢑⣙η౷ຕ廹ᙠ姸耂幎㕟ዋ䩳䱡㗾嚷㞺穣昐嚴尢尳◯孄⽧㈨⮆㨒෧呵層旙ᕬ墴䳫䥫䳇㽳⋲ⴥォᖵ㉽㱺ᘈ➌屜塂孉䃘የ犾Ⱑ㕹䫅ᅱ嚑攤ᘪ徬秪榖壕哻଑⪚₵㴄ଆ䅠↳斴幪紃ᓏ摚䫸䯞ⵙ✙㧆晰ㆇᔴ׹ᜳཋ僬擏峴⫁⡡㬵ᰛ垳妊ᨚ坧ᢪ䏊ᕍᏴ瓥⬡䡾ヅ恧ុ㪟ㅘ咊勲溒⨯᭙ଲ䬈〭Ⰹ㞶灵▞בᜬ崙ʲೊ⥝檽ெ⤦ⷙࠇ䆼շ㥔ܒ匊䑊滉品೯ᎃ⢭⟵笴卼ᧁ喬┼刺摊㕏ۘ⫴犃ᝮ㿥更ݹ喆祆攊小ᐳ淌俩拰籯䢪㩅琇⼷অ啠撶垜妋Ë᱕ጃ੒乹㛕⯤⁴ⵦ喾咂墏ⴳ㏎㿭᫱⒣ⴜ㹙僵筹㪎ᘕᝦ塴埊翯Ớ࣎后⤉⒵哶㭺੮Ն啁ᶺ癫㓏ድ祉厴于㠅歷奻㖙ǯ氎哒庲勩ㅝ㫦殣ྶⰕॴñ浹ᕽ哘啲吋珩㻎᪫䪻ⴝ㧅橕粸▊Փ嘌劋㴊㐗㳗甃ʽ䣕㷥෶奺⵭嘅咗᥺睋巫ˏ䫷⨥ⵝ◕ᅷ煺ᶘ啴晪媫㝫߫䫛嫧殛⽃㨥潵឴ᵣ║哱唈攳嫌⛗㲢ᬶ爣㬥ੵ≵䵬┰㜆唦䝒෬棉崘汻䧣宕䱪ᾲ 㕏暸囔䂒❉燛ڿੵ⡳Ⳮ帤㴼⎋㇎ᘥ尘浪ᭋ㻍⫼ᮈ槣㊕ፖʽ㶃㸶㑤冺栻䳯Ǖ㬎ᬂ桩㷭Ŕ睵獱䕞㒸兌妫ロ䗞烸⯟ⶶ䀙䳖ぷƵⷨ垠嚝ዊ粨廇夝㐃⡓≶幅䶆㚉䷍㓜壣⹻嚍ᫀ囌␌沮仙ᡕ⓷暆瘟ᒙ匹၊಴ⳝዣ櫉ࢳ┕۴㙷⎇䖷啋ᦶ䳋ᣬ᳄䚥⩔潽㿕祖㢲ẓⵇ㘑ᕚ礂ᛯ׋ᛂᮠ櫓⦕᭔坵䑱ⴭ㒵凟᥻Ẉ四㚰⭤槍㾍㫶⓴㮔ᕦ㗩巆嶫㤖ख़✐䩚澵⟕競㓷歧৾ᒭ娶䣻䐓经⫖⍑涃⽡捴曶΍䷋呍剰䕨攫჊儅ღ₱廁亲ᨹӃ؝ፐ儢ӣ捁墪ॾ䏀漁㺄帶䘼天䛢痈朙㶩㌯ࣗ㈥䋄⢑䙥朹乯ᅶ䙇叨峂代⩎ⷑຶ⬞⯱‵࢕ӵݵ㖇䖩咚瓒墎ᷕᛑ⭱殥⌍䧔⪃䞚䶘矽兦璻ώ㚸㫍⩱毣⟥㊖畴捿嗯ᓉ垄摫羍䷁什㫬ॗ㣕㹕㝾ކ淛圩媦滻梏ᣌ䛧㪱湇⅍垦ᓳ㖦Ծ睘崶椺瞉燁盷㬲氻₽ค㽿⎛浩啺慖䲛構瓘㒡䭞⭴㫙൧摅呸敩磍呠扫ࢌ৞㌋㩤滍㧵㢗ཽ此緎盝嬪䭻䲏㵶窤ฏ⬡⇽㬕緶ᶃ㸋璳崖棺㯨旋㼖痒涯㪍礗槸ޘ槠盾ᜆ塛吏ᗒ໼◁桿⍅☔࿼⭳巨甭唘嘋堊曧㻸狝楥ℽ粖仿歴㖐ᓸ怎礋⸉绐ጒ㭃泇⋝漖穲ͽḙ㙇幔卛᪯勃牦玀涓㸭⨕ᦃώ啈㕵傚庚疈ៈᛀږ䴫㲙㻄൳箕淵盽后戚媍߉盱⩣楫ⱝᡦす箛巘ໜ対捒Ὃ結傷篔Ⳑⶍ玔㛽㊶㶓甇唊怛穯䏐皿䩝⦥㎣〭⏳䃶᷏礝⿡湛〽篘↩ݤᶳ␣叺䧵ფ㵒ྠ㺆漦㦈⢝䛓狦䨺䒣ሗ獾ℓ䶴ฯᵡ楺‌寖㼏窍涞㛍Ö塘ñ㸇瞸㺖侦ᆋ⭕⚻尌Ṑ燣朖঵䖓市ู叔碛収碒戝䮏樏㼣ࠖࡔ罰櫊๬媾姛w棎䈄᪖濰澍䌯៾䆻̹ീ剱帝夻咁દ䜏⴨㋅Ĭ᱔ფ挡眂䐾纺⬽ₔ䍿櫜ṭ❃‵㸶በ⎹呇嫱煍ዑ坄㻿岼漹◭梮䷰䎍ο畻墱紛㜍䏈ㆠ١澀獃጗烻ᄕ䎓໸パ慦Ⰾ㻉懣᩼ḯⷣ䒧俽⣧涛ཬ㷞泧爺㒅瞅殢῜巃晶㩘礝乚ໜ㟁䱛ఌ粓۱䝬Ḡ玃丕ᅘͿ䏸痉匡內䬿䂐仒䝉ᦄ旝涬せ备㸛෕夷ḛ䜻旐㋡穎ḿ⊊笄ୱℊ絧߇圱暚ᖋ滑䇔᫿䦀盝璬⥑惿掁㐢㵮栫㼪歘冮❪ᠻ㔝浭⩙热⎨侀㽱嵇഻緝ঠ㭑᡹嬳㡔ṓ℞Ꭺ侇峉溛⪽⒝⨏䛦ᶐ檳匕㻿攟ớ矬㰺矚䬻䗞庱ک椊⋃懕፛㥣ญᑳ冮喧唋䟑槳䞽ᬮ呃৊瀶ᾞƥ矚㬱叧焿傟刂☬ᣣン牮煶㓱姁伊㤡柚಺痄㇘暯沛ㅓㄬ慙ѼᎶ䱂㯩䵇ҌᲗ盺㮺ᤴ攩攔䱛䓧卹禟帥ⶇ䀌ಁ姗੕Ẍ泣浭㡕㚟啈䵠㗹埦ᖯ䚙憡枣Ṕ緉熯偗㥯Ꮐ㡮㰁唇ᚉ亏᧧稫᦯䢝Ȑ䡾⢐䛵ړ嵢睚瑎璱⼄〥氹֥禔汦糘崩穫心㓛♆ᣴ捁ਰ崱㫦喖⑽ᅰ⑺璌ᜃ⻚Ṕ汛掍䌜㙗㆓甭叾学㷺ක㯁俆̾ゟ槡ڗ᭝㳃⇮氁ロ卌㒖㕾䡆ㆺ㊗妨♅㊤投ព䏱㓮捶侮㏥牆皻悁槣̇ᶆ㗳⨬⭞罵㌪从㧕ရ漹ኋ㨚孿樬燅ौ⑐㴞祴瘑㗍㐧嶿ⓨ榷孵⪏✓㼶䳐䵠䥷睞㎚爆◯㺙□竳ੌ抶勯㦶拢⥽ཌྷ◁䠴һ⺏☄䠜浹ⵃ䃮㕛礋㐟ဌ㦖嘫礻墐◐✀Გ箂疬ἲ猘痥ⷝ庶䆒᥼埁㬞䪴ᴃ⚵㕏湔崅㎾䴉㯓ᯧ煽睈懜埫᷼綳ˌⳕ榖㏶⵰ᰩ璇ಹ疙䦢囤孠惋༯ⓖᳳ玒⻲㬙羦梿禙⇠嚟ᢤ䲣ശ湕ञ瘺ⰺ᭥瑷瑼ኑ䗚杗`⁓捌勘᳨㐉⶙㸖櫷璸ᒗᖾ昺棜爳⯯⅐笄䌫ⲗ哕嚇㚹㶞槟ᙦ䠪畫׮竕⋤⭇ݜケ汶䤻秋嘁䠌媌綫绌㟶泿Ᏽ⺭㧶娆Ḓ綔▿噖᥊秫狌㳙⫳氁䴈ᡉ競ჼ涕䳀圙椪榵㝯᫙匋⭏ൃㇵ䩗惋⎟猸㙰ᦌ笅᲍ộ䬛ⵖళ㙩炶罻ঌ嘌㙘宏⋋扷孓猗䉢䰰㋅圻僸掜ᗜ♷ᨆ睫撌櫰䬟ᕢ⽅㟵熚楹檗ෙٯᮚ抋࿏佗泣㵴㘎㮍糷岹䦈ය㋌壶曋㼕櫝ታ奌潼㕉摦㊽棛冫㯔幖緋≬㝜挂⭗ⷈ㉍狗擿ங㗩杂溾⧻㭍ו᫲宥⸉壍娛睿庝ᨉߍḦ瞫䄍売㤇獿ᘋ㘵櫻呼梄痀汭࿕⛣☭絚伋୶溃㎍壗ཹ枅秜眘ᠲ移璍旕仳䭭㒷㸍䐇㻺ᗾ淠❱ᩲ熻竌獽嬓犮㙧㿕璖ᨽ䞊ᘎ盔䩮罫端⻔Ἅ毶滅㙝巖ዻ掞撼垇婎纛槎䧞⼙千䰣㹖啶໽禜ᒯ智ᬜ瓡壄叻܁宙䑇㯟၇緹⒐㷸枧壮欻Ⲯ癳✋簚乙ᷙ柶滸⚍䧱睿⩾縳䂏埝䈐޺汓㿾卖懿澁暲暎Ἷ㨧Ώ᝗Ȃᭆ渓㚍橗Ӹ璄㷧睨㼾滛祎䇔Ӭ宭䶟㉽䋗灎ट疿㜶峁抛岮敿✖箔Ἇㄦ捷ݼ玘瘙✈宊愧䣯⫳湠尜ᴂ㡃帆;熔⎵囇廪暛䌍㜍ለⵓⷨ祦䱋摜Ċ䏭盆櫶皓䢌ᢖᔏ獌皰嵲6ᴍ䢫仉ಙ濁⩚⧊穩˻Ⅲ瘨奐䶨ਗ䆗ä᛽Q䔫熥劒ᝫ⑫㕋噂䄡塾椠犕㪶௢湥㖥࣐⋷䙀Ę湥孖眽椆ήຐ䧌湋纏䓽櫫尉涮婍粯ͺ䫄ටཾ從秧㌘⺲጑囒ὀ㲞笛幜禅␇坆㬦琧෍㒘⮋㮈ῗ㜭佦ࣹ甔淓ယ㰶旧μ䎴弆ߞ埌筭祪冸㻃緋佽徹怩劎曜弊㍊浳㛍䜖㦿忌ν㚉⦆璅ᘽ䭟圁某ᾔ矱潯㱟ᤖ⸋价泮曧⦯嚙ᛠ史滹ㆃ絳ќ庘䏁ཛྷ㡱疛┽䠈㴔㶞Რ磚䡎䅘㖟㐛睚㦊棻⸾Ꮡ㬒㬣汻㥕宖㝜箉緑亴渺懛㠍Თ䗲㤤徝㑫疮㽙䬕㐊㘾㶞睓ᶾ䏖؃ޱ欍㣪筯⤖㌋䷶⽮㨁紇算ᆔ昚ݺ任㡋禚፛撊㏑⹭㩆牷኏▒ᶇ஁䙷㥭壺歛夗ᶻ⻖㷅敷㍷㒘旰枳瓒秣䇎埼疉௉๱㼞㾷冾沟眐圪Ⲹ祃縯潟䮋环๰ᣆ挝≷罵澕᝔ᲈ爽悏ഏ⬛Đ䜖嶁犫瘽䎗ׯ㬬ท㋉爯峜ഀ⏓⾩㧭筛潽杲ᬈ堃ⳬ玈峯᧞㬗疥睩㻎爓放箚凵涋Ⲷ燦櫏曎܃宸⻚㹩≗๿⿕㫺厗沦窫䘯箼✔አ癳㲖窇煽㖈痢杹嵌罆䬖叛⾂䯫ឳ㼱殛炎㒜巽䴵床ᄽ䑧䟻ㄝ㰚潗㾥洇㮗翿㗺瞜岥岛䙏㏘洗殩ྑ㪣早྾ㅺ㓺្峚砓柎૘∋ந栜㷁瓗㧗Ὼ帅䞕帊縻堿ۘ䈔䦸潭㸹繗ቾ⶗㮬搇庖ぽ嘎偍༓߃滝帙櫛眔粘嘕ݡ湈㓛妏玍缄㻣瘠种硻恟⤐清篻嵦熓伾㫜眝殲相砯䪷㵭矰㔚㜮忁耟ᤏ找⚇䔟眴㣁昗⇏ⶖ凿埕⵩癧学ᒘ玗Ⱍ໔屑縧⹶⎗樑垬㰾眻䂾˙Ἓ䇃杘耂炗ⵟ䐽缅俿ᱷ㶙䟏᠏戉ᯬ䉥㹵枛濿䮒ਛ᧬ᴿ㣇瑏⇙⨔ߦ濷᧽敛㛽柛ค䅃ố礷敏勉愘柜ຬ孓澯䐬湷竴䮖㺩灧勏䃘ܝ柌❜署潧Ⓠ級㫱䜡㿉琷搾↞䈐箲຺羣獏๟徑㷽埫㷁緷溻濎朙㏏ཧΐ晑⣝依寭៎㴤㑒沿敀电亨俨Ⱒ穇恎抚̀㑅ᱡッᐷ⥜僈古¶漷〢纥晤䋨戙ᰨ堯哣匬沬厽䨂␪౤䜺摺墁௮ᬱ㓂塯羽㸊Ꮚଊഛ晦㝱䈟板潉Ἤ䌥䭨攟௚帨㾒㹢棦ʾ戓ㄠ戨綁㲯敯ଫ␟ץ૎₉羿ᢲ䣒军债㇔炕奉㶎佪硃₃ʚ֔维ᡤ愡れ剱਻ᬉ䖠ᘢ†H什2䅀ㆀሣ6梊䣰͇Ðడ廧൓ᒼ刺ѩㄐ㿆ᘶẚ悧㷪㊯晞愑㘓⿏嵙罛淎熝∟ఓḰᱛ楍⚶⩛㏹᠇㲤妗歿抜㞘⨚⹷㪡澖⦝乸ୌ怒糎࣏创䬞キ〞͕秉ࣰ嶜ด㟣瓆羻福凁團䠶濼倽纅৿ఠ帑攻怑㼎ᘷ嫿巙ओ㟲⯎綫昇瞜缰∈㿌們篿䧾壿䬀௿ມ㠩溷稽喐Ⱃ爠ȳᵡ᠀嘹粘幙㚞㓠㚩⿥ࡵ禁ᠨ挞穅培㽚纏碏營嘛昶怚缻翗溬土尘⤷㽿摕疧差淊Ĉ宭䭳曡籅㡯璭⸿埏Ԏ络㈚ܐဃ㽦ឤ你䘸䱻姇瑫䯟幍ᘸМଙ╦ 愰忙罍呅緕磿炕ޟ䫟᧞䠜䧁⸑小㐮澵塗绤ƽ禚ď核ᒟ๪⽜㪚匓樋矱架潭仨㶠؍焯悗偝Ẻ擜翹斓ḋT箻瞞Ŀ巖㬅皳污䈏㗀 簴⳰юڷ濟匘ພ᫠稙㬰᠊埠䁦彫绅綕竈ୀ኏䊠䗞⨢瘘株䀧⁙忝灦ƍ綸ڟ瑿䶈ጘ㻀ⴢ•䈣䨯灅䁞ಔ繺͓窀෰ᢟ䃠硔⌢栚劢䐽ẦT灙悱ゐԿ冿ࡠⳠ無䬣ᘛⰩ堇す翍Æ縬ʸۛ疀ᨇͽ᳞⃡縦Ȯд另ߙ在帻㲄ࠛ狪栿䒟᠞ア俺ᚗ⫇濲㮨住⺐ʝ㭙瑲樛咯ᄦཝ⠧㶇‿浫㽴䆦ɯ簀நᆰ㛢ᘞଢ嘤―堽紺䁣㽢䇏紽竘ट槿叠䠠漣ᠡ䠦吷ᐨႛę⣳ʯ櫬࿰ὐ㩀拡挣䬧慧盈䡎琪℗䆉ʇ჌ీې❿㙡簜㘥‐㠴灘偻䃲䄩䁮؆ӈᆐ⁀嗡媣▚園਎䗫θ你Ș汰礨ഠቀⶃᢡ揜࿙儫月捶准ქ繄㳼箬མ杄䈲⪡⸝ლ䋗Ⅷ㡋墣惃缙籾ۤ༔Ɵ喀禡⁣␤爬氶їゃ䃂䄧ɪӐতᬀ䯠粰玢ᱢ⸮尹ŵ䢘᪖∑ϧფ੏攐⅀剡篁檦䯑␺く䡶⃡⅀䌒ތ࿐ᩈ∰䓁⡢劦䠐吲縡࡭₻䅭Ⳍ㤁炽濇䞡∾憣⧘焭ᨂᷢ㯗℄婱綔积灍怠㊰挎㯜⨸✐稢呆⾤ℌşȶ؀඘Ꮸ䀀琠䁢ತ㘭ȿ䡜࢘傶级ϼܼ঴᪐⹰澡䕣䢥⿇䘳偎⿄ℍ℺䋙֊๬ḭ᐀牡๢嶫刪ᨰџ䢖チ⇙䉍д଴ῐバ擁༣▥愬㨰呑ࡲ僵穝籩؟睧⡐㊛ሾ彣ȧ累済౎箯₹纯帚҅皈០㖐焾⣣䠦䕓刼粪…䃉䇁̗穏䍴ჸ㆜⛁ጢ筑࠮怅ဧᢙ僞⢶䉿篰৔ᒐⳀ䧡㎢ᖤ未嘲摖硦±ᠯ䉻ݯ⚜ᜐ⼐椸㛢窦Ἡ矡䱑䩟Ⴏ戝䋟Ԍผᴀ㸟ㆁ䁂Ꭷഢ丷灔ѫ傮亼ϧ㯂࿙摗兟Ď皢‧⾓2㓧埃⽾䇰ʿ㮲烛拷䗀哖ᆢਥ㾒⠱ᡊ粨℅⩹紳׬ঢ᣸㕐睁疝⾦㈯㸹籒䂀焜慃䉼֮ौḘ噰価❢䢧䢩嘿㱂⒃惉ᅯ䊻а॒ᢤ㝰矡т䊩催ȹ䉌梒䤏慣䏍ڮුṘ⭨勢硣厧ᴩ痌๵࡬坥慎䐷簖痡挶䥋ڎⷢ䦙य㮊㯠Π惣憣約ҾസᵨⴃƼ㘜傉ⵆ瀋瑠撉ಈᅖ⋐懡ཬ᷸㍐䘱卣搧ォ縷塏硻䢠ᇲ䍜䜡ෲ᭘㝈䐱ᦢ䙤㬮㰳቙墁⢱ᡨ⏌䙡਋构㳈励ⶣ书咭唾剝撆䤈刮䋊ֱఒᭌ䶨䴞佢どഖ㴏影䒏཈关糛㬎ຯ槤㙟⏪ⅽ㱧㆗焿痱⁸漷⛑䏔ᎈ౒᝸⥐潱䡱䕥撪⫦籗⿜瑱兂䎐䙢࿊ᾈⳐ亱ὂ穧ᔫ㔿㡃咞僲ᡏ≁䘥䠊᧴㪚ខ祃䚧弨唻䡉摮ࢺ冘⊫ݢယᥘ㺈澱㧢䀛䌐✄桞ᾶ⼤Ǹ䏷ڕ瀬ᢷ垈恱ढ尥䌬暌屛旙ᢺ㨢⋦߅ౌ愗倓᭚਴㔨投僂⟻∠扆ଟ㳉稴獱䇆ᱽ✞細穒ᨒ䐌柦ྻԻࡒ捪㪓痑䷯嫇⽞㪽ᤘ奇毂៰溸彦⇥㳁㭶ദᛨ㰸䨱䃐僧ڮေ⿱摸椔㇣䍆䠁໦ᇰ⦈瀞㡜ᢦ梪房≓㒎჆መ䏡ごྱ懤㾐紞䱽䎙᠕ฃ⑚璄惓ㆂ⏢ѝಲᔔ⤴ෑ勃桥涩⌼ᑏᡵ傢慳⌞䟛ಋ⋧埀櫱绅Ⅷ嬗Զ仺䱬䞍懡䉳ᩨྪ႘㒸刁ὢ⥧妫┱ǳ眪䂰R抒䚩௚ᾴ㋸䖱殂晧ᘨ朸і羶ࣔㇵ⎽䚃ࣲᡤ⎐䜡⾜⇧圖笼晛桠㼼⺴扂䖕燺᫤㏸悾僢判ኩ㜶ᇹᑭ澀皽扰ҩ೰ᢼ⨨焑唂㣃厬⌳汘䁴碧ㇿ≑䜝ࡂჴ⪸柞窢஥㶩儱幑珇冎ṻ⏱Ⰿࢠᮓ庸家㓭懧䌩Խ䯤㟅棸煼捒䙧❰ῼ⼘愑煃䧧ಪ㼷ᐥ类梥ላχ䙛඾ᬄ⃘瀑翂䵥Ʃ㔰ṓ傄ᐢ冣⋳䖯ཬቜ⬬ⱑ梃䵪涮怌ђ呬碷ሙ捽䗺཈ᘄ⒨斁牃媘垫洿፬屯́繠ɀ␧໺፬℘矞⠌懦嗒₹๎䑮⽡ᅷ⍰烽௪ᾢ⽠屑楃⠙㔨伻汋璎㢿刟䎈⑨俁ᩤ㼸歱簂ⱆᾫゼ繃䊅䓥硜ው䘐䷑ᖰ㻤䪱㴂橥䑨礻ᩒ≾ᤀㄤ掋傷ॺᏠ㲇⮑⸂Ȧ呪⼷䑚ʈ䃃弗嶂䛯煞᳼➨婩嚢⺙⾮䘵嫳ʖĦ⇷䈳䘀䩮ᆂ㞤䢸ሳ㨫庨ਸ਼ड़㑤Ⓑㅸ揤┡ཌ᳴Ⱘ焄㌳േ欪炲楏抓ⓨ⢡Ꮶ┭ऩ၂㭘䄁⺳ๅ檮㢻ј䑼ⓦকȢ䟚ໂ‟䘛ᴱヂ㘋瞑圶燧綬⣩ᘧ⌰╓౪ἠ㥤办涌⨙Η䜾ɓ扲ᑶ৘όⓞുᒬ⋠择⫂≆≭璽॒峖䤙↎ᐂ⒘䢉ᄜ₤義䢃ፅɫ电㉎ઍ䤙䦟ፚ╛ແᔲ⚈桉墳̈́摪ૈŎ䱯弲ㅅኲ䜾ଃ榛判䉾嬃內牬岸湀㟉磒⨖᱉✶番ᥲ㦻ྑ⯢㡄漫㲳䔣犇ᄎ凿ዺ▰䧷愄⡤攩䁲㵄ឫ缻䕕抔䒰㈜包Ȫ䥬ᘒ㸨侩㥠㍅ࡨ⌳祍粂䢪ॿ指䔟஖Ồ㯨䑉ⶲ⢧札樄੅䝞䓿ㅧጶ᩻㒪ᇂ☤我洲坆瑩岶㹎牥礖⤽捙✋㆙᱒㳸櫁漳ὅᘩᔺ繌咑©⧈担⑭྾ᵔ㆘䱩ղ୤砕ڰ䱖ੴ攖ৢ剕⒜๥Ꮊ㝄毱关㽇䕨抵⅔⊐ᒼ⥋䔆䠂䱺ᱼ⢸嬑ဳ㝄⁑ଈ畔৛㝭懎厫✆煫漢㜯㩾ं࢙䁪ᲅ⑐᪊缫慹⎭䑉畖ᬒ㨴垩泳ࣇẨ⊶䕜⪟攁঩剭☔䵌ᚺ㷤匩∳⫅㪯⪹慈䊖哭⧚卫⠊䤚ᇚ⅔睩⓳ץ䵪䢾䵈ޱᓽ䧼ͩ☛矎櫬⏔篶㫜⻆業匾絟婵伤ॾ勐ᤛಬᇪⴐ紆想⼀䙩䊴楙㪎㒳楅匌䯔䴚ᢊ⇤砑✳⛆睨ರ慈㊜೬槕䊰曬䥣᤺┴眩䋳䢆筯炳㵂媔咧榋ከ䞺䱵Ⴒ〦ቩԲ⥄亭ᒷ才㢆┟燢ʒ␲௩Ꮨ㢰捉ᠣ䳅㽯኶湒粄伩榛淊⒭䈆጗嶽ペƂഫ投⬻篵傺Р㻪扺⃫༷⻀❇ტփ籉旰䬳ㄴ暆୙䈵ᶶē瓷⏌ⁿᙞ䚽䌛᪓ᆉ䤼⾳ᄖ㛗ɨ柽ୃᑢ㗄稹ㅳ盦╪᪵䕚婪㓽煋㷍✡両ῒ㻴竱㇌౥呪䂳浔♤㽓ᙁ䏿♓ࢣᇜクᵖ犲઄惪䎇͘ਢ೥楡㍕⒥侘仲㱌粉䣒嗆敫〰浘ᛔ美ᦿ厘۩佩၆⪴穹ᩲ杅楯র⥏㢘ഒ⅃勃䞮䭋ᰳ䪔撔㼃㺇媒喾祜ᩰ哴᧜䏏⒰ಃᗚ㜬伉ⲳ⺦⢭Ʒ竱≸┴妉岤构䳫᰼㹤壹佳罙瑬䆿淰执ᣎ熷攜旦ࠫᑜ⦔礹弲秅⍫檳൚羧碨姸㎭☍䤥ᵼ․仩ǲẤ磪嬇捌璟⳽帧㏴☡䳱᧶⼌撹䏃判絫㚺晅皕礓慤ᖿᎀ䩻᥏䰌禩ㆳ䆆坮䚹乀≮洛槻十摿ጥሤ㾔温昳⮄绩县筊䙲ᓏ䈜猆◳䫬ᣮ▄䴩㱓Ṧ熯嚱捐筛唂㈋捻☖瞍᥼㤄樮S䎅ê儽䏻⺞⳩妥㏆暾ઔ掜␌深⺒˅囫⪹⍓㙰ᴒি拡敥䶋ጂ€䗉≓ᖆ⧭ಸ穖噢ᓿ奺劈望䳝ᨶⳔ悩⛒༄嫮⚷ᕖ婾ᓢᤤ叛稳೧ᨾ唌嗾㽲⩄ۭ⎱䭝๻哆樌≩؋䷎樢ー琹掓䔇㼇刳ᵚ宼環槪劯⛡෇ᠮ㺼穉ⱓ慇䗮抳୊Ṿ瓨⤧单⓷䫑ᶎ㚬忙䆒䗅㋩宰潃剳㴅䥘㍶♫䦩ᵎ♜筹ᾬ㛆ዪ⸴坎㮹⒬䦉獎昧ळ᎖㆜刑㳒䕇ݨ᮰ㅕɱ䔔ਞ䥬⒛䱣ᵮ㯼彙ሒ妦潮㖴Չ溟ⓠ㇎琔䙿介ᶞ≔媁→䣃佯盈ཞ噸哞或玻景䢷ῖ⚜䛩ᦓ⿄懫ᎇ奙㹾Ჵ憒㎧簛཯ᑖ㭳㮮穲ሻ䛨㶽畅䪞ᴛ䦌扎䚿䴆ḙ奬䤚ṳ攄㍮垹㝘穿㳕榑劓䖠⼧ᕞ㈢糉ន沅Ⅿ᮲啎䆍㳻稝琟朜ඍས㳔礙䱳戆Ὥㆼ絃乵唘秗㌳柣侃溜ⶴ檙ᒓᰅ凬殱䝁Ⅾ̛妘㴯擏䳾ᛞ㹠䤥埒✇ᛨ羽杆嚗糹ᆗ牐䖫传嫾㉜歙情㡊瞾橇乭粭妢ఝ攊䰘ᣡ⇢欥ࠪⴄ䐳嚷ὖ⺅㸤稆Ⲵᐹ疰᫁⊸悹壓巆㏭皻ŏ㺌᳔弙帐ᓩ䶅ኡㄠ厖瀽瞘⡊儭䩚䆗ˣ榜஛攟䯐嬺∜墙⠒ህ桬灲絃慸ᣏՖચ䚊䨰姸⁂䣙ᇃ戶⭬㑵჊⺔ʨ䗐ం枋䷕ᜐ䄄䏉喒仄禗င่喥擽ק抻䐸⩠嫞㾬箑匪䔆惭強敁㩵䋏程㈸᠔⯈吱ㇼ卥枓〇屌玹⣃兹抺䗞ଧ栗䰠契̬絥ᘫ圴䙊䁶捕冖擩䘐੟♋䫸傑䕜扥ณ䤷Ӯ嶾壼⁦⊰▙玄奭也ᴼⴤ夥థ峦爕猶篰侭Ս᧽ᆌ暫ೇ懰僬戠產⚄ᝠ㐎㍏䋌嵔ᜉᱺ⋴䭶ᾆ⮿⎹ⶃ亄㈕㦷噄䗇䳱㻀撻ຄᕾ㤂䗙➪圄幋⺸歙䅤紀䕮ૺ晤Ⱃ䏁ロኙԜ猴㚩ᨁ僃Ṷ䋌秋抓柌⪅ᱲ㝂僡㻓㬶漕䶰既嚕㠵如䯌᝜ⷐ婁㩲勩फ䌴壯⁷དኖ㴄䧽㍲✕乐受䡟⃹敳綸䛯圳㏻ຕ撢妦୧❮〭ᆉ⥬糹氥அՍ᮳㓗䆘匚ֲ䩎ᜣ优孉㠂寅⵫Ӆ恍羂╌ॡ̅㥟吆ᚖ倝ៜ⸲妖喫㦆痨Ᾰ筈纏壢㦪㎾☼⿉Ꮱ⟜榱Ī毄䇭޳磒Ⅱ㊸△㳽ڄⴤ勺㰲䲅樍Ʒ嵍ੳΎƈ沦⤬掻ᔄ⨋ឱ㓲粹␣䘅⩬♹呬乪㊫ה੓᠐⨐囚⑜䳅ᝪ㋄湉㾶烐ॱ抾敵ଛᔘ⸗Ᏹ㰺ߥ䓉浅⽎㩴ᣖ祿拼⧓狿柯䥒沖⸼俅幒⨷牊䉾僌㥶糚旱呫ᒚ䡔商⣲朅፫纴睌ᑺ׵ᾷ㌙槯䫯᝴⢔妙⬂䤅樒ᰵ湌㹽泑煽助┮䯿ᘘ⣝៱㻜棙䆪䲇᧩嚲烘֝拙־䯂ᓊⶨ嘈㚒掮秫ַ͈ᒼ峌ᦛ䍼程䫃ᓮⱏ᜹⾒坉ኪ樧䯪欁❔祽૬敄⯓ᙗ䴠垹㲪笥眒ⴶ摉兽潅禜ᒡ֬⫾ᐧ䦂喚㛼夙͊㞷ᣨ兵ཇ䖕ଚ弜⮵ᛶᒢ傮㨪眅含᪷惌桹䃜犖˦昀⫒ᖲ࿯ᢁ⣌䊂ᐒ昴挪婾礭ᦏ㋋ᔷ䬔啙ⴧ᱙㗲宵ᜪḆⵯ᥹烛▙狞祖⯻ԯ䬜喡ࠒ溅ᝋᱵ寮煶ᣄւ勽㱠፫ᝮ⽌勬⢢瀉垽㍘剉橶䣋䙶᳕攻੻ᝦⱲ埑⏒繾ϫᐵ橨ᅻ⋔熝઻ॹ⪸ᘞ⤂儮⮪塥圫洆㯨㱱㋈䖋猒喇劸吠⿒吾⮌嫵s㮅塍Ѳ㪼ᅫ⪩䘒஗晔ୌ岉⋒併⫪翆㿒ⱽ彅ㅤ⪦爛狦咎⸔尊⅂焥獫䩵ͯ慲ᓐ䖉⬂ᕋ⭸埸⾂厕⑂囵篊㭴恋㑱㙐畦⬃嗽୮在ⱔ᫕Ⲫ幵捊䵴ŋ᥵狓䙷勎妏⩐址Ⱚ囁ⱪ䡵浪慶䍌䠈ے㦒ዟ㘳⫱ᓭ䪦奚Ⓖ甉秋ヶᛊ箹棄⩥櫧ᖸ㎼堞ⶒ幭㮊慵㞓嚶ⱍ婴嫇╷⊢槖ⰜᒨⲀ坵㹺䍵末孴㳊却揭穴担秡⎲摷ࣴ凷喺䘥完䆦㧏ٴې榆拎啦ખខ⹯拟伪檅㖋榷懊ᵵ䳉අ抴㕬獖噕⩶媅⾊吅熊⧧㱏捽囒喛挓啠૫⛫⧪墅Ⲻ巵᪈ྲྀ磍猇Áঋ櫮嘏⯚噢Ⱆᰵ⨼汅咫䐇剉ⅺ᫝涘檥ᘜ檭栆㙈孕㈏቞㲝檆ઔ榷২䦆琲☚㏥䛓犄崊ᱽᘁ㍓婡ᨔ妰擈࿔竛᥊瓹ᕴ痢拐孽㵮㝒䌘෰⾨ᓖ㪐匂᥺⩕喵⴮儅㒜叅毋ᇶ滏⍸壜涑㊦旞Ⰹ嚣Ⳣ帍⡊緕ᬊ垅毉澰䭑ং嬾㕓嵻ᕡ䩲函㥊䱕␋ஷ勍༿泋ᖅ竭槷櫱坧⺕ᨷ娊圡榪昋ᑊ湵䋝絵㢳䤣⯹喋䤤刦㰇-ݜ⿶᧎惰⣗涎朹Ị⮛䟉ⱍⅱℊ炕㲊柷◍ྸ᳚禁嫈痦殰㗥䵡妍⏊剹⟒⬅淍惾坖妗笟啋䫶ᗛ⭢刍㳚埕⒒暴⩯䙹泀ᶑ窩㘖䬱垿Ⲿႍ⎊丕␺矴傎祼╔嶐䚢禧ዞ嘕⸽澣⧺嶑ដ㉴⍈䶻૕嵻㋤嘛ੴ喗⭰ᩍ∦展ᐊࣵ◈杵字祵窶秱㎘㠇⳦幑㬺墉岋偕彉ᵳ囙䕾嫌嗁ᰀ㞤溟ᵁ㎄䫕昂ᛵ⋊乱㇎ᕻ⽑ඊ猘㗸欈ḵ♦摵耊牷痮ᓶ滈庈ڣ䔺ᭀ㙹⡩庑ⱚ䍙ऋᥕ潏憵⋌浿䚤疤ኳ哜⣊岤⻪橭⺺眇㏏啳懇ಓ⫢痴欅曳⡉᫉Ⲹ柵劺ଵ㭭坸᫞嶐櫵旼權㛘洖剅㵧፭朌★搃ុ燝溆䛤疲毧䗄濱媭㹲淥͕߫溋㓿ৈ呯峄䷉歆㜳⺹嶵⢒井K⎷峌⳹狞綐ጄᔪ狫呓⻸峃㊴尵倊ࡵ⒏噰ە浳㌀㘒⭝埥⩕∣㌆䭭Ꮻ彔墈瓶懘ᎃ䪰דᯘ㘸沩吖඼噕緊╴ʉݰ拟獤曽㕠宔㜖ঙ傣⸆吉᲻㈇䀕᣶䇊浽哴☊䭲旀⼲壙⑒愭ጋ⇦操拿⧍掐ۉ喊᪆圫Ⲯ䕡㤒暵㉺泖墍楼׊畦⛧Աᮺᐬ殮屵㷂祍徻噶㦈ശ㫊㎏ᛸ槄毡㠅⥖唫㐆瑙塻࿶䁓祹䇕綒ᚼඅᮬ㚼䡁巁☊狍告㤇⓬⋴凈䞯嫧䦞毴㚲瀑嗃㦊偭侪担䶋庻槐թ䬋ⵥ⨶坐橕八⎶䅕撺⻔福ヿ㉃止嫜疬寃晝ⷍ杂⳦籍⊻櫖淉䫽⻏Ύ曈淚䯺噗⩙嫋┆抭㎺▆睎㓵燇⮖Œ䘚媈ᘺ櫭姍❖砅㳻糖ஈ䋰⫖ᶉ㛑㘅孷㚿⫍劽⮶䩭㫺哖䟪杺׎㎝ᚥ䶴檍㝌檨吅ざ琕⡊惴惊坱绀㭷竝䵟欤㚮桉婣㮨抭ɺ揇寎ዾ⭜ͷ曬洯ᯔ㟎槊姛㇖凕⭺ὖᾈỺ旈简✜楧瑟៣཮宻㍚圍୺奖䙈㻿巄捭᪡ᕯ樱㞰棎席㟊䋅灭䬶प拴燉嶜䚶症ᭆ噣ⶽ坖㺖䪹ᱪ檅禪Ƅ⟰ⲏᵅ畃檴㋐卑䋲ଐ唕橪狦楉䯊䋺係:吼絹ᒋ྄廝⧦ஹԵ童祌ᬰᓁ䎔卆ම㬀瞆檙尫⸦䆍ቚ絔ᝏ礿痍䞉溕䷿卖㘖漝元㉖維䭜烔䦑梷䃏ஈ຾᷊ᬥ堛⣭屓㠜忹䳊㚗ऋ䩹㗈屧ⲱ浽嬰ទ櫑嗓㫒俵ඒ䏕ۍ⳸㧉঑暴▶᯼㟂ⵀ圖ゥ⦙ฝ⚕⏗᧷㗂季囸嶎媓ᝁ澹咷↜瀕猺榔䌈旹珜⎙⛡淞㬨㠙濴坃㹖稵㩚䧗૯ᴻ插ޔ᫶䷐㩦㙜栧᳷㝿✭痋⽖ጎ励瓊䝪⼆槽寲睪棛ᄍ≪儮䕺Ǘ夋໼滄ඛ盢ֵ毻ᖊ淁布␠ህЊக⌊ྷ⭐䝨⛶嶗対㜍⣃匧␎羙ᮃ捗ᶊ፶䍒筻૙㔦ᬰ㑒漟}㨶攽ᖺ窷㵋㻿狃筳᫸ᕌ櫱㚥⨻崻㏎沍㇛ᆵ喏拺௔嚘⼔洦嬶睥湁᝾㖎偁忚焖儈ϻ䧟暝曅帐㪐疖Ꮳ唅呢穭㭚খ䤏米ოޒἇ涽尖瞕汭啛㶜橍Ώ棕羏䉱㯖৓䛀巄筇㞳榽块⡺啽⡕㕆祭嫳䛞此撸෠媉㓾毅峯䀎獍礋ߖⴋ⻽柕墁᫾䗎尋㘒檇塋㭆淝⌋亗⪉凰㯇坱滟→媘ᑊ桇倧⢾乍毛䆖ᎋǻ೓⮅ờ义⯹瓎梗岛❦篝፣ἕ㜏瓶䏐ྊ媮㷔筡畚淇嵵㜔⵵ᴛ䌕É競៟䍸囩昈᫣ᢴ氋帻➆瀍峛筗猍䣵㯓䝭溬㶗㯡呝橯唗⁮峵䎚旔ⴌ珵㏅㝶㺣⥐策睷湍徿ⶾ柹⌛ᾕ纎困כ䮄Ἇ嵒櫋瑙椷屋㐪巶䊚北ⷉࣹⳓភ櫗亲᪵皂瀗嶫⠮兽庋悷搋㺄◈典ܗ帖篇癛涿唯㤺䌝Ż㨖᪫滺忌源ỿ㥅竗疾淍察⎖暕К䗔⧍௰⿏᎑㪵㶇㗱眦棁圝㦺婹䝚䑇䐎໹។㞏㼑崪᪅疋槢唒㭶廝嵺㖖ĕ䓵䵄潪瓓㴬篏㖐涧嘏Ⱑ䦍ࠦ楷媌㗼仗ݫ廯攤㬰๽⾫徹⯶䙕厊瘕綈ࣰ⧉徚孋緍篖㓶⨓女⿮嘣Ԥ燔䨈价࿆䄕ۜ幩瑳痏歯堟⍞䈽ଚ䢔窏姲䂆ᶟȗ程穡皏浝帯㗾䘍㸚埗␺᥼淁ྋ㛅䵐媴ൊ潟奋Ⓨ秹ᄚ➗斌䥰燇ᙷ᫢布宪瘓ⵋ偍⾮滝殻籑Ԉ呇滐ྠ竏庎傊兩溢涆⹮攕憝婃䛄h䧦䦌窫ᨔ䫴睴ᱩ泝㳇⬕❓㕚纠爮ऴ቗⇽疹ᆺ็拲噤奾Ὕ峺㉅۬㊵噁ሺ⃑䨗剒䜀ͨᎤಀ䊣ࠑᤏ斈弭穂懷ᛁᅭ㐖囸㚠ፂᯚᬐ猛溡灇墍ั偐愇懆睃䵇䢓ච嫀ₑ淕䘾丁ᢉ寄抉䎗ㄆ಄⁸㒐禁痘㖧༯੎Ⱨ簻≏栰ºჾ䁐ẇ┗屇⹣ᅛ澙䔌ች篦儙Ὕ᧲㪺࿂ᾢ沈ᛁ劽窦璶唋ᑜࣱ߯塋౺㨲₋唈ㅐᯁ嚬浠皂椸禲槠ヹሗ⃓⯍Ą䏩rᏟ∠怀⦢爥␭䢇ᄄ✭᤿㷤矤眺䙨楇՞刊撶攍ቔ㐪㕘崮ၓ欒㩋૓ṝㄠ⫃嚦䤛㔋値䤡ౖ墴䇭䄫矄㆘ޚ䇑ؐᱡ䟱ᩕ㘣癪᪆╃碵㋙掟෶ᴡ礅⩝振疓˩␺$8悦憠劫拺䡈暰ᵨ岡經䥤接ࣩ森祷⌴䗽ྻ䔔㢖㥯࿃ᩜ歳紹攤ಝ␨ㆡ咁䝲fᢠԸ棚਺๧勂牢䀯䤧桇罹瘅ၥဃ猴㊨炚悈ᵦ┬೨⩑戺Ⲍ壡䊤䙴瓓睄廟岱狚㚧窬㨹Ძ稰杫ᆿ⃣䛧欬ᰦⅤ㵑篣彦䭰犧Ἢ㌲䶠手䑌Ö区Ӂۿ冠屜ৠ坖⹔牕吻䤍ㇾ⎔ǚ䄲慐໺ᤁ檹䑦碶樰ቺ沍橐熹⎸䝪ඊḼ㹎䀠㽏ㆾਭީඊᰢ㋩㷰㛑瓐ᄡ⨣倠兦Ӽফ墢ᦤ瓞ᡈ㑌␠㠳厢㸤瀣ିᒈ⋀৉畚ᤊ࿊ι囇〤⚽癧瞡ణ䀯㸿ੀ㈂僢恴⏢Ἴ㬤窱攃ড允㒀ṝ℩䀬⑦掙࠙䓔䔔࠲ې㰃抠ᙑㄹቐ⨮侰৉㩀✧ొ᳽Ť直ᔳᩆ瀡梹㼦埿ᥓথ䋌⚊㯑Შาᮩ䈠幆䡯἖㹐⟶僐䧧ࣂ✪န⚱䐘粲䕣炰刢䪦ᅗố僴䨒Ꮡ儱磠ǐපैࢳⵆ䱮坥⥛⊈⡆䧿၁♄⮓珲㷌㠈✳洱䙬☤〧択ए㫄⎤緌䲺ג㉯壀 䥆媮岹瑉⢛⍉䴗ᐒ⚵䑊ᦰஆ㥩䁨吀အ䀡栤䄪+硴䃣愲Ò䋴݁௨ᡳ畆ᅬᢽ☭ં參pჺ掲休᫱䂴浉侕屫ᙬ汦敛䪂䊭⦧Ꮍ䚤⣍ἷ⍴糉䅃ቇṭ㔺浒Თ攟䦯Ⴁ⚌伥᱈ăǉ即ᛆ浬㪺畔᪂甈⧃⃴⟢俱὚㗰ཱ夀准汭甈䵚䪊㓧হ叨♌佖ᱺ㪨推ǳ剪㊗嚽⠹ⓔ哠R㱓奇ᄙस⥔ᅱഁ樍䡢䆽ʢ䄪㜠đ䋀几#哟∖غ㫝ヱ俳头厬䩣剒म爩⑎⃬䛜攚æ㤤瞘ᘠ簀繭ᩡ留Ⲓ磵桷炃♻⍠ڜ䃇䆑倾碌厙ჲ⵪ಔ᭞燇€̞ΐИՈ⣿ᦞ▆ሢᆸ䠧琯灊缏๪夞Ε䂕૶չ燀डᮠ㲢䘫氹癁姦ⱚ籈Ћ痶㢯㍠ằ枧✆摬䭝珣䫞ㇰ䒛䜴⁋ᢰࠐݹ櫓㎆᫭㖹歔␴籉᧿⣕允࿤ᑨÈເⱠ䩀⺧疽案㚜湑姃⃆曫硻ᶊ㶌湜ⷓഉ目ᶺሡ狅泰ℋⁱ柋çṜර䅙劓ᔆ礁Ἵ੟滅刬9䈖䈴ựƬ民惚㈋撴ㆿீ'扜礹糑咆啭ѳཙ䚖䐤<㏜树伨ц㌠ҹ䶓箁碢㺾ࢩ⚟⓾人㏜䂚౓ἄ೬羲䠠娇泮䴤獝䀺砣榯卼䟋ഒᭈ៨懦ビ䣁ᇱ䖿㭔ᕳ洗刏㍒昫෫‖㢘灙狓ᄇ櫮␣ཝ嚗ⴊ㧉Ħ暭䲻᭶㺌盰◓̆峁ி涢⺉泰⇙‵暃ൢᬞ㷏࠙猃榇掲斻泯ᚘ˰㦵㏮ℰⲋᲡㄼ櫙璓ⲑ㇯㎗䐪䠬怮䂄环㶶㇇ᯒ↼瀂ᚓᴆ䡌偾氈⺍ॆג獰宐⹐壾㩚֥爦㘶ᱍ㡽ڭ滘ഋ㨜䐍杛䶅ܦ㷂ᚙ羓屇僮᥌‫ẜ⺲᧕⌾❠䴯ᮾ㖶ƙ案检㩬烒南柵损樍畎ᝯ伹椠Ҭ択縕奬㑸ಕ丌㛽㣶瞗䑄ছ^䈢এ◨巸⨠㿂ᦃ犨灞ム∌市窵ᓦ漨㍑⛺梭甦妖瀊桟ᇹ浢⇇緕᮲ໟ歇壳㐞渵⪚⟸㯓ᾅ滫㚲ᒀ䯔㶔ত塌Ĳ櫐ᑫ灢ㅍ扸杠䦉˶ብ㔣㫝ಖ漵呃㩾擽妛眮࠽߼₎ყ᫂䮷㪲೧棷嵠担抝ದ঵䠊儮ẇ拡睟஽氢Ɀ㑿Ӳ狏⢌嚷祃፦纭悋匁ቸ䮈䤚ⵄ州廿ⵑ繭ᇚ椖植己竒嶃ໂ燤涏㤈ᦓ屙彡䮭ᒦ瀗ఽ⛳⇜䟙䇅掏۹⣭牙㩦ԅ媾傷ࡳ䉼峙榊梗☛䯔̾ⴸ溙㌪猡恋⹌䇕扈泽禚捦憧ᘸ嫤杩⵷凧㊡圽䶚歎朊翿峋㋫㧆掍朰ᬎ㏂毥䙃Ȇ硭౺⍚Ẃ㴒伈㺺䟩ឯᢢ㕬ᛥ婰ށ寮㖭槾䟳㵫wଡ଼䫵Ⲙ塿ข糂毣㷤ᯙ羿๤䖉粽䦓䰍ᛎⲍ泥㮒柅绸޶缯ቻ擘傁徒䆩ⶹᝏ璙湛宯ⶺ繝刦栗䠾㿺⦐ͣ⛔䌰㭹ⵡ桁㬌唛⑶窶ㅹ攦᫝獥૧汔⮱៎⵺屨䞒繅之筶低㐺㫛富䄛无緋ឣ甏କ㤍㭡秽≶滛楸ᡚ֐睦嚶⭵᠈඄᪣⏒睵盩綶畎๸㓓䔾ᬅⵤ欢决Ⲕ嵭㮏䬵暋䒷姍煽曑䂏澍ᘌ̿ᘧ疜境兪砅与侼Î‌Ⳓ⦙㌁䇩帏稷㡼欭㽗㭷ᆅ价减㭽䛗涉⦠痃儆噑⺮廕㶪投䃫ݷ絴杽ћ傈劢痼Д㭟㔜廻嬰洎䒝∺灅ᙻ矻࿂㌘ᗠ争宻⹼㕱㺄絥悳湶婏㮿⅝ᖗ⚀嗣ୠ緧信㗔ྨ濑滳䬶ય䛃懝ㆌ㣵ᇝ珒ᘙŒ᫱䟀঱妳ѧࢎ䔋㹓溊ᵉฝ୰暺ັ徢淠Ἥ瀳⨇ዏࣽ燖⎑⬒嘍ࣴ㛈ǳᤠݦ牭偓ї᳌㑹㙚掜㕐䶮ᮒ䛐淈慳㳈瓉徳᧡瀢挠啐ᎁ㵺䙽ᰚ㙤泘䎑Ȃؠឨ㧐␢籡帩溙Ȭ䂔Ðħ䃥ᣀق᭰㮨䃱嘣漡䀫窣崁碍₅㈂䱬ʆ㗃๰⑻ブ犎᣸⧔䎔䁛爍ࣆ㟚䷉届㹩㥍佁勇㺏牥給ᖟ壤嘃᭖ᇒ瀙姓ຆ稠Ӏ圱湂㱦碧㎃䐿䑧ᰃၼ沶㷄Ꮽ畈⿡㺠犡旓㌰ᛱ砰寮㎲ĥ変ึ筤⑻㥡册᣸敚䊚䊿ᘂ寙㝲湙ᡴ㝖瓍磚侑䃣䱼啘ᎈ⊺涳Ꮪ䛜沕幻ㄈ៍灻墰ງ㪥זफ⍈␶āღ汬Ǜ㥖溉玃ᙗ桬相ૐㆍ❻渑㬀・砹姺ㆂ洹冫ῖ栢ޣ啟宇曷ⶲ孧㚄ĭ孋༆納玹忀㞍㒀檩㮛≅ろஈ矵ť嬩ख攩糳煦糏Ǽ༡沐㳢刂㬼ᓔ㆚Ьㅈཌྷ愻䂖䄛⧺䘫➆⬏傖嬰眜氥妧㟶甍欕✷ὣᇽී䞁真৬叏䙠寁᪇㋮欩映᱇᲌䤺䯙➛≅硥㬻㚬淉楷㷈ᦽ䢻炖滂໿殭构盫ⷌ₴㙁࿽巛㱎晍哻ʖ䪏傼毓➈䡒ѹ㮸㙕瀄䋷㭮籽၈罦ᦡ嗸๝Ẉ拷左叛㛡濓寷㤮殽汛约ᾲ砡㠷ᐤ桃ᑟ惟჋೶ᠶゲᢁ㞕涃ㄍㇼ傫娷㱙巎፰傐⏆䐷㰈ð㌓佀☎缡柟供≏炂簁ሕΦ䇏㝺ង㎛慰喠ⱪ插䈴簼㗻⁝盚⏷嫇㻄秝䕛岗⌏⛽寛杰ữ嶠䣺䅌ǫ彳㛇㪝䈠熔⬏煡ϗ➀༟巀㺋瞞洋崯㷂ώ燻ᵠ刌曁䟜ḮỢ㸌䠷䜿䵾ẞ㒂͝玹৆☎凹៑䞟㐨帔卯㛙ⳝ帇⯞掝䋻㗆䙏翼旝㤼缑k筢ᆝ氵孳娀ᙝ粛⠮箌࿼痙枇圁嶳篶䝞⎠㲠碾澹減唗暆´唇㮋໠Ⱡ墡⒡攡ᠧ⠱ြ側䂩3䴈Ŀ㶀មᖻ碡Ʈէ埗䞄೯綩㯜甀᱿塠炶挭䟻ቧȼ⁞࢔垝䈹凣ᮞ盖洸壠ڈ睱箻ᶁ䠿⧿樥琶ਢ縃⍖㇏䎟㟶欽䙻朗⟡怤㢩␾㼓㷟炒䅘ᵝ˧㧈ર㠨朗橀Ⴅ䄢⾉໱秌㮟။澤䎤᪲ࡰᐠ㥠ᾣ᯾礫王桀縍ऊ偰ƹ嫧㉡琝泳粗侏硟䔄儌峼綥箉㘵හ㼷⊈ൃ琧൧֌婣撜儎唊䏖㯾㛽₈㦗淁翍浮忉稿᯺ࠨ㐺澻㷃݅盬ᱸ㫐粁曠ẻᓖ☌汛墒尸或偈Ñ䁫溏ۇ㙑旣䶠⦯挿䉦䒛ऄ廸␐၎ག⃘㫴ࢊō䞧朗垍籝漯儈ᇨ⏌㭋ཝΔ㥏㼱櫽砛䕗䀏抑ᒞ䤂䡆⏥孢ᘎᾫ叏溺๣䰧ቧ漼䓿ᒛ垉᛼綺䝱䂔Ὑ䢈瑈ස灻ᆯ倣晚棢夞琶ḁF䈍£峄ڈ擝澻䝢㴽穙䊝儳凩偫ޱ࿐⋸㴏㉾痣在Ⲗ柢ජ揟犛ᑓ㷫䝜ຸ潂ᷘ緲ࠃ䎬ಮ⼏㹙࠭ᄟ੓ᰢ䟄♩ഒ㴧㐄箄䀐⡁㹢偦㒙䀴੘n患愣ྴፀЪ୰ภ⥱ኾ婘焨 䡜叼悪伀˞Ŵ缪൳瓇䠠堢Ⱖ渥唊ᠢ吞炚侭⃡䠘狾戠⨐༇爎ᪿᘬԔٚ熮珆維Ÿ㭴Ɩ抠ឧîᆌ燸ڛ枃Ɽ⁡せ䁡溢䕠ཤ櫣筃節ᱢ㜤瘩ᘦ㠾碂₸Ȝ↠͌٠ؠ㟛愗㍡ᘵ㨡氿根V繈₄̋Zજ҄㦇㠠㈢侥縩ḱ氤₄ȕɸ¢ăៃ溇庮ᶽ㭟ࠤᐦ㡑瀸ဩ凩ᵢᨼ癠࿰⤇΁繃㠣㠎㘣䑗8ၛ懚ᱮ㻕Ǥ᪓䌇႗ᔁ朥磧㘬㘪㏜ࢻ₅᳆ӌ煘২㈧䫡ຽ㵝娣甁㼗晎➎允ฌᫌ硙竴㗀㽠ாᜣᨢ洍娗㐁柶䈇᱆䉄ؙ搫痀㯖檡ࡠ䀫㺓ቀ吓柷⇠Ļɜ穃ɉ瓛㳮䈏ண昬ⴛ␰ஹ杼ဳ᱁Őག搠⎇硹ᩁ⢢準ᴋ⁯≂៕偈忡嶫い禭彋䅮ˍ焧䀦ᄋ⣻఑㩱䆨Ǒ㰄矔粲強ŏ㪮䕛‮ᔖ᧫␃⟒乍ᵺ㺵࿆想咷⥮搢㕜㔩㔇⨕吝⠘キỉ㸰׈ᳳ窷祎喣㓛媕㴓槬䀷➀ýᲢ㧄㘬ࡽ磻痠憽䜠䚞ᾆ滨䐔ፂ⾄徘懪අ盃䜷㠠屿ӟ熛ጛ眅砳炝癜䀩㴘硱浮徳ṁᒽ‥খބ昅䁄儑­Ŕךᬹ昘■撠刼睦冕䀽␥沑ឲ⾩ПŲ燉篫䟀൏啂籦ာ㔦⋿ぴb䇳ỞՀ˚ᝫ畷幯㕿ೞ怬唑滽㽭៍⿉⁕㴊竉狋竇奀牾㓞䪪㌐槴氃⠚⻭Ἅ廴罵歫淇潱晼潜妛猆旽⎣፡丼屬Ԭ狶痫堛⒮䀍৿֘䬔◵䮣圡⺢徳巚礵楋桷勇奣䃤濙守刂O埽朊䶵㸶ŉ榋檷᫏歼Ⅲ⪕ㄒ㘔䯝ឲ慁弊㡺糅窋䧇͎歽櫚䎓㔅⨖毪䠈癌屝㷈砉焽槷஗๽仜⫑㬑ሏλ䟌⹜䎝㨒笉翫瑰柎䉈Ǟ䢞儼晌ᒈ堟㞞庝字櫹橐㉷慯嗢朠䦒܅෬䯾垨濍ṉ㧲瘭捳䣓⍎獼䳝媘嬎ข寳➦⼚峋㻦瞢绳瘇❮筽᧟㪜✎昑氌㰄湜擥᫆盂湍䬷䓖ᅁ㧚ஓ⬐丛叇堒盕ຓ㰶珥杭堠㌰㳼ࣺ濐儑伟宴ტ湉࿜䌶繵篋樇㥯᣾畛䮛܊嗬氅㜻〆巋㲶矅死䙗经♾燘痘㜙樞毂㠜瞞䁻㥀煭曻桠㝏侍৻ޟ檗嗻尔桌潝必墎簍籄␠☰Ἶ租⯐ᔕ娌1ᯠ湰ↇ㨊缽翋劗疎⧽哙殞伕ⷲ䮪场漠䄇㶺罝潻妷㲎ຽෞ㞘㬟㴉ᰀ杶澼岡ǎ禕暻类噏Ͼ⧥澑眑㻠箾矲ເ䈧䀃㽁瀋吗ᫎ䃿⏘䮔弆㷤ᮤ矒漦彇㵦瓍溛噗撎㿿⾖伌϶毕ݻ溫弻㰒窍泛䈗Ꮞ乿仝ᾝ✑䨞ዞⰏ澚岈㦎秐ᖻ冫㰿‽⧺䘥ⰱ巿淀瞜渵汰箠գ碛堗刎ၝ◘供圊㷸篴矀ằ庇㶁綽紻嬗ᠾ㣽悜ថ✄帒߳㮿⁋岦㻖煳囻粻晎䲽৿儘戍䨃掷䁤ỻ徳嵱秽武ǀ୑ɽࣺࣀ㈝㛾淴堉⽒待㣊箵罋嘛䋏㎿૝喨樹䐍へ矂⺅岚Ҋ祮᫙䭷扠浿䛘㚮爏縄篡埒䋐㴺绵燋偯֏属㲘⾟᜙㷺᯵坢ᾘ㲨磈癃瞋丗渎ᷬ簨☦㜈痹᯲㟧漙๦㮴᩹狈ᲇ䲱䦽䠦⚓䲭᧹2⁹亓Ბâ獞昘ᚰ⋯㮍ᩦ䪗ⴁׯ➺枅们⁖㪌絨ဓ箈绯㮎瓽皓ᰪ㏱ႀ៣亷 䀑إ榇呃ᖾୟ㽞ⴝ崍㧷玭朻ᾖ㼎㿔¤៸㵯㳧≞͠℟䨇ӧᗅམἽ庸緻㎝痛帗ⵦ佞῝娫总旬Ⱎ❺䜇Μ縊犵潳婷ᠠ᥽㋚䰃䬋⠽䟁࠮Ặ䅘絊笃水は榏翽㲚㖚⌉䋴⟠佽⼂㲘筥紭犼☐ࢿ᥀侣඗⮆ᐎ᠄佀Ḳ㲏㺾礣灧琯璿竼盙澑ሗ帥䯐ᣌ࿄∿瑉翝绫旗ኾᡟ桠唓ആ搀殤柞Ϯ㹐坬糳械㚇繅浜୚甝䌇吅⠖ࡃỿᲀȹ燤ῇ掇戡䶾报㚙ᨄ໠玹侍ἛẺ緻㣓撓儇燮歝❜洔̛㐘䀵枦䄖㳚竼站礇缇㎿玠獀࿒ᴟ⡓ᶵ伦佒㵼紅猏冴ཏ⟀礁俞愚粗Ϸ栛堌彔㼘ف琯䀷庯洱斣᫽純ጁ⤎㟁➱瀅⅂紦粳摇䜯䀿瓟ᛘ⎐☎䯷޴俺澉䀇㳙眊ħ乯о峟⎚㯒尯䰕᧴ྡྷ忰㹳㽉燹汷傠峎㕞፜Ẑ樖Ⰶ㐙⿍Ḣ␆㵌ࡹ畷䦇㺿᫜伿ィ嘃⯥㐝⾦弽ǖ㤂ན怫泯᏿μ䃙洝⌔؄班杮忿Ṏ㶕璓朗䇯⽿滜綝ᴗ⨟毥栐瀍彃㶚ȍ篫澥ష⚰Ձ⶙稩尮䗽㧇幫ლ㰠±㰃䌧ᑝှ堸傿㽾籂眠᢫嶓ۧ營淞⤘眈寱့佺Ỿ㾲⩃篥殐୳῏緽㔻ҝ␕伕䀰⾶ṁ㳱㼵瞵惋嚸⋏ۢᆛઝ缅ఛࠔ眽⺜㶂耑繫紷汯૿⣞䊛⺜☄㗸倈伳⺋㿣㭩秕熛箯ᗏ䷟殝㜛縟ถ⟴潆၌巶㷒瑳焛像ᇾ⋝䞜席⨂ࠔ砉⿝ᄇ㶩䁵箹禗垰嗾⺡喘漑ⴋ⯮矝⾃ẩȾ祕秹窇侇୾獟䄞㬙㸝ࠌ玻潱㻈峥纕炓禓琏俯ờ嶙溘慤珡琛ᾝ䜃尬筣炍棯妨宿㗿⻜㮟␗䉑ྣ῏Ồᴨ僋瞸杭欧տ傼椝㾗ଉ培〶徬㹌㶢竑礫綯䱏灧汃㤙ᖕ∤㷻䟜⾵庤羘粮㩇沷抿䥟㿿┚圛ᐘ㘄➥὘庠㻶絳熽絯幏䵟㧾痙樘Ⱏ⟩宮⿛⿝Ῡœ翫晧列慾尢䖞娙Ḗ柴堏潒庺㿮礊ࣛ楷䬏ᕾẟ垞ഝ琋㰖基权‗㾬穕璛瓝灿㌇↜ɤ嬓ࠒ᠚栄忷彲緥翝罙楏穿ཿ⿟㈘缝䰍矮堳栐⾕䉾㾡熅猏濇㮾挌⒂Ꮡ氛ᤀ砲 忔㴨倣皠᧏瓧熔絃廝犟丘揩ࠈ1潧ຕ広篷疯叿桿Ჟܜ㤓搌㟹㟦潳㹁〈綻筂掏䕏╞ଟᜟ⾗᜜ᐜ候徻㾴繋㯍瞽澧䚿⠾㱝唙㌞⠔矲ࠓ彦濙罽綱☚௃意䬎牝㨐䚙㐚᧤怘杝ॾ紾㢓爗槯矿坟⯃崞ᚐ㨽Ⱏ➿῀缗䀙碹绹扏籟疿㪏侙嬕㸁៤琔㾖弇᳚繫縋昗搏㟾ᦞ穢昗瘀 ଼⡌傣㻢䂴਻羐Ⴐగ宣㠥渥䀱忨䏖翵䆋ᷠޏ灷疷佋栠▝焟崘丑渗ᾴ澇㻳㺑㦇灏枿夯洰罁繣娠琵執揍⎫羷纴㤶甽澯䬯Ş㮞চ┓ἆ䰖俳䀛㿭糖綡篇睇戯Ϗ緟榸ଖ研叢䟆᝔纆湛㣿究絧睧᫟伽౼耒怎ᝨᔅԧ.㸤㈀枆冬=澄戋态ᰅᐈᐅ䜉戏戄㠀䀀渌䀲弈昁㠋尅㠅䨆昉‏渊⨅搪Ⰻ✈眅:5Ⰹ​㼋Ⰴㆆ‱岊⪌樂•ʯሠ搇栁3ㄠ怱ďⰃ>ᜇ怉ᰅ堈䀽⸈渂䀂㠇對☁䀊䀁䨂㰇䀻㠁甋嬃㨇开Ḁᘊड㜌琨ḉ䠆㒁㜏威倾ब琭紀ᘁ愤娮䴡㜌ᬉ愥攀ᘎ㨇ᐤ渂㊁㜋⨀ᘌ2㸁㜌1$⨤〾ठ䨧琧ᐠ瀶瀷!瀼瀳с㜎瀷ᐧ崉縀ᘉ琯娡㜍怬瀺瀵㮅࠸Ḅᐭ࠽儧瀰䠼␬䐇)〽猋㰎㐃ંᡥഉ⨅؋砈㴅縁〈樁戧ᘅ簈嘊ဉ樋䴏簉စ琏ⴃဈࠏⴎࠀఌ㘈倈䠌倆㸄倎倍ఏ㘋㸈㨊䠀縋㘀《䰋䠂䰌䘦〄⠷䨦⠋䀷䨈㈤ 䈏䐀稊掁怴怹攩Ⰸ會ဵ‷耄ߢ堵怾᝭怬ނ䈪怋ଂ⒀㠾径㠺枎ᰌ䘇怰䀸伈ှ䀻Ἁ䀊ြ䀎ဲဳ䀱ฃ㠇䀂䈄倸ḃ簀ᘅ瘪ኁ㜅Ⱖ 儤欁㜈㜈Ḍ࠵┃〿ԉ䠼ḍ䠼‱㼈眆㠷ⴁ‹堻耄Ąߢ䐶ㄭ攋ᔂ啇儎Ԏ=徉7䐶ԋⅩ缋=㠿:䀴䀱同㠄㰆䀆္䀴砾砷縉砺⼅ሄ耂殄‼ 耊椪挊␰␻Ⅴ栍 ␀和6␽ᄃ愥)愬㠷稌ጋ愫ᐽ氊᠎؍㈁ḉ᠏㈅搃᠊ᰂ爉␾⸄尋㠾堂ᐊ堏堎堆䐏㐣倪ᤏഈㆨ愨瑅導܏怷㠺専☉㰠ਆ㐵☌䀏␾弎Ȇ㠌搱်搷名း笃䀌㐀值熦ᠨḏ㒍倱㒈Ḉоड欈ḅⴁ࠳ᆠᘃ㘄倹ᴏ倳䌦倷倷е⼁⧢ᡢ删弨紁殃䐤␥ఽ弩椥唃਄⠃ᾍ怣ᆩ⸭ଡసỏࠪ㒌㰢䰷㊍䒪㡏$䨪ఫ஌沈ⰱ溍⾅砇䠾搅ḏ砋Ḅဂ樁⠹䌆琇簁ဎ愥ဉ布ᾂࠈ栺ᨀ㘁ࠈఆ栶㘇ࠊ倅样栲䠉倀瘇㸃倅娅䠆ᠵ倸瘆ᠵо〃䲯䄧䰊⠆済ఱ溊వ̀縢Ѐ⠽ᘊ䌀瞀㨤尴ణ⤨㲁氦ࠏ琍㢨䐰眊掍ᐴ吼槭Ⰺ␍‴ߡȲ徊⪄紮紥氊怼␱ᆢ䰩氍ᤉ㠿᠀砸堄琼砼ȅ琼ሄ䀀昊䨄昉㠉弃ᠻ䀏猃䀉⠈砆㞏倽⌌䠿྄䄫ㆠᘂ㐥侁㜈夂䮁㜏㰧వ᪌瀻డ㜂㒃䄮䠻攁㜂䔨ḅ⠷〹〫䔨䈧〳䴎戼琀ᘈ樎〸⠁㜂㐯㐁ስ刾म倸ḉ尺䰱䰹倴㈼⨏п䰼᰾ḃ㐉ᘉᠺ䴈琅ᰲ球ᰶဇ᰹琊尰栻嘄Ⱦ尲栵ࠎ㸎㘌倆倏尿㸄㰿根倇刳娌ᠾ崄〇䠉䰋瘃㈱氤戸瘌ง〃倆ฅျ㴏㴅㼫搱ᾁ猋杤䈹䈸栍ȼ栆ᐴᅫ䨰栁朁␬缇ኋ␎Ⓠ紤᠈䟤搁␢搆吷ഈᰆ㴢ᰌ爁琣䈿怎∾䘌㐷爊㐱ᐁ琺䜇䈰Ȍ琷堆琰ᨿ㐲䀽樸䨉ᨱ䀶∵䀳ᨰ⼁破ళ∰䈂簽砹倸䰲㲁ሺⴏ倴ᨏ倵瀈Ḍ刳лȣ〿ሱ㜊刱࠲㈵㮍㨱҃䰳梏㨵冩ሸ耋ህ冠䰰ᘉ愥'ᰠ冦㈵柣䠸簅⨌簍㈴䴈⠌䘧㈰帍ᰱ樎ဂ爾爴ࠌ尻琁爰㸊格㸄個爻尾栽栰㰻栽倀ᠺ਴縎਱㰼㰾਽㰻ਲ਼ⰴఢ⠁㴈簲఼Ⰱ䨰堲​⠈眃⨺眀⨺ᐻȶ冤昼札箎儢䰩␣倯∭尩爪䈲༂㎍昵␧昱␠ᘽ怳༃㠳␿㠷␺䀳琾䀇琶砹∼娼⼏䀱娸എत㐢利в灌栶刱䀬䐎࠽嘴䬇㴅㰈ḃ䤥啄娭㜯ㄈ瀸制㨾⼎फ〱㜏垄㨤㨶㟩〪␫ᔇЋ㐬㤅㨾̌㈸฻券稲प฾ါ࠴倹฻䰾码噃搷☷搽䨿ৣ*ᘻ昿昵┅ȹ‱䐶➊栊举ᘺ嬀氎न态⨲䚆氂⒌⸱缍怊⸇吹堈㐰匇ᘿ射∼昋ᨵ〰嘵䀊䨽∹ሏ甅嘵冬0Āุุ̄Ḻ㈳г戬䔯䚎┊Ḳ䀫ㄉ㎅䠿䰺Ȱ␊掁⸿䈎攅堹䐶冬帿‌䘫性ᐰ⸄ᅣᰣ帽䈳⸻䈸琲ᨰ∽對ᨶ䀻琿ᨲ携嘶搲娵渼獊倰ᘎⴠ瘾ठ㘱㜃侁縰夌䄪䐲縱䈹␢啃䲇࠵䰲刱ᠷ〸 ఺䠶ሴሾन㔨攬琥尮䔪࠴㐯戸䠽ⰻ戻ĵ➈㔯澄⾄㨿㰤娢啃漅䄽儩\"䈡䀬䔦㤊砋ለ‰帴堾䊀㸽溂ᐸଃ 七帾ᝬኅ氢⸹Ẇ⸵咉愲眄؅⸱樼㸵樰娰ᬃ܈㠏ਏ琲渰㰆渹ဿ瀉渿∽ሌ瘻з焉)䔁㜀㈰ḸḀ瘋稷ื℺ 掏愱‎䐳Ƚ堶冬ㄱ笎म㰫愮㰭洭愾ᖂ㠵咃ㄵ'ㄲଈᄲ⸌ᄳ怷0㐻ᘱᄴဴ渱∹ᄺ渹㸼㰀儻式䀌儻Ԏ刲儶Ḱ〺㨷焉〠䮉儲支紁㜂猡儾थ儵䤿㒆9儲䀢瘻ึᰯื㜏☾而堲檆焲ㄸ笍临ᖃ堹⤴㔭万༇ᐭ怪तᘷ笌:椵ᘿ搃ᘹ㸻␸渷ᄲ∼嬊砰搿ᄽ㠀縴儵椰ᘄ䰵漆縴稻娲㨹л紈瘷࠿娳฻ℹ䨾猀ᐲ䰢椷墌愱丂␳夵椴7䐽̋㺋帿栄߬6㤳暄㸽焵␻焷椰渽☈ऽ䀳ᄲ᤽琾渾र㐋∾㘻甉嘵㮅娳瞅㨱紌㈺Ծब稱ሰ㐯唢䤶䤷焃洈㈼ำ㨴䔸䠺䄸Ḅ䠵ĺሰገ瀰ℱℴ殂ℸȮℹℼ残戰朁࠲㐨檋ㄍ急䔤倱┶%┳┾夽搱㈳砆᰺☶عᰱذ爵ؼ爰ࠋؿ⠼ࠀ䘷ဉ爰倂䘾栶䘰䠀ᴉ䘸਷栿ఎᴇ䘿倎縈〉㰼☱ᠲر〇㰱☱䰭ᠶ嘳ဧ∶⬬ⰸഢ紌㴋ⰷ倱ਲ਼紅爻㊃ᨄ䠋ఈ̈ᘊ簴ါ̇ᡫᔏ䰁唌䌇䨥簽垀熬帋䌍樌⸥䘶搉Ѕ䐂⌆⌏扡⌉紉娉䐍䐉崂亀㄰昺掍㤶簾㤱堳⤶ㄾ帳ㄨ䴸申暂㤳夰䈢ኁ㤶怲椨䴿䴷㤽ᘽ␴礿焰砼်ᤴᤰሃ㸽ᄴ娿㸾嘳္ऴ瘸԰ᘋ៨ḉ戲Ḱ稾Ե᪋㨵倌ḵ冭䤶稷ᬦ倸ሾ䔲瀶倸䨷ḷ稷ാ⤾䊌ⴳ㊆䐺䴸⨶昱䴺㤽䀬崽箊ᤋ漃∅⨾➋崽椻怾ⴶᄿ椲礸᤾礼嘳ⴷ㸴簸儶వऽ儥⨠䤾∏匉㘺簦䀫ᤇ࠿ਹ䰸稦榋ళ㢋స⤴稳⺀ᘈ࠷∨Ḏ̳細࠳瀲椶,䤲ื洶ิ䌿爎栉℻ᴌ䠸㜍㘲㐦攬䠼䴍䌻䌵ሿᰥ啄㴸㘼䔣☺࠵ᴱ洽Ľ䔵䤺栰ᘍ㔽儾䰲䔴爺夰䌿᤼倻刿̿刴國戱䄵漁䠳洱夰丵䨷⠉Ĳ䴼朆䴳临ބ㴹␀焿䮄焼ጅ䨩⸹焵㠿吴ᨺ㸿⸹ⴿᘺस搲砽㴹礶ᤵ∱ि枉ᐰᘍ洵冪䔩愤㐧ᐬ㊌䠶ℹḾण㢇䌿ᰦ爣Ⲁ挳䄷྆䀭㌴⌲紺ℷ᤽儭栄࠼夲า挻儾䤻椃!∎栍椋戸娈〻శ爠㘩爥戹稴ᐢ㘿洲䌱㰲稷㰈喂⤸刈丷斉尭⤹ጶ崾ㄳㄬ⬵ㄿ刃爣䲃☣İⴶ䈲椣甍瘧偏⬺ⴳ椺㴻☎㴹琹㴼ऻᄻ匴㌻唲㌵ል怢啉愁⢪瘳䲆䠱Ḋ₤н䀪㟯䤭〽ㄹ㸤Դ嬲̻瀍ᤵᬾ䌸猲䞄㢇㎈䔴ᴶึା฻樋猴㨰ାိ挰㨲㐬ଷ࠳瀄࠰夻刳ᴺ䰱ᴹ⌿瀴ጽ搿ᴿ搸稃⬴ᤃ㌺ጀ∅ 愴⨴ㆌ欻⬻氯⬾ᝠᘲਫ标漋愾Ⓧܻ⨲ᔉ樻椶㴼礳欰ᬻⴹ圀㌼∻㴳䀌ᬽ噆┇猷ⴤ㄁㜀⿯䄶ᤆ䀬ဧඅ崾挽儫〢ି⒁爯圫砶嬷㨰䴬䠶娌䠲ᴽ儯䌽ܶ挹瀼朻猽㘷࠿琢᜷娱ă稲㨳✷䌾㨻᤾ᨍᜲ丼洃娱瀴地圶儿㰥問␬圿శᴰᘋᤍᬾ᬴ए़䠲丷瘳圳㨲䌻⌿⒎ྃ㌢椽℻䬰䐹夷⼈眈䜳⬈ܶ帽ጴߦ眹昹笁ጀ欼ᘱ䴿眾欲㴸礶䜽匰᤹䜵㴿ⴲ嘸洷㴹渁⠏眺洽紱䌸Ḃ․ሬ䠳䨬ᔥ紾〷∡ᐨ洅᜾ब㐢ދㄅ㺆朸ㆯ䤭砂䄷䤎⼼̸ାĲ圳挷Զ㐇儼⤲攸رᘇ砎攲⠱䴌ဉؼ嘍⠿᰺㬿政䰍ⴋင栿ဉࠄ఍尲倉ᔽ㘀ਲ㰶䠎娇ᔻ倆㰰☶䰅㰶唳ḉᘬ䨶ⴃ瀈㨳唴洷唴伽⠊ጺ‼༹为ㄶ⬾䴴ⴿ眽箅㉇崲缆怎䮀缳垃氊吿氎吱搉吽᠏؋᠋吿㤾匶戃尌堌權琾᐀䰸ᨼ±ⴴ☆尊☎ᨹ³ᄺ礳ᨷ欱礻䜷༿䜺丌伳砾〴愥డ਋砰Ԥȩ伽㜨ሠ₰挺⌺瘵素琥㘥启✉м下ᔌ䠼≄ᬪ࠿挲䞈朸ହ悱㸈㬸ᴴ漶䄸ᠾ䰲䌵搷䬵笴丽椯橍㼂昼ܾ崾溊缴7礸缹⨿ܾᐸ傶缲吷氆搅缲樷؃㰯缵然ⴶ༹爌堄䂻欴ံ䂼渱䂱渃礰䈏唽䂴攱㐀簅㐁漱簷㐊س漶⠾\"ဈ爵⠶樃⠰尷⠺Ἵ帎ἶ尴䘽爺䘳尷ἵ娅ఀ഻㔹㰻䘷倅ਲᠹਹ弳ਾ唻㰼⠂田簽䀋ザ傰甾簷̅䢼⠎画瘨䴭簴帉䌋甶市ȼ眶Ⰰ䴶傱ጾ看⤱厁䴶傾ᝪఴ␸༲椡梾㈁傾᠂炳債吷缳吰ケ欴ザ䘂シ欼䂵㸴嘳༳㴵ゾሉ‽☻删紶洶䈇䰱砊ḍ砂炶放䢻㈹放⠽攰ἷ炴Ἰ尷ظᨂࢰ㘵ἵ尲ఋἾఁ䘰弰ᠴਲ强㰸縈唲『㔴☴唺〆䢽弲㔾☴⢽唵☶娳☿䢴甹ᘁ甼䘦䌈Ⱦ㢻䴏ᰨ䄇琉爳⢲ጵ夸眃梿夺愶冪వܳ怭∄缸匴宋䒾傰樶᠄樻㈅᠃倀䘇᠂ᄺ䜼コᰊサ༺䂳䜹ゼҸ墹堳䀌瀍琯ケ笸炻䠹㈴ص漷墾簊⠹簅炿漻簈ἳػ帀ᔿع㢹Ἱ尶ᔳἹ栰碳ࢳᔳ䘲ਸ䢾㰱强唻碳䰅樌㔳ര㨯਻嘍㸈㼷㴹撰㔾Ⴄ紀房䆄㒺伷ข䒲眺掁㒸梸∍㼵眶冡㒳䴻ሸ洌ḧ澀༱椷䐻璴紦;梲⒱缵傼樱Ⓐ樻搈»⸲¿⒵ᢶサⴱケ∰墾搸縹梎฽䬱ሺĺ┱䬾墴⤴䀯䬺耆㼰䴴ಿȯ璺璴ܰ㤱崳夼ಿ璱愸䴣䐹梷笁Ⴂ沶಺؁ಳ砈ᢻ缷傲ᢶ匿ಽ樹ᢰ़䲽㸵吋༺撱䲷㠌簺ҿ极椡㨸Ḏ圵抉㘳瀄⌰縨ḍ灊䞀炽䠾漿䠻墷碸ဂᒷ漴㢱ᒲ㢵ᒽဈᔷᒲᔽ㢸咻㢼咵ᔸ碸㰻ᔱ䠉咾强ᠳ咹縄ᒶ☰琾᤭䢱渾娺ᡠ⢲簉Ҷ⢵甽ᒺ田यұ瀈䘼偭ウႷ斎沱㠹㼺崺显⬴ኌ沴㠺宂璾椹箂璹沸樹缵ಳ缹Ⓙ傸Ჲ㸷⸲Ჵⴽᢸ嘴搷ᢸ㌰హ䂴墽㨄Ⓓल璾䤻簮⼷縵戱ᬢ䬿ర┺簮య䄼․ኾ〷᜽़✾㰪䨣䬻ᴷื岺ᰲ簍漾ظ㢶樉⠽ط攱ʶ爱ʵ㢰咽ࠄ咶ఏ爺咸強悼㰰䢶弽碹碸㨉粰⠁唴⒲㒹倇䰠䈭⠴状㒱撺抷థ㒰㮄⒱坤犰璺⤸⬸昿䊱䒲ܴ߭圴Ⓘ梿弼Ḡಶ叉瀅઼吾ಹ傳沽ಽ吾樾⊺ᄷⒷ匸∶᲻ᢱᲿᢵᲱ᤺墳儷㬱嬼ሹ簈夶ĳਿ倸笴稶夿᜾䔶⼵洽Ⱗ䰭⪸ଲ檱收ĺᬲ就檼䔦檰؂ʬ✶+ሹ㨼瘾ኺ℻ሽሸ瀻ስ檱࠾ఫᤀ┷琫᪲┻刷ᐦܶ┳梂媳⬶媶稲ኸ䰻䒷ᐭ縴朲瀏檻媴㪵ኰ┶箉嬿⊄㨸ጵ冦㢌✿Ĳ琨䰱ఁ㜌㐫ँ࠵㬺瘵㘌㪽ᤵ窸ኴ窼ఇሶ墷劽ᬵ尪朳㬻崫኶漴炽墺ᴥ+ࠫ瀨ധ墋઺…吥缹䤥樌䚷唶㟢ޏㄏ䆋嘉શ椭⿣䚼ᤎ甫瀏䚱嬼ڷ弾瀉ⴄ倇ᘌ㲿焫⨍粶ᒺ㲻⠺爱㴊㼺䒺掌䚲崺⬶䊳㼸䀭暵ܱఋ䊲⒎㸌؀䪿梿䠻沺⊰Ჲ䜹欱ᢸ䲺Ჸ撾ゼ撶䲿䪼洵砵ሃ朱栰㬳儰ᴽ抳縹ᘳኺ漼ⲿ኶䚸労暱為ᒼ琊劳炾劺暲ἵ劸䒶ࢽἿ㲰㊷尴㊴碲粼㊰唴䢹㊼〆崂☴ᒸ挍㞄璾䊎㸌઻Ⴟ㜮Ё愽┴傺⸼缰和瀳┰⊺⒴⊾⒲⊳ಽⒷಱ⊰䲹䪱㸶ᄻ⊿匿⊾䂾嚿㴹स犾⼱␢估䬳窵电Ա㠸瀶㟨Ḅ䄤㚼ሺڵ⪹挳⪷✼ࢹ瀻。猼✷朿溴岷窱ĳ媾戹┼亼䠲Ⴛ岽ڲ᰾㚼ظ㲱政⚵攻㚳改ᒱ効㲻ᒺ尳劼䘹⚺㸎皲咼䠆咼强精㊱碸☵㊱㊴ິ庹⺼状嬋尨䨹✫弲䘲ซ弲ຽ㤄䐴ㄷຳ暴梵ጷ⤱ㄳ纰傽㟤䔊ኂᚽ挏ᰧ琪Ƽ⒵沸䪰ᢼ䪼ᢺ䪷ᚾᢿጅ⊳匸⺿亷ⴻ䪰抷䜽ゼ抱㌄ȩ琨⪳䂾д檵⼻戰檱⪲࠾⪸漼㚺⪳㰢〨欋ࠣ猲㚸䀯稼炿岱㚴庵㚲㲶庼㢷田皹劵㲳庿ᒷ庳爹ࢿ㢸粹皼精咿ᔶ粱㊹㺰຿䠃㰳縁游↿ᠿ状Ⲹ崹ƽƽⲹ眰ƺ梲ƻ俩笉ƺᔮᨎƾⓊ㟭㟦ㆳƸ⊹ಱ亻؄ᢿ沴䆳Ⓙᚺ䆸嚽⊽䪷⊽䆺⺳䢶撹嚽渾洱㨰漲儼✺㬰ᘋ〥洃岿ḻ⢲‿⢽ㆱ␡ࠉ຾䊿笊ㆸ䦽ᄁ澇䒼傸亴ᅩ䦻ㆶ亿ㆱ吸熷沵⒰¸ケ匹⊱熾䆻㸴撲⺲撷熽᲻ဴ㜎冺墵䀢䀯᪷ᰦ㔀璊䰸支䔏᪹攠ⲱ⼼檵溺䔳⼶㬵↽бԶ檽᪳撻ặ撺攵憳䰃憿㈷憶㲰ᆰࢶ暽庲Ἳ庾ࢾᔱᆸ㊼㺼㊼碶㺶碷皸冷皳㺽ᘊ犰䈂榷犰⬵况ᾇ᦬䦿暷䦽箃瀈⌺沷଎禳尩✮ᚻƹᚰᰀ䆼熻ಾ⦽µ䀶䆹༱䆾㸵䆸㰃䆾䲰⪸㐋嬈ʿઉ⺉债䖻制㤩倹䖺঺ᜲᦼࢰ眹ں㚷ế撹漸⠹㚼劼暺妻ᰱ庸ᆵ庱㢲ᆳ㲻劾ᆷ㢰㦻㘅皻ᆺ强㦵咱粽㺵弳䰉唸Ҳ徆⺸ʳ㤺炲䌅Ҿ⢷▷Ұȳ簼ᔻᴯʻ঵纹ឍ禱㘷冼梵禳䌳禽ᄀ猧澏ຳ愳䦴ㆃ喴甏䦽沿ƹ亲䪲ֶᢱ⦷亽ֵᨵֵ䜷ᨳ熿⦱渰伴䖷Ჲᬾ䖵㮉疱ҍ䖵㮋疲厭⼵ল儴犸㘻䖶挰►憾憳ڰ劸庴妱△㚱⢾庾㲹庻簱氤ᔱἸ斶ᆱࢲ斱皸㦾斺㺳皿ᆱ㺽咻斻咺ذᖶ㴏粰儲ᖴ䴺Ђʺ⢽һᖳᒷ簽ʳұ䶿ᖱ纵㬇া䊄㖵Ⴕ丿纲梴ኇ愫喽ᄈ怇縱ㆰ咆ᶱ沷禷ㆴ䪾㖸䆹㖺༽㖼Ჵ⦹ֳ⦲嚷⦶嚰榰⪹ष䖴ᮄڽ渁㟫渀Ⴗध厈ḇ礣ᤲ漱墿儸営Ⱦ䊅ᶼ䊱眾喾⸷礪䐹瞆㤁爩䠨琮宁ᶻ䦱綵%綸㈊人㖵ᚴֺ⦺ᢴ嶶ֱ䪻㖵ᄲ嘻⦴疵嶲疵䂿极稈㈰縡榲䰯㟦倻榹㄃儰ᦿ⪶ᦰᘆܵㆱ␮⼳ẳস璷⢾䊃䨥琩綽綼稍ႻⲲ椣⎰ᘸμة瞃〫紋綰ྉ掲㖷ƺοᶼֽ人ֻ粳㖰疸砽ᄿλֻ熴䎱嘲᬴窼枆帀挹抾යධᘀⴣ戻ᦱ⎹冹暽⎻掶喰ᶴ律掻䤅㾉禲⒅ᄏિ禶⒴⦴ᰃᚲ熳亾䪰嚹䆷㖾嶲䲺嚶礿ֱ嚱搽噄㐤ڴ䌦去↱ሻ⪻坠ⴢ䔬䠴㐣甆〧䲴Ⲷ憰䊸省㎲䊻暳Ⴒ䦵ᄅ栅稍લ⒀؇掰ֽ傶ζ⊼䆼嶾ֺ嶱㴼嚶玹嶱玶⺰✼獅຋Ԭ岵匦檾⎷ᴻ㶸帰愾䮰㎾環ㆲ椥䮻挆濯娭掷Ȼ殽䮽㎽缼⦷㎸嶳焸⮽ξᎽⴳ䆵Ꮉ㴹玾⺶⼏疾ဣԳ梌宷琪宼ጳ厶ົ杯䂾栋纶璷暱璱⬸ᮺ宎⨰梿殾显㮾䨹㎻ᶶ㖺᮵亶⦵㖵δ玳αᎷα嶰䎱⮽嶵玾看社䨽撴র澍娵ᦷ䖳ᦻ渱㬷⼴ḍ㶵ڿᦳ墸妾炿ල炴䶾妼ἴᆵ妽劺ᆻ妿劷爻䶶斳ᆰⶶ㊵斾粲䢽㊲冿碻粿䰍㦱⠇䢱暳宿ৣ⨰梸䮷纱殸ᶸ䀨枾䨶㮹洁⌹㮳ㄦ紣梳ᶰ⦷ᶰ箱㖼Ꮌ箺Ꮂ嶼玻γ㴷᮵༰宺疴㜌䖲✂↼޼Ժ޺县㘷⮸⠷↳வ඿ẵ㈸ᒽ憴䞾ᒽ▼䶻►䶶ἰ斲皳㢻ࠃ䶴㺿䞽䘸➱咾㺳䠊➺ⶵ粴庱⶷粹☳箲崂墷㦺ⲻ去杯枱⌼枸㮼䮿暲ྲ墾ᝣ埡䮵咋ྺ枀䨮劉⮃༢〬䄫暏ދ庁㮄槣᲎琫྿ᲊ横࣮㲌侄堈㾢二殿ℱⅠ侲શ冫ྐྵ瞃㾆Ʒܰ㖴ߠ纋㊇⪅ఢ䀧帣ሤ侶\"侶攦侷㺃ਠ㜳氿ᎌ沊澿ᘆ㮅侴羅™㊈礧ஷ㊎Ᾱ䒳ㄮ᾵栂㌂枋枵殶徲ᎌᾳ+氷䟯氵徵爩澾横ᎀ㒌䤯ᾷ䪃ᰨ㾳⾳ㄥ㾷唁瞊⪂䈢瀇྾Ⓞ羼⸌᠁澷師ة侾㾱⾸ㄷ䪆羺媌㮲椨~ᝪ&㎵咎r儉᾵搤㒌獂℄ᰠ攈堻⡮ᴇ䪅u຺.᝭儡~Ⓧ䁹沲䨬ᔥ⤤䨩㐸攪㐯ᖅ序ށ᲏昅ᎂ℄暊㾊-儠⾹ோ翌⿎炊ႆ磆㦃劣欣ↆᮃ䡂紡䮀撀ᴇ᷋҈Ꮗ羰媉㔎ڎ․y殶甥䁽䁱德叉㎰⁻ԭ䀬⁺愆⁹床ဠ匏ᰩ愯ࠡግ洡侶㮅⁸倳⁳䞇⁹䄃琫ᅤ恽⟅⿏恦箭恿Ⱑါ恼㟯恹ର㌂䪩滎斅笿ᔉၻᅤ徲椫ᅮᝠ\"↟䡴㔨⩰⸾Ű⫓ㅀ⯯㛲㛰⣠װ⿰Ⱌ݆㜼㄄叒犳ㅬࡢ㋵㓩Ԩ⻐⡩ኵҠ㙙㚬؁Ϭִဏႜᗁԭ䘨Ⳝ⇨Ⴡ㘜۞典㌀猐⤰⸛χ䬅㘐⬲エ⧟䦉Ԩ⼷†3ъࣄౌ䑌၍⡉䀥䑈桉Ւʡ桋䀣桊ⴡ⑌㵑翫䁈摎欯咤䐥䅑摉稤ై⚕㑌盯ᾕ৴瑋契౉瑌․౉⩕⩐⡎橑৓Ϋ缢样壒䤓 䨥纔╒縄ᥕᔔ⒥翬凬⧗撡䠤⎓ॖ屈ю橖癕ᕖɊొᣓɍ㏕屏⊧䑎欲㱉㱋ⱊḧ㱎ᯓῬ愖淪狕籏籋奔䉍᱋ɏ௃‥⏐⡈቉৖欶礠◖ᒤὖ䒯撦Ⴒ㘭㱎ࠥ䤭ᘭ揑≊⒡⒡㍕皥㪡㄃ቌ㩓ღ㩖㭤♐䛦ᰆ♓籥㨣أ歕䃕桁籣቎፫᠇穐㺦疥⠷䠤䣐ɰ䐠⡓礣皁樧ጣ奄ᨧᰅᨠ䠦ᥐ䠦坐瓐㝕䐡判⣔烕㖠ㄐ℡࢐祱⩍♖彧䙑瓡¥箳缠⁒恦橏碓橉俨ᩎ偮约ᩍᩏプᩉ℡ဧ涮䓵ᄵ婈䅧汈✑墡ϕ淓敖ቊɎቍབ浗溩⡩何啒ࢯ箔ئ笯兔亠礣摖␢檗ᰁ敓ᠤ崠㱍㟩ᙋภ㱎欱ว⚡ැ匣岢汏㨡དྷṲ睷㑌⧔晍䙈僆㙎䡋㏮癏ே㈱恈⩐ํ橖欱㊢䈰煔汍毅削吧ᡍῩ㉊綩‡䏐湫ॖ๊䝫⨵ᕗ〠ࠠ⡌湉቎㦳้㰀之䅒之瀠之偈⹊⹍⏓契湊ɉ湏癈呠⡋䚥粔俨爣ൖ俬礡䅓噏䀣粠䰧ᴦṏ㹌㙍†窩ㄆ埓㼠ҧ粡翲俵が㫵䁔硗ࡓ㯷㱧呌〳䚡氄ᰄ瘢攠䠢繋堧䈰冤䙎⁏〯碣敔㹊Ɍ㹏埬ئ坬ํ擯⥑̒㹈卑㹏珔㉏ᴢ⁋ᒬ•䀠ᅈ僆Ȯ兊Ɉ煎坯ு嗪皐⡋煎ߐ晎㹍㹍唂牌吥卓Ṏ≊᧰⾤ौ⟢牋岀㩏ᩧ版ၤੈƦ疡ੈ帡䃐Ă⫤䩈ᘦડ匠䠥䩈䟠⩉䦡婍⩎ၐ橋泧㩍漤穈怣堦穊㼠䠣穋ᩍ䐠婎َ婊䋷ى૵₦⥏垢㩊奍㩍庥奍橏橌ᩍ穌❑ᩋ㥈祊婊ඒ共祎㝒維ἣㅊ㌧䥊ɏ䥉ы㥒㟨ቪࣆю祔碭⮖⡊咧၊桎搨ĥ柭'效䌆ᘇ୑さᆰ㗰வ❴灋疤㡌ئ㡌䗓灊ᮠࡌ硋⩇ጤⵗ矮罣亡瑂瑉癋⧶啎䢗敎敉♎㟫⣢䵈壣啒ᕊ䑉ᕌ桉䔧ᕈ塏㨠䵏摋嗶᯴㕎䲱冱㕎宣㕎纡㡈㺣㡎抔ࡍ淖㎇畊ᙎ爳㘦滣亦䥕ൊɏ䵎䢗瑎䵏扯䨨⩗㵈ⵊࢪⵋౌ噈⫗ⵍ䥍摈ᔦ浏啌ֳ测羰ᵋ泠㡋㾡灌畍㡎畏㡋᪕界ց嵊Ց渧嵈秦ോ∓救᱊䝩絋㵎ᕗɊЇ㵈ᕎగ絎䑍ᕋⵏ昨啋㉊啋͉㄃啉㋷嗲懰ұ䍊⫣䍈Ơ⍋䨢畏㊡界㉓畋ต嵌ൈ㵏救ൎ᱋൉቗ፉᕗҠ ᮭ␔ឭ⏫ᚳᗈ手ᝋᛋᙑ祾㯉ᢗ媱擃▨Ⓞ㤦ᓋᝫᖊᢻᛋឫ叴ƸƸȅ堼䀾䔨卻᛻ᑰ䃯敀κ䉛㥛៝夢᚛ᕻᔪᣯ⯻ᛆᔸ娪ᤲͅᭀűρᬧᘠ㬠ᙀ̧᜛ᝄ͕䔩Š6᠛ᘰ䌅ᔧᛄϧᔙɇᝇᒠʧᜠΧᜓ刪᪇ណ·ᖛᚼᔷᑇᒙ6ᗧᒹ㢀͇ᗴᠧ᛭ᓸ䄷ᛷᔇᘇᐷ៤烗ᘊ㧷ᖷᕧ▗ᜨͷᚵᤷᛦ⏷ᐲᩗᗇᔣ猯ᒄ⇗ᛛᖧᒛᒇᒯ᜗ᓄ敯ᖂ∯ឤ䌯ឆ᪐㥷ᗻᛇᖝᙛᑏᚏᜆᣯᑙᗚЇ៯ᝄʁ֏ᕇᕏ᠓⒏ᐦ᤿ᝨ㩦ᤏᑛᔧᒶᢧᛯ៛ᛑ奟ᕧᓨᕟឫ凪΄ʖȔ䂀H䅈䃇ᓟᔣ瀠唠在ʠ域ᒿᜊប䅠噻䃠噈䃿ᝧᝀ圠因堟ᔸД䏓傄䗠ˠ垠嘧ᙠ圀埠Ѐ埈䘰嗀哛០嗯ᛑ姪ư嗠p埱ᤰ嚨㤢ᑐ嘀唷婰垀嚵ᢐ埠İ呗ᜏᘏԸ娐啰喠圇ᛯᖿ៰噐囐嚳壨ᚨ唐垤䌺᝟ᒰ嗈捈哰坰䏤េᯈ嗐嚼ᝈ垫剄È啗ᓔ䈸咈嗚¥ᮈ埀哨ᘸ垫凙ᔸ呯ᗈ懸喸哳ᙛ㥘圈啧◸囸埸嘏ᔸ寤Ǡ嚈呜េᨘ唟ᗓ昘垫僅Ȳᖯᔨ噼䗈恤堘嗚ʟេ᧤咤嗉槤嚍᭄嘨呠嗈惨̈́周困噄圓億唑Ÿ嗓攴咊䄠׀Θ在啼䙴坘哣Ǫpϼ䅴Þᒨ䊈îᒒʒˣɎ䛴埘哄栛㭨㧤ɐ㫤J͐㬰圸噀Ȭ噄̬嚬嘄嚈垈䈛ᒠĸĲŔĲ ©णᎻⴣɴ䀣㈡ड愙ढ㈡ठ!⒩ŨᲩƽ䩠,©ƒ©l©ũ© Ĵ䒠䪡嚠㍋♊†甠䒠 橤䁤晤䀲㛲㙤䀠z䔸应䦵榵ኵ㕚ࡵᆵ椮ᴎ∎ㆵܵᬰ硵䪐儅䒡䘴勠偐≠巖䯥忮ৰ叠≠光ဠ榖缰攮孆䭦⑎歠濥书㌆㰰䞖ᄅ䤆־偎≠唡䆰应ᑵ⡵ቦ๵嗖ⷠ䀱Ӱ䁎䲵唵㺙幵嬮᧠㭱㑵ဠ⎵篠≠碠㠠㭱⼰䦀咠楅䮵哰掵ᗑ歠⎵毠≠咠絙ဠᴠ或歠ጠ⪈岠孠焵喵棠ふڙᅵ繵乵⾎歵ㅵຎᅵᓡ䅵熵田祀䀱盡ॵ⥵罀ᛠ᥵㥵嬠彵歠յ䕁ဠ╵䙰缰⼰㶦䵵摉䵵嚮歠ᵵ咰曖㵵畆淠ࣀ宵喦擑段卵䏠䳵歠獵䵆䳵㙵⭵睵䌖⑥庵䤙❵窰⢑㖅⋖ᩅ浚㛖⸎␖琮戹㺦䎅抜应ኖ撼厥⸁殦⫩ԥ廵僩㊮ݒ⪁Ԑ村㾥威笩哆⡎ᑘ璖࿮歄䫅᭠䁑睠䵠你帰堀᭠繀伥焅䚉朰㵮㽆ᗐ෵ᯠⷵ歠岠ՠጠ
... [48437 more characters cut, run the example to see the whole response]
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
{"type":"response-file-analysis","format":"json","id":"1","results":{"parse":{"files":[{"parsed":"[1,1,1,6,7,0,\"expr\",false,\"x <- 1\"],[1,1,1,1,1,3,\"SYMBOL\",true,\"x\"],[1,1,1,1,3,7,\"expr\",false,\"x\"],[1,3,1,4,2,7,\"LEFT_ASSIGN\",true,\"<-\"],[1,6,1,6,4,5,\"NUM_CONST\",true,\"1\"],[1,6,1,6,5,7,\"expr\",false,\"1\"],[2,1,2,5,16,0,\"expr\",false,\"x + 1\"],[2,1,2,1,10,12,\"SYMBOL\",true,\"x\"],[2,1,2,1,12,16,\"expr\",false,\"x\"],[2,3,2,3,11,16,\"'+'\",true,\"+\"],[2,5,2,5,13,14,\"NUM_CONST\",true,\"1\"],[2,5,2,5,14,16,\"expr\",false,\"1\"]","filePath":"/tmp/tmp-1379899-xWaB5KhU94Kx-.R"}],".meta":{}},"normalize":{"ast":{"type":"RProject","files":[{"root":{"type":"RExpressionList","children":[{"type":"RBinaryOp","location":[1,3,1,4],"lhs":{"type":"RSymbol","location":[1,1,1,1],"content":"x","lexeme":"x","info":{"fullRange":[1,1,1,1],"adToks":[],"id":0,"parent":2,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-1379899-xWaB5KhU94Kx-.R"}},"rhs":{"location":[1,6,1,6],"lexeme":"1","info":{"fullRange":[1,6,1,6],"adToks":[],"id":1,"parent":2,"role":"bin-r","index":1,"nest":0,"file":"/tmp/tmp-1379899-xWaB5KhU94Kx-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,1,1,6],"adToks":[],"id":2,"parent":6,"nest":0,"file":"/tmp/tmp-1379899-xWaB5KhU94Kx-.R","index":0,"role":"el-c"}},{"type":"RBinaryOp","location":[2,3,2,3],"lhs":{"type":"RSymbol","location":[2,1,2,1],"content":"x","lexeme":"x","info":{"fullRange":[2,1,2,1],"adToks":[],"id":3,"parent":5,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-1379899-xWaB5KhU94Kx-.R"}},"rhs":{"location":[2,5,2,5],"lexeme":"1","info":{"fullRange":[2,5,2,5],"adToks":[],"id":4,"parent":5,"role":"bin-r","index":1,"nest":0,"file":"/tmp/tmp-1379899-xWaB5KhU94Kx-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"operator":"+","lexeme":"+","info":{"fullRange":[2,1,2,5],"adToks":[],"id":5,"parent":6,"nest":0,"file":"/tmp/tmp-1379899-xWaB5KhU94Kx-.R","index":1,"role":"el-c"}}],"info":{"adToks":[],"id":6,"nest":0,"file":"/tmp/tmp-1379899-xWaB5KhU94Kx-.R","role":"root","index":0}},"filePath":"/tmp/tmp-1379899-xWaB5KhU94Kx-.R"}],"info":{"id":7}},".meta":{}},"dataflow":{"unknownReferences":[],"in":[{"nodeId":2,"name":"<-","type":2},{"nodeId":5,"name":"+","type":2}],"out":[{"nodeId":0,"name":"x","type":4,"definedAt":2,"value":[1]}],"environment":{"level":0,"current":{"id":1663,"parent":"<BuiltInEnvironment>","memory":[["x",[{"nodeId":0,"name":"x","type":4,"definedAt":2,"value":[1]}]],["#sink:output",[{"nodeId":5,"name":"#sink:output","type":4,"definedAt":5,"cds":[]}]]],"globalEnv":true}},"graph":{"rootVertices":[1,0,2,3,4,5],"vertexInformation":[[1,{"tag":"value","id":1}],[0,{"tag":"vdef","id":0,"source":[1]}],[2,{"tag":"fcall","id":2,"name":"<-","onlyBuiltin":true,"args":[{"nodeId":0,"type":32},{"nodeId":1,"type":32}],"origin":["builtin:assign"]}],[3,{"tag":"use","id":3}],[4,{"tag":"value","id":4}],[5,{"tag":"fcall","id":5,"name":"+","onlyBuiltin":true,"args":[{"nodeId":3,"type":32},{"nodeId":4,"type":32}],"origin":["builtin:d"]}]],"edgeInformation":[[2,[[1,{"types":65}],[0,{"types":72}],["built-in:<-",{"types":5}],[3,{"types":4096}]]],[1,[[0,{"types":4096}]]],[0,[[2,{"types":4098}],[1,{"types":2}]]],[5,[[3,{"types":65}],[4,{"types":65}],["built-in:+",{"types":5}]]],[3,[[0,{"types":1}],[4,{"types":4096}]]],[4,[[5,{"types":4096}]]]],"_unknownSideEffects":[],"_ambientAccess":[[5,{"reads":["#options","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}]]},"entryPoint":2,"cfgEntry":1,"exitPoints":[{"type":0,"nodeId":5}],"hooks":[],".meta":{}}}}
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
{"type":"response-slice","id":"2","results":{"slice":{"timesHitThreshold":0,"result":[3,0,2,1],"slicedFor":[3,3],"freeNames":[],".meta":{}},"reconstruct":{"code":"x <- 1\nx","files":[{"path":"/tmp/tmp-1379899-xWaB5KhU94Kx-.R","code":"x <- 1\nx"}],"linesWithAutoSelected":0,".meta":{}}}}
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
{"type":"response-file-analysis","format":"json","id":"1","results":{"parse":{"files":[{"parsed":"[1,1,1,15,10,0,\"expr\",false,\"library(ggplot)\"],[1,1,1,7,1,3,\"SYMBOL_FUNCTION_CALL\",true,\"library\"],[1,1,1,7,3,10,\"expr\",false,\"library\"],[1,8,1,8,2,10,\"'('\",true,\"(\"],[1,9,1,14,4,6,\"SYMBOL\",true,\"ggplot\"],[1,9,1,14,6,10,\"expr\",false,\"ggplot\"],[1,15,1,15,5,10,\"')'\",true,\")\"],[2,1,2,14,23,0,\"expr\",false,\"library(dplyr)\"],[2,1,2,7,14,16,\"SYMBOL_FUNCTION_CALL\",true,\"library\"],[2,1,2,7,16,23,\"expr\",false,\"library\"],[2,8,2,8,15,23,\"'('\",true,\"(\"],[2,9,2,13,17,19,\"SYMBOL\",true,\"dplyr\"],[2,9,2,13,19,23,\"expr\",false,\"dplyr\"],[2,14,2,14,18,23,\"')'\",true,\")\"],[3,1,3,14,36,0,\"expr\",false,\"library(readr)\"],[3,1,3,7,27,29,\"SYMBOL_FUNCTION_CALL\",true,\"library\"],[3,1,3,7,29,36,\"expr\",false,\"library\"],[3,8,3,8,28,36,\"'('\",true,\"(\"],[3,9,3,13,30,32,\"SYMBOL\",true,\"readr\"],[3,9,3,13,32,36,\"expr\",false,\"readr\"],[3,14,3,14,31,36,\"')'\",true,\")\"],[5,1,5,25,42,-59,\"COMMENT\",true,\"# read data with read_csv\"],[6,1,6,28,59,0,\"expr\",false,\"data <- read_csv('data.csv')\"],[6,1,6,4,45,47,\"SYMBOL\",true,\"data\"],[6,1,6,4,47,59,\"expr\",false,\"data\"],[6,6,6,7,46,59,\"LEFT_ASSIGN\",true,\"<-\"],[6,9,6,28,57,59,\"expr\",false,\"read_csv('data.csv')\"],[6,9,6,16,48,50,\"SYMBOL_FUNCTION_CALL\",true,\"read_csv\"],[6,9,6,16,50,57,\"expr\",false,\"read_csv\"],[6,17,6,17,49,57,\"'('\",true,\"(\"],[6,18,6,27,51,53,\"STR_CONST\",true,\"'data.csv'\"],[6,18,6,27,53,57,\"expr\",false,\"'data.csv'\"],[6,28,6,28,52,57,\"')'\",true,\")\"],[7,1,7,30,76,0,\"expr\",false,\"data2 <- read_csv('data2.csv')\"],[7,1,7,5,62,64,\"SYMBOL\",true,\"data2\"],[7,1,7,5,64,76,\"expr\",false,\"data2\"],[7,7,7,8,63,76,\"LEFT_ASSIGN\",true,\"<-\"],[7,10,7,30,74,76,\"expr\",false,\"read_csv('data2.csv')\"],[7,10,7,17,65,67,\"SYMBOL_FUNCTION_CALL\",true,\"read_csv\"],[7,10,7,17,67,74,\"expr\",false,\"read_csv\"],[7,18,7,18,66,74,\"'('\",true,\"(\"],[7,19,7,29,68,70,\"STR_CONST\",true,\"'data2.csv'\"],[7,19,7,29,70,74,\"expr\",false,\"'data2.csv'\"],[7,30,7,30,69,74,\"')'\",true,\")\"],[9,1,9,17,98,0,\"expr\",false,\"m <- mean(data$x)\"],[9,1,9,1,81,83,\"SYMBOL\",true,\"m\"],[9,1,9,1,83,98,\"expr\",false,\"m\"],[9,3,9,4,82,98,\"LEFT_ASSIGN\",true,\"<-\"],[9,6,9,17,96,98,\"expr\",false,\"mean(data$x)\"],[9,6,9,9,84,86,\"SYMBOL_FUNCTION_CALL\",true,\"mean\"],[9,6,9,9,86,96,\"expr\",false,\"mean\"],[9,10,9,10,85,96,\"'('\",true,\"(\"],[9,11,9,16,91,96,\"expr\",false,\"data$x\"],[9,11,9,14,87,89,\"SYMBOL\",true,\"data\"],[9,11,9,14,89,91,\"expr\",false,\"data\"],[9,15,9,15,88,91,\"'$'\",true,\"$\"],[9,16,9,16,90,91,\"SYMBOL\",true,\"x\"],[9,17,9,17,92,96,\"')'\",true,\")\"],[10,1,10,8,110,0,\"expr\",false,\"print(m)\"],[10,1,10,5,101,103,\"SYMBOL_FUNCTION_CALL\",true,\"print\"],[10,1,10,5,103,110,\"expr\",false,\"print\"],[10,6,10,6,102,110,\"'('\",true,\"(\"],[10,7,10,7,104,106,\"SYMBOL\",true,\"m\"],[10,7,10,7,106,110,\"expr\",false,\"m\"],[10,8,10,8,105,110,\"')'\",true,\")\"],[12,1,14,20,158,0,\"expr\",false,\"data %>%\\n\\tggplot(aes(x = x, y = y)) +\\n\\tgeom_point()\"],[12,1,13,33,149,158,\"expr\",false,\"data %>%\\n\\tggplot(aes(x = x, y = y))\"],[12,1,12,4,116,118,\"SYMBOL\",true,\"data\"],[12,1,12,4,118,149,\"expr\",false,\"data\"],[12,6,12,8,117,149,\"SPECIAL\",true,\"%>%\"],[13,9,13,33,147,149,\"expr\",false,\"ggplot(aes(x = x, y = y))\"],[13,9,13,14,120,122,\"SYMBOL_FUNCTION_CALL\",true,\"ggplot\"],[13,9,13,14,122,147,\"expr\",false,\"ggplot\"],[13,15,13,15,121,147,\"'('\",true,\"(\"],[13,16,13,32,142,147,\"expr\",false,\"aes(x = x, y = y)\"],[13,16,13,18,123,125,\"SYMBOL_FUNCTION_CALL\",true,\"aes\"],[13,16,13,18,125,142,\"expr\",false,\"aes\"],[13,19,13,19,124,142,\"'('\",true,\"(\"],[13,20,13,20,126,142,\"SYMBOL_SUB\",true,\"x\"],[13,22,13,22,127,142,\"EQ_SUB\",true,\"=\"],[13,24,13,24,128,130,\"SYMBOL\",true,\"x\"],[13,24,13,24,130,142,\"expr\",false,\"x\"],[13,25,13,25,129,142,\"','\",true,\",\"],[13,27,13,27,134,142,\"SYMBOL_SUB\",true,\"y\"],[13,29,13,29,135,142,\"EQ_SUB\",true,\"=\"],[13,31,13,31,136,138,\"SYMBOL\",true,\"y\"],[13,31,13,31,138,142,\"expr\",false,\"y\"],[13,32,13,32,137,142,\"')'\",true,\")\"],[13,33,13,33,143,147,\"')'\",true,\")\"],[13,35,13,35,148,158,\"'+'\",true,\"+\"],[14,9,14,20,156,158,\"expr\",false,\"geom_point()\"],[14,9,14,18,151,153,\"SYMBOL_FUNCTION_CALL\",true,\"geom_point\"],[14,9,14,18,153,156,\"expr\",false,\"geom_point\"],[14,19,14,19,152,156,\"'('\",true,\"(\"],[14,20,14,20,154,156,\"')'\",true,\")\"],[16,1,16,22,184,0,\"expr\",false,\"plot(data2$x, data2$y)\"],[16,1,16,4,163,165,\"SYMBOL_FUNCTION_CALL\",true,\"plot\"],[16,1,16,4,165,184,\"expr\",false,\"plot\"],[16,5,16,5,164,184,\"'('\",true,\"(\"],[16,6,16,12,170,184,\"expr\",false,\"data2$x\"],[16,6,16,10,166,168,\"SYMBOL\",true,\"data2\"],[16,6,16,10,168,170,\"expr\",false,\"data2\"],[16,11,16,11,167,170,\"'$'\",true,\"$\"],[16,12,16,12,169,170,\"SYMBOL\",true,\"x\"],[16,13,16,13,171,184,\"','\",true,\",\"],[16,15,16,21,179,184,\"expr\",false,\"data2$y\"],[16,15,16,19,175,177,\"SYMBOL\",true,\"data2\"],[16,15,16,19,177,179,\"expr\",false,\"data2\"],[16,20,16,20,176,179,\"'$'\",true,\"$\"],[16,21,16,21,178,179,\"SYMBOL\",true,\"y\"],[16,22,16,22,180,184,\"')'\",true,\")\"],[17,1,17,24,209,0,\"expr\",false,\"points(data2$x, data2$y)\"],[17,1,17,6,188,190,\"SYMBOL_FUNCTION_CALL\",true,\"points\"],[17,1,17,6,190,209,\"expr\",false,\"points\"],[17,7,17,7,189,209,\"'('\",true,\"(\"],[17,8,17,14,195,209,\"expr\",false,\"data2$x\"],[17,8,17,12,191,193,\"SYMBOL\",true,\"data2\"],[17,8,17,12,193,195,\"expr\",false,\"data2\"],[17,13,17,13,192,195,\"'$'\",true,\"$\"],[17,14,17,14,194,195,\"SYMBOL\",true,\"x\"],[17,15,17,15,196,209,\"','\",true,\",\"],[17,17,17,23,204,209,\"expr\",false,\"data2$y\"],[17,17,17,21,200,202,\"SYMBOL\",true,\"data2\"],[17,17,17,21,202,204,\"expr\",false,\"data2\"],[17,22,17,22,201,204,\"'$'\",true,\"$\"],[17,23,17,23,203,204,\"SYMBOL\",true,\"y\"],[17,24,17,24,205,209,\"')'\",true,\")\"],[19,1,19,20,235,0,\"expr\",false,\"print(mean(data2$k))\"],[19,1,19,5,215,217,\"SYMBOL_FUNCTION_CALL\",true,\"print\"],[19,1,19,5,217,235,\"expr\",false,\"print\"],[19,6,19,6,216,235,\"'('\",true,\"(\"],[19,7,19,19,230,235,\"expr\",false,\"mean(data2$k)\"],[19,7,19,10,218,220,\"SYMBOL_FUNCTION_CALL\",true,\"mean\"],[19,7,19,10,220,230,\"expr\",false,\"mean\"],[19,11,19,11,219,230,\"'('\",true,\"(\"],[19,12,19,18,225,230,\"expr\",false,\"data2$k\"],[19,12,19,16,221,223,\"SYMBOL\",true,\"data2\"],[19,12,19,16,223,225,\"expr\",false,\"data2\"],[19,17,19,17,222,225,\"'$'\",true,\"$\"],[19,18,19,18,224,225,\"SYMBOL\",true,\"k\"],[19,19,19,19,226,230,\"')'\",true,\")\"],[19,20,19,20,231,235,\"')'\",true,\")\"]","filePath":"/tmp/tmp-1379899-0243Oc2HjoxU-.R"}],".meta":{}},"normalize":{"ast":{"type":"RProject","files":[{"root":{"type":"RExpressionList","children":[{"type":"RFunctionCall","named":true,"location":[1,1,1,7],"lexeme":"library","functionName":{"type":"RSymbol","location":[1,1,1,7],"content":"library","lexeme":"library","info":{"fullRange":[1,1,1,15],"adToks":[],"id":0,"parent":3,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-1379899-0243Oc2HjoxU-.R"}},"arguments":[{"type":"RArgument","location":[1,9,1,14],"lexeme":"ggplot","value":{"type":"RSymbol","location":[1,9,1,14],"content":"ggplot","lexeme":"ggplot","info":{"fullRange":[1,9,1,14],"adToks":[],"id":1,"parent":2,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-1379899-0243Oc2HjoxU-.R"}},"info":{"fullRange":[1,9,1,14],"adToks":[],"id":2,"parent":3,"nest":0,"file":"/tmp/tmp-1379899-0243Oc2HjoxU-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[1,1,1,15],"adToks":[],"id":3,"parent":90,"nest":0,"file":"/tmp/tmp-1379899-0243Oc2HjoxU-.R","index":0,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[2,1,2,7],"lexeme":"library","functionName":{"type":"RSymbol","location":[2,1,2,7],"content":"library","lexeme":"library","info":{"fullRange":[2,1,2,14],"adToks":[],"id":4,"parent":7,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-1379899-0243Oc2HjoxU-.R"}},"arguments":[{"type":"RArgument","location":[2,9,2,13],"lexeme":"dplyr","value":{"type":"RSymbol","location":[2,9,2,13],"content":"dplyr","lexeme":"dplyr","info":{"fullRange":[2,9,2,13],"adToks":[],"id":5,"parent":6,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-1379899-0243Oc2HjoxU-.R"}},"info":{"fullRange":[2,9,2,13],"adToks":[],"id":6,"parent":7,"nest":0,"file":"/tmp/tmp-1379899-0243Oc2HjoxU-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[2,1,2,14],"adToks":[],"id":7,"parent":90,"nest":0,"file":"/tmp/tmp-1379899-0243Oc2HjoxU-.R","index":1,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[3,1,3,7],"lexeme":"library","functionName":{"type":"RSymbol","location":[3,1,3,7],"content":"library","lexeme":"library","info":{"fullRange":[3,1,3,14],"adToks":[],"id":8,"parent":11,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-1379899-0243Oc2HjoxU-.R"}},"arguments":[{"type":"RArgument","location":[3,9,3,13],"lexeme":"readr","value":{"type":"RSymbol","location":[3,9,3,13],"content":"readr","lexeme":"readr","info":{"fullRange":[3,9,3,13],"adToks":[],"id":9,"parent":10,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-1379899-0243Oc2HjoxU-.R"}},"info":{"fullRange":[3,9,3,13],"adToks":[],"id":10,"parent":11,"nest":0,"file":"/tmp/tmp-1379899-0243Oc2HjoxU-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[3,1,3,14],"adToks":[],"id":11,"parent":90,"nest":0,"file":"/tmp/tmp-1379899-0243Oc2HjoxU-.R","index":2,"role":"el-c"}},{"type":"RBinaryOp","location":[6,6,6,7],"lhs":{"type":"RSymbol","location":[6,1,6,4],"content":"data","lexeme":"data","info":{"fullRange":[6,1,6,4],"adToks":[],"id":12,"parent":17,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-1379899-0243Oc2HjoxU-.R"}},"rhs":{"type":"RFunctionCall","named":true,"location":[6,9,6,16],"lexeme":"read_csv","functionName":{"type":"RSymbol","location":[6,9,6,16],"content":"read_csv","lexeme":"read_csv","info":{"fullRange":[6,9,6,28],"adToks":[],"id":13,"parent":16,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-1379899-0243Oc2HjoxU-.R"}},"arguments":[{"type":"RArgument","location":[6,18,6,27],"lexeme":"'data.csv'","value":{"type":"RString","location":[6,18,6,27],"content":{"str":"data.csv","quotes":"'"},"lexeme":"'data.csv'","info":{"fullRange":[6,18,6,27],"adToks":[],"id":14,"parent":15,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-1379899-0243Oc2HjoxU-.R"}},"info":{"fullRange":[6,18,6,27],"adToks":[],"id":15,"parent":16,"nest":0,"file":"/tmp/tmp-1379899-0243Oc2HjoxU-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[6,9,6,28],"adToks":[],"id":16,"parent":17,"nest":0,"file":"/tmp/tmp-1379899-0243Oc2HjoxU-.R","index":1,"role":"bin-r"}},"operator":"<-","lexeme":"<-","info":{"fullRange":[6,1,6,28],"adToks":[{"type":"RComment","location":[5,1,5,25],"lexeme":"# read data with read_csv","info":{"fullRange":[6,1,6,28],"adToks":[]}}],"id":17,"parent":90,"nest":0,"file":"/tmp/tmp-1379899-0243Oc2HjoxU-.R","index":3,"role":"el-c"}},{"type":"RBinaryOp","location":[7,7,7,8],"lhs":{"type":"RSymbol","location":[7,1,7,5],"content":"data2","lexeme":"data2","info":{"fullRange":[7,1,7,5],"adToks":[],"id":18,"parent":23,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-1379899-0243Oc2HjoxU-.R"}},"rhs":{"type":"RFunctionCall","named":true,"location":[7,10,7,17],"lexeme":"read_csv","functionName":{"type":"RSymbol","location":[7,10,7,17],"content":"read_csv","lexeme":"read_csv","info":{"fullRange":[7,10,7,30],"adToks":[],"id":19,"parent":22,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-1379899-0243Oc2HjoxU-.R"}},"arguments":[{"type":"RArgument","location":[7,19,7,29],"lexeme":"'data2.csv'","value":{"type":"RString","location":[7,19,7,29],"content":{"str":"data2.csv","quotes":"'"},"lexeme":"'data2.csv'","info":{"fullRange":[7,19,7,29],"adToks":[],"id":20,"parent":21,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-1379899-0243Oc2HjoxU-.R"}},"info":{"fullRange":[7,19,7,29],"adToks":[],"id":21,"parent":22,"nest":0,"file":"/tmp/tmp-1379899-0243Oc2HjoxU-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[7,10,7,30],"adToks":[],"id":22,"parent":23,"nest":0,"file":"/tmp/tmp-1379899-0243Oc2HjoxU-.R","index":1,"role":"bin-r"}},"operator":"<-","lexeme":"<-","info":{"fullRange":[7,1,7,30],"adToks":[],"id":23,"parent":90,"nest":0,"file":"/tmp/tmp-1379899-0243Oc2HjoxU-.R","index":4,"role":"el-c"}},{"type":"RBinaryOp","location":[9,3,9,4],"lhs":{"type":"RSymbol","location":[9,1,9,1],"content":"m","lexeme":"m","info":{"fullRange":[9,1,9,1],"adToks":[],"id":24,"parent":32,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-1379899-0243Oc2HjoxU-.R"}},"rhs":{"type":"RFunctionCall","named":true,"location":[9,6,9,9],"lexeme":"mean","functionName":{"type":"RSymbol","location":[9,6,9,9],"content":"mean","lexeme":"mean","info":{"fullRange":[9,6,9,17],"adToks":[],"id":25,"parent":31,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-1379899-0243Oc2HjoxU-.R"}},"arguments":[{"type":"RArgument","location":[9,11,9,16],"lexeme":"data$x","value":{"type":"RAccess","location":[9,15,9,15],"lexeme":"$","accessed":{"type":"RSymbol","location":[9,11,9,14],"content":"data","lexeme":"data","info":{"fullRange":[9,11,9,14],"adToks":[],"id":26,"parent":29,"role":"acc","index":0,"nest":0,"file":"/tmp/tmp-1379899-0243Oc2HjoxU-.R"}},"operator":"$","access":[{"type":"RArgument","location":[9,16,9,16],"lexeme":"x","value":{"type":"RSymbol","location":[9,16,9,16],"content":"x","lexeme":"x","info":{"fullRange":[9,16,9,16],"adToks":[],"id":27,"parent":28,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-1379899-0243Oc2HjoxU-.R"}},"info":{"fullRange":[9,16,9,16],"adToks":[],"id":28,"parent":29,"nest":0,"file":"/tmp/tmp-1379899-0243Oc2HjoxU-.R","index":1,"role":"idx-acc"}}],"info":{"fullRange":[9,11,9,16],"adToks":[],"id":29,"parent":30,"nest":0,"file":"/tmp/tmp-1379899-0243Oc2HjoxU-.R","index":0,"role":"arg-v"}},"info":{"fullRange":[9,11,9,16],"adToks":[],"id":30,"parent":31,"nest":0,"file":"/tmp/tmp-1379899-0243Oc2HjoxU-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[9,6,9,17],"adToks":[],"id":31,"parent":32,"nest":0,"file":"/tmp/tmp-1379899-0243Oc2HjoxU-.R","index":1,"role":"bin-r"}},"operator":"<-","lexeme":"<-","info":{"fullRange":[9,1,9,17],"adToks":[],"id":32,"parent":90,"nest":0,"file":"/tmp/tmp-1379899-0243Oc2HjoxU-.R","index":5,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[10,1,10,5],"lexeme":"print","functionName":{"type":"RSymbol","location":[10,1,10,5],"content":"print","lexeme":"print","info":{"fullRange":[10,1,10,8],"adToks":[],"id":33,"parent":36,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-1379899-0243Oc2HjoxU-.R"}},"arguments":[{"type":"RArgument","location":[10,7,10,7],"lexeme":"m","value":{"type":"RSymbol","location":[10,7,10,7],"content":"m","lexeme":"m","info":{"fullRange":[10,7,10,7],"adToks":[],"id":34,"parent":35,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-1379899-0243Oc2HjoxU-.R"}},"info":{"fullRange":[10,7,10,7],"adToks":[],"id":35,"parent":36,"nest":0,"file":"/tmp/tmp-1379899-0243Oc2HjoxU-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[10,1,10,8],"adToks":[],"id":36,"parent":90,"nest":0,"file":"/tmp/tmp-1379899-0243Oc2HjoxU-.R","index":6,"role":"el-c"}},{"type":"RBinaryOp","location":[13,35,13,35],"lhs":{"type":"RFunctionCall","named":true,"infixSpecial":true,"lexeme":"data %>%\n\tggplot(aes(x = x, y = y))","location":[12,6,12,8],"functionName":{"type":"RSymbol","location":[12,6,12,8],"lexeme":"%>%","content":"%>%","info":{"id":37,"parent":52,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-1379899-0243Oc2HjoxU-.R"}},"arguments":[{"type":"RArgument","location":[12,1,12,4],"value":{"type":"RSymbol","location":[12,1,12,4],"content":"data","lexeme":"data","info":{"fullRange":[12,1,12,4],"adToks":[],"id":38,"parent":39,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-1379899-0243Oc2HjoxU-.R"}},"lexeme":"data","info":{"id":39,"parent":52,"nest":0,"file":"/tmp/tmp-1379899-0243Oc2HjoxU-.R","index":1,"role":"call-arg"}},{"type":"RArgument","location":[13,9,13,14],"value":{"type":"RFunctionCall","named":true,"location":[13,9,13,14],"lexeme":"ggplot","functionName":{"type":"RSymbol","location":[13,9,13,14],"content":"ggplot","lexeme":"ggplot","info":{"fullRange":[13,9,13,33],"adToks":[],"id":40,"parent":50,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-1379899-0243Oc2HjoxU-.R"}},"arguments":[{"type":"RArgument","location":[13,16,13,32],"lexeme":"aes(x = x, y = y)","value":{"type":"RFunctionCall","named":true,"location":[13,16,13,18],"lexeme":"aes","functionName":{"type":"RSymbol","location":[13,16,13,18],"content":"aes","lexeme":"aes","info":{"fullRange":[13,16,13,32],"adToks":[],"id":41,"parent":48,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-1379899-0243Oc2HjoxU-.R"}},"arguments":[{"type":"RArgument","location":[13,20,13,20],"lexeme":"x","name":{"type":"RSymbol","location":[13,20,13,20],"content":"x","lexeme":"x","info":{"fullRange":[13,20,13,20],"adToks":[],"id":42,"parent":44,"role":"arg-n","index":0,"nest":0,"file":"/tmp/tmp-1379899-0243Oc2HjoxU-.R"}},"value":{"type":"RSymbol","location":[13,24,13,24],"content":"x","lexeme":"x","info":{"fullRange":[13,24,13,24],"adToks":[],"id":43,"parent":44,"role":"arg-v","index":1,"nest":0,"file":"/tmp/tmp-1379899-0243Oc2HjoxU-.R"}},"info":{"fullRange":[13,20,13,20],"adToks":[],"id":44,"parent":48,"nest":0,"file":"/tmp/tmp-1379899-0243Oc2HjoxU-.R","index":1,"role":"call-arg"}},{"type":"RArgument","location":[13,27,13,27],"lexeme":"y","name":{"type":"RSymbol","location":[13,27,13,27],"content":"y","lexeme":"y","info":{"fullRange":[13,27,13,27],"adToks":[],"id":45,"parent":47,"role":"arg-n","index":0,"nest":0,"file":"/tmp/tmp-1379899-0243Oc2HjoxU-.R"}},"value":{"type":"RSymbol","location":[13,31,13,31],"content":"y","lexeme":"y","info":{"fullRange":[13,31,13,31],"adToks":[],"id":46,"parent":47,"role":"arg-v","index":1,"nest":0,"file":"/tmp/tmp-1379899-0243Oc2HjoxU-.R"}},"info":{"fullRange":[13,27,13,27],"adToks":[],"id":47,"parent":48,"nest":0,"file":"/tmp/tmp-1379899-0243Oc2HjoxU-.R","index":2,"role":"call-arg"}}],"info":{"fullRange":[13,16,13,32],"adToks":[],"id":48,"parent":49,"nest":0,"file":"/tmp/tmp-1379899-0243Oc2HjoxU-.R","index":0,"role":"arg-v"}},"info":{"fullRange":[13,16,13,32],"adToks":[],"id":49,"parent":50,"nest":0,"file":"/tmp/tmp-1379899-0243Oc2HjoxU-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[13,9,13,33],"adToks":[],"id":50,"parent":51,"nest":0,"file":"/tmp/tmp-1379899-0243Oc2HjoxU-.R","index":0,"role":"arg-v"}},"lexeme":"ggplot","info":{"id":51,"parent":52,"nest":0,"file":"/tmp/tmp-1379899-0243Oc2HjoxU-.R","index":2,"role":"call-arg"}}],"info":{"adToks":[],"id":52,"parent":55,"nest":0,"file":"/tmp/tmp-1379899-0243Oc2HjoxU-.R","role":"bin-l"}},"rhs":{"type":"RFunctionCall","named":true,"location":[14,9,14,18],"lexeme":"geom_point","functionName":{"type":"RSymbol","location":[14,9,14,18],"content":"geom_point","lexeme":"geom_point","info":{"fullRange":[14,9,14,20],"adToks":[],"id":53,"parent":54,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-1379899-0243Oc2HjoxU-.R"}},"arguments":[],"info":{"fullRange":[14,9,14,20],"adToks":[],"id":54,"parent":55,"nest":0,"file":"/tmp/tmp-1379899-0243Oc2HjoxU-.R","index":1,"role":"bin-r"}},"operator":"+","lexeme":"+","info":{"fullRange":[12,1,14,20],"adToks":[],"id":55,"parent":90,"nest":0,"file":"/tmp/tmp-1379899-0243Oc2HjoxU-.R","index":7,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[16,1,16,4],"lexeme":"plot","functionName":{"type":"RSymbol","location":[16,1,16,4],"content":"plot","lexeme":"plot","info":{"fullRange":[16,1,16,22],"adToks":[],"id":56,"parent":67,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-1379899-0243Oc2HjoxU-.R"}},"arguments":[{"type":"RArgument","location":[16,6,16,12],"lexeme":"data2$x","value":{"type":"RAccess","location":[16,11,16,11],"lexeme":"$","accessed":{"t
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
