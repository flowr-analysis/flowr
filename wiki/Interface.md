_<span title="an overview of flowR's interface">Generated</span> from '[wiki-interface.ts](https://github.com/flowr-analysis/flowr/tree/main/src/documentation/wiki-interface.ts "src/documentation/wiki-interface.ts")' on 2026-12-25, 11:37:52 UTC (v2.17.23, R v4.6.2), do not edit directly._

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
{"type":"response-file-analysis","format":"json","id":"1","results":{"parse":{"files":[{"parsed":"[1,1,1,6,7,0,\"expr\",false,\"x <- 1\"],[1,1,1,1,1,3,\"SYMBOL\",true,\"x\"],[1,1,1,1,3,7,\"expr\",false,\"x\"],[1,3,1,4,2,7,\"LEFT_ASSIGN\",true,\"<-\"],[1,6,1,6,4,5,\"NUM_CONST\",true,\"1\"],[1,6,1,6,5,7,\"expr\",false,\"1\"],[2,1,2,5,16,0,\"expr\",false,\"x + 1\"],[2,1,2,1,10,12,\"SYMBOL\",true,\"x\"],[2,1,2,1,12,16,\"expr\",false,\"x\"],[2,3,2,3,11,16,\"'+'\",true,\"+\"],[2,5,2,5,13,14,\"NUM_CONST\",true,\"1\"],[2,5,2,5,14,16,\"expr\",false,\"1\"]","filePath":"/tmp/tmp-2745700-KJMeujg6546U-.R"}],".meta":{}},"normalize":{"ast":{"type":"RProject","files":[{"root":{"type":"RExpressionList","children":[{"type":"RBinaryOp","location":[1,3,1,4],"lhs":{"type":"RSymbol","location":[1,1,1,1],"content":"x","lexeme":"x","info":{"fullRange":[1,1,1,1],"adToks":[],"id":0,"parent":2,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-2745700-KJMeujg6546U-.R"}},"rhs":{"location":[1,6,1,6],"lexeme":"1","info":{"fullRange":[1,6,1,6],"adToks":[],"id":1,"parent":2,"role":"bin-r","index":1,"nest":0,"file":"/tmp/tmp-2745700-KJMeujg6546U-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,1,1,6],"adToks":[],"id":2,"parent":6,"nest":0,"file":"/tmp/tmp-2745700-KJMeujg6546U-.R","index":0,"role":"el-c"}},{"type":"RBinaryOp","location":[2,3,2,3],"lhs":{"type":"RSymbol","location":[2,1,2,1],"content":"x","lexeme":"x","info":{"fullRange":[2,1,2,1],"adToks":[],"id":3,"parent":5,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-2745700-KJMeujg6546U-.R"}},"rhs":{"location":[2,5,2,5],"lexeme":"1","info":{"fullRange":[2,5,2,5],"adToks":[],"id":4,"parent":5,"role":"bin-r","index":1,"nest":0,"file":"/tmp/tmp-2745700-KJMeujg6546U-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"operator":"+","lexeme":"+","info":{"fullRange":[2,1,2,5],"adToks":[],"id":5,"parent":6,"nest":0,"file":"/tmp/tmp-2745700-KJMeujg6546U-.R","index":1,"role":"el-c"}}],"info":{"adToks":[],"id":6,"nest":0,"file":"/tmp/tmp-2745700-KJMeujg6546U-.R","role":"root","index":0}},"filePath":"/tmp/tmp-2745700-KJMeujg6546U-.R"}],"info":{"id":7}},".meta":{}},"dataflow":{"unknownReferences":[],"in":[{"nodeId":2,"name":"<-","type":2},{"nodeId":5,"name":"+","type":2}],"out":[{"nodeId":0,"name":"x","type":4,"definedAt":2,"value":[1]}],"environment":{"level":0,"current":{"id":2179,"parent":"<BuiltInEnvironment>","memory":[["x",[{"nodeId":0,"name":"x","type":4,"definedAt":2,"value":[1]}]],["#sink:output",[{"nodeId":5,"name":"#sink:output","type":4,"definedAt":5,"cds":[]}]]],"globalEnv":true}},"graph":{"rootVertices":[1,0,2,3,4,5],"vertexInformation":[[1,{"tag":"value","id":1}],[0,{"tag":"vdef","id":0,"source":[1]}],[2,{"tag":"fcall","id":2,"name":"<-","onlyBuiltin":true,"args":[{"nodeId":0,"type":32},{"nodeId":1,"type":32}],"origin":["builtin:assign"]}],[3,{"tag":"use","id":3}],[4,{"tag":"value","id":4}],[5,{"tag":"fcall","id":5,"name":"+","onlyBuiltin":true,"args":[{"nodeId":3,"type":32},{"nodeId":4,"type":32}],"origin":["builtin:d"]}]],"edgeInformation":[[2,[[1,{"types":65}],[0,{"types":72}],["built-in:<-",{"types":5}],[3,{"types":4096}]]],[1,[[0,{"types":4096}]]],[0,[[2,{"types":4098}],[1,{"types":2}]]],[5,[[3,{"types":65}],[4,{"types":65}],["built-in:+",{"types":5}]]],[3,[[0,{"types":1}],[4,{"types":4096}]]],[4,[[5,{"types":4096}]]]],"_unknownSideEffects":[],"_ambientAccess":[[5,{"reads":["#options","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}]]},"entryPoint":2,"cfgEntry":1,"exitPoints":[{"type":0,"nodeId":5}],"hooks":[],".meta":{}}}}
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
[visualization with mermaid](https://mermaid.live/view#base64:eyJjb2RlIjoiZmxvd2NoYXJ0IFREXG4gICAgbjAoW1wiYFJTeW1ib2wgKDApXG4qKnVua25vd24qKmBcIl0pXG4gICAgbjEoW1wiYFJOdW1iZXIgKDEpXG4qKjAqKmBcIl0pXG4gICAgbjIoW1wiYFJCaW5hcnlPcCAoMilcbioqdW5rbm93biAjNjI7IDAqKmBcIl0pXG4gICAgbjYoW1wiYFJOdW1iZXIgKDYpXG4qKjIqKmBcIl0pXG4gICAgbjUoW1wiYFJTeW1ib2wgKDUpXG4qKngqKmBcIl0pXG4gICAgbjdbXCJgUkJpbmFyeU9wICg3KVxuKip4ICM2MDsjNDU7IDIqKmBcIl1cbiAgICBuOChbXCJgUkV4cHJlc3Npb25MaXN0ICg4KWBcIl0pXG4gICAgbjEyKFtcImBSTnVtYmVyICgxMilcbioqNSoqYFwiXSlcbiAgICBuMTEoW1wiYFJTeW1ib2wgKDExKVxuKip4KipgXCJdKVxuICAgIG4xM1tcImBSQmluYXJ5T3AgKDEzKVxuKip4ICM2MDsjNDU7IDUqKmBcIl1cbiAgICBuMTQoW1wiYFJFeHByZXNzaW9uTGlzdCAoMTQpYFwiXSlcbiAgICBuMTVbXCJgUklmVGhlbkVsc2UgKDE1KVxuKippZih1bmtub3duICM2MjsgMCkgIzEyMzsgeCAjNjA7IzQ1OyAyICMxMjU7IGVsc2UgIzEyMzsgeCAjNjA7IzQ1OyA1ICMxMjU7KipgXCJdXG4gICAgbjE2KFtcImBSU3ltYm9sICgxNilcbioqaSoqYFwiXSlcbiAgICBuMTcoW1wiYFJOdW1iZXIgKDE3KVxuKioxKipgXCJdKVxuICAgIG4xOChbXCJgUlN5bWJvbCAoMTgpXG4qKngqKmBcIl0pXG4gICAgbjE5KFtcImBSQmluYXJ5T3AgKDE5KVxuKioxIzU4O3gqKmBcIl0pXG4gICAgbjIzKFtcImBSU3ltYm9sICgyMylcbioqeCoqYFwiXSlcbiAgICBuMjVbXCJgUkZ1bmN0aW9uQ2FsbCAoMjUpXG4qKnByaW50KHgpKipgXCJdXG4gICAgbjI3KFtcImBSU3ltYm9sICgyNylcbioqaSoqYFwiXSlcbiAgICBuMjlbXCJgUkZ1bmN0aW9uQ2FsbCAoMjkpXG4qKnByaW50KGkpKipgXCJdXG4gICAgbjMwKFtcImBSRXhwcmVzc2lvbkxpc3QgKDMwKWBcIl0pXG4gICAgbjMxW1wiYFJGb3JMb29wICgzMSlcbioqZm9yKGkgaW4gMSM1ODt4KSAjMTIzOyBwcmludCh4KTsgcHJpbnQoaSkgIzEyNTsqKmBcIl1cbiAgICBuMiAtLi0+fFwiYnJhbmNoIG9uIHVua25vd24gIzYyOyAwICgyKSBpZiBUXCJ8IG42XG4gICAgbjIgLS4tPnxcImJyYW5jaCBvbiB1bmtub3duICM2MjsgMCAoMikgaWYgRlwifCBuMTJcbiAgICBuMCAtLT58XCJmbG93cyB0b1wifCBuMVxuICAgIG4xIC0tPnxcImZsb3dzIHRvXCJ8IG4yXG4gICAgbjcgLS0+fFwiZmxvd3MgdG9cInwgbjhcbiAgICBuNiAtLT58XCJmbG93cyB0b1wifCBuNVxuICAgIG41IC0tPnxcImZsb3dzIHRvXCJ8IG43XG4gICAgbjggLS0+fFwiZmxvd3MgdG9cInwgbjE1XG4gICAgbjE1IC0tPnxcImZsb3dzIHRvXCJ8IG4xN1xuICAgIG4xMyAtLT58XCJmbG93cyB0b1wifCBuMTRcbiAgICBuMTIgLS0+fFwiZmxvd3MgdG9cInwgbjExXG4gICAgbjExIC0tPnxcImZsb3dzIHRvXCJ8IG4xM1xuICAgIG4xNCAtLT58XCJmbG93cyB0b1wifCBuMTVcbiAgICBuMTkgLS0+fFwiZmxvd3MgdG9cInwgbjE2XG4gICAgbjE4IC0tPnxcImZsb3dzIHRvXCJ8IG4xOVxuICAgIG4xNyAtLT58XCJmbG93cyB0b1wifCBuMThcbiAgICBuMjUgLS0+fFwiZmxvd3MgdG9cInwgbjI3XG4gICAgbjIzIC0tPnxcImZsb3dzIHRvXCJ8IG4yNVxuICAgIG4yOSAtLT58XCJmbG93cyB0b1wifCBuMzBcbiAgICBuMjcgLS0+fFwiZmxvd3MgdG9cInwgbjI5XG4gICAgbjMwIC0tPnxcImZsb3dzIHRvXCJ8IG4xNlxuICAgIG4xNiAtLi0+fFwiYnJhbmNoIG9uIGkgKDE2KSBpZiBGXCJ8IG4zMVxuICAgIG4xNiAtLi0+fFwiYnJhbmNoIG9uIGkgKDE2KSBpZiBUXCJ8IG4yM1xuICAgIHN0eWxlIG4wIHN0cm9rZTpjeWFuLHN0cm9rZS13aWR0aDo2LjVweDsgICAgc3R5bGUgbjMxIHN0cm9rZTpncmVlbixzdHJva2Utd2lkdGg6Ni41cHg7IiwibWVybWFpZCI6IntcImF1dG9TeW5jXCI6dHJ1ZX0ifQ==).
			
_As the code is pretty long, we inhibit pretty printing and syntax highlighting (JSON, hiding built-in):_

```text
{"type":"response-file-analysis","format":"json","id":"1","cfg":{"graph":{"roots":[0,1,2,6,5,7,8,12,11,13,14,15,16,17,18,19,23,25,27,29,30,31],"vtxInfos":[[0,[2,0]],[1,[2,1]],[2,[2,2]],[6,[2,6]],[5,[2,5]],[7,[1,7]],[8,[2,8]],[12,[2,12]],[11,[2,11]],[13,[1,13]],[14,[2,14]],[15,[1,15]],[16,[2,16]],[17,[2,17]],[18,[2,18]],[19,[2,19]],[23,[2,23]],[25,[1,25]],[27,[2,27]],[29,[1,29]],[30,[2,30]],[31,[1,31]]],"bbChildren":[],"edgeInfos":[[2,[[6,{"id":15,"when":true}],[12,{"id":15,"when":false}]]],[0,[[1,0]]],[1,[[2,0]]],[7,[[8,0]]],[6,[[5,0]]],[5,[[7,0]]],[8,[[15,0]]],[15,[[17,0]]],[13,[[14,0]]],[12,[[11,0]]],[11,[[13,0]]],[14,[[15,0]]],[19,[[16,0]]],[18,[[19,0]]],[17,[[18,0]]],[25,[[27,0]]],[23,[[25,0]]],[29,[[30,0]]],[27,[[29,0]]],[30,[[16,0]]],[16,[[31,{"id":31,"when":false}],[23,{"id":31,"when":true}]]]],"mayHaveBasicBlocks":false},"entryPoints":[0],"exitPoints":[31],"returns":[],"breaks":[],"nexts":[]},"results":{"parse":{"files":[{"parsed":"[1,1,1,42,38,0,\"expr\",false,\"if(unknown > 0) { x <- 2 } else { x <- 5 }\"],[1,1,1,2,1,38,\"IF\",true,\"if\"],[1,3,1,3,2,38,\"'('\",true,\"(\"],[1,4,1,14,9,38,\"expr\",false,\"unknown > 0\"],[1,4,1,10,3,5,\"SYMBOL\",true,\"unknown\"],[1,4,1,10,5,9,\"expr\",false,\"unknown\"],[1,12,1,12,4,9,\"GT\",true,\">\"],[1,14,1,14,6,7,\"NUM_CONST\",true,\"0\"],[1,14,1,14,7,9,\"expr\",false,\"0\"],[1,15,1,15,8,38,\"')'\",true,\")\"],[1,17,1,26,22,38,\"expr\",false,\"{ x <- 2 }\"],[1,17,1,17,12,22,\"'{'\",true,\"{\"],[1,19,1,24,19,22,\"expr\",false,\"x <- 2\"],[1,19,1,19,13,15,\"SYMBOL\",true,\"x\"],[1,19,1,19,15,19,\"expr\",false,\"x\"],[1,21,1,22,14,19,\"LEFT_ASSIGN\",true,\"<-\"],[1,24,1,24,16,17,\"NUM_CONST\",true,\"2\"],[1,24,1,24,17,19,\"expr\",false,\"2\"],[1,26,1,26,18,22,\"'}'\",true,\"}\"],[1,28,1,31,23,38,\"ELSE\",true,\"else\"],[1,33,1,42,35,38,\"expr\",false,\"{ x <- 5 }\"],[1,33,1,33,25,35,\"'{'\",true,\"{\"],[1,35,1,40,32,35,\"expr\",false,\"x <- 5\"],[1,35,1,35,26,28,\"SYMBOL\",true,\"x\"],[1,35,1,35,28,32,\"expr\",false,\"x\"],[1,37,1,38,27,32,\"LEFT_ASSIGN\",true,\"<-\"],[1,40,1,40,29,30,\"NUM_CONST\",true,\"5\"],[1,40,1,40,30,32,\"expr\",false,\"5\"],[1,42,1,42,31,35,\"'}'\",true,\"}\"],[2,1,2,36,84,0,\"expr\",false,\"for(i in 1:x) { print(x); print(i) }\"],[2,1,2,3,41,84,\"FOR\",true,\"for\"],[2,4,2,13,53,84,\"forcond\",false,\"(i in 1:x)\"],[2,4,2,4,42,53,\"'('\",true,\"(\"],[2,5,2,5,43,53,\"SYMBOL\",true,\"i\"],[2,7,2,8,44,53,\"IN\",true,\"in\"],[2,10,2,12,51,53,\"expr\",false,\"1:x\"],[2,10,2,10,45,46,\"NUM_CONST\",true,\"1\"],[2,10,2,10,46,51,\"expr\",false,\"1\"],[2,11,2,11,47,51,\"':'\",true,\":\"],[2,12,2,12,48,50,\"SYMBOL\",true,\"x\"],[2,12,2,12,50,51,\"expr\",false,\"x\"],[2,13,2,13,49,53,\"')'\",true,\")\"],[2,15,2,36,81,84,\"expr\",false,\"{ print(x); print(i) }\"],[2,15,2,15,54,81,\"'{'\",true,\"{\"],[2,17,2,24,64,81,\"expr\",false,\"print(x)\"],[2,17,2,21,55,57,\"SYMBOL_FUNCTION_CALL\",true,\"print\"],[2,17,2,21,57,64,\"expr\",false,\"print\"],[2,22,2,22,56,64,\"'('\",true,\"(\"],[2,23,2,23,58,60,\"SYMBOL\",true,\"x\"],[2,23,2,23,60,64,\"expr\",false,\"x\"],[2,24,2,24,59,64,\"')'\",true,\")\"],[2,25,2,25,65,81,\"';'\",true,\";\"],[2,27,2,34,77,81,\"expr\",false,\"print(i)\"],[2,27,2,31,68,70,\"SYMBOL_FUNCTION_CALL\",true,\"print\"],[2,27,2,31,70,77,\"expr\",false,\"print\"],[2,32,2,32,69,77,\"'('\",true,\"(\"],[2,33,2,33,71,73,\"SYMBOL\",true,\"i\"],[2,33,2,33,73,77,\"expr\",false,\"i\"],[2,34,2,34,72,77,\"')'\",true,\")\"],[2,36,2,36,78,81,\"'}'\",true,\"}\"]","filePath":"/tmp/tmp-2745700-4Z1KDuOuF2gT-.R"}],".meta":{}},"normalize":{"ast":{"type":"RProject","files":[{"root":{"type":"RExpressionList","children":[{"type":"RIfThenElse","condition":{"type":"RBinaryOp","location":[1,12,1,12],"lhs":{"type":"RSymbol","location":[1,4,1,10],"content":"unknown","lexeme":"unknown","info":{"fullRange":[1,4,1,10],"adToks":[],"id":0,"parent":2,"role":"bin-l","index":0,"nest":1,"file":"/tmp/tmp-2745700-4Z1KDuOuF2gT-.R"}},"rhs":{"location":[1,14,1,14],"lexeme":"0","info":{"fullRange":[1,14,1,14],"adToks":[],"id":1,"parent":2,"role":"bin-r","index":1,"nest":1,"file":"/tmp/tmp-2745700-4Z1KDuOuF2gT-.R"},"type":"RNumber","content":{"num":0,"complexNumber":false,"markedAsInt":false}},"operator":">","lexeme":">","info":{"fullRange":[1,4,1,14],"adToks":[],"id":2,"parent":15,"nest":1,"file":"/tmp/tmp-2745700-4Z1KDuOuF2gT-.R","role":"if-c"}},"then":{"type":"RExpressionList","children":[{"type":"RBinaryOp","location":[1,21,1,22],"lhs":{"type":"RSymbol","location":[1,19,1,19],"content":"x","lexeme":"x","info":{"fullRange":[1,19,1,19],"adToks":[],"id":5,"parent":7,"role":"bin-l","index":0,"nest":1,"file":"/tmp/tmp-2745700-4Z1KDuOuF2gT-.R"}},"rhs":{"location":[1,24,1,24],"lexeme":"2","info":{"fullRange":[1,24,1,24],"adToks":[],"id":6,"parent":7,"role":"bin-r","index":1,"nest":1,"file":"/tmp/tmp-2745700-4Z1KDuOuF2gT-.R"},"type":"RNumber","content":{"num":2,"complexNumber":false,"markedAsInt":false}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,19,1,24],"adToks":[],"id":7,"parent":8,"nest":1,"file":"/tmp/tmp-2745700-4Z1KDuOuF2gT-.R","index":0,"role":"el-c"}}],"grouping":[{"type":"RSymbol","location":[1,17,1,17],"content":"{","lexeme":"{","info":{"fullRange":[1,17,1,26],"adToks":[],"id":3,"parent":8,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-2745700-4Z1KDuOuF2gT-.R"}},{"type":"RSymbol","location":[1,26,1,26],"content":"}","lexeme":"}","info":{"fullRange":[1,17,1,26],"adToks":[],"id":4,"parent":8,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-2745700-4Z1KDuOuF2gT-.R"}}],"info":{"adToks":[],"id":8,"parent":15,"nest":1,"file":"/tmp/tmp-2745700-4Z1KDuOuF2gT-.R","index":1,"role":"if-then"}},"location":[1,1,1,2],"lexeme":"if","info":{"fullRange":[1,1,1,42],"adToks":[],"id":15,"parent":32,"nest":1,"file":"/tmp/tmp-2745700-4Z1KDuOuF2gT-.R","index":0,"role":"el-c"},"otherwise":{"type":"RExpressionList","children":[{"type":"RBinaryOp","location":[1,37,1,38],"lhs":{"type":"RSymbol","location":[1,35,1,35],"content":"x","lexeme":"x","info":{"fullRange":[1,35,1,35],"adToks":[],"id":11,"parent":13,"role":"bin-l","index":0,"nest":1,"file":"/tmp/tmp-2745700-4Z1KDuOuF2gT-.R"}},"rhs":{"location":[1,40,1,40],"lexeme":"5","info":{"fullRange":[1,40,1,40],"adToks":[],"id":12,"parent":13,"role":"bin-r","index":1,"nest":1,"file":"/tmp/tmp-2745700-4Z1KDuOuF2gT-.R"},"type":"RNumber","content":{"num":5,"complexNumber":false,"markedAsInt":false}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,35,1,40],"adToks":[],"id":13,"parent":14,"nest":1,"file":"/tmp/tmp-2745700-4Z1KDuOuF2gT-.R","index":0,"role":"el-c"}}],"grouping":[{"type":"RSymbol","location":[1,33,1,33],"content":"{","lexeme":"{","info":{"fullRange":[1,33,1,42],"adToks":[],"id":9,"parent":14,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-2745700-4Z1KDuOuF2gT-.R"}},{"type":"RSymbol","location":[1,42,1,42],"content":"}","lexeme":"}","info":{"fullRange":[1,33,1,42],"adToks":[],"id":10,"parent":14,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-2745700-4Z1KDuOuF2gT-.R"}}],"info":{"adToks":[],"id":14,"parent":15,"nest":1,"file":"/tmp/tmp-2745700-4Z1KDuOuF2gT-.R","index":2,"role":"if-other"}}},{"type":"RForLoop","variable":{"type":"RSymbol","location":[2,5,2,5],"content":"i","lexeme":"i","info":{"adToks":[],"id":16,"parent":31,"role":"for-var","index":0,"nest":1,"file":"/tmp/tmp-2745700-4Z1KDuOuF2gT-.R"}},"vector":{"type":"RBinaryOp","location":[2,11,2,11],"lhs":{"location":[2,10,2,10],"lexeme":"1","info":{"fullRange":[2,10,2,10],"adToks":[],"id":17,"parent":19,"role":"bin-l","index":0,"nest":1,"file":"/tmp/tmp-2745700-4Z1KDuOuF2gT-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"rhs":{"type":"RSymbol","location":[2,12,2,12],"content":"x","lexeme":"x","info":{"fullRange":[2,12,2,12],"adToks":[],"id":18,"parent":19,"role":"bin-r","index":1,"nest":1,"file":"/tmp/tmp-2745700-4Z1KDuOuF2gT-.R"}},"operator":":","lexeme":":","info":{"fullRange":[2,10,2,12],"adToks":[],"id":19,"parent":31,"nest":1,"file":"/tmp/tmp-2745700-4Z1KDuOuF2gT-.R","index":1,"role":"for-vec"}},"body":{"type":"RExpressionList","children":[{"type":"RFunctionCall","named":true,"location":[2,17,2,21],"lexeme":"print","functionName":{"type":"RSymbol","location":[2,17,2,21],"content":"print","lexeme":"print","info":{"fullRange":[2,17,2,24],"adToks":[],"id":22,"parent":25,"role":"call-name","index":0,"nest":1,"file":"/tmp/tmp-2745700-4Z1KDuOuF2gT-.R"}},"arguments":[{"type":"RArgument","location":[2,23,2,23],"lexeme":"x","value":{"type":"RSymbol","location":[2,23,2,23],"content":"x","lexeme":"x","info":{"fullRange":[2,23,2,23],"adToks":[],"id":23,"parent":24,"role":"arg-v","index":0,"nest":1,"file":"/tmp/tmp-2745700-4Z1KDuOuF2gT-.R"}},"info":{"fullRange":[2,23,2,23],"adToks":[],"id":24,"parent":25,"nest":1,"file":"/tmp/tmp-2745700-4Z1KDuOuF2gT-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[2,17,2,24],"adToks":[],"id":25,"parent":30,"nest":1,"file":"/tmp/tmp-2745700-4Z1KDuOuF2gT-.R","index":0,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[2,27,2,31],"lexeme":"print","functionName":{"type":"RSymbol","location":[2,27,2,31],"content":"print","lexeme":"print","info":{"fullRange":[2,27,2,34],"adToks":[],"id":26,"parent":29,"role":"call-name","index":0,"nest":1,"file":"/tmp/tmp-2745700-4Z1KDuOuF2gT-.R"}},"arguments":[{"type":"RArgument","location":[2,33,2,33],"lexeme":"i","value":{"type":"RSymbol","location":[2,33,2,33],"content":"i","lexeme":"i","info":{"fullRange":[2,33,2,33],"adToks":[],"id":27,"parent":28,"role":"arg-v","index":0,"nest":1,"file":"/tmp/tmp-2745700-4Z1KDuOuF2gT-.R"}},"info":{"fullRange":[2,33,2,33],"adToks":[],"id":28,"parent":29,"nest":1,"file":"/tmp/tmp-2745700-4Z1KDuOuF2gT-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[2,27,2,34],"adToks":[],"id":29,"parent":30,"nest":1,"file":"/tmp/tmp-2745700-4Z1KDuOuF2gT-.R","index":1,"role":"el-c"}}],"grouping":[{"type":"RSymbol","location":[2,15,2,15],"content":"{","lexeme":"{","info":{"fullRange":[2,15,2,36],"adToks":[],"id":20,"parent":30,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-2745700-4Z1KDuOuF2gT-.R"}},{"type":"RSymbol","location":[2,36,2,36],"content":"}","lexeme":"}","info":{"fullRange":[2,15,2,36],"adToks":[],"id":21,"parent":30,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-2745700-4Z1KDuOuF2gT-.R"}}],"info":{"adToks":[],"id":30,"parent":31,"nest":1,"file":"/tmp/tmp-2745700-4Z1KDuOuF2gT-.R","index":2,"role":"for-b"}},"lexeme":"for","info":{"fullRange":[2,1,2,36],"adToks":[],"id":31,"parent":32,"nest":1,"file":"/tmp/tmp-2745700-4Z1KDuOuF2gT-.R","index":1,"role":"el-c"},"location":[2,1,2,3]}],"info":{"adToks":[],"id":32,"nest":0,"file":"/tmp/tmp-2745700-4Z1KDuOuF2gT-.R","role":"root","index":0}},"filePath":"/tmp/tmp-2745700-4Z1KDuOuF2gT-.R"}],"info":{"id":33}},".meta":{}},"dataflow":{"unknownReferences":[],"in":[{"nodeId":15,"name":"if","type":2},{"nodeId":0,"name":"unknown","type":1024},{"nodeId":2,"name":">","type":2},{"nodeId":7,"name":"<-","cds":[{"id":15,"when":true}],"type":2},{"nodeId":8,"name":"{","cds":[{"id":15,"when":true}],"type":2},{"nodeId":13,"name":"<-","cds":[{"id":15,"when":false}],"type":2},{"nodeId":14,"name":"{","cds":[{"id":15,"when":false}],"type":2},{"nodeId":31,"name":"for","type":2},{"nodeId":19,"name":":","type":2},{"nodeId":25,"name":"print","type":2},{"nodeId":29,"name":"print","type":2}],"out":[{"nodeId":5,"name":"x","type":4,"definedAt":7,"cds":[{"id":15,"when":true}],"value":[6]},{"nodeId":11,"name":"x","type":4,"definedAt":13,"cds":[{"id":15,"when":false}],"value":[12]},{"nodeId":16,"name":"i","type":1}],"environment":{"level":0,"current":{"id":2209,"parent":"<BuiltInEnvironment>","memory":[["x",[{"nodeId":5,"name":"x","type":4,"definedAt":7,"cds":[{"id":15,"when":true}],"value":[6]},{"nodeId":11,"name":"x","type":4,"definedAt":13,"cds":[{"id":15,"when":false}],"value":[12]}]],["#sink:output",[{"nodeId":15,"name":"#sink:output","type":4,"definedAt":15,"cds":[]},{"nodeId":25,"name":"#sink:output","type":4,"definedAt":25,"cds":[]},{"nodeId":29,"name":"#sink:output","type":4,"definedAt":29,"cds":[]}]],["i",[{"nodeId":16,"name":"i","type":1,"definedAt":31,"value":[19],"iterated":true}]]],"globalEnv":true}},"graph":{"rootVertices":[0,1,2,6,5,7,8,12,11,13,14,15,16,17,18,19,23,25,27,29,30,31],"vertexInformation":[[0,{"tag":"use","id":0}],[1,{"tag":"value","id":1}],[2,{"tag":"fcall","id":2,"name":">","onlyBuiltin":true,"args":[{"nodeId":0,"type":32},{"nodeId":1,"type":32}],"origin":["builtin:d"]}],[6,{"tag":"value","id":6}],[5,{"tag":"vdef","id":5,"cds":[{"id":15,"when":true}],"source":[6]}],[7,{"tag":"fcall","id":7,"name":"<-","onlyBuiltin":true,"cds":[{"id":15,"when":true}],"args":[{"nodeId":5,"type":32},{"nodeId":6,"type":32}],"origin":["builtin:assign"]}],[8,{"tag":"fcall","id":8,"name":"{","onlyBuiltin":true,"cds":[{"id":15,"when":true}],"args":[{"nodeId":7,"type":32}],"origin":["builtin:el"]}],[12,{"tag":"value","id":12}],[11,{"tag":"vdef","id":11,"cds":[{"id":15,"when":false}],"source":[12]}],[13,{"tag":"fcall","id":13,"name":"<-","onlyBuiltin":true,"cds":[{"id":15,"when":false}],"args":[{"nodeId":11,"type":32},{"nodeId":12,"type":32}],"origin":["builtin:assign"]}],[14,{"tag":"fcall","id":14,"name":"{","onlyBuiltin":true,"cds":[{"id":15,"when":false}],"args":[{"nodeId":13,"type":32}],"origin":["builtin:el"]}],[15,{"tag":"fcall","id":15,"name":"if","onlyBuiltin":true,"args":[{"nodeId":2,"type":32},{"nodeId":8,"type":32},{"nodeId":14,"type":32}],"origin":["builtin:ite"]}],[16,{"tag":"vdef","id":16,"source":[19]}],[17,{"tag":"value","id":17}],[18,{"tag":"use","id":18}],[19,{"tag":"fcall","id":19,"name":":","onlyBuiltin":true,"args":[{"nodeId":17,"type":32},{"nodeId":18,"type":32}],"origin":["builtin:d"]}],[23,{"tag":"use","id":23,"cds":[{"id":31,"when":true}]}],[25,{"tag":"fcall","id":25,"name":"print","onlyBuiltin":true,"cds":[{"id":31,"when":true}],"args":[{"nodeId":23,"type":32}],"origin":["builtin:d"]}],[27,{"tag":"use","id":27,"cds":[{"id":31,"when":true}]}],[29,{"tag":"fcall","id":29,"name":"print","onlyBuiltin":true,"cds":[{"id":31,"when":true}],"args":[{"nodeId":27,"type":32}],"origin":["builtin:d"]}],[30,{"tag":"fcall","id":30,"name":"{","onlyBuiltin":true,"cds":[{"id":31,"when":true}],"args":[{"nodeId":25,"type":32},{"nodeId":29,"type":32}],"origin":["builtin:el"]}],[31,{"tag":"fcall","id":31,"name":"for","onlyBuiltin":true,"args":[{"nodeId":16,"type":32},{"nodeId":19,"type":32},{"nodeId":30,"type":32}],"origin":["builtin:fl"]}]],"edgeInformation":[[2,[[0,{"types":65}],[1,{"types":65}],[6,{"types":8192,"cd":{"id":15,"when":true}}],[12,{"types":8192,"cd":{"id":15,"when":false}}],["built-in:>",{"types":5}]]],[0,[[1,{"types":4096}]]],[1,[[2,{"types":4096}]]],[7,[[6,{"types":65}],[5,{"types":72}],["built-in:<-",{"types":5}],[8,{"types":4096}]]],[6,[[5,{"types":4096}]]],[5,[[7,{"types":4098}],[6,{"types":2}]]],[8,[[7,{"types":72}],["built-in:{",{"types":5}],[15,{"types":4096}]]],[15,[[8,{"types":72}],[14,{"types":72}],[2,{"types":65}],["built-in:if",{"types":5}],[17,{"types":4096}]]],[13,[[12,{"types":65}],[11,{"types":72}],["built-in:<-",{"types":5}],[14,{"types":4096}]]],[12,[[11,{"types":4096}]]],[11,[[13,{"types":4098}],[12,{"types":2}]]],[14,[[13,{"types":72}],["built-in:{",{"types":5}],[15,{"types":4096}]]],[19,[[17,{"types":65}],[18,{"types":65}],[16,{"types":4096}],["built-in::",{"types":5}]]],[18,[[5,{"types":1}],[11,{"types":1}],[19,{"types":4096}]]],[17,[[18,{"types":4096}]]],[25,[[23,{"types":73}],["built-in:print",{"types":5}],[27,{"types":4096}]]],[23,[[5,{"types":1}],[11,{"types":1}],[25,{"types":4096}]]],[29,[[27,{"types":73}],["built-in:print",{"types":5}],[30,{"types":4096}]]],[27,[[16,{"types":1}],[29,{"types":4096}]]],[30,[[25,{"types":64}],[29,{"types":72}],["built-in:{",{"types":5}],[16,{"types":4096}]]],[16,[[19,{"types":2}],[31,{"types":8194,"cd":{"id":31,"when":false}}],[23,{"types":8192,"cd":{"id":31,"when":true}}]]],[31,[[16,{"types":64}],[19,{"types":65}],[30,{"types":320}],["built-in:for",{"types":5}]]]],"_unknownSideEffects":[],"_ambientAccess":[[15,{"reads":["#options","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}],[25,{"reads":["#option:digits","#option:width","#option:max.print","#option:digits.secs","#option:useFancyQuotes","#option:scipen","#option:OutDec","#option:*","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}],[29,{"reads":["#options","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}]]},"entryPoint":15,"cfgEntry":0,"exitPoints":[{"type":0,"nodeId":31}],"hooks":[],".meta":{}}}}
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
{"type":"response-file-analysis","format":"compact","id":"1","cfg":"ᯡ࡙䂼ࢀܠ墠⹰ₛ⨢灓䤦栱䀭&℡ᤨ೨‶™堥樲Wؠ㰤䠧〬檧ᅎŢ尵礻ᬅᜲ╌⋈夥峴獊嗳䧊彬⢳ʰfጡ䊐Ōlဢ䲙獑җ㘱瞠傱▊祵ᄨ咸䕍ᖳ䮦嗵㢔ᤉ㛎άᜀג䀢㰠ተ噧0䨫րٔᓺ僪ö⅞ᐭ䬱怫熆㢀⃒*呋བ༲⻱拐挗笧䉬ᙇؠᗢϧ玑ᥙℋ⹌ṧܴ眱䋴  ","results":"ᯡࠣ䄬Ԁ朥ᢠ⹰ڀ■㚑䤦檲ⲐŒ≎ĸó⻀ᬵǸ吠拀ຨ㠠禥Ꮚᐰᨀ㢦瀠‣怫₱⧠ᝪ劭᫺⨡䲂ƴŔƄ¤ȄȠ峀˙憮牲凃㮓✾㸢䉧溔㤦⫋㗈L⨠ጳ౬怪ဣࠠ吡稠䄽ຠበเβ嫹籡㉮唦㴵᱀૦ᗨˈ඲â፼仂⃎晀吮㥳䰚呕睎⽟аⱊᔁ甥⏈兕ਦᬧ䲛敔Ⲱͳ敫玱畖Դ㎿Ⲏ㔊瀍吮❔ٕ垤柺㹃㻲䒦椾†犍倅㦩嬻䛈声←厯⩔ⵖ䏁᭸崹䰸㥍憅䱩玭፿ᯄ偬ₔଠH₶\"晠ȉᘠ᛬φᥒѱ䔩⪬ଥ䆱†ᶠເθBQ䀤哑Ԡ㮼ু䠠㨩␠̛ᑀ⋞䮢ⰰሴӑ儔娯䨵ေ⫕⫀䂜䀾攧厤㐠؀䍀 ة㐊⁫)猡嵀Ӕ䪢洠ᖼَ篍ኖޥã宗式笣㈤嬳ැᠺ஋独㐷呫୉䱑ԣ䄙ԏ债م〈崣穬〱ᆥ嫥੾㵼↢㕈⇈慉᱊㝸暔㾝ဢ᫺ᢖ珝瀆砷ڡ喫秫૒侩涾อ喱层⓲䋺㺴ۡ䂀ከᓶ盈⸭∬≅㚠᫴㷠㖈⤱΃䂈ෛ䶋☹げ൘䴹ཛⴳⱠ硄%禌ʸØ歨᥆⦦妖⧫㥾⡊䕩ⵉ攥ⳉ啋∡‱搈㭎梋᝞慳桁濚ཤȠ⠳柩伫斘潛摈ᾆῳί戙㼿栛⡠᥹礴攱⣙携⃞⯫㤘Ლ္Ყட欺぀泩ザ⛨㥎⏫禁⹉╹⽉ᔵ⥥厚殰氹朡′槛ė⟩峄̈́㝦▣㡷ἆ㳤ଓ氰उₗ扢券঳擄Զⶋ⮊͈ū浒ୁ瞎Μ嬤礓漊⾋殛漵滂䔋⌙彯枡⒰᭄粦Έ僤ႇ䂮ᲇ಼ẇ烋ᑦ泲ᄄ㒤῅ᓞ嗠〹و⣊䜮ჹᭈ˹宋❥᝾殡㹣䧁ܺᙛ厕奘杙惛梾枠ນ仛㲴凧ཽ囥Η刢侒媣礊呄ỻ䛘ᬑᳵ筶墣㒖嬔橹勅₸ᐕ祭Ᏽ㫝ᚦಬᣪۓឦⳢᎄ䤛ṧ勊ᚖ䁝僤ຨ⣒壢廦㤎ᯤ⪠㡄὚㑑䓆奆惟渲憴漭䃤㛆㳲嚯㔋⯆僾咆ボ㮤Ⲣᶇࣛᙦᴋⴄ㍐嵘㳏ὄ糰ࠇ椠嶉ːȵ疣㤶㚋⬷挂ࢷኴ暶⣬刄犨刣㘢呵䡟㩶娟啴㨀ビ㧐㯬嬞㒣懢Ǵ明南儞壏ㄜ㋎䜂㇎⛩㵔擱㙡急哖ⴿ晴給兆掿堚㫹㺭厰V㐅㉕ਕㅗ䣰᳅䡄挸凉㋣䧘湩⤼㊅䁁偮嗑剮㗕⥼䐚璢ᢒ㗈畝⪹ള⚋羒㱠⤨ʠ㬹␈汞⼙洹⟨╘ʠ㳊晋捨㩴歛⼦㉟棅礨Ӭ╶塎䋰嚭勺㠓纘㠞⚄໠ᜈᚣ⦍۠卞Π搯⌸ଚ≣嚨ࡍ災ư姸ᓕ倠ᯐ䇸଄⢕⛔⫪ↈظ粻⥾䪹恉ڷ㩓਻ʠ㥂䳀ఙ暢၂غᎫ׏೶主Ӡ䬬䫑ߩ⑉Ʊᩋ㕝ᏺῃ恼Ġ'炸㐻䅇 ᳶ䁢⚡ᒗቧ⑬䂺∡梫㟬琠㻀ऍ⤪¥آኡ䊚Ꮣႁ٦峠㻘ৃ橕䂢و⁧٤⊠橞Ӫ凬墺˨⢌ᨣࡈ犠ຯ㩪擐渷攉ἣ⎴ၸ\"㤈ዳ䦬⛟డ䂛◨2割ᆡگ䤰ᢢ社僫㵫悍੄槩琨ǈ忮䈪᪅䅸䭩椕┩ℇ冋⢃䙑絬㢦䚅䝸尨渾፠䜾䘠煎䂪♫籦䖐᜴吪ƀ⪪ঐİጴᅎ㬄㕒⛄繫算⌑粷|⟹ম ᇪ⍋ὅ潚䜜俵ศⱴ厁犈๼恈壨࣒ᔧㄪᱎࡕ⁥䡼䖶戵ᣟ䏑☣↟୏┶檊䢠₁抖䛄ナā≣⁒❐斠䡫הप勭䅁ỻᗹ≸䁑Ķ␤塲掞┵㒟ᠪ్絠ᐴ歂ᒑ㉋禋扄孢䂄ъ曲⩠ᆩ㠽杺╃乔䨔䕵Պ岭櫓⪭ᦊ䁅夡ᤠ~⏋⪭Ⰼဥ䃆䥜᪽䪝ྲྀ溋垔柊એ⣎㉳䲴吸㓑㘌㻲ᵔ熀⍉炨Дᰬ㇢全拔㡅Ⱖ⭔圢疓牐⭡㭧愰咪䓂欣⎩㖍垶勊ዎ敵ᵿ甦删䛃m㷱䶒咲䙳㫡⧕瓊Í周᷋學⯷⤧२௎殒僀懲Ė奸祮㮕ⷶ㒐㞚紋竾柵櫵嵵䈻咺䏵᱔⥵ᘮ絁䀩ـ๺ⴲउ⋒䣹㊱怤䎎氏⪾⺼䣭౤䑊〤⫓ㅦਭо硋曀ⶵཤ⴪填䓛⨉㸴॥㓂淃⋆濥竵ט傤㫇孋Ⓑ佣塦嘎䛚⢅♶狻䛪᳋䫖䞵㋗娡䚉㼑⼣峰Ր㈫炜ન碶喟㝺盋ğ⽙盼㘙ᡆ嗄⚋⢔番甦㏌ắ⹝᷻璟⯋篛狴氖ȸ㖱昊䜜憭㋀琰ºῚǒ啕夐ຆ簎曎᪵幘ⷥ劍䦴欰湬㞈䷶悺㜙憍嵙ᐃ升㺏尜慯㖈ⲷ㡾䧺ჳ槼⤋尋婩㮴涗瓪⼔ᚻ溤巫⧸㏄㌵撈ᣕ㜗潤䉞琍ᙗ椝⿳效ఛ翈㲠搯᳸෸᥼嬴ഃ廝㑒ർ〢ൠ཭⃯೪弼秼ḍ摗՘㡇⣝੢欷儞༾℺䘆滁捓±噡ᒖ䙰楗᥽࿒杌浟⚃⾏攮㗷Ύ㨬曧䱁稻秋ⶫᱚᶦ咷巗㝍ₖ歶⻺⍀㪮ᕳ祔㵅㐋媟皂渼侉」祹ᨃ孓䶶㲶㶆䧎曳ゖ᳧೙僻㨗夙繒ⷾ㐮徚᚞笖̂༥忽槖梫Ὗ⟢㌶䴉㪱玿崡䳮穸⼐㲧嗲៥㪮ऐ噘䁖戚俣冸揣嫝⫗㴯岸俉机琔勫ⷕ咀瘖ᴣ䐡ᔺ䀺原ᮀ繴Ӵ⹍樿䷂⵻汓宻ㄮ因䙖懕Ө⿃祋⯳᷅叝⏎᭧牾䟎耙ᤏᛑ窉Ꮣ㧭ઐ⵴睗㊁佡梗䓸ⶮ恛⇿㼛ⴗ஀ᶷ儝㪞放㓦Ⲯ溜⮣᭝đ⭸盄㤎ᫌ煖泪㔳杺㨇嶛槚侒嵮庌婓枾᧸Ί濝㐘德䓙涱㷮℀᠙滝│罅䥺䯽泫╙睰皷匚弱綞⯲峫䫜߃嶫櫕埌彷⿊䢺惼羍刞燜㷞筇៞䠝㗘䀉∠Ų䛼㚇ᇌ᯹߮܉炗ⱉᷥ㚸㍻㋸姳溘嚿㧈䣩庸盅ᦹ⣬⤇ク⭉⻱䛗㎯ϸᏩ皠༃ේ曳皥瓯⬘珤尼矯㏙緺媜矿Ә哢庻僟ਙ无笕珫⎘⽨ṍ睓⹛捳廩埓ԧ㿧噏㛀箹右糔灏ؤ⟸廬瓻⾩姹䆙瓿ᵛ桋⇋玿Ⴄ㟢㬜൫ⴈ灬⹼౮๻ў໛痏Ƨ᱒纅㛟㫙മ绕㛷␙痹嚏焟;摔亪ࢣᗙ偲ǖ焿ᬥ灙Ȉ㖗ً假ૈ༗ڦ筯㚂য়㠨䏱渤অᒘ䡎皜嗪㡥Ᏽ晴␿ᱤ恙㸼ଧጧ柰慶༿ଚ综⺮ཏ㈚併慚㉋ަ䍫懭燠殚捯๒ే᠘≜滵ඨ洧䅴婼煐䝦㡇溘㏰禥瓠๦૨焺䱓击ࡿᖧר绛瑽Φ࿶慣ఈ䅻崢⛝୧⹤籆窺砐䐚痹缚犽⇛忽噓ૈ潹翳渣㋀殒䁋牟ᆨ浦ᙍȹ璗ቦ緥ላ㟸拁㛩঺ဗ௧Ϧₘੈ旸ᣦ皅ྯㅚ⡒ᇪೇㄛ橕ㆭ໯ᮧ日䆛ࡨ䌥๔帧璷ࠠ懹໶࿫඘ّ䥯ര䇹牚᪍璸䶺摇廆看᳧䧦兔छዧ呅䦧ླྀ婆柹儶షᩅ௬慺䡷▧牬煗࿘旧奛䅮਄䎛穉༇炏ᘚ䙚窞ோ៧彧煇吘桤䷱Ồ䣗⴩湺湊ໄ崤けউগ∥巣㈉ส♦啛ू䣃⸦䏿Ŕ㙈焧ौ䄵ୄ䊥敉ⅉ珈梇㉍ㅭࢄ砦癍几珄䦙浣䥜਴淅俯䄮䤸瘧牒∍矧យ摗᧓๯ˇ͚Ɗି㖇擽⦌೴禄癈楋૤䶅歱熵乔幸矬楽໘漥ͤⅭ䰸痄䑑樍䣷ൺ嵅穡ඟ⭻繓纵ఔ砸䅑䢀䣄䠠/⤩ὤ䶬ጵ᫁算变㊃᤹ⱕ⒟珱ᆱ淖ŵ㓻ṁㆫ把㈩᤾䳩䟉ɸ湡㻪ɡ㌧ᕩ懩纍ᏧᙹŮ檋Ϻკ෬犗ᐍᏙ箮乻㗨峎䡍ખ᱆ᵁ䥮䱭琛楩⠫宭ᵧჱ屌⧐ેᾥ䍩橢㎨巑♭ᲊ珮ộ⮬犉劈华巬ઍ掾ᒹ䫕碛捯ჶ澮҅珝ᠩ寮ɠ㉀ᬩ╯䊌ɰ榩摱⊅䬻⨥᭏ぽளၱ㠫䅱ʩᢥቩ↏㸛ὑፎ繹䪘寮㱊⺌玬Ὑ幍嚒瘋ᔊⷯ㪭午塅䥗䦐拐ᔥ໯ੳ਩淾絋ㆁ㌁ᩞ㧩ᚈ䰘嗑ͩᱲ粐吵㹎亙⫗檮㗨旙匋ᦉ㗮╽搙ስ㛉⦊崒Კ簑殹珔写⎓Ҋਬ尞䩇羻੠ 刹嗞㷰ᾷ䫳ᜊ㕓白㊨撡⹒恺媼䛉≣碾䳢❧宵妰ᖏᗁₜ徲ഌឥ⫊抅⋶䑵⼋ᐍ⫈哕⮳ㅵ⾖嚿巣箻⋴埱㲂ᚉ䪾杪㟳㥱䊮៤㦂慴⪨唈⚝╸笅昵℃▶窡㫐⓳⌀ਲ᜵ఋ㲻ᜧ䟓䡳޶䫞咜₊婾璽ᒭ⟳撿䳈䘦㐒䎹拵嘞ⴲ᭿招ᚍ∫ô犸ᘴ⤋灾狳坁❒᝾᫋嗓㹂䑰䜃䕝ⴻ氰嚹ᑖ㥫䓳⫒㙙㜲ᥱ澆ច㖪吼嬟ᐵ⸻棼⪭❃ㅊ䫾㚵㟽㆓氌ኼ㗸⼺櫵㓎嚋⛺᫾⛾埉┒Ķ璷笜⑂´㛨䟾Ⱑྴ朋⃭⚱獱祑奢㣫坵䊠埰㎺氽暭✓㰫ᠳ䒣囡⑺湲㫸硫㴊㊹ڥ䓍⑪૰㔑᝝㸺໿䚸噖⅊皲沣攋≢竽泉┅㣺僴ⴅ➑㋋⽹ી孻⬻䲿ᜆ疩㛻Ꮟ⫉ᙕ◛⵹溷ߗ㒺㻽滻碉せͻ✁啾㒊勿潫㣓⓺㝾仐无㶊冴ʼ瞍㻫糰⼈ᘽ㱜ᦶᛒ矽剻ᗸἊ皻㛛䷶⪥甠粚痆⽯嗗⏋䶽岠㛟㵋౿囌圖㔛翷狋疻㞊ᣱẶ㥯⧻Ѷ᳙璠町䌉ዳⓏ㷺毷ƥᚏ⾓ỻ盷䓚㾚㓼໯⚧㬒捶㻩嚢‣ᄱ⥐慴䛄倧⥆へ䧅噆榌儲ଥ嵇Ş䯠Ὄ䍂᤮Ꭸ粅歌幰䢭䕡⭡㨥䨪䦄䑊䢓ব䊅࠭凈喌䞄ㅏ夠刼䖡䝍女䤌∄坃㤣⫘樅嚢祈Ÿ㸄狄众杢㌚槱曻皍㭛Ꮋ伌າ徊濴⺯眽㓂杰Ẫ⒤綺恝儙皰晇⫱㔎䕠捻ੱウഏㄦ⃼䇐㛄晛楓ڵ⛯㰦䯉ἆ毷㐦ൕ䨌亥㆛Ꮰ欛ࠄ玓偛竅᠝㏢˶勗䐧㐂߶懊↚ⱚ屘ē瓇㙺㒳㺫ᑤ缛⢵ে瘓㽚煑洗瑽呻◴䊿瑷∻桚京俔熢嫳䧬倊㧊Ֆ⌕盰昧瑚禴呀汲䡗溶ᑌ浆䏿䬐ય☊ᵒ⪶䷼毆བ擈⽛㲧㣷從仩セ煾禶䞏ⲇ⊌應仐揳㍑憳瘟≚㱐糞೧␠⎈仐Ս⠶㗰䔐伡㉆䆍঱ᖴ攍䋸䨃佄糛啐Რ຀昶紊樛䳼瘷潼秴ⱱ㴶╙秳橐睻㽕ᣣ㐢曆瓘Ǹ㜄碦囹סᑗ㥺窾ᘉ瑩㮝䯷槇䰬棆瑜᧲䶂瞛፝⛇稿⑛㩿᧔౧⣪䆹䌋侹⦌᭘ˍ䳒枆秷媾嘫ㄇв⣌朒籚櫐ᗰ䴪硊ѓỂ๔檧Ւᦡҳ␆㑕稝䴜拆罒嘗ⷦ挦৙嗤淝㧆孒ଁᖪ抓㗝䚤⻛⤶ᛒ䗡丨⚓㛐䇪㚉⧶㍝絷⺐擖ᜊ◈瞲杔•Ċ⽇⯷僺妥婒殻᭟㊬✌瑗帻䒨溟┇ṻ纫丢繖㻘૦䲪稷痕ᾄ⿋㍖㽹渊ᗪ篋ᯓ滅ⰻ㔧䓚ⷋ䷴琶䷶䶨⳶殛柚丐ⳃ㨶⻱㣵畩㏻䕘㔎瀌矖ⱟ渜⸮纺糗㳯⻓㯶狻瘘ف妶⠼ම俒敓᳔㦲甒洇⢟ᓃ涁攖奒⇠ự爆ዘ㼷伆眗姑䖻湞槲וც倗㙗糖ⶬ䱶挖嗗䇽⹖敗ಔ㘄沺榚ᑞ㘆ῖ櫶㋕涧漪ⱗ捓䗧⾾◶⢘Ꮫ斮穛Ꮣ␥呭塇櫘ᖦ⿌榶⯙嫕沦煒媘⺲Ṧ愫拱⏣ᵱ确㒖ỚᲡ滖䂔揨໑湋勔᧹ⷑ箯涻揎杊渖ߑ綵䲮⃷ⲱᴊ瀈㢆䆓Ꭶ氡縷⛘受㕾揺᪝Л潥獮俟㘞嘤⢋窜㺦㘆㿳ႁ䐙漶㢭᧰䂠滎疶䑴␇ᖽ壚凑犴侙紫咐嶫㗷⸷ћ䯫淖笖傝㖪斑櫎㲐拢汅簻೴Ꮿ淭呯䆞ᗬ幋㑶䞗䯝搵慯ࣔ欅ᰳ⏖Ლ寸᳙曎哷Ⰷ⿐梖䓔䯱淸䲷卺粹洤禇ᢕᯄ᥎歛皓暢᷒滶ݐ䧲Ჭ珯放㧽弙㾎ᶟ㛳渥溏纒ఈ唔㕯ᆓέ᱊稖定綽录紾⦒Ổ巊↏Ꮏ䇟唅漿㊒柆渵朎႗ዒ峍撿ᖖ⟷帖潯ᾐ㏵ⳕ穃㕖ߤ䠚椢ທ氊搭桺⹼ᮯᾟ┿ᒑ᯿ᳫ絎䧙㯼㶢缾ὶఏ嘒㢾䥺⠅㼗㮎嬓ᛰ㻅滻ۑ䮩„惿劖枫庑欎㵖㘂幍瓏ᖝϫ㸫泇炛䗤ᷳ㇎眙ຳᶑ嚊ৰ঺⹹犏ᤛ៛ᴕ慾ㄟ毘㲒畾峖␈涙找㔐矻唞恎竖樓幓瑎勑廕ᱵ籏灟䷭帑棗খ䞿ᲃ溾众堑Ἀ㉯禘㞪絑磶⮵架滽爧㴔သ㵗泿殔㴟㛵桚䢗ᨁ濞牾៵㎤泹濶᨟᠈㶛䞋ㄝ稂 焿欚㧭㾭绿涞〉张皎ἔ㠑ⷷ戎僜簊徴緟㜗䀖ᖧ匂庾᰺ᇉ墰缎祶⽗♔犐俺睉粙矏丆஛㗇ߘ㻚㯵晏㒜砕䟢㮘紃呯䏰䂺ᛂ侮庉种❏㒅࿱Ό絝䱾瞧䷮᷻䤋㾩㻽竳涝⤝ᴳỵ佗籇ᄟ䢾㯺倾㿐᪟穳枏‣䃔᷺üധ玗孎ሙ​綮Ử䦡浅ॽ呖㟹á͑㈍䖞㟙堅྾䩘߁浏㤢嶕懪ྊ˰ና噆稥琄ᮡ㹨碋橩ऍ☐㿣䃥͋犳䨡侚氀➦㛫㧉房⚢秓塍徘峤ࠠ㓡弙㖄偳Ḱޛ惀噝䂖筴ކ淠睭嚞Ⴇ夅羵庈؈቏☢Ӓ緩圿ᖡᙓ伡廐҉氮フᆔ䫃ᣩ቗㒦⎚䍔⃑䅦ư斮प䙀ǈ暃ࣹ十⠪㭽ঔ㎔ὦጱಂㆺ摍Ⴀ➂ᖬ㺡壠牃䧍ř࿐䴰岈祛䜗ኌᴒ੩㹓㲼析ԇ㈠ⱆ孛ញ俑绶ر殿؜ส快紻籼૿䷡Ꭶ⮀窵㺇㭨ᄣ㾣✒፼坁ͻ焰≁ᐹ⨆⢖幝笠៿͜В⍡Ⴂᕿ甀⯾硧攋瞱⻍姽栿㙣朖桍㝁㶽᏾䉞军ਾ់䆦⫕洰䞣愓᱒༫䋌ྫྷ䝞愤嘇㢛丯؎檯㕜氫៲䤇㸕瑨ℱ伧ฉᗇ绉ޟ懗၂኱ɜ₪⋐㎘Ⱑᱳᨇ摯䇜ٓ渀尣⢮珳Ⴤ˓㗨㑞粤⚊忔朋稲橰旵㠮䵪䭄綇㎋嘁縘焌䣅䇻ᣰớ㎼䀗塌ẛ䎗㌻喡灧堻ࡷ䇣簒Ჰ惂Ⲓ橇Ⴏ䎑໗䘖䥥∻徨伕᣷挨砢爮≑崡⏹瞰╡璥吰ྦ䆫簜Ꮐ尼Ԩ⇨䤄᷐༔㦺ႛ尺㡡缇Կ杨樜ಬɉ䤗≹ഔ♖狤␿▢㈏ۊሠ旔᢬Ꮽ㞀簡ନ㱱傈ԁ沔兀娖ឳໍ䦩乧䃤≵ච⻊畤္咐冽⨄ᯀ练稬ᩐ惗ⶾ཈『燻⛍᷅几笼ᰫⷂ矵剑棋䋯犌㮖Ⓓం悉ᅞ䖒᠈淭憬⹍ᣞʞബ㬱䟘؅䑲纉⧥慈啬ㆭ⟦ჹ⊺㖗䭎ᓤ朽喯熼篠ᆰ窣႓珱弱抟睠㸎Ǹ㠍箷㻟炸ᬸ徼歑噆䣚搏࿄⥾ᮦ܂汳Ǐ䕜ᐗ௣垮癑ҥ抲਄⸊縥ܿ某↫稂ᄤ礃罗㹞罷䋄ฐㅑ祥愽技㇜♥⯸夭ᐐ慇ᣌጇ爨㜩❫炰ぱ穦޶ᚈ硄暒Ϥ䃪抍໣圑ᩅ΄瑭䇪筞ᷫଲ干ṃ磊挀伀➩缚⋏技⇤硏摭ࢳ愬䅂㢩፛ࣵ幑⾧悻ၷਚ奢ᨠ嬘ᴔ晍┌戧ೲ㐩糤⌷呮两┺ተ䲜摩䅛䢪̯狀㚩ۧ梸撃䦥窭滸塲厫১墵搂倌㟩汄倰Ⲉ熽䢥Ṅ殳ቬ䡒ᒹኄඤ㺑嫈媻ᲊ⅞磸⇈昲夫晐ⒽᎷ痼チ࿛शⱤ䧦╞⠯؃晪幋壿摁看䛩籙沽㡵⤨竖᳠欲⑯畟㓁厂仏䩉瓺縶䗟䦫➡ᰴ墳䗓畜ᓡⷄ乴㙩䛰ᔴ䊘楈➯櫘瓳殭䵐ӏ㑛嗴➑᳇環毁䤻☵ᙠ搜咪先瓒厌䢜㇑⻇⪴炃慎◑᧨箳൪煌㓏揿瀢㎑堺䂴੸爜㬕ᩬ宲剬ീഁ劳ೆ㈉篆ኸ呺冰柉ᚴ峲缨ⵓ哜ካౄ⣁勤冷檆椴姭⢐浌䕮噎椄␽෦⺩ڨᲱ㪓৕✷潴礳㬖䉉哄劵੼⾩媄мɠ⧍䡑ᷴ埳Ḑ牍䲡叟㐜ㆾᏚ㲸劗䦮殻ᡌ嗅ᑖ䍎䳟啥੺ㄹ緤ಸ㲋ᤵ䘍ᠣฃᐨ㽼哺ɗ㌴㧑㓪᰽㾻ᅲ䜻Ṡ槒㳬籏䴇劁丼≹㔄渉ࢄ燙曡ᅬ瑲⍨ᝁ䝂琈犺す╘栂⺘她⑃ၨ䘣⭭䭚᲻刵䲽䂡斆䠱Ѻ姶┃ኔ幓ᕪ㹏ⲷ戭䮜⠉ۆ㢹槏煡䓳኏ޒ㡫᝖ᝯ厹会♙忇䮁暅奼早὘屳哪≈╔ዷึ㷙ᄄ涍岁㇫✶ፌ儲⚮䭩㍘珌狒ㅙ䃻➽嚍ዚ晐ნ牝坩㭖甘獷于⯩約ℂ穤⺽天ᠴ撂ᔖ䙊峵㏇ദ⹁⾄态㙧奐٠ြ潭缑୛㲮勛䶞≙㱸༹徬㥣枡䵰催甫ࣱ傶䣄ㄉ۰嚧ؽ㐧Ⅺᮔ᠘⽣♖墤š䍔⍓䝦砰ʡ࠱䐦ᨰ䚂⫨䵃ᣪ⋫఼⁸⾄▤ᲂ塳䚋Ѷ⨃ᛢᝃ㣷ヷ䢝ࠑ䢡攘ⲱ扡槴䞃ᒼ囒ᕩ歁波㋓䬔⣹氶殽皁Ի栞ᗜ吒冐㍝˱͐⤑㴹䡧⾹癢ঋ柠傴䱫䥯⅕ᓧ犍䤣䱙ઉ▻溁০䐵Ṩ疓䕯ᡞ棛挼⥮◱㔆屺撛䗫昄夲絅፭䓕唋㈤仲㞙࿅ᦱ濈ᆷ⬿᜸篓㹊䓆ᓳ崻䴆⿹Ƅ↺溙שᕔ啢婪绳㽚Ⳟ獟䦯䋁獦䞽ㅽ榴⟋ᔪḼἆ柶㲢㐇䪒㆙䠵䄽ſ祱➘媸潪囯磅ጐ揆ⰶ䋙債⩽䆟榇旪ᐬ粲埫䅞ኴ⊥䩩㿡円庳䑽旺㤗᮴紫䑪䃇紋⊌⣮儉ଥੴų䕀ᓘ忒䵲၉ፆ瓎䩈䶙₅瘅ᒽ碕斳ᓀ弔偕໨Ὑ洃䫑⡛唙∷侾禈槜攬忬櫼ⷫოࢩ䬜久◅ᦶ桹ྴ㤬ᘯᓒ硅枬壊梵玌⫦㸵揇㙺㪃熛ᖠ傒穋篔拜⫞㏮⹢⹁㛅㒶窗ᘗᕦᔤ嘫慉䩖岧ᶡ䷞⟹з㹺ⅿ弌堜奢偊⿯偏ⓨ玱䠾㈵㒇䞲撡┺摂半䴓乏ᵁ⫔⮼ࣥ⨥⩵现䩼Զ嗤妤刪ฒ䳑櫷␗侉❙枴楹㥽ᘈ䦺啬埪凉糌㋻⩞倥㤥恆偿㚗㤮妢忪䑋䝊ト㘨⓬䣓喅ᠴ╱奵䪺時割涢䧌ㅃᲯ⋎䴭㊵啵᥾喎Չ֊冴紜Ⓥ櫃ʣ⫢ⴕ★婵幵䵧斬唂喊棪泎修檠䩠串ⱞವ⭺畠嘎圄娂耓╨㣓嬇⏛⭉㔵⊇㎽ɱ唾␰冒繋ࡏ嫔嬉欵㖽㑉➷ὸ嵦㗫吩⋄䵫䩮㕛卿䪣䣲㣕磵㥽ⅳ喧啃ᖠ峓ొો㒵䮟䯿䌕嫥➷疐ؓ䪠妟◳乮⫌ᬁ檑ⴽⰭɵԳ㥼ᥡᑛᄒ崋翈⻝ᬗ歭⵽ベ♴㝺劂◰㑰寚巒巶敔଄᫶䵣゙ྲྀ紵畼ᖥᝪ卞⋜ǋ佈ᪧ歊⩞⊭◶煿⥤椳埭ᳲ䈺㷋ዅ᫇歸樉㶭㿸᮷䖏姬呉Ὰ國࠭滌嬁ᩋ⡔⺥櫵㾽憩熑篶哌掊䜮䋍㋥洌⪵⼭Ք癴厜嗤㠋ᓊ筂䏎哅竴Ꮓ⢉サ乶涽継ṁᝑ廆类᧎㢧勘潽⪭幫泱屽ഠ㬢嶫⢺⻉⇍櫺櫄洜♭惕擺୾ಪ㝂堺呻恉ی䛘寯⭙㘕൷䝸榊ⵚ䑑壨区翎旍᫓ᯌ椃↵䋖㓵卢☗昜呺栊掏滄⛪櫤瀎┕嫷僸嚜㪸㐥勺汋䶉竞⛖寢椋㥭⻖ᕳ殌ⶽᒉ否伻咈绐✔寀咻▹ᕴ狶捼洶㗝宺犢皉嫛㬕孞淵␵ᷔ櫾፽ⷆ䑕幬主呭㗖᥹Ⱁ䱓㳅㛦඲掔䵾ᘭ噚炃⑰淄⣤毫俵⪍㿔更༘᭳ᗴ咶䓳₉ᗜວᯪ槭岍ᨷ⫶玑畕嚺ᢖ䓈ⱍ呄⎚䉤⺱ু椺㩮扄䗝ᐔ䡂䘨മ䱑S᱄⦜䒁ᤷ㒧ᆂ撪ᓌ䣎䪫噅㹮キ௽Ѹ⻦斤䀪墀␦ᚌᑐ䋙ٍᣟㄓ੮榛㵞展⽿䍲ᖤ㓂勆宪畫揑嚢㬲樑⽍㓅捵偺ⷰ璅尨噻唈ǀ໫⪡湋⓵拖吿捧ᘍ⑚弬坛ㄉ珖圝嬱歝㨕Ԇ⽸ŧ嵽唱峨瑻ྍ⛈廸଩澛㣙䝕㻻翔㵴瞱怖泺ਏ旙㜀笡濏▽㑤⇰⧌ก皍嚢盻⺋狗亯ᬶ〷㹞୦䕹㲉淇ួ奊䭻漋׃໽䫑濝㟽岗⛻⽠浡痞埾梛┏凋㚩孉減㷝᪕ৼ㯔╩盏ᰮ檚淩滝伇狓汣㚅䲵犲⒜奨癹᫺攒ᰎ巋㺨媗樗⋅㾔࿹疀㷬睇凄墛媫Ꮛ绣᪞汞㙝卖槰羟▙咿嗾䍚愌࿍仂⫟ⲯ㡾砇晽䥮Ɠ矶削柨䰉㯄哗㭫泿㿵寖⋹⾗ⷤ朕崖类瀸ٗ廢ޔ欶➙͔⧻絭綝㗧姾䲋帊㿉璴竓୯㸝㈮剾➘㧼畯垾彛忬କ䩠ᮀ氣อ㷹殗̯㜐㔖瓕懈捝笜ڐᰑ㚭甮偙杷⤸౲忡帚ฌ⟟廤ڨổ⒣㋖展屺Ϛ╁圮建稼秂⮏ႍ᪴➉⛵ー㷊綍吡▖穚昺ᕢ廆ኘᲝヵ㠭毼㽳䎞Ӆ冾䒚ሻ潍匟紪ẳ㝍吗槾ڝ絗暜嬞磪樽ූ狭߲⨟⤕崬柱痁㵥༠〢潼㞏ᢎ盫ޣ⻐曝ᆭ啿焓緑垿彬昚䶬碃勻ۇ࢈炣⚬⃲ހ⎻囓刱坦愿㢒Ⳟ䞖桹㚣⽖⨰䤖榫眍᳞瘻⌹ៜ㈐ݘᲠ缍᦬੟ᶞᷥཔ㰁刦⬽݇凲⩖᮸练礗摟ࢅ禋啍峁䩳⨼䏃绠䫶἟㞵ዧ⹔㉡䎡㚕歆旺植奢ㆼ䟝漘畭ᠭた磱紨ൌ㰩厚ᐹ㟇哬ޏ涰瓃䂄坰宀敥㠗廱憋䐉ʓ䝪孈᮹⭅糄湗ࣽ掴⌙咱羻䰾竓㊮櫫槝㝃㻴䣸㦀痾฿僑䥦ⴻᒅ懳䙊欤暕䳕寳ᄖΚ䲒㈦傦й䊐ড窆䦣び㑯䟲獾燙矣徾级䌾劍ሃ߾Ứ拺啮峁┞絴䰧倩绦Ľ࢐଒ۊᶉ⣭媭繘歮捐丌㉢筇悈暗䛵宱ᠴ憳磬祽僶ፔഹᝡ䉦⏫秅ⴍ⚬ᬸ歞ྮ♕惾⍶༜䀎牚㒹媓ᦺᩣધビ፮寽ჶ匶䴢㬩䅻岸⊔ເ䜽ᠳ㔳㷶嵝侄絅侪㎩俆ᆽ㲕䆠昨浄拣曬繖厘㐍䴊㭩劧璽争暶籜ở△獭⅗ᄟ㈉䲬妉嚇ྼ䇀嫁筍㔨疃秬ㅜ⳧秅䲍ṹ祩嚤咸⻱఺✷㎥暥◰簺帜ᗫ塒Ⴋ䩏⣥剷敵橶㩥紱㗰冒擦᥁㚃㨷橋检䁍૭槱⋽㴵ⷱ塻䛖璘提瞬笫磹溡ٱ濑ⓣⲭ㝔೹Ᏻ຦㓜氧㺹໒㧎晞涼桭௯偕㳷䍻ಗ呅糺掺姐䈛✙ᾜ敮修䅞ࣶ䍙甈㨉䱧୕抌盺曾ῌ灓݉㣛峯୧ᔮ㿥攻ହẌ红枥᪄槹䶭⯆擳珠㞆弩毺㸊亊ೇ⠌幔昽䗭罜峠ௗཌ啹夒噿抂盥➝⾀掫ፌ睖哵㷓ಹ唵毻਺㝔秵᝟潘牣卮ݕዯ䌧౞㈬䤇੹⢍纴⚒妔糕ׯ嵕匔⎣൓┪糆ҽ䖓ሂ☻Ỽ檃㍍矻拡獠ാ㔹嵆登ẙ廱Ꮹ⺒猆寬擗焁掎⳹厺劷␼᪃伔♎᳤硋耕僶ଐ啬〕堉嶇ᜨ▅絾垲忨羓噯晐ጎ千䳦㉺䚧橸⚂৔噳Ấ缓䠖Ә嫫綵Ⲕ㵵嫷㥸涂ᇫ䛂Ụ甹嗮ཐ㋦獦⺽㝠埧屿疂旂嚋Ồ憋篌䛱⣸綕⹾㕁瘇ᙿ㶎禩卪巓㛳继᧲嫩捸淘㰭䚶䅾傄ᘙ㌠廔ᓩ奯⭓㫰ⶋ瘲㨡笷Ἁ疉妫噻᫚朓㗯۟發毹⸣㭵玻欸䦚㗣浼夼撻侴ɑ⫲፵〆㉅玛仈窉喼䫅皂經咔秕欑䮇Ⱛ㈹剗᪹⎃䷭ᬼᨚ禃罏ỞӼ宰丳ㅍ椇幸箂䷟堙ᤜ橻畛ᷔ懏猬洍㡊延ᢈ䖙媵篁幖涫厍懚井␉晻㴡墇坿▁戏噑彈筵䴕狜伋殕࿛ㄍ䊧姸᲍ⷞᩕ怖窻గ㽙嫨㮂䶧㪚䇗ݽ䞕䗭朙崂楋唌燰᫦㯂滽㲙噶捹喐ᶢ百嶖渋睆卙竾͖ⲯ㐍竗罼殌㸓杦㎔斉✏嚴曤㮪昰ᣡ另浹䖝嫘坬ᱮ瓅攏ㇰᵿ͖溇㶆晷岌㮋ⷦ❆幓㣛ᨌ㻜⛷殗ⱷ㧹了傎垅■睤壾绋⸍翳弃֚⳧㧭穦ᢃᾗ丒筬尶澓䩬ߕۺᯣ浟㥍涖徹掜◜㝄妒碓ዌ翝䇯ᐈ汚㰅䴆毾殒ᇽ㟡巾牳槊⭖朄⮣淠耉汖巼▜痾皏姐撧簌ၸ缅ܯⷡ奱䎶濺⚍娖㊩奢㥻佌䏹⼎㍠´挝徇Ÿ㖉㨆砊沦梋県䋲㛶櫽⾗㿣嫜槿瞄ⷬ།塾朧刌Ϟ弈↤ᰵ㾭帖◺⮜䎱垌婾櫛ᘌ毗仼㌮ⴋ㣵匯㭹ㄐŁ㯊⎁㰫ऺ⃙ᝯײ瑇歎抬ࡸ⯌⼝㩺≶⴫揔ミᤶଳՈ城爷ࠡ཈滂ព▩ᒫ䜸ɮ墙撦ᓱ㷐䦫瑻ᣝ栫ଯ幨稃咭ಞ徜㯆ᶻ㼭帊倻瞙กམ㯑砛森㇔৳欳泛㑣糗䦔礌䐙盆㴺畧䀼ʜǾފ⿬簽暷㩚䄒⚣༬ᬁ礋竧႓漅䟃ύ㹓涮᥿夜⎹佇⿳㩧擶撗拪朡ಳ㎺櫗笼厘ᴑ圹ᴩ椇ॖⅼ朅ᘧ⻃㴵坖ᵺኀ㎫瞏⫞瞝⬽䚓᫤枯ῌ箅䒯␎璈ᶿ櫼㹁挷倌ᒗ䆗䠂溷㰝恎繼椄Ꭶ໢䀜怣厽煙䚜ݻ៥㯣秖ࣻ疍௛乩㱑欧Ἴ䟛䗪·໳㥝拮滽ጃ淿侴㵟⿧㔿㚑函݀屒瘫䉛忬䌁䈂˚㹞渷后㫘䗷ᝣ᳂牓悯勜଒㐛⟆㷮瘇ᵵ㒕ྒྷᏤ屋㩣修ᓘ晘⇛⠟嶜瓍⁽䟚ǫ䝀涍㨽燮ⷹ濭帓伬奚擷┌፝㼉ൢᰪ皓痏䋘㤔⯐揥㿎罋ǯ岟㨜䟒岚狪皺惨̗清ᙵ㪑级傎ᢔ旤❳⢹ᴫ淖泞焆ᯋ乌㳮⾷小玒䷶᝖庭ㆻ倲獘䬁㏂⺶㯻嚋⩽ᒘ孷䮨倘砍仯㍟挟㐍เ㼥㧋減⏒磱毱幼狉䨮ɜ✒毾滓嫁盷ͮ皔ᓠ⭮嵙㲛䶕㏾羍㎪็᫁暷娽⮖嗭㞬幓㽻漬Ē㜞綥✭㡥燮㏄㮟浱石浺矻俎ܼ༖ೃ☩㧝檋㯼⊶◪⇳微㭛禖濟⟉㯚瘨㸭燛䠿䆟刋㭐峖熓犓篞崓寻俛㹭疷叿ᾝ䐃䞷嵝涛矺司羀寉溫㵆篻㋿័帅㠌㾯㉛䇯瓾澔䠞㬗帾ℛ嵽敘㛮睐淖獧砿檹䗕߸ཱི㳅杛௿焘䏪矨㿟㲹䳎粚㼖ࠟ伔绁戙亭䔘ผ嘧喞燋埆柱䄛㯾俙怉琯㥴禚䈙䰜廚牃撊余㼞߲猽㬃橷⡝嶸⸅俹侵㑇紎ᗜ扏⚤檰礴砝痾ᙷᐞǧ㕧㊱癋ミ㌉⧮⿻㣖朇୾挔揣簅澾珹嵏Ნ㦅޺廰羫给悗ⴙ痯䮖㰣ㄇ疎⇞䨓Ⱇṹ㿲橗啝瞟㉡睵㹡珧䨎疛ἀ㮷俲羣㸇᪮⮶㐏ཾ᱅猙怗ঝ娍㛵癟㪫缱䎿㛖෡涙㵴ᥤ࠶ㅙ௝䊨᝺⊢楇ᡏ䪛梜୽҄矰疨⏭⯈Ź䌆⏱僇䌻ઙ䨉✠縻ಎ焷啞椹䂒ᜊ㻗㪫疦棒ㆍ澢᪡㩎媬ጎ烖⎗⥁箢浇⿟٬ᅯ潓ި唲ტ㄂Ќグ㺕淢擇㌻㥃䝅⟆瞉ྃⵯ乐㔆溴㾺㬑䐠Ἱⱊ十⿽Ị䍼戹ឣ爺ᢛ傷␣⺤س猢攥࢐磎䑸㺀ሠ\"䴊!ᐲĶŀᠡ㚦咭㨓àᜌ岒᥮救傉䫃ਚᆀ䐳嘼㰖ᎊ紱经旝涚寴䟭㳨秗岮熘娓埑๿㳹渓嗌ܙ緰潄㲭篅壾狃ంዖՅ纷禐妟卿᠃Ѫ縂᫏䵨粤氇⿝㾏⑗磿厝礮㟤䂶紅Ώ捈眘怡濖⢽绳珯ⅼ༐毩ᵮ漹紷夎丞瓃堎㋝嫅煷ⶼ䔖䯸䌹㺗皗咿创㨖㼋帲ᠠႥ樱㿲は磵ঝ⾢倕ら純冿拟䁦栃䥕㼓磷熟嶟瘜『ヅ羷祿痟咅堞怇ᆽ筆㨯晝ⴑ矡倖怇ㅇ慏㧙㬙㐓ẖ礧瞗氃嘯⸾筝ڙ皖者⭼矈㜹Ỿ䷨祼敿探䴲㊞᪀痁昗䢠埩䉞罒䱙緵碿璕ڟ䣟ᇞ䰝ু丐小㐪澤ᱛ绤ȍ禚核ਟ⯒垝↙ᜑ挂寬㾺漿㸿ᴝ禜瀠᫓䠠嬡䘍䦙ᖑဋ䱳䂐➆廀屎秠ඨ惻䨒 㸠Ỿ墰ء啠ፏ䝴ء稱ᨘ瀩Ⰸ㿷ῆ弥Ťȭ碰ॗ晠ⳟԡ⠠吧Ⱃ師⁎忝ç繺种ſєམΨ⡠䕠Ḥ堡憤㶵ₚ㖕ǉ絔߇瓠Ꮐ╈㜞斈〡✥丢ନၯ╹磘Дࠀ੐᡿䓠䦞猣堚⠪堃⁎䂃彦ŮϨ奫爬Ȁ⯠価੝〘洓㠄客Έ潿㺯ᔘލ瀰῿塟⬾儜绚榐܈᯸䞮⾃ʑ籝Șਉ‰⮟ⱡ斉㰛〫а䡂⸱罣Ǧɏ禸झ๠⋟♡尝㜙氨䀈濼㝓䄙Ⴘè̴౴฀┅ὡ㜣ਚӤా䁘႖䃝缃ˠ∡咨ᶔـ痡瓵焥琬䰰ぃ⿒ℓ细ˏ穸໐ᶰ㻠湡磠ᬤਭ㼣塓恾惲䇭巪؍瓈᫽ᠷൡḢ甦ېࠈI偸⼶䅂Χ竅眰ᬹ嬻ೖῬ〧ܑ倂▮㿅ࠥū緸㦎珰乏崬⧡炢盲䘪栁ᡐ䀴惗䆤ɲ۬ଘᣐ⫠噡ᖢ㤤ᠨȽ瑳る䂰ⅅȮٲ๘ở䩿ᨡ婢梳椩怰硇勍愈䆇̂֌⒄ᴠᦰ楁ᦣἧ刮簽摆忊悧ȋȥԢੈᨨ㾀嶦拄漛㆑ଁ恛࢒睈Ž綟祐ഴᘛ࿟ؒ㥌◙戵㐼㣿殨ݮ䈘䏇礉㈸悠ⶺ㽡斈㒧ث刲ࡒ炗倣繏ʲےघᚰ㺀䖡乢㼤礫簷摉䂀儍䈎˭ޢബᒐ⶟㕁ผ劦〈䨽ౌれㄒ憌वӽڴᨍ䵰絈垣᪥央樲䱃ၷᄅ䈚䎙٘త᮸Ⴠ烁ぢ⺤䶵〲揤Ấ⽮猋㴳ᬐ౤ᾛ䰛⊮繜罘㚗∶࿪䶤Ë溹㵇礈熰ጿ䢰摮⟨刣ᐨ煦౎洤ㄙ⅃͋ђຘᓨ㘀咠ⵣ䦤祥☳㿺䁦フ䆙̡Ә෬ሠក私ᘜ䖧ဪ⠊ⱃ⁥烈愷ˋ݊ࢨᔰ㻐䶁Ꮨ䶧᤯帶汑硢悷慖Џ稺जᲈₐ灁㳢⊤⴯㷌桂㢍僧圖䏓㨷㜃旗䤰捡睢嶘圩娆_垦焉㚂Ⲩ砦༈ዙ䑐䪡B樧¬кɂ墘ऋ愨ᤐܿ瑢ᒸ㒠䞁嵣嶦氭瘴㑝碮プş䐓ڪ൜አ㞨僡繂氲攪尼ⱗ渽ㄛ䇚␛篡௜ᄘ≨吁代榤第昷汋ѩ值ᅪ⌐䝐㋔Ṙ㔝━㞽尤㜐∱䇡傛坽廥崹檶灛惤㤏ᢾ朼亘⟱渻O㡫⭨⻖ষ竦ᕲᐤ㉰䠱䍃䣃㒮嘳㱝⡽烤懤ΰ䝞੸ᬘ⫨簁繣牤䀢縸剗硡ノᆮ磴䝅ం᪴⢴㩱䡂盳璮㔽潸撞ù棆⌆޹લᡴ♨疱㥃⹪瑴฻䉘㢞ࢤ嬝巸ڛ炰ᱛ䲨擎漜涙纰⸾◯撙問⼄浠޶眯擤⺓ℾ㪍ᅤपز櫣枸傦冪䇯޽ઊ᜸㜐東᳃⤥䲩ℰ⩍ѡ償䇹䋪䖌࣊᳄⯅≱Ꭳ橥媪椵㱎⢙棶儭䌀䚅ຌប㯈䝁呃㼧ય㴽䉔梃䤅ṣ泳㭜熺ឈ⭗㻱ׂ交簕㨸࿥ࡰ䂧๣糷ܚപ ⪟㬱僌ޥᧆ䔌ᆬ଼ֲ㹍ֲ㮒‱⺳䒿Ḷ欱⪂嗴『坳ל䕂仚痡禸昆ᅳ嫦श皝朊ⷷ唇柨拝嵶亮痽̫睄኱堈䓁东æӦ崱橘羡㾑ᅝ⊾䖖ညẤ⸈幑凣䑲ࢭ㤼≒⎼椌㇃嶑䕍फ़⺧亽㼾ᖌ瑤笒᲌࣬䲎棧ṑ㦚ᥧ狆ᳫ厨䨁湃縧纫̸䌻Ɽᤆ↚排䙝࿪ᒌ☈沱䱃ᑤ堨嬺䑈䑦ᢲᅸ掑ۘ炖ὗ庐珑尭Ȥ岨⦊屍傛瞒ㆱ糚ߙ嗫捬㊖⽑磃㸦䎨ా๖҄㣀㈃σ䛜ൟ撤㹘䖱㵢ͧ憫ᬱൽᲕ儔滶挑㠱痮Ꮋ姷㏁ূ࿚ᜫⴶ癄ऍ刋䍟箛狼ᵀ⩈慁Ꮓ㴥京ķ穎呦䣋冽扒䜩౨Ჟ埘绑ᢃ佥憨愲⩟澺㢹層揱䒟猗推▨礱ᣜק嬐ጳ≞液⽀刋揝䚏ଞᘣ估救嬂ኻ搨勤偉岐乕ㅅ䉯䚋ऎᡄ㝠昑磣䠛師䜰㙁ᲅ䣁熯揾䞵਼᠘ⅈ䮑烢淦㒪款㹍ʚ౰㈍搚⤋ຸ៼㼤䄑楂⛥㌯搸䙌䉵⢧亰䋪姡璾ᙋ䣯ρᛝ⚛ᾯ缼䑐ʐāƋ掤窂ཪ⨜㒨巑䥝ݦ̨漆䎠粒ӿ㢷⊯䟀䫠ᑄ㾆ࢱ嘳㟤甫☸ṋ䉭䣲凄ዦ䞰于፴⥈䛑ः梃㖩傸䌱䉧䔆৽抲ݣ࣑ᬬ⸐焩Ḳ癥ᆯഴ牌㡺ᤐ幂ፓ㰀熾ᐜㆈ怑旂䗤布ⴼ展㱾澀冡ᷠ⓳㞺ᑹ䶨䰩㋭䒧ⴥሼ㱖湎䓈⤚ዔԸ䳡ኂ⬘憡篃沤ɯ弴॔沇烯农ቴ䙰䭜ᵢⴘ䘩ᵂلᡮ䄰㉐㊇⼶ौ䐜♩೑᧢㘈眩绣ⅆ㩨䴸ტ傛罦帽Ϳ寢য⸄⪨澱ጂ瀘㉪ࢵ䥑㮮┉燿搝䓷຿⿍䉗ሩ溳㕤屪セ眪ᱶӻ兘ጺ⟖ชᵒ㣸泩ᬳ䍤㺪ਿㅟ䊙⓻䧮ያޘ䲙ᝢ㗤庱憳瑅䙭確祒㉧擠䥥⎢⟬䴺ᄄ㱄䩑᜜傦噯㠋њ㡱㭴燲Ꮘ䟲哓⨈╁॑ଂ碘乫䒶㥟ኔӫ䧐ጟ㮢≜ᢢㄠ灉搃睅䅪䊤祎劖ӭ㺂⌐◿౮ᄜⷄ燁㬳棄ᱩ岴煃䪈ᓞ䥕ሦ⓼ລᤪ⣨屉繲ࣆඬႽㅈ㒋ᤱ刖⍊䒮ാᬜ⪈䷁ⴂ㛦呯䒳䙎㱨磊⅃浐篩㜕惂╏໱橳ဥ牯⢶巰剤ᮀ煠叅⟋ඵᩒ㮴䑉熲˄ắシ橉ᲀ梴營Ꮵ⠊䨚Ừ⿴䩱ò楥ͪ犼䔫抙棇䇯ዒ䚕ཱུၢ⫤矩浲⑪畫ҹᕂࢂ潲煐䳼䞯眱᭰⮄䶮ὃ⍹斑伂凼屯儖䅇㸉㣙痼ៜ㠎㶑礘煤喭ఏ൅ʇᓙ⧁ɏ䜒䦙Ὺ⸄幱า彇Ꭺ㼳問犗烸樟䎝⒮倕ᵲ㲔䱉⡱槅፩ኳ㩛᪈䢹樝揣⒪䮹ᮄⴴ欉䱳㪘㶪包ⵋ羻咿繶匽䜗瀡ႚ㋸妑䝳∥ᑩ࿊ᅕ橺䓵湴ಮ䖈䭄⸊␴թ摰啇丯䪱ᵞ䃉䒭㹽⋸┪䳵ၺ⩔匉ᣳ彥坩媹⥗办瓥ℎቡ䕊䢙ዊ⭔摑揳㧅杨䚼ṕ੾哌ᥗ劀竗燥ᕰ㞈塱㾃盤彪⒴癍桧璬焪嵻▛ྍᕼ㔏༑ၒ痥恬௎䟦僝漦ㅅᲹ䝡㜉ੌ␏ᅞ琰᳦ᨖ墫晕⺲䄜仠簥䚣父ᙯ儠㚹䉍拦或Ⱕᙂ䖬夃૷Ⴚ㭹䳇恏䆫㹨斃༹疐傾嵏≾್楑䎵禱䦮ኚⱔ柩橒⣅㣩甅䕈⊔ს択䉖⚙்ၭ徠滩䊃䛇প洸兙橪䓳䦰ሻ場䢅ᇤ㬄孉睓㢆偮⪼䵟剼ಿ簨㎃䚦䥣Ὰ↔紑ࢲ揤⭮◁繖㒎ⓠ᥆㵞㧮੅Ⴖ㙤少ᄜʇ❒劾䭆䪆⳶ሔ刦ᮩ䪅ᔙᇘ愉汓护㝬⚵獂ҁ甒ᦺ粏䘪争᱊㗄䘉䉲㪚ᣫ庿叭㉴Ⳙ⅑㋭᧥䢍ᮅ仴奉㈘⦅ᵨ漴ᭀ٥哚⤺ጣ䝠燱ᱚ⏬兹ቒ▆惩禹ᵈ窊洟᧵㊆⛵仕ᦈ㉄匹槃䶆ㆮප෡ኞ㢽姼㏿⚒㕅ဴ⯰罹ᨽ΄嫩朻╝檐೭ळ㐞玢⁡ፖⷬ丹⡓Ẅ惮溼孃⢅೓楻㊞⒁䤉ဪ⯄䅹犓ᾆ卬㔲䵈䙽悽楔⏦✀䫋ᇖ㔬䡙婒◆Ũ⸌牟㉩哈㧹拤╞例᭘㮄憑ṓ䤆梨Ჾ婗垱澌䨗㊡寫䫫濱孫⠹剄澆姪ክ͇㾰㓵⦏Ή春佝ხ⣔猉⿃䣦ᱫᎶ㝂乥峲姜犩∎䰣⦺「䫹殓䢅ש喹൑㩣峾৬状♦ェᵎㄌ点籲ᑥ⑮⒲坚榬㴄奀፲旽䫧ጮ㱈朖㲒⾇䏓皿⵴劋ᓢ懆牎䟛䳜ᨎ㪼䮁䂓䈇ǭ޲ⅉ乤唑㧵慀旛侇ᙚ㯬煹澓䒄㧭⮿李年擄⥤፥⚵ࢯዾ⃴綦狲匄➭᪵Ṏ⹻⳧↼㈱旞䦱᯦㲘攮潣ʆ⮩笱♙皇哀熙㋫曛䣏᧾㼬佉硓畄♪޼ὅ劒ᓑ秱去松䦗᝖␌椉ఒ崇烩箸硕⡵島戆ጏ暍䢟ᷖ㠄䔙᠒攤柫➾繎ẋ಩嚻፮撘瞫᣺⦐糎⿳᥆䁪ষÚ岖ⴑ妬匩显୉ᄦ㸌慹ဓஇ౪德救٭岱祺台摛䳣ᴎ⩴標玒嘄绩瞸吧繪儆棡劈៿䴿ᨡ⦔砥穓ᇚ潯ּ捆࢚攃奓䋜䟶䧹ኡ㦘娥ݳ箆༓暍坛ṣ沼㥠㍥ᰃ䨈Ḧⷜ䤥㚒搶⧮瞻惖纂ᔞ֔ૣ擛ၲᣒ㚌秱嘪恧塊綻潇乧˟㦴ે❰⽐凊⑜䴹䯲璅ᡋᚹ᝚Ɣ┙稟南ѯ痍ᢡ⟗㋙⒓⨇ㅯ⮼嫳Ǝ粷⦱௤⚩䷰呲⣜䉦ǲ⺅ᔕ㾰烒平䋊㧡劧摸⸠偁㻼䶥䞒瘶䧫㾺⃓㩩䋅奎୘ᘗ䣭᠞㟬癱㸫ᔵⱈ⌰奒ẝⳃ⧓犀ᜂ䪰傾㠘欙粃氆嗬纼僐牪⋬㧰獔ᒭ䡚ሊ❌埉搓啤塎ᑰ቙慵峄ᦠ੊ᜫ䲏ᾰㆢ䙉䊫碆᱋決⣟幷̅㐾௪板䱘廖⠢䧥缫搄ٌ侵གྷ姈⋶ḯ卄֎ຨ塵噂坹Ԫ筅繉㚱佖癸ҽ㤼㷗䟊眍Ე㟔䒹昴劆塰㸇৹剓潤亘絔⌹䮆ᱯ䟁↹┢媅条吋ᅯ⚝Ὁ䉹Წ柎䆇檆㛦ⓑ㉍勥ሑ妻柮晣嵁㺄䐒៓ㅟჱ⣢卥ྒྷ笵㩏怹⭉剻拟ס㋆ុุ勒㈼氥㒫䱦噌媻㷵窔挂⧓଄⟇䥰咒㑯Ἑᰪ掆෪岱⑝幹紃ע䭪ᕻ伴弒㟢䎙ྪ䨇ᰓࡰ᏾穬Ⓛ滍㌾栖ㅿᤉ⶜曅ҫ繤㚪㏎䝏垨⤌Ղ㌱ᜏ๤咇ᣄ䠠槓㲴㢑ܾ⽚熀ᤊ稃ዶ昫䲴徉㩲俅拜箇䑈⩶ᣈ癤拤䥒䯫撧哛᪮㲴䷹ῲ榄㑍殴彛㢚拜י㍭ᘸ⤏ᆉⶢ嗅八埧䩋婿ᵔ熚勹◯禚栜⮔傧嶋ộलᶅᗫɱ㭕Ɠ㔞᧰䪋ᖇ乸庱㊒晥̒ი捎Ꮏೕ奲㋽䕉䩥᠛䧇ᐁ⽔嚅䠓ഇ繮籿ナ煡狺৉䬎។⿣ᤑ⧲ȹƒ኷๊䩱㳜ṷ抨ס௡擈⢫ူ嫀熅碒㦷⥱Ⓑ楢ঀଗㄫ୓曢⯌峉㘼秩尫䚵瑊汸䳇㆙紒ו፜᠝䰯ᒑ⿒偹濪㔷乍ᚿ擈冖ଆ䔬䌿ᗘⶈ匙㷒ᰅẫ漷㍊ࡻ糄ↄʰ䖩ஃ昶⾯ሄ♢汹␫枆浯乵䏪०̘ᕸવឩ睼儹ⱬ縥古䔄祌甀⣙䅠化敢䭛ᚸ〟᯹ⴒ羅ݫ឴坨煿䭋է㊲䗆ஈ啊ྐ姱㤒涙晊徶щ繵㵘敨⼦奃ૢᓫ䭕ᆶ㤪䜹㕪ↄ㕎疱彉ᙶ紊攸䎋ᛎ⩢宾㰧㺙䐓⾇瑈粦㓙ᦝ狃斘⨣搠⶘娙㴒掵剋倄峎汾勜榆䬓ᕍୌ員ဏქⵊᰅ嵊咅淬ᚳ⣘ⅰ⋷ᖒ䯘嗯䴒僞⊒䎅恪秚ᤕ乲ውቲ䋭八䫢哎⶷ᇵ㏲皥泝ㅶ௭≿ⵥ䩩ᳫ䕜⋈噺⻲巹⵴樅᫋甅櫋ɋバ㆝⋪ᖆ⪎ᑹ⼇ᖅ㺪䶵哊ࡧ泊敽⣛㕩僚䗂ଓᒋ䤖怩㛸磵֓㈵仯䡷᳑Ⅲ猔֐⪁ᕩ⮤埔㘊给⮬痘亗䕿࿭妁⪥姴⮐啜⫀刺␒儵嫋琴狊幷糂䖍狅啺⩪圽⭊凱➢䇥䯋究壊㥸ࣂ熇ઠᔡ䫩変匼夷吪矅窣ή竎䅽⛐➰櫲ㄠ欰哩⢌凙⪊圅Ძᑡ牉⥷擟ᖞ櫂喧⩺ᐼ⻊坮␢痵㑈㭷⽋浵䛀疁狻䖘橦✛䭚弭⯢䯥೫ᥴ䧉ᅳ㫁啥ᬟ斎Ⰵᔑ⦃ᵅ㟸堲彋⶛糈䅲佌檪礙৚䬶ហ໖忞⧒娵᛫⫥⇊╸ㅋ妍䫈㈋⮅啴⫺働㛂滵׊懧㇎ᕳ⋃⵷岡秲殩圱⻪岍㶪捵䱽Ʉ嵈ᶻ拌ᥣ᫟ᗅ䭯架ⴲ徊り䒵翋⤶ǋㆻ㛗๮䋭敷㴥嗳ඩ棬ⅇ⹞帵╆ਔ瑊単䦈䔶䣅፵椾৳᭯䪲丶ᩫ╛߉ᦹ公晧ώન糈寒⨰佌⇬孮倡亄䗈♳畔敤嫕㕋⮣國শ宎㎊橕㤪⿧ݎձ狑⦀᪻㖬搤哤⨊岾㹂珕Ǌ䆷㽮൰䋂ᕰᫍװʭᘋ㝢埙➚䱕旊勶囊氄㻖䅺ഋև毦筚⽩ᦍ㉢䞉繊Ӈ䃋ᙸ棬嵵洔抌樠㪓⻎巭㛚幂㺊ᬷᢑ䵰忹▂佱㖸⨪吧⮑ᦎⰦ窅⒊穵叏䭴ዂ⹵᫧嗎䯢ᛤ䥸吅⯲冕吺◷傎絶ዑ㥻嫩ᖘ᫟囿⺓怼㾺夾ో寷⢋幸ໟ㶙檾焰ᭌᕠ毋ღ❚簭囋執炏䁲㭄ঃ竤㥓ఝᜇ⿻楽㦒栕凊殶秋䥵䣚䲉ڲⅤਬ᠎⮮奍⊢仕籋澶浊ヲ䛚΄㫒ᗍ爲堛⩱季−投歋ӵ䂍磻ᵌᵿ⊰䧮⫓吨䪠匥⃒嗕ᰋٗ濎᣼௻珘ዤ娎⫱ߟⷡ哑㛦摵癓痶⛎ჷ૞⎑්̗殲唧⵱堂㑚爕㦊ᇷ䛄⭱䛌⵪嫽畭᪮垟䪜嗍♆䈕㌲᥷ᇉὸো厍欈疴毭哕ⴸ妳⃦瑹᲻嵵犎⁵竕䵥䜎廸ᮝ㧖䢱平➺灕䛪ㅴ檎䵹᭞ʙۋઞ樺㠔湱娣Ⲇ丙䉋繕⚊㞾䛏ᕵܑ㗠᪑呇⨹坥㳊盕埫堇勏歹ᧃ厉竨畆毨垇⭩徹Ω摹။䡖Ꮺ㍷࣌捫窿嘓੘㠌槿ᙳ⯪挙Ꮊ䑗ᭌ汸Ǒ⍧䛝疯᩺㟢䮉夣⑼壉峊⥔ᒎ糿⩓纄✟䵇⬡㚬櫅僲㕚䁭纫䥖䷊㕱㻊ኈ狎ฎ䯑擊⯖奂㔶潵ܼ䷄䒍統㇏⦈罏甤ᯄ㑼久剣㌆攌㧋㮶溊ò旇շ㣐ඨ欜㒍⢥嵓㨌㝭侺䳕窉糿໘ಛ᜜㗯䪡㙑⺘寫⸆剭犊ブ劊煿׏⎞㫯㗋ᩰ㓪檞庫㎭ˍⱺ活巌ㄴො᥷㓨敦玃䤮䯙律㏦展恺ࣴ㶈嫾秈斃᜚䴦孯䛒源婵㍺瀙⹻幔ϭ᫿ঢ়厘㫨ⵓᯁ㒤添Ꮓ㘚䨲柊Ẵ翎⾿懔ᮉ䛟┾ⵑ㑷⯹嫁㵧્⎺櫔⊮筿绛ᆓ䜋⃢橈㖏⡍噫㇆䏭⼻᧖痏⣻棓⍹抦ⶢ定㙍⹽儳ⓖ呭及ᗕ垏慷囑䎙囚涶媟挶䯚当㧊翍▻ࡕᆊɰ䃗᎟羁ᖒ孽䛖歧ታ㊴䟕ⲻڴ࿯᳾෴䮓ᛂ浦嫪斾櫍凛▪凕₺㯔綍嫿州玁眕㕮嫫㞐⦨ኽ⚶䚭㩻ἴ֎⇶懁㍰盀ᗨෘ㗸楙嗵〟Ԏ粺孖ઌ䉺ᇈ㮒囌Ↄ嫝喼泵尛䂢浑瑫ᤚ἗䔃䓃嶒❉疤䮛嚳砎墠ऐ儕牫〉⥎毎ồ䱫⑳␬䪇啒⽓ዩ㋬孅㦂瑺埌⬾廚獸喅㗈㫳㑲浽國⪢䷅᫻㓔݈㭸㕘⭥媠淫᭄㞄椭姶ⱖ徍ࣻ旵忋ࣵ⻏஛⬚斤娼㙗⡏ℭ㄀檍䍻ヷඊ㳵㏔窍㛤䶣䰌瞃愼妼ⷊ䑥硪儷徏⳹緙䶗眞唣媜瓑榭娹㩪礍㴒෶撍䨈ᛚ格㋭瘀㬍㙥椡庇㋊瘙غ曔ኊ滸䯚㹿圌ⷢዥ㞮Ⱛ姻⪒拙ᠺẖˊ橹彏嚟皣丞㯲瞟ⲵ啳⃼唍ቻ竕ឋ⇾Օ᥵峖巶㰐盹湎嘮㒮仭फࣔ௎⋹ᣀ⍡⫲瘙㭃㘮橵屷㵢櫍๚ᖖ䄊㝳᷄.狚巋㩀畇ⳟ᥻┒䯭⯺গ榈糿䷍掁㚿嵿猵␢框厧㙆皍毻糗㶊㛴瓁畫嫇ᵏ娭ᝨ⮓卙Ⲏ䅭ồ៷ઍ秽㇋䵫伀ᶳ寢㮣⯉嘯ⶎ榽ƻᓕ缉㘿߈ྍ䓄ᷨ笯䒹沋尓ㇶ呝๺ㄖ绮狰⋂㎋暼浾嫥敯䡛夛⤎䙭ಛ▖崉⋾珗官漓ේᩢ咓⠣嬻⛚叽檺岔⺉燹ᶤ府櫕ᗿ㩘᜝榣凈⸮䎵ᘺ囕⏊⭳໕岙ᛚ㶟᪙睚椹嬯⨆桍䯺ᶔऋy仗㮏圖ඈ箿㒽殭塽㻺绽珂垗㚌ߵᯈ佧窲㵧᫄㑮洃名▎䪍炚✕梏㯱㟊疇✋㷡᩹柇消塦㌮劕૊礱⫊㏹毀ᅸ庿䖂洶㕿Ⱝ姏㡖糝Მକ爊ղᗜ╱⼑ී㭈璅棨尷㋎囎ᣫ㫖㼋⟳⟓佣圈崢篋㗥槓傅↢歝̚ᐖℊ䗽ⱔ安㻷ⵍ㫓㘁泽帏ⶪ儽㚛㦴珎䟺ᗍ᝿㼙巜ᮿ➖桷尉⥾䙍ᯛ֖笍ㇼ兛䶂㼒巺穳甿俋凯㖞卽೺ᚖ痌埿忑㽨ở㵈㮃吾棻咛ⓞ瑭㞚㐗;淳矐羘庢ᆜ㉤᧳⪼ᚗⓒ䗽च䉗㚉⯳࿛彿仠ᵋᰃ㓨榛啷⸎崍ᮻ搗ช៹俆㾖㻣㘉欰疠ṃ嵯㺡羙挛伕ㄈ㱵応従挆Ϭᮓ盾涹宏∖䎽璺ࣗÌ揺࿚⮍纠嘍穆琳欏崟㼎燩⁛搬㖊翻⧇羄ȕ嶡卖璺渰㟫㮖笣㚛ॷ䊎䁑䏗䄆绳涠߯㚸ᴕ婎㼖姕䦛Э倏棸篙徙溾涗箴ཋ渝啹⵾䳽刦㸯㐽ⅼ寋⭾廔◠ⱑ磩䫧懢䡮獑ᡍ⚱䔎⣡Ꮙ⻍䉔ᙠਆ傯⾳嶥劁ኽ㊼礭∕㐁ᙃ➇ᾝଏ↪⊤䘩ݰ殲繨ᧈ攭糲椭槸罫͘皽涱㧅⁸䭶ᕒീⷐͳ楦瀣␽䉔ぬ䄥磔㜵㐳ചᒁ烪အ䅃ↄǏᢍV沁ᙜ䣅磽;哐浬ὀム១毎忿掴䝓傭ₓ㈎四圈㏣埁幤约砱ؽŢᢝㄘ戃㡳ۮ෷ඨ䠘፤㟰由佢戹帏࢚⚝ᣄ䍯㳘⫄Ἁ˰罁犹Ἃ᤬䨾䉙冨ガ樳ℙىᚋ匾屰絬癮呧攮᥋䒯Ổ牍⇰䣚䇌恬҈ヌ⫢੃㹡Ъ䢍ģ吷቞⑧ƨğ䍆רરᾦக䱪淴券⦾町䣬ᆬ䎨ⷑප痤㫎䎨ţ౦કㄾଽㄢ⤔窳㪵܈D䞦૩┠ᢀ㎀皅ص窩擒䤞␮႞㗵ౣ䋽暑௚笄綹䎐罦㖡悖΅ཽ滴㸘割ڠĠᩐǐ䷉刑䪇㉓␮剎⁷ᓫ憗捜㕔㷯˱探⭦܀派㛵梃巍憧ᱮ䟒䋚ᴒ༈潪⟃咡庬‥穜⺶悽ᆺ䑙ሙŒ᲏槎峄Ἵ䒦ʗㅈ䉗撓≜凁⏿㵄璑Ȇ៬⃇♃ゝڇ栓扖叛⋕⇋㬏⁷嘫矩૸淁䕁碩ↄ䬕㜅ᯭॖ⠫烄㈖㞒⃫ੜ฾ী爰瘚栫⯮ᰡ▜⎚⏙䜒ℚڄ㝠Ꮘᨬጡ節㘺牛፜࿜䳷庪㍲㧢Ḵ㭈旄⮃喔#砻༉亴㳸牮搃ㆂ㺢奉污ࠪ倽C੟䜟࿃䏛樨瓑娃㱪‣弻ᔺ灇[ᣞ番甿യ⻱亨粁㺹ڜ㞭┈壪叝样ぞ⁦Ā_˖̈棈⯰┱䂯唌Ძ粐䣭↩䀱Ţ≎᳁Ӡ੄ㆃ၆墷Ɽ稯焺堿ሂ䀶ᨁಪῪ૎噮䛚ᑇ咴䨿剿ㄲ厮ড়ጤ♐ı᩷澹಩勢䩆ङह兗⊂䈢f፠☲೑ᨄ㻤箄✳珧儀撆幘㍅樰窲僨✉穉氂㐢଩栠ᠠ㘡㊤┡抎┉ਅ梗䃄䷠т㬜ᗩ慠Ն有ᒽ㉾稶䓰憚ጺ✸őḤㆩ┑癞ᚰ穭Ԡᥗ䟸倰Ѿᐈ⛄Б᳇曰孬斳⛦چ┉䠬㍎擥崹‰àĈ١Ԡᘘ⩠咁डᥡ樨傢氧䨜፾⚄䴙ᨒ܄涿⌠䕁ⲵ䊸䰡ઈバ⧨卵᷂䶢ᰳ弴煉棚ˇ䙬欺⯅᪕⺡⨌厒㫅ഴᶜ㭔慠慳煆㭀Ჺ㥜㟡ᔏ䧎䃥❪侵ἁմ曉嵳ᓠ湮Ⓘ㕝犘䓥槟፵Ჹᖕ᫂㖎埉挳Ǉ⩭㒹ɚ滎♼⧽匳⚹䁍Ẻ㛆㴩恓喔!䣡䵞ᴾ匘潉勚ࢆ涭נ䀬琬਻䧖࣢E®4༚័ݳ╦⪯ẽ籟㤤刽⇁䋡Ⴊ⌴䁑྆㟑俀碇溠ܪਥ䀡簣䧆䠭⚓๒Ỽへ築厈栠侰哏㑒筣䮷侓盜ᱝ࿮ᾱԈᚠ忠渠缡礫氇俪ⳤ䀨㌲ĝȜ٧動徆ῠ曑ໂ櫡䭒㐢…瀯ႂ䂛ŧ䓶㧓ͿԠ涝⫭澋昹倸㡥懡掀礥䱭炔㚩ᑹ䈬צዬ␣簢嚖⳾妥㍪晵䴲ƴඬ濴Ĉ濁㾪ሠ䨧⠶ဥࠣ䈊栈ઋᡗ෌澰⻓㴜ۮ⪾᭕㬴泠㚓㎶暩̨ⷖ㸀㫰ん⫡⇭༧䊉ບᴌ㧓棧䝦侂⦠̀ᚐ໰䍇ᩃ憾睿᝸ഁ䴘㏊琠Ę箺䍘⢐ⱺৣᦝ昱䵳ɦ㊬缉婓ᯡᣬ䎻嬯䐡瓡撜㏪⟈乴ن㽰梹䕓⪇ຄ紥བྷ⚟㱃ᨌw䄎䰽ứ໬紈ᰐ⺇䈠禸勧暁洆ṇ㍃䚃༡⎖㿓Ϲ匃⾇勮綿䭙ု崒姵㎑柖䒋᫶㏌湹结孡ۮ㎸犭亍㙎㧋㐂ٜط—㟐棏⏓㋜䋭႒♐Ҭ卛秿恾暝余̡ヌ瀙悓挆珬䝣ݟӾ၊⁓Z䴡ㄩ似栞⊓復䧮县ÙƝ⾶㦴⒐᠓俑⩡㙢瓙䏤䨷஋⡽僟↌ᨰ஁吜㭸䳔䂎㓼爱篈切淮悺摛ⓔ㴘ᦡ珫⚧䱯⭑䤬搑打撇⥣涤⽓⧠䳲ᾞ匼䭼づ᪈㍬痦淃殧冭唖šᲂ垯繒ѝ䆏℡̥偢⼢ᔠ俱᭐祢堼ᢊ潩䜁揈箢༳嚓傿⹾徣䔧໷Ὴ秹䇕凈ط綟剏矟溪崗❾堽吶昫嫖Ȃㇷ柀䱷ఊ㸈࢘忬؂狐ྫୂ繌ɸۤজ̖橶όᯯ坅沋᭭㿎絕氦恷簺⡐揟྇㼆ᶗ㪛瞤ᾃ噯㥞瑣湛ੵ὇睚⽖୰༬䙀㷺楢䕉㵗䄦ի㲰䧀㽤篶䱎勪ቦ䭁ᝤಌ榟末㟎礽杭᠕⋍掃䂏勢☐涐䰪瘥ද婳ⲅ繍ḻ坍㋫罱⟗ዧ⇽㲫ᘰ㤺癉㢦අ堾犷䡲㱾泓⦛炞无䮴ʮ⿶洤夸柎枣哛帯䙺揲濔㝻㺡䬽窸癊湨婒捾夣仲ᐬ牽㷽嗎ᄔ䖲插ᜰϨ峪ࣂ痙昃༆灮楌䍛溋⌐䨋ᐈ⠛䰸弾㒂纙梠匷䲶㬺妽ㆇ❫;ச䜌⿬嵩倪爙燎等⃍紒㩩妊勮昖嶛ᝳᐘ塙㼪稁桫Ꮆ⒖☍ῶ䖑彻绸䯗᠂ⷀ淸搛⨅怍ិ欔䬊桚▇⃴旪㸗柇柪彡㦢日䐠䧧歏皃⫕֗㌅彸⬭᜕⽔塕㎷ⷅ翂籷ᗆ〿㤶緈掖⻚ᶻ᩹噑濏塯㢡煝䎻潍⤊෴◗ℎ庹䬴夆⸻歍ᘊ焧ʖ帽䫎ㇵ⫑֒匐㗭⯁埕⿴孻࢒罵燫棶ํ乹᫕㙋勴畿ζ坻琤ᷥ㋀棆媣棺䓍ᵿ᫑ᦛዱ㗿䰚嵪祶屵㧕ᛕ眚竷瞂ⅾ磒ඒ䁸㘖欱噯烔婥㊯◖巋懔ώ፼旼䶖䝫役ⶴḅ㞙溙㶺湞溋Û縖擈⛿ዚ㮅ᗀ⏴嚔䴝ᯅ㣼憵䖃အ㳎愹㋖冔叟㧔ᛖ䃱്ᬅ㍈烬䳴㡖揯ս૒ &岱桨㴠㢎㺹൚ʝ嶃ᗹ哈㙴ⴲ⪣㾥唭娶渡炍Һ奔䎒❬橺ᮈ㛹碁廣㕠ҹ暨㱗᲍ھŝ窔礑෰ᯬ㜥ຝ眳储断櫚݇厣怡䘣䪆ഐ秩ᷲ㞄淁庑ଂᷤఠ估掀䠡碭㰱峪йĈƀį΃㼯坰ᮨ溱嘡漡䀥Ⴁ崑硽ℙア䱬ӆ㑐兰ᮻ杖粏㒸৛ક利ฅᰕ⟨澩头䀆癐晳彡奡牢䡩斁䜊槺╶㝂淦䕳㴠Ḑந㜰ṁ㱡槑户扞丑䡦㞫Йᮧ淌ኴ᠀烗嚎泹䠯㎏⠦偶◩Ŋ沙嶓㼆檠╓ɖ㉌礽ဪΞ᛭䷤审㝲丹䴋㔶畽㈸₁ኮჽ䗚⧨㛦䦥⌦䆪湹墫㗶懰ᶻᐁ禁壼甤玄቉ᦩ䁌Ţ⇙屴৖班埳湧䬹㝞⬵扄渊掽杄瑭婤㧂ᠬᶞ㥖ࢌ拽䍛Ⓨ盺A灥⟬沵怋㜺ᆍ䎻械䪯䱿㴥守ウ咕宺။¡帧㧂ލ廻ᛖ㓍嫹㸎ʕ盰砫富坪㭃姛ㆎ坰ᣀ矡冎犼⧔坫栫凼㮜垝í徕ถ憍䕻◗美柌ϗ宁圎涰䢐瘠温帄㊖梽乛≠⡂〡䅑⎄儇᷼㯊瓏䈫寧テ睥疨ᆗ夌䧺䷖➂曥ᷙ尅㜊滳彂㽮氽曀䛖完姾秜䢘眘৉㯤矙潡Უ㉰惽坛喕䃁ᴿ☢ᮉ盡᷺▶睪乭夛㹮獤╛ᯱ唍绾䫘媷䁍䃥⁢䈉∞Й৘网幡౦剎奋嗞垜䈶條瀬睔⊰䚥ིൔᑛ彠䚡冸䬢侗硔㷘簕憳沲᭯㞾梁ћ᷀⨍դ嘡噝⼒࠹₪䄮็彅ξ縠ছ傰ᤏ᧾ㅓ垜ं᷾ਮ矍涃壄߮桍稳漖ࠣ׻撥㘭相嶵可㝪㢫嬿㼖玉眃ភ▌ዺ叜型滤氿㯈愝氧娔ڜ潑䝓儗ك䏺槺窅Ἀᷲ箛ᆁ淗屛㛮潽漪ᨗ瞏᥽⣚㞔㻣緵㪾Ɲ瀛報Ύ缽䓛ᚱ瀎㟼翞殖⼇淹宅㚞沛嫋㛞璀␠/對㉠㉗徂糼⑙੧眱磣彷〠᩶၌⁲₪䁬ǴѨࣈᕀ≠䤆㨠᯾堯帣✜‷␜儓澋廟㐆眝牮耗䐡㟺翑Ή绨冶ތཨˋ僠ৈ繭攛㮗╛硝㇙⢈圜巻寚䄭ƚΥ࿾浱岈⯠ᵂ䯺ⷞ垄ᛮ㷙⃻ᅉɸя㧂‘⋀ᨯ督嗾樥␢Ȯ㷵ऐ₀䃇娧㇜絽翨ഗ丏瞢⢕1⠧瀼箻჌涚װ燚Ԡ઻疗栽㗺忓ગ⼇㸄仂๶୨䀏㯶牮梧喔೬ќ㷓羄儜⏑ކ㉄Ჵ婇㍁烰ᣀ礮媕⑂⢓侈⁑傓㹙睃泇峰瑈᭣瞧甯ᘌ†ᢑ⾅ự᷈Q䁳澏ʈ狱瑄㵀ᬡ洼珿⪫焀ᛪ㶯ހ⇬ᾤ䋐秱杰ᇈ盗嘼現Ҩ椉懬䦷ގ࿵洬㴔ρ杝䁧緗Ҏ楺ん˥ᇤ⏞筆癥ೄ㵷♿䵔₧ᴶ┮九⒞叝ሗ⑬䜮約ṙ寨磁晩楧唯ാ甦㒞焓㡐搕㯢¥ϺΛ㥨፱䪛⭗䂥呙堣ᎀ㈈␪䝵ຓ瀈㱐糘ᣣ棧ᴗ柠ට⯘犋ᑚ揭㮻ེ洽崨猥䬃继㖯᰿傺岚坪汗䲏簂癪๲㮿㽐䐄ഀ㐠㹡偢ᒙ䀬੘.恣恽ന怾චݰภᵰ沼䩘焨 䠯Ꮌ悜乿Ȫ㬡౉掳搠Ⱑᘡ㜧ખᐷ䧧ࡪ惲侰Ⲡ㾕Ÿ࿵䎓羗╭䬡撘̢㣣㧣㹆䁩᷋壀஁竳捛ড嚼嗽ม࠰ⱖ灗宀兰ı᭸綤月ܰ෠ᶠզ丠㸸䡆むūưƠ֎槽瓰牍⺣嬧稦‮忒࠹Z憖䃪رⒹ渠ಠᥡ㾢➠㬡$根c₶Ǡ䃌ᒤ焹爳熇勯戠撾两㰺е䰨䡫ދᶰДù罸㉐渠瘙䶣㴭ȯ㰺搋₞䇛Ỗ㰌粈潢筡灠綣窓䲷ɇᐄ恉俧řѿ㯉晰ᧇ孠ᚿ篻燢ျ刿憼࣋䚋ᳺ䐼籙瞈☸≡ຢ୛ᚗⴚ样㏋ᡤ䂧᷾㻔̮捰Ĩࠡ䟯牣劘崂瑘Oᄞ乀䋕ᦷ㤹燽秐壮挨潟㚑愻樜࠳BᙠĆ㸗仂ከᮇ嫯ၽ歆䆐ᴱ״䘞ᬬྕ沱寄糪漰㰠副ڇ烝⯆ᐸ䁞ఊ❢ྟ湀݂祥白䀨䡀Ⲽ㵞ᒟᔋ䧪叕❕঄泪㦂绩沠ᣇہ⪾╟⪗3⧰厠࢜⽥ἨǴ೉火朷൮⛀⃦檞ޔ槬䀣➀­ἄ㱧演ᛳ瑛䛖ຼ૾㪔ऎ崄䘲ᮔ⿸徘曪ǅ爃愷㠡䑾┏ᦝ猪⛵硓烖䄅Šӂ纑甩䴷݆㱡兘禑㌘Ǧ叫©∂Ȓʈ२⏳氐䬡䤢Zڨ洚砡墔㢬⾹ờք煅摳紇湮䉿⩡碬․橀䗾惈䴦㦜௡籫欷繏ż╝斒ጛ䘗᷒绢⾪干䏪繵癳䙷祮㳭擞ও⢬☛⯪坲⼵ứ㤔ε爴ʷ䅮㻀坝⦞匓◳損᠖俖瀉㿓ᛯ䣫味㱮㠍糹㦟猞䗬殻᝱∌帳嫺眅揨⤷ブ奣à俑㤄⤙氆獥♲彑㹄ǵ櫋啇ᇏ牿祛ⲑ⬒☌䠮᝝⿦崁䎴翥穫勇䧖㕽䛝ঘ匒㘄䏡⣳⻌廭㻋㗇❫拷⚖ٿս⶟綝开什ࠀ⚎崲׺粉盫䇷婪㣾ۺᰀⴌ⡇䯤䝔乥່䑛ܪẫ巷♮ོǝઝ⬔㗿ᐚ垿⽒尩㶚簕簻伷䟎;¢ඒ܍䷨䯑ឰ湪滎㿴笭爃籗秏⃡瓞⎜嬂ⱺᰌ១࿡ಱ姆癭枋䳗粏筿秾厚✎丛௉ᮀŬ⁳㿃㒱硍姗摁瓿柼㊔挍ᘏ௎㟌滾岓䀊瘕箻桗⥯੼㷚玔ܘ㘗寑㜰澎ᴊ㦦碉登嗇⒎୾ᵟᨪ࠸旱෿ᯀ㞠掻㰪瞭浔㻗ȗڄ叝宒㜌痡㏸·⿜廲㡎瑮ƻ揗吱份壙㶔་䗠吟坯⻄尪䗎砕玻杷憎㽾櫝疒༎⼄尐矶⾭ᷫ㥲ネ捽勗夎ⲯ換⶟ވ盾௲矘澕岇㳸࡭瓇␠ذ፾䉤䄡㜟䱵ᰔᎻ漢德㵪祽恻柗垏㳿巚垘ܙ师導砜澹崫㦲牍渋磗儎⩽畛⦐弎㘐篽ៃ溃帹㲾纭末䛗偖篼廜撘弗恒篓ీὢ潗嬴ॸ׉啇⽎≯˻䄗!Нᐈ㸾䄹嵛㹞猍曛瘗恱痽寜徙漌෿⮫瞣⸿庰稖煕昛瑗㠏槾㿝⽝缝Ǫ᮵堟滵岹㴁⠆甧稯紇ᄼ帢⾐㜝Ӭ~࿇⽢℺ɛե欋稳䤿䎍˝঒ଆ8⮨垂糂崊֪眡殔ɷⰡṣዞ愔㼎縝௺瞅⺩悷ᩊ籨Ӌ歷㫰䙞俚瞘∜㧵硌Õ⾺庵㿪玃燛矷滏癝秘㞘ᜁ⧵ࠏ྄ẛ彉㿁盙縛䒗粎慜ᮽ㠿న㸓ࠈ瞋䇧彚㷁א⅓䕰佯祁絛ဣᴀ᧰㎲⃁俣ᲑȢ現瘘ᚰ偏熼㥜暕紒㛦枩佬⎆㷬絨ὓ憇เ喾⛾䧑ⴚ㠧⟂⃗伋἖㥢粬ȓ䃯▦ၾ㭞ຘ᨟姱᱁杖偘䍁㺹篲ና淐⣈羿᝚䎕ᜅᨁ䠸Ꮥ朳嶃㸁❃犍振ʏ䉞೬ᴙ䞖㡏+ᝨῙ⸹䳙瞍憳䇀惏ⅿ䋜䖘笚ᘆ䞡࢑⢔㵅㳂ྕ朧涯簿᱾䲚ݞ→揫⯌導ặ∢绪眍绛曡朿祁侠䌑琪఑߆矴ᾣ廿㴑瀳砻晏ᰎ媽⛘ㄑ缘扊䯀ᠴང⇀ྩ痸憋巇Ⓘ翾办᚞甝琝㰏➪⎒㼔䟩爹械ᢇ哐╟⍟ᔛ䰮ᨎ梔伾儺㻆㤕ཱི推㕯ᳯ䐡獙䔠ⴟ㩏⟋柽᾵㳶㯜硓態縇ᛯ獟䚛甙᨜⁈珗孓ḭ㱌笼瑮ᚐ⾬ᖾ᳟⃔䊭怫㏮ḑ佒供徔䓹繫纴╏節柁⟝㏘愄䜝柔睄当彤㩷※槫塻㋡禌溜㇔坲᯦ߪ伟Ἤ㴂篑瘭紛港从埽῝箑∞緾ៀ佔Ἡ㲌耎筕璷尗睾✘秾⸭☐䳨篶࿪澁磄笀ڳ禷傠棎奜絝ⴓ䲰᧹\"作庪㱻劬牸ٓ像媿⋟⪘䬗⨃ᨃ⟹〒幏ᵊ箛㵹毇煯䫮௞⛿生ⴈ㐖垭⾃ὗ㳾㡕羋篓燏浾獜瞜ⴟ慹㐔珙惙⇶㸗㭍焏䏷斏櫠⾾ᾣ㺔椩䤊瞿※䇰德ᾨ㓒᳇䀠ध㺸㇒䏲їপჷ朏⡎瀠惟᝔ⲇ毦ᯒ捄㜃㿯㲩縣梫槯䥛䢝䣜渡⪈帒ࠔጾྐ纳廐ࣃ昇檯㜣橜招䖝稃娎䟣ᠭ‬㳶ƥ羫搷慷௠噞↛㖓丘握ࠗ坤炼㵕㼥眃殯窏ሿ秝㆛礙眀ḃ篾㟯湽㶧㹅窧擳尗䳮婽㿜┖戅ⷫ吆漷䅒㺞礍王矁ᝏẑ㳜⍜༑㘸㯫偱潵ῥ㰾㲽烳祓䴏ᚾ૝媝⟒ⴓ吙㐅潝ṟ㸎绽炛歷爇淿䡼̜ẓ洂߹砆杇廭㴾罝疋猗怇涀歡㋙唞Дᐆ柵῅㈀縠糦皅术眨ᑞϽ儛妑䐉⻁လ彲㙈ἒ纠Ė狻众洏ᖞ䬦嘖䎄䟥ၒᾏύ㲈练緃皯濯ٞᗽᤞ✔؇嘋࿘ក徱㼩礑考敗筗硾ὦᆟ㈒䘌嘄濉Ᾱ径羆紳祣潗佗Ἶ犝匞ᜓ㌚Ꮼ䂓⠒⃴籄篅秇懗皿♿㪝実樞昊篾➾濼徠尖者瑛灷喿䪾ຝ㍘伕ᘌⰃ倆倇伵㴶㨓熎可塟潟溟疛稗嘐᠈栀弽倕㲾硝焷皇塿棟掾⶚亓䨁砞琏枿井䃾綕竅礏䥇嶿嬽糸㘗ಈ㱑栀潆⚴浳窋竎俄w䐿ᓿ⣙ᑒ栁理޶彪Ṵ㿕純稓栁䟈ι穝纜㈞Թ䠘俴⼥⽦紨嶑綃稷惿塾柾朘਒爈⠂怔⽾ῖ缤绥考穯繏圎ዿਜ⨘Ⱉ⠘➶㿇㻍毞䋰猸֧勷撾垝嵙帚明奝澤彦㺾粹綛纇禔▿慾ề䞝娓澞栔堉澠罺㿮窧狋毯嫏痿᫞ማ䐒ᴗ㰈⾭濈罭㴺糧熛朿柟ⰰ䓁ᥧ嚝䤝砳埝恢⅗涎܀Ϙଠ㦟‮㘝⬠暗6怊⿂⾶翀Č确煯砧琠ᶎ䪜亚枙Ꮛ俾㯰䤟ሞ⇺ާ眇撽刟搞㔸㆑᠝ᗴ濁彞ỳ㴸笊篏惗盟屿Ǿ礝渚瀚ⷲ倊澛ދ㹛簞秿淍䤻᨟嶎篸ທ⠆㔍ዋ缳繉ᶒ㺥ܠ̘㒯挏坼怚埖䎑ᯠ濅罊繋繤ẞ渹幦绞ṻ约绲绦纔ẻẬỴ弃渦ᄇ繓滀㚔仏缏縢籡幢ḣ繪瓈ş绊琥Ṅ@⤒⁤㻱広㚆ᠤǌ຅㸢倧湬滪纀ǋ繘弋繍漀ŀƠ渽湰Ȁņ縪㼁ủầ㻑Ỷ繕廿满ჿ滮䃔廟ه乢Ĳǁხ䁲ţѸČၛ乃溭⸪Ɖ僿滙Ẫ䃻縺⚊ŗ⁃滈Ǫ廿滈İ¥⃊ǁᄑ₞䂪䄚ǆƐĆŦĠ䋿溆ƪ䁸缈仿溾䁛⃿滼fņǄ暾Ƃł繾ƺზȞǤ䁀㺐:Ķ⸮纃渥㜒ᓎ伉Ẵ㼍帾繽廦㺥ẜ庞纅ḱ亿㹂幖㻩仟㹳帠纒廮㺓幀繑縰绊廀縩縰㹁㹃ṉ繁㹽仨繹繆幱㼕ūẑ㻙绷幐Ǌ⼜ƹ㸠Ἂ湙㻀㘴ŤȌ儙㺶⺝纗纷㙪甝ŴƸ盼Ï㛨₳繑廔䫳ƃ盓Ǆ皟纲纔ļĬĦ绋㹛㼋㺋缌Ļ縲㹪⼛縱ἆ繧纨渻㙃溏㹃溾悼⛿溵䂀ဥ⻿滋仞ŮĲ惺Ő‱ǟ滢嚨Ź㹝ƨ㻀㚫ƹ严㹅廃ƈ皆ᡠ䇆Ⴘ盈ș໏฿缘㹄⹏绐䇼ᑔĠ弋ħƕ渿⻌ĸ帼Ȅḻ㻙幛繹廔ἒ㻏湜Ŀ湧纕帨ŨĻ⹈Ũ䅏໼ᓔ繸Ł幤溔䄮䀥ຄ⻼ᄌ႓ƄǶၼၰ|䇤㻯ỪỏẊṌ年㹺Ṃ繝㺂纝㺧漟繇滫纰偃㼆ḫ㸳㸾恰Z¿๾並ᤔრ䉻绳㺕⺊纭⸺缃㹺绸䅚绬Ƙ䆛ơḸ䇰ń䆧㻜ȉ㻆ဢǰ༏ǁၦ䚺䛿湚䛿滗ǁၫ㹃滉伎ǒᡃ漋幃湵Ń滈僞Ǖľ䄺㼕幬䬒ᓊ⁶ࣻ久㙘䁤䄎䇎桒愂伎ẩ㹝盼Òᢵ恅悃Éܑ:䙧䁡䆦⛛䂴⃽ຐ©⃁䀧㙜䘩䄭曹皬幎縹ỗ㺌廍Ư㸼⃝幏㹉Ǡ⸶㸿㺡繭ၹş㺖㺟㹒庱繎㻱纫开绲㜑繚帵ũ续乡㻐纉繳ἆ廧弈繭Ǒ㻸绞付绹䅡䀤繫伍Ŋ㹮䈙ハ伏亗㻙⃊ᠠ⼍䁁繡䁕ၫ䛗䆙ŝᢷࣴ䆞廀㚜䄢䄸ŃŬ䈔绅㺼䇣皁㜗偏偭㼐䅳繪瓠↭㹿๋ī综㼚䆸䈚繋㺀ƶ䆬țĶ䅁ủĮ䅄縻乇㹬Ṕ弁䄩⹡Ȟ盨ზᡃ湢䂱盿溝ພ๎Ɯ䁞䄣♦Ȗ纎䅁ƁŴ仿渱䅃溉ǚƶĈ䠨⃚ȁ亄⇆㹃滽帼↛䇿湢䁖庌Ⅎ⇁ၱ䇞ƥǡ䅍仁䄪ⅿȔ幟ǭ䇑Ƃ䈑Ľ䆼廾绩Ɔ㺝䈞縣䇶㻿㹉㺉仙Ź乮㹠绎㺊幫帰纓䅐绉繵ǚ廉繒↋䅑㺱㺻䆧廹繍Ǜ䆾繣Ằ傍以绅繤综ȋ亻乽ƼẛṄ㚰⇴繀䆛⻟䈗绅ᳱⅬ纁㛯偻溭䚕㹷㘴䃼纵᳜纍㻂䄽㼂䅿ỽ㻅悔㼚Ἕ㺋ĠŌ㼙⺆ẃ㸼㹒绫㺘Ạǉ度䈓㸵ₕⅫ㹪繻Ǩ⇛ǈ⇶䈈⇤䆛㺆繅座㸹㺇ǞǢń䛋䚌℩企䈕ἁ䄭绞ƢℿǞƼ⇿滢∎Ū∕ڻ℣⛒šმℾ傇乇繪湣Ҟ䇿漌ၰÓ䂪ᡊ↌糱Ś㻍䆎绋Ṻ∜ᑩƝ廝䇅ḡ繦∁绹ǃ䆆ⅭἙƶⅳ䄾㻃ồ䆅ȓ䈞㺫䆮⅛幕ț幻䈎ⅉ縱㺏ů℺瓩㺤继䈁ể∄縷绀㛉↡幟䄰ṅ㻔䩘戁廭益ჩ䂴䁚Ĕ⁻䀲惄ų皆ᡐÄ慴䀴愴䁴懟绐∘䅜㺐幸䇼㹬Ǜ繝Ω纈⇜愣↸∄䅱渷Ǿ䇊⃏ǖȶ⅂ℸ@㺎ǁဧۄ繡ǹႼૅ惦灦ฦȜ↊ǜ⇫∞䆪眍炈˚Ŧ粶Ä䁼伟廖䁫฻↯亲Ƕ懲∛ↈ纱䅞ǁ䅮懪ℷ㺑䆏䇘⻩測戄憴戈仿䈆缝绬䈈盾慬懠溩䚁㛃纉⇯䘼繂䚱戛漖溒傌慲繖䆜㺲㼞滻ƚ纉戍溝↢憥廗庄䆧绂慡Ⴋ⅏缃眒⇖懄曻↪湋∖၈傌ေჺŜ…༊㛿ŗℾ慠ṇ㚑懀Ḣạ憟䄯缟ᄂṣӳ䃜ü䇔懶უ懗⸩慸ἅ↫缒䅭⅓㹼戌慜慤䅹憌ř態慧ť幣↱湋晶瓂Ūǩ䁺慐亱纇⇰ò憴ⅈრ䄧慏倷⌑䛞Ȍ↋⅙绚ȍ绞Ȋ䜕၌↬ⅣѦ儔僮䂻䀸偃溗䂔℡Ź䅎ƿ懗㙦僵眙纫↗䃅怷⊋満ᆠ⃨‸H僋ໞƴ䅱ȍ懝Ň㘳懑↚漑Ↄǔ䩘ᇊ甌⚽䁱懰晑戈♄ሄ漑憯ỳ懒䄵↓戔ǠǼ愹憻纆䆺ǽⅢ慻愥懇ť憯↷ưĀ仿溒ⅶ懷乖憂ᇑ䇃䃟ǽżṩ湇㙴ᇝ縡憀䆴㚌♑᳴ᇤ慀瘵⚇䂽傄ᆣ暿缈⚇䃼ჺᄴ⹔ᆸịǓ憭Ⅼᆫ憋绌ᆧȌᆰŉ憛综ᄧ络ᇛ憢ǁၲⅣј炕愪Ǟž䄍㛢ᅬ傷仿溮ぢᆽ໠繃演䁦䜏绢ᅈùỷℲ拲ᄱⅽ繇㚦ᅰæᆪᇀ䈘ሀ䇶ႉᄹᇣ繣ӈǼáၔ懢ຆᡥᇫۈ䅩庵℻Ǭᅫ懖ᄤ帰Ģ愻慼Ǆ䅎ᆐ溠瘳⇺䙳⇁ၫ⇁ၣ䅕憿Ļ溆䀼⅚戝ᆓ⇎憲ᅨiᅾ㛹㸠䅇㘵ᇘᅥ㺰ỶႫᇯ绩䂪䄇䅌暀∓ŋ湏繻ሑ幛ᄆᆐK䄫憨∉憼ᇋ憻㺤䆋㹼ሙ戍ᄧ㺻Ṫ憘∎ᆂ憳⇶瘻Ⅷ亲ſምᆧ↌Ⅶ䀦傡ᇡᇭ眅伅愲ᆵ愵愡ǔ⇞ơǏ懬↴⸦Őᇨᆙ㘨ᅐ໐ᅒ✙㙎ķ⻡䅢䃅☦໼¨僁䇘冀Ę冤决ᄨƊ⅍庚㼍䅞↩Ś⇏↚∏↦ⅿ㹿⅃䇁纃䄱缟ⅱ繥ǳ䇠態廥ȅȀ慭亰愨繭乎∁㼋䇧亭ƾℶ幙绔儢傓产䈉䃡↍ᅧ㹘↶令䄍灛伎傛伛䅨纓縮懇乃ᆳ䈙曀刊廷乫䄶凯仺瓏幾两|义㻂仟乷䇝ї䅋ң廲怵Ế兢儴㹱⣿序⁡晠仍伀㻂凞兿廰㸸⻑暸ሓᇸ漛ᅏ廧晫ᆢἘ懸Ō䄻ᄧᇰ䆑儼⛃憅ᇋᆹ刚⛌慓慇ሓ愦䇶ᆬĭᇍ漖ᇭᇗᆙ懆繜ᄽᆎᇛ䃁䇏慷惞Ĵ⅑䆵慟ᅛ↰冶凒ℱᅸ兄眎Ĭ⅐処Ʊ䇥绍憩ᇱ准⻔䆉凸ę凣Ūᇹᅊᅍ჈Ȑ⁹儵㹏慛ᅜ䆒ᚿ຅湳懧ሌ成℮ἇᇀǘ䆜慲㹵兛Ɨᇕ儯ᆣ溜ᆵ⁣ᅣӂỲ⻞ǹ⁢僽༗憤∗憫䁔恡ħڎ⻞ǻد冐烞ĮƔ⁀ㇶňᄽ乡Įǜ!ᆖ憽军ℨㆶẈD冞⇍儳䛊慢䁌偡ƞ亸ㇸㆣᆼਜ਼儤ㄹ㸠ᅃ元溏懺䀿懝几冯净凂ሃⅵ愦∗愳ምᅓ∎ƀㅣӑ⁐兀ᇝሁő䅴䆟ǒማứᱭ๤炬䇩兡憔慤ㇸ㻚ᇺ᜚ᆦ㈻䃹Ⅷᅩ戈䇬ƻŨ⇇凧冋慻㼝⅕允ⅇȕ優ຌ䆐䇯ǊຂↈČႜ䂪䂁♡ƈ兠ㅪ₋亣ᆎ⁻䚷İᆞ皶㇅晒憫Ⅷ慣懰®Ńሔㆪ⇽凪㚐Ṉㄣ乎ȝễ惟冎ℚ惎䅣Ӗ䄇⅒✒慛Ⅸㆦ刄儸ᅢㆱℿ䆹⃘愫冲㆝懅ᱪㄥᆺံ乾悻籴ㆻ冃慍ႅ㈑䙔悵㈓纥儧凇ᅅ出ㅘ䆮ᆇ刞渷冹憻戗ᆦㅛ慡☷≔ีࢾ䈑䛁Ǎ弄ࢗǸ¦粙ၺƎ䅍刞䅝ᆒŭ縫↚慤⚰ㄭ憎䈋ٚ㚀儬ㇽ刉㇌ㅽᆺᄑᆺ慍Ἄㆼㅧ偢䀡㈗慭纮ƌㇲↃ凡䅣凄㆖Ģㆹㅒᇹㅇ㛕ㆨ件㈔⺀ṩ刈㹉凅᳿ㄵㆣ懎瘾⃡₌绕㸴ᆝ㘰燪ㇵ惊ㅕᅉ愺ㄷᅺㅷᄤ䅒㺷刚㇊冐Ȇᘶົㅥ眆ㅗ၁˰ᇭຈâU盓儷ㅴ⁖¡ㅄ䘰煡ŷ⇂ᅡŃṡłᄾᆓ䀶İ燬㇌๴懱䅾ᆼ煬熧㇊慜煂煒憴煘ㆃᆥᇞ㇧ㆢ爔䂙仳∆Ȕ愪燭癐ຼ଒熇㇞䆃マŵ䅣ㆳَ༒Ǳ㆞ᇾ愬ㅨㄨ兄䜚愮䂪䄇ǵ愩ᇐ籓ᄧ㜟ų兇㚜熟ㅝ懪ᅅێ煅㈀ì仹兔⺆湮皛冨熬ᇕᇅ兽ↈ煭ላ懵凝ㇷ初ㅱṯᇞ熃ℤⅰ㇞ńb⃪慏䂈ď儼↔ℏ䁙乢煣ц䂏㘦ໆ䃅仯ŵ䃙䄗ㅇ⇅熓ㄢ焮ㆨ戁䅵熺ᄌ爇㹳ᆨ×⇷㼗↖冯−出ⅽ䇯㼀Þ缚↉ǥḹš绣䅆↲廟⇲慆刍Ề繖⅀愢冀態䅂克䈂先纲冐慮ℨ憒冽帢傈ㇲ幋㇈恍绮ᅧ㺩熸懨īᇞ爓兹ᄥㄩ∅ᇞ煲㛣ኇ༌繒ỹ滯燭㹢䈜缙↢繽㺲䅅⇝㺔ᇔŨ煆ỵ⇀弒纺纼㸭⇵滥儨ℭ⻍K繰ঽ↺ㄽㆍㄸ熷ᅑ焦㇘焭兖燧纊Ĭႂ䃮ẞᆠ偠⃪懦炢⁤ষŤ㈞䈏倮䀰灚䀾⁡Ɓ帱ㄲṲ糽〠ᇜㅀ皔煣懼ਂțㆬㅍ爂Ɖ㈛∈ᅟƳ凼ứ渿煗熑↗焤ለ瘿焴伊兏燰熏熲㫯ᆢ䇄㻢䈄㻎纥⇢繣ễ∂繭㇩懀ঽㅇ凈ਈ焼ᄱ燍ሖ䅄座㻯ᅩ焹㇈滮缊℥↺⇝燯∔兝䆬儢弉ƣ䇡绿∌凳焳䆥Ɠ燥ī爜凵亢克爓䇁刚刉纻焮懻熻熨戎২慪凣皈懁⇘⇯幢7䅆琮冪凮兞怩傦眎几⺾元庎椂঒ᇸ湪঩凝戗燋ᆕজ໇䅵ㅙ免၄ㄪọ㹺ढ縿ẟ爚ঠਛ処৷湀帰ȅ兌Ǽ懽ㆻ绶৐ǖম䇚⁏ᆭ冮਌Ẵ党঎ছ熝燡乞纏⅞ৃ熞ळ煙Ǧ⅓煁঎㻜凅ū爖↵őঋ煐慒儻䈐懩৛熦㺪儥१䆖䈓঑Ṗ写਎繎充ॼ盛ₗ䄱亓䄌༃䈟↛烵ूㅐⲽलㆠ煲ㇶ္㻊璵繕㻻湐熲㩨䦿熺৿燞儥Ⅲ缑⹲䈔㹠ঈ䅀ृঀঃस঵共煸熸क़熓ऽŜþ䀮এㅮোॽ爋দ㻽弝燻৾ਏ㻞ি∟㺌凕Ḽ凯䄥Ǡ绁ই঑绀憷र懷৮⇗ह绲兛燾℻ॗ也幈ᛧ缟燺儺䥇熝㈈䤺䁩䇛众伍䂿凾帿ㅉሀ✈䧲ঘᇒख़ᅍᄈ䨋ᇼ⅙仈感再ਞ煏纮䨗儈Ŀ㙿煂䇸䧟焲䄣৲䆤䧵ᅁ焸䇃ਖሃै∜憴䥝ㅓਛ㻗兘ਖ戛ℯ慺煉㇖熎慲ᄰ䦘⺎䦐⃮䨞懗燐䦥㈅ᇹ䥮䦳䚁㘽灰䅎䥅܅䧫Žজ繞䥚৘䥔㸠ড䥣ঊㅄ䧆ং㼆঱燚㇙懴䥖ঝ繃⇇䅧總ႋ⇞ƺ燁♏六繕憯恚爒⃀盫঩ᅌ䦑Ɨ㹨愼䥻৚⇥ỉĿ⅌刜䦳熁绛䧧ূ䧇ॠ戇঱৫焮⅒䧰憕Ɨॲ儾↪䥛䇪䦉৏৪冹ঝ丫ख़৖刑ǟ঎凛䦓丯䅀䦼兏䅸⻓ᅮ焲਒ᄩ倵䦙䥒थ䦭঑☰⧓ƣ㘶䧅ᅔ⼒爔䤸䧽ॸ䤭䨝ূ縤䧍䧤䧠廄䨁䨄䦳ৱ䧳৏䥸↏滚䨆ᘶ䥁ᇟ䃕煻倵䤷慌愠ᄨᅏ䄁䃰ᇤČ⧃ᇘेㆎ䆻䂈ᇇ绊Ⅽ庽燫䥔冯䦋䧽䆣煛ड़䦛জ䨃幟Ⅷৡ१䧶⅓䄱ঋ弇䥷৫䇒䧷䨒䦗䦯४䧯ঈ⧲幁㻙䄐℉Ɔ⥊农ƈ⦚䥺兿㚈⧚ᒆ⥆䧩ᅸ慇㛈⥵缕ा燴準䦁㜕继熵䥂䛞⥠๾䦸䨕䥽熭䧥↩⹍䧡熶ᇲ纁䥌ᇤ⥫慳ধǑ䧻我䦋㙢ŗ㇭缄㇯㻚憯慍ƭ照ㅳ煞㈃䥰儬朔⤦ᢙ၎繢Ⅽ煾繢⇖䃼H偌ㅣ戕⥈偕⦷Ṁ⠮ㆀü∋ℾᅲ熺ၽ⥜⇘ण⨖㻡䈁䃽ศᆞ䂃⦸凲↪䃕ㇸ兢Ǔ⥦惐É䧈幼⦾䈔䦪䄇戔煵總⧞Ũ䤷⌜⦱ᄾ⃣㛃ㅤ♅懌K懜⥿憠伛憾䅞㻿湆䃴⇲ℼ㆛⧋廛⨞䆏⦌⧏⨎㺣⧿⥸'⥉₷Ǘㆾ儃刖煫䧚偰ÑÞýძڡ⨙ノफ़䄅ạ⦊况煦ຊ䧨槥粏㚈榐榧煹⧧䦩乧熍ႊ廝庼䧨惹ỉ৆㺻䨚℣ᇌ光㻠⦮燢ㅄ㚐榶䧫ᄤ慂຤榸盪廨⦾燀绡⤸⧁⦴㼁⤺䤦॒䇠ु䥆ঈॾ滝䤴䥝䥍ሄ⥂愭冢ॅǛ㇡㈀儬⧫Ŭ⧮Ŭ䥗∀椨概⨌䥏ⅾॴ楬凜䥛䨒⦡প⥼凓爘槑绖↲䧃Ṟ养弐繗ग़⤩হ繗䤳並⧘缔楻๎⨆䧀繐䧥㹠熆ᣝỤᄤ凪ै䧊४瑦Ƥ凕䦙⇞䦝ਞ䥘⦅∔ᄶᅐॵℽ䨍㆚ㇽ䥗ᅴ䥉⦕儣ㅺ㫆⨅⤴䀿光焿⨟ਟᄺ槝ᅦ糞Ǩწ⧿溇䂠榪煜燂燥繘ㅚĿĶƐ僭⁃湮䚼⤼⦋⧁ფ凄兡ǂग़槢⥍䇂⨎绋䦦楲⧼䨝䇆榹Ǧ↧৔榧䥶∓燊⦰纇䥲䧢冷䦫䈋燐憩ে弚⤯䦦㻥樆⥀湛䄍楦䥉熓熮庈ㅞ樋⼏䈒ሁ椾⦫兵䦏榪ਆ簠亼⛼槷⺓䂞䃟樈⦕䧺ঁ⧸⨘䥉概楑⧁䦤⨑⤱煒槙楑䨒椣䦻Ṡ₾䂫৘থ⨐₵⥕⤴ਅ⤭燙⦧ㄢ⧧↺ဥṆę⻑v㇀榑䇚槴兓槉ल⤣熴椣廣燻䧫槔構椧䥪⤻榁ॻ榖℮槱ॺ⥷䦁㸻熎⇧椸绒兾榋ỏ䨈᤽繹ㆆ䧜ᒦ籟楨买⥶䥐⦒ਅᆠ᧠᧿椡䀴䁍἟樈⛪ᦚᨒ府槀᧝ঽ㹩榰ᦦ৉楥儹榲槫懱熨ᦸ燨ᨏ঑䧮䅸᧏ů慤ᦒŕ⧖燺椳優ᦞ楪ᦠ᥂僮㺡楋ᇫ冁ᨚᦸ眅盨䨉⇈䥪甑᥀ᨑ楸⥶᧭䧘⧱⨉槑⦐ᨕᄩ⥶䇒槱爙楗兝烊⺒ᦸ᥸H3⧓䁪仦䛡䈔債ำ⨌偋⥘ᦵ熥⨘ᦣᅾᨙ⥍槓⇴爃榫䦳楎ਔᥝ爂⦓楌᥷Ŭ㇒⦆榠䧆↶槓廪⦻榜击樊⧛槣Ἓ概冒䦎椪䧇槶廾槒᤺伒ᧆ䥁᧩᱉᥌椠煡榐䥍၉ᥲ㙭缘㈞⥂ẗ᧻䃛凔ᇙ⅝य़熩楥⇢榣৹᧯⻐঑⨙ᤨ᥄⥥ᦙ楈ᤡ憣䨏䦠癥晢ǰ姲∇ၢȐ夼焮ㄣᆝ᥄ᥔᥲᆔᦍ䄬ᦃᦾਓ槦槛वḼ᧟䤪⦋楜ᦠ懆凫ᤢ᤻庺⧮槺⧂ᥧ樎樗䦛ᦾ繏फ仈憎᥇䆰太ᒿ䦷䇥य़䨆樗䇠䦕纠⧳像䇡ᦷ煨癯᧘∇᤭঺᧶ᄐx㇯ᦸ盖ゎ⸱榩ᥱ槔䩊奮ㄺਜ榀ᦢ椰ᦹᥰᥤ䨂樍䤮ᤱ䦹樈ॶঀ姣ℿा᧐姄朖姟ڨ姄曮妆砠ᅕ煕憆⧾ㄥ⧍楧∈姳ᆸ夯∄楘姄椬刘奒⦤娃煋楄姼᥶楇ॊ⦴娖槴姲䧢ᤧ楻ᨂ᦬姛ᨑ㻓乩㼉৺䧑燃ⅿএ廜娟仅৤姿伟䧢姢䥵ਂ奔䈒ᅜ჊娏槶䥫冨z娋湣Ӄ繷憦ᦦ㊽妰⦆ᦉᨀ᤹ᦱ⥹ᥦ঍䤤⤶奲椻懮ᤸॅᦑ燮䇸᥇惘ਅ庾幨並Ɓ䁒㛞ȟအ䆡ᨖ熹䧀㛝奕䨟㇒奖䦨'妠⇁ჹ⁾䀾₹®䃣㛽妲㪷奴慗奲ẑ樏ᤩ榶᥿ᤡ䥃姖᧭㈟ᦙᥖᄥ᧝⅀姎ᦣ℥榉⥺㬇ἒ↯恕᧩䃶粱䆭᧺༃⅍ᥐ儾奃滕㇪ᤴ䄅⤣᧛姕奏樀⚯姷姗奧Ẹǭ奅ؤ㥰ï奠怶盔熞熄㥔㥚娆᤿᤿妚৩楖᧰ᥙ᧐ᤳ妮ᥴ䧳奶夼妀㤾᧏⥘皵ষƔ⧞奞ᦺჲ倡㘫䥘㧧ᤲ好眔㦊᧌槡槶ზ䂑໻瘯ᦦ㊑⸬㤣娚奣奂楡䦒䅐ᤲ椶ৼ㥝㇜㥽䧓姸ৌ䪜䃘ਐヾ姝ᦌⅭ⨋Ӳ僈僟儶了ᆍ焮燞樒㧩ᱚ㥪㤷ᥱᦨ⻬缕⧔㥂䚷ỉᦏ娉ᦿ姌㧂槦奆㧆妆㨆央ᥩ⦭ᇶ㤪槌䫡暐偅⥱妞妖爎懘㦾懸ᄱ㥒妾⧛渱㦄⺕籛℗姅㻕㥑㦸⦣娑㧶ᦩ㧡䧩㨃妆妠㥱䧠㦄⨜㧅ᦸ᧎娂 刕ۣ㦞䃃㦢㆒㦕娀⚤ैㅭ夺᥇妓㦍䂣㙹↕ॺ㦹↶Ċ৏姭㨚㧍㦦妌㥩㤼㧆㦄䥠妩⧄⧩⧶妯ᇸↁ↬䦏ᇽᄿᇤᧈ妜∙㥷⦉䥞㦡姽燡夦様夳᥻䧬兤夢娍䁢䨆ↄ奜兇䤲䤷ঢᤷ䧉妻᧎椹奛ᦎⅉয䧌娃ᄌ姀㥹঄纛姎⦋㦁ℵ㤿槴滘秘⇋㥅仍ਕ㦤愴䂽ਝ姑㥍㥌㦍㥦㤬ᆽ㧣㼟妅兝㨇儷㦹㥷㨑燊⺥奘ਃ↛⥫ㅻ偕⥃⧇ㅽᦥ㨉䤡奣ᥴ典姃ᥟ㧁奦槌᥆槳ᦠ秓ᥥ⧄妑妫ᦜᦩ奰秩妛槐礳ἐ稃串᧐懨积৙姯䤹ण㦏䦑ḷ煓㧜ᓯ僰䥄㦫㥍央秇䇊琺粱㨈☾秄眑⁾⛉㚤ࡆH჌晋㛫暋㜜糴朎䀾礣䚰愅䰻䜇显䀥磑晅㤽慩⛾祊㥍ှ礶瘨ຟ槏焪ㄯ姹禈㚂䁈'恒⃞禀Ğ祌傡祇曱⁵䅕䇓ᅜ䛛瘦♁礦჊䛧眊☳oჸ祩⚭祠晇奝秬縺乄眄秅ᳳ䂣禈㛕祐Õ䄸䬕䆃礶惥禍⃭礼Ṁ⦬楼⛃秂⹒癷ᦨ礰b皁㛨ℎ⤻㥪甛禧ᆿ弓称急㜑Ⴉၽ秂瓧秝祍姗秊瓀§秔䩯秒盭种禈ອ㚣䄔ເ⦨m乩⛏离秀Ê璺ჯ秅᳀ו䧩⁢偵Ⴉ›䈔僆䃦ᘫ晋㘶㌒湼㙟湭㛻暋欄§Ԝ曦㨦۔穋嫼笉咬ነ碭㢦炤ᙛ㙉ʯ偁㛄䛵乮᫟噏ブ神㙜亪ᛸ֌榆ᢺ၀׀ף礼԰ֆᥰ֐僸ÐԴศ֢囱⃠傓䄌ᄑì亽僡祪䙈ף溈؈໭㙰๶瓱禔ح㪟穰⊔⫄׾䤄֕䀲´ؚ糴ְ仒㛔ֳ㜔֠䚬׵ौռ♶甌׶ၶ瓊琠D侙䍒圥ٙĥᠥᠠ㠥外祆⹎䤥㠠椥匀㿠岆娊ԥ嘆㐥⃡F䰥絚ဠ圥甥竒ᵰ䐂኶⣠渰峠⹡嚪࣢樰㢘朥㙤ᒢ尶娢⑲দ娮ʒዶ䥒攙㇆啮嘥༥甙䐠圥喔 ŗ˩ᶆ䋯˴ちʭ᭿˱˗ጩʬIʹ˰䌛厗糕㭈䋎䡨䁿捸䋋҆䌏❋ˇ甉睖㭻̒惖䋚䌆䌑〈⌾˙⎙⍂卺够灗ň傓୐怱䢰卝ޑ䋺᎑睫糅粦㓤睜䠹㝎፤⍭糇䋬㭇䊭䋼粤⃺捷䋲㭽䊬⢟˶╃䊳䊥ㄓ䋖磋䌊䓛䊧䌒愗䋛粲䌸⋵㩔p㭭䊺声㭹㭶╭䢖宒㍔˭䡦兢惨䠳僆䠢ᥜ⋍㬫紅⍤䡈ݤ⋣䈬⊳⍩ᑓ⌵琰捤㲝㹐捿䑷⁐恕㍀சʏ䐬⋌㔕㹇⍻梆堥ƙ^இᔨ䂐Μ䡼婝ₒ〿粃₃㹳 P匩2玊䭪獸䀺⁑୚୺塔྘၀ށձ⊨挤汀挶汰ࠨ絩⋒䰹⌚㎙⌕፥⋺ү栵⋕⊺ଭ⌄ဲ=墻㴯ŝ⋲⢙䋿⾄䍗孩孄卪⊧ʴ⋬㬾獥匵Ӝ糅㪀拶᬴ᣘsヂ᎑栯ဳ掄䂑❟卓S倣䋖㎞‴拱恔拶▁恔样᭭ࢊၔ梏糈ܨ拹䌒䋊⮇ᓠ᭓㜾筄匨抠拤(挜ğ児̒Ć拔⋍ᵆ⡟䄺፩䋻㩜⊿挵̔᭒⌋䋟᳖㬴*嬹擎፳䆚抺⅐宖!⋤Y拔᭶╮抧㺎拟捾拞挆宊䓑抢ࡶ˅挚担挜ª䐥拼㢋䝅玂䢎卖粩ゞ挆笠⠩䀳偭拻拉䋄⽋惹⚌算瀫㨧拏嵭ʨ㵖ⵛ͘Ξ㴿籢䋮ℭ㹽㸮恬倩`⠷灠იᾉ岿᭓灶̓按挋潐宛䃥༶䌄䳏ፌዲ㬰糋挓଴惍|✥䊿ᭈゎ糼ዲ甚括ዲ瓵㩼峲朥拦ዠ磺ࢢጋ拤㺊⋕玂䡔̂ካ䋈ܶዊ⌜怿䍦୺⌀掚ʁ屆⋶墆塶⌓恠୴妝䱎⌁ኾ⋜繞⌕籡⋩᡽⋑⊿ ⌅傚ʓ⌝火⊬[⌇瀩[⌕⋸䁭⌇⊽⌖ᖗ⋴̶㩚⌒傃⌜ᦟ炀዇␣ዙ⊥⋅⋻⋈獵⋫ጋግ⊦圯䶛ኺ玊䒹⁪ዱ㩡ጚ拡኷ʫ፯䌐ჺ▇˻ፉ炥ᝏ˗灔抻傠ဨ糰劥穛獿拿組甲ʭ䭝ʿ株˗ᭊ̍㠺̝㑥䩉ୄ卺䋭糜勬㭦䌘勰拏䋅㩶勬፴匐㞔勌抳ୌ勈ކ勤䋜̛㵈ͽ概᥽̖墝ˠ恣˪匃̊勳ʹ᝺勺ښ勱㨵䋭糎勬㬠#೴⍢䳴㛲瘲浅⻲绲懲焿ଇឳ㦛☼椠လ炸䅇ᤠ৲䇲求䣃⏲懲櫚㵠ᦠᦠᚫ⇨ٰ勚߲埲夨㮜戠׈⠻㿲搛㶂塒篲䝃Ⓝ࿲剬浅㭃ᅀ⽳㈠┰㠳ɒ佻ↄ疨ɒ呒牠᥸傰ᐠ⊂䱒縨ᢂ籒橠๒凐Ṓ䅒䠠ቒ瀠੒漪㭃ᥒ圀Ւ硒嵢絒湒䞰⊂癒䛇ؠŒ穃ⱒ䛌楮㵒坒敒畒浒牮⃒梷㝒獒朜磒炠ݒ塻㵒囸དྷ勳ὒ煒䃒楒拒扒偒䵒桒竒栴╒橛஌䋒廒晛˒岃ധ㭒矲兒䝲䥒牠ᐰ秒繒曒熲寀㛒䧻⧒珃ʃ㻒墻㓒竒姒䟒䧒窃◒濲籒䂒恒叒删ࡒ毒䢒䜧ђ䂒櫚⋀㙠ހὨؠᲨʨ⅒傒楮㲒抒炠઒插攨㉒栻⚒簘㚒粨ᓒ䙒䭨→劒互岒冠㽨ᠶ⡨尠ຒ媒屒䚒䶒簠ᶒ您䎒䦒梒庒䯒砳⋀⮒尠㮒儳⎒璒嵢羒涒力ޒ喒塻㤒簠⎒潒嗒扲䮒罨ऒ䣒䆒䄒䤒䇒䥣ⴒ枒䊨⫚ૂ悒玒妬Ȓ瞒寀᮳㠳਒椒朜䈒缒戒罒爒溒娒緳ؒ榒水戠≠♛▲帒櫒妬᠒樒戢僋㠳‒嘒妒戠᠒櫚㱠㠒痒楮␪耒墢栻Ⱚ䠪尒搪櫚㉰ቂ狒挒滨妬ᨪ搒碒缰⠻ส穒尒个糳K䌒窒罢K啒偒䒒砳ಠᔪ園䣃㴪估㑀娠ᐪ匒䐘渪瑐⋀ԠϨᕠᘂ崠ᕠ⚠ᕠƨㅨ⌠ㅨ౐㙗ᬪ優峌猈嬪櫚ᱠधⱠӀᤧ᎒縒疨⊪扠㊪檪甪墒篈㑒䠠ᆠᅀ፠ᅀࣀᅀಓ㗀∪癠ᅀ䀏ᅀ♠ᅀ ᒱဦαဠᥨ!䀱၎‱ဩ䀱၉ေဠB䢰հ᫰ݥ␙㫰ເࢰ ൨䠠⠨䠣䛤'䛤 +Ⓝ௢䧂巂嬜孂墠າ勂妮汍桽曂吜弩ᄝ恲寂垼倰᯲ɸࠦѨॖ檨岊ᴇ浂删ץሠ͎沬ݟ悄溘థ䑨ဒѨJѮќ΀ࢬ吼柳梉ᶈੀᡒ௢侲冋昌娢啒妮櫂ང२浘඙湢咜嶂Ò啨೒冊ᒬ姂Ă垘Ѩ༰ܠƊᨂJરט嶈ਂ೐愂僖ሠΒ岬રࣇᏀ؄渂婕ரࢶ᪂唸લ岳䧒哒喆Ɗᣢ庤氒巒归姘Ӓ吸ᛒ廂勲ప噸ᯒ垒垘ߐ䳐撒婟ᢪ周઒忤ሠຒ彪ಬ֒夂喜ॖ澒峐椒岲ྶ戠ഒ嗵႘ܶᬒ廪ժ嶈༒廢ิ਒各敪兒吒嘪坾準捒圜匪嗲ࢩᒔ婳䊟ᣈ暆⚆棞朎氖椡柯᯦殔埓澔兮榲力ጣ摐䠚἟惘峊冘別樳挾࢐惼擪ࡇ፠Պ櫋ฮ撙晌䎴厈࢐搈෈ਈ෢ܜΈ࿤୴劬幭ᔂ੅愄檾ஊ嶘ྊ坪先ʀଲ弈ঊ匊厊彬渤।ர˰ؔ尊崊嶊太࠺属擠刱殩⯢䛊卂力ᛊ劑漲᫊弲ᜟṁ枈ᗊ嫋ᾐ勼ᄁႊ剻Ҋ坟漵ઊ囊帺喊嬊冊Ȋ厈ऊ并ॺ厊嵺器氺嘊吊唊僺唺傜榏ሺ庀Ɗ儺嬊崺咿ᢤ场屇⡩憺堪墆⠦ኌ嫺忪嚃ர͚徤喺姊囻ឺ円恺徆⑺哮Ȕǝٺ床兺怊太Ӻ吺卌ݺ堊夺岖ފ峺
... [46002 more characters cut, run the example to see the whole response]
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
{"type":"response-file-analysis","format":"json","id":"1","results":{"parse":{"files":[{"parsed":"[1,1,1,6,7,0,\"expr\",false,\"x <- 1\"],[1,1,1,1,1,3,\"SYMBOL\",true,\"x\"],[1,1,1,1,3,7,\"expr\",false,\"x\"],[1,3,1,4,2,7,\"LEFT_ASSIGN\",true,\"<-\"],[1,6,1,6,4,5,\"NUM_CONST\",true,\"1\"],[1,6,1,6,5,7,\"expr\",false,\"1\"],[2,1,2,5,16,0,\"expr\",false,\"x + 1\"],[2,1,2,1,10,12,\"SYMBOL\",true,\"x\"],[2,1,2,1,12,16,\"expr\",false,\"x\"],[2,3,2,3,11,16,\"'+'\",true,\"+\"],[2,5,2,5,13,14,\"NUM_CONST\",true,\"1\"],[2,5,2,5,14,16,\"expr\",false,\"1\"]","filePath":"/tmp/tmp-2745700-2SoEPNrnGJUS-.R"}],".meta":{}},"normalize":{"ast":{"type":"RProject","files":[{"root":{"type":"RExpressionList","children":[{"type":"RBinaryOp","location":[1,3,1,4],"lhs":{"type":"RSymbol","location":[1,1,1,1],"content":"x","lexeme":"x","info":{"fullRange":[1,1,1,1],"adToks":[],"id":0,"parent":2,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-2745700-2SoEPNrnGJUS-.R"}},"rhs":{"location":[1,6,1,6],"lexeme":"1","info":{"fullRange":[1,6,1,6],"adToks":[],"id":1,"parent":2,"role":"bin-r","index":1,"nest":0,"file":"/tmp/tmp-2745700-2SoEPNrnGJUS-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,1,1,6],"adToks":[],"id":2,"parent":6,"nest":0,"file":"/tmp/tmp-2745700-2SoEPNrnGJUS-.R","index":0,"role":"el-c"}},{"type":"RBinaryOp","location":[2,3,2,3],"lhs":{"type":"RSymbol","location":[2,1,2,1],"content":"x","lexeme":"x","info":{"fullRange":[2,1,2,1],"adToks":[],"id":3,"parent":5,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-2745700-2SoEPNrnGJUS-.R"}},"rhs":{"location":[2,5,2,5],"lexeme":"1","info":{"fullRange":[2,5,2,5],"adToks":[],"id":4,"parent":5,"role":"bin-r","index":1,"nest":0,"file":"/tmp/tmp-2745700-2SoEPNrnGJUS-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"operator":"+","lexeme":"+","info":{"fullRange":[2,1,2,5],"adToks":[],"id":5,"parent":6,"nest":0,"file":"/tmp/tmp-2745700-2SoEPNrnGJUS-.R","index":1,"role":"el-c"}}],"info":{"adToks":[],"id":6,"nest":0,"file":"/tmp/tmp-2745700-2SoEPNrnGJUS-.R","role":"root","index":0}},"filePath":"/tmp/tmp-2745700-2SoEPNrnGJUS-.R"}],"info":{"id":7}},".meta":{}},"dataflow":{"unknownReferences":[],"in":[{"nodeId":2,"name":"<-","type":2},{"nodeId":5,"name":"+","type":2}],"out":[{"nodeId":0,"name":"x","type":4,"definedAt":2,"value":[1]}],"environment":{"level":0,"current":{"id":2229,"parent":"<BuiltInEnvironment>","memory":[["x",[{"nodeId":0,"name":"x","type":4,"definedAt":2,"value":[1]}]],["#sink:output",[{"nodeId":5,"name":"#sink:output","type":4,"definedAt":5,"cds":[]}]]],"globalEnv":true}},"graph":{"rootVertices":[1,0,2,3,4,5],"vertexInformation":[[1,{"tag":"value","id":1}],[0,{"tag":"vdef","id":0,"source":[1]}],[2,{"tag":"fcall","id":2,"name":"<-","onlyBuiltin":true,"args":[{"nodeId":0,"type":32},{"nodeId":1,"type":32}],"origin":["builtin:assign"]}],[3,{"tag":"use","id":3}],[4,{"tag":"value","id":4}],[5,{"tag":"fcall","id":5,"name":"+","onlyBuiltin":true,"args":[{"nodeId":3,"type":32},{"nodeId":4,"type":32}],"origin":["builtin:d"]}]],"edgeInformation":[[2,[[1,{"types":65}],[0,{"types":72}],["built-in:<-",{"types":5}],[3,{"types":4096}]]],[1,[[0,{"types":4096}]]],[0,[[2,{"types":4098}],[1,{"types":2}]]],[5,[[3,{"types":65}],[4,{"types":65}],["built-in:+",{"types":5}]]],[3,[[0,{"types":1}],[4,{"types":4096}]]],[4,[[5,{"types":4096}]]]],"_unknownSideEffects":[],"_ambientAccess":[[5,{"reads":["#options","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}]]},"entryPoint":2,"cfgEntry":1,"exitPoints":[{"type":0,"nodeId":5}],"hooks":[],".meta":{}}}}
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
{"type":"response-slice","id":"2","results":{"slice":{"timesHitThreshold":0,"result":[3,0,2,1],"slicedFor":[3,3],"freeNames":[],".meta":{}},"reconstruct":{"code":"x <- 1\nx","files":[{"path":"/tmp/tmp-2745700-2SoEPNrnGJUS-.R","code":"x <- 1\nx"}],"linesWithAutoSelected":0,".meta":{}}}}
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
{"type":"response-file-analysis","format":"json","id":"1","results":{"parse":{"files":[{"parsed":"[1,1,1,15,10,0,\"expr\",false,\"library(ggplot)\"],[1,1,1,7,1,3,\"SYMBOL_FUNCTION_CALL\",true,\"library\"],[1,1,1,7,3,10,\"expr\",false,\"library\"],[1,8,1,8,2,10,\"'('\",true,\"(\"],[1,9,1,14,4,6,\"SYMBOL\",true,\"ggplot\"],[1,9,1,14,6,10,\"expr\",false,\"ggplot\"],[1,15,1,15,5,10,\"')'\",true,\")\"],[2,1,2,14,23,0,\"expr\",false,\"library(dplyr)\"],[2,1,2,7,14,16,\"SYMBOL_FUNCTION_CALL\",true,\"library\"],[2,1,2,7,16,23,\"expr\",false,\"library\"],[2,8,2,8,15,23,\"'('\",true,\"(\"],[2,9,2,13,17,19,\"SYMBOL\",true,\"dplyr\"],[2,9,2,13,19,23,\"expr\",false,\"dplyr\"],[2,14,2,14,18,23,\"')'\",true,\")\"],[3,1,3,14,36,0,\"expr\",false,\"library(readr)\"],[3,1,3,7,27,29,\"SYMBOL_FUNCTION_CALL\",true,\"library\"],[3,1,3,7,29,36,\"expr\",false,\"library\"],[3,8,3,8,28,36,\"'('\",true,\"(\"],[3,9,3,13,30,32,\"SYMBOL\",true,\"readr\"],[3,9,3,13,32,36,\"expr\",false,\"readr\"],[3,14,3,14,31,36,\"')'\",true,\")\"],[5,1,5,25,42,-59,\"COMMENT\",true,\"# read data with read_csv\"],[6,1,6,28,59,0,\"expr\",false,\"data <- read_csv('data.csv')\"],[6,1,6,4,45,47,\"SYMBOL\",true,\"data\"],[6,1,6,4,47,59,\"expr\",false,\"data\"],[6,6,6,7,46,59,\"LEFT_ASSIGN\",true,\"<-\"],[6,9,6,28,57,59,\"expr\",false,\"read_csv('data.csv')\"],[6,9,6,16,48,50,\"SYMBOL_FUNCTION_CALL\",true,\"read_csv\"],[6,9,6,16,50,57,\"expr\",false,\"read_csv\"],[6,17,6,17,49,57,\"'('\",true,\"(\"],[6,18,6,27,51,53,\"STR_CONST\",true,\"'data.csv'\"],[6,18,6,27,53,57,\"expr\",false,\"'data.csv'\"],[6,28,6,28,52,57,\"')'\",true,\")\"],[7,1,7,30,76,0,\"expr\",false,\"data2 <- read_csv('data2.csv')\"],[7,1,7,5,62,64,\"SYMBOL\",true,\"data2\"],[7,1,7,5,64,76,\"expr\",false,\"data2\"],[7,7,7,8,63,76,\"LEFT_ASSIGN\",true,\"<-\"],[7,10,7,30,74,76,\"expr\",false,\"read_csv('data2.csv')\"],[7,10,7,17,65,67,\"SYMBOL_FUNCTION_CALL\",true,\"read_csv\"],[7,10,7,17,67,74,\"expr\",false,\"read_csv\"],[7,18,7,18,66,74,\"'('\",true,\"(\"],[7,19,7,29,68,70,\"STR_CONST\",true,\"'data2.csv'\"],[7,19,7,29,70,74,\"expr\",false,\"'data2.csv'\"],[7,30,7,30,69,74,\"')'\",true,\")\"],[9,1,9,17,98,0,\"expr\",false,\"m <- mean(data$x)\"],[9,1,9,1,81,83,\"SYMBOL\",true,\"m\"],[9,1,9,1,83,98,\"expr\",false,\"m\"],[9,3,9,4,82,98,\"LEFT_ASSIGN\",true,\"<-\"],[9,6,9,17,96,98,\"expr\",false,\"mean(data$x)\"],[9,6,9,9,84,86,\"SYMBOL_FUNCTION_CALL\",true,\"mean\"],[9,6,9,9,86,96,\"expr\",false,\"mean\"],[9,10,9,10,85,96,\"'('\",true,\"(\"],[9,11,9,16,91,96,\"expr\",false,\"data$x\"],[9,11,9,14,87,89,\"SYMBOL\",true,\"data\"],[9,11,9,14,89,91,\"expr\",false,\"data\"],[9,15,9,15,88,91,\"'$'\",true,\"$\"],[9,16,9,16,90,91,\"SYMBOL\",true,\"x\"],[9,17,9,17,92,96,\"')'\",true,\")\"],[10,1,10,8,110,0,\"expr\",false,\"print(m)\"],[10,1,10,5,101,103,\"SYMBOL_FUNCTION_CALL\",true,\"print\"],[10,1,10,5,103,110,\"expr\",false,\"print\"],[10,6,10,6,102,110,\"'('\",true,\"(\"],[10,7,10,7,104,106,\"SYMBOL\",true,\"m\"],[10,7,10,7,106,110,\"expr\",false,\"m\"],[10,8,10,8,105,110,\"')'\",true,\")\"],[12,1,14,20,158,0,\"expr\",false,\"data %>%\\n\\tggplot(aes(x = x, y = y)) +\\n\\tgeom_point()\"],[12,1,13,33,149,158,\"expr\",false,\"data %>%\\n\\tggplot(aes(x = x, y = y))\"],[12,1,12,4,116,118,\"SYMBOL\",true,\"data\"],[12,1,12,4,118,149,\"expr\",false,\"data\"],[12,6,12,8,117,149,\"SPECIAL\",true,\"%>%\"],[13,9,13,33,147,149,\"expr\",false,\"ggplot(aes(x = x, y = y))\"],[13,9,13,14,120,122,\"SYMBOL_FUNCTION_CALL\",true,\"ggplot\"],[13,9,13,14,122,147,\"expr\",false,\"ggplot\"],[13,15,13,15,121,147,\"'('\",true,\"(\"],[13,16,13,32,142,147,\"expr\",false,\"aes(x = x, y = y)\"],[13,16,13,18,123,125,\"SYMBOL_FUNCTION_CALL\",true,\"aes\"],[13,16,13,18,125,142,\"expr\",false,\"aes\"],[13,19,13,19,124,142,\"'('\",true,\"(\"],[13,20,13,20,126,142,\"SYMBOL_SUB\",true,\"x\"],[13,22,13,22,127,142,\"EQ_SUB\",true,\"=\"],[13,24,13,24,128,130,\"SYMBOL\",true,\"x\"],[13,24,13,24,130,142,\"expr\",false,\"x\"],[13,25,13,25,129,142,\"','\",true,\",\"],[13,27,13,27,134,142,\"SYMBOL_SUB\",true,\"y\"],[13,29,13,29,135,142,\"EQ_SUB\",true,\"=\"],[13,31,13,31,136,138,\"SYMBOL\",true,\"y\"],[13,31,13,31,138,142,\"expr\",false,\"y\"],[13,32,13,32,137,142,\"')'\",true,\")\"],[13,33,13,33,143,147,\"')'\",true,\")\"],[13,35,13,35,148,158,\"'+'\",true,\"+\"],[14,9,14,20,156,158,\"expr\",false,\"geom_point()\"],[14,9,14,18,151,153,\"SYMBOL_FUNCTION_CALL\",true,\"geom_point\"],[14,9,14,18,153,156,\"expr\",false,\"geom_point\"],[14,19,14,19,152,156,\"'('\",true,\"(\"],[14,20,14,20,154,156,\"')'\",true,\")\"],[16,1,16,22,184,0,\"expr\",false,\"plot(data2$x, data2$y)\"],[16,1,16,4,163,165,\"SYMBOL_FUNCTION_CALL\",true,\"plot\"],[16,1,16,4,165,184,\"expr\",false,\"plot\"],[16,5,16,5,164,184,\"'('\",true,\"(\"],[16,6,16,12,170,184,\"expr\",false,\"data2$x\"],[16,6,16,10,166,168,\"SYMBOL\",true,\"data2\"],[16,6,16,10,168,170,\"expr\",false,\"data2\"],[16,11,16,11,167,170,\"'$'\",true,\"$\"],[16,12,16,12,169,170,\"SYMBOL\",true,\"x\"],[16,13,16,13,171,184,\"','\",true,\",\"],[16,15,16,21,179,184,\"expr\",false,\"data2$y\"],[16,15,16,19,175,177,\"SYMBOL\",true,\"data2\"],[16,15,16,19,177,179,\"expr\",false,\"data2\"],[16,20,16,20,176,179,\"'$'\",true,\"$\"],[16,21,16,21,178,179,\"SYMBOL\",true,\"y\"],[16,22,16,22,180,184,\"')'\",true,\")\"],[17,1,17,24,209,0,\"expr\",false,\"points(data2$x, data2$y)\"],[17,1,17,6,188,190,\"SYMBOL_FUNCTION_CALL\",true,\"points\"],[17,1,17,6,190,209,\"expr\",false,\"points\"],[17,7,17,7,189,209,\"'('\",true,\"(\"],[17,8,17,14,195,209,\"expr\",false,\"data2$x\"],[17,8,17,12,191,193,\"SYMBOL\",true,\"data2\"],[17,8,17,12,193,195,\"expr\",false,\"data2\"],[17,13,17,13,192,195,\"'$'\",true,\"$\"],[17,14,17,14,194,195,\"SYMBOL\",true,\"x\"],[17,15,17,15,196,209,\"','\",true,\",\"],[17,17,17,23,204,209,\"expr\",false,\"data2$y\"],[17,17,17,21,200,202,\"SYMBOL\",true,\"data2\"],[17,17,17,21,202,204,\"expr\",false,\"data2\"],[17,22,17,22,201,204,\"'$'\",true,\"$\"],[17,23,17,23,203,204,\"SYMBOL\",true,\"y\"],[17,24,17,24,205,209,\"')'\",true,\")\"],[19,1,19,20,235,0,\"expr\",false,\"print(mean(data2$k))\"],[19,1,19,5,215,217,\"SYMBOL_FUNCTION_CALL\",true,\"print\"],[19,1,19,5,217,235,\"expr\",false,\"print\"],[19,6,19,6,216,235,\"'('\",true,\"(\"],[19,7,19,19,230,235,\"expr\",false,\"mean(data2$k)\"],[19,7,19,10,218,220,\"SYMBOL_FUNCTION_CALL\",true,\"mean\"],[19,7,19,10,220,230,\"expr\",false,\"mean\"],[19,11,19,11,219,230,\"'('\",true,\"(\"],[19,12,19,18,225,230,\"expr\",false,\"data2$k\"],[19,12,19,16,221,223,\"SYMBOL\",true,\"data2\"],[19,12,19,16,223,225,\"expr\",false,\"data2\"],[19,17,19,17,222,225,\"'$'\",true,\"$\"],[19,18,19,18,224,225,\"SYMBOL\",true,\"k\"],[19,19,19,19,226,230,\"')'\",true,\")\"],[19,20,19,20,231,235,\"')'\",true,\")\"]","filePath":"/tmp/tmp-2745700-wFtGx0yi2uuF-.R"}],".meta":{}},"normalize":{"ast":{"type":"RProject","files":[{"root":{"type":"RExpressionList","children":[{"type":"RFunctionCall","named":true,"location":[1,1,1,7],"lexeme":"library","functionName":{"type":"RSymbol","location":[1,1,1,7],"content":"library","lexeme":"library","info":{"fullRange":[1,1,1,15],"adToks":[],"id":0,"parent":3,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-2745700-wFtGx0yi2uuF-.R"}},"arguments":[{"type":"RArgument","location":[1,9,1,14],"lexeme":"ggplot","value":{"type":"RSymbol","location":[1,9,1,14],"content":"ggplot","lexeme":"ggplot","info":{"fullRange":[1,9,1,14],"adToks":[],"id":1,"parent":2,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-2745700-wFtGx0yi2uuF-.R"}},"info":{"fullRange":[1,9,1,14],"adToks":[],"id":2,"parent":3,"nest":0,"file":"/tmp/tmp-2745700-wFtGx0yi2uuF-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[1,1,1,15],"adToks":[],"id":3,"parent":90,"nest":0,"file":"/tmp/tmp-2745700-wFtGx0yi2uuF-.R","index":0,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[2,1,2,7],"lexeme":"library","functionName":{"type":"RSymbol","location":[2,1,2,7],"content":"library","lexeme":"library","info":{"fullRange":[2,1,2,14],"adToks":[],"id":4,"parent":7,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-2745700-wFtGx0yi2uuF-.R"}},"arguments":[{"type":"RArgument","location":[2,9,2,13],"lexeme":"dplyr","value":{"type":"RSymbol","location":[2,9,2,13],"content":"dplyr","lexeme":"dplyr","info":{"fullRange":[2,9,2,13],"adToks":[],"id":5,"parent":6,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-2745700-wFtGx0yi2uuF-.R"}},"info":{"fullRange":[2,9,2,13],"adToks":[],"id":6,"parent":7,"nest":0,"file":"/tmp/tmp-2745700-wFtGx0yi2uuF-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[2,1,2,14],"adToks":[],"id":7,"parent":90,"nest":0,"file":"/tmp/tmp-2745700-wFtGx0yi2uuF-.R","index":1,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[3,1,3,7],"lexeme":"library","functionName":{"type":"RSymbol","location":[3,1,3,7],"content":"library","lexeme":"library","info":{"fullRange":[3,1,3,14],"adToks":[],"id":8,"parent":11,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-2745700-wFtGx0yi2uuF-.R"}},"arguments":[{"type":"RArgument","location":[3,9,3,13],"lexeme":"readr","value":{"type":"RSymbol","location":[3,9,3,13],"content":"readr","lexeme":"readr","info":{"fullRange":[3,9,3,13],"adToks":[],"id":9,"parent":10,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-2745700-wFtGx0yi2uuF-.R"}},"info":{"fullRange":[3,9,3,13],"adToks":[],"id":10,"parent":11,"nest":0,"file":"/tmp/tmp-2745700-wFtGx0yi2uuF-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[3,1,3,14],"adToks":[],"id":11,"parent":90,"nest":0,"file":"/tmp/tmp-2745700-wFtGx0yi2uuF-.R","index":2,"role":"el-c"}},{"type":"RBinaryOp","location":[6,6,6,7],"lhs":{"type":"RSymbol","location":[6,1,6,4],"content":"data","lexeme":"data","info":{"fullRange":[6,1,6,4],"adToks":[],"id":12,"parent":17,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-2745700-wFtGx0yi2uuF-.R"}},"rhs":{"type":"RFunctionCall","named":true,"location":[6,9,6,16],"lexeme":"read_csv","functionName":{"type":"RSymbol","location":[6,9,6,16],"content":"read_csv","lexeme":"read_csv","info":{"fullRange":[6,9,6,28],"adToks":[],"id":13,"parent":16,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-2745700-wFtGx0yi2uuF-.R"}},"arguments":[{"type":"RArgument","location":[6,18,6,27],"lexeme":"'data.csv'","value":{"type":"RString","location":[6,18,6,27],"content":{"str":"data.csv","quotes":"'"},"lexeme":"'data.csv'","info":{"fullRange":[6,18,6,27],"adToks":[],"id":14,"parent":15,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-2745700-wFtGx0yi2uuF-.R"}},"info":{"fullRange":[6,18,6,27],"adToks":[],"id":15,"parent":16,"nest":0,"file":"/tmp/tmp-2745700-wFtGx0yi2uuF-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[6,9,6,28],"adToks":[],"id":16,"parent":17,"nest":0,"file":"/tmp/tmp-2745700-wFtGx0yi2uuF-.R","index":1,"role":"bin-r"}},"operator":"<-","lexeme":"<-","info":{"fullRange":[6,1,6,28],"adToks":[{"type":"RComment","location":[5,1,5,25],"lexeme":"# read data with read_csv","info":{"fullRange":[6,1,6,28],"adToks":[]}}],"id":17,"parent":90,"nest":0,"file":"/tmp/tmp-2745700-wFtGx0yi2uuF-.R","index":3,"role":"el-c"}},{"type":"RBinaryOp","location":[7,7,7,8],"lhs":{"type":"RSymbol","location":[7,1,7,5],"content":"data2","lexeme":"data2","info":{"fullRange":[7,1,7,5],"adToks":[],"id":18,"parent":23,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-2745700-wFtGx0yi2uuF-.R"}},"rhs":{"type":"RFunctionCall","named":true,"location":[7,10,7,17],"lexeme":"read_csv","functionName":{"type":"RSymbol","location":[7,10,7,17],"content":"read_csv","lexeme":"read_csv","info":{"fullRange":[7,10,7,30],"adToks":[],"id":19,"parent":22,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-2745700-wFtGx0yi2uuF-.R"}},"arguments":[{"type":"RArgument","location":[7,19,7,29],"lexeme":"'data2.csv'","value":{"type":"RString","location":[7,19,7,29],"content":{"str":"data2.csv","quotes":"'"},"lexeme":"'data2.csv'","info":{"fullRange":[7,19,7,29],"adToks":[],"id":20,"parent":21,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-2745700-wFtGx0yi2uuF-.R"}},"info":{"fullRange":[7,19,7,29],"adToks":[],"id":21,"parent":22,"nest":0,"file":"/tmp/tmp-2745700-wFtGx0yi2uuF-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[7,10,7,30],"adToks":[],"id":22,"parent":23,"nest":0,"file":"/tmp/tmp-2745700-wFtGx0yi2uuF-.R","index":1,"role":"bin-r"}},"operator":"<-","lexeme":"<-","info":{"fullRange":[7,1,7,30],"adToks":[],"id":23,"parent":90,"nest":0,"file":"/tmp/tmp-2745700-wFtGx0yi2uuF-.R","index":4,"role":"el-c"}},{"type":"RBinaryOp","location":[9,3,9,4],"lhs":{"type":"RSymbol","location":[9,1,9,1],"content":"m","lexeme":"m","info":{"fullRange":[9,1,9,1],"adToks":[],"id":24,"parent":32,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-2745700-wFtGx0yi2uuF-.R"}},"rhs":{"type":"RFunctionCall","named":true,"location":[9,6,9,9],"lexeme":"mean","functionName":{"type":"RSymbol","location":[9,6,9,9],"content":"mean","lexeme":"mean","info":{"fullRange":[9,6,9,17],"adToks":[],"id":25,"parent":31,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-2745700-wFtGx0yi2uuF-.R"}},"arguments":[{"type":"RArgument","location":[9,11,9,16],"lexeme":"data$x","value":{"type":"RAccess","location":[9,15,9,15],"lexeme":"$","accessed":{"type":"RSymbol","location":[9,11,9,14],"content":"data","lexeme":"data","info":{"fullRange":[9,11,9,14],"adToks":[],"id":26,"parent":29,"role":"acc","index":0,"nest":0,"file":"/tmp/tmp-2745700-wFtGx0yi2uuF-.R"}},"operator":"$","access":[{"type":"RArgument","location":[9,16,9,16],"lexeme":"x","value":{"type":"RSymbol","location":[9,16,9,16],"content":"x","lexeme":"x","info":{"fullRange":[9,16,9,16],"adToks":[],"id":27,"parent":28,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-2745700-wFtGx0yi2uuF-.R"}},"info":{"fullRange":[9,16,9,16],"adToks":[],"id":28,"parent":29,"nest":0,"file":"/tmp/tmp-2745700-wFtGx0yi2uuF-.R","index":1,"role":"idx-acc"}}],"info":{"fullRange":[9,11,9,16],"adToks":[],"id":29,"parent":30,"nest":0,"file":"/tmp/tmp-2745700-wFtGx0yi2uuF-.R","index":0,"role":"arg-v"}},"info":{"fullRange":[9,11,9,16],"adToks":[],"id":30,"parent":31,"nest":0,"file":"/tmp/tmp-2745700-wFtGx0yi2uuF-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[9,6,9,17],"adToks":[],"id":31,"parent":32,"nest":0,"file":"/tmp/tmp-2745700-wFtGx0yi2uuF-.R","index":1,"role":"bin-r"}},"operator":"<-","lexeme":"<-","info":{"fullRange":[9,1,9,17],"adToks":[],"id":32,"parent":90,"nest":0,"file":"/tmp/tmp-2745700-wFtGx0yi2uuF-.R","index":5,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[10,1,10,5],"lexeme":"print","functionName":{"type":"RSymbol","location":[10,1,10,5],"content":"print","lexeme":"print","info":{"fullRange":[10,1,10,8],"adToks":[],"id":33,"parent":36,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-2745700-wFtGx0yi2uuF-.R"}},"arguments":[{"type":"RArgument","location":[10,7,10,7],"lexeme":"m","value":{"type":"RSymbol","location":[10,7,10,7],"content":"m","lexeme":"m","info":{"fullRange":[10,7,10,7],"adToks":[],"id":34,"parent":35,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-2745700-wFtGx0yi2uuF-.R"}},"info":{"fullRange":[10,7,10,7],"adToks":[],"id":35,"parent":36,"nest":0,"file":"/tmp/tmp-2745700-wFtGx0yi2uuF-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[10,1,10,8],"adToks":[],"id":36,"parent":90,"nest":0,"file":"/tmp/tmp-2745700-wFtGx0yi2uuF-.R","index":6,"role":"el-c"}},{"type":"RBinaryOp","location":[13,35,13,35],"lhs":{"type":"RFunctionCall","named":true,"infixSpecial":true,"lexeme":"data %>%\n\tggplot(aes(x = x, y = y))","location":[12,6,12,8],"functionName":{"type":"RSymbol","location":[12,6,12,8],"lexeme":"%>%","content":"%>%","info":{"id":37,"parent":52,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-2745700-wFtGx0yi2uuF-.R"}},"arguments":[{"type":"RArgument","location":[12,1,12,4],"value":{"type":"RSymbol","location":[12,1,12,4],"content":"data","lexeme":"data","info":{"fullRange":[12,1,12,4],"adToks":[],"id":38,"parent":39,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-2745700-wFtGx0yi2uuF-.R"}},"lexeme":"data","info":{"id":39,"parent":52,"nest":0,"file":"/tmp/tmp-2745700-wFtGx0yi2uuF-.R","index":1,"role":"call-arg"}},{"type":"RArgument","location":[13,9,13,14],"value":{"type":"RFunctionCall","named":true,"location":[13,9,13,14],"lexeme":"ggplot","functionName":{"type":"RSymbol","location":[13,9,13,14],"content":"ggplot","lexeme":"ggplot","info":{"fullRange":[13,9,13,33],"adToks":[],"id":40,"parent":50,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-2745700-wFtGx0yi2uuF-.R"}},"arguments":[{"type":"RArgument","location":[13,16,13,32],"lexeme":"aes(x = x, y = y)","value":{"type":"RFunctionCall","named":true,"location":[13,16,13,18],"lexeme":"aes","functionName":{"type":"RSymbol","location":[13,16,13,18],"content":"aes","lexeme":"aes","info":{"fullRange":[13,16,13,32],"adToks":[],"id":41,"parent":48,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-2745700-wFtGx0yi2uuF-.R"}},"arguments":[{"type":"RArgument","location":[13,20,13,20],"lexeme":"x","name":{"type":"RSymbol","location":[13,20,13,20],"content":"x","lexeme":"x","info":{"fullRange":[13,20,13,20],"adToks":[],"id":42,"parent":44,"role":"arg-n","index":0,"nest":0,"file":"/tmp/tmp-2745700-wFtGx0yi2uuF-.R"}},"value":{"type":"RSymbol","location":[13,24,13,24],"content":"x","lexeme":"x","info":{"fullRange":[13,24,13,24],"adToks":[],"id":43,"parent":44,"role":"arg-v","index":1,"nest":0,"file":"/tmp/tmp-2745700-wFtGx0yi2uuF-.R"}},"info":{"fullRange":[13,20,13,20],"adToks":[],"id":44,"parent":48,"nest":0,"file":"/tmp/tmp-2745700-wFtGx0yi2uuF-.R","index":1,"role":"call-arg"}},{"type":"RArgument","location":[13,27,13,27],"lexeme":"y","name":{"type":"RSymbol","location":[13,27,13,27],"content":"y","lexeme":"y","info":{"fullRange":[13,27,13,27],"adToks":[],"id":45,"parent":47,"role":"arg-n","index":0,"nest":0,"file":"/tmp/tmp-2745700-wFtGx0yi2uuF-.R"}},"value":{"type":"RSymbol","location":[13,31,13,31],"content":"y","lexeme":"y","info":{"fullRange":[13,31,13,31],"adToks":[],"id":46,"parent":47,"role":"arg-v","index":1,"nest":0,"file":"/tmp/tmp-2745700-wFtGx0yi2uuF-.R"}},"info":{"fullRange":[13,27,13,27],"adToks":[],"id":47,"parent":48,"nest":0,"file":"/tmp/tmp-2745700-wFtGx0yi2uuF-.R","index":2,"role":"call-arg"}}],"info":{"fullRange":[13,16,13,32],"adToks":[],"id":48,"parent":49,"nest":0,"file":"/tmp/tmp-2745700-wFtGx0yi2uuF-.R","index":0,"role":"arg-v"}},"info":{"fullRange":[13,16,13,32],"adToks":[],"id":49,"parent":50,"nest":0,"file":"/tmp/tmp-2745700-wFtGx0yi2uuF-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[13,9,13,33],"adToks":[],"id":50,"parent":51,"nest":0,"file":"/tmp/tmp-2745700-wFtGx0yi2uuF-.R","index":0,"role":"arg-v"}},"lexeme":"ggplot","info":{"id":51,"parent":52,"nest":0,"file":"/tmp/tmp-2745700-wFtGx0yi2uuF-.R","index":2,"role":"call-arg"}}],"info":{"adToks":[],"id":52,"parent":55,"nest":0,"file":"/tmp/tmp-2745700-wFtGx0yi2uuF-.R","role":"bin-l"}},"rhs":{"type":"RFunctionCall","named":true,"location":[14,9,14,18],"lexeme":"geom_point","functionName":{"type":"RSymbol","location":[14,9,14,18],"content":"geom_point","lexeme":"geom_point","info":{"fullRange":[14,9,14,20],"adToks":[],"id":53,"parent":54,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-2745700-wFtGx0yi2uuF-.R"}},"arguments":[],"info":{"fullRange":[14,9,14,20],"adToks":[],"id":54,"parent":55,"nest":0,"file":"/tmp/tmp-2745700-wFtGx0yi2uuF-.R","index":1,"role":"bin-r"}},"operator":"+","lexeme":"+","info":{"fullRange":[12,1,14,20],"adToks":[],"id":55,"parent":90,"nest":0,"file":"/tmp/tmp-2745700-wFtGx0yi2uuF-.R","index":7,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[16,1,16,4],"lexeme":"plot","functionName":{"type":"RSymbol","location":[16,1,16,4],"content":"plot","lexeme":"plot","info":{"fullRange":[16,1,16,22],"adToks":[],"id":56,"parent":67,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-2745700-wFtGx0yi2uuF-.R"}},"arguments":[{"type":"RArgument","location":[16,6,16,12],"lexeme":"data2$x","value":{"type":"RAccess","location":[16,11,16,11],"lexeme":"$","accessed":{"t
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
