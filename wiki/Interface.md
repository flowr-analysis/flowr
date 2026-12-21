_<span title="an overview of flowR's interface">Generated</span> from '[wiki-interface.ts](https://github.com/flowr-analysis/flowr/tree/main/src/documentation/wiki-interface.ts "src/documentation/wiki-interface.ts")' on 2026-12-19, 20:20:46 UTC (v2.17.23, R v4.5.2), do not edit directly._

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
Query: absint (1 ms)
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
Query: linter (3 ms)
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
    "r": "4.5.2",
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
{"type":"hello","clientName":"client-0","versions":{"flowr":"2.17.23","r":"4.5.2","engine":"r-shell"}}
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
{"type":"response-file-analysis","format":"json","id":"1","results":{"parse":{"files":[{"parsed":"[1,1,1,6,7,0,\"expr\",false,\"x <- 1\"],[1,1,1,1,1,3,\"SYMBOL\",true,\"x\"],[1,1,1,1,3,7,\"expr\",false,\"x\"],[1,3,1,4,2,7,\"LEFT_ASSIGN\",true,\"<-\"],[1,6,1,6,4,5,\"NUM_CONST\",true,\"1\"],[1,6,1,6,5,7,\"expr\",false,\"1\"],[2,1,2,5,16,0,\"expr\",false,\"x + 1\"],[2,1,2,1,10,12,\"SYMBOL\",true,\"x\"],[2,1,2,1,12,16,\"expr\",false,\"x\"],[2,3,2,3,11,16,\"'+'\",true,\"+\"],[2,5,2,5,13,14,\"NUM_CONST\",true,\"1\"],[2,5,2,5,14,16,\"expr\",false,\"1\"]","filePath":"/private/var/folders/93/163001ln55l18fvhkw_5bkk40000gn/T/tmp-19375-fL92TH5s34gT-.R"}],".meta":{}},"normalize":{"ast":{"type":"RProject","files":[{"root":{"type":"RExpressionList","children":[{"type":"RBinaryOp","location":[1,3,1,4],"lhs":{"type":"RSymbol","location":[1,1,1,1],"content":"x","lexeme":"x","info":{"fullRange":[1,1,1,1],"adToks":[],"id":0,"parent":2,"role":"bin-l","index":0,"nest":0,"file":"/private/var/folders/93/163001ln55l18fvhkw_5bkk40000gn/T/tmp-19375-fL92TH5s34gT-.R"}},"rhs":{"location":[1,6,1,6],"lexeme":"1","info":{"fullRange":[1,6,1,6],"adToks":[],"id":1,"parent":2,"role":"bin-r","index":1,"nest":0,"file":"/private/var/folders/93/163001ln55l18fvhkw_5bkk40000gn/T/tmp-19375-fL92TH5s34gT-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,1,1,6],"adToks":[],"id":2,"parent":6,"nest":0,"file":"/private/var/folders/93/163001ln55l18fvhkw_5bkk40000gn/T/tmp-19375-fL92TH5s34gT-.R","index":0,"role":"el-c"}},{"type":"RBinaryOp","location":[2,3,2,3],"lhs":{"type":"RSymbol","location":[2,1,2,1],"content":"x","lexeme":"x","info":{"fullRange":[2,1,2,1],"adToks":[],"id":3,"parent":5,"role":"bin-l","index":0,"nest":0,"file":"/private/var/folders/93/163001ln55l18fvhkw_5bkk40000gn/T/tmp-19375-fL92TH5s34gT-.R"}},"rhs":{"location":[2,5,2,5],"lexeme":"1","info":{"fullRange":[2,5,2,5],"adToks":[],"id":4,"parent":5,"role":"bin-r","index":1,"nest":0,"file":"/private/var/folders/93/163001ln55l18fvhkw_5bkk40000gn/T/tmp-19375-fL92TH5s34gT-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"operator":"+","lexeme":"+","info":{"fullRange":[2,1,2,5],"adToks":[],"id":5,"parent":6,"nest":0,"file":"/private/var/folders/93/163001ln55l18fvhkw_5bkk40000gn/T/tmp-19375-fL92TH5s34gT-.R","index":1,"role":"el-c"}}],"info":{"adToks":[],"id":6,"nest":0,"file":"/private/var/folders/93/163001ln55l18fvhkw_5bkk40000gn/T/tmp-19375-fL92TH5s34gT-.R","role":"root","index":0}},"filePath":"/private/var/folders/93/163001ln55l18fvhkw_5bkk40000gn/T/tmp-19375-fL92TH5s34gT-.R"}],"info":{"id":7}},".meta":{}},"dataflow":{"unknownReferences":[],"in":[{"nodeId":2,"name":"<-","type":2},{"nodeId":5,"name":"+","type":2}],"out":[{"nodeId":0,"name":"x","type":4,"definedAt":2,"value":[1]}],"environment":{"level":0,"current":{"id":2098,"parent":"<BuiltInEnvironment>","memory":[["x",[{"nodeId":0,"name":"x","type":4,"definedAt":2,"value":[1]}]],["#sink:output",[{"nodeId":5,"name":"#sink:output","type":4,"definedAt":5,"cds":[]}]]],"globalEnv":true}},"graph":{"rootVertices":[1,0,2,3,4,5],"vertexInformation":[[1,{"tag":"value","id":1}],[0,{"tag":"vdef","id":0,"source":[1]}],[2,{"tag":"fcall","id":2,"name":"<-","onlyBuiltin":true,"args":[{"nodeId":0,"type":32},{"nodeId":1,"type":32}],"origin":["builtin:assign"]}],[3,{"tag":"use","id":3}],[4,{"tag":"value","id":4}],[5,{"tag":"fcall","id":5,"name":"+","onlyBuiltin":true,"args":[{"nodeId":3,"type":32},{"nodeId":4,"type":32}],"origin":["builtin:d"]}]],"edgeInformation":[[2,[[1,{"types":65}],[0,{"types":72}],["built-in:<-",{"types":5}],[3,{"types":4096}]]],[1,[[0,{"types":4096}]]],[0,[[2,{"types":4098}],[1,{"types":2}]]],[5,[[3,{"types":65}],[4,{"types":65}],["built-in:+",{"types":5}]]],[3,[[0,{"types":1}],[4,{"types":4096}]]],[4,[[5,{"types":4096}]]]],"_unknownSideEffects":[],"_ambientAccess":[[5,{"reads":["#options","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}]]},"entryPoint":2,"cfgEntry":1,"exitPoints":[{"type":0,"nodeId":5}],"hooks":[],".meta":{}}}}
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
{"type":"hello","clientName":"client-0","versions":{"flowr":"2.17.23","r":"4.5.2","engine":"r-shell"}}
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
{"id":"1","type":"error","fatal":false,"reason":"Error while analyzing file sample.R: GuardError: unable to parse R code (see the log for more information) for request {\"request\":\"text\",\"content\":\"x <-\"}}\n Report a Bug: https://github.com/flowr-analysis/flowr/issues/new?body=%3C!%2D%2D%20Please%20describe%20your%20issue%20in%20more%20detail%20below!%20%2D%2D%3E%0A%0A%0A%3C!%2D%2D%20Automatically%20generated%20issue%20metadata%2C%20please%20do%20not%20edit%20or%20delete%20content%20below%20this%20line%20%2D%2D%3E%0A%2D%2D%2D%0A%0AflowR%20version%3A%202.17.23%0Anode%20version%3A%20v24.10.0%0Anode%20arch%3A%20arm64%0Anode%20platform%3A%20darwin%0Amessage%3A%20%60unable%20to%20parse%20R%20code%20%28see%20the%20log%20for%20more%20information%29%20for%20request%20%7B%22request%22%3A%22text%22%2C%22content%22%3A%22x%20%3C%2D%22%7D%7D%60%0Astack%20trace%3A%0A%60%60%60%0A%20%20%20%20at%20guard%20%28%3C%3E%2Fsrc%2Futil%2Fassert.ts%3A125%3A9%29%0A%20%20%20%20at%20guardRetrievedOutput%20%28%3C%3E%2Fsrc%2Fr%2Dbridge%2Fretriever.ts%3A137%3A7%29%0A%20%20%20%20at%20%2FUsers%2Fnaomipanda%2FDesktop%2Funi%20neu%2Fflowr%2Fsrc%2Fr%2Dbridge%2Fretriever.ts%3A106%3A4%0A%20%20%20%20at%20processTicksAndRejections%20%28node%3Ainternal%2Fprocess%2Ftask_queues%3A105%3A5%29%0A%20%20%20%20at%20async%20Object.parseRequests%20%5Bas%20processor%5D%20%28%3C%3E%2Fsrc%2Fr%2Dbridge%2Fparser.ts%3A112%3A19%29%0A%20%20%20%20at%20async%20PipelineExecutor.nextStep%20%28%3C%3E%2Fsrc%2Fcore%2Fpipeline%2Dexecutor.ts%3A189%3A25%29%0A%20%20%20%20at%20async%20FlowrAnalyzerCache.stepTapeUntil%20%28%3C%3E%2Fsrc%2Fproject%2Fcache%2Fflowr%2Danalyzer%2Dcache.ts%3A131%3A4%29%0A%60%60%60%0A%0A%2D%2D%2D%0A%09"}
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
{"type":"hello","clientName":"client-0","versions":{"flowr":"2.17.23","r":"4.5.2","engine":"r-shell"}}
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
{"type":"response-file-analysis","format":"json","id":"1","cfg":{"graph":{"roots":[0,1,2,6,5,7,8,12,11,13,14,15,16,17,18,19,23,25,27,29,30,31],"vtxInfos":[[0,[2,0]],[1,[2,1]],[2,[2,2]],[6,[2,6]],[5,[2,5]],[7,[1,7]],[8,[2,8]],[12,[2,12]],[11,[2,11]],[13,[1,13]],[14,[2,14]],[15,[1,15]],[16,[2,16]],[17,[2,17]],[18,[2,18]],[19,[2,19]],[23,[2,23]],[25,[1,25]],[27,[2,27]],[29,[1,29]],[30,[2,30]],[31,[1,31]]],"bbChildren":[],"edgeInfos":[[2,[[6,{"id":15,"when":true}],[12,{"id":15,"when":false}]]],[0,[[1,0]]],[1,[[2,0]]],[7,[[8,0]]],[6,[[5,0]]],[5,[[7,0]]],[8,[[15,0]]],[15,[[17,0]]],[13,[[14,0]]],[12,[[11,0]]],[11,[[13,0]]],[14,[[15,0]]],[19,[[16,0]]],[18,[[19,0]]],[17,[[18,0]]],[25,[[27,0]]],[23,[[25,0]]],[29,[[30,0]]],[27,[[29,0]]],[30,[[16,0]]],[16,[[23,{"id":31,"when":true}],[31,{"id":31,"when":false}]]]],"mayHaveBasicBlocks":false},"entryPoints":[0],"exitPoints":[31],"returns":[],"breaks":[],"nexts":[]},"results":{"parse":{"files":[{"parsed":"[1,1,1,42,38,0,\"expr\",false,\"if(unknown > 0) { x <- 2 } else { x <- 5 }\"],[1,1,1,2,1,38,\"IF\",true,\"if\"],[1,3,1,3,2,38,\"'('\",true,\"(\"],[1,4,1,14,9,38,\"expr\",false,\"unknown > 0\"],[1,4,1,10,3,5,\"SYMBOL\",true,\"unknown\"],[1,4,1,10,5,9,\"expr\",false,\"unknown\"],[1,12,1,12,4,9,\"GT\",true,\">\"],[1,14,1,14,6,7,\"NUM_CONST\",true,\"0\"],[1,14,1,14,7,9,\"expr\",false,\"0\"],[1,15,1,15,8,38,\"')'\",true,\")\"],[1,17,1,26,22,38,\"expr\",false,\"{ x <- 2 }\"],[1,17,1,17,12,22,\"'{'\",true,\"{\"],[1,19,1,24,19,22,\"expr\",false,\"x <- 2\"],[1,19,1,19,13,15,\"SYMBOL\",true,\"x\"],[1,19,1,19,15,19,\"expr\",false,\"x\"],[1,21,1,22,14,19,\"LEFT_ASSIGN\",true,\"<-\"],[1,24,1,24,16,17,\"NUM_CONST\",true,\"2\"],[1,24,1,24,17,19,\"expr\",false,\"2\"],[1,26,1,26,18,22,\"'}'\",true,\"}\"],[1,28,1,31,23,38,\"ELSE\",true,\"else\"],[1,33,1,42,35,38,\"expr\",false,\"{ x <- 5 }\"],[1,33,1,33,25,35,\"'{'\",true,\"{\"],[1,35,1,40,32,35,\"expr\",false,\"x <- 5\"],[1,35,1,35,26,28,\"SYMBOL\",true,\"x\"],[1,35,1,35,28,32,\"expr\",false,\"x\"],[1,37,1,38,27,32,\"LEFT_ASSIGN\",true,\"<-\"],[1,40,1,40,29,30,\"NUM_CONST\",true,\"5\"],[1,40,1,40,30,32,\"expr\",false,\"5\"],[1,42,1,42,31,35,\"'}'\",true,\"}\"],[2,1,2,36,84,0,\"expr\",false,\"for(i in 1:x) { print(x); print(i) }\"],[2,1,2,3,41,84,\"FOR\",true,\"for\"],[2,4,2,13,53,84,\"forcond\",false,\"(i in 1:x)\"],[2,4,2,4,42,53,\"'('\",true,\"(\"],[2,5,2,5,43,53,\"SYMBOL\",true,\"i\"],[2,7,2,8,44,53,\"IN\",true,\"in\"],[2,10,2,12,51,53,\"expr\",false,\"1:x\"],[2,10,2,10,45,46,\"NUM_CONST\",true,\"1\"],[2,10,2,10,46,51,\"expr\",false,\"1\"],[2,11,2,11,47,51,\"':'\",true,\":\"],[2,12,2,12,48,50,\"SYMBOL\",true,\"x\"],[2,12,2,12,50,51,\"expr\",false,\"x\"],[2,13,2,13,49,53,\"')'\",true,\")\"],[2,15,2,36,81,84,\"expr\",false,\"{ print(x); print(i) }\"],[2,15,2,15,54,81,\"'{'\",true,\"{\"],[2,17,2,24,64,81,\"expr\",false,\"print(x)\"],[2,17,2,21,55,57,\"SYMBOL_FUNCTION_CALL\",true,\"print\"],[2,17,2,21,57,64,\"expr\",false,\"print\"],[2,22,2,22,56,64,\"'('\",true,\"(\"],[2,23,2,23,58,60,\"SYMBOL\",true,\"x\"],[2,23,2,23,60,64,\"expr\",false,\"x\"],[2,24,2,24,59,64,\"')'\",true,\")\"],[2,25,2,25,65,81,\"';'\",true,\";\"],[2,27,2,34,77,81,\"expr\",false,\"print(i)\"],[2,27,2,31,68,70,\"SYMBOL_FUNCTION_CALL\",true,\"print\"],[2,27,2,31,70,77,\"expr\",false,\"print\"],[2,32,2,32,69,77,\"'('\",true,\"(\"],[2,33,2,33,71,73,\"SYMBOL\",true,\"i\"],[2,33,2,33,73,77,\"expr\",false,\"i\"],[2,34,2,34,72,77,\"')'\",true,\")\"],[2,36,2,36,78,81,\"'}'\",true,\"}\"]","filePath":"/private/var/folders/93/163001ln55l18fvhkw_5bkk40000gn/T/tmp-19375-WnqH8UbnTNS3-.R"}],".meta":{}},"normalize":{"ast":{"type":"RProject","files":[{"root":{"type":"RExpressionList","children":[{"type":"RIfThenElse","condition":{"type":"RBinaryOp","location":[1,12,1,12],"lhs":{"type":"RSymbol","location":[1,4,1,10],"content":"unknown","lexeme":"unknown","info":{"fullRange":[1,4,1,10],"adToks":[],"id":0,"parent":2,"role":"bin-l","index":0,"nest":1,"file":"/private/var/folders/93/163001ln55l18fvhkw_5bkk40000gn/T/tmp-19375-WnqH8UbnTNS3-.R"}},"rhs":{"location":[1,14,1,14],"lexeme":"0","info":{"fullRange":[1,14,1,14],"adToks":[],"id":1,"parent":2,"role":"bin-r","index":1,"nest":1,"file":"/private/var/folders/93/163001ln55l18fvhkw_5bkk40000gn/T/tmp-19375-WnqH8UbnTNS3-.R"},"type":"RNumber","content":{"num":0,"complexNumber":false,"markedAsInt":false}},"operator":">","lexeme":">","info":{"fullRange":[1,4,1,14],"adToks":[],"id":2,"parent":15,"nest":1,"file":"/private/var/folders/93/163001ln55l18fvhkw_5bkk40000gn/T/tmp-19375-WnqH8UbnTNS3-.R","role":"if-c"}},"then":{"type":"RExpressionList","children":[{"type":"RBinaryOp","location":[1,21,1,22],"lhs":{"type":"RSymbol","location":[1,19,1,19],"content":"x","lexeme":"x","info":{"fullRange":[1,19,1,19],"adToks":[],"id":5,"parent":7,"role":"bin-l","index":0,"nest":1,"file":"/private/var/folders/93/163001ln55l18fvhkw_5bkk40000gn/T/tmp-19375-WnqH8UbnTNS3-.R"}},"rhs":{"location":[1,24,1,24],"lexeme":"2","info":{"fullRange":[1,24,1,24],"adToks":[],"id":6,"parent":7,"role":"bin-r","index":1,"nest":1,"file":"/private/var/folders/93/163001ln55l18fvhkw_5bkk40000gn/T/tmp-19375-WnqH8UbnTNS3-.R"},"type":"RNumber","content":{"num":2,"complexNumber":false,"markedAsInt":false}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,19,1,24],"adToks":[],"id":7,"parent":8,"nest":1,"file":"/private/var/folders/93/163001ln55l18fvhkw_5bkk40000gn/T/tmp-19375-WnqH8UbnTNS3-.R","index":0,"role":"el-c"}}],"grouping":[{"type":"RSymbol","location":[1,17,1,17],"content":"{","lexeme":"{","info":{"fullRange":[1,17,1,26],"adToks":[],"id":3,"parent":8,"role":"el-g","index":0,"nest":1,"file":"/private/var/folders/93/163001ln55l18fvhkw_5bkk40000gn/T/tmp-19375-WnqH8UbnTNS3-.R"}},{"type":"RSymbol","location":[1,26,1,26],"content":"}","lexeme":"}","info":{"fullRange":[1,17,1,26],"adToks":[],"id":4,"parent":8,"role":"el-g","index":0,"nest":1,"file":"/private/var/folders/93/163001ln55l18fvhkw_5bkk40000gn/T/tmp-19375-WnqH8UbnTNS3-.R"}}],"info":{"adToks":[],"id":8,"parent":15,"nest":1,"file":"/private/var/folders/93/163001ln55l18fvhkw_5bkk40000gn/T/tmp-19375-WnqH8UbnTNS3-.R","index":1,"role":"if-then"}},"location":[1,1,1,2],"lexeme":"if","info":{"fullRange":[1,1,1,42],"adToks":[],"id":15,"parent":32,"nest":1,"file":"/private/var/folders/93/163001ln55l18fvhkw_5bkk40000gn/T/tmp-19375-WnqH8UbnTNS3-.R","index":0,"role":"el-c"},"otherwise":{"type":"RExpressionList","children":[{"type":"RBinaryOp","location":[1,37,1,38],"lhs":{"type":"RSymbol","location":[1,35,1,35],"content":"x","lexeme":"x","info":{"fullRange":[1,35,1,35],"adToks":[],"id":11,"parent":13,"role":"bin-l","index":0,"nest":1,"file":"/private/var/folders/93/163001ln55l18fvhkw_5bkk40000gn/T/tmp-19375-WnqH8UbnTNS3-.R"}},"rhs":{"location":[1,40,1,40],"lexeme":"5","info":{"fullRange":[1,40,1,40],"adToks":[],"id":12,"parent":13,"role":"bin-r","index":1,"nest":1,"file":"/private/var/folders/93/163001ln55l18fvhkw_5bkk40000gn/T/tmp-19375-WnqH8UbnTNS3-.R"},"type":"RNumber","content":{"num":5,"complexNumber":false,"markedAsInt":false}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,35,1,40],"adToks":[],"id":13,"parent":14,"nest":1,"file":"/private/var/folders/93/163001ln55l18fvhkw_5bkk40000gn/T/tmp-19375-WnqH8UbnTNS3-.R","index":0,"role":"el-c"}}],"grouping":[{"type":"RSymbol","location":[1,33,1,33],"content":"{","lexeme":"{","info":{"fullRange":[1,33,1,42],"adToks":[],"id":9,"parent":14,"role":"el-g","index":0,"nest":1,"file":"/private/var/folders/93/163001ln55l18fvhkw_5bkk40000gn/T/tmp-19375-WnqH8UbnTNS3-.R"}},{"type":"RSymbol","location":[1,42,1,42],"content":"}","lexeme":"}","info":{"fullRange":[1,33,1,42],"adToks":[],"id":10,"parent":14,"role":"el-g","index":0,"nest":1,"file":"/private/var/folders/93/163001ln55l18fvhkw_5bkk40000gn/T/tmp-19375-WnqH8UbnTNS3-.R"}}],"info":{"adToks":[],"id":14,"parent":15,"nest":1,"file":"/private/var/folders/93/163001ln55l18fvhkw_5bkk40000gn/T/tmp-19375-WnqH8UbnTNS3-.R","index":2,"role":"if-other"}}},{"type":"RForLoop","variable":{"type":"RSymbol","location":[2,5,2,5],"content":"i","lexeme":"i","info":{"adToks":[],"id":16,"parent":31,"role":"for-var","index":0,"nest":1,"file":"/private/var/folders/93/163001ln55l18fvhkw_5bkk40000gn/T/tmp-19375-WnqH8UbnTNS3-.R"}},"vector":{"type":"RBinaryOp","location":[2,11,2,11],"lhs":{"location":[2,10,2,10],"lexeme":"1","info":{"fullRange":[2,10,2,10],"adToks":[],"id":17,"parent":19,"role":"bin-l","index":0,"nest":1,"file":"/private/var/folders/93/163001ln55l18fvhkw_5bkk40000gn/T/tmp-19375-WnqH8UbnTNS3-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"rhs":{"type":"RSymbol","location":[2,12,2,12],"content":"x","lexeme":"x","info":{"fullRange":[2,12,2,12],"adToks":[],"id":18,"parent":19,"role":"bin-r","index":1,"nest":1,"file":"/private/var/folders/93/163001ln55l18fvhkw_5bkk40000gn/T/tmp-19375-WnqH8UbnTNS3-.R"}},"operator":":","lexeme":":","info":{"fullRange":[2,10,2,12],"adToks":[],"id":19,"parent":31,"nest":1,"file":"/private/var/folders/93/163001ln55l18fvhkw_5bkk40000gn/T/tmp-19375-WnqH8UbnTNS3-.R","index":1,"role":"for-vec"}},"body":{"type":"RExpressionList","children":[{"type":"RFunctionCall","named":true,"location":[2,17,2,21],"lexeme":"print","functionName":{"type":"RSymbol","location":[2,17,2,21],"content":"print","lexeme":"print","info":{"fullRange":[2,17,2,24],"adToks":[],"id":22,"parent":25,"role":"call-name","index":0,"nest":1,"file":"/private/var/folders/93/163001ln55l18fvhkw_5bkk40000gn/T/tmp-19375-WnqH8UbnTNS3-.R"}},"arguments":[{"type":"RArgument","location":[2,23,2,23],"lexeme":"x","value":{"type":"RSymbol","location":[2,23,2,23],"content":"x","lexeme":"x","info":{"fullRange":[2,23,2,23],"adToks":[],"id":23,"parent":24,"role":"arg-v","index":0,"nest":1,"file":"/private/var/folders/93/163001ln55l18fvhkw_5bkk40000gn/T/tmp-19375-WnqH8UbnTNS3-.R"}},"info":{"fullRange":[2,23,2,23],"adToks":[],"id":24,"parent":25,"nest":1,"file":"/private/var/folders/93/163001ln55l18fvhkw_5bkk40000gn/T/tmp-19375-WnqH8UbnTNS3-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[2,17,2,24],"adToks":[],"id":25,"parent":30,"nest":1,"file":"/private/var/folders/93/163001ln55l18fvhkw_5bkk40000gn/T/tmp-19375-WnqH8UbnTNS3-.R","index":0,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[2,27,2,31],"lexeme":"print","functionName":{"type":"RSymbol","location":[2,27,2,31],"content":"print","lexeme":"print","info":{"fullRange":[2,27,2,34],"adToks":[],"id":26,"parent":29,"role":"call-name","index":0,"nest":1,"file":"/private/var/folders/93/163001ln55l18fvhkw_5bkk40000gn/T/tmp-19375-WnqH8UbnTNS3-.R"}},"arguments":[{"type":"RArgument","location":[2,33,2,33],"lexeme":"i","value":{"type":"RSymbol","location":[2,33,2,33],"content":"i","lexeme":"i","info":{"fullRange":[2,33,2,33],"adToks":[],"id":27,"parent":28,"role":"arg-v","index":0,"nest":1,"file":"/private/var/folders/93/163001ln55l18fvhkw_5bkk40000gn/T/tmp-19375-WnqH8UbnTNS3-.R"}},"info":{"fullRange":[2,33,2,33],"adToks":[],"id":28,"parent":29,"nest":1,"file":"/private/var/folders/93/163001ln55l18fvhkw_5bkk40000gn/T/tmp-19375-WnqH8UbnTNS3-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[2,27,2,34],"adToks":[],"id":29,"parent":30,"nest":1,"file":"/private/var/folders/93/163001ln55l18fvhkw_5bkk40000gn/T/tmp-19375-WnqH8UbnTNS3-.R","index":1,"role":"el-c"}}],"grouping":[{"type":"RSymbol","location":[2,15,2,15],"content":"{","lexeme":"{","info":{"fullRange":[2,15,2,36],"adToks":[],"id":20,"parent":30,"role":"el-g","index":0,"nest":1,"file":"/private/var/folders/93/163001ln55l18fvhkw_5bkk40000gn/T/tmp-19375-WnqH8UbnTNS3-.R"}},{"type":"RSymbol","location":[2,36,2,36],"content":"}","lexeme":"}","info":{"fullRange":[2,15,2,36],"adToks":[],"id":21,"parent":30,"role":"el-g","index":0,"nest":1,"file":"/private/var/folders/93/163001ln55l18fvhkw_5bkk40000gn/T/tmp-19375-WnqH8UbnTNS3-.R"}}],"info":{"adToks":[],"id":30,"parent":31,"nest":1,"file":"/private/var/folders/93/163001ln55l18fvhkw_5bkk40000gn/T/tmp-19375-WnqH8UbnTNS3-.R","index":2,"role":"for-b"}},"lexeme":"for","info":{"fullRange":[2,1,2,36],"adToks":[],"id":31,"parent":32,"nest":1,"file":"/private/var/folders/93/163001ln55l18fvhkw_5bkk40000gn/T/tmp-19375-WnqH8UbnTNS3-.R","index":1,"role":"el-c"},"location":[2,1,2,3]}],"info":{"adToks":[],"id":32,"nest":0,"file":"/private/var/folders/93/163001ln55l18fvhkw_5bkk40000gn/T/tmp-19375-WnqH8UbnTNS3-.R","role":"root","index":0}},"filePath":"/private/var/folders/93/163001ln55l18fvhkw_5bkk40000gn/T/tmp-19375-WnqH8UbnTNS3-.R"}],"info":{"id":33}},".meta":{}},"dataflow":{"unknownReferences":[],"in":[{"nodeId":15,"name":"if","type":2},{"nodeId":0,"name":"unknown","type":1024},{"nodeId":2,"name":">","type":2},{"nodeId":7,"name":"<-","cds":[{"id":15,"when":true}],"type":2},{"nodeId":13,"name":"<-","cds":[{"id":15,"when":false}],"type":2},{"nodeId":8,"name":"{","cds":[{"id":15,"when":true}],"type":2},{"nodeId":14,"name":"{","cds":[{"id":15,"when":false}],"type":2},{"nodeId":31,"name":"for","type":2},{"nodeId":19,"name":":","type":2},{"nodeId":25,"name":"print","type":2},{"nodeId":29,"name":"print","type":2}],"out":[{"nodeId":5,"name":"x","type":4,"definedAt":7,"cds":[{"id":15,"when":true}],"value":[6]},{"nodeId":11,"name":"x","type":4,"definedAt":13,"cds":[{"id":15,"when":false}],"value":[12]},{"nodeId":16,"name":"i","type":1}],"environment":{"level":0,"current":{"id":2126,"parent":"<BuiltInEnvironment>","memory":[["x",[{"nodeId":5,"name":"x","type":4,"definedAt":7,"cds":[{"id":15,"when":true}],"value":[6]},{"nodeId":11,"name":"x","type":4,"definedAt":13,"cds":[{"id":15,"when":false}],"value":[12]}]],["#sink:output",[{"nodeId":15,"name":"#sink:output","type":4,"definedAt":15,"cds":[]},{"nodeId":25,"name":"#sink:output","type":4,"definedAt":25,"cds":[]},{"nodeId":29,"name":"#sink:output","type":4,"definedAt":29,"cds":[]}]],["i",[{"nodeId":16,"name":"i","type":1,"definedAt":31,"value":[19],"iterated":true}]]],"globalEnv":true}},"graph":{"rootVertices":[0,1,2,6,5,7,8,12,11,13,14,15,16,17,18,19,23,25,27,29,30,31],"vertexInformation":[[0,{"tag":"use","id":0}],[1,{"tag":"value","id":1}],[2,{"tag":"fcall","id":2,"name":">","onlyBuiltin":true,"args":[{"nodeId":0,"type":32},{"nodeId":1,"type":32}],"origin":["builtin:d"]}],[6,{"tag":"value","id":6}],[5,{"tag":"vdef","id":5,"cds":[{"id":15,"when":true}],"source":[6]}],[7,{"tag":"fcall","id":7,"name":"<-","onlyBuiltin":true,"cds":[{"id":15,"when":true}],"args":[{"nodeId":5,"type":32},{"nodeId":6,"type":32}],"origin":["builtin:assign"]}],[8,{"tag":"fcall","id":8,"name":"{","onlyBuiltin":true,"cds":[{"id":15,"when":true}],"args":[{"nodeId":7,"type":32}],"origin":["builtin:el"]}],[12,{"tag":"value","id":12}],[11,{"tag":"vdef","id":11,"cds":[{"id":15,"when":false}],"source":[12]}],[13,{"tag":"fcall","id":13,"name":"<-","onlyBuiltin":true,"cds":[{"id":15,"when":false}],"args":[{"nodeId":11,"type":32},{"nodeId":12,"type":32}],"origin":["builtin:assign"]}],[14,{"tag":"fcall","id":14,"name":"{","onlyBuiltin":true,"cds":[{"id":15,"when":false}],"args":[{"nodeId":13,"type":32}],"origin":["builtin:el"]}],[15,{"tag":"fcall","id":15,"name":"if","onlyBuiltin":true,"args":[{"nodeId":2,"type":32},{"nodeId":8,"type":32},{"nodeId":14,"type":32}],"origin":["builtin:ite"]}],[16,{"tag":"vdef","id":16,"source":[19]}],[17,{"tag":"value","id":17}],[18,{"tag":"use","id":18}],[19,{"tag":"fcall","id":19,"name":":","onlyBuiltin":true,"args":[{"nodeId":17,"type":32},{"nodeId":18,"type":32}],"origin":["builtin:d"]}],[23,{"tag":"use","id":23,"cds":[{"id":31,"when":true}]}],[25,{"tag":"fcall","id":25,"name":"print","onlyBuiltin":true,"cds":[{"id":31,"when":true}],"args":[{"nodeId":23,"type":32}],"origin":["builtin:d"]}],[27,{"tag":"use","id":27,"cds":[{"id":31,"when":true}]}],[29,{"tag":"fcall","id":29,"name":"print","onlyBuiltin":true,"cds":[{"id":31,"when":true}],"args":[{"nodeId":27,"type":32}],"origin":["builtin:d"]}],[30,{"tag":"fcall","id":30,"name":"{","onlyBuiltin":true,"cds":[{"id":31,"when":true}],"args":[{"nodeId":25,"type":32},{"nodeId":29,"type":32}],"origin":["builtin:el"]}],[31,{"tag":"fcall","id":31,"name":"for","onlyBuiltin":true,"args":[{"nodeId":16,"type":32},{"nodeId":19,"type":32},{"nodeId":30,"type":32}],"origin":["builtin:fl"]}]],"edgeInformation":[[2,[[0,{"types":65}],[1,{"types":65}],[6,{"types":8192,"cd":{"id":15,"when":true}}],[12,{"types":8192,"cd":{"id":15,"when":false}}],["built-in:>",{"types":5}]]],[0,[[1,{"types":4096}]]],[1,[[2,{"types":4096}]]],[7,[[6,{"types":65}],[5,{"types":72}],["built-in:<-",{"types":5}],[8,{"types":4096}]]],[6,[[5,{"types":4096}]]],[5,[[7,{"types":4098}],[6,{"types":2}]]],[8,[[7,{"types":72}],["built-in:{",{"types":5}],[15,{"types":4096}]]],[15,[[8,{"types":72}],[14,{"types":72}],[2,{"types":65}],["built-in:if",{"types":5}],[17,{"types":4096}]]],[13,[[12,{"types":65}],[11,{"types":72}],["built-in:<-",{"types":5}],[14,{"types":4096}]]],[12,[[11,{"types":4096}]]],[11,[[13,{"types":4098}],[12,{"types":2}]]],[14,[[13,{"types":72}],["built-in:{",{"types":5}],[15,{"types":4096}]]],[19,[[17,{"types":65}],[18,{"types":65}],[16,{"types":4096}],["built-in::",{"types":5}]]],[18,[[5,{"types":1}],[11,{"types":1}],[19,{"types":4096}]]],[17,[[18,{"types":4096}]]],[25,[[23,{"types":73}],["built-in:print",{"types":5}],[27,{"types":4096}]]],[23,[[5,{"types":1}],[11,{"types":1}],[25,{"types":4096}]]],[29,[[27,{"types":73}],["built-in:print",{"types":5}],[30,{"types":4096}]]],[27,[[16,{"types":1}],[29,{"types":4096}]]],[30,[[25,{"types":64}],[29,{"types":72}],["built-in:{",{"types":5}],[16,{"types":4096}]]],[16,[[19,{"types":2}],[23,{"types":8192,"cd":{"id":31,"when":true}}],[31,{"types":8192,"cd":{"id":31,"when":false}}]]],[31,[[16,{"types":64}],[19,{"types":65}],[30,{"types":320}],["built-in:for",{"types":5}]]]],"_unknownSideEffects":[],"_ambientAccess":[[15,{"reads":["#options","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}],[25,{"reads":["#option:digits","#option:width","#option:max.print","#option:digits.secs","#option:useFancyQuotes","#option:scipen","#option:OutDec","#option:*","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}],[29,{"reads":["#options","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}]]},"entryPoint":15,"cfgEntry":0,"exitPoints":[{"type":0,"nodeId":31}],"hooks":[],".meta":{}}}}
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
{"type":"hello","clientName":"client-0","versions":{"flowr":"2.17.23","r":"4.5.2","engine":"r-shell"}}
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
{"type":"hello","clientName":"client-0","versions":{"flowr":"2.17.23","r":"4.5.2","engine":"r-shell"}}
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
{"type":"response-file-analysis","format":"compact","id":"1","cfg":"ᯡ࡙䂼ࢀܠ墠⹰ₛ⨢灓䤦栱䀭&℡ᤨ೨‶™堥樲Wؠ㰤䠧〬檧ᅎŢ尵礻ᬅᜲ╌⋈夥峴獊嗳䧊彬⢳ʰfጡ䊐Ōlဢ䲙獑җ㘱瞠傱▊祵ᄨ咸䕍ᖳ䮦嗵㢔ᤉ㛎άᜀג䀢㰠ተ噧0䨫րٔᓺ僪ö⅞ᐭ䬱怫熆㢀⃒*呋བ༲⻱拐挗笧䉬ᙇؠᗢϧ玑ᥙℋ⹌ṧܴ眱䋴  ","results":"ᯡࠣ䄬Ԁ朥ᢠ⹰ڀ■㚑䤦檲ⲐŒ≎ĸó⻀ᬵǸ吠拀ຨ㠠禥Ꮚᐰᨀ㢦瀠‣怫₱⧠ᝪ劭᫺⨡䲂ƴŔƄ¤ȄȠ峀˙憮牲凃㮓✾㸢䉧溔㤦⫋㗈L⨠ጳ౬怪ဣࠠ吡稠䄽ຠበเβ嫹籡㉮唦㴵᱀૦ᗨˈ඲â፼仂⃎晀吮㥳䰚呕睎⽟аⱊᔁ甥⏈兕ਦᬧ䲛敔Ⲱͳ敫玱畖Դ㎿Ⲏ㔊瀍吮❔ٕ垤柺㹃㻲䒦椾†犍倅㦩嬻䛈声←厯⩔ⵖ䏁᭸崹䰸㥍憅䱩玭፿ᯄ偬ₔଠH₶\"晠Ȉ籔&烅恔半Ǆ倠㶦ౣ䆀᩠৩僳䭭֢恰ᠠ໪勈〴#䊠㍉U䀮癩⨠ᇊ嫍ץ煠຅ᓳऺ㋠˹䁒Ԩⲁ⩒ඵ⥢㈠⟆估䆒㴽\"壨Z)∠Ɲ䨰ၙ㗡ᘨपɸ桫ⴥᔺ䠪ౖ൰⁉㎵ɻ䉔%灣၀ЦӐፀ▭次䭀ゔ䪢㦞尠ٖ嚓ኖޥŻ井㹻嘻㉐㬳ැᠺ৪䫬㐵㑨睉䱑ԣ䃅缍㽼㞣⍊㴣㩬〱ᆤ牛ઌ痜↢㕈⤸慉ᰨ篟ດ㞅巎狯௵睛恎ڤ䘽五墻増ࢇ䞣䁑䲦灤啒牕䔡堸̦ذ൓ᛊפ䘰ᢤⒼ啱㻘ቓ⃄ᄣ㄀ᨠ䅨ੁÍ䬣ჺ啑䠸ᄪ䫜䄪兙䩶惣媭盔庲㌀㖶䀼宵猜䡱ઔ౰䫲噷䩪䕰橺坷檦䖡᪆䋶嫖廴㫮嗰穾䟷穡呒晙䨦㹕崔幩䀭帵Ấ㹐⸬⁀ʤ燨㳕∈㌮憠む祙䂪ᅄ⼧ᆴ㪡儻䩶ฬ⦬㛌⩱䡰Ꭾ焹侨२࡬悭亲䂬妰䨌䮱犜䘤ૢ呷લ䙳䪪女⪺䝳樦僳樆䫱媖占㩮䗷㪾寵稡䑗ٙ咓滙ۢ纜妓Ɣ㳒䩫⽉À㫲惼ᆎⷹㄥ㴖Фᙰᕱ჉ؤ擩⤥ᷖ␤爭䨠匙䲥䣰㮥䆭䰉晨㎱ↈ〉慦䜪ƔἬᇤ㒫䘔❔ᄋ↥春㞮ዥ⑫ᖂ△㉲⛍䤭Ⅺ㗪㗋⤽㍮畚⿈ᦣ㣭ආ⊌姳㑐ͼ➤ᖖ㮴㚐̡䠽屖暩丑稛儒䃧唑普䀑廘ఄᲺሐ㧏䲕ି䰑绲瀑㦒愇䱀ⶏ嵞℮䭾㇕ᭀှϡⰹ戚砬䕐晍弐焦梩㶉咬㮹ㆌ⎫㏙㴿煫崾फ़㓏ᘂ⼾啒⻋䦭⥩㗊㷈楽㭭痆忌ᥣ⒍ᨃ⋪䷶ほ奊琡䯚漠䊫Ꮹ緾㟯祠灉́㰺坣ᴶ䏱⸸δ㱄篦篻▞獎斡掼 ⑜ढ़匸䟂⋉䟲㛏嘒ㅮ㕊⷏⦽⭩痦䭝卦㢉ᦃ㳬䵶⚎晛䵺㚧㭱ⵙ吮☋㐤涶宍涀ᾋ彋┌汙䌉⻑ý᷶๧勞ះ攏Ⲕ※㇞堉䠼דu‶珖眀塣׽ヶᖛ䤣㶲ᬻ੖佮ユ晏Ỹ棝ቶᱷ䅛ল㪏㥓❽盆Ѐᩧ枽⟩䲫䚋䞯ࡅㄑ祾㠆䆎≲䊢ᖹ沛䫺⣑׃ᅷႰҮᲉ⬘朽⯱᱗䲺厮祳⚗榖෮ᐈ暥憝⳧洴ん㬵寓༱ぇ嘌牥⑸攽㣺䎷傹垩ᭇᜐ厔現嵆慙潭秬綹壘⍒՗⠠兄Ҁ⟍೑伸⎹ᥳᵑ⢳欰Հ䀴ݜ畣ⱖՉ⪯᧵ੳ̼Àὄ渮搌垆曻䞹㲳ᅈ䆩┤Ϸ㿶归您↋䲼䓳ᑻ泺㻙ၷ⟱⑮㴻ؼ簧椣ᩣ䍂沩ẉၟ㬒㨧熀४᳤搸ށq⁆㎐᤺˖ᓁ䚃㝎㠠擜橢ᶦ惀ोܬⓔ䔤栥⑦婁㥒ᩣ媦慐ዡ滌Ⅺ͂₄⍚ᣩ㔙䜈砷`!籆ڇᚄ硤㯩U䵬毉˟‒㈵ᤰĶᾼ珀㩭`൨⠤㑐Δز墠ⲣР㢠ഇ⓼֥桺恡ຕ絆獂ᅢ⌿Ýఅਥ⠎⍣ヰౠ⾴1㳐㝅䏼哆䫎䦜͠ᒔָ佰⪊☠恞㌄㭯╟䣠ⓥᒨౠ奾ᤘ僵灜ᔲ㛄嘤Ҭ䚷íዥ䛒愑⳴ᅤ㆒刪⊱ㅘ㑱䔻᪱壃櫝ㄢ䙳碲䶄ૐص㨠㐩⋪ニ䄜勀⠫Ŵᝋ䀨䂸傥䵙夹拒⮵⸧䬽ᝊ尣祻怼㠠®㾱峪喥僎嫍䘒㮀㇟ὃ‡㘉䗦₫䠹枨樛㡢暬▖䤌羝劽仼ᵐϺ⃼ᠮ‧✤Ǘླ晬嘍㋁氲ഡ拜獌ɢⱇၨٲḩҡ㟁㶃溫லŌ֒橸᜔䜂㚳䷉倦添䑚㹤㭖崩ेჀᤦႄ恽坅愙厹ᒺ▵〯㭨൒砼䈈᷒倩绔♠7侦悂ޏС〺㍘撀庺斣㳼⏖幦䚲䛓ᶗ仆瞎彬攸濬䋭呸Қགýܠ猴ೠఋ㺷愝⨯ⷿ勺㖿穛⽑Ẃ甡猋√ᨒ⡞绸㫇巒祠矆検ಠ∹犄ᦽ畚嵙䆦媋ڬ朑惱ᆹ哌㥭抃橣牲Ѧ獩嵓ំ烦犝྾㴲ᶥ䙙⏞㍧ຎ䚌汍䤛佑䒂弸旵ⷸ泺㌠ሸ䅏㥬⑁㋞敇Ừ⎠ड୥㸧㟛⧻௑स䱩䥺䧢䑙糱浿峻㿂壅ᷔ晪༡勳皡榳㵒ᶃ党ᱰ㭌灑杧ᩭ匉⻣ᶃ哓ĉ㙡㯆∗㿔ө瑡㨌弋梶寺竰᝷係䥄琷ᬐ濕倍㜎堣⧑厑㦦㪘㞈捖䳲೶ὺ姰ẛ㭓匡㧩嚯ڜ傮㔘⹅畂刈亚ᣑ篖㤮ᒚ๸敏夃㏍眸ᘨЃ勝ⱇ➜⟮燎⻽䊞授痛娋堄᳿㤗嚔ᙾ擛➜氹䓻㸘㺓⿞ⱟプ梄䚿〾㧹ö睟᧗ṧ惔妞㯇Ə瑢焼ዴ峣瑽த㾫狘ࣈ燚榃䝒筎狰琅䥞ᗲ彋寲䁵㍷噞噩縗ᬋຟᓨ㰒㧬ᤠ卐̍‬⻺犾滢俽䞋班娻嚖參姩揀昷⾼曢৭䒘樄巷ᗑ搋㨿宀㞲侍⾘姚ᇺ䂧橇ۚ瞐Ů犓圴矌᧿浓䁙䆸奓ᝑ㐓㔗瘈⹹枋ǲᠱ拜毈㸈嫫ߦㄯ䬃柕敝壾岃崇玂⨃Ჟ搘瑆⊉箩烍䯥㵳悙叞䥳ᄘ柖㧿㪎Ἱ㇞䘓㴓碝⇃簷浕濃炧堜㾼⯬䌕๯᳙矰㹈缐掣畷㦁῾幨炿ǩ⟹㛋〧ᙸ狢ₙかଁ䷬噰瓗㗚㬶溇㓿፻䧲ᢔ㐗▛⧡皍瀻Ȋ揪㚃ㆯ⊛瓧弓囀罺᛭๓獻ᴚ㏸竹獝؉班劧㏝৺䓫ķ㑠㒺擧㺵刯඘䡎廧炟λ嗼⻎㘇⶘׹仿焧ၹ䇿组㋷ဦ䀽皃燰仛⟭ồ猃̛ㇷยぇᬙ添Ƅ睏㗻緾✂௿㊻槪⅊࢏⨙⛽丷爱߸寽慩珟⪥摟愪๵ᛛ忦⸹䍰澛≟皀ಫㄙ嗼ᆩඟਗ਼⁝๏㖠凙佱ť㋄㧚偒嚼䛋ؤ䯾湘ཏᏘ篥滵૞!⥝渎瓶渭涼᠚ऩ忟ⲃ١種⻅͇⁑槕傌润梞䘭⟔͘懖刪淛ͯ⮾ϐឿΫ恁ฒࡨ䌸䔁⬖瑨涞樁ᐑர䓏慎┨碆䱯搮甬㙘ᷲᏁ⣖s㰬ᠡ〉䂚㴇斮幖⿀䴩懑匐㒃䌨ᯞڳ厥探ᵁ簗妤抜ẞオ㧓緮Ᏹ䎪岌䈱ᬶ俖≦⏅攑罖ො嶑ᨡᱭ桼ᵏ欑ᖗ㲖⊀ᢎ砮ᮡ⎰ᆎ劯ᒍⰡᕱ笩㗛⎖ᑡ愐㎿␛⹡秒౧ᱱᩑ㷇ಈ厳擖橭䱻͉⇡斯柁㸏∔㙫墐䋎橁đ㢑́ᒑ天ᱻ⊱ᣁ䥩ѷ䊎ἱဧ岑ጾ኱枯䡣拾ᖱ昩溷揬ᐑ㲓籭䌤ᩮ൫㮶博ᗶ圯ʉ勁ᨱ填㏜ጭᙎ捭㞾勱ጩ㴪珌㍅慞ҫ媞ነ搞ഫ羥Ꮰᔑⓨ㩭劽ᵉᝪ௎⌉ᾱ厒ᑪα暡㊩寅⏵ሚ媮婝≙Ꮈᩡ㒕㖋⍒ຫ汾累濩ㄐᲄ㷃汑ࣨ䟜㴥Ἱ杩ᡫ̗⽑䏴Ⲏ泘ዑ敯炚紡ᇹèຎ厏昹⼮䙹扭ᩙ眑䢂㏛殑㼓暒⍟桹厭庆⍫Ὑ坫ᢘ䔷榁ᘗ籶珹᠉ܭ湯ኆ✁ࡨẞ协᚞䍖Ṥ⊢ᘥӮண猱ᖩ只䒎㌑ᜱ怖禳犧澙㉬㺃卉᝙ᦨᮼȰᵹዕ噧下ዩ䰬沏剻Ꮈ簫皗፡ᯩሮ๬珛ⱉ乍亸戳楙㡊ᆇ挷᱙ⴒⱺ犵ᛑ啭纓㍕Ꮡၩ橻ః‖掬Ⅼ㎰圹㡉⦚ሩᶹ㮪桲⏁恹㱊᪑㌨匙᦬換劷樉欪㙶挄忹⁍厡綴ἥ⼔䅨剬廅䂭ţϠ傥潈ѫ絰喥瑈媆ਬ剩捏桡௠ᕩ㋩ᅾ≭桶䙩ᑵ尻ᅱ㕨㦎ˏ䴎灂ɨ ߍ沺挛妪ੵ棡昒れ㱸ᣈ箭今抵縩▾㖔䉺ベ䚩▒㨁ኾی㤍欳ኼ吡㹪戵⬝栙㷪ᢲ㳭ᕭ㭫ី⓭ށ㒲‴坣ҕ↓琁粫ܜ⻫奿⋧ᓑㅫ䁲ೖ嘾㬂ɻᵈ旉㚋み᪮礉㜊まⱰ咟噼ᅳ䳐喹㽒皼竘啅䋫笌䰪斱㕊㖴撬哱㻫ݻ䃦ᛕ䋋捴೩啹䎪⌽抱䝮⒂労惷曪⦒扺崝婩る剻ケ垏孲፴勍ᙝ⬭冼ଌ♬⁊帄嫋╥㛳㡻િ嘣㜻ᙶ璽咚⫣Ⰳۍ笢⤻嘂猛囂↋Ź狟ڹ㟫↲曽ᮓ⥺㢾䳯窆⬓ᚽ笕嘠♋䦳朇易㠻ᚪܚ➱㣂疼擦搽⮝ⶶ栞⬘*▖楷䬼喠ⶂ撧ɍ൷⿊礅㳎ẜ⪊乗♘╽ⰻ⅖竘丝⣼僷䧖ස⪒濗ᗚ㗰⥬徴旎䶡⮆症病⺦潄䁔䷒ᶽ⼘䶷ׇ秩欶俔今ⵙ瀇㓶㇆痾⯚玗佚ড⤠竕廆ᅿ甚䋘囄帘⹖攙ǃᙀ淄塕၂ฉ⽠歇ۅᶼ䡀䓗癈㧕⽦䍵⡐ᷭ⯀缔⏘戜椲䲔竓䈑槝ᒶὮ嵠䢎畕緖䴷䶛᪶᧔秬涎溷⽙㖅槢䤙෈帑⳺將㛋䣛ⷒ䣗淞綃⫆牕ᓬ疿涶䞵慊֏榚䚗႕ⵦ瀎愚㗃痿淶䝔ා畡⥺䉵燉ᖵ䥪純⣒൫淂眄巑淮溳ࠢ巆䠾泍៘筋䦵⾡吖穛㸛棦缕㇈縍⪾囵敇㚑漀瘖䧖絞俎氮͒⸇⥶嚔㓚ⵍ櫡焔潏緋⦘憬⢔綀ᴜ廵₅㵊᭮掗矧⏽漬棆籆㔸ᣱ堗绛⏏⯡娴㍃տ⹁熖䢍㔣睒槗⟜淓泖硕梑㶹⹾帔㥏Ĩ梞䂮䵀᷂䴱玭䏛඲Ἡ璬ূ綪䡮世䗆ϖᲞ昭珁ⵞ⦟ሯ⪟搚ⴾ灮Ꮰ᪱栭⯋祾䭉伆咏㤨ᶒ日璌␍歶嵭峄㐈Ữ早◿ϑ࿱窅礠ᩌ狯䯄綆棖善抚浴ⷖ噷ⲁ兌ᡊ䝅㕵塚叵ᐠൾ屘兕㹈⵭瑤䁹ⷊ䙡欐ȿ௉嵧撗ᴕ㹉恷橊Ġߘ吸Ⲋ戭⢸⩳઻ផ⹋煤௽眱ᨢ䥼Í䁭ځ።⡙䕭⸂慦ᦥ园⺋惠䯥凬⦉‴礵吝༭䫗姉ά圗穄⏛梼癯䕟䔹椡繗㫞⨂⫞漦ᒗ华漶尬ᦒ㌭᫱竗檅緌毲䆬⟈揅桵榭⏋厶᷎犯䪘疵ῑ垕䵒痮ᬹ熭㲊卒廡勎炎㏞᫶捭ढ़㐟浨刷涂ĽὌ呬皖䎛᫄㔵淈獩ᾦ弬㟚嘌⸱晬妄ᵞ৩䒭♓㎽⦱䋅竁⍥獆曍窂厉ᾑ嘬᧍揲娎泌翝䷭ᬆ歬Lጵ櫺嫎₃⮔⧑盌㎄׆寭瞦⍍΄ᦹ暌᪃ਏ沨侯㻆殫ḑ珍䟔旮奵䑯㚆䎥ඩ䷕⇗殩ẁ幵橔珢帥柔緮䰝Ẓ孴㊔㥹ᴼ碮㦕欹瑉潍৞⌢幭劬残Ⱌᬵ烬▓捲張姌ސ嶍᥹揎ㅔ㭼嫒惗⯛秾仝媍殝⌭复䰎䚕宝梹縌ℑ筁⸍篴ᚐ䎱⩍櫯䟛篎嫁崕➋欵㖽懯极䕮㝾棎㟆啬嬭炕ᫀ簎᨝欤侖⎷潝䃶⾈⯻཭帏ᓁ箍奕砽ᮕ管Ḛ熍嚝笻ᤘ斗ⳛ君Ⱅ烏榟ㆀ㷭厯瞈步䪝氼ԛᰍ堾硴儀ᎈ㴝䛚䮝吙ᧄ椷⊓殴⼕䇬ንᬫ婅ᮇឍ䏭༁歧㷓㰉滽梎瞜᭔㪭戎䴛䰇浝岯坔台ḣ渏䤃⟊ವ䰿㤎ݚ渟ᰏഃ簖䣣墾⟐៟弡僔ĝ䝧⪫炅ځឺ㱕吿ඝ⟅㹳琿ㅇ➞ᠽ廖㌑⬹㵫碼敛ܶ㷣喿焁䌥㮦䤾ᇌ䟡怖瞽积㯁澅碕犜寀ᾭ彌夑ᵉ娣岼㴎捪㩜瓭礃㜦婫亄匛⅄ᤳ婧ᖞ䠏䷫而窂់㴃䊾႙箅㥳䕽唞៯沛磭欑ޣ滶孕ᬍ圮彫䤏ᬌ㭙ྕ攍勆㮝㻛䮆ទ枂橱ᬍ婔䞊ẫ棾⤇柴㳦羽椈第㨅匿ઉᭊ䫝匬㤄߈箛汿愉䴯㹳䆕ԍើ᳣發ׂ矲㫑儾ଈᮀ䥋敟䵒ݾⷋ䠖樟俴祢埾甋ᤥ尛懽ʘ睮帧坎㬃毽㿁籮ᢏ秤㪂粼䜖繛弻澽㈊㟙᦭䒼ટ༩怅欿ਟ埉潇滜Ọ歺㻻䣞眞伦㰧窷ᨖ㟓್䶖Ĕ佼縻作Ჟ⭯⪛惜炕瞮羛咞㼊殝塁哝ࢃ潻㼗沎䈜杊碧绬ख杋㦧䎽᷉杷㙊扟崖眮給壼⡐澂ủ栕会ᴧ單猽䌐⯰稯䩝Ⱇ⍜㨷島珑᠎籑焍㾑⿘罛䖭⮀Ὰ笏䃮仗佑繳糖岝孛㼯羞卍绶婯廼䟄㽍᩵窝丌柩⢄䌖∝⿖签僿㰅ോ執涞㈞忦纭䓸⠙弫फ宜䧍䞽耔嫼㫗⿾䵍峊琇䷾㥺翀嗈繦㫫抇࿜㦒俿澋籥㏟傆儘⻎ྪ绮禠ᓟ⣝㲔嫭᤽綰癯售Л昅矘纡㭋港؝㨒䏶❢粕喁哞瞋䰁巅㼗窧䓵ӽᇕ㿠ᜤ̑瘫䂾䓸⾃㟟纖礵无墜 睧᭷㷣瘿娡䐚嬇᪢ٯ愣㈢ሬ卭¥籐ॶ䷚柛䟋䂀绑硺悧ʜ䢒཯➝綴ࣀ⓬搘㬃Ặ㻔ݮ潠嘜㨮⓰ᮀ粉刱崾Λ 斫⨼夃拯ᨔ⸒ᓴℋ㵗ᔇ䀡严簶ふḤݧ撰縢䨪໥⃀㸞熕屁猹㐿䮮䇈߯擽⎍䰕⃲ἷ岉熫弡࿛䘅゗滖奌泷ణ摒⯥惓糍刋䟶䉙洄悞⬐碐旣㕌源灞澉̿爴仞悦࿀ၦ㺓㩑榏⋽憔ぎ㽍涠ඞ乡㘘ᐸ嫄ƥ宰ầ˜㤩ϳ卉᷵ㆿ噪碧䘾䁾嚸ѡⅰ䵭ᷳᑖ僪嵌ੀㅞሥ砇㖫ⅹ֯沐筣ᅕ㡜羗ό珯䍾䮤橀ිṅ֙怰吝൲ᯤᄉ嵭熴外஘ᜎ澿绋ռᕀ扣㸒㯴ô䐑ಛ䍁ᾤ⠻䩹㢈ᾰ幼垖扒ℎ㲎ຘ㞎氦ऽ⢕⹏մὰ篣嘩緯ス㵉ঋ孁㔧嬈䪧⇴ᬢឧལ稔߷ᕂ籸ཇᴆ௣✯唭呟ᢚ䄓◉体⩖ਤⷾ㊕ྨṳ㺂O暱傛䠫ⱉ䴵ˬ㈴⦣⊥呔烱憆㔵冨嫦乸㲉৆⚻஄ⳳ⟥䣔≸୯瑩㐲偲湺㬢㸫桝ጺ糆ਨ㾖ܙ峄濜溇媂Ṁ絃㨩䉃ョ䐄ৈ∡˸༈ᒈ纮հᵨ忝ԫ♘働洴燸⹺ަ堂瞮ㄻ竜Ἷགྷബ㗡佃ᖞੌ䀁ⱛ䔳䎮㻀䑐ᜰ摃Α毢ㄈ扃昀ⶼ磦⹈䲂愸䜟檸儃榯ⱚ墺䷛ぐ⏦⾥‹䢙ᆍҟ橸嵂䮨噓杊戻࿘◖䪤伊ゑᅕ㧧淨眜Ἡ塔䄝ᰮ౓侑樦笵毟㇝㪘ᚸ䧭焐箵松ශॼ⑖㡤挰䑫繨䒻漟Ṣ䦭ס㣸䌚୸㏮䳥欽㲃䜉،Ᾰ瑵ᶯ㹄壓䏇煠㒑♧礎⡥煹䞌ᚘ澔䶯幓暂ʿૼゖ㉦ื硨兴䟬ᜋ၂崫⯺൏ˁෟ䍑੘Ճ廌ㆳ㭡ᜟᬈ火乙ᣤኳ噢✱䙦҆䢊䩉ߒḠ抣塯㙀པ綫ംㄡʦ༰剣ᇞࠈᮐ憢̓⹛᢮⎖珈⟖ڦ☄扠凘✎ኃBᏔ䩛傻ᷡࣆ怑䋈崂ᢐঢ⚡ᚯࢳ䳓ॏ䂩ጆय़䡎䢧䀈➸䅨␷护竽⮯ⅈ䣬᎓೔䜩亊墵沛৙б᠛㭝嗕䩄擨掕㚄⬡嫥挎剾ǖ⛱ᾄ䮃๭緻Ⓛ⋸䰴━⹆㨻妷䦀䝿渀䠳⡮ॄ㥠䍀䦸㗊䜘䀏ɯ繅ᢗ湸䤳䩩幓㝕Ꭵ盂㽖泅媺桻䨛䘱᷀䋳/图瞕去㊼啮⯤㊳ၭॼ䕕ᄘ潂䴮ㅇᄍ卮爌〱Ệⴋ扼盦╯䁐慴嶲Ŗ䬨护䬢ⱉ⩛䚷ಟƁݲፔ䉲ㄯ䥙ᓥ፬䫊㙡丛䲹岉ᅯ☁Ꮤ幢ީ䧨磥卪ୂ㼡噥㘿Ɑ䦭䑸᳸巳ⶭ塛烬㈼࿢㎩ᨦ㲹窏ℨ朮᷏⇲岓毼㣎ᗆࢦ⩉⢇璴ၼ⥂ջ擗ढ़㐔⍂哔ነ೚⼁紉㒺俏๮ֶ₄浂磮絘磛൯ཆ㴑㏇స囜夶◒ᝤ充緕卙儚㍸䣄⒲⻇ᦳ扼⚜☞ᬯ㆝焑ᕠ೏㓦෤⦉渦䒾ژ䧓ԫጴ婃䈪ⱅᣄ勪乼㢉Ꮖ檶婾妪昆ᗔ噒⽩捏㓒搑䬆⼎䘘咽⩥ਉ◵ᮼ昅⣭䳹咦嵍䲚⃉䋦ᦳ੣姝⛓ፈ哒ᳩ⓫Ჾ紝伪⁙䣅ε᪔䨈䛩᝔噃᧨⑗泋勌䫂⅙෇ጌ事䧉攵ᛯ㧣䑭㝄ὔ㋆ク䲙㊄㒼⹽燗⟱ᤘ彃化但沺玼ச≱䞆「癲熞⒖⻣モᖡ勫泀㉢䨆㰩১禸ຄ椩䝭ፄ䈲Ϭ⹋Ⲣ㊩䵲ⓙ‶㒴互奁ᮖᚼ煲௪ᑐ˽㍗䧌㽙㤄ࠌ婣⦴斻ὓ⌳⵨䃘歵㍈㔜㭞㨤ܻ籵礢☠士⡒ᤔ睊㣨㊛亦⠙姅ਉ๳㧱曅ᬼ槓⡌敌˭厐ⴳ䨥㨅ေ习ի暱ᚤ冣ឪ᭐峔੉䣚⪹帇溶汿Շ㰀履K渪䩛撡卽䡴⇢瘺㢎౰樌ᚥᩔ籂篰䵔ᄚ஥䢨Ⱎㆇᘿᩰ秷ү჌攲ᯯ啇䋉玴⩘⃉⻇喹㯆娌旐友ȫ湏歟⚓劰僢㒙獸䰶碕᥍⠒ᢜ栍祬畝擐㱹䪖Ⰹ䂶ڼ੬㥆ᔐἜ垓Ῡ乛糞玟亁㸹⤇㖴z⦒杨巢滣恍㹓潻㉖嗺☥≅恺ᅹ䧨敀傌撫㕗哚ዎ泼㟋䋹查氳山秸攛杼䟳᥋㍊ᴋ牽剴㌆啦溁呹咯᥺䮸ໂ‡㩟⣯䲭ೂӱࣳ煬梥儨筺Ცэ棇婋੸Ɑ⒭௒≱ᆂ䖧儸妚ᳪ࿃㣒ᩤ䬠捓⑅塑㋰欥◝秃՟ឲ䰒呋൜抡㏛䬞㟙ㄇ朷繫԰䔤冻Ⳓ挒烘㊪犒䩛佉搅喺枰䕦☤嵲凲㧩䣌ጋ唭䳤䩅᜴批ॼ┪ᓳᅒ嵒嗩❕⋍䷲⽞⏡䰇㺳䥥Ճ␴儴洫˪壄Ჱ㎌⼮⹩旙⩼ᕧ׋│壪悼幌偀⌋ઉထ⎾ᄷ޸⚘䖶⒬幜戫ဆ潋㽶⨲⡞㵵嚴䭁粉禝䜰吘䃋奉棄彗㥷㔖㶖䡷౽։䔰◢刜斫ࣈヌ勆ଲ䳉㖥੷㦺আ慀ᘺ廪眂ⱮⓈ䫜㔜⥊⌁ઋ⍽书燋撳Ἲ婲׬惁䔝牳皉⦾㵆殾兦┷斄哒礫嵊䙕糞㋥⪼媑姪䩼䖟㤵៪唺拊Ꮾᫍ拂猳丁㳕ᖆ⭺䑩ᖦ␤僊掋ᕭÆ䬅桼㏉㹙卵᥸ᦑ㖛摝ᴄ湲澩䳉䴊欙⥁◵▵嵿ޠ⨀唥Ὼ忋⋉働嫚੣⫵☹梤▸庞唫嗦壴溋ᷓ拉ዯ㱲⯖⧞岆畾▜ק␮兂殪೉᭔䳢Ђ⽎ㅕ䬄ଵ敤疂䑚嘘友助祕㵁⬇ⳁ㿵㠆孳₣畅ᕂ婌泋⣌䛝ଌ櫻亩▕ᕴ惱䚇ᕓ枒奇ݫ筬㣇沣⬫⩕㺭濶ጇ㉥嘆朏探夋峵㇓ᾗ卵灹㇙瑷ᙶ懟榡☣ᒂ䵪⃨ᇅ嫛殨梵㈕⥴汼峜⥏哌᧦劳㵊䇘洔㊵䬳⼥呕卵ᵦ奀㛮弚䡫䏉⃹̌Ⱈ潐㙅礷ӹ碈世ز忚喋梊Ⴤइ⬋ⶁ㜭矷烻㶀㕥ᜦ婦梊巏ᓂ᫾毈滝㙕瘇⃱㍳☞㘎孜囋䂍ᕏ嫙殼滅⿅炵楾屪祟嚐呆嘫○ၗᚶ䭳⭱㡍വ窸ᲀ喇嘵∌劻࿩⧓઱Ⱍ䶫㱵Ѵዴ綃א曞嗲呻㕏㧚囁経檋⋕䵶瓽啦㖏啘左䧳ႊᛁ䛭扠⬹⑭䒷啰ͻ☖咙ᒚ塻ୈ䗁嫹嫴榫㖶硷ੱ浹൒哂叺擒榋懎㜅⩜毇䦍⦵狱ᎉ戌㜨娦䥻悋⻗㛞ᨶ洓⩥䷶ᑱ⹮甤圣历死ត坆✌ᨽ國✙㘥㵴䟎◞堘ጪ妪侊ۙࣸጲ潃␍ᓕ㻵䶚ⵎ㘍怖嘲㦊ϟ窶孵㝮ⲵ䝕㛿ᵢ㖋擓圮渂ᡉ潇朌੮櫓⤞璔祽扶ᷕ哽坆巻紎䗘㚪㬂櫇⩩᪗廽涝ᶻ㖑刚晻暍⽉䜄᩸涷ⶭ稆㩰㩳䵰璅媔䕺͊嗔朕橽棶䓕淵罻劊浇暃归招㊍祏ີ沦౑㢽啗牾坤㛃㓝塅➋㔋毎೴嬹樛⥵˴盻綉浼畻婪䴋䖋寊䪦䯪淅₅➥෾嶙㵧㜙啎狻ⓩϛ哓爵瀅㱍斔䜶佴㴽播徚皻掋ⷙ笑㊬毵㕽忖Ӳ᝻᷃嗷幆旚ᗑ珟Ἇ嬫涇▱᫆櫾ᾚ֒ᙃ囪厳式໗滔ᰝ溳そᲗຂཧ瓋ᓊᶓ᫃❏粳⣇䷍✒ᘴ឴䴸由斓Ꮚᔈ戠嶴峄喋䬣╥ሶ疰Ṿ罳昘償嬈俪У⋳棌ⷞⶅ༶ೳ繴׌ⴟᜢ娸桋戊㏁罾㍦摉㙝磖廳垞䶖ᑧᕦ檛瞈໅˅穜⿻䞝䠴籴ͼ紮㐷忮楻䘍㧟勓᪦⵵㊣漸Ჰ䎖緹瘥堎潋与ổ廿ት汗⵽⼔㗷䃶巓䖦啖儚ᄏႍ㫸㭽歵㩽ᔴ柺ޕ崼㜯墎欧㣏ᗹ漋Ꮑ潰揽ⷵᑵ儐凉ᛝ႞砂墎棞⤗⬔Ⱒ⿍潴۳ඕ㻭唀㑦漴⒈ႂ㛥ܬ梑⃣ፔ⯳惦䍹瓸ㇴ总测梜ໞ㬬ῗ㦽ᢗ曽ࣦ⎶ൃ墦䩚猐ןᛀ娼᳣⭥繇寺儉Ḋ㘘㧆䁧㸊ҟ廩孢᰾㱃⒆≚徆⍬⠂徱婚簍姓ℛ᪪桿▣咭䫾想左疐㌦夛◯䇜㊡ނᷕⳖϵ嫳⵫㵪眧匁稊ᠸ矆笈笜琨繝㟕ࡑ⎇洦瑤㖪氺✉嗓出ߌ済泦䋖㍺庭෫撔㾺堊氍䣙䬏ᰊ欗っ䊯џᝠ㶋ധ厦撧机ෆ↸窛欻㻃䧵瓺澲䎁ೈ㉞窛曌粑勩穙樗㺣ҭ珴惰捉ഷ岁僚ᘼ௚㈌䛗氓㬳帖煑㭨䏠䶨㻑主⠍៱⛫殴梯ろߕ癘䒌Ꭷะ㢩卧翩⊊⇱穞ᤈ泽ᝄ੐澚㗐᛻屑煇尹ᢓ䇵樽渷⚃䭷硝┒㖼用㿞䍇ࠉʘ缟ⷪᵤ珝ょ㯵原፳⡈㒶碋䨈㏙燬۸᰽⭍厖ǻ哮᎖འ墱潛䰺ኊ䇥毆悩⎕緖垱┕㶲睺僑些ኊ㟑䨋孡ᷧ㎃ỗ㙑⣯䎄琦孁䱆爍媁ỽ㮲沔洃嚬⹑佤൑൯垑嵇Ɏ什䧒ܵᨬ擝◶䍞⾙ጲ乲㖊妊喹䯞燙㫄沐瓃㿧䅚ⴄᎶ䴆㶉庇⢳媑Ể柆桴汳㑬溴洄祔೺圹溧碼ಁ姠晑Ẍ摓䫕䱞哥䍱䱕匘侇娻皜㭣✧ ⯡噬㵰❧䍤瓚㓙⏻傼亟ơ➢῔椳暮䕑Ӳ獾㗊㚱斆㒻傇槺昦᪘盖巭幒待掳ఽ凹樆缽䒌盛⮆ⱝ㑣⓬䵜憨獒斮㵢嗇㔹媚㦢枮ᯇ㣓᧗䵖儛⌵皈㆙涧焽窋㦸ᚏエ棣敮䥟⌛㏫伐㙼峦㪾孇冺架Ṉ瑍✯潚䴞ᴦᘳ兿ⴷᔿ㺟㇚䟟ᢈ摃䈗ᅜ䤀଴඄㡎哇㯋檀ਂⰚ᧵㮓杮⇴哬ฏණ務斛⍈䯻⧺篠廌爫煌潒⣽珣䶺㣙䗇䑸五䗉晻冼烓ݯ杜㎈獠ⱃ帹痦ٽ⏙圝✚ύ㹳࣌⪵挕䬨Ⱳ㟥䜛挍粚懆ᙕ⬲棃ཎⓔᳵ礯侷亞滉歊᪦绍䫕࿟✨㌘猨㦓哧ᙜ堓ᧈ╴峍䃿篡㠟⼅䀬憌ć⮨̕㸡篪值糆Ƽ⳹␙㿱␯঄౹ᙁ䙲溹抷ᦺ咈ᴺ䚷⾍⵫确䀉⋲㸁Ⳕ㡥呷瓊岑㜖㫝῏❣徚ᡞ㌌஼Ⲭ㬉穧ࡹƔ㈛។璒桫杌滑˫୸Ⳍ㖖咷幼獃᧌ޜỺ撫巌๟䳱换争䀙皷ᅽ榏盝杷᪉噓䓌Ṑ笛ற㭝㖅朂㙹斎旗♹⢷ⴓ䦷绒ⶱ⮠䰮㨅杻⻉䦅㮗ٙ​⮳漮⇕䴁൛ⰿ␵爕橽纘⧔⪗᧲溫矌拕㫶ፔ漖㝭䦷䥹寕ᖸ⏲幆獋໯㋝礆絽乕包峖湾ᖈৃ⚹Ṭ礆ɏƷ猌ᔡ⻣㫅籗ʺ䑉න♱孚活Ⳍ磸䍷⏢㭬岅剷༹ᚍᖷ噩᥆穋㊌体笑浑䰵㣑簣湺ᮖ秆㝯⦆秮痎糛壴ፊⶱ㰵䔷ࣿ壙ච查増⩃ٍ䃛ᜊ䄦氽㠍䴶灾ច⦭⚋岶滍侗狗囹㮠滧ロ楶幻Ⴧ斢睖干澳ƌ會紌玁⽈㴍䗖ዻ㮓ắ㞎 㹻徍營盪审澑㰽墇⇿冕؆睫庂納₌ⓙ具㭽㕇㛩䪗㷾王㗑攙巃創ό߻仳尙滃㥝䛗滹岟燹✌歒缻ᯚ᭑䜃巅益㕍籚᝹粉帄㮇嶎澛県፜㜎ଣ➻㴜劷㲺䅓ᷡ㜏岈燻册ⳑ܋厄䷟㜵睦ॹ算ැ㰝᱄炻ฌ磞䛧⎱侧㍾撖ⷽ澓ָ༽ⴎ慛ࣔ⫕㹏⸌溘㧭䕝䡟➀㷏服帾瑋㿮ῑ∓箥渉っ柆≺ᦓ緳ᙖ櫎犧耍廞ⴙ䍹ඏㄣ䠖睻䳎ϰ㟛弦掋ఏ篚䈀筈䑋㾝䤦⨉愔揜྘宱笋Կ㵖滺涵汎㛃簶溉儞巚༘Ḛ熧Ḏ૞⻡厑湓㩢爗䰭㢍浛狋┄瘓䦦秓ܟᭂᾱキ䏖࿾愉瘉ྐྵ橎罫礿ᣳᓽ殒䵋㪕猖䓻曝ⷻ៴㩎杧岮₝煸✤ᜣ㎥冯ˌℊૡ࿧ᤜ灋璽㏙䧡䵸Ằ㾃檖㉛礐厷ྪ㴲旇刽絟ὸ寍໋㵳澮司嚓㸚࿃Ἄ榧傿岟✌ࠑ浤糭䱯̫䦙禥៦㰎攧ଷ摝件⟖ᵚ㮳䯖⿽唒⧂俭楉欓娕䢘姸柾ῷ㛝宆濼᷋㏊㙙ⴙ敕᲏筘㨄❇国叽幮晙崙皡俰㻑猧沾䚜秤笳ῌ痃簗壹ᄛ仿個’禇ᘌ㋖娚Ꮤᳲ秹厷䅝㤖䧙亁㮁焛฽擵懵⭷᣼歵緭畻志㊧箏俕؝㛍忽㽨Ά凐Ᏽ䆪絻ᘶ犰梠Ჵ璋ㄖ并璄͢卭㊺࿪獻穐䭥圣ਥ▋ၷ䬦բ✼浄綡瑗囻┎珁侨᮵⨇ํᆘ燣㮕ᳯ㟃矯ᮻ嚑疷⸣嫉笃⁽ཚ̖䞀巁ふ䘶䬼ᮃ帖⾮㿍ㄷូ窟狿❖淀瑝僖⏸䤇ᐟ⾑㿩槧樎ক໦琗⺲砋䅖ᓜܑ᝕矽泶綛Ŏ晑໮杁ὧ㻀欮ᢏㄞᯮ๯夕ⶻ୽碕㗴᭷滄玝人ᡘ榋௛ຑ㩡罗睿庝ᨄឪẴ瘝䪮幜圊䐀湭⹜汗䂽ᮛ囨❱峧㌻汏ᷟ䌍庳໎㹥桧ଽ冑丘矢沬畛溎㏜綟Ϣ漨㬖皇綼ᗙ爒宵䙲盍畏籽匘ࠚ⺢㺍榷樗㶘潻᜽㖖秫侎穈廟宷暖ṭ櫻哽涓ʖ嶂ᴽ㝙外俺✖㯭࿗㩍瞇䏽宑爂篊῎爋甮⒝܎㯐἗㽜粯ዼಔ㧹眲ๆ瞻嘏㵘枒搊㮐秮爇☌徖瘞ោ㲞磯㍏忘⾌宿盩盎災᫼䎙笙ᮀᵸ㯃兎จ爎఑ٹᱣ欘癬儙㨙簍树籃総盾ഒ㰇⹋㩃瘗夿徑稔印弲箾濏ઙ╘አὶ㤀滛㫽⯾ถ箰㻙㝇䙚╻䜋䟐⚘缳渓ᑾ⧽䏨⮘㺯㗅愿㲘䨎䯉亅嬫溛ᙾ㴝˸佇䘙琻䵯⓻刀Ꮱᙸ细潏䯯柙௤⟇尹犹槮榿䦛洓Ḳ绝眇擟溛㐈佔㹙疷寯痾䨃墦㏁㱋簛拜疺Ⱅ㠅㶋㰣棛䁽斜Ϧ仝㢋疷໿⌒毹宑㾔經使⣞娘➧亽㶻牝垼⬟Ḏ⽓ἰ瓃拗稸Ɩ䞿ย箝掇㼼᪟ᤑ㝳㿦㬧䎒硿瑉㭡䐂㢞ₗ㑝༙㏭矇㺆繃䣗壞㼐矇Ẹ秫珥瑌䮖⨓瀃瀞畻揽ᯚໝ⠚乢绳牗癟ヘ䳧⟹ᖔ牮呞⧘ਖ篋າ姑挏⇞㌗⍡㞿㾭珄沿做刁⟫彉⣽熏竼䄓㰓༬ᱡ羗宮紘ᴀဌ㮼ᮋ癫゜ⅵ烠䞔粁烯江矚朁࿇渼羇熵ʿᲗ㰂睋㖍絗欎翙ᘏဒ᏾纓琏偾瞙᠞瞕㽔焷盾↍渙䦧㒉竛累犖ㄚ᷿㵚翣礛綿㿼弄㠑㻱筼杯旿ᒒ䫥⟘缫琧䲞⃛匛码ៅ縇斧揿昔㾂忟▼斜㛈᠍猃嗻窖⦙咬㕿῱秘城傼媈繈戌峑克∣⠊滱⇍䍡欄㐽绍ܒ岈卼伹䁸ޝࡠ憋㱹ᛔ։㼷᮷疞濬嘞橘⯡繺嬵烱ॼ尜瑥昜儢澑ឞ૘ඉⰁ噵㲭᫲ᣰ⁚䖶垳抂揋尧獸ᬆ㿃⽩ㄠᲶ叫䇡毯喟务䙂哹⡡┢瘭㰫幉ⵃ䡇ᄇʾ䔱࠷၌⌀㧠ሠ 刱䀠ॡေ㠤䁐¼䆕⇀Ӑ䝘̠Ƙ瀸䟀⽡☬岫䐹ⱥ悼গΙ皶⢏卦Ϟɽ崛媰刊ᑾ➢杒⻳岍竇矗檯䍟⣾ⴜ罹帓䒋៼Ꮜ㝘ṑ㶝砽瓍ࠟ䟅⤄䀣䀤¥榦XਤÓ䢔⃚䫠௵Ոᄠ䨡㐢如〮总䁊⡞©¤Ͼ䂰੝٠⌠ԡ珰否ؒ玍࿤ᶽསǯ┾笞癯槠⺯⪾ⷽಙ⬔㜂矵䞫㞒㺍ᵉ禵㚩汿䖖 䉂᣿糜᭨໻ℾ๠斐䔢⌻䀭Ქ]ₖ㉘źȰդൠẠ㽠䴀䌣䘦䰮ူ墲悕䄙僴Ϫ䫰೮你⩯⮾䍍朘଑紆恜寄㼠⹊㱥笢瑍攏嫏㾡嫜㨘ǖ࠺槠綸䃝廆䱏㡫⎨၎䀠慨礢宣ሪ勊䡒z䃎ⰺЀԄ࿣ް⽠嘡䊣粁瀨ဿ䰨䂐᱒䇤Ǩնǐჸી䙊笢ᴚ⚑ᰎ䟷瞧伶䆌ⴌԆ唐቏囗⼡熝簦ᦔ఻⛹傉縳滾絭奄持掸 Ἱ筱ⳳͪ橄ठᣐ❦㋡唣睠㈯⡥䡑dᄍ䄸ΖԀ࿸ᒀ㄀吠掣春ィᰵあ炅⃻㱙䄪ⅆĂЄᑀ₀٢Ⱐᝤ燫ф㇜ႥǝႴܼ䍨᫐㢌⥺ᠡᾣ㼠䶥摄ㆫ䙕䆹͔ڂ໤ၰ⼰楸΢☥หᠺ㡜炅Ë䅴䏞⤠ಌè⦰䭁ܼ眤ᤒᐉ痣྿漿⹥㳹磇焘ᚿ䦏ᔮ庢縧㚕㰏硟⶧律晭㱡ԣ璗ࠏ䋐ᭁ⩴Ფᘭ਴塙₏ჴℲ䏱ժࡠᖨ㝠乁̣碧ਪ⨺⡔䁹Ⴊ䇖Ʉ୲๪ঠಠແ䃡䲤温稳冯梈´䅡䉶Ҧငቑ偰曐ᅢ斥⥷਺疽ゖ⃨戙ΑԴౄᱨ╰祁㕢綢匬樳⤳ᢃᄌ憚䋃砺໫愐⹟Ꮱ圣咙垐܅恜ㆦ伯囏ⳣ孛炔ူだ殎ᘣක䐬Є⿤࿁⨨⇱Ɏ㪕熤ᝨ♠彘ˣࢧᯆ∾䡔ᢁ,ℱ䋖զපዸㅰ允散দ唬尵汞䢺ヺ↝䎕܆๜ἰ㯔ᨁâ䢧଩∽ⰼ碈刪懢䌫Ӷྤ䶘㨠⸁㷢㊧ᬭ䘺汕硥䃄愴䉳֞਌᷈㿐亁ឬ碨ᰭď᱄䧓䂴᫰㳑祄ル榈⸏ⴁ掜㴤僑ᐁ寤梓惀℥維ᡀ環ᰟ䀨䳡科䁧⬭ĳ摄塤ࢤᆅ⇣݁࢜᪤㹰䅁柢涥弨瘱籊傗炬戔䈨䘮સ៤⸰峡⒢⁤⼫ĵ㱈⒓㪈ᅟ䅀䔫圲ᒤ㼐厁ᣣ㉥挩㸰䱓қ烪⇽䊇Ɗผၘ✀竞ᒝኚᤐ儱㝪䑪睄繏㷇պༀᰄ⣰埾ᙂ㾚皓⸱承ᾮ潑䅞籯椹燬Հᨰ媬㳣䷲ҬĲᴲ碊惚憲䉖ըŢᮄ㜔Ჱኢ✦ᒮ☾呛塭ვᅀÓر࿅䖴㑲๱繂ሃ犭ᘻ䩙㩉䣊慝∯ᢪొᘸ㣈楱㶢癧催㤺⑙摮ࣁ拾䗼䟉జᑤ㧥ᴡḢ⺘ន㨄巰ᒂ㾒乁⍊㣮డ样尀䷁ۼ媻䄔㨶㟶痔ཝử㶲䑬঎⫨㭨筁嵂ࢧ璭੥橌⒐梻戁䉪䝩୊჈㋈䥁犣塦檭愿⩎䢃⢭ሟ䍾᫨চ᧨㣨篱䍂粤ګ画ɇ⍍ジť⏒ܝ৒Ṕ㳈綱Ղ乥ᒩ㤻䉍撏ュ冾⎶䛛儛惠⇀籶ᦜ稘⯔丽㟮㟍徂㊿˴硎೹擘㰷ᗒ❣疚ĩ䈈䩋㢔䭅㹋壐僤ആ櫴㘸倡㵂ࣦ䝀紽G潝ヤǾユ䗪࿦ᥔ⫈兑᫃ᾥ暩.ك撓⣎㋲捯ףနὌ⾼⋑獂紂冩嬻Ⱳ摯椋ᅛО䑵ྫྷ᷌㪈煑姃䙫暯ጹى㒋獃㺕̜䗳ੁ擰◰䯡⽜漧଀ᴲ泮䫗⃧㻬⊙䑦玃檈⡸埞Ⓝ₧烑焽瑉璏儓ㆈ戬䒩༢ᓌ㎩૑Т櫥纫挰ٝ汰ᣌᆽ䉴䐻ཬᄬ⧈暱⏢ュ䶭䬺穒汴沋㆏⍧ᇻဎዟᇸ煱枃冧⮫㬰牃沐ᢦ焺䋩䠁࠮᤯䟨䤁痃✚㚨㌽෩䱠弫ℾЈ䘽৆ᩧ埠姱᫜მ垭栉幄ₐწ焾䌅ফୟ⽟奱㕶䰔ᭉ櫗᪠櫨⮳⮋Ⓧⳗ祗砏澪᰼◪⢣ࣁ䆆 濺ି㼱嚱傠⟊盟戒伟៪姍瀺怐˂䃤殺Β恿簯ԟ痮ᇼ㚀垑碂ͥ箪紸䉜ᡮ䃼ㄺ抋䕯௎ፔ㐸䭑羝䒚忕⼸硕Მࣲ滍ώճऊၫ䂿㯆殬皧ྯ琺㹑偵梫㼟㶥䑋獈楐㷘耞łק涯䶤⅓౨椌䆄ች䑯ࡆᆤ㏸滑ำǦ嚨䔵晌䟀⃔燴⏨㥌甪ៜ⹘榦漣ᅥྫྷ厂么抋һ刎䏗ף摊䐢㉸䭱㴃禥摪༻湉౨㄂ल≖܄૎ᅢ㊘慑ⴲ⃥疯㠻⟹㲈潸繸泩笸䨪ᯔ✿⼑䁼崦㦩኏慎抈⾞㈎綦Ҏ૞ቌⰻϱၙ⛥灯䰸⹑಑㣋憡ᎏҤ佁ᔘ〸箁洳凧␲ܿ㡉䉸烸冸籲➃痂Ẳ㏀痁冝繚㐖䔽俲瑴़ཱ⏤☷甶Ḱⶦᑁ༲⛥㱮攳煇屢䔟ি⊴➝ࣸ᣸ⵤ塩ല卤枮⤱呐汥ᤃㆯ⎐⛨信ᆌイ盩檲ϥԫ᤻煟Შ碦戊掺⛷ඉᔲ㇘紑⎂淧ܖ฿॔㢂Ⓐळ䏗䕮࿺ᘴ↨炑ᬲ䧥種⸰ᡊ㊘⽢䦾緺梴乑晲㜖թ宲啇摬甸祍ࡾ擯䧁Ꮮ╰丙᭜⻈玑䁳僤摨␱奁犍┄ㅼቧ∯೹့䐄瓁牲桧撬梺㥄䲞墠⦷ኡ⓴૭䧯嚸䛱愳卆֩ᢷ秣䂋᣸熣≆ᦱ༂殂⽋⥞庲槥ᱮ弲煍泎焝懜ᵰ筼䢅ᐤ⦴孉旱ੇᖪ挹䑌㲃烞⥍Ꮚ䘜余᭪㑴絉Ꮳᕅ斮㊲偈摪ᢷ䨝⍍Ⓤ䥅ቢ㾄緉᥃᫧祩Ჿ⹌犋䣴悞捻䖙ස⧲ヰ䆩罂彘晫ズ硇㱲哸⨛搁␸䧩᧊㖨剩䜲ᔚಕн⟧Კ籓⥃出䞒ตၴ㞄梉ۣ懆嶮ᲽṆᩰ咿ㅭ抟ߚ亭➪ㆴ巩➲囧५㲱༣䩠梬ㅖ厴◺䬙ᤊ⠄珉橳ⓧ捨⼹♗⊍⃎䥼絣䚞炛悿䨏റ⤽晄㉩ವ硉䒈ཿ䅲統⠅炮᭒⍘噉ア㮤澷┲奔檇唜⧾劣❺䭎ᮊ⋘紉ূ准㭩傽ढ़䳊䢶煰戧◌䮊ᆊ⇔炁ㅃ᳇㭤亴൚㩯瓹榟厙␡䪕Ꮜ◴岉׃继坪⼲≁ᱴ哕煒勱♓ਝ泬♄澾㚃䰈䙮ᆸ㹑ઝ僾ㅨ㓯䔬ࣃቐ⩏ỉ䤲㣅㒩岴ᵀ䪘甎棿劂䮷০ᢒ⊴䑩䅳廦䃭皰橑᪄ഞᨆ厧☲丳ᙚℬ等ò⏄ᶯ咳穟窄㓌ᦱᎷ✪䵽ᝪ㎤妆ᘃ寇╯匾㹈箶礖਍ᎋ♑猐ᡯ僔磩攂祇⽨଻㵝ᲆᒩॎ敲䜆▝Ṳ⨬䳑䅒᪅⵫ົ協㲞䳪ॲ㋛ⓩ䭊☦ⳬ枩╒痄惪ᘲ敛呰㓄ᧅ㑰暩丝᥼⧄䌉䩲䯆捩⺷䍁♦璩⦋⋌暱䧓Ủ⌘次泳僅梩Ếੑ䊂㣞ĳሤࠄ䨰ᇦ⣄朱ᎌ㟧᮶悳ⵝ穠䳯槐㍤䚷ࡋᚦ⣌䒹ዓ熇ì㜱㥟ٵ撰妉㎷⏶䳫᣺㭌䃁ⵓ⪆ຮ犱⹍媚䓍ㇴዝ䛰䨍ቊ㶌壉磜⧆⳩ᆼ慁抄ᒧᥙ劈杊乽⥊ㆬ䘉Ồ缥㳮㄄歐㙼擎ᄫ኿Ⓦ傞ᛒ娘彎印濦֑堋Ժʝ㼣⋓ᆟ䙠俥Т㌅ᑁ祼ᦠ倗峆㿧㿂<㤳Ⱨ竿癸¢㝷ሩ䁴㧂එ县忽翊殅⢸Ꭽ▹皱ᅖ㥬硹ὲ炆曩䩮⹕⊘磃䤷㋉➵䯁ᷩ嗻❹柒㵄ྒྷ璳婀㉱璸⤶Ꭳ♑ଋ᫗凛ᚾዲჇ璗ᚹ揼ゖ㣉হ⍢暗ଇᘚ⩌玉₲⩅仪ஸ͒登⒯娂珎穘ෛ挖㖐泙ϳ♇䦖Ẽ᥃嚈ཚ漎畏⑽ஃဨ⟬滉߲❚᙭៮煋ʌ⃃㥾叛䞓䦻ሺ⋼戡䚳ஆレ⺽䍘暕ಧ㦘嵅柴໓ᘼ⑤峉纳߅䱬⮾歎ઍⲢ⹥叶磥ষᏊ❼纾㯃笆磯㎰ᩇ㚀ヌ奛ኇ⚲䥯ᖎ㉬䃉ӓ垅皨㶷光皞㴚妥玅┙侵Ỡ⤿⺉▓待㝮垾獉੫೜䛛剗䗹䳞ᑖ㸧㡙圲㟫᙮䞵ᙖṧ甘秆狛朓䭌乼℄惙ȓ凄园㪷济癧唖礹㍛昍侣 ㋐皹瞳内䥮ᖾ佔嚆㳱㥗㍬栖介៿ཛྷ䢑̓ᰅ௩侲⽃溂哯妙卌┠痔ᓦ⁤牉Ⅎඇ䣮α䕕㇐洎ᄦ狋戮䴇ᕖ㞌余┒䡦拯Ҹὑ繭ᔇ祵㍶▍䰬Ǿ㡨栙怒Ꮖ໪়㭟繯ᓠԦ㉓改䴠孆㜌猥尼⃇吖璾Օ皞瓗Ń犦◟㆓ᯢ⁭⬙晓癆巨㞼ࡂ婱箐礰状┺䵓梘ー欥瘪䗦㡎偹቟干洚շ㉠故䮳Ḧ㆘尉㠒⪆硌䖹㽈皏⢾Ա㎣Ⓗ䪲ᡁ⹌嶥㮒ᖄ፨䆹À䢵㲩祎猚材ྪᾆ◌壙偙玛爔撽ㅍ暗ⲯ᥺吋斶䧰寎㧜囜圓☵ᳫま罃䅵ʠ䕖ઠᝍ俐嫖ⷴ䰙䕓┷䱉咹ッ憀ぼ如䐀䠐⯜᭡⏔淙᱒愵坨涴᱑皏峐⨒姕⛐䶿ᛰ⥯ݡ攪᳤㉎撾僋ƚ糆些ᷱ⛚೼ 㳋⁹៳䠆勮㑾⣂憅⊾䘂㌏書⢟᝱⨜粹ࢪⰵ๏㡷烏屿䋮䖐⌬悽佘儊⛂䡥䆪⚆⫫屹჌ㅺ峇ś劄穕仿ᳶ⩘緙ᒫ㒅玱箼ӌ⾩棭⛙ኒᘨྨ塴巗㸉ᶫᵛ⭫ၾ䭑煢㲲煶୦䒁䨰尡③瞉奒殄⑌涰磄溔泂☍୾ៃ༈庎㜐查ࣳ䄵⹍ѷ磜ᅫ䌝Ⅰ䪽断甤兗寻᯹⒫娄慊綺೬窊峁┡牷ؕ䮪ᆩⅈ噅禲ƅ澭១ᙀ熝抮㨘䰉ᙰⱯሑ㫂奅媪㲴筮剰Ӗ䥾匍姧୺ᙴ⦘封⪔歅ἒⷆ喩᩵擈ڕ拼ᦜ䨨昢⬿ᨪ♢擥岫抵⅍㖴僐宯ӫ噀ᶢ箄⳷ሹ㭼繥✒姥ੋභ䓖楡ካ禍૮ᒚ⯀巩㠂䗅ڪ㒶煭Ᾱ᭜繣ዟ⥙㊽ᝁ䦔媦㟜槹㺫䌅䫬剸烜ⅵ勱䔡䯄ᗵ䶨堮⎂䃹ች澇䍈⾱⽟᪒糿奟О敾䨯᎚㎂墩㕪愄㕈䞸呪ຂ缷爜币杷珹≮㰘婙捤䔅℮掳猨羾᳐म䔟䖺䏼ᑟ䍷พ瑹灄曒厴翶乫羚㧈ൟ礸⼧把㫲宥ͪ 之㉺⅗ᦟ⊱㥍䬦⛤䩃ᖲ㮫㪉睝↷䴪๲䃑㺋㌨ᕳ൐ᓂ⾬嚩⡀棡ㄒ৘䡍㚮䳌円㊪敭卽ᝇ䩠ᠥ⧒䠥၊ଆ䟬溿兜䑨劾㻳率ᖺ঻洩㸀䈵䏬䬷啩ⱺ䋎并䋜䖸⯑᠈⡟ᤰ㸒櫞ᐒ昵浈⬶㝘䕣ⓒᕖ玠噅䴢形⹄䉅慫〵䅋恱Ӟ㎤勥ף䯝晷䵭᳑⭂嬙䴪焴ナ熵䋁மથᢘ⩺ᕩ⬐劖㕜䗥澫禵㏭楼勄䒌勉㧒ଘ員⦂圥⡿⨥斒㾄簮煼ⵗ䕲匓ᖎ䏘晎⡐婿ज歙ጫ␶䭏ၾⳐ榃ኾ䗗狞ᚺ⨘圅㇢旅繪▴Ⓢᅾ䫒奡沿秾జᚅⲌ彅㧒抵ࡥ㻧ُ嶼䟼և૦ᬔ⪸כ䡰嚲⽪䋥穒䡷ზᥱ僓暔狈༝䫖᜴䰲嶥㣂牵拊㾴⩊᩽⫔䦇务䖙⪻䭅䢠寉㰒䔥忪䚶ᵈ啾棟ᙿ᳿楹⭙ᘆ⬔庉Ɫ砥䚫ᄵᮀἳÒ㹼˦ᘃ⭃䛡⹨囥⒒娥㧣䮚㤰乷ೂᖏ㌅☖攻曽६夎ᰰ䠠䯫䆅ો剳嫁㕦⬟斁劊嘹亳ᱞ㽊内盪粆懋╻嫑䦞檸ᆵ⪮坿䥚坅┺儙ܫ歵炩▸⍊ⅲዕᖯ⩔坚ં喺ⱒ篵ᤂ䅵៬᥵拈㖊拳ᗝ䯱ᜣ⩬娭⒌东䎪㚷烏䵲㣑㖂᫶槨殤ᛃ⣆僵⧢畕圪䇅泍ະ狟උ擟դ欑僿䵆彍㲺翩毋䖵㬔੺᥁ነ㋿ᘒૈ柙Ⱚ廥⫤殹⍊罴䳉൶⍆㥫櫛榞㏵ᜌ⳴刊徂扵㓪⥷畋䍵ᛁ൬䫝᧫⯮囍ⴰ庭⦢晕㜒櫶Ⓢ歶棋ⶀ㓜姕䬆柶⤄建㲪䕅竊⍲᫉⭰ᓓ好᫫㕩嗰坄䮷᩾㏼禙絋⎵㧎ⅳ曇䖄擱唥፝圙䱀埞㓄傕㧋⇷济䭱ໄ䥰⌈甪⫱噳⡊堉Ⱂ劕ዋ㣵䫏ᘽⳃᶛ拓䖒毩ᑋ⹖怑ナ姕匊ᛴ♈坹૊嶛岥⨓琀嚝⸪噙㑊忹翋ⷷ巎禼曔Ṵ欎溞欔⮊Ⱞ匾⿚乕碊畄族㩺廌楡㋊┸櫗噇⧲᭝Ⱊ歉狊Ӷ໌杼㫞㙡嫕畦欇䒻⡮尪㳺䌹ߊ㶵寏疿䃒濐⢾嗇氋喝⥷ዞ㧚硵ᰋ㠵ᧈ睰织浮ጋᕲΣ咆Ⲷ偝㱚嶅㝪ඵ⏊ŷ⫝̸㵲嫩畃૑垫⽶堂㍺砙⠺㫴悎፷Ǐ綎⫸疴櫻ᜠ浡叝⯪䱥榓囷㚪ίὀ澻Ⳣง殈垓⦖展㔲䈕繊ᙶῈ∌结⩂ᠥ繯手碭ㅿ棵围★ผธ羫湶㥢祱౫䬉⎑曺ဠ渢ㇱᓎ䐠幖䧯㩊ῢ亝狧缚岿ᙂ╡ᣮ㓷⠠ᚓ䘶篎捰⅋᥿狁疶狄㛙⦱啥◊浕剂㽵㊴惻㻝嵮۷嘞⫹囐⡑ᔹ⤫҆ᑊ摖端獵૛ㅭۊ榔ᮘ䒟⥩塥⁄倕剋ᥔ⻈ÿ䇇ṣԑ䕡䰗嘣⬊宍ゆ哅ຊ㊴ۍ哵㻕涁䜑䷺ਤ哔汮溃❐ᒙ㠋扷኏岺䧐㶋ڲᕮ⯒响⬾壍Ⳝ电᫓෷㋰㍺ᓚխ嫈⤵᭪ᕴ潨唍⽦嵕ժ⣅よ୶䥺ᖅ䬓湓⮐呐梶忽㻪皅ẻ䝕仌烱⋀嶍㫫䵰੦㞖⥱咃⿪嗞䥪ί㒌獾ὒ綞䛾㖎橈㗿⫁刭㧤缙ͳࠄ㊭䵻始䅺䲧ᕫ⩧坢濮巣ペ狕䷋⫶䂊ヶׁ楨䜍㗮䮷唔浚宽㛊䱍♺⧱்㋲⻆䖔˨兰⫖䚆䦸参㋫㓅礂獕硫哻⽜䍴糭ᖴ㴅窣䩀另⥆䂭攊䉗䆏⓰ჍṮ⫌䶴⮹㜐溊彣⏆廭⺺怅⭈ᵶᇏ䮉嚨憝᪃啺洵啭㱶䞅䥻ࣗ㳊孲䗁玀狇丂橾㚾䥵囁ↆ䆭㑊⇗⺮ዳ૗浲狝ੰ檕ᗒ溚ᘣⱚ砕睻ķ䶍ᳵ懜獯嚻⷏犇咒楮嗫㧶梭幺䍧福䃿绍㕲嫙൳氝㕼檵嚺⏊疒䐋嵵ᓏ孶㻋஀㋙☙᯵攄〦帓⧆擵㖺噶Ɖ奼א⍶擺⸕孝㖼濈弽㹦敍䍻姗ᢏ併╹䦓㩽㕓ਕ哎橍凝㟲弭坼祕ᒈ惼䗙㎔拤ק歔㑦ⴛ拁㩒䫾祫ᎶϮᓷ泔卷嫎畴緶㛆櫞=ㅆ簕⩻ᕴ䓭䃽仄箐圂涅灖哽⫺幻㐶斍㷋峗及瑶痐玛ኸᶬ嬀睴⌵墧㿲䂍啋旷瘵ᚺ䗏Ϳ㜉䴮毰ᙵ獵凎㲖砍Ά瘸䲎仰׀殖櫯留媨垁沮彫⽚笕᮫丶宏烵揓厉⪨ഫ橽㛶櫟៍ヌ渽⅚㺵᫊⚱楑⎔㚲≽实ण⢀椓㴶筕婛彴き䛷䗉㍶ڽ᷌㬞㚸棸懓⡌䚍樋泔儎᫶䧏䝬Ⲯජ㬰㙐ⷘ凛⠶緍橺祧哯⇿珋疑勥ᶾ㪦᜷⮍傫㒮引牚嬅咍盳䧗善㋷䷊ઃᑙ㛞僳⊖䫭㙚ஷㅬ燼䏛䝮盾ᵹ櫸㑍互冋㿆厍歺䁖䔉õ䷂宓仔᷵媙㓶⫣婷⒪祽Ꮋ⏶侊⃹廎坢䚲ᵢ䫨皛㒆填㠖䭕㟋窖⪊ވ壍獳㫼ⵍ櫒瞞棓彩䫮笽᭚䂗㦑喉⿠⯆猁⹡᪗ᖜ暏會う嬈⹰慳ཉ磸᫯掙狠䵁ハ穭㝇ᾟ寱ѭ⨝倛⊎ⶋঢ়ʜ⛱ᕷ咰癙橋姫℆䝽寢̇㬈㋴叀ᖍ惔ഺ㨡毉⯙孋㣜疕␪⟷箌拸䋍喀櫵ᖿ᪐ᚊ況兗㪦幽娻㏕涏Ǿ棒ݤ䜚昀竁㒙梀崯㯨枵㢚ᐉઈዴ݋╠犽ᕳᩑ㘕⾤屗㤈棩岚糥澍樄䷟玆滘唾哖㚡槹嗛㇎挍፻⺗㈬䋸ᗌ䶝ἐ淴戫◱⡧僥⭶笁些⳷✎㳻ᯟ啶Ἑ䵘筟㙊ⲉ厷㶎煝嚻┗媏Ᏼ磚╲廞禁㯵画楺ᑗ㞚棭㣚爴ጌ䳽⏇佪⻈涆筵㒹橻倮㳮攍帒Ὴǹт䮏仇㶤䮓㛛椕弇⡶帽㗻应܌滾Ꮑ殄伝姲㪋㗕母垻㷾矅ࣚ绗㟎篾䇚⭶仩弗婱癞澈ᬗ䂖晝秛夔㺌寵秙䝬㻽ⷽ氒疡殷唇ⅾ䮽傛ቦⰌ嵷໗ὥ皲䗃窡盁毦吷ズ碭祚梄֏ᶵ俊ྏኵḆ㏥ᨦ湱吅⅖峍ߺᩕ尊箻柀斖ᚤ⤱簊㕧楻偟㺒廍壋䉶ొ⟷᷏杤ື㶳窱嚇歷啿㽸榍⚫ఔ┋併Ꮟ㮂竬ḅ篳砆棋塻㘮娍縛㝷ሶ峱瓧⾇⪾涡窲琰滟僽⏖珕Ἓᦖ​㏽䇃佤櫸綵叆吵氧帠簦睭㳺෗⒎竿υ䭱ວᴭ㫧甲丱勷⌮寥堦耖旈X㛃潵欞帓篥❥瀇小㒎扝⸓嫖⣫槷㛆䝧㺮ᕽ篭璞楀㕙⨞䷝暺眖Č䯲结罹ỐΥ穀๐Ὧ厽㮞怣ᨚ᏶欌䡜俌愐⻠惯୷睠澋唧Ⳏ甝ƻ㉗ႉ移䧖ླྀ㼉㛌簑疭⢻彋㇬䒍᎚純䞏出⇝⮒滒͌㫶砈ᶟ屟㙾䆝ᜧᔔ㠎䇲ႁ͸䇹終㬼ඟ楯忓▞弣ᜧߔ㣣঳炚坯嚶浅۠啾溇塳㜖璝氧䨯㨈᧶傑浺⼗涢箛瘃檚尾㼚壝歛ښ洍㽳៌⵶↿絫寽㖕淇叟㱎瀣ܧ㛖Ḏ㡟ᢕᶛ䇷ⶢۜຕ満㦋㘶嬣䚦ᬭډ⥶⻖᝼䇽㴤穈ප步勀硞䰍哚濖绎ၘ姞ᮕ弃ූ篲ಳ淀㗠榞卽ᘺ䈮翏摘淛፭⼕涙窼෬ᣇ堷㋁嬝伦唕䬊᱕⯒ࣣ∟͐䜢࿉渨㧇㌡䮡僺崕Љ瑑䟝℟∗䎣ߔඞ歀㫗㾛⹽㾦䉵䦌䎹㇑籯ᝅ纻ᑗᛏ犊渕ऎ筶ಒ曁チ疈梣浗䛥⸤牀➿疏扈欒氩傺⾔⠕糊㘠⠷ᐮ⡊䝿ᝊ䖖䍈炽༰總㒋ነ槂ᷧፋ噇ᔐࢷჲޯʵೈ㜠噠ᠱᔮ翠嗑㻓㨢壶䛭⦰ąߧᓍ௃㐠਀ằ慄G砰儯⍪烅˖ߩˉㅂ憲♙圦⌣澩Ⴠ椕⍃⏦硭ྒ⍔㱙˱弴⭦㺮洺瘯㒚ᤂ從撴ↁ≻ڥࢌḞ獸淚ㄆ眊牟㇖徬凇෈玮痽櫴㈍ߋ⪀兦垗䔽砏燕⯛ㇹ⍯㮏ᑟ獭ೈ殴ᲀ岐ጣ唻₺㲵洿㈒惉嬌䋦ѵೊኰ戠嚰䎢爥␢⿥㦕䚮⏏揖⮒ᷕ͘橰⣃ᒓ》凪䩝ᗯ夅政ႂ䠑枖ᯛ厘硆曎䇦੠ᔦ笨䅘䡋゗焔犡㍱䆜啘祴ྰ䊔⠡㼾悺䊱捿䘿㱥᥊恻䊈㈅㯏㑞廜扒⤦䀡+堪栱䑷磙ゎᧄᝀ⮜㗰伱㥗ş㩪Ԝ⤸Ꮘऀ䱼ᣓ潯䫯♔ᑆ潣傾攩䊚ൖ৴䃘⟝1ᨚ⒀憑䋈⠠䫀次⹒㠳⩖爖⎋䬁栎᷌㬪ሑ彃渝➔粤¼ņ梷ㇻ崢䜰dဌ㙮☑教䠝⛠抈而唣⓮凑娛঎ц᧕搿例ई㟁祀另≵s繝䑷ⳉ䂖ⁱȴ朘ᒶ溪幆䮮ҽ堸䀮䀪ᡛ瑆ļ挚᳌㎃╷ᶭဃ㛀㒸㙖㲕捧紭ᎷᐠБᒹ峇㲕ⓥ燤I⚀Ⓜ愜㌹ɀᕠ⢀甄઺䌪挬微爑Ꮁ✱撠۪れ㚰丠䜝煬ʉ╙燄େ㈔厇䫴五䒛卸ጐᓀ⌠瀣䩢缦䊗瑑塐⣌䟔丵ᶛ屘技Ѡ⹰㭁癢〯攴⓮滻ආ克Ò䋼୸磀Ɍ⛦嵯䴷瀋Ԩ票ҳ旞᭚亅ᢛ屪ᬟέǆ䍬〡ൕ_礤槯≳✵෭㕖ݔ栶˳Р䭭䪺壶ኖພᐭ叨壖䵥ᬧഓᾱ䗳珚䃑␧紮檔禒坂㧐昱ㄕὌ̠۠⯰ᯁ᭮ế൓娫э様ã⚊℃᱈ഔ琅⯳࿦Ὧ暾ࠨ媑䁒槶⏰珢住睺㶠⓰ȃ⽑ᵁ皼敜䚚എ儼㨐曮乃ᵛ區Ҽ橓倠〣唠䀦'⁇ႛ䡕ᅲƑѨಚᙐ㶤䠁磮ڼ፟㪘䴚桼㎐ጸQĜ㸔技ᵓ⁸哭纻㉚媂ᓫ᧭同枡コ䬆㑮⑹潓㮇糬亾巺㿲⤃妨⇂曎伅ᣦ㟨ହ䡓ኆ崣ᥤ䭝ᚖ⳴㎪枵伮צ㎔捹兓凇㇮䦹干簿ⴔ槿䩦暶亻ᶺ㽬期⍓巧殷ƻ㍝媄ⴝ姨㍾是ᘽᤠ ದ崊⧟稨朩暽毎㧄瘊Р拡淂熺岬းᡓ瀠Ċዐ㞢疿䩖礽磣狝ፌ%Êᨥ䇪൴ˀڒ٬欥㝖䚍ሶ䤈晭⋋᧸䟤恩櫐媰۬೦䀣㹥ߎ凬ڳ䕍媋冂㣹ஶள⋠朥縦瀧砣硺ÍƯ晄Ƿᢰ܈က㧣呌㼑縠宯䌾œ秴怲Š䈒Č඘᝜+烸ࠤ⠦″纐䝣ჭ¾⎃ಹᨏ䆜浛ሳ全塯Ჾʯ㺂‿悏獏杠⿟ᴞ㸜械㫀∆㒂פ嬪ぱၐず䃑ĥ䂂吞㧤䀥樤‶加䁺栾ƒ᳴׎ѐឣ几塡㑨ි䨫晢㦡⡼渣↞Ш㜦୬ᙸⱠ〉㡼渼䰠ᤡ御▣͛Ե崌⧦升㩟櫗᳙†߸拣㨎红枻䲟啑㛼糘ޓ⼆⧬箸愠ẚ䋿碜⃉晑ㆯᣮ㼔惔ᔓᨇ泂籸ਠ広⣭〻ோ曳ϏỠڤᥙ䢓祰㹯瞹㸨㺘⁑禵泇柰⿿擡〿乣㘓઩㟯灺堰纉糩ח玲Ŭ⶟᨞㫢籗䀓䀷䁎徻Ù搢ˠ䗫桢៦您屡㰋㈸䒫䉆‡挽ᤉ䦃⾵稝瓘ᜢ燿ᡉ㡢碥糰㪷濭䩸僕ᆕ拾䉺ୁ市˄͐πᦥ䖭咸汌抰烗ⲫ䋯ؚ䮭᠀ب帴䛲汥爭⺶獌摾h妛悒旵䰋᝱恸濮㫙〹姈男ᩏ妽䊣㆏⋫䚣ଡ᪌⹼城㮘槙染ᜇ㙍䣧壐稿簧䗛散䞞Ⰺ煖㴙₶ᵓႷ斣殾䍵毼攐睻⻡籃惹ỷ晹ං㘀ⳑ㑠ဿҺ༪䀹Ⲑ泗傩ٺᶀ㚯☾伕笛़ᷔ儶㿅彥给䘍竩භ喈㘑乁綳䒧␭䈹ᓿ㢏筨ᮊ͓寲⼱ࡢ㭤昿ࣤ籶続̂዗ᰤ䫦灒⬤扉⵲帮䍪绅筌౧䠷⢹㑗䒞ྍ曻䐃㫥⹭潉娏₈撍墧埕瀌ⷰ翇ℍሇ緾樬࿧橐㖜೥䙋䯺壏空戏庱⬄䥎ⱊ嚵 䕋į㗐囋慩㫍楹᱐斑佾✆⯺竭ⶀẏ廃㚂侾璛砭ࢊ毾秀⫤後ע篒甜᭨㑟䀁嫞絧四ㅼ套۹㩐㘈剒䣣ⷊ岭㳐炠䲋橶䜧捹૸㖑䬗座⭌図⸲ᠯ嗰撱䳽嘌玔⤿⿅傓烳໷⮚ۇ㒚孑嗗▉喃㗇ࠣ幹㴩禖崈垇ෛ䬞⺭㟎㊂糥栩䬷⃏Ɀ˟㪓峴ᘗஐዢ㗢寵漗ㄵ柽ᘠ⣌¾⽒ゞԟ嗼ۙ䰦㩖帮⳺炊ㅋࣶ᫏⍺⹩▖ᬗ㗬搔嚿㝔ᨨ㇀癋⎝ೳ䤖㍼㩗绰枑ܑ政܃㟮夵㹠煡朹徦ᗏ渎䫒ṧ笟䍔湡Ⱐ滿㑅㰦畵栻⣷牦㭹櫝Ο⬌෫絲ۂᜈ澊嫪恈筋㑖儮浹䑓㿈置᛹毘㙕㒬ᤖ塯㲁䛽䦦ਔ䀡竟㏈㡥ซ癶☻Ⱡג㈺痶஋䙗淍ษ㇞ᬮ᫬ඤ殐㠀䱁庽㵡䔞矣䩛⥇䝾᯹ᶔ澂ම洶築ൻ浍㩏⡺䥍Ἂ嗍䜲ༀ඗ଗ㐺ᮃ崈洷䄣㩪榭䞋ࡗ嫏೻㇒ࡠ欂㘄様䙼瀂ḽ㷇⊆夋尦㧌䐏嫗斋㳝绁⭎堐淲᳤弊熱憣狧䮴ᦹ㳝ⲋ㫶䘊历᚞ⰾ寛嚂柋❀໦滬咿ᵔ❕洧⸐Ⱇ埜⻢䀠ǁ᲋䨾䁑将昫乵᯻叚濍䨃奇枮竿痓櫻䁇⸅ጽ⚥䲟喖䛖悍桭⇖•䛺倯熄$渃宙柪䰣Ọ㥄筥第巗䶌ᶽᷳ宕夕㨔㏺䈀Ζ6㎗⟍槽㟖ᾏ䅿ኩ┺䨬z⡾灨R䝢ǂ檄ಠ琡〣Ⱨ廞΅ᠵᑻ⣶Ð䃠׫仂歄ᲀ∑ᓬ☠⽔ְᡁᷜ㬷㠞乻Ẇ㺊ޕ忻ᖆྌ⮽緓〽盪姫䫈皵⌅敝㪔簍囻»䴏凹熠ޚJ倪⡴傉⇲䜧㐄ᆴᑛ佱ㄍᜣፖ΅㐶瑲ვ䃾䃓娃ম筄๛߫䤡ㇺ媯䞖ੁᷠ惤盆滵壽㩠੩招㒗ⴌ槻䥑罻伋ᷫ䪝ࣻ䌢彝㏸牔㷛ῆ侮欧䯒䞉⻯ᶢ惊矑氪䞴ゖ瓸ଠ啦ጠ䏸Ꮤ➓䩁嶪叏ᚋ໽嶗㟚燑浛န਎⹷থこ盷ⷭ孶ᘢ㟇孠ං౹䟛撗⒀淹⯓ါ⻰粛歈憑溒䈥䄦ᛝ汈痡富᯺䘩྄ἔ㷋實矿䝵ᯯ㶂ᆍ即凍㸏ᶺ嘦䊕⠻ḗ㌲䞽瀂䄿ㇸಝ乳䅇Ἄ䯾篑䞜建嶠篯㪣涧嬅ߎ殝䞛㊗Წ滹矗శ㻱၉䢸:伜寛卞沝旪䊱堏䟾痙枔㖽縃箓矽浃塷㩾矽欛羖㌍ㄣ㵜ⲋ㻤㸝㭱盷ⵓᡟ㷾澅ఛ列⠏檻䕘㶒ᩔγ箷ᑻ⃁ᬼऎ掽些凍⠽▻㯘⾃绷帓㮅癋滂娗௠ᒰ悀⍠敢⢧嚫庙㣿䧀桯ᙟ౷妏㛨෰ᩨ ダᤡ皨㔤♘㷸⡩䂃ǒԀ獂ᡣ䮛ੀ簾䜾☥江䈚ᑔⱂເ悎ˉዾ羨㫀䃠憬硝▢ᄞ4塹ݣ睠ᳵ妯㶖爣烎ᰯ栿ᥣ䘩〢绫ⷕᎆะ˿婵؜Ὕ䐛洖៌ʋ忔焀式妥篥瘤὏幀盞搕埔爮屢⡞傓Ⱞጟਚࠊ䎍ॐ㢜喼癣綛央与瑙Ꮡ㚝㫵姘篵♜ᲇ屯㼡漎乧术ᝊ㰠傕№ሦί㍳盭₴㴨癱擽簛䘖總࡞習℈ᇹϨÕ࿢ᷪ䑼㔱矩䱧䘮你㼹濒澀T噀Ⱡ剡Ơ䰣吨䠰ᡊ⁤䀬ᚔΈ㻐ڲᠽ埀峧〢矻冊哾攺䟤âᾴ㵜㿂漎继䎯␢⹰怭粋眅⏛嵷༖澳䮷㰁拣嘀⫡緃ⱘ繛䮭е咄䞊登浳弌ୁ絰ᰠ摹ᒡⱙ࢖椰ᠺ৪灍皃ŲࠉɁ爴⽀ā㈿Ͻߒ澁娸硝މᇞᵠЬ౤ѣ吐咖喢⑚ˮ̥_涶篣࿻澌㦻㖱澅㷧汹ᘿⱜ㷑罾爅敃€于ṯ寛姩簑篛䇖䘌ᗹ࿔䰭燧〯䜯䫞´ᤰ瑀Ր㸡Ԯ缽řʔ㐬ਉᏸ⠠乁ᱠʤ糁潣岀⠡¾獣䘢ᾟ⨂Ꮋæ中ᶲ㥠ũ窽沧≮䱢ᅙ犢䔋䨼Ꮴᡆ睱Შ㤅ඩ浐⹇籮琎浛Ħ稤䧨䐊➉࿆滧屟㟒侳墫景礽咺䚙㥨恨䲎⠗䛴乆㢘硘樃烇䬮ᐧ幟⯘翪⧯揎⡌ྕὠÔ笪໳囐夯䈡ധ是侒䡗燹߈瞛ࠜ㿇㥩楳桇灮⨽㕞䊒Vਃ厱ޙဿ䋨㣦㬔ᡓ宛僮䜎㉘䚜ᗭ᧳Ꭺ⁌侳氤歬禒䰘ᵘમ㲽咽⺕焘㿅㑏悈Ƕ䃬䖴禠ᷔ㠠珡噁傼峦‥婌〼ÝႯῪ㨒ࡠࢰ؇槠垽怠ᄫ㴘㙝玳枰Ðɸܢങ提☇ὀᮠ㽞瓐℔䙚灍ᰊᛈᵫᵼ้滌ඳ男ᠦ匧ʙద廥➸⾠ᱬӢ绞眒䑠缀ၣ珿㚪䀤㔘Ꮩ损䂜䊡ݜच᭰㩨㈰䳁䀡⸦…:Ϝܳ懞⪶͜ݸಠᖡ繀㈣ᙦ䬮吤狟௘Rǵqڑ\"Ƞ⪀㈠䦢Ⱖㄭ䖾伋చ㬪⺴徨ߚ㷈Ḩ㬰Ბ㳀空榞璗☝硆⣼ÌߟŖ໤ᕄ➇͏傀粣㨥㌅ᠭ䰏怴妟䎗䗂瓒Ѹ⨇⇡ɽ弢弡̑廲ஹH⾲䍸㣛䉀ᛴঃ住昽䳞䆣䰭桙䯿愉䂄巩㹲緅材ᦷᲐ䒠ዚ斓䰧㼄さ䠰ǂ⽊䋼簅朘ᚫᩎὠ纂歖羍䘎Ѝ偓䇘幯ê粅朄┷幠☠湹)ጛ㽔ᑋ瀮⻔巕㫬䇵灼ί➷ត矻湓嶋㧾⏜ℐnẎ㭜紌提ㄠ᧏殼卜敒嬍㘛帖䣌 ᶱ㮴琙榋摰⁏⾼䃞怣㴁㩗珒o乮弡㧸䘥漓筨揮㝿Х䘠̎痹殧城う‥㮰紥晠ⰷ〡灼╝楛䌛㼄㷜ᝒ眨廲㼬珚残燷砜潣ǝ暗ᬎ\"毭埋⺶巇屉லᎰぇ⠠歿ፘ敔❝ഘ䑡枤漱怀㴢禀܈㱠⥠䴠歫ᆓ⤲恒⁚䜬ㄔ忁ź૦ឋ缇掁޿Ộ㺝猜稉毽⠬冨˙䓙㎘ᔠ㷳َѠ⹚㶘㬆瘂᮷枂濮岝孿ࡲଠ᫗ᦎ寃䗘⮕紐ⷯ球玿⻵徝㴜炕昋搇㟏羽巽⮕洴ׯ毊᢭သ忊Ƣ粭搻庇ᧇ໢痼䎐李ɬᯣ޽盇ṳ左煭箋偗侎棼㇝᎖༟෿္坋侊䅫ن琖搝⯰煑惎租涜␨渒寕朵䅥屛㣚縩煻嗗䓁滜㮑㜗ᷲ尋㞟乞帷㫎缙槻暇孰偽巜Α眗ᨚன琀源弡ߢ碲瑀ⱗ毗卿Ꮪሩ༕ฉ核矇㩓庾ϗ㖠㙫䞀⊎娌䅺咘䀲ਪ沞棻⼫澇䀆禍桻盷箎澼㗚嶗会渃琳砇⼾帻㯎獤Ǜ巗⌎澾Ở㮜礃帛寘᝝潗洛㶏㈡樻䱋䄏位౞ᯓ嶋㸒箨矽渰彧㳟㛄簧众沏⾍䀤抪弃㜚篋篨‘䌏㼐篙澋䈗嬏旿࿞㾞園痹㯃睆溻嶝㻎纝缛瀇矎俿ᯝ㾖漒װ⯉眨⾛嶣㸞籑性䂗ሎ䇾⛟⹿⤇弆߭㌥滸㲩䆾笣獉碸ᐿ࡝㥤䀢㤩᧺篇㮗㨴㺌㾿㮣澻瓨䐎䝼௞従墬緹ࠃ㝷澨㾻㧁硣曻掗紿呞给㮑缋巷簖ཟ濐弛䀞耍璟ုৎ᤿䧺ग奭⏺粑ཏŖ˯㽮筅玃旪噁⡝势№劒Ᏽᮼྟ儗ᴇ㻚礙敻榯毯◽濘夒㈑䏯毌倄Ἷ幷㫁狽眓尗֗癞ʘ焝眅揿簐㝣瀈䈐縡簽柧伋㢾׼䕘䤜ਊ⏱᳖估⍾沖ü੃獝娯ᔾ橬怠ഗ(㏶㯄倘Ṳ㼫㩉皍捇䶗㦿㝾⢜ⴒ⨜握⠚༫ᾫ嵐稴绽疧启傏啜⇛㤟⨕㤃⟏ကໆ庻弹硓箋䝯₿㸠䊝柑ᨊ㐅斄惋ㇶ岳㵛娓懽簛᪎瓼᧚㎛伅䷻ᯎ䠁ㅙ嶀۪ϭ暇皯Ⱦ䟽功嶟ᜍ㹔䘉㟤䆅怋㬏˓椷煯㐎榧㗞⪫䤯ⷸ嶩㟸幏屷㵖篓潇亯埏՝⦙㾚漟㏫ޠ㞡ὤ愥㷄៸ે勃缏⹝檞䎔⌝ᢏ௠億⾵⃱㭀ॵ溫䌷በ䱼壙礧⬜懭␾ၼ⻽沺䅜癅泋櫏ᅎ籾ㅠ䦕ጚ䠪⯧ᤊ⻽淝嵲緈᣷兀䳏婾Ⳝඔ攧ᘕ垾䯍⽬幅㧕綅涜ɷ㭏ໟ䳟柖弥旬䠩⿼䁞䐙㯑燫磈ͳᔶ璾粞ଇ稍滻៩བདྷ䳦纖㸘ហㇷ唎倎⍡✝䈇㨂だ⽐ȉ幓㰟泭癐㡏墱娱↞玕㸿㸜ូ⾚Ὤ㳂糁㽒挷䥏䤰۾榝┗⸙帞ំ熤幰䊂絅盻愷熯ᶿ೟ᚘ北∖淨瞻睬弞屴穙碥总墸ᖯ㽂⮦猓熋䏿尓侤⼸優終稫猋攷ࢃዟ浦䬙䀶Ⱍथ⼼⾵㹕㵵籋沬⻏ⅎ撃㖙礡嘒☑᠇ↄ崺翯㇅瓷糏㕎㿝巺嬓化氖⯣᠖⺽㹺禕繀ᇫ俏たỜۛ㬟㔿ᡟ堊ឡ弿⁌䌍෠ၫ羈啠仞㽞㌘଑㯥Ò偋幠Ѡ⠁縃愝歯乡⧝䒟伓ȁᯯ⟺ᾩ濋从ڷ㺻欣撈癟宿⽎圝尶寨寎濄‒㼮碅絛沗洯䬾౟છ洛Ḑ球䞻ѡ⺷㺱筟〤඗性෾杜֙漐匏㯰䀶㞂廈忙㺲佥沠೏≡䱼⾟㆜尳䗭瞾᠊帿㲙᪝穅睷小࿿֡擙礡㘍ᗹ垿Ὰ⻒峺紆瘧灏埏惞᥿℞戝瘆旧垫᝾庰糕ㅣ眅礗炏砏䪜䤙怶吋㠡⮪䡥⹭⍎ᰣ篴枴❷㤷ᙕↆ⬐\"Ⅰ⩜ᯰ䭠栲暡䈚Н嗼2彆恸⺯㴡窎枯攗ٟ燞奘ӽ氒犱Ꭸ獎ຂ㺍㬢ɗ捧溏矯㓿玞̔⸟㰋ᰖ㠅幬形绷ऴื䂿燿㣝䷘㜕ᜏ寫㠙㠄很㴍繎緻死姷嶎狽䦝榢娂䐕䞭佦Ἁ㾌缳皃盧婿噾ಞ巟⣖ጘ珯៍“张㸪篳犤ᑷ兿⏿梜侟ᨖ㸒柼堆⡖㼿䇹祌஛燯䂷䟾ᠣᾟ弐ጝ柡埯潾㾋ȵ縓耛糷慟Þໝ⌟ؐ㌔០毪㿑⼂絥硫箅湏房❏㻝ጙ䂬㸎㐷䯲埫ᅲ羴稪簗犜┿殿ɟ懘丟㤧堂俇倓⿚㺽渻煏浝䫧⭟▾䜝ഝሉ⿪瀵㽳㼵泭稥硻溰熏◞ნⅽ⸙⸃㟾޺濻㽛㶝㯻緵槗煏毟ϞԚ伐㈒痡៫忭弽缽绩猏曧梿柟Ꮮ弙外⨀琇濉䀌帡岥㭢紃甇恟帿㪜䣝И㐜࿠㞯ᝍⵯ㷷䋓童愿仰⒟屿▣弑嘝ဆῷ瀚庩ʙ缝磅擷䪷抟纟Ěؒ㌄៣垺㾭繂纚碇端縯獟塟乿娝⠝ኹ੐寭⼭䀄繧約થ籗䝿ᄏ㝜㘘ㅝㄮ᯷⟆῟㞇糋碩素ੇ掓㖞㵟堟䔓万⿥ၝ㽀帬粶繻礫瓿䱏⫿ᮜ㭦㰚簖濺ឣ彾美絻稳瞫淿侏ྞ༝㆚䀕ᐇᐌ侺⽣帣糌㷲㴾籣籹㵛峹㷞籔ⷀĞ紆塪恛ᶙ㶊㴧岔糘Ɨ㲳簯㳓၁糳籭ࡓ緯㷓縊崱総㶱簼粕㳱綼籑絼緑糫紭㸄嵩紟㶹†糋糀絢籉絻糉綻絀系縉粛緽㷀籹紀紲絼屙絁紺妷↯ₔ岳Ƈ渐緀䇡䅢ᷠ䇘ŀ䃐Њᴴ͗Ť崀´ɧ籣㰡尽⅖᱈粺㰤㱄䵺㲗縈緣級紷ᵦ墔͸糙※※ℓ+ŵ結᳼ᵦ墌̌Йᴗ峏簥屮緍緶㴬㸝絏嶝紾紜ȿ屾糶㷉㵪㶸㲨締Ї㱔粚ⰰϘ㷼㶏祜㵩泈粎㶎汼Ι洇ᵛᳬˍ氢㗲ЌɷᳯᲛ℀Ȓ⇞㳳尢㓗Ცɪʖ屜ϻ㸆㲣籫嵄粝縊Ώ嶊ɇ㲠Β㷢̨絀͊㷜ⷮ㰵Ç籺㵭汊ʹᵅ籱巀㷒ʶ洇崪ɦ͎⢅㱨Ŧᆲ䅆絘粼̓℆Ȯḅ紿⇼ɍ糖糜ɿ粜ɤ絺Ў綠ɺȠЋ屢Ⱦ約糔˂ϣ絀͙㲀͔粊㱙₊㶫0̉簰΂簰ΫĲ嶟峐ǎ⁂嶟岬ӎ↙䁤悊㵅㴣úʞ䵡˕䂊㱊ʜ粁̪ɀ䁡˙⃎䃽ģāɱ̀ṉ̃˛Ҋ㵱̣ĝ㰿䂊㵋Å䂊㷘ıα·䱉ȰЎ䵉΁ₑ̉͟ഭ⇡ή岊㸂̚ȳ綥㴭粬結ͬ粐΁緌縐Γ紨Г糨愫粼緬ᷨɨϤ岑緫糟㲈̸ʩ縈ɩ紵˩籠絉縍㲬嵠絘ɠ紹籞ɀ緂糹紤Л綸䱂Ύˣ㲥縔ɲͥ絭泶ȶɏ⁅糩㆚紷縚給复ɖν䷘ē渘䀼Ύ᳴䳝ʼᲝϕ縘総綿簢Μ̮Ο緶㱮̎縉㵢ͧ㷠峎͟峦Ўˀ䆟岾˙⅏㰰̀⃖䲊㱗à¡ⅅ岊㱛尰̩˧䃁ȣ䃹͗㲅渚Υ粖᳖⢗Ⱓˤ嵦˃屆ȧ浃₻͑↽䱊ȫᶝɗᵒ䲛ʘ懞᷆㷖ͣΖϣȮ͉ͮ㸃Ʉ絖㶭崃Ɏʇ㲳ȼ㱳˝嶞⧹ʋȦψ粦̪ΛʽͬɽϬ̓℧ȫƧʦ縎⇎ℛɖ岩攎⃀ŏϕ緌ƕ紆縕糰ʭ糫㳯継䃶綁㵧̨͜㵮縕嵱㸍縛㵻㰺縓ĕ᱈崎⦮↛Ҿ籛㴖ˮ糿籎粕嵝糟綀䏇̷̺˖㴣粇˾絠͂γ˃嵀̥粂ʑ0ɠ䶡怰̟ಊ㶓˙₮綟岤峩ɾ㆟嶠緳̬岞˃慾Ϟˋϔ粁⳱⁒䅯ᇢ尵浨䊛Š䳂愘䆿ᳩ㳙粂屾ヤⅥ惦ǙขŠ䱭䂸䋡䳀䃏䃭ᴀ䁻ǲ᷋ธ䏴ⳤᱰɡ籥㶳累㱭ˁ粜䁌紱䄁糓Ȩ͸岨ȫ統緤嶫籈ʅˈ̑絋綟㲋綵̋締紺籕Μ䉻縔峾ͽ㵛縂嶘Ϙΰ維˰糐̧粙紜峭Ќ㶨䈠ᤒ籈屐ˊ屭ࢊ峯E̻ĕ‪Ⳓ䍈Ͽ㵜戜惗Ͳϊ䶏Џʱ尯ξ㶅籟槪䐌᷋䲒愪惕綶ɗ崺䍕籭ᶣʊˇʨ㶤絒㵃Ȣʃϧ㷄簦䊷ɞ緎ͷɃ絛峃絳ͭ䂊㶍㴹ˈᶅ䷱㆟岭xᲊ㷩ᵉᶩ˅䍭䴱ϛ㱠䶹˶崆䉘䎟岵㰰ˠŌǆ恙䆟峓籶䌎䊊㳬糮䎤ʊ㲭ř紆䏾䋙⃾Ο屋絘䎒崾˸䏘䌃絧磱↨峙̶粙ˬ䏳緁絓緌䊓緮䐅㸌䋥̼䎧綤屼䌕㴪䌅Б縜紈˾沜䎸ɘ˸˕Ή終籂䋢䈰糩䉭छ緂䏄分䊬屄̐紉䌙絣糆䏧絢嵍ˎ㸋ɉ浭泺䌇类χ崯ʒͦ妙䍷緋䰪恗籌ⴼɗ工䎗総ᔿȯ綿ʯ編嵫㲫౭絟˭籋Ú䊏粐䌏粠䌮粎糰䊚䍿粌岰䊩㶠䊮緟粺ʐ䌝紮ȷήͦ䐙糣籆䊨䍑₆䏾͈䉜䴆䎘岞ϕ㲞ʹɎ䉸嶾䍋˙⇮䎟岾䋩̡䍵ൃ䍭䳘䋃䌂屮䎲岡䎟崈䊊㷎⃀ǟ^グΘ䍙Д糡絬䊉䋅㲁䎐Ѕ㸁䌓籱緅ͱ䉼籋䎅ψϜ綈˜䌑䍩縋紜䍸͕ȭɩ䏻絉䐕Ђ絢䋉䋂䉬紿ↂ䋯ᶧ綹䋠ʞ絽䉙䎲ɥ紬ͭ沅䉬Ɇ䋻Ȱḑℇ䌚㵓́₧ŉƼ䇠䃧䁺䋏混䋉×䉉䉧˔㲖̟ϜȰ䌚䏚䊮ɚ̠̇ʄ緃Ƚ䉹䈨䏟尠ᳳ̾Ȱ˅R䅫ͩҋ䉋Ί絩˙Ⅳෆ䈰Ѕ⁚ᖙ䁐ᆛᲁ̣䍡ʎ䉋͈䐜᷑悁ᲁːՌũï᱊絙)ᶸ䏃䏹ℐ⍔布䌃䏟೩ωϳ˨⊳䊘㱡䉪䊍Ύ沀/䍗䏗䈿䅊䈷䌥䍆ɟ樈⏐⌯䊸⎸䷋䲌Ʌ䋯ⳅ䌎瘘⎅䏏硣Ο̱㵏䍯嵇̎糃ˢЏ䋮ϐ䉐䌳˦䍿䊼㷿䎆䋐帄㴪μᶐ␞䋃䐔∧峁ϤⅧ₡Σ䊡ゃ⃁Ს涡䎏禋ˍχ䈾゗Ɽ⏺㲃ᴸ絽̓↼⍷䊡㇕ƘÏʞ㱟梜≊尲㵕䊟ͺПɨ㷏䎄≦䍐䐇ϮЍ䍚ͧ緦䍝岂ɾȡʧƀ⋙∟䏉䳀Ò⋩᳆↻˲〉惸ᔸ䲉ͮ䌾䌛綎䏀˨䎊紀y˷ᲊ㴰惪䆫à䅇↳䏖䈰ɳ䎈䐖䍓̰惴ᵐ籎䋐䆙䃸ᔴ㷚⊡ずᲦ⎉ͦ⌙㳓䌀┌⍙䍃㵺㶜␗͸⏊䊷簢⎜⍎⡖䱏$⏹洝͒䳖≷嵤≱㇤⋢⋄≂⊂⍾崄∳̭䎦䎺ο䋧䉷β⊃籌⏁͓̀ƻᲊ㶞䌔⏲尡䐔⌚ʈ⊇䎎氮⍀㳊䊅糶∢㖡⌄㴋汃䶃䂖≇淏ͮ瓙Ȏↁ⊮∴惕䋣ЊɃʏ䋎⎇ʎ⌍䌏䏾紽䊲⋿䉐屣䉾䋩≬⎞Ι₊㳋m浞⎯ⅲ岉⏾⍁νḅʞ䏨䉪͞≰ǥ㲆⏈⌋ȶ⎍ʁ⏄䁡≶⋡⏼␑₱⋀q⌉怪ʧģǘY℗䌶崅∵⍯䎲㱑⏍䈺ȴ⏰䐂⏕≁ς≴⊩⋴⊆䉓Ο൝䐄㱒⊡ヵ㰰ʙ⌾䌳䉣䐀⋙⃅ȡ継⎌∡⌼⊗ɵ≝ష絶⏥⋭⁊͵⎅⋎䌪巂ⴜ⋪ͦ塊ɣ⋗䵚䍢⏚䏢⍽終⊦䊑⋾粢Е⌎∲⎷ɀЌ㵠⊂͔⎇䱝䏰᱃䊨⎇䶃䋍⋪⊽⎳Ȁ戉⌹⍓ɴ州⏾Ȩ⋐䂖䐉ʱϊ⊮䍹Є㴦≐Ʀ⌁氦␘䇛⍆≚⍓嶸䊭Å䳁ᷘ§⇳ͧ⋠ǧ⍇⍈∲Ώᕡ䍰ά䏰ϼ峁䏐ʫ䈥̵̐㳫䎨ɿ㷒䋯k糼糼䎞䌋䍵Α䈸ɔ嶻䉸Д峻䋢絸΢䌺紕Ϣ䌭͂䍰簧䏂崻Ă䋧ŧ䐐䎢峹䏃綩ķ恂嵨惂峄䊠緞ʹ粲峑䍡䵭㱂綒岩䌒岩沒粤ƪ崃↧䎂䍶䁜巊岀᷑れ綺屵㷖䂏∭緛恦嵪線崋᷽఺索䉨捠䃨搌巺縙⌁嵝⎣⎒絣⎶⍻˸⏻Б⅃⋸拗䲣⌣ƙ䵪ɓ㲘挪ʤ扡䳵⎆㱕∾糑⋂⏳⌕⎎⍕⍎ʹ⌾≩⌛巳˨䌪‰˶䎃絸䎫⎫న⍕ʞ䋹⎩˝慾̖䉚⍻⎸䈹䊌⌷⏽∻ɸ挤提ń托戥䎝⊯ˤ挅≄拹䴵糊≤拘緇洕᳷惖˯䋧ɏ䐀䏄⌳⊟簭⌑⌂∩⌐䏚ςξ⎁₢䇬⏵ᰬ恹⊡ヾ䃀惭Ᲊ͙崹ɋ䆩ⳟ䋣೟䎍⊽⊄⶟帑ʼ䀰ϊ截掊拑Ѕ⋠ĉ⋞䍫␐∬扑㳰⌉䎟屛局⊭ůℹʈ帚挦抍⏙Zᖢ拦戧≇䎳䏌戮䊊⌊⋆⏼䈰̀扃䌬␐⏶接ʉΝ䋝䍭⎫ය戰Ɏ䁚⍄䐁Њ⌔拈⋽⊸拧岇縜扸⍘扜报䍃↭ᵪ㳩⌁⌿洢拭Ⅰ䇓㴘緱⏧͑⊄⊳⎂捳⊴掴〈≿䋴援⍞Ყυᶚ挞ᵾ䌹ŗģǞ䴹Ϧ⏲抝䃽峆抶䀤䶟峸帑嵈ᰱ掻⋷⎎䍍⎁ₔȩЍ⊃䍖掬抉⍻ᰦ㳚捛ᶩˍ㶡˟䊶䈏䇫˙⅙ó䐎䲠⊃䉚扞ɽ≎搌拎捚綎泞挱岝⋥⍜捞找䃁⎁ⅰ峀∆Զ拣⍤拭∅挸䶕䂵抃⋢扄⎔㵂揮⌴掳⊍䊏䐑⌟籓⍴抚ɔ⋸ᗁᵵႊ㲻ᶊ∬緶ᄓϐŐҵ⃒捲揔搈䏭⋍⏴Н䐈䌸䶊⏕Ȯ䊝෡渋⍸䋉拺掱䋆戣䈭㳩Ȯ挝䊭ǩ抉ϴȩϝ䋩Ό掸䍌掆掑Ϯ户≿Ć⋇䋙䋃㲺壵抛ᴇŕ找᳒˘抷䍵掿䇵描µ抹洙Ė䃷Ჵ⍒䲗䎻掘糤⎞扂扇ς拍䍡採扭抿䋭抭≁捳ʱ᷉⊫ᴁ掓₣Ц␕ᳰƤǴᱼ扺插抌I戤᲻挹͓䋶揾氻⊑愹˞≋ϱʻ揖戮᷻拆所⊉̋ŏ抝䈮ᷗ择⏛␄惮䌽⋦≩揼屚ᕍǄ嶖扟拟拾⋐䂟抃授䏬掟屔䋍扖ᵬ⌞˗戸∻≚掮䍧ರ⍍ȅ⌂ϋΘ䈼揙䎎添戾㵼⌷䌎畐ᎅ揠ȗᶵ扞挰ư㴐ᶢ≮⌃⋮∳≎␜ȴ挂抴⎕⋡戾⋓⊢嵨ዷϷ㴆䐊掟屨ǡ䄹ʒ拰Ē拮䊼䁕ķý抌∓況᱂ⳤ᎙µℳ糺⍙᳤Ꮺ揜≊⎖挮捬抓扙̬䌳籷⍲䋷∫䏬䌸峗≫䊥ȱ䌨戼䉋䎼䏋䉯␅˯⍜䈽㴻䍵Ϗ〈䌏⊈拀絛䍿⏩䏛籜ጛ䏿⍙糵䉠戲恔Ο⍀˸ጔІ⎸掎泸ዼ揦ˋ捴㴨ዳ氣⒴㱦㲤⋦㴲Ꮱ⸅䎆簫㲵䋡㵯縜ዟ͏綃⏕䐔㶕䋎Ⳏ絰䍳␃⊶㵯洡ΰ䍟簧㷝編㴭挢΍䐂捭挭⏡才捩␓⋮䉮⁛Ǖ屶抻ↈ䄘ቐს䈚ኑ捆搈䉪怫ơ憃Ɗ䅫ɸ糯ᴹЃ╩憳䉮拙⁰Ƿ扗⍣掞⊞⍹⊋⎙扨⎨⎰ኘ䎆⋰ካ掍ℚ䐢㶽Ⱦ揸⎓泲ቷᰠ抲Ꮒ㳗紇崾Ᏺጓ㳒ሶ綯糿͵䎍㸒Ꮽ緕据⌕捻㲈ን∩⌧捺Ꭷ揺Ꮈዞ緓⋾᎓⎮ጌ控岓䍿́䐔Ꮑ䉌䊁糌䌥ʗ≥ϫ䐗⍨ͅʯ∪䉜粌ሩ緯∻䍏≀戩䏕ʩ䏻䈿⍩䏜Ꮫ䌘Λ縛䌜ኧ䊜嶙簲䍸ᐁᎲ䋰揽ࡐ揙糐揲䌘憐搁縊尨搌粧僮Ꮖ峾Ꮒፚ㲎Ꮨ搝⋾ፎᲆ捻抩攥簿ɞᐆ籨揞ት䉙巯緶籢⌡ፈᎡሻ㲎⊺ጦ䋄粧搄⊸ጟ≸ሡ岲䉔⌱፽∨嶡緔Ꮩɳ緱቗⍑ᎁ䊑ዏ㴌䍥ύ∩ኼ䋨Ω፼䍑䎋䏩ጌጜ粻䎜䎨抻綩䈹ᏼᎿ≉䏜ያϷ≙⃙፝ዚ̲䉇䉰扲䊙ɥፒ䏅䀯␅㷙®ᵫ絑䏅Ꭵ揇綎浕ጎ揼捅挾搑℥紻搄ʨቶБ℄͛扱げጯ糞Ꮅ䎒ጞቕ䉈ኪᐋ㱅嵡፶㰧扺ሸሲ揙ኽ䌨䐌㲛ᏸሾɔᎰˡ䎓䉬䉐Ϸ⋬綝Ꭻ䏥᎑ጣᐑዑ絣ኩᏱ䊋䎶掌Ꮛ縌ዉኸϩ綼ሢ䌩䌿≛縘ˀ戭̹籓ᏝᎵ㳂尸揅䈊承㶢綢ᎷኘǋŃĤ䍂巒峯Ȋ拢ራ戥≐፠吙䊂ጵᏋ掤ᄰ判捄峘䈑嵛቗届͐劒惊ω岿͞᎕ኧᎭ籧቏簡Ᏽ⌞投䍇ር抡掇ᏺ˺ግኲ担經≃搙戳䊧⊙揆⌥挓抅ኼ搐叐吅Ꮕ緱岊䏪̪ʤ厌䷋䲷惛Ȣ招᏶䴘愄刡㶨劕፿Еቶ緵䍈厭Ꮘ力掏紈前ሸ厭捁ᎍጲ指㲎̓ባ䅷ቋūȰ̠ዞ䳠⏴˦扊‰ʉ؋渇⍔ፗ፱ዝ቟≑ጬᏑᏗ∣ጱ䊣Ꮵ̩ዕ㱏ᏌᏑ䐋䎏ትˏ␃ጿᏉ綿ጹ፳ዜ፟Ꮙ䎜劍ࢧ粓ጲ⏧䋌别ᐙዲ䊀Ⅵቯ浫ዢ卸屋Ꮄί⏋Ꭺ䎋ጦʡ⊴劣̻Ꮀ去ᎎ፦妄劝̍汷ᐄ叅䋚剴刵䉨叴厧ቋ㷔勧ኄ扇ᐟ縄掴扆劦䊍Ꮞ⋬刴綽䉠剛ኂ˚劉≈䃤ሪ⏶䉽懹抡ぉƮ挝&⎨.县挓⏫ᵾ⏁␎䀥掓抰·⊬䍝ᐓ䉒北ᐜ叠ā䉬᎗⏬ባፋ䋅͞协፯⏃኏ᎃጼᐂ厉ቼኲ剳᎛䎹ፉ䋟ቒ剷ጠ卸ʇƙČ䌱厠剙㴰叠厠损洰叝ऱ厀史᰼⌼搃涚剅拤叡⍦奟揰友䱴˘䂐匎Ო揉動፴剿ʔቔ剟˙屦叛捄⋭ሬ厡捍Ꮖ反ቬ匆刷Ꭹ⍁扔损䐃掝抣挞怰⋣䉴ኽ⍳抽⊖才␌吉˄ኔ捗ȅ叜⍕卩捖ታ㵧ℵ厴Ꮨŧ⇕勉䊭労ᎁⅎ䌳扮剎䋎䍣䊁ˎ䎽⋩̝íᲶ拽ƽ叅泩̣õ控⌾˝压抝厈䊮午䍠匣ƒ≗搄ͦჱ抛ዸᓠ䄮挙=涍搝扎䉛⊡〣ೱ挺≫ň䌩粊㵳Ŗ䋞䌃掍挠絃勓勋糁Უ合䊫匍勄ᵫ務Ŏ劉⎳揨悱኎剱ᎠჀƂƜƍ⁝೉卨Ǡ匓䍠Ƶ㷛吟≕厛ᶂɿ㴉前∔ؓ汧叛匘巧劶K糧労ʐ絵Ɍ縗ዐ揷⋓綬ፅ͢勯ᐌ᱃㱂Ꮚ䲇剤勼⋅挰効洩緵፮瘜粨吚勴厹劦匭ᏟɭᏧᎱ㷙吚䌈ቁጇᎸ吆匷Ᏼ挿礯掋⎖ፉ掠㉖捠㍯Ꮣϖ剽ጘ去勔Ꮱ䏞ዱጾ吙Ȣ勗劢勬ፃ捞卌ኞ卂剜䈡压紃኉ᐜ䌲厉ቿዛ䉿⋲勹ፁ緦崀刯化⨜綩剾㵦塍㵖≇⊾ፗ籲ᐖ⍸㏾ጹ叒ቯ編厦劭፦劈厪᏿发⊬厃ȥ厑⎟厥即ȱ勤጖办˘ጫ剪匆䌄印⌹΅䱯䎟嶋劶揍⎏捯揱ΐ粦揮勮叛∹䌹ɰ䷫劁Ȩ䆮卾䋧⌱̇⏷Ꮣ䌀㋗፷⏥㷝ኾ卌䉾吝ᎌ紑጗⍯ዞ口ቑ䍩ዂ剉ኂ向䈿ቡ势ቨ㎲剁叨㎛䏁匜ጄ㊱匍嵀䇬㏀剬峛‹䋄ψ㌑匫抗ⰼ㋎፡≩匝⌰Ī㏛ϙý᳖䳏右嵊㏊㏘㌏効匭籹匒፧቙厕扽緭ኙ古㊆卄㎐䊥厭∷㵛嶈䅋ǌ卮厂Κ揵匄ዖ䈴ᐆᎭʣ䋏挖挰ͅ剐lE嶂ǎ₈䍜厷␎劗ቜ㎰㏜㌢厜㎯ᐜ㊫糣ቂ千ዏᐞ勤ⵉᎂ叉ፂ㊨㏸ʂ㏡勿ፁ右Ᏺ割紦㊄Ŧ㍇綊受͂ᐊ㈠䆯劐ፗᲡ㈶׋䵐ؐѿ‭㶊㏪͊㊁㌺㍒ᐏ剺㌿勔匤㉚㐓峙匙君挸ዟ劸勁ቸ召卷ȱፔ抅制㏅却᎟嶌´屜南О㍪䌜㰱㉉Ƒ簸㏤剃⎹㎼⁰᳒儁㏐ᴮ㆏厱㎺㌶絺㉈剑㌪ዦ勿劑㌺᎚㐙叟匩㏄㊦㍆䏴⶞㏦㋐pŽ叟ȟ᱈䎸䋪䁵ᵽ剏ₘ匎⦄ቭ卦ጴቬ㊜ኩ̅厶㌽劼㎆≻化㌔ኰ㍗≰㌯ደ㐌籞刢㋐㈢㎞勩ኑ䌎㉂㏵ͻ䏂㉛䋘ʹᐂ㋿ጲ㋈㏞㉵㎑勣᷎掎沴ḇ緎ቺ劵ጰĳ㎧淴ͦ揚勏浓㉀䁢探␛ጵ䌧ኒᐘ㊿刪ቿ剅㊍絤㍆劇Ꭼ包㍬叞㈽፛岽ፉ䵄ⴾ˻㋞䉓ℾ˛㈿抶㍯揀㏎匰Ǝ剝ቁ䊜匜፜㋑ኮ㍰㉮㎢副Ꮾ㏯ዌዎ㌞匝㏢㈨㌾㊣㎨㉣㎕̂㋳ቈ㎜Ꭴ͒叟␌ᷞ㊽ዃ⎔Ꭿ㲐扪卝㋜嶒䍋ዊ勿悊同␒㎎㶓㏹䉡㎂ዦ㵿㍫岄刾∑峸㍅䌖⊩昑感㊱㈧፨剫㏿˺㏹句㎤㏦勇ᎏ䎸向㌿䈻㎓ሶ劷ሥ縓ኣ汛㎇䷐玫ಛ㎇丐獉਄ᎉ㋩⌱匶㊞ɭ劍㊬⌧㎧㐀㌛匽㏧㌮㍗卽㊇㏰㎣Ꮟ㈷㏐㊷㎝㏂匡匂匨㉗㎾㋗㉢䋾㏣㍹ᐗ㊂䏙紥ኟ≯㍐猦夫Ꮱ綫ዥᐇ㊒䉊吒䉃ሿ㎒㌃㉥揊䶠牑揿㉰匎甔牾抡れȪ⎙㉜∻‪⌚匥㎘㊞ርᏱ㎿厔卙勚㏋㌡损匸厰猥印猟剥匿禶㋕汆㉴絒籰␄㵻Ɨ掟尻‸䎍㌙⊿㐀及䳬玴匾㱯剻ይℲ牚友䴣Თ䍒ī=汌琑⃒猙狞㲌狠猦卫㌼珫㎼獚㐔勅㋤糆吀玆勄㌻㎲揿䊳㶐≊⁕㊧ƨվΕ㋡᷾ȭ㉚⍵原峵拁㎹'㐞∹㎈⏊䴪狀ƪ琞㳹㍩千ↆ理琊䋙↌Ʋ帒狭⁖獠犫㏠猘㍀獥㊼珄掀獅㐀玙区琚㎣籺狸割戩綇淽㋶勨猆䈭卬㈰ϟ⇉洉㍰዆猡⊆狷抰刵ታ㍰劖牙ᷢᷓ㌃᳡獪猖珪献爤㎮獍絮狋㌊獎⊅㉌㲺爦㊜犄㏌勅F㐎懨狉㉾牷挑㇟⃧ℹ˅Ű峬ǫ⍆猂玈㎥㧹尬犡玙ᷢ᱂㶈粉厂㵹爹劺㌌牥㌁狊牮猔厈厱玈ሺ猴揱珎獑犦㊂ˈ⸛↵千拎叉珢ᐃ㏊䱳㰡獤匸㍓㵹犦糌ѳ嶴㱘㊏ϕ玖爦刿削狹勥㉋㌱玖糼犂扜猋㈩㉰犒勧揦㌨珤Ë⍵ල狽Ž爵犈㊵猖⤚ዚ捵牲獺千ℝ爷峥䉉Š⏡獒䷥䌅዁犭獱㉭琞ኔ吙牼玊珮獱狐䌍珜爽犻㎰嶙Ꮍዩ㎍拝揢慈獾犮㐑犂玌␍㍧㈾匸玽㋇㉸玌䎇㋮㈯⋱䌷㉢㎐㎎㍷㊡判玏⎣㎳፣㉲動̗㎲簯㋓ቧ䏞㊓␗劝玥㧃片簣獡㋃珣牵ዣ猴峵᎕猠獮琪总ሥ㋪玭玁狫㋈厳犊猥狳犍牄㐋㋓獓⎁ቐ猒匎玶㏂狍≫犩狫獉㉋猷⋋爰㋧㈯㉇㌝Ꭾ㌻狸犗匢㍎㏻爵ʃᐐ㏛珷㎛獗㐛珗㍤玗㈲㍞㍧狄獙ᐂ䉅狌崒勇犔猖⣗犆抺匡牪㍯劐ૌ华⠰ӹ獒䵨௕糎䄩䴥汘ၬÆ⇗䳋泜⸓狿碷䷫Ũ஬䵽䁊姜䶚᳥淟灸Ⲟ牝⍴䉈શ琑Ⅸ௙㎗䳨઩敂ᵡ䴫汛VᏖ䃈ૠ୯℈ંⳮ䁔䋔䎲ϋහୌ絧䳿మ泓䶫․却䊔௹㎶犚᱁㋙⇕Š崇泖猰ǌ௿᳿洫汔઀ǔ䏁斔䊌ஷȄ୷ട浿ൎ㷝狐எㅜ૬఑‼ੀ淋丘䁛ፃ犩擂஛᎚䷜੝䄸୥↬ઋ祱䇂੤૭ℂ஽䵠୮疒ਥᴔ௧䴿禦᰿ė淍́昔峲ਪ୪㍠Ŏ⦁ℒ੟栺ઌ猎䃀悕₎䇠䋪䃳Əⵤⰿⲟ屮润ᶢ⳺ᷨı烯䰡甡จಘ疫瓀మ喔沈僰ᅆⴕ泃Ԓ怡᳧౔屳㓝ⵐ୒ᱏᶍ䶺୪㎁∊਺ଌଆ奙爡⃘䈛⇐Z੶ᷚૼ⶚੻⇙ǎ∂ȗᲙ8అಔ䷝崦ୃ润௞畯ᄆ塘୒പ瓆ી䒘ᘆઍ愶஗Dƶ௰ն୻᷾岌刕▔⣔獇ᷩ涖௖䵮୒ஞ⥎⠠iራ➕㢪末⴫ᜫ䄍ᴪ᰼佬ٝ༪瀡伫㳡ᑠ⏭侔Ἣ羜➌䱢╭௬䴄㖡㢪ªᯅ㵁掅⊰䨽着㎡ឣ洵䁤݁⻑墪የ冥⍌湬墅址ᬼㆬ峘栲梫⩢ҫ᢫㢫ᝈ ʘ䔿琺䖤䔷؍ՐÄ䗗ט是ԸoՏה䕉曩ץֿנᅖ傱¥⛌䖑ᩀ:䖴⹵㚵Ⱚ䕠⻖曺䖸䔺䗷䙗䚖֨¯䚥皊熍႔䋇‧㚀Ê䃩⺿⛐僬䖣奂儞֙ᦔ乪偟᧯滻☡䔰曉㤡䔪⛵晹䖺䔡᫙䗺绡䖳億䔿䘱䕱䕖䖐ₜ儇ἑ䖈৩䕇溉䘉䕁ֆ僙䔿ἕ皖ֈĕ眎瘿䙯恆皊假㙯恶匒↜僛⥆僎٣䘍盞֏ႂ傌䗜灄ワ䱝䖀♞ᠰ♖墄☤礈ȴ⚕䣅䃍䃟晵ᚼ⑕䡝䕳樐Ɉ♹〶瀰䌒ᜟ਱ø䘻⁏ⴑ䁯⁑⑉䃸ʉ䀲ÿ☲òᜊ嘪ᛑT䂗ᚋᜐࢳỜ䄕ຍ䩷䕴✊ᡄ⚣桝႞ઍ႒㩓ࢯ䖎≦䁏䕔曅ㄏ䗅タ䗿䕋ᛟ䘜⁄A爌ج䋠╲ⓨ䕀ẹ༙皎皉Խ䔹䕡稘傄╆ᛎ曩ऻ秶ᙞ暛绨ḭ䀸ᅃ♎゜䄁⛩ï仌朓䁊悁䕛暪傆Ü◰嘿䙯䁂ず皬‮₵.䕟㩪㘩⫋嘢؞兽ㅄ╷瓦ᜅ暹䗊◮春䊭ԡ᩺╽䔯䫧倽䋓✖䕨ౣ䔥♟שԩ䗺㦹่ą癎⧻⛚◅ᦇ䋵朌\"Վ☀嘿䘦┴ɦ╥⚘壆╵áᚈॖ▋ზ朎╭䖨Ď◓Ǌ䢖؀ᤉ亩傺\"䀦朑ๆ溆▹䆭倳j恆▜Ù曄๠㇧⃯䳢ຕწ儉╃窐䛮竜ڰᫍ㩫欛څ䢲䖇̀ᠨˈ̇䁏′Đm僵ᄕ⅂☪╇⁬傉ב☁◑◼夭䀪ᦖؙ䅓㺑▾ᚩ┧㛢Ⅺ愅ؘ榉姝╷璃┪ᦸ䗫╾ᇐ僲祪⺖ֻ▄ব◃晳☏愫䖵ᛙ僆◲◇䡛▨砫䔣㒀☈⣋䔪䤋䕶瀶灻䕠悵ᛩ扞礛䖓䁰ペ怲ç䗽҇䔿だ◷䗖嚗䖡㣐▉ဨ◛ၨ╳ै▬ᙿ䕟䗑䕸■◨᪘◊㨽僗▖䠰╀旰┼㄀旯䗏䗨┲È┨敨攠◵਑檈旪ᚈਊ䂫☕悷☁▷╘䖐朋稝䅤狸䗽⛡ᆮ湤䕚偝և⃓ᇴ⃌׀<斝尿䬃ֹ嬙拻嫯ናת嘫ֵに֤癋צ炋Ԩ䘗䱯⃥最≇䂌㡾ㄆ䓻⛪䗅᥂旮昼敌旔▌昘䕜曺综旚䗕ႜ┢敃֦於䔳ֲ昒竼੒敞礊砰䔭䁰䖪敐䗪斐䘟今敎攊旼╊֢堼曚敪䘄◉姦攧♼傊䕆旯চ秇㬑效晼敍湜敖旰嚖旟ת倮旯䴂於ۮ旼ڨ㋀䗒昀䘒新䗰䕹バ䔬瘡昃䚊敵幁攰⁺敖硚攭㺉վ䗅᥉旮朑攩昌ᦔ┡᫝旉斛繶斍ֹ斗噀憢敓䗢敿₮攲旾ቲ旖担明斒敶瀪斡䁪文偊昕敡断旸曭斁日⁷怽敱旈⥣旮映&垈㕥垈䰅㳥凌氅尅簅ߡ㬾䊆┮晠Ἁ㎩ጮ䛠⠅㰅㐅㯚䀅簅䮴窠㌠㌠爖⓰ឩန倵瀵涰䑅␠㑐厖ᠵ㲮疙籰搵ဵ䷦漺䠵┅栵䰵ဠ⎆搠ᐅ㶴෦ᐵ烅ስవ撠禑炀⠠久ⰵ喰㎅尵䨵栀樵娵簵砵䈵␵咠☵灀ᘵ刵䱥෦渵ᾑᨵ枆ĵ偎ఠ娵⯚氵ȅ凌儵矮焵≠ȵ怠∵慼夵愠嘵编呉唵礵ਵ礐व㞆⤵صºĵ崵Ե瘵┵丵撠ጵ䮖੅㍰挵㹈久ᴵن桮㹠㴵᭤̵ѱ䘵盁朵愵㠵⢅Ӡ攵⛌挵✵♆电东縵⸵⼵Ⴕᄵ潠࠵稵༵⌵ᢵ張㶰䐠䐵寖㱆㸵効璵䮴䃠沠珠ݰఠ⁰ၰ㨵⠵ºᲵ㲵愠䊵匵㼵ี寖㊵㊨વ恰ವ吉㪵粵䪵沵⌠䝰幼抐᪰䪵抵ᰵ劵ີ砠⺵晱庵㘵檵猵媵䆵㠠憵ᇆ况വ㯚䃠⦵ᦵẵ䚵皵䝰庵䤵㢵缱Ƶ疵䚵⒵㋠঵櫆䖵嶵⊵掮烅掵砠㚵欆俥墵ኵ凌᮵綵渆櫆޵㎵䱥᮵䮴䒠宵纵箵⪵撵岆枵⚵䳥侵䮴҅⾵椵䣰偵䞵㮥㏀櫆䡵垵効偵ၵふ䌵凌碠徵㋠㹅塵䁵ᬵ䐠㑵䮴㯀㛥紵ⶵ烱䣰ɵ瑵еႀ厖㉵欵哹㉵䮴ᤠ橵䶵㮵㍤橵ㆵ撵咵櫆ٵ焰汵哹⹵ࡐᗮ㐠摵碵ࣱ䅵⡵ᐶਠ䋰⪠䓅㨠⪠䴠ÅŠ䘠Ⅰ↡兵硵吉搾枆㢠֮墠惠▮㺵灵籰䵵䒠浵嵵㙵⛌㰵⌠≠⚠≠ ᅂ₆଼恔⪼悌䁂‪彂⁬䁂†IᅀࣧᅀⰪ䠠Ơᅀ⹠ᅀঠᅀ⥀ᅀ ⊱ၙ䐩喇敮〽‱ဠ:䢰Ῑ䢰ऍ唍䢰 ୳猯㊰櫘櫇䫕՗᫇⫙泱緽⏩䫛狒ᨤ嫍㸠䋞䡞樹㠮嘨䠭滳壙ᗴ昱Ш䠸畄-绩䨿䧴೨ఱన䠡娨䠱稭㸺戦怡⋒䋲毪Շᠥ灙模䧾䏽⏵⫓ᣒ嫙泲ਹᐲ䠪৻⠽ᗬ嫟⫌樥㫊䠽㫝ᗴ櫖樣櫋Ш䠾ီ 
... [48405 more characters cut, run the example to see the whole response]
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
{"type":"hello","clientName":"client-0","versions":{"flowr":"2.17.23","r":"4.5.2","engine":"r-shell"}}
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
{"type":"response-file-analysis","format":"json","id":"1","results":{"parse":{"files":[{"parsed":"[1,1,1,6,7,0,\"expr\",false,\"x <- 1\"],[1,1,1,1,1,3,\"SYMBOL\",true,\"x\"],[1,1,1,1,3,7,\"expr\",false,\"x\"],[1,3,1,4,2,7,\"LEFT_ASSIGN\",true,\"<-\"],[1,6,1,6,4,5,\"NUM_CONST\",true,\"1\"],[1,6,1,6,5,7,\"expr\",false,\"1\"],[2,1,2,5,16,0,\"expr\",false,\"x + 1\"],[2,1,2,1,10,12,\"SYMBOL\",true,\"x\"],[2,1,2,1,12,16,\"expr\",false,\"x\"],[2,3,2,3,11,16,\"'+'\",true,\"+\"],[2,5,2,5,13,14,\"NUM_CONST\",true,\"1\"],[2,5,2,5,14,16,\"expr\",false,\"1\"]","filePath":"/private/var/folders/93/163001ln55l18fvhkw_5bkk40000gn/T/tmp-19375-TXlAmYzTjY7e-.R"}],".meta":{}},"normalize":{"ast":{"type":"RProject","files":[{"root":{"type":"RExpressionList","children":[{"type":"RBinaryOp","location":[1,3,1,4],"lhs":{"type":"RSymbol","location":[1,1,1,1],"content":"x","lexeme":"x","info":{"fullRange":[1,1,1,1],"adToks":[],"id":0,"parent":2,"role":"bin-l","index":0,"nest":0,"file":"/private/var/folders/93/163001ln55l18fvhkw_5bkk40000gn/T/tmp-19375-TXlAmYzTjY7e-.R"}},"rhs":{"location":[1,6,1,6],"lexeme":"1","info":{"fullRange":[1,6,1,6],"adToks":[],"id":1,"parent":2,"role":"bin-r","index":1,"nest":0,"file":"/private/var/folders/93/163001ln55l18fvhkw_5bkk40000gn/T/tmp-19375-TXlAmYzTjY7e-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,1,1,6],"adToks":[],"id":2,"parent":6,"nest":0,"file":"/private/var/folders/93/163001ln55l18fvhkw_5bkk40000gn/T/tmp-19375-TXlAmYzTjY7e-.R","index":0,"role":"el-c"}},{"type":"RBinaryOp","location":[2,3,2,3],"lhs":{"type":"RSymbol","location":[2,1,2,1],"content":"x","lexeme":"x","info":{"fullRange":[2,1,2,1],"adToks":[],"id":3,"parent":5,"role":"bin-l","index":0,"nest":0,"file":"/private/var/folders/93/163001ln55l18fvhkw_5bkk40000gn/T/tmp-19375-TXlAmYzTjY7e-.R"}},"rhs":{"location":[2,5,2,5],"lexeme":"1","info":{"fullRange":[2,5,2,5],"adToks":[],"id":4,"parent":5,"role":"bin-r","index":1,"nest":0,"file":"/private/var/folders/93/163001ln55l18fvhkw_5bkk40000gn/T/tmp-19375-TXlAmYzTjY7e-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"operator":"+","lexeme":"+","info":{"fullRange":[2,1,2,5],"adToks":[],"id":5,"parent":6,"nest":0,"file":"/private/var/folders/93/163001ln55l18fvhkw_5bkk40000gn/T/tmp-19375-TXlAmYzTjY7e-.R","index":1,"role":"el-c"}}],"info":{"adToks":[],"id":6,"nest":0,"file":"/private/var/folders/93/163001ln55l18fvhkw_5bkk40000gn/T/tmp-19375-TXlAmYzTjY7e-.R","role":"root","index":0}},"filePath":"/private/var/folders/93/163001ln55l18fvhkw_5bkk40000gn/T/tmp-19375-TXlAmYzTjY7e-.R"}],"info":{"id":7}},".meta":{}},"dataflow":{"unknownReferences":[],"in":[{"nodeId":2,"name":"<-","type":2},{"nodeId":5,"name":"+","type":2}],"out":[{"nodeId":0,"name":"x","type":4,"definedAt":2,"value":[1]}],"environment":{"level":0,"current":{"id":2143,"parent":"<BuiltInEnvironment>","memory":[["x",[{"nodeId":0,"name":"x","type":4,"definedAt":2,"value":[1]}]],["#sink:output",[{"nodeId":5,"name":"#sink:output","type":4,"definedAt":5,"cds":[]}]]],"globalEnv":true}},"graph":{"rootVertices":[1,0,2,3,4,5],"vertexInformation":[[1,{"tag":"value","id":1}],[0,{"tag":"vdef","id":0,"source":[1]}],[2,{"tag":"fcall","id":2,"name":"<-","onlyBuiltin":true,"args":[{"nodeId":0,"type":32},{"nodeId":1,"type":32}],"origin":["builtin:assign"]}],[3,{"tag":"use","id":3}],[4,{"tag":"value","id":4}],[5,{"tag":"fcall","id":5,"name":"+","onlyBuiltin":true,"args":[{"nodeId":3,"type":32},{"nodeId":4,"type":32}],"origin":["builtin:d"]}]],"edgeInformation":[[2,[[1,{"types":65}],[0,{"types":72}],["built-in:<-",{"types":5}],[3,{"types":4096}]]],[1,[[0,{"types":4096}]]],[0,[[2,{"types":4098}],[1,{"types":2}]]],[5,[[3,{"types":65}],[4,{"types":65}],["built-in:+",{"types":5}]]],[3,[[0,{"types":1}],[4,{"types":4096}]]],[4,[[5,{"types":4096}]]]],"_unknownSideEffects":[],"_ambientAccess":[[5,{"reads":["#options","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}]]},"entryPoint":2,"cfgEntry":1,"exitPoints":[{"type":0,"nodeId":5}],"hooks":[],".meta":{}}}}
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
{"type":"response-slice","id":"2","results":{"slice":{"timesHitThreshold":0,"result":[3,0,2,1],"slicedFor":[3,3],"freeNames":[],".meta":{}},"reconstruct":{"code":"x <- 1\nx","files":[{"path":"/private/var/folders/93/163001ln55l18fvhkw_5bkk40000gn/T/tmp-19375-TXlAmYzTjY7e-.R","code":"x <- 1\nx"}],"linesWithAutoSelected":0,".meta":{}}}}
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
{"type":"hello","clientName":"client-0","versions":{"flowr":"2.17.23","r":"4.5.2","engine":"r-shell"}}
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
  :execute            Execute the given code as R code. This requires the `--r-session-access` flag to be set and requires the r-shell engine.
                      (aliases: :e, :r)
  :help               Show help information (aliases: :h, :?)
  :normalize[*]       Get mermaid code for the normalized AST of R code (star: Returns the URL to mermaid.live) (alias: :n)
     variants: :normalize# (:n#)
  :parse              Prints ASCII Art of the parsed, unmodified AST (alias: :p)
  :query[*]           Query the given R code (use 'help' for more information) (star: Similar to query, but returns the output in json format.)
  :quit               End the repl (aliases: :q, :exit)
  :signature          Inspect and extend the signature database: `query` (identical to :query @signature), `info <name>` for where a function comes
                      from (identical to :query @function-info), `add <path>` to mount another database/source, `download` to fetch the full-history
                      database. (alias: :sig)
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
{"type":"response-repl-execution","id":"1","result":"\nIf enabled ('--r-session-access' and if using the 'r-shell' engine), you can just enter R expressions which get evaluated right away:\nR> 1 + 1\n[1] 2\n\nBesides that, you can use the following commands. The scripts can accept further arguments. In general, those ending with [*] may be called with and without the star. \nThere are the following basic commands:\n  :controlflow[*]     Get mermaid code for the control-flow graph of R code (star: Returns the URL to mermaid.live) (aliases: :cfg, :cf)\n     variants: :controlflowbb[*] (:cfgb, :cfb)\n  :dataflow[*]        Get mermaid code for the dataflow graph (star: Returns the URL to mermaid.live) (aliases: :d, :df)\n     variants: :dataflowascii (:df!), :dataflowsilent (:d#, :df#), :dataflowsimple[*] (:ds, :dfs)\n  :execute            Execute the given code as R code. This requires the `--r-session-access` flag to be set and requires the r-shell engine.\n                      (aliases: :e, :r)\n  :help               Show help information (aliases: :h, :?)\n  :normalize[*]       Get mermaid code for the normalized AST of R code (star: Returns the URL to mermaid.live) (alias: :n)\n     variants: :normalize# (:n#)\n  :parse              Prints ASCII Art of the parsed, unmodified AST (alias: :p)\n  :query[*]           Query the given R code (use 'help' for more information) (star: Similar to query, but returns the output in json format.)\n  :quit               End the repl (aliases: :q, :exit)\n  :signature          Inspect and extend the signature database: `query` (identical to :query @signature), `info <name>` for where a function comes\n                      from (identical to :query @function-info), `add <path>` to mount another database/source, `download` to fetch the full-history\n                      database. (alias: :sig)\n  :version            Prints the version of flowR as well as the current version of R\n\nFurthermore, you can directly call the following scripts which accept arguments. If you are unsure, try to add --help after the command.\n  :benchmark          Benchmark the static backwards slicer\n  :slicer             Static backwards executable slicer for R\n  :summarizer         Summarize the results of the benchmark\n\nYou can combine commands by separating them with a semicolon ;.\n\nCommands that accept a file path support two path prefixes:\n  file://<path>   run the command once on the given file or folder\n  watch://<path>  re-run the command whenever the file (or any file in the folder) changes\n                     Press Ctrl+C or enter any other command to leave watch mode.\n\nYou are running flowR v2.17.23 (use :version for details). Check for newer releases and per-install upgrade steps (Docker, npm, source) at:\n  https://github.com/flowr-analysis/flowr/releases\n","stream":"stdout"}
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
{"type":"hello","clientName":"client-0","versions":{"flowr":"2.17.23","r":"4.5.2","engine":"r-shell"}}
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
{"type":"response-file-analysis","format":"json","id":"1","results":{"parse":{"files":[{"parsed":"[1,1,1,15,10,0,\"expr\",false,\"library(ggplot)\"],[1,1,1,7,1,3,\"SYMBOL_FUNCTION_CALL\",true,\"library\"],[1,1,1,7,3,10,\"expr\",false,\"library\"],[1,8,1,8,2,10,\"'('\",true,\"(\"],[1,9,1,14,4,6,\"SYMBOL\",true,\"ggplot\"],[1,9,1,14,6,10,\"expr\",false,\"ggplot\"],[1,15,1,15,5,10,\"')'\",true,\")\"],[2,1,2,14,23,0,\"expr\",false,\"library(dplyr)\"],[2,1,2,7,14,16,\"SYMBOL_FUNCTION_CALL\",true,\"library\"],[2,1,2,7,16,23,\"expr\",false,\"library\"],[2,8,2,8,15,23,\"'('\",true,\"(\"],[2,9,2,13,17,19,\"SYMBOL\",true,\"dplyr\"],[2,9,2,13,19,23,\"expr\",false,\"dplyr\"],[2,14,2,14,18,23,\"')'\",true,\")\"],[3,1,3,14,36,0,\"expr\",false,\"library(readr)\"],[3,1,3,7,27,29,\"SYMBOL_FUNCTION_CALL\",true,\"library\"],[3,1,3,7,29,36,\"expr\",false,\"library\"],[3,8,3,8,28,36,\"'('\",true,\"(\"],[3,9,3,13,30,32,\"SYMBOL\",true,\"readr\"],[3,9,3,13,32,36,\"expr\",false,\"readr\"],[3,14,3,14,31,36,\"')'\",true,\")\"],[5,1,5,25,42,-59,\"COMMENT\",true,\"# read data with read_csv\"],[6,1,6,28,59,0,\"expr\",false,\"data <- read_csv('data.csv')\"],[6,1,6,4,45,47,\"SYMBOL\",true,\"data\"],[6,1,6,4,47,59,\"expr\",false,\"data\"],[6,6,6,7,46,59,\"LEFT_ASSIGN\",true,\"<-\"],[6,9,6,28,57,59,\"expr\",false,\"read_csv('data.csv')\"],[6,9,6,16,48,50,\"SYMBOL_FUNCTION_CALL\",true,\"read_csv\"],[6,9,6,16,50,57,\"expr\",false,\"read_csv\"],[6,17,6,17,49,57,\"'('\",true,\"(\"],[6,18,6,27,51,53,\"STR_CONST\",true,\"'data.csv'\"],[6,18,6,27,53,57,\"expr\",false,\"'data.csv'\"],[6,28,6,28,52,57,\"')'\",true,\")\"],[7,1,7,30,76,0,\"expr\",false,\"data2 <- read_csv('data2.csv')\"],[7,1,7,5,62,64,\"SYMBOL\",true,\"data2\"],[7,1,7,5,64,76,\"expr\",false,\"data2\"],[7,7,7,8,63,76,\"LEFT_ASSIGN\",true,\"<-\"],[7,10,7,30,74,76,\"expr\",false,\"read_csv('data2.csv')\"],[7,10,7,17,65,67,\"SYMBOL_FUNCTION_CALL\",true,\"read_csv\"],[7,10,7,17,67,74,\"expr\",false,\"read_csv\"],[7,18,7,18,66,74,\"'('\",true,\"(\"],[7,19,7,29,68,70,\"STR_CONST\",true,\"'data2.csv'\"],[7,19,7,29,70,74,\"expr\",false,\"'data2.csv'\"],[7,30,7,30,69,74,\"')'\",true,\")\"],[9,1,9,17,98,0,\"expr\",false,\"m <- mean(data$x)\"],[9,1,9,1,81,83,\"SYMBOL\",true,\"m\"],[9,1,9,1,83,98,\"expr\",false,\"m\"],[9,3,9,4,82,98,\"LEFT_ASSIGN\",true,\"<-\"],[9,6,9,17,96,98,\"expr\",false,\"mean(data$x)\"],[9,6,9,9,84,86,\"SYMBOL_FUNCTION_CALL\",true,\"mean\"],[9,6,9,9,86,96,\"expr\",false,\"mean\"],[9,10,9,10,85,96,\"'('\",true,\"(\"],[9,11,9,16,91,96,\"expr\",false,\"data$x\"],[9,11,9,14,87,89,\"SYMBOL\",true,\"data\"],[9,11,9,14,89,91,\"expr\",false,\"data\"],[9,15,9,15,88,91,\"'$'\",true,\"$\"],[9,16,9,16,90,91,\"SYMBOL\",true,\"x\"],[9,17,9,17,92,96,\"')'\",true,\")\"],[10,1,10,8,110,0,\"expr\",false,\"print(m)\"],[10,1,10,5,101,103,\"SYMBOL_FUNCTION_CALL\",true,\"print\"],[10,1,10,5,103,110,\"expr\",false,\"print\"],[10,6,10,6,102,110,\"'('\",true,\"(\"],[10,7,10,7,104,106,\"SYMBOL\",true,\"m\"],[10,7,10,7,106,110,\"expr\",false,\"m\"],[10,8,10,8,105,110,\"')'\",true,\")\"],[12,1,14,20,158,0,\"expr\",false,\"data %>%\\n\\tggplot(aes(x = x, y = y)) +\\n\\tgeom_point()\"],[12,1,13,33,149,158,\"expr\",false,\"data %>%\\n\\tggplot(aes(x = x, y = y))\"],[12,1,12,4,116,118,\"SYMBOL\",true,\"data\"],[12,1,12,4,118,149,\"expr\",false,\"data\"],[12,6,12,8,117,149,\"SPECIAL\",true,\"%>%\"],[13,9,13,33,147,149,\"expr\",false,\"ggplot(aes(x = x, y = y))\"],[13,9,13,14,120,122,\"SYMBOL_FUNCTION_CALL\",true,\"ggplot\"],[13,9,13,14,122,147,\"expr\",false,\"ggplot\"],[13,15,13,15,121,147,\"'('\",true,\"(\"],[13,16,13,32,142,147,\"expr\",false,\"aes(x = x, y = y)\"],[13,16,13,18,123,125,\"SYMBOL_FUNCTION_CALL\",true,\"aes\"],[13,16,13,18,125,142,\"expr\",false,\"aes\"],[13,19,13,19,124,142,\"'('\",true,\"(\"],[13,20,13,20,126,142,\"SYMBOL_SUB\",true,\"x\"],[13,22,13,22,127,142,\"EQ_SUB\",true,\"=\"],[13,24,13,24,128,130,\"SYMBOL\",true,\"x\"],[13,24,13,24,130,142,\"expr\",false,\"x\"],[13,25,13,25,129,142,\"','\",true,\",\"],[13,27,13,27,134,142,\"SYMBOL_SUB\",true,\"y\"],[13,29,13,29,135,142,\"EQ_SUB\",true,\"=\"],[13,31,13,31,136,138,\"SYMBOL\",true,\"y\"],[13,31,13,31,138,142,\"expr\",false,\"y\"],[13,32,13,32,137,142,\"')'\",true,\")\"],[13,33,13,33,143,147,\"')'\",true,\")\"],[13,35,13,35,148,158,\"'+'\",true,\"+\"],[14,9,14,20,156,158,\"expr\",false,\"geom_point()\"],[14,9,14,18,151,153,\"SYMBOL_FUNCTION_CALL\",true,\"geom_point\"],[14,9,14,18,153,156,\"expr\",false,\"geom_point\"],[14,19,14,19,152,156,\"'('\",true,\"(\"],[14,20,14,20,154,156,\"')'\",true,\")\"],[16,1,16,22,184,0,\"expr\",false,\"plot(data2$x, data2$y)\"],[16,1,16,4,163,165,\"SYMBOL_FUNCTION_CALL\",true,\"plot\"],[16,1,16,4,165,184,\"expr\",false,\"plot\"],[16,5,16,5,164,184,\"'('\",true,\"(\"],[16,6,16,12,170,184,\"expr\",false,\"data2$x\"],[16,6,16,10,166,168,\"SYMBOL\",true,\"data2\"],[16,6,16,10,168,170,\"expr\",false,\"data2\"],[16,11,16,11,167,170,\"'$'\",true,\"$\"],[16,12,16,12,169,170,\"SYMBOL\",true,\"x\"],[16,13,16,13,171,184,\"','\",true,\",\"],[16,15,16,21,179,184,\"expr\",false,\"data2$y\"],[16,15,16,19,175,177,\"SYMBOL\",true,\"data2\"],[16,15,16,19,177,179,\"expr\",false,\"data2\"],[16,20,16,20,176,179,\"'$'\",true,\"$\"],[16,21,16,21,178,179,\"SYMBOL\",true,\"y\"],[16,22,16,22,180,184,\"')'\",true,\")\"],[17,1,17,24,209,0,\"expr\",false,\"points(data2$x, data2$y)\"],[17,1,17,6,188,190,\"SYMBOL_FUNCTION_CALL\",true,\"points\"],[17,1,17,6,190,209,\"expr\",false,\"points\"],[17,7,17,7,189,209,\"'('\",true,\"(\"],[17,8,17,14,195,209,\"expr\",false,\"data2$x\"],[17,8,17,12,191,193,\"SYMBOL\",true,\"data2\"],[17,8,17,12,193,195,\"expr\",false,\"data2\"],[17,13,17,13,192,195,\"'$'\",true,\"$\"],[17,14,17,14,194,195,\"SYMBOL\",true,\"x\"],[17,15,17,15,196,209,\"','\",true,\",\"],[17,17,17,23,204,209,\"expr\",false,\"data2$y\"],[17,17,17,21,200,202,\"SYMBOL\",true,\"data2\"],[17,17,17,21,202,204,\"expr\",false,\"data2\"],[17,22,17,22,201,204,\"'$'\",true,\"$\"],[17,23,17,23,203,204,\"SYMBOL\",true,\"y\"],[17,24,17,24,205,209,\"')'\",true,\")\"],[19,1,19,20,235,0,\"expr\",false,\"print(mean(data2$k))\"],[19,1,19,5,215,217,\"SYMBOL_FUNCTION_CALL\",true,\"print\"],[19,1,19,5,217,235,\"expr\",false,\"print\"],[19,6,19,6,216,235,\"'('\",true,\"(\"],[19,7,19,19,230,235,\"expr\",false,\"mean(data2$k)\"],[19,7,19,10,218,220,\"SYMBOL_FUNCTION_CALL\",true,\"mean\"],[19,7,19,10,220,230,\"expr\",false,\"mean\"],[19,11,19,11,219,230,\"'('\",true,\"(\"],[19,12,19,18,225,230,\"expr\",false,\"data2$k\"],[19,12,19,16,221,223,\"SYMBOL\",true,\"data2\"],[19,12,19,16,223,225,\"expr\",false,\"data2\"],[19,17,19,17,222,225,\"'$'\",true,\"$\"],[19,18,19,18,224,225,\"SYMBOL\",true,\"k\"],[19,19,19,19,226,230,\"')'\",true,\")\"],[19,20,19,20,231,235,\"')'\",true,\")\"]","filePath":"/private/var/folders/93/163001ln55l18fvhkw_5bkk40000gn/T/tmp-19375-xpBZr8dtNER5-.R"}],".meta":{}},"normalize":{"ast":{"type":"RProject","files":[{"root":{"type":"RExpressionList","children":[{"type":"RFunctionCall","named":true,"location":[1,1,1,7],"lexeme":"library","functionName":{"type":"RSymbol","location":[1,1,1,7],"content":"library","lexeme":"library","info":{"fullRange":[1,1,1,15],"adToks":[],"id":0,"parent":3,"role":"call-name","index":0,"nest":0,"file":"/private/var/folders/93/163001ln55l18fvhkw_5bkk40000gn/T/tmp-19375-xpBZr8dtNER5-.R"}},"arguments":[{"type":"RArgument","location":[1,9,1,14],"lexeme":"ggplot","value":{"type":"RSymbol","location":[1,9,1,14],"content":"ggplot","lexeme":"ggplot","info":{"fullRange":[1,9,1,14],"adToks":[],"id":1,"parent":2,"role":"arg-v","index":0,"nest":0,"file":"/private/var/folders/93/163001ln55l18fvhkw_5bkk40000gn/T/tmp-19375-xpBZr8dtNER5-.R"}},"info":{"fullRange":[1,9,1,14],"adToks":[],"id":2,"parent":3,"nest":0,"file":"/private/var/folders/93/163001ln55l18fvhkw_5bkk40000gn/T/tmp-19375-xpBZr8dtNER5-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[1,1,1,15],"adToks":[],"id":3,"parent":90,"nest":0,"file":"/private/var/folders/93/163001ln55l18fvhkw_5bkk40000gn/T/tmp-19375-xpBZr8dtNER5-.R","index":0,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[2,1,2,7],"lexeme":"library","functionName":{"type":"RSymbol","location":[2,1,2,7],"content":"library","lexeme":"library","info":{"fullRange":[2,1,2,14],"adToks":[],"id":4,"parent":7,"role":"call-name","index":0,"nest":0,"file":"/private/var/folders/93/163001ln55l18fvhkw_5bkk40000gn/T/tmp-19375-xpBZr8dtNER5-.R"}},"arguments":[{"type":"RArgument","location":[2,9,2,13],"lexeme":"dplyr","value":{"type":"RSymbol","location":[2,9,2,13],"content":"dplyr","lexeme":"dplyr","info":{"fullRange":[2,9,2,13],"adToks":[],"id":5,"parent":6,"role":"arg-v","index":0,"nest":0,"file":"/private/var/folders/93/163001ln55l18fvhkw_5bkk40000gn/T/tmp-19375-xpBZr8dtNER5-.R"}},"info":{"fullRange":[2,9,2,13],"adToks":[],"id":6,"parent":7,"nest":0,"file":"/private/var/folders/93/163001ln55l18fvhkw_5bkk40000gn/T/tmp-19375-xpBZr8dtNER5-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[2,1,2,14],"adToks":[],"id":7,"parent":90,"nest":0,"file":"/private/var/folders/93/163001ln55l18fvhkw_5bkk40000gn/T/tmp-19375-xpBZr8dtNER5-.R","index":1,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[3,1,3,7],"lexeme":"library","functionName":{"type":"RSymbol","location":[3,1,3,7],"content":"library","lexeme":"library","info":{"fullRange":[3,1,3,14],"adToks":[],"id":8,"parent":11,"role":"call-name","index":0,"nest":0,"file":"/private/var/folders/93/163001ln55l18fvhkw_5bkk40000gn/T/tmp-19375-xpBZr8dtNER5-.R"}},"arguments":[{"type":"RArgument","location":[3,9,3,13],"lexeme":"readr","value":{"type":"RSymbol","location":[3,9,3,13],"content":"readr","lexeme":"readr","info":{"fullRange":[3,9,3,13],"adToks":[],"id":9,"parent":10,"role":"arg-v","index":0,"nest":0,"file":"/private/var/folders/93/163001ln55l18fvhkw_5bkk40000gn/T/tmp-19375-xpBZr8dtNER5-.R"}},"info":{"fullRange":[3,9,3,13],"adToks":[],"id":10,"parent":11,"nest":0,"file":"/private/var/folders/93/163001ln55l18fvhkw_5bkk40000gn/T/tmp-19375-xpBZr8dtNER5-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[3,1,3,14],"adToks":[],"id":11,"parent":90,"nest":0,"file":"/private/var/folders/93/163001ln55l18fvhkw_5bkk40000gn/T/tmp-19375-xpBZr8dtNER5-.R","index":2,"role":"el-c"}},{"type":"RBinaryOp","location":[6,6,6,7],"lhs":{"type":"RSymbol","location":[6,1,6,4],"content":"data","lexeme":"data","info":{"fullRange":[6,1,6,4],"adToks":[],"id":12,"parent":17,"role":"bin-l","index":0,"nest":0,"file":"/private/var/folders/93/163001ln55l18fvhkw_5bkk40000gn/T/tmp-19375-xpBZr8dtNER5-.R"}},"rhs":{"type":"RFunctionCall","named":true,"location":[6,9,6,16],"lexeme":"read_csv","functionName":{"type":"RSymbol","location":[6,9,6,16],"content":"read_csv","lexeme":"read_csv","info":{"fullRange":[6,9,6,28],"adToks":[],"id":13,"parent":16,"role":"call-name","index":0,"nest":0,"file":"/private/var/folders/93/163001ln55l18fvhkw_5bkk40000gn/T/tmp-19375-xpBZr8dtNER5-.R"}},"arguments":[{"type":"RArgument","location":[6,18,6,27],"lexeme":"'data.csv'","value":{"type":"RString","location":[6,18,6,27],"content":{"str":"data.csv","quotes":"'"},"lexeme":"'data.csv'","info":{"fullRange":[6,18,6,27],"adToks":[],"id":14,"parent":15,"role":"arg-v","index":0,"nest":0,"file":"/private/var/folders/93/163001ln55l18fvhkw_5bkk40000gn/T/tmp-19375-xpBZr8dtNER5-.R"}},"info":{"fullRange":[6,18,6,27],"adToks":[],"id":15,"parent":16,"nest":0,"file":"/private/var/folders/93/163001ln55l18fvhkw_5bkk40000gn/T/tmp-19375-xpBZr8dtNER5-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[6,9,6,28],"adToks":[],"id":16,"parent":17,"nest":0,"file":"/private/var/folders/93/163001ln55l18fvhkw_5bkk40000gn/T/tmp-19375-xpBZr8dtNER5-.R","index":1,"role":"bin-r"}},"operator":"<-","lexeme":"<-","info":{"fullRange":[6,1,6,28],"adToks":[{"type":"RComment","location":[5,1,5,25],"lexeme":"# read data with read_csv","info":{"fullRange":[6,1,6,28],"adToks":[]}}],"id":17,"parent":90,"nest":0,"file":"/private/var/folders/93/163001ln55l18fvhkw_5bkk40000gn/T/tmp-19375-xpBZr8dtNER5-.R","index":3,"role":"el-c"}},{"type":"RBinaryOp","location":[7,7,7,8],"lhs":{"type":"RSymbol","location":[7,1,7,5],"content":"data2","lexeme":"data2","info":{"fullRange":[7,1,7,5],"adToks":[],"id":18,"parent":23,"role":"bin-l","index":0,"nest":0,"file":"/private/var/folders/93/163001ln55l18fvhkw_5bkk40000gn/T/tmp-19375-xpBZr8dtNER5-.R"}},"rhs":{"type":"RFunctionCall","named":true,"location":[7,10,7,17],"lexeme":"read_csv","functionName":{"type":"RSymbol","location":[7,10,7,17],"content":"read_csv","lexeme":"read_csv","info":{"fullRange":[7,10,7,30],"adToks":[],"id":19,"parent":22,"role":"call-name","index":0,"nest":0,"file":"/private/var/folders/93/163001ln55l18fvhkw_5bkk40000gn/T/tmp-19375-xpBZr8dtNER5-.R"}},"arguments":[{"type":"RArgument","location":[7,19,7,29],"lexeme":"'data2.csv'","value":{"type":"RString","location":[7,19,7,29],"content":{"str":"data2.csv","quotes":"'"},"lexeme":"'data2.csv'","info":{"fullRange":[7,19,7,29],"adToks":[],"id":20,"parent":21,"role":"arg-v","index":0,"nest":0,"file":"/private/var/folders/93/163001ln55l18fvhkw_5bkk40000gn/T/tmp-19375-xpBZr8dtNER5-.R"}},"info":{"fullRange":[7,19,7,29],"adToks":[],"id":21,"parent":22,"nest":0,"file":"/private/var/folders/93/163001ln55l18fvhkw_5bkk40000gn/T/tmp-19375-xpBZr8dtNER5-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[7,10,7,30],"adToks":[],"id":22,"parent":23,"nest":0,"file":"/private/var/folders/93/163001ln55l18fvhkw_5bkk40000gn/T/tmp-19375-xpBZr8dtNER5-.R","index":1,"role":"bin-r"}},"operator":"<-","lexeme":"<-","info":{"fullRange":[7,1,7,30],"adToks":[],"id":23,"parent":90,"nest":0,"file":"/private/var/folders/93/163001ln55l18fvhkw_5bkk40000gn/T/tmp-19375-xpBZr8dtNER5-.R","index":4,"role":"el-c"}},{"type":"RBinaryOp","location":[9,3,9,4],"lhs":{"type":"RSymbol","location":[9,1,9,1],"content":"m","lexeme":"m","info":{"fullRange":[9,1,9,1],"adToks":[],"id":24,"parent":32,"role":"bin-l","index":0,"nest":0,"file":"/private/var/folders/93/163001ln55l18fvhkw_5bkk40000gn/T/tmp-19375-xpBZr8dtNER5-.R"}},"rhs":{"type":"RFunctionCall","named":true,"location":[9,6,9,9],"lexeme":"mean","functionName":{"type":"RSymbol","location":[9,6,9,9],"content":"mean","lexeme":"mean","info":{"fullRange":[9,6,9,17],"adToks":[],"id":25,"parent":31,"role":"call-name","index":0,"nest":0,"file":"/private/var/folders/93/163001ln55l18fvhkw_5bkk40000gn/T/tmp-19375-xpBZr8dtNER5-.R"}},"arguments":[{"type":"RArgument","location":[9,11,9,16],"lexeme":"data$x","value":{"type":"RAccess","location":[9,15,9,15],"lexeme":"$","accessed":{"type":"RSymbol","location":[9,11,9,14],"content":"data","lexeme":"data","info":{"fullRange":[9,11,9,14],"adToks":[],"id":26,"parent":29,"role":"acc","index":0,"nest":0,"file":"/private/var/folders/93/163001ln55l18fvhkw_5bkk40000gn/T/tmp-19375-xpBZr8dtNER5-.R"}},"operator":"$","access":[{"type":"RArgument","location":[9,16,9,16],"lexeme":"x","value":{"type":"RSymbol","location":[9,16,9,16],"content":"x","lexeme":"x","info":{"fullRange":[9,16,9,16],"adToks":[],"id":27,"parent":28,"role":"arg-v","index":0,"nest":0,"file":"/private/var/folders/93/163001ln55l18fvhkw_5bkk40000gn/T/tmp-19375-xpBZr8dtNER5-.R"}},"info":{"fullRange":[9,16,9,16],"adToks":[],"id":28,"parent":29,"nest":0,"file":"/private/var/folders/93/163001ln55l18fvhkw_5bkk40000gn/T/tmp-19375-xpBZr8dtNER5-.R","index":1,"role":"idx-acc"}}],"info":{"fullRange":[9,11,9,16],"adToks":[],"id":29,"parent":30,"nest":0,"file":"/private/var/folders/93/163001ln55l18fvhkw_5bkk40000gn/T/tmp-19375-xpBZr8dtNER5-.R","index":0,"role":"arg-v"}},"info":{"fullRange":[9,11,9,16],"adToks":[],"id":30,"parent":31,"nest":0,"file":"/private/var/folders/93/163001ln55l18fvhkw_5bkk40000gn/T/tmp-19375-xpBZr8dtNER5-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[9,6,9,17],"adToks":[],"id":31,"parent":32,"nest":0,"file":"/private/var/folders/93/163001ln55l18fvhkw_5bkk40000gn/T/tmp-19375-xpBZr8dtNER5-.R","index":1,"role":"bin-r"}},"operator":"<-","lexeme":"<-","info":{"fullRange":[9,1,9,17],"adToks":[],"id":32,"parent":90,"nest":0,"file":"/private/var/folders/93/163001ln55l18fvhkw_5bkk40000gn/T/tmp-19375-xpBZr8dtNER5-.R","index":5,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[10,1,10,5],"lexeme":"print","functionName":{"type":"RSymbol","location":[10,1,10,5],"content":"print","lexeme":"print","info":{"fullRange":[10,1,10,8],"adToks":[],"id":33,"parent":36,"role":"call-name","index":0,"nest":0,"file":"/private/var/folders/93/163001ln55l18fvhkw_5bkk40000gn/T/tmp-19375-xpBZr8dtNER5-.R"}},"arguments":[{"type":"RArgument","location":[10,7,10,7],"lexeme":"m","value":{"type":"RSymbol","location":[10,7,10,7],"content":"m","lexeme":"m","info":{"fullRange":[10,7,10,7],"adToks":[],"id":34,"parent":35,"role":"arg-v","index":0,"nest":0,"file":"/private/var/folders/93/163001ln55l18fvhkw_5bkk40000gn/T/tmp-19375-xpBZr8dtNER5-.R"}},"info":{"fullRange":[10,7,10,7],"adToks":[],"id":35,"parent":36,"nest":0,"file":"/private/var/folders/93/163001ln55l18fvhkw_5bkk40000gn/T/tmp-19375-xpBZr8dtNER5-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[10,1,10,8],"adToks":[],"id":36,"parent":90,"nest":0,"file":"/private/var/folders/93/163001ln55l18fvhkw_5bkk40000gn/T/tmp-19375-xpBZr8dtNER5-.R","index":6,"role":"el-c"}},{"type":"RBinaryOp","location":[13,35,13,35],"lhs":{"type":"RFunctionCall","named":true,"infixSpecial":true,"lexeme":"data %>%\n\tggplot(aes(x = x, y = y))","location":[12,6,12,8],"functionName":{"type":"RSymbol","location":[12,6,12,8],"lexeme":"%>%","content":"%>%","info":{"id":37,"parent":52,"role":"call-name","index":0,"nest":0,"file":"/private/var/folders/93/163001ln55l18fvhkw_5bkk40000gn/T/tmp-19375-xpBZr8dtNER5-.R"}},"arguments":[{"type":"RArgument","location":[12,1,12,4],"value":{"type":"RSymbol","location":[12,1,12,4],"content":"data","lexeme":"data","info":{"fullRange":[12,1,12,4],"adToks":[],"id":38,"parent":39,"role":"arg-v","index":0,"nest":0,"file":"/private/var/folders/93/163001ln55l18fvhkw_5bkk40000gn/T/tmp-19375-xpBZr8dtNER5-.R"}},"lexeme":"data","info":{"id":39,"parent":52,"nest":0,"file":"/private/var/folders/93/163001ln55l18fvhkw_5bkk40000gn/T/tmp-19375-xpBZr8dtNER5-.R","index":1,"role":"call-arg"}},{"type":"RArgument","location":[13,9,13,14],"value":{"type":"RFunctionCall","named":true,"location":[13,9,13,14],"lexeme":"ggplot","functionName":{"type":"RSymbol","location":[13,9,13,14],"content":"ggplot","lexeme":"ggplot","info":{"fullRange":[13,9,13,33],"adToks":[],"id":40,"parent":50,"role":"call-name","index":0,"nest":0,"file":"/private/var/folders/93/163001ln55l18fvhkw_5bkk40000gn/T/tmp-19375-xpBZr8dtNER5-.R"}},"arguments":[{"type":"RArgument","location":[13,16,13,32],"lexeme":"aes(x = x, y = y)","value":{"type":"RFunctionCall","named":true,"location":[13,16,13,18],"lexeme":"aes","functionName":{"type":"RSymbol","location":[13,16,13,18],"content":"aes","lexeme":"aes","info":{"fullRange":[13,16,13,32],"adToks":[],"id":41,"parent":48,"role":"call-name","index":0,"nest":0,"file":"/private/var/folders/93/163001ln55l18fvhkw_5bkk40000gn/T/tmp-19375-xpBZr8dtNER5-.R"}},"arguments":[{"type":"RArgument","location":[13,20,13,20],"lexeme":"x","name":{"type":"RSymbol","location":[13,20,13,20],"content":"x","lexeme":"x","info":{"fullRange":[13,20,13,20],"adToks":[],"id":42,"parent":44,"role":"arg-n","index":0,"nest":0,"file":"/private/var/folders/93/163001ln55l18fvhkw_5bkk40000gn/T/tmp-19375-xpBZr8dtNER5-.R"}},"value":{"type":"RSymbol","location":[13,24,13,24],"content":"x","lexeme":"x","info":{"fullRange":[13,24,13,24],"adToks":[],"id":43,"parent":44,"role":"arg-v","index":1,"nest":0,"file":"/private/var/folders/93/163001ln55l18fvhkw_5bkk40000gn/T/tmp-19375-xpBZr8dtNER5-.R"}},"info":{"fullRange":[13,20,13,20],"adToks":[],"id":44,"parent":48,"nest":0,"file":"/private/var/folders/93/163001ln55l18fvhkw_5bkk40000gn/T/tmp-19375-xpBZr8dtNER5-.R","index":1,"role":"call-arg"}},{"type":"RArgument","location":[13,27,13,27],"lexeme":"y","name":{"type":"RSymbol","location":[13,27,13,27],"content":"y","lexeme":"y","info":{"fullRang
... [1034984 more characters cut, run the example to see the whole response]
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
