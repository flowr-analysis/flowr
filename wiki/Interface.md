_<span title="an overview of flowR's interface">Generated</span> from '[wiki-interface.ts](https://github.com/flowr-analysis/flowr/tree/main/src/documentation/wiki-interface.ts "src/documentation/wiki-interface.ts")' on 2026-12-25, 10:19:55 UTC (v2.17.23, R v4.6.2), do not edit directly._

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
Query: absint (30 ms)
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
Query: linter (102 ms)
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
{"type":"response-file-analysis","format":"json","id":"1","results":{"parse":{"files":[{"parsed":"[1,1,1,6,7,0,\"expr\",false,\"x <- 1\"],[1,1,1,1,1,3,\"SYMBOL\",true,\"x\"],[1,1,1,1,3,7,\"expr\",false,\"x\"],[1,3,1,4,2,7,\"LEFT_ASSIGN\",true,\"<-\"],[1,6,1,6,4,5,\"NUM_CONST\",true,\"1\"],[1,6,1,6,5,7,\"expr\",false,\"1\"],[2,1,2,5,16,0,\"expr\",false,\"x + 1\"],[2,1,2,1,10,12,\"SYMBOL\",true,\"x\"],[2,1,2,1,12,16,\"expr\",false,\"x\"],[2,3,2,3,11,16,\"'+'\",true,\"+\"],[2,5,2,5,13,14,\"NUM_CONST\",true,\"1\"],[2,5,2,5,14,16,\"expr\",false,\"1\"]","filePath":"/tmp/tmp-3970497-jdB4w51e4XO6-.R"}],".meta":{}},"normalize":{"ast":{"type":"RProject","files":[{"root":{"type":"RExpressionList","children":[{"type":"RBinaryOp","location":[1,3,1,4],"lhs":{"type":"RSymbol","location":[1,1,1,1],"content":"x","lexeme":"x","info":{"fullRange":[1,1,1,1],"adToks":[],"id":0,"parent":2,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-3970497-jdB4w51e4XO6-.R"}},"rhs":{"location":[1,6,1,6],"lexeme":"1","info":{"fullRange":[1,6,1,6],"adToks":[],"id":1,"parent":2,"role":"bin-r","index":1,"nest":0,"file":"/tmp/tmp-3970497-jdB4w51e4XO6-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,1,1,6],"adToks":[],"id":2,"parent":6,"nest":0,"file":"/tmp/tmp-3970497-jdB4w51e4XO6-.R","index":0,"role":"el-c"}},{"type":"RBinaryOp","location":[2,3,2,3],"lhs":{"type":"RSymbol","location":[2,1,2,1],"content":"x","lexeme":"x","info":{"fullRange":[2,1,2,1],"adToks":[],"id":3,"parent":5,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-3970497-jdB4w51e4XO6-.R"}},"rhs":{"location":[2,5,2,5],"lexeme":"1","info":{"fullRange":[2,5,2,5],"adToks":[],"id":4,"parent":5,"role":"bin-r","index":1,"nest":0,"file":"/tmp/tmp-3970497-jdB4w51e4XO6-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"operator":"+","lexeme":"+","info":{"fullRange":[2,1,2,5],"adToks":[],"id":5,"parent":6,"nest":0,"file":"/tmp/tmp-3970497-jdB4w51e4XO6-.R","index":1,"role":"el-c"}}],"info":{"adToks":[],"id":6,"nest":0,"file":"/tmp/tmp-3970497-jdB4w51e4XO6-.R","role":"root","index":0}},"filePath":"/tmp/tmp-3970497-jdB4w51e4XO6-.R"}],"info":{"id":7}},".meta":{}},"dataflow":{"unknownReferences":[],"in":[{"nodeId":2,"name":"<-","type":2},{"nodeId":5,"name":"+","type":2}],"out":[{"nodeId":0,"name":"x","type":4,"definedAt":2,"value":[1]}],"environment":{"level":0,"current":{"id":1478,"parent":"<BuiltInEnvironment>","memory":[["x",[{"nodeId":0,"name":"x","type":4,"definedAt":2,"value":[1]}]],["#sink:output",[{"nodeId":5,"name":"#sink:output","type":4,"definedAt":5,"cds":[]}]]],"globalEnv":true}},"graph":{"rootVertices":[1,0,2,3,4,5],"vertexInformation":[[1,{"tag":"value","id":1}],[0,{"tag":"vdef","id":0,"source":[1]}],[2,{"tag":"fcall","id":2,"name":"<-","onlyBuiltin":true,"args":[{"nodeId":0,"type":32},{"nodeId":1,"type":32}],"origin":["builtin:assign"]}],[3,{"tag":"use","id":3}],[4,{"tag":"value","id":4}],[5,{"tag":"fcall","id":5,"name":"+","onlyBuiltin":true,"args":[{"nodeId":3,"type":32},{"nodeId":4,"type":32}],"origin":["builtin:d"]}]],"edgeInformation":[[2,[[1,{"types":65}],[0,{"types":72}],["built-in:<-",{"types":5}],[3,{"types":4096}]]],[1,[[0,{"types":4096}]]],[0,[[2,{"types":4098}],[1,{"types":2}]]],[5,[[3,{"types":65}],[4,{"types":65}],["built-in:+",{"types":5}]]],[3,[[0,{"types":1}],[4,{"types":4096}]]],[4,[[5,{"types":4096}]]]],"_unknownSideEffects":[],"_ambientAccess":[[5,{"reads":["#options","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}]]},"entryPoint":2,"cfgEntry":1,"exitPoints":[{"type":0,"nodeId":5}],"hooks":[],".meta":{}}}}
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
{"type":"response-file-analysis","format":"json","id":"1","cfg":{"graph":{"roots":[0,1,2,6,5,7,8,12,11,13,14,15,16,17,18,19,23,25,27,29,30,31],"vtxInfos":[[0,[2,0]],[1,[2,1]],[2,[2,2]],[6,[2,6]],[5,[2,5]],[7,[1,7]],[8,[2,8]],[12,[2,12]],[11,[2,11]],[13,[1,13]],[14,[2,14]],[15,[1,15]],[16,[2,16]],[17,[2,17]],[18,[2,18]],[19,[2,19]],[23,[2,23]],[25,[1,25]],[27,[2,27]],[29,[1,29]],[30,[2,30]],[31,[1,31]]],"bbChildren":[],"edgeInfos":[[2,[[6,{"id":15,"when":true}],[12,{"id":15,"when":false}]]],[0,[[1,0]]],[1,[[2,0]]],[7,[[8,0]]],[6,[[5,0]]],[5,[[7,0]]],[8,[[15,0]]],[15,[[17,0]]],[13,[[14,0]]],[12,[[11,0]]],[11,[[13,0]]],[14,[[15,0]]],[19,[[16,0]]],[18,[[19,0]]],[17,[[18,0]]],[25,[[27,0]]],[23,[[25,0]]],[29,[[30,0]]],[27,[[29,0]]],[30,[[16,0]]],[16,[[31,{"id":31,"when":false}],[23,{"id":31,"when":true}]]]],"mayHaveBasicBlocks":false},"entryPoints":[0],"exitPoints":[31],"returns":[],"breaks":[],"nexts":[]},"results":{"parse":{"files":[{"parsed":"[1,1,1,42,38,0,\"expr\",false,\"if(unknown > 0) { x <- 2 } else { x <- 5 }\"],[1,1,1,2,1,38,\"IF\",true,\"if\"],[1,3,1,3,2,38,\"'('\",true,\"(\"],[1,4,1,14,9,38,\"expr\",false,\"unknown > 0\"],[1,4,1,10,3,5,\"SYMBOL\",true,\"unknown\"],[1,4,1,10,5,9,\"expr\",false,\"unknown\"],[1,12,1,12,4,9,\"GT\",true,\">\"],[1,14,1,14,6,7,\"NUM_CONST\",true,\"0\"],[1,14,1,14,7,9,\"expr\",false,\"0\"],[1,15,1,15,8,38,\"')'\",true,\")\"],[1,17,1,26,22,38,\"expr\",false,\"{ x <- 2 }\"],[1,17,1,17,12,22,\"'{'\",true,\"{\"],[1,19,1,24,19,22,\"expr\",false,\"x <- 2\"],[1,19,1,19,13,15,\"SYMBOL\",true,\"x\"],[1,19,1,19,15,19,\"expr\",false,\"x\"],[1,21,1,22,14,19,\"LEFT_ASSIGN\",true,\"<-\"],[1,24,1,24,16,17,\"NUM_CONST\",true,\"2\"],[1,24,1,24,17,19,\"expr\",false,\"2\"],[1,26,1,26,18,22,\"'}'\",true,\"}\"],[1,28,1,31,23,38,\"ELSE\",true,\"else\"],[1,33,1,42,35,38,\"expr\",false,\"{ x <- 5 }\"],[1,33,1,33,25,35,\"'{'\",true,\"{\"],[1,35,1,40,32,35,\"expr\",false,\"x <- 5\"],[1,35,1,35,26,28,\"SYMBOL\",true,\"x\"],[1,35,1,35,28,32,\"expr\",false,\"x\"],[1,37,1,38,27,32,\"LEFT_ASSIGN\",true,\"<-\"],[1,40,1,40,29,30,\"NUM_CONST\",true,\"5\"],[1,40,1,40,30,32,\"expr\",false,\"5\"],[1,42,1,42,31,35,\"'}'\",true,\"}\"],[2,1,2,36,84,0,\"expr\",false,\"for(i in 1:x) { print(x); print(i) }\"],[2,1,2,3,41,84,\"FOR\",true,\"for\"],[2,4,2,13,53,84,\"forcond\",false,\"(i in 1:x)\"],[2,4,2,4,42,53,\"'('\",true,\"(\"],[2,5,2,5,43,53,\"SYMBOL\",true,\"i\"],[2,7,2,8,44,53,\"IN\",true,\"in\"],[2,10,2,12,51,53,\"expr\",false,\"1:x\"],[2,10,2,10,45,46,\"NUM_CONST\",true,\"1\"],[2,10,2,10,46,51,\"expr\",false,\"1\"],[2,11,2,11,47,51,\"':'\",true,\":\"],[2,12,2,12,48,50,\"SYMBOL\",true,\"x\"],[2,12,2,12,50,51,\"expr\",false,\"x\"],[2,13,2,13,49,53,\"')'\",true,\")\"],[2,15,2,36,81,84,\"expr\",false,\"{ print(x); print(i) }\"],[2,15,2,15,54,81,\"'{'\",true,\"{\"],[2,17,2,24,64,81,\"expr\",false,\"print(x)\"],[2,17,2,21,55,57,\"SYMBOL_FUNCTION_CALL\",true,\"print\"],[2,17,2,21,57,64,\"expr\",false,\"print\"],[2,22,2,22,56,64,\"'('\",true,\"(\"],[2,23,2,23,58,60,\"SYMBOL\",true,\"x\"],[2,23,2,23,60,64,\"expr\",false,\"x\"],[2,24,2,24,59,64,\"')'\",true,\")\"],[2,25,2,25,65,81,\"';'\",true,\";\"],[2,27,2,34,77,81,\"expr\",false,\"print(i)\"],[2,27,2,31,68,70,\"SYMBOL_FUNCTION_CALL\",true,\"print\"],[2,27,2,31,70,77,\"expr\",false,\"print\"],[2,32,2,32,69,77,\"'('\",true,\"(\"],[2,33,2,33,71,73,\"SYMBOL\",true,\"i\"],[2,33,2,33,73,77,\"expr\",false,\"i\"],[2,34,2,34,72,77,\"')'\",true,\")\"],[2,36,2,36,78,81,\"'}'\",true,\"}\"]","filePath":"/tmp/tmp-3970497-P5CyRRMbUAvD-.R"}],".meta":{}},"normalize":{"ast":{"type":"RProject","files":[{"root":{"type":"RExpressionList","children":[{"type":"RIfThenElse","condition":{"type":"RBinaryOp","location":[1,12,1,12],"lhs":{"type":"RSymbol","location":[1,4,1,10],"content":"unknown","lexeme":"unknown","info":{"fullRange":[1,4,1,10],"adToks":[],"id":0,"parent":2,"role":"bin-l","index":0,"nest":1,"file":"/tmp/tmp-3970497-P5CyRRMbUAvD-.R"}},"rhs":{"location":[1,14,1,14],"lexeme":"0","info":{"fullRange":[1,14,1,14],"adToks":[],"id":1,"parent":2,"role":"bin-r","index":1,"nest":1,"file":"/tmp/tmp-3970497-P5CyRRMbUAvD-.R"},"type":"RNumber","content":{"num":0,"complexNumber":false,"markedAsInt":false}},"operator":">","lexeme":">","info":{"fullRange":[1,4,1,14],"adToks":[],"id":2,"parent":15,"nest":1,"file":"/tmp/tmp-3970497-P5CyRRMbUAvD-.R","role":"if-c"}},"then":{"type":"RExpressionList","children":[{"type":"RBinaryOp","location":[1,21,1,22],"lhs":{"type":"RSymbol","location":[1,19,1,19],"content":"x","lexeme":"x","info":{"fullRange":[1,19,1,19],"adToks":[],"id":5,"parent":7,"role":"bin-l","index":0,"nest":1,"file":"/tmp/tmp-3970497-P5CyRRMbUAvD-.R"}},"rhs":{"location":[1,24,1,24],"lexeme":"2","info":{"fullRange":[1,24,1,24],"adToks":[],"id":6,"parent":7,"role":"bin-r","index":1,"nest":1,"file":"/tmp/tmp-3970497-P5CyRRMbUAvD-.R"},"type":"RNumber","content":{"num":2,"complexNumber":false,"markedAsInt":false}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,19,1,24],"adToks":[],"id":7,"parent":8,"nest":1,"file":"/tmp/tmp-3970497-P5CyRRMbUAvD-.R","index":0,"role":"el-c"}}],"grouping":[{"type":"RSymbol","location":[1,17,1,17],"content":"{","lexeme":"{","info":{"fullRange":[1,17,1,26],"adToks":[],"id":3,"parent":8,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-3970497-P5CyRRMbUAvD-.R"}},{"type":"RSymbol","location":[1,26,1,26],"content":"}","lexeme":"}","info":{"fullRange":[1,17,1,26],"adToks":[],"id":4,"parent":8,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-3970497-P5CyRRMbUAvD-.R"}}],"info":{"adToks":[],"id":8,"parent":15,"nest":1,"file":"/tmp/tmp-3970497-P5CyRRMbUAvD-.R","index":1,"role":"if-then"}},"location":[1,1,1,2],"lexeme":"if","info":{"fullRange":[1,1,1,42],"adToks":[],"id":15,"parent":32,"nest":1,"file":"/tmp/tmp-3970497-P5CyRRMbUAvD-.R","index":0,"role":"el-c"},"otherwise":{"type":"RExpressionList","children":[{"type":"RBinaryOp","location":[1,37,1,38],"lhs":{"type":"RSymbol","location":[1,35,1,35],"content":"x","lexeme":"x","info":{"fullRange":[1,35,1,35],"adToks":[],"id":11,"parent":13,"role":"bin-l","index":0,"nest":1,"file":"/tmp/tmp-3970497-P5CyRRMbUAvD-.R"}},"rhs":{"location":[1,40,1,40],"lexeme":"5","info":{"fullRange":[1,40,1,40],"adToks":[],"id":12,"parent":13,"role":"bin-r","index":1,"nest":1,"file":"/tmp/tmp-3970497-P5CyRRMbUAvD-.R"},"type":"RNumber","content":{"num":5,"complexNumber":false,"markedAsInt":false}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,35,1,40],"adToks":[],"id":13,"parent":14,"nest":1,"file":"/tmp/tmp-3970497-P5CyRRMbUAvD-.R","index":0,"role":"el-c"}}],"grouping":[{"type":"RSymbol","location":[1,33,1,33],"content":"{","lexeme":"{","info":{"fullRange":[1,33,1,42],"adToks":[],"id":9,"parent":14,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-3970497-P5CyRRMbUAvD-.R"}},{"type":"RSymbol","location":[1,42,1,42],"content":"}","lexeme":"}","info":{"fullRange":[1,33,1,42],"adToks":[],"id":10,"parent":14,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-3970497-P5CyRRMbUAvD-.R"}}],"info":{"adToks":[],"id":14,"parent":15,"nest":1,"file":"/tmp/tmp-3970497-P5CyRRMbUAvD-.R","index":2,"role":"if-other"}}},{"type":"RForLoop","variable":{"type":"RSymbol","location":[2,5,2,5],"content":"i","lexeme":"i","info":{"adToks":[],"id":16,"parent":31,"role":"for-var","index":0,"nest":1,"file":"/tmp/tmp-3970497-P5CyRRMbUAvD-.R"}},"vector":{"type":"RBinaryOp","location":[2,11,2,11],"lhs":{"location":[2,10,2,10],"lexeme":"1","info":{"fullRange":[2,10,2,10],"adToks":[],"id":17,"parent":19,"role":"bin-l","index":0,"nest":1,"file":"/tmp/tmp-3970497-P5CyRRMbUAvD-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"rhs":{"type":"RSymbol","location":[2,12,2,12],"content":"x","lexeme":"x","info":{"fullRange":[2,12,2,12],"adToks":[],"id":18,"parent":19,"role":"bin-r","index":1,"nest":1,"file":"/tmp/tmp-3970497-P5CyRRMbUAvD-.R"}},"operator":":","lexeme":":","info":{"fullRange":[2,10,2,12],"adToks":[],"id":19,"parent":31,"nest":1,"file":"/tmp/tmp-3970497-P5CyRRMbUAvD-.R","index":1,"role":"for-vec"}},"body":{"type":"RExpressionList","children":[{"type":"RFunctionCall","named":true,"location":[2,17,2,21],"lexeme":"print","functionName":{"type":"RSymbol","location":[2,17,2,21],"content":"print","lexeme":"print","info":{"fullRange":[2,17,2,24],"adToks":[],"id":22,"parent":25,"role":"call-name","index":0,"nest":1,"file":"/tmp/tmp-3970497-P5CyRRMbUAvD-.R"}},"arguments":[{"type":"RArgument","location":[2,23,2,23],"lexeme":"x","value":{"type":"RSymbol","location":[2,23,2,23],"content":"x","lexeme":"x","info":{"fullRange":[2,23,2,23],"adToks":[],"id":23,"parent":24,"role":"arg-v","index":0,"nest":1,"file":"/tmp/tmp-3970497-P5CyRRMbUAvD-.R"}},"info":{"fullRange":[2,23,2,23],"adToks":[],"id":24,"parent":25,"nest":1,"file":"/tmp/tmp-3970497-P5CyRRMbUAvD-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[2,17,2,24],"adToks":[],"id":25,"parent":30,"nest":1,"file":"/tmp/tmp-3970497-P5CyRRMbUAvD-.R","index":0,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[2,27,2,31],"lexeme":"print","functionName":{"type":"RSymbol","location":[2,27,2,31],"content":"print","lexeme":"print","info":{"fullRange":[2,27,2,34],"adToks":[],"id":26,"parent":29,"role":"call-name","index":0,"nest":1,"file":"/tmp/tmp-3970497-P5CyRRMbUAvD-.R"}},"arguments":[{"type":"RArgument","location":[2,33,2,33],"lexeme":"i","value":{"type":"RSymbol","location":[2,33,2,33],"content":"i","lexeme":"i","info":{"fullRange":[2,33,2,33],"adToks":[],"id":27,"parent":28,"role":"arg-v","index":0,"nest":1,"file":"/tmp/tmp-3970497-P5CyRRMbUAvD-.R"}},"info":{"fullRange":[2,33,2,33],"adToks":[],"id":28,"parent":29,"nest":1,"file":"/tmp/tmp-3970497-P5CyRRMbUAvD-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[2,27,2,34],"adToks":[],"id":29,"parent":30,"nest":1,"file":"/tmp/tmp-3970497-P5CyRRMbUAvD-.R","index":1,"role":"el-c"}}],"grouping":[{"type":"RSymbol","location":[2,15,2,15],"content":"{","lexeme":"{","info":{"fullRange":[2,15,2,36],"adToks":[],"id":20,"parent":30,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-3970497-P5CyRRMbUAvD-.R"}},{"type":"RSymbol","location":[2,36,2,36],"content":"}","lexeme":"}","info":{"fullRange":[2,15,2,36],"adToks":[],"id":21,"parent":30,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-3970497-P5CyRRMbUAvD-.R"}}],"info":{"adToks":[],"id":30,"parent":31,"nest":1,"file":"/tmp/tmp-3970497-P5CyRRMbUAvD-.R","index":2,"role":"for-b"}},"lexeme":"for","info":{"fullRange":[2,1,2,36],"adToks":[],"id":31,"parent":32,"nest":1,"file":"/tmp/tmp-3970497-P5CyRRMbUAvD-.R","index":1,"role":"el-c"},"location":[2,1,2,3]}],"info":{"adToks":[],"id":32,"nest":0,"file":"/tmp/tmp-3970497-P5CyRRMbUAvD-.R","role":"root","index":0}},"filePath":"/tmp/tmp-3970497-P5CyRRMbUAvD-.R"}],"info":{"id":33}},".meta":{}},"dataflow":{"unknownReferences":[],"in":[{"nodeId":15,"name":"if","type":2},{"nodeId":0,"name":"unknown","type":1024},{"nodeId":2,"name":">","type":2},{"nodeId":7,"name":"<-","cds":[{"id":15,"when":true}],"type":2},{"nodeId":8,"name":"{","cds":[{"id":15,"when":true}],"type":2},{"nodeId":13,"name":"<-","cds":[{"id":15,"when":false}],"type":2},{"nodeId":14,"name":"{","cds":[{"id":15,"when":false}],"type":2},{"nodeId":31,"name":"for","type":2},{"nodeId":19,"name":":","type":2},{"nodeId":25,"name":"print","type":2},{"nodeId":29,"name":"print","type":2}],"out":[{"nodeId":5,"name":"x","type":4,"definedAt":7,"cds":[{"id":15,"when":true}],"value":[6]},{"nodeId":11,"name":"x","type":4,"definedAt":13,"cds":[{"id":15,"when":false}],"value":[12]},{"nodeId":16,"name":"i","type":1}],"environment":{"level":0,"current":{"id":1508,"parent":"<BuiltInEnvironment>","memory":[["x",[{"nodeId":5,"name":"x","type":4,"definedAt":7,"cds":[{"id":15,"when":true}],"value":[6]},{"nodeId":11,"name":"x","type":4,"definedAt":13,"cds":[{"id":15,"when":false}],"value":[12]}]],["#sink:output",[{"nodeId":15,"name":"#sink:output","type":4,"definedAt":15,"cds":[]},{"nodeId":25,"name":"#sink:output","type":4,"definedAt":25,"cds":[]},{"nodeId":29,"name":"#sink:output","type":4,"definedAt":29,"cds":[]}]],["i",[{"nodeId":16,"name":"i","type":1,"definedAt":31,"value":[19],"iterated":true}]]],"globalEnv":true}},"graph":{"rootVertices":[0,1,2,6,5,7,8,12,11,13,14,15,16,17,18,19,23,25,27,29,30,31],"vertexInformation":[[0,{"tag":"use","id":0}],[1,{"tag":"value","id":1}],[2,{"tag":"fcall","id":2,"name":">","onlyBuiltin":true,"args":[{"nodeId":0,"type":32},{"nodeId":1,"type":32}],"origin":["builtin:d"]}],[6,{"tag":"value","id":6}],[5,{"tag":"vdef","id":5,"cds":[{"id":15,"when":true}],"source":[6]}],[7,{"tag":"fcall","id":7,"name":"<-","onlyBuiltin":true,"cds":[{"id":15,"when":true}],"args":[{"nodeId":5,"type":32},{"nodeId":6,"type":32}],"origin":["builtin:assign"]}],[8,{"tag":"fcall","id":8,"name":"{","onlyBuiltin":true,"cds":[{"id":15,"when":true}],"args":[{"nodeId":7,"type":32}],"origin":["builtin:el"]}],[12,{"tag":"value","id":12}],[11,{"tag":"vdef","id":11,"cds":[{"id":15,"when":false}],"source":[12]}],[13,{"tag":"fcall","id":13,"name":"<-","onlyBuiltin":true,"cds":[{"id":15,"when":false}],"args":[{"nodeId":11,"type":32},{"nodeId":12,"type":32}],"origin":["builtin:assign"]}],[14,{"tag":"fcall","id":14,"name":"{","onlyBuiltin":true,"cds":[{"id":15,"when":false}],"args":[{"nodeId":13,"type":32}],"origin":["builtin:el"]}],[15,{"tag":"fcall","id":15,"name":"if","onlyBuiltin":true,"args":[{"nodeId":2,"type":32},{"nodeId":8,"type":32},{"nodeId":14,"type":32}],"origin":["builtin:ite"]}],[16,{"tag":"vdef","id":16,"source":[19]}],[17,{"tag":"value","id":17}],[18,{"tag":"use","id":18}],[19,{"tag":"fcall","id":19,"name":":","onlyBuiltin":true,"args":[{"nodeId":17,"type":32},{"nodeId":18,"type":32}],"origin":["builtin:d"]}],[23,{"tag":"use","id":23,"cds":[{"id":31,"when":true}]}],[25,{"tag":"fcall","id":25,"name":"print","onlyBuiltin":true,"cds":[{"id":31,"when":true}],"args":[{"nodeId":23,"type":32}],"origin":["builtin:d"]}],[27,{"tag":"use","id":27,"cds":[{"id":31,"when":true}]}],[29,{"tag":"fcall","id":29,"name":"print","onlyBuiltin":true,"cds":[{"id":31,"when":true}],"args":[{"nodeId":27,"type":32}],"origin":["builtin:d"]}],[30,{"tag":"fcall","id":30,"name":"{","onlyBuiltin":true,"cds":[{"id":31,"when":true}],"args":[{"nodeId":25,"type":32},{"nodeId":29,"type":32}],"origin":["builtin:el"]}],[31,{"tag":"fcall","id":31,"name":"for","onlyBuiltin":true,"args":[{"nodeId":16,"type":32},{"nodeId":19,"type":32},{"nodeId":30,"type":32}],"origin":["builtin:fl"]}]],"edgeInformation":[[2,[[0,{"types":65}],[1,{"types":65}],[6,{"types":8192,"cd":{"id":15,"when":true}}],[12,{"types":8192,"cd":{"id":15,"when":false}}],["built-in:>",{"types":5}]]],[0,[[1,{"types":4096}]]],[1,[[2,{"types":4096}]]],[7,[[6,{"types":65}],[5,{"types":72}],["built-in:<-",{"types":5}],[8,{"types":4096}]]],[6,[[5,{"types":4096}]]],[5,[[7,{"types":4098}],[6,{"types":2}]]],[8,[[7,{"types":72}],["built-in:{",{"types":5}],[15,{"types":4096}]]],[15,[[8,{"types":72}],[14,{"types":72}],[2,{"types":65}],["built-in:if",{"types":5}],[17,{"types":4096}]]],[13,[[12,{"types":65}],[11,{"types":72}],["built-in:<-",{"types":5}],[14,{"types":4096}]]],[12,[[11,{"types":4096}]]],[11,[[13,{"types":4098}],[12,{"types":2}]]],[14,[[13,{"types":72}],["built-in:{",{"types":5}],[15,{"types":4096}]]],[19,[[17,{"types":65}],[18,{"types":65}],[16,{"types":4096}],["built-in::",{"types":5}]]],[18,[[5,{"types":1}],[11,{"types":1}],[19,{"types":4096}]]],[17,[[18,{"types":4096}]]],[25,[[23,{"types":73}],["built-in:print",{"types":5}],[27,{"types":4096}]]],[23,[[5,{"types":1}],[11,{"types":1}],[25,{"types":4096}]]],[29,[[27,{"types":73}],["built-in:print",{"types":5}],[30,{"types":4096}]]],[27,[[16,{"types":1}],[29,{"types":4096}]]],[30,[[25,{"types":64}],[29,{"types":72}],["built-in:{",{"types":5}],[16,{"types":4096}]]],[16,[[19,{"types":2}],[31,{"types":8194,"cd":{"id":31,"when":false}}],[23,{"types":8192,"cd":{"id":31,"when":true}}]]],[31,[[16,{"types":64}],[19,{"types":65}],[30,{"types":320}],["built-in:for",{"types":5}]]]],"_unknownSideEffects":[],"_ambientAccess":[[15,{"reads":["#options","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}],[25,{"reads":["#option:digits","#option:width","#option:max.print","#option:digits.secs","#option:useFancyQuotes","#option:scipen","#option:OutDec","#option:*","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}],[29,{"reads":["#options","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}]]},"entryPoint":15,"cfgEntry":0,"exitPoints":[{"type":0,"nodeId":31}],"hooks":[],".meta":{}}}}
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
{"type":"response-file-analysis","format":"compact","id":"1","cfg":"ᯡ࡙䂼ࢀܠ墠⹰ₛ⨢灓䤦栱䀭&℡ᤨ೨‶™堥樲Wؠ㰤䠧〬檧ᅎŢ尵礻ᬅᜲ╌⋈夥峴獊嗳䧊彬⢳ʰfጡ䊐Ōlဢ䲙獑җ㘱瞠傱▊祵ᄨ咸䕍ᖳ䮦嗵㢔ᤉ㛎άᜀג䀢㰠ተ噧0䨫րٔᓺ僪ö⅞ᐭ䬱怫熆㢀⃒*呋བ༲⻱拐挗笧䉬ᙇؠᗢϧ玑ᥙℋ⹌ṧܴ眱䋴  ","results":"ᯡࠣ䄬Ԁ朥ᢠ⹰ڀ■㚑䤦檲ⲐŒ≎ĸó⻀ᬵǸ吠拀ຨ㠠禥Ꮚᐰᨀ㢦瀠‣怫₱⧠ᝪ劭᫺⨡䲂ƴŔƄ¤ȄȠ峀˙憮牲凃㮓✾㸢䉧溔㤦⫋㗈L⨠ጳ౬怪ဣࠠ吡稠䄽ຠበเβ嫹籡㉮唦㴵᱀૦ᗨˈ඲â፼仂⃎晀吮㥳䰚呕睎⽟аⱊᔁ甥⏈兕ਦᬧ䲛敔Ⲱͳ敫玱畖Դ㎿Ⲏ㔊瀍吮❔ٕ垤柺㹃㻲䒦椾†犍倅㦩嬻䛈声←厯⩔ⵖ䏁᭸崹䰸㥍憅䱩玭፿ᯄ偬ₔଠH₶\"晠ȉᘠ᛬φᥒ⚠Ԅへ傧ፀÔ1ଭ䵅䃉3怠珲䘠ᷦ‡栠┰+癰䄒絎Ӑ⁨⠲捣榈.性᥁ᨵ╵₡䚠Ừ߇҈+悦⁠ࠬঃ橠䬸嘧㩠䖉ᔣ娠⭘,㈔浄瘯ԡ䎖促瀖΄⋖ጻぐᨮ湕䲈㟈䪮⦸ㄪΣඩ忀ᨮᕦ৚̴䲀ᅃϕ⌴纆屣ʊ⡽⣢⥘᪞峬璂絀ɓ婐໷㏸ᜐᜭ໊䘫䭕㪿࡛Ḽ׋ᇘ≩劣宝ᐭ䆠愵࠹弍⡼畤౤┍U䲛䏊桲ᄦ懠㐣岰ᑢãᘦ₇ৃ့ෂ㖨༤䄠燍䅳‿ඉ̈́旐歁擙ཀᒥ࣎ᓅⳀ喵ᗃ㓀⤋畛㞀㑷㾁⨈㄀㲯∢H⨌㗯☍㶏㸊㔿ି桿ᰉ緟』緈ဵⶭ⪆ɀ傍έಥ戲㴰Ⲻ䉫7൐ႌ撐䭎教㝈愙⃌ᕥⓍᔅዊ咍㪀涒ණᴀڳ㕗ʲɝ㇁犰ⲹ崹ᘭ懼枱匰⯯だᏅ_प䢀♠劰Ⱶ≠᷈ೀՀ瓨ⲯ巘∄ಪ簻扏߅㲏Ḁ絷㪦ኍⰎ糟ḭ፠䷈∜䌫㓰爸㍀朲㉬帱㌨䶲␌礴牊嚰ᯠ約ഀأჃ⫍㘕ԉ挻㎅Ż㮃㘈猇涐៨㥔ㄋ⏧ڃ嫇ⴏᴷ̻洐ǯᡗᜏ猗ᇾ抣ਁ⬘異ጊ為箎㬌橄孿汚戭億羳⤶僲Ŵ氹劰䆷气䘴㋐捊ᯬ䄵㊨涺∼䔱寈痺Ʈ挺㩁⋦扪䜵折恚䆡傸紹僮፺咿П㡠䟲戤䞴吳Ϝ䠠䍑溿櫑昼ᯐ慟䍌疼⌌夸獈䮽宣⑳᳜榉童栨ఉび猍ᡳ悭䧓ୖව䪲焢䫲檉䯍㙻䰒瑲ǖㅺ⫨႐ۊ杛⯙塐夙摐៺僔䂱睶រ庾䌦熺垐兑坩哳坉峿ៈ勶⁶嫱実╻瑺撸侅耎伵湒䙦溞噆回⚆狆⹱犋අ燏ᨠ噿෩ᕏ䝬堦ᮩ曖⟆滚咋䝔溰⌥䭕㛋哳⇂㗭ີ䮨Ձp➃ᖝඬ㑟㷃ᖭ⋇pួⳃʃي涏㔰景糠燀䁶㝊㫫㨱৕㚮榟怑ᇀۓᢕė✡畧㑖હ砲π↉恿椲⮲‱㑢琪䌎棄㚠ý䈮慷ᅡ唭卶㤫⁐晔⵮㙀֡摅㐶䩐水ϩ⪅_昪⪡ࢀ⪼Ƀ㳑䚐汆ɸ᩵䒃❁␬䒑◉璡棥༢瀨 ᾤ悀縩椨䂴᭤ⅆ䲵㮺⎄♠䵂Ȉ䷕煔ɞ倪盉ԡ⚦r䃡㴻妰ィ䄰Ϭ␋䃺ᧃⰨሂ䨥㢄≈㫃瀼匼斩倲䉍⚦懀ᢡ䝈Ȉ䟂噫؁捥䦨ᙙℨ⤈૱㋜⟟డ䀧◨′剒ᆠڸ椰ᢣ哎僺ห恽੄᧥琨່㿮ğ䨩᪅䃸歫棕₩㄀ㇻ⊐♄ì⒦剅䞬擬․ฒ琬爀ظ怱ገᓆ撰█圦煪䃀ᘥ⠱ᜠᄢㅢᬆ溚凄䙪ᓀ焔ἴ⦐෥綩ᤀ\"ᲄ⫑ઝ犈翭䭑报祩㙾⚡止Ϋಣଡ଼劖⧀⌁ڒ䄽׈娴怼ᗑ⨴公ˢ䂵⼿㋴᪱À槥皭━⨠ᅤ䍠ᩭル°䬧㐲ૄⶢₒ䯫綱ጰㆄ䁫͌ဂ儰ᕹ䃉䉟吣䆍㍂朵⋠凜≧㑈٠⋊汀⦩㠣擺╇乬且敳֊倳᫛⬭઺䁞ᜡᤠ~Ꮘ櫍「瘽Ⳇ䵝檫䮝ί湻唔嘣ᨿ⫔娲盙䍪䆾䫶䃓佃偠ം怶Ⰱࠦᑘઃ⋂䡅ⲑ╵\"泍˚癔ࡱ䈖䅃曕⯩⛳ⶇऊ巎ኵⵅ滮喚埸ۈ䦭⌢䵧其楌嫀濍孵⋀;ۄǛ㟖榷坯✲䡷⦒⫁⃃删໊太冗㋛垈䢎笊☕ऍ䨽堻㗇㭝㑔྘㙲咍包䱔ᠡფ෪ᗂ₽ᱶ⥇ᙲᰠ䡝櫄繲䄜卙ᆦᦥ㭔㾄嘴ᴬ盨⦵ၿᖾ䩺䫗ਧ⏫憂ᐶ厉䌔⳥פ䕈㽉磐䰐撵䥻㑦籵庸桌ᤨ旬嫪梁╙㮶禞氒忒犹ㄵᠦᗙ峂傓܀湵䅲๢羋ᇋ⾕篻喸〻ᝒ㩭⣇䔀疾䷍檨ཽ⃢畣寛㏀窷㿴侜䷶溼廠䛝䣽▗嬺㭁梽ᥔ羔ȅڋƾ᧭濷䴢㡻炄⛫⋸匹吱䪾滕᲍煚涘㭆䚋嬴灎䤐ⷶ璼㛙ᦫỴ⦟嵩珋㬝㤘㔍宕✉榫濽座瑧劷⪃橒糭唭畹傁櫧溝प縏噸忇穒怭è༯㜽熯 㬫⭖棨桒ަ曰搽㣠㑕䷌⅜⵿ᩆᡙ⛰榴ヮᚱ丽㛂⼫糜⎸㻗撎嚀ᩕ䡌㗱咅⛖⧼晓斛♉沐⭘痬ۤ淠㓊ʿ᥍㽕䏵廋ᖉ៻⋘❴畉偹嚰帽留䎺㴊寄枪柴೧厮兾嗺ऻ䩟⮷㍧㚑ᨼ畗ᴆ㟾宸䇯᲻潜᎟㸜Ə嫁格懨Ჱ玌ሟ੅ಔ㗑㣯熚༲懖垗᱉婻兝᱋㒒嶙㣩໋ᝑ找ཱྀ䶣䋛ᨌ㣃⩾㮗壶俅穳ท峧⼞庾痛☣棧氀㟧ࠪ⯵ၖ惯滳䫿縕嫴䷟嬤㯖壍亁⢭Ⴏ帣常毊ῧٱ尔㼃ಃ䫙㈎{ప平㷌棇殟䵔糖૕㟖綼ዴ䴫呸垙ᢧ㣓伢瞾⏆⸪玫㔅⺹䥺Ⱄ㺫嬒䝷厯ᬂ眉₿捽䵆䪊㨔歇绞玿㸖䗁ܵ㈴⭩㱺妝׵漫亚޼⃖㴌⼙瓟ᨀ屷䆞⿂縇᧶㐒畏⯁ຯ昽氊ᶵ狝濵㿏୛䝺烶࿗⹺罽嬇畲❹ᯭ⨋ஞ篣畮⿐凞ᗦ校ᾀ5ڌ玁㥥婛䍝ࢂ睈㧛䄴ἃ孛₂侌Ȃ浣尛夌䴄ན増判戌䂻塑嶴ྊ掇塇䡵䨁筐ة丣搅传㫁厝昃ፑ梾尽簊悩᤮喽焏䭙㢠۝栂潲夅䮢⬌潌㯿川嚅潪儳俜槂獚Р⢌很惑笙庽ᗏ䂡ԫ䬢ᴆ洽窖喝叇惼积䦜ᘺᝋݵ䴜㦍ᝁ۫䎔栌䝌㧃婣䰁ᵏً幢∋݆娋䎵瀄㝎够䳽㶏罪㦈㨭省䅅子ㄣ紊⃴ߓ䯽ᆍ使㤀┐☸ᵖ笤㢣㒎དྷ٧䊢㈅₷婇䃈ᨿࢻ㦙尨䰷僑ᨸ㠽程炸ٸ㈽紎惻ט⫝∴䞓殘⬝จ⽻禦壂礉潕ሳ廭⨺❘䛇姂⤶椒桓坃Ȅㄍ礌◕ఎサ硘⿂ᰉ፡䞔┃䘁瑇ܴ᭍䯂㾁Ҙ㼃匿匩䕼㣬挸ࣹ䙟䵭℺羐䘻吝䜉㵳㮻听ശ夁嬠㽍‰䢻⃲ਢ㽇禄䛔⺽派䤔᪄㬭栻䌼☂彂Ҷ悢ٹ倃猶⣲۽䩝ᐴ筺䛰㲽琰䔔竄㤭紱㣸㦓宣⦅コ墒っ盌磍᪬㡕ଃ焃棨㱢爻磂ӹ寜⨸獕د䫽΄椊㣔㝢ᢵ墣ߒ⾂焀㣳Ԅ≲縳擓䓯䂃᲼ណ✔㱽ࠊ礃穷䑢ெ磩޵嫲劳礀秬㩬º殀➞吳篎Ӹ䕢㕳㜏℧䡛即伆擲碄ⓣ夼ⓢᤲッ擃ᓥҰ㴭咵⢶᧲⚢䨈擭׊㭢ⲹ墣⓸㋳䜷录箶㚝ᚸ璷䖨⁂欎ᒪ墚⵼䄽瓙❈⦃લ声撯䝣㾃೩箌㫢疰ᓞѥ䮲匳㔕箺㾳䘵ⳳ⛺Ⓧ丸碦斵Ѳ喆ᒯ䜺⟃涷㾔敟庱㺶羟▟䰳儱ӫ㣇䱒傋ӑ宎Ƣ†]㉆紡㙱丼暙剎᧸䡬幆くǄ㐗Ť䃜焴卄泄棺盹俛㕥獃䜕ౌ捥口⥟䡠沄ᝏ⥓䥔崆歂榳䵟ࣤ嵁幷တ矤㭘私玭྆篯夣畸縇啃ㅺ倓ໆ⃓创઼凤⣅㨓䷸眷畟㧇啘欅松椳ඐ惇屋㦄ⶌ篇ᭈ祾佄俄忯椿咨砚æᆟ瀼堥淲ᦈ京瀇ペ嬑䢢湄せ湶ⱄ巓䃐䗄䢟శ㍓㜐⪃∵揺䇨⬃૆ݔ娌⼼儵㩔◵丄䝤姩㧒⸸厅⣞庪ⶼ戄晕◎⯂䊊筄乬⡒獄ド溆ⴼ朴烘▁ぃ㔅汚燜ఄ渵ⵉᕗ࡟ᬅⓅ慯ல擛ዝ煲ପ夶㭍╚皋⚷嫤ॱෲ万ᣄ㺯䬠㱇େ氠Ձ䵧牝ؙፌ慤糶撡K妉ᔳኁお♱⍲冹䩪暙Ȱ容潏剡㊧暥疯≨狶寉ወ啯ʋᰵ䗩煩ଂ婉᛫湨嶴劵䈬ᶂ戸喵甭↔ቫ឵砭ⵧே摅⣉煢糬ῥɍ㵭⪾偅ی䦓刽ᑑ❮湥籚圉䥫綋㰮劙㏪ɶ䪦叅怔䉸᩸吡࣭䂉䫐妩翯㯀ઌ咉ϐ㥾櫳᙭婋䅩歜嚕㹷晪૎席刑⵫ϊ夕早⍼封剅࿏捤䏨嗵夬穠ᯈ惑祬斟㵡奍ڎ䮞⭹巉墉ቺ᭖墉㱈ẝ⭱夕૏֚ⱅ滙惁㖐揑廵坮御物卶ƉѦ䯯ᕭîඍᮏᓩ槈䵴氓∠ᧉ剜櫞⭖ᑮ㍬嬟፞䭈᪖檍寕哭ᷔମ呍䪭ᶌ㳥尅㇈む⬎唅ᫎᲓ橂儕斌㛊娴吕╏䖟檫寍瓉矑ᴭ峉㯨ք᭹ᡵ䮏灳嬓埥兌㝹匁嗞ᅉண嬎ḍ曌湻⨣凍忊瞉᪕怑ᄌ厀毣卭㵋厑實哭濫ᮔᯧᶽ㸭条吓厍総潥ቫ垖ᆏវ㵋厵槊๭箅夵䘋宅⩾响ြ筨䍞叙濌畻㋗叵㓊͠窵ᕽ峋ㆍ㭀⑵؈炉⭠卝㛨㭤ܐ㭵ᰑ⎊稾ልฌ碎箝契爹箚峿廅绍ޑ筏ᐹ毩ڝ᯦同ီ㹢⍊☸檵咴Ȋ⫬⬶㓍䗺➴≦璧吰⿲砥ᗐ敦⧤⤸䳍䒣䍒ᔡT汴ה寄ⳉ䖿亂刳ೕ䖌₃㗷䚳䖝༲䎶Ց摸઒笿癖䑷攒᮳峁嗜㌒᭣㲴Ìᨒյ➇獱፽ˏ嶛ᩰ᧭籩浪㉿忭ᘺ巙≜崾冉羋汅怅欍ཹ㌽勽璌⮐ݨ㍣削歼ک徥☺℀ᰕ尭䈏℟竂㺍ᢌॵ嫇唝䈿㪑۪㦑娈捤䏽家岉㲗嫗墵媼⃭ண団␈義竏ቕḸ征䫏峕䀼来䩖厽⁍女窲㝽㦽ᑧ窉ᘅଉ擿䮧徳䰾䓽㰅娑憹ᄀ曻啳ӈ睲⮆㐽助ℒ插寣㮽嵣某ㅝ૬亂᪭ᑣ⫈ഝ㈵幅宫㭳⩗ṓ祈紅縀㓾㪽᳿⫢ႎㄌ焟痘㿅⁸⒌㬤䀝紸⶜浂び⃍㮾昿傓溋ᖑ東媓㒺劐孒㸝὎峫⟰従皺ᔄػ匓㡾ᅰ匱滽Ȿ፽޸㏽婏紃ભ垳హ˨囇槳䨎ᓮ殚㥉纾㞄٪㢫䲌斪ៈ㚫丈⬔栌ᐓᘻ挀ሩ㇣䃮ጊ杩㻓牼泻➏士ຉ它竇ừ櫌猌௲㏫婯ᶘ媎㴽ⅼ櫿坅㨵᡿ò㟾嵋欓⮘挅㣣ݺ⫥ት㈭∋䛭橹宝浼㳾埇咭䶋ᬈ埪カᘎ⋺筱㌵㲍䫭⠝僋窿ᎁ穽㓓≼纩៯廋ᤏ烼ፉ㼽䠩➔ʶ尋›扠㠖㗭⓮㽩枞㗫揍᝷窊ጻ䅽ᛦ㯬嗳抿ଉ➭・㛼㙶㞗Ꮋ签相㜕彥吿癹᝺㽫ⰸ圝㜦㔫倻侘ᙇᴵ↸儓㛈㙓䯿⋳܍㙅㳹㦖嶿惓绾楪权忛ᡩ笛睡䀋㢼۫᝷㈻䌨㻱毼夻䮾擽⎃㑹磻ᛢ盘力枻Ἅ๭㶋䳸盿婮ጧԭ瞁㞺㠝⩜Ἐ窕ㄫ䁙缓婅㺛䆹✃䉠瞢国夋⮈㘕侽弛ဏ㰓❸ൠ盽㑛ཹ།柩㹛⟬๨±፛㔎彴᪈疽♿র㚙偪尯⼊⟣㷫淽猎瞟嬛㹞泱瞕㙋撋國栁㸧᥸持᫸祥䕞瞌໘磳柼˷囿㱋狻຀⽁㙵ͽ哱圸熛⁛圅ڄ疋惘⨌ڴ移桝⨃堀羫ࢮ厒໯唽䩘㺚າ禇嶺⼓ᙷ㢳庈ន䭘硍ࣽ㧴㛎㹧员䍫⺖㲛㽝囶⾪啻⋜唄ໞ㮻૟替枂瀫㕻樂⸳㋡俽☐俲獻䥟侄溒粗ै嫫㜪睇⾎引⛸瘑䣛澊濴绣䵘䞝⽦玮ĺᨛ獬焳甎移ᫌ绷᭝懷「礅๸漓仗㨝㝚Ⅰ垘炛ₙ䔌滆糝塿ৰ⺎紣㯝ᘘ⿚塧湛ℒὸ受翓淺㙤則司ؕᾲ柳帯旮ᰆ祓孺ⷽ皾砽䫝ṿ㚊糓⸹槣⿎嚧ᡒ泥乆癪簋Ї⼓徧嵬ሙ暓៫்擶滜祏὚২画㖯泛㳦㘶畓亙⨗ἵ㴷敿⸊垫㣷犞刅Ṳ烯稔Ḕ៑㍗尸䨛徹絇嚝揤树禫㋜㷩⻂矷禾嗥狔簹佽།尬祕䧸ঢ㮳嘳姻匘濕繱⓭姻៚粳䌌尛稦缯⇛ᇣሲ秏㈋␇彋 ྜྷḁ怄粏ພ⧤⽣紗⌛ⷳ癖箏军෥—‛჈⎋徟㙇Ι搆Ṿ勯楊䃠㽸烣⺘矯Ṿ畷杸ఀ皃篇ዻ௲␇㕏毑栘 羿䝝⸆瞨硗剟狨滩灟ޚ柨罘ᵗ綟⏮⿾㣗教ߡ᭷痿滨敩卲㵜照䭾Ś⮄掯♧㮛檻㙝Ꮇᷩ୛Ⓨ猣忾ࡘ不羱Ẋ㯏懇ሼ䌑⇾羏屇㉓党唚㴮ূ樹稯氯᭽墖⻡፳絁理僞焙亂⾥晹᫿慿Ო‮埢òഉ炏埮မฃǏ绻檗⺏ྌ圑矦潏尠㌠⋺䅘Ċᾡ۰غ期⶝瀪㏦㽿㴇烉嶾玙ℎ澸䅲ѧ懟ᒜᾕൠ䃃ᔡ灰㛒ᦚ㷢㾱暇筣攇᮴ህ៦罕㱈砏哺㬥㾇⿋绐ٯ敋㎝∯⭪ܿ緵啐㯞䀥按寎縯簑检弣忓࿴✦᷿猗今ᾙ်ά䫈Ӻ梀槜儮䩫Þ㰰瓿婞懸䘅ᚥᙃ猨旸⺀畀㒲掉ൺ▱叄孢娱甭䛪ᨬ䗲ᑩ橕⌣㊋൷䂩ሢ䌺ၬੑ䓆ᬰ䆂᭢婕㒲・഼⏹ᇦ⎰乣㐹搾ᤔ〃⾭ཆ㲶በ䷲☩䐄᩸恎㏏Ɨ歹椀峝丬ぇ坈ᘟ疧䬞伤㠽灼䄧祟朕ఝ吒㝤რᵟ睠Ⳏ挧∼⟕幥妜ᆧᛌ伓䁀睵˽睰㡁ⲥ⠍側亙е抠䤴ة⿼ℙⵄ෥嬡㟚瀾痞ŀ؏沅㟣吭↡惔؎อ䗡僸戎灥⌏ۋ柛ģ爮屟㝽㸈矇帱瓹䈸ྸ⹫离枨䱢/睷很⍓眠⁁㓚ᄺƫ嫣笜ᣯ๢㨬扏漼≥࿁徱๘䩊篂曄䞉湨斜ྰ⟮ᶄ緆栛䊡嬤社嫈ẗ߰ᄐ凹树㱕䢬䳫甀㌊渧渌䢊↡ࠜኗႢ丕䕷⤜⊆ㅻ䏱㼈ᕅѷᇴ䓄჈䉃洇ᕠ₭̻獤㤱౦ᫌ䁡⅚䙏瀇ǃ庲ᩑݺ崐ഛ嫡曙⠳⿍ᇗ߲ገ捃༨៷圲䕏焐㶡๤㴎㒟凈稦ሮỜ⢬案ࢱɃನ㌡㜦挰㛐ŝ䕄៸塌䨮㿿ʹ扒矖䍑僥㌸憳㙺䘈᳧ᒴ₨㷢㣕籊ಯ傶檧؅篝⅏䭮暿ᦼጐ㩑㭺ɚ璌⻮㝦就㿋愽䓋漇ቜᒫ也惾⌞ཤ⑑ᶘ嗊ᲁ㇙㬶ᛅᓂ熩燯磟ώે偱᪛刾䱰熹䖈ᶸ比㮯⽯㣼⋤੐⤑⼚䬵⢅䆋ᨚᣭ㣝য塞壌䒼ઌ⸑晦✼垹㩟䗿漤睃Քř⢩統ന㱑ࡄႍ౫Ő❮ጛⴂ࡬ᓩӠ≴ॼⵡⷧ场ʚ優⚊᮸繣琓⁕往粨䦀⒩ଦ俅゜ॷ䑂ⲇע珑䉑᭧拖暜㠪坤ᴎ籬ㅌ┎梯㬲ቬ煁䮇㳰䠤⾩ᇧԸቤ䄲䑢ፀ粂ᱮ允㤞扳ทᖑㅊд剹ܖஎᛄ噃禪᯿Ҩ䍭猤ⳁ庘⧆Ⲁ庄䙶ᒄ疃ထ剚⽺Ꮜ农⽞曧崲ኇ熌䚖ᛤ圢ᬑ灋䓯ᐙඪ㥡ぅ粺ா凕奡Უ⑂火㥌ᔉኜ䶲⩉祅圾䉦熸ⓉᎸ噕橯桌㢲䊔䱔㢱捧䬿䪁䤲✹ᕫ´㞨Ϫ炶勌也䆱埧沴执熾䒱成权Ⅸ奕圬Ꮃ㘢㕱残朎࢖㛀䓍ᗹኤ焩䩁ᤛ匽燡刉㇅煭੿皫䗊ἴ䱳㤪╛⣴劶䮏䰉廉嚻䩶繕پᑴ䂂㜪㩁壻ሸ佚₮ᙥअ粋ॎ♕ᢰ撲Ṯⅇ䓬䎧਴⁩滆⌵淁ᅤ撳湄䔳ᓨ绮ࢹተ䩴⍁Ť禼劄榓♽惔帲࣮楑䲸䌔䭜ⲩ夙᪳Ӆ兩穭䊿ᦳᐮᕖ売劑䯂㔉䫆ᢸ⚓ঌޞᙬ濂૯繁磡㍭㞊⦑ൄ䌅翇楲攥ᰔ沣罫䩉ᤎች理⯩၄㪴ᚔ᧊⟭Ჴ淓䖐ᅃᓄ㊨ᆶ㗶㦄砇㟅ਛ砣ᖿᵂ㫨啔ԥ㵀剷䣹劇⎍汧ᨎ▀戌愃幫卓咦㐍䱜ㇹ嚄ڳ᲎㧣➓ᩔ潒牪≖㒿㊍倆ㅉ䄅憼澺⤿➷Ꭻ㥢㥭ᅀ攒ይ䱀ヮ៨䠶嚝內⛤涄泜⧭♍᲼ᑓ䦓嶱ۆ䶱♾㦸㫕᮷㗓შ哽璻氽䰎㊑㚇挃⹢㨒䒛Ήӳ绪᝘೅疾䱠㘹工威ᚁḵ枅`㺲疒浃䲻̮䫆⚙Ꮗ枷䢳ᄦ晽ᱬ嵳䛮杗磁剏䳶⹉䌄宷幾焧柽晈楣嫰䃔粤䎃䴆㐶ᇇ஼岘業末Ტ毲䄩୍啼፿倒㰆慆嚲㲙䇒支Ὄ䕒㭪䪱僱౺ಱ岄ᤸ㩯ᆯ⇺჌῰檬䌯縤ニබ༸⽦⑩☸ㄩ䛫ᆸ櫒㫨剌‮⋵䎖ₑ䄄䶦岍墛䙁ሌᒐ庭⟇汕牳䉢㒾‥紆ᴴ籼禘施ᔯ׳๬杙撸୼佞ⷹࣅ礳庂䧞朧ዿㅣࣨ罛ˊ珹䤾㎙塥ƽ᪄⧀擿Ḭ瞪࿪慂瞊஄灌ㆹ䉄䉼≪ᦣ攟ᱜ笫ᣯ之ݹ玽࢑⽹ʆᘄ♳䤨篘幬師ᅌ奒泄੾伉僁ᙘ㉼婶╕♞洌䡲灊磜ᔄ扡䱘䜙ᕤ↱ⅢȆ嫄嶗㩪旨惜᳘Ჸ⧠⎉卤ઽ婲奦㣺῔巃噊潘甘䳪⵮Ⱕ䪶඲庝⥆柋懜塲ׯ埯拶獰⮞ⱱ䳅び౮֝祫⃲滼痪დ泦珧痆㼙㾄ቲᧅ囸䟣ᝢ咂ⳬ罒儏牋พ⒙耇漽Ṩẖᚴ墓㹒乏Å拓䯀⸻仅弦㹸㿟䗭ឬ嫲灂婭睏咦䶢䰺㏥᫤㪈䦑֑ᚰ嘣Ḓㅉ煲㊰⬓ࠩ㯙䐆⥰慩ㅙᛢ委繪硈烙Ἳ拨཯䪙䀴兲⦎ᨈ噘哠殃彪嵚缻劓䢩㬅渇̲楼溍ᘤ垨晫䟭ӆ䬊狕⾡↵↴᮲↟攢柷ᐪ热㐑僀櫾⯰⩌⁵撅ᙲ⑪旻竴ኍ≋嫏泇ݽ㊮⫊⇩溶⁵瑷䇗⠔彪痊㓯嫇猝猾⿴㏵绅䵾ॵ斶嘬喜疌ⳋ೑䫈㌫⬅ⱹ娴㩱䁷▬ᐯ᱊櫫烏ッ㊷摬盹㚶ᥴ汼ൽƧᑏᲒ窒啍㣆勜⯷俉⡕⚶湵᩼⥉呢峟ঢ仮䩅泛刦ⱁ〵徶浵㙽效ᖮ啢棬⥪睕᫨Ᏻⱹ⛕ᘵ牶慸喥ᐡᮂ糋䧪盔̐殼ⲭ㫅潦㸺皜㕗ᙰ幢奋恨囒ⲳ⭾⬩ⴙ୶᝽禒痷搶寤犊Ⓤ䳛㪾⬗⨲⨵揥ཱུ຋Ց朘Ṋ䫒筪䫎碱欅⸡✕等潵䕣瘝啞嬺嵊᫪ᛛ泝⭀ࡕⴥʙṰ奬⺹吡嶺倻先仟᫛⮗䢹㈙⡖䅳嶍湳垵漦癫廏ⵏᓚ步ⵣ㴕஄烰㦂嘅ᚂ劒䐫࿉䛓⪶᭿⧵☡㙷壶窌෸奲壦潫㓌Ǟ᫅毹⧕㦵䓵㣺榇ᗮ嗄帪砋糎ৗⓁ⮯⮥㉭㪦᭲㉼橶ᕂ孊䴢埏ᕏ܌қ⩾⿕ᱵ㎸ᶅ旣唆圚滋Ⓩ櫜䫀䪯䡓㩡⍗䵾厙ෙ坛樦朻毎燙዇牛䦞㗵㵔सટ㥿旙削樊劊兖᛫殐澳ⱕ綅ᓽ䕼ἇᛴ呚䅋墉糒ڤ樢ⷃ⡞❔⫲㺟痘ᔕ厺妺㪍煴㌐᩠瀋⻭ᦴ᳷᥺㗮㝶啶刺⟉⇓曱夳癀⥚彖竷Ⲗ奡㝕巺䄺涊ᇂᛗૂ樐␅揗䳷䮘瘞᙮夆紺嗍⫊㣀˓⦫㖭⩔猋⟆甿堊弶漻峌ⵐ✇䯈哋☵櫔⓻⭽⇲㝂倶卻ⳑ㗂勾歮⤋㜵猛㫰筣ⷴ旗ᾶ栊嵭⷗咣欬殽⿅㉕ㆽᮋ洼㜳化緪浩䍘嚷⮆⡜㺅俕㵸䎛滨㠚埣Ỻ嚮ණ䌆䏤㈈㉥皥婠ᅷ③ᚹᎈ⢪䍇࣑ロ䢱ᗱ孤矫摰奌慪៬ᆃڭ⌭㒫⻭௼぀ݥ朹㘸ड䖾᩼俐䦪繒ᱜ挗䦝ԩ匭υ糾浰֒㟃冖歺夎⧘䛵ᮀ⷇⣅䵖૴⵻渄甏⻖基潍䩔最᪾楽㋭㗷᧱嶏䔡暫ᐼ摛澈竖Ỿ㭖瀇㮍䆔㚏⭠日ᗃ垧⡻㬶⽇໨嬑溫㊍ଗ䏼湠ᶁ䘃框昪ㄋ෉䚩娩瀛⅍橕Ǿ綛㶻䖰劲琻㨎䟟⛪㨯厧⮍睖ᇰ൷䵴妌弎仫Ἃ泛溰橠⿣㿽プㇶ碇⶗㑇営屺㲈්Ỏ㰓活㓵瓖综澂㶌㑓唠䭋䃋曘໩笘榣⨽ٗ柺㲂絕㔍债牛纉ᷕથ⮝淝ℝ嬗䋿⾍涭矽劍⅊㼯坵伔穈⩫⣵亶罹ග㵏喅彮䭛㎋ǀ଄窹櫽⠝樔濱❡㴱曙吡䉚›ெ眱㯔ᄠት澰㷸筱繞睷妖䂛涎ῗ຿⊻栿⍭⊖⣴ᾐ䆄盰㌾帚翋矝犴ދ䦟⒣ሕ䇵㾔䐀疶婶怚㴈ゔ⛴㏯୔〙〭㷻ᎎ緡㝆⍾嗔瘉ࢁ廑ް᤾䗝⤬そ压絔㖵峗㴧哈㿙䛟宿欿ㅱ㾶⡒ޕූ㜈ᇮ䫻爽俏懾氷湏⦝ᘮೊ徜㫭咏嫺滪⋔域䆨㶀ῐ縣䜮ၜ烹絸摿儾皧㪈ᢏǖ択仇㣭䳕槴佬涺๿娞暚吸䏜⳺䝲歐㦅煕統䚙㶲ഏ姺秺〼提绠窎栽⤣犭䏾焈絒ಗ喛ល耈᛼㚵ݼḨ疃Მ婑咇䍄൤㎤綻㯈沐懣檫楔㢃欧剜侦෼ຏ寡皝礸ぐ刞м᥆㓃柴᝶ᣣ喉眼ㆾ瘧⇮ӎ凘篖ᱸ翡戬㏸㤆⹄皣妞勺惈岏Ἕ樲ᠠ禥☭湘⪈搇癕弑嶳ઊ࢚皤ࠆᭈ炣મ寱ᾞ搜⚗庩尻ਿ悊৊⠇ඤ报确楙ྂ深ྼう捇焾㊃㛄䞎ὦ㼃憗ᖱ惯䷖䞄㗞湧Ҿ墒㈝篆ᮠ椝ᾬ⥗磼㔤佌㗁杧₿╜ਞ䞂ಈ捍₭࡚棷䍼仿ᄱ姽䢻犙㛔⚇潋⚕墖\\䤐υ瞚澩畆᷉奙⦰嬤ᦸ硣൬䣶厙叞亮勑但㔼ઞ䋬⛖Ṱ稳䑆ⵑ儊ा໺㶰定䖎染岡➽Ḑ硳䅷౛䥪⍾䶮楉䇻␮㲎⧷䚳䭛㨣ᕬ䥜೹ፅຊ㩦䦺㪺䚏⦼娾Ⰸ溝䓬ɟ澊䍳㛆㜩窆崼暜㺻⟟樈糕˯❾ѻ司䲚㳡禇憱窉㈑䠝᲌灓侮忋ᤙᎁ䲧姹撇¿痟⧏樷ἴ㗳引ݓ夐ᘶ俈㹙埒ᦹҐݳ䞿䦨槳㢯捔ⴁ㷂会幉冲༽ே汊䧥梱凄夳硷ᆼ崼⊋埲è扊悰滕௿ჷ㕹涗ಋ坪搫ׁ㳲⛨㺈㢫⊯⁖೗⽥殗ɫ㞁慞ᡛ孥䁬•Ӳ拹❎ྴ燅⬬♛崍䍡䷊㢙宇䞸磔种柯ᬟ⺳彆䮻約ᘟ䲆徙犆剫ຓ䦩暛ᩇ⠳汅㽟攛㚑佩㮙䈺㜺Ƃ磊捗ᣝ⿳笴͓挞獉ᰑ㨹炚䉾㒄◞嫿ἲ纹ٯ⽝潪䪗人㤞䒦便㺘㋻㗢ᰒ楅泮瑓侏⏺⽓ፅ痧zಘؕ䭋ᦜ嶝᫭壗⳹⧈匇憮玆籹ڊˇەᴯ⓫滬㩛洌㏷佣刅縚幼҉绿ូ壓⒅砗曱⃮䏅喥㽙咷஺敏▸囱䱒漳礅屝峹䯼ⷎ愺給櫍⽂犷ܿ᭜燫棯⩝焅挰佡ჱ氲暹喅切暴嶜纋亮㽞枆䬫硥㎙匇像㪌⧞堂宀橳ࠩ໸❰殈咭㣜癷ⶹ妃⪳栌届瑫䧭˚溵猽⴩唵啚歾禄㧡窃ᵀ稍恬૰䓶㷳ᛂ㾹䁗敻ߤ⨓嘬子愵ଯ㟹拮猢๹㳠磶凎嵋墯噃ᢒ禕௬䫘嬑氎ⳃ㤩劆油䊑◶䯍᥍⾋ⵗ哐㬃厨汲差狶䘻珂疬㘻⡪擩䲯ዞ㊀歘漭㞭櫆䔿⪗ᗿ䙛ᴚ晭㧌哙㚕緜滿寅劦牼㎅᧍噹干磋啌嫒䔟ൺⶵ㧑欬棽䖒瘓ެ嵶戣䃗募≲啯ޜ㣍箇憸涜丄等嵖瓋槙澫ጬ瀜㭵䑗⳺㖆㜝垓᥋㎽ⶍ桔۶Ꭳ༕㱍壋⁸炉爒΋Ὶ穻䟎旕䬜寶⶛㡅繊㹽䶂䷑ᙁ塔柙࿗租烵⯣伌㤽䋷嚸翊䷍߭帟㤋撎䏚䛪獢淌儍䃶½⏈䦬⮵⺘㘋㌎泑⻸ᰃ潷㯕啖痻狏七❤䨛㫋䬏奜朞嗱澰㬽䝗㎻梑Ḅ婦槶旭ዮ死䓵歟㮯ᵹ準⥿枂㷅⚾寐氃抭廒⛽䮄涝㛍䧖᫻皏帋㛗徨∓൹寙棧㭑涘㷽䏆ࣼ安ซ㝃䵼漛刍⤺缓孵琴㝍堖૾䛝痟瞝堡禛乶⽗ჲ㭬䵿㡭䄦ᇼ涗疴稺嫓ㄳ䢬俓䴜ᬶ洽㜅樯ిℎᗟ狓嶺儍噎◔延妰ཾ庅棷矌ᎅ✂ื嶎櫛羌毐嫺簎咂㊽愇䷼䄛㞈້嶡椛砿浖㤗ᯨὰ瀴洯䖼஝න睑岖攽᰾⟞盫ㅓ濨琾抯礌⾋娏噈㵾耋䬽罝㇪歝ᜈ罅側Ჺᮇ㘟༣徺柛ᨭʘ⳨✢瀉㞍䚗⢎ऌ⺺䢘⺢穽亦Ѱ䋶ை捁㳎樶匊ⱑ?᭐墾㬫睢ᑷ䋡崵ᴱ㢖䤶朏没ሪ᛼㛂棥㩎㲈睯䛮疼ᬎ巶勻㾋䗂矇崖梧怍ᒓ᫿宨ᗈ祣撶䥜疅狐眕墁澛䎌࿜㛵␌浴コ硶固岑ᇻ㟳忑情䜿䁙ᇫ孻⧛テ哯忻例搑ڜ㥱熇ᘍ抑函උ㞈犉䡖㯿㴛㏆ྒ氪滋㾄䭴㨛⯋Ჽ㗵䢻㙟┒珬睥孿㒇ऽ硞缄朾潜獓嬒潞⤁㐂⪶㠩檧ఌᯙ弊殂┢硫卖㭞࿏㏸㟁姓㓧൏䲓懪߇ệ㐊剏痋Ớ珫ߦ㷦漧挌࢚⻾ᝳⱤ硋礮ᱝ垐ᐒ⼞㥩槛䁼察᧽ៀ幓倽瀮乽֏ᦫี㹮楷㎽ߗㇿឹỂ畛㩏㹚ଆⶱ⺾㱁碻籿⛕ǧ柤崝ㄫ惺㸻ⴇ廪噵㯱櫞Տ榘ރᜩ◐瞉懯࡞焓⒣⸴ᩕ箷ㅔ⺖㗲ᴢ徃㎋憖盙持氕⮆㼑皷➎咕稖埴漐痫亮绚䬀䌝瘹㦩癷׍揕戏㭅幗㲋媗☾⌜氋嚬眶稛焿⶜燶᜹巘絓描ዟ殉探濵尤獻᣽Ⲛ㬏埴廊猋䡎ớ̅喣亹㴆繛濬秓ᷫ厓层皳抎ẍᮥ❬彭搃簼ན䫤坽㐲盋纏Ὕ䔈宿侦棾悓|ស瘓⦱ᵶ簻䶎䜺了㔎❺寵掷塼䏗翕箨崾糞欦࿹᥇ḉ⪒ᤂ浗⠯㆔Ḏᝃ巾紋纯⻙孍㯲⹶㷽杫緼㚞৸矟崦皰䀾ᯘ欍␈〔ᴡ瓗ᮌ䶛昑瞷檾窧美፜༚咯༆὎睗߿䞔縍㟫ộ㰽堮哞澑㯜ᾷ㪮摗噵đ納㞬㾿㎡斋䷟䜄戈珷ᣔ⋷攘敒浫箃ᴑ籋昏⋞弖㷻潯泃穷৽ᷨ݇ᾉ登堎ᗚ䓞䟨㛴弓愧㌽႞ϩ࿾屵゛佶淚✄篑眛㷙眧䭟涞ᘖྖ㶌癣掿稕篱⌵㭃溧噬匐㜗侧浆僖仏ₘ➖ᆨἘ㧞總఼ᅼᇭ倳斨绌每疽㮔᫟㫏㫒朗ⓜᙟ㐊㝒怌瑧撿ミ瞊߼忣廴熧ᗾ㖒◼⠞㷒砷璏᪙◃篔ྦྷ岫环棜嬖䬝栍㵬㖇坾㚙瘒䨜彤箕稗杝ϙ⯫ကḝ᪗唿֚⨍䷎直粭燗⥜外尉圼㷄㢇堶嵡ࣲש㭔㖢毁Ի㑫⧩❊ᦴ牒ҫᩑ㔞㕬០ᒸ㺄ᱍᙨ槺擊相䲯槐欮棓厽ᆸ˂約⼻౿槣௑Ꭱ㠯乮ግ烆֮䎅漈⣇Პᗺ⨀戅ΰ綯搥᡹垵ယ侐幱㼫暾汦Ⴎ攍ᾱ㏄஭嵙ᐎ滒㹌ፑ━ប㴭匳⾍告今☒҂常核恾䕽೭رᡠⱛᓵ惐滚ㆀ֠䠠*ை$偨౸Ҡ怣娦剔Ʃ恌̠某።攷ᑦ䆰⩜〉䖦䞾墏澛൫汯䇟㺟ᘒ瀏旙稛沿∟᭐ᯧ很紭猣ᙼ⎐௴㝥ӧ煫櫿籟⸇砏⛖秞䍿瞅㘓㹎彋䐋璾懟䱁ᰆᄓ㾊♔᫿㮜Ḙ絓忎翛粈⟞ሦ簟ᑟ㹹 挠℞㥢ဇ俼㷅爵窯创ʇ竪⻢㽍濏⽟✖羋ࠉ終㺷朮后ᴃ矘绞羃港忞㮒粠¤坲嘒䏹㽶垩䷏喞㖡堚ዚ羭礢ᇟ枨⸒濵怇翻礏枞禦砗忟㽿㼔ㆧ窯疒ࢿ弥ᨎ⋍መ徕倈㓥㞢㎘縰᱇禜囃悑䥯➖㧝ⳙ㧔⸃修㿌㾃☧綀竄㙏斣䥎㘞法⒁瀗匨洠濂䑃㹌ᅿ窼抏榏䰟Ꮘ“Ḙ帗耂䴣澷弧⁞綍䂠เ࠿寰ᤞ䃠ဦ偑ᕁ࿺㾤侕䙔淄穏焓泟奎ᨡ傭⯉㖔帏৭矂➀庐巶㨯㖍柇匑㵾ဠ!磍㣍⃀ᚆ媠廞࠰琦ᡧ堄恗猫ï细ɘ՛猀ᜏ䞠侞㸢倠Ьဏ㰸⁨罱Ȁͦ烺ǞƐ✰傡犠戩〤┼䁴ℒ繴͋磰ಟ慝᨟⌡瓁椤疁䀭ᰮ㠾౛ũ痪卐ྟ泿嫿ᮡ眜ḥ㰖砸_䁠罁łΣ箨ନᶎ䝿ႀᢢ焤ረ挎㯩枤ോ廚ͦ硻权擟式ᝒ唣ㅈ墕稊忽毎垒幟䱦祵熣愷䣟ಔⲍạⰪ⟃ず徱⃇缔̼ބൈἁПա眢耙㰩纫恏忝℀Ȟ粢֠༿澟᱀䊰䰠搢㨯䨯ࡒᱭ㹉ʕ秄෸ᆰ㾀䰞䎣ᢁ䳳搰稰傈ᄂ䆫炮ذŘᖏ勀瀞伢&簯砸桘႓₤息˺ߟΘᬰ␀睡ᣝ判䄕䠼ᒩ㖢羏嫨δۀ९昱䍠罡ⴢ娛弖帏忠志潃缚㤞碐㕐ᆟ䓯⾎䬢䤤瀐堇硖恴ო䄮ΡԚΟ沐㳀䉁瘢唧丩∽㡏恣⃛䅭ˤւజⴐ㉀幁⺢弦㘮䓍塁羠ႽⲹȻ確ࡔ丨⃀洡桢淂愮䀯ч䡹愄⇕ͱۊਿ澐⑀握ⵢ㢤㨯戹硒⁢վ䅐͔څ爊⬻䝏㵖䶽᎘ᔗ㞁䁎Ω掌Ż崮奍矠ឿ儠儡ᖢᲥ嘪爀㑂㴱傻∂䈸޺ຐᙰ㖠叁բ⺦⸩砼呍ࡺ催℺䌳箊඘ᴰ㿰慁Ţ䐐疀ᘳ䡀椹僆Ƃ䉇兺ಚϸ⟯㷁♱㊤⬪∳⡚塽₵⇗ɝߊനᶨ⽐㭡嵢ҥ㸨㵅ῤ䡰潙ŭ屉߰熬ị䚀兾歕ᰛ⠗⨁⯷₄ཱྀ䄦ʙ㬰࿳棌䮰俐⤠ᘦ䰔ਹ⁝乗カ↜छؼൌፈ㖠咠杣厧祡嘴P₝ェ䅍ϑѤঌሠḀ䂁彸禥㬭␺ᑈ⢉౿慲䏟ީ䈼ᤨ㴨塦㇣炥¬嘲Ɋ炘ࢠ䇀˝ݡਔዘ㜰殁㵣Ƥ⣵下L䯎㾍㚱䍢㩲௛梘⃏㈁磣䙚ጬ栀寻ᾨ㦘ĤГ筵燤桃䇧ঞ⢉䡤ൂ縰᱔桰჌䅸␟עපᱤ⪐眡᧢溧本и屛梌熆慱Ѐ䗖࿴Ἐ㫠樱ᶢ䩦笩⤾㑖摿ɼᆥ䉇傴ིᄈ㍨瀱ᵃ⁦末嘰屁塲為ᅆ䄈䖹ࢂᬑ䂯⥾剢盩砗渷䯧䒒㽞ᇉ綴稙疛擨❠嬱䍼ᱦ劗؄あ⦩缳ዮ䥏篑㞲១ᅨ縱ᡱᡦ丕ⷢ灚澢瑏ᄷʜ䘉ࢢ ⨨曁捂•悭ᤰ䉝塻烮愪⏌䜺ಒṆወ䤁᱃礧ܮ愾䡰䒆䤙⇺∺䖱৘⃨᳴䁱⍂ᑫ瑵⸿≝㢃ࢡ媤㳃竑୬Ụ㸷࣡┢挦⮐䰿狭ᣓ࣭ȓ㲐ҩ࿼⣐㐏ᭁ䐜␤猭䤾ἤ咍缡兎⎴䑪൲ᕴ⯞൱⮜畤䢮礰婎㡲棪ᆸ䊻ҕঘᗴ㳨䍪࿃䊧瀖紷㉗瑣䤒凈冼䚭઺ἄ㲐怱姃ᰦ䢫ĸ婂䒇僈㇍Έ䘚ପᶣ䮐牱ᦢ憥ᦳ栳痷ⶥཱི克紴祅ປ斠⮟᳡淽竘㊩儅䩚ᗙ杌慏␃煞໩晃ਫ⋢傝՚ἠⷤ坽俌Ὄ㻍ᇔ抁㝟濂ࣦ㽞璝̙᪔琊椣ⱻ➕䈶畅祻凸⢂咿Ὦ禜伊ᘖഌ執䡶⍳ḩ失䜜๦ᶬ⌨綱✢朙䬬耆濮㑲儒ለ䍺䑨༪᤬垈䬱扜˦枒ᴾ᯺ᡡ⭾ᄼ按սࢄ᎔㥐筎哢执匯紉䱗ᒟ⭒Ǯ捌䖌ଚἌ㶼ࣱ槃Ⱕ綬ጺ٘䲘ᣲㆦ⏈䟥৙汨⺸峎緃᧧㌑䜵ౕ䲃㤑䇔䏴٥ছ揬ⳏὑ⃜凧ʒଲ淮碈墧慠࡬ҋ੊ᒤヘ懁挃፤㶫⌵癚呯夋㻿籡䟭ৎ᠄㦈炑ᐢ䓈⊭䰳῭岝㭣刚˛䚬਎ᚔ⿘檚焃坥ጨ㜎䩀瑶䝘渣ೇ䜇໺⻐㰀牡俢⯥ڨᆦ⹗ಜႽ爞捽۶ྔᢜ⪨孱礂枚侨帀摁䲘焻幒㳉ד॰ᄜ⪀絁ዝಧҮ㈵㱉め瞉燦ʿӺݐნ⋩௑䀲⊤沨挺┴ʗ墠ᇎЊ䐧ॆᐼ⸤瑑仂殦Ⴉ傴幟ᡰӦ਒䃫䜠䵃֬㖘䄱〲Ꭷ塪䂸๒җҪ㇡⋉䖍മạ䴘呱皵⺚抨一䅁矂⣄熺ጧ䗱盿浡垟ϱ噣ቤҗ它቟ᱹ㙺ॐ僪䒞࣊ᨌ【䬩ൃ斥摭椽ş⒄ᣦ懍Θ⚍ခᢰ⿈楱愲⹆兣ࢲᅒ⊘䔉ाቜ䖘䷾ᇢ㛘圩犃䮤呫炳橜ῐスś䋩ߨཡᣀ⅟㈑ゲすἐ☱佾宮缸⻤ጾ䝸䱏涸㱸繱⩸㲦弫䤸ᅅҝӡ兂Ꮈ⚏ඁᅰ₸畡欃㹤息碸੝呰⓰冊ሤ▴䩦‐⹄殩瘂₤扯ഷ䉒ቴ愒燎ʦ♊ྱ᧢ㅤ穩⃂᭧♩ҳ桉ɿℜৈዣ䤴䬂὚优筑㣢䥦〪ᜊ乕籥䓡䅄ኒ䐫儸朔ⰴ⎩呱乇氮ᘱ幀౶磙⇾ጺ䜘䢦ᙬ⁄䰱墂奄ⲫ䲺癁㊏ⓗॸ⌶⚃୹ኬ㒐䲩狢㭅⬬䊰充呲䒬䧧Ꮪ䒎फ़ᘼₘ廱䤃濦֬眹所碞䓾熦ᐛ䘶皞ᑜ⌐䋡㪲噇ᘩ缴ᇢ䊑ₖ䨏⍚⠕༉ᶪ㢈婉翂Ⱚƪ椵⹏㲈擟ॐ剆◍দᏈ㡄癩ᅲ䣅桫㬵ᅉ㊐ᒵ䤻ᐅˤ䤱ᜄ⅄幑倜狇٨⪴橎屪梦燊卉䑂仺ᥱ哤殑婳淤㾨伶䭻岓ᔛ燌匿䝇࿡ᬒ⛄匾ᴲብ祮粴㋷牽㢟䧄儡⛷犵ᵈ㏤旉ࡲ惤ྯ಺婌沩䤇⦫揕╘䢩ᐪ℀穉喲Ⴄ╩挾㕈䑺㔝熃Ꮅ▆䱨⻔⑈祉ᝲ㒸宯ἱ畒粆⢦⧒⶝✩㉜ᢼⶴ爩想⥦࡫㼹畞䪕碠ᙂ搙◵琵ᡴ⾰獾廂㼤畩⊴㕏劈ᒡ䥠搑┳౵ᴪ㻘簩泲櫅悮㚷䵙㩡㔑⥅搕✶位ᅂ⬴昉唔孆檮溲ᥖ橺⓸⥧ኻ⟣ཱᔓᣤ䵉懜ὄ湪㊷流ᲃ擃঳屳䓟ഭᇇ亴璑䧳奧❪䚷乍⾦惱⨁቏☊䪩ᒺ㈔圉櫳㯅浪ἷ՝⩩擭⦟፰暝ལᆪ⦤嘹䩓䛅潨憹套અ唇楖勁⠁䥅ሚ㕤槩≣㥇㜫纻屆ᑧ睻店ጝ⑜佉᧬㋄䱖ၜ峄瞓༼䧻橷碤溄ጒ䑁皺䥌㝇೑ڜ灹ᨗ䬸㙊ྠ慬࣪戨婴烶ᦥ峠嵮ᦤ㫧痴搄㍓㈹䳳㫦戩筌͖ᎎ埇ⷨ穌坂ڕ嬵ゥ⾢甄᨟扤⑆䩌ᶚ㥔扩徃䲄剨暷ⵁ檐೤ॴ原⑧ဝᭆ⑏ᵖ䙲煤䓮悰ൗɰ㔆嘬㷔ߜ䩫ᠭ吘款䌣ࢆ羭昶⍞㉺ࣕ楸㌸曗眫្㕄䇩石睆⠖㜵晁᚟ಶ⇚ጃ䓥䡑ၚご等ࡓ᳅狭咰⭚碔奇列䏨ⓔ侮作㟬嘞૓䣅⫪ᚹᑚ⩩≠㄰ᐅ⑥䷍Ὶ⑘䵑會但䌫䀹浂ᢗ㔅⹇≺擲೫ဵ䨘價㝳䏤匫怾ᵖړᤈỄኇ╼熭ᘒ๔糀䃓§ᙫ⤹ⵖ⢆洋⧻㊵✍䵉ᕀ➬安ⴳۈ惯༶㭘ඥ洔奷㐚斅䰻ᱚ㢌婱糓焅擬⎳叴姇厉奊㐃兰侻ᱴㆌ䬉旓ৄǫⶽ環ಂჍ夭㍂摣䱃ᲚⰔ泩㏲Æ୩厰㕄婱咳⥦勭⠔䥭᪐㥄獙ᷓ盄ཨ㚻瑗᪞洈㦧㉰✽佾斜㘌沑廲⫸ካ⎳㭛ᚑ筁ᇗ⊨␵䨸ᅖ⇄筁ㆂ䶓䫯暽杂䚊ᓺ㥁㉍▫䲡ᐂ⢴氩䎳ፇ慨檸䕋亜㒾㥡㍶柾䵅ࡎⳭベෳ⌄ᄭ憺絉噪哣楮卝擖䷴湇彄瑱⻓ʄの焲䝐ಮҽ㤸犒搰䡗ᙚ┌僆⋒㧦䫨ળ᭙Ἳ┊ুᏝ朝丗‖⾼嵙㕈ഇ櫮㮿奘䩻峵⥳ቯ⚓䠡ẚ㝴䴹梲̅棩冲ཆ⩸ᓩ慬獻晕侏ᳶㇴ晩㤓必椇䖴㭂籪峏⨘珼碴仄ᦾ㬌旱昒瞅吖璆㻲硱峯䤨㉫検俑ᇸ⛜忹ῂง淬㨲潐䩻㳷㧓猯▗䤇ᵾ㟜痙缓㜇濯冻⍌婠㲠囸㉇暣䢷Ḯ⩼瑑夓䒄⥫₃絈㪎㳋䥺㷚撋倞戦ⱬ堹䔓峧伩බീ♦ラ奪㉠姮丵ᩦ⫼俙ᮓ喅淮憵㕗㉴粶㥰ଢ⒛䶠催㊼徙嗲⮅纮tབ梁⃺奠扃曑䮝ᴾ♼䰥漒暚榬⮹㥙⺆䝳妐㏮斏䫡᪮㐬愉ள㨄䍯ᢺ᭗ຒⲡ癖᷾暷䯑᠆⠌渙咃耄ы偰╝᪄岢ᥞ䉟杳ଟံ⻜帙惒6硎䓊Ὕ㙸ᓫ՛千擯䴰嬼凔朹ቒ䷧⇯㖲彃婺粩榊犏䝃下ዪ㭼弙䐪笆灎掽僙癢Ქֳ挴撝䥥湾╹㴉䞃粥ᝮ羹⃗纕̓ՠ琑䔨⦗ᦺ㩌䳙笪㍆᱊᪺デ碕ೲ槶䎠ᚘ⿇ḁ⨜疥䠫㘷媯ࡹ罌牼ⴐᥒ୷旨⦛ᨷ夈劥䯒㰆ቋ́ፃ῝洉᨜抔ᘵ侳ᱶ㰘憥俒堄䩊㡵⃋䅩ナ䕬㊊ᓟ䯈嵎あ刉㢂ิந偻⽈熏᳷Ք㏼ᛙতᆁ⿂䶉ƫ沅ُ侺惑㹦ẌԽ㈪☎൯ᱲ㌤糥ު洸⩨व⥄㪞㲼㤹଑斄⡇ᮝ婨䣖粪征哭吇䧥刬嵍ᨀ糬Ձ㚧擌㢁㻑䐡昦䳬⺧柢晼憓೶㎥竔䎉ᒌ㼿Ꭼ厃ᑻ䶩冁獍暙Ἶ◧Ҹ塸剉І⣂按າ༶婌䪳⃀ↅ㤐Ԭઌ᜜⣯ἡ⦜磥␫㈶纗⾺䓓㺄ዅ╕犁ᕜ乸嚘ㄜ朎㞳椶௫漁彛ㅮ⋽䘜峞柋瞀吞㎢珥羓墆敏偼罚㺋粠䗄ᴿ㦤ⱔ嵦夢紞火㝄槷䑿畑ㅼ浘▲㋻◌ⴾᇑ㲌兂厓佤枭ཏ孬羣墩㚂䫕⓿亐嚁㗢䂥႓溷穋溴惛㺒勀╁䊵晬⣴彁♂橹㴲憶䓬ᤏ托垦䋨᥺ఐᙸ䱀ᑡ㝂嵺㭪⢄╍晶棚⦉挍煿ଐ撨⿍ạ㙌䚩撪帺͌待壈⚈㋭㦝㍴ᐭ䮼塄㕂椉⑫暴克噿͍䞴洅ᥤѿᆳ䴴岁⇲奥❪缇㡍~㣓榅抾ौ੄៼⧬唑㜒穑−䀴N瑴潜㹣狦֣ଇ斲䤸左㴄斅ফᄵ♈婵哉㳦改㉃ᙕ㊬勑㣲樖㛍ᶴí犰ヂ纔㔝䘂䯿឴⹘刪Ⲝ有䚒犴㵊Ÿ哝繫狐ᗷ獪ᙜ⹂崉⼒毥戓⛄㹍๾ཛྷ⺜势䔽犃栜⶜帥Ⲃ灅ࢫই捈⠲೉凔狕斸૴ᔯཽ敆⼢琹摫ᅻ௩癳㓃宩Ც礹䪛㦆⽀呥✒継糪屵䁊ᙽ磄妐ૺᕤ㊤呑ⱘ峥㐒羁ສ፤䟬煲᝔ 擠ᔪ䰘喨ⰲ彥⢷е篓ㄅ۲昉哀禂䊽▨⩴ᗩ⣼廁╂稵㌲玹ネ᾿⥒᩾ૄᤫ㌧ᒞ⹒匉⁢妵⬪ᙵ壩祽㣑具೛ᕍધᕪ〟ᛥ⠒段㭢祷䝋硵瓊㦟㹀䖒獄ᗕ倔孁娪䶅⌒䮵叮঵ુ㆚猔㦻䰁ᖃ䧼嚉⩂彵䭪☇勏徊㳀呹˸楷䪸唹⦐宵⮪侥៳䈵⏩㕾ڧᩢ精稖⯶嘆⦔卵㏂瀅㝋∄㳌ࡳ拊䖗䫗秞⭠嗼⸲孙⹊紅番濚嗩䱾坖粎勦ᘚ䫐ᙡ⮌忎ⵘ渡兂箶瑋ฏ僋犜櫬ື䫒呙⧪垙⋢垵㹊佴䫋兺竜啵䤌唻⭸坙⽹᰾㬊夵ㄓ孴壭呵୊熋⫹㥧⩚嘚ⵢ墶䰊桵梫㽶手䱰ۄ≰ᬙᖙነᕉ⭨岵≪橵届斻৬⵵▰円㋤㖦⯉晙⾑ἅ⇼丹篋䖵ૌ捻⛔啨⌏始⭅ᒠ侈帙㌊嵵縪孶ᫍ浿烟㕣ᩖ嘔武៝⤦卖䆒嚑⋓䮷Ⓣ穵坄㖖㳵☑⪇ᩅ⹟ᷪ╊丵㢊拷烉䭸拗⵺磪䖪檨䚻⫆嫮⻢癕⚪澶䏌啷囆䅥檷ᔼⰊ咻⽦妅⚪珵俲㣴ˉ॰勉ẖ䒢؟ᶽ埍㗾濺㷺剥兊ࠄ捎⥲㽘ⵠ㬓祡橨ᖂ⣉/䧁൞概䚆斯䆏ᙅ䥾䲴ᚦ㊹ᙲⶕথ䘐禹⌱ᚄ᥍⣈⋶戴笛ᦌ䮔⭫痸⦌㞲痑体ʵᘕ\"ᓚⶆ⫹㔬ቊᒹⲮ孈ⷲ䅵৪筷橉䥰珠癷⫕䛀䭙㧧烎娭佗ᯕᣋ⍴㻊湰䫗䲃注㗳⮀垥⻨寇卪犎绫纄⫏捶㫕൷ફ痞૭坕⧞嬍㑂恵幒₷Ꮹ犺䃟異欈╶䶁ᛖ⬖唫凚忕朋嶵ፎṾ滛╪奙夷䬯啇⺡屙≚䷵▋ֶ⿊㕴糒๰ピ෾毽➩⵲姑㋲氕᩼⊚擎㙰㓉䶛ݐ㗆䪥吨湗ᢹⵊ宕㋒ၔ䱎❾໔絫ܐৱ橎ᝳ⯻ჭ➦硥⫪㵷㻊皷˘⍼传溂ᬂ㢾ଭ方䁺擵夺僵᦯㍵ᵈ禑ʥ喃摬䮾⡞兮⤺槵☺ᩕ䧍嵱⋜敵笓㗨ᨮ哼⾊墽┊峕ᒊ徵䄯ㅴ᝔䵷䌒ᗹ櫵垚ⲩ屑⃚乩ḻ刵啎噲㇖奫䚾楘᭷ᑄ⧎哑㉦碎喪⑔擨汿ᇙ㦩ⴘ㕦ఈ㛤湞剥ⅺ暭夲⫶ૌ乱৒浴✋㔮ን嗈济῍ㅆ浵ഋ䛵俊⒴睁畦᫬䶣ᯒ㑇⮚傡⻚吵縺乔ፌ址泜厘㋪䶱䬨㒸為墩⪊䰵緪╗֫㣻泗㚧㫪৚⮰笘橞史┚曵妻孇劏瓳⛒ᎆ嫏㤬᮱吳⡩咾丂仌㿪䐳ᯪ糽㻇玒曟ᕙᮝᘄ梞厯Ǻ俵ᓓ╕扏泴泚捫㋳慲ᮊ㘫⥲唃㇆姶ᮺ恕⌐ᅽ䳀ட䛊喡᭲㖧俪傣♚榅㤊㙷糌ᅵ◎፰ᛇᔦ毳坄泮刓㏪潭ズ䡔憌綥㛀জ岣൨尉᪕䫡尹⠬晍⑋ݕ䡖ᳳ绁嵡ᛆ產᪖㒲溉哃Ⳝ甭ฬ⾥⯩䓵ǐ୬ڳ䔢嬎埬浶帓㨒歍硺ٴ㦈瓲拘ஔ╰ⶋ簿暙ਵ凣㝦犩់⭗焒᝴ૄ嵼᳙඲⨵㛿⡙娝⏺砕燋磔᲌ዸǔ䟌檭ᕍᬖᒧ⾉嬓㏆恙䭺ᓵ䇩杼⫃⶜㫒唧୭㝲楮嵵⢺三碳㧕↏ӺᗐŘ囻ᖥ殍嘓⣡婽╜戡猺穕癖ⅾ忹䮱匕⴩孕㞌歟ᩫⵖ幥ͻ侦Ẋ懌㫌宇ᜓⷄ⬉㛽⸦ᶋ⿆瑍㭻洄ᶉ⵷燁㭠✓啵嫚ᓄ樈姚㖖攙ֺח嗊擷׀᭫㜕䶖歞嘴涆嵑ⴶ䑵ы૗⋏ࣼۘᮟ᫾യ㏳䕝䩅噛㝶兙愊浗枎㫿ᛇᮗ✊䗾嬰㚐殇ᮑ㜖筍䳻嗕⽨ỳ旘䵿˦礰定ᗶ椵崡✖䦍岺䇗傋ॻᗌ㚘㛔姘ᬕ᠀漳ᵳ⻦儍㎻๕ᎋ⥵壎㕾囹椽檑᜗⣉濽㭬佨☋૤೯ቴ㝱+烩畔䫕䗲⯷❝╸碽ⷰ挘ᳯ㉴獓䥫䲭甧ؙᔬ眓፛➣ᴍ㲊曗瞍䃹㗞ͮ櫆⵶⩟㙲䶍尝㷔园噛ɕ䲈൲峒᭶ᛂ湦ᵵ㗦槓嬹⍘倽ᆋǶ䄈敼秉歶㚷⵫婯㖧䵓奭❦沕⡪儅█ㇼ䗅䶘ス單㩁៞榓哋㩖涕挋㿗࢈櫺⇋⮐ຽ䔳嫔呫ⶻᯇ☃㺽⌃౔榏㳳ϓ羻ۦⷱ㮹㛥漁婧〖灵⽼ທ窶⧃ជ県ⴲᩜ睦⸥⸇〮綽扻嵺寈׼凂䮃围ᷠ௷┤涁巃㈒濍㋪熗嬌᣹姂䝹ܙⷴ㭌瘀歬潧㢎娵♛惵溫㫋櫓ᅯ⺥ᧀᩪ痼檽奢㦊盕巻႗抋׿糍፼༓ᷙ櫑基湣奫↎䀥䈓ፖ෎䳳䏎稣ᴜᴨ㩘杤歹勉㙖嘦ⓛ೦✉㌷毅ͥ⛌嵵᭮瘮活坳㶂墍㽛厕坔徱䷂ݨ⻈ᶰ窣ͣ樛峷⋮翽ⷻė月叶䏓ڊ㫣海Ⱉ㟵沗ẛ⛶䜍㽻秷ᨍ⃵寚⭤䭛ᴷ᫸用檓匍⫚䘥⿻㳵䤏坷䯘㭡⻱淤篧㚑泤唗Ⳡ䕽㴍䴴ഏ᛾凎垒滧祐篶瓒檇屧⠾歝䗚ፔ䆊⓲⛛侉庩懋㯈嘶滝怋㫾䴅篺㿗宍ۻ珅絬廪痠巋垃澩♏⎵㮅Ⓥ৖☎痵㧄΁ᳲ㶀㪢眣栿፶㓪寝䟊䭕䖊ೱᗀ澕⻣ᷕ㬩嚁殇僦㍞秝ᣚ⁵؎篲៚杬Ჰ流⮲瓽桯寷⌶罽懋戔喍拳⧞掓໸緷㭎㛞汯庩㛤盝㋛䨑ඏᎺ㵘᝹㻱ह箋㗳死啿㫪嗝ⶋ皵弌叱篐橸Ỿ⵮窆㔓櫕埯㶖綍䉚弗堊䀷燩ྉᶃ෯媠㛗滴康㌾咍֛ㅴᾋ⫿䟟ឝ⛂㵍歕瓭桦帧ヾ弍挚ᛖဋ曱Ò筮㻦涙箻㓁淗刯㻾寍䞛墖㶌Ĺ⿅垕㼀䖐ୖ矷滻偳㜞玝√稷歉疸㯖䞑漏浪筑枎』剛㻮盍⧚耗ᐊ僱῀兾廇ㅃ᭗痯橻峛⥺娍䩋紖倎ばߖ律溷䷼ܰฮ๠㈁㤖埽犊娖ᚈ孻俅㎈䈞干ୃ璷Ⴗ塟㨺丁຋ᅵ䠼ͷ⏒䃧⺳ॾ㨩痦⨟幣ㅦ耝嚻⨗怿⟲᳗᭢䇨ͪ߀ผ殀嗠滾䝝匚䟗ḍ灕ໝãỺ㕊ُ盕䲆宯⁒䩝㐲䈕匌൰゛䵱䇥㴭箒畚坐㐇㺡兽歪ྔ埰䬵⟻嵴夀㺜ᕔ斣瞷⸍ᡮ媬㢜抗ᵁ唎¾㕔窦仚挹ᑲ⦺䭰眿⤶玕຅☗棃槿琻ဨ䢁ᄚྉ橉˰樛㐤流決㜬挋揾៉昭䑍㇪ჲ̢䁫঴㜠ᩡ᱀挧吺玧孡䝲ᤏ偶ഫጩݻ೭ợ㐠Բ㶒ᖣ埱琳ᥣ䏨熭Ʀ˞ீ撡槆碘ဧ唧綠曕城潝窛丝挜掸㶖ᆁ繤斧✭嘸宩墅焔沴䔟䇔␝ĠূЈ➭啒礯㡵扱區䥩⇂乃٩᠉䣈㽇⬱䵮፠甮楉使Ⓟ⊾ᇢ⎍ߥ碻୾墂埁䑨ᵠ຀☤ౕ獘ュᆯ…寈䎊IѲᑀ戠0⦢爥␤ᆧ䞁√㼈䜅䔔䆺䅨疿⥅ᅛᔭ呲䩜㐱࿑憍ࢼ∊ఫ狓Ὕ㋇᫃昊摻⤻倬䤩షጂ₁䃍䐒⯱䠊୮䭃彡ᱢ壑‪㒙ٽ扁痭⥶牦戟׶ᕡ昝㑝剘㿕熂洲䡔(Q䁭䂸┛䪓ၱ䵀窱㤠㊅⼦䜾⦳刕ዎ䜦珚ᥗਈ汁柣㑰ཚ㋕⻠ಏᑐㆭჁ䝦厦ᵨस戠㒃ṹ伨㤹㑯䤪A⑿⃜䙮t䙤㐯亿㹮䚜䒴甿ᑒ坦暍䑮ᄊ捕䝬ᅄ㭇ⲱ侃΃ᒯᔍ⽽梜牟栥㹛欍䚠՟憐岁塲瓦㮚㌻渄泩᤾⡋灃㆘榨⇫ˠᔆী䨰␛Щᇡᰤ禂ᆵࢼ䚋෶᧚Ȝຠ⽰疸☠㭣᱒ᒕ夞ኢ丣檚≎ᦴ㎨篑夕䗧ᡸ'瀮ᡱ⇈湮椃䐡⁮奈稬㒅㸤⁊䂔Ŕ癁Ṣㅦȫྕ兦涮ॏ䯃ʃ咄₼P絤痈唢㥝⃦ㅃڧ᪯攉¤受桗ゃ⁦ĀşEи瓈ᣐ毦ᵘ唎Ფ䊊㤎憟倱B₾ềӠ኿ផᑧ㲔䈕㒥琨ርわ搓傌㌂᪢㑴޿ᠳᶕ㏴䜻ླྀ収挾撚Ꭼ➸䲀ւ㊏壒ផ⹇℠碾ᐇ抂〠䧝ౢ☰©ὢ㵯䃁䠃嬱剭ᱥ䥐Ꮪ幜䘠ጴ䩇哊Ṉ๴ʩ䐳െᒵ␡兝劗栬;Ù⁲䃩ᩒ㇤睩匳㠠Ɐ徣䕘⠤攆憓Ꮶ䠘丩᫁ބ熠⢳ຽ扭タ扺犔桛䦥ഞ☴侙᫈㳄濩䲠㍓ů咺ఁⓞ唘熨卒䁀Ơǰઢਠ㰐咡⏢ሥ㊭含ℯ䢛悚⚲䰹ᥪ䀄Ω䓞䘠恣ഽ契ᠿᓾ䚌匮⠒࿉䰎啄痿ᥳ१ᱢ媻ቿᒁ㶋⑶厸⸊䱕ẳ员挿ᛃ䶰杭媻䅕ઋ搬⧗Ꮙ⛚Ȥ䄊㗴柉彳ǆ䍮匧䕖᪑ᔒ⧖Ꮯ⛲云ᬼݔ瞩憪䗆≬嚺奐⪃ӳ䧜╎⟖侵Ჷ⮔愉粽寇ᡸ#ᆃᵲ㚯咱獳ㅚ㣭溽匡%栤ᐮ᎐o๊Լ ᵻ稿〹吚䜭ౣᦤ㤒ࡰὣ㴸慂䩣㈡ᐠ⦓ୂ䣤最丿ˠԜ቉獨ᇇ喯㤿噞`䤖慶棰l䭅㙼㍬⍋϶泧֮扂Ṙ儹桐䃟䃼Ğࢗ拿役䒠ᲆሡ䔣簡㿇巊湟䁽ソ⃕䑖㊈ɠ✀⽀冢笠㶧㚅䬵弪Ö糍䵖澴ীᶐ寣㽓ᮥ喸ខ嚆洸ㇿ䳧䞕䱨Иঌ棹珓厇曮ⶺሣᐡ䴟呉ᣐ䘻牄Ѵݰᙀ۰䠢㛭㰃孒㜡洑假㍍絽伕ᤖ㌾௹坔ᾆ续द౴ພၭ倬珵䃓伾޻➼惙冓沑澮ᆽ㒣&‼灣倾⟔⌳ᰜ㉝㢩凳䐡䓮バ#牾㞬筸䅓㶂抔垹፞愬䳥ᦰ㍴枤óᦠཬ毙叐籡⃯ᲁ㍑㊖䤛᧖₼杢⇿ᰆ㑐矰㜓憆暢䖾怭㰸ഋ槜䣲栏ථ޺ヌ穈㲔文⇭☇ݝ璟㞲㊈獌ᦃ亾ᾮれ楙䧓䤠⯬ⶺ孜⺍矍娛㎮枭䳛ᯔ܌滙睈܇㢁ᮿ筗⛌摻㧸掐䟠ⴙ撡㺇嗧Ǆ堷⮓恻縯ຑᴋ䡜ெ曰⷇ᤎ㦼紼㚓秕焢刣ᠣ倰崇㫖䱅晸ষᬤ䅼櫙縫䈷᜛殾摦ↅ峿䫊ஜᛯ䶮䐱〪塥梫焷埂㯌ᕒ沘㴂q球枖侈䛾㍜梩懳䪽寯ㆻ⽓Ꮚ甜仼㏐❩侳ᣪഌጙ䝅ᩧ岷㲆ⵗ擀ጟᧁ◞䆑伺漃ᆸ纥䖶簽宬ጒ矯䲷塃璀ဢࠗ䝽䋀చֶ㽈㼢䬭›⼂⏞從✛㕱ߎⓤ᪲刿㸚喭㝚㣖沎争翕⾗绠絶ݥ哸Ὥ劧劁實Ǽ㌬淃䓙䷵㝂▢惩ᛋ˄帒Ẳ獅坔沷硌᳂建࿁ஈ庤嵒媿嚖潎尿⸚梭ⲛ〕㿉旲祁॥滣㦛㬨ᑰ澑忋㖡䜦嘆ᅏ㜕᷆毻烬◱⻝ᝐ磐怹㡲ᕔဈ傻⢥䙾摩ᦗጋ䈜䮓ᜪⲈᰚ攛ァ亣䥥⭌䒍糑结㋬㜗綾㬟㖭校圿ⴾ对罛䰮服僕݊ዶㆮ店ᙀĎᢙ㿲掬ቫា⍏广ᑡ䦓猟ď䬣ᭊⷿ⼨㏿㈚昭䩛༈矴㯅科䇜ͤ᭲ඟ汇廏㠞䠽呶❍⼺䆤ẍङ䖼傶ᙠǘ帾宂痥䲪⬶乎⺼㑝㪖扊稗௛杜⾿ᴰЂ畮徫庽ō㟏敒纃桘☉縒獑Ⲏᨘ㎪漵缾潨位ٽ㳞懖塧旌䮴嚡ค徳恲矾䶽仛綹㮋ˑ㇇箦旡左ڪⲼ澭孠浾䓽䲧瞕㘍婷ᯔᅥ喻䯒ᰨ揼巕㛅ỵ煋㞷仍䥿೛䌫猛喿䮾圞⾚幨䀏⧞捑ا椗導㿺珓⁭䚭纘嬛瘌塏ᆰ捾䃋嫝搗չ⭎㦌櫧懕揱ᙳ⺱䍭㙕仵態䆶姍ᵾ簂疂㋻嘉䬾坌㛲履僒籾滽䬧箕皍㋞₝䫲⇐欿篙ⱔ帅㴺緕煽㣶綴፽勔䶆憰瘖㡃圄㦮嶛Ѫ故皋槷㧌⥹擘⶚䬚旕ν⩷ⳙ㍽㟪符䶋㦛჌䍺⑙斜ᬓ㖹ണ窪㓅淛喉㙕歫䧻❍౿䍑媏䝨科猲圄䱊姑㺬権欓᪼皡स嵙⊒Ӹ窹哤㚗䱫珵〠ͩ䣤⑝,㛶䴵Ẓ㱰牵攻㪦㋏烸凕⎆受2ᮣ䛨漥ᬳ单m画橧ⳬ䀧凕‡糨Fᯒ㜁乙ὣ㥄籱主ԉ抍烻䩗䒜✆୨卓䈀˦Ҋ㇜槁墽絗ڌ瞽㢮焳戬࣓とȘ䇜ٜ洤ಠ琡〣ޡ凔⟧⠧䐾䣶ȏàê䩜甘ເ勐奬☣獗冾⠴⸐孪㟶仂ᳺ㛲ት离懆媎ᒻོ䮊⡿䧟ᮥၒ削帳㡬浥㙻Ö皂⳾䀡簭戧䑏࡞ြ溑ࠑആ抄ᮻዡ楯ʢ秓┻砿停偙㜌愥孞ਸ਼旬牠惗ᵀ⋾梥ஞ⠬ⶶᭆᛱະݳ㑶睍橻櫇֎㫾ᗘ琾⬅ಗ࢖➬漮ᡋ㽜淼⡐畷序嫽䷝殆⁀淲塔㞚䆥弩׬技ଠࢱ⎌滽䗚掔拷燩王㜖澑廳㔤瞍䈠㵖Ӂ倢᧚⎈ᔖ淪乜で笯ׂ㚸෍澻◗ƌ份痗ि⣴丟僗㜔ㆊ䋛㷂ዐ㘻ᒖ⎏⋿ҡᮓӻ෕ᯏ㝡瀝廤㭜滥曨ኗᦌ≦稤ಃ砾ⷀ㮻更⫳媬཮羍呛཰䞎ᴡ痒஁༇⇄㬯㝂漃巛㾮愹哻盧猈姻㏟䊓Aা᬴䫅滍姞࣎統即⚗珯ᗹ横枇㳡済㰞㞁溽將㗤恽穛ൡ䌎Ỽ䷐䮅盱ይ㮔皩ǀ䖷㹮繮淛涗᡺䅠ّ䰵⻩䶵⯍ᇽ溕ᯒ㯈罰ݛ洰崎佃䏛枚椂橾¡Ѕʺʅဘ4⸃ṧ㋮ᙢᣜ㒔眉巪छℯ䈫廱๢ᘴͨ䳱复紤ᨨ㺛摑㷟恹瞓浗ɏ㽨瓝涛㴹ᤎ຦្ᔪ塒ᣳ㯈₅Ϫߘま檴㖛砡丌槻緛త⼓ㆢ㯯㙅洴琗㨎灄ເ䬠猎㻻ཽᾇ盿䨅㯣瘹淋嵓㛂䶝塛ᶗ䈌㫿毜㮐漄㸙壱睧䋧徯㰈မ涃攖ⴤ柋⟒獊഑㷔㭍瘮⁝崷㋆棁兛ᮗՃ埿䷑柬❮緲㮸ⵜç宯㑂௽囻疗ᕚ䁟῞Ě㜀㷟ℛ督洓巴ಊ甝搠㠯᠎牢牓㾆⳽練筹↭࿽嵗〠᩶၌⁲ℒ䁬ǴѨ཈ᕀ≠㴆㨣篾堨㸦朜⁀掼ㆋ沟徫ㆦ簝糚堯䐠⿸䂑箍ᛥዡߢཨʁムڈ玍䮫⡆㈼⓼㦲爿㼍ᶣ⃾䀱⁏幔ㆵᬐ❨᜗㶎䷸旝⾆⠼Gࢴ䈇潷尡཈Ꭳ䯰厖媡⤢䂭⾝≂ࡘქ瞱瀔ỏ㠪᳝䵛䐁㨽‧䨩簺式䡟᯾䀻澈䓵ʠ˭槛ሯ␍䒼寗愚漜嵥߻ԇ汏嬰癇ㅣ昶卡䤽摞⫟Ꮫᇹ凤ݔ㙴ᴙ夕ہ桟⚧㻖㵘瑘ᥝ⾈‱偯㻵癓漷奐皁拣憧ᬠڌ勾៕ㄆ懪灣ݚ䃀¯寙ψᚽ僧✮㘡䙞ಗ冢ᇴ␂篡เ䅘㪩ଁ扄㶧捱厍属埖स廪烔䠦⠜Ḥ㵗パ毰㭧挖ㄼⷿ࿞ជӱ✢䝍杲ᵛ媢㮑猫ྞ䳱㤽⢺䅒礉⇪亲䠍㟪ᲈ㪬ׁ旬䵧㴮ᅃᩙ变ᤚ㈖䐥䞯Ⅽ漨ՔĈ‍敀㍧䘍糽戱椋刄ᎰÍ཭θ㬨緰嫣箛挗丿≦៙㸤汉巈叙⇋澼㨀煄氝执⊽Ἴ剘刦䤁㜜积䞸Ⱙ‥䒠罁沚均炗慭㹥並䀿搦Қ䞸A⎠Ԍ౜ࡑ梬㈡⃃㔡怡ļ⨃⏮Ⴄ©˪㷬ཉ渠Ⰰ╯ᢀ啜䪙+E䂍怺仃Ǫ㴂ոᝳ甫嶖Ể⬥拚Ẏἇ⨒怠侥⎎ᴾ㴏䓰֧畡ឌ⠠碑ا໸渕恦眠ⲫǼဖ戴⨠噆ᘿ夼㴩戳㡇〹こ䂯䌲Ӡ2ఠᦀ㈠〠㷸ߞ縻⑕嵗‽䈝ưĿ檤٠㸨⏀㊠⑵ᚗ&‬偟想恽䁠Ŕ٠ð■䡁嬪㩚暙植姧㐑&⚇֢̾Һᩄ᱃Ǯ搡䔦ຜ㘠቗1繶慘䎐֢᷃备孱ᱢ❛亟箌丼炀䲮憌㉆㯡ᾳ禇ৠ㻢浘揞甆⁇厥ါ眠ࢨȉନ焁䖇绯㛀洣ਧᴑ㡙偆杍佛Ḯ㧔୙楔ᅀ矯|洧州吨䈤獥ᆯḸ䜠ઌē䚬䧇匏㍟篝㘠娝➟杳付⋦㱢ʀݥ噇䑮ᎿᲣ䉕䌊ႀ剼ᝲㅔ⅖ᮨ禑櫽擋繮攍焧䀫ᖊӣ௬ᙱ䆨Q㨄瞱権䜷⹏࠽f䄪ᔊ᧣⏣⟲仭ᱺ㦈䢆潳䢷८搣啞㔮㔋⨅厽⟆况ᴠ䎲盉硠㛀卯੾ⓚ媖北橞縛❒䄽ḅ̠̉瀳佣ঠ纽׺ڗ甄ᨈࡰ䂃盥深㽳㟥籫恬獏ᙼ帤氢挌㵧䮠墚㚏䁿ϔʁ樠᜷㞯撌ᗹ֖│ᘇ䯤߶ṸŪ༰ᣰ፠澢冿徤堬䠾Ȑ㐱杗䁭䁱䐲牉汸ᣇ൏⪽╞犙琩◭⑟ࣤŭ⊈尌ઠé䪇埠刿哝টጁᘆ叚坊⿄忻娏泅旋䵈竎ᵿ畘喘㔑⳾䰅ᝍ্ẕ㳲琤ᣳ溷᫏穾哚⪔㌔凥玧❒½ᱹ㳈琉旬翰孏Ƽ泘ੱ២ၓ䮺៎⸲ᵅ嶪瘵毨㼷㷎㹽ᣛ䀯猆ᘏࡘ垌⼜伅ȃǞ篽粽忎Ꮼ⇸⪬ᔘ☑ၩ埽⿊引㺥É拣䋷䫎੾囝䶐㌆◤ᯎ坺⾶尧妦緉纋曷盖♽䳞㪐㬄滩毓㰖⿮岻೚猅琝壃Ю䒵ǚሬ笒刋気垂㬹庁㝱ຖĴ⑷䂗ᰌ緼‥朙姴ゞᝀ潝ƣ㭊筅焻佷嫏ヿ〤⪔┠樜䰉埨漚巭㭲煕挻勷ᵏ壾旝掘㌇燯③㟛⿜岳㧞㛬恓祗㏏๽示嶜㆖䘍氕᭢溙居㺆笉疻糛ㅛ仼䗟ছ箜扏ᯁᮬ盗濯ᨃဍ態壗ዏ惽ᗛ⪓ᜍ㗠殤㝳⺅䄃㥲罕獻拷⍮㫼ⓙ⎞嬆樑䯫枎滌彮᭚瞅竻獻宎㓾硝⧟✒⻸P矵⸫弙㸐ۭ禽涗呁彼≤䀤愵燿ᮠ㟌⾻ỠǾ㤽牻穗甏ㇿ㏟䞖休෪射砊滱彧㻶犉睻嫷㲏۽浟枚㜕樁氋ា湨᱙㭎絭笋浗粽瑿篛Ꭰ漃渂綪▽渧庁㚢=簩罗祚矿䏜ચ܈☐簙砜⺇巣㮾礭歫劗㶎⧼㗚䮕ᬋ෶㯕㟈澓嶍㹹ໝ碻朗劎瞎燻澓熀縝宻坵潅⽟㻊盁獔Ɒ朏班ゞ受冦4お怳⟙ᵥ㤳㳮璧尠爾ʽ爒ઞ缝Ȩ߈㝒传㵩㡶炽祻䀯昏䁜䟚侖Ȇ㗤޼矰㇯᳠秺烽殛冗Ḏ䡞⧘ᐊ䈍܅㰚❩㚈㷰篘狩燛猷侏呝䢟㞗冰栥沎᠏໧吸羛㙍楋䕀哏楾㋘䎝䬗ᘖϽ栥⻐ي煍禧缯ㅏ僿墟㖖✳崓Ⰲ⃍⻦幖䔞癝硧䃷枢堡站ඖ欁嘐⟟瞒⇠㷫㵮狣猻暗ℾ䥜ේ₝Ș渙簑࿆⿫ᴹю禄晧䕗ᮏ᝿桡㰼ⴚ呔㏂䠩仨F㥢䲹沠ी瓯ᦾ㢡↓ᾏ᧶㏷‡瞺≪㧌犙暝䘠⫮▿䱣嚐洚䡗玮棝丣瀉弌獘ڇ兀Oμ᝝ᆔ̜㨚珕借也Ọ糼狙縓嬇቎筟㝘㨨䈠ᰣ➢揋濖怄粨Ⴘᬼ∗┾瓾╽ᤐྜ緾ࠍဓ晾㻍宼௠Ꮻ支悗ᭀ纝ச缃園⯋༹⹕禅㻴ྃ桤ᕸ✾䕼綢ྞ爄᏷䟩᝞ῳ倐庩琳疔੏㘾燼ᗘ䔜ᬀᐈ毺寑ẑ㿤穦縝摧攗倾楞嗘攑嬊現⟂㠛⿽归祛㐿䦴㒨ᨢ剟છ᎛弎␛ጒ佼Ŋ㹦㷑烍癓榱ா絀卙㔔␣᧥嘮俙佑䏁㩌翳沇琇憿喽䚟嚜‱娜⢆柳„渖㮹绳染燏ė䭝ݘບᴘת柃伥⺶㴌缰ә棰㻯松ᮿ᝙ᴛ崜琜瀴ᑘᇁ≎㡔૮璫廇ⲾӾ⽞熪愛䯫梛侈ắ庞᳡瞈᠇綗ฏ㡝糘紙⧨ఏ察ᐅ䂺瀜纠秒བྷ累皧拽ᢝ嘫䘑ᐖ厩睉Ḳ㿄翶簝死䚗䘎嗝㌞จ渌߶⾣煃㺒算愎斐⽏将╞䯙№ഔⰅ瀺侔✃‎㲉筋浓糏㚿ŀ獝ᘢ嘏ᡁ㏃偵Ὸ₊磜㻢҇朰ƿ㫟疚㨢洓䑂柿栓`䀖㰢篓燷將඾ໟ❚㬘㨑㨑栕侧Ὕ㷚缕皓织忏䮾ᷝ埙涕ซ䯠瞺愀⾿䉡㺉Ϩ拷甏੎㷬ȓᣯ䴀$䡟㨤㳁璣㫦ᆚ縑毮௘⺛佱㾭礓礛窻拾䳽厜椖笓ᯱ㟀绋㞢ᴕ‚甡硛敮穟㱀痺媒䬆:⮨⾄⿥㴅㯪眫窓环獑䵡岘圑☔ᐔᒔ⽭⽏Ȥ絅繕盗堗瘾㿾ۜ䔔⤢簩៯₄廘䀟㶍筝煻䕏济⷟殛㜕Ȃᯤ䞪ῆᅏᳶ㩉籛羷沯㊿揝孛ଔျᘍ➹濲張毮纇Ë歓䬏ὀ毜窛⬚ᨌ娆堝濻廫ᴾ粹炋甗䦛盯㍝㭛ᬐ娆ࠖ枻潎庍㰤䏕煙殇䰇积榝㶟㼗䰓篶珞䣇἗ẙ簼㕵抄㸨㏮秼盙娓⬡珽Ꮗ倎⻗Q笒眣絗厗機㙂夘ᙗ犛栳ᐥ⿰!渧㲞甤炏娠懟挿相爞؆搋倈⼢㼼㴩硥穇糗摈䫾⚝㔜㖕䔓఑ី伪㹜㻐篳狇炷呯ϟ壜甛土☁寡俆潦㹶嵲祾瀧笇䭏៏泟⽞窐䈄帐㐝睮㹃Ṯ箓絛橷怏᥿䵜រ甤帉Ⰺ砜栋徚㶎砹瘷筷摿া䒠侚ᬟఅ崂⿠䤆廑绅翕綧樗縏㓞ᮽ澝昝㘀堝瞯濎幪繋卋簋愓绐寀喞ڙ緔昘混濢Ꮒ囼弳嶀絗碘ᯯ೿៽䳿琖Ⱔ㠗栈ė滴众㬾忲ṋ畷猾玝㤞夙؏䟬᠈⏛杶糘籥癇玏䒿呿㍿┛渕冒砜俘佭彄罶硅猬ⵯ沿䵟浼⸟➝Ἑ⠕៥ᾯ㺷徇㦛癃杇斿癿猞洞梭紭刑㯳垟㻧㱴纓琯扷惄傞䴞冦稚樑Ⱏ俕梡㹗㿐䑧珛梇硿䏾椝⚝㚒䰗ဝ堝᭷廍㻾繇癙璿乿姮⿞樟㬓⠍簝᾿⿟怃簦绐缂࢓炏࿡⇟眦म㾛㡗}恸ě籀㸿絸᫓尠ሟ䑼縜庐ထ埱ဆ彄㽾濫窚禇縇䣟㔴Ⱌ玘䒨԰੝倵学ῂ嶩淿翟烃䒗㶟敾⸜ᰖਓ䏭᠎࿇㻽缽絩粇眏榿儾疟犜䤕ᎌቝ俲借㹋幏穆築墿碵孒㯔㯏範㧈傠Ӎ媒㭪㫢䇠ſȿ祰篯ᰒ㯠ـЩ㡿穉祻簕㫿篛礐禛稐窟㢛硟箛碟篝离㮻ࣻ㡪 ܵᣨ揱㧠ڗ宱窕穱簀穴狀ِځピ碰͆⁉ϕ砶筑窌䆐Ԩ㨕稯㪀՟祵硟磶箨ٲ竛筄筨ܰލ穠篟箄禖碝笻㫼稧箝Ƴ㤟硤䃚ʧ硳穻㠼禺ᦳ㣚㩻㢐䃍ʆ䆳㤭㪐䏾㩻㡼篪͖笉㦳㧴穻㫀޾禳㫀ѠµŸѤ䅅ƪϪؘנ$ޘւ঳㰘ߪĎ㤞穻㦚ȽƳ㮐Θܘ֓᥄ࠈй᭄ވ䆤҄Һᡔ䉘ڙ㬟窮硫煌䎦㥴祢磦㫧磗秮硣礙筣磇禔篔礥窎篊窥笎禊碥競㥥篃稺砷簃礷穾稷禷篅箳禅窌碅筞稅竞祳竎㤵秷箞箵禣竵磈ԍ㢈߯穈稠װ߉夨Ԑ֒䇑碕箖磐ԕ竔䆌Ҩځ㎐³嫁ɑ笒㡲⦼؝塼ߊ奂箩祿稂箯㬀ߨࠀܨ秨԰ب竟簉筈޹窟硱礮硻㮈ࠈӣ穻㠪䋩ᦳ㥶ƠH䉕㦳㢹㰈ݤ޲㣘Ӣ㠴ާ礴Ӱس孷㤴烼Ӷ㥐ࠌѿ㩠߯ᬂ޸䋍嫀ܢ㩼ԑ㨒㧠Ѳ߼֨֍礜Ӊ筽磨ܐ穖筛箜ݝ窄磯硹筐Ԣջ㯂һ୰Օ竰ҔᏰӆ̝䧹䌈㰂ӝ㡠ג㧐Ӳ٪۴㯑㬐䊐䉲ܸ硲⤐䅠ˊۭ禢磋礑筧簑硘禋磍̩竘碍穿窯㭿祩硕㬘簍碉稽笱㡚Ĉb㭢䉁ɐ䌂୒ހҐ磎㣿ǻ筵ǩ礍祛祯㯜ђ篽篒ײ窒ߖ箒Тݐչ篵箸䊈ԂЈߺ᫻Јٺ᭸ࠈٛ穻㡶㡄ޔ䉻㥺稸ޮ㮸߀␈ӷ笸ـ稟礘奌䋉Ÿ⇾㯕奆צZᠹ䆔䂊㫤筓空箔䃷wƬǫ௤Zᡎ㨆ҙᨎěɬ㧠Åʦǥ姂᣶گ᥷婧稣筴笣穪穴Ն㩇穎筇竁㠥秣穔҇答۶㭃篔ެ稊筥碃礔Һ礃碷砬ў礳竺硞禳硷禶ٳ禞稵箅穗竃S筎ؾ㣓磡㪾㢓筹硆ڵ䁡㥡㢣砵Ɂ㧻夽Ƈ礦˴䊾ᢖĊ秃笅䊂ݝ婪媊ފՑ㇏笫礲ӑ磊ӏ媢㣆Ϋ磭簐Ы㭞䂞䁫秲޺րպݻ篣㧿笉穈ٟ禜Ѧְۨ֒һ㫦ڝ秺ƚ㪈ܽ㡤䂅箄ק嫀䅘扻㪺妳㫬㣅妳㯾ɢѤ䉄د筆߁秠Ȅޒ㦳㯂䐈֔秘ٸȱ䅁ǘچ㨩ܙ穻㥔篸֣稩ڙ祉ܹթֳָ㢾ࠆԶވݹѶشت׮ڴؑ篙秧祴ڑǪ祣篎ڔ秇硃笎ד碖ć竡Ծ֔ۥ祾窺礷窷祾ԅ碬ٞ窮㡞܌祬ԸӞլՂٓ磁ℑޅ禗礗穌ࠜҚ㯑Ӿ㫌݉嬱礠۝失؁ث私ޕ碏篯ᦵ܆ᤰ箈䏞䍫簃ᥑ砫㩕ӟ㡐簊͋箑硍筦㢋簅㮋碩禶窵㭂砻筜׋㬻稘篻硚޲祜٨ӻ笚Բ篺ս筱ӽ穦֦Ш硑ےֹ窖礒вߒ硕稒֑ݽ宆Ѿ᥉ܶ㮸Ҭ箸ޯ簈܉ӂסØډֳ㰉ф۹֓᫝Ӣ᮹ࠔ᪝؈捉Ү竤זֳ㪐䅠ǮÈ怪г猴Ѯ硎ӧ簎㢞֙筴Շ稙碎ۇ禎߇稔砾ࠎо礥ܾ箔־稷箥Ѿܔجݾڅ竾ݷ筚穬՞ݳ磬۞ۅۣٵ箞҆ąԍࠄ砽ԓ穛㫝姕ۆ竦۪Р㧈劓ߵؤ䏈䃆ɲĈQΎΙ1ߩ棠īղʫѲΫڨֱݨ֚ՒӍӒаגҍӟ种؜ݓްߠ箻㦈ࠚ㭸ۉɂؤઔйҀρ篤Ѥ䇼ᦓ簈؄䌺䣍{䋸㪘މѝԽբ㫂߲ᣣ夗䃰৘ӛ牸ʲͪ㥁秺ȼ㣝ҡ㣹٧ֹ۞㣹ۧթۄظهׂ݀碂ܪւՅ士ҫ֫޲㫁ޓ߁תٳ妇׫ُ㰕礏稢䅕ߏᣕߩ欏笢碕ԭէ㪭׭ձ؀Ұذع碒ّզݑ֟稻ڛӰ姘נڳ她ݧםگ֧磂ܑǂ䅳᭤䉯Ӏϗ礙妣ߒ⤪я碪م嬠ѷх㤀砼ݵٴ狷ޏ稈惮̐ǊԿ窏笿ڱܭٜٺ֭׫㥨԰Ҧ׽筒шْҨ簃㨋ӑࠌؒ؈ٻ㡶䏛Ѥ䁻أݠ 䑤䋀䏖㪲ԟ܁ٲ̝䨆ᧄҶ؉ߞטݠ΄ߺᬄ֑㦳㬺䅒䃚ƎƂ䋤ܺɩ؈憆ީۦƳ㮆㦥㬗室җ㯾Í̝䦗㬰䙰䛁ǂ䂼㰈Ъ祰сխ媀箿؇вԓگ⡲⤿ߖʁ㍩ᦖɷݘ奲Ѳ⬨䔛㩋碢硜ࠋ竭۱׿ع硟ן秋ݟԋןء磦ڟԝ禛߽ԯ嫑ᰈٹѧ؞㥧Ҹ䘪禮Ï׌׏ނ߫੨䛏簇յҁڌ䇸䐿ވ䎾̐䎾Ė䊨䕊寊֩毘䕠ʘ䚑㯕ڶ竨䑺ݫ㡱Ԁӗלחڋ۲箋֗ލڈ䠋ڑӉعׯݯ۸ڢٸͭ塹ے䄞㢰䙠ǂ㬄䠄䛌㣆ـѹӀ˘ۇتߐ䜓礲Ⱈ䘤䟸䔐䐷ܓ߯ᡔ䒺䈈箈䋀ސƤ䉫ۑ㧠Ԕ䙋ٿר䝿ݗۤ䟿竱ڜҗڍҋل䗝碟ԙ㨽ԈѺ᪽җ㨟ԝ޽׽ق֞㢛ׄٽӇ޸䕀ɸ䔵ߌڪ߉宔䘼ᤫ穘䘷۸䁼䖲נءѫ᥀Т竼䑜䑡箟᤬䙗ߨ䓟و䑝筈䜜ۈ䚗֍܋Մ䑌䓓㧑ґմ㭨碢ҽڛ壝ߧםт䜎䇠䕉غȺ䌴䠀䞈䇬碯ָ䖯܂䚄؀䚆Ԙ۩ۀ䠄߰䝰䙕姰䘈技㭰䟄ղ䚄؝㰆ںʕ᭸㮐͂䈸ݒ䖠˒䟒䐼䕰ٙә祮祎ߦ㨹ч篣׎كޙӃܙ߃۔إۃ笥ࠇ笃ܔࠃ؃稖㤳ݥڳ֬ތ竷竞ՅڬӅߞܪ䟧竡㡓ߓ竝硢䐵ߊǶў㤡㪞ٺ禸ݬڞ㢥ߙᮂ䝾稞㩷篚䖡㧬ቡ箴ۓ確䟡㢡ۃŁ㣗ᣎ礉Ј制㦦䔬՞笁簁硎㯇ᨱ㯎㬱㧾ށ㮱㨁穱㤷᫴䟓ѓ㧜䔨䘌ӪӔ䘐䟓㤆䔚䟼䞪فéᢿ݀ߪ޶䞀Ǚ᪜䒟㥗ш䛜߿Ӥ䟍פ䕝硄䒢䟬䜗ܚ㬻Ѥ䎋琈ܩ׹ضՂ䗚䠈օ穻㤸䑤䄘䊶ޘ߲䚚̲䠆֗篹ޣچ䒀箼䗜䙶䠆䓓㬐䗯᣶䟉Ѷ䟶䘉娬㮗㦭竫硋媾䑖䒭ޜ䕲笜䝛簜䕈آ䓬䒜ՑՌֈ䙌䔈䜲ö䂰䛖䇹ᥢ۞ǀɬ㧄е㮄׳ń專׼ᦥ㩡䕴䞑֗᩻㩤߱Јف䚡䝁䒤ߪ̐Ą䓧޶ق䔁䗘䒯熒䒅ٻ㢹㥛ںϒ䎄ц㪱䞱䛄䙐䖬㡱䟮ǂ䐞ۤՎ䖳㣀䖊Iю䝮䜰禖㤂䑮䟝݃،䖁䒌䝌䓢ᦠĩ䑕ݭ㮩Уҗ㦲䜝筴䗎䟇ف߉姱䝪܎䘶䠎䙳奾䟑㤅Ȝ礗㭷ܑ㤉䝨䟷ڤ䞱ӿٱެ䓱ӟլ䑝礢䛬䞖䟒笖䔢㩊ڔ䏢и㦳㢂䊐䌺Ϫ˹ᮄӲ䘈䘈揼ᯱ䒀Ƕ᩻㪰䖗墙䟡䖌䖉٬祝ݠŤԌ䖹ޯҚ䚢ڔ㢰礭篔㮩݌穸١䒙̻Ι©ԣй᣻Ӎᮝڤ䆵䠒ߩ䝏ߎ䝈竕祔䐶䝼䛔䓑稹䐫֚㨪䏿炑䕶䓜䛔䇕䘆᯳ʕ䑿֜䚬䝖䕤䛖䙬䟗ӹ䓞䚦߹䜛笒Ճ嬝䪐㯴↳㫂㯩ۙ祇䅢ހ͛爴䐞䐮䓿ǆی䔝ٯ筽ކ؆ᯩ֊䛑䚼ᡙ嬑䘶݅䕅޸ڌ䑤䋡䝲䟌䚩䞩䚚䊺E䗄ٯ祤ѝ䓍ᣎ䠆߮䔲䑰䗩䘼䙀̼䗥媼䟏۝嬕䘔㦙䠑㮏زӼ䔕䘙ȕ䜖ʕ䚁㎫֥p稉䕼֩檃䗷Ҥ䟲Ֆ䔜䓖䕈䗖䕟۹䛞䞗ߞ䝄䕢䜌ጲ㰙䒃姙䗼䐌ࣽҭ秀̨Η姶䗝䛸Ʌ䑺ᦙʾ⊢ԍ䚵䕆䎄׺箄֑䜈䘤Ы䘩䝫䐿秽՛ׄࠚɋ䑽Ԩ㪣ы䜶䏸ٝ׌䛥䙝䑑䝫ٖ㦽Фл䜋䜰窀㬺䯲Ȼ䓮䛭䐈ڮэ䒌ᰘ㡸׸Ұ䖇ؑ䖮䗀䔛ؿ婚䓐䑙禷㮣䕝墐䓭堫䟣䟼㩃䕕䚌䐃䛘䞠ª㦕䘶竼䛧䘭䙖䛾䛛篾䜦޳䝞䟤䜢䒈䔖䘛窓竧䘽ҡ䝮㮄Ұ̩΄؅ª䌡䟸߱϶㯋䑤䂺Н學㢟ᬫ䒃孶Ȇ̝䐲䞄㫗䓣ߠ䝗篽䒩䓥窂䙵䚣䑣է祣ܚ䗴示䗙ۆ㣴֙݊祪䜥窃Ӕއ磃碔؇礯䚾х笷竊䟺䗅笳ߌ祷禊䑳硅ٳٚ䠊䖿䛳ݯ䓫о礽䚯ͯ筑۷㨬䇓Ҏ䛝孟䛉䟛㨎䑳塇䞁ܰ秌䦾䑟㡾䖹堠⟑笊ޕ׋積稺ۢ磍確׍硗݇䜭䔜ѭ׺Цٛ磭Հ◾䟭ԭ㡽祍޻碀⟇䞭䑹䑏㪖䞇䜞܍ڞ䘗Ѯ䓉Ր䅦ɤ窢ܢ䌡η䑻䄩ϰ▥䕾䞆ޞ䉚˻Ίƙ΄ކ磆΄ܥਭ䐝ם䓀ȓ䞈䍝Յ䠂䓅䕮䞔չ֮䗽䜒䠛䓵䓕笳媠┎䖟䟉䔟䒯᪠⚒㰅ߔ㨔䘒㠸△䅋箠⛋笑祠☕ة秠┋篍第䖤䚘禹䟩笰⟋ճ䟖䝋㩳䝭䔇䑙䘇䙾㯻ط䘝յ䚦㰒䐺ә׳Ք篙٣箠˴Ճߴۊ祔Ӫ䛏䐾ѻڏ䕊䖾ԏ䝅稳եܿ䓥݆䓮㮳۬ݞѿ䗳秞ݗ筿䗺䛐簙Փڢ䐤➚䔡ֱ㍪㰙׊㠦䐧͆䆡ݎ竁㩦䟣筰拈╏硓㢸⚟䖕禈笏ڌ䏻ݨ㥑䔸⑲⡕礊ٸ稊ԕ׸筍笺ص㧸⑀⓾䚀➘磺Ҙ♹䔋ڇ䚰◹䔘⛭䘍ܻ㠽֞䛐䠝窤⑯䞤⑴◣դ◯䑪䑏䞔竃ڇ磏䜔秪䟏䑊䗄◥碄⠔ބ⠏䒊䔿䞳篥ࠅ禿䘊䔼砺䞴⛮磫º䕔⓵箰ⓓࠞޡ笆䕡笡ה✦䞡ۜ▆㯮¨㬇笥ߡى䔧䛝壬➐䑕䒬╘䛸䁕碃䔐ʭ礠⠉䖯⠯碶篔灸窑硠♸✕Ռ⒅窺܋祋ђӯ㯂祟ٞ䗱ݬ䖇䐼⟢⛳䗦Ӽ筲◳䗹碮䜤╙㩼▴ݼ╢➣秼⑃ߔ秴ԙՏ䑥税۪䗏䘾ރڥ؃޾܏䕚簜✄⚊䔢☴✊䒚礴╗礞磼☎Ǧ䗞㤱㤽ˁ䐾穚磴⟬䑒⚵䍺䒚䉞㢖ˁ䗦祸䒇ܧ䓩ڈ✬╱窬⛸䎚⛠ު߶㪯͡䝜䟧䛔䋀ߦ❞䏀ָ◬⛒␺ݸ⛠Ⓦ☭ҹ䝋Ѥ䔍竘ⓛ笢䘌⚛篘⓭䛈ѰԽ㡵䕈➑ӂ䝻䒵䑯گ䘔⒵ކ䗦⑁Ɇ⒲◉䙕䔶䗈勆➖┎ᨙᬗ䎠䕬▩榮◼م㦕Ѹ┆⒒⟢竌☶✒⚌⑭䑞䒇䟛禘♟ؼ⓶◒碼♂╩壙䑤䃨⚻䘇塛ٯ竄䝟˻䑉ǃ孈╶ъ❙ң硤⛎ڙќ⛣祜❪䝏䔊❄▞⠊✾ԃޜ➏䜜◊䔄✬Ѻ⟾պ♅Ӻ⓳غ䝊⟖մ◢➺䠎☉!ߜ䓂♪稦䟔➋墂➞♡ނ⚯禃څ䍫䏖⒌۝奮⛜穵ֲ╃䙀α⛍婻䕪╆␨۸䏱▦⓮➸⠊ѯ䜆❌▒⟸┭䞤䝘Ⓐ➌⛍֖䑶➳䔎⑰➢䟈ժ☒ޚ▥䘞ė䘂ޢޭ䀵䓮䑎䛞ΦǓ䜰▋䠗՝䗘䖎̛䙶Դў╠╊⑵穤⛯䗊⚔♪䒞▊╃笊Ⓞ⒏䒾߄┡╅穥ֺ□☢②┊䕡⑗硢⟺◡☚Ū⟚⑷稆ɁΔ箥⚚⟒箚╺䔗䏾㪓塑❻厥┦Ⓖ䝸䙪壑⑵ј䕱⑧䝑ⓦ☙᦯硟䙑␫㠵⑀㪆ⓒ◮⚑⑎␭ֺј⚹䘉簒⛈䘪❹䞦Ҫ╶➩⒞䛶➏㣢䕉߿䖨♣筥䕝р䔻䘩䓽ӝ䙁䎗䔮䟗䘣稉ڗ䚪䟠䞐ǂ䐌䜾❆秂䋭├筆≓䞠ωը☈拉ژ߉؍⒗㯉הࠆަɬ㡎䖪ƽ╕塄ߪ̕䙒䞈۽Ⓝ䟽⓮䖉◆ݲ⟪̠䠓䘯碍◝➝➾υŮ䖙ȍ孍䚽䓽۩䞈䉼᪍⒀䛚ǆӅ禳㢺Ť㡄֩䛣⟥礝➆Ѻ筸㫝⟃⛃☽⑺ᢃ⠝⑎䟠䒦䋎䝏ў⑚ˤ̘Ĕ䈼ᢵ┚☪䚠І㢵╾㣛琝嫸㣰姿䒯筓⒗䗓⛳⒓✽䘡Ⓐ㬕␴笔ת竊⟡㧳ܙ篊╃׃ܞ⓵竟䛵䔲✕┬┏޲⛔䋳⒃䓅确☵娷禵⟭穠⟒┺ڒ⟠❎✳䘒▌␪⒎⟨֎◟篕⛳䘒٫䘔ݽ䚸䗄ޠ䒩݉☹⚳⑸䒹⟳ⓣњ⑹⒙Ӥ⟯䟞⑔ݜ☙҃ފ☞❚䖏䞃窄⟙☳砢⟺簄➬ٞڴ▢✵磎㥿䝊⛁嫅⒦⛝奾祼䞅␮⟯ᩌ礨䗒䘠⓫秲⑨䖷■▆⑵▴֑┻╎┳䓇䗂箻♕♻⟱ە➘▪▢䐻ܺᦥ┗䑲ķ䔅䟃➁⛂䗼ژӛ琈ڠ䝂Ю䐹␯䒭⛋䘤т䇕ɻӱ䝏⛓宄Цᦃ⚘߉⠈ڒ䞒䞄޼⟾⒪箯䙊╞☛ⓞ☧◞⚎۹♄⛫⑙✞⛄❙␫⑾秙♾ҙ⑷稄△ԙ⚢❡⠙⟬ߧ砯⑥➃㬎Ɨ禳䋿䒷墦碅އ④䗅⟉官ߒ䜖█⠖⒉䓙᭷⠈⚛珢㫩ᦋⓀ߮ƪ΀擷➵⒑⟷╵⛸␶❗⒌⛗◎☰╹䓰撖䙶➗╁✎┖礍㬡ƚͪ✢ࠖ䙗奭⛭⛐┗䛳׏⑏┤␮䗆㢸U㫤ʙ䚛┼䞛♎Ѵٿ▪䛞╫⓹⒧⚞⑧➧✂␺⚃礜⟟☜⟧➺▙◥١☟☙♿䛡❪祥✻㯐枓碱▼䟟䠀昰枦Ⓥ❱❛熀杷焝㰀斪䉬笀旐ژ摲ͥ笋⟬⠋♌☻♎⑰攒⚻⛎⚶╕⟰暘╭䞎┗♙䖕➐晨┭☋䚍◃ٻ㫸㧾◇ۏ܇␬⚛熘杋➧䔷✘攴栘曍姗売⑷✃䗈却攰昋◒⒤擠➑✻♰树⟵◗⛗԰┩╘ِ摄材摩☎♾㭸暐栖㭟}◮º㫆ࠆՒ䄂㡽▒䃖╈刴䍭➩ӗ䓱䙂ׄ朩䙏✄摙ڿ⟮޿┪䘥⠛❤♫❹♜⛈旹②Х؊❟␡▥ܺ▄⒡⚟⓾ظ搴✟⛇⠟▸晢⑸攗▬擅◠搴柫偔敘暴旀望娟䈉婯筱䔵╫Ӣ攎ʸ⒢筒╔柮⚤杵➒⛵┶␩⑕└旰暶❻✜ۻ✗⛐摂Ⓛ☽ߗᮈٲ敩ټ䎈۲柄敋䘯䒽☌枣ۨ杣կ䒼敿➼斢Щ䕼柿⟈晟⑧⟼昺❊䕜旧❺窙♇┟⑬ۺ➿䞢├搥⑵磢Ⓠʹ┗⚼☋儚䓙ځ⟂␪擓祡Ԃ☱✔␲◴䙫塂搵֢枟䟢斱䙂曍奙䆥㮷❕״柯᧺暹㩔攤杔敍篂枰擵☑╘▔曤攌⒩⚎⟤擻♄昘⟦޲敃孲斓᭦擢᯲斓᯦期挀䑭␹ޥ┨札⛋䒛╏֛␼教ڹ⑿⚒晈板❈晼摄┎Մ◜◼教⑜攺⛧⒟⠈晪擞ٺ⚜柷筳Р旅ݢ┾㫢┞Ԭ斲旼篴⟁⛧箊撔⟹☊栁ⓡߪ䗮䌱✺斆䟫僚斿㩱♦⛋⓱☐䏺曍嬏穉┘暌䂎枠䗑⛷⒰柋禰栆┚晀⚔枍笂杤䜔摳䒦攲斦旭䘻د䘭尗ܡ簖簛ژ֦9專آ䄆۪◖⓮旟䔲⤎杮⑃䙺敡ᤡ星䞈䈅ΚƙʄŚȍ妎書䅡枫ۡ昸税朰摌⚚曔晗➤斂擎❰杤撗✪⠌◕◾枈䘻֜祹٬摮䝬望状߬枸㡮䕌暆Ҍ晻㬕䛘摲ė䜿☄朦╉䛝奁擡旡摱▅╎東⠑敠Á暣Ǜ壸ƞ㡁望孩旚枆♵▚朾暂朚撽箾枔晾栂昔旈䖖䜲敄杢䗷媏♔Ұ䟩✌摒晻㫪䆩ܞ旐䠞摋┲⬓䒴暡敏審斄㩿姢晜㯙旁曂敉斁斤撾柌▾杀⚉断䞉松斗☬杦׻╩嬺ЗՁ䏆枑ۭ❒旼䋪䏂䎄ܺƚ㦸Ŗ⛹栄朑攲⨅㡺枈⠄㩿嫿㭆秧䕑⛔䄜硉旷☾杉攑◌╿ԥ斻␦朩➶✦摥暦朖来昻҇ᡂ䊾➶撨攅攑昲┲⥵昵曀攈♀ŵ柑㠱䞵搫㧰╭筵搾數┾柵撻ⓗ┻碥斳䕾暩╾栉昢Ճ婆枨ς䠔᤽斪½攭攇★柫偍摯ᠷ⒩攅⛔䋽旱⑲ϻҙ斯⩕ج⛬⟁朤暁暋箁搥晕昚撉擕旘❭䜍斥栍曑ړ稬☤➕⟲ᠽ䜎䅅敍❝䠕昉⒯䘒䜆搪䗨望☶斫╈摼朧▶擫✊晶晙⚜ⓟ♜时昈摪斟➡┸擖斳䇇⛪暇╊斖擊晁╥杓♢䘢昧䒺攴犝晢䞭昷③昫㫝昬⚓㡲ì⛩斫斠䓁➝攙暰旵柔摤撍枭֍昜䘱晭䒕曾斕撲旚㡦栖数☸ࠍ䗢䙅敒擃斔䖭⟃斑栌撴ރ柒撙碪䚼柼Ⓐ攳攔⠒暮斳敟❶撪攈摥߶曳旜敪朿䜢⑳֜暸暴⛓撪䝊杵礖斓曓۸散䔲⯞䌲⟽曐ڌ䋇栞ځㅻ燭柩欇柊奅Ņᡵ奧䂸ǀ䉫ᮽ孿᩽婑〫ᬚ̇曑㎬ᧁ凥Ϳ姾᪚˙愷᧹旈⑵ᠷ敦⛔䌇旛嬀㤀攃䞨䖩棗攏ᥦΨ◁㤷暪˙憷攟᧥ʮޮԵׂ᦯斷㥄䁪ĺ᩟嬅ᡬÜ䅇擸䞊㫾ᦙᩝ晀Ư替㥺㧓士擮ο攏ᩏ擠nӂ᥮ݿ攙ɯ旫ᤊ堺ᣄ䈏服᫃ş朗敭板杜㡑⓫曁ˑ▫㡯政ϣɷ撟暗栔♫匠ᜯ͎无ᛍ媠ϝ摲⭀ᔴ㭓ᢏ敩墰㤮˲㧏ڮ㡵ᧀᝎ暠ʁ㎈䃀ᖩ檰ᗁ旅ª䍴䃅͚Ւ䆺Ƙ塿ᮽ孙䮏㧩墰㭟ᢿ宰Ŏ᮳椠ᯝ榒椏桛椞⬜揵掕䊐媭奴૞䂅塒ᨖ㢘槆⬪᭠ᒵᮺ㦟摰ᝎ枈䂰ᚰᓫ昸厝数ᑂ䎀˰ᛐ㡐ᖊ字枀Ϯʐ䏤ª㤖䁷栊ᣐᝨ秐ᜃ墐ᗮ᥸∸偗攐ᘷ椻毓䉨䬨ᓾ⊨៶hΨᙛ牨ᗅ䔉㡑⎫⮖宂⥇曪㭈ᓈ᝱☸劁〠±琅₸ሷ㐶䞢琴泹栴珻ಹⓚ䰵怣䰴嚣缡ᦺ㨸氷ઙ擹猦傸䉺矈䀠ሴ尷婹ⴈ⁢₋䓡寺硡猢唤I㼪桢纁户㰱⨪塻Щ५嘹㡚䈵搵ᄸᐴ岹ᐵ撹⨵စ䪆㙠ሶバ Բ૧吶ੲைଔ઀Rବ੘䵡ₒ଒ୌ૒ୀୗ獸஍䍺ू°䱊ఇౠ6ஃ᳢஀㌙猘ᵂ੆ஶட父୐夰õಅ狾ગ䶚挠⃂ւ䃄泠_ß᷌䱁剮ਤ䲍巷猍嶦爲洪₄屆୞ମ˾ଛജ䲱ଶ੉ᕱ௵ⷞ૑⃒஭డડமય⇡௿獁૎狱ಁଁધɑட獱୐声ñ沅琉ગ䶭ග䇆沙䴄涜䂸⒛ʂ ⎺Ⅴ◙੥泷物୘હ୸她ଽනㆽാႳ൫焽硳ೡჽãǍ䳐ⳛ灡ᅹ୹卍砣ി⃚慬؄ôⵠ呂ƥ琢䅺ᦕÒ䁸ࢭŽ磭Dƌ䱄ś䶦ⴛ䶂Ĕⳤⱺ憈㴰䀰ᶦᔭ૳౸ဳ೑ৠ₈攠⇉瓨M஖᷍ஒ䶍૘ኟ‽ઽ੤ⱽ୰䁨Î技ฅÝ੉↎ంᵴ渞氣汊䲹଱હஷ䷮䷯⍋勗䴌擥嶋崣ƣ䍸䳇⃜䆘疲Uᶱ䳬ǎ䄞ૅ䶋఻૧»஭౧œ↦淠䆈䅊ǮૌႷ䷯ᓇ㘅勥೫૓୅椧૆୥獇୘˞䓨૴⠫׵ⶭ൹⁑ӌ䳮੬⧙ର䰼ୀ୩ડ㍬Ɒn泏ቆଷட珛Ԝ䷸$牏ஹ੼摷ஈ絮ர䱗ଘ÷ி䲳爯ન⃟珏଱௏୘Њႅ爳⃞Ხ⇹Ȇ䳗珜䃗ઉ没⁆Ŏ䂿ૠ䰛௴籠䉬磋浟䄢⅀䬠೼஠ో㑾ᕙ璭咣ੵₕ䰰ⰳ⃍稍祛䁄Ȁơ⃿䁷洨糁ଘᱏ䃟爠䬱ਠ䨧猣§吇ఇ䷁β崠䫏䳹`䪚㠻͎䆐଩泀\"⁊䱘䭸䮟狤䨥䎚牛ᲅ珄䮓ᱡ㵋犘䫄淥୊Y䴎⅗଀䮝Ą䩎৥઒ᦝய悅ઉᄅଠ惚愵੏Őⲹն烵ਫe∉䁄Õ௃熕ఄ慝ભ௙啭੸っଯ䃣஢抟ℍૃఓ䴽஽ஂŽਲ਼੝ଜ味ௐ౐∔䩆ምૼ䮐䰂䆫ţઍଜ䩄ǃઢ䩢䯽ଦ嵹㑂䬧䲳犅d䭅槔䬱௔䰂ਢ䶧玜⋴⤂ૢ下䈬岔ொℸ௕Ⲫ̠䆋牝Ê䪲妿塵䰫疷䒊琨慜ାⷜટ惤ૂ汄క惄੢ఎ᢬ⱊ䶲ட狺䭶洆૪䬫ઽ㍊㨆䪌ュ嶊䭲ఊ䪬ఝ掺䭢⵺䪪䂊ଌ඘૗疒Ԉ擜ச悜ଣĜ஦䨢୦䪢੭ᷦ䩠奆䭅梾ஷ㉶䭶氠,㍰猪㍱潪梪投Ὣ彫㽫洍奜䥬渌Დ␡ɪᐍ圼䆠ê㽪厫᎓ル㽫᡹甠映昡્䝁䀲橈⣪棪ᑁ尓ࠡᛁ檍壪攌ᨓ㙀䓫䣪䊭叴ᣪ䖪壪ᓪ‡୭䠠㻠䒵ʭ䓫ࢫ䳫擫䤠涃䉠倡㖫ᓫр␒㓪ᳪ繠峪㳪瓪磫䀡೫猉ʭ˫审䋪Ⳬ䀒勫ᳪ幡㖫泪嚼ᠠ㳫䒬哪䭫ᭀ勫⫪⋫瓫拫ӫ⤡䤡㫪狫䯒㫪㪼櫫⮌勪恱櫪᝭᫫糫班囫礰竪拪ዪ䕘仪๰⋪嶭䠒ừᄑ䫪繭囫㦭᰼䫫棪糪ᕫ໪䛪硣䇫峪䒡竪滫狥ǫƭ禬廪洙狫ᇪ䇫䧪囪断⇫ᣫ໫姫㣪㹪䠠ӫ⾌冭⛫味◫᡹犡夡ᶡ絀ᠠੀ䩁㳫㧫ᕘ嗪㗫䈡痫㇫⻫檌ⷪ最淫ੀ旫䠓巫㗫淫ᗪ䘠̀偸溁濡淫෫哫班犡⏫瀡揫Ղ瀠叫⋫ת೪巫珪瀡௫ⱬ⯫廫匫㙀珪揫،䯫䏪繭߫瀠只᫪懫⟣㏫ᯪ⯪燪ᯪ́㯫⧫䯓柫䯪緫ᡸສ㧪㏫ᕘ忪׫呀太䒴翫∽呲快Ύ忪嫫㙁ठᷪ毪ᱬ䁋緫篫ⵁ偋ᡸ䅪၊໫ᕙ⡋翫溠䶪䒵ᡊ⁋䠓⡊⡊桋懪ᡊおJ㡋猉焠ࡋ⌒呋ᡸ楠ಪ盫埫嗃ᭁ瑊摋溡䗪䒵ⱋ耍ࡋࠡⱋ❬届埪䷪㝬屋⯪J᱋猈㈠≊篫⌓ቋ㱠撢校䑊㟪氢੊塊ᚡ犠ᐠ佀唠㱪琠唡ᨠ唠አᲠ没烠೼⩋硊㱋㗽⮌無ఽㄡડ䰽叫။ⵀ噋ठ㙊癋≋狥㓪䘠䒠䴠䒡粠䒡׬㚠告㚡夠䒠䢜䒡ᤠ䒠 剤䃄๤䁘敀&d䃙d䁆d䃄䁤䀠ª≠缀ဠ圵栵᭠㪠≠ 㕂⁺㍂‹ᮙᭂ⁾⁵ಙ㩇ષଊ૩峺䫻૵孌㜡瞛ଔ૭䠶䫒㢚㋬䃞䡲悁⡂†答㭆ᙎ桳恂₍ᒰ㬠䡢䞗ጫ恎偂⁠⡂‹げ㢁瀻x猔獅佻⢻⁝Á䡄䜽㝶䫓૱㳮䫚ᓍ恈ࣄ桟条િ独粳䬋ܹ悗⤎䪰(䬛恂ₘ䁘⤏࠹ぴ䂇抻₏ࡣ䌨䫝墻 䪠䡴䂙᲻‽D厄䫚㑼䁛…犰₈悊䪡㴋䫓䬚䬙ᶕࠥၳ䫻䬃䬔⬒ࣥଆଆᔋ䫡愛䫧䫠倶悇䫷䫻r⬏䬈Ⴐo䫆⠠䠿䫨䪻瀠筠⫣䎀⫔䡆嬼䫄厍恈倨⫎⢜壤䬈⫣怡⪻⁘⪴匡⪽䫤⬌⫡愉૩峔⫊‼⪬㣟勢孎ዢ㹆⼴ސ答ܳ㭡䍝糩箙ㆁ灹⬙ᴡトᣤÀ̛䍵⫹ၑམ硠壸⌋ᮑ䴃坃⭟琬㭷枔制劫ん⪯⁍⁏⁾࠯灻‡ူ䋦㋉碷࠽❨厅塟⪻怠檻⁼䁥″r䫯⪰檿⬈⡽䝨ဿぼ䀶䁔㌘欏⫐欄檿嬱挌ጬ⎙ㄳ⪴⪯䞓⬇䝷À˷Ĕ̅ޓ⤋⬛⳻⪿᭘㳧⫷沇⫢䞑䑗⫻ ⬀櫌櫿⫫⡨櫻⁀櫪ᢎ欈⡾櫦⍴檸櫘櫎櫰櫿⪼欂᝔欓⁏⫉櫄檱㍼櫽⬈㊾䡨㔂櫑畭欄㌑欅⫧㋝欕⮂䜺欙洚檴䢺
... [46133 more characters cut, run the example to see the whole response]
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
{"type":"response-file-analysis","format":"json","id":"1","results":{"parse":{"files":[{"parsed":"[1,1,1,6,7,0,\"expr\",false,\"x <- 1\"],[1,1,1,1,1,3,\"SYMBOL\",true,\"x\"],[1,1,1,1,3,7,\"expr\",false,\"x\"],[1,3,1,4,2,7,\"LEFT_ASSIGN\",true,\"<-\"],[1,6,1,6,4,5,\"NUM_CONST\",true,\"1\"],[1,6,1,6,5,7,\"expr\",false,\"1\"],[2,1,2,5,16,0,\"expr\",false,\"x + 1\"],[2,1,2,1,10,12,\"SYMBOL\",true,\"x\"],[2,1,2,1,12,16,\"expr\",false,\"x\"],[2,3,2,3,11,16,\"'+'\",true,\"+\"],[2,5,2,5,13,14,\"NUM_CONST\",true,\"1\"],[2,5,2,5,14,16,\"expr\",false,\"1\"]","filePath":"/tmp/tmp-3970497-FGFRsHmla6wv-.R"}],".meta":{}},"normalize":{"ast":{"type":"RProject","files":[{"root":{"type":"RExpressionList","children":[{"type":"RBinaryOp","location":[1,3,1,4],"lhs":{"type":"RSymbol","location":[1,1,1,1],"content":"x","lexeme":"x","info":{"fullRange":[1,1,1,1],"adToks":[],"id":0,"parent":2,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-3970497-FGFRsHmla6wv-.R"}},"rhs":{"location":[1,6,1,6],"lexeme":"1","info":{"fullRange":[1,6,1,6],"adToks":[],"id":1,"parent":2,"role":"bin-r","index":1,"nest":0,"file":"/tmp/tmp-3970497-FGFRsHmla6wv-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,1,1,6],"adToks":[],"id":2,"parent":6,"nest":0,"file":"/tmp/tmp-3970497-FGFRsHmla6wv-.R","index":0,"role":"el-c"}},{"type":"RBinaryOp","location":[2,3,2,3],"lhs":{"type":"RSymbol","location":[2,1,2,1],"content":"x","lexeme":"x","info":{"fullRange":[2,1,2,1],"adToks":[],"id":3,"parent":5,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-3970497-FGFRsHmla6wv-.R"}},"rhs":{"location":[2,5,2,5],"lexeme":"1","info":{"fullRange":[2,5,2,5],"adToks":[],"id":4,"parent":5,"role":"bin-r","index":1,"nest":0,"file":"/tmp/tmp-3970497-FGFRsHmla6wv-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"operator":"+","lexeme":"+","info":{"fullRange":[2,1,2,5],"adToks":[],"id":5,"parent":6,"nest":0,"file":"/tmp/tmp-3970497-FGFRsHmla6wv-.R","index":1,"role":"el-c"}}],"info":{"adToks":[],"id":6,"nest":0,"file":"/tmp/tmp-3970497-FGFRsHmla6wv-.R","role":"root","index":0}},"filePath":"/tmp/tmp-3970497-FGFRsHmla6wv-.R"}],"info":{"id":7}},".meta":{}},"dataflow":{"unknownReferences":[],"in":[{"nodeId":2,"name":"<-","type":2},{"nodeId":5,"name":"+","type":2}],"out":[{"nodeId":0,"name":"x","type":4,"definedAt":2,"value":[1]}],"environment":{"level":0,"current":{"id":1528,"parent":"<BuiltInEnvironment>","memory":[["x",[{"nodeId":0,"name":"x","type":4,"definedAt":2,"value":[1]}]],["#sink:output",[{"nodeId":5,"name":"#sink:output","type":4,"definedAt":5,"cds":[]}]]],"globalEnv":true}},"graph":{"rootVertices":[1,0,2,3,4,5],"vertexInformation":[[1,{"tag":"value","id":1}],[0,{"tag":"vdef","id":0,"source":[1]}],[2,{"tag":"fcall","id":2,"name":"<-","onlyBuiltin":true,"args":[{"nodeId":0,"type":32},{"nodeId":1,"type":32}],"origin":["builtin:assign"]}],[3,{"tag":"use","id":3}],[4,{"tag":"value","id":4}],[5,{"tag":"fcall","id":5,"name":"+","onlyBuiltin":true,"args":[{"nodeId":3,"type":32},{"nodeId":4,"type":32}],"origin":["builtin:d"]}]],"edgeInformation":[[2,[[1,{"types":65}],[0,{"types":72}],["built-in:<-",{"types":5}],[3,{"types":4096}]]],[1,[[0,{"types":4096}]]],[0,[[2,{"types":4098}],[1,{"types":2}]]],[5,[[3,{"types":65}],[4,{"types":65}],["built-in:+",{"types":5}]]],[3,[[0,{"types":1}],[4,{"types":4096}]]],[4,[[5,{"types":4096}]]]],"_unknownSideEffects":[],"_ambientAccess":[[5,{"reads":["#options","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}]]},"entryPoint":2,"cfgEntry":1,"exitPoints":[{"type":0,"nodeId":5}],"hooks":[],".meta":{}}}}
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
{"type":"response-slice","id":"2","results":{"slice":{"timesHitThreshold":0,"result":[3,0,2,1],"slicedFor":[3,3],"freeNames":[],".meta":{}},"reconstruct":{"code":"x <- 1\nx","files":[{"path":"/tmp/tmp-3970497-FGFRsHmla6wv-.R","code":"x <- 1\nx"}],"linesWithAutoSelected":0,".meta":{}}}}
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
{"type":"response-file-analysis","format":"json","id":"1","results":{"parse":{"files":[{"parsed":"[1,1,1,15,10,0,\"expr\",false,\"library(ggplot)\"],[1,1,1,7,1,3,\"SYMBOL_FUNCTION_CALL\",true,\"library\"],[1,1,1,7,3,10,\"expr\",false,\"library\"],[1,8,1,8,2,10,\"'('\",true,\"(\"],[1,9,1,14,4,6,\"SYMBOL\",true,\"ggplot\"],[1,9,1,14,6,10,\"expr\",false,\"ggplot\"],[1,15,1,15,5,10,\"')'\",true,\")\"],[2,1,2,14,23,0,\"expr\",false,\"library(dplyr)\"],[2,1,2,7,14,16,\"SYMBOL_FUNCTION_CALL\",true,\"library\"],[2,1,2,7,16,23,\"expr\",false,\"library\"],[2,8,2,8,15,23,\"'('\",true,\"(\"],[2,9,2,13,17,19,\"SYMBOL\",true,\"dplyr\"],[2,9,2,13,19,23,\"expr\",false,\"dplyr\"],[2,14,2,14,18,23,\"')'\",true,\")\"],[3,1,3,14,36,0,\"expr\",false,\"library(readr)\"],[3,1,3,7,27,29,\"SYMBOL_FUNCTION_CALL\",true,\"library\"],[3,1,3,7,29,36,\"expr\",false,\"library\"],[3,8,3,8,28,36,\"'('\",true,\"(\"],[3,9,3,13,30,32,\"SYMBOL\",true,\"readr\"],[3,9,3,13,32,36,\"expr\",false,\"readr\"],[3,14,3,14,31,36,\"')'\",true,\")\"],[5,1,5,25,42,-59,\"COMMENT\",true,\"# read data with read_csv\"],[6,1,6,28,59,0,\"expr\",false,\"data <- read_csv('data.csv')\"],[6,1,6,4,45,47,\"SYMBOL\",true,\"data\"],[6,1,6,4,47,59,\"expr\",false,\"data\"],[6,6,6,7,46,59,\"LEFT_ASSIGN\",true,\"<-\"],[6,9,6,28,57,59,\"expr\",false,\"read_csv('data.csv')\"],[6,9,6,16,48,50,\"SYMBOL_FUNCTION_CALL\",true,\"read_csv\"],[6,9,6,16,50,57,\"expr\",false,\"read_csv\"],[6,17,6,17,49,57,\"'('\",true,\"(\"],[6,18,6,27,51,53,\"STR_CONST\",true,\"'data.csv'\"],[6,18,6,27,53,57,\"expr\",false,\"'data.csv'\"],[6,28,6,28,52,57,\"')'\",true,\")\"],[7,1,7,30,76,0,\"expr\",false,\"data2 <- read_csv('data2.csv')\"],[7,1,7,5,62,64,\"SYMBOL\",true,\"data2\"],[7,1,7,5,64,76,\"expr\",false,\"data2\"],[7,7,7,8,63,76,\"LEFT_ASSIGN\",true,\"<-\"],[7,10,7,30,74,76,\"expr\",false,\"read_csv('data2.csv')\"],[7,10,7,17,65,67,\"SYMBOL_FUNCTION_CALL\",true,\"read_csv\"],[7,10,7,17,67,74,\"expr\",false,\"read_csv\"],[7,18,7,18,66,74,\"'('\",true,\"(\"],[7,19,7,29,68,70,\"STR_CONST\",true,\"'data2.csv'\"],[7,19,7,29,70,74,\"expr\",false,\"'data2.csv'\"],[7,30,7,30,69,74,\"')'\",true,\")\"],[9,1,9,17,98,0,\"expr\",false,\"m <- mean(data$x)\"],[9,1,9,1,81,83,\"SYMBOL\",true,\"m\"],[9,1,9,1,83,98,\"expr\",false,\"m\"],[9,3,9,4,82,98,\"LEFT_ASSIGN\",true,\"<-\"],[9,6,9,17,96,98,\"expr\",false,\"mean(data$x)\"],[9,6,9,9,84,86,\"SYMBOL_FUNCTION_CALL\",true,\"mean\"],[9,6,9,9,86,96,\"expr\",false,\"mean\"],[9,10,9,10,85,96,\"'('\",true,\"(\"],[9,11,9,16,91,96,\"expr\",false,\"data$x\"],[9,11,9,14,87,89,\"SYMBOL\",true,\"data\"],[9,11,9,14,89,91,\"expr\",false,\"data\"],[9,15,9,15,88,91,\"'$'\",true,\"$\"],[9,16,9,16,90,91,\"SYMBOL\",true,\"x\"],[9,17,9,17,92,96,\"')'\",true,\")\"],[10,1,10,8,110,0,\"expr\",false,\"print(m)\"],[10,1,10,5,101,103,\"SYMBOL_FUNCTION_CALL\",true,\"print\"],[10,1,10,5,103,110,\"expr\",false,\"print\"],[10,6,10,6,102,110,\"'('\",true,\"(\"],[10,7,10,7,104,106,\"SYMBOL\",true,\"m\"],[10,7,10,7,106,110,\"expr\",false,\"m\"],[10,8,10,8,105,110,\"')'\",true,\")\"],[12,1,14,20,158,0,\"expr\",false,\"data %>%\\n\\tggplot(aes(x = x, y = y)) +\\n\\tgeom_point()\"],[12,1,13,33,149,158,\"expr\",false,\"data %>%\\n\\tggplot(aes(x = x, y = y))\"],[12,1,12,4,116,118,\"SYMBOL\",true,\"data\"],[12,1,12,4,118,149,\"expr\",false,\"data\"],[12,6,12,8,117,149,\"SPECIAL\",true,\"%>%\"],[13,9,13,33,147,149,\"expr\",false,\"ggplot(aes(x = x, y = y))\"],[13,9,13,14,120,122,\"SYMBOL_FUNCTION_CALL\",true,\"ggplot\"],[13,9,13,14,122,147,\"expr\",false,\"ggplot\"],[13,15,13,15,121,147,\"'('\",true,\"(\"],[13,16,13,32,142,147,\"expr\",false,\"aes(x = x, y = y)\"],[13,16,13,18,123,125,\"SYMBOL_FUNCTION_CALL\",true,\"aes\"],[13,16,13,18,125,142,\"expr\",false,\"aes\"],[13,19,13,19,124,142,\"'('\",true,\"(\"],[13,20,13,20,126,142,\"SYMBOL_SUB\",true,\"x\"],[13,22,13,22,127,142,\"EQ_SUB\",true,\"=\"],[13,24,13,24,128,130,\"SYMBOL\",true,\"x\"],[13,24,13,24,130,142,\"expr\",false,\"x\"],[13,25,13,25,129,142,\"','\",true,\",\"],[13,27,13,27,134,142,\"SYMBOL_SUB\",true,\"y\"],[13,29,13,29,135,142,\"EQ_SUB\",true,\"=\"],[13,31,13,31,136,138,\"SYMBOL\",true,\"y\"],[13,31,13,31,138,142,\"expr\",false,\"y\"],[13,32,13,32,137,142,\"')'\",true,\")\"],[13,33,13,33,143,147,\"')'\",true,\")\"],[13,35,13,35,148,158,\"'+'\",true,\"+\"],[14,9,14,20,156,158,\"expr\",false,\"geom_point()\"],[14,9,14,18,151,153,\"SYMBOL_FUNCTION_CALL\",true,\"geom_point\"],[14,9,14,18,153,156,\"expr\",false,\"geom_point\"],[14,19,14,19,152,156,\"'('\",true,\"(\"],[14,20,14,20,154,156,\"')'\",true,\")\"],[16,1,16,22,184,0,\"expr\",false,\"plot(data2$x, data2$y)\"],[16,1,16,4,163,165,\"SYMBOL_FUNCTION_CALL\",true,\"plot\"],[16,1,16,4,165,184,\"expr\",false,\"plot\"],[16,5,16,5,164,184,\"'('\",true,\"(\"],[16,6,16,12,170,184,\"expr\",false,\"data2$x\"],[16,6,16,10,166,168,\"SYMBOL\",true,\"data2\"],[16,6,16,10,168,170,\"expr\",false,\"data2\"],[16,11,16,11,167,170,\"'$'\",true,\"$\"],[16,12,16,12,169,170,\"SYMBOL\",true,\"x\"],[16,13,16,13,171,184,\"','\",true,\",\"],[16,15,16,21,179,184,\"expr\",false,\"data2$y\"],[16,15,16,19,175,177,\"SYMBOL\",true,\"data2\"],[16,15,16,19,177,179,\"expr\",false,\"data2\"],[16,20,16,20,176,179,\"'$'\",true,\"$\"],[16,21,16,21,178,179,\"SYMBOL\",true,\"y\"],[16,22,16,22,180,184,\"')'\",true,\")\"],[17,1,17,24,209,0,\"expr\",false,\"points(data2$x, data2$y)\"],[17,1,17,6,188,190,\"SYMBOL_FUNCTION_CALL\",true,\"points\"],[17,1,17,6,190,209,\"expr\",false,\"points\"],[17,7,17,7,189,209,\"'('\",true,\"(\"],[17,8,17,14,195,209,\"expr\",false,\"data2$x\"],[17,8,17,12,191,193,\"SYMBOL\",true,\"data2\"],[17,8,17,12,193,195,\"expr\",false,\"data2\"],[17,13,17,13,192,195,\"'$'\",true,\"$\"],[17,14,17,14,194,195,\"SYMBOL\",true,\"x\"],[17,15,17,15,196,209,\"','\",true,\",\"],[17,17,17,23,204,209,\"expr\",false,\"data2$y\"],[17,17,17,21,200,202,\"SYMBOL\",true,\"data2\"],[17,17,17,21,202,204,\"expr\",false,\"data2\"],[17,22,17,22,201,204,\"'$'\",true,\"$\"],[17,23,17,23,203,204,\"SYMBOL\",true,\"y\"],[17,24,17,24,205,209,\"')'\",true,\")\"],[19,1,19,20,235,0,\"expr\",false,\"print(mean(data2$k))\"],[19,1,19,5,215,217,\"SYMBOL_FUNCTION_CALL\",true,\"print\"],[19,1,19,5,217,235,\"expr\",false,\"print\"],[19,6,19,6,216,235,\"'('\",true,\"(\"],[19,7,19,19,230,235,\"expr\",false,\"mean(data2$k)\"],[19,7,19,10,218,220,\"SYMBOL_FUNCTION_CALL\",true,\"mean\"],[19,7,19,10,220,230,\"expr\",false,\"mean\"],[19,11,19,11,219,230,\"'('\",true,\"(\"],[19,12,19,18,225,230,\"expr\",false,\"data2$k\"],[19,12,19,16,221,223,\"SYMBOL\",true,\"data2\"],[19,12,19,16,223,225,\"expr\",false,\"data2\"],[19,17,19,17,222,225,\"'$'\",true,\"$\"],[19,18,19,18,224,225,\"SYMBOL\",true,\"k\"],[19,19,19,19,226,230,\"')'\",true,\")\"],[19,20,19,20,231,235,\"')'\",true,\")\"]","filePath":"/tmp/tmp-3970497-qHxBVSI0U6ej-.R"}],".meta":{}},"normalize":{"ast":{"type":"RProject","files":[{"root":{"type":"RExpressionList","children":[{"type":"RFunctionCall","named":true,"location":[1,1,1,7],"lexeme":"library","functionName":{"type":"RSymbol","location":[1,1,1,7],"content":"library","lexeme":"library","info":{"fullRange":[1,1,1,15],"adToks":[],"id":0,"parent":3,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-3970497-qHxBVSI0U6ej-.R"}},"arguments":[{"type":"RArgument","location":[1,9,1,14],"lexeme":"ggplot","value":{"type":"RSymbol","location":[1,9,1,14],"content":"ggplot","lexeme":"ggplot","info":{"fullRange":[1,9,1,14],"adToks":[],"id":1,"parent":2,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-3970497-qHxBVSI0U6ej-.R"}},"info":{"fullRange":[1,9,1,14],"adToks":[],"id":2,"parent":3,"nest":0,"file":"/tmp/tmp-3970497-qHxBVSI0U6ej-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[1,1,1,15],"adToks":[],"id":3,"parent":90,"nest":0,"file":"/tmp/tmp-3970497-qHxBVSI0U6ej-.R","index":0,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[2,1,2,7],"lexeme":"library","functionName":{"type":"RSymbol","location":[2,1,2,7],"content":"library","lexeme":"library","info":{"fullRange":[2,1,2,14],"adToks":[],"id":4,"parent":7,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-3970497-qHxBVSI0U6ej-.R"}},"arguments":[{"type":"RArgument","location":[2,9,2,13],"lexeme":"dplyr","value":{"type":"RSymbol","location":[2,9,2,13],"content":"dplyr","lexeme":"dplyr","info":{"fullRange":[2,9,2,13],"adToks":[],"id":5,"parent":6,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-3970497-qHxBVSI0U6ej-.R"}},"info":{"fullRange":[2,9,2,13],"adToks":[],"id":6,"parent":7,"nest":0,"file":"/tmp/tmp-3970497-qHxBVSI0U6ej-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[2,1,2,14],"adToks":[],"id":7,"parent":90,"nest":0,"file":"/tmp/tmp-3970497-qHxBVSI0U6ej-.R","index":1,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[3,1,3,7],"lexeme":"library","functionName":{"type":"RSymbol","location":[3,1,3,7],"content":"library","lexeme":"library","info":{"fullRange":[3,1,3,14],"adToks":[],"id":8,"parent":11,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-3970497-qHxBVSI0U6ej-.R"}},"arguments":[{"type":"RArgument","location":[3,9,3,13],"lexeme":"readr","value":{"type":"RSymbol","location":[3,9,3,13],"content":"readr","lexeme":"readr","info":{"fullRange":[3,9,3,13],"adToks":[],"id":9,"parent":10,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-3970497-qHxBVSI0U6ej-.R"}},"info":{"fullRange":[3,9,3,13],"adToks":[],"id":10,"parent":11,"nest":0,"file":"/tmp/tmp-3970497-qHxBVSI0U6ej-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[3,1,3,14],"adToks":[],"id":11,"parent":90,"nest":0,"file":"/tmp/tmp-3970497-qHxBVSI0U6ej-.R","index":2,"role":"el-c"}},{"type":"RBinaryOp","location":[6,6,6,7],"lhs":{"type":"RSymbol","location":[6,1,6,4],"content":"data","lexeme":"data","info":{"fullRange":[6,1,6,4],"adToks":[],"id":12,"parent":17,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-3970497-qHxBVSI0U6ej-.R"}},"rhs":{"type":"RFunctionCall","named":true,"location":[6,9,6,16],"lexeme":"read_csv","functionName":{"type":"RSymbol","location":[6,9,6,16],"content":"read_csv","lexeme":"read_csv","info":{"fullRange":[6,9,6,28],"adToks":[],"id":13,"parent":16,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-3970497-qHxBVSI0U6ej-.R"}},"arguments":[{"type":"RArgument","location":[6,18,6,27],"lexeme":"'data.csv'","value":{"type":"RString","location":[6,18,6,27],"content":{"str":"data.csv","quotes":"'"},"lexeme":"'data.csv'","info":{"fullRange":[6,18,6,27],"adToks":[],"id":14,"parent":15,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-3970497-qHxBVSI0U6ej-.R"}},"info":{"fullRange":[6,18,6,27],"adToks":[],"id":15,"parent":16,"nest":0,"file":"/tmp/tmp-3970497-qHxBVSI0U6ej-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[6,9,6,28],"adToks":[],"id":16,"parent":17,"nest":0,"file":"/tmp/tmp-3970497-qHxBVSI0U6ej-.R","index":1,"role":"bin-r"}},"operator":"<-","lexeme":"<-","info":{"fullRange":[6,1,6,28],"adToks":[{"type":"RComment","location":[5,1,5,25],"lexeme":"# read data with read_csv","info":{"fullRange":[6,1,6,28],"adToks":[]}}],"id":17,"parent":90,"nest":0,"file":"/tmp/tmp-3970497-qHxBVSI0U6ej-.R","index":3,"role":"el-c"}},{"type":"RBinaryOp","location":[7,7,7,8],"lhs":{"type":"RSymbol","location":[7,1,7,5],"content":"data2","lexeme":"data2","info":{"fullRange":[7,1,7,5],"adToks":[],"id":18,"parent":23,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-3970497-qHxBVSI0U6ej-.R"}},"rhs":{"type":"RFunctionCall","named":true,"location":[7,10,7,17],"lexeme":"read_csv","functionName":{"type":"RSymbol","location":[7,10,7,17],"content":"read_csv","lexeme":"read_csv","info":{"fullRange":[7,10,7,30],"adToks":[],"id":19,"parent":22,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-3970497-qHxBVSI0U6ej-.R"}},"arguments":[{"type":"RArgument","location":[7,19,7,29],"lexeme":"'data2.csv'","value":{"type":"RString","location":[7,19,7,29],"content":{"str":"data2.csv","quotes":"'"},"lexeme":"'data2.csv'","info":{"fullRange":[7,19,7,29],"adToks":[],"id":20,"parent":21,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-3970497-qHxBVSI0U6ej-.R"}},"info":{"fullRange":[7,19,7,29],"adToks":[],"id":21,"parent":22,"nest":0,"file":"/tmp/tmp-3970497-qHxBVSI0U6ej-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[7,10,7,30],"adToks":[],"id":22,"parent":23,"nest":0,"file":"/tmp/tmp-3970497-qHxBVSI0U6ej-.R","index":1,"role":"bin-r"}},"operator":"<-","lexeme":"<-","info":{"fullRange":[7,1,7,30],"adToks":[],"id":23,"parent":90,"nest":0,"file":"/tmp/tmp-3970497-qHxBVSI0U6ej-.R","index":4,"role":"el-c"}},{"type":"RBinaryOp","location":[9,3,9,4],"lhs":{"type":"RSymbol","location":[9,1,9,1],"content":"m","lexeme":"m","info":{"fullRange":[9,1,9,1],"adToks":[],"id":24,"parent":32,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-3970497-qHxBVSI0U6ej-.R"}},"rhs":{"type":"RFunctionCall","named":true,"location":[9,6,9,9],"lexeme":"mean","functionName":{"type":"RSymbol","location":[9,6,9,9],"content":"mean","lexeme":"mean","info":{"fullRange":[9,6,9,17],"adToks":[],"id":25,"parent":31,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-3970497-qHxBVSI0U6ej-.R"}},"arguments":[{"type":"RArgument","location":[9,11,9,16],"lexeme":"data$x","value":{"type":"RAccess","location":[9,15,9,15],"lexeme":"$","accessed":{"type":"RSymbol","location":[9,11,9,14],"content":"data","lexeme":"data","info":{"fullRange":[9,11,9,14],"adToks":[],"id":26,"parent":29,"role":"acc","index":0,"nest":0,"file":"/tmp/tmp-3970497-qHxBVSI0U6ej-.R"}},"operator":"$","access":[{"type":"RArgument","location":[9,16,9,16],"lexeme":"x","value":{"type":"RSymbol","location":[9,16,9,16],"content":"x","lexeme":"x","info":{"fullRange":[9,16,9,16],"adToks":[],"id":27,"parent":28,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-3970497-qHxBVSI0U6ej-.R"}},"info":{"fullRange":[9,16,9,16],"adToks":[],"id":28,"parent":29,"nest":0,"file":"/tmp/tmp-3970497-qHxBVSI0U6ej-.R","index":1,"role":"idx-acc"}}],"info":{"fullRange":[9,11,9,16],"adToks":[],"id":29,"parent":30,"nest":0,"file":"/tmp/tmp-3970497-qHxBVSI0U6ej-.R","index":0,"role":"arg-v"}},"info":{"fullRange":[9,11,9,16],"adToks":[],"id":30,"parent":31,"nest":0,"file":"/tmp/tmp-3970497-qHxBVSI0U6ej-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[9,6,9,17],"adToks":[],"id":31,"parent":32,"nest":0,"file":"/tmp/tmp-3970497-qHxBVSI0U6ej-.R","index":1,"role":"bin-r"}},"operator":"<-","lexeme":"<-","info":{"fullRange":[9,1,9,17],"adToks":[],"id":32,"parent":90,"nest":0,"file":"/tmp/tmp-3970497-qHxBVSI0U6ej-.R","index":5,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[10,1,10,5],"lexeme":"print","functionName":{"type":"RSymbol","location":[10,1,10,5],"content":"print","lexeme":"print","info":{"fullRange":[10,1,10,8],"adToks":[],"id":33,"parent":36,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-3970497-qHxBVSI0U6ej-.R"}},"arguments":[{"type":"RArgument","location":[10,7,10,7],"lexeme":"m","value":{"type":"RSymbol","location":[10,7,10,7],"content":"m","lexeme":"m","info":{"fullRange":[10,7,10,7],"adToks":[],"id":34,"parent":35,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-3970497-qHxBVSI0U6ej-.R"}},"info":{"fullRange":[10,7,10,7],"adToks":[],"id":35,"parent":36,"nest":0,"file":"/tmp/tmp-3970497-qHxBVSI0U6ej-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[10,1,10,8],"adToks":[],"id":36,"parent":90,"nest":0,"file":"/tmp/tmp-3970497-qHxBVSI0U6ej-.R","index":6,"role":"el-c"}},{"type":"RBinaryOp","location":[13,35,13,35],"lhs":{"type":"RFunctionCall","named":true,"infixSpecial":true,"lexeme":"data %>%\n\tggplot(aes(x = x, y = y))","location":[12,6,12,8],"functionName":{"type":"RSymbol","location":[12,6,12,8],"lexeme":"%>%","content":"%>%","info":{"id":37,"parent":52,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-3970497-qHxBVSI0U6ej-.R"}},"arguments":[{"type":"RArgument","location":[12,1,12,4],"value":{"type":"RSymbol","location":[12,1,12,4],"content":"data","lexeme":"data","info":{"fullRange":[12,1,12,4],"adToks":[],"id":38,"parent":39,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-3970497-qHxBVSI0U6ej-.R"}},"lexeme":"data","info":{"id":39,"parent":52,"nest":0,"file":"/tmp/tmp-3970497-qHxBVSI0U6ej-.R","index":1,"role":"call-arg"}},{"type":"RArgument","location":[13,9,13,14],"value":{"type":"RFunctionCall","named":true,"location":[13,9,13,14],"lexeme":"ggplot","functionName":{"type":"RSymbol","location":[13,9,13,14],"content":"ggplot","lexeme":"ggplot","info":{"fullRange":[13,9,13,33],"adToks":[],"id":40,"parent":50,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-3970497-qHxBVSI0U6ej-.R"}},"arguments":[{"type":"RArgument","location":[13,16,13,32],"lexeme":"aes(x = x, y = y)","value":{"type":"RFunctionCall","named":true,"location":[13,16,13,18],"lexeme":"aes","functionName":{"type":"RSymbol","location":[13,16,13,18],"content":"aes","lexeme":"aes","info":{"fullRange":[13,16,13,32],"adToks":[],"id":41,"parent":48,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-3970497-qHxBVSI0U6ej-.R"}},"arguments":[{"type":"RArgument","location":[13,20,13,20],"lexeme":"x","name":{"type":"RSymbol","location":[13,20,13,20],"content":"x","lexeme":"x","info":{"fullRange":[13,20,13,20],"adToks":[],"id":42,"parent":44,"role":"arg-n","index":0,"nest":0,"file":"/tmp/tmp-3970497-qHxBVSI0U6ej-.R"}},"value":{"type":"RSymbol","location":[13,24,13,24],"content":"x","lexeme":"x","info":{"fullRange":[13,24,13,24],"adToks":[],"id":43,"parent":44,"role":"arg-v","index":1,"nest":0,"file":"/tmp/tmp-3970497-qHxBVSI0U6ej-.R"}},"info":{"fullRange":[13,20,13,20],"adToks":[],"id":44,"parent":48,"nest":0,"file":"/tmp/tmp-3970497-qHxBVSI0U6ej-.R","index":1,"role":"call-arg"}},{"type":"RArgument","location":[13,27,13,27],"lexeme":"y","name":{"type":"RSymbol","location":[13,27,13,27],"content":"y","lexeme":"y","info":{"fullRange":[13,27,13,27],"adToks":[],"id":45,"parent":47,"role":"arg-n","index":0,"nest":0,"file":"/tmp/tmp-3970497-qHxBVSI0U6ej-.R"}},"value":{"type":"RSymbol","location":[13,31,13,31],"content":"y","lexeme":"y","info":{"fullRange":[13,31,13,31],"adToks":[],"id":46,"parent":47,"role":"arg-v","index":1,"nest":0,"file":"/tmp/tmp-3970497-qHxBVSI0U6ej-.R"}},"info":{"fullRange":[13,27,13,27],"adToks":[],"id":47,"parent":48,"nest":0,"file":"/tmp/tmp-3970497-qHxBVSI0U6ej-.R","index":2,"role":"call-arg"}}],"info":{"fullRange":[13,16,13,32],"adToks":[],"id":48,"parent":49,"nest":0,"file":"/tmp/tmp-3970497-qHxBVSI0U6ej-.R","index":0,"role":"arg-v"}},"info":{"fullRange":[13,16,13,32],"adToks":[],"id":49,"parent":50,"nest":0,"file":"/tmp/tmp-3970497-qHxBVSI0U6ej-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[13,9,13,33],"adToks":[],"id":50,"parent":51,"nest":0,"file":"/tmp/tmp-3970497-qHxBVSI0U6ej-.R","index":0,"role":"arg-v"}},"lexeme":"ggplot","info":{"id":51,"parent":52,"nest":0,"file":"/tmp/tmp-3970497-qHxBVSI0U6ej-.R","index":2,"role":"call-arg"}}],"info":{"adToks":[],"id":52,"parent":55,"nest":0,"file":"/tmp/tmp-3970497-qHxBVSI0U6ej-.R","role":"bin-l"}},"rhs":{"type":"RFunctionCall","named":true,"location":[14,9,14,18],"lexeme":"geom_point","functionName":{"type":"RSymbol","location":[14,9,14,18],"content":"geom_point","lexeme":"geom_point","info":{"fullRange":[14,9,14,20],"adToks":[],"id":53,"parent":54,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-3970497-qHxBVSI0U6ej-.R"}},"arguments":[],"info":{"fullRange":[14,9,14,20],"adToks":[],"id":54,"parent":55,"nest":0,"file":"/tmp/tmp-3970497-qHxBVSI0U6ej-.R","index":1,"role":"bin-r"}},"operator":"+","lexeme":"+","info":{"fullRange":[12,1,14,20],"adToks":[],"id":55,"parent":90,"nest":0,"file":"/tmp/tmp-3970497-qHxBVSI0U6ej-.R","index":7,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[16,1,16,4],"lexeme":"plot","functionName":{"type":"RSymbol","location":[16,1,16,4],"content":"plot","lexeme":"plot","info":{"fullRange":[16,1,16,22],"adToks":[],"id":56,"parent":67,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-3970497-qHxBVSI0U6ej-.R"}},"arguments":[{"type":"RArgument","location":[16,6,16,12],"lexeme":"data2$x","value":{"type":"RAccess","location":[16,11,16,11],"lexeme":"$","accessed":{"t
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
