_<span title="an overview of flowR's interface">Generated</span> from '[wiki-interface.ts](https://github.com/flowr-analysis/flowr/tree/main/src/documentation/wiki-interface.ts "src/documentation/wiki-interface.ts")' on 2026-12-22, 18:10:28 UTC (v2.17.23, R v4.6.2), do not edit directly._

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
{"type":"response-file-analysis","format":"json","id":"1","results":{"parse":{"files":[{"parsed":"[1,1,1,6,7,0,\"expr\",false,\"x <- 1\"],[1,1,1,1,1,3,\"SYMBOL\",true,\"x\"],[1,1,1,1,3,7,\"expr\",false,\"x\"],[1,3,1,4,2,7,\"LEFT_ASSIGN\",true,\"<-\"],[1,6,1,6,4,5,\"NUM_CONST\",true,\"1\"],[1,6,1,6,5,7,\"expr\",false,\"1\"],[2,1,2,5,16,0,\"expr\",false,\"x + 1\"],[2,1,2,1,10,12,\"SYMBOL\",true,\"x\"],[2,1,2,1,12,16,\"expr\",false,\"x\"],[2,3,2,3,11,16,\"'+'\",true,\"+\"],[2,5,2,5,13,14,\"NUM_CONST\",true,\"1\"],[2,5,2,5,14,16,\"expr\",false,\"1\"]","filePath":"/tmp/tmp-686516-P018xJ4xPN1P-.R"}],".meta":{}},"normalize":{"ast":{"type":"RProject","files":[{"root":{"type":"RExpressionList","children":[{"type":"RBinaryOp","location":[1,3,1,4],"lhs":{"type":"RSymbol","location":[1,1,1,1],"content":"x","lexeme":"x","info":{"fullRange":[1,1,1,1],"adToks":[],"id":0,"parent":2,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-686516-P018xJ4xPN1P-.R"}},"rhs":{"location":[1,6,1,6],"lexeme":"1","info":{"fullRange":[1,6,1,6],"adToks":[],"id":1,"parent":2,"role":"bin-r","index":1,"nest":0,"file":"/tmp/tmp-686516-P018xJ4xPN1P-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,1,1,6],"adToks":[],"id":2,"parent":6,"nest":0,"file":"/tmp/tmp-686516-P018xJ4xPN1P-.R","index":0,"role":"el-c"}},{"type":"RBinaryOp","location":[2,3,2,3],"lhs":{"type":"RSymbol","location":[2,1,2,1],"content":"x","lexeme":"x","info":{"fullRange":[2,1,2,1],"adToks":[],"id":3,"parent":5,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-686516-P018xJ4xPN1P-.R"}},"rhs":{"location":[2,5,2,5],"lexeme":"1","info":{"fullRange":[2,5,2,5],"adToks":[],"id":4,"parent":5,"role":"bin-r","index":1,"nest":0,"file":"/tmp/tmp-686516-P018xJ4xPN1P-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"operator":"+","lexeme":"+","info":{"fullRange":[2,1,2,5],"adToks":[],"id":5,"parent":6,"nest":0,"file":"/tmp/tmp-686516-P018xJ4xPN1P-.R","index":1,"role":"el-c"}}],"info":{"adToks":[],"id":6,"nest":0,"file":"/tmp/tmp-686516-P018xJ4xPN1P-.R","role":"root","index":0}},"filePath":"/tmp/tmp-686516-P018xJ4xPN1P-.R"}],"info":{"id":7}},".meta":{}},"dataflow":{"unknownReferences":[],"in":[{"nodeId":2,"name":"<-","type":2},{"nodeId":5,"name":"+","type":2}],"out":[{"nodeId":0,"name":"x","type":4,"definedAt":2,"value":[1]}],"environment":{"level":0,"current":{"id":2267,"parent":"<BuiltInEnvironment>","memory":[["x",[{"nodeId":0,"name":"x","type":4,"definedAt":2,"value":[1]}]],["#sink:output",[{"nodeId":5,"name":"#sink:output","type":4,"definedAt":5,"cds":[]}]]],"globalEnv":true}},"graph":{"rootVertices":[1,0,2,3,4,5],"vertexInformation":[[1,{"tag":"value","id":1}],[0,{"tag":"vdef","id":0,"source":[1]}],[2,{"tag":"fcall","id":2,"name":"<-","onlyBuiltin":true,"args":[{"nodeId":0,"type":32},{"nodeId":1,"type":32}],"origin":["builtin:assign"]}],[3,{"tag":"use","id":3}],[4,{"tag":"value","id":4}],[5,{"tag":"fcall","id":5,"name":"+","onlyBuiltin":true,"args":[{"nodeId":3,"type":32},{"nodeId":4,"type":32}],"origin":["builtin:d"]}]],"edgeInformation":[[2,[[1,{"types":65}],[0,{"types":72}],["built-in:<-",{"types":5}],[3,{"types":4096}]]],[1,[[0,{"types":4096}]]],[0,[[2,{"types":4098}],[1,{"types":2}]]],[5,[[3,{"types":65}],[4,{"types":65}],["built-in:+",{"types":5}]]],[3,[[0,{"types":1}],[4,{"types":4096}]]],[4,[[5,{"types":4096}]]]],"_unknownSideEffects":[],"_ambientAccess":[[5,{"reads":["#options","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}]]},"entryPoint":2,"cfgEntry":1,"exitPoints":[{"type":0,"nodeId":5}],"hooks":[],".meta":{}}}}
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
[visualization with mermaid](https://mermaid.live/view#base64:eyJjb2RlIjoiZmxvd2NoYXJ0IFREXG4gICAgbjAoW1wiYFJTeW1ib2wgKDApXG4qKnVua25vd24qKmBcIl0pXG4gICAgbjEoW1wiYFJOdW1iZXIgKDEpXG4qKjAqKmBcIl0pXG4gICAgbjIoW1wiYFJCaW5hcnlPcCAoMilcbioqdW5rbm93biAjNjI7IDAqKmBcIl0pXG4gICAgbjYoW1wiYFJOdW1iZXIgKDYpXG4qKjIqKmBcIl0pXG4gICAgbjUoW1wiYFJTeW1ib2wgKDUpXG4qKngqKmBcIl0pXG4gICAgbjdbXCJgUkJpbmFyeU9wICg3KVxuKip4ICM2MDsjNDU7IDIqKmBcIl1cbiAgICBuOChbXCJgUkV4cHJlc3Npb25MaXN0ICg4KWBcIl0pXG4gICAgbjEyKFtcImBSTnVtYmVyICgxMilcbioqNSoqYFwiXSlcbiAgICBuMTEoW1wiYFJTeW1ib2wgKDExKVxuKip4KipgXCJdKVxuICAgIG4xM1tcImBSQmluYXJ5T3AgKDEzKVxuKip4ICM2MDsjNDU7IDUqKmBcIl1cbiAgICBuMTQoW1wiYFJFeHByZXNzaW9uTGlzdCAoMTQpYFwiXSlcbiAgICBuMTVbXCJgUklmVGhlbkVsc2UgKDE1KVxuKippZih1bmtub3duICM2MjsgMCkgIzEyMzsgeCAjNjA7IzQ1OyAyICMxMjU7IGVsc2UgIzEyMzsgeCAjNjA7IzQ1OyA1ICMxMjU7KipgXCJdXG4gICAgbjE2KFtcImBSU3ltYm9sICgxNilcbioqaSoqYFwiXSlcbiAgICBuMTcoW1wiYFJOdW1iZXIgKDE3KVxuKioxKipgXCJdKVxuICAgIG4xOChbXCJgUlN5bWJvbCAoMTgpXG4qKngqKmBcIl0pXG4gICAgbjE5KFtcImBSQmluYXJ5T3AgKDE5KVxuKioxIzU4O3gqKmBcIl0pXG4gICAgbjIzKFtcImBSU3ltYm9sICgyMylcbioqeCoqYFwiXSlcbiAgICBuMjVbXCJgUkZ1bmN0aW9uQ2FsbCAoMjUpXG4qKnByaW50KHgpKipgXCJdXG4gICAgbjI3KFtcImBSU3ltYm9sICgyNylcbioqaSoqYFwiXSlcbiAgICBuMjlbXCJgUkZ1bmN0aW9uQ2FsbCAoMjkpXG4qKnByaW50KGkpKipgXCJdXG4gICAgbjMwKFtcImBSRXhwcmVzc2lvbkxpc3QgKDMwKWBcIl0pXG4gICAgbjMxW1wiYFJGb3JMb29wICgzMSlcbioqZm9yKGkgaW4gMSM1ODt4KSAjMTIzOyBwcmludCh4KTsgcHJpbnQoaSkgIzEyNTsqKmBcIl1cbiAgICBuMiAtLi0+fFwiYnJhbmNoIG9uIHVua25vd24gIzYyOyAwICgyKSBpZiBUXCJ8IG42XG4gICAgbjIgLS4tPnxcImJyYW5jaCBvbiB1bmtub3duICM2MjsgMCAoMikgaWYgRlwifCBuMTJcbiAgICBuMCAtLT58XCJmbG93cyB0b1wifCBuMVxuICAgIG4xIC0tPnxcImZsb3dzIHRvXCJ8IG4yXG4gICAgbjcgLS0+fFwiZmxvd3MgdG9cInwgbjhcbiAgICBuNiAtLT58XCJmbG93cyB0b1wifCBuNVxuICAgIG41IC0tPnxcImZsb3dzIHRvXCJ8IG43XG4gICAgbjggLS0+fFwiZmxvd3MgdG9cInwgbjE1XG4gICAgbjE1IC0tPnxcImZsb3dzIHRvXCJ8IG4xN1xuICAgIG4xMyAtLT58XCJmbG93cyB0b1wifCBuMTRcbiAgICBuMTIgLS0+fFwiZmxvd3MgdG9cInwgbjExXG4gICAgbjExIC0tPnxcImZsb3dzIHRvXCJ8IG4xM1xuICAgIG4xNCAtLT58XCJmbG93cyB0b1wifCBuMTVcbiAgICBuMTkgLS0+fFwiZmxvd3MgdG9cInwgbjE2XG4gICAgbjE4IC0tPnxcImZsb3dzIHRvXCJ8IG4xOVxuICAgIG4xNyAtLT58XCJmbG93cyB0b1wifCBuMThcbiAgICBuMjUgLS0+fFwiZmxvd3MgdG9cInwgbjI3XG4gICAgbjIzIC0tPnxcImZsb3dzIHRvXCJ8IG4yNVxuICAgIG4yOSAtLT58XCJmbG93cyB0b1wifCBuMzBcbiAgICBuMjcgLS0+fFwiZmxvd3MgdG9cInwgbjI5XG4gICAgbjMwIC0tPnxcImZsb3dzIHRvXCJ8IG4xNlxuICAgIG4xNiAtLi0+fFwiYnJhbmNoIG9uIGkgKDE2KSBpZiBUXCJ8IG4yM1xuICAgIG4xNiAtLi0+fFwiYnJhbmNoIG9uIGkgKDE2KSBpZiBGXCJ8IG4zMVxuICAgIHN0eWxlIG4wIHN0cm9rZTpjeWFuLHN0cm9rZS13aWR0aDo2LjVweDsgICAgc3R5bGUgbjMxIHN0cm9rZTpncmVlbixzdHJva2Utd2lkdGg6Ni41cHg7IiwibWVybWFpZCI6IntcImF1dG9TeW5jXCI6dHJ1ZX0ifQ==).
			
_As the code is pretty long, we inhibit pretty printing and syntax highlighting (JSON, hiding built-in):_

```text
{"type":"response-file-analysis","format":"json","id":"1","cfg":{"graph":{"roots":[0,1,2,6,5,7,8,12,11,13,14,15,16,17,18,19,23,25,27,29,30,31],"vtxInfos":[[0,[2,0]],[1,[2,1]],[2,[2,2]],[6,[2,6]],[5,[2,5]],[7,[1,7]],[8,[2,8]],[12,[2,12]],[11,[2,11]],[13,[1,13]],[14,[2,14]],[15,[1,15]],[16,[2,16]],[17,[2,17]],[18,[2,18]],[19,[2,19]],[23,[2,23]],[25,[1,25]],[27,[2,27]],[29,[1,29]],[30,[2,30]],[31,[1,31]]],"bbChildren":[],"edgeInfos":[[2,[[6,{"id":15,"when":true}],[12,{"id":15,"when":false}]]],[0,[[1,0]]],[1,[[2,0]]],[7,[[8,0]]],[6,[[5,0]]],[5,[[7,0]]],[8,[[15,0]]],[15,[[17,0]]],[13,[[14,0]]],[12,[[11,0]]],[11,[[13,0]]],[14,[[15,0]]],[19,[[16,0]]],[18,[[19,0]]],[17,[[18,0]]],[25,[[27,0]]],[23,[[25,0]]],[29,[[30,0]]],[27,[[29,0]]],[30,[[16,0]]],[16,[[23,{"id":31,"when":true}],[31,{"id":31,"when":false}]]]],"mayHaveBasicBlocks":false},"entryPoints":[0],"exitPoints":[31],"returns":[],"breaks":[],"nexts":[]},"results":{"parse":{"files":[{"parsed":"[1,1,1,42,38,0,\"expr\",false,\"if(unknown > 0) { x <- 2 } else { x <- 5 }\"],[1,1,1,2,1,38,\"IF\",true,\"if\"],[1,3,1,3,2,38,\"'('\",true,\"(\"],[1,4,1,14,9,38,\"expr\",false,\"unknown > 0\"],[1,4,1,10,3,5,\"SYMBOL\",true,\"unknown\"],[1,4,1,10,5,9,\"expr\",false,\"unknown\"],[1,12,1,12,4,9,\"GT\",true,\">\"],[1,14,1,14,6,7,\"NUM_CONST\",true,\"0\"],[1,14,1,14,7,9,\"expr\",false,\"0\"],[1,15,1,15,8,38,\"')'\",true,\")\"],[1,17,1,26,22,38,\"expr\",false,\"{ x <- 2 }\"],[1,17,1,17,12,22,\"'{'\",true,\"{\"],[1,19,1,24,19,22,\"expr\",false,\"x <- 2\"],[1,19,1,19,13,15,\"SYMBOL\",true,\"x\"],[1,19,1,19,15,19,\"expr\",false,\"x\"],[1,21,1,22,14,19,\"LEFT_ASSIGN\",true,\"<-\"],[1,24,1,24,16,17,\"NUM_CONST\",true,\"2\"],[1,24,1,24,17,19,\"expr\",false,\"2\"],[1,26,1,26,18,22,\"'}'\",true,\"}\"],[1,28,1,31,23,38,\"ELSE\",true,\"else\"],[1,33,1,42,35,38,\"expr\",false,\"{ x <- 5 }\"],[1,33,1,33,25,35,\"'{'\",true,\"{\"],[1,35,1,40,32,35,\"expr\",false,\"x <- 5\"],[1,35,1,35,26,28,\"SYMBOL\",true,\"x\"],[1,35,1,35,28,32,\"expr\",false,\"x\"],[1,37,1,38,27,32,\"LEFT_ASSIGN\",true,\"<-\"],[1,40,1,40,29,30,\"NUM_CONST\",true,\"5\"],[1,40,1,40,30,32,\"expr\",false,\"5\"],[1,42,1,42,31,35,\"'}'\",true,\"}\"],[2,1,2,36,84,0,\"expr\",false,\"for(i in 1:x) { print(x); print(i) }\"],[2,1,2,3,41,84,\"FOR\",true,\"for\"],[2,4,2,13,53,84,\"forcond\",false,\"(i in 1:x)\"],[2,4,2,4,42,53,\"'('\",true,\"(\"],[2,5,2,5,43,53,\"SYMBOL\",true,\"i\"],[2,7,2,8,44,53,\"IN\",true,\"in\"],[2,10,2,12,51,53,\"expr\",false,\"1:x\"],[2,10,2,10,45,46,\"NUM_CONST\",true,\"1\"],[2,10,2,10,46,51,\"expr\",false,\"1\"],[2,11,2,11,47,51,\"':'\",true,\":\"],[2,12,2,12,48,50,\"SYMBOL\",true,\"x\"],[2,12,2,12,50,51,\"expr\",false,\"x\"],[2,13,2,13,49,53,\"')'\",true,\")\"],[2,15,2,36,81,84,\"expr\",false,\"{ print(x); print(i) }\"],[2,15,2,15,54,81,\"'{'\",true,\"{\"],[2,17,2,24,64,81,\"expr\",false,\"print(x)\"],[2,17,2,21,55,57,\"SYMBOL_FUNCTION_CALL\",true,\"print\"],[2,17,2,21,57,64,\"expr\",false,\"print\"],[2,22,2,22,56,64,\"'('\",true,\"(\"],[2,23,2,23,58,60,\"SYMBOL\",true,\"x\"],[2,23,2,23,60,64,\"expr\",false,\"x\"],[2,24,2,24,59,64,\"')'\",true,\")\"],[2,25,2,25,65,81,\"';'\",true,\";\"],[2,27,2,34,77,81,\"expr\",false,\"print(i)\"],[2,27,2,31,68,70,\"SYMBOL_FUNCTION_CALL\",true,\"print\"],[2,27,2,31,70,77,\"expr\",false,\"print\"],[2,32,2,32,69,77,\"'('\",true,\"(\"],[2,33,2,33,71,73,\"SYMBOL\",true,\"i\"],[2,33,2,33,73,77,\"expr\",false,\"i\"],[2,34,2,34,72,77,\"')'\",true,\")\"],[2,36,2,36,78,81,\"'}'\",true,\"}\"]","filePath":"/tmp/tmp-686516-iWihBymryH2m-.R"}],".meta":{}},"normalize":{"ast":{"type":"RProject","files":[{"root":{"type":"RExpressionList","children":[{"type":"RIfThenElse","condition":{"type":"RBinaryOp","location":[1,12,1,12],"lhs":{"type":"RSymbol","location":[1,4,1,10],"content":"unknown","lexeme":"unknown","info":{"fullRange":[1,4,1,10],"adToks":[],"id":0,"parent":2,"role":"bin-l","index":0,"nest":1,"file":"/tmp/tmp-686516-iWihBymryH2m-.R"}},"rhs":{"location":[1,14,1,14],"lexeme":"0","info":{"fullRange":[1,14,1,14],"adToks":[],"id":1,"parent":2,"role":"bin-r","index":1,"nest":1,"file":"/tmp/tmp-686516-iWihBymryH2m-.R"},"type":"RNumber","content":{"num":0,"complexNumber":false,"markedAsInt":false}},"operator":">","lexeme":">","info":{"fullRange":[1,4,1,14],"adToks":[],"id":2,"parent":15,"nest":1,"file":"/tmp/tmp-686516-iWihBymryH2m-.R","role":"if-c"}},"then":{"type":"RExpressionList","children":[{"type":"RBinaryOp","location":[1,21,1,22],"lhs":{"type":"RSymbol","location":[1,19,1,19],"content":"x","lexeme":"x","info":{"fullRange":[1,19,1,19],"adToks":[],"id":5,"parent":7,"role":"bin-l","index":0,"nest":1,"file":"/tmp/tmp-686516-iWihBymryH2m-.R"}},"rhs":{"location":[1,24,1,24],"lexeme":"2","info":{"fullRange":[1,24,1,24],"adToks":[],"id":6,"parent":7,"role":"bin-r","index":1,"nest":1,"file":"/tmp/tmp-686516-iWihBymryH2m-.R"},"type":"RNumber","content":{"num":2,"complexNumber":false,"markedAsInt":false}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,19,1,24],"adToks":[],"id":7,"parent":8,"nest":1,"file":"/tmp/tmp-686516-iWihBymryH2m-.R","index":0,"role":"el-c"}}],"grouping":[{"type":"RSymbol","location":[1,17,1,17],"content":"{","lexeme":"{","info":{"fullRange":[1,17,1,26],"adToks":[],"id":3,"parent":8,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-686516-iWihBymryH2m-.R"}},{"type":"RSymbol","location":[1,26,1,26],"content":"}","lexeme":"}","info":{"fullRange":[1,17,1,26],"adToks":[],"id":4,"parent":8,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-686516-iWihBymryH2m-.R"}}],"info":{"adToks":[],"id":8,"parent":15,"nest":1,"file":"/tmp/tmp-686516-iWihBymryH2m-.R","index":1,"role":"if-then"}},"location":[1,1,1,2],"lexeme":"if","info":{"fullRange":[1,1,1,42],"adToks":[],"id":15,"parent":32,"nest":1,"file":"/tmp/tmp-686516-iWihBymryH2m-.R","index":0,"role":"el-c"},"otherwise":{"type":"RExpressionList","children":[{"type":"RBinaryOp","location":[1,37,1,38],"lhs":{"type":"RSymbol","location":[1,35,1,35],"content":"x","lexeme":"x","info":{"fullRange":[1,35,1,35],"adToks":[],"id":11,"parent":13,"role":"bin-l","index":0,"nest":1,"file":"/tmp/tmp-686516-iWihBymryH2m-.R"}},"rhs":{"location":[1,40,1,40],"lexeme":"5","info":{"fullRange":[1,40,1,40],"adToks":[],"id":12,"parent":13,"role":"bin-r","index":1,"nest":1,"file":"/tmp/tmp-686516-iWihBymryH2m-.R"},"type":"RNumber","content":{"num":5,"complexNumber":false,"markedAsInt":false}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,35,1,40],"adToks":[],"id":13,"parent":14,"nest":1,"file":"/tmp/tmp-686516-iWihBymryH2m-.R","index":0,"role":"el-c"}}],"grouping":[{"type":"RSymbol","location":[1,33,1,33],"content":"{","lexeme":"{","info":{"fullRange":[1,33,1,42],"adToks":[],"id":9,"parent":14,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-686516-iWihBymryH2m-.R"}},{"type":"RSymbol","location":[1,42,1,42],"content":"}","lexeme":"}","info":{"fullRange":[1,33,1,42],"adToks":[],"id":10,"parent":14,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-686516-iWihBymryH2m-.R"}}],"info":{"adToks":[],"id":14,"parent":15,"nest":1,"file":"/tmp/tmp-686516-iWihBymryH2m-.R","index":2,"role":"if-other"}}},{"type":"RForLoop","variable":{"type":"RSymbol","location":[2,5,2,5],"content":"i","lexeme":"i","info":{"adToks":[],"id":16,"parent":31,"role":"for-var","index":0,"nest":1,"file":"/tmp/tmp-686516-iWihBymryH2m-.R"}},"vector":{"type":"RBinaryOp","location":[2,11,2,11],"lhs":{"location":[2,10,2,10],"lexeme":"1","info":{"fullRange":[2,10,2,10],"adToks":[],"id":17,"parent":19,"role":"bin-l","index":0,"nest":1,"file":"/tmp/tmp-686516-iWihBymryH2m-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"rhs":{"type":"RSymbol","location":[2,12,2,12],"content":"x","lexeme":"x","info":{"fullRange":[2,12,2,12],"adToks":[],"id":18,"parent":19,"role":"bin-r","index":1,"nest":1,"file":"/tmp/tmp-686516-iWihBymryH2m-.R"}},"operator":":","lexeme":":","info":{"fullRange":[2,10,2,12],"adToks":[],"id":19,"parent":31,"nest":1,"file":"/tmp/tmp-686516-iWihBymryH2m-.R","index":1,"role":"for-vec"}},"body":{"type":"RExpressionList","children":[{"type":"RFunctionCall","named":true,"location":[2,17,2,21],"lexeme":"print","functionName":{"type":"RSymbol","location":[2,17,2,21],"content":"print","lexeme":"print","info":{"fullRange":[2,17,2,24],"adToks":[],"id":22,"parent":25,"role":"call-name","index":0,"nest":1,"file":"/tmp/tmp-686516-iWihBymryH2m-.R"}},"arguments":[{"type":"RArgument","location":[2,23,2,23],"lexeme":"x","value":{"type":"RSymbol","location":[2,23,2,23],"content":"x","lexeme":"x","info":{"fullRange":[2,23,2,23],"adToks":[],"id":23,"parent":24,"role":"arg-v","index":0,"nest":1,"file":"/tmp/tmp-686516-iWihBymryH2m-.R"}},"info":{"fullRange":[2,23,2,23],"adToks":[],"id":24,"parent":25,"nest":1,"file":"/tmp/tmp-686516-iWihBymryH2m-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[2,17,2,24],"adToks":[],"id":25,"parent":30,"nest":1,"file":"/tmp/tmp-686516-iWihBymryH2m-.R","index":0,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[2,27,2,31],"lexeme":"print","functionName":{"type":"RSymbol","location":[2,27,2,31],"content":"print","lexeme":"print","info":{"fullRange":[2,27,2,34],"adToks":[],"id":26,"parent":29,"role":"call-name","index":0,"nest":1,"file":"/tmp/tmp-686516-iWihBymryH2m-.R"}},"arguments":[{"type":"RArgument","location":[2,33,2,33],"lexeme":"i","value":{"type":"RSymbol","location":[2,33,2,33],"content":"i","lexeme":"i","info":{"fullRange":[2,33,2,33],"adToks":[],"id":27,"parent":28,"role":"arg-v","index":0,"nest":1,"file":"/tmp/tmp-686516-iWihBymryH2m-.R"}},"info":{"fullRange":[2,33,2,33],"adToks":[],"id":28,"parent":29,"nest":1,"file":"/tmp/tmp-686516-iWihBymryH2m-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[2,27,2,34],"adToks":[],"id":29,"parent":30,"nest":1,"file":"/tmp/tmp-686516-iWihBymryH2m-.R","index":1,"role":"el-c"}}],"grouping":[{"type":"RSymbol","location":[2,15,2,15],"content":"{","lexeme":"{","info":{"fullRange":[2,15,2,36],"adToks":[],"id":20,"parent":30,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-686516-iWihBymryH2m-.R"}},{"type":"RSymbol","location":[2,36,2,36],"content":"}","lexeme":"}","info":{"fullRange":[2,15,2,36],"adToks":[],"id":21,"parent":30,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-686516-iWihBymryH2m-.R"}}],"info":{"adToks":[],"id":30,"parent":31,"nest":1,"file":"/tmp/tmp-686516-iWihBymryH2m-.R","index":2,"role":"for-b"}},"lexeme":"for","info":{"fullRange":[2,1,2,36],"adToks":[],"id":31,"parent":32,"nest":1,"file":"/tmp/tmp-686516-iWihBymryH2m-.R","index":1,"role":"el-c"},"location":[2,1,2,3]}],"info":{"adToks":[],"id":32,"nest":0,"file":"/tmp/tmp-686516-iWihBymryH2m-.R","role":"root","index":0}},"filePath":"/tmp/tmp-686516-iWihBymryH2m-.R"}],"info":{"id":33}},".meta":{}},"dataflow":{"unknownReferences":[],"in":[{"nodeId":15,"name":"if","type":2},{"nodeId":0,"name":"unknown","type":1024},{"nodeId":2,"name":">","type":2},{"nodeId":7,"name":"<-","cds":[{"id":15,"when":true}],"type":2},{"nodeId":13,"name":"<-","cds":[{"id":15,"when":false}],"type":2},{"nodeId":8,"name":"{","cds":[{"id":15,"when":true}],"type":2},{"nodeId":14,"name":"{","cds":[{"id":15,"when":false}],"type":2},{"nodeId":31,"name":"for","type":2},{"nodeId":19,"name":":","type":2},{"nodeId":25,"name":"print","type":2},{"nodeId":29,"name":"print","type":2}],"out":[{"nodeId":5,"name":"x","type":4,"definedAt":7,"cds":[{"id":15,"when":true}],"value":[6]},{"nodeId":11,"name":"x","type":4,"definedAt":13,"cds":[{"id":15,"when":false}],"value":[12]},{"nodeId":16,"name":"i","type":1}],"environment":{"level":0,"current":{"id":2297,"parent":"<BuiltInEnvironment>","memory":[["x",[{"nodeId":5,"name":"x","type":4,"definedAt":7,"cds":[{"id":15,"when":true}],"value":[6]},{"nodeId":11,"name":"x","type":4,"definedAt":13,"cds":[{"id":15,"when":false}],"value":[12]}]],["#sink:output",[{"nodeId":15,"name":"#sink:output","type":4,"definedAt":15,"cds":[]},{"nodeId":25,"name":"#sink:output","type":4,"definedAt":25,"cds":[]},{"nodeId":29,"name":"#sink:output","type":4,"definedAt":29,"cds":[]}]],["i",[{"nodeId":16,"name":"i","type":1,"definedAt":31,"value":[19],"iterated":true}]]],"globalEnv":true}},"graph":{"rootVertices":[0,1,2,6,5,7,8,12,11,13,14,15,16,17,18,19,23,25,27,29,30,31],"vertexInformation":[[0,{"tag":"use","id":0}],[1,{"tag":"value","id":1}],[2,{"tag":"fcall","id":2,"name":">","onlyBuiltin":true,"args":[{"nodeId":0,"type":32},{"nodeId":1,"type":32}],"origin":["builtin:d"]}],[6,{"tag":"value","id":6}],[5,{"tag":"vdef","id":5,"cds":[{"id":15,"when":true}],"source":[6]}],[7,{"tag":"fcall","id":7,"name":"<-","onlyBuiltin":true,"cds":[{"id":15,"when":true}],"args":[{"nodeId":5,"type":32},{"nodeId":6,"type":32}],"origin":["builtin:assign"]}],[8,{"tag":"fcall","id":8,"name":"{","onlyBuiltin":true,"cds":[{"id":15,"when":true}],"args":[{"nodeId":7,"type":32}],"origin":["builtin:el"]}],[12,{"tag":"value","id":12}],[11,{"tag":"vdef","id":11,"cds":[{"id":15,"when":false}],"source":[12]}],[13,{"tag":"fcall","id":13,"name":"<-","onlyBuiltin":true,"cds":[{"id":15,"when":false}],"args":[{"nodeId":11,"type":32},{"nodeId":12,"type":32}],"origin":["builtin:assign"]}],[14,{"tag":"fcall","id":14,"name":"{","onlyBuiltin":true,"cds":[{"id":15,"when":false}],"args":[{"nodeId":13,"type":32}],"origin":["builtin:el"]}],[15,{"tag":"fcall","id":15,"name":"if","onlyBuiltin":true,"args":[{"nodeId":2,"type":32},{"nodeId":8,"type":32},{"nodeId":14,"type":32}],"origin":["builtin:ite"]}],[16,{"tag":"vdef","id":16,"source":[19]}],[17,{"tag":"value","id":17}],[18,{"tag":"use","id":18}],[19,{"tag":"fcall","id":19,"name":":","onlyBuiltin":true,"args":[{"nodeId":17,"type":32},{"nodeId":18,"type":32}],"origin":["builtin:d"]}],[23,{"tag":"use","id":23,"cds":[{"id":31,"when":true}]}],[25,{"tag":"fcall","id":25,"name":"print","onlyBuiltin":true,"cds":[{"id":31,"when":true}],"args":[{"nodeId":23,"type":32}],"origin":["builtin:d"]}],[27,{"tag":"use","id":27,"cds":[{"id":31,"when":true}]}],[29,{"tag":"fcall","id":29,"name":"print","onlyBuiltin":true,"cds":[{"id":31,"when":true}],"args":[{"nodeId":27,"type":32}],"origin":["builtin:d"]}],[30,{"tag":"fcall","id":30,"name":"{","onlyBuiltin":true,"cds":[{"id":31,"when":true}],"args":[{"nodeId":25,"type":32},{"nodeId":29,"type":32}],"origin":["builtin:el"]}],[31,{"tag":"fcall","id":31,"name":"for","onlyBuiltin":true,"args":[{"nodeId":16,"type":32},{"nodeId":19,"type":32},{"nodeId":30,"type":32}],"origin":["builtin:fl"]}]],"edgeInformation":[[2,[[0,{"types":65}],[1,{"types":65}],[6,{"types":8192,"cd":{"id":15,"when":true}}],[12,{"types":8192,"cd":{"id":15,"when":false}}],["built-in:>",{"types":5}]]],[0,[[1,{"types":4096}]]],[1,[[2,{"types":4096}]]],[7,[[6,{"types":65}],[5,{"types":72}],["built-in:<-",{"types":5}],[8,{"types":4096}]]],[6,[[5,{"types":4096}]]],[5,[[7,{"types":4098}],[6,{"types":2}]]],[8,[[7,{"types":72}],["built-in:{",{"types":5}],[15,{"types":4096}]]],[15,[[8,{"types":72}],[14,{"types":72}],[2,{"types":65}],["built-in:if",{"types":5}],[17,{"types":4096}]]],[13,[[12,{"types":65}],[11,{"types":72}],["built-in:<-",{"types":5}],[14,{"types":4096}]]],[12,[[11,{"types":4096}]]],[11,[[13,{"types":4098}],[12,{"types":2}]]],[14,[[13,{"types":72}],["built-in:{",{"types":5}],[15,{"types":4096}]]],[19,[[17,{"types":65}],[18,{"types":65}],[16,{"types":4096}],["built-in::",{"types":5}]]],[18,[[5,{"types":1}],[11,{"types":1}],[19,{"types":4096}]]],[17,[[18,{"types":4096}]]],[25,[[23,{"types":73}],["built-in:print",{"types":5}],[27,{"types":4096}]]],[23,[[5,{"types":1}],[11,{"types":1}],[25,{"types":4096}]]],[29,[[27,{"types":73}],["built-in:print",{"types":5}],[30,{"types":4096}]]],[27,[[16,{"types":1}],[29,{"types":4096}]]],[30,[[25,{"types":64}],[29,{"types":72}],["built-in:{",{"types":5}],[16,{"types":4096}]]],[16,[[19,{"types":2}],[23,{"types":8192,"cd":{"id":31,"when":true}}],[31,{"types":8192,"cd":{"id":31,"when":false}}]]],[31,[[16,{"types":64}],[19,{"types":65}],[30,{"types":320}],["built-in:for",{"types":5}]]]],"_unknownSideEffects":[],"_ambientAccess":[[15,{"reads":["#options","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}],[25,{"reads":["#option:digits","#option:width","#option:max.print","#option:digits.secs","#option:useFancyQuotes","#option:scipen","#option:OutDec","#option:*","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}],[29,{"reads":["#options","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}]]},"entryPoint":15,"cfgEntry":0,"exitPoints":[{"type":0,"nodeId":31}],"hooks":[],".meta":{}}}}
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
{"type":"response-file-analysis","format":"compact","id":"1","cfg":"ᯡ࡙䂼ࢀܠ墠⹰ₛ⨢灓䤦栱䀭&℡ᤨ೨‶™堥樲Wؠ㰤䠧〬檧ᅎŢ尵礻ᬅᜲ╌⋈夥峴獊嗳䧊彬⢳ʰfጡ䊐Ōlဢ䲙獑җ㘱瞠傱▊祵ᄨ咸䕍ᖳ䮦嗵㢔ᤉ㛎άᜀג䀢㰠ተ噧0䨫րٔᓺ僪ö⅞ᐭ䬱怫熆㢀⃒*呋བ༲⻱拐挗笧䉬ᙇؠᗢϧ玑ᥙℋ⹌ṧܴ眱䋴  ","results":"ᯡࠣ䄬Ԁ朥ᢠ⹰ڀ■㚑䤦檲ⲐŒ≎ĸó⻀ᬵǸ吠拀ຨ㠠禥Ꮚᐰᨀ㢦瀠‣怫₱⧠ᝪ劭᫺⨡䲂ƴŔƄ¤ȄȠ峀˙憮牲凃㮓✾㸢䉧溔㤦⫋㗈L⨠ጳ౬怪ဣࠠ吡稠䄽ຠበเβ嫹籡㉮唦㴵᱀૦ᗨˈ඲â፼仂⃎晀吮㥳䰚呕睎⽟аⱊᔁ甥⏈兕ਦᬧ䲛敔Ⲱͳ敫玱畖Դ㎿Ⲏ㔊瀍吮❔ٕ垤柺㹃㻲䒦椾†犍倅㦩嬻䛈声←厯⩔ⵖ䏁᭸崹䰸㥍憅䱩玭፿ᯄ偬ₔଠH₶\"晠ȉᘠ᛬φᥒᴠă僊斬估ᡰᴵ‣⮄eඳႨ偒.䀢⢠㊤ڷ榐▢ɢ䂶ᨾ䭠Y䤡⁊૊Я吡癰㵘⍠~ђȠ䂀䬶判堠佐᧲˫Ⓢ૰Ź怠ㆧ冉Ꮠ㱈఺婝ᝯ堋ᆅ墸涡䃰⮞嚃⇽⊘㥬憨⠼࿋䛝徟孊ᠭ桗劃©వ常劓䬂ళ⥢敦३憳᫺㏆簉1䫱䋗淮睗䃘㒅㱛乸ᗄ籪洐灕ⲭ愲ڴૹ瓀㘬̫ᑠ䜇㕢獊ႂᅅ㐡団渹⭢䢨ᬼڢ㝄԰䂀斡䡩悈摹憈ංϡၟ濋い栘捺⃩᤬᫨㥎❠神⁋Ցⅉ╙⣋䴰ᑚ㵖懸略揸⪚Z瞝梠䀪қ申暘⽋掚൛棧穧洙弯昘羊ရ䮝Ⓕð ℝ⍁⁮ᜦཤՅტ氛⍬ဋᥬያ奮ⷪ禞⑊䖑⥈料Ⅴ卺殰汉朢咫⛚擠ጋ疇ኋ峋⣩ゎԄ峵ᢢ庛ȡ浈ଘ䡴䌢㉹ᒠ⋓↉ⵟ┠⤻♢搽淡瞟⮴惎᪘嶓榛⽻擛咁ᆉἷ漙瀩ᐤⵢ؄ᡫⲤოᘥ壣ᢇンឧ䳢ᖄ䣻ᛇ惽ሤ枟✠〹฻䣊්䝖᝸ᭈӸ嬫⍤ណ殡㹣䧀݊ቚ厕幙✹杚棎枠ນ䫛坏ᷚ皶 ྂ工䫾ᥴҧ宐坚婆᪾泶ႍ൅㲺䍖窰Ӆ⃩准჎嵕僞冤ڳᮧ炫ᑧⳲង⣈ږ䁝坤ຨ⣓ᤜ嫧壮ᐖ偟忥澊㑐䒦幄悿渳⇄墢憥Ḧ⃗ሢ惉嗅凴ῇ僦ⶬ烓ၦⴂᎅ䤛ᛔ̰奚峂挔װЇ楟ሡ坠口㗽㸶㘫ⴶ挂༶ዄ抴⤔嬅㋐刣㙜偵䢏㸖䬆ㅶ姠バ㦰㗭᪾㒢懖偌㬍ኤ窣ᖭゼ㓏燑囏斂廄丁㛧曥幥㼲娋櫑ᔿ䖿悿☄睍೐ࡖ熱勎঩冈ஹ墻ᆤ᪷ঝṩ⤦烍ۜ㩖嗂㣊䯆㵽ၦ࿾喕⧋፽₋൭῿ࠪ℠偖怣嵝ද啿㗏怕ⳇp⮱ⷣⲎު喍㔀晣綠绁ȉ兽ⱎ䑮㔭嗁㼿斦ဏ✞搝亯綵૰氲㐀◄Ø֞滉㒿樔䒡撰ྐྵ惚Łϓ䤫†㞁ϐ◨偪䆈ᖰ䋰ᡓ町倻ࠢ恢ྺᐾౖԠ㉩ᥠᰑÆ䁰ᒳ䝎ா槉᱖ডᘱᖂὲࡲ͂⑳⪚⇔潧䃘Ƞ/慑灓͔䉁夥儀䇃䕍攱焳ဦ䢠᩟擘䴠㟈ǻ⩢䁣↠磀ゎ侌搸⇀䐣㌦笀⪮⣶Ȩ⣈䇰ℱਹ⤘ᵋݒ抈ᭃ獣⇐栬⃣䨠ᩅ槫ዣ增僄䐮๰䆀)揀㍯溱វ〦ᝁ傘ন䘡檝①戢劺䆉⁎秴⢲✻偀㋆㽄ਜ҇⦶ڃൃ⊵ࡇ綶䗍ৣ械Q㰺䣦᱓⍑Ǡ⏫偍䞠ゃ䯀粵቞ዂ尣䕊ʠ堵ℤ尠䐩䔨玹㧪䂲䥇Ꮭ䗱屮◠ܱ皘掠(猱狣䥗䳃彜⶧ష┱嫙ᨢ⶟猥㈠Ⳳ䛹ڦதᅰ囜ᗑ≋᭐Ȫ瑽戀墪㹲秇䊩唥①Sㆋ♲⡵P允倡ᐈ㋠⑅䅺Ң⥦悰㞉䬌噍䐠奀ዣଢ଼秨屏᚟䧁簊à啸֡઀ሶ碱ᅺਣၡ⹖㡿≼Βᚲ䢇᥆㴢喂勎ዏ୵ൻ哫⨠㣀Ө\"砽㕷啯㉐䖄᪁癴癹瑚嶒⻏ǽ⣱㵹厰淒晪〔᩸嫙䊙㚢ŇଢᥧѠ㟁悝ਵ੪ᗣ乊ᣒ⨡♶嵞傢簮婁ॕࡾ㔡囥᫆歑∴㬩ដ瞅櫂⁕త㕎䅺䓅⫲嗷暕囅⠣竝⤠盹渄戋䏭䓄᧴⴯嚏᱋嬒懪㧲¶圊堸ᯉ᯶Ϛ瓖翋盠櫽佳巁噪ᇊ䨧㺰怤䌰݋ᚩϔᅹ⒌奨瀢⁯⪰祪Ē攃٨扄䅳â嶻㉐偈㗖䆞㝪偎᜙ⱅ㍼狰嬪ᣛ媵㤶册燢稾䨼⯥᱘䏪哺懊ᕏ⩖猬䇲䍊㌄ᶲ㙱敼嗔㳃ᑝ䠮㍫疪䐻曟䡍㡒ⴤ壋䒂氛㛗᭹ʜ完᪼䷣⫴㵕塚䯀ᓺ凵坦盈堉漙毽㽺㨋嬊᪊㫯⥰⽥ᕾ璈治⏔䓱緰঴槝䙠歗彮㞑俪䫠⽎硚օ岊䒎⠔櫵㖁ഩ掎憬ⷳ⥑浒䀇㷐ᘴ硌⋡瘉礉擭ᵽ఺⫆䓇ಾ檇⵬೰㚾潢稽ṫ櫸㏻報柜᫬翲㖍矾䒤㼇湌㟱綺㐚翀ۃᴇ໙嶡᨟ᒄ堵捣ㆈ㈼岀఺䁄佡漽䇏ᠳ竳涊佫⢐❭⤵⴪ᙖ繍ⷅ⿣硂௻㕻䎌䜊沣⎕ྦ㊎㋭悃乹嫾䋧滿䬼琬崘౭箻爅塣⅐଻嶚ބ㫂抖༐佶桚໳㙳㳒n其䖋比矴ྈ矉橞᧲ὅᠩ෷㥧᚞᪌祗洚㘕埿ෘµ䗙玏ḇ◇峛㙌䦜代槸㛯ଧ䲑ݑ㐮熄໤籮ை盅甲᦬彧䗱䗫塴֘竅瞔㇤䶃慿☒ࣛ粘✩㣶࿑ᢿ㧯嬇甹坺媟梬廜ϴ硗㔙⨝↌㴁㗪桍䨄᣻ϛ䎸㿖崛ழ悭僻ᾁ幟ᇂ㷅ྒྷ⎮ᝧⳝ䮾搛ᤏᗑ䚏痐ᱠ峷筫㣮⮝濹繎懲Ⱪ䩾䧟᰷㴜ឪ㝎अ㫸夿攅⼵䫙㩨忏Ო⯺瘿哘侃⫬፲㗹檌去㺓᪗⟮翦俥他狕؈乷甞抾㴷Ꮏ柅皗㐈ᜋ◝䝩㳚㩿旬奔㢟៲缶ญཪ畾ா侃曙嗫塇⯰殗傏ⳕ坿⪰㫹巊睺寯夿㮐嶮ᓦ校ୠ5᪍㎂彇㰝孝Ď徕壢䯼䒃睔⨛䤌Ȃ㭀禷䑝⚈缪ᡧ儢瞋⌶⥝䦭⾄伯壇囼㾋✾ᮯ䀼漌༸㦩僜挊彶㤀▣琏ݼ壷䤽ଉ嶅㣫墔紊潛碗䬌希刲㭹応⧀玊Р㚢搋ù⥓䀥旌悮㢫嬣宆୾㧋䎢ఄ䎒积免∴ㄝ⬏劔喀㼹㮅䫜簰圴㪋䑣篅ビ秗䭽∅ᄋ氋姍܎缳㪕䠜ᜃ殟砭䕢༃㤸և嵢㨋ୂ݀⡭⠾ଳ؁匣ޮ䄈㩨㼣戅⍨笰㩝␷ྒם侵奤僈䟇䷬⁯✷㢈⨽䄎ャݿ壣䴱弤姶䔝㘈ᄓ禉匝与⮑݋弜㬎㎎碵ᒽ爱❨䗇䍝田惘ԙ䪝ᴶロ秣圬ؼ彩᭸㩌氃Ἥ䞔⸽封᝝祫廢䌸烻⭷䗣⌵⭆穸㷂༸澑䚗忢〈ࣗ笻吝✍嶓㩻倭唰墨᪱堢᮪°òሢὅ禘࣡䆼ि¹筄❂椲䤝ք㌲䜻䃺射㩣Դℛ壧䲢⾁⤄祳奣㔻筅䗈⣕व悽خ䶣⷏壨㬇䑭ᬳ䬵ᨔ㗣䈴ᤇ䗒⯢ሻ炢⑀䙢㸃᣻ᡈ⢜ᲊӺ♂㇂⮋獮ߏ夃ᴇ儎㥖喳߃弣䗊㜳就クߐ㶲榉㤂䇎䆔㜻惾╺㾳༾焐㫜⑔礻坯䕕䗍㼾綟䚾倲ᄲԏ売㻽ᑋࢤ⑔⊜䰸᝔▊ㄴᢳ䤃宄⹓☷䒧碚✌䔲⓲䙑岳ᐵ⣊⓴ㆂ䪵ഘ઒㣲洲従☼⟔᪻僻䝘㕭ຸ澇⒬⑲挾瓩䙪㪂爳ᓙ䔦㒝琿⓷㭓䭢䲿侚散䞃㪼⼣⒄◃岳Ხ䠏䇲฼㽛䚿圜ʰ嵁☌㷓༾磟ݟ䯲䄳瓏砢ⱂ䂽㞙✦㱵悼匰ӈ⋰'喤柃曢᧫๤璄၅٘侬滹ヿ礸བ㊇杅⪽䡀兄僻᦯㍈庆壪䆥䡴崦㏩ब䥤涅㥄燚伷ට噛ֺ䢌緅毿㥍䰴槇Ջ㤧䲢䅦摏庝䰿㳦潎充䲀椄歕ᤵ䫸儻❗㦘⮼䄷㣗ㄢⲧଆ杰绒療托ⓕ榣ৼ攵畚䖏ෂ廙㹛楏儨砚罼ᆟ瀼怤扊墌⥸妅቏稈䰢濘卓ᇀ⸢湥䕃ᦴ㗛ⰷ棾ԩ烀戴୘㹥䶂撇壜֕䦄漆权䧺ࢼ伦穀⇭䣟ʷ㟹▎䢒垄捧夬⽇ጷ瓉禈⹴攙䝝⦤Ⲽ盥៩㧵䱔嘷Ә嘚䬲旆據爋䲌嗧拞▅㉏㑶燯ľ乜氙ෳ▟ന亵⽙䗃矜棺ⅉ祀 ⥘櫿ገ࿪斉㏠嬹ನ⚕䪳ច珔╴஼剡㡍暛䩉ᒥ潉↊䐂ᆥῪ᪓ዕ⮥ຯᙥ檚ᇙ㹫䥩ⶂ噁㉈▛⪲彥㊐࿂䎰勥䕫祩䭔᧥梕嵯ୢ摵繎嵸⩋抉ᝬ啥匌᫙嫉牬䰚ḁ囬碃⯻懕⃐Ѧ䫺毵浍翐᎞呕リᥠᯟ᪅ᣯᦕ䮶冱嗉撚毾姕ⳮ涋䮖巪糨ભ猧᝕罊ঈᩊ庑Ï敤Ⰾ唵䟊㲂䪏懎໩掁፞孑瓍ᎈЙ堭е料毢劉䋉檐⫁幙ᢊ澻㉥图⮩婽Ⰽ፵Ⲏ䭼⬅卥֌穷⮢ᡭ௯疀㍵崱ੀ䊀牆卨⧋㲬洁ᅭ⿭ᶕᮟᨎୋ涺ɶ嶩⚈䅳孓ᱩ皍䟇ᬳ樅ẍ➿歰坩Ꮙຈ寘喕ዌឈᩱ忡前学᫭ᬕ㛏抃䯛᜺廫╯欮厽描Ⅱ㭕尭שᲂ㉁壅先ா⯪夭ጏ᭲᭍幽箭坳殺卽完ẘ博帑滈ᎏ匚屭毮杹ᫀ標懪㒛崶售窊亜㯌峭笊╶橪Ꮥ礒玆㬦囍㴌瞁篁嫱嶩֐篕岍⮌⏅㨽幥柉㕴媷僽擊㞊⯞坉Ḏ㾑䫉吭勊煹㩶偝㎯慭檕劍ဿ䎄崱卵⨊㢕嫱圁੏孲崽勭岏⦉犚凝⊍楩᫻呕ᾈ㺈橣ቲ囆ٙ╊┠檷匩䘊⺂暴攱ᇺ⠺瀶瓜j濲搳ㅀ䙦⺂澀䲪䁠Ֆᔥⴥ榆⿂Ⰴᣞ֊⪂猷⤜᷌◒䢵沩刖⋠䎱壑攖ធல岾吼ㄒୢ㲴Ł欒奶ޛ琁ọм璑篝榅夈㎙笫嫅८䅦汼嚽簈枛泜寭㠼厘㭫喣ᅌ᭨穰㵅ଉᄖ琇啥䀻㵵竀响䙍㞒❒匝泍ⱶ嫪厳⧫⃫櫭妣怌攘篤嶉ⳓ羟ʍ屳⛊徱♈㋅➉⾞᩟潣瞊潳篂ṭ㢭㾃ፃ咡椊Ƃ㏢㑅䢾❬୳噩㷎玌晘㑙紋㽱婟屍ి㾂玒䀈9೬⬪㟙䘊泴捀㘕奬ᴑ㍲㗽啯┛❰㿍ᦊ擯穟娝旮喗⚯浝䷨೼窦㔓塹硵۴劙ᾫ儙琝ᦙ侎メ䭸㉕㾊䶰㫀᭕ᪿ䶀➉哕Ⴟ⑹箌傽ቖ⋴⚏儖ຏ䓧䬲㖽ᨪᴟ䛲㡍ಾណڰ㈭ಾ䋣殇垍៎㳲㭾㯾瞿癷嫙㩫ƍ紏᠞ロ暼碋⛎㟽繻᭷❄安䣏甝朦㱑䲌⋸ڿ毈㲍儚穑㸚ⱻ榜圏ὓ縉ᳲ東ᅫᐊ勽䬹冝䔈㌖暂㯓㝈㾛᝞㰅ㄊ睻⟮ろ爎䜕服”粺㩹ۻ᥋þ䬔剻匣乺約㚺᳋磾櫺圡㺣䅊ᛱડ㧳ࡿ欏⚇啽哹愚㝪㵣呻⾄服㬚ݺヵ♘㱕〤㹱晠ġ≹ݢ枊ㄽེ䝽ᯝ㻓婻笝ᙻ㡩♽ቨ㘲㥱๾剾㘯弋ڻ狸稥㠓偺ჲ㝺圫卸⾙噾㣽᥾⮅➀㵳砹猁㛕㥻㶎勼᭕㚓Ӽ缞କ㛙ᅺ⍣㞠㦛捾捣៦㎋໻窝噝夋ᱻ䳾篙㔻㍎伅ᚃ嵫涨洙㏏㴳⤖㋼⟪႓ೈ⫳癰縛ᱍ䜁癵㲛ᮺ㙴寋啹ㅸ嫹⛅᳽栿ܟ氓㋉㖨囡⮘廋ឮ凿ຘᙻ⫏愄ᛄ墻㺾⛰ܾ㭍ず⋲瞽嫝垊䴆ᜀ珻߻盾ᘧ㻣島䊔欆栃䕸歱筝㰳ౙ笖ྸᮧᗹ暋᠖咳浞滻坐岣緼ྐ᜗㫋楝崌举㼫疔⧫༈囧⠸糩ོ磓᳉睷⋿ぇ勹㔅晈祻忼ট瞱力ᥛἘ园㈷䢼䇺ឍ㌧⻼樖箓㘩᝾∉架㧖⽺姼瞑□ࢺ䬁ʖ㮝ᙺሃ竂焻᷿㧰垟冓狽㼄獂垓℩⛨ຸ系瓨綘⾅㋍ѝሗ昫㯧凙炛睋៙⿾攐垦繇拐孯✠璋䧛䨜ᘴ纗ኻ丝ⳍ㍣拞䈆笸ㅷⷻʎ伧ょ埭༏䝣忷㏋ⶥ买᭛㤏伋⹓㻷⃼瘁ะ嘻廚爟潇㐇᣺秼㙖犉燘ש嘯㭗ভ㇪⬶羛䫘⏻伊㜷䃍殂⹟㲷ᇝ☄珲碗槴佩濒罻䑼ㇲ䫏㙓篛㛺佛〹硝眓嚰窇¿᧺ฺ盓傞㗸ୖ㛷㱞ᑡ༖㨻෼爎㫨筷ၼ污濟岯Ӽ搎⹙疗ƯȒ乌惗㯹曻湩猷㊜ଏ㨲縭ⓙ愎滕类⫾分⼨㝧ۏ㐃㚤箯ྪᘛ㛔嵓៛⯰˸㠍䧊ᨔͽ㮏⒚↰➡磷榜ߘử甅㚎䐒忷㥩旞䗤皯㷏Ͻ㯾忽炏ٟ簐柎睽寛סὍ焿掸⠂ޫ缏ⷘ甐俱綣ᬍ櫭㘠端᡼⧧ᾢ筿原埪ᙽ嚙勘௶侩稹ᆘ氎皳琯咩ϸ⛡睏࢘Ⰼ➓盫喟䐚彶狟䇙⏸侕爇彜埸嚭箷僜⭥幊㖏Ὁ寱㿛徏磟燳忉猏ᓛ渏丷稀撗㍜僒࿷漱緋灥䃎溘潠箨㺎梉捓ምሗ拪঑吣喯䒶昘܋㬽䫇榁旟฽猗姮綎崁犕俎劚ᐆ㾩㻈算杯㣕畴䭶罈˧煗䥮䨙⊎⧖㛭磵揧㵬堕凩厇㴛砟䷾㓘樈柕ყ㦠ᐏြ编䷳伸ɀ爇媞瑺栍淋滏穏椎㲝瀗௥㌹浳瓿䙾㗋綉俄Ἐ㫎溽ȝ稒௪䃶粈珀⠡倘⨇㫓ĳ㢐ស⠭㢑灃䜴ɻ瞟䘖䘦⨃翖湿殳晍ⱕ⛳绠㽌帄୛寡⠧ญ炣繊㡬樿ሣ我 孯局敉ᮦⳡ⩣⥜䛣ጨ拲᢭┭⢸捉ක⎉ᄤ㤹٨㇃⑳ト櫂Фᩐ䂤桽࢔㗡̻ࣤ橪奇ⅆ᪌䨈㦬筀Ტ桃䢛ձỦ箱᲋㤢憯ቄ䈃௨堩᧧ 㵷炷勮⦚䰾俖纶܏氻ⶢ五滧₮琬ਏ䯞㌙п垤婾߃⛠縜縪㿷䃠䐘ණ䷡梥歩澮圂޷楀䛌焨䧶孳峑睝䜾⺚吷ṓ筝恕⹣喕௧䭣Њ珸⫪Τ嬄㡷ơ學ᄇ㤣ࠔ偍罒Ɽ瓚䪮㮦栱⿃憰䘅怿ృ䜯硒ᜲ⎯眃封眚ḏ僀乬㥲ᄏ㵝ㄨ旾ᄏ㴜瘿岞穤月摷ǡ稓槀祼ሓ摟➎ᣴヸ『樤ᛆ忖氤ܑ⎇ᜤ皖柩⽕洌࡚䇡剤׎⒖湣楤ᩝ⣃⋖Ǳ玖˲஘㇞栙砺䑯朋㪤᠐啝ᚮ秾焗㰹灦䐡ȸ娈䡽ᇃ竜ᬠ痍ྒ摖ބ͹ಣཡ⾧㘼啒㼋碸፫ᦢ瓓♯༢䕨ଋ嘾扤ఈ炕慾䖢暯ᦃ㱔䍅Ͳഴ䞞晥斌ⱹ儺梤ဠ炣缬剐ट⎡ਲ਼忞てࠆಁ幉٦ᬨ璂࠯⧮ᢼ䈳౴⿺ᇻ㲌◆慇笀ᑱ㸢ᰔ晐焂ʗ矬☾綸笀䱰ↄ䓼ဨ浝涨㱓愐找ฐ㹾䛥ᜊ㑻ᆨ秗洀䞜㺭屛夊⎛ิ忑惦─㖤婩ݜᓀ揃疮⧦⢤∸㉤⚑ᑥ㘳⁾ǋᦂᇘ乂宮᱇㤝緮ஔ☩书塅沉焲֭歨焃㖭้䤗䈢࡜㥑่縳㒇ㄾ稒ᘟ⢽ʮ䡔縱⌭㓜⢩毥䜿冨䞂澘樢窓筦ि岆剼㶱ᓥ悼ゞ憨⛫沤幂娑❧ὃ⏰䴘㷱䶙Ľ䊝Ɣ⟘᝻㴽ⰪŘ䓙኏㋭䲩曤Ἶ呧繸⚍欘䨃ⅴ噆擀抹焬⹡孤ᐹ䤼⚡ᛀ檽恫߲ӳጳ༬䊩൦瘲侴䦤ֆმຂἷ扑⼻̼癃岩商倏摰⫔⟞ኴ䙜Ѫ埽䔆ᶽங䧞ᕆケ㊓煼䞊Ⱏᾃ楯兆ჟ粥࠼⅁ᝄ³Ⲝ並✆ᕟ㞲ᨩ煐⼷᷾焻i⡫㼀屸眚Ծ፭ࡳ榫Շ⣂Ό煀⃱㣅ि゗⥍䖫沘榝ᕮ楊壖ሽঊ㩉䳻夂撟䦧䕊樈娂⾯э磼Ᏼ䢂␱嫄缾Ҙǎ➪ᄸ䞳努祓ფˇఒ⾩䍋䞂᩽⺋䒆Ḵ會卮湖㓢⌫ࡺ↞⮦纷䊊⧎ٹᦴ䘃Ѯ㕙瓶变ൂ㾉㹆຺沑楐斤ᷨ梣㲫ⵗ烳䔸䢒♡倥┊扲ᦷ㮍ᒙ⯲傕䙌垘搜䶼㴡䄊ڻ箯樆䛁撀稼፭ַ⢱瘕ࡲヱ㎤ኰ㩰⥅⒉ᠸ痃൑忾检嶉伴峾ᝤ㸸䩱⦍䜃Ḉ姳癭䭟㝵劎䲒㠑ᵄ‸穵燙╦ᗤ侳夬絑㓽̢䩪░㓥㔾岀ᥨ✣ኤ桒搯̈́棛㋁伆ⳑᶙ疽㾶⦚❃ᆌ䎃棪㙓೩㍕䳚⼹㋄∷瑧焢䓵ᓤ沣ᓯ繓㒺㉱䨯庹ᣧ庴暔煌撝擈䓹绷㍕栿౤䭴⧡瑧线晶ታ☊ፔ䣒獩筙杨㋑乺すΆ沲㪅㜒晈ᗔ溒縱⭟ᓷ〉乼⻾碇㖿䚙⥿䔳ᎈ䳒ᜳ啅䓌珉䣝䛞ว制ɧ⤰✑᠌石䍨ݏ甘።㚲㳡䗺ಲ㢂䦂栎ᅌ揓扪啉Ც戧俢ㄹ泇䎸ྸ秛⑥洼忓差㻧ഘ猇䱮㳑ا徵㩥⦦枳ᔄ暓䰬㕀匼牃䴒⸱甤䬉檜绶篻䩼椙ԯ㘸僞൪ຈ⡦䚰䒊楊ӌₔᗲཨ㉔㑐㈥ඦ຾ࡄᡩ㨽兖䜓ገ棒㋨⴬‭䋱䎌㆔ʁ䬹☽焰䖞ᅶ⌃⋢杄㣥ㄇ䥝̑䫙䗦殺ⱹ禲⑁ᜌ䲲ứ录ӅᏥ䦮⨙塄徾㪟㥺撻ዠ䋒寮⡜⤔䏧䷝劙疇➹⊌禀毯ᰈ尓晍ᣌ䴆፣ࢊ㭙欷¿ᛇਐ䠏ᰄ戓ხὒⴚ珯䳣劉ࣄ㐋具夥䘎ᅠ搒䕨婂ˍᎩ䣺㎙⩘羼噿禤磟撕ဪẬࡅ᳋ን䧢⳥倴䦶乯䔹昞ᢢ䁫祊䩕ೝ獐⡞⯉䢵灵Ӂᘼ擷ᗬ妼㳨扔ᓭం⨦◙ႅ家ڊ╥䘸冲䫳ᩪ⽎⳰狌⺤╡ቆ喲㊂旮ᕞᦲ羔ӫ橻ጅ狄ಉ⊹暷ࢇ䦝ĥᒕ⾼䔃紒桁⤈ᐖ⽅䲉ងƹᦛ姳᚛᭒矓獈䍇̟㉦⸎ⵉ௄笱繩્ᒛ枒糼㭈捐˸牠ⲥ⫅眵㉺妞娀埇ᦒ䖪䡊䷻紖䬓佡㷉⺷䉳榐ᗌ断⽘犪䍮䓔㊦牆⠶㧙ↆ宱毈娑⑟្墳䙎楗Ⳋዶⴞⱙ䖆䞸⥱䦛␠嗼牊ᕈ敌˥禮⫔⁵ⱴ垻ネ榣䠘厒屔烋巤䫗升੎㛹䢶平斐⧜晫擪厒्払ಸ北矱⮵⑵౺煰㥪咧ᑊ䛫ナ዗紑Ⱏ䯜ㇵ඄兹⥢㨒呏Ꮧ♋-ፘÃ㌎䨼Ⱉᐷ㕺润կ㮔嶢既哊໨ⓡ䮬畱㨹䂘㹱Ֆ凬啺孄䷋牯㋝峠⮝䪵⧵⦆憾㦐㧢ԯᜄ䤓⡉彖磂㶡⭉ⶎᥴ䱴㦈㖪囘市咊灎ᭂ࣭⩅㌕㦚޷㢲䶖䅧⥤卺䱪ᩈ彋⋋狂伕㜙๷暵ⶇ㘔喢圬涊࣮䋜㫆浇⼡巕኷寅浠䄭呆捤䈋݉㫕⬈毵⫆⹕欵欼ॺ؃䓮幪檋珋瓌㔡厉ⴆ┙偷呷晥唭别ᒉビ旋䳅⽀⭎ໝ░㹵箹㾰㔾ܾ弚曫㙋敁拕㏲⮙⹙呷ʹ㬯ᅇឦ局䫊᏷䃊狴㑯ⴣ伭䮆䉶╭失ᙲ岊搃潋᫓ࢵ毞⻱㠅Ⓑ繲䦂൛坁埚吪ᒮ拃۹⩌⻌㤥࿵ᖾ㵴㦞坶债例歨˴᫨䍽⻃㉕嘅啿⩻痢啉婊緫㫈㍐峙紇⾎嵕͘搌ኖ㗣ᔗᄦ秋粊ᛊ㋶⪆⾣‵ㅖ㮻嶂痫ᓱ多粢ઈዄ⫶歫⨕㣅ేࣸർ䶝咘夢垫糎㻄㪸橕⧣㜅㏶ⶉ㍡㨚哹匒匜潊⻒گ᭍⬓㘭㙵∅嵧㤷ڴ奆禪俌ị۳淒潁妭䤄ᅹᖀⴺ㛾媔穊ⶍ׆✁殜⺒⓭ྲྀ㫳庁⻳坻ሔ䜺槌ǈ㬬͋侙ᐭ⛕獻掘攵㝡勪畺㺍嗂嬟ᨺ櫝㎍剗ዺ㦀嗸㚹宦䳺㞭⧃媩᪋⥃㌭㜷䁶䮋⸕ᖨᬢ磺ࡎ峃嚩櫖⦚㽍䞵攼晷楼㞹ᙶ箺煌秇猏ᬞ⸓㑭㴛䓸歰⸛吹塚緳憈巬曈媖䦫⃉✴䵼⩨渗喃嘖䙋㾊㓏સ⯆檔▭⓶ᦴ⮎⇫㞪䁢伬┨ࣼ儒୊உ᫁䍘ⴧ⢝ՠሬᣃ⍨シ㑄w旸⦹េ⸷稿冹↜᛫塂妬㭄䱚掉䉄⮸㔄椶咈㵔䘒ᗌᣂ櫂⺋≁䫸䯌矻Ⳋ㡕໰䎊ᴡ㝝哒晛坭哂眙ᰉ樧⯍涴➸⎗ᗼ㛝墶皻ដ凇箚欬榝㣭ฆǿ䯏嵀甞彖䇋ஏ今໚狍湽⸽䫔ᇰ㭲ᴮ瘙唎槺糰揊⛷牲毉㝅㤔᤼ޔⴰᠱ寒翋熌槇ደ築椗⸍眔⹷⍽ᶬ㙪᭾煊䨋ӝ䚪⪶渊㽁猄ٲͰ斀㛙啛㛻捪䇟湻㫘埗₱䌗഼瞚᷎疷呚庻枩巊㚿㰎漋㿽䜗哼潠淅⒦嘾䑋Ḍ緋潟୆渾㉍ӵ媷啳昒䝂ቶ楚ㄋ燛ờ宫⧱⻝㴷澶䦀㷰眥奮䣺䷋ᭇᓗ竱䨋⵭㻖⿿往洿㓴孆澊ⶌ㿂㛸箎洕₝㪆䇻絨縟嗹廮狂㓏ⷆ㼓孳೴⃕垄Ӷ嶉ᔙ矏劮望䘉⓷终߽櫠歭プ㷿ཀྵ綞瑗墪䘛┎ߛƲ減⹮⑝瑕䛻❸痵瞏ᣮ䡫䴎姙猏窳൏㺝ㆶ៻宒絠ഩ刡牫㮩᷎ᚾ۽榡⏝礬岻䞀⼘瑀㾂熳戹ₒ↤寄ᤰ❭㤭㱐㶎П㑑勁琢ਈ瓎㜁稶洿‭爕䮷⃁乮㗧条䒳斈懊嬍構㶣猭௹ㄗඹ᚝匡竪「ә✘⫯殐旽启ㇳᄍ緖ธ㤾空羏凇ក䚢ⳁ尕⮄≒佴⎖㟇囂座ೌᢄփܱ渳㤽沮㡛䤄϶ำឞ嶧〾⑞Ǽ少睈矍䪬㱒澕৶⚀㖞檒㘾矔㬛向⯧ⷅ∭❲ℒ㷌瓮ᥡ禓䂉備曹筍洺↝侶᮸Ě⏋的㬴換ጺ佊懽稪᧘⫝ȭ㕼壣㻋ཀ㻑傛Ḹ࢛懺䠘ᶏⅣ⤔㋺綞ͧ眨㛁䝧Ⲏ⛏竻ᮗ凰枝Ưⷴ殧搖⨽喱娲ي㟟爆媖᭠炙⊯᭿൸Ꭿ祀㔖眚唺反弁媡᧠硱⠕兜⤉揁ฯ姱嬻ᄿႅ䌸䟃獻㫙ޭቚ岑ᎉ笇冱祇弸濙⒲㬒Ḁ栍㪮慐夀्坘㑲煚䒈沗㇔⩐᥹⺃窭硘儎ᗪಢ㲞晇਋ઇ৒ܑᡒ促峴瘲礃Ϳ៣塆棧☹ূ㇭⛭Ỵ暃ヴ浟唃᎐า嚑䪺沼廄弞尉἟䢍㩯⩚ᮒ፭༗就栋洽㪛শ㫔Ộ穳琦〰䤖ǅ㚇励䷚⌻柌ㆢ穘Ἤ戣ക⍐ᵷᎢท厂䢦淌㷅ᨎ߁᳸燆ક浞䴔֫擳儉処䈺㇟姐䙎ᬈ欃ᚇ㵚㹱፹瑖㩩昕䶸办欐߉Წ怳⳯㭟ㄜ琝璪㇚䘊区㡊⇸⟧Ὸ拳櫅Ὓ䳲䎓伖㡹棭樽ዝ榩❝἖䋓ᔪ㧴↟ڪ⌓哲㽚呈璭⺱㬚₁㱽喲彍ᝬ㺒疈惎䋨̩⯈ㄓ॰彷㲁䶖䑽垘䗞ላ哐掭܎㣹プ൶഑峽䞯䤆玟緻䳊㨑嫆盋㋃柆ᥜ竳㵮ᅞ㴏㎍ྞ㩁殦欸犜槩曨毣ʭ⻬䛳⍠⏭ී擩䥧暋旈㼑⟚Ჴ毳‗ཙ崝㍄仑㙩嬧檽㚊䦩ܔ寉➳㭄筐ⴉ⍋ඨ㹅姺⾉䊀◧枆 洅ڷ浓澃合䳷喙秦᩻纋■ᚔ爢梖⨗湘䤎䍻㠈㬑匛䌹溂惝杬嬬糫眮ⳙ瞀ፖ⸩㫱綷悼㦒঩ᙧẜ湵牔ᕻ焌ጪ〒㞡䭪䉸ᖝ绋ᬪ歌涓嵌磟匌ᵌ⴦㓹䢇挼劁檫ᙚ嫒甓䊯嵴ᔁΡⵆㄩ筇乻⚛ᨗៃᴒ燆缮櫘࣫⍮亾墹窶溽ᚋ缒服Ⴟ⹃樭敓ଁ᎑⸬㪱剶䙽溏営柲尺獋懏㋔䔖㌦䵕ᬞ䭇࠹䶈㧧浙὇㮃㹌ᅕ猎匧຅崞䪶瞉㪉㨀圖墧⤙痯䃹欓஦ⴕ㫉䦶ᱼ狐私噛Ḃ戕幮泙嫠⮫丳彾墷䕻䶟疢㜁ᬏⳋ濔㳖܊ᐕⷹ㛅介ー梟㖲牂塓单樗敛ଏ向〚㜑婦㝹▎瘝杘婣Ⓥ柍廳䬎締候㫁䠲ξ⚖稀䍼嫸竅₍槗徃␏仦呭狖忎ᚃ↶坙岧㷋岏ᇓ孵歖⩖㺭橷᣾滋㻪㚉᤺杓㟍捘壢㍳ⶴ㑵泷⦺厗ᗥ垔滬疋㘄՜曱孁ಳ㱡筗替䎗匎㞵௘甋᫯巘ᜅ毽Ⳑ㛞婶;掉瘋㙝夫㪻矎ᓵ۪宕瓾㠑楶剿ᖆ◪坜ⳏ∝㗍ᓖᑯ宿⾍㛭滶ᳺ➓䛋㠚ᣚ楳汥凖拦ᯇփ㗥乖䏹㶓淓柫墫⧣⿌屑ᕥ᭡湩フ恗磽斂᷃᯷亮楻夏⇚ᓩ㎝漷ᘔ䷦焼㧋᫓型ẘ桻H͓佸篦ⵛ㥝䯖尻經ᷙ㝾塾篻䍭㯗監䰄渧㱙禳瞻㦛㶦䛯᧊牛㫌ǳ༐䭗㣣㯽抖៸⎐㶿⠈῭⨛ᆏ⻚缍毄溠㕝瓖滺斗縙盦屟⊋ڕ⯚⛭㭺䱠种备偞禞帚㚶岆晝䐎梖䶷殽ᒥ㫙昖⧿᝕㜚ᘵẖ㡻䓏淜䬕礲瀇゙甖䗽侒䏲瞒屾攃᳗㯘⬈ߟⳍ槝娇୻䦚䷘ဗ媮焧␏႗⿊އ激碊䄖ҿ徉䗻㚓廬㖣砍澺⇺Ḅừ㝆疶ૹ揂稃砈㻜炓疍䦉Ƕ容䵰窃敛੿暆᷏晰㵞泻倗篖ᾁ毑ຐ淒Kᕆ珜ؑࡊറ䁽樴⛅᫐嶔១㙎瘶ጌ…ἴᝐୢ称丶ボ垉֕ᾨ疂ᣣ䉌ᆓ⑋ಌ㕂橥֦⣞⌋䙀Ϙ来疇≨儙ᇎ坱差氃枏櫱০獅泠絣筺䡜㖛疠研㱏則ᘽㅼㇵ⬢ⶸ紾䈗ᙛ焃ৰ亢孡絇ఽ൵䇺杹沯㦜箮秾ⴒ嫷㙗嶹擥¾勸⛱篩᳸烣硯㗾ㄔ㨃仸㶜籛碽寘䨐᝛Ḩ眭揯ᓊ徂䑈埳妹濧䕭㝐姧杫Ჟ㋓䑏䗻依⏠亡㻙憓ᐍ䊖圉᜺浢簇৯䷼篏ⷺᬮ᱖櫧摿䉙匐䞸ᵘ琝峮⣾⪐䐑㞨㭐惛攽⅛䗺ෑᲈ瀣䟷䯹椕䦿坶㻦⦷໤憐朎宜俠绕犷熾㊅⮬䎺墙懧䲾緅ҩ歊ᑻ壥䷖ػ宗此䨴㬙拣ٿゟ燿箻Ḅ惵歗㩛⾌Џ看嫾筻੾Ɠ囻珓䶒絫燖䖽复ᐐ㫱㭭ㄻ㨗ߟ䘈垫ῑ㱫矮忸ᤏ珙⺗峅潋Ⓖ皚式啡怆礫滎㔽厃䏚瀕庭歍勿綔櫡⸆廇兡梮焽玚ᖬ眞㪱漧᤿ᶝ㕤埁䵪癣濯㋞፞ⶨ潔㲐狛ᎏ⯞׳ޗ䴼糫盏ᒉ䚌玸า㰒癗㻮榗㧽䜽崔㾩䏓杽㴃ᯱ盓㢾毧倏喖丙៰භ㣋䖗፻䞌⫒㜣㿹擑䎾㖗㶆瞁滠缫经淽᭓帅⾠㱭㠓呼⶝ࣶ➞槇㮋䌶橪开旬漩㻭缗ቾ垚凷垱嶛㹕摗婞䈕⯝伿㸡 琬濾昜䯛层翛䤿₹ᬅఓ砀縈稇⒏厑䏭睸㷾睶溏ᒟ嬝㐖ຨ私禯縼䶞⸌ⴾ崽ᵧ瘚ᕹ碕䰛筯᯽搓ᚌ৿༝杩岑畉戾注䤀ⶼ༝ᨽ梃夽䗟ᇸ砝ⵈ祛砮擛⤃㏷澨穕畫ⵝ㾘懤㏵忶緩矎煘云寿ᙔ绹痗卿宛吇㠇崆匓䦿࿸憩䇠枏㴑灯睽焙瘟柃⽙煇殿䊼缚㖪ἄ磵曗᪌ƒ滺侬㼥璫桾沟夒៼ⷛ㣂ᱧ榿⌝搚ဓẁ礴䞯⻙朕៏Ḽ硃籗㋜䮝昈⽒㺺㻹捏䖙㌂廖⽻嬣焷Ͽⲑᾢ㟐㿑睷戽˘༁䇓ẽ㦣ㇻ滜焔ᐁ⽯幙癇耖⺜䈗ៃ瀒篱硯滵✔Љ杀洊画偾㇜䨋㗒Ợ笧⬥ネ潁䗨ఙἰ叮兮紉ᔚנ棚㡦ેڤ檑樊攂Ὣ嘡❣升↎㉖亶③糤撝疪ㆡୱႺೠश癗毄㏙䋈宱⊨㊲䃒Ⅲ䛥Ṱ幃ᯈ㤜唚⎊並⋧燄Ჟ◷⽊Ὅᲁ㷢嘷焟ᢴ䔭䢤⡀࿇斡䑳ᢄ䘓ѱ㹯壯慁冁⊷↱暋滷ተ枵ݙ焚䉦ྔ᱙⾊傦䉼恹ⅎƶ旰ଫ䰤䀠qᵠEɠˠ␦5倵ᇀٮ⺀ᠥ㶮ᩦ⧹⏴ᢢ絣ࠩ紡パ烶ఛ勲伻掉枥⹎簡淯捭৸煿⾳㴙筻洎䎟ᴅা໎㤛暷宼⳰伉矺ⲍ熛矬ᬙ㣋〃熕籼὿䃶ป℩怉޻祲㻁圛封濻榽綗緿絢㸑ၗ役∛磪䈟㨭䩰缎繪⍏祿டḖḿ彽耍淿䞚刁矐湿㷾琯猼႔࣫㠎䀇珇濾ન挂栠ĩ仃Ⰱ䗒縮⩃᭿⬞⬣⿥▕缻砤⎟嘀尅忋㻯翗燿伟㌭瀏䀝綝磱䘿憠ᡟᤞ㽠戙䲷瘅῰㟌潊⹙紃㢩㕶曋妟㥪嘜ㅚ怭⨈⏣䯘᭡☨̯㨇燺抛䉏ᨎᵍᮛ珂怆❦翅㽪ゕ倭筨䉗杢؟⑬✝᜚䀐㪭翣徫彟繩偝禛燔Џ䁈〡䄝…䠐㤩D઩漡弋粇秞牾斗傠䠮ῼᐘ㤲ᤈ篥➽䍝瘷᱌㤏狋柟䢠抎䐜洈ᬐ娠/䒇䲮┡埕㠚栨䀌ک羳Ä像紘Ꮯ盗檀㎠叞渢漚砩砏恊@䃡繗䁤֠༰ᛏ˰㈐ᵡ㎡墥Эᐦၫ#墶˂޷痣΀⽿᱈稣呃氖〱䔵皬)想䇐揄భ⏑֠尞朜渤㰭耍灃稿Þ縢ȧ笨ि房䈠塡焴㬛紡䐷ࡁ႓䝺⛸ʝ㰙搕激⥠䖎ढ⢊㘐Ά忠ឨཉ䈊㷾礅畃枷䃠櫾嫝␧఑㘋ᔪ悀㕴䇵粪ٟ炀ᖰ⧠楡ᜣ攥⸗㠾濳恷㼿ĠЊԠဗ氰Ⱡ礞␙愦撤怦″傔傘䆲ͽʌࣉⷐ㼟⻡笣笧—ᰳ䡐᪾ℋ傥͡Ѵ先ᔍᖠ䠞㎢䀙㰯耇灀ႃ⃱ǭ΃Ŝஈវ฀污ྣ崥֑䀳၎㮼䃍ດᲷ㦢矅暷幯㨡⭬䗘⎒根俲珎䂣湀嶶竄癸᡿倏ི͜捲䰯​㻿宥Ä䇷粤戜ீ᭿䠰採ཡ並ࠥ㠺㡃䂙惊䇨䌊࠘࢈ថ⧀砡䱣ⲫḬ䐻䑋偷悾㤃ψԋ痐ဨぶΡܝ暤㉇Ȱ⡂⢔Ⴥ硧̅Ҽငᥰ⤰嗡ᑣ檥ࠗ就䑒n嶖䈚䐑غୣ檗吻ㅾ娜储ᘨ「ᡖ⟕Ⴢ幉籪稙烿捐⋏᳡䯜冦ᐩ䈁罤䁱㽞泉州Ҫીᙈ⚠婡⡣¦㈮ȳᑉ梔⇎䊵ߚৈᰀ㕰橁ൣ梥㔫稲\"ႋ愈䆘䍞ִ刘ᰭᱰ嶡ୢ劥⴫ᘸᖶ桭梁懕巋߲䆔ᣈ㄰旡䛣圥唭尽瑓⢈⃌⇹䀣Ԗࡔᙐ㞵എ䳝创㌗☾⑞ᯅႴƑ䈢ㅤ疁楐㘷㓡篣㌧ᮓ栰䃦垷Ⴣ繆Ϊx൏桸㫠䦁ᶣ掤㉄娼恖ࡹ⃖ŲýՎਅӸ〠傡团Ωḩ樹汅灴₰ď̛݁怼ᡋ࢐痁⢑䁤䄭਽嬲㢄ტሀᖇߪࢢὸ⨨浡塃Ĥ䀨Ⅎ桋㡡值⇛䊣ࠎຕⒸ㙠䲞╽௛伫匉㱉῟睺⇔㳳秠໠ᔘ∻㳡ᙜ徙弩昽摈㘢畤䇊ɲࠞဘᠤ⼨椁၂朙䂨耉≑㡯ą憾䋷Ԥࣼᢤ㓩⻁滢桦笨ሼᲫѦ∼ሊ⎐搁ૌᤄ⢬ㄱ筣䃰愮椼㡜҄ࢣᇰ≷Ӗོᛸ㎐刱淢ⱥⲫ渰哰寑Ⴡ帱䉅ࢤ烄ῤ⃏ᘁᘜদ䏒㸂嫳㿖䄍縻ⱿШ瘅摃嗋ࢮ幢䏐Ⓚ怉䉗硶惵ᄾ≧Ѷິ᪏奮᱁殝㏁粮吰ੈ摼ऀ儬⏕޹๢ៈ㖨䘱睤癤Ⱅᨺⱔ䒂ᒇᇕ⊍ࠄ઼ᮤ㏞㤱Ꭳⵥ⢯礳≆灷⢳ᅁ⋬䟾᠔ᄴ㴨䶱槼䗲㢩ሽ扝篔䣥䅑䏦箑㍽惇䍓ᵁ⤝䗘㐓暄揪⒓卬憍岞竮噋⹠㏚ࣱᕂ捤¨䴴唪㒌傺慫∷֐ໂጤ㶈崱ὣ润娪瘺䉟㒁僟兆䌏筭ࣲὴⲐ偑楡湧✩厈婜Ѥ᢫䇋⏁䛎ࣺὤ∀挱ッ䱤㨮夼౒㾬⣓弝Δ䰅ຳ抉兟Ӿ⅃楧吩丅䁑䢓棪廌䊙㭎㐅汴⤙^⪜䔩ȓƎ᝾侵⅒仄⤀嫣瞇歳善㉘榔栚㑤棧柽ྠ徖乬ᗬ↋༉晏均֬纼匚痶ഇ៭䥑嵅㻆瑵砪ఆ枝剖⩑拢å咩挲ِ䱧罖缚⏺䗍ཆᬬ㓨畑䅂㆛␪䰲晎棂潒渼戣歽๯樻䌠䏱٢ಛ朑㴺㱍瑲⤃溦˞䞈ㅏ欌⫈濡᫃磥Წ椸㡔ѯ䣿㇤掵Қຌᘈ㎈佱冣兦༮倂㩄碌㼥ǹ抎筈ൠᾗ䞸币ៜ烙伐䤷䁕璇漫兹䋭㧩जᩴ⃮ᛑૃ䍥஬า⹞㑱ಏㆵ掽אଟ拔⁘契⃃෥⦭电晜ᱱშ煹㳖㢭爸ျ䒀䪡换⇺㞑ᤌ䱌ᢋ潮⻯䊃䝵瑊ᜧ嶏ẁ⹜ᬧឮ愺幕摰䰭燾⋗䒟燾‌╰洱㑢䷥澨Ḵ㩍屼⣲Å帇篝෹擟啈娡ȃ䧧᦯稈籕ᢛ礜ƌ䍘࣍盬ᒀℋᗎ㹣徦ம⤶䙌梐ԍ壀ኺ䔉ࣈᯜ㨤䱑堲䟤㬬⌸ై㑲䤛燻〼䖛ཎጄ✸幑㘂杨綫サŎ屬Ԙᇼ፺ޥெᔴ㣯ґ᠃抚⾨缽㹜䟆Ӑ爑䊳䟽ཞᴜ㪓๊㟜䑇䞭栍湉゙Ӝ煰┟䐶ுἌ㴸榑瘃≆᪪灌橔灻⢮ॡ拘✚ࡦኤ⾤䇱忂G沪²ᅋಖℑ৓≨䔶ཥⵂ㯤笩㤳᱄ᑨҴ扇㢄⣖ᅍ挰⟲๡᪔㹠娩欳ᝦ㦨✽晐扨䣃憯⏒䕒ৰ឴㡸树冂䕤ⷐ䬹籟䡭ӻᆁ፦䓘䲱ᓢ㷤桑㧢氥欭䢸㉞岑䣪㈉ኰ䜐䰺ሲ◼ᯑℲᅇ扨䊭癑䉤ᐩোᎈ穄丹᤬㒸恱܂ፇ憨撷婞䲛࣏嫂⋐ߥચ⏂⌤澑ⰳ緤⩪⨏Ӹ垳梣㘶ፓ䓼癉ᕜ㱏ԩ㛌㽥晪璿穇剦攀㈝ዖ⓷ࢌᇴⲄ䕑㢃Ⅵ窮䲵䥟䉯烇फቝ䒃୎ᔲ₨勩䑱歄熪礲慊屻䄐⥰挖➬䦥ᷔ⻹⻱ᔳ奅呫Ἷ㱊ᲅ䔦䧷ዦ窴䦾湲ⵠ愑⸽佄橬ଶ䱓山ⓞᅙ捙ӯ๐᝜㥱ᒠຳ䊧ᅨ䊬ᅋ੨ᒬ⥵䍗䖣ฒᲲ㒄粩滃੅ㄯ䊼䙟塠ᔚਃ⎅❪Źጲ∰婉埥ॅ璩沷幄䪔ᒰ燧扉➂ૅᢪグ卑ള枘㮩焱䱓犎䓻䨚Ꮟߎ狵懪⨘畩ᓣ槥֯怴寴䉧჻৘䷞䐷ഉᕊㄴ೉ಣథ⴬⪸ᥗ⑯䒴䦞ዲ☼䪹ᐲ⚄䩑嵳乄ᡬ䒲䵚ቡ咼⤦匑⚘䶁ᖏ䋴䥑⭳ᵧΪ洺็㑣唀䤬捰櫗௩ᙄ㌄䤂凜燧俱⤆敂ゎӚ⨘ኧ䔀આ涿勤昆䨂ὦ䡗纋Ṋ䉹⣇㆝岑㪤䡭ᓊ॔擁祲Ṇ冲碼婄㊄ᓕ⦧捆◢俭Ⴊ㚄偈禳勆᙮⚰㡌≥㓸䧆勄◆䣂ᑪ㞄厉缳㧅窮⢱浔犞⎃则ᏽ▽૮၊⟘渑㼂㟈灪ᢺ畞䞨㓍縦屛娒佚ᴸⰄ柱ᣳ秧嘬㢸ᅎ窊ᓷी፡⟞伦ᦺ㕴橩畳柅孪檲㥒呶甉⁛化؎䱃ᑤ☔䬹㉂⒅ফᆲ㵂䙹瓿榍吟␶䰣Ꮙ劔絉ܬ琙伪‼巪䢏哔儯ጻ孉理ᧀ㮴毩䥃潇ৗ↰嵒燘处盂劦戣瘁䭌㛇㳑劼ᵃථ䐊查ⱳⅣㆭვ䝫坐ᳳ䟁ố▕ᤙ喯ᢠ獟׏✢㸶推孫獂歂匄⣮Óଘ⚕冃䤵⿀傭樟ᐈ晑佌ᙺ⋘堩╳嗧㣬ܰ㹀犌ᒳ燍㵣ڸ並涖䭤碉夂ਛ掭㊳⑖څⓞ䄳勗㦸䮞ᛆ㔬砹⥒凇➩粹㛯牭瓂楈务⚶䲝Ὶ␂ឩ㾃ᛆ籫▶╕婹⓳煎卤摿ต槇幟㠎⡒睄惯䦷抩ɸ䢡㇊㋧䟉䮽ᧆ㰏⌉働䯅␂䉠幒᙮ೃ⇩̕☣ࡕ᳢⛔䅉瘢⦇瞯沼᭎橩Ⳍ娊ኒ枦ॡᅆ㻌䩮擂穆㋫窻㩒槙ⳬǪ㌰攅๣ᄧ仌䟩ࡒ㙅᫫墻祎᪄哜ᦩ吏✎侫჊ㅌ窉殝၄۪暴᭖檓㢺⨃㍙⑆఍ᓑ嶸兹⇲㋘溮स祁宣烩槃掘㬰䤶ၿ塴攩緓呆ឨࢺ㭘媞咧榵䊚昘⌑Ⴈ㬼礹泳ᒇ磯媳⍕≷᲼㇑㌊䛃䶝᫦⓴笹䶳ᲇ愭嶽㕙婼Ӄ䦮叏▭伍ኼ␬繹姲Х㵩岷᭖⚖ӥ姒ⵒ䝊卮ᒦ㰯ϲී✅⇩瞌⁙噠垘㦻匱枎乧ᓦⅼ䃩嫢ᬇ㽩暱䭒⺅甍⦔㊝摑䰗᜶㯌䫙╱ᗆ延嚰㵖媐岦榣㐎昃䩱᭬‬乩ↈ啇宮ᮼ睄䉽䕡椵ಅ女䭋፮㓏ૹᕒ䷚櫨窹ፋ皀唈椾䴖旀ᐄᛚ㬷ㇹ寲䤄࣭璼奘䚚ᳺ憿医╢䫷ᇊ⽔䃱⯳ׄ拭䞿᝞Ẁ紌⦌㎷擳䬥᰾⊜倉ㄒఒ⥫枰❀溑䓎ᇀ㌪◁佡ᳪ㣌焉勓圅ᯒ⦻㓵橣Ჹ槮牃✏ጞᛗ喀瀑囓旡篭箰὘ઁ唁稘叠☲䳿᪚㵌祉帓給Ⲭ䞴幞㹿糎娜爳會ൿ„╜潹㔒搆㏭ኽ佇⺞糫滹㊩暈䪻ᯟ䚌枾忒犇奫ັ᭄抁ˉ楹籹Փ䲉ዮ⏼溹ᗲړ䕬玴䕚Ṽ峀ᆠ૎朠⯍ᨡ㞬砥ᇓဵ◮劳ᝀ橯ˬㄡ狷杀⹷ᝁⴢ惙嫳痆殭஻䝅媃沼છ犤标䴓䐮⯣ख़⍬⯻䯪㦅ᷪ幭糹غЏ曝䶞ᮠㆼ䧙᠓㎉ᩮ缱罘⼷糗䡟犃柠⣛១㕜痹唪჆勪枹僇䉤㳺᧐௘ᑏ一峦⹢劙抣ລ嗩㔴჌⹿ಽ秺௻✈⡟᮲㙈澉矓ᆧᯭ̍筇檙ˋ㦴଀杰⸭ၢ㑔潉✒劘撫㾲塗ᢟ潯戅⊮柋瞋ᾦ㏌澥墪䤵歬恳䝄ᆖ崉称ੂᙨⰜᐁ⾼䍱␫焴ᴪ㚮㕀㆚䋁䕳猟✇䫨御☌啹峒壉ొďᵜ溌ル㨗Ꮺᘣ䱗᝾␼浩峃ۛ΅㎰㿶๫ⳏ㧱㋂ᙬ⥧ᓞ⿂刉ᆒ㲆剉ࡵ僇₥䣄ㆃ૘ន䤋ቺ⟂沥耓㌶㲬⑲ὔ䙪哏䔺஦ᛌ⳩ጡ⎂浉䪪䘇ࡋ㌵篢繥ᳪ禩扮ᓷ䱏ế廜禩䜒悄➪涻ቅ䆚ᜦ带㈪㧫ଧ惯偽޹斂ࡁ我妸䀼悝䳙棜粼昔Ᏹ䬆⡿⍨皲⛤㗶禹៷晵壹㺡㐅笥䥗⤮Ɍ珑Ⅳ弇Ŋ瑺ӊㆊ㒸▌К撇䰸嶡㑂簩โᖇ༮ឱ݊抋岻熧୪᜼ⴽᅱ⮂坉ப㳅幫᩸䁅庞羗㨗ଢ଼朗䴈忾㯂䛅ⵂ䀵ይ㠈壞঒拊ᧃ㎾旂ⷀ噆㡇⦙籔㾄⍋綽❁⚙㵋媖牧䘰䭄媞㻂绥⩫Ặ塏㎴ᶰ癲勈妍㌀ᘚ⶘墡ㅄ噙嵪䬷界≽㓑䲁紘ᦳ㈦ࠅ〽Ṯ⋜澮ପҴ卋刉⭋姃粦֮எᒚ⫣ᾂ⏢耑狫檶⭎䱽Ⳅᦐ⌚敋଻ᖖ䧨垢⓲晅䙳␴垒ᱰ字奲沾樜扩ᓵ佻ጉㅈ䗅ⵒ⮸瓩剷华ᇙ䃮הᎾᑶ〗ᜑ⭲站㡫ழ浨᩹啜ᆔ峀◒珂ᓨ⩿ᄩ┢湉桫ƴ㇪Ⓖ㵓禄紐新ତ曯丳᧹囼寊ᐒ撦㻪ᑱ珧㥪猈禖ෆ秆⢭⤉ⶌ䎥᮪䰵湏๷ݛ榔狾㧓䭕ᑡ⨯ሙ⼌包㡊ᤷ䑊㪿൉祬犷敵䩠呈ⵠ帥㾢傅⡋ἴ惎澱Ãᅢ઴╝ͤ箮䣼囹⒢䦥仪昷洗扻㓔熚狊䘔獓ᚾ⯈兩㴤庅੊╥塎⩎楁祧૵◞䫘嗧䫌埱㮄涅僫䱴◫ࡻ糂↟狉֠⯱➢⹕ឈ⤢劥煨䌄ᝊㅵ糁妝哩ᖠ䮽❖ⷐ呡㹪嘑淪㊄烈奶቟֘㴠挖獡晛乘檢ⴜ姙͋渇ヨ瑽⋜皟劤娔Ⰷӄ⡤峙㱜䴙⥋ྶዎ硼糚敼狾ᕞ⬴ᐩ【偁⻪媥݋䅶⫏䅶壑վ䋁層䬒ᐴ佢埅⳼久⻫昶哎厁䩚憕⮃昖િ斾⮬哮䡴畅䭽ַ塈䪲哀ի挎ᖓ䯾឵⬬唅㖪䮵癊अ櫎䡹狘֗䫙刜ⰆᔽⲂ姎ⱪ梥ो絴櫈ᜉ૞榑ᴜ䔩⊼ᑝ垪墹⊢媵䉫䚶㓉絸௤祩૓攠檟᧗䩽᾵㌟࿅怒൶៩奶糙ᆓ檰稂珲ᘜ⪠倩〒浵㷊棴扊祼絏䕸૧喸欤ឃ⫿ᨾ㱪繕ナ䓵㻋⹻ዘ纉勽ᔺ㏯暸⽾担⒔泵庂ѷ瓰晳⣙楷᫭娚⬺៞वᲅ㳙᭥ዪ呶㣉兰㫎䖀䫨ᔿఌ嚩⢆圕㼺嬵㶓Ḵ减啵㋝൳⫛喑Ꮃ旕⽠倱お䯵ᶋ㼴僁桰᫛ᅡ㴐㔸䪂垈䮪偄⅊乑㱋࿤僉୰罛╬᪩㕎爺枉猼垵⊒揥㋫䫵્兰ೝⵧ甃單⬑噛⡆垡ⷪ䓥劊䁴磏᭸坃䙭᫭㕽⯕圃Ⲇ庽㦺段࣊泷兊᮹峑䅳ᓾ㖵尮㭿俼兦堯ȹ檪༄ᜐ㝺籚ⶋ᳎㛗䪒㭳熶᭯䈫Ԫւᵀ䕈妿⡭䦊壁▼䮽⍫圵ᤆ❤㎹ū㱈烔㒢廓暘徑┣Ვ椬皴卂仸桹斝•ᕏ⺴囊畧䫗ঢ়ઉ唊⥎吵㘪槵䪓碙⍊ھ盕䲇嫥ᗓ㋍ᜣ⭈娭⿒秩悒䇵䗊晶᫜榘㫶祐猬喚⡊圽㏸塅埫╷㕍孳䛍ᆙ㬎昏欩撗ⶌ帝㟚瀕㈪T浌ୱ敏ͭ̀ṣ䰊☰涃濽⎊䈾㦊焻୊彰䇆綞櫦喊毺唩⧌唝⻺妕嶊碷匔Ꮉ绎嵧媢夽䬟啽છᒹ㫜瀭恓朵䂎睱乖ඈ狼熐᪾㩮ⷣợ❚䷵ಋ⡔⁯⃿⛀⍣嬌෢ᯞ呰椆彽⓼櫵吔⥦睏冷盜䍠㪨竂殴㖦䧑囃㶊纅ᯪ䱔⢧幾棙ඁ⫄෥⫱搸榱ቅ㨚毵区㔃繌杼⛝敧۳㗸扉哕⢚塰㛪䪕ỊⱵᧈ絾૕䶋媣ב䵦喅⣢廨㣂䗙ᾊۅᲊ偹ێ乽✊෷୴㖱Ⲯ墭㩚瘕ኊ⛵䧉⃴仅桶⚷疉檓凤潸喽㫈剭溺秶劏嵵⛃፭ᬔ禜ᩐ㔜⤌᥽⌊琡尺⹔椱ᓱ筜㕥犣䗲᫏搸䮎岒勦檑㜻楴篌磲槝⍴㫡疞᫬ޗ䥣放❦坭崋ݵ暊᣶Á癸⌊嘙᭎嚔楶姣㳔湡偊嗅ⷎ⡽㭓啰⋈世殶㘄榆墔テ姥ல罵⹪筿㇊卭焈⺡剖㚞ႉ尽㦊梕㢊墻⺋㓹⋍䎟朘痊欳垐沢夫㢴拭⾻ń纏䋻嫑ᎎ䛛瘄殡㙳ⴥ嵭㱆䋁纻兖憎≻种㍥䚼⵰啙垲⼆兕⧚繙秌䝖ᓮ୺燋嶙暵ශ殌㜲漑凃㟦囵ㅲ㭵Ṏ㳰י᎕ᜋ㔢ଢ៲湑妣て僭ഊ⍔኎杲秏⍹嫉䴶樲ᜒ渉峊㨪瑍ጺ䋗๩㋳䇛疈䚱喈⭪㙣亡夦䀚䲭ႊ摖檊۴㳈䕣㲽ᕲ孽ᚁ⾔剫㞌剕➺ᓔ䊈❲⫃武㓚㖿᪐ᒬⱆ啽㳪皍̋፦䅮㕽ᧇ䮌曞⸆嫟♺橹厾㡶翍猺㗷⍏惽๖䎖ዹⶦ䯊㖘㎺垞↊姭䮪愅ᷩ⵵燁൦㛖㦽獷⠊涮墋㊶恍㳺㓗Ꮜ᛼ბ䭯猆ⶅ嬞㗒沕凫㜊䯍䫻氇幈糵巘孲ዟ⶛孥㚖殭彑䔶秒㑺঵⎌ó෎楣皻֘寠㕆滬嘻ⷲ瑙澲㹔厐㢲㭂孲˫娋宁ᖚ瀁喋♆巘憻价䙋೾旈䚌⊺淎嬆៶濭勴⌖知淺㓥宍廰ී孩曑ത᭎㙗⩲埭㡗㞾䬫⦴勍拵⇟ஐ犲秳宀㓼橒寋㽬哑㲽څ䟍Љ˼࿃ή࡛歹ᛨ撁⋒᳤㣉昊㲴疫牸坣㵧ὤU⥥禪⽖ᅉょफ़֜䆆俌䴎ୁ獽ᕨ䗫媓㕲歽媋⡪搕⡺炔宎䆺峑ୱ糏畝婧ᙨ湁圛㒦䐑汻獴瞐⛺Ⓩ箄ڴ清᪀㜡滵娧⭦砽Ϻ䛔⚋㳷旚来囂淿䰆摙濰宱㤶园ʪ㦵㛬䵼勎䝯㋀ധ䫲皠櫲尛⑚犍珫懕Č憵揕剰竳繦㩖梹梣坁⨮施䡋㱔洈㋵㷊印೗㔴㩼皱⻃啃▴䇭夺ಗ等偸᳕䝭۷᷷᎒嚲梘凳⩎䬍捺ᚗ䆈ࡱ毁ច盄崮ᮿ䯌樓厈垂吾綪㦖椊圏䯃箚䬖㗇᩵㞮棪嬹⎮桽᫚ַ枈᧠৑⶙ᜅ嶆㭷㖤淣居⭺矍硛彖䙏㛽罈涕櫃涳᫙㗄榹偎㿪媙źブ安建委䞃亶斒⭈瘭榝剱⒦弅˚㜄༊攷珚ൡᜒ嵤孭妊溛夃䙚塝悻⟔O彷旞㎇⼆涤㩏✎浧哛㧎耙⍲⟖糋˿߂ஂếⷨ箕暖䯻噋⢾以⟻┅箉凼滏篋㪢㷧ᯥ㕮㗀壳┬竍䟛喔ᜍ嗷㧄I䫠䵹嫞瑓涋廗⡪嵍⛻ঔ䋎㥹柀浴狤ආ篋㠇⠷弋㨮僩籚ᕴ犈坷ׄ䝧㜔㵱⫽♪瀝唣〮䥩䰒濴׊移෍⽫獀綺篡昲槷取㾷⚭媛۷樌䇷烍垈粱㵠窹㒣瀗坯⧾皝౛⼖嫏㯻俌喆皢᷽㭢嘛欇忎Ⲯ岝㛕噗夋㧽䋏ྃ䛁浢檸瘌ㅋ弃㛂祽ൻᔔ枋⟳嗕睾囓ᘛ娽㝥涙嗣㫞柍䢻㚗娎冾㫁澖䚾㴨஽㝣淍妍⫞䗝උ稕洊ᇲ䟓㽨侇湮㰚瑒䢱呗㷮棽棺㈖㾍㟹懪㞉⻒㷁窢癦䢮庻⊞硽ഛ༖䴎㯴柏瞃㜑祖箚喽⿗坞㓞䭽ល紖Ⰹ懱矀完໎嵛㨤晗棟券㎂礽惺∖̈嗾࿒榞曈緪筎疣ⱜ屷⍾瓽⚻嬕⺊号埅睿⥑吪歸㔤殠㯯❞初෺栭娏執㟈彳㻬綼ڗ瓄毿喧⨲戝↚曕㸉ᵸ᧖ᎆ⌄ᷲ⫏璃櫑幃㚎九䪻帖烍矽珄㮏仅්婜㞃桊ጁ㸜獥⫘悕㱈䏾䏖↙皳綋竊唨ᣟ厀眚嶣揺ሬᨋ祱環穼䇴畸᬴ೌ滠㓹◞瓝告Ю䎎䫻委瞂弐缏宿畽淎壃ゞ熣戚怕࠽⛵⯕ᾕ狭啳箘疐栃彩㣬捅䨋ǀ櫀䧰䋭暖竅疪絴⎭⌠䅳垲嬕繪㱈唈㑑⧷㵹壍㫺㮆ঢ়IвDã祪㥀㨽䟡刵߄罡漑㶿寜ㅛԍӒ㍸⊨㒡ፆ畯┻䀭ႆࢱ䈊ݣ掵尽完㐈疧㸐䀠ҭ⎵盁懔ùࣝ棃䇷掔ɱ⧣沑窣̤ἣ翋բᔢᰲεÍ䕤嵐枌ⳣ再夰ᘼ䙤墈䄪懌䒋ݎຌ᫗ϐ搁洑╨㾢呢索㢄嘿䛚◠紪㦰嘳哩ⳇᣣ᚝㏶┏㑘梅䋊䚑否䂺౉榈㓇ⷁ畣窼撮爑甇廓➁笃䡿…່惴Άʀャ箃ᄂ䤿権⹩䎇㢕⁹႒⊤ౠ༜ᅐ⹠咡䁹儺ᦱ槤晤ὗ⢜䝚๴ᾄ嵇㇄㋃执⩁墥⽺槿Ⲁ劮╚䛚ನ堉欲ᘸᾹ扡䆣ඦ־撔砼劾⍙ჸ䁄ㅠֈ本䬄樋ᛳᔅ泣缳噐䇉Ƙ嶘篜煺䥨ᨠР䣡㫠片ߩপ⣭ႊ䣙Ƃ㍯Ʒऑ己燒⽦㨐紻ᮧ璂ᾣ圤圆㱧㮌ℬ㦴᱑檰䣦ͳ⌽␫ಂ\\ㇴ琾ᴥ࿴ⓩԠ᭄⟀ㅦ✠䩣燵杽ࣣዌ⎅۽℺ᵴ㽝ヱ囃ဠ⠛㖮瑉⒃࿆竚乃䝥᠃瓳傝㢿ὣ⿁窕䋬稢ᲁᆤ懩㊷箂箇ぅ涅ፈ∐懑ේ䣀⺢怲ጡ傂ࣀ̣符攼୍➮摰ರ⊯ᬿဈ䀮䀧⠼ⱆ{ⅼᶴ㡇㌱䔕卓ǃ✹佺ᝠ㤚凤C䟅栠ࠅ๑慿侫䳩揋Ⴠ䳮ᦔƈ澂Ѡ⪠琠摳⅑䊔䘨窡ᵀ綟ൡ㔳删ᄩ极䢢㠡娖妺ʊԒ笕೭ܕ෡ᥳ帜ᵮ柀໡窡ణ䀩㸷ਸㆢ倢愄∴ᮼ㨰ᴩ獃䗦ጡ䉥⣡㲔䈳䤍䚉簁ᢉࢠ෰ྨ䫡羬杦ᣠ⒆䤎⢎㻰⠅每⻄ポⶔ㌳ᝡⱯ墼煑䀻䓩弰攜❆ऩ᡼㥂䰈ᢳ唰ቬဢ䥓䊚Ȿব␒✴䳸䙲㣈椼᢬⪧穭ܺ䠤⨮䔌ਅᴺ⚸仦䕖ጠٰ۠磀䩬ⲻ煚㘦砩䧘|✏䉅᱈ք瑥ඳ୧癭ɢ㥑ᠱ䁔䧢䌽䜅ෳ璉؄烰ླ䚝䔣㾧⥐廘ᓻ⅚䎊ᠼ暥ᷲ㡏䎲䲠ནٮ䀡䀯帢8=PჀǿը?兀ፈ畡㐳岡║抍ᓹ䦬卾₲䲺ᲀత˱慳⥇⩓犽㥔⢓壩↥Ꮞ緊䴖ᶊ䀄浱弪滆䎯㪻㕑⒞䔘⦥痷⠉ཥᶪ㬄ṉ瞳䳆崣㱠ൔ᪄㓸榩即⚳ŅṒ㽔絉伳䂆奯㨿伮媊沆樂叻❤䲵ᷩ晴树枳⏆㕬䡴㵕㍊❥槳ż䩺䰠͇捝劍࿋⇮叀✩䵝᫹ڄ懰ࡈⓆ瀠⼽䨤ᰠZ帔㞀ᗆጙ栣ᩜ኎攍摢䢌䠜⌓ᡉۨь䆽你ᓯႿ⼥䀲簬⨚䡓⠋๞὚ྜᶉ授栠捳⋐湜㏰媫䝤廅䙂ᆾằྈၟῠ渠缡㔨㰂濸泤䁢㌲ǝȜӿ傳奮ῠ仐ໃ᫥᭐㐢›灷ᄁ䃛ŝ䊖㕫૿Ԡ宜盭᷉䐹倨ᡷ戃奁䋕䴆᮸㬝䩑叔珧۬␣簫㚌洛姫㏶枍䴲߾૬矴㾈⑦眪ሥ䨧⠶ၙࡏ䄮曘ज़᭗̌罰ᯓ᜝Ữ䚹筗༯泦ภ獡暩ƥ⬮㼰⋰ຓૠ秬༣穄⺄峹㧍㣿䜄侸䆠̀᪐໰䕧⩀⦻扜ʒ䓿Ԫ㏲琠Ě垾፛噔䳡声ᐋ杉佱 ͬ湹絓愡೬怡㍗溚汞ၨ㏆䛹κ᫖ᓘ澹惣䆇䋬䘼稧庂⳱偉㏸OΣᴚㄘ燑棃柧䫯Х⭔ᶽⴄ㧳糱暘礦ᣨ似憶⊓䯧䧬䶻❑㚒⁚离㎖柫䱂璖㴌痹秓྆嚡㶺㝑攥島ౖ珡暴ວἮㆈᰁ䪣㾧硛㜽湗ƌ壢㦣㍨ᙳ亻ᢒb狹䘫ⴆ㷮玾㞯亏棜⁴䂆ʷᴁ䷫˙橒⬆°殻坘↘䌅徆玉ࡈⲗᯩ嗼筙悫懱䉎妕ࣞᆒ⌙璁疎➪࿪Ᲊड़窙侃唰篬ី兝䚋㶂]珲璩伊ᬪ㟄掲殫⺧哬䅠䔭䪇暏↹㻄籸ǣᶴ儃ᣉ尓ᝠ䓬栎䀻碚ˡݛᔛ䚲竃ᓀ䗸᜔0Ŧ滢倩紪䬯ᒟǋشဓ⺏堿⻆䲅䆢娮⎌㿰䢘寒⬍滯㲟㔯漶幯╞皹ᚳ樖⁺㭍實㄃؜捤ゲ】猀⪲睐㩫狡᥌儮擛䦃ݞ◢ீ⥿唨楉㪷⍪玽尚咖⩽ၐ妐獪廥⸝篵瓑椟囧⪖䌣爛㤮ᢋ幑∣㳬☗疑ᘲ磟㑩ㄠđ松䢹䍏㉦⚡紡㎓ラ䮉ࢆ⸴尨㱲牒䢭堛૸翋Ꮌᯒᾆ旑崪媾⑆ঙᢻⳎ䙣ચ摆㤊こ⟓匓礻䰟زⴄ‹㔒槺௫冷潎娎簅福ዠ䃿䯶密吧橹㶗✞碹䳚㭖⬈䟻䓌掙Ǥ䎴ڪ瞞濹㓲戦呣䦊㥷梉Ƕ㦟ᄍ᱑猾♇䵯Ὢං搠ឫ绦䯮ᱺፖ库㴂亩捊㩗䵁὆࢜知䷐ᰆ媗㦿禾঄継搨䬮䛥乎浞ᆪ矅廾╰㣌嶐籯䖍猘旯䭥࢒⾜孅㸨棅幽㒛响Џᓞ泞罷㺯Ḙ穈࿨氋劰燅婣暶࣎婺幾榕૽圼̡䟺稑珼ㄒ祅巋䑈楌ᵸ糜▙櫴旌ᡟ៽⸜崕㕪梊狹瓚⇗㚎䑘斄䃨滒ͻឣ⸵湹㱩Ⲗ叅ṷᗍ祽泿ᯖ㮍朓䬶䅎⼻槅ᆊ碗ᗋ楠㛎䞓硯㖃጖㖡ń埆ⷚ容㈊紎埋勶䕔Ӓ᷻扚嬗唍Ρ嚛瑞㠖帰灚䊝娦嬔婾᳜䖛嬂漘歳ߚⱐ帽㋞咕檋䆶⥌㍹ೕ䶈䫬痼毎嘪⸶壅䀒翱绽̧ޖ昍箂㯟宝份Λ垼㐾幵媰漎䗭༚玔ջ״ᖅ䃧ٱ⭽䝌⹪奲㎂皥▹㨊狍檐潒䋪桙ᇑ掗♜⺡Ἲ䉦羙垹♧㙮呠!匄㐲འ㌻巇䣯䞽ᑝ䎂㕕ෛ୸柺ཱ奢淠ᒭ䰳ໆ㯭硷൬ᎆ䜃ለ䢚噠ő嫀࿬搠⬻䕗࣮炻ᣑ⪛夗෩ᭊ䚁簁墑㧳䩭瓚ᣇᎣ怢䘮檛㳡凰ፆ㛬潩媪ഠᘐΨ✰⹁屡အ焲破秸ࡒǰˠ؋ʈ抠ᅞൠ乂ͦ堣㰦3㩩珻恕µ䏪ㅐ᡹檬楡঍拻⧚㆟㔙䗆䡲嚌潭ᰃ㿆敮噻ᥢ⵮䋾撤溩⬘爝␐⟬ℵ弫㖆໭綨䜱乀急㢣ᬭ曻࡯ࢾ㙦ℙ屌ဂ恍紈䩰ᾡ㴤攬⮊晄ⶽ灑㛍䝄ʫ㫲ṍ檨䓗劣ዿ㇛ኌ⬙Չ⭵㙪洅墊㇩㖍䵻榕殀ƣ㣖ᎊ替ս寮⛚ഥ怋㗖盰ࣻ棖ᅀ㦻䧕稥䁓秠䠩㚲渤䁻㩝㎭嚻娆撂ᱡᷛᖀ朊撃季䙠抠ན㮔緥奓㸵䄍倥疫檋栿ⶰ宣㟊湽妰ॖ擌㾻ແㆍỽ⢮唫༜搽䠳>潝宻㬖晩篻◗ᾍࢺ䏛欯盾ⷼ⣰皡沊ܬଘᓍ礻ࢗ๏崣ٜ枝⫼Ḁ宎偎泾䅧㩖服缕㯖ԍɥ䷖ឍ眛䧎掟䛞沓媇㑨ᘤ☠片粌椿䯜枚⻑碕㭌矡澩岑㗎熽坛受焍秼⏑ஐ⼕渎嬸瘿䶫婇㥎璽瓛χ㌍ࢸᯙ枑⻹৥琟㟬⋛塷㵎倴ࢃ員箎⳸嗘椿漀榳寐目汃嬫㺎甽摫㧑㰡Ȯ䨨㐾䨯瀿䠭䚻๋ẩூ݇׃咗㤏ࡢ洮帶漃䧨⢈ᇳ∳嵱ψ൰↛጗嗢毽揝簢廰⒊箸䍋渃嫣㻾灴㦀璃㤍Ⴇ漪ᶊ栠縖䣭睴㏠Ǻ໾檽緛勇஌旼ᅘᝬἀ㸏࠺䅌Ë巫㍨熝䈠䶗奁槽ϖ⎗⼁渝㭛癡淹媯㪎晝烻஗᪣揽఩ ῒ㷴箾䀠⺇姶ᶾ涰⺛ᢆ⑃Ჿ㟓䞋弞ᶲ㭓盩淯夳塎䭽漛屗碬ʸ牶Ą缔嵯i癳洐䈯㕨涽嵮砯砎ၝိ枌绵㷓㮷眃沺妺䢾挣搛璱䊮z㹒桍㵧緁串瞑氠ڵ䐫࠴䡔倳Ĳͪըࢰࣙ亠㬗溣楢ᨠ殞း㈞⣭盅沉弾彞泇㨧戠ဍၚşㆅ❬䏙߄ǅ梀۔ㆆ攣廛㪽樽泿秛殗伊䐮㭚䇽â䍿ㆈ槚؀嚰帎䛽揟䮎弞硘Vᅉˏ寏㈜ᩰࢧ篁㤍唢刨Į异䑘ჰ⇻濽岛㻾砄᮰䨗毡ⱚ䀭ᐭ砽㶯Ⴡ㟽ʯ嵱ۊԠⶻ岖琼ỿ࢖䮓✓巡㫚࿆࣏孿㇖琩溧榕ڠੜ梒喆䣥␋⏦䙅砸䀋㲁硟ᦧ㇖䍚ⱛᥗ⾈‾偯㺕砓濗岐紁痣嶧ᬡ⚏㋿㟞焓戂灛ܺ䃀Ŧޏ㳜ν峧缮㘡ᙟ䲔वሚ␖笩འ䐘㤩ခ絰ǈⰯ䄽毸ҩई桔⏸䝼矖῎Ӫұ滝晧ᓖ筯䪼䢒Č反⎮獥ཝ泉椘絎䟟㪈⪯斌唏粗儁凯᷆䝋発ᾦݐ疌⏃疧₱紽ɣⲟख燭桼㯢ĭúڧ㥨᫱箛僖㢤䙛ಞ夕⍀揣⁎ྲỀ䄐篾緝䁧ᘱ㤌ྥ欫䞖ᓦ⠧䝏㛒ᱛ墰瑇⽃奮ၯԼ⤦ᒕĔӨᐉ㫘傛䍀㻈烝㑳䱛⣆孂㾠䄥爾ɗ⏬@几ǖ؋ظ枦ᤠ䁱檠瀣䊤唗击ࡢd䁕ᶆ˴眠ਐ⻇౱窼啜䀥䀲怦炃⠁䅕᷑݌Ɖ煑硇䃰斠Ṽ佒侐㓩よ❠㈗๯ẗ悈ᗣ狀䲖ᐢỼ䚗㞅㡐帓ㄱę䊎ڧ㈪ᔠ㜳圮䙬溣ㄦ尭堸塩总性䈇䌠౸ಠఠĖል⚧ࣄ琵堯偒Àʰ䃨ӡ௔ᾘ⃨㫮瀠搧漭簸㱍堨&䃨ĊӐؤ᪁⣧ዯ⌿筜ພာ攄瀣恰″⇲㥘㥙沠㟀᧮㫡㱦瀪X氻ࢎp⃷䌬㾼綊ඨጇ痯儎⧦両熪汜᰼朸ᅕ䅪㢌穘Ứ৛唰庿瞦ڕ㐴᧺編ూģ⅂ᵘ㣹抓痈娷殽朦ᨭ洗姰珉朶䃷᱆䉄จƓ䗀গ䪠灠䀫纇ር琍ऀĕ䉾㾱䣔棽榇焖⛣㌢嚙刢ؒ玶࠹伀䂸ϱ㈠ϓ卜攰ᑢཝ井ࡖ煙ఞ棔⹬⽜㥦㱃ੵ哇࠮⼢㘤⢓⒛䘔嶐惤ǘ循㨤獨硫梷⺦犽倠⪚䴇凭叕➮侽ῴ⍓㦉繫狇㈠䚽檢㪚㔅標參⢚佟䊉㱔籀ᵰχᵎ⩾嵜ᦝ甡秾ḏ❒Ɲᶠࠔ猩梇៰森㎌廼䚗ഘ㠢㎮❙࿧啪岲瓅淦♰杏ⴽ焧䀯持㶐⮾烦㞯䈏ȿ㬄ᑫ恇ن欌ዘ㊕*☄㷷➶Ȃ䏤ߴӰࣰ檇㰁ᘣሤ悜㴡䗶uჄや巩㹄ಅ想櫇ㅯ⺢瓘咡焸䀱吡ஷ杰ƹῬ甘ᕣ冷Վ婼䋝㖕㌛.句㭝純引㳅ǵ炋嗇䛎㚾喼妗匞儻叁坆〟Ǻ㣒癕涋疷嵯㙾౟妜紑旸⮷ឍ๹౬Ē狈௫䡹፦繾\\㯞䮋Ǽ嶬坩⻒庭㪒熕牋尠棎Ჴ抺焩䬐◫⦬偀ゕ氽夯㢠఻䴓墖畼֤⪔嬄㗫⮳⠍〔巉㡛ඉ歫䫷㷎棿囜ᦘ嬘㘉䮽均㝱徢䁚缉朣䧷Ὧ松婟ړ㞘ే䰂㯾〜⹝㩦㭞槽圷坁惾䋛窑ଂᑟ毰ፐ溧่䁇̪Ջ塛䢎⪖䗙皞఻ᗬ吒灳䆄屃㣲瓵橫套㍮᣾㛛⮓䜃⸞䮭垤滖建㽒穭淋祗͏ݾᩜ窔ഌ痿ᮠ栔滼彽㼷㞕柫倰傡繼幚犕ᖆ⸘寏埔渣Ἕ㰶璖旿ⳗႎ䢽䀤ᢡᜟ㻴寕㬱溰䏫㯧朒ॻ絷ⲏھ䛛殚匒㘖尅垂恓屳㻮維撻犷緎᛾⧛妔紆䷽寷᝷⼹廽㺆羕濇᭗畖Ž㷞燒̲᷿寊矜⾜ħ㾇㜽憉屷傎㶾怠䎜྅➄:ࢴ焁彇㥶烵梻獷畮曾㗚枘㜇⸎㯅砚温廋㹺瑽疋幗紎䝿竸垛㜜ᘝ寱㯕漈᳓㧞㓽畍柗忦屿ߜ厭笟䷿௵㮲伿崮ᢢԽ瑭夗ᩦ忾䛞侟ᔖ㸊㮥知瀗屭㶐災瓫笗燎ۿ㟜ធ㜌Й宭垧濍屙㺞皝纭寰ᯏ៼ᯞ禳㼝䗧混坤⠟峕㹐纺{尗๫⑜ૺ⊞఼堠篝筟滔ḿ寉挠ầ尠䘾皏懛䂯ȍᷪᮭ瞹潀㻏㧮璣泳尯㨎䛽䳟媚㜖ϭ䯋㞎冯岀绎牄挛䯗嚏滽Ờ犟㼍巧ߎྜ侦Ṱ罿ポ㶧䌯ㄏ⩒甤Ꭶግᗢ竫ྛ㝮漅㿪硵磋䍷勏敾䡘榥⬗ⱍ⮹矜ὄ㷋㽮硃悋敘弇嶢曟疙欎娨ࠕ㞢῕Ἆ㹞഻֠硯秎兝ᇞ䄖ሓ㸚䰟ཛ漰㸏㹡罃揳抯ᮏ䩞͘㦙ࡖᠣ宺睘ῴ㽿㱬猐⛓奰㓮㥃㍛ိ䴀夾㏒D䃜ℶ㽆⮥榝帐ുᖼ仿咢唕娍珅笸ƻỶ㱑໹珓畀၎ⷁ䝙᷒㎄㨄灅佤䅀嵮㳼牥毤ష⡎޼皘洘̛㏱珽材〗᲼Ỽ矈ន樇㡁ỡ媙ᙐ刑秭尒倄⟰溓㼃㞃攍䥯䄎呞䂺紙缊桏0埉『佰稥炽憱䃻獮祼怠ᖔ⬃⾩Ⱅℎẘ⊎䌑獵抨༯⫡兞ʙ⦜ਛ⋯Ⰲ₝⹲㷣䇥灃粋䙗枣ड़牣漧ᬕ圄⟲⾉ῄ䂄翦疳穇璯巎秾䯜䆥✉␟寁硖澠捸Η擎熐╯唿啟毝㮞ᒎ吟㎴柎὆岆㵢ᄓ毄㺇⺾䒠窙ᚖⴈ堥㎢៣Ḻ㹐䆹簙犇䮇ᦾᶿࠢ皟㎗姻࢕侀⽶㻺碼翓籠⇯N仟棙⺔㨂珶珳侴燮㲎㳙琋毄ව㮿ⵜ朠ᙢᾚ㧮偆㭛ὍḴ纙焅桷絈儱㐥㗢椒漇⏷渉惠幺崜穑牱澥ᚏ猿⩀䬢痚؂䛿Բ濲伳廪䘑綫榷䱯੾⯽碞㌗䨜⏶簌伨Ẅ㳒硞甓窻䨗῎緞᎙଒东縄埇㟲帳Ṱ䟉罋桠⥷暿ᦼ⽟㔖嘓W⠂枌ℚ㾶㰹矋竓棯⍾㞮ᡢ䴖戬㐙埫⾖䇍㶚ڧ㹙文笏凯ៜ仼洝ᴒ㧼珝佻ḣ㱑㴕耋篷伇彿䝜Ξ缔ฌ稝某澯ἃ㸮縯撻瑷斀ю埡ჟ咪ᒎ篫৤࠴⸧䶐旱䡓怠Ӑ㽽墹∉ƕ䝥ഋ樗挷碑䱼޻㙖与縜䨂ྡྷ畋㴲׭笝磧䝅ᩞ䉿圡൚ἅ䏴ᮤ䟌㿐Ṙ箥紃焷䋏㋎ᕽ写⺝⬚嘽⡺激僩㹏㯥秵摇享≾瓞崠㌕ȔЋ㠔㞳⻉㳭㡳焳憋玏浏㣿犛㌟⸃䰌䞲睈ᾛ㸒笎翂ۻ殇ᔾ㳭咚䬑刊㯼埓恭ἰ罊縣立珇䬏ൾ毟㱦欞爷Ⰳ傝⿛怋Ἲ籝碋结䨏禾回ᚘ∗㘆篺栘微彿㾚羝笋瘗篏㧮殽㶚崜㴚؏矣栟徥欦罜狋纔㘇㕯捝㟸娓㐐戻枯㜼⾶澑崃绢ᚯ罏漎兽纛烊氄士⨞ވ㽠ʁ珄砛䦯慾䎟ᙞ爓؉揢ែΐ徱㴩紑片篧晏य़ࣿ柘㜖嬟గ⯐俺㹩㳉竻縣犷爱橾枣ট匛吃尚⟕ῌ彑弹緾炇淗旗偟᚞俘ଐ猄ᨌ䡛ᾨ䚽峦㫞焕癷犇坞珟崝ܙ㴘⻒矢枞㹗㴊竽簷林瓯ミ篜䶚␖洚៱ၓ澑㸧Ὄ縼碷懷䐏Ꮏ榟杛㬒瘏稇矜徇Ἢ繳祜穷栯䑟㇦௿⬟戛昆混濐栏Ṿ庅墻籸ᢏ筿⭞秞՜䏓栐复ߵ೽ᅞ嶪㭍窡疄ӟ䡿⛧Ⱑ丛搎㟨ῥ弾Ἰ⏂笳笈ᶏ庿屿实攘጗尖䯮俴侻㼕缽磳窗歯營Ϟ≟㇙䄖㐝尛៧彼忬绝繉燷端䎷ঞ㾝䝢㢖┊ᠸ矸杮㻘ͮ絷纹眂޿ڞᵝ墧⬚樦࿠⿳ち㻋ἍU癓籏槏⣞獞㈙皝䠊篾‏ࣗ庑紼窕皷揷䙿䗮攜猘吘฀ץ柂忷ᾉ縡缧縻糝䞧䜱ᇜ慥㸣ง㠠䢛笻䇘Ǝˠ߿瘋焟ૠⶽ怡ဒ栜巭宿䀍燨絕磫㷦湿林矟ᶝ绞瘘熅䀀節䣟ᆞ⍺הۧ扳䝅㸞ࠝ橜Ĝ圏援倎漰Ậ纍緶笳箷巟抏㥝Ἔ攖⼘痻澫堂彄⠤䈯瀯燛卧嶻䠣䐇䰍唟䛍䃧䊧庯彗凥尠ㄟ䑳䵳刴ภᄘ᫧䰷䡻儠㿝宧䝿嬏啯丟䡧伟䩧䇿尧䉧姿嘟嗿䃇喿崧䏏䠟婷帝䆟䢧䮫䌠㤠㾿䶟堇䆯崠ㅐठℑ䗉䯇䒠ፂᙨய婿季善ហ㙣埏䬠⠧䬟廗峿峻䭻娟䗗传㽛幠㣻䯗圏䟗巿䪠⫯俗嘇匋䉷䩓䡄ǰဏ儱倫四俷䣠␠ǰӠ✋䦤Ẉᵔ܋媋妤ᐓ四䈇婰ՠ⋫䜋䗇四䩳婰ᛷ䜋寠∠Ὀ໠⡄ᙈᯰߠ㹏䜋䑀⏣偀㳠㉀㜇决䜋䷰ވ܋宠@⡀㕦ᯰᕀ㳠⳩䵀㕤@㌰䜋䗱䴤ᗠ⑋怟伧峸亄॓䇇䤷䉟䌓䗟坓䨿喗埇兟䂇䓓䄿啟呏䷓䍟䴿嚇䋷䙏䬿俓奏嬗僟䥏壟䈫䆓䢿峟䒿协䫟堗䰗凟䃏廟䚿䀯䑗䭓可弓吟䘇彨Ǐ庠㲽䪯䳇ᑠ㾠㶴ා垻喠み崉凥䄀㱠㩽ᮠ਽䤨ट屫䆚䜀⺽伀㮽䬷副婠㲷䓛习⽯䈟乧䂠❻䗿刟䷿加㔋䓇䠟堏哠㳠㘿四䷸ᥩ䜋峐ఠ੤ோ䜋䨓峠⹀ⷨϠⴳ哀㚠㇏䆠㮭䨀㗓䖠⠋䴀␩侥°ヤ࢑寠⸳开⛧䎲䪰⫬ૣ䉠㌟仗䳿吀⋿塧䠀⢠ワ式弟倰　␟䤛䏿䯛尰⻛岗忥亠㠠㨋坃冠㎠㪰─㢰㨠⡿凥庰㛰ᆰ⡫嶤ᦤڰⴠ⟏䍰≝䅻奐ޯ帷䗧䆏偯嵿傯呯䟧剠▰⣻䙠㺋乯傷䛿匏弯䛰ݠᚃ嵓䮥᪤ܰ儏困㵯幇媋䥇徏䧰ㆷ弟䮰㨏䞰⩧侰ㇿ䘏䐰㋛喠⿗囯坠♿ಀ᳠◱䁈᳠⟴ᛛ丰⡄嵐✑奀㱦ᛛ䈗哠㘫嫠㞌᳠㫟峠㜧嚠㡽ᘨڷ埜ᐓ䷴ܰࢰᕐ⻃䍐㋰ᣳ則䋏䦝宠ᱦᓘɬᥐ㓬幀ᗱ厓䃐㟩奒Ꮠ帠Ṉࡐྉ䯑䥨᥄٠ǝ呟䗯凇吿䥷什⯯噟䟯幟䧀⼫偏帿䕟冤ൟ侗䊇䉏夗孟䆇䂀㒀㢀㻷奏傿䂯墿䘗募傯䐗列壏侓忷䇟彏䓏姟喀↿䴫唫伓囏䇫䅐㨯䡠ᤫ巯孈ଫ䷽垈ᤐ㿰ዄ጑嗐೷孟冔ᜰ㞀⡋坰⢰☛䟛原仇ඤਠ፰㩽ἔؔ྿唠㳗凥䢨㞿䪏婫嬠㬟䵠㜟屐⶛䜟䒠∏䲠⠰⊠⚟占⹐㤛嶿埿巫䡄Ⴏ䝀⊇ᡐᙉ偨ヰὝ䜋厃孍䅀㽰୐㮉䁀た䡄Ⴠ⵰ᣀⱳ哐㠫䏠㸨௠㋠༬፨⿠㣓四僰፷四䏇姠㏯䃨㳏嫠⋨⡄ː㛛忀バⓐめ䇨䀏䳀㢐ˀⱟ䖐ㅷ剟嶐㈿寯娿䞐㿇奟䑏寀⯀⤗䤨㟀❟崗䇷䢀⓭䂿岀㼐㊀㈐ℇ娐Ⲁ㝏囟帐⨐⸐㴰㯨⍿䖓尴ও䩗察䁨㪟䎀㐏嘓小废剰㭧劯䩵䊨㑿匨⁛䒰₭善ᛈ⾿䞍䊰ᰛ咏嶯婻巈‧彰㭰ჰ⾯序䵓䔷䄱䝈㺈˰ⶏ䫰㸀㖰㩯彿䯋䪫幯凰⥯䬏嚨ㅠ㺨㍯䁐⦈❐㡐゠⦨⧿䖨㕠ⶈ㠰⎨㐰㏿幐㻏児∰✋借䗝佐㾨⛓四唿刈㲟峠⣨㌰㨨ͨ⾨㱿嵨㫨⧨㿤ဈ㲿峠Ⳡ㈈Ⳑ⇯峠❐㛛妤ਠ᪐ᩦᡟ䜙䷨㦐㫀㺗䩟䦗埨㇀⭷垐⥟徐⡈㑈㤿䔐㍟崿崐㙏匐㽟嘗䙈㜐⹈ⳟ娗么⭏喓嚀⦀⻟䐐↸ℸ຿孈䀐⫏匤ᶀば㠨⌈㕗勈㵗嫈㮭娔੫亯嬨㶠⤍䟈➟䲝兤ᅐኰݠᚨΐ෨ࡠ㖧善ؠٸ⪰Ṹ⊰ᅸ⦰╛䐀㚈㶰䀀㑧亨㦨㞰㖨㾰➷䔈㙐㰟咗彠㕦ὰ२ര⡀䌿哨⌠ܯ䥀⡄ਁ䞨㳠⍄᜸庈ૼ௣佨㺇合㳠㏠✋徽很ᘈ◿ዠᒰ൳崯䫰ใ廨⨫壐⥘㥀⫠㇨䀓奀㍀㓠⭘㬰㱰㔨♽卍嵸⹸ⅸㆳ䡨ⁿ兰㴀⶧䣘㍸♧俏垟堄ψⒹ䯈⚱侟广噳䚨⽸✟尀✠㽯岠ヸ㏗厷䶨㩐㋸㿗亻䛸㵀㘈ㄠ㺽兘㰫嬈‸㜧啦΄ऴẹ亳匰⮨ᷟ塍丸⓱䉰㧛䊯厫宭嗘㒋岧嶟埛仇ᄘ⩸㕤ነហ୰Ⲩ⻇ଘ㘻俈㭿䪈⎏䛰ⶰ㙠⧗䟘㠀⩐↨❇儈⿘⁰ⴧ唈㡰⹭僠㍐ㅐὨ✋姸✋僝䨤⎃嘤ႰⰤ☔Ƭ䣑䭀㐸✋䭈⯠㨠ၨ⥨⸠ըⅨ㕦ôẴǰᶐഴᛛ䜐ᙨ㝀㏐⅀㼤⣣䃴ᢝ峝嘈✐ẈƬ力䚤䀐न̠ऴ෰ඤ⫐⽘➀⃘㦟嬘㹰⬨⯏屸⮟嬘㩽ᅩ巐ᇘ⮙姘↚䩤⹻埈㫗䨘㦰㪈㘘㽸㸘⎰㐘㑐㸟儏䓯侈㢘Ⓢ⠤⶟䑰Ⰸ㕤ᑘ㱛宩峠⻨㕘╘㇨⻤✰㾤㐠⢩䅤⑸㏿凈⯽勉彇ᅤ⌘㢰҉䔐ϔ٤㥵䈀⎲䔐ᶤD⑫䥤⨷一☘⁇丘㦛䭤㶷䝤⼏佤㉐㢠㶨⣤⫸Ⲙ⬧䳤㆗䌰⡄ঘ⛠␈⤳勠ଣ䜋婈Դʤ㯤ሠ³峄㝟嫤㕐┠㳄┠ˤ㇤㾸⾘㧏䰍䱄⨠Ʉⷤ㳘ⱸ☠⻇ᯄ㟄⥫䄠㎠㮠D᥸⨻寠⊄❸㠧变⺨㯘⥄⃤⠘ₘ㓯嵄ヤ㮸㣤㫸❄✈㶱伈㕦จ㼈⾄㳤⬰⡄Ө㡘㈈⪇䰸⮘⿇ޘ㜛冟侀⏄ڄ㔁呸㑤や㖄؄㊰ㄠㄫ堙䜘♿峤ᯠ㠄㙹嘀⏘⚈⯘␘㦄㣸㾈㓸〘⢘․⣇厨ₗ宨Ⳉⱓ岘⁹四凓啘⍘㵘㫱䵨⭀㝰ུໄ㐫䜋䖇䚘⠸‸㲤㰸㩀㛛䜤⼤ㆤ⎤▤㟭䆴㦤㭀ⶤㅀ㳐ヰႉ䩀ⅴᓠ⮴Ⱐ޴と㞤㸸㧯堿䏨⛀◇堐㔸㎐⿨⌸⁈㬸ㄿ圸㏀┿唐ⱈ㔗廄⛷傀⃟岸⬐⼐⪸㞇䚸⚀㕈⸐Ⳡ⥈㍈㖸⩴ⱸᶸㅐᦿ䮸〤☓专䓌Г忍尓䬓寐ⓠ㵈㞈ᐸ㢸⻷䲀⥘⪀⢰ḫ俁ᘯ䛀 ⌈ᴫ忨ጫ䄸ᬫ䏙孷䢫䢇䓸ὴㄯ䒯厓孙嬳冓弯嚸㥔⸠᤯䄓䳙彘㧤ぽ࠴☯倄㡤⇈⋘㒰㥰⠄ⓔ㙹䲄㭨⸨३怄㡠〴㫔㇔㐴㨘㝿幄㟰㿘✏䤈☴≐⳸㰘⋸㍄㒘㌧䉓囸㬽夘᳠㱨㧻廛嵀ⵘ㮉䀸㈐㛨㻄Ⲥ⚌᳐㹨㪴㽀㫨⃈Ɒ㸸⃔⮿宭壔ⷔⳘ㔀⋔⧈◔㎠⇔㯩䆽䬤⧔╸⊙嚃䪛刘♄㏔⍤⅄⟔Ⅰ䀘㕄ゔ⎄ℴ㹗宄㭄㲔㕦᳈ᣄⲝ凔᧩帰⨐ഠᖃ䭀↫偨⊸൅峠⨁䢝夬⋤㕦ஔـ⸠ᑀ⚨ବ✬㸬⼬㩰ហೄ㠈✴㺔Ⲭ㬽吠䁴⣈㛛䨓埸ヰִၨ㭓庬ㆬ⑘⚐᜸䨔ⶬ㎤⅐Ⲥ⚴⃀✯圤㑫墴⫄Ⲵ㛤㚘㻤㱬㆘㝨㾨㬄㫠∈㥀ⰠҬ㕦ᩈ᰸⪤⡄࡬㚔⾔㮘℔㩰ⷛ厬Ⳕ⨠₄⥰⶧厬㦯䡄ⳍ嚰㐩䶐ෘㅻ䏔⟘⟰㼠㖄㟔㰔㥠㽤㨴㎄㻴㒔㟿买┰㛣䜋䔴ᦤὰᩰ৩偨⼝喘⡄ᨁ䦬⚐᧨৑四哓䢝奝䴠၌⮬㘈∤㴄㨠ᩰ̄㠈⻤㺔❌⣣咃哧傏境䅀㎇因㤬㧨ݸὄ㕦૰ਸ⳩巸㆔⊬㏴㝘㾔⧤ㄔⰍ嫬㖟䅰⣬㋘㖄ό㟤㑓巸༟Ẵ㒨‴㇄⣑劸ᢌ㪨⻬㖈⮷䦄㣯奄⥠⠀ⵄ㮰㢔⮄⭄Ⲕ∙䆬䑣䫂ౘ⣑圤㚗䪢Ḱ㬠᧿᭄ሬㅨ⪔㌴℄レટ匴㾌⮤㳟䃀㌁䷭岴㥘㉬䀈㇌⒇䕌⯠ⵌ㮉公⭀㊟卌⠈⌬〼ⶇ䔄㱠បバ㎔㞬㮔㧨ⷄ㞘㈄⩵岌⪃䡌⩫夘ⶠ␄㳤᤼⢌⣗䯰ᗨ၈੿剻䲏厍弼⛬⥛䚌ↄⶈ㺌⑐▄⠔⸴㳸㔧儴〬㎌⢇ᚳ䰬㈓俬⬄ᾀ冤⺃䴠ᡠᒕ嬠ण帰⛠ᠼ⫝弼と㘸ⱬと☗偨⛤⃄㶬ㅸ⼴♬㙣兼⮬㟸⭀⟰ᵼ⬄㙣剼㹼㎤㏬᧠㩬㄄㠌㔄㎤⵸⯓乬㑀㳼⡘㋤⡌㫼㰸㶔㛛喃䄌➌♃䣄≼⣘⊴㇌⍬㶱伣困ࢬ㋐⛇孬㗌㝬Ⰽ兼ⴼⰃ䌼㣬㖄ᱜ㒄㐻噫弔㪄⅜㷔㕤㙄ㅫ䯔㇬⽤ㆌ⨟妌㠔㖌ㆼ‬⎌␏唋䉛嚚堬㦏䳌㛛䒠hၨ㍈ၴᘬ㧠⚨ᘐϓ坼⋧彰ᨽ䏣䰙崌㕦ศ᭄ᠿ䲤⯜㰌㴤㖸㈈㹬⡄๼⸼㱰㑴⫀⁯夸㭈♟䃓崸㶗姀えㅴ㉏奴㼸㯀㧸㢸㍴⬐㩈⣟岓佴ⲿ先⸗劀⋐┇䓴㪿䵈⭈㋴㗐¬⤗功䘈⻴⦼㡓䅜⾸ℼ⼰Ⰽ哜㻈レ㸄㩜〴⅜㣭噄䀳䢼⹤※堢㔝䂈╿屴⒈㋋䖏䌷屯䊼㰴㜏䞏䆈⇰⌏妈㓿嵤∴⿰ⴏ䳈̢㮈⭜㚼㗬▌ⱐⶌ㏬ⰰ㴴㤱姠⚤᱐ᅇ䨰䀄(ᛜ⫼ᾨẢ⹌㽬ⱘ㸔ᛰHᵰᮻ䴰∷䵳偨㦨尌ತ⵬␬㑼ℸɢ⣐⺘⽌⟴㬴⥼㲬Ⅲ⦻䭬⼄❬か䷛䈢⃬┘✨㕸∢⑳唴␢㩛墼⡻䃢㈢⥿䣰㾯䓰㘢㡯岈㖏儢㕜⸔▷強䢢㷬⧬㮋作Ⲣ⃜⿗䠇俗䯸㓤ぜ㇯囇媜⚗䷯䶐㜜⟨♴⦜㿯匸◀㶗䷀ㄐ⏀㦿䧓䂸⟀㵴㉈⭴Ⲹℜ㼗劸㤜ヴ㥈〸⌜㺀ㆸ⍈⣂▸⠐⽄ⷴ㿰౔⛏䍠ⓜ㓢㐨⑔┫䎸㬓䌫刨㩔㨨㩂⭦ݽႫ孌ൢ㗛䰜㓢⭢⩜⟌〴㓢ⵣ䌈⒌㧔㇄ެ⇧峢よ㱟嫢⋜㌐໢╤㝸㤢⼠㧢㗬㭜⓸ₔ㺼⢔⯢Ⱏ䉋崈㭨ገ㬧卬㜄㼧䠿䚜⓰⺜㱂㉢ⴸ㟯忨㎗嗀ℐⰌ⥴⥂℗䕂㮜㿀㞜㒸✐㝴❂㽂├⭔╈⛟匜ㆀ㬜⋴⋂⯐⫂㧂㕐᨜ボ㮓䔂⇂㰨⥷䷂ㅔς㵟卸Ḩ㹣䴐㱈┨⑜㵢Ⰽ䚂⸄⎟䱤❣䌈㩽䒏䧘㤟吩媲Ⳣ⊰ᚏ声㢈⦏䲈㦂™㖂㺄㶂⍛厂㎰㢢㝜⾂〔㲢☜⯬㓇唋䆲㿢✄†㌂㡂㱟圂㨲㼂㉂㈂⹴㨂⹂㘂⤐⼸㢇啴⭟屈⌐㠂㜿卂⒀ㄜ〲∐⽂㢿崜₯尲⦸㈲㳂㳏宐ᕔ㚥䍔㞈Ἔ㶲㣈㶌⇓䞠ϰᥰ᧴Ⱃ娫伜㝈⋈␜⴨㮭䆲⢂⏤╮䆲⻔㩰ϓ䁟ᔬ㊂∔㇄ᯠ㙒㼔Ԡ㚂⦲㥿䖲ⷧ䶲㳰▂㘔㻬⍜⾲㭤⁲㐘㒢㝤ℂ⡰ⓤ⼍䆔␌⥢ㆤത㭐➻姌㡜㷄ㄼ⤔ㄠ╒㹒㔔⯌〜⒂⥒⏒㘨ᔬ㉤ㅔʰ⅒⨻俜ᒒ㵒㘷䋢⢈㭒⳰㍿勰⇢⃒㸔㌏吔㟘㸴⺼゘↼⠨㦼㣜㊙䐨⹭嗄ᴤ㳠⛼㱩寸㊟䶬⬘᳠≀䜽姒⼄⹲㱴ⅲ㻲↜⹟尠ş䙂㖜㷀㡈╴Ⰲ⢸⠂⌗侜㭴⭂ⓟ問坂㒿彂㋲⺀Ⱀ㵈⳴㓂✜ㅲ㫴⒄Ꮈ➒㾒㞸㡔㔲㉟崲♔☨⭲ⓓ䚐ᜲ⵴♡ែゲ㿂◤⒒☀㯒⑤Ⲳ㌼㋉岪⮝䗉庰౒⪄㩻䱒⪒㦲㋢㖲㺒㸢⭿归㚌⡇䃿䗢⿔ⶒⷬ⡪䀔㯢ⴈ㤛割⹭䱒㒴㰐ᯜ⍬ᒒ≨Ⲍૌ㝀㶴㢠ѐᆤ㵪⑘⣼㓼═㶐B╢㯬䄸ⱴ⤸ⰿ伂☒⮐⸒⨂⸿䘂✸㶜␂㔿市㰂⍴‪。㼿䊸㓟䰪㪀∪㺸ⵈ㓴〗个⨲㻲↲⤗墿子ศᗀ≊Ⅎ㭠⯲⧴㻐㴍噊❽Ɋ㸜∄㐜⢩冪ㅊ㊪㳔㯌㋔⻇͊ゟ䢑䲟䁟ᅜ╮䣊㘋䝋亂㨢㫀ㆂ㶲⊈㻢ⶂ㬢┢⁪⮂ⓒ㒠⡲㽜┪Ⱳ⩲㬈‼㜌⨌㶼Ḉ㾢㧟咜㰼⨈じ㰸゜㚬⋐᭐ಜ㱿嚊㌘≢⭗䤴ᙬ㴄⠷䤴Ẋ▸㮠ፂᶼ㰠᭨⭌⩬㝄Ⱐ᭨◀⭨㦊⥬ㄱ䑐ᖃ䶤㯰ጊ⯍奀㩰᲌⧒め䈊㏨ᘠỌ㊤⍪㌴⯲♒㴐ⱘ㰊㴬ⱼゟ䆬彪㛨㗨ྍ侌⫤⯠Ⓚ⏸›➜ࢤ㵐㱀⡄ðᵃ䅬㴊㗪㜤㘺⦇䏣䭪㌴⼗䝨㝄⬺┐ै์〼㌬⌂㳀−㢔ਠᙀ០ၔᔁ䳊⧴㑂㐠ႇ䳊♠Ꮯᨽ䯣失䈜⒟䶺◿κ㪃巴ટ宺☈㺔į塺 Ǔ奏嵷奲㉔㭈㍷妜㌸⸂㻪㎸㎿呜⢩䆺㱒㴔㏤ㄠƺ⪲㹏妪⚱䇷䋊⍒⚒ↂ❒→㊈⦒⾪♯忔ㆨ㗢㎒㶄⏊㛂⣜㔂⊜㽌㸌╏䊴㙢ℤ⥪㭸㩲◨⤠ᣪ㬂⦺㛀㳪⇀╲ⅺ㹴㛪⶜⬲㎜⧪〒◪⩈⠪㣲㭂㏪⠲㳲ⴜ㟪㫲Ⓜ㨪㸪╷䶫䎭䑒ⱜ㥏咲㔘♜ℯ剤㮠឴⃺㹤⫚㨔㥤ㅿ䓺㺂☢㳺㮪㆒⇊⹄▒㦈㡪㮂㛺㠘⮒㾂㏊㊢⬧届㹪㗰ඤ⚬ⱘ⯟䂴☀⿠◿᳠☤࿺⃀␺㋼⭀▊⌬㧓䱀⦽䩌➊㦬⃈と⑑䜺⿠⨐ᐊ㿬㮴⁀㞴⼒⣪㊺㚜⳪ㅲ⋪㙴㉚⵲⅔Ⱂ㸂⑈㻪㧪㵂〪⣲㙈ⵚⳲ㰪⋲⭚㓂㿪㐐✇䡊⳨㱥Ɋ⹂≊⻈ஐᾚ⁒Ⳍ㍴㩗䣈⃚⎻䷌◤⻚⠜㭢㲲㖄̚ㄋ嵬⚐ᯰጳ奩䛚⺰ウ㢦ㆲ㪒㧚㫊㗚㛢㎲㞪㊼㞲㧊㾲㻺⒢⏢㳒⢚≪⛻䀨෰ᔂ㝄㰼㟜⚊㰼㖢Ⲛ⌤り⒊⃪㚴▗䓠Ꮛ噀᥌㲺㗨✚✂⼚㨒㱚㮐㕲⛪㵲⻪㙚㭲㠒⽲➜㴺⏙奚㠚㐪㵚…㍚㣴㠦⬜㳴⻲ⶀ㏊➦㮀㗒ⵊ⣔㲦⁺㓚❢㒂㏿ʦ㽢㏿ᡴẇ咦ⓢ㟦⊰ُ壺⪦⫊⁯䛊㝒㺦ⰴ㇊⎂㦦㣒㖦ひₚ㡲⋒⤴⠬↻䟊㣨⒜㱦㖚㛛因႓䬚㳀⿂⍗䢩姿ࡆ㋷左✦㏦㟰ᡆ⢑䟝䚲㙤⺲⾥Ệ㊦㶪㚒⵿唷䦂⻊⮲⩠➲㾪⿚㻿嗊℈㥆⧺♐Ⱳ⯿唋䇦⾦⬠Ԡᬊ㪐ỳ䵐バ㺴_䠸㶴Ḋ⮥࿜⎊⑦⢜㖊㢊㝆㫠㶚㥢Ⅶず⥦⑚㉴㼚ⵦ⫪⍦⾐㩚㘚㥺⠒⮜⅚Ⱊⷪ㢀ⓦ㈗怚㯪〦㋦㨪␦㦸⽚⻦㧺♠આ╊ェ䣚⢩䗆㍺❊⌔㑝倜ᣭ功喬Ⲓ⽍帶㎐Ớ⨷凚ⱆ⭒⏆㒈⩆➪♆㏚⧢㹆⨴㑪⇺㚼㕆㞒㱲㔪㤲⼍寙嬈⚶㫨㔄ᬈ↶⽼⍼㒊ㄆ㑰㤆ㄠ࡚⑂㖐⯨ⱚ∂㵦⨚㍦☚⅂㰒⹚␚⨆⽟僲䀂⓲〚ⅈ⍚㭏䠦⠆㫦お㛦【㋏䛴㤪〶ℒㅽᇂ∨㏸̲ⅽ䜪⎜⸨㼪㒟傪⨶ᣆへ⹽夶㳈㈶㟒㝊㕸⛶㈧䗉们࢝僢㦧䧆㇥嗶㨓嗆㍒⎪⺒㏆㛊⽒⼶㵜⯚⣒⢶◬⥆ㇺ㏢㎦⭠㤛孶⽉亶㵀⥖ㄱ䦶㵀ⵖ⓾⋃䲚ⶐئ❆㤄⶚ⴺ㡴㮘㔆➶㑚⌆㾶⬆ぶ✆⭦♚㘨㗐ݲジ㽦䀒⥚⠚⏪㓦␆⨐Ⰶⰲ⫦∲⛦▀K㵶⤪〨⭶⴪❶〉⋂⨨ヶ㼆㱔✲⳶㝲㪔ᢪ⧦ⰶぽ᯶⨛巤⭺╮䶖⢑侟䄤⁆⾥ព㊒㑆ⷆ⳺⮪⺦㜶⤢㙆⦦₆㧬⎒ⶦ㷊♖〶㢚⋱䁦➘ᝄ⢗套䁘㵬㡐ᓭ峠㠄଴㴂♲⣆⒪Ⓠぽᄖ⊪㴼≒◘㠄Ⴐ⿽室㗨ፀ໰ྍ徖㇥伃典ㄮ⫧䶪⿶㷆㓰ざ✶㷚㮲⬖㿆⟚⢆㘴⒆㈖Ⲇ㨖⫸䀷廨⬘ຆㅐ៿᳐㦆◣喆⬭婨㭖㳠㲌Ⳇ⊰ಚ㣖㕢␮⫶㰶㸮⨠̮㻧勆⚪ㄠമ℮⤮㺪≌⑼Ⓤ⎝幮㪏䧚㱆⫢㚦⎲⌖⫺ㆦ㢮ⷢ㶒㳸㼖㲮⎦⨖㪠⪢㾚ⷀ㙪⽖㥼➆㕦ੴ੨〮⁚㎶㋶㾘Ⰽ因ᠫ䭊㠜㪪䀜㑝幮㳃初儶⛃修⬮㓺◚ⴖ⍮₮㟆⢮⛺⒮ㅆ㓒㶦╄Ⲷ◺⑰㽰ᝄ㸬׸▶ブ㳠ㆌᤴၨ㷜㙨ೠǒ㸼㕊▖㸃偎㱮⯮ㄠˋ婽ୗ䅮↚嫎㥮⌶㿶⬶⸢㴖㱎㫰㼶⧊✖Ⱄ⼖⩖㒶㙖⫒⬧䝙䘴ᔒ⍬Ί⾮⣪⧮㏄⒧䠷䬦㢂⇶㳤ᫎ⡫䪬⛎⎲亢わ埶㡎⚦㑎㯆↦⿆⩎㝮Ⱈ㡲⃮㩖⣮㊮⓮❄⍖㱠ࢴめ䌎㯰଎ノ㐶⁤㷌⦎⻶㏮⿒ㄠᖎ◐෈㋠௸㿮↚塸も⡎㪦≆㵮㮎⑖㤻䱖ザ↌㒮㞂ヮ㹎⿎㤴⶿廂⪢㰼‮⌬⎊Ⲋ㵬⓼㛀㿺㫐⦐⓪㜚ⱂ⋖♺⫖㏂㨚㮗伆❦⇖⽦ⵂ㉶⣦ⷖ′㙶㪸㳦ⅶ㰆⪿俖╶ₖ㡊⢖㛴㏊⿢㕺⢲㵊㷈‾Ⳏ⸎䀎ㇴⰎ➬┮⽊⊰ڂ㤖㬮㔖⼮⋺㻊ギ㷎⹆㏎⽮⢔⤎㟎㣮⹖⻏䪶❄⠸㝐そ徆⫮⠌㢎㬾テㅦ⼾㡚Ⳗ㴆㕦㋖㹺㒾⡶㲾⑶⸚∆㹚㧖ㅚ⍂㩶㕚⏖⹶㦾⺸㖾⠗嶾㝚㰦⵶㱔㫂㷲㏬␨㾾㒪ぽᨔҲ⎖⨶㭺⅞㊲◉䫿ᦎ㐩䍞㮽噈൉䧭䙜Ӡᘤ๹崽䮹䃾⎸ܝ䍞㶑䧈ଛࡱ䍝尴ۑ唦␠㴦⒥᭞⫆㇄͞⿽岣䒦㐢㏶⻇᨝仭屐ԠΘ੨᝞Ⱐ὞▴პ〙剈᧼⪐㕍䯑忞⫽哞⎉䰝䊀Ȅʎ⦟埩䆞ⷞ㉮⯞㐛嗳䮽䩾㙿從⻭䚞☠᪐⏑嚐㤞㷨࢞◈ݵ厹乄ᶞ⨄㰨ଞ㮞㊐ᤞ〃兊ㄞ㳤नÊ㮽傞⎘ਸӞ∞⁮㧮㛉䠞㟌ɮ㰡⢑吠᠎⎲䘡㻃徚䦞⫸亣忐ᭃ䏄ㄠຓ囉帡≮㐠᩽ᕤᘡ㐩弡⪒ㅈၴ᳄Ṉᗰ⁣䎘࿥伞㋸击啭䙓嘙傣吠᭱圛͹䔮壘岆䆞䠶䰰喜伵䬒ௌᮥ嚍崀刔Ὅ䎱岓䟕塵凞⩰∫ͳ䔉䢡≮㕤༡㼡Ⱎ㇄ብỎ⒡☴ᬠᲡ㡷䣰᥈᭵倴ڐᦤṀᙫ䏔ᣞ⎹嚡⛛䥭亣冡ⴚ䇸妡□㧸䶡㒆䎡⴮䥼䗊価⟌a⛐ɠࡡㇿѡ⃌㳫䆪Ϝ唭䎽ᶞ㙡╩岠ṡ㳎㉥᩽ ҳ὏䊾ო⃀ᾳ⃁团䃘廲擵◰惎8惞㐧砽䳿㵢惕⏩⛠塋Ӥ⳥㣥栾჊彊竵㥮ਲ᝷ا廽䈻ᠠ䑟繧Ѽ䈩洶ნ炼灱˻砸捫ヴ⇸჈疪⃊呜戼თ擩მ㽞ლ⺠ ₰夂歐岰婠嗀匠ະ寀妰傀冠Ҁ劀徰儬搠徜杠剰卲र຤湰庝∠୐冹楀嬿ᦨ晐孴惐巟᭐嵎䢠ψ拀崐咈欮湖ሜ԰ⵠ冈映ଘథ愄愯䤰ćጲఠ峛ᗸ液Ыᓝ愰崐嚔杗ᣲନ唐嬨偠埢䜐垆樐嚪র尐怐催枌ᒐ嘲ോ樨吠᰹ᄨ奜懍挨岨巟ᚨ嵎䚠ή欐孨垆憈戄֡澲rӆ戄బ⁘ᠨ局හᓸᬖ棟ᜲӠ幌ଊ஝䳨圈榉Ȉ揳ڸ擏ए䆸怩Ԉసྌ探无䠑೨忭ዿ䈸殚৶઀⽀ǂ汋ℰ౿⸄¶䧈࿼બ䟈ଏ䒈ŀԄ慀௼晒摜欰ͨ慂泶ৣ朤କ昵₈喸旽ʸ楅ࠜသ∜ܯ∉ຈ巘⢈ֈ嘞授嗡ሚྈ夈噂洈咤ɠ̖ᮋ▄⨈婪౐偌ᖮᯕ歴惨刃ᙖỊۜ掔撁ᘡᯜ援検ᄽ栈̼ᷤ湚଄݈沰ಉ暬暀ڔൠ崞惸屘А喌⡘຺ൖ楤຺ઠ呈嫜漗⪨滟ᙸ劖歴濸在崫ᔂ枬憖᪪⊨冐፴ⷮ憈擪ຨ⩄抐墎䗨啰΀吠屨呷ᗸ效΢ʔ湈⎸帴ɼ⋴滠@ଐ嚘壨喌ⓘ尿䋘冤曘埠˘嬜滟៘喙ᄰ妘咘妘嵎䜺ݐ呒ၹମ承ၲബ摓䃾暤旸张ఒŐʔĘ圄h呈吘傱䭾愜ขࠒӗ❟⋗⌷⹀揠巫₟Ⲡ我ϰ堿䜺֏侏䛸ິŀĤ垀8⊆ڸ庠埜帻湷ᐘ姿᠈Ũఘ嫒¨ጫ権梠吤坆柨劔ڠ壟攠؂୴懤嫤咘婄噏櫂ࡗᡙ欐嵄埈᳂ᠤ尤岒و奰Ԝ挤催掞杄嬿و冎䐈囙ൈ婩ୈ尚৶È媘ජ潗䳇ૈ宸ࡊ६ŀৈ孟ψ埆Ȉ墈對⊈僫స廜ظ冠ހĸ厜ŀസ唈嬰̈傸弈垳⊸兏⼢߄呑ࠈ嬄堸喚Ȅ妈嶈守唸屼愈場尴圈啕搓⸴婜滟῜ౄ剢䗄咘嗄地刴揿ሲᨤ欰头泂ᶅ懀干߀嶜淜᠘ੌ楰宴൰几氠捑⯠僫̗؀堈Ѐ墶汀墎ੀ吰囮俼մ浈⳸ػૄ澧歴慐兇ᕴ峴搲մ噴塸寿᫒˔岃ମ歴劰彴喜橀༬᳴兰娠ࣔ幐暤媧⢛⑆ł∀喎ߴ刚ఀ定က呩晀劖扼乔嚬慟ᤝ͚ৄ愰彔幷᧔员浐嫔刋ᅴ埢䐬嗔夜Ꮤ哐嫸巊擴呈媔廴劏⺤帗⅘ⷴ峇௴吞ࡀ塔堀屔倰徉橔嶑伔傴様Ք嫏͔兤ސ幘巍Ḭ堬哴曤庂Ь嵴唫攬媰僴傔圬宀央¬嫠应匀妔圀坔⎔夸ޔ偔嵈є嫪ɔ姨晔妫戔剬嘔坴曰䄰徐兇ᣬ哔嫃 ᪭᡾᪮噿♸椩噽噻噽䄎⼆䪃澃掺†ቴ∅ᄏ琠㙳噵♲友㙻噽ᝯ⠦〦〪⮏夬シ慢癶癴™徸䀮㔭掍癳挆⺾ㄤ๼白ᒊ廁癴Ⱶ癱๲(⪌䀡♸ᝥᒌ๴㱼乾๼䠠ᬰሥ+ⱹ๽䄪ٸ熅ᒁ乹爥乳乷๷發(乶⧨⹹乺爪⹳➃⒍⹼⹻⹴ᲈ⹺甁䀣乼梅๾婺๺䠬䠦湺⹿๱⹸๻湿湲乽徺湾㔎湲湻湴䲡湱⒅湿乷⧨⹻Ṵ␨ṹ⹱椬幵䢧⹷厁Ꮉ幺ʫⱾ乹∲ᄌ湻乹癰⹳ṸⲌ㹽乺幾⹾幸ബ幹㹼ⲍ幷䎋幱㹺಄繲湵Ⲏ癷乹㌵癵繻白牼琠๵箇ಆṻ幵繽᝭ᐭ䠦氭椡䀥ᄣᄪ㹽๸熅ųżုų㹸ŵ吧㹶產䅱㜦䅽ᄦž⮻䅻ž䅹Ŵ〣椦ˤ猧㸮䅸䅽湸椭ᐮⅿ)ⅳ⤷#ⅶ⹹䅰乽掀慱ⅾ⾂慶慿⹰廍慴慻慽把ⅲ檄ᅺ慰ⅻⅸ幺夡ᅶ慶幵慸慹ᅰ䅰億㱷ᅰⅽᝯ㑽繶㹷⧥兰ź℩䡴⊇兺兽徵兹兽兴䅻共䅰ㅴ䪄ㅸⅶ箸䠤ᲈੱㅷⅸ䀬煿兼琭⁴⊎煲ㅱᎼ煽ᝯࠢ煳ᅾㄨॱ煶晹ਭ煿ㅿѶ煴ᲈ䨧⑿ṳ繽吸熇ॽㅴŻ戭掂䥾宎⮲䥽ᝣဩ䥹湸䥻㸺大䥵截䥴䀬Ŵ⊂⥳䞋煾⮵⥹␶䀤ॻ繼吰楶ॹحᐡ‧㤥⠤ɹ搩倡屰⤨怠⤥ت⦲楳⥶箱༄ᲇ࠭愋ࠫᐫ愍ᅴ楷⧩᥸䠭᥻᥾慰ㅺ儫๴〤␤栤␠\"ቄՎピԩ⤠ۨɄݣ牄ӨɄ ʲሧ傒ሡ等 ᠢሥ搢ሡᠢሥሢሡਢሡ朡!Ⳍ㣈娣吢ሤਢሢ㍒ሠ⧖⧒ሠ\"棨戫剌坌啤呮ᛢ哬嘵Ⓕ㢯㧬啄唈㣂噳䏧ᜄ֔䄶ġ䄲½孴嗙擥碬嚝⒠Ļ妘䇴㤙᧺ᡦ䒠ɡᚗᢀ䉋嫏ជᢌ簚⑺ȸؔ䐄㪂埢型⒳㢯㤍寎ɲ㩮Ρ㠴唈吣太咪垡㫌咔䉼哾ĲϤǠê囘䆫˄ɞᑺ˘䊼᩼噽䒠Ċ喘䋄ŉ攜嗅ᣜ咳⌄õ䜌呦͢喴版䋩̪呆䃪吨咒⫺啲ͪ咫㥪吶ު噸噪嗺喷導˔囈䏪唙ɖɊ坊囸¦嚊坠ЉҠϊ埲䆘䆊啼圿½尊嚼ᨺ呄䆕嬺唽☎ɵ䚺埒䄆呺κ坐䊥ɺ咅ᤆ喒哺咚唼ᚬ坤哚圪垨慲☋ះ䆑ᚉ樥姹㰓好孿宿㬬᩟杻ᒥ嬒噦┮ᣁ䓀ۜᔮ坖囩媡硇䉥䔢柵娐杽㬺寪扞㰞㭜ვᘻ͜᪚Ǌǚϐ䏿ɺ̑Ĥᑳᙪ䗸䎺㣥ᡓ䄎噾Ȏ
... [48283 more characters cut, run the example to see the whole response]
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
{"type":"response-file-analysis","format":"json","id":"1","results":{"parse":{"files":[{"parsed":"[1,1,1,6,7,0,\"expr\",false,\"x <- 1\"],[1,1,1,1,1,3,\"SYMBOL\",true,\"x\"],[1,1,1,1,3,7,\"expr\",false,\"x\"],[1,3,1,4,2,7,\"LEFT_ASSIGN\",true,\"<-\"],[1,6,1,6,4,5,\"NUM_CONST\",true,\"1\"],[1,6,1,6,5,7,\"expr\",false,\"1\"],[2,1,2,5,16,0,\"expr\",false,\"x + 1\"],[2,1,2,1,10,12,\"SYMBOL\",true,\"x\"],[2,1,2,1,12,16,\"expr\",false,\"x\"],[2,3,2,3,11,16,\"'+'\",true,\"+\"],[2,5,2,5,13,14,\"NUM_CONST\",true,\"1\"],[2,5,2,5,14,16,\"expr\",false,\"1\"]","filePath":"/tmp/tmp-686516-8Xjkx0Bv9RLu-.R"}],".meta":{}},"normalize":{"ast":{"type":"RProject","files":[{"root":{"type":"RExpressionList","children":[{"type":"RBinaryOp","location":[1,3,1,4],"lhs":{"type":"RSymbol","location":[1,1,1,1],"content":"x","lexeme":"x","info":{"fullRange":[1,1,1,1],"adToks":[],"id":0,"parent":2,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-686516-8Xjkx0Bv9RLu-.R"}},"rhs":{"location":[1,6,1,6],"lexeme":"1","info":{"fullRange":[1,6,1,6],"adToks":[],"id":1,"parent":2,"role":"bin-r","index":1,"nest":0,"file":"/tmp/tmp-686516-8Xjkx0Bv9RLu-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,1,1,6],"adToks":[],"id":2,"parent":6,"nest":0,"file":"/tmp/tmp-686516-8Xjkx0Bv9RLu-.R","index":0,"role":"el-c"}},{"type":"RBinaryOp","location":[2,3,2,3],"lhs":{"type":"RSymbol","location":[2,1,2,1],"content":"x","lexeme":"x","info":{"fullRange":[2,1,2,1],"adToks":[],"id":3,"parent":5,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-686516-8Xjkx0Bv9RLu-.R"}},"rhs":{"location":[2,5,2,5],"lexeme":"1","info":{"fullRange":[2,5,2,5],"adToks":[],"id":4,"parent":5,"role":"bin-r","index":1,"nest":0,"file":"/tmp/tmp-686516-8Xjkx0Bv9RLu-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"operator":"+","lexeme":"+","info":{"fullRange":[2,1,2,5],"adToks":[],"id":5,"parent":6,"nest":0,"file":"/tmp/tmp-686516-8Xjkx0Bv9RLu-.R","index":1,"role":"el-c"}}],"info":{"adToks":[],"id":6,"nest":0,"file":"/tmp/tmp-686516-8Xjkx0Bv9RLu-.R","role":"root","index":0}},"filePath":"/tmp/tmp-686516-8Xjkx0Bv9RLu-.R"}],"info":{"id":7}},".meta":{}},"dataflow":{"unknownReferences":[],"in":[{"nodeId":2,"name":"<-","type":2},{"nodeId":5,"name":"+","type":2}],"out":[{"nodeId":0,"name":"x","type":4,"definedAt":2,"value":[1]}],"environment":{"level":0,"current":{"id":2317,"parent":"<BuiltInEnvironment>","memory":[["x",[{"nodeId":0,"name":"x","type":4,"definedAt":2,"value":[1]}]],["#sink:output",[{"nodeId":5,"name":"#sink:output","type":4,"definedAt":5,"cds":[]}]]],"globalEnv":true}},"graph":{"rootVertices":[1,0,2,3,4,5],"vertexInformation":[[1,{"tag":"value","id":1}],[0,{"tag":"vdef","id":0,"source":[1]}],[2,{"tag":"fcall","id":2,"name":"<-","onlyBuiltin":true,"args":[{"nodeId":0,"type":32},{"nodeId":1,"type":32}],"origin":["builtin:assign"]}],[3,{"tag":"use","id":3}],[4,{"tag":"value","id":4}],[5,{"tag":"fcall","id":5,"name":"+","onlyBuiltin":true,"args":[{"nodeId":3,"type":32},{"nodeId":4,"type":32}],"origin":["builtin:d"]}]],"edgeInformation":[[2,[[1,{"types":65}],[0,{"types":72}],["built-in:<-",{"types":5}],[3,{"types":4096}]]],[1,[[0,{"types":4096}]]],[0,[[2,{"types":4098}],[1,{"types":2}]]],[5,[[3,{"types":65}],[4,{"types":65}],["built-in:+",{"types":5}]]],[3,[[0,{"types":1}],[4,{"types":4096}]]],[4,[[5,{"types":4096}]]]],"_unknownSideEffects":[],"_ambientAccess":[[5,{"reads":["#options","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}]]},"entryPoint":2,"cfgEntry":1,"exitPoints":[{"type":0,"nodeId":5}],"hooks":[],".meta":{}}}}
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
{"type":"response-slice","id":"2","results":{"slice":{"timesHitThreshold":0,"result":[3,0,2,1],"slicedFor":[3,3],"freeNames":[],".meta":{}},"reconstruct":{"code":"x <- 1\nx","files":[{"path":"/tmp/tmp-686516-8Xjkx0Bv9RLu-.R","code":"x <- 1\nx"}],"linesWithAutoSelected":0,".meta":{}}}}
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
{"type":"response-file-analysis","format":"json","id":"1","results":{"parse":{"files":[{"parsed":"[1,1,1,15,10,0,\"expr\",false,\"library(ggplot)\"],[1,1,1,7,1,3,\"SYMBOL_FUNCTION_CALL\",true,\"library\"],[1,1,1,7,3,10,\"expr\",false,\"library\"],[1,8,1,8,2,10,\"'('\",true,\"(\"],[1,9,1,14,4,6,\"SYMBOL\",true,\"ggplot\"],[1,9,1,14,6,10,\"expr\",false,\"ggplot\"],[1,15,1,15,5,10,\"')'\",true,\")\"],[2,1,2,14,23,0,\"expr\",false,\"library(dplyr)\"],[2,1,2,7,14,16,\"SYMBOL_FUNCTION_CALL\",true,\"library\"],[2,1,2,7,16,23,\"expr\",false,\"library\"],[2,8,2,8,15,23,\"'('\",true,\"(\"],[2,9,2,13,17,19,\"SYMBOL\",true,\"dplyr\"],[2,9,2,13,19,23,\"expr\",false,\"dplyr\"],[2,14,2,14,18,23,\"')'\",true,\")\"],[3,1,3,14,36,0,\"expr\",false,\"library(readr)\"],[3,1,3,7,27,29,\"SYMBOL_FUNCTION_CALL\",true,\"library\"],[3,1,3,7,29,36,\"expr\",false,\"library\"],[3,8,3,8,28,36,\"'('\",true,\"(\"],[3,9,3,13,30,32,\"SYMBOL\",true,\"readr\"],[3,9,3,13,32,36,\"expr\",false,\"readr\"],[3,14,3,14,31,36,\"')'\",true,\")\"],[5,1,5,25,42,-59,\"COMMENT\",true,\"# read data with read_csv\"],[6,1,6,28,59,0,\"expr\",false,\"data <- read_csv('data.csv')\"],[6,1,6,4,45,47,\"SYMBOL\",true,\"data\"],[6,1,6,4,47,59,\"expr\",false,\"data\"],[6,6,6,7,46,59,\"LEFT_ASSIGN\",true,\"<-\"],[6,9,6,28,57,59,\"expr\",false,\"read_csv('data.csv')\"],[6,9,6,16,48,50,\"SYMBOL_FUNCTION_CALL\",true,\"read_csv\"],[6,9,6,16,50,57,\"expr\",false,\"read_csv\"],[6,17,6,17,49,57,\"'('\",true,\"(\"],[6,18,6,27,51,53,\"STR_CONST\",true,\"'data.csv'\"],[6,18,6,27,53,57,\"expr\",false,\"'data.csv'\"],[6,28,6,28,52,57,\"')'\",true,\")\"],[7,1,7,30,76,0,\"expr\",false,\"data2 <- read_csv('data2.csv')\"],[7,1,7,5,62,64,\"SYMBOL\",true,\"data2\"],[7,1,7,5,64,76,\"expr\",false,\"data2\"],[7,7,7,8,63,76,\"LEFT_ASSIGN\",true,\"<-\"],[7,10,7,30,74,76,\"expr\",false,\"read_csv('data2.csv')\"],[7,10,7,17,65,67,\"SYMBOL_FUNCTION_CALL\",true,\"read_csv\"],[7,10,7,17,67,74,\"expr\",false,\"read_csv\"],[7,18,7,18,66,74,\"'('\",true,\"(\"],[7,19,7,29,68,70,\"STR_CONST\",true,\"'data2.csv'\"],[7,19,7,29,70,74,\"expr\",false,\"'data2.csv'\"],[7,30,7,30,69,74,\"')'\",true,\")\"],[9,1,9,17,98,0,\"expr\",false,\"m <- mean(data$x)\"],[9,1,9,1,81,83,\"SYMBOL\",true,\"m\"],[9,1,9,1,83,98,\"expr\",false,\"m\"],[9,3,9,4,82,98,\"LEFT_ASSIGN\",true,\"<-\"],[9,6,9,17,96,98,\"expr\",false,\"mean(data$x)\"],[9,6,9,9,84,86,\"SYMBOL_FUNCTION_CALL\",true,\"mean\"],[9,6,9,9,86,96,\"expr\",false,\"mean\"],[9,10,9,10,85,96,\"'('\",true,\"(\"],[9,11,9,16,91,96,\"expr\",false,\"data$x\"],[9,11,9,14,87,89,\"SYMBOL\",true,\"data\"],[9,11,9,14,89,91,\"expr\",false,\"data\"],[9,15,9,15,88,91,\"'$'\",true,\"$\"],[9,16,9,16,90,91,\"SYMBOL\",true,\"x\"],[9,17,9,17,92,96,\"')'\",true,\")\"],[10,1,10,8,110,0,\"expr\",false,\"print(m)\"],[10,1,10,5,101,103,\"SYMBOL_FUNCTION_CALL\",true,\"print\"],[10,1,10,5,103,110,\"expr\",false,\"print\"],[10,6,10,6,102,110,\"'('\",true,\"(\"],[10,7,10,7,104,106,\"SYMBOL\",true,\"m\"],[10,7,10,7,106,110,\"expr\",false,\"m\"],[10,8,10,8,105,110,\"')'\",true,\")\"],[12,1,14,20,158,0,\"expr\",false,\"data %>%\\n\\tggplot(aes(x = x, y = y)) +\\n\\tgeom_point()\"],[12,1,13,33,149,158,\"expr\",false,\"data %>%\\n\\tggplot(aes(x = x, y = y))\"],[12,1,12,4,116,118,\"SYMBOL\",true,\"data\"],[12,1,12,4,118,149,\"expr\",false,\"data\"],[12,6,12,8,117,149,\"SPECIAL\",true,\"%>%\"],[13,9,13,33,147,149,\"expr\",false,\"ggplot(aes(x = x, y = y))\"],[13,9,13,14,120,122,\"SYMBOL_FUNCTION_CALL\",true,\"ggplot\"],[13,9,13,14,122,147,\"expr\",false,\"ggplot\"],[13,15,13,15,121,147,\"'('\",true,\"(\"],[13,16,13,32,142,147,\"expr\",false,\"aes(x = x, y = y)\"],[13,16,13,18,123,125,\"SYMBOL_FUNCTION_CALL\",true,\"aes\"],[13,16,13,18,125,142,\"expr\",false,\"aes\"],[13,19,13,19,124,142,\"'('\",true,\"(\"],[13,20,13,20,126,142,\"SYMBOL_SUB\",true,\"x\"],[13,22,13,22,127,142,\"EQ_SUB\",true,\"=\"],[13,24,13,24,128,130,\"SYMBOL\",true,\"x\"],[13,24,13,24,130,142,\"expr\",false,\"x\"],[13,25,13,25,129,142,\"','\",true,\",\"],[13,27,13,27,134,142,\"SYMBOL_SUB\",true,\"y\"],[13,29,13,29,135,142,\"EQ_SUB\",true,\"=\"],[13,31,13,31,136,138,\"SYMBOL\",true,\"y\"],[13,31,13,31,138,142,\"expr\",false,\"y\"],[13,32,13,32,137,142,\"')'\",true,\")\"],[13,33,13,33,143,147,\"')'\",true,\")\"],[13,35,13,35,148,158,\"'+'\",true,\"+\"],[14,9,14,20,156,158,\"expr\",false,\"geom_point()\"],[14,9,14,18,151,153,\"SYMBOL_FUNCTION_CALL\",true,\"geom_point\"],[14,9,14,18,153,156,\"expr\",false,\"geom_point\"],[14,19,14,19,152,156,\"'('\",true,\"(\"],[14,20,14,20,154,156,\"')'\",true,\")\"],[16,1,16,22,184,0,\"expr\",false,\"plot(data2$x, data2$y)\"],[16,1,16,4,163,165,\"SYMBOL_FUNCTION_CALL\",true,\"plot\"],[16,1,16,4,165,184,\"expr\",false,\"plot\"],[16,5,16,5,164,184,\"'('\",true,\"(\"],[16,6,16,12,170,184,\"expr\",false,\"data2$x\"],[16,6,16,10,166,168,\"SYMBOL\",true,\"data2\"],[16,6,16,10,168,170,\"expr\",false,\"data2\"],[16,11,16,11,167,170,\"'$'\",true,\"$\"],[16,12,16,12,169,170,\"SYMBOL\",true,\"x\"],[16,13,16,13,171,184,\"','\",true,\",\"],[16,15,16,21,179,184,\"expr\",false,\"data2$y\"],[16,15,16,19,175,177,\"SYMBOL\",true,\"data2\"],[16,15,16,19,177,179,\"expr\",false,\"data2\"],[16,20,16,20,176,179,\"'$'\",true,\"$\"],[16,21,16,21,178,179,\"SYMBOL\",true,\"y\"],[16,22,16,22,180,184,\"')'\",true,\")\"],[17,1,17,24,209,0,\"expr\",false,\"points(data2$x, data2$y)\"],[17,1,17,6,188,190,\"SYMBOL_FUNCTION_CALL\",true,\"points\"],[17,1,17,6,190,209,\"expr\",false,\"points\"],[17,7,17,7,189,209,\"'('\",true,\"(\"],[17,8,17,14,195,209,\"expr\",false,\"data2$x\"],[17,8,17,12,191,193,\"SYMBOL\",true,\"data2\"],[17,8,17,12,193,195,\"expr\",false,\"data2\"],[17,13,17,13,192,195,\"'$'\",true,\"$\"],[17,14,17,14,194,195,\"SYMBOL\",true,\"x\"],[17,15,17,15,196,209,\"','\",true,\",\"],[17,17,17,23,204,209,\"expr\",false,\"data2$y\"],[17,17,17,21,200,202,\"SYMBOL\",true,\"data2\"],[17,17,17,21,202,204,\"expr\",false,\"data2\"],[17,22,17,22,201,204,\"'$'\",true,\"$\"],[17,23,17,23,203,204,\"SYMBOL\",true,\"y\"],[17,24,17,24,205,209,\"')'\",true,\")\"],[19,1,19,20,235,0,\"expr\",false,\"print(mean(data2$k))\"],[19,1,19,5,215,217,\"SYMBOL_FUNCTION_CALL\",true,\"print\"],[19,1,19,5,217,235,\"expr\",false,\"print\"],[19,6,19,6,216,235,\"'('\",true,\"(\"],[19,7,19,19,230,235,\"expr\",false,\"mean(data2$k)\"],[19,7,19,10,218,220,\"SYMBOL_FUNCTION_CALL\",true,\"mean\"],[19,7,19,10,220,230,\"expr\",false,\"mean\"],[19,11,19,11,219,230,\"'('\",true,\"(\"],[19,12,19,18,225,230,\"expr\",false,\"data2$k\"],[19,12,19,16,221,223,\"SYMBOL\",true,\"data2\"],[19,12,19,16,223,225,\"expr\",false,\"data2\"],[19,17,19,17,222,225,\"'$'\",true,\"$\"],[19,18,19,18,224,225,\"SYMBOL\",true,\"k\"],[19,19,19,19,226,230,\"')'\",true,\")\"],[19,20,19,20,231,235,\"')'\",true,\")\"]","filePath":"/tmp/tmp-686516-4Lgn5rA6dIz5-.R"}],".meta":{}},"normalize":{"ast":{"type":"RProject","files":[{"root":{"type":"RExpressionList","children":[{"type":"RFunctionCall","named":true,"location":[1,1,1,7],"lexeme":"library","functionName":{"type":"RSymbol","location":[1,1,1,7],"content":"library","lexeme":"library","info":{"fullRange":[1,1,1,15],"adToks":[],"id":0,"parent":3,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-686516-4Lgn5rA6dIz5-.R"}},"arguments":[{"type":"RArgument","location":[1,9,1,14],"lexeme":"ggplot","value":{"type":"RSymbol","location":[1,9,1,14],"content":"ggplot","lexeme":"ggplot","info":{"fullRange":[1,9,1,14],"adToks":[],"id":1,"parent":2,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-686516-4Lgn5rA6dIz5-.R"}},"info":{"fullRange":[1,9,1,14],"adToks":[],"id":2,"parent":3,"nest":0,"file":"/tmp/tmp-686516-4Lgn5rA6dIz5-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[1,1,1,15],"adToks":[],"id":3,"parent":90,"nest":0,"file":"/tmp/tmp-686516-4Lgn5rA6dIz5-.R","index":0,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[2,1,2,7],"lexeme":"library","functionName":{"type":"RSymbol","location":[2,1,2,7],"content":"library","lexeme":"library","info":{"fullRange":[2,1,2,14],"adToks":[],"id":4,"parent":7,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-686516-4Lgn5rA6dIz5-.R"}},"arguments":[{"type":"RArgument","location":[2,9,2,13],"lexeme":"dplyr","value":{"type":"RSymbol","location":[2,9,2,13],"content":"dplyr","lexeme":"dplyr","info":{"fullRange":[2,9,2,13],"adToks":[],"id":5,"parent":6,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-686516-4Lgn5rA6dIz5-.R"}},"info":{"fullRange":[2,9,2,13],"adToks":[],"id":6,"parent":7,"nest":0,"file":"/tmp/tmp-686516-4Lgn5rA6dIz5-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[2,1,2,14],"adToks":[],"id":7,"parent":90,"nest":0,"file":"/tmp/tmp-686516-4Lgn5rA6dIz5-.R","index":1,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[3,1,3,7],"lexeme":"library","functionName":{"type":"RSymbol","location":[3,1,3,7],"content":"library","lexeme":"library","info":{"fullRange":[3,1,3,14],"adToks":[],"id":8,"parent":11,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-686516-4Lgn5rA6dIz5-.R"}},"arguments":[{"type":"RArgument","location":[3,9,3,13],"lexeme":"readr","value":{"type":"RSymbol","location":[3,9,3,13],"content":"readr","lexeme":"readr","info":{"fullRange":[3,9,3,13],"adToks":[],"id":9,"parent":10,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-686516-4Lgn5rA6dIz5-.R"}},"info":{"fullRange":[3,9,3,13],"adToks":[],"id":10,"parent":11,"nest":0,"file":"/tmp/tmp-686516-4Lgn5rA6dIz5-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[3,1,3,14],"adToks":[],"id":11,"parent":90,"nest":0,"file":"/tmp/tmp-686516-4Lgn5rA6dIz5-.R","index":2,"role":"el-c"}},{"type":"RBinaryOp","location":[6,6,6,7],"lhs":{"type":"RSymbol","location":[6,1,6,4],"content":"data","lexeme":"data","info":{"fullRange":[6,1,6,4],"adToks":[],"id":12,"parent":17,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-686516-4Lgn5rA6dIz5-.R"}},"rhs":{"type":"RFunctionCall","named":true,"location":[6,9,6,16],"lexeme":"read_csv","functionName":{"type":"RSymbol","location":[6,9,6,16],"content":"read_csv","lexeme":"read_csv","info":{"fullRange":[6,9,6,28],"adToks":[],"id":13,"parent":16,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-686516-4Lgn5rA6dIz5-.R"}},"arguments":[{"type":"RArgument","location":[6,18,6,27],"lexeme":"'data.csv'","value":{"type":"RString","location":[6,18,6,27],"content":{"str":"data.csv","quotes":"'"},"lexeme":"'data.csv'","info":{"fullRange":[6,18,6,27],"adToks":[],"id":14,"parent":15,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-686516-4Lgn5rA6dIz5-.R"}},"info":{"fullRange":[6,18,6,27],"adToks":[],"id":15,"parent":16,"nest":0,"file":"/tmp/tmp-686516-4Lgn5rA6dIz5-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[6,9,6,28],"adToks":[],"id":16,"parent":17,"nest":0,"file":"/tmp/tmp-686516-4Lgn5rA6dIz5-.R","index":1,"role":"bin-r"}},"operator":"<-","lexeme":"<-","info":{"fullRange":[6,1,6,28],"adToks":[{"type":"RComment","location":[5,1,5,25],"lexeme":"# read data with read_csv","info":{"fullRange":[6,1,6,28],"adToks":[]}}],"id":17,"parent":90,"nest":0,"file":"/tmp/tmp-686516-4Lgn5rA6dIz5-.R","index":3,"role":"el-c"}},{"type":"RBinaryOp","location":[7,7,7,8],"lhs":{"type":"RSymbol","location":[7,1,7,5],"content":"data2","lexeme":"data2","info":{"fullRange":[7,1,7,5],"adToks":[],"id":18,"parent":23,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-686516-4Lgn5rA6dIz5-.R"}},"rhs":{"type":"RFunctionCall","named":true,"location":[7,10,7,17],"lexeme":"read_csv","functionName":{"type":"RSymbol","location":[7,10,7,17],"content":"read_csv","lexeme":"read_csv","info":{"fullRange":[7,10,7,30],"adToks":[],"id":19,"parent":22,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-686516-4Lgn5rA6dIz5-.R"}},"arguments":[{"type":"RArgument","location":[7,19,7,29],"lexeme":"'data2.csv'","value":{"type":"RString","location":[7,19,7,29],"content":{"str":"data2.csv","quotes":"'"},"lexeme":"'data2.csv'","info":{"fullRange":[7,19,7,29],"adToks":[],"id":20,"parent":21,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-686516-4Lgn5rA6dIz5-.R"}},"info":{"fullRange":[7,19,7,29],"adToks":[],"id":21,"parent":22,"nest":0,"file":"/tmp/tmp-686516-4Lgn5rA6dIz5-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[7,10,7,30],"adToks":[],"id":22,"parent":23,"nest":0,"file":"/tmp/tmp-686516-4Lgn5rA6dIz5-.R","index":1,"role":"bin-r"}},"operator":"<-","lexeme":"<-","info":{"fullRange":[7,1,7,30],"adToks":[],"id":23,"parent":90,"nest":0,"file":"/tmp/tmp-686516-4Lgn5rA6dIz5-.R","index":4,"role":"el-c"}},{"type":"RBinaryOp","location":[9,3,9,4],"lhs":{"type":"RSymbol","location":[9,1,9,1],"content":"m","lexeme":"m","info":{"fullRange":[9,1,9,1],"adToks":[],"id":24,"parent":32,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-686516-4Lgn5rA6dIz5-.R"}},"rhs":{"type":"RFunctionCall","named":true,"location":[9,6,9,9],"lexeme":"mean","functionName":{"type":"RSymbol","location":[9,6,9,9],"content":"mean","lexeme":"mean","info":{"fullRange":[9,6,9,17],"adToks":[],"id":25,"parent":31,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-686516-4Lgn5rA6dIz5-.R"}},"arguments":[{"type":"RArgument","location":[9,11,9,16],"lexeme":"data$x","value":{"type":"RAccess","location":[9,15,9,15],"lexeme":"$","accessed":{"type":"RSymbol","location":[9,11,9,14],"content":"data","lexeme":"data","info":{"fullRange":[9,11,9,14],"adToks":[],"id":26,"parent":29,"role":"acc","index":0,"nest":0,"file":"/tmp/tmp-686516-4Lgn5rA6dIz5-.R"}},"operator":"$","access":[{"type":"RArgument","location":[9,16,9,16],"lexeme":"x","value":{"type":"RSymbol","location":[9,16,9,16],"content":"x","lexeme":"x","info":{"fullRange":[9,16,9,16],"adToks":[],"id":27,"parent":28,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-686516-4Lgn5rA6dIz5-.R"}},"info":{"fullRange":[9,16,9,16],"adToks":[],"id":28,"parent":29,"nest":0,"file":"/tmp/tmp-686516-4Lgn5rA6dIz5-.R","index":1,"role":"idx-acc"}}],"info":{"fullRange":[9,11,9,16],"adToks":[],"id":29,"parent":30,"nest":0,"file":"/tmp/tmp-686516-4Lgn5rA6dIz5-.R","index":0,"role":"arg-v"}},"info":{"fullRange":[9,11,9,16],"adToks":[],"id":30,"parent":31,"nest":0,"file":"/tmp/tmp-686516-4Lgn5rA6dIz5-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[9,6,9,17],"adToks":[],"id":31,"parent":32,"nest":0,"file":"/tmp/tmp-686516-4Lgn5rA6dIz5-.R","index":1,"role":"bin-r"}},"operator":"<-","lexeme":"<-","info":{"fullRange":[9,1,9,17],"adToks":[],"id":32,"parent":90,"nest":0,"file":"/tmp/tmp-686516-4Lgn5rA6dIz5-.R","index":5,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[10,1,10,5],"lexeme":"print","functionName":{"type":"RSymbol","location":[10,1,10,5],"content":"print","lexeme":"print","info":{"fullRange":[10,1,10,8],"adToks":[],"id":33,"parent":36,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-686516-4Lgn5rA6dIz5-.R"}},"arguments":[{"type":"RArgument","location":[10,7,10,7],"lexeme":"m","value":{"type":"RSymbol","location":[10,7,10,7],"content":"m","lexeme":"m","info":{"fullRange":[10,7,10,7],"adToks":[],"id":34,"parent":35,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-686516-4Lgn5rA6dIz5-.R"}},"info":{"fullRange":[10,7,10,7],"adToks":[],"id":35,"parent":36,"nest":0,"file":"/tmp/tmp-686516-4Lgn5rA6dIz5-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[10,1,10,8],"adToks":[],"id":36,"parent":90,"nest":0,"file":"/tmp/tmp-686516-4Lgn5rA6dIz5-.R","index":6,"role":"el-c"}},{"type":"RBinaryOp","location":[13,35,13,35],"lhs":{"type":"RFunctionCall","named":true,"infixSpecial":true,"lexeme":"data %>%\n\tggplot(aes(x = x, y = y))","location":[12,6,12,8],"functionName":{"type":"RSymbol","location":[12,6,12,8],"lexeme":"%>%","content":"%>%","info":{"id":37,"parent":52,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-686516-4Lgn5rA6dIz5-.R"}},"arguments":[{"type":"RArgument","location":[12,1,12,4],"value":{"type":"RSymbol","location":[12,1,12,4],"content":"data","lexeme":"data","info":{"fullRange":[12,1,12,4],"adToks":[],"id":38,"parent":39,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-686516-4Lgn5rA6dIz5-.R"}},"lexeme":"data","info":{"id":39,"parent":52,"nest":0,"file":"/tmp/tmp-686516-4Lgn5rA6dIz5-.R","index":1,"role":"call-arg"}},{"type":"RArgument","location":[13,9,13,14],"value":{"type":"RFunctionCall","named":true,"location":[13,9,13,14],"lexeme":"ggplot","functionName":{"type":"RSymbol","location":[13,9,13,14],"content":"ggplot","lexeme":"ggplot","info":{"fullRange":[13,9,13,33],"adToks":[],"id":40,"parent":50,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-686516-4Lgn5rA6dIz5-.R"}},"arguments":[{"type":"RArgument","location":[13,16,13,32],"lexeme":"aes(x = x, y = y)","value":{"type":"RFunctionCall","named":true,"location":[13,16,13,18],"lexeme":"aes","functionName":{"type":"RSymbol","location":[13,16,13,18],"content":"aes","lexeme":"aes","info":{"fullRange":[13,16,13,32],"adToks":[],"id":41,"parent":48,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-686516-4Lgn5rA6dIz5-.R"}},"arguments":[{"type":"RArgument","location":[13,20,13,20],"lexeme":"x","name":{"type":"RSymbol","location":[13,20,13,20],"content":"x","lexeme":"x","info":{"fullRange":[13,20,13,20],"adToks":[],"id":42,"parent":44,"role":"arg-n","index":0,"nest":0,"file":"/tmp/tmp-686516-4Lgn5rA6dIz5-.R"}},"value":{"type":"RSymbol","location":[13,24,13,24],"content":"x","lexeme":"x","info":{"fullRange":[13,24,13,24],"adToks":[],"id":43,"parent":44,"role":"arg-v","index":1,"nest":0,"file":"/tmp/tmp-686516-4Lgn5rA6dIz5-.R"}},"info":{"fullRange":[13,20,13,20],"adToks":[],"id":44,"parent":48,"nest":0,"file":"/tmp/tmp-686516-4Lgn5rA6dIz5-.R","index":1,"role":"call-arg"}},{"type":"RArgument","location":[13,27,13,27],"lexeme":"y","name":{"type":"RSymbol","location":[13,27,13,27],"content":"y","lexeme":"y","info":{"fullRange":[13,27,13,27],"adToks":[],"id":45,"parent":47,"role":"arg-n","index":0,"nest":0,"file":"/tmp/tmp-686516-4Lgn5rA6dIz5-.R"}},"value":{"type":"RSymbol","location":[13,31,13,31],"content":"y","lexeme":"y","info":{"fullRange":[13,31,13,31],"adToks":[],"id":46,"parent":47,"role":"arg-v","index":1,"nest":0,"file":"/tmp/tmp-686516-4Lgn5rA6dIz5-.R"}},"info":{"fullRange":[13,27,13,27],"adToks":[],"id":47,"parent":48,"nest":0,"file":"/tmp/tmp-686516-4Lgn5rA6dIz5-.R","index":2,"role":"call-arg"}}],"info":{"fullRange":[13,16,13,32],"adToks":[],"id":48,"parent":49,"nest":0,"file":"/tmp/tmp-686516-4Lgn5rA6dIz5-.R","index":0,"role":"arg-v"}},"info":{"fullRange":[13,16,13,32],"adToks":[],"id":49,"parent":50,"nest":0,"file":"/tmp/tmp-686516-4Lgn5rA6dIz5-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[13,9,13,33],"adToks":[],"id":50,"parent":51,"nest":0,"file":"/tmp/tmp-686516-4Lgn5rA6dIz5-.R","index":0,"role":"arg-v"}},"lexeme":"ggplot","info":{"id":51,"parent":52,"nest":0,"file":"/tmp/tmp-686516-4Lgn5rA6dIz5-.R","index":2,"role":"call-arg"}}],"info":{"adToks":[],"id":52,"parent":55,"nest":0,"file":"/tmp/tmp-686516-4Lgn5rA6dIz5-.R","role":"bin-l"}},"rhs":{"type":"RFunctionCall","named":true,"location":[14,9,14,18],"lexeme":"geom_point","functionName":{"type":"RSymbol","location":[14,9,14,18],"content":"geom_point","lexeme":"geom_point","info":{"fullRange":[14,9,14,20],"adToks":[],"id":53,"parent":54,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-686516-4Lgn5rA6dIz5-.R"}},"arguments":[],"info":{"fullRange":[14,9,14,20],"adToks":[],"id":54,"parent":55,"nest":0,"file":"/tmp/tmp-686516-4Lgn5rA6dIz5-.R","index":1,"role":"bin-r"}},"operator":"+","lexeme":"+","info":{"fullRange":[12,1,14,20],"adToks":[],"id":55,"parent":90,"nest":0,"file":"/tmp/tmp-686516-4Lgn5rA6dIz5-.R","index":7,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[16,1,16,4],"lexeme":"plot","functionName":{"type":"RSymbol","location":[16,1,16,4],"content":"plot","lexeme":"plot","info":{"fullRange":[16,1,16,22],"adToks":[],"id":56,"parent":67,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-686516-4Lgn5rA6dIz5-.R"}},"arguments":[{"type":"RArgument","location":[16,6,16,12],"lexeme":"data2$x","value":{"type":"RAccess","location":[16,11,16,11],"lexeme":"$","accessed":{"type":"RSymbol","location":[16,6,16,10],"content":"data2","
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
