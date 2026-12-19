_<span title="an overview of flowR's interface">Generated</span> from '[wiki-interface.ts](https://github.com/flowr-analysis/flowr/tree/main/src/documentation/wiki-interface.ts "src/documentation/wiki-interface.ts")' on 2026-12-19, 15:07:57 UTC (v2.17.23, R v4.6.2), do not edit directly._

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
Query: linter (5 ms)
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
{"type":"response-file-analysis","format":"json","id":"1","results":{"parse":{"files":[{"parsed":"[1,1,1,6,7,0,\"expr\",false,\"x <- 1\"],[1,1,1,1,1,3,\"SYMBOL\",true,\"x\"],[1,1,1,1,3,7,\"expr\",false,\"x\"],[1,3,1,4,2,7,\"LEFT_ASSIGN\",true,\"<-\"],[1,6,1,6,4,5,\"NUM_CONST\",true,\"1\"],[1,6,1,6,5,7,\"expr\",false,\"1\"],[2,1,2,5,16,0,\"expr\",false,\"x + 1\"],[2,1,2,1,10,12,\"SYMBOL\",true,\"x\"],[2,1,2,1,12,16,\"expr\",false,\"x\"],[2,3,2,3,11,16,\"'+'\",true,\"+\"],[2,5,2,5,13,14,\"NUM_CONST\",true,\"1\"],[2,5,2,5,14,16,\"expr\",false,\"1\"]","filePath":"/tmp/tmp-279351-LlOTjyGE9JpD-.R"}],".meta":{}},"normalize":{"ast":{"type":"RProject","files":[{"root":{"type":"RExpressionList","children":[{"type":"RBinaryOp","location":[1,3,1,4],"lhs":{"type":"RSymbol","location":[1,1,1,1],"content":"x","lexeme":"x","info":{"fullRange":[1,1,1,1],"adToks":[],"id":0,"parent":2,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-279351-LlOTjyGE9JpD-.R"}},"rhs":{"location":[1,6,1,6],"lexeme":"1","info":{"fullRange":[1,6,1,6],"adToks":[],"id":1,"parent":2,"role":"bin-r","index":1,"nest":0,"file":"/tmp/tmp-279351-LlOTjyGE9JpD-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,1,1,6],"adToks":[],"id":2,"parent":6,"nest":0,"file":"/tmp/tmp-279351-LlOTjyGE9JpD-.R","index":0,"role":"el-c"}},{"type":"RBinaryOp","location":[2,3,2,3],"lhs":{"type":"RSymbol","location":[2,1,2,1],"content":"x","lexeme":"x","info":{"fullRange":[2,1,2,1],"adToks":[],"id":3,"parent":5,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-279351-LlOTjyGE9JpD-.R"}},"rhs":{"location":[2,5,2,5],"lexeme":"1","info":{"fullRange":[2,5,2,5],"adToks":[],"id":4,"parent":5,"role":"bin-r","index":1,"nest":0,"file":"/tmp/tmp-279351-LlOTjyGE9JpD-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"operator":"+","lexeme":"+","info":{"fullRange":[2,1,2,5],"adToks":[],"id":5,"parent":6,"nest":0,"file":"/tmp/tmp-279351-LlOTjyGE9JpD-.R","index":1,"role":"el-c"}}],"info":{"adToks":[],"id":6,"nest":0,"file":"/tmp/tmp-279351-LlOTjyGE9JpD-.R","role":"root","index":0}},"filePath":"/tmp/tmp-279351-LlOTjyGE9JpD-.R"}],"info":{"id":7}},".meta":{}},"dataflow":{"unknownReferences":[],"in":[{"nodeId":2,"name":"<-","type":2},{"nodeId":5,"name":"+","type":2}],"out":[{"nodeId":0,"name":"x","type":4,"definedAt":2,"value":[1]}],"environment":{"level":0,"current":{"id":25,"parent":"<BuiltInEnvironment>","memory":[["x",[{"nodeId":0,"name":"x","type":4,"definedAt":2,"value":[1]}]],["#sink:output",[{"nodeId":5,"name":"#sink:output","type":4,"definedAt":5,"cds":[]}]]],"globalEnv":true}},"graph":{"rootVertices":[1,0,2,3,4,5],"vertexInformation":[[1,{"tag":"value","id":1}],[0,{"tag":"vdef","id":0,"source":[1]}],[2,{"tag":"fcall","id":2,"name":"<-","onlyBuiltin":true,"args":[{"nodeId":0,"type":32},{"nodeId":1,"type":32}],"origin":["builtin:assign"]}],[3,{"tag":"use","id":3}],[4,{"tag":"value","id":4}],[5,{"tag":"fcall","id":5,"name":"+","onlyBuiltin":true,"args":[{"nodeId":3,"type":32},{"nodeId":4,"type":32}],"origin":["builtin:d"]}]],"edgeInformation":[[2,[[1,{"types":65}],[0,{"types":72}],["built-in:<-",{"types":5}],[3,{"types":4096}]]],[1,[[0,{"types":4096}]]],[0,[[2,{"types":4098}],[1,{"types":2}]]],[5,[[3,{"types":65}],[4,{"types":65}],["built-in:+",{"types":5}]]],[3,[[0,{"types":1}],[4,{"types":4096}]]],[4,[[5,{"types":4096}]]]],"_unknownSideEffects":[],"_ambientAccess":[[5,{"reads":["#options","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}]]},"entryPoint":2,"cfgEntry":1,"exitPoints":[{"type":0,"nodeId":5}],"hooks":[],".meta":{}}}}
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
{"type":"response-file-analysis","format":"json","id":"1","cfg":{"graph":{"roots":[0,1,2,6,5,7,8,12,11,13,14,15,16,17,18,19,23,25,27,29,30,31],"vtxInfos":[[0,[2,0]],[1,[2,1]],[2,[2,2]],[6,[2,6]],[5,[2,5]],[7,[1,7]],[8,[2,8]],[12,[2,12]],[11,[2,11]],[13,[1,13]],[14,[2,14]],[15,[1,15]],[16,[2,16]],[17,[2,17]],[18,[2,18]],[19,[2,19]],[23,[2,23]],[25,[1,25]],[27,[2,27]],[29,[1,29]],[30,[2,30]],[31,[1,31]]],"bbChildren":[],"edgeInfos":[[2,[[6,{"id":15,"when":true}],[12,{"id":15,"when":false}]]],[0,[[1,0]]],[1,[[2,0]]],[7,[[8,0]]],[6,[[5,0]]],[5,[[7,0]]],[8,[[15,0]]],[15,[[17,0]]],[13,[[14,0]]],[12,[[11,0]]],[11,[[13,0]]],[14,[[15,0]]],[19,[[16,0]]],[18,[[19,0]]],[17,[[18,0]]],[25,[[27,0]]],[23,[[25,0]]],[29,[[30,0]]],[27,[[29,0]]],[30,[[16,0]]],[16,[[23,{"id":31,"when":true}],[31,{"id":31,"when":false}]]]],"mayHaveBasicBlocks":false},"entryPoints":[0],"exitPoints":[31],"returns":[],"breaks":[],"nexts":[]},"results":{"parse":{"files":[{"parsed":"[1,1,1,42,38,0,\"expr\",false,\"if(unknown > 0) { x <- 2 } else { x <- 5 }\"],[1,1,1,2,1,38,\"IF\",true,\"if\"],[1,3,1,3,2,38,\"'('\",true,\"(\"],[1,4,1,14,9,38,\"expr\",false,\"unknown > 0\"],[1,4,1,10,3,5,\"SYMBOL\",true,\"unknown\"],[1,4,1,10,5,9,\"expr\",false,\"unknown\"],[1,12,1,12,4,9,\"GT\",true,\">\"],[1,14,1,14,6,7,\"NUM_CONST\",true,\"0\"],[1,14,1,14,7,9,\"expr\",false,\"0\"],[1,15,1,15,8,38,\"')'\",true,\")\"],[1,17,1,26,22,38,\"expr\",false,\"{ x <- 2 }\"],[1,17,1,17,12,22,\"'{'\",true,\"{\"],[1,19,1,24,19,22,\"expr\",false,\"x <- 2\"],[1,19,1,19,13,15,\"SYMBOL\",true,\"x\"],[1,19,1,19,15,19,\"expr\",false,\"x\"],[1,21,1,22,14,19,\"LEFT_ASSIGN\",true,\"<-\"],[1,24,1,24,16,17,\"NUM_CONST\",true,\"2\"],[1,24,1,24,17,19,\"expr\",false,\"2\"],[1,26,1,26,18,22,\"'}'\",true,\"}\"],[1,28,1,31,23,38,\"ELSE\",true,\"else\"],[1,33,1,42,35,38,\"expr\",false,\"{ x <- 5 }\"],[1,33,1,33,25,35,\"'{'\",true,\"{\"],[1,35,1,40,32,35,\"expr\",false,\"x <- 5\"],[1,35,1,35,26,28,\"SYMBOL\",true,\"x\"],[1,35,1,35,28,32,\"expr\",false,\"x\"],[1,37,1,38,27,32,\"LEFT_ASSIGN\",true,\"<-\"],[1,40,1,40,29,30,\"NUM_CONST\",true,\"5\"],[1,40,1,40,30,32,\"expr\",false,\"5\"],[1,42,1,42,31,35,\"'}'\",true,\"}\"],[2,1,2,36,84,0,\"expr\",false,\"for(i in 1:x) { print(x); print(i) }\"],[2,1,2,3,41,84,\"FOR\",true,\"for\"],[2,4,2,13,53,84,\"forcond\",false,\"(i in 1:x)\"],[2,4,2,4,42,53,\"'('\",true,\"(\"],[2,5,2,5,43,53,\"SYMBOL\",true,\"i\"],[2,7,2,8,44,53,\"IN\",true,\"in\"],[2,10,2,12,51,53,\"expr\",false,\"1:x\"],[2,10,2,10,45,46,\"NUM_CONST\",true,\"1\"],[2,10,2,10,46,51,\"expr\",false,\"1\"],[2,11,2,11,47,51,\"':'\",true,\":\"],[2,12,2,12,48,50,\"SYMBOL\",true,\"x\"],[2,12,2,12,50,51,\"expr\",false,\"x\"],[2,13,2,13,49,53,\"')'\",true,\")\"],[2,15,2,36,81,84,\"expr\",false,\"{ print(x); print(i) }\"],[2,15,2,15,54,81,\"'{'\",true,\"{\"],[2,17,2,24,64,81,\"expr\",false,\"print(x)\"],[2,17,2,21,55,57,\"SYMBOL_FUNCTION_CALL\",true,\"print\"],[2,17,2,21,57,64,\"expr\",false,\"print\"],[2,22,2,22,56,64,\"'('\",true,\"(\"],[2,23,2,23,58,60,\"SYMBOL\",true,\"x\"],[2,23,2,23,60,64,\"expr\",false,\"x\"],[2,24,2,24,59,64,\"')'\",true,\")\"],[2,25,2,25,65,81,\"';'\",true,\";\"],[2,27,2,34,77,81,\"expr\",false,\"print(i)\"],[2,27,2,31,68,70,\"SYMBOL_FUNCTION_CALL\",true,\"print\"],[2,27,2,31,70,77,\"expr\",false,\"print\"],[2,32,2,32,69,77,\"'('\",true,\"(\"],[2,33,2,33,71,73,\"SYMBOL\",true,\"i\"],[2,33,2,33,73,77,\"expr\",false,\"i\"],[2,34,2,34,72,77,\"')'\",true,\")\"],[2,36,2,36,78,81,\"'}'\",true,\"}\"]","filePath":"/tmp/tmp-279351-hdCcIb4zJn37-.R"}],".meta":{}},"normalize":{"ast":{"type":"RProject","files":[{"root":{"type":"RExpressionList","children":[{"type":"RIfThenElse","condition":{"type":"RBinaryOp","location":[1,12,1,12],"lhs":{"type":"RSymbol","location":[1,4,1,10],"content":"unknown","lexeme":"unknown","info":{"fullRange":[1,4,1,10],"adToks":[],"id":0,"parent":2,"role":"bin-l","index":0,"nest":1,"file":"/tmp/tmp-279351-hdCcIb4zJn37-.R"}},"rhs":{"location":[1,14,1,14],"lexeme":"0","info":{"fullRange":[1,14,1,14],"adToks":[],"id":1,"parent":2,"role":"bin-r","index":1,"nest":1,"file":"/tmp/tmp-279351-hdCcIb4zJn37-.R"},"type":"RNumber","content":{"num":0,"complexNumber":false,"markedAsInt":false}},"operator":">","lexeme":">","info":{"fullRange":[1,4,1,14],"adToks":[],"id":2,"parent":15,"nest":1,"file":"/tmp/tmp-279351-hdCcIb4zJn37-.R","role":"if-c"}},"then":{"type":"RExpressionList","children":[{"type":"RBinaryOp","location":[1,21,1,22],"lhs":{"type":"RSymbol","location":[1,19,1,19],"content":"x","lexeme":"x","info":{"fullRange":[1,19,1,19],"adToks":[],"id":5,"parent":7,"role":"bin-l","index":0,"nest":1,"file":"/tmp/tmp-279351-hdCcIb4zJn37-.R"}},"rhs":{"location":[1,24,1,24],"lexeme":"2","info":{"fullRange":[1,24,1,24],"adToks":[],"id":6,"parent":7,"role":"bin-r","index":1,"nest":1,"file":"/tmp/tmp-279351-hdCcIb4zJn37-.R"},"type":"RNumber","content":{"num":2,"complexNumber":false,"markedAsInt":false}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,19,1,24],"adToks":[],"id":7,"parent":8,"nest":1,"file":"/tmp/tmp-279351-hdCcIb4zJn37-.R","index":0,"role":"el-c"}}],"grouping":[{"type":"RSymbol","location":[1,17,1,17],"content":"{","lexeme":"{","info":{"fullRange":[1,17,1,26],"adToks":[],"id":3,"parent":8,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-279351-hdCcIb4zJn37-.R"}},{"type":"RSymbol","location":[1,26,1,26],"content":"}","lexeme":"}","info":{"fullRange":[1,17,1,26],"adToks":[],"id":4,"parent":8,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-279351-hdCcIb4zJn37-.R"}}],"info":{"adToks":[],"id":8,"parent":15,"nest":1,"file":"/tmp/tmp-279351-hdCcIb4zJn37-.R","index":1,"role":"if-then"}},"location":[1,1,1,2],"lexeme":"if","info":{"fullRange":[1,1,1,42],"adToks":[],"id":15,"parent":32,"nest":1,"file":"/tmp/tmp-279351-hdCcIb4zJn37-.R","index":0,"role":"el-c"},"otherwise":{"type":"RExpressionList","children":[{"type":"RBinaryOp","location":[1,37,1,38],"lhs":{"type":"RSymbol","location":[1,35,1,35],"content":"x","lexeme":"x","info":{"fullRange":[1,35,1,35],"adToks":[],"id":11,"parent":13,"role":"bin-l","index":0,"nest":1,"file":"/tmp/tmp-279351-hdCcIb4zJn37-.R"}},"rhs":{"location":[1,40,1,40],"lexeme":"5","info":{"fullRange":[1,40,1,40],"adToks":[],"id":12,"parent":13,"role":"bin-r","index":1,"nest":1,"file":"/tmp/tmp-279351-hdCcIb4zJn37-.R"},"type":"RNumber","content":{"num":5,"complexNumber":false,"markedAsInt":false}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,35,1,40],"adToks":[],"id":13,"parent":14,"nest":1,"file":"/tmp/tmp-279351-hdCcIb4zJn37-.R","index":0,"role":"el-c"}}],"grouping":[{"type":"RSymbol","location":[1,33,1,33],"content":"{","lexeme":"{","info":{"fullRange":[1,33,1,42],"adToks":[],"id":9,"parent":14,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-279351-hdCcIb4zJn37-.R"}},{"type":"RSymbol","location":[1,42,1,42],"content":"}","lexeme":"}","info":{"fullRange":[1,33,1,42],"adToks":[],"id":10,"parent":14,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-279351-hdCcIb4zJn37-.R"}}],"info":{"adToks":[],"id":14,"parent":15,"nest":1,"file":"/tmp/tmp-279351-hdCcIb4zJn37-.R","index":2,"role":"if-other"}}},{"type":"RForLoop","variable":{"type":"RSymbol","location":[2,5,2,5],"content":"i","lexeme":"i","info":{"adToks":[],"id":16,"parent":31,"role":"for-var","index":0,"nest":1,"file":"/tmp/tmp-279351-hdCcIb4zJn37-.R"}},"vector":{"type":"RBinaryOp","location":[2,11,2,11],"lhs":{"location":[2,10,2,10],"lexeme":"1","info":{"fullRange":[2,10,2,10],"adToks":[],"id":17,"parent":19,"role":"bin-l","index":0,"nest":1,"file":"/tmp/tmp-279351-hdCcIb4zJn37-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"rhs":{"type":"RSymbol","location":[2,12,2,12],"content":"x","lexeme":"x","info":{"fullRange":[2,12,2,12],"adToks":[],"id":18,"parent":19,"role":"bin-r","index":1,"nest":1,"file":"/tmp/tmp-279351-hdCcIb4zJn37-.R"}},"operator":":","lexeme":":","info":{"fullRange":[2,10,2,12],"adToks":[],"id":19,"parent":31,"nest":1,"file":"/tmp/tmp-279351-hdCcIb4zJn37-.R","index":1,"role":"for-vec"}},"body":{"type":"RExpressionList","children":[{"type":"RFunctionCall","named":true,"location":[2,17,2,21],"lexeme":"print","functionName":{"type":"RSymbol","location":[2,17,2,21],"content":"print","lexeme":"print","info":{"fullRange":[2,17,2,24],"adToks":[],"id":22,"parent":25,"role":"call-name","index":0,"nest":1,"file":"/tmp/tmp-279351-hdCcIb4zJn37-.R"}},"arguments":[{"type":"RArgument","location":[2,23,2,23],"lexeme":"x","value":{"type":"RSymbol","location":[2,23,2,23],"content":"x","lexeme":"x","info":{"fullRange":[2,23,2,23],"adToks":[],"id":23,"parent":24,"role":"arg-v","index":0,"nest":1,"file":"/tmp/tmp-279351-hdCcIb4zJn37-.R"}},"info":{"fullRange":[2,23,2,23],"adToks":[],"id":24,"parent":25,"nest":1,"file":"/tmp/tmp-279351-hdCcIb4zJn37-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[2,17,2,24],"adToks":[],"id":25,"parent":30,"nest":1,"file":"/tmp/tmp-279351-hdCcIb4zJn37-.R","index":0,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[2,27,2,31],"lexeme":"print","functionName":{"type":"RSymbol","location":[2,27,2,31],"content":"print","lexeme":"print","info":{"fullRange":[2,27,2,34],"adToks":[],"id":26,"parent":29,"role":"call-name","index":0,"nest":1,"file":"/tmp/tmp-279351-hdCcIb4zJn37-.R"}},"arguments":[{"type":"RArgument","location":[2,33,2,33],"lexeme":"i","value":{"type":"RSymbol","location":[2,33,2,33],"content":"i","lexeme":"i","info":{"fullRange":[2,33,2,33],"adToks":[],"id":27,"parent":28,"role":"arg-v","index":0,"nest":1,"file":"/tmp/tmp-279351-hdCcIb4zJn37-.R"}},"info":{"fullRange":[2,33,2,33],"adToks":[],"id":28,"parent":29,"nest":1,"file":"/tmp/tmp-279351-hdCcIb4zJn37-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[2,27,2,34],"adToks":[],"id":29,"parent":30,"nest":1,"file":"/tmp/tmp-279351-hdCcIb4zJn37-.R","index":1,"role":"el-c"}}],"grouping":[{"type":"RSymbol","location":[2,15,2,15],"content":"{","lexeme":"{","info":{"fullRange":[2,15,2,36],"adToks":[],"id":20,"parent":30,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-279351-hdCcIb4zJn37-.R"}},{"type":"RSymbol","location":[2,36,2,36],"content":"}","lexeme":"}","info":{"fullRange":[2,15,2,36],"adToks":[],"id":21,"parent":30,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-279351-hdCcIb4zJn37-.R"}}],"info":{"adToks":[],"id":30,"parent":31,"nest":1,"file":"/tmp/tmp-279351-hdCcIb4zJn37-.R","index":2,"role":"for-b"}},"lexeme":"for","info":{"fullRange":[2,1,2,36],"adToks":[],"id":31,"parent":32,"nest":1,"file":"/tmp/tmp-279351-hdCcIb4zJn37-.R","index":1,"role":"el-c"},"location":[2,1,2,3]}],"info":{"adToks":[],"id":32,"nest":0,"file":"/tmp/tmp-279351-hdCcIb4zJn37-.R","role":"root","index":0}},"filePath":"/tmp/tmp-279351-hdCcIb4zJn37-.R"}],"info":{"id":33}},".meta":{}},"dataflow":{"unknownReferences":[],"in":[{"nodeId":15,"name":"if","type":2},{"nodeId":0,"name":"unknown","type":1024},{"nodeId":2,"name":">","type":2},{"nodeId":7,"name":"<-","cds":[{"id":15,"when":true}],"type":2},{"nodeId":13,"name":"<-","cds":[{"id":15,"when":false}],"type":2},{"nodeId":8,"name":"{","cds":[{"id":15,"when":true}],"type":2},{"nodeId":14,"name":"{","cds":[{"id":15,"when":false}],"type":2},{"nodeId":31,"name":"for","type":2},{"nodeId":19,"name":":","type":2},{"nodeId":25,"name":"print","type":2},{"nodeId":29,"name":"print","type":2}],"out":[{"nodeId":5,"name":"x","type":4,"definedAt":7,"cds":[{"id":15,"when":true}],"value":[6]},{"nodeId":11,"name":"x","type":4,"definedAt":13,"cds":[{"id":15,"when":false}],"value":[12]},{"nodeId":16,"name":"i","type":1}],"environment":{"level":0,"current":{"id":53,"parent":"<BuiltInEnvironment>","memory":[["x",[{"nodeId":5,"name":"x","type":4,"definedAt":7,"cds":[{"id":15,"when":true}],"value":[6]},{"nodeId":11,"name":"x","type":4,"definedAt":13,"cds":[{"id":15,"when":false}],"value":[12]}]],["#sink:output",[{"nodeId":15,"name":"#sink:output","type":4,"definedAt":15,"cds":[]},{"nodeId":25,"name":"#sink:output","type":4,"definedAt":25,"cds":[]},{"nodeId":29,"name":"#sink:output","type":4,"definedAt":29,"cds":[]}]],["i",[{"nodeId":16,"name":"i","type":1,"definedAt":31,"value":[19],"iterated":true}]]],"globalEnv":true}},"graph":{"rootVertices":[0,1,2,6,5,7,8,12,11,13,14,15,16,17,18,19,23,25,27,29,30,31],"vertexInformation":[[0,{"tag":"use","id":0}],[1,{"tag":"value","id":1}],[2,{"tag":"fcall","id":2,"name":">","onlyBuiltin":true,"args":[{"nodeId":0,"type":32},{"nodeId":1,"type":32}],"origin":["builtin:d"]}],[6,{"tag":"value","id":6}],[5,{"tag":"vdef","id":5,"cds":[{"id":15,"when":true}],"source":[6]}],[7,{"tag":"fcall","id":7,"name":"<-","onlyBuiltin":true,"cds":[{"id":15,"when":true}],"args":[{"nodeId":5,"type":32},{"nodeId":6,"type":32}],"origin":["builtin:assign"]}],[8,{"tag":"fcall","id":8,"name":"{","onlyBuiltin":true,"cds":[{"id":15,"when":true}],"args":[{"nodeId":7,"type":32}],"origin":["builtin:el"]}],[12,{"tag":"value","id":12}],[11,{"tag":"vdef","id":11,"cds":[{"id":15,"when":false}],"source":[12]}],[13,{"tag":"fcall","id":13,"name":"<-","onlyBuiltin":true,"cds":[{"id":15,"when":false}],"args":[{"nodeId":11,"type":32},{"nodeId":12,"type":32}],"origin":["builtin:assign"]}],[14,{"tag":"fcall","id":14,"name":"{","onlyBuiltin":true,"cds":[{"id":15,"when":false}],"args":[{"nodeId":13,"type":32}],"origin":["builtin:el"]}],[15,{"tag":"fcall","id":15,"name":"if","onlyBuiltin":true,"args":[{"nodeId":2,"type":32},{"nodeId":8,"type":32},{"nodeId":14,"type":32}],"origin":["builtin:ite"]}],[16,{"tag":"vdef","id":16,"source":[19]}],[17,{"tag":"value","id":17}],[18,{"tag":"use","id":18}],[19,{"tag":"fcall","id":19,"name":":","onlyBuiltin":true,"args":[{"nodeId":17,"type":32},{"nodeId":18,"type":32}],"origin":["builtin:d"]}],[23,{"tag":"use","id":23,"cds":[{"id":31,"when":true}]}],[25,{"tag":"fcall","id":25,"name":"print","onlyBuiltin":true,"cds":[{"id":31,"when":true}],"args":[{"nodeId":23,"type":32}],"origin":["builtin:d"]}],[27,{"tag":"use","id":27,"cds":[{"id":31,"when":true}]}],[29,{"tag":"fcall","id":29,"name":"print","onlyBuiltin":true,"cds":[{"id":31,"when":true}],"args":[{"nodeId":27,"type":32}],"origin":["builtin:d"]}],[30,{"tag":"fcall","id":30,"name":"{","onlyBuiltin":true,"cds":[{"id":31,"when":true}],"args":[{"nodeId":25,"type":32},{"nodeId":29,"type":32}],"origin":["builtin:el"]}],[31,{"tag":"fcall","id":31,"name":"for","onlyBuiltin":true,"args":[{"nodeId":16,"type":32},{"nodeId":19,"type":32},{"nodeId":30,"type":32}],"origin":["builtin:fl"]}]],"edgeInformation":[[2,[[0,{"types":65}],[1,{"types":65}],[6,{"types":8192,"cd":{"id":15,"when":true}}],[12,{"types":8192,"cd":{"id":15,"when":false}}],["built-in:>",{"types":5}]]],[0,[[1,{"types":4096}]]],[1,[[2,{"types":4096}]]],[7,[[6,{"types":65}],[5,{"types":72}],["built-in:<-",{"types":5}],[8,{"types":4096}]]],[6,[[5,{"types":4096}]]],[5,[[7,{"types":4098}],[6,{"types":2}]]],[8,[[7,{"types":72}],["built-in:{",{"types":5}],[15,{"types":4096}]]],[15,[[8,{"types":72}],[14,{"types":72}],[2,{"types":65}],["built-in:if",{"types":5}],[17,{"types":4096}]]],[13,[[12,{"types":65}],[11,{"types":72}],["built-in:<-",{"types":5}],[14,{"types":4096}]]],[12,[[11,{"types":4096}]]],[11,[[13,{"types":4098}],[12,{"types":2}]]],[14,[[13,{"types":72}],["built-in:{",{"types":5}],[15,{"types":4096}]]],[19,[[17,{"types":65}],[18,{"types":65}],[16,{"types":4096}],["built-in::",{"types":5}]]],[18,[[5,{"types":1}],[11,{"types":1}],[19,{"types":4096}]]],[17,[[18,{"types":4096}]]],[25,[[23,{"types":73}],["built-in:print",{"types":5}],[27,{"types":4096}]]],[23,[[5,{"types":1}],[11,{"types":1}],[25,{"types":4096}]]],[29,[[27,{"types":73}],["built-in:print",{"types":5}],[30,{"types":4096}]]],[27,[[16,{"types":1}],[29,{"types":4096}]]],[30,[[25,{"types":64}],[29,{"types":72}],["built-in:{",{"types":5}],[16,{"types":4096}]]],[16,[[19,{"types":2}],[23,{"types":8192,"cd":{"id":31,"when":true}}],[31,{"types":8192,"cd":{"id":31,"when":false}}]]],[31,[[16,{"types":64}],[19,{"types":65}],[30,{"types":320}],["built-in:for",{"types":5}]]]],"_unknownSideEffects":[],"_ambientAccess":[[15,{"reads":["#options","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}],[25,{"reads":["#option:digits","#option:width","#option:max.print","#option:digits.secs","#option:useFancyQuotes","#option:scipen","#option:OutDec","#option:*","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}],[29,{"reads":["#options","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}]]},"entryPoint":15,"cfgEntry":0,"exitPoints":[{"type":0,"nodeId":31}],"hooks":[],".meta":{}}}}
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
{"type":"response-file-analysis","format":"compact","id":"1","cfg":"ᯡ࡙䂼ࢀܠ墠⹰ₛ⨢灓䤦栱䀭&℡ᤨ೨‶™堥樲Wؠ㰤䠧〬檧ᅎŢ尵礻ᬅᜲ╌⋈夥峴獊嗳䧊彬⢳ʰfጡ䊐Ōlဢ䲙獑җ㘱瞠傱▊祵ᄨ咸䕍ᖳ䮦嗵㢔ᤉ㛎άᜀג䀢㰠ተ噧0䨫րٔᓺ僪ö⅞ᐭ䬱怫熆㢀⃒*呋བ༲⻱拐挗笧䉬ᙇؠᗢϧ玑ᥙℋ⹌ṧܴ眱䋴  ","results":"ᯡࠣ䄬Ԁ朥ᢠ⹰ڀ■㚑䤦檲ⲐŒ≎ĸó⻀ᬵǸ吠拀ຨ㠠禥Ꮚᐰᨀ㢦瀠‣怫₱⧠ᝪ劭᫺⨡䲂ƴŔƄ¤ȄȠ峀˙憮牲凃㮓✾㸢䉧溔㤦⫋㗈L⨠ጳ౬怪ဣࠠ吡稠䄽ຠበเβ嫹籡㉮唦㴵᱀૦ᗨˈ඲â፼仂⃎晀吮㥳䰚呕睎⽟аⱊᔁ甥⏈兕ਦᬧ䲛敔Ⲱͳ敫玱畖Դ㎿Ⲏ㔊瀍吮❔ٕ垤柺㹃㻲䒦椾†犍倅㦩嬻䛈声←厯⩔ⵖ䏁᭸崹䰸㥍憅䱩玭፿ᯄ偬ₔଠH₶\"晠ȉᘠ᛬φᥒѱ䀢㥔⪥̀ÕℽᝀňrZ䃥⠠樠㒠ࣃဠ瑢䠠ؖ⡠䖝ᜤ塀⑈ঃ∉㐠ހιၵ⫕⫀䁆䀾攧厤㐠؀䍀 ة㐊⁫)猠㵀ე䪣洠ᖼ&ᬛ㚲㬧䊠ማ㟹瘧䇒ࡻভ堸യ㒺晔ߴⓧᓬᢥǠ✄翴ದ䋃ᓽ&♐ࢱ䏺ㆪプ⹁䅕ᑁ咁ᒼ͘澆㨠纰Ļ洸ជ對஘஦䃴捥斶彯䑽伮۵䣼ᅔ楣涞䨦惠ぢ䐼椖呎ۂق጖䀺慝恕㑉Ѡ汘ڠ箲ʨ․㋠搼畔㈲痕⛑Ȁ䡐ॕ塚㘣্ႄ䳎඄Ჷህ糀唴ዔ垴䪪囕㚴ܼ绗㘍ں琼ᕝԼ䞩瑠‥ݜ⛅盝㟝璜曓玃紻焝忏砝Ģ㖩坬ၴभど冰倿๢柂޳桹㈢৆ĭ䲾঄泇ᜄ粠嘵拄喴૒卵㛆㊍㤭䞼瀶䷕宲䬣ẩ唒䡜份ಶ܀ṷ䫳ࡋ某⁓加復ըう≲䠼⧂⁝嘬倥ᒔ摌䑝屑焭䖂ဂ埇凜瞣犝毚䂳㛛甜㾾ֳ悍呀ţϔᢊ๓傗୒晡૓䒍䭂຅ຓᕮ䰻ႂ焬瀦ưㆺ凔ڴ眃䷋㊡淇㗕ಊ瀽㠷摙ᩈ矃Ꮆ㗺㏜瑽䮳ဌ砡枸宮瀪ߑ洂↹瓊ɭ⨳疈䮛㝆熊力ⰽᶂ۰੠⧈䮐椡檜໲⡱個ٶ॒㢃ጻᙱ৓⒝䣂井৕ၭ洠➓୚Ⴢ愃╷ਂ籰ᵠ⃨亜䳰撲浬䱣⑦ᦂ٧⩬஢㹨ɢ夞䠻外ऻ㡱᱃噩௓撃䫂⹣㏛↴⮽庙㌛挈ȫ璨⸓盘⨁䜉嶫᭍呫䦑ի榚㋫唎⼒լ⤡嬩⭊摐㰧啷ᯊ㴘᡹糴ᰶᶐ峕嶈༶絡䳢䎉䭷碑ᳶ厙᷶獼奔୾䷃䭹ջ殆瀜啿喋割㮷f㩶礊ᴺ秦岺擮嶺⫅㵧⧜㕏旫۫৙ዄԙ䬡捩᫷卥᯷檤㰔rҁ奶凴窦㉕⚥刣妑Äဪ܌[俱塆䰐㫷擲ઐԦ秕䙒⛐狏嘮夬摠Ⴂ፡慴ۣ桂உ浝倠怶⌰ஆ焁Ȁ⻜㥦懳ἠ恼ٍ∯終⎒␪ᛨ⺡档涴困;塡汚版ᨭ噪ୠ࣢㓺䆌‫ň㖊ᚬヸᐤ⦔攠⸈䂔ಬ㵽䎤㠩札䊀▧╸䅔䨴䃨伵媾䤽Q灎 #硬ᘬოႨ!旔ሺ㑉⿙剖⊄ᓲှ䛻㼳″甠㞊䡰ڈ〵ᐬ᯳嶹̨ȱ\"慞尭冺᫠䄡ᖀ㮦≂䂊ἥ攩晸䴬㇂暈㘺ƨʒ䀾䚚඄塞॔沱ĳ䨰ⰽ䤈᫳㊢▟డ䁧◨倶剒ᆡڤ椰ᢢ㒾勺ḫ恽੄㧭琨ǉ翮Ġ☨媅䋸筫椕⒩焀ㅛ⊑♄ǬⲦ刵䙬瓬₄ఒ琢爀ĸ怩ገೇ擐█圥煪䃀ᘥ⢱ᜠᄢㅢᜇ湦叄普ᔀ甔弼⦐௥Υᤀ\"ᲄ⛓ઃ犈恋䬩憥䕥㛾⚠᭺ͫಢ䭂厖ᧂ⌁ƒ℻؈嘴怢ᖑ☵公Ϣ傳⪚ඖ糡淤ຣ␱⨡ᅤ䍠㩫ル°䬯㐲ໄ涢ℝ彈禌嬰⦄䁫Ì瀂凰፹⃙䏟吢↝㋂眷⋀叜≯㑈٠拚淀▩㠳曺╄⹌䳾籾┺堳嫗⪭ᎉ⡈Ȳ栳ဠ؅㫍⧵䇡懕䚉㏣⢙⿲ඃ暚彪悓⠕歭┩⭫瓆ɔ來ᵓ凮ᘣ㌞ࢠã䂆Ṋᒪ⩇ٶᶄࢢ塌⫏⅔⡵䄮䡃Ⓧ⫍㊶浍垑Ỉ㫜⭅䕫沺傊Ψ檩ᓴす嚚⫋䌋ⴭ⛿㕔⨡䇘橠࿔ݽᬚ洖煉ĕ坍⨴Ś‹檋ࣈ坮⦚皯۟⻄ù๙ⷺ⇁尗⟴⎑畦畖橚䯅ყ啐Ł䐷䫋≣ᵄ噲㝌剘°䏵⒢务ˎ㧃๑स哠Ӌ朅ైش称坊◂௫╶ⵥដ୎⋢樽瑹䗸哘⣓ܩ㢴䣻㒮竇廸椬䙳წ嫫泓攗᮶禟ᐽ⃋攠犣ᳳ緲傧ׅص⴬⮋㛶䕌櫫毕絸ⷡ嶒㏌殪㼭歴与䲹㛭毖Ệ痛壺߁㮯㖕Ι瑉纾廃氨㯳▯圻璑᪽Ƞ占འ㹴曾ᦣ峿縙塆䃞⯡㇛儔ᕶ䗌刚潳ㇿ唴ㅆᷘ䜄瓮筲亥䒹༉Ძ䵟Ꭹ㿻䕈߉খ瞀㘉܊漒右⯻䯝ဉ⟓ᛲ惬潵佱䶹䁇榳埾紲ਛ忂够‮狨ඡ䐻ྈᶣ潟Ζࣶ媑䡐⁯䜍僨⎑䀸㔠羿Ⳣ〶㽈ᛐ╭㄂ᜁ碻䋢ᤍች宄㊥冘㭉⊌ᾓⷹ冀ㆶ᧣㓱旌㏪糟㐣ய綨咙䣹䷘ֵ拲Ꭱ㙆㗂直燖嚘知疖仹湳䱚䬱㤮冐婪睮䝽⹹䨉ᦸ㣧୙൷㭦搾暫ጒᴓ䷆宺曨㴓繓珓㠇⢘༟䵓ዸᳺ城⏭ᥛ²╳営珔࿵㱌∓㒎罙᫄崔૟䬤ᛛ䖛♽㙾欞ᴹ啹搎ოࣙ䜤紻垅坂淌㽺㆞垹痠᱓统㔀㬸䎏䜀焠敦傦爼Е婵䷟寢綦䣘睐焌熙氲皿ᇜᡧ䯗坤烪瞑䚃਌売䧑对îᨵṝ䷔焎ב亡掌䈖湃棚䏩桫䦝䮌籏愓以稥列௚幘嘌㴔᫝埊烷ሖ月漌ᴒ㛆殸朊㸻⽗笠耇◙⮢疾ޘ㵷䚸溾㴍梙圪㜮ᘕ♙纝㮕㫏哟会幷疔⯕磏寐翬槟೫㺷定㠋᦭⼚殏岎峋垟⪲笅徊䃽宿夿窟箈樲媌=☠Űᛩ㙷ᕻᯘ⟳湢珍࿙盡ĸ埔ᙉ໨ἄ啛ᨂげ⛤㔏෻㯩䨯㊃ިᏫ䫏㄃߹叻瘹瘛⠥Ӷǂャ᡹柽᛻瓷ⱙ知ƥ盏㤈俱䡪焠Θ嗲繧煏⹚䑐昽燃␛⏡᫄牭Ꮋ篽ᬎ㏀耙䛿皬༿㌥⟺娥焷ἤ凫湸งܤ筬庢灐嬥㧼⼇匀禛◺↧瑋㬈ч✇睋㒧ᯢ↼ಏ㞧濿⺑冝㐘㫤溏睗ύ㿺溣㐟ᵚ㑑ِৰ獛Ⅰ慨గᮈϮᙆྍ࢙们Ọ࿠沦ࡘ乑煀岛ᣳ䩩狀査հ唊ྨ揚糨嫩௯ତ勰戓癿㐦ⱞລഽ⶧屈⅂ෟ㞥⿷慝സ絻桰互ྭ㫲ᑜ乊ેᱥ㏹冋㎠䡘䋦㼝୫⃤੆ᚆ༈䫺穝㺘࠸䶛๗㺮࿿▸属⹣ୟㅡ䫬᪃༰娈矿懳న咛ᇨ溁ඟ᧘㿢湗勗ේ⃡冋༻ဧ㓤ĩුൂ⁏爠勡ۦ瑋㜁睨渥㉃ᅑ㏨两๝乴噈䇛晖ἑ狈攧延刉燇㴧慇Ἆ獍㺚柳㼌๘䎥ⱕ䤷က橚俤ᡃ᯦ࣟૢㅺ爴矦晄划ࡸ啱ᙅ曊ਿ㷚䛩儬熈卙婏ↇ฀圚ी䩧ഴ杅穃兖೘䇄קᛮຘ峘䊡⺢ઘ猉㹋༃घ徥⑂⤤ൄ䡧嫳噠倝ࡅཬ৑ತ狅᷶桎畤匤剃ঁ㋤滇䥧৘໠湅॒⧄促㥆⩅県㛄䴧橎䤺ॴ嚦ᥓ㈍੄廥䗪爆䫴杧塑焢䦘矉䑄⥎䲸磅㇧熓ेⳅ篾⥋ฬ椛㑝⤾狸甘牛⧕䮬箋畅奇౳෤硆娛ഴ痦צ⹶䫟ᮥ祎槅㒔翋ᵕ庍䷷ेɈ椟ਔ倊≋绀ㆨ瀛答Ő䪻⼀ᡄ ϲ≿偶欎嚮ຉ㏝毖擨ᆺʨ急Ⱟ扨௮᪹寖ၲɉᖹ攐૎㍥ⓉǮᚚዧᣙ૫᪉抖Ᲊ㙪⺄汜᱁۩殺嶻ᅎ⦯㚄નፉ㊑皅ᴧ櫑ჯⲄ㉕᥺凨⹩厙Ꮁ壓珝䋋Ꭵ㋪⏉劇ᢉل婣剗ᮉ䉈䥥ଗἑ牌ẍ瓈唞潯ҏ卟権梯ɽ嵓擥桫ٲృḙ晭纂Пᶩ⁈悄犳ᮡ⩐穴ఎ挥䳬➵ታ浡湕傞㌺ᶾ㕭枯獲ᷩ狮ឬ牷ᒉ䅊៑䈨屑扏㞯䉢寙╏妕஛況廨ㅽ爹ᰅ♬侻ఔᠵ⅊煪ʘ庁姫⾠䭋枥慍㞹⮎ᣚ痪ῆ犽⿩ᷰ▅⳨厞䕉䡳ⵝ᪙傯ẗⶡᔱ毮榃୧愙〣䊁㏉䀠劉埞㏱ᾴ㋁撹⁊ㆾ㋩摆㫪恻㊨笾㪪ᦶ⃪➆ⷪ㒹猁箙㦫䙳䬔ᚑ㙬塷᳎✌⃋ᅷ⽂ᛕ⹊ੵ焗☍㓂਽泴埱ⵢ幵ӂ斅ⓓ᪾⪭礒㉋఍䢱᠑✋ᕸ⬒ᓵ㷝眳㓚擕ⷲ亿ዞឃ⤓嵲㴚↾⵪ី᫋攟䈳䃷勠й⥃䭽㪥曦❃᭽挍噮⻪㽽ᒣ坝䗫䝰䊯ᘆ㴊⃶ἦ㟠㫢䣷㬘垁ㄻ價卷嘪Ⰺ㣾櫯䠃ㅊ峿ᢴ味䂜䃼ᚺ㚫⿪⭻䬊曽㮽⒍ᴊ垐≺狷ヵ㑝⋲ࠏ⫷թ⡢㉹檯咕⥺Ӱ罉☜⿋⓰᫟┭㊺㩿Ⓣ垭㊊ׂ哲ຊ㽈宄⟳・೶䤕哓㋫ȅ嬛〲㙻䩽朒䛡⾻灺佡㕁㝪⡶۔ᒑ㉻㱹ᄛ㒻⛚⻴磥㛜㪃箷䛹់セ䥸壚ᔋㅳ旰惴ᕦ㋹汽㛀哣㳺䰏㫴㞯㨊ᦁ滴㗎♫仹䛯ۗ㥻喁漗㒖㟺庲罳㦳⡚ᓳ㳊㘋Ⲋ瓵糑㓒ⶊ㢎˶㔵㶻㧴䫿噙㞍ױ℞㒷Ⰼ䋼䋁癷⒛嗳㛪擫⠦᏿ᜆ執䙊䶵廛㔏⽛᫻溠㠗㒋翶䓠ྌ㙻恐彉痣㋻玷Ẩ呏⻺䯾ኢ塜⮓剽ȁ⛠斝潻庾圳㿻´㺭ᐦ⭪䆽⛑坳ᠢ侰䤊䡦ᛅ畅f䧓᫥ⵇㅮ䰅ࢱ㵍疄ਬ帡ᖊᦑ䮑ᱦ升ㆀ燬䕠 ᬵ΍༉䭆ㅗ灸岤ፃㅛଈ歬乀㤤䬼䑉❂悓䭘匄✲祛䡜壴湖祻ₜ䨡̍祅⡇␒⢼Ỷេ㦺⠰纳奟⠦࡞䲢睙㐛䗾犿疷ⱚ㹾䇐䶠纚╺የ㞼㬦毶竕㗕㚦ᘹ滎唛ⵒ㸄䈍㑊㔧᥹䨟᜻㽇掿䋸㛷㗳痺榬ᝃ㆛尼弒ಃ㊧⻽⇖眃⻛灒绣㭐焛Ƕ戀ᢐ眒屟㳫畍㥛拹䓔癤捚烽਌瞡㎻巺纾㞰㫂㦺⺦䵭を᭓㻼ᜠ禒ࣽ䧂ൗ㻓潾滘ඛ⯚啐狍㝌㵊⭘榶᝔璚祴窷乆⋺㠋Ἔ呢搧嵛⫝̸奛⊦䵽峌㑴揻ὑ式㔤㨕㵺劶࿬翳ଡ଼᫮྿㼒㱛Ӟོ杧獼嬰䰠歇⧷㺫ៀ㍚泰㦽嚖媆撰䧣嗡⛃ࡵ㦬伢棺塓䦮╜炦䘱ǔⵠ縆ፕ槉䲋⯓㑼䈚䲅㬇⅒ָঢ缇՝㋈ⷷ☷惓ᗻ㖔璧໲庴ⵥ㻲捙庭㮴祷䝓ᦢⷬ縝䟹勲⽌粶़督ដ汶䳽娍奤璬ㅝ㛘䶴⧫糔⻡⹼獶⋕㫭人毃ཚȉⴊ㔷Ѳ滦擰燷㎼疿䴗䀊畗泠ⶊ熶㫙䈇䶺爷叽ᚤ⻶歗ෙ㗛䝂碇姚ᦥⳋ⺦╓ᢾ』″滙㳏ⲧ㡶ࢁ༊ⵧ∣燵å嘦敚孒断圌簪㙱曽哚瞶㇛曄俦畆Ꮪ哆䴦獗河ị㛢滖⍜漛ⷩ㟖仕秪伂瘚罖䫽㘟⠷䧒᳝⾥㬗屴㖫⹾畖Ꮁ㸙昬竳䠃㶽栖搆䫔綡沋⢗統疥伞䦆柹縐痌熖⧑梨亦涗঱ฎ╦稫濸䨓䲽⡷৙㬋皹⃆ዞ䷆涾缪૷㷲ᖴ烖࢐懿仴耆Ῐỏ濱戻拗֠᱖缧ཿ喼䲵㑊扵㗁䵡毖盓淎ᶹ䞮࡜䎠盁碷條痬ᴩ籛ᓘ粡撠ᄲ珘介盼憯㈏㻂ᶇ⢵礼纵⽦抯㇟嶫举皯䟚ᗅ没監ዑ䷋泖綮檐⸉椶昗劶締㐯㵆璓㏱ὖ琮䕸В䲺景抟۰ౡ牪䕖皤ᷡ爗壝稈帛ⷶᄾ⛑溿㑚ֺಾ歹筊碑㬢‛䇮᳔玼盤枷煛巓仙⁻庑ⷄ沩穒妖㘘⺅瀗↙Ȃ䲂磏岚Ⰷ漜㕶䨶ⶠ⼚狖⟘暺滑硪ᵗᏉⲥ畎劐眖潺珗㛓Υ幊痓᪘Ḝⰿ⫏Ở憣᷵挋傲㎩坮灭⾷☈Օ簻掚殰濕涶筞෮⺎箷⺞⏧婱炏忷⣔俵煏䶗㦹徾李Ⲓ㯖ᷭ睖⑺⦨忰沮㑾审ῥ洿㺝綶㬞拊㛿ⷜန悦礕⪶㻎ⲧ႘欋忂緻ங஧嵁樏䏒篔Ḧ⟶墐氐朁猾羲帔瑣綖⒟棒㺼椋䥚㫿甹璎䦒ަ㾀檏䂑᯹巪纏紗㯅帆簋寖寙◥椗⃳尘؍涿ո㯃㻓恏洒↡䶓罏傗柂幻捯䮘䐍澉炷㪜໺幛抍㱖㏹吣憖嗚㸅漛喷䁼␈㳙盾源䞯ᵱ梎⤗ྻ䲃盯㵕ᚴ㜻欿礖㟢㻥ⁿ┛殺亶犿☛៚㱗ㆿۙᎮ㶥⃿㊔ெ清懋⽔࿐絗翗㲗䗆๵絪窑៣᱅罫ඞ娒绍㼮愙䢮幟❞㶗ߗ琷澖䘜䟺▍睾ᰟ埈㘻禯厘‌嶥瘮∜濣绥攦㺔矟᳛沚漙Ỗ欵⨏㒽㘑篯嬱縝猿䃎๛਍㼶ᛶ穱⤗ᴝ侐⿦ἱ啟瞯䪶䔚揌侣ᛮ秫暅˜㭒⯻὎崮㋽壖Ꮉ禂㾲ṉᢷ溠妝䄓৲㝐ᶠ࢟怖庛斌羣皂䤫枿ῴ櫐淰✵糟症奎緛帋䇇☹㣷曠䮍嘗Ǣõ産睾帡篹㤈ី㹓磉Ⲡ欭ఐ懣眱㘝㉮䬞炻㠁ጸ㘠Ӌ澓᫜吨෫絺ϯ犷崾䘤匈஽繒ӿ摟઼潒灝❷紘ཇ廾ဘ䜌灵㫎箛慀䀣榕ᕣ惦᷒獛䅮௙ᔃ柋檥㩯挟㔜媑௥ݱ泾眽崡⧺䟠ᆯㄙ䁔䓲᦬቗㒪⎎䤍݈㯴䬸ᒌ᤯⓱჈暬ᛨᙒ劲ረԔㅡࣤᖱ噩ㄥ∊ᯔ䷰喭筃稶挳䣮◔̄䇣㑪燋搾᭜䣐篨᥃磫爼άঐ㦶ച垌₃仁猇慠纕綐毠筚ɢে䲎☥厃䟝纾ٟ息㐣ᣗ䇳⃒㷿烵匁ᄧ⸻嗗㸦塩泯㇍ㄫ㓴ĉȴ౳宾爘吴➫慅㫈ᙷ⿥ሑ໺坜䎃灈✮唛紅忁Ƥ㰌᧷⇢ࠐѝ⼡Ⳝ烘⌞傦ၵ㻰嬢᥿Ⳍ㧖㱑㝰縁ॻ叒團о濝ƽ禨᠟᧔儫矷潏㱭畛䚱灥ሹѴȁ㫠ᘠ命ࢮ摇❼䉩㟨Ⰱద䴌糜沶㬤旐喔㬮⁷࣌簮ຓ傱掤瞎珕Ȗ֋檯⟽弫毦焌㸄඀∁瘥​㯗ĺӒḿূ眓睳焒⋎ු㠁Ẻ䷃䇟ᆠ䔡摈䠢絒Ɍ⣚啎癳䎡竈⸆璟䅆䕂ᙏả澓䟨惀㲕཯佱炘ി䑱冱壗漯⤥暬毦䜵∸෬≁橦Ը瑼⇮䕜ᕈ猽㊫㉟䂪㷿㋇嫱Έ䰸౽刍ᩨᒗぼ疮წÖ涃๨⨱䓧Ѝ悓ᅐ䖈ᬋຢ䓕⁌䭇˞痖൱硨䀫᷀✓嬀ḟ㸢㮁所壋ᒫ་䓑䐛ष෉ᆮԋ慨卍㲭擸睑抇࢏䘦ኚ㈺Ⲁ⅞䞶栈䷃綯ј⣁捣ર⭼箥ᬷ႟㺩ծᅈ犣㎯⑙ᤏ接牠㑾ᐤ俆䁪凹䟏淐広皓扏㽲˙㉈䢱嬥丷㱹樻䘡ឤ専䀨࿩棳㰹ඌ㇖盦緍璚土䝱៸䮣䁬䙟罣䐥ࢼ㚱惤䜾dᄡ箘ᅟ߂䲩♜坔扐䧋䬩F唳箹丶㰎ᖇ⸳㖮扗ュ㴫ੂ₱⯥䢺㡩ᇴ㡆浸睃堒䅞梸ኣಎ䣆࿧玍ᑼᆫ䟜ῧ㞂Ḕ扇羚㴸䵫䏾ᘤᢳ㊞ਮ䞽朤撲ফ⑆⓫㷽ஒㄡ኉␈咞仪䓉Ꭴ喳☭ṇ㽢ᐖ㙂☾剅㴿俙㆖ٶᆄ䪲㖬剙礚ጞଐ⅑❇䚏ᱼ䧋㯒ᗸ䏜岮祇箊叒瀪㗖ᅄᲵ⩳䈲♠Ⴄ呲キ䥅Ҩ縅౪┱╥儽䊗溱樝朙⛂୴Ṕℋጌ瓯崑䍇଺⎯煗䚙溄烼敯╕惬ᔎช⟞⥆㠺璚䆭⒖ᰘ朳ᮖ煜哌䴘䶰㿩懧ࠉɨᅱ䞦᧯⃲䨪嵑Ԉ厰䣥䦑૘圽࿆਋䑞᫟ೝ浨埭坌刬䧪⣩巇⼾≹䧥篾᱀伲㩯煜ԙḌ䳚㛉䙤㈶ڛ䦍窙ᛴ帢帖፟烔岤䲸尉㩧䶌晿帠擺檰奒൯ൕᣩ厱ඛ䚉敇㢸⢓物筍Ὣ㛂ᕭ彯Ⓜɱ䪧坉⎧䬇殹凥➼Ꭼ畜㑯捝瓗Ϯ䢬㝹慈崴䲍榜擋᳴偣㺮㵄瓗匜䴢どュ䄸汯榱⪥ᬤ剌熩⑎㜱医熪⼉㸈־䱺熲竣᭭ᬜ❭橀䒥㍌࿿壩˅䬱⣁㹔ٺᘄ浓ᰐፌⒶ㍤䡢⻉ݸ岵㞼⦏碙᫴斲ࣩ牍磆㴩䶜␩偤戳౧姳䙪ᰀ䆌஭䕼ಥ᎔ฮ㦞ⶆ咰媌泱殀᥌恝婩䭗├掱䫺㔹᷆嘇媆᧗䘽ᙨ痒旯ⵕ䳏剎䢆㣹㧦䶱♯焿֑ᨼ幒ᡕ翢峾紽䢢㶙᫅嶰᪘儱➓ዤ柴漯䕖㍀珁䤮㜹㓇ឱ䩼娚䙯ᣌ婒㏨捔攙珑䫂ℙោ疅⑵㧃䓷ᡵ✒䡫硌泆卛ೖ㾙岇䁴෍姡␽樔箢۫孖峂㌱㝥倹䣄禰䅮秈⑅ᡌ磝稪晞㓿左晈⡦㊥䒉᥄䙽შ杰皩⌬㑉⌶䌠䎈㳦ᆦ㨽凂ቝظ䢃⫩䙗ⲳ㉁ର̱ⲁ机㴩ᢝ䛳Ԥ䓂桨㴲磩セ䧼㕸㐄㽠ʅ琰♋❫ᔘ泓揯ᡗ㽉獏སⓩ㖄⢰庆姝䟀喨䚒毫惋˸੻ຎ㽙壅容♧ᇴ暷ᚼ䭭ή惌ҷ揀⣮⩅煄澴ᩰᥞ暞᠂翓౒僅糅ኁ侞⌱債㾹ㅡ泶ᘟᵜ疣㏪À環௕獡≙䫆灼皋᦮▰勼橪粒卄崃卟䠼㔉䢤ᶵƎṇ更嘴䎓灬ⓑ匜獻䯟ୁ㑄爽᪒⧓⛅ὢ妼᪬楋⢼捧䴧卉⬷㊴⦍䔠៸岟㫓ᑬ哇峷੺瑖㡊Ⰷ䉽熝㻃៽⛤畭䡋繉瓐ઍ乞☥Ņ慨⦽⟐ᆒ婔ᷗ䙎糿எ⸀㾹⦴ᔳᥲ縦ࠋ∜湫䇐泀勍䪃䩶㣱玄Ꮁ绉縮ڠ啲䝫၌杂糧䏎⿞㏺䠅஺榐∍ᛢ妢䯒粩瓏૯௉⮆⻙翇扲ↀᕗ╔墢峤ᷭ⹕紎玛ଶ➑㷧౰㱹䔰᠁᧔筍孩泄勠਼⫦ⴞⱷ๽⥽ॿ៳፴尪⃮潎状䪢⮉⦙䩶平উ稀☄榒毒癪ოഠ⯝䧙✾浶栎䦂䧈䒫ႜ䱊䞬⍌悤⯃䯤噙㬷掴㾱⦮ᑴ喈䣔❎ṁ䬞勭⿄㩊≵怸⹠↛敜嶪䇋㹪磝狝Ⓓ䪅⡉ٵ楼斘⤩ᚰ嬺䳂⃏䥐᳇⮥䫩⟙Ŵ榁劐啺❊噜咓㿪⋟粹⬖Ⱝ㹵䱵๲煣㘎ᛊ唺簃㛈㽃椐㉘䰰⟑僴幺䵮㗦囤喼彳緋糓油抲⺒㠵ቴ⚶մ楢曬匊癫懩拜⫝䏝⤙⫡ᓪ䩷ᖐԪ垖奚戊⫉畞䬚䪓䨽㢵ᇶɲ檙ᘚ埚幼寪㓈糚ტ૚⽕⇑䆷ࡵ晭啥埽懚桋໌睗䫈⯘㋼⵩柩ᚼ妉䗋ី壺䓋ᄑ㛘匓殅⿹⡕毴䍿嚸㔵符ሂ嵫姪᳕͗˟ࣁ⅕挆㽼祧╴啞倨䧋嗪᫑㫱絹⢣⠵㭴䭷ᑶ痴ᒆኴ棒㥎绅㳄㍖⥝㡜彶癿疞椸哇፬咺ό䛈܈殏㒣⃙¶瞴捵奌㓆帒䮍嵨⑍⬘䍥௭⢅將磾數旭ᑚ崜禋㯌囟䪥䯥䮮䴭⦄ヶᕥ䕭噪厂夣ㄗ㛑Ც払䱵⟕㯶罷ᶞᗭ䘲偆焋燏竑᫁ʵⶃヵ㎷卺テ㗆喉壪繻㲏ǌ潵氊䫵⡭⹵䭷Ά▏敶奆嫲祌ׇڿ⮱⮮㔵÷䋰㥳䕱㛾嬪湋᪍拁勽᯦⠨帕ᐵ፱䭩䶶㟐Ẇ疻姏㇁窻᫠櫛䶵ᎄ㥰捬ൎ㓵崊箻ج秇㢸痜母▅ሆヾ妗禇䔥巒䡻票痙✄狋ࣅ㵭˖⣰宕හ有怂䓪ڋወ朄橾殃␍㧗⌵⍢瘚杍喊埓▉㻒㍪娣䤳⍅巕櫿散ⵟ٧ᶦ狜ઋ㛉⛙珪⹃㕙។۰ᦉ䷉㢊婔祓盍㻰更૆氧⭍簷㩿綆㖠㔭姆煻⮏姝㛧᭙⡧㘭Ṷ櫷斞浨㘗‖ጫ┩࣮僡୊उΥằ㡾㎠摣ሐ厢⪭洯㒱्ු⎜履▰䱤㇉ң׋坂仛੉壨牉䌼ㆸ⍥禧⹭冖䘷厈忂竣ٌ汏曔簢泧⒡囷烶சᖯ㚵ᘚ捻⾌⻍人ᮁ涘⸕忖畼捠ᷡ産帮䡚罯㷜໿䩙滕☽⿕᳽傚ज़㑶劮憢椈ك༃殻ⶋ⟽ژ氶⥪䵯㔧庮䵪䮉⟄䴒㮝丆㎍໕勱ᶉ൳嚳後獚柭㏙磼歠檧▕क⃵྅׻㐫岮僛僈᷆䭅䩮潣ⴍ罕ヺ⾕淘㝪導湛嘈߈瓚箫梏㠅ㄖ㻴䮖笐矼儔礋ԏ䟁仔欟⣭ⴙ糖俶侂䅅㕰斾潚楎俊ೡ㨰浹䄕绕ཿ剹㷇垃叞緺礉埐ἃ᪩湟㺍引ඳ煣䶍䙿及䠋羋収缉欶橯㶹䟴㻱㎅嘟ᝣ娞稚燏槊㼙紓殓⃝稔䗰慶䋛䗛嫞䟛氍㼒笐泏⌕䉖㭺卨☐࿾办儛俊翝廄௏洄⡣ᰭၔ杳綼㝤嶶礂仩࿔䇑穄᫇㦑崔柿佼紷椠㱁䜧狫⛖嬝⪠澝୦毷Đ㷤癗彁䯴⠾珍Ȉᩛ槇㊍棗⛰ᶅ㧣畘㫁嚋滩ⷃἒݰᶂ㴣杔桗僽̦౲棡窳ⰽ盞⽫婇䬀簣ମᓵㄅ瘘疖剦䖕䀹ࢂ檢宦检牝ᓔ㱗箍᷾࿳审灚㡈䏉度㋿洆㎽䴕䩚牵λ堓堞洚;竨弞扫洀旍ಬ⯵ڵ㵙ೠゞ嶧瘊ᒄڠ䜧⤻㭝ᣚ㱞䭭⎒೭嚆䍧䐹ᒝ众竺ᬨ痣ࢯ屜፯⍩♢坢䉦⢊⒆ᚫ尒Ⱒ儵港㟻惡ഽ啾垱渚猽䗍盥䝪Ἠ祍⺮勶壷㴥໴㠑洋㼺沄⣰㯴ṽ⧙l⿺㣵ⶨ盙妑穂䘿墄ǳ߲ὐ粃ࡉ硞礎⎢ཝ喩糧䉬ႜຶ箲⮐犝䙕⩕烿⸀佢㟾抧縹㊀䋇䷳歀篖ອ瓳箕ΰ摼㭢䅢ఊ䝢ⲿᮧ乨悡咮擶ㄈਰໜ㠎扜㘽䂎Ἇ䜛Ⲉ戳焕㑙कᴬ俌㓩曧㸼䊔ốژ桘瑃幮ᅗޒ᎜真屉暂ᢿ䍐决ڟ䷤慳䲬燽䤟̿ಲ㢞僦࠸ⲃ䧋䮸䰄璍ᮛŐ㔈ᎈ᭒㊉䜻沿䚑戋琓Ⰳ㷃᭯୷㓯緱༔㿁罧䚖岐盡獅᥯嗳箯᫵䝷厰൨ㄖ櫆㌿⪈缒⛴Ỵ洝೮㩐ᔝፑ疀㇑俢ਉ፟ȓ獉᥆◃ᙴ㿽㔑掠䲖㗖亇຿৕櫡䞈䮔欍冭煓惤掤䶕呦柦檋ኇ熲㩣Ẑ煍㛯祖ᮔ㶸ུ㒉澇砉仁᧡寭Ṭ撣硯ھὩ玱亶媩洧梻䵐姉嗥毉֥暲摮憔䜒疑෎勛ੑಿ䋁䏖⎜䭽椉曋坡䜚畨墎榭䜍㒻㉄紼✸㥥஖呵㞚䕁ዻ峐箬༌磥タ೶ထ圃㋬剐礜㊥ᖏ宖煅䪺❎姥玆᲌澓⵬ཝ卯䇧依媙楊嶸庛廬嬊ᱯ➃抮忼⤗Ꮊฒ㑅将朸㪂઱⟐䡼杹ᥬᣚ䂳掃෎ど寧᮸࢖憦朣᪌桃㹍ᙞ೪推᭦㘑䂂綸㍀㧡簚⢜榕䜇὜夗絤殼㛅叇徸ᅴ⼊シ渙ᔍ楬伻ᓷ嘒伄⣉笆䙿篃䘇୏ἂ獳儭峝⓺疢㖆ㆡ䓻ڿই懝䞏᭔淫ᇮ卖ᴊ亪⻹㷪溇ㄿ暚⼠洎ῂ拓澔೔㧎絳ဏ姥妷஻░ǋ᠞ᢼ瘕ભ⑙潣䭠❾㞡璷䆺⚗㈙ᘱᨺ犣⧯彗狮畿俬吙䴍㑾ᢜ姏㬭ঘ繋㙌⋸㦞⏑伎㟵汆ⶼ斜圚ᯔᯒ瑫䙬૗ೱ⮬束嗦䪧֊犒榾❊尲立櫔扞嫤䶸䲊㳵延ឩ㆒ㇿ➩ᵒ笣傎᧿ⱥᎀ睗匁園ᮋ嶌㪹ݩ᫜牫绯⛔䛳⎷栕㤙架⍎禒↴❶姁⁋෍˔愕ᣕ喥㋞䑶᭨濅㧯⠑ᾊ柳≯♝櫼ᯉⲝ㔩劇坻杝㫚⛃ᢚ罋は൒章獏矾㙵涺׋ⷍප䪜媨桳罍束嵫卛ⶣ㛭文᳿ၛ七᜝ᶦ染ƌᇛ榜畈派㣕暇拼咒ⶸ枤璒犋窮≷㴉⯤沙㱒憊㙿⮇Ἁ䫶彲皻Ԙ湔ẉ㎚澉㋵绷ჸ溑ᖲ吋 糫ṏ勛஀毊涫㉕緲捹溇බ朅徚櫻俎猍竢䮟⸧㏁炗哾殞嚰㝍岪杫ଧṟ໢⭊䵇㟭䗗⧸嶀䷋坱御㴻㵮噟㌞㮎漃㴅繖о⎙冿㠆嬒恛એ浓ᳶ宓ᚫᙉ忼ኾ⿗曖ۼ⿶撃䎍嫜㛭㏰ඕ㲵号杼஄喬矤᫊櫛篏佘笔嬥氭㪉漷㍻䦜嶥囓廪燻ᕌ埒໭ᯠ漋㦝䲗惺䫍巃埚渭㲋廍⿞猉終深叮化堋枖↷皳ᦒ磛ࠖ᥸Μ箄湏㞕䵷㎻⾕檭砛䩛㮋倽ᯛ໤᭄⛑ㇵ瑗㳿ᾙ緦癃⻞箭囯淞洐䮽也㕍姷ᡝ䮊㷡暇婆猋ᓭᗖ䳱损湮㟣甇᫼Ď巴㨻娎羛ᱯ姛૵㍪䵐班娗㶈從෼ໝ姞杳∿ߐ绾⭎澍洕樛塞⢄巤枝寓㵓Ḿ彐䂀叚໵㐭礯᭸↯稁൤㐢晽檦㡶ˢରⵔᶢᣨɋ⣫י嘀嫁椫ར⑰ᢚ௲眬ᢠ㉮月䱟םြ㊑墫ⴶᘾ⌉௾ᢠఃഷᇽⵘ揶㘯嶊愋䍍ₕ崟卼⿈牽僖⽺ℓ䝻坌㳦硅沏䟘⼈䠒澛㥃䥖绹⮐㷕㝰㸒畫攽䢓圃⮔ⶠ炍捯ၛ椔涸㛵᥮渧亿睜ᛠ箺唯㎵䦍份䄌ᄗ㛄崖焇៍曕绢篧䱦㨃睦ଢ଼垉㏊橈㺀瑋ጴ矒朙⊔ᱠ烣呗穚▐揖๚㥑玧࿎㏓ᨖ㭠䵛ぃ䶯᠕煚珜㞎㾞缇倎婕㔏氎ᵉ㬓抯幝ᄏ㬚癠㯉瀷瀿˲ע㬽湥厚冯汝⽎珤ྮ㣇ⷝಌⶸ禀䟎汭ㅝ䵲๛瓌搗ᘨ䀖稇翌㽘܈㰋瀘翼僊䳿紉嗕为㮮皷眏壙漋ݢὒ煦䱎九徒巙修㹥猇␄֕檈杘᳾㖫壏卙ᴖ㐂ม娑晷秭咟娍ߴ峽廋䭮♽洛嶯⹘㡡缓Ẽ总⓮㰌➒礔潏㙙䮞揱ོ夵戇屼结㯛䝏ᴂ瀝劮Ὓጃ曙⾸ᲆ瀇⥯ᖙ瘚枊帅ᣣ䧗৸㌔痞⼣㦅欷㙽淗ᇲ᎟漇㈩姏⽯⌒㷬⿳嬁煻Ⴎ厝ቧ᜵㖼琽硋ଢ଼朐弗⻔嵍畷稼⮚ؖ杌ᱢ珋呎䇝沉寐晅㿞悇㵷媖䗥埓㑆綋拻䧝ຐ爑晻㩺慧ᗏ庖ᎇ枙巳㚇⨻対᜕㏙潔㱞槇⺌保ヶ埋巶筛䜎㉹ܝ䯶筧㮍牗޷⎒䘃燵宖硋嗏๝愎᜚猧㣎悷䥽⧐練矰嚉㛒䚯溺椃㮅㌟㴊簷䙾↟ⷾ埡岅㸧䵆✺䈍ή滧怅撇廼緛ዬ歎Ὃ㗮瘎໸䜛ᨌ澐篻↣柽㳽∅ᝒ㝥㈉皮䛽׋㐊湮崍涝式᭚缙䝦嶒猧业沜ἃ䟺⫚㼃祝悮䟽缜៟洩罓䀮㧛ਐ憪⾹㦳爃㥔㧔㼂併忲狇线䂘㜓㯐Ά㳓愒纽⎗另ߣẉ笕痗熎䅇䟛〘稫碋䑽㎒☊箘㹁兇冇䞌⬝簈睟㹃簗䶾㴙嗭㟊㿐㻇墯Ӹዛ㯌ᾗ㴫欻ìങ௱㭈㳺灛禾佝嘘民濗⯓纣ݜ嚗䰝❿岌琋劾庙痊䟕溈粎哧⸾䎛ѧ䞹忖穝硿沞㘄篶廯㮾爇䈼瞝氕㬳帕眱忍彚咻呡౅温梁恌樻ᇖ䑙ἐ唥櫛ᥚ憛Ęᛠᜈㆄ摏稽ᅱ巏㷸䨗姑噓攑ሰ冸ɂ旦㮖䪟ᡥசᝳͲᗾ匋⣶砐便׼➥斗Ἓ৬஠籠⼥䢥徝┅ؔ乖◧緄ᆩ癤兡ęὌۂ泣ᩈⱌ䗸㿪㮩ફ̶㴠漭⟂喚৊ည烁帤桘慾䃽ጥ䘳ᡤⱇᒕ悋◚⦀䖠䠠*㯈$偨੸Ҡ性娮剔I扌̠࿑䧦支ᓦ䁴♼‹■偱塘”ཽ濯偟椘௣在彍㩕款殚㘋Єᾥ䀍朷௽熖䷠俜Ὁ㥭縎巯喒㬢ẞ␇汅ᐪ؜៺烂翿幏䬨匟͖〚䡭ѷ敿㖞彩堖忚粺࿏䒡ܘᔤ濖⣭磠˿湱⸖⯾笧ᷱ牋䋾捨Ḋ掾⿍绶㳷䍟篽௰珓淥篗磏槞戔‘ᫎᳫ暶\"࡝✇緽库稞䔼㼬抉䙏抨ጝガє罯掷獟֝⠚堚徙簶冞☞ᰉ䘪绋箒ᷟ䐇仿ǿ㟐帺痷亿刼഑埋亯㻸环ি㆝耜⾎ḧ珠䲗⇾廝⊛笔珻ᕔ㽰ⲇष碫皡˟䦤ઞผࡓ吗䰋念橞罼繺粯竆䏷悏凰ᇞ㮁栛ࠧᰃ琺忐る纄㗳䧿猃怷䛏!೼ࢨ圐崃珳徦潏纝浂箾睊榛強̡戝㚚䀩Ḁ⳼㾴㨠⥝䧱‬瓍嬶b㾘ũ絷祀࣪য়仲㜞䖜戦〨氍䁇⿎â缘ˀȰ୏椘Ҡ斞㈢堚ḅ娯㸰栲炎Ⴡĵϸঀɪގ㒡䰴爥欤⠊䵹ῄ径ƥ児⣠ּØ᢬ʡ哵䕰倪瀁俣⁶䃣绚Ƞ戀๏恠㓟ㄡ刣᜘⠬堾全⾨゛Ʈμԭ珗渟䮗ಊ㰌⸙瞕䟇姽羷㽖⛦㰵嬛爀‏増о㺼䀤↵☉᷾柘á幷⥼߿垐᳟兠戡ἢ⨧䈫⠹ࡁ⿆䂼绺Г稈य़械ⴟ⧞匣᠘气翥ぉ⑆Rù̵Řয়擊ᯀ檊庣ḥ乆砾忨み䄛稡̾䌤൘ᨰⳢメ䈡樥䘮䐳偘羡䃃ǩˬۄ੬೐⍀堐疢ฦ㘭搳⇤ޯར䅚㑌㭔ൈ᷹䕋㫾侜ᰧ⟒嘃祧㞪㝬ἜЏ墰獫滰㔏㺎檀戧⠑ᚋ⧪₍䂸绒Џ䏧焐ሰ㄀务䆣㺢含尺ᡇࢃ惉䆑Дф౐ᒰ㺀䩡爣ἥ㸱ⰳし灮ℍ䇜紩ݠ࿩俐㲰繬⎣⨙䔩摮㡈ၿℋ䆽冎ݠߘὨ⊀䱡枢Ⲧ帯㈾硓䢛㾋㪹̙ࠜ࠴᝿娷⎎㨢䔧㔑؋叡垡眪䈌ʬ簊畣旳借Ⲯ䓝㚻ᤑ娂Ꮼᾶㅨ繛ʥӨೣੈ⬀䕁ƣ䜧⤬⨲攮䡦õⅯφӜ஄ṿ䆀禡▣岤䀦堶塎恿惍䇎ᖖӠॄᓟ䄀磁䩣↥攫ᱣᑉ琡イ朁䎵զ࡟挸⦰䳡噢猤ጨ爱か灡ゝℹ䐙հॾ⭧忯Ϟ稣⺦Ԗ☌恔毋Î渿籞䫢೒戝忟ቁଡ଼伙ᤖ威囵傑澐纻䕤؝抰ी㈠忁㜢禥怪ظⱄᢄ傾Ⳉʗ票Ꭰ㻐岁⛢☤嬮☰ɧ䢚グ;˓َ懬ቈ㾐粡䏢㤰┭砼ᑚ⢀ℒ慲䋂磲ੴᩐ⌐璁䙣˃᤭ ⁋⢂惔䆍䍭Ĝഌᢈ㯐䚺ݢ㛙ᰓ筇⯪梋缻↌ʁߺൔṓ哯ᒮౝ玤䞒㐾瑙㡭㭁Ƌ䋣䡠ࢿȘ❂₁B⠱缪఺㱂ၺèᇕ䏀䟤஢ᲀ⌟ኁ⑂⦥匭堲籓ᡠႦ㓌⎃禞ୄᐘ㎨冁䥣䩧㛣ᘹ㡃䒁湊愰⍏ۤঢჸ㍰玁浣ⶤ匯㘺䉚⑷゠⻝䎈ࠖཔᑟ伨䰞緼㵺洮ᄽ濹掩佘ↆ㱔ᥱಈኣ䧷ᓎ᝼䁙粐渿湡椬罽眒⎩ԫ矬ሤ㮌ᜱモ㱤䘫焳ⱋ䣸ᇓЀ䒹ౢᗨ㈐檁喢剦弭䤰⑎䲻ࣥᅅ䊯׏獲᷄㌬⚱䫃ᖧክ刺䩟⒚儁ᆏΒ䜊༘ᖰ♨凁厵瘛瀐ᬅ叩翅儇ᆅȣ㧙ऱ敘ⲇ኎媣剘⫐ࠈ᱈ᾱ᝛溢˝ݚ㔈ᝄ㞐佡ૂᖤ咮Ḽ䁉咘ࢶ兰⋏عড়ᶴ⼐榱ߣ呩Ἢᔻ橛ᢖ棝䇛␂䚁䑪ჴ┢㵱㷂㩥ຨ䘲㩀⑹棁ᅹ≤䙆घᗴ⋨佱歂◙Ĭ瀴㧱濕ࢠ凃⏰㤬皤ᕔ⒨征姃㎥縒།ѿ撘㞁懫浝گ甴斨ぇ6ᯜ唩旵呁৤ㄳ澆䉏㸂㧸䂏༥䪟㺨紹䔚缓ↆ⟣ֶ❶ㅘⷉ稼䌧恳庿ේኽ䴘ⱂ㯎查滇ὼ↏峃妔ચ᮸㙈䈁嫂淃庫ķ穇㿖㼠ㄦ⊡䙖೚ᩄⰸ涞绂⚦ڬ㨼ᩀច廰㳦䙢અ檬㹗㓱叼䐹暬儹毲池䃂㈟痝Ӯ璎ഴ⁐䯱畂潦咬ᴳ៷䑶壔决̡䚅࿶ሬ㼐碱ᒂ㎘Ẁ㠏ᯡ䞶⮀开䐊砱ඒᑤⴸ䞱㧜မ準㨵㷩㑲潆Ƥ扷ёି渽䞑⭑䣃澦ᖬ縼噛碊墩ᤊ掔䗀௿檔㝸䲑捂坦㪮ᬾൿ႙ࣘㄣ䈷ߨ瘯掌㤸尞崃໧冯尉䙄㲏༹ๅ揧䛖牼᏷呭㫱്㻥␔㜾⩙屲䣶熐击䜝࿘ᗼ❸孱悂ᵥ䒫攳Ṗ羠棛ᆭ糳䓽㑦ᦼ㼨䮱犣㏧潒ଃ㛯忌ᤅ焫∺ّ烮᭤㎘剚㳭嗦〶㹡ၞ岆ᆟㆍ凸䠚୶ሼ㮨墑ᓂ㰛䘬弻ృ⢜ㄞ燗拚䙩ࡔ᜘㸤缑Ճߤ㺨┺䅌ᡰ㣖桿⍾䙤儎ᦢ㗈丩盂ࡤ࡯␱٘䉩⣻㻖∪ֺതᆈ㸘淑ㅍ咚⚫伿之Җ潿縣縍㡃ທ殛䕏㴱渃⥨紬ਸ਼⩜䊉ცৡ戮䗀份䚘⩀瞑Ⰳ㇤澪ᬵ硈䉺ࢲॎ˨ⓥ૱Ḕ❤畱翣䡄ⓧ傻⅖䪳ӣ৸Ꮟ܀䷜ᢌ❰朩ᑃყ傩夻᯵䮠䒡ᚮ≪ևഞᅔ㰘家怂㆘慐¼⹏䂉㣦ǌ䑋䝈乆ᠵ䛘䵌ᱣ室墩墰โ䊝䒴৚ኲ䟀亊ᦢ㉘嫁嘳埧填ᢱቐ咗Ӄℨቄ慀䡠ᤂ─爑瑱⹄穭旌ࡌ粄ザ৾ዸ┅ँᲤ⏐喱悳僧ި樊ṁ摧壇ᇳ挨䞮ೈၒ⥣㟞䌃㛚摨☆幍桦礀Ż插⛈䷾ᰈ⍤涩㣂湄侮傽៿⊘㢭ŕጋ޽਑ႌ㐸義猳䵆Ⱪ炸⥂犑ⓛबዻ䛼䵉ጂ⠨嚱朲Ṥ㱫ఴ祃ᑱ䣜ঞዬ䠅ଁḒ⿈儑㸲D䄨䒲䑊ቧ礑兰䉝稇ૈᘲⲨ瞱ੂᶙ眔䒸ੇު䓹⺁⎸ᦎ஡ᶂ〄戩䄃絆ᔥἹ⥘璙炱䥏ዦ⠀䲉ᾴ⋤瓩⬲纑婨ఊ敂ચᒖ燷᎚▢仱ᣢ⢄弱Ṳ童箨⊳㩔Ჾ僫ᇥ⍱➱唩ᩤ㨘籑㲂嚘঩㈊寱Ი䒿煾紟䑨牾ኲㆈ绩犬⛄㴬圳╍毓ࢨ⢂刷硪䴉᳀⋄緩ళଛ碯┽๎એ䔗䦨厎䐵คኪ㈈獉皳廇稪璳⅍䩿ⓩ⤻ቕ䟼ਭᔼ⟘梉㞳燥澨檽橅剦ࢰ穉揖━അ撬ⷿ㧉㢲⋘ቭ砃㕔䪄杷๎䈽⑯呙ደ⭄矑ኂ瓇⦠䔷䑇侼罂∟ዎ◒䤅 ⫄悉ᡲ⇄⺫䜽㩁ᲄ㓁⧺厃⟯睅ǲㅔ濉祳⃄⸪溹Ց⪙焉楙厇⚸䤙Ẅい熉Ⴓ䧥䶮愲織ⷑ咷㹃䏌㨯஭ᗣ䗏ᛩ⇂㭅术㬺⹊沙㤁Ṏ剮✠瓺ᩴ㖔拀痲帧Ū䊼崹⪏㤘⨁叵✨Ꮪᆚ㒤䰉⽲╆ũ岾⥗㪌咽楀北⚒䳶ᕚ☬溉㧲Ϧ♪檰穒窍繒椿剋➰嚟拒❘嫩㭣ቄ棯ᬺᗷ㊟罔䦾戠枖䧩ᴢ㾦ɞ䯝羺◵ツ˲䱨ஊ㈈紙䗃˧潬✿ད涱⳧惐䠲䧤ᐩὟ帹ᴹ䟔䕳᮳伫ბ㪝Ѹᨑᆋ兾爹❳ᦌ絊㭱㙉ׯ䂔洞佲毄፨䆵䍃᪈愍㇡劯⛜䵃ᅒ㷿⾾瑳獇㪕庼䇡⊄磳⥌Μ曶䶝ᖊㅄ䡲垃擆ࠒⲲ濭ࡻ⃐ģ೮⟈䴣Ḧ㡐劉㮲⚨౪Ⰸ㵘把唘ᤫ卶◉燀ᰨ㱄穘ぢ恄䟗ֳⵙ䚛䣂⦌㋺穂໦Შ㮬橁杽ⓘㄩ࠻䥊ᴽ㣛ᥱ⊪ⓒ佣ፊ㲴㤉㳒ཇ倮ᆼ㵁劉璦娅㌿䠐俒ᡂ⒈炩䙒忦᫬ኾ䵚偩ᓪ幞⊿ᡲ䱫ᕪ⒟Ἱ厳滅綩඿ൌ㙸瓨ᨛ匵硿ओᑶ⸬纉䨢咅ᤁ㖸孮䚉杺姍綀筞䴣ᎋ廔碮⭔壥権挼پ⊂烇⦔⊮祷਍ῶ『Ⱙ⇒෦僬㦻㭍᪛ᔛ夤㎵ۭ䬓ኚ≔憉◳ᒄ僬斴獛ᚆ瓜ᥘ㎅ݳ佭ᔪ⬤珹㪲♇曪Ꮈ䍈婬㒯奏ᤖ携䬾ᴮ⊘䫱垜曇澨∁᱕䧎泉ॎ抄▞乛ᐚ➬垉㺬㻦⻫漾䝌٥᳊兴爹栃䰅ᛊ㓌筙ኒ僥᥯Ꮉ䝇橵ᄌᨄ关⚀匨ᄖ∀冩暓䖅廨ҵᥙ㩷ᴆɿ㉞椝䮞᠖∰梩槜ᛇ扬渎絝䚗ę凜Ѝ⠓䩫愚㍄籙坳濩伕娯䥑䪈唋娂剭撎䭗ᬆⴠ䫁⼳㳇橯ರᕑ㩷攁⥟ቝⓇ䭣ဪ㲌癙ᝒᢄ槮Ĺ⽚溎ᴁ䦖獦☇倅ზ㉔牉挒㫇⠮ⶴ幓કⳁ৾珂☂俖ၪ≤獹毳剆浬熺浂ṡ擸㨀ዱ᫚癹桚⇬嫙㔓亄独枽⥛⺋㳽㤥吕攷䦗᙮㢔棹଒瞇⯬垹㝞纣㲩楼匾✏䦇ι㷜憉伓䠄㾑䌴浐ᚁ咰঱猴♞䮏栮㔜嶉䄓囅䇮⒳ὕ㱼糁慱琟⑋䲡᢮⁬䵌ٳ⤄俫㊵䭃⹦㳈᦯爽柮䡟ᗌ䤬杙㐪处き縹͊繼哚㥳䠵ӻ䫭᭲◜吙㜒洄ࡈ玵潄婣䍩社犢朔璕敺㡼她వ࢚ⶒ㬵寪⺔粹㤩㌅斕䨪᏶㕌瘼瓒䏇偏⮶⃚庍ʼ׏㌐ᘰ䩟ᩮ⣼瀥唓栅㇮䪲䵒䅭㴚㦊஻朇䲀忞㰸稉∪ 普丽罏乱哰ऽ劝敟㐗ᤶ㮄䡙硣㆘⁈䡷ᅅ慿糰姮吀ᗵ㊡ᷘ夢泑᳝狥㚭⮺⃟㑶糈ᦥ㐍撈⭃ᓲ㩔嬥㒓䜄్ᮼⱊ䆕紙↣ጻ栝ઇს㜢穥⑳㘵㉍䲿獀的⽯㥁㌥搠⠧ᙘ㑼竩横潺䑍⟇ୗ撗瓖榠̞杅䵼ᓎ㠬企碫䨶ቌ殻⃅ᆙ⋔䕞㌥➈ⱗᲾ⊂䜙䪒場⡍憺ビ冎ⴒ崙㏀摸⥵ὑ⃜氙檫瀅爫呸䷵ᱯ純燡஺ᕯໍ቎ぢ壙ࢵ珦⫯涿䇲Ɗ⒡䘉્፝ଖᣎㄢ摥ᥰ擦䓩Ԇ椶⻄䴛幀Ɣ旳঩櫰孬戠ढ⪄坢ᐎ卓䱩䚎ㄠ粔朎䋇溎䃬慮殕䕙ᨓᦲ柢暓嵡㣖㌅䠂༸厱㒔憥Გ砆ࣨᖾ僌᪃峖䘅㱊昗䫋ᶔ嶌儙屲盥䑪硱絍穸ʤ⇲珺昙ฟ὞㘢桥ᤓ嵫౻祎䥪墦◊੪ᑧ඄垺㍢倥䱃漅⥖灶෦ຌ劳⹯剙ᜍ戰岛䪐嗥液∅嶭䮳磞⺜匓委励栗ᐻᵩ㖜妙ಓ㤷可摵Չ皖㒷妌䪕ឺ⥖᨞㻂䋩㗒➅硏喴磂楫报ز琕┛炴儮⏌䃥忲᥅恎㩸Ӈ㲒崓䥊䩻䗊⩨厎げ紥䬪ᔴᙏ䙾ು慭勺ᦦ䬶笜ⴽⱞひ枥淓搇ፈ挺䳟憄匞䗰௻⑏䩙ᄢ㱂偅摔㮨凬穿㍛榚糿▻珆ᒊⴑᙱ㋒燥᠓ࠆ㉏ᱰ噕ㅼ猕䘞䭖ᛳ仸实⪌䂉宒㨅้ٹ⣃幹抽Էକ⚐⡔厑㘘卥殂憆䜨䖱泒橨䋀种㋳ᚧ俈ᮬ㩲揉፫ఆ㽖⾾◩⦉㴍昔䬒ᒾ౼媙㦒稅浫ិ৪ⱳᥗⅲ䋕䖸ଗ᜸⫸彾✀䷙䚒䆶剈幽Ⳕ熓岻斠䌋᝛࢜崁〪愅恊疅彌ⶼ磃冇斝◣䳺柆⪴宑✗ࡥ㢒…揪紅䑁Ẕ⋂滑੠昈⽏ᴥ⿲氵♫喥㕎禲㣝㦓热斑ફᔿौ姎㾒嶙㙲䞵癎䶽佁֌ಲᕪ⩸ᗟ䣂奫仂䳱殫㑴磊ſ罁熟ˆᨍ੸摯䡾ᏹ⁌巉怲癷ᚩ㹷ᓀ╢劵秳䫀囊⦢娼⹪厙㏫䙵Ⴭᅼ勞璒拍昊⯭敷䩨巅㰴嗙籊灶ೊᅷᣄ敺狓ᗷ䨲噹⯜唜⛪择仒㣄䑨硴ϸ⦛ಿՍ䴍៥䰨坥Ⳙ皅罋䝄嵍Զ瓞䩡ⓨᕩ⫈᙭俲劙⺢珩䑋੷狎婈⃆冚લֳૈ♿䧢備⼪䴥㡊⍶慫䶼罙䆄櫶׊⮕㢵⥻ᯮ㳊暅孍渴掕⌏睄ŷ狑▞ଡ଼喜⼯ᐱ♲䎵ᳪŶ㫊ռ᭄ᖑ㋐喚Ꭿ᙮䡷曕⚔䅙嚒ࢄ塈᮶䋅㆟⬍䕦૑昴⭘䟅㠂㻥Ջԇǎ浾㋈啾櫋槅⯫♖⺏惦㈂䂥ӫⱴö共拜๿狨㦅㔏⛘⨼姺㝒䈥繓䂶㜭ॲᕸᕤ᫪禣Ⰱ坭䡘唵⒬剕㶒⃶僉સ䫒╯匉ᘓ䩖ᙍ⧲單⸺峤綫㌴坋敵嫄െ哀䦢殪咃⡚噵㩒咥䫋ᮆ扨繰ཊ畬⳺牥㔎垙⪜徚⨊筵ᇫ㹙廎摼ᛖ㦈嫽旒⪞埿䰚坍Ⲋ潕簫孶䇍⭱ዃծ狌ᕕ⏁咸⹺山≊楥᳋狴拍ᥲ䛐啸᫪ᖷன咏ᛦ奮噒匵᫪ᵪ峊癹䛃窃⫞䔮䨧ᛕⰘ哂㚺椅窋掶罒ল⡤⚕漾㇈絠寃矩ᮈา犬㢽欉ᅈ窯˫㡺䳞䈦畑ᛨ哢枂ᯚ庹᪜Ҵ䖮ች߼ⲃ嵪ᙶ㉙窠˄匱⚲狅箊ष曍ᙷ˝暄㪯㕠欙嘋⩻᪌㷪噕䟫ᓷ垮卺㫝癤䭢㖙㒳噖䲬堢ⱜ姕ᐋཱུ磉Žᗤᒍ嬂֛䍐哈⽾帽㍲懥棋捶ᗍྷ獟㕦ᒾ☆科✃⪒嗖◪卹洋漶ឪ羵狀կ䫂瘍旚柂ர唎Ṝ䠠ཫ௵㵈統勋畿咷㗬䯫ᚭⰡ娍⌚綥⭊㟷⬒ᵸ⻋ᦑ㪶䖁㶸吳⫮发⴯⡙煫戵筈ᝰ竞敫笁敫珿垡ⱁ嫭⌜瀕㈻柧巊僳廋涞ᓰช毠㛍䫥ᅵ㨦岅粊㹩⿈࿏⇗䎒۳㗈ᯭ啳⢂卭☊庅ㄌ䠷䐭畵㭈䎒⬖㕒樬噃⡱嗁⎒䖵㾋㍷㿊䱾ᛘᶎ૽ᖹ⬟啎⫾彃㎊牕▊㭴㲍炶ǀ᚟㳾║䩖昃⺒勥㎦嬵篪⓵碊煿泐⎏䫟楶此㓈皽恹⍌䬕㧊ไᝊӿ˄፯᫷ฉʝ咷䯑奃㍪澭缢⇴ʉ⵹⧐䕥㌍疁ᮗ呤浦弽⵺甹滪䟶泉᣷㣏斉勠ց䭓埠欁偼㝚朵㊊ᦶ௎㙹᥺䪀⫁ᗝ剤囸楷ᓳ⒦滥ຊ➷㋎瓺৉䆘⚺㑳⮖囲ⵉ布⶚嚵ঋ楴濬ӳᇒᕱ䪺䷝᬴㙼沩嚭㩆䪭墺ၖ棱灼糏፴曶䘏䬀㔍侹奎⟂瀅筫ሷ໎䡱姕疘䚶㗗ᨣ唟⣉嬓⭜岭ྻ杕窎糿⧕剬狵瘅᩺㖼உ啍☆僵忊❖⢋拽ド湥೿䵩掦㔇⾃ᣱ㣲旕ぺ汔㏍⮼ݔű嫿劦ᨢᘌ䵹唉⋦嵕⬺೷䊭泸ⳝஃ嫠瘁⯑㞒䠡僫Ⓦ埭㿐坕⊎⽿监⮆ᜒⷉ咁堄暶對ĺ嫍෋磖㖈l囙ڍڸ䶗欂㙠滶姃㵚皭妺僕劌ὸ姎୳⫑ⵙᬦᒖ丸傮㽒䐵䚺૖䋉䥼嗆䮋嬟喾㊕撊殑勅❶彵ࣻή⎎璷燉㖛⛐畊嬣ⓘ洙厁㲪䭍攺泖ႌ歾凑榒擄䷐ᩲ㗬欕幻㛲勭硻䵵傋⳴繭㒆曇滽⬛╓⿍⨝➈巭㉻纴晈ᛵ㗉ᮜ⫡䶾᫟咂樑嶥⭖擕ೊᵕ王㭶᷑䮙ವ㔭ᨿ䐿⣶婓ㆦ䂍昺ⶴՍ箳⫟ⶅ櫗䗼䰖撻ⴵ嗦ㄶ剹䰺⦇Ш㖁ᇍᮑڬ淄᪃㝒⬆弓㋶笍ಫ䧔䮏۷嗒᭸嬙淍ᰜ㕲湽娛㍔湍忻৕ᦌ滽潇塣圚攼婳噶䱩匣⾚嶍佺䓷㩈擲ᗟ䍢ᜑ⵨嫮晸涔嶃⁇ᖕ昴悴⦬䉷㯡⻐窶痰ⴴ支⤱ⷂɪᩅ弋⡻篏ᐈ䀦┾ደ㺖ᦥ䔹䴶ቩ❥ⓑ娋勧柋盾ૠ㮓棁涅Ꮔ㝡殓ᬧ〺憍嵫◇劎❼㻘ᙥ嬁ฟ㎙㟚瀅啕僺䎉瀫㝴澍侰㷂⭧⬒ᶪ䩿㜡潭娧㧺䪽㐣᯶亏⫾擂இዾ祿犽㔢橔媃㮶细ⴻ䥔㢏囷䏛祴糢ᵹᨤ㓕⾍嘃䱂䷕ⶺ㷖洧惶ዉ㶊㛇ᶏ婼睦橙尕⊦竵畛揖㔈災痍ގ伀⸚㰎ᛞ⭔吇≎渽氋碗羬姴⏕官朇痕㰒㚡⬱嫃壆报⼻㏗溊恶ⳍ❢㜏Ḍᮋᙇ⦋廊崮紹㔋疕✈竹泚஛૶嶮ੰ㕣䠭墷⸇➍ᑻ巖⤏睉᳀䍺ᚼ崮ᬹᓎ欉彫⸮擽䌓湖ċ泺緂睢檥浯᪪ᘼ檑岓ⶖ簽෺盖潏糸痐୫獣渃㗆㑕槱媳㩁㖵⛻㻗珎ᇳ㏔䞞漛ᴿ檆哮濵坛㗮䅽型垗ଈ䷺೟箄盿㕗ᯮ琭⽀夓㥊槍剩禆爈Ϳ䟙֛Ს䷤筹㚝䤹價⫎偽঻⃖䌋㫾௒྄⺶㬚᪎嚍橑巗ⅎ涽殊恶༉䫼惱Ẋ˔㶣宦眮櫧嘗㚶磽㸓㾖ਏ練ᛔ侄ᬒ㶏㭉睲滧峩⺶幝ක瞕䣎㋵᷏獹㛫涧⫕嗾涕哗⾶偙博។Ɗ廵竪杴ˤ㸗媄ᖀ檝儿䅢嬙剺䪕ㆋ㧳彂歩⻟涫ਾ睻淵呗⌾䣽ずᓔℊ⻻䷂ὣ糈縔箂吵⹍弿㓖歝発㟄㨊㙲㫕奩相滢ᵶ瑖浱咣⑾矝澪⒕縎⋲䟕᝱溾啩犕癇椣唍㽎櫝壺㾔⸋䕽埍▓滒㷏㯠瞆沣冿㣾暉√ԕ⩏柼某得Ჸⷖ泦㕟⨱巷➶痁㺚⮖㽏㯴ߓ潹㭦縗⩺嚣植倩⩶倹䝚㸗ᴋ矽竓὿檥紬簙嗧楿吧㼞湽䠛䧄ช偵⟎ᩙ圎㗗㬷畾⹿嗛㾚䒅呚☖㠋槼ீ枙竭ᵮⲰ筺⨷咲㙎狭湋ᶔ恉ײᇗ垁✑ẉ㫍ᆗ欿寏ⶺ旽栛志⪍V翛浠嫨ͅᯨ൨梙怟ㄒ凝Ț志嘊塹埉㽵廯緻婃ᓣ澇圠竎䃙䦺㴗Ḏ᧺矃涱缁ϡ玚ᔽ䡧冟≾䅭䟼䕕䎊㷼悙卨盵嗼ۋᓧ⢩呫▔礝㶛ᐖ后俾俓睹囮㘚ݷᜠ櫵吓⃞愾㽛ิ̉㺋寂⷏Ỻ涭㪋略滚冠懞筽罻挕ሎ忶⻚⭥㪰◴㪱禩䴩敬㨲䲴晚೧寈㩤䧬ł୎ᶉᵔ斂Ɽ嵕́灞屍⏷Ԍᦴ⧲爠ᢖ₱ᇢ≴ᣄ屲ὁ百⋽㩢矕噼珱䖾䭵晘࢙㇂ℋ๱ڰ㘤䐈ⳃ㠡別愮ᡂ₯᱔ᬌ㪁䜝ࡐ畣㡨⛹ᡋ☻‣䂺斻㱁㹯ↁ৬ὓʈɐ⸐ᘻ๵㭓滭㿣⠨Მ׍ޔ嫙瞳暖ு匤Ầ䠱稿扠ᢉㄐ懻㢃ܮද烸䠤᭤Pအᩂ㺡䯾㯰Ɑ໺疹ḋ啩䰉཰橇૚Փ墷㊐ᑔ䧴框∖㈈䬛哨吃嵕ı慣Ƃ⩈⮤䐇ᡧ瑅∍೚䆼恬ǈ㕌ぼ㩃፡䞋㫍儣吰剑␫ƨƠ⇆רરၬ䱣ᬋ䤙塰䦰揂Ꭵᇤᛒ㍀審䡤廽⾱笽㈠㷷㈺猰ịᏗ࢞㈘䩪෰ũಬᣬ煀࣡因ⳬቕ㰼䥹ሂ䣼₧䣀ʹ㏯䶒᎕㈙寒⤆羧欠⃴Ǌ⺅尷㮑ⓄഠȠᲀ厁㠲搀⃢撆䡃⑼䀿棉ⅿ䎀沈窑ᧃ䌘ᚮⷢ婛珟្獢庩䠽စڔ㗄ᗱ䣴睧⤢㴸䀭璑ፃފ⍥倪ⅠɉࠈƱ䧠⪱沭ʔ牞፞䝺὞䣒䘥ཤ疎埧㮨୑㚃㴪┽燺揝判罬␒䝍榴ᯤ〬ቮ啮抰涭޲㑒㩸梐漢廃㵇ᐅמࣶңࣤ䋑Ꮰ禅ᨭℲ復ä㱳䃧ᚫ凄㶸睑淰瀀琡窧ዢ〻婒懰◠䙱箒Ὄ㸊ෑ玕㥓炵寋䣆沞֠΃ऴ᪅┻燼粎⣿倵⍇ࡂŴπς們䀳棱घ㤻䑑ӌᎣ㫞䢿䝳Ӹৠද塱岪柦巶璂摖粙壬ሐࢢ㭝̖ŔҀภⰐ≰亭䪧ଢ儢瞸笟捤䯪౬¨ल঑洨☠煁ିጷ⻝剗傀䢕䃀䵎䓑䍸旑缽秐Ԙ弻毁䓕ࣿৼ◄瀥䜁ῢ㡤挠ㄳ⦝ֳ䢸⩚࠲䔎ᇭਠ憈侈柂゠ᆩ䠳慓䖯䂻墮抙扇৐␕炄パ榤㧽⶿ܽી桬䒿縈䓊‶঩ጧႀøϪ઴Ω粳㉇ᯂἦ䥗(䓷碏ᎥĴ䵬ᅲ㋈絩崳ᨱ婮ᠢㅞ⊈ࣩㆹ㩦⛭¹ᶱ䱰ᰤ⼳䱇䕣惑䠪华擪ᆧᐍ殒俖Ἔ㶜Ƞᠠᴡ皡硢缪䠬层ₖ⡚䅔ጙВつ恉河⃆Š精托怢Ъ凍ጳƂ侈撪㯄竚纳火ٯ㘑║㲇⍎䳬厨䮪䴅ᬰ឴椱眽劝劯㙥敛卛ԈWጾ❆伶ࡲ㐲೉䕳⫆倠檻啐檝ᠯ䧉Ꮝ✢䲱᫚㈴灸炽Ệ呭焿畘抈㓭৘厠䞂ྭᮂ㿔窉曳獆⤭摲͟ˠ9᰹傳῜խ㓯㝹ڄ唔尨Î䃁ℙᮠӘ桰㤀ㅡ翀ܢ畛⟱⤑䒅⏂抛ྴ䁄㘲ᨄ㥨挱ᚅ笻稠䚓桛ビ⁸ſ䇙ᶉӴ歑嵃㳦㘚᤹䱁洺.焼幣䙫㣗㗺湻䝂ᯃקੀ崡့砻䀿恮↊絓磫ᢰब扠㾡య擖滧砯噋吮墒杭hۼคِ㾀┑嫮皀Ⰱ‹⿚姻ⴹ䍔Ⱥ๘㡚⓸烓≝廚❇୑嚱㣴妩õ俫ᡖ㓌敹嫓≡埠熺ک朻焝慤䁢䄊ˤӺH㍹䧂涇ᜂ疹ᨯ嚓ᾱ姓叆松掻ᢧ䦌竹兀獋盭ᰭ娪ຖ塘㧳惥淃仧ᾮ㍑ԑ扳ࡪ〠搠⸤㨴攖䐤㏷䜥໾ᰃ催縫 ὞珰晙䛣ᷨ㻽ₙ打㪁䣮冼㵞䚘⁆ᦸø柫佛ߤԔ攄ዃ埆橬⦿㈦⚇烶秊㏕ܝίῆ㲜হ瘠寠཭㨧㍓䲞䣷᧾叜暂䅧‶㔌礑௓ᕽ䃛嶼♑ᚉ㣠࠿㏒栝之Ჰ\\畹竓ԇ旹㖹歗嚁ⴁ娛⃦染伒䗮㑦Ὑ䷓䢻䗮紽潛Ό泳୅曬ⰳ໤⁡䘌禑俓㾆湡⁺⭔Ƙᴉ㧐獍灃伷㞨રೠຠ㤇枚΄❞⮹ᴈቴ琉柀⻠德掼歂ራ䌇垶偼僔庒㨭קດᘸⵐ寝(琩壳㩚䷬宸幝儼㴇㨊挶✱ឯᢦ㑜礱伽兆キ↺織䚅ആ⠷ニ昨妖ᲇ楝ら奅㜹ㅬྼ稥ڔ䃳佯⩎㲂媱煠䥘棏⿤ᨩ綢彥ģ₃⢌㱊 ㆖㈪䑐῰懡箅武瑖月ヰ矉䎙㼃淵⫋瑥瀷嗱㩎墥㛚熗ᐻ⃹㿉ញ㪴帝㭔ེ᭘㬜猁卮⼶掛䬅磔ⰿ拭だ䮦綢⺤墧串稥皔৊䩔尹滷⿂孠糪⦫㯡睍楓孀疬孝ԧ⓴安і淕⃡ȕͤٛ睳о㴂盿ᥫⰷ空⩸䀥Ბ㮯ᙺ䭥ჳ‡䔓匐㧅噤㚷ᅌ⺊੸ႁ憜䇸Л婴ྲྀ櫣嗲洖呹㍚㱗؎廼࢖箂◐䏜㋻眴庞㈊帵᮫㥜ṏ㛢哓妃ⴾ昚䮧ᚎ甤彈䈲甅䄡玶Ӗ⹹䓒䏝ý㹱μ箘唏沰㑒旾緕ź栭扸ᣴࢇዧ⻍縔⬐ྸ毓原⯊拫笆ٯ婤⣛䨹⋨c୵䛁แ᰾廲ਹ羓ᴷ⭬爿ⵗ㄰㳱䗩獆ិ亨ݑ㉇㋥䦹㬶ኖ湧壓咖䳼圐揃䝃ྮ᧨个沯᳤⡶ݎ᩸ဲ㦌ዲᖧ䍱ᝯ㗂尧厒簌糽ᩂ渴Ⰹⓞ㫖啱ᗙ̸垭喛洙㶇㼅䮝㉚瓎刋搶妝僻佭䯻ᚕ⼛⏵〲椅屋␨࣏൸䓚㖂猔◕⭴⩩ⵑᏙ㍒戅塽ἧ紕ᬋ棲䶐ᄇ拓綯氀ඓ殊忥㚵䑣ਜ਼缮洦ⳟ៟欋䗖䌷ݡ⺁䛵㊪䟥䞴㼷竎⍺㓟օ勱౓䰑噱⹆夼㶒痵梆㓶㠮犍ᛗ䖜ஐ方͗ᱽ⸆嶫ᜯ⥡䕋拶嶔␿恖绐䃠漠⭝牃හㅃ暚崴஋盔淍㻠监ඖଗ㘈毝噛␖変㚊畅䷝⌛ු䐿໙▝͸ẹ欤囹❚嬹㱿♎奋Ⱗ奖䈾竜䟗欛㼟䎬圞乀ƅ㫼稲棋乶࡭漹狘䀰㳲➛₨䜻࿁῱㞰猭䔓楷㋌䀠!兄㤲འ᤻ᇆ७᥻ᙕ抁矞෕୼噰涄皺侦楇㜠ⱗ⾯治䍗ᅺ㔧ජ᯸䚨溱嫀Ϝ抭䢻濆牌墹ɞ㲎䜔㪞ᮬ㞰淂 㼥䷩崀砡熣犻棘⪎⋊丕ᬤ㛼ₘ䌑̠ߤ⋸ሡ繁漦㝑䄦⁚x愤汣痴ਂ࿄㖠䟠〢棂㝞㸷⡅Ⱘ匳É侈摴6短䒻㵆劍伸璦斗✃⦥᭢䞸澌䒫㵨㫩翀糀䕂检૔沗ܛ㪷ᭉ㚳␉庠ؘᷤ➨漱㹁䳾焠ल更搻ᮅ䅢侣疒ݪ᠐ቻ块溌搤秗吣⠪刄䁍㚢瀙尫㕠ᾙ猳婛Ɐ䋽䧕䮍曮⸈寽朘䲭嵫㼥嬬ᡐ०㢏㓽⇛ᮛⓨ笟ₕ㞼潅崻㔈ϭ䘐䫑ʍ窡科ऻ⍘␶±ဢ湊¸ખ檭濳㩛ၭ容䚡焥㜒∈⎨䮶涪ᦣॿ䍭䫳瓗஍㊐緖䀬㱖槕孮㟝Ⅽ婭ϖ毭籨粆ᯭ㸼巙ध⨱渍ࣵ䅹⹃峴϶欍罻另岮棿巟箌㱓渎⮟㚩‣徛㯈ِ᠀㓖஌磽⇓琩棥᷑⯠砊涣廻㳶瞍呛ɪㄌ纥ᷝ殂盤⒋宀⚀淽庤孮粽兀ఱᠣ悹䗗揄⻥Ḙ᜗悅湳弃㩜湥㳛㊗甎囼㧔枓㛳ⷮ尌瘵ຓ堦෮筤㧻㢗紏摼ුខ⻊巚㮂眀䵑尃嶎瑽簶灰ອ㌧䷔垘⬛␷㰅♶洣峷㇖燍硛嚗ᄏᕸ⵫怤悂偓⁌儠䄢䋼㎜浀形f⪮㫽⏝℠瑑硘㮺⠁⅔䋭Ҏ翰ᇀ娆㹡珸Ħ侓἖䐠კ睂∺پ疄ᇨ嬖拀欢梺䞝ѕ硥⁛ߓ泷嵧㼠ईẛ㲗✎ㇸ㝚Қগ巗㭡ᆕɸҷㅖ昱椛Р猍੦Ꮥ箛ۧ嶧㬫睞氱怗㨮筽傛嶗∏ᛧߖ⸲ἔ㷟ℙၙ䴎ᩩʂढ़棑矆稌ᇻ柜䞗弐ⷱ叁㟑湻墩潎熝摃䕖籬㿿⿟˳怤㷈筻懽沯ᴗ㢠#戛 ␠᧼濝儹休᪀篍㜗溬Ҡड礝幨婧埮㦸⟜太缑✳㯈皅ˤ֨੨ᅰঠ㪡ढᔥ␨䠺ᳮ䁺筞䁹⎺ɓ㼰ৱ䣈䬖朌忽ᙖ羝ྤЂg瞠ᵁ媷㟤瞣缧刡灸〧⩙厍㓿ຩܢ㞉竵大㷂ᚽ懀ὠ䣁⟹⩛⊶硗⒛篛㟛泸ͳ㔶潝瘐㠡乂⤤俛⾄ɂ偶ߏⅱ澊˄ଢᛝ窨摀ࡡ珼ᯕ⢖弐ᑂ箱္䶈㪠ࣈᰐ⶛㽀⺌紤埝冻⨪]ᯈ瘨ᲃ循㎖拽䉣֕㈼昰俕ᾎ㔛㫹ࠐⴹ乨㼛㕮祽樻Ⲯ爼೨⢟⮙⇥录߾㝥䚈㶲㭾桠㇀綜ฎ瑚ᢒㄌ根䏰䝪နṤ㯯㦁竣嬀漗㪡‧䘧侟㱍ᶡ䞮ຌ¬㰸礲᱃杧䢰䄽₤㢝थ戄⑛߆净Ộ㷏㊖篣爐弯縿槻柗ᤛ桙䏈䠈皿潱尷ケ扇ŧ撮ᒢ剘棞滀刜ୢ繹僄ᴪ尃唑烃䥣抮終䩝⢓ఽ∅⏄桺ฺᶙ專素ኃ皬㦮佢凾ࠦ㐱栠ᷪℊ䜓泙娘េ惣硇洱䘾䱚Ვ椂5䐆箙皼᳤䏯㎜ᓸ⩛睆祢毾䒚㤎ሔ䶼㯰䯾ὼ㽐縞昱篧硌䓂姡厚件➖➠發乗޼ڠHᘨ媯ᠡⅧ-氬㰳凁಄ǡℊǠഢᑳ絧湁Сद䪟䰶⧼怪伫⅊㼴礠ଠ■巠檼挡䪝戦塖叔ௐ་涌媎㔾糉斀㾮傂✺㝙埴栳Ꭳ㬳HϘ㲦ಎ柍矇㶖Ꭰ∥ଧ尠໴ᑴä⟬ᴁ᪚෤ᮐ㞀妀玠侦ሩ䀰ሸ*悄˛帗㖬ᵥ㯀⻡ơ䠤堎䈦⁁҃僷怤⤶㮠̀ᬘ0威⻠‥ᨦ‰桅䂈ၓؔᲆ㿰糹痓碠奆玢伧䄤猦ሯ懾构#.㥖࠲ᮠ▞殁屣㠧䄤㸨爐琛⣼⃧Ὦ㠧㵮Ɛᾬ➀媃捘Ⴃ娢⧺〲杳䇉䍺㻌உ晠ᯇ╀名喁ࠧ椻烼懲杝倍⋺,൙禐׀端ල孛皛㐪㧳䱂⃏借Ỻŗ㇈ҤР琇䕂祚ẘ㘵峼㏢僊᧺俋峬琎書⺇咽㾿䝞炭ങЩ䂑ୀ᷵⓱൬ᖓ愇嬢䵰烜玤⌖⋨ⶡ寔俀´帄礨漰㰠景ࢶᣟ䆃స䁃௮⟲༘云㼂竖琤ⰰ慮ᆽ機檙ᔄ槹参椊㚕ẩ㬴癠ᕳ䭰卮ᪿ䵚檞㔱⨈ҙᝊ侤Ċٔ瓅橫䗇畎ǃ图窦㴚簽吜傀Ľ“㹉怬᯳佛⽯ᚇㄾژᾆ䜝ఈ☜⹄崘擒綅昀⛠噏淶㳝㎢厞簵碛⃦ເΑ㦘缘澩害繀Ⓘ⋚禑垂樅䁴儑mŔο愹氘■撠倽䍥ᆕ䀫⑔㑁ᝢ俥䂪㳲糉愓哇敎畃籦ီ㔤⋠灴Ò⚳῞̰燅汫䊷Ⓩ檽櫝⦓ጌ⼁㼵ᝍ⼉⏵㤊築狋织㺇穼哚ᚩ㔓嗶䮰Ⴆ伔嶚׊笪ძ䋇捏਼浟ᦓှ槵䰒䞍㞩乙㢒秘ၓ砰傡⹾׸䗚ଁᗠ䰝埞⾸巠*珆看硷潁汾ዻ攣̱⼈Ϟ᷿⾀怒㨙ࡉ摫煀䧏嵼㥝ⶐ㌛\\厲⢚临彭㪦筕掋屗炏婿ᛙⷛ欝㗺䯭坿ཬ峚㯺琅焋柇彮椎秸ڝ⮑䤅毸䜢瞎淒堦瑨ȋ祧⟎⽾僸㎓ᮋ⾣㎸恱⺒᳏専㻂᧌ቈŎ䄎䫝Ο܅⧯⯕垺並屍㫊磅椻彷㧏橼⛚疞䜗☆ᯉ㟊〆嶍㿋㚅拫䏇抏⩮懽᎐ℂ且喷᝔濭深㮅き殻緷⊎亼姚࢓Җ淰宩ᝊ㛠x䈆糞瀋汷侏档ךΔ唤น⯙ធ潅彣㦶狍熋糗ⲏᪿ曞䞗ᜇ◱厭㟰濕布㩧ね榻叇⏏㙼仛窞✉昞✫㝟➉屻墫䀍淉摗洎姁报㎔➋減寏圭侀̝㬄瞱枳䮗檐⋼䏜悦༜☄ᯘ砝⾁廫㪺筌࢛勗奎惾嗚⶞園☒ᮼ㝶乬庇㽜獽拃店ᎏ纽௚ଲ⼒✍ௐ導⸵橠ځ൮ඛ受樖汽㯛ਜ਼Ȼ混෿㝐䚏嵅㨎籅瑛甗ᤎᇼ៚䞟漁ธ篭㞳潱峯㡔睝暋拗ᒎ桂佚析眆昕৭瞥濮嵳㫚睭癭搗䢏䨾毟禜眑४ޤ対຃öˎ瓞漛算〮〡炛䀠∀䜈寷砂濊忯㴡猭糣椗‎瑟㇘➝缍ⷪ㮶ထ溬岇㧺翍愋亗኏發௜㦟ȗ㷭ௌ㭼โ涰磁磩紧澠笎熌撜継न栫ⰾ៏༘䷈箻㲵歳橷ᠡ楾㋛琍䬇⠾Ⱄܧ優庻Ŋ篽绐യŎ᏿嫞厦⺙嘑ၶ垃⽔懸礞罣悋䫡Ⱐ絼䛛㖐欃揺ᮥၼổ彋㾁筝玧䠯嘾㱞᧻璧圐䷡寧㞜ṫᲹڡ緸罛套儿ᓿ͛٪塀姭⡨查ᄃᶰ΢点楓䥀哯榿㢦↖ᾋ籎䡔᠙俥Ṷ㺢狖挠㦇䋮ᙃ⭝嚝␳稗㑎杋㝴沖㮼ࡓ械 㻯㎾ボҨ̒㏯戉倃ỿᵬ筼磙瘓猇禾⭜㝜㨬䈰᱙⠝〰`᳸੬͑ዻ朧傼泏㒙ⷖ㼎帆ࠖ疷῏忺؀؅穋䘳ⰿཞϙЁ䰥ᗺ⮬坹⻡崅㭑籂˧䔇⋎嚀媡夝Գ搀篟瞮ṣ䵰堩缃掔ᑏ᫏ᇾ懝礜ᬕ搈毲孡ằ㲤綮砝氧抗⧎᣽䊟羞ș㸊⟓矉῀捸Ƿ湎涐⺗ᠿ䉟㊛ᶛ䨄᧡⠐栟ᾁ彦㪲៓秚敯ᓮ䒡博⋧⨛ᨃ➢悙侮䈴礁ෳ爓䝯૯嵜歞ဧⴁᐣ㎡传矛Ἤ緉秹捷䫻ি綾筚ປᨔ㧢柿杫ῤϮ㹔૓糷欇׮孝㝝洘尯᤾Ѹ⢓伭γ庹珉繇繗珮㓜奦䢤忤琉㯋㜧滹ⱎʙ絽樧德Կ㝝摷ܒ创⍅お孏Ṓ淨剭矩琇炗᠎緽忟ޝؕః߂⿬Ẃ㾐窾瞃祛䫷਎恜痘┙șᏰ簢㞞弉㸦稱皖殛墯癿䶾㦚ࠣ䬄召㎽枙䤳ᶰˉ瑋曇偨⳯斠獘䬞樚Ⰻ⟙⾽Ῐ䋔穵狋称⎇湀损㽙഑帇娟琅俄⸠岮㥼窋樓䴇୿᭜ྟⴛ㘊氝垽侅ẽ㿦ḁ碳槗䂏埁⁽徧ƚ椾䤎域⃻䁈幷ᣛ沃ᇇ䀠फ㺈਒䏲ࠋ࿌ຓ懏㉎媁羝亟ຑЙ㯹ᰉ弹嵦罞皱浗䗞ㅦ䄾亻㞛挆ऎ࿞࠻矞㰸縙粃殷湷糏඲Ⲟᖝ☪䏮㠄⿄征㵕㻜܃笷磷䢿癜ঘㄝ✾簿䠂䡷惑㶚ǥ瓣筫瀗㔎ᅞ玞ጜȁ⸌⟼㟾幷弍㫅碳狓䙯万ぜ犟ᮙ渌ᨕ炂佟怛㸒筦K浬ハ೮Ꮮ粢伖琦㯫⟹⾋䙘⁎禵籹禗彯啾毟珹㚔᨝娖埱俿廭㼎筝翛易戏඾䆜侘ᬗ㘂簉矋瀋並⎌综璇烤㕷㚿筜⦝⨑ㄾԔහဗ㚨绫ۙ熣挛恷ᷠ碜哽匜ᘌਞ࿭ཐ䘸᷀݋穑昣椿䌾罜箝ᤝ␘ఊ桰⿶ΐ㻸篥瘃瘴ି籏烞㆜ԙ搚⟤᮴⾿滱㰵࠳盧硯筷悿^ᇚ團弌⟴⟪潜㿳幉糅级畇昇཮䛼约㌚㜛㸐仜佼Y㸉縍炇瞷縏ư⚟⪙଑㐓㨵俩⼼ᆇ㷹笿㽋毇玿庾䒢垟⬙琐崗俀䡚弡耙箹紧汏燏⏾ゞ᚟ⴝВ᠐⿫澶徂罗⾫礋瞓殰緮偾ࡡẖ䰀䷾濬彨㿍廩始睷沘㹿᣿֜瓻ᘑⰢ堜ୡ䢩⹙᳆縛㷒ᆿ䟯⊦䦍璙純㈖߫⿊ Ṙ⋱笥瘈ȷ䕷䀾綝䛚㤔ᰈ⟨澥怏瀓㹭籼翧挷泟䑿⮟熜䨖⸏௥㟴眫潖簼繳珗煇损畟婃罢投䨘矧㠜佽彎羒窊䎗猿熿懿˟㪣༚ᘒ㰘堋῭῞絶㾽烋栏狏坟羝᭛稒ࠎ㐊不瀚弗㱮㡝瀷撫岟㍿焜刞嬜䠜篺ᾧ⾗徽糚竐爂ΐ篏⿡Ở༥न㾗㡗恸ū翱㫏筸˓尠欟⦟㛙ᰝ(倉栝矏監㽠ߖ罻穗䬷壿⢏娚㞙स੐ᐧ⁮䅊糥㦤㩟粟竃䅎挝㤜䰜ἐ寷࿅弻㻄羶祅牻籇䊿䎟籞糜㌗䒜ሱ瀖澌復约綳㍟沍礛ᮮ縟Ộပ䧪翤翖➲倁⇠מǃ檟嬷堟⸎⢘〖ᰂⷱ⿻揤㷨导⟴䯰䯵㿫㿮⟴審㷹忮寠⏽⟾ϸ戼翳忶⛷䧭翣翲厽ߦ珺俭䷧翽翬⣪古䀷ᄩ␯߳翵珽嵨䁏䇷៯翻埲௷埨[෫締Tᏻ㿬䯴M㟯⿾䏠濿࿵㷸濠䷨珬濰矧槹䯵栫Ꮺ㧹秹䯭㏽⣴⁍秴䷳䈵㐫ᨹ䯨㗫䈶秴䷼叱⠨Ϻᏹ䯴叴䷽C㯹䯽B4吩⁒ሹᐠᠱ⠠恌恎\"恘恓灹䯼恑⠳㧶篴䷻栨琹䯻䀸恔恘盫恋᏶⓻恛∮恀ၕ⣩刳⁋旤翮ϲ䷥㈴᧰古揪᧱濻῰㯾矴㯱知ײ査濵矵制柸姠`濧司`短⯬Ῥ࿢Ύ㯼ῦ῰៩Ὸ㧡Ὸ篢⁔篡࿺篪៤毣῭ఽ࿱၁篫㟱Ᏸ⁁嘽忲⏼珶⛪䁄䁇䨸䟻旷忣߮燮⊰う䁞ֻ䀿盽в㿢䁎⊶じ仾ぁ仡䟧埢⿱䁚ⷤU㿢⟿⿣㿧⿪Y㟧䁎O䁗忰翣⟪⁋Ᏻ濴䷯氳䓹䯦堬!∱嗹䯬旫ᏹ恔䧧⁊ৢ။⟻ࣹW偈㻪傭䫹げ姭߬ぇSߵۤࡂ戬⣽J击別俻䧻㈮ࡐ৺凭た翩䟭䁎⧥㿥䁓⿿せ⿱㟨灝㿷㿷䁈濼灓仺濪၅J⏭U翾ࡌࡁN翱⏮戥ࡉ栨ৣ䗯䈫䈡さ᯵۷䈪+䡁埻俬䟷俾濠⿨௨⿤௪揾䟣ࡁ䁂㟱ⷠ㟹揶㟮⿷氪'‿凪᧪⊩䈧灣⿩㿺◪㟥⿿揸㟽⿣䁏࡛䁀灐䡖⟸灎Ꮿ㿩Ᏹ䡌戠䷭⟽㷥挬〫Ꮰ森氫Ᏸᨴ䷾灒ሾ㟴䷴姣恗刴䷿⯴䷸毾⁍ļ⁎⁇灕䯺⫥㈽␰⸦秾囧ࠨ䠭桎㿳桎栭⧨Ꮻ࿬㻻䀷刾尺尥桁嵾ူ棶㧰ᡔ擠砺䰼㇮5ᐼᠹ绰ᰬᛮᡉ峴延濷⟨只矧䯽偎矵濴柣濩矡口᧧濪⯻ၟ濾柫矱㯱⯷矿司偓⯸࿪ῼ偄៲࿪做࿴៪偎偂៱偉࿺៵ῦ篡៶矫ᡄᠧ࿸秱篡桃៲嘬ע׺矾׭ఱ׫堣矤ᠾ刹㣦硈῱㨭愺䡟假៳䡊珻@埲ࡋᎯ䡋䡞ֽ稧稢埼䁇䡋Ꮀю俾埾㿮䁜⿡⿮⡉䁇しࡍ㿫⿠Ϧ᷷⿼E㟦寧毬䡎桗㟾栽槨⁎旲ሦ߸၊Ừ哮挴䷬栥ỹ䯺㇪᛹䯱砻案㓸恞ᠹ䯠棴ၛ䗹䯳ਫᏯ塏⁒怽娥Я⁝᧢䑌柴䷨㯽⁗㡙䯬栯䯣䑊⑒ስ㡔䷴Ῠᡄ㧤ᡉ⑊ᡌ淯灙塖ၒ䟯審濩။塁矼柭ၙ矣၆柯ၗ၌㡉硄Ῠ偝㯼Ύ⯢Ὼ῾㡘篩㡑Ῠ㧵㡙㏱࿩㧳㡅偃灃࿯ᤸ䑄毰忸忯࿴灗㗰俧偘ᯬ珢ӭ䫼цᣢ俫硊俧硛㈺ᑞ俱᛻稶緸⓾緵盢䠣俠ⱺ怨⡉埢䟿俰௳烢⡃埪⡜௺ё㿫ぃ䟺⿴⋨桃䟾⿯ᯮћす⿨㗰桍⿾呗௱㟯が桀䡕ш䡙ќ䯸ᑟ㿹䷵Ᏹ桂灘淪灏桍㣣䑀姾⁓叾⁎快ᏸ⑋灁Ч 䑙䯴⑃恅⑊僻㑈㓲ᡇ㑒⁈䑜ᡓ⟵恓ᡙ䯫䈪!㠱⌺ᡝ⑜矮濵塁濧㧣塟䯯⑅၀摞句矤摜摘㡓矱柩㯢㡍柠࿺㡒ῴ࿻姢偁㡈毤៹摒㧼毡偕࿣摙偝摛摙瑗傹៷࿨硜秬㑋៹߾盵ᑉᗲ俿忷KᎯౘᗱᛦ=∭ᠲ䠧 䐷㠧搱ࡃ差ᛢ䱊䠺䱂䠶䱖䁌嗱䟶⡝љ䁜寻呞⟥щ᷿呟ࡖWⷾ@翵寸盫Ꮴ栽␽灄恥柫䑑㠼߽恒ሻヴᑔ䷿ሱ⠾+9廰恐⑍㑐䑂৻灊廻㻱昩㾯⁋⾲怴䠲⧨߾栠ᇱ⑈ת⁗㑋烿㑘盥汋烷恄ᡃ汕⑄矢㠿灜ᑃ忦䡗໩䱊䱆䱔䧫\\࡛硂う仸᱅䱅᷾ᣱᛴ㿭ᑆ೸䏯䝱᱉編ᷴ⿢呗ࡗ⡛ࡗ呉ᷯ䱆C⿭ыࡃу౛ќⱀ矠汜䳯⁕翤仾汇秱汁汍寰巰江䐣਽೦ራ灍屝䨴恉U硒ᑒ翸ਠ◭ϩ䡁翻㈭᱔䱒ሮ㠷䀻䡕修戺㱐ෳ᯳᱃䱃ざћ䱁ї䱝э䏱шⱇ呄ⱖ寬灑䡜㑄,⁋桍ᠯⱒሾⱔ䷭Ừ籚䑃ȴࡌ籇稬ٶᣯ恘瑃㑍偏⁕念桜߮,၃䧹䯴樥䨵栧㠧ਵ恄校䑐၌瑇桙䑛懴樭廥毩㑑砵㐬٤緦ɛ⌵ǹɟ恍Ʉ⏦瑟Ꭿ汏㷯偀㱞盡㱁䡑痢ࡊ᱋Ꭴ䉞ֽ䓧堩᱘㳥ᱏ䓦䉛䷽᱉㱝ぞ䁓ぉ呙㿯᱌㷫㱜桏呒桘䡟㱋ј㑐⏲屁ⱕ㑛懲%৹䯡⑋㑉展汉屏局ࡍ旭䫩䉇忮桜䉄೵ۭ≘㿻⌲砯䈲砿娮䉗⋠䟱ॿ≊0手䗥䉓俭䉆ё呝㱇ࡓ㱄屛㱓㿠≀㑓щ⟤≀䑜≞儫居=展⁚灒怺Ǧ≝䨫秹䯳昺≙㇨偞⑍桃翦≅7⁍⑏ɟ屒⌭䫼扒扝≌䉒᱋≋Ꭳቌ模᯻∽[䀼ሾ䱌Ǹ剎ヹ緥㱝䉍㱄屇䱇⿠屇㿠ⱆ⟺ᏺI剐㑔ⱐ籂层ᓸ翪建㑒ሹ㑈䑖㑅㑝灃秿ⱏ恞㑛汉≟汐䉍ቖ䡍ᠱ⠤剔䉙䷳≅盽嵢剖ࡕ翬硕䳤ю㱝刽[㉃᯦扆⡃䉁扛䉘寭剝䁒M托ⱃ剀籜屄㑑Ᏼᑘ籊屗㳪㑍滫㑐瑕汋牀稭籈䑈核樴ቜቛ懽姾屋Ᏼᡎ䑜ɋᏨၛ籍䑜၀㉉Ƀ%ɖ曱ɝЩੋɚੇ痨ᡌ格哪懻䀵ਤᡇੌ/ੀ䩊㉊၃⑛寿⟽塖᧷㡅濻䐤㯽濵၃瑘摗濻瑅៬姰Ὺ姪籐ొ㡋柤౗柤停౑摊ౖ偖ో㡉偆࿩్偆䩙濩០硋ᠨᑓ剄ᑏъ秲嘡ᡎ秠ׯ㧻ᡎ⁁ౘ琸瑇䩓㯼࿾ῧ移Ꮽ篨‼硙⊲⧥៥⧬氷㧡צ滦ア㯧ࣺ㯵עౖ߷篮7׿篿׾৴㧿ⰺీ柾߷㳰壹≚痾㉗䑐牙㉑淵㉐仹ࡋ㉝篼糳㉁㉙У䓶㱉ࡅ䡞ᩕᩝࡋ᱓ࡒ牗᱙剂牊桜牃䏽㟽扌屋扉桓Ꮴᡕ桞簫Ꮺ䑙屜੍汇㯡屇㑞≛∶≇桑㘼⁉䑚੄恜⁐忷灅ቔᩛ៺ॠ牛8擪ᩞ⏰䱁ᑃᩙᩜ㩊㓴埫籗㉝ᩙ䫿击巣᱖扒呓䉏⡑扁剗䉘婓䁟㩈≓扖桛剘痴䷶吢≛⌴䏧◫᏿ᐬ⨼㇯恔䗸ၞ䰯拪ⱇリⱉቈ䑜峴䷱恑䐫Ꮿ穙穀ن恑㉌$ቖ⑉婚⁕桒徸䩏摔䷬旳ⱁ忳䨸၎᧱ٌ根ٜ≓ⱍ㩓ّ桕恏婂穇籏籛ɀ橂ቔ੎≅婁≂䙛∻䑃䑒㉈㉗剈㓬ًᏱᐺ੊ɝɞ੔痹ቈⱿɂ⏰ࡈ㛷໻ٔぃ≇ቍ㉆俫籃䗷ᐹ珷䷣ᑈ埻ᑀ爳㩛᱊呇㩀穔桟䱈屗㱍♃扛㟼䡀矾䡞ٗ⇢⑍+䈤栱⠫⓸၃Ɋ穛∧ュّ㠳搷ᣴ䷳᧼ᗲỨ晇穄㉀⑏口㑚)恌㉂ٍ婚偊䙂ῴ䏥䨬(燮䑂㏱⁊ⱓ搤氧携䑂瑖⓹ⱏ㑇牗⩌䩆ᡕቈࡖ⛻㠫ቅ㉄♖ᩎ戳ᙗ≜廿搶ᣡ䰨䙍ᩁ䱎戽槿水䡴噛ᩚ剎所㷻㩟ᩈ屑削片㱆牏㱎牘≔穐淢ᓬٵ䇷托汘䓯噔ユᙒሼਲ਼⾨刻ⓥ䑖婝牊㙛穑忯桖᣷籖࿢穉レ曬ਖ਼⑏晊ٞ⁘㉖㇨汝ɂ籑䙜ٛ〉忻晏恁忩恗㙈㓠㩈ᡇ婏ٞ恁婗ɛ䙍ᙟ䙚ॲ噘噟堦噆翨燦ᩖᛢ噈噇凤晐剟栻搼ᐹ俺♁䉆ࣶ䱌่牀ⱡ♗ᩙ㟾剋呈穝♝噓♜婛噔≅⣰䧲晕㈠晁爩ⁱɀ㇭8‽廼㩘癊晆性晐䣴๘ၚ瑜䙘ၖ㏸၃婐汉ਗ਼โ㉏䇽乌⑉ਫ਼乞䙑ك也乛乌久ٝ㑀㉐癚䙑㠳ⱞ䠮姦㑂恜䱆⹒≑砪⹁⹛⌷戫Ᏺ塘㙄⨠ቂᙁ晘᱑婉ᙝ䑐㙛ᛩ栱㉊濴翵ᙘ㩇ౚॺ๘㱅ᇴ㱈䱛㈦湀噜(⧬噜剕湖噌ⷫ䱎剃㱏㩙扏䉐ⱍ๐屋♑Ꮵ⟠俵湅牉穂㧸၄䀴␸ၞ積1穝⁑䐫砦姷乛⌴栠໪懼栵姵灖堠堪癐၇Ṏ㙕九灃籖⹙䙆ቅᙖ瑆ၒ䩍塁၆⩗⑞䩍濼'塐摏塖叠㡍矨㡝䩁柳䩟၅㯪摃柸ౌ偐⩁摅㙟晙偌៵摌篽摊ْ⩝㡕偋῱幖Ⱟ摑㯡忱㑑⩞牕槢ṛౄ信䗣湜᱘♞ᑂ䉙ࡕ湅⛬੹燢๔扝嵳⑽㩉㱗ᑂ䠧俹埲᧨呀嗲⡎䟼呎噋㩙䟡嗦呅揽呄⟴㟡็䟧揺㟵⿽䟨Ł呇䉟湅♘屏ᩔ屓偌ⱇ噜穒㑇⁙䈦ᠯ揺灔਴оṖ渤␫Ł晐♙䯣縩栮氧⠻搸ၞ᯲⧸၅Ѵ㘴瑂乘䠺乛∳㑗晀ᙂਗ਼ቘੑᙆ⁀瑇䅓䙇汉'䙖塖㉝ᙗ໲繒㩞湆㩙䫼⅍䧥⩈燬剟痮⅞繓俱繟⏿ᑏ俵繍埤呎砬呙㱋湔牍䁖௹噅ไ桞ň婘穛♇щ牉⅒婒灑癋䙔矧⟳⑟俻⑅ై㯹幛塉䩌⯿塓ၝ矧၄㡏瑜㡀偒㡚摄偖摖㡌㹀៭橘橊㹅㡌⩅偞㹃㏪⩙㹀㯶Ⱞ⩊橝౉Ŝ秹牀溣篾၍౛࿶橒硅ᨡ橜㯥׹橇濸縥癐緢Ꭽⱈ繛ቄ繗቙ࡆ慜⇤硙㩜噝刷ٗ⏩繘⡅繀௫ⅆ߳基⡇ᩛ湒版慔慅噂M噕剜慓噄穌ṓౄ硒Ṅ瑁慈᧩慎幑瑔句㹓塃慟⑖号塓瑕䩉柧瑝台ᅂ摐偝査㯼ᅔ౏⯼㹊࿤⩂㹆㹎్ῳ摙ᅖ篻ㅏ㡜㟥៫㹋噌㑗ᅂ橑濸党硘琶硃᧱㠠⇿瑀偊兒湟㹚५兀䱞翡湎戱桞ּ忰䏽ᑒ๑७ॄ䟯ᑜ䟣⅟児⿰ㅗ⅞๔ㅁ揯繀婌Vł䥐穊䥎ㅒ慑痵ᏻख़ㅚ幘巽ㅔ⡕慃煎䩙᧳慝瑛慓幗慇幌摘煀㹒摒煆摆㡆煑㏪ᅘ⩆偑煞ᅎ㹆毼⩓´煕ᅜ㏻橜⧮ロ㹛ⅉ忩⩉峩䥁ᠩℶ移樾秫堨وᯠ䉏䙆兝ྻै♁党㩔繎戻ॅ翡㉆姬尼ᗭ湟痵翵楝稳O滱埯॔⡍繆䟣繄⿤䥀慌ㅜ䥘慖䥔慃♘ṃํ㷥牒ى婓䑕恋੅䥙癆ू翡䗫楉н楖楛ᙑ兔♏E楗᥊㣱᛹Ω࡝兌Ǣ奕せ免⅀᥁瑌⡘呈䥓繏⅚䏴䥆௲᥂ㅄ慚牆ㅐ≎䥔ṟ䁑ㅀ搶慐ၝ灋Ꮳ晎䓮穁忡ⱍ簽⹉␡໽ᥘ❺၂矱奃䥕⥅瑗ㅍ瑟ㅝ幐煐㡔摀ᅟ幛䩔ῴᅄ㹇柾摚⥂㹉摔⩅ῡᅑ⥋摚⩃㥕౞⩎㻣๏煕֯ᅛ⑈॔兎㯿㧾硂ैᅙ硚䗸⅒楕≅ᨲ奞兀奞楉児擼՞う㛦楁⅟䷦楎奙繀呓⅐䥘⿫埻繑♛㩜ㅗぇ奚ㅔ婖牄ṙŅᏫ假䀷核籆楂ቀФ幀稲奎籍䱕恘䙝砲ᠱɘ䀽䕝⁔⹔幂穇㠬湒၆ᡂ䩝䥚短慙ၑ䩗䥋濧態瑘⥈⥒ॐ㹌⥌ᅂ⥀⩌౎煑㡁煚㹞⥑㹑ᅆ៱㧹౓䥛॑㯬០堹п塔敇煄穟⥘䠰楉仲䕐⋴敜楗䙅≖⛺⹎敟ᥚᩇᙏ癝刵敂忬⣶忬尣楏䓿敞䗯楗ॄ⡑奈ᥝ埧⅕奌ᥖ剂᥀ṆŁŅ扐灈ṝ剔䕋剅Ń㷭Ş㙑㑕㙊☭晝籋ῧ㙁䙀種䙀癒㥕⹘幎婟ṗ⟤⑐幅濤⑑珣ਬ啅䅉啋၌幛䀷ᄷไᙌ癛䕕片商䙀㉗䑋矨ᡒᠼㇸ䙀ᠬ㕊団恑⠽癍᥊僶㕈噞㕕⹓䕃桒䕑⠶籊廽㕋穆乂忬ٿ䕞⑛搮㛤䅉㙉㑃䙛∭ヷ๐ɍ栣桏柹䯴栲ᇣ恉䙏桗⯫啖畓柪懵㕅畃畐㕐䣵畒砣ᐡ時癜ᨰ㩛䙘╅帪6့怯刳⥃㹀ᕃ⠥慏栱司ᕂ秫⾠໦懽˧樺念ീ幃൘ᕐ姮൞䗬㏽㹛൛㯤㯫㥖氧⑖Ⱜ柧㥓矯慄煞ᳳᥕ^盿൝敊㩑ॊ⅑?ൕॏ柩Պ๜ῴᕇ兝⅐᥀ㅋ՘ㅇՄŊ◿Ցђㅅ㟦ᥕᕌ䯽ᕁ牋๔ⱥ九几ᙘᡑ局ᙁ籉䕓灞慀⅑%㥞瑎ၝ㥈柽慛䥏ㅌ兙䩚╈煗祗瑈祀ౄ祘㹏䩔㹕╒神煖⥓╖祁⥝῭煇㡗㧸Ռ燤㩁⺻㯡ख़䡝刬㏺䉟੊繇淳ढ़嵸恀䩕՗兝Հ䥜⡅奔᥄牎ᕌ䥁ᕐ婟奞ⵏ奌婋ᅙⵈ⁄敞䕋核䙎ل䅉ਾ代䑑䕀㉋⾫Ꮺ哹䕅䑀畂幎㑑䅞⯲恚嵆晗๕ِ忸၁棫畐恍䕋Ꮸ䩄䩘ၒ䡈╎瑅塄浔╓䥜流䩕幋慊╟䥆╎浔煁浘ᅇ䩔祅浜祎㡝浝╓济ᅛ浛╞祏浇摖ⰴ嵌敓෿㠿嵔楚Ṍΰ毯摐ᵆ䧫ᥚॡᵔ緮ᑚՈ奋Ꭳ絖ࡑ㠠ᠶ৳䓯䵍䗠͈͇ैⵁ奎ၒᕛⅈㅋ繟⅋ᵓ奇ᵒ䥉ᕙ͆䥕̈́䡈㑓แ导秴л栴㥘⁒ⱞن啞啀䅌嵙౛乏恞啘矯≅᧤怡嗶း晔൙㥜ൖ㵚䩉祁㵅幆䵊浏䥉叿㥍䩎═Ք⥈౗㵎摟㵂࿦⥎㏠ᩙ῾偉⥁ు㹞౟╕⥂敕Ꮿ͍忦㉔ՍL͗凲Ճ敐套ᙟ㉛⍃恫痠͂⨯古͝㉔捂䠵柰ⵞ奜ᕚ͔ⵄᥛՁ͞扐態奀䕚ᥗ奘䕃噉ⵂ婙䥄⁊㱜幏㙗๝啝ⱖ砬嵒㵏灚兞䷪捅⯬ᵌ㱅䡖ፚ䠹滶礢捎⊩延เ爵⅍՟ॕ埳Չ捜ⵅ捁噗繍͕♐屟ᵛ捝่嵂婞桗͂槠䑋%\"㕁㠨槽案ᡅ䨥凢㕇䨡ᙉ໤䍄啌娱䳬嵇㕕啈啍嵖䙑䅒ፏɕ䍋⑎㵃䍜╉㵒╝၆浟䍖═祏ၘ祈㹊煙╂祂⍊祃╘絖⍎祗浑㹉⍏㏥⍑Ꮽ⍌ᑂ楙敞監ፂ⅜うՋ滷縥⛩ُ㠦ᵈ䏦繇⛵獕⩐⡒͞捒䟦͝ᵙ捝奜ᥛᵎŖⵙᕂ桀嵄䕞᥈㥗㗽祂ᓤ峪⁉ୖ⑚爪⁍୘ፊ䍟卄㕉㥗汚㍑൝䍌浞㍛䍆灈摙㍛幀神浝㍑浓㍜⥟䩇㍀毣浊⍆祐獇浕煄獑祑៻࿣ᅐ硚卞㧤㥌橓祂硎塘ॕ㍐氿祆忨⍃ഺፔ俻獑㧾ፉख़䫮⭓㗧桟䈼ᗽ獃॓獛≍⭜既͎捏兏ፍᵌⵞ̈́୑͊ⵝ捆ⵐ䕕扚େ捖ୌご㑉ㅀ滥୘盹歋烣୘盽歈伬ɐ㍁ⱔ敒䍘啃乀╙䍏୚㵙慊䩁幎㍕瑂╖䵗䍅橅㍝㵋堬煋䩆䭑╌祌⍒ᅗ㍉䭖ᅅ摋╞ే╎⍔獖䩝ᅐ秳ᅆ桝祐牋祄⭇祔ॖ叼॒⭜煚ृ⍆獝絇⭓終ᱟ⍋救5昽⭌⣴㿡籍ፕۯ孂Ֆ捇ፄⵟፔ呆ᕓᵕ捞ᕜ୊歅ᕆ歊卆桁ᥓ仿卅囵牙篾䯢ɐⱭ⛫ᏸਿ桟ⵚ㉚獌ᩞ盨㭖奄㱁獇絜㱘਴࡙滰燻搳္栮㛠㭋Ꮏᐧ栾筑筗滣ᱛፙᵗፉ奝繂㭃ᵄㅔ୉͖㭓捈䕋䁑㭔䡏捓仾珱⑍簹卍ᠸ澼⁃卌懼ਜ਼博੊啔䷽癓⾶⓯◷୐ⅆ⭖獎筊!筝⏷⍝䵜ᵑ5策䱔䝌హ滪乐ᕆ㻡䝗獟⭅ᵐ歙奘歍奓䱘ݜ歔卉і牂卂ݎ᥏䭙㭌≅畜仮᭖䕏歜㍜≗㭆∶䑀筊䡉䵐᱄㻹䝜䝒⅁楋满䝓ᇸ绪奏䝿ᗥ䝔㭂ᕑ捀ݘ୛䝌歖㗺ⵉ扃͚䥋⁒単❉㭊᯸籄栵牝ؿ歌㍈䑅啋䀾⨳ਸ၄栽槬怯牐等敘筚ॠ杝❂筀捑?ᗡ俱珱䝍珻烤㭇筌㭈歀卄歜杚㭌ୖ束䝃噐❅๗捛̀䍔ᳩਢ啀稺䍜湊ፙ❍硚ॼ᯾獗癏䝶坃䗦ٞᝐᗹ坐杙᝘杜㭚ᕐ݂ⵃ套䝔݆杕แ㭁杊ݐ坅牓歜‰੊僢㝀ᠪ㝘ᝄՙ孁⺳Ŗ埮坓敏䝹㝓堦㛫ᑆ慏❟䷻㝟я⭈杁捋坎͋䝕㱓ᝄݛᝂ୏䝖᥍ᕎ歊慀俦慟捈䍄䅟剄癞啇ୌ⹔坉瑅ㅀ浈浆㵆㍐䭖䩓䍇䥆ᭅ㵏䍂䭀⍍㍍䩃㍕᭔⍂ᅍ浓᭐絙䭎⥄絏ᭌ絃䭅ᅋ䭆ק䭁⩃๙牏㹍絁⺵ᑇ㝂᝞坏㝒怴ᑋ㝅姭兙筛㈻稫光᝘ⵓ坕᝔材協歂睟坊睎㭊୞李睄❎୉峡୕ŀፐ䣭睌坛ୋ材㉗䕟ݐ浟ଡ଼ᭉ瑞㵘䭍幚浕㵖浔ृ䩚䭋㵉测㍞䭜⍑䭙ཛᭆ్ཅ煑౓ཅ⥛ཟ㡗ཕ祏䭋౐䝚ॡ位兌位㝂佅॑ᛡ⾥坎⊣潁仹ᐠᓠ囼䄤怣ȭ䳿㛽㳬❂厦䳳栣潐㣣吻玳㣬绫栣朱䵉孔ᝊ⺻潑⭑#潅ፋ㣳潕۴继ᣠ䛦ᠥ$簾␷潌?潓䨰ὂ糾ᐲ塚塆䗮䝯ὄ擤ὐ䳳份瓭爾潊⺡彘ೲ筎戳彁俢槾仮佞㱟彀䛦彆&塆䝮䝮㠸㽗搨彋吰䛠䳺䷹὘ᵌ⌺㽝Ὂ㽋⧶⻱᛽з敗㝅䧭敕㛰彄簡఩彑㽈筙㽎䘿㽓䵛㽇ϻ⌴7㽑८罕㛩彈䳿ǧ囤㠣䇠᱆⺨㧭ᓱ罓䵔>ֻ∾罝嵰Î奝ᐬ⨶刵ᐭ⡑䇤簮ᐲ䷴僤䷧㳠䇿㳹ǻ∺Ὄ睻罥睵ᕢ佼ಶ圿嘤䋼盢び稾ᛨ䣻姲ჸᖰ佛໺⧺㓤Ó䵛∠ÐÐ㽝刳⊥䝌É਻2Ö䯼栴拥㳼਱㠫䈾ဨ⧿娸Ὗ೼㵦ϱÇ囹Ê❰⸳⊭Ý畿㍢惸ѷ㋻┯Ñ堢†䃝⾨䃃凷◵ᔢᅪც䝪坂४䃋䓼䀦䃓❏ࣾ֠$䎿ᖳ䖀勠噼۠咆攠冾梔毠冠࿠塀堤ެ晝⩇⇝揜核ᐤ浬涆⠈ր孀妚ⴢࡗ☪欸ߢxဘ᥾⩈⽢ϫƀ妈䅐⁢搜晒≐曡毀幠化ᒀ噸ᮀ庿ᖀ弥䀠Mぽ夢⡷ま~恳$灵恲災䀧恷 ၺ娩灸窌羰䁲嘾⡩࠯粈ࡷỂ\"⡽അ΃䡺㔍᪎⡾侲⡿˨䀫ᒈ恹᡹Ⲅގ笲īかp㰆%簡紁劁㪹桻⊏Ȍ䤪䤢笴⤣ဧ༌べᡵ澵஼㡱᡼㡴wᅣᡰ⎏ᡳ䔨㪂咂塶塱桲㰫भ塰德塴溈㡶ⰽ㡰䦾椭㡿˦䀠䞍ᡸѰ⎂咇爭Ć⤭庇嬴⤮敀ⰾ塻柫戴䰷枇p徼䄂ѴṮѴ㒉㒢㒌皤ಂ㾮埢ಊҮ琡డ嚆Ƃ㑬ҮѾ䚿០璊紧欦၏ဨᆎ⋁ࠬ炈ਭ㳧吭䨮⮬㐭埮㐡ဥ劁ဦ⺀榍⺋ࠣ␩ᆈ憁欮∌䈯⌎㋌摶ಈ暠ಉΥĩ⽂ĭり⒥摰暋摽એ摿紨ᑳຌᑺᑻ࠮ᑲ‮嬵ൌ䷃ᑼ⒢纶⼋─ނ宆䪂ѻ硸䀢ѿ溌媋ີ喵䧧溅媁丹県థ㘼⊋ᴭ爬Ҍ䠦唏媆〣㨤塰澲౱ᰤ塲咆ᰥ䴧玅㌿∩⠣桽Ꮒ.瑰㐈ᡰひ搻Ⰳ㑵ᝪ䱿㑺䱿˫桉㡺䎈ⱺ宂咎攮硃⊍桰睧ѵ⠩ၲ㾲笲䀬殇᲼ひⱹ暿塈䮎怠ိ᡹決Ѻᙎⱽ䐅桰ʍⱷ怩ⱷ殁䱾椨汲ℭ᪃汿㑳汰Ɀ⢭ᡶ✡礆庎搫檍㾍ᬇ粇౴ढԡᠥ㨬ᱳ爥塼䄄屴Ṫ⾃縭屼ԧ㿎䟋濄嗉䷅Ὲ巌秅ϋ碪䡲⁆✠埪埭氫䨡ု*ԩ縧ᾇ⺀汸द䪄屿㑴屲䦼డ␪⡳澰ઇ刌屿ㆩ倪屹构䑵㨡羲Ⴕ⎸ɱ澽ɱɿ㑸砳ɿˬ⮺洍᡿䉹綴帲ྰ䉰㰉䑹⠪⚀礧Ѵ䱸ᜤ≰ީ䑾睯ᑹኧ䑶㦠⑺̧欬⑵㰪Ƅ䑍嶡⑴Ⱖᔠ昡ဣ⑸徯⑰匭ᑲ摻綎摱嚦呼㸡呱䀧〥呱縡ဤᑲᑿↆᑾ䈤㑵ᑽ㳆㑴䏂⃣䑽⨨呵ቲ呷ഫታ摷摰ᑰ̪剿呸㑹ᑸᬎ燋剿籾ᱸ䀭㸮䉶是≿㑿≹ほ㊍㼵Ⰸ䓁ぼ犄常㌊恻⤭恵ᖇ砼ȡྺ ੻秥¨ 埀叄埇⅂ツ偸ᬢ偼ద偰ஈ⁲㜬⁳偺ᓭ䨬䪊ు氨㶭抏嘦䪏䡹暳੶ᒀੳ牲瑷牾滃⩹ㆤތ੿ぺ੹ᖏਡ੼䄅⩺ࡿᏄ噄䩽嵀㳊䩻㜮䩰̮偺紩偶䔂⁲宏ᥠ⩿媁⾹㦤崭䪌ぱ⩶へ橶ᒄ⡻⩱禿⩷ᅡ婴橱串橹⡹౶ㆉ橵ၼ⤭橹ᓯ੾ۊゆ䫂㉲ఫ䁽缯䁵䩱偳䩵側㔇䩷ᩫ᩵犇尬⩲⾪⩽☦䪊᡹暻婾婴犊䊋牵耎滁婸੹栀㩰灶ੱ橷䄹ੴࡹ琮㩶緩㩽濅㱰翏䦯⅄᩷ఢ᩹䩸吭䩵攫䩼⒏䩿␇᩽穰婾䪀ኌへٶふٰኈ䮀 㚺䉈⺺䊆Ⲣ⾉Ɔ⮆⤆⦠獫瀪㊏ツ͓ㅢⳔ䣘焬܆⾆⥘ⴍ䢶⤆⾢柈͐͐5㕙Ƴற➶ⱶ⫁ڪ㉠ەֳ㍶⬟㟔ⷶ⮶ⶄ㈎噶⮮䵶⩖⤠ࠊ㙠ࠚ⡷ↄ㏶⽯䷖ⱖ⹨ӋലʠЬ⹖⹁ۺⵣㆄ㊖〒Ɩ⮖⣖⳶⫖⧶⵨ȖⷼЖ⯖ⴆ伖⺖⼒ЬⲖ⣔烠Ζ⬃兖ⶔ⻹ܖ⾮〖Ⳗ⸠ۖ⢩据⫴灮⢮⭐ⷮ⸰֮Ⱬ㜖⻠䑮⥺㙮ⴖ⫩捎⿤䃮Ⱞ⫮⸮⹨ݎ⡎ⲙ䱠׎⻮䅎ⲩ͎⦬㖀熮⩶⤖⢦⭖⺎⸎⮬㟎⡲⤔Ҏ⿛㈎Ⲕ㌾ⶎ⼏侉ƾ⹋ဎ⮶⵬〾⥶⬖⭾⣶⢾⫶⨲Ƕ⫾ⰰ矖⭾⾢摴ۨ܌йàqɱޖ⣾⫩敞⽞⸰˞⩄Ӯ⻮⽧柞⻗Ҟⱱ޾⪫侞⣞⪞⥞⩐ȹة撩஠ʞ⧞ⵖⵣ㑴С⾠ء⪱ഡ⬞⻾ⷁȮ⿛㊡⨡⧯㎡⬡ⱞⴆ䵡⦡⽡⹂㠞Ⱬ㇡⾡⻞⩮ⰾⱸಡ⺡⹁⺞⢎⶞ⰉɁⳡ⡇㔍俁⬞⾢戴⽾⢡⫩掁ⱡ⤔Ȓ㚤匁⫡⭐⮁ⶁ⾁⥮⯑Ѩہ⧾ⱚ㐁⼞ⴍ伱⾢柴⤱⻎⻹q⼁⾦ⶳㅱ⠱⮎⡱⾱ⱱ⨾ⵣ㞨±⩡⩸⺤偑⼻㔆䡑⾢杪ȤⳎ⭁ⴢ໹ˑⱑ⤔۶⿛ゑ⭑⭐⢑⧪㖑ⵁⷞ⣺㖑⠮ⲱ⺑⺤冰БⲁⰃ嘩。֤ୠױ⽁⨄犩⵱⾦ѴÀƙˈռⴱّ̄ބт͠ன⳱⡾ⱠԖ猴㎨ǀ疨ȴπ眡ⴱ⾉ɉⱨŉ⭉】⩡⻱ݖ⩐ɄʈɄ Ĳሣ䝕娥ᣉ&搢ሢȒሤ搢ሡਢሡ䨢ሧ⭉ ᠢሥ搢ሡᠢሥሢሣ䨢ሢ༡%哏࣍娣吢ሢ䨢ሣਢሦ৑#৑%爢⣠⯂哉哉䣋燵᳍ᓋ祯⮕㞗ᓊ⣎≩峎厤孋๮㝷ᘢ䆢ሡⷐ⏔唅皧Ḣሢ煩'⯔ң們ᥒ橗\"ሠ幍儤ᝐႣ௖㽉ݓ⩩㺒ሣࠩತ⒔㳏᳊խ⋈玒⤤刢墓両纖磈烏叩渦拊㦡᪮㳉!ਤ㸢ሧ䐣䀡᪩碥䬥␡ํ娡碣䱑ਡ䶯ው帢ሥ␣⧩栠Ց䳊卥搧娦彉%㓍䘦᳈䔇⢢拉拉᪭ӏ玒ዊ䫋੐䫊判矖楗拈哌․⫎拍ᘫወ勊ԣ㘢勉勍堣櫊㋎䀤ऩ ㋉㊤Ҧ㋊೏弡ⷕ㋏咕娢狏⒢嗑ⳈՕ渦䔣狉犦䖪䳌૎Ḣ竍娡૊Ւ竎⋏ો䫍ᘩ䫉㮕ۏᑅ≬獌㮥䅋椠㧐北䂐䏒ₓ৩呖呫୎㧓⋊䎫੖汓普䱍曍穬穏䢒渑➦妨᱌᧐ძ妒⫐团⏖㺕筂䕋娠纬稦樦稣炦缣娢ड桏絊汭㢢檓㥗ⶠ盋帢盍娦ਡᠡ泎㛋盋㛍䊠㍖䄦匥搡㐤⭈仍㛈້介俐偊炐曎窠ᛊ曌≶滌㲕栯曍
... [48189 more characters cut, run the example to see the whole response]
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
{"type":"response-file-analysis","format":"json","id":"1","results":{"parse":{"files":[{"parsed":"[1,1,1,6,7,0,\"expr\",false,\"x <- 1\"],[1,1,1,1,1,3,\"SYMBOL\",true,\"x\"],[1,1,1,1,3,7,\"expr\",false,\"x\"],[1,3,1,4,2,7,\"LEFT_ASSIGN\",true,\"<-\"],[1,6,1,6,4,5,\"NUM_CONST\",true,\"1\"],[1,6,1,6,5,7,\"expr\",false,\"1\"],[2,1,2,5,16,0,\"expr\",false,\"x + 1\"],[2,1,2,1,10,12,\"SYMBOL\",true,\"x\"],[2,1,2,1,12,16,\"expr\",false,\"x\"],[2,3,2,3,11,16,\"'+'\",true,\"+\"],[2,5,2,5,13,14,\"NUM_CONST\",true,\"1\"],[2,5,2,5,14,16,\"expr\",false,\"1\"]","filePath":"/tmp/tmp-279351-0pMFtJjPbxWt-.R"}],".meta":{}},"normalize":{"ast":{"type":"RProject","files":[{"root":{"type":"RExpressionList","children":[{"type":"RBinaryOp","location":[1,3,1,4],"lhs":{"type":"RSymbol","location":[1,1,1,1],"content":"x","lexeme":"x","info":{"fullRange":[1,1,1,1],"adToks":[],"id":0,"parent":2,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-279351-0pMFtJjPbxWt-.R"}},"rhs":{"location":[1,6,1,6],"lexeme":"1","info":{"fullRange":[1,6,1,6],"adToks":[],"id":1,"parent":2,"role":"bin-r","index":1,"nest":0,"file":"/tmp/tmp-279351-0pMFtJjPbxWt-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,1,1,6],"adToks":[],"id":2,"parent":6,"nest":0,"file":"/tmp/tmp-279351-0pMFtJjPbxWt-.R","index":0,"role":"el-c"}},{"type":"RBinaryOp","location":[2,3,2,3],"lhs":{"type":"RSymbol","location":[2,1,2,1],"content":"x","lexeme":"x","info":{"fullRange":[2,1,2,1],"adToks":[],"id":3,"parent":5,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-279351-0pMFtJjPbxWt-.R"}},"rhs":{"location":[2,5,2,5],"lexeme":"1","info":{"fullRange":[2,5,2,5],"adToks":[],"id":4,"parent":5,"role":"bin-r","index":1,"nest":0,"file":"/tmp/tmp-279351-0pMFtJjPbxWt-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"operator":"+","lexeme":"+","info":{"fullRange":[2,1,2,5],"adToks":[],"id":5,"parent":6,"nest":0,"file":"/tmp/tmp-279351-0pMFtJjPbxWt-.R","index":1,"role":"el-c"}}],"info":{"adToks":[],"id":6,"nest":0,"file":"/tmp/tmp-279351-0pMFtJjPbxWt-.R","role":"root","index":0}},"filePath":"/tmp/tmp-279351-0pMFtJjPbxWt-.R"}],"info":{"id":7}},".meta":{}},"dataflow":{"unknownReferences":[],"in":[{"nodeId":2,"name":"<-","type":2},{"nodeId":5,"name":"+","type":2}],"out":[{"nodeId":0,"name":"x","type":4,"definedAt":2,"value":[1]}],"environment":{"level":0,"current":{"id":70,"parent":"<BuiltInEnvironment>","memory":[["x",[{"nodeId":0,"name":"x","type":4,"definedAt":2,"value":[1]}]],["#sink:output",[{"nodeId":5,"name":"#sink:output","type":4,"definedAt":5,"cds":[]}]]],"globalEnv":true}},"graph":{"rootVertices":[1,0,2,3,4,5],"vertexInformation":[[1,{"tag":"value","id":1}],[0,{"tag":"vdef","id":0,"source":[1]}],[2,{"tag":"fcall","id":2,"name":"<-","onlyBuiltin":true,"args":[{"nodeId":0,"type":32},{"nodeId":1,"type":32}],"origin":["builtin:assign"]}],[3,{"tag":"use","id":3}],[4,{"tag":"value","id":4}],[5,{"tag":"fcall","id":5,"name":"+","onlyBuiltin":true,"args":[{"nodeId":3,"type":32},{"nodeId":4,"type":32}],"origin":["builtin:d"]}]],"edgeInformation":[[2,[[1,{"types":65}],[0,{"types":72}],["built-in:<-",{"types":5}],[3,{"types":4096}]]],[1,[[0,{"types":4096}]]],[0,[[2,{"types":4098}],[1,{"types":2}]]],[5,[[3,{"types":65}],[4,{"types":65}],["built-in:+",{"types":5}]]],[3,[[0,{"types":1}],[4,{"types":4096}]]],[4,[[5,{"types":4096}]]]],"_unknownSideEffects":[],"_ambientAccess":[[5,{"reads":["#options","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}]]},"entryPoint":2,"cfgEntry":1,"exitPoints":[{"type":0,"nodeId":5}],"hooks":[],".meta":{}}}}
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
{"type":"response-slice","id":"2","results":{"slice":{"timesHitThreshold":0,"result":[3,0,2,1],"slicedFor":[3,3],"freeNames":[],".meta":{}},"reconstruct":{"code":"x <- 1\nx","files":[{"path":"/tmp/tmp-279351-0pMFtJjPbxWt-.R","code":"x <- 1\nx"}],"linesWithAutoSelected":0,".meta":{}}}}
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
{"type":"response-file-analysis","format":"json","id":"1","results":{"parse":{"files":[{"parsed":"[1,1,1,15,10,0,\"expr\",false,\"library(ggplot)\"],[1,1,1,7,1,3,\"SYMBOL_FUNCTION_CALL\",true,\"library\"],[1,1,1,7,3,10,\"expr\",false,\"library\"],[1,8,1,8,2,10,\"'('\",true,\"(\"],[1,9,1,14,4,6,\"SYMBOL\",true,\"ggplot\"],[1,9,1,14,6,10,\"expr\",false,\"ggplot\"],[1,15,1,15,5,10,\"')'\",true,\")\"],[2,1,2,14,23,0,\"expr\",false,\"library(dplyr)\"],[2,1,2,7,14,16,\"SYMBOL_FUNCTION_CALL\",true,\"library\"],[2,1,2,7,16,23,\"expr\",false,\"library\"],[2,8,2,8,15,23,\"'('\",true,\"(\"],[2,9,2,13,17,19,\"SYMBOL\",true,\"dplyr\"],[2,9,2,13,19,23,\"expr\",false,\"dplyr\"],[2,14,2,14,18,23,\"')'\",true,\")\"],[3,1,3,14,36,0,\"expr\",false,\"library(readr)\"],[3,1,3,7,27,29,\"SYMBOL_FUNCTION_CALL\",true,\"library\"],[3,1,3,7,29,36,\"expr\",false,\"library\"],[3,8,3,8,28,36,\"'('\",true,\"(\"],[3,9,3,13,30,32,\"SYMBOL\",true,\"readr\"],[3,9,3,13,32,36,\"expr\",false,\"readr\"],[3,14,3,14,31,36,\"')'\",true,\")\"],[5,1,5,25,42,-59,\"COMMENT\",true,\"# read data with read_csv\"],[6,1,6,28,59,0,\"expr\",false,\"data <- read_csv('data.csv')\"],[6,1,6,4,45,47,\"SYMBOL\",true,\"data\"],[6,1,6,4,47,59,\"expr\",false,\"data\"],[6,6,6,7,46,59,\"LEFT_ASSIGN\",true,\"<-\"],[6,9,6,28,57,59,\"expr\",false,\"read_csv('data.csv')\"],[6,9,6,16,48,50,\"SYMBOL_FUNCTION_CALL\",true,\"read_csv\"],[6,9,6,16,50,57,\"expr\",false,\"read_csv\"],[6,17,6,17,49,57,\"'('\",true,\"(\"],[6,18,6,27,51,53,\"STR_CONST\",true,\"'data.csv'\"],[6,18,6,27,53,57,\"expr\",false,\"'data.csv'\"],[6,28,6,28,52,57,\"')'\",true,\")\"],[7,1,7,30,76,0,\"expr\",false,\"data2 <- read_csv('data2.csv')\"],[7,1,7,5,62,64,\"SYMBOL\",true,\"data2\"],[7,1,7,5,64,76,\"expr\",false,\"data2\"],[7,7,7,8,63,76,\"LEFT_ASSIGN\",true,\"<-\"],[7,10,7,30,74,76,\"expr\",false,\"read_csv('data2.csv')\"],[7,10,7,17,65,67,\"SYMBOL_FUNCTION_CALL\",true,\"read_csv\"],[7,10,7,17,67,74,\"expr\",false,\"read_csv\"],[7,18,7,18,66,74,\"'('\",true,\"(\"],[7,19,7,29,68,70,\"STR_CONST\",true,\"'data2.csv'\"],[7,19,7,29,70,74,\"expr\",false,\"'data2.csv'\"],[7,30,7,30,69,74,\"')'\",true,\")\"],[9,1,9,17,98,0,\"expr\",false,\"m <- mean(data$x)\"],[9,1,9,1,81,83,\"SYMBOL\",true,\"m\"],[9,1,9,1,83,98,\"expr\",false,\"m\"],[9,3,9,4,82,98,\"LEFT_ASSIGN\",true,\"<-\"],[9,6,9,17,96,98,\"expr\",false,\"mean(data$x)\"],[9,6,9,9,84,86,\"SYMBOL_FUNCTION_CALL\",true,\"mean\"],[9,6,9,9,86,96,\"expr\",false,\"mean\"],[9,10,9,10,85,96,\"'('\",true,\"(\"],[9,11,9,16,91,96,\"expr\",false,\"data$x\"],[9,11,9,14,87,89,\"SYMBOL\",true,\"data\"],[9,11,9,14,89,91,\"expr\",false,\"data\"],[9,15,9,15,88,91,\"'$'\",true,\"$\"],[9,16,9,16,90,91,\"SYMBOL\",true,\"x\"],[9,17,9,17,92,96,\"')'\",true,\")\"],[10,1,10,8,110,0,\"expr\",false,\"print(m)\"],[10,1,10,5,101,103,\"SYMBOL_FUNCTION_CALL\",true,\"print\"],[10,1,10,5,103,110,\"expr\",false,\"print\"],[10,6,10,6,102,110,\"'('\",true,\"(\"],[10,7,10,7,104,106,\"SYMBOL\",true,\"m\"],[10,7,10,7,106,110,\"expr\",false,\"m\"],[10,8,10,8,105,110,\"')'\",true,\")\"],[12,1,14,20,158,0,\"expr\",false,\"data %>%\\n\\tggplot(aes(x = x, y = y)) +\\n\\tgeom_point()\"],[12,1,13,33,149,158,\"expr\",false,\"data %>%\\n\\tggplot(aes(x = x, y = y))\"],[12,1,12,4,116,118,\"SYMBOL\",true,\"data\"],[12,1,12,4,118,149,\"expr\",false,\"data\"],[12,6,12,8,117,149,\"SPECIAL\",true,\"%>%\"],[13,9,13,33,147,149,\"expr\",false,\"ggplot(aes(x = x, y = y))\"],[13,9,13,14,120,122,\"SYMBOL_FUNCTION_CALL\",true,\"ggplot\"],[13,9,13,14,122,147,\"expr\",false,\"ggplot\"],[13,15,13,15,121,147,\"'('\",true,\"(\"],[13,16,13,32,142,147,\"expr\",false,\"aes(x = x, y = y)\"],[13,16,13,18,123,125,\"SYMBOL_FUNCTION_CALL\",true,\"aes\"],[13,16,13,18,125,142,\"expr\",false,\"aes\"],[13,19,13,19,124,142,\"'('\",true,\"(\"],[13,20,13,20,126,142,\"SYMBOL_SUB\",true,\"x\"],[13,22,13,22,127,142,\"EQ_SUB\",true,\"=\"],[13,24,13,24,128,130,\"SYMBOL\",true,\"x\"],[13,24,13,24,130,142,\"expr\",false,\"x\"],[13,25,13,25,129,142,\"','\",true,\",\"],[13,27,13,27,134,142,\"SYMBOL_SUB\",true,\"y\"],[13,29,13,29,135,142,\"EQ_SUB\",true,\"=\"],[13,31,13,31,136,138,\"SYMBOL\",true,\"y\"],[13,31,13,31,138,142,\"expr\",false,\"y\"],[13,32,13,32,137,142,\"')'\",true,\")\"],[13,33,13,33,143,147,\"')'\",true,\")\"],[13,35,13,35,148,158,\"'+'\",true,\"+\"],[14,9,14,20,156,158,\"expr\",false,\"geom_point()\"],[14,9,14,18,151,153,\"SYMBOL_FUNCTION_CALL\",true,\"geom_point\"],[14,9,14,18,153,156,\"expr\",false,\"geom_point\"],[14,19,14,19,152,156,\"'('\",true,\"(\"],[14,20,14,20,154,156,\"')'\",true,\")\"],[16,1,16,22,184,0,\"expr\",false,\"plot(data2$x, data2$y)\"],[16,1,16,4,163,165,\"SYMBOL_FUNCTION_CALL\",true,\"plot\"],[16,1,16,4,165,184,\"expr\",false,\"plot\"],[16,5,16,5,164,184,\"'('\",true,\"(\"],[16,6,16,12,170,184,\"expr\",false,\"data2$x\"],[16,6,16,10,166,168,\"SYMBOL\",true,\"data2\"],[16,6,16,10,168,170,\"expr\",false,\"data2\"],[16,11,16,11,167,170,\"'$'\",true,\"$\"],[16,12,16,12,169,170,\"SYMBOL\",true,\"x\"],[16,13,16,13,171,184,\"','\",true,\",\"],[16,15,16,21,179,184,\"expr\",false,\"data2$y\"],[16,15,16,19,175,177,\"SYMBOL\",true,\"data2\"],[16,15,16,19,177,179,\"expr\",false,\"data2\"],[16,20,16,20,176,179,\"'$'\",true,\"$\"],[16,21,16,21,178,179,\"SYMBOL\",true,\"y\"],[16,22,16,22,180,184,\"')'\",true,\")\"],[17,1,17,24,209,0,\"expr\",false,\"points(data2$x, data2$y)\"],[17,1,17,6,188,190,\"SYMBOL_FUNCTION_CALL\",true,\"points\"],[17,1,17,6,190,209,\"expr\",false,\"points\"],[17,7,17,7,189,209,\"'('\",true,\"(\"],[17,8,17,14,195,209,\"expr\",false,\"data2$x\"],[17,8,17,12,191,193,\"SYMBOL\",true,\"data2\"],[17,8,17,12,193,195,\"expr\",false,\"data2\"],[17,13,17,13,192,195,\"'$'\",true,\"$\"],[17,14,17,14,194,195,\"SYMBOL\",true,\"x\"],[17,15,17,15,196,209,\"','\",true,\",\"],[17,17,17,23,204,209,\"expr\",false,\"data2$y\"],[17,17,17,21,200,202,\"SYMBOL\",true,\"data2\"],[17,17,17,21,202,204,\"expr\",false,\"data2\"],[17,22,17,22,201,204,\"'$'\",true,\"$\"],[17,23,17,23,203,204,\"SYMBOL\",true,\"y\"],[17,24,17,24,205,209,\"')'\",true,\")\"],[19,1,19,20,235,0,\"expr\",false,\"print(mean(data2$k))\"],[19,1,19,5,215,217,\"SYMBOL_FUNCTION_CALL\",true,\"print\"],[19,1,19,5,217,235,\"expr\",false,\"print\"],[19,6,19,6,216,235,\"'('\",true,\"(\"],[19,7,19,19,230,235,\"expr\",false,\"mean(data2$k)\"],[19,7,19,10,218,220,\"SYMBOL_FUNCTION_CALL\",true,\"mean\"],[19,7,19,10,220,230,\"expr\",false,\"mean\"],[19,11,19,11,219,230,\"'('\",true,\"(\"],[19,12,19,18,225,230,\"expr\",false,\"data2$k\"],[19,12,19,16,221,223,\"SYMBOL\",true,\"data2\"],[19,12,19,16,223,225,\"expr\",false,\"data2\"],[19,17,19,17,222,225,\"'$'\",true,\"$\"],[19,18,19,18,224,225,\"SYMBOL\",true,\"k\"],[19,19,19,19,226,230,\"')'\",true,\")\"],[19,20,19,20,231,235,\"')'\",true,\")\"]","filePath":"/tmp/tmp-279351-YDWsm1P5Xmai-.R"}],".meta":{}},"normalize":{"ast":{"type":"RProject","files":[{"root":{"type":"RExpressionList","children":[{"type":"RFunctionCall","named":true,"location":[1,1,1,7],"lexeme":"library","functionName":{"type":"RSymbol","location":[1,1,1,7],"content":"library","lexeme":"library","info":{"fullRange":[1,1,1,15],"adToks":[],"id":0,"parent":3,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-279351-YDWsm1P5Xmai-.R"}},"arguments":[{"type":"RArgument","location":[1,9,1,14],"lexeme":"ggplot","value":{"type":"RSymbol","location":[1,9,1,14],"content":"ggplot","lexeme":"ggplot","info":{"fullRange":[1,9,1,14],"adToks":[],"id":1,"parent":2,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-279351-YDWsm1P5Xmai-.R"}},"info":{"fullRange":[1,9,1,14],"adToks":[],"id":2,"parent":3,"nest":0,"file":"/tmp/tmp-279351-YDWsm1P5Xmai-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[1,1,1,15],"adToks":[],"id":3,"parent":90,"nest":0,"file":"/tmp/tmp-279351-YDWsm1P5Xmai-.R","index":0,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[2,1,2,7],"lexeme":"library","functionName":{"type":"RSymbol","location":[2,1,2,7],"content":"library","lexeme":"library","info":{"fullRange":[2,1,2,14],"adToks":[],"id":4,"parent":7,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-279351-YDWsm1P5Xmai-.R"}},"arguments":[{"type":"RArgument","location":[2,9,2,13],"lexeme":"dplyr","value":{"type":"RSymbol","location":[2,9,2,13],"content":"dplyr","lexeme":"dplyr","info":{"fullRange":[2,9,2,13],"adToks":[],"id":5,"parent":6,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-279351-YDWsm1P5Xmai-.R"}},"info":{"fullRange":[2,9,2,13],"adToks":[],"id":6,"parent":7,"nest":0,"file":"/tmp/tmp-279351-YDWsm1P5Xmai-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[2,1,2,14],"adToks":[],"id":7,"parent":90,"nest":0,"file":"/tmp/tmp-279351-YDWsm1P5Xmai-.R","index":1,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[3,1,3,7],"lexeme":"library","functionName":{"type":"RSymbol","location":[3,1,3,7],"content":"library","lexeme":"library","info":{"fullRange":[3,1,3,14],"adToks":[],"id":8,"parent":11,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-279351-YDWsm1P5Xmai-.R"}},"arguments":[{"type":"RArgument","location":[3,9,3,13],"lexeme":"readr","value":{"type":"RSymbol","location":[3,9,3,13],"content":"readr","lexeme":"readr","info":{"fullRange":[3,9,3,13],"adToks":[],"id":9,"parent":10,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-279351-YDWsm1P5Xmai-.R"}},"info":{"fullRange":[3,9,3,13],"adToks":[],"id":10,"parent":11,"nest":0,"file":"/tmp/tmp-279351-YDWsm1P5Xmai-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[3,1,3,14],"adToks":[],"id":11,"parent":90,"nest":0,"file":"/tmp/tmp-279351-YDWsm1P5Xmai-.R","index":2,"role":"el-c"}},{"type":"RBinaryOp","location":[6,6,6,7],"lhs":{"type":"RSymbol","location":[6,1,6,4],"content":"data","lexeme":"data","info":{"fullRange":[6,1,6,4],"adToks":[],"id":12,"parent":17,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-279351-YDWsm1P5Xmai-.R"}},"rhs":{"type":"RFunctionCall","named":true,"location":[6,9,6,16],"lexeme":"read_csv","functionName":{"type":"RSymbol","location":[6,9,6,16],"content":"read_csv","lexeme":"read_csv","info":{"fullRange":[6,9,6,28],"adToks":[],"id":13,"parent":16,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-279351-YDWsm1P5Xmai-.R"}},"arguments":[{"type":"RArgument","location":[6,18,6,27],"lexeme":"'data.csv'","value":{"type":"RString","location":[6,18,6,27],"content":{"str":"data.csv","quotes":"'"},"lexeme":"'data.csv'","info":{"fullRange":[6,18,6,27],"adToks":[],"id":14,"parent":15,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-279351-YDWsm1P5Xmai-.R"}},"info":{"fullRange":[6,18,6,27],"adToks":[],"id":15,"parent":16,"nest":0,"file":"/tmp/tmp-279351-YDWsm1P5Xmai-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[6,9,6,28],"adToks":[],"id":16,"parent":17,"nest":0,"file":"/tmp/tmp-279351-YDWsm1P5Xmai-.R","index":1,"role":"bin-r"}},"operator":"<-","lexeme":"<-","info":{"fullRange":[6,1,6,28],"adToks":[{"type":"RComment","location":[5,1,5,25],"lexeme":"# read data with read_csv","info":{"fullRange":[6,1,6,28],"adToks":[]}}],"id":17,"parent":90,"nest":0,"file":"/tmp/tmp-279351-YDWsm1P5Xmai-.R","index":3,"role":"el-c"}},{"type":"RBinaryOp","location":[7,7,7,8],"lhs":{"type":"RSymbol","location":[7,1,7,5],"content":"data2","lexeme":"data2","info":{"fullRange":[7,1,7,5],"adToks":[],"id":18,"parent":23,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-279351-YDWsm1P5Xmai-.R"}},"rhs":{"type":"RFunctionCall","named":true,"location":[7,10,7,17],"lexeme":"read_csv","functionName":{"type":"RSymbol","location":[7,10,7,17],"content":"read_csv","lexeme":"read_csv","info":{"fullRange":[7,10,7,30],"adToks":[],"id":19,"parent":22,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-279351-YDWsm1P5Xmai-.R"}},"arguments":[{"type":"RArgument","location":[7,19,7,29],"lexeme":"'data2.csv'","value":{"type":"RString","location":[7,19,7,29],"content":{"str":"data2.csv","quotes":"'"},"lexeme":"'data2.csv'","info":{"fullRange":[7,19,7,29],"adToks":[],"id":20,"parent":21,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-279351-YDWsm1P5Xmai-.R"}},"info":{"fullRange":[7,19,7,29],"adToks":[],"id":21,"parent":22,"nest":0,"file":"/tmp/tmp-279351-YDWsm1P5Xmai-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[7,10,7,30],"adToks":[],"id":22,"parent":23,"nest":0,"file":"/tmp/tmp-279351-YDWsm1P5Xmai-.R","index":1,"role":"bin-r"}},"operator":"<-","lexeme":"<-","info":{"fullRange":[7,1,7,30],"adToks":[],"id":23,"parent":90,"nest":0,"file":"/tmp/tmp-279351-YDWsm1P5Xmai-.R","index":4,"role":"el-c"}},{"type":"RBinaryOp","location":[9,3,9,4],"lhs":{"type":"RSymbol","location":[9,1,9,1],"content":"m","lexeme":"m","info":{"fullRange":[9,1,9,1],"adToks":[],"id":24,"parent":32,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-279351-YDWsm1P5Xmai-.R"}},"rhs":{"type":"RFunctionCall","named":true,"location":[9,6,9,9],"lexeme":"mean","functionName":{"type":"RSymbol","location":[9,6,9,9],"content":"mean","lexeme":"mean","info":{"fullRange":[9,6,9,17],"adToks":[],"id":25,"parent":31,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-279351-YDWsm1P5Xmai-.R"}},"arguments":[{"type":"RArgument","location":[9,11,9,16],"lexeme":"data$x","value":{"type":"RAccess","location":[9,15,9,15],"lexeme":"$","accessed":{"type":"RSymbol","location":[9,11,9,14],"content":"data","lexeme":"data","info":{"fullRange":[9,11,9,14],"adToks":[],"id":26,"parent":29,"role":"acc","index":0,"nest":0,"file":"/tmp/tmp-279351-YDWsm1P5Xmai-.R"}},"operator":"$","access":[{"type":"RArgument","location":[9,16,9,16],"lexeme":"x","value":{"type":"RSymbol","location":[9,16,9,16],"content":"x","lexeme":"x","info":{"fullRange":[9,16,9,16],"adToks":[],"id":27,"parent":28,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-279351-YDWsm1P5Xmai-.R"}},"info":{"fullRange":[9,16,9,16],"adToks":[],"id":28,"parent":29,"nest":0,"file":"/tmp/tmp-279351-YDWsm1P5Xmai-.R","index":1,"role":"idx-acc"}}],"info":{"fullRange":[9,11,9,16],"adToks":[],"id":29,"parent":30,"nest":0,"file":"/tmp/tmp-279351-YDWsm1P5Xmai-.R","index":0,"role":"arg-v"}},"info":{"fullRange":[9,11,9,16],"adToks":[],"id":30,"parent":31,"nest":0,"file":"/tmp/tmp-279351-YDWsm1P5Xmai-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[9,6,9,17],"adToks":[],"id":31,"parent":32,"nest":0,"file":"/tmp/tmp-279351-YDWsm1P5Xmai-.R","index":1,"role":"bin-r"}},"operator":"<-","lexeme":"<-","info":{"fullRange":[9,1,9,17],"adToks":[],"id":32,"parent":90,"nest":0,"file":"/tmp/tmp-279351-YDWsm1P5Xmai-.R","index":5,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[10,1,10,5],"lexeme":"print","functionName":{"type":"RSymbol","location":[10,1,10,5],"content":"print","lexeme":"print","info":{"fullRange":[10,1,10,8],"adToks":[],"id":33,"parent":36,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-279351-YDWsm1P5Xmai-.R"}},"arguments":[{"type":"RArgument","location":[10,7,10,7],"lexeme":"m","value":{"type":"RSymbol","location":[10,7,10,7],"content":"m","lexeme":"m","info":{"fullRange":[10,7,10,7],"adToks":[],"id":34,"parent":35,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-279351-YDWsm1P5Xmai-.R"}},"info":{"fullRange":[10,7,10,7],"adToks":[],"id":35,"parent":36,"nest":0,"file":"/tmp/tmp-279351-YDWsm1P5Xmai-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[10,1,10,8],"adToks":[],"id":36,"parent":90,"nest":0,"file":"/tmp/tmp-279351-YDWsm1P5Xmai-.R","index":6,"role":"el-c"}},{"type":"RBinaryOp","location":[13,35,13,35],"lhs":{"type":"RFunctionCall","named":true,"infixSpecial":true,"lexeme":"data %>%\n\tggplot(aes(x = x, y = y))","location":[12,6,12,8],"functionName":{"type":"RSymbol","location":[12,6,12,8],"lexeme":"%>%","content":"%>%","info":{"id":37,"parent":52,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-279351-YDWsm1P5Xmai-.R"}},"arguments":[{"type":"RArgument","location":[12,1,12,4],"value":{"type":"RSymbol","location":[12,1,12,4],"content":"data","lexeme":"data","info":{"fullRange":[12,1,12,4],"adToks":[],"id":38,"parent":39,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-279351-YDWsm1P5Xmai-.R"}},"lexeme":"data","info":{"id":39,"parent":52,"nest":0,"file":"/tmp/tmp-279351-YDWsm1P5Xmai-.R","index":1,"role":"call-arg"}},{"type":"RArgument","location":[13,9,13,14],"value":{"type":"RFunctionCall","named":true,"location":[13,9,13,14],"lexeme":"ggplot","functionName":{"type":"RSymbol","location":[13,9,13,14],"content":"ggplot","lexeme":"ggplot","info":{"fullRange":[13,9,13,33],"adToks":[],"id":40,"parent":50,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-279351-YDWsm1P5Xmai-.R"}},"arguments":[{"type":"RArgument","location":[13,16,13,32],"lexeme":"aes(x = x, y = y)","value":{"type":"RFunctionCall","named":true,"location":[13,16,13,18],"lexeme":"aes","functionName":{"type":"RSymbol","location":[13,16,13,18],"content":"aes","lexeme":"aes","info":{"fullRange":[13,16,13,32],"adToks":[],"id":41,"parent":48,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-279351-YDWsm1P5Xmai-.R"}},"arguments":[{"type":"RArgument","location":[13,20,13,20],"lexeme":"x","name":{"type":"RSymbol","location":[13,20,13,20],"content":"x","lexeme":"x","info":{"fullRange":[13,20,13,20],"adToks":[],"id":42,"parent":44,"role":"arg-n","index":0,"nest":0,"file":"/tmp/tmp-279351-YDWsm1P5Xmai-.R"}},"value":{"type":"RSymbol","location":[13,24,13,24],"content":"x","lexeme":"x","info":{"fullRange":[13,24,13,24],"adToks":[],"id":43,"parent":44,"role":"arg-v","index":1,"nest":0,"file":"/tmp/tmp-279351-YDWsm1P5Xmai-.R"}},"info":{"fullRange":[13,20,13,20],"adToks":[],"id":44,"parent":48,"nest":0,"file":"/tmp/tmp-279351-YDWsm1P5Xmai-.R","index":1,"role":"call-arg"}},{"type":"RArgument","location":[13,27,13,27],"lexeme":"y","name":{"type":"RSymbol","location":[13,27,13,27],"content":"y","lexeme":"y","info":{"fullRange":[13,27,13,27],"adToks":[],"id":45,"parent":47,"role":"arg-n","index":0,"nest":0,"file":"/tmp/tmp-279351-YDWsm1P5Xmai-.R"}},"value":{"type":"RSymbol","location":[13,31,13,31],"content":"y","lexeme":"y","info":{"fullRange":[13,31,13,31],"adToks":[],"id":46,"parent":47,"role":"arg-v","index":1,"nest":0,"file":"/tmp/tmp-279351-YDWsm1P5Xmai-.R"}},"info":{"fullRange":[13,27,13,27],"adToks":[],"id":47,"parent":48,"nest":0,"file":"/tmp/tmp-279351-YDWsm1P5Xmai-.R","index":2,"role":"call-arg"}}],"info":{"fullRange":[13,16,13,32],"adToks":[],"id":48,"parent":49,"nest":0,"file":"/tmp/tmp-279351-YDWsm1P5Xmai-.R","index":0,"role":"arg-v"}},"info":{"fullRange":[13,16,13,32],"adToks":[],"id":49,"parent":50,"nest":0,"file":"/tmp/tmp-279351-YDWsm1P5Xmai-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[13,9,13,33],"adToks":[],"id":50,"parent":51,"nest":0,"file":"/tmp/tmp-279351-YDWsm1P5Xmai-.R","index":0,"role":"arg-v"}},"lexeme":"ggplot","info":{"id":51,"parent":52,"nest":0,"file":"/tmp/tmp-279351-YDWsm1P5Xmai-.R","index":2,"role":"call-arg"}}],"info":{"adToks":[],"id":52,"parent":55,"nest":0,"file":"/tmp/tmp-279351-YDWsm1P5Xmai-.R","role":"bin-l"}},"rhs":{"type":"RFunctionCall","named":true,"location":[14,9,14,18],"lexeme":"geom_point","functionName":{"type":"RSymbol","location":[14,9,14,18],"content":"geom_point","lexeme":"geom_point","info":{"fullRange":[14,9,14,20],"adToks":[],"id":53,"parent":54,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-279351-YDWsm1P5Xmai-.R"}},"arguments":[],"info":{"fullRange":[14,9,14,20],"adToks":[],"id":54,"parent":55,"nest":0,"file":"/tmp/tmp-279351-YDWsm1P5Xmai-.R","index":1,"role":"bin-r"}},"operator":"+","lexeme":"+","info":{"fullRange":[12,1,14,20],"adToks":[],"id":55,"parent":90,"nest":0,"file":"/tmp/tmp-279351-YDWsm1P5Xmai-.R","index":7,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[16,1,16,4],"lexeme":"plot","functionName":{"type":"RSymbol","location":[16,1,16,4],"content":"plot","lexeme":"plot","info":{"fullRange":[16,1,16,22],"adToks":[],"id":56,"parent":67,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-279351-YDWsm1P5Xmai-.R"}},"arguments":[{"type":"RArgument","location":[16,6,16,12],"lexeme":"data2$x","value":{"type":"RAccess","location":[16,11,16,11],"lexeme":"$","accessed":{"type":"RSymbol","location":[16,6,16,10],"content":"data2","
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
