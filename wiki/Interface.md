_<span title="an overview of flowR's interface">Generated</span> from '[wiki-interface.ts](https://github.com/flowr-analysis/flowr/tree/main/src/documentation/wiki-interface.ts "src/documentation/wiki-interface.ts")' on 2026-12-29, 20:54:48 UTC (v2.17.24, R v4.6.2), do not edit directly._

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
Query: absint (5 ms)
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
{"type":"response-file-analysis","format":"json","id":"1","results":{"parse":{"files":[{"parsed":"[1,1,1,6,7,0,\"expr\",false,\"x <- 1\"],[1,1,1,1,1,3,\"SYMBOL\",true,\"x\"],[1,1,1,1,3,7,\"expr\",false,\"x\"],[1,3,1,4,2,7,\"LEFT_ASSIGN\",true,\"<-\"],[1,6,1,6,4,5,\"NUM_CONST\",true,\"1\"],[1,6,1,6,5,7,\"expr\",false,\"1\"],[2,1,2,5,16,0,\"expr\",false,\"x + 1\"],[2,1,2,1,10,12,\"SYMBOL\",true,\"x\"],[2,1,2,1,12,16,\"expr\",false,\"x\"],[2,3,2,3,11,16,\"'+'\",true,\"+\"],[2,5,2,5,13,14,\"NUM_CONST\",true,\"1\"],[2,5,2,5,14,16,\"expr\",false,\"1\"]","filePath":"/tmp/tmp-629648-6uaStibkngRV-.R"}],".meta":{}},"normalize":{"ast":{"type":"RProject","files":[{"root":{"type":"RExpressionList","children":[{"type":"RBinaryOp","location":[1,3,1,4],"lhs":{"type":"RSymbol","location":[1,1,1,1],"content":"x","lexeme":"x","info":{"fullRange":[1,1,1,1],"adToks":[],"id":0,"parent":2,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-629648-6uaStibkngRV-.R"}},"rhs":{"location":[1,6,1,6],"lexeme":"1","info":{"fullRange":[1,6,1,6],"adToks":[],"id":1,"parent":2,"role":"bin-r","index":1,"nest":0,"file":"/tmp/tmp-629648-6uaStibkngRV-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,1,1,6],"adToks":[],"id":2,"parent":6,"nest":0,"file":"/tmp/tmp-629648-6uaStibkngRV-.R","index":0,"role":"el-c"}},{"type":"RBinaryOp","location":[2,3,2,3],"lhs":{"type":"RSymbol","location":[2,1,2,1],"content":"x","lexeme":"x","info":{"fullRange":[2,1,2,1],"adToks":[],"id":3,"parent":5,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-629648-6uaStibkngRV-.R"}},"rhs":{"location":[2,5,2,5],"lexeme":"1","info":{"fullRange":[2,5,2,5],"adToks":[],"id":4,"parent":5,"role":"bin-r","index":1,"nest":0,"file":"/tmp/tmp-629648-6uaStibkngRV-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"operator":"+","lexeme":"+","info":{"fullRange":[2,1,2,5],"adToks":[],"id":5,"parent":6,"nest":0,"file":"/tmp/tmp-629648-6uaStibkngRV-.R","index":1,"role":"el-c"}}],"info":{"adToks":[],"id":6,"nest":0,"file":"/tmp/tmp-629648-6uaStibkngRV-.R","role":"root","index":0}},"filePath":"/tmp/tmp-629648-6uaStibkngRV-.R"}],"info":{"id":7}},".meta":{}},"dataflow":{"unknownReferences":[],"in":[{"nodeId":2,"name":"<-","type":2},{"nodeId":5,"name":"+","type":2}],"out":[{"nodeId":0,"name":"x","type":4,"definedAt":2,"value":[1]}],"environment":{"level":0,"current":{"id":118,"parent":"<BuiltInEnvironment>","memory":[["x",[{"nodeId":0,"name":"x","type":4,"definedAt":2,"value":[1]}]],["#sink:output",[{"nodeId":5,"name":"#sink:output","type":4,"definedAt":5,"cds":[]}]]],"globalEnv":true}},"graph":{"rootVertices":[1,0,2,3,4,5],"vertexInformation":[[1,{"tag":"value","id":1}],[0,{"tag":"vdef","id":0,"source":[1]}],[2,{"tag":"fcall","id":2,"name":"<-","onlyBuiltin":true,"args":[{"nodeId":0,"type":32},{"nodeId":1,"type":32}],"origin":["builtin:assign"]}],[3,{"tag":"use","id":3}],[4,{"tag":"value","id":4}],[5,{"tag":"fcall","id":5,"name":"+","onlyBuiltin":true,"args":[{"nodeId":3,"type":32},{"nodeId":4,"type":32}],"origin":["builtin:d"]}]],"edgeInformation":[[2,[[1,{"types":65}],[0,{"types":72}],["built-in:<-",{"types":5}],[3,{"types":4096}]]],[1,[[0,{"types":4096}]]],[0,[[2,{"types":4098}],[1,{"types":2}]]],[5,[[3,{"types":65}],[4,{"types":65}],["built-in:+",{"types":5}]]],[3,[[0,{"types":1}],[4,{"types":4096}]]],[4,[[5,{"types":4096}]]]],"_unknownSideEffects":[],"_ambientAccess":[[5,{"reads":["#options","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}]]},"entryPoint":2,"cfgEntry":1,"exitPoints":[{"type":0,"nodeId":5}],"hooks":[],".meta":{}}}}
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
{"type":"response-file-analysis","format":"json","id":"1","cfg":{"graph":{"roots":[0,1,2,6,5,7,8,12,11,13,14,15,16,17,18,19,23,25,27,29,30,31],"vtxInfos":[[0,[2,0]],[1,[2,1]],[2,[2,2]],[6,[2,6]],[5,[2,5]],[7,[1,7]],[8,[2,8]],[12,[2,12]],[11,[2,11]],[13,[1,13]],[14,[2,14]],[15,[1,15]],[16,[2,16]],[17,[2,17]],[18,[2,18]],[19,[2,19]],[23,[2,23]],[25,[1,25]],[27,[2,27]],[29,[1,29]],[30,[2,30]],[31,[1,31]]],"bbChildren":[],"edgeInfos":[[2,[[6,{"id":15,"when":true}],[12,{"id":15,"when":false}]]],[0,[[1,0]]],[1,[[2,0]]],[7,[[8,0]]],[6,[[5,0]]],[5,[[7,0]]],[8,[[15,0]]],[15,[[17,0]]],[13,[[14,0]]],[12,[[11,0]]],[11,[[13,0]]],[14,[[15,0]]],[19,[[16,0]]],[18,[[19,0]]],[17,[[18,0]]],[25,[[27,0]]],[23,[[25,0]]],[29,[[30,0]]],[27,[[29,0]]],[30,[[16,0]]],[16,[[31,{"id":31,"when":false}],[23,{"id":31,"when":true}]]]],"mayHaveBasicBlocks":false},"entryPoints":[0],"exitPoints":[31],"returns":[],"breaks":[],"nexts":[]},"results":{"parse":{"files":[{"parsed":"[1,1,1,42,38,0,\"expr\",false,\"if(unknown > 0) { x <- 2 } else { x <- 5 }\"],[1,1,1,2,1,38,\"IF\",true,\"if\"],[1,3,1,3,2,38,\"'('\",true,\"(\"],[1,4,1,14,9,38,\"expr\",false,\"unknown > 0\"],[1,4,1,10,3,5,\"SYMBOL\",true,\"unknown\"],[1,4,1,10,5,9,\"expr\",false,\"unknown\"],[1,12,1,12,4,9,\"GT\",true,\">\"],[1,14,1,14,6,7,\"NUM_CONST\",true,\"0\"],[1,14,1,14,7,9,\"expr\",false,\"0\"],[1,15,1,15,8,38,\"')'\",true,\")\"],[1,17,1,26,22,38,\"expr\",false,\"{ x <- 2 }\"],[1,17,1,17,12,22,\"'{'\",true,\"{\"],[1,19,1,24,19,22,\"expr\",false,\"x <- 2\"],[1,19,1,19,13,15,\"SYMBOL\",true,\"x\"],[1,19,1,19,15,19,\"expr\",false,\"x\"],[1,21,1,22,14,19,\"LEFT_ASSIGN\",true,\"<-\"],[1,24,1,24,16,17,\"NUM_CONST\",true,\"2\"],[1,24,1,24,17,19,\"expr\",false,\"2\"],[1,26,1,26,18,22,\"'}'\",true,\"}\"],[1,28,1,31,23,38,\"ELSE\",true,\"else\"],[1,33,1,42,35,38,\"expr\",false,\"{ x <- 5 }\"],[1,33,1,33,25,35,\"'{'\",true,\"{\"],[1,35,1,40,32,35,\"expr\",false,\"x <- 5\"],[1,35,1,35,26,28,\"SYMBOL\",true,\"x\"],[1,35,1,35,28,32,\"expr\",false,\"x\"],[1,37,1,38,27,32,\"LEFT_ASSIGN\",true,\"<-\"],[1,40,1,40,29,30,\"NUM_CONST\",true,\"5\"],[1,40,1,40,30,32,\"expr\",false,\"5\"],[1,42,1,42,31,35,\"'}'\",true,\"}\"],[2,1,2,36,84,0,\"expr\",false,\"for(i in 1:x) { print(x); print(i) }\"],[2,1,2,3,41,84,\"FOR\",true,\"for\"],[2,4,2,13,53,84,\"forcond\",false,\"(i in 1:x)\"],[2,4,2,4,42,53,\"'('\",true,\"(\"],[2,5,2,5,43,53,\"SYMBOL\",true,\"i\"],[2,7,2,8,44,53,\"IN\",true,\"in\"],[2,10,2,12,51,53,\"expr\",false,\"1:x\"],[2,10,2,10,45,46,\"NUM_CONST\",true,\"1\"],[2,10,2,10,46,51,\"expr\",false,\"1\"],[2,11,2,11,47,51,\"':'\",true,\":\"],[2,12,2,12,48,50,\"SYMBOL\",true,\"x\"],[2,12,2,12,50,51,\"expr\",false,\"x\"],[2,13,2,13,49,53,\"')'\",true,\")\"],[2,15,2,36,81,84,\"expr\",false,\"{ print(x); print(i) }\"],[2,15,2,15,54,81,\"'{'\",true,\"{\"],[2,17,2,24,64,81,\"expr\",false,\"print(x)\"],[2,17,2,21,55,57,\"SYMBOL_FUNCTION_CALL\",true,\"print\"],[2,17,2,21,57,64,\"expr\",false,\"print\"],[2,22,2,22,56,64,\"'('\",true,\"(\"],[2,23,2,23,58,60,\"SYMBOL\",true,\"x\"],[2,23,2,23,60,64,\"expr\",false,\"x\"],[2,24,2,24,59,64,\"')'\",true,\")\"],[2,25,2,25,65,81,\"';'\",true,\";\"],[2,27,2,34,77,81,\"expr\",false,\"print(i)\"],[2,27,2,31,68,70,\"SYMBOL_FUNCTION_CALL\",true,\"print\"],[2,27,2,31,70,77,\"expr\",false,\"print\"],[2,32,2,32,69,77,\"'('\",true,\"(\"],[2,33,2,33,71,73,\"SYMBOL\",true,\"i\"],[2,33,2,33,73,77,\"expr\",false,\"i\"],[2,34,2,34,72,77,\"')'\",true,\")\"],[2,36,2,36,78,81,\"'}'\",true,\"}\"]","filePath":"/tmp/tmp-629648-kM5IVnmZN5nd-.R"}],".meta":{}},"normalize":{"ast":{"type":"RProject","files":[{"root":{"type":"RExpressionList","children":[{"type":"RIfThenElse","condition":{"type":"RBinaryOp","location":[1,12,1,12],"lhs":{"type":"RSymbol","location":[1,4,1,10],"content":"unknown","lexeme":"unknown","info":{"fullRange":[1,4,1,10],"adToks":[],"id":0,"parent":2,"role":"bin-l","index":0,"nest":1,"file":"/tmp/tmp-629648-kM5IVnmZN5nd-.R"}},"rhs":{"location":[1,14,1,14],"lexeme":"0","info":{"fullRange":[1,14,1,14],"adToks":[],"id":1,"parent":2,"role":"bin-r","index":1,"nest":1,"file":"/tmp/tmp-629648-kM5IVnmZN5nd-.R"},"type":"RNumber","content":{"num":0,"complexNumber":false,"markedAsInt":false}},"operator":">","lexeme":">","info":{"fullRange":[1,4,1,14],"adToks":[],"id":2,"parent":15,"nest":1,"file":"/tmp/tmp-629648-kM5IVnmZN5nd-.R","role":"if-c"}},"then":{"type":"RExpressionList","children":[{"type":"RBinaryOp","location":[1,21,1,22],"lhs":{"type":"RSymbol","location":[1,19,1,19],"content":"x","lexeme":"x","info":{"fullRange":[1,19,1,19],"adToks":[],"id":5,"parent":7,"role":"bin-l","index":0,"nest":1,"file":"/tmp/tmp-629648-kM5IVnmZN5nd-.R"}},"rhs":{"location":[1,24,1,24],"lexeme":"2","info":{"fullRange":[1,24,1,24],"adToks":[],"id":6,"parent":7,"role":"bin-r","index":1,"nest":1,"file":"/tmp/tmp-629648-kM5IVnmZN5nd-.R"},"type":"RNumber","content":{"num":2,"complexNumber":false,"markedAsInt":false}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,19,1,24],"adToks":[],"id":7,"parent":8,"nest":1,"file":"/tmp/tmp-629648-kM5IVnmZN5nd-.R","index":0,"role":"el-c"}}],"grouping":[{"type":"RSymbol","location":[1,17,1,17],"content":"{","lexeme":"{","info":{"fullRange":[1,17,1,26],"adToks":[],"id":3,"parent":8,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-629648-kM5IVnmZN5nd-.R"}},{"type":"RSymbol","location":[1,26,1,26],"content":"}","lexeme":"}","info":{"fullRange":[1,17,1,26],"adToks":[],"id":4,"parent":8,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-629648-kM5IVnmZN5nd-.R"}}],"info":{"adToks":[],"id":8,"parent":15,"nest":1,"file":"/tmp/tmp-629648-kM5IVnmZN5nd-.R","index":1,"role":"if-then"}},"location":[1,1,1,2],"lexeme":"if","info":{"fullRange":[1,1,1,42],"adToks":[],"id":15,"parent":32,"nest":1,"file":"/tmp/tmp-629648-kM5IVnmZN5nd-.R","index":0,"role":"el-c"},"otherwise":{"type":"RExpressionList","children":[{"type":"RBinaryOp","location":[1,37,1,38],"lhs":{"type":"RSymbol","location":[1,35,1,35],"content":"x","lexeme":"x","info":{"fullRange":[1,35,1,35],"adToks":[],"id":11,"parent":13,"role":"bin-l","index":0,"nest":1,"file":"/tmp/tmp-629648-kM5IVnmZN5nd-.R"}},"rhs":{"location":[1,40,1,40],"lexeme":"5","info":{"fullRange":[1,40,1,40],"adToks":[],"id":12,"parent":13,"role":"bin-r","index":1,"nest":1,"file":"/tmp/tmp-629648-kM5IVnmZN5nd-.R"},"type":"RNumber","content":{"num":5,"complexNumber":false,"markedAsInt":false}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,35,1,40],"adToks":[],"id":13,"parent":14,"nest":1,"file":"/tmp/tmp-629648-kM5IVnmZN5nd-.R","index":0,"role":"el-c"}}],"grouping":[{"type":"RSymbol","location":[1,33,1,33],"content":"{","lexeme":"{","info":{"fullRange":[1,33,1,42],"adToks":[],"id":9,"parent":14,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-629648-kM5IVnmZN5nd-.R"}},{"type":"RSymbol","location":[1,42,1,42],"content":"}","lexeme":"}","info":{"fullRange":[1,33,1,42],"adToks":[],"id":10,"parent":14,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-629648-kM5IVnmZN5nd-.R"}}],"info":{"adToks":[],"id":14,"parent":15,"nest":1,"file":"/tmp/tmp-629648-kM5IVnmZN5nd-.R","index":2,"role":"if-other"}}},{"type":"RForLoop","variable":{"type":"RSymbol","location":[2,5,2,5],"content":"i","lexeme":"i","info":{"adToks":[],"id":16,"parent":31,"role":"for-var","index":0,"nest":1,"file":"/tmp/tmp-629648-kM5IVnmZN5nd-.R"}},"vector":{"type":"RBinaryOp","location":[2,11,2,11],"lhs":{"location":[2,10,2,10],"lexeme":"1","info":{"fullRange":[2,10,2,10],"adToks":[],"id":17,"parent":19,"role":"bin-l","index":0,"nest":1,"file":"/tmp/tmp-629648-kM5IVnmZN5nd-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"rhs":{"type":"RSymbol","location":[2,12,2,12],"content":"x","lexeme":"x","info":{"fullRange":[2,12,2,12],"adToks":[],"id":18,"parent":19,"role":"bin-r","index":1,"nest":1,"file":"/tmp/tmp-629648-kM5IVnmZN5nd-.R"}},"operator":":","lexeme":":","info":{"fullRange":[2,10,2,12],"adToks":[],"id":19,"parent":31,"nest":1,"file":"/tmp/tmp-629648-kM5IVnmZN5nd-.R","index":1,"role":"for-vec"}},"body":{"type":"RExpressionList","children":[{"type":"RFunctionCall","named":true,"location":[2,17,2,21],"lexeme":"print","functionName":{"type":"RSymbol","location":[2,17,2,21],"content":"print","lexeme":"print","info":{"fullRange":[2,17,2,24],"adToks":[],"id":22,"parent":25,"role":"call-name","index":0,"nest":1,"file":"/tmp/tmp-629648-kM5IVnmZN5nd-.R"}},"arguments":[{"type":"RArgument","location":[2,23,2,23],"lexeme":"x","value":{"type":"RSymbol","location":[2,23,2,23],"content":"x","lexeme":"x","info":{"fullRange":[2,23,2,23],"adToks":[],"id":23,"parent":24,"role":"arg-v","index":0,"nest":1,"file":"/tmp/tmp-629648-kM5IVnmZN5nd-.R"}},"info":{"fullRange":[2,23,2,23],"adToks":[],"id":24,"parent":25,"nest":1,"file":"/tmp/tmp-629648-kM5IVnmZN5nd-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[2,17,2,24],"adToks":[],"id":25,"parent":30,"nest":1,"file":"/tmp/tmp-629648-kM5IVnmZN5nd-.R","index":0,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[2,27,2,31],"lexeme":"print","functionName":{"type":"RSymbol","location":[2,27,2,31],"content":"print","lexeme":"print","info":{"fullRange":[2,27,2,34],"adToks":[],"id":26,"parent":29,"role":"call-name","index":0,"nest":1,"file":"/tmp/tmp-629648-kM5IVnmZN5nd-.R"}},"arguments":[{"type":"RArgument","location":[2,33,2,33],"lexeme":"i","value":{"type":"RSymbol","location":[2,33,2,33],"content":"i","lexeme":"i","info":{"fullRange":[2,33,2,33],"adToks":[],"id":27,"parent":28,"role":"arg-v","index":0,"nest":1,"file":"/tmp/tmp-629648-kM5IVnmZN5nd-.R"}},"info":{"fullRange":[2,33,2,33],"adToks":[],"id":28,"parent":29,"nest":1,"file":"/tmp/tmp-629648-kM5IVnmZN5nd-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[2,27,2,34],"adToks":[],"id":29,"parent":30,"nest":1,"file":"/tmp/tmp-629648-kM5IVnmZN5nd-.R","index":1,"role":"el-c"}}],"grouping":[{"type":"RSymbol","location":[2,15,2,15],"content":"{","lexeme":"{","info":{"fullRange":[2,15,2,36],"adToks":[],"id":20,"parent":30,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-629648-kM5IVnmZN5nd-.R"}},{"type":"RSymbol","location":[2,36,2,36],"content":"}","lexeme":"}","info":{"fullRange":[2,15,2,36],"adToks":[],"id":21,"parent":30,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-629648-kM5IVnmZN5nd-.R"}}],"info":{"adToks":[],"id":30,"parent":31,"nest":1,"file":"/tmp/tmp-629648-kM5IVnmZN5nd-.R","index":2,"role":"for-b"}},"lexeme":"for","info":{"fullRange":[2,1,2,36],"adToks":[],"id":31,"parent":32,"nest":1,"file":"/tmp/tmp-629648-kM5IVnmZN5nd-.R","index":1,"role":"el-c"},"location":[2,1,2,3]}],"info":{"adToks":[],"id":32,"nest":0,"file":"/tmp/tmp-629648-kM5IVnmZN5nd-.R","role":"root","index":0}},"filePath":"/tmp/tmp-629648-kM5IVnmZN5nd-.R"}],"info":{"id":33}},".meta":{}},"dataflow":{"unknownReferences":[],"in":[{"nodeId":15,"name":"if","type":2},{"nodeId":0,"name":"unknown","type":1024},{"nodeId":2,"name":">","type":2},{"nodeId":7,"name":"<-","cds":[{"id":15,"when":true}],"type":2},{"nodeId":8,"name":"{","cds":[{"id":15,"when":true}],"type":2},{"nodeId":13,"name":"<-","cds":[{"id":15,"when":false}],"type":2},{"nodeId":14,"name":"{","cds":[{"id":15,"when":false}],"type":2},{"nodeId":31,"name":"for","type":2},{"nodeId":19,"name":":","type":2},{"nodeId":25,"name":"print","type":2},{"nodeId":29,"name":"print","type":2}],"out":[{"nodeId":5,"name":"x","type":4,"definedAt":7,"cds":[{"id":15,"when":true}],"value":[6]},{"nodeId":11,"name":"x","type":4,"definedAt":13,"cds":[{"id":15,"when":false}],"value":[12]},{"nodeId":16,"name":"i","type":1}],"environment":{"level":0,"current":{"id":148,"parent":"<BuiltInEnvironment>","memory":[["x",[{"nodeId":5,"name":"x","type":4,"definedAt":7,"cds":[{"id":15,"when":true}],"value":[6]},{"nodeId":11,"name":"x","type":4,"definedAt":13,"cds":[{"id":15,"when":false}],"value":[12]}]],["#sink:output",[{"nodeId":15,"name":"#sink:output","type":4,"definedAt":15,"cds":[]},{"nodeId":25,"name":"#sink:output","type":4,"definedAt":25,"cds":[]},{"nodeId":29,"name":"#sink:output","type":4,"definedAt":29,"cds":[]}]],["i",[{"nodeId":16,"name":"i","type":1,"definedAt":31,"value":[19],"iterated":true}]]],"globalEnv":true}},"graph":{"rootVertices":[0,1,2,6,5,7,8,12,11,13,14,15,16,17,18,19,23,25,27,29,30,31],"vertexInformation":[[0,{"tag":"use","id":0}],[1,{"tag":"value","id":1}],[2,{"tag":"fcall","id":2,"name":">","onlyBuiltin":true,"args":[{"nodeId":0,"type":32},{"nodeId":1,"type":32}],"origin":["builtin:d"]}],[6,{"tag":"value","id":6}],[5,{"tag":"vdef","id":5,"cds":[{"id":15,"when":true}],"source":[6]}],[7,{"tag":"fcall","id":7,"name":"<-","onlyBuiltin":true,"cds":[{"id":15,"when":true}],"args":[{"nodeId":5,"type":32},{"nodeId":6,"type":32}],"origin":["builtin:assign"]}],[8,{"tag":"fcall","id":8,"name":"{","onlyBuiltin":true,"cds":[{"id":15,"when":true}],"args":[{"nodeId":7,"type":32}],"origin":["builtin:el"]}],[12,{"tag":"value","id":12}],[11,{"tag":"vdef","id":11,"cds":[{"id":15,"when":false}],"source":[12]}],[13,{"tag":"fcall","id":13,"name":"<-","onlyBuiltin":true,"cds":[{"id":15,"when":false}],"args":[{"nodeId":11,"type":32},{"nodeId":12,"type":32}],"origin":["builtin:assign"]}],[14,{"tag":"fcall","id":14,"name":"{","onlyBuiltin":true,"cds":[{"id":15,"when":false}],"args":[{"nodeId":13,"type":32}],"origin":["builtin:el"]}],[15,{"tag":"fcall","id":15,"name":"if","onlyBuiltin":true,"args":[{"nodeId":2,"type":32},{"nodeId":8,"type":32},{"nodeId":14,"type":32}],"origin":["builtin:ite"]}],[16,{"tag":"vdef","id":16,"source":[19]}],[17,{"tag":"value","id":17}],[18,{"tag":"use","id":18}],[19,{"tag":"fcall","id":19,"name":":","onlyBuiltin":true,"args":[{"nodeId":17,"type":32},{"nodeId":18,"type":32}],"origin":["builtin:d"]}],[23,{"tag":"use","id":23,"cds":[{"id":31,"when":true}]}],[25,{"tag":"fcall","id":25,"name":"print","onlyBuiltin":true,"cds":[{"id":31,"when":true}],"args":[{"nodeId":23,"type":32}],"origin":["builtin:d"]}],[27,{"tag":"use","id":27,"cds":[{"id":31,"when":true}]}],[29,{"tag":"fcall","id":29,"name":"print","onlyBuiltin":true,"cds":[{"id":31,"when":true}],"args":[{"nodeId":27,"type":32}],"origin":["builtin:d"]}],[30,{"tag":"fcall","id":30,"name":"{","onlyBuiltin":true,"cds":[{"id":31,"when":true}],"args":[{"nodeId":25,"type":32},{"nodeId":29,"type":32}],"origin":["builtin:el"]}],[31,{"tag":"fcall","id":31,"name":"for","onlyBuiltin":true,"args":[{"nodeId":16,"type":32},{"nodeId":19,"type":32},{"nodeId":30,"type":32}],"origin":["builtin:fl"]}]],"edgeInformation":[[2,[[0,{"types":65}],[1,{"types":65}],[6,{"types":8192,"cd":{"id":15,"when":true}}],[12,{"types":8192,"cd":{"id":15,"when":false}}],["built-in:>",{"types":5}]]],[0,[[1,{"types":4096}]]],[1,[[2,{"types":4096}]]],[7,[[6,{"types":65}],[5,{"types":72}],["built-in:<-",{"types":5}],[8,{"types":4096}]]],[6,[[5,{"types":4096}]]],[5,[[7,{"types":4098}],[6,{"types":2}]]],[8,[[7,{"types":72}],["built-in:{",{"types":5}],[15,{"types":4096}]]],[15,[[8,{"types":72}],[14,{"types":72}],[2,{"types":65}],["built-in:if",{"types":5}],[17,{"types":4096}]]],[13,[[12,{"types":65}],[11,{"types":72}],["built-in:<-",{"types":5}],[14,{"types":4096}]]],[12,[[11,{"types":4096}]]],[11,[[13,{"types":4098}],[12,{"types":2}]]],[14,[[13,{"types":72}],["built-in:{",{"types":5}],[15,{"types":4096}]]],[19,[[17,{"types":65}],[18,{"types":65}],[16,{"types":4096}],["built-in::",{"types":5}]]],[18,[[5,{"types":1}],[11,{"types":1}],[19,{"types":4096}]]],[17,[[18,{"types":4096}]]],[25,[[23,{"types":73}],["built-in:print",{"types":5}],[27,{"types":4096}]]],[23,[[5,{"types":1}],[11,{"types":1}],[25,{"types":4096}]]],[29,[[27,{"types":73}],["built-in:print",{"types":5}],[30,{"types":4096}]]],[27,[[16,{"types":1}],[29,{"types":4096}]]],[30,[[25,{"types":64}],[29,{"types":72}],["built-in:{",{"types":5}],[16,{"types":4096}]]],[16,[[19,{"types":2}],[31,{"types":8194,"cd":{"id":31,"when":false}}],[23,{"types":8192,"cd":{"id":31,"when":true}}]]],[31,[[16,{"types":64}],[19,{"types":65}],[30,{"types":320}],["built-in:for",{"types":5}]]]],"_unknownSideEffects":[],"_ambientAccess":[[15,{"reads":["#options","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}],[25,{"reads":["#option:digits","#option:width","#option:max.print","#option:digits.secs","#option:useFancyQuotes","#option:scipen","#option:OutDec","#option:*","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}],[29,{"reads":["#options","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}]]},"entryPoint":15,"cfgEntry":0,"exitPoints":[{"type":0,"nodeId":31}],"hooks":[],".meta":{}}}}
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
{"type":"response-file-analysis","format":"compact","id":"1","cfg":"ᯡ࡙䂼ࢀܠ墠⹰ₛ⨢灓䤦栱䀭&℡ᤨ೨‶™堥樲Wؠ㰤䠧〬檧ᅎŢ尵礻ᬅᜲ╌⋈夥峴獊嗳䧊彬⢳ʰfጡ䊐Ōlဢ䲙獑җ㘱瞠傱▊祵ᄨ咸䕍ᖳ䮦嗵㢔ᤉ㛎άᜀג䀢㰠ተ噧0䨫րٔᓺ僪ö⅞ᐭ䬱怫熆㢀⃒*呋བ༲⻱拐挗笧䉬ᙇؠᗢϧ玑ᥙℋ⹌ṧܴ眱䋴  ","results":"ᯡࠣ䄬Ԁ朥ᢠ⹰ڀ■㚑䤦檲ⲐŒ≎ĸó⻀ᬵǸ吠拀ຨ㠠禥Ꮚᐰᨀ㢦瀠‣怫₱⧠ᝪ劭᫺⨡䲂ƴŔƄ¤ȄȠ峀˙憮牲凃㮓✾㸢䉧溔㤦⫋㗈L⨠ጳ౬怪ဣࠠ吡稠䄽ຠበเβ嫹籡㉮唦㴵᱀૦ᗨˈ඲â፼仂⃎晀吮㥳䰚呕睎⽟аⱊᔁ甥⏈兕ਦᬧ䲛敔Ⲱͳ敫玱畖Դ㎿Ⲏ㔊瀍吮❔ٕ垤柺㹃㻲䒦椾†犍倅㦩嬻䛈声←厯⩔ⵖ䏁᭸崹䰸㥍憅䱩玭፿ᯄ偬ₔଠH₶\"晠ȉᘠ᛬φᥒᴢဢ㤈傠ǣጄM*柆ᅒࡆ䱈Ä㘹'‡ᑠO奢˫瓘ዡŁ⁫യ◀[<撠債╵Ȥᨠ筈ẼᇀOȹĠ⁐▧⤢Ⱐ➸ଉȅ剴Ό଀Q䯵㒳塜ᐪ೺廗⿰න狸䲍䃠栻ヶ㇁Ể≙⚁䑈ศ㟦㼟たᔸ䜈៲ㆠ䒬۱౳㧊焬৉ⅵ〈─⧺絓匛璠ࣦ棡嬽垏ᯠ屔⫂ᯮⲵ犜⎌碐ی䜁०䨦演偖أ޴⁆毕→唰ㄱᇔöሎોⅨ䐻ฦ䁻䤢䑀ᑒ悄઒ᩒຒ婦墡灨—᫸ᥗ绑嚰㉬匭㈼䮵爢塵ଂ䩱䨪奴嫀㢖笍叓橫埐唔႓渧儡4ᤔ᫇崔廷圖ᬗ冯瑯䘗㺿尕维(嚦契ƀご䆦䙢䂼㸪Ẩ੮Ⅵ們䚸ၖ㉸△㊼䞳牢䑳ਲ佦䪒兰凉仕摖᪓䃊⫷⻒⠫㪦䗫ᨾ⛴㉸ᮦ㧎㕬⃏ỡ.䨣㹄ᕁ䂹ᙪ₱⋲婖䁒䀴仳გព焛偓旐⮫Ẏ䌒幗伖⼊ᡪ嫯嘐纘ɮŶ傦礬᫱↨⽯ƌレᥘ㓯愶⢮姖ⲩᘊ⟍Ǔ偓䀸٠䜄⪥檃䶯嚭䨦㛍䫱冫䟕恿ᄄ梣䪭ຉ䎈仳嚗仔㯓性ẃ⸻審溛▬٧䓎爅㞪唢㈍峋廍७㟑㖨᭦䧾⛅䶝␢⧰⵨⇚⯉榈㽨憬傉ᦘ㳬ᅶ⒫奋㊩ເᾋ冧∴ⳬ⃍㈌㎭緈‏爗䚺ూ㇏৐㠗ѐ祌ₐ慨䅰㷩㔺槽ⴿ∝㌭揘⳨ᆶ㢩姄㻪媮㵕ճ䷮ᛏぽÞ㺷祀ᶒ՜᝿欱㎂婑⹎ဩ⥎⛉⊨斎㭏Հᮇ斥ⲥ筟ⳉ㎵ⶺ̫Ꮍϼ种獨฿㖢珎槈㟈ᤪ笫揪璊ᐊ撺䵲櫱஌↊⸄㰕ᗾ䇋॑扽繩晼挨悈杪撌ᎊ抌⪥溋Ⴉ婐䮦媋纉㢷樄䪶捦Ⱒธ敻෤沩⩡篱繨ᆡည卶橉彲᫆卩࿤ʰ䁈᷐Ď潦戺㟶榿䍾⧠ᐭ晶࣮ᡣዚ嫺硓ጞၐ桠ڌ⩕䦔ᄲ榭䛳㿏燣䀐㍠瘡坪Ǌ䎈㘹ᨐ᫰⁼ğೱ䃏剄消䄜漥根ҽ乩ⴠǛн䍎⊢⽎є父䃁䢈᪨池ଣ䡢棭ҁ塈Ʋ擪Ë槄沭唠䶥ҟ煮ඤ恫ɪ墠慨ನ兣⨉໲紾̀ࠠ_ӣℜक़湥㑤ᒉ煻㣄♤搱剀ຨՎ፠縊.檰倸梀ňధ剛ᤦ࠸ᄠᳯ廘ৃ橕䂢ᩈぬࡤ⊥⩞êᇬ墺෩糸梌ᨣ࡙ᮈ矀噫؁䍮䦮≙℥䅙˰䞬⛟డ䁛◨8勲ᆠ窰椰ᢠ哖兺ห怬䫔⧡琨ૈ忳Οᄹ檅䉸捩梵┩䄇刋₂䙑籬㒤⃐暬戣䃯ᝠܾÁ䘠煋䡸੫籦䖐ܴ吪ƀ⪪ঐİጴხ⌆啒⛄穭筗┑璷<⯸ম ᇺ≋ᵆ潚䖜䓑๰ⶴᎆ犈೔恔૨გ敛㌺㑎ࢅ╺㡶戨册怸ᓱづ䅢᜙ᘆ⩺࿖泡 曥㚹╁⨣Ⅴ䍠㉭ル°䬣㐲ӄ䶢⁝䭉妘嬰ↄ䁫Ō㠄凐典罉䋿吡ƕ㈶㱉䀨⸂≣㑈٠˔涁㺩㡕敺╅乔䥾ɸ啤尃⫝Ⱅ֊䁖ᘡᤠ~᷉⫕⸌瘹⳦䅝⪭䯝᭵⹳咔嘡ᨯ⣔剽଄奫桙◶⻰ᴴ熀͋炨ؔᰤㆢ全⋄㣥㴴▟杪範᪀⭡孠ᄸ師⛏櫸䍵⵩㖂侫抰ȕ嵲Ě冡ۍ樅㌴䶒埅㏉j歪倠浤䳻ⷂ䳽⊙墴䉚囓ᖓ▥᭱ⳙ╛痙歔⁗嶕ኚ炗嚾懵狺嶃凛䇂䑕˄⦀り䰠䢂ޅ⋱ီ䱋ᒵ䭉ภ␺畲㝉₎⪼烥౤䁊〨⯳ㅦ਽ܚ䡎曉Ⱕ糷ᗦ哊᪮䪁㴷官ᕂ䩋乸⹣ⱸ੘傤ᢖ۫╳ླྀ㘦㕉䡺⿅䙲牻䫫泓䯖家㊷娞檈㻱⤣⳻祙唦ןਵ⥷গ㑺曏⊿⥙⛰㘉ᦧ᷀➷⡭⮜瘦ϋ滷Ⱝ෽᷾叚Ὑ⛿ㄖࣹᚾ碍ᇈ濔ࠫ൏崠奩᮸怭厓璆笾糩⠥䬍̀呺䛏䛫ぬ⮅堖疌⫮晅⵹厂㱛ኟۛ㙬紆圥夢槝⢳橀㶫垢㏏昴敏㴞盉潡積洳浜䯔ះ⇀柯㽲⾕瑨⸏庲抝៳匿嘚㿟帟〭洐෸ॾ抴ஃ⻕㑒ॼ〼ൠ୯䄇๡䮹爟ᮣ⡸䏜ㇻࣆ榱き歴仪㙍拜ᴓ敲⭇匠柌䅨粬⍜㕒画㊮⫺彠掾柫嚝圚渣䕤潙毭㧔ཻ⽕௝将⊓✻ⱌ㴂澝秎䘙ợ孶扪㖶⪝㮒毵嵀監亼у濳Ϙ㎙䓔禴硬泯掅但濹姶ΐ绘獼㕗Ῡᦡ瓖⋸Ἕ䱺⇸ᰫ瑟箑㠯঍婂普᧿㛥熒玶潩咑ᵫ墯㏝੒籾૮⺎䚼珙㾧拒ป㢗冒嚏⥑澍俵氈Ệ委濹್㋦䂑å㕱䃺ѡ对䪯塻窟ϰ囗ゕݶ箎ᜆ漁䭙淀孷扔㯸犖枊䞄䚭⼟篱佊ㆴ浇ங䶴祗澚㛞憼筿㒓熕؎㪗䉱侒㺷ᄁ㯁榕䈖ⳋ窺⎰幷⃷孡畫夘暃⹔ⴂ㜳孽姇妛❛䷒圇㔇倝泶㐏䶛硋㏚桋Ӓប灾紌㾹悖氌粮屟༂䂷㓗ᵅ瑵昅㩗浭猂崇嶝槠筋⅕埵㏏㖑竉ǎช坕様㸎罇柒൝㧙 䐠ન㙃㙙㖁淿庮熻৹巯䘾略ԙヲ汧䞠璻僲纸煃࢙⣡ځ皅⒙棦监矛㲚ữ縼㐏㜸惤㼅劇㔘Ǩ㪙璠憛䇸庬䊧ࠠ懪ᚵ焕㖘埩⹈牋㩚䫽ǡ璭⹛⍴暍灭ᖻࡃ纽㚛ᤥ⧵Ṕ癍㪚៨廨ࣻⶊ׷㪋眫ᔧ㳦䆞㙧㢹柭梂狿⩹䴥䈍⓫✥࿡༙㏀缧旰∊眭؉⽻⹌域㻚᫥绦熋㰙䧮⇀㛙㣻䡚乀坯௛曦㛐྇㺘˻ٻ㐗࡚盭ĺ炭᤹あ䙎ᜯ୊⻿Ǘ㘅๰摘ᆶ炓⠲廼Ɖ瘇⤙௻Ṁ෰紘做䄢皷Ἓ浠缞剋༧㝮ᚂハ㶦嗨䙷犏⢦䪿າੇၦᏲ冀ࣀ愘呎再༿⩦⟫↭ྫধ埵∕຀皧㙈ຆ๫ⳛ⯪⻶唈姥汕ส燏ç俭อ猸単濦嚚璟ǚ哨湆瘝ᥥ晋囿監⽺䡄T䈠篪㹶滵౸柸⋦ᇰ౻㱦ᅒ㻩ท≧磵ǃะ磧㉆ᅘࣛⴻ⻸冑煇त䉁ⅉ炗ⵧ瑇癹瘀僛桔愸䴧ጘ⇵䇅瞀睤嵶熝๐僦湕憭狨䮘⑜晲ഏ㧘㫢儴狈䑥ᑉㅍ೤櫧៦㙳瑘烚癅ㄦྈ䍄瑇㇂畘䖧乚憌ಽ⏥湏⧞嚐䫙Յ焾ો㯤ί懯甝e忿燲䫗ᗀ淹἖班൅剁ऺ๤䚤緩ȋࡿᙄㇳᇧ㇨槺⣷ƥไ愦䩌䧒঴粥絆冴୨媧ᡋ㇙的挧獐懛焄抻㥋䇧瑧ᗆِ红亘乄䕌ⅳ༴䳦㵇庴倔䄚୨㹌䪀妆⍀ᚻௌ卅㕖䨜獸备ᩄ煙㛘據䵓䨆䧔眤俾熇畼䘛ㅓᄮ䬐滛ᵓ熞ஔ濥䷡Ṿ䤣၆ᤤऴ䤠!瑁Ḉ㇖䊜叉᮹枓䶪ሱ⨹懨涺ቃၙđ湶Ᲊ⼹ɨ䟒㏃恡䙒ႚ㏪ᒾ㥬⡻狂᷉㩫綵单េ㳯汰獎ᅹ⺨婿ኼ᎑Ī㚌㎻櫹圗㙧㶆ᆙ奨Ⲅ⌛᳑䧫㉿䷶滉ⶬ慲卹ề乏ກ吇Ᲊ痨岙壎ᑅŭ璚牐冉㭮㙾玏渁ྮ㺷揷␑䂬癿緍昱៪Ⅰ㏿ၾ惭繯牑ḹ⿭㑹੠垩㧗š⊩ᔥቭ䅷㸀彑ᡬㆀઐ彩纬湡变塙嵭ঞ૫桥⥊祳≨匁ୈ恤挑敥䊑兦䩉ᶹ塯Óௐ勉⫷ㆈ獢咑ث沚⪬᫞Ὃ亜᰷Ꮮຬ֘䨻᥅嫮斝㊚ᄵಯ㡥ⵜჅϫ喱獽ᬞ㾫䅠ዟ慤‒癨 ੤᫧旚ᨒ䥶狦ع⌳䙶唟方㥳ᅲ჋កㅓҵཎ⫆㾴劵泩告⸲Ɒ椉ᛮ㷫祾ⲻԥ⮒ฺ㾝⑩⇋䁵઼㩬㙋渍Ⴞ嗱⭓ࡵⓝᙊ㢜楳唉旊⭋䘼㣓嘣㕳⃰愓ӎ㡪䮿往哵㾲啰窸敕㺰漷㽅ᕟ尃縺㳺ᔗ䭫›犣吮⚊焼孔ᩍ㓪ᨰ⍦啝㑝歱˛ᖍ☪榴狾圗坫㶾۔ᜩ䚒䕻曉曊♼岸䛧ќ㬊⌶䛇嚪₼潹ᔓ昍㰊㶱ėᰝ㺽▿独唥僓类狍㔣⚝˿ヲ啸⌊暵ⴁ䔱㉻慻㔅嚋䗊亾欅᜾⯊枾⓬枕堳䀋㳁哲ᒋ⽌᭨✳㘓㽸㫀暞⑓ᓹ睿擳㠒瓸窵噓⽂䦲暸秓➊䫺ℝ坁≛᫱猔ច⮪᫵ഓ垵㌊拵ᚻ㙒⩻㉾⌈垨㹺ኰ⚼瓋❒罴ᛶᖦ␻䑶ڲ昷㈺緽ۃ⛣㆒᛼峋㜒⑋䣿⬛㟳㬜仵䛣曛㏋溽檮㚝㑃⇽暨ݤ⩚䙳໘ק↋㓾䣄眂╛枌曭咇⼍泻嫖瑑㒺Ͽ䫝㚽㘚ჾ擪璐㼊嘃Ợ嘟㻜௻䓙㝬㹊ὼ圇瘇╊۸Ậ囓埛㛿滜喟⃋䡒ỡᖯⳊ硹⻸㔠曒ዽ犢൜␧⼴廥ᓏ✻⩷䜕ᙠ獫絳皾窴呑敉⥈ʹ䆹晏⥋୔䭈䒮椷⧠寅瀫䮞䦀䶩屒᥋ଛʄ⨢a壈ඉᝫ᥾毬䒥⤦ㆅ䥸內≷ㅭ䣤䞄暧夣䯸䤅熋㦓䩼坵ᙟ㥋≜䨡氂礹⬧⨒傻伐疳ℛ㍴㺤䟭ㄣ୸亹㝇Ⱚ䳻㋻睡㼚姹皤ᝠ珧ῷ曺ؐ⓻⡘䨘㐱㫚\\䦲ཫ⡢෼窸喪⹋潹廈ಳ☧桊䪢瞷⓪䡛⺴仁㡺嗅܂擣㮝曱⻫㞫㜋嚷㜀౿㲧ຼ康㝰縕㑑甚ತ⢻愻廠撞ℭ୷ᬖᚿ⅛柼৫皤畚᭴⤍囗ㅋ淼䪤䵔焂䖱Რ㗄抛ᖽ榭斥❇痹㋐ཱⓇ࿿姘䴓㋆灓⨀㜋⁺⡘樎矟⓺浙ィ牼盢㥓⻻䳃㺚͟ጇ㑟喛㣲㳚ິ憦ŭ㳿㖛₌捺ᮗ఼檋篰娈瓍多♲姓呛⭂埿䣜ӆ㍚筕䖯࿜畇䝗抯瓒怷㡖惿睢涒䣼⋛乲棭ᑴ⦥㑒癇敟ਕ㖗㞫㕓稂砋㓛ⴶ䆭♊璔塞槰⺔犛坒㫞侎㶇͟岿ҕ⤷滾ᗫ攚㭪䳗弘➘抺ⓗ爅䰤洚䁸㗘栂ⱇ㓟㋽䱅ㆷ磒纮⼽㛊櫔㧮Ⱕ⠚叽⫂ൢ溛絞疪ᓝ㑶ⷷ疩⶧㸇勖෹⾜濧䛷秃吼〷緼ֳ▢笂ვ䨂༒惶神䛬㙰撆⩶ᨄⱬ甶単憬⸭〢䇼©否拇Ӛ瞂⵳ⱓ據绁⺀㏶孓㺽俲畖⹾䷻ⰶ烢泐樅瀙㑺㳗෢ഔ燕˖∁ⵆ秚ᶹ᨟ⷜ浻綵䷢淪睗䏼Ⳁ潾慶ῲⷘ㖶狋寓㪻伔羗ボ櫁䱖愷⍘綑䲏☆廽ᦽᔝ㦶盔◣癚窺揗䪩溡⪗埾৹浤拷瑹ᘈ῎棚秛䬟來玖凟ᝨ⾌⠖৘滖朴煺ㅐ巹佈㐆⫗໚䶥㽗杜㦳亦昗揽喤㚄羷㛹⏺澵䌺ᑖ櫠ᵖ砮ⷚЌ矖紶怣㳌ⶢ✶″ᧈᵎ牛ん爘Ắ旷⭖痱Ფ甮㓙˶㚁纗墘巙䶷ⴧ⯑搊䳑殷Ჵ嶾❦瞖㉼䎢䵗㰧佟Ꮣ洁挖啗㎫仑繶ⵖ㧇ᶥ潷䗚ửⲩ㑻硝ⷯ渊摮渶ᐚ湩旲曞庯㒆㯳㯁叵㛹珕擾孅仓儮⬽琊⷇≆๰纠巆熮⡷䐞㒦綶䒘網Ἂ珏竚↡举烇䟑ǖ渥曮䲔嘅❙杖䥝狧ấ殮䗙䆲唩⾮⺐Ꭱ幺㿏榜ᓘ⼬橮滷䯌ḕㅯ䪙䶛旉濗柚⯹変懶⏒㺣ᱲ愗Ꮭ㋏⾹漚┽ঢ屑獮瞓抢曥炯涝缎⺱耚䊟⧝峜㢏㺔秚ḝ端ⶔ挆᳥溏⫕毐㿀细熑喰⹅汫䦑綽廯㷯⣼㏧㠞筏⛓⇹ 秫µ㖽琣罪斟㖪弘愮⾞ᷗ峁搏叞䏚⹹甖ⶖ柖庑疪⮟㸎弁≖ᄗ氃㛣秓焓⏑⵹氋㞕᮹⹞杻㟑䇹㴃箯俟௢㿄糖⦖⟠ൻ缇ᦑᎳ⹂线曙堏㚖琲⍽㯜⾋牿獔ᷘᵝ沷㴔䐞㻍㝂條疫ᴝ甎峱᠜畍穾℔㟉㼱汪溝⳴嵞箎眒嫧仱晟嶱滔㽭栿猟堙怊㆏䫑䟨尩ⶏ塑槭徢櫿撗巻㹲愎䰇㲽痾႓㗠㿦ㆇ崟厼ᠡ⾾䎞篕唫牟徚┑徫擏洓ᯔ䳫橎ਚ侪埇竻ᗛඪ㳢檮㺞垴涫耎䰙滋涷焦ᆘ⫊糏福㽚寭硗歶丙㟲㾱滋簟්㴺痋༔κ䫍妡斎ތ䪔拲瞟㔣冑埖澙̈Ῑ⼎炯洗ᤝœ⳷缯ⴥ炯䰎䢻␊矁㺧ᡞ招ኝ氖埡缥㵼璧侶᣻㾎濈㺙碋檟ੜ爕䃤彟ᒡ坏䬾㗸合緍㹩〳橻㼽丐翷㽺ͩ燯媾捻㇍Ꮀƒ㯱泯ᅽ႗῾Ἦ㰾猇佮ᐤ削範縢筯涠窕㠯俤Ó粫痷墡给瀊⾦皉祰Ꮫ᠌怐柷ጬ嶓焵咎罛搵埜Ś穿淍㘜ܐⷴ༾Ѕ灃嗆㎚ж翛盿秸၍૝㮳绪⃊಄ण冾争⽎ش↴䶸ᕨ㕂Ⲧ≾౺‱坁ᝲ璂ᇏ⒍ႀ䅃შᙁ棤䩰䤠ቱ帤㍠∨ㄺ䛤ኸ䞰絨⭀㑏⌭䧝ё垄䊲䲀ॆ䐶᧼䶃෩挨㲥ቧ඾⌗喾攥㲆偲ĺԧ檠母冰恊㾐糬灐㇎忙ᨉ炄滞碏氯᚝ᘯいⴻʵ瀵亡ᴥည窩縫碸ᢓ⚌䐭硏䘮ᑨૢ婎爥砼⫓縩㡻椰掣⸒秬䍮綉犗姖យᠵ缫ụ㪸ᵕ❜⬬߿掕䌬瓸㧡ය䴏⮦ຘעᬿ⋢㸯懶罠䎞༭城䅘栰炐戲Ӗ⒛ᾼ䤔᱈䣄⋾ஷ䐁澑夃䫒㸴䞆戰笙㲑惢䃍屋㚧侞䜧椹Ѡũѓ挿ᩢភㆡ⎙䌱ీ☮羚甆䒓嘸䞈ᢟᵽ孑௠䤇䎸ไ㸁剧ኁ㢁婷֏殀暝攔䩛朦ʾ๐⓱㙦⾆㒊劼љ湨槣䄫廰⣐䍿㈰㸞⢥活㢘䄽篤‟㒣䞗捯弤⊴੤ゖ墫吵呵⻡磵樿㻂㏔ᩈ愆屾ࡅ䎱獤Ȼ撏凶Ӻ᎐炼眬Ῡ梳涭੘㔾嘥䰹摦扗稻橠縝懐੎彠⏭玝䒾僧⸅Ɽ㄰䕦Ἣ㞜キ矰䢥≀ੴ㯖ᠤ䏊咁ㅛ㉀ጡ㈢欪桂㽝⍖㟰⇎彺रₒ煡ڙ【玂䃲剛㝐⌋咔㗡♤ఀῗ䄾䑀樐睂◳Ṉ㴫⊿盄೺堘䔼ႀ煷䞇椸碼㔑䩖ᢴⱽྤㅡߤ为偦冯㫧⇘穄宪汗₽䌑෬㇪䡆夶呮ẋ礜ᙸ稃圮則卺⌻ៀ㜑䒛漿涴圎䔶ᨈ徢ᘑ牃壋ʭ卄㑁ẖ̂ࡠ燀䚨ᙤ椵⎩Łღ淠丠㽑䁩䀸咟Ⳋ㤖棘抃㡮槾Ӵ挰佤㎑ᄛ渽䲐幞姮悘䰲⨬癘᭳扩໔㉖䫤戍Ⲋय݆杸瘳ީ㽽䤃㷢砐㋞ὥ䠵沟兝䞞ỗヂ䦕婈㤓ቧฝ䡩棦ሺቼ䇨祡ᰉള㢔⥅ᣴ≴仴⵩䳤㒳岎憛䔉ὸ串䞫牌焎揱着⌑ㅤ椾ҝ懕䖭殄庲䶮ᥙ磎⋻ौ▩䮧᪎扠ㆼ⒍栘䢃㱯ੂ䜫Ꮡట岑㪚✷ಔ熲⛮ᵄ䐅㉫㣡ツ揵பⶑ喦咼䊚䧻䜂ႈ皳⌔敎撡済䪂⸑櫇Ľ忔穽◗栴䶃ᑯ柿ê剞㎀⫱᫆嬼犏⚶䟠殯லᱯ埨ञ挜䰢㙁㫸ḃ౺穣⚅῿㑲媓篶㓄◷ࡺ㲞◆ⲹ劌约ցṄ䎂Ⱛ浟Ԝ卉โ㌑㹄䪺㪃ᅴ⑽ᰬ瓸๮ṃ䃦ቭ眀❉㽧嬹犍䊍✙ᚄ䓂璮ŋᝐᐞ䢢ㄹ㞛刱矔Ȏ䋘湕ᰣ䜯楊Ɓ氲佬❱ᑆ窹䁾䆉⠂ី䞢奬ۻ㓎̾䬙僉᜚䐼㪀爔䗋椐䶳泬浖䒰峼仭䯱澥冿摧䨜ם៸炂₩濨甌㎟皴〉峘ƽ䉰ᥞ稫ᑟビⓔ䍍Ã᱅仸⅒ᨘ瀿墕ा柞ᓤ槬Ѫᭇ圬㊪䵂⇹ć⤃嚙⦚晽ᑬ䕒ⶩ嚮唖ᵼ䡒㞡曇⦳籱ḵ⤑ឌ煳垬ख़䴇㊛疖㶹᧦ۅj划➅ႅੂ獫♓焊峈ᗋ啉౅嚴㑥⤤杏櫤䝼䙪㹟㓯叵䱮㡲涇Ⲻ乼娚撆杤掲㟑浔ᬩ犵䬜⚹὇ਅẝ妵攥ᵼ桳Ⳬॎⴗ㋜ජ㼎╇抳皂⦫❅᳔嘣勬慉坥獎䢾㔹毅Ặ綡椾㯸፜屝৑෮礜㏣䫚≙㙊䦵纄ք栃斌硣浭子璪犠䫎㠉ᐄ嶶暙祃⒄ᛴ⬭夨烸儊䊘㒉ྦ嚳⴬⢆䑝ִᙃ╣͂䣻僚䐄㜤凁細娷ᥛ↫ቨ淃⍩ⱍ瑌捗…๑䢁⭢๫汈慇ዸ慐槨噖䱉犏↼㈆㘡⧄ᒺڐ缓⟿ᔬ搒ル睕㓈綅䢪㹹ⷅ為㚗祊旧ᛌ䈒桍ᕌ瓦ɖ佮▙抄ᢲ籮㤯☇ᩜ即ᾭ㵗壤ଉ䥂Ⱆ඄ᴾ䆈ॕ昭ᶢ冪៨୉セ牛䤶⯙೤箵䱾䕙䐯ᢂ䭂䯩͐䓑猫䭖㙙૤ɳ࡯⧓朠傯㧳㩮ག罭犼䲮⎙䖅恽庑㧠䖷ኢ䊓߬᫩泬஋䢩▱܆䅈ᬤ榜曈嫼尲惩↢್ଝ䫤Ⓟ㑅λ屬夨柟ᥲ柒㝪潔墸琅當②欷㺻ᚽ䗮䗇᳒啳啋⽍㊦卶⭙⣙潆ᰄ䅫☟旅汲緄掬ᷢ㢹ᶁద⅑င暱冇㧾玗ᚵ⾒⭭Ⓚ拥䪬⳩ゞ喴恷媏稛曀寒䮣㣯ᓁ拃䩀⺥⛅ڷ噿亅ᨕ╼匟঒硕䋍劻ਗ਼⺙⯞ǅ幵ᲀ᧘ᚢ⽘犪牪糅㤖珡䳱㑹Ⓟቲ䩰ᕺ⒢圜塊೎㣝㴌㸙Ⲿ㺹ㄦ㖳㲂ᘖᔯḢ䚓奍嵛ᴛ厖䥙㴁䚷⹻粟䖸攌夒岵Ⓤ䉐Ą䐅ങ┵擤繿ॿ斩ᐢ岲杊热݌˫牶⪚⨵╵㙰ɶᨍᙹᙴ箣㳉⋆⪭䫓䤼䷥⤅牽䖎㥞ᖙឪ獫ӈÍ櫾博⤲㔙烆穽▍猀䨬宫リ૬㋙ヘ䬏䶅∙癵᾵᚟㧼吼᧭㡊⏬㕒狀毫൒ヅⴛ慺Ǟ旚敌嵊厫᧩ፕ报⬊⵾㥵僴瞳㦚嘑昤堢盋䅯畚ࢪ⬋佞ヵ瀷ൽ癳囙垈徺溪囉ݟ㤄⪇ⱶㇵ窴涷繹໎圲弊掊௪竅嫣㋑Ⱅ㍢õ㭴ᕦᕍ⑀嗤淫ᇊᓄ瓧㊕⦆⬥㐆≴䵪伃⑎ᥔ匂᧍䕄檼樲⬶㨹┅䐇ᥫ禉ᚢ冲彊淉擛挓䪟䧽⨕㫵㕿䦧嗬䚶夂娋Ṋ䃃媡⯩䶵㨉眶筴楧楂唤壬䡫䉪᷾᪴䋗助㇑摥㍼斏旈䮺嵳⁋俪ᛎ㽸᪐橕㎕䠚ㅿ䍬ᕂ堑᥯к墋ݎ欃䯗ⵙ⮕滵犰Ѹ㘏⓻ធ弊嵬䧀罷歧⦙㲵夦᣸⛗疰ޓᜒ䀊ⷬǝ⋙檙猣❥ࡖ憺嵦⥲嗩劬妫き⇊䜁歐橝㏵㡗㵺浩൝様壊䊺㷋廗抧樧⫑⚡橗䢴㹦֑咞傺橣友㧖㪠絭ⴃ㻭◶ᳲ䥷ᘜ㔒倶䜋♈塃抪毤淍㥾౔ẇ玖ൻ榶啲硺⛯ᗔ⛪嫁⨴㿕㸄⓳獯槁ᖔ帲栋৏ᷴ㔙֦倮姙硕家掘敌嚡囪䗊᳍營⋂婫ⲋ㪍彷ଲ窒ശᐴ凊屺綋泂⪣䮻⮓⟵珷孻⪇㖢呁嘂幜⫏ے䜊寣ଵ㚭Ⴧዽ榐涉㝡ᑆ暋ㅏ㇛ᚤ֒橻⃕瑆囿ڑⶢ㚵告劺㟊秅省拾淑┍⛴佾㭰⵻㓘嶖浫㞎ד因掉䨋ㄽ⫸彳ൻ疁ᑮ史橣⚉ƥ䌮愨ⴁ囄粥䡸⡻⑴ᛉ旲ཨ瑌䂳儉ഘ⺁㍤ߩ塳ᤧ֍ь䧃὚⭆ீ⊣ූ␸㾄ㄶѸळ⋲៨涉㒫牍䱑⋉嬞樣㛭刚᛽掅啋㜢囖治兏㧂ᜈ獎楒ㅾን滋⮑浀ᘃᅲ樊嗊巎瓂᮵䶻䣩⻕啼❡涾㭦志՛Ί叛盆᯲泗㍍䵥Ǵ䢷අ椑塺䑚㛋㯃ᜁ᫺添㚎杶㪷ճ崨哛咪殻ᜈ巌✔⬁毛㒭䃶哷浠㷅旁卶奛∏槌䬑檬澴㚽楄ٷ絰攠㒸忎噺₋᫄༃㮶楯⳽䢗囶⦬㶹瞯Ḷ溛旮߀笉ᰊ棗▭㌔㫸卧䶈唏怎繊嵐㯔⬀䬲栻㐍⇖勵ྏ浐瓹呞紊஋曔༅歭汋⪝瘗ᆹ繨䷹璃棞歪凉⿆㋋ዼࢋ⚝ถㇻ㝼嘞埽፾枺怍拝✎ጻ槗姝➶寻喌刏ᗛᗾ磻㓈姏廋ᨧ淟⹝戔狴㝲㵆瑯嬞媛毈柌圙篛⸟㼅瑔做埉◧秃剶䙚碊濓ྏ⏺棙⾣䣕哽㚂Ͼ㒧媡爓栈䟒绢㗃榃㙝ф䡜ݹІ⡰㸮攛吹៞⇙箒⽑❝䬷㙿佫Ϟ㛃岚朧☏弍竓槗⫣ᬮⶵୱᴭ眕幁䤋ሿ凅ᜃ᫱キ䩩燔卻潺㘝矤惁犲䨸⟔㼒ߧ潰檣㗵㑑置䍨㛸㏡挦媌ᷕ憳ګ沵ㄅ瞕瑑䟋⸔࿣埞慛㯮㢈缘娤䵟⺭垴㯿ಕ緔ฯ屡縚␉⢉㕕ۀ氃⸝孶柷ℎ䏐ീ寚呜䘾⏇೬䝮潧⋣測ѝリ䶝೬㪍⫊ࠉ櫨纽᪟睇ⴣ矵㻳ᄗ䌣⪢Ⱊ嵋ᚌ淚糑䯟Ⴙ↕⦴䥥छ⏉盤㶱給嘌ࢉᇉ䠚᩠筆̔᭺ㄟ䷰疐㈎癚弌囗ᇟ䉍䷏⊭ൔ幐ઐ掚㟘㵱绋㔺䕆纹娡殻⎭攮ῶὸᵷಈ㎑姻崽䏎ƿ䟡瓀◣-|亜禿಍堶擦⢎䲗函簌Ḥ憃ࣵय़⵿⤦㟗匩烳⎌㝜曾㌢ᡀ硃澴෹傊Ꮁ࿂㎅㗊墿ಛ↾䜲ῤ硵㊭໸⽹╹ྂ㘡商彗撈৹䛕Ᾰ樍偭䑜⓻䍩㒘㧑垦卓䢞ሟ宮ᱵዎࠖ᝴羞ⵋ嘌᥉禧劽択䧞䙲᰸梵᙭枼ě緤䚏唑曆哫䪖笘٤Ო㦳㞮奖潾喒䘗涡䔰䷭⛝➞⚂䩀煣⚮䡒ᔊ䎷ྪ㴆竲焽ᩁᆧ尘Ễ稃ͮ絖惪㨄亠㲬傆ᖹڌ娏笡ᶴ憳㵮䑐唚␝㕴㢆䝆Ὃ咇৬杢Ử攳筭兜羅̲䳙宑焆⒌域ຨ䈦Ề⟳ᣭ絚ƚ㴳ඦㅾ幆¿㥔᦮昰᪬禃䕮␱筩匷疺㸧ኇ甋ョ჎ඦ⁈㾦皖墤᝱ეᘔ佢哚噀㹮⍭ढ़焷╦㆗ౡ冶䙕ٔ䠥泛累䯄⋥㬜♷㉥䦥Ⲏ坭䙳߸捐厭㬏䊔㌀᫧Ἠ旃₹❝࣬獥䷮㜉緦㰊㫀憷⭕⹐滍ྫྷ䁔绗搛伻ᴢ唷憋篘刎孪ᨯ⢕ữ渆㾅珲ཾ㡷᱆眸⊚槅娆溈睓嚯獙篓叓今㦉篆猾冟㛡殿⢤疝䙌͖璚叓㭖㈺殆޹拁戁ܜⰯ⭫巘捛ඐ䭕ຒ㐁壺ᑡ矟㈜ܮᨶ⼝㭖ࣞ䂃协皱㡜礷⩼冚溽枷ᬤ燽穏᷼哸揎䱖㦁伧䙻ᇔ易㏻ή引✬ॵ⳽䮁畨㤅愇承亗ׁ⚰䢼瑳扌ㅓऒ䭲䲥ベ弇ẹ冏ổ柂婴綣㌭㹝崋ச篑㈉嵆猿濉䧳昤屾䡫桬ፔ狮揗䬀㯩媇Ṻ筛旣㬄婂翫槮୔૪䭅䳪㋹揦ᖺ窕㨞ᜭᣨ癋ฮ㫖唘⯜಑㳆仇;㷏䖧䭺彜沕磮た⹥卻ⱔ㖹侷䭻禐Ǉ᪴孂王槇㛒㌎殛㓶徕涷ླྀ㉔ㇳ噉᧨濃擌恟欍Ꮧ《㱕凷㶸府㗷嚐⬄琲缯峗攜毋䘣嘱怅਋暌⧥៲䰦盋࿎䋐⣵㵵㙣㾈䴺⤍䎃嘘㙸屦矋⚍᝖૱玱䳥墁猚ⲿ妇෪⫽侚砻俎䝝笙⭴湵べ䁖᭿厖ⷦ㞉ᣲ戻᭍᯳匀͒㖔㺕睶堔ᇜᦫ嘦异绝泌㇞᛾⬮Ⱞ㖡繗㞳沏Ȃ㜕椼眙籌⧑ࣲ寋ⲱ㻕穪杻喋༏㩊檘羋梧ᡟ囩፠ຎ㍡坷㳻ᮁ熫㚎嫖熃兦拶ᜎⰋ๳偵瓖䎸冒◜ᘵ彘祝Ď嗔༗ᯥⱠ㺍䧗嗏寕丄ڃ嶀璳罭ැ䬁䮙ณ㗍朷⣿➈㗆皱楟⒵崏䏿伝㥩䵺ਏ⪆㞐䦄嗥垥ᱶ繫檏ι⻠䷵洷㨽翧ർ榋ᷣ埋ᮎ繛括೑㬒⮁㝽㺵滇䞹஖䗔䝑尲濓癬⛘⬕嘾漷㩵濒ᬨ岕㸙䭿亿㦫ᬏ烸崖筌漋㳽䤗ߋ榃巠朲帬柛䏯㕘䈕篢潹㿝皷ၛⲊਞ晿媖秫䜆⛻἟᥻洼㉽勷䯹ⶏ疢嬢嫎结ڏ櫘ᜎ筚激紽昮ۻ⿆ϳ砋崗㹵ㄏ䭕禷்⒴㎍儗悻㄂∃❅岽㉅ᦍ呱缂箅⶷㛱䫗㓻⮞ᘚ࿗夡盛〼増團䟍淧㬎䊗䛺➇໚皰㽒桻⭎磞Ȑ簌溯㶣琗㣺给淏㔏ᲇ㢥⤻ὑↀ䘠⺭◮梬徽珇䊨ᜰԗ怓ৗ粝ᥐ்ڡㇰ䡮崪墩峻च਱㘫愲䑰䋨懊瞬᪥父癑!捌ᚨ㽭ィ社ᩚ⼗簅浵㍣䜖瑘殁䐞㝠㡧㑧⣌寜㬛⮕丠犃嵇柾廙䶴盌㺫ⴧ册࿓伃䝏⵫㜕憖⇽ᄓ緩䫊㹱暻ֵ⇹弌柠᱕㝩撖憫夁ᚱ䙮嬆织垥悔波޶ᱸ稭䖶瘈枟礆堟毖沛糎ᷙἋ䞷㧙㜍峷濸⾂吒ິ㡲涛唾條樚朵嘬瓣掗㙛ञ揈ཙ嬉瘆Ẏ窖㧮涀漛嚽傮㱹ऒ௖倔㮨㈇ގ炝᧱⭄ᶙ㐓化罝羚܂气宱獧䶿㗑؎䜰ὢ篅汎䱿䌑ᷤ⾳寅濛搽凕洋⟽❣ㅍ丯乙ෟκ⯐徾溇Խ㿙䑯篪潌耝畎⍍垌்人婿ⲇ梌㝔㇩篧ᶗ㹠彮礎㔈刔⿍屟⁷犭⓲潤朸൬畚䳮ᩞ䬔䯥༶䀙瀛ᡖ嚔㧪圻ḕ㽫慇㛿⺆姒⛹㢻䟇╵ᇟ槠家涺玓䝳᫘愙䮻⽄㤵绷᜿䖜䶄坠ᱍ㌋泏㪨⬀வ丠㾅碷偽⻘⤅㏽䱟㛵涇⇜⿫䏳༞᭵極䄾㋜ᇥ坸弿咻䒮捽✚⏾䮄㨕杗⿎纖痥᜽ຈ㰵叏㻟⦁㺭⼟汭澇᡼ທ׸㞽涿㒫猲⣙埿巸漧崍斃᫹を䷳䞉嶪畕倊姝᜔䷄⠃樖矫羅⢔甀ផἢ絛妏౟⬏㷱举徉憫噿ᖟ㉩机于熝䖏ⷜ㢝寅䝍㭜癓琭䊺ጅ嚮屔縓䤎擛ༀ宯⻉㴁暷啿㦐愜睬จ緻䆯ۺ溜᮶字㹦旗巽宑䗧㞬弌煱䎮⟜䴟宺㭾㩴⚛®㺓䌓垈㻚睋畮⩚ᜐߒ侉㴝翷⮹⮘㼁䟥畮烻李晞㜇䮽囎㤤羷份⶛厑矝庾继嘚䓙̆箳䚄姬抧忎揟竫睾州犧帾绛伛篛発尝晋亽殐Ɒ༦徦椻燏婘Ꮟ㯛嘯㶣硷絟⧴捴箱ᵾ粇卋㟟᎞ᶜ瀝姉灛埼䮒؄ᘅ尬焵乷嫞ܝ帒ῷ㼁砃帼矒䛵箜岾㌧䣶佻㊍䞨径ṣ眯ቼԗ丘奯尥㪷涿榟㼓៧Ḩ纓漇䗿ᤜ巧侂㰻ᇛ坏綟Ȗ䟨 纣摏᫝愑壵玽皑痶㮮ᕀ㺙仲઺⎇㊥㟯⌐ਙ∈ጤ牢罚慜䷂ᐟ砺ຩ痰唹抝憙濽ԔỒ₪Ч│䂆Ò㽑䩥岾䘶䋼䖹а嗗儫ྐྵ㏏㞷昮翜Рᯜ㽝杰✣ᄞ㣲ᱞᅙ䎮砆䎂㽱幇柝ⱡ悻澒盤䜥烣㾟攆⋭㩐塱ⷰ═䪔ऍ㓭㘑䆘⇀冠㴯昫孋ҁᦤ晱䮠᧜璥䈆ŀ ᐮ倠ॡ၁〲ƠΈը栠Ꭿᠬ揧ƴ㙰ഠ䳀磏制qⶁẝ㩙垯溺㠫杏ᥝΔ㼎圪䀊祗犾妞䜍௚῭㡻熯⡽ល右簕㹧壷冾㶶ኡ俥墹禇榐㚟䁑柳ҙ䎓罨彟ᕄᨨ⿱㿥糝੿ᦝ昘㐢弲ŋ綴⫞ೇⰃm㽹⛷粏೮᪛滠濬ᴞ甭宾㗙܏ 嵍窍缯᧞禐ἐ⾮籓ᴏ犎窛㰋ㆥ᱓㥳䀠䉧⦉罬篿挘ㅇ矵ᡵ叓烢࢞ⱂļᾲ稙窯灿弝䘑᠜㽙䉇粿檞⬘决‌耒Ⓩ戵ݷ⸒㘅㟵㽶缑䀾㢚䵱妰Ệ硗滣࡞Ⳝ᧭䝭綖狿侏⼛嬀枯㻿宙傟祖ᨕ㹟彊悡糯⬧猇浟劶ҞƜఙ浢〇࿺⿊罘椒紵秺ٷ栴டㄠඝẠ琐أ埩೏⼣绳㷒笿瑻檟䘻଎尣䙈✖ᘉò竔͈湧粃㧻玭沢䢯ፎ堜䚹尐耀毻ㆳٰ␠Ę㆙㸓丣矼ਨ罶㻐凧窓甯渠Ⲧ␡稜簦怬䰏V⿂Ä绨ˀˀ཯殘̠嚞Ⱓ㰚㘂娥㸯⡐䂰ÁƅƸঀݺࠟァ∜㎁䐨ࠁ၈ᾤ罐ǩ↠Պ↠क़ڐ㨸䜢柋啀䀻ῲᾰ弥Ǒ粴ч異ở䔠媞琣ᠥ㘑怺㮩⻓ὠ悆Ɍոવ捛䝳ᒾಸ⠚攓ሌ㇨埃㝲幊㵏姉爹斵䆯ঞ㚍氦熕嬀䏠檳⽪烟統⯍䟐ᐠ⟠勄倣刦尯砱撮㾰⃥ŋ籴Ӟ䉠኿剀朞㖜㨤砕栀い1䃬Ʋ۪Ӑᥠ㺿ⶡ暢&䠓㠽ᮣ側罎䈈偎梘৚฀⾀砦㼣㈤Ȫ䀼࡙㿒䃕缊͔ݤ෰ᬰ⹐㓡᳡ध是ᠸ塕႖㝞廓岫硒烈ᛠ⒏୎爢簚ἴ刃㿰徽㾓么᷌㪂皟梛傎ା丣㔦ፗ⸎᭯䁿㼾ẓ淳㉔ࣛ⋰ⲟᎡ⤢㬥㴡倃桐ႀ徔∝ώޤෘᔰ㲀䱡氢伥愴ᠻሮほࠥ䅫ʷ䤂༠枨㎀䙄涢戙娮䷠㡋悞ჿź৚ذ؈Ṩ☠䡡Ƣ㜤䘨栻⑃ᾤ惝ųʹс㖘ᛨ㸀䝁种弤㈪㨌⿥架坒纇綡ѿ眓浿僀戞䎝Ὶ⬕径᯵䎩ྊ䇌㳘ߛ瓲䡛嘄ᝁ㏴㲦ԫ爼灓傑Ⴉ⇰ÅѲපᕨ⢀媡բ眥椨㰰摗ᄃƏɲ݌ଔᓉ߰燡ဣ纥भਾ灓悍桾↸碣ײ䍄ᨸ⬀塡࣢ᄦᔫ఼呞䢞䄕⅏Ϳ䅆घ᳐⭅Ҿᾢᗛ㚗祌濰࢛ވລ㶀㤙玂渨㤧ാ笜䆛凐ଏщ惋㾗绨䍆嬐ො䕀ၠ羘哣厓匫耈嬿䡬䃾㼇Ї票ӄṸ㮴⒁ผ栤挬䰷࡚れ悳Ȍ䍞ޓ╼ᱟ嶀碡ೣ津㌨਼籈⡾ッ䄻䌞ᤶ઴Ῐⱐ戁憢➥㐮瀊呂碝ッ₭䋕݆ઋ⾊业㗁㬭ᶥ㺱ᰇᏥ⧚嬫㻴Ȩ楻璳櫇夷㪾䙭ป縭㲄ᗾ涴䞎Ȇ上ښ৐Ḙℴ㬁⚣め㜪琶㡔䡴ğ憅䈰Ѷৄᵸ㭠涁㕣疨ጭ㈺せ⢍烈ᴗ䌌ٞ࢐Ἐ⿰慁㟢㑦ᕦਿ䱗梁ㄆᆲ䋩ב஠ᠤ㤐棡叢㖦挫嘿扃⡴ࣁᅐ⎕аྌᑠ⤨缊Ტᱛ第⨁෪䟝»↬̆篻瓮摤㒽ু旜移ẓ掅濲睙办繬壤䗌ງ懐⥨竸䙃Ƥ咮ض剆⢛࣡䅧䍋ݦෲẘㆰ䆱⯢䶤甮䕌੖ؽࣩƳ綄䟱ఃÄⰐ共㌽㾦抨ḱ扑ᑷࢽᅜ⌔䘑ಢ₰⣨丁ᛣ簛悩愻础ᯖ₴ᇙ̕㩿瘣撅启⎱㰝㜘岮〹卻槑傼⹸涾嫚ए渧ϰ䳈᳃耚䊪㸷ቖ⡄⢾㺦处ԫ璽մⅈ倱浂⁤唬㰿ెにᄋ懢≳ݱ୊ᩀ≨歡⥂㎁㚨ᘾ嬤呮ㄉ峇ʗӑ௼᜴⍨畱⏂喥檭Ķ㩞ႁ䣄䇷⎀䙠勱梤ク⩦坜㍧崕圂ф⁠孟Ụ㐸ۭ炟晰⇿㮱滣囙怖掇淼䑭獴ⅅሐ⡓唧擮侽㞮⊥ޘ㡄纁⡬矃՜㺮偂㬗痱ೃἏ࠶沜侘妬㒡晅Ꮫ潍䡤籒㯡㜱⋎䲁ਸ਼攙㗷⾣⟳࢑ݱᇗ⎑ѝचᵄ⃈省᷃㮧␓紺ࡀ౶䣀ㅇ⎘䞡௨ᾠ⏈渞撬烥⚭缈䙜御⽓㆖⋡ށೖᔑ弟㗮緽倛㔕ⲃ᱈䲘⽗ℴ⍝磎ॶᷨ⵸毱ك⾥㖭翫婘⾾壙⇴䋃Պ࿊᪴⊠呑⮕晤ה夽卶ޮ垙Ṡ汐䐴ઠ殮䌸厱ⲂỦࢪᨼᯠ䱧ù愬㓶稙ੴ⇬え癱ᄃ庥䎯Աๆ⑴㣾剑挷砡ࡖᒴ⥘䡑㣢⣥悯姠䉊沀漤溮䋊ࠞ獔ᮄ⃘劾ᬝᵦÅ愺⡊޻䣪煓抛س஺᝘㘛⥮睠⭦縗㜴穂ᒄ㣆ᇿ⍴䕠ఎἴ㹰瀱箢⧦䞮䌻⿢撕墣噵抔笖ཟ惜₈愁ọ䎥ℭีю桨杍燤㶇䙟㐖ỿ儯Ҳ㊂嚠Ю㜽ごࢊ棠Ȋ掾䑿પᖜ♈䗡σ矧ຬ㼶ɍᑳ⢫冩䏀䝖ഄ᫼ⵐ樑ෂ⽤㮮ᔹ籝ʇĪ凘ᐛ䘽ౖᲴ㥘儩珂ඤ↩ᤵ秡柋壝圏拃婴৾ᩧ䛨揑䘃癦k⼱㧥ᖤ㌸∅Ϡ⛝取᭷乓㳱堳ᅫ䀑懬㹞瑺棩ᇔፐ➍ຮᏌ㲰帩Ԃ࿥伮炶كᒙӌ凨፱䙊䏪ၨ㍸满ස潧䎫ᮂ慞⁥䓮ᆩ揘䜯࿲ቢ㞤晱ᅃ曧䞬္乄≮术ᆊየ֭睔ᅳଟჱ夲寚叓ิ恓汾ᣡ⺾⋢磠俎ᆛ匎㩁旣Á瑭儳ⅎ瑢ᑚৱ⎫ѼமḸ⛈䁩悃❤䞬帹㩌ቭ梴े戬♝ੑᗼ㷤啩祃౅㱯ᔻ⥄ᡣ⓭ᆣ挢⛔丩᢬姈弩ਲ਼♤⶯樵橚➯⣜廆紓䟁ఞᦈ⣘奾怲片ℬ䀋чኗ壃滞挗䗷ඤ揂㬰唩㗣ᕇ犩㠵䅛Ɐ检䆳ሧ䛵๖ჴ㓸䤩㬳䙥ᙩ㜽楟≺ӱ䨀儈▿ඣਂ㺤壩氲畇搨精慚㉫⒳㇤ᐆ➣ഉᚼ㐝ᑩ␜姥ٗ䒻乍Қ䝇ㇽ嗱䔛函榲㲈癩ᔲ䲛⮮㨴䑚犜焗㲫䍪⑔࿙ᄘ㟄匩伂湄幭ᢶ祐⿚䤝ㅨ勞☰䴦ỲⲤ䁉ܳ㩇奯ह敌ક┃਒厦☼ଅḂ㲄媱㼲䵅Ⱪ┳ㅙ炄ࣥ䥲勞ֹ൹ᇸ♄垁᠝扄㪖⌴䥊䂁㣺Ɯᵲ堷჋惿䊐嚾僝⑧নܸ婒䒒梹⥁⍡ⓢ伥ᣊ⟤廱䵳æ㡪Ҹ橝ટ擶冴Ꭱ⑴䮵ᠺⅴ䃩䃣Ⴤᡩ⪴啞橩ᄋ熛䋣⒐䨾᭒⩔䞢ֳᣇᙬ䒱乗੹哯籙搒笿㝗毒㌨䡺㨣纚䚬劽䙃㲍枉焰ፍ⛭ோ槂ツ䌁ᕘŦᖬἲ塃㑫䓬慉剬┗୑῔ⶤ縩⎃⋅婯⨳൒౰⣟⧙⌾⛘亙᫊ㆌ㑉㓳テ幩暷婑੢璨榥厞⟂䴩ᾂ㱄綾璢基㈪嵡奓撁ᓘ囡氧،䫭ᑰ㖘䊩籃ᶹ⬓㪴寿ኟ㒻䧃只❘䫽ᥚ➴甉慨㇥杫弹ㅀ䊕䓑⥋剚⓾䬉ᔂ㙰ԉ២叆㍯溱婋瑱璼য়⌓❂伙ᔜ⽴曁䥳㟅瘓樲᱀桿悺⦑ኽׯ౩ᰜ⋰掉巬㣆䮫㚾⹕橼ᄗ⦘峨䖚䴠♬㎏㬬檂क़ᩤ䐃燣什壤〨粹䕃犳ዒθ䑮Ģ䁻㦪搅慲⺪䳋࠺㏀姄甶᳐ፇӑ⑍㉈⹣攁㍊ቅᾍ㫴籑Գ㘃浊㹔䐹䓲߅ͭ憲ൖᲉಱ⧨㎷╨䨽杦Ⓚ硎滃䠭㺷ۻ殧೛⥿ѷ䔰ྖᇇ䀬埑䅒㔦ᥨἷ⟼ٶ೨ᥘ㏀枆乃ᯌ⟬獩牓㫇壯ਈᅂࡻ磉焫嵫砲䷍ᚏ彘䎉ᣓ岫⤕愾䥝㲜潭焮䏛◲不ᇂ㾘帮⊳෤᳨紅䑎硦瓴ঁ⏼杆䷫ᘆ㜘翱慲䖅ᝫ䲰歚暡㼧椬㍢杅䩻愶ㄇᶾ椳仧ឪࢰᇬ㒛㒮妽及斨䨋ᔢ⬄枦㪢䇥䩯ඳ楀ᩴ泥⡕ጁ╪஻ᑊⴔ䆉味⧥䭭⿪繚ት⳶ǔ募䛧㐊ὺ㩌匑⭣岆孩²畓➠䳀᤾吝䑍ളჼ㩩∩ᇲᦆứʹ᭟剬洕⧌ሰ栘仵ᗢ┬穱㑓咄ロⰹ嵍晡Ჽ榘㉦╆俹ᘆ㌀糹濒㍆绫̽㵚乶ᓲ晧ጿ╷⚝᭶⮄光矲Ⓞ⮒ᬂ⹎๱擰९糮Ⓟ䦔ῶシⷩ㇒⺅㋯厴ᥓ㒐㓂㧞ᐇ♁䱽᠆㦌䑲ł坧硬㢻❂㚚植㤰剜❓䦛ᖺⶼ慹㊓ᇆ⽮ᚱ䕝ڟᲰ㚍㉢柌䥀ᶄ⿐䁹⢒㉄嶨喳㟷䚂ⴛⅽ刡ս䴺歼㜌䩁ಒ梧ۭ䶊᭙ⱦ崌᥻Ε柝䥌᪚ー稉溓拆ҭ䚾嵓ẖⴌ禾㌽栁价ᡦ⾴爉楢⼅ჩ檱❄ኞ哲椢ᐏ✥䬝梈⯌檩ᙒ䣤Ⱁ媼广粉子程㎪׫䡧ᒶㅼ牙⅓ễ凪∏㭍䪙㳍㥯ሣӡ䦘䌼㓐䝙̒㾄繫⊱睕㩥崇ᦸ㋓撋ಇዮ㙰඙௔瘄杯犳彋百糎㤧犘⟗䬗‖㖶⁙䫳䄇憯崋橒⊟⢰礧㊁摶䨃Ἦ㲐扙Ჲ厥┱⎰⥉Ẁ洉ቫ䊰⚿䫗ᔖ㼼淙ᴒ䒇慭ڰ㝔亓㴒㨞㌞╳䵏ᐪⴜ䖙ఒᰅ᧨暵㽎續೹業犭擗䩀喚㸜彙倓਑拪λ潆ẑࢷ榕㏖✲俻ᩪ㢈䮉Ḭ঄ࢯ熻ὔ䂐ವ㤮嶷敱ൿᴖ↼唥⽓ˇ掯恴惐䅩峣䊆牛晻伽ᅡ⌤喙箒㐶ᷫ偵彁䅾ˍ⤤૽昿䵗ᨎ㶢枙綝戄翩灱㭖ṸᲩॡ犠ᝄ䰺᷽䵄䭹䨓㼇๩挹歗䆓೨਑珀⒡䪅᧬冐檙ᔴ㤅ᑈ恾彛᡾ⲼԢ吓暈ⱏᬞ㛤䤥㗲搵偋掳㝍ᆁ⤝䄮爨枪௷ኚㆢ湥੒ၥ⣭ၷ揫庀岭娞狖枥䠰幎ⶇࠉ乒㒸⟩纻婾⺉擆᧸尧杤⧛᪉伌嫙ഓ搵埮溺僆其⋚䘛爺ᙳ䢵ᳱ㔢憥֪傆⿮垹⣖底⋼秌⏒ᓸ⫰垁⸜卥䊪ⴴ屏冶奋ၠ㲠՞ୁ昘ⴿᆚ噌堥妒ℴ䙎⢷潔๯壽熝匄ំ瑠崖ᱬ盾᪃ⴉ∕礂 暃ᣳ廪㎑穔䀰Ệ⪔ٞ䵀㳤瓯ƈ䧥ॲ琢㹐ⶬ撸扷ⶳ䩸方ᦃ嚅斯⒠噑暚㳁ŉ୪ᙌ⽨嘆♟ख़玫甴䫮޶⭕冏甞䗤͚ᘧ䨞ᗩ㛴瑙綳忇择ᶷ捊Ÿ披⦑珴⟡獫ၽ䅢濉٫نが禼壕䦎粼䖋୙᜘⠴搎⡂槉怒㛤櫨䱺㑍䚐励禿卞ᛘ⼠妓巌殱珒℆≉皽㭘ং劷仩版䅗໧ၟ圼䊉攫檶৩᱿ῳ癦䌖◚䭻曜⡔囅䓴敹眪⺷䙊䑱㓚檉ⲱ◁献柦⢯᷾㠂湑ᥫ杄ᄬ䊌坓榜䋹䘔䰆ᔦ⭈巼㺢罉烫േ䍪䙲情㚗ዛ䕠ᏺᙜ⩧ᗱⱼ尉庫ጅࠫኾ໢姓䣳奮䰃㢘⠤冒⠲役勫₶ݮᒺ救ↅ㋴䕬䨥݌⾇ᔞ❲䰙疫䐶㙉屽壛⺙紃Փ㈮ᖸ⫈吶᧼疥䛫宵畍ぽ㣄繱咵䦣ਲ਼ᙑ倘唏䷲緑㫲ⶴ㍉vᓂ㱻壩╱狠◞⹬则㹲䫾ᅌ㌵䃨ٺ獊妊犺斶ਿ曌⧜崹⤜䅥߫欇ᝌ㉷壕↉犱↹剌᝖⛿Ქ┴幥䩒ⵧ睌㹾ⵎ榌ᢳ┿拭ᓆ⡩ᚹ⫲喞㹫η碕⌉དྷ↔劰ᗙᐂ⛨ⶼ庛庒勂ኲ⠵湭⩷楘ᦅ紕文௏ᚱ⧼崺㴪恉̫޵౏ἲホ⹭粳䇧ௐᑬ䥂屶㔪䎥庒嬵⣈ε惍憋犨䗀⬅ᕑ⨿ẹ㫲嬵優㌇䑌Ž拆㹡㋅㤬匳杮ቺᒜ☪曙㡊㡷᥉䥿勉㙱㒧ק玴吾⵶ᯑ❌绥匫硶桉楿⽟ᚃ㳋昙剰坖⩒囡⓪榎⃒ີ緬白Æ婯㋨妛㌺暪⬝Ḟ㻲俥樓刄❍㩳㋀▗䫊⬐ᎪɎ⥴喥⵲疅䰃㩴㕯╶⍌ᖛ岨啪⬭⚁⹈堹▒偵犫怹㓋਱㳙㆚䊦改Ⰴ图⤗ᲅ㊪幵捳侷㡌奰櫚敷䋋⦖⩸嘳᠐墋䧪祉㛭㦵櫎ŵ㋖⦁櫾太䩺啊⽌尼≪漉དྷ↵竍ㄺ૘溘⫽ׄቫ暍⮸兕㘪哵㣋㡴ዌ⤾ベᖝ粦祫⫆✙亀叁㟊উဓ丷狉Ѵᝅ㧈䓯֠䯜ᔪ⿴儅⧌嘊ㄪu㣏线⫉᥿ଓ╾⏧夙஼峪⢔扥穴䔴癌ձۘᖈ㋺䔣⪱垈〚媭〺秙⣋扵㫌䥳櫕ᩴ᫲凗玁囶⾦孅▊䆵Ⳋô㛈慱䯻㖗㴌㖱⸎堃⩚儌⢺欵ኊ㞋᳏፽㫒ƛ䫾ᖥ䯇ݮ⪚嵑㐬牥ㆊί⛮䥽曅㆏᫥妟⮦吣Ⲫ噕␺筕炋ᘄ佊䭴盕亂檥㖣⭝埸⥶厵㠺䑩㍊弶➬♷罓粎嫶᧬⨭嚽⾘口倒汙ᝊᓴ濕嵿嫆䶃ଆ喖欂᜘㝆ቌ㼓ᡞᷝ劇䡳匳ߤ劑漾㩨䰙䙀ŉᄳ䦐暹䲝᱈◱扱㯫嶁䲯幤䭬晁㇩浌❢՞䊽᡻⥉㍰㣭䶊䫸喡橽垝⾿旉㎒撅䳊⣵筍冱囍兣拇榁㌥៯ग़凎⻣㓙䯊晹⟯᭵⛙ᶖ磆喐ஂៅ倔引㍔对嘊և巍㮱㵊ᵤ峽畯䯻ᐿ⸷ᔑ㎄樱廪内幉婼歄㑾㪨չቋ䜑⦠哬䓒珵⽪悴絋佱狡㵬⪮㗫檶ᛛ⿌墭⏺牕Ɗ㯶˫潻擐喁窡◯଩哦⹆奵㛲仵䲃仄濌᝽⛊涌̙秈狔➏ₖ娭⁊䂕䨪峴㿎䀻竄䍷嫟瘄ᨠ㐵⨏៕㪺刭੄⼷㽈ヹ䳔ŭ૸ිᬓឤ⩎壃㋃౥ၪ䉵ᧈ⹶ዜ㖟嬌ᖼ櫷ᛛ⣼儹⹪動渊侁瑏⍲勇Ͱ䜃昑⭔嘼⦶僕㫦碭纋ቖ㻃⍴烖熆᫐ṏ䭖杨⹞妉⍚娕Ⓦ᝵ݎᶺ懞ʹ䊯ᖓ獲曀歌崥㘚嘙砊⥶㉉壼嫂ᵤ䛿疡᪥堈⺪娼⦚炭᧊柉曊⩨⋓ᅑ૏痖ટ啼⣂囍⹚堙崊ᇹ⭪夻⇄絬⛬ᨇ樼䖳⸼噼⠪䋙ᥪ穖ᄨ➶⻕喗劤স᯽壘泉宣㫆䈵≊晆῭壸囈㕩⛧අᮼ㑴殎ᕳ㷦摕伺枵้磺ᇛ㎁⛞㖷ઙ擧⤉垚ⷒ缕捪䧶䵌嶰竐㺞嬚ඦ欸㛞ᆡ媍㬚牭Ṋ睶㢎⃵狎㍫櫌䶮櫿喀⯩埅㧆䗥嚻礵睎㳰筛ᎃ峛㤷ᬲ哣⻙墫⽜徭޻摴൩冽ᇚ䖝挗丒ᬏ垕伙娙㻌仩怪∶Ɋ˶᧟ᶊݩ䶨᭜囬浻悡㡪別໊繵ㆉ⡲ᇐ䭯欄ⴼ䬬垛ⴺ幫⦒䂭⏫橵ύ拽ۜ禗䃥嗤孱㚲潉媅⯆凹紬瑶燋灺ᝌ͹⪾弝䫱䟤椂兪⳺桍஋惔禈᣸዇盒匁ⶐ媒㑂殦媵℺柩戻繗皌群燘᎑朊ে᪵㒘棈妓㯦竍垊㻔ᛮ罴⽑军⚱㕻⪄㖃⤌嵣㣊盹溫恗䫎㋵ᝄ㍩嬖ⶐ᫉⑀毚嵓㣒呍㹻旴峒娬ᵖ䥲墪攪嫴垒䥾幋⒬操⛪๖Ό᳼ුⶓ㛐淍寮㙦毥囋㎜曭繳炇㕌潺嫚⮀嫵㕉寵嗆欩寕≆橭滫⛖盯᫼Ⴠ孺⒵浌ᮍ㚶楩妍ㇶ哥櫻俵䯯㫽䗓歼嬏⸁氎㖊浣ẫ㆖厍猻嵷惌ಲᷕ⭵暸淂᫇㒏⯑埓ⷆ奍㛃旊㇊᩾ৃ其㚭洰牴㠜歱厽⅚灍嫊汕㦏᛺㷃楦⛦㘑ૼ㬣瓆ᅆ㏧ᐆ桫㊆༔཰䓜⌣վન·ڗ⽤嗬⟚磚き䤛⤏扻䜸Ⲑ䕑ㅄ籄⮯⽄奝㴫㔕⪝†楉ම淍畵盱⵶᭤㟏⧹味㿶忹ಊᑗ瞉娷䕛᷈۸ᵬ孀㙙⯽囫ㅆ戍凪፧㗈䋾筬箄ଛ㕏毤畩⿡啇㼖忍ቻ癶嬯ᖵ◒ݱ⫉䵅⭗㛎矍換ₒ憍䰊楸䮏槽╛䭺⚴෰嫰㐪漻Ⰹ⇖汍Ǻ歕事૵痓ᆁۿ⴩嫨培澊ᥫ㍺䚍怺㑕唌w秓ᵴ۰婚㭘嘉檴律⣚冽紺⚔⟔擿懍箘媯淜刲璝䧓劷Ⅺ尽瓛燴㒉瓸㗖ኞᤚⷉ䮮嘬栱屓㖶棭嵚婔滋⇻凃ݬ狌ᵦ᪐璸气妛♎宭烺嚗宋琹淋㶉ڣ䵞欅㚕⵻冃⼦獅㱋志⎏໸構㎆囤洦∷㜛ⴉ姡㽶倚庺瑻硍ᕵ巍㮿⋃㔮受㥽⤥咛ⰶ䕽姛㛷侉䋷⯑㶌⼕帑㮏㠄槛媷⎂偕౺Ⰴⴈ䭲໚繷䜍ᔤ宺璶ྦྷ廷㭊縅៺⽗䄎ᗲ篗垙咪浠䏂㠅涩弣䲎再৚⢕涍役秏൴犺煮将璑灹圩⦆厹绻疗刍擳䟞剾ổ啃⮿㑝欳咗㸖瓵瀢林◊揻緓㝺⫖■㭃圡槵媻⍎寭杛᧗垊䓾仆佰曘䷺㯦璵栧倷Ⳗ灝惚嗖䴉祳畍歬度嶒箚哋淙呣ⷎ磝᥻ጔ༊㯸៞୦䫏涪簆坋椷傪Ȿ崍劻瞕縏栆汛垐䔒㷵叓㒝椓嘇卮俽猽斛紋ᗲ柞䕽ᛴ瘎䬆皥渒ả⻖働ㇳᄕ圊໳ߑ֜᫨緪欥堍槇ဿ⏶傝始ᤖ䐌巾മ٣㼎涒ࢢ㜅⩽叏㊦岭㗺⟔吏㧿Ꮑචᛂ帆窍㙻淯廣㚶羙ጋ࿶ಉ㫺竓ஊỦ巽笣̗滻孛㇞業朚燄砍㯹ᛅ⭨㼚䷒欋瞚氏寗⟖䲝做埨祈䇺巊ދ仩縊㪤ᑵ⡣啵㯆熍䧛⢖䙊׳ო㾓囨庍Ⰻ㒩溫嫿㬖䛅壻ⶔ媍巻峉ཱἍ緮窥眦䡷庯⇆依姳䠬再⁗㳙᭴弟畃窴盱⤙徿㖞堵孋㽔㬍叺㧬潣ẫ㷃篔㝚⥿岋㚺榕゛⬅怺埼㯝㍻弐絜櫵県棷嚫㴡礣ᒚ堮Ў⫼࿏č纩渒樿琤桙崟㯼岅❚—崋X㟈㞑庱巆篧映樝Ჭ厡礅Ժ℔⃉嗽䏂嵤ኺ異䪄摗⤉ଭᲮ砆㵓ൃ䵀䔄ᪿ縴➚ᶸ䯔昗⺃怀翧ᄕᆂ䙒㤉ቴ㤻瑛ၰ䣡ဲ൲⼔ะ浮ڰ瓬ດ嬗䮊ᷬ䌢把夑䢉Φ⁜䝪ᮠീ丰冢∪௭῁௚沛棅ࠎ梠ةʍ̍㵣㐠䠳敓塬柶琷ㄆ䍣भʦÞඍ₺汶㑘ᐦ唦䶫㣄枭即䚖丅㬕៨㊖ࣁ耄ኧ洯䨽ᮥ⢌ㄝ㣐ӟ䅔⎝ʈ㮶ᴦ厣䥓枚榭㺃߭ᄓ㫤㹵ӻ嗄ᰐ㒈၁卢悧㷵ᤎ硖ৡ烡墝ತ䯂එ楷⼰瑄ᛀ㍐ጣሽ妾弨㔧懗₀䬫䊊ǩ޲᝟∠䀀䦢爥␢ࢲ嵶⅊ㆤ㩁篷⽘ㇲᰱ懀ࢧḯᦪ凷䒔㔤❖ჽ殾๑槧曽㲱摣๛煃㤣䌦㍘䡈びヶ㐄㆚䓄娨組ᬰ哬⠢夼Ἶォ嵼ᩣⱾ塿払䖰㫖㔯๣瑜燲⤦䀡*ᡞ堭ч㥉㍂ᧄ൲ᝀපቱ嘃祒੔Ѵ⣬纑⎦煅໖⺸㵅夳Ķ㥌■ᔺ⩚別⤞ᩕ⏉Uౠ˴㘳ṷᑃ⪩奁‥播琷㿆ኲ䢘㯋咼ᬑ汧ⷡ䯈婧Ү寊凶戽䲇ᣇ䌯㶙䜉乤墠ᯟ⟣咽䏴績ታ篻䞗桉略ᷲ⇆ᵬ憰猉Ო繜㊮Ԑ扥䨢簾䰬嚻灘ቃ䆀५ࣰ┨ⴜᠦ㼃ฯ旘掁₈⏾䞝౽ΞݠᏈ⩌ጠ㯀㨾᱙䒗㟖ለ㸽ჳർᩳ᎐檮媃ࢼ#稃࿐儨㬐救嬃Ↄᭃ᤿䖡ࠪ倽9ધ䞯ದ䝤で㰿ᔃ緝ゴ眹䰼ぇU懪᷁᳷ທⱱ䆩ㅑ癅晚䁀ौ䉛㰨怼'灘儵ีжӂʸ嚃傠䞮戽晑ᠲቜ䙶援ႸŤ䈬㈃䬑璹ཡ繁⬡扑ᴷ⌥༏掣ヱ篎ᴷ⧘窱唽噚弭缼ᨠʈӦ0ᏼ絓ၡ᰸ⴤ村忣㡇⅂Ⴘ‬䊜磨Ὣ揕櫌⊁ῑඤ暑瑘ĸ帬医㌳㍓∴䂂倿䛑ᚤᮘ㍄睦〃倠〠氤攠䨫ӣਐᐆ戟มᮠత瘘㚳Ủ儯ᢼ甬撛瑜৭ࢼ♆ɐŢㅬ㡑攃ె㌛ദक़ᆸ倰ҜᎪ✒䁤熰ǆ⹩椳㺂咕粿♜ᙆ9砨̀䊠ଜᕀℐ䒡ೂ㔠࿻劚䔞䧣Ꮐ➳ĉᤃ壠Ш㍃ᭇ䡯撄奟㊊嵺ਞᎭᄤ仙Ἤッì垳ᓦⅮ粻瀿犈ᄇ熥ᐕ⚺亥᯼㻄淨⚳ⅇ䙭㨣碡ઊᓬ⧘匩⚲䶅ᥒ㧸൉洳穇幣㊿┋䪆Ӫ崢厖⚪俑ᨂ㾧㈲咹ņ⹭岾Ⴧ犖唘䧖甧✥梠 ٦㪘䓬✷䎄❢㡽ᴊ㵤ȠᏀ恰㩭急㙟ᐸ㠠㐈ỡ獭ै⒤撌㵾㇂䠩ࠄ㌤䑉໨᮰ඹŚ皆䀧嵖琥炑偌/惴俴䅪㖲ᘱ心硦祮˦䀫㲣玩ㆡ৖䴅妼ゔ㠱᧑䌨䝠ᠥ縦瀧砡䢘彈織晄}ᢰఈက῝䇍ۑ縤㖧㔺嘽ᧃ′ǷǙ¬෸ቜ㝓弹̘⠡ఎ暐㾌偭í䉆ຮ䢓屬珻᳣㊆瀀⦽㙓簢‿恖㐔春䵓ᦆ㛬械ᨐῇ廀筧汕⾱ၜ做䃑Ǩ䉰ആ㰟᮹懘庇ڣ禺䠄ᚖᔈ姫夂朽㉫Ặ㑨Ί糓䬢嚢䶼嘮㚐硝ċ㏖栍伵䂼㺤櫤ఠᤠ㎢皡ख़儾甜燤▫䜎乽ᢩ怠߯ᳵ槍ᥗ⚢交灎ㄔ波Ᏻំ♭庾ࠡ窆W樐珖我ʹṑ䀬榉廣᮰⃮ሺ睙ښೡ㈏℅昱丏٦㶠ጐӳǆᣬ紻䉗ࡁࣸ䕼㐁ⅎ瀳᩶㞗չ祮㛝殂唻ტ沊䳮姺㐚朹乨N㫬綹䏓Ȍ峬离獐暐Ⳮ傁㏾柹⌛᭣ဌ晹接㌣䇬甸᱗⟹ⴌ憲㎊枟ᆏᠹ䏜淑仓㶇๣⾺㍜㺘洈㧓㍨灍俰ྨરೠຠ㮇擤㲄㭛橹洗扷㐎暏䷿ᠷ搌繂㐓䄆ㇷ徾䃔満㨼؃⸨ᚰⳀ婝ڨ瞩図厧ുᎹ❞ಓ≙㧬玕⛻垷ᢩ榔抱歳ⷦ淵硼䑗⊙瓪⡛ネ暂໑ὓᦃᖉ䕅夷緬柎稩㪔掌⽹嫆㵍࿾玲浸粷〜䈩嶢⽤Ġσ䉩汊Ï农㎒䃰ᱰ翞埽抛ખ䨈ᕊ篞緁䇦̺㪟ᓒ歐㯏❒挝঻‬ᶍ寻旞潥眇؆䛷䵺Ṿ揂振⽲紶禢౸嘬ㆉᒉ䘓ம奌⳿ᱠ䲟∦沅䶍㨬ⳏ࿾䏛罾⻆͆笉皘彭就㋡哽㼶㎔ɼ珲⿁愍㚰¥杴⿞甩㐜糯⋴䢶䊙䢁䓛䤾ᨫ琹ᷗʲ⿤╩㶂爞眍੺嶗ᢎ⧴熕➛滉緯揕暭浉㕠獦䜣䪶缷籿]懞ţ廷ⶅ䟒ඛ㓉氙Ꮕ剾慨㵍承瓗㧊ᡰ斫ୈͦⲈᯭ嫹Ⓘ紝䜶䨕窍旼凍挊䛿攠ڰ甠᪇堯㳎䶣᪷喔ᧈⷸ炕Ӧᆤ珬ឳ䲅΁㺔縿⁮ק侮煌‫亊┃◂猬㬾筆ἁㅼ抸ᖓ然ⷯ椾晟岏瞫Yஜ㩉⹈尳傪秅䯭嚶暛䝐瓑&壷□䴇᜚ⱄ尹㼹೥烫㮶⬬汼秱ᦏ⮖㋼䮿穇瓡汉㘒縮俫☻ᦗɎ౾妟ᦄ喧伉ᬊⰮ璗忒碗փงむ乿㘂碳䫱䖡䯷យ⽄季ɒ灵士嬶ᐮ♿ᡗ埛បື୿䪅ⰵ櫳婲縞䈍性䴗᠍㏹᳈奫彺䰜ݫ瞥棂Ӳ禎䡫㣜ᩍ澔☃ᬠ欘൓䭐⠬ⶒ嵕㓏䜅䩫ŷ楍տ⟵䦍㙢嘊⶙ᚍ番崙㰟㽖瞽嘧㺕ᵭᗻ熃㌑㗕⭁㩣⳨狵㖰杵懫函䝎好棝ঙᬌ◴歷៳⾺怅㖂竵䏫熶劮ᴈ㫗傟⽡䈞䷴窪Ⲹ᥉㖹❅䵵શ‭歾˕妝⫳㘐⭎⸃侵ᱠˢ渵丳瘷࣌伒烕⏐峿䆻₯ٗಷᷥ㱨朕繋䤷㼮㑠!嘤㨲འ⠋෇๯ⅽ㡒㶘㔳痮୧✿⺲ᣥ㑕ᮠ⸋ቇ矏築ⲩ΂ც䦷欽晠嫀ਬ獤㠋瑖╬⼼ペಀۺ㨁呰㛯ⳗ⻮㪪愭槳㕆厣怦䘠ખܓ໊᭔㞿ⵘ䆑܂ؠި懐␣㱢帬亅Ȭ䂔Ðț䏲Ἓ旈ᗤݨ次㞠怡䕤予簶偼堶♆ţᾱ䭈խ抻᱖౏᰾浖ⅾଃค區㚩຤痳㱨⌵䒻岰ㅱㅼ剓䖎۵䑳᭲㟃⍑庠ܘ᧤⮨眱ṁ㣻ㄣ焷䛨搡᭥䂸䶺ĳㅪᐐ࿀Ⳁ暏⍡䧜㸾⛸笄䃒㝺ⅉ峱ˆ癰᪻忶敬尽ဨΖ朙丝ᯱ䝢㢅忓ㄳ帬⁐縷牮Ѻ凰⮋䔄⇱᭡㞒濺ܫ㝆穄⟾獆䃬☡〣溄ቒ䷵ᭁᆲ浢塝㵘瘲奻ቖ侯ᤏ痑ৠض㽺᭍➪滽ᵥ㩖洠㾐⑗ᖏ䓹ח㎆囬䀸寙どⳁ弚˶繦᫈㛗ᩃ䬦ờ实ᛧⶶ孽㜘仅姜㇮䚍羐⣦撌⼖巙⎋⠤し怶㘤⵭忛㔖昍漃㽧Ǝ᛼䧝᎕㛤⸚孤䭖潕崩¶氽姻㱖䒔ࣽ䉹琱⣷減掸Ŀག境㨖甉嘐碗侎廼䷚⺕ଆḔ㯿㙳̝妕൶挺⁛㫖纏ѥϗ宍⠩渕ᮻ❔浐嶧㇮䂽䉛≠⡃ᇽᇒ䖂瞻Ḍ㬱ᰡ⏪᭬Ѷ灉䐋傽̎⊿ᗟᮄ伆䑒㯕㟕ÄἺ䯠᭠泀捠瓂缦粧沆㳻砣ࢵ殹෍巇㥢ᮈἐゖ࡬Ⅱ咬䴨盯傝⃕柼䅻娜Ҏ瓽暨ῡᜌĹ寚瞞⌡淽偶瘥⁶᭮͡礨ᨐ奡̯䷹Ấ瞏戡䨐笯㝚湢彛㗆施懾গ䌍籢権〥໶㦾㭋Ⴓ汀©榮朴⳻Თ⌏⳼㒧侌㜓疥寄皶氣孻㣎璌㋛䈁⬏嗼撣Қ㳶᧹珚癧䐅᫁פ櫽滻ᾗ孂⇽䟝ދअ淣廅瘫涅寛㋒Ო熻䮱瘏ࠤ㟚帤⼝෗䎾u淋婿ㅶ晽灻翖憌⧸⯝撉祜緥笺盝຃ᠼ㜲ׁớ㈊ᄎ槸-ᖨରᒰⳀጠ產ሥ䨪䠱ၕ妽q矌ȏ΃㼰ᅱ彈垖儍᧿懛殃人綦笻盲汉䩥ㆾ禮吧ؖ〾亸怦撎䛵ᇜ㬷㳰὞忄㗌ᮝ籛㵡ảⅧ⟜撆ᕅ灶䡞療滳婓㸾洘ᰠ笱ᒡ叿ߟ縶⠰Χ僔癕Ų¡฾畤㰰ᡀ圍㛽㗕㞇爽巰䢨晈ᵠִ༘ᱝ枰ॗẠ㷼梪唥3෺㯗睮洯嬠献戣懾ᰮ扊叿⟑㶔ᎮΨ乨柰ᱭ婏㳧ⳣ渧保砽䓹㪨ℓ⾩Ϩ对ᷨᷱἯ㑀ð˞焖܍ⷿ傘愙䇭λô㜔浻嶀绡榐ധⵠ倣⌢寕帾໬⏾ݖ2Ụ㴩ು畣嗛㤮恢硟ҫ愓⡞呔客࿣漤䋗ㅁ溩咧᤯㔍㉘稨ऊ漚䎦㮟嚚溯妧涁罣䕀䌯₎䊖墑৩ῒ㐬ݶ㞸眔㧐粆⻣偻䜯䐼⌥႖ọ戅ϰ䣞࿤ὤ㵨罃ୃ淰媗䈣ണ娫ᮒ䠻ᇋ㬲㜻Ԥ㤨瓑獤㾧捠䰾ᑜ僆感滵州ݼᆉ澿߶୮絩晰焗甾䁙ٝ儙凧⑁䞍ྸḭ官㑑扇่媑䰎せ௚䖈ৼ淖ᶻဠ≡ܒڢᏣ映恱怣嬧眨咍䍏㢌º䂐ˢ䁤縁涨℠≠梿㌠抜簻ਚᑼ❨佀ƀӐ৘Ⴓ䒀瑮池⬥ኑ纂弞渊捩曵湥ᵌ॑瀔㭇ᤠ匙ഥ粓➂䁋ⶱ⠍㜲滎ا㴰所㽐ⷡ㎏ť•ʙ䈄ᇻ傌⇷ϖܶ՘ᾘ⤐ᥐ怠䬣ဣ(⻴巴〨ⱽǖД٠ୟ㈰ᤡ嫡皣Ἠᤪ槼9悟oߖĠࣰᤠ㵡ᘣ䂣࣌ऀ樐␏⟞俤Ǳ᪼࢘ᨨ⦸宮䴮䍛ါ琢᧾塿ࣼÓ窻΂෠ᨨ⼐䂯冾ⵣㄧങᨌ渂㡓䄼・Բ䇉漤㫰摮䦠浛ภ爻㼙ぶ⭩春ứݯ㡳Ѡݨ綧䴮浙ڙ㔪桏傄栓䅭Ϛ㴔砉汓嗀⓯⚁थ皞ᴊ栤᷵⁤၀ίὩĩ櫓旰瀠ۢ䭜䣧⊛໸䕃➆悓ƺ㳲ਖ਼繓在ᕯ灠䰤僒%樆粕࠴↓Ṧ㸰ᦑᔓ侈毯瑎᧿㲕䒞૤Ꮂᮘ䈀Ȝ㥬㨙扇Ҁ戡ᾼ䅘ಖ碐ؐ௨䍐仰Ǣ㱴瘁犳䩇㩮ಽ⩁凖┖؂Ꮢ$倊䏲㹄磩渠㍇ᱮC僟抜ဳ⡍Ꮜᝨ⺹Ḻ䏁૩矔὇乮怣㥚䲝䧻琸吃嬲乥ᵪ㤼͉獣將⧧烏䃘↟ㆫᐣఇ߿伀̞㮎偅皼ࣻⰁ⟠洧傕8؟⏄揥眯⻩㿘磅火䕻♯ᘠኧ䐨㐩偝ὥ⟏慌̈́Š珩༓嘠啀⇁⃙䆜␰䗾Ꭺ柈俐屴䜑ౠჴᤫỡ⠡梾檜簴䀿䰪✸⻔崲㶒箥攫䝛├㡿㳘劦猟旡௘᜸⼑侱㧢畱Ἣ祇ݏᒼ䣙办⮄ᗸᑪ៸佝⋶㯂籅熫䮧㢦ጢ壛叞挚೧༎ᜮ♲濧嶠眮絫粷㝀ၿ棝ᖖጂ◵໕፼⁔怞㣥㦴,↛ᘖ羽岦ඔ➆⩔炈អ戁ᲅ㨪簩緰ஷ㳏ᢿᡟ䖔⌚⑂ழ堙⼋∥㹂絩沫勷੎硽⣜ᖟㄍ䨝㎹=⾼Ịs㈬ණ䕷᫏楙櫝ᕝ殕ᛧ琑埉柎崒㬊窮渁僷囡福☐窑఩◥䏱垍歴‽䚥ĥ椭涷姎桾᳘䆛䬃ਘⰕ坨溲崽㻺犕甫綷ӏ签䣙斜嬄䨉毱䜽ᄋᶿĄ牵朋烇炖ᶌ㣚叒笗۶䐗枠㛁岣㾊絭栋摰滏⅛姙䎐䌄㛸3ࢀ渳༃嬤羖硻爰墎傾⮦䶗㌏㗳䯍埁⾰嶂㷺罕碫磐ᒏ㡽勜⎙䬀痱ᰃ堘⻮崥壆畭殳䵗椷潢⫝忐朒⋳ᮭᯜ⼋唉媶炄歫矷擰㳽给♐̤⸀寡圾侀­㴤竅爠ጨ抐烿旘⎗䜃㘒ᰂ㞁⻵心㳪痍繛橷⩏楿燘Ġ㜙ⷪ氃㞄湽↻㫚痭榫祷篎啾Ờ熜ȴုேᏜᡟḧ㹇ȍ昀⛠序悼ᯝᵙȴⷽ疰矬㭛嶉㲮笩穛拗㤏䝽凘枛༓ถ寔矘澧嶅㱚畝枋男⋏᝽ᯝ嶔殌帍寇埂戽廞㷎緆瀭得䗏о㷙㞝眍嶁篹簒ᢀfÌ܍砳犷⿦漯⿝従ᜒ䓴毡矈ᄕ屍㺒穝煛礗ಎ⧽ෟ➕缀世⮼睄渪怇㣚祭棛䗗Ṯ毿ᣜ㶞ᔂ布ᰊ砕⻾幕㧳㎝渠ḗ缁䟿ᯝ砪漞眖߼࿇⠕Ƚ䄢狅禮礯䋗婽烝榓?☁䰏㻦⽕ƹ㪏ㆅ慓喷㒑畡⏜羓༉ฐ⯴瞞⾩憧ᬒ籨߫汷⫱䏽ҝ羙䴊簶p埱⾜忙㺱燍王牷ᖏ௿翟殘✜Ϯ寲㝞䆷峠窎璂ླ熡㣠࡞䯙実✋㸔叹❌䉍᾵ɴ纲ᵳ夠畮榱㕛ဢ␷戾叏ኦ佅漶Ŕ矙糍絨⑯຿᝝ԟ㔒槩䒇⟎俉Ȯ㧽й糍唻î厣ኚሦᴌᨊ㏃柞ᅇᾄ窈㮳獇徇Ჾ禾㍝皝䴐叹➢枖䈀䎛đ羈樧洷䯎ᙞἿ滞笐ۭࠒ密ờ局㮘㗳換䷀帡ɼΊ㕞㼈㐋箬握㠈㸉㡒璅绫䦷瘾䉂坤妟嘦旿ࠊ恒ἶ嵯㤱犌春犯⤾ſ咙ྜྷ䜜ᘓქဉᅯ䃥㤓㫃椇暗䱎壽㒙掞圞珼篣㟸漓崸罚糳擧熗幯᝿罣翕ᄴ㾵䟸ጻ澌㹷㡤㄃篳䋇־櫼啙ᠰ樃秖县ཤ䄜㰺㧼爄ᡇ珀傾也塥䔙洃T⟖ေṽἰΔ紴ϳ副姗䆾力ㄥ⎃ᐈ玸柅Ἇᱮ㺅畳疷协䪾榿⪛㌙⨗᧦㎺佥倊㻮ͬ䎢ఴ᪇㵡侎犛ን稔淿Ꮰ⾔冡㱝ًຣ湝獛⛎ᴈ朦ഘ嬇吉篞佉䟕㰭㴩੸៭棯዗⅚䶜䊖缝栦枰⡻ẟ庼簞爣捧揯崏䁜ҝ椖ȓ␛埨ྒ忩張㮡秾ŷ曞╿ᴍᜥ̖抜క⯨⽒亝ቘ綥瑀ӫ殯啮▾㲙⌙䀷搞吚⾸忭䎂答矔༷䑯䉿䓟熞媖☂䯣偯➌ℹ㸘䠔罫灓䵏狖奟䍝ڕടᐌ㏂佼平ᾨݬ炈᳇䥯⪿˜㽕唜ⴉ௭㐏侥漵㻫眭畸ᚓ搐积畁牢㜝琽㡃珨琘ᘆ₉Ġ ɳ⿒汌儔䂺懂䘍盻缓梴痿⦿涹垟經Ⰱ潋⽤䄕㸰筞畧∗䀷෠ㅯϝƒ䲎∇矩埳ṉˬ纁纛楗嬯獎⭝㢛ⴑ∾ฟާ〚´ϙ㴱翓执痯ў煼璞羟Ѐ਺尓佱⹰糈罣猋戇䌗枾䧾ዞ枓瘂ϫᐃဆ湤崝㨙璼燳䦗ま㙜掝℟ฆఙ瀷࿋彳㵂笉ƻ睳皏㼱㧞徦漒ਜ樘➢⾽䟸⊶絅缳械ᖏ橾㺼功圗⸝Ꮺ矆〃乹㱆㮅症掷亿滿⷟ޙ皘ḀⰟ㟁⾕ῼ㺪缶ྡྷ৫摯᏾㑾௚㈔碭Ⱀ緞ហ㞟㼐䒝砓砋䇏䥎῝㴙෗羏搔宂潌ᵟ㸫玈煃耏欠㍞ᢛ䴒戎ఉ䰐‌ᅶ㽹㺣瞋溋緯夾⥾皜禞㰲⏭柢ι彐繱确罃牋劯籟ݝ䤜殕䐔䟦࿰ဓ潳幏㥖瀻斛便ٟ粼洤જ搊ᰋྴဖ濁㿪㬃粻枯扏歟䣟㲜朖䘈⟠⠄篂㸭ᴂ碳猳竳䦏ݯㅜ⮘┙☚尕帅ᾡ杴籒磳爹潯住乿冽甝庐㐋姯㞾⿦㻓ᴖ筓羹撗烏⭟▽㖧ᚔ崛Ⱔ砙⾷⼻Ἔ㾉禣瀭柀㩰↜挜ᔃ琗叱䐉孱䀅ไ㢩淲፫縗炎㷽帺␙ᨘⱼ⿠Ἡ㾠維笣燣戯䋰渿歜㿜洜㨗៪尜強侰絼硃盃杏盯囟⭿ৠ⤗䐎倍⿆忎幨缋㵋糷縇可便ພΛ刜ฒ痲„徺ᆿ․㩡焕牳笿稱ᲟᲟฐ䘝砚㞹徢䀜㲩翭箫牯竿楞䓞㜟ᜟᐑ᏷厳徔廴绶禍緇緗筏毞冽፞猗清矩倞⿮罓Ḷ㳓盉檏秣䕱ೃ䍚䬖簦Ⰾ瀡ိ睗ΐۼ֠ᑟ氧⤟ᖠᵛ䀭ခ柭င珰ú㳾程㼪挿篗⢟竜战帅倚◦ᖿ䡟ᆍϺ̝畣渁熟匞沮⃚昔␒俪毑睤㽇当縇筝抯寏⩞䯾➙చ⬒ᯰ⑹䀅瀅缭罯燳炭喟策㼼俞㼗琊䝤習羠乱ᱢ䎠Ɯኧ搗㿮䰞Ͼ㻓М倃ῧ⽯ẻ縓缇竿揷箟㴿斟⟞刓瀓埰㟒堏慄⾒Կ簯炭䑇星Ⱎ∝怛琏Ὺ摷罻繂㤘祀М䖲Н睕瞛ㅹ ࡿ㔓眶>熺疣烇犇玱熾癙熏爡牠඙焏爇瑑瘷營男砙熡疉珟瀻甴甩ʔп璗玄㓊烉烀ीఌ獎焁z٭ӊ璪甁֌獎炉疴˄睟瓊玑獎疟璅瓊疟炠JҀഩΪִؔࠀര஠ܰਰઘᓊ猰පԗ炘瓊焔׺ӊ眀Ȱरଦ㓰ి珂㋰ೱְ࿰঄㇉Āల琻瘿焃喈⎴犑疁癴瓘䒻焛瑦3狭狷琩狥猳煻瑍珷犔烻獻犔盻灳狅獗灛瘼獩狗瞅睛燛焍燬猍痛牓睓琅犛瞗烓猽犻瘛焋矠࿲ͯ疓熆瞓瑃゠ਠஅ̓爲生皧甈略えઠ൚㜀ƻ㙢ݏ睿玎凈࿯㏈ဝ燿矕瞠࿿璏皕牟癃煟獠ࢾ烠ఈ૟琛瘙痟砏盖癀૞瓥瓊焖ۢ㓊烌̠ޱĒ瓊烆琿牰ྒ܀൸睐௖瓐ટ烵瞥㊈ಔ眓畈෯睈ࣛ摘॑՚㖟熸矈ହ狃囘ອÀ盿珏爈࢏畦眈඾琡焙畟癠సൠุࣨස琏煣㓾璥璟燨ખ珎琣゘࿔ʘै෠ଟ獘ਟ牿燘ࠢ瘁ԁטࣕ略㈁ʠäණ燲爣瞹産煫瑇獫璣烫瘁獇瞈௿瞣盇猱瑋畣琒煝珔ǰѸ猥ޢҁҌᏋ牶烟監瓋烙炄࿇珙炾猘ష爘འཟ甏灑琕盠സࡤ་皓眸৤п砄㐪п甄㊀ి犄୎痔睰ྉ͎熍獎焍珀๻̀ව໸௑焼ֈ≲ݿƌ爫㙴ব4㝳Ήф畱甛癯㜀މݎΫ̸垨4㕬矴लㇼÂ٨玠jĬ҇㆐㇔੮㒗㄃画癷瞥矐୷瓴皐஻疐౻燷畻煅犳癯㑗琐ன睅燻瑳瘨ළ牛璍焨൛灉璨෗狛疨ཀྨগ璛甍瘅猉Խ焵璐ී眛盌犉犓煑ݯ㎼灼炻燪ü瞇㏺׬బӉΌ㎌˻瞳甥䏸༠砂睤༉燯熿真狑Ǥࣤࢩ曝ԫ瓤ଠก䉬ګ盕犹玈໫疮玘࣋砈ࠡ炋玏瘘಴ೠ঴๯畑看瀧璷炸ྱ䍝牐୷㙡ɑ䍎癔WㆸॠŰ珳ㅰ౔θഩðࢯ煴ౝ玠Րฤ瓊牥п牻瘀೐ûb؀࿴砜ཥ獎猑玀ਗ瓊癔Ѓ瑢โಢཔഩŌࡔব牔ໂࣔତྫྷ৐๫煭炐ཷ玂ե玊޻盷焐ࡍ瞁ɍ炼஌ֳ疼ੌన௻痍烗癛瓌໗畝烛皨࿳炗琽矛灨඗牨ඌ౦ތ६஌Ϝ猥ά琯瘯睨ࡎ琄玜ও疚睵瑼ణㇼ๜๘ࡤୈࡓ㕥ヒྦྷ瓞瓱ߝ̎熣㍧煬㚒ဎ疶煬D෧牄ੴ特痸㍄็犣瓄ච෿烜ࡠ௫瑣珹睁㇋癋炇炪ഈ྘င྇牋獣灪ড়คಋ皏琘༘જໟ玴ഊ灴ဌీഎ㉔ུഌ㑢ࣔ珀ຩ珀ய琿燢೸ঢ܀࣢ೊ珢཰ෂ౨㔊੊㝂ଦ㘊ൽՔອ狴ஔೊ甁ʠƼԱ䃐ཀྵ拐࡭矧珐ौ烲ဃ烷熐ࣥ玐௭眂෷灌ฐ৬๗瘲ൗ燍睗睌ཱི璲ࢨඨ඲࿗瑬灲๨౨ঌ࢛睸౺ઘ㏓爛瘌ఄ瑴ਧ矸ஆ烄Ԇ煘୼੤૑Ē౏眰畱ɬӄǰׂӼޒԠૠ煹Ơئૄ̦ࣄ¦ຘૄཛྷఱ璪࡟焘๠ഴต熙瀸࢜ਸ༏焸ਤೖ珚瓀ి瑔ɲ͸໰ဨ࿢࣠ѝ獰ഩ8㉒୎狩۟ၺ՗Ā瀰ૢঊং甩Ȁೊ獇ずື擐ՄŤ燽燔ӈ焊઼瓀༊௸㠊ຌࡔৰ੔๶ூે㜤॒ஓ皖焧玦ദ༦࢘焟盒൘ි࿛㗶ࡦ໪矔㉏爙ƒ໚㎒எ噏瓧皤熘ண狪౟甘ො༴௦༕犴೟瑆తඡ痠༸ฆଦり੿炿㚶़疶শெ益癸痧ѥΚ㗘瓸ଂ΀疃㈻痸ࢤ௾犉ޥゖ૲矡瑤ॖॹ׮దྱ䊼؀߼຦૑͎൮ㆠࡶ焈ࢋ玖૦खໜକ熋砘ఖࡒৠฤ૖畀୎牍܆ഩǆഺຠȾ୨煡ɘఎੜೄˣዪٺŔ࠼玊ི฀൯熢ॐย瓊矵υʔüե͎痜¢ྱ䛴॰ຬӊ瑔瞲甯㎰ഩҠ٢àˣᜮ煞૞ොzѥǈ琿甤ྲྀࡼ໰瓯睎ྤഊ燒໫㕥㛎൚㓢ㄌǖ๎㏖ૃ儡ദ甒৕獜࿏睦ଈ୺猇瘈ྎ๡ங皎ࠤഎొॆཾ犊ి燓߸瓊瓂ࢮి癔৸຺ഞආ瑃㊡༚੖บ౎৺㓉ڡॎೱ՜؁՜ƍ̡໥ハ煬㎁ઠāਢ熡൜ຖ࿎ඖ೦඙盦ଏ獡෪଴࿪੆࠮༎െఆࡂ๱८࿀ຊࡸ獫㉁ಅȼ畞ಠсࣂਨ୎矄մൿ牁ॠࠆ೔੠öຆ璤࿾矨প〱ශఞ๖ࠡࣛ搁ઑဖ狞੿眀ةʦࢶ癤੬ִؑ๦ପໄ౪ࢎ༱ऴ࣡༄ഀ༖ಜೡມ癆ྡ瓻㘩6ೊ૞࠾ജ໊௡෢ࡾఆඊഩ߬਺઺ശᇑಖ狮௝熧斟焩พല砞િ㋑ǉໜ琺牿琼୦㍿珘ഩ斟瞉ड़ึᎡ඘ࡡ๪঎౪璱ິ෦ࣦ熱০ऎ੩ࡱല疜ซ犌畊ज࠿燴ࣩਊ༌疶೹੉఺ౢ࿴׵۱෱༰研狂ຮఊ୙ࡐ༢૴ะൾࣴޢ࢞ྱ䛞ພਓ゙ೱʙෞ௰඙ਆ₆੊㙔Ҫ㎀眀޵ɔఙଠ%ਥ୶࢟炂౭眃畷眗璐଑玂ර焂࣬๔烺໬୍爐ࡗ琲෺್爨࡚ೌ༲࣌ฬ犲ৌ௩珗矌૚൲ીේੲ୲஛玥୬䌌।矓矲ඹ੒൴ϔ஌炼獌焔ව౶ཱྀк෻瘲㕩瓳焼瓛猵়甁⑽瞺༌ॼ燎઻甼ૼ瘳琩灜畔矛摜獝爃瓝瞚Ü狸疬煝烚૵஠͜矵బ㓮ෝ焜玉ࡽ眾㋒঑࿁஑఩ୢฉ૘૕ૢノࠩઉඕਲ㔩௎ৄ଱੡ຏ猹ถັ࿦ྎྋ狡๩ྜฮ൹ೊ犇搿琢মുࡶ౔મಮ౑ਖ਼౞฻̀ਰଙ౐ୀయ睮ࣁཕ࣯皤କ૊㏉༆疑ಉಉȉ໠ܕਫ煾ഉ૤छ㒍ා煦ྡ੪૜ࢹ๮熩भྩࡆ༭ඹൾ痆燻㌍՞ఫ̂㞸ຜ͠٨痰૲෰ࡼˆɐ࠸㞲睆೑ജ༮㍎灰ূп盽྽૽ະษଠ˱ୂ໹ఊଢ଼ඁ૯攥ଜྭ໌㎆๔څɐུ矝ಝ๢඼۟ᚨ犝ྜྷຓ現৙୎砄㍾୐཭࡞ೱĵुূེࣙ෰්૊୩ಢ๝ి熪غढ़ಙਣ๡畉ຨ㝉෾烕ध甝෕࿉્೯㑮㏣ྜྷ猁೓㈁ဓ璖ஶ瞍హ഍൶瀭ਈॠ௪།གྷ甭຃হ་瘽૖燘୎灭ྱ䙥ԁєִԂ㉐ྙి琸㌝࣠ƒؔ㍎獞ਯ〳೽෩ଆࡩ玊ຠѰ࿩ਊಣୁ๙ໃ㇞獠̠Ш煰૩炀ཆ঒϶ø୨猺ூ㈙ྶࣝ౶ࢥ࣮೶෨໶ృ㝼ڑࡃ࿕ໍౠΓ଑ྱ䐴甖Р៙ྕ൲砓඾૆ȫඈऱకਖఄह࿋狪௜ࢴဍଭচ଎ৡຂ狣ሠ畈䀶඾஢੭牀䞸໠ʷ早ҽഩέ୹ื㑢࡯矊৴෫ঞࡓ疭ྈ㌃㕙୭ཙඋ਩v଩玝ࣱಙ૩௸っொ๔ݳ෰࡯瑰৩ಢࡍ੶ຢฝೞལཁ୉ು௨ඤ唫ࢨ爳ࢢ矮ࢉ੃ಉŻఫ๕焄㎒Ȫŧ眫炦狃傦౛ఉખৃখফই熃ྫ৛౫ଖஎྃఽഃఙ眸৘爋࿻㛀瓊甠ႊഫ獠ذد㏍ॣೱאóභせ੐಺ࢮ੐࿩牐แ๱ෞ୛ຣࡿㅧෆஆ෰ఔӧ৊ࡿㆧ੧วઝ౉ซॳࡇඦஔ疣ໟោÇ༰盞ેে೭ଛ㓊猬೫ೈ㊰睱ວ෶੭௓ཾࠤ㋏㚭ةஞࢥ焞ํି疤卛ཻࡐ灁爜熝燫せ௻ஙຢ瘫຃嘶犷㌒ྞ猩൦ྡྷ爹଍ඩઃන௛૮玃ࡗः౎熜౎畷๹ອਪ඀ปเ2ɐ૪5ֽ஀ূΜƔ矧ఓ౔ֻ㎀煔ؔ煸ೌǬܻ౞గോமଛ௅೓珀ฯ઒ੑ࢓຺થ஺ຂ࢚ࡥ৴煺৭獺੻矅甐ข༐࿓珔牗砐ॗ爵ൌॳ灉炲ๅ൚೵॓珌໏ந൉炛盅ন൲࿚ࢅ༶ǝॅ盋ాɯ灊ࢌ牷൵犓௑໮຤੷࣍຿熷඿眉੷ऻ㔜ᐈ畧眝玎兊Ⴎ睷ࠣ炁犁琒౹畫獝煇瓫狛റਖ௄෇獪઄ิ୦௃ණࢪ瀴ཊٟෙ珷ਭ໱燪๗ູඛୗྛऽভఆઁ¬ѱ矡ఙТҗൗࠂȟඳ௣৴ຝߔЪӴܺ獸ࢹ煤牐ಢᄋϾऺୋࢧઐ୔૳ஶॏૂ௓໅ॉྻೣ౻ও஧㖿࿣್ഓૻౝㅀ䰤瑹న砑മ燀乿৕盧獿౫焣砒૿ཫ爁痕珿ຫ৹皪௟ญಟ๫ছ൫໡࿃烗ࢀ䫗਷ஃ瘻瑯౬ྺ஑玏ົ瑥೷畺೬୥ଐૺ૥౏ౌ෥ലౚཏ੅ຍ狏লཅ௏ࢌ࢏ළએ਽病ඏ୭燓猛皅ບပ炭਋琋痫؉౼犐䬛獼焼౦Ӽ瑧ほ睵୵བ䑀䪤ট環䬿ື༲疷༤環䢩戝ீ亃初ு燧睿੫癄ࠪပԀ䵇瓷ऍහက䭡࿟໪ಃહଏ熟ฏ瞹ఌ໲ʰ䯠䫑થ现䷐๯ੰ䩺॰佯๵཰乻爂ଋ৺೥௬໥੏௺ॏ࿥ୌ౐乚೏୛獚୐䣛烐䵝璏൓盚஌࿅࿐䨅బֵ৯㔰䲃煊྽爰ȼࡥ琐䶭̼ࣥ࿓矅疼ӿ㎳瘲ྼഷຟ疤全䪝炿ོಉړ炩术猫眎灿൛਀Ûఔ㈒ཨ䮀䳿ൄ໿पༀ䯨䷃ࡈ䴖೪࢛ࢤ䶎࠷皟೸䮹༰佑猘䷈侯໾焻璂ไຈ䥸䶈䭯ཬ୰䵥ଈ䳺จ俯঳燰䧆ุ俻甸䬨ज़煅સ䷏স䳅ྸ䮗熏ིঈ䧼˝爌矵௺޽ॅ疅疅་疘䷫ԅকތ瓲࡬盨ి೉ྥ㐴䪨䡎࢕৓㙤䱿爩ঔ琾սઍ࡜্੿煴仝ޟ瞻㘘䶀䮺૨䴁瘪ࣄत丕ࢩࣟ痹瀰䡫຤䶃ะ䥗ࣈ䭫३૖炌ূ௓੢௾ࢺ畤䡀付䤚ট狴䮢ʹ䱖௕࢘䰚೴乴䰬䧌ュグ䓘ུ䳎࣊㖭֬䵨䦀䯧瞰䩔䩇狜ؤ䠹໛ఀ䷔俛ࡩ௷ୈ伹ൗೈ䱤䳚瑴ॣ㖉Ίి畇ࡢ㜳࡯玝ಞп牐ᗻ㜔䫔ಈ䪂ࢻ煯୬๥࿤䨩烰䷯૰倈䭄乏ौस䭏ໄ䥚ಸ䯏ཚࣅગ狅ࡸ䦄乸䰃璚ླྀ䨏ྱ࣌䮈⚵ຂࡘ䠨䦼࿷煼犼མ䨲༽ֽ̨俑ඤ冬䦈ฬ䤓ബ䢁࡬䩘࿫ㆴ䩨䮘㛇๤俤ྫ琘䱔䤀佄଀们俿෬䮫๟畡ਰ些࢔侤佗੤亢༸঴䵞ਜ̯ൽ֬䦸ซÓ౞෭เдࠛ࣢乢็ೱݽඁࣼڰ䱍୉ऌ䳤䬌䮄䵯ྂ༠Ԃ೯૬೰乄仺๘佄䬼䳄䢼䢍眸乐亼䵐俄䧛疸䱲ઌ໐些焗疄令䨔٤丄䧛燬ޢٻ皲倄䱎琴䤅༰䖌畇㞜䡢暲䠿ෑ઴䮆熴䧜䭀䯜侴䲉Μ亢ࡨ䬏୫㆜䥬㖯眏ज䭨䡔䭬䨜䥔䰜䪫ࣔ䡟ై䰭ర䵈䪟཈䢢䮟ঔ䵁ऻ౯砝੥ੳഩߚຯணജণ೩෌䳙੦ぢ䭱䗩Ի痢যୠ䷢ਹ瑥Ҫ䵎୪䬋൪伀М䂯ࡓ฻஀෢传͢ॢ࠰ୢ้཰ఴ٨猙ดۊ专㝰පԫଔ䱨㊊䬒֠Ǔࡣ瓢䧴ଘ䶴Ծ࿻ࢯ珪佴ช䵜٪ّஒы㇫ढ㔮ࡢಆ࿢伳˾ུࣳ瓊牔հ睰࠻࠶ઍ爺䧴ૺ亜܊䳺乳睢໗๩狣ᑂ䶳഻࠭ق䳣ऌ䯔֨ؐĉڈ㓒䵀ąথഠ۽犚䨋爯ऀ甞㖕گ甚䶻㜚䪚䳔畒䯡Ž甏చ䷍略玈䭼炚ཥ烯௬ం࡜䧯㞚୒ృ㈦䶴䳻๨䤦䦘䣳睒䮎嗍珴䴜䷒䷐ཬ䧗৿പཔ䭟༤䨢䥡ྃ఍ଢ䮤䦐䨽਒亄㑧૞煙༣൭෰੢䬾੦ை係౷灬ઈ佂䴲䳂䩥ໂ䥥ဌ䱄佥ํ盰䡌ຂ䯥ං䱛猸伨ଂ䪨ຸ丂䲄䫐䱼䯚ल伽煦䬞ཫㅛ矘䦨䲿൥ラ炩戰ਥ௦䲡థಀ䪹皀䱄ࣨ侀䰤䧨䷿ത䧬丱疒䲃่䲛ಹഒ乌䲔䬰侜લ䮪䣄ν༴䩺䫼珹ঈ࠰ື搿癡І䶭୚䶣൧൧ࢰລʊ׆་࣮些㉐ྴ㛢乾౎䱂မ૖䩐ྞಥశ䣤䶚䡺ࣂ䨌䢶䰌侐ຶ係乘䲂䣘䯰䩳狄侂䵶仌௄䡉瑕౓瓐䠲䧶䷐䯶䨗獲䲼ྡྷ䱄盼Я癇ď໗㚵燝জ璈猷इ⍎䵀伿ൖ䲘䱠ݾ什䡷惸盢㇖伉඼ؔ^住㟴䵬䥆俒䳬䵔倜一䬖䯬丢䯆䴢䶤䬒䪆䮛ട看琢ĔŤ䲸࿻㐯౪䬢ඪ䦠䮛目䬪䩂䰪䫜Őޒ疨г૚侌䫎亥ॷ癬௎乺௤侦䡄仯༈䱦䰈䪩焼䨸䦂䬲ਗ਼਎䶍眂倎䮼䯛瑸二ຏ෶乼䭨ྤ伞䢴䳲䧣ࢨ俾䲨痲䳾䩁爟煞䭞䯾倔Äi牞䮨䡷戵ǻ瑆䧒䳞乫畆䨤䷞䪒䫆䳔伖侖৔䧆佡๱䱩ञ䰮ྟࡘ㕪䴡个仩༪䬧೜Ϊ䣎䲓ກ䥍ඁ倁䣅煖䬁䪉फ़䴱䵚㐗㎘䶒घ伷ス䜱䥬䣿ࡇ癹獆䫬䮱价௃૔䩈侒䭟矔䲆䶴ಭ௠੮㒁䫗ૠŠ׊䦼Ǆ獴ࡔ௅՘痊䮅Ԋ侢j乪䨠䮪侺䴪䵮䷧ࢡ俠䡡仐੡䩬෎䴶俎䮦䤈䳡䤨䦎䶶丼侶䴼䱶䩁䥶䧄䥐佶䨂侲ྼ䪄䥲ශ䬗煸䮲䰄皩䣲䣉ঁ䶤咑䣾亨䧑䲉ҹ䤻は疝஬䤕ກべ䫼ߖ䫧烞䴑䥄༑䦱䲒䨀互䰢䱗ෆ䥗࿆䶞䰮伒䴞仈䳑瓻ㄮ㓀ෙ䲢ख़Ӏಙ䩧૧ࡑ䵄䩉俈䦺੷瘶䶥೉䭡丌䣡䪶䫡䩄䶎䮶乄䡶俰䡅แ侉䭶䷌ཁ佐䫶举亄倉䵨ഌಐ䳌皐伩佬燈䧸仼丼༖ј䩵ࢉ䲼୘䦯煜伜⍜且䵦䮧㕹䩹ࣦ䱃ࢃ㗅䭺皬䰁޲玿๛ࢡഩ惓΅佞䩆䲱䳨仞但䭔䨾瀢䢞䥱世䲞䮩ࢆ䮞䫥䲢佌仸䧙䵁࿙䩊㚙䬦㕵䣯䏾യ஝າ䬡䡉䱢࣪䮷癉仑ൂ䧎䱰䰙亦䠥䧉䨥䯉䰼䢂䬥䪂争䲥䬎䳗熥与䦼䣶伉䳁䡼乥䴾䯁䭥䮵༐䭬ȹ侵䧥䪵௸俐෼䩘久䡔畅俼䰸䵜乾䢊琔䳜䶅䳆犹䮴䬓༅䭭䢩晏炾਱䣛旭䩬侑䪖倘䬑䰪෹䷨䳆們仆䩙俷ູ൙䦩ਮ䢩伸ங䦫㛗ຽ癵璨瀰ബۃ㐿爙״౭ࣣ૔ཛྷ丿༿爙¾९㞈皹䶨䡍伽䳘࠷㇈玒Өы㟭䫯㑽䪠ٽ䣁癬䥍伜䶖东䳍䤵俞䩢琩䮒䭱䱌䠮世ઍ䡤侜࠹狂ಞީ䩬ŷ捀३䪀畁ཀྵ䫴૵䭎甫ષ揂㍂玌仑ऽ䫉उ˪Ԕɽ䥽䥼ਚ࿲䬓ണ䢦૽䰦7㇐<獽䫑ܧฅ䢱䫹亱䮖䣆䩝䡙䬵䷍䢵䥱䩌䫝䣙䳱丒䧺䯮䴐஢䧵俵䴧ࡺ୎璵Ԣఽ䩕䱠ˣॾ䧘䤇⍣俅佀亃卣䵐犏㉹䵲煠盒䤑亖䠤䧹代丵䮠๝䪪ವ䯍䪱ঞ䲍䵃䱱ା呔ۗຣ׵䩉๪䳊䳙ҵɥٽఴ獐׹ങ䨣侥㘳䤁亽䭖䣛慠瑧爹癷ཧ珓䤳䷽䯒俽䢒䱝亳䯣䥝䱱䪎ཝ䢍佝仝䬃ຄ㕖㚥ڪ䰼倆䤷಴伹䫵璓䣓䣭䣀仵畚㜟࿳࿓䨝狝ལ䴳䵍仹位䲳䯞䴓䶳伵丩俜ഩ䦵亜আ䨦㝵估Y౨ニ且ˋ䬤൓䤓獫伃亣䣀䩫䰦烥㚒ನ䥣䱒䬚ನ䧽丒ଳ䭍仨䡝侖䫍䭋熒䮳䱃䷍乃䮋癳䫈䱒ರ䨮ఒ䣋ப仪䷃䢊ఋ࿃䠣䶃䥕乡䣉䥼䬶䵰䰥䪎严䦶倂ࡏઉ䡁䦉䡐䲼䢸䮕䭁䦌ࢄ䨉件䨕䪌ௐ䥼䪅ࣥ䨌ྞ䢰侐䴹代ད䰋㘋侐事䫾䬬䱠ԋ侐俫ツѨ便ࣃോㆧ䥊ઓ䠻䳫䫣䤻䧣䤓侱䢻䡋专䱳倓䮻䭌䦡瓼䩱मॻ䶙䭮䳢ഫ侺䥑䡯ౡ䩯श䡛䫉䧂䴈䵛俉佛侙伥䲕䴎䮂䦕䪼俛䴉侥䪛䬕三䧅஛䬾倕䭸䰭䣸䨛䶚໸䡖䫁ਧ䨔牧䶫䳦䶜䱧䧈䢩搷慫䮎勷倝玪R㚓㟨䅐šŪㅅ㞎㝃䡉怾㎔˷乌㚊۠昌㝟㞔ȷ䟖㋅䱖丬෷䫓䥹˷䠷㆏㑞䮧䢈ૃ劾㘲㉣ガŠ߾ʲ߷䬠ї亅ٗ䢾㊪̬ࢬࣳ㆐㈯䭥炋㝗䬏㊳ଂ㟙丬९䦽䫯㘗䤎犄猛㜋䱠ʼُ亝は䦠Ҭ໎嚬࣏䤒̯䶊Ɲ㏀i͡璫䰧䴑柏䴗䫎࣏䨈瞜䵏乢ڻನ㔯俾ڦ͗䱩ǯ侒㐿倎۾亿䵚㔠г亃偿䯄㍯䲄ㄤऋ〼Θ狮બ瞒㙿仾䴠©擱ѿ䮘㉟乬䩪5݉jք௅ŔɅ㔰ڏ䴾呡監㝣દ㗏㝀ݨ㐰㖑嘰㎫凉嗬ᇀ圉㕜䊋̡にㄨᗝɓ㐤㘬瞹剘ㄽ䭤益㕟仾䳱џ䩟䵏䥷ℳ佟亥۠˟䰟㗟于㟟䠥ּԁިڢ熍՗䢋㒟䵎烣㈿疟䱟㎔ŷ◗䢧匟䶷吟䱪倠⦋Ƞⷌ°Ġ⢷挠⸨燃゠⽋㊠⬭㞷䷻斠⧢㝀ޠ⼧䥷₩怠ņ毪凵䡋⁌༠恋㇖忩ᯔㅖ←။䀢၈ⴥ縣絔䅗ଷ⾔偏樭ṑ動䍑%䡏偌摗㔵䊤執ⶣ篕炡昢測㮱稵傣ღ䡏汁вÖ歖檰呖ຶ癐渁䁏劖啐⡎矬㒥䡈䔀 ২ᚤ獤ᙈᑿ暀ᓠˈᔀᔉᰀᒀȰᜰᜈᒹᮯ昣ᥟ攸ᜄቤľ᪸៏䍤ᓊ㠤អ⤤ᗯܦפᖤᙀͤᖲ᮲᪷晀˲᥁媥䠟̨੥Á妠Ǟ.㥹ᣮᩤϴ⑒᧗斸擘ᬄ䃨Ã㦨᝔ᖩ᯾❔ᛦᢂ嫬ᓤᛂ塌᠞秔ᛂ䏈ᝒᮔ᜔ᙓдᙤ䉢礬ᒮ斬ᑬᜦ݌ᛴᑌᑤ燀̍媷摼᝞孒᪙ǅ塣ᩰᚙ˝䬚Ьᘿߴ䊍ࣜᚽ女夬ᓰᘨ䍚䄑燼ᘪ᤺〉ᩎ∺ᡧ恫猺ᮜ⃚ʦᮿᬟ抜⇼ᐣ␫珪᩾䉕䈐௨̰孼⡤ᮚƷ厊¯်̕ë為hʑᡨƧᯤ孧᫤òͰ孀孵䄀篡ˠ㢍⮂ᚺᯤ搊ᢢ抠䉛䰟ȏ榰Ĳᙃ᪲ភ宲ហⓞ䅲ᓲᙀ姲ᝁ°͕䜖榸࣒ᑼ㉆撀筓嫭宵寙᭼᠇數䍼᠇᭕ᢒ擘曂娇ᠹ䥁嬫㠦ƫҡᬮ䇙¼᭄Ȳ㬍ᦸνʔᖿ多᣺ᒮǺᝒ᤮͆䇥妳ü䌴ោ䐊ᔑ箴ᑊᚹӣ夺ᓊᜰ儚៊ᙔ䄚᠟秋ି朐䕦ᙤ᭒ᩒ䁜ৡᤴ់僜ᘾ᭰᝗曗撮擀ˍ奖▨ᘂদᑥƧࢂ寐(ʷ撶ᓼᖯ⡆ᚋ煆᜾ᣆᘐņᛟ斆ᔆᜍ嬦޶ᐶា᠟窴⊷昃䌬㦆᪈ϒȅ᦯⧦׆ឨ㬜䁬ʽǶ៙̌᜜ᜲ®ԑ牛寿篠Ĝ䊟曌歷樑䄂楈ᠱ⣈᪄↘ᒀਃ䈫熫珖hŎᗸ˜਱䐚ᖋո䊿͵ᤖᐶᔖᔛ搦Χ❦ᗗ⡌߰笖ᜌ䐖ᘮᚲ⣜ᚽƏ栞奠̘䏙᧞᝞ᛴᒡᙙӳ禃Þᕱ欥朦㨺ᗇ搮ᓁ娢ᙴΗᩮ៍ᣮᛡᛚ\"ᘆ̌ᧀ嬢ᐺᬟ憚恢᚞䉕䍢ᖾƿᨎ爺恂ᔁᕂᕧ烂ᓨᏂᖩ䍒ᔂᔙɸ㐂ᐬ戒ᘏ*ᚇ攪᝟hʪᛲᛤϲᕪᕒᓧ⧪ᓟ槀䏒᝷䊒ᒍஒ៲ኑᒲᖲᑲᒪᓻ᭲ᘩᜩᙒᑥ㨎⮩ᗧ᢮斿ġᜰ劁ᝬᐹ♀Ĺᓨᛩᰛ斔䛂孨ᔞᣏ䙱㯀឴䇿敥ɸࠞŻ暠ùៜ狭㈳ᣌ梼楣楢䭓䫐ᚻ䏐ᐦʐᓉ媠ᔋ䎠ᖪ⊗剷⯙᪤ត⒙ᚽᩤᑹᔊ៣曤᛹ᓺ篹ᕈᙙᜀ᝙᝭ۙᕈ姚Eᙸᓍ毠ᬧ⯲ህ挥ᓞ䆐ᙾ䄐ᘼ㰐ᝥᒯϙᣴត╅ᘱᢂ堠9ۂ∵ۃ媶ᘴ⼒㪷㪶窶挚歘ಹ緸⤡㣻缵ᩘ態ࡰڴ窷ವ㳦暶窴⊓模䰡䰠⳹㤠仦䊐嚵嚴⡣㯹ဢ䵢û㚴۸ଵືᚴ儸⤸㚶㦆养ᄹठ治ဠ⢢慈溶⟸⡄溵亷ሣ糤ҡ•ⴴ⺶ࡢ劷⺶刣庵㲢㺷㺴䀡溷 Ẵ㧳ᄺƶ㜣Ʒຶ樵↴㺵岢ⴵ庵ᥘ〣㺴ㅊ⺶甴⼑↶冴䆵䆴↶༐熵烙况憷㟅ষУᆴㅹ↷䍃况Ⱥㆵ纷ㆴƴ榶溵皷溶ີᦷ罀䆶滸庴㦶၂⦶䉣⦷戙Yᆷ嚶纴Ѕ㚵ᦵֵ洹熶妷䆷妷ሣ⌛ֵ㺶䦷䈆ֶ洸↧禷撂㔺䖶㚷⺶崸妶㐇皶碢ື疷ặᤋ㖴⊒攣㈣嬣㩠〣摣䡠疵⺴⼑ⶴ涷У涴භ⡡妶ࣸ嶷෡嶴ᑡ䶵常綶涷嶶ⶵఠ穡᧰ࡥ怣嶴纶疷ᶵ䎷怠⎷瑥⎷綶䆶斴঴戒攣掵怢Ꮄ䂻⎵恛佻䈆㎷䎴ⷹᎴ䎴ㅹஷ怣⎴ㆵ䖵ⲵ掴穡玷熶ø⮷Ꮄᶴδ医᮵䮶䉡⤶ᶵㆴ噣㮶皶භ吶態箷玷㧻ᤋ㮴⊒ሠ箴ᦵ箴㶶崠璻޴喴昵➴⊒ҷ➷䖶兹垴޶㶵洶慉㞶䞴暆အ垶垷垶殴噣戡枵Ჶø⾵宵寈⾴⊑ኢ⸵榴殷᭤噢ᾶ⾶ဠຶࣻ徶澵⤋徶粸羷⮶掴噠搠羶厶޵㾶慊䁵㢡឴䲷⁵啢ř倢侶徵ᩥၷ㞶崣斸⠢湡⨠ܵ校⨢㐡⨣㤣夢ᠣ夣↢態ך恵㳤⡴⊑戡㿺戣攠翸掵ᶴ噢桶ሣ桶ᡷ䁶㶶㑣亴䀡డडᨡठ 䒩č䳍䩠ǒ©㲩Œ©Ņ©ď沩䩠,©ƒ©l©ũ© Ĵ䒠巠†᱊只嚠甠䒠 橤䂿♤䂈㙀x㙀Ĝ䂂ᠼ瓌ᘌᖴᔴ৮ᔬᗈ຤湡湬ᗝ敶ဦ滾ᖼᕐ簴ᒂ兵א༅㙍䔣乭僧䁤䃽⥀¨盞ၕ绢⚇䂍⁤䃫䖥悡暘ြ盗╆暹Ỽ其䃄Ɲြ甞ᔥ亪㋕ץᗇ⛊გ⃳懆ぃ习ᗬᘟ℻䃵ᕳ䂂冗►Ⴒ䃗䁤䄑儾ᄂ惉ĕ䕶䀾ჭ۲䃢⛲䃞჉h㥤䁚±癶䁆ý⣙V䃍敀¢ᖱ䂮ᖧ㲵ᕴ䂌໭ᗎᕣ㚭ᕻᖁ习湵ᔷ懨ᔺ䤰禛ᕡ䇍ᕀčᗞ⁭䂽ᗽᗖ×ᖣᗰx⅀ĝᖔ僞ၣᖒᕷ愅㚃ᗭسᗩპ㚦ᔦ⚻䂁›ᖵ܆ㆊᖫᘛ䀰啶䁋ᕦ☰喥ᘋᘇᔥԧ攥䔻ᗳ戍၏ঝ╋ჿ०㉟ء㛿Ẓ眛盕৩٠㦿ໄ癛ᖏذ╋凋縣禣ؿ䖆恔⻱瀲㈃։慫㥔⛓亀㤛㛽乛碎◶䄔喎䀺䀾䃜ႏ惶䃜ⁱ┯▪ম႘⺊⚏㄂啷䂲啶䃙Ē䁆vᕢ嗒嗂喀储最‴⃙M┺啂嘒啚嗨榄嗳▧㱔喴啉䙶啝๜ģ祜ŋ祃༏槬喌姌喂㜌啿㳰會㡜啕绳検啶啦喒喂嗆偪嗶䃲嗁僦啁唲啠䚚嗊嘊啒啱嗺啃曲稚嘆þ䃢嗡嗩啺妷䗮ㆇڤ㛽۞ჼ斣ຎừ☑嗸啶၊喊唬嗊公啹奱ᦌ嗢亼喞壞嗛䂛吡喢喩啹啧け嗚喍ေ喹啺啝喪嗑嗪嘅啡啣嗹煙嗪唦唹喺商啉啎稍礷㘶啐籵啶ᗟ敻★嗫◓嗰╻◛啮啟٭Ỏ啐Ậ偱儵⻭嗇壍
... [46071 more characters cut, run the example to see the whole response]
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
{"type":"response-file-analysis","format":"json","id":"1","results":{"parse":{"files":[{"parsed":"[1,1,1,6,7,0,\"expr\",false,\"x <- 1\"],[1,1,1,1,1,3,\"SYMBOL\",true,\"x\"],[1,1,1,1,3,7,\"expr\",false,\"x\"],[1,3,1,4,2,7,\"LEFT_ASSIGN\",true,\"<-\"],[1,6,1,6,4,5,\"NUM_CONST\",true,\"1\"],[1,6,1,6,5,7,\"expr\",false,\"1\"],[2,1,2,5,16,0,\"expr\",false,\"x + 1\"],[2,1,2,1,10,12,\"SYMBOL\",true,\"x\"],[2,1,2,1,12,16,\"expr\",false,\"x\"],[2,3,2,3,11,16,\"'+'\",true,\"+\"],[2,5,2,5,13,14,\"NUM_CONST\",true,\"1\"],[2,5,2,5,14,16,\"expr\",false,\"1\"]","filePath":"/tmp/tmp-629648-htB7326LXZ8v-.R"}],".meta":{}},"normalize":{"ast":{"type":"RProject","files":[{"root":{"type":"RExpressionList","children":[{"type":"RBinaryOp","location":[1,3,1,4],"lhs":{"type":"RSymbol","location":[1,1,1,1],"content":"x","lexeme":"x","info":{"fullRange":[1,1,1,1],"adToks":[],"id":0,"parent":2,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-629648-htB7326LXZ8v-.R"}},"rhs":{"location":[1,6,1,6],"lexeme":"1","info":{"fullRange":[1,6,1,6],"adToks":[],"id":1,"parent":2,"role":"bin-r","index":1,"nest":0,"file":"/tmp/tmp-629648-htB7326LXZ8v-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,1,1,6],"adToks":[],"id":2,"parent":6,"nest":0,"file":"/tmp/tmp-629648-htB7326LXZ8v-.R","index":0,"role":"el-c"}},{"type":"RBinaryOp","location":[2,3,2,3],"lhs":{"type":"RSymbol","location":[2,1,2,1],"content":"x","lexeme":"x","info":{"fullRange":[2,1,2,1],"adToks":[],"id":3,"parent":5,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-629648-htB7326LXZ8v-.R"}},"rhs":{"location":[2,5,2,5],"lexeme":"1","info":{"fullRange":[2,5,2,5],"adToks":[],"id":4,"parent":5,"role":"bin-r","index":1,"nest":0,"file":"/tmp/tmp-629648-htB7326LXZ8v-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"operator":"+","lexeme":"+","info":{"fullRange":[2,1,2,5],"adToks":[],"id":5,"parent":6,"nest":0,"file":"/tmp/tmp-629648-htB7326LXZ8v-.R","index":1,"role":"el-c"}}],"info":{"adToks":[],"id":6,"nest":0,"file":"/tmp/tmp-629648-htB7326LXZ8v-.R","role":"root","index":0}},"filePath":"/tmp/tmp-629648-htB7326LXZ8v-.R"}],"info":{"id":7}},".meta":{}},"dataflow":{"unknownReferences":[],"in":[{"nodeId":2,"name":"<-","type":2},{"nodeId":5,"name":"+","type":2}],"out":[{"nodeId":0,"name":"x","type":4,"definedAt":2,"value":[1]}],"environment":{"level":0,"current":{"id":168,"parent":"<BuiltInEnvironment>","memory":[["x",[{"nodeId":0,"name":"x","type":4,"definedAt":2,"value":[1]}]],["#sink:output",[{"nodeId":5,"name":"#sink:output","type":4,"definedAt":5,"cds":[]}]]],"globalEnv":true}},"graph":{"rootVertices":[1,0,2,3,4,5],"vertexInformation":[[1,{"tag":"value","id":1}],[0,{"tag":"vdef","id":0,"source":[1]}],[2,{"tag":"fcall","id":2,"name":"<-","onlyBuiltin":true,"args":[{"nodeId":0,"type":32},{"nodeId":1,"type":32}],"origin":["builtin:assign"]}],[3,{"tag":"use","id":3}],[4,{"tag":"value","id":4}],[5,{"tag":"fcall","id":5,"name":"+","onlyBuiltin":true,"args":[{"nodeId":3,"type":32},{"nodeId":4,"type":32}],"origin":["builtin:d"]}]],"edgeInformation":[[2,[[1,{"types":65}],[0,{"types":72}],["built-in:<-",{"types":5}],[3,{"types":4096}]]],[1,[[0,{"types":4096}]]],[0,[[2,{"types":4098}],[1,{"types":2}]]],[5,[[3,{"types":65}],[4,{"types":65}],["built-in:+",{"types":5}]]],[3,[[0,{"types":1}],[4,{"types":4096}]]],[4,[[5,{"types":4096}]]]],"_unknownSideEffects":[],"_ambientAccess":[[5,{"reads":["#options","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}]]},"entryPoint":2,"cfgEntry":1,"exitPoints":[{"type":0,"nodeId":5}],"hooks":[],".meta":{}}}}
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
{"type":"response-slice","id":"2","results":{"slice":{"timesHitThreshold":0,"result":[3,0,2,1],"slicedFor":[3,3],"freeNames":[],".meta":{}},"reconstruct":{"code":"x <- 1\nx","files":[{"path":"/tmp/tmp-629648-htB7326LXZ8v-.R","code":"x <- 1\nx"}],"linesWithAutoSelected":0,".meta":{}}}}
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
{"type":"response-file-analysis","format":"json","id":"1","results":{"parse":{"files":[{"parsed":"[1,1,1,15,10,0,\"expr\",false,\"library(ggplot)\"],[1,1,1,7,1,3,\"SYMBOL_FUNCTION_CALL\",true,\"library\"],[1,1,1,7,3,10,\"expr\",false,\"library\"],[1,8,1,8,2,10,\"'('\",true,\"(\"],[1,9,1,14,4,6,\"SYMBOL\",true,\"ggplot\"],[1,9,1,14,6,10,\"expr\",false,\"ggplot\"],[1,15,1,15,5,10,\"')'\",true,\")\"],[2,1,2,14,23,0,\"expr\",false,\"library(dplyr)\"],[2,1,2,7,14,16,\"SYMBOL_FUNCTION_CALL\",true,\"library\"],[2,1,2,7,16,23,\"expr\",false,\"library\"],[2,8,2,8,15,23,\"'('\",true,\"(\"],[2,9,2,13,17,19,\"SYMBOL\",true,\"dplyr\"],[2,9,2,13,19,23,\"expr\",false,\"dplyr\"],[2,14,2,14,18,23,\"')'\",true,\")\"],[3,1,3,14,36,0,\"expr\",false,\"library(readr)\"],[3,1,3,7,27,29,\"SYMBOL_FUNCTION_CALL\",true,\"library\"],[3,1,3,7,29,36,\"expr\",false,\"library\"],[3,8,3,8,28,36,\"'('\",true,\"(\"],[3,9,3,13,30,32,\"SYMBOL\",true,\"readr\"],[3,9,3,13,32,36,\"expr\",false,\"readr\"],[3,14,3,14,31,36,\"')'\",true,\")\"],[5,1,5,25,42,-59,\"COMMENT\",true,\"# read data with read_csv\"],[6,1,6,28,59,0,\"expr\",false,\"data <- read_csv('data.csv')\"],[6,1,6,4,45,47,\"SYMBOL\",true,\"data\"],[6,1,6,4,47,59,\"expr\",false,\"data\"],[6,6,6,7,46,59,\"LEFT_ASSIGN\",true,\"<-\"],[6,9,6,28,57,59,\"expr\",false,\"read_csv('data.csv')\"],[6,9,6,16,48,50,\"SYMBOL_FUNCTION_CALL\",true,\"read_csv\"],[6,9,6,16,50,57,\"expr\",false,\"read_csv\"],[6,17,6,17,49,57,\"'('\",true,\"(\"],[6,18,6,27,51,53,\"STR_CONST\",true,\"'data.csv'\"],[6,18,6,27,53,57,\"expr\",false,\"'data.csv'\"],[6,28,6,28,52,57,\"')'\",true,\")\"],[7,1,7,30,76,0,\"expr\",false,\"data2 <- read_csv('data2.csv')\"],[7,1,7,5,62,64,\"SYMBOL\",true,\"data2\"],[7,1,7,5,64,76,\"expr\",false,\"data2\"],[7,7,7,8,63,76,\"LEFT_ASSIGN\",true,\"<-\"],[7,10,7,30,74,76,\"expr\",false,\"read_csv('data2.csv')\"],[7,10,7,17,65,67,\"SYMBOL_FUNCTION_CALL\",true,\"read_csv\"],[7,10,7,17,67,74,\"expr\",false,\"read_csv\"],[7,18,7,18,66,74,\"'('\",true,\"(\"],[7,19,7,29,68,70,\"STR_CONST\",true,\"'data2.csv'\"],[7,19,7,29,70,74,\"expr\",false,\"'data2.csv'\"],[7,30,7,30,69,74,\"')'\",true,\")\"],[9,1,9,17,98,0,\"expr\",false,\"m <- mean(data$x)\"],[9,1,9,1,81,83,\"SYMBOL\",true,\"m\"],[9,1,9,1,83,98,\"expr\",false,\"m\"],[9,3,9,4,82,98,\"LEFT_ASSIGN\",true,\"<-\"],[9,6,9,17,96,98,\"expr\",false,\"mean(data$x)\"],[9,6,9,9,84,86,\"SYMBOL_FUNCTION_CALL\",true,\"mean\"],[9,6,9,9,86,96,\"expr\",false,\"mean\"],[9,10,9,10,85,96,\"'('\",true,\"(\"],[9,11,9,16,91,96,\"expr\",false,\"data$x\"],[9,11,9,14,87,89,\"SYMBOL\",true,\"data\"],[9,11,9,14,89,91,\"expr\",false,\"data\"],[9,15,9,15,88,91,\"'$'\",true,\"$\"],[9,16,9,16,90,91,\"SYMBOL\",true,\"x\"],[9,17,9,17,92,96,\"')'\",true,\")\"],[10,1,10,8,110,0,\"expr\",false,\"print(m)\"],[10,1,10,5,101,103,\"SYMBOL_FUNCTION_CALL\",true,\"print\"],[10,1,10,5,103,110,\"expr\",false,\"print\"],[10,6,10,6,102,110,\"'('\",true,\"(\"],[10,7,10,7,104,106,\"SYMBOL\",true,\"m\"],[10,7,10,7,106,110,\"expr\",false,\"m\"],[10,8,10,8,105,110,\"')'\",true,\")\"],[12,1,14,20,158,0,\"expr\",false,\"data %>%\\n\\tggplot(aes(x = x, y = y)) +\\n\\tgeom_point()\"],[12,1,13,33,149,158,\"expr\",false,\"data %>%\\n\\tggplot(aes(x = x, y = y))\"],[12,1,12,4,116,118,\"SYMBOL\",true,\"data\"],[12,1,12,4,118,149,\"expr\",false,\"data\"],[12,6,12,8,117,149,\"SPECIAL\",true,\"%>%\"],[13,9,13,33,147,149,\"expr\",false,\"ggplot(aes(x = x, y = y))\"],[13,9,13,14,120,122,\"SYMBOL_FUNCTION_CALL\",true,\"ggplot\"],[13,9,13,14,122,147,\"expr\",false,\"ggplot\"],[13,15,13,15,121,147,\"'('\",true,\"(\"],[13,16,13,32,142,147,\"expr\",false,\"aes(x = x, y = y)\"],[13,16,13,18,123,125,\"SYMBOL_FUNCTION_CALL\",true,\"aes\"],[13,16,13,18,125,142,\"expr\",false,\"aes\"],[13,19,13,19,124,142,\"'('\",true,\"(\"],[13,20,13,20,126,142,\"SYMBOL_SUB\",true,\"x\"],[13,22,13,22,127,142,\"EQ_SUB\",true,\"=\"],[13,24,13,24,128,130,\"SYMBOL\",true,\"x\"],[13,24,13,24,130,142,\"expr\",false,\"x\"],[13,25,13,25,129,142,\"','\",true,\",\"],[13,27,13,27,134,142,\"SYMBOL_SUB\",true,\"y\"],[13,29,13,29,135,142,\"EQ_SUB\",true,\"=\"],[13,31,13,31,136,138,\"SYMBOL\",true,\"y\"],[13,31,13,31,138,142,\"expr\",false,\"y\"],[13,32,13,32,137,142,\"')'\",true,\")\"],[13,33,13,33,143,147,\"')'\",true,\")\"],[13,35,13,35,148,158,\"'+'\",true,\"+\"],[14,9,14,20,156,158,\"expr\",false,\"geom_point()\"],[14,9,14,18,151,153,\"SYMBOL_FUNCTION_CALL\",true,\"geom_point\"],[14,9,14,18,153,156,\"expr\",false,\"geom_point\"],[14,19,14,19,152,156,\"'('\",true,\"(\"],[14,20,14,20,154,156,\"')'\",true,\")\"],[16,1,16,22,184,0,\"expr\",false,\"plot(data2$x, data2$y)\"],[16,1,16,4,163,165,\"SYMBOL_FUNCTION_CALL\",true,\"plot\"],[16,1,16,4,165,184,\"expr\",false,\"plot\"],[16,5,16,5,164,184,\"'('\",true,\"(\"],[16,6,16,12,170,184,\"expr\",false,\"data2$x\"],[16,6,16,10,166,168,\"SYMBOL\",true,\"data2\"],[16,6,16,10,168,170,\"expr\",false,\"data2\"],[16,11,16,11,167,170,\"'$'\",true,\"$\"],[16,12,16,12,169,170,\"SYMBOL\",true,\"x\"],[16,13,16,13,171,184,\"','\",true,\",\"],[16,15,16,21,179,184,\"expr\",false,\"data2$y\"],[16,15,16,19,175,177,\"SYMBOL\",true,\"data2\"],[16,15,16,19,177,179,\"expr\",false,\"data2\"],[16,20,16,20,176,179,\"'$'\",true,\"$\"],[16,21,16,21,178,179,\"SYMBOL\",true,\"y\"],[16,22,16,22,180,184,\"')'\",true,\")\"],[17,1,17,24,209,0,\"expr\",false,\"points(data2$x, data2$y)\"],[17,1,17,6,188,190,\"SYMBOL_FUNCTION_CALL\",true,\"points\"],[17,1,17,6,190,209,\"expr\",false,\"points\"],[17,7,17,7,189,209,\"'('\",true,\"(\"],[17,8,17,14,195,209,\"expr\",false,\"data2$x\"],[17,8,17,12,191,193,\"SYMBOL\",true,\"data2\"],[17,8,17,12,193,195,\"expr\",false,\"data2\"],[17,13,17,13,192,195,\"'$'\",true,\"$\"],[17,14,17,14,194,195,\"SYMBOL\",true,\"x\"],[17,15,17,15,196,209,\"','\",true,\",\"],[17,17,17,23,204,209,\"expr\",false,\"data2$y\"],[17,17,17,21,200,202,\"SYMBOL\",true,\"data2\"],[17,17,17,21,202,204,\"expr\",false,\"data2\"],[17,22,17,22,201,204,\"'$'\",true,\"$\"],[17,23,17,23,203,204,\"SYMBOL\",true,\"y\"],[17,24,17,24,205,209,\"')'\",true,\")\"],[19,1,19,20,235,0,\"expr\",false,\"print(mean(data2$k))\"],[19,1,19,5,215,217,\"SYMBOL_FUNCTION_CALL\",true,\"print\"],[19,1,19,5,217,235,\"expr\",false,\"print\"],[19,6,19,6,216,235,\"'('\",true,\"(\"],[19,7,19,19,230,235,\"expr\",false,\"mean(data2$k)\"],[19,7,19,10,218,220,\"SYMBOL_FUNCTION_CALL\",true,\"mean\"],[19,7,19,10,220,230,\"expr\",false,\"mean\"],[19,11,19,11,219,230,\"'('\",true,\"(\"],[19,12,19,18,225,230,\"expr\",false,\"data2$k\"],[19,12,19,16,221,223,\"SYMBOL\",true,\"data2\"],[19,12,19,16,223,225,\"expr\",false,\"data2\"],[19,17,19,17,222,225,\"'$'\",true,\"$\"],[19,18,19,18,224,225,\"SYMBOL\",true,\"k\"],[19,19,19,19,226,230,\"')'\",true,\")\"],[19,20,19,20,231,235,\"')'\",true,\")\"]","filePath":"/tmp/tmp-629648-ScssIScoo11e-.R"}],".meta":{}},"normalize":{"ast":{"type":"RProject","files":[{"root":{"type":"RExpressionList","children":[{"type":"RFunctionCall","named":true,"location":[1,1,1,7],"lexeme":"library","functionName":{"type":"RSymbol","location":[1,1,1,7],"content":"library","lexeme":"library","info":{"fullRange":[1,1,1,15],"adToks":[],"id":0,"parent":3,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-629648-ScssIScoo11e-.R"}},"arguments":[{"type":"RArgument","location":[1,9,1,14],"lexeme":"ggplot","value":{"type":"RSymbol","location":[1,9,1,14],"content":"ggplot","lexeme":"ggplot","info":{"fullRange":[1,9,1,14],"adToks":[],"id":1,"parent":2,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-629648-ScssIScoo11e-.R"}},"info":{"fullRange":[1,9,1,14],"adToks":[],"id":2,"parent":3,"nest":0,"file":"/tmp/tmp-629648-ScssIScoo11e-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[1,1,1,15],"adToks":[],"id":3,"parent":90,"nest":0,"file":"/tmp/tmp-629648-ScssIScoo11e-.R","index":0,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[2,1,2,7],"lexeme":"library","functionName":{"type":"RSymbol","location":[2,1,2,7],"content":"library","lexeme":"library","info":{"fullRange":[2,1,2,14],"adToks":[],"id":4,"parent":7,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-629648-ScssIScoo11e-.R"}},"arguments":[{"type":"RArgument","location":[2,9,2,13],"lexeme":"dplyr","value":{"type":"RSymbol","location":[2,9,2,13],"content":"dplyr","lexeme":"dplyr","info":{"fullRange":[2,9,2,13],"adToks":[],"id":5,"parent":6,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-629648-ScssIScoo11e-.R"}},"info":{"fullRange":[2,9,2,13],"adToks":[],"id":6,"parent":7,"nest":0,"file":"/tmp/tmp-629648-ScssIScoo11e-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[2,1,2,14],"adToks":[],"id":7,"parent":90,"nest":0,"file":"/tmp/tmp-629648-ScssIScoo11e-.R","index":1,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[3,1,3,7],"lexeme":"library","functionName":{"type":"RSymbol","location":[3,1,3,7],"content":"library","lexeme":"library","info":{"fullRange":[3,1,3,14],"adToks":[],"id":8,"parent":11,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-629648-ScssIScoo11e-.R"}},"arguments":[{"type":"RArgument","location":[3,9,3,13],"lexeme":"readr","value":{"type":"RSymbol","location":[3,9,3,13],"content":"readr","lexeme":"readr","info":{"fullRange":[3,9,3,13],"adToks":[],"id":9,"parent":10,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-629648-ScssIScoo11e-.R"}},"info":{"fullRange":[3,9,3,13],"adToks":[],"id":10,"parent":11,"nest":0,"file":"/tmp/tmp-629648-ScssIScoo11e-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[3,1,3,14],"adToks":[],"id":11,"parent":90,"nest":0,"file":"/tmp/tmp-629648-ScssIScoo11e-.R","index":2,"role":"el-c"}},{"type":"RBinaryOp","location":[6,6,6,7],"lhs":{"type":"RSymbol","location":[6,1,6,4],"content":"data","lexeme":"data","info":{"fullRange":[6,1,6,4],"adToks":[],"id":12,"parent":17,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-629648-ScssIScoo11e-.R"}},"rhs":{"type":"RFunctionCall","named":true,"location":[6,9,6,16],"lexeme":"read_csv","functionName":{"type":"RSymbol","location":[6,9,6,16],"content":"read_csv","lexeme":"read_csv","info":{"fullRange":[6,9,6,28],"adToks":[],"id":13,"parent":16,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-629648-ScssIScoo11e-.R"}},"arguments":[{"type":"RArgument","location":[6,18,6,27],"lexeme":"'data.csv'","value":{"type":"RString","location":[6,18,6,27],"content":{"str":"data.csv","quotes":"'"},"lexeme":"'data.csv'","info":{"fullRange":[6,18,6,27],"adToks":[],"id":14,"parent":15,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-629648-ScssIScoo11e-.R"}},"info":{"fullRange":[6,18,6,27],"adToks":[],"id":15,"parent":16,"nest":0,"file":"/tmp/tmp-629648-ScssIScoo11e-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[6,9,6,28],"adToks":[],"id":16,"parent":17,"nest":0,"file":"/tmp/tmp-629648-ScssIScoo11e-.R","index":1,"role":"bin-r"}},"operator":"<-","lexeme":"<-","info":{"fullRange":[6,1,6,28],"adToks":[{"type":"RComment","location":[5,1,5,25],"lexeme":"# read data with read_csv","info":{"fullRange":[6,1,6,28],"adToks":[]}}],"id":17,"parent":90,"nest":0,"file":"/tmp/tmp-629648-ScssIScoo11e-.R","index":3,"role":"el-c"}},{"type":"RBinaryOp","location":[7,7,7,8],"lhs":{"type":"RSymbol","location":[7,1,7,5],"content":"data2","lexeme":"data2","info":{"fullRange":[7,1,7,5],"adToks":[],"id":18,"parent":23,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-629648-ScssIScoo11e-.R"}},"rhs":{"type":"RFunctionCall","named":true,"location":[7,10,7,17],"lexeme":"read_csv","functionName":{"type":"RSymbol","location":[7,10,7,17],"content":"read_csv","lexeme":"read_csv","info":{"fullRange":[7,10,7,30],"adToks":[],"id":19,"parent":22,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-629648-ScssIScoo11e-.R"}},"arguments":[{"type":"RArgument","location":[7,19,7,29],"lexeme":"'data2.csv'","value":{"type":"RString","location":[7,19,7,29],"content":{"str":"data2.csv","quotes":"'"},"lexeme":"'data2.csv'","info":{"fullRange":[7,19,7,29],"adToks":[],"id":20,"parent":21,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-629648-ScssIScoo11e-.R"}},"info":{"fullRange":[7,19,7,29],"adToks":[],"id":21,"parent":22,"nest":0,"file":"/tmp/tmp-629648-ScssIScoo11e-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[7,10,7,30],"adToks":[],"id":22,"parent":23,"nest":0,"file":"/tmp/tmp-629648-ScssIScoo11e-.R","index":1,"role":"bin-r"}},"operator":"<-","lexeme":"<-","info":{"fullRange":[7,1,7,30],"adToks":[],"id":23,"parent":90,"nest":0,"file":"/tmp/tmp-629648-ScssIScoo11e-.R","index":4,"role":"el-c"}},{"type":"RBinaryOp","location":[9,3,9,4],"lhs":{"type":"RSymbol","location":[9,1,9,1],"content":"m","lexeme":"m","info":{"fullRange":[9,1,9,1],"adToks":[],"id":24,"parent":32,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-629648-ScssIScoo11e-.R"}},"rhs":{"type":"RFunctionCall","named":true,"location":[9,6,9,9],"lexeme":"mean","functionName":{"type":"RSymbol","location":[9,6,9,9],"content":"mean","lexeme":"mean","info":{"fullRange":[9,6,9,17],"adToks":[],"id":25,"parent":31,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-629648-ScssIScoo11e-.R"}},"arguments":[{"type":"RArgument","location":[9,11,9,16],"lexeme":"data$x","value":{"type":"RAccess","location":[9,15,9,15],"lexeme":"$","accessed":{"type":"RSymbol","location":[9,11,9,14],"content":"data","lexeme":"data","info":{"fullRange":[9,11,9,14],"adToks":[],"id":26,"parent":29,"role":"acc","index":0,"nest":0,"file":"/tmp/tmp-629648-ScssIScoo11e-.R"}},"operator":"$","access":[{"type":"RArgument","location":[9,16,9,16],"lexeme":"x","value":{"type":"RSymbol","location":[9,16,9,16],"content":"x","lexeme":"x","info":{"fullRange":[9,16,9,16],"adToks":[],"id":27,"parent":28,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-629648-ScssIScoo11e-.R"}},"info":{"fullRange":[9,16,9,16],"adToks":[],"id":28,"parent":29,"nest":0,"file":"/tmp/tmp-629648-ScssIScoo11e-.R","index":1,"role":"idx-acc"}}],"info":{"fullRange":[9,11,9,16],"adToks":[],"id":29,"parent":30,"nest":0,"file":"/tmp/tmp-629648-ScssIScoo11e-.R","index":0,"role":"arg-v"}},"info":{"fullRange":[9,11,9,16],"adToks":[],"id":30,"parent":31,"nest":0,"file":"/tmp/tmp-629648-ScssIScoo11e-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[9,6,9,17],"adToks":[],"id":31,"parent":32,"nest":0,"file":"/tmp/tmp-629648-ScssIScoo11e-.R","index":1,"role":"bin-r"}},"operator":"<-","lexeme":"<-","info":{"fullRange":[9,1,9,17],"adToks":[],"id":32,"parent":90,"nest":0,"file":"/tmp/tmp-629648-ScssIScoo11e-.R","index":5,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[10,1,10,5],"lexeme":"print","functionName":{"type":"RSymbol","location":[10,1,10,5],"content":"print","lexeme":"print","info":{"fullRange":[10,1,10,8],"adToks":[],"id":33,"parent":36,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-629648-ScssIScoo11e-.R"}},"arguments":[{"type":"RArgument","location":[10,7,10,7],"lexeme":"m","value":{"type":"RSymbol","location":[10,7,10,7],"content":"m","lexeme":"m","info":{"fullRange":[10,7,10,7],"adToks":[],"id":34,"parent":35,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-629648-ScssIScoo11e-.R"}},"info":{"fullRange":[10,7,10,7],"adToks":[],"id":35,"parent":36,"nest":0,"file":"/tmp/tmp-629648-ScssIScoo11e-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[10,1,10,8],"adToks":[],"id":36,"parent":90,"nest":0,"file":"/tmp/tmp-629648-ScssIScoo11e-.R","index":6,"role":"el-c"}},{"type":"RBinaryOp","location":[13,35,13,35],"lhs":{"type":"RFunctionCall","named":true,"infixSpecial":true,"lexeme":"data %>%\n\tggplot(aes(x = x, y = y))","location":[12,6,12,8],"functionName":{"type":"RSymbol","location":[12,6,12,8],"lexeme":"%>%","content":"%>%","info":{"id":37,"parent":52,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-629648-ScssIScoo11e-.R"}},"arguments":[{"type":"RArgument","location":[12,1,12,4],"value":{"type":"RSymbol","location":[12,1,12,4],"content":"data","lexeme":"data","info":{"fullRange":[12,1,12,4],"adToks":[],"id":38,"parent":39,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-629648-ScssIScoo11e-.R"}},"lexeme":"data","info":{"id":39,"parent":52,"nest":0,"file":"/tmp/tmp-629648-ScssIScoo11e-.R","index":1,"role":"call-arg"}},{"type":"RArgument","location":[13,9,13,14],"value":{"type":"RFunctionCall","named":true,"location":[13,9,13,14],"lexeme":"ggplot","functionName":{"type":"RSymbol","location":[13,9,13,14],"content":"ggplot","lexeme":"ggplot","info":{"fullRange":[13,9,13,33],"adToks":[],"id":40,"parent":50,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-629648-ScssIScoo11e-.R"}},"arguments":[{"type":"RArgument","location":[13,16,13,32],"lexeme":"aes(x = x, y = y)","value":{"type":"RFunctionCall","named":true,"location":[13,16,13,18],"lexeme":"aes","functionName":{"type":"RSymbol","location":[13,16,13,18],"content":"aes","lexeme":"aes","info":{"fullRange":[13,16,13,32],"adToks":[],"id":41,"parent":48,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-629648-ScssIScoo11e-.R"}},"arguments":[{"type":"RArgument","location":[13,20,13,20],"lexeme":"x","name":{"type":"RSymbol","location":[13,20,13,20],"content":"x","lexeme":"x","info":{"fullRange":[13,20,13,20],"adToks":[],"id":42,"parent":44,"role":"arg-n","index":0,"nest":0,"file":"/tmp/tmp-629648-ScssIScoo11e-.R"}},"value":{"type":"RSymbol","location":[13,24,13,24],"content":"x","lexeme":"x","info":{"fullRange":[13,24,13,24],"adToks":[],"id":43,"parent":44,"role":"arg-v","index":1,"nest":0,"file":"/tmp/tmp-629648-ScssIScoo11e-.R"}},"info":{"fullRange":[13,20,13,20],"adToks":[],"id":44,"parent":48,"nest":0,"file":"/tmp/tmp-629648-ScssIScoo11e-.R","index":1,"role":"call-arg"}},{"type":"RArgument","location":[13,27,13,27],"lexeme":"y","name":{"type":"RSymbol","location":[13,27,13,27],"content":"y","lexeme":"y","info":{"fullRange":[13,27,13,27],"adToks":[],"id":45,"parent":47,"role":"arg-n","index":0,"nest":0,"file":"/tmp/tmp-629648-ScssIScoo11e-.R"}},"value":{"type":"RSymbol","location":[13,31,13,31],"content":"y","lexeme":"y","info":{"fullRange":[13,31,13,31],"adToks":[],"id":46,"parent":47,"role":"arg-v","index":1,"nest":0,"file":"/tmp/tmp-629648-ScssIScoo11e-.R"}},"info":{"fullRange":[13,27,13,27],"adToks":[],"id":47,"parent":48,"nest":0,"file":"/tmp/tmp-629648-ScssIScoo11e-.R","index":2,"role":"call-arg"}}],"info":{"fullRange":[13,16,13,32],"adToks":[],"id":48,"parent":49,"nest":0,"file":"/tmp/tmp-629648-ScssIScoo11e-.R","index":0,"role":"arg-v"}},"info":{"fullRange":[13,16,13,32],"adToks":[],"id":49,"parent":50,"nest":0,"file":"/tmp/tmp-629648-ScssIScoo11e-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[13,9,13,33],"adToks":[],"id":50,"parent":51,"nest":0,"file":"/tmp/tmp-629648-ScssIScoo11e-.R","index":0,"role":"arg-v"}},"lexeme":"ggplot","info":{"id":51,"parent":52,"nest":0,"file":"/tmp/tmp-629648-ScssIScoo11e-.R","index":2,"role":"call-arg"}}],"info":{"adToks":[],"id":52,"parent":55,"nest":0,"file":"/tmp/tmp-629648-ScssIScoo11e-.R","role":"bin-l"}},"rhs":{"type":"RFunctionCall","named":true,"location":[14,9,14,18],"lexeme":"geom_point","functionName":{"type":"RSymbol","location":[14,9,14,18],"content":"geom_point","lexeme":"geom_point","info":{"fullRange":[14,9,14,20],"adToks":[],"id":53,"parent":54,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-629648-ScssIScoo11e-.R"}},"arguments":[],"info":{"fullRange":[14,9,14,20],"adToks":[],"id":54,"parent":55,"nest":0,"file":"/tmp/tmp-629648-ScssIScoo11e-.R","index":1,"role":"bin-r"}},"operator":"+","lexeme":"+","info":{"fullRange":[12,1,14,20],"adToks":[],"id":55,"parent":90,"nest":0,"file":"/tmp/tmp-629648-ScssIScoo11e-.R","index":7,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[16,1,16,4],"lexeme":"plot","functionName":{"type":"RSymbol","location":[16,1,16,4],"content":"plot","lexeme":"plot","info":{"fullRange":[16,1,16,22],"adToks":[],"id":56,"parent":67,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-629648-ScssIScoo11e-.R"}},"arguments":[{"type":"RArgument","location":[16,6,16,12],"lexeme":"data2$x","value":{"type":"RAccess","location":[16,11,16,11],"lexeme":"$","accessed":{"type":"RSymbol","location":[16,6,16,10],"content":"data2","
... [1030185 more characters cut, run the example to see the whole response]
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
