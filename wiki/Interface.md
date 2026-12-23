_<span title="an overview of flowR's interface">Generated</span> from '[wiki-interface.ts](https://github.com/flowr-analysis/flowr/tree/main/src/documentation/wiki-interface.ts "src/documentation/wiki-interface.ts")' on 2026-12-23, 17:08:00 UTC (v2.17.23, R v4.6.2), do not edit directly._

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
{"type":"response-file-analysis","format":"json","id":"1","results":{"parse":{"files":[{"parsed":"[1,1,1,6,7,0,\"expr\",false,\"x <- 1\"],[1,1,1,1,1,3,\"SYMBOL\",true,\"x\"],[1,1,1,1,3,7,\"expr\",false,\"x\"],[1,3,1,4,2,7,\"LEFT_ASSIGN\",true,\"<-\"],[1,6,1,6,4,5,\"NUM_CONST\",true,\"1\"],[1,6,1,6,5,7,\"expr\",false,\"1\"],[2,1,2,5,16,0,\"expr\",false,\"x + 1\"],[2,1,2,1,10,12,\"SYMBOL\",true,\"x\"],[2,1,2,1,12,16,\"expr\",false,\"x\"],[2,3,2,3,11,16,\"'+'\",true,\"+\"],[2,5,2,5,13,14,\"NUM_CONST\",true,\"1\"],[2,5,2,5,14,16,\"expr\",false,\"1\"]","filePath":"/tmp/tmp-3148344-rwZaJf4BHWkl-.R"}],".meta":{}},"normalize":{"ast":{"type":"RProject","files":[{"root":{"type":"RExpressionList","children":[{"type":"RBinaryOp","location":[1,3,1,4],"lhs":{"type":"RSymbol","location":[1,1,1,1],"content":"x","lexeme":"x","info":{"fullRange":[1,1,1,1],"adToks":[],"id":0,"parent":2,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-3148344-rwZaJf4BHWkl-.R"}},"rhs":{"location":[1,6,1,6],"lexeme":"1","info":{"fullRange":[1,6,1,6],"adToks":[],"id":1,"parent":2,"role":"bin-r","index":1,"nest":0,"file":"/tmp/tmp-3148344-rwZaJf4BHWkl-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,1,1,6],"adToks":[],"id":2,"parent":6,"nest":0,"file":"/tmp/tmp-3148344-rwZaJf4BHWkl-.R","index":0,"role":"el-c"}},{"type":"RBinaryOp","location":[2,3,2,3],"lhs":{"type":"RSymbol","location":[2,1,2,1],"content":"x","lexeme":"x","info":{"fullRange":[2,1,2,1],"adToks":[],"id":3,"parent":5,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-3148344-rwZaJf4BHWkl-.R"}},"rhs":{"location":[2,5,2,5],"lexeme":"1","info":{"fullRange":[2,5,2,5],"adToks":[],"id":4,"parent":5,"role":"bin-r","index":1,"nest":0,"file":"/tmp/tmp-3148344-rwZaJf4BHWkl-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"operator":"+","lexeme":"+","info":{"fullRange":[2,1,2,5],"adToks":[],"id":5,"parent":6,"nest":0,"file":"/tmp/tmp-3148344-rwZaJf4BHWkl-.R","index":1,"role":"el-c"}}],"info":{"adToks":[],"id":6,"nest":0,"file":"/tmp/tmp-3148344-rwZaJf4BHWkl-.R","role":"root","index":0}},"filePath":"/tmp/tmp-3148344-rwZaJf4BHWkl-.R"}],"info":{"id":7}},".meta":{}},"dataflow":{"unknownReferences":[],"in":[{"nodeId":2,"name":"<-","type":2},{"nodeId":5,"name":"+","type":2}],"out":[{"nodeId":0,"name":"x","type":4,"definedAt":2,"value":[1]}],"environment":{"level":0,"current":{"id":1613,"parent":"<BuiltInEnvironment>","memory":[["x",[{"nodeId":0,"name":"x","type":4,"definedAt":2,"value":[1]}]],["#sink:output",[{"nodeId":5,"name":"#sink:output","type":4,"definedAt":5,"cds":[]}]]],"globalEnv":true}},"graph":{"rootVertices":[1,0,2,3,4,5],"vertexInformation":[[1,{"tag":"value","id":1}],[0,{"tag":"vdef","id":0,"source":[1]}],[2,{"tag":"fcall","id":2,"name":"<-","onlyBuiltin":true,"args":[{"nodeId":0,"type":32},{"nodeId":1,"type":32}],"origin":["builtin:assign"]}],[3,{"tag":"use","id":3}],[4,{"tag":"value","id":4}],[5,{"tag":"fcall","id":5,"name":"+","onlyBuiltin":true,"args":[{"nodeId":3,"type":32},{"nodeId":4,"type":32}],"origin":["builtin:d"]}]],"edgeInformation":[[2,[[1,{"types":65}],[0,{"types":72}],["built-in:<-",{"types":5}],[3,{"types":4096}]]],[1,[[0,{"types":4096}]]],[0,[[2,{"types":4098}],[1,{"types":2}]]],[5,[[3,{"types":65}],[4,{"types":65}],["built-in:+",{"types":5}]]],[3,[[0,{"types":1}],[4,{"types":4096}]]],[4,[[5,{"types":4096}]]]],"_unknownSideEffects":[],"_ambientAccess":[[5,{"reads":["#options","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}]]},"entryPoint":2,"cfgEntry":1,"exitPoints":[{"type":0,"nodeId":5}],"hooks":[],".meta":{}}}}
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
{"type":"response-file-analysis","format":"json","id":"1","cfg":{"graph":{"roots":[0,1,2,6,5,7,8,12,11,13,14,15,16,17,18,19,23,25,27,29,30,31],"vtxInfos":[[0,[2,0]],[1,[2,1]],[2,[2,2]],[6,[2,6]],[5,[2,5]],[7,[1,7]],[8,[2,8]],[12,[2,12]],[11,[2,11]],[13,[1,13]],[14,[2,14]],[15,[1,15]],[16,[2,16]],[17,[2,17]],[18,[2,18]],[19,[2,19]],[23,[2,23]],[25,[1,25]],[27,[2,27]],[29,[1,29]],[30,[2,30]],[31,[1,31]]],"bbChildren":[],"edgeInfos":[[2,[[6,{"id":15,"when":true}],[12,{"id":15,"when":false}]]],[0,[[1,0]]],[1,[[2,0]]],[7,[[8,0]]],[6,[[5,0]]],[5,[[7,0]]],[8,[[15,0]]],[15,[[17,0]]],[13,[[14,0]]],[12,[[11,0]]],[11,[[13,0]]],[14,[[15,0]]],[19,[[16,0]]],[18,[[19,0]]],[17,[[18,0]]],[25,[[27,0]]],[23,[[25,0]]],[29,[[30,0]]],[27,[[29,0]]],[30,[[16,0]]],[16,[[31,{"id":31,"when":false}],[23,{"id":31,"when":true}]]]],"mayHaveBasicBlocks":false},"entryPoints":[0],"exitPoints":[31],"returns":[],"breaks":[],"nexts":[]},"results":{"parse":{"files":[{"parsed":"[1,1,1,42,38,0,\"expr\",false,\"if(unknown > 0) { x <- 2 } else { x <- 5 }\"],[1,1,1,2,1,38,\"IF\",true,\"if\"],[1,3,1,3,2,38,\"'('\",true,\"(\"],[1,4,1,14,9,38,\"expr\",false,\"unknown > 0\"],[1,4,1,10,3,5,\"SYMBOL\",true,\"unknown\"],[1,4,1,10,5,9,\"expr\",false,\"unknown\"],[1,12,1,12,4,9,\"GT\",true,\">\"],[1,14,1,14,6,7,\"NUM_CONST\",true,\"0\"],[1,14,1,14,7,9,\"expr\",false,\"0\"],[1,15,1,15,8,38,\"')'\",true,\")\"],[1,17,1,26,22,38,\"expr\",false,\"{ x <- 2 }\"],[1,17,1,17,12,22,\"'{'\",true,\"{\"],[1,19,1,24,19,22,\"expr\",false,\"x <- 2\"],[1,19,1,19,13,15,\"SYMBOL\",true,\"x\"],[1,19,1,19,15,19,\"expr\",false,\"x\"],[1,21,1,22,14,19,\"LEFT_ASSIGN\",true,\"<-\"],[1,24,1,24,16,17,\"NUM_CONST\",true,\"2\"],[1,24,1,24,17,19,\"expr\",false,\"2\"],[1,26,1,26,18,22,\"'}'\",true,\"}\"],[1,28,1,31,23,38,\"ELSE\",true,\"else\"],[1,33,1,42,35,38,\"expr\",false,\"{ x <- 5 }\"],[1,33,1,33,25,35,\"'{'\",true,\"{\"],[1,35,1,40,32,35,\"expr\",false,\"x <- 5\"],[1,35,1,35,26,28,\"SYMBOL\",true,\"x\"],[1,35,1,35,28,32,\"expr\",false,\"x\"],[1,37,1,38,27,32,\"LEFT_ASSIGN\",true,\"<-\"],[1,40,1,40,29,30,\"NUM_CONST\",true,\"5\"],[1,40,1,40,30,32,\"expr\",false,\"5\"],[1,42,1,42,31,35,\"'}'\",true,\"}\"],[2,1,2,36,84,0,\"expr\",false,\"for(i in 1:x) { print(x); print(i) }\"],[2,1,2,3,41,84,\"FOR\",true,\"for\"],[2,4,2,13,53,84,\"forcond\",false,\"(i in 1:x)\"],[2,4,2,4,42,53,\"'('\",true,\"(\"],[2,5,2,5,43,53,\"SYMBOL\",true,\"i\"],[2,7,2,8,44,53,\"IN\",true,\"in\"],[2,10,2,12,51,53,\"expr\",false,\"1:x\"],[2,10,2,10,45,46,\"NUM_CONST\",true,\"1\"],[2,10,2,10,46,51,\"expr\",false,\"1\"],[2,11,2,11,47,51,\"':'\",true,\":\"],[2,12,2,12,48,50,\"SYMBOL\",true,\"x\"],[2,12,2,12,50,51,\"expr\",false,\"x\"],[2,13,2,13,49,53,\"')'\",true,\")\"],[2,15,2,36,81,84,\"expr\",false,\"{ print(x); print(i) }\"],[2,15,2,15,54,81,\"'{'\",true,\"{\"],[2,17,2,24,64,81,\"expr\",false,\"print(x)\"],[2,17,2,21,55,57,\"SYMBOL_FUNCTION_CALL\",true,\"print\"],[2,17,2,21,57,64,\"expr\",false,\"print\"],[2,22,2,22,56,64,\"'('\",true,\"(\"],[2,23,2,23,58,60,\"SYMBOL\",true,\"x\"],[2,23,2,23,60,64,\"expr\",false,\"x\"],[2,24,2,24,59,64,\"')'\",true,\")\"],[2,25,2,25,65,81,\"';'\",true,\";\"],[2,27,2,34,77,81,\"expr\",false,\"print(i)\"],[2,27,2,31,68,70,\"SYMBOL_FUNCTION_CALL\",true,\"print\"],[2,27,2,31,70,77,\"expr\",false,\"print\"],[2,32,2,32,69,77,\"'('\",true,\"(\"],[2,33,2,33,71,73,\"SYMBOL\",true,\"i\"],[2,33,2,33,73,77,\"expr\",false,\"i\"],[2,34,2,34,72,77,\"')'\",true,\")\"],[2,36,2,36,78,81,\"'}'\",true,\"}\"]","filePath":"/tmp/tmp-3148344-P0pzrocksckM-.R"}],".meta":{}},"normalize":{"ast":{"type":"RProject","files":[{"root":{"type":"RExpressionList","children":[{"type":"RIfThenElse","condition":{"type":"RBinaryOp","location":[1,12,1,12],"lhs":{"type":"RSymbol","location":[1,4,1,10],"content":"unknown","lexeme":"unknown","info":{"fullRange":[1,4,1,10],"adToks":[],"id":0,"parent":2,"role":"bin-l","index":0,"nest":1,"file":"/tmp/tmp-3148344-P0pzrocksckM-.R"}},"rhs":{"location":[1,14,1,14],"lexeme":"0","info":{"fullRange":[1,14,1,14],"adToks":[],"id":1,"parent":2,"role":"bin-r","index":1,"nest":1,"file":"/tmp/tmp-3148344-P0pzrocksckM-.R"},"type":"RNumber","content":{"num":0,"complexNumber":false,"markedAsInt":false}},"operator":">","lexeme":">","info":{"fullRange":[1,4,1,14],"adToks":[],"id":2,"parent":15,"nest":1,"file":"/tmp/tmp-3148344-P0pzrocksckM-.R","role":"if-c"}},"then":{"type":"RExpressionList","children":[{"type":"RBinaryOp","location":[1,21,1,22],"lhs":{"type":"RSymbol","location":[1,19,1,19],"content":"x","lexeme":"x","info":{"fullRange":[1,19,1,19],"adToks":[],"id":5,"parent":7,"role":"bin-l","index":0,"nest":1,"file":"/tmp/tmp-3148344-P0pzrocksckM-.R"}},"rhs":{"location":[1,24,1,24],"lexeme":"2","info":{"fullRange":[1,24,1,24],"adToks":[],"id":6,"parent":7,"role":"bin-r","index":1,"nest":1,"file":"/tmp/tmp-3148344-P0pzrocksckM-.R"},"type":"RNumber","content":{"num":2,"complexNumber":false,"markedAsInt":false}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,19,1,24],"adToks":[],"id":7,"parent":8,"nest":1,"file":"/tmp/tmp-3148344-P0pzrocksckM-.R","index":0,"role":"el-c"}}],"grouping":[{"type":"RSymbol","location":[1,17,1,17],"content":"{","lexeme":"{","info":{"fullRange":[1,17,1,26],"adToks":[],"id":3,"parent":8,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-3148344-P0pzrocksckM-.R"}},{"type":"RSymbol","location":[1,26,1,26],"content":"}","lexeme":"}","info":{"fullRange":[1,17,1,26],"adToks":[],"id":4,"parent":8,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-3148344-P0pzrocksckM-.R"}}],"info":{"adToks":[],"id":8,"parent":15,"nest":1,"file":"/tmp/tmp-3148344-P0pzrocksckM-.R","index":1,"role":"if-then"}},"location":[1,1,1,2],"lexeme":"if","info":{"fullRange":[1,1,1,42],"adToks":[],"id":15,"parent":32,"nest":1,"file":"/tmp/tmp-3148344-P0pzrocksckM-.R","index":0,"role":"el-c"},"otherwise":{"type":"RExpressionList","children":[{"type":"RBinaryOp","location":[1,37,1,38],"lhs":{"type":"RSymbol","location":[1,35,1,35],"content":"x","lexeme":"x","info":{"fullRange":[1,35,1,35],"adToks":[],"id":11,"parent":13,"role":"bin-l","index":0,"nest":1,"file":"/tmp/tmp-3148344-P0pzrocksckM-.R"}},"rhs":{"location":[1,40,1,40],"lexeme":"5","info":{"fullRange":[1,40,1,40],"adToks":[],"id":12,"parent":13,"role":"bin-r","index":1,"nest":1,"file":"/tmp/tmp-3148344-P0pzrocksckM-.R"},"type":"RNumber","content":{"num":5,"complexNumber":false,"markedAsInt":false}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,35,1,40],"adToks":[],"id":13,"parent":14,"nest":1,"file":"/tmp/tmp-3148344-P0pzrocksckM-.R","index":0,"role":"el-c"}}],"grouping":[{"type":"RSymbol","location":[1,33,1,33],"content":"{","lexeme":"{","info":{"fullRange":[1,33,1,42],"adToks":[],"id":9,"parent":14,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-3148344-P0pzrocksckM-.R"}},{"type":"RSymbol","location":[1,42,1,42],"content":"}","lexeme":"}","info":{"fullRange":[1,33,1,42],"adToks":[],"id":10,"parent":14,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-3148344-P0pzrocksckM-.R"}}],"info":{"adToks":[],"id":14,"parent":15,"nest":1,"file":"/tmp/tmp-3148344-P0pzrocksckM-.R","index":2,"role":"if-other"}}},{"type":"RForLoop","variable":{"type":"RSymbol","location":[2,5,2,5],"content":"i","lexeme":"i","info":{"adToks":[],"id":16,"parent":31,"role":"for-var","index":0,"nest":1,"file":"/tmp/tmp-3148344-P0pzrocksckM-.R"}},"vector":{"type":"RBinaryOp","location":[2,11,2,11],"lhs":{"location":[2,10,2,10],"lexeme":"1","info":{"fullRange":[2,10,2,10],"adToks":[],"id":17,"parent":19,"role":"bin-l","index":0,"nest":1,"file":"/tmp/tmp-3148344-P0pzrocksckM-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"rhs":{"type":"RSymbol","location":[2,12,2,12],"content":"x","lexeme":"x","info":{"fullRange":[2,12,2,12],"adToks":[],"id":18,"parent":19,"role":"bin-r","index":1,"nest":1,"file":"/tmp/tmp-3148344-P0pzrocksckM-.R"}},"operator":":","lexeme":":","info":{"fullRange":[2,10,2,12],"adToks":[],"id":19,"parent":31,"nest":1,"file":"/tmp/tmp-3148344-P0pzrocksckM-.R","index":1,"role":"for-vec"}},"body":{"type":"RExpressionList","children":[{"type":"RFunctionCall","named":true,"location":[2,17,2,21],"lexeme":"print","functionName":{"type":"RSymbol","location":[2,17,2,21],"content":"print","lexeme":"print","info":{"fullRange":[2,17,2,24],"adToks":[],"id":22,"parent":25,"role":"call-name","index":0,"nest":1,"file":"/tmp/tmp-3148344-P0pzrocksckM-.R"}},"arguments":[{"type":"RArgument","location":[2,23,2,23],"lexeme":"x","value":{"type":"RSymbol","location":[2,23,2,23],"content":"x","lexeme":"x","info":{"fullRange":[2,23,2,23],"adToks":[],"id":23,"parent":24,"role":"arg-v","index":0,"nest":1,"file":"/tmp/tmp-3148344-P0pzrocksckM-.R"}},"info":{"fullRange":[2,23,2,23],"adToks":[],"id":24,"parent":25,"nest":1,"file":"/tmp/tmp-3148344-P0pzrocksckM-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[2,17,2,24],"adToks":[],"id":25,"parent":30,"nest":1,"file":"/tmp/tmp-3148344-P0pzrocksckM-.R","index":0,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[2,27,2,31],"lexeme":"print","functionName":{"type":"RSymbol","location":[2,27,2,31],"content":"print","lexeme":"print","info":{"fullRange":[2,27,2,34],"adToks":[],"id":26,"parent":29,"role":"call-name","index":0,"nest":1,"file":"/tmp/tmp-3148344-P0pzrocksckM-.R"}},"arguments":[{"type":"RArgument","location":[2,33,2,33],"lexeme":"i","value":{"type":"RSymbol","location":[2,33,2,33],"content":"i","lexeme":"i","info":{"fullRange":[2,33,2,33],"adToks":[],"id":27,"parent":28,"role":"arg-v","index":0,"nest":1,"file":"/tmp/tmp-3148344-P0pzrocksckM-.R"}},"info":{"fullRange":[2,33,2,33],"adToks":[],"id":28,"parent":29,"nest":1,"file":"/tmp/tmp-3148344-P0pzrocksckM-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[2,27,2,34],"adToks":[],"id":29,"parent":30,"nest":1,"file":"/tmp/tmp-3148344-P0pzrocksckM-.R","index":1,"role":"el-c"}}],"grouping":[{"type":"RSymbol","location":[2,15,2,15],"content":"{","lexeme":"{","info":{"fullRange":[2,15,2,36],"adToks":[],"id":20,"parent":30,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-3148344-P0pzrocksckM-.R"}},{"type":"RSymbol","location":[2,36,2,36],"content":"}","lexeme":"}","info":{"fullRange":[2,15,2,36],"adToks":[],"id":21,"parent":30,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-3148344-P0pzrocksckM-.R"}}],"info":{"adToks":[],"id":30,"parent":31,"nest":1,"file":"/tmp/tmp-3148344-P0pzrocksckM-.R","index":2,"role":"for-b"}},"lexeme":"for","info":{"fullRange":[2,1,2,36],"adToks":[],"id":31,"parent":32,"nest":1,"file":"/tmp/tmp-3148344-P0pzrocksckM-.R","index":1,"role":"el-c"},"location":[2,1,2,3]}],"info":{"adToks":[],"id":32,"nest":0,"file":"/tmp/tmp-3148344-P0pzrocksckM-.R","role":"root","index":0}},"filePath":"/tmp/tmp-3148344-P0pzrocksckM-.R"}],"info":{"id":33}},".meta":{}},"dataflow":{"unknownReferences":[],"in":[{"nodeId":15,"name":"if","type":2},{"nodeId":0,"name":"unknown","type":1024},{"nodeId":2,"name":">","type":2},{"nodeId":7,"name":"<-","cds":[{"id":15,"when":true}],"type":2},{"nodeId":13,"name":"<-","cds":[{"id":15,"when":false}],"type":2},{"nodeId":8,"name":"{","cds":[{"id":15,"when":true}],"type":2},{"nodeId":14,"name":"{","cds":[{"id":15,"when":false}],"type":2},{"nodeId":31,"name":"for","type":2},{"nodeId":19,"name":":","type":2},{"nodeId":25,"name":"print","type":2},{"nodeId":29,"name":"print","type":2}],"out":[{"nodeId":5,"name":"x","type":4,"definedAt":7,"cds":[{"id":15,"when":true}],"value":[6]},{"nodeId":11,"name":"x","type":4,"definedAt":13,"cds":[{"id":15,"when":false}],"value":[12]},{"nodeId":16,"name":"i","type":1}],"environment":{"level":0,"current":{"id":1643,"parent":"<BuiltInEnvironment>","memory":[["x",[{"nodeId":5,"name":"x","type":4,"definedAt":7,"cds":[{"id":15,"when":true}],"value":[6]},{"nodeId":11,"name":"x","type":4,"definedAt":13,"cds":[{"id":15,"when":false}],"value":[12]}]],["#sink:output",[{"nodeId":15,"name":"#sink:output","type":4,"definedAt":15,"cds":[]},{"nodeId":25,"name":"#sink:output","type":4,"definedAt":25,"cds":[]},{"nodeId":29,"name":"#sink:output","type":4,"definedAt":29,"cds":[]}]],["i",[{"nodeId":16,"name":"i","type":1,"definedAt":31,"value":[19],"iterated":true}]]],"globalEnv":true}},"graph":{"rootVertices":[0,1,2,6,5,7,8,12,11,13,14,15,16,17,18,19,23,25,27,29,30,31],"vertexInformation":[[0,{"tag":"use","id":0}],[1,{"tag":"value","id":1}],[2,{"tag":"fcall","id":2,"name":">","onlyBuiltin":true,"args":[{"nodeId":0,"type":32},{"nodeId":1,"type":32}],"origin":["builtin:d"]}],[6,{"tag":"value","id":6}],[5,{"tag":"vdef","id":5,"cds":[{"id":15,"when":true}],"source":[6]}],[7,{"tag":"fcall","id":7,"name":"<-","onlyBuiltin":true,"cds":[{"id":15,"when":true}],"args":[{"nodeId":5,"type":32},{"nodeId":6,"type":32}],"origin":["builtin:assign"]}],[8,{"tag":"fcall","id":8,"name":"{","onlyBuiltin":true,"cds":[{"id":15,"when":true}],"args":[{"nodeId":7,"type":32}],"origin":["builtin:el"]}],[12,{"tag":"value","id":12}],[11,{"tag":"vdef","id":11,"cds":[{"id":15,"when":false}],"source":[12]}],[13,{"tag":"fcall","id":13,"name":"<-","onlyBuiltin":true,"cds":[{"id":15,"when":false}],"args":[{"nodeId":11,"type":32},{"nodeId":12,"type":32}],"origin":["builtin:assign"]}],[14,{"tag":"fcall","id":14,"name":"{","onlyBuiltin":true,"cds":[{"id":15,"when":false}],"args":[{"nodeId":13,"type":32}],"origin":["builtin:el"]}],[15,{"tag":"fcall","id":15,"name":"if","onlyBuiltin":true,"args":[{"nodeId":2,"type":32},{"nodeId":8,"type":32},{"nodeId":14,"type":32}],"origin":["builtin:ite"]}],[16,{"tag":"vdef","id":16,"source":[19]}],[17,{"tag":"value","id":17}],[18,{"tag":"use","id":18}],[19,{"tag":"fcall","id":19,"name":":","onlyBuiltin":true,"args":[{"nodeId":17,"type":32},{"nodeId":18,"type":32}],"origin":["builtin:d"]}],[23,{"tag":"use","id":23,"cds":[{"id":31,"when":true}]}],[25,{"tag":"fcall","id":25,"name":"print","onlyBuiltin":true,"cds":[{"id":31,"when":true}],"args":[{"nodeId":23,"type":32}],"origin":["builtin:d"]}],[27,{"tag":"use","id":27,"cds":[{"id":31,"when":true}]}],[29,{"tag":"fcall","id":29,"name":"print","onlyBuiltin":true,"cds":[{"id":31,"when":true}],"args":[{"nodeId":27,"type":32}],"origin":["builtin:d"]}],[30,{"tag":"fcall","id":30,"name":"{","onlyBuiltin":true,"cds":[{"id":31,"when":true}],"args":[{"nodeId":25,"type":32},{"nodeId":29,"type":32}],"origin":["builtin:el"]}],[31,{"tag":"fcall","id":31,"name":"for","onlyBuiltin":true,"args":[{"nodeId":16,"type":32},{"nodeId":19,"type":32},{"nodeId":30,"type":32}],"origin":["builtin:fl"]}]],"edgeInformation":[[2,[[0,{"types":65}],[1,{"types":65}],[6,{"types":8192,"cd":{"id":15,"when":true}}],[12,{"types":8192,"cd":{"id":15,"when":false}}],["built-in:>",{"types":5}]]],[0,[[1,{"types":4096}]]],[1,[[2,{"types":4096}]]],[7,[[6,{"types":65}],[5,{"types":72}],["built-in:<-",{"types":5}],[8,{"types":4096}]]],[6,[[5,{"types":4096}]]],[5,[[7,{"types":4098}],[6,{"types":2}]]],[8,[[7,{"types":72}],["built-in:{",{"types":5}],[15,{"types":4096}]]],[15,[[8,{"types":72}],[14,{"types":72}],[2,{"types":65}],["built-in:if",{"types":5}],[17,{"types":4096}]]],[13,[[12,{"types":65}],[11,{"types":72}],["built-in:<-",{"types":5}],[14,{"types":4096}]]],[12,[[11,{"types":4096}]]],[11,[[13,{"types":4098}],[12,{"types":2}]]],[14,[[13,{"types":72}],["built-in:{",{"types":5}],[15,{"types":4096}]]],[19,[[17,{"types":65}],[18,{"types":65}],[16,{"types":4096}],["built-in::",{"types":5}]]],[18,[[5,{"types":1}],[11,{"types":1}],[19,{"types":4096}]]],[17,[[18,{"types":4096}]]],[25,[[23,{"types":73}],["built-in:print",{"types":5}],[27,{"types":4096}]]],[23,[[5,{"types":1}],[11,{"types":1}],[25,{"types":4096}]]],[29,[[27,{"types":73}],["built-in:print",{"types":5}],[30,{"types":4096}]]],[27,[[16,{"types":1}],[29,{"types":4096}]]],[30,[[25,{"types":64}],[29,{"types":72}],["built-in:{",{"types":5}],[16,{"types":4096}]]],[16,[[19,{"types":2}],[31,{"types":8194,"cd":{"id":31,"when":false}}],[23,{"types":8192,"cd":{"id":31,"when":true}}]]],[31,[[16,{"types":64}],[19,{"types":65}],[30,{"types":320}],["built-in:for",{"types":5}]]]],"_unknownSideEffects":[],"_ambientAccess":[[15,{"reads":["#options","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}],[25,{"reads":["#option:digits","#option:width","#option:max.print","#option:digits.secs","#option:useFancyQuotes","#option:scipen","#option:OutDec","#option:*","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}],[29,{"reads":["#options","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}]]},"entryPoint":15,"cfgEntry":0,"exitPoints":[{"type":0,"nodeId":31}],"hooks":[],".meta":{}}}}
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
{"type":"response-file-analysis","format":"compact","id":"1","cfg":"ᯡ࡙䂼ࢀܠ墠⹰ₛ⨢灓䤦栱䀭&℡ᤨ೨‶™堥樲Wؠ㰤䠧〬檧ᅎŢ尵礻ᬅᜲ╌⋈夥峴獊嗳䧊彬⢳ʰfጡ䊐Ōlဢ䲙獑җ㘱瞠傱▊祵ᄨ咸䕍ᖳ䮦嗵㢔ᤉ㛎άᜀג䀢㰠ተ噧0䨫րٔᓺ僪ö⅞ᐭ䬱怫熆㢀⃒*呋བ༲⻱拐挗笧䉬ᙇؠᗢϧ玑ᥙℋ⹌ṧܴ眱䋴  ","results":"ᯡࠣ䄬Ԁ朥ᢠ⹰ڀ■㚑䤦檲ⲐŒ≎ĸó⻀ᬵǸ吠拀ຨ㠠禥Ꮚᐰᨀ㢦瀠‣怫₱⧠ᝪ劭᫺⨡䲂ƴŔƄ¤ȄȠ峀˙憮牲凃㮓✾㸢䉧溔㤦⫋㗈L⨠ጳ౬怪ဣࠠ吡稠䄽ຠበเβ嫹籡㉮唦㴵᱀૦ᗨˈ඲â፼仂⃎晀吮㥳䰚呕睎⽟аⱊᔁ甥⏈兕ਦᬧ䲛敔Ⲱͳ敫玱畖Դ㎿Ⲏ㔊瀍吮❔ٕ垤柺㹃㻲䒦椾†犍倅㦩嬻䛈声←厯⩔ⵖ䏁᭸崹䰸㥍憅䱩玭፿ᯄ偬ₔଠH₶\"晠ȉᘠ᛬φᥒ⚢䔨<䵈⨱䠠眠௱䇰壁ᴱᓆ⦆\"⍀ĈEࠠؖ⡠㦝ᜤ塀⑈ঃ∉㐠ހι႔㋙⫀䁦䀾攧厤㐠傦⁠ࠬঅ橠䬠ਆ˚‥㒵˺Kᰠْ篍ኖޥţ孷國稣㈢嬳ැᠺஊ᫬㑇呬䝉䱑ԣ䂭ӯ怌ص⍑崥穬〱ᆥ孃੾㵼↢㕈⛈慉᱊㝸暔徝ဢ᫺ᢖ珝瀆砷ڦ噧秫૒侩涾ษ喱层㣲䋻庴ۡ䂀નᓺ盈⹕∬≅㚠᫴㷡喈⤱΃䂈ෙ၈䈢䍌٣➃⍃枋ⲋ࠾ҠÃⶠ匠᜺椦ⓩヶ⻩㤾⿩Ա♈╉⭊ᔵ▉䂱済㭎濋᝞慳桁濚ཤȠ⠳撉伫斘潛抈ᾆῳί戙㼿栛⡠᥹ഴ樧䃠攥ഹԣ㢤Ლ္ኧட欺だ泫ザ⛪㦎⯪ց⩋䕩⍋故╥厚殰氹朣唋⇛攀ᜉൗᒠ播棩ゎଇ崕ᢢ庛Ȣᵈ༘䡴䌢㊙ᒣ⋫ⶊ洠攠⦛♢摝淠འ恵悾ẙ嵫涚澛招呱ᶈ彗標灉ሧⵢఄᠻ⪥Ⴃᄤ㤃ᲆ焓ၥⴂᮅ䢧ᇆᄝᘥ杠朠〹ऺ⣊ߋ䜮ჹᭈ˹宋❥᝾殡㹣䧁ܺᙛ卍奘杙惛梾枠ນ仚㝿ᯘ໖ᠻདྷ實⬞፵ԇ宑坦幄嫞曶ႍ୆粺佔ڰ˄悹嗇ჾ坔メ喧ۓᾦⳂᎆ䤛ᅤ㌊ᩚ䁣僧ຨ⣒壂廦㤎‖偠㡄὚㑑䔆奅惟渱懴墠ᇅᤧ⃯ሣ惹叆㈔ᢆユ➭炫ᡧⲲជ䣧ᶋᲬ渷✯ቻ弁㨣級⠵㳻∴碝㢍⋭䶉护屡ኴ劻勊ᖴ㳼头䂍䡷૒ဍ纪囯⪮㈬ᚎ㸮秶忭ဤ㧷؎寅儞咆熼ᾮ嘑屮㘉噶㒫㢮ᜅ嫖ⴿ湷㵆充揉㠘叙㺾ᖳᘠ䚢㛌⚲㗍॑㇥ጸ敍ൂ耛䧘湩⤶糎䛢㻎⛲㤆⯶㽽ၦ๬㕍⏊匣ⲉ䶍ṯࠪ℠倮柫㴻ҋ彛⟩ഥ✠倯ᕺ⎘攭䪺枈წ䠚䃃℡᧲孹坢Ⴭᓺ浇稞ɕ罆㘮䀺瓠ᛉ㚦恳ἠ洸נ᠓画␞ῄⓚ梡ˡװԨ嶢䭺#㬨ᶡ⹥մ步Ⲅᚡ↨楕Ӹ䀶ư勴惨懐⠧቉䨡㾰ᔈૃᠰ尐䬓䶉懐䰩ぉ⬰䚬䊰ᤰ拆史㷅穜נဠঢ䆘ነᲺ椨㣲ኮ煨䲩䢃①崹㙜⚠篴½啁 僠ተᠯ⚖㈬ა∡㦯㶐୤㒋Ĥⱳ⃸Ⴈ䔦咜ֵ⎹ㅔβ֩僸㐦ၪㇱ潩ⲶϢ䚣Ꮌ咒䈫 ✥剺ᔵ䔇熠ᠯ㓙ඣၺ≐άൂ̰᪱檋⊡ߩ䧶䵘ạõЛ偿獃⍬塋উ崺咁᰽穓㔬㣧濉䒰䍬夋ড潎䂮ḡ↬Ȃ⺡੬䠤暪灎ᓈਢ恵ز瀢၆ᑀ⹵旊੫⒬倖㝥焹ᜠ屯夳ภC婦⬦◾ک糉㔼灷ᒆ戄格巶尵䠱㇪ށ᩸⸰ᕯե䢪〮⦢䰢䊦ᐨ䑊⌟ᛜᕣ↮掸းౘ仲哔ᕠⱈ䢈ũᘹ〲ঁ㚢⁴姐␷夅❌䮂Ɍ䠩ヅ䌝䩄ˠ怆ū窠ࡉ噌⤂ቿ扤䮈⠬䆥㳹▃ঐⷮ婪⎼璽瑪夫Ⓩ揵㍴ഺ檠ṊŒ 帧⭵൷沌ᕸ⚲㳵Ꮇ㵎哼䯋悗ⵔ⽱⹴⧉啚䬣ິ回ㆾπ䂉拠晻愰ఈ㠸扥⊳䖈牪籌嘠ⲁ㥾瑦䨪⡎槤㓴啹ᚅ⯉M⧕Ѽ啘嗸擇⮛ཱུु咀㇋㩪槥獰഼⽺ᥴĝ㽴䀷㔖啐竩焂⤬畚慴ᐤ㩠໶⭞⡎䠤嫗⫠惽⓾娼寝尝⛖Ύ皚缍۪⢭᩷⴦䌠ሸ䃙㳔⑃冪敀狪⎠म㵴䟪⠯䯇ɓ⌱ጪ䰥ଌ橱䊫ℽ嘫秖⮡ⓖᖑ᠖宱䋘⩅汼䗖䪪ⷐ䬻㈵煡ᕪ徊䋵⵴ヵ◗崺೉䩹⴯撧ᖒ位浞⻪ᾊι弚ዚܓ♶ஂຶ昺㛒ọⷻⷣ弪绌片⣴㊉మ樊་⥽㗸౮塚婗簗㆖綑瓩眊榹泝੝㵐ऺ携᭖㻲ᵂ㞞琡敔洃灕䵿去㲗爫⠷⮲ජ禉᪴ᴳୱፊ㉧ƅ將෕䠷暖岸׌ᱳ煕㗺唶ᱦᘭ⹍嵖䲎渪⻵᫖仃䭪㒆篗傝ᄗ┆䴦䘌ы涪⩘౺儚係ⁿ⸖䭇瞞皿绠ḣ䈆̰㜆傎慬疔૲ԑ䣾娹ێᠩۀ̶炟䟜縆糪щ娼㊬ᡃ⑲䖈夷ᣜᘪ碮໢⾱䕏喻檭糣ე㤹䧕䯗য㥮欚ᬾ筡⺓䇙ᮐՋ炀⚜桬眊ඩ看弍⪳揾ᶳ彇Ƒᛡ碕╺乚朌ᨊ嬕嵖璃啷妆䍦籗䴕೽疿䛛ṭ䝞䶗匇岝曆珬ᄀ῟㊇䖱ᾧგ䯇㉆ᆟߑ捏㮌ᶽ桟㎦渇奟柔Ⲇ䖜圢彎ᥝ嗮橝㪲始Ϸ叱㹚椗༊悼ⴒ俲㍾㼄斝坙歟岆㶖梠橓竷๡戤䫕⠕◕獥僊惃㝕ஏ焉ญ帻׌ᩃ䑏矌纗ᒊ睌服滣汑筌犷帞噟攼ㆻ唎澓㺼Ȋ洣䛺ఄ娇絛ం篺焕⪴簼ᮒᲑھᘔ㧳榕䜥獾嬟ฺ扞咩ỹ劈㧴泇ǚ獟㠗䮕滶琤⭩㼇廘㛲ἇ哚㦥畛䄈ᜧ㳜垅⸓䌞斥㷫ᦔ䜥㽏䔱⻯㉾嗣㽥䆺⯺緋᜞ྚ炏ⶈ濺搕⤷⾻竍瘋㬛缛⟟㆖磂㟟檨%▻㳹柹測狯㈹仳滐圗⁺緽ૡ瑃ㇹϳ了唯ᦺ痵̔哻ᴺ屦ữㆃ᯹Ᏻ癉眛%磥溢㊠䢘⟥㺰睷㴘׶䇡㏯Ⳛ૪座燽㈚ㇴ㩰燧㈛㗵廔噇Ⲉ泡᩽煭Ꮉ䡋绣㘛┤⁞⩃畡ᤚ׵䆳煽㔚籿Ậཿ㌧偎䆨炀婻⇳ᛳ啋᜚ㇹ㫛玷㬊ⱉ᛼ോਙ硗℮๷ࢋ⿰亭㟝␊෽䪯畗㝹忲溝㔟൙摆ٮ煡㿸囩⇹煏ధ㛧湘㟻ᰤϥǧ䉠喊⋢癚片ฦቚẌ呀毻廠⪙↰硧淣曲勀捛巼㼊࿀䮥勦♐熇ƥᩈ懖叿ᶤ䀺庎೟㎥ཬ縢ઐ傤濻ő坊⥚⑂亁୯൤托㹠砓㆙呙㻽౿ഛ౎㺚ई癦㙔ᛛཫᣘ㟲⼖ਕ㼐汃䄧猸䫚硄㇍࿘䞦牘∀珟᭸䷹纆珽יⷤڵ౸䣺翼㙻䃀䠠椤ƿ᜙㑥ߺ䄭ຠ稹剄☨࡛セၚ油ୠ懦㱋Ŕ㗠緻棸冑牀奧Ꮺ伄ࢨ䊦㏮ᅔഈ凤⇥儽埸竤塑䤵瘈窹㡝憕狘獄佰㇭玘擥ⳬ⇓࿓ᒦ篶湣㛈嵚橑⇥啸獙奁䦅狸嚦孤燆੏ن๝⧧࠴仇乂憗ૐ笧矾㩏ఄ䕻硉庢௤渉᫷戗砐知㽷焷堘桥Ŗ⤮珁ⷫ䁖䥪俄䫊ቅর卤䒅ᅰỸ䯴䡘牌Ṿஏⷺै兯㕄楤䡂冴䶰峇摃ốब扇奀楬䪘廥也√䢐䬘湟㸣೷༧毠⨇牟㣦ᵚ眍眴枚╞㇞䠿൅୍溅兴粅៬女眫㚦柴爍൴䶄ᇰ椵䮼妦⿲熙㟌彥ⵞ楮ಘ嬙Ձ楂乬渘嵋爏吨氘äᄿ瀼䀦䅑䤟盄䠠/⴩潤ⶼጊᤡዯₘ㋒Ꭺ⣨Ǝᑒᴹӯኲ㐑᤾㓮ቦ㎸方癕ႎ㋊Ếծ٨珧ᛮ㘮橳Ȯḥ䧨婿⌻ᆞ岗湽匯ᇹ揪䆗㊆᯹犑瞢挝ᓑ硯咈獴᩹嫨檔狕ᒉ屈⺞୘峙冗亙䊊懙ḗ䋅㳭ᅥީ㙪牕扥⏬䅳劜ዶ珨疯抢ᶙi寊㲸利é噒戱ỖҮ⊐ઠ厩曵Ɛਧ⧹ᓪ䟌ସ榹Ԗႂઓ៾ᑎ㆗猉ᰙ䗮ௌ狺ᛙᴒ璒狄履盭䦟ቷ᛹䜩⮤扯ᕑ༐䡿㈸垙橬ᙪ抹滥㕬१ᷧᏑ囫熆୫枵ᆔ㞵㉅檉ᷯ埕䍄嗩⦒㙾猄備⛏䖝䭯ᛅࠗ㩫紞ᰱᵌㅠ簿ᘠ⟯晵ࠠ੮ᬗ旚ᐓᥲ㊲堞⫫墋䍤Ս㙒恴弮啬㇫砲┘ᛙ㲲䡹猀␶⴫䎼傰咒㚓䚽ⲡᕎ㽊掋ㄎ❺ⳍ兺᝖囜㥪嶽ᣘ槱㯝刼䊳嘯䟫䖶拜ᑮⳋᨽ挔⟩㣋అ䊭ݽ⸻ᰍዋ䗵⟂佸櫥᝕⸋摱窳ᥱ╫笆㴎呾㍪垾罠☣㽪䀈㋀枽㹂䢵眫ᓄ⿼歳㋅嗹セ彳嫧孙㾋㳍䳁⣪を獺抲嘸╬✴૽⟣㓋睹擬㚐☋䌺欌㟕㮺⦼䫒㰝㩲空ᛓ喅⿬掷ᛩ㑝㍲ヰ㲱ᚻ㑊ཱུ㛕擃⛊棸⊲儒⢂摺᣽撋Ⰻ䦉磲㒉⏲婹⛽ᕲⲋ䍺᫼梠ᲊ㒥ᬗ䧭䘲䙲抿暹⦻〲暵哣㪜ᳱᛤ暀㽃⦸⣇ᛧ䁻਎猁㠋⊢拼亼畽✫ⲳ⺢ᖎ㨊廱䜶嘃㵻ί伏型⺂楽⚣㜹㱺⨾ڤ㗶ⶊ㎷⻪堑∺ૺ徒᝻ㇻᯌ盆疃㉋ⷻ䛷ࠃ⬝᫹櫟ܻ䲻Ǳ⚻敳㤊㓹࣠斞ㅲᡷᛥ垮㋪ս亻㑡⯚๳˽嗡㹝˶⻡噷・獴红ᝫ⸻᝸漚啋㿂滺⋖皛♫᷹㭤喪㚪⥿⊠㚿ₚ䧻狐㝯㒚屰༩电㻚Y۠坃⌃⣹峐໼⛊寺嚪哰慊堼瓎嗚ℛ㵵甞唚㿛瞵≟箢≃擩⤼拴廄ᱡㅆ䭸䷄㥤⑎䨦䘤絏R夬䌥≖ᤩ䩀Ό卂倰í䕠᭭㨥䧶䦅䑊䢓ૈ竤㩖ᮛ஌噄筄ᅣ䭺ᤄ綥冔导包坏啷๜嫱佅%秜幵燱糸╷㌦୾㋅埿㮃࿹㫍吲ホ濿曯皷␌Ṳ᛿瘯㫚䑛ứ睻␧䑙↦晠秒᯲サ㑐罚㷺䫴හ捊翴ổ䑗㽆տ䇸㘰潇㏴䛢๏㮝地⨍攴朻㚹庮琳⟻㯺甝琧ⶦ翁懻斐扃༁㺰亣ⱇ䳱৶㛍√墱嫎㖬箊濷朂畄淪⥞⻰盁⍇⅕䦠唠淇വ㪵睋◚㚶垇䝜箚筘䇿址睺㿻⧫䳌碛塟ᚠ圡ナㅼț亠悦叺ዹ殰扪ᣵ↡䵥⢆潛Ǳ䳟㲇橴罣瘕㭫᱖䈎๻ሒ籖ᬉ孭↍䅗⧬䲛屆矱姬甽宇㙱䄘ཱ⃛梎䳤䶲⡺罞★使㷆㝛招䲌㨷ཻ㢨嗥㶚棒撬Ⲝ欶䥳沿䵪㾶ᝑ䇠ⱔ笆氶ֶ伩㡊僔槶仢綒ࣛ槄⹺┷㋚稙⿰殊䱗庠䞳㼷䇾嘈ᩌ煚⃴ᗓᗌ憶᧱嬕囒痔㯿娘丼擂ݷ昔吪暶坜ᘌᓢ睆䛑槞佗ⅷ㑓ț⺦氇戳囕⳦捷廜儍ⱆ焻揳抨ⶪ掫⧔䶧㖰槺ᑙ㘞䳋⏻棝䷝乚抇仗䘖ల溆䓐妾ජを‬Ø皠㚊燘ך⸚熝ᅕ亶⺓ⶶ礳暣䰰◪忺㨗⿪‶㻞ᗨ㔄烶ߛⷩ⸴痗做⨗七䝗∴䈜瀖㺇㇗嶲治Ⳗ揼槪氺登濕夏沺Ⱬ曞䛓泖笖淗㖱乊綶䓷皶൬珲㍟涳瓴汚瓹㼔ᑽ㟶槾妠涢穇睛ਈឦ掖◲㨒䖼潒䗕㻬Ჾ摶嗚㗿涥⇊佑丐Ẽ⏖䫛䶩Ⓚ潻杝猊Ὂ❋繻喪湻⋋䧛⎱᷶登嵞㓧佩⚦沛૾╡疗㻲⛘ἂ窆Ήᨄᱷ⢖ⓒ᫒⹧⨲Ꮠ会㔻╚∋㼙湒灗碑壢ᰴ⮶䗹෍澱林❲緦㓶溯翛㪹皢浖⤁㶲䱡涛ᣝЎ瓊或緸ḇ溊笛◒䷀庞汯⸱᏿ᵩ擶௰淅畖搯⻺௙⸪⎮冞吆๬歮࢓叄Ყ㊮Ỗ䏡⳱端瓛㏼ΐ⦖㗴珮ⶍ家䝛昏瘶羮ᢓ珼垄穮ఈ控垥㫶⽚㾖湡朗ὗ㸏以竇窐䰂温撚⃝䮫㔈㴷ᦞ᯴忱睏啿䯤⸵疚㋟᮸ⶵ浯壟眊崧㤛疕犰✮璷⏖糓ᴤ毶ʚ೴᣹祂ᶕ娜⫀㯏㟜珞廙玗䥑琁弎煎ⶒ㯤洅礖妞⸆濆煯៞௻廉縂岗窢浞檯⎝䫽嶻⪒硕縙皃洿夑䞹ḅ柇䂕ጊ്涮ੱூ㹬⯖㣙㳷ⷝ珯柰ߪ㸙㠾涚ߴ䘁毎俳毾㒱礇ݺ䧭屳憺䄘ఔ㿻⠖⦝䯹張盷沔尒佥缗㷱寞ὃ箎唜ֺ㵣⺿榔㯦㼩禾笐И⹖欏ᴗ᯷咵祮䌾㞪嵚柊㖝璡況懼徔㏱湭㊶怾䏍㵫沬℟ÛΎ戾熸堈㼕漢ᇟߒᱲ㹏ᬙ㏦䱭斾厐㠆㴻氯礚⯓㴕狆㲖េ枷栶ᘚ㮣应憮㘑緊粄噯㕲皻峉獖埑䶰絝獯䌗淗ⵃ皻れ侮绮笯绗៮徇枆⯜⟂᳙慆ΐ䌍湏砻Ě侼൫㊎ƙ㾹彑戧䜐寪摝澞㑶寋㼑懏㜞㿌඗羏僸㯅㋧㯛恟⟜䐓㏮➀希Ꮷ䱎厙稌宲嚢筝束∼గᏣ歸籃嘃ਗ਼ᤊᐅᷗ仺秽䇕̍䳖濸᭼痪焰䘾̘嘈ᮩ缈ޟ楏ᖼ䴖㑰㾊㶍呶䩶羘⠀⟘绳筊榏ᕭ‐緫朴㲖炗䎡➙㧯喣Ἒ穩戏Ⲣ弖刼┫ⷎ皠㮾ܚ稈➢ƴҜ⇇ᕼ⠭嗭ò紺癿姎㇙䍃ឦ㺀祤惏౬稖⯯㕵㷃む㑡㮘〇宦䋗ᨗ潀䄜瘕㇡彀綥ᅻ丞㳸䀆濙䈖稟泯ྜྷ帮N畳峠૊倮ᾚ吷矃缗㥗樻ሣ㐑㫾㽱㵯眮壮桐Ҋవ⑕ᅠݲፐ扖㒵劖䧄ㄱ䭤଻撀᥇⒈ፈ橒᫨ⵁ䶳⍍ঠᗱ嘤䃀∤ㅁ䙤ᆸ䫒፨橗瑒捍䧝Ǒ径笻籠焩摎ᡜ伃ᷨ欪㲵ቿൾ⏠㪶Ȥ㰾侶ౄ߄➀䄼ฯ⻩惚̱疐ⴞ☧∺悟伌ќ攠䐝瘕䁋⃞λ熫屁君小绒⻞܀浀絜ᦓ㯡ᄌ岾૫ȡማ攅柜Ŝ禴愋⪴戕モώ᷾爦叶୛翆徲⋶ڏ港৸儑џὂ┯玓䄾ጛ␂᮪㻬Ҡ᥆㘝伨䫿悸̣牤⽞᜚纇碄⇦椩愨䱢)ჺ嬶̟㜳廖௛娊Ὶ䄨䘤ᇨ枌⢮盼ί尦呈㌡报⛭冾愲秲᫓㬝涔ቖ惒ηㄭ咱䜤㿍㢕ᄺ竲᫟㾝ಫあ₷䊑焫币ዚ㸼࿗憢ۗ揨甌䦓㻮椅斂വ䟡Ⲛ䀸傘Ʋ䙠ᴈ䳃娬≚箞ʒࡐ⽁吤਻㢖ᅋ笂ᖧ㹃䜬柫㾂⎓獔㌁୧ဃ㡩䆬܊Ꮛអ䲬㩅䤛緅㜿䥮祦㤊宸ⅢѤᰈ氍粩毰⤇㴠ർ乡僥䔳Ǚ湉ٽ暰縝炭䙎⤘掱ๆ勎ỻ㔉྾乖礟仈植提Ӳ㮝䋤ీゲ戦猴⒄ḥ䝖ᵠ祃ؕᇭ⼪ᱤ௘⋑槙笳㫓ᇦ嫒ᇀ䟢䶭桄併ⴿ㍌ⷡ‚䟨粉癡䑚ᄐ儃ᐑ๛潑扙炼㮡㣥⠋᲌๩䜖抸櫂榪㗣墫υ玽噾㚊༳保䆥䜱斐䦂嚩⹆磻⊡૟䴎灧㬷災ㇰ❮ᬤ杂㼫㙇梣䎟瓌₞䁅ሳⲑ噼◢泀倽动⧥礖⊇໨ㅱ↛ጴりㇿ䚭䯣⤍⚔湜本抧古㾑ᬦឌ㑩ᅇ䖲ῷ╃䘒ᵦ䤒拨䰼⊩⡧´揘ܕ䟛⧀尃ྐ࡝羆ᎎဘ㻆罧䢾㚰內堮ᩈ債憮⑜Ӊ⌁ூ㘑兄ᔷᲊሐ㣊ᡫ↲䰒䑷䤚≐俴⬩䶹ി䱾৺➺Ꮻᄲٮ婈擬拼䰌♺欛犸ት䥰᫠ᐰ劵婪牌伹Ꮌ䳩倱ፇ岻沐允䞙ឍ㣃ⴔ䙖ࣷ䍇ࢌ㺩᠘؎ኒƲ╎ᦨ娔䔩緻⢼≴䫬⵩䍤㒺䪙战␿溘玢䎒㥎ᔓᏫፒ㶩ⶫἻᒐ⤬⚲ᵴ堃六ᅀࣷጺ䷇䐱ល斏࢕ी◽ᅈ椂ũ畈ᓗ⎌侘兑ק儷⮸弉䚍᎝ᖢ㦯⥔䃥匼烘₩拥⎎媍⦠旾ዴ緳㠔灜筷≭烊㊪揅ᢽ瑦榈╤ᯔ悂Ṯ噋㔒喧ບ㿩⣥吴ቡ楂┽ᢠ僳㤬⅊┄ኄ䢺∲ԙ缃᫖爎ߥᚿこ⢰ṅᓃ拲侜㾞墘⤴⿅爍䛑ቬ澜䣬硆䓫᏾䥗己悥⪽䚗ᇘ擫᧿Œ䵩嵞磨ⶪ䮶㲹繆刹ʘ۝❹ᢔ䃳ॶ絙⣃瑹䭚‹㲆฿暄㊢摍᱌勳楪ᙓᒸ㐈஦◹庇ᆸ䙵ु柩橴煭㓩孃䬳匂獚⻉⮸᪶檕榤ヨᙬ垲಩祃᳅˅晾三ಧ椃๬༚ԝᤴ咜㥭⹐杌͕ຮ噚䕇缍᪍ᛓ⟇⽔塒廨䍙㔑㍶䳔㭉ቆᎳᶠㇻ✙ᷤ樍筪乚泌䋑䬔㍹䄇㖼乶㦚旇ᨨ栲懨⭑瓡ⓠ䵖∩䅆ⶶ⩧楁⟳ᘴ勂梯᝙㣏粂䩹䡙㵧㌰ᚈᧇډᲘ棓➭楒ⲷ̇䧼⏡䞙戶広帱杋ᔟᰣ娯灃礕嶤ਦ䂙㽥㬾ຈ严☻ᖔ崔㧨䙅瓪㏲୦〥ಇ㷄㺜অ摛ᔴ斓㉩໠Ų䍛ȱ勁ᄺ㨾ᆫ⒲ᢔ䖢㬰紪ሥ僥෺हہ⦧䥦ऴሣи䱐拨挩ⲥ⍎䌰́⚁斥崯᡽䙌ļ䙂偨笴磽ㄓ䣼㋸☄潣粎瑀♼攊ᲄ怄滭涣洖玐伖㨙ᵅ戁㲛礩柣ᑜ䇒⊬⽅ೂᐠ⸬㣙஘Ჳ䙧祜昞ᩜ瞜䓪ŗⳲ㍷䴊┥滇⌽♤礧旳ᯀ巓⟫惂岲Ꮍ件㕩圇ゴᚁ䖽攛ᔬ忓準ᅂ紓劆乊⠙䴄Ը噷ƥ旋⼠䠪ⶮ燶㲫௏䧶ℹ㵸垴禲ڧဲ䕒䅊协㳈珱䴚ら搄⒴暈樟◎ᄩ೹ᳪ勫⋜卺瓢₱Ⓐ㶲䦛ቪ笛ᒟ㿓▮哞ዋ஭䡉∉େ੾䆃䕳柋፜䵲歌罍䓚䮀⳹⣉ж⹼䅻☙朤姲惬⫩瓖沦㈰䱼⌱翆傾妊㫗柛ᾜ坘ຐⳒವ厈૪㵾缆ⱷ䦑᧞ᒵᄂ冒ݎᣎᴋ㷒ⲡ㏑翥㱼檞╷ᓇᢢ毝ⵎ潕璧䰁ⵉ㠥㡆䮿㙨庮搰囬琄ᮯ⣋㢩䮒⪹ㅉᦷ኷᥮细䗄娪愲⭊據磔⯰仹㢙づ㙳Ɛ▱敜堢櫓ᕪ⋃ⴃ䨨ⰵ㼹玵匍ㆋ⧖ᘂ唔䅊秨ᗭʠ䍇䭉㲵秦⥿䢕ᗑវ媒丒獭䳀拮⩈௒⹆ṷ↹䥿㧈啢傢癊㠗⽇㋴㐕⺮ㄵݴ⩺⟉榪嘣ნ慫䂮⽖甞抑⣵◅崄吾㚒ᙅᗰ怺埲潍惊䬜ஂ⸹㨒Մᥴ力啚ᝬ刬宒࿯͘૎犈ฅ◵ࡵ嵳⥢ᦾ⛦儺俋癉⛘㍣⬸䩙⑕䡴橾ඐ嗉擦⺼羫䷈໓⫭牭䧵㟾⡇孹ᾳ䗁碿ᄴ瑫柮幎ያ⪡䥍⼙㋶Ŷ㢊◦ᒅ᳒涊垨䃈媭⭝⣥ヾ婆杼羺㗂䤦娘粓⇋盒瓼Ⰺ⺭ド⽵羾㶔ᅽ⟼凲䥋⧌盔ᒼ੭⩢㭕沶楾○牳❉᳼濫囏㋖欒ο埽⦅㵅▲抚疭圦Ὄ堊ወǃ嫒⫛⦑⫅⟷枲絼㔷ᕖ娚獫咋祐䫴ઇ⯹⓶秴栎福槦՛ᆊ箪ᯍ㋔媻⯫⤎㋕湷㮶տᗎ吪媚䮊⋏拔㬑⫉䲵㔶溶ྷᖗ㖯圖幦琫廊⽈㪦䪃⧃⧱䩇㕸䶎礤㙍搦瘪ᓊ䓋᪸䩀淭⨭ຄ᮹关㨑壗Ꭷ㜋ᢴ㽄Ⳡ橿䵑ⶉĄ乳掖൞ᓊ僆妻㰨穘䛶捼Ⱛ㠑媴㙶絺嗘㛱厦攊⚌՚竦籌梩⍕偗ᦾΊ痼㗥傲箺ʉ滋曃જ楑≹㌶憻஝懐垞孌耓ᦌ惎͊宱⼡ⴚ╵礱㵯㈚柦傆䓍㱫᫬泳᭺榙ㆦ峗⳺㕡⵸䟹夽ᶒり䧏䳭氞⤓♒⁴᥈妚▧啲ᅆ䨊෈泎䛯୏⩶㍍᥶ㆸ㥩പ咉廚羋犌煄㴆婮氂⪕燤ⶾ୶ⵤ㜡喆匊㚉⻋ࣂ娺楋⎞㋖㳱ⶖ浀嚩卺绺痌䧈眈⪬殳㭭㬶爌ኒ丁ᒕ彊例痌槏嚮Ꮬ⤻㑍ᇗࠇ絾喌䚃嫦庣䛉䷌ۻ᭷⡻Ⓛ઱䨶ⅵ⇪↬䅃㵣ᵄ㑒०చ⚁㰤ধ䙭ㄴዝݡ巢糩㱍ౙ㈳ඥ歱丒㬲显ᆎ搫ը儃ಫ乓Ჾ⋍౯➱㥥ᶦ呼宂ᵌ嘜埂䁊ᄊ৊໊櫯ଳ⤕榅ー㮊ⶂ囃圪䗻ᎈ哧༕ᬑ濛⊭楖ݼ浐畺哃垦侪攍櫉䛟⮾⥳⻩䢷绻᭣ᵠ疸኎熊粊滜໭宗⸳㔭巗僾ㅹථ畃屮䉻⼬⧆欬੝溑㩍剕滳捣淎癅塖䅚ᯨ绞䜗媳⫕䊍ᤗ卷榐椣᚜囈疒᪯䡫⣑䪳煻⢡䒶ჸ᎜时璩嵺珊焎ớ嚩筽涛㘵ᛗ᣾竍用᯾嘢䏚瘋篌㫦篷楇㨍凔瞱䭶縍殅嬾瓻爏叐༑厡淜ⷭ゗⟾⮄ᷘ䭣僞䙪䰈Ῐ囇㮱樻⨑⯷⿵䶮緑斛努䉛礍ᷟ囈欀⧑㿽燶寳綀☄癧奮䖛帍瓄ۚ㰒汯㲉⚖㔿╧播曡嬆簺吊㋦㻛⩰櫋ℕ㴕櫰⽰ⵠ഍ᨶ礒絨᫇看寋淛⟽䐕㓺ཱི淂咧劶墚ガ悓眗㮐ᶙ㟝䚄㹷突⅏瞈妀嫻月淚敌笇槯⧵䀗璿ށ浟ᒚ匪朦怺䟇ǌ㭿爚徣岖恛瞐䌲ຨ㭆䠧⟕Ꮚ↨窄ἠ糭帬狰儛ඇ断ᑕद␏曜䈇ᭈ᰾㪣勔㿹㞌緿瓻嬜浺ƍゐǂ篯潐納Ἤ⋶嚊䵗㟸㲁控丌ፋଇ㯤᱓➉焗❽焅䐛᛿叾縦ဌႉ绁啴Ჹ㕝㎖Ï兽Ϩ㔍忁廻ؾ⿝ْ͖ᩡⓃ㰛㉗⣢ᔭ෾娰敪ȸ㢈↩䘣淥࡝絔噚䄉۟喘㲺书䁊籌⒠䝓⡯㗃扺▃⹨緟㥙幒䮻儽ᯁۺݟ櫗ㅃ稖添ݰ挠ಣ廡晦☏懖∋܆᷐憃䊬埼絳䎦㓘㰾宧यῚ冯嬖Ẹ箝妯摔棫滫圤㾙㭧䳌璑爛Ეᶘ潣ᢖ៹礆සຸ㰡曧ᰊ⊐۟ߑ歳☣⊯ᙟāᶅ๲㋩䮛嬸悗㇮簖ᮋ㉎㰗๗䮀斣瑼㱞䓵痨ᛂ䇵窮཯⹃䴔⫷嶃Έ㗟ዡ涛椸劃䇟䛢栤窽倶縵嚑⌼亴ざ樛媺咓憺䜱Ỡ练㩮ᩗ箚ጠ皂ビ㙆炈㲆䈜✵ữ㥳崖啚䤚叿ඬ㬁啇☊緟䨞㶗澸硕澕ᙗ஝㵂ള凴䕧䎊⚖犦᯺⣇⌽⬯⧷ྃ叇ཚ㘽⡦፵恌㼜̫澔癃➯扟℟⏤䰸ㆦ懇撽拌槃㍣ᷴ爣侔ᥕ歨掑䴿外抆戹䊒ࣘ❍ᡤ瞳ᩮࣸ㤏淔睔㉉䨳䨉ᢗয⛓猟㰪嫮翸ᣣ㎎ᒊ㳹妧媺炊洟⩱᪠毓⾬⬿ഓ䌣伦㲉筳挿₎犾❠炼矣⧮ⳳ᳾㎯琶㌿ᄚЁნ儁්ഇ㪥溕桽楂巨怫塒ଫ猎墭禑㨳璷㽦榔䱬㇉䙢ᑁ㩂疭⬌䣚⋠䣕棸ⷦ嶔㲉増䛻ؘ沎指樻⟝㚬篔ᬔ督Ὤٜ感厢എ㚚祦䎽埢憻♸椌櫝ၬ捔攏㌰䱪攩䔊⼍߂榽䛍Ἴ枫摭浗䃣厦׮㫬毆吸嚝绊昵ᵼ玊‗幒⓶琕㛟吹捪ቸ䢀稝狉氂歺栯㭞䦱协㛊哾丆繍ᦁ᪡ዏ溜朕揬䮾紒䬣痆ᑹ䕍▾獍䖤勚Ṻ䭣၈ॖ峾䯩မ嫒婧Ƽ檗燶栞Ὸ猍ⰷ牗㄀䮀䷠㤅盥欸㹅昑殪宛㵍̄㋙⽢瘝ᕈ㧦䵊橿岉㧪杝᧲瞆㞯招湱䎙⾶㯙筆ո妋匌柌嫀㠳森ᥓ欓ጥⶩ㚡䅶Ḿ䦌㧇朄巄瘓缭兟猒䎡ⴞㄩᤦᩍ岊ም汔塔㚫棏棘┃க于㾾䂇䙹▐㦰柲嬒簍嗏楐⤎⭝䱕写摆垾䊁痩ض夏⦋ⳮ浒笝厞ⲭဵ檶஽疊䖨噮ຘ慃壍቗獷⯣࿹㓹笷絸濍姞⟊崺珍㏬㰅笈䭟Ⲍ㉵玷數禒嗇埣᧰び痌⇙嬋ᥡ⸓刵半溾㖓◶噾ᩦ揋ᒏ䅶䜟晐泀㋹痪㣺㶓ᘖ媌ᡆ河慍绖ዹ⯸沑㛾䕷䓏㚇昏ҥᡀ敫⹗⇑䜘⮘䳎㏭溷䣹嗁ᘞ⪤幪濋挕勓唎ᮒಾ㜕䓶὿ẏ妦竈毼盻秏㥓ደ᭔敹㇍䵶縋喚Ⓡ㉹廘橳䢬敛冗⌶瞉㲍筶䒸溙䗤嚎孰摻斏䧞ᜒ殳乥嵜取発ஊ㗅㜪寳ㅻ㐗滟㴚㏲ེ㰭漷ǻ㇄燯曞⯶汋嗗⣙僩歡墺ᾊ䶦䰻窕᷶ᛍ峦曻ㆎồ仫玙渐ぅ珗棻䮋᷇ᚺ楎篻߮緔⯝宠仂㓅捗畹曛㘇攼沮羋椌㑛໴⯽涉ᒽ纷疾嶈㷻埍嵪沛㮌◗䜝䥙⻯㑽紗卽᎜帓♧ᠦ粍⫌ᷛ猘⤿䳔㘙榣ㅩ⟖෣㜓࡮瞞⁯篒䤀篑伯ㆽ噖夽泆䷷砕Გ㮓俍巐䳻Ꮓ滞哝籇ÿ⾛Ѐཕ墆翝⚍䏟廣䵅䳼㹞琮۾⺎Ϥ㙭将泻咎৑棨箯溰繝嶗牽Έহ㜻ᬞ擛֏恼ሟ歞湍㥣䔗㤽䫞不眈㷾戭䛎໙朑氒䷱㛵䈯ᆾ嗇岡㠘㧤灧㯬۝挈䝋ⵯ㶵䴗׺淺⏰媆宱犭ᡷ䢘ǵ޻浭嗍洇ჸㄌ⧿晹流㫄L㧳ᄷᵲᤓ形咔卵璲ז䊥氱㊁欰ᐏ̎ƨ⻚਷挫┄⺶䢶橷ⱥȣポ刡攊界ឥ岪欪ᆀ䗏ౠȑ岫㚍湛凬ܼᴁ፹屷糿৛喷㟳嬽㑻社ەᕨᬮờ㼝玮昐嵄☃ⶄ㹠礝瘗㲙狪䟯⹬瘭栮᭺椐囶盰㾎渻Ậᇓ樉宆—硍䮮ݙ݉㷬ྜྷ⽹皻犵⍐絧筷ớ㽓䀳⓽䶙㷴晵嫆浻ฌ獟㽸ݚ泲勭棪ⱛ᚟ⷣ侀㼉濃庾碞㈌寷᷏妽䶮匿ⴒⶡ⟅巒拧竆࢙㴑ݢẘ烃欖䩛࿰稈笜㤡熕ၽʐ欞栗溔狵凖屜➂瘄瘧壖犋㜌溙盳箃ᵉ展䎖濺㤏௄爩㼚梷欼纓ᘊ柴汜笝溆㭝ތ௦གྷ嗺熵皾刌旷ᯌ庼珣积眎⌉䰔໕ᷖ灷猔⚗䣴枂岺瑭擎⓾䬄㫮ᛣ೎犻㇕嚗㈎㭖嶌筫䫎曎椑䯁佇榅玧ͽ⿙櫲ᝲ᳂縜罏⍝够渁⸴契牧簿废ᛷ朾᳀ㅭ䘚䓏绋弊⺈㣱摛䃾᧾嘖ȁญ㫣攷汛܎ா瘸ᰎ敳搿㦘᧠䞆弲玻皗廛仄㗱⿦妹曱㦾㎜瘏欫溲絽搇䩝眕⏋嫶奍掭啿䵼෧㝐嶔粲䒎᳞徊痕✏夭男ి睘丈┡泆礍瓯拚櫱殥仓㩹繭ᘍ➖廥ា⽆繃圗惼椙㯛ᩋ㳴≛ࢯ࿖戚砕庎缫姮眏翞毕漙㤫㤗౾枑娏圲ἂ甧䮲὜拔槔⾅㦕瀇佼ᖐ䏶ᜱ倘筣榎玎㿕㯫་㯵籗ぞඑЉፑ庺籓粎ⓜ嬎眹䟯㴌惛⯽⁺Ḇཧ嶛㰓喗渉礑Ⰺຣ屰榗㋿曻編綧氡獻烗䂞刁寫矗㪭指Ṝ疙減坅淑瀿ᕎ窻激樔渽㽣耞ㇿ䓜䳯ਟ湈煣䰎䍾嬍⏟⾊媳沯㚬⤑朎堚ᶉ㢃簮峌䜏吃⼸硝湗Ŝ֒㸗ͧ云翥愎媟࡛緫῞㣎笓ཾ⿿䏲㞹Ҫ糋众忟ᜄᐖ㎸㩞煯桾䎒合ྭ忎㏛䪖淛侖ᯩɦ㶃牏䩿╳䈑侘ᴹ㚇弿࠹峏痉ᜌ紳悯╿Ɛป佸亙绅庮䥭稔痃ย罳桏䡜䌝Ё睄ᵕ缧晾Ჟ㼂篛⾶筣篏嵗彽丒松Ắ㾇䲂军Ἓ㞺⽼稨梅奟䩡橋ᴱᾰ堥瑯䁽䔔נ桪㢢慦⡎劙ⅱ➨ō幎急紫䲩ֱ䐒㠱〿⦧☹夹❛ᇤ䠴⢩๕䣕モូ㙂楥タ罚篴❴ᗴᨗ䲬滃П仟干㸹ثᚱ䨞ផ㰰缄粥冬՝䐚戡䐱竢礿䪾ᘶ䠞பᕼ䃳罟充ᆅ⋗⁔掉愋㉲竽ễ灦䍦Ԕଉ総傱䊜惹Ⓜᑖ㗱ଯ䰤䀠qᵠEɠ⋠␦M僵ᇀٮ㺀ᠣ㶮᪆⥙⑔ࢲ戀罤ⱌ㲕䄮箴政䲝䈂氆彿㪓纗孽挚䐞᠆㱀㢗剺䵌咖柒⿮礩㌏囟䔘漐吔峎産弌匛᳐ᙹ䀅繼ᅿ␗ᘔ愺怜ڋ獲ᇁ㬘ᰈ澧業罗狿⍣⸑၍忙⁛糪Ꮮᠡ㰃䩗䀂緼ⱏ㗟㮒ሆ濄坽笷䯯漙繀䏰罹 矟Ꮭ㇟ᗠ៞ᴢ瀳嵏瑛⬀堇搠ц㪢⿡ⱓ礑㲒洜榠洲弪჋糢〱䘝瑫⿒纕糿烿掟Ⱋ䱍䀕繗羏崹⸟㠀剎统䢋欯㮽孴Ǳ㜻ᛇ䶣硪炿椺屟⽾৽綘搔฀ῦ纬⼩ạ౑ᣗ㍯梷ស㱺ⱐ࠘ᘒ䪬㿡䉁㾓繻⡫箋營愊༟ᖞ㎝မ።尃㟾栽彋わ綨͛甔ǿ䁐⤞Ჴ庘甕☇号濃位庻ᶰ笠௻房䄏ₚ㵕䦙翓䬆㯶睗漜ɟ㮌痫浇墣Ͼ歠!硈姀ྼ൏徟ؐᴝ喡琒癀⿵⾡­㺷絫笋異ᙠ⓿ԡஜ吥民倵.䂓㽛悬˻筐ട棟᫰ؐ絠娤䀥Чᐿ恫ᤉ糔ڇ瓠ᯀㄟơ炈䘥倕┥࡚㴬I惓䅂愀੟⍞Ⴀ妡戣ᘦⰖ堳⿮悓罺ŭ簸Ր඗櫠㏮ۚ㦝ƣ簬мࡉ➬ྒྷ⸱㱖磨ဗ斵偟ञ〜愥῔ⴎ啯忄眱Ṿ崀Ԛ皓棅吗⤾∬ẚ倮竮䁟媶ü绉̬ҿ矠ᜰ⍀涤ⰜᘥⰨ䀋せ穕¦纥Ϳ穛疐ሟ叟➡အ带〣ိ⡎⠰№Ȓ准Կ喸῀㺀瑡䖣䘧ᘯ䊯浱ၽ栴䈏˲Ӯⅸᡠ඀仞沣砘氪䀀灉悑⃗ǅЃ¼෬॰⌀䁡⮣㔦䬕⸄ᏽஶݑẠБ壁爰ᨠ①嫦ㄣ䞘ᾓ∷䷱䛍⍬↫籨秙眸ẑ乩ф唢尚↕֎䊮灷ㄧ䅧縓磜ඨᘈ̟⫡猢䂦䠩搹塌ࢎ惧ťȮҴঀጨ㗡ឡ祁朤㢤尽㡒ˋᄐ㔌䐂ޮ↨ᑿ䨀䉡⒣督唭គ䡔恿჌䆢䉡؄໸ᾀ㑰䑁ॢ傥┭ခ⡙簢Ⴚ䅗ʺ奸燣慛彯༢䑝䌦厑戺㏤㮤瞎䇩㓃笉玿恻䀠敁䗼瞘呐与琥⡬弨䇸ʞь௠ᬐ➰翡校¤ᤨ氺џ႘ᄑ⅍紮ߘ๘ፈ㔀峁弣ધᄪ彯ే⁼彨䇺䉕֒૴Ჸ㰺⟡撢Ქ㬷␴㑀࢟ᄌ慢䎓Ѻࡈᙈ㾀憁䥢Ḧ䬫䈸瑁⢂Ⴥ⇋璛碲ట溮傀攖⑝㺦Я稿寰᡽眾䅓紿㰔࣫泰⾠欁扜冧ိઇ⑙礴䀭ų͢؏瑿ۈ⇐挘䵢☥皂ွ㿪‮ㄓ↜免ӟ矀ᎈ⤀奡Ꭲ朤⬩丵ⱅ䢍炬ł〿Ӗ຾䴘⸀币剐涥甬㸳澣ᢃᒞℿ䐛֞৸ᰘ㧠簞拣d✮ᨥᱏ悈ࢷℽᵘޮ睤ᾓ䢏⊞ǽ洤䀮弆D榯⽦廝π՞睅憗䗏ୡ⦌⌤ᐪ缄偂ふ礰䇪哓穆ஸጤ㇐檁湣欚弬搾籓碅á戙䉧Ә଼ቸ㰑ⳁἢ亥ᄯᄳⱞ硤䣧䅲⊿Ֆࡀኄㄨ滁澢ࡥԳℸѓѹ儅ᇿ䊧ݺ഼ᮈ㲐嚱▥炧✮㨳歸᳊Ⴙ⺫䉽ࡏ砍殣䙍ቶ೼宥ጒሾ直瞠ܡ䆧䌧秨ड़ᩐ㪰姦͘氙⃲婭忷梡䣲ᣰ⊌䖁䎢Ẹ㯐暁ృ⚧䠮愳籏み烗ᄠ⏅ڙยᯄ㚐湱ࡂ㌥ನ瘼硆⒓モ兂グ䝹ಢ᏷仨祱╂嬧Ჭ⤻⩝⒛䣭ᇱ␽մୂ᠄㙹ᬱ᨝Ấ悲ᨌ秿㻃ࣾṱ⋇禖痼ᴿ厨沞䞴䋚碮挏扟毂䃑幎䶃ވ⛰ᢄ⻐劁廃Ⴣફ䤴喭碎徙棃≥܁ತὴ㻰妁ᵂ㹥璮⨶橞灧⤝⇄ま䑣ఫ࿴㏈甔⻣牧യ㸱⩗ၳ䢼ᅕ⌐䔶຤—㊐糱彂玤耗؀䷩傜㽌帨ϑߎഋ怸ㅏ⻱䃂ሥ㠫ع䳹㢗䮒ㅔ琤䖬ཪ᡹䈏 㚔ᑈ樱䔋Ⅴ侶䐡䑬ᘞ祳瑉曃ͬ㣚东穁璄㐅߹侬ὖ૶ႅ䚴甇殃ᮿ㕮府畚㈑㉯坤⿁嵑㺬䎪祢盌ᨬⶰ硑ᑃƁ↮഼⁂心䣑刈控٭࿢ᶬ⏀勱怜炘ㄭ儵䑞䒆棼Ⅼ␑ޢ悈ὃ䎨缁稝ᣛܒ《᯦䢕棩䆆拤䞤࢚᥄⨈剈ᮃ╧傫嬲䙘⡾ニ℥䋆䘝ྖ᣶䖯⽡嗃絪䊯㘎੍ᷕᢹ໻䎣ӆ㒰ἴℐ楑⏢㺤劯㌶䩂χ渵ŀ䔅ലប㽈旑ୃ囥䲮ⰱ乐ࢍ罌ᆈ揊䝛೦ᇄエ䜁ย弘䎯⸍癙䲗傠繘嵉䑥ଋ揔㖨柑䅝↥␨┲湌⏒⢻廡浛䓀लᧀㅘ吱戃⧤照✸䙇墑É焮揞䒃บၤ⇈啑依甤ᜪ笳≃㲃杯⋼㳖䟂埾ᄠ㜇㵑㝌榻䎯زਜ਼ឨ潫凑拙䚅ಮ什㿘帑䈃执Ꭾᤴ繎⠫磗優⏶ݯಖ᭜㗨䆑怃罥᪪̲橀㲇⃨⠥⌦䗇ାẸ⒘嘸境僧᪵嬽㿸ࢅ⢹煎␓䛛௔Ṱ⯨䤱䫣摧㔑⼷婞⚹㢾٣粠Ѡ䠮ᷔ⚸䈑澜俹䎭⮄䅒ᱽࢼ庢⋎䛁懚឴㼤庡㢃剦倒樱ṗ塷棼煟␟۰䢱ὢ㒨繑囃矤塬㼶慙籧ӫফ炘╻ఁᮂ⭀綩ᕂ秥咫ࢱ牖㒄䓜㇠戩䛷ⅎዔ➠磮圂寤Э⢴幏࢔ӱŧ㸏㫥඿抜㧘伱㒳ⴤ崒弽ో㗆ԌȬ䏏ч௡ᒼ⋤漩ᅐ⑆琷㴰ᑌኘ梨䥎拑䞨䨢Ṹ㧈報懨晆ᩯ嘵慅剿䔆䦰儢➬䨺ሲ⁤皑Ǣ嵆ᱫ唼煖࢑ࣘ䦬ጊХྔᵤ䀟ఖ㩂慤毷漃⹍掯笸冲Ⱞ䙀䪆ᢴ㸠犩┝嫸吒܏๜҇䓄⣌᎐ݸ䦜ᩢ⤸䖡䖲啤䑬䒻楚ኅ㦍ሒ䋼⟤䤑ჲ∘䄩缳ღ♪ҷ橊摼ᓻሓጞ⚔䪖ᵢ⩄䳱偳ㅆ٩䢴ᕰɽᢿ㹄扪╅๜ᗧ北␩ӝ㗧⊯撹㥑屠潳熄同㡲乍檴㋄獖ἂ垤灩帶祇ਧ擮⇽⏞◔䭁Ꮟ䇨傩䨳Ä穨⼷繗ઋ䔉ी搙◪еኸⰄ簱ἲ犠晪Ⴐ䙇牻磥ᄴዟ䗯ਞᜌ㶄瞱ࡲ孄儯主叨ᑫຝ৞抮♌㓖椴⍤䰩䐃婅⹭梳㥌籽撫爌剛䚒䷶挒㢄科啣幆㹪ⰲ⩕籹⤂Ĳ危䕪䢺὜㪈挑ᢲૄᚩ瀊ുᢌᓉ䨌Ꭵ⒊䤘Ც❔湩埃⋆繯઱䕊䊈䔀⥘剷৭࿥ᣔ㣘兑㘂⁆湨䂂ᗱ檈᎖溻䍽✶䷭抷帤渾瓜ᇤᄓ´㣪䢀㓵縷䋒䜻ࡳ檌㘄瑉⼳姆ᅮ㴰䕍ઘ唟䧢ጳⒺ䰉᩸ⵔ箩☲䑆啪甾啓䉱ԍ⦺厕⚶俵ሔ⎔䊉溲䧆஫᪵ᅝᩰག⧛Ꮨڲ䰗潽喸䞉矌疘嵭劻♝窟㓋Ḩዝ▀㈖ᤸ⎴威秭䇆巡ಳՉ劒瓼楇剫◹ញᨔヴ䎩瀂乆䵭溰᥁䉰攘ᦹ压Ձ䶹ኦ㉔䩉渳ׇჭ皿慆穥㔉⤯勶┱ཕᣊ⅄怬⒲੄剩ᴺ⥏䑺烬䨟掤Ԅ䡄ឲ➐煁䙲〧ᥪ纾╍岅磩ḳ北孴䤻Ϭ☏㭚憔ˤᨷ䔊噗矋ⅴࠠ綵䓔䆶Ṏ嵠乮↤૧硳䯁ᙚ扉䳬ᚓъ㭌ȇ槎䝸䃞ⲝ൛ؖ㔆⋣ቘ彆∌涎ұ俚ᙦ⢤歩瑒拇涬䪴㕋ક㒴槛扶筺丣ᰢ㾄緉痂捸᢫⢵Ň媈䲨纆Ᵽߞ䲆ᄦ⎘愾㪍敄ᓩ䆵ۮڐᐤᦫ劢暊䤫ἑ᷄硹磳ᆅ⭭䪶恁媐ⶉ综㍟✐ඳẲ⁬啉瓒㓅乫劾ፀ剾焐ᨄ䉧╧༽ᙶ㡇ᔉ䤈緦糯㔅⭝犘㓁⧈㎙ݾ䥀ᣦ⮔渹ᷲ奆崬儺͏痂䓐䩉㋳㤩仩ᦶ㡘粩㇓ệ纓梹͟寁䒮ㅽ捏䨙䮬ံ⢘匉牓㹅獪䚷商᪕缯焱㏐机䯻ሪ㫘䀩ᶲτ㴩熵㗯䙹椞姛㰮柈䰣ᧂ㏌巹䥓ݧ␩窶浕䱫洋爇䊨⭞⛡ᓖ㉿៹猲捇˭⺽൓ᱠ䒽娗受♣䣞☪␨缉尳䱆囩綳❟癵ೄ⥿Й旬䯇ᖸㆼ䫩ᨲ碆㲭挿ⵃ䚁皗⧤揷䛖䰍滺㋘燩吼۪Ƶ≛ߖ崜妳㌪杭䵜ᔉ䜘䟹寂崄իⶶ啒䚆泀㨄፟䖣䪫᫶◤䄹୲䒆⫬厺ᥑ璍Ⲥ⧟㋕⓱丗ᦚ㑌妉䄲䶄ᷩ㖼䵎⪍㓜⦤㈩➗瑆᦮㑝⧹⯜组周ය䝃ᚚ᳗⥭司䒲௷᭽吤懙桓䜇৮緯⑆㪕㝙楁厵┾䶢᭮〼絙瑲墇䉯஽䕆ᙴ㳝榰刯⚊䧏ᖂ㫼洹㾓̅୪斳㝁幧Ⓠ秫ነ曌䲷ጲ㩼䲙盒㼸浬▴屉⹼睒䤹ዳ晽䰮ቆ✌挙␂禅੮ະ㝀把Ӄਈᐝኸ䤗ᢦ㪼矙㺒␅㌭庼歈ੳ崞䦠捽栉೟ᵶ㬜䒉㓢䌅ᅧế浰ẝⳑ⦝䐍杗䲿ᅎ㾌䴙඲㌆彩䎶⛯㊒糜㥋䌄术砖Ế⢌盆眽瓄⑗ධ筛橫ᔜ㨗ዹ䑽ൟ᧬㰓㊹ሔ㳇䧨暽⽒溑瓞禋匃┇ଠ帮⪜搥祲⼇壪䊾㝅⩽˺秗琛栟丘᫺Ậ禉爓ᣇ䏬㺺捙穧᳋⨑玎晇侧ủ崘孉唒⤆㟫⎹坃๢䊼ؗ㌐稿䥿᧜⶜粡ራ⾄䷮ⶱ罛乭ⴏ秒⌏撁ଷḡ㗜撙嚒ç䅪灵潝呯᲻礻㌤᠛䧵᠐ㆢ䎥嘪ဴ姩ࡇⵎ㺌峪簩珬奈⡓歀㕢䕑䅓ㆇ㭬枻浖ɾ糸㦉㸓㰀⦳᫪┢戡✍恛漐偵∻ᒕ֧̎匘᜗䨟ខ㙔䐙ㄒ倄⏫傹情穧䋐ㅾઌᔕ೵ᑁ㏐䁥ᆒ⍧䑌嚸棊ⅴ崈Ա஀៥价ᮊ⸁ǩݳ⬅ᵩ猎Ῠᱱ⬫䧚ய䕗ࡐ咡㖜缹眃☵৭䆻㹏䩢瓋տ珶摐〈坱⡂揙⚫伆忯㡹杒內⋓䕕ஜᘯ倏ᠡ㊂ع窪ⰷ⹉౵Í䚋⌍䦳ఀᒞ䱷ᗑ℃ઙ䒪ᰇ቎ঽ㭝㇘䂬䕀䬓曩㊻Პ㩘娩㈪ᠫ㦭搋晍矁Ἲ੺㏚⋹䴶᥯䏁↹䐡樤䳨⺠柼晿չ㪈ⷲ㣔䗉ᛌ㻬坞䝒嫧᳨搊獏Ⱪ୯ᧂ絠ę䥖᳨⫝̸燥ஒ伵ⷩ㱶嵑嚓ʩ秡઼ᗕ䲨堇ݢ憺┒ਙ晈洲㏣Ⅶ㳍չ獷䔇佸哪㣄湥↢綆癍帋ᭁ䮥ⴊ灋㋥᝸⺘宁㑢瓅▲ሷىㆾ䃎Ẃ┌秩Ꮪ曄下ᲁ➏႞䇓䫇筑඿⹆柖ᴋ䤥㌬ᚮ亼怺⋲効秓堪ᛪ੺㝆榏̑☔୅ᑼ⸧ḑ㙲濥㝪媶५䁻绤䩸ኢת犟⟬ⴍ‚⾘居㌍⬶狭殰㽑癱糿ㆤ猴杜䱘彲➢侙卂ȵ坩κཇ熄䊢敐䭆秚೨娩◔硅ᣫ叺͏㩺ᓆ㾶˱夬刹䝖⧨叶⽂槅祒䠧௪咸䳓⢹Ჴ收ஈᒆ　吁ⶔ䢙ᥪ⺴敩屲罍憀ዃ䕝䫊ᘖ⨐導⟂硔ྫॳ婪幼瓈ㆍ狟䗘厇旟便ኅ夌屙Ὣ㲄呏摵ӝⅸ狍禕䯃⢶⤕ႉ⩬凅䷪⚷絉湸⣔ொ㽎易县ᖾ⻈儉㌒嗥ᇫ各㡋屸糛妃招┲䨽៞Ⱀ冚⿂継冓̵ᣮ㎳ⵅ憐ଛ䖒ଢ଼ᝤ⥴嬱⯰洅䜽玶୎ٰ⥙㥸㌗ۙ珷ᕦ⦼塾⹒弅⹲┵启឵嗢争狚ᖹ䩨垆ⲏᨡ⽒礵瘫渄婍䡳⋛幫猘⤢ସ嗜⠯ዥ⬔淙㈒ٴ潎ㆱ⋊ṯଊᘕ㸘坊ⷌ⤥ℼ琵淫⠶㕏䅹僓ƙ攌֭䯠善⭄ιモ兹Ӥ⠅䱉䘵㓝爺㋾敶⩏ᘉ⪒娮㢒毅㝊⸴㯬媾㋓憖䬓斝犌埖ਿᘙ⬢စ峪⹶㣋㞽拌ㅨ૥◚碠⚶⺼幹▸儥忳⽚暑⑳响ᅷೌ㦋䩖ᓖ⺬壅⾂䞅糜޶⡋咰⋖䖉挚ᕖዒ啐Ⱌ凥∼圵カ⸷姬瞰磂敱૷昅⫯║⠠待⡜囹㗊Æ盫ぺࣄ畘⊶唳ఄᜏ䲈ᙹ㣲䖅Ị喵罬羄壛㹪抨唭搗断⣼尉㟴䉥戫暷ᓊڿ䋄⦁૲嗤⩶囑⿐廥✊䡥ⷋ睴盉䁶棂沁檬嗧⯚ᚽ⸰墈㖊夵㳋䙵᫈ɶ㋋文೏╽㋾咁⹠堵ⵢ墵჋媵䋍ٹ࿰඄猄▞汆嗂⦻ᔭ㊔䥙槳獶懌⵵睓全咫單⭐杙〜嬅㲺盵䋊漇ⵌ塻㓉㕮䫎䔥厌堘⤰壡⻊糕ۋ丷㛈祵⛉䞻瓉䕫玢䝅䣎ᇉ⏏⭕ఫ㛹̬獾ೈඁ勭䕽⪬ᔌ⻢岿䖟ḵ哪櫷协䍴㫋ᥲ᫫䕈檹暍Ⲋ响㓪廵⟫拴厮硿䛛ⶅ⬗䘇⪠ᖶ䶶厵リ奕㯊㓰ọ煻旮Ţዷ喽⯾垕Ⲥ堌㡊呙填⤷߯⑲䋔㖛嬑唪Ⱉ唻俬汱㚊揾⒜礛哬ᔉ华Ꮁይ桄䰔枫ඇ擩㧴㣚⯢暇㒢㐉㍁䥰ᾉ疖㉵槒⫉殥䖁㛚窼溅ؐᯀ弰⦌甁◤㋔咋⭊娽⇪椙❫坶⏍嵾䛑㆙嬂攭䮜埳⴦妥㯺偵箊㗵⻫坳彁ᚂዥ㙜檇㫖⪣ᓅ⏚牵ᢊ䟶ᝏ╺ṟ奶⫫疻叏嗃⺮崊㑏㏵⸣匵䯶⡵峋֛竊煇ሦ埓⫷ሩ␬矮:ຘ忌㍽䇀冏嫽乒㵴圗ི塺䋂䇵愊磵俎䭺ὐ㦕狣㕱殭址殫᪣㋺䝵ⓒ侄嗫孻䇝⺍㌏瘟⩷ᗌ⮖嚥⏺禕⾊䤅䵈咿೓奠㬃甲氍ᙃ⽞奜⃺䛵ᰊ䡕濉⃽狘䪉㬁ഥ献▝Ⰺ屛弦叕㬂⻴擈䙱᭖ᖋ㫖斩Ⱆᓉ⬎囀㑺䐭㢊⟴ᇊ䭱介㚏狋畍珂朐濮妭㲂癕ン㣷₋㹲㫇ⶓ૝㕹⭢㟠漩崞㩢曩ᖋ䯤ⷊ䕵᳂捼⫖庂᫵昐毑嗰㱊䲭䣋翵擏殼⧍嵱㳰ധ੔㙠泒傳㴂墕ڒᇶ㊋广䍊䕹嫟ഩ欨╇⦘兵㤨嶵咺嵕淮板⫇䍮ᤆ喥毉嗫䷆偲㕲契俋╔ᙊ皻⻐㖝㬁嗋䯙嗴涑娍⑪窮⚻䷸䯫䟦⽗掛峭ඩ歅垯୩心㔺糅宪ྶڋ島槞፱⢿㥩᭳噬湆嵓㭊儅ᴊv䝏㥸姓斝笀◨⨵斷⢆巑㥦敉㡋ῴ჊䣿Ⳁඋ嫆无氄嚛⾪咊䐦旭ᚺ➷㺉ヱ槍䎐⛧ᕀஆ㞐汑夳⠌᭙ⲋ筴䫈Ӳແ䖟暩䷚檡㜈渌ጓΩ寭⟲㥖揮耊㇍͵嫛⧈䯵ᛅ䭠幅㆒䢅䈺◶䎭䥻䗞卻䜀൳⫴㓭⸶夽ઢ爅䵊擕妍・勘୵檬䶮ੂ㝔⠹圽㣊筥牻㽗Ⳍ狰ᩌ畴曾ⷑ卩垢濪劍⨶柭梓ブ῍狓΋笄ⵘ᫪㜸浙ၣ㭢䯵敻⡴燮䦸䗉⍱༿㖯ጝ埈浅怃⭦狵₻ἵ䕫᫷㵗厀ળᗶ媪呍⺁咋⊶䝍ʋ䥔嶉狾懞摧嚥㖙欹㝧䲚孻乤妭硺䕗喍孳ᗚ嵾۽䵱宕៕Ⲏ咓㕶䧭䔺杔䫭湼構据圌ʅక㓰ⱕ喻㍺亍濪秗禌ᛱ׀喌㫲涂毫㛎浞啻╚坍ᒺ痕⦍ྵ仔୼朚⴫ᭉ哺湹唱⟪悍栊偵䇉䅵⻃絠盏疛᪟嘨洽偳㒦眱䔺ӕ䝯㝼◜嚘ۏ䶹娾㞈潽卵㎖掍⎊囔㺌㻰㷕䭱盠丙劯梞⾦ẽ㝖暕ⷺᛕ㊍౰緟㭩䚺㔢⪿呂潁兽㰺潵ի悻ᙌስ䗉捳㬙്歮㙭Ⲧ孛⺌納ᕒ㢵哫猴˨俀壾㩫橧啈斁⚃ׄᘁ⨋咵断剳᝵וὤU⡙竒⣶ứ㶚厬ᝒੋ疫牸㙀⥣܉♬᭐痡滭唓㠶尭˺⒕窈⹿牟死໳崋ᯟ⚌氍帛≦撍笻ᚙ憉ጃ兏žᛰᵜ㭴㘫〖冻㢆瀙㿓ᥴ洎ᇷᓒ歱㢮奃嫛㙀⼃喃⮆疅Ὴᬅފൺ姐獲ጃ䵈䭌㟘潤婡⸌愪匒ᰚ䴊䞎㏎步㚧ⷑ㫽㔆⹣当⥎䌙怋晕匉ױ䯓枘䜒䶣宜瘰瀓忉⹦粍瑊璕ᎎᖾ㩗䞄༈㗍ᮀ璬沙倮㧎滞主歶庌◽╃極ິ巭叛㟅溵冖⇺䒵∽૔Ώㇶᷙ嵨ᬗ涤ୋ埖⫵季㯦䠠⏪ߴᜊ䗴὎嚁ະ䷍㬏㟜淺內☮䟽缒㛧䚎㫴⛍څ盖ᖒ樬㙀梅帞Ú瑍䩚⭕畎究緟敧盆㗐⩹嗂洪呗㩖杽壺掖⍋⫿䗔ញⴐ帉娭㙍溫屢⻜櫽⁣㾕戍⇰ߗ᎟䴛䵫㰀甁欌➧⧫⢥璺皔ግᇿ磆↚༄㷯孛㠍漋墻⪖笙呺㿗冋绿ӂ瞌ᎇൡ㭩癮潇卛⺎僕⫚傊橭犻㗇ඝ嚩䥐ᮡ㓲槝坫㦾翽晻燶ྌ姶巛例モ㗝୽㟶氅哯ぶ癭定䗷ᴎ哳⏀睯⻃嶞䌅㔐⡵偯‮兝ᱻ垗̌⛶ϖᦆ囪㶛ᱲ埓楽儏㤖亭瞚⚦㸊淿槍ހỵ㔼箉皣檕孯㫊済嫊㨗؊ų痌⾟ۑⶳ䯰㖦ㅉ執㱖仭忻㦗皏旻ᇊ瞇ົ崸笎瞣⢛咿⨎䂽㧋ܕ䮈姹柊杪滌紦劁皍滏屻㽞孝俒䘖㼋糽ⷀ஗ᛨ㷿㪅啷梓剏㡶栵㯍ԕ☎孲ᇒ妆⼏喏ᵄ㕋泥怏㬶倽⋛㳷䅏䟶糨䭱⋐ฏ㰍睯沗孟⨾牕ؚ˖琌㔷巕㽹崀㷞牫疏歝孻㞞䜍䴊ࠕஈ卺ៀ彾✂畊竮毃渭兣⸚獕㓓ຕ࡯߼᷒⾈滾縃㨴㓫櫷厥⨄盍㶛㫔欌ȋোᩩ庵榆稹睾欁嬯⯾堣ዺိ勏㓸毙ᶎື㶿䨨癀᳚強㽒埍ಋ⛵氋竰ᇀ即㼕㙷筻瞌槌吇㋆徽Ⱖ਩掉Ᏹ᷎ὭȊ඙㲳棇歿嚿〞䚝њᘕᄉ瓿㏅ì㬞Џ珷璣泿媛㰾毝௺簕⾎䡔㋙孢Ỷ浫᪁㕈᩵废㉶䥽珒∔伏䫹዁据Ⳏ㖥㯧㜵氆婷⁺弽嶛块碂ৱ⡯嶀ἡ畿㳽⃵⊳崥嫬岽䨋䌙㑧൨±Ꭽዹ甶㐉ᗉ滈㢳妚祮嘊了檕紬⤬ረ⒎䏛橒⍔ᱯ䗄ċⲩ㋜㺛㧔摪ම敋Ɫ⑔䆃ᐏ⒅෠ڰܨ棡Ԧဂㇿ䫱㸻瑥䏎Ɫ⊺栍ⷐ洠♤㞔㘁昗崣息ヺ᱃⃁䃯䍭湧ᩯᄆᬡ㕠䄃宋ౝᯢン㝩䓳܎懬ᣨ䃐椁狣殐欮Ḿᑼ墯砶䑿偀T⇝㳮䨏㡮岦⊗弓৸ⓛ瞭−㺚㏄畔ὤ㼥声ⵣ╛甭楍⧶⢘྾ᇃぶᣔ矤䃷⧰技㝣ⴹ媡泥剑獅厠懒⎎䆆坺۩லὄ➞䐠㿣ጥ搪䠻ხ⇨为㉞箩澩湕ಱ剮ઝ⏵䥍䧺⒈栴檑㨼₇嘄瑶ᖆ㲚戠啧ⴭሖ槷‱ሢᢍㅈţλȷ潨紐༕΂ఀ㢣࿂㒊氧沴㓬䩧煊斓䜞ᯌ㨣燪咛䘿欆ֲ䡔(ñ䄭䌡┷䗕ၱ䵀㪱㤣笇ኩ䜪ᆳ冽狎䙉௚ὗਈ焌犾ὦ㒙囇穓䨨ᤚ䠰挣⣣ໄ¬ㄠੑ冔ᑔᲯ╡撥/቗偯结毪₪ῧ晈攱愕䃰㪬䨸ᦰ咃䑔壹ㆣԩ೉榇湩㶟㥃斔洯甸瑒㤷瑁亶⏾䆧ද嘸㠬䊨窃瞧㺭ᛁ攦㸴晅ᬡ䑷ࡸƍ♔Ţෟ⌡㢙採⺌岉撋⡗ᇺ揜䜈ΕɅ䊀ᷔ㇣啓ࢭ煍呀ⓕ壻咁捒䝑ິ᫴㱘籽 繾捜ᐺ༲᫴㠤斲寀涃榀∢吧‡⊬৘ጷㄤ㌩榜ば桸䠠灇✤簩怦ᙞ⣰䕠፳檔ㇴὴ㽝⵮䀨䵛沭漢ᠧ.籞ᑠ揥↥䍈䞤㹘瘩畃䧦ጡ≢棠㲊䈳䢭䜒ဓউȈD㖀矧䔠Ⲃ扒⒀吽ὀ፲瑠丮ᡴ㧚ʩ淈⩆㑭怣兜縭⿞㊆ጫո䳴瞂㤰ౄ㜳С㱭Ⴞ㸌粀俍ↁጮᅤ临 䵃ࠑ祅દ慁␥ᔬ⊎㶃⇉ᐄ➃≃熠΀ᭈተᅆ婭ᢽ⺪劖䓦Ꮱ✪ĉᯑ䟄筸濰乆婃ಸ䰨怯䔜ᇾ畨䜩筹ᥔ஄撿ㅠ1ቭ㔽㥓桲儖䙳ᨎ⠄䵋ࡴ㍀᛬犳缰粠‣#倱ȴ烉Ƨ䉄ƅ׈๢ឰデ橬⊼楛爤ᓤ䕤¬Š䎋๪㯤武ɳ㓆㷶煌奝ㄻᔎ⦪੕☼亖ᨱ⫔籽൳狆Ҭ䢼祕咛㓨燿ᐞ♜䈥᧒㔴毀㵳䛇䵬硣㕑檋哪〰卽䂭ͱἪ㤴梉瑳㵧⎡䚻ㅗ叒㔊⨉匼➆佁ᣒ㳸榉橃แݮ䥉䧱媕₅ዲ匠è࣮撼䐄⒁⓰䕄㍧⟖⁥ᠴਪщ尠Ϧઠ䜠.匝௸ᢉ䎹ͦᲡാ㦵ᲄ刽ሀ䢗ၪₒڄ㘆㯰♓䡇㯡〣弧犉刯⧪掷䛎䃟ܺ㋺ᨠ㐄՜஭ė䎅ᯩڲ橰揁娗൚Ҁ᠐ᮠῠ⥢䜙䰑⭑ဩ೤䁿₟ŷ瞘牵䠐ᯌψ囐櫯ഠ䠡尣摄〾惯ㆭ乒懷慠὿㻓䒛ᨡ璮㱚㝖⊔娏Ḽ嘓຤⏼ヂॹ䒠㾠端喸孕嚇⳾姂ₜ䃩会䗍न繁≠ՠ產戤儢瑐洎䆃㐆煭䴺ݖ㙿䫹歳宆爃涸杨皙泱ုᖎ暢ݺƮ㕸๙刀泼䧬去❗䜩礈刞畍ႀèּ࿔Ⴡ嚨䲆微׳ཾⓓഘ崠^㈆⣯斫⍕⪈⊤秌㏔⁀̃ ぬ硠ᅓᠡ⓭殿嬯䐫瓰䑣⏟➄⧳ṉì樱卓抰⳯稾稯ẓ䴉傎㏸Ïɝᴚ㗨竑佃㊢粬ᲅ୙ਲᴤ姯㍢嗝侚Ḗ㝌惑䋓䄇ޯν⭖ຓⴄ䀩珚栕俇᪰ᒌ擹姓ඇᛮ洦孔⺋䨩㨝墅晽䴤᮴ռ晑樓浼翯ຑ䭛棨̟妰ଧ䞟̧ᴮ㴄ԥ囓ᠶ凬殽䝕䜾ᴖ㞘䃉ìĈծ㤗妆ړ㭄姭繁杗井̚؍㻥曱ᄀ壎㔫₥䬫⸇⏃塾₉憛䌏װ棽橡俗Ῠ㧼篙噰ࢆ婃枼ཛ䊆ഃዤē查歃᭴㈄琩䤓؆妁ួʭਦᔆ壽Ḉ絗哐&㷝㗦⩳䰆溣ᆸ俿㻖⦭ଣ໓㶭寎᫽漑Ңྀ߰䁢⸉㤷㬪䀯瑦Ⲝ儼߬ᠨ㶷㱾勅᣻愬晉孺ᇝ⃶⻻絺ࠄ㭛⡨㔟㛆牣堚攖᪌翻䋊佩笮皇泛妍剥า皯⺢⢷禠扼嘧জࡢ◄䬹桲⻀嫤䣍₎埃໻拕Ҏ䯹ᯖ⾝懢ρ箨෤ᤆ噲猎剣ᤚᬗ⠹哘促ტ㋑絴ⅇ䰤塝搲珛࡫఍ఁ婼嘊ඳ勾⒄棿凘ด屄䢲洲ძ㒷㟷尋♟䧄㝺Ỻᷗ㩞噷ⲃ呼㢻⸎ᴦ⺗ݗ桒燅჻缃ω媈㞱睐㓘渁孊᧜李䣠峖史ጂઈ䯗រ⵺ဉ㴒皠毫⌻潌ᅼ恚֋䖰㛘䔻ᰞ⽸棸ㄅ䌶墹楋⬔㤌偕揓⽶旹嵿簗ᘌ宎㓸揙戠⼆㷯瑹)㆗♰秜Ꮖឱ侯᪾㳇㨿⛃牫Ꮼ₺匠熍ᐣ塽獎ᘯ专眑ょ⌄ྫ武᥃籿ᑺ碏㢦睠ః䣱ⵟᏒⶒ篅巫ෛ㣎Ṹ೟嬥狿戔䭥᜴౗湰ㅋ㝅昝ཛ䞖爋㍿䟔䃹缒ϯ筊⸠梉嚰戮杋⡛㿮眶᳔榔狫▼⤆埜梂夛֪癅緫㭷ऱṾⓐ▙櫻旭Ύ垖疰Ἑ㠿㎅炝Ḃ绎᷎桞㯌䫻垆⬦݁⸽棵凪滅紣Ⲧ傈๼᫝奎ᬄ⮆䭑ⴅ͆峋⪺恴㪋ặ᧎渓招䶕ጞ㗂⮥噐ป沅㶠栅䄝㾶ಔ楼˓㷳玨ᗧ緋ᙊ⿌屐㥗㸞䌎஺减朎მආᶿ㖤欣嚧ⵊㄽ㒔᫵之䧷盏煹仒ᦅ欟⪥毁ޔഴ兽㮠纮栍w宖戻ᷱ࿈䍼ӕ䮝箃瓬庥㠳䵖箋䮬ᩏ䲺棘ኟ䬎䗾琈☵⺪幑㛇㊙簶孡碭笻浓ㆁ⤘橢ᮖᛧ൲ῲ㟇†ڳᇍಚ¹ඹᡤ㪦瑮尃㼆凰⣺ᣝډ僥ธ᛼¨漡ᦾ㝊沭悻䩖櫎屺梯⎊䀩秆ᯒ㞡䳁帅㷂旑朻燉抌磻䩒ㆈ࿚丅⏅✜佮ޠ̸ˉ䢻؊橐೺᧑᎙手䒗ࡐŜ⇭䅀Ђᬐ㞓␰㈣倥䀨Ḥ㓥qࣺ䃼∦䛐ޘؠ⿴⼇ߣ㔣ᖯં〫᧍ಒ䂂湥屳㫦祭娻刡澭㑠姝檓✁⨒▉㚙ڵᠫ㞲᠊㓋继㋍䳾墧䮈᛭䱋ᯰǿØ䎑Ȃ௤⎻แ㹀峿ಮ玘塓䘏᭚應↞ȔδὍ䶸ზ䟣䋾㦼䠴ᛧ⑈孺ႂ淪Ϋ㋦捉樳樴䋍䫸ᗑ䮑擢凥嬵㟥檛䘦ւ狉梻ℵᮌ䲽橛玛固涧‣㛢泤䓆㇊琈ଠẦጠ滾䗛ஔሬ渙叭䙘濁Ώㆨ汵皻㔸ᾏ䗷Ʀ濸朎樋ఈ杬〝孠࡜້击罗㶏䫽ᷓဴ㛹ⱏ᯽⁂溤䋱䇊ᔽ嚨ૠ穌ㇿ⨨箆眓涴ጫ⟥പ嬧㡜ϑ焓է┌㡲棩琰ᤛ灢孄㙡洣症㤸ẽ拋ὠ嶏⇼לஞༀ涫寋櫎漝ߛㅖ漽类姖䔎哿⅒枍件৬X➘沲ặ㵮此ؐ▗宎䳻⧺垛⡋ᶩ᭰盽₽忷௮納筻撗㓭滻ҩᮜ满ᷰ㎜图漓勷㝮械ረ㦖徎㗻播垞优嵀⤞䟳ϋ堼㭜瓥矛䛆ގ⇼珟垆໯ᶤ㯞ᘶ挐ƐᝈӰ⍈㿡㽁⬹噔᚞ቐ憎痺戱洃壁௔ម㧛⹆僃で⚬ជ校偵玾Ⅻ漞ׯま此　጖慃甧ګ⾎婎搶篢克x䧧㊤ྰℋ孡㸍㩠㟓➝⓫㷊㭯㠘亅ᶜ㈥崩傛得繃㔤堯ឋ⛺仹笨ǥ櫋忥ฮ憽灛Ė䄘㟸ϛ垌Ỷ䐣㮇㚕ͧ崸ठᢘ㲛䔖奀⼹㽕㲍紁䑬篮㍆亷彧㩾欽绰粖ᐍ曼䯟㞏ቆ緒㯩ᶷ沲῿㗞籽➠㤖਎ѣ篜⮍➄ϋ篰ྲ渽婟㏶箽罻⎖栍畸繫ྑǭ緗⃯杳淫཯㇨᨝浮䮖㤌&䫤֨੨๰ঠ㪡ड攥␨䠩ᳮ䁱篶Ɨ䋹徨࠸灴Λ殖沏ᄻ察ৡȑ筐ຐ汋嫴㩁籣椠熔ᠡ䴹᧟瞗㜉䖥ܲ㛜溕尓㜊ᚽ绀佡チ៾ᩓ㌪砧␯箣㚑澅妏㟨ภΨ䩡ఌ寽缧ᐷ䇳格㮺䃉Ơ䆏㛂Ĩⰰ化䌎滹揗礲廸⑘ⅉ၂䵠δȘם瞰×ạߺ梮唥E䶼㬴࿟濅ᦛ㮎窝潚㔮๐៺⿙䮁⣺䐑㩆䃒ᵈ㮠牨棃姃嵦ᨼ㧺梚䮁㻫徝ݣ㞊㬝♐狾桠⇀殝渍䱝៕ㄆ懽䐓ݖĬ濅嵏㄁槣猀猯媡‡䘪⾓㱍ᷩ䜾ຌˬ㪸瘲ṃ执化儿䂠碑ण懶偣⣩㚜᳗天੾硃熧ギᄼ燿ⲑ琯刉㸄䞂盲᳉帰緲᳃䖓Ჯ⼍䩘ᒚ⪎忚㐲䜺䙪泔䔘绁懬暧滖㨿橜䘠ㄙ暓⎨厽໢澬㺠ӑ武㫧節㤏Сᨯ㐼༅ၓ⏅瘢湚ဈ硑縳嚨Ắ⚢汝䒕䄱懷㷲箾མ℃嵞ࢌܽ羳泀⸌湘࢘䮝䛦␘伟࿒ᱲר狖桥㿧熕磃᧥䂓礍❠厨㭞⟖∟ʢఄԤ᭧䰡⃃䀠瘨Ḱᤙ⅒`僕Āʵ୉揃䜰䈠䒣ᕙ昪唎+瀭⠐僕Ὺ㲠֠ዠᜀ㵯ᆠ啟眤㔘樬ౝ㮸矷඗ᡯ㣴泐ᡇ偑⺼搥ᰌ㐮懺倴㬴Ĝἦ㢛㕖涐㽛ංᄢ֦渮ޔ੊᎖࿹࿽Ăǘϐⓐ槠篣त性焬IげP沧嶺Ӑ䗰㮀㽠搡少℣့Ⱑ桞⁃჋ᷠࠄఘኘ⏐ࠡ䚡䠧権〢У䘡䜥並ᶖ㨌繀ɉ甀⏠だ።劕҄㧹℃中䈘䜀ۿ峸ܰ渠だ瞣璕ᴚ樧ࡹ杫信湳䖼ః໸᣸瓯㡂㚠⪜䰦娘灇჈๋`Є׼濳粰☗彐䐤کҏㄍ㐁柶凍̚ɼ烘೰ᮇ໯㶾䝞娨崁ᨱၿ栀⿍ɻ孴ࡢȠГಱ⊾⽞崮(氩珱ణ⚅渶㸯㱼ᝐᦇ流⁽杜炬䴁Щ䁅ୀęς㦼熪਱儷ⴢ㴲䣝嚡儡夊⏢㯏㚥⺪㴛㞨Ḡ⸻ቧ᱿䗴䘬″䗰史ፄ䜤弩㷴㥉洠㓇ӯ洿䵜⪓㔎樔呃ᭆ侄巪㭀௉燈⷇ͯ皿ൟ憦㔃☐䁍⃶仔嵉㳌߅槳万Ὧ溽䀤窞Ԇ䣸ᠱ㰁侣Ṧ㴼ഹ栝䓛搯桯䓘⦝熧ᑍ䮦䟼⼀̑㫴㐅禼Ώఀ⟣篸礬ጛ爈䯍⎞⚘䃲㪠Ņ爽禷䬠䥣戢ᨤ栶瑢㐇炶Ʋŀ㭝ř笐⇐ௐ剼擞ሧ總◮叿᠎䇔彴䈑ౠᣴ㲫廡⠠⊺暒簮∆吊基俯ᵊ㢊焪൳䜇ఀ堢᫜唡欉嘗⯳⟝⿭ᶫᵒ珅穴ַ᧎牾೜媒㌞嗹䮧✺保ⅹ㯜眉翫嶷䚮ٮ䍚㦑ᠥ易䘗៌⺍濼㥇㤵祋䒷᭎䝽˙֕䮞瘔⮴圪〙Კܣෞ枍濧䐡奢统㏑⬘Ⱜ叹场⼊怊㼺糅絳纷ࢎ㪿曜涘嬜昃厵坕⼠䏍㡛㴭梋盷䈷亾寿涓ဩ痣⏠枆眼弃庒爆⒉嗷㧆汾淸熓笗峩ᯏ❏⻄ᾲ⨦相΍姞盯ᆢ拚ϟ笍❺䒓ᣐ兲循㻎͘ᩫ塗㕎絼ⓙ掘㔅☜᯵垨潅䏫㷲皭晻峷ⲏ੼凛掙㌆刁ᰛ柤漮庳㰷㺕拽揻௎櫎槜棒攈⇰嘁㟜漾岻㶆紴ᘋ䋃䞏⋽㻟槖4扟ᰂ᭛癴ὓ帖犤౻䕃瞱ዾ⫘ᦛ⬐⨒᮸㟣⽴嵵㹶筄ݻ粗㶏棾旚ᦕ㔛฀毣✶⾖尻㷜璍斻綷Ꮞ᛽⧝㦒ȴဧ䰖ᝉ㠜₧䀊㬽擛䯠䶡滽ѷƧ眛淸⑨¬პᰫ㣷㟥緓氠ॗ⃿ၤ殙ܖ᷺寸㞖ບ彇㳲眽眻狷爏ࣿ㗘ⶖ伟ᷰᏠ桥渮岚㵖獦焙秗ワ曾⯛牝⼚瘀䐜┼⺧平䚎盭搣囃Ἇ䏿䗲䄯眘✒䎠㝏漊巵ᴾ獸ᩛ罷唏㣾ᗝ侑䜞㷴篴㞩漟屺㹒玽残䜗檯嶏㟞ᮛ弋槹ᮧះ⽉弿㳚皝溻䷷ⓖ䋎㿝䞓儝ᨻ尖㜪䘨㴅娨礸ዐ⎗䂖Ǿל⯕∎-ޱ瞱濅嵇㤡甭睛緇‾᧽曝⮕戉㗦尖ྐྵ潷屏㯮礉惛䈯歎⻾䯛槻稽ϥϋ㝔濐㻻㠲㻦撽振昿Ჽ穙ᄟ㼋ᜆ䠞ៅ☭y䄲翔粲熯⷗ޏ勜斝䬗ᗵⰜ垥【ᶉ䅊疠ᵨ㥷嘾揿ҟ䦙ἀ⏷⯪㣕曺弲Һ磶秋䎈䠿ᱝ㛜⮛ᑌ㗦␳烴僆嶤硦犽涛挗ℿၝ㏘涖ȏ⸄䟍矲ᾰ㼗䈔琀㹐⨯㌎䟼⍚愗℮⡥㏪傩乒⇆㭀ڹ杒⚇㈠⒢獟暑戻׼縇灺Ⅻ᰽媉ཉ燓爷㺿疾⭝᢬洘䁋㏸儍俻∮㡛ゆ翓甀妾䒡䃝ຒ崎䗤ఉ査俶㺡㰜盓瞓䜇忮宾棟洟崞栢ࡿキἓຏ㮕ࢣ棇丳Ṷ機淛垑㈀眍篽ྙ຤⣜繷㲬ᛰ⼠彎煽䲛ᄛ稌Ḉ熾学乒峠˪玵橿ṷⵡ๞ѡ溢爌嗵࠿瞀凢㴘穲砃穙欫盏煜䊞䶜弟緪➥㞐濂㴉㷥秵瑇䬈璿籞悛└䨊Ж㮠ဂẖ彼禔瑭眛懗ზ⼚ᥢ䢨㿤叼䟣瞇⿪㽻㦬畳繓綯㢏䦾簬崘慫ᨋ⟂ₙ倘䪔繌珳漫彯檾汁䚜纑䀤㏧ࡡ侴⹆㽲Т獓簽儇禾ᵜݛᬐ㮅㏸玱枳佀廌繙牵禇滯焠殾ഠᴖ瘇㨚珳侧乎㷮Ǭ䡞沓绀嚖瑼䵟䄛䨈䷸౮ޜ庾䈃䝞瞍猛嶗姠罝ᯙ䤒漗总㯳௉弬㶤䍌۶怷椻ℴם䕟ޟᔣ搏箦⼱ᾕ崐籅稣恧砯▎⁜㊙䄛圎ϡᯤྼ弰㳦縅紎禐ÏЎᓾᒞ厑⧺ᨅ⟎朲庤Ѕ㯉犹礓卯祾㦾ᖟ㔟焨姩〲栊快ᰬ绵犘涤ỏ⵿喾ග䴘琣姧ࡅ俠⸶㾾縼縥澇䯏`᭟ᶟ亚瘈琊玳伻Ắ㴚紕砋紇䍯䃾坞⎙崓甗寥從濵䆀忿ޢ瓲ὄ㗏潠ᮢᣘ㝔篩㈯⠉⁎粐愅߄϶ګ氏᝾⑽怣ᆐ溅䗮ޫ矏䚥⺶穄ܓ痛椯ዾ⼛㺚䒒檏痠篰垻䈈翓廐ห曧瑏穏ዜ૚ᖘ䘞㨋䟺墭⅋㷂绍熫熋噏囎ឣʟ㨥☘Ќ宺澉滂㶶঩畇漷䲿ɾ幞ೝ匞渞䯼篶濬念廒砣绫磛䚏挰㺾᭝䤔ḁ␅寱潼緧㶐ܵ熘ᛇ氿㧿㋞穤⼖ጩ⯡㏕潾⁗㽚õ緛竓仏緾ۜ孞ᬕᨔ篹㸎枓ἛṺ籹猧枇丏睿盝籤㬓ᴛ㏷琅杉㾝㿞绫稛澓挪㎾䞿崛癟欈㏭௮漶㽬⏼秎热滛崿ḱ撝䴟㴓攔挃⿜搚㝘ᵊ箤烧縛媽佡ೀ笛䲚搚搄៻ཐ忘翢缤㛢ष宯ᑿ䊟䇛侐吂ਤ侪᝘庢㷉笊碳福墿䕟ⓟᔟጙ尒䯦侺⼦㼤㱠碅翇碷憿粎签䴟攝甈七玠枆澧㻹神焇癓畯塾䦼穁䬗縎⯫⟅漽⁷㳊罽盋恏圏冿䆞瞝欐洌㏱瞨彇彭㳥磎㜷翤ᗏ㒞䦝ᶞ戔縞簒⾽林廒緺緫羛搗䟏䋟㵃ଘܒ㴇ⰹ珄៚懏ḷ㨔猗盏抏䞿䧞㣼ถ䀸㠀砪ό廈纣弋穸៏琗校⿽撼㈞Ⓩ則毸瞉⿸羭紃紇懧漿朿粟ᆚਕᔍ䐚ឡ垸徺怘磻眳攏仿฾箞Ḛᬈ砑徤俴廎羉罾篇旗梯Ⲿᷟ漙澐କ䷷᠎珰Ì綈䌝௱桷䘯ᅿ䩜➛䚒堊Ⱏ濿澔羱䊙箉糋矯欈罞於຤欘ᨄ២ΰ瀁㺩Ã紌碷猿叏͖埞涝弟䠊㨁Ῥ徫乿㹳笕煯渗畟罿初Ξ៘焕戨㟸⤏䇣㸎Ȳ֞殐㜠ᷠ堠簞ₘ 堣㏘c罊翛稗籝慗儿⓾⒜厘䰗⬀⿯ு㽠綅縆竱䠒င᷀ݠ綞䩚橝怗㿥␏瞫䀋㳍祅獝瞧嚿珞䷝攚殝Ȗ耖⟖⿾羻帮粆㼗招嘯㫟㝽毚‑⮛⏸䏲䟯⏡⣿翯㿿䧱⧪ਮ,簴揸寴拴⧪FR◬翳⟦ᷯ⿶寮෾翦翦矢矹寤⏱翧N翧Ᏸߣ䯣ᯰ㯤練䇣俲㻢⌣䗲G廹埱矮緣現N䁚[珵古䀤Ծ␥䟨審仭⌣䁌⇣埥䏻⿳揷⿩翮寵YᏬ⏶矫E㷠䁚⁗_ⷪ⏴䁑䁛濮珸痰⯢䷤ሽϠ⠨Ὺ忬棽ϰ珠恌ሠ⠯秢䷽䈩㐽ᨽϮ徠䳲恈ῲ珮⠱䯤旽Ͼ叢䷡\\篽ϡB(吪恌ሡᐷ栮⠣恏恎 ၛ恆ࡽϿ恎⠠秧篢䷣栿㐽ϻ䀻恗恋⌷栩၈ῢᓹ။∬ၓၘ䠽߮1恗旦柫翭⫤セ矪㯥柺⯩忣᧮Ό㯡ῧׯ柲࿥῭䈭ῧ㯮㻾࿦࿩姩࿧Ὼ㏯Ώ࿠忲篿ῤ忥៸俽៫㏵៹篻៵篬俳㧿៦忻篤埰࿹俹⁈淽⁖㿵⏺䁞㛮巠⁋䁓䨩埯旱䁕埽㓴拻え⁜⺻䀬໥п㿸⧤䣼灓㻲灄෥L⁐䁛3Z翥ⷩ翩㷲⁉恍寱濨柪埥⁓濯濳琰恈ῼ࿢䷫水⓽ϲ堬>∥嗽Ϩ巨Ὼၖ䧥恉২偓Ϥ假翯Ϯ巶灑姡䁐ࡓ᯵㿤H⊧ࡔ戻珡Rৣ刷䁗㻭⌼䡈懪ৡ灄⁊寷㟽_㟪翾審෵濩濿I䯹灍濥俠ࡈ痽翸Ῡ⏢厲䁎㿳信㿳䛶䡁栥凿たࡉ䁍埨ྺ⡞䠥几◧䈣䈪灞ᗼ䥻䈪#⡔㟱⿪௮揺㯮௭⿶㟣⿾㟫⿪ⷴ⁔⟥䡕㟠濻௡⋸矶濳ᐪ'•㇩᧰挡䈱桶⁈䯡⁁ᷩ滦恜㗢䯶濧桁寮䯲矯⟥濱对翸柵翬査濲柣⁝ྫྷ〨῾棸恂棨ῲࡌሻ㟢䷶姡၆⌢䷶毫⁚㧼恇د⁌恍ࡄῴ⡗刾жᏼℵ秭樧ࠨ䠭ᡛ㸳刯⧴᏾修㻻䀦⌲尺ᘥᡐ㵾ဴ棨砠塎擻ऴ灾)ᐤᠡ᛹壥␽ሦ…廬ῧ矻䟶㯠࿦Ό口䐡⯴࿮偋叹῰៣偂埮姳ῳ偛ῤ毷停毣࿨忰ぁ篯࿡毡篨俬忿⁔俫篯៣៾忧珱念᧰࿳塐ᠱ俪秥翱ϱᡜߨ‡׵柽׹ళ׽堵偐ᠦ到磲ыῨ毧㸳࡝⏡埽⡕珥埸Y䁈ྦྷ⡃⡜⺩稽稷埶O䁂⌹ᠴ⿤㟹Q䡄⟹䡜⁕灝䡁濵Ꮲᡙ濾⁓䡏灊㿻寵俶栿槨࡞⏬ስ៧၁ựȶ挢䷤栻ỽϥㇽ᛽Ϯ砫ᡚ㓻恆ᠽϤ棻Ƞ偐⧽ϥਾ恑Э恒怷ਭ⑓恟᧨⑛柢䷹叢䷽柽Ϥ栨摇䑔摚㓢塌ሷ῰塄塐恖摜巽ࡄ㓴偉柦另㯴ъ偈࿣㡄࿼,࿱Ώ叠姪࿵Ῠ៩姣῿㡋偔硌篿ῢ毠忸忺硓៴け篲㧱硏㏺え恕硚ぉࡖ俧ᤷ䑃៴᯳忧ᑉおᯨ淭俪縪䁗绫旷亯є䑟俽ѐ⿨䡔拪呛ᣢ䏫⌭稲⿵೿埤䣵呋緼ⷵᠬ㟰桒㟸桇䟩揬桉㐠⟽揢䑉㟬濶桊㗰濱框濿௴濾⟼濲翲个濨ᡉ桁㑎濯⟮䑅䯯A翧䡏框ᡟ灁矾⡁ᡆ埩ᡂࣨΏ⁑廤磹⑂姼恄㏼恔㿨`⑅ࡖХ恋⑌ሠ摁ၞ摅ၗ瑂ࣲ摏瑛秹⑌塓翨ῧᡝϣ䈪6㠡〉塋侹摒㯢`矸秣摃柸࿫柷摞偉῱偏㡟⯪ѝ場៱࿤硒៵࿼硐快࿨㧨う硍៮硒忭毪す硜俶き硓ᑕౌ執硝ᠰ呄䁈淰с珣さ刡淢䠹淠灃ё⡇盨ⱋ左仭∹ᠲ䠧‾䐫㠳搪䡈᷼曺ⱊ䠮ⱂ䠡ⱘ⁊桉䡊㑚䑍䡋灃䡚ᡓ灝Ꮺᡜᡎ矿䡄瑐⡍矤ࡂ䷨栥␱ࡅ恼ᑍ瑝߾၌ሺ烤呂䷻ራ⩩㐺渹懻⑘毣瑛䑁৵ࡑ廢Ỽℰ羭恌澲怴䠱⧺⠶栬燧瑊׮摉᱌ሱ硘塘ౕᱍ။⁋᱒塄⡞౉щ珻俵ⱖⱞⱖ䧹厶呐䡓хⱞᱍⱔ屓埬ሻ㿭呚㳣呐翯爤௱ྵ௲㑉㑚㑛䏦䑀汇㑆⁍灓෩䑈求⏿硏᏿ࡈ⡈᱃翳恒K㻦摅ᱏ瑑㱘⯥ࡇ䐹ਸ਼恝瑌ሳ㈵忯曮ృⱬ⡝ぜ呈⫱屎嗨䏠䡘ᗭ㿭⌤籜ᗴ哺㠷䀳⡐௨⊮籗峴翢㑜翹㑗屟ⱌ矷䡋䡟㑓Ᏼ㱅䑂汃濪江㷫∷⁖汄䑀᱌ሩ汈擺&ɋ⌱Ȼ姴䡂ɝ稥⩧᣽ၔౝϵ䱍恗濵ᡏၑ⑖⑟ᯭৠ⠳㠽ਸ਼၈株⑋၃塂⑐䉆仰樠㻸廥瑎砩㐥⩷巶䉋∲绥䉃ၝ䉘⡎柿㱀屋俽ӹ籏࡙痰灂仩籞籜⺸⓳堩屆⫺灋⣺≏䷻呜寽栱灆桏ⱁ䑓ᷠ㱑⁈㱛灃灌㱖ᡋ寬䁚汋㱄᱆仲'৽Ϻ摑᱄׹᱖扏䉔㠠籉⛢⡆䁎己≘ⱞ⡌≜⫨྽扒ⱋ∬砧䈬砻娶≈图≜䥠ቊ(ቈ◹≔௳屝籇屚㷳≏䏿≉ቍ㗤㱌汉⁈员ɏ㷨᧴扎俵㱅=㱃䈳㱆仲怹ᛪ扅䨨׽ϥ昲扊摇偂䷾䠾棦J扅5恏ᱟ䉌呓旨⫢ቊቃ扔≔ⱈ灈ྦྷ剈樳㿣䉒[䀤ሩⱀ෡B㉋ⱊ᷽≙灂⁛籐瑘汊矴汇⟰əせቅϰ⻺瑞䣶瑛巧⑎瑏㉋∭剋瑀װᱝၑ瑗᱁扉)扁ᛥ打お⡜㉏ュ㿢籞呉⡅牌䡒Nס糡籎S牙ᠮ⠷牏䳡䡛ⱒ䑗ⱑ㉏屙㉙䑏㑍ቀ瑖੓ቛ䱛㉀叹矣䑉秢瑘ࡄ᧦瑗滧瑃᱈ౝᡋ☳ɇ䑀栿⨢削剈ᇯ姡㱞扉㱆䩋၂䉜ే恏Ɂ⑘◳恙䉃5䉃曩䉅У䩛䉜ౘ෡၄栱哱懻䀫ਫ⁈⩌$⩌⩆牂䁑㡜偍摒偓硍㡆偋㡇柫౟摃台ᑙ偘ᑀ硏㯨硜㏸篧偒ᑏ做ᑒ硏偊䱞ᑖ䱜ぇ㏺忭硍ᑌぃᑆ俭䱏ȼ埩俼㱍੓䑌嘥移国秴秫塌恆た移偈׿假࿣㏪ףϨђ߹ృ䱇硍ׯᐣױ满挭㯠䗷司尺䱕柾ߥ㧺ᳪ䗻㧦䗾硘䗡䗯ߩ䗭᳠≒⡝ӡD੆呄ⱎ告屚戲婂߯牂HੁФ⓿版䑅刡婍婌ਫ਼㉊䑊ੋ籞濥቎੎⁁ੀɜ汋㉉ϲ㱄扅ၕᡂ簨ῤ⑁摝᱐䩚篮䩜念㩚扛ᡎ㘯⁆⑑䩜ၕᱏᑑ摔⡌婕扙牅婛&擤≐ᗫ扛盾婇牜穇ᓻ珶㇯差䏺⿲仢ㇲ丵籜ੋ屛握቟桔ᡐ汃቗≚知㉀托瑅੓ਗ਼㱘䠴帺剅娤擪ࡅ砭!ㇽ၄嗧ၚ䰺ዳᡆ烳ᡌ牋⌷㨨ῲ၎䐯لၙਥِ䙀ၗ䀼剕᱐ౘሪ䙈᏷俸䙞㧧၈巻汄栭䨧၍᧹䙕䙞恎㠫⩽穋䙗䩜瑖၉䩂䷾⑓⠠䉈ΰ㩆仪䩆扊瑟瑛ొ牂䙇ٞ瑁၌!♋∮ᐼౚ䉛巰偑㩝剑托穉牊⻷䙎⡟剖婌ⱚ戩穖䟫ᐿ珿工屛⡊晞⿧呂寭籋灂翳籕ቝ灇籝晘㱔㩃ቘ䁄柼و⡂䡞㩌懸摍#䈨栮⠸擧ၓ䉄剋∦热䙎㠭搦壢䷰姿廾Ửᙎ峰摌扃䉈牋瑚*၂牒䙙㱍㩔ࡀ㇦*䏷俯凢⑅㏮恖汍搠氳搴⑊ూᓵ求摟ਗ਼䙝噗䉂䁟♀ⱁ埾晚婓所㉜≝埿噛珿槻氯⁬♐䑚䡚戼㙇ᣦ䰪㙜䑋穞ቃ≘㩊⁑ੈٝ㉗灜㩋ቒ㩄ɞᓥ⩷䇢儽ϻ৿ၚ㯴䄪࡛4澯ሮٌሶ⾨`ᡇ䑜㿹瑗ᡇ᣿ၚ橎⑈烱曺䩆♘噍ᑜ恉♏ቅ瑗ᙚ㓥♝ၜ㿠噜ไ株ၐ๚㓠穐塇㩐♏㩌号♎片噂呞Ꭾ㙔㇢ᙂ◬籁⡐㉍⌫๒㙔㉇栣搤ᐰ⧪㉍❡ⱜ乌寶ቍ≏婐瑉㉐㩓晍㙏≅义੟晏㙇቙晲䧶ᙎ娤ᙚ爱ど䉒㇭8‰㫼穕♌Ц怰噞䣬乇ၖె扇ၑ毧၂♔牛䙚乞♐၌乏䙛汝၏样⹁瑌⇡⹏ቜ⹍䙓瑋⌵瑄湆>䠵姸牋⩦湊ɜ扎砾湖湓㩍份ϡ㇬癈癌ᇢ恕秥ᙘ屆♓噕䩔ᱝǡ栮⠲ل㯻噓剖巳䛺乗ๅ燿๘㙈ྮṏ扜:◽婆㙓婝ṇ婇⿡㉑乚ਖ਼乄ً晍么幇㙙ੋ之濱Ϸ淯♷ቇل䙂䷤䀨␧၇ᐸ⨩ِ摎䐽砲䗸湋⌸格໱懶糶癋⌡Яሼῼ䉈凰㹍⹏乛ɘ牜♞剆⩙拡౜῵摒ῥ౉⩁㯽౞῭⩇㡇ౚ࿯ౖ࿭偐䱞ѐ橊៪篴橂䱆毮ᑚ橄噌じ俹ᑇ៱䱐ᩁ橁繕䱍㹒Ⱗᑟ⯹癘㰲㿨ɗ槽ṍす扟䱃๛刺幒穕淨㙛扆䡝ṏ盪摹積締翫ᛦŗ⻯呂㟫䟰㑚㟸嗼桐⟵≙晉灁⁍㟠Ᏽ⟤濫㑒੟Ṅ㗰ᡖᏺ⟻㟸䅋≈㩟穋㙞䑌幓乍翺㩆㱋㱑䈲ᠬ㗴ࡀਨй幚渰␳䅅ᙈ晄癋稡株氫⠧痱ࡘ௱⧧ၘ䑨㘶ၓ♍໦⹋∻瑈噕㩝១剎㹒䙓噟癞㹃࡚Ṟ埻俱Ř晊穜ņ穓峱ş䧽੏凲乏䗪慃穑晌௢䠣䟨桑᧽ŏ䟴㑓⿻ř㙅晃籝⟸幀ك㉕乘ّ੏晎ᡕ⁊幎慂وῲṂ叱柱ౙ㹙౞叵繓摛᧣౛㡕⯠ᑉ偟叿㡔ᑏ㹘硁тᑚ៬䱀ぜ橒繄お橖繞䱎ぅ硉繊俽硇篹ᅛ硂㷼㈭橐扝䑓橊ᩄќ⊱⧢埧⧾ᩗ氱ᨩᩕ㯧׵ᩓ㯺焽ใ䗲ᅘ慌Ŕ晀乞婒ᅞ⇠♆態⣱ᡟ⡉慉⿥慕⿸㑕៬㑁㟧ŏṊ㷫௿穛≎翳㙝ቐᅃ乌ᅔ瑀ќ瑊㱚ᅃ矶ᅌ偉౅㡍䱝㡕ᅓ㹃可摗㡗㹀篤ᑎ࿰繟ᅘ織䱖៼䱁៴兙៣ᩀ俩毠婁㧪兎橛毺允忡兞㯲Ⱕ橖ᩛ繂㩐я䊺ᩅ㡁ᩜшㅝῬ秦т⇬១ќㅟ⅗翳䛵ㅜ屆婒屌晅刱ᡜ⺯忶䏮Ōቕ㛧䀶乑ྭ䟽ㅟ呕ŕ慔桇ㅓ慎ቇ慁ቈ煈ل煝᷽䡞䅗㑒煈扜ᅐ口䥊ᅌ౏㱍旬⯾ᅗ知煑兖ΰ㹖偋㹃ᅓ⩋ᅅ偟㹘㏿⩜ᑄ䱌硄ॄ兒䱌兌忡ᑆूぉ硎兞橘珱橃硅ख़㏡ߨ䋴糠琤䙟⯥毫䱓乙䥋橞塇橂׽堤䙟繁牐Ł㛱⥚ㅈVㅉṍ⌨ᥙ婃⑒䗸㰿廣ṙⱖ穈੍᥉稩A⿧䥅ŉ్慝⿣慂桋慗婄䅐煞桘煖䅌煇時煔ᅎ⥊㩔Ʉ俩㩃ɉ⅝⊵噅㱖牑>牜⻦Ṃ婒W᥃᥎ᥜ籛ᯰ੕ᥞУ᥊≑ᨹəㅜ䥢ℹɊ揠案奁ᅄ奄㑔嗼奘⥗Ś套籛T幎䅜煛㙖⥂㱙痬瑗␳੃别Ɉ῱湉ᓨῲ堳奊泽໣湞␥祇♗契㹉㡐㑓⥝楍ో摍ᅏ⥂࿳ᅗ౗煗⩝偏ᅀ橙࿨橈兒楞៶ᑂ॒橂忪繎繁䱉楁ॅ䱉橋⥍े兕兌ٍ㧲祓兊ߴяॐㅇ⻠琿ృ叮㠤䥈䱌䥚愢ㅍ扎㥞灆䥐㙁᥂ő㓩䕍㻴哦湖᥁㥃淨᥍ㅂ௷䥘奀⥎㟫Ň㥀煗揦奜⥎奊⥘祁䅔祀⡐ᗭ⁑⥈⡀╚剗砢㹗煈῱ə࡛ᡇ䉅砬ᠩ䉘䀨敐摜湒㹕ᡓ㠾煘偉摎⩙煝摋⥍煓㡇摝ᅘՀ楔Ր䥀織楘䱗Ὸ橘兞Պ硑Պ繎楎䱖橕ᑃՕ楙॔埨᥏楌忷ᠡРᑁᕀ᥅╟忸ᥞᨡ塘绶᥉ァᕒ᥀㥀慝盠╅䕄晎䥎ㅅ刧䕕ᕞ⇳繙ᛯ䕈⊤㿫繐╙慀㑟䥛ㅌ╜㑛慗㥊╟㥃晐神奟籗晝橒汛乍ϻੇي啕ᡄ࿭瑒⅑忠ไ牏⩘๎祘娼㹞㩊堷ᠶ๙⅍㕛⥟⑗珹਺牋瑛㕛ᅋ㕛䀤ԯ乌#⑅⅁ৼ敜#⑟摝⑇㕒⹛䀬ᠡ㇧䉗栱畍囡၎⠮㙀⩇僣畇搶;奆⟴敄癃䥎⠾ɓᕟ忸畁癘ൌ砵ᐡ剃搫㛤癍癅瑛♋⌬烯乐樱䨼Ʉ癑៽ϸ栱ᇹ♒⹖㏢ൗᡚ毱懤敁癄䵆畋െ៥⩪故ᙂ๗م⥎牎敋ส6့怰ᨯヮ啔䀭⠧祛栧叫䵗槬澼໹懫楀ⵚ徸ⵌㇽ樢㿣繂㿧Ⱖߦⵔ㿦姿ῡ⯠Տ戩ᅏ祅效Ոᑇᅊ积䱈籎巫䵔Ş᥄啑ᥚ戰浉䥑៦啔拪篠奈╍㥗矣㥐⥛㥞乊奓啟慂⥕㉒ᡞ╆⥉奌祈㕄爵⹔ᩚ♘塘噗࡜ࡂ㘱噃祖⩎ᅉ㹃⥁敃ⵉ敛摛柳煝⩛煛ⵒ՗ᅌՌ楗敖՝࿴ु՗࿩՚॔ᕒけ॑繅楙繋՝楙۪ᥟⵖṟ῭牂㥉᥆ߪ≔⩖Ŋ⿶晁⣻恌⩅㥐奙⿽㥔╓ō啒奛屜矬⥖䑖╀汚⥆⁗浉╇㉕奞ᕋ╂䠹ف䙜䵜䕙⑙ɓ恌澧╂ᵒ敆െ㹐湓⹏ᑁᙏ九䙘絖祐敘敐ൌሢ⩊⩇၆ᅄ偙䵎ᵑ⩁ᵅ⩓ⵅᵛ㹄Շ煓敄楌ᑇ敆Ք繂硜繕毨ᕜ兙Ւ兌ᕁ繙楀埣㧥繃ⵑ㵑ᕛ෧㠼絇楕㵒ᑌᯠ呏ⵋ前才嵈浜㥒籑㓷͒慚澵৴⓪浉⡎㠷栴䍉ŕ㥟嵁浐㵌奜╅浔㵇\\㵟屒㵄汛浆㵀㕜ٜ柨䷨У栩⥆汞ࡅ㕔㹂⑀㹊㕆ၒ㕆㕚敜㕚砤怹嗶ြᙐ穞౉絙㡞ᵔ埱ᵐՃ絟⥍ᩝᵌՓᵔ䥈ू楏ᵊ楂織͖楂允硎ड़ᕎ忲ᕁい秹ᕑϠ⍝俼⡚᥎巴澤䍒ⵑ嵀䍓婒䍚䍘䍟栢䠸毼䍆䡒䍔⨢៶浑問䥋ㅁ௴奋㥉䍟ㅁ乏㥝浃䍍㉋䍑⁖㵐㕞㵖幕䅋⌺㹈ๆ⍓汊砫╁絉摁䕊⡜ፘፏ͑ṝ䕏捚澢፛珳廥䥃嵞Ł⣹卆䍏嵓ㅄ桅啈㵏ㅝ啒╟⿫啝㙌㩈祁奄祋ፗ䍛濥捂ً%9畖㠪槡棰塑䨨䧹畓䨿畘㹕㕖㕟䅋╛ٙⅉ橈卙⑗㕅๓祍⍗䵅絓⍍絙ᵘㅓ絝敛絟౐硏絀兜楏敎Նᑐᕐ嵘ᕊ捉ᑆ捊͂ᕒ嵍楖⯩捇槦㍗ᕎ燫ࡓ䛣卌㥖卌慑#协盼㿳䙚㙋ᥓ峩୛㠾慅≛䥎济䍊㟡䍁ፘ㵗ṙፍ浈ᅃ浘㍄幄ᅇ䍂幕ੇ䱖煐⻺峰恁䭕᱌爰恅䭐區絘獒⹌博塆ᵛ祂偊῱敚獓౎獏⍛⩇ⵋ教獘捍獔捀ᕜो獌͘嵅Տ獝Վ捐୊ᕋ硝䱗Տ硍先䷫॔ェॄ䕀ㅂт䕘楀姺䕘㿶䕖㨾䕂䥒୊⻽ୃ੆୚穀㟾歆㷴員昿廽嵝呍午⊽歞秳升୛午㑎ፓ㥗ㅒ桄㵇穌㵚╂㵝乗啇灁╒㍚䭉矶䭐䕞䭊瑉䭚㓭䭅ၓᭅ✬㹇姥ࡁᕋᙏ乀畓䭖⍑䵏奜獟䭕㹕絇⥕⩇⍍敔⭛ᅃᵟ煛故獇ᵐ͟ᵓ獎毡⭕硂͔嵞ॕ⭎兎͚ᕁ俫⭓䱊䭏⭊婗ै歀䥒䕟戼歎ѐख़₺歍捎嵝ӷ歆緢屝牎婈⓷䈣歛珻㿬ᵔፚ戠筙㥊ፃㅉ啖ፆ㟩浑ፀ㍘䭈㍕ፆ᭎╜㍞ᭊ䭙䅕奖㕔㛲٘߮ᯬㇳ恔ᠰ曨`爱癔獊ṅ㭛͓䛤筙䕏้歄䣲݋䕌ሧᐳ栣搳ေ栫㛨筅刱݁ⱅ݄揷嵀ᭂ筇単᭚筐䭚桎筜⟪᭝䍑筊㵃ፈ䁕筘払奋珦摞簡㍙ᠾ澯⁕㍖懪瑃㍜ూ⍂䷮㙓捂䠴十煏⅌ݐ㥗亳ݙݕݍі䥋㭞䥞୒燢❂昫滺⹓᥀෶怠׷ݚፄ╗卑䍘䝇ⱅ䍏Ŝ䝆੔㍖᭖䅁᭍筗ፌ廵仳㯥ᙓ╞♏䙐ݚ∼⑊ᵁ㹂卆㻹❑歔慅㻹❐処绥ୀ෨嗡啜筆ፀ䝊筕啟卜᭙兒᭜䭀ᅄ祄杝乌李䝛ⱨ栲ىذ孏⹖㕝偁幀娥ਧ၈栿槬怸䩔ݐ籜ݝӠᝈ啄慍䕎ୈ嗹緷珥❍❵᯿歓❀㵛❀䭜ᝈ䭕浞答䭍ፋ浙筇浖䝑矨⡆ᳶਡ㕘孙杘❘坔❞Ꭱ坃杒坞坖址◭徿㐽ݑ#䅗俱坈ᝋ❐䝌ᝌ᭝坟❅ፋ坒䝓䍗坛䍇⭛ፋ䑛᭜‬䩇僢睗株睈址ŕ㭗亵㝙䷳㭉嵚戹睛珵告ㅙ㝋睓橐᝘╙坋㝏升㝄䝃坌䝚ᝌ䭟慚㵓፟坚煝元੎煋⁁癀牑♃ᝄ獇ᙁ㕟㍋噁㹂孁⩀⭚孕ⵗ⥎孁偋絟⍇絀䱅孊⭗ᵂ篶⭚楂捖硜͚捒ͅ⭙䱞捋ᑕॄ㭂积Պ㿤呜୞䷲䥝盨ⱊㅜ坆ㅄ济卑7睃੃㛢䠵ㅇ睆⽀♃❃㝐པ᝘ག套㝂᭕䍐材幃㙉筏啑奖ཛྷ祆煅᭕奒ٖ㕘݋☣㕓᝟汞杙⥕๜字䭞⩅㹝ⵊ獆孝絖獗⍚杌⭉孂⭒՛ᵀ͊ᑈ͌ॎ佞⭒捑佗獙佖念位⭁捇ᤧՋ佛⭟՗䱕杗亭稺䥇捃牜ⱉɒ祜⺧⾮坄䣷Ὕ仡ᐽⓦ囦Ḥ怩ȿ䳩໿㳤潂〩厦㣭样὞㣵吴ᆼ磥ỵ㟰缭᳦歙ю擠彃὚户Ὃ滮绬䍆晛歐Ự㽂⛲ᠥ/㰦␨彌$彍䨬彑糲瓳湒㡉⛹声䇱⯲䳪彂㓲䈤擱爹Ὁ䰽㽗捞ୌ㽙緼旭仹㝚㠬罂⛹㽆*㡏ྦ㡊罋搲㽝吲⛪䳥⏡睄坏䱱罗彅刲罈槳滣燷䕘㽍䥗䧫ᕎ哢㽏㰶ల彉ሿ㽊ᨫᕛ㭑%Т啔哴/杍❵Ò凳㽚䳪盢䇰㠹䧱牑2㧯ᓣÁÔ<⺫∭Ä䣢䃗݅ᐸ⨪利ᐭ桑䨴栥⫧㳩໢㣳⁄糢䇢系ǭ栫∱归᝷罸彽惴⃭煪狧┧嘾䋲㛧ၥ稻ᛡ䣨㧮㭶ࣰ❳彙ࣹ⧢೼䀭㓴浅别∼䃂䃙㝖⊰╖䃖਻!䃓䇹䃛㳴‹◮㠣䈾်◻娢归䳽䃈㯳䃑盻䃈条㸶⊿䃚佪ô彿䂭眢⃎堢‪⃘澦⃌噘日ᔳ嵻䫧噕⃌⓿⃇罏❼⺠$䞿ᗈ撰傀屜Ҁ宆棠徾淄榀冠඀宀堘Ŭ滰懩℅抜恸Ⴄ櫬濩∠Ұ娀傲╊ठ溒攸ϢஸΤᰎ℘⍢਻°妘䎰⣌昢拒⋐柡愰壀尖֣ᘬ殉曀媰地咰幎䀠L䡾Ⓡᡶ䡷⁼び%䡶ひ઄ԥぷ#ぴ娨⡹窍s⚊⡶瘿⤩ࠫʉ⡼㏂'᡼䴌ᡳ⺷䪲厍ࡷ㊈塷ࡷᡲ咊和宽咁ᎇᬻ縥偄熊沶.簠̈䪅篨㊂㼀䤣|偸⟧䤣ုᜆኁ硴㾱硺硶硼u吵沇ѻ咅硾䔣䡽噏硸Ѽ㡸㰢Ѳ㞈䤮羻⺱ចѳѷ㊍咃咀䁹⑶ᬾ䞌家䀮䞋咍噍爬䮄⤬㺊ㄷ䤬⅏水Ѽအ刴水箈⑴䤣恰ᄪ產懢摸璆↬璌皨䲁ඬ㟬䲇碢琪ఠ㚀䆋偣碢摱ᚶ⿯璀紭欪偏ဣᆀӁࠠ傇爧泣吮☧㉨㐮㟪㐡ာ㊁ါ⺃榄溋ࠣ␢冃憊欤戀䈬䄁狈㑺䲍㺯ಃ榬ī睋縠䂅䂡㑼ऍ㑳徻㑲Ⴝ素瑴瑵憂瑲䈢‭笽৊≅瑱ʫ㡱ֺᏎހ㮇䪀摱偾ឳ䱾ẃ媂紹溷ẋ⪀炻眀ణ฿⊉ᴡ爧䢌䠧唎㟣䪆〩㨫硸℄決ᰫ硽噌ᰮ䴮ᮁ☧㤮㡰弦Ẅ㳅滊ᡷ斎Ⱶ䱱Ⅸᱻ䱷ֹ᱾ᝮ摉⁵咇ᱴ摼獂攥с抆㡻坭摵⠪災|⑷㡶䎂䀯ޏ㸦偸屰䁶告⪎怠ာ宱㱱ᎍ噂屳␊㡷ʁ屷怦山㺃欰㱸Ω偽㱴㾽㱻ᱱ⢬宷ഠԊ廉倬⤮᪂羏ᬃʃ汿'礡ᠮ㨤籹爥म㾀ɶὣ⾊縯焯礣翅ῄၸ痋炎ႆ矎碫桳ↇണ埨㟡氥䨡ဥɷ〯с⌦䱿枿屷焧䪀ɴ㾰ɰᾰబ庿᱾Ⓧо؈ɿ和ɺɻ⧯摾㨯䁿昵 扱Ⅵ找扷ࡱቼ樰┆Ⱓ洌宴᮴ᴇ⪉⾲ɵ㮎ᑹ⠯⚍㤭摿汱䤨剺琦ᑿ䰮ҏ憉ᑰ䲋偪玧ᑰ̭欨呾㰯ƀǤ喦呸㉱呱ဥ呱ྫ味ጩ瑴㑼₊㑷妢౻带౱䀧〡౸縡ိ౼瑻ࠪ瑰䱱瑵ׂ䱲ᗂ䄫瑹䜯瑵牴౻㴫牵㑳㑷㑵౼予瑶ੱ੾瑰వ⋃੺溃欷搦ቴ昧創ᱶ収⩸䡶犌䑸縺ㆀ䡽犂儺䜈ふ⤢恱ぴ爰ȧ⾺ 橱׬⯩ᚂ悊⍀毀ᝊ仆ၷ欯灰నࡳ஍ၴ㜫ၾࡶ呮☤媏᾽级ᴣ桦኉ᡰ䁳橽稀橳⩴Ⱳᾴ߭婱ㆧ⪌橾䡺橾びਡ橼ᑽ⡰⨫⡷⯌㟄᩽᥃⍊᩽㜮᩽紤ࡰ索ࡷ䔇ၰ㮌曠婰汽摊氭嶧ᴭኆ婱⩲⒀㩽稃ᡳ婺撲䑴ᅩٸ㩰炼㩼塾決喁㩶灱䤩婳㩰᩸୏㩷罈穷妧灶缩ၵ᩼ࡳ᩺ࡵ㔇᩸૫穴ઍ尠ٱ玢婳⌇䪄硰䁷ٱټ⪏ᡰ咉ٸ橺؈䙱䡶橾㩺ᐹ橶暆琡䙲懯橲族⯅䏀े䙴喠♰̤♷ᐭ᩾攫᩸撏ᩲ䘇穴婸ٿ䪊婸硺ٵ咉晲⪆ठ 㜺䆸⼺䑖⾆⨱♖ⵖ⽖ⶃ燜睲㔏〳伆佧஄琬˖⭖ⷶ⽄厖⽖⼷⟈͐͐ыす֝਱☖〖⽁ǿ䩠ݕώ焮ⴛ㎛䦉ڮ⨖⨴ㆾ吮⹌ⵑ㐴㉄٪㙠˂ݢ㍮⹻㕊䱠ͮ⡮⹨ܻਲʠό⩮⡁Ġ⵮⵨Ɏ⨒Ŏ⭎⤠î⸠ˮ⸇␴㇎⫼ώ⦮⩟䶎⹎⤒όⱎ⽒烠͎⯈㙮⯺⭱䖎⠾⿎Ⲏ⺎⾩朾⩔琾ⴎ⮨ⶾ⸰Ўⵊ㖎ⶬ䈾⡄ㄾⳎ⨧捾⣨䒾⼮ⳮ⪮⻎⽾⡾⡠ⷾ⫤䅾⬩;⻬㘀瘎⠮⣎⦦⫎⹨Ղෞⵎ⽮⡞⪎⩞⺞⧞ⷬ㟎⽇㜷仞⠬㘞⼙璬㟞⨮⵮⥌㞞⠪ⶔҮⴃ㔡ⷮ⳰⿮ⲡ⼷⎴ۨČЉàޱѱݎ⼡⨧敡⽡⸰ˡ⪡⫁ўⴃ㟡ⳗс⡱՞ⶳ佁⣡⩁⥡⩐ࠉއ⇉஠Ɂ⧡⥮⯡ⲁ⾠ځ⣑ඁ⫁⬮⺡ⷴھ⼉δ́⮠ȁ⿂㎁Ⲱ玨ⴱ⪁⹏㘁⿁ⵊ㖱⾠΁⸾⢞⯊ⴁ〉ʱ⪾⯎癱Ⰱ⻡⺱⡠⯱ⱱ⬩⬡⤁⭱䍑⠱⥁⤪㝢㋑ⱑⶳ䭑⼷⑨ݑⴾ⻑Ƒ⻑ⶔב⸇ℑ⢑⯮⦑⼷〉ⶑ⻾⭱䈩ⴑⰆ⯎猩Ⱁⱡ⨩Ⱙ⸩Ⲟ⨧枨فⶔؘ⽢㉩⡡⼷䩩⼷Ⅺτ⳾⽱⠥ୱ䇩⹩⢮。ώ牉⣩⮥䩉⫺㝉⭱ⷡ⭱䆰݉⢎⡞ⶡ⽢ら⨂ہ⯮⮉⣵ࠄ獠ީ⣱Ⲡ义⦦δބÀˈĢ⸱Ӱ˼⹉Ҁى֦Íฉ⣉⤴瘉⼷⎨ր疨tހ瞁⮑⦉չⱨݹ⳹⪉ⰱ⮕Ѯ⤠ɐɄʈɄ Ĳሥ❖娧Ⓣ&搢ሦ䨢ሤ搢ሠ\"䤲ɰ㤲ʧᒠ8Ĳ̄Ĳ¸ĲʲĲ ɉडᔣⴠ๶籵模ठ!咩Ʃ䲩池Ȅ池 Õੑ㴉㭋筊ᵋࡊ㣊ᭋ彜壽䏼孊⅊曳停Ⓥ݊⑊夣ై□₀䒠ލಫ檒ᆜ୊‡♲†㌌繀ᔽ㙭ᚭ⡽嚡偫Წᗭ㡀伍槫凬Ẳ㾼䒡㨣́᤼ᓋ箽䀼ࠫ䓊㭼噣ᮡᒡ฽厠⁽㕊ᙋ噀橁牡⫊ী⁼哋嵀潊瞠䒡焠瀠ۋṁዡ⤡侫嚡Ṁ第潊珃嚠໊繁⤡溒†㨠␍嚠☠哱㤡㚠ًᝊ冠壋煘㫊咠櫊ۋ翪烒⇊立櫋ᾒ⫊䘍碫᫋孊ጒ燊⎢᧪婁䛋繡䶡⛋曋㘠始㛋倠㩢‡囋ೀ繀盋潊០ލ今笭⻊⥀涍滋橬宠ᅡË⬬ඃ罊绊ޡⷋ嚠ǋᩭⷋ勋䇊⧊✫克挒凋燋炓璬᛫囲㱫煀㺍⠼⠍ᠼ䪲紭仫䔙㴈䀽㊬ࠪ㉪㚡ᢂᱪભ圭⎳ᠪ沴〜ਁ熃傪㚌䉓㫌俑ᤍ
... [48531 more characters cut, run the example to see the whole response]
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
{"type":"response-file-analysis","format":"json","id":"1","results":{"parse":{"files":[{"parsed":"[1,1,1,6,7,0,\"expr\",false,\"x <- 1\"],[1,1,1,1,1,3,\"SYMBOL\",true,\"x\"],[1,1,1,1,3,7,\"expr\",false,\"x\"],[1,3,1,4,2,7,\"LEFT_ASSIGN\",true,\"<-\"],[1,6,1,6,4,5,\"NUM_CONST\",true,\"1\"],[1,6,1,6,5,7,\"expr\",false,\"1\"],[2,1,2,5,16,0,\"expr\",false,\"x + 1\"],[2,1,2,1,10,12,\"SYMBOL\",true,\"x\"],[2,1,2,1,12,16,\"expr\",false,\"x\"],[2,3,2,3,11,16,\"'+'\",true,\"+\"],[2,5,2,5,13,14,\"NUM_CONST\",true,\"1\"],[2,5,2,5,14,16,\"expr\",false,\"1\"]","filePath":"/tmp/tmp-3148344-h07FGU4EsxRC-.R"}],".meta":{}},"normalize":{"ast":{"type":"RProject","files":[{"root":{"type":"RExpressionList","children":[{"type":"RBinaryOp","location":[1,3,1,4],"lhs":{"type":"RSymbol","location":[1,1,1,1],"content":"x","lexeme":"x","info":{"fullRange":[1,1,1,1],"adToks":[],"id":0,"parent":2,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-3148344-h07FGU4EsxRC-.R"}},"rhs":{"location":[1,6,1,6],"lexeme":"1","info":{"fullRange":[1,6,1,6],"adToks":[],"id":1,"parent":2,"role":"bin-r","index":1,"nest":0,"file":"/tmp/tmp-3148344-h07FGU4EsxRC-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,1,1,6],"adToks":[],"id":2,"parent":6,"nest":0,"file":"/tmp/tmp-3148344-h07FGU4EsxRC-.R","index":0,"role":"el-c"}},{"type":"RBinaryOp","location":[2,3,2,3],"lhs":{"type":"RSymbol","location":[2,1,2,1],"content":"x","lexeme":"x","info":{"fullRange":[2,1,2,1],"adToks":[],"id":3,"parent":5,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-3148344-h07FGU4EsxRC-.R"}},"rhs":{"location":[2,5,2,5],"lexeme":"1","info":{"fullRange":[2,5,2,5],"adToks":[],"id":4,"parent":5,"role":"bin-r","index":1,"nest":0,"file":"/tmp/tmp-3148344-h07FGU4EsxRC-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"operator":"+","lexeme":"+","info":{"fullRange":[2,1,2,5],"adToks":[],"id":5,"parent":6,"nest":0,"file":"/tmp/tmp-3148344-h07FGU4EsxRC-.R","index":1,"role":"el-c"}}],"info":{"adToks":[],"id":6,"nest":0,"file":"/tmp/tmp-3148344-h07FGU4EsxRC-.R","role":"root","index":0}},"filePath":"/tmp/tmp-3148344-h07FGU4EsxRC-.R"}],"info":{"id":7}},".meta":{}},"dataflow":{"unknownReferences":[],"in":[{"nodeId":2,"name":"<-","type":2},{"nodeId":5,"name":"+","type":2}],"out":[{"nodeId":0,"name":"x","type":4,"definedAt":2,"value":[1]}],"environment":{"level":0,"current":{"id":1663,"parent":"<BuiltInEnvironment>","memory":[["x",[{"nodeId":0,"name":"x","type":4,"definedAt":2,"value":[1]}]],["#sink:output",[{"nodeId":5,"name":"#sink:output","type":4,"definedAt":5,"cds":[]}]]],"globalEnv":true}},"graph":{"rootVertices":[1,0,2,3,4,5],"vertexInformation":[[1,{"tag":"value","id":1}],[0,{"tag":"vdef","id":0,"source":[1]}],[2,{"tag":"fcall","id":2,"name":"<-","onlyBuiltin":true,"args":[{"nodeId":0,"type":32},{"nodeId":1,"type":32}],"origin":["builtin:assign"]}],[3,{"tag":"use","id":3}],[4,{"tag":"value","id":4}],[5,{"tag":"fcall","id":5,"name":"+","onlyBuiltin":true,"args":[{"nodeId":3,"type":32},{"nodeId":4,"type":32}],"origin":["builtin:d"]}]],"edgeInformation":[[2,[[1,{"types":65}],[0,{"types":72}],["built-in:<-",{"types":5}],[3,{"types":4096}]]],[1,[[0,{"types":4096}]]],[0,[[2,{"types":4098}],[1,{"types":2}]]],[5,[[3,{"types":65}],[4,{"types":65}],["built-in:+",{"types":5}]]],[3,[[0,{"types":1}],[4,{"types":4096}]]],[4,[[5,{"types":4096}]]]],"_unknownSideEffects":[],"_ambientAccess":[[5,{"reads":["#options","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}]]},"entryPoint":2,"cfgEntry":1,"exitPoints":[{"type":0,"nodeId":5}],"hooks":[],".meta":{}}}}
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
{"type":"response-slice","id":"2","results":{"slice":{"timesHitThreshold":0,"result":[3,0,2,1],"slicedFor":[3,3],"freeNames":[],".meta":{}},"reconstruct":{"code":"x <- 1\nx","files":[{"path":"/tmp/tmp-3148344-h07FGU4EsxRC-.R","code":"x <- 1\nx"}],"linesWithAutoSelected":0,".meta":{}}}}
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
{"type":"response-file-analysis","format":"json","id":"1","results":{"parse":{"files":[{"parsed":"[1,1,1,15,10,0,\"expr\",false,\"library(ggplot)\"],[1,1,1,7,1,3,\"SYMBOL_FUNCTION_CALL\",true,\"library\"],[1,1,1,7,3,10,\"expr\",false,\"library\"],[1,8,1,8,2,10,\"'('\",true,\"(\"],[1,9,1,14,4,6,\"SYMBOL\",true,\"ggplot\"],[1,9,1,14,6,10,\"expr\",false,\"ggplot\"],[1,15,1,15,5,10,\"')'\",true,\")\"],[2,1,2,14,23,0,\"expr\",false,\"library(dplyr)\"],[2,1,2,7,14,16,\"SYMBOL_FUNCTION_CALL\",true,\"library\"],[2,1,2,7,16,23,\"expr\",false,\"library\"],[2,8,2,8,15,23,\"'('\",true,\"(\"],[2,9,2,13,17,19,\"SYMBOL\",true,\"dplyr\"],[2,9,2,13,19,23,\"expr\",false,\"dplyr\"],[2,14,2,14,18,23,\"')'\",true,\")\"],[3,1,3,14,36,0,\"expr\",false,\"library(readr)\"],[3,1,3,7,27,29,\"SYMBOL_FUNCTION_CALL\",true,\"library\"],[3,1,3,7,29,36,\"expr\",false,\"library\"],[3,8,3,8,28,36,\"'('\",true,\"(\"],[3,9,3,13,30,32,\"SYMBOL\",true,\"readr\"],[3,9,3,13,32,36,\"expr\",false,\"readr\"],[3,14,3,14,31,36,\"')'\",true,\")\"],[5,1,5,25,42,-59,\"COMMENT\",true,\"# read data with read_csv\"],[6,1,6,28,59,0,\"expr\",false,\"data <- read_csv('data.csv')\"],[6,1,6,4,45,47,\"SYMBOL\",true,\"data\"],[6,1,6,4,47,59,\"expr\",false,\"data\"],[6,6,6,7,46,59,\"LEFT_ASSIGN\",true,\"<-\"],[6,9,6,28,57,59,\"expr\",false,\"read_csv('data.csv')\"],[6,9,6,16,48,50,\"SYMBOL_FUNCTION_CALL\",true,\"read_csv\"],[6,9,6,16,50,57,\"expr\",false,\"read_csv\"],[6,17,6,17,49,57,\"'('\",true,\"(\"],[6,18,6,27,51,53,\"STR_CONST\",true,\"'data.csv'\"],[6,18,6,27,53,57,\"expr\",false,\"'data.csv'\"],[6,28,6,28,52,57,\"')'\",true,\")\"],[7,1,7,30,76,0,\"expr\",false,\"data2 <- read_csv('data2.csv')\"],[7,1,7,5,62,64,\"SYMBOL\",true,\"data2\"],[7,1,7,5,64,76,\"expr\",false,\"data2\"],[7,7,7,8,63,76,\"LEFT_ASSIGN\",true,\"<-\"],[7,10,7,30,74,76,\"expr\",false,\"read_csv('data2.csv')\"],[7,10,7,17,65,67,\"SYMBOL_FUNCTION_CALL\",true,\"read_csv\"],[7,10,7,17,67,74,\"expr\",false,\"read_csv\"],[7,18,7,18,66,74,\"'('\",true,\"(\"],[7,19,7,29,68,70,\"STR_CONST\",true,\"'data2.csv'\"],[7,19,7,29,70,74,\"expr\",false,\"'data2.csv'\"],[7,30,7,30,69,74,\"')'\",true,\")\"],[9,1,9,17,98,0,\"expr\",false,\"m <- mean(data$x)\"],[9,1,9,1,81,83,\"SYMBOL\",true,\"m\"],[9,1,9,1,83,98,\"expr\",false,\"m\"],[9,3,9,4,82,98,\"LEFT_ASSIGN\",true,\"<-\"],[9,6,9,17,96,98,\"expr\",false,\"mean(data$x)\"],[9,6,9,9,84,86,\"SYMBOL_FUNCTION_CALL\",true,\"mean\"],[9,6,9,9,86,96,\"expr\",false,\"mean\"],[9,10,9,10,85,96,\"'('\",true,\"(\"],[9,11,9,16,91,96,\"expr\",false,\"data$x\"],[9,11,9,14,87,89,\"SYMBOL\",true,\"data\"],[9,11,9,14,89,91,\"expr\",false,\"data\"],[9,15,9,15,88,91,\"'$'\",true,\"$\"],[9,16,9,16,90,91,\"SYMBOL\",true,\"x\"],[9,17,9,17,92,96,\"')'\",true,\")\"],[10,1,10,8,110,0,\"expr\",false,\"print(m)\"],[10,1,10,5,101,103,\"SYMBOL_FUNCTION_CALL\",true,\"print\"],[10,1,10,5,103,110,\"expr\",false,\"print\"],[10,6,10,6,102,110,\"'('\",true,\"(\"],[10,7,10,7,104,106,\"SYMBOL\",true,\"m\"],[10,7,10,7,106,110,\"expr\",false,\"m\"],[10,8,10,8,105,110,\"')'\",true,\")\"],[12,1,14,20,158,0,\"expr\",false,\"data %>%\\n\\tggplot(aes(x = x, y = y)) +\\n\\tgeom_point()\"],[12,1,13,33,149,158,\"expr\",false,\"data %>%\\n\\tggplot(aes(x = x, y = y))\"],[12,1,12,4,116,118,\"SYMBOL\",true,\"data\"],[12,1,12,4,118,149,\"expr\",false,\"data\"],[12,6,12,8,117,149,\"SPECIAL\",true,\"%>%\"],[13,9,13,33,147,149,\"expr\",false,\"ggplot(aes(x = x, y = y))\"],[13,9,13,14,120,122,\"SYMBOL_FUNCTION_CALL\",true,\"ggplot\"],[13,9,13,14,122,147,\"expr\",false,\"ggplot\"],[13,15,13,15,121,147,\"'('\",true,\"(\"],[13,16,13,32,142,147,\"expr\",false,\"aes(x = x, y = y)\"],[13,16,13,18,123,125,\"SYMBOL_FUNCTION_CALL\",true,\"aes\"],[13,16,13,18,125,142,\"expr\",false,\"aes\"],[13,19,13,19,124,142,\"'('\",true,\"(\"],[13,20,13,20,126,142,\"SYMBOL_SUB\",true,\"x\"],[13,22,13,22,127,142,\"EQ_SUB\",true,\"=\"],[13,24,13,24,128,130,\"SYMBOL\",true,\"x\"],[13,24,13,24,130,142,\"expr\",false,\"x\"],[13,25,13,25,129,142,\"','\",true,\",\"],[13,27,13,27,134,142,\"SYMBOL_SUB\",true,\"y\"],[13,29,13,29,135,142,\"EQ_SUB\",true,\"=\"],[13,31,13,31,136,138,\"SYMBOL\",true,\"y\"],[13,31,13,31,138,142,\"expr\",false,\"y\"],[13,32,13,32,137,142,\"')'\",true,\")\"],[13,33,13,33,143,147,\"')'\",true,\")\"],[13,35,13,35,148,158,\"'+'\",true,\"+\"],[14,9,14,20,156,158,\"expr\",false,\"geom_point()\"],[14,9,14,18,151,153,\"SYMBOL_FUNCTION_CALL\",true,\"geom_point\"],[14,9,14,18,153,156,\"expr\",false,\"geom_point\"],[14,19,14,19,152,156,\"'('\",true,\"(\"],[14,20,14,20,154,156,\"')'\",true,\")\"],[16,1,16,22,184,0,\"expr\",false,\"plot(data2$x, data2$y)\"],[16,1,16,4,163,165,\"SYMBOL_FUNCTION_CALL\",true,\"plot\"],[16,1,16,4,165,184,\"expr\",false,\"plot\"],[16,5,16,5,164,184,\"'('\",true,\"(\"],[16,6,16,12,170,184,\"expr\",false,\"data2$x\"],[16,6,16,10,166,168,\"SYMBOL\",true,\"data2\"],[16,6,16,10,168,170,\"expr\",false,\"data2\"],[16,11,16,11,167,170,\"'$'\",true,\"$\"],[16,12,16,12,169,170,\"SYMBOL\",true,\"x\"],[16,13,16,13,171,184,\"','\",true,\",\"],[16,15,16,21,179,184,\"expr\",false,\"data2$y\"],[16,15,16,19,175,177,\"SYMBOL\",true,\"data2\"],[16,15,16,19,177,179,\"expr\",false,\"data2\"],[16,20,16,20,176,179,\"'$'\",true,\"$\"],[16,21,16,21,178,179,\"SYMBOL\",true,\"y\"],[16,22,16,22,180,184,\"')'\",true,\")\"],[17,1,17,24,209,0,\"expr\",false,\"points(data2$x, data2$y)\"],[17,1,17,6,188,190,\"SYMBOL_FUNCTION_CALL\",true,\"points\"],[17,1,17,6,190,209,\"expr\",false,\"points\"],[17,7,17,7,189,209,\"'('\",true,\"(\"],[17,8,17,14,195,209,\"expr\",false,\"data2$x\"],[17,8,17,12,191,193,\"SYMBOL\",true,\"data2\"],[17,8,17,12,193,195,\"expr\",false,\"data2\"],[17,13,17,13,192,195,\"'$'\",true,\"$\"],[17,14,17,14,194,195,\"SYMBOL\",true,\"x\"],[17,15,17,15,196,209,\"','\",true,\",\"],[17,17,17,23,204,209,\"expr\",false,\"data2$y\"],[17,17,17,21,200,202,\"SYMBOL\",true,\"data2\"],[17,17,17,21,202,204,\"expr\",false,\"data2\"],[17,22,17,22,201,204,\"'$'\",true,\"$\"],[17,23,17,23,203,204,\"SYMBOL\",true,\"y\"],[17,24,17,24,205,209,\"')'\",true,\")\"],[19,1,19,20,235,0,\"expr\",false,\"print(mean(data2$k))\"],[19,1,19,5,215,217,\"SYMBOL_FUNCTION_CALL\",true,\"print\"],[19,1,19,5,217,235,\"expr\",false,\"print\"],[19,6,19,6,216,235,\"'('\",true,\"(\"],[19,7,19,19,230,235,\"expr\",false,\"mean(data2$k)\"],[19,7,19,10,218,220,\"SYMBOL_FUNCTION_CALL\",true,\"mean\"],[19,7,19,10,220,230,\"expr\",false,\"mean\"],[19,11,19,11,219,230,\"'('\",true,\"(\"],[19,12,19,18,225,230,\"expr\",false,\"data2$k\"],[19,12,19,16,221,223,\"SYMBOL\",true,\"data2\"],[19,12,19,16,223,225,\"expr\",false,\"data2\"],[19,17,19,17,222,225,\"'$'\",true,\"$\"],[19,18,19,18,224,225,\"SYMBOL\",true,\"k\"],[19,19,19,19,226,230,\"')'\",true,\")\"],[19,20,19,20,231,235,\"')'\",true,\")\"]","filePath":"/tmp/tmp-3148344-4wQFOY0tkw4w-.R"}],".meta":{}},"normalize":{"ast":{"type":"RProject","files":[{"root":{"type":"RExpressionList","children":[{"type":"RFunctionCall","named":true,"location":[1,1,1,7],"lexeme":"library","functionName":{"type":"RSymbol","location":[1,1,1,7],"content":"library","lexeme":"library","info":{"fullRange":[1,1,1,15],"adToks":[],"id":0,"parent":3,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-3148344-4wQFOY0tkw4w-.R"}},"arguments":[{"type":"RArgument","location":[1,9,1,14],"lexeme":"ggplot","value":{"type":"RSymbol","location":[1,9,1,14],"content":"ggplot","lexeme":"ggplot","info":{"fullRange":[1,9,1,14],"adToks":[],"id":1,"parent":2,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-3148344-4wQFOY0tkw4w-.R"}},"info":{"fullRange":[1,9,1,14],"adToks":[],"id":2,"parent":3,"nest":0,"file":"/tmp/tmp-3148344-4wQFOY0tkw4w-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[1,1,1,15],"adToks":[],"id":3,"parent":90,"nest":0,"file":"/tmp/tmp-3148344-4wQFOY0tkw4w-.R","index":0,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[2,1,2,7],"lexeme":"library","functionName":{"type":"RSymbol","location":[2,1,2,7],"content":"library","lexeme":"library","info":{"fullRange":[2,1,2,14],"adToks":[],"id":4,"parent":7,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-3148344-4wQFOY0tkw4w-.R"}},"arguments":[{"type":"RArgument","location":[2,9,2,13],"lexeme":"dplyr","value":{"type":"RSymbol","location":[2,9,2,13],"content":"dplyr","lexeme":"dplyr","info":{"fullRange":[2,9,2,13],"adToks":[],"id":5,"parent":6,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-3148344-4wQFOY0tkw4w-.R"}},"info":{"fullRange":[2,9,2,13],"adToks":[],"id":6,"parent":7,"nest":0,"file":"/tmp/tmp-3148344-4wQFOY0tkw4w-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[2,1,2,14],"adToks":[],"id":7,"parent":90,"nest":0,"file":"/tmp/tmp-3148344-4wQFOY0tkw4w-.R","index":1,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[3,1,3,7],"lexeme":"library","functionName":{"type":"RSymbol","location":[3,1,3,7],"content":"library","lexeme":"library","info":{"fullRange":[3,1,3,14],"adToks":[],"id":8,"parent":11,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-3148344-4wQFOY0tkw4w-.R"}},"arguments":[{"type":"RArgument","location":[3,9,3,13],"lexeme":"readr","value":{"type":"RSymbol","location":[3,9,3,13],"content":"readr","lexeme":"readr","info":{"fullRange":[3,9,3,13],"adToks":[],"id":9,"parent":10,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-3148344-4wQFOY0tkw4w-.R"}},"info":{"fullRange":[3,9,3,13],"adToks":[],"id":10,"parent":11,"nest":0,"file":"/tmp/tmp-3148344-4wQFOY0tkw4w-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[3,1,3,14],"adToks":[],"id":11,"parent":90,"nest":0,"file":"/tmp/tmp-3148344-4wQFOY0tkw4w-.R","index":2,"role":"el-c"}},{"type":"RBinaryOp","location":[6,6,6,7],"lhs":{"type":"RSymbol","location":[6,1,6,4],"content":"data","lexeme":"data","info":{"fullRange":[6,1,6,4],"adToks":[],"id":12,"parent":17,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-3148344-4wQFOY0tkw4w-.R"}},"rhs":{"type":"RFunctionCall","named":true,"location":[6,9,6,16],"lexeme":"read_csv","functionName":{"type":"RSymbol","location":[6,9,6,16],"content":"read_csv","lexeme":"read_csv","info":{"fullRange":[6,9,6,28],"adToks":[],"id":13,"parent":16,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-3148344-4wQFOY0tkw4w-.R"}},"arguments":[{"type":"RArgument","location":[6,18,6,27],"lexeme":"'data.csv'","value":{"type":"RString","location":[6,18,6,27],"content":{"str":"data.csv","quotes":"'"},"lexeme":"'data.csv'","info":{"fullRange":[6,18,6,27],"adToks":[],"id":14,"parent":15,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-3148344-4wQFOY0tkw4w-.R"}},"info":{"fullRange":[6,18,6,27],"adToks":[],"id":15,"parent":16,"nest":0,"file":"/tmp/tmp-3148344-4wQFOY0tkw4w-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[6,9,6,28],"adToks":[],"id":16,"parent":17,"nest":0,"file":"/tmp/tmp-3148344-4wQFOY0tkw4w-.R","index":1,"role":"bin-r"}},"operator":"<-","lexeme":"<-","info":{"fullRange":[6,1,6,28],"adToks":[{"type":"RComment","location":[5,1,5,25],"lexeme":"# read data with read_csv","info":{"fullRange":[6,1,6,28],"adToks":[]}}],"id":17,"parent":90,"nest":0,"file":"/tmp/tmp-3148344-4wQFOY0tkw4w-.R","index":3,"role":"el-c"}},{"type":"RBinaryOp","location":[7,7,7,8],"lhs":{"type":"RSymbol","location":[7,1,7,5],"content":"data2","lexeme":"data2","info":{"fullRange":[7,1,7,5],"adToks":[],"id":18,"parent":23,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-3148344-4wQFOY0tkw4w-.R"}},"rhs":{"type":"RFunctionCall","named":true,"location":[7,10,7,17],"lexeme":"read_csv","functionName":{"type":"RSymbol","location":[7,10,7,17],"content":"read_csv","lexeme":"read_csv","info":{"fullRange":[7,10,7,30],"adToks":[],"id":19,"parent":22,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-3148344-4wQFOY0tkw4w-.R"}},"arguments":[{"type":"RArgument","location":[7,19,7,29],"lexeme":"'data2.csv'","value":{"type":"RString","location":[7,19,7,29],"content":{"str":"data2.csv","quotes":"'"},"lexeme":"'data2.csv'","info":{"fullRange":[7,19,7,29],"adToks":[],"id":20,"parent":21,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-3148344-4wQFOY0tkw4w-.R"}},"info":{"fullRange":[7,19,7,29],"adToks":[],"id":21,"parent":22,"nest":0,"file":"/tmp/tmp-3148344-4wQFOY0tkw4w-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[7,10,7,30],"adToks":[],"id":22,"parent":23,"nest":0,"file":"/tmp/tmp-3148344-4wQFOY0tkw4w-.R","index":1,"role":"bin-r"}},"operator":"<-","lexeme":"<-","info":{"fullRange":[7,1,7,30],"adToks":[],"id":23,"parent":90,"nest":0,"file":"/tmp/tmp-3148344-4wQFOY0tkw4w-.R","index":4,"role":"el-c"}},{"type":"RBinaryOp","location":[9,3,9,4],"lhs":{"type":"RSymbol","location":[9,1,9,1],"content":"m","lexeme":"m","info":{"fullRange":[9,1,9,1],"adToks":[],"id":24,"parent":32,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-3148344-4wQFOY0tkw4w-.R"}},"rhs":{"type":"RFunctionCall","named":true,"location":[9,6,9,9],"lexeme":"mean","functionName":{"type":"RSymbol","location":[9,6,9,9],"content":"mean","lexeme":"mean","info":{"fullRange":[9,6,9,17],"adToks":[],"id":25,"parent":31,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-3148344-4wQFOY0tkw4w-.R"}},"arguments":[{"type":"RArgument","location":[9,11,9,16],"lexeme":"data$x","value":{"type":"RAccess","location":[9,15,9,15],"lexeme":"$","accessed":{"type":"RSymbol","location":[9,11,9,14],"content":"data","lexeme":"data","info":{"fullRange":[9,11,9,14],"adToks":[],"id":26,"parent":29,"role":"acc","index":0,"nest":0,"file":"/tmp/tmp-3148344-4wQFOY0tkw4w-.R"}},"operator":"$","access":[{"type":"RArgument","location":[9,16,9,16],"lexeme":"x","value":{"type":"RSymbol","location":[9,16,9,16],"content":"x","lexeme":"x","info":{"fullRange":[9,16,9,16],"adToks":[],"id":27,"parent":28,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-3148344-4wQFOY0tkw4w-.R"}},"info":{"fullRange":[9,16,9,16],"adToks":[],"id":28,"parent":29,"nest":0,"file":"/tmp/tmp-3148344-4wQFOY0tkw4w-.R","index":1,"role":"idx-acc"}}],"info":{"fullRange":[9,11,9,16],"adToks":[],"id":29,"parent":30,"nest":0,"file":"/tmp/tmp-3148344-4wQFOY0tkw4w-.R","index":0,"role":"arg-v"}},"info":{"fullRange":[9,11,9,16],"adToks":[],"id":30,"parent":31,"nest":0,"file":"/tmp/tmp-3148344-4wQFOY0tkw4w-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[9,6,9,17],"adToks":[],"id":31,"parent":32,"nest":0,"file":"/tmp/tmp-3148344-4wQFOY0tkw4w-.R","index":1,"role":"bin-r"}},"operator":"<-","lexeme":"<-","info":{"fullRange":[9,1,9,17],"adToks":[],"id":32,"parent":90,"nest":0,"file":"/tmp/tmp-3148344-4wQFOY0tkw4w-.R","index":5,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[10,1,10,5],"lexeme":"print","functionName":{"type":"RSymbol","location":[10,1,10,5],"content":"print","lexeme":"print","info":{"fullRange":[10,1,10,8],"adToks":[],"id":33,"parent":36,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-3148344-4wQFOY0tkw4w-.R"}},"arguments":[{"type":"RArgument","location":[10,7,10,7],"lexeme":"m","value":{"type":"RSymbol","location":[10,7,10,7],"content":"m","lexeme":"m","info":{"fullRange":[10,7,10,7],"adToks":[],"id":34,"parent":35,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-3148344-4wQFOY0tkw4w-.R"}},"info":{"fullRange":[10,7,10,7],"adToks":[],"id":35,"parent":36,"nest":0,"file":"/tmp/tmp-3148344-4wQFOY0tkw4w-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[10,1,10,8],"adToks":[],"id":36,"parent":90,"nest":0,"file":"/tmp/tmp-3148344-4wQFOY0tkw4w-.R","index":6,"role":"el-c"}},{"type":"RBinaryOp","location":[13,35,13,35],"lhs":{"type":"RFunctionCall","named":true,"infixSpecial":true,"lexeme":"data %>%\n\tggplot(aes(x = x, y = y))","location":[12,6,12,8],"functionName":{"type":"RSymbol","location":[12,6,12,8],"lexeme":"%>%","content":"%>%","info":{"id":37,"parent":52,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-3148344-4wQFOY0tkw4w-.R"}},"arguments":[{"type":"RArgument","location":[12,1,12,4],"value":{"type":"RSymbol","location":[12,1,12,4],"content":"data","lexeme":"data","info":{"fullRange":[12,1,12,4],"adToks":[],"id":38,"parent":39,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-3148344-4wQFOY0tkw4w-.R"}},"lexeme":"data","info":{"id":39,"parent":52,"nest":0,"file":"/tmp/tmp-3148344-4wQFOY0tkw4w-.R","index":1,"role":"call-arg"}},{"type":"RArgument","location":[13,9,13,14],"value":{"type":"RFunctionCall","named":true,"location":[13,9,13,14],"lexeme":"ggplot","functionName":{"type":"RSymbol","location":[13,9,13,14],"content":"ggplot","lexeme":"ggplot","info":{"fullRange":[13,9,13,33],"adToks":[],"id":40,"parent":50,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-3148344-4wQFOY0tkw4w-.R"}},"arguments":[{"type":"RArgument","location":[13,16,13,32],"lexeme":"aes(x = x, y = y)","value":{"type":"RFunctionCall","named":true,"location":[13,16,13,18],"lexeme":"aes","functionName":{"type":"RSymbol","location":[13,16,13,18],"content":"aes","lexeme":"aes","info":{"fullRange":[13,16,13,32],"adToks":[],"id":41,"parent":48,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-3148344-4wQFOY0tkw4w-.R"}},"arguments":[{"type":"RArgument","location":[13,20,13,20],"lexeme":"x","name":{"type":"RSymbol","location":[13,20,13,20],"content":"x","lexeme":"x","info":{"fullRange":[13,20,13,20],"adToks":[],"id":42,"parent":44,"role":"arg-n","index":0,"nest":0,"file":"/tmp/tmp-3148344-4wQFOY0tkw4w-.R"}},"value":{"type":"RSymbol","location":[13,24,13,24],"content":"x","lexeme":"x","info":{"fullRange":[13,24,13,24],"adToks":[],"id":43,"parent":44,"role":"arg-v","index":1,"nest":0,"file":"/tmp/tmp-3148344-4wQFOY0tkw4w-.R"}},"info":{"fullRange":[13,20,13,20],"adToks":[],"id":44,"parent":48,"nest":0,"file":"/tmp/tmp-3148344-4wQFOY0tkw4w-.R","index":1,"role":"call-arg"}},{"type":"RArgument","location":[13,27,13,27],"lexeme":"y","name":{"type":"RSymbol","location":[13,27,13,27],"content":"y","lexeme":"y","info":{"fullRange":[13,27,13,27],"adToks":[],"id":45,"parent":47,"role":"arg-n","index":0,"nest":0,"file":"/tmp/tmp-3148344-4wQFOY0tkw4w-.R"}},"value":{"type":"RSymbol","location":[13,31,13,31],"content":"y","lexeme":"y","info":{"fullRange":[13,31,13,31],"adToks":[],"id":46,"parent":47,"role":"arg-v","index":1,"nest":0,"file":"/tmp/tmp-3148344-4wQFOY0tkw4w-.R"}},"info":{"fullRange":[13,27,13,27],"adToks":[],"id":47,"parent":48,"nest":0,"file":"/tmp/tmp-3148344-4wQFOY0tkw4w-.R","index":2,"role":"call-arg"}}],"info":{"fullRange":[13,16,13,32],"adToks":[],"id":48,"parent":49,"nest":0,"file":"/tmp/tmp-3148344-4wQFOY0tkw4w-.R","index":0,"role":"arg-v"}},"info":{"fullRange":[13,16,13,32],"adToks":[],"id":49,"parent":50,"nest":0,"file":"/tmp/tmp-3148344-4wQFOY0tkw4w-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[13,9,13,33],"adToks":[],"id":50,"parent":51,"nest":0,"file":"/tmp/tmp-3148344-4wQFOY0tkw4w-.R","index":0,"role":"arg-v"}},"lexeme":"ggplot","info":{"id":51,"parent":52,"nest":0,"file":"/tmp/tmp-3148344-4wQFOY0tkw4w-.R","index":2,"role":"call-arg"}}],"info":{"adToks":[],"id":52,"parent":55,"nest":0,"file":"/tmp/tmp-3148344-4wQFOY0tkw4w-.R","role":"bin-l"}},"rhs":{"type":"RFunctionCall","named":true,"location":[14,9,14,18],"lexeme":"geom_point","functionName":{"type":"RSymbol","location":[14,9,14,18],"content":"geom_point","lexeme":"geom_point","info":{"fullRange":[14,9,14,20],"adToks":[],"id":53,"parent":54,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-3148344-4wQFOY0tkw4w-.R"}},"arguments":[],"info":{"fullRange":[14,9,14,20],"adToks":[],"id":54,"parent":55,"nest":0,"file":"/tmp/tmp-3148344-4wQFOY0tkw4w-.R","index":1,"role":"bin-r"}},"operator":"+","lexeme":"+","info":{"fullRange":[12,1,14,20],"adToks":[],"id":55,"parent":90,"nest":0,"file":"/tmp/tmp-3148344-4wQFOY0tkw4w-.R","index":7,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[16,1,16,4],"lexeme":"plot","functionName":{"type":"RSymbol","location":[16,1,16,4],"content":"plot","lexeme":"plot","info":{"fullRange":[16,1,16,22],"adToks":[],"id":56,"parent":67,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-3148344-4wQFOY0tkw4w-.R"}},"arguments":[{"type":"RArgument","location":[16,6,16,12],"lexeme":"data2$x","value":{"type":"RAccess","location":[16,11,16,11],"lexeme":"$","accessed":{"t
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
