_<span title="an overview of flowR's interface">Generated</span> from '[wiki-interface.ts](https://github.com/flowr-analysis/flowr/tree/main/src/documentation/wiki-interface.ts "src/documentation/wiki-interface.ts")' on 2026-12-25, 06:57:30 UTC (v2.17.23, R v4.6.2), do not edit directly._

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

To work with the <a href="https://github.com/flowr-analysis/flowr/tree/main/src/config.ts#L165"><code>FlowrConfig</code></a> you can use the provided helper objects alongside its methods like
<a href="https://github.com/flowr-analysis/flowr/tree/main/src/config.ts#L1046"><code><span title="Creates a new flowr config that has the updated values.">FlowrConfig::<b>amend</b></span></code></a>.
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
  | `replacement` | A comfortable way to specify replacement functions like `$<-` or `names<-`. They are named by the getter, so `names` registers `names<-`, which R runs for `names(x) <<- v` as well. | `{ type: 'replacement', names: ['[', '[['] }` |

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
> make sure to call <code><a href="https://github.com/flowr-analysis/flowr/tree/main/src/r-bridge/shell.ts#L316"><span title="Close the current R session, makes the object effectively invalid (can no longer be reopened etc.)">RShell::<i>close</i></span></a>()</code> when you are done.

You can start a new "session" by constructing a new object with <code>new <a href="https://github.com/flowr-analysis/flowr/tree/main/src/r-bridge/shell.ts#L133"><span title="The RShell represents an interactive session with the R interpreter. You can configure it by RShellOptions . At the moment we are using a live R session (and not networking etc.) to communicate with R easily, which allows us to install packages etc. However, this might and probably will change in the future (leaving this as a legacy mode :D)">RShell</span></a>()</code>.

However, there are several options that may be of interest 
(e.g., to automatically revive the shell in case of errors or to control the name location of the R process on the system).

With a shell object (let's call it `shell`), you can execute R code by using <a href="https://github.com/flowr-analysis/flowr/tree/main/src/r-bridge/shell.ts#L197"><code><span title="sends the given command directly to the current R session will not do anything to alter input markers!">RShell::<i>sendCommand</i></span></code></a>,
for example <code>shell.<a href="https://github.com/flowr-analysis/flowr/tree/main/src/r-bridge/shell.ts#L197"><span title="sends the given command directly to the current R session will not do anything to alter input markers!">sendCommand</span></a>("1 + 1")</code>.
However, this does not return anything, so if you want to collect the output of your command, use
<a href="https://github.com/flowr-analysis/flowr/tree/main/src/r-bridge/shell.ts#L277"><code><span title="Send a command and collect the output">RShell::<i>sendCommandWithOutput</i></span></code></a> instead.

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
{"type":"response-file-analysis","format":"json","id":"1","results":{"parse":{"files":[{"parsed":"[1,1,1,6,7,0,\"expr\",false,\"x <- 1\"],[1,1,1,1,1,3,\"SYMBOL\",true,\"x\"],[1,1,1,1,3,7,\"expr\",false,\"x\"],[1,3,1,4,2,7,\"LEFT_ASSIGN\",true,\"<-\"],[1,6,1,6,4,5,\"NUM_CONST\",true,\"1\"],[1,6,1,6,5,7,\"expr\",false,\"1\"],[2,1,2,5,16,0,\"expr\",false,\"x + 1\"],[2,1,2,1,10,12,\"SYMBOL\",true,\"x\"],[2,1,2,1,12,16,\"expr\",false,\"x\"],[2,3,2,3,11,16,\"'+'\",true,\"+\"],[2,5,2,5,13,14,\"NUM_CONST\",true,\"1\"],[2,5,2,5,14,16,\"expr\",false,\"1\"]","filePath":"/tmp/tmp-2488171-oH4y67JTWHNN-.R"}],".meta":{}},"normalize":{"ast":{"type":"RProject","files":[{"root":{"type":"RExpressionList","children":[{"type":"RBinaryOp","location":[1,3,1,4],"lhs":{"type":"RSymbol","location":[1,1,1,1],"content":"x","lexeme":"x","info":{"fullRange":[1,1,1,1],"adToks":[],"id":0,"parent":2,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-2488171-oH4y67JTWHNN-.R"}},"rhs":{"location":[1,6,1,6],"lexeme":"1","info":{"fullRange":[1,6,1,6],"adToks":[],"id":1,"parent":2,"role":"bin-r","index":1,"nest":0,"file":"/tmp/tmp-2488171-oH4y67JTWHNN-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,1,1,6],"adToks":[],"id":2,"parent":6,"nest":0,"file":"/tmp/tmp-2488171-oH4y67JTWHNN-.R","index":0,"role":"el-c"}},{"type":"RBinaryOp","location":[2,3,2,3],"lhs":{"type":"RSymbol","location":[2,1,2,1],"content":"x","lexeme":"x","info":{"fullRange":[2,1,2,1],"adToks":[],"id":3,"parent":5,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-2488171-oH4y67JTWHNN-.R"}},"rhs":{"location":[2,5,2,5],"lexeme":"1","info":{"fullRange":[2,5,2,5],"adToks":[],"id":4,"parent":5,"role":"bin-r","index":1,"nest":0,"file":"/tmp/tmp-2488171-oH4y67JTWHNN-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"operator":"+","lexeme":"+","info":{"fullRange":[2,1,2,5],"adToks":[],"id":5,"parent":6,"nest":0,"file":"/tmp/tmp-2488171-oH4y67JTWHNN-.R","index":1,"role":"el-c"}}],"info":{"adToks":[],"id":6,"nest":0,"file":"/tmp/tmp-2488171-oH4y67JTWHNN-.R","role":"root","index":0}},"filePath":"/tmp/tmp-2488171-oH4y67JTWHNN-.R"}],"info":{"id":7}},".meta":{}},"dataflow":{"unknownReferences":[],"in":[{"nodeId":2,"name":"<-","type":2},{"nodeId":5,"name":"+","type":2}],"out":[{"nodeId":0,"name":"x","type":4,"definedAt":2,"value":[1]}],"environment":{"level":0,"current":{"id":2179,"parent":"<BuiltInEnvironment>","memory":[["x",[{"nodeId":0,"name":"x","type":4,"definedAt":2,"value":[1]}]],["#sink:output",[{"nodeId":5,"name":"#sink:output","type":4,"definedAt":5,"cds":[]}]]],"globalEnv":true}},"graph":{"rootVertices":[1,0,2,3,4,5],"vertexInformation":[[1,{"tag":"value","id":1}],[0,{"tag":"vdef","id":0,"source":[1]}],[2,{"tag":"fcall","id":2,"name":"<-","onlyBuiltin":true,"args":[{"nodeId":0,"type":32},{"nodeId":1,"type":32}],"origin":["builtin:assign"]}],[3,{"tag":"use","id":3}],[4,{"tag":"value","id":4}],[5,{"tag":"fcall","id":5,"name":"+","onlyBuiltin":true,"args":[{"nodeId":3,"type":32},{"nodeId":4,"type":32}],"origin":["builtin:d"]}]],"edgeInformation":[[2,[[1,{"types":65}],[0,{"types":72}],["built-in:<-",{"types":5}],[3,{"types":4096}]]],[1,[[0,{"types":4096}]]],[0,[[2,{"types":4098}],[1,{"types":2}]]],[5,[[3,{"types":65}],[4,{"types":65}],["built-in:+",{"types":5}]]],[3,[[0,{"types":1}],[4,{"types":4096}]]],[4,[[5,{"types":4096}]]]],"_unknownSideEffects":[],"_ambientAccess":[[5,{"reads":["#options","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}]]},"entryPoint":2,"cfgEntry":1,"exitPoints":[{"type":0,"nodeId":5}],"hooks":[],".meta":{}}}}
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
{"id":"1","type":"error","fatal":false,"reason":"Error while analyzing file sample.R: GuardError: unable to parse R code (see the log for more information) for request {\"request\":\"text\",\"content\":\"x <-\"}}\n Report a Bug: https://github.com/flowr-analysis/flowr/issues/new?body=%3C!%2D%2D%20Please%20describe%20your%20issue%20in%20more%20detail%20below!%20%2D%2D%3E%0A%0A%0A%3C!%2D%2D%20Automatically%20generated%20issue%20metadata%2C%20please%20do%20not%20edit%20or%20delete%20content%20below%20this%20line%20%2D%2D%3E%0A%2D%2D%2D%0A%0AflowR%20version%3A%202.17.23%0Anode%20version%3A%20v26.13.1%0Anode%20arch%3A%20x64%0Anode%20platform%3A%20linux%0Amessage%3A%20%60unable%20to%20parse%20R%20code%20%28see%20the%20log%20for%20more%20information%29%20for%20request%20%7B%22request%22%3A%22text%22%2C%22content%22%3A%22x%20%3C%2D%22%7D%7D%60%0Astack%20trace%3A%0A%60%60%60%0A%20%20%20%20at%20guard%20%28%3C%3E%2Fsrc%2Futil%2Fassert.ts%3A127%3A9%29%0A%20%20%20%20at%20guardRetrievedOutput%20%28%3C%3E%2Fsrc%2Fr%2Dbridge%2Fretriever.ts%3A137%3A7%29%0A%20%20%20%20at%20%3C%3E%2Fsrc%2Fr%2Dbridge%2Fretriever.ts%3A106%3A4%0A%20%20%20%20at%20processTicksAndRejections%20%28node%3Ainternal%2Fprocess%2Ftask_queues%3A104%3A5%29%0A%20%20%20%20at%20async%20Object.parseRequests%20%5Bas%20processor%5D%20%28%3C%3E%2Fsrc%2Fr%2Dbridge%2Fparser.ts%3A112%3A19%29%0A%20%20%20%20at%20async%20PipelineExecutor.nextStep%20%28%3C%3E%2Fsrc%2Fcore%2Fpipeline%2Dexecutor.ts%3A173%3A25%29%0A%20%20%20%20at%20async%20FlowrAnalyzerCache.stepTapeUntil%20%28%3C%3E%2Fsrc%2Fproject%2Fcache%2Fflowr%2Danalyzer%2Dcache.ts%3A133%3A4%29%0A%60%60%60%0A%0A%2D%2D%2D%0A%09"}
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
{"type":"response-file-analysis","format":"json","id":"1","cfg":{"graph":{"roots":[0,1,2,6,5,7,8,12,11,13,14,15,16,17,18,19,23,25,27,29,30,31],"vtxInfos":[[0,[2,0]],[1,[2,1]],[2,[2,2]],[6,[2,6]],[5,[2,5]],[7,[1,7]],[8,[2,8]],[12,[2,12]],[11,[2,11]],[13,[1,13]],[14,[2,14]],[15,[1,15]],[16,[2,16]],[17,[2,17]],[18,[2,18]],[19,[2,19]],[23,[2,23]],[25,[1,25]],[27,[2,27]],[29,[1,29]],[30,[2,30]],[31,[1,31]]],"bbChildren":[],"edgeInfos":[[2,[[6,{"id":15,"when":true}],[12,{"id":15,"when":false}]]],[0,[[1,0]]],[1,[[2,0]]],[7,[[8,0]]],[6,[[5,0]]],[5,[[7,0]]],[8,[[15,0]]],[15,[[17,0]]],[13,[[14,0]]],[12,[[11,0]]],[11,[[13,0]]],[14,[[15,0]]],[19,[[16,0]]],[18,[[19,0]]],[17,[[18,0]]],[25,[[27,0]]],[23,[[25,0]]],[29,[[30,0]]],[27,[[29,0]]],[30,[[16,0]]],[16,[[31,{"id":31,"when":false}],[23,{"id":31,"when":true}]]]],"mayHaveBasicBlocks":false},"entryPoints":[0],"exitPoints":[31],"returns":[],"breaks":[],"nexts":[]},"results":{"parse":{"files":[{"parsed":"[1,1,1,42,38,0,\"expr\",false,\"if(unknown > 0) { x <- 2 } else { x <- 5 }\"],[1,1,1,2,1,38,\"IF\",true,\"if\"],[1,3,1,3,2,38,\"'('\",true,\"(\"],[1,4,1,14,9,38,\"expr\",false,\"unknown > 0\"],[1,4,1,10,3,5,\"SYMBOL\",true,\"unknown\"],[1,4,1,10,5,9,\"expr\",false,\"unknown\"],[1,12,1,12,4,9,\"GT\",true,\">\"],[1,14,1,14,6,7,\"NUM_CONST\",true,\"0\"],[1,14,1,14,7,9,\"expr\",false,\"0\"],[1,15,1,15,8,38,\"')'\",true,\")\"],[1,17,1,26,22,38,\"expr\",false,\"{ x <- 2 }\"],[1,17,1,17,12,22,\"'{'\",true,\"{\"],[1,19,1,24,19,22,\"expr\",false,\"x <- 2\"],[1,19,1,19,13,15,\"SYMBOL\",true,\"x\"],[1,19,1,19,15,19,\"expr\",false,\"x\"],[1,21,1,22,14,19,\"LEFT_ASSIGN\",true,\"<-\"],[1,24,1,24,16,17,\"NUM_CONST\",true,\"2\"],[1,24,1,24,17,19,\"expr\",false,\"2\"],[1,26,1,26,18,22,\"'}'\",true,\"}\"],[1,28,1,31,23,38,\"ELSE\",true,\"else\"],[1,33,1,42,35,38,\"expr\",false,\"{ x <- 5 }\"],[1,33,1,33,25,35,\"'{'\",true,\"{\"],[1,35,1,40,32,35,\"expr\",false,\"x <- 5\"],[1,35,1,35,26,28,\"SYMBOL\",true,\"x\"],[1,35,1,35,28,32,\"expr\",false,\"x\"],[1,37,1,38,27,32,\"LEFT_ASSIGN\",true,\"<-\"],[1,40,1,40,29,30,\"NUM_CONST\",true,\"5\"],[1,40,1,40,30,32,\"expr\",false,\"5\"],[1,42,1,42,31,35,\"'}'\",true,\"}\"],[2,1,2,36,84,0,\"expr\",false,\"for(i in 1:x) { print(x); print(i) }\"],[2,1,2,3,41,84,\"FOR\",true,\"for\"],[2,4,2,13,53,84,\"forcond\",false,\"(i in 1:x)\"],[2,4,2,4,42,53,\"'('\",true,\"(\"],[2,5,2,5,43,53,\"SYMBOL\",true,\"i\"],[2,7,2,8,44,53,\"IN\",true,\"in\"],[2,10,2,12,51,53,\"expr\",false,\"1:x\"],[2,10,2,10,45,46,\"NUM_CONST\",true,\"1\"],[2,10,2,10,46,51,\"expr\",false,\"1\"],[2,11,2,11,47,51,\"':'\",true,\":\"],[2,12,2,12,48,50,\"SYMBOL\",true,\"x\"],[2,12,2,12,50,51,\"expr\",false,\"x\"],[2,13,2,13,49,53,\"')'\",true,\")\"],[2,15,2,36,81,84,\"expr\",false,\"{ print(x); print(i) }\"],[2,15,2,15,54,81,\"'{'\",true,\"{\"],[2,17,2,24,64,81,\"expr\",false,\"print(x)\"],[2,17,2,21,55,57,\"SYMBOL_FUNCTION_CALL\",true,\"print\"],[2,17,2,21,57,64,\"expr\",false,\"print\"],[2,22,2,22,56,64,\"'('\",true,\"(\"],[2,23,2,23,58,60,\"SYMBOL\",true,\"x\"],[2,23,2,23,60,64,\"expr\",false,\"x\"],[2,24,2,24,59,64,\"')'\",true,\")\"],[2,25,2,25,65,81,\"';'\",true,\";\"],[2,27,2,34,77,81,\"expr\",false,\"print(i)\"],[2,27,2,31,68,70,\"SYMBOL_FUNCTION_CALL\",true,\"print\"],[2,27,2,31,70,77,\"expr\",false,\"print\"],[2,32,2,32,69,77,\"'('\",true,\"(\"],[2,33,2,33,71,73,\"SYMBOL\",true,\"i\"],[2,33,2,33,73,77,\"expr\",false,\"i\"],[2,34,2,34,72,77,\"')'\",true,\")\"],[2,36,2,36,78,81,\"'}'\",true,\"}\"]","filePath":"/tmp/tmp-2488171-B1McPoq4i2G1-.R"}],".meta":{}},"normalize":{"ast":{"type":"RProject","files":[{"root":{"type":"RExpressionList","children":[{"type":"RIfThenElse","condition":{"type":"RBinaryOp","location":[1,12,1,12],"lhs":{"type":"RSymbol","location":[1,4,1,10],"content":"unknown","lexeme":"unknown","info":{"fullRange":[1,4,1,10],"adToks":[],"id":0,"parent":2,"role":"bin-l","index":0,"nest":1,"file":"/tmp/tmp-2488171-B1McPoq4i2G1-.R"}},"rhs":{"location":[1,14,1,14],"lexeme":"0","info":{"fullRange":[1,14,1,14],"adToks":[],"id":1,"parent":2,"role":"bin-r","index":1,"nest":1,"file":"/tmp/tmp-2488171-B1McPoq4i2G1-.R"},"type":"RNumber","content":{"num":0,"complexNumber":false,"markedAsInt":false}},"operator":">","lexeme":">","info":{"fullRange":[1,4,1,14],"adToks":[],"id":2,"parent":15,"nest":1,"file":"/tmp/tmp-2488171-B1McPoq4i2G1-.R","role":"if-c"}},"then":{"type":"RExpressionList","children":[{"type":"RBinaryOp","location":[1,21,1,22],"lhs":{"type":"RSymbol","location":[1,19,1,19],"content":"x","lexeme":"x","info":{"fullRange":[1,19,1,19],"adToks":[],"id":5,"parent":7,"role":"bin-l","index":0,"nest":1,"file":"/tmp/tmp-2488171-B1McPoq4i2G1-.R"}},"rhs":{"location":[1,24,1,24],"lexeme":"2","info":{"fullRange":[1,24,1,24],"adToks":[],"id":6,"parent":7,"role":"bin-r","index":1,"nest":1,"file":"/tmp/tmp-2488171-B1McPoq4i2G1-.R"},"type":"RNumber","content":{"num":2,"complexNumber":false,"markedAsInt":false}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,19,1,24],"adToks":[],"id":7,"parent":8,"nest":1,"file":"/tmp/tmp-2488171-B1McPoq4i2G1-.R","index":0,"role":"el-c"}}],"grouping":[{"type":"RSymbol","location":[1,17,1,17],"content":"{","lexeme":"{","info":{"fullRange":[1,17,1,26],"adToks":[],"id":3,"parent":8,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-2488171-B1McPoq4i2G1-.R"}},{"type":"RSymbol","location":[1,26,1,26],"content":"}","lexeme":"}","info":{"fullRange":[1,17,1,26],"adToks":[],"id":4,"parent":8,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-2488171-B1McPoq4i2G1-.R"}}],"info":{"adToks":[],"id":8,"parent":15,"nest":1,"file":"/tmp/tmp-2488171-B1McPoq4i2G1-.R","index":1,"role":"if-then"}},"location":[1,1,1,2],"lexeme":"if","info":{"fullRange":[1,1,1,42],"adToks":[],"id":15,"parent":32,"nest":1,"file":"/tmp/tmp-2488171-B1McPoq4i2G1-.R","index":0,"role":"el-c"},"otherwise":{"type":"RExpressionList","children":[{"type":"RBinaryOp","location":[1,37,1,38],"lhs":{"type":"RSymbol","location":[1,35,1,35],"content":"x","lexeme":"x","info":{"fullRange":[1,35,1,35],"adToks":[],"id":11,"parent":13,"role":"bin-l","index":0,"nest":1,"file":"/tmp/tmp-2488171-B1McPoq4i2G1-.R"}},"rhs":{"location":[1,40,1,40],"lexeme":"5","info":{"fullRange":[1,40,1,40],"adToks":[],"id":12,"parent":13,"role":"bin-r","index":1,"nest":1,"file":"/tmp/tmp-2488171-B1McPoq4i2G1-.R"},"type":"RNumber","content":{"num":5,"complexNumber":false,"markedAsInt":false}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,35,1,40],"adToks":[],"id":13,"parent":14,"nest":1,"file":"/tmp/tmp-2488171-B1McPoq4i2G1-.R","index":0,"role":"el-c"}}],"grouping":[{"type":"RSymbol","location":[1,33,1,33],"content":"{","lexeme":"{","info":{"fullRange":[1,33,1,42],"adToks":[],"id":9,"parent":14,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-2488171-B1McPoq4i2G1-.R"}},{"type":"RSymbol","location":[1,42,1,42],"content":"}","lexeme":"}","info":{"fullRange":[1,33,1,42],"adToks":[],"id":10,"parent":14,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-2488171-B1McPoq4i2G1-.R"}}],"info":{"adToks":[],"id":14,"parent":15,"nest":1,"file":"/tmp/tmp-2488171-B1McPoq4i2G1-.R","index":2,"role":"if-other"}}},{"type":"RForLoop","variable":{"type":"RSymbol","location":[2,5,2,5],"content":"i","lexeme":"i","info":{"adToks":[],"id":16,"parent":31,"role":"for-var","index":0,"nest":1,"file":"/tmp/tmp-2488171-B1McPoq4i2G1-.R"}},"vector":{"type":"RBinaryOp","location":[2,11,2,11],"lhs":{"location":[2,10,2,10],"lexeme":"1","info":{"fullRange":[2,10,2,10],"adToks":[],"id":17,"parent":19,"role":"bin-l","index":0,"nest":1,"file":"/tmp/tmp-2488171-B1McPoq4i2G1-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"rhs":{"type":"RSymbol","location":[2,12,2,12],"content":"x","lexeme":"x","info":{"fullRange":[2,12,2,12],"adToks":[],"id":18,"parent":19,"role":"bin-r","index":1,"nest":1,"file":"/tmp/tmp-2488171-B1McPoq4i2G1-.R"}},"operator":":","lexeme":":","info":{"fullRange":[2,10,2,12],"adToks":[],"id":19,"parent":31,"nest":1,"file":"/tmp/tmp-2488171-B1McPoq4i2G1-.R","index":1,"role":"for-vec"}},"body":{"type":"RExpressionList","children":[{"type":"RFunctionCall","named":true,"location":[2,17,2,21],"lexeme":"print","functionName":{"type":"RSymbol","location":[2,17,2,21],"content":"print","lexeme":"print","info":{"fullRange":[2,17,2,24],"adToks":[],"id":22,"parent":25,"role":"call-name","index":0,"nest":1,"file":"/tmp/tmp-2488171-B1McPoq4i2G1-.R"}},"arguments":[{"type":"RArgument","location":[2,23,2,23],"lexeme":"x","value":{"type":"RSymbol","location":[2,23,2,23],"content":"x","lexeme":"x","info":{"fullRange":[2,23,2,23],"adToks":[],"id":23,"parent":24,"role":"arg-v","index":0,"nest":1,"file":"/tmp/tmp-2488171-B1McPoq4i2G1-.R"}},"info":{"fullRange":[2,23,2,23],"adToks":[],"id":24,"parent":25,"nest":1,"file":"/tmp/tmp-2488171-B1McPoq4i2G1-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[2,17,2,24],"adToks":[],"id":25,"parent":30,"nest":1,"file":"/tmp/tmp-2488171-B1McPoq4i2G1-.R","index":0,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[2,27,2,31],"lexeme":"print","functionName":{"type":"RSymbol","location":[2,27,2,31],"content":"print","lexeme":"print","info":{"fullRange":[2,27,2,34],"adToks":[],"id":26,"parent":29,"role":"call-name","index":0,"nest":1,"file":"/tmp/tmp-2488171-B1McPoq4i2G1-.R"}},"arguments":[{"type":"RArgument","location":[2,33,2,33],"lexeme":"i","value":{"type":"RSymbol","location":[2,33,2,33],"content":"i","lexeme":"i","info":{"fullRange":[2,33,2,33],"adToks":[],"id":27,"parent":28,"role":"arg-v","index":0,"nest":1,"file":"/tmp/tmp-2488171-B1McPoq4i2G1-.R"}},"info":{"fullRange":[2,33,2,33],"adToks":[],"id":28,"parent":29,"nest":1,"file":"/tmp/tmp-2488171-B1McPoq4i2G1-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[2,27,2,34],"adToks":[],"id":29,"parent":30,"nest":1,"file":"/tmp/tmp-2488171-B1McPoq4i2G1-.R","index":1,"role":"el-c"}}],"grouping":[{"type":"RSymbol","location":[2,15,2,15],"content":"{","lexeme":"{","info":{"fullRange":[2,15,2,36],"adToks":[],"id":20,"parent":30,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-2488171-B1McPoq4i2G1-.R"}},{"type":"RSymbol","location":[2,36,2,36],"content":"}","lexeme":"}","info":{"fullRange":[2,15,2,36],"adToks":[],"id":21,"parent":30,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-2488171-B1McPoq4i2G1-.R"}}],"info":{"adToks":[],"id":30,"parent":31,"nest":1,"file":"/tmp/tmp-2488171-B1McPoq4i2G1-.R","index":2,"role":"for-b"}},"lexeme":"for","info":{"fullRange":[2,1,2,36],"adToks":[],"id":31,"parent":32,"nest":1,"file":"/tmp/tmp-2488171-B1McPoq4i2G1-.R","index":1,"role":"el-c"},"location":[2,1,2,3]}],"info":{"adToks":[],"id":32,"nest":0,"file":"/tmp/tmp-2488171-B1McPoq4i2G1-.R","role":"root","index":0}},"filePath":"/tmp/tmp-2488171-B1McPoq4i2G1-.R"}],"info":{"id":33}},".meta":{}},"dataflow":{"unknownReferences":[],"in":[{"nodeId":15,"name":"if","type":2},{"nodeId":0,"name":"unknown","type":1024},{"nodeId":2,"name":">","type":2},{"nodeId":7,"name":"<-","cds":[{"id":15,"when":true}],"type":2},{"nodeId":8,"name":"{","cds":[{"id":15,"when":true}],"type":2},{"nodeId":13,"name":"<-","cds":[{"id":15,"when":false}],"type":2},{"nodeId":14,"name":"{","cds":[{"id":15,"when":false}],"type":2},{"nodeId":31,"name":"for","type":2},{"nodeId":19,"name":":","type":2},{"nodeId":25,"name":"print","type":2},{"nodeId":29,"name":"print","type":2}],"out":[{"nodeId":5,"name":"x","type":4,"definedAt":7,"cds":[{"id":15,"when":true}],"value":[6]},{"nodeId":11,"name":"x","type":4,"definedAt":13,"cds":[{"id":15,"when":false}],"value":[12]},{"nodeId":16,"name":"i","type":1}],"environment":{"level":0,"current":{"id":2209,"parent":"<BuiltInEnvironment>","memory":[["x",[{"nodeId":5,"name":"x","type":4,"definedAt":7,"cds":[{"id":15,"when":true}],"value":[6]},{"nodeId":11,"name":"x","type":4,"definedAt":13,"cds":[{"id":15,"when":false}],"value":[12]}]],["#sink:output",[{"nodeId":15,"name":"#sink:output","type":4,"definedAt":15,"cds":[]},{"nodeId":25,"name":"#sink:output","type":4,"definedAt":25,"cds":[]},{"nodeId":29,"name":"#sink:output","type":4,"definedAt":29,"cds":[]}]],["i",[{"nodeId":16,"name":"i","type":1,"definedAt":31,"value":[19],"iterated":true}]]],"globalEnv":true}},"graph":{"rootVertices":[0,1,2,6,5,7,8,12,11,13,14,15,16,17,18,19,23,25,27,29,30,31],"vertexInformation":[[0,{"tag":"use","id":0}],[1,{"tag":"value","id":1}],[2,{"tag":"fcall","id":2,"name":">","onlyBuiltin":true,"args":[{"nodeId":0,"type":32},{"nodeId":1,"type":32}],"origin":["builtin:d"]}],[6,{"tag":"value","id":6}],[5,{"tag":"vdef","id":5,"cds":[{"id":15,"when":true}],"source":[6]}],[7,{"tag":"fcall","id":7,"name":"<-","onlyBuiltin":true,"cds":[{"id":15,"when":true}],"args":[{"nodeId":5,"type":32},{"nodeId":6,"type":32}],"origin":["builtin:assign"]}],[8,{"tag":"fcall","id":8,"name":"{","onlyBuiltin":true,"cds":[{"id":15,"when":true}],"args":[{"nodeId":7,"type":32}],"origin":["builtin:el"]}],[12,{"tag":"value","id":12}],[11,{"tag":"vdef","id":11,"cds":[{"id":15,"when":false}],"source":[12]}],[13,{"tag":"fcall","id":13,"name":"<-","onlyBuiltin":true,"cds":[{"id":15,"when":false}],"args":[{"nodeId":11,"type":32},{"nodeId":12,"type":32}],"origin":["builtin:assign"]}],[14,{"tag":"fcall","id":14,"name":"{","onlyBuiltin":true,"cds":[{"id":15,"when":false}],"args":[{"nodeId":13,"type":32}],"origin":["builtin:el"]}],[15,{"tag":"fcall","id":15,"name":"if","onlyBuiltin":true,"args":[{"nodeId":2,"type":32},{"nodeId":8,"type":32},{"nodeId":14,"type":32}],"origin":["builtin:ite"]}],[16,{"tag":"vdef","id":16,"source":[19]}],[17,{"tag":"value","id":17}],[18,{"tag":"use","id":18}],[19,{"tag":"fcall","id":19,"name":":","onlyBuiltin":true,"args":[{"nodeId":17,"type":32},{"nodeId":18,"type":32}],"origin":["builtin:d"]}],[23,{"tag":"use","id":23,"cds":[{"id":31,"when":true}]}],[25,{"tag":"fcall","id":25,"name":"print","onlyBuiltin":true,"cds":[{"id":31,"when":true}],"args":[{"nodeId":23,"type":32}],"origin":["builtin:d"]}],[27,{"tag":"use","id":27,"cds":[{"id":31,"when":true}]}],[29,{"tag":"fcall","id":29,"name":"print","onlyBuiltin":true,"cds":[{"id":31,"when":true}],"args":[{"nodeId":27,"type":32}],"origin":["builtin:d"]}],[30,{"tag":"fcall","id":30,"name":"{","onlyBuiltin":true,"cds":[{"id":31,"when":true}],"args":[{"nodeId":25,"type":32},{"nodeId":29,"type":32}],"origin":["builtin:el"]}],[31,{"tag":"fcall","id":31,"name":"for","onlyBuiltin":true,"args":[{"nodeId":16,"type":32},{"nodeId":19,"type":32},{"nodeId":30,"type":32}],"origin":["builtin:fl"]}]],"edgeInformation":[[2,[[0,{"types":65}],[1,{"types":65}],[6,{"types":8192,"cd":{"id":15,"when":true}}],[12,{"types":8192,"cd":{"id":15,"when":false}}],["built-in:>",{"types":5}]]],[0,[[1,{"types":4096}]]],[1,[[2,{"types":4096}]]],[7,[[6,{"types":65}],[5,{"types":72}],["built-in:<-",{"types":5}],[8,{"types":4096}]]],[6,[[5,{"types":4096}]]],[5,[[7,{"types":4098}],[6,{"types":2}]]],[8,[[7,{"types":72}],["built-in:{",{"types":5}],[15,{"types":4096}]]],[15,[[8,{"types":72}],[14,{"types":72}],[2,{"types":65}],["built-in:if",{"types":5}],[17,{"types":4096}]]],[13,[[12,{"types":65}],[11,{"types":72}],["built-in:<-",{"types":5}],[14,{"types":4096}]]],[12,[[11,{"types":4096}]]],[11,[[13,{"types":4098}],[12,{"types":2}]]],[14,[[13,{"types":72}],["built-in:{",{"types":5}],[15,{"types":4096}]]],[19,[[17,{"types":65}],[18,{"types":65}],[16,{"types":4096}],["built-in::",{"types":5}]]],[18,[[5,{"types":1}],[11,{"types":1}],[19,{"types":4096}]]],[17,[[18,{"types":4096}]]],[25,[[23,{"types":73}],["built-in:print",{"types":5}],[27,{"types":4096}]]],[23,[[5,{"types":1}],[11,{"types":1}],[25,{"types":4096}]]],[29,[[27,{"types":73}],["built-in:print",{"types":5}],[30,{"types":4096}]]],[27,[[16,{"types":1}],[29,{"types":4096}]]],[30,[[25,{"types":64}],[29,{"types":72}],["built-in:{",{"types":5}],[16,{"types":4096}]]],[16,[[19,{"types":2}],[31,{"types":8194,"cd":{"id":31,"when":false}}],[23,{"types":8192,"cd":{"id":31,"when":true}}]]],[31,[[16,{"types":64}],[19,{"types":65}],[30,{"types":320}],["built-in:for",{"types":5}]]]],"_unknownSideEffects":[],"_ambientAccess":[[15,{"reads":["#options","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}],[25,{"reads":["#option:digits","#option:width","#option:max.print","#option:digits.secs","#option:useFancyQuotes","#option:scipen","#option:OutDec","#option:*","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}],[29,{"reads":["#options","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}]]},"entryPoint":15,"cfgEntry":0,"exitPoints":[{"type":0,"nodeId":31}],"hooks":[],".meta":{}}}}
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
{"type":"response-file-analysis","format":"compact","id":"1","cfg":"ᯡ࡙䂼ࢀܠ墠⹰ₛ⨢灓䤦栱䀭&℡ᤨ೨‶™堥樲Wؠ㰤䠧〬檧ᅎŢ尵礻ᬅᜲ╌⋈夥峴獊嗳䧊彬⢳ʰfጡ䊐Ōlဢ䲙獑җ㘱瞠傱▊祵ᄨ咸䕍ᖳ䮦嗵㢔ᤉ㛎άᜀג䀢㰠ተ噧0䨫րٔᓺ僪ö⅞ᐭ䬱怫熆㢀⃒*呋བ༲⻱拐挗笧䉬ᙇؠᗢϧ玑ᥙℋ⹌ṧܴ眱䋴  ","results":"ᯡࠣ䄬Ԁ朥ᢠ⹰ڀ■㚑䤦檲ⲐŒ≎ĸó⻀ᬵǸ吠拀ຨ㠠禥Ꮚᐰᨀ㢦瀠‣怫₱⧠ᝪ劭᫺⨡䲂ƴŔƄ¤ȄȠ峀˙憮牲凃㮓✾㸢䉧溔㤦⫋㗈L⨠ጳ౬怪ဣࠠ吡稠䄽ຠበเβ嫹籡㉮唦㴵᱀૦ᗨˈ඲â፼仂⃎晀吮㥳䰚呕睎⽟аⱊᔁ甥⏈兕ਦᬧ䲛敔Ⲱͳ敫玱畖Դ㎿Ⲏ㔊瀍吮❔ٕ垤柺㹃㻲䒦椾†犍倅㦩嬻䛈声←厯⩔ⵖ䏁᭸崹䰸㥍憅䱩玭፿ᯄ偬ₔଠH₶\"晠ȉᘠ᛬φᥒѴဠ㧹੃š䠠६䖩僠ずየ䠡溴䀱捀ĈEࠠؖ⡠㦝ᜤ塀⑈ঃ∉㐠ހιႺ㋙⫀䁦䀾攧厤㐠؀䍀 ة㌊⁫)猡嵀˔䪢洠ᖼ&ᮛ嚲㬧䊠懻㯾砛ǒŻভ堸ഫ㔺晔௴╧ᓬᢥǠ䛤矰ദૃ᣽Ț♐ࢱ䋺冪㽓⹁䅕ᑆ咁ᒼൟ⺆㩟㺰ĺ洸ދ娌஘஦䍵⌥斺嵯䐽伮ӵ䣼ᅘ楢浞䨦惠〪䐴殖呎᫂قዖ䀺晝惵㑉ࢣ㄀ᨡ湨ੁ䬣ၓ壱䠫嫶᫤ޢ₠⣶惉倯䛔䆲㋸㖰牼䞷犢塵ଂ䩵䪪䕲嬀㒑窽寗橋忐唔ᢐṧ儡4ᔒᬇ化廗弑᪯䖯瑏且绿堗维ࠪ噦啓İ⡖䅦䙢䁜ㄩẨ᙭ⅅ䀫䚸ࡖ㉘△㊼宵爢䡱ં剱䬒䥶刉䇕摖ᚓ䀺㫴渪␯㩦巪⃒㎔㉸ᮣ㤾⍬⃏ỡ®䨠繄ᕁ䂹Ū⁑㋶嫖偒䀴廳გᾖ炧䡔ᘐ㞨弎䬑店䈕⼊౮嫏帒纘ᩭǶ傣礬۳⇨レ䆼ⓩᦘ⋬ᇶ⒫娄㇬楨⃯ȓ䡓䀸٢䙴⪣樳厬㛭䨥㜍嫷凫俕恿ᄄ棣嚯ู宊仓应⸬㟓性Ẁ湻俫溧㶪ه峋煵⁭嗢☍崋䧈䧍㿗㖨᭣䦞⛀ⶣ␥⧐㚎楈⿏䶸⢎慃㳨ᅶ㢭妄⇬冹⚫ເऌㅇ∴Ⲍ㣈煼➨ψ࠺য庺ം◊䨐䀗Ԑ浌₨祪䅐⯩(⺍楸挪᥸ㆷ搘㋪ᅖ㒯头⧮婎㍐䕓叭ᘿ⑽!㺲׾㛵՜úᯱ㎆嬑ㅎჩ㕍☹㪮斾⽊䕀ᮂᕅⲠࠟ㋏㍕㎽̫޸䎜淈୨ᄺ畂柋樈₎ᦘ眨ᎊ抉፺暏ᕺ㋺⍫▋ⶶ堐啞姌䨑穿绉繸杪瓫Ãタ⮳㒾此屼燩噖䭦壘Ĵ繗ቴ嗙⮃⢸歳Ⲻ㥵涸㝨ᆠ区䭱檉䃶᪆䲞凤ʰ䁈Ꮠ䩞䛢ᨿ仰䩦䅳䁈Ꮾ噱䅖䐅㛓媨㍇纀⣰䃬泉欭桤ᗃ᭻⌞翨䚟泬⇨˽Х啍僸⪇总✡㠭缝⎉翷璩ེူ婁㨥ⅷ㑲歠愧ニ䣁⪺構Ქ倸ㄺ⛅ᬰˠ爼婸ᔸ㘪Ȅ啒䀿犡Ѡ䑘㙮ĺ弓⍘㘳Ōᕊ戱厰刦≸哴穯㒞䞡㠤 ࿢ㅰ㼤乛፺ᄮᩄ嗼椻ᅒಉ࠯⋍垩偞窠㏕⑈Ŕᠬ䨦ਈ⻬䆤ศ䀾㐏⸦棭඀₧ଈᜤᄱ⃵ྣ㊸獌⚧㉁ㅔᬭäխ㩇棋ዢ硱劄䮳๰䆀)揀䭡⚑ጜ⊾榒ܥ€䒀㻂ᩤـ畃哶䴣ྫᏍڒ㴢Ǌ⠐感慦䚹ヶዲ穕⧢⑘౶椸䦨㽓ുڵㅖᬢ㹽¼㰡䌸D崦ᓹᐩⴵ惼⥰ᐥ䃊᱅怤⁬⡠峋䭴咾䦹ွ溻捒⸣㣟ㅆᰦ䨹ૌ䲿㲺ᐓ勬㣡⹳䷇䧀֐浐⭀拧ᒽ䊈ヘ⁵ืଢᓠ᳁Ր̪瑸ሀ墪Ŧ硵ᚥ᷎だࡔ煛⍲⡵P允倵፸㋠⑅䋺ҥ⤶悰澋䨼啍䐸奀ዡ䭋磈栯ş䠥堊à孹ᣓ䖩⁩्僀ᤢફ㒵♅惗ᶉᒾ㡒⟲ᕤᒲ羫⪭⡔痊Ø尤搠ƙ盕⯵㿓墕ズᔓ⨮⨔ᵳ㧮垠滔楝㋛⣆傪ᕊٺ⵺ˮ㰮䄠㎫¹⾤‿儀মપ⌵㇡ᖐ啹罉䎅⏱നᛀ巀䢳⹵創䩎刡᫚氁⥷㆗㊲盋白⩄ͱ䁦弈ᗛ૭㿶㢽㚅⠥竝⤠份淴漊右䓄৶病⡰ㄉ{⫌ˏᵀƋ⻋£㪱㵸㪎宋笊栭ᷱ疛刺ᓜᯉ㛔ബhㄤ狒械䝪ᖴ仫ᒮDക⥏ᓀ⽉乨憬≤ᕐɊ姙〉ວ守ᘆ䳊̂桵≷渎⴫バ䫑⤶洪᝖䅈㚨ⷥ籹ᗝ太⫕⥣㊴潴㟲捎㋴ᡲ癹旼埕㳇ᖝ䐬㍻瞪吽有⡍ђⴸ㣻⒊字⛕ݼ᜚姯໣⳩቟浇塚囙㭷⡒ᵠ瞈個溥樕⏽፻姇参篨欔怤㖰ᒌ洛⒔ӵ緰வ⧃䛠獖㾖㔑濯曠⧎䑚օ岋䢄⟭㱯ᔑథ玈⹶歀⾱淒䀇ᢁ⛤狵㖄⺑㑿櫸徔ⵞ嶘ᣚ⪚泚孎ᔁ伎潥稣檳൘ง報៎ᕈ桒㖝癞䒦㻷歌࿵絺㠚ڧ启䄋乡嶡ᦵ濫搽揣㶈㈦岀਺䁔⻡强稗䨓吿Ꮘル梟ܱ㤶兤Ⲃ塿旂ᡛ磖␄坷埒ᨫ٠棴ㅆ䭉湦ᬅ巇瓌㐌ˉ昦抍恄嗡缾秡ỻᑚ፻定嫒⚯Ⲕ❼䰥䉽ρ沵啐画傆喓檔緲䞅ⶅ洩ැ歓⩝㭶㜻㚉ᨼ浖澓䶑宼䶯ᾣ繉䜷䊎ྡྷ祌伐侥帺搔嬍ᢚ㭀盯症亄澽梱丵奺՜岄㭻ᵈ猋䖚堗㝭⋸盃九嘜㽓╟⑭㔚⦥穼描㽱侕淄Ȉ搋乑ΨŊ檯欶珮ஜ嚢竼橭寣ቛ寘㨷ᢐ䚰俼姹汱旸娋巛篟⎌凫侏籸澷多㕳淙曚䀛ᗘࠋ㡎䦛伔晍䗯㛣䫌⧐㿍⒙挊㑶椛⛅猿琕㺋幟嘐筲抓㎩徆⧂倚旯㼏浍䯝ⷐཌྷ挓俚罺⒋乲甄ఄ産恸໒繽૛栓疷猇ៅ焿狼弴˝ẩ㥷笕చ㣎㘆垻汞瘞峕懛㘗櫄他㞊叶圓眛暼缙漂磺耊ဠᔬ洆歞➗叆㲰檖ྑ䊷尢搎㑲ޡಮ栾ຕ᪨㵬揎㐳劦消朂椒㷓ൾ梾࿖➷渟毦析ৄΣ湞昐䎺崇濮ᨪ׎㲅恶䬐ῖ璯憮ᇴ䏖Ჯ旎ᜑ励ᲃⶆ磴矒㔼橡倒ද汈ḡ㥶ྺէ恎ᘨ俒瓇栂㴐ぺ粸ᚡ娨⏝Ͳ攮೒亩ⵗ憮◱濌峷ↁ䓒灩⶯毡ᴯ塲嶣▞ʐ㖽琿₎㙰㾩峚欞க疧緉歁桔㯊Ԟ泖䔪柑㷀ᗖ澖憾涀‎搩Ṃ͋ℶ珖毁᷐Ⴑ⤕㊡ɾ朖繷敔䋢ណ睒䫅ȹ朎㈓⡽μ᪶楖䏓Ḕᣱ䌩嫎綌ሠ⬕㡥粼ᢚ吗炃䌤ᶞⰮ䚥⡩慁犕Ҋ㷊ᴱ∔ο䲫櫁☒瑢緇撁娕梛⋒ᇑბ決ⵥ滞ও増咔䛡㸓仈掵握憩㑽揼ᎱÅύ絺沎⠕ᯎ痭榎恐呢掦搞㇖湙ɠͨ怬糗擂ᡞ⨯呴˰檱慗䂞沤撡ᮀ撊Ȯሁ䰮冮̎杦⊭䟁ͪᒾ䪓႘␄ᆾ墮偧⌮Ḯ暯㚾拶᳡ٯឯ⋴槡㜭埅抹Ლƪ㟋扆ᦆ儩䱽䵄᏾ᮔඵ⎉捱Ԫᚪ抹櫩穭ំ捔ዺ掩ᢁ㷱႑㕪ᲟᏕᚑ猯澶糎ᶁ瘭᪃㷘᝾䍮㲑䶥ᨁⓐ粝糞ᨚᾯế扢ᠩ᥯寝֎☡ᩬ⩽Ꮅ₱摨䋊ᏣᢪĒ抎厡涱儒㪐䐒ᚦ䊬㶩ቪᱡ犨剬䎅ᝁ甑䒐㈱ᛩ絬㊃掖᪑㴫檝䎷憉㸗瑦岍៩狩ᲃ㋦ᮩ㲪䲌㑛慉㦩窟㷉᡹垕ᛒ匃ᣞ勬侸Ⳕ፞Ꭻ㑪友Ἦͩ㚋⍬ᆞ஭施㎚ᮑ歬㡣捷桉Ĩ癷䌕搁㰓硻县民₯粕屳氉⡑ʃᄟ敩ဠ>䨲㺠學⛴∣䖶䃐暄㬵ᆸʼ⯄⩓熶╤昂≜Ҷ䲦ᢆ㹜䐶挲Ԇ㋂樏ᓀ朮ⲓⴊ惍♐㾂ၱᴋ䜔⇓栃䝝昐➓䬎ᣄ晬㷝戻洎篬㼒犴夘⒮╢△ⴕ╮㍲皲攌ᒷ宪䮲᝙斸㫍殽彘⡷䫲޻峻ⓖ㵼摸㳧⚀㇍➹磗栤☝翌ग簖䀜ༀഏ摊⬪ఋ㮐ᖁ䜬࠽䓆榡␫緄㳶磽嘪䒾䳆᪆㤫妻潔ᙌ⸲甶嬦䟒⚒⮳唓ᔩ㆓洍梻֒㻳▌洝旖㪪乼䳎斨㒼帅ჴᔢ㽒ᡴ᳅یなش岭◂㦓硿᳢ᜩ⩋数ዕ曩㌂嘽ዮ♫䥋椀勤坉㷓⩳㶕᝕卫涍磠䜉✓䱿潧斠ᨒ禽∠ʰ曃税䌜䆇ᙄ᥈〢涵ⳅᅀ⦬斶᳇啷ㅬ曹惆ḾⱢ奄僇教⠿ဆ楏礫䨷അൊ奵Ⲫ䝄拙ຑ⨸䣙嫁楰ⴌ紴㋒⦃⽀狷壄㸤⼼當❟滳䯢嵷㏳兂Ⳃ文䗤槻䯏፷⋒樈樚籷䫹ෘ淧㻷ᵃ◎䫲僴瓍縠仪䬷㿿槕䎂䁶ӝ㖃丢䛴盁昈ࣛⴷ煀冎⾢槴祫ᦢ嚴䄆䇉丁⹊妇睌▲汦䵴擔䖧瞲䉴ᯮ◩⹆橴ǖㅬ⡒啇䗗礼⢦丷呛㗐瀄桷柡෡⤪䕷䓆㨭⣼獷廎憤棂䣥⣅熟⹜䯇作与为啖潒䧳⢺哴獤S⧄㳷并㛰䢆羶ෙ䵨䤢孕䝃䴻⯺矗᳒Ἔ楚岙׋敂毜壕狅㖗⦚䏵懅ඵⲦ毷ࣖᖾ渄織屐䵔⺢宙䕇妄痶䵖䯑䵩湰燔⋁疆氂抵淎ⵖ滎泔㟱浲⫦䷧㥐㈎湐柷寗嗾ည奖ۀᶴ毲畖⻖䴱๒䇖滐ᖨ䴗⪗቗漌濒暕㧗ᄧ⦒录灘䦢桯ᆗǟⶅ欦唕ࣘ熶溚嶖䟙涶䩶䎧湃喊殎䩵棋崬⨎噵࿟嶩潞硖毄淕來秖櫆嵥⾶烙嗖㸇྾秅䂉㶿⵾䖆悓⸏െ忖矒禾仜矅篐旴☟ᡇ䉒劁䛉ఢ橾劼ⓑ፨汭務≄ᝨͶʝហ⥹ٳˢᬹӪဠᳳᅰࠣ⛥₻⇚˪歩㉄ᕨ֫ᒆ扺ᴻΫ㙮ኛሪǨ堨犮ᅙ᩻湲狷Ᏽ㎮Ṻ棯አ㴙幮⪑洜䱅俈夷港୔៭ᵻ࿞䄮⃃ƽ䷮尗峀嶿澛㞶䗄ෟ梶痔䘘„呔ᯃ畭毦櫙埈卤滮囔႐ඝ侁倔ߝͣ泡䤖塌㶅ⴲ欅㊟ᎯⲾ崗凑唥ᶖ坵ₕⷍ樹埖抇洬ᩗ㿗ᢗ竌ῲ浮䏞䶡俪屦⿆Ƿ滒奵⟪፳殡潖协ᷥ୚烗㿚㖣低䡮啟ᎠᲾ杯毓㦭潶筴䚉熅᣾琗㗑䗨᭩嵭傘ጸẩ儶媛↏ᷩ緮䂂浝ᵁ彭᷑㵻乾礷₃淯Ḛ䓬䧛㶬Ჟἕ⽄㖌ᥡ䜭ⶩ秼Ὑ暬ᛞ㚡ᣩ愗工ᴻ⢩仮ㅗ㖯殘䇭່猨ⱎ䩯௄Ḉ⿉䁍犞嵓椉偷Ƃ䍄ⱥ厄寔又峟ᴮ䕚ㇽ泪哄䯝᎜孒慴֒୻෡筭䋂୍ᨵ塶窃㬝Კ歵䚙嵅Ẅ䳏䪝ୗ犹群⧗ୡ歙忄惤斸⩰䵍⿎䭗槒窖皚減ᦢ气Ỡ⵩ᩢ坎嶏敗々经呖琐椵坭䖉玎湥塎梂吐ᡵ戭ᖚᯌ〙竎䝓⬦彮仏࢘Ⰻവ呍櫘殆䳦棸巖☉嶙䴬ⶖ⯹尊澧⚉䌾䮹幌 䰁ମ䥌⏈Ǒ椠勵⦁叾壹濍㚒改溩炎໗Ɓ忮楆亏⸇ᨩ妷掉儳橭疌厞உ复埴ূ笿Ẓ埭႙⭜妭榴ૄ嬧娂䱗䟗⭶湭䏮඘椲⭁掌擇ഷ廁䃅㎎气᳥澏㆖㐏垹或纉㐎寽埏扖䯌氕目໱䮼榍᳌䎐猩Ἥ圍㿇㯜婍娼侐⯕弥倍㖑ⴲ奶哏宙ⴺ滭糏㭏᭠潃后㶉⦼⻙瀏䮓箵寵紽䮏̈́᭦䧍憉寸檃烬夕姷审瞍但ߺ⺕䈗ϗᨖ甁桄݂਄崠䟎嚕㗄㌩剦ល㖡娪欌忈䜻幙杍䩛䮚㰃禼⯄Ϙ⧩法徉㦬㫁䚏ⶂ߼椎婷䕞笥巪嫌徐⠗ⲳ楶䆚氞㢳槕羓ጕ峐䃬宔݁㼣檽條✣ⶣ羏愐㮨㥵䤏ᚌ枷Ṯ俎ㄆ林淣䐗焃䞤㮅焾㞓敱布憎掟㰉㱝䳕⮋䗢㾳綆ᔅ珪㭟ᬿ䚜᠟⫉仔纚埛妽罌㖀᝕⹫淗ྜ㝺崻凌憖✫治䉏̍孊㾻婎ᜒ㏰㲕乌墒埚㸒灄ഘ䭦㾜攏揅㐕㼪喽恋ݫ寓竤ᴞᏮ㤅牭崆៷⺝嫬༗杧寃甼ᤅ唼೛犽ᓆ瞽岣朿勅㜯夓䃿我丩㳎剾磍叨歫橞┋筹㥛䎎猄ݘ糝棭娆簖墛䘇䬋楣婣寎≕ܨ耜䘿䊘࿖㶋䬌ऍ㮤伋䮿∜䧣彻屾䘑ᜩ巃浞ሃជ屉䷍䄎㞰᡻吖澙㟿ᩇ対挒䜢㸾哗⇓丵奥盝Ԑ瞂䀝䏖憌矠㺻旌俳᭥㬍圔箑瞐䀇啾ᾝ睤岺夌磲ᵑ民唎⦍⼶㣒曭㛅垘兠䳜㬎⿧ⱷ撌戟埶簻唼瘄㝔笻毞┈ចᬣ癟ถ矆糉溏⪗嵊磃榞渉吖磰啜匀⥎磷瘭紕㧹㣦䭞縘吞紫悞℄坛歋悔甖ས⡮垞吀䦶⿅丽㐖ᦛᶷ掽㬒༿汏狞ؓ栟㻻䄝澤ᷫ䐬祚㿔㬫玜王䞍絻撜䰔俞㖝烿很矈仮祷江⛤䞐篺䡩ᗨ㏷傆㚚ฎ庺仡碉樿὜࢕㷪畱沬犮䅞ལ粈嫒㹖窏栯☸㰓⑺⼣經牟嶖簩∆㾥樷碳濧✝㸔旮羉疀ఈ䪞皛▊羫ᙂ૗桯ⱜᝓ罫㜠ɪ堏密緛Ⰻ埒Ỳ㠡昏ణ枕ᔻ䄚細๋夡務㔌箫囥碿⻟〜坕ټ⾋᱓瀭䊡⃺ခߍǇ箽⪳᫽Ḕᡈ଻䳕甠⊾夦氀㞡⹦祟残᷼朔ࡂ澁ɥ獇嶡᫻㖌xᙣ篘቟ᒼ搒㏧ᝓⴀಏ娞㰹砱ᢢ繸守ၛ⺣ୗ槺ᾐ瓀昁䯐峢Ҍ昨䛭ዔ仲⒬䉖梬捹ద┉ᴤ䔺䙦夫⓳㏈淂ဥ婓䂨ᐨ䆬⟱墤猲噤椪䛽޸旒࿀噗沰犋↮⠌᭤✸Ṫ熽擫՜䚲㞭⽁᧺㬴緜獯䆖㌦⊁ゝ乶ۙ⃏ᴢ瘯㧪潘㶸௸㧆䶙搶灯举߃无晜囔ᗳ伧ᴏ㟭佡ᄤ◆ၽỒ܍曠依砒䡗᎑絭㕭島砤଀濏䅼祡房⽝䰕൯⃕紞琞亖䒩Ȍ毙䆛祒滷ṝᶑ偝紨济ศ⎎⇙ı⾨Ȃ㫲᧑➣ⷕ䷽⃊ʞਃ佁䰚䐿翃ᄲҞ浯㵃忓牆唨̹熳妾⒥猇ѵ湞ج⒨晣᪒㫧₵籑छ䙞⍛⛣箠☦ۼᒀ嫴☫扐炦⴩௣䅒ብ琎旍䇻妒ᓠ垽窮㱎䤉ⷂಔ⦱垦 廜ᆌ䑺ᤷ⋍Შ矻䢠⎙ཏ倡ɑḌ瑳慸ᮠ᥿ㇼኬ⑆ऄ䎜୰㸆␤佃枬暈ӝ櫟⵼Å屄䂴╅瓯夌ᴘ紽゙ᇄ㨕殈倜窮㡆䝘䈹बぎ睦吽炗刞ӗ戟Ⴂ缭晈浐≘ࢨぱ⢦⌿㢌ↂ䛃⃀槼䨩篽点緎煨⿡㠚ᔺ䁺መ婐Ḟ㫃Ԭ䶤)洳瘛从汧儈殤弘䔼᪈孽暯㙒ㅒ挲ヌ⣞⫤渿㒍ㅵ檯惸䲣ㄮ㉟ᝋ就ྴ㰁玛⌍沕ሑ㦤᪛ĂВ㵸ҩ尹眼㏾䧥Ċ碋ἓ䝆ᎋ˃ᨬ⿻Ⴊ嶒ࠬ㠲᳦¾垡內䚸ᮝŃ䖬偔壓䉯烄⛱ⱇ⬸粉㘯֮៸硢ᾩ䩕䢴振焄⛆橄Ἷ節ᆭ䔍楀抌⤓煈䍁⏥ࢼ㉱ӧ┸䊋ㆌ┧暸䩂ᦩ⹀⼧ȿჼ㙞ⷦ⅍呡ǚ䛱Ꭸ眝֮ᅛὲፏඅ䲱᯦笇㱷ਟݲ湀瓔ㆮ੘⒧类ଜⷑ㠛爅௏戗䝹ჳ⼲澭ٚᦐ捲瘼㟞ࡧ搳ɤ䦼сᒸ埃㉯俵ӌ䎵২㕱篦ㄿ岆⚧䟮擷㇃㰑ᅒ惊Ϗृ䋩琘咷㑵绖⓿枓㥲乩久罙籬䠰㏑₤»墏ㅯ䙳恈䕳别I൱Ꮐ䪠〮䨘檶䡽⦫䟥ᓈ叼䥯≅ᓕዞ相ァน猸㒉Ħ⚾᮴䧣祯ᅆ惪የ猒⟑㛇梿㊐ٱ䕖᳻߂䣑㥖ᔚ卛吨䀑巆為ࢃी⒢ጘ䎲繩畂᣸揤侬㉉杅㈊牻扫䛂῝ᓲ屭╏㒠㲶䡌┑፥嚶߉懁妍ᮘ煳怖煀碱⍚䨲⸉֋᬴᪇⩿ߑ᠘枲噯͗攎吘䤊⾎䲅䦲ተ熿➥Ḕ犣ギ䥖⤟剒଺㦑悆圲⪚焥߉ᝁ㲜獩楌唕䶑๺㨹᳅ಷ䩹न架ᑴ䌣峭⍝ᔔ㍢个㰱䥅亹ᖧ懿䔪⻨慓纫⹑ⳡ畩䦨㿩⛲ʸῊ娝䕡ᦶɢᐒ䩊ᓯ≎乢㕑律䚶࿚ǹ䓁澔拲Ѫᩈ䓵卅佺㩹❚ᆷ᚝䅈枙᜻ᕳɩ㩘甌㍮业␁㥤疳瑧਍砻᤼熍攕㩟䣀̧࣌噙ᇧ⌻橭妑䗻᥄䏓杭ㅙ沭Є䥠⠹浘䆰㙶Ȁ䤀ᡌ噂䫭Ӳನ摶䦦す㢄㚳ᚙ䥇ᤍᱬ矒ຫ䝌Ӫ厵䪴⍹晙㖺景ᨭ␳擴已⵬ˮ䓸䎾䲘㘑檄埨㩿⦲獢ᐔ湒埗捎⓷㉙䲎⮹ᒅ䆾ṣ⺹✾ᶴ礢枩ᙊ甊Ѕ烂⤹禄⎾ڕ纴昷ሴ竓৭乙Ჵᖕ䧚⢹ഄ䦼౶᤮禦ᤰ䆓ᛯс䔛㘚䱰⸩曺⮹嚈֫旉⻬䎒⪪㝁Ⲷ犘㛂ૄ劥‧⥙Ↄᆨ浰杩㔮湈䠦䐄㚈⒄થ䘶╘⒰䤔ᢂ㽣ୂ౅㉅೺ౠޥত᲎瑔慖᫬ဲҫ䅅汽挵䏮↑嶁ឰ紫熾ũ礫ᚬ垓㻫୙糮㥡玄尾䷆斲ẅㆃ柏᧜䒸⽪ᵈ岳叠ㄡ❆璥ួ㪃⧗♸呠思姬住弪㍡࿺㒑І䮵窙㥇旷挴䶒៨㫰䋩劏乇人⾅ⱷ劚㼞昗῟ᓓ濨ᕇ垓ୌ亡㼙欷ᓣຒՀ❑ᳬ疒⹈䗭᳏簲ⱖ⟩堵瞲֠ՅᙡἏᢳ瓫ӑ䳤挽䣉⒉ࡸ劇᧪⛿ፔ硄媭湇⢮犌䤶㽩熄徻ڑ䘐撧ᚂ殽䣭哓᳒紀⥶㞙ᎄᱵᯉ礼篮ᒨ箲纬煟ዋ஭䧮㲹㴅➵檎旂䜤嚢划犖乂዇㍊⳾仙⴦኱䊒⧀攁Ჲ䙳⋪䍀抬╿乒ⷩ剦㾺ຎ▋᝼ᇒ帲坈捐˕㍘ா⥮┅灴寄ؚ摋Ⴊ䏳ōᭇઓ㎏璚㗅ጅṽԪ㠼倿㨒煪糍ҿ䯣烠㤚制䦃岆䖛䘟ᐪ泫⃎䙨挚⑬⨾ド塴羾奯ᗪ搤塲粓ํ勖㾚⯿仉㋾⯋煽煤ॺ宏ᶌ態潪Վ䴔஀䰺⸅㿆⺺᪃ᔩ⑭ᰒ焫㟨ˋ抩狗畩㿶Ą㉴๶◆ᜯ᫒磋烌䫑攂䪖⩥㫉捶ㅺ㖟Ǝᓏሂ秪盈潟糆䬝⶚㇅㣷婰㕤⥽ᕩᴴ䭒⇋㍜櫗㍓ೢ㧙冴彉剤旺╬孛⽋໎懾㌞猶ⰾ㦅ཱུᘅ疊啞喌嵊䲋䁏䫓烃䮟৥ⴅ㱴恳熝䗷ᑀ徼䗓绍磛㋨ξ⼗帩✷ሁ禝渪☖擄䒝㕋彐હ䩋⤧夁ȇμ㾬ᖾ垧ᅊ䅫翬⛃⪺粑䨭㜥䳶屻璗ໝ土ၲ旫揉惱˹摺⮗䊵竈ぴ㕷䄹啤僪易ㅊ嫞ጋ䏹⢮導拴⦍冇㦂稈刪婪ዩ㫇㫗⩥⧩ℕ⮥᭼㶔㧖ᖾ匐䊒᷎歜˴猕保⤕ழ᩿㦜ԡ⛞帤奊Ὲ絒㫊⪟⦄↙毷災䵵祤ᒡ妠淊୯嫟ᢾ猆ⱑ㮕᫶睶㊈嘈㕲Ớ濋⸫໐㫗唅ⳝ㛉䕶ⅶ൧䧘呞幦䄊䁉৤㫲⪕⢙㐕⡤平ᵧ㖀ផⴲ窂䯊೅㫰ᨫⵅ亊眅劽ᦎ䖯昱ᔊ穪䒨幕⚯琓烘⪩䣵磰㎍整晱堺瀊⛏绉⪲᯳䰍㈕੔ͻ൮ඔ㟳椒堋ۏ孖㬏唚⫭〭䆷⾼ᦊ痜㕘ᄬ尻ʏ狎攱᪥⩹⾕ᖴ᭸㶗啸㕪孆粊憍佋ᚸಒ槝㥵⥕⍸槐⶞ᓼ峲岺㪏噑䚡卒歓⬵׷殿䭷ඥ㗹寬瘣凲㧙嬃˪槻៙䑕㳳পඕ呩彶䘻䟳⫞櫶β栻㷍ɗ⛰࢛䕰ᗥ嗆渺寨ड़皹⪉䯵㲍濶⛴卼畽㟑垶疺֍姇䛄䬚楩℁ѕ⭴䎈䶛㛵彺索ඌ懚⚶橺毑㒍㊷卻楪䷁图娟ો䞏监盂⯖ᅧソ嵵彿啴畳䚹帖幒巍坟盅粌涅㲊答╬⢟څӉୢ䭩扐璻Ȯᇔ⌱▥䆱塲ᢘ摖ቢ⧰尅穁棭桝൬⑑壦ᄷ彏ㅄ憲ᜌ䍐嶬猫䣑ビ䤴⣱夔䔶呹墚䗋㕕嬆灋斈䏘✐⭒⨓㭅̚⤼檈᷸㔏᫶扻淉双糚㩀ⷛ⍭㉕竴綜䶣㜮制䩊囫◘有櫐⤋ㄅ䑤嶳ॼ涑ᑍ尮烝服䇍曟㉜滻⳱巗淾畡渐甽媣ၻ⾎ෝ漇櫱⶯⺵ᾗࣳ涌ⶺ㘧傶斛⁯៕໴⫦橭㊽橶⢅睪ᜓ咂棚捛Ď㏐䮙ᵗဆ㲅⹶♼獹㔻垣嶾摚㮎૟㛔ᬮ渋㓝Ᏼ延浵㵷㗑嶪忛⒌㗁皴审ປⷽ眔⏲炸⧩呓ᬒ䑻Ⲋ䗌檦㯰䦅㏹㔕ᇾ宆㸚᝻嘪䋫喍囖໢窽歾◽曖㯺➌嘛ᘗ卾粚ӯ埆匃窻滳⏝⵵婹û渄璝冶䖓嘍ㇶ廫挡䩯㠭ᔕ奺杼㺼咜䍞嫻确翞ۥ窍瀟✲᫗䓶影㴻璵嗞䘚ᠿׅ䛹挨棓⻝䐔ᯰྉ㵡皭嚡瘛濍◊↪㪸欛∝縯⻽枰総璛ᆨ煺㖭ᗎ䇋㨸ᰟ㫕-䓽ս⸌ཛ姞毛⡋្皸ࠐᮠ矽烵滸潸䏭眧咶䐧⠊ӈ曻㎯䵭㬥稅⽴羟┼㔡圞嫂䮏ɨ嬉穫⶿⩙稕㊻罠啵㝐㠡欧༈מ盐ڄ漀揣㝧烳ㄇ㖖ന㄁翚䠾㢅Ȟ捄ᢃ㌝ᐶ⏽烩䵑瘏報湻ਈϞ㛀㫹⳰睩狴៹ⶃ̦ང㒁徻嚭ཐᛮٌὠ权㶷䖅ᮞ綿ᣥ墡扛䠹炍懫ڗ澐犵৖灓ᣳ⏔⤰㫱犛洹㏜ᆷ摀檨樭勶扑㝿ᔩ๵宎毋稍⇍ᆱ䙒ὐ簣浵ⱙ瞂䏮᜝傞煦䠌Ⲍ刅䙿⤽㚭ௗ╵ཱུᴭငぁ笼㒘㻖䝧構䐽垭⹙嵴店ཁ儑欚伸壔㇍ۘᵸ櫉欭㹜᩶ᵂ䭏Ệ翧礏䗜刐䍊ᩡ⒍༖ⱑӯ㴷㰄㺆汇и೟ㆲܮᬿ⮦氦瀵℔⍔๹淼曺䊏梊໣ځ浨翭枭᱖᣻掉㗌㺮佫ဈ࿃壟䙤ᵈ操焮偞㾛掋࿜㫩猻ᾬ䗋⨄⎆渄瑃ᓆ㩜ᙺ፝ඎ妩瑛墺䆰ݜⵤ礽疬㹛彧Ꮺ࿟揉䋦㒹ῌ৽᮱⺰癡᙭橝཭ᖡ们㡞䷆ࢸᲉৰ痨᫼ⷙⵇ乓࣭ᅮ俤㟁执⺽䪝標➦ᯤ昃敭㉜㔑Ꮏฐ㸑祇嶏䲏າ簕ᦐ扣⍮啗Ⳬ涆䱈ヹ俺䶻緞৕ۓࣰ攳櫬㏹㞄匵㚡⒱䐴Ⰸ窗ড়䫋ᡄ粃俵啑㶉Ꮤ瘴㴶䈧ⶽ⫩㇩䚧⻃⽭樆Ჶ澁稒ඌ㢹仧䎺姕᧞⟳Ῠ㲝㺄⩩樿ڴᝰ嗮沨瑈䣡䊡㯅渉ῄ嘴⁦ᝪ䜏䥫夆漫獇烐ㄅ䢬㜢曤桏䑹ㆦ已ᖋ孂偩㬍ⱅ挣㫼㍸㏦ඤ粆㞇緔཮㐥᛺䰍柑㨒柖䳌楳㗬啛ქ㷎࿶ㆉ曆㼻䲟㦮۔ᡔ拃⻬壝⣨৆䷦㤩䊇宾篗㨇穧ẅ㵣筬❔拡㍯擼㝙䦆̻䪘懘㫝ῤ毃晎榺拺ᵻ䰮㏙倃瀾࢔᧖朘夌烳缴䧼㴆К㟅劺縚♼痈㧯䩿殲沓槇๚▴終伆㙉绣ֽ璚⨅穸᫲砣璮ᣗ勭㏽䳯ụ䬳ᱸ禛䖫ᘯᰙ倳݌䏺㳸㷱亘㕱嘇ᬿӒ◘竬峓㕣潍獲Ⅳ博ᕮ㶑冇㜺め㧨嚦ῂ斓壎ᵛ瓱ᎩⰦ㩵氧敺ᒊ䧽☡ᾌ溳⟆Ӑ㌐䰄啭㑵柺㞿疖懡埙Ḩ碣㭮䆹䴟ᦴကᐵ窚怈冓㕵ិゥ㬽ޔᕐ挈䎳丏᫺侇⧏⋆㜴嘨ᨓ⟍㌭䛔Ԅ㌳坭㽦篺帎庄嗗ᛪ奮▋⽎⵾嬓㧕ⳡ忕䍶慾ᚙ嗥禈媪珳ᣎ⻔北⬳౦㞕带玮䦛ື坠᫪挻٭さ竬䏓Ⲥ凲侧⹸熀ᇋ✖Ნ氻ሶ㛝≄⎡⺹氵䏋亸抎෌甦᫔㷋㡶䛚䜕毻盽㻉喓ཹ掂䧕᭮⤺汓⏮৙᫯氏⾄㇑糷罾厑姇嚢ᤦ緹὏繸勼Ⱅ⿂㑸罦⵹⒑ฅ春家柳憍絙峾⎫⾃㳕珶ⶽ熖䔞᠉ᱶ碻斎捖⺅᯴癛㧩䧝嫽䦔นᙖ尒簭剎㉔㜇ᭆ泪㇅妆᛿ᶃ喴㜭巖盓廎㇘棵升ᗾ孍喷滹妀◛ᙵ怔泛㻬ᛐ܏ż⽆㸒墖竿΀淎囁幖烩ԍ䷛朙愵仇㟉僖憍ớᖲ⟋婺栻ឌ磚笕䰃Ɑ摭厶⚿⎙旛稣夾槻㈌䏐紈珵Ⲭ夽岝ຉ暍䷝埨度旳溏ᦅᜏ䶜澟Ⴎ痖坸྄ⷌ盥姡㍻䦏᭑἞ᮏ⴯㰩并䲺忐嘒㞏洉⪻操ᑔ䳪䍉亏㠒厖 䞕巘矻墪系㛍⿜⾁獖淿㞍棗䙸殌䧍㟯實篳ဌᗚ⻯⬷丯㫍丧櫾ę⛼ྖᨄ纻焏獳延㍋㠏㏐䰮䟻㞙檤໛嬞ⱙᐾ㋛㻠㕗ⱟ㖣唯ι儊勷㝇婎窛䵵㷚ԙ㯂⸛㽱䒶⯹䊘Ḇ䙗嫊爧᫏ᯗ⬌߁ⲿ㪍籗⵼徏䏗㙻彡撧⶷ߝ䈉䮋渀畃簖叾⮖㸓暌㭁熛䀿ៗ㈛䬲ẙ㨽滖寽⻉世㫟ᨱ嗁儸秿↟᷽Ⴡ㱎卢恾ࣔ㄄᠆劢斍ᡎ璇ˢ巣݄繎䭨淭⯂⊢ǰ姲ᛦ笻バ冒战⼁㈃ࠠ幑ᆕ䐙匤㤪敫䛍哚㼑ᆺⵀ纃璯ᙚञ緲༚孱桓㴎燱㇯ᇒ῕ᑖ炮䍘垌◖♴৮盛〿比৮䝖嘈礭䜮灚焆䗳࿛怆燕ᰏ篐᧦݂ᱛ㋝傖丕掉探๼㴞搋伿柕焒䠑众堽傆瓸䄚檰亸㲿㩛㐿䕑宅୲代㲃佗嵛ᤌ⬋眫怉知妼㲜ᨏ䞠洱埙究ፚي㏓箨㡪溇┾䉿直Ꭾ濈玓暯ᕸ㞘Ᏸᩁ妓㙛䌽㧑׹筗喽㏽嗖烟椊接砍屳㐇倿͜ᬅ䯈Ḱ繽宮睈篞昒๼娑汧笽冓ዶ䞴岌砓氆䚖涋⊫䠓ᯅ淇ᢍ᫘旷❩洔猫缯⬗ㄌ珬眆㲞翣栏ᷛ㧻簗᳨笃粯湘⛗妥俭ᦵ橫᭿䦞Ȗ䟟ὲ痓济ٞ欈掮癬㱡稷䥕窑旹坼庀禓䩎͸㤕綬⻃㫥燷屼㝛㬏室峈爓嗮彛儇琎᫨’离䁼媑朝᠑澐甫懯䡜挐ᯮ⺤并狷౴䂗㴏挢岅㊋䅖⋚㬌⮶稩㣆睗癬䦐⸊毖䱐篃琮䃝㔝暽⹚㯵篭双௴䜂厉濢簾珮燙猟ᯞ⻦㬌㧧ݾẚ澖睹澆籛篯⏛漃容嫶㷭⥷䗔喞Ӊ揌淐筛斏䇘㌔ᯨ⸭㢭綝哾ᮓณ㝇廖焕箏㧼劆ⷡ⸤㢙梧ᦾڔ䘜枏ᾩ㞻䊎૏礎篆⬵㰕畝吊࿜׮䍓䴽㡊抖⯜㲅ᷖ⺥㵙愷ॿ䯖Ͽ廴᳟㥃巏㩹煘巯㙓㭆挻௼☊䠈㻏㝋笖ᓟⴗ޲澿㦜供䡔࿖⌁༧ⶰ៱倎䳘䗥䯃侁㻃絛⛽翑䛣࿉ޅ媵䷺↾眑惘Ἓ㬃楻ᏽޗ揨睫ὢ㹛他࿟ਜ㔺⼇湲纗ჼ殗緽㟝ᴾ秛姻杘嬔␒䮣ⷝ棯⻼ᮟ⦖ᝯ㑹縍喾௼垒䎰庉她竳篿᝼紊䧅彺ඹ䲿濘圀✂Ὼ㹚滽牜煙␑栌後簧亿璞؃ຩ㛝㹭磯䣞㜁揤毑㱈猓浿ঝ碋ෲ⾑瘦灇❟ஒ珠㞎㶊爇砎庛ᘉ㦪幔綣歯᫞ᥘ㋧㶚㴐ᩝ炿๝㈕㨃瀀累㌓磞库䷵瞖㼒瘷櫯墛ਔ㞡✬砟ే᪱⡱৥↟专啃⯉ՙ⌤ֱ㪲㲩罇䐡宵ᝠ˽׬䖳䃢㥚࣏矑䏦೹ᣇᶳ扤੓x⹘柎畯ନᆅ⌒ୟᲛ簓㆖弓⢀௠罐帗扯䍂ↅ剂㻅櫏ᐿ㦗㊐㇎❰糸俱ⱞ桸␌厹ఆྱ⦁㱏创⧬⑤ⷈ弈㪸䵞䇝牲⧵ⷎ䬐⍠挬穒璷ᑐ䓢ƁⳂ儮䍵榫Lɠ ⤽†ኢ₂恄̠ᛰᅡ倪✡〸˝䬺ፈ᳄ᨰ䤱營♌ٜ章䴘౰࿔㶷㷫琦揟漊ࠜ皀稍硷㖭৕毶㟕ು磓卒඘䈕᠏依㧛礳᧾䳎᠋⤫煫獏䬀猘◁〆঵穤⵿Ĺഥ堎怚翾䒏䧞朚ᨢ澩Í篪᛿♳渑䁃怌卛竷曎᧽䜂珽漤给炏爌厗琄栉屁砷刿㲞矝氄庸窋缓兜䜚⃱掲㺲怠ℳ呂粊粿璊ƃ⠖䲚樅籱ᅿᘰ䂧俯⌊縷秏䬞笘ᰌ応恋竏曟ᮞ棠濳㾥዗秒箞₝樞垭⟃籓筳ࣞĕ௨㾡潤⹎嶰碽畣涛偯þפ⊘綑戏࿹݂㽬ᐻ縚櫇瓞຿䛐⚞洅娙ᘒ ƿᾦ従编兏窷癗掟兔㧞䮝皣⸖嬨翸䀣彏⃭紣Û畊ⴻ巿㖮倣殘ေ簍ᛯ澫ºጌ㷂礳充ⴋ䷍➮廜䁚⠑愌揠Ꭲ型弓綎窝朤䀠ྼ寒¥怲糧ᎏ疷楊ྟ⌨ᴜ砦嘑 ⿫⿒䂲Ʀ糨ڻ烀᥿䪠吠ᨢ瘛漧倸濱䁫羂糶䅏䐊ðሠᑀ᳀ἢⰡ烣⫢䁒狖䂬绚˓簏灐ᚴଠ䑔ᠡ厡朠䖦᳔࡛粜Ǧָ̨ॏ憀㳟㖡㰝否氓倰恉濓¸峺病礦Ȑ᠀⁀槎瘢磙ᄒ瀹ॲߏđ丠˺礨෮Ⱐㄯ⠡歝搛筒䀰珸㞦⾗笘㴢҈९扦р昡䒢ჰ瀬 ࡅၭ䉳细Ϭݿ狐ᘚአ疞岢မ渒㠼翥徻䂰>͐ư݈ᝈῠ嵪འ䄤ዷ఻忼႞䃼Ǔ́≼喨ᾔŀ䏡ӕ䤥య䰲こ⿚⃋纶Ώ竸࿐ᾰ㧠慡Ӡ笥猥ᐴ㡗恩惪䄿尢碐ରᲫ䏷㾚哜ߚ垷嬈၈⭣幜㰲秚爈ᒨㅗ᛾娼Ꮫ梔㞈曻ឨǋ紒答睰ၪ䴠瓞ḝ儦毆䰻修め%䇿Ψ҄๸‐㶀嶡㲢嬤ਪ〺ъ壛䂥Ⴇ͘䌼൘ᦼ䌀皒⮣䲥䝅㈷䁕炖㥇䈑ώՄຼ仨㨠❁⩢䬥縮搰ѐ⢝㾍䅎Ζ֪නℨ⩰呁ᥣ泹愩吹恋翘嬿纸㷢筡砀ᚐ⭙♁㎄㒊䐯ଆR箤Ó幃ᴙ㫧瞠Ⴠ⅟ს⋸犤⇀⨹ᡅ䡤⃛䇾䆯窜୨ᷨ㠀噡喢㘧礬ȴᑘࡨ儞Ȃ䍜٢ࣈᘈ㙐擞琢䲤ጪ⨴䱆なズ愫燵ѝѴ᫾䝰䍈⾣窤礬ᨽ䱇ၠ僭䇆䎥ۘ೔Ḩ☘⦁桢庥怖樂寤䶾ൎ縤䍖稨㝥拷姀矁ᏽ⋚䋰ض`疿⾍䛔洫㧧璬ᆹ䊰咠㔢䎰⬪栵ⱇ₊僉䆕䋹Ҝऄᘐ⩠ǁⳣ㳀猯怋 ᡮ惂䆛Ȯ֘ິጨ⥟࣡丝ᢃ挩常䱖炝ロ⅑̂Ӗಌᯗ᷐杁柣嶦弫ⰱ籁恳羓⅟䉧̼ܺᎈⳐ䧺ǔ․ᄮ枏㏧䁮ᵣ漈䌧篎ဍ様゗ᢞ瀢ማ㩱㨽㗩ᮬ罘ȒЙᥦഷ杊̐䍁ణ偤₨‏㱛ᬡÓ绨⍓ްฌᲈₐ採⇢ᚧ⢶ᘹᑛ悍僠ᆔ䍔ࠑ໌Ḥ㛐搱㙣婥ᬭ䄲硄Ѱ浤ᅯ䉿թஜ៸⽐愁ˣ䎦ᒪ娷䉅②छ∗磯㤥瞭惘⡯ጁ㼜⮤ࠓ✃≖ូ筰继㲣Ց୭⸟䪟ᬱ夣㐘ث҈忢ᵍ払纙䴘䖬૜ᨰ㽨䤸散㌤Ἥ樴籃ᢉôሏ䉖ڞ৒Ḙ㑰綱㿣接洮剂䩋㾺⢩䄹∢憅ࢌᣴ㌬㎁⍃⠤Ⴉ攱汐䁼璓ᅋ͌䓩ॊᝄ㛨䊱㗤┦ᲨĹ᱑૕₯纕㱜䕨ࡓ月〟߁堝帓眒戼≋㡣ࣰ儳糃竑੄Ụ㵏ፚ䆢㱧丮Ĺ橎咃ᄋ懦≁⍕ॷ橄㕀碱糃ᤤⲫℼ⩃ѹ傰Ⅵ䐖Ѫလ᫄㳐䗱患畦ҩ椼ቅ⢍棤⤍⍡䗖༊ᒤ☈潁⍣㦤䴩ശ⩇璈烒䄠挨䖷厒᭰㧰吖椣吚㮕ⴺ屈Ҡ⤁缐䏖䒥৓檗剟ѱ䊂入ㄐ嫉打឴㺘入ӑ碴ᇧ洗宽ᕢ翭ㅘͧ瑠䧭ɏ漮੬粽Ⅻ兿捎埁ະ㪝Ɋდ攂冪ⱱ❶㻶᧹突㔇接奥ᗨ᪽嫧稗唌⋳ቐ强ↇ⋔ႉ൪ᶔ㵈摑汱睦匬㸸⁘忄䢡刏␛ܭೢḔⶈ䬢坂ᴤ䢫吾祥࢏彆䆞⊭䯕熾此㱝൦㧂ሧ▔ⴹ痱䱽㭋库糘䙀ຬᡗᛈ栱ႃⶦ㊫常け瑺ビ纮截䗝੊ᬌ㐈粱求呧⬕䴽揾㒜烸燨䎟簒煆᰼〠祑皢␚㨭戾࿯㒝᣹⻾⎀ܽि⫟঻㗀⦂䥥瞇✼ጬҕ壙⃖捬䘰ࣟ护㣘喱ᒃ滦ବ笷㡡桼棯㻳೨䑽犎០⎘棡寍䈛累儵๏ࡵ㭾䆁䈯Ѧ๮ᑏᕘ倱穢ᛤҪ朴橇Ზ⣜爖拯穏ખ៨㴨偁㒂䟥ࢫ刃幜筇䢾繐ϖ簗瓎ሼ㗀䨆形枸ޓㆇ⏺Ბ᜻漛䉩Զ牜ጙ偳ડ㏢⼂➨䊭Ṓ璆ౙ熐捛ࠕသሔ〤嘱狃捦纩ᘿ䉂㢌僀ㆷ͓䟡ྞᯄ∸椩慑僥徨协Ṍ羯惂燮扫䝹൦ᝢ㴸渱䲃乤ख圹㏳羢椝刂ᲄׅ㘒ᬢ㗘䛱䐳忺圕羈克揟པẾ⏀Ӂዡᢘ㼘䐄坝杧ᾪ崺繓䉹ү焭䉈◄ુᒬ․堁⤳䔦ᡮ⤵ᩕ䊍䒬熶戺䓯ா᫴⾤憱ᢂ嵥㾭攺煉㱸䒵燒⋷䗹ࢁᆬ⫈媱◜੅挒⢷⹅≿㣎♞␟磗ঈᐈ㢵Ⰺ⃃柙㮬ㄳ湅䑣ᣣ凱≘䕇ආᏬ嶸圂⩢хŢႸ䔤䉾䄐ㆿ捀熩൐Ⴌ⟐惱撃ॅ㺯⼻籏瑺ⓠㄡ዇䒐䬩ប⧤摩Ñ籄ᱩᤲ煘≰擢儩ዽ䞬乩ᷬ䊈沩ᘲ⹧˂洲潯沅匠熭͈䗑盂᷂㓄䡆㐂⡆̩匼౎䱭Ⓟ冊ሳ䝓ಉ᪔㶟ᬩ祣獄䉪ⲷ㙆ኆ擗৲⍦✌低ὢ℄侩翂片ح䲼ⅈએӥ䧼ᐎӯ൹გ⬰傩䆲Ⴤ䙨確⩋扸Ⴙ৳Ꮡ䘲ㄏ漄❄澑㼼彄嚬Ἲ♝㒙伪ㅴ卧穴䷺ᾨ㻘慁缃廚ެ⊌Ṅ碛Ⓔ炽Ꮡ⎔䧘᯲㧤瑩ể扤३㬱ᅉቸ棘⦵⎸❵੥Ẍ⻤嚱恲ᣄ媪抱ी⊚攉⥨⌅➨䵾្⥴砜䎳擄乮擡矧㮷彰戛捱Ѧ嗻憨ⷘ曱ᾂ哤笔弴䯷ቼ㣚䥬抓⫥ࡲ撠㴐䁉㣣⣄穬䐵ᕟ剳棍㸲⍤❰䵎᭢⏸擩☲乧๩唾൒塰┅䦮ን☆伩ᴐピ䇾㱳ᬘ፭㴿ै㑹㣱儵扲▲䵵Ẳ㿯㟑༃㻧熪嬋⥗䪓⽢䦺Ꭺ⟚䧱ᶨㅧ݉垲慥籓㜉ੀ᪗擀楇⌂䘀䦜䢴⓸翩摲嵆⍨䪽ു璌㔜爑勖❏ໍኺ⊄旁ᕲᧅ啩䘽䵒碎㒣⨈卅Ⓐ䪦Ὴⶄ榉ඳ寄䵩河ⵈʉᔋ⇧劻◐૽樊㴄箉燳⩅য⢳浖犟䤛䧤甍⑴䣞᷼⮴忉呼巅ຬ✼ൟⷈ㓢ই協䓽୥ᢪᲤ凉㳃俅睬確䵐穴擦楓ቕ☤俑Ꭺ⛸䡉篳㟇୬庻䕑窙㒽極勁⛞䥅Ꭴ␔復᭲⸪孨ر㥔ឣ₪ᆈ䍠无䥉ᄦ㊸稑ᬂ桄Ԑ䂷桎₏擹榗㳨⢞㌆၃ਏപ忭兛禯㸍儹ⱷ潙౟㳩穋৑Ռ⩽⪡䲽㔛䈗吉߬Ⱬ␫ᧈⳆ઴癸ǯ䝽ᕮẝ䲱෰ం㝨⿕დ䛒㵯❎䬵᫚㬠䴹♓צ⭪⚰啜橽㓷⧿勗䛵猡῏ᇴ傹簽⊅㑩㊾湜毛ᔈ᥵ᎀ曲侣ᾲₘ刹᧲⇆ᾯ⤼㹂䙶哌᧴㈫⚢䦵ᑿ䖬呹㍲テ㴨劾峦屲Ⲭ㳗䵲旼睫៺㰬䢡搳⎋㜮ᖋ屇噬㽻煌挥ⓔ倆♜㆔牱瑒⿧⫪䚼䱃㪅無䥤А旑俽ῒ㏋㱹ᛳ妅ᴮ⢰⭆巃㤇⦮౗㧼䳫ሊ㈬繎᷂⏇⩨ጹ祈ٴ瓮᪉䴞♍䨫ᝈᱴ桹㫒旆羬⚾煆䊁ಣ槝勻筮૩᭼⇴瞞冽Ǥ湫䖶͆癠瓼ㆽ揉䞔૞ᝆ✘禩㰂䵄䛣人▵ₘ磌槿㎞曾ရᓦ⑤摹悓䧆䇫涰䥩③ᓬ樊半旬䣝᭦㛌瘉ٓ壃ㅩ伾硗ڌⓟ煔珂曕休᪲㒬筹経م㫫㱇幗噮澝奨犣箧࿪汼寴䰹䲓峄ㄗ劶䯤噰礑曈㉚╍䳵ᦦ㖌吱竒窧㛪ኹᅈ䙥⢲ᦿ勨曓䥥Ữ⪬洑ᩓ⼆秩喰祝㙻繭奴猱䙢仗ᣊ㙌旉݂䝄佭䈸㭍䪑沺⤿ጉ⛝䢅ᐼ㰼契䇒故ṩ඼ᵃຏ哳妫䊪昒䯷၊⥬务៨浇৩㎳Ṍ买䤕椶獛Օ丷ዶ㛔汉儒䟇㣩Ꮎ⍍亅഍⥼牙旪ԗᦒ徼有瀃磅扮㖶ᥔ⺛瓩典折时ቛ᛺┌岙䋒ᩛ㭮㜼余䪒峮弉玹ᡝ䫯Ṗ㯿㼑烣厄෯ᖶൔ乨ⴒ㧽獉旷䰯ሮ㢴淙ز⸅⟫㞴睅㩫峎秵犛昗䮘᷈㌜嗙ᰒ㜅䇯嚵捑繼佬䨅Ꮙⓣ䫧ᔊ㸼䢹䒒抇筮箸ᵛ垬烙嘴ᶗ撀䲻Ꭾㄜ澶姓呢伫ីଢ଼库峮祾犐是䬥Ἲ㠜浙尒7ᕯ宺潜幷峪禀揿撛䯝ᬎₜ䛹㣳旆⡉ஸ潚≰ˤ⥵ʟ◽䯦὞㨌翉ѓ䓦ᥪᒶ展ẃ攁奻玒暒䳷ᜦⴌ狱嶒㽇ც䄌㽍ډ糷祄ૢ搫䶵቞㻜夙㸫幄Ῥࡶ乘湵ⳳ㦋勶枓丏ᛡ⾼砙〉ᐴ䱎徵⃟纝᳋㱶剅杯亜⟦〔墥໲祅៩㈃ş嚌䌄㤨ୱ撱഻ᛍ䴢汙沓ນ㑏ሳ䃚栢生ᨙ㱊摷䭟ᕾ⇢妉㻂Ḷ५羼ཉ幣ᴘ⧶势昄⿰嚎⽨廉穒㸄㡍箵惘兰峯ל૿⚑䲿ᖁ⋗ɹ榓盆瞫澿ᝒᆌʬ娋獹➏สỎ⽌䪥ᴒԸᏨ桽ᵟ⹹ⳳ㇂办栄⺀塱⦬筥ₓᴴᯮ瑷㝝᪝ʢׯ玢旴⿐庎␜玥⾒ⴵ幄涷壚乡拓էଠ᜔⺇ᑁ₂呙ᦓ睺ᤔ皷余㺔䋵秿㉻梎ࢮቅ卜企䤣⨶珯ѿ⥟䩧泂示䘎窓इ⇆⠓ᑮ㺂澚ᡰ㦼ᙁ⍛Գഖ㋘⢈掉ᦆ⿁㖹禂䬈劗妱崥侳䳖㹎㉕䗙伇揌㞿ố掕球ථ摻⑄纁ʷ秤ఊᜇୀ僶㭿ᘙ努帷䩋㖰ࣉཌ紞᨟叠砽ರ尦▜呥ᔒㄴ⓬㨿ࣛ㺔ኸ燐䬶៧೛槁㓌䨹ᴪ䜅瑌ੵ㣄⑨勮ℱ㈣摪⬈処␲朑⤓᧚㰐䁵坋撀ከ䔺ድᗏ䥞ᘍ䰢乹楒㻅ቌ䁹䅕ᅩ勦ู੠ϭ䨄廑⛢䞙ᗒ嚷Ռ灵嵋㙩⌙⦧ઽᘚ⬖᪒㠔珩œ⺤痨嶲⣰ⶾ漭☆摣祡䶸峁㭜䌙㔪㬄࿬⦶壉㪟ካ䖶䬞摿䮐冹⏂䏅泪砇䙌岆䛭榘́䘈௮杠⦕ᣎ⸢岥⣬㿺⎩ٱ坞妘䊦爊஻ᗄ⻾挹⢼䋹ਃ঵ࡎ♵泝纅Ჾԣ䪈᝗䯀尡ⴂ浥仫栄塌㑱呑憝抩䒞獯ᛜ⧬圪㱼䏙䦓煻♏㩾᳚籴̋䥐ઇᑬ⠬凞Ⅲ纩凵堹▗₸˂ᦟ⃈旳峭ᒪ俼偉ㄒ帅ᶪ㶷緮ವ䳝禀犫敇૏᝸⣔冥⃂痥嘪䴷塍㡳㓒䊆㋳⨘⯯ᙴ⬜媑㉜纅₫ִᕏ籶࣌䮰ዄ秙䯻ᐦ༤嫎ⲽᎶᥓ䙆㵌䂶ㅒᦊ抨盻䬜旞瘄寁な匥ؑ␵半ྵ摍禔ᔓ։厜✱⪞ዅ⮂媵瞒ྵ悮兲洬婷マ斘⪔嗜ⴜ僺㰒䳅τ羵䝏¹瓔抗㕑䗀⨦晶Ⱄᤥ㆒䆩煋ဤ䱯䦳੉ֆ杣㧈⭨嗸⩜喥㚪突测沄࣌呹ビ煩ૃᖷଂ呱⭒凴㿜䴵ോ搵㓏兲絗㙥唆ᖮ⭸堔ⶔ姶⢂箵絪創㳍穴᳚ᆄ拌姱珕ៃ䷴圥㱒䘥᥋؇えᎰ䩘⩸彔ᔽ䫨垌⻘寑⥊奵ᄓ⥶⽋瑻䣑䆑䬌爟㍈噞⺈偵㗂窅૳皶泎╴拗慸㴊䕀தᗪ⸨嬾㖒掅▫▷⥒嘋᳏斜䋚ᇯዚޕⶳህⱊ䍩䷪䖋䜑墹䫖禙ଋ▥⭥ᜍⷢ僥⻪䠅䉋究ᛋ牾㣓ㅶ⫬ᕙ⫝暟䫴ᦅ㪊䥵ɓ吴籉敧烉斜䓓唽Ⰵᒤ⠣Ꮵ㟟ⷎ潊垅ᗯŵᣖ啭㌄؟沗擢⡸壵㺽∵奋况ۋ䟥䣑╢㊸啶戬ᑳ䨌唑⾊硕ϋ壶槄㎲㫚禒檤㖠檘♜ෘ徵ⴺ僕煫筶曈呴㫅䕡䪺Ḥ歼嚨Ⳛ娱≢矅⤫籴嫏⩶櫖皙檷啚䫦敓⢌巎⦂䜅࣊㽵⋍൷曘በ嬎攩⮾䓭⯇ṵ⤊婵ओٵ懍⥺嫛庚欓ᕎவ垛⪝ᆭ➌忕㧋᫶⫎歱䥗ⶍ᫗ᗩ㎲ᔡ⸳ᵙ㊺䏵ஊ⤆䁩䱿⛒⮲笾喲⭞噂⪜捖㎺烸ߝ檆爓攏䟠ח⑒┦㌺ࢫ๓ᣯ嚲䥅洱➧䥍䬹Ⓛוጟ弝欼柋咄平孽╮噪䩉㳨ᬸ៴Wኾ㖍䩣响⬁ᘍ㠺淅喋⋷嗎䩿䛛熕㊬痽㉦ᕼ䧮妖⿛օ̋ㄴୈ枴僑皞ⴛ㔦䭇┺⥸偕㓲潕翊፴䳌୳໌⦏嫌㘞毫᝖侂奆㎪煕䕪·慉⩼Ӏ╼᫐□䭗敡⬲娹⻺嗵㡫㱶ხ᩾曝ᆍ㫙太⪖堥䣪囝㙺擵₋孶㓌μ磟妃଑㘗⩆篟瑫᝵㍚桵牂榅䷏穵仴籠⫨☗欹嘊⡸娅㖺䊹濋绚巍然᫞ൠ᫒෉䩈㔵⫁前㓊䊕උ䁔໭ø⛂畧劦喐玠圇Ⳟ圊⺒戥挊儇ˉص仁ը䜇㕯崐㝱Ǽ弹㖚丅瀊懷ཎ慰Ǜ慰ک㕵జᓴ⦶嵃⠚碕峊㟄ݪ奶燊⥸崄畐橠㛺䫖咅䈦眵⎋偗崭䃱懔ও攎෯⬏囶⢞彑⨚傭ૌ彵ⲋ戉组䍿䜇ฑ⫗嗱⧒寝㥦俱䄊忇⋊罻૑ൣ⌄㖪櫟杧⣉塎㾂䴭ࢊ⥵Ꮘࡾ䫚喚䛱昚櫔㝓⧱庝Ⳓ䧮Ⰻ哷嫉೶䝉㥼抵斦櫷ᕖ⪻ዹ⹪䶭歡☆睉磼ٔ䎟䚷ඟ毌垔歶即⋢䋵䆺䭷皍ᓱ廞禋⛊ᕱ樲ԟ䮮吾♌䪭伺嫶⊋⣽ো⥱᪣㕄樲㚀楖傮⟪歵妻ᛵ纊䦴૕͠䛼䶵樫敂ⶌ嘖㇆罕Ⅺ絆㪏ʺ秌军曺䶷᪣坼澁႓Ⳇ剕֋ཕ湊浰磋䅩朊ඇᬠ㙇⧦岕㯦槵澪䆴揫೴绅䶝䌰᥉ᬤ呀氪ᒣお䦭塻旷㒉⑶曝絧ᬅᧄ夐ᜌ梀厓⧦巭犺牔䇍ӻ䗂獱ଏ䴭ᩪ㙊濭ဳ∆䛵ୋ何׋⫾὇冘㴚䶎糳嘬〜彵て䓭瘺惗䷈䋸⻄Ⅲ暸ⷫ䫣ᒝ⼵妃✦摵ᑊ滶冈签䗆᪆᜗յ᪴㟲椙帖ቺ獍榊૕᪋䭹䕀殄㪪ⴽ᩵㜺以奉㵶䔙୻卥獍糿᧎㹠ᛨහ櫀☑ⴥ垽Ⱚ圭䐺㱔曑᝸ㅖ柛攔ൾ䬲㛟⾛ᵽ㤲䔚尪ї喑⋳嗑᭬䚬ⴹ嬐斆沔埳ㆶ嵭䞓๖ތ᳸⣂ᵾ⬖䷦嬟圫⬦夻㷦䍍侺ᅕ⺍❸㻐⮉╎ᘚ㲡㖳⺡ᳵ⧶札㦽楔⅏国˗痍嫘ⵍ嬒㗢㘕奋㤪煭᧺棔华໵◇㕮笕涁ᬔ啓䡅嬭␖炍⿻㫄厌⻺䛙㭸㜆ᧆ宔垺檶囥ブ窕冺v竌乻凂綊䛊㕕娥㗶漚汋㏶娭ᖺ㳇෌ڱ淁䶶犻ต歙樃盳Ꭹ〫ᤕ籫⌈䳩㒪㱊⻖爺㸴䨤⬯⽇梠ᴺ㵅ਊ櫥᥈唂䟯俎夙甭Ჭ䜖漅⟓⢶淭㵺䝖愋婶巓൦眈涺㳂㜑䦩囗儖䛾栋䪵ኍ᭾㷕ᎇ㌨ᔹ᬴ᖄ瀁婋㻶俍烊绔巈۱ᇝ浰⛗㧟橴瘞潳倧♢唁旜㼷ᢉά᳝↍檢発㯎板⳴呻⯴䎍医䷖䤈惲㷘䢟⫄ⶻᯅ㑧⎬勝㿖栽㝛橴䞈⼵珞ᵴ㜝界媊哺湞孎㔚昽䦺睷䌍懹㷅⹢狾෶㫾呩⿴唛⢏఍哛娷徍磻嗘☾⺿涴ᬪ痜歕崉㔍᥽Û㛔墈坶懏嚏᜘ඉᮋ㙹湡崫᢮䐍ӛ⷗ƈ凲࣪㯕༔嶑礌㖅毼嬇㇢惽៫哗意奵ۈޅ嚷ᵡ宒皹ⲣ圇㨒洴埪揕佋僵缷൵⪽㖛娨瞾厩咛㆜盽捛ᗗ璈䗲痆絻囮啍㰏㛹澥徇⃆掽ㄻ井终໹緛ᖙہ嵥⪐垌伓去㢬曍᷻䩴㈋ǵ䟞ⵢⴴ㔰楾皀➛儻₾壽瞪秔罉๺䏝䮚໹巹欽㕶渒夷⢌䫽ⅺ⡗圈⏲淋䮓皧᷏尖眷䱇ᭇ㪣㲽䁳䓕ᖊ䵽䋄㝮ᛆ㷔ன眡浇厷ⴎ叽㉻ەẉ箳䟔⥭ᛥඬ稰矹ଙ副⠆亽⡻恔䮏䓲߉ᝯ劾ⷆ㬙㕍棓嶛ギ䊮㣛䱦ᾈ⋽䇊⽳仾崩孑睔涱劏⽰嫝泺ᬔ漊⇼໗⽯㳰䦡ᪿᙲ棛庹⳾媽⋚᪗硈籽埖潬粭മ穙㖫梕彗㷾拽獚㓴ᮊ⁴⏉㍷囑⸛珶㚨泠≜㣀ࣵ篚攖Ἀ秿䯘慣Ẽ絞㮮ᝣ⧗巋⥞毙ᔛ侕吏⛵࿌摧滺ാ᪃㕒毦婷㢆匭槚䆗惋έ柂ྜྷ⻄ṷ婤嘹厧墱⒮恍枛旕る㽽母筣䛞巓婩㞃棯姅㐺繝䈛ԗࠍ巽᷎羘㻄洰㨭盆橶匧⿞碍去啗ଏӰᧀ彵㤋⵳㩊瘜⸧噧ⷖ䈑፛㴗䆋懳⿖Đ㋸嵂対啗棑奏㬞瓝ᑫ珅昍઀埂ᩲ廅ᷪ宇眕য幛ㄊ攍籺瞗刏࿶罞㮊㻭啓窿电⵽嬟㒎旝暚ਕ缌䷴㻍ݽ囤㷼穋盀ẕ庠溆笝篒籖嬉ս痙徆ʭ䵝㮏疧潇儿㰖眣ႊ琮㼌⿽篋捪缘洪㰚畾俙怟⨮䵝甚澕婈ᡐ忓㭲缋㵰ۍ㛒濽兗࣒䔉⍛ਇ䈉懿今ུ⼖㷐篐ಫ淠㹓⤾喕⩛䫘椋≾৳♶ዾ㨤線⏃Ↄ婌⢲䂽ঃ紛㑡䵠¾㔠笙㩖㈵䞗⠧澰磸֬٪⊕⟎␀填琩⒐䣁်ຒ⳩ް硳ℭ浀禹紋伅佡㮧ᩚಌ⡺怲⇄̹᪆͈渠㒢㡡䘫䡛圩⼙㘫煿⎬ᮛ⨲ᝆ◪䖦栠㉅炎㼺⾣栭幋ݱ愺̬ຜ̞䡍२ᯒ㴫⨨ܴ疁⽰⻓业྆搸㮖ҁ穤ㆦᬮ☺宣ᢜ烬泅䔟䇔∝ĠূḈೝ㚕焯㦬⑙⡹ძ㪠梍ީ稹䵇拰们奣㒼㤮⏆ᨠ⢛䞀竾ᶪ瘘瓭⍤ㅰ浽८䙫叴乣素梃⍖偻ᠳƺྙ便ந棰⸢㰻嚠牣撠⤥忂灉䆒˄́⨨懚佑ⵓ墴刾䉗䒘ּᇮ用䝒ෲṤ㸲ᎨⅣ㦂粕夌‫ᒜ㶁ሊ䍩ᄱ䊋ไظ˸ố牦ហ㥉剙䤳䑞笴ú䛮䗯⎎忳ሮᇬ堐嶁尸ン姪寜ލ咴䇀`ƬҌЪଜ㠸岬椣咫䠸甹ᐬ㡑్ฺ囔ハᛱ姘筧䎵Β不ⷥ棻冯⌺⃝ອ∔㪰࿱䐠æ秲直㉕ᔷሴ䡞䁿竫ࣉ௨溮厕ٚ䊮嵦⩞䢋嶂ᇮႲ揅䘐刾嶨煱匞籦焙⑷⬶Ꮞ僿桉ᶦ抝ϖ῾槰簹љ祝䟻✑ū䨼簩䰭䜝ॎაΡ䲈ኤ⎞稣泐✢盷晩䣶倶⍥䛹෰ȊkӠᮈ䶧㒔ㅏ凸ᒊऋ咖揂䙛吲〃廸橽 繆提ⱻ౓瑤㌘數俀䵦榀∢吧 ⋟燠ᐇえ⦢᳤儨晇⺹ဠ徯瘬砳䀨晤冱੏䝘疈惤㑰檲缽䀰䊔浧帤〮]硜⤎䙪䂫ű૆㫁桠G䒮笸䰭ण〉爊࡬↶὜ㅸ焠⟀䂰㖡⼾ᐦㆾ礂凢側絿ඣ狤㈘獁嵅ᣰ焛㬢ᨯ䊐䓦Ꮺ紓Ꮁᦸ╤盁粪㿀瑯㑠ㅐ䀩䔈਌㺜䟡೸䄂㤂ன䃑䬑ቒ复ᑝ䢜ሴ䁒儈⠅໖ᵈ㎄泦ำ°㘠犦┩抁⓹঵梘☨䷠ɂ㌜௩慠╇剈咼橞劜ሶ䦩䂬Ƹ仉佤壽』↳᎜⚠䲿㸌⠰ȿ১ጢ♱೨Óង縑涹䲧㥬㬾沣\"⠤PZ°ⅠƞરҘ≠晰媢摆礫犖├䧟ჾ⛛๐̢ৈ橉匳സᅮ璻⦾ⲑᓫ⑃ፉ⛋ຈ悓ᦴ焱煳⦕㥭犽䯃揞֣䧹只ȼ擙ᦠ܄珨޳捆䅭㨠Ү⪒唕⧺吕✺仆ܒ㕄晩羳㥇Ŭ㪾՟߭ⲗ⨊ᐒᔚ䳥ᠺ㭤癉籞磇粭ㅏ൚䪂Ꭲ樓ጹ٤⤣᪷†಼೰䧋᥂✪䲨咦㉴溨Р杠⃃㲻䀢岁⡈瀠Ċ俰綢㪾㦷‽⣫槟䎗ᅪ↲ᤩ੬擄㭀綃劔素⍞琼ࡩ偌ė惖䵔䚊㞸瞑痰堀㵯᭦䀢粵䶨熢Ẫ㵆礇僺丈溦㌃❡琥縦瀧砤⢞形繒晄ɣᢰࠈက㌣㍭႑縢疯㔥嘼娃′ŗʙʬ௸਌㛓ⱙᬘ⠡氎嚇睼偭3䍎ົఓ屌癑棓㇩拯㎄䭚岂‿恕㐒昭䵋᥶㛌械ᓀ櫠㻀歧籝ࡱဢ做䃑È䆼೶㦘孹姘嶆䚣疼᠄㚆唉姸礆曖㉻Ỗ㑨୺緓缣嚢䎻瘢ᴢᴈ䄈珑栃伃䍜ゴ昏୨ᠠ㈡朠ᴪ㊛∢᧻揀ⴋຄᡦ㕎䀠࿟㨈㏫♁碴ᱤ㡜焹晸撇⣬ế⍜ဳ೬<㎁昽䐂Қ㿒ࢹ檳ኇᔡ䦼㑙⚚䳫↿″昹丏چ㶠ᬐ׳߇䲬ଽ㉔⡝䣼慾㍱⁃倫᪖㢪䗹揃㶼拮匸䭘優⳯姹㐞朵乨о㫌絹䊓㝼嫬疻歐嚐洍傃㏹杙⌇᯻ྼ曹猝ἣ䗭̸ɒ纂朻稑掳䝟䲤≼㐜篹濓㦆⹣⁺⭜Ƙᴉ㧼㐁枯ʨྨરೠຠ㤇澹ʄ❖羹ᴏ扴琉暀ⷠ壷掼甲㈫䌇䧷偾僜庂峽כ䨬ᚸⳐ夭༙尉䉣ࡆ㙃ᮽ㝕ⲛ∤秎玨✩ᒨ傾ㄬ碙晃ᗇ≯憼佝☺㴚⡧る晐外ᬇ檯䖠㯳癫乐抸὞琪ഞʯ湗ܮ嬵畃涪᪑䳾঩䐲笧庬ȶ䮘䓻塴ǟↁ昅ހ㒁埽䗝媕ఋ歱柜⃠㻙崪珄౾濿壷⽤働徚㠭嬋姺傅ជ㜄⸌汜ⴀ奋怶៥绮泸ŌଢӕⰤድ䣐䬱ᛖㅤ妡㦩ơ瓭碷ĵ䂍䓸矁Ă⺳䍐ᩰ༏氨㭀父瑽桻瘕歌㟹࢐勤团ϑخ疎ሾ㜂惏ӆ宦⒛杓䨥⦜碾㵗䓕᠒ⅆ䌝ຏ㝐獫周浌扺ᡗঐ彯☛㶝ᝫ皍椋偲㕲䋽ᨃ糔〽࡞痖筪˸ᔱلကṧ尿㔾嘫ᾄ䒚㙺磝妗㋻祗粧᠊Ⲽ廯喏崅摫樢坏᰻嗾炒㝻ᜂ涯ᛯ癀ᴧ堀搪穫㍛㙸〾拓௚㌖✅䶘圦⽩⡹㱲济灃ຂ煮ᑸ幒军ᐺ䖰p杔⿢ự㍩ㄠᑓȇ穌ジ⩚⢈㴗燉獈柬⻏ᬌ㩇㢹箹笷Ẅ⹢㣘㒎䴇㺸搏會ཚ᣺䴪攋㾫摉ŏ๼㓐љଋ◴⭏ނⰧ瘰㛟㳎墣᧛涗䰋ⓚᦚ季⻏㶧筐ᬄ弨㾲怵彵究ㄬ䅸欍梓箶喯玃䦕⺵矵㼖ჵ火厶䣌ेӑ㦜櫧◫⯆㶗㖂崐㚯࠾䆽熛䮥帎ዑ矚彼䇺緦ᮥ瑗浟婻㹜懅斫ᒕ眊Ⳕ斅㌚嗑捝ڟ橢彲搂戠ഃ㶶灑慺᫛ක䂉嗝墷ᙍ⽼嫕㚺曵俫偝窕Ⴕ౶㷟᫵㻲⭥噇ⴂ౰㼯䀅䩫禶嶔᥸桕梆㒐㗾䎾㳇ಖ少㭥ߕ䲋䑷総捹㓘ᶉ᫾繮䰔ᩕ〙潅㧃㎾帣渚刯ᵻ珴ࢀ⾗廲㚁۫ⲍ槅㗗◾䉅䑺寎炎ⳓ笾崏槪䌌囻佡ἵ㻽㯙刳繶䏭⃕娮䒉㓡䗱獃橴ロ❣㊂狥亰祶 㓉ྤ䏰٦梉俳͇ᖭ⼽摟䎇䬘凞Ⱏ㴐潪ᣱ䍕ᮠػᦂ⋎嚼䩙掀䜌喲ᮄ㙔ぱ嫀೰斩䎓広Ⴏ宼䝯掑䛬槞ᮌ㟔↍ᦼ༠ᙐ㹳墆揮㈹⧖厀䛫䑗࠾ႀƘ䖻ɠ៤฀ᜇ䡀搧‫(㱌嗄㻺䇼…䛐྘ؠ㞄朆䟣㔥ᖮંさ᦭ಒ䈜洙嬚㘤罩劫ẕ᳌瓺㕟ᎂ攂ᆨ孉䉱ཙ忩෹ᡵ綳⌷糌ዽ㧝㌯✔/惎ᇼ⊘䜑આ玨ᾨୗ捃⳹ᘢઇ⑝䷊⣿䆝̅ѫ㶆ᷭ爐⽖溇ሠ科椷朖䒟ᮒ䄢浱嶅㛤璠ᴻ嫖⺍ዺ䗒ڍ᛽ⶬ嬮䆛嗵䎑හ捭憫㢇糌㷡̡ᖏ⡕⷇ᬳ㛼注΋㩶ᙵ佰潖慀㒅Ң怼ሷⶩ䁇㞚澡ᣜ㵆稩狻浇ࢍ㑿燷㮚㛸౦缊㝐洑嵫䀗嘍娠∀⹬᳹嗞䮋㛮淸䠤栅⸝ś㇃ᵴ⇻洱ᖠ㥹䏞吠ᛸ⑫孁㟎浡ᲁ␖梘ⶃ摗徍煥緒箛⠴〯惩㘪䶉失☈ᷱ煛嗗㺣国㪤ށ圖淆寀睇垣彛㪖椽䗻ॗ傏ᯉ䧑➈仱ႄࢸ0伒怃埮碽哚䰀挌䧼槓䎆扄巢㭴癵ೳ岓㝮玍䍛႖ᖍㄤ潕稲༇ⶮ㭡㜔䲭᲎㦘晭糛䪖̏悺⇜掅⌹帞㭲甡⋚ᣬ݈璽泛ᚰ༌⪿巟箖伖䒚㬮䄺溙庑㽖ហ⎡㥠⚠ᥧ縫礿ᤁ㇎㌩ሚ௨峴㏖愽攨㷀篡姿兙ԧȺ㑽㯞䀭ǯᬒ඾瀐㊛㔗婁缢柞ि⠸㒂篕冖ⅷ娵ոh䉛呀አ白娬澋刹㶭ഐ.䎇峧㛮攽凛⥗椎×㯔瞀ቖ偫â皸瀑椿゠ɽ繨㲗澏㣹◘実矄嶥笤㘡沍帻㻎榽櫋䗉䈌䞥ߞྛሮ爋玛䞏䴸䞯㜆⿉皛梗娍懾矐㞘㔋ৱ卆矀䷏宛㬨漑瑻䲦‏燺䯉瀤Ỹ㷁࣮皅瀑氠碞砣䃻▗ᰎ嗾濗瞑仠㷝筡着ɠ㹟㼈ଙ璛妕㈏夢忙⧬盢ᶠò墡ㄢ䤣䨢〮偂⁙⃉Ĳͧ᧰վ毰͈卡ڏ戧㩐ᔬ弟㶷篦皎湐傠籠झ䠧ߖ⌎ᔻ炐ᄔ䀴崬Z䠆澁怃奁恭玹嶁弍䟹瘥琦੄緭⏽䧏䟟㓶愽汻⬖ኡ怤㢩␢㻵㷟炒䃸Ὕg㧈ર㠨⬗橂Ⴃ䄭侂༎禤㯲䈓澤䒆㗁樠᳀俠嘌粦㧕琣弖䑕⡈Ɣ汃塀秮斵嗻绖䐏㩣䢗᡼㼄綥ᭂᔄᵫ劆㕁損猛㊗糌㉟䢔⒙⻭ⶪ㰚䅴ᵦݰ眆㍣岳⬖䈢ഠ尋⾗∖㷣ߦཬḈ㧐૆牍皛猯ᘼ圣條吪Lれ筻恉瀔㿐玀ᢃ䃧炱ℿ䉞某ंѝ䏨䤖໕:䀻㴁櫝燻伮篣㱝碕➆ㇶ灼偡໋湤㪟㵦瑍尛䘴社ቘ刬䤇绨䕜䝲畋秆䚰籰痽戠ޯ礼䔌⢒垙✘緧㺊ྺ湴瓈緁籄⊛἖紼♘棫ᤁ琢ḁF䈍̝峄ψ筝玻㇣ⴿ婟ʝ儩凩倳ߡ࿐⁸㢏㶾懣在Җ柡ච⏖犇ᑁ搝㮼ང氪ᨀ砥七旧匯ྎᔻ㲕ᝯਲ਼ᱰܫ㚒”瞄砖扩盨老偡粥₣⤓(ᒐ½䂧䏚 䙠ဴᛀᰡዂ䕛咙戰䀱ႉ⟙䆅ᷠ֜É渴዇煯အ〤堭尭⧴〹✣惕ᴺ䚣ଡ瘽甃朆戌⪿ᘦ⤄ٍ厹f維Œ㶇㸬ʹ埇䒗嶏圦㏖噍䡝Щ∞䅏̱ᵐ缈᎐ឡ⣯妰朧漬␳_䑐䃨àҗ㨎溈Ⲫ坠ᶢ䍜焨濵Ь䁝ェ⁅¬䟬眠٠Ӏ㿠叡ᶠ䀬㐬䁞偫°℆৔㵬盱懓厇焠牬朦ḫȾᨱᎠ⍽仨Ț،碌ῤ㜠䜜ᛢ㢦瀫ȷ㰫⎡杶兘䌮㢼簖押ᴀ漹盢䛤瘥ᘿȤ厴悥乇͙ɰ祸ϕ玓㝮੢⟺燢ဠ᩟憵䍥佛ᵺ䛔ࠈʓ挀㍠㖽歞㚝洚桘琘桤䂿ᴞ㻔ږ浰ᄨࠡ柮㉥犟崆瑘ほ什䋽ᱷ㚹揽䦐㳡妽ࣿࠢᴋ䉄㐔ࡆŋ亷ᾤ瑙紴C瑎ᨧ㩄ℭ䌟؉㈈䟈砚溒帄瘞昀⛠景┮棚䯅స䁍௮❒༵໑㾂瓎灳娠慯⠣羣ખ‧䘚厱₺仴洊㰲筱罳当⛁⚼㕟᪝唏ؾ厱២Õ̺㾲皉橴㊷⭮䞼嵟媖1標⏪亟⁈ϓ尔纅恓夀㙠崌棽㒩斛䘄参₦⾬忱㸐ࣥ焱厷⚐匉㚽焢┊[ே䞸✵น㵞૾珨༷翖喠⤦┯ࠨ栳⁓ㆢ⹿䉸٨ԡ甔ᾇᯠ䛣代熐ጘ䠰䰅⟛仅᱉㼲瑶碠ᇈㄷ旯ण䥟ക硘䏥✥〕Ὑ㫲磅橴ⒷƗᘚᓝ‣⬗扙Ⱊ棊⹵ᷩ㤔ɵ簴౷䭯㪾᫛⦘㔓☐氍ឃ⸵ᶚ䟲犙晠⮷㾮檠໿ᦗ玉໵䮪寖⽈尯巄縶猘㡷䌯ſ᫟唋䨨旿揜ℐŜ徉幚瀵禫䩃᳀悃◺犒礅痻㦷Ꮩ⹥䂪㲺狉紋墷减堣教⦟笎␩叙圶仄怅㦲畕捫緻₏᪾瓜ⶕ礚弒毵坮俶巙䭒熅技໷䉖筼ᑹ䒚羚Ȕ৯坎⽎巙㧚眠་䢪઎匋呣ᦣԨᗶ⎷㭯㞭競㪬Ե羳䶐姡籾绞䦜ጀ෧ᏹ埍⼅Ẹ㢊眭炋哐⒎䩿䛚஘⬀槢ᯨ㠂濁岀廔纭扰᷇⪎歾㵜涗垒昞壎捤澢氽㩨㧪榻块ṏ᣽卡䔧✉㜇᮶㟮⾜嶠͑૭榝筗僎滾傡玙⢝牟ᯜ圣⺪廋㵊盵琻哗憎ჼ嫛ޟᬌด寀ჳ⼱岭㹦禉画䵻揯嫼囝殕䜟ⷾᰟ⟛⽢ǹ㵘癭挽俗ᯇ⋾淟㦛㬘∉⇐ᤎ湽彝㷌笠ซ朷♏䷼⧦綘༐⸌ᯈ矂⹳徺㾊礽楻僷㦎㩼ᗝ瞒ἉḈ㰀㝈潞ᲇ㡒玽擫䥃粏秼৙ᮔ⼟㗷ω᭔⹛平㢔綕绻涗䑧အᡠ⶞ऺЧ将掀༵๿㽚痽桳侗意緽⇚ྑᬁḊ厸矓湇彟㽲璉祛呗㨏Լͤ枓圀縎㰍㯘滖崻㻒稤᎛煗⩏⓾㥻徚᜘函宦៧潒ೀ箫㨁橐ᖀଏఏ⿟㶚តϼ\"༤㚞峀䑶瓵瑻夗঎ヾ翝䮐Ἔ㷣ࠐ㟪瀟峯㵮烕纛䠯䘏恟៙兓甀䈚篲仆漭澏㱚硖映⤯爿ಿ傘禙䈜们䟇堁ိι䄂紑羮媯ᗖ〼拜堧ଁᗲⰜ坉⻲忀㳳঵欠ڰ᳏巽⢜侓∘嘖䯚圴烫乾Ȋ癵绋簗㼏ÿᢟ儑欋IⰎ坴冚岘绁盅榧怯‎汝翙䶗∝ⷾ䯔㟀ΐ怐纔糕珠䊀沏♾埞䄚弖Лᇁせ䆞沢䙪稭猫璇秡ㆿ捙ሤ䴅ᨇࠤៃ癿䎉ˬ羖槄㣇㋮ၿ᪙ᚖ‭吅㐂õ伂䋶㮍໹缍䪻囮㎡ښር紛姴珂៟伧Ṏ㦹瘙稓瓯旮玽὘⺘⌅㐊琛₨ℝ䃦㹬㏣痴≯㒾࡭⃿妚⼐ז䠛孵溉屛䀛榓窍崀帡䵿˝૘䒑珿客⏕㛕 禠༵煋磞抿⥿勞溡㈛ᘕࡪ࿕䆿徘粑繵秧䴫⫀湜㴣疜崪఍޿ཀ漇ṿࠑ禲ᔘၯ眿絽⊟Ԗ圗☇䟉睊滟嶐磶瓕歛痯ⶏ溎Ḑ㊭ᄧ㾦➵睢ῖ弻㴱羳摓兯挾╟㩃ᔓ̗剅⟤杤䆳―Ꮙ熹燇爷暿㦿塣᢮樃塇⟜栒庚㸔粔ݹ玨㣯࿯⍝㖜皓紙㐆⯹倚幖㸺籹结窓曯妿歝᝝井娝㨎栒佲懻洖㿴Ѯ梫仇怿ݜ嵝ƭ〴激嶵惘烗峲㣖硖縇秷殾䟽⟽徛㐩珯䮴␅䇪泜縃㉂䅗彇美狀沜䌖戚௺寗矁ẅ庐羶竣搛瑯?䓝变ᴓ㔃ෲ箴佹溝㹒耕獸ַ悯Ώ㺼犜វഁ姯េI⽒Ⅶ㭀ߓ禥ハ児拞卟⚚ⰳᨔ垼柍 㷾㣠Ӌ湷䆇啿咡彜ഛ箃姨柺侍俷㿽岹珹毓羇㿮卜䶝ຑᨉ㏺௫⾯俯㳺籔ݙ涓仯ǿໜࣜ殘䨞寿堆⼢ᑠ嵔䁉ϛ柰✀剎㡼癢Ⲩ樏䡃後ᣙ∉Ε䁂熋烷昷^瑌⣘℞㜂इᗴ瀛滎嵚㧙磃羵娿ᙎ宣⪽㞙刋䘞࿾࠻眔㰸耙籥瞷偏㌿求䆚夞ؓᰈᑴ⼮ὺ嵘礮㼫灇海摿䏿沜᜞༓ఇ⮠俵⼑㵂礩瞃汇缿㤏㲟懘焑☈寵ឤ侜Ṑ紗䆔癹恧媳ⲿۿ宜᎕昋寸㏾澟帾䊑н瑋沠ᕯ兾㕜ɧ༝爲㯫倹⽓師ᷮ硽緳櫓䬏纾᫜珼㚜ᨅ姶矑俟弶㼺禣窛欗燏◯⛟潜云㸖毵埈彗幷ὐ囹燙瓯䳑⋎૞ཚ⨜嬝⠅籀濼盢渭堨灧珦ඏⱞ凞䨼ᘚ␗昏埑⿰Ĩ㷞᧞睽竏妀嫞撟㺘刔㈇寶偳རၡ㺮㳑獶ৈጿ㿎ῼ玛ޞ搒嘋䟱ᾕ⸩㲭筥笝琻磁汿᎟㤟ਘ戊⟼⟲⿒⿇忩禁磇憛疏撾♀嵛ẑ甒϶俖漥澔纖籉炇澷朇䟿˜冦༝⨜⯭侵梖㿓ḽֵ盳积榇ᕾ溝ध⬖帛栁㧿῎⠜粣簫粛硏戏㦾⟟筟ພ㘆㨍瞪㢋ἂ罃硫篲ॏ䏏䟞㮿䃛次䰟㟶㮳彇ᾫ彽弫㓷痱䣧拟ޞ⎙⒟斑䇺:彃໅樔䍚燩楗埻ᔸ洜㺛䐍〭堏柣༠忈羕縘㝧濏塏䇟࿾沙㈟搜㟨7༨廆紑系牅璏灗盏஝㫙਒将㟿㯱砈幩䀆籮繫汻沗㢿槾碘Ḓ吖寪䘈:㿔⊞䚈纗硧䝏㚜䆽㠦猛㰂᨟ឧ張Ῥ粪紊և扷䔏⥿皟➚甛ḃ㤛з‟㾚㿙稧罹恏硟ᵿ䨝瞘ᬒఀ㧸⾥侱䀗㳥竝綋挿帏沞缝ᶜ柑ㄍ戫垸⠿䇽䀎ز࢞箐㜠巠堣氞䂒瀚塉㏘Í羿㽲篗狽灗刿ा⇜擹琞ค埽Ά䠜坧緦缩ൈᩰ᷀⧖ᩜ䋝ᑗ 㿮凾ᝣ㾭糟㷭焽畿䆏ᷟ劝砙ᰗᐌ瀗簎྾廋㳲种系繥⡨囿⼞犛ज羘ᯪ࿡寋罒淨绎筭笯翾砞厍奜䪔䊣䀧ἢ〕㴔摕犒)(瀖䰒朕丕㈗ᰓ朐䨗瀕—匑䨔ඖ渑 ⨗䔒ᐓđ少怕攕悕易ᴑ冔*㟗∖厐倓ෑ犕ီ.䷒唑ဥŠ⤢ᘔ琑⿑⣧倯炐嘒䬠㾐஑䰖朓丑瀔䮒—羔怭渓‮‑䔔ᰐ圐怓匒┑尒ḕ┒ᤠ㰒紥㜓怗Ҧ㨧Ḕ␑橑⠮㺑窖㨡栭㜐炦ⴣ⚥㜔疔炢庑窓洓䨧ㄔ榕㜗眑窐䀪欕㜐䀨䀦ᔦᠯҤ┣稣䨤㠯㠫䀤砩㠭ȵ㜐砫䨧引ን㜔稠ᴥ㜖瀡㠫㠪ᷖ䐯ḓ䥑䐮梧砬␪橑悢堮㖗怗㌐ီ帕暔̓眖ᨔ溗簔焠娒ࠕ㸔↕娓ࠔ縗ウ縒䠕࿗伓縒⼐Е⼒⠔䐑⠓稕欗⠐弐䘒ἒຑ栔栫树␕䘕琬弑⌡᠑ᨒ㼔ᐒ尒枖ᴑ昔ထ䀓ࣤ狗〬〨犥ሑ吓䠬倩睑ࣂⰬ瀮䷖瀡緕ℤሖ〔≓氫提ᰮ叐䌖㈓瀯䀨氕瀒瀐ᰐ䔖᜗氐怭䔒đ㼖⨓㦑怒潑⠯ḑࠑ窖笢煕㜒嘣 ⢠喕㜔林ḑЪ礥堪䊔搩䄐嗔ါ䰫昐㦔ෑᰫᚗာᾐ愓ᘖᰯ氭俖㶔,ʔᰫ/厗戮妢梐儔瀒 ސ‐挔㰩ྒ጗ᰒᰔ刮堫ᜐ㈪䠫㰮尐簯䫐䀗䈫ᐖ冔ැ䀨ራⰨ倬戯吖倩☡綵ሪ咑㆕炤炤ሮ✗狑炢䀥䨮受琕䖔ఔ刖簕ఐ斐䰐㈒䰑瀭䀪礗瀫ต䌐爗࣑氖Ԑᆗ娡栣ʗʤℤィำ࠮瀐 ⸕紲⸒Ⱅ民⌔጗⸔㈭羖㰬䠯‗㈪怔ḑ䠮昔簭ణ瀧ḕᩖ嬧Ḗ窡窐ȯҦ丑窒ᚔ䐪䣡窓漑窑琩窖⊠栯栫⾓㰓⬰౅⤧侤庑嗑戢ሢ䘯〕䘩娣⪓疕欦䠖瀢䣢圢䖣డ⑗䐣ᩒ井☭ᥓ渦儣ಓ䀦┥ئ㿐幒ᘮ㝒៑搮眗ڗ搨଒ᐨ⚑༖ࠓ㸐㔕⚗ࠒ縔㨗ᚕ縔䠔㐯䠔А഑㐨漓Б⧐琫䐑䐗碡琯䴐ἓທἐ嬗栗亗␑బ䈭᠓悢洣☐ᐔ圑ثᢤ俖ƕƒᨑ䆖ࣣ䆐瘥吪ؠࣥ⹓縨温亢塥爪ℐᘑ䨪崗ထਬ倗縄⨭䨪䯄㺣㺡㘕/䨯縆℮㘖吖䀯樬尫䀯⸔‫⸖利稪䔓稨㰫渒䰭怮厑䠩ᐗ粕㌐ᠬ斑␫ߒ₦壡窑ᨤ⟕㜒䲔䗓Ъᨧ䘨൑㠭䘥㜕ᩓ␯㆐ᠮ憧Ḑⸯ堬堡抢℧堩⚓ㄭ༑窓䚐䤪㼓ㄭᨐᠯ⤯ҧ琩窔⠓☬ຐ是椭䈩樒癐ీᔕ搮刔丯師ᨖᐬࠗ#丯ᐯ㸔吨㨗⸭⸮䠗吩㤨嚒㐨稖Е渮἗渫⠔ḩ树ḯ䐗Ḫ␑ఫ␖ప師帯బ㸓ḯʦຕ㬑堓䔩研昖ᐕ娧㪕ᐒဩប狔愪吒༠䜕䄪倩⣥攩㘔㎐刢得嘖ᄔ⩕㺥琖沥⨩紓紐瘗ڒ樭瘖ⴧ瘖夑䀫愬ᨮ尮ԓ䌓ᨭ挐稬㨯Ⱀ䦑㨪挖氐ന娬稩᜗别‗䞒㰭ᰑ㰫㈭砕䠮儬┕ث枒᷑䘨湐ᠭڒ昬甒昨砗Ḕ⤮䈫䄥堭䤭㜖⤫椯纖栮崪椭昪ᷗ崬榧फ㌒ᮐ棤☭㜔炢䀣丣䣤帑ᤫฮ簔天䔮丩ᐫ夫ᐯ唐縖㤮⬒㨓㤭䠑Ĩ⠖測欖⠔漗АḪؒԫ䐗ؔ栗琮ⴒ帨䔭Ḫ䔫బᐮ溔㸯搐ẑ㸫⴫㸭䰫ᮒပ䀑䧑唫ပ吔ᔬ氪⷗ᔬ㞔碗⢡☤刡栠ㄦ渢礡〮犑⣡䀠猪刦猨別猯ሬ甮ถ用ᄭ尪㈯尯᜕刪渐⴯稨優笐爫殓Ḑ是Ḓᨥ⤠䈬㠶⼑⤨怠䈐䐯Ҥ᱕儩窑撥瞶ⴢ客墒㠯䤫ᴪ䄖梣堭㜕篕㺥嬯ң᠄堥ሤ䪓爥娣碒崬纑崬ܫ崨㺖栭ܪ椫䐨昬䜪᤭紭ᔀ∮匯䰯昕珖ପ猩猭ነ嶔㌨⤒戮槑✭ଯ羖♑≓倐售॒唩〖䨥唫玔䬪瀖ബྕ䬪ᄩࠬ–尫ᄨ⬭⬬怒儨欨涕㢒㠬/提ܯḔ昩䜮䈭焢⊧⍒ኒ༩†堔㧕䜫㐇䜯औ✮∩䧒ᜯᶓℒ耕崑⣢⼩倐棡严瀣䨪琑墦漪綕玐ޒ圪㈩在ਔ⬬䨖ᄬ䔑᜖㜭㈨خ⴪垓د⠫䘩☧嬯Ҡᬩ窖⟐缬焮₣∩㼫㺡綵攣ⴢ昮㴨崩᠗堯尔䘨䈓䀧␨犕㜐᪠㊦㨢渣⊡窗帣焪␭嘫Ьब碐᪣㟔柒ᴯ带ⴡ綳ᾖ您棥ₒႨ␭Ⴎ樖伨ᘯĮ炖ℑ漪ਨ截札ਮ琑漪䯀煒瘦ᜩ䍕ᜬ≔炮玗徒Ἠ朑Ἥ䰖刬ᄪ稪弨弯‮⬯ᄮ怬儩⴨眩掔ᬩ簬䀡⊕㜕椬䐬᤬㑒梨ါ傩澔෗炩宑䄩カ䄩⣤᢫㌪䏖啗Ḣ皦炩དྷሕᑗḥ炦墫㆔ࢯ✐稠刭ࢨ㜩别䴫刮種弯䴩—⴯弭┯㜨䄔眨䊕⤯༩༫ᠩ簬堠෗⢮㊧㺕㜖㦣⢯Ҡ梫⒪䘩/⢩…㬯昫ล伮䀒∯ᴖ璤㢪䀦㢪᢬朩垖未氪墬᪡⤓Ⴌ.瀥ҧ猨綔㒩ⱖ瀪ޒ尩䬬ࠫ尩䴭‪࠭ᜓ碮ҩ怨⢫ҩ掕⠯ቖ洨笫㼨棡㔖⢪⤭㺐㬯䐯洬༫撪†ᒩᲗᐗ爫㒯∬成氩揑⣠䀪㒮䷐䀨縫㍓Å漩㒥Შ㼢缓✔紐尪䬪⮓Ἥ礔㨯䬫弩碪⬬ҩ⬫䢫⬪ث䠩儯┯ẓ儩㜒眯្䲨ൔ㴮帯䐭¯Ҡ亓檠⒪⒬碑㚓眨᤭崫㴭焯Ḗ␪䂩न搨第Ⴈ怦Ⴉ姐Ⴍ℠ኬ催抭㶓☩ᨠ啐墖瀤抠昪劫!劫劭Ⲯ搬簗樒唠个縪太㸐ࠕ丫̬䬔⸪含䲪䌭㤫吭䌯ᚐ缮礩温稓礮漕㐬琪Ḫᬖἔ挨␐帪᠕␖弗⪬☗嬖犫搔䪗☗ጮḔʭḑᘮ底纐㸭࿖椪䊬ᴦ㴪䪮欒䐒⪪ሤƔ缔縬䣇檫搖䆗攡縯ᯓ䱇༕→伕↔⪫䈓䀣ᆒ云ݓ憔⺐ᆑ⪪列缑ک嚤梤∐✪ᒩုਫᲯ攮ᢪ咭ォ墦岪ࠧὑᲬ,ℤ煕漭〮暨ᚮ怦ᥐ䬭愬㲫爓ࢫ在䢪碩ᄩ弩䢩㜩粫㜭ಪ⠬㬬惑窒䰇Ḑ焫昨㴯ܨ䊫⊩Ң梨棧⒫㴭䶠栨ब抭㠨栬┮ᤫ䜫梬䤑䧖岪ᚪカ沪㌨Ჭᚭ⚯ᚨ䵒嘔䂨岩ᚪ㝓璔瞒ࢯ㢩ࢪ璭嚩璫䬫璪怨ಭ弭䴭㚩䠬㼨洮梦唥ᴭ愗⦗ḕ攢ણಗ䐬ㄮ䊪㴣哖欪᱖欭播䲫ݑ窒Я儧Ḗ䆨ƪ䆭砫䨥瀧䒩ܪ栮梬ຫ㺬㠄㊮┩窔枒嬩ᨥ㊡␪䚗憬ᆬᬭ瞱ẫᆮ昕₭亮皮䂭䂪傫媮⒮⊬梮ສ栖ܨ䊗ᴭ䊩ⲭ䊭洬䐫!↫ຫ䦓Ь您笭抮攑傯撪⺮ဖ䅖ಐ厠ᔩᢪᔮ⣐冫戕墪懗墪禖攥㢯岨碬庪碯ࢮ䴪ನ粭䨐䠭䢬尕粭Ҫ⠬ਫȭ梕㜑⊤炢ᨣ䨢楑␯Ⴈ纨棢᱒ᆯ丧㤤ᙑ窓⚕㟕ߓ‧妯䲫嬩⼐崮䀦Ьⲫ崭ㆨ༪⊭⧓愒㐑㒓Ь䴒ᠮ欯㤤ᬢ䈬䲔紫䥑ᬨ䊨憮媩㊩爪攪沩䧔渠咯Ⱜ溮寑墡ᖨ墩៕礢­匧冮ᚨ଩墧㪑笠怰㖯ᰩ榯愪庪䢮䞐㚯碫ጒ粭᦬᪯⬫ಭᦑ綳゗ᑡ㬪©䂩眑ၤȮ怢ᰇ撦楒ब弢洪㯐ᠪ研ᴪ☮䶪⊥ᬒन汕᧑⊪ܯ眬䊫䲨堩䈮䲩֪椯熯䐪砗֭嶩ᨦЭ熪椯享☮亮冨Ы昭梬ᖫ爩䧑㖫喭瘧㖮⢑㒗沨喩㒧綮璐㦯咩篔礥Ԡ琓㎐㘔≕猫䎫岫䐀㲮圪ᨩ尮庯圪Ҫ᦮䢬ඩ㚫ᦫ㚩㺮比ን㦭䏑妮岠䐰Ⴏ璓…ࠡ泗ᚨম梥堠䖯ቕ䎩␩紩ㆭ⧑ᶯ䚡␯ສ㬯丢砭䎮ⲯ炖⎫ᆬ玩熬砨䮭䲩ᚒ嬫ᆪ禠堬熫Ⴉ䲨நኪମ嚑洪䮯删殬碕ₕ瞶殪嶨亪叕㜕瘯ථ䱑碔ᠯᠮ⒩✩ᶭ断य៓⯐㨢↩㰒搨ᖬ∮ာූ⎩熑⼭ᘒ暩㒢箮喯'熔㖨綖ި疨庪疫榫嚨᦬䢫掯ࠩ㈬㺪Ꭾ㺩ᘑ儮ޫج皩憭㜑ဦड␩纫‣纨堯儠縤嚖䮩喭緐墕ᨢ㚓Ȯ嘣昦㶯⊪㍖⶯ҧƮ梣帪昫垮梧玨帑ऑ伯紨犬ᨕᔖ犮⤩夫犫༐㤨⸭唒⸮吩⸨⬖ᚐ㐨䪪礬⠔⌭㐮⌯礯䪬ԫḬ㪭Ḩ䘖挮䘔న᠑帨ጩ檪̪䬦┫暔涩༡┩ಫ㮐ಥᴖ支爫ި末ᖨ⦮㌩犖ޭ禔ᤴ㲐⎭炮槐羭㘓⨬㔮ఔ瘑刑瘗ᤑ樨ทẪ嚨掩甯㤓甪喐䴯挒䴮䬮疫礗ബ⌖且⁭碭䞭㲨㺭‪➬┑ᎯҮ窕堪ア䘧礑簯粦ĥ枪客णၩ禨冪☬纠㨦嬢樤礡␫ܑ☡␭愴ඥ₩প䏕㎩㞯火欗ㆩອㆬ瞮椫ܫ↯ম瞭傩綨䄭珕羯⺯䤔暭᢮⣕羫㊖᪬羬箔⎯(桫羨㔪ఒ划i㔭k㔬䰐䁬璬䞫ྗ㈕㲭庭࠯庮㚯㲪㺯恩➬┕儯➩㮫䈪帓㊩帓瞫帗眖ᾪ༕犩㸕ྯ̪㤨䠑઩侩䠓侬礬渮㐪⾭礭⠓⾫⌨澭ؖ⪫琫⪯Ԭ檭帬ጩ☓檫準㸮䠭㡭桪Ƒ岭㪨ဧ㪩ጬ窫笠⚡窮娔↗窯ࠗᩢ䦭匯᎕桬⡭⼩耔Ჭ桨䢔匬Ẫ㖩㒢冭椐ఐlᡮ㔮̑ᡪ斕樯ᡪ㾕榪塩ᨩ塬᦮恨㡬➮ණ粭⴫⨔匯㡩㴨⺯㰓樑硫搪犨Ѯ天丮ѭ唗丨䌯Ѭ⼕ન甖䑬䪬⾪稐⑯㐨Ԯ⑮琨振⑫ԭ挪摬ᾨ㼒ᱭ☕ጨ昤䰯ᦩ亓椥ᖣ⚬个窩⌥縬ᴧ縭⚗两࢕㨔渪㑭䡯催ු౯䦮⡬⦨౬匪䯄㠓嘑ᜫ㞒⎩瀥⎫唯ሗ⨪㔩ᤗ౯కᡪ䱯⎭Ἤ掭甫䞮࠭措ⱨᎬ㡫息㰮嶑䠭扮ʬ樖汨䦫䄕瞨ᱨྭ籪ྩᱬ娗犭ࠔબ䌪屬䑯㤨䑫屨⌨㱩䪬⑨皐⪯⌮树⑭树挫澪䊯挩橮䔪ጨ䴔䣔惔䚬ᴠƫ暔ᬔɫ㚮牫⨥᪭㪡庐瘠ƨဒ⚨箩䧖牯㑭箩⡯箪ቯ暯ਬ嚑༥㟑ޯ燰䀯穬㺢䀮䖖౨ᡬ樬剫ḯ㔬㈐䞪⁩࠮塨ಭ塬㜫䬩恪怯㉩ඨ皬䊨䔩¬࡯Ш硩汩䡯㮫復⺬-٬٨穭ή٨器ℤ٨炨⚣ᢢ٬⩗ࡦ㙩⨭ቩ౮䙭刕䙫ᡭ剬碫䱯疭䦕♨渒㜮Ɑ恭ⱨ妭尖ɯ┗䫐璠崯Ḕᮬ楖纪砑⤨㼧Ḑ砶䏗斬ᇕᤪ簕硩簗帑੮㸗੩Ѩન侪઩吮䌫ભ屨⾬⩭欑⾫䪭⩯⾭㱨橮澨摬籬᠖摪ᾬᩫ嘬䆗籭俔乩乯㸭ᑮ缒縨䉩呯珖䉪幨ī䉫㠓䠕į䣑㩫᙮䅓㙫ᰬ㾮ਮ㾪溫൒㙨ᰬ㎗㩩㒪㷗㩪౯羪䙯湮ᡪ剬䱯o癭䱮ㄖ♭璬Ɐ塭㉩ⱬᑨ牬戒物穫د㩮⒫縤㞭䲯㙩缯ଭ₨ㆭ㸧ؠႮဥ६⮬皮㞮ሢ渢ᙯ牬‥湯㊪੭簒Ṫѩṫᱫྨ屮⸨礫ⸯ䩭幬稗幫測㹭漖㹬栖Ԯ䚫ἐ籩橫挨洖籮☕⤭稡穨婬栓昤ℤ⸫㥪婯ㅪ㠕ᖣ婩䎮祮毃㥮㩫伮⚬ූ殩穮噯ᖬᅩ穨䢗ᾨැᅬ⩗㠐徨癬䙨樫ᅩ䙯划公疬♬๩疪㉮粬ㅩ᦬ᎬŨၪ⢪欨ᴮ砖皬ࠑᴨ䈯¬殩பᴩ⮪ᚠ㞭皩垩帒⤯㞩犪⤩䜒⊦熪漮畫ᶫ®瀥ŧᎯ&䤬崪Ⲫ䤩䤬皫&䤯㤫☯أಐㆫ稠ⵯᗔ䐫䨧綨助⠯⵭喬浨☯३䘪ቫ䨦缯។ᵮ䥭扨䨫┡椬礡ⷒ䶮ᅒᴫম梡汑൨₩㨡䘨ؕ㜖ᨧғ熪㎪⩮൫㵮稐増浪☩漒䵯絪怠嵨ㆯ䀤㶩溦ᙯ撬੬溢䀥䐥砠ڡⱔ╭ဥ婬犯㨤㔓⍭㪖ᰅ緒墑ᩫ㪥㠕捭垨፫⍪甕䕫悥缓ᾮ፭欐娖ྯ碧硩繭̭Ṭ屩縐ẕ循ᖮ䅗፨䕬慫ά‧፩扨ؗ䕭ᑕ欐䙩ᅭ╬̗ᅭ癩剪敪㲯剩䁬㉫㲬㺨ᕨ➨乩ㅮ晩牨瞮温禮ㆬ䖮࡫ㆯ䐯煬䲗ට▪䡫Ⲩ⥯䍪l̮㍭੩̭༐業Ѫ䩫㍩䉭侨礨⩨ᥪ〉ᥨ䐒㹩㱫ᥫ㱬橩澬帮奪籯橩摨䰬獭綮䅕欗≮耖咫◕缐炭劬桪ᄐቬ摑㠫劮ᅯ桬䭩గ╫h甬䁫剮䁫ਕ敮⭯璫๪ㅯ⭬ت乫ح㥭煪␨ㆬ枯៖堒᭫ᰪ㠮ᰇḒ₤४भ䥫㞨䲬榥畨཭ம堐禩൮ᆬ┩␭㩒ͪ㠩९Ḑ㊪㊩␮爩湪孬捩⥭孮ṭᐭ㍨吮㭮楨䑭楩䩨筩礮⩪㱪⑮䐗⩫⑬ݯ㹩ݬ繫奩搖晣坯㥬⎕渠佬㩭ທʤ┭堔Ⅾխ㩩Ⅾ❭沪⡫䝫箯ㅓ罯⡨尅䊒煑୩ᾗ丣稧ë桯㘔k౩癨敨ᝨ塮敭兯䱩♨ㅨ坬ᕫ㉮ᕩ㡩㪖Ĥ稢歮⠭ʨ棤℧撣㕩焮㕪畩檯ᶩ൨൯皫㺬⚑ᠧᖕ䐤֯䥬⥯汨夬ᱯ⽫⥬潬㭫Ṫ㔑㭮䅬⬑幭䑪䪯䑮Ὡ⌮㱫Ὤ橯᥯㱪䘖ݬ搕橭奫ݮ繬༔祬└წ攭ᙪ獬ヂᰃé璗Ⅾエ扩㾪瑬ᣬ怶㶖䃩ડ⼔䃩桨封士䃫ቨ⃨剪⃯杯䙬ᝨ๯⃪๬弫疭ᝨ晭ࠪ晫ⱬ⢬攓ᕫ­僮啫睮纮帧坪瞨孨沫痓䡭㑨㣨刧㨕䝫⼮暮壭⓮䷗埓扩炫❩ࣅ擪㣪癫╫㣮剬敨♯䭮ᝫ兩庪惯♯๬晫惮ت棩䖑晨㼢⵫丢᪖䘫☨㊢抒⵨犦断䏕㕨畩偭䓮䥭㞫啫洩絪⽫紮硯᤮孩烩☓孭夨㭫呪㭯Ṯ䩯㍮幯㭯楪ὭЕ䪩筩ᥫ筭䐕㹪挪彮⣩奯䘖᠗⣨䰬Ů棪匮置Ⅼヂᓭ獭ᣪ慬•ᓭ禒砕ᆫ瑩㲒䍩糪杯䃭౭㣩h八䙫樭⃪哫䰐惯兪恭⭬ⱪӪ乯䠪林⴬䄑ᝑ⠯⋪椫Ს⠮拪㞨嶭䲨畫䵮湭䳫᤯ฯ瞫⽪⳨潩㍨࣬䩨泮࣮屭ࣩ泯࣯屬ᥨ᳭⌭䣩㹨彫㹪奨峭ݮ⣨ᩭ摩ጨ周ɬŭ⋫ɫŮ呪䉩䩩溔į䉯䅪䁃Į≯梭珖糩渣䦨暬ê穬‧糫⫮䷗妥㟑❬唨ᓯ狗櫮殖ᓭᅪ䭫杯ᓩ⃩䱬塮磭ᝩ๬㚨ҩ惮ㅮ坯㚮乭⋯Ք拪ᷖ竫籕拪ᷗ竪㿥€垫೯₢֬䮯啫牮䡫䍫䳫ያ硨ᐬ勫烮勫ⳬ࣪伕潮䫩䌫࣫⬓幪筫㋩䣯演狮మ独⣪檯澬䔫⣩籮㍫摯ಠᑫ㫫૩ŨṬ༖窬䅨曬䆕䫫䅫䌮澦㑨Ⱘ᢫炠᫯罨瑯䝯縅᫯ᾐ棣倓缫壩ࣇ໯㙬ˮ㣮˪瘒嫬兩嫭瀫嫩䌑磮‮㉯䋪恬⋯㫫د睭嚦ἤ皫㼒㌗㬫Ⴋئ玩窖䨦☪綫㮪Ⅻ棬Ɔ仫Ⅹ箩噬⩔㻭戯ҧ沕猬搤㨡ⷔ仯狔绬礦绯⤕仩ᓬ嫫ᓪ⻨磬䋩嚪♩䋭哫䋮惫⭬㓨歮ӭඩᲧ崓椯㓯眬瓩尀栭瓩ᢗ眨೬抩ۯḗ綨ᣨ別䓩䳬⺪⫮⺮䅐Ǫ䀢ǩ椗⓬瑩墣凨㇯㻫㦩堥㺓绯縁㎯᫩杪ᡬ⻯ˮ䱩⻫⃫⻨㫫哭稨㓬Ӫ㓫怭㺩柒Ꮣ⛮煫㥪䳯۫໩䢦焩廩湮盪✭凬燨໬穬扨糫槯⒖῕糯燷▖╨䭯ቨ⻯Ǫ৮六⻫㈕䇩掯敨⇨⋩䧬爮毒ᨤ皬↣僯䐬ዬཪ瀧暦⊡␪ᨧ㪓ᠡ䊮維棪䝯Ვ᧮ᣨ溫獯᧮῕㐑䜑㙭ᑔ㴓燮姮k఑䭨哬磩八৪⭬㫯⻯䞫㧮⇩坯䫒䨡䊢⹪侫䥮䛯Ⲯ槨⼮䅗◭㳬櫬᧯◩㆒憭◪禔痬姮杬旮䭮⃬䇭嫭৬㧮ᗫ敭䢪滫磭㜮➮┗➬ۯࠧ䊬㑗䷫稤ⷬ䗫廮䗬ƅၪ㐗槩㻯ᘔ痫ᔬ堧ᬮ燩⣡唫㑩Ǩ嫭杭姫癫䭮䇩敬ᗨ䧭ᄪ䧮䨑滭匒ᑨ攮წ皯滮廨ዯ滪ዬ嶭⧮傫嗬孭䛨̬⳨㥮⳩ྩ勮潫勯⛪泩屪㋮曬筮⾮筯㋨ᛯ筭᳭⪩狭ⴓ狮峬囬૫繮૨ūᗭ捯㷪լᒩ罬ヅᷯ㷩㗨擩㒢只ʨᷪ冮ᷩ墥㺤౯୫痩㣩姭˩旮⻨ᨪ䋩渑哮㧨䷭㧮滯㧬牨匩ɪ汮簪☯ʬ榧秩絮ᴫ择൬凩瞩ϯ湩孬⛨㍯⥩⛭勪࣭䏭㭪䑨⏯䌪⏬㱮䣭Ὣ⏩ᳪ狫ᳪ揨檩彨囯奭搒૯摫ጮᏭج䝪⓬叨刣≨櫭召‥㏮扩≔氂痬摒߮叔┧祕旖䞡ᠦ₧㍓淐潐ᷓ唅南㨢߮๓㔤涆湒䟗ʦ晒罯Ꮺ㳮㌥ߪ໩⣢߯寕ῐ䃪羮᫩燭៨ᇒ䘡‧漥䤧߫$䟭㊦䟨彐ᵕ瘯瘯ऐ幔悕ଐፗ䟮忒傦楔㲠㗮ᒬ檒䟖͓ᣩ㇪埭㐑䖒取㏩㒡両俨ᇗ㟩䀠ฯ≲ฬ⿮礥埨甤ᇔ⒦⒦࿬䵐⿪檔⯒ìῨ䀧௑≕℧祫俭㲗ժ⯑埯漣ࢥ矫濮凮䦨䔄忪༢ï㿮䷕#᧬⩑翪⯓䟯㈠橓㦰႒ฦ劒∯皓╗翪í\"䯆梥翭ᑗ䁊杭┢દ咦┦娪゗漡䔤毑呐ᷗፐ帗潖ₗအ᧤ୗ䫷ᡗ忶⯱㓶塖᯷磑幦疣გ痐搶㺥䗐剐皔㋖ၖ䵧㯮ᯖ䪔䵒⁊î梣䁏䁎忯䣅痩⁉䊦性⁍笕ᨦ䫕ࠣ㖗两炧䐧熒皥䟨ፕ㦵ӯ恈႔၈⽱禵'䣅⟬桗၉翳๥ⲳ僡槧偏嘠䠤えᰆか㒓⧕く巗ぎ盲灍猱灎煑ࡌ៩墧䣂䯀!ጧ撨匘ᚨᒯΨᘹ墀ᛇ婉᧨ᒀHᕈ᠞Ѓᩯ⧈ᛒ簀ᛆܡᣳᠮᯚ̘᠈ᔎ娆⩪䆻࡚᏷嬐䈆Ɂۛ䯦૰䇰掘ᙼႄছ᨞ĵ楬ᯐ㣷⡡备暌䗑᫘ᖖФᒘᓔ䌘ᕫ倠)簷祻㨶ȶ倴␴怢䈷␷䈶ţ搵怢ᐷᚠ戴Ẻ77吶䶧橢∠¸制ៈ䀣㨶ホ歺⃸ᬇᨵ効稵娶ဣ㨵◱ᔸ稷缓ื⧻绥羠㐫〷㗹䀠㼢彘㒸֪∠ⷆ砇悛圆忻牠搡ᇛ㢹丷瘷ีี丷々ᔻᔸ岸⸵兣䈶㔺渷渴ᘵ༡Ḷ犘帴ᬄ㸵㸵㬥ķ䠇庄儵◱倣⇻〆ㄴࣺ㔸粠ۻ੠䩣瀴粠涨嬥ḵ庥ᩢ枩䤴⻸瀵በ剢制Ѡ嵠攓焷䴺䢂ⴺ狣䌻ᴀฒ⌺繂崡䌠㖻䁺⼳㹃焷燄㘒崻潡㫣ᐫ搣ѹH∢䠋粣ᯰ甠⦡怂ഠ丒䴠␡㒸␢䎸᩻⮺戠椣⑻ᡸ嫡䢚Ⴃ⁙㗉攷⌹䳂䌹䵀䁢巩羠栶棂唶ᦸ㔴ࠅ㔶ᡅ㽢男甶᡺ശ傠䠢໤䰸簫䴶⃀ᨶኇ෺绻滹劸焷ᤇ䇧啠޺ᚹ㑇㿤瑸㚹佥巚̣㶧ࢸ❢㲠ኻሡ啛ኺଡ⺣⸶す䰣猴ⱺ㔸䜡占㫺⦡湠嘴琴䀣箹沉戸怆⨰匷䌴⊑欶儷秅嬵◱⸨ံᄻ㬵ᗺ㔻ᥣĪ梻ᘴ෱䤷缹㐶6帶Ẅ⼸倣㛻均㢹笵ᔨ儻堠У〆圶焵峪ܶḓܶº䜴⌥ᘷ瞸ᬆ朵ࡢ⚸㜵⌶ဠ㜵㬷䩃〆捣幛垸䩠窻簅㲣䜶㱙繠☠⺣眴強⬷ଥ㵤攑௹徠ɣ弴శᘊᔈ܋瘉⨉媋ℋ洶あ⨷株换㘑瘒㬣㊠␣怣繣ᾢ焦፧✵墺侢⚹漴⼵漴䰆̠⤠临咁ħ㺛漴沂㐢ἷ敹䬥㐣๘䌶禩‣籡劻䢴䢴⼵墴炘㒂⬅᭛〄碶㷻ጶ簄梷㗸夷㞹ष⹡䜴缶㉣碴䴀头⹑ⴴ猂㤷灃㤷罡㫡礴⼡䁻㮪℃Դଡբ榠␣䔵稁┷ⓡ䴷攷幹ᔷ㎂ᴵ瞣ᴴ〡氢崵ᾠ␠㴴ശ戡ശ紶䴷Ꮚ̷玊䅠ᒵ毠洷䲴悴潡ⲷ唶㔷㔷崴掹男Ჶ岴䴴㫙࣊㲵殸ᬄ┠墴⊐撴⼴撴簶治䰇哦㈻㰷ス佥䛙䐷⩠搶抠䲦¡ᐆ䀠犴ː㨺䐊ష㐺毀䰴橹栶忠ᠷ糹ᠶ෠場ᣃޫ摹劺娵⪷⛺㨴㊷挴Ⰴ咀ڷᲹ犴ⵘશ徣⸴䪵࠵窴㈴伈Ἂ᱋檶℁䰵᪴ⰵⰷ潠氵兛氶㪴⦢瘷嬷礊䚷⛸ ಆ党આ冮䭨䪌Ⅾ䯮䭎䩵ʯḜ下淨珱厧猂᳨䩎䨮䬵౞䭎䫅樊ììȔⰮ⇔ቤ⨞䬡䩈‧犰íΩ泡䬈嶝玁䬞䯙ధ喡䨳ఙⳙ಩Â䶰ǈ䇀䷱䭦汇牺⇱䬱䮲z掤䃀Ǔற䬨⃒䭡䭲Ʃ䮜䅩䯩䩠ő䮠Ǒ䬸⣙ඉ䯗ȉ䬁䩏ૹ䩩䭜䇓઩䪂屐ǩ䩑౱䮦䪌⃹䬥䨹䪹䩹䬠塅䫕Ქ䫙䰖ଅ䮤ș䩱೹䪃ᆥ䭐浥䫉䫱䪉䩕䩑䭁䫑䪁䬕䯲္䯑渙叵䭭䯆淵䫉糸ᴙ䪡䭉䪮͒಍䬳඙䋅䬭䮹䮭䮲Ð䌍䫩䬵䪠㉽䬊損䬞䭓ఽ䩡䫱䭣䩁䮌䫽ǁ䪄渝ฝ䫕㐃䫅椅ǒśĚ⁐4₴⁉䯣䰞硳䫳䮤œ䨭䯃䮕䯚ℓ䩍怫䬴″䬬珫䯳䬫䮳䪬Ț⇟ᡲ⌀ī䯓䭱䮓䬻䰀ƻ䭴⍻䫋䫃䯈₭䪄洅Û䬀䮨䳻䪤Ḗ੧䪻䭓涛䰋䩱ಇ䰀û䩥䬽䪩Йⲷ䬛䫓䬹䩝䭫䨣⅗䭇䯭䰘琯䫋䫅榕ૣ䩛䩴㇯䨧䫽ǜ䷀䷏䫇䪠㏯䫯䩏䫥䩺Ⅎ«䬧䬏䬸⡟䬑䯾㉟䫅榼䭿䪕䰞碠⪏䪪䬦泠⬿䫕㊠⬠⮠⪽䩤⨂ş䫽ǎீ䲰⬟䰙劰⫅楲䃑૕䫷䯰䉴ゐ⮰⫁䨤䄦沨⩐Ⱈ璨Ⰶ䷨⭷䪓䩴やǨ⪗䮫䭾ᵨ⪄永⮘䇋䰑䬰Ǹ⪃ா峰Ȁ⯷䭿推⮁䄅HȎ⃊ĿଈÊŔÊǹjℸj℁䇩帘⩈⬵೽巆洂ƈᶂ5Ȉ᷻䫿䬰Ŕ⬲ǔ⮔⪸⬧䯔₱䩠¬©º© d䒠燭嚡桊‡夠䒠粠䒡ᤠ䒠 剤䂤๤䄀敀&d䃙d䁆d䃄䁤䀠ª≠╠歠ጵ怅ဠ㪠≠ 㕂⁌㍂⁲ᮋⁱᬰ M㲬〉↪熪未篬慪亪瓻ኗ஗Ẫ䠪䪬ժ䕘♒剠猪⦀࠸ᅀ㷻㑛㵮ވ⨀ᅀҴ䠠⋛㾨㬟঳㻃ᐷ㗀㓀ᾐ↓ḨÛْ䢓ᇄ搇ᅀ㪠惨〉⵪煪罔拪捗ᜀ╀֧ഀ⠇⴪昒䭜嫪䛪标⦪睨ឪ縀ᅀ㱠ᰠǪ垨ᓐ⩠Ȃ恪䪈㞪櫸痀ឪ瘀ᅀ⩠Ẽ屪羳⡪畔⹠ⷀ㜒涪璀㹪怶㪨ʰ㫪粈Ǫ划異廪桊瓻၊啀ڛూ盪纪䱊竪枀絪䠠㇪䁰஀⧪秪涠♊痀◪粰䠠㗪䍈㾨ឨૣᏪ娴只嵧㗀⯪橨㥻ࠠຠ㾳㜀⑰⟪䝈᩸灪俪戀ᭊ痀Ὺ恳ᭊ糪恊廪枀硊楣ቊ届笼俛ᗲ翘攲敻ఀ毐翛ເᛤ碻⎂佛㒔勪缽ᜲ援核侂晣⇣ᖄ䀢䊧㒠粘㮸柢䆻߼繗ો⋬ⱛЇ⟂ᥲ䷀⠸節⛀⟀⼨Ⱀව°ݲ癒群玨ᛇᛳ㋸⯊一㯊痀⹠ˀঠ㩪䏊矊珊硈⍓␰㔰⹠ୠ⁒墊及濊咊洛㎢浇᯲毈⻊吠烊扃⚊瓻Ᏼ擊毧ᶠ绊䅧⛗ᇊ䇌䧊掻ᓜ䗊䫜ᗊ笟ቌⷊ溊䊊俊䯊姈䷀⟊嵸⊊䮊寊敃ಊ炊梊埊垊撊䨓ᅜ沊禠࿀⏊玊焊焼炂䥗㜧㪊援冊皊今羏ῲ羊䆊傊䢊瓊沰⦊䤌䖊䞈秊绑ඊ妘㟰㲴Ί緊愊唊
... [46136 more characters cut, run the example to see the whole response]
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
{"type":"response-file-analysis","format":"json","id":"1","results":{"parse":{"files":[{"parsed":"[1,1,1,6,7,0,\"expr\",false,\"x <- 1\"],[1,1,1,1,1,3,\"SYMBOL\",true,\"x\"],[1,1,1,1,3,7,\"expr\",false,\"x\"],[1,3,1,4,2,7,\"LEFT_ASSIGN\",true,\"<-\"],[1,6,1,6,4,5,\"NUM_CONST\",true,\"1\"],[1,6,1,6,5,7,\"expr\",false,\"1\"],[2,1,2,5,16,0,\"expr\",false,\"x + 1\"],[2,1,2,1,10,12,\"SYMBOL\",true,\"x\"],[2,1,2,1,12,16,\"expr\",false,\"x\"],[2,3,2,3,11,16,\"'+'\",true,\"+\"],[2,5,2,5,13,14,\"NUM_CONST\",true,\"1\"],[2,5,2,5,14,16,\"expr\",false,\"1\"]","filePath":"/tmp/tmp-2488171-Qbrj8Ge28RoA-.R"}],".meta":{}},"normalize":{"ast":{"type":"RProject","files":[{"root":{"type":"RExpressionList","children":[{"type":"RBinaryOp","location":[1,3,1,4],"lhs":{"type":"RSymbol","location":[1,1,1,1],"content":"x","lexeme":"x","info":{"fullRange":[1,1,1,1],"adToks":[],"id":0,"parent":2,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-2488171-Qbrj8Ge28RoA-.R"}},"rhs":{"location":[1,6,1,6],"lexeme":"1","info":{"fullRange":[1,6,1,6],"adToks":[],"id":1,"parent":2,"role":"bin-r","index":1,"nest":0,"file":"/tmp/tmp-2488171-Qbrj8Ge28RoA-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,1,1,6],"adToks":[],"id":2,"parent":6,"nest":0,"file":"/tmp/tmp-2488171-Qbrj8Ge28RoA-.R","index":0,"role":"el-c"}},{"type":"RBinaryOp","location":[2,3,2,3],"lhs":{"type":"RSymbol","location":[2,1,2,1],"content":"x","lexeme":"x","info":{"fullRange":[2,1,2,1],"adToks":[],"id":3,"parent":5,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-2488171-Qbrj8Ge28RoA-.R"}},"rhs":{"location":[2,5,2,5],"lexeme":"1","info":{"fullRange":[2,5,2,5],"adToks":[],"id":4,"parent":5,"role":"bin-r","index":1,"nest":0,"file":"/tmp/tmp-2488171-Qbrj8Ge28RoA-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"operator":"+","lexeme":"+","info":{"fullRange":[2,1,2,5],"adToks":[],"id":5,"parent":6,"nest":0,"file":"/tmp/tmp-2488171-Qbrj8Ge28RoA-.R","index":1,"role":"el-c"}}],"info":{"adToks":[],"id":6,"nest":0,"file":"/tmp/tmp-2488171-Qbrj8Ge28RoA-.R","role":"root","index":0}},"filePath":"/tmp/tmp-2488171-Qbrj8Ge28RoA-.R"}],"info":{"id":7}},".meta":{}},"dataflow":{"unknownReferences":[],"in":[{"nodeId":2,"name":"<-","type":2},{"nodeId":5,"name":"+","type":2}],"out":[{"nodeId":0,"name":"x","type":4,"definedAt":2,"value":[1]}],"environment":{"level":0,"current":{"id":2229,"parent":"<BuiltInEnvironment>","memory":[["x",[{"nodeId":0,"name":"x","type":4,"definedAt":2,"value":[1]}]],["#sink:output",[{"nodeId":5,"name":"#sink:output","type":4,"definedAt":5,"cds":[]}]]],"globalEnv":true}},"graph":{"rootVertices":[1,0,2,3,4,5],"vertexInformation":[[1,{"tag":"value","id":1}],[0,{"tag":"vdef","id":0,"source":[1]}],[2,{"tag":"fcall","id":2,"name":"<-","onlyBuiltin":true,"args":[{"nodeId":0,"type":32},{"nodeId":1,"type":32}],"origin":["builtin:assign"]}],[3,{"tag":"use","id":3}],[4,{"tag":"value","id":4}],[5,{"tag":"fcall","id":5,"name":"+","onlyBuiltin":true,"args":[{"nodeId":3,"type":32},{"nodeId":4,"type":32}],"origin":["builtin:d"]}]],"edgeInformation":[[2,[[1,{"types":65}],[0,{"types":72}],["built-in:<-",{"types":5}],[3,{"types":4096}]]],[1,[[0,{"types":4096}]]],[0,[[2,{"types":4098}],[1,{"types":2}]]],[5,[[3,{"types":65}],[4,{"types":65}],["built-in:+",{"types":5}]]],[3,[[0,{"types":1}],[4,{"types":4096}]]],[4,[[5,{"types":4096}]]]],"_unknownSideEffects":[],"_ambientAccess":[[5,{"reads":["#options","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}]]},"entryPoint":2,"cfgEntry":1,"exitPoints":[{"type":0,"nodeId":5}],"hooks":[],".meta":{}}}}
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
{"type":"response-slice","id":"2","results":{"slice":{"timesHitThreshold":0,"result":[3,0,2,1],"slicedFor":[3,3],"freeNames":[],".meta":{}},"reconstruct":{"code":"x <- 1\nx","files":[{"path":"/tmp/tmp-2488171-Qbrj8Ge28RoA-.R","code":"x <- 1\nx"}],"linesWithAutoSelected":0,".meta":{}}}}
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
{"type":"response-file-analysis","format":"json","id":"1","results":{"parse":{"files":[{"parsed":"[1,1,1,15,10,0,\"expr\",false,\"library(ggplot)\"],[1,1,1,7,1,3,\"SYMBOL_FUNCTION_CALL\",true,\"library\"],[1,1,1,7,3,10,\"expr\",false,\"library\"],[1,8,1,8,2,10,\"'('\",true,\"(\"],[1,9,1,14,4,6,\"SYMBOL\",true,\"ggplot\"],[1,9,1,14,6,10,\"expr\",false,\"ggplot\"],[1,15,1,15,5,10,\"')'\",true,\")\"],[2,1,2,14,23,0,\"expr\",false,\"library(dplyr)\"],[2,1,2,7,14,16,\"SYMBOL_FUNCTION_CALL\",true,\"library\"],[2,1,2,7,16,23,\"expr\",false,\"library\"],[2,8,2,8,15,23,\"'('\",true,\"(\"],[2,9,2,13,17,19,\"SYMBOL\",true,\"dplyr\"],[2,9,2,13,19,23,\"expr\",false,\"dplyr\"],[2,14,2,14,18,23,\"')'\",true,\")\"],[3,1,3,14,36,0,\"expr\",false,\"library(readr)\"],[3,1,3,7,27,29,\"SYMBOL_FUNCTION_CALL\",true,\"library\"],[3,1,3,7,29,36,\"expr\",false,\"library\"],[3,8,3,8,28,36,\"'('\",true,\"(\"],[3,9,3,13,30,32,\"SYMBOL\",true,\"readr\"],[3,9,3,13,32,36,\"expr\",false,\"readr\"],[3,14,3,14,31,36,\"')'\",true,\")\"],[5,1,5,25,42,-59,\"COMMENT\",true,\"# read data with read_csv\"],[6,1,6,28,59,0,\"expr\",false,\"data <- read_csv('data.csv')\"],[6,1,6,4,45,47,\"SYMBOL\",true,\"data\"],[6,1,6,4,47,59,\"expr\",false,\"data\"],[6,6,6,7,46,59,\"LEFT_ASSIGN\",true,\"<-\"],[6,9,6,28,57,59,\"expr\",false,\"read_csv('data.csv')\"],[6,9,6,16,48,50,\"SYMBOL_FUNCTION_CALL\",true,\"read_csv\"],[6,9,6,16,50,57,\"expr\",false,\"read_csv\"],[6,17,6,17,49,57,\"'('\",true,\"(\"],[6,18,6,27,51,53,\"STR_CONST\",true,\"'data.csv'\"],[6,18,6,27,53,57,\"expr\",false,\"'data.csv'\"],[6,28,6,28,52,57,\"')'\",true,\")\"],[7,1,7,30,76,0,\"expr\",false,\"data2 <- read_csv('data2.csv')\"],[7,1,7,5,62,64,\"SYMBOL\",true,\"data2\"],[7,1,7,5,64,76,\"expr\",false,\"data2\"],[7,7,7,8,63,76,\"LEFT_ASSIGN\",true,\"<-\"],[7,10,7,30,74,76,\"expr\",false,\"read_csv('data2.csv')\"],[7,10,7,17,65,67,\"SYMBOL_FUNCTION_CALL\",true,\"read_csv\"],[7,10,7,17,67,74,\"expr\",false,\"read_csv\"],[7,18,7,18,66,74,\"'('\",true,\"(\"],[7,19,7,29,68,70,\"STR_CONST\",true,\"'data2.csv'\"],[7,19,7,29,70,74,\"expr\",false,\"'data2.csv'\"],[7,30,7,30,69,74,\"')'\",true,\")\"],[9,1,9,17,98,0,\"expr\",false,\"m <- mean(data$x)\"],[9,1,9,1,81,83,\"SYMBOL\",true,\"m\"],[9,1,9,1,83,98,\"expr\",false,\"m\"],[9,3,9,4,82,98,\"LEFT_ASSIGN\",true,\"<-\"],[9,6,9,17,96,98,\"expr\",false,\"mean(data$x)\"],[9,6,9,9,84,86,\"SYMBOL_FUNCTION_CALL\",true,\"mean\"],[9,6,9,9,86,96,\"expr\",false,\"mean\"],[9,10,9,10,85,96,\"'('\",true,\"(\"],[9,11,9,16,91,96,\"expr\",false,\"data$x\"],[9,11,9,14,87,89,\"SYMBOL\",true,\"data\"],[9,11,9,14,89,91,\"expr\",false,\"data\"],[9,15,9,15,88,91,\"'$'\",true,\"$\"],[9,16,9,16,90,91,\"SYMBOL\",true,\"x\"],[9,17,9,17,92,96,\"')'\",true,\")\"],[10,1,10,8,110,0,\"expr\",false,\"print(m)\"],[10,1,10,5,101,103,\"SYMBOL_FUNCTION_CALL\",true,\"print\"],[10,1,10,5,103,110,\"expr\",false,\"print\"],[10,6,10,6,102,110,\"'('\",true,\"(\"],[10,7,10,7,104,106,\"SYMBOL\",true,\"m\"],[10,7,10,7,106,110,\"expr\",false,\"m\"],[10,8,10,8,105,110,\"')'\",true,\")\"],[12,1,14,20,158,0,\"expr\",false,\"data %>%\\n\\tggplot(aes(x = x, y = y)) +\\n\\tgeom_point()\"],[12,1,13,33,149,158,\"expr\",false,\"data %>%\\n\\tggplot(aes(x = x, y = y))\"],[12,1,12,4,116,118,\"SYMBOL\",true,\"data\"],[12,1,12,4,118,149,\"expr\",false,\"data\"],[12,6,12,8,117,149,\"SPECIAL\",true,\"%>%\"],[13,9,13,33,147,149,\"expr\",false,\"ggplot(aes(x = x, y = y))\"],[13,9,13,14,120,122,\"SYMBOL_FUNCTION_CALL\",true,\"ggplot\"],[13,9,13,14,122,147,\"expr\",false,\"ggplot\"],[13,15,13,15,121,147,\"'('\",true,\"(\"],[13,16,13,32,142,147,\"expr\",false,\"aes(x = x, y = y)\"],[13,16,13,18,123,125,\"SYMBOL_FUNCTION_CALL\",true,\"aes\"],[13,16,13,18,125,142,\"expr\",false,\"aes\"],[13,19,13,19,124,142,\"'('\",true,\"(\"],[13,20,13,20,126,142,\"SYMBOL_SUB\",true,\"x\"],[13,22,13,22,127,142,\"EQ_SUB\",true,\"=\"],[13,24,13,24,128,130,\"SYMBOL\",true,\"x\"],[13,24,13,24,130,142,\"expr\",false,\"x\"],[13,25,13,25,129,142,\"','\",true,\",\"],[13,27,13,27,134,142,\"SYMBOL_SUB\",true,\"y\"],[13,29,13,29,135,142,\"EQ_SUB\",true,\"=\"],[13,31,13,31,136,138,\"SYMBOL\",true,\"y\"],[13,31,13,31,138,142,\"expr\",false,\"y\"],[13,32,13,32,137,142,\"')'\",true,\")\"],[13,33,13,33,143,147,\"')'\",true,\")\"],[13,35,13,35,148,158,\"'+'\",true,\"+\"],[14,9,14,20,156,158,\"expr\",false,\"geom_point()\"],[14,9,14,18,151,153,\"SYMBOL_FUNCTION_CALL\",true,\"geom_point\"],[14,9,14,18,153,156,\"expr\",false,\"geom_point\"],[14,19,14,19,152,156,\"'('\",true,\"(\"],[14,20,14,20,154,156,\"')'\",true,\")\"],[16,1,16,22,184,0,\"expr\",false,\"plot(data2$x, data2$y)\"],[16,1,16,4,163,165,\"SYMBOL_FUNCTION_CALL\",true,\"plot\"],[16,1,16,4,165,184,\"expr\",false,\"plot\"],[16,5,16,5,164,184,\"'('\",true,\"(\"],[16,6,16,12,170,184,\"expr\",false,\"data2$x\"],[16,6,16,10,166,168,\"SYMBOL\",true,\"data2\"],[16,6,16,10,168,170,\"expr\",false,\"data2\"],[16,11,16,11,167,170,\"'$'\",true,\"$\"],[16,12,16,12,169,170,\"SYMBOL\",true,\"x\"],[16,13,16,13,171,184,\"','\",true,\",\"],[16,15,16,21,179,184,\"expr\",false,\"data2$y\"],[16,15,16,19,175,177,\"SYMBOL\",true,\"data2\"],[16,15,16,19,177,179,\"expr\",false,\"data2\"],[16,20,16,20,176,179,\"'$'\",true,\"$\"],[16,21,16,21,178,179,\"SYMBOL\",true,\"y\"],[16,22,16,22,180,184,\"')'\",true,\")\"],[17,1,17,24,209,0,\"expr\",false,\"points(data2$x, data2$y)\"],[17,1,17,6,188,190,\"SYMBOL_FUNCTION_CALL\",true,\"points\"],[17,1,17,6,190,209,\"expr\",false,\"points\"],[17,7,17,7,189,209,\"'('\",true,\"(\"],[17,8,17,14,195,209,\"expr\",false,\"data2$x\"],[17,8,17,12,191,193,\"SYMBOL\",true,\"data2\"],[17,8,17,12,193,195,\"expr\",false,\"data2\"],[17,13,17,13,192,195,\"'$'\",true,\"$\"],[17,14,17,14,194,195,\"SYMBOL\",true,\"x\"],[17,15,17,15,196,209,\"','\",true,\",\"],[17,17,17,23,204,209,\"expr\",false,\"data2$y\"],[17,17,17,21,200,202,\"SYMBOL\",true,\"data2\"],[17,17,17,21,202,204,\"expr\",false,\"data2\"],[17,22,17,22,201,204,\"'$'\",true,\"$\"],[17,23,17,23,203,204,\"SYMBOL\",true,\"y\"],[17,24,17,24,205,209,\"')'\",true,\")\"],[19,1,19,20,235,0,\"expr\",false,\"print(mean(data2$k))\"],[19,1,19,5,215,217,\"SYMBOL_FUNCTION_CALL\",true,\"print\"],[19,1,19,5,217,235,\"expr\",false,\"print\"],[19,6,19,6,216,235,\"'('\",true,\"(\"],[19,7,19,19,230,235,\"expr\",false,\"mean(data2$k)\"],[19,7,19,10,218,220,\"SYMBOL_FUNCTION_CALL\",true,\"mean\"],[19,7,19,10,220,230,\"expr\",false,\"mean\"],[19,11,19,11,219,230,\"'('\",true,\"(\"],[19,12,19,18,225,230,\"expr\",false,\"data2$k\"],[19,12,19,16,221,223,\"SYMBOL\",true,\"data2\"],[19,12,19,16,223,225,\"expr\",false,\"data2\"],[19,17,19,17,222,225,\"'$'\",true,\"$\"],[19,18,19,18,224,225,\"SYMBOL\",true,\"k\"],[19,19,19,19,226,230,\"')'\",true,\")\"],[19,20,19,20,231,235,\"')'\",true,\")\"]","filePath":"/tmp/tmp-2488171-E7nvPnKUAVrW-.R"}],".meta":{}},"normalize":{"ast":{"type":"RProject","files":[{"root":{"type":"RExpressionList","children":[{"type":"RFunctionCall","named":true,"location":[1,1,1,7],"lexeme":"library","functionName":{"type":"RSymbol","location":[1,1,1,7],"content":"library","lexeme":"library","info":{"fullRange":[1,1,1,15],"adToks":[],"id":0,"parent":3,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-2488171-E7nvPnKUAVrW-.R"}},"arguments":[{"type":"RArgument","location":[1,9,1,14],"lexeme":"ggplot","value":{"type":"RSymbol","location":[1,9,1,14],"content":"ggplot","lexeme":"ggplot","info":{"fullRange":[1,9,1,14],"adToks":[],"id":1,"parent":2,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-2488171-E7nvPnKUAVrW-.R"}},"info":{"fullRange":[1,9,1,14],"adToks":[],"id":2,"parent":3,"nest":0,"file":"/tmp/tmp-2488171-E7nvPnKUAVrW-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[1,1,1,15],"adToks":[],"id":3,"parent":90,"nest":0,"file":"/tmp/tmp-2488171-E7nvPnKUAVrW-.R","index":0,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[2,1,2,7],"lexeme":"library","functionName":{"type":"RSymbol","location":[2,1,2,7],"content":"library","lexeme":"library","info":{"fullRange":[2,1,2,14],"adToks":[],"id":4,"parent":7,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-2488171-E7nvPnKUAVrW-.R"}},"arguments":[{"type":"RArgument","location":[2,9,2,13],"lexeme":"dplyr","value":{"type":"RSymbol","location":[2,9,2,13],"content":"dplyr","lexeme":"dplyr","info":{"fullRange":[2,9,2,13],"adToks":[],"id":5,"parent":6,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-2488171-E7nvPnKUAVrW-.R"}},"info":{"fullRange":[2,9,2,13],"adToks":[],"id":6,"parent":7,"nest":0,"file":"/tmp/tmp-2488171-E7nvPnKUAVrW-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[2,1,2,14],"adToks":[],"id":7,"parent":90,"nest":0,"file":"/tmp/tmp-2488171-E7nvPnKUAVrW-.R","index":1,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[3,1,3,7],"lexeme":"library","functionName":{"type":"RSymbol","location":[3,1,3,7],"content":"library","lexeme":"library","info":{"fullRange":[3,1,3,14],"adToks":[],"id":8,"parent":11,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-2488171-E7nvPnKUAVrW-.R"}},"arguments":[{"type":"RArgument","location":[3,9,3,13],"lexeme":"readr","value":{"type":"RSymbol","location":[3,9,3,13],"content":"readr","lexeme":"readr","info":{"fullRange":[3,9,3,13],"adToks":[],"id":9,"parent":10,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-2488171-E7nvPnKUAVrW-.R"}},"info":{"fullRange":[3,9,3,13],"adToks":[],"id":10,"parent":11,"nest":0,"file":"/tmp/tmp-2488171-E7nvPnKUAVrW-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[3,1,3,14],"adToks":[],"id":11,"parent":90,"nest":0,"file":"/tmp/tmp-2488171-E7nvPnKUAVrW-.R","index":2,"role":"el-c"}},{"type":"RBinaryOp","location":[6,6,6,7],"lhs":{"type":"RSymbol","location":[6,1,6,4],"content":"data","lexeme":"data","info":{"fullRange":[6,1,6,4],"adToks":[],"id":12,"parent":17,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-2488171-E7nvPnKUAVrW-.R"}},"rhs":{"type":"RFunctionCall","named":true,"location":[6,9,6,16],"lexeme":"read_csv","functionName":{"type":"RSymbol","location":[6,9,6,16],"content":"read_csv","lexeme":"read_csv","info":{"fullRange":[6,9,6,28],"adToks":[],"id":13,"parent":16,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-2488171-E7nvPnKUAVrW-.R"}},"arguments":[{"type":"RArgument","location":[6,18,6,27],"lexeme":"'data.csv'","value":{"type":"RString","location":[6,18,6,27],"content":{"str":"data.csv","quotes":"'"},"lexeme":"'data.csv'","info":{"fullRange":[6,18,6,27],"adToks":[],"id":14,"parent":15,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-2488171-E7nvPnKUAVrW-.R"}},"info":{"fullRange":[6,18,6,27],"adToks":[],"id":15,"parent":16,"nest":0,"file":"/tmp/tmp-2488171-E7nvPnKUAVrW-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[6,9,6,28],"adToks":[],"id":16,"parent":17,"nest":0,"file":"/tmp/tmp-2488171-E7nvPnKUAVrW-.R","index":1,"role":"bin-r"}},"operator":"<-","lexeme":"<-","info":{"fullRange":[6,1,6,28],"adToks":[{"type":"RComment","location":[5,1,5,25],"lexeme":"# read data with read_csv","info":{"fullRange":[6,1,6,28],"adToks":[]}}],"id":17,"parent":90,"nest":0,"file":"/tmp/tmp-2488171-E7nvPnKUAVrW-.R","index":3,"role":"el-c"}},{"type":"RBinaryOp","location":[7,7,7,8],"lhs":{"type":"RSymbol","location":[7,1,7,5],"content":"data2","lexeme":"data2","info":{"fullRange":[7,1,7,5],"adToks":[],"id":18,"parent":23,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-2488171-E7nvPnKUAVrW-.R"}},"rhs":{"type":"RFunctionCall","named":true,"location":[7,10,7,17],"lexeme":"read_csv","functionName":{"type":"RSymbol","location":[7,10,7,17],"content":"read_csv","lexeme":"read_csv","info":{"fullRange":[7,10,7,30],"adToks":[],"id":19,"parent":22,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-2488171-E7nvPnKUAVrW-.R"}},"arguments":[{"type":"RArgument","location":[7,19,7,29],"lexeme":"'data2.csv'","value":{"type":"RString","location":[7,19,7,29],"content":{"str":"data2.csv","quotes":"'"},"lexeme":"'data2.csv'","info":{"fullRange":[7,19,7,29],"adToks":[],"id":20,"parent":21,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-2488171-E7nvPnKUAVrW-.R"}},"info":{"fullRange":[7,19,7,29],"adToks":[],"id":21,"parent":22,"nest":0,"file":"/tmp/tmp-2488171-E7nvPnKUAVrW-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[7,10,7,30],"adToks":[],"id":22,"parent":23,"nest":0,"file":"/tmp/tmp-2488171-E7nvPnKUAVrW-.R","index":1,"role":"bin-r"}},"operator":"<-","lexeme":"<-","info":{"fullRange":[7,1,7,30],"adToks":[],"id":23,"parent":90,"nest":0,"file":"/tmp/tmp-2488171-E7nvPnKUAVrW-.R","index":4,"role":"el-c"}},{"type":"RBinaryOp","location":[9,3,9,4],"lhs":{"type":"RSymbol","location":[9,1,9,1],"content":"m","lexeme":"m","info":{"fullRange":[9,1,9,1],"adToks":[],"id":24,"parent":32,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-2488171-E7nvPnKUAVrW-.R"}},"rhs":{"type":"RFunctionCall","named":true,"location":[9,6,9,9],"lexeme":"mean","functionName":{"type":"RSymbol","location":[9,6,9,9],"content":"mean","lexeme":"mean","info":{"fullRange":[9,6,9,17],"adToks":[],"id":25,"parent":31,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-2488171-E7nvPnKUAVrW-.R"}},"arguments":[{"type":"RArgument","location":[9,11,9,16],"lexeme":"data$x","value":{"type":"RAccess","location":[9,15,9,15],"lexeme":"$","accessed":{"type":"RSymbol","location":[9,11,9,14],"content":"data","lexeme":"data","info":{"fullRange":[9,11,9,14],"adToks":[],"id":26,"parent":29,"role":"acc","index":0,"nest":0,"file":"/tmp/tmp-2488171-E7nvPnKUAVrW-.R"}},"operator":"$","access":[{"type":"RArgument","location":[9,16,9,16],"lexeme":"x","value":{"type":"RSymbol","location":[9,16,9,16],"content":"x","lexeme":"x","info":{"fullRange":[9,16,9,16],"adToks":[],"id":27,"parent":28,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-2488171-E7nvPnKUAVrW-.R"}},"info":{"fullRange":[9,16,9,16],"adToks":[],"id":28,"parent":29,"nest":0,"file":"/tmp/tmp-2488171-E7nvPnKUAVrW-.R","index":1,"role":"idx-acc"}}],"info":{"fullRange":[9,11,9,16],"adToks":[],"id":29,"parent":30,"nest":0,"file":"/tmp/tmp-2488171-E7nvPnKUAVrW-.R","index":0,"role":"arg-v"}},"info":{"fullRange":[9,11,9,16],"adToks":[],"id":30,"parent":31,"nest":0,"file":"/tmp/tmp-2488171-E7nvPnKUAVrW-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[9,6,9,17],"adToks":[],"id":31,"parent":32,"nest":0,"file":"/tmp/tmp-2488171-E7nvPnKUAVrW-.R","index":1,"role":"bin-r"}},"operator":"<-","lexeme":"<-","info":{"fullRange":[9,1,9,17],"adToks":[],"id":32,"parent":90,"nest":0,"file":"/tmp/tmp-2488171-E7nvPnKUAVrW-.R","index":5,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[10,1,10,5],"lexeme":"print","functionName":{"type":"RSymbol","location":[10,1,10,5],"content":"print","lexeme":"print","info":{"fullRange":[10,1,10,8],"adToks":[],"id":33,"parent":36,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-2488171-E7nvPnKUAVrW-.R"}},"arguments":[{"type":"RArgument","location":[10,7,10,7],"lexeme":"m","value":{"type":"RSymbol","location":[10,7,10,7],"content":"m","lexeme":"m","info":{"fullRange":[10,7,10,7],"adToks":[],"id":34,"parent":35,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-2488171-E7nvPnKUAVrW-.R"}},"info":{"fullRange":[10,7,10,7],"adToks":[],"id":35,"parent":36,"nest":0,"file":"/tmp/tmp-2488171-E7nvPnKUAVrW-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[10,1,10,8],"adToks":[],"id":36,"parent":90,"nest":0,"file":"/tmp/tmp-2488171-E7nvPnKUAVrW-.R","index":6,"role":"el-c"}},{"type":"RBinaryOp","location":[13,35,13,35],"lhs":{"type":"RFunctionCall","named":true,"infixSpecial":true,"lexeme":"data %>%\n\tggplot(aes(x = x, y = y))","location":[12,6,12,8],"functionName":{"type":"RSymbol","location":[12,6,12,8],"lexeme":"%>%","content":"%>%","info":{"id":37,"parent":52,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-2488171-E7nvPnKUAVrW-.R"}},"arguments":[{"type":"RArgument","location":[12,1,12,4],"value":{"type":"RSymbol","location":[12,1,12,4],"content":"data","lexeme":"data","info":{"fullRange":[12,1,12,4],"adToks":[],"id":38,"parent":39,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-2488171-E7nvPnKUAVrW-.R"}},"lexeme":"data","info":{"id":39,"parent":52,"nest":0,"file":"/tmp/tmp-2488171-E7nvPnKUAVrW-.R","index":1,"role":"call-arg"}},{"type":"RArgument","location":[13,9,13,14],"value":{"type":"RFunctionCall","named":true,"location":[13,9,13,14],"lexeme":"ggplot","functionName":{"type":"RSymbol","location":[13,9,13,14],"content":"ggplot","lexeme":"ggplot","info":{"fullRange":[13,9,13,33],"adToks":[],"id":40,"parent":50,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-2488171-E7nvPnKUAVrW-.R"}},"arguments":[{"type":"RArgument","location":[13,16,13,32],"lexeme":"aes(x = x, y = y)","value":{"type":"RFunctionCall","named":true,"location":[13,16,13,18],"lexeme":"aes","functionName":{"type":"RSymbol","location":[13,16,13,18],"content":"aes","lexeme":"aes","info":{"fullRange":[13,16,13,32],"adToks":[],"id":41,"parent":48,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-2488171-E7nvPnKUAVrW-.R"}},"arguments":[{"type":"RArgument","location":[13,20,13,20],"lexeme":"x","name":{"type":"RSymbol","location":[13,20,13,20],"content":"x","lexeme":"x","info":{"fullRange":[13,20,13,20],"adToks":[],"id":42,"parent":44,"role":"arg-n","index":0,"nest":0,"file":"/tmp/tmp-2488171-E7nvPnKUAVrW-.R"}},"value":{"type":"RSymbol","location":[13,24,13,24],"content":"x","lexeme":"x","info":{"fullRange":[13,24,13,24],"adToks":[],"id":43,"parent":44,"role":"arg-v","index":1,"nest":0,"file":"/tmp/tmp-2488171-E7nvPnKUAVrW-.R"}},"info":{"fullRange":[13,20,13,20],"adToks":[],"id":44,"parent":48,"nest":0,"file":"/tmp/tmp-2488171-E7nvPnKUAVrW-.R","index":1,"role":"call-arg"}},{"type":"RArgument","location":[13,27,13,27],"lexeme":"y","name":{"type":"RSymbol","location":[13,27,13,27],"content":"y","lexeme":"y","info":{"fullRange":[13,27,13,27],"adToks":[],"id":45,"parent":47,"role":"arg-n","index":0,"nest":0,"file":"/tmp/tmp-2488171-E7nvPnKUAVrW-.R"}},"value":{"type":"RSymbol","location":[13,31,13,31],"content":"y","lexeme":"y","info":{"fullRange":[13,31,13,31],"adToks":[],"id":46,"parent":47,"role":"arg-v","index":1,"nest":0,"file":"/tmp/tmp-2488171-E7nvPnKUAVrW-.R"}},"info":{"fullRange":[13,27,13,27],"adToks":[],"id":47,"parent":48,"nest":0,"file":"/tmp/tmp-2488171-E7nvPnKUAVrW-.R","index":2,"role":"call-arg"}}],"info":{"fullRange":[13,16,13,32],"adToks":[],"id":48,"parent":49,"nest":0,"file":"/tmp/tmp-2488171-E7nvPnKUAVrW-.R","index":0,"role":"arg-v"}},"info":{"fullRange":[13,16,13,32],"adToks":[],"id":49,"parent":50,"nest":0,"file":"/tmp/tmp-2488171-E7nvPnKUAVrW-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[13,9,13,33],"adToks":[],"id":50,"parent":51,"nest":0,"file":"/tmp/tmp-2488171-E7nvPnKUAVrW-.R","index":0,"role":"arg-v"}},"lexeme":"ggplot","info":{"id":51,"parent":52,"nest":0,"file":"/tmp/tmp-2488171-E7nvPnKUAVrW-.R","index":2,"role":"call-arg"}}],"info":{"adToks":[],"id":52,"parent":55,"nest":0,"file":"/tmp/tmp-2488171-E7nvPnKUAVrW-.R","role":"bin-l"}},"rhs":{"type":"RFunctionCall","named":true,"location":[14,9,14,18],"lexeme":"geom_point","functionName":{"type":"RSymbol","location":[14,9,14,18],"content":"geom_point","lexeme":"geom_point","info":{"fullRange":[14,9,14,20],"adToks":[],"id":53,"parent":54,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-2488171-E7nvPnKUAVrW-.R"}},"arguments":[],"info":{"fullRange":[14,9,14,20],"adToks":[],"id":54,"parent":55,"nest":0,"file":"/tmp/tmp-2488171-E7nvPnKUAVrW-.R","index":1,"role":"bin-r"}},"operator":"+","lexeme":"+","info":{"fullRange":[12,1,14,20],"adToks":[],"id":55,"parent":90,"nest":0,"file":"/tmp/tmp-2488171-E7nvPnKUAVrW-.R","index":7,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[16,1,16,4],"lexeme":"plot","functionName":{"type":"RSymbol","location":[16,1,16,4],"content":"plot","lexeme":"plot","info":{"fullRange":[16,1,16,22],"adToks":[],"id":56,"parent":67,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-2488171-E7nvPnKUAVrW-.R"}},"arguments":[{"type":"RArgument","location":[16,6,16,12],"lexeme":"data2$x","value":{"type":"RAccess","location":[16,11,16,11],"lexeme":"$","accessed":{"t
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
