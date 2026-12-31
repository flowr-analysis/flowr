_<span title="an overview of flowR's interface">Generated</span> from '[wiki-interface.ts](https://github.com/flowr-analysis/flowr/tree/main/src/documentation/wiki-interface.ts "src/documentation/wiki-interface.ts")' on 2026-12-31, 09:49:28 UTC (v2.17.24, R v4.6.2), do not edit directly._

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
flowR repl v2.17.24, R grammar v14 (tree-sitter engine)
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
flowR repl v2.17.24, R grammar v14 (tree-sitter engine)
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
flowR repl v2.17.24, R grammar v14 (tree-sitter engine)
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
flowR repl v2.17.24, R grammar v14 (tree-sitter engine)
R> :query @absint df-shape "x <- data.frame(a = 1:10, b = 1:10)\ny <- x$a"
```

<details open>
<summary style='color:gray'>Output</summary>

```text
Query: absint (6 ms)
   ╰ $12: (colnames: [{"a", "b"}, {}], cols: [2, 2], rows: [10, 10])
   ╰ $0: (colnames: [{"a", "b"}, {}], cols: [2, 2], rows: [10, 10])
```

Retrieve the shapes of all data frames in the given code.

</details>

To run the linter on a file, you can use (in this example, we just issue the `dead-code` linter on a small piece of code):

```shell
$ docker run -it --rm eagleoutice/flowr # or npm run flowr 
flowR repl v2.17.24, R grammar v14 (tree-sitter engine)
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

To work with the <a href="https://github.com/flowr-analysis/flowr/tree/main/src/config.ts#L192"><code>FlowrConfig</code></a> you can use the provided helper objects alongside its methods like
<a href="https://github.com/flowr-analysis/flowr/tree/main/src/config.ts#L1087"><code><span title="Creates a new flowr config that has the updated values.">FlowrConfig::<b>amend</b></span></code></a>.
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
- <a href="https://github.com/flowr-analysis/flowr/wiki/Interface#configuring-flowr" title="Configuration Option (array): The default plugins to load when creating a new instance of FlowrAnalyzer">defaultPlugins</a> and <a href="https://github.com/flowr-analysis/flowr/wiki/Interface#configuring-flowr" title="Configuration Option (array): The plugins to load in REPL mode">repl.plugins</a>: the plugins to load for a new <a href="https://github.com/flowr-analysis/flowr/tree/main/src/project/flowr-analyzer.ts#L230"><code><span title="Central class for conducting analyses with FlowR. Use the FlowrAnalyzerBuilder to create a new instance. If you want the original pattern of creating a pipeline and running all steps, you can still do this with FlowrAnalyzer#runFull . To inspect the context of the analyzer, use FlowrAnalyzer#inspectContext (if you are a plugin and need to modify it, use FlowrAnalyzer#context instead).">FlowrAnalyzer</span></code></a> and in the REPL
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
  "optimize": {
    "simplifySearches": true,
    "filterEarly": true,
    "shareQueries": true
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
    - **optimize** [optional] _Which steps speed up searches and the linter, the results are the same either way._ (object)
        - **simplifySearches** [optional] _Drop steps of a search without an effect and use cheaper ones where possible, for searches that are not built explicitly._ (boolean)
        - **filterEarly** [optional] _Collect only what passes the filters a search starts with, instead of collecting all nodes to filter them afterward._ (boolean)
        - **shareQueries** [optional] _Answer the same query (or an independent part of it) only once until the analysis changes._ (boolean)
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
        - **limits** [optional] _Where the analysis stops looking for a more precise answer. Higher limits are more precise but slower._ (object)
            - **depth** [optional] _How many levels of calls, or of values holding each other, are followed. (default 8)_ (number)
            - **alternatives** [optional] _How many possibilities are told apart, such as the calls a value may be seen from, the strings it may be, or the methods of a generic. More count as one unknown, and more pairs of reads and writes of an environment are linked in the order the program runs them. (default 64)_ (number)
            - **steps** [optional] _How much one question may look at, such as the nodes a search visits. (default 4096)_ (number)
            - **states** [optional] _How much the walks shared by all calls remember, which bounds the memory of the analysis. (default 50000)_ (number)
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

Nowadays, instances of the <a href="https://github.com/flowr-analysis/flowr/tree/main/src/project/flowr-analyzer.ts#L230"><code><span title="Central class for conducting analyses with FlowR. Use the FlowrAnalyzerBuilder to create a new instance. If you want the original pattern of creating a pipeline and running all steps, you can still do this with FlowrAnalyzer#runFull . To inspect the context of the analyzer, use FlowrAnalyzer#inspectContext (if you are a plugin and need to modify it, use FlowrAnalyzer#context instead).">FlowrAnalyzer</span></code></a> should be used as central frontend to get analysis results from _flowR_.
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

For more information, please have a look at the [Analyzer](https://github.com/flowr-analysis/flowr/wiki/Analyzer) wiki page, which explains how to construct and use the <a href="https://github.com/flowr-analysis/flowr/tree/main/src/project/flowr-analyzer.ts#L230"><code><span title="Central class for conducting analyses with FlowR. Use the FlowrAnalyzerBuilder to create a new instance. If you want the original pattern of creating a pipeline and running all steps, you can still do this with FlowrAnalyzer#runFull . To inspect the context of the analyzer, use FlowrAnalyzer#inspectContext (if you are a plugin and need to modify it, use FlowrAnalyzer#context instead).">FlowrAnalyzer</span></code></a> in more detail.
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
    "flowr": "2.17.24",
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
{"type":"hello","clientName":"client-0","versions":{"flowr":"2.17.24","r":"4.6.2","engine":"r-shell"}}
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
{"type":"response-file-analysis","format":"json","id":"1","results":{"parse":{"files":[{"parsed":"[1,1,1,6,7,0,\"expr\",false,\"x <- 1\"],[1,1,1,1,1,3,\"SYMBOL\",true,\"x\"],[1,1,1,1,3,7,\"expr\",false,\"x\"],[1,3,1,4,2,7,\"LEFT_ASSIGN\",true,\"<-\"],[1,6,1,6,4,5,\"NUM_CONST\",true,\"1\"],[1,6,1,6,5,7,\"expr\",false,\"1\"],[2,1,2,5,16,0,\"expr\",false,\"x + 1\"],[2,1,2,1,10,12,\"SYMBOL\",true,\"x\"],[2,1,2,1,12,16,\"expr\",false,\"x\"],[2,3,2,3,11,16,\"'+'\",true,\"+\"],[2,5,2,5,13,14,\"NUM_CONST\",true,\"1\"],[2,5,2,5,14,16,\"expr\",false,\"1\"]","filePath":"/tmp/tmp-2726245-28J9F4VrMi5K-.R"}],".meta":{}},"normalize":{"ast":{"type":"RProject","files":[{"root":{"type":"RExpressionList","children":[{"type":"RBinaryOp","location":[1,3,1,4],"lhs":{"type":"RSymbol","location":[1,1,1,1],"content":"x","lexeme":"x","info":{"fullRange":[1,1,1,1],"adToks":[],"id":0,"parent":2,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-2726245-28J9F4VrMi5K-.R"}},"rhs":{"location":[1,6,1,6],"lexeme":"1","info":{"fullRange":[1,6,1,6],"adToks":[],"id":1,"parent":2,"role":"bin-r","index":1,"nest":0,"file":"/tmp/tmp-2726245-28J9F4VrMi5K-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,1,1,6],"adToks":[],"id":2,"parent":6,"nest":0,"file":"/tmp/tmp-2726245-28J9F4VrMi5K-.R","index":0,"role":"el-c"}},{"type":"RBinaryOp","location":[2,3,2,3],"lhs":{"type":"RSymbol","location":[2,1,2,1],"content":"x","lexeme":"x","info":{"fullRange":[2,1,2,1],"adToks":[],"id":3,"parent":5,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-2726245-28J9F4VrMi5K-.R"}},"rhs":{"location":[2,5,2,5],"lexeme":"1","info":{"fullRange":[2,5,2,5],"adToks":[],"id":4,"parent":5,"role":"bin-r","index":1,"nest":0,"file":"/tmp/tmp-2726245-28J9F4VrMi5K-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"operator":"+","lexeme":"+","info":{"fullRange":[2,1,2,5],"adToks":[],"id":5,"parent":6,"nest":0,"file":"/tmp/tmp-2726245-28J9F4VrMi5K-.R","index":1,"role":"el-c"}}],"info":{"adToks":[],"id":6,"nest":0,"file":"/tmp/tmp-2726245-28J9F4VrMi5K-.R","role":"root","index":0}},"filePath":"/tmp/tmp-2726245-28J9F4VrMi5K-.R"}],"info":{"id":7}},".meta":{}},"dataflow":{"unknownReferences":[],"in":[{"nodeId":2,"name":"<-","type":2},{"nodeId":5,"name":"+","type":2}],"out":[{"nodeId":0,"name":"x","type":4,"definedAt":2,"value":[1]}],"environment":{"level":0,"current":{"id":4129,"parent":"<BuiltInEnvironment>","memory":[["x",[{"nodeId":0,"name":"x","type":4,"definedAt":2,"value":[1]}]],["#sink:output",[{"nodeId":5,"name":"#sink:output","type":4,"definedAt":5,"cds":[]}]]],"globalEnv":true}},"graph":{"rootVertices":[1,0,2,3,4,5],"vertexInformation":[[1,{"tag":"value","id":1}],[0,{"tag":"vdef","id":0,"source":[1]}],[2,{"tag":"fcall","id":2,"name":"<-","onlyBuiltin":true,"args":[{"nodeId":0,"type":32},{"nodeId":1,"type":32}],"origin":["builtin:assign"]}],[3,{"tag":"use","id":3}],[4,{"tag":"value","id":4}],[5,{"tag":"fcall","id":5,"name":"+","onlyBuiltin":true,"args":[{"nodeId":3,"type":32},{"nodeId":4,"type":32}],"origin":["builtin:d"]}]],"edgeInformation":[[2,[[1,{"types":65}],[0,{"types":72}],["built-in:<-",{"types":5}],[3,{"types":4096}]]],[1,[[0,{"types":4096}]]],[0,[[2,{"types":4098}],[1,{"types":2}]]],[5,[[3,{"types":65}],[4,{"types":65}],["built-in:+",{"types":5}]]],[3,[[0,{"types":1}],[4,{"types":4096}]]],[4,[[5,{"types":4096}]]]],"_unknownSideEffects":[],"_ambientAccess":[[5,{"reads":["#options","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}]]},"entryPoint":2,"cfgEntry":1,"exitPoints":[{"type":0,"nodeId":5}],"hooks":[],".meta":{}}}}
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
{"type":"hello","clientName":"client-0","versions":{"flowr":"2.17.24","r":"4.6.2","engine":"r-shell"}}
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
{"id":"1","type":"error","fatal":false,"reason":"Error while analyzing file sample.R: GuardError: unable to parse R code (see the log for more information) for request {\"request\":\"text\",\"content\":\"x <-\"}}\n Report a Bug: https://github.com/flowr-analysis/flowr/issues/new?body=%3C!%2D%2D%20Please%20describe%20your%20issue%20in%20more%20detail%20below!%20%2D%2D%3E%0A%0A%0A%3C!%2D%2D%20Automatically%20generated%20issue%20metadata%2C%20please%20do%20not%20edit%20or%20delete%20content%20below%20this%20line%20%2D%2D%3E%0A%2D%2D%2D%0A%0AflowR%20version%3A%202.17.24%0Anode%20version%3A%20v26.15.0%0Anode%20arch%3A%20x64%0Anode%20platform%3A%20linux%0Amessage%3A%20%60unable%20to%20parse%20R%20code%20%28see%20the%20log%20for%20more%20information%29%20for%20request%20%7B%22request%22%3A%22text%22%2C%22content%22%3A%22x%20%3C%2D%22%7D%7D%60%0Astack%20trace%3A%0A%60%60%60%0A%20%20%20%20at%20guard%20%28%3C%3E%2Fsrc%2Futil%2Fassert.ts%3A127%3A9%29%0A%20%20%20%20at%20guardRetrievedOutput%20%28%3C%3E%2Fsrc%2Fr%2Dbridge%2Fretriever.ts%3A137%3A7%29%0A%20%20%20%20at%20%3C%3E%2Fsrc%2Fr%2Dbridge%2Fretriever.ts%3A106%3A4%0A%20%20%20%20at%20processTicksAndRejections%20%28node%3Ainternal%2Fprocess%2Ftask_queues%3A104%3A5%29%0A%20%20%20%20at%20async%20Object.parseRequests%20%5Bas%20processor%5D%20%28%3C%3E%2Fsrc%2Fr%2Dbridge%2Fparser.ts%3A112%3A19%29%0A%20%20%20%20at%20async%20PipelineExecutor.nextStep%20%28%3C%3E%2Fsrc%2Fcore%2Fpipeline%2Dexecutor.ts%3A173%3A25%29%0A%20%20%20%20at%20async%20FlowrAnalyzerCache.stepTapeUntil%20%28%3C%3E%2Fsrc%2Fproject%2Fcache%2Fflowr%2Danalyzer%2Dcache.ts%3A127%3A4%29%0A%60%60%60%0A%0A%2D%2D%2D%0A%09"}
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
{"type":"hello","clientName":"client-0","versions":{"flowr":"2.17.24","r":"4.6.2","engine":"r-shell"}}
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
{"type":"response-file-analysis","format":"json","id":"1","cfg":{"graph":{"roots":[0,1,2,6,5,7,8,12,11,13,14,15,16,17,18,19,23,25,27,29,30,31],"vtxInfos":[[0,[2,0]],[1,[2,1]],[2,[2,2]],[6,[2,6]],[5,[2,5]],[7,[1,7]],[8,[2,8]],[12,[2,12]],[11,[2,11]],[13,[1,13]],[14,[2,14]],[15,[1,15]],[16,[2,16]],[17,[2,17]],[18,[2,18]],[19,[2,19]],[23,[2,23]],[25,[1,25]],[27,[2,27]],[29,[1,29]],[30,[2,30]],[31,[1,31]]],"bbChildren":[],"edgeInfos":[[2,[[6,{"id":15,"when":true}],[12,{"id":15,"when":false}]]],[0,[[1,0]]],[1,[[2,0]]],[7,[[8,0]]],[6,[[5,0]]],[5,[[7,0]]],[8,[[15,0]]],[15,[[17,0]]],[13,[[14,0]]],[12,[[11,0]]],[11,[[13,0]]],[14,[[15,0]]],[19,[[16,0]]],[18,[[19,0]]],[17,[[18,0]]],[25,[[27,0]]],[23,[[25,0]]],[29,[[30,0]]],[27,[[29,0]]],[30,[[16,0]]],[16,[[31,{"id":31,"when":false}],[23,{"id":31,"when":true}]]]],"mayHaveBasicBlocks":false},"entryPoints":[0],"exitPoints":[31],"returns":[],"breaks":[],"nexts":[]},"results":{"parse":{"files":[{"parsed":"[1,1,1,42,38,0,\"expr\",false,\"if(unknown > 0) { x <- 2 } else { x <- 5 }\"],[1,1,1,2,1,38,\"IF\",true,\"if\"],[1,3,1,3,2,38,\"'('\",true,\"(\"],[1,4,1,14,9,38,\"expr\",false,\"unknown > 0\"],[1,4,1,10,3,5,\"SYMBOL\",true,\"unknown\"],[1,4,1,10,5,9,\"expr\",false,\"unknown\"],[1,12,1,12,4,9,\"GT\",true,\">\"],[1,14,1,14,6,7,\"NUM_CONST\",true,\"0\"],[1,14,1,14,7,9,\"expr\",false,\"0\"],[1,15,1,15,8,38,\"')'\",true,\")\"],[1,17,1,26,22,38,\"expr\",false,\"{ x <- 2 }\"],[1,17,1,17,12,22,\"'{'\",true,\"{\"],[1,19,1,24,19,22,\"expr\",false,\"x <- 2\"],[1,19,1,19,13,15,\"SYMBOL\",true,\"x\"],[1,19,1,19,15,19,\"expr\",false,\"x\"],[1,21,1,22,14,19,\"LEFT_ASSIGN\",true,\"<-\"],[1,24,1,24,16,17,\"NUM_CONST\",true,\"2\"],[1,24,1,24,17,19,\"expr\",false,\"2\"],[1,26,1,26,18,22,\"'}'\",true,\"}\"],[1,28,1,31,23,38,\"ELSE\",true,\"else\"],[1,33,1,42,35,38,\"expr\",false,\"{ x <- 5 }\"],[1,33,1,33,25,35,\"'{'\",true,\"{\"],[1,35,1,40,32,35,\"expr\",false,\"x <- 5\"],[1,35,1,35,26,28,\"SYMBOL\",true,\"x\"],[1,35,1,35,28,32,\"expr\",false,\"x\"],[1,37,1,38,27,32,\"LEFT_ASSIGN\",true,\"<-\"],[1,40,1,40,29,30,\"NUM_CONST\",true,\"5\"],[1,40,1,40,30,32,\"expr\",false,\"5\"],[1,42,1,42,31,35,\"'}'\",true,\"}\"],[2,1,2,36,84,0,\"expr\",false,\"for(i in 1:x) { print(x); print(i) }\"],[2,1,2,3,41,84,\"FOR\",true,\"for\"],[2,4,2,13,53,84,\"forcond\",false,\"(i in 1:x)\"],[2,4,2,4,42,53,\"'('\",true,\"(\"],[2,5,2,5,43,53,\"SYMBOL\",true,\"i\"],[2,7,2,8,44,53,\"IN\",true,\"in\"],[2,10,2,12,51,53,\"expr\",false,\"1:x\"],[2,10,2,10,45,46,\"NUM_CONST\",true,\"1\"],[2,10,2,10,46,51,\"expr\",false,\"1\"],[2,11,2,11,47,51,\"':'\",true,\":\"],[2,12,2,12,48,50,\"SYMBOL\",true,\"x\"],[2,12,2,12,50,51,\"expr\",false,\"x\"],[2,13,2,13,49,53,\"')'\",true,\")\"],[2,15,2,36,81,84,\"expr\",false,\"{ print(x); print(i) }\"],[2,15,2,15,54,81,\"'{'\",true,\"{\"],[2,17,2,24,64,81,\"expr\",false,\"print(x)\"],[2,17,2,21,55,57,\"SYMBOL_FUNCTION_CALL\",true,\"print\"],[2,17,2,21,57,64,\"expr\",false,\"print\"],[2,22,2,22,56,64,\"'('\",true,\"(\"],[2,23,2,23,58,60,\"SYMBOL\",true,\"x\"],[2,23,2,23,60,64,\"expr\",false,\"x\"],[2,24,2,24,59,64,\"')'\",true,\")\"],[2,25,2,25,65,81,\"';'\",true,\";\"],[2,27,2,34,77,81,\"expr\",false,\"print(i)\"],[2,27,2,31,68,70,\"SYMBOL_FUNCTION_CALL\",true,\"print\"],[2,27,2,31,70,77,\"expr\",false,\"print\"],[2,32,2,32,69,77,\"'('\",true,\"(\"],[2,33,2,33,71,73,\"SYMBOL\",true,\"i\"],[2,33,2,33,73,77,\"expr\",false,\"i\"],[2,34,2,34,72,77,\"')'\",true,\")\"],[2,36,2,36,78,81,\"'}'\",true,\"}\"]","filePath":"/tmp/tmp-2726245-6R0jrTwQyaZ2-.R"}],".meta":{}},"normalize":{"ast":{"type":"RProject","files":[{"root":{"type":"RExpressionList","children":[{"type":"RIfThenElse","condition":{"type":"RBinaryOp","location":[1,12,1,12],"lhs":{"type":"RSymbol","location":[1,4,1,10],"content":"unknown","lexeme":"unknown","info":{"fullRange":[1,4,1,10],"adToks":[],"id":0,"parent":2,"role":"bin-l","index":0,"nest":1,"file":"/tmp/tmp-2726245-6R0jrTwQyaZ2-.R"}},"rhs":{"location":[1,14,1,14],"lexeme":"0","info":{"fullRange":[1,14,1,14],"adToks":[],"id":1,"parent":2,"role":"bin-r","index":1,"nest":1,"file":"/tmp/tmp-2726245-6R0jrTwQyaZ2-.R"},"type":"RNumber","content":{"num":0,"complexNumber":false,"markedAsInt":false}},"operator":">","lexeme":">","info":{"fullRange":[1,4,1,14],"adToks":[],"id":2,"parent":15,"nest":1,"file":"/tmp/tmp-2726245-6R0jrTwQyaZ2-.R","role":"if-c"}},"then":{"type":"RExpressionList","children":[{"type":"RBinaryOp","location":[1,21,1,22],"lhs":{"type":"RSymbol","location":[1,19,1,19],"content":"x","lexeme":"x","info":{"fullRange":[1,19,1,19],"adToks":[],"id":5,"parent":7,"role":"bin-l","index":0,"nest":1,"file":"/tmp/tmp-2726245-6R0jrTwQyaZ2-.R"}},"rhs":{"location":[1,24,1,24],"lexeme":"2","info":{"fullRange":[1,24,1,24],"adToks":[],"id":6,"parent":7,"role":"bin-r","index":1,"nest":1,"file":"/tmp/tmp-2726245-6R0jrTwQyaZ2-.R"},"type":"RNumber","content":{"num":2,"complexNumber":false,"markedAsInt":false}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,19,1,24],"adToks":[],"id":7,"parent":8,"nest":1,"file":"/tmp/tmp-2726245-6R0jrTwQyaZ2-.R","index":0,"role":"el-c"}}],"grouping":[{"type":"RSymbol","location":[1,17,1,17],"content":"{","lexeme":"{","info":{"fullRange":[1,17,1,26],"adToks":[],"id":3,"parent":8,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-2726245-6R0jrTwQyaZ2-.R"}},{"type":"RSymbol","location":[1,26,1,26],"content":"}","lexeme":"}","info":{"fullRange":[1,17,1,26],"adToks":[],"id":4,"parent":8,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-2726245-6R0jrTwQyaZ2-.R"}}],"info":{"adToks":[],"id":8,"parent":15,"nest":1,"file":"/tmp/tmp-2726245-6R0jrTwQyaZ2-.R","index":1,"role":"if-then"}},"location":[1,1,1,2],"lexeme":"if","info":{"fullRange":[1,1,1,42],"adToks":[],"id":15,"parent":32,"nest":1,"file":"/tmp/tmp-2726245-6R0jrTwQyaZ2-.R","index":0,"role":"el-c"},"otherwise":{"type":"RExpressionList","children":[{"type":"RBinaryOp","location":[1,37,1,38],"lhs":{"type":"RSymbol","location":[1,35,1,35],"content":"x","lexeme":"x","info":{"fullRange":[1,35,1,35],"adToks":[],"id":11,"parent":13,"role":"bin-l","index":0,"nest":1,"file":"/tmp/tmp-2726245-6R0jrTwQyaZ2-.R"}},"rhs":{"location":[1,40,1,40],"lexeme":"5","info":{"fullRange":[1,40,1,40],"adToks":[],"id":12,"parent":13,"role":"bin-r","index":1,"nest":1,"file":"/tmp/tmp-2726245-6R0jrTwQyaZ2-.R"},"type":"RNumber","content":{"num":5,"complexNumber":false,"markedAsInt":false}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,35,1,40],"adToks":[],"id":13,"parent":14,"nest":1,"file":"/tmp/tmp-2726245-6R0jrTwQyaZ2-.R","index":0,"role":"el-c"}}],"grouping":[{"type":"RSymbol","location":[1,33,1,33],"content":"{","lexeme":"{","info":{"fullRange":[1,33,1,42],"adToks":[],"id":9,"parent":14,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-2726245-6R0jrTwQyaZ2-.R"}},{"type":"RSymbol","location":[1,42,1,42],"content":"}","lexeme":"}","info":{"fullRange":[1,33,1,42],"adToks":[],"id":10,"parent":14,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-2726245-6R0jrTwQyaZ2-.R"}}],"info":{"adToks":[],"id":14,"parent":15,"nest":1,"file":"/tmp/tmp-2726245-6R0jrTwQyaZ2-.R","index":2,"role":"if-other"}}},{"type":"RForLoop","variable":{"type":"RSymbol","location":[2,5,2,5],"content":"i","lexeme":"i","info":{"adToks":[],"id":16,"parent":31,"role":"for-var","index":0,"nest":1,"file":"/tmp/tmp-2726245-6R0jrTwQyaZ2-.R"}},"vector":{"type":"RBinaryOp","location":[2,11,2,11],"lhs":{"location":[2,10,2,10],"lexeme":"1","info":{"fullRange":[2,10,2,10],"adToks":[],"id":17,"parent":19,"role":"bin-l","index":0,"nest":1,"file":"/tmp/tmp-2726245-6R0jrTwQyaZ2-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"rhs":{"type":"RSymbol","location":[2,12,2,12],"content":"x","lexeme":"x","info":{"fullRange":[2,12,2,12],"adToks":[],"id":18,"parent":19,"role":"bin-r","index":1,"nest":1,"file":"/tmp/tmp-2726245-6R0jrTwQyaZ2-.R"}},"operator":":","lexeme":":","info":{"fullRange":[2,10,2,12],"adToks":[],"id":19,"parent":31,"nest":1,"file":"/tmp/tmp-2726245-6R0jrTwQyaZ2-.R","index":1,"role":"for-vec"}},"body":{"type":"RExpressionList","children":[{"type":"RFunctionCall","named":true,"location":[2,17,2,21],"lexeme":"print","functionName":{"type":"RSymbol","location":[2,17,2,21],"content":"print","lexeme":"print","info":{"fullRange":[2,17,2,24],"adToks":[],"id":22,"parent":25,"role":"call-name","index":0,"nest":1,"file":"/tmp/tmp-2726245-6R0jrTwQyaZ2-.R"}},"arguments":[{"type":"RArgument","location":[2,23,2,23],"lexeme":"x","value":{"type":"RSymbol","location":[2,23,2,23],"content":"x","lexeme":"x","info":{"fullRange":[2,23,2,23],"adToks":[],"id":23,"parent":24,"role":"arg-v","index":0,"nest":1,"file":"/tmp/tmp-2726245-6R0jrTwQyaZ2-.R"}},"info":{"fullRange":[2,23,2,23],"adToks":[],"id":24,"parent":25,"nest":1,"file":"/tmp/tmp-2726245-6R0jrTwQyaZ2-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[2,17,2,24],"adToks":[],"id":25,"parent":30,"nest":1,"file":"/tmp/tmp-2726245-6R0jrTwQyaZ2-.R","index":0,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[2,27,2,31],"lexeme":"print","functionName":{"type":"RSymbol","location":[2,27,2,31],"content":"print","lexeme":"print","info":{"fullRange":[2,27,2,34],"adToks":[],"id":26,"parent":29,"role":"call-name","index":0,"nest":1,"file":"/tmp/tmp-2726245-6R0jrTwQyaZ2-.R"}},"arguments":[{"type":"RArgument","location":[2,33,2,33],"lexeme":"i","value":{"type":"RSymbol","location":[2,33,2,33],"content":"i","lexeme":"i","info":{"fullRange":[2,33,2,33],"adToks":[],"id":27,"parent":28,"role":"arg-v","index":0,"nest":1,"file":"/tmp/tmp-2726245-6R0jrTwQyaZ2-.R"}},"info":{"fullRange":[2,33,2,33],"adToks":[],"id":28,"parent":29,"nest":1,"file":"/tmp/tmp-2726245-6R0jrTwQyaZ2-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[2,27,2,34],"adToks":[],"id":29,"parent":30,"nest":1,"file":"/tmp/tmp-2726245-6R0jrTwQyaZ2-.R","index":1,"role":"el-c"}}],"grouping":[{"type":"RSymbol","location":[2,15,2,15],"content":"{","lexeme":"{","info":{"fullRange":[2,15,2,36],"adToks":[],"id":20,"parent":30,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-2726245-6R0jrTwQyaZ2-.R"}},{"type":"RSymbol","location":[2,36,2,36],"content":"}","lexeme":"}","info":{"fullRange":[2,15,2,36],"adToks":[],"id":21,"parent":30,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-2726245-6R0jrTwQyaZ2-.R"}}],"info":{"adToks":[],"id":30,"parent":31,"nest":1,"file":"/tmp/tmp-2726245-6R0jrTwQyaZ2-.R","index":2,"role":"for-b"}},"lexeme":"for","info":{"fullRange":[2,1,2,36],"adToks":[],"id":31,"parent":32,"nest":1,"file":"/tmp/tmp-2726245-6R0jrTwQyaZ2-.R","index":1,"role":"el-c"},"location":[2,1,2,3]}],"info":{"adToks":[],"id":32,"nest":0,"file":"/tmp/tmp-2726245-6R0jrTwQyaZ2-.R","role":"root","index":0}},"filePath":"/tmp/tmp-2726245-6R0jrTwQyaZ2-.R"}],"info":{"id":33}},".meta":{}},"dataflow":{"unknownReferences":[],"in":[{"nodeId":15,"name":"if","type":2},{"nodeId":0,"name":"unknown","type":1024},{"nodeId":2,"name":">","type":2},{"nodeId":7,"name":"<-","cds":[{"id":15,"when":true}],"type":2},{"nodeId":8,"name":"{","cds":[{"id":15,"when":true}],"type":2},{"nodeId":13,"name":"<-","cds":[{"id":15,"when":false}],"type":2},{"nodeId":14,"name":"{","cds":[{"id":15,"when":false}],"type":2},{"nodeId":31,"name":"for","type":2},{"nodeId":19,"name":":","type":2},{"nodeId":25,"name":"print","type":2},{"nodeId":29,"name":"print","type":2}],"out":[{"nodeId":5,"name":"x","type":4,"definedAt":7,"cds":[{"id":15,"when":true}],"value":[6]},{"nodeId":11,"name":"x","type":4,"definedAt":13,"cds":[{"id":15,"when":false}],"value":[12]},{"nodeId":16,"name":"i","type":1}],"environment":{"level":0,"current":{"id":4159,"parent":"<BuiltInEnvironment>","memory":[["x",[{"nodeId":5,"name":"x","type":4,"definedAt":7,"cds":[{"id":15,"when":true}],"value":[6]},{"nodeId":11,"name":"x","type":4,"definedAt":13,"cds":[{"id":15,"when":false}],"value":[12]}]],["#sink:output",[{"nodeId":15,"name":"#sink:output","type":4,"definedAt":15,"cds":[]},{"nodeId":25,"name":"#sink:output","type":4,"definedAt":25,"cds":[]},{"nodeId":29,"name":"#sink:output","type":4,"definedAt":29,"cds":[]}]],["i",[{"nodeId":16,"name":"i","type":1,"definedAt":31,"value":[19],"iterated":true}]]],"globalEnv":true}},"graph":{"rootVertices":[0,1,2,6,5,7,8,12,11,13,14,15,16,17,18,19,23,25,27,29,30,31],"vertexInformation":[[0,{"tag":"use","id":0}],[1,{"tag":"value","id":1}],[2,{"tag":"fcall","id":2,"name":">","onlyBuiltin":true,"args":[{"nodeId":0,"type":32},{"nodeId":1,"type":32}],"origin":["builtin:d"]}],[6,{"tag":"value","id":6}],[5,{"tag":"vdef","id":5,"cds":[{"id":15,"when":true}],"source":[6]}],[7,{"tag":"fcall","id":7,"name":"<-","onlyBuiltin":true,"cds":[{"id":15,"when":true}],"args":[{"nodeId":5,"type":32},{"nodeId":6,"type":32}],"origin":["builtin:assign"]}],[8,{"tag":"fcall","id":8,"name":"{","onlyBuiltin":true,"cds":[{"id":15,"when":true}],"args":[{"nodeId":7,"type":32}],"origin":["builtin:el"]}],[12,{"tag":"value","id":12}],[11,{"tag":"vdef","id":11,"cds":[{"id":15,"when":false}],"source":[12]}],[13,{"tag":"fcall","id":13,"name":"<-","onlyBuiltin":true,"cds":[{"id":15,"when":false}],"args":[{"nodeId":11,"type":32},{"nodeId":12,"type":32}],"origin":["builtin:assign"]}],[14,{"tag":"fcall","id":14,"name":"{","onlyBuiltin":true,"cds":[{"id":15,"when":false}],"args":[{"nodeId":13,"type":32}],"origin":["builtin:el"]}],[15,{"tag":"fcall","id":15,"name":"if","onlyBuiltin":true,"args":[{"nodeId":2,"type":32},{"nodeId":8,"type":32},{"nodeId":14,"type":32}],"origin":["builtin:ite"]}],[16,{"tag":"vdef","id":16,"source":[19]}],[17,{"tag":"value","id":17}],[18,{"tag":"use","id":18}],[19,{"tag":"fcall","id":19,"name":":","onlyBuiltin":true,"args":[{"nodeId":17,"type":32},{"nodeId":18,"type":32}],"origin":["builtin:d"]}],[23,{"tag":"use","id":23,"cds":[{"id":31,"when":true}]}],[25,{"tag":"fcall","id":25,"name":"print","onlyBuiltin":true,"cds":[{"id":31,"when":true}],"args":[{"nodeId":23,"type":32}],"origin":["builtin:d"]}],[27,{"tag":"use","id":27,"cds":[{"id":31,"when":true}]}],[29,{"tag":"fcall","id":29,"name":"print","onlyBuiltin":true,"cds":[{"id":31,"when":true}],"args":[{"nodeId":27,"type":32}],"origin":["builtin:d"]}],[30,{"tag":"fcall","id":30,"name":"{","onlyBuiltin":true,"cds":[{"id":31,"when":true}],"args":[{"nodeId":25,"type":32},{"nodeId":29,"type":32}],"origin":["builtin:el"]}],[31,{"tag":"fcall","id":31,"name":"for","onlyBuiltin":true,"args":[{"nodeId":16,"type":32},{"nodeId":19,"type":32},{"nodeId":30,"type":32}],"origin":["builtin:fl"]}]],"edgeInformation":[[2,[[0,{"types":65}],[1,{"types":65}],[6,{"types":8192,"cd":{"id":15,"when":true}}],[12,{"types":8192,"cd":{"id":15,"when":false}}],["built-in:>",{"types":5}]]],[0,[[1,{"types":4096}]]],[1,[[2,{"types":4096}]]],[7,[[6,{"types":65}],[5,{"types":72}],["built-in:<-",{"types":5}],[8,{"types":4096}]]],[6,[[5,{"types":4096}]]],[5,[[7,{"types":4098}],[6,{"types":2}]]],[8,[[7,{"types":72}],["built-in:{",{"types":5}],[15,{"types":4096}]]],[15,[[8,{"types":72}],[14,{"types":72}],[2,{"types":65}],["built-in:if",{"types":5}],[17,{"types":4096}]]],[13,[[12,{"types":65}],[11,{"types":72}],["built-in:<-",{"types":5}],[14,{"types":4096}]]],[12,[[11,{"types":4096}]]],[11,[[13,{"types":4098}],[12,{"types":2}]]],[14,[[13,{"types":72}],["built-in:{",{"types":5}],[15,{"types":4096}]]],[19,[[17,{"types":65}],[18,{"types":65}],[16,{"types":4096}],["built-in::",{"types":5}]]],[18,[[5,{"types":1}],[11,{"types":1}],[19,{"types":4096}]]],[17,[[18,{"types":4096}]]],[25,[[23,{"types":73}],["built-in:print",{"types":5}],[27,{"types":4096}]]],[23,[[5,{"types":1}],[11,{"types":1}],[25,{"types":4096}]]],[29,[[27,{"types":73}],["built-in:print",{"types":5}],[30,{"types":4096}]]],[27,[[16,{"types":1}],[29,{"types":4096}]]],[30,[[25,{"types":64}],[29,{"types":72}],["built-in:{",{"types":5}],[16,{"types":4096}]]],[16,[[19,{"types":2}],[31,{"types":8194,"cd":{"id":31,"when":false}}],[23,{"types":8192,"cd":{"id":31,"when":true}}]]],[31,[[16,{"types":64}],[19,{"types":65}],[30,{"types":320}],["built-in:for",{"types":5}]]]],"_unknownSideEffects":[],"_ambientAccess":[[15,{"reads":["#options","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}],[25,{"reads":["#option:digits","#option:width","#option:max.print","#option:digits.secs","#option:useFancyQuotes","#option:scipen","#option:OutDec","#option:*","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}],[29,{"reads":["#options","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}]]},"entryPoint":15,"cfgEntry":0,"exitPoints":[{"type":0,"nodeId":31}],"hooks":[],".meta":{}}}}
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
{"type":"hello","clientName":"client-0","versions":{"flowr":"2.17.24","r":"4.6.2","engine":"r-shell"}}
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
{"type":"hello","clientName":"client-0","versions":{"flowr":"2.17.24","r":"4.6.2","engine":"r-shell"}}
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
{"type":"response-file-analysis","format":"compact","id":"1","cfg":"ᯡ࡙䂼ࢀܠ墠⹰ₛ⨢灓䤦栱䀭&℡ᤨ೨‶™堥樲Wؠ㰤䠧〬檧ᅎŢ尵礻ᬅᜲ╌⋈夥峴獊嗳䧊彬⢳ʰfጡ䊐Ōlဢ䲙獑җ㘱瞠傱▊祵ᄨ咸䕍ᖳ䮦嗵㢔ᤉ㛎άᜀג䀢㰠ተ噧0䨫րٔᓺ僪ö⅞ᐭ䬱怫熆㢀⃒*呋བ༲⻱拐挗笧䉬ᙇؠᗢϧ玑ᥙℋ⹌ṧܴ眱䋴  ","results":"ᯡࠣ䄬Ԁ朥ᢠ⹰ڀ■㚑䤦檲ⲐŒ≎ĸó⻀ᬵǸ吠拀ຨ㠠禥Ꮚᐰᨀ㢦瀠‣怫₱⧠ᝪ劭᫺⨡䲂ƴŔƄ¤ȄȠ峀˙憮牲凃㮓✾㸢䉧溔㤦⫋㗈L⨠ጳ౬怪ဣࠠ吡稠䄽ຠበเβ嫹籡㉮唦㴵᱀૦ᗨˈ඲â፼仂⃎晀吮㥳䰚呕睎⽟аⱊᔁ甥⏈兕ਦᬧ䲛敔Ⲱͳ敫玱畖Դ㎿Ⲏ㔊瀍吮❔ٕ垤柺㹃㻲䒦椾†犍倅㦩嬻䛈声←厯⩔ⵖ䏁᭸崹䰸㥍憅䱩玭፿ᯄ偬ₔଠH₶\"晠ȉᘠ᛬φᥒѱ䂩栱⡪冲删ܠಀǘĆ$严 ᩐㄯ䦰2䐠̛ᑀ˞䮢ⰰሴӑ儔娠ϑર࣊嫊偠፠྅ϳ䉔%灣၀Цӓ畀■ԓǽဲ婪䄍5丠ᔚ㚲㬧䊡懛⟱琦䇒ॻভ堸ധ㒺晔᯴␫ᓬᢥǠ⛤濸༦䫃ᓽК♐ࢱ䇺ʪ㽓⹁䅕ᑁ咁ᒼൟ⺆㪟㺰Ĺ洸ދ娌஘஦䃴ԥ斺嵯䐽伮۵䣼ᅔ楡淞䨦惠な䐬澖呎ۂقኖ䀺晝恕㑉ࢣ㄀ᨡ渶䛷ٸಡ仆䙠⹖哶ၜतņ嬥⚠㹕刬䦲懌嶴狼垴ૂ䉶䫒并⪊嫱pᒕ窽寔ᩋ忐唔ᢐṧ儡4ᔑᬇ化廗弑ય䖯瑏且绿堗维ࠪ噆啒䓴㺖ٰ⓱䡰ިⅇ儥䥈ⓐƑ匦۬嬩㊌䎲牜徶ଂ剱䪒共⩴㵐㛙ۥ亲哒湀⏱ᨾ⤥䦻冲惼ᷬ禺ㄥ㴖Т㩰Б჉ؤ搪⤦䕶䛳婡䨠刮䲥䤛室ỡ䃋䇜⌐穷䜓帯喗⢂⛵㼏䰓惲㐫䧞↥嫈⤪ᤰ㎭ᧆ㜬夤⛮ሖⲪ㥺ㄬ᧪㿊瀸٠઴⪠ᨳ厬㛭䨥㜍䛷凫俕恿ᄄ棣嚯ู䎊仓应⸬㟓性Ẁ湞㕌煇侏㇡䐉䋍•⛎য㜇⺭≩㘝䷌⃺ϋ㵕ຍ⧰㘭絆孭痽⃯⇦㌬㉣⋯懶⢫姄㇨儹㪯᷀ᾌㆧ∴Ⲍ⣈煼➫熵〺য庺ം㧊䦐䀗Ґ畐␀⤿⦺ⳏ⏚⛷榈⿉᥸㼻慶キ奄⇯ᇮ⛵㦹屉乾⛴渪㟭Ğ㺴զ滱՜ὺ祱㎁媑ⅎၩ╍✉⪪斲坌䕀ᮄᗥⲠޅⶸϵ㎹̫޿Μ痈୨ļႽ㙹痓⌨൪木Ꮚ沉Ꮊ檊䭓㙫஄ฤⷫ⫵缅㟲㖲㹝縟䯋䬸捙£㭙⯃㢸殳⊫ŊⲦ⛑唾䭌ʿ䜄䪵掆Ⱖඤ浿හ死⫵汜㝨ᆠ卺䝳檉䣵ᬆ䀨古ʰ䁈ᏐĎ彦悺࿾橿፩⧠ᐲ⭶šᥣ㋖寺ѓᐞ╂㐰೭╮奎勲囍出‗縤㈡暂຀Ἁᚣ⤍ۢ卞Š䰨掘༚≫嚨ьࡽp嗺ᒭ優ィ塵摰畣㓵䑈格ᡭ᭱廕᧠Ⴧᜬ〴ᬥĒ⪹ 碰ᑀ⡃ˣ㊓キ疺᧣ジঀ⥶ၭࡱၒქ㛇刧⠔㰫䁀 縳ঢф焙۳ࢉ剅⼁䣙র卨䄚ᖍ㱭¯吣᷊Ⅰࣁ䁄偐⽢的ీ⣯᢯圠瑶䛐ၥ䖈ଁ䢨债䟠奬㦶፡礰墪ඦ䂂̼倯儾䕹ᘷ䉭ፅၸ犤ଠnᴢ娪㎩ဃPĉ㤸ʹ噤ぁ傺∦ိᏴ妈榘߂䒦㣝Ġ㕏秠䀔䆆䳐ᬶ樚ỉ慄ᴬ㶋ಉ䓟㦫ᄑ仑嬸䇦溡乜ǣఠች´沴ԍ଀湉⠴ˠ唼ጀɀ☨䝼䱩婴佩䊰฾䐃Վǘ忑ጼ ⏌䕶Ⅿ幍ఙ忆Ჰ僉曲⣰ዚₑㆰㆀ⩮愴硼ႊ䢪僅஢䰢䊶ᘨ义䀸⠲嘅⋺䭲း൘廳哌ᕠ㱈䢈թ嘹〲ঀ皢⃴䗐⑗夅❌䬰ـ择¶ٹ῵⏍ ųڟ⠣˺扥乂䘞⎘䒮桰ಠ䕥孪䠢ㅎߙ᭩┓䆳㺹⯁⵴准垊凁⵰ϥ恆†௬町嗋綤Ðೳ➦劒激᫛侕庽畂䰊嗢䮓᪷̽ᕍƇṧ₠᧥䃬埢ဿ梐ᓦ䕥ၪ夂䫨ૌ奲ו抉惓Ѝf→ᒲ嗎ۮᇵ筵ⵊ剫嶽⬕さ൨º䘣᪯⃕啶▹∋䋎橒吠㭱᎖澏タ⻄久ႎ双ᕢ䃧␢ᵵ㐅⌏檯⧱僻畫债綰欋㞗⬸㝲⴯⩨櫅ᩲḔ䌠ሸ䃙⋔␳厪敀狪⎠ध崿姊糆㣃ّन哠ᣍ暵ై㨼㴰塻䃞⭝ᓕᖑᚲ盄㊤⩅櫺䖖享ⷐ䪻㨵煡ᘊ羉囒⫝➅෗嬺೉䩹⏨眧ᖒ低浞⻪徂Ϲ弛ዊث〷愈ᕁ䑍ᇲ⽵⇻㗚夣ǂ狛㓶੨件碿囱毵痼೎劚廌簗⿳绞唾俬槿氨ࣹ⍗区֮ᯪ兗᎗睠๰曮ᬣᳵ継實㋀♫ⳕ䶪㎺䨼⨍梳䛲Ꮝ僙淀暄檗攟丮恾⧽⼫㌉ஒ㝥媎㮪஗綎䫎媼滃᭫庫厧咷禖㩬抮抵༦່㻇械៶綅䨛志笙┠ðಯ⠿ǷᲣ㬡⮘庢㲟嚍٢殬ɣ⠤᧸ 㥸᏾てύࠁ㼬䓺ᒂ塾拌ᩃ䑂⍑㛻㑌暀ᩕ䠭౑稽⛶ⲃ乽敻〈沇津⧬笐淠ị䇙嬓摕䌡㎋熟ه㣴勿㠍痎຦槫殌乎嗚羔竪濵甀ᷥ籟ἒ屛䫞㏇㦇孁梽ᛮ卣了䤎㨎ᮓᇑ玿㨒䊜宜搼缌⸝帎ִᴫ㎽唶纁令湏ᨊ睃坘窃᾽䳜嶰磨仔⽪派ሑ⺑ႊ⧴㼭૙◧㮚㖑箿╒彫何個◖夋棥歼ㄧࠪ⩕ࡔ曱㑁拎স幻ౘ孄廖碏㟖樿ࣶ潖梻֬㭷Ꮫ▶㭦ʲ瘸慩ᤍ洠欿犮᫭办㠙奯䗚丶慮ᨘẮ咸䗩渧䱛矟㖾঒Β玨㓲嶉䉘ắ⚳ᦒ圡畷夝░曬厝俆煞疷ᶛ矛ᯉ烊㔇杋⍞秳ᱣ䟝篖㱫֜䭝崶㴌ຢ恾珰`橻ᘉ㧏ᗺ印畎ᦞ幏⛟䞊糃喝䯳᳧疝⭦䭷嬝䬺搕⤫⸻耋婠ᥗ染瀄眖ᤐ㟗ࠜ呠J㣺⛼狕䄛ĚჽẮ玥㏙囧ػ㕻⭙㷷㙞瓕㤺ᯫ໡矅㧹棽戱瞅෸壾皑犛ʘ廰Ɯ㗗㳻㻰庹癿ນ䮳伙熗Ῑ歿仛璷܋䯶๛坟ູ㋤绬౟㩛⽺续狓ʋ燽庉咓ԧ㿯嚏㛀枹叧粔灏إ䟸幌盻㾫姤↋皽ᬥ௹㹓癝ᆦ੤⸧盿ӛ⇫㺇癓᳚毣仂ೝᘤ⑞ᚗ矋໚῿⻍㎟ࠛáↄ牰琻ⷳʰௗᄘ䱏Ȑॣᯚㅲ㺤㕠䨃ቀ㨧㜰備⁷Ů眯ᭉ⏤䄯〵Ṱ䉉Ἆ㛂㾛≆ƫ焀䑙ᡖ㺙睿㵛桛ↆ൏Ἐ硄5璐䅻᱘↭೏Ꭶ⿰Ỵ㇧㲉燩᫒ੇ᠚䉂渵ન洤Ⅲ嫼疈匛绵㩁㟰禦ೲ懋૰竦㡁刀௸烘ૡ慹ㇿݧ㡄咜भὧ࿿♅㈸彤䙉幾૷ྤ`⻯灗ⴉ෽纽㖸祧端繰爻ᔧ宴ǿᘙ⑥⩉ㆸჯᏛ။ک೻⚦煵ᅈ䭸祉໻ᆇ㏨紸੘䆗㙈粘䧲䆁॰啚ߦ兘䩳㽛๑⻒㚈䙅䣭儻଀綧㩎熾劐揧ᇮยࣝᯧぇᅲಸ䅘㯾ℴ䱰糤⧲兔ଛ㋤㑖ᄼ䩘孄ᔺ㹬䦀歅啐焳燴卧ౚ愫埡㣙㥟㺆䦘疙૥憦จ䉚䕓憗圐䍸繋窟ཝEɔ溩瘋㳆翾䌗ᇗ⪦楎䄸๤穦己Ȏ睠晄涭ሑ侄翙㉌㇙஠繧⻹䛄䭀楦敎㇩瑴墇⁂᤹ࡔ皘ل煌乐椘⭄帮唈窺祙⹧珔喆癑椷畷㯧䕕幒௓Ქ㯬渡䩌拧ᕖ乃甧ᵤ哹᥺仸卅柶姳䢄懄㭉㥶མ䶥浊熭䧘幸浖⸢䵟Ⴧه如䳷ᵻ嵝笞ඟ㭺œ纅഼吹䅑䠰䫄䠠/⴩彦䶼ኵᛁސ㎴㌇ᚩ汩⒂㏠幹屪忞ባ朱ⳬ䞩ኃ橡癗ၡ㉡᳁ᔖ呹㉳ፙ䥐皎厷᭱嗭乾珙Ᏹ叨㲛㊾჎仲关可ጉ壷癴挧ፑ⟭矕ዀᾎ䧯沔୨價㘮檁஭პ穫玺玈冁᫬溆緗ᦑ㬪婫㎥ᡶ℮䦓ሸ巹༮撅琏毎ᯭ籠␏ᰉ恮㺈Ꭳᄡ硨了卣攥ᣭ憲⌇Ꮦ⓭妆˳ᆆ೨嶱Ꮣᴾ平晰嗛桹֮妀଱ዙ䥌噦䩗ῥ㱌ঃ㓫揩㜮ẓ招ჾཌ䢋ૅᑙ㍊熖਱ᱞ壏゜⭖᫮ׯ⹸䪪媁乬⺅⫮ὅ歩湲䫚ᣵⵌࡲᱯῡ㏩楦嶏樑毪㖱䬏᲎您憙䮟敤耒煨 ੣ᪿ撚ဓ祳㋸䒡㍲恽್▂㎋㗄拘ᖙ㼢垄䊼擁ⲳ桴૬ᘗ䀫憴ʩឯ䩋̊惚栁⅊䶳ބ哱ひ嵺磝埆≲渎拮笅⪣䭶ૢ哔ℂ⽺⫝ז䣳✶猕╩㈊窺㓑㨥᧋㜱笕ᖝ㼃౳檻篾忋㸱璷簜あ䂹拠ջ䑓羲⳾ᗙⶊ氱嬇ឍ⺓㭿䛩ڧ優䐲㬟ᗁ㽒᝾᫋嗳♃佲⫺埣㽲價㓎䙱㰋㚽䛮圃㭪ᥳ䄟吮ゼ䃹⛊⚣✊籱ڡᙥ⡪嬻ڪ噫ⱺ䛸浚穫㔻暾䚹㚃ㄓ浿ដ旕⑳㽰⛗✳ルẼ㊱嘚㊳ưᮐ␠␒㍳⒙嚜䊌サ㌋嚶㜋ᆷěខ凫梼ዶ㑃㕒碷竎㔙㤊繻ྞ㘥⒒祼Ⲻ⟧㱊⑹㚽䔱㱫ჲ⪧㟝⧺涸嚧◛Ᵽ姹猕㗑㍺㊸ᛲ瞮ⰺ偅᳊矽㣺敺㚭ᛷ⫊ళ⫱ᓻ⮓൸勦瑘㷛紵ỗݚ㝪絵㴏㘭㟻䍰糱堗⪻ᙺഒ石㖊䧹嬆㚊◫䧾曵㞪㝚м⓾㘷㈌˲⺰㖷➫⋱૑琸ゃ㉳Ụ㖱ⶔ潻惌㒕㕊毵廟喅㪂嫶᪡皥⽻惹伉㝙㳋具⫬౗≺ ⫔㡼⋳圽擶埫⤓ὴ回┝⎺Ἳ式䔛㒻庾⛧擀檻፲໾祴屐㕇⥈T妸噂楻࢔䝈䒫䅾䩀䂅瀨⬱䦬厩≙ᥭ䫏᱄掂偕剽অ䋂奲ૄዤፅᥤʈ戧๋奘䠼偈䝂怳䥘䴅㬸礻䣈ˣ乜礰˜䨡䘱礥⭧㠓セ嚪瑓㬛⁻ೇᗿ⍚勱目㑁⽚㳰⻴᚟㣛纺䇘癿⋻S⻜൫₧摿彙㝋㧻皷⋭瓤浻ࡘ۞瞟❻㿳䊵⒯⼊㨽ۉ礀礻䑴樖䟯⢦㏂↥ᖰ罆⵲匞⓰淚呞䫮瑩䯻䱟延൲߲ᓹ懐䝳㙚⋷ⓤ矁奛㟾仨ᔍ㷫ፖ嚷甽ⅆ䔰଀㛴炛桛䨊瘰桽硝⺵畅㧚橳Ȁ෠糆綱ᢠ㜗㢓⥓绫伤碛 ⳽۔犛図樋䶄枂ㅼ∉犰绻摜匈೛㏓潐懷┳⚆倀㻒㒹ㆆ⟼娎ෞ㑚䇺ᬥ啭偆畐⫋皌望慖亰奤稊ὐ⓬柤烃㦴⼓䶲框ᥐȆ䷣㈷ᥜ槧临溦ૺ禹ែ樚Ⱶ禭㝪㠇Ƕ᳔ย斂۷ધ侀簷⸾㚡ⶔ掚௰櫔㞅切ᑔ⦶番獫捞皬⸉Ⰲٻ᧏⟬綧䟳⧀瓌級翾姅媤綊೜伛瘌獂ݜ绘仟㟫❝昍㜒窶⭲ᗦֻ㡷竗Ẩဎ⨧佞庨⳪瑖狝㌥ⴅ♖⫞䦸䟊缇僝嗔瑢漆僚ᗻ仐㛻㘶㘁佱㗚潓㖮盡㟋Ӵ懧ⴂ溆翏䖮า揷䓖斲搠‵໐Ս⹖䏴䓟ⵓ⁗᭴ූ㠌毖巴㧢ڒ甊杔ⶰ咶柷᫕䧁⳶慗⧘䬑⻖☇⣟⊮濘㙷挿䶾癊枷䗖娕ٔ绚嫗㻖伊祗⏷⸎䳶燖䵼涴Ⲵ究࿟ǯ㖂濗㞷䘟㟞昒査⚫砟㠪䯐䃴瘦禷厺昘ᘲ≗秵ค䳁慲ß旀Ṇ眦竓⏫湠樆楹㗴⳩䝗ᯙ䬙⻞烖䭛්Ặ畲៑唁᠞畋柒䶱ὶ懗௲㗽旆抦ⷙᗖᶴ滶㯿募ԭ⤮䟰໙♻䲖Ꮯ䵈⓮晚廟⧪矰ㆺ㢔䃵瀁盃Ґ㫐碒礪糾⎣湱畷咙榭䖾樋ንዋ浉窦淝Ϋ⺖璂巹⦿䱱欫珕㧒滶惶⛵ⶠᱩ憮劚䮹Ἲ滻⛔䗁乡篆Ბ௉信獯㣖懁淚瀇䭖䏞⺁狯墐䢵泓㞇毒෮Ḽ籗䝛巷Ჴ╇䫘㷯汇・⟔䷔徙摯Ɛ⯚᳑籏㶷三ԑ措粑綬ᱍ䅏䊕ጄ崠竓掓綪涭歎絔庡䱉礷᧒䬖涥爗⇟㖡堖秷Ϝ䐗ᱭ⫸ⓝᬏ撹恇⭖导ᛁ减⢼毨仕猦ຓႍ淟ㅆ杵缊怑珯疟寡ⲡ濯榐ெ὾番姐ς忭稗஝䬅岮疏廕縀ⶀ瀖㫐瓝岭砯ۙא὏⽏໻ᯌ㶬笏を⯾涵悖ଡ଼ḗ⹻囎熘ץ淲汇㢛㎰㽤挶泝犲᲼殶溒寡弝碎⟔䞹彳浾ە᮫庬欎ዒ囼渃牲䡝⧸㼳糮ᡘ䯴澍昶㥙尐ཀྵ攻㊓䰙ṅ㳶ܜ⧄洃挓檐瘎㹝瞾喐ᯰ␹璶䚗᪪⾠ⳮ㓒឵寲籾⶟䕔ڣ穾䒞旙㴕搚經ఁ㓋拯छ␖䷷⚿嬞䟀嶛溾㼜挃㾜渖⾗侲㱔沾祚Ꮺ㺴纮᎔䛬彛筎䷔枣擓猏↙矻ⵟ⼎篰篟㔉睟Ở䏆簷矷⌟痤缣祟⹵ះ湙箺娔䦼籗箫᜝㟦☽潲༔ኽ㴯潿⻳ϐ㵥绞䬑珃溳捷䕻緖糅籮⤕濧㺿吮⼟激曬秏ⱟᩍ㠓⧧嬭ᱩ启嗶嵛ˊྻ漃宧毦⳴ᇲ䟮㬡ᶯ㠛妞旺堃姚縯梎汷❽䒖痥枌緩ቇ奾؛䮎埑㹍篟榟ࠣ堖嫽佛緘灇夦⨥ ᯞ嫔Յ慝⠜Ḕǧ罁ᘈ஥嵌Ꮪᆄ绬ҥ櫠検玕篲ğ㷀຿哪ܙ标⮶Ɩ⡇掇ኝ弅⟫㾐㳚燽岡㸚⠿柕ŧ箿揗➅ᬓ㿠睓嶅像單⡙䀶恺㹍炐᪏ዌ窖塆䬭帜眡图竹倌ࡸ䆟礽漫㽭刮㡘§浠ྃ尡爙縏㯂ี㭝椟⯼ઔ᧪ٞ೛׬Ễẳᒁᥘ䚽ᅨ扰亨晓䣨㉹ㅂ≱䐠ᔸ䲆ᭌ擎ᢠ◃ሩŠ䐤扝౨⃑ᶄᚰ䲁梙䙛ጚփ⇩䝁娴犞悔⊑䬄᜹昴㕛䘺䆘搃㨢哔恏睽˥矰⶞䌦㠄㟖绮㯟ↀ秴嘩灟ᾞʜ癧屁咛䂄悂⅌߾樀熣砕燻䃸峖ຏ嘞櫈䔊ࢍ愽ᨷ檻㢣㵑䑊⃼岄ൾ䨁礤常偭渽㪂旯᪣߰桛ᄐ䒉困㮁㢩㚄ߞħӒ昀䦣␫ᡔ焈㸚砐㌁ᨧဏ⣉繠䚷棧㪍䲓䡊殄䍾੘㯚严丂ྷ成篍摇ѣ⃔ᆬ➀఼ఘ㯞〚簌㮼丸櫨ጨ歃⪕⑅℔䋔瓨⚞䴥䐍᪸汿㩍⧐彃墪姩坜ʹ㒷傱挤∉ජ弛篂ᢟⲝʮ擳往⍆睏媎᲋愱枥♞մ栀簣㲮㿧焋䐞ర⻡樊縻Ầ⹴筤᥀䳂႕毶ࣥ⎎獨㊞ತ嶉⮼Ʒ⦈ᑏូ᭗䟷ヘ昖९儁䑤昈㫉ᅰ簎授噃⬔㡎䃈䌎ര㘊♤㈂᧜䆌䟚Ỡ䰌岩穒畻≶刨㼁爈懄ႎ滿祚ᅈ棂冬࿱佈⏗ᆄ╮䳸㴴䑴Ōᣠᚸ洝᪬䉺㭟ඇ㏴㿱䘙䣨㒀Ủ䓀⪈䄼䒨婔䝋⍌བྷ䁁磻活珝ㆃ䑜ገ岂囓䉆笤⎨ങ发弦琋汰笝䑖ዳッ渑䥬⤐揧ଢ㊑Ѻℿࡼ凷㪠Ἐ晝ந俻଴抾睴㴱䳧㸿岖Ǚ䓏某繃֫ᩃ䢫搅珽婖䫥㌰䞣ᅇ碋橘洲椒㙕惻淼஌␑䗤ᜂ㟗冟䕶០䵂℮َ潧⌸丟剱፨>Π绰䑁ዠ笳䡨糵Ҥᵵ൬⭁侧ώ範ቔ䂌ᐗ㕂爗䑨磢ቭࡀ㡖ⴋା俌庄ֲᅸ窳羪島悧≤જ⌞៥』ౢ焽䠃氘䈜籪寡擵汥ઢ㈑兆∹౴刀䓦ᵄ洃犫廡ᣤ⊴䠯嵡ɸ⸴ಬഓ磸ᬡร嚗晈䒭籨佒㤁䴛䰾⒏৴┈ᄤ䏴疯剋⽦≈冂㖾綘㢹犗ৱ㤙ᙴ䰝ƪ淨ⓐ䏊䧌⃶➘Ⓑ澴䥓䒛战剢煪繁ᒴ⏔獤㵩埩ေ箮䥑秾ᖧᙲ䚪᥄碳ዺ獒Ⱁዥᴄ⪕䦴⛹ᰄ䂲ѳ叼Ӑ౼亂㗱沘刱撛憤磅᣿ምn㥈⣼⤢亄䌉ၸ埦઀槲䛛歈䲳炬⅂㓾擆䥼⥉㺘漱㊺⥇⠉ᮨ爃ἅṞ枓捬ಧ䲮歧຾檕㈂䙵Ṅ䦜㕮㩚瓷搇ই厩嬘ஈ穬ᦞ䜐᠄緂ŭŞ悦ኩ䲢㦹烇⌸ڌㆎ⑊ሄ䐣卖⥜坵ፐ䮺⎑ㄊ⏍岉伉◺᫔縳㠨浙್劬ൂ㴹䭤⢸埖ᥘ⚕ᾬ炣彯ᏮҬ沙䶪⾹㞥㴺橵ॺ攢昸旳潩㚳瓰揕䴪㝹框戻ʛ引⚣ኌ抃䪮♅⒬ᎆ䪚㬩給熳䑾䅙✹ၨ娃暭⭒礕㋑䪚⻩憛漷⒁ᦝ⛵ၳߒ牫͌⥎ጋ焘⅙Ꮖ庲ઍ娓䥓ᬫ⏒囲啎┠㌠ࡖ㩉奆嬽乫到敚攬炝ᒩ摊㕨◣傶㏰缺画剦⧒搹ᰎ㛬ᇮᅊᲵ㉩ࣦ⬑玤榼穬奠⑞᯴幒坫商瓖㷻੄∉⸤ள䚟ਞ♶戸緜೮⽚岨務䪪㒉䲚㶾⚂䥩䗁᠌傝榪୨᳝扢㍺ラ焆㚹ຊ᧱杯ᛌ潽垩牁㲵劷䥮↡✦Ḱ溏ᦗ枏ᚌ䐝᫮݀糳牉瘼㶹ᘄ⪴癨焼敮᪗㯒ᯬ㕁┞㍪皺⵱ć枿᩾∝〴၃ㅢ≓ᑍ利೚◔ુ⧻穨ᤢ䘭ࠞӰ熭㙁m傽৔䴈⣤ầᙯ桺擅Ҍ䛲カ⌨㣣栩䊌㊸␠ᦧɢ㣛䛎ᩋ䋐䯨楆磽牅叅䬡❑ሇⅦṯ礳星ᕜ䚜噯ᙈ瓝獍䢒ⴙ䠶樍Ũ᧯՗῕❃幨孙̚㈧ॎ⑪珄妶乤㇮最匤寜䲖彅壗扜⼍䁹䓆儼䪅֢硘妴峓奨䓷ᓢϺ痺⋩勤枷ຐԽ暠僛㊓瑮Օ䴇扩䩖ⶩ㢶⌀䆞㨓晇ᦝᆒ啌์ஔ௫䵚㋙ʄ㟣⺐榕杤嫻Ⱛ嘖潧泧犥倖㥅ဵ⡼䁨汀Ί᥌矽䭫ᓘ㳤㈵䪿໮ᱩ䈆⊎繅◕ᚲ羫๫歕彷૦侑⯹˅㱳抁旞ᕻᅼ瀲Ὢ㍁沾䮞䬩䀉ఆ殰↉ᨎՁ᷵ዂोიⲪஆ⵩㼅҅䎵䦘禙♯ᶒ廫䕩奞抨⯪⠺㕙嘆ᬾ序旾秽ᶒ伓岩ᓅ勡ᷟ㙎⨅㮅䮲㺑既⟳楄甂䍌村峋䭆䢞べẚ怾岂Ǵᝈ⻢仃ᓔད㴃੖⼞ㅹ怄癶䙠ב攠坜䠪䓏ᕆ河䮢⣥⠹晤抷禝╼㤞ᮒ侫濨㳍狦㏰⶙ㄙ䁧侹暗敱ᑒ嬲卋惩㋑ኹ劆⥉⸙㪆榁䦚槢喌劬壋翮壌壬㎪⸔㓅筆兵⺓䖅磴坘嵪囉杒䳅嶗争ベť⥴㺕ᗇ៟暪罪彌ೇ狺䪑⾄㹉᭷Žᦔ᧓ᖫᥛ㚳㳎䟰拕䨺甞㒙㱤慳䥮様稵ᎂ濋勌ዞೀ欞佥⬥䱴㎸Ⅸ繭⟠姊秒䡉櫍劰䫚䨼㤙ᅇ婻楧敆嘀地嚋懌ᗷଆ⩆ⶅ㖑㕆ξծ喰嘆ᴪ禫ヌ壞સ珨䪵☾ᥴ㭼㥯⧽埪噋׊擫ುͦ䯉䫝㾙㼵¿啽䇽ᔺ兲柫⛌曜欞橜૾〵制↴䥱㔮咶咇⟽䭈ཕ㋠毶⪥ㆶ⏴᭳ʾ◭唚孜昋淈绍狇்䨚∕ၗ繿⇉姣噀岪夊৊绉᫂ᬾ⡵㱅垆≴撐旪㧊夺玓秌䇎欈ᰝⲕ⬁杴䱲䔹䕂呸娊喫ᙩ懈勖氝ⶵ㬱祶潲ක㥎ҡ彄䁋睭㻖ᬗ歍伽⥵濷፸啯㘏ᔀ倦挊滮Ǜહ嶿⮣失㹗䡿㖀䷐㓀᤿㦊ᠩ⋅ڣ櫰梳㤕⥖佱ᖙ甴ߩ司瘋恊Ӓ助毊⫥㭕⬙坴浭敃哱唊䆻⚊᧑䛝⭒梇弥歕拶璀瘀㑙嫼吻淬ৗ㫇Ⱇ⡂ⷵࡉᖴⱶ෤䞚塲䘊ᒨ⧜ᛗ厬檫ロ⣇ᬲᥳ甩㕦帀唺䵋槞狔小⢃∥扗疶䵤䆶㗑壇ڻ櫌ヹ㢲尘歋⍑坔ᙳ湡䘍㕏挊堓ߋ秃۽䫯⿹⤵㣴ࣸ熑嗊㜳ᬶ䬋熍曁圜⯛ਸ਼六å㋶䆔畮⚲峦䖺ᅎ⫃䜀嵍⮡⣍嗕⠊⭫秝焩埄穫⊈㥳㋺孥Ⲧ唍⃗价ㆅ浧ᑥ孖区㶌㻂᫰㯔渻⸕籗瓷⍧ⴹ㕭宮啛⩰ϛ䲧寓〻➭෶浴獠䶻㚒归对㑊ᑈ⌲䎘⮱᳁䤻㩡戰䔼៨汒㜫̭⣦⌕ർ㜜䑥䖱䑷梊撦᭫劃˚牌壿㉩䌌㚸㹥㔷昴祆䗫ьሃ᫣穈秗㣪嬁樵⤍睵櫿䩣⴨嘽ᇌ䩻䊎巒᛬੆榼㟍乖坴箂ⵏ㚵᙮䥋㏋ዔ岣⭉⿃✍㧕槵㺞ᴡ疡希偋ຉ˙暬扊椗㛽呕焁番Ḃ啕堢䡺碋㗊目橇ଋ㵍㲕᛽掇䗡痼学墛冈瓄ӎ䯃棇╭㤖壸ނ㷖㕓幒檚残㏃㛷狖漅⦅㼄眿敱䘛㟣劽≚঴㯎ଇ㫮汥⌽凕睱⽰⧾璱卾䶺֎გ䛏ዕⴽ㕍犖绹᭷嶗嘏嬾塃務㫵⪳汋╝ࡗ߾供᷏文嬮瞻喏寉໩ᨫ欕♭曔䯺歸⸅瓾卮怋杉彋᳚穿⹇㝭劕䛱㾘㶴砞厞䳻䇎矂ࢥ寮矫㚦堕獲条㗯撒宰坛䀵淊Ȋ樮淍⤹ޗᇽˊᵥ癪帡䢚庎揇彽簕䮠晅掆৷䕮䴤喷娾添Ꮜ瓛皴檼ത㚽἗槼羃淩皰㑞䑛殊䏔絘㌈ᰵ㝝ছ៲㶊綈矏圎晛尸痋弊㬋䰗㠽绖ϸ᭲ⷴ㞸㓾撧ɪ仓回ݻ燧Ⅳ簮篻⾐䐋埈㺤䔦᪬珚㕒樰氅⤭┅翿᙭⵫瓐㞥ᬧ‾៌烲筀᫧㋣㰖㻳ヿ㶧疉剁爦戼撍Ȇ篚欛」氯㱛惢瘑璭ᾱ淲฾㏘ᇇ珹⳰⠝∇桟ᾘ䷬ഠ㫡憛⤸炝ᆨ۾毻㱝⬮牐ჿⴤ痹凊䨛䦉㢜缒䟋泈犃㿴籓䭲疙㑓屡刚瀎ᗃ↱竔ᩅ屃䡫惵ὴ娃กᏱ嶋梍ᥓۤ婽淑ⳣ且淽ĕ綎ා៺䈚䴽⢙盱ݾ歩妃⾬ɿ㙧㶷甄㗑喻沌㒓㲲ڢᾟ⤃倖䟽އ⌢嗯垎澺紿秘ȉᨪ⭨愅海幓惿◳㖼嬄滧ぐ࿉ƥ䞼ᮘ硭燖濱羯田䲀㥑瑆п旷爊➺᰿⤳Ⴏ婕䊘絴⏙唱䖋圹江缌✠ᷤ悃ာड़ᣱᎇ瞇刑粧〼劙↢䙈橇⺳ᇖ做焙ᐏ砢ᨑ准爽咝ᪧ箒涤沭旕᜺偺㶥囂㷁䑥ኽ݇曜第ᠫ㣣瘯˲᣷ͻ痊㮡疧匿篟廞➉ᦊ㺳ͬ䅖㔍Ṇ䴘㇑炇㸼䕁冠䜆᥻⇳ပᵒ㤈皇ට⚠嗚㐊囏↯☬ᩨ綢ᒮᕗ甒后真婩紋₾⫖懪緕᯦夝⣯畞ჹ⍭亀㻉樫⚿忞㜟ڙḰ⍓筬唵ᦈ⍸⟂㭞䈂Ĕゑ㺶槖⯤灍彯出磬㏊䱖㺆畧బ檆̛ࠞᨯ〳î捝モ㏩䵆㙩儇甿勝ᦺ⠌漧び㗥䉕ℏٴ⍴䯮炬䵄௉䊪䉥沜ఒ熕樵䅈摜᝔ᮂ㠅ɍ䵾㕥㪔㙷ⳤ̹಍ᆂ±硘䙐䊪㬊⣏⺵ਭ殸⌄വᘰ礹巋܈廐円ㄾ晓ਝجဈ祃䆯⭑崜㥫ྎ㶱愆匸ẍ挗ጢᥜ磃⁯纃泼㌢Ҙ㦶瘇ර悕ᨛ杧ᠽ㾃㔬Ֆ椋獓䴈㖱䴶斻冎⦦ᘵῺ◕屖䙜ӻ௄埌す梆瘽䲑稙䝛᥇㯓䍬⽝橬̣二㭪症உ䦔ڤ⟍⭀燳槮䖿䴄皳疜䋒斋䢎璋৯♋Პ弳ᵎ擲歹玦ⱬ㎱䛆懊檏熯᜼ᢏ㢳䙯偒潸ፏᗒ㎵妺彩㭏懅ܯᬃ㞫攦婕ᳰ厓⛮㉹媷势֞䗪朸庪氣置᯲┛ன䲹㗥䗫ೈ喆彁嬕Ồ瓃孎牙㳭珙൙㑔搚㬹▗䨃杊塲立╎糞紆燔້㽙䶋♋岘皧䛋ᮊ炳௔ᥟⴗ⬶伩㛆玅㚼₁匞ᜂ廄⦳綆⛑ጕ䐒ຒ㉙儧炻䦑ৣ䙿ỽ╅ᕌⱐ欜⌠ไ㳵摶殺ಆ姳囗὚棫ݎ፻睼፤ᘴ〩䏷ᵺ斅ㆿ㩹ᴐ澓獭⛙笉⯼⺬内暇Ꮋ㋍㗠牥᧔ቃ䮭˖甁熫䱄㳙纛犺䖇㽳ٸ孚毃்㭻洞緿ⶮ㹭砂⍹₆易晆忒掫煌矷⤂䌩盽㡕罇罼⦐ැ⮡尬瑋婌ହ勫⯺ⶓ㬎佗烻玑෌ܥ奦戓࣯滞ᛩ⎃ఱ崕殝⽽溒涫㝄峞ⵓ㝎㓳唜䮊滍㇍䰺繻䇋㖰㚖墀澋☮敒㮋⭦泜㊍擗煸ᖌ◾垲孊昝忍磗㛠䬷ᤩ㞅梷ॼ㦒痻朵嬖硻奏凙狵⭴渧㹶囖嵽Γኹ♁忶樻Ὤ懜拿喃ⱗサ篖↻疞ơ埧ᷮ⪹এ㯝䛻孎沀偭浜㍸೎㖻⟝寔旙摬獙⃷㨂暧㷍榇ൿᚒෂʾ᭿㣻⼌ᷝ嬒㮥潃㞱狗䏾䛋壧噾仪拃㲌叙㻧毮⾌㣝禖ਫ▅况嚋夶➕笍Ꮥᓸᯭ淓㘉欇淺㆛䶳瘬塦矛Ỏ⿚㌋㎛๷㺵樆壺㶑緵䞿婦晝㼌卙眔䭿洛㻹䇧便⮀Ϫஉ嵠㟙䃎ჼଌ⍚濉㟍䲗۹ᱞ᷸༤廾系续႐ἀ䐅⳿㱕営揽ᾏḉ㘫嶶棛ƌ㷖㖇筴䲫㎍杜ᑘފ䏭㝽ᷰ燛坷䇞Ǥ⬧湘㴑殊᤿इ䎤໏ᵮ缍׍凛盦᯹濿㠰瘯㣺侗窹ཋ瀛㓛戾ᒓ㿒䜴漛ᛃ桊䇸涌ᄾ㮊⟁㠓ㄻ罜ឋׂ盡㈥圫塂䣈・ृ熢枍硏崫冲ଣՄ獎娶栨憞⊢ǐ已ᛦ笹ɠ⋩௦眱㦒Ꮸ摻㲷桿హ墁榻׮⏔島欌涉㧭䜯䙟榛䎾矯庱羧㔎䧔ᄐ䝮ඖ㹝嘮㣾㊊㷣⫼㾶狳懬䧟櫨ḃ䳏〭窮໋善ᖽ睠㪊痛̽ۘ歧㭐ấ媃惮䫎ᦄ㏋࿳弬榋Ꮌ㋒哬枳泫㢣縮珸曁㷷ᙨ㹾瞭泬糓✐㭈Х㿼瑧౞农᷻䛃妎涧Ẽູ懥析ᶻ㺃沯緽഍㐑佥夾晕箌冘爌杏⿜籽瓷ⓞᎉ⷗៨歁濻唿翘৽㮺ᶿ㈣厗ݟ䌚จྯ幥悇怾䳳㨞ߨᷘᎺ揯瘈愓ᗷ从娬⩧྾㯳❥ច澘缅暗䭿箞䮬竧椥憅ⷧ᪑؋⟛ⶩ忕乇泚䄘病✁屮縧↽碐ᗠ䝓ಇ㚣叮拙㴁緂⾽奅紷㉼㶟ᗷ䟶ᱷ㮃喖翺滛㏦⽑૱稷ネ矔㨎▧沸㗫䦮ӛ亊殫ྎ㨘瀇㯎ⳗ予殷ᱯ㥋咦渍㊆㪢堑幹漓⠗溘枏䜳倘盋堛儉儞业ྕ㬭會ࣼ㓜㗬㠋侼缻住ᛞ崂綻⽑㰾綇᱾濝熓垤巜絋楎狺ᖅ䚲坉㬞窷䎚榕䴊筠崣㓫墖ⷝ殛ዣ垃帉潫ܾ᎗淡ݩⷼ癓禷ᗝ挎緬๽㲽穣拾玖ኛ䜪濮烋濎䫘㬕ⷚ⺣㢅掽悾➁㤃㜲佖狫亮恜甂ή㙙㵕瘻ถ䷑䓺ត⺑㡛悯盟笝Ϭ㟥㯝樗圗ṵཱྀ㝯淟㭕䮷м⬉㮩䱷㳆砗畽兔ȏ㠎伏㛻式汜⌏參瀊婣痻属签卲簉庚ᖧ礎綪㤎㐗⹿㮖氇⭬㿛稂埄὎砕倎淭暟❭⿙⬴杷ၟᦘ握枱忖碃刖䣞眗ᷓຳ㤕洗哿䤗㔕瞃巶㎧纖࿙㾓琒⿿妤癯࿼⤖Ῑߋ嶌砛砛璝⌛㮶ྗ㻺㈃͞掔㐟❆㵼矫帯㋚徟䞵㝃᳭汧Ӽºᐑᝳ嵭㍛睫廛ᜂ簁⺟弝柯䨽紗ⷺ係丶㹉枻⚛Ȑ皨ỷ㙶☯㤏夛㸂྆㽁熇弿௞娔㯳笌碽枯खɽ㘜⿤㿯㩧睆㶘ਊ審䪋㺔曎ß嬗⯫ᯚṡ翃璏憜眎ᯈ弁痋癏叾ⲙ㏧砒㹱瞃梯磙眞柩༼箫爳Ƚ猟ᬙ㟈ᲁ簝櫎㒝國䌪形㰱䠓榕ײ憔䚾叄瓰末ጌ─⼄仺⇻☫ 㨰夢௝ބ祂摞祛䐛搫෦ॉ瑤綔⪞兹嵆畴玒٘徻ԏ亦ଟᾉ+ᢽÞ䟭僕ф縥竛籈ࣙ爽ࡋ恧獇䑏璃䨊὆ᤔⷒᅮ筇䒧ؒ似㑂悿ᪿ㑹燙஥ႉ䥥摏櫀緄♋恭ƬȈ嗳䝰愳Х䇒䥤ٍ毆ᘠ堩 Å㪠jҡ䖠䠬[↊⍠¼ˠ〯㬢㓬劒䲈Ꮌ棡纸塂؋Ǯ澏ᣟᓿ渜⾢廑ầ䵏枙☒砈库㢓罗⪮┒珩དྷ㶱爇翮幼̆嗠བྷ㽩䥿ᐵリ堚彋䊋綵盟䱃民㣣㼊⅔ᓿ஝⸐絍怖繛犈㏞ሥ㰗ᐯ㾹⌗挠ᾜ㥧矧ྛἐ粻䄏柚挒箱⾲紾穟Ğ搓㰜䀜嶭粹揾ਖ਼ḝ 癞硻潓]ഀA෴֝禇倇痰刷筬⎈嬚⢧⾶ࡠ䓏珂⎜氒㟾羶罻磿庁丝㠝怗㼈朏矟坃縑㟒漣廃㸎窧炊⠋䉟ᚖ௝耚漷☊痸様佅乣㰳秨爣⋟娏࿶⿽煊Ζ⨋ᾷ㏇偃绚呵竿ɏ捸ӟ㎚㌝㬘瀐糥⿸濃羇⣯簻移玟抺৿௞ݠ漛ⶦ而※濗偞繡䇀ղᐫ抛䙷ࠡ孼憸⮐個㛪`罕ⰹ㳽㦅炳撠⎳⮾⹬फ倩夁E⮲佨㬋沘㉢†ߥ廮䴡đ櫇籕稊䃟棢᳟ᔡΜ砛Ⱅᰏ偁䁭彆Į籸ӗ玀ᔠΠ枞篡尤簕瀷翦ᜭ偻炦䀷ʑԨÈ᱀䬠籐咐䰮斆じ徥䃲纷緌ۅ̀ᑵؠ㔀㧠憂ሮ㟍Ἲ䁽䃺ƮЋ筘એ最␟㬡༜尤砭簏恐ၾ୕㻡䇢٤ຨᗛ塠甎⏝嶙ⴑ七㏿埋଩⺑縐磨ㅓ⮭岏㟮䧜樤଑⢄⯫漼Ľಶ竷֨᳾幀椡Ტ䕰⠮怊䡟႗ʛ縮ʼ۟疐Ḛᖠ实ઢ怚㸕砻翿徫湀䄪⅐ưʈ჈ੀ䂊簣℧琕箢塜羲⃋ƴ˖٠䜽↰✈㙡㾣她爭堳塞恩彂䅏籼ߟ焐ᘀ⫀御᪢ণⸯ吱績灤⃧䅍Ж礧瑛抻叀欞溢続ᙕ玈ᯠ゙ᖖ窤㲐㥩煹惛乯ᬞ氢㨥彐澉ᶿ₞羊延瑏兌੊䈐ⵀ氜ජᘛ㘬ါ塒࢝Ă䄧΁Ҽഐᥰ㴀畡㸣䢧㈱尲࡝࢓ℇ䈚঵磁䈄ᛐ⾰牡ᾢ㺢礬橠ыႇ惼䇻थݠش᫨㾀䱁㊢炧┪码㡟恵悥⇈䌺҂ઘ἖圩᭡獜ᴤ滒匋毤⎴㼡ǔ文稞垹澵䢯ኞড়⨙✒琴䯩禩⼠仔㱽᪦熨ᬐ㤟ੈ䵣䂧䠩樹塏⡹僦⠰䍍֪໔ᒐ㷠擁硢㊦ᄫ䨴౑⡽惐䆎䋑ܸ୬ᡠ⍰無㐝窥塇爵⁋ᢚ⃬䇗⁛ۻ柬ᆈ㑰瑁劣▧䨪䨶㡞梌傠䅈䌓T๴ᦨ㕰䴲⹝叹巕>ᩰ䡠ド繡䎷ࠒᎠᔀ䗧㢁⩢䰘吪綇⑆㟆杲幩䍮ᮏ煠╀࣠杁曣☥嬯ᠳ汛⢗惼戚粿僰࢟敀૰夁㹰斦䀔瀹ⱒ炍₴⇡̋ҠἈㄟ㐁㢣⾤ሯ㸹咫墏愔慄儭ࠖ૴ᥱ䢐䑁翣䖦®ᰲɛ息罧ℰ⎽߮୤ὸ╰䟁䞴亘䐓࠶㋼ᾢ佨ơ䊄۔厰ἠⅠ戡矍ᆥ䘮䘱ᡌ㾫࣓帡嶆ْ๲掿䧐䝲㘩ᦤエ⨦䉏ᡸჁ∘∠䝐༼ᮈ⪐価᧢亦㸵嘺ࡆѣヵⅼ䍿燩ঌᖦᅨ燁廣¥ⲭ㿪ч硡⃟憊⌮ԡࢼᅸ㪐喁姣ᑦ䴦儸㉖䑻匼⅂Ϲ᥻㑫慓娇þᅜާ捐‶屉⁼坓懋Ყ㤾㚸Ἰ㪯᳡慬ᖘ洣᩠㿫ᢩ䣭⒆⍌տ瀴᳄㳰縱ᇣథࢮĺ㡔ѧ䤐ሒ䌔䒠ʢႄ㘨掁⟢㉥ࠫⰎ汇҇ゼ愢䉰䗐⋢ᐨ㹨綱價㾦丐⺬牂⡩ࢤ↕⊋Ӛ౼ᜤ㐯အ皢碦紮万ృᮮ炮ᇤ嘏㯯瘯澗咀璾㝝⨛启:手⁢ㄙ幊㵰灌ങ޴㙨刱喣絤䓤夻㿼ࢍ©冤⏴䛙ೲ፴㭨枱嵂⥫璨ⴺ橇䕝梮兄Ό䛁ช᷸㹨惱⢂磹炨紾⩄傗椂ᇵ⍨䑚੤᝔⪨毁罂䭦ʮဈ払޽圧义⍖䘂痼ᝤ㳨縮⏣ᒤ䘭Ḽ俸瑬ア℻⌜㧭烿涔℡ḁᨵΆ碆纏来⌠Ὢ䋑Ლၓ眧擯均㽞㝰べ砐᢭冫侲Ἶ㹈絀委䎶ᡳ孽ࣞ劽䩊呴唋⧱セ䙲ᙚᐺ㢚޷滨㣓ˈ炃ⶦ㪫㸿ቕ瑲ᢧ纕絧׃૊ᥘ〈失沃孥敱絀扔⁩ᤑǉⶵ㩚爳愴㘠滱䆣䠥碪笀䩖䡺㽫愠峷㦇烽抸㏮ᗑ̝ཤᆩ㴳ًど⢢懔ʽ䑵খᜄ⻰翱姂廥ᓱ笷㯸ᑢ⽔溌拥孨஋椴㱘祁˼㾋⮮刺ⷩ矄悩Ȅ揹䚎坪ổ妰漞㙣᪘欖䤾呝ᱭ处ᆖ揓䕉࢒ἔ∟ᐞ⿂⹧冫㬹䙇⑥ँẼ㱚笑ॣ機䥈傮ᇽ宦⦯ᜱṖ䱬⢥仏渘䔽൰ἤ寘悑䰣⥧⮔猻䁖璅墤ᇫɓ䐮ॣྌ㝘烁☃令垭㬾牔岙च凁挧竎එ櫔⧚ⶑヂ付⁭䠵੄◍潼⇮㲩壧ྜྷ檔㐗⯾拜楤⒬༷偃祁䂼凉䏺䝻ದḜ⋨洑濣⍦Ძ氼幊㑦ᢹ冀ጆ䕕दᲄ␘睁〃嵥㎬縷橎౿チ兔搃硛ࢁᠢ⦤嬑ᘳụ朩礷䙉㢕ᣯ㫠ϋ䒎೙❼⟀煁ќ䷥抭愌᧽ʒ྅缎㷐⚙牰✗孠暦堂剥媫ἲ㿧䊓梿煔ዾ䓉ైᥔ⛰禁ጂủ⬫吾慆䑢䔘ሄፇ䙰丁ᄂ㾤汑ᄲ⣃憪傰緬⊄ჷऺ⏼▉഑ᘄ⇈湑ำੇ㟵䔱䗿㱺དྷㅡ捥㢧ఈᶗ呐䱱栳穇㤑ឆ緧毖ӳ幾㳈筟࠾ᰫ䞸睊噣ྥ䆪為㉎扬磰䥙搇䝘䢟摸≤宩槂恦塮碻㡙呱䢶䪉揾ڔ伩ቪỸ綩ⱑᅇɨ碃ी㊁㣀৥挲▃଑ᭂ←澩䗃媚ম稳Ő泌ㄘथቩވ䭄᤾䢀喚ڃ凥᦭弼ٸ⑴惜䥓Ϭ✼㓑ኼ㝟㭩糃㍆઩␷Ṏ䉢碧ň揥Ԭ亁ቒ♤珁ἲ繥籭攷祁瑴磇兽ኪ䖤倘ᑂ㍘傲㖳惄䬩細䥝汮攄䥠搆䐼䴦ᑀ㦈百ὣい⼯⢴⑚ᦥ坂䤣䴉䗗੍泀⨄稁嚂᭘Ꭽ稃㱋㾰礛懍ግ捬䷑ኪ㬴甩溳䃆ᄳല㟠䒀攘䧣ᎊ䚬䲢Ṓⵄ義ᬲᦤŪ簾䕝Ѽ撥⃫ጶ❤䰞᫄ㆤ摉⤳僆癮礿奞ઁ擶䅴博磲䭙᜼㺴爑᯽墚䤫倁๗沛㤋煔䋐⟿࣠ᮢ␄旱᠃猥Ⱬ㒰ॆ㊘哈䧰冟䜔䵊ሔ⹄䅉╳⁄慨㔷Յ咇ӈ概劢┺䮭ᤂ▄濘䍳䍦䴩᪴䵌檂哈⧪右⚲䵩Ṫ⾐䖑⢈ఙ綮撺♇岛擉Ȍ⌻䖧ৱ᫪㙣ⴖ䚂冧ᦪर㹐埇㒵ແ刺❰瓪႞ᒤ檑⑲ქ㪯暲䔾ᩨᓞ䨃⌑♵ૹᑪ⎘砩᪅䃤᭪䲸嵂䊒瓔⥠剅✶䫥ᬺ≘䱩係ૄ卮嚶䵊橪ⓙਊ利䙷௱ᱬⷔ䂑⃳ᨧί夃浞᜷ࣣ愷掯ќ䡑ᦢ⫄悉┽ሦ❯悱ㅜᩯ攑熏Γ▾俵ᛚ♴紩㥲寅஭紾幀ಆ磲⦹卆⒊䵣ᗊ♔冉˲勆⽮䊢ⵟ⩨棌ᧀ劐杆䵾ሢ⥄恑ϲ擆浨劸X犂䃌䧧㷊⠚ಹ斻䵏〹搲㜐䩯Ƽ擣岇䞜廏ቛ♟ྣὲ₤捩䅳㳤津ᐋ篰ⲃՊ㻱Ს礈䝶ᨯ䉽㵢࢝⫦ဣ䬳˰恦➎䉪扄⧋劶ᮂ۬囚Ⲝ嫧ᘡ欿䋿࿕❣㆕ᶭ䘈嘔ڌ㒘䝁䣳᫄䥠ᔳ啂穳䓤榮掐暌俣ᵂ☔戩⡼㯦枒碏峿沓ࣗ䧪㌤稡䤕ᶒ⯴䮑䤃Ớ⃬犸䩇ቻ㎓円዇◉乮ᆌ☀争੒秇佭樻ⅉ䙦瓓㺑㍄⟑久᧦⬄眑⽢ʅ瞪঳͇掼೼夭搒朖䧙቗䢸䇱⇲ɤ䝫弸卅矟瓜৊㌰撅ઉᕤ๸紉徳ඇ䋮檽䱆䚔Ⳝ熫拚枺䨋៚⪸䁱俳䩇奩Ծ婂牾ⳍ焲㎻䛼之፛嘅↩Ꮓ⎇㿐亷湕亪ፎ㇉⑃⒪䥝ᠲ㴬恉囓➇羨嶵ⵂ橭㓄妥ጘ旽䮻ዂ⦨䨮䗍㷧殮皵᭍癿㔉ᨔ掄摍䧞ᗪ㡬粑ഝ১⧑亽孆栩ԓㅴⵥ╕䪧ᤶ☼嫩噓䁄㱭疴⍋䙩ജㆄዢ摊«Ზ㝴庁ᗳᡧ⽪冻㵜媟⓮㥛刨斷௹ᰄ⭔穩⃬❄䠑඲孏穵ⴜ䥏㎲攍ేᏤⵌ䴖组细㮫‷筄抇煑ᆿᎡ果俋ᛈ㲬懹䩒ጄᒬᚻ᝜≦攎姼珎斬䩴ᒚⲬ粱ᆓ欦୫㮿⍜㫃೏拒勁ޛ䳛ᰎガ缉ṥ笈浭⮻㭙婵㢧奕按❝䲻ᬖ⤤篹姓哅⾨悶⭖ᱥ᳚煷䌳ڝ痜ᇆ㧄䤑恜揧Ɱ㮼ᝈ皈㲳姘吅摅䳕ቪ⾼嫉䄓ࣄ໭㞺睅噷炻榲犌䞯䤛᧾㋔搉䒓俆篮➽捍ṧ璬祿卻▋䬽ᶶ㡔垉ⷂ䂄௪ᮺ䅞癤ョ䧣厾⟷዗Ὠ㱨曹嫌濤᫪லགྷ硸峖姱珐柌䵦ἶゴ拙ᕳデ篩熽䵁繻㳇祱㏅摯䩔ᕞ⩜澄ᤓ焅柪嶸佇౻璡祧ዱ朷䳷ᾨ⋜溙㲓稆㢬䦵ᗨ纚᳌禒㍊⑉䫿ᓆ➜䪹຃叇୵亰籏㙪ഀ祠ு䒗䴗ᝊ⯜堙䓓ఄ㮴ế罘穰糧祬ி敯䢯ረⳔ䊉㏓捥塍⚱捗乲級楜௳枫⟺ᆮ㍌噙塒㤄㑬㊽᧹䪅筐懤犐ᪿ䱻ẞ⠽⪥㏃≤⺨↵祉ڃ崆㥎玺撁䤗ᙁ㡰糉㤒अ恊⮻罀ẜ䋡禠੧柸⤏Ḿ⩼寙䠪抲敮㡱罇準擟㧪琄◺令ኡ⢌坾㗂㨅ྭ঺䯪矇唂䧦獪♏畏᚞㲼忹᪳♇囬偻⭚䅽᳙榬猵硣亭ខ㨼夙㯲〵壨➾烃᩿粵禢牻栐⨊ つ攙倫各塏庲烖Ɠ⊿秏即暱䵿ᣁ㶜犥ῲ妆⫫ᡰ͏ṡ崝憥珡ᨈ⧈悁Ⲽ祹盲࿧䡌ξ⃩ᱦ䞄᧭爸᜘⯈屴㇢奱䤪俇⑊➵惑呻⋩䔽૮ᛴ⮇ά⁂彥₫∷坩䖹嵆熜糛䔨੆ᐫ俕ῦ㳄烹琪Դ䓯Բ䝀嚆⌜׈઒ᔭ䨛ዬ⌢棖⬒坦琬楂৯䲁⅒㺟㶒㬫ఢ毲׬磑㍓ዥ稖㦷ᝧ∫⓻᧚⇙硙䥢支儠ᵅ坒塻峫ᔋ䟼⾱ύ䣆甜擫煖ᨠࡌ掙დ愅硌ぽ棐Ⅼ⒢爁ః晤⾠媜㏰䏉布श楩㪹䃏㺞Უ祓㏶ᗒ䥟᩶⽂以忲樴ǭ丏湔兮杛祮獾ᛓ䴷ሡ▢泅ࡳ⸶䙍嚷Ӏ㙪勬䦰䪲ធ䥨嬩㿌䅙嵪ᓈ㙍⛊❟檔഍㤺Ε撦䣐徎⦰儩䧹㮆⩊޿啋兿ԉ╌ਠ✬⪈僉◂䫥⛳匷࿩愊兇䗆劳爛犐ᗌ⯪戹セ⇅䌫礶⍍᡻⥑➭ⲻ秹籮ᚥ䴈奉㵒䏅⮫㐥㍋䩲瓗᥸挜敁旡ᖚ⭴崊㴲嘎ٲ卛㎗琸⭃癫㓿⧙ఋ᜺⾸嫖㩒向ኪ涶槫垵∡亐ⴋ׵૰曻ఐ冹⿒峙娒㦶睬⩺啓憛⊥椲䯮ៜ⠱Ὴ㡢䧁㛰ᴇ⽊玼᳍榌䋤վரᗏ䩌宭䓒焎᧪滆洗㩸೑㥱㳧⥅猋ឌ⽏ᦞ㊼笞⨪嚵䇭ʣヘ㹻挛☌牸ᛧ䰼剑〒牙☓約ᅩ㱺䳛奨┉▿௠᠔⸨匉ٜ䁅㜪⎵㣫䡸糎ᅨઢկ淠坅୔凁⺒碹ᵪ灶㺶摿᭕㦒ઠ榭䪐◍䦬凖㋢囹緫甄ᯯ̅叩祯䋜ᘍ牏᜜⼰剈㖪毅㉊༴⣍䑿⃚䕫猜ᔿசᑑ⼘嘙オ捥快㞵獈煸ˋ䖀㾘䗊䪽Ⓤ噑ጩℤ䰵兊ࢵ皩䱸⃜溜䳎燒⯍擁ᘅᶘ⛜䟌㰢㚴Ⳏ楼À䖅狐⦦⭨嚐⸔ⷡ㷪槥Ⓤ皴瓉⋛ѽ䬌䄮⩒坙⾂倥␲攵にṴ❎祲注⯎Ⓖ姘狕កⱗᐹ⊰绅Ꮲ剷䍉ၱ⭓㦂挂䔶䮗ᖴ⥲屰ᡴ瘵Ꮺⴅ佈屳きᖋʿ攪牘ᘕ䥒唑㐲绹ⵊմ勎奾糐ᆉ㔛ᖫ⫢᝚⥂奵䀒䏥之伵櫉煱坛窆糡啚玦噯睌巉㋒戙惋⁴䧪汿櫂ᖉ˝䘒⯗ᚭ⩲实⬪拡᧋㘴盈ࡻ泏╳䊪嗿牎垅Ⲙ儙㬊囵⻫ᙶ૏㎼⫘⊄㲿䘍㌞ᕍ⢝᎙℺熵⒊坶㛈祻㫁ᆃ⫴㚃㏴ᛮ⬳ằ㸲䭉⊒㵴⃨䉺䓔㪃櫈旯⪡唣䭾漹✲攌泃䦷㱏⍼䫚ඊ⫸㗷ஶ垗䩧ᖵ㌪๵咋晴弨捻嫍禆ᓏ䖧⫪圽Ⲓ動⟜嫵㊊湷ᗍ猎᳒籺ʿ◞⫗ۄ⺿怠㦺亥げ㖶ݩ統㝈把૪祑⯋暏瀷䶉✪媅婊ヷ燏楴ᣘ䖑᫵啒௶哃⣆垵㕺䓕⥪䕴泉ᕽ囅繴̌᥁歮喧⡖儽⣺䵵㍋⛷櫈䥻ᣁ疎挌㦢⨹嗄⦯惙⡊矉䴒ڴ㧊䆰᫄嵯ᬆ旖獻ᒣ⽳Ⴙ⩴࿾炽羙⊔І慭䦙ዐᚭь擔䦢愘㺲噮斃຅⥋㒡ờ䦑❮▾㌑礻偖ᗂ䣸情Ó⛥哎俄杂ඎૈ㘑櫅唧⸴ᔉ㼴暕禋۵㑍⎵⛋斉撿ᘎ櫫៚䤊嫑␊䶕჊痴䷩ᜎ૒溄⫋禖爥噩ऌ幉㮊峵埪୷●朷囎ⵢ糋瘓䭉➮ⱎ喾㾪礞窊偶稨ٸૅ䵶⊹ᨚੱᑗⰚ巭⺺姅䱪懇ᓌ睲䁩ᥱ狝痯䬃唖⹞嬞㦬䄅ഊ乴䧈⭿ǆ綁㊵儶毵ᕻⶕᎍ✌揖ၓ內෯᭼䓗㲇ᬅ娟⪾哗⽐壅⹒倭揫㑖࿏僿⣓ᦔܖչ氎ᕒ䴁厓ᛚ熅䲓䵵䡌ͱ♙綈状祯減✬༚徣Ⳝ䲵椻䷵ੈ⥳峝嵾犪ഫᔯᚪ⩱娣㪘稅䄋౔㫪ᅲ懟ⶅ笌疪殱坡෪姹㛲堭⭊᫷㋐繴⪩䖖∶ᗒ歔㚤滱帳㲺浵湊展滈澵ӏ綕嬟╺Ꮖ斩⻌园⛦䒭Ȼ㿴ᲊ㙴燏䶁抺㧧௜㞫⥱倽↦檕晒䅗俍ヾ໓᎘橅㗱毂㠅ⶩ妭⾊曕孋䧶懬ᘿ۟厐ኵ㥆樸穀淡兩䕢冭⇋㉕ᙊ恾㇞⒅䛶㔣勭昕ⶖ尖㙪慥ᮒ牔岈⣸ⅈ⵱丶䦔ઃ噁୶奍ⵦ拵砓䅔悊ɿ睒፲暰ඍ᫦㟋⣥Ⴓℊ䌹㲊Ŕ৏㳻槄ᎌې䶣᮷朜深婗К䆭疺戛㟩ᣱᭇ㍠⬗啽⬎⟅䷌嵳⻦䒅㪻羆嫍ჱ䋄ᯋ⚸䷞ᰆ唔䲡忲⍦咥Ẓ͖廢ೳ䧅⵳曚ഽᩆ㜢櫶娫⤊絍瓊楕ᦊ䑽㕑㎐暤ഥ歶㒅䮸劁⹪圅医偶ら拾⧛喁暰⊁䩮㗂⺤嚥↰壵₼፶桍୵⋖ᶛ⛩⧚⩯嚺䩆埳⭦嬩෋泖Ẍ缼秈絯ᜆ窩ᬌ䖢欉凶┊呍侻䳔ᚉ䑻捘篇勑ഥ᭍噟Ⱄ怅㥶杵啺磖䷨櫲盇絻嫂䴾櫉昒䮪名ⰺ己縋绷䶏磵痀䵯圍榞孥㛔⪮儋⒆槍z⽗抋㫲חൠ囫ⴵ反㝢欙崱㸔瀵㲻哷濊㕶䗘换囬⸍⮖㠊俹厣⧺凭嬺䚴僋᳿绍嶕暮痗ᰏԏ⫘晍㪶橉㼻ᵔ䉋❸旖熟圏䴳ቅ㝭⹱嵻◶涍歂南禉歸ᗅ䚐国淅嬋✻ⱝ尻⳺瓍⠵ٕ箈Ͱ᷍喋檷畣獧㙂⡢噲Ⱊ䨡᾽❔䦊䕿㹭ᮌ⬏㕗⋓㟟๝卫㰦嵍⛺群瞌ɷ州祯曇淹娰矎淅幎ㅚ乕ᄫ෗䆎ݶ䏍䖂ᫌ䶯婋㙪淞僵⟖浕祻㳶ᖈ惺⧖֕㫂姫䭢圼橭嘧⢦匽ⶺ⍷秏⼎᫝掗ᵜ▔ᗩ硤疉࿆㿚汮稊䏶ᒀ䆇慮㵭ኻҼ紌枨啷⳩⽇⍴䆝᫧Ⲇ欻䋷ⲗ䳕瘜䮩簙乐䉉㵪厙䫻᳕䶍箩䍔䞉笒ᵦ⯸㒩⥫ᡖ⼚伭⧪ᇖ⃈ࣴ哏㍮ݽֵᬐ㘲檽徃㾮䐽ስ堆岉㓳⇇捾ໄᷲ厼瑢୞屻㵆䱍ᙺ䳴㵉⳾ᷚ痏ڽ⸜ᩪ㔈濖府Ⲗ桽䶫Ꮥ坎仲◜玔⫈ᵾ橡撉ၺ⤩દ垭ӛ罖ᄋ䓱ǅމ徆ෞ孒痖殚勘㕌梍⌋՗䄋祹㥍䝶ڧ㗂᭿㝛⩢尕㛆命姻ㆶͼǈ箂⻺᧋刼᝾栻冷⑶帅ᇛ廥椊⃷拝筸¡ᴭ᩸皈䵋噳⎮包紻泵㵌䣲祎垚漙ර㨷㛕湁ᕕ㰺渽㷛獄་痻ॖ箚༛涝珫㘇⯓唋⮶庍ⲋҔ䈈౶秎㎍囚䇹ᬁ盱欍帇㼊擽㗛䕕⎍䷲嗙瞜ଜ㶲⮶疊欆哽㻆䗭櫒ᮔ䔌慽寈ྎ滉祮㨫㠉⨉岗⼖槽㋺墔椉淵毉ᝯ⻝⦳᪳噾楮嗛㯆䙝಺ǔ㮉嵷䟞䝯产畓宩瓭沛廧㬦䀽ࡪ㦘犀緱㽝⾊㜔ᖶ䩼櫮俙岋㍪䣝咛ᴔ昌Ӻ珓ᕼ۶ⴱᨯ㔫殇厏⎾墙ᒚံ㶏寱ב澙櫲㕴㮓唦淫彵㲎爭毛㟩Ὴ⫺⟆ᮙờ☊孢⮥構夷⺾楍綫暷Ԋᱲ柊䮈朎布᭎᝾沥寯⨾罝打盔爎௶巖澗弝喜娻㕾漧婿⼬僽ౚ拖Ό㚶᳊⮞⻛嫥橭ᜰ涊呅ㆺ斕洫斖瘉⯾ᇝ睭✄浿㮕㛥澽圃㆖䋪⍻呕⩎ϵ矙䆑櫙㵹㬍㛣欯弧㶾罥ֲ㼖ᣋ篼拍ᶎ缁布௥㟛漯坧㉞嗽呺㞗⌈皅䗚ᮋ竼⶿㌶㬡棉ᕅ凚愝䴚ᣗ㐊㓻⻳ỏ媼浔⪱盜滝呻ⷞ䧽ᝋ摵Ⰼ῿㽓潩缚紲窨皞⺏媷㧖皅᭻猕㈎函⿙箏㻪嵒娧璎ⵎ屟㳚淕ᠣ嬗朌俹㯗喕⼉ᗤ尘矵沣媏㽶秝犪⋷堉♵ⷐ往ᜄᶘݰ睿椏偏ⷾ椣ᱛ䠕巭῰濂筳㼉㶷箸柇ⰻ墠櫊旵ሧ⠮㴉۸寔ᫌ嚭䵒ᬎ瘮樝屛⧻㜱䨚倖堽⟾悐ĕǳ▄孝喂⫐姷㛞圝୻戯繌䏱⏘ὼᛳᖚܝ坠Დ妠瞶犣扛㠭㨊㡸࿍䎓庿硉猏盨Ს᪶□堵椚࠻ଉᏵ城㝤绯嗜⬌೯橅夀湶圣ᣚWᨋ灟峛嵴仾痒㩥䔡㒊䣇⩽Ꮉ㨊㋥娕䵤®֦亦☖㏔睓皧淰挿☶䘋ڔ㳮᧵獃瑉⒐䣁ႆ࿴狾娠ڊャ狴㩢↕ෲ寽友ᮕ廛け㉌⟋ܱڰழ͉ೃ㠡利愦ᠥ⃙㲢ᩄ᫟掝ઐ溕ࠠ傱დ䝷屖䀭ᅓ㌵ᒊ綎䆠ຘ㑉Ӱ㢀氀ക痬皌㦷㡦倥壺㶹妌᭻搻ཱྀ籄Φ企฽③㢝焙憳㡷ۡ๰㊨倘ݤ࿰ⴰ⽠堏৵卟䱡ዽᦴ綸⩔ḉ೐渫হ偌䪖ػ↌ᢍᏉ倾䌪捔瓋噢棨暊⭃ᆦ䌚ᑱ䬧䋯࿔成䣚䆌恬޸㦇ツགྷ፡㷩毫ģ吿ቁ␠䆨Ġ⃆רરᜲ䒽Ƃᔚ⊐㑒ⓘ࿏ሚ㺀籉ᒯ⥳嚥垱䰶乁᏶᥈ౖ梑U冥痢緦෰ɩ¬Ӯ䨠烠ᛣ疭ੑ㰧棢戃Ҽ⇫⪚Ỗྲྀ㫢ᭅ䕉⇐㦇纪欥ჳޝ仌崔竎擄ഠȠಀ⽁᭰栀糡咆䠣⑼䃼楷䃷䒁游晱ᒃ䴘ㆮ෣䙟傚࣡坸⺚ᶺ妶լ㺸獨⚃卉妮別晑?ᤜ☸ᔒ䝊ሄ䊠r៰ૃᎡᕃ㔻ቛ咆➅ᆣ⍚ᄽ೔ὓẈ玨ⳑ禂崩稺槵撞森罞⌦㮕榫疸⟘῱哃彠宮嘼㮳ࢺ壻❺挽ᴺ秐⇪ගʬখẨ妃䞠拪㐲䈯㾎Ǯ㡇ȫ〛堹ű䄃⇦ᝢ㾣倥樤紩䁃栿ފาⵧ汩⚿⽨ⷧ䚮䳮ོ叕ֶ熸ᘠȘ⮮䑷瑑岖㶂lጺ掝¹淸䄰ીᴠ㹪ጢ䢿ᅒ⟴䣮䳩提✬撠B㣴⑀丠ং暮僔慞ồ⍏⇉畬䬹ຠ䟳專ᯐী⌠瀣ᾧ抦䲘吻桵ࡄ䚷喱ἄ忘搈Ѡ炱澯⡢〣़㣽ਉᷖოȤ䇌磀᦬٧皬ડ䆈崷䔍凼ጶ㋗℩ᤔɄ汩䒳ఠ剭瘓繜璒ア䧁⎇ᆴ仉᫁ ͩ䴳籫婯樻楔焠擼਒硲᥺กᤈ㸲੠⥰䭆㡮稐妿ઌ挽䧰P΅ɪ࿄痩河㗱瞢᲻䀩ኃ簾⧢䂒♽ྒ̊ʇ⟩殬㕇繮ᠤ楗ኒ➔ুㆍᅢ䲪ܪ㐯壀⠨ፆ确劻⧳ဦ暂⨕揩⟭ഭỼ㑤猘Р〠㨡偢䀡縵်ᡤ䁌傕ň≖ࡴ籩煳杇╮粧敐ᒝ䡂䧕କ♆ɕᶑ䐄灉䭳牦窬㪺畟杢㔉冴ፌ䩆䳡㈺㱔綱嬃书据僓㵙᪃框⨌吖絚䶵ᬈ˂媉泳秇୯ᚽⵚ䰿ᓣ䧍卅⟄代Ὂ㼄玘ኰፚ❬㒿ᵙ⊉唐彋吔⟺䴣ᯚ㳬᠉揳䙧㽬惐&Ⓠ㖤楽ታᖃ暯⦻絝☢+傐⤙♘⌨ɴ੘ 㪷瑞愛⟑竚ᰄ༈檁䏨㊰㌮岅Ң⤴刿႓㫒綝œ‚㢜ଠ㐐䳆ⵃ嚿癔咘㤟㽵⏳ջ⍠Ĝ䰧䶁痦庬য湓乥䲕磲䒇⃼̞ΐИ݈⫿ඞ箆ሣ⦸䠯琯灊ǯ囁夞˕䚕ྲྀᇹ槀डᮢ┠ਫ氪ḿ妦ⱆ籈λ猖㒰痰暠◢Ⴍ伺恆㚛⎡歫㎍䟍俞ᰜŀက⟓➇䇮嶿㭙皈䡅碞㌡冧ℝӷ䢰॰ᵠ墡ᑣḩ筘䑯洁尠獆䂣䳷甮ピ扙䷸⤇⧰掻䝔␪畲㧈䅖䁋佶ˎ㲘ඳᶓ܆䷮⽢䅝㪆❬9䆖䁥᧱Ӭ焩絃棆ᚅᦹ䆀'梜皹扞准೮僖὜暋橋ᨖ㍈杙仾؆㥼懸㹀咇╙崺ᵗ䒜ⴉ⑩㍁ᇟ䷫ᠬ㡲ଙ狓㍡⫯〦帬䚔എ⒍㍠⛧σᡖ㤴࣮㇓唆羓县܄䲋ᳰሯ䲏䞍倇ᢖ㑼旹撠搆ử㶾㝖㱗洟姠珮晣䷺̮㟼殴ēැ䏯掿䋶Ẑ壳憴௵䓰ⴥ疁櫸欥亓尶׮ᶽ㤭↕洑ג猳枿侮䛎㛩幀⩠㌠㨢ᮼ咨乥峷煖琟࡛䶗ᧁ㝢磿㾓㑩䱌䞾᭶憒⋴秺硒ᚇ⧨塱㓂扔㊫㲆㪬璻㒪庝㳵ᇯ⡷暗乓焂㋩⬙啓吇૧侹使庚紓䧖㎉ℽ䇟ᢸ㟘烽Ӟᘠ杭☒岨檐̂姠㴾䪋ృ囸㎘摬ḃ絜⺱䡅瘠紸ш㬀ু烈Ğ䂅䟪Ꮰ燣睚㦖刺秷翛榁⺴淑筸眄ᭇ叏⃁繭ᗫ唖礎櫸榃ঋ䇒ൻ㭘⽊⵩マ嵅䬆ᑰ奌夕۫䦀塞◊悥᛼䜴嵉㪽᳅䴫䓨Ĭ㴈汙瓝ᄓጴฃ厈࿀梛嶝Ⳏ籾⬻睅⪎ᑑ௃䃦㼒䎀甇㜝湿尘森ਓ޺ಘ䙾烑䦅ل旰帿ᢆⰴ䕭บІ禁▶梲噼哐䢌㾂᛺戽ᛃ瓟榯夻㍾燫⟚浏忊絶௎匁弃Ն޼ඇ潅嚏∡尽磦᧮圐㘎ᦄ䩗旆广䔞ⷬ尥㧀綠䡋㊷氧䅽䋹妜瞒庽䰜൒യづ㿎㬶䊝ᑷᲖ弈峛䯶㽿ົ䯿㫎㑜崳周盥皹Ἂ䒶ᱻ⽕䨥拶稘伌⚾丄燆㒜知䝃撜ŏ䴹὘⊘⹍称䯏春౤崞㸆㙅澹Ҷ䞬㴡博禒䪛旣⻱浖偲忋⯹᪵䁋ֶ炤᥹Ⳕ斅ࣵ◨⮄ܿ瘸ᡋ將㟅羽ዚ䣎ᠿ摚䖛䎔缏姂嚚⵭桿奰睞敍⩌孏ᵻ噓墟ⷛ嗇㪾困刄引㐪痿Ήැ惎͸䋓Ό㎙Ȅ絬▬ಞ槀㖿⒞䖕嫷搖乸᳽㇝૨喲䎤ᯥⷆ忙㕰耗ӵា圗眑曝㲌䫢倢歋璫⹝䅍ひ法絋㢨╎䅸۞妈᫧㗈⭥砳ⶦ梉㪺筁手ฺ❏漑װ涙篝䆵嶓窩璻毵圷⽞嚋狄反䙺甋ᶂ]熿䬸壝⽎寅㨀⋕殈⫶富死孰翝䫸㘞綤笧⼾帅㨟〖災滷李筸᯼䶖佰ǻ䯾㲹璆崽㙇㙵洳祶のᕾ㣓ᲄA嗚⌾ᙕⲸ慞㚳仰ᭃ嗦籭活慓᪮䜕稓⮶囅jἩ߀஭旳笷甯✼潛᪵䜛䘕⯼䝸淄眀ས笩羫ᵚ♐曂䧖掛ྦྷ෎ᯎᢘ浰޸㗄炭孳給䊌ᓽ剟Გ䥥䴝ᮊ㭒䳮ޠସ҉埳ఆⲵ䳸姝㺕扛䑯ࡐǜ⁭䅀ࠂܐᬓ琰㈣倥䀢Ḽ欓_⃴凟ȚǪrᩢ⬓吁㪢ૡ啑ᠮⴋ䘥₩㜂漃᮵㝰慵筨ᕶ⩈氧᧖媔⛹ᨛ⎖㛶䳡㛐྘ؠ㒤ᵷὭ畻䧛ㄤ團ⷜ㠮㟀ΑȂ௤ྨ睗ᱣ籢秙ᤷ曩〪匩ᄢ漊đ௲ᛍ奻㲑ᆍ価䗕獙ဴⷎ䤑㚔≅塴ಶ澭䔃ܶᦎ䣹ෞ⮏ᜒ০⌻㠊泡㍣బ۱絓絷⡸໿祔璐㛨ⷽ宮䇦潥嶩ь狵䟰ᘡ㌬☦㷐䮉ᛸ⒅寡⟲温岂㚖浵繻㱇羌惓ƣ濲曧槦᯶⟭ຣ孠ɜᵉ偻⇗ể⻿庣ဦ㜁ⲓ⯵⛥䶤䖑䗊ᬽ亨䫡䫍燼模箙盷渍ᮚ㎞淐冧㉜ჭ枫㲽唎䳽樠ᐣ砥ⷨ㯿➌浓妇㒊惰ほ懖憎䛹巚䞂㜝淮▯㝾澤䁻㹎沽婻≗㪎ᢾ稦䲋仫৬✡汹䡷㳮浮渐ඖ崍⳺嗘撛⼇ḋ玷㜙溵墫㑎漍彻ᬸ挍ৼ䯙箋⛬嶽᮴瞂㨻屷㑨ᴤ૛䩖܌੢ᯓˤਪㆬ恧㞄湒‗㍔納籛᎖䤏秿ᯖ䞑ጂ橾^ȵª҅ဘ 3敧㫯౥壒㏍໱ᷪࣻℯ䎫寊㌪ᇄ⚈㟖㩂ദ樯侈廮䑟惵皩渞͏㩈棰㉁猗䋃癡埒ᴪ塄ᣂ㭈⅏䋮寔࿾眤᎛圹瀢皣㟐枞漓⨞᭟㟉穑ᴯ㠾敥⻀䬡⬏㛿婐征,஍㰘冁滓嫒㻮潇㜛゗䜎秺䟖㞌㛥川ₑ盆恇学Ҿ敝激样ά㏽吷梛ỷ䳬㎍瞑淗塇㹞敍䄻䞖ᔍ査ツ㾗㻶淞匶㍠Ḋഈ㨀ᅝ犛ℰ䈏⳹᷒擖ǽ縘߄Ǚ汃嫛㴾挝沛㭶㠎‣ₐ羇ቂ切筚板涇壆ʇ⻽宛!勑Ƃʲtʀເ≠ա⤢ሣ坓倳弗偦⢆䆼濤ͬ㡊ঢ়瓛囆䀼೫ナ䄘䁝綤ܴ㛤濺᪰獁璠శడ庭痾佽⮍削䏅ᰎ㊕䊿姱Î烰㟀硱Ⰼ㴻掭㰫刯綩孤眪滦Ώ㦜ภᎨ䩠Ⰾ㯺 吨⇣桂㯺䃉͠䔏㇂Ĩⰰ㜖侌建ᏐԲⰤ緣瀶ເJԜ৾磸ॻ潠␌瑤檢䀾服嶲㰟皢侳壄㰡癇㚧榥䰎埸䂞㒛⇬଱ℙ࿴‑῔㹱篱參癖堾穤ᢓ矤戄淜㻲ࡌẗ娰ಈ᧿➛崗瘾᱙ਬ焉ᇶⶼ宖࿢⇘㤐狘ۣ滀⠠挾㑵樠垖ㇿ䎻«༆ὄ㥠઱睍宛碯恡籜䒨ज቗䎳⠸ຢẗ崩ı泰ᑧ᢮崏㙚渣䨱ሇ㶺޹ထ仍店㐥䛃䤓䊮式⩝ᒙ梅忆㑪䝬㙌栜㧰繐潣扛̯䰏ᩘਪㄋ暛␇Ꮭ࿌ᱯ妸监糦㖠寀䔏Сਠ琶༅ႏ⎍癪淂৐綶浃罧✮⸾篸䀮焇廻㸟ݱ჻浿і۾歉癰䞮᤾䑞⽐抍䊨Ꭲ䜴䂪ḏὔ㈩昫㹈彑࠿痿婒ᔎ༜㑁㻠Ⴠ䌙ӡױ猠㡈瀡ᶠ䞣♐ᆨ㱖=⁘ĕ≊㨈秤Ⴀᅀ畯㦢㕝㸣唒Ⱦ吅➰Ðɸۼ҉恰ۇ乀喡䵟ベྟ໽燵珩皆侶Ƥ爦ϳ䲠宝⚠屘樫஌ి秐柤眶濎ķ㢇⮰㴨客Ƣ⼢䥒焞攍桮Ⴛ䅛Ī䆼Ҝᢰ☠ᒀ怡䬣ဣ Ἐ㶹傘⳽Ѭ秤ߟਰᤡ㫡皤弣慦姼9·感ͯʖĠᓰᤠ䍡ᘠ₦䱍䮈娖ⷾ栝俤͙ᦼಘبኈ⢰伯䝛ု琪㧡場ー硻ޚ̤ĘՇ姮盂㢠⺚崖༑᱙惾ᨍ䁠擬羢ᶈેᓠ疼✡㤯儝弇痵玡临䋏屻䉀ោ㹃珯ఌ坛媣㐿桊珥愆䅛ᾖ㠼煙曰ଇ⓰䒡罘䆓㐲⻦傂࠰@⸴䒴継猈㠠潀枿ᒁ浔垘姸㷫ㄅ佒㦡㱼痢ᕓ䈰ጡ晌䀣㚓࡫∵࡝柳佢ٖ╂籚᪫縻ⲯ<⤼旙ᔞᎾ႘Ē༐云㦢恈ᢠ✷ㅮᨾ᤼জጉ椌叔Ē佰̠䉴癠ɫ燇媱᪼⳿᪛ጛ凵口㎭‽Ჺ㪔眠׳滇㥏窽¡媗㔛☃只䐦⼝⇾㳌ę晠ះ〠㺾慞ੑᠢ䀤嶯宎⺃ᷠ崨Ď汣笷剗找啚ሠ猉旫恭䃜⹌春㸓Ȯ眘ؐ䈗ኣӜʕޕ׆⧾Ⴌ什i㢯㴉狠ተ碠⚡ᨣ⨻ጃ籅䂄䄈๣⇱㫠ৄ̼ᒷ᥏䒡೚媔ଜ明䯯⃤í₸尌ઠ᧩亇埡䨾೘榐匑嘇倽៪⼔廉㾗㋿坫杷橰繂嫜㚩㔁◶䯁圶⾽ᶺ䐊罅想炠ᵠ晽ᛞ㖒嬇⨕䮨⠗住䊚㧪अ旃䢇Ⲗ湿建䚙猊漊冿៳癶氩峫㪵湋䎧೏ͼ䋙㒝挎$Ⰸ㯑⿲怑㴈㶴బἛ揗ᨾအΑ庞໭⯗倪倊尭㴴珕撋敤㇎歿೜᪔欅෾氜ᤓ⹖庹㽛㓅樴๗桐溽໙ᶝ甜痭巋堓㙜岘怴㗨៫杇☴᱾┥Β礴瘈⮿垟⽰奣㭳凂ᤌ㱈䓎ᄏ矹姗䧠ⷷ㎡₹⿅Ἄ䖦熢ᵫ竷䯮檿۞᎕唅戚ᯭᝢ傩庺㵺熉愻繗⷏Ӽ嗙殟嬜২ⷻ៧「库㫆瘄楩殷睎㝿槙ᔈ朑瘗淹㬸຤汫㨶稕竻濇溎欏䴺箕ᜈᗨ᷐Ćᆥ屑崶粡纽増ᑁ勾㈔粫᰺◼ᮥ㜸漦律㴺緉眻绗㥁皿ᛟ榛圕Ḇ䮢㞙澖尷㵖烱珴ח઎松絘嶒猂᧽巻垏晽巸媚琖昋沗淆䣽㻛箝ਧ不䷎睠濢≠ʁ)摻硗䙧⏾怦彗᜖堾ᯅ㟅濑巋㭲睵翋䛷ⶏ䛽瓘ᦗ圝㷩䯣㝫潵嵹㭖篲᫛嗗䪎痿⧘㮟㜋日倧垍滽嵛夂痹暛䝗ఏᧃ篘ޛ朅縞氐䡰⁃峩婠焭耛惷ᢎ䧾櫘⾘匋㸊ᯌ眺渶序㿮珝棛䋷ጎ壽࿝ⶐ㬜渟叾矮⿜俻㻚玝漋殗哖繽甸箘抄ϲᯣܿ濢嶟㦄奣稣硨ᠠʡ⬦瞞ޒḄ箢孌ἀǐ綾縣敛嬗䖎偟珛⎛弈␂殬瞶⼫帨磦秕盳凗䐾ᡜ俚垝䈗渎ߛ㞭漉廿㿚瓭悹嫻⅗䱞墘䦝∌ᘏ䀡研矘㼐禢撈Ԍࢷ⪮硬沜᷑㮛ᘎⰜ垥⼊張㵊籡瞔շ⽁啿碟䮓ሁ嗲ᯩཝ⾩扯ᤊ籨ோ䳷廎扝叙ԝȄਸ਼㮻䅸f嵭㼊筕疔␯िय़䯞林弚槡篔ཆ潽᳹㵱缝濳嶷Ⴂণ毛愙刑渖䟘杼3ᾢ䉊疽畓䆱೯禳㍛ဢ␿ᨁ㏮ၘ⼷沟ǲྥ狓狇曮⡿仸怨洌䁄柖柤[ụ̌璚ғ移㍖䎼朣ⴔ␼פ琕栃亇ᵡ㯹甐梫猇翯筞㝞Ꭷ紇㧩栝杻亯᱁Ж׳旑犯睮啟ಣㅔ序␙ߖમ΅洀絑珥溧幮㾾檕朥瀨欉ᗡ綳ഀ怃庬ᴫ㿅杋䰠㳎սᘓ㔒⬌嗿ቿཱུ⻈䇯㢥ण絛琯タ旭⑺䔝ᬃ圆⟘༦伩㲨繩礑㕇慨ఁ擜嫝䔜䈃㸁箲佴怗忨礅緝楧斗㞿᛼Ɲ᢯甔ٕ䀧㸾癷˴磱獭牓愯ᜎ䋠眥䏚樃搛⟦撽 Δ秬石械Ƈ瓐䍞䭝ഗ䰢姾桊松凬Ⅼ礌୓竓䗏־䭝ᴦ皙戻㏨௭修廧ᱡ㿹睥爫崇巯❜皟ᴞဣ㨑偍柷ỷỼ糙翲ǰ⏯㈡佞ᨺ䊭怮娜ᐯ惇῭ᰪ罆窮柿⍈ᤰ栚⽥㮝䤌䐆ⷸ⽞湊䀛㭿㞤棗瑷产斢竺䌖ᜄ捕㟉✩渵․羾玽硧妗儾泞珞ᔗ昕㸖⟴࿨濰㱷㭆皝硷窏ㅾ姞▙嘭ᘍ⊧桹⽭溽嶋ઉ瓋櫓穏䊰ᦼ掜欕䴛⯾㏽⼣Ṵ⢶㵌ٹ磷瓯㍿፟歚窭㘜氍㏛⿴䂠廌綧㩙掇惯懯࿟份洙ᴀ珪ᡃ倓伝㶡㠭炻漇嗯þ箼⎟吅ค稌㟻枧⻯屮碵玻籥ȷᚱ䪭從ख़ब䗬禲⍋ᅦ㶪ȗ掦݈㵀⎐壂Κ编䐑䗬科掙廸尶絃・硋媯䁿㽿Ɵ圓短➜␙厀澣濺ᾃ篢᣽䮯摾湝冝⬑䘛揭秅枵⹬払ƍ羫淗䵏曏䓟嫜席ਂ䰋ៀ侨澵廲竼箜Ʒ势晾㵽曛㜓䨑⏿㟣ἣ彄㲳㳡窝糇涗⼑线᭟⤛ḟЍᮦ佤ἵ㳔穬籵綗媇叮嫞窝漕卟㯡埃潦彽ʾ碹熋挗䳯⛯㛟孛弜娑毿側὎广㶌穫缋礇怿⽿㾼綝崕䰌㧭柠ᾀ㿗ᶦ紣簻焓䐿➾寞㽞ج䌗ⱔ࿌ྖ「羵䋃穣檑晻Ṟ䋃֜羖⸒ᗶ瀮ὀ知㸊纠໣瀧磇㱇㰽倢ด夓ȕ䁤⿎ά㿱㸳瘃桤ᙏ煞繞熞䨟܀叼侴㜪㹈庲窅熳畯䅏ҿ᪟০標ᬌ䯱澣ἥẬ綷㩡盇惻住Ỿ剟ޛᔗ㌌㯹篇柡仏尰纬笇繓澇ᕾ䈢㴛∑嘌稝Ἵ濜焕㴶㱝璌ᤗ桿熾獜⌞繙㸚៭矸彤䀽㱞簌结炓䩿㝾῞㶚⺝瘃氎⾲䀟帪紦硜縋朇楿᪟悟ཛྷ嘑ࠕ㣲寫〕㻌緹㼛稓睧毧៏Ξᬾ丙熡䠉㠂䝉⸥糆᩸猥䂄߷兯㗟⏙䌝.௰役弴䈆翘礧珈ᦏ湃ㅟ无┟礗ᔀ⏩澭‒㽺徤硛糇斷䷿ℾ㮞嗛ඒ䨒码澸俶羄㱀翛絃翗兯䇿᳞ⴙ⤑簄〚㞹㼮㺔↞䝄甇湷翿տğᖘ稖嘔稆瞶㽝὘䄊砫翋渿嬈Ҟ⛝㵣ἒ䠑㻴〄㼸缶㷥继珹浏琏ᆯԜ猜昑⠖㧹Ὼ᝕翟ᶦ籋癷皿䥿檟睜⬘⠟䲸㼛䐗ࢳ伭͓奭翘ᡨḛ淡尢眢怢 渄耊恭伀ů繃牛翳傟曞࿿玛㘚⎆⿤䯎忔ẚ羺᫿爽珁䁈q皢ᴤ爔ȑ䤑翳翕໠㸻簩粏瞷䰯疎煞㗜䀒✅翪ߏ䀆㼒㺳㾛瑋憯䴏㢇㴏ᚯ⮿⽟㏷⤻ᘟ㵻⽇Շ㝿ᣟ୅␠娟デ⫇ైᰠ㘐ᶯ၇㧃Ⓡਠ娠撷⛿ត㮏㌗➏⏿㞏㟟⾏㹯㢯ᦿ⹯㈗᪏⤏ 凳㚯ὀᠠ䞗⤻ᘠ徛㴿এⰠ䃇⽗㈠嬠䰶Ὧठᛴʰܿ㨠牷୅㼠璧ݿἯḟ⮏㛿⧿ޏⰯࠟ㭏௿㰟㸠岯㛷㠟㔠匟㿟এ㪏㕯ゟȃⳏ⡨ⳏீ㢟⎟㢟⢏㢟ீ䀇҇ᘠ✨ᰇ҇ӷᶠ暈ⳏ㏯ˀⅯ㏿஠䙇ⳏᘠ珏㞠爠䐠ᅰ㎠硨ɰ㿀ˀ⾠灠尠⡠䁠牁ⳏࡠ䋀ϯ⇐ⳏៀ⻰ⳏ㜠`偠哓㩠碟㎳٠亨㑠湠煀Ŀᰠᮠ捷〠䮿ᰓ⽢ଏた㊇ឿ㡟⾿㊟㾿㠠ⁿ㪟࣯ᆇ≟⧏㡿ⶇ⑿ᘏ㳯♟㸏⦟⹟ओ㹟᩿֟ᅟिṿဏ⿏⤿╟᎟㮟〿ᵟ᳠撏፟ស௯ഠ翇Ạ欟य㍗㺯⌳㢠悠杈⼿ᰗ඿⌿㦯বỠ撠䰶㜠౛ਰ㨟᣿ֹᗠ伛෠昧ṏ᛿ෟᲠ愠䊠檠察㌗Ͽ⟟㏿⤠毿⥯ి㖿⡷†䆠䡧ⳏၿ҇㟐Ƴⳏᖀᠠ⊨᭷ⳏח㢟ɠ擐➠氰ᥠ糏Ã⌠䭿㛠俯ⱮϠ率㬠燠棟ᜠ䭅ᅀ禨᪽ᘠ籇ᝨ㳟їീ禧ɇ㏠帠焠䄠巟⟠孀巿࿠䟟⦿᠟ᔠ罏ᚠ耟կᡀ䌏̠匠篗ܷ㈠浀䥀块✠䌃㜠䪀ベፀ廀·⼨✨ⷠ梷㜿㫀碛೗㄃㼿੏۟㊇㛟㥷᫿๏ᒿ㒠䲿Ⲡ䧟⻿᧟ॏ⦫㩯㏟័ᐠຠੇᑈȰ⌨ᩁᝏ㭀䪷ᵏ׿ᩯᗿᏀ矀着儏㤠沯┠熿၀䍿ダ楀窏፿ᡀ乀㢟ࢃ㟃ⳏ㿈Π碟㺿҇㶇⩠璬҇ࠏ҇ဏච丸⦠疠噀撟เ絞㰰⍏ⓤᰇ⟈⊀岀ៃᷔⳐᇇ⳷໐⩟㜠㒬㖐ᦐᣠ⍣㱠⎀篰⺀䑳ἀᔰ૧ᰠተᢀ⬷㵣᪰٨ಠ㶛㍯ၟⲟઇ㫏ૠ罨ᑟ㽯᪟⸷㱟ࡿ᚟୨❠䮇㝠穟இ⸏ᙟ૯à吏ム妻▟ᥟ㖟⇯๿㶟ഇᦠ䗯ட㙿ˠ倿ዠ璏㪇ᕿᮀ樷⵿ง⯯ᲀ禨⬛㰷∷ᡟṰ☷ᯛỰ⺟むᵨࠃހ౿ᆟ㷔Ӏ吗wເ泀矷㳀冻㧃༨ᐠۀ䰶ᐈ㰈ヿ⛀綯ֹ㸰惟⎏㱏௠縠淟⿀琟០尟ဟ⊠睏㪠䃀寿぀皠沀埿᷀ႇ㺠崏㡨᠏Š犛ᨨ㖬҇ࣀ⺛ⳏ੧ᩧበ䧀ⱀ硨᩠礟ኀ兠䥠棇ⳏᩈ㢟⭠䒇ᠠ■ᛄ∰ڰ憇ࢰ䱟҇཯҇ⲏࢰ䦰䪰妰沰榀懧⨀庀崇ƀ嶰妀玗ր紀䲟╰ൠ塟଀摟᾿㑟㍠最䚟㜀塿Ɵ㼀機㺟ා↟㷏⨀叏ᦟ؀氏⃠耏㘀怏⶟㇯㸀姯ᕟᰀ䰀実㩰卢➟⠀䭟㼰瀏ğ㊏㹰䝟῟◗㝟⛠䀧⭿㢬♻⤰擟ऐ༟᦯㌿㢬઀ᤰ罗Հ/ᵓ᜿ၛ㭰栯Ề媀ǀ悿⋿⛟ࢿ૿ྯᧀ撿⟀⭀䐟௿ỿѯ⺿㗿ᙯⲿ㯠䝀嚿ӷ叟િ௟Ⱏ㊠䌰檠䒀篟⬰璀䶗᝗0纰⭧ᵯ↠碟㚀弰抇ච泯ච洟㢟ư䙀媰亰泏ᆰ橠䎰泣៰秳ᖰ哓῰漈ㆀ絯ڀ殀泏✨ᐠᴀ㲬㦀䥮╠箿᮰桟ݯ➰卢ᬀ式܀烯⚟⁰塰灰废འ簰䑰䉿ᯏ㦟☀棠喟≰擠祟Ѐ䀿⋠䙰瀏ᙰ婀剐䄨᭟ᵿ䀀娗㲀埯Ὗ⤻ᰈ㜟ࣟذ嵛বᝐ戟ጯڨ઀╀ຠ̰㜀ⓐ㵀捃ఠバ啀ᣐ䕀Ӑ咠犗㸟ደ䷀䫰䦿ⷿ㟠梀炀绰佀懰束ಀ桀濿ဠ磧᪰⩀価㈀熰紀Ŀ੠磧ٷᜰ琇㢟⹨ǉ㦐৘➧㞠庰䮠寰硨܏ 丧⊈᨞ڰ州■⥀⫇ᣀ᷀Ⱨⶰ琷↠俰幃P煿⦠噠䆀劐掰挏↽⹀嬟㔿ܟƯⳐ棐磐懐ミܠ漟ᰠ絛⺐糐粯ஃሟHݰ娓؟㷃㈟㋟ⳗᓰ櫐細儠癯ᛐ杏⌰箠猰撀瀟ᬰ懐䷗⢇◰䚰爠堧⟰璐矰䔐忿➠漰⩈ܨᑨഐ䨠⾟჻㑐囑ڐ因矯♻ΐ惷য᥀䋀簠疐惐殬ഀ⼠ᄰ䘠樶ਐ瑗ὰ玏◀毠籯᫐䴰䛐碯ސ夠仐罀澐濟⃏ㇰ愐垹ঠ䎠䭰帏ⳏ◐塐琠〨硨ᨨᾇᕀ耐簈ベ๰㋰ᆀ怷㯰枟ڰ琠Š柃⍨ኰ沀ⳏৈ⍈ீᜀ♈҇㸀ರ殬⚀剠嘨匯ৈᄛ⦛Ᏸ縀㦐ベᤗ㤨殬℧ᴨ习挨玿㙀䱐到䕛↏⨐几峀熐祀幮☐媽ẳកඐ徫ᶐ帳⢨炗቗⸟㋐䲠寠䐐暗ⴰ址䰐恀尐翠䚠惀怟㠐昗⷗⎿ᗐ晀匯␠ᅇⳏটᒐ样ಐ䔐磀幀朐椻㒨睐冐捰弟⨶Ψ刐亨㨀⼨㨀ྈ㢨滋ᛀ帳➨吠㞨傷⽰厏⓰渐唰狰搐墀盰䁀䪠址滐盐栐窏Oᡀ漰殬ְ䙨粈ᴐ嶠碟㟀اᦨ䭈〷⑀䦨羳Ⅸ煨懧ࢃᨠ妨䨠⿐厰木涨䝐傻⁨灨推楀潐唻ⶨ୨槈ㄗጨ爠眠⡨ᓐ䓇㽨珣Შ䐯ஐ仰宐憿᪨籨忠侐䇰咀䇐溨估冠棃㠃ߐ怨䷰櫨器冨爐戨俐矐殬㺟ぐ欐窐在羷Ⴛᘠ䃨娰得¨缐幮ᗨ男し㈠瀰䛓ࢠ瑏ⶨᘠ毨礰䳇㎐痀殐杀箐細濠彀暨䬰拨楰狨敯ᥰ䏐俿㺨堓ƀ嗰竨新倇ಐ橈弰偐䪰净ᇈ㥨焨䆧ℇ֨禠沐戸Ṉ柀⁠䊰䘨炷㞠洨䘠㴨徻ന䨰ⵈ欨䚀筗⩠䣀ೳ㮧㜠ቈƀ筈堠❈睈檐䌠璟⬏タⵠ剐功⺇ྰ婐懏᭠伀亟ᝠ䡰湐硰熟⑰承ᱰ䣧⯏ॐ䉰瓠剰浐广␀䤿ᅿ֠哠兿㵐湰纄⍐瀀䚀॰堐䂇ⱈ䰇඀䡻ࠇ㠀簏㖠䊐廰ၐ籿㡳ۯ㱰样⻈䰷ቻ᰷ఐሿጀ卐䘇ᘐ䘷።ᘷओ∏⃃ਏḷ฀拿✀㤿㯰㦓⹇㴇ㄿੰ夿ᰠؿ⼇᎓㧨䴿◨䯨炈䐫෨䴯㎨䦐䦬៨䦈䛓ሠ勀䈰㺳ᨐ梠䏨熈授䭀䑨孀田犨吐毟え潀淿≨俟୐䡀倐䎗ㄐ泏⫞㢟ᢰ瘗㶰穈濰唐䡨ㅈ禨剠䓸⊐粰愨祈庀慰䜨嬐䆈皐挳㖈守憐筨巨昰拀嚰䎈塳⍛⨨厈䟨掫೧ㅘᣨ凟Ө屨䬗౨簯ᾈ侈熗㰐䋨徐凰稗㇠婨劀愈⑀殈ᥨ硨๰ࣈ૧㙠崷Š䵐ṫ㢟Cℛ∸嵨弰唓҇ᱠ細㢟☸永瘸摠䋀⼠Ũ䩈䪀矰崈䞨侞Ὀ繰䒇חௐ䣀ᭈŠ䚇ⴸ紸媰紀ǉЈ䬸午怰䚀月䔈抰啈疰䕨椛ň礐斨攐梸䙨懨漈㷰䪰淰橠堠ᄸ殬ᱰࡐ䊸亨㼸甐媐夀㬐数繀罟จ弨稰樈彐涨⋧〗ᙨ澨敻㾨潿⎐涐Ῠ抨䁈䪨偈仰䡈䄈倈廐䑈淈橨旋ೀ甸疧ⳏ㩈✨ীˀ㵳Š猨滨亨⁃̸紀ްᄃ҇ㆇℛኛᨠx䜸台某怗㐠㱠绨紈碸挈䌈䣧↯⓿Շበ滯㦐Š秐ǐ㩀砨硐玳ⷐ濰夸篈惈巷ᚸ欷ᕰ䭗wᙰ㆏ਈ䖈您䦬✀⽨涛৐ᰨ浐☨済嶏ⶨႇ࿐डヸ箈粨嗀嶸擨恈瓨栈簈叿㳨宸怈勨䀸凐籈碠ベႧ⥤⪀尨煠䡟㤤᱀瘠ⷞŨ㠸乛⸐ቈ悛ર紟⏰忐咳⩈ᙿԈ篣㮻ⅈ綰湸䖠䶠沸俐垠䤗⩸秳㲸癠紟ٸ䡘䣀㱠濸秳㜈庀䁠嬨奈䱠䴈絨漈捨砠傻㣸惸澀ᓸ匛὇ৠ印孨٘擧⁸彸忀Ⓚࡰ᳟ԗᝰ䖹Ӑ祘俨厐䞈瓰氈哨曐勸䚨櫸剨焈笰囸䦽ᵇᡸ烈⾸淨㉡ന泧ᨠ゠ⴋ㘠ȧ᱀䶠♸䖛ᥘ䅠呐䢸䅠凯Š猈忸浈䵘癠掇ᡠ奘䜸䯐癠䂀Ộ巰璧˘嫘磘䌸撸占曨仨䇉㵀އಸ桠䳐巘熨縀ෘ变䤨欈䒇⤀滸旣㑧ⶠ䥸幨源先嵸媸䖛㿐絀ĸ碟ᣀ捸弈異竻ᥘ熯៧ἐ娈䭅൘䥘増㾳შ強㒷ዐ磨翨糸䎸拸厸羈䔠殸䝘嫠坘矷㪏㪘称䳏ἰ游䒇ठグŠ搸娠㐸熰細ࠀᮇ৘殬⧀ⱛ㮧⠫◸繛㖀Ẁᑘ幠䄘牸憰爨緘碟⫘窸僈䮰䣈烰壈秈眏㞰笀江ᾰ歠惯㭠皟ἀ族·∀殇ὠ埈娀幟㇯ㅐ竈壠抈楟㉰扰䇈玟͟ʐ䧈琀癰狠䬘䞀⸸疇㷸婐⌟ຨ䂇㚘溏⚐䭸仠嬪㖘纸淨坸編喈皘䡛Ⴉ㤗ܯᕘ瑛ᰤ弿᳿¿˿⌀䧀櫿ở㫿׀䳸帐灯ከ䭏㧟π悀曰拰庘単忀嫰捏◟㺿㤤琐歘垐媠䊯〈牨洠䣀燐䜫ㆰ匨À⩯Ṩ偈〰㎘䧘Ⴐἤ汸笸嚀堈⏀㗐ເ᭗⩀巀я઀Š侱⽸ℨ桐硨ਠ೘牐䦀埸匈䶰柰嵸矸䍸䕠䲘歸䆯㈤砤禈偏ந涻㈤烇㷈䣸䋟⟨綤䳿ð稤籐囟♏ᣰ瘤秀硨帤摨愤煏む䳨滰䉨榘儈禘䄐志ᖘ綤倸䧨牘沇ᮿ̀箤梈䜏㰘垰䍠哈䜘穐䁰剟ᙐ缘婟ၰ刘䈰罠呰竈児汰椇ᘘ奐帀帘啐噰燈碏ఘ姈便჈◈櫇㭟❘䱈眰慸㟨刷㭤旈稷ᠰ咈䐰䈏⸷ᲈ扟⧌ত䠤汮㥰䖤幘疤䏨綤䪧᜸篨棸嚧૤环⨤懀傿ヰ昤垤一ฤ澤溘峸䁀恤匤灤玸䦘塈䠐杤呈䣏⍿᜸汤冤䍗≤殰嬏ް婤嚤䙤笘惯ୠ䙐湤瘏㙐瓯ወ刀爘䦟⥤稀稘䕤毈盈䓠䵤仈縘畐吘捤搘獤䦰歟ᗈ望ⷤ䜇᧰傈傠࠰䝯ფ犈ࣤ稏؇ర沧⽠䈰擤橘猠傻፿᳤劘冸竤姰煻༠ࣿ❰撨畘孄䨤嫟ᨤ净枯➤滟Ǥ侤攰枈周䪿᠈䠈冘擄䫸䬤嫸嬤䤈呤娗᤟࿀Ꮴ剘䚸帗ト畠䉐猀柤䓈䪟◘噤䳈眘峈弘䈀慤旐䨘䑄娘曈昘楐仈祐嚈䳠栏ᇈ䠿ቄ婄堀开⪈瀇ڈ廰⠘僄瀘羐欓ૄ慸ⰇᏈ搷࠘匇ཟൄ擀岘笈爈缨搤犘幮ࢄ嶈嚰宇ᩐ㈸櫤掤孨ᘠ䚄合ภ噷ᛤ惰䘤惄堏㻟ۿ͘䰈桯᷀偤挤廰塤氐䋄䖘庨䵳㲐憤䙈暤牠撘䠠熤䲄爰冈勀纄嚄䊄䆸劄卄摗㈠焄縃❣ᓤᐨ暘䖹ᴄ叠曤潄盤僰燀妄癏Ӱ棄捘䶄熘澈瓄狸匰峄妘僀巤槰䵯○ᝨ㯰碟ᗘ亨㊨҇ᖀ⚤梓⹛ⳏちⰄ竄紘啠挀猘䭤欀嬘橐凄灿Ⳉ晐恄繤桰場旄硄嫈摄淄敤緄屄嶟ⵤ婰毄氀槈买怄䯈窿ݤ䑤欓㲀房ń竏ᅄ璈搰䋈樷㥄生Ṑ崈༘ᓤ䅀倶ጄ翯ཐ憸杨筳㊈ᕀ绻ࢄ的䑗ⷘ睄䮤熄室穏Ụ僄䖄渤燤縐搟᧤崰戄存䨄硤娄書斘狄睄塀朴摀怀℘恄碟Ш扠硨Հࡐ䒀ന焠ƴ熰䗘樸乛ᜀ྄祠现砄牤瀄穄组捠䱟⿤朘翤䝠慤秄幤吴櫈慐䱰橿᷄汄䶟⏄爴泠絤寄嵐䘴穄䢄疇ṿẀȰ᭠屴䷈溠犴岀⏈烻⼴帶ᱴ怤䜐卨忻✴椄䐤喤斈涨༴粰䪧㠘䘧̄䥧㥴佄剏ᬄ榄梿㦄懤伄疄兏ⶄ秤綄桤痤欤癄枸相穨䧐凨畴䒇ટ௰攘狠俸盨咸䪸懄愨礘甸焘䲟↰椘嚤攘眠⩈㒸怗㲤橈㋴硏ᛴ὘暰塘䦴罴砠ᚰ窰瞠嚰燨橠䒀૧㱘翀㗴潻⩠䋀٘歈泣Ᏼ䃸䯴䤨冴嗰孄䋀ᠨ殬ૄ廴矴礟㋀橰҇㿻⏸榨䤗⥠磧ᦴ䢟็‐檀剿ⳏ⧀⒰沰灘嚀小⁔䙔湟㮧៴癔嘠㚰燴嫯ࡔ籘簠ј矈༈窐囄䂈ᐠⱠ⾠⽨㏣ടဘ䛀ጘ激⣯ፔ䝨⎞ⱛ➧ܫ᠘唟᷈䤘佔䝔峯ჴ䰴炀ݔ抏㫈仏㟤稷ቐ厴棤废㳈偄厓㾄眨椻ピ䍄䝨捃ピ煻ቿ╴樶ᯏᆄ欄䦄牤傴捴䣄涸碴䳰孴咴氈旤碀掄窨玄摤纠洘繈癸穿ᅈ湸煀瑀僸ո崘捸畔涴䟤昴埤擈俤䋔燄壯᮴幤䞴搴塄瞴瑰呄徴簴䁴渀刴䉄嵤樴晰稴尘怄䬷௧ᩘ挳ᯏͰ慴睸䵻⨿శ`睈绔䭅㖔搈瘐䉏㇔䂴勿✄磰䇟ᾤ壄䁤䷔檨䝴峨沴厄佴崠相汴䚴庴䶠綘扔曛ච吨瞠州ᚴ忔劀䖴䓴曘瓴呿ᡠ劏⑸彘挸慰䅠䪃Ṕ畈䈔硨⽈罈䅠咘䕠傔篤扐廄䩐檟ဴ圀䠴䁄楄乐战垴䅐劔尴䱄䙿㕤䚔终嚔䰘䍤絟ޟẔ穄椔籴慗⼀⼔撄翘呰感ㅰ筐冔嬪㶔妈糤兴筳ᝈ榸檸紀㿀㙇Ƴⶔ拤珞⸬䵴竟໤䜄䍴圄䞔墴䄤䒴侔掸巔缄砈坴糄儔亠娗〰ៀ඘䆨礈硨ȰŨ⋴咰祧ڴ結憨绘擴䒟⯸一ঠ⭷Ⱡቸ槨暸昔棈䢔綴渔懄玴癤搔䲔場岔敄繐也ⰴ䅟ᛈ研䏄籄怔䨴䀬塴溔䠀纔癄第璄値亸䬠瘬儬曔猴唗Ꭼ熞し㘬壈ḏ㸬喈垬䕀᱿ᇔ浴䧔悴宔瞤眄旔甬痔䌬哄紬䳄爄歘珔呈嫄哓Ფ磴棴甘搄瘀ڴ稔乀洴䜷㾬勯⦔匿ˤ徬珞㞬媽㞛㭄涐巠秃ᕬ焬彄椬䃄礬箔斄枔漄歴䱬加屬刄瞐䄔叔䬬䜰翇ⶬ本岐䰐ⷴ崀⷇⢃Ẁ捈⃧ⷴ杈൸儘弬狴䢤䚴汔氘璏ଔ凘斴敔粬䌘盄岟⩤梔䎴晤媬咔粈暬琔灄气䊔簔奤澴嘀冬戴渘暔妬搘怬範䑴啿≴嬬珇ᶬ癴戬汮㵬䮬礄䬴戠㵬䡛㴟㌸圴瓐呌伀Δ塨櫟ぬ䮔滤塬烄䑬善䔤弄籬晗ཬ䲴扬惬䧰歐揤揻㤓↠奌沰䗨↠啌嫘梬欔们岬删ⱐ剤嘔滄燬䪬糔呀羰䚬漘箴拈䷬煤嗄壔僠犔揬栏㏬廈䎟䀔篬䖬卤埬䭟᭤嘇㍐渴乄昄形࢈浠焴䥄吰冇㴀Մ唴戰櫔䗨糛᱌提䡌妔吤熸槌竗ⴄ弨ℛ㰤棿▸秃㶸㷌䍬嵴槔婌䢴凤琈噌杬乌䢀析䎄匬樄怘柿ᶿौ彴䕌哓ᒌ幃ൌ哓᲌丌⳴悬䬸屴䢬囬䪰䛴䂔䘔绬倄劬柄䧬䒔坌團璔潌沔罌䗄淬庬䷄䆬羴召恴䦬哌寬䢏Ⳍ橄糌䗈碈罤怀䫌縴竌愴怄砰甔嚬奄廌攴狈懌綬嶨傻ௌ燷ਬ捄塌甌昬䠠㈟࿔澬涨㌌吨䬄牌罄䞤䭬硬攬俌䧤癌潬䂌氐匤愈愔䫌潴䦽᢬䳻ㇴ尿㚏㯐䤗㢀㦻㢟H㗰嚌幬凌憈挳㬌猄漐囔綐䁈ㅀ忛ៀӐ晠Ꮐ⇻⬌孨㷧ᠼ䐼滀扌殤県䣰仟㧔䙌筬䭴䖷⒴澔璴娌揔䖿⅌椈姨⡏ⶰ磬禠擬篞⦠泬玧㦠䋬䚀峴牔䃸淞㎳ᦷ㏤䍨䔌乴嬪఼擀㠼涯㹴斤䥬娬硌格眼尼敬瓘䎤䑗ⶠ‷✌䤬笄獬棰炴却摬窿ബ坬䤠嚨翌稌䃬昌焔儐玛㍛׬媴檌䚌瓴竬泈⹻⬼䩘笼恌倶ᒼ洌䀼帳ᶼ奧Лౌ畧஼䲼捬岼伌䊼樼缌䫐濌昼洬憘幌渼炌岴梌溼垹ীㇴ券᪌晬䦼碟⳸ᩈ⥸傇ᦠ♈䛄戠፸憔浄挳᥷㧌䂼禔孨᥷㓟㲤䒼捃㡏ᯌ䡬殔漌穌徼䊨嗔槤偼䭘丼傌筘硼傄䊴殄垹֓㱈Ḅ潌層䙼噼䴛Ⲅ傻ռ繼槠涨ռ䂷Ը奼眿೼弴玔刼委䔬孬唬䪼瑬翌䗤媼彬䅌亼䜤彴䊌碠่泣⇼翀ㇼ䶨疼乼嬪⼤擿㶼殬峼淼绻㭰玤吼戠ᝐ玤䞼篌桬䵼埌獴䁼槟㛼䨌窨桼孼䘌粴墌坟౤朤墬簌漈㋴旴䁘彼竬湬䱐䊬歔瘔筌䀴帔姬瀴䧄栴嗬嗏Ì溬樘䣌栔翏᪔砏Ό敐厌糠五峌䠬柄拌擨㋌粴祰噴皸攌忻㏼睤磼繘导睜提叼搨姰殼睰烜糁ၬ沼絴侼䫼梴䈌䍼刌嶄䭼杴桜皼硜䂟ㅌ湄瑜䷸䚴漀経溰剜翸䠌橜二炔䙜犬噜檬撔湜䦌廜妌䰔䖌惌琴侴棌憬磌綌瀔掌䡴皔浐斬搿⍜䞌勌垌粴子繬材䕀㵄弼樬慼罜磜挌䧞⳼帳ʜ昧ɰㅳ㍻ℤঠ㨨⛓ٛࠓὴ䓠ֽ✕ㆤʜ樃ᑐ㤚䀃ఫ⟀᳜૔旼䣼睳㊜楬涨ʜ忛⤧Ḭ敘杄嵬䮜瘓Àڤ帷⪜堠㪜孈⚜搫౰⤀礀䀧㵣ᐛ㡳ຜ䣓○♓ㅞᢜ儀攜味◌琼果瓟㏇⻛ᮜ浬䘐䜜瘓⤜䰠Ԁ撽ᔀ漜凐ྜ廓㡫ビ㸗L嗼䢬ਜ䎜孨ഀ⼜䰶ਰ㬈毼䰜嵘炳᨜碨დቨᘜ䝜䜼獐㰜猜犄䦬ဢ䰶⠠⣜䖹Т嵧လ䴜相巛ᄀ݇ắഇ㝳㐢悼栠శຨ␢秃ᘢ朌䩰ࣈ൨ተ⯀弧ሐ㑰᷷׋ẜ䚻ഈ䀫㸧㤠ᒜ৓⬍Ɲ⣝ᆝ၍ᶍὥဋ⿄ᇘࢫ˻ㅡఈ⶧ᣃ⤇෭Ꮻ㹢ᓤ竇஫ᴢ彜亨☢嘢毼媪˼粨ᩐ㱈㘠ᄢ磏ᧀ⧋⢠⩗㴀✨㱠㒷ྈ㚜僓㌕ᵯ〓ҟഢ憜慨᪪জ䜝㲣᨝ܢ杸ᜢ綀Ҡ༢痞ἢ䥇ᛷ᬴㙅ア暹ග亻ᢢ憳Ტ縜缃శ ू㹥䲨↜䆞Ų䆓䷑Ɓ㶻䦨ᐶ䅼.䆙㡟灀妲竄憣㯑䆎ふড়妰动(ↅ䆚㲾呂⫆◔くоぎࡻ峆働Цᘰ↙ᅑ₮֧燚⚥懐䎧䅷ᔡ㪐湯䅣变䆘ⅠⅨⅬଠ 呁㳱傁≁ㅡァ☠فⵡ⹁㬠Ł⥁⽡ⷩ媞㑹䍁㲃䟄ቀ಩䝁ㆁ䐠ႁ㕓䙵䄦㵍埡⢐⒁⁁め⫱嫱嘎⇱嬙䌼⠤ᑀ䲡㮌ⰠАါ䕩嗦ୁ⍎ㅄ᥄ં⃄٠᭻僩䌁⾾⌁㔁ⴁ⮞⧶㔫Ǳ凱帽䬁㌴෩䓮弁㈁▁⤐ᩄ᭧丁〞㧌㮀㐁㰁⢐㐱㠡⊒㌱㫧圽嘎ⴠ᜽䧱䓮壸̣䙹壡㣸Ẅ䟐㩄Ҥ◄Ũ䪱㒽岡㌞㚡₱⩞ұⱑ䮒ɑ屼೑寎᫿ˑ怂෰᱐᯹岥儱᠂ұ㮺㣿Ց䈔ᗌὠ幠ქ䊂䉀἞來啰⨚ᣰỿ೰ɠỉ䉠ኙ庅亙噀ڰዥ入廌ާ䄨ϻ䬊䅱⫑䙂ӑ䝎Ȥॱ㕡孂ᕱ㺐䑰ͱ⿩䭱㉢㰔᝱㽱㹥僱┨ҠḌ㗾崰峱㲴᷁㷛噽嘽崍寉䖱⾾▱⤙帉䄢㷞㌙䗬帽䱛䡐ᑘ⩩䪔ተᨩ奀ࣳ䢹䳠ᴈᜁ㊞㝑Ⲑᜁ⓮䒐ፔຍ劸ፔᄡ㚡ㄙ儒䛁䪂㥑㱑㾽ۑ⬱ⰶ㧑⾠⍘嬡㔫Ѐ匣䓮䖴ᄰ助嶁㍥઱㒩員㪞㤱㭎㙽䔠ᔽ䘘ᱡ㯑⁁➰叁嶠`ᘎ⦑㬙埑㷤ῑⶁ㲩䢑⾠‥䪂⪑㢤ᱡ㖑⾾㖑⾠㓂ᘎ⅔ᐳ億፠ᓄᴹ䐝䭫䒑⦧倴ʀᔈޑ㉸թ嬝墰న㱳᫝䰘եؑ⏡䦡⻞䟂䥡剾䕡冑ǁ⽙䅔ӿዿᏐୈɠḠ࠴Ḙ᎝写䄑┸ᯉ䬑⾾⬑㧞⡐Ლ㘎㸰ㄷ嬑⛦ᜑ㼑▚䪱㔈ड㖍䨠̩㾽Ⴉ㲚⁁㺩ㆧ嗦ߎ㿓嘎㖩㸮㸷䝞⼑㋵䶱㋀ɹ圄ᢑ⎁㣢Ω㖱⃐ᜱ䡆૱㛢᮱➖ឱ㷌ᗌq⌐ಥ厴呖ᑱ㱩㱱⛟ቱぞٱ♬ೱㅱ⒖奱㑖Ǳㄘ᧱⌠໠ᗱ⸘ɠϱ⃱㙀ࣱ㟱㓱㣺偑㯞匤੩⻲۱⃩⻱㜔ᣩ㵱㍱㭱㷱㻙佱⛩⻩⓱㲋䔺䧩⴩Ⱆ♮匘ᚩ㦸ᑩ⾾㑩㡁ⅉ䠱㢨㳱䡁ど凚▋剁⛄ᵡ♈ܰ〨˽៰൉ⰷఢơ⓶廮䔖䑬ᦄ囡⓼ỡ⡐ᇡㅍ垡❼ᾡ㷡⍱ᛥ寉䟁の⣉⵮忁⥉⹑㮞▲䟉ⵉ䍉⃛䭉㐘ᜁ⽉㚡⯉⃁ㆡ㡡妡㘞ૉ⨚ݮᛉ㰔ৡ∔ס㒃䁡㴍呹෉㾽ँのら⵮䀠æ㔿僆㔰瓈フָ瓔瓜瓆㟦旸哻廢䠽曪䓀⛷ᇸᠪ瓌瓅壑䣽瓜瓆־倬怬怢囨爱ŕ֯瓀ೂ䈯擩*樴䛴ೀ໠჆೗瓓⣾䥨ೞᣅ䥣⣨䠤瓹*䐱䓭೜ǦὍು೙ြ㙘␪+ᣉೈ䈸ࣕೕူ䳄永䳔䳄#೘+್䊣⣺䳛㠶䳖೐❅䳈䳒⠫ᣀ䳙槣4䳗價೟哏Ꭵ䳟䳎䳁䳉䳖Ꭼⳟ◠ⳃ䳏ೊ䳜ⳍ❥䳅攰ⳃ瓸Ⳃ䳔Ⳋ䳕ⳝೂ೓೚೛ⳕᄮ䳖们୅Ⳉ泙ⳛⳒ⿨⇧䳐೜䳅ᓄ೒泉壢ⱂⳏⳑ䳀泙ူ⿺泄䳞ⳅ㽑%Ⳋ泙壷䳓僯᣶泘ೕೋ壷Ⳍ擝株ೈ⛤᳗೗泄᳆֡⠻ဳ堠㈣1∡祈Ⳏ泜籅䥹᳕᳘‣᳒᳚䈿Ⳉ⛯᳝縠峉∧泄Ö戬峍᳐峉᳈怰㈧禹昣簰峌䳌᳏Ꭱ⠱峞9峔前峞䳕泊Ⳉ֫峉峔廯峒峞᳚峍判㳇峌㳊⓾峓僦㳎-峋᳃峄挩㳟峒Ⳕ䛣㳂㳎⇯佇㳙∦ַ⣔᳅೏Ꮈ糜ೊ᳓⳱䓼糏㳀ი糈糄糄Ⳅ挱ဨ峝栿ᓺ糊峂㥅糆֦擑糓Ⳅ挷糂糘峖烑䓰˖糐❗糇糏糞泅䥾ဵ糇ᓔ䛮˒㳂㥎ˆ֥ᐯࣝⳛ᳙婄挽˞ˑ&᳑䓷˙ˌୗ˕瓨䋕㳔糅储䋀㳒糟ˀ␴䛦›䋄泜䳴䋘෭:ˇ᳁牝䋈˝栩᳢䀤∪倮磎䀪倳‪倯䠴刱䀴制ఠ穛䋜ˆὌᷭ❮ဳ䇶ဩ⠻䇽峒䋖戩⋑ဥ⋍⋆䋘峇∱ೄ(怨䠩倨䠠$⑨ࣼ授Ң删ධѨوѨরѨ Մ␫℄␦ٲ 〤␫䠤␢〤␪␤␠(剄Ŵǔױ⦞⧔ψɄ Ͳሡ獒ሤ燑娧⧑ \"案懐冈唈嚟ᖢ斄囈嗉栳㫟㡰啟ᛸ䈴圳䂃ᘄࠔ䊶¡䄲ν娲ᝩ日竨圹⒠ŋ壃˴㮥ᨚᧁ㣺\"䄲Ī䌳䂯øσិᤌ硦⓺¸ܬ䇐冴唄型☻㣯㰍妎ɲϘ㣮ʡ㬴堟᜵⑌啌嘚䑴咠͘埾ĲϤǠȚ䞘䄪䋄̎ᓺΘ䍜᭘坽䓺ż哃˄Ω枤圵ᨘ嚭⌄Ǻ^⒠Ƹ坦囤炈䁉Ɍ商䈚䝐基ᬜ啲ʌ堓㢌圆ی哠垫㡢囌ᘈ唡㌌堙ÖЌ嘼囸͂垼坠ȉҠʼ噒䃃|哘囿ν嫼坜᯼囄䌕墠Ĉ̵ᮎe͜嚒䎵䔘嗜嘾ϲ哺ʜ嚵᯲呬唜团埢ᗨ圛ᒢ噌坨挵塽ᓇ䜱ᜉ-姾㭃嫽奿壻媉婥ᖒ㫤烳墺ᠤᝑᔈ䅁䗀ן昢ᢪ囩Ƴ㣧䁥䖜ᕙ媬搸ۺ娑搃夞㯠〵ᘙ咚Ίƚ̐䊟˺)Ϙᖃᛄⓘ䐉㪅᫇䏺哾ɚ哺̄Ŋ¸D啺囚固啢䉚ᑡű̄Ô#ᐦ哺埚咦嚏娌៛㫝᜔䋊坬基ᭆ坟望ן望Ӡᜈ㧆礊基昊唭奜┺咮悺围㢬掺喻ɺ哚坦嗺啺䆚固͚噵䃶啢䇶垪ᦦ圚堚坶嗚嗺囦圱箦垸̚ͺ垖圦哋᧦囱♆嚚䎜ᣃĢ嘁᥮坋ᒖ唪嚫ᑎ嚀㯴㮊呎搶唑ۙ㬶埚抶堎˺⁶固Ŷ啖圮嚽䁚嗖囫ɖ售唦
... [46143 more characters cut, run the example to see the whole response]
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
{"type":"hello","clientName":"client-0","versions":{"flowr":"2.17.24","r":"4.6.2","engine":"r-shell"}}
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
{"type":"response-file-analysis","format":"json","id":"1","results":{"parse":{"files":[{"parsed":"[1,1,1,6,7,0,\"expr\",false,\"x <- 1\"],[1,1,1,1,1,3,\"SYMBOL\",true,\"x\"],[1,1,1,1,3,7,\"expr\",false,\"x\"],[1,3,1,4,2,7,\"LEFT_ASSIGN\",true,\"<-\"],[1,6,1,6,4,5,\"NUM_CONST\",true,\"1\"],[1,6,1,6,5,7,\"expr\",false,\"1\"],[2,1,2,5,16,0,\"expr\",false,\"x + 1\"],[2,1,2,1,10,12,\"SYMBOL\",true,\"x\"],[2,1,2,1,12,16,\"expr\",false,\"x\"],[2,3,2,3,11,16,\"'+'\",true,\"+\"],[2,5,2,5,13,14,\"NUM_CONST\",true,\"1\"],[2,5,2,5,14,16,\"expr\",false,\"1\"]","filePath":"/tmp/tmp-2726245-Jc24JZnhFdYX-.R"}],".meta":{}},"normalize":{"ast":{"type":"RProject","files":[{"root":{"type":"RExpressionList","children":[{"type":"RBinaryOp","location":[1,3,1,4],"lhs":{"type":"RSymbol","location":[1,1,1,1],"content":"x","lexeme":"x","info":{"fullRange":[1,1,1,1],"adToks":[],"id":0,"parent":2,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-2726245-Jc24JZnhFdYX-.R"}},"rhs":{"location":[1,6,1,6],"lexeme":"1","info":{"fullRange":[1,6,1,6],"adToks":[],"id":1,"parent":2,"role":"bin-r","index":1,"nest":0,"file":"/tmp/tmp-2726245-Jc24JZnhFdYX-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,1,1,6],"adToks":[],"id":2,"parent":6,"nest":0,"file":"/tmp/tmp-2726245-Jc24JZnhFdYX-.R","index":0,"role":"el-c"}},{"type":"RBinaryOp","location":[2,3,2,3],"lhs":{"type":"RSymbol","location":[2,1,2,1],"content":"x","lexeme":"x","info":{"fullRange":[2,1,2,1],"adToks":[],"id":3,"parent":5,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-2726245-Jc24JZnhFdYX-.R"}},"rhs":{"location":[2,5,2,5],"lexeme":"1","info":{"fullRange":[2,5,2,5],"adToks":[],"id":4,"parent":5,"role":"bin-r","index":1,"nest":0,"file":"/tmp/tmp-2726245-Jc24JZnhFdYX-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"operator":"+","lexeme":"+","info":{"fullRange":[2,1,2,5],"adToks":[],"id":5,"parent":6,"nest":0,"file":"/tmp/tmp-2726245-Jc24JZnhFdYX-.R","index":1,"role":"el-c"}}],"info":{"adToks":[],"id":6,"nest":0,"file":"/tmp/tmp-2726245-Jc24JZnhFdYX-.R","role":"root","index":0}},"filePath":"/tmp/tmp-2726245-Jc24JZnhFdYX-.R"}],"info":{"id":7}},".meta":{}},"dataflow":{"unknownReferences":[],"in":[{"nodeId":2,"name":"<-","type":2},{"nodeId":5,"name":"+","type":2}],"out":[{"nodeId":0,"name":"x","type":4,"definedAt":2,"value":[1]}],"environment":{"level":0,"current":{"id":4179,"parent":"<BuiltInEnvironment>","memory":[["x",[{"nodeId":0,"name":"x","type":4,"definedAt":2,"value":[1]}]],["#sink:output",[{"nodeId":5,"name":"#sink:output","type":4,"definedAt":5,"cds":[]}]]],"globalEnv":true}},"graph":{"rootVertices":[1,0,2,3,4,5],"vertexInformation":[[1,{"tag":"value","id":1}],[0,{"tag":"vdef","id":0,"source":[1]}],[2,{"tag":"fcall","id":2,"name":"<-","onlyBuiltin":true,"args":[{"nodeId":0,"type":32},{"nodeId":1,"type":32}],"origin":["builtin:assign"]}],[3,{"tag":"use","id":3}],[4,{"tag":"value","id":4}],[5,{"tag":"fcall","id":5,"name":"+","onlyBuiltin":true,"args":[{"nodeId":3,"type":32},{"nodeId":4,"type":32}],"origin":["builtin:d"]}]],"edgeInformation":[[2,[[1,{"types":65}],[0,{"types":72}],["built-in:<-",{"types":5}],[3,{"types":4096}]]],[1,[[0,{"types":4096}]]],[0,[[2,{"types":4098}],[1,{"types":2}]]],[5,[[3,{"types":65}],[4,{"types":65}],["built-in:+",{"types":5}]]],[3,[[0,{"types":1}],[4,{"types":4096}]]],[4,[[5,{"types":4096}]]]],"_unknownSideEffects":[],"_ambientAccess":[[5,{"reads":["#options","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}]]},"entryPoint":2,"cfgEntry":1,"exitPoints":[{"type":0,"nodeId":5}],"hooks":[],".meta":{}}}}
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
{"type":"response-slice","id":"2","results":{"slice":{"timesHitThreshold":0,"result":[3,0,2,1],"slicedFor":[3,3],"freeNames":[],".meta":{}},"reconstruct":{"code":"x <- 1\nx","files":[{"path":"/tmp/tmp-2726245-Jc24JZnhFdYX-.R","code":"x <- 1\nx"}],"linesWithAutoSelected":0,".meta":{}}}}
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
{"type":"hello","clientName":"client-0","versions":{"flowr":"2.17.24","r":"4.6.2","engine":"r-shell"}}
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

You are running flowR v2.17.24 (use :version for details). Check for newer releases and per-install upgrade steps (Docker, npm, source) at:
  https://github.com/flowr-analysis/flowr/releases
```

</details>
				
```json
{"type":"response-repl-execution","id":"1","result":"\nIf enabled ('--r-session-access' and if using the 'r-shell' engine), you can just enter R expressions which get evaluated right away:\nR> 1 + 1\n[1] 2\n\nBesides that, you can use the following commands. The scripts can accept further arguments. In general, those ending with [*] may be called with and without the star. \nThere are the following basic commands:\n  :controlflow[*]     Get mermaid code for the control-flow graph of R code (star: Returns the URL to mermaid.live) (aliases: :cfg, :cf)\n     variants: :controlflowbb[*] (:cfgb, :cfb)\n  :dataflow[*]        Get mermaid code for the dataflow graph (star: Returns the URL to mermaid.live) (aliases: :d, :df)\n     variants: :dataflowascii (:df!), :dataflowsilent (:d#, :df#), :dataflowsimple[*] (:ds, :dfs)\n  :execute            Execute the given code as R code. This requires the `--r-session-access` flag to be set and requires the r-shell engine. (aliases: :e, :r)\n  :help               Show help information (aliases: :h, :?)\n  :normalize[*]       Get mermaid code for the normalized AST of R code (star: Returns the URL to mermaid.live) (alias: :n)\n     variants: :normalize# (:n#)\n  :parse              Prints ASCII Art of the parsed, unmodified AST (alias: :p)\n  :query[*]           Query the given R code (use 'help' for more information) (star: Similar to query, but returns the output in json format.)\n  :quit               End the repl (aliases: :q, :exit)\n  :signature          Inspect and extend the signature database: `query` (identical to :query @signature), `info <name>` for where a function comes from (identical to :query @signature --origins), `add <path>` to mount another database/source, `download` to fetch the full-history database. (alias: :sig)\n  :version            Prints the version of flowR as well as the current version of R\n\nFurthermore, you can directly call the following scripts which accept arguments. If you are unsure, try to add --help after the command.\n  :benchmark          Benchmark the static backwards slicer\n  :slicer             Static backwards executable slicer for R\n  :summarizer         Summarize the results of the benchmark\n\nYou can combine commands by separating them with a semicolon ;.\n\nCommands that accept a file path support two path prefixes:\n  file://<path>   run the command once on the given file or folder\n  watch://<path>  re-run the command whenever the file (or any file in the folder) changes\n                     Press Ctrl+C or enter any other command to leave watch mode.\n\nYou are running flowR v2.17.24 (use :version for details). Check for newer releases and per-install upgrade steps (Docker, npm, source) at:\n  https://github.com/flowr-analysis/flowr/releases\n","stream":"stdout"}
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
{"type":"hello","clientName":"client-0","versions":{"flowr":"2.17.24","r":"4.6.2","engine":"r-shell"}}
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
{"type":"response-file-analysis","format":"json","id":"1","results":{"parse":{"files":[{"parsed":"[1,1,1,15,10,0,\"expr\",false,\"library(ggplot)\"],[1,1,1,7,1,3,\"SYMBOL_FUNCTION_CALL\",true,\"library\"],[1,1,1,7,3,10,\"expr\",false,\"library\"],[1,8,1,8,2,10,\"'('\",true,\"(\"],[1,9,1,14,4,6,\"SYMBOL\",true,\"ggplot\"],[1,9,1,14,6,10,\"expr\",false,\"ggplot\"],[1,15,1,15,5,10,\"')'\",true,\")\"],[2,1,2,14,23,0,\"expr\",false,\"library(dplyr)\"],[2,1,2,7,14,16,\"SYMBOL_FUNCTION_CALL\",true,\"library\"],[2,1,2,7,16,23,\"expr\",false,\"library\"],[2,8,2,8,15,23,\"'('\",true,\"(\"],[2,9,2,13,17,19,\"SYMBOL\",true,\"dplyr\"],[2,9,2,13,19,23,\"expr\",false,\"dplyr\"],[2,14,2,14,18,23,\"')'\",true,\")\"],[3,1,3,14,36,0,\"expr\",false,\"library(readr)\"],[3,1,3,7,27,29,\"SYMBOL_FUNCTION_CALL\",true,\"library\"],[3,1,3,7,29,36,\"expr\",false,\"library\"],[3,8,3,8,28,36,\"'('\",true,\"(\"],[3,9,3,13,30,32,\"SYMBOL\",true,\"readr\"],[3,9,3,13,32,36,\"expr\",false,\"readr\"],[3,14,3,14,31,36,\"')'\",true,\")\"],[5,1,5,25,42,-59,\"COMMENT\",true,\"# read data with read_csv\"],[6,1,6,28,59,0,\"expr\",false,\"data <- read_csv('data.csv')\"],[6,1,6,4,45,47,\"SYMBOL\",true,\"data\"],[6,1,6,4,47,59,\"expr\",false,\"data\"],[6,6,6,7,46,59,\"LEFT_ASSIGN\",true,\"<-\"],[6,9,6,28,57,59,\"expr\",false,\"read_csv('data.csv')\"],[6,9,6,16,48,50,\"SYMBOL_FUNCTION_CALL\",true,\"read_csv\"],[6,9,6,16,50,57,\"expr\",false,\"read_csv\"],[6,17,6,17,49,57,\"'('\",true,\"(\"],[6,18,6,27,51,53,\"STR_CONST\",true,\"'data.csv'\"],[6,18,6,27,53,57,\"expr\",false,\"'data.csv'\"],[6,28,6,28,52,57,\"')'\",true,\")\"],[7,1,7,30,76,0,\"expr\",false,\"data2 <- read_csv('data2.csv')\"],[7,1,7,5,62,64,\"SYMBOL\",true,\"data2\"],[7,1,7,5,64,76,\"expr\",false,\"data2\"],[7,7,7,8,63,76,\"LEFT_ASSIGN\",true,\"<-\"],[7,10,7,30,74,76,\"expr\",false,\"read_csv('data2.csv')\"],[7,10,7,17,65,67,\"SYMBOL_FUNCTION_CALL\",true,\"read_csv\"],[7,10,7,17,67,74,\"expr\",false,\"read_csv\"],[7,18,7,18,66,74,\"'('\",true,\"(\"],[7,19,7,29,68,70,\"STR_CONST\",true,\"'data2.csv'\"],[7,19,7,29,70,74,\"expr\",false,\"'data2.csv'\"],[7,30,7,30,69,74,\"')'\",true,\")\"],[9,1,9,17,98,0,\"expr\",false,\"m <- mean(data$x)\"],[9,1,9,1,81,83,\"SYMBOL\",true,\"m\"],[9,1,9,1,83,98,\"expr\",false,\"m\"],[9,3,9,4,82,98,\"LEFT_ASSIGN\",true,\"<-\"],[9,6,9,17,96,98,\"expr\",false,\"mean(data$x)\"],[9,6,9,9,84,86,\"SYMBOL_FUNCTION_CALL\",true,\"mean\"],[9,6,9,9,86,96,\"expr\",false,\"mean\"],[9,10,9,10,85,96,\"'('\",true,\"(\"],[9,11,9,16,91,96,\"expr\",false,\"data$x\"],[9,11,9,14,87,89,\"SYMBOL\",true,\"data\"],[9,11,9,14,89,91,\"expr\",false,\"data\"],[9,15,9,15,88,91,\"'$'\",true,\"$\"],[9,16,9,16,90,91,\"SYMBOL\",true,\"x\"],[9,17,9,17,92,96,\"')'\",true,\")\"],[10,1,10,8,110,0,\"expr\",false,\"print(m)\"],[10,1,10,5,101,103,\"SYMBOL_FUNCTION_CALL\",true,\"print\"],[10,1,10,5,103,110,\"expr\",false,\"print\"],[10,6,10,6,102,110,\"'('\",true,\"(\"],[10,7,10,7,104,106,\"SYMBOL\",true,\"m\"],[10,7,10,7,106,110,\"expr\",false,\"m\"],[10,8,10,8,105,110,\"')'\",true,\")\"],[12,1,14,20,158,0,\"expr\",false,\"data %>%\\n\\tggplot(aes(x = x, y = y)) +\\n\\tgeom_point()\"],[12,1,13,33,149,158,\"expr\",false,\"data %>%\\n\\tggplot(aes(x = x, y = y))\"],[12,1,12,4,116,118,\"SYMBOL\",true,\"data\"],[12,1,12,4,118,149,\"expr\",false,\"data\"],[12,6,12,8,117,149,\"SPECIAL\",true,\"%>%\"],[13,9,13,33,147,149,\"expr\",false,\"ggplot(aes(x = x, y = y))\"],[13,9,13,14,120,122,\"SYMBOL_FUNCTION_CALL\",true,\"ggplot\"],[13,9,13,14,122,147,\"expr\",false,\"ggplot\"],[13,15,13,15,121,147,\"'('\",true,\"(\"],[13,16,13,32,142,147,\"expr\",false,\"aes(x = x, y = y)\"],[13,16,13,18,123,125,\"SYMBOL_FUNCTION_CALL\",true,\"aes\"],[13,16,13,18,125,142,\"expr\",false,\"aes\"],[13,19,13,19,124,142,\"'('\",true,\"(\"],[13,20,13,20,126,142,\"SYMBOL_SUB\",true,\"x\"],[13,22,13,22,127,142,\"EQ_SUB\",true,\"=\"],[13,24,13,24,128,130,\"SYMBOL\",true,\"x\"],[13,24,13,24,130,142,\"expr\",false,\"x\"],[13,25,13,25,129,142,\"','\",true,\",\"],[13,27,13,27,134,142,\"SYMBOL_SUB\",true,\"y\"],[13,29,13,29,135,142,\"EQ_SUB\",true,\"=\"],[13,31,13,31,136,138,\"SYMBOL\",true,\"y\"],[13,31,13,31,138,142,\"expr\",false,\"y\"],[13,32,13,32,137,142,\"')'\",true,\")\"],[13,33,13,33,143,147,\"')'\",true,\")\"],[13,35,13,35,148,158,\"'+'\",true,\"+\"],[14,9,14,20,156,158,\"expr\",false,\"geom_point()\"],[14,9,14,18,151,153,\"SYMBOL_FUNCTION_CALL\",true,\"geom_point\"],[14,9,14,18,153,156,\"expr\",false,\"geom_point\"],[14,19,14,19,152,156,\"'('\",true,\"(\"],[14,20,14,20,154,156,\"')'\",true,\")\"],[16,1,16,22,184,0,\"expr\",false,\"plot(data2$x, data2$y)\"],[16,1,16,4,163,165,\"SYMBOL_FUNCTION_CALL\",true,\"plot\"],[16,1,16,4,165,184,\"expr\",false,\"plot\"],[16,5,16,5,164,184,\"'('\",true,\"(\"],[16,6,16,12,170,184,\"expr\",false,\"data2$x\"],[16,6,16,10,166,168,\"SYMBOL\",true,\"data2\"],[16,6,16,10,168,170,\"expr\",false,\"data2\"],[16,11,16,11,167,170,\"'$'\",true,\"$\"],[16,12,16,12,169,170,\"SYMBOL\",true,\"x\"],[16,13,16,13,171,184,\"','\",true,\",\"],[16,15,16,21,179,184,\"expr\",false,\"data2$y\"],[16,15,16,19,175,177,\"SYMBOL\",true,\"data2\"],[16,15,16,19,177,179,\"expr\",false,\"data2\"],[16,20,16,20,176,179,\"'$'\",true,\"$\"],[16,21,16,21,178,179,\"SYMBOL\",true,\"y\"],[16,22,16,22,180,184,\"')'\",true,\")\"],[17,1,17,24,209,0,\"expr\",false,\"points(data2$x, data2$y)\"],[17,1,17,6,188,190,\"SYMBOL_FUNCTION_CALL\",true,\"points\"],[17,1,17,6,190,209,\"expr\",false,\"points\"],[17,7,17,7,189,209,\"'('\",true,\"(\"],[17,8,17,14,195,209,\"expr\",false,\"data2$x\"],[17,8,17,12,191,193,\"SYMBOL\",true,\"data2\"],[17,8,17,12,193,195,\"expr\",false,\"data2\"],[17,13,17,13,192,195,\"'$'\",true,\"$\"],[17,14,17,14,194,195,\"SYMBOL\",true,\"x\"],[17,15,17,15,196,209,\"','\",true,\",\"],[17,17,17,23,204,209,\"expr\",false,\"data2$y\"],[17,17,17,21,200,202,\"SYMBOL\",true,\"data2\"],[17,17,17,21,202,204,\"expr\",false,\"data2\"],[17,22,17,22,201,204,\"'$'\",true,\"$\"],[17,23,17,23,203,204,\"SYMBOL\",true,\"y\"],[17,24,17,24,205,209,\"')'\",true,\")\"],[19,1,19,20,235,0,\"expr\",false,\"print(mean(data2$k))\"],[19,1,19,5,215,217,\"SYMBOL_FUNCTION_CALL\",true,\"print\"],[19,1,19,5,217,235,\"expr\",false,\"print\"],[19,6,19,6,216,235,\"'('\",true,\"(\"],[19,7,19,19,230,235,\"expr\",false,\"mean(data2$k)\"],[19,7,19,10,218,220,\"SYMBOL_FUNCTION_CALL\",true,\"mean\"],[19,7,19,10,220,230,\"expr\",false,\"mean\"],[19,11,19,11,219,230,\"'('\",true,\"(\"],[19,12,19,18,225,230,\"expr\",false,\"data2$k\"],[19,12,19,16,221,223,\"SYMBOL\",true,\"data2\"],[19,12,19,16,223,225,\"expr\",false,\"data2\"],[19,17,19,17,222,225,\"'$'\",true,\"$\"],[19,18,19,18,224,225,\"SYMBOL\",true,\"k\"],[19,19,19,19,226,230,\"')'\",true,\")\"],[19,20,19,20,231,235,\"')'\",true,\")\"]","filePath":"/tmp/tmp-2726245-bRRtraBnNdFu-.R"}],".meta":{}},"normalize":{"ast":{"type":"RProject","files":[{"root":{"type":"RExpressionList","children":[{"type":"RFunctionCall","named":true,"location":[1,1,1,7],"lexeme":"library","functionName":{"type":"RSymbol","location":[1,1,1,7],"content":"library","lexeme":"library","info":{"fullRange":[1,1,1,15],"adToks":[],"id":0,"parent":3,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-2726245-bRRtraBnNdFu-.R"}},"arguments":[{"type":"RArgument","location":[1,9,1,14],"lexeme":"ggplot","value":{"type":"RSymbol","location":[1,9,1,14],"content":"ggplot","lexeme":"ggplot","info":{"fullRange":[1,9,1,14],"adToks":[],"id":1,"parent":2,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-2726245-bRRtraBnNdFu-.R"}},"info":{"fullRange":[1,9,1,14],"adToks":[],"id":2,"parent":3,"nest":0,"file":"/tmp/tmp-2726245-bRRtraBnNdFu-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[1,1,1,15],"adToks":[],"id":3,"parent":90,"nest":0,"file":"/tmp/tmp-2726245-bRRtraBnNdFu-.R","index":0,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[2,1,2,7],"lexeme":"library","functionName":{"type":"RSymbol","location":[2,1,2,7],"content":"library","lexeme":"library","info":{"fullRange":[2,1,2,14],"adToks":[],"id":4,"parent":7,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-2726245-bRRtraBnNdFu-.R"}},"arguments":[{"type":"RArgument","location":[2,9,2,13],"lexeme":"dplyr","value":{"type":"RSymbol","location":[2,9,2,13],"content":"dplyr","lexeme":"dplyr","info":{"fullRange":[2,9,2,13],"adToks":[],"id":5,"parent":6,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-2726245-bRRtraBnNdFu-.R"}},"info":{"fullRange":[2,9,2,13],"adToks":[],"id":6,"parent":7,"nest":0,"file":"/tmp/tmp-2726245-bRRtraBnNdFu-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[2,1,2,14],"adToks":[],"id":7,"parent":90,"nest":0,"file":"/tmp/tmp-2726245-bRRtraBnNdFu-.R","index":1,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[3,1,3,7],"lexeme":"library","functionName":{"type":"RSymbol","location":[3,1,3,7],"content":"library","lexeme":"library","info":{"fullRange":[3,1,3,14],"adToks":[],"id":8,"parent":11,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-2726245-bRRtraBnNdFu-.R"}},"arguments":[{"type":"RArgument","location":[3,9,3,13],"lexeme":"readr","value":{"type":"RSymbol","location":[3,9,3,13],"content":"readr","lexeme":"readr","info":{"fullRange":[3,9,3,13],"adToks":[],"id":9,"parent":10,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-2726245-bRRtraBnNdFu-.R"}},"info":{"fullRange":[3,9,3,13],"adToks":[],"id":10,"parent":11,"nest":0,"file":"/tmp/tmp-2726245-bRRtraBnNdFu-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[3,1,3,14],"adToks":[],"id":11,"parent":90,"nest":0,"file":"/tmp/tmp-2726245-bRRtraBnNdFu-.R","index":2,"role":"el-c"}},{"type":"RBinaryOp","location":[6,6,6,7],"lhs":{"type":"RSymbol","location":[6,1,6,4],"content":"data","lexeme":"data","info":{"fullRange":[6,1,6,4],"adToks":[],"id":12,"parent":17,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-2726245-bRRtraBnNdFu-.R"}},"rhs":{"type":"RFunctionCall","named":true,"location":[6,9,6,16],"lexeme":"read_csv","functionName":{"type":"RSymbol","location":[6,9,6,16],"content":"read_csv","lexeme":"read_csv","info":{"fullRange":[6,9,6,28],"adToks":[],"id":13,"parent":16,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-2726245-bRRtraBnNdFu-.R"}},"arguments":[{"type":"RArgument","location":[6,18,6,27],"lexeme":"'data.csv'","value":{"type":"RString","location":[6,18,6,27],"content":{"str":"data.csv","quotes":"'"},"lexeme":"'data.csv'","info":{"fullRange":[6,18,6,27],"adToks":[],"id":14,"parent":15,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-2726245-bRRtraBnNdFu-.R"}},"info":{"fullRange":[6,18,6,27],"adToks":[],"id":15,"parent":16,"nest":0,"file":"/tmp/tmp-2726245-bRRtraBnNdFu-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[6,9,6,28],"adToks":[],"id":16,"parent":17,"nest":0,"file":"/tmp/tmp-2726245-bRRtraBnNdFu-.R","index":1,"role":"bin-r"}},"operator":"<-","lexeme":"<-","info":{"fullRange":[6,1,6,28],"adToks":[{"type":"RComment","location":[5,1,5,25],"lexeme":"# read data with read_csv","info":{"fullRange":[6,1,6,28],"adToks":[]}}],"id":17,"parent":90,"nest":0,"file":"/tmp/tmp-2726245-bRRtraBnNdFu-.R","index":3,"role":"el-c"}},{"type":"RBinaryOp","location":[7,7,7,8],"lhs":{"type":"RSymbol","location":[7,1,7,5],"content":"data2","lexeme":"data2","info":{"fullRange":[7,1,7,5],"adToks":[],"id":18,"parent":23,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-2726245-bRRtraBnNdFu-.R"}},"rhs":{"type":"RFunctionCall","named":true,"location":[7,10,7,17],"lexeme":"read_csv","functionName":{"type":"RSymbol","location":[7,10,7,17],"content":"read_csv","lexeme":"read_csv","info":{"fullRange":[7,10,7,30],"adToks":[],"id":19,"parent":22,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-2726245-bRRtraBnNdFu-.R"}},"arguments":[{"type":"RArgument","location":[7,19,7,29],"lexeme":"'data2.csv'","value":{"type":"RString","location":[7,19,7,29],"content":{"str":"data2.csv","quotes":"'"},"lexeme":"'data2.csv'","info":{"fullRange":[7,19,7,29],"adToks":[],"id":20,"parent":21,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-2726245-bRRtraBnNdFu-.R"}},"info":{"fullRange":[7,19,7,29],"adToks":[],"id":21,"parent":22,"nest":0,"file":"/tmp/tmp-2726245-bRRtraBnNdFu-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[7,10,7,30],"adToks":[],"id":22,"parent":23,"nest":0,"file":"/tmp/tmp-2726245-bRRtraBnNdFu-.R","index":1,"role":"bin-r"}},"operator":"<-","lexeme":"<-","info":{"fullRange":[7,1,7,30],"adToks":[],"id":23,"parent":90,"nest":0,"file":"/tmp/tmp-2726245-bRRtraBnNdFu-.R","index":4,"role":"el-c"}},{"type":"RBinaryOp","location":[9,3,9,4],"lhs":{"type":"RSymbol","location":[9,1,9,1],"content":"m","lexeme":"m","info":{"fullRange":[9,1,9,1],"adToks":[],"id":24,"parent":32,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-2726245-bRRtraBnNdFu-.R"}},"rhs":{"type":"RFunctionCall","named":true,"location":[9,6,9,9],"lexeme":"mean","functionName":{"type":"RSymbol","location":[9,6,9,9],"content":"mean","lexeme":"mean","info":{"fullRange":[9,6,9,17],"adToks":[],"id":25,"parent":31,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-2726245-bRRtraBnNdFu-.R"}},"arguments":[{"type":"RArgument","location":[9,11,9,16],"lexeme":"data$x","value":{"type":"RAccess","location":[9,15,9,15],"lexeme":"$","accessed":{"type":"RSymbol","location":[9,11,9,14],"content":"data","lexeme":"data","info":{"fullRange":[9,11,9,14],"adToks":[],"id":26,"parent":29,"role":"acc","index":0,"nest":0,"file":"/tmp/tmp-2726245-bRRtraBnNdFu-.R"}},"operator":"$","access":[{"type":"RArgument","location":[9,16,9,16],"lexeme":"x","value":{"type":"RSymbol","location":[9,16,9,16],"content":"x","lexeme":"x","info":{"fullRange":[9,16,9,16],"adToks":[],"id":27,"parent":28,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-2726245-bRRtraBnNdFu-.R"}},"info":{"fullRange":[9,16,9,16],"adToks":[],"id":28,"parent":29,"nest":0,"file":"/tmp/tmp-2726245-bRRtraBnNdFu-.R","index":1,"role":"idx-acc"}}],"info":{"fullRange":[9,11,9,16],"adToks":[],"id":29,"parent":30,"nest":0,"file":"/tmp/tmp-2726245-bRRtraBnNdFu-.R","index":0,"role":"arg-v"}},"info":{"fullRange":[9,11,9,16],"adToks":[],"id":30,"parent":31,"nest":0,"file":"/tmp/tmp-2726245-bRRtraBnNdFu-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[9,6,9,17],"adToks":[],"id":31,"parent":32,"nest":0,"file":"/tmp/tmp-2726245-bRRtraBnNdFu-.R","index":1,"role":"bin-r"}},"operator":"<-","lexeme":"<-","info":{"fullRange":[9,1,9,17],"adToks":[],"id":32,"parent":90,"nest":0,"file":"/tmp/tmp-2726245-bRRtraBnNdFu-.R","index":5,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[10,1,10,5],"lexeme":"print","functionName":{"type":"RSymbol","location":[10,1,10,5],"content":"print","lexeme":"print","info":{"fullRange":[10,1,10,8],"adToks":[],"id":33,"parent":36,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-2726245-bRRtraBnNdFu-.R"}},"arguments":[{"type":"RArgument","location":[10,7,10,7],"lexeme":"m","value":{"type":"RSymbol","location":[10,7,10,7],"content":"m","lexeme":"m","info":{"fullRange":[10,7,10,7],"adToks":[],"id":34,"parent":35,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-2726245-bRRtraBnNdFu-.R"}},"info":{"fullRange":[10,7,10,7],"adToks":[],"id":35,"parent":36,"nest":0,"file":"/tmp/tmp-2726245-bRRtraBnNdFu-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[10,1,10,8],"adToks":[],"id":36,"parent":90,"nest":0,"file":"/tmp/tmp-2726245-bRRtraBnNdFu-.R","index":6,"role":"el-c"}},{"type":"RBinaryOp","location":[13,35,13,35],"lhs":{"type":"RFunctionCall","named":true,"infixSpecial":true,"lexeme":"data %>%\n\tggplot(aes(x = x, y = y))","location":[12,6,12,8],"functionName":{"type":"RSymbol","location":[12,6,12,8],"lexeme":"%>%","content":"%>%","info":{"id":37,"parent":52,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-2726245-bRRtraBnNdFu-.R"}},"arguments":[{"type":"RArgument","location":[12,1,12,4],"value":{"type":"RSymbol","location":[12,1,12,4],"content":"data","lexeme":"data","info":{"fullRange":[12,1,12,4],"adToks":[],"id":38,"parent":39,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-2726245-bRRtraBnNdFu-.R"}},"lexeme":"data","info":{"id":39,"parent":52,"nest":0,"file":"/tmp/tmp-2726245-bRRtraBnNdFu-.R","index":1,"role":"call-arg"}},{"type":"RArgument","location":[13,9,13,14],"value":{"type":"RFunctionCall","named":true,"location":[13,9,13,14],"lexeme":"ggplot","functionName":{"type":"RSymbol","location":[13,9,13,14],"content":"ggplot","lexeme":"ggplot","info":{"fullRange":[13,9,13,33],"adToks":[],"id":40,"parent":50,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-2726245-bRRtraBnNdFu-.R"}},"arguments":[{"type":"RArgument","location":[13,16,13,32],"lexeme":"aes(x = x, y = y)","value":{"type":"RFunctionCall","named":true,"location":[13,16,13,18],"lexeme":"aes","functionName":{"type":"RSymbol","location":[13,16,13,18],"content":"aes","lexeme":"aes","info":{"fullRange":[13,16,13,32],"adToks":[],"id":41,"parent":48,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-2726245-bRRtraBnNdFu-.R"}},"arguments":[{"type":"RArgument","location":[13,20,13,20],"lexeme":"x","name":{"type":"RSymbol","location":[13,20,13,20],"content":"x","lexeme":"x","info":{"fullRange":[13,20,13,20],"adToks":[],"id":42,"parent":44,"role":"arg-n","index":0,"nest":0,"file":"/tmp/tmp-2726245-bRRtraBnNdFu-.R"}},"value":{"type":"RSymbol","location":[13,24,13,24],"content":"x","lexeme":"x","info":{"fullRange":[13,24,13,24],"adToks":[],"id":43,"parent":44,"role":"arg-v","index":1,"nest":0,"file":"/tmp/tmp-2726245-bRRtraBnNdFu-.R"}},"info":{"fullRange":[13,20,13,20],"adToks":[],"id":44,"parent":48,"nest":0,"file":"/tmp/tmp-2726245-bRRtraBnNdFu-.R","index":1,"role":"call-arg"}},{"type":"RArgument","location":[13,27,13,27],"lexeme":"y","name":{"type":"RSymbol","location":[13,27,13,27],"content":"y","lexeme":"y","info":{"fullRange":[13,27,13,27],"adToks":[],"id":45,"parent":47,"role":"arg-n","index":0,"nest":0,"file":"/tmp/tmp-2726245-bRRtraBnNdFu-.R"}},"value":{"type":"RSymbol","location":[13,31,13,31],"content":"y","lexeme":"y","info":{"fullRange":[13,31,13,31],"adToks":[],"id":46,"parent":47,"role":"arg-v","index":1,"nest":0,"file":"/tmp/tmp-2726245-bRRtraBnNdFu-.R"}},"info":{"fullRange":[13,27,13,27],"adToks":[],"id":47,"parent":48,"nest":0,"file":"/tmp/tmp-2726245-bRRtraBnNdFu-.R","index":2,"role":"call-arg"}}],"info":{"fullRange":[13,16,13,32],"adToks":[],"id":48,"parent":49,"nest":0,"file":"/tmp/tmp-2726245-bRRtraBnNdFu-.R","index":0,"role":"arg-v"}},"info":{"fullRange":[13,16,13,32],"adToks":[],"id":49,"parent":50,"nest":0,"file":"/tmp/tmp-2726245-bRRtraBnNdFu-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[13,9,13,33],"adToks":[],"id":50,"parent":51,"nest":0,"file":"/tmp/tmp-2726245-bRRtraBnNdFu-.R","index":0,"role":"arg-v"}},"lexeme":"ggplot","info":{"id":51,"parent":52,"nest":0,"file":"/tmp/tmp-2726245-bRRtraBnNdFu-.R","index":2,"role":"call-arg"}}],"info":{"adToks":[],"id":52,"parent":55,"nest":0,"file":"/tmp/tmp-2726245-bRRtraBnNdFu-.R","role":"bin-l"}},"rhs":{"type":"RFunctionCall","named":true,"location":[14,9,14,18],"lexeme":"geom_point","functionName":{"type":"RSymbol","location":[14,9,14,18],"content":"geom_point","lexeme":"geom_point","info":{"fullRange":[14,9,14,20],"adToks":[],"id":53,"parent":54,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-2726245-bRRtraBnNdFu-.R"}},"arguments":[],"info":{"fullRange":[14,9,14,20],"adToks":[],"id":54,"parent":55,"nest":0,"file":"/tmp/tmp-2726245-bRRtraBnNdFu-.R","index":1,"role":"bin-r"}},"operator":"+","lexeme":"+","info":{"fullRange":[12,1,14,20],"adToks":[],"id":55,"parent":90,"nest":0,"file":"/tmp/tmp-2726245-bRRtraBnNdFu-.R","index":7,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[16,1,16,4],"lexeme":"plot","functionName":{"type":"RSymbol","location":[16,1,16,4],"content":"plot","lexeme":"plot","info":{"fullRange":[16,1,16,22],"adToks":[],"id":56,"parent":67,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-2726245-bRRtraBnNdFu-.R"}},"arguments":[{"type":"RArgument","location":[16,6,16,12],"lexeme":"data2$x","value":{"type":"RAccess","location":[16,11,16,11],"lexeme":"$","accessed":{"t
... [1031036 more characters cut, run the example to see the whole response]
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
                    - **maxDepth** [optional] _For `props`, how far a value is followed back through names and calls when deciding what a formal stands for (default 8)._ (number)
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
                    - **maxDepth** [optional] _For `props`, how far a value is followed back through names and calls when deciding what a formal stands for (default 8)._ (number)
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
