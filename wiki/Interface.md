_<span title="an overview of flowR's interface">Generated</span> from '[wiki-interface.ts](https://github.com/flowr-analysis/flowr/tree/main/src/documentation/wiki-interface.ts "src/documentation/wiki-interface.ts")' on 2026-12-24, 18:51:42 UTC (v2.17.23, R v4.6.2), do not edit directly._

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
> make sure to call <code><a href="https://github.com/flowr-analysis/flowr/tree/main/src/r-bridge/shell.ts#L318"><span title="Close the current R session, makes the object effectively invalid (can no longer be reopened etc.)">RShell::<i>close</i></span></a>()</code> when you are done.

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
{"type":"response-file-analysis","format":"json","id":"1","results":{"parse":{"files":[{"parsed":"[1,1,1,6,7,0,\"expr\",false,\"x <- 1\"],[1,1,1,1,1,3,\"SYMBOL\",true,\"x\"],[1,1,1,1,3,7,\"expr\",false,\"x\"],[1,3,1,4,2,7,\"LEFT_ASSIGN\",true,\"<-\"],[1,6,1,6,4,5,\"NUM_CONST\",true,\"1\"],[1,6,1,6,5,7,\"expr\",false,\"1\"],[2,1,2,5,16,0,\"expr\",false,\"x + 1\"],[2,1,2,1,10,12,\"SYMBOL\",true,\"x\"],[2,1,2,1,12,16,\"expr\",false,\"x\"],[2,3,2,3,11,16,\"'+'\",true,\"+\"],[2,5,2,5,13,14,\"NUM_CONST\",true,\"1\"],[2,5,2,5,14,16,\"expr\",false,\"1\"]","filePath":"/tmp/tmp-3728861-DL1z7cojjM88-.R"}],".meta":{}},"normalize":{"ast":{"type":"RProject","files":[{"root":{"type":"RExpressionList","children":[{"type":"RBinaryOp","location":[1,3,1,4],"lhs":{"type":"RSymbol","location":[1,1,1,1],"content":"x","lexeme":"x","info":{"fullRange":[1,1,1,1],"adToks":[],"id":0,"parent":2,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-3728861-DL1z7cojjM88-.R"}},"rhs":{"location":[1,6,1,6],"lexeme":"1","info":{"fullRange":[1,6,1,6],"adToks":[],"id":1,"parent":2,"role":"bin-r","index":1,"nest":0,"file":"/tmp/tmp-3728861-DL1z7cojjM88-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,1,1,6],"adToks":[],"id":2,"parent":6,"nest":0,"file":"/tmp/tmp-3728861-DL1z7cojjM88-.R","index":0,"role":"el-c"}},{"type":"RBinaryOp","location":[2,3,2,3],"lhs":{"type":"RSymbol","location":[2,1,2,1],"content":"x","lexeme":"x","info":{"fullRange":[2,1,2,1],"adToks":[],"id":3,"parent":5,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-3728861-DL1z7cojjM88-.R"}},"rhs":{"location":[2,5,2,5],"lexeme":"1","info":{"fullRange":[2,5,2,5],"adToks":[],"id":4,"parent":5,"role":"bin-r","index":1,"nest":0,"file":"/tmp/tmp-3728861-DL1z7cojjM88-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"operator":"+","lexeme":"+","info":{"fullRange":[2,1,2,5],"adToks":[],"id":5,"parent":6,"nest":0,"file":"/tmp/tmp-3728861-DL1z7cojjM88-.R","index":1,"role":"el-c"}}],"info":{"adToks":[],"id":6,"nest":0,"file":"/tmp/tmp-3728861-DL1z7cojjM88-.R","role":"root","index":0}},"filePath":"/tmp/tmp-3728861-DL1z7cojjM88-.R"}],"info":{"id":7}},".meta":{}},"dataflow":{"unknownReferences":[],"in":[{"nodeId":2,"name":"<-","type":2},{"nodeId":5,"name":"+","type":2}],"out":[{"nodeId":0,"name":"x","type":4,"definedAt":2,"value":[1]}],"environment":{"level":0,"current":{"id":1739,"parent":"<BuiltInEnvironment>","memory":[["x",[{"nodeId":0,"name":"x","type":4,"definedAt":2,"value":[1]}]],["#sink:output",[{"nodeId":5,"name":"#sink:output","type":4,"definedAt":5,"cds":[]}]]],"globalEnv":true}},"graph":{"rootVertices":[1,0,2,3,4,5],"vertexInformation":[[1,{"tag":"value","id":1}],[0,{"tag":"vdef","id":0,"source":[1]}],[2,{"tag":"fcall","id":2,"name":"<-","onlyBuiltin":true,"args":[{"nodeId":0,"type":32},{"nodeId":1,"type":32}],"origin":["builtin:assign"]}],[3,{"tag":"use","id":3}],[4,{"tag":"value","id":4}],[5,{"tag":"fcall","id":5,"name":"+","onlyBuiltin":true,"args":[{"nodeId":3,"type":32},{"nodeId":4,"type":32}],"origin":["builtin:d"]}]],"edgeInformation":[[2,[[1,{"types":65}],[0,{"types":72}],["built-in:<-",{"types":5}],[3,{"types":4096}]]],[1,[[0,{"types":4096}]]],[0,[[2,{"types":4098}],[1,{"types":2}]]],[5,[[3,{"types":65}],[4,{"types":65}],["built-in:+",{"types":5}]]],[3,[[0,{"types":1}],[4,{"types":4096}]]],[4,[[5,{"types":4096}]]]],"_unknownSideEffects":[],"_ambientAccess":[[5,{"reads":["#options","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}]]},"entryPoint":2,"cfgEntry":1,"exitPoints":[{"type":0,"nodeId":5}],"hooks":[],".meta":{}}}}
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
{"type":"response-file-analysis","format":"json","id":"1","cfg":{"graph":{"roots":[0,1,2,6,5,7,8,12,11,13,14,15,16,17,18,19,23,25,27,29,30,31],"vtxInfos":[[0,[2,0]],[1,[2,1]],[2,[2,2]],[6,[2,6]],[5,[2,5]],[7,[1,7]],[8,[2,8]],[12,[2,12]],[11,[2,11]],[13,[1,13]],[14,[2,14]],[15,[1,15]],[16,[2,16]],[17,[2,17]],[18,[2,18]],[19,[2,19]],[23,[2,23]],[25,[1,25]],[27,[2,27]],[29,[1,29]],[30,[2,30]],[31,[1,31]]],"bbChildren":[],"edgeInfos":[[2,[[6,{"id":15,"when":true}],[12,{"id":15,"when":false}]]],[0,[[1,0]]],[1,[[2,0]]],[7,[[8,0]]],[6,[[5,0]]],[5,[[7,0]]],[8,[[15,0]]],[15,[[17,0]]],[13,[[14,0]]],[12,[[11,0]]],[11,[[13,0]]],[14,[[15,0]]],[19,[[16,0]]],[18,[[19,0]]],[17,[[18,0]]],[25,[[27,0]]],[23,[[25,0]]],[29,[[30,0]]],[27,[[29,0]]],[30,[[16,0]]],[16,[[31,{"id":31,"when":false}],[23,{"id":31,"when":true}]]]],"mayHaveBasicBlocks":false},"entryPoints":[0],"exitPoints":[31],"returns":[],"breaks":[],"nexts":[]},"results":{"parse":{"files":[{"parsed":"[1,1,1,42,38,0,\"expr\",false,\"if(unknown > 0) { x <- 2 } else { x <- 5 }\"],[1,1,1,2,1,38,\"IF\",true,\"if\"],[1,3,1,3,2,38,\"'('\",true,\"(\"],[1,4,1,14,9,38,\"expr\",false,\"unknown > 0\"],[1,4,1,10,3,5,\"SYMBOL\",true,\"unknown\"],[1,4,1,10,5,9,\"expr\",false,\"unknown\"],[1,12,1,12,4,9,\"GT\",true,\">\"],[1,14,1,14,6,7,\"NUM_CONST\",true,\"0\"],[1,14,1,14,7,9,\"expr\",false,\"0\"],[1,15,1,15,8,38,\"')'\",true,\")\"],[1,17,1,26,22,38,\"expr\",false,\"{ x <- 2 }\"],[1,17,1,17,12,22,\"'{'\",true,\"{\"],[1,19,1,24,19,22,\"expr\",false,\"x <- 2\"],[1,19,1,19,13,15,\"SYMBOL\",true,\"x\"],[1,19,1,19,15,19,\"expr\",false,\"x\"],[1,21,1,22,14,19,\"LEFT_ASSIGN\",true,\"<-\"],[1,24,1,24,16,17,\"NUM_CONST\",true,\"2\"],[1,24,1,24,17,19,\"expr\",false,\"2\"],[1,26,1,26,18,22,\"'}'\",true,\"}\"],[1,28,1,31,23,38,\"ELSE\",true,\"else\"],[1,33,1,42,35,38,\"expr\",false,\"{ x <- 5 }\"],[1,33,1,33,25,35,\"'{'\",true,\"{\"],[1,35,1,40,32,35,\"expr\",false,\"x <- 5\"],[1,35,1,35,26,28,\"SYMBOL\",true,\"x\"],[1,35,1,35,28,32,\"expr\",false,\"x\"],[1,37,1,38,27,32,\"LEFT_ASSIGN\",true,\"<-\"],[1,40,1,40,29,30,\"NUM_CONST\",true,\"5\"],[1,40,1,40,30,32,\"expr\",false,\"5\"],[1,42,1,42,31,35,\"'}'\",true,\"}\"],[2,1,2,36,84,0,\"expr\",false,\"for(i in 1:x) { print(x); print(i) }\"],[2,1,2,3,41,84,\"FOR\",true,\"for\"],[2,4,2,13,53,84,\"forcond\",false,\"(i in 1:x)\"],[2,4,2,4,42,53,\"'('\",true,\"(\"],[2,5,2,5,43,53,\"SYMBOL\",true,\"i\"],[2,7,2,8,44,53,\"IN\",true,\"in\"],[2,10,2,12,51,53,\"expr\",false,\"1:x\"],[2,10,2,10,45,46,\"NUM_CONST\",true,\"1\"],[2,10,2,10,46,51,\"expr\",false,\"1\"],[2,11,2,11,47,51,\"':'\",true,\":\"],[2,12,2,12,48,50,\"SYMBOL\",true,\"x\"],[2,12,2,12,50,51,\"expr\",false,\"x\"],[2,13,2,13,49,53,\"')'\",true,\")\"],[2,15,2,36,81,84,\"expr\",false,\"{ print(x); print(i) }\"],[2,15,2,15,54,81,\"'{'\",true,\"{\"],[2,17,2,24,64,81,\"expr\",false,\"print(x)\"],[2,17,2,21,55,57,\"SYMBOL_FUNCTION_CALL\",true,\"print\"],[2,17,2,21,57,64,\"expr\",false,\"print\"],[2,22,2,22,56,64,\"'('\",true,\"(\"],[2,23,2,23,58,60,\"SYMBOL\",true,\"x\"],[2,23,2,23,60,64,\"expr\",false,\"x\"],[2,24,2,24,59,64,\"')'\",true,\")\"],[2,25,2,25,65,81,\"';'\",true,\";\"],[2,27,2,34,77,81,\"expr\",false,\"print(i)\"],[2,27,2,31,68,70,\"SYMBOL_FUNCTION_CALL\",true,\"print\"],[2,27,2,31,70,77,\"expr\",false,\"print\"],[2,32,2,32,69,77,\"'('\",true,\"(\"],[2,33,2,33,71,73,\"SYMBOL\",true,\"i\"],[2,33,2,33,73,77,\"expr\",false,\"i\"],[2,34,2,34,72,77,\"')'\",true,\")\"],[2,36,2,36,78,81,\"'}'\",true,\"}\"]","filePath":"/tmp/tmp-3728861-XePXlG44LAp4-.R"}],".meta":{}},"normalize":{"ast":{"type":"RProject","files":[{"root":{"type":"RExpressionList","children":[{"type":"RIfThenElse","condition":{"type":"RBinaryOp","location":[1,12,1,12],"lhs":{"type":"RSymbol","location":[1,4,1,10],"content":"unknown","lexeme":"unknown","info":{"fullRange":[1,4,1,10],"adToks":[],"id":0,"parent":2,"role":"bin-l","index":0,"nest":1,"file":"/tmp/tmp-3728861-XePXlG44LAp4-.R"}},"rhs":{"location":[1,14,1,14],"lexeme":"0","info":{"fullRange":[1,14,1,14],"adToks":[],"id":1,"parent":2,"role":"bin-r","index":1,"nest":1,"file":"/tmp/tmp-3728861-XePXlG44LAp4-.R"},"type":"RNumber","content":{"num":0,"complexNumber":false,"markedAsInt":false}},"operator":">","lexeme":">","info":{"fullRange":[1,4,1,14],"adToks":[],"id":2,"parent":15,"nest":1,"file":"/tmp/tmp-3728861-XePXlG44LAp4-.R","role":"if-c"}},"then":{"type":"RExpressionList","children":[{"type":"RBinaryOp","location":[1,21,1,22],"lhs":{"type":"RSymbol","location":[1,19,1,19],"content":"x","lexeme":"x","info":{"fullRange":[1,19,1,19],"adToks":[],"id":5,"parent":7,"role":"bin-l","index":0,"nest":1,"file":"/tmp/tmp-3728861-XePXlG44LAp4-.R"}},"rhs":{"location":[1,24,1,24],"lexeme":"2","info":{"fullRange":[1,24,1,24],"adToks":[],"id":6,"parent":7,"role":"bin-r","index":1,"nest":1,"file":"/tmp/tmp-3728861-XePXlG44LAp4-.R"},"type":"RNumber","content":{"num":2,"complexNumber":false,"markedAsInt":false}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,19,1,24],"adToks":[],"id":7,"parent":8,"nest":1,"file":"/tmp/tmp-3728861-XePXlG44LAp4-.R","index":0,"role":"el-c"}}],"grouping":[{"type":"RSymbol","location":[1,17,1,17],"content":"{","lexeme":"{","info":{"fullRange":[1,17,1,26],"adToks":[],"id":3,"parent":8,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-3728861-XePXlG44LAp4-.R"}},{"type":"RSymbol","location":[1,26,1,26],"content":"}","lexeme":"}","info":{"fullRange":[1,17,1,26],"adToks":[],"id":4,"parent":8,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-3728861-XePXlG44LAp4-.R"}}],"info":{"adToks":[],"id":8,"parent":15,"nest":1,"file":"/tmp/tmp-3728861-XePXlG44LAp4-.R","index":1,"role":"if-then"}},"location":[1,1,1,2],"lexeme":"if","info":{"fullRange":[1,1,1,42],"adToks":[],"id":15,"parent":32,"nest":1,"file":"/tmp/tmp-3728861-XePXlG44LAp4-.R","index":0,"role":"el-c"},"otherwise":{"type":"RExpressionList","children":[{"type":"RBinaryOp","location":[1,37,1,38],"lhs":{"type":"RSymbol","location":[1,35,1,35],"content":"x","lexeme":"x","info":{"fullRange":[1,35,1,35],"adToks":[],"id":11,"parent":13,"role":"bin-l","index":0,"nest":1,"file":"/tmp/tmp-3728861-XePXlG44LAp4-.R"}},"rhs":{"location":[1,40,1,40],"lexeme":"5","info":{"fullRange":[1,40,1,40],"adToks":[],"id":12,"parent":13,"role":"bin-r","index":1,"nest":1,"file":"/tmp/tmp-3728861-XePXlG44LAp4-.R"},"type":"RNumber","content":{"num":5,"complexNumber":false,"markedAsInt":false}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,35,1,40],"adToks":[],"id":13,"parent":14,"nest":1,"file":"/tmp/tmp-3728861-XePXlG44LAp4-.R","index":0,"role":"el-c"}}],"grouping":[{"type":"RSymbol","location":[1,33,1,33],"content":"{","lexeme":"{","info":{"fullRange":[1,33,1,42],"adToks":[],"id":9,"parent":14,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-3728861-XePXlG44LAp4-.R"}},{"type":"RSymbol","location":[1,42,1,42],"content":"}","lexeme":"}","info":{"fullRange":[1,33,1,42],"adToks":[],"id":10,"parent":14,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-3728861-XePXlG44LAp4-.R"}}],"info":{"adToks":[],"id":14,"parent":15,"nest":1,"file":"/tmp/tmp-3728861-XePXlG44LAp4-.R","index":2,"role":"if-other"}}},{"type":"RForLoop","variable":{"type":"RSymbol","location":[2,5,2,5],"content":"i","lexeme":"i","info":{"adToks":[],"id":16,"parent":31,"role":"for-var","index":0,"nest":1,"file":"/tmp/tmp-3728861-XePXlG44LAp4-.R"}},"vector":{"type":"RBinaryOp","location":[2,11,2,11],"lhs":{"location":[2,10,2,10],"lexeme":"1","info":{"fullRange":[2,10,2,10],"adToks":[],"id":17,"parent":19,"role":"bin-l","index":0,"nest":1,"file":"/tmp/tmp-3728861-XePXlG44LAp4-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"rhs":{"type":"RSymbol","location":[2,12,2,12],"content":"x","lexeme":"x","info":{"fullRange":[2,12,2,12],"adToks":[],"id":18,"parent":19,"role":"bin-r","index":1,"nest":1,"file":"/tmp/tmp-3728861-XePXlG44LAp4-.R"}},"operator":":","lexeme":":","info":{"fullRange":[2,10,2,12],"adToks":[],"id":19,"parent":31,"nest":1,"file":"/tmp/tmp-3728861-XePXlG44LAp4-.R","index":1,"role":"for-vec"}},"body":{"type":"RExpressionList","children":[{"type":"RFunctionCall","named":true,"location":[2,17,2,21],"lexeme":"print","functionName":{"type":"RSymbol","location":[2,17,2,21],"content":"print","lexeme":"print","info":{"fullRange":[2,17,2,24],"adToks":[],"id":22,"parent":25,"role":"call-name","index":0,"nest":1,"file":"/tmp/tmp-3728861-XePXlG44LAp4-.R"}},"arguments":[{"type":"RArgument","location":[2,23,2,23],"lexeme":"x","value":{"type":"RSymbol","location":[2,23,2,23],"content":"x","lexeme":"x","info":{"fullRange":[2,23,2,23],"adToks":[],"id":23,"parent":24,"role":"arg-v","index":0,"nest":1,"file":"/tmp/tmp-3728861-XePXlG44LAp4-.R"}},"info":{"fullRange":[2,23,2,23],"adToks":[],"id":24,"parent":25,"nest":1,"file":"/tmp/tmp-3728861-XePXlG44LAp4-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[2,17,2,24],"adToks":[],"id":25,"parent":30,"nest":1,"file":"/tmp/tmp-3728861-XePXlG44LAp4-.R","index":0,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[2,27,2,31],"lexeme":"print","functionName":{"type":"RSymbol","location":[2,27,2,31],"content":"print","lexeme":"print","info":{"fullRange":[2,27,2,34],"adToks":[],"id":26,"parent":29,"role":"call-name","index":0,"nest":1,"file":"/tmp/tmp-3728861-XePXlG44LAp4-.R"}},"arguments":[{"type":"RArgument","location":[2,33,2,33],"lexeme":"i","value":{"type":"RSymbol","location":[2,33,2,33],"content":"i","lexeme":"i","info":{"fullRange":[2,33,2,33],"adToks":[],"id":27,"parent":28,"role":"arg-v","index":0,"nest":1,"file":"/tmp/tmp-3728861-XePXlG44LAp4-.R"}},"info":{"fullRange":[2,33,2,33],"adToks":[],"id":28,"parent":29,"nest":1,"file":"/tmp/tmp-3728861-XePXlG44LAp4-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[2,27,2,34],"adToks":[],"id":29,"parent":30,"nest":1,"file":"/tmp/tmp-3728861-XePXlG44LAp4-.R","index":1,"role":"el-c"}}],"grouping":[{"type":"RSymbol","location":[2,15,2,15],"content":"{","lexeme":"{","info":{"fullRange":[2,15,2,36],"adToks":[],"id":20,"parent":30,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-3728861-XePXlG44LAp4-.R"}},{"type":"RSymbol","location":[2,36,2,36],"content":"}","lexeme":"}","info":{"fullRange":[2,15,2,36],"adToks":[],"id":21,"parent":30,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-3728861-XePXlG44LAp4-.R"}}],"info":{"adToks":[],"id":30,"parent":31,"nest":1,"file":"/tmp/tmp-3728861-XePXlG44LAp4-.R","index":2,"role":"for-b"}},"lexeme":"for","info":{"fullRange":[2,1,2,36],"adToks":[],"id":31,"parent":32,"nest":1,"file":"/tmp/tmp-3728861-XePXlG44LAp4-.R","index":1,"role":"el-c"},"location":[2,1,2,3]}],"info":{"adToks":[],"id":32,"nest":0,"file":"/tmp/tmp-3728861-XePXlG44LAp4-.R","role":"root","index":0}},"filePath":"/tmp/tmp-3728861-XePXlG44LAp4-.R"}],"info":{"id":33}},".meta":{}},"dataflow":{"unknownReferences":[],"in":[{"nodeId":15,"name":"if","type":2},{"nodeId":0,"name":"unknown","type":1024},{"nodeId":2,"name":">","type":2},{"nodeId":7,"name":"<-","cds":[{"id":15,"when":true}],"type":2},{"nodeId":8,"name":"{","cds":[{"id":15,"when":true}],"type":2},{"nodeId":13,"name":"<-","cds":[{"id":15,"when":false}],"type":2},{"nodeId":14,"name":"{","cds":[{"id":15,"when":false}],"type":2},{"nodeId":31,"name":"for","type":2},{"nodeId":19,"name":":","type":2},{"nodeId":25,"name":"print","type":2},{"nodeId":29,"name":"print","type":2}],"out":[{"nodeId":5,"name":"x","type":4,"definedAt":7,"cds":[{"id":15,"when":true}],"value":[6]},{"nodeId":11,"name":"x","type":4,"definedAt":13,"cds":[{"id":15,"when":false}],"value":[12]},{"nodeId":16,"name":"i","type":1}],"environment":{"level":0,"current":{"id":1769,"parent":"<BuiltInEnvironment>","memory":[["x",[{"nodeId":5,"name":"x","type":4,"definedAt":7,"cds":[{"id":15,"when":true}],"value":[6]},{"nodeId":11,"name":"x","type":4,"definedAt":13,"cds":[{"id":15,"when":false}],"value":[12]}]],["#sink:output",[{"nodeId":15,"name":"#sink:output","type":4,"definedAt":15,"cds":[]},{"nodeId":25,"name":"#sink:output","type":4,"definedAt":25,"cds":[]},{"nodeId":29,"name":"#sink:output","type":4,"definedAt":29,"cds":[]}]],["i",[{"nodeId":16,"name":"i","type":1,"definedAt":31,"value":[19],"iterated":true}]]],"globalEnv":true}},"graph":{"rootVertices":[0,1,2,6,5,7,8,12,11,13,14,15,16,17,18,19,23,25,27,29,30,31],"vertexInformation":[[0,{"tag":"use","id":0}],[1,{"tag":"value","id":1}],[2,{"tag":"fcall","id":2,"name":">","onlyBuiltin":true,"args":[{"nodeId":0,"type":32},{"nodeId":1,"type":32}],"origin":["builtin:d"]}],[6,{"tag":"value","id":6}],[5,{"tag":"vdef","id":5,"cds":[{"id":15,"when":true}],"source":[6]}],[7,{"tag":"fcall","id":7,"name":"<-","onlyBuiltin":true,"cds":[{"id":15,"when":true}],"args":[{"nodeId":5,"type":32},{"nodeId":6,"type":32}],"origin":["builtin:assign"]}],[8,{"tag":"fcall","id":8,"name":"{","onlyBuiltin":true,"cds":[{"id":15,"when":true}],"args":[{"nodeId":7,"type":32}],"origin":["builtin:el"]}],[12,{"tag":"value","id":12}],[11,{"tag":"vdef","id":11,"cds":[{"id":15,"when":false}],"source":[12]}],[13,{"tag":"fcall","id":13,"name":"<-","onlyBuiltin":true,"cds":[{"id":15,"when":false}],"args":[{"nodeId":11,"type":32},{"nodeId":12,"type":32}],"origin":["builtin:assign"]}],[14,{"tag":"fcall","id":14,"name":"{","onlyBuiltin":true,"cds":[{"id":15,"when":false}],"args":[{"nodeId":13,"type":32}],"origin":["builtin:el"]}],[15,{"tag":"fcall","id":15,"name":"if","onlyBuiltin":true,"args":[{"nodeId":2,"type":32},{"nodeId":8,"type":32},{"nodeId":14,"type":32}],"origin":["builtin:ite"]}],[16,{"tag":"vdef","id":16,"source":[19]}],[17,{"tag":"value","id":17}],[18,{"tag":"use","id":18}],[19,{"tag":"fcall","id":19,"name":":","onlyBuiltin":true,"args":[{"nodeId":17,"type":32},{"nodeId":18,"type":32}],"origin":["builtin:d"]}],[23,{"tag":"use","id":23,"cds":[{"id":31,"when":true}]}],[25,{"tag":"fcall","id":25,"name":"print","onlyBuiltin":true,"cds":[{"id":31,"when":true}],"args":[{"nodeId":23,"type":32}],"origin":["builtin:d"]}],[27,{"tag":"use","id":27,"cds":[{"id":31,"when":true}]}],[29,{"tag":"fcall","id":29,"name":"print","onlyBuiltin":true,"cds":[{"id":31,"when":true}],"args":[{"nodeId":27,"type":32}],"origin":["builtin:d"]}],[30,{"tag":"fcall","id":30,"name":"{","onlyBuiltin":true,"cds":[{"id":31,"when":true}],"args":[{"nodeId":25,"type":32},{"nodeId":29,"type":32}],"origin":["builtin:el"]}],[31,{"tag":"fcall","id":31,"name":"for","onlyBuiltin":true,"args":[{"nodeId":16,"type":32},{"nodeId":19,"type":32},{"nodeId":30,"type":32}],"origin":["builtin:fl"]}]],"edgeInformation":[[2,[[0,{"types":65}],[1,{"types":65}],[6,{"types":8192,"cd":{"id":15,"when":true}}],[12,{"types":8192,"cd":{"id":15,"when":false}}],["built-in:>",{"types":5}]]],[0,[[1,{"types":4096}]]],[1,[[2,{"types":4096}]]],[7,[[6,{"types":65}],[5,{"types":72}],["built-in:<-",{"types":5}],[8,{"types":4096}]]],[6,[[5,{"types":4096}]]],[5,[[7,{"types":4098}],[6,{"types":2}]]],[8,[[7,{"types":72}],["built-in:{",{"types":5}],[15,{"types":4096}]]],[15,[[8,{"types":72}],[14,{"types":72}],[2,{"types":65}],["built-in:if",{"types":5}],[17,{"types":4096}]]],[13,[[12,{"types":65}],[11,{"types":72}],["built-in:<-",{"types":5}],[14,{"types":4096}]]],[12,[[11,{"types":4096}]]],[11,[[13,{"types":4098}],[12,{"types":2}]]],[14,[[13,{"types":72}],["built-in:{",{"types":5}],[15,{"types":4096}]]],[19,[[17,{"types":65}],[18,{"types":65}],[16,{"types":4096}],["built-in::",{"types":5}]]],[18,[[5,{"types":1}],[11,{"types":1}],[19,{"types":4096}]]],[17,[[18,{"types":4096}]]],[25,[[23,{"types":73}],["built-in:print",{"types":5}],[27,{"types":4096}]]],[23,[[5,{"types":1}],[11,{"types":1}],[25,{"types":4096}]]],[29,[[27,{"types":73}],["built-in:print",{"types":5}],[30,{"types":4096}]]],[27,[[16,{"types":1}],[29,{"types":4096}]]],[30,[[25,{"types":64}],[29,{"types":72}],["built-in:{",{"types":5}],[16,{"types":4096}]]],[16,[[19,{"types":2}],[31,{"types":8194,"cd":{"id":31,"when":false}}],[23,{"types":8192,"cd":{"id":31,"when":true}}]]],[31,[[16,{"types":64}],[19,{"types":65}],[30,{"types":320}],["built-in:for",{"types":5}]]]],"_unknownSideEffects":[],"_ambientAccess":[[15,{"reads":["#options","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}],[25,{"reads":["#option:digits","#option:width","#option:max.print","#option:digits.secs","#option:useFancyQuotes","#option:scipen","#option:OutDec","#option:*","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}],[29,{"reads":["#options","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}]]},"entryPoint":15,"cfgEntry":0,"exitPoints":[{"type":0,"nodeId":31}],"hooks":[],".meta":{}}}}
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
{"type":"response-file-analysis","format":"compact","id":"1","cfg":"ᯡ࡙䂼ࢀܠ墠⹰ₛ⨢灓䤦栱䀭&℡ᤨ೨‶™堥樲Wؠ㰤䠧〬檧ᅎŢ尵礻ᬅᜲ╌⋈夥峴獊嗳䧊彬⢳ʰfጡ䊐Ōlဢ䲙獑җ㘱瞠傱▊祵ᄨ咸䕍ᖳ䮦嗵㢔ᤉ㛎άᜀג䀢㰠ተ噧0䨫րٔᓺ僪ö⅞ᐭ䬱怫熆㢀⃒*呋བ༲⻱拐挗笧䉬ᙇؠᗢϧ玑ᥙℋ⹌ṧܴ眱䋴  ","results":"ᯡࠣ䄬Ԁ朥ᢠ⹰ڀ■㚑䤦檲ⲐŒ≎ĸó⻀ᬵǸ吠拀ຨ㠠禥Ꮚᐰᨀ㢦瀠‣怫₱⧠ᝪ劭᫺⨡䲂ƴŔƄ¤ȄȠ峀˙憮牲凃㮓✾㸢䉧溔㤦⫋㗈L⨠ጳ౬怪ဣࠠ吡稠䄽ຠበเβ嫹籡㉮唦㴵᱀૦ᗨˈ඲â፼仂⃎晀吮㥳䰚呕睎⽟аⱊᔁ甥⏈兕ਦᬧ䲛敔Ⲱͳ敫玱畖Դ㎿Ⲏ㔊瀍吮❔ٕ垤柺㹃㻲䒦椾†犍倅㦩嬻䛈声←厯⩔ⵖ䏁᭸崹䰸㥍憅䱩玭፿ᯄ偬ₔଠH₶\"晠ȉᘠ᛬φᥒ⚱䂨<๽š䠠⽼䀩攨䳼≠ɵᐂᘾ䍀ĉ抰+癰䂒絎Ӑ⁨⠲捣榈.性᥀ᅅ⥵₡ڠỪ߇҈ὁ٠䀰ల懴䂶3昡㩠䥴ΈÌ瀠ᣳ櫔䧸Ḵج涾毗瀕䤂汬㛠悈ැ歑倾兜᳆ヤᐮѕ揾忀ἵ౦琧楑䁤䘦漬⥙斑ة品⫃ӄ烩䶍᧰縔䀨授慻眇㮻恼ᩊ帽杌૲㹅㚘㠦噦炩⍪Ί穰ᬦƧੀ፫嫁㥵ࡑࢱ娠殁眪嗁⑤ථ͡᮹動䆶́Ꮁ冱㎵剕䐯ɠ翁因䦿熭㒣ኅ梋ង岯᠄䊨匵ዔ喴૒哔‴ȼ庻ㄌ竂爌ᕝ=㯞瑠‥ɝک獜឵燝䚽璃絃皜澧猜㿕ࠝ旁剬儥়ǘ౔㈴ԃめ瑠劂్㿔㓠Ǔტⲻᔅ峏ဵ䋈傴劬垵૙७㗎⇐厼Ͳ嚺疳呕⹲ʲ毃ዡ尫䮒檂֙瘨偋煁⤬ө㉲ʪᚵ凕纴Ä皹ְ㯗ϼǞ⺢岉疕柅盝㞲睱䉵劜⿛珠ተາ㹣۔䢜࿳⁻੒䙶୓㢅䡂㚑࿓橼௲੿⬀ᠬ䜬摵׵⎻ௌපʌⶵ凂ௗ㗠彁擰εऽ⧚漼厬玽㑷㏠ݜ敽殯份㭫࠭߉⼂ᖏ໊ɣ淘⮣ⴳ䵯㖋ࡖ䞊⦂ǉ㍲䢢偨ƣ卢༊㎊ဋ梀浒㡥俣噱௓⒚⣂枈Ϻ瑡梥୓ోⲛം㾊Л籽燆䌨䪋抔ਝ慔ᩬ烨ࡦ⩧乧ڦ䠪嚮乣㶁仧ᢎὒ硵䱃㙩࢒嚳䭬憄瞒䖫榧‿俄勨Ȫ怨ⷷ笄⳸囌⾫䑂⹪䦺⽃ᦛ䧪ᅨ۸ձ⭁㼗潊⳵⮇â攆℗ᦋ㳲ΧЧ⺷棪ࡒ梃ᇧ墒崻Ԛ岻▄嫳䂂䭀瀢橺ᚷ獊廃⬲㈒᨝ᵬ娋䓊㫧樂峮⍡᭶ᎉ੎獢㊭拡㦁⓬㝄咺㹒怰毦⫸橆ᬒ哏䴝㩡౉ή᫖噭窱啕㿉ṀᒤŠ涠ޒ穖ჵ㻖崜ᬂ両ℎ⋗ۑ尽ᕵ囵䆹ࠗ䦦䈠ᦩ⭶׷ᨵ囔᭣繟䜬A䴣䐤嵙勊ශ塄柠࠵ǭ欣Ὠ䧕儣秌ீ∲㭙ዔ&瘰㬤岪ˈ嚢壨ⴣ́傊ᇑĹ匌漁䎀倦⒳ᐣ㼠⩐݂䌤疁䄳᪳䎁ᠲ憲噂ഹՀ㉆䔭⟄㭣璘஠†Ĝጽ̐─㤵到净╍抱ᤳၦ䢡㩓斓ᴠ࿈[⩢䂃↠䓀ㄎ䤌搸₱子࿎ƈ䚭぀䆪䠹憱ࣁ⪯䅒墓ᙆ䂒㽖ᨻڠ戬᳀௃⺼奌ަ൚⑀焅жд㨡㓄挲濦໲牀Չ㒨恝⑔䐬⃊ⷉ勮匐ݥॄ珚ȥ⪏玠怆ȭᦀ噙厔╲䊀㰈嫴ᤃઞ匲⅃ᦃ噞˜䇥㴬■ᱫ偂䪲缹兼ǥᔢ䁸ૂ䉼dӥѓ䣙啬䧉ᾳ㻵棜㽅性ख㲃䀠Җ䤒柩ᯡ兿Ჭ䎴ଅӻ岺η㠨ᙒL㥦泦䴫䈹⦁ⰴᅥ墥ᩈࢬ⦠ࡻ拫湤᪪剀9壍僉⑊䂈⢰栬䥌ᦀሲ悍ɣᓃとߖ收⬶戠Ⲱঁ䖽綴㋳㹿晐簕@⫌㡶戨堅ឨ䢍ԡ䠿ᚻ⣉ጀ段㒴䍘楋榅㰴ᕲᭊ櫏檅唠஀ʄ!㳖哊⫇壸⋓ൄ竊୊積⫙䝵楸ʉ滂嶩⭑䥠㉲拷壛ₔ䧥䂔寢ဧ梐ᣧ祥ᄪ焁ଐཌ煰׵梉䃝΍ᾦ䆜᠂䧍竖፵䭼ⶒ循ᶱ⩕㯴畨Ȋ䘠᫷≕祸┹┊′寲吢᭱ზ守卷Ⲿ㙅ီ嗍敢䈛㳸浃ჺ䔊仭⪕ⴿ疎嵨Ộᵕ㯓㖙㟎夊滀濖ჾ◝忈〢↨ᖶ୤䁚⃌劆Ⳅ㠡ျ啩᳅ř㊑䍄ㄲὉ䀡⭭┸⣔Ὶ⃋ᰞ㉵崾㓪幈ክ⇅᡻䕅墪㚹ଋ✷⮘ᖂ尰檮浍䉲員婫柜ᯉ㚷榋䪎㍍㌖⫺乵䩾瀚⧑箥㐮㎏敡恍䆰⡃ɸ嗽庋櫜ϝ┇ᮞ堄缻ᛁᣍ୷᷶幸盅㫭㧷彶睮埋溯䡝ᝰ෧屧⟔䛣㝐⍹⯺С䛷溠泈䵌㠧⧅篳⎭䖗༆纎᭤摕硓Ꮛ屆嗟䜋㚐ᮖ侩焊䦿ᬍ㽗ᐊ制◬ᝄ窩ཾ⣎柊椥᡽Ԃ䯚㻇㴻梗ⱬ猒⳰憹䕓栬㕵㵗兀矁箫ᨖ徚亞砍绁瀣⁔獀㞁▂浰㶯㫵僨㖑䁐㔠ᵑͼㅊ㲃某珖ᄔᖁ缺⊴⸫瑺䏘㢙碒᠋⚥೬ʦ大ሊᩣ㣰敔㋪泓㒝ᆮ㶯៹䝿痘õ䡕ᰎ㜧⢗杴挔䓠瞉厏؏ᤛ⣕箝凋઀ᨍ⣏瓾ⷅ濹ᝆ浳䏽݅㯖斘朮瓬㙴㙹沉妤橭௰玌㴆Ε松瘆磡㖙箎淳⨍傖孕坈䆋ܧ㝶ይᴣ悾䘏嫍㚑Ꮝ徳㦙㮐⚔㌂畉䣝䧄㳽ᢐ⮟㔯㌅๨羏侅⽾渌⚛沓ۖ絧島㚧穃෎夐เ࣍⨿⢻泽ϲ埧ᆞ㞰皏熒溁囿ⷬ廥瞔枅婶ⓕ⹬檷༅໘甽䥺᳛0捼峧䧈仭捕䧮㑳䳾䨀㿇祚Ꮑ㑚ᴅڝ絟紘嶅嬴䐉㯳▙収䡶昗឵澌໥ᚃ撈始ᮭ子⠍㤇ྙ睆祝▅ẙ冋⠎㤧祝睘㰃ⴛΌ灾Ȟ㲯䚝䗌羫ᴛ῎䱏䔵ᛥ氾㋲皏拟㫪箧㙃单籶⟍ร硭⬆嵒嵺㻊⒋綜啍㲏瞋幩樎刏Ⲏ⠟ᄠˆ෈涮╸៓瞬൳愎⡲㮲淰拖䗗䆦氰ᗮ惕⏟尻愢℔㯉泣擪ௗ凕沃枖㤐㶿絘掎槗㷜紉桾昑῟涓洎ő偬ⳋ⸮敐ᾦ丒旆碔炀⁏溡㉒㟙䷃⮮磳妩ɟ时⟗ၻ䱳昜檓柑含櫡㧴ׄ紂潡嘑ຳ͞棞㺐⮬粔ᇞ䧵஠⢫柞匫ῒᲯ毚帮塲尤Ṷ氐殭ⳕ澞嶒㖫紭櫶砖Ꮤ䋠斎琳尧毁愑䂜ൽ檪爔拇崐森攩涪屐ᒖ氪凃ᑃ恡ᯖ狎⥄ 玑㦥ছ樱䠩ₙ㖙槁ဪᡤⷪᭆ䪩澤屁拆㗷េ緘ᕾ樖䖬崣⠎本㞪䣑拾ㄯ㞿䈳摱Ⴌ偨ᔫ❞⒩っ⌲ᦪഫ傕∥揁戗䱣ᶯ櫑⿒ⳅ懱姴㒑㸗愁皭䎽䉯湆䒓㑡䳰῱濑徻䌏揎䠓毞䰭撎㿷撘揚渞䳓疹ɠͨ 㳇斢ቱ⦯₺㴽没⚖䒊沴ᜱ惀⑲ጨ沱笒ࡶπᎡ䲯恵沒ᬾ䊕ၠ⎄Ṯ缓ᒕɊ៺ᖩ窭⎆᧺ؔ៑挗橾溭屼岘ᗁ㎫屪⋑ᚆᏦಕ䷤ᇾ厔痁⍩汱ਫ㷔挴ḱ♭⢌⎋ⳑ涫剺掊ᕩ窪沅搗⽩㶮䎡拲撑瀷ち抎᭾嬯珙可柱璑䖳掊欑៷㲆畞ᰁᾯ੥崈ⶒ殓䡥ወ᳁塪⩺౐挱䖭囜⍖渹昪዆ጣ捀੗َᏮ杦ɪၾ⎩ᕁ३䡲㵪္䙬沆㵵Ⴖ㘓≬㋕ᙞ፭濄屠۩歩塧⎫១㬔忊⎤ᡉ儮ઈ扝᷾㉯}峉摞媖劅㋫ዮ⪭Ὶ刹ẩ䋪⾳㌕ᩚͭᲁ扌፹⬯㉥医Ꮙ䧯嚃䎍ᖞ筭㢃匿⨁栒纯䋿揹䀗粃ᄡᩩဠ>吲庮ᬨ❪㹣眄݀杦Ⅎ炳䍨昞⃓ㆺ洞♆㥓戏䓈稰⦭䐹䲢䙇䩲纱Ĝ擮⒒㾍岦ڶ㹳㎶愊杔㧓ᚸキ擺㼂皹䂡➃嗜礁ი᜜❓ࡾ┄ᛪ⢒申枍⟈㻕㒹䌕䜮⋒玱䌍ԫ徃䮴㓵朵ׂ绌⭢៸㢫䤄烒់嫍䞿⭗䖘㴒弲㞘窚㐭ᜃ瓗敁ₒ斸䳠ᓛ丢漍ೄܦ㟽⑰㴒ᖡ⍂⦹༮⯆㞴抻泼敢⣪⨹⣺Ⓐ➫ⱺᾞᚺ㛒ቶ卉ᖎ㫝㉷岻ᗖゃ三泖簃䲃婹ᓩ䓪ん厾Ⳗᚮ⦣掻狡ᚅ⽣䲿䪥撒ン尅Ⳇ䞅䞳Ჹ梵磵◓ȱ⭫椾㷢亴缯䞘⍫䥽漻斠༓妾∠ʱۙ秎䖜䞷勋旿䭌瀇͒旱仒彇捞旁珤檅⃐䧐ⴏ㰴♒ॳ⻢娵⟦◛଒䋄ᙊ檘⤀䍷ⓛ䥱⸈䱷祈ㄩ⻂棅㓝攬「塤晓人仪缴㣑ढⵊ䛥໎㬜畚奴䓂喷⫊姆婓㤷૔䉔䣙㕎ੲ孴何▇䶟㟦棅ᕿ眔栧盃称䪠券䳄ᨐྺ䀵Ⳉ䚯⥺䑧䃏Ļ⺒䰴㍇㖔⨏㰇絓禟Ⱚ燵⹀嗟⮸塔奆妕䥦䎅ᇋ凛䢚婔ق䕢䱪䴶㧀䷼桒矵敔ග⠫∤啛㦞⣴棖痜ൽದ䦥㟼戂漲䄴⋖⵲溪䋖ṕ問૦珅哗ය⥄惵竀㔹儠ჴ椴㗏ᄻᡇে䵬⭆堇⁒䶓⣒浖ᛞ䷮歨乄᳂׌溯㭖峝疄಺楕仇Գ伂燕Ô浖滚緵㡆ⵒ⮶潅捃ຑ⤰乙㭉ᕷ䵄纖秃ᕂ歎翵痝㘦梦挤痏嶆楚挦ⷌ戉ノ籖ⓚ⸒痎揗旁嶧䣦寔哃浘棜幕嗗啤渔挶೜ᅓ⪀粕䝑ᶥ渢卶ᯁᥬ潮䭕᳋ᷗㄆ宵珓疙䰆䧖䟄啳䨎樷䯒啇ಶ崔⯾渕⫎缧睖ᕪ榚䣄竍綉⡎䐨壟业୰绖㣞㧟泞䀭も淢⽼梴柙㦕淊嘮䢑唯౲減㗽洽ⶔ坷嵟ෝ⽂ရ㯼勡䓉㕩‶刬惑⍫Ⱶ勹≄㘩㩾˝ហṺٸ㊌⠁壩噹㳁ሻઢ嚢甓ᘍ⋫ࡵᄆᔹ㣪္␓匂ᨢᱼá䇹q癥䀧ᙑ凪俶猇ᓙ໋沞牶䒙ᐠ瑅牲匮䰇䅓嵱溺沗͌緙⣞懵ₔ֗歺掷㉅昐ᤎ簖㳐痆欂烔炔㷤ḡ塷柋䧚䢡攭䣜᫯⦎䫕廇洨ⱡ垖߰嗾⾂䘭ǈ㵸⤾䃕䟎瘘᩼愬懞㪐楁北⯁㶗⣁粶泚䏯ශ䜗梃窬᳜猯⽟㸚ⱞ塤慐፟䭒墇俅ॱ䳞确᧝ᅱᣮ搗⃙絙歉延⏈絭᭡倖⇂珥ⶦ倮䋇冝᧩伆窒̬槞六⣎Ѝ氺径㿛嶉ẉ糶ߜ淣渂穭⺂㴤᫖甖愯ᤄ看ẚ燏Ῡ烬嫍㶃ᢟ✖㫝╬᷾瘆墀য়矜僺䏘ĳ⡩䇵ᚂ䵡ᵹ偖˴Ꮐ滹世囌眛ᦩ皕抗玞Ὑ硏᪅ፀ瀅娬㊁ந瀉湮څ䮪洙䣥密㐑ᣉ羯ႚ吇ⷉ䄖゘෸ᩩ䑎啄嵩㞉䱏ൎ琐寖䶔ڕୣᣠ䣯ᓛଳ᪝ᓬ矕紡ෲ䒖㗒䦡乹泷榒䴫⫹篮ᗍ䯘૨媅㦇琅᥆敬疀⮘ᬥ䁴䖎ଲ欵硷䶕ㅲ堭礶斕巊溕位⦉͟Ⱕ䊍䝄ఀộ烎源淉᪦䝯ⷑᯖ槚堭ׁ啶孷ٌ梃懸淥埗㦂湤巜䥎纄 ཅ碔࿋甾宻៎俇歔棹敕ᛅ㶖ⲩ筌ΐ䭧ḍ槯嶅չ⦭囏䮞᮵帪普Ẍ䍺彭䪗孒䖒姭準ᖒᯪ屍璏஗ᗅ嶉岎傒嬭Ṑ瑍⟘歽ᥘ笄⢖疲峕瓌巓஽姥䌭熚㌤妕峮禑㐄桻ᵎ䍁䮨અ焇䄕ᵇ㟞䢎㛖ᐁ嫽䋮➟緿涭捬⮑⨕峎瀽ᮍᮀ㣭慯拘叏⳽橴ᾈ絯姙䴼䮓⮱⡝栍礊寅Ⲿ斛羘ᕠ㵥䠼庄ϫ椢獷椡榸漹䯆⚖ݮ寝濗箟喣堮䡆䞇掎嵃伏್ߴ桮納槃প㶅䬏Β֌棽焾㤌珨㱝檦֛⯜㣚䀾奙᯹ᯊ䗏攞嶖㦵欽㺛太寭勏㤛ⷴ㰓恖ח።㬞偏㴍叒睊嶌䶍㦡㴡檍啂筫姕檽涝✮峳矕㍋樀㞹䔍䴂ᆑ涽喾ⶵঁẃ榹Ν㔧᫺䰗㔂ᰎ㭃漎⺒䠞⸳徿ྀ堇ࢵ岽㊉浫妃玕⌞Ⱀ㶫圽㗅Љ㦝牼❈淊婎绿⮜❋乁璾䌌箱⥋硼℃對ⳋ寅愗ᮝ寑Ď筑禃⬻⾯玊᭔嵣䫯儗歸㽈丿㬁柝㽽湧ຖ坄㲋栖篏㯿嵎礼㌏᠘ⲍ兼ᇩ䞷媎䞅夛獑㨻眏ᣐ瞂棒導匃筛㬝儵㌜㫰淫羿猌殓㻧旽冚氍崹吿涉睺㥙忦ᄗ矪怛摦僸Ꭼ廓劖洚綡墧瑮䎅杤箧翭஖䈃㥧棽ྊ畅熻可̑䜼綍粅㎄匼㿂屽㜌俘ᶝ䂾䆊䞾㰓悽←殟嬲畵犖❈幗砽䬝㴵㴖眔欗㖟ෳ翔㣰ᵁ欑䕌缊潃㽓恞ⴝ㐍㳹松爖緛ᵽ䄿ᴚ༶磶榼ሕྃ㿽畞ህ篳㶇珯威㜪㮷暎⌆篅ᶧ宼䨀௯峍廾㌌忥緇礕ピ睤᷃洖氀澚庌䧟凞瞔Მ揌䐋䷎弽嫟࿚㯐ਧ崎吁㯩橻硝㐑枹汙庞崒澻㡯䵭୔❞㱫盆Ⱃྒྷ㨗椝広ᾆ羃爜ఞဍ縓竍᧯ᖺ秗滎』⟕ၙ㫢溯⟝璒ᗡ罳浙玍奮垉ㆊ㳗㛡簇栍㺽ሒݺὗ⇜㜺乞吙ᬂ㺺绩碤浏㿌ᨑ痱⽢᳣ㅷ嗞䌛⏉ᮭጃ礪攏ฝ㬑ժ彣㶪燧䞞㲛⾍䷓㻁碿汗ʥ宗៳彚䱲獴䵎儤䔌䞡囹㩓樠獜ි篡䝮Ν热忾Х㮃ί㚏穏惷㌜挑㗽㽖峝憷唢㈤ᘁ斲幧筰ᡀ宝欒积罟痕焳圞ᔦ‱ᾸṜ݋⬟ᶣ瀖⿧䞋粒匏姡䜧Ḁ瞯皎硩戏झ倮篫悭ϙ痕儡ᴧ့傘㺈ޕ䇣㮀妡咳剹൦␱䷄ᄸਵ儡䘲ᰔ䵌㡨㉑.⍝ದ抹ՠ懹瑪冫儊ᢸ䗃ອ⭆㒰śࢬㅑ宄嶳癥㑁摝䆈䞃ᷩ๑岪ェ䡲➑娄⿘䁄忂♦ѹ溅જ昭ၛ䃬糳叹䶖ᬥॎ寑Ổޤრ榝༗假ᖗɀஇ允栚ᰇ悞㺟ᩄ搰猢ℯࡘ嶊泟燪噡絫搻ⷂ䅲㰋斗ᄴ㞗埳⃾㶇盋䔡憛搏䂊繱૕槐䝽䳒痻ड़Ḗ৯䨚嬧ฺ埊懡߁⌏◢㔓㡕䂳洱と◖漤悀⟔⺘䓰ሟᕬ⸪ᕤ❰䌠ਏ嗡ࢥ䮊瞠ᅦ嫤Ᏻݜ咫擲㽵症獳䡞滈㈶箾丿㦲挿ᤌبቆᵺⲳ烸㢡丘洁の戄ݸᥠ狜ಯ塔炮粼ࣘ⊎剥✎⑨ᅨ墐፿㐣⊨㟥㝆綾੣䚌㞥⸰ۇ懽碲ᵀ睃濐࿷笸䏮盔㙮㭦ᆀ璄ᄯ㩪ᾫ௼㩳䉏Â簰摤≾摤㔵墚㹚䕸႐练㢭䙑䣣̩ࢰℎᙧ倄વ刌ް无淽䮗揵㝻津牔⦱ᕸ䬶喧愺寴椰囝ⲫ穇ㅾ∹琤㉮嘤⼈羭况䟈ᴍ⒂㐖䙙睡岔哨␎ᇸᔼ㎪懴壁湏㱅⦪䯳⤓ˏ傘圮ᄓ㐄玮ᅧ؆᣸䆃漪቎佮⏛ঀ㯆੧䖍⿝慛ӟ桯⇂ĭ㱁ᜫ搛刟劾䤧⼺ⱡ䌝祤៨篝䆨噜筊扁๨㳎咤㔋傟䈚ۚႨ櫃廑ᡅࣔ糱೐⾞䢚฽嫉爏䛎ᘘ燼䰨穗՛扣൰⨡烤椲粝መⓜ႕㯂ᚮ翢㺛㲙ਔ㟞ᤦ㬷႟㈜䖡ស㉌侭已㢩⋗労℩秥ň㎲煘ҹ擸嫢檫Ⳮᣴ⏐睤㞁䱦༰㿟⹐砨ၤ刬㼬幈ӎ戠䠴㼑ᓹ渽⑺䧔◍潤刳┑㙈眪㳸倔㳱彧㕇碂牀┦ᱟ⃂⎭وⓈጀಣ䩑ㅄ挻ᱰ引㧹ᝠ柌⡩仭ԅቐ䵲⬩㶦㒷殱༞ёῄ憃䑪忨䓱ⷠ仛利㷥⾋炋燖⒫漷ࢣᱪ◫棐䉭਌㊒…㸄ᾸƑٲᥤ䁲呖䅀ὸዊ瞢⸑吤㼄粱仒Ⓨᖴ䫂ĕⅈ䃍揳ೢ㍑汄⠻侩爁▾᳈椲弩ᅙ䔋䏫࠲㛱仄ં⪌ڔⓍោ和䱫㥍墿掼䫇䎩⹧岵㱠ㇱֽ搄焃焭⡌᣺硃༊⭡桙悾䡢਑䔨ᢸ抜卯⩆㒵፡獲㝱泥ᚷ䉩榹☝涴摍㝩幛㔒ሪ䢖岑柦Ḿ㞻縨晞樘竳䃖嵑唟捻ဂ墱恆確ɫ椴⚘ᦄ䔃彪䉚㢡㱻猟ቩ篨䛄墅ᜐ䜣᳷㫢䩯͑ᓨ㎲䣲㾞㓅⠶粞ᦜ失Ḉ殳啭幞猬㌷勦㫑䏅椳㊜ᥱ❒ᚐ旳ⱨ癈攟糱獔⡪⟄媴傘Œ㯝῔穌䅯੐ὰ劇ࢌあ㵋㖲忌⦤֣ᦧढᦫ⭃ࢣ揥䪧妉枇▱珚槨柫ប婒䫭浌㢱戽ৌ㞡岄㊶皙椪昋ᓑ॓䖭歂䴎ᐞໆ㯩囆粶窝᥂䘛擬䡲䠯ी㒮㊧ム㮹尥ƽੴ瘾敂ἴ僒尕䯸唟㊳៣䤑䐛ζ暉槂祃ᣠ湲䓩祌擀峧伤㯙婥欿恷᫁旚ᡬ図ắ㙂ℝⰼ佇䲙⛄䀸Თ⛏⟕ᖯි崓孇佪狲໎㼩䑄⪶๬⦳◥ᵔ矓宮汏洕ሣ䧢❑䈆璼平⼄收Ḑ癳祭䝒罹爮䨐⤉䶄䎺亊礷⟏ᖔ䇓䷗ཌྷ㳠Ꮀ⯾ⅡІć⚝织曠዇ཱི娫絚粳匦䰟݁⸻爷憱⇭ᄨ滲㗀攩㑊桪䋄㇈⠐㪦璍ㅀɭֈ䈩બࡀԳ䠥䢨⍑ք䚱璇憁䚻ዚѐ䖬〈,ム䧊ᚑ媁厰ᲇᡳ摾䊘斠沜牯ṟḢ˻亞⏼ᾅ暾纔᧸䐯ᜬ䰪矫ῠʭ剰⾡ⲩᤄ㰱㉹㥶┃᠀哓お啊Ფక䳾⠥㳅斺㙷䧯┷ᒜ䐂筨㍔圪狇ಖ㖹嵆澻暓㦤㈸劸箒⿭䵉ᔙ割䰮㜩ǘ汲䥮㦠ᚍᔂ榲㡌ॆ጗珌俌⢙䀇沲⦚ػ攅ᕀ窓㧯ㅊ䴀͐⠴㉅獅⩾熃ᨇ擄ᑢ彳罩坆⢨簦愠ṱᴶᔶ癢䧀昫ᖲ䑒咱剂挞珔䦔㛥者ூॱ夵礍ᬂ搃問埱ᳲ厮䩉⅑倛t牲՗♧᪬䝪⹭Ӏ崐䩍䮊⩅ᨅર劼◂╷ᘴ珓䥎峀፶牒⹑⠞႙噵ٶㆶᖌ垬䋫⏨牅ಳበ⹙⎡⩆㺳⊇䖅▋Ꮢ捫畩ㅓᴛ䭩䥥㻥嚵笽楠燝ᙴ冪帪䪐Ⴧ瓞㴇煠㛙Ċ᜷ᦒ煪䘱ႂ犂ᮬ擄拷玝䭙㞞㲵㾻ځ☕ᙂ孌漒擬㥈峉猪玑㰥孋乵Ž◟攘傒墢ⵏ泛㳻㱜䧍侩媇ᖲ௜㨅本匤棫紗俽ⶀ⪻䴥㈙侇ᙸᖖ╂朄噌磋䞮壊⬜⭲Ⱁ㓅䜷婼煠⻆唻溊䞪亪㱁૟⪕䱅⍙敩㎴।禕☯槳あ懏䷾梫⬹⺆ⅅ孴墉᥶⅒ଢ⃼庪歨㽝㤐⥅煹㡹桶䖹纂槾噪姊沋燌᥅猍⫩ས㐥撊喲ᖄԺ撊哜囋竈]䣣⨬䭡∅垵⥼㕤◔垜忺坳ᛌთ瓑䩨⨥〹ܧ嶴畱䕾曚嫒棕歍䋓㌔叜⮍⪕ੵ䥿ᕧ斌ܖ妬䒊༪䛙Ძ殪⺌⧅抄䥽些㗳嚲嗲獳槊๑㫐ઞⷖ㝕䰇ࡸհ禄៾ⱔ䲳得ᛇ䫪殬ࢥ䀒匴牾ㆉ畺➾年簊埋櫓竩牠氍⨕沄彵煾ീ咞尚獫ࡌӌ匀橺ㆽ➩㧴榰嶆㔿⛃⬲權䳎䉟咻珗⹔ㆅ⠄ཹզฎ喁僔廂ዉ楄㫫檱Ⳇ㣩牷ࣹ䶆ᗼ㓴厪旫㻏㻍Რ欈栩㬕䞶共ຌ疠㕓憺䐋恑⫌粨ᰂ⠥⧹ᡕ奾䂆Əᆒ嵊潊惏狍܄⒥⭑ₕဆ箵䑹疲敱儊活ҍ凍ૻ䉮ⰹ㲭嫧ᴳඎ䶐ᕑ嘚䌺䇏槁抬௉。㴵◵䣼ቿ攮摙墲䌜䊏䥍㣴᫤潣⿭䱔˱奮ශ㘂徦抺秪ᇁ⪲ᬿ⻭㉕ӗ⍲乻㖚㕜帘憻⚊盁咿櫳⣓㠭㕗極ᾥ稖㕿ᴦ剫于䳞岱匰欺ㄹ৅⭰䔭㖧嗶岚䱋劉䍙嫙᯵傉㿵⇕㋷ᕮ禗噊字ⱺ㚊㵫✈ઔ滃ろፗ礂╶稍㒻᫦禺䂮䷊曓⯚樹⻭羶ᛸ獲★㠈劦䃒ᢗ淓崍⋄欵⧕⬴孿፫ⵒ坂岆䪺ᶉ䷔狙玊Ȿ㴍凶绱ᵻ⵱㚭徼嬻׫廏匉獠湽㠅幕獲⭡㖤夶廣㤰ᕃ摇䌢䉘⦱ᣁ愸㩪扏՝ሔ䫢昩ԩ瑑0⒘ⴛ徥̱ѱ冨䗫ძ幂疨侷瑚⊢ì㘸⫦冤沎ᢒ䕳ݔᝩપᩈⱋ⋒歖椾㮍⫔嵾ᎍⶲ㟵嶦䓒ګׇ㪢ᮅ⧝㜍ᮥⶲ㺁ᴰ៯ᢶ罻䦍磊盔寎気⃵߄ÿ幭ᖼ㛭噈糺ᄊ䇊໒孂䡳⇽碗ȁ᎝㔾噖卆槻孊揜᳚勏⺫そ尷Ϻ喚夫斷弖䩻ᦋ峐᫖䭻浭け瞶⳷䭳ᴥ㘥Ḯ煻ᄍᗎ檵婫ⶹⷭ凇㥾᪇䶛垢嵶澺滌ៅ໯⫱澥㱝橔緷筸痦搧呈痒瘎䃸仆篢椛⼽㮛㻼䶊׬㘞ᤔ填曭矆ᜈ䬂汋㖽䡔㝴孶㵡࢙圮抲ऎ㯙㻣娻⨫㕉℄絺涙㵗睳尖缚繨畈缇婈淥⬅㐔寵ཻ㵦㝉定劻羌⟗ᜇ笃䴧➭∖窳㖋ᕼ產⇪唚ᮉ俋㛙窖浒䁵䀭ུʩ痧㗢宦獺對㗐泽笮⨍⿝剗࡙厒Ϻ㙠㳾撛ᾌ忝ᚮ穐ḗ⅝Ẵࡓ⾃涀㛹张孚␈珁ތ竀ᦎ㺝潖៱ಡ㷠ഷ娡繫忨䂓຾ߑ淠羣ᶚј℟㵂థ办剻ሻ෈䫤毟⻟㳅Ⱝ灔僩嗠瞦匁䬋␾嫅䬉∠犹ⓕ楆㥽ᾏ縚๐㕭ᆧ䴂䋔懵箫楛㴽㏔㻇僳න㕷嫆灦樨࿈亷宧ⵇ₍琯⑑❿ϟ㘺奖恛߬病Ⳓ䙹漨綕爭琳ݥ㕩๛倡䵺䀻よ直㩫槨甝澖硞䅭淖秠㉼涛」㢂冲㬒ᤐ绣㙦檳䞖ϗ㗸㨄寫ညψ⇎寈䩨㸝ה㏺ᾁ㗱༶幤㰻焽傑ᇔ䬙⻍㎑嫵ᇻ屨㴭㒛宸眧憎濒㫻䰑楈殭㥋ㅶᄋ洲ව㕁䘚甼盃ㆦ办橕㶭窖婒މ掀璈㈞睦í梆憦ئ`◽ᘕ己惨ⶾ瘜㕑涧ᔊᒘਃ䟌歰椣廖彵瞑切盾圩澃㈈O㈄✉檟╣㩶ၐ敶ጷຟ妾夛ᐼ獕朌̾᧯₳㴔㠌ᤊଌඬ㶱䜚濏抚ƥږ᮸椅✯ё䔜⵩晱奩孆㔽䊋㇠➢⧴恃᳕ɟ┚፸喼㧱獊ォ璏ਟ䝊汴瓡嘬啚᣺縃ಊ㫩䕻咼瓗⦠ІṞㆃ⟖丂处搆䳢㇩嗆㒺ʛ㇛⠇ⵤ悽▭䉚ᔚ㸂䵼㧮䷦ᾓⷁ܅䌈ῗⅳ耕ड़哬㋊並㻉圧⠺劂庽简ῴ灳糖䉒ཻ䎻睢㨁䊋䴅繉৺⛻ᰄ柝⎬ൖ҃ፂ伥ᙉ乆ͭ璙ܞ䚝ὢ␃竭㉙想ⷭ伩嵑均㤍廊᧏䮼ᩔ瑣普䵓峳㈌份姩耊ᆾ᭗䧆䛐ⵕ䓃畕䅒瓾㏣發㷁亼劼ൢ䋞㮘㟉ࡽ娴䨺᝽炪痴᥎䃨汋ࣞ⎆䢿ၷ⮹▕晢垇⇂ᒋ弥戡䡺䣘滝㮂⎱ヽԷ෴冄愮ᮻ唃ⳣ⹗䱃捻㩋ᦶ⫓▶ٔ彿厕䰦㧙祇㼼庖༒䬪᭬椓纴忻೧朑俘㿹䉆帺ຄ䲱曳ᲈ篝䎬婜侐厓㒬嗱摧㢹翞⧟窸姌疫䗺㉞ヷ唳ඩ㋹盇榸䦚ᳰ歿᥯ㇱ珬偖箘䰄瓆㸹䄇住溌朜ؽ᪼憳暗䃹糹Њⱬ屹偅ᐍ䪜姇䚳ଓ㘃昭ٗ化縦⽓◙䕇屻璀击♌孌㇣们₻猑緂⸖㏚瘇㜕庆▻⛧᪜楝ၬ泒ቷ猥䴞㝷⚷礼䖀戈嚜湐碳ಮ䥖哲⭼ⱙ㪅漷ᘏ熃妣筫串扎࡮⩖夃䭴疝廾泦㲼参嘅٦妬暓ᕍ⵶匛匲☞㻪崶ᅹ͔⛇㮂塛⒃ီዙ拯秶ක㘹籇涺斅㗵ޒ媄擳筍⅘⫥叩伊庵䍧爈禐ᆮ᫊干畝啍嵐ᎉի仯巅懷䱿㖖娝ᛚ墌柋䯍⩔櫵浐೭㞖婆ℽẙㆩ坶ᡡ嶃❍㻞㋯歎ⳳ倮理ⴖ妈ෛ峳淊憓ᰇ䟾∼⍔ྥ㗅䬇喺⪎ᗎ狞ᾗ㰣ಔ凕哠殃亮ぅ捛ھ㪙竛៤᫚縋⓬潜猍欸淩㚌倻੼·᦮䠜墨残䗮㵟欓捱⼍圑扚媬粞庾珮岋㥋㻎睓㬛䯎Ⲧ咻㚆捽妅疹㜥庺璓寬罺ᴃ琒ⷋ㶢䯖歾΃㗰㟦Ⲇ枋䤛湚曯ᥢ渻㋵燖ㅹㆄ瘟⛮導㫻廍廗㜋㏶䳆妭劷᫸宔Ở孕ᬖ浓ዎ籚䮄⵫⶙㶵䓖᪌࿛ⷭ囡嫽㽻ᴍ⇜畬ᮉಸ㪕妦囹粙෉嘭忳㴻冏۟Ĉ歁淛㆒摇㋼⚑涣ᮩ⮺箳߮ᛐ໴渊湚㶭擖␾㞜ᷭ檼檮疍᥮瑷㝣஽瀎咕䪗殿㆐昕窻ᷖ瑓崎绘引㴯⴩㵝嫊䏏掞箒盪峎熭众䫑弓⍡沋㬍䵶Ž殐✖瞿峞憝氎懝朒ᴨ沑㦽儖Ӿ嶅緒㜎妑㯫搶川缃㵆ⱏㆵ烻䯿碜䏻穆洡犻攤࢓弃㯙䷮㾹䍗⑊㎊桲显ᮆ画纆㧛甊㮌⿇㰶䘮嘼箄㷔㟞壦汻╶Ở椑㯝䶷㝍尗ᠻ熌喵㘿氮易渎䩝泿䯌ῳ㠵氯ൿ䞙嘄䜖榀桧碍枽礟ᯙ඀祃䦲揺ඞ痩睶媚湓㲌ፕ㳧欪漳㯩志毽⮓㸐ྔ㮜熎㠖嵟捤㬼Ἷ㔖6啂僘֡ൠ夷↥㆕␁ង䙐⽫塎曛䵂獉؀畺࠱⭨㑎㒁䌞❸⿷Ꮞ帷♐ᆋ⑫෌〩ʁᎰ呱⋬戊᝱㧂毁婍䞑峇࿲ⱐ椧Ἄ㫗滢⬹港㹃焖᷾ஏᶻ篿徑繧紽狝爉ߞΎ㱵拖Ⲏ儆ụࠍᠦ睧偮⊔漁䟰ỗ㌦䑗琸℄㐎眝㘵㛧㺌ੰ燿筮Ὸ匃奷㉘㷈⧂盶㺶溛ऽ䢔✝൴ẳ㍑縚ܾ椊丐俊婋⌇墽Ź懬斛⿓ソ䖮⛺外綱໠ᦙ柧ṍ勒ᜋ䠘ῷ㵙枮≿ⴀ嘀⹑尡捍礬䂒৸ݚṐ矃乖ⱟ孁௣矁殡悷猾ॕ朕䠑ⷀ羝傇࿾枞Й佳ᬙ抛֬ٴ⇣㶁睈絫矖㭛底⏎笹㿁狹ဍࡖ时將ᴋ㦓狻煘u௞ྦ㶊畃޿糴秹ᎂᰫ㭓䓏Әⴏ戂䞮㧒碧䕼䍘ࡿ䟻ᰤ笝廮㗻儒嘗⺉媡烷䑽⺓昊⮜廎ゴ癏緺䴞搜⺃㪱撻᤼斝೼坿汊穽矎ᾪ洜㫵⾝嶲硇ⴾ䊜昉᝞ⱈ绁䇎ⷼ䜘氀堏ᆆ汋㤏゛㨅埃ὺ睶淏嵸嶆㏧༆㺕恗㰽Ⳛ෿柯⻯㥕意᭟⬆∝倏ᦝ卧⡼⮓׫ᝇ᷷滫嵗᳚翎欋佋ᤍ楛㛍䚗۰埝幃㿻䏎㏝猍ᯠ侩㬽斷ࢾ㞓洞⭪廮砻泶惞⮌宵溹㭽櫗䈿⟞ฝ㝼屏沫䲗ⷜഈ㯸渤㭼泻෬䖘洖獯泾紃璯揻㤖⯯矩㼺怷槽府嗥㯊庵㾽猏㔈事㸕漁㽘涧挿䇝ฒ琈怒硃䊏፝च㏋渨窕璛䇏▙䏶㟟Ὺ硚䤮哟㼄ற官絃栗牜ᓖਃ矴㽤独絶玩ᬋ䏳砆⭥是ᵌ֚搐圣潆燓樾Ὗ∞簇㙀㧭硯⽽䵖Ꮽ៤㵷㰣夾ᓹ܊䟐瀁㢭琯㷼ᤙۧ᯺㳑缧帗窛挐柴滰罭振ቼ疒㴎箇俛㠫揎㻜᜘沿㠌翅翻䵿ᴐϳࠏ亂㝻䈗㯞岍䍀◘㠹椭潝ᤗ෧㨞㴂熁沺⧜㈇䟂⼘碫禇汜殙Ḛ嗟沍瀝纗㓛䢚⇧὜婙旯৾村昛候㻬昇䷮㺞䎗◡⺙幎滧⃞䔔㏾斲㹌看精㓼笏ᰋḲ箽祏‾匝Ᏻ俫ⳕ篋瑾杛คީ幽㊆煇渹×̐帔ᚨ洊⵮偹攚僜倊໑ộ֗翧梌撊ᡴ盎皬灻棰ྣ〦ૹώℱ෺樉帄ⱬᥥ窪㴌烰֡㬄㆛瓁䲽∜憔௿㴬仢濿㴮烊ኆ䍫昧緁傝᙮ࠆச᧒⇒㵯㉊㔞⋥ૺ㬉挄亽呲熨ᤈ⤮㫻㱚燱⨢Ⱈ杜ჰ䣣溧ᴾ且ቐ䮸⍈摠曱☢憓° છ⠠Ӏ䠠堩àǔૄ㐢寫䰦÷㈪❪ୈڥ睂ⱗ栫Ϡ䛐仜丽損睃岆翧爆෾昘槉澽翤ㆩ彽ட瘝⏿座筽僿ᦝ㌒矍湡妩揯㸉✖琸彗ᛁ䥏瓟஥䰅弙㺸≷懱喟⩨㑆彚縋疚⇟䜝ᰐ梓㹄ӗ杈ᮝ楧㟦.罒䔏嵾斘㘎篆帿㪯樗ペ燗䐟怙䐶炗熎⦟瘄矡廓Ệ撏痍坷䯤匥㼲戗!Ю匫盻䆴⨛䛂》灓糌ୟ弴琘堀ङ罶⛏冞ᬝ〗〝㿫绬ዟ欞氝㠅ಭ罗甄℟⭯嘍濰翢缏牏澞亞⣲䮻瞝帿帇㯈犳渿塗᧾ⱜ嶹疐ᤍ㯾㿁㌽ۆᳮ㆏燃⏟䩿ᕐ⫰猘ᑠⰌ愤翘ย缊絏竺䛟晿䣿Ḟ声朘⸓娥㟡㩓羂Ė籝×研༟墙ؖ䥽㡘㸖㘃J៓ܷ湠Г㨧瑫毗ᒟᇾ爜尤␒個׵枭གྷ๐ᴂ㥖爽䀠ྫྷ毈役愂縀揇狠႟半ሞ簢⥢倐䮮㿳⿒䃒Ħ籈һ狀ᕿ䚠吠㨣瘘漤〴濹䁻缫㱶䇏䈊ðሠᑀ᳀ἢⰡャ䗦䁏⛖䂹㸺傐ѐ䗯恠㰤ẺᠠᎣ✦֦ࡅ廘牢Ƈ紫窸ཐᮟ䫠氈樢㘚栫堀恉䂃彶ƎΨ奫瀬Ѐ⿠䁡㌼怙ᗑ耆㏼㮰伲癌䴖笯甠᯷庋ᬖ䠣榛 ਋F῞圤ȑ綎笛⟽楞፠媞帜㨦ሬ​䁒ႁ䂴䇦˲ҋ獐᩿䋠䖞欢မ爪䀋㟩悋罶继秼۩Ӡ٠ˀ峀缣氥ȩ㟂ࡓ῔惝Ǔί篬ຨዾ噀痰Ң伦籶␲埵႑µ䅗経߿痐ᾀ⃀玡⊣ㆠอᐶ縤炏䃓䅵ϻ㪐ࢥ悙忽⚎⾜✻稬⤊編⁡㙀繩㳤ײ炰Ⴈ》⇮椢官栕އῨぢ罂暥㸏ፈ୿晹䎟∔䮣㹋ⸯ瀋㡅惞䃜縫̨¸๸᩠㖀晡c㤥氯搳塐偫Ð↖Ԯژતᥰ⌀䚡唜䴀央怽俾灡䃯⃚ɼࣜྨ᳈␀䚤⹣倠礭刱䡟灦惠⅂䈻笌ঐῐ㉰䑁犣傧丨巄楼f潚⛣㴺Ո瓤ᚔ嬰梡ᄝ㔦䮒琾ⷯ箣݈縻崛竧献慨⤠䣡├挤ᔯʤ呃⡹㈮ℤ˞ٌਘ៨　竡沢㘥ԪȺᑄ࢘儗繲䎮ב՘ᄈ㞶ፁ䳈থ太☺呓䢛惬呺䊎䉆྽濈⚴ዡ⍣粤䴮昹塘⢖悫ↂ䍼ޢ໬ٰ♰䱁瘣矫愨㮊[玸繞Ş粂稛玏昈①今偽὘ ሱ䳥ঠ卟终䐘ߠ໽湗劰巾啝䔡吭‿ᑛ㾶䃩䇁Ȼߒௌኸ㧺ᄡజ刣പ昹攧ᢃ羚ș䌖ܴ༤ሀⓐ瞡筣ウ㠒帾䁆碆Û懷䍰捆ಘጤ⦼ᎁ㞢ࡦೳ㘳摍硷ク慙ϟјট斈䀐䷁ᇣႦ䬩ıᱎ抺潦弙涇ڢᎈ櫓巏ဖ既Ӫ圬沋瑗㏘᝖ሃ䶄究珼᭤⸠涎䆢䪚愱䘹ⱅ惕ㄛ懕䉂ќུᚤ⦀䘱䳣ᐤ笫ᨿ汑悀焋↦䖫֘ୌᨤㆰ砱患㞤港ऴ悮Ҕ䣣ሜグ䔊೪䨐㨐矡埣澤ᒬ縻汏ᡠ炢慣䌨䔺قᰤ㙰揁ࣕ殚嶕㨳濣毎㞆䅉ⶤү疂ᛋ吠婾䃢嫚㹴ঁ㯠碟ࣃ慗㱯ܞ㉰ွᓢ㬞⡝綰䒫ᙦቅѢᒃᇪ緌䗆ගᆸ㲠嘱⿢嬤缮㤷籂⢚䢰 ⍔䚱ຶ⎴⦢ṱࡃてἯ䄱橑Ѽ℆慕䍻ۆ༄᭄Ⳉ嫡筃塥⪭愹㑔ࡱ・Ↄ䏫ډ燈ᇤ⻀䙜ڢᚙᨨ庂䏵傘佪໮䌜䑒皪ᆷ䞨叆Ӄ硋矔䘼叢ᒪÐᇢӋࠉ඄᪄㸬ⅱ⌣䍧ࠬ产㉋ၣ䣅ᇵ≴䓙୲᪘䍨糱浃奦璪尿㩂摣烩ᆊ䉁䖶❒ዸ⾎ಱ㟃⍤ԭᨻ䱜梏棺凓⊨䗺଒῕呏➞⩃䢥抯丰@⁠罦ᆵⓢ䟎ฒᵽ䍷⇱Ả⢧⮓儺ᯩᒂë刌摭㡝癩洗䵇⯾䘴沰塵攌⟢࿕䑨㠪畷窴癷⒂ᕽᵞ溤՚ဠ䬷⧰ゼὖ㹤ⱙ祃眇抯䮿՞纜㑻牢ఏ⑋ᒍ屶儸̗磣੒ᗴ㩨僱͢䬤䰗䤹穂㑿タ冘⊆䑳಼ᱛ尟⦾嗂溧嚨稲桔ᑻ⃛ἂɏ栭砚汨⑐䊾珃ɤ㵖崳剖璈䤐㈐抾䙻੊ᓛؐ熞撃嶥㺫⌼剅沁プ㈄⋡傎ঔၽ媟㯁ౣ绥ㄮㄳ⩼ᑩ㜭ำ糣䜎ཛ扬㨗∁㤝凧㛓┹ྡྷⲆ⣲干偭䙡ୖᒼ㏈呑乣囧嬮ဵ㿳Ҙ棪兮拆䛉ࡂᰠ⑏ㆾ䩂◧⢭ใ䫭垷䞒㇡㰣䔍༐歁䏀匎瞜別ᮭ瀿翵岂⤖爙咤䛧दἼ㝈抑ǃ粃Ậ⌱㿪㲝壡⅘⎡ڃࡎᯒ䣘䵑怽毧Է᜸ၒ屪烊ㄲ㳢簚ૼṭ功ᨑ庢ⷥ䌨఺時瑥͎燳ᕴܗཞ恜⊀吱̓祧煥㼾Ṑ桧棏熳⊟䠁ொာ⇈凡⛃㣤⪵悸呉粃梱熘Ћذ䮴ܬ㨘柢㠃椧➨㬻ṉ摦ᣊॸ揼䔃༼Ḅ″㯞ᗂ璐⎮渄੓㒘地ț拄奿嘮Ꭱ䔘吡㬍䝦䄁戋⛺粛ᵻ燎攸⚣ຄዢ㎤焩拃⽤〕簾⩆㲃䤔㆙捼䟵ಊᐬ⹰䐑㛂ᙄ窯ʪ繕䊏⣷䈆戱䒰䤌ᙢ㔸砑忣≄䨮挾煊≾猨凃帊ҲഡᏜ▏㛱孝㗥䠑ܰ湈䡢Ӧㆠ㸔✡玆Ả㪰䪡㩢㱘᤯弾ᡙ䊞ҧ冶ታ䓝৖Ẹⱄ抱ᴃ仧⚯朰Ɏ䊌⒪憆ጎ䛴䨩᲼㒘呡丳屇籭Ⅎख़剠䔒ও捈⛛฼Ṃ⟄拱粂㉅㶫䢻党Έ植燑㸐禕煱格㱈䤾ጃ⇦牬亏ᅔ䡡䒨愽挕姿๖៲⅘䃩戂䴁Ⱬ✳㉔悆㢪冮᎓䒔䦑።ⷤ䤱سħ湬㼸祇䉻ә䅆⍦☕๢ᐂ㊧Ἡ幢ⵇ㎨䒳⩊ቢ擱愠卄☃ॾၬ⶘兑熍箤ᜯ砃奍䂗䣂囡緉䝠俎᥀㭤撞ඳ㸙 澋䯭ɴ⍲䨉≏ӽ້Ἰ㯤硡瘲侦幩ᔹ埮⒝䓡ॿᏺ⑏ແዔ倸䙉ׂ䃆㱭ᬵᡜ㉡⢦䦀刢➊ઙᅒ㫤卩孃升䉨傹फ़㉻䤔⦾⍑❌以᫒⯟ቩ玲⥇५缹敟㒛⃵盧戣ܞ熪ᱼ儤䘑搲淥⹩弳ไ抌哛⨘出䔒䢥᪼㜎㪑ග䋅䚩ઽ穞㱿棥熟Ꮪ❪並ធ⹴愑ճ畇ٮ申࡚઀撶䬐千ⓃඉᲪ⑤䇉竂ㅅ፫ᄿ繙ፀԚ⻠ሰ᡼䧻水⮈弑ಲᓄ煯洵੅橱椆熥┪◙癪ᔸ㘎ةዴᥦණ眼俸੷䓰⦪动❊䲹ᩴㄴ揑愳乇纬䪻⅚⡥㒶决吅❡ඥ᭚㍔摉㷲屄獯⪷՞㪀咯䤮ኃ◬䴉ᢊ⏨嚱䫲糩䵬笱㕛汵哿ㄵ扢䕷ಡᯔ⓯ᕉ▍⟥乨沺ు䩴❈煞剔娚佰᪺⼤儑ᕳ㹅杬檱ṁ㩮哂榚剱⚶䡭ᇚ㣴䳉桒ǅ攢ڲ呀窎㓵⨝⊇◈䴭὿᱔篱呒䣇僩ᚻ㵌媂擭楸剈䟖䷆᩼♠䎉䔳⽻柑娂嗳ቦ䓽䙙ፓᨄ乆᯺⮘洞㹕坆⏖ຶ⤪桏ᵄ伜痈⢡ㆉإ䍇ж䖃ᾙ⨰悬ᙁ俕䐩ㄪ畴Ӂㄧ浌㴫㫚檼穓೭憌噑叒悖㹄ⵙ笓畱⦎䟇㗚坠ۤ⩪ᬸԩ䉷ᔉ椹厙⟬ཝᗏ匔璉㚳㇆羭漾濩㑽絤↚䵝箩䭅楆㜯෉⣒၄๫㚾㕓㡧࣠ᦴ㷿☖䮰Ꮫ䕈䍶⡓ឤ惩咷͜䙫擐榏ቢ晎䨱ᔂ⠄欉⿳厘㶭䂸䥍穽ᓠ冶㶖磕䪂ᐚ℘堎₽哇㨩梳浀䪉ᣏ⨄䊄晈අ᷼㳄䥾ᰳ寅卭溼ൊ⒅ಧ䔁剟䜪䦹᳚⧌粉瀲ߙ✭䖸巡憯ė⥩㎹䑲畩ᓜ◔䂹䳒⿇㋩ᶽ屟䦰഑姜⋱տ༕ᒂ㟴礉壣᱆ࣩ䰼⍑劒೭㻻㋃✍䲋Ṋ⒴欹3ᓆন▿䕉䱿चᅂ㶎枞䣫ᔢ㶬䎾ᅒ㮥廯ἱ᭒籹棆⥓㊱㦾ૡᙚ⦌祹㽓ᖄ˩ڲݔ䊍೅楰猃⑪䢌╊✬犉ὓ䮆惯⚴㵏扴ᓠ䧇匦柢䯑ᄮ㝴泩絳಄桯ᚹ村窅洵䦯㎑♃䮱櫷䬌䩹◢榇竬掻絕㱧㓍ৃ㎉⟝䥚ᡪ㱐瓹ࡒ㝆䫨犷ుੀ᳛䇠獥柵䴵ᄶ㔴䷁羲猅㝮去㝛䩱ೠ妧叓┫侣ᚚ⤬捙倂ጅ目䎽ख़䙧峸㧵吁杋佛ᾲ⭏⓹羽⦅剫嶴⏰♾ᄌ䥃㐉䖭䡇Ხ㐌煙łᜆ擫䶹䅁㚄ཟ姞㏝栙倇ᢦ㾴䶩瞲伇⽪䮻祍㪛岧榾琐旻䲦᠎⒬硈ㆳ᱅Ⲭ㞵啙平Ღ姿ፃ旂保᳴㙜䔼㶒ᲅ歪ߍ捇噳㔅ਉᐎ斃䫫Გ⃼庙⎒؄䷩➼⽕ʉ᳈滗Ꮩ斛䰭ᐎ⠼羙ڒᶦ䋬䎵ὕ二森禓獬╿䡃᎞㻼帙ℓ磁ߪẲ὆噠咤⤳玽擾侏Ữ⺈䬹卲沅▐⎸佑ᚁ㳍䧷㋳柃佫᫂㠞㲙經㨅㭨㌴䃀劒Ⳬ䨆犞暗ཏቚ㶴岑ἓ怅篯县䵅庘Ⲩ׭㋹䢓䬏᯲㐜澙ृ䀇䣨w卨ŵ೺夥勓䝓亟ᤶ⼔䒩屒炥嫮ⴶ奏⽁㮋⦺珳撃䳠屙䭄暩杲㊛↖ؼ͒ᱩᳲ稔㱏杷Ǐᶞ⻜嫹梃砅庨ぼⵅ㩡泈֏猡☁䧗ኁ㚼継ޒ㰴佫羱⍂憖哐禈㍅撁亷ᛚ㙼嬥堪焇㇭嚷䕕⺜⣳㦄拰ᚚ໷዁⥕Ⴙ㤕㠶㑍⼍僘溒㳂㥌挬█ㅉᓟ䠲⤉⽓嘄秨喷杌慸碰祃⋌៱䧐囮▢笉⁂ℷ絪㡵罔憏峚؎ଣ枱倀姖ぢ搙焒ⴅ䑊ㆴ㕙冕⃥㦞䍿⟌䳨姒♂穁〲綆⦩殸᭏㑧ಳ䧂㐑摽䤛ኡⲰ璹紪淺్㲬ネ八䊪䖜厠ᕗ䢭ၑ⿢䒙᠒┧汉᪲检๭ˎֽଥ旊䴐寱Ⲫ㔹殪璇籈ㆹÁ冐⌗禜ᶿ⟕伀ᰟ䚂絉ᠥ孆ᑏ⁰䣕媖糎ǣ㏡ᜅ䮳怴㙠抾綪䟹擪猼卅Ꮃ⑕ᨉ᳾禈䛓ᡌ⢿ⵢ劝ࠢ吪ᦵᴺ俀䕓ᦵ᱌敲ⷄᴯ坽ͮ猹⫤媕壮槬溶备᥶甥穷䭞潥夂朥ஂ༇˫嬳子ㆈ䋷㨐䩘ݨ⺛ፘ㉂修㺢㬴某瘋㕕冝ᜧ⦑㈶墈ⵛ澾⮂则沪劆㑖續ㅄ內ʷ䔲䮟敪⸘剁ⱴ工ⶓ઴㰗䁰佒ঁ糌䖾即既⾨哑ㅂ侦撪ڶ光劾๋嚆ጐᧄઢ宰⽂ϼ㊼棅努㔇䩈瑾孛慸᳧△玽ᜬ⠬弌㷲務緃䰇ᕰ纰壙媒䋤◚牽㧌⯿ឡ㣲劙妫䠄牎綷䣗癵ᴊ؍ஏ旰⸫Ḯピ忥宫㦶໫㩳୎屢ˏ╆䪝ᚡ䩅 ⢒痜斪帷ன恶೐湤㋈◚੫擦⭏ၱ⚰攥⪳ⴷ䕉㼰潂煸紅䅕ఞᗴ⶟ᢺ♜䠙໫✵协᡹烗䅲⃝⇡㋥昖⪔匎㌬健椒挵⑈ᙹᣌ㦅咽Ԫዷ效䰃ዂ㋒䫥㿲侅ᅓ≽扆ㅨಸ☆䯑᧱灘喎⪢缅孫޶╊味硌祠猙╸㊺ᒢⲐ崑㏒候㞪䟅Ὅ樿ⴱ湸˶礡ଡᐨ቗⩑⒪怅ᇪ樵ᄩ⮶哉ɴ狠ŗ㌓ᓏᛎ᥅䬢硥籣厧癓⑴౛⮺狈斚ୗ᛭仼噲㞒䪉寫⦵㭏♺ᝋᦘ˖秬ஸ噔⿁ᤑ㒪刉Ϫ䍇㡏㱶⍘㹫狼ᗖᏔ呑⠤埅⺪ଵ娒ื壈䱳჊ㅼ䌓Ἒጻ□⨥濦㍜䏹K㰆൏䂹壁如૏劥㎯خ䮬ⱄ㥒涙㯪ᩴὍ㹷㋑䆎䫻ԭਾᙨ⻗ᙥ⥊䔵䵊崴㹉瑽㋔㺈ᳰמఛᔬⱂ帙㖪段瞼瀷ᅍ䡿㵫䙢䋍◎䬇ᔦ⥾濉㏀猅縓⮷㵊曂䝙奩˶斄઴嗒仡ᒹ⛲礵娫᩷˪ࡹ神敥猛䕷䮟ᜅ⥒喥⳪攵ē䕵ⳍ兰嫟֕⫏数஡៵⺣挶⤄内啪玤㵫煻ࣆ㦂拮喰⨷ᝡ⤪倦㱒墹⒓⚶絉Ά䣒楻㌉喊⭶柾Ⳉ噵㴨凵㥪❵㋋⵶拃㕾䣹嗏ପ呹⦥១㓊爅狋୵⽯╸拑敡᪇ᔲ૙暟瞒傲∲倵奋Ⰴ㚭熿狂ն糊放䪷ᑩⴂᗁ♪惵桪兵ㅈ⥶❎♵偂䖫㊡嚁ⱦ垉㯒䶵௳ჴ獉啷ブ඙櫝料⯴吵⢜呵㋪急璊ȴ䁉冹⫃祳ˬ嘚⫮唹⮒嘩⏪怵仒ࡷ㫪危盾ំ糠啨䮢噓⹴奅⣲䈙৫ඵ䵍汱㓎喵化斢氒嗭⥪婍⬂磕俫ĵ◎憾嫃ռ媰㗩⩘╱⤐創ℊ翕ඊ㊴湎ᵼ່९狘㔷⩩嚮ⴔ幭ⶺ姕㾂併ӈය竛ŭ㋴䖮樦坛⾆厺婒壵壪፶䃣扴篳֮ᾐᙽᅹᐳ猛毆㊲未暱Ⲵᗲ䠩ᙕ׃ዐ㺒拐娯⩶ᬯ们獮Ҝ㲷㖩琊獗ⲏ❰¾㐙埐⸦偢㗢緅羋劷䗮❵ەᵦ紂㖦氍喳⥖塕㉊硆ŋ㎵௏乺዇㹽嫸ᖿ⯢吰⯱ᑡ⣄獉䡓嚴㟋咵廄⶘᫻ㆉ⯌᠍俈咝㩌嚕之熆၎絹᳉զ崖啪੐ᓝ⿞哵䀔单㡋翚⍈岱绌纃㝘敶䀳᜴⬖儽㎚姥⃓绶筎ࡽ䳈ᵳଐᗫ挺囻⩿᎕⚨俵篋猷⿌᝹罗⥰㤌稊ਫ਼哎⬚唱㎘站截笵㧏ι䋖ⶆ櫁㗸⯗吠沾ᐣ㛂䠭ᢓℵ揫ॱ㽸妖㜿ᕜ㉍坾狖倣地彾ᴒ絵歊㭰泚嵧玙ᖕ櫗៝戤䅮⢦䃕ሻ㿵䢊嬿盍祵ڽᗘ檕啙⡒哒⨂璭ᾊ䣶ᗉ⍰὘ẜ䛻ড毕嚠樑埍❊暕ᐊ坵ᢎ煻㫒皐櫴֯⯫ᕀ毆唥㆜乙僋෤忉䃲盗畨櫑෶ᨬᙨ浲帍㹺濕り᣶䏪❵⫀綍ܜ㗞᪀᠘桦堳㡺牕ᤋ崷盈␺糒፦⬈䷍ᮂ㔳⼡劝㭚痵撺ⱖ悈❃凎ើ䚬礦᫓攸氁庣㨚幹ⰻၛ筮ᒲ敁嵥㲵ᖷ犟嚤濽ᝃ㻆䐙↺幔䚌㶪惃ᵴ䛮䵕᪢㝧ⷺ峍ⴺ粕炻搆㗎僵ৌ≽⬝㔭⫢ᑟ⩩崣⡦巵㠻᪴ᢨ畻㻋啢睙漋଑斌浖坅⎒祭㑋忷⪌䝰囎卺嫫䖽䏞㚘梒布㗆癵熻緤ዎ㡴秛厐⛾䶛⩵咜棙啒₶狵攺切纋䓺矢ͨ㋝竬ᩗ䑩䤱尅㪺旕斺㶚ಊἷ澤捴䫷⤬瓡㘳䥉岥㺓⨵ᱫ硗伪䵾廓உ۰㘇஑㒾⫦嘶㠦甙㞓勴Əݰ৊䮌䚽嗯΃堔棻ḑぢ嗭≺㝖㿠፷燜ㅢ⛨න䶙㠙ᄢ庍ㆆ圾媋囷槌ᙶ⻟䎟⫡൜⯡㒓ⷎ倭Ⱊ焭㍺壖檎櫷棝ⵣ嚵啽፣埼櫉唃㔆峀Ɠ㓕庎㹰旇⮆᫴淌媇昳⾷ᔈ⛔璦䴻ʚ䭈烹䧁খ⚲瘊᯶㚳⣡冱⽚䩍吓墵炈ᳲᵘ⥦伮䶀抄㞍⾺傽ㅦ稅㋺䛔㎉䭵䷞ᮆ囈畃ᐓ㛃ⱍ偓⊖榍䍺⌴峉᫹旝殗ᚡۀ婃㛄橏ᬩΩ䋅柋䷔傌ヷ䧔ᮉ䛪由⯷ᔖ漱巫儂祍᧊嵔ⶏ໹秀ᶝ઼㖮孏ᛮ淽彛㈆䊍枻䯖庍⻳⋝㭯盤疛檺㑫⺦寍㵚崍稺䃖傎᭽ᣋ宅᪢疭嬣ᝀ渜╓⑖䛭ĻՖ斎⁷ᣋ皈檸渕殌㐤⊎喯䚥ᅅ㺃ᥘ⟎榵ᝯ⚅䴋ࢣ樧嗲⮈⃩㡥ⳑᆃ䵃坆㐋㍓䦝䳕ㆮ㉕䓙䫂擝㷬䬕䇻溈潈櫼燋⮙ڿ淛毿ᔜ渹勃㐲䌭⎊㧷俎㭹㻇嚼⊻畼ᮊᤐ歹屆㽆槩⑺៵ᾏ統盐ක圌淢玓㔾⹍叨⭮䞭ᙺ寖ӊ嚰录孷ૃ浉ᩈ畖⽩庛ぎ縹渻⭗䖊煎⻌ᕣ今畮㩻ᓱ槑孈䠲ℭ㘊⪗崌硽⭛杲惪൫Ⱏ㗆污咖⥲扭′廖࿱懹絏ޅ盠浙ᯋ᛾槫᧓㴲瀵氻㭖㿌宱䗟᝵ⳏᷩ孎ᒵ滦傋◲䕽懪峖碍׾᳜掞㪦嶀᫒㝕榍僭㢮箍໛灷ㄉ泽ી㪛ᢾ夝寨䏸淫屛㳤植灳忖ᦈ䓷緜㞀犰痤⭰甸⣅劑㳶复᩻႔玊类㊼᪛䛲巗㭅嗇⾅噫㋎者䍛单䌍䳼⧍䍿匈崶㮂畹汙ላ㟊筽剚⦖ᾎ盼珝䏚ᛘ淀㬷㞂橭型␢濽㇚䩔̈瞼㗃䭨ັ涿嫾瓜櫕埳㺶䰽⯛籇ᦋᗽᷛ㭥㛘䨖浩囨䬒嫵㻖禽主焖ⵗ䗸畂⭩໐涄㮯㑥涖婃㷺噝敻ޕⴥ㉶嗏ᝢ盕ᵫ婔睓棊壳⭺溽嗊䂖⨎ᳺ叇᭾㚯崾㫞璀∛奛₪刽ᢺ⢗ċ⇶凘୭⺹䶜婯㒊ⰵ寃㿶纭养औྏ௺㻃宋᪳ᶉ㯈瓙涭夃㵾槝⇛ԕ熉寲仅厍曖䷷䭮研䧇冗㸎絝㩻潕ᨊᗴ旗⽮伋䶟᪗㔻湞傇➾獵篕憖ࡈ૰姗㉫张测᪢啓⥤兏㼖碍ᬚ獔毊壱䯑╽ແ沣歵症梙ᆿ㨄沝濛盔漍Ᏹᯕ扥ἀ㸟㏃璙歗嶿⃖琽孻ᐔ厎俵᷌侉檧㶅穆㑷滋儱ⷾ矍竚斵ᜊ㛲寚筸ἕ嵯歱皕湥巷㞎廭䤚溕᠈ᗱῊ潴绶㸟㬍璲澿刂┆猝敲䫵ℌ夺囘㞎园淓窅栏桿徹⎪䂝滴ᄗ帉䯿ᗞʹᛩ嵭㮻瓻ⶏ匢㷞响滳宕đ痻䇌޹烞㕵犑睳涛妿✶吣䲊ਗ᪋捼俔䭰Ƴ㵀ۼᒤ棗夠湞滍昧࢖࿏寴ߒ孯䣼䵇筰඿殊喠挖䱍ɛ剹ሊ㪷㷈䄞˂䷆㪒竂氏嶯⩞湝ඛ礕㘏柲䍗罬绛嵐欭瑏欴嗕㺡䐽嘛怬尴対㴧煬ǓϨ㭤ඓ槡温㞾䭵撲̔㊌忿䏊箁໅Ρ箈㡟櫻媷⌾穽छ㒕㌏凾䟷Ⴒ䴆痵ᵻ咉䬉໙Ჲ瞕ኝ㷶ဥᡤ䋿繈樳ᥔ籧唩濳ᡳ䃁孅᚜⫦┎牲㝫瑀偰䣡်ส⿩ѕˁ烞䵁瑺ဿ焋珮ަ㙩䑕あჲûୣڴ㜠᩠᱂⌣搿塯➁ᭆЯ僦཮嘩෋཭ˣ㐡ᮀ⩵榥៦琺ǖძڎሺجজȶ惍嗸氦唡䶮㗥熱睋⻔樚๢␸㤎ᢁ撄冧欬☾ᮭᢌ焚Ұ䑟䃔↝Ġǂᨈĝᅰಔ哭┌揗ྤୖ䎥߸甫਎孎娱抬暤䍱തᑟⓜ厩⇎䋢㯐嫂᳈㹇⹄ⴕ㪦ጠᨾ㑅吪晑ᆽㄢ絺༂ᶔ๡㠨⛀岱祂尬 縱ᡎ⁴䄑ز๰埤召∱宕矝㢮㯉榽ᆻტᇼ〉瓸䄴ᠳ卌⬱奣䐡ኬ泪佱Ꮞ䀢⑘ㄊ扰̦Ֆആ㒱樀Ū溄瑃ㄬ៣⣢璑椻灛哎≽侧؜፸Лⶅ㔕七叾㕅ႈ0ŃЋج䲠尮㭃ᩡ㕂爦㍬帲帥㍓␜䕍ංᛔ㿎ᛱ䡝ό巹朕竬璛ᐻ凕ှ䟚冚ᵨЈ戠ῃ簉䁱椾ᑣ䤪>⑏⃬䙮ƴ䌄㦯䰱慅㨵Ⴍ㩠⩙䢄⤖ᇖᄂ抧嚹䰳孈殮獨昜碭ᔸᯋ⢉⊷桥畴䛝ᤈ㠖ⱂᓽ୼㜭㮗⒀䔻ᑅ硣ᠮ欙病䔾ƻࣰԨ✝థ箵ฯ姘ँₚ⎙䘫྽ޞݠᏈŌጠ節㘽ɐⓕჩኰ=䚥಑澤㽌⏑䋚!籭䞪ೖ᫉敩㘑攕坡櫦俠䐥⠮䁊䔠፠❱扉䲛棧㕬斃繦婃㼸㔹灇<ᇱ␒捿య⹱亨揁ፅ窜涮爸ᣦᏋ栧っ⁦ĀɟӖଈ棈౐攰ઇ⨻沨ʐ䤏ㆩ䀱Ţ⋎᫁Ӡ੄⦃⒧ၯ䄿㨯焲塟ሂ䀦ᤋ෪ῪÎ侮奮䱇⏷ㄹ⺯䊖䣭炂Ꮔ♐α᩷涹᪩甕傠瑯ࣔ␅稩䔓ℶጨø䶡ᣧ槤糑疨ṇ䙑碻⑒⼤⍌୙⌮倧咵â㭯嗑啅⤡䁀撽#&怶⡤僜➴䵱ὖ݄撩尠㉆濡粹湑擘ウ䨕ㇺ➸买䟲㣠ᶩ檳湧䤯㈖㒦㊘栥䧗廥Ơ℩᧢㬄燁՞犥䚆᲼扙粇წ䂋ᨎ☴⮿ ؠݠਨ⠠濢删䬨䠾䩆傉Ҿ™䱉ᩲ㐄Ῡ歞癡瑭㑣楑ᠡᔓℸ厦✲ౡᥒ㚴磿ٳ⫦池⪾奓篼哭ዢ卓ᖴܵ 冨搑獅ᗇᕯ汧唉犛攌樈ㅊ⟊仵Ὴ㏢৉䭳㛆䦣粼ᅟኘᔂ䧰叝⟢倕ᾲ໌㢉嬳㇇౮ኸ㔌䪋䔁ጔ厹☥桵ồ᮴檲塓⑦婀#უᮜ㵈糬瘳⩪烮㬿⾡/䡐ᒟ᎐ŷྪȼ ᵥ穗ぞ協❵อᮚѲၰृ₰㝃੠爩⒏ⱷ側㏟䠗䆀Ҟ਄燄ݳ峧ಮଽ㠂撔ソ㒈ė䥹媔ᢪ榃儗㈮ℽắ᜸⢨琱䁿悎ǥ؋牏惌扠᱓ठ㺡縦ϱ⫩㬿恆壖傊態ᩔŀඐ㮰烠嶠⏧歟▣⾥㻺晽㒱೰๘⌁䤃ᇙ括朔嘍಺ⴓ娵排晄Ȝ˶㳌擹嫓ආ嫭धἤ⚋樯㒟䎍ᑅǴ֨٤ᢙ⻓寙端痤᭘㐸泱㽓㎭❍䱽䛖㺧᛹緓≡䂷ᶿ砵㐲᳥よ猧䃋寧ᱮ㙲ӌ؃幦〠搦丣娲攌ᨘ㎗䚰侂ᵦノ䀠࿟㦤㏻⚅ඵᶷ⡜洹䕐ಆ壯䊹捜ု೬b㍵枍䐂ªㆃಹ暳⎰綯੦卐Җ䴀傚㍍۝oᦆ㊈ඹ瘠௠睯䊾撣暀礐瀯厢時䀧ℶ㜌枖ߓ狜纛㶹♓ᚕ㤗瀠玪枣介Ჰ࡜獹盓攇䇙疸᭔㚅ⴉ妻℆朓仒䁎㋖ࣙ䏓栫䁥䮸ٗ府緞㌗琖䛝䶶∖㓛࿹嬃Ć䇭Ს䃖嚄̘㦪獱曋惧ᫎ漰ᕀᦠᴡ痭杢⫢亞强㦯䐹曓仠御㻏彙䉄ᐶ◯又惓↙㳠璚஬㔸⽐嶁㱦Ṭ翳㋧ឯᩡ㝖溞㓶䐩珽晉ᝁ᫢慜慽ន዆㭯ᆹ摕溑⤚᧬㏉ℍ䇏ᬄ幬沫⣳繫癐ኺ὚琾ഐ缑䘃䚸ᬾ眍檦ڑ溾ި䐱㬢庠Ⱦݲ瓤摴ÿ⏲攅ހ⒁劝▻ࠗ儉廹ႎ㞋竈㵇ࠋ盬Ἃ扼⽲槹䓚⨬⯌矹߃℃ᓍ͑٬㩴椫戂敃┃弍磂籺嘄嶠ጎ぀䰅䁢⴨䬩ㄲ紮ᑫ堶᭓й却矘᝺滷㵲ࠋⓨ᭧ጷ❲䉝᜛ᘕ傈淾࢓᪽ͥ嶼櫱㙋滼㵒䢙宫㝋ᕎ灾磔朮勮熐Ჭᜒ⇦䖝෇㇨筫Ѩ嵌扽し঎椅檰䍈޲⿈᡻冟⺦䣍ⲷ嚔ጌ⊂㮳㞜旧ᵱߣ瑋涝干確囫䱽䝺⧃泖繾彁昆䭇᜜眆ཙ㤲皠嗫扻䋗找㯱䏈杶໨䐇稻㐤᧠㠏⪅儽㛛㍎☋⏲䦂掆䈇淫᜛㛌塩懤檉犫䐡⩎㊧⣒4挍ㆻፘ⠁䰯Ḿㅄ瓁丳∆㾭➸壒应⁕䖺䏖យᓐߑ㯉ᇥ䍓昋泍ຉ˝㢓挍憺䮒䅁⹜獂䌪礅歫㎶ᄳ䉸峜䖅焌▿㸅稲⻿樹㤒粮欭㒷⁵։峕㿗ð㛤䰂⪣甜崍娿䀅奭洦ቖ徻獊֙᷄妨⬰Ƈဌ壭䯊硅槫䁣࣎㩹᫓榌櫾攘䴵箩ⵄ差厪璅喾↚ፌ䘊ዟ㦜㛗旙䭾堆甚德哋㚵屣⇹歎ፋ挴උ拴燺䮁圜ⴊ妢䠲潵䲋ѷی㩹ⶩ㦔欕易Ⰸ嘦⼦滕ㆺ紾湋䆛඗携ј備÷旑Ჾ噣瞮屹㴻㓅䕭öଇ歿⫞᧩嬘㗈Ⱎ᛻ⵔ复㼪狿᲋延ৎ吅瓖䖖猔溻ᵰ᪍⽫淏嚳㌡士㢛㧎㻗曗ᶞ璲⺢丄嚪㙲幉㵪濵斋᢬੏䂾猲滅⌋㧶⭐♠Ī嶤㷂笱儓⑌㚡儺浟料擮⇁哈㝇䱪彆〠͢䤓⅝4䙆䰣Ẻ㟨揙悔᱖婍㈾扝䎔㔲எ㟤䵙ᬾ㽌⢊㌻屗ⴘ笺梨⎊䁎禲ᬢ㜞価娄㤦犭瘃乖ギ㥾ⵐ䒋䛢嵯Ꮃ䈀Ŧё㩜瞉泚䕗䪎烾㢪焽戬oࡃとĘ䓜ૼ甤ಠ琡〡ޡ燜总根ᐯ惾䇒䈄䄌䋼礘ᛀ㳑公☧卜桮⠯䷯ᭂ㚬乒帄㩠ᘭ暻盇㒌↹摚஝⡺樋W䂀␅㛦絭糑壖亍⍦槝5砫䑗࠾ნℹ宂ంᓭ壨ୗ֢咸䧳㎋⠻䑎䣉㠂浦䆓㊜ᷭ璽撡⺏婢秕儧曼偟ᮄ㚴ⴥ宅㍶慍硻⹶咷竿◐坱ؠᡉ⍃暱䶯⯱乖罩妫嵠皏⫼㧛⮞桝⷗ᯱႈ侳ᬚˠᇁ䓠巗庎糹ҭ殘擳ᘈ፴㜆澄瘴㑖杁旻՗ᛡ倡⧞䎉ᜑ䖭ᬯ㚧䅵᳋㾆撍嫻ᤠⶍ狡燙樣曨⒆䉊偡消䍌̦愍筻⏗㮌仼מ᎜眕燠ᡭ粧䃩崃啩┽揻梆੉㔧ت簱ᜉ⨄學ⱝ˚ᡇ㱊盭啻杰㾏ᔃ緐殓㜔笍尛㝢ₕ庇㼮戭䩣庂泎䧿揔␵ɆdᎨ㜅ഓ塇ノ嬘ࣛ䊖䙌曾墮ត༙ᶥ宴矞泍库㝮掍奻嶰䴏䇻⨫ޟ朄榮㯉♄湐喷㙮澽䈳篦㩍璆ᯛ极⺠ᒇ⏉䅆沁徃㖥国浳秗ᾍ᛾叜垎圊帍⃮ᛦ挐Ґᝈᣰൈῡ彁眺㉗暐戢䘕㈟㛕汰䋺࿜ᦽ溳ࡰ畁፦䏝琿⠼禯ᄉ矟ϧ婯㗂ᰐ᪛傰窠䥧柛洬挹㷞⤅䃭䖋屢ຜ፵䷀笗塁௾㑏'㑚㷌㭱䄁汒忷㓧⤽挪ភ眎燸刨ណ䛼凡笨å渄䞛㥎浭毻禃挌柸叕箙㛼ⶵ㰟㜝溬ҠŌ࡝䢛⽠㟯猸䟜⡃औ㸉ᵿ⟳涣彯㤮緝滛牖枏哮幘徕໵渓㯸䚿澃塷⨀ၝ炛䄰༌廾䯜椫绮綿篡㘵泏崗㛞篽䜛絧潀Ͼ律ሣᇣ篜枯浧嵆໌㖽四!勑Ƃʲδʀເ≠㥡⤢ሠ䨣倬廧债⡆䄔濤֔㏪ࣝ筛ㅗᴎ෼攄Ę䁎緿笨㛧洁ᾀ秡璠˚ఠ媮哾䷝䒈∗ช䍺恝消䕇㟈ϰ㑈列檭⍠帮椪绣ⷍ㭱㛫澿Πಃኰ■᜖婀c䨯℞琶嶭⁴䅀↷孱ତਨ㪛ᷖ箍㗹粭侔ረ焄䢪⛀ǪΜپ毨ⱻའؾ坡‥压⼆Ў筩⚚湃墟㣢屣棢ⵡ稾忻䩞ᄁ⻑傈䝂໐䰠㱠ಱ歱䋛Ṗ刽⧹䢛ँ澢䏦宨籛჈㭏㑀ð㧞䬗樿叾梛儎ᇦ䎻j㛢濇婐犁熐ڧⵠ倡㯼岥吴众⏋ݖȚᴔ㺈Ⳋ၃䭧傰㸼䂢增श戈⒓ޚ冢淸㭏㰲ϝ缐ᔮḽ㱚毕ᤝ栣␔筁ྏ澤㦀翾獇♧ጇㄾ䟸䗛ᝬ燢嵊繩兲ṩ᮴㞑扣嶹岯皎摜ᒞఱ∔仲䞪⟊ᷙ崈素҃嚨⦮㝡㗾ࠬ㐮桃淪⁺䟳滥岤ᣱ秃灇ဠ甿ണ梟焍凭㸔篶โ⏇壞࿌୽垳Ⳁ昌๚を䪏弄⏬仯ຂᲯ徨玤稃䋚䮀庁翺ᏟᾋֳᎯ嬧♬㈠䜢Єᴤէ䰡䃃䀣㘤ḵ棷ْ 兕ĀõI櫃嬰䈠䒡䕚昡ᔎ3炉⠀ᆅᴪ㲠֠ዠ܀䕯憣䕛ㄮⰭ⨆ؐܰ皇೗ḯ㭴擐៧翰ᚼ搤ᰄ㐮ሊ傀㬴<ᷚ㱛㧶斐͛乪ᄣ禤渨箘੊᎑ྉ೽΂ۘැᣐ䧠ߠ宦玦8堹8盽潭ق洈ᗐ⿀㈠业Ⴁ䠭嘷㑙碖ਖ਼伀èݞธኘ㷐ࠠ䚡䠣権〴ш慆䝩人Ỷ㿌繀ᅩ攀ϡၢⳠ䒠ҝ姹?⁽伕䅃܀ӿ哸ᬰ渡ၡ瞠㒛洂樾懩朦䇇Ὦޑ䎌Ẕᒇ尰正՜☧䴔㡃䢉ࠅ監ⳗᲔ筄ᒝ繜ᄠ嵃績ⱟ䴍姥呋⁞䅧ᷮՔॹ竓䎇໮嚠䝜妤␮秧珋⃌睵Ȱ䂠জ罄݇淮ᝣ䀠ᬦ崖⍓標㯩佽涻۬ƹ烘㢠䇯᱁䍝䄢〪⋪ᐈ⠝仱•Ṣ燀㌊ᨷỰᩀ䬻Қ㮗圌ථ❏眑ϠȎ㝈犫䋚烡䐢⣙㊕លःఆᜪ皙᷀Є簹狃囇ᅯ窾൞ᑬ厝⨏௡➄5᱕T糉棳櫇Ͱ㊾gটᔘ⁆偝❲⺤强㾲爊ྒྷ妀Ϯ㈡ⵛ#㔛燶䦩䀾亁涚㮔琉缙桠἗䰼෽㲝䗠䯷೹ℬ崴㻂眠ᚫ丳❎庀ᓾ弦㸱弛䢆ᜯล⺃怒義樠ܷ俗䚾Ⱔ┯࠰栳⁑䇡仿䉸٨ȡ濴㞇䯡竢凢熓挘䡂䯙➻佥Ὡ㫉Ђᢠǈ焷嶢値⥛ഉ砠䎥វ⹄彙㮔ɵ水Ⓡ槯埡〥ᖑ⨦嗹Ⱊ场个嶊㨶㻅晫煤፮ൽᓟ縣唍◫⮭ធ⿅ᾉ㯨翙紘◇坎䙿ਗ਼潚㌅仱淫᠊盭ù㵂炮礃睛烏ž⋞㖐㌝㗧䯏ខ⻘䁥㿂盔歈‸娗∽棟㤬笂伎⮸ㄜ伦嵕㺄筕璋筷兏祾᫞⦖ᘩ⨗⯑堒⸦庣㪺竅纍䑗㛏獾䵙榟㔒痱⎷⟲㫞䆹㻷ㆅ杸歞㽯㙿䥚䅖斉瘛㨔㟖俎崫姢㙭朽媨緑僃˞㷚攝ምᯊ栁䃂嶒㻎՘᮫矷ㅏռ㣜⎒唄◶౭✲⾦尣㲦秅砻壗敏卼ᇝ㖒唜㘂氛ᯚ⹶怉㭺熭獽乗䰯㭿ⱼ᎘㬗廩᯸ᮌ漹屽㳶祭橈෷寖䜛姘㶒焌I䑆㟌㙹徂ᰣԍ秋啳⿎桃租熟笈⸌䮱㜳⸥屫㠮甭晻濷㦏烾ӜΜ䜌ع吅埋⿍ᶋ㳾㑨砸㦷ⷎ噿盚᎘ڐ⍗ᷧ㞨⁘屳㩭֍窻晛̎佮糜㶕ⴖ+比䟸䝀ɐ䁇؍枻幷妎䕼揚䮝䀪⨈寨矲⅛嵃㼺猭犋盇椎⍽㯞⮖礋刺寄瞎⾍ẃ㥒纽眻暗㷎Ⲭໜ⣖⌑༉ᮺ眤熫峜Ӹඍ白⎗嬎ଋ䂦㮕ᙕ䗼凓瞾滙廜䖎短搻䤗曎懽ǝ瞛ܒ☄寡矰澝徫㾶灝楻嚷⨏什柘殜伞㸖對垘滓巏㧮煦懫挪氏罾摙ថ㼌差⇤࿱㙼ᾦ݌ॽ樍䯗䰎㡬怦愗7Ўฏ㝵䇻師㱶砽柛炗⇏惿⢟ޖ缄㷪䯽✪漆幯㱷㵝活䗗捏᭽៝殟䜅ⱡ宭睧「従幁穣暳䍧匎㰾ㇼ䤟㜙僞倣塌⼇濄㹱煖氣䱷㣎ॽዟ斒䬍ᗢЕ梹⻐ǉǪ羝査搗Ə俾ᢛ喐✲峵Ⰲ⃝⸪澵㫍ॣ曧峷ᆏܥ㫟撦㸬䨿⯗ྜྷ湟峟㮮籝摛怗爎忼ᛚĞ㔏◾簃ख作ۦ~翣杻价ℿ൙絛傤㡋᧥⠰栙ᅃᶰҬ熹ٓ夠በ䣠፞瓃̈㻻硭ᄉ倆湔䈴籹搫䍯䋯妾䱥᚞ⴚ䠳珝桍倆湉媌祘࿇兀矮ᶿ䝛憙紏姼琖杝乧Ữ㩢穙爍䅘㯯獜ݜⴘ崎桌࢏ュẳ೤籮瞹惨∳✆対惸椟ᮞᐌ䟋䠒拮㴃庼௠᧫䡷䱗㌉溜玓߹ᡖ䞸đ⼲嶫癪秈ყ䒨挾䎾䲟灠樢揥߀伾ὦ巸碮㭢立羯᜿絼翟䪙؋巷䟺फ़ữ͘箔ଃ溔┯儏౟◞ㄞ਌㸇箠࿱Ộ㼠稁瘣揜㷇Q嘠丗珘尥ᏺ㯔佰ί嶄笀γ桓纯Ἆ憽㰩洓椶ᨙ⟂₵ẳ᳆㩌ڹ縫䍯岾汀㪚庑䀭叻ࢆ侅侨v㦪չ矇揻囮͝墤⧜ᨍ秴枥侹⽆㲞㺹粋惷糯৯歟᚟庝ᨊ㧡᱅杻Ẫ㳮ì䳾珓廀粖硿啘匛ਝⷽឺ⡲აҵ䑖瞅濝孋ឿ替⦟澛瀰縜墨潵潢₶Ջ㤓槽庬⓿Ჽ庚䪦؄ਜ਼䠟㜤忛巤㯁繍憧䜯瀎噝ۘ䔚☖☇ޤ着 䀌耕烫桗䐯佮⯿痟窕昌硞➢ᐁ佷Ჴ稵禠ˇ抇嵿拞㲤䬔琺⯳⟙⾻䛸≊綵箹敷嫏ݡ喽墧欐共娎堆杺怆溬紌獓椸᠇ㆿ㡿瞙ഛ㘁㐝埩俋 ᵌ稉৓斓䃏差䭼䂜㜘พ琿珇瀠⼺⅒ỽ珻炫䶓橇ୁ檘!႗溦ᭈ㵀曐㡽⶞ᬚ䌎Z஺獄⽤㴻㼤㼣獇㪏≠᝞傛䤓䢝ߣక怭✋幜㼒羧枤⸻次⪾拜紛切珯៴堉⻴悸绪繤Ყ亏ࡾ秝Ӟ䌙⬓జ᠌⾨快㸝㹊稃柛瞯᥎烞櫙挔⸌ฟ簊澅弑㹶礩獻画屯帾皽瓞ᚗ戅䰄ߖ漤湛㻶㼅瑀Ջ䅯廾˟ᡰ༟ഘ㯢䕱瀆懧㲆㷺͋秇糏㧿䫝㪚ሬ帓⯽㐞伻忷㴬稝炋瓷减⇮⛝ྛⴞ㘚秸琓漫亍㵾绕箛禓盯᝾拡灢ᖒ樇؍㠛⠊㽀ウ繆犧涵侧ɞ⹽⎚厝䐖⺾⿲Ἢ㠉㹴稤硧瑋摻૟䖡⬞⿑程現䞣ᾟ 縢絎ఫ糧潇ࠏ㧞Ԛ䌞⬞搌ះཛྷ㼊帤羞犫椻婏仏⊜䜟ਗ搏௩㟸督溱㷣㮁絇榧粗╟櫿殙Ĕ㴙槫㞬矾俹㼉簬痻烯侏繾ঞ֛ᔘḄ⯥倊俉伊㵪糬畛睓掿⋮ᵞឞ甞嘅㯦㶯ὅ曜縊縓盹翯琿䃟㞾඙ؑࠌ៾瞫澰翂翣篈➛繏嬇ⶀᮿÞ欨縕⸝吝彧ᾀ㶽弇㝷繑儐䱞㇝傘槜⠊堉簈ć澧吰竄寲ᴋ翷棎ᒜ璞紟䌖䠟柿䎌ᄸ綸纃綻栋䓿癞Μ⫙⊜ᰏ搜瀑彯湥绂縳纫皏擟¿㣝ʟ挚⸂ḛ篶ན⸴縠稕翓瞏緇⚞᪝ᑱ㺯⤋㘋㠃怍忒㸉罛篫猊ᗿ㒞甩䴚༕⨊栍⟄朳彾翔羛獛慷柿׾⺜窙嚒ࠇⰗ俕濛忦㲾粧耇稿泯㏾囝ሙⴞ఍㏲ῧ〗忎羡㟥ཪ᷷瑈埠廜眠ण徃㡗M恸ī纠㭏煸࣓尠猟⦟㜝⣝?࿶⿼矔ᗣ㻳粭睝攧祟拞營尘✜桧爯摻№䇊絜羶ᡟ碟噧ᜎ㶞ⲛ瘑尕縄倞瞱ứ㴲磍牫板祏㓟䪝⎞㌔典ቋ᠍ῢῷ庩廫煸涵䔟瓗剝㰙冑⠜㿰翱宯⹥ᱢ䎠জᕧ毷᪎倝毻ᄘ᠕㟵߁ᾥ廢㸈㸇絢㶟糕緸㶶綕糗粖籴綗緀㱙)編峈汙ᶿ絿縙硴粪糎㷹ᵟ籿粑淪㱨òᦄ䈒米㶩洔ㄐɘᵪ糥䇇継嶇糸縚紅簠͠ʶ籇嶄絵縄縓㴴粿㳉㵛絴緵岲㶭紞෭粉䲷崙Ĥ΁粷岳絤̙ȏᲷ巸Ⅻ䂳ₑ峋碑䴄ͤʖ㴅ŧ巶粷崪㲷嶰Е㲑嶰ɀĪ䈄͢∂䂝ąƔά̀ŬȬˡґ屬̅ó籜䂑巽䂑巘,ʬκ࢝Ǽ̴ͤ䱜˔⇌̜ΩǠ紀ôμ尯絍絹秅䐣ᶒ㶞㵣ḍ綽㴽絪㳸䆥㰴搾糽粌絇㷝籫ᱞ糒͚㵵㲞糼綣簡籿ᴦ㷣紭㷡粛ᴯ㸛᱆㱍㷢簳終絏㶳総㱖㴂簲Β䇑緘㴔崘͒粰絣㶭峈注ȨɹⅨ簪緘ɐʎ涅椦Ɉʑ淘Ñ洰䅧絳㷌ↆȾ渆͞岟縘綱㶅糆綈㴠Ϋ㶠ɶ籖˶緕緸̀Ћ絠㷘Η簤Ϥͤ̾絤ɝ䄘䲑巫àȄ⁊岑峵嵤ȼɴˡᷢ̕嵂Ȱɮ㳈涶Ϋ᱐緰͎㱆Ѕ䒡ͬₑ涰Ξ᷺↨˹ᴔめδᴞᳶʇ緡㶥紈ϖȸ̮΢㱮ɕ籸㳸ϵ籱嵘ϗ籎ϩ䴤㴀Оή屈岿綁ɡ̪糡΄清䒱Ѝê᰸岘⁘‶ɨό⇘⃀ř̺糹糈籙綍紈粬㶙粡㲸絡㳱͸籑ɖ絘緥籄ⴆ綵籒䃀Úᵣ᱔〸⅁Է紟綃巆紴Ϛ峤綵粕˵籀БΩ㱔ˋ㵖籵嵚π̪縖㱒絎˗洼͢↭ೕ಑嵝₷尾⃦͢粷帓ᵼͤシ嶗㷤̛ᲄϰ慤̆㷽˔籂ɵ䗅䖴䂔ᅯḌ沑©ýˬᇅ䄵ᵼ㷱粧淘Ťㅋ䁫䃦Łขŕయģ͌䷗Ǩ䂦ᴀĲ䅩\"涒䇤渃ɻ䴓淍糮紒㱎紙㳺σᶽ縎絽綀峧㶾絝紌糾緒Ν粼糞紣綞緼緕㲡糗㶪͡粯㱊ȯ㳁粊΁絃紳糯㱳簺θ⡱籛Ϸᵠ嵑粗ᴖ㱠㴽Τ⥟㴂̛㷝䂃⁭涖䇇㵠巊⃷ൻçВύ僉Ϥ㶀涙Й˰ȹː結̔ㇿ͇泶䲏ℿ›縁ϲᴠ䐊簦ᵱψϱʅ絑Υ岖̸Жɸ͕紩˭Ωʑ絩ˎ帖㴑籖嵔綺ਗ㴢Σ汰⇬シ嶭ƃ沑峦Ტ᲼̭ǝ˦䰬˃展ഊⅢιᲑ岱⁴̀䇔͌ƹ恘䌔̳ᱨ䍥㲷嵪㵔ɓ粑嶭l絸䏤䍢⅃̪ͤʣͣʑ峊Ȥ㷲㴀λʂΈ粬簽縛㶎緬粛ʊ㱒˝粵㲏ͺ㸝籫ᷞ絼籕㲪ˇʯ㶡綇Ƀ簢絊ʷ˃籷ɂ粏㰱粺ʂ糗ͺɃ᱓緥δ̇ᱝ㴓縐䌋籩ϵ巐䎣㶚ͯ紓嶀泠䉩縉˦̹ɑ沒ಂ䏉糶䰿℉綻೴㷑ೲ䊏嵓㰼津κ粈絺絥ȡ㶜䋒帙糅ˀ䊅ʀ䌅̦粁㴵ʵ簱㷅緌㳖̀䉚尭Μ㳑㳦籵絕粸˂㵷綟巷紑˰䎍·嵐䊯ͬ∘˾䀴䍤Н͢℺㲜˺㲄ˋ絤Ȥ䊑峔˶䊘䍢₤䍼Є䌺ඖ䋦䷄ȴ䌮䌆䏣ʴ䌑嶺ঝʑ屘⃀Ǉńゃ̺㣂͛㵻̍絷Თͬ緔䉽糥㶛ό縛Ό糸∌粬䍻ŧȣ粿ʣ絷㱣緇ʜ綌䏪ηˊ˭㲁緄䍷͗ʇ᷼䍳緗Ϝ䌽粲縗ͳZ͉㳴籆䊚ɯ类籺⃹ⷒ䐞峩粏粛糐壩䍐㵻泴ℳŉƈ䁗\\䁠䋽帉䋉¹䉉y䏟緅ʥ緊䎷粈㷑̶細䏭˷絍ɗ綦䌑䌍˩ͳ尸䷎˝δ䁞̼Ӭ䎤䉐Ǡ籼͢℮ැ䊷巒⃘╫䆭慬ᶘ䏚㱖䏑嵆ᷞΫ泝汌惐הʭ祌ũeᲠ粍ÖᲖ䏟Ხ䋽䋄䎮䍜˝䌞ොϤ̝䊞ɒ㵙ᘀλ紀㷙汙䌹䎹䈩ᵟЂ䏟ϡɩ汃䋙䋸㲳೶䴧緲䏿൒䌅ೳ䊒䏹ᑸ縙䎺䎀䊥䋥䌖̥䍖綖˃居䊦䋖籢䍦䉳嵽᷽ᵢ↰ϑ洄䉝䏝䍻䊮糶䐌ℱ₴ˀ䅛䋘䆬ᶔ洯簾䉿ˣ㶀淓䊰㱎᷃㵉䊟ό⇧䎉䋔ⅇƘÙȱόℷ䏻䳈˻嶈Πʣ巫䊷糍̩㱭ɰ䎸͗糮̗岽ɤ˝̳Ę䊑嵵䋎䏀Ə䍢⁰ℋ᳁͏䌿 搳ಜͮ䊑嵞ϔ̻絤̸䉕Ƹ䐈䌳㳁ᴙǷű₷岏䐜͓ʼΠ⍻洕₻浳汶䊏ū䀨撻帀⋔⇗泰⎜͐⎷帎䎣䉧䐚Ϗ೷䌂䋎尲䈿೐奨∵梘䷻ǳ䌱下崅ඈ≙岓䐊㤓䎟絆絺䎫䋄絫䈯䎗䏴ήʩϋ䏰䊅䏶岽˭䎺৶䈽巨䲄䉌䉻䍿᷽䈴⊣䎧c䉂䎩䍰籀妸⊫嵡̃䊹ː壔∤尵桯⁯Ż∈⋆洸⊐䶬⋀Ŭ⊸嵸⏙̇᷶綘∫㷘⌗䍅䌯䌦䊤⊍υ䎋䏠㴅䋎͛䋱紛䉰Ǜ䉘↛䉼ᵌƢ沑嶂䆱⇀∴⥀1᷂⌄⏂⎭ൿ籲⋄⍉ͣ䌩綀淌⎌⏔⋟ϛ粇䎺→␕ℴ㳐⊿緘Ƣ⃹䌈届⎶౗䎚糗䎼⊗䈰䎼∮̄絜⍰䎤≦䏮ˤ⏖渗綫浗ත䊜˓ᳵ䉞̿ᵭ䈶䋂⏃Ξ΃ʨ⊒粉̳ąŊ⋨⏼屈≍淌↰ζ⌹Ჿ縟ᵏ䶷䏲ᶰΖ⍙䵀䍗䎅ʺ␀䊑ͭί䐚䉋䌤⍚⏜⎝㶜⊉㴔峢䌮紗䴝̦⍝䊏Ხ䏞≮䏦⌆䐕₲⎿Ბ尦㸄⍤̴䋈䌂∢П䎢ʠ≰⌰䁐ǰ⍌氱⊐⎖ᵤμɃέƊ䶬ᷘā⇤ϑ⋠Ƒ␑⌣䉴䍙㲍綾䋯̪㱑䋔䎲̎絲Δ䊾籝紞䐆䌬䊝粧洝綒͵䉇͌䍜緌䊇ͻᴌ䈷ʢ緊ʼ䌱䉼䏇᱄̍㶱䍞ʉ⌲籑籥ᱲ綑䌾∽᲍½ᱯ᷑惯ᶽ⁏ᶗʗ㷄ɱ䈿ᷬ䎿ᷜ絯㷟ᶛ᳭⎟ᱯ̠峖ℵ⋑䏠崋̊ࣀ屫䷥㴰屾細嶥⎀縀緧᱃䳐崖ಐ嶃絙糷ğ㴝⌰粩䋣䈶⋘䊮⍩粔〉␃䌱ʖ≟㴖⏖⌶⎀䆘世∻尳⋳≮∺⋮␗䉼⊎⋼⋋䐘⋠ͥ䋅䉵⋯䋾␚⍡淏䅤˨䏆⌖䎞∮䏻䏭⊴⎺঄䊼ɦ恃̈䉑⌬ɃȢ䊧䌨⋒⌰Ϗമ⏐Ǭ䱶⍍嶔⌲䊯嵓⏧⏪紟䋿経⍑泚ᶻ嶏峓㴙䉘≺䊫䈫⎑ʤ⎫⊯䌚䋚⊜⊚⌋䋑帟䋛Ⅱ⌋∔䴾ʿð¦Ნ͒崢͉䄢ⵤ഻̮浿⋄⌐䋋䲷崌ʈ䅤Ο⌿␟⍌ʶ⋠Æ∮䌻⊢₝䊼㳰©⊢䊷峵帕䎭Ĺ™̓ᴰ掰拞ʱ␚ᱰ抇ı 䍀⎛⊷尠≢θ嶡⌂⋡⍽䍻⍀掻⏽粄̶䍸䉦⍼͠掄≽Ɏ䎀⌻䋢Ћ⍒⋴⏣⋈泐扇⏏絜嶏籩汷⊑泷Ǭ⌽淙κ⃤搌⏙屗⊑͘⏗≭Κ䉷籜⍋䋜⌯˘Κ␜⎩ƱϺ⃾ϴᵤ䋰XℭąĔ䴢ϐ⏢⎺ࢮැ扐ż䀫ಷ嶳ᴻ沣沬揟⌢≶䏏䋖䏀ȌО⊻⍈扻⊎ʺᲨ㲉⃠:᲼ͦ㶴˝ͼ䄕䁸拔₍ǎ䌴䵕䏠拃ϝ䉀搐⊆⎧䊧∡̼嵒䁛編⋇⍈⎟ʒ搛簫淜䀳೉䈁⌷⊨糉ᒽᵝ䄗硊捘崼⌺⌓⎺⍎⎴抄絼∤⏠ώ⊯⏫⊀ϖ氨昈ᴒၝȳౢȬ綨ᄾϐĭ礒⇏⍽ʋ≞␍浸䊋綶䌝ɦ挱⇭㰸䏶ಬ淡≣λ≄ʄȸ揭䍌拐≜拦䲸抶䎭ǜ抜ʋ縌Ȯ拦丛⊣ϛ␐抌͘捷嵴⋣⏒⋈沊拪招Ȋ掰㳇䌤拉䌔マ揺ᱬ拪⏝Ǽ䆢䆹᷊⊐䱹䍁打㶓䌺掓≢㱺扥䍺⊰䈩ɚ⏚戾␕級揔抑Ხ掛‬捎ↆѰ⏚ᳰƤŕ⳧⋠拔↌拔ↁ挢̎䉈挢̯㴢ϻ⌮括Ɂ捆⍙执糵䐕䎦⍬ʹ挆䌫ḙ挙抓⅔͖䎺ॶ䉙技ȉKḈ挥挅扭䏄≬掅搅抝͛⊷嵋Ȧ拆౜ᶄ˯᰼扃䉁⋀扨捍䍀ḍ¶⍤ɉ;挆⋯綀涁托崞揦̔⌔〽挬⌾巘巳⌈嵝揓⊈ʱ搓㱱捵糺拫䍠ȯ≴揑挋㷰ː䍝揤∿⊧ᴢɨ$䄢ϒ䄙∏⍔ʈ䅿ëᲥ抴㴭ľ涬ᳯ䲆掺ঀ䄒⃮絀∫扐扞ϗЖ拋⋔⇹才緲掣䍴䐔緛㷻̅⊎紉⊔䋞䌔䎞䍒˹⎧ə⎡䍬䏧̪ϡ䎇ͣ粌䌥⊁䊼䌁䎯㵢緥␊ͼ䈭⏅⌷掅⏯ͻĠ抵㲶扅䆢䉤⌯ᲃ掮㷉ʰʝ抃䌒掃≽扖⍝戴淁☎ᶹ尹終淏拨粺緈絙粪䏙籒居Ϫ䋽ı戥䋍Ѕȼ㷘糅線䊟掱搅粆紭ʵ̺䊠ባ嶣挘⍣捑振≃捔捯⌷巆䍔̸⇣Ú岎̞†䆳掭战䅐ሼ扤挝ɿ∍7⅕Ǿ嵋搎㴳Ģϼ䕚慀⋸捡洉抽籃Ж䋈挜挋挞ೀ挖捩⊍捒振掱氿捦ͯ揇䌃⏌₰䐶崻䋵⎯᳝抉峄Ꮗᵹ籉ǹ籺籣᳿戸籟扡㳟挄押⎟掊䊴捫⍴挎⋑扔扐䏼峐䌄ፆ䉄≛䎴␖岻扥ɔ䋾䎸ቛ捞䉧㷞䏽綕㰧О䊧ɲ簫ᱬ䌒ʷ㱌䍧拌䍪ɡ粥⎁䌼䌇搃綺˂統䊅⏱䋷拓ȣǑ䍇涬።䏬ጒ惃⊠嶍≑縍≏ʽ⍦ࡽ⏌〰岮ᆍ拂䊰˲ኤ፶␒揶⎺⇐䌤ᴐ揁拉ᑒ簥̴እδሬ㷺絪䋚簥糔ኺ拣巁㴔ዱ扚扫⌦ያ⊑損Ϧ䊔䂐䐅䊘ው緩≻΂Ќዻ揾䊼Ꮫ˛抹⏼ቹ∡䏹⎬䋙⎧戢ᐞ粢ፗ㳁䍇拡糢ኃ綷Ї拂ጺͥ⋱䋜䐂ዪ㦲糑籲ቻ䶯͵楯ɔ䈽⍏Ι淏ϖኳᲇØᶼ粿χ偪፻綀沺ቯ捊ዯ揇␅䑒簵榫紐㱏嵓䊁折ȁ搊㧨籺ሪ䉿扴ቚᐗ㳚ቊ䍮⎠ᎌ㶔Ꭻ⊀በ͎⋣揺捦ፃ揦ጲ㱱዆ሢ≾掆Ꮒλ拻Ђʶጼጃᶼፌ絼ᐔ䌧Βʒ̛挜ሪЖዷ㷧戥⌕⍮Ꮗ揢ሱ䍂ቜ䊷掯㶎ኽ㷹ጊ㲕⌝⎖䁗捪䊗揚␁ጒ愳ϯᵟ᷷搃挩䎋̚І⋈沕ቊፇ⋁ሪ揌ₕᎳ⋘䋫᱅䇿⍊把粇⌶⌽኏ⅰȴፈ絑ብʹቚ糪䉔ᏸ␄拗⎘粦፩ዺ⍸ЀᏣ掾ቯ⌜⏂䳘ዀ拸䍀≞岆ጞ̘፿ʰʿ籝ᎽቁውቤᏯ把Ꮣኀ䇿⊈⊃ⁿ䈺ኒ಑恿䋔㸒䎿挝ኑጙ粣Ꮯ戫䊊䏱揀ᐔᐗ⏃ፉኚ拦ዦȽȩ䊽̔拖䍤ε掔䵤ϫ¸ይ䳡沑屜҇ጹፂΌፉ⌶ᐎኲ͙፶ቼᏛ掹⎛搇㸛抖ጥᏙ≧戮ጙ⎢Ꮑ䍅።粇戣⍯㵍㳎ዼ䊎ᎂጎቬ簾ኲዕᎯ⍾ቒፎ絞ጒ᎗ቲ綕㸞ቋ紿ϧ↪ቓ፧䋈淋፶̓ሤ掃㸔⏫ᐆ˦汍ፋᎅ椅按Ꮊኝᐋፉ␝ፚፅ͔ፊ䐓䌝崫䋣ኗ⋎⌯⋛ዴ搎⎃ር糚̉ኽɍ፡⏟ī揷ⁿ䏨䌚悂拽Đ⊿cp⎨Ř剅捌፾䌨揷Í掴䍾抷ሶፎ簼ዷቲϠòʙኛ戬䊟ሥኟጯብቁ䐙⎮ቅᐇˮᎢ籎ᎅዷ̱簿ኵᐎንኵ㵢緓ƀ䁝緬厵␖㲕፵ĕᏉ汰厨姬叢䏾控⌸⦰剫縘搞揀历洍ዶ䵋緗扽ዧ糐娜占ᷝኴጪ䏑ዥΑᏐ厣ᏔጚᎩቺ⌓⍃Ꮀ䏛ᏍɈ厑搋䍜ˎ掋紨搉⋼挤䋋戵捆⏼拧ᐜϫ搀手ǓƎ户䏊厸ሪ变ı℈拖䊍:吆䐊勲ᠩ扢捎掘剶䋘䊈挔˘䍙⊣ɣ¦ᴐ⊝f卪浼̅Þ捳ጺෆ卪掆卸折剝ɱጅ?䍩൶卟␉捶副r䂷嵎汶抄⏔ɘ掺৖఩挕₉⁏䉝Μ粑岭ň䋄䋮揎剜籚劆䏗㶬ᷘ卾厾吚厫泾厖匐␀N搝‧≴⍤单⃀ƂƜÚ↶ౢ厕ቻ捠Ċ㱢卵⋊卬᳐ⱽ⇫粱匾汱劁南抒厯Ꮣ᳗捺⃷㶥㱶ጌ⅔䋥䅥㵗ኗሼ粗ᰯ捓Ꮟಁ卍ዀ劤挔め匁᎜細割污糢卺ቂ叺ዂ劻Ꮪ綐南∨吚ቩ፛ጀየ劬ጕ緉ᎅ䏵䑘ቭ⏖挴⊜ʸ匿䉸劤勹㷌ⴾ䉉⋤卻捷ዛȹ⋶ቅ㴄匙ጥጴ匡ᐜጞ絥ፁ䋪ϯኁ絏ኔ劏ጅዅ∵ሬ右糷᳠汭ፂ䍡Ꮽቡ籉䈡抪⏭悟㲈⌑⊏搐㲱ዉᐬБ⎋ቑᏰ厂͐参卟掂厚ኩᏻአɦሬዚ戰Ᏺ劗緩䳬券勸匃扂揎叞፸䉵勅抭礎˵判化努厈揉掇㱘ᰢ䊌扐括Γ索ν౞原䍛卤䊑⍃匢ύ捕卡努䉷኿ፄ吉⏄匹⊭受ᐄ叉刧掜Ꮄ卍却卯ቮፔ勅Ꮾዥ⎔厱䎽剗ɷ挂኿ጓ剌刱峗»匭ጜ䉓浝㲢䉝匕浭ግ拠剣卜厽揁ᐔ␏匹ᲇŁᴘ䱙叹᳿剟匿挋Ꭵɐ医Ᏼጥ利፻፫䍥匲叼⍨匬ዓ叅劰ፉ帖㰠䇽ȉ዆䈻䊫捊卫拈䎲ḓ功䐒压匣䍡洧㱬Ǫ嶂Ƭ採劰Õ吆Ᏼ䏤叹ዧ卛捉勇剖ዉ匡䊜᎖፡䊙⌢ቯኮኍ卷剏Ꮕጃ紽匔劂᎗匿Ꮞ糌剠㲰㊻緘扞执⊟剚ᵀ勜厹剖⌄㐗社峿別⇚㳟匱ϴ㉉緙厝ጠ㐙厠㏚እ剣ብ刲卺揥叩፲刯䌰ቬᐃዯ∵䏟䌪匮戥扇቏ȓ刧右Ꮔ㍼卒㤭秭硔㈿勶∻岔㍇䂍浏ე㏌⇋浱ቬㇱደ删㌃加㍚粂剻ᐐ勻Ꮳዌ㏺⍅厀㋀ʾ⊘ɻ䵄㉰㉧Ჿ䃦叇ƕᱭಣʉ⃱᳦剹Ⅎ扁汐㎊吐ᐓ勖厱絺ϋ措勮䏨㌰ň㋴䎧劈㌕剞䉗Ꮩ዗ኸ㊇剸㈻勸㉍升˘㋣籢዇挘㏷剂ጤ㋗号Ώ፺㌬刿㶃ጪ㎼卝叴⋹ⷂ㊢㋊Ꮡమ㈴沋緰挢匶ɴⳮ㍗ŷ⎒䌂㏢勑ጙ剪䈳去ኚᐝ托籌㍱抲即刦䏒㊃ጀ㐌㎾⏵嵾Ꮒ䷫䰴䋡㋄䉮‴䋁㍼㏺㌋叵勚㊚㉹ቾ䏉∦㉩則匭匛χ剭刴剧Ї化ጷ勧揍匆㎍刼䌶㊅Ꮆ㌷揗勶㍷抿ዑ䋒ኑ䎃᏿ጳ⋟㵟᎒ዏΑ㎏Пሿɡ䊠勏匏涜㉀堡叮㈴㌿劍ዎ㊰抎㊑沌愻浣匱᏿籃厘ↅ㌟劃刲㋙粲㌣በ㊓〈቞㊞㊘⏞㊦቉ዲ刡㍤⍬ቆᎲ㷖汁㍜ˍ㌞ಁ㍜̍㍯ル提㋞Ϭ卦⌁㍸䊺吋揌Ꮪ㊧匁卾䎈㐕剑㈸㋑㍦㊑㎇吗ኴ利㏆㌡糴劘㌗㰶㏔剗卉㍅⍶㌅ᎉ㊜䐉㋗Ჾቭ㉾ጧው⍹㌙㳟቙㏣㌞ᐏʞኧ抡Ꭰ劜㋒挸⢅㉶崮㏍Ꮚጰċ㉄ሧ粞↡Ɏ㍄挰ħ籛㏃吂㋺ዺ粬㎲㌳卲㈤緲㊨剃ጕ㊮͓吞㎒㌃ፆ䊋挩拕Ę剿㴹㴂⊂₴浤ʞↆ䋝㋘扼劋㍒㢛㊋ኽ探㋓䏻㋁ʍ涖᷼䅒=F浂㎺⇒䁝Ǐ㎏㋽泷⌒䍵㈧㎪䊙籾㋕㌝投㍥籒㏳叀㊇㊛ጌ㍭㈼㌱碎㴄䉪㉁⋪㏍硃ˊ㌔᱁⎊㉑⏪厎卪搜㉉Ŝ㎤单剡ቩ䎀洿㉹䊏㉴㵥㍯㊐䴨玿㈮悍沌Ŀḏ㌰Ɖ扵㐛㎙匧㎾㈥剬㍠㋲㏠㍞㊣捒㋃ጞ㍠珓厅匼㎫叿'̈卽㉝㐋剺㏥⃢泳ᎆ≠厨∧沈爻㈫኿匔〸犲ᴗ浛㉷䎺⇲嵰刾㈻ኧ㍕㏸珕㋠㊔዇㎗⍚⎠琔ዠ猒㊽̭Ę厀惽㐐㎥搋卆悱™Γ掄䃬ß䏝㋾掖㊘描ഔ獨犮㌅ෲ嵯屺劄ጹ終琔犙匾㉸珟㋸琑፬獘珬猠爭㊨劭㎌㌤狔揵䕃䷁Ⅺ卜ሱ㈨≴⌐牔⋚ℎ㱴琝卤Ꮊ⅊爸岻碖䄈牐ኀ挸爬猬㍸玬㎲猟㋬琂剌玨剴揌珳厌琇㊪㈽㏤¡⌺೦犝F猗㈢犄㌸⦺珩岃⍴珥㌰Ķ猉屉䌈狲䏪ጛ㋺猲㊬猑ነ剘狧㋘猚獇㌭㊌㌃嶦獈卲Ᏽ⊪㉁⊆䍞⌐䎊劦劦⎼爷ᎃΝ㍹ᐝ㋱㏷ር厣㊞䏑㊪獭匑㍆㎥ጩ㌮ᎆ㋯᎘㌍吘㎧ᵗ勉㍳㌵ዽ剓ᅓ㋦⇓㌇㋢䎉占叏ಖ琎猹匴㌡揌∑珄ዦ汉ºᏖ牉猐挖猂猬牚玧㍾㍬㌂剳史狀㉅劀㎇㍯䋃揭㉌ጾ理搓勺卄牪剋捚㉪版㏞牱㎬粜䌈㋙ᎎɣ㐊㳦㎞፸㈯ዃ㎙⊃㎷剔吃㌁珩㈤㌊˶㏉㋳㌗剓㈵⋓㈯ʓ㍇ᵆኖ㏏勝吐牎淉獆ጩ狥㊻㈿ↁዶ䱕磂犒ౝ牉渂䆢䷒涐ၬŰ⃙䴡汗䶡洙砧ൽ]玧෡䇧榗ඏ䳽Ȗࢳ䰴狭ዒ䷝玩玺⁝珢㌗൝玅栯汌䳊䷣p/䃄䆝狠ȝ猹℣狏䳚:䘀ǋɭ᎙ഓ牥㵩䱙õ೯洂䱆Ȏ⃪理䷙专ಶ䳴狂㊰ᵴ㋖䎭ᷩ洈獇g玐测̋珏厙෧獵ḅ洫爯䈄䁣猲⃛琘䴇牀ȅ氣剗獥泶䴰䁜叔珲ḗ犂㈨䲫犰Ť↻环紆猥㌮怼刣厯犑浠į珑ಿ珒ᶻ獻猱祐ḛéᶩ䊛᳒䵿爣占5棔↿猅ౠଛ㎲䄙⅊Ⅎ䃵ψᰯ䃂䅷嵅ⷔ搊ස̯䲀᳝Ô⇃玔ඈೠ痉㔉疜⧘╃ⱔ冺懨ⱚ浶ԏ⃂泩ൻᶂൠ沑獴擥ᷛ珠ਣ勔↠੠ଈ犴⥰區ு⇐ఉ㱭Ō⵷䰡₇X∂ǘ嵻↣犈䰼攷嶗䵐ᳰఄ璔Ⴔ⣐௿甔ಓ㔨஽冣灨ઋDèక硈ଢ捴屻划ᔉ⸙㊮ᰭ永ఘ䱘௳牭栵栠h㨓狤瘫ᰪዡ尪窍〫਌杬䈪ᠠ∪截㾠⓬橬劕刪嫣ᵁᄡlૌઔ†瘪䨫ℴ᫁క粁嘌㱁妡Უḵ喤㑀᧐㘫婩⬥䑌翭䣅ጬ఼䘪嗌€碓昪斣ส嘪瘪ଈ ̖ոⱵծհ՜Ր؜Ծ׸â֐Âׅ惞֏✏禺盛暡䅀⚁՚ࡵց仦֔׼☦份秕նյԲ䚲䚔㨒䛘㙿ㄠ်Ȩ׺ㆀÏ䂯乚⚦໡լ⛰ἑ჋秩禤䪙ၒb漜☫ժ᧭ါד֓ח爁楙ܒ䘪䙵♫׈傇✊挋ֻա؛䂱ႛՊ䘧׵奌໧ׇօ䄯֝秋㥀䔪璈皔㦰䗘㜊找⃡㚴曛晾⁤ሥ䆱့↭კ嫈䖐皨ןթႬ服偮傅䴐䗆䛢⤆䛂⣁䛹礚紁䘿࣮䃡䁚昰ᛗ㢏ऐ䖸樊糮䙷偭リ̒Bᛌ⨱®穾䂣㓺䃄愕砦䃦籆䀲☲µ晍ᚕ晔䁒ᙌᙕいỐ⃀໠䫜䖱䙧棡䙳梀Ⴜሠျ稸ࡂ䗎༂䖑⚲䕄৏偒䖒䗑*䕄{ㅉ穞ˊ䕤偆ֻ湌ຯ㜓㙹♐䔷֨P䔣暻⚁椪奙ܝ望⛙↮漞䀮戄⛣儎⃩۩ª乇⚆⃋֙祑䗣䃋؊抣䁩傍㚄恩僿稈׎䄞䕝廃֘㥡䕎䔢瑙䘎䕙䕦ሀ拀նህ䔪眊挔偀䊬⛁؆瓈䔠⚒Ջ祷祖秤慈㙯惽祪䌎䔩䊋✌\"㦣䗐䗲㫕䔮紕䕠⚭䖜ĕ䖧暘㦽䖤ჽ祃䘎䕃䕦ᆙ࢔㦢䡏໪䚺¢䀿⚍社⃭䕎ໟဳG⃳䔧䖣מẕ䆅䲙瘿怪ᓧ䕔ڇ㪃稨㋼ً媿㪜ۖ⡹֬ʢ䠺糚粍䂹′Đ჏感䇁凷稂㚇恝䗎幕㦱ℍƋ♯Ĵ㻵؊㧡☨┴癁秛䗖ᛈ䕇 礴㙰h恹✐┴䃀䕭夤☓戂绉怵䕴䬙㧍乵⚈▛䖨糤䖵[暷ၭ䔷䕾䁴╎䁤䗙䃟ڞᠺ䕑д䗡塴䕿偭ピ䗇䄀ᜉ㱫塬䕼╌䕥粌䖯㢼䘂お䖜䗞℈ಢ䗮椚䘛悦䗖㇏偲䗆䘂䀩曒䕬ᜒ䖨⁶䗪䘉檖䖂ۜ┽ࡺ䕧剚䔮䔊▂䔲䕚┲䖦┶䗦╪䖜盐欆▭暘㨇悘┢甌╤◸䚡◖Ԯ⛗מ䗒瑖֎⚏妺⹼ֵဢ؂嚱Ɵ䀱秀q◁Ⳡࣂ暊穊Ծ㪊ԭᛤՏ烄՞㜄պ炴֦ԹЪᙹ⛅ԡ榉╘瘵ց╞䕫兙ڕ▘♑▒⺑☏惋թ╹䗉☙ⁱՃ穀副䔨僙◗㠺ԥ╺՚շ傚ը乴ؓ㙕搵┢瑳ԡ槭╘瘠&⇈થ⇈ᗅ䑅欰㗅ළⷅ昖ᵎ惆欖ⱙ删汅簖扪Ɣ巅䷅⃅㥦⯅ⷅ֔窠㌠㌠戆㶰㰑妔䟅柅爰眙䐠፰塖࿅᠖潉欰翅߅๦䧖埅㮥矅傅ဠ懆搠牀毦癦睥҅ႅ撠᫑ŀ⠠䣥ゅȰ䛅䢅咅潀璅䲅梅濅怠㢅䘴癦㲅෠ʅ䒅⬥犅㒅着䣥ᒅ据ఠ䲅瑦炅ࣅ禂犅⚅䊅ᢅኅ㿅咠撠⺅檅ĉ亅啮暅Ზ犅ැᚅⷆ㚅ᲅ຅纅䦅≠ẅ劅䲼অ䣨䊅璖嗙喅මڅ㗆অ磦種窅ៅ沅⫑Ღ㶅ᝦ䓦溅抅斅ࡌ㎅㋑䎅䇖䋩䐠宅΅ಅ熅೦⎅㟅຅瞅⿅ⵅ␠必⩖彦ↅ桅䄅֔㥠沠㛠庰ఠ礰䔰ⲅ侅ⱌㄅअ愠椅䖅⮅塖ԅ䎐┅԰℅䞅甅䤅攅儅⌠㺰⁌ݐ㠀攅夅ࢅ禂㥠䌅砠挅ұ㠠㌅⊅待墅㔅欅㠠嬅牆܅අ⛹⬅⌅唖㬅紅㗆ἅ砠㌅嚅掅坩䬅圅܅▅ᜅ㺰伅䊜⬥∅笅ⴅ֔㬆྅ଅⱌ嘅ᾅ⨰㏆毦丅渮ĉ嘅ᘅ㘅皅ฅᔅ✅罆帅洅缙暰䒠Ზ獥搅妅ⱌ簅⸅ᝠ喥毦栅縅桅簅֔碠ࠅᎅ妔怅᠅Ӆ检砅Ⰵ嗙怅֔擀⡥榅㈅⃉㴸⠵㐅清羅毦еޅ氅䐠е֔ᤠ吵刅㤅ڤ吵䜅␵幀塖氵⹀〵⛹刵ᕰ䙮㐠䀅爅癮ᨵ‵䢀㥠ਠ宰⪠工㨠⪠䴠⪠๠䅠䘠䅠⢀ᇱص倅䞅䞎Ზ㢠㈮墠煠ਮ猅ᐅ㴸焵䒠䤵椵䈵ࡌ⢅⌠≠⚠≠ ᅂ⁤獋⁠ર䁂⁀ὂ⁬䁂†Iᅀᘧᅀ⟲䠠Ơᅀ⹠ᅀঠᅀ⥀ᅀ ⊱၂倵倲䖍祵倽‱ဠ:䢰Ἱ䢰ᾭ䐠࡭䐠 ୪⌱䊾⋑⋜䋛ࣶዊ⋇໾ⷶ左⋑糅䵞෵ዙ⋋刾䊵秼氿稨䠾㛬໿侨㨨砨䠧䕄>⻩ఫᇢ擷⣬ת栧爨䠬Ⱐ丨㰦怱Ⳃ᳤㏠楊栤⁀㈪ᇳ዁毾㳀ᵅዕ孖幝㠲䠸懲㠵秷˝㳖㛬㋂㋏዆ೋ∬拆砨䠾ီ/ዓ戬ⰵဦ㣊栳戹レ拎㙄 狉వ္❋拘ᓱ拏ഷီᙋ⋂ᠺዓᎭ∶␼㋒是ዋ峋ᑎ㋅狎䷮㋐ᡚ㋖⋄佛狘მዙ樹㋏搱堵㋝㋖怬૗㋚/䑄;㋆䨩య㋜拚簾㛸狙ヴ狙ሴ囤'‸ᓣ㠼ᐲ狅䨺ᙞ拎ᙏ㠨䫊栳⋂ᠴ䫛ᗤ淠ો烘⋝ˑ狊䠥ỿ㠮ज़㓙判罆⊺僢囯㧦份㛷滷僐燱棞旲䧢֭໰㋚Ӕ䓍穕翮䝊⫋㣀䣯⿪Ḻ晄烐㱖Ṇ䀩拧猢໦秽咥ᓚ栨烫栣⠽栧䈽簺样䐰惎೚䩉戵⧳擹Ḥ櫒砬櫊样ြ⠤怸ዕ栠櫚櫘櫕懴м䐷ဥ倹瓕櫊櫈櫌ਲ਼櫒㻬ヂ壤⫋制⫍˕㝖⫖燫⁆⫋⁍罕燡⫅孙⫊囵⫂䀽⫆ᜳ⫋ᇳ㤧⫖⫟櫐櫆櫄樾櫚栢櫌嘰嫘櫘嫜䣻櫉櫅櫒櫂嫈᫕䳹ᅄ'櫜怿⫀᫆櫘᫉Ὗ烘⫂瓊䧡ᫍ狉燰叡瓖嫍䫉泔㫕Ӓ⇹᫉⭝ⷾ䨯位⫇ⱽ㜻᫇㠡夯᫏⫀嫝櫌ਪ嫋櫚Ⱜ嫍櫐᫐瘴櫚嫁櫔㫃㫀竝慜幛櫗
... [46051 more characters cut, run the example to see the whole response]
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
{"type":"response-file-analysis","format":"json","id":"1","results":{"parse":{"files":[{"parsed":"[1,1,1,6,7,0,\"expr\",false,\"x <- 1\"],[1,1,1,1,1,3,\"SYMBOL\",true,\"x\"],[1,1,1,1,3,7,\"expr\",false,\"x\"],[1,3,1,4,2,7,\"LEFT_ASSIGN\",true,\"<-\"],[1,6,1,6,4,5,\"NUM_CONST\",true,\"1\"],[1,6,1,6,5,7,\"expr\",false,\"1\"],[2,1,2,5,16,0,\"expr\",false,\"x + 1\"],[2,1,2,1,10,12,\"SYMBOL\",true,\"x\"],[2,1,2,1,12,16,\"expr\",false,\"x\"],[2,3,2,3,11,16,\"'+'\",true,\"+\"],[2,5,2,5,13,14,\"NUM_CONST\",true,\"1\"],[2,5,2,5,14,16,\"expr\",false,\"1\"]","filePath":"/tmp/tmp-3728861-5bp2kj741gG2-.R"}],".meta":{}},"normalize":{"ast":{"type":"RProject","files":[{"root":{"type":"RExpressionList","children":[{"type":"RBinaryOp","location":[1,3,1,4],"lhs":{"type":"RSymbol","location":[1,1,1,1],"content":"x","lexeme":"x","info":{"fullRange":[1,1,1,1],"adToks":[],"id":0,"parent":2,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-3728861-5bp2kj741gG2-.R"}},"rhs":{"location":[1,6,1,6],"lexeme":"1","info":{"fullRange":[1,6,1,6],"adToks":[],"id":1,"parent":2,"role":"bin-r","index":1,"nest":0,"file":"/tmp/tmp-3728861-5bp2kj741gG2-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,1,1,6],"adToks":[],"id":2,"parent":6,"nest":0,"file":"/tmp/tmp-3728861-5bp2kj741gG2-.R","index":0,"role":"el-c"}},{"type":"RBinaryOp","location":[2,3,2,3],"lhs":{"type":"RSymbol","location":[2,1,2,1],"content":"x","lexeme":"x","info":{"fullRange":[2,1,2,1],"adToks":[],"id":3,"parent":5,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-3728861-5bp2kj741gG2-.R"}},"rhs":{"location":[2,5,2,5],"lexeme":"1","info":{"fullRange":[2,5,2,5],"adToks":[],"id":4,"parent":5,"role":"bin-r","index":1,"nest":0,"file":"/tmp/tmp-3728861-5bp2kj741gG2-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"operator":"+","lexeme":"+","info":{"fullRange":[2,1,2,5],"adToks":[],"id":5,"parent":6,"nest":0,"file":"/tmp/tmp-3728861-5bp2kj741gG2-.R","index":1,"role":"el-c"}}],"info":{"adToks":[],"id":6,"nest":0,"file":"/tmp/tmp-3728861-5bp2kj741gG2-.R","role":"root","index":0}},"filePath":"/tmp/tmp-3728861-5bp2kj741gG2-.R"}],"info":{"id":7}},".meta":{}},"dataflow":{"unknownReferences":[],"in":[{"nodeId":2,"name":"<-","type":2},{"nodeId":5,"name":"+","type":2}],"out":[{"nodeId":0,"name":"x","type":4,"definedAt":2,"value":[1]}],"environment":{"level":0,"current":{"id":1789,"parent":"<BuiltInEnvironment>","memory":[["x",[{"nodeId":0,"name":"x","type":4,"definedAt":2,"value":[1]}]],["#sink:output",[{"nodeId":5,"name":"#sink:output","type":4,"definedAt":5,"cds":[]}]]],"globalEnv":true}},"graph":{"rootVertices":[1,0,2,3,4,5],"vertexInformation":[[1,{"tag":"value","id":1}],[0,{"tag":"vdef","id":0,"source":[1]}],[2,{"tag":"fcall","id":2,"name":"<-","onlyBuiltin":true,"args":[{"nodeId":0,"type":32},{"nodeId":1,"type":32}],"origin":["builtin:assign"]}],[3,{"tag":"use","id":3}],[4,{"tag":"value","id":4}],[5,{"tag":"fcall","id":5,"name":"+","onlyBuiltin":true,"args":[{"nodeId":3,"type":32},{"nodeId":4,"type":32}],"origin":["builtin:d"]}]],"edgeInformation":[[2,[[1,{"types":65}],[0,{"types":72}],["built-in:<-",{"types":5}],[3,{"types":4096}]]],[1,[[0,{"types":4096}]]],[0,[[2,{"types":4098}],[1,{"types":2}]]],[5,[[3,{"types":65}],[4,{"types":65}],["built-in:+",{"types":5}]]],[3,[[0,{"types":1}],[4,{"types":4096}]]],[4,[[5,{"types":4096}]]]],"_unknownSideEffects":[],"_ambientAccess":[[5,{"reads":["#options","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}]]},"entryPoint":2,"cfgEntry":1,"exitPoints":[{"type":0,"nodeId":5}],"hooks":[],".meta":{}}}}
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
{"type":"response-slice","id":"2","results":{"slice":{"timesHitThreshold":0,"result":[3,0,2,1],"slicedFor":[3,3],"freeNames":[],".meta":{}},"reconstruct":{"code":"x <- 1\nx","files":[{"path":"/tmp/tmp-3728861-5bp2kj741gG2-.R","code":"x <- 1\nx"}],"linesWithAutoSelected":0,".meta":{}}}}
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
{"type":"response-file-analysis","format":"json","id":"1","results":{"parse":{"files":[{"parsed":"[1,1,1,15,10,0,\"expr\",false,\"library(ggplot)\"],[1,1,1,7,1,3,\"SYMBOL_FUNCTION_CALL\",true,\"library\"],[1,1,1,7,3,10,\"expr\",false,\"library\"],[1,8,1,8,2,10,\"'('\",true,\"(\"],[1,9,1,14,4,6,\"SYMBOL\",true,\"ggplot\"],[1,9,1,14,6,10,\"expr\",false,\"ggplot\"],[1,15,1,15,5,10,\"')'\",true,\")\"],[2,1,2,14,23,0,\"expr\",false,\"library(dplyr)\"],[2,1,2,7,14,16,\"SYMBOL_FUNCTION_CALL\",true,\"library\"],[2,1,2,7,16,23,\"expr\",false,\"library\"],[2,8,2,8,15,23,\"'('\",true,\"(\"],[2,9,2,13,17,19,\"SYMBOL\",true,\"dplyr\"],[2,9,2,13,19,23,\"expr\",false,\"dplyr\"],[2,14,2,14,18,23,\"')'\",true,\")\"],[3,1,3,14,36,0,\"expr\",false,\"library(readr)\"],[3,1,3,7,27,29,\"SYMBOL_FUNCTION_CALL\",true,\"library\"],[3,1,3,7,29,36,\"expr\",false,\"library\"],[3,8,3,8,28,36,\"'('\",true,\"(\"],[3,9,3,13,30,32,\"SYMBOL\",true,\"readr\"],[3,9,3,13,32,36,\"expr\",false,\"readr\"],[3,14,3,14,31,36,\"')'\",true,\")\"],[5,1,5,25,42,-59,\"COMMENT\",true,\"# read data with read_csv\"],[6,1,6,28,59,0,\"expr\",false,\"data <- read_csv('data.csv')\"],[6,1,6,4,45,47,\"SYMBOL\",true,\"data\"],[6,1,6,4,47,59,\"expr\",false,\"data\"],[6,6,6,7,46,59,\"LEFT_ASSIGN\",true,\"<-\"],[6,9,6,28,57,59,\"expr\",false,\"read_csv('data.csv')\"],[6,9,6,16,48,50,\"SYMBOL_FUNCTION_CALL\",true,\"read_csv\"],[6,9,6,16,50,57,\"expr\",false,\"read_csv\"],[6,17,6,17,49,57,\"'('\",true,\"(\"],[6,18,6,27,51,53,\"STR_CONST\",true,\"'data.csv'\"],[6,18,6,27,53,57,\"expr\",false,\"'data.csv'\"],[6,28,6,28,52,57,\"')'\",true,\")\"],[7,1,7,30,76,0,\"expr\",false,\"data2 <- read_csv('data2.csv')\"],[7,1,7,5,62,64,\"SYMBOL\",true,\"data2\"],[7,1,7,5,64,76,\"expr\",false,\"data2\"],[7,7,7,8,63,76,\"LEFT_ASSIGN\",true,\"<-\"],[7,10,7,30,74,76,\"expr\",false,\"read_csv('data2.csv')\"],[7,10,7,17,65,67,\"SYMBOL_FUNCTION_CALL\",true,\"read_csv\"],[7,10,7,17,67,74,\"expr\",false,\"read_csv\"],[7,18,7,18,66,74,\"'('\",true,\"(\"],[7,19,7,29,68,70,\"STR_CONST\",true,\"'data2.csv'\"],[7,19,7,29,70,74,\"expr\",false,\"'data2.csv'\"],[7,30,7,30,69,74,\"')'\",true,\")\"],[9,1,9,17,98,0,\"expr\",false,\"m <- mean(data$x)\"],[9,1,9,1,81,83,\"SYMBOL\",true,\"m\"],[9,1,9,1,83,98,\"expr\",false,\"m\"],[9,3,9,4,82,98,\"LEFT_ASSIGN\",true,\"<-\"],[9,6,9,17,96,98,\"expr\",false,\"mean(data$x)\"],[9,6,9,9,84,86,\"SYMBOL_FUNCTION_CALL\",true,\"mean\"],[9,6,9,9,86,96,\"expr\",false,\"mean\"],[9,10,9,10,85,96,\"'('\",true,\"(\"],[9,11,9,16,91,96,\"expr\",false,\"data$x\"],[9,11,9,14,87,89,\"SYMBOL\",true,\"data\"],[9,11,9,14,89,91,\"expr\",false,\"data\"],[9,15,9,15,88,91,\"'$'\",true,\"$\"],[9,16,9,16,90,91,\"SYMBOL\",true,\"x\"],[9,17,9,17,92,96,\"')'\",true,\")\"],[10,1,10,8,110,0,\"expr\",false,\"print(m)\"],[10,1,10,5,101,103,\"SYMBOL_FUNCTION_CALL\",true,\"print\"],[10,1,10,5,103,110,\"expr\",false,\"print\"],[10,6,10,6,102,110,\"'('\",true,\"(\"],[10,7,10,7,104,106,\"SYMBOL\",true,\"m\"],[10,7,10,7,106,110,\"expr\",false,\"m\"],[10,8,10,8,105,110,\"')'\",true,\")\"],[12,1,14,20,158,0,\"expr\",false,\"data %>%\\n\\tggplot(aes(x = x, y = y)) +\\n\\tgeom_point()\"],[12,1,13,33,149,158,\"expr\",false,\"data %>%\\n\\tggplot(aes(x = x, y = y))\"],[12,1,12,4,116,118,\"SYMBOL\",true,\"data\"],[12,1,12,4,118,149,\"expr\",false,\"data\"],[12,6,12,8,117,149,\"SPECIAL\",true,\"%>%\"],[13,9,13,33,147,149,\"expr\",false,\"ggplot(aes(x = x, y = y))\"],[13,9,13,14,120,122,\"SYMBOL_FUNCTION_CALL\",true,\"ggplot\"],[13,9,13,14,122,147,\"expr\",false,\"ggplot\"],[13,15,13,15,121,147,\"'('\",true,\"(\"],[13,16,13,32,142,147,\"expr\",false,\"aes(x = x, y = y)\"],[13,16,13,18,123,125,\"SYMBOL_FUNCTION_CALL\",true,\"aes\"],[13,16,13,18,125,142,\"expr\",false,\"aes\"],[13,19,13,19,124,142,\"'('\",true,\"(\"],[13,20,13,20,126,142,\"SYMBOL_SUB\",true,\"x\"],[13,22,13,22,127,142,\"EQ_SUB\",true,\"=\"],[13,24,13,24,128,130,\"SYMBOL\",true,\"x\"],[13,24,13,24,130,142,\"expr\",false,\"x\"],[13,25,13,25,129,142,\"','\",true,\",\"],[13,27,13,27,134,142,\"SYMBOL_SUB\",true,\"y\"],[13,29,13,29,135,142,\"EQ_SUB\",true,\"=\"],[13,31,13,31,136,138,\"SYMBOL\",true,\"y\"],[13,31,13,31,138,142,\"expr\",false,\"y\"],[13,32,13,32,137,142,\"')'\",true,\")\"],[13,33,13,33,143,147,\"')'\",true,\")\"],[13,35,13,35,148,158,\"'+'\",true,\"+\"],[14,9,14,20,156,158,\"expr\",false,\"geom_point()\"],[14,9,14,18,151,153,\"SYMBOL_FUNCTION_CALL\",true,\"geom_point\"],[14,9,14,18,153,156,\"expr\",false,\"geom_point\"],[14,19,14,19,152,156,\"'('\",true,\"(\"],[14,20,14,20,154,156,\"')'\",true,\")\"],[16,1,16,22,184,0,\"expr\",false,\"plot(data2$x, data2$y)\"],[16,1,16,4,163,165,\"SYMBOL_FUNCTION_CALL\",true,\"plot\"],[16,1,16,4,165,184,\"expr\",false,\"plot\"],[16,5,16,5,164,184,\"'('\",true,\"(\"],[16,6,16,12,170,184,\"expr\",false,\"data2$x\"],[16,6,16,10,166,168,\"SYMBOL\",true,\"data2\"],[16,6,16,10,168,170,\"expr\",false,\"data2\"],[16,11,16,11,167,170,\"'$'\",true,\"$\"],[16,12,16,12,169,170,\"SYMBOL\",true,\"x\"],[16,13,16,13,171,184,\"','\",true,\",\"],[16,15,16,21,179,184,\"expr\",false,\"data2$y\"],[16,15,16,19,175,177,\"SYMBOL\",true,\"data2\"],[16,15,16,19,177,179,\"expr\",false,\"data2\"],[16,20,16,20,176,179,\"'$'\",true,\"$\"],[16,21,16,21,178,179,\"SYMBOL\",true,\"y\"],[16,22,16,22,180,184,\"')'\",true,\")\"],[17,1,17,24,209,0,\"expr\",false,\"points(data2$x, data2$y)\"],[17,1,17,6,188,190,\"SYMBOL_FUNCTION_CALL\",true,\"points\"],[17,1,17,6,190,209,\"expr\",false,\"points\"],[17,7,17,7,189,209,\"'('\",true,\"(\"],[17,8,17,14,195,209,\"expr\",false,\"data2$x\"],[17,8,17,12,191,193,\"SYMBOL\",true,\"data2\"],[17,8,17,12,193,195,\"expr\",false,\"data2\"],[17,13,17,13,192,195,\"'$'\",true,\"$\"],[17,14,17,14,194,195,\"SYMBOL\",true,\"x\"],[17,15,17,15,196,209,\"','\",true,\",\"],[17,17,17,23,204,209,\"expr\",false,\"data2$y\"],[17,17,17,21,200,202,\"SYMBOL\",true,\"data2\"],[17,17,17,21,202,204,\"expr\",false,\"data2\"],[17,22,17,22,201,204,\"'$'\",true,\"$\"],[17,23,17,23,203,204,\"SYMBOL\",true,\"y\"],[17,24,17,24,205,209,\"')'\",true,\")\"],[19,1,19,20,235,0,\"expr\",false,\"print(mean(data2$k))\"],[19,1,19,5,215,217,\"SYMBOL_FUNCTION_CALL\",true,\"print\"],[19,1,19,5,217,235,\"expr\",false,\"print\"],[19,6,19,6,216,235,\"'('\",true,\"(\"],[19,7,19,19,230,235,\"expr\",false,\"mean(data2$k)\"],[19,7,19,10,218,220,\"SYMBOL_FUNCTION_CALL\",true,\"mean\"],[19,7,19,10,220,230,\"expr\",false,\"mean\"],[19,11,19,11,219,230,\"'('\",true,\"(\"],[19,12,19,18,225,230,\"expr\",false,\"data2$k\"],[19,12,19,16,221,223,\"SYMBOL\",true,\"data2\"],[19,12,19,16,223,225,\"expr\",false,\"data2\"],[19,17,19,17,222,225,\"'$'\",true,\"$\"],[19,18,19,18,224,225,\"SYMBOL\",true,\"k\"],[19,19,19,19,226,230,\"')'\",true,\")\"],[19,20,19,20,231,235,\"')'\",true,\")\"]","filePath":"/tmp/tmp-3728861-nxcP7hgElU8V-.R"}],".meta":{}},"normalize":{"ast":{"type":"RProject","files":[{"root":{"type":"RExpressionList","children":[{"type":"RFunctionCall","named":true,"location":[1,1,1,7],"lexeme":"library","functionName":{"type":"RSymbol","location":[1,1,1,7],"content":"library","lexeme":"library","info":{"fullRange":[1,1,1,15],"adToks":[],"id":0,"parent":3,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-3728861-nxcP7hgElU8V-.R"}},"arguments":[{"type":"RArgument","location":[1,9,1,14],"lexeme":"ggplot","value":{"type":"RSymbol","location":[1,9,1,14],"content":"ggplot","lexeme":"ggplot","info":{"fullRange":[1,9,1,14],"adToks":[],"id":1,"parent":2,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-3728861-nxcP7hgElU8V-.R"}},"info":{"fullRange":[1,9,1,14],"adToks":[],"id":2,"parent":3,"nest":0,"file":"/tmp/tmp-3728861-nxcP7hgElU8V-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[1,1,1,15],"adToks":[],"id":3,"parent":90,"nest":0,"file":"/tmp/tmp-3728861-nxcP7hgElU8V-.R","index":0,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[2,1,2,7],"lexeme":"library","functionName":{"type":"RSymbol","location":[2,1,2,7],"content":"library","lexeme":"library","info":{"fullRange":[2,1,2,14],"adToks":[],"id":4,"parent":7,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-3728861-nxcP7hgElU8V-.R"}},"arguments":[{"type":"RArgument","location":[2,9,2,13],"lexeme":"dplyr","value":{"type":"RSymbol","location":[2,9,2,13],"content":"dplyr","lexeme":"dplyr","info":{"fullRange":[2,9,2,13],"adToks":[],"id":5,"parent":6,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-3728861-nxcP7hgElU8V-.R"}},"info":{"fullRange":[2,9,2,13],"adToks":[],"id":6,"parent":7,"nest":0,"file":"/tmp/tmp-3728861-nxcP7hgElU8V-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[2,1,2,14],"adToks":[],"id":7,"parent":90,"nest":0,"file":"/tmp/tmp-3728861-nxcP7hgElU8V-.R","index":1,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[3,1,3,7],"lexeme":"library","functionName":{"type":"RSymbol","location":[3,1,3,7],"content":"library","lexeme":"library","info":{"fullRange":[3,1,3,14],"adToks":[],"id":8,"parent":11,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-3728861-nxcP7hgElU8V-.R"}},"arguments":[{"type":"RArgument","location":[3,9,3,13],"lexeme":"readr","value":{"type":"RSymbol","location":[3,9,3,13],"content":"readr","lexeme":"readr","info":{"fullRange":[3,9,3,13],"adToks":[],"id":9,"parent":10,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-3728861-nxcP7hgElU8V-.R"}},"info":{"fullRange":[3,9,3,13],"adToks":[],"id":10,"parent":11,"nest":0,"file":"/tmp/tmp-3728861-nxcP7hgElU8V-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[3,1,3,14],"adToks":[],"id":11,"parent":90,"nest":0,"file":"/tmp/tmp-3728861-nxcP7hgElU8V-.R","index":2,"role":"el-c"}},{"type":"RBinaryOp","location":[6,6,6,7],"lhs":{"type":"RSymbol","location":[6,1,6,4],"content":"data","lexeme":"data","info":{"fullRange":[6,1,6,4],"adToks":[],"id":12,"parent":17,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-3728861-nxcP7hgElU8V-.R"}},"rhs":{"type":"RFunctionCall","named":true,"location":[6,9,6,16],"lexeme":"read_csv","functionName":{"type":"RSymbol","location":[6,9,6,16],"content":"read_csv","lexeme":"read_csv","info":{"fullRange":[6,9,6,28],"adToks":[],"id":13,"parent":16,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-3728861-nxcP7hgElU8V-.R"}},"arguments":[{"type":"RArgument","location":[6,18,6,27],"lexeme":"'data.csv'","value":{"type":"RString","location":[6,18,6,27],"content":{"str":"data.csv","quotes":"'"},"lexeme":"'data.csv'","info":{"fullRange":[6,18,6,27],"adToks":[],"id":14,"parent":15,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-3728861-nxcP7hgElU8V-.R"}},"info":{"fullRange":[6,18,6,27],"adToks":[],"id":15,"parent":16,"nest":0,"file":"/tmp/tmp-3728861-nxcP7hgElU8V-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[6,9,6,28],"adToks":[],"id":16,"parent":17,"nest":0,"file":"/tmp/tmp-3728861-nxcP7hgElU8V-.R","index":1,"role":"bin-r"}},"operator":"<-","lexeme":"<-","info":{"fullRange":[6,1,6,28],"adToks":[{"type":"RComment","location":[5,1,5,25],"lexeme":"# read data with read_csv","info":{"fullRange":[6,1,6,28],"adToks":[]}}],"id":17,"parent":90,"nest":0,"file":"/tmp/tmp-3728861-nxcP7hgElU8V-.R","index":3,"role":"el-c"}},{"type":"RBinaryOp","location":[7,7,7,8],"lhs":{"type":"RSymbol","location":[7,1,7,5],"content":"data2","lexeme":"data2","info":{"fullRange":[7,1,7,5],"adToks":[],"id":18,"parent":23,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-3728861-nxcP7hgElU8V-.R"}},"rhs":{"type":"RFunctionCall","named":true,"location":[7,10,7,17],"lexeme":"read_csv","functionName":{"type":"RSymbol","location":[7,10,7,17],"content":"read_csv","lexeme":"read_csv","info":{"fullRange":[7,10,7,30],"adToks":[],"id":19,"parent":22,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-3728861-nxcP7hgElU8V-.R"}},"arguments":[{"type":"RArgument","location":[7,19,7,29],"lexeme":"'data2.csv'","value":{"type":"RString","location":[7,19,7,29],"content":{"str":"data2.csv","quotes":"'"},"lexeme":"'data2.csv'","info":{"fullRange":[7,19,7,29],"adToks":[],"id":20,"parent":21,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-3728861-nxcP7hgElU8V-.R"}},"info":{"fullRange":[7,19,7,29],"adToks":[],"id":21,"parent":22,"nest":0,"file":"/tmp/tmp-3728861-nxcP7hgElU8V-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[7,10,7,30],"adToks":[],"id":22,"parent":23,"nest":0,"file":"/tmp/tmp-3728861-nxcP7hgElU8V-.R","index":1,"role":"bin-r"}},"operator":"<-","lexeme":"<-","info":{"fullRange":[7,1,7,30],"adToks":[],"id":23,"parent":90,"nest":0,"file":"/tmp/tmp-3728861-nxcP7hgElU8V-.R","index":4,"role":"el-c"}},{"type":"RBinaryOp","location":[9,3,9,4],"lhs":{"type":"RSymbol","location":[9,1,9,1],"content":"m","lexeme":"m","info":{"fullRange":[9,1,9,1],"adToks":[],"id":24,"parent":32,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-3728861-nxcP7hgElU8V-.R"}},"rhs":{"type":"RFunctionCall","named":true,"location":[9,6,9,9],"lexeme":"mean","functionName":{"type":"RSymbol","location":[9,6,9,9],"content":"mean","lexeme":"mean","info":{"fullRange":[9,6,9,17],"adToks":[],"id":25,"parent":31,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-3728861-nxcP7hgElU8V-.R"}},"arguments":[{"type":"RArgument","location":[9,11,9,16],"lexeme":"data$x","value":{"type":"RAccess","location":[9,15,9,15],"lexeme":"$","accessed":{"type":"RSymbol","location":[9,11,9,14],"content":"data","lexeme":"data","info":{"fullRange":[9,11,9,14],"adToks":[],"id":26,"parent":29,"role":"acc","index":0,"nest":0,"file":"/tmp/tmp-3728861-nxcP7hgElU8V-.R"}},"operator":"$","access":[{"type":"RArgument","location":[9,16,9,16],"lexeme":"x","value":{"type":"RSymbol","location":[9,16,9,16],"content":"x","lexeme":"x","info":{"fullRange":[9,16,9,16],"adToks":[],"id":27,"parent":28,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-3728861-nxcP7hgElU8V-.R"}},"info":{"fullRange":[9,16,9,16],"adToks":[],"id":28,"parent":29,"nest":0,"file":"/tmp/tmp-3728861-nxcP7hgElU8V-.R","index":1,"role":"idx-acc"}}],"info":{"fullRange":[9,11,9,16],"adToks":[],"id":29,"parent":30,"nest":0,"file":"/tmp/tmp-3728861-nxcP7hgElU8V-.R","index":0,"role":"arg-v"}},"info":{"fullRange":[9,11,9,16],"adToks":[],"id":30,"parent":31,"nest":0,"file":"/tmp/tmp-3728861-nxcP7hgElU8V-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[9,6,9,17],"adToks":[],"id":31,"parent":32,"nest":0,"file":"/tmp/tmp-3728861-nxcP7hgElU8V-.R","index":1,"role":"bin-r"}},"operator":"<-","lexeme":"<-","info":{"fullRange":[9,1,9,17],"adToks":[],"id":32,"parent":90,"nest":0,"file":"/tmp/tmp-3728861-nxcP7hgElU8V-.R","index":5,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[10,1,10,5],"lexeme":"print","functionName":{"type":"RSymbol","location":[10,1,10,5],"content":"print","lexeme":"print","info":{"fullRange":[10,1,10,8],"adToks":[],"id":33,"parent":36,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-3728861-nxcP7hgElU8V-.R"}},"arguments":[{"type":"RArgument","location":[10,7,10,7],"lexeme":"m","value":{"type":"RSymbol","location":[10,7,10,7],"content":"m","lexeme":"m","info":{"fullRange":[10,7,10,7],"adToks":[],"id":34,"parent":35,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-3728861-nxcP7hgElU8V-.R"}},"info":{"fullRange":[10,7,10,7],"adToks":[],"id":35,"parent":36,"nest":0,"file":"/tmp/tmp-3728861-nxcP7hgElU8V-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[10,1,10,8],"adToks":[],"id":36,"parent":90,"nest":0,"file":"/tmp/tmp-3728861-nxcP7hgElU8V-.R","index":6,"role":"el-c"}},{"type":"RBinaryOp","location":[13,35,13,35],"lhs":{"type":"RFunctionCall","named":true,"infixSpecial":true,"lexeme":"data %>%\n\tggplot(aes(x = x, y = y))","location":[12,6,12,8],"functionName":{"type":"RSymbol","location":[12,6,12,8],"lexeme":"%>%","content":"%>%","info":{"id":37,"parent":52,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-3728861-nxcP7hgElU8V-.R"}},"arguments":[{"type":"RArgument","location":[12,1,12,4],"value":{"type":"RSymbol","location":[12,1,12,4],"content":"data","lexeme":"data","info":{"fullRange":[12,1,12,4],"adToks":[],"id":38,"parent":39,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-3728861-nxcP7hgElU8V-.R"}},"lexeme":"data","info":{"id":39,"parent":52,"nest":0,"file":"/tmp/tmp-3728861-nxcP7hgElU8V-.R","index":1,"role":"call-arg"}},{"type":"RArgument","location":[13,9,13,14],"value":{"type":"RFunctionCall","named":true,"location":[13,9,13,14],"lexeme":"ggplot","functionName":{"type":"RSymbol","location":[13,9,13,14],"content":"ggplot","lexeme":"ggplot","info":{"fullRange":[13,9,13,33],"adToks":[],"id":40,"parent":50,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-3728861-nxcP7hgElU8V-.R"}},"arguments":[{"type":"RArgument","location":[13,16,13,32],"lexeme":"aes(x = x, y = y)","value":{"type":"RFunctionCall","named":true,"location":[13,16,13,18],"lexeme":"aes","functionName":{"type":"RSymbol","location":[13,16,13,18],"content":"aes","lexeme":"aes","info":{"fullRange":[13,16,13,32],"adToks":[],"id":41,"parent":48,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-3728861-nxcP7hgElU8V-.R"}},"arguments":[{"type":"RArgument","location":[13,20,13,20],"lexeme":"x","name":{"type":"RSymbol","location":[13,20,13,20],"content":"x","lexeme":"x","info":{"fullRange":[13,20,13,20],"adToks":[],"id":42,"parent":44,"role":"arg-n","index":0,"nest":0,"file":"/tmp/tmp-3728861-nxcP7hgElU8V-.R"}},"value":{"type":"RSymbol","location":[13,24,13,24],"content":"x","lexeme":"x","info":{"fullRange":[13,24,13,24],"adToks":[],"id":43,"parent":44,"role":"arg-v","index":1,"nest":0,"file":"/tmp/tmp-3728861-nxcP7hgElU8V-.R"}},"info":{"fullRange":[13,20,13,20],"adToks":[],"id":44,"parent":48,"nest":0,"file":"/tmp/tmp-3728861-nxcP7hgElU8V-.R","index":1,"role":"call-arg"}},{"type":"RArgument","location":[13,27,13,27],"lexeme":"y","name":{"type":"RSymbol","location":[13,27,13,27],"content":"y","lexeme":"y","info":{"fullRange":[13,27,13,27],"adToks":[],"id":45,"parent":47,"role":"arg-n","index":0,"nest":0,"file":"/tmp/tmp-3728861-nxcP7hgElU8V-.R"}},"value":{"type":"RSymbol","location":[13,31,13,31],"content":"y","lexeme":"y","info":{"fullRange":[13,31,13,31],"adToks":[],"id":46,"parent":47,"role":"arg-v","index":1,"nest":0,"file":"/tmp/tmp-3728861-nxcP7hgElU8V-.R"}},"info":{"fullRange":[13,27,13,27],"adToks":[],"id":47,"parent":48,"nest":0,"file":"/tmp/tmp-3728861-nxcP7hgElU8V-.R","index":2,"role":"call-arg"}}],"info":{"fullRange":[13,16,13,32],"adToks":[],"id":48,"parent":49,"nest":0,"file":"/tmp/tmp-3728861-nxcP7hgElU8V-.R","index":0,"role":"arg-v"}},"info":{"fullRange":[13,16,13,32],"adToks":[],"id":49,"parent":50,"nest":0,"file":"/tmp/tmp-3728861-nxcP7hgElU8V-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[13,9,13,33],"adToks":[],"id":50,"parent":51,"nest":0,"file":"/tmp/tmp-3728861-nxcP7hgElU8V-.R","index":0,"role":"arg-v"}},"lexeme":"ggplot","info":{"id":51,"parent":52,"nest":0,"file":"/tmp/tmp-3728861-nxcP7hgElU8V-.R","index":2,"role":"call-arg"}}],"info":{"adToks":[],"id":52,"parent":55,"nest":0,"file":"/tmp/tmp-3728861-nxcP7hgElU8V-.R","role":"bin-l"}},"rhs":{"type":"RFunctionCall","named":true,"location":[14,9,14,18],"lexeme":"geom_point","functionName":{"type":"RSymbol","location":[14,9,14,18],"content":"geom_point","lexeme":"geom_point","info":{"fullRange":[14,9,14,20],"adToks":[],"id":53,"parent":54,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-3728861-nxcP7hgElU8V-.R"}},"arguments":[],"info":{"fullRange":[14,9,14,20],"adToks":[],"id":54,"parent":55,"nest":0,"file":"/tmp/tmp-3728861-nxcP7hgElU8V-.R","index":1,"role":"bin-r"}},"operator":"+","lexeme":"+","info":{"fullRange":[12,1,14,20],"adToks":[],"id":55,"parent":90,"nest":0,"file":"/tmp/tmp-3728861-nxcP7hgElU8V-.R","index":7,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[16,1,16,4],"lexeme":"plot","functionName":{"type":"RSymbol","location":[16,1,16,4],"content":"plot","lexeme":"plot","info":{"fullRange":[16,1,16,22],"adToks":[],"id":56,"parent":67,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-3728861-nxcP7hgElU8V-.R"}},"arguments":[{"type":"RArgument","location":[16,6,16,12],"lexeme":"data2$x","value":{"type":"RAccess","location":[16,11,16,11],"lexeme":"$","accessed":{"t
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
