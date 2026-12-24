_<span title="an overview of flowR's interface">Generated</span> from '[wiki-interface.ts](https://github.com/flowr-analysis/flowr/tree/main/src/documentation/wiki-interface.ts "src/documentation/wiki-interface.ts")' on 2026-12-24, 19:45:45 UTC (v2.17.23, R v4.6.2), do not edit directly._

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
<a href="https://github.com/flowr-analysis/flowr/tree/main/src/config.ts#L1068"><code><span title="Creates a new flowr config that has the updated values.">FlowrConfig::<b>amend</b></span></code></a>.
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
{"type":"response-file-analysis","format":"json","id":"1","results":{"parse":{"files":[{"parsed":"[1,1,1,6,7,0,\"expr\",false,\"x <- 1\"],[1,1,1,1,1,3,\"SYMBOL\",true,\"x\"],[1,1,1,1,3,7,\"expr\",false,\"x\"],[1,3,1,4,2,7,\"LEFT_ASSIGN\",true,\"<-\"],[1,6,1,6,4,5,\"NUM_CONST\",true,\"1\"],[1,6,1,6,5,7,\"expr\",false,\"1\"],[2,1,2,5,16,0,\"expr\",false,\"x + 1\"],[2,1,2,1,10,12,\"SYMBOL\",true,\"x\"],[2,1,2,1,12,16,\"expr\",false,\"x\"],[2,3,2,3,11,16,\"'+'\",true,\"+\"],[2,5,2,5,13,14,\"NUM_CONST\",true,\"1\"],[2,5,2,5,14,16,\"expr\",false,\"1\"]","filePath":"/tmp/tmp-438910-AXP5QDqRLVdd-.R"}],".meta":{}},"normalize":{"ast":{"type":"RProject","files":[{"root":{"type":"RExpressionList","children":[{"type":"RBinaryOp","location":[1,3,1,4],"lhs":{"type":"RSymbol","location":[1,1,1,1],"content":"x","lexeme":"x","info":{"fullRange":[1,1,1,1],"adToks":[],"id":0,"parent":2,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-438910-AXP5QDqRLVdd-.R"}},"rhs":{"location":[1,6,1,6],"lexeme":"1","info":{"fullRange":[1,6,1,6],"adToks":[],"id":1,"parent":2,"role":"bin-r","index":1,"nest":0,"file":"/tmp/tmp-438910-AXP5QDqRLVdd-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,1,1,6],"adToks":[],"id":2,"parent":6,"nest":0,"file":"/tmp/tmp-438910-AXP5QDqRLVdd-.R","index":0,"role":"el-c"}},{"type":"RBinaryOp","location":[2,3,2,3],"lhs":{"type":"RSymbol","location":[2,1,2,1],"content":"x","lexeme":"x","info":{"fullRange":[2,1,2,1],"adToks":[],"id":3,"parent":5,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-438910-AXP5QDqRLVdd-.R"}},"rhs":{"location":[2,5,2,5],"lexeme":"1","info":{"fullRange":[2,5,2,5],"adToks":[],"id":4,"parent":5,"role":"bin-r","index":1,"nest":0,"file":"/tmp/tmp-438910-AXP5QDqRLVdd-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"operator":"+","lexeme":"+","info":{"fullRange":[2,1,2,5],"adToks":[],"id":5,"parent":6,"nest":0,"file":"/tmp/tmp-438910-AXP5QDqRLVdd-.R","index":1,"role":"el-c"}}],"info":{"adToks":[],"id":6,"nest":0,"file":"/tmp/tmp-438910-AXP5QDqRLVdd-.R","role":"root","index":0}},"filePath":"/tmp/tmp-438910-AXP5QDqRLVdd-.R"}],"info":{"id":7}},".meta":{}},"dataflow":{"unknownReferences":[],"in":[{"nodeId":2,"name":"<-","type":2},{"nodeId":5,"name":"+","type":2}],"out":[{"nodeId":0,"name":"x","type":4,"definedAt":2,"value":[1]}],"environment":{"level":0,"current":{"id":1739,"parent":"<BuiltInEnvironment>","memory":[["x",[{"nodeId":0,"name":"x","type":4,"definedAt":2,"value":[1]}]],["#sink:output",[{"nodeId":5,"name":"#sink:output","type":4,"definedAt":5,"cds":[]}]]],"globalEnv":true}},"graph":{"rootVertices":[1,0,2,3,4,5],"vertexInformation":[[1,{"tag":"value","id":1}],[0,{"tag":"vdef","id":0,"source":[1]}],[2,{"tag":"fcall","id":2,"name":"<-","onlyBuiltin":true,"args":[{"nodeId":0,"type":32},{"nodeId":1,"type":32}],"origin":["builtin:assign"]}],[3,{"tag":"use","id":3}],[4,{"tag":"value","id":4}],[5,{"tag":"fcall","id":5,"name":"+","onlyBuiltin":true,"args":[{"nodeId":3,"type":32},{"nodeId":4,"type":32}],"origin":["builtin:d"]}]],"edgeInformation":[[2,[[1,{"types":65}],[0,{"types":72}],["built-in:<-",{"types":5}],[3,{"types":4096}]]],[1,[[0,{"types":4096}]]],[0,[[2,{"types":4098}],[1,{"types":2}]]],[5,[[3,{"types":65}],[4,{"types":65}],["built-in:+",{"types":5}]]],[3,[[0,{"types":1}],[4,{"types":4096}]]],[4,[[5,{"types":4096}]]]],"_unknownSideEffects":[],"_ambientAccess":[[5,{"reads":["#options","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}]]},"entryPoint":2,"cfgEntry":1,"exitPoints":[{"type":0,"nodeId":5}],"hooks":[],".meta":{}}}}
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
{"type":"response-file-analysis","format":"json","id":"1","cfg":{"graph":{"roots":[0,1,2,6,5,7,8,12,11,13,14,15,16,17,18,19,23,25,27,29,30,31],"vtxInfos":[[0,[2,0]],[1,[2,1]],[2,[2,2]],[6,[2,6]],[5,[2,5]],[7,[1,7]],[8,[2,8]],[12,[2,12]],[11,[2,11]],[13,[1,13]],[14,[2,14]],[15,[1,15]],[16,[2,16]],[17,[2,17]],[18,[2,18]],[19,[2,19]],[23,[2,23]],[25,[1,25]],[27,[2,27]],[29,[1,29]],[30,[2,30]],[31,[1,31]]],"bbChildren":[],"edgeInfos":[[2,[[6,{"id":15,"when":true}],[12,{"id":15,"when":false}]]],[0,[[1,0]]],[1,[[2,0]]],[7,[[8,0]]],[6,[[5,0]]],[5,[[7,0]]],[8,[[15,0]]],[15,[[17,0]]],[13,[[14,0]]],[12,[[11,0]]],[11,[[13,0]]],[14,[[15,0]]],[19,[[16,0]]],[18,[[19,0]]],[17,[[18,0]]],[25,[[27,0]]],[23,[[25,0]]],[29,[[30,0]]],[27,[[29,0]]],[30,[[16,0]]],[16,[[31,{"id":31,"when":false}],[23,{"id":31,"when":true}]]]],"mayHaveBasicBlocks":false},"entryPoints":[0],"exitPoints":[31],"returns":[],"breaks":[],"nexts":[]},"results":{"parse":{"files":[{"parsed":"[1,1,1,42,38,0,\"expr\",false,\"if(unknown > 0) { x <- 2 } else { x <- 5 }\"],[1,1,1,2,1,38,\"IF\",true,\"if\"],[1,3,1,3,2,38,\"'('\",true,\"(\"],[1,4,1,14,9,38,\"expr\",false,\"unknown > 0\"],[1,4,1,10,3,5,\"SYMBOL\",true,\"unknown\"],[1,4,1,10,5,9,\"expr\",false,\"unknown\"],[1,12,1,12,4,9,\"GT\",true,\">\"],[1,14,1,14,6,7,\"NUM_CONST\",true,\"0\"],[1,14,1,14,7,9,\"expr\",false,\"0\"],[1,15,1,15,8,38,\"')'\",true,\")\"],[1,17,1,26,22,38,\"expr\",false,\"{ x <- 2 }\"],[1,17,1,17,12,22,\"'{'\",true,\"{\"],[1,19,1,24,19,22,\"expr\",false,\"x <- 2\"],[1,19,1,19,13,15,\"SYMBOL\",true,\"x\"],[1,19,1,19,15,19,\"expr\",false,\"x\"],[1,21,1,22,14,19,\"LEFT_ASSIGN\",true,\"<-\"],[1,24,1,24,16,17,\"NUM_CONST\",true,\"2\"],[1,24,1,24,17,19,\"expr\",false,\"2\"],[1,26,1,26,18,22,\"'}'\",true,\"}\"],[1,28,1,31,23,38,\"ELSE\",true,\"else\"],[1,33,1,42,35,38,\"expr\",false,\"{ x <- 5 }\"],[1,33,1,33,25,35,\"'{'\",true,\"{\"],[1,35,1,40,32,35,\"expr\",false,\"x <- 5\"],[1,35,1,35,26,28,\"SYMBOL\",true,\"x\"],[1,35,1,35,28,32,\"expr\",false,\"x\"],[1,37,1,38,27,32,\"LEFT_ASSIGN\",true,\"<-\"],[1,40,1,40,29,30,\"NUM_CONST\",true,\"5\"],[1,40,1,40,30,32,\"expr\",false,\"5\"],[1,42,1,42,31,35,\"'}'\",true,\"}\"],[2,1,2,36,84,0,\"expr\",false,\"for(i in 1:x) { print(x); print(i) }\"],[2,1,2,3,41,84,\"FOR\",true,\"for\"],[2,4,2,13,53,84,\"forcond\",false,\"(i in 1:x)\"],[2,4,2,4,42,53,\"'('\",true,\"(\"],[2,5,2,5,43,53,\"SYMBOL\",true,\"i\"],[2,7,2,8,44,53,\"IN\",true,\"in\"],[2,10,2,12,51,53,\"expr\",false,\"1:x\"],[2,10,2,10,45,46,\"NUM_CONST\",true,\"1\"],[2,10,2,10,46,51,\"expr\",false,\"1\"],[2,11,2,11,47,51,\"':'\",true,\":\"],[2,12,2,12,48,50,\"SYMBOL\",true,\"x\"],[2,12,2,12,50,51,\"expr\",false,\"x\"],[2,13,2,13,49,53,\"')'\",true,\")\"],[2,15,2,36,81,84,\"expr\",false,\"{ print(x); print(i) }\"],[2,15,2,15,54,81,\"'{'\",true,\"{\"],[2,17,2,24,64,81,\"expr\",false,\"print(x)\"],[2,17,2,21,55,57,\"SYMBOL_FUNCTION_CALL\",true,\"print\"],[2,17,2,21,57,64,\"expr\",false,\"print\"],[2,22,2,22,56,64,\"'('\",true,\"(\"],[2,23,2,23,58,60,\"SYMBOL\",true,\"x\"],[2,23,2,23,60,64,\"expr\",false,\"x\"],[2,24,2,24,59,64,\"')'\",true,\")\"],[2,25,2,25,65,81,\"';'\",true,\";\"],[2,27,2,34,77,81,\"expr\",false,\"print(i)\"],[2,27,2,31,68,70,\"SYMBOL_FUNCTION_CALL\",true,\"print\"],[2,27,2,31,70,77,\"expr\",false,\"print\"],[2,32,2,32,69,77,\"'('\",true,\"(\"],[2,33,2,33,71,73,\"SYMBOL\",true,\"i\"],[2,33,2,33,73,77,\"expr\",false,\"i\"],[2,34,2,34,72,77,\"')'\",true,\")\"],[2,36,2,36,78,81,\"'}'\",true,\"}\"]","filePath":"/tmp/tmp-438910-0B0TADP5H85V-.R"}],".meta":{}},"normalize":{"ast":{"type":"RProject","files":[{"root":{"type":"RExpressionList","children":[{"type":"RIfThenElse","condition":{"type":"RBinaryOp","location":[1,12,1,12],"lhs":{"type":"RSymbol","location":[1,4,1,10],"content":"unknown","lexeme":"unknown","info":{"fullRange":[1,4,1,10],"adToks":[],"id":0,"parent":2,"role":"bin-l","index":0,"nest":1,"file":"/tmp/tmp-438910-0B0TADP5H85V-.R"}},"rhs":{"location":[1,14,1,14],"lexeme":"0","info":{"fullRange":[1,14,1,14],"adToks":[],"id":1,"parent":2,"role":"bin-r","index":1,"nest":1,"file":"/tmp/tmp-438910-0B0TADP5H85V-.R"},"type":"RNumber","content":{"num":0,"complexNumber":false,"markedAsInt":false}},"operator":">","lexeme":">","info":{"fullRange":[1,4,1,14],"adToks":[],"id":2,"parent":15,"nest":1,"file":"/tmp/tmp-438910-0B0TADP5H85V-.R","role":"if-c"}},"then":{"type":"RExpressionList","children":[{"type":"RBinaryOp","location":[1,21,1,22],"lhs":{"type":"RSymbol","location":[1,19,1,19],"content":"x","lexeme":"x","info":{"fullRange":[1,19,1,19],"adToks":[],"id":5,"parent":7,"role":"bin-l","index":0,"nest":1,"file":"/tmp/tmp-438910-0B0TADP5H85V-.R"}},"rhs":{"location":[1,24,1,24],"lexeme":"2","info":{"fullRange":[1,24,1,24],"adToks":[],"id":6,"parent":7,"role":"bin-r","index":1,"nest":1,"file":"/tmp/tmp-438910-0B0TADP5H85V-.R"},"type":"RNumber","content":{"num":2,"complexNumber":false,"markedAsInt":false}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,19,1,24],"adToks":[],"id":7,"parent":8,"nest":1,"file":"/tmp/tmp-438910-0B0TADP5H85V-.R","index":0,"role":"el-c"}}],"grouping":[{"type":"RSymbol","location":[1,17,1,17],"content":"{","lexeme":"{","info":{"fullRange":[1,17,1,26],"adToks":[],"id":3,"parent":8,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-438910-0B0TADP5H85V-.R"}},{"type":"RSymbol","location":[1,26,1,26],"content":"}","lexeme":"}","info":{"fullRange":[1,17,1,26],"adToks":[],"id":4,"parent":8,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-438910-0B0TADP5H85V-.R"}}],"info":{"adToks":[],"id":8,"parent":15,"nest":1,"file":"/tmp/tmp-438910-0B0TADP5H85V-.R","index":1,"role":"if-then"}},"location":[1,1,1,2],"lexeme":"if","info":{"fullRange":[1,1,1,42],"adToks":[],"id":15,"parent":32,"nest":1,"file":"/tmp/tmp-438910-0B0TADP5H85V-.R","index":0,"role":"el-c"},"otherwise":{"type":"RExpressionList","children":[{"type":"RBinaryOp","location":[1,37,1,38],"lhs":{"type":"RSymbol","location":[1,35,1,35],"content":"x","lexeme":"x","info":{"fullRange":[1,35,1,35],"adToks":[],"id":11,"parent":13,"role":"bin-l","index":0,"nest":1,"file":"/tmp/tmp-438910-0B0TADP5H85V-.R"}},"rhs":{"location":[1,40,1,40],"lexeme":"5","info":{"fullRange":[1,40,1,40],"adToks":[],"id":12,"parent":13,"role":"bin-r","index":1,"nest":1,"file":"/tmp/tmp-438910-0B0TADP5H85V-.R"},"type":"RNumber","content":{"num":5,"complexNumber":false,"markedAsInt":false}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,35,1,40],"adToks":[],"id":13,"parent":14,"nest":1,"file":"/tmp/tmp-438910-0B0TADP5H85V-.R","index":0,"role":"el-c"}}],"grouping":[{"type":"RSymbol","location":[1,33,1,33],"content":"{","lexeme":"{","info":{"fullRange":[1,33,1,42],"adToks":[],"id":9,"parent":14,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-438910-0B0TADP5H85V-.R"}},{"type":"RSymbol","location":[1,42,1,42],"content":"}","lexeme":"}","info":{"fullRange":[1,33,1,42],"adToks":[],"id":10,"parent":14,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-438910-0B0TADP5H85V-.R"}}],"info":{"adToks":[],"id":14,"parent":15,"nest":1,"file":"/tmp/tmp-438910-0B0TADP5H85V-.R","index":2,"role":"if-other"}}},{"type":"RForLoop","variable":{"type":"RSymbol","location":[2,5,2,5],"content":"i","lexeme":"i","info":{"adToks":[],"id":16,"parent":31,"role":"for-var","index":0,"nest":1,"file":"/tmp/tmp-438910-0B0TADP5H85V-.R"}},"vector":{"type":"RBinaryOp","location":[2,11,2,11],"lhs":{"location":[2,10,2,10],"lexeme":"1","info":{"fullRange":[2,10,2,10],"adToks":[],"id":17,"parent":19,"role":"bin-l","index":0,"nest":1,"file":"/tmp/tmp-438910-0B0TADP5H85V-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"rhs":{"type":"RSymbol","location":[2,12,2,12],"content":"x","lexeme":"x","info":{"fullRange":[2,12,2,12],"adToks":[],"id":18,"parent":19,"role":"bin-r","index":1,"nest":1,"file":"/tmp/tmp-438910-0B0TADP5H85V-.R"}},"operator":":","lexeme":":","info":{"fullRange":[2,10,2,12],"adToks":[],"id":19,"parent":31,"nest":1,"file":"/tmp/tmp-438910-0B0TADP5H85V-.R","index":1,"role":"for-vec"}},"body":{"type":"RExpressionList","children":[{"type":"RFunctionCall","named":true,"location":[2,17,2,21],"lexeme":"print","functionName":{"type":"RSymbol","location":[2,17,2,21],"content":"print","lexeme":"print","info":{"fullRange":[2,17,2,24],"adToks":[],"id":22,"parent":25,"role":"call-name","index":0,"nest":1,"file":"/tmp/tmp-438910-0B0TADP5H85V-.R"}},"arguments":[{"type":"RArgument","location":[2,23,2,23],"lexeme":"x","value":{"type":"RSymbol","location":[2,23,2,23],"content":"x","lexeme":"x","info":{"fullRange":[2,23,2,23],"adToks":[],"id":23,"parent":24,"role":"arg-v","index":0,"nest":1,"file":"/tmp/tmp-438910-0B0TADP5H85V-.R"}},"info":{"fullRange":[2,23,2,23],"adToks":[],"id":24,"parent":25,"nest":1,"file":"/tmp/tmp-438910-0B0TADP5H85V-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[2,17,2,24],"adToks":[],"id":25,"parent":30,"nest":1,"file":"/tmp/tmp-438910-0B0TADP5H85V-.R","index":0,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[2,27,2,31],"lexeme":"print","functionName":{"type":"RSymbol","location":[2,27,2,31],"content":"print","lexeme":"print","info":{"fullRange":[2,27,2,34],"adToks":[],"id":26,"parent":29,"role":"call-name","index":0,"nest":1,"file":"/tmp/tmp-438910-0B0TADP5H85V-.R"}},"arguments":[{"type":"RArgument","location":[2,33,2,33],"lexeme":"i","value":{"type":"RSymbol","location":[2,33,2,33],"content":"i","lexeme":"i","info":{"fullRange":[2,33,2,33],"adToks":[],"id":27,"parent":28,"role":"arg-v","index":0,"nest":1,"file":"/tmp/tmp-438910-0B0TADP5H85V-.R"}},"info":{"fullRange":[2,33,2,33],"adToks":[],"id":28,"parent":29,"nest":1,"file":"/tmp/tmp-438910-0B0TADP5H85V-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[2,27,2,34],"adToks":[],"id":29,"parent":30,"nest":1,"file":"/tmp/tmp-438910-0B0TADP5H85V-.R","index":1,"role":"el-c"}}],"grouping":[{"type":"RSymbol","location":[2,15,2,15],"content":"{","lexeme":"{","info":{"fullRange":[2,15,2,36],"adToks":[],"id":20,"parent":30,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-438910-0B0TADP5H85V-.R"}},{"type":"RSymbol","location":[2,36,2,36],"content":"}","lexeme":"}","info":{"fullRange":[2,15,2,36],"adToks":[],"id":21,"parent":30,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-438910-0B0TADP5H85V-.R"}}],"info":{"adToks":[],"id":30,"parent":31,"nest":1,"file":"/tmp/tmp-438910-0B0TADP5H85V-.R","index":2,"role":"for-b"}},"lexeme":"for","info":{"fullRange":[2,1,2,36],"adToks":[],"id":31,"parent":32,"nest":1,"file":"/tmp/tmp-438910-0B0TADP5H85V-.R","index":1,"role":"el-c"},"location":[2,1,2,3]}],"info":{"adToks":[],"id":32,"nest":0,"file":"/tmp/tmp-438910-0B0TADP5H85V-.R","role":"root","index":0}},"filePath":"/tmp/tmp-438910-0B0TADP5H85V-.R"}],"info":{"id":33}},".meta":{}},"dataflow":{"unknownReferences":[],"in":[{"nodeId":15,"name":"if","type":2},{"nodeId":0,"name":"unknown","type":1024},{"nodeId":2,"name":">","type":2},{"nodeId":7,"name":"<-","cds":[{"id":15,"when":true}],"type":2},{"nodeId":8,"name":"{","cds":[{"id":15,"when":true}],"type":2},{"nodeId":13,"name":"<-","cds":[{"id":15,"when":false}],"type":2},{"nodeId":14,"name":"{","cds":[{"id":15,"when":false}],"type":2},{"nodeId":31,"name":"for","type":2},{"nodeId":19,"name":":","type":2},{"nodeId":25,"name":"print","type":2},{"nodeId":29,"name":"print","type":2}],"out":[{"nodeId":5,"name":"x","type":4,"definedAt":7,"cds":[{"id":15,"when":true}],"value":[6]},{"nodeId":11,"name":"x","type":4,"definedAt":13,"cds":[{"id":15,"when":false}],"value":[12]},{"nodeId":16,"name":"i","type":1}],"environment":{"level":0,"current":{"id":1769,"parent":"<BuiltInEnvironment>","memory":[["x",[{"nodeId":5,"name":"x","type":4,"definedAt":7,"cds":[{"id":15,"when":true}],"value":[6]},{"nodeId":11,"name":"x","type":4,"definedAt":13,"cds":[{"id":15,"when":false}],"value":[12]}]],["#sink:output",[{"nodeId":15,"name":"#sink:output","type":4,"definedAt":15,"cds":[]},{"nodeId":25,"name":"#sink:output","type":4,"definedAt":25,"cds":[]},{"nodeId":29,"name":"#sink:output","type":4,"definedAt":29,"cds":[]}]],["i",[{"nodeId":16,"name":"i","type":1,"definedAt":31,"value":[19],"iterated":true}]]],"globalEnv":true}},"graph":{"rootVertices":[0,1,2,6,5,7,8,12,11,13,14,15,16,17,18,19,23,25,27,29,30,31],"vertexInformation":[[0,{"tag":"use","id":0}],[1,{"tag":"value","id":1}],[2,{"tag":"fcall","id":2,"name":">","onlyBuiltin":true,"args":[{"nodeId":0,"type":32},{"nodeId":1,"type":32}],"origin":["builtin:d"]}],[6,{"tag":"value","id":6}],[5,{"tag":"vdef","id":5,"cds":[{"id":15,"when":true}],"source":[6]}],[7,{"tag":"fcall","id":7,"name":"<-","onlyBuiltin":true,"cds":[{"id":15,"when":true}],"args":[{"nodeId":5,"type":32},{"nodeId":6,"type":32}],"origin":["builtin:assign"]}],[8,{"tag":"fcall","id":8,"name":"{","onlyBuiltin":true,"cds":[{"id":15,"when":true}],"args":[{"nodeId":7,"type":32}],"origin":["builtin:el"]}],[12,{"tag":"value","id":12}],[11,{"tag":"vdef","id":11,"cds":[{"id":15,"when":false}],"source":[12]}],[13,{"tag":"fcall","id":13,"name":"<-","onlyBuiltin":true,"cds":[{"id":15,"when":false}],"args":[{"nodeId":11,"type":32},{"nodeId":12,"type":32}],"origin":["builtin:assign"]}],[14,{"tag":"fcall","id":14,"name":"{","onlyBuiltin":true,"cds":[{"id":15,"when":false}],"args":[{"nodeId":13,"type":32}],"origin":["builtin:el"]}],[15,{"tag":"fcall","id":15,"name":"if","onlyBuiltin":true,"args":[{"nodeId":2,"type":32},{"nodeId":8,"type":32},{"nodeId":14,"type":32}],"origin":["builtin:ite"]}],[16,{"tag":"vdef","id":16,"source":[19]}],[17,{"tag":"value","id":17}],[18,{"tag":"use","id":18}],[19,{"tag":"fcall","id":19,"name":":","onlyBuiltin":true,"args":[{"nodeId":17,"type":32},{"nodeId":18,"type":32}],"origin":["builtin:d"]}],[23,{"tag":"use","id":23,"cds":[{"id":31,"when":true}]}],[25,{"tag":"fcall","id":25,"name":"print","onlyBuiltin":true,"cds":[{"id":31,"when":true}],"args":[{"nodeId":23,"type":32}],"origin":["builtin:d"]}],[27,{"tag":"use","id":27,"cds":[{"id":31,"when":true}]}],[29,{"tag":"fcall","id":29,"name":"print","onlyBuiltin":true,"cds":[{"id":31,"when":true}],"args":[{"nodeId":27,"type":32}],"origin":["builtin:d"]}],[30,{"tag":"fcall","id":30,"name":"{","onlyBuiltin":true,"cds":[{"id":31,"when":true}],"args":[{"nodeId":25,"type":32},{"nodeId":29,"type":32}],"origin":["builtin:el"]}],[31,{"tag":"fcall","id":31,"name":"for","onlyBuiltin":true,"args":[{"nodeId":16,"type":32},{"nodeId":19,"type":32},{"nodeId":30,"type":32}],"origin":["builtin:fl"]}]],"edgeInformation":[[2,[[0,{"types":65}],[1,{"types":65}],[6,{"types":8192,"cd":{"id":15,"when":true}}],[12,{"types":8192,"cd":{"id":15,"when":false}}],["built-in:>",{"types":5}]]],[0,[[1,{"types":4096}]]],[1,[[2,{"types":4096}]]],[7,[[6,{"types":65}],[5,{"types":72}],["built-in:<-",{"types":5}],[8,{"types":4096}]]],[6,[[5,{"types":4096}]]],[5,[[7,{"types":4098}],[6,{"types":2}]]],[8,[[7,{"types":72}],["built-in:{",{"types":5}],[15,{"types":4096}]]],[15,[[8,{"types":72}],[14,{"types":72}],[2,{"types":65}],["built-in:if",{"types":5}],[17,{"types":4096}]]],[13,[[12,{"types":65}],[11,{"types":72}],["built-in:<-",{"types":5}],[14,{"types":4096}]]],[12,[[11,{"types":4096}]]],[11,[[13,{"types":4098}],[12,{"types":2}]]],[14,[[13,{"types":72}],["built-in:{",{"types":5}],[15,{"types":4096}]]],[19,[[17,{"types":65}],[18,{"types":65}],[16,{"types":4096}],["built-in::",{"types":5}]]],[18,[[5,{"types":1}],[11,{"types":1}],[19,{"types":4096}]]],[17,[[18,{"types":4096}]]],[25,[[23,{"types":73}],["built-in:print",{"types":5}],[27,{"types":4096}]]],[23,[[5,{"types":1}],[11,{"types":1}],[25,{"types":4096}]]],[29,[[27,{"types":73}],["built-in:print",{"types":5}],[30,{"types":4096}]]],[27,[[16,{"types":1}],[29,{"types":4096}]]],[30,[[25,{"types":64}],[29,{"types":72}],["built-in:{",{"types":5}],[16,{"types":4096}]]],[16,[[19,{"types":2}],[31,{"types":8194,"cd":{"id":31,"when":false}}],[23,{"types":8192,"cd":{"id":31,"when":true}}]]],[31,[[16,{"types":64}],[19,{"types":65}],[30,{"types":320}],["built-in:for",{"types":5}]]]],"_unknownSideEffects":[],"_ambientAccess":[[15,{"reads":["#options","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}],[25,{"reads":["#option:digits","#option:width","#option:max.print","#option:digits.secs","#option:useFancyQuotes","#option:scipen","#option:OutDec","#option:*","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}],[29,{"reads":["#options","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}]]},"entryPoint":15,"cfgEntry":0,"exitPoints":[{"type":0,"nodeId":31}],"hooks":[],".meta":{}}}}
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
{"type":"response-file-analysis","format":"compact","id":"1","cfg":"ᯡ࡙䂼ࢀܠ墠⹰ₛ⨢灓䤦栱䀭&℡ᤨ೨‶™堥樲Wؠ㰤䠧〬檧ᅎŢ尵礻ᬅᜲ╌⋈夥峴獊嗳䧊彬⢳ʰfጡ䊐Ōlဢ䲙獑җ㘱瞠傱▊祵ᄨ咸䕍ᖳ䮦嗵㢔ᤉ㛎άᜀג䀢㰠ተ噧0䨫րٔᓺ僪ö⅞ᐭ䬱怫熆㢀⃒*呋བ༲⻱拐挗笧䉬ᙇؠᗢϧ玑ᥙℋ⹌ṧܴ眱䋴  ","results":"ᯡࠣ䄬Ԁ朥ᢠ⹰ڀ■㚑䤦檲ⲐŒ≎ĸó⻀ᬵǸ吠拀ຨ㠠禥Ꮚᐰᨀ㢦瀠‣怫₱⧠ᝪ劭᫺⨡䲂ƴŔƄ¤ȄȠ峀˙憮牲凃㮓✾㸢䉧溔㤦⫋㗈L⨠ጳ౬怪ဣࠠ吡稠䄽ຠበเβ嫹籡㉮唦㴵᱀૦ᗨˈ඲â፼仂⃎晀吮㥳䰚呕睎⽟аⱊᔁ甥⏈兕ਦᬧ䲛敔Ⲱͳ敫玱畖Դ㎿Ⲏ㔊瀍吮❔ٕ垤柺㹃㻲䒦椾†犍倅㦩嬻䛈声←厯⩔ⵖ䏁᭸崹䰸㥍憅䱩玭፿ᯄ偬ₔଠH₶\"晠ȉᘠ᛬φᥒ⡳†㠠个֣အ滫ㄩ储హ⩠ĳᢄ=$儠Þ攨൏匀䬤ҥŌ㑝ᚠČሢၴᕴ࠿⠣泀窐䚠ÜࢄСáᙍ␩〡Ẁ㏄ֶ䥰ᗀ˓䀠振⋲➀硰ᡕ㒚⺿⿶⋫ㅑ嬣ǀ圝⳦䏚䔐犹䌰偘ίඛ㼟㙴〻傏ⓦĲᡋ㱑┇ᗤᡆ劥䪬ኳ䍆㗔杭矲Cᗃ֏宽溏Ɛ棪碗᳐⭩碵威悊夻䉄ൈᗓ楠永ض⢡෮檥晴⃤≪栣⶧屒嚥ᄰ㙘ത湆䋶ٸತ並䙥丶䃶ၜण缚嬢⚟䙕刬䦷⇌䎶狜䁳偢䑳લ䙷䪆堪຾䷐癚冑瘵Ạ໛徔⁀ʢἚ䔓ḷ䬑度众初ሖ㺏䐒繟媧缅彲♱СȞ尯橒ਧ㇐ㄔ′ㄬᛟ婔愞妰慌䶲牜徴ૢ呱栲䩳䪪䋱⛕坁塳両⤶䶖䦠◷櫮⤠䦋冲惼৩㥊ㄥ㴖У婰ᘑ჉ؤ擲⤠䖄␢媞䨠剖䲥䡛宣漞坎䄼㔑㬇化廗䦗⢢⋲㹏帓悂⠬䥾↤婨㸭槀▨ᤦ⬩᧘㳬ᅶ㢭姥⵪疒⚗窐̡䤁具᫺咑㆕䇒䁭䗐婴↖盘ఄᲺ元啓⸃䪑亓媪皘ć䳋嶒移䞊㈞儖ᖼⳎ熵⾯巗֓嗢㇉盭ㄦ棍⥌⁕᪉畀ᅬ䇊⸩椽㭩↚⴬㌝㣩憆㼨奤⛭ሆ乭᷀ញ创∴Ⲭ㽎㇌㶮緈᠍熗䚺ౢ⇍ৰ⠗Ѱ楕䐒Ⱘ䆎␡䅈獬痈甭瘈✾懆⼨ᆶ㫩ᆖ㫗ᴡ䑌从⣖㷰琡稔俯㥶偉灚潿ֻ˶䗑㢧䖩⥑◄絍㥹ⱉû཈ᖄߺ緅▸喌怸Ⲽ砾獭㞺⃐炣㔶䭮⇽㽯䮸㜺⯣㕻ฒ䊌䯠⚋႓↊⵿䓌笕⑮䠂栗㕩檍䭀࿏➪梈ፃ⵿ඐ翰♱屿檳㠕║岲剸烫#⼾⮤璎Ꭺ䳞㍕椤ド㕷⪺奕樦売࿄碠到ԣ㚜叱多嘖媜彵䪐ԥ㤵展䚀磊囶嘬摟噯樰ƺᖺ秲䴵Ļᗀ缿斦 昡怢⚩⡍૰氲㐀◅ØԞ⧉Ŀ⑨๩ș嘫偂ਜ਼ರ娠Ζ࡛ɼ䔧ż࿈⑍ƣά啁墠ᘡკ劺烣ばՄ䦴ǟ࿪ᡛባ㲖ㄞ൦䧣ジঁॶᆈ⤣ᅄ⧊㵁媏⏠尢 ࠁᣨᎢᩢᇹ˳灡凥ᜀ䣉রͨ䁺ᚌᱭƗ吣淊Ⅰ⇁䂘偐㝠的ీ偤Ǔរ灚䛈欢ш啡⡁ࢪೈ簽ᖧᦀ㥟ᨺඦ䂂ؼ倥兎乹ᘫ䐕ᕄ犤ତ牚͔响९挠〦榒᠘ᓄ䒀໇橤ـ敉咩捲砳⊩ኑ崢͊㰓₿恦㪹〶ᣲ婉⡢⁘璊梼ƩCు咪㇣ᩓ࠺ɜ崣沘̦ᠥ䓚Iे熊ᗠ汲備ી䉼dӥғ䲩୨䧩᮲㻥桜㝅总ख㲃䀠Ҕ䤒早ᯪ兿ṍ䎴௅᣺岺ɍ㋵˒L楦沦䴫䈮攘ⰴᅠ⦠ၳ⋘⦂ѳ犷䃝⓭⡊∣纫୺ኴ䋈ڥभ©ᓣᘢ⅌૰⑂䩖ҧ㭬喅ㆌ‥䤡ᘸ妿䅦憙㈜紮㽰ȥ⫠ⴐ匠მ䒩૰倹В䧕䋺ጀ殱㒴䍘⥓椅㼴ᖁᔘ䫋⫽≺怲x値搠ƙ盙⭵⟐塥㈺ᤖ⩶ⴔ⵵㧮凲堨楝⳱⡽妆㥏穊⡺峢㳖䄡Ꭻȉ㮤⁗儀↨પ☵懪ᗶ幋罊⭽έƒݺ⼫挐ⵕ署挊喋棞⯅ϑআ垖㛊ቝ⣠Ͳ瑦兺䫞ɽ㺆⵹ઠ⿉檰ލ仱✎噜ⱪ₽㻪䪥Į䷏ᮘ燪㧶䩎廃ǃ毉௵κ⣖忋皠檽已ൄ帺ᓀ㰉ؠ⑑ǒ榈䡛∵䩢斴䜠ሻ㫉ழ倷᙮ᢄ䙂⠅ᠨᕹ彃Ժ䌝␵玄嘢再䪬⥕杅Ր嶋巁઱┶杌េ䋊押⧣䑘啭娺兲筃㝐搭ᗲ䍎∉ᆅ㙱斻◪ᥳ沠捔彨呡溍紜殣拷ⷦ屦曟媋㧕௉斮绍擼ḳ⫽㷕峛ಮ橸凵⭶皾潢窝渕䥞㗎嘚柉⡏ⲵ⽴㒌䷃娤椝栩䫉廦ₓ᯿㭗㤗摪䁈垘ᤥ勸㕤㥻䟚嬧ク殃㞁痍槖溳彟⸞㇚ᛃ⯤斨㺄Ⲗ湬᧕满״巖幸ᦀᙔ桖瞜甚戋槭殕䋘इ嘻⚟槵㜗潤䉞琎ᙗ椝䍓綟倦緸ݠ积䃽䌹委㉤ଃ䇑㑒ż〴ൠ᥏ℏ໡枸਒桅摛◈㡇惓ܻ㜶攞෡ぺ৪樻㉛⮄Ի咜ᢳㆶ㜣࿒䛶稶ᤖ幰玝㙖瀬⨶揮幷佀沽䘝ᡳ䓚淚唶巏枛⹎ˢ⽺乿穕Ύ૓嵺㸊⺤㯴椿ͩ溲䰠䜓峃ୗ෶㒺皍ᨧ㇮㣫侭宻燅实䓭୧㤯Č✮簶䌎ៃ桝◦㨍≰ୠ簮䟊⚙旳勬矎橜⻸⮧㳕ܥ㲮範嚫咗瓢嶃椹揜㺧ې綩䔚亍坟㔖㫵吞䒁疮ᬣ䐪ᗪ䔧䡆ߞ究缆滍嫇ⷽ婃淚䖌禪⯀䛰戼䣩伃妼凫廛㩜旌徖㿹䟙⶯卥ύ争句娛旟篬穇Ϝᝪ敌❪流罚䏡㶧ᗲ區¯猓ສ筯ᗲⶵ䨌嗊໧牟䝪⡮嚑ᮌ敕䨏ⵙ篼縗ᡍ᥽猬縮㆛ 煭眗䚓纞珢端ጒ条㞾ኀ廲獬☆⸙㙸埼巿䒞䭪皯ఆ彯竎伈㷵滅毆忷ᛚ絴件✅⫚拾开絳䟽ᇌⴻ〚䦠t⧑䶩擋ऎ刑㮱㴵⼎桴篝㗝昶垓懟尮栾⨖ޭⶏ懾⩓ⶭ඼┾㯒㇃氳挖┓㶰ʘ扞繐↶ɤ捞↕໘璄搾䘮䏂䶅櫆痳⯍㱱揆䏵⯙ⳏ曾㏔务ᲃ⦆磱矒㘌楡‐ට沈᭮ഗ厹㑷懡㌕⁣㘇泡⸕珊海掾ᢖະ䈬ᙎḖᑄ峒捎䐔ᕏɤᧆ㐓ᡪ屑橁䶗㞮崏⟎晶㾱屚戞㎖痗絉擁䡖峜消ᝮၲ柜ɖ次搬⁰世梘徖៖൜ṁᐶ务ˎ武♱ၣ沾揪泀⡸⊍欆㥂緔͓满祓দ紻憁ᴨΩ䋘ᾁݴ㢓㴵汶琔澩綼ᶞⶓ߇㳄ᑮ夭Ꮘ≳敱⠫傘籔άƕ㏆ɲេ⚨䁲糸სگ⿋䎺ᗑ䩂墌甗懄Ж⦱緌ἁ末璞捖ᦞ↫ࢎϜ᣶曔ᯋ維桶厗ᯀ෪ፑ䇗羪甠ḱୡ券Ͼ⨒ޑ咜挞愮碮⑶泍ಪᷗ④㗰ᚱ喫珆≣淎Ჯ悜⍃桱ᤕၩ⌳湮⨩ɺ㲽桺㪩沒掓枑憕め䉒ᯑ匪⧊璘ᶑ᜕屡瓼ᡑ᜖౷䌑ᗾᤩ妼䐛斎绔咕᷊ᴱ㔨Ⱬጄ潩癫侳㑖ᓩゕ㒔絘ᓚ⺑ு㷥斑㺮䯙㱎ᄁ湭璝㸚ᒶ愩瑦岑ᖚ竑碃紜ἑ矴籮痞ሱ㾮䪍屍ྎ⩭咝ʹ漩呪⒊፲Ⴉ⌮扮Αᆖ㲬ኍ涩ᱱ爫ᒙጴፉ攪٬Ꮥᲁ☨檄䶹ᥞ⚗暎匌ẉ⺬媇喙ᄶŬ⮰叒Ẇ熮矘勆ᰉ∑⢚㶽泖ὑᙶዹ᭞≐现岫ᗉ堫㑳ͧዱ縮῕卭ᨠ渮ᩣ抙ᶉ䙪㞡䴾ᖱ枮庣糾ጚ¯㿏疢ᘞ໪ቦ懘権 ĕ悹瑙奢㹲㶲ಾ榦㌲ᢄ䓌᭦ⴢᛡ䓜曦✝熾ཤ搴㥓ಊ䳶ᡰ⍒ᔺ余⛈☓ㄴ売穔ㆲⰾ᳭خ㴃Ჵ⾎䚎㖓⤆䌊改宓䁶ᢲ偬ⷒ縍ᣟ⛬㨲ㄲ⴩砡⬫ᆾ壂ᘼ㿒ㆲ抭⟁㑽Ꮙ⭙敫嬫ᘂ㤚擶ⶒ粻㔂ᕵ䨃㢼瓷䕟已瀅磀䔜㋽䨋⊠␦㉂侰䊺⛞ⷼ⢃糤⦞┲Ά紌⢀㦫㉺ᤜⓁ䥓璂䳘禰⨫榰ὸᗱ㨓穴䋚Ⓛ↳ቿ㤂村╲ᴹⳎ▩⻝Ѱ଄塥♫⑻㋱✳埝爳̟䞆㸫嶽狦ᙌ㟪氊唁旑㩊掷抩攊㭢䕳᳃⚩㺓䉹㤊嘐㔝㖱㼦喎ㇲ砃㴷⠎㗌Ἰः旉⚪䐁㳐̢⭓ⓠr᣷潅梯䧬䌷㕝祚ࢬ禵兏秦⹛㱴⣷ᄤ䬢掴⃙旄亢箵勘㺚⬿ⱆ狝刚ं灵糝䥫仏୴࣐∜䥼䎄泓㗱僂殄䧺䖇䳄䙷⥌畀ᇪ榅㑅ㅚ़伴杓Ձ⯴禧⻖㧫䨲䖄烞啮ચ䎘䇵甮䮬叇濳喪⡜併ན统൪暵翻▰࿂䋇仔ᥦ⼬榴緹㕱䵤竵嫏ı燺璙盓䪉䰅ᓆ㭖㗔槚年០ㄦ仸桗㣑㦽༪癖⋙甧ࡶ屴㧂∄ⶭ㟷ዒ⤺⨶䁗͑⦼ⶄ汖壝⨋亦爵䗎ല横扗⫙ආ䵦帷嗱ⶸ榪䫖寣㘑㏼慗㫃槝ⵆ窴⥔㕣⤺予䀬㕔䒺毫⛢৴欒偖䫁㖩આ䨦恕䷫⾆湔㻋䵤੄潗揵攢淶甧ב֔格汕⇁൐淚桴烁瘈櫔呷畑疏⬖竖㻓ⶂ䨚䩵ໂ䵇⳪投答⶷ⵖ媗畖淕櫖嗶◈焢⩦润᷄◮瀀䮧⋎樘⾎嫖着䶎䩆翔䧄禄瀎惵⧊ᇇ⦠層᧙㕫⢦穅囉⬏ⴆ栵珜ב理冔۔帚淬極䭈ລ䣖䗵❙㶷ಎ緆巆樗எ乕Áᕍ䨎盗㿟疓஺䨨䇒嶕橽᫄⟂繳泖夕൵⧐缘凅㷲⽾嶄㷑奛侲澤෠緪⬔檴絜䶣ⵆ%⽜ᇅᘬ㥪⩪õႆᦫ橲拭ᓪᅂっ勰ᜉ㰡㓿匈ᆂ⢬䙲扞悹ઠ䀲㙊ź㧲晰抗晑ᄩ䂥㊶ᛱ猊汫㋱ᗹᾳ癥䂧Ꮡ㇨拖牌Ù⚭ཥ挷ᙴ⏩‰幏ᚵⲔὒঅ櫪糴濑㗉湒䚗ⳃ嶘䷮䷺盃綥溛᮶ׇ綈ᤶ耕䇟斳棢愮䂖ⶁⷢ唭᫅痐᥂众ᭋ畨ᢴ䨮䛋妠榠䤕㊆⸉汊湬䫚㵤ᾂ崖ⱁ㸖橾慭᷄匲ⶎ厕悄㈍⨖缕緅䏿厁樄㢜稇淲儕⿎ਁ᥮片᧞緋⮆吖抁᧻⮞扬䥟䶕ᮢ䙯䯔㴥佖䶗犜妀ᾧ⬖᫔㏭⼹䕯㏏ƩⲸ濵ᚕ͔滙䘭ᕒ㦯ᢦ筯炏ፀᬥ䕴䢘熄᭘䔭櫅獗ங䓗䪕⵿ᦘ振籘䵊Ⰺ笮俜祼ᨤ伯檋⍳ⶻの翝Ϸ椗⍗㚍ᶛゞ绯ぞ͙涞䉬秉ፎ⥩熗ϒ玠崩䭭⯇匤ấ祷滅ସ溡烘㆓涵Ჰ畭ዖ原⿉䡯߉䕂廡礗䗊☗ᢵ硔㟒嘐嵘䌄㥒䏑⻁籖梙緸嶔匮暓樓ᡅ拭জᆖ燲䛏嚊㻩涳ḗ叅䮹桙拍㛞旼橈绷亍⮢塮俏◔⯐帉䷬憊⭃ᦎ篮ₓఌ弙戬喝娟ή䵎㊙卽ᡉ孭䷉ᰂ塭仏࢙ᮖ桥种ᝍ൹廕穌㺛᮳἖弖ᶅ级濥悔⺂ہ歅碖䁆Ḁ঺熍Ǝ䬨ࢅ砆⍈᭑ᴭ嶷囡旼孙堔掓斷淄䶍ⷚ帕孍檍旘卶嵉绎涐獪弎纍纝步嫙烎䮁琅ⷡ廍㇚學ᦾ戎淔䎆巊䗇侍ஷ徵崭擟പ⦹徍暕稫ᥞ婬㶅㏾寽将㚟殱ᱽ廯΍䭽崎籯ࡉ斿氅儎敉箩湝怭溈篏婕媏ăᰍ嶍砼႙⯟ᰎ戾ᾈ⮺峡圴䷅䴰姖呏瞛卵弼而䵐ޒ瞵䘌悃嬪嫥漕℗宧䠽爕ϓ᧖煅昆㭉岴墠䘕嚕ަ⿅渖ㄅ䵫妉巍抓䮤㡎潎䩟䮺㧽冼೘淸ḝ炿㾔⠔㤖沽斞❌㤚俭⣃䝅栥岎筋⮴㩕簎柋箜㷍壏䔔殲㩥倽約ݸ欣疼ᢁ毘怍欮嶁ࠁ㤮爿➘⯓塨䘾ᦊᎶ㳢疽ຜᭇ᣽搴䤛㮄㼃粏㴖玂㴉洽療氀ẵ玕ᗎ⟬㲋丏⑎箁㠵䮾᪊ៜ㾓倏䆒孔ᡫ狾䔝㝉䀉掍┎㥒㫫篔猖᎙㬊䰿ᶎߥ㣳䞴ś⟣ⴽ眺潟❳彃睼䴎㮆㷋嘾ⳟ祶㻝墍垂᭤㹩掾䤝ᖏ㹓曾笃叫瀻巶侂ͻ漲挾䄐ឳ㣶瓿备ⶓ㴋摿呄அⶫ䅵圆欻㹴剿ඎ௛㠣穿┞⠞㳾䯖㮘⦇㸖䗼ϝ⠀碨粖瞍析ལ埛䴗㏟㲞渿Չ坠禋撏ऌ༽㢧坽∂伧廃神䆒⮨礻䩝䜘砈砧垕㈔᝘纓幝稐浉宝䥝炈⠝㱕惿㜄唲㧊嵜༁佧㣼獜ᔇᰖ彛檽ଐ㰒祛㜮甂㕏㻅摟稒盦⠭獏ㄙ㮪㲷愥㦆⿀筄䐎掌漵汫䫝⨆䞖硧六ሓ澬竁偾玍䝦缇䍬ෛᖤ砡煜䋰➷孷兟渌佛㹧₶ڈ㜹㱛機㌏⽛殇琽縅次籍翆孰末㲯幧␘⾡宯翼垀䠙樅䇶劔圹經侴䔆ྰ巗弜侐彺窡甼伅㭁㸎燞漁〘罗盌圂寶繶䮟氍彖籔橿ḉ琔綍羼㸆庹㹞篓機ᗽ搗⟸㮛峣力剚椈ʉᷘ㺪端栋ო徐姩㼦帕畿帚䷻嬁῜湕硻檥⺜瀖擠弦畯瀰䷺⚙1䞡庴⭿敿਼Ԓ᭹⽱ᴂ甓儞Ộ憋ߖ籔秅氟⯝耒᷶䂯ҧ璣䜶╊⼍璻嚼㩯根ռᒐ泴木䷰ष䁜礛㸃㏑曩碣愇᪝爬၏紸岒た举紛毉⼱㺋栠᩿㴢堖⃰ᾊ紟冝勡᰹⸁緛媄۔意᠜ȩ翨㍫ⵒ砏坾৚伉႞⻲ړ濵ₜ⏒ྯ䎖惓ˉ᷄攻ٮᆫ⑲᫄Ể㦬牕璱ᱴࢴ㈹᳤㌸អैɚᣠ䟂᳨ୁᢤ挲䌺⃈⋦䶲㴭ㆾ搧ၺҒཱྀ橆㣮犗ಕ┑弄ဠ粇熸㻜礏斿ሹ⠪⁡㽸絥疅倪㱘琼殾䈖㢏攇⸝ϱ俷㼾ˈ畀⯮洘紉埚㙚禨᫵ʜ厔ぉ悢ͭ炸㠺㬛䠴᳃㻄磝␀缽䦔㯻缧㒢๥䔁ᨧ氱ࡧ⫪㠵欧Ⲣ▕揲䵉絶㛸㊁ƚ吵妢瘸߬Ꭷ⋢጑ŷ᷷⃛皭䜁㰚㐌⁹䆿祫⯐崽䜨㇧⽠Ϥࣘ㌾⮦喃䑶慤ܢ曠竜ณⱥ烷簮ວ垡猧砹濂笄ᤨ᳙ᾝ撨ɂ⃀⋄ກ䙡硘漌㫜⇷䩭䅛Ვ吐㉊垙練౿失ⴥᘸ俞⋲簈Ố猢䨯㷳䣝䌘࢘㗆彙Կ硵因Ҫ➻㙜ڨ䟡罳В嚘☞俸㤾悙㛆䘔毨䃭粩籗彗㵢୘ひ峚∻瞾᜞禓朰祽ອ䉊ᾙ泬僰⫪昙⤺嶲㺸䘀ᝏᵂ⸭勾ཏΪ僐⤞඘倇碌嘴䞼᷀啭㟗婙悶ʽ࿬⏡坤଼Ǒㅦ娘Ꮸ甈粬⋠⢶涱獟䥖చᔌᾪ亱䖯洸嵃㊩ɤ氰౴㨱敤吹箺䆨䝆᠗ᘢⰕ姭㽌挬૿壡㳧尵恱㇤䘭憈傃✩੍ᣧΉಠ㜁ᡧ渴撋㹎䛒ᜈ曅尬᱋椖絞ࠨ㰁Ἑ耏沕ǒ墦ᷝ㄃憭L㤐ɇො㈱䔥挶ড়ᅕ㫎Ỉ暣⦪噝ࢵ䍓஋孑桇椲ゃ㆕姜᥯ᨂ∭т声搕盜⃖᱆猲ⷔ⺭䜊浙ǌ涨翽䤏掝௻䗾䅧伶皹ी➈ቘ䡃ኮ巻佉揩㌤䅱₻䘿㱲㪢磬ᛈ峢⡨湍ᢼͮ㋢㞑ࡦ炰㲓ऺ儾ᑨ䠃䠔偌墾䲧ୢ㪱ⶈ漴ぽ焬䗘᷄叢⾪硗䖃搔佊寱繋墻⟏ㅴז暯㡣⊮䳴㣢巧ඨ㊑壧ဳ塧滵㧀ᒤ䊲⦪⥔攔投൸⬱ⷸ猿Ⲝㅯ䓖ᓤ䨂ᐮ塋擛ύ࢐⻱䬙欸㒂溆䟜ᴟ♲稕奚浶ᐜྒちç缼⿛康䠑ᘤ䤜ၫɚ⢡畤伮伒े⛄䂝缉❬ᑆಝ䎷嗾冚ɴ䶋䩖ᓇ⢶䪞ᅚ⒜ᔄ燂⒭ᙌ䣋⋏㓟䣉☤䪷ʃᇫ◹Ữ᎝溯㹝㒶Ꮾ俊⯑㽤笴檐䄠➙ၟ⾳⁫੊Ⴉ⊂౅勩ᡅ㶊⩪ǒ➭᭐擳ᠮ䵛Í掐୲ㄊῆ㒹䧓兵☱ᔟㄲ佯敇㓋挖付ㆉ翄ᬾ灣त⒚᳨嗳帨矶璮፜䩒ゑ䈙庿犀䥿◨៘巽䎀㷤ᾘͽЩ䢉⥆᜻痀ᦨ䯩ሬ䛃⡪橝Ӊ㲲䧼㨹چ焷㢃纷⬉Ṵ儳⒩т碢剈䣦⋩আ憴֭䧹Ⓗᦪ᧲澫ⵓ棎⍾ॆ㪰⼛紷粃楍✦ᛴ勢ɮ䑈綀劐䴕厹㱇㦰䉴⥩䝁᬴塓ᮨ扛㣈㍗烲⚩᧻為垡᤹⠍暛⋒㱩孍࣓ኊ㋂☹愇ᾇ⊎ᤢ㧒ᠵ㢓瀗㉣夙琺䰨⋹⹄䢼ᒒ妞┖歬䏓彯⭏哸˃匸⥱垇槎發䧱⠓ᣄ俓䩨䍕┙吐૦ㄉ碇挅亃憱擸ᬓ㗓◯⍂徝卲仦㛞䟧㎳噾ಚ晙ោ旲㧪繆瓳㏛ઍ唖㻥ⶴ噺ᨍ⟝ᄸ恳ၬ㭆ഇ㈻䫲⴮朅Ʒ晨ⱳ┌⍔垒獭䯽⒳㵅亲ₙ粄⺸㙩ㆦ▍Ṹ沒䶴屜擤珵乮➮㦅 恸㧟昳Ờ慂秭ፃ撧劫䥦㗉ਅླ⚝妊㮿ᵼ琣ྔනႡ౲ऱ嵁䚰⒊楅價Ӯᗲཨ੔ᑐ㈵൶┠䍦由䅉⢎䔚ᯬ䢃⋩䭀㑑n஺಑䗰㚦沁梏䓂ᐤ䧑⃣紩岮犏ಲ☑娄笄᜸湭秫䑂ᨌ䱳殨睞ᓹ剳灐㱹℅ᚽ᚞绦柠儼朳⏭⋼㳣犥侮⚎ᰛ້ų⛉擵ឬ櫳⯫罝墭獛૾⼉ḅઇ庍䇂ܠ彣ݲŭɊ⢱።䤺㸩ⴶႳ养㧾敟Ḭ忓ჩ睛ӄ独⼞⸥΄ၵゐ渴擰抄措ఫÞ筼䮇䢜㤉⛧沸投⧺曵ᦼ嬲⡌㕐峰䫧䥎⇥嚙≱⹾յ撉፼磸ᓔൊ䬷㏏䢪㕱圄Ὰښ◞撁‌癫濬汍担㲪ⰾ⫥؄䞷䪘╸ᑴ奤番။ᣋⴇቹ൚⍙綄籵妖斻旫䰘玍筏壜匞䮯伢㔙滅扵Ѿ╫䙥ዼ䩫獈୎ᒪ䬬⯴㬱㼅䊾䪎敟昴嶂䃃㙉䫼罊㐂乙㚎င㖲乲滞ᘭ欢彽烍泉募泞༏娅劶㎄穭冖暝᥼絒⍌თ❹拹䱠⪅㢇繻ᥰᕉ੟ᵍ㐓᥎睍粳୑⣹㚞塷㱽ű憻❧ᐤ䑪摴品Ჳ䭬ⷉ⤉猴憏䖋䧊哙 爫ŋፍ̎䬌⡞⸅沨楴疽ᨀ䚂妜窫半䱇䳯昏伅ↅ年㉼奶▢嘧᱊快ިᓖ犤⫰⩥㒎ᤆ๷ຜ嗮ᑚᴪ嵫ᫌ峗ⴋ䬫ต⢵㡴ɸ祹ᗛ擜寲燋ᅈ糓哏䮂⮨ㆵ毫䒷ᲄ䥷柒圌剪ứ泫泝ଶⴎ㾵堆各ᖚ敾哵ᭌ紓䏩壍ᬍ剓⮵㴵᜴߂ᕮᦾះᬘ䬒ዌ繒抧䫭俚⯅仴敼൩唣ᜀ唸縪⍏䓏ࢹᎏ丆⺅䝴䅿典ᕏ攸忈䇲ᇊ䛀䣚吃⾍ㄵ姴兺空ᗊ枠哊懳杋⽑㳽փⶌ◅扴䶼䶙娄嘠厚啊憪曚዁ቀࣞ㽕槤ڴⵧ᥅咧ᙺ䁊矮滝举⨧ᐅ㗵Ŵ᭱畳㗪堄忐仫៏竚竼緛ⶃ䛑拄枴絧䖿圮億䠊ᝊፔ㪿≚⡎〕楷಺䖍妫囲呒絋ᛋ⻊ⲵ⌳್㝥㆚儲ƀḹ䓌弊䛣⹎㛅勤櫧⡒㝉ੵᤈͪ女暃፲攺㣋峆䛏氐渐㮱ᵴ罽ᶋබ䔠彚暊㡎燙㬁䭍⢣㲶儘♰㏕嗅啗Ṻ恋䊍ⓚ嬇⪶⤶㌩営᭻፮ශ昁塪䄻רۛ⽎橘椭㟕烴ቲ啠祾ᖥ冚憺Ꮚ⛊㬀䮦㠝㢭壔᝼΀旖㜑姐嗊犉䳈⛆ⷜ洳㢴嫷僿ⶑ䕸㜥忼桻㧫㛜梥㏬栣㏾᭧⬸㟔祰噅崚湋侪峕磘欴櫵⤥♖畺䅬畊㝋≦哭旪⻈ᓛ᭪梓㱚㠥呾⮍喻基咦忘仍⇅欟᫄泣♭绶盲ᮍ൹⟱厴䥫㦋೶竃䰏Ⱶ㏵敷ۻ厊湃嗱匚歪㝎᧋ᛨ爭⹥⽍ៗ幽㍹喔呺婶缺忨狒囚嶮欂䴭㏕嵱㭢⸋圁囶絪᷈ⷜ㝕ᮖ䣳⵹䟴併筿喵⠉帶穻柊ϛ㲰㪨歉㽍⭔図㍺浅㓪᧖䐸⑎⑈⍴䎪଱劥䲥婬戧ؔ៨柲ጫ甯咵㉐◸⺛䮥ᦳ瑠ㆡҕׄᡂ帄㙁㑌⊽䧺࿑叁椴稺㤼䕝Ьᣂ䏩䩍ౙ曷屯ⰳⰎ䏔Ⳏ湭㔦ᐾ優䋲媋寕圍⯺棊㤹縄拱ޘ䷁囶ᅦ祚咏巕竨㗥⸗㊾൵Ḅ禊㔤琥搾歛䂭ⷌ紕媅ྦྷ⮹睔ჵ嵷ᗨ㓃嫩ᩛኈ揑囫嬕冋㯵ɵ勷瞇ⷼ⑹埲炛熎Ỉ㚨簞楫㜽叶ၷ❬浆㞅尰坻ᓭ⟂ݢ婓漙⽕⚄怶ᦜ凰㙬嬦敽ई㯐廃宗⦗㾕㫶ཹև嶩㔃后幚城⟘ҩ䴂殛⌵汗㓹ᮔ㕫杼壦戚㈋㥙䛤穢⪇⛶◗㮎供ᶹ皓寴亚ᩈ嗅㻏ᮡ⺗㟭㫗凱䍥㵸琩帎瓺ဌ䗍绵᪚汊Ⓗߴ㻵㾌㵐ᚘᵮ嶚爊᧟开㭘䴧さ✔㿲㕑ᜩᕞ䝄㐎⡮䊻㮦仧㦝ᗦ埴睺▀໛嗞篛㷭濉䆺穕⹫⤝⟗忲杯㘇瘖啾碚㪌叝⪣窛汳ṝ剶罴侐䎅᪨㞭㤛怌俄ᓿ䩢澣㎵怬睺é涞㖷夡刊戋濖Ǟ簀‗ⱅ剆敺⎟ⶺ㚼娖䞚㞈㓌㚤㊧䷇ⷅ䧴᧴ℂΫ㟈㳖堛儉燖໎㯇橁⺣䋴奿Ვ洩䔠㕶䠧氹ᢜǓغ棐炍㸬學羜䎛᜿夁災戾䂚⒪㨳⨛㜍暶⏰ޝ紭姭嚆掛沍࿃⇈㩙熧⟉㐊瑝⽾㴦ೄ㒁婧⤍ᷓል穝涐矃祔絽㾉焭眷ᐺ玚㮳痆䣔ݏ檰暃凔捾᭿派ഀ㽮偫എ⟗䓳稪澈氡洭ᶽ杸数㟤㱺殺炋璉຿嶬Ḹ瓣䓄˽፹⏙畬㪶䛧䕎㳨凫᫤ᵠ縍㖯寽ᄅ⍴盖弡抦㾩⛕绠✶ᬿⴃ⻆獳儌ॾ砈㔑剂⼹ោ㈗䟮檠淝岬繝澀䎤㔼㱱禜撈෗䇉㉊᢫㙣㠬੗壡̡ླ᫁灧ⴽҜ⤐䞪沨矉⮭桔玜絎㙄㝟㙆殩嗔庢⟫滨溳җ硗ᄙጨโ㙡淂₸忙圕䝐ᤀ㬣桬奐㓢㸐䴅囦硚䔎卍仞♙栴篃౭ⱕ䔒⏨矏凡望疋ಇ䆩䝑ᯨ盝㾮ਖ਼攁ᷨ࿉卩䮦攏ʏ槎簐ᦤ橓ڮ㩴検揄ತ㨞潆ᴸ䒋刂ⷂ᤯仙ح奰礆䘙琽嫡䫴⺿⒓䈗⟘᧩⯳ݬ結ᄝॢය㴖䗆矌檂∔䲕ᾠ榳朘籑⪌ᐙ擟媉焛යڌ峐䝳 絓⑘穝甞㐝ཚ㮩岸㊿⻣槪曣᥄盃Ֆ畞ⶽ䍝ᑌ㻉狦啊檊盗فᲄ罳榮㝔㙭䏑䳑勁䎇ᓎຒ槱柮᭤猃䳭K来⒄ᛴ䕂٣ቕ௎硥㨱䂁⩽〰旺凃⒗䡋娿ዚ穑⯗䋕㮬ヷ㙽䬳⃒ᅵ䚚瑨傎咫繆ᯁ⋷ൎ❗㼫┵ṩ瑟䛗ೡ徑匛ູゐ懂穫ᶘ捃奯䱓彵㎋倝傉䫇宼᫐Ệ松榌氃圧屝筴ᐙೊ㯹琚⚺࿙刓☿ỡ⫳㇬浑᳹⹳佶㍙擆嗎䪟৅晋᭹㭳問坞㴍䎓ಀ儁偆丹Ⲕঢ়៷⢄痆仭籛䃳绽眺㳁䉆ƻї䗨㰄府檣䧥՚☼縄ⱏ奥犣呾棖䗕簇᫮䳓࠭㉒挊獐ൊㆶ䒇疼ຄ∎⟉Ẑ璽琯存㓵␗ᑙ㗗Ყ乽᧖秴围Ὢ粣ၗ䵴勢䆟♬㠡䴶̻冒ᖰ洸廲涁㣏㋟匛஦⼅㫉宷䜼糹妰曒嬤竫⅌摖㴏匷䵭喙煷Ѝ籀㗊❊婋ㅫᅅ糑㑓ᖏᇼ㹉売؏֍䆿᭫ᮔ晋旮瓔㴝⭝⼜㍕䛲K府喯ᙻ浈碳穬⛙ӽ䮠瓽ユ䧌点㦀㨉ᚧᯀ〱ᑬ獳狳娟瓺在䞻ࢊᚚ፡㉣⼥⏋熯拘哭㍑云㲅䂛স喃⦱坶᫒瘋Ꮾ法᫹᎕伕㽕懦䭻ᦇ䦯反᨟㛳೬桓उᢑྍㅥ滶盈⪢㓴䚮墂穋冬瓔୥毳䰹㶕冶勋ᖇ擧嚶ᴡⅵ䏮⑞೷殻໿尖巻Ḋ᪉↲坼忚橻奎㣹僽ᬷ౿ᄭ宺橺㪙燁䜑ᮘ緋擆㵒䜗揂溳㚼䕆哺⊜斣杻᢫岋⊌⪱竤浪汈㌹䕗ļ劚丄枉塲纻ᫍ‶約൛㘈㤑秖㢼宁㧍ឡ牦滻⻍壑烧஄瀕㏍䯳勾ʏ෫ឥ屶揓኏ᕗ优䯓㗦㩵䁖楺ឍ减᝱ᬦ磻ᕏ㏔䤃⮓䳇㔵䧶˸枅㧌瘲学禳ಌ◐滲͠漳剽糖涿ត嗟㚖Ḳ槫䶌ᛘౢ㏽㝯㤙䪇幻ǀ䋸眼涆ⶻ⃌㧟孷ᯠ攓㧅痗槽守㷑噧嵄櫛枏珙ᜁ㮚涿忥䯷攻㶔稆搒幪罃愌㥐⻪㵭泳㊜攧篽⻃巧瘺嬪構࣎篚欟᭬⻥㲭焗⣺㾌㷜盘嬧㦽᲏睗ᜇ孼㡏㋉化櫽沃㧇箋姜筻㠏峑缉捍溣㴣綻ߺ淛᧱➍漊樻ˬ⿐疓⯨ᾫ氾扖矿ᶁⷮ癃䷮昛㰼䡒椘ܹⱹ㝝埗ӼĄ◑㜚姎悝䪎䂒㽰氚沣㔣吳淿媊⏝圫ᡚ磓ᛌ䒓ᛤ䶈ᶽ㑍撮灚嶉淁橽崡炋ᚙổ缅䏾濈煣䵧櫿ᎍ㷽ุ㬑毾䌼墜㇪瘌ᵓグ楐敃珘⎏暥檉ѽᨵ䗱ໄ樶䈄ᣢ栶䡿Ƒp糀寎☫杠硻⢂஢甴緖盛≈ဣ֭ᄌゑ䜫夵稶㝾୾᩻剥䯀摹ᾌ⦤盭弎拻庍ⷖ欍箂敕噽咮拌検㷛嘸㿱篧㬼䏾⍮⎊ᰧ㨁囧唼⍐嗄囹ᡘ摛㝏ᚙਇ䭯仗㛣屛ず愞Є䫌㮦琵ҍ巸Ụ䠓滬籜甮絻䤚ᜌ㜴㴎嗝㼾㚑⼟筿ᶩ㐽桯䝜礙㗅ᶗ峙擧Џ抗ᒜ㮷⸐筙棯埸䴗⣷亼㾙旧ᴎ䓛䈆ᰖഺ咹䁏佺̇綿㝉焚练灼ຓ⇮䝰嵌猫構ᇺᮚ岳㜓ᯙ拕䐾໙䘊ݖ浬祾幏㝝㤝ෂ⹇峾撝羾燙䬞᭓ἢ磝斖㡙㾕㷿囕怚穷Ⱦ斖旾笨屒凣叼孿㍔緁亙㴓⾷欿Җᎊ枂Ἢ灅摖孉䤝揷睇巶箛懏斚⼓䝴尤狋垆ډ皈嗨⹠㦅汛ᗌ⟲紉䞕ⲫ㟖瑗筺嬑珝殾㬀朷榾綐眘埊廚琓䄂㫚ㄕ㏠⹖㰕殇䣬玝⍨✺忏㳴䥏㮻጖ந砕㶩掍⍽䙺有垣Ể痽䈮㷻കᶻ矑㼱眷唽䖐☜枲幌缋簗ớ熖㶲࿗畍搷䚴嶙⸆䟠 吱䴏ᒫ䦂珶อ㰃✇⳽冞勨䴫۵塋擮ǩଔ㰃澽㸊憇敖巗崌宁垟㶄瀗䓽́簊癁㻍汇槾ᢛḙ析怎狻呦䣛䞇᧥穢屮撇攏算漊㠅俆玛椮὚慵㯺䠑楙昷∽徙◧矴嶀㸛䔎櫙ܟ簆⼠絙窵⹖ෝงᝧ尠㼻缮♴उϤṰ䀎懧䆌㎚ᗽ矲ᴞ筃煎㮻紐専矝㥱累╿䢐ฝ䰊Ὴ矹撷୾䌂᯦潀㴣℗图℔㻪ទ岾璽哇柜⺊篠嬘緝禯燾歜Ᏼ坆⺲硣氏∉ᜈ䠟⽨结痷派ࡖต࿌己绫䌾せ᤟ா瀎㩭攭㺏㤔ᘕ瞮庻㤍䓎㚚伛Ⱋ枠稑纗ᣞ㖹縏宒㼳ᐻ帧䲸漞㜇渻㯵縷灞Ֆ渐卼ḥ㗻纾↝猏审⽂絓球矾ⴟ㷹࿙岩緥崊滹ᒗ搇ἤ幃潳㝟ῑ珥ཪ㸝㕅剾ཿਙ川溂㫯〝♝ᶑᔁ伺⼹皽儎ໝ㘅㟙仼㭽潗䁅㟓巼瞲㱎翘洲䎟ᛰᏝ俧⮺瑗䷾䏛氘㬺㽵㻕䕾╀娩Ꮿ栙潁⠓憕罙䧠கᴡ㥎䅢ՙ唕㊍娵渠䋁榲惓⡿؊癣禂ⱟ竤壵僆么ڀᬫ✸䷱槨Უڱ丗悬⥛Ɨ稊௄㖕ി岿Þߠ撀⻐团緩橀⎾ྪ伀嫉榄䚞Ɑ⼦搭ᾌ䌲☷ⵛ搋厢ᛥ繂敥佡哭А⭤刮帪㨁窤䘮瑅榦棌຤رᥪ⸮穙〶ஸҠ 剚䀠┤䀥䁨ؠᗀᕃ‸乼恐қᙔ穲奧呞∣択䁸㒘㖧Ḋ擖弤礋意⻟炘漌澝㷅珗旿⺙⼐䰒ḹ㻜翓⧝洓挈㽏㺜僗瀚皽䜁ᶙ㼇䧰䥿ᖞᜦ堛䌺翰䮸㛞㚫氒劝₭絗糿寱⸓㟽怚䁛煀Ꮮ奥㰞䪗㹐ԗ斴澟匕⌈筷乞礖檿侟ጟ垥♼筍潭ま羟䯣澥㺯绉䥾悜⸓䌯幍 Ⴉ橹㹕㇯牕奓琕♂䴊绰䩿挩`堐纝㿋籗箟㎜⸐瀖ね糗盿䯞㒂砇徧ႝ紞⁯㷞䜘࿶架ᬥ้緧箧瑃桗䩟ឦ=吙』೩ᾯ⾅纞㶻㧏癹䳗嘄㼞ⓔ䒁ပⰋԴ翆归纷緌牷灗枟廴О笝圛—⚯㟱澭傇㼆恟笰ė漈៟῀“壊愖愄ῲ㮳睅縭帐祙璿椠㘠䚮緝墙㺐ᘀ䁘l坰Ȋ㳳窉獋滟䝯㢔 粚㷓竮w悪ᜠ憞簣䘙倒氌⁖ፉû纊͈ٻ盀ᮏ嚠玞稢倢ᠨ砃㰥䂗㽖ǿ緡灺ݞψ᭠䠠傡务簩〫䔼䜶ā媚͋ķ燥≿壠剰ࢢ䪰怠中᰻ء䂼⩃䡨ݿ狏撏䋠嶞⬣บ氭䀀恝忓öž籘Ҙ઱ⳏ忰ᾡ¢䄦欗簎珰⽤ŀɲ礶烅恗崦බⳜ⎙搗匈෿憱枏ỳ㱝㢽焣擻哏ᨡ䧬䆚ǁо烬ၩ罣Ƥɏ磤୨ᆑܟ♡䬢倘氨级⁕御℗纎籼֟琏潏Ꮰ環䰠搡⨮䨨ࡋ䁬悼⪓΂אከᑠ㦀痈懕焥⺢␺硝懊⃳ȉ˨քಟ涀☟㶡䜢䔦尩ᐻత炙⃇瀷Мռৈᯣ巏ҡ悼滙جڂ桂⟒䝮ģ喓筊眈ᯠ㙟㷾䩝̥ᨫ䠱䑎㟈ྔ縬汝ろㄠۀ➟㜮䘬䏲渪⩯㡙ၲ則䅫ɝſ畸ᆰヿ㵁ජ䂥爩ȸ⡀炑№ư䊑઼༐ᬨ㫀䷡洣㢦ဗἠ⿼ႛყ䅦ξޒ୴ᏁḀ扡禢⤥瑁ⰸ‭ゟႪǹ͖ܢ෸ᄀ㑰枞䎢渧ส䨽ђ偼ᄋ䅘䐊⦁煤ᢗ娉ᠮ礢䈧嚑࠱桓ឭឌ应崇稔೫⻩刏⸾㕜Ⱉ⤮䞅劣吶↌ӹ֜ನᇈ⮰仞䕘昦㈫ᨸї႖惛Ŷ䍡֪༤ᅈ⠟㓁玢Ɫ⸭㨷忡⡡缼Ǫ䎯硜ৰ䧨㳟㛁堩㪧⺡㘵❨梔3™䏭Ԫౌᾰ㫰绡季抧尪䈽䰢傌儘ⅼʭॹ瞫槷䠠嶎ㅝ撥䐓ḏ濪ʸ䂻廽䴒礲ࢻ構兟ⲡ˼ᮦ吐傄偂と㩺ⅲŔڽ♬ឿ䧐帡㓢Ფ㌯㘻硗䡹É¢䈫֒䉌ᜟ䦠榁⎣┥K砵ⱗ恫傤ℯ䐋ހ࿍સ⇐綈㛣䐦弫ぅ汓炂ࣦ䪝䎉−ਜᑘ【仡䁂並䀗娺ɑ桬炸⇵䋀䑎೹❰†撡༽懙䠓䬅䑛㢛䕋床呣ݏ㓇⨇剐挞♃䠤෗稆滱䞴惱碯䎀၁஢ᑆᤨ狡俣䚦炭縳⁄㡨儑懮͇њຢ⥸⟠䶁桃䲦悭м籟₊ࣶ戏䉰䚁༥຤㽰勄ᾣ㬙縭怇䉟ᢒ䤟懃䉫Ѯୌᕘ㲨䇀䩃ၥ攫㨰⣶㾢⾞ȁᴐ穙研᫥䙯ẖ㷣㦚᳓缄㱆寅奕懧㵋।瞻斘⍟⍖愙垰久瀄偢⑲儅㻭䉛۩䖲ᗈ㹨羁层禥⠨ᄰɏばगᅀ⍅։ठฤ❨由䠵祦ᬬᔲ籂摢ᑲ凶⋰䑄༌ᱴ㬣㘱፣㏁ᒪ氲牕⒝⤕ᄾ⍔䔝ᑗ⭘⪨徱煭耘稫瀲ῠ⒀䃐凔䱂䕎珤ᴿ䁟̱痽瀧毓∳瑜碄㝍ء㴯㦩థ৴㸨冱啢♦恇申摁⒗烊兙μ䘱ொᱤ⻰䑁ૢⵥ丫㔺婏ᑡ䣹䇯∦䚹౸Ỹ㘈沸⭂㶥挃ഹ⩒㒅僂ᆀ䌺䜣ࣂᴈ㰸瞎㩂ᗘ亪稺䙥箳䖁ț⋇筎皠ᠴⲏ㴞扢冤Щ掋ౝᒕႻ愿㱟᪳瀷⋃ʿᙢⲽ嘁犑ƀ柰及摕ᠪ痗箈䗱䇯儿ȶ溜⋦Ⱡ䬿⧽ְ徆亲ᓚࣨ嘈⾥幥᧨≌㵙☑㨣៱䢎㍷₯⊤慩ࡀẟ䐐嶱⿣㠚氒㤵ᩏ瑸烹兄⊡䗑ෂỔ㱐窮ኂ݋᢫稷婞淈䄊ㅛᲀݦ㎯浀㴈楁䂌⌧ᢓ┶篦ᣂコㆰ挎ݣ๦ᑦḈ橑㈢盧⪭紻⩉池᢭ᆄ⏺ۥ盭恨▐捡口䦛⎭㐱ῲ䲀㣣兔护秳౜ᅅ劏ાჂㆤ倯ఱ䩆䡦缰2排䜤੮᫨╘䣱⑂晥撮嬹穖翝羜ᅙ捼䓺஺ᶬⷸ棊侼㈙䮮Գ班➿声暸᳉䟷ฮለ⪧ᰡڃ籦㞮ㄲ晎Ლፌ繐⍸फ़༊ᲄ㟈䋈甃敤炫ဳṞ汦᤟典捨䕕ࠬᱼ⦐兑佢䈛撓ስ⹓ࡧ宅煚ɱݥেⰻ庸籱\\ᝤ⊕刄ቕ㤖㇊ʾ炈࠾ᷧᓸ拞ሂࣥ厯༶⩒㱥⤟䈈接ܶࡾጌ㳐奡囂玦欨䌻㹒②ӧ燲䇳䘰俍Ҭ㒘嘱᠂Τ⡩⤵⅍⑭ӯᇭ⎑䑐䯲ᙛ䤰紱″⮦䔖㐶ŝ淑ݨপ䋂䖑ು拝岏஑揢淥侬ऴㇵ䲜ヿ勦搇慠亴ຌↀ旑ጣ⑆徯ᠰᅚ㑰䔇ㆠ授□ദᅂ㹰猩˂⪤憫㴼ⅇ抂ᣁ儸⏄䝠࣮គ㚘䏑崂湦ឩ缳䙛摾ᤙ戞␗樠䩞᪨㉘斑ᓃΏ䀪ᜱ䯣䒅府−㳤ى盱Ⴔ㴥֑⨍੄ₔ⠹㹕秆ӑ䬔䐏ࠉ഑ᗴ㯤檑㈂烧Ɱ昿㉗ᢝ䓧ㅱቤ⑍ࢶⷄ㷤䝱∂⦦塮ҷ橏抋Ⓛ᣼ፘ✐䧑ၘ㰈䗁䨳ᣧ©䒶⡜≪梤䦋⍷䜽නṼ⥈䲶⯂Ɽ⁨䠃䥊a磕熋嶘䐬ಆᷔ㦸枑嘝框櫑ᢷ䅗ₘ撫ㇱɨ⚔䧖ᷲ㱄树㴃忦嶭㢳ᑋ㊃ӡ煭ኾ䟿চᛢ⎤嬩妲汆沩粵ṏ牧碵䥿拶✢䬒᳔㟨盩獼◤੯஀㥞⊈Ҭ䧉㳗ּ以→╻㞦ᣃ筛ᮭ儀俷≲ӿỈዛ䗓૳䯼⼐丩ⴣჅ䶨粹ㅋ牶ㄍə䌭穙໮ᄲ㺘炩朳≆ᚩ̺՗ઘᓼৃጏ䓔䨁Ḫิ䓩հࣅ㕫㻄䡏䊂䤟䨈匡⚂䦑ᶪ⟨溱ᩂ⯦ㄒ岼♘ʏ朥঄友䖄䰞Ẓ㞐窩₼⥄湫櫊㹂瑭ཀᨦᏊⓦ疙ዊ▤瑉缲䑇婨似䕌䉣䢾䦱Ꮘ⓪䠹ᄨ䢄塉䤳扦䍪碴⩎㉦哉䨊刱ℊ主⒪⑴坩ㅳ燅╪㢰⹗粀擇⇣ኖ⓺人摪⎘䭉⸃㭤瞨㾀㩖⟞Ⓖ廐ሯز侯泇䎛ᩩ犲仇ᅖ䔈ㅝ矍ⓚٙ⊭䓡玙჊ˤ突⣳彄䭭粶ᕉ㊐炧োሺ䟌䤥ᄤ㋴䣩㹳硇䍮䲻䵙㩤㓎ড቏⟬䦭ᮂ⣿ӱ⍳ɇ㝮䒵䕌≼ⓚ樘删⚛ରḌ㘅໱犃慤άػ䥆纾哽伛䎂䖧୚ὣ佤煾䞲熤繷崱⸾㪙䒡⥫勌❦䵽ኪ㶔禉ᧃ秧暬᜷ᕞ䉺㒯আጷ◞ཝ᪚⃔嘉⩒㓄㺭䚿㵃㩭⢪樘㊷䝮ྜྷቦㅄ疦绳䐘Œᘀ珠ڟ壽熕招┽๤ᘊ⹈煩䐳䏅㥕欏͂㪕͌凜ᤲ㰐晩淬⊥㩮䂜唛呤⬺߿ႪШ㹌ᐵ䕚䁷⇀㳇ᾰ亜䤛⪒ᦸ椬智୬㹊掶ǋ੗⻳䭸杮ᶃ嵛ز寋䤰沕⼾๗拨旁䣃ᆦ▔勢兲姤纬䪷䍈੹唌䤣粘ݽ၊旙廴纎ᄝ䝇㞭඀⛳婺䔎槁䌩م俸搊♠懩⤃⏄⤫ఴ祃䪐癎⺩抯⟜䥝Ὰ⨘庉ͳ᧥ᣫ伽୔檌哺燛㶖➩串氚㵕䀉㖼䊄㭫漺ፁ岃㓍າ㌹☮䷍扪ⴐ䕩௢啺㩔亴卜䭟㣹榒絓❔仭ᬪ㧌䋩㹣濤╨ʷ楉᪁എ娟揄⒍ਪᗔ㘬䂹懓淅㋫ඳ䭌♬䒩ᥰ㉯䜵侻ᚶㆌ痱穜≦̖弸楐ᙣⲼ榳ፈ暤䩗撖㉌䧹䓲嗇ㄯ嚸䶯嚅ᴡ娕帎朶疕ᕪ㷴瞉羍⇤ᥪ㌂⑌劌䴙ķ扶晉䵅䯇ᬤ曹㫢疄ᝪ־呂๫Ⳑ䦈势⒂䧽ᬚ⢬宩乒㔄䇫⪶݉噤ᴞ㧲䄫➜౔ᓮ㶀搉ⷲ洄彭䖷ᕓ㊂唔榞籝䐵䨝኶⤏ᇩ忒❇ᑬ劳屈ᱽೣ熺቞摀䫃栊㖴悉㊒埤䍭厺䍔๾泦㤧㏨♫三ᜮ€疉ᓳ狇睯㔳杕≴ᓞ㦖牢松䳒፦㇌堹穒矇礭憸煕䚎甓⨑ኵ♂ె᩼⇀玉ᥓ梦㗨新嗳ᮨ䲷夳㎱晢㉉ፖ㗘儉⊒樅䫬咹㱈᪂᝕娊ȹؙ䪄ᵐ㮌濙巓㫇ᾨ㮾き噴Ⳉ祑㋚柛乃჎㒬俙繳㜄寫暴ᝄ⹡僆械獭٧亝ῲ㴌篙禒߆ᇨ秫㕟㉪㲲禷⏳旖䳫ᣋ孌䰖婽屧珪梸⽇⊑㲲奟㋫敍䵺攽儬偙ܓ圇䣨㎰ཌẂ撹秲猇旛䤞⪺㿜戉库丆㹬樸ཚ䙧惀֔㋇昮ইᕎ⓴筙妒㗆៪箹絊癲㳛⦒Ꮪ筅ག⍝䊴䐡恓哆䏭匽㥚㙡᳛䦠㶰␦伽᥾ヷᔉ劁峇⧪シ罇周紛㧗另䗟亠华⟜堙ྒ惥煨䊿⃁粃̇祁珧擹ଷ᛾㼔欥叓焄㙨熳罙㹮㺚䅈ன◀⣷ᦞⰠ嘥㣓㬇瞯殺彝皗瓦⹾㶨ᚻ䤎ᛪ㋌冩ẘ珆ᯪྷ着ⅰ咷禦區᝛亵ᕁ⾔眥礒Ɔ߮ẽダƆヺ᧢玣攫乍ᘶ㓔磉ᢓ䛆⑍㮻ेੲ糤֩犘暍ఃᓬ㙷ڙώ粛㏯澽䯷๴洘ॲ㉭曇䨣槎㒼媆嗒ᔇ㊭垰᧿暐Ჯؕ㋜ᘪ䰠垁Ⰸ䒥ធ沆ᴫ瞽ࣗ䅵⋚㧣珜៣ྥ ㄴ梥昪棥ᷨ⚴烂ᆔ䋈䔨਩䝋䴚擺㜌冥徃将㏭⑳䃛຋洋奭扵栈Ⰲᘖ㥢楹ప㯸⫨↿้چë־ట更⨐啞∔䎥ᆫᗅ䙉㡱絝养ӧ秐挤ᖯ䰈寊あ烄兲㜷໫Ѵ棆ṻ璩䘘掊ݬ⳨實⫒㼹⒫଴剈娂壏⹾˦焤௒ᒿ䥉ᱡ䇴楉綫㯚⤨⦻狣䱪䳄䉟㳩稴瘆’䏄ᶹ䆃甙਱妸䀣₉䳙椌籌擫ੑ䝌┿ⶹ痱紛ᖩ壪噋ך壼ᘾ㏥稪ⲷ桾៬祥笒ᧄ`厶磖慴粨姫፹旐⤟Ⴎ♂瓥㳓毥晋摿畘᧚䋬㦺௦晼䯹ᯁ㎂䄉⌒玆癈徽䓕ᒎኪ֗⌏晪Ⰰ匪⛢嵥㥪Ḇ懭౼棃ↂ烄֑઎摄⾎ბぬ揹帓侇剉掸㽂ᚡ㳂מ匒ᚰ⸦湡⋼䵩欒侐㛫垵㝑榈̖ਛ㌦ᗟஔ倩⏲偅㵫庶扉䱽秭⺗儍▸୸䔋侂ᮡ㩝ᇅ䎒稶䵍ι㓘ᾬ澃䦥௧᫿佬凱⛼䵥瑓㊷䗯း检奧Ძ姼尩┖䩫ᓆ卲䜙㣪営乮恹࿵ㆎ㴅慈䰑搸⦬坙⳼䊅⊫攄甆幥❍ᥥ䋉╽୎ᕻ৬峮䀂担炫Ặ㧨⪶棙⪉猞旡㎅ᒜ⤠封㰂癤兲§⽊䁻㳐奼ʹ֯䨳旊⢬凶唢宅憣⨵㗨ህ瓌咪狣┪ੱޚ䲈愼⎜斅Ϋ⾚ፎڲ㳃ᦏ䋶禷䩅曼⦃᷾㥔朥嚫ጵ὏慲ན⩻惯䕥刦ᖁ䢃ᄾ㢂椵仓摶瀂ⴱ㕊䖈૾妋䬴៏佟ቚ⫲晩嵫掵㇬≿ⳏẄ㋢ֻ䪖ᕡⵏᩅ♘䷅᱊嘄䩎乏⥇䪛䊷䗲䮜═⺂帾∢怅䜫眵潉嚹⋔এᒺᕢ猈埘㘰因䰒伄Ὺ禴潌ɶ᳁㺐૾ᔸ㲱旝個ṹⓞ⮉⃪㰅㏨≵僉ॣ㊾ᇧ珃ᑉ⤡៑⾩㗅䎪碷䇐✺ㅗ妋挝ᖢધ᜹⴨圅㒒氥弒崆摋偾䫏╩⣱秝੟ᒧ䪒宩ת䤅㍋v㳉ɳ惌ট଄䨞⭀嗥⽩᳅㧴碵⁓䮵Ⓥ歁ӌᢟ㔐煐㉻➿ླᮉ㭯㊅ㆴ㐷ཊ涼糂煠犷╣䩢ᑊ〜弅⃊䔵⋊⁴瓍檱䫜喀峪喚䍟ᕑ⨨囚㶊有卋刄㳌灿Ê敯䪵禱⭁᫃䩠ᑖ⌼䒵絪㨅჋祵ૈ湮⋢㧢⯀唕⬽ᬼ⵪恙ừ㩵佉⵵㣍㖝⫻嗻⫘喐⪘嵥㓊䱕埪⺷彍ᵽ⫝̸畯挀䔨櫨埯俚嘅㈊灾ያ䍵絊䉸䣗梌ዉẫ嵣ᛚ熡ᵙ㚋⣵桒嫚捉湾ۏ㦞ዊԶ䂇⑍⼗ᴭ☒吙䇪戴烫ㅱ歆ŧ̄㖶⩺坹⽦前♲噕Ꮛ䍤ɋ捽糘ᆋ䫭嘙⪅嗅✂圾ㅼ佹۳䡴剫㵸畔൲䓘ᕥ䨰嘭⯟⸥⸤厅㇊᳴ナ獺勇䵪⪳䕩䋮᝴⹺妭⸺磕㾫㥴痈㕷㫖ⶎ欏ᖵ஥嘛ⴶ勍㝴䎵㳍圷㗉嵴⛓纒ᪧ嘒檾埨⠲回㚒灕╊ॵ䓎噴峍橽嬍䘺ᐞ咎⻸庥㽚繥ᡋᶵ囗湼晽私ዲ૟㵲㡔䓳᥯嚥㵩媜愘೮ା擎䥩䲶㻥Ņ䕴ᓉ斆ⶲ浅㯢䫤ᳩ牴獏䥫䳭ㆎ᧼攳珶ᩉⳂ枎ફ砄泏箶ᛈ䖑径疗଱嘋⤬哎ⷊ厅䡫狳湩䉼ૉ㆜ኡ嘁⯄嘝⩟ိⴲ璹型䘷䷨筻䋑㕾笇┡欯埪⻚劝㕚䫅⦫៶絈橿瓄䆈⤛疐䯄稏䪆冱⇺徉⧫օ像൹曛綎狎敭殈᪳լ幉⨺䇵㋋ᇅ㋏୽݃㕪㪮ᗤ武摿⥖嬝≍㧕ᔫᛶ㜮᝿˚源䬣礵櫿啛⾆劘㛚昵ᱪ䥷⛎柊䫅ځ檪ധ欬咺ແ娣㶪瓕乊來ᢍ祾櫅๠⫬ડ䨾撥⹸唝⃲皥䧓㴥姌綳⻛癨䫢畊⫤㑣⮩歕⺣ህሺ硶ᗉ䝼囈ͼ䛞⇟䮣困湱彣㽺䩕溒╷⏈ぽ棜撜㪦ᗂ獇枅ⱆ坣ⵚ羭ഊ渷䧋ŷ懅䍶䛟樈狺ӻ⼁奕坌娭䡒ɕ䲎惵绒㕩䋃䖶玼㜤瀀娳㌬䗵汒幔梋û৘౼嫤䷛橼㒤潜嘳㺪啵疊兗䗏哸凊⶛ʵഴ栭囃Ⰲ哣⍦毵㒻΄㊉圿櫔嶓竁喙ᰉ⚸湗ᐭ⋦煙໪卶沉䵱勜䬶䫺ׯ૨㒃ⶮ弃㛆䬵᳊ൕᒎ೷燔㍠✂嗧ᬬ䚼殑叱㱆佭纪絖࿊峸᧋平✑䕜⫩啨䥌廉㥜底䶻寘惎⑿⛂矂曣റ⭭噖⥔崍⡦䑍专痴皍罺቞楣梿㖽વ嚅ⶱ冓⣪爕ᮻ䪵桨䝴ׁ榛⛊䶽᩾ۋ⨩ᣥⰆ䞭羣ⓕڏዾ捙喋⛟繰ᩐ㛋䴊妩↌呍㪊ၔ狗䋲绊㎌䫴║⯬㑺ⳑ劑䵝㯕簻㳷沎偰楍厅⛇◵᭢栃Ⳛ匳㟦屭箺ⵕ෍ᱴ嫃厌᫗䷽᪑圔濵ᠽ㽶淭䍻澁䚌ӹǒ㍵笘䗴殏図⡡匫㟿ᡵ煻䯨嚋希䗐⎓ᓍ▎檌㖂沦关┆䅍⏋ᑖ࿊嵼捝䭹泧⷟營昍⪮嬻㗦慍㤊囕嗌系㗑ᮝ嚮ⷑ珦㖇⦶ⲩな硍㥺孕㟩竺ᗌ䎯櫃൒⮜ᨒ櫸宒⮒涕秪塵⩭泱ϵ⮟ᫍ痌咃㝜殭千㖊悕㙺罔ඎ㓹◓ᵶ㛑浙尃㗞⢅妹⛊嘈徫取柭⛹࣐ୢ眀ⷩ᭝⒕⩰壅㴶笭┽வ㢋ᢳ懃檍潫晁嬪㓛⸱儻㬪咍㭫⑕ត᫿盂祫ᚧᇻ寿朎棅儙㉚䛍泻忕二嫿㋂፤糂涟嬸撶樣姫㾖睍㔻佶宏埀ᗕ᚜嚣๥櫏㖄槝厳ⶂ爥ᑊ牷⯊ᓽ淕筿㜗涛ᨯᝉ䬛櫆㢲窹翜巵禨Ƌỏ⚞❡畓櫪ઈ攲䓩㫁⫚噪ɋე㒭⪫䦜笝㩂線૙䵾塯䋽ឹ庽‡䕎潱ᓗ୹固ⴶ婚⟡橞墧㧢䦕磒熛噋˻Ǟㅹ᣽യ檰㙓⭽毣㤖斕䟻歖౏ۻ䇛䶒囯㕘宰昂氌峛⊖秭嵻墄䂎⛳᷁殃㚪洶ᑨ疻⦹嚮⼚䖽䐺೵剉⃾೅፻㛬䕈嫣㞎⦓哋㇚䫍綻懳ࢍ⧹緊౫曼涞㭕嗎䡱吷➖纽毺ナ禍˽ⷔ枓亽඿⨶㙩⩹徍㥎揕ݛõᴎᓿ兏Ζ⼗ᶥ㮳䜵楽奛ㄚ䕽盓䆖䮉嗾瑊宎㫦崹㮺的欚孹ㄪ䮍ᴋ䚷宎㙾䓋㮽㪫涟㎤䕼瀽宷⬤竍橻᫖㍌ᅳ叀㎅⻠᷵㰏᚛䫅廇…盍䳪৶笮䓹ᛚ㝲໒济孺嗚楔嶝⩙៍瓒⋔呫セ㷗ᎇ⼔ตೲ疿䭥剃ㅊ對㝚翵׏ǹ叇箖伂⸜Ꮮ畵梘勱㺖樽佚᪕㖋勵呛ൡ㛏䔺殼嚶䷛啗㼾禵⛊⢔䶈乵絚ͩ仯ⶐ᪢囥渕尟䅎䶽吺ㄗ犋ⳳ毋孺ᚾ淂ᩱ瘭漣⯼ㄆ惕₺ᤕ䨊槳⧟枅暠ᵪ䮞睕๕偞㌎䄵ો潗ⶌ᛼ᕇ྇䚭㴠⫣埤浆傛➶恝勫䄕⋶懲ۊ掏⫮ത㮛ᕣ湃启⒊榅碛ⶵ㫏㙰⣓ஊἌⷣ㮧䚭渓尛㓾歍㵚ԗ㘊ᏺ柖嚋漒㸏㪀璨⺅崿㷜沝⚚⓵㦌⟽恈杤⺳浢⩅矠渇娷㉈墅⾛宔䲎混矑ᒉ㻬嶱婣癰ⰽ噝㭪挍⋛揕婨⛳叉᭣Ἓ嶑笾盘⿯啃㲦依嗻ܕ⨊㋷ϓᾘ䋜㶣窓矇⻗屯㌌䡍⃺㎶ᜉ㻳柅垐䴟ⷭ娱㝐殍圯㑖䉝嫻ე༈⠱⽟孲潏㕩窉㝋櫧嫏Ⳏ瘹缛Ḇᨌ㕳嫄ޓ溲㷩穵瑳歽嚕⍞嫝焒瀗嵍ݴ䛊潾㻋⨁╇ᙳ⦡嗯⊊禽帚౗砊基峒⭪⺿嚮㯥瞿濻匏ⰺ噽ᰒї᧒໾㯅督绋巹䬛瞻櫺嚝⧶䏭䳺悕㾌揹ϋ厔ຯ䷴箠೟概吽㬆䪍ߚ䁷›熸䫽歵᪻疗㊂瓀ᵱ嚠煎疝竛⒗忉䫱⏑ཱུ་絔㩄㗿歪埏㚪産㨚ዴ䣈ࡔῂ敢㻽㵪竈༽⪿士㉆洝ဧ捦栽歲ᧁ䃢✜緥䯡ᒏ瀞≿⼡擝叜漖圍孾毜嵽伞ෂ穟圄⩻忷㗮䳝畊璖䛄猵糼侠ᾎ畹᷊兲⠾卩㓦ᢽሊ⅁䛆c䧠➄竹ㅂ㮊㨄ὧ揎凇⎹ᚽ܉媔紩搤ሰ⑚䍂䮒⌄Ṟ槻嵨ぶ拪ᙘҔ㯍㗭ᅌ♙䑭ㄒჲը䓣ᚴ㜠᩠求⌠ᐲ殢徒ܐ⣯僦ว㍀вỖヺ֦校則窃⼹⿕梇剋ܘᐊجજഇ㥉ᩤ峒㠮⨬嬠䱷⇖ṝݹ吔Ấ䡐繂ャ瑩⌬㘸䱑㜺ㄙ懩楰࢟ψ䔚ȠᕤᏰ墧⋃房㝸䢕䞙ዷ⡍م氉䱱䳢十煮劦偸ധ摕ᙙ䥰伞ੜ紺↭╤㙰恿㢪ു唯๥呒ण⡕䰩䂭ٗ坔ᯤ㌈Ủ瀰畡奂牧㠸䀻籂ぼ䃉ƴ曗⭳᠗䵇ᔪ㙚ᵂ焿樣䧳䝰墬䎢ᒥ๭⁷⋤ᳬ悽硍䊗ㄼ‣ᒞ暎嵪䌼䆁䐒⹄సӸ⃅䴹廃Վ剙琥䑓䴴ú䞭䔺☎卵ᅮҌတᶂ堋㏷⯲殣⽨撴䇀`Ҭߌᔲ᝜歘Წ椦咫䠽㬢硞䒴ⱍญ曔㵏ᛱ䧘筧ڔ夗⌀䏪ፋ凬倾䙴䆚 䐈畀ῃࠠƯ㧀式⒚儶⑈YᅝÒᥘɲ᮱匽幧᷷示䉞儹⣺∘⎪䙸䎫༾巢勬兣䕧ᰛ焾牵Ꮨ䣬仯儋欴砋ഠ৸秭㭣㌴ؖ挽Ἅ⭵ॆ⡳灣ブ᝷䕧ˠ᫮ǀ㈱帘堮Ϫᰤ䃣Ǭ䡬䞫ท瑠ݠ᷈ᅌጠⷂ㘻ɒⓆ厹ዀ㸽ᅛท⮤㵎幸捨仦ଈ'烖ṷ⋩⬱吃䐡澭柉㨩咆ᔤ⁊䂔¥ᜡᴢ㱯冮坑䫧垯㓩'粅咗䂼䘱ศ垜ノ䣈ţ㛦બ缿缡Ꮞ䣭灃Ə䎂䞔ぴᨸʨٛᔮ䈡ś沆⋇栨䢺᣷౰䊀ल᳑琳་ᙁ崣碩Ⱚऑₓభ䞐乭䁷⣩㴱峃⺝䔮䖪癙琣塞偂ፄ♐Ʊỷ方઩䌕綱㑮爓癑ᠱ䔚䒆ጨŸ乡ᩄ凤戱眳㬱㱬漽⦥ᆱ磰笌䎜㭐䶩᱈㎤梚咠㱆㇀ؑ䀣〣ᑜ⠾Ꮺ❈䳺䑂㱤渠⤳⠁㹮ਥ⥞档┆冦ፁᄔ䱬Ҁۤ檩宕䯦㳦ᩥᥘ㐼擵ᾂ䄟愤余ᷪÎ䙠ᦹⱆ徯ሕ剰⪚ⓠ৞‰àĈaԠਘ⩠ȁठᥧ⨤傽搠⦥፪⛜䈙᱄㣠ᙨ⛃壇Ɱ㒆䕘㊉ᔓ໔争♒䰫半㵩㔩梽䐠敯犻⠸⪁攖ਏ捣横䷹俢㨠ϩ垳ᮝ楮䊺琫焲唕⧺吕✺何ᩬࠄ癩粳⃇੬䊺畖ઐ⾯ዾ厔➔侰䟲㼴梉皳Ӈ̚䚹䅚䪏㔄榦〻⛌丹䱤㈬慽 ㉨㌿䘱窂᥊㢨稹祳઀ဠᴦʧ犎:燹⁣䀠ϋ彦瘭檋྽⏏❾䀴䔄ݰ獦ၨ犇没رో䤩ೠঽ灸Ə䂙Έ૴网弃㏁信窼㚭:㢠村掿叙姡睻法ᯱ汬嗧皠堫簭怯瀤儓㻵綅䱨ڦㅀᯰῠ䔚ᓺᔃ簡款樳ⲙ㌦䁄ǎุ֒ௐ᷸ᶇ⧲ฐ倢㟣ⴓ囨ᆺȇټᥑᣘ⑹烮ㆆ㨰▹潥᚝㣤䁟䄊昵主Ṷ㫌絹兀㹡磬絧皠҃㝂⁹ₕƂō˥◌筡໓᎐端甠᭝⿸泽⧓㍑灍乒拖㎌械㰥އĤⴣݑⰢ᳡灟婑會䱇ᶏƘ沉枕ᠠ㈣✦洡㊝∲ᨛ捼㯥෭ᩦノ䀠࿟㧸㏲搁佹䱤㡜礹䬨咇森Ẽ捜ျ೬\\㌵暍䐂ʚ㟒ҹ暳穆㝂੤単ऻ㴇ၺ㍭ݝo᪆㒈ֹ瘠௡ᝮẽ湘ⲙ䣡燾㏢ș侲搶㴌楾⯓୽̻箔筘去洗灿㎒昣䵋Ჰ࡜浹䛓䔇⅛㖽歟嚑⳱始⁆暓䷒䏮㖦Ù淓嫲呤䮺٘ҕ紟ẗ玳䠃ໆᤨ䋘皤㓓徇绬Ს䃜嚄˨㧒琁曱执ᰛ⼰ᕀᦠᴡ燮㼑Ӥ争オ㧏䒉晓仠御わ坙爤ᐶ䗭㳈惓↙㴐璚ஊ洸⽐嶁㺚ᐏ⿳ṧᱮᩦ㝚満⤋吩獽晰乊ᢾ㔬碙䙃祦歮楉䍟粅೺ᨄ僖惷伫畆㧌㐉嬕ṡ煭ྐྵ㨣ڃ徐ᚻ䏘រ༹▼㣷塲㤤⻡㟀¦磹॒瘵o棉棙⁘स㽠罦䏃瘛䌖╵Ự࿙潢圐৺爬瞝⽠㰕㣮䧱告痸吻恔䟔ゔ异Ѕᩚ໱ྑ㦝吙垫ࠠ玬儰弄塯挎〠䰅䂢⻙ऩ㘲熶ѫ堶羲‿ὼ㛝⍱㻭൸㯵攪泟崫㚁疽Ꮓ䳴ᔓᇹ淖ᖀ圎唤ߪ朴夅櫿㔎壪∇⹌Ԑ哞揿䮬熺䭞្ቔ姩ҺД㼣拣浏၂瓕উ惬▸搌簍璚械㚇␊䫽囚᥍搸恖ႃ㆏廳縞稶⸧棥婳㥊婝ᢪ㭍渿؀唻拦漽瓧ឺⶼ帙唏包硫آ㝍溍ն忝愜☄姣៝Ԙᯣ嚲皎滉侚彌㨉擛ᦈ嚌囓渘埌㓌巚᭧㧚紽䔶ᖯᑼ‪冝ᑚ䖮珐䟛仭ᩉ挬悙纫煆叶Ⓖ墤Ẕ拴稓ୋ杤Ÿ帄嵇⍸繞ᘠ癏攌⫗⚛暇倷୧ᮊޢ嶦椪穰㑋㪷嚑慽᳚榄࢒ᗮ䯈坾ཤ岞嬲椖縍伦㗕侌ᓚ㢟ޟ䈌丏ⴏ㑡䵹尒樖橍ʶ樯ᛨ桛㿃杺缍⬯ᶕ《峴Ⰲ横㾫捷杍ᅻ摪ঊ狥喾䭶囌痁滮妠献扫v痗ֈ㛱ߘ䫱໲⭕窝盅氙ヿ㯡翋氓⭍沏ⳗ⃳㌆喤私团笷叵を昵押⍷ō捸〶㖋ٕ旫⯗៍⿼娔夒籡䡝䤧廗䰈ᛙ桘ᢔἀ䍲娪㔀Ᾱ㔏⌞勫猒ǌ專绳ϳ儇᭻䍚坻ⱦ徦撒穕卫壷࣎筸⛑榟嬒㗿峝ᙑ⳺帅张玾珫᰻䮗暋濰㇀罤囡䭁܋瞶嵉ᥧ⧞嵋㗌䄹珎抁ᄉኵ୍晙⳶ᤠي瑱䳳ᴷ㲗呣൥㐭ࣤ竵匨晅ಁ岾㡨湵窨 ᪴䙢∈Ճ㉔楥䑃櫧淬⏃懕写ۯ爔᭲䝧喭✀দ痑煳㈆ኯ壿懕䟴䳩්Û晠α娳㐔撿ᐻ⯦䤮㥸䝫掁䜚⇾⭰綘汋儒㥘Ḡᒀ⋇⏯⟌≚厝✄秧࣮ᅼ⃠ޑൖҠឨ䯠ⷮၡ䠮䀶?㠢᭘籕Ø䄉඀ܐఠ䶉䷬ྠ樥匪ᓤ恺㎺ᧅ%帓㹆権撻ᓆ䵀擽槒檞⛮⧺▱㟙گ⦓㎲፺⃋䝆䙎ᄼ◖玒晞丈Ï䂼⃘䎑Ȃ೭䬰漱ᚌ䙡姘ⰼᓠ䒛ᄄ偟ƚӪҶ独޻䐁庌峮␩玕刿丕ࠡ㟅ĥ峃㋪窭䲻೗䦏⋾奛Ⓢ㛶ⶥ㬎爞䋪ᵫ㎦溉哻絆⪯㔡嗜玞圆ⷻ⁭㛜浤䉆㩬琈ଠ窦ጣ盿秘஘ሿ⸃Ᏸ㝁໱塻㷪筥倃毖⪏ㅣ‡厅㓷ญᮢᑠ掗琎ה毰ૻ坱掌㛹䠮残☡ถ偞㞢⊈敵ฮ絤ᦀ㡖䞍㫹ᷟ完眈ⶭᥔ㜀䲝媛㎖熭儕璗熌䉧㨮璕砪⸌᯼㜆倃弬࡮籵掻嫗羌潤Ϝ殛㜅⇽宧㙢⎕庇㒮簱䗻咗㑉䧸变䊓Rৌ㯑㙕γ嵣㈬➽兛埖⋎ᩧἮធ伏渕ࡔ睖溊㛄榽呛ᕠए˺ᥜ䞅䝷᷌乒瞥漓屡࿮枵拃ΖԎ䗸ʪ璕ᠬ渂㮏㜆䵻嫊㣖簍啛嗗⺏峻叕宐椔橾îυȺׅИᰄƃ⋧峮执梠冓⣰ḕ㮄ᅖ䄏ڇ㓤戴൨㓰焍㴥樧ẍ摊㸏惑瘳濈䜜ʾ沱窛̗ᩐ懾洪侟䩙わਊ眰䈒ϵ㖈ᛝ昨挗橃怣ៗ䞑直つ㮰㙙浩峛㜤燽䷛弰᪢Ⱐௐ厑⤟㶤*璅濗墷㗆橽戠⨗ᾎ➽㯗箍㛧巀㭮ឆ挛堾ဎ灝柀ᰇ∍▯ߞ搲ừ䲡叉睁澷姹ۮ毝牳ᒖᥙ悸⿑䞄㛸᧡ય瞑濘拿㱠ޝ缨宗ጎᔼ砧瞀ữ緅孟㚼泏得㣶珽狛澗ᰎ…濔Ĉἇ᧻琛䝪ݴᅟ㛳喽竛!勑Ƃʲڴʀເ≠楡⤢ሡ䝓倷ἀ緺⡦䂬濤ޔ㯪Ý筛尗㬏濽僀ĞȎ縇篼㬱࿐㬟ァ瑽䘠ᵧ᪎౻䷔⧰⇿෧᧵㛠ὗ娿㨏娴छ䵧᫰⼥㒮⾙圚巘宴༙Ǡϑ२ᢝ攧 劣桛崮垍⠵ၰࢴྴ⋡ʢા澍䇻疖㽂㏻揓帹⇴₏䅈ᲙƓ㼈ঢ়䜈ᐠ窏嗼悙澑ᓵ෮㯌໒㮨㴈⑞撝䱻䑧戼ᗴᨡघ⇤䧥〈ຕಠ㡃㕁盍繛ᵡ溣摙㗖槩∂䧪ݢĕ[瓀紾畝嚧ᴮ稿呙堦厊ᜊ㶣ݦ༷ψ㣴Ԡϝ旨ൡ礏婘墓〻凧⏭ొ儜᱔㤩ਁ搨֧グᘿ唣檪‽⼍䏊㎴ງل䑲㬁緣竛ㆮ溠橝⟘ऋ⻿槶⮚瘠嫄㩎㔱瓽倃⎮ଋᰓ⚤䤘⬂凫䜲ื嚄㤉න湣碀Ԯ⺆ਖ਼⢒ढ凾ᷖ䜣࿴↬㻚໎硠⇀᭠侎⤡橚侅曬ჺ䠕༞Რˈ碈ᝣ侧⚮嘎叼增愽⻩硝ㄊ睜䲅Ӏ珑榣掓塇㑉湜䒑␺ለ淤⎗ี殂䂇ఞ皝拃婮徍岺沫縼з䢄ࡅཐ̢䜠۸࿘㯃ĸ搠ŧ⨣䀶਷Ꮢ䝌ℨĲ4疸ࡳ尠⟡⊿ⵧઓ攒6k;䇅ᾦд狤᳐ˇ䰷䰏⇽乜満ỵ⦲惏ຠ愺㦰֏䃰ầ敠愌⠣墐甘盯ⶵ恊瞧dࠆ৘਍灈吠摭瑛剝㨥䐺灖悂慇̏لঠߤᠠ拠搠怦寜瞅ఴ䕇⃍䂝ư܏梤٠ศ᷀粢٧⚗?䡗灑炖恀:̀ψዠ⠰交甾捛咞ⴒ娘䁥Ꮃ䀯ɡޭƩ瀱掇斦ⶾ疡碭总復堶ჼŀ䎏ǈ绹狴ର潠䎽甡ຝ᰷捕墅桁俐⋍؄碸ፓ椀劀ڿ晤媝㔚␨縎瑂Z•᥸㖹懓旈ୡ庡筛丬㐸娉㏊杭乍̖㾭Ѩᴓ搇ୡⴏᔧ悡2紎⑆⟋仕䇗Ḭ綴ᥦᷳ庖熽᷽ᬤ䴂叝珎栌ဣỡŐՂ縳塇斦᫠❜㚓̖ⴼఞ棊ძ༤䀋㧮晭升湶碣急巔Ố䗢嶐惤Ĩ忲㤰牮棇┷橎‽奛‡攗樉⎵➜何ᾊ㻈仆煳嬷湮搡╛唥唖⧮吙✦僥἟2祉硠㫀൯䉿㣝檑ጋ橜巭杕ឭẅ̠ډ渃䵣ঠ亿懹㪐甍槩偰䁗皩Ṱ决ュ玫䏨䵏婼帤氪⌖䥵䮦㡊㟯䌿ߏ㬄᪫痧盦㾬㲸焥䔊Cஷ㯚佌ϥި࿈ী⦩彮俢Ⱖ␯愀晋㏫悚慨捑㶂籨੫䓇旯粼䓘咥焸䀡咑௽䅰ɉἬ甘ᒠገ敯ɿⳝ㨣䬌੐厱标惐̅㭊ɵ潋祷䥏汾ӟ獐匔☕≝✽⿄怞ʹ罅曋抷煏⊼哞䢖匏䠦䯳➙།᳙䴚࿅捽憷↥Ҭ㵛ᦟ窜᜜ෟ᠎⻔ḥ㻊犉歫幧扎瀢᳙槖猀ᘙ௱甹⁠惯巂美棇ⷷ翮Ⲽ⮢丢挚ేᎬ圼⼉ậ㸊罵澫穷从㉽䖡䪜欏嗤䯅⟿⻚弭㱻㘭滋磷絯⩽䬧⦓ဨ痽䮥埚⺡䀹㯲盕槇۷屏枌篽䲛⎙痱႔㝇⹂䎽㰱♭犍痞ዯ憡㳙㷐攎眝ᰈ⡡⽾廜䞚皵狋擇櫏烽敝熛䔷丄䡎᠟⼱尭㳪竉湫屗嫎犿竜䶛⮅෬比㟖〆巋幺禡棫敻噧♾৙毗撆✒䑼㤌漮巋㽔窕窻系㚏೾㣘㷜ㄩ䷶ෟ篞⻠[㻊縖畋柷繎勿秛䮖ገ⸄宵⟽⼞徣㩲砭摻瓗畯㋽䛘⮘礕橒对埧⿭ẃ㥄㮭秳湗捏㫾㛟沑க渂ࡦ᜴湍嵳㰷㏆潛淳ᝎ㝼䭝䀯㬙ᇯ燨Ĕჩ悛㼆瘍栻惷䙎˿緙જ᜚෨ᯑ㟁湅嵣㸦瑕晻得ҏㇾ䁚⮙㔐差䯴矸湶岇㧶灭禵兗ブ⓽悿垝⼆旼毂眮⹫峳㫎煕摄㠰䞏᲌姚ོ㼝渇ᰉ⣭溰⎛㨚綵沋䂗䈎淿Ϙ瞑ܜᷯ㰁睱潧快㹲眽烳橗樏社柜殒㮛ⷬ嗅眲㟛滏㦳㆝砋癧㓱䗾䟹繗ȝ缓㸐愅䇫彝媖皝癍䘯㠠塞➼箛㼕巯寿垏渡得㨾瑅摛夗䢎矼懙ྒྷ欟帘箭朩潵徏㦾痄溛囗㲎⫦ₙםȅ໤⸜ྤứ᳴㩡猱縍梯毎⅂産掣⌖巰笙࿳㙠ὸ޴稵映㡷䣏猛⋟⨧ଗ㻢Ⰾ杸t䃅㧞畸ɛ濗湎敽䧧᝔⬘䡋Ⰲ尙⼴扸罁砍枫垗厢䵾牦Ἦ┭嗫䟯睔Ṉ㰯㢁獅瘻倗ㅏⱟᇚ侞㜟幅吏Ǒ䁳徐紡竕獛䟇è朦卛ᔧ甗ቐ㏒ ⽣ᾦ㥄Թ晓䬰偎Ѝᾧ⤡̅᧯Ꮬ柟伶沀Ǭ皹磤Ƈ戠䖽⊡ᚒ洮娂淵᭕佇Δ穄ę槓䄇桎㹃὞ഘҔ㐀枫权Ἓᵝ孇ນ沓擯㦿厼津䄥瘠另塖ထἔ䍁ᢎ㗕涛洪ᔿ஍宗弎㔑柱㯳䆘͹㼒甄皲痯ຎᤛጡ֖ଂᗴⰔ坑⸬㶨䋽ࢵ擧啸㫁晜䅥㤐缗嗭䟰珔ឪ帘窑绵稛夯偿緽ך礚ጊఉⰇ༵⼢㻟㾑瘽檧䰗炿䱝梘䶟缚㘂㯛ឦᅍἡ䛐ஏ壽挀Ⓘ寬碛ė戇䦚➺अ亝ẜ笎瀹柠曯岼䕞⍚ርഋ㳙➤杵ΐ͆㧺ֳ斤୯揯൞獙㔗搰娕ႋ杽Ế濶㸉癳盓櫏䗖䍟᭛↖ᨃ娘珉倗了㾨Ҽ罓樓䧏呏䎽䧡亞娟Ꮼ炔播瞻ᴊ݇㩓煳䔗ັ汞⦝务ᄸ翋㲝㝢ᾕ滠竔Γ砋槯䤿ᒾѴ㴗㜔㵩〪宗Ỳ渨厭糩稇瘗癮ⷼ䆘䔑爏∀㯎埀濑㲤絁琽缷洯怎䓜㶟䞓ਓ䏥叴㟾忉㸚磶狮熷婯佯ᥟ妚ࠣଗ᐀㐙栉䣣ᶰى灋瓇澨磮䖢፛ଐ樒⯽➹⽭Ṹ䇴硵盳楷䝯勮Ⱡڝ店樕㯣㏧染ἲ屺竽糓林燏▿μ嚘ⴙ㘌氊柹朻ḽ㳆ṅ瘋珿࿏᩿ᖣ彛弩紞剓ᇍ⽒❰⏡㫎ョユᕯ ኾ粱ኅ߄৶͸㈏᷿ぽ怦缐ᴁᴖ㮡尐㞳㾳㶩羅矠ᗗ⊼䢜⣟⸫⪆巭掿掾ຐ繳嶙痃縇溯๿ㅿ拝紜㈙ᘉᢂ༶ἢ㵸笥羵盧摏ܿ僞崧⌛丏䷻䟧瞾ṡ䞘筜ः掯汏傿⋼ছ᜛䘊⸌䰏砂㽂㸟㣍瀣敻槯ቾ䎽㒦Ĝ䨉尊⟥矍廹㶾ǩ稛箷瘏⺰糜䯤ଛഄ㰛䡑澮䁇㻴纵痘斤ഏ⥾ᦿ枟㔗㐹㯺㶪杝Ήᲊ耉爛磷式࡟嶾瞘䴚䌀篩琞柆幯㱺穹疋檓䷏㖾玼禚呅䬞叶栈俈漓Ḍ羣羥縭䄿⸱䢟⮛ᴜ䈈㵾⾴揃毽˲䐵素ᬧ樗ߎ琌⬛‥Ⰷ凱ྭྏẔ㾈௱照烧唿㧁罝䲟✒∓ᰌ倁Ὄ㹄ⷑ筥片棗啷ṟ拽ᆟ爒䘜㠟䞬⿴ố㳧㿁畗汇匯勾犟䮞洘ȅ࠙៴㟻侍Ṗ置笉筯䙯嵟奞㮘᨟㘁㨏᠞瀜廞礮縵穛瑷疿ᪿ䵜㍞众ᘙ栂埂₎㹵㺙穎㸇矤⛏悟纜⚜ؖ洜㐇㏝⿳ắ㾾絝猷椿坨Ӟ域漞☓紇ɚ琔彊澮綅砭糡烻价⩾䶝箧ܛ弘埰巪忥䇊絼纠ʝ琑港䑧嵀ໝ綜କ埩ဖ徚㻞㹱窾㵧瓧洿⁾彿⢜㈞ܜఁ⯡‌㻪尤笷獗焷弿䛎ஞ粘丗᠅縞㟕弿湶粶縩申檋笯敟汝娚焓ᅽ穕⏔睘濮籠秳縉瞿杏妉ڞ㈛眒戠㰓濁⼶㺍ⅹ缵狢ኗ嶿ȗ㋝㼟暒琑㰀ῒ枞㻡籬絳㇛杷眏⃞枼ඟ漟လ᠎堋⿱㹂绥罕箳崿巿䝿䨎౞㢬瘚ੋ灗⽛䄘䎏壼෠ஐᘠ猞⓼氘嘫䴎M㿔弦罍᲻禲䑯糫盷婖洜௘ḑฅ综槾网幢ℜ䈙ඈᛰ⸿὎䏵䠘倖䤉巠瀚‒縱㱃㪞穇桇䆏绎烟ச渗堞⟾濅Ὀ㼉㸏ᢅ症替癿抎㊎栚旞ሑϵΈྒྷ⟏繯秄矩戴ᰠ吁੝焛ᆚ耆廱ޱ䀋翥絷糛峘糤緖緿嵄粗粄糠ʑ㷈 絩㷵嵗䵓嶯浛簮㰨岟緿簪粳崏糰緮㲾巰̇൧喪㱨ñᇄ䄨簳㵤ᵶ₨˟浪紟紷綡㰸簵粠ʓ㷗紓㳓㲀ɸ͖糀̗綖紑縀ɍ屴簲㵭縞്糐ⴇ尽dΛᵯᶶ崶㲕බ尽Oᴇ嵸℆䃳↶嶻祑䶴ɤȪ㷅Ń帄嶶崒㴇岹᷅ŷ㶶崬ɀȒ䁴ɢↂ䇝¬̜綶峌̬ᷬɤЌ΍㷑ᶶ峽ǖ䆶巘ìɌˉ䷜ɤ̴䲜ϴֶ⃬́嵭ಊ⇔ό屲㰷岅ⴆ⃝᳒㵚糛㲽綛㱬籪㱝糠嵌緾粝縊↌緞縌紣綇㸅㸞綵㷣籁絃緷㱃綃終糢綁紭㸁累㱂綯㳳簳籱糂緓絏㶓粏㰴簤Ζ㱛綷尭峋಄泈ɨ͹−糗峐Ͱ籨嶐͈̓ᶨʈȵ様Ǳ洰䃇縎㴱శ̾沶ϥⴈ縈η糸ϐƠɘ͠Ϙɀ̸㳘͗縗綘ɘ㷦ί絾䇄ɤ;紇巽䆘䶶巫àƄ‪嶶嶵層ɼ˼䄔̡᳂ύ紩ධ̣̚㱩綈泶̓ᵐ˩㰧緘ᴤ⧡άⅥ洬ɞᶶ̳㴆䴱͌憴ᶈɞ崦簸ɷ紥帖Ϸ絶緥峗簩Ε糮ʘͻ縖緋㷎Θ㲰ɏ粀㸀泱΍Q˦ˁЏ絃㵱Ϳ粱Ɉ峘⃸↱Ɉ͌⅘⃀ƙɺ籉ú籞㱛㸔㸙紕㴚綥紈ͥ系崠˺嵦縌㵵粶縀⃀ƞ᳡ↀ䄈₁Ѡϻ尫㴆綵綺嵱㲶縕̩ɸ㷶籃巄籦岮΀Ɏʭ絍ᵒ練籕䓦dͭ෭䁤Е൴ɤ΅紇峓ᵜτㄇ岕㴇嶁紴ʱ၄ȴОϠ㴡Β㢀䂜㷄ሗᵽₑ©]˲ḕ്ǅᶼ㸌䈌緘Ǆル䂫䃽ПᨂíధᲣɌ䷗ũ䄚ᴀȂ䂣Ǖ泝䃢洴䁲₄济納緎簽縇ᱚά紾絬籾絝絊㶃ᱞ籅㲒ГᲞ粣絺㵼絚㱪˵㵡緃籊̳緁縕㴗㵢綳組Ⱥͱ綺ɓ絗ȱ䂓粣Წ粓̟ᴙᵲ綑籉ɵ嶽ο㲤ßᰬ素就䆠嵻ȝ縝Ŋ⇷ి̞簷㷨ㄉΤ㶒粙ɮ㸛糹̧縈岟ͥ渏ⁿ∉絟緇綉ᑠ䌉綺粸帟籖糒嶖˷縀䉗糕綮͘΍˩ʱ峯̘̂㲮糍Ფʎɢℕ㴢ΦণŜ䵨䌭ǃ涶岦Ḝ᳼Е¾ɢ⃜ˋ緽ɠ紀B̉ᶶ岱⅔̀䀬͌;↘䉬ʃᴇ崭ì紇崛㴇岙㶶崭Ä䎨䎄䊦䳃ɢ⃣綣ɛᵣʹ䏃ʹ㶧Ƃ˻㸍縝ᴽ緛Ⱦ絽精締țϲ˝絒ʌ籇ϧȪ˿ˇϼ籗㷵㵃粃紷ʭ㷻ᱷͼ䏷ͳ紂緳紁粺ΗϺЗ͑籨䍛ᱽ㱫綢䍯͇崐䈨䎚ˀ㶩簦Ѐ泀䌳౉紟ʐω紱ല䐉絆汉¹紁䴊紵඿₾㷪ഊ泙緔㷥̝ᷞ㴞థ続粈紡㴅Ƞ̸ʵɁ㳦絵ʁ㷵縁㴰䊵糴ɭ̶絺䎶籕綖Ωΰ䊍σ岩Ϯϐ䍎˩㱴籏ͮ籯綶尣Ψ䍳ᴴʺ㴴Ȼ籤ˤ䎞ˀ䄔̤䊯峏ᵜϴ䐊ถ䈴䋄Ȯ䎮䍔㇘䍯綝ϓζ峸⃀ǇȄ〡ʺ㧔䋎簲Ύ索䎲ΛͲϬ糬䌧˪㶧Ν絧Ͳ緓ᶞ綣粪ʷ㲡綇˃緡縋ᵊʷ΢紁糢絜䎆㴜䊄Μ䏜䋺̍㳾䋥䆔⁲粑綏㲽ά℩綡̂䏤キ巒䋭崪緁ʛ䲪㠪䉧絔むƴℳŉǈ䁗ü䇨̈嵶∉䋍Ĺ䎹䉉Ź䍑ʙ岑ɚ䎸ȩ͕給䏕紑㶗結䐍Ϧ䊠㷎ʶ崽ᱢ∕Ĵ䃞μѣ絔ʇ`籜ʵ䌢帐䊗ᱤ͒↥攆䁍憬Ფ䊵㳖䈵䍔㈔̆䍷淄ᆯ砬ύ祌ũęḟ㷙䉉洖䉿̮᷄䐞ഴ䋉䶝䐞ജ̣ͣ䉔䎉ɰʓ岖尹䋉ƙ䋃峥䅉絲䈿粪㣙䊙䉹䍝൧哧粒䉧䴒䊟ෳ䍏嵳㵽Ā䊦緀̖ɥ䊦䋥䍍Ʌ䋄絩Ͱ䊅䍂䌯糉ʆ䍤ɬͿ粿汝䌏᳝䍝䍔籕䉘䄱⇴͖䍦ᲃ‫粼氾䉵䒡΂䋛紮㳒㢓䐀㱮Ც簳䍶⃇䋰㰱䆘ęə䍌ⅇƷ䍖ȫ䊥䎦絈㷭˫䌩㳰䋟屐䏋䌵嵝㳋㳎ͩ䷤̇嵫↤䎶巵䌇嶃渏䊈䌰⁁Ϗ䌳ƫǬ⒳ผɃϤ䊓簬πŨ䋢˵X䋃ƶ崕↉‽Ƿűℇ岏ĸ䍔ㄝ˼͠⌑洕※涳泶䊏Ć䇬␻岰⍔㄀ᵐ∢ʐ⋍粃̾䍟ʣ㸀混䋻䴃䍆˲䋃㶷䈵様䷻S䈬Ⲵ㶉ᐸ⎍屙糏帓䌊䎰䌵͛屫䏍З䉄緭ˋ䏥䋐䎋䊐䉽Τ̈́䌞˻注䱤δ䍻䉤ˣΨ≧䍨⍡̀䳸⌛籉䐟ʁ̆䵔⎉䏴⁯Ø⁯[₸⊥ⱀ䌱ಬ⋀l⋈嶓䊪䋖ЅϺ䊗䎫䉋䊣崤⊖累䊔ɦ䏫䋤⋯䍉ɏ䍗䳄≖䋪ᆞϛ䊴̛䌉䍌Ɔᶶ巂䆱℀⎻浀ǁᲂ⏇̇帉]ɟ粂≰Ǎ䍔䊰ŧ䌤㶩䉌帀泌⊌⋔⏦·䏹ʪ㦪␕ↄ㶐⍿緘¢⇹䌾嵶ℬЊ∥䉓㷗䊫䊰䈤∦䋍͑㱤⊜⊋䌜⌋䈢⋂䲢℆䋗೭䐜̶䉖䋞Ζ䍦ᷖ䋮䎶䉣䊕崒␋Ȫ⏛緷崊≶ೈ⋮峆͌⁺⏐岎嵿籟ᵏ䱷䊺␖⎮≿㵮⍗䏘⌫䎢㳚⍑㷼⏠Τ⋅䉯䌑䐜⍆䏸㰩組⊨䈶ḝɆ⊸䐝䍧ᶄΨ䊟䋘䎕↲⊏ᶶ嶚㱴䉛䌝䐁⊢ȸ䎝̼̇岠⏸䏈屬ɐ≐Ð⎌淰⌰䂑∨⎝̎嶣̭Ê䰼̅Ⅳ˩⋠I⍨䊉ɶ⋻ЂϨ紲Ȭ䈱䁲̧㳲Ɋ㷝経䊌䋧̼̒紇㵡䋣籷㱃紼䐇ͪʁ䍼䊊ʳ系ᴱ䍂綱䋯㵺М䉑䊛㳑䊷᷑糷᷾␑紕䉮綩ĳΊ洯ᴷᰧ浜䋗͏ᰡ籲⋪́紁䍿ᴢ浏Ϳ㴔䊑䏵␕䀷Რ屍浚ࡧ㲩්㵝⎁䋀粀絾䄰峛৐峯᳆㶝⋐崀糣䈰絩嵎⋏Ϲ䱹͉岔⋉䎺⏃␍∱͎⊘䳮⌇洬΀䇳⊎⋑ʷ簵Ⱥ䌘⍼⍸μ⌦䏍К∯䌦⍋㱞∰Ѝᴵ䉁淯䁤ψ䍛䋴䍮䊝䌱⋼䋻䊴䉲⋼φ恄ˬ̨⍽ű⍜͢䏂̡˴␂䋃⌳ǅǓ⋬䵁Ѓ␃䉊⊳⏇⎇⏲䵥淚᳎ᶹ峓䏑泺ᴻ嵘∼␊䎑ʫ⍜≍͋∮˜⊚⏩Ϥ≆䎋⌶巽Λ₁⌻∔䶾ʿðĚḜ̲嵨䍉䈜Ɽ̮ซ涟⏒⋮䉋䴇希ˈ䂼̀ǌ΢䉠所揅Ƙǂ⌡⋻⎡⏽ϛ碉⋀扞·ಭ䌭¹Ⅸ䎣ᵐ提払䊑≗∨挱 䉱≢ɢ⇱≠␄⊛⌑淋ᴁ⋛∱∸搞ᰶ⋗₶∶䋦⊸䋠Ȁ捔㇂䅎䏘援⅑≻≴⊙ᕶ⌖ᵃ⋱涗␇⊗崷∠䍙䍄拐糬⎆海䌺⃷Ī䈥砯⊘⌫⏓㶫⎛嵫⎚⊕絾⍤⋋⌴籄⏎ʱ̇嶻⍔ㆱ⃸∕ǅĔ䵨䌐≂⏴₮ಐ抇Ƽ䂫ഇ崃ḋ渝泰戨拶䎏䊯巀ǅD䌴⋴䉛⎔汐㴺粊᳼ʦ㱔Ϗ䎼䆕䂞ɢ⃍䌴䷕䊮䉡⌝䌰搉⊂ɇ≩䎒緲䇩䋪⍉䌴氥ʪ手崄㵜䂳೉䃈揠䉶̤⢍ᱝ䁵Ԋ掀䎎≚␎␑ͫ䍏≯≋⊤⍯䏋⎦≑嶖淬☈ᱢ⋩ಳ෸䉛㱈ᆾϐÍ碒↿≈挻␞⊍泘䊻絶䐝͆挱 㵢ɖ೬済抴⏝䊰挴φ␛䊼扬䏭䍘搘拽ℭb挆⊠掎搚㱘抦䵧⎣ȧ⋨按⎻㱶␒挪⎈沺把招ź戰㱆Ζ⊈≎㷊掺ᶌ把∵浼䄢䄉ᴺ⌇浹䌁扳㸌⋗䊖μ∾≶精⏸ɩ̬戦∦扬抏⎳嵩䷱ᷮ捌抚ࢬװ⏺ᳰƤĕⷐ涾ʌȎ抁扖洎̶戴䐃Ⅸ䏦㵨䈴⋮抬΁搜ʓḙ捇緄⌨揹拗₝­䌥拟渎䉖䌉抐扸扎推搉䊫᳘䍅扵捎按䌀ᶥ昉ŵ扢⁜⁤ϋͦ拆ർᷢ⍨䊳䌕插拒戤捂Ɇ所ᶍƀ扤Β揧≃⊒綈沱挸嶡揪⎄捌⁝戬⏠x屓⌹ᴣ掓⌥䏱捚⋚揚⌔抔抯䏜⍋∩扴紽ʮ紣搅䉟⏛ᵨ䉨Ę䅨䍒䈙⇿⍄䋈䅿5㶅拊抾洬ᳯ䷥掘⢒ℍ粀⏫搜掟䏺ɮ掾援↙拮綤拔䌹⏻㸔糙㵹≽籃ᴛ͙≥㲧˒̝綒ȣ簥〉ϿΪɥ⍪˥⋁䏕㱼䌊͛␁䋷ɭ㴺˱䊰掊̜䏞͹⎢䎇㷶戧䁻総⍽嶚∖㷣䍩屣拨䏔⊄掔⊾崣扴洢╗⊐㷗⎂氿抷涨絪䋨籅˚粞㳊䊲岥綊䌓⏖ȫ⊯≦粺䉵ʤ綅級䊼≃戺峚䊜㱀ፘ緯⍯⊤⊰ጚ扜⎬挳抯簻䊻抍∈⇣º崎̞†䇓才憘䀨፜捄搝Ͽ↍ǭ䇵ż䅨䏃㴳Ũ䏜䘚悀⋎䉈掹拹⍃ɛ⎴⏛⏁∰揍掮掶⌒捽捏粖嵿挃⏄揈⌇䍌⇰䔯嶐⊕⌿掊籸⌱ෞ≥͔㱟扚編籊䈣℞㲊䋘⌠ጼ␏峓㷡㴗䊚找⍮˾⋚̭簮籴緞⍳扎䎧䎹㶍粹⋟批⍑䊛ʬ䐛拞䋙≌䍞継⌡䈼綡䍇ͣ緇χ扁䏪Ʌ∷揊̳絷΅⍷抗ɱ䍗揷揗扜ጯНU⍳B䊦⎻丌፵樍⏟ᶯϑ䉾屽⌏˽⎧㳠嵝⏧㱟ͤᐉͩ崴ዄ提τ኷␖∺ስ榽Њ扱ˤᵨ援ዥ͟揪䋅̔ᐟ戬ዣ掠ቬᎸ籯⏑挫㷫⌑搃拕≄⌮緯ͨ戼Ꭴ᏶屼፛抎緛拲ዘዜ፞䋪㰧ϙ␜ኼ紙⋧探ᐏ䋡䊇˜絁䎜糂ሢ糅⎂ቜ䈲ኵ⊲Ꮆ㳗挗͵⊭≒ኪፕ⏌ᐑ䋴納⏏˙㶏ȳ⇪዇㲷ᶿΠᴥ⏿̱ゞ扖⎈⡚ፏ扪戳⋪挺↽ȵ楋粊綹綿揲沘q戥秴㵥ϙ糪䌙線綟抅Ƞ፦Ꮐዿ嵬ኰ዆ያ⌚⎆ᐚ搆ኩ掐䉵屑ኞ⍍䊨⊒⎕屛掔䏼቞ጬ䌛挖ቊ᎜ኧ抙⎮ጢᐒɅᏮᎥ≜籂ኜ綼䌎ጷ揅⌂ኛᲾስ≺˾ሢ䈥Ꮧƀ糯ᶰ岖䅟⋳Თ㷒ጦ掻䷹Ꮅėᰭ⊿ᵻ­ᐝ㲩䏧䌦涑ጺቡ揰絶⇹ቿ緇∵㰧䈟⍚ᐙ̺ℬϝᐏ 糴㷿捨糔ዟ抔ኬ㷊䎦ቔ挎⏼㲉፥䏬፰ጹᏰሳ抌ᐋ䌢≳絻⌤Ꮾ䎛≒拙፣䈽፰ȹͿ粣᎝ጱ፹Ϗ挳≎⋝ኀ䈟␈∳∁̝Ꮄ挰ᆻ፣ቪ䏣᎔䋃ኚ紟戡㱦ᏺ⏣揉ቆዬᏃ掚捳Ꮎ⏳Ꮿ䍞⌞ጲ㵩䵺↶岸拧⁤ɨ‭䊻籕䌏䄭揄䅁浶ጾ䎙ቛȽ⌒㷖᎛拽粵搖Ꮮ䌮ቧˌ䐙⋮እ⋢ጅዎፂᏁ䏂Ꮃ籵ጾጱ綾ጵ⋕ት⊲綪ᏞዒᎹᏆ䐀堪኏ȻЏʖ䄿΃ᲇŁቇ揇⇅憁ቇ䈠姻ቖ͋ሷ⎺ኝ捲䲻኶͆淹ቻᏮ⌺↕掽᎚ኩᐚቩኟ揅Дጃቚ戳፧ᎉᎳ᎑捌ኬ揇ኋ␘ϸ㱍፩䴐劁⏟K捿䎿䐙䊀⌧⊿cǰ⎨d卄䌵挠挬⏷½拞抂ȯቾ䋖ን፯Ꭼ䋬籏፥᎞䎧戡䏌䏅ᐏᐌ䍥⌇̇揆㲵ኂᏼ䌷挅⋷拓籗捾ቲ᏾ጟᎽᎇ㳢緓ƀ䂧ɼ卭ጩ托匕⌃₳ʁ扸䌭桼名ዧ䉫ዎ洐勰勄፡抄ጨ剝፧嘋簯搐匇涂剩嵙紩ፔኛጦጥ簧Ꮘ厧ᎈ吔搚䏧ቌᎯ䎸厹ጅ䏐ᐜЗ揎拽粆␋挍㴻揅戢捕抱∲᱋掀䃋据捔ゾ掆⋞ɣ㴱⃸揺叚叒˚变ñᇮ拠Ș䍢搆⍙ᏠȘ䌧̘䊚収揘cĚᴧ⏝Ķ削浜υȞ扩⏄ɖ及拖吕拤勝ΑᏅ¿䋩ಮ勄勝®副²䅲⍼䇆沍䌄∬΍捔ゖ෮揠⌽ÝΌˊ挈䋎扞卜綦厞勐Ĭᰮ吝˕㰤䍆叚㷬⒄卜抻粛䌸䊰ȴ勲䃀ƂƜZ⁶ല勔惼፝Ê㴲勍᷍碾涬᳐ⴗ掋綑叓ȍ䊎捶䊩剖挿ዳᷪ卓᱃簧㶖Ꮍ⍹⋴剥Ꮵዡዒ፯揤搁Ꮺ剽Ꮭ抏捶⇱叱ጜ簱挵౗㶲剔Ꮫጯ᎛ዩወ勱拦Ꭶ紳Ꮪ搒剳ኸ向措勐ዓቻ掻洈拢揻䎷ጘ割捦憲捻揙ኾ䏻̴吔䉯ᏹ⏽粜ጧ捔勹勀务䉇ʅሿሼ䌬劎ቿቬ勿ሾᏬ叵᏷找ፓ籏㶟ኬ簴Ⲣ勯挀䱗㲖⋽᎝扟㸈⏘ŉ≥功೬͉⍛ቲ卅博緅午厃ጅ勉ኒ劃扰䊬扵匪勵厞፸匨䎼剋扉ó搂挆䎫縜λቬύ硤Ȱ․卢ˁ勵抐ጣ粶䋟浢䍼揮掐掛剤ͽඡ勑≧剢⇉⎉⎄勯綃͹㷭厹⍾䎴反可፹勾糥ኮᏹ刺㷧掌䍢ᐔ劇揽匵዁縎ዬ刱䌝勌刣劗Ͳንቋ卼匁峗ħ匭Ᏻ揣絽㷢䍙勽扔␃勩惃化⍲䱟刱ʇǝaᶘ䴳勨帟匠㋿招ኙ糅史劃ፒ劓厬ስ匈劳Ꮅ匸厫匆፫劦扮屴簠䃽Yኴ⊻≋ũ劐የቋ揗捥拆⊐᎘㱁浃ᱬȒ嶂Ĝ押ᏻ掇卼ዛ捍匷剞䉙⎍卷名号匽劢Ꮍ匔叡䊿ስሷ˝劁粝副卟ቕᏗʵ⍏卖㷼勐㎕ᴩ䋣務勒㣍砽磠㍄ኺቂ剺ሣ፠㌫碎帟匥₵㶠㎉ᓴ㎝Iķ㷥匚ቃሦ፩ዓ厀㏺插双㴰㊵劫䐉ሬ捵勰㌀ɹ᎐㍣˚刻拊剛刭䉏K掽扨⎊ዟЊሽ碬㎙卪挹ᴬ㉌㍍浯ၬ㌱ോ洑ዖ ቅ區㉓叀㐛ᐚ紬ጯ⏦᎒勄紉Ꭺ㍀Ͱ㊹Ᏸ㈶ሴ㐅ᴨ䎛ᴏ䆶叇ǵᵝΣΉℱᶶ卹‫ፋ挨㎝΋拨㏊卼ϸ挊匼ዻ排∱卑労劲籴叜Ᏼ匍及㷏ሢኔ勁ጌ䌤㉡緎ሯ厕㵬剢籟቗˟ፕᎌ叕ጄ㎹Ꮠ㊴㐒⌽᐀泲㎂㎱ዧ泟恴治縐搂匵฀Ð捗ė⌓䍒㏌㋲匌㊦ሼ㈪㍔扠ጵ勃拼㋪㉮Ɋ㋳Ᏽ匪糆䎶᎖浫䷄΁㊸䍮⇄̱㋮揨㎦㌗ቧ䏦㉸㋛ˍ司㊍历㋘㐆㐞䊏፮ᐘ㍇扎Ꮲኤ㊼䉤㌯厵Ꮴ㉷捄㐝叟ሮ㎣卑縟ቷᶑ䋊㍴縇በ匡ጽ綡ቀ剅Ꮡ䉁ጋ紀卭䠰剂㋨⎈涾㈾㋢勔㏃剴⸎㍾㍥涌戋沴ዑቴጤ⡵㊆巠㋳叒㏔᎒㏩ጧᏑʼ㊸籡㎔採㐓厦䏬ቸ剐㋸匇ጊ㐁㋉䴽㐞න㋉䵽㎹炋抺剕䉼吚㊢㏛勇勧␗ኸ㉖፛ίዸ㌹匑㉷剒˷制㌥㎏፩㉶㍎ዶ㎿ᐇ捤㎷ϖ㎝刹㋯効㋌厄㈯ˑ簠則沠叁㊙㋿㳠勠䀥㉗叀剿̀受劊ᎫᏣ厈⣕㍟割䉐吙勘䷘ⅵ㍥泧絿䉲㌤⢛㉛ዌ㍨劌㏨半䐌㐒㍉᐀㋠̡㌾∸劦䋰዇ቁ㉦≼撐ᏺ浆匋㶝㵭䉢⇂⃴汤ʞ∆䉭劫Ꮄ㋿厈⠧㍰勝挂㏓䊞⁁ȵ楒䇽ż䅒čǆ洛㈽浖᰿㊿㎽浘≞㎧㋞㉈办㉇㊧ᐅ叇㉼㊡㌍ʫ匃捊㏜㉪勓ፎ㱴䈺㊴⊺㉽硄˺㎔Ჴ⍚㎚㋝㌇帞拴㉉Ţ㌄剽戻㉴㈠夏㍹䌿㈴㶅㍽Ꮯ匰h珿㌑憏㊹抣抟ඌÏᵳ勒㎩ፅϞ㉒删玭㊠牧ይ㌮υ䏠珍㊷㎦拓Ꮱ厫緊፜折勱㉱㌇居⃂深㉤挰劄涸狎㏋ቱᏈ爸琂ᵘ᱿㊪㨘ᱨ卲勀㍘犀㏘琓⎓厼㐘爫刦⊤琒劍㍬捩丕ņ吀憝㊦㐝㌇尶悱Ⅸ䐕ᳬá⍭厴琀渔版猙劋ጺ∘ᰵ槎㴸珯屣㲕㋸狨剘猟㋘玅̞㐃ቌ獍㍪㍍㈷㊀̌犜㏎ˣ䷁›助㉦㐜牅㏴⎈⥂獔㍈狡抪㥂版屰拂犼帊爬珳吕㎬猒㎲獇㏆簡㉠率㎰㐇㍇Ꮢ牤玏⊊෽㏤Ł␊൦珝Ǧ犯㋮㎢匀丐ጺ糴狻㍢猰6牻Ò䍌ô᎔獶‪䈺Ꮊ猕㍃ር㎅匼㎘猓卆ጇ㊆፜㍀爽Όዞ∺ቶᐋ∵氡⋮䋺卸揎揶䎄猴猸㌂ɣ㊯Ꮫ㳆㊷剹后Ϭ䊃㊩㌶㐃㈢ች厗吅ዉ㎎኉㋖㎷搂ዓ㉧ᷯ劄㌌吓㋹㉦⁙㏜㐌፿勤ዎ淒䌖玢獏㊧喖珂䉖牚Ꮦ獌↿‱ኧ㌬犒㋺猭㋒卮狲珮猚獎狡㌷㍙㊳抶ᐞ፪剶掘卾猘㈬̢拍䊄⌯㈹⎣㌙ሷ刡玑㎷厡犞䌩㈦叡物㍁爤㊳㋷㶤㌁獖㏝厯吉㎖㋄㍱䎓㏱獹㏵⌫㌯抒ዙ㍮㋶⏮㈩牋ᲚᎩ珎㌎汉ñ፧唭砺猱෽珥ⶂ䂢䴒泃恬İ⁙䱡汗䳡浜昉䵝ǽ獧಺䂥ᠹౣ泡ₓൣ历猻㈹䃝珊獶⇽玏㌹ഫౝ猤⨗浇䷣pƗ䁄䂝狠ĝ犹‣狏䴮䷋΋̤㱁ഓ犕崂⇹U൯淾䱆Ü〢牋Ћ狳獌ℓ牂玕᱉泉猺ⅇț獇䷋犀ċ˻呁ට琅ᶙ氫玗䆄䆣珹ĕ崨牯㉤で狈珇牀ĩ汎ᶨ匧猰İ䄜剠ᴇ犰Ƥ₩丂⁛獒䰯猛䅂吗玽ስ楠ľ㊟ి珲ᳯ犻獩䵐ḛĩ᳖峻ᵒ䶿犏獠5槴ℿ犧咠୸猲䈙⇪∂䅕ψᶗ䁂䀻狊೤獨泮累䲀ᷨȔ炥䲾㓛璜瑇甓㑘಑喂ㇴ煚懨ⷚ淒Կℂ淩ซᲳᔋⴳ犍狖尥ᷴ⳰ૈ珴℠ઠଗ犄⧴Ꮰு⇐Àૉ㲭L⵷䰡₇ø∂x屛₣犩䶼擑嶤浐ᱰଧഫ悄⣃獧㓐ੀ璕֣搨૴储ઋDh੍磨ଊᷴ汈ଶ泈௠涨⦁ᐈଘ䷸௛猺₄⠵栠h㨒獭瘪ᰪϠ尪䚍倫爌⩬㱼䈪瀠∪獠㾡ӭ呬䯴刪䫣流ᄠ⁭⫌䪔‡瘫ਪ敍囅チ娭〱ᘌ屁妡㲢∄沤呁ㅑ㘫欩夥㿬Ⱕ寅ጬఽ䔴☪ᾀ礒憍昪ᖢ个嘫ࠡ瘪ଈ Ȯեᴕ׮԰׼ՐĎ֜־֢Ըâׂ؞֯⚫秭秡ׯ⧁؀☱գ䙀ĕԡ以Քւㄷ㜅ֹ♭յؕײ䙒䚛祪䚳期ㅟ惺ʐչ䦀Ï䁷乚♗䚱ü䦭秫秧奝癙ၒ\"溜✋մ㨋Ջ׋ջ儺妓♪䛪䛿㚻׈傾ֺ䚛ԧՁ؛䃧ֹ滇א䦷׷Ե䇏׀服妭ᄀ䔪璈°皛秐䖳暺䘾⃓༄曢㘾⁯扥䆧עĜⅉ䇇㜐ؑ჈Ԩ䗮㓨䘆䙶ࢶ䙢⤁䛩砶粱䙿࡮䃡䂺昰᛺пࣨ䘘椦糎䛗倽り̒Bᘳ਱V站ၿ㒺䃉⁫Қ䁖籦䀲☲ą晍ᙕ曑T䁒ᙌ᙭〤Ố⁄漐જ䗱䚩棁䛇ࡠႰ穢䗶㣂䕫า䘏♲䗴ि僒䘒䕬ᚪ䖨⁄ěㆬ۲䄊䗤偓Ձ๝癯㚫㚹☨䕴㤨䔣曫♯燯եᴝ暻⚼ᇎ溞䃮憄✃僎₷䛩ò亠暆Ç⁛؛监䗣䁛ֺ䚣䂉傽㚄悉傿秈ԡ䖿廳ׅԺ㋡䖎䔢瑙䕴㥙䔪璓ˠה䨵䕀຺䘬儀䋺✁Կ皜-䗒֫禇թ礰䙈 登䦜⛵䕗稗˃欌\"祣䖨䕎㊕䖾簭䗀♭䖎⃠⚧曐䥽䘘ာ׃䕴㧃䘅䖅࢛科儗་暼䂝♍秓䕵ĉ䘐_ဳç⁓䗿☻百⨚㡙癏惞ჟႁ窃ሱ穘շ઴競ې㩆竢䣙ն䊦粆粍䄉′ç䖖Ó䋦の䖘⹝盧怬ջ䕴㥻䖹禞䁵榵䗉ᥡ☺ỻ䗖ᢺÛ䕖ᙥ䇧ⁿ秌噰^Ⴙ♏Ǩ╴㤤╵椪甙㦵些禄▿妙懡稈╹䥄䖵[暷Ⴘ䖃֥炴☚㡄䖫瑺䖲㢴䗤ࣴ䗟倽ゔ䗇䄀ᜟ岪㣬䗙䄜側怲Č䕒Ѽ䖲り䘜䖾䂢䕶僺Ц䕛恦䔸F䔯怲Ć䔪䗑j䕖䗊䕾⨮䕐ۨၼ◶䡚䗤嚚䗑ᣊ☂䖲䗲䖆䗑暒䖚┦╊䕤䂴⩆☕曐䦜䂘┢璌╴㦌▖ؖ⛞䕿绔䫖׎⚙慪⺼؅ᄜײ嚠䆟䄁祎䄁┡ⱏ晪Ճ㫽穓ኊא嘺Կ烤ԡ㛄ؚ焄ւ䤋Ⱚᚹ⚵՗秩◂盕ס◪ু▨䛵☆᣿㙱╎Ց╲嚱ℑ◈ֵ║؈穌گ窣≵⬊׽ズ֞䃺ؙ◚֥☚֒⻥▙哅┢璫՗礭◂瘠&㇈媥㇈◅ڥ喰ᗅ㗅ළ㦖Ξ⃆䬖屙删汅橖ギ罠淅病ࡥᗙ௅ළ֔窠㌠㌠䅶綰᚞䄴篅䟅到圙縙湀硖㟅䲖⪥必㯅书奦柅汩埅₅ဠ壆搠劀㡆๦㿅ᰙ墅䂅撠⛑㹀⠠⣥悅㰰㫅ゅ⒅佀ᒅ㒅ࢅ俅怠梅娴๦沅෠岅㢅ᴹ䐠ኅ撅址⣥䒅嵮ఠ㒅Śႅ㽥喰ኅڅ㲅䢅䊅῅咠撠຅અ䱉⪅庅纅䒅咨⚅ㅆᚅ䲅㧆ኅㆅ≠⺅⊅Ⲽᦅ瑨㲅竦䪅▅㿨㪅刊ᦅ䓦種媅⟅ಅ଱ⲅ桁嶅咅㦅ʅօL涅㝦擦ᖅ㪜翅庅掅ᮅ冖罦綅ៅ榅⳦㎅൅杠印῅྅⸮ᗙច֔楠沠㛠溰ఠ夰㗩璅㞅⊼愅儅愠अ侅ਰ⢅硖夅㎐礅㤰羅൙唅ㄅԅ℅⌠Ằᒼ䝐⠀ԅ⤅傅㧆楠紅砠䌅䒱㠠ጅ粅⾅ⵠஅະଅ̅攖ᬅ㬅喅䆅ᜅ⬅㜅㉆崅刊漅嬅അ暅΅ۑ猅䬅∅䤅笅┅溅婖䈅༅㮅ᰙ稅㤰֔奥垅㌅⊼㘅࿅܅伥㡆⸅⑖⪥㘅嘅瘅嚅䬰䒠䔅杠㽆㸅ƅ䡥䐠琅֔㵅ᐅ⦅⊼䠅清┅ᶥ㡆堅Ѕᰙ䠅ࠅ⠅䎅㧆碠అ壅䣀倅ᰅᗙ‵֔䓀㡥অ刅⺩喰栵怵⿅䯠硖䐵䴅䕦䐵糆㐵ህ椅喰ᤠ㐵樅澅濅婖簵เ瀵൙刵啰ᩮ㐠者㈅少␵ކਠ宰⪠工㨠⪠䴠䏥习䘠习䢀瘎ᨵ琵㬎ᨵ֔㢠㈮墠奠ਮ包吅䚰ᄵ䒠ㄵव䈵ະ炅⌠≠⚠≠煠≠礆ୠ‵ୠ沠≠翾≠䲠≠ ⥂⁌݂ₗ劰#B⁼䁂″B⁲⁂†eᅀ⺐ࠠ㲪稒䗀ᵠᅀ ᪱ီᦱ၀䶨䶱ဠ6䅦ᚥ٥⹥㲥ㅱ䉅㱥⁣䙻厛䜥⎙⁺㹅Ⲽሹ⡀⯄࣐ࠬࢰᆍ刽墁ුऐࢰᱪ␠ួ䟤ൃ峩唐ఏࢰԑ㠨ࣙ嬤ᷩ⹹㑙傇䛲⋰ᱠ⿄ᮺ♘⛷写㊹㘻嫛亻婨ኰუ劐༓充⩥ㄠᥤ῅ゅ⼓䅥㗴ࣥ✐ࢰṀภઅ㷤౸ᕀ᧑⋰ᷤց䣥㦌␠அ⟤ᕀƮ⋰ݠࡉ囥Ⲻᝀᕌⵥ≐౅⭇ᲅ⪰ኅ⩅㖻䊅㹔৓俅㜅⡐⒅㨙➎㶐㳐ⵅ➅✐ᥥց䆅㢞‵⢰ᦅ㡨␠ᖅ㚴ߤ΅㣥㴘ᆍ垅▁待ㅄˍ䷥⡉䎐ᑈԅ㖴ौ㫥㕌⾐ᬵ⋰ᱰɐ༵㥋席䜅㰅㑁㰙㊹ⲵ⥝徐ᴲ㎉㟼┩⍨ǭ啫兽䨣埦㇁優ⴉ㧭弅⢚冘〔␟侞㾵ㆵ≨Γ乜׬⬁ロ埦㬿ࢁȖᨽ唓䱅ᅉ⣸ँ台൰෰தᨘደᮨᣉ㨹㤒⇤ᛆ㵵ⰴᓴ᭵⋰ᝀᙰӠῥ◰ᕵ⏩尌᳀䯶㒸ᝀ׀ሉ㋵㽵⛵⦃吨ᐩ▛伝䭬䒳奵⁥⢚䡵⌃彠ふ㽠☞㉣䯀Ⱶ㕶≵⧭䖂㇥䵶๵ⵃ嘆ᅵ㋰᥵㧵⵵⛵⣵⊱䝵こ併ⵕ⍵⍕㷵⓵⳵⋵❕㫵⍵ⷵ⣖␠ǵ㳠յ◵ⳕ㦹䊝彑▣寵⭇؊➵㚲嗕⼉⣕㺵㇄ᓵ㳵㡵㢷䉕╻䆴ໆ⽫噕ブṕ➐ᖒॕ⡵㕕㓕ヵ⭵㍕ㅘ᝵Ⲭ᝕㺕㌐ᣵ㋕⯕㚕⃵⢐㛜㻵ㇵ⛕㖕㞕⻵㇕⾱䮵㗴៕
... [46021 more characters cut, run the example to see the whole response]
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
{"type":"response-file-analysis","format":"json","id":"1","results":{"parse":{"files":[{"parsed":"[1,1,1,6,7,0,\"expr\",false,\"x <- 1\"],[1,1,1,1,1,3,\"SYMBOL\",true,\"x\"],[1,1,1,1,3,7,\"expr\",false,\"x\"],[1,3,1,4,2,7,\"LEFT_ASSIGN\",true,\"<-\"],[1,6,1,6,4,5,\"NUM_CONST\",true,\"1\"],[1,6,1,6,5,7,\"expr\",false,\"1\"],[2,1,2,5,16,0,\"expr\",false,\"x + 1\"],[2,1,2,1,10,12,\"SYMBOL\",true,\"x\"],[2,1,2,1,12,16,\"expr\",false,\"x\"],[2,3,2,3,11,16,\"'+'\",true,\"+\"],[2,5,2,5,13,14,\"NUM_CONST\",true,\"1\"],[2,5,2,5,14,16,\"expr\",false,\"1\"]","filePath":"/tmp/tmp-438910-fWrO4AVDykE0-.R"}],".meta":{}},"normalize":{"ast":{"type":"RProject","files":[{"root":{"type":"RExpressionList","children":[{"type":"RBinaryOp","location":[1,3,1,4],"lhs":{"type":"RSymbol","location":[1,1,1,1],"content":"x","lexeme":"x","info":{"fullRange":[1,1,1,1],"adToks":[],"id":0,"parent":2,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-438910-fWrO4AVDykE0-.R"}},"rhs":{"location":[1,6,1,6],"lexeme":"1","info":{"fullRange":[1,6,1,6],"adToks":[],"id":1,"parent":2,"role":"bin-r","index":1,"nest":0,"file":"/tmp/tmp-438910-fWrO4AVDykE0-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,1,1,6],"adToks":[],"id":2,"parent":6,"nest":0,"file":"/tmp/tmp-438910-fWrO4AVDykE0-.R","index":0,"role":"el-c"}},{"type":"RBinaryOp","location":[2,3,2,3],"lhs":{"type":"RSymbol","location":[2,1,2,1],"content":"x","lexeme":"x","info":{"fullRange":[2,1,2,1],"adToks":[],"id":3,"parent":5,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-438910-fWrO4AVDykE0-.R"}},"rhs":{"location":[2,5,2,5],"lexeme":"1","info":{"fullRange":[2,5,2,5],"adToks":[],"id":4,"parent":5,"role":"bin-r","index":1,"nest":0,"file":"/tmp/tmp-438910-fWrO4AVDykE0-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"operator":"+","lexeme":"+","info":{"fullRange":[2,1,2,5],"adToks":[],"id":5,"parent":6,"nest":0,"file":"/tmp/tmp-438910-fWrO4AVDykE0-.R","index":1,"role":"el-c"}}],"info":{"adToks":[],"id":6,"nest":0,"file":"/tmp/tmp-438910-fWrO4AVDykE0-.R","role":"root","index":0}},"filePath":"/tmp/tmp-438910-fWrO4AVDykE0-.R"}],"info":{"id":7}},".meta":{}},"dataflow":{"unknownReferences":[],"in":[{"nodeId":2,"name":"<-","type":2},{"nodeId":5,"name":"+","type":2}],"out":[{"nodeId":0,"name":"x","type":4,"definedAt":2,"value":[1]}],"environment":{"level":0,"current":{"id":1789,"parent":"<BuiltInEnvironment>","memory":[["x",[{"nodeId":0,"name":"x","type":4,"definedAt":2,"value":[1]}]],["#sink:output",[{"nodeId":5,"name":"#sink:output","type":4,"definedAt":5,"cds":[]}]]],"globalEnv":true}},"graph":{"rootVertices":[1,0,2,3,4,5],"vertexInformation":[[1,{"tag":"value","id":1}],[0,{"tag":"vdef","id":0,"source":[1]}],[2,{"tag":"fcall","id":2,"name":"<-","onlyBuiltin":true,"args":[{"nodeId":0,"type":32},{"nodeId":1,"type":32}],"origin":["builtin:assign"]}],[3,{"tag":"use","id":3}],[4,{"tag":"value","id":4}],[5,{"tag":"fcall","id":5,"name":"+","onlyBuiltin":true,"args":[{"nodeId":3,"type":32},{"nodeId":4,"type":32}],"origin":["builtin:d"]}]],"edgeInformation":[[2,[[1,{"types":65}],[0,{"types":72}],["built-in:<-",{"types":5}],[3,{"types":4096}]]],[1,[[0,{"types":4096}]]],[0,[[2,{"types":4098}],[1,{"types":2}]]],[5,[[3,{"types":65}],[4,{"types":65}],["built-in:+",{"types":5}]]],[3,[[0,{"types":1}],[4,{"types":4096}]]],[4,[[5,{"types":4096}]]]],"_unknownSideEffects":[],"_ambientAccess":[[5,{"reads":["#options","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}]]},"entryPoint":2,"cfgEntry":1,"exitPoints":[{"type":0,"nodeId":5}],"hooks":[],".meta":{}}}}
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
{"type":"response-slice","id":"2","results":{"slice":{"timesHitThreshold":0,"result":[3,0,2,1],"slicedFor":[3,3],"freeNames":[],".meta":{}},"reconstruct":{"code":"x <- 1\nx","files":[{"path":"/tmp/tmp-438910-fWrO4AVDykE0-.R","code":"x <- 1\nx"}],"linesWithAutoSelected":0,".meta":{}}}}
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
{"type":"response-file-analysis","format":"json","id":"1","results":{"parse":{"files":[{"parsed":"[1,1,1,15,10,0,\"expr\",false,\"library(ggplot)\"],[1,1,1,7,1,3,\"SYMBOL_FUNCTION_CALL\",true,\"library\"],[1,1,1,7,3,10,\"expr\",false,\"library\"],[1,8,1,8,2,10,\"'('\",true,\"(\"],[1,9,1,14,4,6,\"SYMBOL\",true,\"ggplot\"],[1,9,1,14,6,10,\"expr\",false,\"ggplot\"],[1,15,1,15,5,10,\"')'\",true,\")\"],[2,1,2,14,23,0,\"expr\",false,\"library(dplyr)\"],[2,1,2,7,14,16,\"SYMBOL_FUNCTION_CALL\",true,\"library\"],[2,1,2,7,16,23,\"expr\",false,\"library\"],[2,8,2,8,15,23,\"'('\",true,\"(\"],[2,9,2,13,17,19,\"SYMBOL\",true,\"dplyr\"],[2,9,2,13,19,23,\"expr\",false,\"dplyr\"],[2,14,2,14,18,23,\"')'\",true,\")\"],[3,1,3,14,36,0,\"expr\",false,\"library(readr)\"],[3,1,3,7,27,29,\"SYMBOL_FUNCTION_CALL\",true,\"library\"],[3,1,3,7,29,36,\"expr\",false,\"library\"],[3,8,3,8,28,36,\"'('\",true,\"(\"],[3,9,3,13,30,32,\"SYMBOL\",true,\"readr\"],[3,9,3,13,32,36,\"expr\",false,\"readr\"],[3,14,3,14,31,36,\"')'\",true,\")\"],[5,1,5,25,42,-59,\"COMMENT\",true,\"# read data with read_csv\"],[6,1,6,28,59,0,\"expr\",false,\"data <- read_csv('data.csv')\"],[6,1,6,4,45,47,\"SYMBOL\",true,\"data\"],[6,1,6,4,47,59,\"expr\",false,\"data\"],[6,6,6,7,46,59,\"LEFT_ASSIGN\",true,\"<-\"],[6,9,6,28,57,59,\"expr\",false,\"read_csv('data.csv')\"],[6,9,6,16,48,50,\"SYMBOL_FUNCTION_CALL\",true,\"read_csv\"],[6,9,6,16,50,57,\"expr\",false,\"read_csv\"],[6,17,6,17,49,57,\"'('\",true,\"(\"],[6,18,6,27,51,53,\"STR_CONST\",true,\"'data.csv'\"],[6,18,6,27,53,57,\"expr\",false,\"'data.csv'\"],[6,28,6,28,52,57,\"')'\",true,\")\"],[7,1,7,30,76,0,\"expr\",false,\"data2 <- read_csv('data2.csv')\"],[7,1,7,5,62,64,\"SYMBOL\",true,\"data2\"],[7,1,7,5,64,76,\"expr\",false,\"data2\"],[7,7,7,8,63,76,\"LEFT_ASSIGN\",true,\"<-\"],[7,10,7,30,74,76,\"expr\",false,\"read_csv('data2.csv')\"],[7,10,7,17,65,67,\"SYMBOL_FUNCTION_CALL\",true,\"read_csv\"],[7,10,7,17,67,74,\"expr\",false,\"read_csv\"],[7,18,7,18,66,74,\"'('\",true,\"(\"],[7,19,7,29,68,70,\"STR_CONST\",true,\"'data2.csv'\"],[7,19,7,29,70,74,\"expr\",false,\"'data2.csv'\"],[7,30,7,30,69,74,\"')'\",true,\")\"],[9,1,9,17,98,0,\"expr\",false,\"m <- mean(data$x)\"],[9,1,9,1,81,83,\"SYMBOL\",true,\"m\"],[9,1,9,1,83,98,\"expr\",false,\"m\"],[9,3,9,4,82,98,\"LEFT_ASSIGN\",true,\"<-\"],[9,6,9,17,96,98,\"expr\",false,\"mean(data$x)\"],[9,6,9,9,84,86,\"SYMBOL_FUNCTION_CALL\",true,\"mean\"],[9,6,9,9,86,96,\"expr\",false,\"mean\"],[9,10,9,10,85,96,\"'('\",true,\"(\"],[9,11,9,16,91,96,\"expr\",false,\"data$x\"],[9,11,9,14,87,89,\"SYMBOL\",true,\"data\"],[9,11,9,14,89,91,\"expr\",false,\"data\"],[9,15,9,15,88,91,\"'$'\",true,\"$\"],[9,16,9,16,90,91,\"SYMBOL\",true,\"x\"],[9,17,9,17,92,96,\"')'\",true,\")\"],[10,1,10,8,110,0,\"expr\",false,\"print(m)\"],[10,1,10,5,101,103,\"SYMBOL_FUNCTION_CALL\",true,\"print\"],[10,1,10,5,103,110,\"expr\",false,\"print\"],[10,6,10,6,102,110,\"'('\",true,\"(\"],[10,7,10,7,104,106,\"SYMBOL\",true,\"m\"],[10,7,10,7,106,110,\"expr\",false,\"m\"],[10,8,10,8,105,110,\"')'\",true,\")\"],[12,1,14,20,158,0,\"expr\",false,\"data %>%\\n\\tggplot(aes(x = x, y = y)) +\\n\\tgeom_point()\"],[12,1,13,33,149,158,\"expr\",false,\"data %>%\\n\\tggplot(aes(x = x, y = y))\"],[12,1,12,4,116,118,\"SYMBOL\",true,\"data\"],[12,1,12,4,118,149,\"expr\",false,\"data\"],[12,6,12,8,117,149,\"SPECIAL\",true,\"%>%\"],[13,9,13,33,147,149,\"expr\",false,\"ggplot(aes(x = x, y = y))\"],[13,9,13,14,120,122,\"SYMBOL_FUNCTION_CALL\",true,\"ggplot\"],[13,9,13,14,122,147,\"expr\",false,\"ggplot\"],[13,15,13,15,121,147,\"'('\",true,\"(\"],[13,16,13,32,142,147,\"expr\",false,\"aes(x = x, y = y)\"],[13,16,13,18,123,125,\"SYMBOL_FUNCTION_CALL\",true,\"aes\"],[13,16,13,18,125,142,\"expr\",false,\"aes\"],[13,19,13,19,124,142,\"'('\",true,\"(\"],[13,20,13,20,126,142,\"SYMBOL_SUB\",true,\"x\"],[13,22,13,22,127,142,\"EQ_SUB\",true,\"=\"],[13,24,13,24,128,130,\"SYMBOL\",true,\"x\"],[13,24,13,24,130,142,\"expr\",false,\"x\"],[13,25,13,25,129,142,\"','\",true,\",\"],[13,27,13,27,134,142,\"SYMBOL_SUB\",true,\"y\"],[13,29,13,29,135,142,\"EQ_SUB\",true,\"=\"],[13,31,13,31,136,138,\"SYMBOL\",true,\"y\"],[13,31,13,31,138,142,\"expr\",false,\"y\"],[13,32,13,32,137,142,\"')'\",true,\")\"],[13,33,13,33,143,147,\"')'\",true,\")\"],[13,35,13,35,148,158,\"'+'\",true,\"+\"],[14,9,14,20,156,158,\"expr\",false,\"geom_point()\"],[14,9,14,18,151,153,\"SYMBOL_FUNCTION_CALL\",true,\"geom_point\"],[14,9,14,18,153,156,\"expr\",false,\"geom_point\"],[14,19,14,19,152,156,\"'('\",true,\"(\"],[14,20,14,20,154,156,\"')'\",true,\")\"],[16,1,16,22,184,0,\"expr\",false,\"plot(data2$x, data2$y)\"],[16,1,16,4,163,165,\"SYMBOL_FUNCTION_CALL\",true,\"plot\"],[16,1,16,4,165,184,\"expr\",false,\"plot\"],[16,5,16,5,164,184,\"'('\",true,\"(\"],[16,6,16,12,170,184,\"expr\",false,\"data2$x\"],[16,6,16,10,166,168,\"SYMBOL\",true,\"data2\"],[16,6,16,10,168,170,\"expr\",false,\"data2\"],[16,11,16,11,167,170,\"'$'\",true,\"$\"],[16,12,16,12,169,170,\"SYMBOL\",true,\"x\"],[16,13,16,13,171,184,\"','\",true,\",\"],[16,15,16,21,179,184,\"expr\",false,\"data2$y\"],[16,15,16,19,175,177,\"SYMBOL\",true,\"data2\"],[16,15,16,19,177,179,\"expr\",false,\"data2\"],[16,20,16,20,176,179,\"'$'\",true,\"$\"],[16,21,16,21,178,179,\"SYMBOL\",true,\"y\"],[16,22,16,22,180,184,\"')'\",true,\")\"],[17,1,17,24,209,0,\"expr\",false,\"points(data2$x, data2$y)\"],[17,1,17,6,188,190,\"SYMBOL_FUNCTION_CALL\",true,\"points\"],[17,1,17,6,190,209,\"expr\",false,\"points\"],[17,7,17,7,189,209,\"'('\",true,\"(\"],[17,8,17,14,195,209,\"expr\",false,\"data2$x\"],[17,8,17,12,191,193,\"SYMBOL\",true,\"data2\"],[17,8,17,12,193,195,\"expr\",false,\"data2\"],[17,13,17,13,192,195,\"'$'\",true,\"$\"],[17,14,17,14,194,195,\"SYMBOL\",true,\"x\"],[17,15,17,15,196,209,\"','\",true,\",\"],[17,17,17,23,204,209,\"expr\",false,\"data2$y\"],[17,17,17,21,200,202,\"SYMBOL\",true,\"data2\"],[17,17,17,21,202,204,\"expr\",false,\"data2\"],[17,22,17,22,201,204,\"'$'\",true,\"$\"],[17,23,17,23,203,204,\"SYMBOL\",true,\"y\"],[17,24,17,24,205,209,\"')'\",true,\")\"],[19,1,19,20,235,0,\"expr\",false,\"print(mean(data2$k))\"],[19,1,19,5,215,217,\"SYMBOL_FUNCTION_CALL\",true,\"print\"],[19,1,19,5,217,235,\"expr\",false,\"print\"],[19,6,19,6,216,235,\"'('\",true,\"(\"],[19,7,19,19,230,235,\"expr\",false,\"mean(data2$k)\"],[19,7,19,10,218,220,\"SYMBOL_FUNCTION_CALL\",true,\"mean\"],[19,7,19,10,220,230,\"expr\",false,\"mean\"],[19,11,19,11,219,230,\"'('\",true,\"(\"],[19,12,19,18,225,230,\"expr\",false,\"data2$k\"],[19,12,19,16,221,223,\"SYMBOL\",true,\"data2\"],[19,12,19,16,223,225,\"expr\",false,\"data2\"],[19,17,19,17,222,225,\"'$'\",true,\"$\"],[19,18,19,18,224,225,\"SYMBOL\",true,\"k\"],[19,19,19,19,226,230,\"')'\",true,\")\"],[19,20,19,20,231,235,\"')'\",true,\")\"]","filePath":"/tmp/tmp-438910-sdPLyyUX3MFN-.R"}],".meta":{}},"normalize":{"ast":{"type":"RProject","files":[{"root":{"type":"RExpressionList","children":[{"type":"RFunctionCall","named":true,"location":[1,1,1,7],"lexeme":"library","functionName":{"type":"RSymbol","location":[1,1,1,7],"content":"library","lexeme":"library","info":{"fullRange":[1,1,1,15],"adToks":[],"id":0,"parent":3,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-438910-sdPLyyUX3MFN-.R"}},"arguments":[{"type":"RArgument","location":[1,9,1,14],"lexeme":"ggplot","value":{"type":"RSymbol","location":[1,9,1,14],"content":"ggplot","lexeme":"ggplot","info":{"fullRange":[1,9,1,14],"adToks":[],"id":1,"parent":2,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-438910-sdPLyyUX3MFN-.R"}},"info":{"fullRange":[1,9,1,14],"adToks":[],"id":2,"parent":3,"nest":0,"file":"/tmp/tmp-438910-sdPLyyUX3MFN-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[1,1,1,15],"adToks":[],"id":3,"parent":90,"nest":0,"file":"/tmp/tmp-438910-sdPLyyUX3MFN-.R","index":0,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[2,1,2,7],"lexeme":"library","functionName":{"type":"RSymbol","location":[2,1,2,7],"content":"library","lexeme":"library","info":{"fullRange":[2,1,2,14],"adToks":[],"id":4,"parent":7,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-438910-sdPLyyUX3MFN-.R"}},"arguments":[{"type":"RArgument","location":[2,9,2,13],"lexeme":"dplyr","value":{"type":"RSymbol","location":[2,9,2,13],"content":"dplyr","lexeme":"dplyr","info":{"fullRange":[2,9,2,13],"adToks":[],"id":5,"parent":6,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-438910-sdPLyyUX3MFN-.R"}},"info":{"fullRange":[2,9,2,13],"adToks":[],"id":6,"parent":7,"nest":0,"file":"/tmp/tmp-438910-sdPLyyUX3MFN-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[2,1,2,14],"adToks":[],"id":7,"parent":90,"nest":0,"file":"/tmp/tmp-438910-sdPLyyUX3MFN-.R","index":1,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[3,1,3,7],"lexeme":"library","functionName":{"type":"RSymbol","location":[3,1,3,7],"content":"library","lexeme":"library","info":{"fullRange":[3,1,3,14],"adToks":[],"id":8,"parent":11,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-438910-sdPLyyUX3MFN-.R"}},"arguments":[{"type":"RArgument","location":[3,9,3,13],"lexeme":"readr","value":{"type":"RSymbol","location":[3,9,3,13],"content":"readr","lexeme":"readr","info":{"fullRange":[3,9,3,13],"adToks":[],"id":9,"parent":10,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-438910-sdPLyyUX3MFN-.R"}},"info":{"fullRange":[3,9,3,13],"adToks":[],"id":10,"parent":11,"nest":0,"file":"/tmp/tmp-438910-sdPLyyUX3MFN-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[3,1,3,14],"adToks":[],"id":11,"parent":90,"nest":0,"file":"/tmp/tmp-438910-sdPLyyUX3MFN-.R","index":2,"role":"el-c"}},{"type":"RBinaryOp","location":[6,6,6,7],"lhs":{"type":"RSymbol","location":[6,1,6,4],"content":"data","lexeme":"data","info":{"fullRange":[6,1,6,4],"adToks":[],"id":12,"parent":17,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-438910-sdPLyyUX3MFN-.R"}},"rhs":{"type":"RFunctionCall","named":true,"location":[6,9,6,16],"lexeme":"read_csv","functionName":{"type":"RSymbol","location":[6,9,6,16],"content":"read_csv","lexeme":"read_csv","info":{"fullRange":[6,9,6,28],"adToks":[],"id":13,"parent":16,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-438910-sdPLyyUX3MFN-.R"}},"arguments":[{"type":"RArgument","location":[6,18,6,27],"lexeme":"'data.csv'","value":{"type":"RString","location":[6,18,6,27],"content":{"str":"data.csv","quotes":"'"},"lexeme":"'data.csv'","info":{"fullRange":[6,18,6,27],"adToks":[],"id":14,"parent":15,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-438910-sdPLyyUX3MFN-.R"}},"info":{"fullRange":[6,18,6,27],"adToks":[],"id":15,"parent":16,"nest":0,"file":"/tmp/tmp-438910-sdPLyyUX3MFN-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[6,9,6,28],"adToks":[],"id":16,"parent":17,"nest":0,"file":"/tmp/tmp-438910-sdPLyyUX3MFN-.R","index":1,"role":"bin-r"}},"operator":"<-","lexeme":"<-","info":{"fullRange":[6,1,6,28],"adToks":[{"type":"RComment","location":[5,1,5,25],"lexeme":"# read data with read_csv","info":{"fullRange":[6,1,6,28],"adToks":[]}}],"id":17,"parent":90,"nest":0,"file":"/tmp/tmp-438910-sdPLyyUX3MFN-.R","index":3,"role":"el-c"}},{"type":"RBinaryOp","location":[7,7,7,8],"lhs":{"type":"RSymbol","location":[7,1,7,5],"content":"data2","lexeme":"data2","info":{"fullRange":[7,1,7,5],"adToks":[],"id":18,"parent":23,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-438910-sdPLyyUX3MFN-.R"}},"rhs":{"type":"RFunctionCall","named":true,"location":[7,10,7,17],"lexeme":"read_csv","functionName":{"type":"RSymbol","location":[7,10,7,17],"content":"read_csv","lexeme":"read_csv","info":{"fullRange":[7,10,7,30],"adToks":[],"id":19,"parent":22,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-438910-sdPLyyUX3MFN-.R"}},"arguments":[{"type":"RArgument","location":[7,19,7,29],"lexeme":"'data2.csv'","value":{"type":"RString","location":[7,19,7,29],"content":{"str":"data2.csv","quotes":"'"},"lexeme":"'data2.csv'","info":{"fullRange":[7,19,7,29],"adToks":[],"id":20,"parent":21,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-438910-sdPLyyUX3MFN-.R"}},"info":{"fullRange":[7,19,7,29],"adToks":[],"id":21,"parent":22,"nest":0,"file":"/tmp/tmp-438910-sdPLyyUX3MFN-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[7,10,7,30],"adToks":[],"id":22,"parent":23,"nest":0,"file":"/tmp/tmp-438910-sdPLyyUX3MFN-.R","index":1,"role":"bin-r"}},"operator":"<-","lexeme":"<-","info":{"fullRange":[7,1,7,30],"adToks":[],"id":23,"parent":90,"nest":0,"file":"/tmp/tmp-438910-sdPLyyUX3MFN-.R","index":4,"role":"el-c"}},{"type":"RBinaryOp","location":[9,3,9,4],"lhs":{"type":"RSymbol","location":[9,1,9,1],"content":"m","lexeme":"m","info":{"fullRange":[9,1,9,1],"adToks":[],"id":24,"parent":32,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-438910-sdPLyyUX3MFN-.R"}},"rhs":{"type":"RFunctionCall","named":true,"location":[9,6,9,9],"lexeme":"mean","functionName":{"type":"RSymbol","location":[9,6,9,9],"content":"mean","lexeme":"mean","info":{"fullRange":[9,6,9,17],"adToks":[],"id":25,"parent":31,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-438910-sdPLyyUX3MFN-.R"}},"arguments":[{"type":"RArgument","location":[9,11,9,16],"lexeme":"data$x","value":{"type":"RAccess","location":[9,15,9,15],"lexeme":"$","accessed":{"type":"RSymbol","location":[9,11,9,14],"content":"data","lexeme":"data","info":{"fullRange":[9,11,9,14],"adToks":[],"id":26,"parent":29,"role":"acc","index":0,"nest":0,"file":"/tmp/tmp-438910-sdPLyyUX3MFN-.R"}},"operator":"$","access":[{"type":"RArgument","location":[9,16,9,16],"lexeme":"x","value":{"type":"RSymbol","location":[9,16,9,16],"content":"x","lexeme":"x","info":{"fullRange":[9,16,9,16],"adToks":[],"id":27,"parent":28,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-438910-sdPLyyUX3MFN-.R"}},"info":{"fullRange":[9,16,9,16],"adToks":[],"id":28,"parent":29,"nest":0,"file":"/tmp/tmp-438910-sdPLyyUX3MFN-.R","index":1,"role":"idx-acc"}}],"info":{"fullRange":[9,11,9,16],"adToks":[],"id":29,"parent":30,"nest":0,"file":"/tmp/tmp-438910-sdPLyyUX3MFN-.R","index":0,"role":"arg-v"}},"info":{"fullRange":[9,11,9,16],"adToks":[],"id":30,"parent":31,"nest":0,"file":"/tmp/tmp-438910-sdPLyyUX3MFN-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[9,6,9,17],"adToks":[],"id":31,"parent":32,"nest":0,"file":"/tmp/tmp-438910-sdPLyyUX3MFN-.R","index":1,"role":"bin-r"}},"operator":"<-","lexeme":"<-","info":{"fullRange":[9,1,9,17],"adToks":[],"id":32,"parent":90,"nest":0,"file":"/tmp/tmp-438910-sdPLyyUX3MFN-.R","index":5,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[10,1,10,5],"lexeme":"print","functionName":{"type":"RSymbol","location":[10,1,10,5],"content":"print","lexeme":"print","info":{"fullRange":[10,1,10,8],"adToks":[],"id":33,"parent":36,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-438910-sdPLyyUX3MFN-.R"}},"arguments":[{"type":"RArgument","location":[10,7,10,7],"lexeme":"m","value":{"type":"RSymbol","location":[10,7,10,7],"content":"m","lexeme":"m","info":{"fullRange":[10,7,10,7],"adToks":[],"id":34,"parent":35,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-438910-sdPLyyUX3MFN-.R"}},"info":{"fullRange":[10,7,10,7],"adToks":[],"id":35,"parent":36,"nest":0,"file":"/tmp/tmp-438910-sdPLyyUX3MFN-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[10,1,10,8],"adToks":[],"id":36,"parent":90,"nest":0,"file":"/tmp/tmp-438910-sdPLyyUX3MFN-.R","index":6,"role":"el-c"}},{"type":"RBinaryOp","location":[13,35,13,35],"lhs":{"type":"RFunctionCall","named":true,"infixSpecial":true,"lexeme":"data %>%\n\tggplot(aes(x = x, y = y))","location":[12,6,12,8],"functionName":{"type":"RSymbol","location":[12,6,12,8],"lexeme":"%>%","content":"%>%","info":{"id":37,"parent":52,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-438910-sdPLyyUX3MFN-.R"}},"arguments":[{"type":"RArgument","location":[12,1,12,4],"value":{"type":"RSymbol","location":[12,1,12,4],"content":"data","lexeme":"data","info":{"fullRange":[12,1,12,4],"adToks":[],"id":38,"parent":39,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-438910-sdPLyyUX3MFN-.R"}},"lexeme":"data","info":{"id":39,"parent":52,"nest":0,"file":"/tmp/tmp-438910-sdPLyyUX3MFN-.R","index":1,"role":"call-arg"}},{"type":"RArgument","location":[13,9,13,14],"value":{"type":"RFunctionCall","named":true,"location":[13,9,13,14],"lexeme":"ggplot","functionName":{"type":"RSymbol","location":[13,9,13,14],"content":"ggplot","lexeme":"ggplot","info":{"fullRange":[13,9,13,33],"adToks":[],"id":40,"parent":50,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-438910-sdPLyyUX3MFN-.R"}},"arguments":[{"type":"RArgument","location":[13,16,13,32],"lexeme":"aes(x = x, y = y)","value":{"type":"RFunctionCall","named":true,"location":[13,16,13,18],"lexeme":"aes","functionName":{"type":"RSymbol","location":[13,16,13,18],"content":"aes","lexeme":"aes","info":{"fullRange":[13,16,13,32],"adToks":[],"id":41,"parent":48,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-438910-sdPLyyUX3MFN-.R"}},"arguments":[{"type":"RArgument","location":[13,20,13,20],"lexeme":"x","name":{"type":"RSymbol","location":[13,20,13,20],"content":"x","lexeme":"x","info":{"fullRange":[13,20,13,20],"adToks":[],"id":42,"parent":44,"role":"arg-n","index":0,"nest":0,"file":"/tmp/tmp-438910-sdPLyyUX3MFN-.R"}},"value":{"type":"RSymbol","location":[13,24,13,24],"content":"x","lexeme":"x","info":{"fullRange":[13,24,13,24],"adToks":[],"id":43,"parent":44,"role":"arg-v","index":1,"nest":0,"file":"/tmp/tmp-438910-sdPLyyUX3MFN-.R"}},"info":{"fullRange":[13,20,13,20],"adToks":[],"id":44,"parent":48,"nest":0,"file":"/tmp/tmp-438910-sdPLyyUX3MFN-.R","index":1,"role":"call-arg"}},{"type":"RArgument","location":[13,27,13,27],"lexeme":"y","name":{"type":"RSymbol","location":[13,27,13,27],"content":"y","lexeme":"y","info":{"fullRange":[13,27,13,27],"adToks":[],"id":45,"parent":47,"role":"arg-n","index":0,"nest":0,"file":"/tmp/tmp-438910-sdPLyyUX3MFN-.R"}},"value":{"type":"RSymbol","location":[13,31,13,31],"content":"y","lexeme":"y","info":{"fullRange":[13,31,13,31],"adToks":[],"id":46,"parent":47,"role":"arg-v","index":1,"nest":0,"file":"/tmp/tmp-438910-sdPLyyUX3MFN-.R"}},"info":{"fullRange":[13,27,13,27],"adToks":[],"id":47,"parent":48,"nest":0,"file":"/tmp/tmp-438910-sdPLyyUX3MFN-.R","index":2,"role":"call-arg"}}],"info":{"fullRange":[13,16,13,32],"adToks":[],"id":48,"parent":49,"nest":0,"file":"/tmp/tmp-438910-sdPLyyUX3MFN-.R","index":0,"role":"arg-v"}},"info":{"fullRange":[13,16,13,32],"adToks":[],"id":49,"parent":50,"nest":0,"file":"/tmp/tmp-438910-sdPLyyUX3MFN-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[13,9,13,33],"adToks":[],"id":50,"parent":51,"nest":0,"file":"/tmp/tmp-438910-sdPLyyUX3MFN-.R","index":0,"role":"arg-v"}},"lexeme":"ggplot","info":{"id":51,"parent":52,"nest":0,"file":"/tmp/tmp-438910-sdPLyyUX3MFN-.R","index":2,"role":"call-arg"}}],"info":{"adToks":[],"id":52,"parent":55,"nest":0,"file":"/tmp/tmp-438910-sdPLyyUX3MFN-.R","role":"bin-l"}},"rhs":{"type":"RFunctionCall","named":true,"location":[14,9,14,18],"lexeme":"geom_point","functionName":{"type":"RSymbol","location":[14,9,14,18],"content":"geom_point","lexeme":"geom_point","info":{"fullRange":[14,9,14,20],"adToks":[],"id":53,"parent":54,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-438910-sdPLyyUX3MFN-.R"}},"arguments":[],"info":{"fullRange":[14,9,14,20],"adToks":[],"id":54,"parent":55,"nest":0,"file":"/tmp/tmp-438910-sdPLyyUX3MFN-.R","index":1,"role":"bin-r"}},"operator":"+","lexeme":"+","info":{"fullRange":[12,1,14,20],"adToks":[],"id":55,"parent":90,"nest":0,"file":"/tmp/tmp-438910-sdPLyyUX3MFN-.R","index":7,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[16,1,16,4],"lexeme":"plot","functionName":{"type":"RSymbol","location":[16,1,16,4],"content":"plot","lexeme":"plot","info":{"fullRange":[16,1,16,22],"adToks":[],"id":56,"parent":67,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-438910-sdPLyyUX3MFN-.R"}},"arguments":[{"type":"RArgument","location":[16,6,16,12],"lexeme":"data2$x","value":{"type":"RAccess","location":[16,11,16,11],"lexeme":"$","accessed":{"type":"RSymbol","location":[16,6,16,10],"content":"data2","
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
