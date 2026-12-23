_<span title="an overview of flowR's interface">Generated</span> from '[wiki-interface.ts](https://github.com/flowr-analysis/flowr/tree/main/src/documentation/wiki-interface.ts "src/documentation/wiki-interface.ts")' on 2026-12-23, 08:42:47 UTC (v2.17.23, R v4.6.2), do not edit directly._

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
Query: linter (11 ms)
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
{"type":"response-file-analysis","format":"json","id":"1","results":{"parse":{"files":[{"parsed":"[1,1,1,6,7,0,\"expr\",false,\"x <- 1\"],[1,1,1,1,1,3,\"SYMBOL\",true,\"x\"],[1,1,1,1,3,7,\"expr\",false,\"x\"],[1,3,1,4,2,7,\"LEFT_ASSIGN\",true,\"<-\"],[1,6,1,6,4,5,\"NUM_CONST\",true,\"1\"],[1,6,1,6,5,7,\"expr\",false,\"1\"],[2,1,2,5,16,0,\"expr\",false,\"x + 1\"],[2,1,2,1,10,12,\"SYMBOL\",true,\"x\"],[2,1,2,1,12,16,\"expr\",false,\"x\"],[2,3,2,3,11,16,\"'+'\",true,\"+\"],[2,5,2,5,13,14,\"NUM_CONST\",true,\"1\"],[2,5,2,5,14,16,\"expr\",false,\"1\"]","filePath":"/tmp/tmp-4194121-Pwy9ss4IlCD3-.R"}],".meta":{}},"normalize":{"ast":{"type":"RProject","files":[{"root":{"type":"RExpressionList","children":[{"type":"RBinaryOp","location":[1,3,1,4],"lhs":{"type":"RSymbol","location":[1,1,1,1],"content":"x","lexeme":"x","info":{"fullRange":[1,1,1,1],"adToks":[],"id":0,"parent":2,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-4194121-Pwy9ss4IlCD3-.R"}},"rhs":{"location":[1,6,1,6],"lexeme":"1","info":{"fullRange":[1,6,1,6],"adToks":[],"id":1,"parent":2,"role":"bin-r","index":1,"nest":0,"file":"/tmp/tmp-4194121-Pwy9ss4IlCD3-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,1,1,6],"adToks":[],"id":2,"parent":6,"nest":0,"file":"/tmp/tmp-4194121-Pwy9ss4IlCD3-.R","index":0,"role":"el-c"}},{"type":"RBinaryOp","location":[2,3,2,3],"lhs":{"type":"RSymbol","location":[2,1,2,1],"content":"x","lexeme":"x","info":{"fullRange":[2,1,2,1],"adToks":[],"id":3,"parent":5,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-4194121-Pwy9ss4IlCD3-.R"}},"rhs":{"location":[2,5,2,5],"lexeme":"1","info":{"fullRange":[2,5,2,5],"adToks":[],"id":4,"parent":5,"role":"bin-r","index":1,"nest":0,"file":"/tmp/tmp-4194121-Pwy9ss4IlCD3-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"operator":"+","lexeme":"+","info":{"fullRange":[2,1,2,5],"adToks":[],"id":5,"parent":6,"nest":0,"file":"/tmp/tmp-4194121-Pwy9ss4IlCD3-.R","index":1,"role":"el-c"}}],"info":{"adToks":[],"id":6,"nest":0,"file":"/tmp/tmp-4194121-Pwy9ss4IlCD3-.R","role":"root","index":0}},"filePath":"/tmp/tmp-4194121-Pwy9ss4IlCD3-.R"}],"info":{"id":7}},".meta":{}},"dataflow":{"unknownReferences":[],"in":[{"nodeId":2,"name":"<-","type":2},{"nodeId":5,"name":"+","type":2}],"out":[{"nodeId":0,"name":"x","type":4,"definedAt":2,"value":[1]}],"environment":{"level":0,"current":{"id":1613,"parent":"<BuiltInEnvironment>","memory":[["x",[{"nodeId":0,"name":"x","type":4,"definedAt":2,"value":[1]}]],["#sink:output",[{"nodeId":5,"name":"#sink:output","type":4,"definedAt":5,"cds":[]}]]],"globalEnv":true}},"graph":{"rootVertices":[1,0,2,3,4,5],"vertexInformation":[[1,{"tag":"value","id":1}],[0,{"tag":"vdef","id":0,"source":[1]}],[2,{"tag":"fcall","id":2,"name":"<-","onlyBuiltin":true,"args":[{"nodeId":0,"type":32},{"nodeId":1,"type":32}],"origin":["builtin:assign"]}],[3,{"tag":"use","id":3}],[4,{"tag":"value","id":4}],[5,{"tag":"fcall","id":5,"name":"+","onlyBuiltin":true,"args":[{"nodeId":3,"type":32},{"nodeId":4,"type":32}],"origin":["builtin:d"]}]],"edgeInformation":[[2,[[1,{"types":65}],[0,{"types":72}],["built-in:<-",{"types":5}],[3,{"types":4096}]]],[1,[[0,{"types":4096}]]],[0,[[2,{"types":4098}],[1,{"types":2}]]],[5,[[3,{"types":65}],[4,{"types":65}],["built-in:+",{"types":5}]]],[3,[[0,{"types":1}],[4,{"types":4096}]]],[4,[[5,{"types":4096}]]]],"_unknownSideEffects":[],"_ambientAccess":[[5,{"reads":["#options","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}]]},"entryPoint":2,"cfgEntry":1,"exitPoints":[{"type":0,"nodeId":5}],"hooks":[],".meta":{}}}}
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
{"type":"response-file-analysis","format":"json","id":"1","cfg":{"graph":{"roots":[0,1,2,6,5,7,8,12,11,13,14,15,16,17,18,19,23,25,27,29,30,31],"vtxInfos":[[0,[2,0]],[1,[2,1]],[2,[2,2]],[6,[2,6]],[5,[2,5]],[7,[1,7]],[8,[2,8]],[12,[2,12]],[11,[2,11]],[13,[1,13]],[14,[2,14]],[15,[1,15]],[16,[2,16]],[17,[2,17]],[18,[2,18]],[19,[2,19]],[23,[2,23]],[25,[1,25]],[27,[2,27]],[29,[1,29]],[30,[2,30]],[31,[1,31]]],"bbChildren":[],"edgeInfos":[[2,[[6,{"id":15,"when":true}],[12,{"id":15,"when":false}]]],[0,[[1,0]]],[1,[[2,0]]],[7,[[8,0]]],[6,[[5,0]]],[5,[[7,0]]],[8,[[15,0]]],[15,[[17,0]]],[13,[[14,0]]],[12,[[11,0]]],[11,[[13,0]]],[14,[[15,0]]],[19,[[16,0]]],[18,[[19,0]]],[17,[[18,0]]],[25,[[27,0]]],[23,[[25,0]]],[29,[[30,0]]],[27,[[29,0]]],[30,[[16,0]]],[16,[[31,{"id":31,"when":false}],[23,{"id":31,"when":true}]]]],"mayHaveBasicBlocks":false},"entryPoints":[0],"exitPoints":[31],"returns":[],"breaks":[],"nexts":[]},"results":{"parse":{"files":[{"parsed":"[1,1,1,42,38,0,\"expr\",false,\"if(unknown > 0) { x <- 2 } else { x <- 5 }\"],[1,1,1,2,1,38,\"IF\",true,\"if\"],[1,3,1,3,2,38,\"'('\",true,\"(\"],[1,4,1,14,9,38,\"expr\",false,\"unknown > 0\"],[1,4,1,10,3,5,\"SYMBOL\",true,\"unknown\"],[1,4,1,10,5,9,\"expr\",false,\"unknown\"],[1,12,1,12,4,9,\"GT\",true,\">\"],[1,14,1,14,6,7,\"NUM_CONST\",true,\"0\"],[1,14,1,14,7,9,\"expr\",false,\"0\"],[1,15,1,15,8,38,\"')'\",true,\")\"],[1,17,1,26,22,38,\"expr\",false,\"{ x <- 2 }\"],[1,17,1,17,12,22,\"'{'\",true,\"{\"],[1,19,1,24,19,22,\"expr\",false,\"x <- 2\"],[1,19,1,19,13,15,\"SYMBOL\",true,\"x\"],[1,19,1,19,15,19,\"expr\",false,\"x\"],[1,21,1,22,14,19,\"LEFT_ASSIGN\",true,\"<-\"],[1,24,1,24,16,17,\"NUM_CONST\",true,\"2\"],[1,24,1,24,17,19,\"expr\",false,\"2\"],[1,26,1,26,18,22,\"'}'\",true,\"}\"],[1,28,1,31,23,38,\"ELSE\",true,\"else\"],[1,33,1,42,35,38,\"expr\",false,\"{ x <- 5 }\"],[1,33,1,33,25,35,\"'{'\",true,\"{\"],[1,35,1,40,32,35,\"expr\",false,\"x <- 5\"],[1,35,1,35,26,28,\"SYMBOL\",true,\"x\"],[1,35,1,35,28,32,\"expr\",false,\"x\"],[1,37,1,38,27,32,\"LEFT_ASSIGN\",true,\"<-\"],[1,40,1,40,29,30,\"NUM_CONST\",true,\"5\"],[1,40,1,40,30,32,\"expr\",false,\"5\"],[1,42,1,42,31,35,\"'}'\",true,\"}\"],[2,1,2,36,84,0,\"expr\",false,\"for(i in 1:x) { print(x); print(i) }\"],[2,1,2,3,41,84,\"FOR\",true,\"for\"],[2,4,2,13,53,84,\"forcond\",false,\"(i in 1:x)\"],[2,4,2,4,42,53,\"'('\",true,\"(\"],[2,5,2,5,43,53,\"SYMBOL\",true,\"i\"],[2,7,2,8,44,53,\"IN\",true,\"in\"],[2,10,2,12,51,53,\"expr\",false,\"1:x\"],[2,10,2,10,45,46,\"NUM_CONST\",true,\"1\"],[2,10,2,10,46,51,\"expr\",false,\"1\"],[2,11,2,11,47,51,\"':'\",true,\":\"],[2,12,2,12,48,50,\"SYMBOL\",true,\"x\"],[2,12,2,12,50,51,\"expr\",false,\"x\"],[2,13,2,13,49,53,\"')'\",true,\")\"],[2,15,2,36,81,84,\"expr\",false,\"{ print(x); print(i) }\"],[2,15,2,15,54,81,\"'{'\",true,\"{\"],[2,17,2,24,64,81,\"expr\",false,\"print(x)\"],[2,17,2,21,55,57,\"SYMBOL_FUNCTION_CALL\",true,\"print\"],[2,17,2,21,57,64,\"expr\",false,\"print\"],[2,22,2,22,56,64,\"'('\",true,\"(\"],[2,23,2,23,58,60,\"SYMBOL\",true,\"x\"],[2,23,2,23,60,64,\"expr\",false,\"x\"],[2,24,2,24,59,64,\"')'\",true,\")\"],[2,25,2,25,65,81,\"';'\",true,\";\"],[2,27,2,34,77,81,\"expr\",false,\"print(i)\"],[2,27,2,31,68,70,\"SYMBOL_FUNCTION_CALL\",true,\"print\"],[2,27,2,31,70,77,\"expr\",false,\"print\"],[2,32,2,32,69,77,\"'('\",true,\"(\"],[2,33,2,33,71,73,\"SYMBOL\",true,\"i\"],[2,33,2,33,73,77,\"expr\",false,\"i\"],[2,34,2,34,72,77,\"')'\",true,\")\"],[2,36,2,36,78,81,\"'}'\",true,\"}\"]","filePath":"/tmp/tmp-4194121-C0Dj0bmD0IyK-.R"}],".meta":{}},"normalize":{"ast":{"type":"RProject","files":[{"root":{"type":"RExpressionList","children":[{"type":"RIfThenElse","condition":{"type":"RBinaryOp","location":[1,12,1,12],"lhs":{"type":"RSymbol","location":[1,4,1,10],"content":"unknown","lexeme":"unknown","info":{"fullRange":[1,4,1,10],"adToks":[],"id":0,"parent":2,"role":"bin-l","index":0,"nest":1,"file":"/tmp/tmp-4194121-C0Dj0bmD0IyK-.R"}},"rhs":{"location":[1,14,1,14],"lexeme":"0","info":{"fullRange":[1,14,1,14],"adToks":[],"id":1,"parent":2,"role":"bin-r","index":1,"nest":1,"file":"/tmp/tmp-4194121-C0Dj0bmD0IyK-.R"},"type":"RNumber","content":{"num":0,"complexNumber":false,"markedAsInt":false}},"operator":">","lexeme":">","info":{"fullRange":[1,4,1,14],"adToks":[],"id":2,"parent":15,"nest":1,"file":"/tmp/tmp-4194121-C0Dj0bmD0IyK-.R","role":"if-c"}},"then":{"type":"RExpressionList","children":[{"type":"RBinaryOp","location":[1,21,1,22],"lhs":{"type":"RSymbol","location":[1,19,1,19],"content":"x","lexeme":"x","info":{"fullRange":[1,19,1,19],"adToks":[],"id":5,"parent":7,"role":"bin-l","index":0,"nest":1,"file":"/tmp/tmp-4194121-C0Dj0bmD0IyK-.R"}},"rhs":{"location":[1,24,1,24],"lexeme":"2","info":{"fullRange":[1,24,1,24],"adToks":[],"id":6,"parent":7,"role":"bin-r","index":1,"nest":1,"file":"/tmp/tmp-4194121-C0Dj0bmD0IyK-.R"},"type":"RNumber","content":{"num":2,"complexNumber":false,"markedAsInt":false}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,19,1,24],"adToks":[],"id":7,"parent":8,"nest":1,"file":"/tmp/tmp-4194121-C0Dj0bmD0IyK-.R","index":0,"role":"el-c"}}],"grouping":[{"type":"RSymbol","location":[1,17,1,17],"content":"{","lexeme":"{","info":{"fullRange":[1,17,1,26],"adToks":[],"id":3,"parent":8,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-4194121-C0Dj0bmD0IyK-.R"}},{"type":"RSymbol","location":[1,26,1,26],"content":"}","lexeme":"}","info":{"fullRange":[1,17,1,26],"adToks":[],"id":4,"parent":8,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-4194121-C0Dj0bmD0IyK-.R"}}],"info":{"adToks":[],"id":8,"parent":15,"nest":1,"file":"/tmp/tmp-4194121-C0Dj0bmD0IyK-.R","index":1,"role":"if-then"}},"location":[1,1,1,2],"lexeme":"if","info":{"fullRange":[1,1,1,42],"adToks":[],"id":15,"parent":32,"nest":1,"file":"/tmp/tmp-4194121-C0Dj0bmD0IyK-.R","index":0,"role":"el-c"},"otherwise":{"type":"RExpressionList","children":[{"type":"RBinaryOp","location":[1,37,1,38],"lhs":{"type":"RSymbol","location":[1,35,1,35],"content":"x","lexeme":"x","info":{"fullRange":[1,35,1,35],"adToks":[],"id":11,"parent":13,"role":"bin-l","index":0,"nest":1,"file":"/tmp/tmp-4194121-C0Dj0bmD0IyK-.R"}},"rhs":{"location":[1,40,1,40],"lexeme":"5","info":{"fullRange":[1,40,1,40],"adToks":[],"id":12,"parent":13,"role":"bin-r","index":1,"nest":1,"file":"/tmp/tmp-4194121-C0Dj0bmD0IyK-.R"},"type":"RNumber","content":{"num":5,"complexNumber":false,"markedAsInt":false}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,35,1,40],"adToks":[],"id":13,"parent":14,"nest":1,"file":"/tmp/tmp-4194121-C0Dj0bmD0IyK-.R","index":0,"role":"el-c"}}],"grouping":[{"type":"RSymbol","location":[1,33,1,33],"content":"{","lexeme":"{","info":{"fullRange":[1,33,1,42],"adToks":[],"id":9,"parent":14,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-4194121-C0Dj0bmD0IyK-.R"}},{"type":"RSymbol","location":[1,42,1,42],"content":"}","lexeme":"}","info":{"fullRange":[1,33,1,42],"adToks":[],"id":10,"parent":14,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-4194121-C0Dj0bmD0IyK-.R"}}],"info":{"adToks":[],"id":14,"parent":15,"nest":1,"file":"/tmp/tmp-4194121-C0Dj0bmD0IyK-.R","index":2,"role":"if-other"}}},{"type":"RForLoop","variable":{"type":"RSymbol","location":[2,5,2,5],"content":"i","lexeme":"i","info":{"adToks":[],"id":16,"parent":31,"role":"for-var","index":0,"nest":1,"file":"/tmp/tmp-4194121-C0Dj0bmD0IyK-.R"}},"vector":{"type":"RBinaryOp","location":[2,11,2,11],"lhs":{"location":[2,10,2,10],"lexeme":"1","info":{"fullRange":[2,10,2,10],"adToks":[],"id":17,"parent":19,"role":"bin-l","index":0,"nest":1,"file":"/tmp/tmp-4194121-C0Dj0bmD0IyK-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"rhs":{"type":"RSymbol","location":[2,12,2,12],"content":"x","lexeme":"x","info":{"fullRange":[2,12,2,12],"adToks":[],"id":18,"parent":19,"role":"bin-r","index":1,"nest":1,"file":"/tmp/tmp-4194121-C0Dj0bmD0IyK-.R"}},"operator":":","lexeme":":","info":{"fullRange":[2,10,2,12],"adToks":[],"id":19,"parent":31,"nest":1,"file":"/tmp/tmp-4194121-C0Dj0bmD0IyK-.R","index":1,"role":"for-vec"}},"body":{"type":"RExpressionList","children":[{"type":"RFunctionCall","named":true,"location":[2,17,2,21],"lexeme":"print","functionName":{"type":"RSymbol","location":[2,17,2,21],"content":"print","lexeme":"print","info":{"fullRange":[2,17,2,24],"adToks":[],"id":22,"parent":25,"role":"call-name","index":0,"nest":1,"file":"/tmp/tmp-4194121-C0Dj0bmD0IyK-.R"}},"arguments":[{"type":"RArgument","location":[2,23,2,23],"lexeme":"x","value":{"type":"RSymbol","location":[2,23,2,23],"content":"x","lexeme":"x","info":{"fullRange":[2,23,2,23],"adToks":[],"id":23,"parent":24,"role":"arg-v","index":0,"nest":1,"file":"/tmp/tmp-4194121-C0Dj0bmD0IyK-.R"}},"info":{"fullRange":[2,23,2,23],"adToks":[],"id":24,"parent":25,"nest":1,"file":"/tmp/tmp-4194121-C0Dj0bmD0IyK-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[2,17,2,24],"adToks":[],"id":25,"parent":30,"nest":1,"file":"/tmp/tmp-4194121-C0Dj0bmD0IyK-.R","index":0,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[2,27,2,31],"lexeme":"print","functionName":{"type":"RSymbol","location":[2,27,2,31],"content":"print","lexeme":"print","info":{"fullRange":[2,27,2,34],"adToks":[],"id":26,"parent":29,"role":"call-name","index":0,"nest":1,"file":"/tmp/tmp-4194121-C0Dj0bmD0IyK-.R"}},"arguments":[{"type":"RArgument","location":[2,33,2,33],"lexeme":"i","value":{"type":"RSymbol","location":[2,33,2,33],"content":"i","lexeme":"i","info":{"fullRange":[2,33,2,33],"adToks":[],"id":27,"parent":28,"role":"arg-v","index":0,"nest":1,"file":"/tmp/tmp-4194121-C0Dj0bmD0IyK-.R"}},"info":{"fullRange":[2,33,2,33],"adToks":[],"id":28,"parent":29,"nest":1,"file":"/tmp/tmp-4194121-C0Dj0bmD0IyK-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[2,27,2,34],"adToks":[],"id":29,"parent":30,"nest":1,"file":"/tmp/tmp-4194121-C0Dj0bmD0IyK-.R","index":1,"role":"el-c"}}],"grouping":[{"type":"RSymbol","location":[2,15,2,15],"content":"{","lexeme":"{","info":{"fullRange":[2,15,2,36],"adToks":[],"id":20,"parent":30,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-4194121-C0Dj0bmD0IyK-.R"}},{"type":"RSymbol","location":[2,36,2,36],"content":"}","lexeme":"}","info":{"fullRange":[2,15,2,36],"adToks":[],"id":21,"parent":30,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-4194121-C0Dj0bmD0IyK-.R"}}],"info":{"adToks":[],"id":30,"parent":31,"nest":1,"file":"/tmp/tmp-4194121-C0Dj0bmD0IyK-.R","index":2,"role":"for-b"}},"lexeme":"for","info":{"fullRange":[2,1,2,36],"adToks":[],"id":31,"parent":32,"nest":1,"file":"/tmp/tmp-4194121-C0Dj0bmD0IyK-.R","index":1,"role":"el-c"},"location":[2,1,2,3]}],"info":{"adToks":[],"id":32,"nest":0,"file":"/tmp/tmp-4194121-C0Dj0bmD0IyK-.R","role":"root","index":0}},"filePath":"/tmp/tmp-4194121-C0Dj0bmD0IyK-.R"}],"info":{"id":33}},".meta":{}},"dataflow":{"unknownReferences":[],"in":[{"nodeId":15,"name":"if","type":2},{"nodeId":0,"name":"unknown","type":1024},{"nodeId":2,"name":">","type":2},{"nodeId":7,"name":"<-","cds":[{"id":15,"when":true}],"type":2},{"nodeId":13,"name":"<-","cds":[{"id":15,"when":false}],"type":2},{"nodeId":8,"name":"{","cds":[{"id":15,"when":true}],"type":2},{"nodeId":14,"name":"{","cds":[{"id":15,"when":false}],"type":2},{"nodeId":31,"name":"for","type":2},{"nodeId":19,"name":":","type":2},{"nodeId":25,"name":"print","type":2},{"nodeId":29,"name":"print","type":2}],"out":[{"nodeId":5,"name":"x","type":4,"definedAt":7,"cds":[{"id":15,"when":true}],"value":[6]},{"nodeId":11,"name":"x","type":4,"definedAt":13,"cds":[{"id":15,"when":false}],"value":[12]},{"nodeId":16,"name":"i","type":1}],"environment":{"level":0,"current":{"id":1643,"parent":"<BuiltInEnvironment>","memory":[["x",[{"nodeId":5,"name":"x","type":4,"definedAt":7,"cds":[{"id":15,"when":true}],"value":[6]},{"nodeId":11,"name":"x","type":4,"definedAt":13,"cds":[{"id":15,"when":false}],"value":[12]}]],["#sink:output",[{"nodeId":15,"name":"#sink:output","type":4,"definedAt":15,"cds":[]},{"nodeId":25,"name":"#sink:output","type":4,"definedAt":25,"cds":[]},{"nodeId":29,"name":"#sink:output","type":4,"definedAt":29,"cds":[]}]],["i",[{"nodeId":16,"name":"i","type":1,"definedAt":31,"value":[19],"iterated":true}]]],"globalEnv":true}},"graph":{"rootVertices":[0,1,2,6,5,7,8,12,11,13,14,15,16,17,18,19,23,25,27,29,30,31],"vertexInformation":[[0,{"tag":"use","id":0}],[1,{"tag":"value","id":1}],[2,{"tag":"fcall","id":2,"name":">","onlyBuiltin":true,"args":[{"nodeId":0,"type":32},{"nodeId":1,"type":32}],"origin":["builtin:d"]}],[6,{"tag":"value","id":6}],[5,{"tag":"vdef","id":5,"cds":[{"id":15,"when":true}],"source":[6]}],[7,{"tag":"fcall","id":7,"name":"<-","onlyBuiltin":true,"cds":[{"id":15,"when":true}],"args":[{"nodeId":5,"type":32},{"nodeId":6,"type":32}],"origin":["builtin:assign"]}],[8,{"tag":"fcall","id":8,"name":"{","onlyBuiltin":true,"cds":[{"id":15,"when":true}],"args":[{"nodeId":7,"type":32}],"origin":["builtin:el"]}],[12,{"tag":"value","id":12}],[11,{"tag":"vdef","id":11,"cds":[{"id":15,"when":false}],"source":[12]}],[13,{"tag":"fcall","id":13,"name":"<-","onlyBuiltin":true,"cds":[{"id":15,"when":false}],"args":[{"nodeId":11,"type":32},{"nodeId":12,"type":32}],"origin":["builtin:assign"]}],[14,{"tag":"fcall","id":14,"name":"{","onlyBuiltin":true,"cds":[{"id":15,"when":false}],"args":[{"nodeId":13,"type":32}],"origin":["builtin:el"]}],[15,{"tag":"fcall","id":15,"name":"if","onlyBuiltin":true,"args":[{"nodeId":2,"type":32},{"nodeId":8,"type":32},{"nodeId":14,"type":32}],"origin":["builtin:ite"]}],[16,{"tag":"vdef","id":16,"source":[19]}],[17,{"tag":"value","id":17}],[18,{"tag":"use","id":18}],[19,{"tag":"fcall","id":19,"name":":","onlyBuiltin":true,"args":[{"nodeId":17,"type":32},{"nodeId":18,"type":32}],"origin":["builtin:d"]}],[23,{"tag":"use","id":23,"cds":[{"id":31,"when":true}]}],[25,{"tag":"fcall","id":25,"name":"print","onlyBuiltin":true,"cds":[{"id":31,"when":true}],"args":[{"nodeId":23,"type":32}],"origin":["builtin:d"]}],[27,{"tag":"use","id":27,"cds":[{"id":31,"when":true}]}],[29,{"tag":"fcall","id":29,"name":"print","onlyBuiltin":true,"cds":[{"id":31,"when":true}],"args":[{"nodeId":27,"type":32}],"origin":["builtin:d"]}],[30,{"tag":"fcall","id":30,"name":"{","onlyBuiltin":true,"cds":[{"id":31,"when":true}],"args":[{"nodeId":25,"type":32},{"nodeId":29,"type":32}],"origin":["builtin:el"]}],[31,{"tag":"fcall","id":31,"name":"for","onlyBuiltin":true,"args":[{"nodeId":16,"type":32},{"nodeId":19,"type":32},{"nodeId":30,"type":32}],"origin":["builtin:fl"]}]],"edgeInformation":[[2,[[0,{"types":65}],[1,{"types":65}],[6,{"types":8192,"cd":{"id":15,"when":true}}],[12,{"types":8192,"cd":{"id":15,"when":false}}],["built-in:>",{"types":5}]]],[0,[[1,{"types":4096}]]],[1,[[2,{"types":4096}]]],[7,[[6,{"types":65}],[5,{"types":72}],["built-in:<-",{"types":5}],[8,{"types":4096}]]],[6,[[5,{"types":4096}]]],[5,[[7,{"types":4098}],[6,{"types":2}]]],[8,[[7,{"types":72}],["built-in:{",{"types":5}],[15,{"types":4096}]]],[15,[[8,{"types":72}],[14,{"types":72}],[2,{"types":65}],["built-in:if",{"types":5}],[17,{"types":4096}]]],[13,[[12,{"types":65}],[11,{"types":72}],["built-in:<-",{"types":5}],[14,{"types":4096}]]],[12,[[11,{"types":4096}]]],[11,[[13,{"types":4098}],[12,{"types":2}]]],[14,[[13,{"types":72}],["built-in:{",{"types":5}],[15,{"types":4096}]]],[19,[[17,{"types":65}],[18,{"types":65}],[16,{"types":4096}],["built-in::",{"types":5}]]],[18,[[5,{"types":1}],[11,{"types":1}],[19,{"types":4096}]]],[17,[[18,{"types":4096}]]],[25,[[23,{"types":73}],["built-in:print",{"types":5}],[27,{"types":4096}]]],[23,[[5,{"types":1}],[11,{"types":1}],[25,{"types":4096}]]],[29,[[27,{"types":73}],["built-in:print",{"types":5}],[30,{"types":4096}]]],[27,[[16,{"types":1}],[29,{"types":4096}]]],[30,[[25,{"types":64}],[29,{"types":72}],["built-in:{",{"types":5}],[16,{"types":4096}]]],[16,[[19,{"types":2}],[31,{"types":8194,"cd":{"id":31,"when":false}}],[23,{"types":8192,"cd":{"id":31,"when":true}}]]],[31,[[16,{"types":64}],[19,{"types":65}],[30,{"types":320}],["built-in:for",{"types":5}]]]],"_unknownSideEffects":[],"_ambientAccess":[[15,{"reads":["#options","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}],[25,{"reads":["#option:digits","#option:width","#option:max.print","#option:digits.secs","#option:useFancyQuotes","#option:scipen","#option:OutDec","#option:*","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}],[29,{"reads":["#options","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}]]},"entryPoint":15,"cfgEntry":0,"exitPoints":[{"type":0,"nodeId":31}],"hooks":[],".meta":{}}}}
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
{"type":"response-file-analysis","format":"compact","id":"1","cfg":"ᯡ࡙䂼ࢀܠ墠⹰ₛ⨢灓䤦栱䀭&℡ᤨ೨‶™堥樲Wؠ㰤䠧〬檧ᅎŢ尵礻ᬅᜲ╌⋈夥峴獊嗳䧊彬⢳ʰfጡ䊐Ōlဢ䲙獑җ㘱瞠傱▊祵ᄨ咸䕍ᖳ䮦嗵㢔ᤉ㛎άᜀג䀢㰠ተ噧0䨫րٔᓺ僪ö⅞ᐭ䬱怫熆㢀⃒*呋བ༲⻱拐挗笧䉬ᙇؠᗢϧ玑ᥙℋ⹌ṧܴ眱䋴  ","results":"ᯡࠣ䄬Ԁ朥ᢠ⹰ڀ■㚑䤦檲ⲐŒ≎ĸó⻀ᬵǸ吠拀ຨ㠠禥Ꮚᐰᨀ㢦瀠‣怫₱⧠ᝪ劭᫺⨡䲂ƴŔƄ¤ȄȠ峀˙憮牲凃㮓✾㸢䉧溔㤦⫋㗈L⨠ጳ౬怪ဣࠠ吡稠䄽ຠበเβ嫹籡㉮唦㴵᱀૦ᗨˈ඲â፼仂⃎晀吮㥳䰚呕睎⽟аⱊᔁ甥⏈兕ਦᬧ䲛敔Ⲱͳ敫玱畖Դ㎿Ⲏ㔊瀍吮❔ٕ垤柺㹃㻲䒦椾†犍倅㦩嬻䛈声←厯⩔ⵖ䏁᭸崹䰸㥍憅䱩玭፿ᯄ偬ₔଠH₶\"晠ȉᘠ᛬φᥒ⡢䀢㣹ࢥ͆ሂᭅ䕰怠畓Ế搠ᰠ㶬䀣倠䩀7況ƅ穼ঀ䂰偅䚧勰=䀮㉢䉪勊䄢൲吾丱倠អಡ@ᡅ䏉ŌG䰢璡狲⨥ᐠ嚐8樊婩氾ਡۅ例小竨禌♖悀㐴墋ᣰཱᄼ卐戴ܤᰃ潿倿䪬⎔Љᣠ≦Ո䙉峵㢦Ӵ僊冤劐ᔍ㺹條穠҅ᒀ涮毗一⸺ᕱงᙪ神ᇖ㱘Ͷ⎐䓃┥ᖚ⠻̡䏪ဳ◺僙⪨ᢨ䥪गյ僄∭䜣⁍撡∰ȹげՙഹݙⵃⱠ硄ယඌ಻罸歨᥆⦦央◨神⁉ձ⹋╙⣈ⵋ┣ݏ⻺㭝ⓚ笪佢ݝ悚ူţལ⪛佫涚澃⾙ᤞ䔘得樛㽿浠ª梋ጰᘤͨᢈ摈ק惃梣┄ᑹ缸榠Ά▤奖⧨亜ῪԱ♊┹⃋ᕋ⪹歼䎃❘ۅⶕ杅÷⢊峄േ坦▣㠷ᜅ哤ଓ氰ྉ⁗扢券঱擄Դ⢰Ջ絈Ū浒ୂ瞎࿘Μ嬧㣓欈⽋掙澅滀䓋ⴚ弯枢─ᖊ࠿უⴴᢧ甐ụೃᎥ䴎⯪Ⳃᎆ䤛ᩴ㓾娦朠朠〹Ļᕫ⯉䞖ὺᭈ೺孋⭦᜾殡㹣䧂ފᩙ卍兛❹潙椎枠ນ䛘㜿Ꮨ໶္ི古⫞ᵶԇ宒圦噇᫾櫶ႍ̈́粺佗窰ೇℕႥ甎寅傣ᆦ᥁媅烑塧Ⲳជ䣫⨦⻰ࢗ椃優ᘶᡵ墮ᗧ维ࠬԛ潭ٱᓴ⓸ᰛ䉘㊶ဤ㣄⃈ሄ䁘ắ㒾冯傡妧燼ẅোᱦ泒ᄄ残堹䋉漇஗剎䁟Ὠ˯ᕋʾ෨姑⵸強ࡤ岷ፔ兮㌗Ꮄ⊰ැૂ噠ϟ幷姊姬䆥䏯䇞㋴ׄ¬㪱㗴瓴៶അ㶤৕つ㗩噭凭ᵇ䘖ᓔ囕帙䫏⣷䔘絎罴罏㇄㡗㏵㩕玩婯㗪ვ䡤活◣⭕羔嬻䥊⮯೐ౖৎ牭㘛ዊ䏏␙ၦື啭ⷈ厝⒊䵑煯ࠪ℠傖怣峝ඨ㓿ශ㼭㳇p㮹ⱃᲅݪ疃㘀晫籠懀䂆ㅊ嶂琱໕嚪⦟堐ᇀݓ࢕Āᅾೀᓿ攢瀯紆两纱ᅙᧂ媘ᝠ摊眒█-汀瘹㤴ᤦ⬹׀ࢄᨭ╖ဥ䂄ᓔ獢ᢌਢ擒㊠㬒楚ˈ昬᚜ჼ獪㢌ጢⱒ⫤⇃Ⴤ٤棁唔䮈㺯ƐР?䊃灂։Ѡ䨢ພ⍠䫻䥃剆₭ᄠ瑵宑ᨤὰږ咥æ䌡ॠ懽׹䡐䃡ࠡ晣痠䴾凌аㅽʀ䉂ᑊ刐♱຅䓰।ᛦ䎁倸䁧ᐠ璋偶▦烣⃩倲᳁ˡ沮䁍ᵊ抛磠థ婼䈡╅ᄸ߉ڱƨᕫ㔵厀带棂⊼睠䃊䐜ᡗ禱准ⰵ䓔亩⩐䤮㴷䄦ᒂ‰䍬⒤₸摬戠⃏ᝠ䜾A䘡煎䆪㩨ɦ䖐✴吪ƀ⪦ঐİጭ䧎㩅⴪◄䅨ݷ⌑ʷ¼⯸ম ᇪ≋Æ潚䘜瓑๨ⶴ玎犈૔ၐ壨გ敛㌺㱎ࠧ᠁⡲䕡☠Ⅻୁ㤴怬ᘑ㋁僇㛬ࠬ܌⎈⩶ીḴ⑔Ä猬堩Ӑ⥡ც⓸ሻ淒厵◑ȶ␤堲愞┱ĵ䐪ృ絠ష⬲៑ੋ祋扄⥢䂄ొᛢȸ䮣湵割ⴇⓕ燥ቺ喞ᇊ嫟⣶䪢䀾ᘡᤠ~Ꮟ⫭⸌嘹⳦䕝⪳䫝ཱུ湻垔嘡ᨿ⣔ੳੴ卫၅◖㛳洴熀㍉炨Ȕᰠ⅂兩拄㥅⻶䃀ᜢ峋㩣✥㴳㒂ᓋ僂檣㶫㖍垂煍䩮捵嵳洚周䛃m㗲⭪喲嗂嫺槕੊!傊″寛㪹㵴篑ᒥ㫧ᝊਢᵀĊᖯᐷ⍋嶆䒦矎剿⬮ೆ涡偛寓正㾗䍥ᢊ㕮加曵ᠡფ׫旂∍౶⤧ᙲᰠ䡽櫄㹲䂜啙憪ᢩᡴ恈垆抬ᑺ࿙ࡽᖥ娪◑⫭㒴㕃ᑂ庍皲⭥౷Შ媦磀䨨燗⭪卾咈ٚ⦰ٴ敌嬄宣䫙➶皿ᖅ⿓Ǭ椝ॳΙ傧㋉ݫ⇗ᖙ堖圎媽⯭ñ㤳岊՛ݩ⵶佤俶欎嬮嚕䷸ᵛ卛篑㰝㤔攖侾弌ы泅寽෴㜺皢ĳ⠗⁖⧆朸䇌漝᳻搟ፊ⃆嶰户䮉嚱墼໅丽ቒ፭尃Ӛ♛⹮ˤ⽶犺ຽⶍ㈣科㗺Տ築ຖ㝿喉ଋ⼂勳㏽䯝ฉ߆ᚲ杬⽹侱䖹䁛梳䟼紲ଛ濄壟⠗㋠ഡ䠺ྐᲣ睝Ζྲྀ檑䠥ޮ䛵僨එ䁨㔠瓟̥假㺈⚩⅌ᣦา䊽戆槻䉞古㖧⢌䙃✖᫵丆ഺ淚ᶑٗቬ㷪㭧棸柺ի䴭哻䁉⥻Ὑ禞㟂ઑ៤祏⌑瞮攏䧳師睺୉㞺䖓⚋⛎䳡琹婿༃ᭋᨶᬷ㓷㓚皌慕ᎃ仆窍׷ἃཝ᭾㢦殍ɋ☽ᔈΰ檸⨆濣⥑ܹ㕚ᮊ宁敬坸眓噽榭淡◸Ⰺ㤋㦅๬柷甋傫畸⯫毧䩜歯匚䦭竼毎美伕哆Ǩ总⹕Ψो⪰᮶篭ୢ呢灝巬ḳ桷宸帷僈䘰䯽筫㞽曜ᐚ⦗擺斬㧫侐͸羴㣦㕳旝曚㵻寮狮↎孲泘擴ῥ䃘柘㫯࠴䠌⌋猇ີ璖೥㾫湜᫃߫⊗䳇䮇皙᪼抾ۻ依濿寡ᲇ紟瞶呾憄眻㎿䇺⼇屹眆㤿↝倇ᩎ㑼⼅楿ᝩ㳫笏⿰㵧䖑⬸玿㘖堋抮᯶廕筿毊✋⎑喝㚏ᾇ庉栌⍾᙭氘匠˃䶥广㮗及㱰搶瑗䊡活∎⺓㯎ᒮ氎爔涠㷯榖✑޸Ƀؾߗ㋄㱸欖夐緜㳞昞㹓綣崡挡兔ឰ巙榮ᘓ侰Ⳉᘮ榔㉌屠๾喔埁綵揮ห埙䵃↞愑⴫㸃➆劑⛓䴨ጞᇑ綩Л惮罒☰絈პ☫箩ᕇ擞Ᏽ䧆ⶴᣆ唫㏐岘Ꮑ㺓ᗎ縒槞䒖濑Ɐ暮⬒ọΘ᪞縯揔㐿ⷎ㛕殧ⵟ⮞䎐廑嵭樦⤮厬䎀浸繗緜嗨΅㻷⁤ɂ攡碮箼ʯແ累ዒȩ挺ᯗ₆˹┖尫㶠喒䰱䔔秞㘄ᰡ➗侭㔬፡搔ᫌ籈ằⓔᡶ籸Ꮮ㘩ᗐ㔋澁⫓澺崊惾ᐫၕ䱤᛾焬矓籢ᖎ犨䑹϶怶稬⁡䎫悡澒䖶䊇毁斨៊拧浾樓傔疊溁⦗㑦䶗涮庪炁戺ၑᲑ㡰㸁拶ᶗ㋗䈭揶ࠑᯟⷆᙱ凗㿚䵟樱⭡刿緞Ⱂ㴷䱠緊ᨡ㡵㮬⊐效瑷涺⊝檱疮ྦ∺斱橕冦Ј澱ᰩ㶱⌃楮∩ʒ㵂ᱺ㔑咋⋓潱直㑮掺ሮ䴐Ი济ᗱ嬨῞ⴎᓩޫ灦崤ᶱ抓ࡣ䱄ᗾ஖෌掉慱‪䒂抴ᯑⱯ剧቙槑䙮桾㱵዁媫ⲟᏕᓱ䆫ᱠ⦸ᗩ秱牾䶎ᄁ㌂揉ⲥ᱑ⲯ㡵糜᎞濳硾琢ᰑ助䪕峍எ⡭ၬኡ挮㢫⒂⋱኱⒪抐剦ᑁ籫摤㶸扩簩ᒙᏄᭉ太剢扠ዑ絮ຶ取៮甗汢ḍⶁ撒㡽䊍῱殮㡼㎑᳾㋀䱤勆ᰉ弓䡢劉ᡞ嵩㒋ᰭᢩ䣑㚱㎮ᑙ㙭࿙㎍᳞晭᡺綪޶玪塧⊌ᵹ幬喭㳷Ỏ❫㢞兾ᨁ瞯㩽縜ḑ䂯ᮢ㴝ጦ䁨䷆熨ሠ#殢⯰䮄೪䙊⽒̎೬╂┳Ἅ糆武ⵂ枉䣋姀㸲䦸箂❧伣沀€擬⥝犲侗曢㽒檹፣♣壳▰ⳉ暷宲宾⭞❮㭣疶䝇䒪Ⲃⶲ❖枳倃ិᔈ⑈ⳕ䪺擡㧈䀓ᨵ哌ᓒ㲓汶椎ᖮⳢஹᝓ⑼㖣ᚸ⌔㮐㇣ʰ沽柾侒ḽ㼯檜㼝磇碖Ⱌ㜇ͷ枖ㇽ↷ԍ塦㤲碃ಭء䀓䁳䓰ᔄ㰫Ҽ䳈笒䵒䋍ᓮ攆⑒汸惚䘺㣓儀惒曉弫氷ኺ朱⻒຿ኰᛀ㡣呾ᒮ秱㭫ᒴ䌊☹⳹ⱷ抿ᘮ⍲⎷狑攁㴫⪏梽Ⓖ㓭⚰⮑ᚔ㉪慾峃磮㛋害૫秜⽽⩻烏䒉ⴓ瑻澋斠ᠲ妱☠ʱۉ秎䆜枷ᣍ䕿予撆㣊旾⿣ʶ䙚皩䲒搴博ׄ䮢瞘჎㇡䪺噵ˋ⅜⥌嵄݃䥁⼈䟊㡂ᗦୂ墊᭎斂侏ᥚ⑞؟໬橶獑Ⅼ琪渷姰䚺䳢䅷仝䥳䥷থ䗴煂⣿㧄ⓚ瘛盔巶擁畭ⷒ抷椿㥊ⴋݷ哑繡च䌵忠ᦚⲺ啥೓㙓⨼峷ᩝश⽨叶拍㘗㉄更峖؉䷺柵篠旱ొ䗴ツ䘞⯰䔆៹㥼䴪婕ࣃ㥧લ䔷捔⨃ূ扷廛䷤渆爴筗痂瀂乵Ǐᗢ洦翵ૈ憒檦欘懆唶ྦ當ᇐㇲ⿪糕ᧅ唧䮊湔㵓唤潜䕆ۏ唣ⷭࠡۆ䣃ⴙ㳸⅜ᄧ⣆瓷慁䷔樼絕Ì䩎桬梛四Ȍ榯❕峂社⼚垵ເേ⹖娶טᖵ䭏㷖滖ⶖ䫔僧᫈⅏Ⲹ創৏ᵬ⺮搩绔帀氦䔛Ǆ䗇⠪瞖❘嗦ൊ䧆懋䆶࣌䬄◪▝࿚呷䣅ᵏ๲寇嫓渘泲慗嗗嗄沮將㗒䶿䶮榶罚ĩ桺憔埏উ涆厶੕敝⹀祔僘緊䭎囤䯏ㅥ櫊䂁◉㶕⦲緧◌縸楺沋ᗁᖏ⪴溔忟ᶧ⩸拶翓䘝楊瘵䇄㶆濘礗Ӛ浫䦾䗅⯆煈椡怯净↪榔歴㹏േ䬊俆寇┴感⸆䉂剁䋉൩‮勬惑፫Ɑ勹≄ᝨ㵡ʝហ㥹ٳ̌⠁磫Ⱡᳳᅰࠢ曥※⛚ৢᙹ㋤ᕨ㦫噺拊᭳㶪癶ሧဪᇨ堤爮ፙ㩺⹩狪ᥝ⏨湵⣏አ὘㹾⬁溜摆忈絑楒耇揃乷槢世囎縁烺玵㏝發澒簯寍編ᵖ悶杈㵟浖怕⭑啒濊椷䢞帀᲎吮廒⧯楪扭粓巚滪竄ෂ綰漾䃔篛̢䷡紇炌┲桦嶖᷀㷝ᡶ珅ᓕ榧䣾爅㵔禬᷾亷矐ź潪強⧗㚆ⵤ糴涣২ᬩ場モԹ溩䰶抇ᷞ汢敬ᚙ卸ᴼ婬檘畹᳎潬ៜ淀᰹珴䪙嶊澩䕭⏉Ᏽᰌ壔㣎䶈᳼䗖纏ⴼ佡漵炑㥽᱁佯柖奠媙䬗⢍淔᳾累㷜厞榁偅墐㕓㌺拸粁̽溗ዮ僨Ꭷ㝹䍔泒䍭仹巺⊏㎯滮晌事獵Ὑ甤䇊獀巉帴⯀䕙ᰉ摖ᆙ㗥ᾪ楯孉䎿ᱞ䋭႐嶹ᵡ懖᪃͆洞熔禌嗓咾䷖溒㷀ᢙ涗᷌⯋椹篔籍ଳᢁ嚷▏淓ῲ糯秌ᧇ氩䫭罎䵁ᧈ囯泇㐉案檄妙ᖘ帑姮る䭦泵䋏喛厽ࠡ佦俰欭ⴵ䎕ᗂ⮏ᶡ燯盖⯱ྵ杏纁ᶠ彖卭䎟ᰀ宼嗕→啑嵼僎᎖换庙晗㇝㴾漹耊⚆毳ᴨ翖熐ᷟ献耘⛘䯿ᵅ䯎曍欷温啍ᏉťỨ䭖ᦟ死⪞傍妛ᯔ䭵䭮劘௩ậ䱎掘䌩徥橔ઌϔ妙媎棝玐ᦵ录ᕋ崹᯽䆏ᖌ㷊帾磗㦇㬳洉喏瞆嬦幝凌ᮉ௣ᧁ分㵝寶姾䟭涝媓᭪叏೜Ƈ潒咇➚早楕渖牏歰⤆懮妋ᮗ夜䠕㞉浿寭䂵羛ጠ㵁劎侑嬰᮪殘嗆Τ㲂筍斓ᖴ㿶徔很宏岝䭭㿒᮰崲瀎㥖௕尣紿掙㵆幥乔ⶍ宿儍琼澋୶懜构䀬ण墮簼绝緂㍅搤➁䶩棣洏侙䴱᫠匏焘內ᳬ嬏कբ㣙栏ஓ㭸᯵岌滄䍕栴犍枊䕌㺡奮垈䞮忝痬傀జ㨣瞿徔寏墥䝮⮚㶲㯖緬攟᎒㲚䊾䄅ఀ㬖眔緅杷俕䢎ᄊ䶃姆禽償ଐ೹嘿䊇ࠗ檩獌ऊ᜼㽽䤽畅ᐄ㹫䞼㾛᠟汝硵̞孁㧓匽ᯊ笹峋彽崅䔯嵃澽ᖁ占夻䛽䜌寰潊仌࢜㞓溳崼朁䝀㫦嬖䚕嬰㵳吼⬏㔠以皽潑稚㼑䈖土揨㶕稔ⴓ氟⼕䌏洏ݑ᪓笽㻔珕㴻匧㞗㞣㪝嗶猂砖䡋䔮屖ᔫ㵶勼弆ྼ㧭眼䮊䟯廻沵ሟ姢㱧燅䔎ක姊洿✃༡㺪崎ᔅ寪㢛矆㮆ࠞ䮣䏌ᄃ㮕㠩礎ȉ埧㖋䪏㄁施㪅䂌笖毎㦫䃿⨓朱壃楞ݕྐ壛冹⼍垰᳝幟∓ⷢ縌漌樁᜴秡悽眕ᜢ㽫䖏䔋᠘⪇樍殀澸籉峿ዹ宗㼇奿㫗垏玛罶算䙡洮枮ވ䯐礷䨕䘁圲筹獼㚚給稕䍏䈓ᴧᪧ梟丈杶磷䫎磇䞷⠵羽ᇗᏠḫ懜昙威㲵䮕㮘ᯣ嫉溏㘎厜㷗孯渙࿶耉梼㌕濖瀝柝猕何筝癞巉➊⽥祽丗╟㵷箾扞埫ᵯ䟏儚⿁㾋峞គမ筄宜嘂漻簿榜眀䀊笻滟会㟾箇精ᰘ濭罭姝㭝㾋㮫拌清Ἵ弅算愭⸝伒ᷧ筗㰥ㄗ䟾慸ᆀ澧ụ㡏杣ᗌᣔ៧嬽ᶣ冯䷰⼻䛏ྱẩ窏沿㜝⢓⟪⽬緿盯䂲禘ᴉ޹缜筥榟ㆽ砐⏫杛紞㍇刞暙犍ᾣ媬㮪樟⋽怑嗶᝾Ⲏ㋻䠡缘䀳珞溉㮶椠晽搓ᷧ䃚縒疟僎ᓺ㨈࿂纈ݏ憠畼ḕ۩ܤ╨൹垞甛⦉䎵ƀ秓⿓㛴煐槢羂糃㍃卾⪚㠳垵㺳㤠湧⳼琔ࡔℶ総㓭䖎怘㋎寕纃㬅⟿㶌ḭˬÇ㰴໵䨡攥⹉῞帣᭽怿㧍㨬䇽ą㳏ᜯ䁚ᡐ㢁汖フᏴ䛒㒩ɗ㒤⍊䉝⑑䉦Ʋ㩮䄬䛃ቸ䂃㥈慅羭⎝॔㙑ࢤ㌳⨴椦擝Ը插េ♔Ჸ牋Ⅾ☌፤嬹᲋㤡哫Ә檲ᮭ潀ዠŁ㱼ഽ䒡牺ᬎ⁫⺴п潫ണ䠓柡愇ᰩ牏䃚ଙ׆⾹櫒ࠆ淠䙢ⴒ摋ὼ㳸瑏䠞昤∿羳癑ըᒉಢ⦓Ꮹ烣屲ੰㆾἧᇁ碑噺݀ᗯṣྐᑜ罊崥田⵾籩揄㡥䄴ڤ斿ⶢ࿴⯠形䋢ဘ㗡ᰙሾ䦣幼ޘᚯ㐝Ἢ偛烨屉ే忎ᶋ䐿௙Ṁ䒫⏨䀣渫叴㼦㷋ㅰ㸁㲸怃ᾠ䇆妡晓ཛྷ檖㷧䵬̏ᖻఎ簥堅⒞戟㮫晠䅂✪ቆ惛ᴌ་岱౦⤷墈ŀ䘯⠨儜漫䁎孞᜕̾䶱⥸ⴹ撏湟ᢷ洰絬㚮罾䣡敁ೖ兡㈚愴撏Ō䕀᎗᧍⣑⧷侕ᵢॆ䬱⌥戌₎光簊ᦝἝ✫篾㬳⍩๽偖๥游㪣戜䐦ᔰ毣ಫ毹䣤⋮຃䡁〚總䒗ᅞ䠆氨䢼嬑㱂ऐβ৫ᤎ桺伎䢃写㭪ῠ癣㞕摕Ĝ䐔ौ㕱ၨ䀯淌㸦㬌ᾐ珌ܫ᧧㾌捌ঽ䦊捤㬉㢝䅋墶᠐嗂㶨㉽䃐␁炄㚚㮺欹ಝ㆙䖥擸炢ⶭ♌№择甌㚾毦̶ל䅰䐮᪰碂ྫ⡙棧⒱ব㹱篛ЅᧃĠ䨸Ⴟโ⼃扛㣉涗૓徑ۤ䤵殹ᄬ՘ᓠ稃悬幘⣟拋ො㉺㡦氇炂ǯ䕗欘槝澮⅍夊⎝ฏ䋑䣻䬺榼⅂䓛晈甼⎨桞ࣉ⋃௬㭡槦ⶋᱨ㼓䜴᤿㓹㪖汈㬶ቸ෤┮猤眸⑷囤䐶ឤ冂䬐穔墲ⷍࣵ寑ቆⰇ㲀囊ڞ瀀珤⾭㙩䓳捻ట偱⁥紺㊜↜媯⥯ἳ↨क़㤝ⵅ༢Ⱪ¥攲⮢冐☓桤戲⦩⥏睳̮ར㊶䱇砏⊙懛᧰᪟໴࡬穜ზዸୂ㨁獇禉㊕㸮榛戴嶲౨㥇烇቟೗彉濧岹㦹䥗䔦៸倲枕櫼⣁ኇ烊⨑僄Ⓑಂ兯㣏杄亽ᾑ⹛督᷷ॐ⴩ⳤサ剨Ṛ☾ᮿ㈃䖬᥌磹厪倔⮩ፅ納⊜Ň姠ᭈ綳ⲗ㉓㔇ሡඒ⢞ῥ⼴⩻⤠┙ᄠ瑂憩畐ᓱ揱瓊⑲⇆䬅庬䦦⛏捔如ᮨ晌愗ⵔ䱔㭩ϥဆ婹儤╆ᒄ䤌♩㕓撩̤䫒⡉婄人璋暏䗵᜴矃൭燢ᙎᖦ焀⅁潇?汷⥇㯛梔罳䂒ᗺԐ厀倚㸩棅䐅厤㹸Ԁᘒ㓲殩͎㔕ቁ䱺⨹旄憻痍Ň筼ቀ絲堕し斁絺倜Ⓣ⩄⌼੠極⒟棤浳ᝯ䭅擏扩䣸兎椤Ẻ噵ᦆ暕ᅵ㐣᙭䁘ⒺᎵ䷒⠉摤琳ᱺᆓ䘣ᒤ愢⡭᧡ᆜ⍁䣯䣱᱆環埞䨆䔅ᒬ䝌⣯፜䓥㋜ൊ↹㇧㺸嚹椱㯚᤼図ࡑᏢ碾絩䱍媹㩤⢾檍ᅁ䛝 絒᫮捁泹綾ᘚ≉皅⊸䙢熘大∽ኲЪ牕⓴ብ䲽奉◇獊߈㦹⛫᳤俒૬硐妛劫侮⋩疅䂳㉽ু◇ᰰ繜㳲权嵎經䪼伉斅冻撐㇎䏳敝ᩢὩ坉梴犦ㆆ┡⥄㶰ڄ㥠昫ᲄ烒Đⵟ崑㌧䥺㘹卧炽䪇ᥱ朸Ꮤ垃篪ੁ椓玳䫶㊪櫇亱亟礻果旜倪械ᝁ唰િせ䳙恄愾窝妝①哬吲㤮൒ᓤ掶猆㎲ኦ䛦⡷ڵؐ晒ⵣ䉔璡僭০ຈ⩦㚤䙧ᆸ懽݈昩ὣ獀౉㈳࢔㏱叁ᚱ硱ᢕ䛎䍬ẃⳣ繂䣈ሹ斶࢑喁⮳ᲂ礦戎ᢗᗈ焲䨓͑ᓗ片昧吙䦄球纘㤨新倢媃䗪住㲪㋜䵞ⳉ權ἰⅣㆎ䛗榼嗲䓮煙˳㍡བ㛥䒥ጋ犙㥇暡ᔟ⮫仪僵泩ᐃੴ▞澅㮿જ椺▫ᐼ瑒⇭ⵜ拧ᵌⷘ㸥椇㞹扪奡ិ⢼喓ᬖ䓎䭦把䣚⯥·⺴㙾㥆曤၈卫䅍⃔ዌ૾䣦㜥狇灵⦎狷擂Ἄ䊃䪨步峠痵઺㍱悇Ὰ៞䕻䘸婬熪㿲ཛዢ排Ⱎㄹʶx窃憠◺᧗ٓ乌תዅ珕䧉☥伵恽熂؛᜗⾼羫㚩嵘猛੾伉⋙ᠥᎵ窄Ցᜬ圌渒捌ⓖᔑ珛䰖㷼ć創ゕ仫昿敌刃烮泊拽䪌ⶾ℅匆幰羭ㆱᗈṘ䯂弫捑攝㌩俙⋹ᗲ瞱䅶ᖮ稷ᦢ浒䎬坁㳪䩎⦖‵㢴䚾䑣稃◾Ⳙ渢爑棛㓝ਲ䩹ⵅ砄㉱ᙶ◿暌彠牋祎磛䓿挢⽥ⳅ稆煸幮ᦤ咻柌絫Ⓣ杉˩ɜ䢑㴹瞴榳㚉禝ᓘ姌宫扭䓘䋦獨ⷘ㈙祶䆼ᖟ奩┸厸炒楮偃ᒹ㉯ॅⰵ皷੶䆝兘坹ᳪ䛋Ⲫዛ⫻䨺⨑㾉Ͷ冴㕡礽◲嚊䑫懌䕲ᬈ抨Ⱊ⦞簇羹ᥴ㺚㣬填Ê䋨ⳕ櫨⯽⥹㏵䲷㵻䉸㥻ᙘᏒ珊䕌ᫎᳩ狵䶀唅⏺繽㕼ᕚ更嬢殊燋ዔ努⮺亾⤅㤧Ẻ㖀焲㩒囊叒ⳏ糗᪦琓⤆㧙⒵㴳呵㕈偲戊䩳㦬໇櫼᳎ပ❵䃷ষㅵᕡ啘吒嶂ό峃抰䉱⯙⽵޶❱抐ש唪រ砍塍瓑竱ጞ⫞㶕㚆㝴湵䕥呉ᥔ彋⮫㛒嫴䭥䬵☵汄᭼ṿ唻╾岲上ᣉӓ嫪㈿⣉⑶嗷⩺絺示櫂娘縻ཉ㓗㒲䮵⨂★⵺㹾८Հ㕺塒厌厫嫊ڧ⩵৽⽉㷴僷湱産旌嘜䉊热罅嬗欃⡵㙙╵㭲啯㕼㝷ፈ湒嫋哖᫽⭂຃⿥嚶⬸㍲㔿៲壚矫⒈⁛᪻⫹〃⽡˷ᮽ斂煃⮈坒牒⿫橔⪩᩟䪳㓥஦擱ㆌ嘋敁嘚拊㏭⧄䛆⫨淓㔕䩕斿卬甽䕮劊摻䒈盞㪰ፘ滓㤉ᬆ政⺄ථ㖎匦炻媩㫌⛀㴋⢵㌭ඵ璼浭懁㙉匼慳榌㣀瓼嫨㎫☕棶瓺ᵲⷴ啕ᐚ妺⪈旄㜋㈷ⷖ⢦他攏䮄燑䘆屶琻້㧕崌ϼ檞㏭摖箵⮑畾嚾壺䤓់槚竅᫲湫㊩畔曾偶䶺唨ᱪ渺庯໔曠͒残㣵䐅壱㍴浲㪆壝㝻Ⳉ䇈ᾛ⯦⯾吵㱖䓳宄庞㛦ⵆ妫勊敞⛙⮺澍㲍௔Ꮊ啿涯᮱军㷺㇏痚笇嫂橓㡕㿷偺䵱秂䒑尦痻磌䅇᫞ᬶ溲Ⓧᗗ㦹Ⅿ泴ᑴᏣ͢ᴨࣥ剁ౚ⛔ᦥ䕅⴦憀搼ᒬὃ㢪㱌梱禞ୖ䐱㭦憦撏冫⒒癨劃㻨㌬壮ゥଶࣙᥥ䖦呴祚憏ᆚȃȺ˫םᤝ檟ᙹ㥂櫔䱹ᕬ䵙ᓪ咮卻ӫᷓ盚ᯂ湽㙍㧕滻噿⴪㐭徚䥚澏⏉瓢᫒樣⁉୵乽据ᷜ㑍凚勻ʈ䳌国ઍ泋㨽煵᷻⭴嘕㗛壶画圈仍໡婑櫛♍᭔ϵ൮䵃咧塮栋擏߂廐篻氣⟅㤔㓱ൽ㴬瓇呶獛䮉⩕㛉䩖歏⴬⸘౳玍㖛㟶傖嘺៉懄皨㩺漗㟥矆筵ᯙ攠盇ᴢ窒㝈Ꮟۂ㫦涛≍䤔㩰।淹㓳卾幻㞌ბ仴箧潯ⰽ䃪⟶劋秓瑛彞䵻ఋ嗉嬂笲浛㶝ઔ㯲㦏㵹堗帊䉺揩῅庩櫻湳㸍ᓶㅵ箚㕙㟿嗶䰧ͭ嫉仛特洿ⶽ祆摄層絈瞍帞樻㺋柟朇㰁橏ㄽጕ寊Ċᷳ噷坜疚缏緗ƾ娻機⧝Ь೼➂㔼ౠ㺖敛籮叇弋婀侇仭ₖ儼ա䈀眎其呛䜫傖ຠ宝⹿⃩䟔䓶Ě͞璕嶡泻ဏ㣗囦箱洯㓣ㄮ嫹㾅姜➹妡帚㰾描㼐ᮿ樿ィሔ♶ᾑ㔴ປ凁甧抋俒⚽ظᰫ㗽昬䁖徛β౨㘢師緉燞㞋ܤ᷐秝ᄭ俷摤㶼ൿ嫦垚彋孊Ǿ݌ᱰ柣悔Ӻݬ暊സ㘆暂䀍䁱漚ث榗ℽ刄শ惰ֽ皏夡浛៭揈ẻٝ槨槣濵Ṽ㍾樍圞嬁擻曏ᒓ懞ܡ滈祣Ҵ〸ࣼ෡༔㑊亚娿⇛म䜸ᨠ湃砯员䣦紩嘬㺁䷺Ꭼߘ㫌䟦Ḱ犃搭቟ㄘ䍅೨㓚噚䂗⒟澕䝦⳸纑䴖ս來䌦䞈㟉㫫؋Მ冠樲ᰈ攣㞭㟼壮ε࿥妱尋夽㲐刚ᮑⅡ◣凗嫹澑秽⟘㠑䖦༺㿐㺺䛳毈篖涭䡖獦内咙塲唧庉傂ᆸ㪁ᮧ♃⺯໼㾅揨䲜け䁳對硅㫏٦᪘朳ឭỸ䃫渙౿復䬺䉲参䧹܎ᾰ渞Ȕ悿┋綬仡戞攧笼䊐᳃䞁ᴈ榣Ѯ౞⭵搀ຜ㥉穇咸ዞ廜㮣淤楳岮䥞㽪ᐊ俬㌾瞛㼺捏廬✋俠昝㼭忼憩͸ߗᛩ代 睌ᇽ孂 督珷嚰ㄊ緂侥嘑䓆⤿瓍ᇄ穒ᠰ慳匕䝼唈䌡侪㎑䟧撻半曽➦ṯンථ䚺價十ൔ㸬硧䀌暑䴡✔ᷬ扙糮ᩖᓠ෥䶦帹琧ᆺ䃈㬋䫋ᶀ漳म⥼瓤匠㝖リ殆Ḹ抆䦣❹䩔癓፯ⷬ攙┍⊐旮漬ു呟仚䊸⮂ᙽ庳穮憔Ҳ璌䤙ክᩃ㧞⺭ബ␸▄崹㽝ㅟ猺畬ᗎ沪㬏䣐ኝ㨾⍱▁䑌䷱兹巎䁻忬泫ᮌ犂樔枓滔璓᳭ᅾ瞕㎝佮㢒傆梻䢝妪曝ᬸ沫ভ⣟ⴕ掓්ㆡ拦᧏亂凃曊ᯄ毓乶୶ӥ㖘⾒㡙武耏柀ǘ⚮楿⑳⧮୘焓௎䴬㘦峆⮺凍㧿❱ᦂ殓䛬睕哫㎅້㴚嫧籾ʛ姹ሳ᭴㞃⑮䓜棯፣丒㉙皇勯梂㨙᜽ᣂ溕吮䁷ᴇ椨䚹㿞猇ࠍ⺁ፆᙗᵫ㖫絵㹛崅䷦ⷖ㛅䞆➸ও沧玤徹㻫Ǭ㍜狭ᛲ⻺㼩烆䈸᚜䬞䜻᥌狵䵖磕䔅㎺⾥㻙䯇᮹ᢛ㨇✂娛❎㮭槰僾Ж㐰㋁営ᑍႇ繻ᙪ奓媝ᅶ᳑ጐ玙⹼墖瘺禼禋ἒ窫Ὂ翫瀵䭛ᓮỸ䷵㮛ṳ⠏窕⦵囸嶪烫㷬ዐ㴝㺻⿯扒偊₺筁减ᛒ妿㊋䭉婕ࣩ探䷺㑵俆੽ᖐᨄ䛶嵨樕n厏⌓掬ⱕㅉ卷㓎⦀昉ߕᬬ恋偕˝焙䯗⹹㠬昇₱඗痑块க㻽⧎狝ゔ⎃䲱㋡絷⍾㇝䖷♊塯㵵喯˕㦈⭛⿗极呖兼冂∏㫺婸暫Ⓩ⻘֜┸濅ㄕ勶吏掚嫢㝾岲緃糎乛ዢ毥⼃㵭翷㓼Δ娀㟫ᰨ㹳嚏ᰰ⻞毦坣㧲儺ݻ䎏撿䠗᫄猎⯎Ŗ䜐客⽙嶅挃炊憝䦼᜖⢤缫䎭眼㤜宿⸵㝅狗ཻ綁娃噴屪攻界姟ख䯪⼻㶞亶䶽ᶞᘉ孃夦烍可竟㬏㎛ඛ㙅乷傹㦔丂ᜄ棆瞋ᄏᛔ勠ᰅᚕ㭥他᩽䞏㗺朒ᡮ淅ᝯ䷖ॢ᭶澑㋑挆毊ʝ෧㚀櫦穞᲎⯑ᜂ攤泔㍍瓶⓸綌䷒皻墾橍᪎杛⻥気ಚ㖁海䯹㡐淾∳幈旋Ὅ卹拶λ渊㧀爆㟨㮍ᗁᛥ弤漻⨍◓Ỡએⶆ㉽宷掻擑⦵㝷孶綛䲖篘㴖篐ྍ㟝䇖ⷸᶍ嶳ᬋỎ簃漏仝㛷Ⱊ丑㧹䖷䏽㏐㗤朙䯠㷻哬ⅰ㵴ᖈ㜛㎉䋗獸禘ḑ㘠㬮晋ऎ⿟⼈ᯃྣ㗅玖纺ᮓ䷳瞁嬆焧⍍变懠宖沀瑝縗富㾄☜瘼弲皛抎慻᫲絟沥儭啗㑙井㖭癰㪁料曤穙܃㏐Ử㽣林沊℀⏍຤㬪㜛๵䒒ἓ宣⪓嵲⴫瞻珕則暥榜沛冗彞ជ獊疨墠ᮻ㾻㝔㔠ᙽѷ㡥斖秵ក⠍旸䥐璫偼ࢮ⌙䌴⩸⤫ᔴ僞全Îᦈ岹犲秾㾖滴⡨㷀炫坎ᅴ廥搟漱囝䚯䁚⎑ỻ㞸㷶爧洄㢘㻷߱眙㹮眮ᱽ忇⧡ໃ幪竧ሷ余䒎㮖⵨綵䄶摚ᆛ縒㛺㳪瑛甿䏗⛿㕺潔珃繓ࢻ䞒ᘁ嬠㿲痋ᔏ嫑ῃ❵ⶠ珵劧ᡝ夛϶ಔ皹㋽汎࢞ᬔ筏⿟㭍篷综⾘ᛲᛸ㥾盇⏏梞姮絭ṓㅦ䐯啚剀緁⊯审潃Ẍ亗朚㯺浸玕帖亍ᗂ␅亪㡘樳犽㿙⨏栅淓㡳櫖࡚ě䆫ྦ㯂斧ヌ⯟弔޼᰼煫凮☽王䘓乃Ị橓廌捝价ᘖḖ湝䴮榸ព㏌ጝ塱瀣䖍⢓章ឮᗴ盓䛗ᕹ䪜ఈ睷䩹愥♾㪒昔⭿吴㿳沛ࣿⶐᖬ矃Ḑ恷ࠎ⚚凸埲ḷに䌗◾ጋ⯼ᙶ㯲祷䴼䂞甝ḀἏ㔫捎ᵝ䌋厳㙩ᤛ㤇碏碛算坖濊牓穎㙜挎玼Ⲕ煍⨇ȿ䵝ᨓ歒Ნ睝粮䮻ề㏊伔㷕煷⁼ඝ⋪᝻᰿始䂎做܍擝⾘㥞篇㐌ڒ㗰ᯛ痦硍筊捙ˆ殺亨㯗⸛䭚劽稓圭㛚稍喗⭞̅Ⱊ㟙㳙羣わ榚☞䠁游瓦簮♞緙௭睰㻞紧ᓌ溔丑͘Ო手吗᏾ᔐ竾⚫妺惗㧏峛绪䝕ᶶ督䖏㜺ഄญ举沼稷ᵿΔ淿✽漐燫䘗固律ཾ⿎㴱甗ഗ㆕孳欳ⴆ穛䨋務䦒䎷瀞㴵縗姾㾐戕᝟島篃滯汚➓㮰櫾⧽淣䆽च䘆㯉⿡篵⤗ⲽᛅ᧬澑㳔稵㦼⪔஄瞕幨獛玏畚匆ᯈᾝ燊斗㶍ࢿⷥཁ幇㏣䠿悜劜⟆༸祝梣ќސװ睅ᳶ唅縏珿༈宷⼤秥粷籞对⸞矺Ჱ珓䏇ǟ䨘޸㟙墭拻㌿⎕既獜嶹㉃䙎媙㈈⯈緶濩珙孽甛㸁侮岹瑫䂾◛㼘畅⼇㬕篯ṍថ̩ⷼ㰡烻淲ઞᾍ䯶滄ᤓ橗໏㾐揥坹淽㩍亿⋜䘔叛溂磣惋奿ㄙ✂⽥榵㨋䍯⛞⎘䞰型㻫槯礌ᔞ滫㟁峿岋侖榛瞗枡砍屭灏磯侞憥ᢵዾ㏮岬ౌ௔⍟朂㹦ߧ嚥粝০攋㜤縞⽢獀⯈ׁદ൹ῧ冧ⱡ㰑壦ᥡ㜲p≅━כಎⓩ栏梱圓㳳䟼痰儙宯ై礞硅捸ⱛ爤揝㡴簏糡ῐ▗怶婔䔞瞳忌┪宄⤴ࠤ䨒恉ḋ哂䙮䜊攙爼佔⡉᳜ミ䭹示哌⑉䆘⇀冢㴥㪇嬈₁ཐ㙲⮢䶺璥䈆ŀ ᑎ倠ॡ၁〲ƠՈ㕨栧㞯ᠬž斏ᦴ买ഠ⒨磟制ඡⶀ㊜婊篕๤缋汯᧟繚䘏砘睰睇䣾⺚孉ᷤ⽃㭚糧㕞ⲑ叼ཫ㾖憵糈ജᭈ㦆㽹穼ᶿ敮㨘愯ῒ䠓獲⇁䌛ం⿧槅綷繿䍢ᘑၒ彙⇋糪۞ᠢ氃䨽㻇㭥⃿曎䔐㶩䰝㽓㡗夾㦞㨚ㇲ㭭弭綷⑾㦛毾ᘊ㹵瓧篟᪑⸕岠ĩ⻅吃䧈夹絣࿿媂員栜䑼結䐤ᢟ尀ఒ῁㿛缷牿㤜猠俲㽉绋睦ڞ娚㤷⿼刵㩫糗歝㾙Ͻ伣㺱礇嗟筚堐毰ᾴ翏戯果榜ሑ瞎耘㼞奔䘮簑勿㺏䠗櫐䄜೼࿻俄缵甁紥积犕ß噟ೞ昜䧀ᘒⰋ㐥⿕堭绤ŕ碚ۯ瀈ޟ㖪∥䊘ఒᰄ⿮巅䞓㻾䴟塷盗斟䯏ㆮ睜巺䬓ᴈ濢珏坋亣氢竟登澓伒 㹫湕慟篦咍џ䶿Ш初瑀䐖2㖴羖ư˅筠ஷ欠ㅟ㰡⠡ࠥ吕帢䁓Ὰč绰磍ÿϴݘᶨ⡠奡稤堤ኪ㦧䂓涞ġ紤ԧ猿所╈䀞㴨〢✡丯䌲恡䵭рχ硧瘷楀♟㒡礜爦堐›俹č㸸͔ߨ冇怸ὠ憡挢擛琒ᘃ⻧埇㝐⼝汁㰚爻憟凋㹾硼曹䄓怊古濅殎湯給㢣堍漟䓠溡ᾜ䴘耖ဇく奀©绖ϼҔ↿昀⩠匞夢㿁怮⠈࡝㿚彵Ż粓窧拰ᝄጠᤠ梣㊡నÊす⧙䃟繎̔ቔയ棐⿒Ρ㯁严獦㷆灌⁧䃐Ǿ̷磨ॿ惀⥠灡㔣℥挡ఱ࡝簤患ų΂լ燠ᬇ嵻⩾㨣௘ᠮ⼇◳mദ刼沍笲㈉摟گ㨖ʢ漤紐昏᯿柂漶Ŭ䶢硉ក᏿嶯Ů她㌤೷䰲Ὺ悐䃀ǭΖ۔ഐᑏ䄰䝡⎣縤个аᡄႚë䄼䕦Ԉෘጰ⚀啡〜㔤娓吺塙兒愀Żεᯌઐᆨ㗠曤ᚣС娨ሱG悇℃䇝̴ֲ཯桐㵠烡橣圥∫尽ᡇ灤祠⸿崯稱炟承䭏㦞懝᠘᣶怎ᯱ➱坰曳㳡߅焘᠇娟㌡㣬Ἒᄓ㨪䑏⅚ᄚ䈌䏌ނഔ՟估绡兣ܥ簮琿ၒ⢉愒∇͉ԏ燄Ṑ⽠狁ޢٱᴫ癢瑍䡰爮⇭˙й刄ᾔᗰ繦䅣倣Ԭሶᑘ䡠゠䅲䐚Ӫࣄᇀ⬀亀䢢璧渪怲䉯ާ圴幩͕娕獗澇倗⋶䲢缧䠬ᴎ໸࢛㞓⇩Јޕㆣ擠㨰巁眜氦ᜲ䠥恞促ჾı〳ۆ੸Ἀ⧀柁泣ೃ焪䠤⑟桿ᑠ憋粰Ҧਸᘰ⬀皡䣢•☩⨲ථᢓ≥慬䍰捆୼ᓘⶀ採ೣদ㬷⸼ᑋ㢞ソ慝З݈೿杈㤐䋁䫢㜥⌯刺呛峝グẴ帐޵盍檟䇯䀎絢大縨ᘋ汏ၣ彴百㱍џ去檭䨰徎Ửᔦ㤆帽翥䡠䃇憎䋑ێง杛ᱠ烞⿢纤怬ᘺ⑄塪䃒戒䉝ࡦ෰ẘ㩐䍁徣К樨儷㱑娣烞∖ɿڌलᖟ䐐朁淣䱦眪ᘼ౔墈ㄒ懠⊭ʡขḤ㕓ᐱ枢つ✆᠊汁қル㼍ᵋ稺ࣀၧ俐哾搼㇘ྖ䈍㑔傍⍑劐䋨᩺☏戍咨獁思扤ᨩ⸲塗ࡰ僭懞䋀Ԟ௼៰ℐ䪱⏢咥㢩*㱇䑥炸戓ᣜ䘩གᆀ㊨劁罃Ყ⒮䊮䱊⒜烣⇒⋠߮䞲ᗰㅨ欱䣃汦咬焳䩷⺵バᅕ䉀䟾噫恧䐷㓆羕⤤㖓 䉓塡䞌䅦᳌䒁ो椏嬨愁㕽ᵧ排ஆᱜ㎬⥺廀偲䘐ਲẴ❈䩈ㅂ庥ʮᔲ੗恢䣿愱␟۪ࣘḸ⹈壡ӂ籦癰ⴰ屉㑢悬優ヶ䗞ൣ޴㟨毺⋃㐘䪮縳婜ᒑリ儠⌮䞤ढᓈ㭨朾䭜ඦ媯企姥墜ࣲ绽≛ֹୀᆄ⟐攡㬝ᡦ亐䩈⡖ᮤ梾渮㖭ᣙए楊ᇧ㜬㯭ጋ㜗呉燴ᔸ嵃廣რ壔䝏ళ察⺨甹慘漒⯉䟡ྫ⑚㈑ᴑ稌䞛河嘫៾ኝ癑䨗縊㝳シ债㹨䏢筅஼ ⬈叱䳃呤ʫ琇塖㿔㽆ᆅ⎖䖝࿺ᇤ⠨廁綝檧疔樶橄⒪⃜ᅽ⌰䓣೾⠧凗㞁ൢ䠸槑⨇⏻⡥⽞⺶巊筺療ከ⩸峡ᦃᦦ溪攳䑑ⲗ儅ㅻ⏥Ҳਬᵈ⫈瑱澢㩧砕㌇䁀摡ç繍ᴻ容盵殷丅┾㊔䂥⠭ᤃ⁕౮ࣰ๶䍁Ӻ຺Ꭼ㊐垞䑣様㤔吰ቑ㑺⤋克≩⇽పᎸ㼰紞矂櫦㺮⤱๐Ѭ⤓繢㶡䝡౏漼⸨煡│ㇸ厬矩㙏៊ࢼ䇕簲ؐ焺ᙷ够௞᜝᪘愭᪎癖ᢇ壔⇾搎䚩ఖᛘ㧘䜁〢淦喨䨷籌炄㣼绸ȧ䘉ਾ፧໨䨞⢂曦䲨嬶九䓕壋Ỗ拵寻ऍ泸⧟଑枂喘䗔ᛊỳ䁧䣋懻掽܏৚ᾘ℘洱㳥瑤भᔾ㹏㒅碾照␂䝶೜ሟ䨤粁ᠲ෦攣崻ő婃梿㈎⑾䟔ྎ᪢⍸稩忂ᖤ㒨̸橚ᲇ⼣绿拕׃ࢳ歼协⑎ಣヤബኌ祶㱺Ι營戧ࠟࢆ憬Ⓚ䊎䉃₸ᴯ砍⡕ᑯ䤒ਛ搅䚨࠮ᇔ≠䨩儂៦༨悾ࡋɣ⢼৵戧竷๱ៜ≌ㄩ䈲摄ⱬᔴ㹗ᢖ䒶ᆁ拸䔝ବ᠔ㆤ瘩Ⓜ簚塭䜸汘濞㢿⻣䊘⟄৶ῢ┨树ႃᪧⲫᨻ㉍ಝ䣩ṃ䈶竨䳦欄⊸Ɂ᧢弙灩帰⅀咊椘਋≻䔚಑Ṵ㧤矱ς湄伩ᴹ煟䒉䓫冕掅䜛ୱኸ㫤撱ڲᑇ汯户䱌籮䓔চᐈ⟉࿊ᗄ㦤偑碣㜛ᓔᬸ癣呩壍噁ጛ䗟དྷᡂ㙁ᨱ䒃≇爨㬹慙徰Ӷ缋戥燭ༀᖲⲨ禩ሳᙇ牬傲ᑘ劚壎燎ዴ䛥౑ᑒ㣤䤱γ幦央ᲽԪ抎⒲⡖፾♌䡡ᨴ䤤坩僂ὥᒯܽ㥆咇ᥚ冺⌲䛶୴ᯄ⊏ኖল䝨பҴ曷⡼擴焫ቔᄲ㌻桷临煾樣௦栫ാѐ岞ं燩ጥ㬃ય䵘∤温ᬂ畅๬Ⴔ湃⊁⓷儷፛䒢佉᎒㛈燱婢䙅㱨㮡㩚੍炯䥤፮➜䴙᫲╤䲱ຳ䕥奮ʲ煓䩸ᓄ戰劸⑜䲘ᮜⲄ扡缲䓆⴮⊶䡚⟕磚⤤㴁㠭઩ᑔ㼴嘱☃໧᪕㰋㑆㒒ㅝ䧓䊭Ⓜ䘵ᑀ㲟ˑ㩂䫤᢫䪱⩓ⲕ⤍ㇼ匎╢佚ᔒ⥤䯩䙲拄婨氶楇窹擦ᆠ剛䟪䭉ᗌ㟘硉䕣啅᪩築㉀汸ᣰ⹣䋰㥩猘ᢊ㛄燉凝䉇罶朻巡微哹帰䍩╙ࢄ橼╗Ḅ睃拥樔撼畄䩋哬∎叴⚚䰮ფ㡘䆁ኳ㩅⊯梹⥗䪝攞⨓⍣▸伭ቊ㸄珺⾳ф瘮㊼㹕瑰瓐兩匝╿ࢁᡒ㡔䬩⇘㛤啐⊱㹰䁻カ㼒嶰䖖ྦᲚ㮗㧉ᴂӅ玩嚺㟦檊碷缃䎖⚏ಶ᧺㙰㞉#❄敨溳畔剮甑椪䊣▽ಡᰚ䀔猁⚳ྥ⍭爵ᕎ扺瓯憻务✚䯁ᅲ₄摉⡒⍅疬䒾慔穠敃ᇯ扬䕾上ᇛ䳔槉瘳兆䩒㰇॓㊌ཛ⥭叾狍盜湰堿⅑ߝ䵃䈑渌᝽䱡潩ೞᵉ䔑䣹ݬ㡇✡ゼšᦨ搊ˬ⚕䑉ᦰⴲ㮓ే毬㢿㩮Ƃ䲱嘳ↂᙕ核壪燨䋗䓡䧩ᜊ⛠我呓碤喨⚳⅊犂咠楝␛䚬䥔ጐ⧐櫎⦲痆䶯ᆲ⁚穿⢹煔㉵᯻瘺ᦊゴ䒩燃卆ㆫ疊癜⏃咮楅剽⚹䨍Ẇ㠄珤␳嚇㚬⚹䍏劖೰䤶㶼枂䮮ᄜㆬ稉捃ោ糬冿⇣ᱭ㼱৘卭߱䴺ᘶ㢴廉↵䲄䮪沊䥊栽ᢺ⥆ጴ◮串ლ〬方ᐃ梆㋭Ƶ䍋䪃䳜夤㌧䘵俜≜⩤夑㌜棆➯㼲䭿晶眤ⸯ勋⟿烹ᠢ㗌祉㞃淆ᴭ亿╞㩹䲯ⅉ㉥ᅀ䵞ᎆ⟄洩泒ᎇ䶪∎痷䓸ሔ㵁䛂䲻Ẫ⸸俩惭§⤔嚻⏯粛䳺稫㎍◕䠺晼ず㠩㛲縚ը▿⥙پ┘ᦷ㌵吜䤣ᩚ㯘罩宲啅祩咻歔皟ⴓ奔⎱摪亭᙮㢒㎡⁒呇㩪㢵䝔੣䴅⨉向暆䬗⢏丌焑昃৥ࠨㆃ䏢嚉㔕奴㶇⫌书៛宼秎ⶲ毦㽨䴍絍ᔢ᳎榩㈠曃䡉Ớ㚼淹窓㵅䝩掸൏๴璢㦤ᎀ昙ॷᮂ┴㌉ᅳ⯇筬梾坃ᚍ䲮⥉劮䠝࣭ᢚ㐚㚉≓㧇媫αୁ巘磞ਓ᎞暂們⁶▄浹؂ↇὬ㖵睓暄棾溅Ϻ晲侤ᅼⷻᖑ䞲⚅ᇭ᮸湐㙵岶⥾ɦ旻䡵ᄎ⃤廙ϳ㓇括⮾作⪈咳㦵班枌࠴፮㴄甩㯒皆௫溻䍐ಙ୥᜚揽曜ঝᑰ↌潙嘽涚䠨ࢸཉ㊙㓾仂玢擃ช⤾㜨璙䣓糛⋪挋୘発㲦⤣㉭摗䠥ᮎ㧜緙罳⧇᧬䆱潕ṹ㳟楪猀朖争ቊ㛜狆䮓ࡅ㵬㞷❄㩶崌㥙㏙╛䶇ጎⷡ᠑Ᏺἅද暸㷰媋✩煼㥶攭傩ᬖよ剑樓挆ᾫ涺᱀癳嬤禎≒●䭟ᒎ⪨嘙୓娅嗪ఏൗ㺆崛姺珿旆也᱒⟌懙ఓ䜇ぉ䚱ଶ纟Ⴖ梑卑曟䲇ᢞⲥૉ枓碆慩㦿剈噠Ⓧ癄勜斵䶝扞㱄渉漓ƅ㛮ξᅔຜ糁Ց狑䖾㝈ᒖⅤ唥଒ᇅ㟪ය敉幱ʶ礧獐✷䯣ᥡ⑴春㦃㐶⧨ぷ傾繿擧礤੣䘈⿿ᯚ✬櫉槲亇⛫弻᭓೑Ⲿ㤷厨ڨ⸓ᕦ䀀炙栫伥䑭䒰პኗӂ焭发䟧产ᕪ⥜縮ᔒủ埫ᶴ䭂皊峔᥌நᗟ䲛ᇡ➴威ጒ☷▨桹彂慦㳹⁶ଛჸ⵫ខ⽜弙̒ط屯溼ノၧ䋭⧎㏕◯䶝ᩜ゜欎綌慄潫網橌檍网㧵劚᠗众ᚫ䪈別ᘒ猄թᶴᕚ䅶̄她஢䔄⿰崁㜼攉披⠆৩ⱶ⣄乪悺禲半ᛴ⫛ά⮂厥灓ㅦ㿯殶杘懇䋮㨜ଛ柃স忱⩘䶆瀫䛨䙈⌺ࣔẘ⊦ᦱસ晀⮯ᔮ㧔笹⺂㑈䈑㤋捀⺩ᣈ㹪㏩䗣申ᖯ䗄✡䥒ூ刔㌾䟮矜䲬▨ǲ⒓೷⫆⋦ᖬ硍糦缔ଳ卒俚୰&㎳改䨝ᆡ㖂禥疪杇勨㡲罗ᅻ̏䖽牾柯ఀ坖≼椹⿒侄囨抵❑䛐岺⪽஡ᑕ䮰寱㰼簉ᙒ䑦呈⮾㽘煦⋲㥼䨺ᙘ⪈发㦌甎൲§慯羹᥊Ṣ䋺⹀ଝ攝䴿ፉ䀌州ₒ₧噭ɰ䃉ቤኴ䥈੉䆕䮧ᨄ㦂扙ฒ✵筨㾰ᵜm拃▗੭ᘇ焈寡㼘棅歲紵籋玼ὐᆅⴞ儻㎒ެⶠ契㥲瓥ؓ剅晎穳⯱ㅬ瓔䗤玕ᒚ伬嶎㉒溥幫嬴捎綶痩炈㲱◾੝᜘ⵋ 㾼僥㽓ဴ幌ɾ㓏ઃ甐秓爫ᒜ⩌孑㙜玱碪傶宵䎸㍂Ⲝ峀昅牣᝶⬬宁≒䇡ඓබ湉殶⃈慩糴䖌䪕ᝋ䣈嚑⊼䗥笓娴淩特㥀禉̆㤯ఖ៊亓᳒㐸澙⦫ȷ᫩䲰㕔Ƒṿ䗭ᘞᗾ䳻᮹⋴䴙㐅漵㡨ᗆ哒๮㮒昛ፋᝍ཈姩㮜咅擳䴴❪ᑶ棔禁挀昉੏ᚒ⫝̸咦✒匥ొබ὎䙸㳅祧䓏秼ઃ䜟価汦㍁ॹ㉒∵筏箸瓌䳏䔁昍洵ᕺ䨐奎㾌榅倲ᶄ䀧Ⓗ歀熚䊭旤⭒ᖼ䧿ᄙ㶴䴵柪Է䡋⪼㍌祼䫫祄⬰曞೏ᦑ㴼搙╋䏇⣊慼㓍᪋狜ᗅ岸咓䬜圆↗޹᭪㼅ᛩ㙶Ú⦏૩ؗ剀單⪢弾尸燑槪ᄇ晌㫉矽šକ敤⮔呉⻿ႉ㾒檵粪ԓ㢪灲⣋沙犸喚䭨吹⥽ᮙ㜢溁磋晵䃭兰⣚敩狻ᕞᎸ嘄㖂姓䕒侅㓪೘׬樵⭌ᮭⲱ斕㍍塤⾘唱⸪哙࿳盅䛠⑰剺䩠㌈᧺⯂哰⽢垙㼢昵拊橷ዌᑺ㩜喋የ嗺䪔噭⡲嶵㽈嶙ੋ卷汋ᥲ勂斓㋚ᗍஶ垘䩝ḅ㫊旅䑳ִ峌ⶽٕ籣匑׀⭎唆⪿ᤥ⸢滹䔂ⅵ䓉䖴䋉檘櫊昒⬕ᑗ俺嗚⭌䤥Ⓥὰ勈ㅶ䫇㱦⪭啹Ⱄ垍⯟឵㛒亙᧊呶໋䵵ۘ䵇˸㘍ઘᒤ⧭ḙ㊒併浔w浊䩰ཉ楻峉Րਫ਼堆⪒嶉〒挙គ⁇၊൶牉ᆟᖘ㦋䫶呭⭸嬵⾊慵沋掅ᕯ⥼㳂䅬䫳،䬺♾⹦坡┬繵䶪壷㝯୴杔喝૧䗿犉ପⱬ姹☪向५ཷ⧉煴⓳祸挗喞⭞吨ⶢ彖䂨濵᪷֫秋᡿ᛊ㕪嫭凓⩕埐⡺凅ⷢ䁕嗊滵恮垸囒乱䫌䑨ዾ䝟䩊名ㇼ盕㟪ᕴ⻌ᆷ罔䶓᫺榗⫞᜶䵺弣䗊䁙ᆒ䂵噩ξ仉੡㓤䦮欇ᙢ⮃ᄃ倿✹ʃᮛ桴㺁߷㟄䫭棈䯄㊐啷Ⱪ㗴の槣劄ᙦƂᅪ䲂^痪㐑箲⩇敩㍬䵅浒䡻֫玤擙ᅫድ效Ⰻ䗁⸶娍⡘矕ߒዴ⣯㡳惒浯㳧ᖡ⭄⚜⵬呞㇊羅₫ζ㩎ᨼ⣰█⳩昖殹䪩Ⳏ墥◺欕▊⤄⩈㞽擀疚媽疺欗啭䩆兞㑕᪕ᐋ漦姍㥰竘ͳ欁䖃珋竕⣍ჭ⛺单䠺䶅䯌㤳ᅉ涒㞊疡樝ᝎ⤞堭㔪梅羃᯷ؑ嶸⃁ᕱ檲喐᭻ᖺⱞ媽㤚庉烓厵㏌Ż⍡΍᫖ਔ母垍䴤ᒍ㏲䖕䛲᪵秌罹❉䩥ܚ救櫥嘠渖并㾚嶵⠪⓴墌箱仚Ν檷爔ᩜ哳⬒劽⟪塥⌋㈴䯌ҵ䇆ᅮۗ甴務嗄䭠囁㙺䉕↊⃷⛍湽⇖ᶜ䛣֛ઌ响ⶲ塍⎲曵ㄋ摷⧩㣽廒ඎ笈㕌犕噑Ⳋ待㕦睥⠋䛶硭斿ǀ㥤䋸䷔㏄ᗚ⹎冣㝴禭竳ᙖ䒋䢺彞掉⌕啮᪋ណ⯌嬃㥪䀭ズ䁔⊏筰㝁捹✟൨檏枼ⱒ嚭㋆䙕檻翴⇋摾৏඄⛤甽㶳哈橞弳㓦唅䴋柴ٍ䨅㻓ᦐ⋐ච獰㐨澔巵ⰲ埅⬻扶絊娥ዔ㖉㳀疒橣唟⦑婍㛆䃭窺䍖᪉ڱᇒ冂甎ℽᮒ圍⺱媅㰺壹༺ⴷ寮䭾糞ᥳڶᗷ⫯➖⤂对㵒卵瘲⛇㍋估哘捷⪿旯殉ᢨ殨味䀊屹⎻๖媈哷⣇㦙朞东䪫斘歚哑⼆料޺榥Ẉ宵槛୵⛼ⴿᬊ㑈樹噵⠆劕垒µ抏㶿Ø୩媽ൠ⭜喂乹偽㷊墙罊溻⚌棳竛㎇᪥斡桦唰漱剣⶚夭ᰫ棵灋ͱ䍎䮅暦ⷿめ啤殦崢⌶篕»浗⽌瓲秅⮇烰䶺尃嚽⺅婓㖶堵ό㕵㮐ྻᧀ⥤⮇喨᪭Ԃ䦓ᄝ≜䉭愺擆炊৏ᅋ⦐㫵েᯄ㗊活ხ㻬囍堐㫔䚉⽰嗋綆㳰痦嫨嚺温夻㋶繍㜓⸷Ⅼ䄼凈㦛ᛎ㦼媕Մ涬嗣㕆䯵̻恵ಈ䱳孋奨䬐▲嬌㬌椲䵅㼪澭₋᥵ㆊ山೚ᵾ猗ด孜㜁⩅兹㥖播䣳槔狌勶㗛厊固ⵑ孻擘⵪塭⣖渕Ί劸Kン᧞啥竕溛ᱝ㔐梕崫⟶汍ၪ䉗㻏䅺૘ᮑ⛰淧ᯣ㒛⽕嫍㙦䗭峺ႅ◌楳燙卿䛣ⶍ᪷⑲槺喻☖埕㖊磖掎嫽秛箙欛⵵⬽㘢楃ᨖ⋖箵幺穗禈ָ㇐嵣㛡ൟ䯩哟⦍塳⟲䶭粃乙প㝿捓揈笖甲琴擔䚼᯽✲䍑ᥓ碴䃕ࣈ篾䞆瑼㺄䫬ㄓೄ厃ý⥞娋⡻楋榸擇䶂ൣ䷽孨㚎⽁娧⮚砽ൺῗኈヱ糀⮕ㄨ෌ᮼ嚈椁啭㝦秕ℳᢕ殉䋳䏝㎜᛭䵨宴ᖨ氬剫㍢䒍祚则ឍべϛᶓ⣖ⴳᩙ㜩⼴劧㉲纽揻穗䚋烽䏏ᦃ㚭䴡宂ᕹ櫎召伒ℭ晪⮷ঌ仿㧋ṣ亹ൣ嬄㒮涓喺㞦䁍䵛橔啋὿巎㍾弥䶢犏呆⽢ᰅⶆ癭ⵛ㥕O᝸෕學⪰淎欿㒼䫰嵃⪦䵭࡚⯔唍᩿䭝➅浯ᵭ寜盬䵣啻㬚婭䃚墕֍竱᳊㎞໤ⴭ㪨睸溵唿঒屽戻棔媏绷淘敮犼济㪐啍ⷕ咻⮎怍Ꮊ穴枉⍸惄ݢ皧প㮷㞁⵽偭㠆䈕ǚ嘉܊廾ⷔ㞏仔ᴦ㯧改殚劇⑎渽罻埕竏⩲䗓㞔以ⷒ㮵㗽洉႗⟎滙䉺➔ጋᷳ淑ඉ拠䶹嫱晧⥒咯⨎緥ԋ幖愉羻ⷁގ⺽涸ᬊ眤䳆寷『羽ౚ僕嫈ॱ㷉⦜溫ᵫ㮱㜱浻墾⻦䐍ͺប㟉◶秝⮃滫ᕧ狟㐧⭥匯╖喙֊垗昈䝽ി牳仞▧㮾眊潽匳⚌毥⓪彷㼏叹⷗窎㫌斒䮛ੵ榰圫ⰾ玍ⶻ䮖໯䫱䟆➐᫽帘窑㘳沷奍㔾䰽璚猕➋⛸τ殓曻巴媚㟋檌坣≆卍徛㫦䂌ϼ㕩歠ӎⵞ㭭嘙漁倷㣖䙭喻圖⾋懵柂᝵坉⸘᫉␫榋呏⨖䣝қ㋄Ἆ㧼䟈祯庹㴱Ⱍ畅氯夓㡞崍儛緕歊䛿佖䎜欈組篧㕈混忍⯢眍⭫爴甍㫹䯆வ壩嶃穣枾浓嵷⽎淵煺㟕Ύ樊䗙徏盬㸅᫗ᖧ浵娏㤊矝ㇺ椔➎㯻ߕ澖⣅㸁櫉㞗棦寿㇂羝岋嫗ڍᏻ䏣㭰嚮攳窎喪毩屁㐶昕湊䴕ϯ㷵ླྀឃ᫰帙篢琴樇勗ⓞ烵ग़圉┋濲矗宁继綫婯畧滙嵏⧆業珛ᘔď㟱䷄὾ỵ㷷஋璋濏劕㨮厝㻚罔‾盉篜枛଎ⶪ᭠ಇ棖勠秣㸕皚䉵淈៿ល竇㵍筩㝅滏尦⚡撝ț砮ᰌၞ䫛㞐廲Є婛眡泀〸ਗ਼䒝⟪瀗授翼ῄΗ缂㔾㭫㖙湣吗ⵞ捝ḧ怬ᐍ㏹哥㽩䚼䴺ᬠ่⪫ᇭⷖ䤽嬋シ㣮䔌♙禴Ἲ呔㰁禗Ⳕ䰳䢊㠘傽㢴夌ཱུ৵䲀➈䍏㰲㮯⸃囆㾮䋢俁没䉡ң䢞㵡⑈䎘ḟ抉Ė朹㻏ƾ⊍⤰䶆䉦欥渭႔⒍⤹⎐Ǆ໢੐⁡禘滗垐䖮紹儅夰䡿妾欔᭠઱៽ㆸ᚝睠滈౞ᢄᠵ碈䘚劣橒擠᫈ᶌ⃅⹝廻熑⽫⢟ण↴䑭٦໔᭗ǰ榁乑禩㾢㑥索=∻桄̼疜಍甧欃儲偣溰䔭彖঱♝僂⇗䎱ڭäẃ偝㜏ᬽ戊䍱縹⑙晆⊶䡽㩴䮞䄄ṱ䗈ỬӠ粧㪅秥ɘ㐧·᫪Ⴚ䄒‴䃰ᢠ$ኀ岡⤢圗展捁嵸ᾇ䎰絾ජἑ成洲埣⼊梮䛆Ԏ房嵤✢☌㪂㫒ᬾ嗬㵁崠䒰࣡禩•ఢ江澘⎇䂥䓂ᡉ໤ᥓッ殀䞇Ӂቲ㹮㬿嘧硝ㆃ矘⣈㵍块㎶ዡ倠•䘤㘭ᅒ縵瑤䚉Ǵ䗨௓Ჴዘᱍભᐱ⩛⁭⣱尭⍳㋕ಮ畹⮪ኰ㻃䍦橣ാ番㒕ၙ冨¶䟳匼㓤㾺ᝄᐠ粰庡焹ᰮ⤴䤝㫧䌨䯼㣗⼄㨰紲扣癁㓧榯瑋ፃ䤐竮缀䚘瞋哨㣂堈ᵅ岼Ղା⚊⢛抳Ǘ␏ᳰ硉䛪֜Ọܶ僉禀堡⽤㐢䉆㼴ǘ㣧Ϯⷘ㖨牑璃⯀ῡ栢甭ᦤ总㑱䏄㬁ឱ氃ᒩ㯄Ↄ婦⴫椼睰ৰ夐✠Ĝ᳦ɉ猾ɗ⏑>燲╾䄙䛸您հຠ㈶䢡垬Ȑ熷炜䣳憴揢畯෥ৰᎠѬ䍃¼箮篍⣫࢐ओᣢ▩٠⎑欔৸ჰᆠ㠠俣煠ᩔ⨤ⰲ䐮ᦜ䝢;Ấ㚒᠈ᑨ改㶭⡢〠粆ॣ战◶ᇽ$䋌̐溔↬་䏷犦␏岚矋ແ痧䛘瓗䔆ᤤ稩氳డ灬稒晬䊆ズ৘ᘸ♆ƁᳱΤ愠ḳࣱ殙䤺♜⊖⿑偒፴䛫您旃呩⟚珨䴰删䪤Ş撈磱ክᎦ᧠仚Ơ΀ୈ≰則屭Ⴝ⺫㰽䓼Xᐏ懬临؂㭂復彑䱆慂䒸䰨怿Ԅ䧤捤♺₱ᢑང瑦ㅠူ呯༻楓ᝥ⌴䳍Ꭷ䜸䴲⦰ӆ⃩栠ᠠ០‣#倪⡗җ烉g䉄ƅৈ٢➰⭆ぬ沼煗㊇搥䧨⎬`䈓ྒ㞤祦⮳ॆ䄘粼⹟犎┒爖ᄑ⚴䶤ᠩ槴硇㱳⣆¯㒽䕘䢟哱㈓揦⟼䊹ᠪ㾄毀㾨ᓆ楬㊺䀥䪇ᓾ⨄怶⛸伵᷒イ涉䎳幦⎡⪿⅕䢖唇䨚卢⛜䵕ᭃ另♩椳盇ᅭᓭ՗ઝ䁶ዕፀ Ʋ庻兖䟾ძᣎ瘏⛦䴿Ⴀईᰴֳ㠡㶯攦ฬᐻ稯〪匤縙౪д㱯峑䥨㡧䅀ṡᒡᐢ俅㇏₟✬䰿ˠԜࣩ卨ˆᆬ焹䙓俿ࣼ憆棰ķେ䷌㐬⩏ᚎ㊼纮繆癟ᄡ株ß䃼Ğɲࢷ椿厹䒠矆ሠ紣簤濗䶼癟䁝ソ⇕䜆㒈ɠ㬀着ᆣ㬢㶡ᚂ㬰弪Â籥倃⸂ᧀې䫣唪棈ᦿⱙ墟礩决ⱝ䟹䱨Иౌ枹泓纇˯ֺሡ㸪ട员㢷ڱ牄޴ݰᙀ᫰⤄拭猰䭔㜪ⴁ倹㎱縅䵍᩶㤾չ稔㖆᫭द女嚈恵假㎵䁽举ӌ∌毹俓岑环簺渂椦,䀹愛‴予䐚㛘搓ڃ忆Ὧʐ#燎㨔漲石၆巵殿絝☰ഐ᧽叀枤Σᦠब教䏐籠筯䲀੘㪌壺ᨖ⁈曎౯ᣦば毰⮓岆⚣熾怩㰧㔌榼䣄柧ಮۊ㕬扈ₔ媇竬澬᭝㷡毓ᧇ磌枛ഞӖ㗬曹当䤠痭ֹ୛皉௘姩㏲枙䷫᪴Ì扙坈⤆碀掼歑翁ᴕ刉玝簭䱕癣棷䴙核ఆ᛭ⶾ獔爣紟ᦧ献暳佛ṷଌ狑㱠咠映琦筕㳷挿姰刡栜ᄧ᤮㨜簙惞䤆倰{䝒⟘˺֡珃児⳱仡㮢缥嘈⯬ѭⒽ祘䀠峱㨖厺ᅻ侷Ἔ㧘掮戠圇䅘㺻㉓ઁᄏ槖珌ၛ仅Җ౜澮夓濝ཀ亽創㤳擼秷‿❛㑥疙欝凑䟃ተⶭᬑ੯䂻塃瑠ႎ᭛䠂⋀చʖὈ䔣ബహ\\筍妙⼝㶦毸ೇ滐㏫㲎拭㋛罗എ⿲ߌ枍廇㇏樽瘝ⱞ㰌壥焮䪧㉙ௐ壛揮㭕䗜惖ᙋϸ婲ᤂ秥稔圷`嚀⡕拋拹勓Ϭᭆ㛘ᵎ孯┴檝₷✖寖冲柅Ν㛨䯋築瓓⾐㛭㠤嘮㏼㙕ⴧ坘㆐㮲☁滆ᙟ嫪ݩ㥋䖚ᙫ粱䧀罢痴ీ勴ʂ䰎ᜦ㞴嵳峠懡徶⪛ᐗ猏ンΐ䎓▸༆筓䓌瀁宿⎾浫瘛㵏୍乷ঙ浸ֻ煿痥㤛㠜䍒沗㏤禶㥍ᙻ瓲妅渳䗕䬨ɖ⵼櫹㓠繞孫ᒙ࢕壈Ӝ㟌㞉昆⺅㫊⽭殇崀曾杝㠦▶ᬌ೗柎焃燢Ꭻ䠘⺅б㜔縁笃߇य⮹㵟⺆⋣৙ଡᴉⴒᴂ㐬祥儓䡦᤯呿猵冘➎䗉⏸朌㞴Ἱ㿇孱厃呐彏儒壛ʦ挂旜䭇ͶⳘ崥㟐揥戍㭻攕瘈㥳⦆坴缛䭺ᯜ搤⼥勉制䗝ጄ坍㊉㡓喐狽檩ⵯᚺ眴渵㥍奅壋㌷卌‥㙛ᦄ歏旙⯫឵穊婉㳊瓅櫋䆪☮䠏㙵巔⭢溽瘨垞眤嵋僟㱕䕽ື倮䈊拞ߖዢƽ䵣ᙠ¬塙囐攙眾刽὏嵼壘嚻櫽䗿⬨Н⸁䝹㋊玅塍ሚ捖᠊櫖悚ድ䆸歖܃⽕⽙㵶㷅灝ᓶ免⚈⋳㻴⃱㼇䮅ݾⷺ熹戒秂Ⓥ緔㽌敾擓疀૿嗀⮥ᚋ⸦彯䙲懕梋⛷ৎ类翸晨潱㒳䮇狭界淹㥞⨡娭ᠦ擴䐹拗㖏଍懎௾❎䰤΅㡼璵礳ℶᓌ⮹繞ᆞ崄⇉℟ޓ౒娚〳䢊〻Է᳏㥸!剤㘲འȻ䛆痵彻杔岛竰㩈ᭂ᝞ඨ妩椦禱䯳⇉尠䃸ṖΙ峤඲ᯰ㘩秡塣㳃भ唠粦ভ僼㝱䎄峰㩊᭘㙗ಢ᫃㰳䣩唀砡冣⊿ᇙ撃㉟෡ᬪូ⋘䞑̠Ꮴ㳸ሠ㹁⼤ᝐᐦ⁚xc慙Ⲩ䋴܂ᯄ㖠寠〠夀ᝒ㸫⡙ⰷጳQ佈斴ֆ糭秳呖஭⺿珆▜✞⧎᭴四坙崔ጔ潭繨ᙘ෭戺ɜ᪋嶗䶣ᰑ兄潠Μ̂෤ި⼰એ墥碬厜㈺䷂悮⛔䆉廅ਘᯰ㙰ὗ燁೽Ἢ㎘俒₃ᬽ၌溈䋓㭈ۭ䨻⟧剮᳼懜஗朋丅Ꭹ܊溥帩溦ᠸ㵋✇⊏Ᵽ㗖ኇ䤖䶬寭㜍̅奓㌲ᘹ睋忀Ⱒ爸䰩ᮒ朕䷰䢵㚩ⱙ它㋽⟍瀋儷䏶囻營䔭0䷡叒០澨墣ি䢘≳潡榎瓺旒ஈ㜏ၜ寃㟩ឭ庻㘲፴⡨改斡㽹䷚⮎㜄涥孜᜷๲ᦎ咖枍嫻屗䏶Ǽ秖ण校凗悞㚠䷩䬋㾼歰Ҁ梖枬匧᷑田㛶ᨻ孃㙲涂2㖰抍塨㋗ྌ绾㕔実眐嵨㭨皩*Ӡؘ搽爃䪗儏ʑ弨枆໰槦Ⰲᙹ湃幧㟶洽暨ಗ䎏㔣巗撁盫淯尅㠆潑忓㼚禍烚⺖儏⧼繗綏ۦ撙㭴瞢㢢䌔㚸ύ䁻ຖㅚ㗽╛殔真ⶫ尚㜬涃娷お粊⼠ᔣ㊣ത㊫簿版燼␄杔㆐将ᑶ爍瘳⛠ߡ㷹॓Ծ剚㐯対䈕Ηᤒా栐Ԩ焖慀缢ߖय⠭瑟㭫ሖⅇ帵Ÿߨ壛滀៣♺䨭供ȼ㸅ഐȖ䌧嬧㱮橽溓噗攎㲐ᯝ垟戶偫矘漾᧏゠ᦽ繨淗㮎䃼痜ễ仧㶥୆矱湽彗㨎潥拸ᮖ⏡淸㯕琣㳴ㆷ㮁ȶ⏛幇歴硝珻愖澏௽姕⮗䋵㷈㻝瞮漣媏㑩⾝偛悽Ḣ淿寞帧⼐ਘ㮨ï汯壟㩠Խ滀㺗ᦍ䷹旑㞜嘶ᨋ㮰ȏ浯廩ඨ皝奓稖漏劣猴➓ỠⱠ墡⒢攡ᠧ⠱၌側䂩]䴈ɯ㈈ᆴীᥗ焠഼ધ྄仫ඪ⏏䝜㧿幀फ़猝傹䩷ඍ㯍႞℔䁐✬Â䞤澗幜㣡窭檹䝀『⇻模琾੃㷁␑兏䍿㞶獝䞻┖១怠㢩␡廲㷠࣒䆐ᵝӯ㇈રᐨ┗⩃悡䄬ྀ伒䘰䣡瘡⍧屏゜ࡣ吠奡澡ᏺ礧厃校㷭࠺偰i峯㸡簍禛柧䦯ᯎெ愎ポ㷦箎㘢㧐㸩沈Ꮳ猧嶖ތ抔Қᒇ䣬ී孚㙝⎐㫷柡罍啅ᙘ䈽ᏺࠠ㐱⿊㷱ߡ睄Ὠ㶰癁曠»᝗䈏摜⢔尬⇶偈ñ䆣洏ҧ㥱絣䶠媮唽䉣墐焘ἅ䏐ᄊโ⏈㳴Ҋም皧┖稼⇾ᢙ抔戙䏬簍࿽Ȅ㸯㔁玝拻ᦖ㰏㩧җປ戒币畫ྡྷ㩇睭ఱ笝焕䶯氿刼炓ओ∼⏾ܱ䈘ἳ癨秤獃䦻犯倡ᩞ⣮椞瑆㸁æ䆍č峄ੈ硝庻ᮣ社੟岙儧ሑ倹ݖລ案㣯㰾捣䜨䴗១ඤ柜㊋ᐲ㶹䜤࿅濁塸爊ྃ垧੠㸿⡘ԇ夘Ꮮᑅѷ省漯⡄犖斩滨‱ၠ粣梦䤓Xᒐč䂧䀺ᬁ䁜ᬠ⛀ᰠ၂楘撞戰䀱ႆ⟹䅹὞Ą瞺ள絇䠠堢Ⱔ渧攂ᠫᐖဵ䂥Რ堿㧂᳐㯋̇眎劽ᘦ㤌ثㆢ珲粭˨㵴چ永⩓据檡書倡⟲ࣤ⁁ほ䂖澢䕠༤癣毀痠㱤嵟♥ᰰ籑ၬრ¶̠̀୽凛璁牋ᴣ㘫琬䁆㾄ၒĐ‽Þɒቓ尠ᤠ០缢伤瘢1偒䅌Ρθⁱ翳䅧ⳮ㦿䐤煕ᰰ硔࡛ᡰ从ಶ㭀Ј᳓懐㼱尢㐐嬮戻䁔࢝炙໋ᳺ䞂୹槓任ઐ㎡岇嬦匽場墙䠬亳ͦ㬼Ŭॳ犛啮㈡畛䤨澜ᜨ䂎䢷ئ೦㹌玊૰࿀⛯玢䴣⚑䴗ᨉ㏋₭伌愲Ǽ皙櫰ᅛ啡р‥⽐⤴䨄珝ュ曽ḛѭÎ溁₇䮀↿䊑ẗⴃ䉓吔ࡆxⲠ٬緋ᵤՐỮᖾ琨噯ȸ׭㎿㍎࿊滔䍅㩩砕幀砡殏༻↜ৢᡑTᝤ倓༾ᯢ灥枱敇㐡咼ᵟ⒖ᔑ䨔叹⠙儤漪㫂睩沠⽇ۀ㊼՛䪗!⨇Ꮐࡌ⺙ἨӴՉ綫紷祮⛃ၡ互唂簺同傀ŕᾼ㦤ㅐ˳泻খᚿ׾潞㐰䬏淒㮄器廱㦙୅繫䯠䶠塽ो榔傯䛭碓烙矼䀱㻸籩憽喷ᡮ倢䣞ᯟᔒ恂⢘䂦䂺З炔缜ዠ㉠ࠗ䇃⃚怦刢ᩙ௪៤䄘徒㼼瓩掫畨ἱ䐠䵤ビ氵G৯⟯䈈ἑ㻂童罫寀磎僀䅧㊝➑ῇ௔埴儲嶅㤴紵汳畓ᅏ᱿獡熝⬇ᗠ䮩⟢〒庩㼂繅矴ఛ⥎㉼㕘⒘㔑ೲ䯢㰆位ᵄ盔璥箝去❎㙼峛斞唎◢⎬ថŬ幄ᩒ㷤᧫丷ំ奠⃣㏟宂䜘䗽坏俩᳷ڼť摸േ᫏㥾क़疐欈嘌䐌堜⺄䇱㿚痵榫呷ᛎa嫝痟攁ᗷா᝝⺮Ữ㺲獀ᆋ冷⇏੾䵟包ᜄ母ោ砆ề㾒ߕ惫䃷⵮⭽囚睼㬂ᔊ䑦夐儌帍夳㇖晿㪇࣡⹾仜粮㬒ᘈ去垑⽚幑㱅୭恫哐㿏տ廚㎝㬕嗰䯿圥⼥ᾕ㱘熶濋塗䍏;䗾⦞ង㘚䰀Ⴚ⿘⹃㵤癪漻套剏惿ᛚ䔥䜀Ꮂ客㟔⻖溸䑆痾摃懷ᢼႁ痛斚㮂ᘅ氆ᝑ⽨巓㶄磭樋痗㫎睿络㖞ጙ嘓民❜潾峛㬲燩栻僗ᵮ⋿凘⦘ኚ෸氉㠘䞅廞奤祾槭堠厏㝾嗘掞圞仱ኳ㟨⇖嶤䒠âஃ兗ᘮ䒷㏝䀠冂渒か坿⺍帓㬂羍緻揗嚏ᗾ巘綜望痷尚坞湙屩㸊砽楛䢗粖⍼哚䮗܊ᷥ榸眴䝰忆㩎皭榋犗ፏ⧾ሼភ県ቄ࢝㞄㠓幄᩾皍犻糈檏᛾㻘算䬖淵㰂圮澊巷㴊瓵櫻海῏廿姜Θ᜛剐導瞩ལ屫㭔竅粋睑碎狾࡚㱖▝㸍氎ࠉ偳帿孾皠፛憛࣠ᖠ䪼ኟ㌈䗺㮨ྐÀ㶲㶛敭檳众✎ᗼ᧚ᾓ⼄縕簞㞭滙彗㲴篭洛䃗梮ǽ杜㾙ܙ縈毗眱潟彧㣏㩝猭䰠砿࡟ᙚ抜㌗怦寣富Ỡ㺈䟴ӶႫ亳䒦ɟ嫻痞猓昗䯿᝱〜帥㰟㏚ы凐烏対䯘得✗ϼⷄ圴熳仅㹄ີ狋檸琿篿毘㶑✦簶堅⹒嵅㱑灣涫珗ᰎ滽咞玔∃⏣㯥➽湈㺫㣦爭惙亡㣠呞篛ޛ∐㷠㉑䈁乊䉚㡉̉沠Ⰷ庱Ẽ䤡窗甝䐠㏣㯥䆣ᴆԬ炔ɇ欨匰侾竸性ം᧾⠄柤ų᳥ݬ盺დ潻繗禽✦唔␴稉㎶栟伜⁾㺉疐症捯差ⵞ筘皓崋娇⟞倝侍ϡЖܳ窓枯傏繝㼹杚焐⌹ᗱ࿝㜿広㶾痽⦇䑳᧡㰣瓙䄜ላ嵶枪㟨ᾕh禠؅柫䍞㽏᪡撘ࢠ刞娈⯓ᠭ⁴㽶ɑ箕愛寀ⴿ໯偺夐㈅㨫栚㞏⼹庬࣑灲ᴘշ䴾啿Კ㶚漑搞ࠒ瞢⽼㽢篡爃砻䐗漾市ϟƭ〮⾭᷅悡ῧ伤砾竂竳塯⳯皼撞ᖘ̕樌炗✩῝ᴲؔ灘啇涛码᩠罛ڟ━᨞⟖恥Ὸ䊒絉繳绰ڇ癀൝ཛ唒ᘘ姹現俰⿯ὶ㼌痳攓佯焠涼ധ甘嘇娛㎱侣俦㽲窶྾泓廀⒗ⵟ՛ᄟ㼃௶彦⢲ᆧ笃䁦縝愲瀗⥡孞Ꮫ⌙戓׺枠丧ẕ峝ᵌಶ瞇恻½廝ႝ⑖琩珤ᑟ侎Ὤ㺓㮥窝渋稗帏໽⿜⌐ܔ䐄䯎矮帨↺磠綫櫷磗ᨿӝⵙ媞਌䯰䂟៱‎䏑Ω穎嚷䭘ٿ纽㽜礡䨉校➼侼幗Ḵ羬牳敓畀Ϯ啜盺᚛⨅Ꮱ㏾濝㚺㶶㥌祹緇䶇祿ᮿ᭚⬜ᨆⰀ栕⽊录㶬綩珋杸એ㧯ᣜ⶙挕Ⱖ稓硛杭ᆑമ碢㐥搫张ጱⳜ 䦋癤䶴Ằ⽸ᶁⶽ䞙䆖匮؆ؘ捖幧崟㳣〻械૯‿㸿䑽缛䌃㡂樝埤澨庡缁࿾攇姯椿䗝⺚֓㪱⏸⮪ぅ澾㷸繑罥獋皯⾾穝䆟㴑؎ᯭ௷但ỹᲖ㽑癵缯疯≟桝ᷛ㴛眒ᯧ尘」⸸翗䀖窋毧炗浮玼ፙ瞟䘅緬ᰗ矜㮩㶐э纘ੇ䨏⩾⎿抛ဨ䨞䰒⠟࢕彷⁖竩竢᧗幯图㳞犚䚟昋寥⟁⽁矓᳴篬灛织爏տዞ枞䬝崖⯰枻ῳ彧㲊羽獛熗徇庱⍝ݘ土儶ᗷ៩佈弣帑篋ਛ熧砏癗ᘽ䄜侔㌕㐐ߎ由㿀縑嫥烫漃砿嘏溍ጛ橗⤉缆⸎᜾⽮㵨磙繫恋刿宾䭣溞⤚䈕␑ပྩ弨缁突㵧标爗᫞๝淞ᖔ؊䠈ឺῖể㾦美綣疫䬿戾㇟᎚䴟權㸚៙末中ᴆ耎竘ວ䆏剾ኜ䮚䨚帆⠅㟙ᾔ忺䉉窅琹疷景⛾᳞㔜๚愻⟿៮潤䄥㴖繓眼瓯羨䇾㞞ⴘ甔縁柤矙⿯忚㸬窝紇盯䌏敿溞䗴稝嘝㟯俧枘ሜ羰紦絗皇哷㿖二㌚穕䰇Ꮊ㞠὘伮汃祫簳俄㳷栾秾ෙ忝䠐珰㠋Ù㽄㾼禝炧磏粯䔶睝ᒛ−ฌ巾篲Ὸ㹞㳅㽜࿃簷使⚟罝寜̜㩘ఛᾢᾹ⻙绷㰋笻溯䊏回䧝緛徑电గန澓俑耑糱บᝃ得䦏玞䊛ਔ尒Ꮺ濪⾋㺉㺍绍珗祯䭏罯ෟ妞ᔕഋ⠛㟽ἷ㿛㺆㣓羗揇缻煾⏝▟嚓ᘊ柴௏㼪廞耝絵砗溗恟⵿ܞ疜ߐ儕扞堘⢏䂭㼎вŞ玐㜠淠堢ᐜ㿙甽ῤ㏘y繁纑紦糏硏堗⿾盞ーᐐ嬅࿬篸怎忀Ȑ礠*4ව㭡⦟爞཰瀉忤␓㜬罁㲀砥疣柟紿㉟挝沚ถ᠔㟠⿎ἳ㺿嶄ᤩࡇ籛愗增㩾ヿ㠚ஓ৾⏴㿽⟤ⳏ纏義熳䱈㠠埡қ笔㬏䀒ࡣ羄⿛罵稄疧濟揷Ǟ⳽䠝䌜搒⿻࿻睆弅细缃瞫扛䓀䘞䣾ヽኗ瀗‗缒堔ȑ䔄+‐䕔┑ဠţ䤤䘕笓毐沦䀫႗䘒䬢研嘐戗ទ怕琗砒怒䌒䰗㤖㘑㤕㈒ဗန䐗ถ䘕礖䚐ᤡⰔ紡㾕倓Ҥ㨠气㨕᪐കੑ㾔㨥溕᪓アⴧ⚡㾕ᖗァ⺕᪕㺕䨤箐⌑㾑䔕᪔)଑㾔(䀤ᔣ瀫ҧ䔡稥䨡䠪⠫䀡⠯䠬就㾖⠭䨠ຑ⼕᪗㨧洡㾖瀧䠬⠭梓ᠮ〬煗ᠬ梢栩堮ሣ弓䀥࠯榓們ԕ⣔ⲥ媐䔔崒㪐噦䨒ᰗㄧ䨖渔㌓ᰕ⨔Ḗ尔⚕尗Ъ⚐㰐ᨖ帓眓帓㰖㰐簖娓簒嚑簒伔㚐ࠑࠔ皕㨔ࠖ⼒稓⼓栐耓云䴒᠐ㄗ䴑嗗㇖‭䀬犦䈒䘓⮕+␑䔆吭 䕖瀤ϖ℡㠑沖ṗ㐮淔琮昗∕ܔ或㐕怒䀕క嘔㈒ာᄑဩᄑ䰗䀖⪔耒倓挐屖〨〬៓圑㾖笣ᅑ㾐嘣#䢦░㾒䦖〯栭䊐䠪㲕㠫朒┅耑ؐ吩↔懕琨⚓缔堒焓㬗࣐㰭ᢠ䕔,岐璠‭Ґ沢簬࢒岐బ怓ܐ䰯ሓ఩愓Ȯဓ䌑䀕ါ䰨漕Δ儖狒਑耓耐⮐+瀖簪㰨Ⱀ瀔坐Ԁȫ娡⒕憖炧ア琨㦓ᦑሪᯔ澑昐刣ᐗ䈔㪖崗᱑吓ᘓ吔㴐怪ప怩఩㮑戔紐㘒瘑紐ຢ䀡栠咒㪒ࣇ傡尲䰭砑怨刕ᖔ夔㘔琕紑ဖ䜓㞖䈮䀑㞐ာ䰨爖ᐬ∫✒倪ؖⰭణ瀦〫䩗〯䟐䩗瀮〮క᪑䚑ᠪ璥᪑༕〮嚖瀮≦〬搭ᨫ丕䎗㠭௃䄡̕ࡡ⺐窡戢ሡᨭ।璣犑夔㤡Ḗ瀢璢圣▣ఢ≷䐡੔ḣ娨⥑渠匠㒓䀤┦أ委⹖⤧⒡䠢䟒ሤ砪᜔䨐ᰗᜓ⼐渐Ъ渗%ᰓ┗圗渔尖攒ḑ少ḓ㜒䐫樔帔唒㰔㸑㰓଒␫娑㸕␫㸗娕␫㨪㨒⼑㨔伖搩ᰮЗ♣ຓВ井䰐Ⱝ爕ᢤ㟕店庒䨕攥䣥ᕑ珑㜔洧碥丠傗ḓᔑ斤澣∭䞔懒炢䀥ሯ吮侑㰮堗ࣔ席ሮԆ㺠纡☒—‬࣢☤昔ܔ猴బ㐖宖怯㎖垐ဖ⨩䌒㈗䜗⨭䀓ု栐倮ⶒ倮䐖倐ਓҦ㼗堯寐敓ᣥ᪖ᨤ篕᪑㒑㧑㾕带氫ҥᠩ⠖ᨬ㠮㠬ኑ㾓⊦〯ᰒ䠬堢㚠™䠫窔愩圕᪐窖儯ᘩ㾖ᨠ圔儮焪ᄪ瀩㾒帕㨪㨯倮भ朒氒稩氓媖⸐匕砯ࠕ䨔嘩ᰖЭ嘩⨗嘫⨒㒢㘨䐩㘫Ḑ眖Ḩ瘬ᨗଗ眑㰗㰗瘪伒อ簔嚕อ甑縑搬丮央丫䤨ᴦ䆒䊥嚐ᬓ䠑ℯ⼓ท互䨧檑䐑尮←树㝱㸮縮截們䘓(沢Ԭ␗ϖ⣧㺦⾗兓☔殐刢ᐔ猱ᐕ刯昗ᐖ䤪向崖㈪帥㈮ܗ㈯縩ሑ琒䊡爫㐐唠琔ሑఒᔫ瘓琔刓䨯爨⨬䨬ပ䰯Ĭ徔䄫䈮⌗ဪޕԫ権⸬℩Ⱝ〮〩娮ℯږ瀪ᔖ瀬嘤㿕䠪ㄫᰩ䄠䠨ㄩ㾓ㄯ娭भ梑⴨屗焭摐洮⣢儨ጔᠯة㾗ア䀡两䣧ब䉐砯ਓ民䤮ຐ㤮⌢園┒⤮㌕Ъ尕猖ḕ埕㘩㴯尕椬㰖ଖ㰔᤬␮瘮␨ฯ༓娗ᤨ㚔⬖縗อ縕搪个Б崫丬㊓稔⸭甩椣ᐮྕؕ᠗㇕䔨堑戬㐬瀑䔂挨妑㵑䀥⢢☤刡栣儤渠礥簪ᮓ৑ጪ刧ጨ判匮ទȮమᔫ㘓怑Ĭ䀕㔬ต䈩㔨瞐們横耕丑᪗瀮⤦ᰩ⠷㘮࠭丣弖ᠫҤᨡ㦖礬⺖〩撢呲ⴣᮢ⢖䴪眗䴭紥䴪പ࿕ࡦဂ䠩䰄堥ሤ㊔弒䨣಑ᠫ⴫␮Ẓ嬪溑य嬪ᄬ堭〮㬨尭ᴪ尫Ḫㄗ㇖ጨ嬯匨匭䊖␑挫帯Ԯ墡笭ጨ㌪ᄕ穑㵐㠓䔪絕㠖ṑ䜨澒ᴗ攨嶒嘕Ȩ樯Ȯ猨䀒䈪㤓怫ࠩ䰩ท䈬礪∫插ℭ梖〬*ϖ⴬庑ऩ圫फᰮ焥⊥͒䊐㜩•䠑槗㬮猶尮᠗⌨ⴖ【ʥᆐđ㬕ⶕ㰩䔄✬ጬ⾕瀣ር䄓⾒伮Ȩᔩ研į㌨䈬ตĪ⌒㔭猬ᜬ甩䄮用䎖狒〭᪗ᚡ䴫Ҥ䬨ᴮ䀥Ἦ㒐ਤ㰬Ἢ縬刣纶攥⴦㨯溔ⴭ䌪䠮䀧堮੗咧ᄮ䘡㾒᪤㊤㨠渤护ᠬᨤᄮ⣢娯愩缨䏒᪣柔ߐ圭帢ⴣ纱枔䂮⣡翐₮堮€气稫ᴬ笫ؑ㝲丣伬ܭԭ戯绑䔇悭㘦ԁᅐ瘥䜬㝗䜪ቴ傯᎒✪ܓ縬⼪爪ĭ怫刓⼮䰒朮䰮ฑ⨮䄮樭䄪檐ᨩ欫Ҥ䠩㾕㦡粐ब瘮圭嬬洫圭∫礮䶔懗傩⮖㰭㬗帩䔁⢬笒㷔ⵕḢ皦傯秖琪ትḦ炣梯憔キ縩㌬爫㌬ᾐ猫朮㔪漨漯㔫猪横⸬ପⰮମຑᑥ㜪㜬࠮〨稢䴫ҥ䔧⊥®Ე䀤䢪Ү䢨फ䩔‖䒫ࢮ਑ฦ眯ᐯ礫ዑᢪ䀣᢭⢪ܯ⢩ܩ㒣⒨撮梩₫瀖瀡Ҧ匩忔.ᒮ㌨⼫未⼭墩⼮木札⨨䄨⌐㒯炫㢬ࢭ倨咮娬๔欪堭ഭ欭ㄮ㼭ࢨ⴮ℯഫ㬪您第⢫䐐截☥䨤璬Ⴎ䘖Ⴉ⯖墧ᒨ䆑涓瀓⸪ፗ㸫簮ⲯⲯ漕⽔咭✬怮琑唯オ⨪猪㢮㒪䄪ᜨଯ㒩爒䐔⬩丕ᜨയ倪മ璫焬㬭⴨粩溡㨮瀯樠᪢䢬ẗࢫ暑䢭Ⱞ嬨ᄬ娨⠭ᄪ缨ᆕ䠯䂨怤₯⧓䂮℧䊯€娭⎑ᠮᨥ═⢖瀢⊥〬披&抭披ನ⒪‧ᴭ氖砭ᜓ砪䬣ㄨ⤯崭圖⤯ᰑ┐㘯⨐椪猕䚓尔⚔䬭䐪瘯䐭㰐㸒ᚔ̭ᤩ̨搯̫搨丯㸓夭䌫ᘩЗ䌨亗В⌮ஐℭ⨦⺐旓⺕悤䘪瀩夨ᴡ粮犭଒㸖簖ẕ㾗ᖠ沩砭稓丮ᬡ䨒渨纒⨓┒䉓㌓媪̩㼗⸣㼓❒❗㲐↔䆒甔Ƒ㪮皔↔䲪〗㇔)᪩Ԩⲭ挫戩‑䲮ڭ瀔䚮怠Ֆ伫洗戭沩嵗伬Შ爮ᲫȮį墬炬ု怑炯Ჭ㢪倩ᜪ᪑㲭᪖㐆〮愮ኬ粯㨯⴫圭ⴭ嚬梤बᠯ䶥㨯䠨悫㨤䊯娭㤬尪眩您挩㝲ڭ䚫㕑帬ēکႯ簪⚫䚬☗㼯䚮‖ᮐ咐厧‭⚬ᔩ㘓㈔暨炯Ჭ暯札炫į猪甪ᚮඕᚯ皧ࢮ㚣॑氮㸣†㒒堪㤪堨⸥匧堯䬭柖〨䱓䴮℩❕᪕栭儦〨纮庯㺨栭䲫$ү啒洮Ҧƫ椕ĕ⊡纬ᰩ㙕⬮ᨣ㊧堩㪑䆫䆯ㄯ䊭咗䆭严⊣甬ᠨ皩㾔缨樦缮〬㚪ʭ䢪Ư嚩嬮儮ಮ洭಩ഫⰨ屐ƨᆫ喗愯洪枑㠯圩ኬ•⒫⌭尨Ԩ受亩ڨ㐮ܪ㐫৕熩Ȑ᢭䏑伫䘔攠墨劒墯⚨末⺫Ჩ末咫暬⦮漨ࢭ漫ஒ㲮ሤȨ璤ᰭ࢔焫‧イᨥ䨥ॗ堭₩㺮⣥䱓↨急㤦䙕᪐ڕ染寐ᦫ㺯璩璭ㄮ䀣栬಩ᆮᆩƭᆯ৐䄕ē撗愪㔕瀪㺭㤤ᬠ礤氬ᴬ煕䬪ƪ粪檮ከ⢩眪熭榔䦪㬒撩༨梨沧⸣堗檑笥耇憪沩匮墥斨㼭匠ᖨ怒咯✭⺭Ჭ瘑⦨岨ᜫ炮岫溮㬖ࢫ纵悖碯䟐㼪㠮ᜐၡ氮怦䰇撥Ẫ㷑弥㲮比儩栔䴫欯䅐䆫簑憩౐⧑ʬ㨭ᆫ〭璩冮崬ㄪ欪ᄫ冨䴮ᨠ禪堩栓栫璪ᄪ皯娭㚨䊮栭ㆬ▮⒪⢯㇑ᖭᒒ᦬༩ⲓԬমᖮ礥ᖮ瘧憮Ԅ匮ԥ搐ᮒᢪ㗗㤡綩縮䦬喭㌩Ძ墯⺫喬溭ဓ喨ᚯ䰐碬榬䊗᦮⪓榭岦堳䂬咓…ࠦ䳕䚬Ƭ梥堤禯珔ί堩ᴪ嬫妧堯㔗堬ᆭࢯ↮綪堫䚕⠬ή↭⬭ⶩ㎫ഫ႕Ꭹ厯䊩禦ࠨ冬梡ㄭ䴪呷別⚔儭稢னந䏑翗஬涫®㚭᪗☫㖯㑕ᢑ瀪࠯ࢫ匩䮩ƫ䖩䊬疫㿓娥䲮〩∩◐熫姕眬吩㝶綬㶨焖㶫挨沠宨ᒯ玨冑亨縩㒧䞒刮✮ギ咭ギ⼮炯夒岩箩䎩㒪㖩漩ⴗ䄬㮮ࢪ庯嚗堩ဤध堮攦ત庮࠭儣㸦⚔玮⣢ᨡ淐⢒⽒ත㷔嘡昢ᶫª枮↮ᰭ㼭஫ⶮ厨稫ㆫኪ䤬崭᪩䔖䪯砪窔⤯劬㴭⤫Ш紬椫㴮椬紨ଔ瘩紮瘫累犮༑ᤨ縕娗␩ྫྷ㨒夬䌩夨䪪侯夯垪䬧㤭猐䶩༠礩岯亓ޫ䴑⒨,㮮ຮ༮焗,㮫燔䤵枓綯ሯⶖᾩ䈕ᐗ┯刭䤑ᘑ支ᘗ吕ή墫㤕ᔭƓ成㔬唬⨮㾨暯㘗琔瘐售ఒ羮㈖暬䰮䎬漬㖭⦫㒯⦪ࢬ碫ⶬ⭒ⵐ夗碪ʤĥ䞫ᮠत⁫妭熮娮纣娦嬤模⎖ឬ㬔֩䟑㐆ඣ洫掮ሤᎭ崪मⶮ嬯ឯ⴫䖩ⶭ洯಩皯窯耖笨徭澮宯ڮᮐ徯抐㲩ᾩ⾕傫侐࡬徫┫䈔ᘔ吔㈮֕吕∓㈪⺩ォ墫嘗箩o瘐ဗi溫䎬Ⱜ倬⪭࡯ޮにㆭ਒ᘬ攬助崩劬㞫助┑Э㞮㴩樐瞨ᔒ瞬犩䐬फ瞭犭瘨̮ྭ㸖યྫྷ夭伖天ⶩ侨Ж⌢䪪碭ຓ港丫☢ᐪ䁪⪬ీἕ᪨䑨ءᶔ媮⌦渫䝒纓媨ḓ॥皫眬ڭࡪ灬ⲩንࡨゔ憭ᒮིؖ昕┫昐䡨吐㈫微㼐㾯䡩厓έ嘑爪㔭⡬㒫㔬岨甭溮ޭ樮஗樬碬᮪ጔ⸖垨劭⸗侯䤨塨⨐㴫渐尓⤨樖㘬瞨犮䐪紮犭㡩ᨓ犯ᨐ硪娔㪨᪬丨㨕硨䌪ѨѪഔ䪫ࠐ䱨䘮㺐⌯䪯䰮⌨ԕ䑯⸬匔温⑮媭渫次咣癓㘡椭亥ḫは∯㇗ᑯ䲯熮撩㶩㒢ؒ綩瀤矒࡯綪ה䉫ࡪ周ᘑ呭微吗呫攨箪喯垕㑮䎯㑭木䰖㢬㢪桬們桬ޖ⠔稧桨▮氖ᡩ垭ᡨ屮偭劮䱮㞭䱪㊯䱭㊬䐯㞩Ⱪ瞯椭紨␬ྮ甑汪ફྨᱭમ搩ᱫ㨐皓侭Ѭ㔕㪭Ö佔㤬䞨䚖䬒䑪倭ቯᖡ⪭⺗ẓ㘦庮嬒▪澯㇑⩯摭ສⲩ㒡⩮䚫儮⚑༤㺬ᖫᒫ瀗ᩮ㺧–㦒微呬攮䡮∕䡨㴑✪㑮羨ဪ扬猪䎯⡯扨䁩瑫⦯溩䉕ƪぬ儩粯愯⊬嶪ᮮ摫ᮮ௄-婬婪ɭ帩ɩ宩沩䲪♭㙑㵓ࡠ簪婮ཱུ景琯औ㩬≮㩫呩∗㩯≮㑮穨紓㑨溯穪瑩㢨⪮桫䄯瑫用ᨩ榬⾖〨殩 ⢥᪐嘢偯䭖㷑㾖栶๩䙨䤪剫౭ᘬ䩨嘪䱪Ь㉯┑塬㘪䐫㉫塨牯樑㡪ᨓ㡫ᨖ᤯牯ྫᤩપ搯硫⬓ભࠑ⼕剭䪯ಡ屨∨ᝐ౭布䑬劮㱯㺒叐ᴥ㴨ؠ籬Ḯ籩ḩ㻔熭橩㝴᙮ⴓ⢨斩撬†ŭ掗橭ᑮṖ஫䉨呭䈕ᙩ垩㩭ᘕ攫䡨穫№噫㴑穪暯噯墨桯⼬ቯ㢮ቩᐫ䉨ᨯ橯ࢩ縦枩溣晬氬䶠䖫Ҡ判娮ဥأ䂬ㅯᆩࢨ㲗ᰩ梩┠ᡩ耑ጕ౪ᘑ剩乫剫乮嘩䱬⹫䱫㞫⹭⹪Ḭ牫䐨汯㡨બ硬ฮ硪੪Ṫ侭੭Ṯѯᱬ३⩭猐㨑昧䄠尐ᥪ⩮஑⩮⪫稨ෑ䅯䣀᥮橮嶪䲬振橩♩ຨয♩㒦䅩ᄨゖ⾬㿔䅪ታ⠔䶭䅩ᙨ攨Ⅿᙫ㩨嘐⡬箪⡬慬䎬ޯ箭慪炪٪䁩ٮ儗ᜩ涫祫䶪⦡㦬⾑ឮ冯厨偨஫公ឭ᪗䄧撢䤭ㄯ枬梢⴩㼮瀥⊢冮⣢洕⊣ᕮѪ啯䒩₫儨啪ಫㅯ玫儩儭䠫儭㘯娭ؠ㒓㚩稠൮◑ᠭ䨡ᖮ䙭梗൫㶬䵭堩ㅮ娬䉭䨠弯䉔⵮㕪Ꭹ⠓纰渠ᆯ㤧㗑㾖粐六䖒㺫⵭䦧缪ന娑㾒ᨠ㢑ᠮ涫浪༐Ŧ⎪湪㠮㸢ㅮ娫嵮畯䟓嵭Ḣ煯ࢨᶩڦ皭燲垪砨攢䀥䐥砦璠ౕ祩⾮⪩ᘭ%㌔䍫㒣䠁淒⢑䩯䍪礫枮⍯䍮栒栔㤦ἒ⾯⠖倮瘯䨗剪嬢动㉪塮⤯⤩⹪五澩嶩㝴捨ᩮ㥩灨沤捪綨娖祪㗖㰐㩯࡯䅮砬Ⅿ徫≩䦨Ī箯̒⦭箮瑫h٬桮㙪ቨ榫猷偩瘬ⶭ圮禫塮〨敒㌮煪ᮭ煪ͬ吐८稗ᡬЩ२⹫嘯७填㱨㡮ⱪ犬湨ᤩ牪汨⥫湪硬੩ฮ੮ṮࠓᱯṬ䩩繩ᮮ▭嗖㰑,㍫ຮ墠㔐傩抬࡯䔮ࡪ睷䠭抮᙮獬խ獮թ㈩Ⅺ噪穨慭噮扮慫扬㙨ቮ䭨ᅭ䭮ᐇ楨ᵯ兮瀬䆨絩㹬優兪枑䰅⭩兮ᨪ浮瀨㕫畬儨㎭㤪妮㎮㝮癮㵮ㅩ㵬焪抬䝯堪౫ᴪ歮ᘯ氕䤭副歪嘩圗፩㞩᭮⹯㉪䥪繫椭䥭帔汭湮㸐੨甕̬縑伒ᱪࠖ䌫㭨ᐩЗ杬ᥭ綖渣㝫䩩֩紬ᬗ㤬筪濓奯繩ݫ熭♮ŭɭů彯灬Ⰵ㲓ᅗ㍮掕両稠罯䉫刬䡭呩≨噭լ穭䦩❭扨⦮䕯單溫慮杭岬ⰕΔħ㨧甫倪䷔ᕭ枩ᕯ愨ᕩ㼫ࠒ䬨㵬卨ᡮ⣤┑ᠢ▕䐤᦯絬⒬ཀྵᡯ౬५ཪ㞬佪㉫㌑佬䥪椨孮㡭瞬㵪⽯䥪ྯ孪⥬㭨央㭫⥩ṩ䌪楨䴗䃩䠦⃭礩橭卨♩罫罨㍫♪㍮ⲯ䣨ࠁ涑罭ઢ眒罯戨棨刧樒獨≭䝪ᘓ獭≬❬୮唩㑭❭穮䃨䭬杬ٯ慭岯ቯ⃭惨ᠨ敮洨㕭堡暐副㠫䙫尭摬Ⰴ棨㽪㥪⣨ݩ㮭棪传毒楦棯ࣗ⟖Ω䙓䅪ᣪ䡯䝮Ⅼ噯ᣩ⺬扪壪慫穩慬䭫䃭屯䎬ᅪ⃯䪐璪怡•൩两䪗䩗娬㊢ʒ൬犡䖮⪔惨㕯⁨ᵮᵯ夫坫ⶨ㝯๨ཬ䤮歩䍮崭ཫ崫፩媪佮㉨䥫᭮猗ロⱪ孮牮⽫瘫烮̨̭࣫⥮ᱩ࣫潩中穐䣪䣭〉筫繮௅䓪ӫ澭༨沠ᳫ燑栒↯晨㏗ᳪ渠⺮刬周ê≬∖éլ㾫ը扩㐔䃭喩壨㙨㖪䭯擩㙩礓㙩⌮ࢬ❗倭˪ᄨ岧倬䋪玭ⶩ敨ᮯ倐乨崪乩ཫ僪೯乬ル५೭᭫㹬䳫㘨烪牯瞩孩⽭༐㭯⽬Ṫ潨楯⥭࣯㭮稔幬⌯糮⸮˨㱬ἐ渫㺕⑭㹬Ɐ㹨Ḩ栖䥮繩卭彨取峪⬬⣪㽩㥫烒૬㶑晩炥柕ݫ䜩䉨Ԅ㦡䫯置徬î≮攭ᣭ⓪㾯è擬糮o❩ပ䕬ဨ㣮䁬丕Γ幩㥗˭梔嫨屖䋭梕嫩埦¬ҕ㓯₢ឨ瓫䋨歬⋯ኯ煭僫歫⋬᭨拮᭪择ヨ䳯㊫拮䳬烮孫䳮汭⽯湮⥪㭩⳩潭夭侩ѭ勯Ѯ屨⸨㋫᫯㙮㋭垫⼒媩㹭ワ㱮狪籮瞫狭磮熬礄⫮䦔ᳮ灭ӭŮ䫮囮Ԁ㠖弮䓫༨ʦ弮䝬ᣩ循㳯⫩í㳫ê୨䕬擪䕫箩䃯暨䣬╩倗ᚭἠ畬厢挔嬐欪枑ؠ৖〨ʦന垪嶭繭䣬礆㛫晫埒宨ᑨ✯㛨簨比䲗㤤搧娧㗕㛩ᳫỪ䀠廬औ盨㳫᙮㳨❬櫫㳯Ⅹ櫭୨㢬٭壭糫擩幩᫭⃨洖⴮㼧ᓪ☥Ⰵ㨩哩䢕Ⱟ哬娩惩ၬ匮䰄煖খ磮悫籯ḯ㇖攠稧Ử廬ů▯澩廮懫廭懨䕐Ꭺ㮮沩㒣ᇯ祩䝮盪攪㈨櫭ëⅮ❬绩⡯櫩䈭擫䕮᫬仫ᜯ珕䠔摫妯ᅯ㫫㣬梡䪣愮瓨䲩䣨૮埑堧溔㥪ᳬ斮墣ᇨҒ俔峪ቲ֖凪盭⫩盯凫盬㑪㇮櫨糪绩扪绬᫬樨仩㖮狔ᨥ仮↧惭䋯㎮〩ⶣ⊧庯檓ᠤ䙬垯᛫዗⧫䧭囪ᩬ•֒搐㬗ᇪᖩ㒢洖⫪㩪թ㻩⓬㇫✨绬᧭㇮擨杫绬燯᧪ବ榪㭗䊡癬ჭ⇨䧭奨ګ悬ש૨ᇮ墥׭憔标洦廮墠䘣ᗫש獮ᣮⓨ㑭Ⅹ䗮㇫䗫器◨᫨燪᫩◨⎩㥗嫯ࠧ粭摕痩稧痬滭泮滪䐂嗭đ囬ừᦖ嗭㗒┫摨嗭㥯䷩礩嗬⓪í盩㳫槪㗨᧨㖔䕪䃭໭续䃮◬曨⃯䄫桭䁭ඨᵪ早ಭ敮Ἧㅨ㵯睪尮僮剩端ᘪ२᭨佩೪ワ燩㊪卪Ⱬ۩䥩犫䥩湯䳩䛭ዯ汯䛨勩੫ⳮ⛫࣫㷫勮幬礪⪯狫旮௅䔫摮秮䷬⑗⏩ⷫ䷮暑ᑫ搗䫯ࣗ㺤ɨᣪ㻨䗨淭㻮䗪Წ໩㾮໯淯୩糪ᷬ痩ᷬǬ⃭幮曬榭仫⶯⻩溧坩啯玫巬梦ᵬ㷪眮㷮⋨೭⋮ᰔ塪緬拮ロ緭佫ヨϨ湨䛭䳩烫牫ϯ烫ዩ硪࣭Ⳮ㭭䏩勯䏫⛫䪨曨ǯ権⏯どⷐ判ɫ筩ӭ秩Ꮻ甮Ԃంש忖㯮昗䔡奔䗒恡ᠥ₡煕⣐⒧䍕௖攂翕&㯩噑㔦㊁๔潓㨧䯡筗⇪笪Փ㯨⧩㒦㯬䓭๑㯮ཱ俗䥕᷐䘡․ἦ䤠篫\"篫㊡篫⽖䔧☬昮ྔ⹒柯匕䍕པ榭啖㣠积ᅑፒ䙒畖⣬凨老㵒丧䪖⏔ⷬ‥矮熑珕᷐埩䀢昭䉱昫矮ᘣ柫㔧篫䍒ྕ෪䧪⤦修ᳮᗮ俨沑䅨࿮℡ᄮ昕柬ἥ䌤狐⿮㟩☩濪༡ūῨ䕕%⧬⑖忬䒓埬߬榯ฦ⊕ᮭ忓碢Փ忩ŭ&Ԅ梡忪睳翬目┦ઢ咤┦ਬ悔ἢ䔡提創௒佗佒寕$梧ߨ䡗⁖忴恖徲߳ᅲ竓ṥ疤⃓ᗑ砵㺠秐≒ᚕ珶㻐寯⇖㊕嵔IŬ梥翫翨࿬⣀槮O䊦怣J挑ᨧ㋕ࠠ㆕丧ェ䐠冒皦ፒῬ併ޓ䁋䷐⁍৳玤⣁⁉姴◲浶桓ဧᗣ恍嘠䠠၌䰂၈ᒔ৑၍痓၎䗶䉵早䯒偉㟪ぎ⟪摖Ԁ!ႇ朾᩸ᝐᒯːᓩ宠᜛娛撢䌐ᗠАᕍ̞ãᡯ⯉䥣㥯᧺վ᣾᪯墠ɸᓨᓐ䡠䏸歖ᩦΐ䄆Şٷ䡆ࣰ䂺掸᝼ᄘ஻ᨖ᧲槔ᨀ㫑䨈ᓷ⯧曘焸ᓆӸᚸᙸᜤ瀠)ⰵॉ䨶水䀵場怢ᰶ㠷᰷〢尷尶е縅ဇ氅൙簵⨱漺ȶဴ䀡䨶Û䠶粇爵ʺ⨶䰵䨴夺夸ࠆဣ㤺仸䫦b琩‶㓥䀡弣睛ҹ⤺∡壤І᠄濅᛻牢⒅秘將☷尅殅ิ☶☶ਅ俥㯋☴昷⤥昶ㅡ縅禫ᘶ嘵斥㨵≠⏙㘶粅瘶淚ีี堄婣⸴⊹倣ỸࠅĴᑹ禩㲢Ώ੢➸槧牡ࡩ挤㘵䁥ᩡ愵ധ曻‶ባቡ⨑垣嵣夐ℴᔻ杁ᔸ淀ᴺគ☑ᴻ籃ᴠ䌢䖸徹猲籀ℵᇆؑ㴺ὠ竣堫搡桺婈∠〉㴡৳㔣劢䊰ഢ昐䴠␢䒸␣Ꮊ牸㎺戠椡塹灹嫠ႛ悠㐛ⳋ头崻㺁活䔃䁢⯪`ᐷ墡礶⬫ഢԶ⡠罠䔴罡䔴┴灹┷Ⴀ䠠ᛦᛊ渨ᔴ㉃⿅晛僸盺竹ʺ䄵縶ဢ䄶殸ں俧䓥᥸ኻ⤧換索䶧悺❣岣簻ሡ祚撻猢⺢ᘵ㐅䰢⌴呹禩ܣ占䫺⦣占怆稴殹ᝈ簺父磩紶ᴴ秳匷ึ紇猷ʓ儫耄ʐ䬴礹禨奣丩һ漸ᲃ愵⼸␵娵ቢ粄倢礣ᾢ溻䬴䃄崨庻堠Рࠆ笵䄷਑⬵㘐欴漹欴儴ᬶ晛㓘旺嬶ࡢ溸ܴ崴ܷ଴䩀ࠆ寣癚๢㐣夣⪹៹櫚✶௺Š☣亣䜴㲡帶稵圷ፐଦ㾣籠༶倵࠻砊ㆊ瀉〶枉㐺攲刵⾺寡ؓ䘓嬢㊠␣怡š徢寻㎸嬴䀄秱圴崵圶⊇索௄ࠆ瘦猛圴䞹㜷㥺̥㐡✷旚壹†䂷ᦢ悶ெ䰷シ⊤Ś䬠獘ࠇ包୚仹娶Ⴖ㓦然⨣ᆺ湣欶ㆺㄶ崠䢴崠焵猣为ࡻ焷洹猱綀䤶à竣䤵伣Ᾱ䗩枀椶墵椶␐ᤴ稃ᤴ擣攴㤶粢歓㤴厁㔴ྡྷ男⳧甴灆ശ㶻䔶┶戣┷䴵攴䨋ⴴஈ㣐ष䪢唶࡫唶攱ᒴԵԴഴ␡ഷ㒶璶攴䫙㲊ವµ㌷Ⱡ⾢ゴ̡ᢴଷ߈粴ⰶ㒸⸵㴷䑻䰵䂻⤥䓘堵⩡㠷⊡产缠䐇ȷ犢䈵倹漴〻Ἣ⽈瀷竣ᐷ索吵⳺࠶痣࠷䕁䚳劢媺在嬠ऀ⢸疡ʺ਴䃆䊶曠ʶʶ㴴፤䊷䊻㌘⊵氵⊶޻㠶抶稶檷㘱榹疋灨Ⰻ桋么㊵䷡㊴罡吶ὠ㐵繛㐵વ儛䌴䰄妁杠梸將⪷ῆ䊴梸庸䨴᪷ⅆ⸴ʓ㚷璻䊵㫚⊴㾢ᘷ㪶␴੢窵ኴڷ㉩ڶ犨䚴厁ᐴΰ瀶犷吷状㐵Ӛવ㙓઴ᚵ㜡䪵∀⪴⦠䘶粷༸ິ⊻㚴皵䏅਄抐↶ືᎥ媷⨴䜡亵⸥抴ᢶ䀡⺷夓窴旈劷倵劷〶Ặ瀷Ẵ吶⚵巀શᄻ㺷暵䲹纵ᚷʹ檴将䘴䃆憴⊸ ದ偪દ冹䯪ଲ൹䯹䭙䩊᎚岌䷳汉4浿狘推ᰣ䩙䩡䪩ᕅ䭙䮢㨊ìì沮′䏤ⰵ䪵䯨ℕરM⅐淵䨯池匕䰅䮩ป呵䯣刢㢩಩Ǽ䶰¡䮥桍䨺泥㉍䪭䮲ƒ挤䃀ţ੭䪥䇁䩖₩ල䯜䅽䯽䮛ዕ䯍䮕䭲Ɲ䭗ȝ䰕䮿劝䩽䯼䅣ઽ䰅᱐ǽ䬠䵭䫝䯌₝䨳䨣䫍䮠䭜㧳䯘崳䭃䨽䭣䩓䩂䲝䯱Ⴓ䨡౳䬖䫵䭣䯫䭍䪣䯓䩣䮲ċ䰍䩛猰ë䩲ᄃ䩾䳫䬱綐ᶃ䮵䭝䯋䪂㢛䯝൉䍓䨻䪓䫁硧䭪搛䭻䬋㏇䬛䫽䭫䮣ధ䭵䮧䩷䭕䭴䯕䬘䆕䩗䭈ᵶᶯ్ూ䶅ǒǻĚ⁐ĄℛᎳ䬧䮢䪂㡯䫯䮤ŏ䰋䫗䮣䯸渏䩭愿䰄Å䫻䯿䯯䪿䮢㦅¬Țℏᡄ⌀¿䩝䫷䩖℠⮠⬣淢⋠⫟䭗䫈ⅿ䩻嗀Ⰰ`⬀⯠Ⱇ䪪牺ⅰ⬀ǰⰀ丟䩾䶐⯠⯏䭀⯌↨⨰⬣䩿䬻䫿䪠ⰀŐ⯳ഋ㉈⨴↢㣥୷䫭䯤⳸⬰⩽L䱻哘⫐⩽૸⭸⯸⭳䩺Ⅎƿ䪰⮘⮥槤⬇䮜珤⮢㧔䩤⪧䩖ℴ⯘⯂䭐浴⨤⭬଴⨴⪴⮏䩴⩄⩽Ķ੻嘂ǟ䬋㍬⮢㦲䆡ୋ䪏䪺䪂㣌⬬⯗䫏Ő氼⮄⮧吼⬚䵼⭨⩘⪂㢄ż⫈⪰⪕䯸洜⯘䃬⮜牢⭕∑ᳰĔ⬌Ⱎς⫴⪁䆅HùÊ×ત⅔ÊEǹĸǹƁ䈛␂⫔⩠吃层䴂pᶂȅð᱀⪜⩖Ⅺ⬲Ǫ⭊⨢⫁禭䩠¬©º© d䒡廬嚡♊嚡夠䒡ៜ䒡ᤠ䒠 剤䀰๤䀺敀&d䃙d䁆d䃄䁤䀠ª≠䕠⭠ڵᤵဠ㪠≠ 㕂₁⁂ₘᭋ…ᬰ Mᒬペ⵪絪塪焕෪䕪䑳࿷ԗ㞪梪戠㏪䕘ᗒ涠潨ㆀᠸↀ傀怏ވ㈀ᅀ௴䠠ༀ旿ࢬ㫈㵏ᅀHᅀᓐ՘ᄐච◒揓ᓄ眇ᅀጠ惨ާབྷԗⅪ琔䟪湗܀Ḑ嶸㈇⯪犪睻⅊䊧ᔀ⇈埪䠠⣪渀ᅀ㱠ᰠ⇈枨ᓐ⩠ੂ䳪檈ᣪ䣸嗀⣪昀ᅀ⩠಼兀ຠඳ˪慔⹠ᓀᾄ䠠ݪ撀ᗪ枮⪨Ჰᅊ啊巪吴䕊煊䅊䋊䂛Ȁᕪ寪糊啀⛊潻ൊ嵊徰ᎀ͊半涠৊嗀୊匰䠠ᭊ捈ᾨ➨ã⽊冄潊䙧ᗀÊ䩨㉻ࠠナ堠✀㡰⣊杈㡸峪䓊缀₊嗀㓊嶳₊晊峊䕊犀挪緜䲊啢៸坒偻㰲橻ቐ䃛ࠛ㺤医㮲䔽᥋ᄐᲊ焕㸲痀ⳣ㊊湇ঊ癿ᑧഇ㒘▸撬璻⨬仐罋ⷌ㋇ᜇ㽪㱲䐈嘐⯀ۀ㯀㜨ࠐ㗀ἰⅲ偒嶘厨㜷ᆳ㿸ᾊ嘀Ċ嗀⹠㳀ঠᇪ枊䤊侊呈㛂砰Ր⹠ୠዒ紊瞊夊猊殛Ԣ斛㣒睨㮊狊充ሊ䛧⒠眜撠縜䜧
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
{"type":"response-file-analysis","format":"json","id":"1","results":{"parse":{"files":[{"parsed":"[1,1,1,6,7,0,\"expr\",false,\"x <- 1\"],[1,1,1,1,1,3,\"SYMBOL\",true,\"x\"],[1,1,1,1,3,7,\"expr\",false,\"x\"],[1,3,1,4,2,7,\"LEFT_ASSIGN\",true,\"<-\"],[1,6,1,6,4,5,\"NUM_CONST\",true,\"1\"],[1,6,1,6,5,7,\"expr\",false,\"1\"],[2,1,2,5,16,0,\"expr\",false,\"x + 1\"],[2,1,2,1,10,12,\"SYMBOL\",true,\"x\"],[2,1,2,1,12,16,\"expr\",false,\"x\"],[2,3,2,3,11,16,\"'+'\",true,\"+\"],[2,5,2,5,13,14,\"NUM_CONST\",true,\"1\"],[2,5,2,5,14,16,\"expr\",false,\"1\"]","filePath":"/tmp/tmp-4194121-qb6xZdKqt53N-.R"}],".meta":{}},"normalize":{"ast":{"type":"RProject","files":[{"root":{"type":"RExpressionList","children":[{"type":"RBinaryOp","location":[1,3,1,4],"lhs":{"type":"RSymbol","location":[1,1,1,1],"content":"x","lexeme":"x","info":{"fullRange":[1,1,1,1],"adToks":[],"id":0,"parent":2,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-4194121-qb6xZdKqt53N-.R"}},"rhs":{"location":[1,6,1,6],"lexeme":"1","info":{"fullRange":[1,6,1,6],"adToks":[],"id":1,"parent":2,"role":"bin-r","index":1,"nest":0,"file":"/tmp/tmp-4194121-qb6xZdKqt53N-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,1,1,6],"adToks":[],"id":2,"parent":6,"nest":0,"file":"/tmp/tmp-4194121-qb6xZdKqt53N-.R","index":0,"role":"el-c"}},{"type":"RBinaryOp","location":[2,3,2,3],"lhs":{"type":"RSymbol","location":[2,1,2,1],"content":"x","lexeme":"x","info":{"fullRange":[2,1,2,1],"adToks":[],"id":3,"parent":5,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-4194121-qb6xZdKqt53N-.R"}},"rhs":{"location":[2,5,2,5],"lexeme":"1","info":{"fullRange":[2,5,2,5],"adToks":[],"id":4,"parent":5,"role":"bin-r","index":1,"nest":0,"file":"/tmp/tmp-4194121-qb6xZdKqt53N-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"operator":"+","lexeme":"+","info":{"fullRange":[2,1,2,5],"adToks":[],"id":5,"parent":6,"nest":0,"file":"/tmp/tmp-4194121-qb6xZdKqt53N-.R","index":1,"role":"el-c"}}],"info":{"adToks":[],"id":6,"nest":0,"file":"/tmp/tmp-4194121-qb6xZdKqt53N-.R","role":"root","index":0}},"filePath":"/tmp/tmp-4194121-qb6xZdKqt53N-.R"}],"info":{"id":7}},".meta":{}},"dataflow":{"unknownReferences":[],"in":[{"nodeId":2,"name":"<-","type":2},{"nodeId":5,"name":"+","type":2}],"out":[{"nodeId":0,"name":"x","type":4,"definedAt":2,"value":[1]}],"environment":{"level":0,"current":{"id":1663,"parent":"<BuiltInEnvironment>","memory":[["x",[{"nodeId":0,"name":"x","type":4,"definedAt":2,"value":[1]}]],["#sink:output",[{"nodeId":5,"name":"#sink:output","type":4,"definedAt":5,"cds":[]}]]],"globalEnv":true}},"graph":{"rootVertices":[1,0,2,3,4,5],"vertexInformation":[[1,{"tag":"value","id":1}],[0,{"tag":"vdef","id":0,"source":[1]}],[2,{"tag":"fcall","id":2,"name":"<-","onlyBuiltin":true,"args":[{"nodeId":0,"type":32},{"nodeId":1,"type":32}],"origin":["builtin:assign"]}],[3,{"tag":"use","id":3}],[4,{"tag":"value","id":4}],[5,{"tag":"fcall","id":5,"name":"+","onlyBuiltin":true,"args":[{"nodeId":3,"type":32},{"nodeId":4,"type":32}],"origin":["builtin:d"]}]],"edgeInformation":[[2,[[1,{"types":65}],[0,{"types":72}],["built-in:<-",{"types":5}],[3,{"types":4096}]]],[1,[[0,{"types":4096}]]],[0,[[2,{"types":4098}],[1,{"types":2}]]],[5,[[3,{"types":65}],[4,{"types":65}],["built-in:+",{"types":5}]]],[3,[[0,{"types":1}],[4,{"types":4096}]]],[4,[[5,{"types":4096}]]]],"_unknownSideEffects":[],"_ambientAccess":[[5,{"reads":["#options","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}]]},"entryPoint":2,"cfgEntry":1,"exitPoints":[{"type":0,"nodeId":5}],"hooks":[],".meta":{}}}}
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
{"type":"response-slice","id":"2","results":{"slice":{"timesHitThreshold":0,"result":[3,0,2,1],"slicedFor":[3,3],"freeNames":[],".meta":{}},"reconstruct":{"code":"x <- 1\nx","files":[{"path":"/tmp/tmp-4194121-qb6xZdKqt53N-.R","code":"x <- 1\nx"}],"linesWithAutoSelected":0,".meta":{}}}}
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
{"type":"response-file-analysis","format":"json","id":"1","results":{"parse":{"files":[{"parsed":"[1,1,1,15,10,0,\"expr\",false,\"library(ggplot)\"],[1,1,1,7,1,3,\"SYMBOL_FUNCTION_CALL\",true,\"library\"],[1,1,1,7,3,10,\"expr\",false,\"library\"],[1,8,1,8,2,10,\"'('\",true,\"(\"],[1,9,1,14,4,6,\"SYMBOL\",true,\"ggplot\"],[1,9,1,14,6,10,\"expr\",false,\"ggplot\"],[1,15,1,15,5,10,\"')'\",true,\")\"],[2,1,2,14,23,0,\"expr\",false,\"library(dplyr)\"],[2,1,2,7,14,16,\"SYMBOL_FUNCTION_CALL\",true,\"library\"],[2,1,2,7,16,23,\"expr\",false,\"library\"],[2,8,2,8,15,23,\"'('\",true,\"(\"],[2,9,2,13,17,19,\"SYMBOL\",true,\"dplyr\"],[2,9,2,13,19,23,\"expr\",false,\"dplyr\"],[2,14,2,14,18,23,\"')'\",true,\")\"],[3,1,3,14,36,0,\"expr\",false,\"library(readr)\"],[3,1,3,7,27,29,\"SYMBOL_FUNCTION_CALL\",true,\"library\"],[3,1,3,7,29,36,\"expr\",false,\"library\"],[3,8,3,8,28,36,\"'('\",true,\"(\"],[3,9,3,13,30,32,\"SYMBOL\",true,\"readr\"],[3,9,3,13,32,36,\"expr\",false,\"readr\"],[3,14,3,14,31,36,\"')'\",true,\")\"],[5,1,5,25,42,-59,\"COMMENT\",true,\"# read data with read_csv\"],[6,1,6,28,59,0,\"expr\",false,\"data <- read_csv('data.csv')\"],[6,1,6,4,45,47,\"SYMBOL\",true,\"data\"],[6,1,6,4,47,59,\"expr\",false,\"data\"],[6,6,6,7,46,59,\"LEFT_ASSIGN\",true,\"<-\"],[6,9,6,28,57,59,\"expr\",false,\"read_csv('data.csv')\"],[6,9,6,16,48,50,\"SYMBOL_FUNCTION_CALL\",true,\"read_csv\"],[6,9,6,16,50,57,\"expr\",false,\"read_csv\"],[6,17,6,17,49,57,\"'('\",true,\"(\"],[6,18,6,27,51,53,\"STR_CONST\",true,\"'data.csv'\"],[6,18,6,27,53,57,\"expr\",false,\"'data.csv'\"],[6,28,6,28,52,57,\"')'\",true,\")\"],[7,1,7,30,76,0,\"expr\",false,\"data2 <- read_csv('data2.csv')\"],[7,1,7,5,62,64,\"SYMBOL\",true,\"data2\"],[7,1,7,5,64,76,\"expr\",false,\"data2\"],[7,7,7,8,63,76,\"LEFT_ASSIGN\",true,\"<-\"],[7,10,7,30,74,76,\"expr\",false,\"read_csv('data2.csv')\"],[7,10,7,17,65,67,\"SYMBOL_FUNCTION_CALL\",true,\"read_csv\"],[7,10,7,17,67,74,\"expr\",false,\"read_csv\"],[7,18,7,18,66,74,\"'('\",true,\"(\"],[7,19,7,29,68,70,\"STR_CONST\",true,\"'data2.csv'\"],[7,19,7,29,70,74,\"expr\",false,\"'data2.csv'\"],[7,30,7,30,69,74,\"')'\",true,\")\"],[9,1,9,17,98,0,\"expr\",false,\"m <- mean(data$x)\"],[9,1,9,1,81,83,\"SYMBOL\",true,\"m\"],[9,1,9,1,83,98,\"expr\",false,\"m\"],[9,3,9,4,82,98,\"LEFT_ASSIGN\",true,\"<-\"],[9,6,9,17,96,98,\"expr\",false,\"mean(data$x)\"],[9,6,9,9,84,86,\"SYMBOL_FUNCTION_CALL\",true,\"mean\"],[9,6,9,9,86,96,\"expr\",false,\"mean\"],[9,10,9,10,85,96,\"'('\",true,\"(\"],[9,11,9,16,91,96,\"expr\",false,\"data$x\"],[9,11,9,14,87,89,\"SYMBOL\",true,\"data\"],[9,11,9,14,89,91,\"expr\",false,\"data\"],[9,15,9,15,88,91,\"'$'\",true,\"$\"],[9,16,9,16,90,91,\"SYMBOL\",true,\"x\"],[9,17,9,17,92,96,\"')'\",true,\")\"],[10,1,10,8,110,0,\"expr\",false,\"print(m)\"],[10,1,10,5,101,103,\"SYMBOL_FUNCTION_CALL\",true,\"print\"],[10,1,10,5,103,110,\"expr\",false,\"print\"],[10,6,10,6,102,110,\"'('\",true,\"(\"],[10,7,10,7,104,106,\"SYMBOL\",true,\"m\"],[10,7,10,7,106,110,\"expr\",false,\"m\"],[10,8,10,8,105,110,\"')'\",true,\")\"],[12,1,14,20,158,0,\"expr\",false,\"data %>%\\n\\tggplot(aes(x = x, y = y)) +\\n\\tgeom_point()\"],[12,1,13,33,149,158,\"expr\",false,\"data %>%\\n\\tggplot(aes(x = x, y = y))\"],[12,1,12,4,116,118,\"SYMBOL\",true,\"data\"],[12,1,12,4,118,149,\"expr\",false,\"data\"],[12,6,12,8,117,149,\"SPECIAL\",true,\"%>%\"],[13,9,13,33,147,149,\"expr\",false,\"ggplot(aes(x = x, y = y))\"],[13,9,13,14,120,122,\"SYMBOL_FUNCTION_CALL\",true,\"ggplot\"],[13,9,13,14,122,147,\"expr\",false,\"ggplot\"],[13,15,13,15,121,147,\"'('\",true,\"(\"],[13,16,13,32,142,147,\"expr\",false,\"aes(x = x, y = y)\"],[13,16,13,18,123,125,\"SYMBOL_FUNCTION_CALL\",true,\"aes\"],[13,16,13,18,125,142,\"expr\",false,\"aes\"],[13,19,13,19,124,142,\"'('\",true,\"(\"],[13,20,13,20,126,142,\"SYMBOL_SUB\",true,\"x\"],[13,22,13,22,127,142,\"EQ_SUB\",true,\"=\"],[13,24,13,24,128,130,\"SYMBOL\",true,\"x\"],[13,24,13,24,130,142,\"expr\",false,\"x\"],[13,25,13,25,129,142,\"','\",true,\",\"],[13,27,13,27,134,142,\"SYMBOL_SUB\",true,\"y\"],[13,29,13,29,135,142,\"EQ_SUB\",true,\"=\"],[13,31,13,31,136,138,\"SYMBOL\",true,\"y\"],[13,31,13,31,138,142,\"expr\",false,\"y\"],[13,32,13,32,137,142,\"')'\",true,\")\"],[13,33,13,33,143,147,\"')'\",true,\")\"],[13,35,13,35,148,158,\"'+'\",true,\"+\"],[14,9,14,20,156,158,\"expr\",false,\"geom_point()\"],[14,9,14,18,151,153,\"SYMBOL_FUNCTION_CALL\",true,\"geom_point\"],[14,9,14,18,153,156,\"expr\",false,\"geom_point\"],[14,19,14,19,152,156,\"'('\",true,\"(\"],[14,20,14,20,154,156,\"')'\",true,\")\"],[16,1,16,22,184,0,\"expr\",false,\"plot(data2$x, data2$y)\"],[16,1,16,4,163,165,\"SYMBOL_FUNCTION_CALL\",true,\"plot\"],[16,1,16,4,165,184,\"expr\",false,\"plot\"],[16,5,16,5,164,184,\"'('\",true,\"(\"],[16,6,16,12,170,184,\"expr\",false,\"data2$x\"],[16,6,16,10,166,168,\"SYMBOL\",true,\"data2\"],[16,6,16,10,168,170,\"expr\",false,\"data2\"],[16,11,16,11,167,170,\"'$'\",true,\"$\"],[16,12,16,12,169,170,\"SYMBOL\",true,\"x\"],[16,13,16,13,171,184,\"','\",true,\",\"],[16,15,16,21,179,184,\"expr\",false,\"data2$y\"],[16,15,16,19,175,177,\"SYMBOL\",true,\"data2\"],[16,15,16,19,177,179,\"expr\",false,\"data2\"],[16,20,16,20,176,179,\"'$'\",true,\"$\"],[16,21,16,21,178,179,\"SYMBOL\",true,\"y\"],[16,22,16,22,180,184,\"')'\",true,\")\"],[17,1,17,24,209,0,\"expr\",false,\"points(data2$x, data2$y)\"],[17,1,17,6,188,190,\"SYMBOL_FUNCTION_CALL\",true,\"points\"],[17,1,17,6,190,209,\"expr\",false,\"points\"],[17,7,17,7,189,209,\"'('\",true,\"(\"],[17,8,17,14,195,209,\"expr\",false,\"data2$x\"],[17,8,17,12,191,193,\"SYMBOL\",true,\"data2\"],[17,8,17,12,193,195,\"expr\",false,\"data2\"],[17,13,17,13,192,195,\"'$'\",true,\"$\"],[17,14,17,14,194,195,\"SYMBOL\",true,\"x\"],[17,15,17,15,196,209,\"','\",true,\",\"],[17,17,17,23,204,209,\"expr\",false,\"data2$y\"],[17,17,17,21,200,202,\"SYMBOL\",true,\"data2\"],[17,17,17,21,202,204,\"expr\",false,\"data2\"],[17,22,17,22,201,204,\"'$'\",true,\"$\"],[17,23,17,23,203,204,\"SYMBOL\",true,\"y\"],[17,24,17,24,205,209,\"')'\",true,\")\"],[19,1,19,20,235,0,\"expr\",false,\"print(mean(data2$k))\"],[19,1,19,5,215,217,\"SYMBOL_FUNCTION_CALL\",true,\"print\"],[19,1,19,5,217,235,\"expr\",false,\"print\"],[19,6,19,6,216,235,\"'('\",true,\"(\"],[19,7,19,19,230,235,\"expr\",false,\"mean(data2$k)\"],[19,7,19,10,218,220,\"SYMBOL_FUNCTION_CALL\",true,\"mean\"],[19,7,19,10,220,230,\"expr\",false,\"mean\"],[19,11,19,11,219,230,\"'('\",true,\"(\"],[19,12,19,18,225,230,\"expr\",false,\"data2$k\"],[19,12,19,16,221,223,\"SYMBOL\",true,\"data2\"],[19,12,19,16,223,225,\"expr\",false,\"data2\"],[19,17,19,17,222,225,\"'$'\",true,\"$\"],[19,18,19,18,224,225,\"SYMBOL\",true,\"k\"],[19,19,19,19,226,230,\"')'\",true,\")\"],[19,20,19,20,231,235,\"')'\",true,\")\"]","filePath":"/tmp/tmp-4194121-C9UFVj7Mefa6-.R"}],".meta":{}},"normalize":{"ast":{"type":"RProject","files":[{"root":{"type":"RExpressionList","children":[{"type":"RFunctionCall","named":true,"location":[1,1,1,7],"lexeme":"library","functionName":{"type":"RSymbol","location":[1,1,1,7],"content":"library","lexeme":"library","info":{"fullRange":[1,1,1,15],"adToks":[],"id":0,"parent":3,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-4194121-C9UFVj7Mefa6-.R"}},"arguments":[{"type":"RArgument","location":[1,9,1,14],"lexeme":"ggplot","value":{"type":"RSymbol","location":[1,9,1,14],"content":"ggplot","lexeme":"ggplot","info":{"fullRange":[1,9,1,14],"adToks":[],"id":1,"parent":2,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-4194121-C9UFVj7Mefa6-.R"}},"info":{"fullRange":[1,9,1,14],"adToks":[],"id":2,"parent":3,"nest":0,"file":"/tmp/tmp-4194121-C9UFVj7Mefa6-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[1,1,1,15],"adToks":[],"id":3,"parent":90,"nest":0,"file":"/tmp/tmp-4194121-C9UFVj7Mefa6-.R","index":0,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[2,1,2,7],"lexeme":"library","functionName":{"type":"RSymbol","location":[2,1,2,7],"content":"library","lexeme":"library","info":{"fullRange":[2,1,2,14],"adToks":[],"id":4,"parent":7,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-4194121-C9UFVj7Mefa6-.R"}},"arguments":[{"type":"RArgument","location":[2,9,2,13],"lexeme":"dplyr","value":{"type":"RSymbol","location":[2,9,2,13],"content":"dplyr","lexeme":"dplyr","info":{"fullRange":[2,9,2,13],"adToks":[],"id":5,"parent":6,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-4194121-C9UFVj7Mefa6-.R"}},"info":{"fullRange":[2,9,2,13],"adToks":[],"id":6,"parent":7,"nest":0,"file":"/tmp/tmp-4194121-C9UFVj7Mefa6-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[2,1,2,14],"adToks":[],"id":7,"parent":90,"nest":0,"file":"/tmp/tmp-4194121-C9UFVj7Mefa6-.R","index":1,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[3,1,3,7],"lexeme":"library","functionName":{"type":"RSymbol","location":[3,1,3,7],"content":"library","lexeme":"library","info":{"fullRange":[3,1,3,14],"adToks":[],"id":8,"parent":11,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-4194121-C9UFVj7Mefa6-.R"}},"arguments":[{"type":"RArgument","location":[3,9,3,13],"lexeme":"readr","value":{"type":"RSymbol","location":[3,9,3,13],"content":"readr","lexeme":"readr","info":{"fullRange":[3,9,3,13],"adToks":[],"id":9,"parent":10,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-4194121-C9UFVj7Mefa6-.R"}},"info":{"fullRange":[3,9,3,13],"adToks":[],"id":10,"parent":11,"nest":0,"file":"/tmp/tmp-4194121-C9UFVj7Mefa6-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[3,1,3,14],"adToks":[],"id":11,"parent":90,"nest":0,"file":"/tmp/tmp-4194121-C9UFVj7Mefa6-.R","index":2,"role":"el-c"}},{"type":"RBinaryOp","location":[6,6,6,7],"lhs":{"type":"RSymbol","location":[6,1,6,4],"content":"data","lexeme":"data","info":{"fullRange":[6,1,6,4],"adToks":[],"id":12,"parent":17,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-4194121-C9UFVj7Mefa6-.R"}},"rhs":{"type":"RFunctionCall","named":true,"location":[6,9,6,16],"lexeme":"read_csv","functionName":{"type":"RSymbol","location":[6,9,6,16],"content":"read_csv","lexeme":"read_csv","info":{"fullRange":[6,9,6,28],"adToks":[],"id":13,"parent":16,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-4194121-C9UFVj7Mefa6-.R"}},"arguments":[{"type":"RArgument","location":[6,18,6,27],"lexeme":"'data.csv'","value":{"type":"RString","location":[6,18,6,27],"content":{"str":"data.csv","quotes":"'"},"lexeme":"'data.csv'","info":{"fullRange":[6,18,6,27],"adToks":[],"id":14,"parent":15,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-4194121-C9UFVj7Mefa6-.R"}},"info":{"fullRange":[6,18,6,27],"adToks":[],"id":15,"parent":16,"nest":0,"file":"/tmp/tmp-4194121-C9UFVj7Mefa6-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[6,9,6,28],"adToks":[],"id":16,"parent":17,"nest":0,"file":"/tmp/tmp-4194121-C9UFVj7Mefa6-.R","index":1,"role":"bin-r"}},"operator":"<-","lexeme":"<-","info":{"fullRange":[6,1,6,28],"adToks":[{"type":"RComment","location":[5,1,5,25],"lexeme":"# read data with read_csv","info":{"fullRange":[6,1,6,28],"adToks":[]}}],"id":17,"parent":90,"nest":0,"file":"/tmp/tmp-4194121-C9UFVj7Mefa6-.R","index":3,"role":"el-c"}},{"type":"RBinaryOp","location":[7,7,7,8],"lhs":{"type":"RSymbol","location":[7,1,7,5],"content":"data2","lexeme":"data2","info":{"fullRange":[7,1,7,5],"adToks":[],"id":18,"parent":23,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-4194121-C9UFVj7Mefa6-.R"}},"rhs":{"type":"RFunctionCall","named":true,"location":[7,10,7,17],"lexeme":"read_csv","functionName":{"type":"RSymbol","location":[7,10,7,17],"content":"read_csv","lexeme":"read_csv","info":{"fullRange":[7,10,7,30],"adToks":[],"id":19,"parent":22,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-4194121-C9UFVj7Mefa6-.R"}},"arguments":[{"type":"RArgument","location":[7,19,7,29],"lexeme":"'data2.csv'","value":{"type":"RString","location":[7,19,7,29],"content":{"str":"data2.csv","quotes":"'"},"lexeme":"'data2.csv'","info":{"fullRange":[7,19,7,29],"adToks":[],"id":20,"parent":21,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-4194121-C9UFVj7Mefa6-.R"}},"info":{"fullRange":[7,19,7,29],"adToks":[],"id":21,"parent":22,"nest":0,"file":"/tmp/tmp-4194121-C9UFVj7Mefa6-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[7,10,7,30],"adToks":[],"id":22,"parent":23,"nest":0,"file":"/tmp/tmp-4194121-C9UFVj7Mefa6-.R","index":1,"role":"bin-r"}},"operator":"<-","lexeme":"<-","info":{"fullRange":[7,1,7,30],"adToks":[],"id":23,"parent":90,"nest":0,"file":"/tmp/tmp-4194121-C9UFVj7Mefa6-.R","index":4,"role":"el-c"}},{"type":"RBinaryOp","location":[9,3,9,4],"lhs":{"type":"RSymbol","location":[9,1,9,1],"content":"m","lexeme":"m","info":{"fullRange":[9,1,9,1],"adToks":[],"id":24,"parent":32,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-4194121-C9UFVj7Mefa6-.R"}},"rhs":{"type":"RFunctionCall","named":true,"location":[9,6,9,9],"lexeme":"mean","functionName":{"type":"RSymbol","location":[9,6,9,9],"content":"mean","lexeme":"mean","info":{"fullRange":[9,6,9,17],"adToks":[],"id":25,"parent":31,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-4194121-C9UFVj7Mefa6-.R"}},"arguments":[{"type":"RArgument","location":[9,11,9,16],"lexeme":"data$x","value":{"type":"RAccess","location":[9,15,9,15],"lexeme":"$","accessed":{"type":"RSymbol","location":[9,11,9,14],"content":"data","lexeme":"data","info":{"fullRange":[9,11,9,14],"adToks":[],"id":26,"parent":29,"role":"acc","index":0,"nest":0,"file":"/tmp/tmp-4194121-C9UFVj7Mefa6-.R"}},"operator":"$","access":[{"type":"RArgument","location":[9,16,9,16],"lexeme":"x","value":{"type":"RSymbol","location":[9,16,9,16],"content":"x","lexeme":"x","info":{"fullRange":[9,16,9,16],"adToks":[],"id":27,"parent":28,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-4194121-C9UFVj7Mefa6-.R"}},"info":{"fullRange":[9,16,9,16],"adToks":[],"id":28,"parent":29,"nest":0,"file":"/tmp/tmp-4194121-C9UFVj7Mefa6-.R","index":1,"role":"idx-acc"}}],"info":{"fullRange":[9,11,9,16],"adToks":[],"id":29,"parent":30,"nest":0,"file":"/tmp/tmp-4194121-C9UFVj7Mefa6-.R","index":0,"role":"arg-v"}},"info":{"fullRange":[9,11,9,16],"adToks":[],"id":30,"parent":31,"nest":0,"file":"/tmp/tmp-4194121-C9UFVj7Mefa6-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[9,6,9,17],"adToks":[],"id":31,"parent":32,"nest":0,"file":"/tmp/tmp-4194121-C9UFVj7Mefa6-.R","index":1,"role":"bin-r"}},"operator":"<-","lexeme":"<-","info":{"fullRange":[9,1,9,17],"adToks":[],"id":32,"parent":90,"nest":0,"file":"/tmp/tmp-4194121-C9UFVj7Mefa6-.R","index":5,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[10,1,10,5],"lexeme":"print","functionName":{"type":"RSymbol","location":[10,1,10,5],"content":"print","lexeme":"print","info":{"fullRange":[10,1,10,8],"adToks":[],"id":33,"parent":36,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-4194121-C9UFVj7Mefa6-.R"}},"arguments":[{"type":"RArgument","location":[10,7,10,7],"lexeme":"m","value":{"type":"RSymbol","location":[10,7,10,7],"content":"m","lexeme":"m","info":{"fullRange":[10,7,10,7],"adToks":[],"id":34,"parent":35,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-4194121-C9UFVj7Mefa6-.R"}},"info":{"fullRange":[10,7,10,7],"adToks":[],"id":35,"parent":36,"nest":0,"file":"/tmp/tmp-4194121-C9UFVj7Mefa6-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[10,1,10,8],"adToks":[],"id":36,"parent":90,"nest":0,"file":"/tmp/tmp-4194121-C9UFVj7Mefa6-.R","index":6,"role":"el-c"}},{"type":"RBinaryOp","location":[13,35,13,35],"lhs":{"type":"RFunctionCall","named":true,"infixSpecial":true,"lexeme":"data %>%\n\tggplot(aes(x = x, y = y))","location":[12,6,12,8],"functionName":{"type":"RSymbol","location":[12,6,12,8],"lexeme":"%>%","content":"%>%","info":{"id":37,"parent":52,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-4194121-C9UFVj7Mefa6-.R"}},"arguments":[{"type":"RArgument","location":[12,1,12,4],"value":{"type":"RSymbol","location":[12,1,12,4],"content":"data","lexeme":"data","info":{"fullRange":[12,1,12,4],"adToks":[],"id":38,"parent":39,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-4194121-C9UFVj7Mefa6-.R"}},"lexeme":"data","info":{"id":39,"parent":52,"nest":0,"file":"/tmp/tmp-4194121-C9UFVj7Mefa6-.R","index":1,"role":"call-arg"}},{"type":"RArgument","location":[13,9,13,14],"value":{"type":"RFunctionCall","named":true,"location":[13,9,13,14],"lexeme":"ggplot","functionName":{"type":"RSymbol","location":[13,9,13,14],"content":"ggplot","lexeme":"ggplot","info":{"fullRange":[13,9,13,33],"adToks":[],"id":40,"parent":50,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-4194121-C9UFVj7Mefa6-.R"}},"arguments":[{"type":"RArgument","location":[13,16,13,32],"lexeme":"aes(x = x, y = y)","value":{"type":"RFunctionCall","named":true,"location":[13,16,13,18],"lexeme":"aes","functionName":{"type":"RSymbol","location":[13,16,13,18],"content":"aes","lexeme":"aes","info":{"fullRange":[13,16,13,32],"adToks":[],"id":41,"parent":48,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-4194121-C9UFVj7Mefa6-.R"}},"arguments":[{"type":"RArgument","location":[13,20,13,20],"lexeme":"x","name":{"type":"RSymbol","location":[13,20,13,20],"content":"x","lexeme":"x","info":{"fullRange":[13,20,13,20],"adToks":[],"id":42,"parent":44,"role":"arg-n","index":0,"nest":0,"file":"/tmp/tmp-4194121-C9UFVj7Mefa6-.R"}},"value":{"type":"RSymbol","location":[13,24,13,24],"content":"x","lexeme":"x","info":{"fullRange":[13,24,13,24],"adToks":[],"id":43,"parent":44,"role":"arg-v","index":1,"nest":0,"file":"/tmp/tmp-4194121-C9UFVj7Mefa6-.R"}},"info":{"fullRange":[13,20,13,20],"adToks":[],"id":44,"parent":48,"nest":0,"file":"/tmp/tmp-4194121-C9UFVj7Mefa6-.R","index":1,"role":"call-arg"}},{"type":"RArgument","location":[13,27,13,27],"lexeme":"y","name":{"type":"RSymbol","location":[13,27,13,27],"content":"y","lexeme":"y","info":{"fullRange":[13,27,13,27],"adToks":[],"id":45,"parent":47,"role":"arg-n","index":0,"nest":0,"file":"/tmp/tmp-4194121-C9UFVj7Mefa6-.R"}},"value":{"type":"RSymbol","location":[13,31,13,31],"content":"y","lexeme":"y","info":{"fullRange":[13,31,13,31],"adToks":[],"id":46,"parent":47,"role":"arg-v","index":1,"nest":0,"file":"/tmp/tmp-4194121-C9UFVj7Mefa6-.R"}},"info":{"fullRange":[13,27,13,27],"adToks":[],"id":47,"parent":48,"nest":0,"file":"/tmp/tmp-4194121-C9UFVj7Mefa6-.R","index":2,"role":"call-arg"}}],"info":{"fullRange":[13,16,13,32],"adToks":[],"id":48,"parent":49,"nest":0,"file":"/tmp/tmp-4194121-C9UFVj7Mefa6-.R","index":0,"role":"arg-v"}},"info":{"fullRange":[13,16,13,32],"adToks":[],"id":49,"parent":50,"nest":0,"file":"/tmp/tmp-4194121-C9UFVj7Mefa6-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[13,9,13,33],"adToks":[],"id":50,"parent":51,"nest":0,"file":"/tmp/tmp-4194121-C9UFVj7Mefa6-.R","index":0,"role":"arg-v"}},"lexeme":"ggplot","info":{"id":51,"parent":52,"nest":0,"file":"/tmp/tmp-4194121-C9UFVj7Mefa6-.R","index":2,"role":"call-arg"}}],"info":{"adToks":[],"id":52,"parent":55,"nest":0,"file":"/tmp/tmp-4194121-C9UFVj7Mefa6-.R","role":"bin-l"}},"rhs":{"type":"RFunctionCall","named":true,"location":[14,9,14,18],"lexeme":"geom_point","functionName":{"type":"RSymbol","location":[14,9,14,18],"content":"geom_point","lexeme":"geom_point","info":{"fullRange":[14,9,14,20],"adToks":[],"id":53,"parent":54,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-4194121-C9UFVj7Mefa6-.R"}},"arguments":[],"info":{"fullRange":[14,9,14,20],"adToks":[],"id":54,"parent":55,"nest":0,"file":"/tmp/tmp-4194121-C9UFVj7Mefa6-.R","index":1,"role":"bin-r"}},"operator":"+","lexeme":"+","info":{"fullRange":[12,1,14,20],"adToks":[],"id":55,"parent":90,"nest":0,"file":"/tmp/tmp-4194121-C9UFVj7Mefa6-.R","index":7,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[16,1,16,4],"lexeme":"plot","functionName":{"type":"RSymbol","location":[16,1,16,4],"content":"plot","lexeme":"plot","info":{"fullRange":[16,1,16,22],"adToks":[],"id":56,"parent":67,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-4194121-C9UFVj7Mefa6-.R"}},"arguments":[{"type":"RArgument","location":[16,6,16,12],"lexeme":"data2$x","value":{"type":"RAccess","location":[16,11,16,11],"lexeme":"$","accessed":{"t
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
