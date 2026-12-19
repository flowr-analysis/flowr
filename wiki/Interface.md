_<span title="an overview of flowR's interface">Generated</span> from '[wiki-interface.ts](https://github.com/flowr-analysis/flowr/tree/main/src/documentation/wiki-interface.ts "src/documentation/wiki-interface.ts")' on 2026-12-19, 14:34:09 UTC (v2.17.23, R v4.6.2), do not edit directly._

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
Query: absint (4 ms)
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
<a href="https://github.com/flowr-analysis/flowr/tree/main/src/config.ts#L1062"><code><span title="Creates a new flowr config that has the updated values.">FlowrConfig::<b>amend</b></span></code></a>.
The schema below documents every option; the ones you most likely want are:

- <a href="https://github.com/flowr-analysis/flowr/wiki/Interface#configuring-flowr" title="Configuration Option (boolean): Whether source calls should be ignored, causing {@link processSourceCall}&#39;s behavior to be skipped.">ignoreSourceCalls</a>: ignore source calls when analyzing the code, i.e., ignore the inclusion of other files.
- <a href="https://github.com/flowr-analysis/flowr/wiki/Interface#configuring-flowr" title="Configuration Option (boolean): Whether load calls should be ignored, causing {@link processLoadCall}&#39;s behavior to be skipped.">ignoreLoadCalls</a>: ignore load calls when analyzing the code, i.e., ignore the loading of r-data files.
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
- <a href="https://github.com/flowr-analysis/flowr/wiki/Interface#configuring-flowr" title="Configuration Option (array): The default plugins to load when creating a new instance of FlowrAnalyzer">defaultPlugins</a> and <a href="https://github.com/flowr-analysis/flowr/wiki/Interface#configuring-flowr" title="Configuration Option (array): The plugins to load in REPL mode">repl.plugins</a>: the plugins to load for a new <a href="https://github.com/flowr-analysis/flowr/tree/main/src/project/flowr-analyzer.ts#L237"><code><span title="Central class for conducting analyses with FlowR. Use the FlowrAnalyzerBuilder to create a new instance. If you want the original pattern of creating a pipeline and running all steps, you can still do this with FlowrAnalyzer#runFull . To inspect the context of the analyzer, use FlowrAnalyzer#inspectContext (if you are a plugin and need to modify it, use FlowrAnalyzer#context instead).">FlowrAnalyzer</span></code></a> and in the REPL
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
        - **disabledRules** _Linting rule names excluded from the default rule set (a rule requested explicitly via a linter query still runs). Usually set per project kind via specializeConfig._ (array)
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

Nowadays, instances of the <a href="https://github.com/flowr-analysis/flowr/tree/main/src/project/flowr-analyzer.ts#L237"><code><span title="Central class for conducting analyses with FlowR. Use the FlowrAnalyzerBuilder to create a new instance. If you want the original pattern of creating a pipeline and running all steps, you can still do this with FlowrAnalyzer#runFull . To inspect the context of the analyzer, use FlowrAnalyzer#inspectContext (if you are a plugin and need to modify it, use FlowrAnalyzer#context instead).">FlowrAnalyzer</span></code></a> should be used as central frontend to get analysis results from _flowR_.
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

For more information, please have a look at the [Analyzer](https://github.com/flowr-analysis/flowr/wiki/Analyzer) wiki page, which explains how to construct and use the <a href="https://github.com/flowr-analysis/flowr/tree/main/src/project/flowr-analyzer.ts#L237"><code><span title="Central class for conducting analyses with FlowR. Use the FlowrAnalyzerBuilder to create a new instance. If you want the original pattern of creating a pipeline and running all steps, you can still do this with FlowrAnalyzer#runFull . To inspect the context of the analyzer, use FlowrAnalyzer#inspectContext (if you are a plugin and need to modify it, use FlowrAnalyzer#context instead).">FlowrAnalyzer</span></code></a> in more detail.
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
{"type":"response-file-analysis","format":"json","id":"1","results":{"parse":{"files":[{"parsed":"[1,1,1,6,7,0,\"expr\",false,\"x <- 1\"],[1,1,1,1,1,3,\"SYMBOL\",true,\"x\"],[1,1,1,1,3,7,\"expr\",false,\"x\"],[1,3,1,4,2,7,\"LEFT_ASSIGN\",true,\"<-\"],[1,6,1,6,4,5,\"NUM_CONST\",true,\"1\"],[1,6,1,6,5,7,\"expr\",false,\"1\"],[2,1,2,5,16,0,\"expr\",false,\"x + 1\"],[2,1,2,1,10,12,\"SYMBOL\",true,\"x\"],[2,1,2,1,12,16,\"expr\",false,\"x\"],[2,3,2,3,11,16,\"'+'\",true,\"+\"],[2,5,2,5,13,14,\"NUM_CONST\",true,\"1\"],[2,5,2,5,14,16,\"expr\",false,\"1\"]","filePath":"/tmp/tmp-2600608-HOrtuYNEMCO6-.R"}],".meta":{}},"normalize":{"ast":{"type":"RProject","files":[{"root":{"type":"RExpressionList","children":[{"type":"RBinaryOp","location":[1,3,1,4],"lhs":{"type":"RSymbol","location":[1,1,1,1],"content":"x","lexeme":"x","info":{"fullRange":[1,1,1,1],"adToks":[],"id":0,"parent":2,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-2600608-HOrtuYNEMCO6-.R"}},"rhs":{"location":[1,6,1,6],"lexeme":"1","info":{"fullRange":[1,6,1,6],"adToks":[],"id":1,"parent":2,"role":"bin-r","index":1,"nest":0,"file":"/tmp/tmp-2600608-HOrtuYNEMCO6-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,1,1,6],"adToks":[],"id":2,"parent":6,"nest":0,"file":"/tmp/tmp-2600608-HOrtuYNEMCO6-.R","index":0,"role":"el-c"}},{"type":"RBinaryOp","location":[2,3,2,3],"lhs":{"type":"RSymbol","location":[2,1,2,1],"content":"x","lexeme":"x","info":{"fullRange":[2,1,2,1],"adToks":[],"id":3,"parent":5,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-2600608-HOrtuYNEMCO6-.R"}},"rhs":{"location":[2,5,2,5],"lexeme":"1","info":{"fullRange":[2,5,2,5],"adToks":[],"id":4,"parent":5,"role":"bin-r","index":1,"nest":0,"file":"/tmp/tmp-2600608-HOrtuYNEMCO6-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"operator":"+","lexeme":"+","info":{"fullRange":[2,1,2,5],"adToks":[],"id":5,"parent":6,"nest":0,"file":"/tmp/tmp-2600608-HOrtuYNEMCO6-.R","index":1,"role":"el-c"}}],"info":{"adToks":[],"id":6,"nest":0,"file":"/tmp/tmp-2600608-HOrtuYNEMCO6-.R","role":"root","index":0}},"filePath":"/tmp/tmp-2600608-HOrtuYNEMCO6-.R"}],"info":{"id":7}},".meta":{}},"dataflow":{"unknownReferences":[],"in":[{"nodeId":2,"name":"<-","type":2},{"nodeId":5,"name":"+","type":2}],"out":[{"nodeId":0,"name":"x","type":4,"definedAt":2,"value":[1]}],"environment":{"level":0,"current":{"id":25,"parent":"<BuiltInEnvironment>","memory":[["x",[{"nodeId":0,"name":"x","type":4,"definedAt":2,"value":[1]}]],["#sink:output",[{"nodeId":5,"name":"#sink:output","type":4,"definedAt":5,"cds":[]}]]],"globalEnv":true}},"graph":{"rootVertices":[1,0,2,3,4,5],"vertexInformation":[[1,{"tag":"value","id":1}],[0,{"tag":"vdef","id":0,"source":[1]}],[2,{"tag":"fcall","id":2,"name":"<-","onlyBuiltin":true,"args":[{"nodeId":0,"type":32},{"nodeId":1,"type":32}],"origin":["builtin:assign"]}],[3,{"tag":"use","id":3}],[4,{"tag":"value","id":4}],[5,{"tag":"fcall","id":5,"name":"+","onlyBuiltin":true,"args":[{"nodeId":3,"type":32},{"nodeId":4,"type":32}],"origin":["builtin:d"]}]],"edgeInformation":[[2,[[1,{"types":65}],[0,{"types":72}],["built-in:<-",{"types":5}],[3,{"types":4096}]]],[1,[[0,{"types":4096}]]],[0,[[2,{"types":4098}],[1,{"types":2}]]],[5,[[3,{"types":65}],[4,{"types":65}],["built-in:+",{"types":5}]]],[3,[[0,{"types":1}],[4,{"types":4096}]]],[4,[[5,{"types":4096}]]]],"_unknownSideEffects":[],"_ambientAccess":[[5,{"reads":["#options","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}]]},"entryPoint":2,"cfgEntry":1,"exitPoints":[{"type":0,"nodeId":5}],"hooks":[],".meta":{}}}}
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
{"id":"1","type":"error","fatal":false,"reason":"Error while analyzing file sample.R: GuardError: unable to parse R code (see the log for more information) for request {\"request\":\"text\",\"content\":\"x <-\"}}\n Report a Bug: https://github.com/flowr-analysis/flowr/issues/new?body=%3C!%2D%2D%20Please%20describe%20your%20issue%20in%20more%20detail%20below!%20%2D%2D%3E%0A%0A%0A%3C!%2D%2D%20Automatically%20generated%20issue%20metadata%2C%20please%20do%20not%20edit%20or%20delete%20content%20below%20this%20line%20%2D%2D%3E%0A%2D%2D%2D%0A%0AflowR%20version%3A%202.17.23%0Anode%20version%3A%20v26.13.1%0Anode%20arch%3A%20x64%0Anode%20platform%3A%20linux%0Amessage%3A%20%60unable%20to%20parse%20R%20code%20%28see%20the%20log%20for%20more%20information%29%20for%20request%20%7B%22request%22%3A%22text%22%2C%22content%22%3A%22x%20%3C%2D%22%7D%7D%60%0Astack%20trace%3A%0A%60%60%60%0A%20%20%20%20at%20guard%20%28%3C%3E%2Fsrc%2Futil%2Fassert.ts%3A125%3A9%29%0A%20%20%20%20at%20guardRetrievedOutput%20%28%3C%3E%2Fsrc%2Fr%2Dbridge%2Fretriever.ts%3A137%3A7%29%0A%20%20%20%20at%20%2Fhome%2Fostwind%2Fgit%2Fphd%2Fflowr%2Dfield%2Fflowr%2Fsrc%2Fr%2Dbridge%2Fretriever.ts%3A106%3A4%0A%20%20%20%20at%20processTicksAndRejections%20%28node%3Ainternal%2Fprocess%2Ftask_queues%3A104%3A5%29%0A%20%20%20%20at%20async%20Object.parseRequests%20%5Bas%20processor%5D%20%28%3C%3E%2Fsrc%2Fr%2Dbridge%2Fparser.ts%3A112%3A19%29%0A%20%20%20%20at%20async%20PipelineExecutor.nextStep%20%28%3C%3E%2Fsrc%2Fcore%2Fpipeline%2Dexecutor.ts%3A189%3A25%29%0A%20%20%20%20at%20async%20FlowrAnalyzerCache.stepTapeUntil%20%28%3C%3E%2Fsrc%2Fproject%2Fcache%2Fflowr%2Danalyzer%2Dcache.ts%3A131%3A4%29%0A%60%60%60%0A%0A%2D%2D%2D%0A%09"}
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
[visualization with mermaid](https://mermaid.live/view#base64:eyJjb2RlIjoiZmxvd2NoYXJ0IFREXG4gICAgbjAoW1wiYFJTeW1ib2wgKDApXG4qKnVua25vd24qKmBcIl0pXG4gICAgbjEoW1wiYFJOdW1iZXIgKDEpXG4qKjAqKmBcIl0pXG4gICAgbjIoW1wiYFJCaW5hcnlPcCAoMilcbioqdW5rbm93biAjNjI7IDAqKmBcIl0pXG4gICAgbjYoW1wiYFJOdW1iZXIgKDYpXG4qKjIqKmBcIl0pXG4gICAgbjUoW1wiYFJTeW1ib2wgKDUpXG4qKngqKmBcIl0pXG4gICAgbjdbXCJgUkJpbmFyeU9wICg3KVxuKip4ICM2MDsjNDU7IDIqKmBcIl1cbiAgICBuOChbXCJgUkV4cHJlc3Npb25MaXN0ICg4KWBcIl0pXG4gICAgbjEyKFtcImBSTnVtYmVyICgxMilcbioqNSoqYFwiXSlcbiAgICBuMTEoW1wiYFJTeW1ib2wgKDExKVxuKip4KipgXCJdKVxuICAgIG4xM1tcImBSQmluYXJ5T3AgKDEzKVxuKip4ICM2MDsjNDU7IDUqKmBcIl1cbiAgICBuMTQoW1wiYFJFeHByZXNzaW9uTGlzdCAoMTQpYFwiXSlcbiAgICBuMTVbXCJgUklmVGhlbkVsc2UgKDE1KVxuKippZih1bmtub3duICM2MjsgMCkgIzEyMzsgeCAjNjA7IzQ1OyAyICMxMjU7IGVsc2UgIzEyMzsgeCAjNjA7IzQ1OyA1ICMxMjU7KipgXCJdXG4gICAgbjE2KFtcImBSU3ltYm9sICgxNilcbioqaSoqYFwiXSlcbiAgICBuMTcoW1wiYFJOdW1iZXIgKDE3KVxuKioxKipgXCJdKVxuICAgIG4xOChbXCJgUlN5bWJvbCAoMTgpXG4qKngqKmBcIl0pXG4gICAgbjE5KFtcImBSQmluYXJ5T3AgKDE5KVxuKioxIzU4O3gqKmBcIl0pXG4gICAgbjIzKFtcImBSU3ltYm9sICgyMylcbioqeCoqYFwiXSlcbiAgICBuMjVbXCJgUkZ1bmN0aW9uQ2FsbCAoMjUpXG4qKnByaW50KHgpKipgXCJdXG4gICAgbjI3KFtcImBSU3ltYm9sICgyNylcbioqaSoqYFwiXSlcbiAgICBuMjlbXCJgUkZ1bmN0aW9uQ2FsbCAoMjkpXG4qKnByaW50KGkpKipgXCJdXG4gICAgbjMwKFtcImBSRXhwcmVzc2lvbkxpc3QgKDMwKWBcIl0pXG4gICAgbjMxW1wiYFJGb3JMb29wICgzMSlcbioqZm9yKGkgaW4gMSM1ODt4KSAjMTIzOyBwcmludCh4KTsgcHJpbnQoaSkgIzEyNTsqKmBcIl1cbiAgICBuMiAtLi0+fFwiYnJhbmNoIG9uIHVua25vd24gIzYyOyAwICgyKSBpZiBUXCJ8IG42XG4gICAgbjIgLS4tPnxcImJyYW5jaCBvbiB1bmtub3duICM2MjsgMCAoMikgaWYgRlwifCBuMTJcbiAgICBuMCAtLT58XCJmbG93cyB0b1wifCBuMVxuICAgIG4xIC0tPnxcImZsb3dzIHRvXCJ8IG4yXG4gICAgbjcgLS0+fFwiZmxvd3MgdG9cInwgbjhcbiAgICBuNiAtLT58XCJmbG93cyB0b1wifCBuNVxuICAgIG41IC0tPnxcImZsb3dzIHRvXCJ8IG43XG4gICAgbjggLS0+fFwiZmxvd3MgdG9cInwgbjE1XG4gICAgbjE1IC0tPnxcImZsb3dzIHRvXCJ8IG4xN1xuICAgIG4xMyAtLT58XCJmbG93cyB0b1wifCBuMTRcbiAgICBuMTIgLS0+fFwiZmxvd3MgdG9cInwgbjExXG4gICAgbjExIC0tPnxcImZsb3dzIHRvXCJ8IG4xM1xuICAgIG4xNCAtLT58XCJmbG93cyB0b1wifCBuMTVcbiAgICBuMTkgLS0+fFwiZmxvd3MgdG9cInwgbjE2XG4gICAgbjE4IC0tPnxcImZsb3dzIHRvXCJ8IG4xOVxuICAgIG4xNyAtLT58XCJmbG93cyB0b1wifCBuMThcbiAgICBuMjUgLS0+fFwiZmxvd3MgdG9cInwgbjI3XG4gICAgbjIzIC0tPnxcImZsb3dzIHRvXCJ8IG4yNVxuICAgIG4yOSAtLT58XCJmbG93cyB0b1wifCBuMzBcbiAgICBuMjcgLS0+fFwiZmxvd3MgdG9cInwgbjI5XG4gICAgbjMwIC0tPnxcImZsb3dzIHRvXCJ8IG4xNlxuICAgIG4xNiAtLi0+fFwiYnJhbmNoIG9uIGkgKDE2KSBpZiBUXCJ8IG4yM1xuICAgIG4xNiAtLi0+fFwiYnJhbmNoIG9uIGkgKDE2KSBpZiBGXCJ8IG4zMVxuICAgIHN0eWxlIG4wIHN0cm9rZTpjeWFuLHN0cm9rZS13aWR0aDo2LjVweDsgICAgc3R5bGUgbjMxIHN0cm9rZTpncmVlbixzdHJva2Utd2lkdGg6Ni41cHg7IiwibWVybWFpZCI6IntcImF1dG9TeW5jXCI6dHJ1ZX0ifQ==).
			
_As the code is pretty long, we inhibit pretty printing and syntax highlighting (JSON, hiding built-in):_

```text
{"type":"response-file-analysis","format":"json","id":"1","cfg":{"graph":{"roots":[0,1,2,6,5,7,8,12,11,13,14,15,16,17,18,19,23,25,27,29,30,31],"vtxInfos":[[0,[2,0]],[1,[2,1]],[2,[2,2]],[6,[2,6]],[5,[2,5]],[7,[1,7]],[8,[2,8]],[12,[2,12]],[11,[2,11]],[13,[1,13]],[14,[2,14]],[15,[1,15]],[16,[2,16]],[17,[2,17]],[18,[2,18]],[19,[2,19]],[23,[2,23]],[25,[1,25]],[27,[2,27]],[29,[1,29]],[30,[2,30]],[31,[1,31]]],"bbChildren":[],"edgeInfos":[[2,[[6,{"id":15,"when":true}],[12,{"id":15,"when":false}]]],[0,[[1,0]]],[1,[[2,0]]],[7,[[8,0]]],[6,[[5,0]]],[5,[[7,0]]],[8,[[15,0]]],[15,[[17,0]]],[13,[[14,0]]],[12,[[11,0]]],[11,[[13,0]]],[14,[[15,0]]],[19,[[16,0]]],[18,[[19,0]]],[17,[[18,0]]],[25,[[27,0]]],[23,[[25,0]]],[29,[[30,0]]],[27,[[29,0]]],[30,[[16,0]]],[16,[[23,{"id":31,"when":true}],[31,{"id":31,"when":false}]]]],"mayHaveBasicBlocks":false},"entryPoints":[0],"exitPoints":[31],"returns":[],"breaks":[],"nexts":[]},"results":{"parse":{"files":[{"parsed":"[1,1,1,42,38,0,\"expr\",false,\"if(unknown > 0) { x <- 2 } else { x <- 5 }\"],[1,1,1,2,1,38,\"IF\",true,\"if\"],[1,3,1,3,2,38,\"'('\",true,\"(\"],[1,4,1,14,9,38,\"expr\",false,\"unknown > 0\"],[1,4,1,10,3,5,\"SYMBOL\",true,\"unknown\"],[1,4,1,10,5,9,\"expr\",false,\"unknown\"],[1,12,1,12,4,9,\"GT\",true,\">\"],[1,14,1,14,6,7,\"NUM_CONST\",true,\"0\"],[1,14,1,14,7,9,\"expr\",false,\"0\"],[1,15,1,15,8,38,\"')'\",true,\")\"],[1,17,1,26,22,38,\"expr\",false,\"{ x <- 2 }\"],[1,17,1,17,12,22,\"'{'\",true,\"{\"],[1,19,1,24,19,22,\"expr\",false,\"x <- 2\"],[1,19,1,19,13,15,\"SYMBOL\",true,\"x\"],[1,19,1,19,15,19,\"expr\",false,\"x\"],[1,21,1,22,14,19,\"LEFT_ASSIGN\",true,\"<-\"],[1,24,1,24,16,17,\"NUM_CONST\",true,\"2\"],[1,24,1,24,17,19,\"expr\",false,\"2\"],[1,26,1,26,18,22,\"'}'\",true,\"}\"],[1,28,1,31,23,38,\"ELSE\",true,\"else\"],[1,33,1,42,35,38,\"expr\",false,\"{ x <- 5 }\"],[1,33,1,33,25,35,\"'{'\",true,\"{\"],[1,35,1,40,32,35,\"expr\",false,\"x <- 5\"],[1,35,1,35,26,28,\"SYMBOL\",true,\"x\"],[1,35,1,35,28,32,\"expr\",false,\"x\"],[1,37,1,38,27,32,\"LEFT_ASSIGN\",true,\"<-\"],[1,40,1,40,29,30,\"NUM_CONST\",true,\"5\"],[1,40,1,40,30,32,\"expr\",false,\"5\"],[1,42,1,42,31,35,\"'}'\",true,\"}\"],[2,1,2,36,84,0,\"expr\",false,\"for(i in 1:x) { print(x); print(i) }\"],[2,1,2,3,41,84,\"FOR\",true,\"for\"],[2,4,2,13,53,84,\"forcond\",false,\"(i in 1:x)\"],[2,4,2,4,42,53,\"'('\",true,\"(\"],[2,5,2,5,43,53,\"SYMBOL\",true,\"i\"],[2,7,2,8,44,53,\"IN\",true,\"in\"],[2,10,2,12,51,53,\"expr\",false,\"1:x\"],[2,10,2,10,45,46,\"NUM_CONST\",true,\"1\"],[2,10,2,10,46,51,\"expr\",false,\"1\"],[2,11,2,11,47,51,\"':'\",true,\":\"],[2,12,2,12,48,50,\"SYMBOL\",true,\"x\"],[2,12,2,12,50,51,\"expr\",false,\"x\"],[2,13,2,13,49,53,\"')'\",true,\")\"],[2,15,2,36,81,84,\"expr\",false,\"{ print(x); print(i) }\"],[2,15,2,15,54,81,\"'{'\",true,\"{\"],[2,17,2,24,64,81,\"expr\",false,\"print(x)\"],[2,17,2,21,55,57,\"SYMBOL_FUNCTION_CALL\",true,\"print\"],[2,17,2,21,57,64,\"expr\",false,\"print\"],[2,22,2,22,56,64,\"'('\",true,\"(\"],[2,23,2,23,58,60,\"SYMBOL\",true,\"x\"],[2,23,2,23,60,64,\"expr\",false,\"x\"],[2,24,2,24,59,64,\"')'\",true,\")\"],[2,25,2,25,65,81,\"';'\",true,\";\"],[2,27,2,34,77,81,\"expr\",false,\"print(i)\"],[2,27,2,31,68,70,\"SYMBOL_FUNCTION_CALL\",true,\"print\"],[2,27,2,31,70,77,\"expr\",false,\"print\"],[2,32,2,32,69,77,\"'('\",true,\"(\"],[2,33,2,33,71,73,\"SYMBOL\",true,\"i\"],[2,33,2,33,73,77,\"expr\",false,\"i\"],[2,34,2,34,72,77,\"')'\",true,\")\"],[2,36,2,36,78,81,\"'}'\",true,\"}\"]","filePath":"/tmp/tmp-2600608-OyiS9jvw2RBp-.R"}],".meta":{}},"normalize":{"ast":{"type":"RProject","files":[{"root":{"type":"RExpressionList","children":[{"type":"RIfThenElse","condition":{"type":"RBinaryOp","location":[1,12,1,12],"lhs":{"type":"RSymbol","location":[1,4,1,10],"content":"unknown","lexeme":"unknown","info":{"fullRange":[1,4,1,10],"adToks":[],"id":0,"parent":2,"role":"bin-l","index":0,"nest":1,"file":"/tmp/tmp-2600608-OyiS9jvw2RBp-.R"}},"rhs":{"location":[1,14,1,14],"lexeme":"0","info":{"fullRange":[1,14,1,14],"adToks":[],"id":1,"parent":2,"role":"bin-r","index":1,"nest":1,"file":"/tmp/tmp-2600608-OyiS9jvw2RBp-.R"},"type":"RNumber","content":{"num":0,"complexNumber":false,"markedAsInt":false}},"operator":">","lexeme":">","info":{"fullRange":[1,4,1,14],"adToks":[],"id":2,"parent":15,"nest":1,"file":"/tmp/tmp-2600608-OyiS9jvw2RBp-.R","role":"if-c"}},"then":{"type":"RExpressionList","children":[{"type":"RBinaryOp","location":[1,21,1,22],"lhs":{"type":"RSymbol","location":[1,19,1,19],"content":"x","lexeme":"x","info":{"fullRange":[1,19,1,19],"adToks":[],"id":5,"parent":7,"role":"bin-l","index":0,"nest":1,"file":"/tmp/tmp-2600608-OyiS9jvw2RBp-.R"}},"rhs":{"location":[1,24,1,24],"lexeme":"2","info":{"fullRange":[1,24,1,24],"adToks":[],"id":6,"parent":7,"role":"bin-r","index":1,"nest":1,"file":"/tmp/tmp-2600608-OyiS9jvw2RBp-.R"},"type":"RNumber","content":{"num":2,"complexNumber":false,"markedAsInt":false}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,19,1,24],"adToks":[],"id":7,"parent":8,"nest":1,"file":"/tmp/tmp-2600608-OyiS9jvw2RBp-.R","index":0,"role":"el-c"}}],"grouping":[{"type":"RSymbol","location":[1,17,1,17],"content":"{","lexeme":"{","info":{"fullRange":[1,17,1,26],"adToks":[],"id":3,"parent":8,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-2600608-OyiS9jvw2RBp-.R"}},{"type":"RSymbol","location":[1,26,1,26],"content":"}","lexeme":"}","info":{"fullRange":[1,17,1,26],"adToks":[],"id":4,"parent":8,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-2600608-OyiS9jvw2RBp-.R"}}],"info":{"adToks":[],"id":8,"parent":15,"nest":1,"file":"/tmp/tmp-2600608-OyiS9jvw2RBp-.R","index":1,"role":"if-then"}},"location":[1,1,1,2],"lexeme":"if","info":{"fullRange":[1,1,1,42],"adToks":[],"id":15,"parent":32,"nest":1,"file":"/tmp/tmp-2600608-OyiS9jvw2RBp-.R","index":0,"role":"el-c"},"otherwise":{"type":"RExpressionList","children":[{"type":"RBinaryOp","location":[1,37,1,38],"lhs":{"type":"RSymbol","location":[1,35,1,35],"content":"x","lexeme":"x","info":{"fullRange":[1,35,1,35],"adToks":[],"id":11,"parent":13,"role":"bin-l","index":0,"nest":1,"file":"/tmp/tmp-2600608-OyiS9jvw2RBp-.R"}},"rhs":{"location":[1,40,1,40],"lexeme":"5","info":{"fullRange":[1,40,1,40],"adToks":[],"id":12,"parent":13,"role":"bin-r","index":1,"nest":1,"file":"/tmp/tmp-2600608-OyiS9jvw2RBp-.R"},"type":"RNumber","content":{"num":5,"complexNumber":false,"markedAsInt":false}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,35,1,40],"adToks":[],"id":13,"parent":14,"nest":1,"file":"/tmp/tmp-2600608-OyiS9jvw2RBp-.R","index":0,"role":"el-c"}}],"grouping":[{"type":"RSymbol","location":[1,33,1,33],"content":"{","lexeme":"{","info":{"fullRange":[1,33,1,42],"adToks":[],"id":9,"parent":14,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-2600608-OyiS9jvw2RBp-.R"}},{"type":"RSymbol","location":[1,42,1,42],"content":"}","lexeme":"}","info":{"fullRange":[1,33,1,42],"adToks":[],"id":10,"parent":14,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-2600608-OyiS9jvw2RBp-.R"}}],"info":{"adToks":[],"id":14,"parent":15,"nest":1,"file":"/tmp/tmp-2600608-OyiS9jvw2RBp-.R","index":2,"role":"if-other"}}},{"type":"RForLoop","variable":{"type":"RSymbol","location":[2,5,2,5],"content":"i","lexeme":"i","info":{"adToks":[],"id":16,"parent":31,"role":"for-var","index":0,"nest":1,"file":"/tmp/tmp-2600608-OyiS9jvw2RBp-.R"}},"vector":{"type":"RBinaryOp","location":[2,11,2,11],"lhs":{"location":[2,10,2,10],"lexeme":"1","info":{"fullRange":[2,10,2,10],"adToks":[],"id":17,"parent":19,"role":"bin-l","index":0,"nest":1,"file":"/tmp/tmp-2600608-OyiS9jvw2RBp-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"rhs":{"type":"RSymbol","location":[2,12,2,12],"content":"x","lexeme":"x","info":{"fullRange":[2,12,2,12],"adToks":[],"id":18,"parent":19,"role":"bin-r","index":1,"nest":1,"file":"/tmp/tmp-2600608-OyiS9jvw2RBp-.R"}},"operator":":","lexeme":":","info":{"fullRange":[2,10,2,12],"adToks":[],"id":19,"parent":31,"nest":1,"file":"/tmp/tmp-2600608-OyiS9jvw2RBp-.R","index":1,"role":"for-vec"}},"body":{"type":"RExpressionList","children":[{"type":"RFunctionCall","named":true,"location":[2,17,2,21],"lexeme":"print","functionName":{"type":"RSymbol","location":[2,17,2,21],"content":"print","lexeme":"print","info":{"fullRange":[2,17,2,24],"adToks":[],"id":22,"parent":25,"role":"call-name","index":0,"nest":1,"file":"/tmp/tmp-2600608-OyiS9jvw2RBp-.R"}},"arguments":[{"type":"RArgument","location":[2,23,2,23],"lexeme":"x","value":{"type":"RSymbol","location":[2,23,2,23],"content":"x","lexeme":"x","info":{"fullRange":[2,23,2,23],"adToks":[],"id":23,"parent":24,"role":"arg-v","index":0,"nest":1,"file":"/tmp/tmp-2600608-OyiS9jvw2RBp-.R"}},"info":{"fullRange":[2,23,2,23],"adToks":[],"id":24,"parent":25,"nest":1,"file":"/tmp/tmp-2600608-OyiS9jvw2RBp-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[2,17,2,24],"adToks":[],"id":25,"parent":30,"nest":1,"file":"/tmp/tmp-2600608-OyiS9jvw2RBp-.R","index":0,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[2,27,2,31],"lexeme":"print","functionName":{"type":"RSymbol","location":[2,27,2,31],"content":"print","lexeme":"print","info":{"fullRange":[2,27,2,34],"adToks":[],"id":26,"parent":29,"role":"call-name","index":0,"nest":1,"file":"/tmp/tmp-2600608-OyiS9jvw2RBp-.R"}},"arguments":[{"type":"RArgument","location":[2,33,2,33],"lexeme":"i","value":{"type":"RSymbol","location":[2,33,2,33],"content":"i","lexeme":"i","info":{"fullRange":[2,33,2,33],"adToks":[],"id":27,"parent":28,"role":"arg-v","index":0,"nest":1,"file":"/tmp/tmp-2600608-OyiS9jvw2RBp-.R"}},"info":{"fullRange":[2,33,2,33],"adToks":[],"id":28,"parent":29,"nest":1,"file":"/tmp/tmp-2600608-OyiS9jvw2RBp-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[2,27,2,34],"adToks":[],"id":29,"parent":30,"nest":1,"file":"/tmp/tmp-2600608-OyiS9jvw2RBp-.R","index":1,"role":"el-c"}}],"grouping":[{"type":"RSymbol","location":[2,15,2,15],"content":"{","lexeme":"{","info":{"fullRange":[2,15,2,36],"adToks":[],"id":20,"parent":30,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-2600608-OyiS9jvw2RBp-.R"}},{"type":"RSymbol","location":[2,36,2,36],"content":"}","lexeme":"}","info":{"fullRange":[2,15,2,36],"adToks":[],"id":21,"parent":30,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-2600608-OyiS9jvw2RBp-.R"}}],"info":{"adToks":[],"id":30,"parent":31,"nest":1,"file":"/tmp/tmp-2600608-OyiS9jvw2RBp-.R","index":2,"role":"for-b"}},"lexeme":"for","info":{"fullRange":[2,1,2,36],"adToks":[],"id":31,"parent":32,"nest":1,"file":"/tmp/tmp-2600608-OyiS9jvw2RBp-.R","index":1,"role":"el-c"},"location":[2,1,2,3]}],"info":{"adToks":[],"id":32,"nest":0,"file":"/tmp/tmp-2600608-OyiS9jvw2RBp-.R","role":"root","index":0}},"filePath":"/tmp/tmp-2600608-OyiS9jvw2RBp-.R"}],"info":{"id":33}},".meta":{}},"dataflow":{"unknownReferences":[],"in":[{"nodeId":15,"name":"if","type":2},{"nodeId":0,"name":"unknown","type":1024},{"nodeId":2,"name":">","type":2},{"nodeId":7,"name":"<-","cds":[{"id":15,"when":true}],"type":2},{"nodeId":13,"name":"<-","cds":[{"id":15,"when":false}],"type":2},{"nodeId":8,"name":"{","cds":[{"id":15,"when":true}],"type":2},{"nodeId":14,"name":"{","cds":[{"id":15,"when":false}],"type":2},{"nodeId":31,"name":"for","type":2},{"nodeId":19,"name":":","type":2},{"nodeId":25,"name":"print","type":2},{"nodeId":29,"name":"print","type":2}],"out":[{"nodeId":5,"name":"x","type":4,"definedAt":7,"cds":[{"id":15,"when":true}],"value":[6]},{"nodeId":11,"name":"x","type":4,"definedAt":13,"cds":[{"id":15,"when":false}],"value":[12]},{"nodeId":16,"name":"i","type":1}],"environment":{"level":0,"current":{"id":53,"parent":"<BuiltInEnvironment>","memory":[["x",[{"nodeId":5,"name":"x","type":4,"definedAt":7,"cds":[{"id":15,"when":true}],"value":[6]},{"nodeId":11,"name":"x","type":4,"definedAt":13,"cds":[{"id":15,"when":false}],"value":[12]}]],["#sink:output",[{"nodeId":15,"name":"#sink:output","type":4,"definedAt":15,"cds":[]},{"nodeId":25,"name":"#sink:output","type":4,"definedAt":25,"cds":[]},{"nodeId":29,"name":"#sink:output","type":4,"definedAt":29,"cds":[]}]],["i",[{"nodeId":16,"name":"i","type":1,"definedAt":31,"value":[19],"iterated":true}]]],"globalEnv":true}},"graph":{"rootVertices":[0,1,2,6,5,7,8,12,11,13,14,15,16,17,18,19,23,25,27,29,30,31],"vertexInformation":[[0,{"tag":"use","id":0}],[1,{"tag":"value","id":1}],[2,{"tag":"fcall","id":2,"name":">","onlyBuiltin":true,"args":[{"nodeId":0,"type":32},{"nodeId":1,"type":32}],"origin":["builtin:d"]}],[6,{"tag":"value","id":6}],[5,{"tag":"vdef","id":5,"cds":[{"id":15,"when":true}],"source":[6]}],[7,{"tag":"fcall","id":7,"name":"<-","onlyBuiltin":true,"cds":[{"id":15,"when":true}],"args":[{"nodeId":5,"type":32},{"nodeId":6,"type":32}],"origin":["builtin:assign"]}],[8,{"tag":"fcall","id":8,"name":"{","onlyBuiltin":true,"cds":[{"id":15,"when":true}],"args":[{"nodeId":7,"type":32}],"origin":["builtin:el"]}],[12,{"tag":"value","id":12}],[11,{"tag":"vdef","id":11,"cds":[{"id":15,"when":false}],"source":[12]}],[13,{"tag":"fcall","id":13,"name":"<-","onlyBuiltin":true,"cds":[{"id":15,"when":false}],"args":[{"nodeId":11,"type":32},{"nodeId":12,"type":32}],"origin":["builtin:assign"]}],[14,{"tag":"fcall","id":14,"name":"{","onlyBuiltin":true,"cds":[{"id":15,"when":false}],"args":[{"nodeId":13,"type":32}],"origin":["builtin:el"]}],[15,{"tag":"fcall","id":15,"name":"if","onlyBuiltin":true,"args":[{"nodeId":2,"type":32},{"nodeId":8,"type":32},{"nodeId":14,"type":32}],"origin":["builtin:ite"]}],[16,{"tag":"vdef","id":16,"source":[19]}],[17,{"tag":"value","id":17}],[18,{"tag":"use","id":18}],[19,{"tag":"fcall","id":19,"name":":","onlyBuiltin":true,"args":[{"nodeId":17,"type":32},{"nodeId":18,"type":32}],"origin":["builtin:d"]}],[23,{"tag":"use","id":23,"cds":[{"id":31,"when":true}]}],[25,{"tag":"fcall","id":25,"name":"print","onlyBuiltin":true,"cds":[{"id":31,"when":true}],"args":[{"nodeId":23,"type":32}],"origin":["builtin:d"]}],[27,{"tag":"use","id":27,"cds":[{"id":31,"when":true}]}],[29,{"tag":"fcall","id":29,"name":"print","onlyBuiltin":true,"cds":[{"id":31,"when":true}],"args":[{"nodeId":27,"type":32}],"origin":["builtin:d"]}],[30,{"tag":"fcall","id":30,"name":"{","onlyBuiltin":true,"cds":[{"id":31,"when":true}],"args":[{"nodeId":25,"type":32},{"nodeId":29,"type":32}],"origin":["builtin:el"]}],[31,{"tag":"fcall","id":31,"name":"for","onlyBuiltin":true,"args":[{"nodeId":16,"type":32},{"nodeId":19,"type":32},{"nodeId":30,"type":32}],"origin":["builtin:fl"]}]],"edgeInformation":[[2,[[0,{"types":65}],[1,{"types":65}],[6,{"types":8192,"cd":{"id":15,"when":true}}],[12,{"types":8192,"cd":{"id":15,"when":false}}],["built-in:>",{"types":5}]]],[0,[[1,{"types":4096}]]],[1,[[2,{"types":4096}]]],[7,[[6,{"types":65}],[5,{"types":72}],["built-in:<-",{"types":5}],[8,{"types":4096}]]],[6,[[5,{"types":4096}]]],[5,[[7,{"types":4098}],[6,{"types":2}]]],[8,[[7,{"types":72}],["built-in:{",{"types":5}],[15,{"types":4096}]]],[15,[[8,{"types":72}],[14,{"types":72}],[2,{"types":65}],["built-in:if",{"types":5}],[17,{"types":4096}]]],[13,[[12,{"types":65}],[11,{"types":72}],["built-in:<-",{"types":5}],[14,{"types":4096}]]],[12,[[11,{"types":4096}]]],[11,[[13,{"types":4098}],[12,{"types":2}]]],[14,[[13,{"types":72}],["built-in:{",{"types":5}],[15,{"types":4096}]]],[19,[[17,{"types":65}],[18,{"types":65}],[16,{"types":4096}],["built-in::",{"types":5}]]],[18,[[5,{"types":1}],[11,{"types":1}],[19,{"types":4096}]]],[17,[[18,{"types":4096}]]],[25,[[23,{"types":73}],["built-in:print",{"types":5}],[27,{"types":4096}]]],[23,[[5,{"types":1}],[11,{"types":1}],[25,{"types":4096}]]],[29,[[27,{"types":73}],["built-in:print",{"types":5}],[30,{"types":4096}]]],[27,[[16,{"types":1}],[29,{"types":4096}]]],[30,[[25,{"types":64}],[29,{"types":72}],["built-in:{",{"types":5}],[16,{"types":4096}]]],[16,[[19,{"types":2}],[23,{"types":8192,"cd":{"id":31,"when":true}}],[31,{"types":8192,"cd":{"id":31,"when":false}}]]],[31,[[16,{"types":64}],[19,{"types":65}],[30,{"types":320}],["built-in:for",{"types":5}]]]],"_unknownSideEffects":[],"_ambientAccess":[[15,{"reads":["#options","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}],[25,{"reads":["#option:digits","#option:width","#option:max.print","#option:digits.secs","#option:useFancyQuotes","#option:scipen","#option:OutDec","#option:*","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}],[29,{"reads":["#options","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}]]},"entryPoint":15,"cfgEntry":0,"exitPoints":[{"type":0,"nodeId":31}],"hooks":[],".meta":{}}}}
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
{"type":"response-file-analysis","format":"compact","id":"1","cfg":"ᯡ࡙䂼ࢀܠ墠⹰ₛ⨢灓䤦栱䀭&℡ᤨ೨‶™堥樲Wؠ㰤䠧〬檧ᅎŢ尵礻ᬅᜲ╌⋈夥峴獊嗳䧊彬⢳ʰfጡ䊐Ōlဢ䲙獑җ㘱瞠傱▊祵ᄨ咸䕍ᖳ䮦嗵㢔ᤉ㛎άᜀג䀢㰠ተ噧0䨫րٔᓺ僪ö⅞ᐭ䬱怫熆㢀⃒*呋བ༲⻱拐挗笧䉬ᙇؠᗢϧ玑ᥙℋ⹌ṧܴ眱䋴  ","results":"ᯡࠣ䄬Ԁ朥ᢠ⹰ڀ■㚑䤦檲ⲐŒ≎ĸó⻀ᬵǸ吠拀ຨ㠠禥Ꮚᐰᨀ㢦瀠‣怫₱⧠ᝪ劭᫺⨡䲂ƴŔƄ¤ȄȠ峀˙憮牲凃㮓✾㸢䉧溔㤦⫋㗈L⨠ጳ౬怪ဣࠠ吡稠䄽ຠበเβ嫹籡㉮唦㴵᱀૦ᗨˈ඲â፼仂⃎晀吮㥳䰚呕睎⽟аⱊᔁ甥⏈兕ਦᬧ䲛敔Ⲱͳ敫玱畖Դ㎿Ⲏ㔊瀍吮❔ٕ垤柺㹃㻲䒦椾†犍倅㦩嬻䛈声←厯⩔ⵖ䏁᭸崹䰸㥍憅䱩玭፿ᯄ偬ₔଠH₶\"晠ȉᘠ᛬φᥒѮ䆀夌䀣䍀Č岠Ꮰݰôᕩ冂ሢ䀫⍀ĈEࠠؖ⡠֝ᜤ塀⑈ঃ∉㑏ᙊ℈喊啡ƙ]䨯✨栠௡٠䀰ల柴䂶ÌΔ䁪楊הv㠠಍睺┌༪ʧ㜏㷷琦摅㙆ᮀご᛻斸桏⢹๳ᢂਧ̒৿㿸ൊ䘳㨠ᒸ恂⌫㙦ᓜ竘䌤橰䍱䉲㡴滑䴈̚․㗔ㄍ枛忭灎ണⲯ玶ᖅἳ孜᰻⭃㡤䧅ה絈ඣáᔰ⧍浰尺䐸䑪洠㗈箠櫰剂ۧðᮒⁱХٸದ乆䙧件䓶ၜठǜ嬡☠⹕刬䦲懌嶴牌޷狢屴䫲乴⩊勶婰ґ稽䯔᫫俐唔ࢗ溧儡4ԕ犇䌒幗伓ਯ䖯瓯嘐繿䠓维ာ囜䕕Ȁげ䇜䙢䁜℮Ẩᙩ⇥怕䚸ၖ㋸△㈼害犢呰䩲䙷䫪䵶媉廕摖ړ䀺㫰渪㠯㫜巪⃒⎔㉸ᮣ㤾⍬⃏ỡ®䨧㹄ᕁ䂹Ū⁑⪩Ö䁒䀴廳გྖ瀧偔ᖐ㞯Ἆ化廗弑⼊౮婏且纘ᩩǶ傣礬۵Ⅸヨ䆼ⓩ᧘⋨ᅶ㢭妄⇩⬅⭯疀⺔ڐ̡䢱䵲娦岔焭䧒䁍䷖嬔⦕盘ఄᲺ࢕冃嵑涳䚓丫䆩皘ć䴋厓秛䤏ㆡ夗ᖜ⫈৕㡭㷗ඒ㔲㗋眍ㄦ梒⿩咫らÊ☬榨⃭瘚㴪ᦸㆱฆ㼬ᇶ⒫娄㇬敔㒕çㆭᴰ冃㇥⎪煜〽⃠桨㺬梇्⩫䆟局⎉ㄢ⏪㈮䅾␧䆸睫畸挪൸セ憶⢩姄㻨兮㛕嵡䉎亾ⓔ綂琠ؔ䡎秖呉灦擾䖻᫷䖩㢦◉═敶䭉料⩉ûࣉᖄࡘε㎹嗼永Ⲝ爸஍⡺⁨毋ଢ଼⽫℣㣭⭘⢸毄檉殮⺏䯴⦋။ⶈ浟䋉竭㉬⟒瀗➪眹⏣㝟Ⰳ㍻Ᏻ㝻ᝈ楑䛒瞷丟卋䜄䪷揆Ⱕ෤把氄暋⩕掺㝨ᆤ敺䝳櫉䣱᪆岙篤ʰ䁈ϐĎὦ挒矮橿幩⧠ᐳ敶䣾ᣣ狆姺ѓሞ偋搰૬敿⳽ɂ㚭勺–繄㈡嚆຀ሥ檺榍۠卞Š䰨⶘చ≢牨Ɍࡽp巺ᓕ倠ᯐ䇸଄⠴଀幡ↈਹ㲻⧭䐡〥Ӎ˴䘻ʠ祂䳀ఙ暥Რ嶧Ѷ᭮ඤ恫ժ墨慨಩ㅻ⨉ỰԾ̀ࠠ_Ӥ悢৲ࢥ擶䱢⚩ᒗ੤摬䂺∡梻㘂㐤㻀଍⤪åأኡ䊚ᯓႁ֢ါ䱧殡ᩝ⍸ࡁ拔ސ摤⠭␀泊ᳫী岤⳥ۣ⁑ó㚩穪擐㸻搹ጅ⎴ၸ\"㡍ደ緌⒟డ䂛◨怲勲ᆡڷ䤰ᢣ咾卺⸫恬仔槩琨ǉ㿮ȟ刪᪅䅸䭩椕〈ㄇ击⊐䙄l㒦剙䖬䓬⁤਒琨爀ਸ怾ገࣆ撠⒈圦煪䃀ᘥ⢁ᜠᄢㅢ଄湦僄婨擀瞔⼱䦐෤綱ᤀ\"᷄㋐㉽珈忭䭱撥թ㚾⚡歲ʫಡଢ傖ᣇ䌁ʒℵՈ刴怬ᓑ㈷ᅬâ䂵⼿㛴檱À槤皭▁⨣慤䍠੫ル°䬫㐲ૅ䶢⇒叫綱ጰᆄ䁫Ռ倄冰᥸䃙䍟吡䅭ㅂ朱⊠囜≫㑈١䋊浀⦩㡝杺╃五䨔╽׊堂᫋⪭Ή⡈Ȃ倳ဠ؂㬕⳵㻡慵䙉口⥙⟱畽旚睪恳∕䭧ⅎ掹哐ᤉⶋ猹灚Ц乌څ縱\"䎡䙄⩉ᱶ䝄嗺場̀⮵ཫ攀妢皰⊩㥴䥥唦朶櫻⻥扰命䛋㫗娕⢱൦º篃᪵⭅吾畫ᎊ呴#⃴䀯㘖浒笉甂⤪痮⥴ᐼ㩠Ƕ⬡⭎噷㫭भ潽ⓞ儼女嬣㢗Μ甾碈勈槅凿⑐Ł䐫䭋≢ᴸ噲݌剘°ϵ⒜加糚㡃ᩑ֖㚞䓌ᒚభࡽᗥ娪旑⪑㛗岼ᑂ䆈າ⭥౿Შ劧ⷖ渑ㄫ烫㗶竅廊⿝声敬勪梁⑙⮴禞樒忔犹㘵ᠪᗙ壃傀尀癶ᄙ㝖䶍ዕ⣝۶ᴥ债᝚㮭⍅ㄘ乺䤌㜕泽䃢瘕忚埗冝Ԗ攖亚梎庪Ჭ⩓น䜺ᕱ᮳㠗⁎⢆砾熼樝㳿搟ፊ⃎岰戶⮉吱嶌䦧檍櫽֍垦㊌笄暖ᔀ⴮漎媽⤍ଃପ㝥㪑㪗⿴瓚䴱揊旃”⏲帞崶䖗✈Ⳮ抽瘦㛊㺷械㟱緅丛㿘圠砮䄐禑伻㧞ᯐ櫗䘈ᔧΚ梄໘恔᪠࿩噡ἓ侻玸ᓇ㒃ݤ稴烻㘲劻抢ⵃㅞ⌱卶ᚌ䂈洮ᦄ㋆歎湆ἅ㷀ᒌおᲙ朚璍怴唶傹禱ᬫ䇱Ꭹ㕆㫊ᙋ䪖拠ⶱ䉺嫠㴫൜畛售㪄朔杌❹畮䉞᧣氨᯾㍐഻➊柖㻲ᴽ仆掼曱榓䡞玃㨆࢛皟奓䇡湣檻༝弫弸△巻榟専耍⇨⿎作᫞㮽⒘⯅㮷ၖ໅怾ᇶἾ她Ϊ婧⫔㮴垯矞垿㘗፛盙孻绋洋孢ͱ䏶႗䜰ቴ㕌຀糹ᚥ⢥ᗞ㰐巖ғ㝑⎾煱ญ昸௜᳷嫐⠔式ឞ䛹㜌壣瀒湶㷌櫇ᮟ䶔瘗இ盽災姰ể橽現殫࢝佩㌯禋㭘䭮│崚瓛柮ᖻ欙䞁嵶嬟ྉタ掑ᵆ䪈㨔棇廚玏㈖庙溶拹᨟ἷ䪽᠕槻⺒䬭皷ؙ俭㖾栂羼䆝伆组禓䮋孏昔嘁澖砒᰹祺㠂廧圚ྠ烷笝䩺氕⥛⺻䛊痫㦛∓⠏㒗䎅屟礛 咳㚻᜙想瘫㞵㤚绵ۺ䃛⟘孻溱㝻Ῑ涸磞畣㮈䏤瘽眯∥棵戬㞅❉滨ˌ㞯⃉Ᏽ盠࠳㐥䟳ṡ矍ホǡ廀眷㰧ᓵ䆊㉟⍀૤u灷㨛ᗽ棂焰丘㗲䛺瓓᪱৶曝獭Ꮊ桗縣㞛̦䟸⚬狍ᚘ柺ຓ灃ѻ㧭໻牏୘䯠憻睝㲸埽桗矿⬉狠ℵ癈⨚⽽⺕畝⫛⿲噘癛ⲥዱ繭しఛ෣嚿睗㝸翺伊ণ㷩⁋ℬ疗㱹ࡍ㛼ൠ爥䓷㙄㐯㔛䥷།犡℧僪盄য㷺ỡἙ╰汦淣暥剨䚛ჿᇡ㍳㬥㟬⺖འ丧瑘⼜ଊ᱙嗩⹾౓⾧嗿憍盃➘泤乪ཇ౤叡兮盰徺⟧兜ஈ筙牛ᄫ焈掚汇㺚฀盧毳冧ࣩΥ屟ɮ࠸悥᝸㇕石૙៱燆㏠恤`⹁ຟᇙ忤湆㍗י䃶八఻%ࣤ㜔ठൃ䁛狟ᒗ⌦噙㛉ལᙤ㛶椈勻㘦ࣳȈ䰛゘摈冇㍨奧⏼䇑狈䴦⧮䆑೰絛ᩅᇍࠧᬥ乆憀犿֥穏䄥厷Ⴇ屃橲സ榧䙉⺳࿟ㅧⳡ᪓࿓㊤ߺ漝㟈浚ᩁ䧐ਛ㾺㥍㺶ဈ仦㧽嬛ഀ睧㡈ᙌ䨄孆േ㹷࢘瓚࿷䧧盽ᯤ⿥煽唴䮘㹈凚璋㍹繇稠䱝၇≔প䯗㗀ᷭṐ്㌤⇭መ代♆烶᧘乃ᘦ畀䤥ࠨ煅⳵㚄䧛Ն⩚䆩燄媥ᕃ∁䪀䭥㥄燙眐毥㩈煌૸特浅憺〴䶘䫹爂૟⒥籎缘಴䊤敌伝瑸炇ᙉ৩࣍㫧൝㹶൬䥋ౚ懫矌獅׬楕佘䝄◫ຮਪ㎦ٞ⸸爴枅奎♧丌範痨棡༔栋䉃繠㊨砙͘㸰䲄ᑅ楄 ϳ䉯円梱啬䙥㋷挹ᱬ摮ኒኹඬᶱᏆቱ௑暃ഓᥡ㤗ㆭ⊫᝱唑⪚㳵ᰥ㓬㙩䊜ᆑ嘗憉卮ᇚ筬垻㍤᱉≏Ṥ挛ᨑǪ矂䎅ბ៯偹㎱ᅞ崨㙹઻ᇑ䗨᩹䉨寱⫭֤䋗ẞ巩䯓㈯ᶑ坨癪᱗ᎁ穋ઃ੝ᶙ澭庋⸞ᄱ䟮ɵ嶳晙灭٢⌱ᓱ届㉫ᵠ彙呷䚖ጌ夥䓩䆁⌀埨औⅹθ澹㑌熢厧潩᱊ƕ䫕ᷩ楕Ṩ䭕ᩥ㗯ᅿᎤᛅ➮⥸抛ქ䯫䡴叛橮㼑⡦ૡ᩹汈䙫峇ᯥ嗩柈⸇濉䣋嚙䋢幅ᆖ癴䫍ᶶ宫䦝揈岙擎皂⯾ᬥ㫒楷卢ᐉ研ʄ⌬婙埩筀̢删%ይ㠓溯粫ᘡ㣋偱ཤ枡⧫缋䤕圀⿊戁狲╧坒㹲䋊☶ゝ᡾ᳫᒥ┲敻ᾁᓵ㑫ᬿ拒磖⢃ੴ瓎旱ⴜ刾ᔞ曦傒㸆抱撑⺲屹Ჾᓝ⓳ㅰጎԩ㳲具嬐埣㉪尼檻䘎⼃⸽㓴咬┒⩾䝟呾ℊ弸᫿䗾⽪ྵ缰★⓫耆㋙塮ㆳ睳㋔□⇪㼍嫜│㗪ᦾ猌撽⤪杻攢柁⬋祲ή嗠㤂Ѵ崄㓮㭳殿મ噵嚫㖿䛗△㦫㌲܁朅㉺೽ᜀ嗍⨥╹ⴙ㑡⾃啼⌈喩⫻笼峫䚅䅫ᶻ㔛⩱ⷺ㵽竻㔛㩢湿櫧殉⢊哻甝ᛳ⣫㒲ⳁ婢⠣Ά᪺⁍㐄厏Ԇ㛽⳺漋㊭䖍な㭵˅㘲せݴᚲ޲㑺吷犩嚑ニ斺સ垵㫢ᚻ⪦璏䷋⸰䪲㚘ズሿ皠㕑⠺ⱴ᲼埪㣫Ź۶㝣㻻⽷ڪ唸⛺䓸囙㗝⇊䑴櫷㘃ℝ箾櫧▨⤺彰ມ㔧✓⇻匐瓳⨒瓴㛷敓‫⛻ᛴ╀㎺墽曜眓⻫糵᢬嚷㬌⋱⃑㕷㰺ㇴૂ呟∊ش盅瘑㚛寱滕㞗⯋稀㼞皆㹢䏿嚱睷∻㗽挓㓣㚒㪸እ瓅⩫䯳ƥ㝝㻢᯲欌㟗┝㯱圓䘗⍪垼ສ㘻䱚⍿瓑嘦㺻፳㚗柧♛ᥩ⤼拴廅⍃ᆋ৔坈䒥椯⩀俅瀧十䢬厨ᙄ椭䤧᪄⨢)壈உ㝠妃ࣟᓤ摉ᇭླྀ彦ᑿㅽ䫤䄄䅤㤶¼䇤杈潧䭼圄ہ爇䭺ᘄ倣弯䯪啚羰䒩畹ⶺⁱ曛ᜇ℻秲狒⣐簛Ṽᜏ᠟㋚侁ᚠ哷▂僸⼚啝⻺⣿⪼㛖↦㷲ᓍ㜕㣚й䫶ᐻ㒛凵䋼乯⼧叻ۦ睻⫋௹∂乛㾚䕝዗㖏㓆ະ㻦້⯛橾䫀䒧㊺柵憠ᤐ稒籜ě㮹㱆睾嬌璄⮺样ਗ眴楆◲䧒皽㵇⡹䨟ᖯ❆⳱৞䳏㈧㵟䨞䱱␊呾⧤຋㦦㍛⨀㞅⹲塜ǭ䶻⍲ཞ⇇ᜰ燊尶⇮䵜炇ᣳ㓸࿰粆ᕔ䇊仿堆࿂㼙仟崛⍰㋾ཿⶆ卷ູ呭䕚ြ媰ⶠ綺俳ঢ়乆㧪糸䧌Ⲳ㓃⥑⤓垫㬆䵓㪹㕦㋻ཐ᧲འ渷Ỿ稞⚜猝㽱焉䴋゚竰ؖᛌ符ⵟ㧖侢籶ࣵו瓢汶淲ᖬ㝰欻㉱ᘙᘃ㿺፜⛙⾋⛇壗᦮ౌ濲䭘▵伲湃歞亡⸁℣兓仦ⱡ㹆ⳟ嬛⿒愫᳜䊠ർ样䵗㧍䳜硶⩼眜ཋ⹊廹滻ⵉ♷录᧛ⴿㄋ罟ᣐ㛊砶㡗䧐⹆戶䑝榲ည簧ќ䷥㙂緻䣖᦬⸏⧗䡜㨒㕟䧶磘姏歌欛奙痲⸨暊怹◔痿㐧˕ਚⰦ昛筓宀沟㖶૕䳳伟ⵇᒳ旸瀒缛珚溨ഺ棳ヘ㗗俩㍗ʾ囔Ⲑ㞚⡞狂溣・⏖⸕ⱆ狖ៗᲺ瀌紻某㗿洔愶⛔䗱举⽗姜瓩䶆猶㫹瓞涤㪺әຣ溹⯕㏗⻨丮䞆䪋৵渼罆㷙ᒿ瞴⩖ᥝ⣾⼶⹖᧻◚埫㸷⋐涵㒆縦ӵ秆ൡ縮懓ᤉ⒀瀶䁛⎿ⷌ⋺ಒ廎倞稷搒ᗶ棲ⷒ᧚࿖櫷矕揘ḿⰛ㍞戄 箦滒ᶻ䶮恦怡紀ೢㆊ㎆਒滔歛绛娅浒涖䝖旍漽ⴆ翷巠ຶ确䟛疹癗デ䲔ᘊ浾灢㟞泿㒡标ᯖ䇅⼶渖䚑縘溢窒㿘淪啩潶㊒఍Ⱑ狲悚涨ᾛ㮯ᷛ滲嵞礛໛叡氦㷷濒೬᳍⿯痷痥汙慒䇔␃䒱籗䐳巎⽦檯梐⫯溇⠯ⲵ淡俅疯ዑ஺ᗉ愂㆛揘怑祶◑瘄己絲榑ᰕ暅炫᫼఑ấ繮֙ខ仕㳶㯺䗮ᵍ拎⒘䎿䠖缓⢙㻈瓱稬澺㏁ဆ尓ᚙĆ差翯⮉嫠洓㥒ग़ජ滴沯旱㦫善楏㺜߶尥爊柒峼幾畻勓λ⻾测㆗⨁瘩柯ߚ䞲囆町珲浤㒡礎⟘渜峛⌏᯵㯐弃㶮䥳䶷⒖狏媔䐁哚梖ڑ簋咁汒㚑嗛῕缯愖绨㲦棚ㄚ␍澱招᝜ᯁᱳ笮嫑䟉幓懺ኜ厯份瞿瞑厡㸜紧殘䯞⽊Ⲏ瀽緝徱ℎᑝ᯷㷃㩯枓峫廰笎崗䞿圆櫿ྐ᫁㺐摾疘㎧䀟岖㾓ᬙ吣窷匐䷹㲛娛ᶑޠ磙碾焞㧏᳦板༒䰚ᵓ緃ᤒ漃㺥眿期䟧漕澮奰䯦亝瓟宓儊㲴爷㗙⧃㿃砮ⴑ䭖㳰泷ᴒ䖮潺燞壔箽ᐮ穟䏞៉㖚欯㡑倔䟫燮嶔堕潣歯ㄞ堘㴷筿攑澱ᴁ曟ƛ㚡粔朾沜࿟㑝痯⮒濷淗承⎖⾽嶩拞漟Ở緱㗟䂦痩伊枿弌砧慟ઽ▐䳬禇簰炯娎᫚᠆ឨ滑桮洩⊕䧶Ӫ䮋Ჽ癝䷎䴘ᦍ微㻛⬱挟ᇴ᳐秷㭿ᖫ獟䰞伙切㿉瘬篶涯〼瘒俱㜢㵂瓳䉲䕹圊濚ŀᨋ構ᖍ嫗㯨ពɮ珫忞捺䠊㖧嫰١懇㔝巕俩ę絾石䴮ጚᧄ殭ᚤڲ䞧៘ଐ᳷㽜籶狀≖ᨦ܉⏕ኻ㣃晀䳼ᅴ᯦⃟縁匀㕮㯛怶࿅ŏ塔所冢帗㓤ğ紉痵䤎༥〉㶸Ń硠ᙟ㊢粴嫶å崜ే并筹栊㺢縱毝溠矼暔䪤⍰惊⇉ਠ㪲妡凓ⓍᏔ䝃ҬỆ壩⌡䥚₩൦咃噥㇊碁ᆠ₃ረلⲹ㉓ࡌ㜹᫤㺤沃夯儖ᨼ䲒㗁❃瘳⊗ಾ⌑䈄ᖤ幪䤠✏Ⴧ澠砜ℐ浫ὧᔵ痯䊡紙ဈ⾽Ǉ祘ᯏ㬜弔ᷯ侀˳㌐∞笘䐇柒滊稨ᜟၣ稩᭲佉瘕瘣䩡⬛㰊秐繴ᩈḧ⧜▓⡇䂹細஁剞杻爾᫏懋礣挀搕䐪⻻ᾃ䏨਋务̚㴉㢃䄭㣼ឳ⮣喷䑌Ⴧ䏾囝宾桙帹㟆∙堿母Ⴃ瀖эὴ嶟疨⠱%㌍࡮⻒פᐏ㠢ே篼㼴䈹ફ䕊ྥ夳䢎ᙚۚ柀䌢ᠬ⟺पⶐঽ䌱宧⍏㎶绘䑸ነ䅂术㧠㜪᳕畄㤾牦洇㡳㩰᫩洐峼㊫ᗲ厙∤ຏ廆䰺縺ႎَ祚᭯⻥(㻹獪≄垰Ⅾ䋙ᔈ࿄繞ѻ毠梥圐㫧➁㱱੅䲱䦘㚍撙㹤ڏ暀椢碨᝴椋ʩව㮶潛⸾㾫⺷稯楗㕃¬㛻惔䎜ྤ㫡䂤紶呿儵嬍核憥ᄩٓ㤸䌋ഠⱱҤ┹t兾櫄ᬨ殂ᨨ≇ଷ屰痰⃁㑤ᐌ⢟ీŮ淈桭廑噛㌣∫੔ギ䬦为ⲙ懤䑶ὠ喃న忱壪糸ิ㏡㩧䌊璚䈜祗欟㟂攑幏烑ȣऀ⍎ŧ渾擐煌ݓ椸濜Ꭺ⑍孵ɹ಄₆ཧ筈呲熚㣊᫘嫃梩љ䂣䉨๜⣢杙伹硻仴Ѻ᧏≝咔翯磝⌠䢜⇑ध瀂璃繳㥁ၝៃ┑⫷礎捺〢⑱繤ܸᑰ煯䘒ᄤ倢ਬ⑉⃸ኁྡྷ㙱滈ွ䡶䇙݊ᩏ⫃㾪ᑗ睭掁ᚽ垑㘘⤵䒞ㅈஸኘ䧂ⰴ繆愞展灧徖彧セⲘঔ♡ᵿः槒ㅕ烤ᐄ乂Ⱁไ㜉䲍爛䞨Ḹ羃䆬॔ԁᎼ众孎⡅矩ᒒ⇳䗞ᜨ紂੬≙Ô扏啤㌩尊男办冒社ᒐ燃碭ᥐ䢫揫਻嫱㤛⢽䪍঎߱ᠴ煽玔畢漬䌘๬Ⰱ濦㢻犅⥜✖ᵴ籕䂯㡌ᔛጄ猼∱ॅ℻౬Ǔ䕕ᛸ櫜⡩⁝ᤚ岍༤嶑൅䛯篖䥫⬌ᓠ嶳㡩扟ᔃጪ俨䳩㋧氵㒅檽➑ፏ㷃刬൜ᄇ␉ຂ㳎缧ਁ汯焷⛹ဨ䌳籮ՄԆ畡ॗ䐱凇₹ኑ⹓䓩ᜈ泍惮♎㓴勾睪⵩䳄㺳᳉䆦☶ၴ熂䕫ᩔ䓫ቯ睊㷞㽇縵窝ㅃ⟾ጄ䏲湩ㅃ擖⋺伒㻾粅㪱嗏৯䔥៉ࡲ⧑剆併璥પ㷖ᣤ吽ቿƐӭ჈抲䪮⹝Ԙ㍚佲⥞ᰤ㴢৆榛䘳ᇟᡜ棨ᵃೃ厪佔✹ቧ亴婡ᦸ䘖᎔噜籪㙅焎̎瑬䀊㍆庱橾夬斞援䧓箖Ł棐損ඖ㐮䡥଍Ѹᦢ摅መ暣䥮桜ⲵቐ䡦メ᳧఺߁懏毃ᔯ૝哩ᅖ惒ዌ䳌㸉䤇瘻⑧庯ړὴ籲玨݅瓻㶤৒⍙兛纺௟⧕⟛ᓧ㢳䃯ൟ䳿㈶灎㖩䵉δ剨㥑筏沍㓒堪❧ュ㈭䯅嬱໛皰⊗⺸枾ᗌ爜㫪⏢哫右盚〹劇溺粃樎䕳ᨈ垲ʕ孞㳄㊹䤲㧹ņ纸璏⤱䙥Ṉ瑳Ꭽ䕒⭆猺䢏光姆䖺䊍⹫稴᢬妒㭩⍌☢ᷧ䵜ⓑ佇䲹༽䆶䑱ᗨ䄣᧬獖峻勓䯮㶙瑺宼緑㦼䚷ᄢ禒ᳩ矯笰ᏹ䥾㴙溆⾻晧Ỳ䟠娿ᑓ戗㝌Ⳕ፣䲶⻹弅扊⢇もᩴᣰ杢剑㒦⌮䢍҈㍤ত娲凛↟䋐妃୨怱棳≸☚࿱ᣦ▲䲂夺撶፸䅂擣⹗㨦ョആထե₲㩃燊憷ኘ懐寨㺢ӮⳜ̧䧂↖ሆശṽẤ␠墼簴ᙩ佊磋䏳䭡➉ⴅප牰構无扢篣ᯬͽ䒽犜䯖↙Ṥ⮹ၫ奾ᙤ婈䘓措彆Ӱ㐓䡬㡹२憵ྡྷ槑篳ᖤ栒ޭ敕ജᎌ⢾⍹ⲇᎽ噫䖘敱Ḳ溃慮惔糇㋩䭾⊹㥦ɶ抖禖碟敍൪䀕䓛瓶㐊⮖⿑洅殸䥨ᥞ擄匧㍲䦯ბ㤙勲䣬㚥ᗇ䦀Ẏ䦖䔅ᖂ平㇫⭞ᴔ搼⨡⯪叅䁺䅾慘⚘峜兓㎗፜泴䬿俹⛹債瞷䥠⥕斀刌亓ᡌ㹇䲹ᒏ䣕劅♦ⶺ⚲⦓ᛣዘ䴪ᕭ擝挜䭖ⱉ⛥沩汹ẀՇ⚠嶄垂䣬՚̃㎹䮡◅㥇Ế沒՟ׂ崒䈒畉㍗ੈ䊤䫥ㄙ懅䒵౷妜朰宪䈪测㝄૬䨶ⱺ∵斷⅍岉䕚䟂忄䫒䕏䋄勪斮䥊⤅呵㢸ᖁ夷ᗵᴨ䍲矐孍ዀ䩚⥎㢵⡴幼ᦏ㹁☝ᆢ塃๨ⓐ䋈ʹ⧙∙䌇Ž⯈ᔲ晌優䠒嫎⭆Ჵ洟䥒㓅⨇ㆼ煹⧚敜夊匒ͮ勌䪼⯭⪄㪅⮄ȸ▇ㅒ咲夌癋㫌೓漽⪏甹⓵⧦澿祳缘啟ᅢ䰓⠭⥊Ⲿ⭟ዲ➑օ噵㩦攦┟ᒄ毋ݯ૓⳯⩎೉⟵窄穹š✒囜忬勊ࡕ峒櫠ਾ⯆㫅縆捳╿⧱ᒖ咺埪щ糊ⓛ玵⸍ㄥ⫚匱敼ᦖ唄儊槪忬Ṗ଍䪋⽶⻕㊵ᱸ涗喓擖孊娒⍉䃗᳥⩓Ⳇ⭕箶⍶穸◣園ᐺ粋៌ۇ拜ૉ⺽♉姶潺榝瘉᝟ὒ權峉擐嬓Ჟჺ⫮猵⪹ㆅ㔸䫋៚滪ዎ佘窧λ⨽㨅౴❱㶐㘑䑺壚憍࿍潌窸歿⬝㲵ת⥺ઇ疗➞坦瀋埯统拸᳨Ⱞ㶵摦㥽䥵র嚎崪戺⣅罘匟猱⿹㤵片╶煠䶷ᓵቬ岻㹋ᓹ䫲੺他㒭䞷䣵喉ᕴ㙩悺䟫ۋ勛狟殲⮃ⱕ⁷㍵捾⅜㞗ΰᘌ᮫ⵙἸᬡ睝ℭ慵慾ଢᘎ啂奊䩊槮㻇ܟ⯡෡⩩滴㤀嶋ᕨ៥抢曋㊉槁䜊᭻◃㽵თ干䵬痆㓉倲倻䡩ǆ權૷Ⰳ⎕淆Ӿ玎痂㗚傚䟋敊竓۳毐氕⹵÷㱰䭡്䝭ធ園┑Ӑ㬎䩿Ⰹ⠩搄㽲殌ָ坑咲䓪暍⫉䔬䯘欣㞭ᘚ⃷篖ǋᖅỒ焒䊋䙹ڪ宋⯊䴭۶⼲㶅ঝ㘥哶灻ઉ㹏拌寸歳≕棕ॽඖ䵃嗞園䱪ۈ͊㬃⩒治㬍䁵ਅ㖒疓㖢塶䬝䖋幙഍櫋⻻㑵ㅗ㳱ᎏ䵲㠙尊治㢎㗀㛋䮺⤭㍕๕ி㭴㕒㒵巊縻濋ෝ໺Ⱀ⬛⓭῕ㇷ㵮ᴠ畂ᶆ系㚉ዤ朧᯾悁㳁焻⨶ᥔ䜕ڔ䷢䖽㵇璿䌌৴㌈◄塩䑿範䘓ሸ䊃न⌫ு⊶䢟Ꮡઁ唷癫ᢓ䜓ֈ哐䗩㩍棼穽ବ⫸㣥嗖峻䏄ᵨ㒪娆壊箏囆嚬᫮俋┍䛔⽶箊ⵗ嗑堖噣緈槗圃㕻⽡㏽埕烸楤⧁䚛ᙔ矒፫䅏沵⭚淫❕偗Ǿͱⴱ旛圆珊亓寍ᦝ嬽汛⻍揖ϱ㞈瘚㖡᫶埛垏᧟盟㬑檝㤽䊗拺ᮈ㶈矝媗ʻ઒჎ᓉ嬳榻⽍ᗶ台孯㥫㚎ᗈ罊㩫ⷜ媭嫪榕➍緷淸㶐Չ會ᖦ毚⤊׈欖篕㚌⪉≖⋱䪠畽ᒷ兦奚揊ස溫嫙䢘㵍⪖揰ᚓ㤱㔅忾犛禊睝粬穗棍㚝ᴖ懵⭯丈㘷崎熛揵ᷝ漄櫏ⴙ㞝炅ַ澊۽㚔帢屻侍槄亨ࠈ榏ⷝ淫殳ྃ㤠㘂坮斻囌࿖櫔笶涇㖉ഩ㜾㝸͹瘁ሆ䘤而⿚囃檠ṙ㙍䊖凾㭢嘗疥可㼛倏䂈组ڻ楠狝圗㡙涙浽皺叾濻压㋘䇀㭨ḿ✚倖㡔ᖖ㵛穵峡䀦ލᕈ庱ߡ欀慭ḭ㭿䃫ᖢ൥凨䏺ԏϙ弋橄ᵐ橣众⌽澚㗝瘖剌氚␸ᗌ䆱穈ᦺ壕ਖ䭵ᾂ秿疈㙠䌚稈㯕䆣ޠᩐ翩ጯ扽徃৷ᘱ倪䊧嘾籟ຠ媾泃㱣ᵺܴ捹綬㓅呓଻ᦉ叉瓢ߜ᫓㥩砕儶ݲ⎺࿰㹶䱚㨹䒉㻣䬜滜⻣ᚭ仼焄痰࿧凶垦嶎ࢄ狱ت᳠櫙↯৾䄘渃៿坚侊半撉㪦㨺ᮞⶑ䂯⅍ͩ㗐㖶帱䴛ᄺᙕ۸䞷棉⤍䒭ᖹ彪⍁瞸㸎䛦⒏埌䚦宰ᦸ燣⊭異楼㔷ᓨ㚺快伻䂕䎚䝛䧸捉甯ౚ棾樍໻員坦ⰺ岖嚤䛆ᦤ炃⍔䛽磨掯矌㨩戛缎῔Ȝ䝪ᱫ㺾欆❿⊀Ꮯᓽ浱䄧㞈⹉⇦㪧溇㣮策⡓瘳䶧೙孡旚Պ䏆滦ݚᬲ彝㢭╴䝶䵿瞠㨖橧ᰫᭃሗዌ᱄渃䵔㹝᣹᎚㗅夡憻ሏ⽡䬗ޡᾰ悳䆘劻焃⍰䵫榾罆ヌઁ䆥擜瀟㸽䀯扞愃淲侧幾仆ᾍ択糰橾᧗啳Ĕ䥙礆厈඀㖞烻ᔌ咚以➉沄纽㍯ᑗ焊䍌璒㒿㾓亍⟺槜抟滰瞍⑭瑐⾋史㘄㈉獓᠋ᢗ標樤᷈抃≮湟籸䏓ྮ孉揧刻㢖↯ޭἸ楝灭⡱㔘㥶侶㮹姦燮⯯㋎孄浮⿃㋬㑙䓥ᶒ亻ᬄ絇ᘻ嚍⪤ٕ⾔捳◭ླ穴㏛侳吚璆ᎉⲂ懵᪆ⴃ㦳涭倻多㏠࢓哢啢ൃノ價น椂፤喖冬ក搢ᚬᇒင匎⟦⻃അ榱ⅽ猹ᗼᆂ@⽈垃⛛橎毓⋠䤕歸㏦䎗㲎塿䚻ؤ捡了☪寘✊氇棘篃䣺ᇻᴃ㴸䳪㥁烦િ㗖妤朋槐睃橏粰焇斓౜㤹昚㒽㇇娂ᮛ㉬斳ᔭ奓ໟณ亼㛱崚ᴸᚔ⧫䚚᳂痥㧬棙瓡环ྲྀ㛑翆⚼ڕ䖦竅᧼爃湎᝞洋䌦䶖㒉欆ឿۉ䧠㭤奬籫㮒䟶媘絿ቯ婾愶ʾ寞槄摥ᨀ䱳ᑭ᷶生⎗౎㎞矇㘐㆏㻬䞔径❃͏啟ㄓ㏿ಹㄵ䘧弸皂旀✉ᮬ曃晍橝㳤Ꮧ乺㶸䄷凩䦗缟᝟劼愽᧬哞拸⯔⿬㻅孺ㅾ揀嘚暣Ṅ眆⍎磔烶ᎁ乌㊙狦砼碈▴拖Ṋ罕▵癙粿ᘎ⺤㨅䕶炽䦁ਊ噗㙤楫竍⩾彴䰊⹶㧺嚷憊㆒秼㰔徘澋操㹕挋㎔ⱌ㛹䕧➻ඐ▣筭Ḯₓ䡭ݖ⫨獾⻺㐅籇䊿䦀ᗥᙈ姺涝ᐗ䫐䮉ᶧ䵉娕㖷檗⺝勭暂滼笋⇌繕瓦⮿ᝲ㧹乶䈖埀᧩噤姜暋湵曞㏐⎫ⴼ㘱磼ᄼ喟ᨈ䘴彂搥敎盙܏歴㘽㽥䬆祸潙⧷䙎孴欋์勛㫥綁砜㤕缶唻玒೮圛ᩊ琋ዏ㻗Κ涔ໍ㕵灖㕸溚㧵穽椆羋૯ۛ܅淪㑃㳨䋗䣼䲃䈔㝭彄皭᰷竑೬寑乑㏅澆』皕粵㘫⣆瀎ά䉓✒毛⚯ᠭ䏇㨎㎋㗐㠕夠矋㕏ෘ竵㏱Ⳡ䀌䓶㓩症嗕ⵣῖ歳溌ổ䬔㶬嗨ㆍ俛ⲮǇ戄朧᪶㧃⛌㗖໺歠浓㈭䭖Ⰽ低Ḍ皭孏⍫枏ໟ惧尉漤墡穇⋹嶕獔嘮ၓ␍岏㋛ⓡᬶ泷導慷白ᎌ᳟㠏ᡮ噹檎祕ܗ礠湗ㄽ扆出᚜⧾䘺屒慛漏珚櫵㷅洳ㆽ焗㛽ྃඩ矪᭐烛ᰯ௝泽箑⻭儅疗㑍垈㴚矌⼮濫涎㛒㻰⮌ຶ㣵瀯ৼ劁痞瘰侬洋ɷ㫘洟冂澯㞕䭶勹侈巣➒徖揋㐽ࡒ弔残滭㇝禼⮊暋㓫眞峻㻪梗囑Ȟ绕Ⳛㅉ唶៸ಙ喾ឳ帆撧棙廗勢⮷⸻㞍熷㡘अ憾᝽孜搳侎ᑑ−宄濎崩弮⁚泀縐ྻ姶礻㶏寙䈜നḀ緽孷⧹㝔␘基丶牧栎珞ംݗ治㶡壪෫ᫎⶻᙌ湾檋㔽⢞⛭݅Ѵ䙰吆ⱉ呗众曘ⴜ溊׉׼冿珂用噐䭩䨖Ɵ峰᛽ڱ㢁⡌劑太涊瓈偠∶㩢㣥捴ᚔ⥸㌫瑎粂_䚘⿰盍甛婙滗␆ⴗ灮㎧累㢞㻲⭺ᶸ筃佗椾टᗒ฿⣡撛䊆㣓䇤孩淨矉渚ㆼ⤕疡㞤多査甿叼᳷㭬Ḇ㔱夷函㎜ඣ㙣᷹殻㜾篒伈搘佈綱嶯䆿䞑搉༆㦑缧獎࢙㌑ࠍ⻀箅抆᭛曐Ꭸᰝ嬿㼫于䏚ț➮伈㴉佮柿㎌珦๎㾹碇䲗㲝䭲᭢ౖ㕓历揸緕緟䙌㰂漻㨍挺᨟᮸嶢㓍曮䃞洇瘓乁㧱死紾ₛؑ㏝᱂甓嶗͝ᦊ珁ພ㰣㊷ᕭט稇㭲Ὓㅝ受濸紓緂ဇ彥狻熼⯝眀᠀圢簳朂୿䭘ᷞ❧ᢆ愇৮˝嬌㭆Ή㏫穷墺䂚珜➂寙硷焿沘䘓朲峨磓摶爯䤄䮡᚟寕縋༄ʖ嗽៭᲼㫳巆恘甊惈ྭ㹑朷ଷ䶙ụ㶸ཀ筄嬆固挒㏇矆㻡缷坿པ爅未᳝ポ兖翽⾐ᰒٕ㭺⪻浼矞׾篤⻐瓽懮凙䞆ᯬ瀀㫞牻≾硞㳦ញ忼筬嚖宗ଌ憢⺦⡎殝眾卺☄楶ᵟ呋忏ᑉ匜宾犠㮭潷䶎᧜添ះ淓ㄭ叏峜眂᧡๦㠵憳╼㝓㛺ᯮ庮箻䊏滛䓗䯢滜㽅畗௽㷝☊址琤㥻唧Ǿ澛᧚溨嫻⡳䐌㛑戎宕Ⲻ笻榮䟟嶕揇䝶㡽汧޽ޜ灶ޘ幷ល尖୘嬄㗯๫塵泛檻䢟爒矿巈㏓剏೛㔙䰍濚㾅縷緽㦑淹ᕐ溉㶋忇⑛紅䖧⽥㸽朗件▘◫济涚筍氎㹝埏掲㝈㥽滭槉〵廭㞠㱒罻䠿㹸䜈䒽激㥌牳纾ྖ揷㟂㽆焬撛Ͽ⫕෰垑㦞笯ᅞ偐Ԙ侎涾罍簎⩛ላ簟݈翅窯畜墚Ͼ䠔㹡痣匿❙㈝㯃ᾯ㩚环᫬ߓ㇣筻佹熧涿⽟ᤔ➢྅㬙繷䥞ᇟ渆插㰦照媇ઘ❳ᦾ❴縓砯罞㔝؁㍚㽦瓺塾拘എߩ漙㵝溗双礑᧨垈㻺ᣬ皎墝☈㎩潝㶾篷≜䮐ή㭿⳷㧃憾⭸㞎䟣⽡幙稯盼⌜䗻柽幁类屶চ娕◡὇⸳粗ќ㌑爎͏峙畇北䫜缋዇ᛞ熒綽傾᡽⤷ᵏ䵔䔳末牔械县朲㮈㥇᪤ટ湴嵀ਔᝒᠶ䌭䣑⼜俦ࢸ㮄抽癧र⣬Á㜃㻛啚ⱋ֣૾紇㦥準彑慣⇑ṣ瑨Ἢ䥞ರ⋰㼱稈㝦⬓∝䨘௙Ọ䀥疩䈶␁ה㻪㣱ↁ洷ᘱ䌎῕ὤ䎥冫溢榩吃䛙是㮢䯢礭ఫ椋劲啸ጨⱃ㊺尽㕗≌ὐठ!↕ 䨩«°ఠ季⩦䁉ᴙ䂀Ėʉ䳄犸桨祧䐝࣐㈩欧氕ㄫ㽣㲇䎿㮜丟㟁眲穛歗䱝≼᯻埸漊㞧偓រ羊无羝㽹翷牝㴖妺瞕懊䝏劸ଚⰙ㠵㾾歷禤糢㘜䱮录ጒ營✚㺢濋㺍縄໿ठḗ䩓忬勛熠㯞᳄簔殶倃㪵穏繾㬗௺柖Ḯ矿䏓戜廴矤武窝槯ᖽ眜們ᬠ幝硰䯾㻠0䬊㓟㓾栊侉甓翆ᑌ喞ᡢ》Ӡ⎷繾⻞嘟氇㾳㻭翏睐䜟ᰚ濳徔㊗緿䅩ᐛ原䏈罍㫜敓漘䋯੖嬭∘洗有䛻⧔㾉皍㶿㨱燫掖䷯ᕎ唼樚協竩俳爡罯務綏䐇盌ࡿ嘕㆞ග堘䤀堇埾羳呧纕絍磟煭ஏ廿㷀䞝㛢䀖ဦ矫栯㼠恾縕䪍瘗攷唷ᗺ昝‥⾒☃決㿟┪⫥ധ祲ㆵ漿乷᥎ᯝ㦘倯昆忦暦缰⺋␠ȑ䆐杣䁈仔ᒃ绪絀↿睷橿䲠噌ਢ砙㐩倾㟮䂕弦ŭ粸ՠƀỿ伐㬡⼝ᰤ耗桍㐶籁備悼ⅢJȨዠႴ᣼紣Ⓣన᠂え忙署Ɖ₨ӝ↠՘ᚐḸᢣ⿊ᝇဳ㿲御弻Ǖ紌ї璐ᜟ妠实㘢ᰤ㸖瀲ᮧ⻂彠恡ɢ֤༥溒䔷ሮᣝ婹ᕖ∎ῳ᷏羇㲣㱃簎㛞漓䲏⟮粍ਤ䠗㐷䯱㯎㖕繭ฆ筛䂨ᴖ䩀愡璢⽰䠯ᠰ䡋ၫ䉻给Όݟ炐ᰚᆠ䮞ኢ‘帐砽翷徯䂰͐ưψ჈ᑀ緒妝࠘㙄ⰺ㿶ၹ䃫缋ȫ⊲器ᄔീ埡柕ᤦⰮ搹⁏ၳ羛Ǐ綼ۘୈᨀ⋀粀ண㦠権尼ࡎ灣₦⹭ϖ碹疈ን咟ݡϝ急悖★V㾴笮窣ⴃ筮炻撠㆛㦖䖌栦㴐怱ዳ㿕偍Ǜ緪硐畖佐㘕௡䒣史嘨簽琺翆悼䈚籹Ԍ༤ᑰ㈰楡Ꭳ攥㠫䈰恷恢䢋䆡α߼༩⧨☊㝁斣㲥戫ⰰᑋ⡦房䇉;҄ࡿǐ゠ᛡᅣ吧爭氱ѐ火䃉ℽ絮֘མὈ㍥≁散甤ḭ哅寭垩睔⹨Ψ礑昃檧寀潪≢皙伔ర_޵潤Ūΰޕ矛杨㪀楶惽༦瀨ᆩ呟炑½∜䋕篺拐᮰⫰塁䊣笥ᰫ娵њ⡬ჹ⅜ȵ࠘੤ᨈ⵰䁡➣猛瀩 摃ㄿგ缚䏘ሺಚǸ㨠姁栠ᚦ䔮娾ᑌ墑ℛ⇧̽Ӫ༐ᬈℰ䠐ۢ⢥㴪䝏恃࢟往ȉ؏嬧瑛恨㱠䩾纣᝛▓ስ᷻皲缥⻴䉨磩獰ᓮ䍠瀎ᾀ刢琭⵮呈羻㄃ǹ䉶܆༌ᐨ⡰攡⤠抦䬫犮ⱝ翋Ê憇͊Ѽ૘ူ␠ⷡ啢⃐弮㰶籚ၧ焍∏ϛӁࡔኰ㿐侁瞘䎦ᥦਿ籌㢀ࢣ䅀⋼֟皔ᄤ㺐䧀䗢ầᜪ߁煪ʿ形䚻䈳棏珤ᛥ垧ᢞϢ͈怬7Hゆ⼱䇓岎㫺為橻乯ᅾ䰣㌦䅠℺汑⿛ゼᄤホѸ໷氨⼟ℱዣ琤✬䨽ᱝ悌炷⅗䔋Պঢወ㔰琁曢ᦤ孢昹㉌♒䣯䅖⏁∖ఘᄄ⩠婡ΰ暤ࢨĵ剈҄烪慓䏋׮౒ᜈ⚨䦱䛢⇻儫☁屋࢟㮎Ở᳚嬕甬ᨰ䘇∁ģ琙玕ḷ㽨宥烉庵渟嫭盁扷峮Ϥ㸝灤Ⲩᠲ䔺撙⢲⢖⌕ߙ฼ၤ㣐洡扃䁥อĿ牜Ѽ僀兰⊷ס༄⭄⼠粱矢⹧⪪縶⁃ҏヌᇮ⋊䕅垍ޤ⋰匈⽂笤粩椶橏①⢣ᇞ◊ҥජᚄ●⑾硜勸墯企ᡅޤ缸ỽ⑄ح兪႔➏ࠖ礢妚䘩ाᡅ₄悴窂ⱟ楱焄ᙴ㉀刱▣捥ᓡ唿䱕⽁ㄝ㸫⊨䞙ू᫴Ⲩ叁塣㖦⸬⨽ɇ㑣愞冹䎞䜺ജᚤⲈ烱ՠ乧冮佨ѕ⒏焕ᆭ∪ѣঊᕘ㖈礱墂唧ʭ吺㉅㡻㕦ᱧ䊧碕犚ᰓ么明汼ᮛ眯ع࿽ᒓ嬫帴䉄篦೜ᐸ㬐檞穢供ᚴ栺篳吸✯幤糞竴ᕇ戙䈐ᓌҽ⴩ち吁查制䱉㩛綔∸憇欯别㭞桍⥚ဠ᬴⧧侣䙞㻨Ⱕ私㟱⎒ۇᏑ㆝畚烐撥៭䡺ゴㅶ⋱䐮ࠦᩔ㶀嵱籃ᐤ气椴婒౥ᤈ㈚⍈䝾爗愴⒏Ⱦ⏂嶘㦮宅晞ᲄĄ兜∦۽ྠᣟ䭈䂁᳂⫘匭⮃៷汸䱪准ɏ箞ెሄⱘ䥑᭢ኤ⬨㨶婃呯¦ㆇᔸ䛅๮ᴴ┧⃎Ꮓᴦ῔朸⑛᲋䣌㚜⍩я眻汌Ⲁ筑楜䦤㴕᜾廰呿渣ㅅ⌚䞝ࡸ‌ㅨ䮈䂃ʧ殫怀翼಄㤒㆞⋻䑱ഊᙀ⳷⭾┃ݥ箩✎㏾ឮ焜↼⋓䓚理ቱ䨠己Ↄ亙枫ഈ䱖䡲礕œ͞䔵⃎ᢀ➘翱╂䇦檫圿⩒䂑碨燖䍨䝢ྎᢴ⯘箊ἃ矧ࠓ㌰ṅ璉棎䈇∦穽௼掼㦸没Ꮲ佺䛖帏繜節ү滩䉠⚁ኄሠݠ䜑炢寥㤪䂽䙟㱼椁⇀䊺䖳ฒ᫼⪸䶁᪃嵦梭甹慉ᑼ䢢Ƙ捛۠䡱ᅔ㠀犩层⇤䜬ⴲ䅊౺ӫ熐户׳ପᯋ很濁ᚃ级挬ؿ恳䱦㜱煜拧䓱噈控劤璁牢枦ந墼⹁矓Ӓ爛糘⒊ਁᵔ⾤䚩Ĳ婇ᮭ₶ɏ≤䒤ㅝ⎖䞠䰑ᬘよ爱帲䩄Ψᆫ䙕ተ涞ी䍢➉঎ᯄⱤ恱䷃㓤扬眰手ʚ焆ᄯ括筈ࢁẻ䅈焩⨝屧䞩瞌㱚㲐悹溑璍㫥ࡾᐢ⃏㨡⦃爐斩笢摉硷棹ण␄⒄䷒ኲ⭄疡䜃控ᚫ撹♆ಘ䓨ᇱዄ⛤䮸ἲㄨ扩㿃䥆ㆯ夽ᩝ኎礝曓ካԄ䱹Ḳ㷈摩硣呦౫儾ਜ਼屭棬⇘ዚ⒨猿滤ㅋࣖ⹃㳧⺭ᢼ煖ᾦ⤅伎ገ⛙痉᪠㠤渁倲㺙䙩栊䙗㉺䒸धጀ␶୲Ẓ┘皩椃㩇⦫ⲿⱃ㊒ᤍ䦒ሴ䝠䯾ፒ⒴墸掳擄碫Ჹ㑂牴㤓焥ቖ䘋ዺᾒ㩤捡➳ᅦ⩭㲵揾㱽澋ਕᏙ䑽ઉᄂⶹ㶾䊭˥屭傷䅞䉺㤗ẝፅ䗾ൾ᧘刐䜩ᓘ၄⪨ҽ⹞ၪᔀㆈ卡䗲䭞ᩂ▄慩晳烥煭԰祓㲘攘⦳ቮ❢䐁ᕪ┴╉沂Ӧ兪ጰ㟣⑰䓳煂ᐒ✺䪅᜿ִ䥩穂↊玩㲺晍牠ӹ⤣岨☪䥁᱊⚈濦䣢秤ү崴ቓ副ᓨ楝ጸ♢䶄戔☴屩歲绤ᅪ䲿㕆㊐ⓟ愦劝❌䶮ᖜ㓴撩୲泅琬኱ᥘ䪞撺煸抮♭౥ᦲ㳔窱䫲⭤掯ⴷ่剡䓀榯Ꮺ⚒䩭敲㘣ᬱ᠂ᱤഗ㼻㷳籬䃔列嶬欢䪵ᄺ♴嚉㥲㞦獫庄啍㓑⤏㈅掻⓺䶍ᠲⳔ簩儃䓧筪Ⲹᵝʎᔃᅨ抻ض䳎᧊⸀箉䎳弥㭩ᚼ楆䩸ᤄঁኔ⑤䧥ᕤ㷰䎉䶲簦Ꭹ㢱揻䪌⾇刀名㢦ࢉᄲ堄礩暣枛玩伷繚⩸ᓈ槊Ʌ䝏డ浄⭟ᨉ⋳㛆ᵩ഼䕈౻ᄰㆠ㋝⚂䢅᠊㢔嶉疳ႄ५㺹Ř婽咴⠮发䝚人ᬊ㝴築傃獇᪪嚰絆犘഍刔掣╿垃滷峤桉寜㒧厩墽㹎᪚ആ䦪㍺⠓ࡠḝ孈瀖槜祦緐ᔶ□禡ᾐ令緞篐吇⌳䵸嗑䂝᫦咅后ᝲ沋呉㩚˒㤥և术佇ᵞᚱ庇惖䱊⧹たώ㩵ᶥ磚♗⹏哽ⓞ噢䇺殒㚵捃⩯ೊᤪ䂢❾䣔Ḽㆬ瀹ⱳ₆噭䚲෾᮳䒶䈐㋺ߜ䷤᝚Ⰴ䎮ᾳ癄፩ὄ䵝៖ഖ䦴䉜✹䷪ᙻ剨䒶Ⱓ狃啩እ⹓窖哺ᤲ䡡䜅䵆Ḋₔ癉⋓㙄澩ᢵ⅏桰䃃᧓卌竟ࡽᩜ␘忩䗓㢙坪Ⲁ⏰晵ჯ६዁ⓐ䨹ᶈᶘ䨉弳⦆ۨ纳䱆䙡碤१揤木亻ᡶ⓴弁秒㺥澩渂乔⒓磕娓叞♎䨳愸⺟ᘹᓳ㿧伪᜹歄岗䓙庀ዖ⓽䡴і㼌堉ᵲ璅番₷䭗ት撫熀㌆栗痞ᯫ䦌秖ᗒ∤㎬榸楛♨咩焸汅⚅೽ᆺ㮔彉泳狇࣪Ԉ㵊䇛Ӌ姅⎱曃䣦Ắ㒌羄ႃɆ⛪ㆴ㕆婼ᤚ楏匙既䣃ᆚ⭴滁滲ᓆ罭熻❑癭甍䄸吒村䪷፬㒔繉祓䤺惪⦼孆ຊ泐Š猊撣䥛昮⒰䟎厒چᐐ家ቄ暗ⴔ繲⌱擩གྷἚ㵌安ᇓᬆ㑩殻䝄ڕ撢㥥ኅ早䮷ዸ◔僱䯲྇嗩挶坃ᚐ䳬㧂㋥敗യၶ㱜泹ᇲ睅䝮ᢽ筄乹䔓㥂揗أ䷋ႛ囼䏶扣৚㋓䠵݄੾೵᥷䌷䟓侧Ẇ㌡⠄ᆳ⫄勯䮷睒䙠㴅㥡爤ⓝ䪻ᾚ⚌䟹粄䙦ᆮ䞵㕀㺗ು礩犥昞䥅ࡆ㒵᪙㇒竆䜪ƽ住⹰瓺椡厪┻伽ᓬ㌬丩烳䴇烩溽൘㱵᳔᤭㉉ᰜ䵽ṱ姼矮ᕒ緘࡭〄⍓庝啲᧸Ν敏䱷᱖⒜䵉帒㤆⹫޿䝏ṻഓ⧒爷曧佝Ἶ⥼庁㘓䨆呯⁵彄⹮紑礲玝⠋䷙ᄦ™呖ᡓ糦䧯䎎❀๵峊稁㴌▍䣣ᅲ㌣͙ෲ熦㿬⬄䍕瑻綜冼牌暞ⅵᯮㄢ癑Ɠ⡦埨Ʒ㵏຃ᓶ᧧狃攸䦱ᣞⵌ猙含桤ө➲畔梏㒯⤲ீᕨ⩟፞├䜹掓眺䷨偶㞧殥Ჭᤰ͖敎任ኁ㞌尙̂䴄ც喸Ṝ⒁⽯㧝㈠᠕䨠壁␢婙䄓戴䏪䁳但Ɣ糯糓猫柨⩠僎┢栥㐪䨄㟨ȱ僛ᚇ䣀䘔卅昿俱ၾ㔜写㗣Ꮔ煖亵屈῅㲩໵珌ᚣ乽ᙊ㦢掙䥲水審咰⍋䆙匾؊峙摞౫ဧ嶰䆉ԫ㞇緩⾰࣓ⅸ䴍Ձஔᝫ侃ቡ⵴侥庪䨵扉⡹浓Ų㴌լ⨈昀ⷷᆱ㈔䲹噲傆愐⶷バ⁹᳷㧴୤ո⿀厁ㆢ䰙࢒伆᱋呵嵆纋᳽槟獮攘䦯᱁⼌惙ƪ⤵缭Ɀ彝㆔䳎刃ఇ敤⶘埱㥢䞉ῲଶ叮⑶畐籧唏䗡ਯ撌⨪ᢎモ娙⓸䰴ੈ喽䑛劝招祁絞斉䪟ᤍ䫂䎙⨳瀇㌗ុ݋扳抵熜தㅹ䡶ᴙ咁࿾㊜櫧˪同߻ⲙ墭䡚˜李䚇氆⓸妬㎂ङ˩溭柴ᚏᾐ娖捂攫皖቏嗸䧚Ḑ廥የ嘋՚ᆀ糟؏ૠᘬ⢻ᖾ㸲濥ऒ✵㻫摳筌᪒䴚䔩䌺ᘰ俟ᒉ₲䌥ᵒ䱧⩌䎻⣐癧ⲵ纎చ☆䨖ᕑ┼寥優ἷ⅊㶽⿮চ⊢ֹ੐▴佟ẩ⫷♅ᣃ㳅哫咷揣岜䲹乙嵊᝕倗拡㨋Ꭵ䫓硆㡉⠄巡⩡瓺▋扚ᓉ猈咮⟂濅ၫ㌴咬ٵ坊䂐护▟ਿ枚॔埑㳌嘙末ᧄ煎↶㩘嚃紛┺獣⚆ⶋᡄ⏄䐚氒俥䠐穴ⳕᢉ甞㦞䬴♇䰸嶮㱼嫥ルࢶ孍⸶⃏㙦᭟姸䨳ᜂⷼ᜜㳂巙瓫愅⌯榽㣕榛˱ㅶዹ明侚ᱹ㯜禼Ẓ⪴⭉箸峆妟䌍▿ௌՖ⡔嬡♢䁅㤫ጷ㽉䱻糞ᅦⳤ䕆䎆䘬⳯გ㑒疉烪䐶擫Ŷ䑃䪉勈凑䰛䑲琾ᨒ㓂崥ⅲ㔆᫭焿❌㦊㒩旋೑ᓘ⼟᭙⎼䚮澒撄⃌橿瓏禝㌀禛琕ᚎ⦌圡㨔恅灊喴䑎⹶჆պ䋁ᥰ䩤擢⤴ᠥ㞪懅搓䢴♌慱ᵇ㚞拪է㎪ᓰ⩂峷廌儅㉋㪆盪㮆ⓑ璍拶禂揻敞Ⲓ棊ⓒ朂弓ȵŎ䴲ዛ䄶ⳮᖃ猄品⫼忥⺜䘵獃ⱶ扊䅷ᣜॱ僌ղ⯳擩⢠廙⠂粵恋稵ᓌॲ勊ᥥ拫稆䫬喟俬呜⼲樅厪ᔶ汌ʰᙒ䕳㲼旔⪛ᔾⱃ᡹ㆪ傎׫䉵ᝉ㥵㵍敨Ⴐ斦劂喤⿪䄱❂掵ῂ㾵㕎䅺僂চ䌘ᘟ䯱➑⹢商Ⅺ屵沪⢶牍湲嵗岎૧焭ஏ昖⦭ᡮ㪼慅椣䒴燑呸杆煴狥嗝䪺ᓭ獓ᯡ㘒忼Īᾷ㵏祴䥟內ଉᕡ䰕◄⺊娅⾪䠵砪ॵ糉啽櫝䖏⬙䕁⬶ᖥ⻿ᩆ㏴呵ṋ佷䛏Ѱベ▕ཽ斅㌆喖ⷬ徥㰜愵䝽䑵测ᱰ瓂纒㓋䕘㏁旚⮗ᗶ≨䞥䛙䱶J嵷奆疜⋡䗠欕ᚭ⪿ 㽢沥䭳ᵷ㞪絺ዀᆘ䬞喲⬦呕Ⰽᤕ㉬嵕椪፷ࡏ㵷婘庙˲礧੉ᙻ乘復ⶊ纵栒橶坮ᥳ㳅湴嬜㖐珉ᖗ䣴⿡Ⳓ妪櫋檷Hճ櫖屯᫸┾⫦囥⢦壭㇔䟵΋㸵෎絴૙盌ષ呫પ჌⽖偍⽢䑕磋㹶䗏㙿䫔憚夓է୉曺⮶庭㢒揅ቫ壵嫭伱㓒抔ᦗ㦤樹ܳ⿭᥹⻺瓥㙊泶滏տ㫁䙨᫺㘏㐉啻ⴢ哭⡪暕櫫ၷ෋ɼ盂▆粠㕘ડ啕〆屽ぺ俕䧊僷緉䵹嫈⌋฿ኊ攉⠳柅㉚䆵ਲ䫷ᮁ⭱罂榝狄甤毼ᛇ⺛摒㈓ͅࢼ㴉泮䔇篭䉮璖╺扚ਥ䱠ɒ⩽␁ὓ̫旲੿ᅦ׉窰夺畅឴燷⥳噲庪壓滤☕,哓内櫯嗵欽嗶⯚價㝲刵⟊ᛶ嫉宽͋է㋘㗉⬖噺⩺塍䥒䒅沃缙䞔幵䛟ᕩ䬁ᆉ⬀㐽⡌啐〜匵甊徴翎杷⫅㥰櫣㹍櫾朇䬡噱➂壕㷪値ཏ䙶潟䪂۴ᥝͨ⑤Ꮺ壣Ⳬ⥅樋撵潎ᶳ䵙祹洛愷㎕吪到唅㛊悑爻⛶ᭋ獽⇔ᅩ㬀㤰᭴啠楪噾㶢投畕ᘶ旌๶ềⶆ䜔ൿ抡➆ⷺ巹ㄺ䙵يѕ⫎嶲⇁浮㫪㔴᫷ᓳ⤡嘍㥒橅ᠹٷ哋ᡵ⃐㵩⊴㗚⪋摁珏ᄛ䢞㛵嘫㞶柎ࣱ潓⵩欍㖏䭦➔Ⳏ崅⹦墥ыỵ寎筶櫌橠䫟㗉ᮡᜟ⺑唍㘕௕粃෷ᙉ澽䧆䎊䚦㒡剚埒䣱堽≺䚵㲋⇷璎敲⋝㖂㓔്㎽ᔍ⦩嶣㝦嘆Ꮣ篇杈㣶䧖⍲ᓬ䴴ᬰ呩乱婑⩄寵䊺᧷ઍჱ䧝䵿⫟喰䯙吠欂夡⣚嵭眊祖総᝸䫍ঞ⊸昐橪哓䭊傣┬䄅主燇ಏ୰՗䎕ң姊檤㙲⼹婃⵩⬩筊᝷痈泴燌䍼暥න⯼㛗⥙害⇆繭Ὂ᝖淋˽㫔গ瓚疼樻堌毮價㨶瀭塺⩖予⋾㧆涗㫨෍ᬜ㜧⩯憁⁴櫵䌻㥷乎慾ᕐ啫势䴩欂㕹⠡瀞Ⓔ瞥㊊⬆䭯䣰㧝敲䛩祙᫦ᛌ湥囉㔶祕瑺窤㧍泰ᫍ撜曊ං嬁㖄⸶囓㵦創䖋偗㒍䓵勆⶗⛔㖬婑坦⦯樓㌦窉⬺濘沎❸廀㊚兖㨯䉲㟌榱嫭∶䂅慺ᗆ䖌䡲捞୻沖啳⮹垐䤕嗓Ⱒ䋍求筗ᖈ⣽⛀䭲期ⴺ寰啪桮ᅫ⳦姙䦊㩔⯮楼ৄ㶈⛉㛈ᨽ晞烡偃㓪氭冺癸䒎好՛綔曐淓᫝㜂澺᭳⢶䂍䀐䇕㯊ᓾ痄厇嚨浛᫃㕊渷ᵳ⠺䮍斺桵㙍ᒲൂ㵾囬洦寅喧⡑匓㒪寭侺窆ⶍᛵ䇖ͼ竹䩴䩆㘢潛ᶑ࿜䩍滻᭔ᮍ杸ۆ╡㪸⴩嬨ᛚ໖巑㒺掭㑻㖴㆏ᓿ⻉ᅮᚫ渙歵㘚淝咩㏚䣕哺ⵗ厊ݷ惯ս抧䷶䫒咍䧪庙➦汕⯫槕ⶌ乳㗚㥧⃻ഩᬨ㛶榵偋⾬絵潻㟆綉桸䷅㍡⚴涎嫚唖漭吕㡊䄍⺊㇔ऋ᭴⏄ㅩ༑涱஺㔊楏ᕫⰮ䋵ส嚶㋉ṳχ厜嫂┹䩹㠐槦峾㬦眍ㆺ嗗㦍㑻㋐㙊窪䊬䯭䝒⵶ᷲܚ引坒㫦ဤ㸲㻏䥱墡┷欄⬉毦义⼚淑⥪ᕙ㈕ం癕絣❯ㆲᩜ孨泃媛㒴働⛻䊥⳶嗕孷䜉喉娰眝倎岔⤺儕峻梚愍垿㝞并櫡䷱᯹㒬洅夑⾖䉙∺Ⱶᾍ䫲緃๷盠ൟ宨瘞滼壬⬆滍ⴻ㏗┎更㗈❩囘ᵬ嫘癯⺙䲧⚪岅㳫粔ㄋ◵囙此䛷ⷤᬋ㕱歝匃Ⅶ宭磺纕䞎㳳峈ត㪿⛁㭳䟠檣塇ⵦ瑽セ㆔⊍ोໜ㦛Ⳍ涟ᬄ瓔⿑匑┖硍橚⛶ᤌ⣲᫃掘囄പ㏇㞵澉尓㺖坭᫚ᇶ䶊䝽䅔排嫩ᷥ⭺矼涁夙㕎䁍ᩫ❵泍痹䯟垛伉䦾㬒瘼汎冗㵶椽⑺擕㮋㧴㯐㝹⛄䈏嬀呑欓嶲㦮玅炊杔Ċ櫿⇀ᵨ໖丞ᬮᘤ槭忧䩎炽⌻䦋✊伲ⷓ瞅䚤㔰㮞瑜⣊垃㐽ឥའ΅⯏ϸᗒஉ溥䷏㋦监毝噽ㄾ䔽ᚊΔ㴋ॿ淊㒖ᛌ㵰穢✃樢季㷖摕䁛Ⲙᢍ䵻㯜佺嫮䶔宪當⥡垛佾篽⨋䴗ڊ滲䯓來ໞ᩠宼畍㖓协⁾帽䢚䷴⋈ᗲ揈垗䬖ḝ狡瓃殷巓㠊崽▚䏗巍恺ᷜ⾟盭⸄㯕㚵楑嚉㽶牽䍺ௗඎ㷷⯌殒⫳മ்畅潍垏㼦䏝溛㳖稉穾䧕ྟ笌㶓ኃ瘛涚噧⩾彽ᱛ样磫߸埃箒廏㸗Ⱁ㜙渝媥㎂䂝梊槔⸉⟱⯖澚㻧嵫㮉瓝漾圗₆孩䷛燶⬉淿৓垂✎工a癞樯崛お䶝ᖚ㻗伌ዾᯟ熄圆緀筻畇侏孧㏞晝䤛矃棯埸῎ᾒ㛫緦䪁呓槿⭗䀌敝櫚㐖欉䗹繘គ细㶑殐旇澔律㏲䶍偻ޗ砉坼โ䍼㜞綥㭿癧䲷儛⾶噽屛咇昈矷䂌䖀⊳絗婐຺䵅嶠擌煙瞻ᶴ悍⇿嫒ݠ伕妠ۓ眠ᨁ噟㒒䒽ࠧ㣷漏⭻巀ཷ⻮⛶䆯⒢檹嶟⍌段叚埖䜈࿵狑形ỊЉ䈰྅桟嬛㴾噍⼛ဖ̠筶埅喝⛠浺窩皟檻噇⪔糵檲㡕ᠾ⍽⟟垻Ƶ嵀ߟ眶橣凛㫶歝㑛⸴总乼磕澈㛹㴰窥盷檃婠汾䎝ڊ堮㣭恖濌䩢廂Ύ檿瘊䦰㚠矾礣䕋ԔᐎᏳ滌惦ዻ䷿㮍㠑槐〷㒳㌍兛絕㠺⿵⋋㝼眞Пᯋ㖨殈峇㐏ፅ下㾘׳捭叟禷ጋ࠯ঠ墠➩濩㴚䐶䰋㪖曃瑚㘶挤勋ᴯ歑穌᜚౲ౄࡨ禧઴㉥౜叢Ŗ䡺㚍䬜碩厲斡ଶ૤⛐ሀ椤䅡憱䩗:⁼ᇃ´ী⑰杛ۤ࿰术㽱Ҩᦴ䪣懔xॢ歱⑷椔᫄珣಑㲢䌦张糑ᦗ焽氽払ĝ䗾敷䞁嬮㶦㫰฽ⶬ㢟ᵉ戗䌷ݍ捼ᬤ㞘⧼ 䴱罠䀧⢡稨ི会╊㯷咳矓ᷝ㖁敞忬Ჴ࿏㦵⒘֩傞䍦㬦ී狞册㚊ፃ熧欈䪔䩸绌牟梙䏚ᦕǹ䂸Ӑ湌优乧㲢斲玽∧⡎⒜䣝細Ƞ䙬ரᕀ㴪䚧૧ᨻ㺊梖Ꮄ刘仮㉥檒⤴嬥䮱哚乀柴犗禼ᓐ絥击痜䛆ไ䉦Č㢰⢀⮁⻧ԿḠ哂⣦⑮ხ㑰ǚḭ斑҄剌筹᳒㿠疡翈乾村晛ᑀ割ڠĠᩐ৐ᱨԨ䤃⩓␮剎⁏ᓋ懅憤㘬㌤䱑嶢ࣧ✁⌾偓ಟ⯙掘掩䞳ಉլ㹕ᵑ橠䳦ဣ㌽⓮䲶⤁㐼䡰Ēℚȟ悂᳄ृ⚦檔娹㉽椮棧↰㼎㍘䐋ౖၐ䫱槑癦ᭁ㠖牒䟭⊽墻ᷓࠞ䁙椖ᐈᦑ玺ඦ䣩耕܏廹㞽䩼僷惬悅ะ䎶़֠፠呁㰗〹඼㠫狄䵪ᄅඖᨌ㎔ᐘᴠề䓐䰤皡碓⤊亴伊㨼枔䙼㇌⣱嵃斕ᛤᨔ梠?䭘橥Ᾱק㪕Ⴞ嬳琥椃㰨䁵ĈȈ嗢㾤椌⢬㘊㚇ᖨ剐ᝣԅ感Řǉ磡ᦢ撤攚纬Ƨ环غ瑒椴ȥ伛⢗䂬Ǡڞྪ॑䥰ㆁ澮划䱚࠯ԟᇭ挳BƤ䂜㍢ঠ㑨䇦媯ܼ 琠ቕ〭ᶫ凌ㄉ澂㟇⊌ᓚ䍚玮傻ㅒ㒌⦜㐴㹽䆙̑ ㆠၩ曞የ狧濏॓樥椟根Ꮪᤄ䱀r㱤繸楃㉇噁咸㢡劜ԅ㱙ಽݬ信Ṉٴ֩熳卛㩭␤煞㊗㈬;Y↲䏉ῒ㉄狩疳㠠ɬ㾤敘⠱擸䦩ፓߔ⧙ᶲ㵢௩挠䕇๮਑ř৥剀⧑⃡⠄ㅥỲ㸴焚䉳絆挚㑡䠭獆ᔀ勘卆䜚䳎Ṫ㦜Ƞᠠᴠ桁†缪䠴㱂‶⡚䇴᎙Ȃ㟤睉涳糆繠䒻⹘怴Ы凯ጳǊ伈杊㐄縏ᾳ▂ŭ⸖㕚Დ䐨槺⎎㎀䲭᪷⟴翉䭃噆䍮࿉㵚᪋Ԋ⧯ᄉ⚢䰵ᬈဂᲉ擳槇㍯暼ⵒ䰫ᔊ榻᎖⛖丵ᴲ㩘ញ撳洴ݬᒾᵝኆ唊὚厄䞌曉᫚㋴斥៳篇㪕㺺䯀,乬礩泚䇇焚࿌卝窞愤℀偤䷠㓈ҐჀ῱㶣㚻ַ 棪᧼⌯ၪKḩɌ磄ᝀ㞃ດ素㍞琡ࡸ偌ï恲䵔䙺㧸慱澃╦筭学䀩粻㶡爃ॐ䚍᭐狳擆൑噌篦亣堫簭怯灌僳㹵粍䱨ӆㅀpῠ⨧类涃簡欩樳ⱛ㍆䁄Ԓसߐⷸ澆筓瘐値㟽洃⚳ᆺƷѢ᭬᭲䣹䜎燬癳䶹歩㚑磤䁟䂎栍䰧᪖㌌淹兀䰀㳯絡ວ䒈潂⁅ₕƂߖ⨌畾㟓厑㻮礧筕⿨ᳬ槰琄ৣ低撮㴼械㱵礇℧ⴥ᝕ⰼ峱灢⻵枋俷᫋త眹浢ᠠ㈢朤ᴢઓ∣ᧈ᎔☾䳡ゆ㕎䀠྾稊㍐籬痳ᾓႜ熹浐暇ⳬᆿ㍜ဳ䳬㐃暽䐂Ѧ㤃ၹ楳憇ᔢ䖸ⱑᚊⴒ憿ℇ栅丿ɶ㶠ଐᑓ҇奀㖾繚᰻ⴐ䁽㐆㨕䵇Ṑ⊼拑喃甆ඬⶼゥ㚇ᴍ娜玮杄?ᶖ㼌懙城⾆㻭綸㭘ຖ桐㨎獼军企䠎㌼歾焓峧碭ၿ秢䆑㞼㈔௱ए඀廮㮼滹䮰䨶仮ࡾ᝚Ẍ崘䈪玤市˄͐π໙票؅෭夶㝘ҵ崛㧊୔᜕礗ᵠ䣢炙䀽ᘶቍᾸ亭ᆉ᪌䘙பᚏⅈ廦㶆⌉䭨☆⯬溼梮㺓㳩᧽ᐇ晉䴿Ṗኜ恌箹⪇ᡭᦹ㍞䨹汋稕换曂攽ᾴ刃᫉耓睠哭ྏ筽墄䗎懤攇䚢祑⁌䏸ਔူᢛ㹦团倧累㌿ᐷŇٕ璤汯吃㩚䷭稧港勈ᑑ௖愗徜浛㴫㗥棕徿➡咽⌚氕㦋淶⿃ទ匄䮭峠笣㝩㋗䝺ᙫ糠㥎⬣擙р勱★汅ᛈ⺀ⓖ嫠椑䄞✧犸ⰹ亻◝䍤漄㦆穏ᔶ沩巠禞搣䨛倬៍䁟⢑❵ͣ玩᚝第堫檌悬㣫亽Ꮋ筂䳗䤵ᩏ璋洵䈶⻀♹㙲惡橕狦ౖ䀹慻䢜ݧ䈐嵡᪺⼐๻偻㖎氡䚚⸬ఉ併儎漃啸㪅禌Ấ㊲瘱婫ࠠឬ㹹ᇭ禆㋿旹Ϭ̡⼴庀ሪ碶崭ጧ䂖㠺犽֗䝬伓圛᠉㕎渉坮㰘呭଺㜔ᠻ燿ᯇ纝庭紪㪩໫ෑ㩤绥戠䜷奣ᱹ ঐ棶秽ᵴ栗侘幓呐搉娓ఆ᱁⾹Ӓ纍㤕亨䭢糂⳥䫙ଲ柱泓ḛ冭㡺㌅巧ज़旨溌䕉⼜容〪扜Ⅻ⁶೏ᄿᓗ䷒匕繬㘃笎璒檿岏㱚䍍洛⾗ṯᑞ猏Ǩ歷ᙕ啪忻宱㨅䵾䤌ડ嵾樁ᒳ欎☟䬮紉ⵌ堭㫒桕䵝䝶┕奿ᡑ斒惷ᘔ໱圷㖦စ㋲⣪嗝⺶徔慼ぞ柂ચ绡λ箤ಠㄅ⠯㞶ۼ⽎欑ኯ䶞拁㘖᣹ᛝⲶ巅㰊熅游恷ǎ䅸哙䢔惹∖⯕ᜎ㗓棒団⨆潋㛶⊖ᱪ泞寉ᬅ↵絝ᛳⰨᯈ㐀樱攋൝懘杻曚▃ዱ≂毓ᙷⳘ୍㇚拕犄㖷恖睽㋝㶃໊㻫䮛ᛯⲻ泎咒採吻⏭比ㅼࣽ⢆控⻁毲囿ཡ䞾䀄懥猓敷ᩬ屾剔߿㶖禫ㆧ枠嫺ڄ㒄皹徫塇㍱棼᫖㖂ዠ-ᣃグ稣㣽ᵓ䚐䛮况⭌㘭౮Ṕ㢝⑭摳姉尣棹⅘掆椝ᆹᮌ㛢暑弃㯃ឭ唠▦䩯檸潴᎔䛼橅ᮎᝈ沬ᩳ㕎䕉甀砠ㆠڽ磐厖ԙ䷫ᮦ垼⋘䞑̠Ꮴᓸሠ㹃⼦⽞䄦⁚xã惭ⲃ痴܂ᯄ㖠㯠〣╂⽚㸷⠾䱷ጳÅ伈恴Ҷ繍噓ቇ杯㔽ု厞曲槃᭚♭྅場Ᏼ矰⹰㲱劰畽㉝㒑㤕䑐寅㞩扙庠༘פᮨ༰幀㳼焫焻朘摟ᯥ䂪俤䈫㵪ఐㅻ烗ᆌ搦䗗吣⠫刄䂃㙲湅幫㕠မ皻؇剐啹嗑எ圎ⶮ后㍶涵媷⢡ᐸ◃壇⟮悻淕犞椏倡寁㙪淍墔Զ洘Ẹ㍶⹮⋯索性紈⑹嬪䁆Ý怃㞂捍䔳墼➏䣹㦹官眇䡰ゆ㠑⇀˓㜔焍医ᡍ岁㰖༥抜盨⶯⣻㞩拽妫㌲Ᾱ䑫柖慂㕣㷙儢堩භ小㝞滅帒㑘琩䤃Ⳗᄏޣয়⊂沜ᷨ㮱⛝ņᾜ๶縉击㢗㪢⌧㏘ঀ栥淴㭷㙦潭嫧㾝✽奛劗⅃㻿䫛箋㵠嵶㯜皩π䓠୤緥繻ẗ洍◵弨垏伕䷝⭼癍䔋峷㢊硍惻㒖㞎䛻巖ដヤ嶢㮺䄆涝屻㡆數嬓碃㬏ᗹ兝ʊ䛦撃㮌睂䲢䁬㺸č粻⫖ⵂϸ䵚㮉໹巫寣㟱浻峧㞊榊⼠眢ડ䔤㊧簿片燥⎵̦ࣸ妔㵖绽唨緁ߢ◼梡Ω੝⑬桄睔∺۴౾泝厐ܗ眎缦埖म廼Ⴚ筫ሖ≗帵ॸṤ緛ᑁ១獽娬ᾗȻ㷽ഐĮ䆗媇㌸৽浳ῖ⩮巾潱྘἟䑽₶õ漹已㫞愠㛛㲱㔌㧹䏛㎆֮巣簜瞱澻帷㼾瑽力᧐⨎䞣⟑例ቜ刎捙睟䁌䟯㤶ⴹ垛粖帍৾俞➌甅ᶦ厚㛽涿塧㠮篽溽࠯䴍◴砪依ἐ䐰策㛣湀`礞椣晻㏖㈍׻䟙㞖绻笘娗着ʀ㺟㼈ሥ尛䶇㨎㿼攢璉ᛧ減㬠ǅㄢ戥ሠ吤怽⁤䀪䅲Ʉێ㏀ᇝ埀䙱⚠峿䐤䲃䘻㶹㰉㚷渝孶ᆡ碠ᐛ搯櫏嗼὿ᄑ∉I㨸ǽဋ宄㯇⭣犻㹧᠏㩥㏘㐫桜ᑍ筎䟅ᅾĉသ漍緛˗ฎ⾣䀠焲䡆緦筠ဵΨ㦚ྎ筰ᕀ栱ฎ呠Åȫ弎᷽ుმ氢䌒͞焘㖧⠠ઠ㼤㟓爬ᛷ倩箺ၕ⃀㾎憣奛⤮‾瓾⿐᝿∜愭筻眒渿⿰畎兹皧梗∎甊咐ㄊ枓䡡㮺ၬΊ睐笶牌喧孇ญЦᨧ㟷廽䏎筮๼ᷘ㿐玀˭乻⼖ḽ㱞ⸯㄗ⠴Y篗ᆕ˓塸瀱曠૧䖯㩓剜撕澉መࠠ䜱ᆢᶤ䘐璊ፍ䡧䜗愽䉠⭛ञᇿ᷽䞻䆒䃄㲏㶱穽珛նԾ抗咜⤂䡉␀㭐⸊ᵫ劏榺ݣ敻嵚䂼᩟䒤椅໫⎭箍གྷx㴈籮᫣䃧ᣖ猿․沙儯㈃梛㯢åϺҧ㥨ᷱ垛プ஥䙘䲑䔄P揑⃎ིᶐ唐灞毝恧䢰帍⾡ᬯ㞕ᓮ⢇䞮皠ᰩ徘筁範㡇澮渼㕽楞Ԋ⻞ᑆ㡈อ滣壖ᅉ焽剳㬀㎡倣礩䄷分⤀[̯ɬ㹰䲠ࡈᵠ㠢⁣⪟椓䑁B⁚亓Ȋ㮠̘ჳ䆈据᪾•怩〫㡙叨惚佘䉶ǔ竢眣慛珦䯯司䵖ⰾৰ呟❒M確ش瞎抠⯻森匏⍙寓Ƅⱖ灨㰀兰ȩᮐ缈ΐ㐱⳯桳✢Ἤ␳?䑐Å䃨àȯ㔾猸⚪坡涡紣ဥ濥Ь䀢ࡧ⅏䈨埌眠٠☐忡叠嶠䀢㐬䁁偫0∆஬㵌繑悓儇無㙯✢ḣȩᩄ⒜⍳仨*ּ粌࿤㜠⼜团㢦瀣Ƞ籈接杖兘䍎㣼礮押ⴀ¹໠⣀瘣ᘿ≆各悭俧ěȔ緾璵匓烮੡㟿燢ျ刾ሇ䍭佇ᳺ䛔HΓ䌀㍠㶽筞ຝᴚ桚珄桤䂠峡㻔න捰ㄨࠠ恌㉣䪟㴀汊禼朡憳␛徸⹹竸ᖇ沼偼坞炩䴂ሩ䁓ழ丩ᵎ㯶ҙ溓䁡侈ࡢ⣝冐ᲁ㼌巅筊圅ᵠ㯤༠ѳ䧃湎匊⌦ိ挊⨎䏽Ꮲ⽤嶽帡Ԥճ媇㺮ຽ㕝㪞甐婅䷻⠒⿵ᶰ͔瓴ෳ旇཯嚼䵢᪜ĳ☉吁Z䁽ᴉ㥲稉烫濈暯侾⾧窛䨬0㎤➵Ḟ䋦㳱̑繓潻၁℡幘旒喒◲䯟౮⹼峜Ӹ࿥焚偷⚐暎澠弪ᾓ摈䮰➈➔䳅Ḃ૩樠ᒷ椗ẾⰦ┯࠷䠳⁹㺉也䉸٨֡硔̷Ⱐᩡ໡䦜唌ⱊ吃ᝆ侏ᾊ㷲絲ߤㄠ፱䙎笥‫㊟᧫瀭ݦ⸴嶉㸪爈ᗋ呈絮箾澢怦權呏Ⱆ圣⼍ṕ㢔篌狫康䋰庾ۙᦘȩ槥䯱坶⸬帺㷒紩绫掷䃯洼⛺㷑ᠣ旣左߾⻢ⱤВ绥穣啛嚰⫍募䖔焓ᗨ殠柮⿺ἑ㮠व緬篷೏ɽૹ攭挨缍⏽᐀滐届㴙Ӊ湫煀●䍾╛涖嬂㘚䯄㝣⽬峫Ô獕綋憷䗏壿㛟ᦚ㮏ธ殣埾伌屶Ɯ獀ࠋ塷௎湽⻛ҥ猍決熧堞⽘怉妦瑨ẻ忷ᣁþ悹玛宒濏㏨恩⺊Ề㷳嫂༼㱈Ⳏ烿敠⎟⬃◳⯉᠄滍᷉㱅ྉ歫䫷㒏磿Ⳝ掝圔旮毒㞃⻍᲍㩚硖暻䎷㪏ⅿ仚䚒朎㛽氖㞯⼅⽝㴠綡箚䳗ㆎ剽秞ڟ笐ⷬஏ㞒溴徣嵑ō憭哗哎怣䏙ඔ䞖嘂ᯃ㟭⾴心㻠死牗᲎⧿痜厙嬕ⷹ䰇⟆瀖屻㪤疍瑓志坎ʯ᧛䚖朔厧ᯇ垙๩秝㦮犤៻巗美˼呚Β漝㓬⯐㟝侀ɣ㪮灅悛䕘礎䫼ち⮘匕บ尝ឺ漓彍㷦皍罫䛷⊎孾ᵝ᎝伂䷩㯃ܾ凍庽㸚簹熻喗ࢁṽᷝ垛柾巻實瞘杝尫咠ೢʼ֗烏㸢ϝ䪚ἒᓴࠨ瞒㞧帿⬞眽慻䟀਎㖡Ꮫ⮜引☚㮥睚溷強㱆畝杻䧗⸏曼泝ឝ椿㸍寓坧渽峷㡬簅玻䯷㰏ㅛ翝⎒ㄓᩇ㰍筆䞨㸵嫘礸ዐ⾗⢗ᇿ╙Ῐ枖䏼ྦ嘳彋㫦绝撋洗࠾渽ₚ枚嬇Ḋ簘࿦潗弨绾犣瞛濇媏俿࿚䥚㼆瘓᯼࿪䝽巅姞糌⸋欯瘾䊽䢘䖕漎曮䟰㞁ႭЃ䌲稩睩妯緖㠼狛斐⬈嗲᮲垅⿨‎䓊犌ۋ瀯ࡱ⁞碟ğ欂丸税埤䄆忕夊稶ߧ䴗瀾᣿ᗺ㠇匇嘕ᒙ堁ὓ巩ɡ狝渧眯紏࡞⒞℘㬕Ͼ簒砍渧抦䀐Ἰŧ女欎柾滘徛㙁瘈㉥⇕今䏆㣩ֹ沠㘷䪝禼䤢ᚒⴓ䐹㏨筅䅋ἆی璔Ǉ䜨匰᡾仸怢洎姸柮柤Ǜᷥ،秺Დ槻獗⎿✦ⴔ␺ؔ珍柄⼜⇡㻹羨瞇曯恎㭟ཛ溔̀稁染俇倍A.۳爓畗抾䙢梸ᇞ礅⬕䟳寯渣常禢樓琛淀帡䅿ዙᥗ缐జ宩䏉䄌㳠ߪ硵筟ㅷᵠ⹜④㤚崊嘖᱆偾Ḻ弳㬡狅翧䦓䤷煝竛Ԟ崢ᏫⰝ垺渵ݭ㣩ƜŇ桯׎扜办攖䨐渒➭瞥潲㰳㷩獃攋䘯䐎䕞槚熭〺澪帅悅Ὗ佽㶆竃盇䌨ǯ⦽Ჟ➞⌛᧼灼朽Ἣᴲٌ紴埇嬛ခ婡ࣙ嚑唍娘栖恳὘䈺綹罓燰ᾇ乀᭜⃛ⴓ㘒㧬௳伬⾀幎㱜璓樫䧯焠㮿ധᴙ瘈税玻倇倎㽊禶๞暓懀店㭞浞猞䈐Ⰳᑉࡇ糊恗㹲っ敵洀ⁿ⣿㺟ᄖ⤝暚㞳࿚ᣫĕ夥翊瘩憏祯პᗝ䦕戔䯧᠈侢Ἱ㸋㪱狫笷䆗巎籜ේ厜㬝З枾⾑徥㹆绡祳敧侷㔾畞斘帤樇栫⟮ႍᾚ⋊耛ǋ瓓䄷潀͜崠䴒ᨐ毿珩俍了㶖㻄إ榇摛৯⭜窛ດ㸔盶枹杳倇‌穼缋耓朇⽿坜嶜崟瘇氀㟛俍ṣ㸋ʜ笻緿㲏ᅿ喡კ㼢䌉剞⒓潳幈嵱㰀ઃ᝷䀠গ㺸䦒䏲ԋߌᮓ瘏䙎ᑳᣞ䣖挚緪㞯㝊囫㼓㱉猝澫濯ஂ䒝Ӝ渭᪈㷳ߔݩຈ籿廐ඉ睋䱏ܿ烟斝ᖞ⬐⥛䠊坞慘㹯㣩絝沷嫷㱾嵼⼡ԑ琸䰝㞼⿉湉㿣ૅ煇皷咿穾䊟₝圛伍㸆➩ྭ庒㺖筎睃撯熨僮涾⯜⤑ᘜ練埄栕ἅ㴨Ŋ糳爈ഏ濾珝䠤甞嘛吟䒅漻具㴬礁Ǜ沇圏፿⍜᭟ᬟ币㏵埿‰㾍㺾罹男懷䇯瑟仞Ý㬕㨉៣矋漡广㹞箝犙犿ⷯ௯㏜ض㖔㘑珷㞳ῆᅾ䀀硃翆憯弨扟ᡟ璝㾞␃㉍⿚捥㚤᷀õ纩皯碷඗ು㬝Ⲕ搚ఌ៧ྖ㼱㾑祥狔ഷ枯⫿ʜ殚㌒吀Ꮱ᠀俪䀚嵄绥簃粷窗䩾煜圚ጚ吔Ў尖澺㸹㷒箍申睛旗㐾՜ᬙڛ✍稄㎯珿⁌絴竓癛敓䔏筟ႝᖚ庞樕柺埮倾㻕㱶㷵硓綗䇏Þ⾬㡢ؖ㘏㯱ၫ⾧弧᳌礼猷绷昏❿⮼嶜㬚䰓࿧埫倈㽒罅綝縋睏潨糟䇞缞㤭娸埡Ѳ弦㺍屝糋粻杭厗Ⳗ䋜ܞ༥一揥ߣ甽㹙纟㺠ฝ暹瀗峿̜圜⮅䠝䟘⾸㻦綑綑璊男䞯繟ᣞ伜渚ᐃ嗲澳஛㼲㲲綅经杛粿⧏㮜榟渞尝㷱澫忂Ỵ羨羅烗揗紨忾㞝禛帓㜏剀篑⿳冼ὲ㦬̗碗緷歟揞᪚縘嘋簅ῴㄓ廚㺊笓珋瓓嬏絿卜᭜ؓ帄៼ᾣ瀝伂精耑ڛ椿燯沟ঞ爘⺝䠞䘁䀕栘繩缚繇紛沿傏ㄟ桳䟼碚焼ᰜᒗ恱弗̩ҟ㗘ᮠༀⰠḟそ砕ⰵ姼^罟庾㻳㾗瓯漯䭟導槝䘜朔㐛᯿掫㈎耓㺈䀥*໰πởᙜ䴿〙思椔䯵㽖羳忻筮灃歯挗ൟ圞༚攛吙䰞個徦㾎纛礩ࠏ涐ᖿ⫟礼啻瀞宝㻯揲ἠ滭㻶ၟ繻缂乺乐傐÷怶ṉ⸢⼀ţ瘼ṧ缓㺗缜ử帶繐ỉ滷绌廍幥游ǲṮ繯繎纅ỊṼ䂿绌纎皒丰Űȕᰫ综繙幢源ưƱ⚽Ṅ¤〪€㻥度瘻წĪໍ㸨Ǔ㹀Ἒ纱ṻ㼇织㺶绐ỈǺ㺖绨Į繷㼙ḤƁ⻦㻔湅Ẇ㼅Ṫỏ纁ხ䀵Ἁ㺊Ǡ⹪Ữ䃚Ƿ⺼။₹僷⻑Ṽၿ乪Ỹ⸪䂇㹾⛷⹍ṪḴŖ廷⸴İå⁆ƁႩ•䀪䁮ľƐ~ǎƐ䋷⺾Ī䂇亿幪Ế䂧⃷⻼ÎȎƁ๑źǖ⛑ƺအũǎ䜕ჶǡ⺏绮滅Ძჩ中Ḩ帹亾桟㹊弟㸫幠繑繞㼀纩缍仩绵Ľ争缁㺨继幈绹绑㻙績弙缗廗庎常㻧ἅ绵缛仹㸵縿帥㻿应纯繖滪Ǘ烬繫㜌ᑊ囼ǌƼ傕㹁⻗㹟Ṝ缎㈫ǜŲ瓼l癈⃻繐Ƨ橛İ皛ķ瘢㸢Ļ㹢ƒ㺰ḷ缊㻇纸ō廗继㹛漘Ŗ漒ả庌ᙪỠ繺Ȝ债⛷⺵䂀ĒႽ⻷⻶湺ǁƌ亖Ǹ乹ǵể䁄œŎ癊噧ƍ伕㹎纋ƔŐⲨ䇆Ⴑ☴Ž฽ြŒ主ჸ䅨份໇ƨƢł㺦绷ǂȈłἉṗ繚㹯Ƙƃ经ń㺾纲幃廐䅳结Ǐ⻼漀Ř䇨䄪ƫ纳䜔ǩ䁈牤䆚䁢⺜ၼᄛǀ弎㋜ၰr䅣㹲續㹒线㼃㸪縸㻳㹊缜ǾẄ䄼庂㺴仫㻆绚终ၰZēู乒ᑬႫ䉒㸦縴湦绑ṓ⺤廚繒㺂ǘĲǫ⺯Ŷ纬䆅㼒Ɵ⹜廆㸽๯檃zġ䛖恺ƞ偪ởƁႋ㹪ṭ乱Žၪặ幚Ȑ⺦Ƹ䡺ƅ缎䙰䇤ǝᄐ⃴廽灿举偘䁤䃁䄧縱䅖䄆亁Ṵ纋盼}ၕ怵惡䇊挑¡䙻丩䅁⛛䁞愋ຐé⁁䃠๘⻚㛊℉ၒí癒帿㻡縪幥ƕ繒悙仅ű繫庝ṋ廀缑绣Ḱ繩繰绻底ǁ㼐纫ḹ缍ǍƖ庑㼈繯庉㻽Ř缓丹䄹㼏幹㺗帣ƀ䄴缈⡗伈⻔纙ỒṖ渡䇠㹢È⻿㼙ℊᠻ⚜盡㹕Ǵ繕Ⴏ䜍䃛库ẛ炧烄œ繕㺲䅿Ṕŭ㼋ǐ⚒䅲䅲瑏傿僽㻰Œ䇐⛈⇅䄈↧绺䅸幜ặĴ䅂ǧ绺⻲Ň㻄⇸ŷ绾䈔縧渪Ŝ庬纡䅇溦Ĭ⻉ȉ皈ီᡪẂ䂥盷⻻๙㛷⺗䁱䇧⛎Ǟ纘盨㺐9Ʋ仉䇀⺖ƨ‮ƶÍ傒⇮Ņ乼↫幪ỳ䆶Ǯ㻷⺂䃓度ǚↁᄇ䅪Ḩ缉䆫仩䆰⹹䈌䈏㼙Ƽ㸮㻥ų䆱缎㻱缓䇾㺫䇞㹭။䄠↋看䇆廀ℶ廻䇶庹繍Ȇ㚈繉㸥繗幉㹅纇䆾帤纷䅤繣ŗ䈄纳䈍䃌↗帱廍縸㻱幏Ǐ他䀱亳縺Ἐ㹿缚㛸℩䚣㻴ǋƢ䈂㜎㋥⇽㻛㘴䁢继暔㻲溕∂繜䚲縴䃲练㼉乨幘䚪繳㻪縸弘↊繤ⅰ儚䆡Ṫ㺆纚縷Ȅ䆖䇻㸪㹆纲㺋㺳ↈǴ∎䄨ἔ䅾䅼幹⇜弔∈ẏ䈏ȊǢ䙏䚦Ǖ乪Ἃ䇇↣繺Ɗℰ䇐⃒∎⺁်ⅱǆ⇷⻗庩䄦īڏ⇚ᢈ偺ǌ滚ᡑ䇷⹼ၰÓ䃪ᤏ纶⅃䇶→绖Ⅹⅎ㺼₎㺠繮⇺庵ĩ繞⇋䅾⅐绞ↁ㻦℡⇛䅹绡℧䇁ⅽı∗弇䇇Ấ纣Ƿ䇄懗䅰慥㺯䄯仯䈞䄵㻳Ƽ䈐䈚㘿傍漅⇔ū縻჌懁漍㻊ჩ䂴䁚,⁻䁾ₘ䇬ḻၐ慴䂢愴䃢憜ƕ⺓㻚䇇缓湗Ţἄ∗Ķ纾䈂į纒Ǭ䇯缛ⅺǜ䃊⃀䈎ʻ䆺ℸè㺱Ɓဠ䚬Ⅺỹၘ手₶烾໪∛廗ⅺȖǷ⸶瘿偮憁ᄕ粶Ä䁺亐㻖䀩໏ⅉ䈏⇁懧☿⇡Ⴑ戂đƊǑ愶ↁᘼ䈙⇳繺ṹ㚲愢慢憌亅ⅈ䄵ℬ眂戉懲憥溍㺁ᄋ缕⅞ᚭ⇚⛅慍ⅈ粇Ś䅳℺㻪慴䅋ℹ港ȋⅺ憮繬䆔∖湯㺗ↁື∀Ǭ癁戆ↁ懣慕滚᣻჈儌暱ူ䇜₭繁㙀憩憰⇉憎癵慄ṅภƏ渻჋懴Ớᣳ䃜ò䅅幐ⲛ懐渲绕愤⇊滖䄺溴䆴⇴䅭幍愺憍憎䇺慏䅽慸ṯ㺺Ʊ䇩䁊⇷⻆戟⇰ß憁ႈႣ亸䆿憿偈狙ℋ⃇↉䈊↩℮ǰÉġ䜉ǂ⻷⹦催僮䂻䂸儁ǜ䁢⇩Ƶ䄢⇂↳癦傃癵皷↗䁋⁈犯渤ᆺჄ༄ᆩŴᇪḫ憋䙩愴瘥ↄǻ櫧戜䈜渼慢䅧戛慲璊⚽䂅懚囝㺧樢ሂ滵懛ႇ慣⇳ⅷ慄↧㻗憚㹎䆺慯愽慞䇚憤ȏȎ慷ະÄ价⻦Ⅳ慺ŏ⇹ǜ糬ᇝ䅉懫㜚㚂ᆌ慙懼ᆵ⇐♶ᅜ憘盳⚇䃝偢ᄵ㘧ĻǮᇦ倰廍ⅲᇄ↷憓滷戒ᇭ慪ᆯ慔䆻↽懻⇽憑㚆慕ࡓ慈³戆źž䂹㚚ᅌ儀⻷⹎ペᇧ໻䅦⇁䅰ƚᅈzᇤū愶ᆎ皇䂜၎ᅂ⻿⺐ↄ㸨⅐ⰵᅰuᇋ续⸪䃼AჂ憈ิȍᆒ憩溪戄↭慗慁ᅊ慄湲Ĭ䄱ᆊᇏ慊ǘ䘧⇕癧⅞懿憁ᄎ↎憰䈗⅒ↁბ织ⅳṪẌ䆫憐䈏Ṝ䅂䅝ᅋŖሐↈ䇒伀ŝᆀł䇨⺀ᘧ憼ǶဴǗᇊ晄䆣∞ᇣ⇒ᇋ⇊戃ሗ憲ȇ㼍懒ŏ慱ሞ測⅙∏乬∆㹑伍眓ᄱ愠⻯⇱慿⇇Ⅶ䀦傉ᄹᅷใ並ᆆⅺƢ⇸冎Ł䈂↲∔ᅔᄸ4ሞ㛄ᅈ⁄冔ᇸ儰溩䆂䀳⚾໼h傊Ɣ冀,公儩慬ᅶ⇖㺳廁繮㼁绳䅐愠缀ąǮ⇑繝ṫ䆞㸾Ⅶ廭义缍仆憭ś䇭ħỘ懛䆧䆁↛Ấ懝Ƙ纯幑⇄纄慝Ĵ憩↜列䇴織戉䄃Ś懹⇙↚タ亣㙟优ၰ约ↄ慧⃰ᄪ凖帽ư⹥纾冨⼒瓀㺥Ŕ细准惟㹟䆘⺾㺝Ṛ⁚瓵丱內䆸缄⻸㺳曃晔⺧五⹧ẑ冐L⻩凘㻩慼䆤Ẋ扯ᅀ㺗ᅇᄢ䇖ᆙ憯ሀǯᅛ懴ህ凸a✗መ䆅兗ᅕ凷⛏ሒ戇Ƥ⅒ᆡᆒᅸĪሗ绁ᆃᄻ⇯慜序ŝ憦ᅁ䇗恺Ŝ↮湵ẁ໱慩䈐刁憺ᄚᄢⅳㄉ䅂⇘冡Ħ↉∞繬ᇅᆓƧᄪℨℊ⚼ᄽ湅兞瘭儧六冤̍㼓໠亲渵愺眐ᇝᇵ弝ᇧ㺣ᇡᆗǔ䅸Ǫሁᆣ函幌䈏ǵ⁗⅔Ẇ⹺Ǚ⃢儋ษŉⅰᇯ⃳ᘦ憠䘦慺ᆿ∃晪ỡȔ⁺ǈㅰㅡƞƍᆀÉᄦ⇱愷ẹ䆘白糌儹ℳ切䜖憂䂌僉Ź亴ㇴㅋᅄ克๔㆓䃈倬戁Ƙ兪Ẩᇺ䂤兺ū刈凃懘䙯⅃憎慪Ⅻᇻᇧ⇓ሂØ㇜ㅋ⸢↘ᅞ憹ų击兙Ǜ凼䆎癬㇧冭㺕ሇሂ慗冱☻䂎ᆼ眕免ဦㄲᆪ亏ᅨǏ兡ᇽ凣ᇂǿ冗懊ᇔ⇠凳ᇤ䂂䄳冖໺ↈ|ნ䀪䂾⛉Ǥ净㇃盬ㄸĎ⁝䚿Ťᆉ百㇨ㇷ↷↫ᇛ懰Aȋᄱ愫兾凩ሃ๐Ôẽ㻃ยⅻỦĦ戎⃦恾⃜℠懖⚶懐兤ㅓ冐兪ㆬᅊ㈛ᄡ⹕㻹⁕ሌ憇ᆼ懶჆㆝滆Ở‰ሔ恜ㄸ↧愶戱丢値˝㆘⇍冕戍儭懶ㅍ幝冼廟ᄾ䆁ᄮㆠ兣刟兝慈猂ຑል瘰ᄲ↖㺩炟Ǹ6粙ზƘ眃凑䅐党ぃ绑䅻㇈偩㻷⼈åₘ㇩ㄢ㇉ㅚŵㆿⅇ⅑ㄮƑ㇘䛲㈇ↂ䂩ㄩǣ繁ȏㆻ免绋函缋凉Ǜᅛ冕ㅼ溎皣ㇽㅝ䁃㇄ḻ慠ōᄐ煓๞ㅍᇢ懁₲亽ᇚ㫸煞ᅕ懄䈕慪慳㇫ℿ兿ᇃሟᅊᅫ㆟冚慯㹬习㇚ᢳ冦璑˄ᄫຈâ噕儯ㆺზi㇕皾₯僩ᅧㆯ㇉țỉƜ㈃慌ㇸ焩ō仾Ţ焬㈖愩ƞ䃪煻ᄪ໠懷⇼煔㇂㇚ᡷ℻ᅌㄲ懽串ㅘ挔䃦燺ᆗ䃆爆營⅋兪ẽ䆋ㅷڑ๦Ķƹሉ憦ᇱ懨ᆻ㈘༔䂍ᇿ↶㼌䇊㇙凁㙢煲⻨燈䇍ㅍဤ熮ᆚ燪井冂憯ᇑ煍冝ᅄ焣ᆄ爙湓ㄮ繃ᅖŁᇔ燮繛⇁乑溺扑ᅌ⇋仉ńâ⃉ƀㆈ0ㆶȔℏ䂽人熽ㆰ皾ໆ䁣仠䅵䃙䃠營⇍燂熸介ᇛ懐ᄲㅒㆈ兘Ề憙Ǽ允縳䇦刖⅓䆮↓䄨懎ⅵǨ憾ℳẈ應纀ⅻ䄱㼖幘慙縳亊儤懥繤懱⇣ŷ䄦凑⇈恦冷伈⢄㇆廣縷ℶ兠冥熬懹凬戄Ʃ燹懥免ㅜᇒ仑熆㚳⋗冬Ṃᅠ漟燆監㼌㻒繽ℳ㻝⇷䄝ⅠḶㅏ冞Ẻ缘建繦䆔弆縷愿ᆽ儴烦纮䅚纈५∉燖ㆴ∖ㆪᇙ燞䆏懥煰刃懬Ⴑ䃳⻩ᅠ偠₵熶灢ₔিƚ㇑䅟倮䃖恚䂾⃉ƙ幺仉Ǵ⌝㄁Ȓ㇚ᡈ\"焱繆ⅉㅦᅙᅃ熢㇏ㅱ愪बᇦᇖ拆ᇜ伕㈊ㅀ॥兼ᅿ熖ᆐ癀ਂ亀凃ຘ燰湦ঃ溠Ử㼍⇪䆽⇮Ṱऺ䇐ঞᆶㆨি凳ㅤঔ䈝儠冔憔煈䇀凶冾绝慣幕ㆷ溡练䄥ư懳熟㺢内Ȑ慀纑纎∞㹈懋燒刕Ļ爉繸慪创䇊刘慺凉ㅝƉ㻤慯廄憤㈄戇熴愱ॵ䆡䂆军百थ熆চ〵冈⹺书廆乡凿䇈惟䆣昤⻱冀绸梡煼⺕৺े凚৅免Ⴌ↺ຌㅆॆ䘡䆪䅶ृ㸼㺒绽ℵ⹪纜㸣Ↄ㈇懢㺚䅨ॎ䄹焴∎৴煟冮ㄳųᇎ繫暛⅃兛ሞ無繼凊䈞凳幷煓煱৓䅝ḵƫ煨戟䇲凰绩਒冸憱㻸慡⇛焷廹১䆺则১焣ǥই熚内ਗम冸⹭९䅑弅㺚ℕथ冀㹿䅘⸽१₰縦恠Ⅺ໐縻煒炝ਚ㛳ि煚৺ㄱ熨!䅲瑽縬ṟ漗冧橔䧀४䆓र৖ਊ䇜㼈庐ঋ৲ᆻॎ਄熊憜䦟ᅘħ঄ਊሙ煪Ŝþ䄞ঞ燏㹃廲弃煗ਁॐ䧰愥仱ਓ燑ਂ刑ॲ凕ǫ煉ঞⅻ熡⇪儠䦙縩㸧焧ằ↋亀䥥ঞ幇煕线弅৛䁻仐⻔⹧⁉⇆廮帯煜庬䤺䃖凿仮䧎䧅燯煌ሆᆛ冎皬䦣ॺㆠȕᄶ抬䧷ᄪ↽仃惃皑煽ሀĩ䥏側ǹ⻬䨀ॗফड़㻫়䦮न৘幻ॹ燎䄧৅䥄ঢ়凂䧧ਞतㄨ凰ᇫ内ㆡॊॐ䅤䨄ǉ䨐⁩䤱䥈燱䤤䄽䦩䤷䙥㙝灀ᆳূᇩ偀ᇖṹ䥊䆃䈒绨廰঺䇋৩焳ㄫ㺘廻঎ॿ儫㇄ॕ਄ਜ廏䄬憾總ჷ⹯ㅎ懒⛀㇣繋ᅏ恺ƞ̘瘼兙Ƿ॓䥪䦥㸢凊䥯ঁ儫熑५爏ग़䨏৿ਞ⇟हৈ纘憽řे䄶䦝Ś凖䨚具Ầ凕縮䤯䈐䧔憨䧔溇भਈ䦰₸䥿䦠↓䂘䨈懝ॐ燉庶ሃ䥇Ǆ䥣਄䧿焻უ䦛Ǜ㜁䧃䨎㊆熲䥬䧓৹䥓䧙䦳㹐ोॼ䥫䤸ऽ冫㺓㇗Ģ䦴燹焴營写熞䈈Ỿ䤱ᜁ䦹ᇟ䃝爟䇿Ńづㇱ䈔ᅏ䂁䃄ᇤÊ⦶ǚ熝煬熺ႇ䂉‷৒䦩戗䦁৿㹴懯䧐懢兑ਝỏ৫䆕ǿ䨘䨚䥭Ǩ繦䦍ƛ煠䦥绀⥧爝Ƕ䥵繐⨖䧪䧞䀬⨎䦥给䀨ₑ纁⦾䨂⤬⥞䨙䈆瘬⥚璁⥩幬愧ᆎ眔⨀燽䨁爄⧶ႉ⦵冾倷㇔⧐☣练悬⧌㹌䥙䦖़䥓㻼䨏ᅜ⧋䧅䥛ਊ慢䥙燻䦂䧱ᆷ⺊Ġ焷㇗ㄠ縿ㅧ䦣煫ᅽ爛儂ㄫᅇ䧽熪曒⤨ₙဿ㼊↣⦲ॐᇼÈ僣⤣焫⧫ሓ⦤ず⨀*ℯ℻ᅺ⦻⦪℡ছ⦇ⅱƁ䄋༔ᄢ䁇⥝㙱Ī䄐煔凯⇷⥽㇗⧱䈊⨁䆲䤪䀠ᇢ䛏⦨ㆢ燽绂䈚⦚ᇀ盒⥄仒⦾燚᣿ػ⧈ᅎ䄁䅱㻷⹆䂹๱şㄾ戇弋⥰楨纾໯⧑䅨榻ᆨ槈榚⨔ሐㅁ僪ㅆᇦ⥹⁰ÑÞýჯ٥⧄^䥜净Ú廴榁亶粰盾ຌᛗ熝繬榽燌槴榕亗燥⧮‰㼌榣纭云㺎㺯ॡ兴憫廯৮⇫ᇚ䧔纏Ḻ৻橜椹⧙憇免ၜ槴䥱㸥⥐ⴖ庹䥬⧳䤥ǌ⨓䤮৤燫䧨ƕ⥭懢⦝创ফㅍ⥕䤱ᙲ煍ุ冯⇲ॢㆿ⅀ᇜK⥒䥤槊ॄ椰懆⤮䨆⥢兲榏䤺䦚廖⦒榋䆋熒儭ş৻爟ৎ⦠䧠⧠䦧煙थ৚况缑↞⧃ǟ㹖ᙏ煉⧻欖幼绣ঊ槖瀰㼜ᆬ儠ঔ䥠ਖᆵ楅⤽∓র਌䨙䥵⥼⤻ो䥅䦶椢⦜⧖繖楻䥨⧍⤴঱㋁⧒⤴䂰ㆡ䤸楪癨兇Ǯƶ紒⧒憼ㆻ䁊熲ㅧ⦂ㄪຉ⇡ㅪ焻楺ĩ䜈槮Ŋ⥺Ō册冰熷়冀愳爃䆷了⤮←戊䧶⤿䦏঻幱楿৑榟䨑楎⥁⇩椾⥀䧅繶䨇焰䧰⧅ষ熥㹃樁⦄湛䃻椡䦙ㄡ↱庄㆙槡䥙兊囎Ŭ兄⦱䦻愡⚕榦খ粘为⛺槒亓䀢䁘ᨕ槶ভ榌䦓䨖़⦥䥉熜Ḷ楣ᅶ椵䦻䥵䦖槮ㅇ॒`₾䀰凊ǯℳ儽燳⤢⅝燀䈝⧲焻⧋⥰䆂থ乆=⻑þㅞ楐䆞榔楷榡楗榶⦗椫䄯椱榸⧈慏槉प刉৮⦹঎⥿樁⇉槀䧾⨟楖䤩⇐⥐䦱⧁伌ᦙℨ᧏燻樶糸᧓່ᥝ䥚ㆯᄤᥤ᥸᨞䀴䄛庘ᤤ䄤ᧂ傁㺚槅⧬⦦椵⥍楺䇵⥮৥䦢䦷缔ᦖㆬ᧓ㆧশ兌᧲䤽⥐ᇕ纆懫槀ㅷ䃒⥰燕㇩⦪樗湡ᦞᦺ㈎ᤴ䧮᧞᧳恲甝盔䧢缔䨎㌕᧤ᦅ⥌⦱ᦝ↴ᧆ槼⧜䦢⦅䤮ㄬ᤾॔燬ᥝ弈ẖᦼᦢㅏ悇⧓䃮亁䆩䆬偞约ᆼ偭䥒ᑳ⧓⥌৒⥿⤷燹ᥣ爊燾楡৞樇榪䤡椡⥡榊䧲樏䦺䦿䥯楺᤻䇏椦䦟ि楠⧆䥀⥟楱ↆᦚ儠ᥙ㺛仰䤯Ửᨃᥩ⨙楅᧑ᱍ᥊槇凚㩍ᦆ㛣缔㆝ㄯᄮᛰ姻䄆ल纶ঁᤦ榼㹦椴ᤥ䧽ᨍ樆榽榔᧽槶槢䧖椣槧পƛ䧨䨞ृ曯ⅴ夦ℷჯ↔夦煂᧓⧋槃煦⥧᤯䥇᥯䧪᥁楿Ɗ᥷᦯槸䥩গᥚᦑ榦䤦ᥩ楏᥉樆䥾⤰⨀䤶᧹榗䇷仆儨⨆凬᥈⧈䧗৿幁关榺ᦡ䃘䨝绘⦤䨘⧵㼊ㄨ娀冀奅槚㬘樔㈜ሜၡ㇩䧚㨮ㄖ奓ৈ奖ঊ䈄ᦵ⧱ᦍ楈滕⦘娏儤妣ᦝ楬᥄奌ᦄ姇ਛ䥘癔妁๱姘䘬妁ຑ妱㡸ሃ⥋ᆁ⥙ᧇ⇬奫⧭䧰䅨ÙŖ㻧᧜凇᧼奂冷ᨁ榲冖⧯槢妮⦪刚ᦠ⥹०᤺兆᧟椿ᦹ楅॰䧠᧮㻴慊姵ु娊夿䆈䦪庍৘⹚套ᦚ姸⤦娋焫倰⇦妥↎癮央⸵ᦹ⦚श抓妧⹅愠偨䇐姦ㆨċ縻妳䨚榎姓䥝↸姍槯凴᧮ঝ᤭⨑ᦋⅣ᥂䥃᥋ㅎ䚲ㆃ㘧⦝帩廾憚燁䀶㙺Ġ傑䇵ㅍ䥙妍䧻橛夳䦁燊槚㩠㥴⥥㚯໢憹®䄛㘡᧶ၰ㦾⁐㨆ẛ姎姄ᨎ奧妾妫䧇妆楔ᦞ奖ㆩ᧤৩ᥒƗ娔煎䜟ỏⅳᦦᅓ᥮紉䄫᧎๫᥄㜜᧩奪ἐ燮ᤴ䀥ᧇ楥ᥠ姐煋皾䃰㧐㧐⇭ㆄ⥫夻Ⴈ㥰è㦀皰㥖À⼐㨁癒㧍ᨁᨈ夽ᨌ⥸娐ই妑ᤷ娋䧍慗姤奻⇣冴ৢ䙍繝িŒ⦒燜煷楪Ṓ儜⇟姹妨ফ瘤⦎眜焫姀㥛瘪㦵໯皻娑煍ᄅ⹎夭槌䤸㥫ঽᦊ㥑ᥥ䤺繷姿ᄣ冤姭⥁夦㦱㋜䀧⥨ら姛ᦦƹ奼R傈僉ǜ䀱了-䦖㤮㤼⹮㧻檞㦎ᦫ奃নą⹲甉帮姚♕㨞㥄ᦡ㦧姡㧊㥇太愺㤱㥺㦤㦛।娝樚㨗妱㋅朐僃⨛僓⦥᥆ᄠ㤢甕㦅㦎㦴Ạ弚ㅄ㇕㥆䛔ঽ㺪㦈夫ॊ㤫䦼⥘㥝᤽榱㤭幟ᅑ㥶槵䨉ᥘ瘩娂H儫܇㤢䂷㥅ᇳ妌ᄢ瑋㧋曥楂㤵㥯㦱⛌愣঒㦨¿㧶儭㦍ᤱ᧭楁㦍㦍凛㧘娛㦄↧㦡姝㧡娝㧋Ǟ਀儹᧼ᧇ㇡盉㦋槑ㅃ㦶㧗䧤樌奆⤥奼姓燗椷ᦁ楆㦅妱槗᧚䧟䤯ᤠ⧍ƿ榲姿榭娏᧒奞⥹楠᥶ᦥ㼐⦗丨䥻↬↠央ᤥ椢瓟㨆奓㨀姚♢礢ṥ㘿僳৿㥲禌㇈㤡㨅⥠种㥾奛㥘妘㤰稝ᦪᇰ科㦐神৛ℱ娇২社憇ㆅ妛ᦿㆸ祻ᨃ㦧ᤪ䤼娘礽妇᧏䧜奎∊ᦄ秚姦建᥵妚ᦣ昩榔祷干姷䇆᧬稆᧞⦌稞⤼秪奼禨⥻↏䄪槜㦢礴䁄䥏㥱䤾᥍გ秨䥲甚籫㦧檹礷皩⃙♭㛄ࡆĈႊ是㜏晑ᆕ᱒朎䂹稛䚍⁏㰿䙰ᘾ䁔ԕ朗㥰↍䅙秝䧶Ⴙ禕᧏盘ᦗ兕楐Ⲵ໡♨皱䄂ত⺙禀%禌健稀ᙠ暽䇽䅌ᇺ䚣稊弜暅秿皵☳ïႳ㧌恫秈熨k秵㦾亚皝祛纟溧禦嚓祐]䆤糺䛳䂇秾⃃秪䙃帩ၩၻ祊ₗ礽祍თ秶乺癥㙈℉⧿㦟稅廍⅃祧愐情祏祍秫懍⚠ց♹⥍ၐղ瓀þ㦈๨և㜀׮䚱㉏ຣ䃙໌ᆘ朓仍⛈Չ税䁲璺შך㫄׈㧉⃢偵ჩ₆䇢๧恑⁯秳ّᆂ昬ᆟ暗眄 砦晁嬞ጕ婁窝媤۩䔏㢽モᘬ༙ʏ倥㙂䘳伛嬗䋑祏⹚乗⚼כ禺၄ׄ׿㧺ᑎ奴ؐ僸Ôբ廆䁆囂Ê⺓䁼ᄑê仝偅稜昱㉬溺㛵㈌դ๛烺ᑕ稐ۨ窨۳棧ቸ壢ֿ烂թ㜂Ԧ炲Հ桖⩒圐ᦆᅼ䄪ֺ✄4դ׺ᑲ琠Dⴙ睒㢥䴥刀津᝖㨥化݆⌥ఠጥ㌥㿠㺆❆楪欥嘥ӡ䉆榆ᷦ睠㢥✥䶦䧚䉰攦═编㸰峠摁೒䵢㨰ⱸᢥ੄粢ⴆ忠㕺䮦म䂥㱖扦䠥Æ㝮䔥䒥မ䐠㢥⦔ Ƙ䋸ጹ䋄䌊ʽʸT䌝ʬ䊰⢃˘sʵ偼䊤㎔˛㭂䊩౨䁜፲䌗田9䌒ᝀ䋙˰ݐ䋖愙䌑䊹䌓⌫⎏峤[⍄㮘㣀ࠠ䅦ˇ彐恰ភ፭ࢂ䋛ᴇ紕ྞ㴍⍜䡖೓㞐䊷䋸˱ᴋ࢈⋧䋇䌃粯ࣸጷ䋷䋠ྗ䋬⠬䊷⌿䋟䋋ャ䊹፵ྀ⋵ᤐ⌕㝈⌈⋽糴⋨協㮏崊⋣⬷⌿ၬ孂䢂䡶ʿႊ儦感䋾㴥Ⴢ愉㭆ˤ䢄䡒䋁ࢗ⠾♦⋀捷㐰捶求挡屓㸲捠⑷⁰怯㍲୵㲟䑦⊶㓝㸤捇栮塍ƙ#஁㔨䀬䎟ဴڑ₽㒃⁋㹳 oጩQ獹䮉獸䀺‫ଥ୆塖༤ႌޘ喝⋒捓㐢捳Ⱘࠬ奀ࢍ͒s⊥㌫⋪卋⋮ӿ桻⌛⋙୧⊴ဲ/ᬮ津ₗ⌒⢀䌕ҵ፨㭳孶博⋽糚⌝獷占ҳ糓玀奄㬸眠悟メጹ桯ူᎄ䂓✢㍓偏䋡糺拱恏䊷⎁恬栤孞㣺ၪ䀳䌂ݱ殗攦䍵ᤂ挔抶੝玀奂ʱ拆Ôㅒ˽ጷ䄫笷⌶⠸↉ᎃ䋣㨮⋊䁛̐ʰ⊰䋡᬴q孫攐䊹挑䌎⅂宖!崃挚⋨妙挗㹥挜ᎅ拞e报孁䊶䢍挂ࡥ˓拽糓拉㨤桹䊦䤔ᑂ抵紂䡝单糏ၼ᎖挟ࡠ⠩䁫偻挀ጎ抽硏指ᨦ筏灐አ⢌ᴵ͂ͻ絬ⵥ⶚ᶟ⌅⢞எ䊤條㸳㸮悌倩@⢗灝筙獵᢫灥ˏ拽糏挎粠恑瓉抳⎟䂶Ἠ❗猠ካ⬦惫值ʰ擝糟ࡶ卶዆጑䋁ዼ品峁枏崑ወ筠ི糮዇影⋏猶⋻䠮⊸ኬ䡉አ㱱⌃䙏⋰捵㱮ⰹ⋀ᠮ墙⌓怲஑庛ⰵ⌜悁⢚〩-⌈粍⋙ᡗ⊣⌄ඃ⌛Ⱡ拣炀抰壿梋⌐抺獛⊧⋸䁇⋸拷⊠ᵤ择流䰩⊼堿⋇ጌዘ偂恀拫⋏ኩ(拟አ劷⊸佗唰勪ዧ拤k瀡኶કዽ紕ዸ䌈卄⋬Ⴘᘸ䋤匩㾋ᝍˊ䠣˸偆ࢠၪ糰勗ᘺ溎ʪ甩͸䍁ˣᐱ˚怩Q˓㸩̔夓ᜠ䋕扬偆厞ⅶ怸汍፝ぶ卑䋂̆勨厒匂勜挄⋒勎卣⭊匄䊺匇獣̚劮ʥ勪䊣崷˵̭͟唯̎勏˾匞勇桡匒❉˳孠ⵑ劢㍉糊瑥桢倿べ劸⊪峅匎卐䡉䌅匊甜拙䊪勶僭勥䋆拰䭝匛ʬ䠣劾♖勠紮勡ʪ⬫勀ᢏʥⁿ̖⢟˱⍱匞ᾇ匍恩匁岉劯劶ਜ਼䋂̟勿勽ಟ加㋦䴞粫ㅊ㌋ౄ㭐㊴䋺化₦勡⊰x㋄妘㌃涃勂Η˩䬴㌛㎋匇屌㌉ʢ橇劬厜㋷勖匹劲㋏勲甚㋨匠#⳴ᓢ泴ዒ砂䗑૒嫒䛒匿㕗⹳㾛ܼ䵔悘罇✰㛒竒糒溽㧒䛒哚㵠ᦠᦠ㥻ᇨࣟⰳ᷒䏒攨㬜戠׈㺻⯒吧㨬䭨࿒淒竃ᨕᏒ卬䯒傒䠠ǳ㈠ㅒ汮᫃⿒漜沒悒牠⃸炰ᐠᖂ炒儨ၒ䰶᫃ኒ澰઒媒䒒䟒瀠㒒嫑㚒犒枰㺒絛⦔榒溒禒摳㚒柇ؠ᪒䃣࢒浒䛨㶒症⎒兀⒒冒矒橠㉠Β䖒䵃㣢箒炠ᖂ抒搴᎒䭃ஒ暒䗑㚒䔒垒憒熒睨ᴒ纔ℒ䔻ᄢ䬒昤ᤒ养ᴒ䥰碧ⶒ窒珒嚒徒丰睸䈒䆒䞲绀ጒ䟈⼒䶃バ嬒偛ᰢ戠⸒娒檒嶒䮃⏒䚒櫲洒䠒篒昒柒䂰㟒瀒犧ㄒ䠒哚ˀ㙠ހὨؠ㲨Ԩ⠒划䗑Ъ吪炠Ⱚ䌒耒侒寛ሪ秘ਪ䊨ۻᐒ嘪琪横砪冠㽨㐆ᙨ尠⨪戒梒䰶ˀप簠ᤪ亨䔪渪䘒䴨ᒒ纻⴪椪喛〉攪䠪儢䜪紪圪悳ᄪ养㼪匪尪唪殒疨⢪伪瞒瘒枷ᴪ墪岒磢璪䊨ᓚⷂ簪甪䗑㪪怒欪䢳㜕㚪漪䕄窪媪䚪撪䭨≠ᨪ溪䉓㺪努儢䖪哚ᾲ榪䴒䛨⎪亪寀២眕⮪憪吒措䎪厪砒䮪斪箪桫➪涪䕄籠⑳⩰ൂ唒堒楲䗑ᑪ偪删្寛ɪ帪求䭨ɪ珳⩪玒汪罸䛨ಠ⩪䬪寀㉪眕Ū漰ᡪ吒奪曈㣇ᨠ㾪屪䅀浪宪删㲓Ԡ⏨ᕠ2崠ᕠ⚠⬂煨⌠ㅨ㱐Ꭼ捪瞪穪戠ಗ⑳ᱠἧⱠዀ§Ҫ玪疨Ӫ扠ᓪ䳪兪睨㢒冠ᅀ፠ᅀ ࢱွ㧕値▕偖‱ြྱ၆‱ဠ4䢰ণ䢰෹␠àࢰᝀࢰӠࢰᒰࢰ ᅨ䠶㐤9㋂拚栮倨䠤⠨䠨⠨䠫䛺栣⛤6⠥⌠⺡㋉㋂勄㋆૚㋒ᓤ淰㷶㋀ዚ戹ૂ串᳙ၒ侤堨⨨䠴盿໾去娤砨䠣╄/硏戠翸ᓫ棼(䠹Ӛ䐰㳿ȹ⻫峄峳㏿楄3⁐㈰凴䷥૘㋂坃ૃ睓㠲䠳懺㠲ק዁ˋ䱈⫄⫓橋ૄ<狎砨䠾ီ3橓戦ⰵီ磚栳戹烼狄癎⫊砨䠵အ❚栧‷ᓩ狎䴷ံ格⋄+㋊ᠪ૟盪⫉ᨳ橒峚ⷡ櫔⫐⫁␸⫁ᡜ⫓⋒⫃櫒廰砩勃樾⫀ᐹ報⫙⫖怴᫓⫚%⑄=⫑䨯戫⫂狖簴盧⫟出栰櫅ሧ囻狗ᓫ㠲ᐬ櫓䨰噁狒櫀砰嫚栦櫟ᓰ嫋䫞櫏櫕塙櫌⽊⫋刺䥓ⳃ㈨Õ㣬ᙿ囸痳汃໼㛿デ䧱权淴泖廮ૂ块ᕀ࣫奀Þق绽䛻䯲䄰ࣩ㳥䨥晝时櫴嬰仠ס㜱哆栾ٝ栻⠳栯䈳簦栠␠Ⴣ瓚㯩戺槥ᓡ㘠
... [48174 more characters cut, run the example to see the whole response]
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
{"type":"response-file-analysis","format":"json","id":"1","results":{"parse":{"files":[{"parsed":"[1,1,1,6,7,0,\"expr\",false,\"x <- 1\"],[1,1,1,1,1,3,\"SYMBOL\",true,\"x\"],[1,1,1,1,3,7,\"expr\",false,\"x\"],[1,3,1,4,2,7,\"LEFT_ASSIGN\",true,\"<-\"],[1,6,1,6,4,5,\"NUM_CONST\",true,\"1\"],[1,6,1,6,5,7,\"expr\",false,\"1\"],[2,1,2,5,16,0,\"expr\",false,\"x + 1\"],[2,1,2,1,10,12,\"SYMBOL\",true,\"x\"],[2,1,2,1,12,16,\"expr\",false,\"x\"],[2,3,2,3,11,16,\"'+'\",true,\"+\"],[2,5,2,5,13,14,\"NUM_CONST\",true,\"1\"],[2,5,2,5,14,16,\"expr\",false,\"1\"]","filePath":"/tmp/tmp-2600608-E8saFhhcCodI-.R"}],".meta":{}},"normalize":{"ast":{"type":"RProject","files":[{"root":{"type":"RExpressionList","children":[{"type":"RBinaryOp","location":[1,3,1,4],"lhs":{"type":"RSymbol","location":[1,1,1,1],"content":"x","lexeme":"x","info":{"fullRange":[1,1,1,1],"adToks":[],"id":0,"parent":2,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-2600608-E8saFhhcCodI-.R"}},"rhs":{"location":[1,6,1,6],"lexeme":"1","info":{"fullRange":[1,6,1,6],"adToks":[],"id":1,"parent":2,"role":"bin-r","index":1,"nest":0,"file":"/tmp/tmp-2600608-E8saFhhcCodI-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,1,1,6],"adToks":[],"id":2,"parent":6,"nest":0,"file":"/tmp/tmp-2600608-E8saFhhcCodI-.R","index":0,"role":"el-c"}},{"type":"RBinaryOp","location":[2,3,2,3],"lhs":{"type":"RSymbol","location":[2,1,2,1],"content":"x","lexeme":"x","info":{"fullRange":[2,1,2,1],"adToks":[],"id":3,"parent":5,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-2600608-E8saFhhcCodI-.R"}},"rhs":{"location":[2,5,2,5],"lexeme":"1","info":{"fullRange":[2,5,2,5],"adToks":[],"id":4,"parent":5,"role":"bin-r","index":1,"nest":0,"file":"/tmp/tmp-2600608-E8saFhhcCodI-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"operator":"+","lexeme":"+","info":{"fullRange":[2,1,2,5],"adToks":[],"id":5,"parent":6,"nest":0,"file":"/tmp/tmp-2600608-E8saFhhcCodI-.R","index":1,"role":"el-c"}}],"info":{"adToks":[],"id":6,"nest":0,"file":"/tmp/tmp-2600608-E8saFhhcCodI-.R","role":"root","index":0}},"filePath":"/tmp/tmp-2600608-E8saFhhcCodI-.R"}],"info":{"id":7}},".meta":{}},"dataflow":{"unknownReferences":[],"in":[{"nodeId":2,"name":"<-","type":2},{"nodeId":5,"name":"+","type":2}],"out":[{"nodeId":0,"name":"x","type":4,"definedAt":2,"value":[1]}],"environment":{"level":0,"current":{"id":70,"parent":"<BuiltInEnvironment>","memory":[["x",[{"nodeId":0,"name":"x","type":4,"definedAt":2,"value":[1]}]],["#sink:output",[{"nodeId":5,"name":"#sink:output","type":4,"definedAt":5,"cds":[]}]]],"globalEnv":true}},"graph":{"rootVertices":[1,0,2,3,4,5],"vertexInformation":[[1,{"tag":"value","id":1}],[0,{"tag":"vdef","id":0,"source":[1]}],[2,{"tag":"fcall","id":2,"name":"<-","onlyBuiltin":true,"args":[{"nodeId":0,"type":32},{"nodeId":1,"type":32}],"origin":["builtin:assign"]}],[3,{"tag":"use","id":3}],[4,{"tag":"value","id":4}],[5,{"tag":"fcall","id":5,"name":"+","onlyBuiltin":true,"args":[{"nodeId":3,"type":32},{"nodeId":4,"type":32}],"origin":["builtin:d"]}]],"edgeInformation":[[2,[[1,{"types":65}],[0,{"types":72}],["built-in:<-",{"types":5}],[3,{"types":4096}]]],[1,[[0,{"types":4096}]]],[0,[[2,{"types":4098}],[1,{"types":2}]]],[5,[[3,{"types":65}],[4,{"types":65}],["built-in:+",{"types":5}]]],[3,[[0,{"types":1}],[4,{"types":4096}]]],[4,[[5,{"types":4096}]]]],"_unknownSideEffects":[],"_ambientAccess":[[5,{"reads":["#options","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}]]},"entryPoint":2,"cfgEntry":1,"exitPoints":[{"type":0,"nodeId":5}],"hooks":[],".meta":{}}}}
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
{"type":"response-slice","id":"2","results":{"slice":{"timesHitThreshold":0,"result":[3,0,2,1],"slicedFor":[3,3],"freeNames":[],".meta":{}},"reconstruct":{"code":"x <- 1\nx","files":[{"path":"/tmp/tmp-2600608-E8saFhhcCodI-.R","code":"x <- 1\nx"}],"linesWithAutoSelected":0,".meta":{}}}}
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
{"type":"response-file-analysis","format":"json","id":"1","results":{"parse":{"files":[{"parsed":"[1,1,1,15,10,0,\"expr\",false,\"library(ggplot)\"],[1,1,1,7,1,3,\"SYMBOL_FUNCTION_CALL\",true,\"library\"],[1,1,1,7,3,10,\"expr\",false,\"library\"],[1,8,1,8,2,10,\"'('\",true,\"(\"],[1,9,1,14,4,6,\"SYMBOL\",true,\"ggplot\"],[1,9,1,14,6,10,\"expr\",false,\"ggplot\"],[1,15,1,15,5,10,\"')'\",true,\")\"],[2,1,2,14,23,0,\"expr\",false,\"library(dplyr)\"],[2,1,2,7,14,16,\"SYMBOL_FUNCTION_CALL\",true,\"library\"],[2,1,2,7,16,23,\"expr\",false,\"library\"],[2,8,2,8,15,23,\"'('\",true,\"(\"],[2,9,2,13,17,19,\"SYMBOL\",true,\"dplyr\"],[2,9,2,13,19,23,\"expr\",false,\"dplyr\"],[2,14,2,14,18,23,\"')'\",true,\")\"],[3,1,3,14,36,0,\"expr\",false,\"library(readr)\"],[3,1,3,7,27,29,\"SYMBOL_FUNCTION_CALL\",true,\"library\"],[3,1,3,7,29,36,\"expr\",false,\"library\"],[3,8,3,8,28,36,\"'('\",true,\"(\"],[3,9,3,13,30,32,\"SYMBOL\",true,\"readr\"],[3,9,3,13,32,36,\"expr\",false,\"readr\"],[3,14,3,14,31,36,\"')'\",true,\")\"],[5,1,5,25,42,-59,\"COMMENT\",true,\"# read data with read_csv\"],[6,1,6,28,59,0,\"expr\",false,\"data <- read_csv('data.csv')\"],[6,1,6,4,45,47,\"SYMBOL\",true,\"data\"],[6,1,6,4,47,59,\"expr\",false,\"data\"],[6,6,6,7,46,59,\"LEFT_ASSIGN\",true,\"<-\"],[6,9,6,28,57,59,\"expr\",false,\"read_csv('data.csv')\"],[6,9,6,16,48,50,\"SYMBOL_FUNCTION_CALL\",true,\"read_csv\"],[6,9,6,16,50,57,\"expr\",false,\"read_csv\"],[6,17,6,17,49,57,\"'('\",true,\"(\"],[6,18,6,27,51,53,\"STR_CONST\",true,\"'data.csv'\"],[6,18,6,27,53,57,\"expr\",false,\"'data.csv'\"],[6,28,6,28,52,57,\"')'\",true,\")\"],[7,1,7,30,76,0,\"expr\",false,\"data2 <- read_csv('data2.csv')\"],[7,1,7,5,62,64,\"SYMBOL\",true,\"data2\"],[7,1,7,5,64,76,\"expr\",false,\"data2\"],[7,7,7,8,63,76,\"LEFT_ASSIGN\",true,\"<-\"],[7,10,7,30,74,76,\"expr\",false,\"read_csv('data2.csv')\"],[7,10,7,17,65,67,\"SYMBOL_FUNCTION_CALL\",true,\"read_csv\"],[7,10,7,17,67,74,\"expr\",false,\"read_csv\"],[7,18,7,18,66,74,\"'('\",true,\"(\"],[7,19,7,29,68,70,\"STR_CONST\",true,\"'data2.csv'\"],[7,19,7,29,70,74,\"expr\",false,\"'data2.csv'\"],[7,30,7,30,69,74,\"')'\",true,\")\"],[9,1,9,17,98,0,\"expr\",false,\"m <- mean(data$x)\"],[9,1,9,1,81,83,\"SYMBOL\",true,\"m\"],[9,1,9,1,83,98,\"expr\",false,\"m\"],[9,3,9,4,82,98,\"LEFT_ASSIGN\",true,\"<-\"],[9,6,9,17,96,98,\"expr\",false,\"mean(data$x)\"],[9,6,9,9,84,86,\"SYMBOL_FUNCTION_CALL\",true,\"mean\"],[9,6,9,9,86,96,\"expr\",false,\"mean\"],[9,10,9,10,85,96,\"'('\",true,\"(\"],[9,11,9,16,91,96,\"expr\",false,\"data$x\"],[9,11,9,14,87,89,\"SYMBOL\",true,\"data\"],[9,11,9,14,89,91,\"expr\",false,\"data\"],[9,15,9,15,88,91,\"'$'\",true,\"$\"],[9,16,9,16,90,91,\"SYMBOL\",true,\"x\"],[9,17,9,17,92,96,\"')'\",true,\")\"],[10,1,10,8,110,0,\"expr\",false,\"print(m)\"],[10,1,10,5,101,103,\"SYMBOL_FUNCTION_CALL\",true,\"print\"],[10,1,10,5,103,110,\"expr\",false,\"print\"],[10,6,10,6,102,110,\"'('\",true,\"(\"],[10,7,10,7,104,106,\"SYMBOL\",true,\"m\"],[10,7,10,7,106,110,\"expr\",false,\"m\"],[10,8,10,8,105,110,\"')'\",true,\")\"],[12,1,14,20,158,0,\"expr\",false,\"data %>%\\n\\tggplot(aes(x = x, y = y)) +\\n\\tgeom_point()\"],[12,1,13,33,149,158,\"expr\",false,\"data %>%\\n\\tggplot(aes(x = x, y = y))\"],[12,1,12,4,116,118,\"SYMBOL\",true,\"data\"],[12,1,12,4,118,149,\"expr\",false,\"data\"],[12,6,12,8,117,149,\"SPECIAL\",true,\"%>%\"],[13,9,13,33,147,149,\"expr\",false,\"ggplot(aes(x = x, y = y))\"],[13,9,13,14,120,122,\"SYMBOL_FUNCTION_CALL\",true,\"ggplot\"],[13,9,13,14,122,147,\"expr\",false,\"ggplot\"],[13,15,13,15,121,147,\"'('\",true,\"(\"],[13,16,13,32,142,147,\"expr\",false,\"aes(x = x, y = y)\"],[13,16,13,18,123,125,\"SYMBOL_FUNCTION_CALL\",true,\"aes\"],[13,16,13,18,125,142,\"expr\",false,\"aes\"],[13,19,13,19,124,142,\"'('\",true,\"(\"],[13,20,13,20,126,142,\"SYMBOL_SUB\",true,\"x\"],[13,22,13,22,127,142,\"EQ_SUB\",true,\"=\"],[13,24,13,24,128,130,\"SYMBOL\",true,\"x\"],[13,24,13,24,130,142,\"expr\",false,\"x\"],[13,25,13,25,129,142,\"','\",true,\",\"],[13,27,13,27,134,142,\"SYMBOL_SUB\",true,\"y\"],[13,29,13,29,135,142,\"EQ_SUB\",true,\"=\"],[13,31,13,31,136,138,\"SYMBOL\",true,\"y\"],[13,31,13,31,138,142,\"expr\",false,\"y\"],[13,32,13,32,137,142,\"')'\",true,\")\"],[13,33,13,33,143,147,\"')'\",true,\")\"],[13,35,13,35,148,158,\"'+'\",true,\"+\"],[14,9,14,20,156,158,\"expr\",false,\"geom_point()\"],[14,9,14,18,151,153,\"SYMBOL_FUNCTION_CALL\",true,\"geom_point\"],[14,9,14,18,153,156,\"expr\",false,\"geom_point\"],[14,19,14,19,152,156,\"'('\",true,\"(\"],[14,20,14,20,154,156,\"')'\",true,\")\"],[16,1,16,22,184,0,\"expr\",false,\"plot(data2$x, data2$y)\"],[16,1,16,4,163,165,\"SYMBOL_FUNCTION_CALL\",true,\"plot\"],[16,1,16,4,165,184,\"expr\",false,\"plot\"],[16,5,16,5,164,184,\"'('\",true,\"(\"],[16,6,16,12,170,184,\"expr\",false,\"data2$x\"],[16,6,16,10,166,168,\"SYMBOL\",true,\"data2\"],[16,6,16,10,168,170,\"expr\",false,\"data2\"],[16,11,16,11,167,170,\"'$'\",true,\"$\"],[16,12,16,12,169,170,\"SYMBOL\",true,\"x\"],[16,13,16,13,171,184,\"','\",true,\",\"],[16,15,16,21,179,184,\"expr\",false,\"data2$y\"],[16,15,16,19,175,177,\"SYMBOL\",true,\"data2\"],[16,15,16,19,177,179,\"expr\",false,\"data2\"],[16,20,16,20,176,179,\"'$'\",true,\"$\"],[16,21,16,21,178,179,\"SYMBOL\",true,\"y\"],[16,22,16,22,180,184,\"')'\",true,\")\"],[17,1,17,24,209,0,\"expr\",false,\"points(data2$x, data2$y)\"],[17,1,17,6,188,190,\"SYMBOL_FUNCTION_CALL\",true,\"points\"],[17,1,17,6,190,209,\"expr\",false,\"points\"],[17,7,17,7,189,209,\"'('\",true,\"(\"],[17,8,17,14,195,209,\"expr\",false,\"data2$x\"],[17,8,17,12,191,193,\"SYMBOL\",true,\"data2\"],[17,8,17,12,193,195,\"expr\",false,\"data2\"],[17,13,17,13,192,195,\"'$'\",true,\"$\"],[17,14,17,14,194,195,\"SYMBOL\",true,\"x\"],[17,15,17,15,196,209,\"','\",true,\",\"],[17,17,17,23,204,209,\"expr\",false,\"data2$y\"],[17,17,17,21,200,202,\"SYMBOL\",true,\"data2\"],[17,17,17,21,202,204,\"expr\",false,\"data2\"],[17,22,17,22,201,204,\"'$'\",true,\"$\"],[17,23,17,23,203,204,\"SYMBOL\",true,\"y\"],[17,24,17,24,205,209,\"')'\",true,\")\"],[19,1,19,20,235,0,\"expr\",false,\"print(mean(data2$k))\"],[19,1,19,5,215,217,\"SYMBOL_FUNCTION_CALL\",true,\"print\"],[19,1,19,5,217,235,\"expr\",false,\"print\"],[19,6,19,6,216,235,\"'('\",true,\"(\"],[19,7,19,19,230,235,\"expr\",false,\"mean(data2$k)\"],[19,7,19,10,218,220,\"SYMBOL_FUNCTION_CALL\",true,\"mean\"],[19,7,19,10,220,230,\"expr\",false,\"mean\"],[19,11,19,11,219,230,\"'('\",true,\"(\"],[19,12,19,18,225,230,\"expr\",false,\"data2$k\"],[19,12,19,16,221,223,\"SYMBOL\",true,\"data2\"],[19,12,19,16,223,225,\"expr\",false,\"data2\"],[19,17,19,17,222,225,\"'$'\",true,\"$\"],[19,18,19,18,224,225,\"SYMBOL\",true,\"k\"],[19,19,19,19,226,230,\"')'\",true,\")\"],[19,20,19,20,231,235,\"')'\",true,\")\"]","filePath":"/tmp/tmp-2600608-3Gvwx9GzyVRx-.R"}],".meta":{}},"normalize":{"ast":{"type":"RProject","files":[{"root":{"type":"RExpressionList","children":[{"type":"RFunctionCall","named":true,"location":[1,1,1,7],"lexeme":"library","functionName":{"type":"RSymbol","location":[1,1,1,7],"content":"library","lexeme":"library","info":{"fullRange":[1,1,1,15],"adToks":[],"id":0,"parent":3,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-2600608-3Gvwx9GzyVRx-.R"}},"arguments":[{"type":"RArgument","location":[1,9,1,14],"lexeme":"ggplot","value":{"type":"RSymbol","location":[1,9,1,14],"content":"ggplot","lexeme":"ggplot","info":{"fullRange":[1,9,1,14],"adToks":[],"id":1,"parent":2,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-2600608-3Gvwx9GzyVRx-.R"}},"info":{"fullRange":[1,9,1,14],"adToks":[],"id":2,"parent":3,"nest":0,"file":"/tmp/tmp-2600608-3Gvwx9GzyVRx-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[1,1,1,15],"adToks":[],"id":3,"parent":90,"nest":0,"file":"/tmp/tmp-2600608-3Gvwx9GzyVRx-.R","index":0,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[2,1,2,7],"lexeme":"library","functionName":{"type":"RSymbol","location":[2,1,2,7],"content":"library","lexeme":"library","info":{"fullRange":[2,1,2,14],"adToks":[],"id":4,"parent":7,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-2600608-3Gvwx9GzyVRx-.R"}},"arguments":[{"type":"RArgument","location":[2,9,2,13],"lexeme":"dplyr","value":{"type":"RSymbol","location":[2,9,2,13],"content":"dplyr","lexeme":"dplyr","info":{"fullRange":[2,9,2,13],"adToks":[],"id":5,"parent":6,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-2600608-3Gvwx9GzyVRx-.R"}},"info":{"fullRange":[2,9,2,13],"adToks":[],"id":6,"parent":7,"nest":0,"file":"/tmp/tmp-2600608-3Gvwx9GzyVRx-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[2,1,2,14],"adToks":[],"id":7,"parent":90,"nest":0,"file":"/tmp/tmp-2600608-3Gvwx9GzyVRx-.R","index":1,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[3,1,3,7],"lexeme":"library","functionName":{"type":"RSymbol","location":[3,1,3,7],"content":"library","lexeme":"library","info":{"fullRange":[3,1,3,14],"adToks":[],"id":8,"parent":11,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-2600608-3Gvwx9GzyVRx-.R"}},"arguments":[{"type":"RArgument","location":[3,9,3,13],"lexeme":"readr","value":{"type":"RSymbol","location":[3,9,3,13],"content":"readr","lexeme":"readr","info":{"fullRange":[3,9,3,13],"adToks":[],"id":9,"parent":10,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-2600608-3Gvwx9GzyVRx-.R"}},"info":{"fullRange":[3,9,3,13],"adToks":[],"id":10,"parent":11,"nest":0,"file":"/tmp/tmp-2600608-3Gvwx9GzyVRx-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[3,1,3,14],"adToks":[],"id":11,"parent":90,"nest":0,"file":"/tmp/tmp-2600608-3Gvwx9GzyVRx-.R","index":2,"role":"el-c"}},{"type":"RBinaryOp","location":[6,6,6,7],"lhs":{"type":"RSymbol","location":[6,1,6,4],"content":"data","lexeme":"data","info":{"fullRange":[6,1,6,4],"adToks":[],"id":12,"parent":17,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-2600608-3Gvwx9GzyVRx-.R"}},"rhs":{"type":"RFunctionCall","named":true,"location":[6,9,6,16],"lexeme":"read_csv","functionName":{"type":"RSymbol","location":[6,9,6,16],"content":"read_csv","lexeme":"read_csv","info":{"fullRange":[6,9,6,28],"adToks":[],"id":13,"parent":16,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-2600608-3Gvwx9GzyVRx-.R"}},"arguments":[{"type":"RArgument","location":[6,18,6,27],"lexeme":"'data.csv'","value":{"type":"RString","location":[6,18,6,27],"content":{"str":"data.csv","quotes":"'"},"lexeme":"'data.csv'","info":{"fullRange":[6,18,6,27],"adToks":[],"id":14,"parent":15,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-2600608-3Gvwx9GzyVRx-.R"}},"info":{"fullRange":[6,18,6,27],"adToks":[],"id":15,"parent":16,"nest":0,"file":"/tmp/tmp-2600608-3Gvwx9GzyVRx-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[6,9,6,28],"adToks":[],"id":16,"parent":17,"nest":0,"file":"/tmp/tmp-2600608-3Gvwx9GzyVRx-.R","index":1,"role":"bin-r"}},"operator":"<-","lexeme":"<-","info":{"fullRange":[6,1,6,28],"adToks":[{"type":"RComment","location":[5,1,5,25],"lexeme":"# read data with read_csv","info":{"fullRange":[6,1,6,28],"adToks":[]}}],"id":17,"parent":90,"nest":0,"file":"/tmp/tmp-2600608-3Gvwx9GzyVRx-.R","index":3,"role":"el-c"}},{"type":"RBinaryOp","location":[7,7,7,8],"lhs":{"type":"RSymbol","location":[7,1,7,5],"content":"data2","lexeme":"data2","info":{"fullRange":[7,1,7,5],"adToks":[],"id":18,"parent":23,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-2600608-3Gvwx9GzyVRx-.R"}},"rhs":{"type":"RFunctionCall","named":true,"location":[7,10,7,17],"lexeme":"read_csv","functionName":{"type":"RSymbol","location":[7,10,7,17],"content":"read_csv","lexeme":"read_csv","info":{"fullRange":[7,10,7,30],"adToks":[],"id":19,"parent":22,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-2600608-3Gvwx9GzyVRx-.R"}},"arguments":[{"type":"RArgument","location":[7,19,7,29],"lexeme":"'data2.csv'","value":{"type":"RString","location":[7,19,7,29],"content":{"str":"data2.csv","quotes":"'"},"lexeme":"'data2.csv'","info":{"fullRange":[7,19,7,29],"adToks":[],"id":20,"parent":21,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-2600608-3Gvwx9GzyVRx-.R"}},"info":{"fullRange":[7,19,7,29],"adToks":[],"id":21,"parent":22,"nest":0,"file":"/tmp/tmp-2600608-3Gvwx9GzyVRx-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[7,10,7,30],"adToks":[],"id":22,"parent":23,"nest":0,"file":"/tmp/tmp-2600608-3Gvwx9GzyVRx-.R","index":1,"role":"bin-r"}},"operator":"<-","lexeme":"<-","info":{"fullRange":[7,1,7,30],"adToks":[],"id":23,"parent":90,"nest":0,"file":"/tmp/tmp-2600608-3Gvwx9GzyVRx-.R","index":4,"role":"el-c"}},{"type":"RBinaryOp","location":[9,3,9,4],"lhs":{"type":"RSymbol","location":[9,1,9,1],"content":"m","lexeme":"m","info":{"fullRange":[9,1,9,1],"adToks":[],"id":24,"parent":32,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-2600608-3Gvwx9GzyVRx-.R"}},"rhs":{"type":"RFunctionCall","named":true,"location":[9,6,9,9],"lexeme":"mean","functionName":{"type":"RSymbol","location":[9,6,9,9],"content":"mean","lexeme":"mean","info":{"fullRange":[9,6,9,17],"adToks":[],"id":25,"parent":31,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-2600608-3Gvwx9GzyVRx-.R"}},"arguments":[{"type":"RArgument","location":[9,11,9,16],"lexeme":"data$x","value":{"type":"RAccess","location":[9,15,9,15],"lexeme":"$","accessed":{"type":"RSymbol","location":[9,11,9,14],"content":"data","lexeme":"data","info":{"fullRange":[9,11,9,14],"adToks":[],"id":26,"parent":29,"role":"acc","index":0,"nest":0,"file":"/tmp/tmp-2600608-3Gvwx9GzyVRx-.R"}},"operator":"$","access":[{"type":"RArgument","location":[9,16,9,16],"lexeme":"x","value":{"type":"RSymbol","location":[9,16,9,16],"content":"x","lexeme":"x","info":{"fullRange":[9,16,9,16],"adToks":[],"id":27,"parent":28,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-2600608-3Gvwx9GzyVRx-.R"}},"info":{"fullRange":[9,16,9,16],"adToks":[],"id":28,"parent":29,"nest":0,"file":"/tmp/tmp-2600608-3Gvwx9GzyVRx-.R","index":1,"role":"idx-acc"}}],"info":{"fullRange":[9,11,9,16],"adToks":[],"id":29,"parent":30,"nest":0,"file":"/tmp/tmp-2600608-3Gvwx9GzyVRx-.R","index":0,"role":"arg-v"}},"info":{"fullRange":[9,11,9,16],"adToks":[],"id":30,"parent":31,"nest":0,"file":"/tmp/tmp-2600608-3Gvwx9GzyVRx-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[9,6,9,17],"adToks":[],"id":31,"parent":32,"nest":0,"file":"/tmp/tmp-2600608-3Gvwx9GzyVRx-.R","index":1,"role":"bin-r"}},"operator":"<-","lexeme":"<-","info":{"fullRange":[9,1,9,17],"adToks":[],"id":32,"parent":90,"nest":0,"file":"/tmp/tmp-2600608-3Gvwx9GzyVRx-.R","index":5,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[10,1,10,5],"lexeme":"print","functionName":{"type":"RSymbol","location":[10,1,10,5],"content":"print","lexeme":"print","info":{"fullRange":[10,1,10,8],"adToks":[],"id":33,"parent":36,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-2600608-3Gvwx9GzyVRx-.R"}},"arguments":[{"type":"RArgument","location":[10,7,10,7],"lexeme":"m","value":{"type":"RSymbol","location":[10,7,10,7],"content":"m","lexeme":"m","info":{"fullRange":[10,7,10,7],"adToks":[],"id":34,"parent":35,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-2600608-3Gvwx9GzyVRx-.R"}},"info":{"fullRange":[10,7,10,7],"adToks":[],"id":35,"parent":36,"nest":0,"file":"/tmp/tmp-2600608-3Gvwx9GzyVRx-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[10,1,10,8],"adToks":[],"id":36,"parent":90,"nest":0,"file":"/tmp/tmp-2600608-3Gvwx9GzyVRx-.R","index":6,"role":"el-c"}},{"type":"RBinaryOp","location":[13,35,13,35],"lhs":{"type":"RFunctionCall","named":true,"infixSpecial":true,"lexeme":"data %>%\n\tggplot(aes(x = x, y = y))","location":[12,6,12,8],"functionName":{"type":"RSymbol","location":[12,6,12,8],"lexeme":"%>%","content":"%>%","info":{"id":37,"parent":52,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-2600608-3Gvwx9GzyVRx-.R"}},"arguments":[{"type":"RArgument","location":[12,1,12,4],"value":{"type":"RSymbol","location":[12,1,12,4],"content":"data","lexeme":"data","info":{"fullRange":[12,1,12,4],"adToks":[],"id":38,"parent":39,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-2600608-3Gvwx9GzyVRx-.R"}},"lexeme":"data","info":{"id":39,"parent":52,"nest":0,"file":"/tmp/tmp-2600608-3Gvwx9GzyVRx-.R","index":1,"role":"call-arg"}},{"type":"RArgument","location":[13,9,13,14],"value":{"type":"RFunctionCall","named":true,"location":[13,9,13,14],"lexeme":"ggplot","functionName":{"type":"RSymbol","location":[13,9,13,14],"content":"ggplot","lexeme":"ggplot","info":{"fullRange":[13,9,13,33],"adToks":[],"id":40,"parent":50,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-2600608-3Gvwx9GzyVRx-.R"}},"arguments":[{"type":"RArgument","location":[13,16,13,32],"lexeme":"aes(x = x, y = y)","value":{"type":"RFunctionCall","named":true,"location":[13,16,13,18],"lexeme":"aes","functionName":{"type":"RSymbol","location":[13,16,13,18],"content":"aes","lexeme":"aes","info":{"fullRange":[13,16,13,32],"adToks":[],"id":41,"parent":48,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-2600608-3Gvwx9GzyVRx-.R"}},"arguments":[{"type":"RArgument","location":[13,20,13,20],"lexeme":"x","name":{"type":"RSymbol","location":[13,20,13,20],"content":"x","lexeme":"x","info":{"fullRange":[13,20,13,20],"adToks":[],"id":42,"parent":44,"role":"arg-n","index":0,"nest":0,"file":"/tmp/tmp-2600608-3Gvwx9GzyVRx-.R"}},"value":{"type":"RSymbol","location":[13,24,13,24],"content":"x","lexeme":"x","info":{"fullRange":[13,24,13,24],"adToks":[],"id":43,"parent":44,"role":"arg-v","index":1,"nest":0,"file":"/tmp/tmp-2600608-3Gvwx9GzyVRx-.R"}},"info":{"fullRange":[13,20,13,20],"adToks":[],"id":44,"parent":48,"nest":0,"file":"/tmp/tmp-2600608-3Gvwx9GzyVRx-.R","index":1,"role":"call-arg"}},{"type":"RArgument","location":[13,27,13,27],"lexeme":"y","name":{"type":"RSymbol","location":[13,27,13,27],"content":"y","lexeme":"y","info":{"fullRange":[13,27,13,27],"adToks":[],"id":45,"parent":47,"role":"arg-n","index":0,"nest":0,"file":"/tmp/tmp-2600608-3Gvwx9GzyVRx-.R"}},"value":{"type":"RSymbol","location":[13,31,13,31],"content":"y","lexeme":"y","info":{"fullRange":[13,31,13,31],"adToks":[],"id":46,"parent":47,"role":"arg-v","index":1,"nest":0,"file":"/tmp/tmp-2600608-3Gvwx9GzyVRx-.R"}},"info":{"fullRange":[13,27,13,27],"adToks":[],"id":47,"parent":48,"nest":0,"file":"/tmp/tmp-2600608-3Gvwx9GzyVRx-.R","index":2,"role":"call-arg"}}],"info":{"fullRange":[13,16,13,32],"adToks":[],"id":48,"parent":49,"nest":0,"file":"/tmp/tmp-2600608-3Gvwx9GzyVRx-.R","index":0,"role":"arg-v"}},"info":{"fullRange":[13,16,13,32],"adToks":[],"id":49,"parent":50,"nest":0,"file":"/tmp/tmp-2600608-3Gvwx9GzyVRx-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[13,9,13,33],"adToks":[],"id":50,"parent":51,"nest":0,"file":"/tmp/tmp-2600608-3Gvwx9GzyVRx-.R","index":0,"role":"arg-v"}},"lexeme":"ggplot","info":{"id":51,"parent":52,"nest":0,"file":"/tmp/tmp-2600608-3Gvwx9GzyVRx-.R","index":2,"role":"call-arg"}}],"info":{"adToks":[],"id":52,"parent":55,"nest":0,"file":"/tmp/tmp-2600608-3Gvwx9GzyVRx-.R","role":"bin-l"}},"rhs":{"type":"RFunctionCall","named":true,"location":[14,9,14,18],"lexeme":"geom_point","functionName":{"type":"RSymbol","location":[14,9,14,18],"content":"geom_point","lexeme":"geom_point","info":{"fullRange":[14,9,14,20],"adToks":[],"id":53,"parent":54,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-2600608-3Gvwx9GzyVRx-.R"}},"arguments":[],"info":{"fullRange":[14,9,14,20],"adToks":[],"id":54,"parent":55,"nest":0,"file":"/tmp/tmp-2600608-3Gvwx9GzyVRx-.R","index":1,"role":"bin-r"}},"operator":"+","lexeme":"+","info":{"fullRange":[12,1,14,20],"adToks":[],"id":55,"parent":90,"nest":0,"file":"/tmp/tmp-2600608-3Gvwx9GzyVRx-.R","index":7,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[16,1,16,4],"lexeme":"plot","functionName":{"type":"RSymbol","location":[16,1,16,4],"content":"plot","lexeme":"plot","info":{"fullRange":[16,1,16,22],"adToks":[],"id":56,"parent":67,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-2600608-3Gvwx9GzyVRx-.R"}},"arguments":[{"type":"RArgument","location":[16,6,16,12],"lexeme":"data2$x","value":{"type":"RAccess","location":[16,11,16,11],"lexeme":"$","accessed":{"t
... [1030230 more characters cut, run the example to see the whole response]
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
                    - **includeCallees** [optional] _If set (and slicing backward), continue the slice past a function-definition boundary, also including the definition's binding and call sites._ (boolean)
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
                            Only allows: 'deprecated-functions', 'file-path-validity', 'seeded-randomness', 'absolute-file-paths', 'unused-definitions', 'naming-convention', 'network-functions', 'dataframe-access-validation', 'dead-code', 'useless-loop', 'problematic-inputs', 'stop-call', 'roxygen-arguments', 'software-has-license', 'software-has-tests', 'no-leaked-credentials', 'undefined-symbol', 'unused-import', 'syntactically-valid', 'unclosed-connection', 'overwritten-file', 'unescaped-arguments', 'namespace-access', 'class-string-comparison', 'description-metadata', 'documentation-mismatch', 'non-ascii-code', 'true-false-abbreviation', 'bogus-return', 'package-hooks', 'global-environment-modification', 'namespace-tampering', 's3-method-consistency', 'foreign-function-calls', 'dependency-declaration', 'call-arguments', 'package-structure', 'compiled-code', 'package-metafiles', 'rd-files', 'package-data', 'package-runtime', 'secret-exfiltration', 'process-state-in-session', 'code-clones', 'call-contracts', 'interactive-functions', 'autoload-files', 'notebook-cell-order', 'project-entry-point'
                        - (object)
                            - **name** [required] (string)
                                Only allows: 'deprecated-functions', 'file-path-validity', 'seeded-randomness', 'absolute-file-paths', 'unused-definitions', 'naming-convention', 'network-functions', 'dataframe-access-validation', 'dead-code', 'useless-loop', 'problematic-inputs', 'stop-call', 'roxygen-arguments', 'software-has-license', 'software-has-tests', 'no-leaked-credentials', 'undefined-symbol', 'unused-import', 'syntactically-valid', 'unclosed-connection', 'overwritten-file', 'unescaped-arguments', 'namespace-access', 'class-string-comparison', 'description-metadata', 'documentation-mismatch', 'non-ascii-code', 'true-false-abbreviation', 'bogus-return', 'package-hooks', 'global-environment-modification', 'namespace-tampering', 's3-method-consistency', 'foreign-function-calls', 'dependency-declaration', 'call-arguments', 'package-structure', 'compiled-code', 'package-metafiles', 'rd-files', 'package-data', 'package-runtime', 'secret-exfiltration', 'process-state-in-session', 'code-clones', 'call-contracts', 'interactive-functions', 'autoload-files', 'notebook-cell-order', 'project-entry-point'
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
                    - **includeCallees** [optional] _If set (and slicing backward), continue the slice past a function-definition boundary, also including the definition's binding and call sites._ (boolean)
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
