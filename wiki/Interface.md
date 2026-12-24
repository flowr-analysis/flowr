_<span title="an overview of flowR's interface">Generated</span> from '[wiki-interface.ts](https://github.com/flowr-analysis/flowr/tree/main/src/documentation/wiki-interface.ts "src/documentation/wiki-interface.ts")' on 2026-12-24, 16:04:55 UTC (v2.17.23, R v4.6.2), do not edit directly._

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
{"type":"response-file-analysis","format":"json","id":"1","results":{"parse":{"files":[{"parsed":"[1,1,1,6,7,0,\"expr\",false,\"x <- 1\"],[1,1,1,1,1,3,\"SYMBOL\",true,\"x\"],[1,1,1,1,3,7,\"expr\",false,\"x\"],[1,3,1,4,2,7,\"LEFT_ASSIGN\",true,\"<-\"],[1,6,1,6,4,5,\"NUM_CONST\",true,\"1\"],[1,6,1,6,5,7,\"expr\",false,\"1\"],[2,1,2,5,16,0,\"expr\",false,\"x + 1\"],[2,1,2,1,10,12,\"SYMBOL\",true,\"x\"],[2,1,2,1,12,16,\"expr\",false,\"x\"],[2,3,2,3,11,16,\"'+'\",true,\"+\"],[2,5,2,5,13,14,\"NUM_CONST\",true,\"1\"],[2,5,2,5,14,16,\"expr\",false,\"1\"]","filePath":"/tmp/tmp-3959186-M6Dmy0HCgsPj-.R"}],".meta":{}},"normalize":{"ast":{"type":"RProject","files":[{"root":{"type":"RExpressionList","children":[{"type":"RBinaryOp","location":[1,3,1,4],"lhs":{"type":"RSymbol","location":[1,1,1,1],"content":"x","lexeme":"x","info":{"fullRange":[1,1,1,1],"adToks":[],"id":0,"parent":2,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-3959186-M6Dmy0HCgsPj-.R"}},"rhs":{"location":[1,6,1,6],"lexeme":"1","info":{"fullRange":[1,6,1,6],"adToks":[],"id":1,"parent":2,"role":"bin-r","index":1,"nest":0,"file":"/tmp/tmp-3959186-M6Dmy0HCgsPj-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,1,1,6],"adToks":[],"id":2,"parent":6,"nest":0,"file":"/tmp/tmp-3959186-M6Dmy0HCgsPj-.R","index":0,"role":"el-c"}},{"type":"RBinaryOp","location":[2,3,2,3],"lhs":{"type":"RSymbol","location":[2,1,2,1],"content":"x","lexeme":"x","info":{"fullRange":[2,1,2,1],"adToks":[],"id":3,"parent":5,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-3959186-M6Dmy0HCgsPj-.R"}},"rhs":{"location":[2,5,2,5],"lexeme":"1","info":{"fullRange":[2,5,2,5],"adToks":[],"id":4,"parent":5,"role":"bin-r","index":1,"nest":0,"file":"/tmp/tmp-3959186-M6Dmy0HCgsPj-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"operator":"+","lexeme":"+","info":{"fullRange":[2,1,2,5],"adToks":[],"id":5,"parent":6,"nest":0,"file":"/tmp/tmp-3959186-M6Dmy0HCgsPj-.R","index":1,"role":"el-c"}}],"info":{"adToks":[],"id":6,"nest":0,"file":"/tmp/tmp-3959186-M6Dmy0HCgsPj-.R","role":"root","index":0}},"filePath":"/tmp/tmp-3959186-M6Dmy0HCgsPj-.R"}],"info":{"id":7}},".meta":{}},"dataflow":{"unknownReferences":[],"in":[{"nodeId":2,"name":"<-","type":2},{"nodeId":5,"name":"+","type":2}],"out":[{"nodeId":0,"name":"x","type":4,"definedAt":2,"value":[1]}],"environment":{"level":0,"current":{"id":1478,"parent":"<BuiltInEnvironment>","memory":[["x",[{"nodeId":0,"name":"x","type":4,"definedAt":2,"value":[1]}]],["#sink:output",[{"nodeId":5,"name":"#sink:output","type":4,"definedAt":5,"cds":[]}]]],"globalEnv":true}},"graph":{"rootVertices":[1,0,2,3,4,5],"vertexInformation":[[1,{"tag":"value","id":1}],[0,{"tag":"vdef","id":0,"source":[1]}],[2,{"tag":"fcall","id":2,"name":"<-","onlyBuiltin":true,"args":[{"nodeId":0,"type":32},{"nodeId":1,"type":32}],"origin":["builtin:assign"]}],[3,{"tag":"use","id":3}],[4,{"tag":"value","id":4}],[5,{"tag":"fcall","id":5,"name":"+","onlyBuiltin":true,"args":[{"nodeId":3,"type":32},{"nodeId":4,"type":32}],"origin":["builtin:d"]}]],"edgeInformation":[[2,[[1,{"types":65}],[0,{"types":72}],["built-in:<-",{"types":5}],[3,{"types":4096}]]],[1,[[0,{"types":4096}]]],[0,[[2,{"types":4098}],[1,{"types":2}]]],[5,[[3,{"types":65}],[4,{"types":65}],["built-in:+",{"types":5}]]],[3,[[0,{"types":1}],[4,{"types":4096}]]],[4,[[5,{"types":4096}]]]],"_unknownSideEffects":[],"_ambientAccess":[[5,{"reads":["#options","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}]]},"entryPoint":2,"cfgEntry":1,"exitPoints":[{"type":0,"nodeId":5}],"hooks":[],".meta":{}}}}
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
{"type":"response-file-analysis","format":"json","id":"1","cfg":{"graph":{"roots":[0,1,2,6,5,7,8,12,11,13,14,15,16,17,18,19,23,25,27,29,30,31],"vtxInfos":[[0,[2,0]],[1,[2,1]],[2,[2,2]],[6,[2,6]],[5,[2,5]],[7,[1,7]],[8,[2,8]],[12,[2,12]],[11,[2,11]],[13,[1,13]],[14,[2,14]],[15,[1,15]],[16,[2,16]],[17,[2,17]],[18,[2,18]],[19,[2,19]],[23,[2,23]],[25,[1,25]],[27,[2,27]],[29,[1,29]],[30,[2,30]],[31,[1,31]]],"bbChildren":[],"edgeInfos":[[2,[[6,{"id":15,"when":true}],[12,{"id":15,"when":false}]]],[0,[[1,0]]],[1,[[2,0]]],[7,[[8,0]]],[6,[[5,0]]],[5,[[7,0]]],[8,[[15,0]]],[15,[[17,0]]],[13,[[14,0]]],[12,[[11,0]]],[11,[[13,0]]],[14,[[15,0]]],[19,[[16,0]]],[18,[[19,0]]],[17,[[18,0]]],[25,[[27,0]]],[23,[[25,0]]],[29,[[30,0]]],[27,[[29,0]]],[30,[[16,0]]],[16,[[31,{"id":31,"when":false}],[23,{"id":31,"when":true}]]]],"mayHaveBasicBlocks":false},"entryPoints":[0],"exitPoints":[31],"returns":[],"breaks":[],"nexts":[]},"results":{"parse":{"files":[{"parsed":"[1,1,1,42,38,0,\"expr\",false,\"if(unknown > 0) { x <- 2 } else { x <- 5 }\"],[1,1,1,2,1,38,\"IF\",true,\"if\"],[1,3,1,3,2,38,\"'('\",true,\"(\"],[1,4,1,14,9,38,\"expr\",false,\"unknown > 0\"],[1,4,1,10,3,5,\"SYMBOL\",true,\"unknown\"],[1,4,1,10,5,9,\"expr\",false,\"unknown\"],[1,12,1,12,4,9,\"GT\",true,\">\"],[1,14,1,14,6,7,\"NUM_CONST\",true,\"0\"],[1,14,1,14,7,9,\"expr\",false,\"0\"],[1,15,1,15,8,38,\"')'\",true,\")\"],[1,17,1,26,22,38,\"expr\",false,\"{ x <- 2 }\"],[1,17,1,17,12,22,\"'{'\",true,\"{\"],[1,19,1,24,19,22,\"expr\",false,\"x <- 2\"],[1,19,1,19,13,15,\"SYMBOL\",true,\"x\"],[1,19,1,19,15,19,\"expr\",false,\"x\"],[1,21,1,22,14,19,\"LEFT_ASSIGN\",true,\"<-\"],[1,24,1,24,16,17,\"NUM_CONST\",true,\"2\"],[1,24,1,24,17,19,\"expr\",false,\"2\"],[1,26,1,26,18,22,\"'}'\",true,\"}\"],[1,28,1,31,23,38,\"ELSE\",true,\"else\"],[1,33,1,42,35,38,\"expr\",false,\"{ x <- 5 }\"],[1,33,1,33,25,35,\"'{'\",true,\"{\"],[1,35,1,40,32,35,\"expr\",false,\"x <- 5\"],[1,35,1,35,26,28,\"SYMBOL\",true,\"x\"],[1,35,1,35,28,32,\"expr\",false,\"x\"],[1,37,1,38,27,32,\"LEFT_ASSIGN\",true,\"<-\"],[1,40,1,40,29,30,\"NUM_CONST\",true,\"5\"],[1,40,1,40,30,32,\"expr\",false,\"5\"],[1,42,1,42,31,35,\"'}'\",true,\"}\"],[2,1,2,36,84,0,\"expr\",false,\"for(i in 1:x) { print(x); print(i) }\"],[2,1,2,3,41,84,\"FOR\",true,\"for\"],[2,4,2,13,53,84,\"forcond\",false,\"(i in 1:x)\"],[2,4,2,4,42,53,\"'('\",true,\"(\"],[2,5,2,5,43,53,\"SYMBOL\",true,\"i\"],[2,7,2,8,44,53,\"IN\",true,\"in\"],[2,10,2,12,51,53,\"expr\",false,\"1:x\"],[2,10,2,10,45,46,\"NUM_CONST\",true,\"1\"],[2,10,2,10,46,51,\"expr\",false,\"1\"],[2,11,2,11,47,51,\"':'\",true,\":\"],[2,12,2,12,48,50,\"SYMBOL\",true,\"x\"],[2,12,2,12,50,51,\"expr\",false,\"x\"],[2,13,2,13,49,53,\"')'\",true,\")\"],[2,15,2,36,81,84,\"expr\",false,\"{ print(x); print(i) }\"],[2,15,2,15,54,81,\"'{'\",true,\"{\"],[2,17,2,24,64,81,\"expr\",false,\"print(x)\"],[2,17,2,21,55,57,\"SYMBOL_FUNCTION_CALL\",true,\"print\"],[2,17,2,21,57,64,\"expr\",false,\"print\"],[2,22,2,22,56,64,\"'('\",true,\"(\"],[2,23,2,23,58,60,\"SYMBOL\",true,\"x\"],[2,23,2,23,60,64,\"expr\",false,\"x\"],[2,24,2,24,59,64,\"')'\",true,\")\"],[2,25,2,25,65,81,\"';'\",true,\";\"],[2,27,2,34,77,81,\"expr\",false,\"print(i)\"],[2,27,2,31,68,70,\"SYMBOL_FUNCTION_CALL\",true,\"print\"],[2,27,2,31,70,77,\"expr\",false,\"print\"],[2,32,2,32,69,77,\"'('\",true,\"(\"],[2,33,2,33,71,73,\"SYMBOL\",true,\"i\"],[2,33,2,33,73,77,\"expr\",false,\"i\"],[2,34,2,34,72,77,\"')'\",true,\")\"],[2,36,2,36,78,81,\"'}'\",true,\"}\"]","filePath":"/tmp/tmp-3959186-GDmbiEeLjFrb-.R"}],".meta":{}},"normalize":{"ast":{"type":"RProject","files":[{"root":{"type":"RExpressionList","children":[{"type":"RIfThenElse","condition":{"type":"RBinaryOp","location":[1,12,1,12],"lhs":{"type":"RSymbol","location":[1,4,1,10],"content":"unknown","lexeme":"unknown","info":{"fullRange":[1,4,1,10],"adToks":[],"id":0,"parent":2,"role":"bin-l","index":0,"nest":1,"file":"/tmp/tmp-3959186-GDmbiEeLjFrb-.R"}},"rhs":{"location":[1,14,1,14],"lexeme":"0","info":{"fullRange":[1,14,1,14],"adToks":[],"id":1,"parent":2,"role":"bin-r","index":1,"nest":1,"file":"/tmp/tmp-3959186-GDmbiEeLjFrb-.R"},"type":"RNumber","content":{"num":0,"complexNumber":false,"markedAsInt":false}},"operator":">","lexeme":">","info":{"fullRange":[1,4,1,14],"adToks":[],"id":2,"parent":15,"nest":1,"file":"/tmp/tmp-3959186-GDmbiEeLjFrb-.R","role":"if-c"}},"then":{"type":"RExpressionList","children":[{"type":"RBinaryOp","location":[1,21,1,22],"lhs":{"type":"RSymbol","location":[1,19,1,19],"content":"x","lexeme":"x","info":{"fullRange":[1,19,1,19],"adToks":[],"id":5,"parent":7,"role":"bin-l","index":0,"nest":1,"file":"/tmp/tmp-3959186-GDmbiEeLjFrb-.R"}},"rhs":{"location":[1,24,1,24],"lexeme":"2","info":{"fullRange":[1,24,1,24],"adToks":[],"id":6,"parent":7,"role":"bin-r","index":1,"nest":1,"file":"/tmp/tmp-3959186-GDmbiEeLjFrb-.R"},"type":"RNumber","content":{"num":2,"complexNumber":false,"markedAsInt":false}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,19,1,24],"adToks":[],"id":7,"parent":8,"nest":1,"file":"/tmp/tmp-3959186-GDmbiEeLjFrb-.R","index":0,"role":"el-c"}}],"grouping":[{"type":"RSymbol","location":[1,17,1,17],"content":"{","lexeme":"{","info":{"fullRange":[1,17,1,26],"adToks":[],"id":3,"parent":8,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-3959186-GDmbiEeLjFrb-.R"}},{"type":"RSymbol","location":[1,26,1,26],"content":"}","lexeme":"}","info":{"fullRange":[1,17,1,26],"adToks":[],"id":4,"parent":8,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-3959186-GDmbiEeLjFrb-.R"}}],"info":{"adToks":[],"id":8,"parent":15,"nest":1,"file":"/tmp/tmp-3959186-GDmbiEeLjFrb-.R","index":1,"role":"if-then"}},"location":[1,1,1,2],"lexeme":"if","info":{"fullRange":[1,1,1,42],"adToks":[],"id":15,"parent":32,"nest":1,"file":"/tmp/tmp-3959186-GDmbiEeLjFrb-.R","index":0,"role":"el-c"},"otherwise":{"type":"RExpressionList","children":[{"type":"RBinaryOp","location":[1,37,1,38],"lhs":{"type":"RSymbol","location":[1,35,1,35],"content":"x","lexeme":"x","info":{"fullRange":[1,35,1,35],"adToks":[],"id":11,"parent":13,"role":"bin-l","index":0,"nest":1,"file":"/tmp/tmp-3959186-GDmbiEeLjFrb-.R"}},"rhs":{"location":[1,40,1,40],"lexeme":"5","info":{"fullRange":[1,40,1,40],"adToks":[],"id":12,"parent":13,"role":"bin-r","index":1,"nest":1,"file":"/tmp/tmp-3959186-GDmbiEeLjFrb-.R"},"type":"RNumber","content":{"num":5,"complexNumber":false,"markedAsInt":false}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,35,1,40],"adToks":[],"id":13,"parent":14,"nest":1,"file":"/tmp/tmp-3959186-GDmbiEeLjFrb-.R","index":0,"role":"el-c"}}],"grouping":[{"type":"RSymbol","location":[1,33,1,33],"content":"{","lexeme":"{","info":{"fullRange":[1,33,1,42],"adToks":[],"id":9,"parent":14,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-3959186-GDmbiEeLjFrb-.R"}},{"type":"RSymbol","location":[1,42,1,42],"content":"}","lexeme":"}","info":{"fullRange":[1,33,1,42],"adToks":[],"id":10,"parent":14,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-3959186-GDmbiEeLjFrb-.R"}}],"info":{"adToks":[],"id":14,"parent":15,"nest":1,"file":"/tmp/tmp-3959186-GDmbiEeLjFrb-.R","index":2,"role":"if-other"}}},{"type":"RForLoop","variable":{"type":"RSymbol","location":[2,5,2,5],"content":"i","lexeme":"i","info":{"adToks":[],"id":16,"parent":31,"role":"for-var","index":0,"nest":1,"file":"/tmp/tmp-3959186-GDmbiEeLjFrb-.R"}},"vector":{"type":"RBinaryOp","location":[2,11,2,11],"lhs":{"location":[2,10,2,10],"lexeme":"1","info":{"fullRange":[2,10,2,10],"adToks":[],"id":17,"parent":19,"role":"bin-l","index":0,"nest":1,"file":"/tmp/tmp-3959186-GDmbiEeLjFrb-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"rhs":{"type":"RSymbol","location":[2,12,2,12],"content":"x","lexeme":"x","info":{"fullRange":[2,12,2,12],"adToks":[],"id":18,"parent":19,"role":"bin-r","index":1,"nest":1,"file":"/tmp/tmp-3959186-GDmbiEeLjFrb-.R"}},"operator":":","lexeme":":","info":{"fullRange":[2,10,2,12],"adToks":[],"id":19,"parent":31,"nest":1,"file":"/tmp/tmp-3959186-GDmbiEeLjFrb-.R","index":1,"role":"for-vec"}},"body":{"type":"RExpressionList","children":[{"type":"RFunctionCall","named":true,"location":[2,17,2,21],"lexeme":"print","functionName":{"type":"RSymbol","location":[2,17,2,21],"content":"print","lexeme":"print","info":{"fullRange":[2,17,2,24],"adToks":[],"id":22,"parent":25,"role":"call-name","index":0,"nest":1,"file":"/tmp/tmp-3959186-GDmbiEeLjFrb-.R"}},"arguments":[{"type":"RArgument","location":[2,23,2,23],"lexeme":"x","value":{"type":"RSymbol","location":[2,23,2,23],"content":"x","lexeme":"x","info":{"fullRange":[2,23,2,23],"adToks":[],"id":23,"parent":24,"role":"arg-v","index":0,"nest":1,"file":"/tmp/tmp-3959186-GDmbiEeLjFrb-.R"}},"info":{"fullRange":[2,23,2,23],"adToks":[],"id":24,"parent":25,"nest":1,"file":"/tmp/tmp-3959186-GDmbiEeLjFrb-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[2,17,2,24],"adToks":[],"id":25,"parent":30,"nest":1,"file":"/tmp/tmp-3959186-GDmbiEeLjFrb-.R","index":0,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[2,27,2,31],"lexeme":"print","functionName":{"type":"RSymbol","location":[2,27,2,31],"content":"print","lexeme":"print","info":{"fullRange":[2,27,2,34],"adToks":[],"id":26,"parent":29,"role":"call-name","index":0,"nest":1,"file":"/tmp/tmp-3959186-GDmbiEeLjFrb-.R"}},"arguments":[{"type":"RArgument","location":[2,33,2,33],"lexeme":"i","value":{"type":"RSymbol","location":[2,33,2,33],"content":"i","lexeme":"i","info":{"fullRange":[2,33,2,33],"adToks":[],"id":27,"parent":28,"role":"arg-v","index":0,"nest":1,"file":"/tmp/tmp-3959186-GDmbiEeLjFrb-.R"}},"info":{"fullRange":[2,33,2,33],"adToks":[],"id":28,"parent":29,"nest":1,"file":"/tmp/tmp-3959186-GDmbiEeLjFrb-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[2,27,2,34],"adToks":[],"id":29,"parent":30,"nest":1,"file":"/tmp/tmp-3959186-GDmbiEeLjFrb-.R","index":1,"role":"el-c"}}],"grouping":[{"type":"RSymbol","location":[2,15,2,15],"content":"{","lexeme":"{","info":{"fullRange":[2,15,2,36],"adToks":[],"id":20,"parent":30,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-3959186-GDmbiEeLjFrb-.R"}},{"type":"RSymbol","location":[2,36,2,36],"content":"}","lexeme":"}","info":{"fullRange":[2,15,2,36],"adToks":[],"id":21,"parent":30,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-3959186-GDmbiEeLjFrb-.R"}}],"info":{"adToks":[],"id":30,"parent":31,"nest":1,"file":"/tmp/tmp-3959186-GDmbiEeLjFrb-.R","index":2,"role":"for-b"}},"lexeme":"for","info":{"fullRange":[2,1,2,36],"adToks":[],"id":31,"parent":32,"nest":1,"file":"/tmp/tmp-3959186-GDmbiEeLjFrb-.R","index":1,"role":"el-c"},"location":[2,1,2,3]}],"info":{"adToks":[],"id":32,"nest":0,"file":"/tmp/tmp-3959186-GDmbiEeLjFrb-.R","role":"root","index":0}},"filePath":"/tmp/tmp-3959186-GDmbiEeLjFrb-.R"}],"info":{"id":33}},".meta":{}},"dataflow":{"unknownReferences":[],"in":[{"nodeId":15,"name":"if","type":2},{"nodeId":0,"name":"unknown","type":1024},{"nodeId":2,"name":">","type":2},{"nodeId":7,"name":"<-","cds":[{"id":15,"when":true}],"type":2},{"nodeId":8,"name":"{","cds":[{"id":15,"when":true}],"type":2},{"nodeId":13,"name":"<-","cds":[{"id":15,"when":false}],"type":2},{"nodeId":14,"name":"{","cds":[{"id":15,"when":false}],"type":2},{"nodeId":31,"name":"for","type":2},{"nodeId":19,"name":":","type":2},{"nodeId":25,"name":"print","type":2},{"nodeId":29,"name":"print","type":2}],"out":[{"nodeId":5,"name":"x","type":4,"definedAt":7,"cds":[{"id":15,"when":true}],"value":[6]},{"nodeId":11,"name":"x","type":4,"definedAt":13,"cds":[{"id":15,"when":false}],"value":[12]},{"nodeId":16,"name":"i","type":1}],"environment":{"level":0,"current":{"id":1508,"parent":"<BuiltInEnvironment>","memory":[["x",[{"nodeId":5,"name":"x","type":4,"definedAt":7,"cds":[{"id":15,"when":true}],"value":[6]},{"nodeId":11,"name":"x","type":4,"definedAt":13,"cds":[{"id":15,"when":false}],"value":[12]}]],["#sink:output",[{"nodeId":15,"name":"#sink:output","type":4,"definedAt":15,"cds":[]},{"nodeId":25,"name":"#sink:output","type":4,"definedAt":25,"cds":[]},{"nodeId":29,"name":"#sink:output","type":4,"definedAt":29,"cds":[]}]],["i",[{"nodeId":16,"name":"i","type":1,"definedAt":31,"value":[19],"iterated":true}]]],"globalEnv":true}},"graph":{"rootVertices":[0,1,2,6,5,7,8,12,11,13,14,15,16,17,18,19,23,25,27,29,30,31],"vertexInformation":[[0,{"tag":"use","id":0}],[1,{"tag":"value","id":1}],[2,{"tag":"fcall","id":2,"name":">","onlyBuiltin":true,"args":[{"nodeId":0,"type":32},{"nodeId":1,"type":32}],"origin":["builtin:d"]}],[6,{"tag":"value","id":6}],[5,{"tag":"vdef","id":5,"cds":[{"id":15,"when":true}],"source":[6]}],[7,{"tag":"fcall","id":7,"name":"<-","onlyBuiltin":true,"cds":[{"id":15,"when":true}],"args":[{"nodeId":5,"type":32},{"nodeId":6,"type":32}],"origin":["builtin:assign"]}],[8,{"tag":"fcall","id":8,"name":"{","onlyBuiltin":true,"cds":[{"id":15,"when":true}],"args":[{"nodeId":7,"type":32}],"origin":["builtin:el"]}],[12,{"tag":"value","id":12}],[11,{"tag":"vdef","id":11,"cds":[{"id":15,"when":false}],"source":[12]}],[13,{"tag":"fcall","id":13,"name":"<-","onlyBuiltin":true,"cds":[{"id":15,"when":false}],"args":[{"nodeId":11,"type":32},{"nodeId":12,"type":32}],"origin":["builtin:assign"]}],[14,{"tag":"fcall","id":14,"name":"{","onlyBuiltin":true,"cds":[{"id":15,"when":false}],"args":[{"nodeId":13,"type":32}],"origin":["builtin:el"]}],[15,{"tag":"fcall","id":15,"name":"if","onlyBuiltin":true,"args":[{"nodeId":2,"type":32},{"nodeId":8,"type":32},{"nodeId":14,"type":32}],"origin":["builtin:ite"]}],[16,{"tag":"vdef","id":16,"source":[19]}],[17,{"tag":"value","id":17}],[18,{"tag":"use","id":18}],[19,{"tag":"fcall","id":19,"name":":","onlyBuiltin":true,"args":[{"nodeId":17,"type":32},{"nodeId":18,"type":32}],"origin":["builtin:d"]}],[23,{"tag":"use","id":23,"cds":[{"id":31,"when":true}]}],[25,{"tag":"fcall","id":25,"name":"print","onlyBuiltin":true,"cds":[{"id":31,"when":true}],"args":[{"nodeId":23,"type":32}],"origin":["builtin:d"]}],[27,{"tag":"use","id":27,"cds":[{"id":31,"when":true}]}],[29,{"tag":"fcall","id":29,"name":"print","onlyBuiltin":true,"cds":[{"id":31,"when":true}],"args":[{"nodeId":27,"type":32}],"origin":["builtin:d"]}],[30,{"tag":"fcall","id":30,"name":"{","onlyBuiltin":true,"cds":[{"id":31,"when":true}],"args":[{"nodeId":25,"type":32},{"nodeId":29,"type":32}],"origin":["builtin:el"]}],[31,{"tag":"fcall","id":31,"name":"for","onlyBuiltin":true,"args":[{"nodeId":16,"type":32},{"nodeId":19,"type":32},{"nodeId":30,"type":32}],"origin":["builtin:fl"]}]],"edgeInformation":[[2,[[0,{"types":65}],[1,{"types":65}],[6,{"types":8192,"cd":{"id":15,"when":true}}],[12,{"types":8192,"cd":{"id":15,"when":false}}],["built-in:>",{"types":5}]]],[0,[[1,{"types":4096}]]],[1,[[2,{"types":4096}]]],[7,[[6,{"types":65}],[5,{"types":72}],["built-in:<-",{"types":5}],[8,{"types":4096}]]],[6,[[5,{"types":4096}]]],[5,[[7,{"types":4098}],[6,{"types":2}]]],[8,[[7,{"types":72}],["built-in:{",{"types":5}],[15,{"types":4096}]]],[15,[[8,{"types":72}],[14,{"types":72}],[2,{"types":65}],["built-in:if",{"types":5}],[17,{"types":4096}]]],[13,[[12,{"types":65}],[11,{"types":72}],["built-in:<-",{"types":5}],[14,{"types":4096}]]],[12,[[11,{"types":4096}]]],[11,[[13,{"types":4098}],[12,{"types":2}]]],[14,[[13,{"types":72}],["built-in:{",{"types":5}],[15,{"types":4096}]]],[19,[[17,{"types":65}],[18,{"types":65}],[16,{"types":4096}],["built-in::",{"types":5}]]],[18,[[5,{"types":1}],[11,{"types":1}],[19,{"types":4096}]]],[17,[[18,{"types":4096}]]],[25,[[23,{"types":73}],["built-in:print",{"types":5}],[27,{"types":4096}]]],[23,[[5,{"types":1}],[11,{"types":1}],[25,{"types":4096}]]],[29,[[27,{"types":73}],["built-in:print",{"types":5}],[30,{"types":4096}]]],[27,[[16,{"types":1}],[29,{"types":4096}]]],[30,[[25,{"types":64}],[29,{"types":72}],["built-in:{",{"types":5}],[16,{"types":4096}]]],[16,[[19,{"types":2}],[31,{"types":8194,"cd":{"id":31,"when":false}}],[23,{"types":8192,"cd":{"id":31,"when":true}}]]],[31,[[16,{"types":64}],[19,{"types":65}],[30,{"types":320}],["built-in:for",{"types":5}]]]],"_unknownSideEffects":[],"_ambientAccess":[[15,{"reads":["#options","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}],[25,{"reads":["#option:digits","#option:width","#option:max.print","#option:digits.secs","#option:useFancyQuotes","#option:scipen","#option:OutDec","#option:*","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}],[29,{"reads":["#options","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}]]},"entryPoint":15,"cfgEntry":0,"exitPoints":[{"type":0,"nodeId":31}],"hooks":[],".meta":{}}}}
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
{"type":"response-file-analysis","format":"compact","id":"1","cfg":"ᯡ࡙䂼ࢀܠ墠⹰ₛ⨢灓䤦栱䀭&℡ᤨ೨‶™堥樲Wؠ㰤䠧〬檧ᅎŢ尵礻ᬅᜲ╌⋈夥峴獊嗳䧊彬⢳ʰfጡ䊐Ōlဢ䲙獑җ㘱瞠傱▊祵ᄨ咸䕍ᖳ䮦嗵㢔ᤉ㛎άᜀג䀢㰠ተ噧0䨫րٔᓺ僪ö⅞ᐭ䬱怫熆㢀⃒*呋བ༲⻱拐挗笧䉬ᙇؠᗢϧ玑ᥙℋ⹌ṧܴ眱䋴  ","results":"ᯡࠣ䄬Ԁ朥ᢠ⹰ڀ■㚑䤦檲ⲐŒ≎ĸó⻀ᬵǸ吠拀ຨ㠠禥Ꮚᐰᨀ㢦瀠‣怫₱⧠ᝪ劭᫺⨡䲂ƴŔƄ¤ȄȠ峀˙憮牲凃㮓✾㸢䉧溔㤦⫋㗈L⨠ጳ౬怪ဣࠠ吡稠䄽ຠበเβ嫹籡㉮唦㴵᱀૦ᗨˈ඲â፼仂⃎晀吮㥳䰚呕睎⽟аⱊᔁ甥⏈兕ਦᬧ䲛敔Ⲱͳ敫玱畖Դ㎿Ⲏ㔊瀍吮❔ٕ垤柺㹃㻲䒦椾†犍倅㦩嬻䛈声←厯⩔ⵖ䏁᭸崹䰸㥍憅䱩玭፿ᯄ偬ₔଠH₶\"晠ȉᘠ᛬φᥒ⚠Ԃ哹ਠǧ⃨W8性ᠠ䚈ヂ͠ª岠؀ͨ搠ᴠӂ!㻪࠹⿅悶ЩԢⲈ㵍!涥⑆䇈櫈ၙ倧奡甁ധᑁ䠰ȣɸ䚰ዠʙ䂾䠵ⵅ₮䀪朤ଝ筩ᶣ慠䤃堊窣ჹ્䓦氬ڤ㯭㌺ఊጥ䪆ౢ䄀玒〾ݣ啱䆎䄣ጸѨ愽䅥᡻地悺䨶橐䩮Ƽ㟓ᵀ㽭ଽష㏻皫㰫䍦欥⌅䭿⟤⻯ܣ櫨渱ᆉℽ罪΀恐啤ঌ筴᝖儦ᄲ䝠ඁἁ嫔ᒨ䃸㠭Ɨሥࡠ⒅䃨㣎㒄⌏㑍ㄣ悰ှ㗐㪄̳ⵀ撹ฺ摙ᝋ搥࣎ᕅ೏ᒵ᫉唍оḝ㞋汭⬈᱊㴪ᴯ㈈䁠Ԧ㷭؅㲏Ḁ綥ᐊ搚Ⰾ糟ဇ簠甬ʋ㧎䷠携ಀ䲥Ƙ刺㴰Ჶ䋫‰䵐⢌斐䭎教ཇ撥ᣁᓅⳈ呵㫃⍓ᎋ䢌ᴇT緅崴栵痭㮴䄄圈擐㜦牜䚸䅾㶢Žᐩ籨⩣Œ⊴䂂淏㔽ࢅI㏆ↄȍ悯⢈⨰弹㳝㘋㸏␆巴㢿㓿ࠍ紐ಶЍ℧爸ώ䉰憵˘䦲㐐䖴⏌椷㉈掹厰䆱ȷ⢇Pನᗈ唬㓇᜼浻ᐮ浛㷀扷ċ䃞⇩內ᴹ᳓㛳ᴇ̄崸羇䀮㳩巗᾿崮䜺൯㥿拊悻⩤䯻㡗፹፺愎欰㚯ጜ䵠嬦䠦吀䠨䌆樷氆嘴᪐䣾㌨喲⎌礰狈晻≇⠤㪸䧱Զ㬼⭘眻戡樤ޤ吀暦Ҳ毄䈰Ϣ㱖䬰≒叀䗎历皻发昴㏐捀☨於⊌夿㍈县㑼皁୥➾ⱞ棚\"組௜揊ઘǔ㟂曯㘂扼↲橾䱒䴽䭜幵੠㛤⩪夠သ敱暊坚ض⽑࠙學ᚰ≕步佷剐䃼㐑常⛵䓺⛕䳾⫔旔䚶䫶宍 Ⱍ㍵ᐃ穐ͳ糑亵榶Ŧ兞坆奝嚩ӕ捳㲎䟭㆘͉抎Ⓣ⮒囦煑囆祔狋筐溰〈➕㻈㑓⧁㓍ᤓ⎨Ձp㞀ǽ纭䝕ᾳ卟曊厠⡇䷍ʲ㚧斝㊔䢆‣悙傠ⳬ吻܈∽冻⏆缠ᑦ耂晁氣Ẵϕᇰ汚㐀π䃘Ȟ绀琠ᰔ䒯ⴰ᡹ლǁ⯒⦛⠄愧る䣀媾榋ᾱ偄㎺ễᬰˠ繬嫸ᡈ㘪4嵒䁟焥ᕠ䒐᙮ĺ弓⩈㘳Ōᕊ扙吒ሦ≸叴穬璡䞡㠤 ࿢ヰ₤乗ᏺㄨ婄叼椻ᅒƉ࠯⋍侨╟卛⩢䂁↠擀ぞ䌌搸⃱䃓矎Έ暭぀䎪ిȱࣁ媯䇒䊓ᙆ䎒ブ਻ڠ戭⛚ 㖲憘㳳剫䡮⡡ざ⏀孩♑ᬜ〦ƽᝂ炔ࣨ䘡᪓①戮劦侈ぉ硒㻲䔯偀㛂罬ࠢᒏ⦶ං䵏⋕ᑄ䎡䖍ᆩᣧ獑㈷⥶ᎂ灇旰ᾘࡄㆠᱫ偢䮲缵兼ϥᔢ䁸ૂ䉼dӥѓ䣙浬䧉Ẳǫ棜㵅怯ਮઃ䀠ґ䢺杩ߩ兿ẬᎴவᳺ㲺w۵˒Ռ敭波䴫䈳⦁㓓慬͊ࡳP卥䄶Ԩ倵㞳⦈⧻猤£ᜲ㩸ᒥ⠭Բഡ䥕䍌ɢⱃ偨ళ㘩ܖ峎敾∡䐴奀ዠ⬻磈堨䅿候㠊`彸ᣋ䒩どृ僀ᤢફ㒵晅惷ᾉᒡ㣲㿲ᖘᜲ婓⪭ⵔ痊X判搠ƙ盕⯵ん墍㌪ᔖ檖〔ᵵ㧮垠滒楝㋘梾剴敍غ⵺⋡㱎䄡⊫Ĺ⾤⁀㄀মપ⌵ৡᗐ卸罉䎅㯳䵐ᗀ叀䢳⹵ት䩎塊囓ᐩ㌷㆏䠂䠥竝⤠ͱ䁦嘈ᗋ૭㿵㣆坺殈๽⩄份浔漊叫䓄৶病⡰㶉{⧌ˏ᷍匋婋£㪱㵸㢮夣笊栭ᷱ疛刻擜᫉㛗椬hㄠ狒械坪ᖴ䛫ᒮDക⤯ᓀཌྷਸ掬≤ᕐɊ姙〉ລ䝨ᘆ䳌̂桵䉷渎┪チ媵⬵ᅪᙎⓍ県⻖屼䊘㲦Ⴥ⫕ᑔ⥭畦嵈㋆ⵣ䕆攼嗪筧䪒埸䃦㗞磊䇼溵˰䍅冧⛅⩯ゕ殌᜚䧨監⽩籟涂㮛䏕㭣ᇴޖ睮弈⺿ⴽ྾厡庛Ĳ笂䪮⍱㍦䕳䚤欝栫䫉姦悓᭟㭖礗栆䁉坤ᤥ㋼㗄デᯒ櫕⒮ᮏゲ盍樉ᢽ㥗珂〷抈ᝄ扏䞌俱⚿⼜౽旲吉㙆᪗㮚Pུ倉倈庪᫝ᠡඡ㾛࿂↿㘔⬧疞楻纠ᨣ∊Ѐ㴇ႎ懪斖࣪ԑ潿娹ǎᠥۀ߇ゟ䙜瘅㳺ߩ樿匔ᮥ䱘䖮䲫ↅ尐朵熐ⷍ羋痐泋橞㏔㡈䧙䮗ম㦎樦ᬹ箞⢓⻔ᮐॊ炀❜桮囨䵶屺⨐婝盵௞㣻纂氂祮ࣽ喑᪽斣ᴕ浕璍剶榖䊮瓭䠴㟌珅㪋ᩭ㭖䷕备岅枦淯惷溟᪅Σ嶫࢐ࠛ㸫↗ܲ栿ዷ㝥塟厺樽旲䠚劶庴嚒烍ʶ⽣嬍亭梧㳘㐛叇洞๥紽䥩佾梄檺媝㓢絮㓷忓❺燲Čゕ圸䇤µ浧痳㼇מ⩡ㆍ畒澍椾懍媇ѻ寤㺪ㆌᛵ礍⬕ᖽ勻凷ࢃ噾旗䀝ⲗ䩘絔䨅崆䕜緙弛䗗第矮洋䔔灾㨍Ἕ种珚沵泛ݒ痚ऋ⛥礽ጒ巃熺߳嶢Ვ㎩宆⧈佚槮弛泭䏟丐ཌྷ羒⾡㱚㮙嬡潞⋰弩斏࿨䀇ܓᎥ籎榚⹒籿䰄庵ᖝỔ㩧倬⮭羷⬒䙕竌Ὦ廒䍿㻊⚋⎖喍㚏侏廩渍嗮ᘭ栙儠˃ඤ涮⽸࿕䶼喧搖敱㯔ᓽ棺ྕ⊷峑␎叢⁹ణ榞Ꮣ᧍ᓣ憖穑㊭汸澖礒㷂㱾栞㹗寀䲰淮ⴕា喓晚̔亴ɰ条ਐ䯃ႁ戠㢓䖼崱松ᐕ槛㖅捾⍐掵籣曾ᣵ揜㕛沺筓ၧ粚朖䨬叚㷉橞娪⿃ᴝ戶樔ゑ瓷拡䴑桿ᲇ擡振⒨峗撮◵澷˅汰Е㪪嶯梚㴑࢕㱵泾䲗䗖崊毎簐᮫Ɀ抎盗㿉ᱴᴦ宓₸ʧ憾ᣑ䁪渐悡嚐⿒̨柖㴫厦Ɋ氾琱悒⍎椾䈫嶣洙⾴┪䑵嵼敊⨪厳峧恚᡼緷憱琫᡹㶁ⅾḩ㢟΋渊笒Ổ䵤ᐁप恶ᷬ滾㲗䢁ᵂᲾ㪯䒕Ϝ据Ỷ㒂䷬Ꮁ暐ᡰ䍦ᇮጬ沟淖ῑ娔Ვ䍗洁渑楇˚䩎熪῀䉜ሡ㐗䯏䍄ᮚ¯嗞崿梎巶ᯉ嶠浱▭痗簦揘਩-Ⴀἒ侳䒀絶ზ⒫↼˶暱㑮㎶⎝槱䏔޿䌪ፀ珑ᑡσ摡ન⟑ᷨᴱ㔫➤̲᷁ᚩ枹捌ሮඬ㉶抚ᎊ㸐㪠拤჎ᆬ碊ᷯ我⦪䡥䶃❑᭐⡯㱍淶媯Ꮭ⏴Ὡ䴪ែ粹ᗩ嘪㚸⴬ᰮ稒檘Ḉᱚƒ墊⸒殁㬗墏⊙ᆉ䞯Ί䉭ញ瞬䱡⋕掞䂫忏损】珴ɤ≡Ὁ殗僕攍泉⋰㉽ᶲᦩѰ扺ɰᴹ㘭懞፞፦尩ን泩ṱሪ呵Ꮄ჉唭⟘ϣ፡岮瑣ɹι卯㊉㉕Ⴖ湬㢊䴙ᜁ枭᾿Йᩉʮ掬䉛浉֨ڟ㶉ᑹ䞕ᛚ掑Ꮾห䙾找᥹㙫ປη憁᧯橭䏎ខ㮮灼疥὎ݭ⾳厣⌉᯳㪍Ⲟ᜚Ⴎ㿟痢᜞绫翘ጹఞᩩ ĕタ瑉塂⇂ᨴ椎㥦ⴣㆳ夏㮂㔣羸䳲⪀㏓∌⤜҆㦬妾捲܆⛂⨄哚✶Ⱂ㖹攒杮⽲ᴰ㔑摎㫲ර操搨㢂ᖵ烣碪ℓ報ᓹࠃ䯝ਰ䋰␶㤪䎹¿᭶㣝㖹ὲᣓ䗔⚻᳼៮㝢摱㣓☹䋳䌵㔚柼㛳帴磲ᖁ㢪斌䳑▜㷲➸歟䚤⌒䂾㝄稦⨬㜂ഗ斦㢒掳紀៍厍࠹㌘旀⼲恺潂◆⨫ಉ䳸笰⸪㦻潤ᝌㄳ഼䒮Ⓖ≬ᖾ棃䔥㭝᪷棾؎⢂䖋峙ᙱ╫恽ძᥪ₽师墣ᙊ▂Ųὕ⒡⌫屿傽⚥㑪᱾哂哏䄃䰹㤓⛎㋳殴热旜⒫煳⫖摬㥋޺㒏䔤⯲倀Ӑ䜉⭋縋㳐Ͼ㽒㑠r㓴彋梏䱌䉤䭄☶ⴈ怆㩎斶⢒繥᳘䧎⪯ఴ㳂䨐⨒匴ߣ祊䭢朵⫗⨅⮼妅⇰䖵牲䅸ᓑ榩⺔睷⣖㆒ฌ晷⽆䥫⩤繴⫐嗡⯌囆磑㧸⼪稴⇘槢࿚墤ⓓᘮল䍶拍瘍⨴歷ᓑ斺瘊窷竔祺⽜氛ő䗹⬟ゆ䁟斿䰪撆兗礻㇣ʄࣦ池⢚栶盚䘛⢯⥅໛䫹䠵᧷⧂痆Ⲡ榥㣑㦁⬇㱖⋒෱⪌粴燕熽⪏ᔷ♕ᖲ䰚䙴ᣌⴣ並幷偫K橔猉⟴嗳䮶䅵㩆ⷒ湦䬄嫑嘈棼䫗浅天⣂埴৚继䥆暷㵛┴毲畅⛜㖳⧭ࠣ⛆䢓⶙㣹慎䶷ⵢ捖囙䶶⣺呖Ý䵛⽷⪶卒Ԣ溢䲛׋旂殴凔壙㗷Ⳋ䉔懙ෲ櫊寕᱆ᖿ⮊拚燃⵩Ⱆ磆绎䕒䴺䔧ශ䷀漆玖泊㨜⿴厗毁巕⬲䴈᫒╭⿿⯴Մ▘漰矷緖纚畆炗䧒禴汖丆槔᥈⭒渵囋⥹槻ທ泜䙛漴罕⻭敢殯㦕߈෵椦悶ố洫欦緔⟚◼எ俔㯐⨊櫦䘚秛ⵔ⨌绖敟╵淪椖䷎润䢼攗ⷕ夢ⶾ拖ᇃ唢⺖䜈埅嶋櫾䜔淝㴽䨊帋৓椧氺濇۟楴欺䴰翲ৱ୉⒀⩪剰ǉ୒ⱡ剖ᆉ⹱ण刡厡ཫ怠嘣ዡᜱ䒔㋋ᕅ⡪䛥₻⇚ᳪա㋄ᕨ֨䙬㊨˱罸ᱳ㌀۹⻫百梧ᐼ㚫珶猇ᓙỈ岞猖䒙ᐠ塅犒呮氇慄㵷⭮琤㏝㗌洗ⶴΊ㕯渎慆忔刎⭎揻㳒巣渞䧖ࢂ涗⨡礕柀䔸梡殦嗓嶶ඡ紬绛娉⿂䨯䏉؈ᤩ夗翁淘Ὠ抵犅叀ᤉ喅❾啎棁慯川㵛䩷㞖緞Оઁ缕ϕ䏟垁嘆㢌結ㅒ昕◅ৎ熆疷媞綼淮屮⚁ፎ⹎簖䯓緉ᣎ樬㊑叉濩儮卽ᡉ堮寃添䬖䝴⪋⶝滉廖檛絳ⰼ䶔䝌浗⺙呕⟕㸤Ṙ緬Ẕ䍷࠹婕ڙ喏᪡奷⢒叛椔䳬῰絣⧲䜮俚ᆱ渁恌䀴㘩渠拶㊃Ϯ眩渖⊆斻⦩睗㺈獥殞懵亓攷ᠥ䍯槉卯Ῑ湮ẛፘᦙ掄䚃獽欙琖य़帓ࠦ勬翆獷澂巬ⷒ㦘ᩦ杭䖟ֻ沙夬湊☝㚚晗寎ᖅᩐ泏抈禛渨套熔ᶜ屒稖嚕䔱佮曮㏑䭛ᨂ䭌媍䮥正㪆亜䥂榕乴֖獢姩穎䖆஺幥擏⢔㐇ࣥ傌晗猣氌狎Ƙፑ彵沏䖂௺奁䴖ᎄ尘Ṽ䉏䢉ଲ墘䗏㇊殃ઍ尯珕楤栮献暇樓ᡅ拭ং᷼ᢤ䄄䀰ƴ婮䘔㶅㖁ἕ䑯㚝䵻ⶅ峏Ι㛁嬅碍㿐น姅惍疕儦庥䑵ᎁ孏⵭瓏䪍宸娙婵纐㵛怅䪕喔㧥念榏媚㵘⡝槤窞ఝᯍ伛᎑宰᳕琯⶚箌寕癌ᶏ஌ᠽ䨗劘䮎塍嘕榞㬬屽岄Κⶹ婈䢌໌凧⢭損糙簋ᥝ䜥婑嶵徝狕▝痾楉侖຋妗姭勍މ箲漛ᆌ羓⥶洝呌⮒䠏廍丵ඍ㦴ᤣ猿庑䞿Უ峏℃◘容簈ᚑݷṅ䤍潔䯱榤攎ʙᵜ㶽䨸濕ᇞ婽丿ᩏ߮⤅剬㿇䮵೙絭䤄柕漦烍྄⠆楍紼⾞❒屳籭夗ⴼ㡖刾瞕⮌⶝缾⇐➜⧵䊎䔘▟姍䀿ඕ㵒㰸玏䄜䗒㿼劽㮞欣Ⰽ窼ᄌᶙ䨬䫮儂䝬棣䖽ㄚ᎛Პ幤㮏㗧ᴅ儼劙枱庂瑾㶎嵾㷁滎椕᠞㼹婌䜒㠘涃嚏夑⬱㫳呿⎅節娻樌㾑᠅弝壾羜❌ಳ毗Ė◀㷫粌涐珪㰮檽䬏榣岫痘甂㖚㸃ᐇ曒㙡᯽䲏儖Żᮆ瘼嬖ᎍ㦏ὖ㬁柼奚婯᜛䞋᰻枽掍៛㥫瀌✖Ή嫝姿宔༨ᡵ翵᜕東彃漾挏㜢㨂摍䚘篞㬳剿羜◫濍槌㇅済糝䐽㈆箊⼍乍佉毧泋澵䅅߿㭣䛭缇歭㺅停垄ᜰ⡃䧮㞖ל嵃兟崔ጨ竃粏⨌ௐ奛罤ᤍⶵ䳛筽⪁㠘築啽崎࿊両瘯征ថ娓滞㜀瞕⢇才Č簆嫧䙟ธ᝷㹋䰾䬄ᴢ簋彸碌㯓⤛䠧➘ఆ⿅捼ș坤㌆悎垞》屃牯亗埊耋櫽欅潺穧屗ఎ䝖䡗䁽ฟ᝙㻧䅆䌖䖫㳗僜ఘ俖磵䦎Ḅ⭚磻喍樝᜾簣淧└眥㬣䇌万ཱིᨇ氽唞瞺㱇䵔欔⽥箽䓜យῲ絯绬䈁徹缯᝼琉枴䬃痜枃杀῎甾䜅ཱⳏ煭氏濍崇涽爙Ё稥怕礌們㣇妏厌䮭ỉ㧛棝㕁⣲篹侁䷋熍亦⡙Ђ县ἐ㭚澿ҝ⏒䉶ᶘ瘜㋅䰎ǚ䴆⍙伎特栯༝ⶒ♮⾜᳓瑷寎崚倈篙缑秞梛⦝狷៼㜧統タ䟆⨛砃嚳㸶窟歷ढ़殔毡澟粤狇姾㼚樉ၤ仕媅機࿝搗᷻䂠絭狥儡䝻ံ࿊Ŧ⬹掏☝枇㍮綟ⲅ睯䊡㭘ᘄ㿃买磙斏᫜ب毪羁嵠ௗ伪瘥䶈翟ዯ秠ᆿἢ䡗糵Ï籭刟伞䀘䫁ႀǝ窨ሠ炼爨旪➝㵹玍䟡೹ଈ懌繁礿≕⺣侒䝪ڞಛ᫄߬媰咂ᤤ䛍፨橰皩晗䣯劖䡐♱墄ᖱᩪ᭄摊ή濂ອả棴扣ඬㆈㄠ䀫污奟偑ᄌ䐴ỨⰠᲱ执ൾᄑ䷦᮱湥ष䙉ᄘ洒ಝ哓恐惼֬เ╞沪昇ᯅƧ硣旛૜秕䏢罇Ѝ皀Ⱆ㌛␱灱⚼ӈሕⰜ縬⃦匧济ࢀ㰞劙䈼⪺泰椗敀䱣箐࿾Ⴡ簴੨☁ᨹ帼傝㺿୽揻ⷽ∑摇焁㱷相✁嶧缅৖级޸Ა斢吮塒༲᱑ஏ嵾伛៣㾰ƌۃ懠懝〫⑂愗索ೄ≺䜧᪇ீᇛࠠọ㑣中㯮უ帄౨㯾撦縎枫縨䖓沨潜娯盥î≩㌽䊶氥➎痃ǟ㣄①哝姳ᡗܯ䌲㐶岱淺㤼ࢍᛟ箍旽Ⴣ㜬㉓惸⌝痏巒㠛㎌激䇋笨ᖣ㮣㿖矻构㶠༤㙡ㅤሼ㯄凮䟓欈坵㛐⁆睄εৰ㕱ᆛ㄰侣⼚䖏梈椣䄗ၘ䣳≫坘⽞䭥п䁣允⭭澈心砒㩙䤐ᶅ௏䮾䜘Ƚ硹縮ݼᏨ䷃ᛷࡖ棡⍡ิ㿞ᷙ䌵Ѥ兰ӂ杸䗼樮俻伲屸㏛䍮䆛仆呴ሳ媊ᒇᲜ翵橏ィ⎖㇬⤁甤忎޹入䗰ጯ⿢奒癄ࣀ戹ৌ㨁০吾硻ᄾ䐨ᐰ概欱ࡀ㣑ɂฌ⣢⫥ӂ౽冣祏⨏जク幞ࣦ搀ࣨ㚑廹儸◝Ƹ䛤✘乃Я䁿ア⊑ቄℑ癹ⰶ㢒廥䗖ᕨ睂䰮㉲夞揫੶䦱ᠧ欻灳爆碟欘矂ḑᅜ侏抽盜㈁E笹Ґৣ確柱ᓂࢭ⑆㞍甃ຢ㡞㧥悰箹熀䨄ᬗヹ傴汗â縁灀ㅞ䳧焽䲁ᇦ䑸ၸ墍硭ṉ㽎≛ং㌪箦堹抍爀ᥦᠷ♜犯㩞䒮⌨乒ㆡ傧̺扰ᆴ稡ᇤ塃᪷᥌ñ㤦㒬㰩ⓘ破䒜ㅈ䙆ṷૃ乫桃㢫揟ᝲ⴩ᷦ䰷屶৳䗎檐爂٭ᵡӂቬ丄㶩ަ粹⊍ㇴ♮ᤘ煃沭㙏ᒷጞज⊩㹧㷥犗৥⚞ᬰ儃漕煚ऀ只亻䱉啈ᔷ῜焵㮧泘䐅侴᧡㖅ᏻ燸㔩瑫債劆ग़⠆ᒘ憂㥮䏨擋␗㓜け㛆᪵䯙療◢ᨴ唃㰬籞筼涼仺ブ羧岾ࢇ䤢䜞Ṥ疃ჷ祃㺐抢䬼⪦揄崻⊀㼂⚈ᜧኃ梭䕕ᢵያ෤㉾⳦眽剭乆䗍ῄ焼ᚮ嵙Һ⌎ഴ⋩ዅệ㱿⧍䠭ኵ׳憑㟼画勶瘔䀑ཇ礹ࢋ⥸柕ᗤ匄㱯Q佨Ȥ䧒⣾ۥ崾䡿⪱╊ᴴ犃ㅫ䥊Ὄϝ)媉紤ાើ凩ⓣ᪴屓ವ姯Ⓟ㶱䣘㔹♄瘹♹䤰䠍ᬔ乓噩Ռ㌢㊼囊⬉嫅䦳ண⧚枖ᛤ嘂㫬歘䎏Ꭷ༊㒑㚄ප௅⧸┭ᖰ罝⃭啎ᔍ⍗શ㮑妄䋭㎢夨柹涴䫒ѫ᭍ೳኟූ䷡箆ີ⿏楒䠝ᶤ玂弭ᭆ├卼䯚✑߇⦰乭ภ䝵┰倳䳩ş䓪紤䪟嵙噤Ƴ暂几栓ᰌ溒栭槪὘璴䢶❱℅焴斲榉磍ᦼ䈜砶偘罻˝୬㹙程椹㊉⧘旇ᮄ䝝癨籄泮ᶃ佶␶઄喭᧯┙Ὤ徳嫪畊峞ታ䯎㯡棤㎽ᱷ妲➄ἤ䞓绫䝋㣡猝㔮⣱碆璸䚒奝㨹ᾀ库ǫᝎ䣟搗俷䯡曪垹暌ㅵ❞ფ䦂㯬癌岣牫䷟弉ކ榰੤ǀ✕ዜ䝒矨ቡ糸኿亲⣩燅⛈⢀䙅ڨ湰卩ቓ㒧ɮᇔ☸┸庲ᒈ桰擊᪸校㭣婁䉻⎘ࢢ䂨ᣤ紸䡮ㅒ搭ኸ桂䖭〉稼・ෆ࿑嚁䂳昼塧⇧偌ᄒ᫣㹕睞ᔋ⌲䣬♹䵆憼婯秋♧Ổ璓M㟮咤卐⾾㰥嚻㸅Ɖ⚙㤰効㳼憔穑䓹狼䱎⧉搨媴㹽夰ᘍẜ恲䴕㭏ೳ剝俞≉ᜇ栀屸樀曭ኤ割୩╋糔卧䣪㲙෸栲㿎⤽枻᫄䇲恉㵙᳥˼ⴖ䘥伴்熟ƨᗋ 䆓௪ӛ⥣猳佦↹Ẵ凂晾׿➅掜絫෬筑ጁ勄䱿䠥伄弎咞䔡摘嘋ܝᢑ݈࣐犋ᑶ〙⊷➷煤᤺搠殌嵒ݩ哝䳋ⲃ೶䎙еᲽ幻▶杴図ဃヱ᳊泇ୋ䪩㖹嬇乱熘攩ᘣႸ归ఔ⹜⵷现⻞卅灰䰳䦜奻ᑧᮤ咒Iᓋ㓗玖䭂㤙厶⁳祥⨋旱ᐂ䰂䡏峏㲷૖牊㘅䞷㘁禎Օ斺涜琫ы糘䋩䯝仰㷙ਵֲ岂旈唸嫒劝♋䭜挐玟䫑⤹⑶㚻᥹▰杇Გ煋嵓⏥჻猹⬑㿡洅㞺⥼㤡ᒔ嶌揳ߩ㳖⬐ⷾ䰉䒑ࣧٶ῝㧋晼勧ӪÍ獕崀⭲⫤℅ಷ౵䦚數䮟ᑊ斪࣎壌⫛̌ⲵㄅᦊ⩱䕻數嗛ጣ᧳䫊ፗ拢⪽⥡㇥㐵䥿啾庴啓ᨒ僪ㅈჅ䤃吅຅㈙ᾇι敵塽敢₇ᬃ拨ᣇ㒾⯅䶕㾵ᡶշ֐嗾嚪孠牊ዎ狑抹⪳伩㓵唅威㕣▤暏ၯ㮋惌櫛഍⮫侙⑕ੴ堳䆀敔哓涪䐃㣊㝚㍉䫨⦹⻥ぶ枾纔ᦕ和刊掊廍቏һૻ〕⏕䂵፽浩ᘒ坪ᙒ亊๯担勛䬃ⳡ圕溸̾䕸╄囘ᒊ珒⛌曟媦⪿⼆㶕ᙴ䆸ⶌ斴ᝧ⥔禋ᾓ睄̚嶙⣲⢙㌴䞱ㅸ祇ѯᙨ䨂៍ፊ竍⫛⸉⫩垻䍶庄৷ᙙ፴竊描㓂㫤橨殾㪕➄⾳檏㖔埘奟⒋ͫ曔䊢毨⦣ⵅ橤ⅲ畴ᖫ⒁察ẃ墉ቋᒿ⭻⼵㌕灶઼ඏ疒啱ᖺ䴲䫌㓅⫫勵⥥㺭޴筽綟界㗉夲畊埮⻟೾᭛㇕⥅ᇄ抷癧ᔯ䭧敔戻ᗉ締㴝毰栵㌭佶擴嚎攴䛔弚檺ᅎ⛓㞛檤䱵Ⱝ㱷᩻㥽൤嚞師⦺柪䗐㣧㍌桽㫭੖⵱᧕嗭撎塆圊䮩৘䓝歗灝㷵岵ヿ䥮ඥᕯᨶ尋楍ᇋⳮ卒棏䳉ⵔ煵⍢ⵍ䔇ᢆ䩻涌瓘ࣴ毴桕㌹秷⮷䮌┪㯤哪䎺▍㋚܍歼歅匡⹴哳玕⶞㟶倶爊䆉泙嚴㍺洳≍㧶勲䶏㗕ᗩ捿ℋ䛩峖䜁寿⼽┙⌇᪴穾嗷㒪ᨸ乻㎌⡋䛚䨾槳㻭拖⃶湺清㙚囶墻⢉ᣟ㛣權氫⇍㥖烶㶏啓枥嚪妻ի᳂䛸૎⠻㕵ᇷᓲᮙ䶻⢤忲繚ᚉ䷒糀㪌檃忍㗶㈿䶊浢㟍屺糪耆僘儁൪ຈ㱦ض⨾楕↪➔䇢罨届䣍⍆䢁᠁㸎ℶ౪ᆜ搲ᕌ䙰惣侱ౖネ䦂Ⓒ⻦ဠᲆ冓䘺ᕘ漃㋢㩊㲿桟൥䧠⤭斷堃ⵤ䷹ᝃ嬪朵孉૟糥ᬝⱃ➍倶⋻筿人㒡冒揺朑㻉ᛷ嬁澛㌵⪗㻺⹢㗬㔽昔瀺ૈ໌຦ు澇⨭五懴䊟嵈㝛匹Ⓕ纎䧇䶃嫝椫ⴍ擔燰཯瘄唖匶秋₊ᭂỤ婾洽⊽媗揽概㷷哾倦笺⻮糐伐穔థ⻵ᒶ爽枞K⒊ណ囂䒋᧲લ筽淋㷽番㷼涗工ᕉ堎漋㤈旈Ἆ宷䴯㠅磗恳⍰浽痝僦䟺掉Ӈ盱寫䶄䪵峖᧿䮘絓磡᪨朊⃋ൢ囩㏋⸮⛍Iཱ瞜ᗇ噂后癚焌巏໎戩澻〡㜖爌筭縄痿岆䥋榌痄纮剋䭭⫭倔偑ං渁❍央緊㐎㏮㻵՚ओ㙞▶౴⾈ͨ璏僺搦䷎䂁⛝箝漶䁕ᱧ╸ཫ編༕勚䭛㊎ໄ䳡ٕ⿟⹝剷ᣳ潵浣矆壚琢ሸ䅋䳑Ꮣ栳⎽㋖䅴ğ㥀ಟᖇЦ尊䂞⚶氘ᮠ挍␗灖ჸ㖄ရ慡溻凈ዌᚸ稴ᴭ㟝琴ី捽ᴿ✺媾椚⸺Ꮚ欟䬔ᰟ㓍,潁实任㘿媁澻Ύ㯋䇫ژỐ瞝㶶捿ã䏹㖕唐绒⸸ᗐ圲㰔歇ℝ氭੟瑯㇌㙗堚爚樹ႌӲ䟟榼≩紮珸㄀ϐ矸㊱建椼炐眎ٯ⻨竝喇仹⭡⏸ᐰ㤈娛樍㟎曇寏桓㜝漬灕綝⍡൘ㅖ䁚ഋ㒋∆㪔ᶇ㠝⣄桚呢⎏㯡壞笂ⰺ囍䇓٨೿␪渖硓ㄎ⍾బ㧺梧ᔍ巉代㉶ᾏろ疭す复⍴斝寊羚嫈㒞亮᫳條㐽䰕૱ͮ㵰瘇咁罦㌼಍㋐ݒა渃⬬ㇳč䐛᠄㽾戧⡎㢘熥孷⺰挣は⩑Ԝ捰伤唔䵚䠽沀㋠㪮Ὗ⿍厭兖林⎸伔㼱洛牨ゝ暤᮸ṿ⵩煕埶疘͈甽嚮灻➊䲖廪➞ᵰ考朖䙲䓺ϗ婧姾硇⊍䟗懅ܞᥰ烵幮๟䅠厲പ㔱穇⊼岌಼➠᪘畃献啖ᤅ㵛癬㌼盆㼾廇䦵ح῅㭕捯斄擵⎒ഹ天柺᲻矃ʡ窙᥯㩅キ楚䄐ጳ盺岲棳㐼䟣¾犸᫸⻝Ὥٗ甋搖毜ㅑ曆↾䟌ᨂ᪍ἄ痥䁯嶰擺ᵒ෸㱤旇㏋悐凖⛾予绳䑬獔甖䎐ᜪ㺑偋吉♋榳ߋῤ掣ᕭ歗仚升㓸ዶ梇㢽檚䧄筛ᬿ㍝ၮ䧻ჺٕຮ㤞杇ゼҟㆤ♧淅⯓爬答宔⌷๎㡌擇縃珒剺୴䟁㧄冗᡹楖希ᑈ济搩㌍᣹祥㯃癷㚄喗䑸失䛐⳸䢥岫㬎壿⺽჆স⁄✸习墆䔶盘斎竢㜊⒊妵䮫櫣ᓝϗ䯰洉᎜ග㵑矇憿㚆䦳柺᭜紣㖬ፕ㴋᎛ེ㟉淇掺暋犷曟瀂栝⺬扐ー⏨㭎㲦崷氾ಃ㦬䞩᫨疫侭睒泡獼ⱗ岹廓撏҃凌獊᳜笆毮䓜᳼揂ⶹ啅䚊厺Ⲇ᨜栄娦⣓杔徽㤜絔ⴊ㻅珦ܮ榞妲⚺淼曝䍎㣖洘䬽䰢㭅橇㶿䚆斵ⴌ怘懫傶ᩝ榽华Ⲉ㹘強䥸纍槥ᚚṲ扚挭哔睦䯕䶥㗙秲᪺䖋⦸噷Ṓ椓೮磛䳻獲೅㡅婶⮑ওᖽ䜿᧜瘝䚅壾僼淽⻘㼙攧Ᾰ⺘始䞟ᴅ⋓ᧆ孒徂匬⿏嗅棧᤿ಏ▼䘬壸掋ࠗ慖ᬘ䏳䷤坕箦綸劂榿ڧ᤺繋ṍ畟䬔歷ⴢ㜁硛╺纉㗯☫湨疓㹷坘┟君⸦㈑凷兹ᶈ旘噚室皳俍獝笊揆亀㋩䏶嬻◙疤㘿ᥒ硃䁖䉓ዥ䮒⺔㸅厺˩㧅㖧擫⯘拕ޯ㳷䓨ᮺⶣ㧙䇭ჼ㚙嘆极嶪投攬ዕഗ෮仮㟵穗䲼⚛庤囒废䀃㳏䔴ͻ䯨䶧噭䤪敻ં嘊崡巂曋჌シ嫮䬧⹥㺈䭷㳻㖞ฉ婎婦緫浗૕ൽ殙ඃ㪅攋傿碙拼坍妈搝繬淘ᔈ孅Ⲫ㻍䟇哻傊⦺ᆎᮙἃ祭ష圐秬ⱥ㶿㝗㙌掎พ㟘幜煋⋎捕㌑᨝䲹ᡙ䦻㣿ຂ☟媿ᱶ撻᧍䩛ᮼ猪⸝㰅䔪啼㯓㖤㮋⴦掺炎ෙ朁毡佇㥍他槸᎔◁㙡椒画珯ⳗ伞㧸泽喵均⽾㦁⸂㚷ⵜ滻㹕⡑䔐㮞ⳳ㧖䣓ᇸ㎚᷈㊋ᦘ绋ຏ㝕⽳㏝漩㪕䕫槼疓ᷪ睌媉㐳ⅎ泔᫪䍒濾㚕秶廻犑槿㙥幇ⴃ嬎ᛟ⼐䷊ⵗド䮖⼎⪍䶳眗犭⧋ᎌ秞㔊㮇ⱦ㡍䢛翽姌㶡៥妞絋㠏◔⼃䎒溛ㅙ琇䯽᎕㶿圣寎檻⸎䏝溎箂暙壭壝䳻⇕世矹御緣䐿烿彿㭡ⱻ㩽嗖嵾⎎擾埮䢖簃ǮỘ⻭姗湃㠑篷␸㾕⸞᪣弜濹䜎塜ଏ叧氻㸵溷䛸ऀ⇋睰㧞炛絮゜圍对浟㆙攗畮㮉䛱嚼孁畧ᾍ沗眀ݕ汳㵒曗ٷ禍皟暤ㄱ䠫夰⨵ᆸ嵌ᓧ❕ⓚ偸㑆׭㯄Ⳣ溊ь箴䌎䙈⸔᥂橮猌‫㚽㫌㑱⃽攵෺冑୫ۘ晥䵯ṑ;捝૶増⽧嶌ಚ૱䜭ⱀ珙刯៽㾚緋㈥嶚碛篔嗝⇺ᬽ璃㑃取扛঎榲癧᨞懳乖彙⍫匡濮㕞翶㩟č吆砈嫒䘧渽悓፹筡䱿て䳯ᙚഝ掻ບ梱皋⤿淚䬓䝁ߨ管焮䐼䷆皥睞们招䞼≘⮋叔Რ罣冋ౚ䉡㻝睸㡞纉格॒㧷⟇湕㯳妮潟洍υထ崹檎᧭粖ᛴ朲汸羽䟯嬼⤅疬砅怙穫䨿咑ᨁᬋ濚㷃䰓㩜㲟⏃睚㾮擧䔍窕㨉᠆氯㞭堗囹礟哯ᜃ 猷䅸௙稅ᝂ幈㠓䡦ß匈ம䛵寁涵ᡔ䊐À⮣᱂瓉剏䯗╍ఓ皳堵悇ᮼ䑕◽箘嶐ၫ摧剝㴞痙࿇峻䐛瓯ᒖ笂篊庈㤓喗≪Āᐟ稽⻶硧ξ櫘㇯ᝦ渒熫毎糾挚揨枌㶫㈕ܽ瓻仢㝳滘甒愛⑙ᄋ揟知㻡朋ᨽ㚓狤᝚徏㢱䭮序ㄘ෮༊奥瞧䊇碑媙䝶幆疃䋮ᡘ㴋Ћ垾㷚旷䞍嶛䷿䏿氶瓓礯旻⬀㯏囫㫯㠋灿㖝嶛ᝬ湖碮圮⛛擌殫乍㰱灷櫏֖⇪㠝岶犑翖⽞䬛᮷༆㶾琛╾㲛痽᠞忮犭挎䳘⶛㏰໙檥抉絼溘㘖毧ᴎ罶弎價瞒殢༦㧕矗ᆾ厒澘朹岘㬚缆擟㬋彏仿榽⟕᩼喚縁⬬廦㧋䬏儎抜ᮣ⽷椣磷䶴͞㨄ྷḾ痻僎䧜⬊樛⽾ೝ炷杼澚ᷦဃ忬窛䉷䫚ᎏ毂῵㣱禷ⴼ皐戉㎎㝐美綎气䜖᷉᫨࣏↯⺏禜揬࿶崼厫棏扟㼒⎭俏㯡悋⮤玟㸖࿹⸩羧墿ҙ絀ᮭ⽔㫵粯㺮⤔Еཧự瑩熯㇜佀篮演缍眇擽箘壥研䴮瑚䤏㉘ਆ枥⾤羾稗婾峘ש佯ᶹ盝砏ᗝ⼉㣽」˻⻗㘼唙ȁ柰埄㋻姮႞樞ᰞὸ稍磛䣜䩜␄坙泦傷疿白娖ⷥ亐粺痃拽厔㔄埄㴞畻嬎筘猝収〕妭毛匼㮓ᗦ砍ⳅ熽朾❩䘇៘弘缋漗廟ጒ⇠漳ⰼ㥙晿冘编ៅ满㲻惏偶疖਀௒睤瓢䲭⻆ᔒؚ䏰Ⅹ桽䊽㛸垟糣Ӭ䎳墪祘毟矾૸⽹ܫ㊼璬恅❤⿈孳秛畚䒦䒒䨙梩瘏ᆔ抖ˠ㓠紲ݰ未羙烆扂㼵殧ᐿẦ犐㇞❰糸䯡ⱟ╙壼叢ᚮ╗㔿☫㑺墕嵾䇉䩷樼Ⓡ㹎涋懭άᨈ旳廰愳ѥ䃒䵤᳍⯅ᘨ堩 Ä㪠jҡ■䠬g⅊⍠Ἴ⋠〯㭌㒬叒䚈Ḥ⏦纴塈礻ӓ紑Ɀᬚᇰ箨㸺㲧䝿๘侖簗佐笜❵架ᾕ㓣俣目眛嗿⚚弗᠅瀎礓禆⽝݂᠎秠᮫祏欁匟忖〆࠵笇奿⪳䴮埶彚翾俏懟䜟ᨴ澩ǭ篪૿䙰渑䀽後偛竗䎏殙ḕ堓ᚆ帥糃Ⱄⴚ濥妢㱞瘋繗⊛ࠉ㶨罦紾琗ˮ᳸৸楥㲠 ℳ呢纫沿粋惃⠎䲁梅籱๿ᘲ䂧倄届縷盏䬟嬝氌徢恋竏曟䮝棠濳䀙ု繲硿炜渝瀈晏楣晧์笜᫸矔睳廒沫㫌牪执䷯᤾Ɑẛೆఈ尴⿊㽋焉紋ʇ焜⶿广ሞ㙹稚嘗‏㔲翉㼣㹗紳₻獗洈˿㗐䠝䐢渕稬濤ᡃ徖扭㷿碍珕星塻⦎ᯝ揹㎔㘈㯰㾜滇㸚⦠੤敟廧㣾⠢爘怨䪏緬䬠^‾├ࠤ吔瑭忪⿄呝纬႓禀੷抟䃟㫞夢Х瘒ဴ㟤䂅㽒ŰH׷炜ൠ㇟ⴡ᠝稓洢弢㐡hp䃪䃼ӐƍોΟࠊᔣ䠤砓‷㚣罔傡Πムּམᜬ㪡簕僳〭栻䁀恩㽃ȅ絬׿着᭿䪠䴡箝琥笁⣁៴ᠻ䂯žЛ姑熋悧崗⢡Ṕ㡘䵖ጏ䇰㗌权弜Φ㭲璲挛䍏ᴎ䤝歛␗ᜌǲₘ匵ᚩ簽愘ྛ⫀⍟ౡ琣簙㐭пࡑ慉羝ƦϏ碸ଝ੠㫟١ࠝ團氮䀂濡恨GƸèĴ๴਀㻥⯨ᆣ砉䘭‱ᡈၴ惬œ΁⏝储ᾔᩀ䏡墣吂昬ုᡍ⾲⃋绦Ώ箸೐ᖰ㛠乡ⓡ㬤ଠᐸ㡝悑悲䄱峪җ烈ᔷ䫀䓎᪢勛簕簁䆮⮥ឆ䆗ᴤ՛➈ၵ姯ᙾἝ嗺䆐圉⛡瞷غ溏㦄ۏ疴楹娖㧡࿥ᜦ砒栋㡄ၿ傃纓̔ޜ࿠Ჰ⦀翡㖢ᘦ㈬氽䡎䂈ც⊮̴䀼ଂҐ─奒䙢挛簫⠺硒ゆ䃛䄼䏎ޤನᄔీ䔎ྣ倡㸩券塏灺₠⇢䐋禌ௐᏐ≰敮ࡢ㊥Å䨰㻮ߙ⃯纵ʰ礟猗榻䯏䀞帣濹笖ࠋᵴᾴ歕๎㳄稅睄Ἷ傀尡瘜䨦㠐⊬摗⡶劀䇙縕߲䜄ᒈ⾰䧁ᖢ昦ԬȲᑘࡸ傦Ǒ∖Әපጨ㓪ˁ␢ጘȬ樹梹ᡶµ↖梾դ঄መ乀亡⹣द礭簺䡛ᢚ⃁℻ɍڪ࿐ᎈ㰰氐䡣䔦中丂㷾ࢋ僤∎䎜㥚睓杰⣐唁寅缚匆ကࣨ柕䞁Ū沱Ґ෻殗䲰紞ይ栨ὂ䠠偘れヿź䠳۶੬ᛨ═䞁侣岥␦ᨻ汇䨮ㄛ纴Гތ෨ᯐⓐ䔁桢殧᭤‷灚墒僘慸刋߼ຢ᳈᧐仁ߣ༒匪簾籓ᢇ烵䅟䋌՟狔ဤ㒐䗀燣皦✪ࢂ罥傋×ℾ籝ӂഋ樁䟰忞∝纤䠑渴ౘ㟘Ì眂τ篙犰ᔸ㗇᳈䫢ၤ倭㘳㡍⢛ქ㼑ᢐֿ睢ᏸ㢠征㍣ΧⰮ฽㑐䓄儇Ǡ⌽Ӧຂ⾦ἐ掁怹つ㔭椹梱ѫ愘ል䉄䑄લመ㙨堁绢禥ܨᘲ᱅⒍僂ᇎȽ޶࿳携䜰枞ᓹ帚ῒ稷≝ޠßⅠ̼奮甪៘㌏ȁ湜䮤搓帏䯲ᢐ癊K╗ᇏ眐᎘㒀勁熣٦Ἥ़籜撇ドᇽ䌨ځ༜Ố㠐綱翣报Ცļ≄Ҝ儔儷͒䕼໪ᾦὨ炱ⵣ伧媫樲籀桻烂光ό䖁୊Ꭴ㋰䡁⋣礤岫ᘺɜ垫往Ǿ⊨傑ূḏ宠䇾ق䦛ㄭ嬍痵䒗嬱師䈠㣥จሻ噃ᢎ棢楥㒭ᆣ剞ѻ⣮⇏䎐׮䋒᳐⛨粱狃੤Ხ⤷䩵⒔僷ᅄ␀޽಍ঔ㜐歱⟢ට悮ᤵ橔䫊ࣞ儯∥ށਤᥴ㲈玱䊢湧⚫䀌瑖㡥ङ慴⌷Ң瘃暨➠嫱⚢友傕☈ⷿࡧ歂⇎㳘䝠࠸ᢴ♠䓈柜̉桲䔇䟽矘嵾ф緀娬䃢擲൬⋚ᘜ崫ѱ椧⟽⻚ଢ仆ᨙ䒴猸⛯弫⇚掕啚书琅兲溿Ὂᘢ綉߳㎥槄㰨币⛃惥ƭ攽偟ᒍ棓绥粄䙝਺ၘ☈渱㇃〙╰ᨉ婗஻±直⊇竴ພ櫘㒨恑∼Ⅵ洓䴍婗緛ख幈䉆篥ਂ᥵䚏㟀ł㫦₪攵㩘౬悾冉䎐ڻ๊ᡔ㓈旑ᇂ䩧炭ⴼ矹䂚ᤏ⹻㶤䬟瞫潤⌰祎᲌㻥柕㐺♝ឡႱ䫿緑䜗砑楞员䵑⟘䥤ᡗ猺䩕㜴㤍ᇚ挳ࠋ࡟枴ㄆ⒱疜᠘カ✻㉜梋椘㇖挣⫽⑓棁僘屺挃箚䮭䬎⹆㶳ऍ慯嵽磮炿慇䭏₎䑥ㅤ伭܋偽㮸अǱ护䐯ൃඔ㈸渡爂曤憮ഷُѵ⤕熋㱤㮜燪渫ᦘ窎佣⢙⏳ᮋ瑛汦椖ạ䋲砱焈ᥟ侈戁ả䞥稭㜴৶⒧㢺ᄒϛ䑒ࢊᓨ㿘爱簃燤㔬✸㑚ಉ僼懳揍䘶௨័⩰榁撃略纫ⶠك⁰碰ㅾ挻↣௞ᛤ刘娞ᾣ⧧䶯✷㉆㱧碤ㆃ䊱䔝౏⻿予䉁㛝↦ᦕ愂屎㲕礀儰ች׿㠖ዓ䑠簩䇼䞥㾕䠂䅄瑿ࣨ煘ጵӧຊ᜼⃸䊑⎃㵦ርႷቜ䉢䣪ম≞䓰䭲᭴⍨姱涂緥䱫欰⅒扡䣰ㇺ䉬䟐倀Ꮲↀ䔑Ĳ另ᱭവ⅌ࢁऑক⊽߻ಡᓾ䧸壮ㄢ䭧粫∊櫬ʋ歍戎泆棷ড᝼⳵ᙑ摣⻧䧑㜱ౌᲛ㣚ㇴ䏵䛢玴旌㥤䗱㰲ⵥ籭サㅄ㱥䤝ȝ␙ְ䶦᠘⑤甩᫃彦ቮ㒿ə䊋ᄟ৞ቘ┤䶹ᨲ㢤突㺲妥Ẩ㢵㙆ና䓼爳∲⒘䵈᭔わ‑ᯔE䜔撼Ō榪㭤庤捽婮焠ឨ㛘祑⺣䟦獲匿桕ʒ繁䆠军䛔䨑ᗢⶌБ▲嶥汫Ⲹ᥂咐擠ᇔᏴ䟙౰ᣢ⮟᭩ଳᵄɩҾԳ䊞Ԏঠ厘Ⓦ䥊ᔲ⎄嚑倃孆ᆪ䊲䙎沇䢨幒ዛ穩瞱ᜌ⧧㩁ขᮥ橔地౏ߔӧỐጯ䖔ไᐻ姘憆檲淧ʗ₿㐲硶Ҫ慆ዋۿ୥‒イ碱溲է嘖䤿慕籦㤗煖扁◘䬹្㬤汉磣烇ᅨ⊠繝剼擮冟዇⦤䭷潊₈摩柃᧥庮朲煌≱ᓯㄨ೴␷୩ᾫ䝤戩⸣度ʭ撱仳殮碰纍Ⱦ⒦ਫ਼ᥬ㱐樁◭ὄ殦粿穇⩫ԉ䅤Ꮜ╇೒ᄲㅴ傩✳潤७ವᩁ䉷䒿䨂刭♪䦹ᲊℴ⩉˲⛄ㅫ䪼Ղ決㓭䤹劷焌䢕ᒲ㒴䩩㯵⻄ᶖ䔳䙙㢛壅ਐ⌴ᰄ䫉⳪⣄歉ኲ䨫㑩渁畖㾪涒嘫簥❼☵ᦝᩔ匩壳卆ᅮ䪽䉴㱹哌⦳拍❊䶩ᎈ⭔紩心㧄捭粱ᕜਫ਼哠䥦勯⓼䵕ᾔ╔䃩㠂䍄啨ᄷ㑝⪔ᓆƈ揄◮නሺⲻⴱ河⁄ফ瀴♑㱠㓝焱⍚եࡽ槠㊔甦噼෸⎪弹ᥙ㪊僵楗⊌☵્ᡂ⊤涉孳ᧆⅯ㢾絋犈員ᅕ䋫☊䪵ᱺ⬴⦉千漤⭬溵䍇ક哹熑፿➆䪍ნⲴ砉ੲᓥ置ⴵ畇ተವी㋘柈䦅ṟ屯⅁๳⇇瑭犾祎㋝Ͳ䢽․㎃琷⫃ฏᕢ㢼ዧ㼕ᐅ晌Ɑ䒞ㆪ瘄ބ症港庿⑞犜䵃೮憊柯ג恹ㅵᱱ硼䏉惌⇇፮璱̙椯ⶀ嵄䙭磒ᤨ吃◎亼⇚╘䗉哲㢅煨笱捚罈೹橇፝禼䰟渊⡬砩ᅒ’䓯ƶ♘ᩳ撹ᦑ⌄昸俍棚⸴樉牒て⣭᪺ୟ劝䓰⧢Ꮏ┇ຼᜨ㠘悾磒᥄⩯纲Ņε攀ᥗᎩ䝷ઋᡭ䉬厾笃氤㭪㜺⑙ʞⳓ慅吿ᆗଓᒂ⤬滉Ɒ卆僬־䍉᩸磍榶叶❑伥ᾬ㝘栉䎳䶅孪爍͗≢䔎槔号ّਖῷ䑯₉抳ཅ⃮皃͋斵┐椠浮䔗ณḂ㽔䁹畢䆄ी溼繁⩣瓅⥯北⟵伞ፘ㿌寞䩂෧䩩㶺䑑⊅洒㌋⋲擐ૺṆ㡐瞮⟒㵹仭㶳敝癨㮙Ẓˏܱ䫵ᓖ┬䢱㑓⛅硫ֺ݆媄ⲱ䤤㋿⚡ੋ᷊Ⓦ忹ㅂ咄Ⴏ䲳杌摬唃㈁ቿ䑓䢫ᎊ㼴綉䉳҇९伳ୁ汮炶姵˺树䠪ᡆⳘ絉癬嵉Жㄻ幚㮤೘অጽ㪖䵞ᅖ⢼孎䑓洆⧬玸孙⠠ᓤ楄ᐏ❵䲝ᘪ⻌䮩ϲቆ㱩㒲㵗癭岫楖犈擻䠷Ớ⟄矡䙒㯇䇪油᝞檔峧⧓೮礽䮧ቖ㲔伾⻲㓅盫劽㭕⊞㣱繸狸䖈䱗ᩖ⒰曮厓柧ᛓ咰剦䡹᳈槿㌓⠙丗Ṷ㺬䚁ᆒ伅䇩㮱ݍ湫ᴖᤳኍ杍仇᫖㬔甹㺒Ѕ㗫ⶸ㑓㚘ⴈ䥬獸晭ౝ᥂⠘懹㦽ଇ皮᮷寯಄᳴㧷፳ᮋ倕ᔢ㍌傉Გ揇ữ掹⥐争㲯娓㍍杊؏ោ⇜緙斲戇㛭溹཈ˇ棚ा狞摳䫟ᕮ✜冉戒ȇ廲޼ୄṳ㲰㥍猹枫䴱ἲ㇔崙梓Ⅵ侔挿݁ɪ㴁溋掲柋䳯Ắ㭜䬱崒㭦ά効U牡䓉奜瑏շ䭘፾㯼嶙㣳羆䟫㸰罆嚚㓜ᦲ珽枬䴗Ღ㫼甥溒者߭ᖲὖ窝̇㧕㏻搲亯᫮㙜商杳໦Ꮾ㬴坑ປⲫ䧷᳚朩䨋ᬶゔ廙Ⳓࠄ௭ᶱᵀ乼罓秛ᵃ➰ⴟᶞ⻐渙䆒ᢆ⭬㮲ՐↃʩ㥏獼▝ଏᛡ⟜砙匫䀆硏羶硌ᙟˋ׵勥擑䦝፞㸜汁γ爆៮ᶽ寺矑紙׳Ჯ㣅䯩ᮇ䫘䙹ᢓ篦⓮ඳჁຑ粰熳㋫撳亮䊴⺌慹ਪ䯄㡉⺿潞䙽甆秶୻攨⺟᫿ᘜ琥未ᥦ䩉ⶳ⃛䅵瓾֠ଡ撧䳈娡㫂砥ª书䑊㡿奏ᱷ璬ㅟ劒昑䫩ᇶ㌄偱哒⨷旭殰彙㎥潨ᦧ狃筀ⱚ᜖㽢秙䌫籧੎ᖳ睓䆐礀秒券朘⻣ᥞ∢獙㕲⌶㕮Ẳ⣘煹⋖䔾ઘᛱ伐共㲜棙殫̵浪䁳ཚᙫ䄬㥲ਰᕇ䪨叁⤼䗹甒垅凬Ⱳ浃涰瓡妌勄會仫椩㭂姙䡼礴਴搂區׃ᣨ仢瑠尃焛淂᫬䝑撼窆ᨒ妱冣僅㲳᥂ᓬ撫࠸⚳䫬䜈᚜勥注ᆂ兹ྷᾇᦈ絼擌ᒉ毂䏬䍩ᘼ䵅ᩌ㔲棏幻⌚ᦵ㍶☘⸘寖㶜䳱ㆪ⬷溓ɱ䣈湸泼㇨犁ᒏ伋ᗞ㜄巹㸒྇㋫≼祊Ҹ㓽䔨㐖᜸乐嬁❈䵙祫張䁏硲哋类㾙禁஁斊⽩᣼⣜檙ᾜڶࠓ䉼㓗嚒⌐儺஖䖈⢤嗑⤤凱╌㏇䯬眾ᓉ➻ݫ祆஽឴⯟ᔜⷲ罥ཫ⼅偈㖺ࣖ皙ᒿᆒ፷䗏䬔嘹㎜䤙牃ᤅ䵎ຸ筃㆗₤斚ጒ斂⬡澉↌獥枫ⴵ㡏冼ݞ些包◥䫵暶⽴尉㍲擥㑫᳄侭⾿哕⥯冐攭䫜䒳२忎㶴紅峒柧ຮၸ卞框Ӣ䖹䬮ᒓ䠼孉⢒庅帲ȴ橍塰䙅䅦咱⦮䪅ᔟ䧇ᜑ⏂䟥梣ฅ潈౹瓄Ⅰዑՠ䬱珅䦕ᵁ⁒猙嵫䆴嚭噺峞妘浅䖀㏴᠏䶬墡㷴䞅塒᯻惩癹筁煷峇䕴੾᝾⽐廖㑜日♒倅歯塴糈䚕㳷斷䯿᠗䴜勸㾼崹ᯫ䌅穊⩻䕆熔糽䦔Ⱆ杄䤤僎≂冑′䦆❍䉰䋚亳ᓆ䙨䯑旁⼤垮⌲䒡∫㤷伫䠾䳉㻗㴞敤⬧ᚼ⨠庑␢椅䋫掷юべ潖㹴勼এ䫼ᒞⳝ᫥㢜坥侨ᯇೊ喺㋇䕿拠ᖌ㋌嚬⡛ᰌ⿲崅㛪嚷⣱噲Ⳋ╱匕敨⮗擁⽔姁㴪皥䱋㨵❨殀⭌祣૝ᕷ䨬垔⩒偹㮪仹৪㑶ⳎѲ糑煱括啬⭾ᑙ⩢᧱㶪椵㈒羵୏᥿ヘ㆏䪰䗳䪲ឡ〔圊㥜䇱䦽傴坌羷浑ᆌ䫤╻䪃ᘀ⸃ᕪ├庥ϫ橷⛫ዤᕔ祱璢ᘅ⫀䟷丟ᅱ㇊妵㪪䱰ᩌɳ勚⦃૛ᗬ⯊圤䠠坵ⴂ僙㍳孶㳈ŵ཈֝拸Ṣ⬗䟠⨪圹㎂彵佳⬆ï⁶峑ո઼秭䮱ᒮ丧⤥❲傅᎒䦷❨弱㝜祵崃啙䬅ᒑ⧚入㱜宙巋哳盎Ÿ㫆斂᫡燇Ⱍ柜Ⱟᦕリ痵獳湷狊兴情喃櫖嗯⮻✩⩾ᩅ⇙㓵ᢪⓘ夑窷㻿媎ཙᘃ⭰噭⺳ᘸ㙬瞅㿼㢷ኪ極໷ඉ䔜㔽᎓៵⪦ᚭ㈜䒙橋甴᱋㾺惃繹⪫攵⩮啵⩆嘙Ⓔ查ᒋ㴴䳊卲囆䵺嫶啅⩜䚑䰦剅∪併␓Ⴗ姏吵㏫䶗坟⤥᎞㯽䦌冉㡊弅ጒ獷俪ᑱ䫝㕩拣ㄪ欎䘅⫘垕ナ嫕婊洇懊羻㋉൷ʶᕕ⯟ᐣ䦒叱♚攵ஊ瘵ⷋ即㛌៟䫮嗀䯾呅⾬嘕㴌媙䇋嫷燑獳积盟᫘喪⯕ᘷ䬅Ṗ㨺橵䏪懸ᦩ搀⧣⚌❮䠬䪔暓ઈ⦆ㄠ▙䖕ឦ᥊଼操׋ዢ亓檌斒⢸⍌⋇᳑❓଩Ռ冂悳晦壩╺歶唋⼮履㭊井玪ષㅯ⍻⣕⵼挃溭㉕ᗝ⨃ᕑⶺ䫙Sᶇ晈⑳㭔㖁⓸喞氂啉⾌卽㥊尹奜皵烍ᕺ㻁ඎ嫔疷歴傥䯮垝−侉㨅ᆵ㫌坲ǁ㥳ㅯ痓଴ᔟ⸕ቕ❼爵棪˷珪坼勉ᕬ檴喻淑ᒉ⺮䭖⤚絁ᠻ氶旌㚧㝊ᵹ缱斴殃吵⺊帝⨚妅耋䝄姈柁细ㅢ䋘䖟⯄呇啁匵⍲眅呪Ƿ׊登㓗ե約痹䨩坃⼁凖㜊䂭䲊㉕❋᝺ᇚᛘ䜅䚩㉫䞥ⱔ峁≒䜅㻓摕富୻峍⎞猄斝櫧ゾ⦁帆☴䎕ᔊ᱖୩㩲䛎乿ܜ甸樿喃⽶壱┚笭砻㩗友ᵰ奜媈⛣෴欫嘍⪷Ꭽ⠻ᒩ᠋獥າ噾዆掄䫛ഫ਼㝥⭰哃⊊攭်ⅶ瑑ୱ凚㟏㋌敮䬲㙀案䬅㵆䆕䟫䕶㗏慿ড়綞䫖যΩ命⹖心㲪啥王ᅖⷊ擽㛟卣᫛㕬橘穸溿杁㼦璭事焷ࢌ㊰凊卬猅ฉ௡嚗ⱼ墹➂炕抓౗橫ၰ㣌ᶌ㢭啁ᭆ㗙ⱴ忣⍆潭㮫瓴糯峾ㅑ玁᫱䶦毦㔞⴩劣㥺泭䲻兔ᚎ㹻㛎⺝嬆㖮毻♅⬡唩⻚尵⇊嚹㷈ື曚卥ܝ懊ᯆ嚂⪉徾娦短º㩕旋棵㫂慯ᄎ一婞㙘⬙怃㘦恭Һᓕኈ᭸狖啤曊ⶄ⩾㛿⬥徝⺆摍挋୔憎ɵ䃞஗⫤ⷵ橷栕ⵥ它⻒摵⭖ᒌᳳ⧏୧欔╔ᬩ㙼殳涓㥈淭ݪ擕媋㋱槆稦璪㗏ᩂ㘪梥嬖ᬺ叵剻䳗䦌烾⭃ᶙ櫏נ孆㙺瀅僡㜬淍倐හໍ擳瓜妗೪旟卄㞼䶨巓㙦勍⠕晕㋱拲燖卧㫄ⷒ孛ᒘ榦儺Ⓐ卍䆺པ⏊璳旍ҍᚻ⸔婕坢淭匁㕚筭ᆻ砊㱋㘺⛇ᖙ᪲消ᬘ囤澊嚃㾆殉Ѻ➄斎䅲䃌ᖉ⛥⸖᫂呂⠡崃⠦箕Ꮋ㵷厊慲旲Ε㝴敔‪᜘櫱吓╆䔹䷊⛶䆍竵Ὗ㩿⚪混䏷㔓䰗ါ㎶嚕娫凴宋竹Ç敩㪯楏⯦ᖀ殞妉⿨咍຋↙ࢎ獽幛浫㫄涳孼㠂桀厉㝶吭㗻䛗⮍᫹່宂嬉䶏᪚㛼⢅徛㲼䐽₻柆嶎⓶招䭹ᬊⷆ毢㛀槝嵢⨶䂵医࿕恈ᓷ浪㖕㌅斈娢㜭⯹叞℆傡畻ᅥ孍惽㓑厈໥渂止㨂⩈⁩゚翾戊Ԛ嵥⽹ⓗ矕ዉ疷䎇埮䇇擩⵽ጕ溃ࠠ巄牰兺ⲝ䳍疮㐙ᜏ⸇扉㾿⠠䐋െ墌㫷䷗獡㚤榳᪏垎䠵嫻㑒橑㉚Ŷ杉㻴Ϙ厊ˁ渐⬃㟨沃嶫㇮凭劲呖䂍仾Ǜբ眆䵙媯㛁涅匋⮖施᷺㘶उ⎶哓宗亭ᩝ孂ᝰ湥嬍⩌劆翊㉵㮋൱᷄උ㋭⸌㯠毈欃噍㽶媅䍺綵໊䗼৞⵬༜旷嬗㟷⸰愇㑖䓥杛᫗檋砃⏁⭧亱淪孾嚺Ⱑ呷㿺佽䄊㷷梌棺໒ᝰ曌嗰㪐疱⸁喋₮歽婛涖ᧈ䫺姍᝸䬋ඎ㮞咇䷫垙彎礍㕻㣖変ᗵᯂ率䜙啄୩柮䳍寅↎敵ቊ䶖潊⭻巗䖞盯䷨㰈埭濭冝㛖䠂竺盳᳊⃼Å坯滁䕂嬯㜨溼姷㨖碍砋咔ی添浃୯盌ⴥ㮜瓑潸套㷦傕㯚⇷勌϶㏘ཱྀ㜅崮猀睺淓嵴№䤽⍺仔䶎䗿㋃䮆㫃㖾婞皑⭖弧⺶儽㢚䴗㵍䁳᳕絪ỗන婄唽梪呗⽎䩽珛䲖⼈Ᏸ௔坣✒嵄竎㑍⺮䥾⨎䑽᚛႕娌㗽⟞繷漘崻㰐昝洵崗⻎毽㶋法侌珴כᶄỼ嗰竜呝⯝嶏∖盽⟺ᗷ㬈׻毑䧁滁൛ᯟ㘟⭛名㠺䊵䁛Ԕ঍⥳䣔佪櫳ᴻ嫪擥樇卫⳾縅ӛ㾕ᄎ篲䏀潺໭渌笽矚梍嶧⧖畍㹻嚗㼈篻⛋澜Ẩແ௫呛⪵寻⍎偽ᑺ↵嬌援竡䞏盤洷㮳㒊海厗㔜䕽䋝㏅ᛍ⻷ᯐ徝⼔ḉ穭痽ྗ徕⣊嗝䜚䘷䨍⟻㝃ݧỒ縀笻㕿⺍喿䀒粕禺䌔旪淼姄㝥㊥兡掵敨溭娛⏺掕沛㳶爍?䟀満㻑緓⭕瘌⼫偿╞䨍㌪ᨗ㶉埾㟆ཧ㴕緢筺㘻梋忍㓞眝࢛ᵔ穉⿶㿘⭣㼁㵩㨼瓗沵嶣㕖徍䢊䮷刈෾䗏彶㲴䗘䍚㈙洽ᶗ⢾瓽᱋ᖗ㘋㷢巈板䜝㷠ާ斐欠㜷㭞䗝୊〭Ꮞỽ悗㽲ǌ᷼窷皁䥟哵㣦䂍沺໖䯈痰䷔纡ȉ淮檈㖅潡妨⋘攣粻᮷羏෼ǐ䄇櫮絚尟疡涿嗠瞢伣⤦狅砽Ὸᇋᎂ㪼榓笍瑀椧哸Ⲇ䟍ល⠯之懶密杮㻸㵸ݏ疱಑嗷≾嬽㟻化䐍䛷។睢廈緍樠瓆潰ㇿ㿖盥爚ᘯ㤊嗴南֭բ◘籩ᛓன挍ᱮ劬渴♐汤湠䋿縢❙ᴫ樴研ታ嵕ề燐䬹毵ᑰ琇ᡯ琻ၰ䣡ሚဏ⽩۰煯㩨浀料怖ȋ班嶽䩙ⱋऊ挀⇄ʡᾚ㵈渠㒢㡣䘡䡑⽖⻉㚭兿⇌᫡ⰲሆ㯺Φ栢偁❅灢⾣梔巧ݤᎺҬƜആ矵෹⮧㔦綬෕➧✥庌堶྽䙸㠥ᖁ秣ඦ會㘼狦碆䑜∠ჺᄞ䂠ӱ༔֡潸Ȋ檇Ôド卓剈戂㹲瓉ᙯ⻈㓲ጱ䈶ୠയ㨷䧺䋥儞䴜⍤䙚࿨号⇝⟁媪㺧⅀ദ妡ᠨリ墶ӳ⣉කȃ很ୄ๨㲰⸚ဣ缦䰷၊⁞೨䚹䜲⭤㉝⁔❃獠ज़䟉払⢐ゼ冬之ה↑޾寰峬棑ᩫࠢ㔻⽶叛䥢⑤・橰ɦÖщ⏁㟈㸋沯剢焤惼椕塃ो䣧哏⑙䡧؜୸บ厷☺嘂ᣩ㭅ႈ0ăĻ͠䘿බ⣃᩠㕂爠滪┩ใ᭷⎷摝཰ጔ㒎߱呙૜凛㦓䙤ಗᑈㆭᄁ䙦剦ᵨസ戠ⲃψᘈ示䪭䤪N⒟⁏粥䚴䐃塰灮窹ᚃ梬͠ᩑ⢆⺥ም⎔䯔⅏瀶ዎ冚祃㵦䎮▪ᩗ⒇䥲ὃ䢟↔矙倔ј榣ӣ㤄⌕㌻⨆⽭Ŏ⠫焅ポ嬐☸䋠බ׀䨱ป⠮查ᰫ掜䇞⎕䘥༄ౠݠ߈⨔ጡ⏀⸸䩔ⓑ利⇮揎假๊ᢳ宨炁ᄃ䖔#禧ཁ㔼ワ䪚栳䧧‣㟏枡ࠪ倽}用⚰䷋䋧恇┱獑⿦㊮嵦䅗塙恮)痪䛹ᙀԢ㭝⭦⍣浦ⲵᔊª叆樣灃?䌂䄬㉴ᑸન敓岶䈤⅛擎㣤恨䠽կ཰䊀Ư厩殃䱇䒴紧碧Ⱗԑₓವڈ䷔᝴㏡఩塞暧ၭ焼‡擆ᨮ୾愆䄸佑ᣠ૤慿㺄乇厯㢹甭廏琠䨍ࡢ☰©᭢㾩㱇ҳ俦剬┡䥒Ꮕ⓲凅ᵮ冇喵ӂ㱌ㅮ徃⤡㑬璺壣&怮⢄僲♬䲑᥽ä榩尠ᙇ⿢押ᐦ㊖振৹揝࠘交䏒ㅐᆠ⢳ʧ⪆┽㥘㟸⠧䦯廥 ⁉Ḫ㡴ᅽಠ捒Ŭ₸妹劁唕ᆼᙐï䁠̠πᤤᐠ堁⤠䞤␤政⠪䊏ဩ✬伹ᰒܴ縿⌠灁寵犹॑桺攁⨔Ꮾ♪䳸䎒㹴簑祌歒㕭画㕟⪖₃⦲⍭۩ಉ᰸⃴竬崳⎕ᅮ㲦䕞犕ᓷ⁃㩽⚚丕ᠺ㑔撉窀㣆穬಺╔㊅ᔔ槔变ⱗ嗭Ḃ㝐冉䅳旆㥮Ჿ燾媃礆槒匵✥楽ằ䯸愉燳Ǧ†#ᎃᵲ㪆㵩䭳䆥㣯媺壤㊎⡐ᑘ厐ů໊ܼ ᵳ稠瀹吊㬈ºἦヨ朄ᅨ约ᴫɤᒦ搻䡐勥捾䁩䶚ܤ᱈ଠАࣆു䚹噟撁夀则叁㇀^⒉᫘昢䳣⸼ㇸ猼奡ಎ⬩燗⃴̞ΐИو❿↞⎆ሢ熸䠨య瀳἗嚧ᤞÕ䟕ݶӹ䗀ठ客㲤ਯ氦癃姿Ⲋ籈ʋ痖㠻㗨暠၃漯曯ᘏ璎㞼㭂挱য่䁖ㅀကී历滬ⶺ孓㚈䠹硦㍞傋⋢Ẩ⢰ᕰᵠ墡呡圯孝䉱泱岇㐆䅽丷焖㿴篹璘徇孓綼ݔ␵喈㧯Ȗ䇓件׮㊘ἓ↓指◯凧㹜⢆,䂙性⁤瞈䅆㢳䠏㻳⨊⓮ᗰ#百㾬璱䑞嵦叶垽፟∢%ᦹ㏴枤˳ᦠì矙䏐籠⃮癣㍕䪃䴅⁎㌣ݙ倓ᰶ㩉㿰༓円篠▾怣㰻甐ᦻ搕䟎䇟Ѷ㱀᥹奌喆ᇮ咲䝕碇烮娂掚昳䶾ᩮ㲌留秓䤡⯯ⶽ孖⺌䱣姇㍎曭俛Ე਌燙䝈朆㢂宺ݐ備⡇㨘掐䙀　ኡ㇘筹杤嶇煓疼⃜亄泫䢜ଶ柰⺇Ἆ㎼礼ẓ篭焢刣ᠣ値峲䲢洅柇੷ᠤ䵼盙䄫∷⬙ᮻ⑮↝峽ᬊజ៯䲿䈱㉟䑥墫श⇃爻ⵒ篨㵳⒑玳柟ྈ䇾㝜睬䀳ቆ㯮ᗳ捕咐ᓸ燥珛枥搏ḥ̴ᵉ筞皇狤岂䍘ᓐያ稝ᵘ暊痊Ⱄ㣥嫏㭔ᷧ஛✱ၯ氾稨࡞㷖⏮慰ܝఋ޴֡ᖦ爯 㟸䟅ℑ⌠綕᪂಴榷噳㠚庣䝚睄栺翳峅析㢤緂殩㗰宺␇䆥堾䛰煌㔓㋨䦈塒►惉ᘡ߄峩㷓ᭅ䄫予丮࢈⏼䯀㾊䆲䭆ە㚅泹唟⇀夎Ꮪ榹ሻ维῕შ纼ෟ笈㕐Ჿ哛㻰ᬓ㶚क≹涋Ǩ掯◼抺㰩ᐔ巩Һఔ㸽峣⍍剀䳛䦊፩䛬捂ᭃ瑸毻勜㗮愍ષ䏗䪍໹მƔ㻜稛ᚶⴧ漎宗⭖劝疆嫯朑䝙㊮猞焤䮐⢲Ⳝ帹㼒眢٫侷搧㹺ૻ禝㤓㻂䬫೴൛⣨㱠湶瞝ಚ㜇椎哗䂌䎎旃ͳ嬉⽌子㳲梶揾琳⏭䱼‡㆛ᐵ䘐䯖ᚨ䵉毦㋜継姳万䯶䲃⽓ʝ䈷䘔傮惏丘州〲洄ၫẜ竎䉽⬺/೥斢䭷ᝠ秱灥֪瓷⟤➷͎幼ў㟣狶◲⮠䜒⿌婰㰏㽡墍㰚䕔།˗࢘睼䚸☠圧皟湷帟㓅䌣⑷㷷㎋㓜番α坹䍶囑⃺巽枊眵䃫籶潏ᵺዖᦇط昗⭟ᚃ㚱漕㙏⊮巺Ṷ欕笍ၞ珜䃢䝖⯴坯䯩ⶥ㖗㒞䲋沧䣍㘈㷽ຼ猒櫴⮧泷ᮎ畭㳈ᵕ砾䳷ཱྀ煹ⓛ䶜䁫嘑䮎囆Ⲛ徖偲翪剝羚儭搋⏿ᗞ嫽໌㴱篖⾦忙ᱟ㷕璋礛жᐈᡸ櫧☈䬡䟗ౠ׼㾒濅嚋架㏍ᵻ仟䶄䫮☂氄坫⸜夊峺榙ⵋ楻瓍㯋橷ⶌ଀溨⯣㫈ອ汋匿ⵁ疋䎶ၖ羑᳓揘拳䧳ୢ㯬Ɐἵ㎤童噃Ⓗ羯ࢼᔆ庁׃傂⎢拈䴥᯴㵕ክ䞫婦煃籹 #⫨瑄Ạ๗ワ䒸浑沀䛬㨦᭲埜世ῃ㛈瑄㓴渠和䜼ፕ库┄䶥⍗⠁篲ự໦檠㝓洰岏哽ⵕ䎈僨嘉⏳暃兩婃㽜紹唕Ֆ壬⊽ਯ>ᠳ⧹᭪嚌ⅹ姓㣦湈㐠俠⹁屠碥焤䀯䑻怳晰⃨ݠଠ࢘㊻䒜ڡ屠ڭ〡砬i┃暯䀺Kք技Óລ䪡勾◓厎ഖถ揭၅ⵙ崺㱆播劽糖Ყᒺ䗛䤲⥜喺ᮎ᝔侵妫㮮׭玨圱湀怤碮ᬧ曷ࡿञ㝦℥孌ం愿⻐䩰㾠̥攡⮗฼⸃炩㜼杄ޫ㛲Ս皨㓗䪠㋹燜⪁ೣԩ⮕㝊渵塾㭶璍絻ᝠ壬巡̢熙哼䷡䉧㠌为Ṕі牍廻壖㈢書ᖬ厒攃䳟偌Ŀ䲤䕫㺶摄ૻె粏ゼ᧑㮄曽䗲ᯆᢡ湋匣ࣿ园槳櫖ᝬ䢼䏖䀨㰭樐寣㝖澭墛㥖穄୓ᙖ澎䉧⪩箛≕゜ᰏ㛞浍娛㋸疍煣͖撵෵抨䞘༔嗞挨睪溤䘔ȸ琐ᕻ圶焎ઓ㏘ᐣ伊喴㯗㟂濽岛㖮箲乛ঠ┌᛾緞算眜᧊㯀ⲉ漓怇㾤猠ℳᅖ窯ᗺ捕㸫⻩減᭪㪕氺Ї㌆災毈㒖⺠⛸◖រ㣤嶢㭚䂅溅布㛖怽䵛䎗洍ड₦垄໡巼䡦癙湋倥и歐ớ珆䓬䢼ߝ檒眒ᶻ宆眎濃崷㞈瘒⼠欣䪣ԧ加Ȼ牍ㆠ௽Ԃ⊨埨㷝㈍巛䨰筡瞤䯛䪂੎є桲瘣ʺɞ㘄᫝耀挖昌㨷縥⾉䤍㷖笽ҩ氽ۏ㑊ېႱ㮖桡侣໘琸㻧⑮篺ሀė嶇㝮繐ⳛખ羏᷾叞ᝢἐ㷃㨦䅌ϋ婋㟸疝䈠䖔㬎柼珚㮁曳␣筰癭泧廱ຎ演ٛ⮗਌ᛆ⟒ḵἚ㷬䤚䄅丠巯㷨Ὕ掹䗇嘏燽矝夬廼希寈䜵澫卟㽮箍妻䵆ြ姼棈羘䁓緁ࡁ眵ⵉ洐ʾ浝爧⯖Ƣ⿹ොឞἆḛ箳〰ᵀ㣯㭌眑糓篦䙃㿾␈宙弖䐥⃑Ƃʲٴʀເ≠敡⤢ሤᝓ倾䈚縚⢶䁺濤Ĭ㿪ෝ瀧㵖㢌巿௎䄉缆ϲp໩窉ᦰ碡湣噓డᚭ泽ߖ㮄䔚䎷ᯪ㜦汥嶕ۮ擰⿀桰對䴽掣㰭剏㷩宖癪渐㭞ܠɰ╀世簿羦⨢ᄙ琽川⁴䁀∐㽱ҤḨ㖛岖㳭硙粯⾕仾硋ݰƵƞЀ琄੍激ਗᯀ倦㧗㞎䈙᷑Ꮄ研涠㮩毁绦ܛ⸖㮎ص梘坼⳦䎸㭼監渴睈矁絮䆧懗䘽渓ᢕᮙ࿄剋ޜ຤ƺ՗柡烝疛䜯举屛墓〺曡⸊簎ཛྷỎϐ炈ਠᴛ䮰ڡ姽䲟焆恂揙䜽ӵ⋄㬸稲Ń搰缯慃籟樠㔾∐⏞ߡᇋ涫Ẩ笱羽疛ᶮ㺡ٞ埑䤞㻶⏥笪睩ឫ嗈灱抰ᅧ栯̪橜⯉⿭ᩆ䏴ޝ䘡ᷴ㯓ჱ恔፧匯ʣ䱜㦾椈攏⏻ࠇຆ᷌㻱ϑ戈ᷛ愡䊣ᴤ⏙␲椕㷈尃䎦Ậ㵤爠烀ᜯ䤼♘࿝⾀ᇷћ㰇悭䇻岪㎴ྣ揧䞗夾⑞⿗৴ਇ揷ެ眕ຢ㱷⮪ڼਧᵦ⠎အઔ䞌ᓭ㡙悈Ĝ䇀䌈禠ᠴ㠠滠䏠䌼ࣦ†ਫ਼值²債ᴔ㬂ࡠࢰۇ糠媽怣㸫唖ਫ਼厵➰ÐɸǼಉ灰⛇ȁ暽൦䆪㞐仮爑玉矚乶Ƥ爦௳䲠綜ᚣ祝寑‣眘㏲㬳ǣύ墼İᡸ⼀䒗䃂倥ㅚ焛䣣桎ၻ䇛*䔴࿜ᢰ☠㒀怠⬣ဣ(Ỵ㷙債ᱝƖȬ٠ᇟᨰᤠ竢ຣἤ᤮姼9戟ůʖՈᒔী䬠偣沁ಒⴄㇿ㎡栂¬亪ŜܤṔ㵇㡦Ꮍ䠤حᴐ氺ᢎ­籍䆑܀ܤមყ㧮囁㢤⺖崑໱Კ恞ᨍ䐕䛬羢ஈ⫇㓠ල✦㤫䄚塃瘑珡伴䆏巶䉀Tⱃ控඿䝚媯㐰ᠺ珅恶䇛ᱺގ㑙绰⬇磰䒠Ú䆟㐮䈖傂࠰俄䊴箙月㠠掀ូ咀͒垔娄㶲瀥䃋ᴉ¢瓙殤㪇⑀☢瑻ኛ䔁㧺ᑘ⏄⸰ޒ⃂獺፤㎃枯猏瓸䫕ᔘ໾႘\"仇垑㱷⡈ᢠ㜷ㅯ呭笾চጛǠґ‪乳ᾔ㧔盉燳珇⥰㚎ⵟ䦜唌䀱叆偮佭᳚㣔狺᫳嚷愡窠ᵙ榒匆堡䰗✯伣ᴚ㬠ࠉ瘳牞㿁ᆿ◻Ꮣട圜㎥笼⻙ᱪ岲瓅毦⹰筎ⴾ磛䀯挓⓿䮺㠰盏䊿Կ㨄ᑫ假煯䖏⋜㊕*☒ᷫាƲ䏤ݔӰన䪇堁ᘣሥ⢚炦㨍灃り炄忪㴶ࣉ怤⚷䍯繿㴥榙⤧扑C⡺ᘧˀɒ㞹渐⤠旰䙿櫝ઘ欂昖=✾睋稉㴊祪׋潷㵯㕼ൟ䤬匏◴呋᝶伆峺㥒羉猍䧇曏穽嵚窣㌉秬䁛ᜮ⽺ḑἦଅ穓烅碝ṿ壙䊞∁䶨厜⁲嵩㹚簵晈ᡷ䆤佼拜㢚䬉☐可ႀク瀋尌㎴࠻櫋䫎牿णⶕ匁嘖毐⣺佼ử㡲粅恴㱗㍮⭼㓟䶛㔔时毆在潽Ἂ㿺碁珳懷㟏线㔢◞㬞滻䯋埲抎崵ᦘ秥恭塗⨇擽占綑垀☀ᯮ悪痴≵䚥༵狃爛╛糽┤ਦ䬆⨋摙❰瀚彾㽴羭泳媷䍎ヾ൞⭞㌉㘅䯗⟋⹱巋㯔皅梋曗䊎㑌㵜ફ㌐ᗩ毪㟏㝎嵦㣼ହ氨⡠⽎睽┸䫖ᜐⷣⰖ㝏Ŗʝ㥂㜍扻翷敆悁䱢஝⎊刖䎾㮀ƣ展㧚㤭立噗䕏Ϳ凙㪜圙෽⮥场準彍㻶缽磫绗㲏䍽Ⳟ᎜ᮑ秹碏✶湺ᵻ㪒玍挋巗ཏ໾滘䢓䮁痲巨瞈ⅾ德䀔爵査䒗⤏ᅿᒼ䀤愰ਐ宰㞚䘧廠Ɠ㬽甤ທǎ૿ۙ➓圍Ḗ䯣㞹滕忉㺦篍砨ẗ䗎⯿ෞ妒✌淹ᮮ瞮⻮峙㧆禕绻僃笏೿㳚㞕挊⡘箠埞俾徛㬆秄沛兗傱抠䏙䧕儂⧷簈睲漅⃫㮮绝熛屗䖏䧾䛝➝䜝⸒箢㞸潠㳠竾熽縧廷࡯⻀䯛ប缂䷸㏰䠹࿼嶊峞甍燛橃ॷ翾۞ᢑ朅縖緝␄ἀṯ尴͸ 棇ӏ找㗼ㄗ9䐔叮䏲澄岠箶畅楛檷⠾௼悛⎑ȋ᷺管༻⸭崨絾犍愋榗⏎䟾仞敝✟Ͻᯜᘬ湬Ⲱ翚瞶控圯眇Խ㷝砭演挬#ྡྷ⾴人ˋم皭唕ᬿ䞏ぞ堮㔓ᗬ埙⹥簅㿴ѵ昝䥷旮堠㒠喜Ȋ㸂ޤ矓溶崕㩇ϼ揋煀⻏卿ݠञȎ㸈毩ⅸ幭㼊竵煇櫗甎灜㇞枖ਗḎᰍ矈ẩ忀絆瓃珻䦨䃯严ጤ垒㼏З涢࿷⸳ᵪৌ畴ᕓ穨ⳮ搡㍙晫䴌䀩ၢ查付䈁㭿㬜᭨▇䯖ീ啝㚖䌚㐓㏺枆ᇻẖ㻄ȥ矓扛㇮嚏ݝਪᴒ眄௩朻丸彡㾼翙礇䐷䁎䝞ཙ源̏㨝ఋ俧侽ŁЖ߳烑䕯Ў䩝檜ᅜᖇ无䷧ྷ㟊㺓㧁焃痰ࡐ䖕玢砧禚戞搆䦨⾲溘㼺ê疵杋幷梎վ粚ࢯ爙㑀⟃ᡭ⁢㿶ɩ碽执呯ⴆɎ㊘┗欗᐀䞩ྨ溩慿ݩ纲ᔘᓷ仗奞⦘澔弎␎篱ဋ⾰䀄緺繳朣缗䰿䩟゙瞨ഔٕ䁃㺾睷T筱窝捧䘗磯瑃媞⚖䘔㘚㎷Ǐᾩ稆㨹瑨࣓獒ㆿ斾⚜ᆝᨃ君҅佟乐Ɍ笂ݓ揓焠⻯⺎䃚焧娌؁査叛ὖ䀌絙繀ᴇ崇⡎杜❝亚崎理玧佇Ἆ㰾㻼礓甓䯯נ㦳䟺互㐯代௫➢徫循篗潪ᩤ༞璐෽嬽ᄐᎎ௧宵ཽ潿帬ቍ矽瑄▀㻗僜櫼్⸛䏭ሏ℘幡∲碩珝纛甗㲿᳜႞䤛昇寺ߔ漡冥㽴礙眶獗哏᳿㡞淙㔟✍叿㏵⽢*徔磬纙翇仏ˮ竜䚚ᯆⴜ堥㎳⿵來㱺糜㻢᫷秏竮盜ᶝ㨤瘆弟㏫寻ὦ㲮㴕瑨ć唇䃾棠惛㬐㴔嗫矫佞廣䀞㰝礻泰༇Ꮿ佞窛䜖稈㯦ެ濞䃓㽪篌¥爘ሷڰ祃ᾟᆗ2䘟㨅ᤫᅆ㰠³封嬷ᑝၶ墔⽣㴞磣疧掓榓房秝璘৐済䡀᠊࿥๨乑稲緘࿉灗怎䪔ቚ爐ញఛ䞴⽾ỵ㸵㹊線ᓋ乏悾籞䊛㜚⨚㘔⟒⾑Ᾱ㾚օ紣籇粿䠾㮿榘䶜吋Ꮼ氎⿈潔繨祶绫晧纗⎏׿庙༒⸌㯶珝჊Ἇ俪纉秃掚勏⸠⫝⼢生琧吆㏨Ὼ弦㺎紊ෛ烷式捿溢䶚἟ⴒ毹矻⿋ẩ;磹瞛痷仯᝾᝟綟缓縐ߦ』濫侟㲦竼爧梼ⷯ痯睝⎞ᐄ稌秶埽ぷ佰帋ߜ瑋灓殇澿㒜岸䣫猓䠏цὅ庡㻑籉柧每䑛䥿竟…䏚༄ⷳḁ張䅦粻尳爃男匏Ἷ抝啸Ԟ⬆䑄箢⽴徲㹤綊磇筥庿੿檞懚ጒ䨛⠘殬伧㹹㰹笍燫暷坏ᯟ暟ട䤗弝ᰁ篱⼡伮峞㴬珊氈㎿媏૟枚⚕琙㯯俵濵㹱䂎簛࿋擓漏潁篜⌜ἔ娚៩矋⽍侶㹾筹礋楏囯⇯࿜㶞☞䰍氙࿜忹㻟㼚縭穷瑗祿䁞ᇞଚẑⰆᯤྫ杕㿰巵篜綇灓埿ᛞ秝嬟ⷐᎎߺ1彫༿崥㴎篷栃籛⧞禯梟デ笅䐐箾ᾝ䚚⇫粍玥䗧䕀摿Ṟᣝ਑䘚࣪瀌⾋㼑㳩系绫箏暗ቿ浽⼧䔕㰇ᐉ徳彦澵巄緳瓫罯淟䘏ぜޚ䤕☑矪ޢ伢彭峹羛獳焋狟搎猪㽤ಝ⼌縍㯢ဎ㼳Ე缑皹箲⛏罟嵂∞ഐ㘖࿪璘㽵伮䆺箹猷洿䘏磟歝䠣☞瘕᠓矢㾏廒縚筇缛罏敟㪞㝝Ğ㠝ผ߿倆㾀ⳑ⅒䑭紪ᐐએϠ≡Ό渭怯㠶缯⹇绶ƌ眠ኟ崷ğƾ䐟ࡣ栟眓㰑㫪翻崧缷磁糗琠⬿⅀繡粤琠盽䟚潄⚯粿糔㵅旗䵷㮟淜ড়眔⨍⸘䞢瞥Ἓ㲴縗翫慧捿㟟⌝䐛⣆ң縗ᾓ垕㘓【䫔怐㗓犒儕ᤓᜐ怖‐㗖ઓ⪐䊣䀠弣‖珕ᣢ䪑‫ 怖ᰕ㜒渗尐眑ऐ㸕䀔娗䀖簗眓帒娖䈔唒愗耔㨐徒翕〒⿒熖‪࿖瘖瀑㈐䰔ᔂ怯〬⯂഑ဠᆤ⤧爕圐怩墠ࠬₐฐડ䞕怑帓ᰔ䀖ီ䀖眒倯ါᨔ倫䀗簔⤓倩ᶖࠔ紒ᤠ)䉒䠒-ң䨢䠐吒ᠬƖ厓䨤堭ᾐ炦ⴣ⚥ᾗඔ炠纖厕㴖⨡掔涒䠑甖厒怫☕ᾒ怨䀦ᔠ㠭Ҥ┤ئ⨣砩Ы䀣ЬЭȵᾕЮ⨣Ȓ㊕ᾑ稠ᴥᾖ瀤ЮЩ獐搪䠒ᥔ搮梡䐫搮ሦሓ䀧㠯禖)䠗䐃ࣇ䠔⼖稐欒㐗⼔ؒ䐑ؒ栐䴑ᚐ␓栒䘓㚔᠒␓㚐搐☑皓᠒堐堓搗᠕㼒崕堔缐⺗ᐓ缒吒ᘗܕᘖȗ吖璤嘕䜐庐㘕㸓栯┑〖徖㮔繗〓䔀䠪࠯㊢瘑఑栩瀔䧴楔ᰪ䠪捖瀠⏓Ω爖ʓ橕尫受尨䎕䠪⠮匕Ḓ簓ᨕဩ澕眐倬耓猑ᨑ㸖༗ᮗ㸕䬒㨐䚕㏕䐕ᾖ笡䥕ᾑ嘣 ⢣㖕ᾑធ䠔␪礥ᾖ砯ᐭ伓憂〩氭椑㮐৖㰭㚐瀯倭᜖̔楑ራᢢ捒怯䊓㒥࠮咔怮 刨侗㰫䨒耖ऒ⎔ᨑ䀒㸗帐簩簒Ȯ㸒ផȫ耔宑㇐⬗痗戩椓划ሬ᧓刬墐⊕ᰮ㾕䀬刬ీ⨩㨠璒ক炤炠㰬▐䦑横䟔đ෕㤔氐⸕⚕氕Ấ䨔ᰖ㜓怫怓Ĕါʠ尓ኒ⨑㰐匒攢䀡校⊓ʢℤェาḑ侓爬㰑傰㌒少⨑疓㰓ओ爯簫⠬Ȭ簑耐氮栮֓娖㘔㨒㣣ఢ䠒㩔婕ᾑ婔㠪䠐䘮厔㚓␩䣦厕㼖厔䰮厒⊣ᠩ堪㔗縒䨮璤ℤ㌕䡠纕㪡戢ሢ昮澧㒦᪖攑㐗洑䣢圢Ạ昩ཷ䐠婑ḡᘬ祒ţ氷䀦┠䘢旓笡旑䄣⒠ਥ䄖吮З⬖⠗吩暗⠒演栗憓䐗ؕ栗ェ栖ἓ⿕␑琩ⴗ嬔搔☔నᐖయ㬕మ笖ᐕ五䰨ܕ堗ᠪ崖吕源Ⱛ㠐㐐砓⼐ઠႧ䮗䴐〒栯娗唓⯁−⠗縮䄡憒瘡ḭآ咣ṓ䄮᠔帩澣)〨৑炢䀥樮⨫ఒ瀭瀑ᅒ愭樬⯄㺣㺡丗‪㈨䣣☦世క怪喕䨐ဨ䀒⮔⠮䤕簫ᔕᨗ㰗⠫ာ栭耒唕娖଒琓☭縕ҧ㼔ᐫ⟖₠䱆厖ਤ៕䈩․沗䘦␯ᨧ䈭ҧ␫န昮ᐭᐭક堨涢砮℡砬堦抣椯砮ᚒ䤮䐖厐ക㠭⠕ᾖਦ嘕堭天⤩嘨瑆席ᘯ亗ᘭ㤩戭㨐丢听稔甑Г听砐㐪焥欖ؕ港഑栔䘗Ḯ琩嬗␑᠒搑帩搓㬒姐㸨昒㸨编笕昒ܑ䰩縩吖縨ȑ⌡Ⱜ渪瘥ᖓʤ⺒✐ပऩĭ焮㺔㨡ږ琐ር䨫氨䫕ᄩ優༦㈕⨫瘕ᣦ㔮䰔᷐刦羗őྒ併㺧䌒㜗Ⱃ㤗丑ਔ⸓ਓ礐䨕⸒ԗ⸗㈬ㄮᨖ㨩䔓ح㰓㌐㨪ㄪ樓北Ḕ㌖尕⨖帐ਫㄫ簐焪ℓ䘩⠩焬☩ଗሩ☫ᢠᠮभҔᘬ幕堩嚔嘬ⴔ嘩倒䠓ᤪ戨抒截᤬羖Ɠ␯㤨౒̮ⵔ㤪ң̯ァ椯⤑㨐瑀ᘭᾔ炢䀧丠⣠吮䬶礨⼓⸪䄭稖䄫⠔㐨树䐓渮栐Ḩ䔮䔮␕ḭ䘑䔭ℭ᠖㬒న㼗帪ఫబ昑ᐓ堒䰨㠐崐ᘓ攩ᘑ㌬縨戬ᔭ瘮ḕಧ嘐琔ᶕ☭朗唭琕旐৒മ᜔瀯㔮瀫ϕ用ޕ㏗⢣☤刡栤ㄡ渢礤㈯ޗᤖ⬪刣⬨删欫㈫娫䠬㨮ㄮ爩ီ䘭⠬焫ᴨ栨☭ਫ焯Ȯ伒Ң䠗ᨡ䄧∮堳琬夨怦ሕ␭Ҡ㱔म厒撠ℶⴣᮢ碖ᤫⴕ紮㦖沑紪㉓䟓䚡瀁砨ᰄ堥ሣ⪓戔㨣䒑㤭䆕ᾐ嘬̫纖木䌭⤬ᐬئ搮䌫嘬ᄖ䨭槐㔯㘗琕欭⬯⬪㊔㔁瘗愨尪綕圯欬涔ᙖ⥒–甫⥔Ⱃ橖眨Đ⌕娯儩ᰐ洪ةㄮ簒ᴮ耐ج澑嬮焫嬩䈓ਨ垒㬭僑砮‬䂔̪朮̪漩伖䜫焤⊦南劖累漪㊦Ь〯K叐䀩粢䦔儑ᤓ熓䀬ᔀ༬圐瑅ਥ瀣樫ㄒ併㼪佑䠮ᬨ簯䠫ᬮ簯㰒伮ȩ爭伬砬爮ਪନ㬯倨䈮梥ᠮ厓ᚡ᤭ᾔ笯䌮䀡₭Ҧ₧皑刨₮儬刢德晑搪䌭ᾑ猩砮䀤ᐯᩕ悤椨⤪圑抓䨦渥⊦厐㸦⤭䌩瘮␮储瑅ᚕ࿐埓ڤ紨㸦ⴢ徴ྗギ梤䀣℠怤⊣岒䠔䨯ᜨ弮㎔᧒缫ራᰮ㜯壔ᔇ䢬⯂䥑瘡眨ፓ眪佷⢯箔එ缩༯怯怗༯ᬬᴬ嬬­ᴯªਭ澑ਬ⼮䂯਩縒䜨瑆戩俕ㅒ䠖㤬漬亓㤪漯Ἦ〬弨৕梪瀗ሯᰮ⢭ᣤҬ⬨瑀帥炠帢皤梨潗樫橒䒪䀡䒩ঔ༪㜐渒᢫༨䂩ඕ᢭ㄯᢩᴩ猓伫簬༔〒⼩愔㢪砪夫漩†Ἦ㠪䠕稧䢕ᾗ䔦⊦ガ俔䀢ኒ㒨మ厗刢㩓‪㒩‡㢭碫ଯ(৒⒩⒪Ҭ⢭䬨ᄬᔃಬ᪠‐瑂怮瀦Ң欨䪔Ⲯ᱐᢭䮔⴮撪䀓撮撩䘮嬪墯䘩ȫ墪☯ᒪ奖ᠮ婒㴭Ң紩ऩ㴮累䄦Ⴈ̮沓紨瑃ḭᜩ.䢫碭䢩叓Ⲩ⢩⨯弫⨩ᅕ粪‫☦⨤↑罗㼩䌗⨮ ʮ䭓㰭缨爮墩沬伯撩伨砭䤗ᴨ⼭倪崩栫娔भ䂯崮㬬㴮ߕ朮昮̫朩पႩभᨣ檤璭Ɩ厖洔未碯朩漯搪⤯昪Я⤬傭গ砫炫ࢭ痒ࢮĥࢯࢫ痖␯Γ␬䨣 碖瀠抧ᘬ䪮䪭䪨礬〮⬗⌭礯ⸯẕ猨䐕挩港挫Ԫጬ␑ጪ琩␗ጩK弐మ匭席匪┯匬㸭笑㸯崓㸪攨猭㠓攩猨Ԩĭ嘓⪖įⰯ嬮唭唨ᖧ㺖ි纔库⿗ᠩ攪Ɨ琯动堖堕ᐒሧ䆐䄮↓ూ窬Į缯稖憗㯗壥漖ᆒ䴑ᜥ┭Ж㆖或冒⽥㆗纖ᴔ刑㆑划粭紗䨩䊮∐䊭愩䀨ʨ甩墢怭䊩䰕㚮性㥔䊯‑瀭嚮䥒ᬬ᢯娮掗缪洨ᒪᨓ沪嬬墨抭嬮Ხ抬箐ኪ㢪ክᾗం䠑䤭嘨堨劭̭㊮㌮璪璫ય珓␬Ьનᐫᠫᔨ粬吩䢮嚩粫皪皨㚫弭֐㼮㈭ʪ℧皪ณႮ皫࠯ᣑ䲒Ꭰ沯焒沪⊨伩簭⊭¯⊨娖ᒨ崭窩抮⼨咮厖唠㲭㏕֧奐∫㸣‡ⲑ搮ᔬႪ㴠೑㬬㱑㬩㢭㲭睖厗䐨ㄢ䠖ᆨ憪ᆪ䐮⨥瀤㒨㤬溯̫冫䔔గࢮ⺔ᐩពܮਡ㊤ᐪ暗ㆬ熬咫ࢬⲒ熨⸤⊥崨犭䐫提椩犭Ҡ碭㏗Ɣ碨堮溭㐭㴩冭㲫岩⤫&⦮梧䔧昭ギ岫ᐯ⺩⌫戬庭得琖纫粫愪䲩㜬䰗㺨爓䒨⫐⒪佲渦ഩ憀撪ຨ樖沬ƪ®ƨ㸒焯ƪ披娗亩㇕㈮厓⺨瑆⊤炧ᨦ⨣奔ᐩࢪἭҤ㱔ন性㤧噐㊨᪦࿓֬ᆯ岬紪€羖䀠␪㲪溮㊮漬ᖨ炩ಐ夗劣\"ಖ␨ᴗ堩㬯㤤ᬤ戨您〉ᥕ笭̨ㆬ猯㲨ᦨ潰圫个圫琔᧔㦮䬮Ҫ⢭ϑ墠ථ㼮梡ڑ笡′储纬優㒤䶯晓匡䶯䊬ຩᬬ洪爨墯ⶖ®㸑ƬਪᲭ墫亩⤐⺪徱࢒呡是晑ᐪ⼕ၠ∮性氅撢↫插弢䠒ᘩफ倐紬ᘨ嶮ㆭ䖬䒯᱑秒㊯䦮ᖯ冫ኩ⦨岫⊑䜨Ⲯ斮ⵗ⦩搫倓斩䎮ਠ␭⦮ⵓậᘪậবᐪ䢨庪嚮᦬᧐ⶬ䲐䖩弮ᤐ刮㚯䶭礤⶯瘡䶬⯀欭ԧ䰗ฐഭ嗔礡厭Ⱂ壡㦫ⶩ᢬涯ຮ墯沪享Ưㄭ亯禪ᶩ㇓劗䆪矕墕ᾖ栅炭䲓…ࠣ໔皨榨䄡堧斪忔㎬ᐮ⌬碪ᜨ五ᐮ䦮㢪ম厩搮㚗Ь㎫熮ܩ搪ء᮪⦯ᮯ岭䮪熩㲮ࢬ䎫ί熯刢皖㴫Щ䀢㮨䜭㢨䖫㮮㮭Ң碢䠑Ⲕ嶭ᶩ䒓堩㠭ᾓ㮯✩箩獐䌬䦮婓䜯刢冬䢩㨒಩䨯ଯ氬璦厬Ꭺ粗庫ᤑ墠枨䒮ࢯ䪕䶮欩㚬ឩⶬ沮᢯㦭撩⊨亨玫殒ᒫ玨ᶨபࠓ抬ឨ⺯↩ㆪ䠑အतᐭ攢ણ↭㠨ㄤ縠皓⮭Ҡ娤⏐碔娠ຕ∭嘠ᘢ⎫㊯୐㶩殩ம梡Ⴉ㮯㢫溯榭截疩⪪Г⪬挫Е⠒檪Ԫؗ&㐨ጭ㐭ഗ㐪Ḭ琮Ī㚒᠕琭䔮帨媨┬堕帨㌫暭䚭㸪㌯㸯缔縬猨ܖ猨ᔯ㪪ᔨ瞩嬓㶩༤唬崬䞓璡紑掩粭ឬ㜩䬪㚫䬩ឫ濔ޒҲྒྷ厮梬楖ᤱ纮ᨭഫᨨ䴨娮⸗㼒䨗䴨⊯纪खⴭ㨫洨䘯⴮ອᬭສ㰐帓㨩尗偪涪禨਩禨㞪䂭Ძ崬⺭⼪截イਢ氨㊫粡ġ瞫ᮦथ࡫ޭ᦬ᘬ纡㨦嬧樤Η∬㨤䌓☤ᐬᄶ疤ォ榬䒪⮪檯綮碬Ϋ䔩㤫㖨䌬掭〉ᦨ᜔㶐恫᦬㚨㺬ʩ珕塮ઑ唭㺒ឭⲭ㡩溗▕ᨪ਒氐挬娪挓ᖓ䴪ᰕⶫ缬は洭垮⠩亭涮灮ᴯ玬ࠖ崨ब硯灬➫ᜭ㔑澨⠕਑⼑⠒砐ഖᾪ㐭Ԫᬓ㐬ḩ䴔䔮᪯徨師᪩弗᠒媪㼓㾭媭㌮㌪羬支㌫義㪬l㐖k猩侖窭灪ږ⑨ᖣ㚩↖⚭嘔憗攧⚮ᯔ暯憖暨ἑ࿢塯列䨨౫庮Ꭹ⁪㒤ब⯅☨儮ឪ㒤汮㤓世ਖ气䴨ѩ䴨ᰖѮ༯ឪ撪ȩጓ⊨簔抩屭䑮伬㞨⑭抮଑଩⼨塪椔Д摬䴮摬檫摯暐ᑭ檪ᑬ復ᑮḭጨⴐ呬笫䔮㾯引搓匯呩┫媯┮䰭㑫䰯ڨk≯攬瑮挬ଲĬ଩倩崨㨒−ࠤ⚨欗౩⌥䄬ᴧ䄩ᚐ⸢悓䘕Å䱮掮塩叕汫㔮⁮䲭ᣥ☪厩瀣ฑ羔㰪併ဖ㎨㙗汫硫澮ᱯ氒ѭ挗ᱫ纨垪屭渓ອ爩垨⩫®亯伯䑫Ȭ⑭唑牪नࡨ籫㨒籩含礨渪瑪ᾨɫ挭഑㐯Ԩ᪯ἒ᪫ጬ䉬㾯᪭弑㾩఩媬≬㑯媨攩⺒㪫㑭吕㪪i扬䴖گ溑i喩嬑缑窩Შ㚖橮樤ڬ纖䆑٨纕଩➩ಬ᧔੫塮枬㺭枮橩ʨᤨ皑༥࿗㡪⧲怫晬㺡怮硨氕硯ᨯ⌑ၮ娫ᱭ㎫ѯⶮ屭涮涯爨耔Ძ屪㱨橨㢪奐䌯㖮椯桩␭⑯Ậ塪㉨Ɱ庭ʩᙨ᙮ⱩҩණⱮ‬乭湖⥓䡦悩Ⲫ⧶⹭㰫汩硯ബᱮၮ䴨䩫ၩѨ屨ぬ㙯䩩屩㙮玬ᒯ㙩京癫ᒫଖ଩নካ㒦Ⴊ䠐箬॒䠑嘧桨筗揕ᾒ㠶繬澬礪‣⌭澬⠕籩ᩯ籮ԭᾬᑫؖᑮጩ婭徭἗婬匮䉪㩭䉬┫呫ທ㾪≩昑≪㠖㪭穨瑫縯Б⚩౪映䙮披㱯ࣄ䄮摯ቨ⚠暫䅬ĬÅ剨匩产塧䱫䨩受⹨̒㜨妭Ҭ浐⚡别玓♪汨䪒㮮橨਒湨ᱯ硩噭䴪䩯噬⊪偭Ṯ㙬火㙭⩭禯⩭幨縔紖䙩㇒५ޯ縤⾮溦悭䈬ච㖭䌮Ắဢ䘥炨奭椨࡯憮梠帣┠疪澪礨摬ᩯ⪪振Зũᾮ䐐婯ᾪ婨琫ᑫ婯Ḫ䉪㾩Ⅹ☑㩨≪ᐒ慯堔㪭≪Ⱚ縪猬扫㪩扫♫٪㌨ᘢ℣㐬敫ᅫ娓♩䙮㘭⏓६唄敪♬圭➭㮒६⁪ඩ煭乬‥५⤨汯o䢕⹫癖倐䁯२噮湪䥫湭ၩ娫䥬偮ጔ⥨嬪⩯屯垫䑩幯墮䆪厖术䎯㶮⺪ؔ斯ᤨᔬ嘫侨Ⅺ断㹯侪侭Ң℥撢З᤭⵨央Ⴋ⡬⊣㴪ᵮ瀤⊠ᵮᵫ奯 ᤬ᵮ㲨ࡨ喬ᤨ㵨ᤫ㲫␪䘡Ⲕબا㵭઩⤮⨠⶯ન౓絫Ꭸͩガ奬ᘩ牮⨧₮婐䍮嵬੪徶渧㢬礦ᷗᶫ㢫⼪椫笮嵨ᪧ劧䂩昪堕ᾐ娣⒓␮䎬ᘬ笐ᆦ⾩Ⅸ碖奩፫弒㵮㶭፨㥬ય䀠⎩溦๫戭㥩窢䀥䐥砠ڦ᱓㕭အ䙭吭$䴓獯瑭侪碕僓l倕୬⏗୫獭嚒㕯悧∓㪢䭯᠕欗摫⌠祬ᾩ祩漐ጭᑬ᪮窭䁮㉯௃䭮乮ඪ⧳䭪厪堑㕫橗᠗ᙫബ䥫੮䥭ᱭ䥨ⴭ䩨⥬亨灩൩䑫൬㱫瑨֩縖殬俕䦨㤮溩朮劭㰮ᥬᬪ㥨Ŭ•Ů籬୨檫Ů温Ԫɮ䅩ɭ䅨᠗ᑮը㩮呩匫䉮媬䕩堒㌨穩慫㼑穭攨ᅪ嘗稔懑疯ᕨৗ᠓㉨㡩Ꭺ宦㼓⢩䪬恫牯妬楔Э䪬湬畨㭬⠗੭畫噭㭬屯㭬䑭帖䑮禩筮Ȩ䵫灪न敨᥮稤ન唩፬䱭堪᥮岨ᰂ䠔悪␫提⍩⵭Ϋ⵨宫ᔨ▮ᮭὩ㹫㸣ͭ犪卮央畐⪨措➯嘨稕⪩ŭБ摬ԫᩩ檭祫檩䅮婬杪կ歩լ㩩呯杯Ⅺ笓㩨䰮≬㑩羭䰯䕯羫ᘒ╯穯Д⽪敪涓渠彬ᴠ憮匮✐唩坪㯗碬᧑睪Ꭴ㝩枪㒦ჭ刨⸤ئ抑䥖孨঒僩僭丐䥭੬ཪ㭬䩮䨕ѯ䥬൨筬玪Ხ筪幫⩫佪䆬瞓娑ġ稡橪ᠭ⺩侫浬⤨⾭⡬㐒笭᮪Ὠ椑維帡ᠥ㖕䐧֭㍮澩㽮Ū摯㽫籮❬䅭❯渫罨կ歪䔫䅮í杬媫ï搐慨㑪䃮慩䃮穬扨⃬ⰭȖ⃮坫瑫࣫售♨愬Ɑᰄロ᭩啪ᙨヨ标瞒僩ણⴓ僫㾒䓨判搓孬ၩ湮噩畭噩㭨偫㭮烨佭屪佪灩佬䂨ቮ㱪䵮宗ᘯ䣯Ȕ⣬Ὧ㹩帢⽫橪礫ㅬ㔩㎗䓨㬕წ晫Ɱ㓮删ߒ幥䓬ే矒੨昡੪噪⸓ⓩ䥨烪ṫ㦫䩩烬⩪玪䳩⩭环൫筯焬ڕ磩橪怡․絯丧媖㩕ᘯ加劔絯㊡㖬Ꮦ䣭⵮䡪⽮嵭⾭岪Ὥ㵯繮⪭棯䝪ᩬ❩扪祬ɩ置ɩ暯ᣯ兪杪é杮搕Ⅽ㾨㣬䃮ᝮ䃭䕭慯ᝬ╯䕮╪欑敮଑Ⳮᕭ坩♩叓瓯♩ⱨ物墢⋨䏓倕熮८ᗔ拭渣恪༨ၬ噪ၭ⓬挑ᱯワၬ烨൩⦒㙮൩䳩擨㱭佬ⳮ㞭㱨㹩插睖术㋩⤩Ღ朮狮䜯፭ᑪ⦪๬疩㥫峫㥯澨罪渮檩❭㳫❯㳮徬ը䉮杪ⅭխëⅯ壨䃪䕯㩮ˮ羭㣯䃯㑪⃮扪ᅬ窩店扭ᒪ⤐兪౯㽩公剬糯↔ㅪ倖ㅯEㅭ๯ㅯூ㍪拪啬䲯㉬妩珕拫㡫⢫炥࿐睯甮恬౅妢۪ワ睩ラ氓ヨṮ䩨ㄪ擮勪൫ᢪ筮佨࣫⥪࣭༑㋪ቫ㋪ᠬ狮ⵕ狩獔ᛩ旤ガ侫᳨患熪⣯殯䮫哬ů㍫澭Ū㳪ᣮ歭ؕᣯ❯置剫循⫪呭糯կ䉨ˬ櫪㣩䕩櫫䕩㠗慨᫬ᅬᾮᅩ᫯㐒ᓪ㘕㋬六ቮ⠖嫫全èℭ剨㫭᪪㫯惬犓䁯ேۭព⋩乫⹬۬Ử⯂―ሮ拫癐廮悫睯孮䛪ᱭ䛫畭཮Ṫ⴮⛭沫勮⩭ƭ⊬曬ன縒Ὥ䷐ࡨ䬗䈐✯砬䘦姒䠑粡㶭漮➫ᕨ⋯ு廨湭弩⋩竭ᣤ⇫⁫䖫岔礤搥̗契瓯ߒ懪䀡懭夓廮⓮畭ዯ湮㻬擫཮擪续擫⩯热⥩火仨楨ኯ紖嘬㼠泫☤尃ᠭ泩㢒ᠨᳯ昫ᛪ䠐⶯氂ᥓᦒ⪪䨨㓮圬᧕攥稦懭懪ừ᭩濔ᇮᇫ̖⥕堦Ɨ懬ᔄ槬䛯廪೪䴨凮ཨ擬勬⛩渕䳬佨㇫⛪㇨⳩㇬䵫Ჭᓭ捫珐ἐ㊯楮囬囮厗暠ᗔ䧬粮ನӬ⋬⮪⧭ө濔׫ᒑ㿒廫橕⢐畯槮ዮ೪᧯⓫೩䩩凪⛨姯凫⥬㇯䳭筫姯佨ኯᨠ࡬↤哫⾬૮厗熢⊤ᐯᨡړᠢ劭䇯䋯积㲗׬端粪㝭ⱬ‥⢗̓⡬ᙪⰐ痮䗫ᇬ㭩೮㭬◨⛮◯᧩擯ṭ◨㋬ᓫ᫩早㇖杖䊠浯䫮䝩嗨ხ粨瀖痬㗯᦮竭煪㒠䌒捑࡬ఔ痫橓淭⚨ዬ೭䗬᧫氖᧬෭༭㻬爩勩⛬续൯⛮㇪䷮࣯灮ᛯࠥ动౗㷬ؤ緪ⷭ滪᭫䔂ᷪ׬淭啪ϫ玕甪Ɱ槯䬬堠ܭᇪዩ⓫䗨巨◨勯೯猫㻭◫෯勨ᓩ墪㋬橬縐౫㞫ᓮኪ⽨૭堭ᵮ岯宨檬ⷮ㽭⸨㛨ᣪ❪䫮ᣩ䫫㛫䫫歭嫬⫮糮⫩ë杫⫮┬໪ˮ㣩˫ᝫ㣯櫨䋪磪砖仨ଭ仩㷯抬᭫๯ூപⱯⷯ填ძ啨䏯窯Ϫ您㨐䗬ന別汪⓯䏯ᇪ⏭೩⏪◩巬䳭෮⥨Ȫ㷭姩㷪曯仩曩䆩䵮Ꮺ囮ᗯܨ秩秬启囫㽯礪㛬㏩㛬婯檨糫⻪瘡᪨㾪珩壮㩯盨櫪ᝮ㸮櫩㑭˩௯໫௬᫪仮᫪䯭ᅫ瑩ଫ䯭㫫䔅㺥㉮煩ϭஓ毩ব⯃Ⰰᷪ佷៭⫔┢═秔䞡ᠡ₡䭖㷑归厓㦵㽒稧៩⹓㔡ԅ牓㿐傔痔⯥ᝑ㫬㓬祒埬㡭ᣧ៪瓪某埬楗网㧔ਡ‧漣䤡埫#埩㊠㟭罖㵐ީ中槖ᑓ俯痗䒦爥ᩑ習傧套岦䧫疬啗濯࿫⋫短‶⥕ਤ妗珒䏩墤㿯᪑⯑嵖濩䀥丬ᑖᑓ㿨䀠翬⿨甤ᄔῪ得磬წ啗翩⯖㝪䁊捓℣⤩毬楗䁏瓩媢M䌠῭㍔⒠忨䬬祖⁋⍕⋪㒣恌⯅$⁌ు၎悖㟪Ῠ䨮緑ว࢕疬‥五啗၎㝭$⯆梥၉ᅗか廭┢ઠ咦┢稨ࢗ漡磑I乒厐槖䠐ୖ౗稠橕䪃⭖奱䭷俶៷糳囲ླ䫠௥㖢烔ⷖ␶㺡ᗖ㉓ຑ纂⻱柭㥒㪑浒灎㝮梣くぉ㿪㒣⣆䗩灎䊦性灌䬔娠櫔彐ʠ⸤炧䐧䪒皢㟩㍐㦲垖槕宔䡊႗အ䡊έ䡋䓲囲៴ྲ庳⡍楠桌㘠䠢桍氁桍ᖭᦓ絡♰懒ᡌ浑ᡍ䥕塉忩塈塎⥐!ჯ昬ኴᗸᒯXᓕ堨ᚷ媹᫉㢘ᗠƘᝍ!͓ᦑ᪉栤ឨᒶӁ᤺壐⊴ᖗ杉珹棖䁍䰁䐗嬐䀶̱ܐ⯾૰䇪挴ᛸፄ৐尞Ƣ檌᪨㪄ᘄᮄឰ朄ᚙᡴᐴᙀʴᙋ倠)䨴䢹ึ⨶砶ᰴ怢樴尷樷尴〢㰷㰶娷ƺ⠷ဆ㨵綦橢∢Ⴚ稷剡ื博ᄺ礋ࠄ爵嚢撺丶瘵ึᗳ笸㠶ઐℷじᛧ羠ါз㟉䀢㼣Ø沸਒∠揆䀷〶牠搣凚撻ℷᯇ笻䄴ℷⰷ画ℴ溺愶兣樶ᄷᄴ犸㨳㨴ㄶ〵䀵愇᷻ㄶ然㲺䤷瀶億池㤶ᗱ倣燸䤵礴峻㟈粣摙离䐴粠悩ܦ儷Рಥ嬤绸〴ቡባ将Ѡ嵢敐䔴崹⹁崺㋠匹㬂瘑匸ŀ㴢⌡涻ほケ繀䔴旆嘑̻潠嫢搫搣呸糈∣琋索揲ഢ⦣✱䴢ฒⴠ␡沸␠箹ٺ޺戠椣瑻䑹櫢㢙ႠỚ嫊ᴴ㌹⿁ጸ湂䁢硋羢簸潠㴵䖻㴶倆紴ᑅ㽠̵̶䑸䌵傠䠡绤抋洩⌶䃀瞅᧚⑚ᇺ⻺⪺Ե媆ဢԴ垸亹ぇ祆㒻ុ⺻ദ⏘䌠厦墸❢㲢ԋሣ൙ᆹ䰡⺣з羹ܴ✠ᄶᳩ䜡卣曹⦠湡㸵徸粉㈷〴㬵⬶ײ嬶㤵㜆ဣ圷砦疪ℶ䲃ᤪ啻㟉ᥣī確㸷恙砢伷ȴ䐶ᔷ〴倠Ỻᾠ皸༶瘴ጫᒻ堠Р䤵張Զᳫ༵渒伵Ⴛ伵㲠Ⴚ␶漷漷燺㲺㼶欶㼷砥⩀䤶捡䅛✻夣暸倆µ⨠朷怠繠☠⺠´憸䈵悵ᡑ᯻御ෲ繣䄉尹ȋډ悩砋်ည哂ᘷ⠪捡嘓㘓㬣㊠␣債氠ℨ⣡䬴濛Ò侢ἷ掘嬅悵㪄䌠⤣ิ甅ኺ岛悷⾹夡Ⴕ祉ܤ⺡样䖥‡冡々䒷Ҷ欶ᄧ䒶ᗲ朄ݘ䤵㒵ഥާᰅ⒴壻唷澹夣䐵收≡␵㴢璴搃唵㳲挵址甶䩁男罠嫢ശ⼡へṪກ䴵ଡա榠␡ⴵ漂洷ⓢ⌵ᴷ粠ᑒ崷技匵瞡匶ዥ㽡紵㌵஺̷̶戢䌴଴⌵槈䬵䈸ٱ㔵䂣ߪጵ㨁⊵㴴紷抴␣㌷኶劷䌵䛚㺊㊴䞻〵価ᒶ׳Ⲷ欷Ⲷᗳ਷粸ᘛᬷ䨶䊹ޥ㗛水⩢尶䐣䮥¡ֺ䀡媴憐╈∴ډ∶ᐴ戶᳉户嫠ሴ䌡ስ勻㐶痢琴㈶爲⦡㚻夨㬢禂条娲撸瘷ᯅ䚵ㆹ媷媵ᬵ㯅㪷㪵ᮚ窵⨷窴⾺ڶ⨧ڷᔴ䀠亴ص䨊䢴⨊䈊吷抃吴忢㐴嚴刵嚵刷浘㚵⹑㚵ᆻ堅㿂条檺ິ㜶櫅亵ᒺ䉠ื亶㯄㾦㒸冷䲀溺溷丷䜶㕹Ẵ䈵庶搴䢷ⰺㄉ穻户纶ሷሷ潢刴䥙琶⻺ְ↴抺眢皶笃皵棚⪸䄷ᯆㆵㆸ冶冴䎆㪴临䊹ㆷത熷⨴ڶ抠঵甋ൺ庶ણ康ᐋ⚷尻烢八暵䷢ᚵ㽣⦷ㆃ嚴夺㚷圚↴妷↵⪸ຶ㲹㦴嬅禵ᆴ㨰 ෆ倮ெ免䩤䭬㇍䮍䰍䨥氿Ჲ丛汉渄䫷綒ᵣ½䬍䰁䪴瘝䰍䬵樊ììȅⴖ∉挦ࣣ䩃䩈Ⅿ犰í․涃䨹涋ੳ䭣䫥ง哃䭣㉨䵥಩Ē䶰䂉洓䨴᳙઺ℓ䩓䮲ņ扤䃀ț૓䪨ⅎ䮓䭲Ë䮜䂋䬋䩠+䮠«䯥楥౻䪗û䭳䮖஛䯋䭜䈛ୋ䭌屐ċ䬺ී䬥䬪㦛䩇䯻䭛䯛䬂㨇䯭ᵇ䬧䮻卷䮤ç䮴䶛䩰Ⴧ䭮䲇䬻䬇䮻䰗䰓䨳䬫䮳䭯䬠击䪛నରė䪏䫑䴗䬓౤ᵧ䭃䨻䯱䪃䭯䭿䨫ഷ䩏䫛䫏䮲䋿䮋䩗䩺牿䮣ട䮿䯫౟䯃䮓䮀Ⰳ䮂䬳䬤䆳䬰⬟ൗ䮀⬵榵ǒǛ⁐4₴∋䰀⬪㢐⬐⮤Ĩ⯯䮰⭏䬬注⩭恈⬴⇠Ⰿ䬈Ⱀ⭈⯐⪬ƚ⁂㤼慿䅈⮨⪓䭨⩘ⰀØ⯺⌀Ƙ⩛䨠⮷䭚↵Ĥ⬀Ƥ⭸䳤⬏䫫䬰Ǆ⭘⭋汤⫸⮴䱴ⰀƘ⯇䭟䫁≨䳔⭤⬸⪰⯈₈⪉洬⨴⯑ඖੌ⬸⬵栣଀Ⱈ⭬㈌⩬⭝Ă䲉涼⩐⩺琌⬌⨼⮇䪼⫈⭬⫼⯥椲¸⪴⩢⬵榲䮜⮯䭬ㅂ⩼⩅䨤涂⭜Ⰿ䭂⩂⫂⫟䩨丂\"⭝Ƥઉ浒⭫䭗୒⬵楲䈙ଯ䬔⪛⍬ㆪ⫒⩰⮏$浊Ⱂ⮊半Ⰺ䴊⮔⩨⭬やĊ⯤⯈⪳䬬淺⬘䅢⭗ச⯵↥ᳰòⰔ⪘ɦ⬂⮁䆵HƎ⅙BĈÊŔŰ䫹ĸùā䈀ᐚ⮊千峑䴂ǘᶂŵƘᴘ⬜⪌↖⬲Ȗ⬮⭚⭬⯔⅓䩠¬©º© d䒠◭皠祊‡夠䒠碜䒡ᤠ䒠 剤䀪䁤䂑敀&d䃙d䁆d䃄䁤䃲䁤䄊䄖䀷ᕁᘖ䂕d䀠≠㪆≠㕖ဠⵖဠ ⵥ಑㩳䬓䫭䫅ᴲ⪣䫕ݼ㜧眶䫧઻࡜眧睫䫮䡆੏ࢵ栰ᡂ⁫子ጀᜮ桓恂⁐㒰5㭔る缯፫恮偂‬ዾ⎖玜࠯㮜狌猷澘攛⁳Ğ䢃㔊⬃杋ଆ璦⪯睇ᄍ恜घ桏ࣺ⬃䫆䢕ࡥၽ⫱⁶⪢猍࡟䪧恂ₘ䁘v⫯ࠡ⡴䀫挛⁯ࢃ䍟䫇夛ₗ⫔ぴ䁠峤⫄卨⫪㑼䁧⁂રg䫸恂⫝̸粽⪯ݓ⫒⫞掃⫊₈櫩杞㝈檲患⬈䪻࢘櫜ऑ悫⪰K⪠偖总⫛⫻\"檷⬈3ႰG⬚⡔ぷ⬟䫋火孏⬃䌿⬄䡞嬰=D匽恨倠欖⢚夐⬀櫃怾欛⁐檴匾欅⫨檳⬎࣫孥૭括檩櫌㍾⒡㌔櫆䠴ʰː孼ދ筫㭣⁢㳁䎌̎➔磸檻㓘˼ᣝ抻ࠧ䍉撪̚
... [48453 more characters cut, run the example to see the whole response]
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
{"type":"response-file-analysis","format":"json","id":"1","results":{"parse":{"files":[{"parsed":"[1,1,1,6,7,0,\"expr\",false,\"x <- 1\"],[1,1,1,1,1,3,\"SYMBOL\",true,\"x\"],[1,1,1,1,3,7,\"expr\",false,\"x\"],[1,3,1,4,2,7,\"LEFT_ASSIGN\",true,\"<-\"],[1,6,1,6,4,5,\"NUM_CONST\",true,\"1\"],[1,6,1,6,5,7,\"expr\",false,\"1\"],[2,1,2,5,16,0,\"expr\",false,\"x + 1\"],[2,1,2,1,10,12,\"SYMBOL\",true,\"x\"],[2,1,2,1,12,16,\"expr\",false,\"x\"],[2,3,2,3,11,16,\"'+'\",true,\"+\"],[2,5,2,5,13,14,\"NUM_CONST\",true,\"1\"],[2,5,2,5,14,16,\"expr\",false,\"1\"]","filePath":"/tmp/tmp-3959186-pTJ5BHgg6ZpD-.R"}],".meta":{}},"normalize":{"ast":{"type":"RProject","files":[{"root":{"type":"RExpressionList","children":[{"type":"RBinaryOp","location":[1,3,1,4],"lhs":{"type":"RSymbol","location":[1,1,1,1],"content":"x","lexeme":"x","info":{"fullRange":[1,1,1,1],"adToks":[],"id":0,"parent":2,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-3959186-pTJ5BHgg6ZpD-.R"}},"rhs":{"location":[1,6,1,6],"lexeme":"1","info":{"fullRange":[1,6,1,6],"adToks":[],"id":1,"parent":2,"role":"bin-r","index":1,"nest":0,"file":"/tmp/tmp-3959186-pTJ5BHgg6ZpD-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,1,1,6],"adToks":[],"id":2,"parent":6,"nest":0,"file":"/tmp/tmp-3959186-pTJ5BHgg6ZpD-.R","index":0,"role":"el-c"}},{"type":"RBinaryOp","location":[2,3,2,3],"lhs":{"type":"RSymbol","location":[2,1,2,1],"content":"x","lexeme":"x","info":{"fullRange":[2,1,2,1],"adToks":[],"id":3,"parent":5,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-3959186-pTJ5BHgg6ZpD-.R"}},"rhs":{"location":[2,5,2,5],"lexeme":"1","info":{"fullRange":[2,5,2,5],"adToks":[],"id":4,"parent":5,"role":"bin-r","index":1,"nest":0,"file":"/tmp/tmp-3959186-pTJ5BHgg6ZpD-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"operator":"+","lexeme":"+","info":{"fullRange":[2,1,2,5],"adToks":[],"id":5,"parent":6,"nest":0,"file":"/tmp/tmp-3959186-pTJ5BHgg6ZpD-.R","index":1,"role":"el-c"}}],"info":{"adToks":[],"id":6,"nest":0,"file":"/tmp/tmp-3959186-pTJ5BHgg6ZpD-.R","role":"root","index":0}},"filePath":"/tmp/tmp-3959186-pTJ5BHgg6ZpD-.R"}],"info":{"id":7}},".meta":{}},"dataflow":{"unknownReferences":[],"in":[{"nodeId":2,"name":"<-","type":2},{"nodeId":5,"name":"+","type":2}],"out":[{"nodeId":0,"name":"x","type":4,"definedAt":2,"value":[1]}],"environment":{"level":0,"current":{"id":1528,"parent":"<BuiltInEnvironment>","memory":[["x",[{"nodeId":0,"name":"x","type":4,"definedAt":2,"value":[1]}]],["#sink:output",[{"nodeId":5,"name":"#sink:output","type":4,"definedAt":5,"cds":[]}]]],"globalEnv":true}},"graph":{"rootVertices":[1,0,2,3,4,5],"vertexInformation":[[1,{"tag":"value","id":1}],[0,{"tag":"vdef","id":0,"source":[1]}],[2,{"tag":"fcall","id":2,"name":"<-","onlyBuiltin":true,"args":[{"nodeId":0,"type":32},{"nodeId":1,"type":32}],"origin":["builtin:assign"]}],[3,{"tag":"use","id":3}],[4,{"tag":"value","id":4}],[5,{"tag":"fcall","id":5,"name":"+","onlyBuiltin":true,"args":[{"nodeId":3,"type":32},{"nodeId":4,"type":32}],"origin":["builtin:d"]}]],"edgeInformation":[[2,[[1,{"types":65}],[0,{"types":72}],["built-in:<-",{"types":5}],[3,{"types":4096}]]],[1,[[0,{"types":4096}]]],[0,[[2,{"types":4098}],[1,{"types":2}]]],[5,[[3,{"types":65}],[4,{"types":65}],["built-in:+",{"types":5}]]],[3,[[0,{"types":1}],[4,{"types":4096}]]],[4,[[5,{"types":4096}]]]],"_unknownSideEffects":[],"_ambientAccess":[[5,{"reads":["#options","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}]]},"entryPoint":2,"cfgEntry":1,"exitPoints":[{"type":0,"nodeId":5}],"hooks":[],".meta":{}}}}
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
{"type":"response-slice","id":"2","results":{"slice":{"timesHitThreshold":0,"result":[3,0,2,1],"slicedFor":[3,3],"freeNames":[],".meta":{}},"reconstruct":{"code":"x <- 1\nx","files":[{"path":"/tmp/tmp-3959186-pTJ5BHgg6ZpD-.R","code":"x <- 1\nx"}],"linesWithAutoSelected":0,".meta":{}}}}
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
{"type":"response-file-analysis","format":"json","id":"1","results":{"parse":{"files":[{"parsed":"[1,1,1,15,10,0,\"expr\",false,\"library(ggplot)\"],[1,1,1,7,1,3,\"SYMBOL_FUNCTION_CALL\",true,\"library\"],[1,1,1,7,3,10,\"expr\",false,\"library\"],[1,8,1,8,2,10,\"'('\",true,\"(\"],[1,9,1,14,4,6,\"SYMBOL\",true,\"ggplot\"],[1,9,1,14,6,10,\"expr\",false,\"ggplot\"],[1,15,1,15,5,10,\"')'\",true,\")\"],[2,1,2,14,23,0,\"expr\",false,\"library(dplyr)\"],[2,1,2,7,14,16,\"SYMBOL_FUNCTION_CALL\",true,\"library\"],[2,1,2,7,16,23,\"expr\",false,\"library\"],[2,8,2,8,15,23,\"'('\",true,\"(\"],[2,9,2,13,17,19,\"SYMBOL\",true,\"dplyr\"],[2,9,2,13,19,23,\"expr\",false,\"dplyr\"],[2,14,2,14,18,23,\"')'\",true,\")\"],[3,1,3,14,36,0,\"expr\",false,\"library(readr)\"],[3,1,3,7,27,29,\"SYMBOL_FUNCTION_CALL\",true,\"library\"],[3,1,3,7,29,36,\"expr\",false,\"library\"],[3,8,3,8,28,36,\"'('\",true,\"(\"],[3,9,3,13,30,32,\"SYMBOL\",true,\"readr\"],[3,9,3,13,32,36,\"expr\",false,\"readr\"],[3,14,3,14,31,36,\"')'\",true,\")\"],[5,1,5,25,42,-59,\"COMMENT\",true,\"# read data with read_csv\"],[6,1,6,28,59,0,\"expr\",false,\"data <- read_csv('data.csv')\"],[6,1,6,4,45,47,\"SYMBOL\",true,\"data\"],[6,1,6,4,47,59,\"expr\",false,\"data\"],[6,6,6,7,46,59,\"LEFT_ASSIGN\",true,\"<-\"],[6,9,6,28,57,59,\"expr\",false,\"read_csv('data.csv')\"],[6,9,6,16,48,50,\"SYMBOL_FUNCTION_CALL\",true,\"read_csv\"],[6,9,6,16,50,57,\"expr\",false,\"read_csv\"],[6,17,6,17,49,57,\"'('\",true,\"(\"],[6,18,6,27,51,53,\"STR_CONST\",true,\"'data.csv'\"],[6,18,6,27,53,57,\"expr\",false,\"'data.csv'\"],[6,28,6,28,52,57,\"')'\",true,\")\"],[7,1,7,30,76,0,\"expr\",false,\"data2 <- read_csv('data2.csv')\"],[7,1,7,5,62,64,\"SYMBOL\",true,\"data2\"],[7,1,7,5,64,76,\"expr\",false,\"data2\"],[7,7,7,8,63,76,\"LEFT_ASSIGN\",true,\"<-\"],[7,10,7,30,74,76,\"expr\",false,\"read_csv('data2.csv')\"],[7,10,7,17,65,67,\"SYMBOL_FUNCTION_CALL\",true,\"read_csv\"],[7,10,7,17,67,74,\"expr\",false,\"read_csv\"],[7,18,7,18,66,74,\"'('\",true,\"(\"],[7,19,7,29,68,70,\"STR_CONST\",true,\"'data2.csv'\"],[7,19,7,29,70,74,\"expr\",false,\"'data2.csv'\"],[7,30,7,30,69,74,\"')'\",true,\")\"],[9,1,9,17,98,0,\"expr\",false,\"m <- mean(data$x)\"],[9,1,9,1,81,83,\"SYMBOL\",true,\"m\"],[9,1,9,1,83,98,\"expr\",false,\"m\"],[9,3,9,4,82,98,\"LEFT_ASSIGN\",true,\"<-\"],[9,6,9,17,96,98,\"expr\",false,\"mean(data$x)\"],[9,6,9,9,84,86,\"SYMBOL_FUNCTION_CALL\",true,\"mean\"],[9,6,9,9,86,96,\"expr\",false,\"mean\"],[9,10,9,10,85,96,\"'('\",true,\"(\"],[9,11,9,16,91,96,\"expr\",false,\"data$x\"],[9,11,9,14,87,89,\"SYMBOL\",true,\"data\"],[9,11,9,14,89,91,\"expr\",false,\"data\"],[9,15,9,15,88,91,\"'$'\",true,\"$\"],[9,16,9,16,90,91,\"SYMBOL\",true,\"x\"],[9,17,9,17,92,96,\"')'\",true,\")\"],[10,1,10,8,110,0,\"expr\",false,\"print(m)\"],[10,1,10,5,101,103,\"SYMBOL_FUNCTION_CALL\",true,\"print\"],[10,1,10,5,103,110,\"expr\",false,\"print\"],[10,6,10,6,102,110,\"'('\",true,\"(\"],[10,7,10,7,104,106,\"SYMBOL\",true,\"m\"],[10,7,10,7,106,110,\"expr\",false,\"m\"],[10,8,10,8,105,110,\"')'\",true,\")\"],[12,1,14,20,158,0,\"expr\",false,\"data %>%\\n\\tggplot(aes(x = x, y = y)) +\\n\\tgeom_point()\"],[12,1,13,33,149,158,\"expr\",false,\"data %>%\\n\\tggplot(aes(x = x, y = y))\"],[12,1,12,4,116,118,\"SYMBOL\",true,\"data\"],[12,1,12,4,118,149,\"expr\",false,\"data\"],[12,6,12,8,117,149,\"SPECIAL\",true,\"%>%\"],[13,9,13,33,147,149,\"expr\",false,\"ggplot(aes(x = x, y = y))\"],[13,9,13,14,120,122,\"SYMBOL_FUNCTION_CALL\",true,\"ggplot\"],[13,9,13,14,122,147,\"expr\",false,\"ggplot\"],[13,15,13,15,121,147,\"'('\",true,\"(\"],[13,16,13,32,142,147,\"expr\",false,\"aes(x = x, y = y)\"],[13,16,13,18,123,125,\"SYMBOL_FUNCTION_CALL\",true,\"aes\"],[13,16,13,18,125,142,\"expr\",false,\"aes\"],[13,19,13,19,124,142,\"'('\",true,\"(\"],[13,20,13,20,126,142,\"SYMBOL_SUB\",true,\"x\"],[13,22,13,22,127,142,\"EQ_SUB\",true,\"=\"],[13,24,13,24,128,130,\"SYMBOL\",true,\"x\"],[13,24,13,24,130,142,\"expr\",false,\"x\"],[13,25,13,25,129,142,\"','\",true,\",\"],[13,27,13,27,134,142,\"SYMBOL_SUB\",true,\"y\"],[13,29,13,29,135,142,\"EQ_SUB\",true,\"=\"],[13,31,13,31,136,138,\"SYMBOL\",true,\"y\"],[13,31,13,31,138,142,\"expr\",false,\"y\"],[13,32,13,32,137,142,\"')'\",true,\")\"],[13,33,13,33,143,147,\"')'\",true,\")\"],[13,35,13,35,148,158,\"'+'\",true,\"+\"],[14,9,14,20,156,158,\"expr\",false,\"geom_point()\"],[14,9,14,18,151,153,\"SYMBOL_FUNCTION_CALL\",true,\"geom_point\"],[14,9,14,18,153,156,\"expr\",false,\"geom_point\"],[14,19,14,19,152,156,\"'('\",true,\"(\"],[14,20,14,20,154,156,\"')'\",true,\")\"],[16,1,16,22,184,0,\"expr\",false,\"plot(data2$x, data2$y)\"],[16,1,16,4,163,165,\"SYMBOL_FUNCTION_CALL\",true,\"plot\"],[16,1,16,4,165,184,\"expr\",false,\"plot\"],[16,5,16,5,164,184,\"'('\",true,\"(\"],[16,6,16,12,170,184,\"expr\",false,\"data2$x\"],[16,6,16,10,166,168,\"SYMBOL\",true,\"data2\"],[16,6,16,10,168,170,\"expr\",false,\"data2\"],[16,11,16,11,167,170,\"'$'\",true,\"$\"],[16,12,16,12,169,170,\"SYMBOL\",true,\"x\"],[16,13,16,13,171,184,\"','\",true,\",\"],[16,15,16,21,179,184,\"expr\",false,\"data2$y\"],[16,15,16,19,175,177,\"SYMBOL\",true,\"data2\"],[16,15,16,19,177,179,\"expr\",false,\"data2\"],[16,20,16,20,176,179,\"'$'\",true,\"$\"],[16,21,16,21,178,179,\"SYMBOL\",true,\"y\"],[16,22,16,22,180,184,\"')'\",true,\")\"],[17,1,17,24,209,0,\"expr\",false,\"points(data2$x, data2$y)\"],[17,1,17,6,188,190,\"SYMBOL_FUNCTION_CALL\",true,\"points\"],[17,1,17,6,190,209,\"expr\",false,\"points\"],[17,7,17,7,189,209,\"'('\",true,\"(\"],[17,8,17,14,195,209,\"expr\",false,\"data2$x\"],[17,8,17,12,191,193,\"SYMBOL\",true,\"data2\"],[17,8,17,12,193,195,\"expr\",false,\"data2\"],[17,13,17,13,192,195,\"'$'\",true,\"$\"],[17,14,17,14,194,195,\"SYMBOL\",true,\"x\"],[17,15,17,15,196,209,\"','\",true,\",\"],[17,17,17,23,204,209,\"expr\",false,\"data2$y\"],[17,17,17,21,200,202,\"SYMBOL\",true,\"data2\"],[17,17,17,21,202,204,\"expr\",false,\"data2\"],[17,22,17,22,201,204,\"'$'\",true,\"$\"],[17,23,17,23,203,204,\"SYMBOL\",true,\"y\"],[17,24,17,24,205,209,\"')'\",true,\")\"],[19,1,19,20,235,0,\"expr\",false,\"print(mean(data2$k))\"],[19,1,19,5,215,217,\"SYMBOL_FUNCTION_CALL\",true,\"print\"],[19,1,19,5,217,235,\"expr\",false,\"print\"],[19,6,19,6,216,235,\"'('\",true,\"(\"],[19,7,19,19,230,235,\"expr\",false,\"mean(data2$k)\"],[19,7,19,10,218,220,\"SYMBOL_FUNCTION_CALL\",true,\"mean\"],[19,7,19,10,220,230,\"expr\",false,\"mean\"],[19,11,19,11,219,230,\"'('\",true,\"(\"],[19,12,19,18,225,230,\"expr\",false,\"data2$k\"],[19,12,19,16,221,223,\"SYMBOL\",true,\"data2\"],[19,12,19,16,223,225,\"expr\",false,\"data2\"],[19,17,19,17,222,225,\"'$'\",true,\"$\"],[19,18,19,18,224,225,\"SYMBOL\",true,\"k\"],[19,19,19,19,226,230,\"')'\",true,\")\"],[19,20,19,20,231,235,\"')'\",true,\")\"]","filePath":"/tmp/tmp-3959186-xsI9V85nlupD-.R"}],".meta":{}},"normalize":{"ast":{"type":"RProject","files":[{"root":{"type":"RExpressionList","children":[{"type":"RFunctionCall","named":true,"location":[1,1,1,7],"lexeme":"library","functionName":{"type":"RSymbol","location":[1,1,1,7],"content":"library","lexeme":"library","info":{"fullRange":[1,1,1,15],"adToks":[],"id":0,"parent":3,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-3959186-xsI9V85nlupD-.R"}},"arguments":[{"type":"RArgument","location":[1,9,1,14],"lexeme":"ggplot","value":{"type":"RSymbol","location":[1,9,1,14],"content":"ggplot","lexeme":"ggplot","info":{"fullRange":[1,9,1,14],"adToks":[],"id":1,"parent":2,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-3959186-xsI9V85nlupD-.R"}},"info":{"fullRange":[1,9,1,14],"adToks":[],"id":2,"parent":3,"nest":0,"file":"/tmp/tmp-3959186-xsI9V85nlupD-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[1,1,1,15],"adToks":[],"id":3,"parent":90,"nest":0,"file":"/tmp/tmp-3959186-xsI9V85nlupD-.R","index":0,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[2,1,2,7],"lexeme":"library","functionName":{"type":"RSymbol","location":[2,1,2,7],"content":"library","lexeme":"library","info":{"fullRange":[2,1,2,14],"adToks":[],"id":4,"parent":7,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-3959186-xsI9V85nlupD-.R"}},"arguments":[{"type":"RArgument","location":[2,9,2,13],"lexeme":"dplyr","value":{"type":"RSymbol","location":[2,9,2,13],"content":"dplyr","lexeme":"dplyr","info":{"fullRange":[2,9,2,13],"adToks":[],"id":5,"parent":6,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-3959186-xsI9V85nlupD-.R"}},"info":{"fullRange":[2,9,2,13],"adToks":[],"id":6,"parent":7,"nest":0,"file":"/tmp/tmp-3959186-xsI9V85nlupD-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[2,1,2,14],"adToks":[],"id":7,"parent":90,"nest":0,"file":"/tmp/tmp-3959186-xsI9V85nlupD-.R","index":1,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[3,1,3,7],"lexeme":"library","functionName":{"type":"RSymbol","location":[3,1,3,7],"content":"library","lexeme":"library","info":{"fullRange":[3,1,3,14],"adToks":[],"id":8,"parent":11,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-3959186-xsI9V85nlupD-.R"}},"arguments":[{"type":"RArgument","location":[3,9,3,13],"lexeme":"readr","value":{"type":"RSymbol","location":[3,9,3,13],"content":"readr","lexeme":"readr","info":{"fullRange":[3,9,3,13],"adToks":[],"id":9,"parent":10,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-3959186-xsI9V85nlupD-.R"}},"info":{"fullRange":[3,9,3,13],"adToks":[],"id":10,"parent":11,"nest":0,"file":"/tmp/tmp-3959186-xsI9V85nlupD-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[3,1,3,14],"adToks":[],"id":11,"parent":90,"nest":0,"file":"/tmp/tmp-3959186-xsI9V85nlupD-.R","index":2,"role":"el-c"}},{"type":"RBinaryOp","location":[6,6,6,7],"lhs":{"type":"RSymbol","location":[6,1,6,4],"content":"data","lexeme":"data","info":{"fullRange":[6,1,6,4],"adToks":[],"id":12,"parent":17,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-3959186-xsI9V85nlupD-.R"}},"rhs":{"type":"RFunctionCall","named":true,"location":[6,9,6,16],"lexeme":"read_csv","functionName":{"type":"RSymbol","location":[6,9,6,16],"content":"read_csv","lexeme":"read_csv","info":{"fullRange":[6,9,6,28],"adToks":[],"id":13,"parent":16,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-3959186-xsI9V85nlupD-.R"}},"arguments":[{"type":"RArgument","location":[6,18,6,27],"lexeme":"'data.csv'","value":{"type":"RString","location":[6,18,6,27],"content":{"str":"data.csv","quotes":"'"},"lexeme":"'data.csv'","info":{"fullRange":[6,18,6,27],"adToks":[],"id":14,"parent":15,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-3959186-xsI9V85nlupD-.R"}},"info":{"fullRange":[6,18,6,27],"adToks":[],"id":15,"parent":16,"nest":0,"file":"/tmp/tmp-3959186-xsI9V85nlupD-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[6,9,6,28],"adToks":[],"id":16,"parent":17,"nest":0,"file":"/tmp/tmp-3959186-xsI9V85nlupD-.R","index":1,"role":"bin-r"}},"operator":"<-","lexeme":"<-","info":{"fullRange":[6,1,6,28],"adToks":[{"type":"RComment","location":[5,1,5,25],"lexeme":"# read data with read_csv","info":{"fullRange":[6,1,6,28],"adToks":[]}}],"id":17,"parent":90,"nest":0,"file":"/tmp/tmp-3959186-xsI9V85nlupD-.R","index":3,"role":"el-c"}},{"type":"RBinaryOp","location":[7,7,7,8],"lhs":{"type":"RSymbol","location":[7,1,7,5],"content":"data2","lexeme":"data2","info":{"fullRange":[7,1,7,5],"adToks":[],"id":18,"parent":23,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-3959186-xsI9V85nlupD-.R"}},"rhs":{"type":"RFunctionCall","named":true,"location":[7,10,7,17],"lexeme":"read_csv","functionName":{"type":"RSymbol","location":[7,10,7,17],"content":"read_csv","lexeme":"read_csv","info":{"fullRange":[7,10,7,30],"adToks":[],"id":19,"parent":22,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-3959186-xsI9V85nlupD-.R"}},"arguments":[{"type":"RArgument","location":[7,19,7,29],"lexeme":"'data2.csv'","value":{"type":"RString","location":[7,19,7,29],"content":{"str":"data2.csv","quotes":"'"},"lexeme":"'data2.csv'","info":{"fullRange":[7,19,7,29],"adToks":[],"id":20,"parent":21,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-3959186-xsI9V85nlupD-.R"}},"info":{"fullRange":[7,19,7,29],"adToks":[],"id":21,"parent":22,"nest":0,"file":"/tmp/tmp-3959186-xsI9V85nlupD-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[7,10,7,30],"adToks":[],"id":22,"parent":23,"nest":0,"file":"/tmp/tmp-3959186-xsI9V85nlupD-.R","index":1,"role":"bin-r"}},"operator":"<-","lexeme":"<-","info":{"fullRange":[7,1,7,30],"adToks":[],"id":23,"parent":90,"nest":0,"file":"/tmp/tmp-3959186-xsI9V85nlupD-.R","index":4,"role":"el-c"}},{"type":"RBinaryOp","location":[9,3,9,4],"lhs":{"type":"RSymbol","location":[9,1,9,1],"content":"m","lexeme":"m","info":{"fullRange":[9,1,9,1],"adToks":[],"id":24,"parent":32,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-3959186-xsI9V85nlupD-.R"}},"rhs":{"type":"RFunctionCall","named":true,"location":[9,6,9,9],"lexeme":"mean","functionName":{"type":"RSymbol","location":[9,6,9,9],"content":"mean","lexeme":"mean","info":{"fullRange":[9,6,9,17],"adToks":[],"id":25,"parent":31,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-3959186-xsI9V85nlupD-.R"}},"arguments":[{"type":"RArgument","location":[9,11,9,16],"lexeme":"data$x","value":{"type":"RAccess","location":[9,15,9,15],"lexeme":"$","accessed":{"type":"RSymbol","location":[9,11,9,14],"content":"data","lexeme":"data","info":{"fullRange":[9,11,9,14],"adToks":[],"id":26,"parent":29,"role":"acc","index":0,"nest":0,"file":"/tmp/tmp-3959186-xsI9V85nlupD-.R"}},"operator":"$","access":[{"type":"RArgument","location":[9,16,9,16],"lexeme":"x","value":{"type":"RSymbol","location":[9,16,9,16],"content":"x","lexeme":"x","info":{"fullRange":[9,16,9,16],"adToks":[],"id":27,"parent":28,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-3959186-xsI9V85nlupD-.R"}},"info":{"fullRange":[9,16,9,16],"adToks":[],"id":28,"parent":29,"nest":0,"file":"/tmp/tmp-3959186-xsI9V85nlupD-.R","index":1,"role":"idx-acc"}}],"info":{"fullRange":[9,11,9,16],"adToks":[],"id":29,"parent":30,"nest":0,"file":"/tmp/tmp-3959186-xsI9V85nlupD-.R","index":0,"role":"arg-v"}},"info":{"fullRange":[9,11,9,16],"adToks":[],"id":30,"parent":31,"nest":0,"file":"/tmp/tmp-3959186-xsI9V85nlupD-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[9,6,9,17],"adToks":[],"id":31,"parent":32,"nest":0,"file":"/tmp/tmp-3959186-xsI9V85nlupD-.R","index":1,"role":"bin-r"}},"operator":"<-","lexeme":"<-","info":{"fullRange":[9,1,9,17],"adToks":[],"id":32,"parent":90,"nest":0,"file":"/tmp/tmp-3959186-xsI9V85nlupD-.R","index":5,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[10,1,10,5],"lexeme":"print","functionName":{"type":"RSymbol","location":[10,1,10,5],"content":"print","lexeme":"print","info":{"fullRange":[10,1,10,8],"adToks":[],"id":33,"parent":36,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-3959186-xsI9V85nlupD-.R"}},"arguments":[{"type":"RArgument","location":[10,7,10,7],"lexeme":"m","value":{"type":"RSymbol","location":[10,7,10,7],"content":"m","lexeme":"m","info":{"fullRange":[10,7,10,7],"adToks":[],"id":34,"parent":35,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-3959186-xsI9V85nlupD-.R"}},"info":{"fullRange":[10,7,10,7],"adToks":[],"id":35,"parent":36,"nest":0,"file":"/tmp/tmp-3959186-xsI9V85nlupD-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[10,1,10,8],"adToks":[],"id":36,"parent":90,"nest":0,"file":"/tmp/tmp-3959186-xsI9V85nlupD-.R","index":6,"role":"el-c"}},{"type":"RBinaryOp","location":[13,35,13,35],"lhs":{"type":"RFunctionCall","named":true,"infixSpecial":true,"lexeme":"data %>%\n\tggplot(aes(x = x, y = y))","location":[12,6,12,8],"functionName":{"type":"RSymbol","location":[12,6,12,8],"lexeme":"%>%","content":"%>%","info":{"id":37,"parent":52,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-3959186-xsI9V85nlupD-.R"}},"arguments":[{"type":"RArgument","location":[12,1,12,4],"value":{"type":"RSymbol","location":[12,1,12,4],"content":"data","lexeme":"data","info":{"fullRange":[12,1,12,4],"adToks":[],"id":38,"parent":39,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-3959186-xsI9V85nlupD-.R"}},"lexeme":"data","info":{"id":39,"parent":52,"nest":0,"file":"/tmp/tmp-3959186-xsI9V85nlupD-.R","index":1,"role":"call-arg"}},{"type":"RArgument","location":[13,9,13,14],"value":{"type":"RFunctionCall","named":true,"location":[13,9,13,14],"lexeme":"ggplot","functionName":{"type":"RSymbol","location":[13,9,13,14],"content":"ggplot","lexeme":"ggplot","info":{"fullRange":[13,9,13,33],"adToks":[],"id":40,"parent":50,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-3959186-xsI9V85nlupD-.R"}},"arguments":[{"type":"RArgument","location":[13,16,13,32],"lexeme":"aes(x = x, y = y)","value":{"type":"RFunctionCall","named":true,"location":[13,16,13,18],"lexeme":"aes","functionName":{"type":"RSymbol","location":[13,16,13,18],"content":"aes","lexeme":"aes","info":{"fullRange":[13,16,13,32],"adToks":[],"id":41,"parent":48,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-3959186-xsI9V85nlupD-.R"}},"arguments":[{"type":"RArgument","location":[13,20,13,20],"lexeme":"x","name":{"type":"RSymbol","location":[13,20,13,20],"content":"x","lexeme":"x","info":{"fullRange":[13,20,13,20],"adToks":[],"id":42,"parent":44,"role":"arg-n","index":0,"nest":0,"file":"/tmp/tmp-3959186-xsI9V85nlupD-.R"}},"value":{"type":"RSymbol","location":[13,24,13,24],"content":"x","lexeme":"x","info":{"fullRange":[13,24,13,24],"adToks":[],"id":43,"parent":44,"role":"arg-v","index":1,"nest":0,"file":"/tmp/tmp-3959186-xsI9V85nlupD-.R"}},"info":{"fullRange":[13,20,13,20],"adToks":[],"id":44,"parent":48,"nest":0,"file":"/tmp/tmp-3959186-xsI9V85nlupD-.R","index":1,"role":"call-arg"}},{"type":"RArgument","location":[13,27,13,27],"lexeme":"y","name":{"type":"RSymbol","location":[13,27,13,27],"content":"y","lexeme":"y","info":{"fullRange":[13,27,13,27],"adToks":[],"id":45,"parent":47,"role":"arg-n","index":0,"nest":0,"file":"/tmp/tmp-3959186-xsI9V85nlupD-.R"}},"value":{"type":"RSymbol","location":[13,31,13,31],"content":"y","lexeme":"y","info":{"fullRange":[13,31,13,31],"adToks":[],"id":46,"parent":47,"role":"arg-v","index":1,"nest":0,"file":"/tmp/tmp-3959186-xsI9V85nlupD-.R"}},"info":{"fullRange":[13,27,13,27],"adToks":[],"id":47,"parent":48,"nest":0,"file":"/tmp/tmp-3959186-xsI9V85nlupD-.R","index":2,"role":"call-arg"}}],"info":{"fullRange":[13,16,13,32],"adToks":[],"id":48,"parent":49,"nest":0,"file":"/tmp/tmp-3959186-xsI9V85nlupD-.R","index":0,"role":"arg-v"}},"info":{"fullRange":[13,16,13,32],"adToks":[],"id":49,"parent":50,"nest":0,"file":"/tmp/tmp-3959186-xsI9V85nlupD-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[13,9,13,33],"adToks":[],"id":50,"parent":51,"nest":0,"file":"/tmp/tmp-3959186-xsI9V85nlupD-.R","index":0,"role":"arg-v"}},"lexeme":"ggplot","info":{"id":51,"parent":52,"nest":0,"file":"/tmp/tmp-3959186-xsI9V85nlupD-.R","index":2,"role":"call-arg"}}],"info":{"adToks":[],"id":52,"parent":55,"nest":0,"file":"/tmp/tmp-3959186-xsI9V85nlupD-.R","role":"bin-l"}},"rhs":{"type":"RFunctionCall","named":true,"location":[14,9,14,18],"lexeme":"geom_point","functionName":{"type":"RSymbol","location":[14,9,14,18],"content":"geom_point","lexeme":"geom_point","info":{"fullRange":[14,9,14,20],"adToks":[],"id":53,"parent":54,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-3959186-xsI9V85nlupD-.R"}},"arguments":[],"info":{"fullRange":[14,9,14,20],"adToks":[],"id":54,"parent":55,"nest":0,"file":"/tmp/tmp-3959186-xsI9V85nlupD-.R","index":1,"role":"bin-r"}},"operator":"+","lexeme":"+","info":{"fullRange":[12,1,14,20],"adToks":[],"id":55,"parent":90,"nest":0,"file":"/tmp/tmp-3959186-xsI9V85nlupD-.R","index":7,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[16,1,16,4],"lexeme":"plot","functionName":{"type":"RSymbol","location":[16,1,16,4],"content":"plot","lexeme":"plot","info":{"fullRange":[16,1,16,22],"adToks":[],"id":56,"parent":67,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-3959186-xsI9V85nlupD-.R"}},"arguments":[{"type":"RArgument","location":[16,6,16,12],"lexeme":"data2$x","value":{"type":"RAccess","location":[16,11,16,11],"lexeme":"$","accessed":{"t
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
