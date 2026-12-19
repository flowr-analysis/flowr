_<span title="an overview of flowR's interface">Generated</span> from '[wiki-interface.ts](https://github.com/flowr-analysis/flowr/tree/main/src/documentation/wiki-interface.ts "src/documentation/wiki-interface.ts")' on 2026-12-19, 09:20:55 UTC (v2.17.23, R v4.6.2), do not edit directly._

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
Query: absint (5 ms)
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
Query: linter (8 ms)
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
(`defaultPlugins.*.1`, `repl.plugins.*.1`, `engines.*.wasmPath`, `engines.*.treeSitterWasmPath`, `engines.*.rPath`, `solver.sigdb.additionalPaths`, `solver.sigdb.downloadRepo`, `solver.sigdb.autoSync`, `solver.sigdb.installedLibrary.paths`, `solver.sigdb.onDemand.enabled`, `solver.sigdb.onDemand.repositories`, `solver.sigdb.onDemand.cranMirror`, `solver.sigdb.onDemand.bioconductorMirror`, `solver.sigdb.onDemand.cacheDir`, `solver.instrument.dataflowExtractors`),
unless you pass <span title="Description (Command Line Argument): Keep the security-sensitive options (e.g., the R executable) of the flowr.json found in the working directory or a parent. Only use this for projects you trust.">`--trust-config`</span>.
To analyze code you do not trust, use the secure mode (<span title="Description (Command Line Argument): Run in secure mode for analyzing untrusted code: flowR does not start R (or any other process), does not access the network, does not search for project configs, and ignores security-sensitive options in every config. Cannot be disabled once enabled. Can also be enabled with the environment variable {italic FLOWR_SECURE_MODE=1}.">`--secure`</span>, see the [security policy](https://github.com/flowr-analysis/flowr/blob/main/.github/SECURITY.md)).
To inspect the current configuration, you can run flowr with the <span title="Description (Command Line Argument): Run with verbose logging (will be passed to the corresponding script)">`--verbose`</span> flag, or use the `config` [Query](https://github.com/flowr-analysis/flowr/wiki/Query-API).
Within the REPL this works by running the following:

```shell
:query @config
```

To work with the <a href="https://github.com/flowr-analysis/flowr/tree/main/src/config.ts#L166"><code>FlowrConfig</code></a> you can use the provided helper objects alongside its methods like
<a href="https://github.com/flowr-analysis/flowr/tree/main/src/config.ts#L1053"><code><span title="Creates a new flowr config that has the updated values.">FlowrConfig::<b>amend</b></span></code></a>.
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

Every message has to be given in a single line (i.e., without a newline in-between) and end with a newline character. Nevertheless, we will pretty-print example given in the following segments for the ease of reading.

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
{"type":"response-file-analysis","format":"json","id":"1","results":{"parse":{"files":[{"parsed":"[1,1,1,6,7,0,\"expr\",false,\"x <- 1\"],[1,1,1,1,1,3,\"SYMBOL\",true,\"x\"],[1,1,1,1,3,7,\"expr\",false,\"x\"],[1,3,1,4,2,7,\"LEFT_ASSIGN\",true,\"<-\"],[1,6,1,6,4,5,\"NUM_CONST\",true,\"1\"],[1,6,1,6,5,7,\"expr\",false,\"1\"],[2,1,2,5,16,0,\"expr\",false,\"x + 1\"],[2,1,2,1,10,12,\"SYMBOL\",true,\"x\"],[2,1,2,1,12,16,\"expr\",false,\"x\"],[2,3,2,3,11,16,\"'+'\",true,\"+\"],[2,5,2,5,13,14,\"NUM_CONST\",true,\"1\"],[2,5,2,5,14,16,\"expr\",false,\"1\"]","filePath":"/tmp/tmp-485816-tn6BJHrR1wUL-.R"}],".meta":{}},"normalize":{"ast":{"type":"RProject","files":[{"root":{"type":"RExpressionList","children":[{"type":"RBinaryOp","location":[1,3,1,4],"lhs":{"type":"RSymbol","location":[1,1,1,1],"content":"x","lexeme":"x","info":{"fullRange":[1,1,1,1],"adToks":[],"id":0,"parent":2,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-485816-tn6BJHrR1wUL-.R"}},"rhs":{"location":[1,6,1,6],"lexeme":"1","info":{"fullRange":[1,6,1,6],"adToks":[],"id":1,"parent":2,"role":"bin-r","index":1,"nest":0,"file":"/tmp/tmp-485816-tn6BJHrR1wUL-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,1,1,6],"adToks":[],"id":2,"parent":6,"nest":0,"file":"/tmp/tmp-485816-tn6BJHrR1wUL-.R","index":0,"role":"el-c"}},{"type":"RBinaryOp","location":[2,3,2,3],"lhs":{"type":"RSymbol","location":[2,1,2,1],"content":"x","lexeme":"x","info":{"fullRange":[2,1,2,1],"adToks":[],"id":3,"parent":5,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-485816-tn6BJHrR1wUL-.R"}},"rhs":{"location":[2,5,2,5],"lexeme":"1","info":{"fullRange":[2,5,2,5],"adToks":[],"id":4,"parent":5,"role":"bin-r","index":1,"nest":0,"file":"/tmp/tmp-485816-tn6BJHrR1wUL-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"operator":"+","lexeme":"+","info":{"fullRange":[2,1,2,5],"adToks":[],"id":5,"parent":6,"nest":0,"file":"/tmp/tmp-485816-tn6BJHrR1wUL-.R","index":1,"role":"el-c"}}],"info":{"adToks":[],"id":6,"nest":0,"file":"/tmp/tmp-485816-tn6BJHrR1wUL-.R","role":"root","index":0}},"filePath":"/tmp/tmp-485816-tn6BJHrR1wUL-.R"}],"info":{"id":7}},".meta":{}},"dataflow":{"unknownReferences":[],"in":[{"nodeId":2,"name":"<-","type":2},{"nodeId":5,"name":"+","type":2}],"out":[{"nodeId":0,"name":"x","type":4,"definedAt":2,"value":[1]}],"environment":{"level":0,"current":{"id":25,"parent":"<BuiltInEnvironment>","memory":[["x",[{"nodeId":0,"name":"x","type":4,"definedAt":2,"value":[1]}]],["#sink:output",[{"nodeId":5,"name":"#sink:output","type":4,"definedAt":5,"cds":[]}]]],"globalEnv":true}},"graph":{"rootVertices":[1,0,2,3,4,5],"vertexInformation":[[1,{"tag":"value","id":1}],[0,{"tag":"vdef","id":0,"source":[1]}],[2,{"tag":"fcall","id":2,"name":"<-","onlyBuiltin":true,"args":[{"nodeId":0,"type":32},{"nodeId":1,"type":32}],"origin":["builtin:assign"]}],[3,{"tag":"use","id":3}],[4,{"tag":"value","id":4}],[5,{"tag":"fcall","id":5,"name":"+","onlyBuiltin":true,"args":[{"nodeId":3,"type":32},{"nodeId":4,"type":32}],"origin":["builtin:d"]}]],"edgeInformation":[[2,[[1,{"types":65}],[0,{"types":72}],["built-in:<-",{"types":5}],[3,{"types":4096}]]],[1,[[0,{"types":4096}]]],[0,[[2,{"types":4098}],[1,{"types":2}]]],[5,[[3,{"types":65}],[4,{"types":65}],["built-in:+",{"types":5}]]],[3,[[0,{"types":1}],[4,{"types":4096}]]],[4,[[5,{"types":4096}]]]],"_unknownSideEffects":[],"_ambientAccess":[[5,{"reads":["#options","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}]]},"entryPoint":2,"cfgEntry":1,"exitPoints":[{"type":0,"nodeId":5}],"hooks":[],".meta":{}}}}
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
{"type":"response-file-analysis","format":"json","id":"1","cfg":{"graph":{"roots":[0,1,2,6,5,7,8,12,11,13,14,15,16,17,18,19,23,25,27,29,30,31],"vtxInfos":[[0,[2,0]],[1,[2,1]],[2,[2,2]],[6,[2,6]],[5,[2,5]],[7,[1,7]],[8,[2,8]],[12,[2,12]],[11,[2,11]],[13,[1,13]],[14,[2,14]],[15,[1,15]],[16,[2,16]],[17,[2,17]],[18,[2,18]],[19,[2,19]],[23,[2,23]],[25,[1,25]],[27,[2,27]],[29,[1,29]],[30,[2,30]],[31,[1,31]]],"bbChildren":[],"edgeInfos":[[2,[[6,{"id":15,"when":true}],[12,{"id":15,"when":false}]]],[0,[[1,0]]],[1,[[2,0]]],[7,[[8,0]]],[6,[[5,0]]],[5,[[7,0]]],[8,[[15,0]]],[15,[[17,0]]],[13,[[14,0]]],[12,[[11,0]]],[11,[[13,0]]],[14,[[15,0]]],[19,[[16,0]]],[18,[[19,0]]],[17,[[18,0]]],[25,[[27,0]]],[23,[[25,0]]],[29,[[30,0]]],[27,[[29,0]]],[30,[[16,0]]],[16,[[23,{"id":31,"when":true}],[31,{"id":31,"when":false}]]]],"mayHaveBasicBlocks":false},"entryPoints":[0],"exitPoints":[31],"returns":[],"breaks":[],"nexts":[]},"results":{"parse":{"files":[{"parsed":"[1,1,1,42,38,0,\"expr\",false,\"if(unknown > 0) { x <- 2 } else { x <- 5 }\"],[1,1,1,2,1,38,\"IF\",true,\"if\"],[1,3,1,3,2,38,\"'('\",true,\"(\"],[1,4,1,14,9,38,\"expr\",false,\"unknown > 0\"],[1,4,1,10,3,5,\"SYMBOL\",true,\"unknown\"],[1,4,1,10,5,9,\"expr\",false,\"unknown\"],[1,12,1,12,4,9,\"GT\",true,\">\"],[1,14,1,14,6,7,\"NUM_CONST\",true,\"0\"],[1,14,1,14,7,9,\"expr\",false,\"0\"],[1,15,1,15,8,38,\"')'\",true,\")\"],[1,17,1,26,22,38,\"expr\",false,\"{ x <- 2 }\"],[1,17,1,17,12,22,\"'{'\",true,\"{\"],[1,19,1,24,19,22,\"expr\",false,\"x <- 2\"],[1,19,1,19,13,15,\"SYMBOL\",true,\"x\"],[1,19,1,19,15,19,\"expr\",false,\"x\"],[1,21,1,22,14,19,\"LEFT_ASSIGN\",true,\"<-\"],[1,24,1,24,16,17,\"NUM_CONST\",true,\"2\"],[1,24,1,24,17,19,\"expr\",false,\"2\"],[1,26,1,26,18,22,\"'}'\",true,\"}\"],[1,28,1,31,23,38,\"ELSE\",true,\"else\"],[1,33,1,42,35,38,\"expr\",false,\"{ x <- 5 }\"],[1,33,1,33,25,35,\"'{'\",true,\"{\"],[1,35,1,40,32,35,\"expr\",false,\"x <- 5\"],[1,35,1,35,26,28,\"SYMBOL\",true,\"x\"],[1,35,1,35,28,32,\"expr\",false,\"x\"],[1,37,1,38,27,32,\"LEFT_ASSIGN\",true,\"<-\"],[1,40,1,40,29,30,\"NUM_CONST\",true,\"5\"],[1,40,1,40,30,32,\"expr\",false,\"5\"],[1,42,1,42,31,35,\"'}'\",true,\"}\"],[2,1,2,36,84,0,\"expr\",false,\"for(i in 1:x) { print(x); print(i) }\"],[2,1,2,3,41,84,\"FOR\",true,\"for\"],[2,4,2,13,53,84,\"forcond\",false,\"(i in 1:x)\"],[2,4,2,4,42,53,\"'('\",true,\"(\"],[2,5,2,5,43,53,\"SYMBOL\",true,\"i\"],[2,7,2,8,44,53,\"IN\",true,\"in\"],[2,10,2,12,51,53,\"expr\",false,\"1:x\"],[2,10,2,10,45,46,\"NUM_CONST\",true,\"1\"],[2,10,2,10,46,51,\"expr\",false,\"1\"],[2,11,2,11,47,51,\"':'\",true,\":\"],[2,12,2,12,48,50,\"SYMBOL\",true,\"x\"],[2,12,2,12,50,51,\"expr\",false,\"x\"],[2,13,2,13,49,53,\"')'\",true,\")\"],[2,15,2,36,81,84,\"expr\",false,\"{ print(x); print(i) }\"],[2,15,2,15,54,81,\"'{'\",true,\"{\"],[2,17,2,24,64,81,\"expr\",false,\"print(x)\"],[2,17,2,21,55,57,\"SYMBOL_FUNCTION_CALL\",true,\"print\"],[2,17,2,21,57,64,\"expr\",false,\"print\"],[2,22,2,22,56,64,\"'('\",true,\"(\"],[2,23,2,23,58,60,\"SYMBOL\",true,\"x\"],[2,23,2,23,60,64,\"expr\",false,\"x\"],[2,24,2,24,59,64,\"')'\",true,\")\"],[2,25,2,25,65,81,\"';'\",true,\";\"],[2,27,2,34,77,81,\"expr\",false,\"print(i)\"],[2,27,2,31,68,70,\"SYMBOL_FUNCTION_CALL\",true,\"print\"],[2,27,2,31,70,77,\"expr\",false,\"print\"],[2,32,2,32,69,77,\"'('\",true,\"(\"],[2,33,2,33,71,73,\"SYMBOL\",true,\"i\"],[2,33,2,33,73,77,\"expr\",false,\"i\"],[2,34,2,34,72,77,\"')'\",true,\")\"],[2,36,2,36,78,81,\"'}'\",true,\"}\"]","filePath":"/tmp/tmp-485816-3Qn5L8dzK5Yv-.R"}],".meta":{}},"normalize":{"ast":{"type":"RProject","files":[{"root":{"type":"RExpressionList","children":[{"type":"RIfThenElse","condition":{"type":"RBinaryOp","location":[1,12,1,12],"lhs":{"type":"RSymbol","location":[1,4,1,10],"content":"unknown","lexeme":"unknown","info":{"fullRange":[1,4,1,10],"adToks":[],"id":0,"parent":2,"role":"bin-l","index":0,"nest":1,"file":"/tmp/tmp-485816-3Qn5L8dzK5Yv-.R"}},"rhs":{"location":[1,14,1,14],"lexeme":"0","info":{"fullRange":[1,14,1,14],"adToks":[],"id":1,"parent":2,"role":"bin-r","index":1,"nest":1,"file":"/tmp/tmp-485816-3Qn5L8dzK5Yv-.R"},"type":"RNumber","content":{"num":0,"complexNumber":false,"markedAsInt":false}},"operator":">","lexeme":">","info":{"fullRange":[1,4,1,14],"adToks":[],"id":2,"parent":15,"nest":1,"file":"/tmp/tmp-485816-3Qn5L8dzK5Yv-.R","role":"if-c"}},"then":{"type":"RExpressionList","children":[{"type":"RBinaryOp","location":[1,21,1,22],"lhs":{"type":"RSymbol","location":[1,19,1,19],"content":"x","lexeme":"x","info":{"fullRange":[1,19,1,19],"adToks":[],"id":5,"parent":7,"role":"bin-l","index":0,"nest":1,"file":"/tmp/tmp-485816-3Qn5L8dzK5Yv-.R"}},"rhs":{"location":[1,24,1,24],"lexeme":"2","info":{"fullRange":[1,24,1,24],"adToks":[],"id":6,"parent":7,"role":"bin-r","index":1,"nest":1,"file":"/tmp/tmp-485816-3Qn5L8dzK5Yv-.R"},"type":"RNumber","content":{"num":2,"complexNumber":false,"markedAsInt":false}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,19,1,24],"adToks":[],"id":7,"parent":8,"nest":1,"file":"/tmp/tmp-485816-3Qn5L8dzK5Yv-.R","index":0,"role":"el-c"}}],"grouping":[{"type":"RSymbol","location":[1,17,1,17],"content":"{","lexeme":"{","info":{"fullRange":[1,17,1,26],"adToks":[],"id":3,"parent":8,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-485816-3Qn5L8dzK5Yv-.R"}},{"type":"RSymbol","location":[1,26,1,26],"content":"}","lexeme":"}","info":{"fullRange":[1,17,1,26],"adToks":[],"id":4,"parent":8,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-485816-3Qn5L8dzK5Yv-.R"}}],"info":{"adToks":[],"id":8,"parent":15,"nest":1,"file":"/tmp/tmp-485816-3Qn5L8dzK5Yv-.R","index":1,"role":"if-then"}},"location":[1,1,1,2],"lexeme":"if","info":{"fullRange":[1,1,1,42],"adToks":[],"id":15,"parent":32,"nest":1,"file":"/tmp/tmp-485816-3Qn5L8dzK5Yv-.R","index":0,"role":"el-c"},"otherwise":{"type":"RExpressionList","children":[{"type":"RBinaryOp","location":[1,37,1,38],"lhs":{"type":"RSymbol","location":[1,35,1,35],"content":"x","lexeme":"x","info":{"fullRange":[1,35,1,35],"adToks":[],"id":11,"parent":13,"role":"bin-l","index":0,"nest":1,"file":"/tmp/tmp-485816-3Qn5L8dzK5Yv-.R"}},"rhs":{"location":[1,40,1,40],"lexeme":"5","info":{"fullRange":[1,40,1,40],"adToks":[],"id":12,"parent":13,"role":"bin-r","index":1,"nest":1,"file":"/tmp/tmp-485816-3Qn5L8dzK5Yv-.R"},"type":"RNumber","content":{"num":5,"complexNumber":false,"markedAsInt":false}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,35,1,40],"adToks":[],"id":13,"parent":14,"nest":1,"file":"/tmp/tmp-485816-3Qn5L8dzK5Yv-.R","index":0,"role":"el-c"}}],"grouping":[{"type":"RSymbol","location":[1,33,1,33],"content":"{","lexeme":"{","info":{"fullRange":[1,33,1,42],"adToks":[],"id":9,"parent":14,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-485816-3Qn5L8dzK5Yv-.R"}},{"type":"RSymbol","location":[1,42,1,42],"content":"}","lexeme":"}","info":{"fullRange":[1,33,1,42],"adToks":[],"id":10,"parent":14,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-485816-3Qn5L8dzK5Yv-.R"}}],"info":{"adToks":[],"id":14,"parent":15,"nest":1,"file":"/tmp/tmp-485816-3Qn5L8dzK5Yv-.R","index":2,"role":"if-other"}}},{"type":"RForLoop","variable":{"type":"RSymbol","location":[2,5,2,5],"content":"i","lexeme":"i","info":{"adToks":[],"id":16,"parent":31,"role":"for-var","index":0,"nest":1,"file":"/tmp/tmp-485816-3Qn5L8dzK5Yv-.R"}},"vector":{"type":"RBinaryOp","location":[2,11,2,11],"lhs":{"location":[2,10,2,10],"lexeme":"1","info":{"fullRange":[2,10,2,10],"adToks":[],"id":17,"parent":19,"role":"bin-l","index":0,"nest":1,"file":"/tmp/tmp-485816-3Qn5L8dzK5Yv-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"rhs":{"type":"RSymbol","location":[2,12,2,12],"content":"x","lexeme":"x","info":{"fullRange":[2,12,2,12],"adToks":[],"id":18,"parent":19,"role":"bin-r","index":1,"nest":1,"file":"/tmp/tmp-485816-3Qn5L8dzK5Yv-.R"}},"operator":":","lexeme":":","info":{"fullRange":[2,10,2,12],"adToks":[],"id":19,"parent":31,"nest":1,"file":"/tmp/tmp-485816-3Qn5L8dzK5Yv-.R","index":1,"role":"for-vec"}},"body":{"type":"RExpressionList","children":[{"type":"RFunctionCall","named":true,"location":[2,17,2,21],"lexeme":"print","functionName":{"type":"RSymbol","location":[2,17,2,21],"content":"print","lexeme":"print","info":{"fullRange":[2,17,2,24],"adToks":[],"id":22,"parent":25,"role":"call-name","index":0,"nest":1,"file":"/tmp/tmp-485816-3Qn5L8dzK5Yv-.R"}},"arguments":[{"type":"RArgument","location":[2,23,2,23],"lexeme":"x","value":{"type":"RSymbol","location":[2,23,2,23],"content":"x","lexeme":"x","info":{"fullRange":[2,23,2,23],"adToks":[],"id":23,"parent":24,"role":"arg-v","index":0,"nest":1,"file":"/tmp/tmp-485816-3Qn5L8dzK5Yv-.R"}},"info":{"fullRange":[2,23,2,23],"adToks":[],"id":24,"parent":25,"nest":1,"file":"/tmp/tmp-485816-3Qn5L8dzK5Yv-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[2,17,2,24],"adToks":[],"id":25,"parent":30,"nest":1,"file":"/tmp/tmp-485816-3Qn5L8dzK5Yv-.R","index":0,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[2,27,2,31],"lexeme":"print","functionName":{"type":"RSymbol","location":[2,27,2,31],"content":"print","lexeme":"print","info":{"fullRange":[2,27,2,34],"adToks":[],"id":26,"parent":29,"role":"call-name","index":0,"nest":1,"file":"/tmp/tmp-485816-3Qn5L8dzK5Yv-.R"}},"arguments":[{"type":"RArgument","location":[2,33,2,33],"lexeme":"i","value":{"type":"RSymbol","location":[2,33,2,33],"content":"i","lexeme":"i","info":{"fullRange":[2,33,2,33],"adToks":[],"id":27,"parent":28,"role":"arg-v","index":0,"nest":1,"file":"/tmp/tmp-485816-3Qn5L8dzK5Yv-.R"}},"info":{"fullRange":[2,33,2,33],"adToks":[],"id":28,"parent":29,"nest":1,"file":"/tmp/tmp-485816-3Qn5L8dzK5Yv-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[2,27,2,34],"adToks":[],"id":29,"parent":30,"nest":1,"file":"/tmp/tmp-485816-3Qn5L8dzK5Yv-.R","index":1,"role":"el-c"}}],"grouping":[{"type":"RSymbol","location":[2,15,2,15],"content":"{","lexeme":"{","info":{"fullRange":[2,15,2,36],"adToks":[],"id":20,"parent":30,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-485816-3Qn5L8dzK5Yv-.R"}},{"type":"RSymbol","location":[2,36,2,36],"content":"}","lexeme":"}","info":{"fullRange":[2,15,2,36],"adToks":[],"id":21,"parent":30,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-485816-3Qn5L8dzK5Yv-.R"}}],"info":{"adToks":[],"id":30,"parent":31,"nest":1,"file":"/tmp/tmp-485816-3Qn5L8dzK5Yv-.R","index":2,"role":"for-b"}},"lexeme":"for","info":{"fullRange":[2,1,2,36],"adToks":[],"id":31,"parent":32,"nest":1,"file":"/tmp/tmp-485816-3Qn5L8dzK5Yv-.R","index":1,"role":"el-c"},"location":[2,1,2,3]}],"info":{"adToks":[],"id":32,"nest":0,"file":"/tmp/tmp-485816-3Qn5L8dzK5Yv-.R","role":"root","index":0}},"filePath":"/tmp/tmp-485816-3Qn5L8dzK5Yv-.R"}],"info":{"id":33}},".meta":{}},"dataflow":{"unknownReferences":[],"in":[{"nodeId":15,"name":"if","type":2},{"nodeId":0,"name":"unknown","type":1024},{"nodeId":2,"name":">","type":2},{"nodeId":7,"name":"<-","cds":[{"id":15,"when":true}],"type":2},{"nodeId":13,"name":"<-","cds":[{"id":15,"when":false}],"type":2},{"nodeId":8,"name":"{","cds":[{"id":15,"when":true}],"type":2},{"nodeId":14,"name":"{","cds":[{"id":15,"when":false}],"type":2},{"nodeId":31,"name":"for","type":2},{"nodeId":19,"name":":","type":2},{"nodeId":25,"name":"print","type":2},{"nodeId":29,"name":"print","type":2}],"out":[{"nodeId":5,"name":"x","type":4,"definedAt":7,"cds":[{"id":15,"when":true}],"value":[6]},{"nodeId":11,"name":"x","type":4,"definedAt":13,"cds":[{"id":15,"when":false}],"value":[12]},{"nodeId":16,"name":"i","type":1}],"environment":{"level":0,"current":{"id":53,"parent":"<BuiltInEnvironment>","memory":[["x",[{"nodeId":5,"name":"x","type":4,"definedAt":7,"cds":[{"id":15,"when":true}],"value":[6]},{"nodeId":11,"name":"x","type":4,"definedAt":13,"cds":[{"id":15,"when":false}],"value":[12]}]],["#sink:output",[{"nodeId":15,"name":"#sink:output","type":4,"definedAt":15,"cds":[]},{"nodeId":25,"name":"#sink:output","type":4,"definedAt":25,"cds":[]},{"nodeId":29,"name":"#sink:output","type":4,"definedAt":29,"cds":[]}]],["i",[{"nodeId":16,"name":"i","type":1,"definedAt":31,"value":[19],"iterated":true}]]],"globalEnv":true}},"graph":{"rootVertices":[0,1,2,6,5,7,8,12,11,13,14,15,16,17,18,19,23,25,27,29,30,31],"vertexInformation":[[0,{"tag":"use","id":0}],[1,{"tag":"value","id":1}],[2,{"tag":"fcall","id":2,"name":">","onlyBuiltin":true,"args":[{"nodeId":0,"type":32},{"nodeId":1,"type":32}],"origin":["builtin:d"]}],[6,{"tag":"value","id":6}],[5,{"tag":"vdef","id":5,"cds":[{"id":15,"when":true}],"source":[6]}],[7,{"tag":"fcall","id":7,"name":"<-","onlyBuiltin":true,"cds":[{"id":15,"when":true}],"args":[{"nodeId":5,"type":32},{"nodeId":6,"type":32}],"origin":["builtin:assign"]}],[8,{"tag":"fcall","id":8,"name":"{","onlyBuiltin":true,"cds":[{"id":15,"when":true}],"args":[{"nodeId":7,"type":32}],"origin":["builtin:el"]}],[12,{"tag":"value","id":12}],[11,{"tag":"vdef","id":11,"cds":[{"id":15,"when":false}],"source":[12]}],[13,{"tag":"fcall","id":13,"name":"<-","onlyBuiltin":true,"cds":[{"id":15,"when":false}],"args":[{"nodeId":11,"type":32},{"nodeId":12,"type":32}],"origin":["builtin:assign"]}],[14,{"tag":"fcall","id":14,"name":"{","onlyBuiltin":true,"cds":[{"id":15,"when":false}],"args":[{"nodeId":13,"type":32}],"origin":["builtin:el"]}],[15,{"tag":"fcall","id":15,"name":"if","onlyBuiltin":true,"args":[{"nodeId":2,"type":32},{"nodeId":8,"type":32},{"nodeId":14,"type":32}],"origin":["builtin:ite"]}],[16,{"tag":"vdef","id":16,"source":[19]}],[17,{"tag":"value","id":17}],[18,{"tag":"use","id":18}],[19,{"tag":"fcall","id":19,"name":":","onlyBuiltin":true,"args":[{"nodeId":17,"type":32},{"nodeId":18,"type":32}],"origin":["builtin:d"]}],[23,{"tag":"use","id":23,"cds":[{"id":31,"when":true}]}],[25,{"tag":"fcall","id":25,"name":"print","onlyBuiltin":true,"cds":[{"id":31,"when":true}],"args":[{"nodeId":23,"type":32}],"origin":["builtin:d"]}],[27,{"tag":"use","id":27,"cds":[{"id":31,"when":true}]}],[29,{"tag":"fcall","id":29,"name":"print","onlyBuiltin":true,"cds":[{"id":31,"when":true}],"args":[{"nodeId":27,"type":32}],"origin":["builtin:d"]}],[30,{"tag":"fcall","id":30,"name":"{","onlyBuiltin":true,"cds":[{"id":31,"when":true}],"args":[{"nodeId":25,"type":32},{"nodeId":29,"type":32}],"origin":["builtin:el"]}],[31,{"tag":"fcall","id":31,"name":"for","onlyBuiltin":true,"args":[{"nodeId":16,"type":32},{"nodeId":19,"type":32},{"nodeId":30,"type":32}],"origin":["builtin:fl"]}]],"edgeInformation":[[2,[[0,{"types":65}],[1,{"types":65}],[6,{"types":8192,"cd":{"id":15,"when":true}}],[12,{"types":8192,"cd":{"id":15,"when":false}}],["built-in:>",{"types":5}]]],[0,[[1,{"types":4096}]]],[1,[[2,{"types":4096}]]],[7,[[6,{"types":65}],[5,{"types":72}],["built-in:<-",{"types":5}],[8,{"types":4096}]]],[6,[[5,{"types":4096}]]],[5,[[7,{"types":4098}],[6,{"types":2}]]],[8,[[7,{"types":72}],["built-in:{",{"types":5}],[15,{"types":4096}]]],[15,[[8,{"types":72}],[14,{"types":72}],[2,{"types":65}],["built-in:if",{"types":5}],[17,{"types":4096}]]],[13,[[12,{"types":65}],[11,{"types":72}],["built-in:<-",{"types":5}],[14,{"types":4096}]]],[12,[[11,{"types":4096}]]],[11,[[13,{"types":4098}],[12,{"types":2}]]],[14,[[13,{"types":72}],["built-in:{",{"types":5}],[15,{"types":4096}]]],[19,[[17,{"types":65}],[18,{"types":65}],[16,{"types":4096}],["built-in::",{"types":5}]]],[18,[[5,{"types":1}],[11,{"types":1}],[19,{"types":4096}]]],[17,[[18,{"types":4096}]]],[25,[[23,{"types":73}],["built-in:print",{"types":5}],[27,{"types":4096}]]],[23,[[5,{"types":1}],[11,{"types":1}],[25,{"types":4096}]]],[29,[[27,{"types":73}],["built-in:print",{"types":5}],[30,{"types":4096}]]],[27,[[16,{"types":1}],[29,{"types":4096}]]],[30,[[25,{"types":64}],[29,{"types":72}],["built-in:{",{"types":5}],[16,{"types":4096}]]],[16,[[19,{"types":2}],[23,{"types":8192,"cd":{"id":31,"when":true}}],[31,{"types":8192,"cd":{"id":31,"when":false}}]]],[31,[[16,{"types":64}],[19,{"types":65}],[30,{"types":320}],["built-in:for",{"types":5}]]]],"_unknownSideEffects":[],"_ambientAccess":[[15,{"reads":["#options","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}],[25,{"reads":["#option:digits","#option:width","#option:max.print","#option:digits.secs","#option:useFancyQuotes","#option:scipen","#option:OutDec","#option:*","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}],[29,{"reads":["#options","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}]]},"entryPoint":15,"cfgEntry":0,"exitPoints":[{"type":0,"nodeId":31}],"hooks":[],".meta":{}}}}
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
{"type":"response-file-analysis","format":"compact","id":"1","cfg":"ᯡ࡙䂼ࢀܠ墠⹰ₛ⨢灓䤦栱䀭&℡ᤨ೨‶™堥樲Wؠ㰤䠧〬檧ᅎŢ尵礻ᬅᜲ╌⋈夥峴獊嗳䧊彬⢳ʰfጡ䊐Ōlဢ䲙獑җ㘱瞠傱▊祵ᄨ咸䕍ᖳ䮦嗵㢔ᤉ㛎άᜀג䀢㰠ተ噧0䨫րٔᓺ僪ö⅞ᐭ䬱怫熆㢀⃒*呋བ༲⻱拐挗笧䉬ᙇؠᗢϧ玑ᥙℋ⹌ṧܴ眱䋴  ","results":"ᯡࠣ䄬Ԁ朥ᢠ⹰ڀ■㚑䤦檲ⲐŒ≎ĸó⻀ᬵǸ吠拀ຨ㠠禥Ꮚᐰᨀ㢦瀠‣怫₱⧠ᝪ劭᫺⨡䲂ƴŔƄ¤ȄȠ峀˙憮牲凃㮓✾㸢䉧溔㤦⫋㗈L⨠ጳ౬怪ဣࠠ吡稠䄽ຠበเβ嫹籡㉮唦㴵᱀૦ᗨˈ඲â፼仂⃎晀吮㥳䰚呕睎⽟аⱊᔁ甥⏈兕ਦᬧ䲛敔Ⲱͳ敫玱畖Դ㎿Ⲏ㔊瀍吮❔ٕ垤柺㹃㻲䒦椾†犍倅㦩嬻䛈声←厯⩔ⵖ䏁᭸崹䰸㥍憅䱩玭፿ᯄ偬ₔଠH₶\"晠ȉᘠ᛬φᥒ⡠Ă哹斬䀧㠠ᨠ⊡䌢ᠠ㜠൪\"㠠㭦٠ǰjဠఌ傠ଚ⸩だ䡰ዦ䏲根‮㉡姊櫊䄠攠㶴཮ࣰ7䄬䂠းዯ咡ᘠᏬޔ䁪楊ϔv㠠ಃ瓺┌༪Φ皿⏰ദ摅㙆ᮀご໳ᖸ梏⢽๳ᢂਧê䧟ぜൊ䘳㨯璸恂⌧㝦ᒢ盘䌤橰䍱䉲㢔懕䴉缚․㏔ソ瞗屍灎ണ⺮ஶඍἲ㭜᰻⭃㡤䧅ϖ絈ඣáᔰ᧝浰尺䐸䑩洠㗘箠櫰剂΁恔׼䠴℡憶́㎩冱஭兕䐯ɠ䁬因榰࡭㒣ኄ㢋ᄄ岽؅ː匵ዌ垵䪺囔ၸ瘔嶯㑕⮠烉琨瑝䟂Ġᐹ熴឵燜瞣畔俋ဉ⿛猜㾿瀣呐໌㊺㜣႐ㆢ㊬䊡㱲൝࠼䭣◀ྭᡐ㚅㡫ច᳗᠄䊨債劼呴⪭࣭෎⇐玼Ӳ㚶瑳⁧况湲β寃ዡ尻䤓᪂֙瘨ʔ假煁⤬өੲƪ嚭叔䆴Äְູߗɝ䇁⡢粅焕埍矝ྺ睱扭厜ῗ珠㉸৕п䢁㛚ॢ䙴ଃ⚉俣ᙱ໓⑽䣃๶乣٤ࡽ䆼à㉔㛂吡咼屳ㆌ倻ㄌ㚣ॽ緎̙݆䄼瑤瓭宔玼ல璂綾Y獆盼纞瑚Ა㕝斟ોʍ⤲⾍惼䶄䶊ϛⱡ婜䰒㔢氺›䮣㍮䵢綜櫢䍮ऺᚁโ㙹࿓ᑳ䧂倵洠䝳ग़Ⴢ枃䖇༃㱠ᵠ䄐䪝瓰悲ⶔ䡢➦概Ѧ⪔ජ幨Ѣ獾䫧ᢑ代ೞᡂ噩ී摣䫃乶椬ᆌ甒斧椷†⿄䆗䯕Ⅿ߷ܔ⳸㛜Ⱬ䑒⵪榦⧃妇䯪全۸䕩⭁缟泋泭ⴇ⃢戆ჿᮊ˲Ѧ嵨娋穦࠺♾ᯢӺ幆卶奵斖䣖䣲楺歵吜ᖏ嚊剼㺶j㾷槲孒恈汆፦嵆㍭圶屪㎭勬剏⹅䚙ዄⷪ嬺䔄泶擺哎洝㩡స竴㪾坬䚩坕⏭เᒤŠ嶯ᘔ㘬唝皯ᆴ䪼šṭ㚭৔Ὂ痝剣ᤠ༢㊤چ敾墎䉃ⵉ姺᠐Ť㐞暌๠Ἀ⁃⤍ۡ卞˺㠫䂏砊孯统⑨⹩¥䤫债ࣛ኱婱☰㬦岪່㚦奥ണ䌬厊৑LԴ旅䇱䎀倡⓳ᐣ缲ǰ⊑Ŷఱ秋᱖ডᘵᖂٲ䔲͂ⱶ檚ₔ罧䃘Ƞ/慑⡟Δ䉁夭儰䧂╝撱椳၆䢠㩒洘䴣矈ś⩢䁳↠擀ま䴌搸∀䐣獞笀⚯⣶Ȩ㣎䈐ℱਣ⤘ᭋ䝒抈ᭂ୳⇐栬℃䨠㩃構ዠ硬傄尯๰䆀⥧⁶䙝ㅅ粀ؠᵎ℀琲䢬єᥨ䃤Ǆ窦槀⨓㑱ዮៀ‭┞రɈ棳ᘪ扺❧唸✧Ẫ洳䉑ဢㅄ᪱晌㉆ㄢ息䯀⎯挠碷⃥ᝄŃ⋘ު⨥ÐᕣӘ¨পࡷ᎒᪥ዲ⃇綧冘䅫䀾ြ擧 अᇵ䁲྽⌞㩻䝄ᑊ᧔祔ݎ෉քɸફ奭ḷк剂䦆⊸t჆▪Ɋੱ⁊漲磱㛆咨Ħ⹏㔊⬪倾੄ᨠ剫ٸҤ塛₰㕊氲؍㥻䫅墠䭄ɸ㦅㽅ഡࡈנ嬝‬ଋܵ㢹ᘩᅃ娴̀兾㙒峤尾犍ኰ᝚✚૎䌒Ⱁ䵽啦仕†䩠䲠O৴㕶吮ᬩ噳⊾൭旞俊睍欐Ᏽ䴯呷ᕋ智⸬ٺ媥䆙ຢƇଢ妏Ѡ㿁悃ଵ੩ᘃ䵋ࣚ墡ㆤᖇ僪㡍ℛ⠁⑺喘妊䇋䒕⻵⮔ᔖՋ欞恕≬㔸ઊẼ櫵⊵㋛啌淌数-䍲}叻哫櫇䮩⑋哺῍楱椠ݽⰥ⣚›橝⬢䎕ጚ梖漖氭䇼ඛ帊ߜᬽ剕榐矲ఠ䢂ȅ૱ၮ䅋ᒫ䭉ภ␥畲É‡ⶼ⣫౤䩊〼⪓ㅦ੍Җ䑈᜙ⴥ勼嗄卻湮਱Ⓐ熊ᗺ㩉㜂⪍ᑰ╤半緍ݻ⚤潭ᗾ䲊㊶⮅瑘剼只糏㐥❈綸ආ䠊䪸῭㥴⵨㙺墚媁㵵依㒮扈ګ䲽፰⦄㙆ϛ㪧⇖垚眦ோ园ఝϴ嵧升媄᭏ぃ⽼⫾璌ᙸ棊Ӵ䵟崡㥽᫘戯㎗眆弿糢椥欌䌰兺曕ڴ櫶哨皱恹㛥掍㈣禽彆ƛދ≯澃㘹凋䖯◳䷷䆵Ⅱ檊泚䭌⓮仮庻稣ᥝ奓工㿛⚝⡃㪯̮噞琈䡷澝狥絟密٠炛䄄ෙ琻塚峖䙬䇜㉖㚦⇋䘡⇈å簸ਏᴙ彚䆪㝧ᢐ䜑ⴴㆄ⾂硿斲ᡛӞ嗃㺆ඌ䆈累ᦔテ筍溆ḅ巏甌㸍䋙朦犍怬呁悹稁ỻ⃗ⷩ㔶屴笄篔ᔀ⹅䪹嫽⦵൜畻啷䚇气翴佤盃晹儓廅ᠥ൷㖇孁梽໬厃䲆焉㦾ᾓ⧙玨〮῵ᨂ瑮懮皣塾憨塃燻୰目ᛜ✁牬ሔ䶃䃞仔㻄秵巫宷ट᜽⹽എᲃ䟇珂妷嫙⌷㡮矉嚿☖医盙杽纲娋㭬͑俷岊ܰᩴ㕀㕍垾ᛅ⢥ී㰐偧ગ㠐箾䔑ཁ႞பΉΙ㎬后瞁䙙⨎夋渪朼曺㲗㳸栟㫗ě澴玽哤彥沺伈㵛紒ం羋䬃㫘䭯㘚嶵晞៕㥋嶙ཤ罪┎᫩煗፣䷆畘෷Ἓ応嬾盖恒嬓硏戃㙉潛Г䪷㌞杂灿ↈ忡擟勬瓵櫘毥㱥⒐㿂絶⚐箻箞寭⸃廘Ꮾ翝曒㞼廷Ὴ䣚櫾㖏ⷻ柹ယ㨛Ộॢ㘠ূ!⦆潖易㮳Დ抦取橍洝栶Ĕ抸㲨撖儑ᶺ籃敦⤖Ꭼ㴰ὦ圴㇇ᗙⴖ䀃ㆪ㱞暾⿕෽摆砩悌糥柮䦓◀嶛⌮瘔埃㑯戠笓ᾮ嵏槎ฮࢎᳬ愞ᩖ瞭䷩濾哲㧍П汖ῐれ̵⥞㐶侯ɋ杞嗰⿏䗸ᴶ৵ឰ帛⫡⺒澧㕘ᵎ䳕ᾢ崒棨ᖖᐪ᷽⺞璒㞸䉬᎞ఒ䡥丁洞囕ᮻ籍淶瀑宿ⴟ杮唭䇋嵰⠖ᗔ梎㲘ᑡ⷗篎ഖ没Ẕ悉燰Ṧ䣗徠⋛桡౗巉̳挖㟒૞⦴ጱ➐秌唸ᳮ⾕梅䌫晚૑⿙䈪ሮ㕒⯓䎋桁㜯ẻ㵤᧱ᜐ㞸搜ᦖኮ姜㘄ᾆ䔪ྣ岦惱ڒ㑦䉫⠮罖炙㷺᧞ᅖ㚱䊷挶嬭⿘㰮ᕾ援䲄ᴌ᛾ܩ斳䈪檞Დ౦屆ᶞ⦭徬搐ᙎ₫㗙屟榎緶寍嵠東഑䆰В戡墩娭ᅀḒ徰⒘粸᫱Ш懖⍤檡緒ᱦύ䞱氬岅ᔐᤞ毓⒙∳湡┖咊㲉条硪枲⏖᳡ቪ▧⊎Ḯ匭澰᱙柡枩㡰䋾ᮞྪ牭䉄ᵑ粖ᑺ״䩮子⡵᷂ᔩඬ⑤粖᫮㶩み⌮ᐮ䘖塤ᳬᗉ癭வ䍞ᅉ⍫澩䴾ᐴ䅪ౢ疜ᨁ旷ᩤᱥ᠁業䱳維氱堒ʗ瑡ᦚな䒄ዶᴎ㨷岬ϓ沱㙫⪺⏑ᴪ屯䙡ጩ□籭瑧匞ᭉᤤ涵ጾ捩⪮傍∹዁疫⢓Ᏽጹ庨牴䱽Ꮮ⸫⚐᷋ᶑĮછ䉤ᙉ哔䩯打ṩ夨Ɀ㲶ᓉჭ࿚䋃᫩㽔橣㐙῁粯抩戭᝹榑侮収᧹䭩殭剷⁑ឭ㢃卪洉煫ᱷ㏽ᑱ佪᮫ⴡሚオ翀ൂᰞ懭lᏦ揘稩 Ĕ䢻瑥嫂㧂瀱䓕秦㚓঻Ჰ礲⪒枊㳬摲ⳃ爇䲶ᠶ⎬㐼ⴚ䚇厂掹瞕委▓䘽攎䜺⋣塷㓭᢬㞕漵炷➃䷓ሳ油ת⟜સ᳡筊㑓ശ唔➶劒粻悹朲⢭玱⋜ឡ⽢氺嵍㧼⃅瘻峣礱ネ䞴甒夘㰂➱潣㤺2ℷ瓯窢≃悿㞔磑⒌⼁ಿ斌⌫恸˾ᔍ千ȉ㌜⬄⥓榹˾暴㜍㦴掜晰㥝ࡴⴁ磁㖪梲棬᠌オஸዎᜩⳲ毃⾂ᘎ㟁摸㳪奱⩲乻⌙䜗䊼Є億ᓊⳒ桲擓ឈ⟃ය㔞䛹㽳㖶ଅ敖╌崾㤚ၜ⩪帴㾊稬㓈⑱焝摉Ⰲ牵㴺ᙕ䵫庹㲮嬢㱃㞻匆ᚯ䨒性Ӳ擱!⒓ⴜ䟃㽜娌⽒噅Ú斈୊綶杖媝⡀皆揭斄ྡྷ枵楉מ⧪多罚᨟䥔䜚畠楜俌硵⹟䇱⹧ⱷ䙐禴ⴸ瞄勚ẉ⢂教ᣁ祬䯪䖄❇⇡⻊䆧䋿䗟Ⳋ嘵懔煏⿘缚᫑懻䦐䏅ᓞ╷炴寅䍠瘟఺䚵⽄㕗䨟ч㋀斠༬嶁壐ᘋ⩠曵烻㔭䴢䎷Ǵ䵹䧬氷峌瘜呌䣊噄㧋⦆寴䋂喕⿢善䫗⥍侊箇拓姤渊恖ໞ⦫ദ噵⻞䵗ⵒ嚦癈☏⾦佚ᇍ㧜䫊拖坖嘂⿊晕燉啒⶘剶䕍⴮棶箙䥕┯坆濆⧟槃⧆庶ᥖ㕳⦺庈䀮㕔䑺柩曹६株怅ˀԻⷒ瀴盐䥜濺囕晀ⵄໄ烕⡛斂濲䓖⇍㗲殦珷ᇖඖ椚歵㻟ලⱆ毄㷙▞樦仔ݏⵋ೎紦◍ᵳ牊甄䓄ն漰笆淑畕Ⱳ揔㋡啎滦爚㻝渟⣟އ䑇涗煲罴ς礴渺䢗⧎秔桖擶᧒ᨙ⫰矘ⳁ姹欆滶泟ᴧ汚冔Ứⴴश禔⛘㷵檶崔Քᖒ歖愴燈㇍䫾䅗㱛喛渘玷Ǘⶹⰾ䒖僙䷃汊糗૞㴶港㔖湖㵈檎梴ᷝ㦲⵾句₍嗿⧾淦ႏ万䦟᧛ϋ□䧲炅槒㕔☠䰆扂匁䋉൩‮勬惑፫Ɑ務≄ᝫͶʝហᱵٳɼ⒱磫Ɀ泳ᅰࠠ曥₻⇚˫ౡ糆ᕁͪⱺ挚᪪綪癶ሧሪᇨ堤爮ፙ᧦Ṻ狗ᑕޯṦ棏አ㓘㹱⩩欜䩄䟎瘉渷␕ǹ続䶞䐭秚׎ⰶ槶翌帏㈒磖̱ᢡ嶔Ӝϕ歁洮寇喑⡜墵ᢀ嵹䰎䙷ᙀ̰槩礄㣆෺䵦奵֥ࢗᤡ伴ઉ㵶䮽ᙔ條㵍泾椶㷂叛欎䥗⪅䍞䮁樔㢟穼῜伮὆絆⽢縖剓ᵯ櫺幅抗ᶛ⢢䠖௘畉᳈秶䗁叓ⴼ帔剑帘ᬡ罭ટͅᯏ૖᯲㎬ẹ曖了吔ⵡ絯䇖琁ẉ外炂㶱ⱐ残Ẅ䎯ᠴ槦ᝂ╋澷レ嫇㥎毾䌬႗珞濷␙暈㘏獞皵䛛䍷沜弮慀⏗ᯱ勴᛬፠ỡ䐖皆ᐛᨆ睗ທĤ嵪堔⩃斟棩䖔ゟ旗⼥毮䂏吐安煬䚇㥐Ἱ眕㷑㵵’䲊檑⦀歹据受ፘᯩ峍㧓匶䧖椭庞嶥᫁婎浝玭⻥䫍㪌君樎恦ρ㍄婹栈嚒絹ᶨ冴叜⬥ⶅ孕㏃䭀⾩瓖ኊ朜奎婭㳘⭗᳡廌▇卂⮥姌ᆗ危ⴹ烧梑毫玎繏⑗嶠怎娭ᎌ⯦棴歬ốଽᶥ泔庍᮱⻖毷⶛ᛖ徵湖㺌䗿ᷥ氭纕殄湞傖 ᧫ὅ櫮⦟毴府䤄䀢Ʃ檠䫷ᦟ⭁帗㭕㉂᭧ᮞ䧯ޟ万Ṏ尷掂疹ᨾ滍Λ㍹彭瓎㎖⬶壥僆箂㍽⩆幌嶗䯅宰福Ƈ⯀孽䓎䷒⯹妥䇭䓆⮕廭䐾祃寲⯕噌㾇ఏ尽熌效䭇洕䔏㶊㯞壝撔㚌௡姹梍皃䴧᡿⒏᝚᭎⹀砖劖䧷ᤥ犍⾁猯媵䉴ᯝ䟹并纏箐寮婡橶㖑䘚氕䀽᪀嗠㦍楷එ宼㼉秏殉宴ᵥ枍㝛尖䦝狏礈禊塝䘽䞋߁棞碔䭙溓庺浌揑৫幮渕⇒Ꮡ䮅䙧䤓䭴㫢䴽໒䤷ᰵ穬橄Ⰶ㫍园夊ߗ婦押澒ᗜ㩍俶⪃筢㼝羅檈㨟妃疌姶嬤⾉岿䄆㸗嬫殏猝宊㾣暽梖៨㴎樾㾄宎崽䟏⽌䮁泍憶ऐߤ㳤椿妍杛奬堵⎚卩ᯃ䃎䯁ᬡ㶋湶┚篼㼫宍ᝉ❜㣾庎⬀定㡫垼䔀㶳㩖䡾㌜㷼Ⲿ䎍猘䌥㻫凌ᔅ玐㶖䈿㔎ͭ忳堏欕䏁૆獾䴇㝱滓弻彁䯰೹緮⭌⛱ᶓ県珟垙濽叽亇柧娞挿翙䟡㰧緷伉玗嶚䲽ᗙ㞪夊祭徚坪妹竍筝ᕺ嬳縿匏㟰桛䑶攏⥆屔姼ᗑ笱㫛楼漜埒⢕溽终佣座埄ᬕ矄崁渽䴏斍㮣^ᴕ䶻嬭潿䈘瘩ᨻ䲍ྞ䞷ᨵ䓽ሕ⥉崋泾䇣᮸类函ᾚΗ㾎簬ԑ瞕㮸囼⮇⽳㯷䧖㣋࿷ଣ临Ԓވ繳旾唙浖壳姜⬙歵㱪䵾ጙ砓ᤷ埍͚㰂㣓壹ⴁ㬫Ⱋ欏✔៮㼋桜泅緛奷䥞椎Ẑ碃䈶᎑濛㥧厼娃䝐㹗呿樆េ筻彝爖坒䣵妌匛⭓墳珜殖倆檾粽氁㜭練検冀 㺊于ㆂ瀘礎殜䑒ὃ妛暷ㄎᾘ㴵哟扈䝓㪩䮼停᭪絬惾ఛ材⥏曟紞䧝竇喞ඝྞ纇帮縉彜硇碟稍޾䴏倏㰁➮繮竑濗⑍ޖ䋡റ籈㖟䨶窛朅῕剣ᦖ氿㝜䢓ⷻ罖絷爷嶞瘺㠃疤廷⦝抿㲔樒㋣ὀ㵖戆噆䩛琎㾡監㬷懏᾽掓忡ᾄ㶅焣于拙䠀㟃㹘硏朷ᓬሔ淫徒㷰㈫坾値樎}Ớ䢛暭᜽֗䁇䃤̦㛁䔡㨘箇採ừ筱⭓õ䌐濤枑呋瀭䇮ᬈ㞎䣑纪稇愯㝍԰忶ᬳ氱睏䵎ฦⰲ㟁幊㫠ᄠ缣㧕揵⵽ᵐॿ呡'䐳宽暼ݩ昀絜ਪ᯷䄅ɇ熠Ⓨ標䬊䁸暍禧渕㘣ڔ㗭睑㱺獐㋮椈惤ᇗ゙䋴佲㪬捆䣽剙්ೱ᫦┸٩楚Ҋ᪬䦃୨㎁棳∨Ь㎡ࡈ䌰䲌ℹ䐶ᥔ䇒㽢㙑沷梛മ♙۰厰ܩ兛䙯ᆘ愒᫢⽅⒠᎗䣨భ䍎咙僢ޭ䆀秸᳏㴣̔い画絸೚嶡⤤฽⾻缚੺泻Ᵽ夐ѐ⃊崔๪䌞箙羏㾧䅲棤ṟ㯜倩ᷩ殏㲋皣啡➉ေ偰㹺։揀匜㤮ヰ惼ϧㅐ⊶箤᧍៞纹礼ᒟ㘸㐬ᶮ䄊ᵵ牏嬁ᘥ侈௄幀ٜᔟ⶜⤬⑇潅嵞।⫾痘䐹⑪۟嫅栨䏣唑㓰㽨ථ甗䤒⡧Ḻ㞫绉ߢᠿⴜȴ⇦垌䎂痨⌱椛ా㻉䈎ع≰矼厇勮杰世ิ⹾欤䤲㾹憇硲ᔀ竝⎕ứ䝽∹୔⮡漥娅ᑼĿъ昐䮜梭牟炡⎑೏婁垛帶҅嫰ُ⨈徣䤮䙖ܮ㳷僨㻶琦稏璟暙ӧ澠磝ᾗ㗢䃣䎡癄✲⭦ຏま癜嫻梛ⱝ䰫෶䣨䈩ೀ㙑⟈簿⾿Ǿ䝞槨䏼ᮐٌ⃱᱄࿄⑑ᬈ䄶汤ㆤᥦ᷵ಂ爯孴睙⏴ࡴⷺᓤ唱䂚ㄦ㢊ᱫ፽Ԩ緸僄絪౔⦖悸垎₟㺭䜼ᦈ涣▯᱖梦˵盌⇱圧㘌璀燠ᮦᅈ穔ᜳ㉆⢯絳෰░䮦䨂ڣ庯䕤ᑘ境₯侼ࣷ抴ज⣎磦朻ᝒƨ䕊ᰈ媂檯≈絬⎬直✱䪛ⅇ䲑焥䕰ᗛ⺜ឩ婓松⎼ྦྷ䳞ߦԲ璃纎䚒₠棂㦒≆ᕵ嶢ผ㋑耛ጁࡥ㻠✢ᨤ䤃恬䙂࣏㶜઼↚৤ጶ䢇ứ䝊ᐟႢ㽑牃ᣕ捐烼㊖⊦Ἴ₋狖㠾ᾇೝḪ痾⽒ᵮू₎⯥缵⒏仕䕚፤吂ⳑ㹑⃨崤䡼ぁ⾸缺䉯㈁ؖὸ䝼⼒旺ࢹ␂ࣧ喱Ä悹Ѵ䨒䓯惘岲夫穃攅Ᏸ䳴⼡汧搃䊎绦⡖ၤ沙吩ᙖ䃒戫盜㋩氘椳㊐㆜⟹ᘤ剌偭՟悿⍛೛䛾༛缴ְㆉ⛱ᨸ羳劬䁘⒩⎱㊂⌎䙇៍ቲㅌ◀ᓘ笳煭⹑ᔕ截ི⮑䵇田嶧狦䝍⒘璢伬ᅁ⼳ጒ䳜ⲩ㭦漷ෝ熌וង笌๭㱒㣁糙焙廉磙ᒸ⩿ᆠࠖᶕ㥳竖้ჱ掮᜼㓶囤㺱ቯ椸橥Ằ棳ᤪѝ擡ᳰ佲䣮㕄焁劍䨆ࠉᴘ憲ᚮᙜ碽卨个䯮੆䰅㧂Ṡ⚅ᇔ厃㵮啋哺剛ஂⰞๅ᪷⊷䧻㬑ၬ䑌䲭Ǣӊ劼䰚㲦᧦Ʒᱴ⧗㫽ḍ㞂४䍟ჱ㴆䧴㸹䗆彊侪榬媺ᝤ喢㥫⍌䤜剎ം✑Ⱈ欸瑾᧖⛝᪻㧳䅯㹆唖揭理㕶ƄẸ౯㺅⑓ႋ㴳爩㍂瓑ዎ俶⸱溇ƴ䉩奮婕ᚙળ僭䵖ങ吁䯢㶉獤ᖽ婲姛⚃Ṥ緃ݪ兘甀ͮ䷶㋉Ҥය♱姌❗慔䑓Ṯ煛攚㎜䠿噡➄ᨍ窄冮斪ዸ坓灨≑⤅岂䬦⏚Ⴇ琸᚛噹䓅ᷟ⒣0䭞ॸ畨ຶ䀎殇斴⊇᫆♣慸畓᠖⓸唋ዕ䫖㽙䛧䒸牻憵◺欄徍惪筊ֆ吙ೖ┉ᶅ─ኛ᧣碩ᓯ⿳偩⡖Ӫ玄儺㷹આ儹᪀庹䖊἗ᣓ䆨⍀㲲Წ䨋䱙Ძ䤷婣槸擼᝸库禬ፁ㴄琚䶇䰑燆⦿㺊奔攇ᝬ繒珩䡉䳠名䣎╙⽧✹ቼॷ柂戬挃牭⩋ᴆ犬๪⬩哇掵劀䙔≴䥰墭唬瑊⌶䢄ㄉᬤ乁稻楟⑊ᯔቒڭጪ⼬ቤ␦࿱ᣦ▲䲂夺摽ـూ瓣⹐種ョశထṥ₲ஃ燚憷ኘ旐審㺢ӳ栰䵶䶶㎡䈅㚼⊚ᦆ☟ᆄ䔒⎑䝗೗ϕ侞⥙枆ா⹡׋曞果䤫曭癑˧ர⤴㗥晅ʱ瑹㧬♯挌喓玭獖糎⊞ࠦ咥ౄ憵忁Ʀ槟ဲ䢒䏨凼Წ㏕ዦ㩙ᜦ掷㢎祮᝙Ḣ偪ធ䃈䌅掀⼾⋹․㮰亞禽▀呄夃䟫畂勶㴦䠹䩅ẇ⺸↌⦹撏ᡫ࿓䋭䟠䃯峛䯅䚌㼇吏䊁ᧇ䛃Ḝ炘Ẕ䝟㔕㌏੉㴖礅瞰㾹祕䪤媜懓䶰ࡃ沴Ḅ仠⮩㊚玴䅨֬曻ᨔ弴◫㹂˿㱂⨺⠹᥄ࡷ⹻䥾ᒬ怍დⷨ僝岡揲⿙⮪▴ፋ䩮▶៌怜䅫ᑯ壚䓹牁⮗墹㚄๺㥧ᇑᖖᾔ疫畎㵐浝䨫䵡㯉皴ㅴ库䧌染汔縪㟨杆̏ਿ䬹㠵标サ↔救氎ႂ戃䙈᥃ᶌ籮ད㘵分ᰰ䕡榥ᝂ圼捪Ⓩ作洧㎮⵮㬵㫆煶枠ᕩ㣼堂橊ୈ㳝ઢೞ乞㘅⺷幻҇旎果僪栝罋ᭅ䬉却䰖╅峧焱䦄ᕥ䝢壌倓䫯᥎ʻસૹ㩵抶発⦛ᨅᖲ噬燒櫏⭶櫿⬩⨒∵矅ㅶ榁喴噽ᜂ佪᮰ⅆ峼涞⭾⇙⪇㶿㖏奂栛ጜ䧳呋勧⓾⬔䤭⭞倄琌ṥ䖂嚲ⶂ䀪╩佄勷ⰕⱵ⑉敷ᯊ喃ᕖ堂嬺澫o磁᪣犳⡕㨅⍴䦺楧ᨁ✀姙㚋琗᳐佌́䦎⨙䷥䭵ⅰ㦬䗚告娂⭎㚭㋜䫃䲵⤵⶘数ᱼ啹■冢寫沨໚櫎⌻丘⟥媅䝳喐㥖栊咜檊慈൅䣕̚⮖㛙摅ᥱ啴㹓Ⓐ唊眂琕湍ⅿ崆⭺ℕ匷ಲᕷ唱枾凒攒᫪ᵈ᫹⮋⥙㈩䱶䣲犄ൣ噼嘰䈫忌盂㪶䪩亽⼴狉๻涜疫栛昒瘒ႋ⻞ጎ甍⨥㮕冄㥸榘ᗚ嘾彺烋෍ુ悶殝⮍㪙ܴ罾䍾姒䒑峦䬒咋㻀嫭琀⫵㺭惶嵸䵥ഠ㓲嚺硪₌䓏˭ˍ⼜㽕媶୼᎙،噰幆坊㾒䭗⒳≌੦ふ楗ཱུ䎊旟柢嫺扊㣮廈䛻橨氍⮭⁖⁶㥴㗢ӱ嶼憺­⧕棳ᬂ潓⟕䰵㓷䭭䷫坥Ꮖ彭傋⿩ᓌ≡⵩㬚᝵共繪᤾咾岹ฺⒷ擒竨宏皫☉壗杶ඃ昝垳ᡚ溺亏槑璾ጎⲳ㭍乗䔱㍢ⷆ嚓ᨦ涻࡫燙ᛥ፲汩㋍䱅峺ձƾ㘺᜽ʔ㺊ᣏ暪刢沋┴剧・䥻ⴷ嚌垂呺㭎ᇋ嬕ᩞ⼭ⵙ劺彶⭬㖕ᚮ冶䌺厌仌曹嬪楕☱అ᛼⭬◣㞝屚稽ⳉ৔嫑᫡⿽㗱ౕ㾼உ痁㜁兊緺勌㷎䢾婾溑⍭糔ួ卺瘏呄娚崻美᧑䛇櫰⨊⺍╴書継喀㙺嫖䱚൩緙曍歼槽㤽㷔眰㑯洅Ҩ数䒭㔩マ僮䤺ठᙥᚤ硱Ř憺ᣔ䢩⽣㾑ࣞ㊁䏤ⴸ㳦ᪧ⑱粽䑓ш忒㳣乔ⱕ⊵䉎⃱㝦台㑳兮憚ᘌ᪖姳䣭ݓຶ媎桂巍㲕⽵歳浑㜳噲䮫澉⫈㛏寵Ⰷⲍ㣷xݳค璣帾䃺ை͒໌橪瀃⽭况୾ᦖ㆐曟᪮峒ඊ篖✋嬁⧧㱍໖z⩠ᷟ垖廮䒛Ό䛇伈欁氟䮙⟇捸侃Ḅ哆勮暻䨎㟓ᬊ珓死ₖ෕⚲獵ⵛ㓵啫⣚௕䳘皹㏽汮㴍猗㉹⾓㘞码债䅛㸌㟕盓⩻泃❝凗ႏ྄淟坭偶湼撊勐糰㮚⹻▕洦⟱㥦甦ࠇ囪僛溉⏎囩ᯱ梍㮝თ㵵ㆂ䴱㗷出絛䀹ῑ㜞穃⽮㩝༗⟰╿淍◠㮞做㦉⟔仄܃ৡ㌙⢔ٻ䶇䕃㝒奸搓̍ীƱ㬰欷㰢㞖ᆶ㮁繧坌帎欺柍巏ۻ఑樯ソ扶竼捫綉瑳娞笋Å◀Ӛ㮾梇ⰽ⚔⥿஋ḗ矑妾礛儍₅ᜏ策涣⊅᳥䰲⽩䖅疄弇㙛㰽揟㺧嬤᩟⵭ኔ㍿絠放ᔉ攦沚堌悇㴌د⯟⒝挄㩷ᵺ䌹坽毦事▍珓廬撈ᮿ䀝巕剿宒൵喜䰆欦Ἄ濌懞嵺気⼍欬ћ㢐㵤矵儁樛戾㢜ᇛ台᤽Ⱅ㤬䏰價緙㛇唁檚ℿ勛伍ݭ䲨潝娗㛻࣢縞嬸お笧ƌ炂弐ےᲒ侣罴江䣰䍵椴㘾䄧ਾ䗩᜖簙䴈确伬᩻⣿㵫෤Ả拧甿病凛᫺ᢓ㊣狔瀵宒△ᑁ忣ዲⰹࢊ૫媁⧿㹭㸗硘ཬ掖ස傡挋䐊ᝊ勁䯷侐掃檭たხ控౟勁翧槉ᒘ熵嫢ᣟ⪣碖翸䞜ය␬䀆僦ដ女櫑䞝梸櫣ྮ㫵磢㷧眴㢡滦ᾉ嵒⇊㬤櫈皽灯㙓䃲㵥撤夁䎲䐈梚ዒߪ᭸狃呯㩝㤁䌫╏奌击嗉⒑爗⮾ῤ欽࠭䋵č㸍哉僾綦଻㷔刄扼Ί䙝疮㕻ᄓᎥ๢㷉羧ဌ姘ڨ㪪櫯⭣㎮懸ᔟᶄᓤ㝡屧㖋濴Ẽ⛗潐煳欗ᕐྉ፠ᓿ凉梋␊㒝挞⟶淰暽瓗൜ჩ䷘ී庉睇о惔Ⓟ殍ᰄ犽崖Űᝫ卨矰㼱磇巬᷁燯✋ⷤ本祬緵⾅䍕琦㌡嫇帹粒䧟䛩栤斃皮㶲ԁ卍▘ㄩ歇⦾⛆㪫⠆漧ⷓ᭮㑕䴄䌢㜳捞庆㴽㪏冢Რᣄ絃㌶䙐唘揜椄㉩掆⣏⪅姭⟌滄牝㜕㭝㞯㏺檌㑪峧⚿ڃ䦳曁ᡘ沝幮撹೴緱䴩僙䣆䘏ᛁሒ䥚䘱庥焺咣ឋ⒒矐已৚⣦烐㉾૵棹Вⶖ吃坱䚚睌䙐凚ጮ墵יଌプ⥥⮔呸्崻ژ愎瞭ᬫ磻ム䳫Ᾰ毳ಮ個ⴖ⎳ི᳆䈇䶽៕妬窧Ὗ⚓ᳮ筝并捆丮㪙焇Ⲍ㏸欇曕ᡤ縝摤ә㾎㏮乎べ寇歕⺄ᦪ柝᳨炳ᷭ壕㊆奭䰮㗅䔻綏ڐਚ珮᫜滾ᯯ㹗⊏䐌倌㧩猒䜼♕凄✉ᰲ昭ݵ想㣸厬ཏ彥簧Ἂ㆚梶ᚩῌ睃侭͞ᵨ⯧佺㹅缷⬸璑様笌彄柣䓭员紂⭒⿢㼅䧧ṹ▛妣⚜幍⃣㿭睹勱玬Ⲏ㘡圆穿㽸䧉䜒ᶪ獍湌ዜℛ㎎ᙹ㠒疶敽妌ਞ晹᫪涳㜶狝櫿୉䲓圞䔚╼庐㗫䠔ᱏ⁙堄Ó㐯ᗩಽ媱䜚畼懓㦺林淼痋ᣏ毵择䍜ⲿᬩ猲絻曎ጏᚦ媄撋免䛝ᬞͺ侦㭅慷ࢽ⻑▴⚽ᩩㇵ罎γ⬇Ⱋⲃ墕眦ᘽㆅ嘖ᚬ崂擫嫍❾㋷ᎅ྆㓅傶㸌斋ᜌ圜Ჺ絓ᯍⵕᬌ毄࿞ㆭ䁖儸⏖䇕ិᱯ偋浇˖峤ᯀച㷙獶养溕⧤㝦幦泫䚭凓哧獿睨㠐䙷䆽掜㘀䮼奈氋ˍ楴⫿欫⵨㓼紆⩽纍㘒櫑ᮀ筫ヌ䞶磩氐渱偱粆౹⎌᧡㙃ᣆ挃段൒笉尗乻ね榓⨻碘ᆿ堄夯䌓湥動棯珠溪㹌熆瓖ⵕ㼞珫ᩄ⎣⛕㡗㊬᮱〚㴵悇杺⎜ณ㟴ᾚ桻摬淝潤涑ⶩ㴙珗剻᪛疥㞞够㥻姬؍ℕᰙ䲂㨭䟆曼䞘㈈盁嶮石㫬Ꮥ曧ୗ囝㟭屻⣽㦓᷏ᝑ廜碋ᅌᷟ仹叮溔徵啇》ᎇ猁㚝嬜竛㑬槗⼚毡泧⸆哆㭹䪊ᷙ➺溦緛墎㧚㫲㯐ೇ㦕坷㱺▂↪眾堥䲛寯㊈眀篩䶨㝍幷⾿瓜丟噎Ẩ畫ญ㗖ܕ筌泩僵凶۸ᦊ㲤㚛墾瓫缌ⷞ绽欴ข對桇使ྎ秩瘿ᦶ溛挍ὓ缘෥⾛㽩崇徿⮀᷊噜櫾毭弅䏟ᦓᯚ濵㛭卶儔瞜縝栀㧡焧㻔ג䈇㐖倊ㆣ噗㧸疃咬癟報窵ㄭ擟ᬗ宵漟敭嬗㗹Θ廰༦ᦁ愋䠿࿞曧ࠃ敉圣睺࡛瞟䎷晌娱稥䝖⧑焓簖⹨瞝䟶䑚羄丙睓ᰞ祻爽⯔ᔟ实⸧㧝䍖㑊Ƃ儊䣅欢穤㪦撏ᝧב橍⎈㋛災⯛ؕ㬰կ䔫別僞琸䖸⸻哢橯▽ᯞ⊢Ĩ已০᜺䣞兺憴⾱㰃ࠡ繓冕ܞ⯑ự爻崽察凸祽电ၦ盫㌽㾙䐞㟳媑梛ࠌ䟔笌㐖漐祍咯׼ҍ渙㚘椒楻䔾ῘǦ寛垩巍婧恚ו巎༵ⷫⴛ⎍窐燶䝣᳙㭃森摜㾖淞某㠹渋ᆿ⒑㈅導溷㨍壳啎ೆ昅垜峊獻乵梘㑪緛淏寕绝㭙ಝ厣个乙烫掏窙㶿߂೨紞痯䉘咅㷿尌㧦懫㲍᳜枇箏Ṍ熊桦⭜指⇱㛵娦翧ᨾP漜⭰峗㌫伧⟼焄珠橭庹畛஼岙㜊ߎ೸綽䆺相㴙ஹ侾㺾纇⌇应娂尅泼繓忮ᕽⶓ㏐⩖屽䦻ᑽṗ䓱笽ῐ痳壺䙜⌌玶伙㼞狧ᱵ䚛㈆޳ᾪ矿⸮仿愂㨇乫徵泛Ռ涐ǭ㭠Ὲ爣捏͜ᙀ緝⺃嶥敹䌿⁝曯ޯᶸ窫毯ɞ嬉⯻⻤㷙⽛➼௒瘁᭝⵹偣粮皾夀㗱࿪塏ⷙ㪏ⅉ嗲⎦អ翝玗߻܍䰘睃㥴篛ጼ禖Ǻ㮿Ⱚ疃矯䂺ⶎ琁ᙿ墵缷⦌⼇ᨙ඘པ㈍䊯ᓝ▛௠㛎ề瀷ⶾ㒞㘐㞕度翓掏穻䎁௳休㤍拷㜽䵘ᗾ厈࿮纵湎ዹ༖㏌湽婆篅∿玝᳷䞋Ἒ燓烚䖺Ԅḍ⼃㷵櫓絿䎓疓㜭佦盻沏㳚℘㐇杯㳗䇳௽沕䇰瞮岆畝帎䗽㤖縗໇ᴑ疇敿嚔帚坤ތ矕歯⳽概ᖽ瀁㶡瓷Ͽ井Ѕ栈嵻㱝䪏⏺∌氌഼墺漗ᨎࢗ且眥弖籋濮қ匙㮭⾡㹣➛淌殑༚瞵䵽偩放᳸猏㯎⺱㥣湗߷ℒ㷯㝠佱傧巎拞∁罧ན㩅洷⧴慓攏箫涇㉇簏Ҝ缝榬匄糺❧㘿ᔐ㈗➞嚒碞崾毟ᤑ䟋῱妃摷燕厑ᇨৃ廓测䔎䦻䬌䰅伵㶽琓橾⢛◠ᝤ㶞瞑擒౛̜ᷦ砄秲禫揌悛樚似㴌移泗巚✕ឱ㝵壠欗瓾▞㐒䏤忟㼋剾૚笏߶Ṋ楺泗杶Γ嘌去廒眽唿⪙刟㰋漯㢃羷䓼彰氒簉㹒㾋䦾䂬爀䰎Ṍ硭欇៯ᾛ䐊濾Ὀ砍售択昗䍩ἠ对ᑇ儺䃖坴➌៨戊Ⅿま⣩ᐁ䤰巢璡ⶕ䁏桼攈⹌䮳櫩㾙㒰࿃ㆌ㖸㓇ਣᠢ⋻䚖睴狐唷婍僘א丸⺷㉇妗⊕̐㑰籄眥季䥟攒エӕ濏ᠿ沼パᅶఄ罸䑁㛩䕟币捒侴⩸ⵥ喤⣚䠍⟱ჱ㯂䟀媂㔝㻃Ѱ⨧ᬐᥢ挬穊瓹㟰䣢ↀ᳆儺厕桫ьɠ ⡽†ኢ′恄̠໰檱倡❁〸˝伺⭉峆ᨮẁ熟⅌ಢۡ㜔ᒄཡ㻵糗咛⮚⤝弿῏涋朗⥿儓ᗼ᏿漽瞇耖ຝ⤏殠丣㶓牮ੰ☘匴归绎ݏ渦ଚス「˵秉ٰ⶞瘟堃瑦粻皏䳀᜘䠪濜再綅ỿఢḕ敓彵㺱璛皎剝䈑㽂漬絭筵䏮О氀紣渽碷杛擙☐尔࿛祍瀝◭♻㯭倠Ȳ嵪៤ឩ縤價ટ㓤㚾〙व纁ᐨᴜ毮堞㾺絏矏䇞☟昬循绋秗纬㬜ᰒ爫怍⟱缏旎疙⸂㾱໇碹磯期᩻㷿㞷㝎廄嵧筅琋渏丗㒞࿽ָ崖㔉礭㾾啠墻綅磪䇿惢ୟȞ㺉㨘㘕 甼翑㾃㹷綳⎻瓗愈᫿ᗐ簝䐠Ḗ稨濨ᡓ罆䬛ᕻ篾燭楲佯ᖶ䨝殘熗㈀௧㞬⽿㲑㲿梥甿⸿廭᠞珼尤ធญ⭮㿗眸琠ę㿛狄‷絹硴绕䇳窕ᓯ擏䬠櫞␜稙㘗䠰⁐澱ó㹄ϫ禰ઠŠ⛟Ѐ樣瘚株䀉ᮦ桅硣₫䃘䊤t਀■ĸԝ渧堔䰎偋㾶䃂呚З秅Ĩᮣؠഀ秡ᆁ倭悈弻a䃼Ǧʫ窸൏憀✟㤡欜吤株㰏⁙恪䖉㻡䅜ޘฐᓫ䛏㰞依枺‮⬀᷻ො澈庠ɚ穹瘧╛䐇എ焢哙ᬕ⾌ᓩ柌­ᛃ㷰僈໫⊠ⵟ㱡洣㰚〨䐴䡐ㅑ罃ņ͏箸ਝ੠㋟㙡㰜眛氬䀄濱漫䃥ႸèʴࡴЀ⧅࣡尬挦㐨䰺ࡊゎ䂹䆨凒此࿚ܰ㼀䉡Ꭹ㌦ࠧ䰹埵ၥ罓Ƿ糌Ӹ෨ᄀ㽀技嶢䔤徤ᰵ灘炙⃀溏綯㥺生摇䯟⒡䯼㰦ᨯ煏恙䲰Å廣粿㠩熝治䟷㐡纣橺枇倂>ₒ罦ຈ㖦࠘੠ᶦ̀眞ജ㜧䈩稨㿮め䃏䈘˲Ռఘᛐ㫠乡䶢礥栩ȼ瑯ほ䂨ↅͮ۲൰Ὠ⡀模ឣጤ〭尺摊灴₸䄯⅂ݢ㞘ᴠ᐀䕁䖣㼦㈯簰ᑖ徶惧ś֢ͥैᤨ─帊倴૊娬伌揻每枚䈂ᴛ禹獣斨⫀乁ㄜ碤伒琷᷹ࡥ潬床嶼稬ྯ柏ഀ杲٣᪥ǣн俻⢓ᐮ↚䏙кॸᦀ⾰䁁䅢䂧Ԯ䀆ᑀ灧䄋⇰䍬兦੊䌸㕰䎄磢堤ᔪᕨ硖ႃხ助Дߒ२ᗨ⠀䙡瓢大礨氲㑈⡳䃰∙䆪Ѫતᣠケ⋾Ƚ炥㸐ض䯧傗í弟紜䭔ి沣䟰爎儣✻✬ⶌⷰ㟟杰愣ͩרਛ䕀ॠ䟘勣㡓䬩嘻䆪塬愆愿əըߴᇸ⁴ځ尝ᐧ㌮氰⡔ࢋ䂢慀®Ӻ੃䚘⎟᳁熣ឦ⬮㈰䱔Ѱᱚ愺䉋݆㑬ᨐ∐檁⟣⬦弭堰翬梇炫↣䏡ض಴ᮈⴝ❾䏜Ḙᒵᖍ屉緊Ⴀ績䌐㦚ඕ歝嚨焮⺕⑚樨ข嗴宬䃃ۋ尰ݪസᰤ㌀搱䕑垤唭帳呞碃焂ƽ䊭Ԗௐ៸㳰䴲糣渦缪ᘵᑌ°उ㻡΀䐩༢ᵸ⺰梸桃伤璬࿏ɔ⑲ऑᇯ䋛ֆฌᎸ㿐嘱፠㡦ᒫ愲჻⟐⽖䅮䈩Ӛ৮椷巰卡ℜ㑥尓㬋䑃傀依Ṩ䎇ը෼᱗圃ൌ׸ະ堐Ľ扜炏ࢦ懷ʵӒॷ瀓ܠ䨞װ执ᘫ᤹ቍ碅䢯慂䌄䒠ܜჄ【熁ᩢ⩦ȫ⤿ᑀ摪ᑡᅩ⋵՜ಊᗈ㡨劁尢奤䲩攲䉝ゞ⤉ᅶ⎄䜂ᛗ⑘㜨䤁籂樊ࢪ㈌≛烍术ᇝ籎宙࠿扙嫯ᒮ滜怦笒箌扐䡿⃋庁䐚᪑౵ࠤ㫈䚡ᛂ熥㒩帾䩙ႆ⣖憤ΰ䓞ชᚤ㓰灁㳢╧瘫ᔴ剏㲱椄纩⎃ډ४ᄤ⻈幈㵃❤ᐲᤱ橆璚⃳ᅝ⏛ؕརᴔダ瘱⭢๥崗䜌牑梔梺䩌⍽ڙࡺẨ⦐狱∜䲘䠓䶄੃䁤⍒ᇂ㳒稍ಮ䀥䉽࠶䘴ᩐ弐㑋২⅂❲㹟㱲㢌䋳׎䦟⺨䌹㔚䈗吇䧿䋕䑾ㅥᰨ姤䉂慳䤿㽞᪼婉檐㔀⤤⾵ᄘƧ␂䝦ਚᇄがͱ㙢瞦瀬᠎汊ಝ梸ㆯ⊄䚁ೂᬟ唸䟞≃氧竗䈄ై柝朦ȃ⋘筫㘒ᶕ喠搎彣ŧ焪洵࿧㑵ᤝ態䲦݈ྲྀᙸ㍸缱涃来Ҭ崲汄羡壻兦揬䜺ညᡴ㧸掱筢ޙ⚭嬿㫳䂈⢴∓䎘םᗻ朌◀嚑愢䞙紨䠊緿߃佽兡搉嬅眎⯬㙈䝼⿂樤檩ĸف⠮壐ㅇ糯禕ค᪤〰媑ע掦愪戋叾埆炵㘿喺硱ફ枬⟨妑怣⮦➯⸴扆㱯徕≤䐋䒲ฮᄸ⡖㮑奣ᷥ碮眻湍咇悡熦揚䜻࣒᪼⌨共䘂㫻ᠭ爉᱆偬磓廞簫䘟牎ᐧӘ夎Ṝ√玓⸵⹌₂ნ熓掚ؘ琮῜㇘呱埩ਦ宫砵⩛璉碰ㅱ搞䘈ථ៌┟㟡䔃㟧Ꭺ䤷ٗᢁ⃲凣䐟חମẘ≘稑椂ᡇユ̻穅䲿㢥䆣挭چ८ቢ㫨煱䒂ᑄ⪫㰅㙛梖㤉焰Ꮯ硛ਏ撆䬛⋱佢⯧ⶪጺD䲏壍煰ȣ䘎஡ᮤ䄈柀搃⊀⼫債䅂瑡瘬册኏䔯࢚ቜ㈘䯱爳⍦⡩₴俣屩椆৸㆛䙧ಁỈ㽨䳁攭ⱅ㸮收ㅄ汥䔘ㄣ䎌䕃଺ᆼ♺㦑ᝂᣤ纗眇ᩊ⊏ᮞ绒ᎷѤ䲔ᱬ↛㠩惃၇⧰昈巯㲙㝝⊄䉉Ҿഥς㨴ẩ伳僀⾩悲ቕ墏䒮ৣ揿ٸ䭁᜔㾤犱笲⟦ᱪ欼煞䉳䓽ሎሸ▘䳞Ჸ∸佁㪳晄ᩬҳ㉄㒝䣰䥈押䟨䣎ᔲ⿗ᤱ沃獧⑪⼴婒▫斀৤混䖠䣼ᙂ⬷ҩ樝梻綖喂๔碕ӵᄽ፼⚩䓉ᒂ⬈冡憲榦犬炼ⅉ璉ӏ懭ኌ␨䣙᪢⇤窱᮲ᕇ㩬璻楙呯ⓣᆣኊ⟐䢲ᬒ㘸篩Ḳ䍦⴩㒾ᩉ廒Ⓞ暫Ꭴ磤䴵攌Ⲙ忩砍Ȧⵒ笺Ň沟傣䤢䲟竑ি歭噠厑㩹䞧ၬ䘹㥘瑠ᔝছ簳٢䳪᭲☴絩˃െ㹯਽祕剠⃔৷፹❬ॴᠪ┴ጩၲჅ⩯㔹敚੫撾⤯扆✐丩Ცⱄ繬ᵝ濤偓笵䕂៊攘䥴⎽㯛ࣣ扫寸䟎侽⃩涯ࢿ乘ᡮ⓸ঙ጑஼义ᓪ⑴䭉犳畧Ũ犵埱҉䓱䨞Ꮶ⒜䣔ᶂ㪄涩䙲磆瑭傹畏ਫ䔎燲卅⚌䮨ᐊ㍿ΈȲ繇澮炸ᩍ哐棛ህ⍧ߪ圩ᚬ㴴云㐽擤⥩ⲷॗ嶢┊ᆒቇ޺久ᦊ㏀奉⣬䝄眭⬁ੀᗍᒸ瑑≵䖫煉ኪೄ稡㙳塇湫䜻畉牽棂ঐ勭䕟৭ᬔ⁴墉ᾳ⻆⍭ᒽ൘㪘唞䧰倳➗ઌᝊℨ攉│祦䶨ാ㙑੿ӡ⥈厞ᩯ৵ᨖ佴狩墲㔻⭮ᪿ䕘῜⽀䚪ዲ⠌䣩ᮊ⨤澮䯝ໄ䜔ἲⱍ檟擺兑力䞚俽ᾘㄔ愩揲Ňͮᔺൟ᪇棰ᨍቝ⒎乴ᗚ⩴彩灳䭧㱬甿畛䩸擾⧊可⟊䳝᧊Ⲧ⅑ֳ◅֑Է絏濘嬫㈋ጲ␳ॼჂ㾯ॉ欂湥ᛔ匾光檙沎榅ё硝眩洗伿⯾֔拦㼕㑆䄬侨墶䣜拕橈૩摐偸䇚炝᳧ⱥ⦿䋶࿄墮㻤ⳙ禱㞶ᧂ䧽⃞ផ䌚⤨ᘄ懤ڊ瓡樋効и䦮ᙚ㜤䆞塒ᧅ㡯䊽䵗౫礑戔⎏⛲㚔Ὴ㿿㐑挂ᢥᑒⒺ幓䚝ࢭ焴屴⛷෾ᠦ⎨䯉欀υ煢ິ獄㪁䓡㳦Ꮥ碙䠭ᦺ㯬娉⽃ƙѫ䈱翪㡫㒹憬㊟䔂䰞ဠ㦘呹汢ㆅ粮戆糧䚉潵ॐሤ擲䡡᳼㫬䲾䋜ᇅ婪䚾䅏ڌ㓈᧎㏊⠗ࡋᱦご椹䑒憄尗禳㵒噧礊妭㶊晁瑎ᚨ⾠繑⓳⎺巕䬉絃揇Ⲥ奌␘暖俎氦㋈棹㗳掄敪窼獍ᒔ洙⥺総䟆䱋ᘆ㚔窑妳᧧୫⢁䕁䙶⒭廟挖枥䡛᝙әᰑ۲涄᢫ခS粗Ⲡ᧝㍂䟮摡ᑲⵌ娹㇓⋄⃫岻䭁牯䓥⧰抪朝䪉ᣚ┬山筒ᦆᳬ⨽䭂⪜㓼᥯㌮朋঻ኂⰌ糹㊓⟅杮K䵄ኘ㒸∅㋶杴෵ᆖ㱏⡹勓箅᫯ㆽ啎๧壩昽㏲△ౙដ㥫ࢁ毒ᩚ勪焳❁⡆ⴚ㦻勹柝乇ᑦ⥴䤹ᕲ䮇杮↱穚亝沧᦯㌳♡䦛ᅖⅰ༉ࡒ篅廭樵敌湢沫㤨吇⑾䩽ၺ㼕Yᛓ㒆䑩纱၍⺄䓇槆᲋Ⓔ䯍ᅶ␠圹⛳ⓤ浪䞽孝⹣哔㥽吚旲摉ც⤘乙ߒ礆ロ┴㝗⡼沿㧼獧䠒䨜ᕮ⪤滙經䥤᧮憴ٙ亃岯㦤珧⚒༗ᩮ⠌余ៃȄᯪᘁṁ⺓枀㨖揃旑痻ዦ㩼䛩梓㏋彨ⴁ㕇埇坭刂琝䔕䳷᜿啸皩挓眆䯪斸㝛扪ン㨝狾➳䯏ἔ㤸嶩慲悅㮯掼Ց湻崌婽獋ਅ䭟᧮㫜䄙嬓ፅ獩宿筈婸㳨䦔㋯㮲䮍Ṥ㚜狹䛒అ壴β彑婺糋⦣ᑵ摠⺿Ỻⶨ級㻒ᤇ㮷劷浕㾡糺㤮狥▁䣏ᲄ㴜帑怒糄䍪粴ཕٳ㳚㥍牯擟䤏ᯚ⸀䪉㓳ქ惭䊲㵏繺哉䥃牊ݐ୕ᩎ⼔朙დ䲄恌⸳᝕亄梪熋⊴⚲䲯ᷰ㍜戔㔲㰅乭嶺๑䅩ˇ秮爨昗䫀妞゜䕙笓5濮眼潊碓糆㦀剹晏䶛᷾ⷬ檉⌫叅硉偰Ⴠƍ紁׋㉸ߗ猠圧峔搥䫳㈇宑䢻ⵙ嚝㔄票௶䟏䬙拁㗔䘥䩲❆搒̈㱐棏㒻᧴䊔ᗻ乀咞⃼夥ɒ嘄⿩人ペ繦哦禙କ敐⧐傁㖢綥伒̶᰷⃯烞ٰ㔟㦜犱♱䨠嗊㩌碙ѣश䢨嚸絎᧘⋶ᦱஅ栔⦒ᣁⰔ朑䷓㏦䇯纱坝䒆ፍਂ縏柁伣ᙾ㶴䭥毂洶硈↹棃峜䣪䖶ੀ杸⬢ά⻢綁ន瀄敃斸⍛纉⊯ք㈣摱俀啦㨞ȥ໬ህ偊⑶僆㺘᳙禰玄ᙘ⦺杤㸼屹爜ଵ㾩漱僕ㅰ㬬䘂畤晫囧愳妥ж粜澚㑥榶晞♧ᣦ㹍ᄴӉ䱽ͯ嵬䣢㌸媅ौ ⥜Ⲟ䴖㻫ř磻勉毯䛢㦹窽㑹ᖬලⷸ㙱㳽ԥஸᔴ⥭Ⴜ㮢枹ጫ簷⑏༼᝜㹬འ䖽糇昢⸟潶∼耑࣒Љ♏䲳ᣔ癮ྒྷ夫ௗ䚎啧ᧁ▗㛙㖂ʴヮᾼᓏ㆛䲣䗪勓⒵专ᵷ嘘盩䓔缷可⁴哊Ɛዉ◚犳ᠲ䬼捈啄姹斓溴Ŋⱶ੃媂ዠ仢㌭ࣗࡀ宎㎂湙୫Է䯮碹筌⦗沩▾ઝᒧ丠层₂啹↪宇䍋喸᷷ક⋟▏劤ފ⵿ᜱ┢礦穓઴䭏媽ၛŪⴍןᏊᙼ⭚ႁ╔窅ᆲ崇⡋㱸瓅㙸糸㦂ઢ朑䢝ᶪⳒ䍹ᤪ瀶ᨇ๶幟憉ᮀ旿吞ᓵ二喾㗒潦ᰫ䨒㇬ិ㍋妍⋋䗍珨ᓄු庎㻲潙Ꭺே䱉硿擘祾䊽䗺≀曟䶘᫺ᔜ昅従垵ߨ籴჈⹼攜旀૽ᜇฝᗙ♜壥࡜⿆༗།ⳅቮ勅㨋䭣ᜬⲠ喖⩒漙绲䐴橎㹹㓕ᥪ㔜ह䬧ᖆ⸼宙㫼䐅⏫঴䯮♴ᓕᥣ⋻䔮ఎᚚ┟ḙ⛜皅瞫ȴⱍ硶᳅榛纙╄⋗Ҭ⦼僰␲嫅⢓瀴䁈ⅲ余Ɠ㓂斋㶲េ⮌宾㜢纙Ṫ糉ハ᩽壏֎拯㥣፸售ⳗᗱ㲪䳩玪㱦烉♰ٍ祻̗㧭ஔ啢䳀弁⤂侹寫䐅㣌źམ֚ᤞᕓ⌊ڬ⪹津≂䊙⢪Ƈ旪ឍӉພ労㥋઴哽䯿ᇑ⫢䨅Ừ架俩ᑼヌ冄勋㦔ਠ噱⡪庅㚪斵ޣ噵忭奼烝亏㲲㦉⭾ᘹ⦒怙ⷪ䩎⁊䨄涭ŶⵃṤી╊䭤因⮃ᝁ⎬䊥Ã⨇ᑭ䉵૛ẑ助Ứ䪈䐀⻨圵㵌丵䅪男ዌ灿勄䖕⬚⋇ચᚹ⡪឵㺊䬥᮪づᩌ繸嫂喃䪮䗮⭶垔ⴘ寱㪬䏁ዳ䵶᭏Ű擮㢗勉㧀䨷ᖌ乿ኖ㛒劥㵪牴൉翀䓆ᕶ岮敋势ᗭⵜ办ㄊ䎵皫இ๋ᵼ㋐⹮⪫䖩⬞䝅⿂埕㶢䇵歫⸵໊䍷睔畮⪞㦇௘哪⩼剂も䜅䅊ℵ糈㬊㏰ᖋ甗ㅄ欚坩⯌孅㲺粵佫੶睏⎿峏ź䪺橵ૈ嘿䧂巕⫲嶵綫壶้ᵰ瓌䕶⫚喗㈥堄⨶嘭⣂橕༳䕴㇍ୱᵉ㖚⬖ᕽ୼呱⫳戅⑊䔅ᗙ䆇❈᪵ⵎṬ૆Ẑ⬩⑍喫្㺂俵懊㮶栗㙽᫛֗㌄㘀歑啜⩂吞㦊䱕粊瞴濩ᥲ᭞ⶌ櫥㕩⪖啹Ⲉ庭㥔俕哋䝷⇋捿⚠䶚櫂㔭Ⰱ春䥖啙⡪秕オŴ♊չ哚ᆒ狾ἁ⩗攭Ⱬ―㎺犵溋㍱榪搄篥Ꮃᢸ份ᄉᛩ䥷⡩ㅬ浅坰嬋༫⦰ㄣ♵ዉ੘ⱺ ⯳Ẏ䃬卅⍒Ⲵ稑岧ᙃ䦂壿⃪拆咉⤦夽⯺䣕勋䜆䕈๿盛ⶉૃ⦶捓囪⪾᙭┪熅ߊ䲄嬑晾໒妉哾ᘃ䶖➑䤬嘥㕼筕㬃䦅噍᩿当▃粷教㉟攳䯾崒☂厵⦋䟵䫭ὰ曄ե笗甾䫺坊ⶼ嫉⯊擥Ị棄㽪㍵竍絫⫤෷橴㣷ⶖ坽⤭ര㣪毶ࡏ罶㹟Ⅲ櫬㘝䫠㙵⢡厙⨦徹㈓∵᫏䃷䇐ᢒ⋰䕰⮧㥻⣎ᎍ⁒塲᠊ͷᑍ㍻竏⇘⢬ᕺ௽啰殏ᔎ㚦䛕㰢嫵⫌ݹ㛄綁嫌瘋㋥敷⫦ᕭ「嵦滋悴棩噻ࣇΒતඁ䨨㓖⺱倭䀓ũⲒ㬄㟊楱㋔㩮竏㨂欍᜵亁吽⸺猉沓牔巫䚳ແ䖞欘痪ᬨ堏⼡奍㟦檕珋奴෋晴㛃䎁㊩ී⎤嗚़嚣㣚䘭榪剷淍㽹㇋䎊થᕿ檓曥⽾帽㏺昩┺ṗጭ⣴懊扬嬝㗙ொ㕃ⷉ崽ナ沕ᭋ櫷檈幵燊祯䛟於⭺㑍爂引㟋㞵䲂ጅ⑎㵶ዌ।䫲痍㉷៕䷓殣⼊歵ᬻ宵沍坴䓆ᦒഢ稑䰙圅⴦唽㮚瀭ἒ怅緉䓼仒Ϳ䚶䷁欿។櫺响⺪滵喊ᾴ⊏瓷䅑ᵮ᫿攨掊喬泱岳⑼橭ි件糌擳䙍㊜紃൫ᩲ㓌欪儍㹌摵欋射撉ᩴې፫䚠෺⯼㙼榐嶓㩆挭墻䵖⧭䭶槔玆竮䷪橞㑈檂妹ᐜ忭ঊ睕抎綦仂疈紂㕯歟୬溩ᚍ㉼癭秫烖ᝍ狲ᇕ㍢ᴐƵ欄嗢ⱔ崵⾆璅㴒㷅᲋᩻䗚䎀ڷᥟᮝ♔歅嚁⑚籕㦋哖岏敺糛卸⛘畮଩㖵⬀剫⥚湕箻煕痊㳿⫋⍹笌痚䲢ᒟ⩡嘉⏊帕漂࿶Ꮻ˴䗌ᔥ㪤䘉ᯱ㔺⳥僫嬶玭ឺ杕㟏慳盗⭻ᜒ⸗䩽㔺汦嬓㴆篭傺棶窎糽㗘溍嚦ถ娡㔤䴹冻つ䰭煻䠻䑋棻᧖綜暼䶔檣㙪泣楋ⱖ痉⬻᮷㚏⡱䗞掚⊣䴳⮙坪ㅙ喻⅖浍⓻䩖緋嫿秘㎞团㗯ᮭ㘂殑垐㺶工ዊ䗔ཀྵ⛰痝䭠ɮⶩᯋ㗚澁婭ⵆ昕䖪緗嫉⃹櫄⮚ڳ෷⫐㘴欱帕≖旹犻⍷गⱳ᫆卷⓾攩殗㞶淀八㠶乍磺㓕羉⍱巑䕶皧䕤率㚶澽喞䀜䃙»ⱔ禌䳻㫿䭻䍩խ宥㚲唵匮㛖儦⡪⣔慍䫼盗㎑ܝ䷪婤撤獤峽㽇⮕ʜỀ⟏扺冯䋚撋ࣧ䐛喲〆ᅩ㽽क࢝ࠠ巁㐁ᙑ䦙➋㪵ḇ喹仂槩⡿⠠嘊䎆泬曶㋒㮄༏㗪᭠㕮䩣幱㔦匡㼫⟔ୈ䋶緑孢礆涗宒㑞殷ጱ㑦䲵㔒㷕⿈儍Ŋᮀ盌ⶒ᯵㑈桇ᷛ⎰皽⏳ⳕ瞌ᣱ仍殌ۏᗗ⯠᝸溓夕⿶䖽ɛ矔ᆎ棻㏓孹ຨ唴㭃㑊滃哋╪䲔爻䪔牌百τ殐嬉淺婴㘬樜僛⺒瓅吊䚕悏Ỹ珒筴⺻瘆㰐眚⧪敹㛺琕㐊巖偈廹ᇆ䮨欈浿実埥⢽儧㜄哹勛瑔甈״ϖ箕⺰巤㫯ᬈ歫心㨶應柳㓶惊¹䏇㊒⻂䶮歹嗪氚偛ㅶ䎭燊㚡ၮᳱ嫃Ⲗ㛤浚⭪畤汣字㋎瀽瓻ە⦋෴⯍獡⫼܏䬻ۡ溂呮⨎䳽漻䢕㱍⇼ཎ梈᜗ⵚᰋ㙢死徽⾦暾礓⷗ˎ۸曙箝仡唨篖䚽泫妥㊦枽悻᎔紈೹ۅ瞘Ụ⨞᪥Ⓨ棵徫㶖庍侺ĕ窋᏷䅐ދ溨㵫孽㓣洫厕㎦曭簺䶖䭉ॿ痂ڀ㜔㸍尅枷⥫卋⤎攽䣪溕䛎໹㯔㭾箑涊㯦產倝夳▶塝㵚䢆Ẉ緰⯎佷任լ稹㘣檅尯⽾僭⪚ᱷ㱊图ᧆ⦍⻐崢穂皴洔寣㿪缭ⷛ围㬎ࣾ㹫ྒྷᪧᵅ᪼甘炬喡ⴎ沭⪻✔䨉毸篖潥⼛㵦⪭痁歵塷㖖槍䚛曗王⭸ⷎݵ曄綌⪯唧⺕岏␶彥䥋紗欋߶曇殗弊㗻㱾嘱栨毗⢴椽ϛ⣖國揺珚ᾍܫ工ŵ㘟⹇儁㯮憝ᜪ◖䈋寰㟚佺㻺㵿㫓眵減姴怎兴䙻ဂṈ珲俆喅㚪緰ᩯ㕍涏⋗㓮箱痚ᛷ䙋䋿ொ▱缔竽㮅瞦氋像⩞䅝ᤚ䔖㐏叶巋⭻ẽ⸅㩫瓍⢙刧⧾灕ယ朗⹈对巕佤纻ⷻ箇瑛沧喚⬋Ὕₓ墖ㅬ૷᧕坥㌖帔殏瑢⪵凔㈞䍽揚剖ᘏ矼埖䞆⋕㷒㲎瞧௛啛∎倝哳䘔೏⣱旘ᶗỵᶻ⯴瑭漠㮿㦾笝⮛ᰗ愎ぐ໅ᵻȒ縉筧ᓛ淠㨷哺底ⅻピ導忶竞բ⽤ᘋ᮪㘫漁娝⥌䕭䂊ẖ䀿䟷⧑䃢༉緩笀໇樠㿟⹖岝㈛朕砼寵཯㳳О㰕璅ⷶ含㠡䈝庚㈬㆖⎵׉཯庴㴢᩼䠚⹛ᨿ峦峥漛猗匌෴埁䇐盦疯㰹䞡㖁ⳬ㯄௔癚ࡻ㓯ཷ滀⿆䑙咀ਂ㮲⨾奩㉥ソ⊧煚⟉ᔍỒ➂ᾅ䉿⃅Ƥ䄩೰秽㓘⪦羐璠䌀㏝枻❯Ḫ㒅ᇑ▋ାڰ⠴㘹䳃㠡刡愶ᡖ₲籡㪽㮁䞝ॐ耉ࡨឹ妋ᘻ‧䢹ᗊᲉ㸯․嗌᷸㸸ᴘ㠑ᷓ㈻椀〱吰๗ᜟ溪㴺娄⛉䱐玌ᣣ岨ጭ㘾䱗㜮ュ懹Ɗ䠠䊈䐚Ƞᵤ㯰泚璗漐ㇺ䢗ྶዉ᧑ᵚ༳猛滬⏁ྕ亦⡸䴡ᑟ揌儀亪䏙۲㫂ầ暎囁捅⥚杁约㑛冷⠽䰩䂍ٌ撔ᷤ㈈Ć澐ᵠ祀੢㠸䀷籊ぼ䃉⫂⿆Ꭿ匲穣㜋䇁曅扗Ҏ♧໪䏘䛕榑о厳䡸畅Ἂ劬樻㐈㤱ቂᢃ᧤䇣λՓᙨ猐⦹皦Ձ㢣睂䀣⣾糩ᐽ欼ှ惙丞ᯌ㖣❫䖙痒㛂ʲ䡔(Ñ䄭䋮ℛ䟭α䵀㪱㤠仂⼡圷㗉则戶䟏煺᫗Έ橡淣ឬ䪚㦂㩛䨵椆䢗␃⥝ໄܔㄠ៱䩬ᛵ璮敥撥?቏倶⍇Ǫ⎒᪎儨澱搶ᱪ搠䔺睸䒋䝫⑎ၜ挙䘬ფ㘯咚橮؜碮娔⣈㍚ⲃ⇟偫櫙᜚Č㟼寁痒䡼撘ₐ౛Ჷᑙ硱夎Ფፎ䆀߭ӰԨ笝否約严曉ڣᇼ搙䟎䋟πϴ኶ঠ盱嬯ሿল滒♦∀栽䟋ྜྷ痌㵂䏑囚!籭䝤⧳瓳ᛸ掄Ⰳ穪ạ唻ᱡࠪ倽mઠ➠下䏁⩸瞱獨⡧垬㵡繒⩍恮掼㯄⫞‎心ᓁ䳃俧䊖c৻琧堬偃ȏ䈲䆔㉴ѸከႼኖ䈢Ŕ⒏壤恈䣚᥷൰䊀ലӑ䩣⡇噁㴠ҫⰠ⤜璋ಂ䟑ีˇ朘睽ㄕⱦ㒵㝣慗⒁砱লጸè佋界䕤纁ⴳڦ橉纤ㅙ儹䓢v᐀❑碑ᣤ崤箩䎨幆Ⲗу䣣䢒─䕽౲ê䊁ᤜ㑇⡩渳㣱ⴘ怡堣䨹ᐯ৅Ꮄ⛷⋩Ṃ㜠ᒩ䰐὇Ԡ咺⣆劍⤆䧐䡚♆ɐ΂㽧➱决⹆✚䴣ᥖ篸偀ѡፔ䬌䴔၈㟃ᕬ䎳煆ഘ築䠫博┈8\\䁀ƠǰҢਠఐ咡䏢ሣ㊣吵⅗䢟ᐒ✴丙ؒ㷸熠㠰㕦ㅮ墽棥ટ⓸䴔┲㌰¹ᵪ㬤罉斳Ւ疮ဥᕓ㊉僜䂢合䛐䵙ᧄ婴泉殳嶱湮㲹╚䩙┟䑊单✊䱕᪊㋴浐⾳Ɇ牮ʸ⥜છ唈⧅⎋戚䳒ⰺ㜴碉䌳磆悮ኸ䵕᪍ᔃ֍厓⟛呍Ḧ㗎䀠ᤤ᧱ፀ緪༵᡺㔬珑滨Ն⺣䅥祗5㣲偑怠ǵ心笡畗߮䀪凚ጺ☾₴䕄㰲ಹ哀㙠̛攌妺1೿燝灸ȏ䏙᪉۴村千˦业夼ⱂ洺W㥁姃䜄秼ᢼ㬑囪߃檸⮯ᴦ倷砻䀿悁√縓秫ᢰԬ扠㿀㾡ሯ撐ủ砻嘳呶堪晭h˼਄ᩐᾀ⟑㫯的氁‧⿆姣洪䅔®૘㜵⃮棓✍ᖹĔ֩᚟獔姕挲Ğᱶ㒌敹嫓ආ䒠礣损用㨠ᇈ⊩µǴ֨൤ř㛓䆙㫭ⷧ歓ᐰ洞㼳㐕⟭侰ⓖ㹧᫹淓≡⹶ᶹ砳㐢᳭え獇䇊䧧ᡮ㒼漼㨃燇ឮအ䀣ှ㠡栶ᶺᄱ䷾ᡤ㊤沚戠䒆嬈!笯ᦦが⸹烑ׇ⏭ᆿ儡5೧᦬㏢Ñ䳠צ㕼绸㹀ំ敛ি⥟碊䳥᧠⍴暉上Ḕ͜榹姀ᚇ堠漦嵜窇ሷ᨝搃䈚倓᪪̽ࡹ䯓㇢滭洽ᘄ䲊ᅒ爙ࡒ栝俫ᨮ㳌牠⤓疇᫯Ꮎ伃嚏ⳡ姅㏦服ʻᯮ㏪Ù廸⌆盬ኈ㭔皆桕懿ֿ朚ౚᢶ㲸橹耓㾆Ǭᖹ㤧ƅ⳸א猵权事䚮㵴幀⩠㌠㨢ᎼƆ֥ᴅㅔ珀䡓䶇ᾡ㢢捿㺓屨桌䮽啶⺜᳽ב栬៨楐妁㛢籔᷾ࡇ٬⚻㝑準Ԇ䐹珝昩ᑞᠾ㍜爹礓ś⶯Ԏ䍛粚䱜稐⡑⃢䴖᥆㊆⏦⟳㺜婉抹ὑ琺ഁ狟漃㰠硖犻捘泏Ȍ樨綢ὡģ㧎粆汊ß刖〪䛐Ṑ疡憕瑚㖕簽㤿㵞⃦ǥ̫᭾問䵰㔛⻮䢝Მ⠕磨维ᯍኩྑ搎晪箥㈆䐂稧ᾫ䑈Ō卡级ᷓᢈ☐䰄㥂⿠屄䀠捦侣⬛䭗ഉ῱㷘䃬㍇喸ࠏ垀ᮍ岠焢枝៺᭔㸈卶⧗ℇ皼帴ް榯ᮑ㡂⩑疆㴼空⩼ᴈᢓ楟䗢悡់̤归ᓲ眲⭫梶戮扽婖懁ጄ紛嗢竮೥渹〻㒅擝垚樮㻎䑞⏏ዥᢢ䬩ڪ⿌⸈㶴廱岺孉孍憔噏妟ሽ☃䰟ͮⱤ彀ᆒ燶昝殶ᢖ㉻碇㦋㍣旧ㅗ嫥盛డᎠ緞巕䦷夗䒏瓜翊䪐݁浫᜴ⰹᣜ㓧◄⪫況橌䀡ᣙ滙ԑ䘅區ç佪Გㅄ柚佋䕦⣬ⱸ㬥庆㶏㈎㻨籸ϸ径喒৥畃ʱ⹏⼊፾妐ߖ瞐⬱崖⳴塙㌪懅嗞硶ⵎᅽ㱓গ潷○啖㯡㘔墋忷㺘琥壚涗燐߱ࢄʖ▫ට㪿痤ᦖ嵪ⷺ壞⁷⫍㱹ᾇ䔣⬐ཌྷⰏㆊⴤ寵㹠⃵廸玷䛎⹽᫗঑㝱ᘇ櫕竔༖滥㤥㡁䵕⌊椔䯌㕲姆⽷㼏䰄坝⵱漕㉣⦣වᖷ䫍ׯ竕巻拤y捛᜙兢屙㽲税绋夐慍乺᫞榄櫨⇪縆堒㓷楓刊焾䊣ᘺ䨭ⴈ◻߉ធᛂ毉㪞Ⱳ䤆嬟㷮濋楪痎✔ې吸ᬄ̹Ⓧ垕Ⲗ媭㗺秅䲋廷綐㩹⋕ႆ宒㗞⸁㫝㔫梯剏⭆橫᛻宖ॿ⋑竊ჺ猗⭤ى⻄⿅械暵厓䙛೦᥿㝜斏䓦䗎ଐ䟔〗ᵩ晜攫᷀㑧䶬㚿狐媎㕒෹獳欩༏ᤠߨ኱塨㴡Ҏ䚿ə把磴෸瑸㛔ⶅᩤ㖦攫㜠ᑗ澭઺佝ᅮ㕃ฌᬤ䠂⃸忣㡦睦ㄻ⨠洯墿勖Άԅถ᯵ߒ࿭ᮃ㇦歽㮳姡瀡挤ᕙẎ⣢標᮪㝘淥ڠਘפᮨ༰幀䠡碫㰽崒йĈƀȯ܌㼯䦔ⵈῠ红犧撠墭峱硽ₑ⥂䱬ǆ㯃Ű㞻བ㽭ᑹ৖䢅䬚䷶協㛌䴗⸫㫨⽉疠ߠ〠ᙀᣒ沖⣷爋ࣱ㜼涳䓳㴂ᗤ㮨ᠡṁ曤᧕户戩丑䤆㝫Ÿ廓㠈᛭炈ᓗㆍ䧦㧜㸭曫ጄ䁎㙚⊙峱ฆ慰⾻剖罬宽ဩ⎊囼ⷰ寲㘧丕孫㗎儢ࡐ并Ⲏ哾䣆ᮗ│函₎ᅊ汙廋㤈ᛍ殻ᢱӬ磻索急僤悍孾㚜溤䔋㤤楉䔻⼇暂履䷕᎔ഔ淯၀愄渲䍠ӆ綉彋碇剈⃧堈Ḽ唙ⶥ嬾冦泍妰Ӷ湊ᖻề溎䉥棥唬༆䑊悰㜖滕塛㷖植犫滖ᖬᗷ㷘箆܈凐宊㘾湥嬩จױ栀磖梎廸ཟ䞚ᡁᷳ௿㜌渝墝.滍竻㪧ᮎ盻Ҧ殙伂ᶠ宰䠙ල孇ㅮ愩映⑆緯ԉ珕斒籐嶩孊㚲泔䔷㯈Ჽ暻秗唍᛺㧗➍㜉ⶰ㭌䫖泓徧㠆溵玓ٶ抍仾䯐➈䡒Ҟ㭕䠀沌䑗㭎歽ࡈ❧ᦣ䗼扒➕Ꭽ帊叓㛞濫屻㌶楽恛朶ஂ砣堰吴桓ᐠᄟᆗདྷᨆヒ༏᫃䂗ᄌ䀠傧娯㱓᷆ፐ傐₆䖧㠈ࣰጓ⽀樏缣䟘侓≟灴箁ᄭͲ䏯㓒ᾄ⦛共喠亩䟖䈧䠮痛ₕ盚∷己传Ĉ᪛㒖熠ᇾ৛垔⛷ᷪ揮眍瀘䗴ঀ}尻慚Ќဢ毊ជ໱ᶷ富㘧佯夛㝎拍濻䖖㖏ᗻ樣瞔い瀡皣漚Ϟ㞸汝䅡∋ሏ庼傫劍Ụᷔ篰盻澋嬺㨦流䩛墽ఏ凸ෝ㮁㼞␹筺畜Л尯㡂ỽ冫汧䀎矿翓殎㛪緭ࡔ睶溏塵㘙࿽栧縗奂᤺῝暄绤㷑炊䝹泧堠ോ࠶၉ဥ⁆ĊɄtરᅀᲓᴡ☏㴦㊦㐫᜜‷⏢儫濓娏㔞笲䋚ု䐡矸斐⼐Τݼ໠ᶒ壠ৈ祭䏛稗⥘䑜槕㎆曯淭घ眭Κޥਫ਼浱䋤ᯠᵀ濻嗓ྂᜉ㶾ₐ<≲Ŀ㩾瀘ˀ䘯你揾樥␼ɉ㷵ࡨ∀䇇壷㯃ф᪛p娍燻漮儊\"偏情皜䍥弔೾獤⛈ᐠ᪌揾悕澁ᔑ涩厝瘵楨㱸ⱞ璝活׆刽㗵ᨧऌ⇰κ▉ཕ๊ᦰ畮硔ʧ䞝䨿櫼唆儁┉㷁æ䁍硷嫰皾潣䆧⌯娼氠⧒஍ứ䏓ߋ䇔Ἂʠ৾眄⻀粖㴼汙堠ᤗ刎䚀䟁໳渘㲢΁扄ටᵡ䛀竸㢚⾙戛䏓₾࿜ᱳ岸緘ᝈg北愿濻ᇒ㮟⼅㈌䝅昲ᶻ帳媑歽㦞೰᤾ዾ৳㤚⇼όޖ㜪ᵈ㺬ˁ斲奧മ慃⏿㟝椔㈆䑉䜯₃漨ՔĈል敀䵦樏⋿ȴ椅刀Ꮀĕ཭ȸ㰨綢ᓣ疛㔗㘾㡡䟖㸰氬㶯ፙ№ᶋ妀礞玽琛溱༿托刨䤋༔䕧䝺甩⋓䐠羑笱升俗㭯⮣並䀯摊Ѫ䞸ǡ⎠̌࡜ױ䢬㈠⃀甡怣ᔿ䨕⏎Ⴄ©ʪ㯬้渠ᰀ⥯ࣀ敜ઙ+E䀽怪促ƪ䀎ˉ瓴ⰸ瞖ề⬤㛖源ἕ⦪怿໠惮ᮎ㒏䓰ᆧൡℌ⠡淞خ༛ⶭ怬矹硤ȶ௘ል硈吠摭౛剐稫䐶灎恲憇Џܾೆఠ㦀㈠〢淽㯗ᨥ⊻偮怡䃨Ϸ獢̀ἤ⇰Ṡ⍀獛䀫搿破硧〰mưєঀਨ⋢暮䦿ᩙ嚗ⴜ•䧹恇䄀䉆䇤砨淓夠罡ᶼඣ碭怾忙塎ჼĀ䌏҈珹直ᜰ绮⎾Ỿ厯ᰠጽ塈呱伐⌋ބ瞹犐㎰䠮昌ⵙ䠨甑⑈縞摂ƣ•᭸㾹痓淈氶⎽ᜧᨡⴊ娝㐖杖䆧Ṇ䉄ဈ៓䷀嚖᪡ࡠ䀭㺀剆琝ऀ­䇎㽱䄔瞽犇ភ䗣猠暛別秠珮ࢁ亰䂸ڱ㒩爳徇ⱱ¬ჟ㠽⼹װ璕ࣥ䝂ᵃ寷㸡狑筇ಖ⼢㘠狖攘⧷ᘈ惤Ǩ峒㻢㶨纫挷䕧翠悥犜ഊ分叺᝭∕ᵊ㱔磆浳眷Ů搣敟熐㔖⩊厢ᠺ俤弨Ǵ௉牫悷楏䚾絥溞㔇䡅叼傀ẜ㳉栔ෳ绻⽮溼絜㽚࠻廹Ꮮ⍌坸帑㿉揅潫攷弡呼楍妚朮✅硳瀭睜䉑㯘糥暲箳㹀碽‣㆖瞚堥ႄ儑Ŕܷ氹昘■撠䈾睢皛㰰氾尮᝜乥䈒䀞م湳嶷䕯啀籦ဪ㔶䌚秴*➃ᷞՀ૚๫幷景ẠӜᖔጒ⨑帒红⿪廲䉊絵穳乷奯牡畚䦞ଘ樚叾垺临崊㶻ふ樴ჷ⥯橽摛溕匆‵叽៥๽Ή墸҅珳䛷媇嶭絜妖Ⲛԉ௴㮾⾢巑㹺礅漰㰠ᝏ憌仞禒ଖ䘃Ꮿူㆇ湭岷㢠݈㏷䪖᥽㣞ሪᬜ☞⯦埳⿐Õ㨊珥繫哐⧏䪼擝Λ䬘і叅ᜭ⼦崺㶺猑硔⚷浏嚾囚㏑甓⠡淳᝶᜖崱㤇㶅犭䟷伇板ੜ嶗:痢槒㝼坴∳䞥అ稍毷慚೾⭞䘪ଓ䨇撎❟⾊崪㿊礭秋冧ᢎ絼ⓜ⎒匆㘌䯟垒俦屃㨶竅攻繧㍯皽ᛘ㦕䜏܁䯭㭆⺖庴瑆簔橃睻ᙷ泽᧛妑✖槵ᮺ㟳㞭碓㽂羖瓤㍗呖琍⛽Ꮦ!淽䯏寿⻒庩㬶瀭椻炷榎惾旘䎘܊ฐ殿㞃、幭㴮碉稻峷㭗棽嗜掛㔍㗡䰍埦⿖嶹㬢ƅ梻欧亖䆍巛Ω㬝ⷥ宸偶潽忛㾒瞴爠⌨宮⳼◾৳⼖F䷏㝈၃思㰶猽癴冎捼䏚⎝܄㗰㯘㞪⿃尯㭲窭敻缇玏穿ि➕嬛槡ᮼ眦澨弗妅㓽窼ഗ❎坽硙剱弋䫬ࡧ㟬㘻徂ᱞ爍箻拈序廾绞ྖ持ⷤ厱㝣澁徫㿞粭灛琗㦎揾◛㾒㔃☊寍矉漇崃㻠羭殙绗罖秼䧛ᷖ㼞嗢䎬梅澗崗⦡箮旝璀櫡睯ᥛ禙媜᛺ߘ8ṙ᳣爆秥笛罗㰎巼Ῑও㼃縟㰏瞣濻廫㪮灕皧䔗斎儏翙ល἞䔐ߜ㟚測枠秷㖅焋偻尿硝乙劝弚丂ߕᭂἍ帅ᩔѮফ瘯ׇ牟䛻䷞଒恄Ⰸ埑⾞忥㱪璡杬੷Ⱑᩣ勚徖漊䐏寮睲⻊彳䓎㿸ϋ敷拏ෂ䢛箝缀᷾惌m「㶕㪑獍翋犷⛏૿忛ங缉䏠⟉㟟瀆幇㫾粂ᕻ审䓡]㢜涛䜇ⷶ㯶␞倖ֆ㫊ȹ惄⒇㈡ᆽୁ䚖․䠿䐤栐╀帯妞τᵓ泻⚱ʿ୚溘ᾃA㐌柆ᅫἰ݌痆櫓地曯㎏擼㚛ᰧ叱ၷ栍仧ᾁ㾜篹皓壯៯㞾䚟井ᴃ秬珌នἷᱚɢఌ὇抃䨎江睛䔔䊄ۡ氉ౌ噴㻭庩炣沝癃掾߽津瀧挋Кฉଓ䂎㿵㬪狉捧䰠⣎ㅾᐓ䖓启␘䐣ྣ京㺹䊊ઃ滐㎯䬾⩿Ⲙ䣖⬘䠥Ⰿཕ⾜㶰耖狵緧筷᡿ᵿ狼㤟ؖ締娟འ漈㾸粮穝瑇幏ᘿ⚿㚜⶝ਁ㘓䷧㻬兄↏灩穬箧䩯☎瑀㊚ړ刅嗸㎥ᄻᾚ⋦㹉瑨ᓇ劇ᓮ斡卙䆓⨓ᏻѶ侷人㴶㶉珨೓畀߯淂ښ㺟樅Ⰻ㏗染Ṳ徬糵瓓筷瓯䖿掿᚟ഘ娎㨄玵俫俶㱎Ɍ䓾揓懀犗塽啝ㄕ☀໭៳㹆睷ȃ䗮硃焇攻䞿䗿Ꮯ䄕⌊⏣栋俒Ợ⁶ŋ㞓燽䛨䣾џ焼稢؂ਸឱ⠄ᾡ幟㿁砃扻塯‎俿ʜㄛ䘌ᷲ寒⽎彉㹇㼣඀᷷絏沎䥜䂝焛甝Ꮽ㐖⽢Ȃ崄缬站惇彏䰠╞ፚ焮⨕᧵⟑⾹伊㵪糼㛢ᧇ地窿狟媜⬙標Ⰳ涶枝Ἓ㵖㡽策碇䞇㛯嶼㽝欗ᴟ⯵珱栂GἺ޹獓榇秏庱⭜坙猓崒ᐊ宪濔幝㻶Ȝ焜ဓ卨晧⯟炿₢䌆峰୳౵Ḡjḕ憫䨾䠯ⱬᝦ忕㵁㮠ป沓劓総撎婡㋗จ䡉栀瀇ẉᝁ竷⠁滉䯷ᐏ⹿㜡戙➚恋柭྿Ẑ岒硪璵耇狰䁾♟࢛ᤒ丘䯷⮻ྲᛱ㱘缊瞻瞫硏᳾湞庨礐⤴籚៯₸徛徣㪃笽籛䅏祎ן㎙ጜ⸏縔箮ྖ倗ἶ㴁磫盗伯咾纾妚㜕㰻ᐇ砎⿶心ᶖ羬篻翤ハ潁⋞崧଒ḗᨔ垩澲従Ὦ礉甈ே窛嫯㵜᭞⼐ᨃ簔柽⼰㼧ᴊ礹矋灏䇏Ͼ䛟侙庚㘈篢玫澶弒㴹罼玔{磨簰㟜Ꮭ⮚吖噗垣佌ᒌ就稁ʧ楯旗ჾϯㄜᘗ᎒尉⠈o㚽廓㻤㍡洠㕿䆮䒟咝ም刅寯柊ᾌᄬ㷅㧂૽琷䉏᜾Ş↝ᖗ㈍䟼៱ᾕ⽳㵂窼禜ᾯ嘀塾ᣜ㤜朒缍ᰞ៲ཁἫ㱩羳箛煯悏敟୾ཞ㪓⸛⸆㮶⽼ù㸉綍炇慏嬇Ҽ⚜箛ᔑ㐍㨵侬枧⁅㿴翓筋槯䋏≡⺟枘稒⺋栟䐵潠缜缥砫痛抇䡿滯䎾඙䘒㸚᠑垤亷廍㿽續㊷懇攛ⶾ⻟༛洟Ј燱毸亭㾺縯գ紅瓏橮功斠欘ᾝ(緸䧜Ὠḹ羿㱁炈ා篯ⴾ彜⤝紗碇埠៞忠怈縭緞籗樴⣿⑯Ⲟԟ㈓爌〗࿀㟜䀆绂禷祗环墿淟ŝ✙ྑᬜ⟶怘瞈濸㰽禩翙濄㎗ٿᩃ㽠㒟Ἑᐙ濐ྭ弣ώ紅絾ჯ䙟䊾屣禜甦㐟寨埡濶㾧㳔篓癛晷悟ዯ亞枘Нⴗ栈 怒㟵㿎竵稷染伏⦿篜㞜䘝ᴀ篹堃漶延㷽秕犾瓣殨㭿烂㼤㬐㰤⑎綽惼ėƀӏ縡滟䶀⋮瀣氜憒⸑᷹徢㽙㸰缳缉ڏ恗䫷匎條ቘ㴚栊巸␠⠠刍ɚף繁旻橮䨟吜牜箔丛ᘜ徹忎ṡ忋縮矏籇真ᶟ狿圝ጐ吂䯲侫㾧暹㷻緺糝戧俏㳟ᒎ᠛◝┑凹枱缣朿糯粄籉昴ᰠ琁੟溘བྷ㊑耓耗㆕〕⸗ఖ⪑瞗瀓⸗ྔ儔渑䨕㾓䞕搒䔓‑ፕ└娦砒ᐗ⾖耕埒ᘖᰕ䀓劔)怭耒狖ᔑဣ奤⤤ሖ䜐䢐沣ဪ炗ᘒ䬡】ఖ✒ฐⰔ䀪瀕⸑挕䨒ᜒԔጕ气気Ԑᰒ侕‖ᰑ㬕洑ᒒĒ┑Ң┑㨡尗䐔橒䠭庑掑㨢⠪┗ウⴠ暢┓㖐炥ẑ掐洐⨢檒ጓ栩ʒ┒)⬕ᠮ耐䀦ᔤ栫Ҥ┧稠⨧ᠭ堫䀧堪堩Ȳ┓堨⨢⺓树排稠ᴢ┖瀢堩堪㢔Щ尐⥒Ь梥㠯Я⩑悠ᠫ熐樖㌒潔Ⲡڔ攖紕ڑ㰗栖ᨒᔖ眐ଖ簑㸔唒⚗簐縕娑ᚖ縕ࠓ㔑㨔嚔Д⼑Г䠖䠐⠔ἔ漓碦漖ؕ漒⠗䠯⠑树ᬒ栔␕栒弔☗☔ᰑ洖ᤢ砑⾖᎒औ凓倨倮犤ᘓ磦ᘐာ෕┄䰨〪狖瀣⏓℥倔撑睵Ⱘ㷗Ⱚ經*䨖丕瀗✓䀨⌒瀬‬䨗䀪ᠮ瀩渗穖㬑 ḗ‒殒㢑少簑排笥煒┖嘣#䢡ᖒ└榑尒砯抒┕攔怔⾔␬ᐖ䒑㋖氮ᚓ怬ဒܔ吗−氫Ⱜ俖垖耖粐氭㊓澓∫Ꭷ⢑㞗氬㈐࠮ᰭ瀨氖尪氖䀪渕ሬ࠮‪ᰓ䈨䠬㑓圗 䈪ᮕ᎖戬㨥戭䰯怮နိ│/∪我炠炠戯禑睶炢䀤ਭ㘑ሒ琓ሒ㰔列椐఑划ఔ✖〫〖㾐䀮⸑㈖䌕Ⱆ⸔憐㨡栠ʒ䊢℠ェȶ气⌔瀓专㖔礐世横挖儒ᰨ渕ᰨ‪―渐昗渕利ᰔⶒ昗‑戡尒ᩒ嬡尓窡掐簫Ң喗稬湗砯䣡掗⼑掖㐭Э憣䠭⠫ḓȮ癔ⲣ⤦䮡ẓ姖稯䘦ᩐ掤璠⪔㤒⺣༖瀧䣤圦䖣ఠ摗䐦ᩓຐ䘯ᥒቡᔷ䀦┣أ൐䵕☫㝕柑樔㰒攑帒猐搭猒搭ᨖ㸒䆔娓簗㸓イ縕༔㔐㨒伓縒⬒䠗Б䠓⬓吩䐒䐒㐩䐕㐫䐕ἐ䘔琪䘖琩␑⌣␑瘨ᘮ☔Ɩ準利⨕ᢥ࿕纗纐ᨗ攣ƒᯔᴧฮء咣⹔瘣䬓縒湢㈩ᆑ妐਩ᴓ䰪爨Ⱘ沥ਬਪ毆㺠纣吗耑䜖䣥☥向㘕.⨯+〮஑ᰮ挑儑朗娮挔㨭䀭尯㠑刨嶓搓娢㪓⨓潑掔㐪䐬ߒ₠㣡掕ᨦ䟒┗಑ג┐㸢خ൒堫䘢┒ᩑ䐬㆓⠫䘫栮℡掓$堧抡焭ᠬ⚔儬଑掔ᔖᠯ帒┕ᨡ猖ᄩ䤯砨☭棤䠔䘬纔⠫㺕ȭĖ☯㘩␨刓㜕㰔眓瘪㸒ଔอ㸖ษ娓ᐭᐬ伕㸩众縔吭丮吭䠓Б㚗吮⸪ؓ皕⠗㐭䴐栐ⴑ渨栔ȯ␒ᙡᄫ㤯嬓᠔Ԩమࠨ㪗愪ẖ昕బ䄗ఫ᷑Į䄯ᐕ縨∫䀕─┫䙑℔梧㺤㐕䍓倓㶖攫㐐✖ሐ䖒䨨瘑ړ琗ấ瘖ᤗ瘗戭〨瀑ถᖐ樯ฒ樮਑⸐ᰩ☒ᰪⰐ娨਒⸕㔫䰕娬ራℨ羐愮ㄖ㨬఩ࠫ㨩㬔稭Ḗ㰩掗暓⠪暖ᄮ㔖ᄪ㠑尕मȩᠫҧ搫य店䤫⤭⤮㺗䤮应⠮ᴫң⊡尓圕棡ة掐炢䀧並⣢☭ᔂ␪帔瘮㰕⺐ḩ⌤㸑搨ศ唓㸓᤬太ࠐ丩縓ࠖ丫伓夬稐㤩稓丮㤭⠑䘬䴔㐪ഐ温琪琫㤭渫礨紪ƖḬ昣ԯጓ㝔稯洑砖ᮐ删တ嶗䰨翕─ᔯထ㟕⢥☤刡栤ㄡ渢礦倯倐没䀡匪刧匨判㌫戫䄯㔭ᨩ爐瀫猫ᰪ㨮ረㄒ尯ᰫയԪ➕刬㰩尖䠫ҡ䨣⤠ȫ堷ࠑ尔䚑ȓ砨⬩֔䔬㒔簩樥㮶ⴣ宧ᢒब⬖Ȭप洬洫ቓ⿐⚢瀅焮ᰄ堥ሦગ缓娡碖⤯洩㑑⤫ҧ㐮䘨⤯籑Ю䘯笯䐪怒㴨縫⾔凓㌩㬨猨㌯抗妔爩┮爭㌯㌫匮䜬♓敔們攨体攮৷✬ᔭ㐀ฑ〯〔甬ବ渑Å䨕ନ‒羕℮–渐䴬㦕䬮䘫⴮耓㿓洬ᴨ笯㬨枖ᠫ焥⊠捑抐洪眫㊡堬㈬怬䈨䀐ʣ㆓䄐䤗ថ〓༨㶓敕严瀢ਪ⤐㴐⼫氭猨ሬ刪ሩᨮବ愪漩പ圬䬭挮䬫圩燕䠬ت䄭ᬫҥ⬩崮䀢弩儮₡䈫Ἠ纣殷䙕䘭洫ҧ⌭焮䀢䐫ㄮ樥䐮㊒┖᪦㊡㨦渤抡砩䨤ㄨ䐯是儩ㄫ揖᪤㟑⟓⴨㸦ⴣ段垑䂭棡濖₫Ы₨⾐椩ܮ༮㈮䄑⼭䜫㨫ጩ棕┇伨瘢毆煖瘠本ᣔ戩睶催玕札沧朩⨨夗唬Ⱆᜭᰭᜩ瀭漯଩ନ䔑㨭在殕㪐嬯䄢┑㦣䊒┒⤩㜫䬬笪༩䔫怔∔凔ォጬ厕Ⴏᯖ║咢オ匬梠帡炠带皥储◖ਨⵗ梪䀤ᢨ㆖オ犓⼫唪ᜨ朒଩炩尫炯瀨漪‫尩愩ࢯⶐ䤭呣眩…眩栩㰬堡痖䢫㊤㺐䢬䀢䢫ҡ䢮䒭稫耖䢩‡ȭ您ᦰ怬⢭昖⢫ᷗ᢬墫⢪ဗ䜯縮墢撩ᪧܗ₮耖瀡Ҧ㌫㶒+ᒩ猬斐㈓墬ሪ䀬瀪㢫ሬ瀫漫ᜬࢯന掑䬬淗䬫ቓثҧ⴫ᴬ⴨洯ࢯ㼫㼭棦洫⠮⴪ܬ㴩⒭ܬב㈭☠⨦咨爩Ⴋ縯ጨ沢咨ᆕ∪Ⲭ帯㍗ĩ倮墢+沯䜓札唬ᜨ㒪炮Å娨尨㨯炩漪ࠬἫ᜕⮗搓刯⨗㪒┗䴪笭第栕㼭Ъᨤ᪥үҫ提㚓㬭㜪㢔笪崯©尔䐩稩ȓ䀣缮悮ģ℠怡₨委₩⊭⊢稢⊭砫䠭ᨦ啕ᢖ瀡抦䘯披$ኮኩ䲮⒯㐆㴭樕㴫␯㴨䚔☐㸐᤮紪᤭紭ᤨࠐ̩ᐮࠔ个夨含㨗⬒⼑䠗䠒⸭䌭ⸯ㤪⌭渮礭⌭礯測㊨搔挮ખ搓㠑‐䔨ᄫ䕧☫ẗ㺒☓⼒⠭粬ᴢ焫̭⬐䐕㤪纑秖㼒ࠢ帨⣂⪬挩Ƒ帩⌧Ƒ᝖ଓ䆖唖ᜡ㤪䈑䈒紣↔ೠᆖ惓ഐ窯憓䈗悬縬ⲯ焩Ჭ䈭ጯⲫႬ沮耗ڪ耕沮急ᥔ⼨)爭䚬⚮䵕⼭咭క⨨℮瞒岨ഫ㢭岯ℯ岭പ愭⪪Ἢ碫➐㜩排䰁尖儬☩ᴨ⠮粯㜮Ҥ䊪攭天砫䶣䠮ㄩ䊮堫䠮Ԯܫ䲮ګܫᷖᲯ⚫ᥐ向澔∭厓⚩煒狐ಓ垓嘖㐓⧖璖厢〪暨ᜩ暨炯〨㢩ᜩ岪℮ഩᚯ漫ᚩ圪璮Ἤ殑稯ঠ䢩㚥楔簫㸣…ಕЩ▒䐩匠ӑ少䨦᱗㺪⒫ᴪ坑掐砨ㄡ尗纮㺬Ʈ㠮ⲫ!Ү粭ᴨ䊪䆫梯堃ኬԩ掔榐ᬭᨠ犢䐬䚖↭↫⬨⸥㮵⺪憭⊪昑砫皩嚯䊬⊩少䒩㟕ʭ䢩笩㚩᤭Ю䲪ಭ璯籗ƫᆩ挗優䂨ಫ䐨㚯圗ล⒭怗⒭砐ᒕ憭Ⲭ䚫撨沮墠⺫冖攥崗垒朩㆒䦮㴐徒⨨溫オ爖溬ℯᜩ䀭ᚩ㢬‐㲭Ḯࢩ➑燗∬↪梒䤫†炡䨠⨡楒䐨悭ಭ棦᱓↨⸧㤧晑掖⚐㟐ߓ᦭纩ಫ⴮प┓ᰔ砯ಯ籓㚮⠗ʯ䢖㒑䀣ℒ㘕欮خഐ栯㺯㤠ᬢ礡儭崨⥔欮൑粮䪯⤮熨娧䲯枔凒渡撯䈪亭┨į䦬攪༤㌨璐妮᢮ᏔᲩ㒢㪖笠栵ᆬ暫玗咨漬㒬㢯溨榨刨䬩ẪࢫẬ嚮ቓ殴ゕ碪ៗ䙐⊩㜑偣欨䆠᳕庫ҥ嚫䴯璭棤㠖༧稫ඪ抭ؕㄪ汔᧓ʫ䢩冨斨⴬ㆯ㴭焩禪笮ㆩⴭᨧ禭Щ㠔砮ಪ笨ຬ䘩皬ᆫ㠪熨⢫熬ጬ凗喯䙕匢㖪࿗ऑᘖ亮䣄綬喭ᆪ毄㌭Ԥ愑䦬氨ⵓΪ玗㐒⦩㖨岫㖯暮Ԗ㒫瀕㒪ắ㒬㲭᜕‫懖投妪䏑᦭岢䰴₩璓…ࠡ滔⚨䆫妩堠֫稤礠㺡㰭䶫▬⚢䐮㐪䐯ᆪʖ憫Ϋ冪炖玨䤨ᬭШؠப⴪炐㴩ನ厫↯ᬯ₩ᶨ䲮憫㌯ᚐᶭ㮷删⮫揑濒⮩⮪崪皩掖ಗථඪ碗⠭栨䢪✫䢩䆨甫䴮嬯刦Ⲩ崬樒壕熨ग熩㋑䎫妐伯綮ᖮ◗厮ᒬ梣㮕楐咬㞑犑咨⎪溯墨ẩ⎬疮榬圬掫榯疨宓搗箯圫⠮Ʃ掑အढ䐭攥ત㺫栨ㄤ縧䬓஫ҡᨤ㷕ᢐ归㎪䏑嘧春嶪䊫⒖ឪᶭ禯渮ᄯឯ㚮ʨ眪助熪椮㜗樖瘯䪯椨簖搪簑紨༐ᐩอ唗ᤩ犮̯ᐨ䠕央甖䠒ભ吮䌭ન〈庑⠗侫⠔礪渭粯䌭䪯䘔瞪䬤Ԭ休㠕⴩挭䞨ಠጪ怭᎗箮য⢪䚬梩㒦箯亯㢴⺮ᾕ䦨֓徫䯔琐紓ᔭ椖瘔㐭刑唭墬⎨⮔䰕夔⸒਑ة娯ギޭ㖐⸒唥甩j漭⎭朗⎭㢩疨璪䬨đ䴬卓栬ウ䘠礑㰪ʡĥ➫宦द恩㦪ব粮纤㨢嬡樢㶐ȫܖ઒䐭夲ඡ砯ㆯϕ厯प冨ᴩㆬ㞬֭ᮯ涩㶭宩斪䄔噓椴澖┪ᖨ✯ম㾬㊑欯循㐔㾩睵㲨䨩ᔫ㾩琔瘕䨫紗䨭▖售ఖ⦯䄫⦭㔩ޫ瞓ޯራ㒭炪掯尬䴬➕㲯䞭灯尕㞩䨭椨累㰓䚔ᤫ眓搫紬犬㨖犪̫ᐪ弫̬侫丮侬㤭檯稓બ⾫漐礨㐪礭἖栕䘕␔澨眒䬤⪭☦⪨ᾨ塪䡫䕡ᲨƑ媨溓媭笢⚣帯ᨒ䆑㪪༗㸮ຨⲭຫ⑯ᾭ播࡯撮徫⑪毀ᆭ箮扐ᆫ⤔䨪⡯ሑ⡨售▔ఔ桯䎩ᄕ㖯羬㔪疫䁪യ朐掩ᡪ䞨嚩䞬➖䴨庬斪樐㰖椩⡯塪澭瘮瞯瘫㊯瞫眔ᐭฮᐮ⪨ᚕྩ硬䠓硯夨⸭侮Ѫ⾫䌭䐒ດ䪬䑮␐澫树ⱬḮآ挩搐碫ḯ椧⑩㼒媩㰗媫摭䯗帬̬㸨⸡炒丮天ᑫ⒯㶫ᷖ㑬京䤐Ψདྷ昕Ω瀥嘐㾪䎮䣆堕Ჭ沦ᔫ㴓㑩䨬瑮刐桪̕瑫咫羪瞔䌕䁬ᡨ⁩榪榭ᡬ碪䱭䔒≫㲪ᄬ努斫┕填劮Ɐ䑭ⱪ㡭㊩㡮᤯搪汬ྫฬɬ瘥犭縖天丮ᱨ䌭ᱪ㤫侫演屫⸮屨␒䪪䑮⌭䑨㱬物㺑缔ὕ五瘦Ƭ伖欑⑯剩堐檭瞥Ẑ窧ẕ橬ຑఫ㶩ᾫᷗ≨䚨徭ম䚯㮮ᩯ䚯焯䬖༠㟖⚨䄮微耐穮㺡)㴔⡮琗㑯ᔬ羪唬ቭォ桫氓ቯሮ౪ᚬẬ⁨ࢩ剭㨯Ậ䕗▩粯ᴬ皭▩悩㉫宨㿐㮭ڨ⨧穪穬呬ᖭ䉫㮭穪ⲩ᙭乓敓瞥ᢦ穭喬䵒⚠㙨⡮扩٭扯ٮ瑬䙯Ცެ氕䙪㒨剪ମᡮ㢩♯榪ྤ昗Ḭ㉬稠ȩ尐弪ㅑ尖嘥厩᭐䏒┕㠵⹮塬椬帕劭␨物䤬紩㊭瞨汭簐ྯ紨硫汯༐ᱭ̪ᱯ㨑ᱮ稑યᱫ䩯પ⾯Ѭ温䑫⾫ἕ⾯⌬㱬搑㱩⪭Ẩ亐籨媭㼗助猕帯籯Ṫƒ㸩ɫ犭䮤⮧火䔬噗噭氮Ⴉম呫঩㒦Ⅹ∮䒯婨Ჩ㌮墦⮨㉫㙯㘖⡫٫䨪羬⨪䙫猫⨫桪౪๬尪♭榫㱯๬ḓ㝗婯―慨䢯縢垨㼫弮猩砩抮ဠ䘤₪५⬪䮬环掮ሦ渦宨␪湮␫㞪瘯␩繬㡬簗%搫牫㡪ᐮྪ硪犫ྩ夨પ侩听Ѭ⌬㹪⠗䩨䪪⩭屩礪繫䪨橫厮ᩯ橪⠗昢℠ᐩ㥬ᩩ洐㉨樤檭緒ᅩ⣁㥪笐䉭婬噔ᅮᩫᙬ伪吐没իᖮⶩ痔㑩剱䕩㾭㑨癫劫扯⡮羪桬ޫo癬౯ቬന♭౬ㅮ剨䱭⁭䱪䠪嶭㠑嚩瞪禫भ垨ᶩ玮禯乨䐪ឫ嚭ឬ㰓य垨ṩ啮瀥⊧冭棤㴕⊠畯畮纯₯焭な洯९'焬䲨ಯ焩ࠔ䘨䘦ಒ⊯稠⵩ᗗ砨⨤綬綒䠯⵭礥䀡普ਖ५䴪≮᙮丬粪ᵮ൪䂒ᵨ帣┡掑䷕ⶫᅔ㜯缨⬯ᵫ䦢¯稭稒┑ᨥҗ砫ᶬ粭⼓奤䥩甕ᢕ५䴫絮䵫ቓ絪嵪⊯䀠嶫溤ຮ劫㉫ຢ䀥䐥砦ڣⱐ╪祯㞭\"唑䕨ẖᰄ㷗ᢖ橬窧堕捫ឨ፨╭澨啭幮ء捯⬗猓Ⱬ碥攑繬କ牬㔒੬硬俖ᾩ༪䉫澩ⶫխ㮫ࡩ㒠╭έ稓䕩睷⬒ٯ㙮䨩╪癨⨩瑪兯⼨౯敨ᡫ敯桮䨓౭๮ᕩ掫⩐环丩涮冩֨硩尒₧煮㉯ ⍩椭帖⥪紪ṩ㍬汭㪪業楨夯Ṭᱨ侪卮Д䌨㹬䐑ѩ㐨奯ؕ⩨繮䑪亖繬牭勐ᙬ䉬噗⬑䉪伨沤ഒ傪ኮ䡭攭≨དྷ堮ኩ㑮٪䭭␭╨八䭭癪敭ረ๨疩⭪疩๯气歨㰩燖㥪垨刢㺪婫㵯籫⠭㙭ᠮᰂ᭨䶤▫䶮䥫垬ᶫ䵪䲭玭᠐㦬䥯↮Ԫ䐪㩖ͭᠫ㸠ᵪ䤨ኩ❪䐨㈭宯᭪ⱬ孫奩⥩瞫⥫瞩Ṩ੫Ṫ縑ྮ确幭㭬પᥪ䌩䩭᥮䐕ѫ㐩屭⾮䪯⾩奫䑯湬坭㥬䶓渢ཬ婭䖬侨㬕Ԭ獨ႪⅯ䝨㩪周器୬䵖罬䡨將ʕ煕୭厐⸧稡ì╯❯㾪瘗ᅨ䙫刖桮六暨ᝫ溪ᝯޫޫ๮䞨乯溑Ģ稦乪㰯⁫簭㕨畬ၪ垨缮啫啬斯ϖ眑ᠦᖕ䐧ᦫ䍩㞮湨瘭湬⽯湮⽯Ɑ孯⽯孩汮楩唕੩̯੭硫㭭⬗幬⸮Ὡ⸭Ὧ⸬奨彩⩫⌭奮弐䱫惮婯宯ݨ⯂ᰆì璕Ⅼ㩯Ⅾ㩭呪棬栶垐䃯ત⬓î䣄棬ؠ別伐䭩ᅭ٨羯䃮癬⃬敭⦩䙩敫䙯八岬ᕮẮ⁪㲪歮碫ᕩ啯䘐䤬஬ᶭ堣嚕᭫灭ᑭ斯ᑨ尅ᣩ罯᙮䝪Ჩᣮ壪狒埖≩䡪❪㯕⳥壭ᔭᅨ㣫⡮杩癭羫癯杯㣬๯⃪ᡯ⭭ᝮㅮ惭ㅩ䠡⣨ც怡•ⵯ両檓稬䘮㊡⊒⵮犣浪℧撣㕯儮㕩ӪӮ砪僩睩䥪ヨ娧佬捨㊪⽮孭⽮Ṫอṯ㡪潩楮㭭潨᥯硨Ὤ筨漒㹮䣬⩫筮⩫屮彯⩪⣭哨㓯֕⣫ݪը⯇ⓨ⓯ի䉮擭ƣ䧑㠔憫慫㶖䍯㳫❬䭭䃭⡯琒ᓮ㣫瑩ቪ夗ᓬᝬᚭ⭫ମ磬䞨峮㲯㱯䔔淗ᝒ䠪⋪笨岢䠫⋫ࢭӯ啫䱫佩レⱭ䳬㍯䳬Ṭⳮ烮⳨潭⳨㸩੪幮ࣩ幯潨筨䣪筨屮㹫ѯὯ㹬彬繯㹮ݯ湬⑭☑Ḩ峩䱨摮席摬㪨ɯ㍪⚖ɨ㠕䅭嫠Ⅽ笖珓㳭渦࡫䜫棪徭㝗䫪䔪傭炠㟐❬未擨沠㦢櫮䃭糯擫䃬ᓨ⃩羪⃨⭭ቫ˫⃨䋮ᝮ哪刭䋮ᘒ䴪乬㰩⋪㢓㫯籐拪㢒竫揣¬垪憩㥩೯೫ᴭ畭晫᭫拨⥫㴬የ烨ⳮ㍨ᑯ㊩⳨㭬䅮潭楩㭪泫幮ન㋫泫᥮㋫Ὥ䣫㋯䣯屫琨⪨溒摮挨䱨૪籫㼒૮䄡૮⛮☖䅬䫫੫产䅮䓨ࡨ⯇櫪榐㳯獩呬䵔櫪盪毄倐㼯ᣯ䀐ʠ㼩糫壬癬㣭䭮ᓨ嫯瑪嫪⭩ሪ⁪哮䋯౬㫯ᝫ懔ᶪ㗔ჩ厤圓化ᬨಯؠ⧑尐ʢ粪㞫晩䫯怓᷒໭㙭綩䀔微末໨㙮寖抬礤搢㨧ෑ໪㯕㻪䀧㻨⤐仫擯壩᫨˫᫨敮˭ᓬ⭬䋪朖⻬剨䞫⻮愭♨ඬ㑔崖⤨㼥㓭☡尃䠪瓬ᢓ䬭瓩䊮೨絩浬棨刢垭佯ȫ㛬Ⅻ峩绫续⤒䝨䕮墡沔㌩凮慮厯庒绨沥堧庐ǩ扮䭮仨ቪˮቨ䇨⻪䇬榩磩⻪剩磪惬䱬ᄪ紥絯Ꮢ༑㦮煮括僨倒䢣儬湫悬ժ獯矑厮盨梯࿕槭⒗濐糬岖᧮燮╬杩䭯燯᫩㣨瞕桭⃮炬磮ᚭ⻨歯⻮璫懑䨡滮↢ۨㆮ⧭岤ᚣ⊢䐩䨢㪓ᠢ焮㞮斨凭䫩Დ᧫凪㳨沢࢒毄㴔㙯慩㒢◮ᅬǪ仭᫪㣩姯ǫ杬䇫公哭䇬惫ᝯ㧫⩐䝗䊤㕫烩拯ᇪ槬罨⯃◩棭罪⓭◮崓冓䆮◫㶒恪㘔᫬仭燪早仨৮暫旮২ᗭ嫨惯⃪䧩ᕬ䕑端ࠤʩ㑑䷯稣䷭㶫⣭峭䔂痯᎑࡫罭盯ⷯ厖ጨ呯㇨ᅫ淯⪯◩燬姫燯╪ቪ෭㣮敬⻩瀔ᗮ๯嫩羔䷪㫭⑯⪪塭䴬粬ⶩ榠畮睨಩䮨䥬䳭䲯䍨䛫塯リ㊨ṯ卩牯䛫孨⧫烬㭩⛨泩勫潬᥯勫ᱬ㋯泩筩㹭㋪␖奬独⣯ϩ狮⑨䱬塨罩ګᷖ攨呬㗬⓯凩㒠可⪭ැ删㑬䎯储ⵗ㺦㑭擭ᷭ琒姨巯䭯仭˭差䇨ࢯ৫䇭㧨⇩ㅯ㨫挩㫫⁨怔緫寖۪ⶭ۬⳩积ữۯ䥭Ϩ瞪ዬ䏩孮䏩热䏪ྯ䏯Ⳮɯ犪吪䩯࣫⏮曩Ὤ揩㋯曩揩䪭ᳮᛪᙤᏫ☐囩㫭Ꮹຮլ㏪乫獯槮打㏪乪毄氀痮৴߬叔┤Օ槕ၡᠦ₠獖ϑ潕ϐ⬴๐稤ߩ๓㔠⒁湗彔稡២❔䗪廯║߫䗮墤߮寑ₕî㏭᢮䣄ΐᥒ緖䘡‧漣䤣߫ 䟨犢䟩归琣嘫䀠㘩毐䵔埨ଔፓ䟯ῐ怡ㅖ㲤廨撯║矩召‡矬◯֐叐ᷭ◩俬槑殬矪㘩㝕丠⿮礥埨産૒ፒ⒡࿨য⣧⿨៯俩⪔Ꮦ岒ᅫ俬‣℥լ⩑埯漣䌥䟭濩柭࿬ヂ忬༤噬忨㉪毅!᧮扖翭撓矨爡燖悖ลኗ⒮皗╓翯㿭\"毄梡翩創䁉糭┥ઢ咦┣樭傗漤壖濮㉲嚨ὖ悖ὓ䂐稤梡⟭䟴⿴翶柴㎰䁑㛕楡疠僓㗓␵㺠䗗ቑ㚑凱ɑඣ㯯ƅઑ䵐⁏㿬梡䁍䁈快⣃㙪⁏䊦急⁌圓ᨧ┥૑ʠ⸠炧䐡犖皡䟬ፖ恊ĕ恈ᷗ恋卖䮣⣆၏㿵塑⭲嫷滖偎羥偎秗偍ᮤえ๣湵ჷが䉔灋煗ဦ灏罫⣂毀!ᄧ枂᫘ᔨᜯ¨ᖅ姀ᑇ嬽᭨ᒀ˨៨ᐡ3᧴ᭈᖐ砿ᡦڡ᫳᭏⢚˘ឈᖤ䣪䊭橉䅷夐䐆ġٛ䮶ࣰ䍴捘ᛲᇄଛᰞ˒棬ᥐ㩸ᕐ㍸ᚂ⫸ឹᢘᔿ晀˘ᖋ倠)尴楊ᨶ㰷ံ䐴怢簴␷簷〠搵怡搷ᚠ䈷Ẹ 唻㱦∷橢∡¸戶ᐆ䀢ᨵ䍚場光 ⨷劸娴樶ᨶ┹┸〆ဠᔹ㻺㻥羣尪〵唹䀢㼣潙㒸਒∠奄ቢ 欅痻牠᪆䏙氵㘴䆻璅㘴ᬹ犸帵ᨷ攺Ḷ⧺瘶ㅣ຺ืื㺺璁∴⸴砄瀘圄⚺渶⇘ḵ㸴樷帵㗱倠⇸〄ᄶ㓹唸粠竻੡┠ྸ粢捩䬧丵⺥᩠箪焴ᇺ嗺ባባ☷▣嵡䏑儴䴸᫁䴹Ṁ䌸㘀ฑ䌺䅁崣䌡㖹⁺؃Ł儷燄㘑ᴺὣ㫣搫搢䑺㣈∣㰻粢ፑ甡䞢⬳ഠ丑䴠␠璸␢⮹๹殺戠椢摺塺嫡炙Ⴃ䁚峊䔴⌸ુ̻唀䁢ᷩ羣琶㵀收ܪ䴣攴⿺ᔵ䡄罠唵唷ᡸ㔵傠䠣㛧堺଩甶⥢䏆๘⚺Ỻ曻劻ᄴ⠇ᄴ䞹嚹ᝦ摇➸皹懥巙̢ᶥ䢹❢㲢ᤋሠᕚູ䰡⺢〶Ⰶ匷䜠ิ奊䜠㍠嫺梠㍠䀴࠶䀣޹⼋䛋䨷₻⌷紶ᡲ䬵Ḵ喆欵㗰ᤩ怴築ᬶᔹ唹奡Ĩᢺ☴ᷲ然»吴 䄴溄⚸倠Ǹᾠ暺嬷怄挩犻堠Р〄朴儴奈㬶ḑ㬷¸笵砡㬷ྸ䠄䜵ࡠ暻朴⠇朶ᬶ橀〇捡ṙ樺㐡┡庺⪑嬥笵燺Š☠⺡圵㲡≡㟸伵箲珹徣籡漴䠶㘋㼈玈堊欩ૉ㺉䴶㍀਷⠫换㘑瘑㬣㊠␣怡ţᾠ儦ࣛ⸶䓺侣䜴涛翄伷అ̣⯇᬴ᚹ㸦庚伴┋伶⼵岂焴⺢䀴ᄙ‡籡䠆ʻ炴⠅炷⯅㗳䬅歘々ᢶ巺ᓦ搄⼴磻⤶⨣䦺湢笵☴ᔉ☚ᖡ箳⤷埲ഷⓀᤴ⩁ᤶã㫢夶⼢⁸㨨ཱྀ㤶ଢ䕢榠␡礶㠂Զ擢电䔴Ί┷纀ⴵ瞣ⴶࠄ罡ᔷ洷掺唷唶戢㔶崴甶櫊㴵∋岑椵䂠᱊䴷〲ವ攴ᔵ䲴␠ᴵⲴ沷㔶嫘⦈Ჶ᮸䠄礡⢶ᡲ墵欷Ԋ⊴尷油䰅ឤ޻ᰴ岹懥ۛе⩢␶㞻ጥ¢戶䀡኶䆑徻㼵㠹㘈烫汋⪂䴀栴ᬠ␡栴ฐᠵ䋦ᓘⰷ਱䞠ƻᰇ翃確ホ劻⨷怅犵㥹ኵ抵䌶疇Ɫ窷ⲁ㻺劵㰷労㞺䐢ሧ㊷䤷㪴ሴ㘉શ缶ᓣ╩䪶శãఴᔢ䰶㥣䰴⤺᪷笚ຸ媶ᎃ杣ҹ氶㪷翅ڵ㥻樵窴兄娇⑲⺷ڶᓦ䚵娵㌶䕹㊷଴䀢暵䏓ָ核桩根屪䪷纃䪵శ⪷⪶ὢ檴ᅙᠶ曻䖱᪷皶眣嬢ືਠ稱水嘷怅溴⺴犸㸴ᚺ⺷ኴ᎚ặ㰴㊶⚶庴㐴੠㺴଑㺵䏊琷℈嚵章⪵̡⪴䰴檵䰵檴畘᪴ᚳ↷㲺憶媴㊺ᆷ䲻ᆷ翅ㆶ犹䉠 ആ刊ଆ儥䩑䯄⦥䭥䯥䪨籔崢䳋汨獨Ǩ䪩籉᳨Å䫥䫂䯑෵䯥䫕樊ììȂ沮↷⏄⤕䨭䯨⁏沰ōⅈ浭䩈嶺猰䮕䭙ധ咭䯣੭䪽䮃汍䮰䅋ౙඍ䩇玝䬽䮲Ȋ扤䃀³஽䬨₎䨧䱙ಣ䮜䁣䫣䩝䩬䰕ǝ䨵槃䮣䭜䈃䫎涾୳䮃䯳䫙ⷃ䯢屐ã䭪౽䨦䩺∓䩵ᴫ䪩䳝䯍䭲Ʋ+䩓䩩碊௫䮤³ଣ䭠傫䯱౫䭃䭲㧃䩛䫋䭝䮠Ƴ䮂㤛䮒ᄻ䮀淿獧䬩჻䬒䴛䬃സᶓ䯣䮭䫃䬋䯀䈷䭣䨧䬳䪋䫮洇䮽ళ෧䭑涛㎗䫞掓䮕䯳ഭ䩃䯫狃䯯䯭䫗䫍䪗䪏䮘ᶻ䯯䫕栵ǒÛĚ⁐Ą‴₷䭽䨧䳿䩟䮤ǟ䭗䫈⇗䭋ఠ⪍悠Ⰴℝ䪊ੀ⭟䮠⭿䪬ȚⅠ奄⌀Ơ⮟䭫䬰5°Ⰰp⭂⋰⯀⮏䭠⪧䭈淐⮰⩳渐⯰⪿䯿狨⮐⩈⫨䰰⬒䶈⨨⪟䮫䭏䨲䭲㦸⫈⯋䩨⫮泘⬨⯈Ⱏ吘⨴⃕桵੏䮷䭲㣤⪨⯽Ɯ䵋ೄ⬤⮛㋤⭤⯤⬟䭄⩠⪄⮾䴄⪀⯿猲ÙⳌ䩴⭐Ⱄ⯄Ⱁ䮂䅋ಬ⨴⩐匰Ȕ⫕樂,⪛䩖↌⮬⩆䭬⨵椼⩌⮾஌⫕楲䄱૛䯸⩳≖⇜⯴⭍䬤䅈洢⯿涾ଢ⫕梄â⫸⩄⩖⇂⬘䂢⭏牢⫮氲⩁淼⩵㋲⫙⳽崌⫏䪙˰²⬽䱈ľ⃊Oத⅔řÅĸÅā䃨尪⯢⩵㊒⫕椂HᶂµÈ᱐Ⰼ⯌⁺⬲ú⩚⨳䭠⭔⇽䪬©º© d䒡৬㚠湋夠䒡翜䒡ᤠ䒠 剤䁘๤䂆敀&d䃙d䁆d䃄䁤䀢䁤䀥恀ĝᗚᕖ䂕d䄂䁤䃸晤䀤㙖䀢㙀 zᔸ֔ẵ㺵洵耉ྵ皵愮刎朎亵㲵ධ⤎uƵ溰㘴柮㗰ぐ≠姖璵⹙姾窵ဠωဠ庖㼰Ხ㍆ᵦ恎᭠p≠⦀檐䈀ᬠ⬅焆↾浱᭠夡䆰墮羵䗮✅砙ၵ姎梱淠䩠匮姠柮墵唵䣉䙵晵䡵欅䴰斵ߠ≠碠㠠䡵估⦀咠痥᭠估㖦斵䰀ᖵᯠ≠咠嵙᭠ᴠ䃆㶵媈岠㭠 ဠ熵ᣠ㞵墼唰䕀♵䓰䡵䴅ᕹ絵⩠⹵窎乵࣡㙵䰵㍵♵櫡ṵဠ㹵À因ŵⅵ嬠坵ॵ栠慁ဠㅵ晰㼰䥵奵ᑉ極檮᭠յᒰዖ㎵䃆ᷠ䣀啵湰ӑᶵ൵⏠ӵ᭠浵惆ӵੵ㵵⭵熥ವ㚎泵揠傑অ⇖Ʌ碰Ҝዾ栮ถȹቖ㸙喅忖⾵廹㋑࿱勩ఙ⛵䃩癅枮松䨨筑䮹ז礑祶翸⢖毮喈᳅孠俱འ浠⽠Ḱ堀孠䅀ଥ澅䚉✰ᕮ睆ᗐ᧵寠㧵᭠岠╠ጠ㮵燵◵⧵⡰䭥⡀ᩀ岠ᚠ΅巵
... [48080 more characters cut, run the example to see the whole response]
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
{"type":"response-file-analysis","format":"json","id":"1","results":{"parse":{"files":[{"parsed":"[1,1,1,6,7,0,\"expr\",false,\"x <- 1\"],[1,1,1,1,1,3,\"SYMBOL\",true,\"x\"],[1,1,1,1,3,7,\"expr\",false,\"x\"],[1,3,1,4,2,7,\"LEFT_ASSIGN\",true,\"<-\"],[1,6,1,6,4,5,\"NUM_CONST\",true,\"1\"],[1,6,1,6,5,7,\"expr\",false,\"1\"],[2,1,2,5,16,0,\"expr\",false,\"x + 1\"],[2,1,2,1,10,12,\"SYMBOL\",true,\"x\"],[2,1,2,1,12,16,\"expr\",false,\"x\"],[2,3,2,3,11,16,\"'+'\",true,\"+\"],[2,5,2,5,13,14,\"NUM_CONST\",true,\"1\"],[2,5,2,5,14,16,\"expr\",false,\"1\"]","filePath":"/tmp/tmp-485816-fRve9spN2oh2-.R"}],".meta":{}},"normalize":{"ast":{"type":"RProject","files":[{"root":{"type":"RExpressionList","children":[{"type":"RBinaryOp","location":[1,3,1,4],"lhs":{"type":"RSymbol","location":[1,1,1,1],"content":"x","lexeme":"x","info":{"fullRange":[1,1,1,1],"adToks":[],"id":0,"parent":2,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-485816-fRve9spN2oh2-.R"}},"rhs":{"location":[1,6,1,6],"lexeme":"1","info":{"fullRange":[1,6,1,6],"adToks":[],"id":1,"parent":2,"role":"bin-r","index":1,"nest":0,"file":"/tmp/tmp-485816-fRve9spN2oh2-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,1,1,6],"adToks":[],"id":2,"parent":6,"nest":0,"file":"/tmp/tmp-485816-fRve9spN2oh2-.R","index":0,"role":"el-c"}},{"type":"RBinaryOp","location":[2,3,2,3],"lhs":{"type":"RSymbol","location":[2,1,2,1],"content":"x","lexeme":"x","info":{"fullRange":[2,1,2,1],"adToks":[],"id":3,"parent":5,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-485816-fRve9spN2oh2-.R"}},"rhs":{"location":[2,5,2,5],"lexeme":"1","info":{"fullRange":[2,5,2,5],"adToks":[],"id":4,"parent":5,"role":"bin-r","index":1,"nest":0,"file":"/tmp/tmp-485816-fRve9spN2oh2-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"operator":"+","lexeme":"+","info":{"fullRange":[2,1,2,5],"adToks":[],"id":5,"parent":6,"nest":0,"file":"/tmp/tmp-485816-fRve9spN2oh2-.R","index":1,"role":"el-c"}}],"info":{"adToks":[],"id":6,"nest":0,"file":"/tmp/tmp-485816-fRve9spN2oh2-.R","role":"root","index":0}},"filePath":"/tmp/tmp-485816-fRve9spN2oh2-.R"}],"info":{"id":7}},".meta":{}},"dataflow":{"unknownReferences":[],"in":[{"nodeId":2,"name":"<-","type":2},{"nodeId":5,"name":"+","type":2}],"out":[{"nodeId":0,"name":"x","type":4,"definedAt":2,"value":[1]}],"environment":{"level":0,"current":{"id":70,"parent":"<BuiltInEnvironment>","memory":[["x",[{"nodeId":0,"name":"x","type":4,"definedAt":2,"value":[1]}]],["#sink:output",[{"nodeId":5,"name":"#sink:output","type":4,"definedAt":5,"cds":[]}]]],"globalEnv":true}},"graph":{"rootVertices":[1,0,2,3,4,5],"vertexInformation":[[1,{"tag":"value","id":1}],[0,{"tag":"vdef","id":0,"source":[1]}],[2,{"tag":"fcall","id":2,"name":"<-","onlyBuiltin":true,"args":[{"nodeId":0,"type":32},{"nodeId":1,"type":32}],"origin":["builtin:assign"]}],[3,{"tag":"use","id":3}],[4,{"tag":"value","id":4}],[5,{"tag":"fcall","id":5,"name":"+","onlyBuiltin":true,"args":[{"nodeId":3,"type":32},{"nodeId":4,"type":32}],"origin":["builtin:d"]}]],"edgeInformation":[[2,[[1,{"types":65}],[0,{"types":72}],["built-in:<-",{"types":5}],[3,{"types":4096}]]],[1,[[0,{"types":4096}]]],[0,[[2,{"types":4098}],[1,{"types":2}]]],[5,[[3,{"types":65}],[4,{"types":65}],["built-in:+",{"types":5}]]],[3,[[0,{"types":1}],[4,{"types":4096}]]],[4,[[5,{"types":4096}]]]],"_unknownSideEffects":[],"_ambientAccess":[[5,{"reads":["#options","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}]]},"entryPoint":2,"cfgEntry":1,"exitPoints":[{"type":0,"nodeId":5}],"hooks":[],".meta":{}}}}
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
{"type":"response-slice","id":"2","results":{"slice":{"timesHitThreshold":0,"result":[3,0,2,1],"slicedFor":[3,3],"freeNames":[],".meta":{}},"reconstruct":{"code":"x <- 1\nx","files":[{"path":"/tmp/tmp-485816-fRve9spN2oh2-.R","code":"x <- 1\nx"}],"linesWithAutoSelected":0,".meta":{}}}}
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
{"type":"response-file-analysis","format":"json","id":"1","results":{"parse":{"files":[{"parsed":"[1,1,1,15,10,0,\"expr\",false,\"library(ggplot)\"],[1,1,1,7,1,3,\"SYMBOL_FUNCTION_CALL\",true,\"library\"],[1,1,1,7,3,10,\"expr\",false,\"library\"],[1,8,1,8,2,10,\"'('\",true,\"(\"],[1,9,1,14,4,6,\"SYMBOL\",true,\"ggplot\"],[1,9,1,14,6,10,\"expr\",false,\"ggplot\"],[1,15,1,15,5,10,\"')'\",true,\")\"],[2,1,2,14,23,0,\"expr\",false,\"library(dplyr)\"],[2,1,2,7,14,16,\"SYMBOL_FUNCTION_CALL\",true,\"library\"],[2,1,2,7,16,23,\"expr\",false,\"library\"],[2,8,2,8,15,23,\"'('\",true,\"(\"],[2,9,2,13,17,19,\"SYMBOL\",true,\"dplyr\"],[2,9,2,13,19,23,\"expr\",false,\"dplyr\"],[2,14,2,14,18,23,\"')'\",true,\")\"],[3,1,3,14,36,0,\"expr\",false,\"library(readr)\"],[3,1,3,7,27,29,\"SYMBOL_FUNCTION_CALL\",true,\"library\"],[3,1,3,7,29,36,\"expr\",false,\"library\"],[3,8,3,8,28,36,\"'('\",true,\"(\"],[3,9,3,13,30,32,\"SYMBOL\",true,\"readr\"],[3,9,3,13,32,36,\"expr\",false,\"readr\"],[3,14,3,14,31,36,\"')'\",true,\")\"],[5,1,5,25,42,-59,\"COMMENT\",true,\"# read data with read_csv\"],[6,1,6,28,59,0,\"expr\",false,\"data <- read_csv('data.csv')\"],[6,1,6,4,45,47,\"SYMBOL\",true,\"data\"],[6,1,6,4,47,59,\"expr\",false,\"data\"],[6,6,6,7,46,59,\"LEFT_ASSIGN\",true,\"<-\"],[6,9,6,28,57,59,\"expr\",false,\"read_csv('data.csv')\"],[6,9,6,16,48,50,\"SYMBOL_FUNCTION_CALL\",true,\"read_csv\"],[6,9,6,16,50,57,\"expr\",false,\"read_csv\"],[6,17,6,17,49,57,\"'('\",true,\"(\"],[6,18,6,27,51,53,\"STR_CONST\",true,\"'data.csv'\"],[6,18,6,27,53,57,\"expr\",false,\"'data.csv'\"],[6,28,6,28,52,57,\"')'\",true,\")\"],[7,1,7,30,76,0,\"expr\",false,\"data2 <- read_csv('data2.csv')\"],[7,1,7,5,62,64,\"SYMBOL\",true,\"data2\"],[7,1,7,5,64,76,\"expr\",false,\"data2\"],[7,7,7,8,63,76,\"LEFT_ASSIGN\",true,\"<-\"],[7,10,7,30,74,76,\"expr\",false,\"read_csv('data2.csv')\"],[7,10,7,17,65,67,\"SYMBOL_FUNCTION_CALL\",true,\"read_csv\"],[7,10,7,17,67,74,\"expr\",false,\"read_csv\"],[7,18,7,18,66,74,\"'('\",true,\"(\"],[7,19,7,29,68,70,\"STR_CONST\",true,\"'data2.csv'\"],[7,19,7,29,70,74,\"expr\",false,\"'data2.csv'\"],[7,30,7,30,69,74,\"')'\",true,\")\"],[9,1,9,17,98,0,\"expr\",false,\"m <- mean(data$x)\"],[9,1,9,1,81,83,\"SYMBOL\",true,\"m\"],[9,1,9,1,83,98,\"expr\",false,\"m\"],[9,3,9,4,82,98,\"LEFT_ASSIGN\",true,\"<-\"],[9,6,9,17,96,98,\"expr\",false,\"mean(data$x)\"],[9,6,9,9,84,86,\"SYMBOL_FUNCTION_CALL\",true,\"mean\"],[9,6,9,9,86,96,\"expr\",false,\"mean\"],[9,10,9,10,85,96,\"'('\",true,\"(\"],[9,11,9,16,91,96,\"expr\",false,\"data$x\"],[9,11,9,14,87,89,\"SYMBOL\",true,\"data\"],[9,11,9,14,89,91,\"expr\",false,\"data\"],[9,15,9,15,88,91,\"'$'\",true,\"$\"],[9,16,9,16,90,91,\"SYMBOL\",true,\"x\"],[9,17,9,17,92,96,\"')'\",true,\")\"],[10,1,10,8,110,0,\"expr\",false,\"print(m)\"],[10,1,10,5,101,103,\"SYMBOL_FUNCTION_CALL\",true,\"print\"],[10,1,10,5,103,110,\"expr\",false,\"print\"],[10,6,10,6,102,110,\"'('\",true,\"(\"],[10,7,10,7,104,106,\"SYMBOL\",true,\"m\"],[10,7,10,7,106,110,\"expr\",false,\"m\"],[10,8,10,8,105,110,\"')'\",true,\")\"],[12,1,14,20,158,0,\"expr\",false,\"data %>%\\n\\tggplot(aes(x = x, y = y)) +\\n\\tgeom_point()\"],[12,1,13,33,149,158,\"expr\",false,\"data %>%\\n\\tggplot(aes(x = x, y = y))\"],[12,1,12,4,116,118,\"SYMBOL\",true,\"data\"],[12,1,12,4,118,149,\"expr\",false,\"data\"],[12,6,12,8,117,149,\"SPECIAL\",true,\"%>%\"],[13,9,13,33,147,149,\"expr\",false,\"ggplot(aes(x = x, y = y))\"],[13,9,13,14,120,122,\"SYMBOL_FUNCTION_CALL\",true,\"ggplot\"],[13,9,13,14,122,147,\"expr\",false,\"ggplot\"],[13,15,13,15,121,147,\"'('\",true,\"(\"],[13,16,13,32,142,147,\"expr\",false,\"aes(x = x, y = y)\"],[13,16,13,18,123,125,\"SYMBOL_FUNCTION_CALL\",true,\"aes\"],[13,16,13,18,125,142,\"expr\",false,\"aes\"],[13,19,13,19,124,142,\"'('\",true,\"(\"],[13,20,13,20,126,142,\"SYMBOL_SUB\",true,\"x\"],[13,22,13,22,127,142,\"EQ_SUB\",true,\"=\"],[13,24,13,24,128,130,\"SYMBOL\",true,\"x\"],[13,24,13,24,130,142,\"expr\",false,\"x\"],[13,25,13,25,129,142,\"','\",true,\",\"],[13,27,13,27,134,142,\"SYMBOL_SUB\",true,\"y\"],[13,29,13,29,135,142,\"EQ_SUB\",true,\"=\"],[13,31,13,31,136,138,\"SYMBOL\",true,\"y\"],[13,31,13,31,138,142,\"expr\",false,\"y\"],[13,32,13,32,137,142,\"')'\",true,\")\"],[13,33,13,33,143,147,\"')'\",true,\")\"],[13,35,13,35,148,158,\"'+'\",true,\"+\"],[14,9,14,20,156,158,\"expr\",false,\"geom_point()\"],[14,9,14,18,151,153,\"SYMBOL_FUNCTION_CALL\",true,\"geom_point\"],[14,9,14,18,153,156,\"expr\",false,\"geom_point\"],[14,19,14,19,152,156,\"'('\",true,\"(\"],[14,20,14,20,154,156,\"')'\",true,\")\"],[16,1,16,22,184,0,\"expr\",false,\"plot(data2$x, data2$y)\"],[16,1,16,4,163,165,\"SYMBOL_FUNCTION_CALL\",true,\"plot\"],[16,1,16,4,165,184,\"expr\",false,\"plot\"],[16,5,16,5,164,184,\"'('\",true,\"(\"],[16,6,16,12,170,184,\"expr\",false,\"data2$x\"],[16,6,16,10,166,168,\"SYMBOL\",true,\"data2\"],[16,6,16,10,168,170,\"expr\",false,\"data2\"],[16,11,16,11,167,170,\"'$'\",true,\"$\"],[16,12,16,12,169,170,\"SYMBOL\",true,\"x\"],[16,13,16,13,171,184,\"','\",true,\",\"],[16,15,16,21,179,184,\"expr\",false,\"data2$y\"],[16,15,16,19,175,177,\"SYMBOL\",true,\"data2\"],[16,15,16,19,177,179,\"expr\",false,\"data2\"],[16,20,16,20,176,179,\"'$'\",true,\"$\"],[16,21,16,21,178,179,\"SYMBOL\",true,\"y\"],[16,22,16,22,180,184,\"')'\",true,\")\"],[17,1,17,24,209,0,\"expr\",false,\"points(data2$x, data2$y)\"],[17,1,17,6,188,190,\"SYMBOL_FUNCTION_CALL\",true,\"points\"],[17,1,17,6,190,209,\"expr\",false,\"points\"],[17,7,17,7,189,209,\"'('\",true,\"(\"],[17,8,17,14,195,209,\"expr\",false,\"data2$x\"],[17,8,17,12,191,193,\"SYMBOL\",true,\"data2\"],[17,8,17,12,193,195,\"expr\",false,\"data2\"],[17,13,17,13,192,195,\"'$'\",true,\"$\"],[17,14,17,14,194,195,\"SYMBOL\",true,\"x\"],[17,15,17,15,196,209,\"','\",true,\",\"],[17,17,17,23,204,209,\"expr\",false,\"data2$y\"],[17,17,17,21,200,202,\"SYMBOL\",true,\"data2\"],[17,17,17,21,202,204,\"expr\",false,\"data2\"],[17,22,17,22,201,204,\"'$'\",true,\"$\"],[17,23,17,23,203,204,\"SYMBOL\",true,\"y\"],[17,24,17,24,205,209,\"')'\",true,\")\"],[19,1,19,20,235,0,\"expr\",false,\"print(mean(data2$k))\"],[19,1,19,5,215,217,\"SYMBOL_FUNCTION_CALL\",true,\"print\"],[19,1,19,5,217,235,\"expr\",false,\"print\"],[19,6,19,6,216,235,\"'('\",true,\"(\"],[19,7,19,19,230,235,\"expr\",false,\"mean(data2$k)\"],[19,7,19,10,218,220,\"SYMBOL_FUNCTION_CALL\",true,\"mean\"],[19,7,19,10,220,230,\"expr\",false,\"mean\"],[19,11,19,11,219,230,\"'('\",true,\"(\"],[19,12,19,18,225,230,\"expr\",false,\"data2$k\"],[19,12,19,16,221,223,\"SYMBOL\",true,\"data2\"],[19,12,19,16,223,225,\"expr\",false,\"data2\"],[19,17,19,17,222,225,\"'$'\",true,\"$\"],[19,18,19,18,224,225,\"SYMBOL\",true,\"k\"],[19,19,19,19,226,230,\"')'\",true,\")\"],[19,20,19,20,231,235,\"')'\",true,\")\"]","filePath":"/tmp/tmp-485816-eNKq36lWhIf9-.R"}],".meta":{}},"normalize":{"ast":{"type":"RProject","files":[{"root":{"type":"RExpressionList","children":[{"type":"RFunctionCall","named":true,"location":[1,1,1,7],"lexeme":"library","functionName":{"type":"RSymbol","location":[1,1,1,7],"content":"library","lexeme":"library","info":{"fullRange":[1,1,1,15],"adToks":[],"id":0,"parent":3,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-485816-eNKq36lWhIf9-.R"}},"arguments":[{"type":"RArgument","location":[1,9,1,14],"lexeme":"ggplot","value":{"type":"RSymbol","location":[1,9,1,14],"content":"ggplot","lexeme":"ggplot","info":{"fullRange":[1,9,1,14],"adToks":[],"id":1,"parent":2,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-485816-eNKq36lWhIf9-.R"}},"info":{"fullRange":[1,9,1,14],"adToks":[],"id":2,"parent":3,"nest":0,"file":"/tmp/tmp-485816-eNKq36lWhIf9-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[1,1,1,15],"adToks":[],"id":3,"parent":90,"nest":0,"file":"/tmp/tmp-485816-eNKq36lWhIf9-.R","index":0,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[2,1,2,7],"lexeme":"library","functionName":{"type":"RSymbol","location":[2,1,2,7],"content":"library","lexeme":"library","info":{"fullRange":[2,1,2,14],"adToks":[],"id":4,"parent":7,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-485816-eNKq36lWhIf9-.R"}},"arguments":[{"type":"RArgument","location":[2,9,2,13],"lexeme":"dplyr","value":{"type":"RSymbol","location":[2,9,2,13],"content":"dplyr","lexeme":"dplyr","info":{"fullRange":[2,9,2,13],"adToks":[],"id":5,"parent":6,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-485816-eNKq36lWhIf9-.R"}},"info":{"fullRange":[2,9,2,13],"adToks":[],"id":6,"parent":7,"nest":0,"file":"/tmp/tmp-485816-eNKq36lWhIf9-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[2,1,2,14],"adToks":[],"id":7,"parent":90,"nest":0,"file":"/tmp/tmp-485816-eNKq36lWhIf9-.R","index":1,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[3,1,3,7],"lexeme":"library","functionName":{"type":"RSymbol","location":[3,1,3,7],"content":"library","lexeme":"library","info":{"fullRange":[3,1,3,14],"adToks":[],"id":8,"parent":11,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-485816-eNKq36lWhIf9-.R"}},"arguments":[{"type":"RArgument","location":[3,9,3,13],"lexeme":"readr","value":{"type":"RSymbol","location":[3,9,3,13],"content":"readr","lexeme":"readr","info":{"fullRange":[3,9,3,13],"adToks":[],"id":9,"parent":10,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-485816-eNKq36lWhIf9-.R"}},"info":{"fullRange":[3,9,3,13],"adToks":[],"id":10,"parent":11,"nest":0,"file":"/tmp/tmp-485816-eNKq36lWhIf9-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[3,1,3,14],"adToks":[],"id":11,"parent":90,"nest":0,"file":"/tmp/tmp-485816-eNKq36lWhIf9-.R","index":2,"role":"el-c"}},{"type":"RBinaryOp","location":[6,6,6,7],"lhs":{"type":"RSymbol","location":[6,1,6,4],"content":"data","lexeme":"data","info":{"fullRange":[6,1,6,4],"adToks":[],"id":12,"parent":17,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-485816-eNKq36lWhIf9-.R"}},"rhs":{"type":"RFunctionCall","named":true,"location":[6,9,6,16],"lexeme":"read_csv","functionName":{"type":"RSymbol","location":[6,9,6,16],"content":"read_csv","lexeme":"read_csv","info":{"fullRange":[6,9,6,28],"adToks":[],"id":13,"parent":16,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-485816-eNKq36lWhIf9-.R"}},"arguments":[{"type":"RArgument","location":[6,18,6,27],"lexeme":"'data.csv'","value":{"type":"RString","location":[6,18,6,27],"content":{"str":"data.csv","quotes":"'"},"lexeme":"'data.csv'","info":{"fullRange":[6,18,6,27],"adToks":[],"id":14,"parent":15,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-485816-eNKq36lWhIf9-.R"}},"info":{"fullRange":[6,18,6,27],"adToks":[],"id":15,"parent":16,"nest":0,"file":"/tmp/tmp-485816-eNKq36lWhIf9-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[6,9,6,28],"adToks":[],"id":16,"parent":17,"nest":0,"file":"/tmp/tmp-485816-eNKq36lWhIf9-.R","index":1,"role":"bin-r"}},"operator":"<-","lexeme":"<-","info":{"fullRange":[6,1,6,28],"adToks":[{"type":"RComment","location":[5,1,5,25],"lexeme":"# read data with read_csv","info":{"fullRange":[6,1,6,28],"adToks":[]}}],"id":17,"parent":90,"nest":0,"file":"/tmp/tmp-485816-eNKq36lWhIf9-.R","index":3,"role":"el-c"}},{"type":"RBinaryOp","location":[7,7,7,8],"lhs":{"type":"RSymbol","location":[7,1,7,5],"content":"data2","lexeme":"data2","info":{"fullRange":[7,1,7,5],"adToks":[],"id":18,"parent":23,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-485816-eNKq36lWhIf9-.R"}},"rhs":{"type":"RFunctionCall","named":true,"location":[7,10,7,17],"lexeme":"read_csv","functionName":{"type":"RSymbol","location":[7,10,7,17],"content":"read_csv","lexeme":"read_csv","info":{"fullRange":[7,10,7,30],"adToks":[],"id":19,"parent":22,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-485816-eNKq36lWhIf9-.R"}},"arguments":[{"type":"RArgument","location":[7,19,7,29],"lexeme":"'data2.csv'","value":{"type":"RString","location":[7,19,7,29],"content":{"str":"data2.csv","quotes":"'"},"lexeme":"'data2.csv'","info":{"fullRange":[7,19,7,29],"adToks":[],"id":20,"parent":21,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-485816-eNKq36lWhIf9-.R"}},"info":{"fullRange":[7,19,7,29],"adToks":[],"id":21,"parent":22,"nest":0,"file":"/tmp/tmp-485816-eNKq36lWhIf9-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[7,10,7,30],"adToks":[],"id":22,"parent":23,"nest":0,"file":"/tmp/tmp-485816-eNKq36lWhIf9-.R","index":1,"role":"bin-r"}},"operator":"<-","lexeme":"<-","info":{"fullRange":[7,1,7,30],"adToks":[],"id":23,"parent":90,"nest":0,"file":"/tmp/tmp-485816-eNKq36lWhIf9-.R","index":4,"role":"el-c"}},{"type":"RBinaryOp","location":[9,3,9,4],"lhs":{"type":"RSymbol","location":[9,1,9,1],"content":"m","lexeme":"m","info":{"fullRange":[9,1,9,1],"adToks":[],"id":24,"parent":32,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-485816-eNKq36lWhIf9-.R"}},"rhs":{"type":"RFunctionCall","named":true,"location":[9,6,9,9],"lexeme":"mean","functionName":{"type":"RSymbol","location":[9,6,9,9],"content":"mean","lexeme":"mean","info":{"fullRange":[9,6,9,17],"adToks":[],"id":25,"parent":31,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-485816-eNKq36lWhIf9-.R"}},"arguments":[{"type":"RArgument","location":[9,11,9,16],"lexeme":"data$x","value":{"type":"RAccess","location":[9,15,9,15],"lexeme":"$","accessed":{"type":"RSymbol","location":[9,11,9,14],"content":"data","lexeme":"data","info":{"fullRange":[9,11,9,14],"adToks":[],"id":26,"parent":29,"role":"acc","index":0,"nest":0,"file":"/tmp/tmp-485816-eNKq36lWhIf9-.R"}},"operator":"$","access":[{"type":"RArgument","location":[9,16,9,16],"lexeme":"x","value":{"type":"RSymbol","location":[9,16,9,16],"content":"x","lexeme":"x","info":{"fullRange":[9,16,9,16],"adToks":[],"id":27,"parent":28,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-485816-eNKq36lWhIf9-.R"}},"info":{"fullRange":[9,16,9,16],"adToks":[],"id":28,"parent":29,"nest":0,"file":"/tmp/tmp-485816-eNKq36lWhIf9-.R","index":1,"role":"idx-acc"}}],"info":{"fullRange":[9,11,9,16],"adToks":[],"id":29,"parent":30,"nest":0,"file":"/tmp/tmp-485816-eNKq36lWhIf9-.R","index":0,"role":"arg-v"}},"info":{"fullRange":[9,11,9,16],"adToks":[],"id":30,"parent":31,"nest":0,"file":"/tmp/tmp-485816-eNKq36lWhIf9-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[9,6,9,17],"adToks":[],"id":31,"parent":32,"nest":0,"file":"/tmp/tmp-485816-eNKq36lWhIf9-.R","index":1,"role":"bin-r"}},"operator":"<-","lexeme":"<-","info":{"fullRange":[9,1,9,17],"adToks":[],"id":32,"parent":90,"nest":0,"file":"/tmp/tmp-485816-eNKq36lWhIf9-.R","index":5,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[10,1,10,5],"lexeme":"print","functionName":{"type":"RSymbol","location":[10,1,10,5],"content":"print","lexeme":"print","info":{"fullRange":[10,1,10,8],"adToks":[],"id":33,"parent":36,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-485816-eNKq36lWhIf9-.R"}},"arguments":[{"type":"RArgument","location":[10,7,10,7],"lexeme":"m","value":{"type":"RSymbol","location":[10,7,10,7],"content":"m","lexeme":"m","info":{"fullRange":[10,7,10,7],"adToks":[],"id":34,"parent":35,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-485816-eNKq36lWhIf9-.R"}},"info":{"fullRange":[10,7,10,7],"adToks":[],"id":35,"parent":36,"nest":0,"file":"/tmp/tmp-485816-eNKq36lWhIf9-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[10,1,10,8],"adToks":[],"id":36,"parent":90,"nest":0,"file":"/tmp/tmp-485816-eNKq36lWhIf9-.R","index":6,"role":"el-c"}},{"type":"RBinaryOp","location":[13,35,13,35],"lhs":{"type":"RFunctionCall","named":true,"infixSpecial":true,"lexeme":"data %>%\n\tggplot(aes(x = x, y = y))","location":[12,6,12,8],"functionName":{"type":"RSymbol","location":[12,6,12,8],"lexeme":"%>%","content":"%>%","info":{"id":37,"parent":52,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-485816-eNKq36lWhIf9-.R"}},"arguments":[{"type":"RArgument","location":[12,1,12,4],"value":{"type":"RSymbol","location":[12,1,12,4],"content":"data","lexeme":"data","info":{"fullRange":[12,1,12,4],"adToks":[],"id":38,"parent":39,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-485816-eNKq36lWhIf9-.R"}},"lexeme":"data","info":{"id":39,"parent":52,"nest":0,"file":"/tmp/tmp-485816-eNKq36lWhIf9-.R","index":1,"role":"call-arg"}},{"type":"RArgument","location":[13,9,13,14],"value":{"type":"RFunctionCall","named":true,"location":[13,9,13,14],"lexeme":"ggplot","functionName":{"type":"RSymbol","location":[13,9,13,14],"content":"ggplot","lexeme":"ggplot","info":{"fullRange":[13,9,13,33],"adToks":[],"id":40,"parent":50,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-485816-eNKq36lWhIf9-.R"}},"arguments":[{"type":"RArgument","location":[13,16,13,32],"lexeme":"aes(x = x, y = y)","value":{"type":"RFunctionCall","named":true,"location":[13,16,13,18],"lexeme":"aes","functionName":{"type":"RSymbol","location":[13,16,13,18],"content":"aes","lexeme":"aes","info":{"fullRange":[13,16,13,32],"adToks":[],"id":41,"parent":48,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-485816-eNKq36lWhIf9-.R"}},"arguments":[{"type":"RArgument","location":[13,20,13,20],"lexeme":"x","name":{"type":"RSymbol","location":[13,20,13,20],"content":"x","lexeme":"x","info":{"fullRange":[13,20,13,20],"adToks":[],"id":42,"parent":44,"role":"arg-n","index":0,"nest":0,"file":"/tmp/tmp-485816-eNKq36lWhIf9-.R"}},"value":{"type":"RSymbol","location":[13,24,13,24],"content":"x","lexeme":"x","info":{"fullRange":[13,24,13,24],"adToks":[],"id":43,"parent":44,"role":"arg-v","index":1,"nest":0,"file":"/tmp/tmp-485816-eNKq36lWhIf9-.R"}},"info":{"fullRange":[13,20,13,20],"adToks":[],"id":44,"parent":48,"nest":0,"file":"/tmp/tmp-485816-eNKq36lWhIf9-.R","index":1,"role":"call-arg"}},{"type":"RArgument","location":[13,27,13,27],"lexeme":"y","name":{"type":"RSymbol","location":[13,27,13,27],"content":"y","lexeme":"y","info":{"fullRange":[13,27,13,27],"adToks":[],"id":45,"parent":47,"role":"arg-n","index":0,"nest":0,"file":"/tmp/tmp-485816-eNKq36lWhIf9-.R"}},"value":{"type":"RSymbol","location":[13,31,13,31],"content":"y","lexeme":"y","info":{"fullRange":[13,31,13,31],"adToks":[],"id":46,"parent":47,"role":"arg-v","index":1,"nest":0,"file":"/tmp/tmp-485816-eNKq36lWhIf9-.R"}},"info":{"fullRange":[13,27,13,27],"adToks":[],"id":47,"parent":48,"nest":0,"file":"/tmp/tmp-485816-eNKq36lWhIf9-.R","index":2,"role":"call-arg"}}],"info":{"fullRange":[13,16,13,32],"adToks":[],"id":48,"parent":49,"nest":0,"file":"/tmp/tmp-485816-eNKq36lWhIf9-.R","index":0,"role":"arg-v"}},"info":{"fullRange":[13,16,13,32],"adToks":[],"id":49,"parent":50,"nest":0,"file":"/tmp/tmp-485816-eNKq36lWhIf9-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[13,9,13,33],"adToks":[],"id":50,"parent":51,"nest":0,"file":"/tmp/tmp-485816-eNKq36lWhIf9-.R","index":0,"role":"arg-v"}},"lexeme":"ggplot","info":{"id":51,"parent":52,"nest":0,"file":"/tmp/tmp-485816-eNKq36lWhIf9-.R","index":2,"role":"call-arg"}}],"info":{"adToks":[],"id":52,"parent":55,"nest":0,"file":"/tmp/tmp-485816-eNKq36lWhIf9-.R","role":"bin-l"}},"rhs":{"type":"RFunctionCall","named":true,"location":[14,9,14,18],"lexeme":"geom_point","functionName":{"type":"RSymbol","location":[14,9,14,18],"content":"geom_point","lexeme":"geom_point","info":{"fullRange":[14,9,14,20],"adToks":[],"id":53,"parent":54,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-485816-eNKq36lWhIf9-.R"}},"arguments":[],"info":{"fullRange":[14,9,14,20],"adToks":[],"id":54,"parent":55,"nest":0,"file":"/tmp/tmp-485816-eNKq36lWhIf9-.R","index":1,"role":"bin-r"}},"operator":"+","lexeme":"+","info":{"fullRange":[12,1,14,20],"adToks":[],"id":55,"parent":90,"nest":0,"file":"/tmp/tmp-485816-eNKq36lWhIf9-.R","index":7,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[16,1,16,4],"lexeme":"plot","functionName":{"type":"RSymbol","location":[16,1,16,4],"content":"plot","lexeme":"plot","info":{"fullRange":[16,1,16,22],"adToks":[],"id":56,"parent":67,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-485816-eNKq36lWhIf9-.R"}},"arguments":[{"type":"RArgument","location":[16,6,16,12],"lexeme":"data2$x","value":{"type":"RAccess","location":[16,11,16,11],"lexeme":"$","accessed":{"type":"RSymbol","location":[16,6,16,10],"content":"data2","
... [1030137 more characters cut, run the example to see the whole response]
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
