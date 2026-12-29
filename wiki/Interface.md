_<span title="an overview of flowR's interface">Generated</span> from '[wiki-interface.ts](https://github.com/flowr-analysis/flowr/tree/main/src/documentation/wiki-interface.ts "src/documentation/wiki-interface.ts")' on 2026-12-29, 20:44:03 UTC (v2.17.24, R v4.6.2), do not edit directly._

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
Query: linter (11 ms)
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
            - **wideVertexEdges** [optional] _From this many edges at a vertex on, those of each type asked for are kept in a list of their own. It never changes a result. (default 64)_ (number)
            - **dotsExpansions** [optional] _How many argument lists the dots handed on through calls may stand for before the binding is unknown. (default 16)_ (number)
            - **instanceFlow** [optional] _How many vertices the walk for the holders of an instance visits before it settles for what it found. (default 64)_ (number)
            - **pairsOfUses** [optional] _With more pairs than this of a read and a write of an environment, or of a write and a call running it, all of them go through the first write. (default 4096)_ (number)
            - **contextSensitiveSteps** [optional] _How many steps the walk for the functions a value may be takes with the calls it is in before it forgets them. Without the calls, a visit covers them all, which reaches the same functions and maybe more, so the walk stays sound. (default 128)_ (number)
            - **sharedWalkStates** [optional] _How many vertices, each counted once per call it is reached in, the walks for functions shared by all calls keep. Beyond that they forget the calls as well, which bounds their memory. (default 50000)_ (number)
            - **nameBindingSteps** [optional] _How many nodes answering whether a name is bound may look at. (default 2000)_ (number)
            - **dispatchContexts** [optional] _How many contexts of calls a dispatch is decided for on its own, beyond that all of them share one decision. (default 64)_ (number)
            - **dispatchContextDepth** [optional] _How many calls deep the contexts of a dispatch go, the call of the function holding it the first. (default 3)_ (number)
            - **orderDepth** [optional] _How many calls deep the order of two calls is followed through the functions holding them. (default 3)_ (number)
            - **handedOnSteps** [optional] _How many nodes the value of a called variable is followed through. (default 512)_ (number)
            - **fileWriteLevels** [optional] _How many levels of calls leading to a file write are told apart, their number grows exponentially with how deep functions call each other. (default 5000)_ (number)
            - **codeStrings** [optional] _How many strings evaluated code may stand for before it is unknown, as each of them is analyzed on its own. (default 64)_ (number)
            - **objectDepth** [optional] _How deep the values of variables holding environments are followed. (default 8)_ (number)
            - **promiseHandOn** [optional] _How many calls deep a promise handed on, or a callee that writes, is followed. (default 4)_ (number)
            - **symbolValueDepth** [optional] _How deep the values a symbol may hold are followed to tell whether it is a function. (default 8)_ (number)
            - **functionsOfUnknownName** [optional] _How many functions a lookup of an unknown name may run. With more it is just an unknown function, as linking all of them makes every program one call graph. (default 32)_ (number)
            - **formulaHolders** [optional] _With more holders than this, a formula is taken to be evaluated anywhere, so its names read every binding they may see. (default 1024)_ (number)
            - **classProducers** [optional] _How many producers the walk for the class of one value visits before it gives up. (default 64)_ (number)
            - **argumentRoleDepth** [optional] _How far a value is followed back through names and calls for the role of an argument. (default 6)_ (number)
            - **resultDepth** [optional] _How far the result of a function is followed through the blocks and returns wrapping it. (default 6)_ (number)
            - **callSiteContexts** [optional] _How many argument lists a call may stand for across the calls reaching it, more leave the arguments as they are written. (default 16)_ (number)
            - **callSiteDepth** [optional] _How many calls deep arguments are followed. (default 8)_ (number)
            - **callSiteReads** [optional] _How many nodes the search for a parameter a value reads looks at before it gives up. (default 1024)_ (number)
            - **strictnessRounds** [optional] _How many rounds a cycle of definitions gets to settle whether it forces its arguments. (default 8)_ (number)
            - **guardCombinations** [optional] _How many combinations of the values the arguments may hold a guard is evaluated for. (default 64)_ (number)
            - **guardInheritedSize** [optional] _How many nodes the condition a callee hands on may have. (default 128)_ (number)
            - **guardTermDepth** [optional] _How deep the local definitions and predicates of a guard are followed. (default 8)_ (number)
            - **guardCalleeDepth** [optional] _How deep calls are followed for the guards of a function. (default 256)_ (number)
            - **guardAlternatives** [optional] _How many alternatives of the methods of a generic are spelled out before only the guards they share are kept. (default 64)_ (number)
            - **foldedStrings** [optional] _How many strings a fold such as paste0(i, j) may yield. (default 256)_ (number)
            - **sequenceLength** [optional] _How many elements of a sequence are named one by one. (default 4096)_ (number)
            - **unrolledRuns** [optional] _How many runs of a loop the walk for a value tells apart. (default 16)_ (number)
            - **valueFrames** [optional] _How many frames of calls the walk for a value keeps apart. (default 8)_ (number)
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
{"type":"response-file-analysis","format":"json","id":"1","results":{"parse":{"files":[{"parsed":"[1,1,1,6,7,0,\"expr\",false,\"x <- 1\"],[1,1,1,1,1,3,\"SYMBOL\",true,\"x\"],[1,1,1,1,3,7,\"expr\",false,\"x\"],[1,3,1,4,2,7,\"LEFT_ASSIGN\",true,\"<-\"],[1,6,1,6,4,5,\"NUM_CONST\",true,\"1\"],[1,6,1,6,5,7,\"expr\",false,\"1\"],[2,1,2,5,16,0,\"expr\",false,\"x + 1\"],[2,1,2,1,10,12,\"SYMBOL\",true,\"x\"],[2,1,2,1,12,16,\"expr\",false,\"x\"],[2,3,2,3,11,16,\"'+'\",true,\"+\"],[2,5,2,5,13,14,\"NUM_CONST\",true,\"1\"],[2,5,2,5,14,16,\"expr\",false,\"1\"]","filePath":"/tmp/tmp-1393055-8R97RIgq9Van-.R"}],".meta":{}},"normalize":{"ast":{"type":"RProject","files":[{"root":{"type":"RExpressionList","children":[{"type":"RBinaryOp","location":[1,3,1,4],"lhs":{"type":"RSymbol","location":[1,1,1,1],"content":"x","lexeme":"x","info":{"fullRange":[1,1,1,1],"adToks":[],"id":0,"parent":2,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-1393055-8R97RIgq9Van-.R"}},"rhs":{"location":[1,6,1,6],"lexeme":"1","info":{"fullRange":[1,6,1,6],"adToks":[],"id":1,"parent":2,"role":"bin-r","index":1,"nest":0,"file":"/tmp/tmp-1393055-8R97RIgq9Van-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,1,1,6],"adToks":[],"id":2,"parent":6,"nest":0,"file":"/tmp/tmp-1393055-8R97RIgq9Van-.R","index":0,"role":"el-c"}},{"type":"RBinaryOp","location":[2,3,2,3],"lhs":{"type":"RSymbol","location":[2,1,2,1],"content":"x","lexeme":"x","info":{"fullRange":[2,1,2,1],"adToks":[],"id":3,"parent":5,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-1393055-8R97RIgq9Van-.R"}},"rhs":{"location":[2,5,2,5],"lexeme":"1","info":{"fullRange":[2,5,2,5],"adToks":[],"id":4,"parent":5,"role":"bin-r","index":1,"nest":0,"file":"/tmp/tmp-1393055-8R97RIgq9Van-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"operator":"+","lexeme":"+","info":{"fullRange":[2,1,2,5],"adToks":[],"id":5,"parent":6,"nest":0,"file":"/tmp/tmp-1393055-8R97RIgq9Van-.R","index":1,"role":"el-c"}}],"info":{"adToks":[],"id":6,"nest":0,"file":"/tmp/tmp-1393055-8R97RIgq9Van-.R","role":"root","index":0}},"filePath":"/tmp/tmp-1393055-8R97RIgq9Van-.R"}],"info":{"id":7}},".meta":{}},"dataflow":{"unknownReferences":[],"in":[{"nodeId":2,"name":"<-","type":2},{"nodeId":5,"name":"+","type":2}],"out":[{"nodeId":0,"name":"x","type":4,"definedAt":2,"value":[1]}],"environment":{"level":0,"current":{"id":118,"parent":"<BuiltInEnvironment>","memory":[["x",[{"nodeId":0,"name":"x","type":4,"definedAt":2,"value":[1]}]],["#sink:output",[{"nodeId":5,"name":"#sink:output","type":4,"definedAt":5,"cds":[]}]]],"globalEnv":true}},"graph":{"rootVertices":[1,0,2,3,4,5],"vertexInformation":[[1,{"tag":"value","id":1}],[0,{"tag":"vdef","id":0,"source":[1]}],[2,{"tag":"fcall","id":2,"name":"<-","onlyBuiltin":true,"args":[{"nodeId":0,"type":32},{"nodeId":1,"type":32}],"origin":["builtin:assign"]}],[3,{"tag":"use","id":3}],[4,{"tag":"value","id":4}],[5,{"tag":"fcall","id":5,"name":"+","onlyBuiltin":true,"args":[{"nodeId":3,"type":32},{"nodeId":4,"type":32}],"origin":["builtin:d"]}]],"edgeInformation":[[2,[[1,{"types":65}],[0,{"types":72}],["built-in:<-",{"types":5}],[3,{"types":4096}]]],[1,[[0,{"types":4096}]]],[0,[[2,{"types":4098}],[1,{"types":2}]]],[5,[[3,{"types":65}],[4,{"types":65}],["built-in:+",{"types":5}]]],[3,[[0,{"types":1}],[4,{"types":4096}]]],[4,[[5,{"types":4096}]]]],"_unknownSideEffects":[],"_ambientAccess":[[5,{"reads":["#options","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}]]},"entryPoint":2,"cfgEntry":1,"exitPoints":[{"type":0,"nodeId":5}],"hooks":[],".meta":{}}}}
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
{"type":"response-file-analysis","format":"json","id":"1","cfg":{"graph":{"roots":[0,1,2,6,5,7,8,12,11,13,14,15,16,17,18,19,23,25,27,29,30,31],"vtxInfos":[[0,[2,0]],[1,[2,1]],[2,[2,2]],[6,[2,6]],[5,[2,5]],[7,[1,7]],[8,[2,8]],[12,[2,12]],[11,[2,11]],[13,[1,13]],[14,[2,14]],[15,[1,15]],[16,[2,16]],[17,[2,17]],[18,[2,18]],[19,[2,19]],[23,[2,23]],[25,[1,25]],[27,[2,27]],[29,[1,29]],[30,[2,30]],[31,[1,31]]],"bbChildren":[],"edgeInfos":[[2,[[6,{"id":15,"when":true}],[12,{"id":15,"when":false}]]],[0,[[1,0]]],[1,[[2,0]]],[7,[[8,0]]],[6,[[5,0]]],[5,[[7,0]]],[8,[[15,0]]],[15,[[17,0]]],[13,[[14,0]]],[12,[[11,0]]],[11,[[13,0]]],[14,[[15,0]]],[19,[[16,0]]],[18,[[19,0]]],[17,[[18,0]]],[25,[[27,0]]],[23,[[25,0]]],[29,[[30,0]]],[27,[[29,0]]],[30,[[16,0]]],[16,[[31,{"id":31,"when":false}],[23,{"id":31,"when":true}]]]],"mayHaveBasicBlocks":false},"entryPoints":[0],"exitPoints":[31],"returns":[],"breaks":[],"nexts":[]},"results":{"parse":{"files":[{"parsed":"[1,1,1,42,38,0,\"expr\",false,\"if(unknown > 0) { x <- 2 } else { x <- 5 }\"],[1,1,1,2,1,38,\"IF\",true,\"if\"],[1,3,1,3,2,38,\"'('\",true,\"(\"],[1,4,1,14,9,38,\"expr\",false,\"unknown > 0\"],[1,4,1,10,3,5,\"SYMBOL\",true,\"unknown\"],[1,4,1,10,5,9,\"expr\",false,\"unknown\"],[1,12,1,12,4,9,\"GT\",true,\">\"],[1,14,1,14,6,7,\"NUM_CONST\",true,\"0\"],[1,14,1,14,7,9,\"expr\",false,\"0\"],[1,15,1,15,8,38,\"')'\",true,\")\"],[1,17,1,26,22,38,\"expr\",false,\"{ x <- 2 }\"],[1,17,1,17,12,22,\"'{'\",true,\"{\"],[1,19,1,24,19,22,\"expr\",false,\"x <- 2\"],[1,19,1,19,13,15,\"SYMBOL\",true,\"x\"],[1,19,1,19,15,19,\"expr\",false,\"x\"],[1,21,1,22,14,19,\"LEFT_ASSIGN\",true,\"<-\"],[1,24,1,24,16,17,\"NUM_CONST\",true,\"2\"],[1,24,1,24,17,19,\"expr\",false,\"2\"],[1,26,1,26,18,22,\"'}'\",true,\"}\"],[1,28,1,31,23,38,\"ELSE\",true,\"else\"],[1,33,1,42,35,38,\"expr\",false,\"{ x <- 5 }\"],[1,33,1,33,25,35,\"'{'\",true,\"{\"],[1,35,1,40,32,35,\"expr\",false,\"x <- 5\"],[1,35,1,35,26,28,\"SYMBOL\",true,\"x\"],[1,35,1,35,28,32,\"expr\",false,\"x\"],[1,37,1,38,27,32,\"LEFT_ASSIGN\",true,\"<-\"],[1,40,1,40,29,30,\"NUM_CONST\",true,\"5\"],[1,40,1,40,30,32,\"expr\",false,\"5\"],[1,42,1,42,31,35,\"'}'\",true,\"}\"],[2,1,2,36,84,0,\"expr\",false,\"for(i in 1:x) { print(x); print(i) }\"],[2,1,2,3,41,84,\"FOR\",true,\"for\"],[2,4,2,13,53,84,\"forcond\",false,\"(i in 1:x)\"],[2,4,2,4,42,53,\"'('\",true,\"(\"],[2,5,2,5,43,53,\"SYMBOL\",true,\"i\"],[2,7,2,8,44,53,\"IN\",true,\"in\"],[2,10,2,12,51,53,\"expr\",false,\"1:x\"],[2,10,2,10,45,46,\"NUM_CONST\",true,\"1\"],[2,10,2,10,46,51,\"expr\",false,\"1\"],[2,11,2,11,47,51,\"':'\",true,\":\"],[2,12,2,12,48,50,\"SYMBOL\",true,\"x\"],[2,12,2,12,50,51,\"expr\",false,\"x\"],[2,13,2,13,49,53,\"')'\",true,\")\"],[2,15,2,36,81,84,\"expr\",false,\"{ print(x); print(i) }\"],[2,15,2,15,54,81,\"'{'\",true,\"{\"],[2,17,2,24,64,81,\"expr\",false,\"print(x)\"],[2,17,2,21,55,57,\"SYMBOL_FUNCTION_CALL\",true,\"print\"],[2,17,2,21,57,64,\"expr\",false,\"print\"],[2,22,2,22,56,64,\"'('\",true,\"(\"],[2,23,2,23,58,60,\"SYMBOL\",true,\"x\"],[2,23,2,23,60,64,\"expr\",false,\"x\"],[2,24,2,24,59,64,\"')'\",true,\")\"],[2,25,2,25,65,81,\"';'\",true,\";\"],[2,27,2,34,77,81,\"expr\",false,\"print(i)\"],[2,27,2,31,68,70,\"SYMBOL_FUNCTION_CALL\",true,\"print\"],[2,27,2,31,70,77,\"expr\",false,\"print\"],[2,32,2,32,69,77,\"'('\",true,\"(\"],[2,33,2,33,71,73,\"SYMBOL\",true,\"i\"],[2,33,2,33,73,77,\"expr\",false,\"i\"],[2,34,2,34,72,77,\"')'\",true,\")\"],[2,36,2,36,78,81,\"'}'\",true,\"}\"]","filePath":"/tmp/tmp-1393055-iIZ6mVNDGppN-.R"}],".meta":{}},"normalize":{"ast":{"type":"RProject","files":[{"root":{"type":"RExpressionList","children":[{"type":"RIfThenElse","condition":{"type":"RBinaryOp","location":[1,12,1,12],"lhs":{"type":"RSymbol","location":[1,4,1,10],"content":"unknown","lexeme":"unknown","info":{"fullRange":[1,4,1,10],"adToks":[],"id":0,"parent":2,"role":"bin-l","index":0,"nest":1,"file":"/tmp/tmp-1393055-iIZ6mVNDGppN-.R"}},"rhs":{"location":[1,14,1,14],"lexeme":"0","info":{"fullRange":[1,14,1,14],"adToks":[],"id":1,"parent":2,"role":"bin-r","index":1,"nest":1,"file":"/tmp/tmp-1393055-iIZ6mVNDGppN-.R"},"type":"RNumber","content":{"num":0,"complexNumber":false,"markedAsInt":false}},"operator":">","lexeme":">","info":{"fullRange":[1,4,1,14],"adToks":[],"id":2,"parent":15,"nest":1,"file":"/tmp/tmp-1393055-iIZ6mVNDGppN-.R","role":"if-c"}},"then":{"type":"RExpressionList","children":[{"type":"RBinaryOp","location":[1,21,1,22],"lhs":{"type":"RSymbol","location":[1,19,1,19],"content":"x","lexeme":"x","info":{"fullRange":[1,19,1,19],"adToks":[],"id":5,"parent":7,"role":"bin-l","index":0,"nest":1,"file":"/tmp/tmp-1393055-iIZ6mVNDGppN-.R"}},"rhs":{"location":[1,24,1,24],"lexeme":"2","info":{"fullRange":[1,24,1,24],"adToks":[],"id":6,"parent":7,"role":"bin-r","index":1,"nest":1,"file":"/tmp/tmp-1393055-iIZ6mVNDGppN-.R"},"type":"RNumber","content":{"num":2,"complexNumber":false,"markedAsInt":false}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,19,1,24],"adToks":[],"id":7,"parent":8,"nest":1,"file":"/tmp/tmp-1393055-iIZ6mVNDGppN-.R","index":0,"role":"el-c"}}],"grouping":[{"type":"RSymbol","location":[1,17,1,17],"content":"{","lexeme":"{","info":{"fullRange":[1,17,1,26],"adToks":[],"id":3,"parent":8,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-1393055-iIZ6mVNDGppN-.R"}},{"type":"RSymbol","location":[1,26,1,26],"content":"}","lexeme":"}","info":{"fullRange":[1,17,1,26],"adToks":[],"id":4,"parent":8,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-1393055-iIZ6mVNDGppN-.R"}}],"info":{"adToks":[],"id":8,"parent":15,"nest":1,"file":"/tmp/tmp-1393055-iIZ6mVNDGppN-.R","index":1,"role":"if-then"}},"location":[1,1,1,2],"lexeme":"if","info":{"fullRange":[1,1,1,42],"adToks":[],"id":15,"parent":32,"nest":1,"file":"/tmp/tmp-1393055-iIZ6mVNDGppN-.R","index":0,"role":"el-c"},"otherwise":{"type":"RExpressionList","children":[{"type":"RBinaryOp","location":[1,37,1,38],"lhs":{"type":"RSymbol","location":[1,35,1,35],"content":"x","lexeme":"x","info":{"fullRange":[1,35,1,35],"adToks":[],"id":11,"parent":13,"role":"bin-l","index":0,"nest":1,"file":"/tmp/tmp-1393055-iIZ6mVNDGppN-.R"}},"rhs":{"location":[1,40,1,40],"lexeme":"5","info":{"fullRange":[1,40,1,40],"adToks":[],"id":12,"parent":13,"role":"bin-r","index":1,"nest":1,"file":"/tmp/tmp-1393055-iIZ6mVNDGppN-.R"},"type":"RNumber","content":{"num":5,"complexNumber":false,"markedAsInt":false}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,35,1,40],"adToks":[],"id":13,"parent":14,"nest":1,"file":"/tmp/tmp-1393055-iIZ6mVNDGppN-.R","index":0,"role":"el-c"}}],"grouping":[{"type":"RSymbol","location":[1,33,1,33],"content":"{","lexeme":"{","info":{"fullRange":[1,33,1,42],"adToks":[],"id":9,"parent":14,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-1393055-iIZ6mVNDGppN-.R"}},{"type":"RSymbol","location":[1,42,1,42],"content":"}","lexeme":"}","info":{"fullRange":[1,33,1,42],"adToks":[],"id":10,"parent":14,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-1393055-iIZ6mVNDGppN-.R"}}],"info":{"adToks":[],"id":14,"parent":15,"nest":1,"file":"/tmp/tmp-1393055-iIZ6mVNDGppN-.R","index":2,"role":"if-other"}}},{"type":"RForLoop","variable":{"type":"RSymbol","location":[2,5,2,5],"content":"i","lexeme":"i","info":{"adToks":[],"id":16,"parent":31,"role":"for-var","index":0,"nest":1,"file":"/tmp/tmp-1393055-iIZ6mVNDGppN-.R"}},"vector":{"type":"RBinaryOp","location":[2,11,2,11],"lhs":{"location":[2,10,2,10],"lexeme":"1","info":{"fullRange":[2,10,2,10],"adToks":[],"id":17,"parent":19,"role":"bin-l","index":0,"nest":1,"file":"/tmp/tmp-1393055-iIZ6mVNDGppN-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"rhs":{"type":"RSymbol","location":[2,12,2,12],"content":"x","lexeme":"x","info":{"fullRange":[2,12,2,12],"adToks":[],"id":18,"parent":19,"role":"bin-r","index":1,"nest":1,"file":"/tmp/tmp-1393055-iIZ6mVNDGppN-.R"}},"operator":":","lexeme":":","info":{"fullRange":[2,10,2,12],"adToks":[],"id":19,"parent":31,"nest":1,"file":"/tmp/tmp-1393055-iIZ6mVNDGppN-.R","index":1,"role":"for-vec"}},"body":{"type":"RExpressionList","children":[{"type":"RFunctionCall","named":true,"location":[2,17,2,21],"lexeme":"print","functionName":{"type":"RSymbol","location":[2,17,2,21],"content":"print","lexeme":"print","info":{"fullRange":[2,17,2,24],"adToks":[],"id":22,"parent":25,"role":"call-name","index":0,"nest":1,"file":"/tmp/tmp-1393055-iIZ6mVNDGppN-.R"}},"arguments":[{"type":"RArgument","location":[2,23,2,23],"lexeme":"x","value":{"type":"RSymbol","location":[2,23,2,23],"content":"x","lexeme":"x","info":{"fullRange":[2,23,2,23],"adToks":[],"id":23,"parent":24,"role":"arg-v","index":0,"nest":1,"file":"/tmp/tmp-1393055-iIZ6mVNDGppN-.R"}},"info":{"fullRange":[2,23,2,23],"adToks":[],"id":24,"parent":25,"nest":1,"file":"/tmp/tmp-1393055-iIZ6mVNDGppN-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[2,17,2,24],"adToks":[],"id":25,"parent":30,"nest":1,"file":"/tmp/tmp-1393055-iIZ6mVNDGppN-.R","index":0,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[2,27,2,31],"lexeme":"print","functionName":{"type":"RSymbol","location":[2,27,2,31],"content":"print","lexeme":"print","info":{"fullRange":[2,27,2,34],"adToks":[],"id":26,"parent":29,"role":"call-name","index":0,"nest":1,"file":"/tmp/tmp-1393055-iIZ6mVNDGppN-.R"}},"arguments":[{"type":"RArgument","location":[2,33,2,33],"lexeme":"i","value":{"type":"RSymbol","location":[2,33,2,33],"content":"i","lexeme":"i","info":{"fullRange":[2,33,2,33],"adToks":[],"id":27,"parent":28,"role":"arg-v","index":0,"nest":1,"file":"/tmp/tmp-1393055-iIZ6mVNDGppN-.R"}},"info":{"fullRange":[2,33,2,33],"adToks":[],"id":28,"parent":29,"nest":1,"file":"/tmp/tmp-1393055-iIZ6mVNDGppN-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[2,27,2,34],"adToks":[],"id":29,"parent":30,"nest":1,"file":"/tmp/tmp-1393055-iIZ6mVNDGppN-.R","index":1,"role":"el-c"}}],"grouping":[{"type":"RSymbol","location":[2,15,2,15],"content":"{","lexeme":"{","info":{"fullRange":[2,15,2,36],"adToks":[],"id":20,"parent":30,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-1393055-iIZ6mVNDGppN-.R"}},{"type":"RSymbol","location":[2,36,2,36],"content":"}","lexeme":"}","info":{"fullRange":[2,15,2,36],"adToks":[],"id":21,"parent":30,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-1393055-iIZ6mVNDGppN-.R"}}],"info":{"adToks":[],"id":30,"parent":31,"nest":1,"file":"/tmp/tmp-1393055-iIZ6mVNDGppN-.R","index":2,"role":"for-b"}},"lexeme":"for","info":{"fullRange":[2,1,2,36],"adToks":[],"id":31,"parent":32,"nest":1,"file":"/tmp/tmp-1393055-iIZ6mVNDGppN-.R","index":1,"role":"el-c"},"location":[2,1,2,3]}],"info":{"adToks":[],"id":32,"nest":0,"file":"/tmp/tmp-1393055-iIZ6mVNDGppN-.R","role":"root","index":0}},"filePath":"/tmp/tmp-1393055-iIZ6mVNDGppN-.R"}],"info":{"id":33}},".meta":{}},"dataflow":{"unknownReferences":[],"in":[{"nodeId":15,"name":"if","type":2},{"nodeId":0,"name":"unknown","type":1024},{"nodeId":2,"name":">","type":2},{"nodeId":7,"name":"<-","cds":[{"id":15,"when":true}],"type":2},{"nodeId":8,"name":"{","cds":[{"id":15,"when":true}],"type":2},{"nodeId":13,"name":"<-","cds":[{"id":15,"when":false}],"type":2},{"nodeId":14,"name":"{","cds":[{"id":15,"when":false}],"type":2},{"nodeId":31,"name":"for","type":2},{"nodeId":19,"name":":","type":2},{"nodeId":25,"name":"print","type":2},{"nodeId":29,"name":"print","type":2}],"out":[{"nodeId":5,"name":"x","type":4,"definedAt":7,"cds":[{"id":15,"when":true}],"value":[6]},{"nodeId":11,"name":"x","type":4,"definedAt":13,"cds":[{"id":15,"when":false}],"value":[12]},{"nodeId":16,"name":"i","type":1}],"environment":{"level":0,"current":{"id":148,"parent":"<BuiltInEnvironment>","memory":[["x",[{"nodeId":5,"name":"x","type":4,"definedAt":7,"cds":[{"id":15,"when":true}],"value":[6]},{"nodeId":11,"name":"x","type":4,"definedAt":13,"cds":[{"id":15,"when":false}],"value":[12]}]],["#sink:output",[{"nodeId":15,"name":"#sink:output","type":4,"definedAt":15,"cds":[]},{"nodeId":25,"name":"#sink:output","type":4,"definedAt":25,"cds":[]},{"nodeId":29,"name":"#sink:output","type":4,"definedAt":29,"cds":[]}]],["i",[{"nodeId":16,"name":"i","type":1,"definedAt":31,"value":[19],"iterated":true}]]],"globalEnv":true}},"graph":{"rootVertices":[0,1,2,6,5,7,8,12,11,13,14,15,16,17,18,19,23,25,27,29,30,31],"vertexInformation":[[0,{"tag":"use","id":0}],[1,{"tag":"value","id":1}],[2,{"tag":"fcall","id":2,"name":">","onlyBuiltin":true,"args":[{"nodeId":0,"type":32},{"nodeId":1,"type":32}],"origin":["builtin:d"]}],[6,{"tag":"value","id":6}],[5,{"tag":"vdef","id":5,"cds":[{"id":15,"when":true}],"source":[6]}],[7,{"tag":"fcall","id":7,"name":"<-","onlyBuiltin":true,"cds":[{"id":15,"when":true}],"args":[{"nodeId":5,"type":32},{"nodeId":6,"type":32}],"origin":["builtin:assign"]}],[8,{"tag":"fcall","id":8,"name":"{","onlyBuiltin":true,"cds":[{"id":15,"when":true}],"args":[{"nodeId":7,"type":32}],"origin":["builtin:el"]}],[12,{"tag":"value","id":12}],[11,{"tag":"vdef","id":11,"cds":[{"id":15,"when":false}],"source":[12]}],[13,{"tag":"fcall","id":13,"name":"<-","onlyBuiltin":true,"cds":[{"id":15,"when":false}],"args":[{"nodeId":11,"type":32},{"nodeId":12,"type":32}],"origin":["builtin:assign"]}],[14,{"tag":"fcall","id":14,"name":"{","onlyBuiltin":true,"cds":[{"id":15,"when":false}],"args":[{"nodeId":13,"type":32}],"origin":["builtin:el"]}],[15,{"tag":"fcall","id":15,"name":"if","onlyBuiltin":true,"args":[{"nodeId":2,"type":32},{"nodeId":8,"type":32},{"nodeId":14,"type":32}],"origin":["builtin:ite"]}],[16,{"tag":"vdef","id":16,"source":[19]}],[17,{"tag":"value","id":17}],[18,{"tag":"use","id":18}],[19,{"tag":"fcall","id":19,"name":":","onlyBuiltin":true,"args":[{"nodeId":17,"type":32},{"nodeId":18,"type":32}],"origin":["builtin:d"]}],[23,{"tag":"use","id":23,"cds":[{"id":31,"when":true}]}],[25,{"tag":"fcall","id":25,"name":"print","onlyBuiltin":true,"cds":[{"id":31,"when":true}],"args":[{"nodeId":23,"type":32}],"origin":["builtin:d"]}],[27,{"tag":"use","id":27,"cds":[{"id":31,"when":true}]}],[29,{"tag":"fcall","id":29,"name":"print","onlyBuiltin":true,"cds":[{"id":31,"when":true}],"args":[{"nodeId":27,"type":32}],"origin":["builtin:d"]}],[30,{"tag":"fcall","id":30,"name":"{","onlyBuiltin":true,"cds":[{"id":31,"when":true}],"args":[{"nodeId":25,"type":32},{"nodeId":29,"type":32}],"origin":["builtin:el"]}],[31,{"tag":"fcall","id":31,"name":"for","onlyBuiltin":true,"args":[{"nodeId":16,"type":32},{"nodeId":19,"type":32},{"nodeId":30,"type":32}],"origin":["builtin:fl"]}]],"edgeInformation":[[2,[[0,{"types":65}],[1,{"types":65}],[6,{"types":8192,"cd":{"id":15,"when":true}}],[12,{"types":8192,"cd":{"id":15,"when":false}}],["built-in:>",{"types":5}]]],[0,[[1,{"types":4096}]]],[1,[[2,{"types":4096}]]],[7,[[6,{"types":65}],[5,{"types":72}],["built-in:<-",{"types":5}],[8,{"types":4096}]]],[6,[[5,{"types":4096}]]],[5,[[7,{"types":4098}],[6,{"types":2}]]],[8,[[7,{"types":72}],["built-in:{",{"types":5}],[15,{"types":4096}]]],[15,[[8,{"types":72}],[14,{"types":72}],[2,{"types":65}],["built-in:if",{"types":5}],[17,{"types":4096}]]],[13,[[12,{"types":65}],[11,{"types":72}],["built-in:<-",{"types":5}],[14,{"types":4096}]]],[12,[[11,{"types":4096}]]],[11,[[13,{"types":4098}],[12,{"types":2}]]],[14,[[13,{"types":72}],["built-in:{",{"types":5}],[15,{"types":4096}]]],[19,[[17,{"types":65}],[18,{"types":65}],[16,{"types":4096}],["built-in::",{"types":5}]]],[18,[[5,{"types":1}],[11,{"types":1}],[19,{"types":4096}]]],[17,[[18,{"types":4096}]]],[25,[[23,{"types":73}],["built-in:print",{"types":5}],[27,{"types":4096}]]],[23,[[5,{"types":1}],[11,{"types":1}],[25,{"types":4096}]]],[29,[[27,{"types":73}],["built-in:print",{"types":5}],[30,{"types":4096}]]],[27,[[16,{"types":1}],[29,{"types":4096}]]],[30,[[25,{"types":64}],[29,{"types":72}],["built-in:{",{"types":5}],[16,{"types":4096}]]],[16,[[19,{"types":2}],[31,{"types":8194,"cd":{"id":31,"when":false}}],[23,{"types":8192,"cd":{"id":31,"when":true}}]]],[31,[[16,{"types":64}],[19,{"types":65}],[30,{"types":320}],["built-in:for",{"types":5}]]]],"_unknownSideEffects":[],"_ambientAccess":[[15,{"reads":["#options","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}],[25,{"reads":["#option:digits","#option:width","#option:max.print","#option:digits.secs","#option:useFancyQuotes","#option:scipen","#option:OutDec","#option:*","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}],[29,{"reads":["#options","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}]]},"entryPoint":15,"cfgEntry":0,"exitPoints":[{"type":0,"nodeId":31}],"hooks":[],".meta":{}}}}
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
{"type":"response-file-analysis","format":"compact","id":"1","cfg":"ᯡ࡙䂼ࢀܠ墠⹰ₛ⨢灓䤦栱䀭&℡ᤨ೨‶™堥樲Wؠ㰤䠧〬檧ᅎŢ尵礻ᬅᜲ╌⋈夥峴獊嗳䧊彬⢳ʰfጡ䊐Ōlဢ䲙獑җ㘱瞠傱▊祵ᄨ咸䕍ᖳ䮦嗵㢔ᤉ㛎άᜀג䀢㰠ተ噧0䨫րٔᓺ僪ö⅞ᐭ䬱怫熆㢀⃒*呋བ༲⻱拐挗笧䉬ᙇؠᗢϧ玑ᥙℋ⹌ṧܴ眱䋴  ","results":"ᯡࠣ䄬Ԁ朥ᢠ⹰ڀ■㚑䤦檲ⲐŒ≎ĸó⻀ᬵǸ吠拀ຨ㠠禥Ꮚᐰᨀ㢦瀠‣怫₱⧠ᝪ劭᫺⨡䲂ƴŔƄ¤ȄȠ峀˙憮牲凃㮓✾㸢䉧溔㤦⫋㗈L⨠ጳ౬怪ဣࠠ吡稠䄽ຠበเβ嫹籡㉮唦㴵᱀૦ᗨˈ඲â፼仂⃎晀吮㥳䰚呕睎⽟аⱊᔁ甥⏈兕ਦᬧ䲛敔Ⲱͳ敫玱畖Դ㎿Ⲏ㔊瀍吮❔ٕ垤柺㹃㻲䒦椾†犍倅㦩嬻䛈声←厯⩔ⵖ䏁᭸崹䰸㥍憅䱩玭፿ᯄ偬ₔଠH₶\"晠ȉᘠ᛬φᥒԳ•㥔ᘵ╱䢬G䀡垅ᨰ*淤楢ᴠɃဠ琠ከ%筈ₙ㺷ɸ၄ᐩ㇁瓔'〣䲰䴪勊偠捠྅ϳ䉔%灣၀Цӑ畀▿䬣嵀⋔䪡涂尠ّ窍ኖޥã㭯刏笣㉂嬳ැᠺގ᫬㑗呬䝉䱑ԣ䆭ӿ债ܵ〈崧牬〱ᆣ孃੾㵼↢㕈⻈慉᱊㝸暔纝ဢ᧺ᢖ珝瀆砷ڮ噧秫૒侩涾ล喱层⓲䇻㺴ۡ䂁ન೾盈⺕∬≄皠᫴㷣喈⤱΃䂈ෙ၈䈡䍌٣✳⍃朻⊋࠾Ҡăⶠ匠᜺椦ⓩヶ⇩㤾⟩Ա⹊▉❉ᕵⶉ䂱氈㭎悋᝞慳桁濚ཤȠ⠳沉伫斘潛檈ᾆῳί戙㼿栛⡠᥻ഴ樧䃀攧ഹԣ㢤Ლ္ኧட欺぀泫ザ⛪㦎⯨ց⩈╉⭈ᖅ╥厚殰氹朣咻⇛攀ላൗᒠ播棩ゎଇ崕ᢢ庛ȡᵈ༘䡴䌢㊙ᒣ⋋⎉浠攠⤧♢摝淠ཀ恵悾ẘ㵫涚澛招呱ᎈ彗標灉ሤ浢ఄ᡻⪥Ⴃᄤ㤃ᲆ焓ၥⴂᮅ䢧ᇆᄝᘥ杀朠〹ऺ⣊࿋䜮ჹᭈ˹嬻❥᝾殡㹣䧁ܺᙛ卍奘杙惛梾枠ນ仚㝿ᯘ໖ᐻདྷ實⬞፵ԇ宑坦幄嫞曶ႍ୆粺佔ڰ˄悹嗇ჾ坔メ喧ۓᾦⳂᎆ䤛ᅤ㌊ᩚ䁣僧ຨ⣒壂廦㤎‖偠㡄὚㑑䔆奅惟渱懴墠ᇅᤧ⃯ሣ惹叆㈔ᢆユ➭炫ᡧⲲជ䣧ᎋᲬ渷✯ቻ弁㨣級⠵㳛∴碝㢍⋭䎉护屡ኴ劻勊ᖴ㳼头䂍䡷૒ဍ纪囯⪮㈬ᚎ㸮秶忭ဤ㧷؎寅儞咆熼ᾮ嘑屮㘉噶㒫㢮ᜅ嫕ⴿ湶絆充揉㠘叙㺾ᖳᘠ䚢㛌⚲㗍॑㇥ጸ敏ൂ耛䧘湩⤶糎䛢㻎⛲㤆⯶㽽ၦ๮㖍⯊卣⊋䵱畧ࠪ℠倮怣嶝ඬ㗿㷊㾭⋇p޵ⵃ㲅۪䶏㐰晧絠燁¹極嚋储歪㚖䘜羡ട䦻ΰߚ࠯⩛⇐ᓯ䃖丢瀻級図羯椲⻔⁡ぢ琢䉎惄㚠ý䈮恷ᅡ唭其㤫⁐晔ⵢ㙀֡摉㓐㉐水ǩઅ搪㨪ɩ恂⯮㗇ۢぅ䃅ⱦ᪒੠摣੺佨຿䤐ᜠ䀠Ș♊ࠀ䧠.ෂႳ⑪ᷥᅒፀ⚱Ɣ㋸確ȏ⠢㭴䊠卣i₀庹注ᡢ您̆ἕ恍ࣱ嘤࣑⺣ぢᄴᵱ砶⪮㋤档శ卣ヰౡᓧ⎝ዒⱏܺ♮㥱攨ᘮ撔։擮ቿ䘠怣匄ฬ䆉࣠ͬ㒨ౠ橷⢍ᨤἶ⓺㔂稤ݴ倁䆟䲭൒懌◆瑺厤炗棭剑ጰ纆ᩢൊ抌㘧㳚Ř砣ِi㨬⥒⠳ᩋ䃘勀⡗Ꭴ尠䐩䔨வ⡑ᎉ⥝ፒ㿸㵗䚄尢煞摬㠠®椹ⲹមᩇ狅咓䆜冻޳ₒ睺灶⁥佈ᶴ榁㡢啜ᔶ≉䂙☪〪ਸ塂჉జ嬒啍ٛ຀䂀㄂筪勰唡ヂ⇀ᕆ墅䁨▣娩Ų曡ၾ掵᳒ⶨ࣒⁅䊶Ⱆ⣰ଢ羸׏樠⃆壑⎨䦟ल᷁⁒ص玅ᖬ◠㝆楉ຐ㊏兊摍ጟཱུ䵸㒋⨠磈Ө\"砽⵴㕿㏐喅ᩩ睴乻瓚嶒⻏ǽ⳱㵥㥱ᛆ唊⨬㩲嬙䚙ຢǇଣ᥿Ѡ㽁怳व੮ᗃ䥋烒堡⦥文区⡍ℛ✱卲善妵⻄Õ⛴ᆒ唂垃ኽ⸌㵴⒦冡䛃楋✷䵠㒑㶈数Е絲}叺哣歇䎩⑓唋հ倱椠㭹ⴙ⃚′櫽⬣Ε᎚梒漖瀕᫸ෛ娋篔ᭉ≔楽㘺ఠ䢂̅狱ၮ䙋ᒣ䭉ภ⑙畲Ὁ⁞⺼࣭౤䱊〴⯓⥦਽Җ塏曹⸥ዸ嗤忺湦ଁ⢷㆒ᗺ⩉㛢ⲍ䡷䔤啊緊୵⵱䍵᛾璈㋆⦅㑟ሼ嗪㳗㔙㭈緈ຆ簈䬈ᯭ᥸ⶨ㩻ᢉ嫨竕㞍㜮籋竓䢽⍹䧄せ⟈㯍▕坰ㅚ愊棿濽䗻痧升寋⚇㌔⤕瓠⒋ႈ泹ݤ璩帛倧ᓳ㎯䃶㖞亍燿䡍⁽⹨㘫旄橰瑬ⵤ䳉䤼ֶ澼㛶ⁿ᧺犀ᛐ煯䓵垊呸焸塕㣑瓺㇚硉㭴櫺㪮ⵉ冻滾䐔䏽Ꮊ㐺័჏㙉⣰ㆊ䐊㺩Ɲ㟺ⲿ帛媟笠砮޸ౡ宺䇛Փ嗰⯨Ꮶ⎆梄᫘恄᪠౻䈞ἓ瞻珈჆梑䩐悭ᅪᗂ摼挐塋托㬩㹦ᓞ嚏⩗猬䋱撆⛶⻼♝敛⿨沛津㧮܄淠ᓏ䆡ᨓ⅓寈㙇寎篕⩯྘癮粼פ嬧懵ᖊ㤋ᯐ柊毶瓧冮啾旺഻烾㏴㎗嚞ᬌ祖ᴚ㗾䮾爗᪻佐䎠爝䦾ᙤ縼䋪⺽䢸䘜ủೝ淐皗ℝ主㞾攟ựㆺᘒ尪糘攖坛⤕橪曌ཾ佥礋⏼㯋ʑ㏪㽩䶙箳ᘖ崇ⴞ熹痛∣⣯歼㤧࠲⯵῵ᛷ䴶䋋ʭ嫴⷟䏄㟖碌ᛐ梮ჟ廓秼凋峓ᯗ㬯ョ泓䩾瀚够ᒑ䚎叛㷭窐ߋ㐮ᮈ⾲枿甌⾫澋䏵⩳炐淨燤᪘埱杯◶᰷䶚氜㢋च剄箆䧁杳㊼܋䴝忾ⷷ㭻〱ⵅ箾笁孨箾匉昷唎π尽猒嶵㟮ఛᘵ睌旲ᰵ糞ᑥ㭝䦚圭紶ډ⾋盌尘㸋䇝㗃㾋࿵⑽㺏櫗埍氏簍Ἕ䗻抩弟⩀5ᚍ率ᾇ㡓䭝䢆㭯㫢寽Ƌ瞔⬧傭䞄཮㦺呜暋坔௲厌璆焸筝䖬澄佯壇尌7挷㨩䨢∁ἵ穣嵽琀᝺ܥ佝㌈⭊稿䞕䠉䝱楣䜽䠍坶竲墽㇃㌤榗䕔了⃏笭堍ᐱę⢯䴤搈᝶ٯ䖕吇熜穐㶝䰾䃚ك䆢榍ݬ孮哌尉䞅欏乽毉ツ宐㓌⠇惽ј㥼⇍㽢㩕引࿈㞖⩟哽嶆罫㨕吜㔇Ⴘᥛ唥羂孅އ䓜〽嬿㤁後瀰༴ܾढ嗉ଫ夋䢼㠸䤈秒傣⾎笡⨅٣愿㜯᭪䪣എ瞑篈㺢⸶䬹ᣣ䖼ش棃ۺ侜瘲秘㌝临㵓砨⧢䈳㾌Ӧ峉┉Ⴊ㦤ⵜ㔳ँ礣忭䘆儅箔㆜㐌ベ稈⏃夹声嬌㵌持彩㯸⟵婮愝篮䲂⬋悱䛔㼂ḻ䤁ޣ伜涂㞇离侔ᜅ㜰ᩴㆂ⎋羑妎ʢ‣␰ڜ尅儴ᾊє㨣梆䢱ᡀℍ䊌䄋㊄ⴣܹ烌ӱ圣瞏⎂䗧䢢攼佊㮰≂ਹ佘䓰㏂䜱ܶ䒖徃欲惦⑷埃檅愗׷䬃䲲㵡䝗七ጵ㍑۬㻬刻潻㤭嫂甋⣥ܶ喃䴆撦▷䮂娺洳䚸⣜ᢸ㤕✼⁲㪾㢫п宝圳ギֺ⧜㰿⽃ⓜ⓬⊵焄媜∝張絿䑾怃ℴӹ⑛庤㝎ú╊㺲⫈䢴♢䴲ᆴ䕠箂⽲℃䣐筚③Ծ䍂䕝咳┲₪䙲㙢犿Ⴌ竤⑓ࢾ撣╒⨂笶㤝ࠊ⇢Ⰹ㔝砬㍽㚿撪暼⧓挷䔜䝬⹕ḉᔙ䜚ₜ㒴ⳗ㦶䕳熴归敯屍娻έ䟔㕲㖰䝣⛖ⷂ昹㽫䘅廒紷㢻╘㈂氄ᓡږ㯣笋焛簘㷲〇礀䐢⛽⨇甈᪢ㆱ耍⒰ ེ৞䑻᱅橒Ņ你碅㉇ੱ䨢湈㉚ᤩ佅ኇ煒Ấ佬挺㍁Ụྃ⤦獊刉灴炄䝜㦌玀盅ᡀ熰Ⲽ䷥穑夷痧㼇硗㥊炸犅♃帲ఌ侘ᙁ稒乸䉆䝕⇅䷌䛇❋⨖䶄丶䯧䗫䴷㴇䱆嘻䧿㱊⯺榧䯼巆孃⼄⩜叅ぉ嚇䬘簊ɕ縠ㄨ䠘݀Ʈ琬倆ᕛ֫珛зヷڨ৤王䃔ԣ噜定滮פ䣬猹㍅ՙ䰏㨵ᙞਕཻ⍤㥖㧋䷴䖷Ӊ㤼爈涧㥁榅ㆌ䈇孆䗮⥬瞇䑌份皰娷ŀ妸⸼犥噈▦๼曇充㤤⡼儴䓚ᔵⰲ笅擊燶ল坅◹ᔸ瑲剴哃妊ⷝڴ嫫┽㈘健瓖祌⠿ᐅ䀥稙䫂\"䦆娙ས纁㉶ᨹ呔Ž䯌媱偍䙵䪼寵毕♶渀嬾佊↙፰尅峌࿏猉’䗮ௌ玭ᵹ櫊䖇ᎂ劮磎ಈ巺変桊癣୒啉燈偪橘婞䉈乭⫇ှ᧯憝⪓旱兊兵㉅檉ᷯ埓⪂喉಍絢⩊抭㲋採橽ᧅ㝮榐殔弞䁩斋ટ怹᫧ㆀ⪤凕燩Ɔ殖夅బ嶽਩ᡱ睈ⅹ殙ⶹⅱ䪀狡峭ࣉᖙ㈯ṅ⦊⎍⮄噥␐⦂⬻潅ᓉ፺⬡坑晌ᦕቅ堙乌䎎੔Ꮥ㢈੸⨷梭Ⴭօ⩄孚䛌湫⩞征⊌冈揈嬑翉ẋ剏ᅭཀྵඕᬏᕩ᧌䶔殓∠姉刢毾❖ᡬ㍠⪭勭摭ƛᯧ᧭䷏浯婼唾ƍᶜ㶥帅冏庘尒嫕篍㶃氁媭⫊䍻橨圵⾋牡᭼ᑭ婉䆛㷥᯹犓殍᫫哭攉⡩孂夕玏煲䰍彍安坼字攍楎掍抙ᑑྉᡷ橛埵Ἠ඙᪦堽⪏業ᫎ坭䢩ᦁ嬎吵⑪箺㩲᠎ຈ㥶㯙垱䏍㦟ᰐቩ↌⟑㩡傍猏Δ箨劑⮉㶝㫧匍⭮⮃䈾᧵疏㞊Ⰸ巽䙍瞖⮯偝┈彤ᬋ媍㫨獥嬊孽拈⭨巵坝ந⽥叠㳝⿋⾅㌀㗍ྫ᎟嬗喙⽩幯君咅⩃翘ቂᅲモ咭Ⓚݲ⚄墳⒌⛲᳂ሷ┣⬢㺷䀹Ⲧ⦢ๅघ时⹪炱䶪䁖䶔ֳ嚲摨⪰ଳತ攰ৃ㇐㣖攂⟒愴Ჭ冮⟸ⴷ▽敎⋀᙮㣣旵ഒ⠠⾻昅⼽⿭䊙箫ᦝᄕ㎂緳巑ࠌჴ୐ᗹ㴏㽧䬫嘝࿑祸孡堝䦉宀ؤ偣>䎃㭞峽粋⯚窪㱭ᴎ殂ڡ忹฽羀穐㱝ⰽཻϧ幵ㅋ⹶⠒㔕⨏佦᪺偳㞎疔۵国↾箌➝壣掐ݫܟ⛣͍哸㨹吹ˏ䑵简᎝᭏ᖔ糂㵝砻獺㐓剱珉୯窆呙ଉӺ吒㐣⨌瓣㫗ᓽඈ畨枾ᙳ三㽮媸劣㒻唚ޢ㦣梾ᆋ⚔ᜓ岿峸ݍ右㈻甓媷巙ᘈ公ݝ崓㿈䴉᪗哣⠗澕獦廣吼焅妿Ꮳ玹,洃娡旈擰穝檽䷈䓮曑៕⠏㱡枮咓䑊ᝪ♫娽౏哠ᜒヽ娈甐⮡㥣剌⌓㍻婳呺忝ۥፑἊ斔卫庳繿ᥱ⬥㤫涫愛⟢儫ᚾଘ⮚㧚纼㳻⫦㋽ኹ㊌埪㺫尒䳠⍉宫愋ᴟ厀檅ⱎ⢍៏彫對奦㮖㎍綽䅻笾桍Ⓘ↗᛽䀅寈ૡ噔ᮓҍ૷⟥㔓瞎⋸ᜈㅳм⫲޵㌻㙏糦囧ᗋ䍸枎器㉋ණ૴᠊劋獪捸浽坅೽㴍ݍ㝋᳿畿䏆㳣佫䳾ᘶにࢯݩᝃ尡੸❪李㊽彻㎟埖㒖♺王㘅㨻䎸ⓤ㛩᪓綏ᳰ⟬傻暬侒㚋㪻硿✇㟞塭⯸糫䫞㲣ᕽ猌㛬塵勺Ἇ஁兝㵾孪㘾㒋፬䦙ڻ㭅岊廭ܥᶻ筸ㄆ᜛㶫妸络暯尓▸竡矝ケ㩸⻶曌妽梹۱欐ḻ̉漗笗㟫拸懹皥㝻灻编嚵奋喎䫧㙵姍᳸⫯㐓㰭牙㻷垵ᗥ殿绥㟟㕻絿则㠐㩣璍᫼ុ㎭♞೫໻ᮛ砹眙猀珅᝼Ὠ㬓ᄎ⸻ʀ獁ᣕהԕᘺ㐋ර竮ຖ吻惈ላ筗㱧掺猙⊙㟇㹝⳺歠㞥᲻䭧瞷ᣧ樼曭囀班伏╤匿㡻㳏⫻眤焕䥛ᖈᚍ䀇ज़᭠དྷ⃻⬨ഋ㟠爷䡝⨝ߴ硕硘༂ວ㲧啽༒杝㘇䬋ᆸ➲ᎇ簉⼃竷㇧෿㋶癨瘅棽燱㜃㢛瓞Ἄ寋㷥慟䧣㌴猓敟Ά࿦㸷唎媞㵷緿᧠坕〷嫎◽孯ㅗ浻ฑ嚁㭇䘊䷢អ绻ᕘⷺᚶ祓塚㫮᝸㥷嵛票ሬ籫⍘繴瘢㢽⇚刈⛐縳䗽懽乖ᄇ碾㨇ឲ㜇ᣙ嶋盶㢗彙ỽ࿈烧囌灵澴糅寚眔མ熵嗚㻧伦碯⚐◵㪲知㚹⍺⿱祇Ὼ昉漻㮷せ搕睦㇯㯸㬃潏ṷ潮໪࿽㔱瑚⏠஡糷淍㘞ᕰᾧ痼ᇱኚ猇墘剨癖眷熜☂㞈罯撘日眪㮋࡟䷴ܶ紝篹⸗晩缗壜几乧嵍ᢊ珅㙱㟏⅚᷸传礍塿Ḉຆ疋吒曱⿛㷝建㷢༥畷柸緱ᛆ幛幒䞌㬜㥫㍜気佌姓榜ۻ々秷䖙ᵪ廃㜯Ǜ寠ổ畯ᶝ␛忕玣䎚揹♀箯㎛工彊㞻檻瞚幈繿જ㯱ݔ፯ᓜ੭㽋睿欛⺖⽑囯Ğᓰ㽢爿桙ᘎ竪琽ᵟ䐑䰞繯ۜ栕俓礳崛波弼緷梜羑㻵籏佝仹㛋粗忸㏡幎禛ນ᯦稼焛˽២‘矿⚺㰀繿嫳朏㣼ἔ㏫澆㲄疇島䆺怀⯉廜䰃澗ٍ戗班㽑嗟猽䣮椋ᐉ瑟䙫⧇澏ڝҲ奡䮅涅玬䤞紘倄⎡ɐ硿榕ᘜ攕翧㾆䴏珇吡嬙㙄௃㸥㭗梠巍䠯㟫䝮糶熯䳞減ා羠繀宔悗ᠢ倒㏭ീᶝ烁廞㳙怽㯟ţओ挧⨢㍐௩ݗ巎哿䚖耊ⴄ䣜ˀ竹梟ろ䠒䏮䄓籎啩嶎Ἒ␴֭曚窐ᙟ㜣ᤗ瑶㽮㶣眇䐞⮛⌍羥期殍扗⠌⼕৤đᴿ眿弞䠤吶㮺䇯硺槀峽瀖ᗬἭ᱃瑐㘎บ㼏ྠ粜᪖θ⵩畆⣬㊑෺⊱嫁ⴱ䲇ᆠ撽Ꮐ䓃⣨歁㒦㚉䥼㘠䭦㠲ʡࡑ䒚ᬰ亂⫨䵁᣿儓ೖ☔૦網沀ृ䑇ᅘ澒ᗩ竇㣱爰Ü㈑䓮〩欃㾥䇄ݸፏ৸稐Ꮻ坺ɟ咭姡睚渃翝⹷ᦐ዆♽縑佽⃨తએ䝁樦䀃揂暎Ӑᕀ䞣᎓淵焉Ͼࢿ䔎⠤猃f䅍积掳᡼渓桟ეȯ僠‱䟪欆៑ŭ㥸ዷຜᐮ㋣圫䈫焅䧡巹ㄼ悃慀䝷☀䉣笗࿧䄃㸀ਘⲱ䣙ᖏ碗㻷穤Ἓ㑣╲࿿㝔㲹૸奁攤縆䡨ພߓ您恣ⲓ䩗℅糑㋳䘎坺〲⡤㪩箲抿㔌ܯᡓޙ污瑄℞扦垈䲧ᄮݼᩧ㽽咨䡈ࣚ≱牰∱嫸㈰濋ᅺߒᑀ溌∮᏾༨䍅动ㅁᢦ࣪瞬囃礙检䜣傭⑚Ô浒ழ㰁瞹唇䢉⻊䘮滈巃⟲濡梨嘑ૣಡ璪氿㏝䆎⭋潠淣纭払䂠ʳㄴⅡ晥簹碊窌䝆Ჟῢ㕑牆䢻粣ഴぱ‧ࠌƻ懎䞪ᖶଢ଼ク䙖ä捻෕䥱哤堎䱥⺹䖖ᐞ⛂਒䶤i涕ఛ䳡䲺വ㏖༛穒暈筼ᚮ積䭋䌲㇔ⓞⳤ̳■兒武ᄟᾃ૲㙀Ⴤ掇न⏞㽧䈽Ⲑᇗ箯昨徽帬䙉Ⴧ扲಴⹑甦攵硿ž䓂᳈暽仓⩝㽬ʑ೻墎疺ⰰⱩ慤䖼ᕠ旂斫ῦ烊≷࢘㄁ߦܷ㧅৙㭖ᒫ㗼ࠩ桋磿⏍狌〈磛ܾ㶮嚑֢愸瘬抨䁂⤊⃄坨㿾沛ⶃ㯂光䚾⟯ƣ栯择䃵挃狴⎑⡪缀⁮㇔䘆᥏ł䞯ၟӛψ૔⬑㻘漶≽然㣱Ḩ揂們㉍嬼㸀䶅呢濦墻粛म磚ᗤ倲傮㹁墡፼ᚳ噑১₾籼঍䚧捄纣緗䥈⽷ϑୣ巩㱤璳䉩凧䐹ቸ冲䑬㡄䓒ᶏజ⛩凚ҹ犄準⠅惤掳⊶㥅䓐䌒䱪⿬繧̿沌⇠ܑሤ缳䣷䑛澁Ꭰ熿屩稚⒰ၼ熱◂ᝄ䙂੫䕖ᾙᱴ侰帒㶥⦎俋ș䛂⮤槃楨䏴壐淒仜㌞ে洵剮滣筝⧤䥲澫畉ࣥ緯૊⢾坆檰媟焧☠᳴懳呬㕖喇∽圊㕡楤它ɫㆾ䞥ᓟ㴂⪮⅃ᣴዓ൐㽱㷥ゼ㢊⨚◫恤旳撯ᙒ䣼召俪 䥐᤻犓懏䓖杤哌ቬㅘ⥿䍢ଟ圉∧檹⟈ु䓦☸斄籫がӮ剀䴚⩱廆砾⩠᧾䙁ၰ䱳刕ᏩⓉ号঺㺊㧆࠻濂槩❍ᬬ冂➯᱑಺ʵ療㮉䘦皾≡减❝ὀ乓潰䃴ᔟ卟ྌ㒹湦ᒾ嚀ㄭⓞᴏ⢂㱭◭哦㐜伬㊞燧⠇ҏ樔⑙ᗬ䈲䃪⅙睰㍑ୂ∹璅ี侽窘⟣ᢄ愳᭮婔撽古ୖ㼑䶇԰晠Ɛ䠃᳧⅒ᕭ獪瓈峩䭦⻉範梻ၽ㇩擨ᱼ叒ォ㭒㤘⎀䴆ヹࣅ緃的㹦ܴ᳄烒獱䝬Ⳮቈ亦⑙ú嚾๦⦱教旔䲓⫫䝂攘泌丢ㆱ㽆̊㩧᤾旷ᇨ䞂帕ᭂ㲲泉侊㞎Ⅷⲱ䙧⦮擦ᤤ灲溮坏瓥玱྘䞹瑧㔏皉妡标᝛ȃ䚫楖ⳕ叹ᒧ䭉椄亊䙺祡敯ᕇ᷒⧪坍᳅᱓䴖⧩⼈岳⩾㦗☢柜眒Ϊ❐˲狑䦆⩼㍹⮶癡᨝┳᫅㶓໖彅ӻ狵䫠•犤҅⡨䛕Ӕ䅃ݩ塇ㄫ⊉䉺ࡱ巁ᆰ咅ᢚ䛎ᥢ⁐䆩䌬Ⲭサ䢊ଈㄠ渴昼塧儓Ӹ拠ᇩ扎үㅭ䍼ㅝᎁ伹剭燋撽朎Ⴜ停䚪䯴ᴞ獈ࢮⅹ捇㞊ṫ䈃星ᢼ漒཭❟ⴓ牎䥤ゾᴄ䶶嚚礼✵᷋㞳潯䃘䌠叫䨪㋙Ⴥ人䞥禳ॿᩔ专捫䝞糸௔䧱㝩㴵劰ẚ榹╧ኄ砓㚩䃂䳇䊜ঘ㔥揄㈇䚍䖀ᕏ჌䬒戨୞Ღ䶛඾℥⟅ၳṮ始焵ሔ稪犓ु㴂䩢⯂䱅棅䚻ੴ▋䔹揈帣⨒睃ⴍિ䷱⿙䒴౸ṱ䖿旄嬇Ⲓᕍ㣂徊㎒⨒␦⸆疽᮰╟⯸儢权岔癗粧猺お⚹曱榲ῒְ䖘啟ثň瓟唍Ω䰦㢉㓤䆴屸ᤡ柁ጲ炒簐Ⓨ೹䮲⨾㔞ሇ剶㊉星᠟ᩘ䗪珬ᓏ㋸మⳊ㈥櫆玽ն▐᝸宣ි玵峄㤆䨺匚㶹ཧ㈾ƈ◾朓៲罓眭ვ祍扦⯴⋥ষソᙫ祼玣漜䛳䏪罉㋑牶⦅⛅ⶇ欸業䕨喓敄凒偈担挔㏊⬵㜵ᛆ涰楮▏➡ᑄ歪缑䩈劷䭓佲䪵䈵綹॥◱ᖂ嬲擫煎䳘લ⋯࢑㌁▄ⅿ敹䖢喼儔妓⫏ⳗೝ㉅⨨⩵ኄ敼熙䖇ᑊ囊嗓㓫拈㤗௠ຆ㍵ᅇ㺰叏唪䘭ᵄ䎓哈䓟勳⬦⢤䵩淤㒹内䥝昢嶊氒䥎狅ዾ⬶⵷䁵箦噼₍ㇳ枃ᘺ洳㫏ᵘᄉ⯱⨭㗵ᢶ䍵疘㕷ᘂ咔璊冭磐糶㋀䥞⬥甅畱▗▦垤呢䧊瓋糜檠⬯ਥ㓕ၷ䭶օ煆ᙢ峒涊䋌㓃櫆欛⦍⥕ǅᢱ涕槰ᚂ兌䆓৪ᝏጁ檹䶊ⲕ⵶䒳啥痘ᔕ⾢河㵈曖䪳ϓ⶜䠎㳶䴆ᥴ᧌哣ᇪ晄狨⍞櫄㎵䵑⼁毉歳Ⱡ繶ᘷᰢ残䅉⋋᳔⪏ⶵ㡕Ỵⶼᖃ槶杊厒柋孊㓔㫎剟⡭⪦枵孿疛斉唺帒焪光⻞竧狹Ⲭ䖉ᦶ浳ড়旉ᘎ崊樺⟷⇛ዓ橯⫹㻹Ѵ絲掞ٽᑥ晲䷜梏䫌䛥⩤狃⩕硷啻൸焵晜奚渺嵷㛏竈卷燅㣡ᐋ楺◈娊②偺攒䗏⻄嫮⮫ഥⱭ䫴⓽⵫喧嗚嬪䛊⿍硑વᰖ⫓㦙掄乷ᕨ㕚㝖唚曫祉䛀粦ᰃⵅ㻩ॆ幷䆛തᑎ岊暋䯈╆યᮿ䣽㯭硖౸䎂妥硶ᩤ帋渮磞勳殈漵⩍摴拺⥼ⷋ摅婦朓ઍ哒䛊Ꮥ乫㹭㣴窺癥䷽㗑巬紊⻄圀᭻仠⏙᝗瘴㶚橲昩卌畺濨㉣紑ᮚ矽⛕ⵔ䋹ㆃ㔪㔠刐泻ዉ⛚竇ం楃㳵廴㫴啨啅旼嘶䭪妉䷂竜実⡋䀕孖ÿ㍤櫜㓕囚敺庋䇐盼⒙⼥⾵䃕⓶䆿෍㙭帶劻㭊病୕᮶琭☍滵廴䭹畉㗢嫶孺桏緓̛嬝ⲛ㫭ᇅ᛼⭰മ㒡单㤫ᔪࣺ僮䋤㇁㻁亲ᨼ㏏┝ა儢ӣ⩑㒪ॾ䋔ℜ䞥禱硺ᢒ撦ᩫ劃㳚扌壷㈥䏄⯑噥䜹习冃䘻׌ዂ䯩㺥磩䪽捁䫱≾㢴劻ͬ㉼唽咮漋➌䧍䔒孍䮰㑵৕滸ޞ喤皖屮灻΋◉罯ஞ櫇㞙޵婵絾ᵒ堳儗රப䟢ໃᓁ淬☽⦵ញ嵨䷧㠙弎橛Ἅ⻔ᜃᬬ槹≶濶Ϲ禿⸅ᚧ婮僻㞎煟⚷叝滇⪍ቴǰ侒㕷啓娒濒岊⻕㛁㊦⣱⛽䋷⃻溎㴧㖶匎䖋䤊囁䃀婎欗㲭ⱖέ䍠㷓埉坾暻劎槉庴੻欛₵⹇湼癹不ᖲ家䶚⠮㏌༅嫹沧ⳍ匔⫳佸Ṟ㞎堆挚Ǝ⿍໕⳿漗⬽ଗ佳澅疏᜕呮罻⾈揝省尛ⷥᬅ͗⏼絿淳㗳嵾会寰糁㣏䫳榎㒝ࡪᥱ祕巻㙕毖滸䊉嫜棱ᬊ湑⣝耔䯱䞛嗷㞧壸摺㠉仄勚婔満旍砯᯹ྜྷൗ㜿冞榺爉絞亥粚欖㜣悆߰⃺৏瓐㿘䂺吿淞໙笱桿ⷽ⌚⬶牺緧嗀㪡䨒⁍䷳匜ᮗ溠绝嘖᯾愅敨๦图示ḉ᧟拋簃欀皮┗濰έ㥥Ҋᛖ事搏႗㽯᪇櫰殕稔睸番ᵬุ㐡笚氾換櫼㯜ᯣ㙣䎵硘䣼΄璝埆樚㒈₎䚬媉棠樅ಯ⋿᭼䌼㔵呞䫺ຌ柟㓕ڀ櫋⩃紖巷ࣲ紦ླ᫁嗺Nᒙ廲勒೐歃呵๺႞縈琨㾱䥦ᔊ዇ળރ滵⩣Ⱜ硙㺂涯盓庾椌ᴌ䝬ۋ㰓⢿㷭⨗୹ࣳ嵿瓤㐞座ඉ罀㛄䞬ᵫ㕃䬔怍ᱡ姞༨ᑦ垊ซ撈绨⎤ᭈ懣縄啹䭥␆㞏凑敋爼㝐儅挏予篙㎬≙罭ⶓ៰ヒ怛㴼擟刀٬᩸泣椬 䭴ϡ瓠㉮忧䂹ෂ᫶篦潇␣扵妽潵⎓㙓刮䪛砾㝈ᇂݿᚓ㰭ⷖ⻼䔌ᴷ࿹░产ㄸ㗅ಬ䮺櫯ⳝ⁬幖ëጯ㘗嬶䶧匼䦥☶ᤰ檳ἷ敞䃷㶸ྠ㐮笽沸㿕Ỏ⟡䱤粅㮖⵰瞛⎷ෂ㰆䙆➏梉嚧䞑Ṩ炃盗晕徘͟嚺㩩矦∋墓⧰ߕᮝ⟳朖⧲备疋ယ㞞潜᲼⢒榠琖ᱯ䜡傮՛㔚䏠⭰㞾洦؍翑䈌⚅ᦈ悃⼴॒ᤛ掖ឬて擦㾫璖㈟䝽త琳儬绳唛䍧搤儩燇ঽ≟懘⚞⡤散梖婝ᾊጨ癡⑹淦劺䋃樑晋ᱸ笭羔፝䄍㶊倐㮸悧䠋㚟ુ䛤ᩅ㙓♖⼎峴᎓哢㺺君㬻ݽᦱ壙滉እ敃⡺楀帔ប䇎猫ͅネ⺻࡟ᖷ⥞㴳㒎瑎䛆း撃カ⋯墶ォ௕檱♥₰෻㤺憪ᒻ妒᧚橈寋ᧃږ濗㶵ݮ䕔甗絎丷圉緧〺⺏ਇ䟣ᰔ楳䔕ⱔྐ㐄伜㳹滆ᒉ劈凈暯ᬌ想♭ൟ⋬䍕ຌ㖙机䨺媌㧹⟿櫕⑳ぉ䕓᳷⎲䴅ᵉ挆剾冒今标䰲碳悕͜筫ு䷑㗉柺渽写㇫筄ᱭ㴓侮ݗ䃪㎡ྣᾙ䳳䍍႘燐䙨಼曡扏⹚⌑㐄ⳉ㥥媶庼嚕㧢❁᧒燥⹤䍐㾂ⵍ䶙Ꮬ䩦晹冑䦩每槫㮣ᭌ穽壣⏯璇奅禆䊸翋昉暷於篃Ɐ嵘ૡ⯡Ⳏ㧞嬇婸ڜ澌䜗滼歩巬Ő䬗匽串幾䩷䟫▌唒⩏ᡕ㑫窯䓖䴐⌬唁㤑帶皸ᆎ໧♪廮䉳੧ᓐ峵⭨䳵㯥榧喹坖威ᙆ᧨槓ᷭ晔ᄇ⭁ⷵ㲵䨇妌ඖ纭朜ᯒ恃硬䡽㓴൙䷔フ儶䭹㋢ㆦࠜ彺抳⩍㛙ഗ⭼✍㚜壦ݿ嚈疼⚬婪羓ᐬ॓೥䯋൹ヵ䄆奸媁斩嚙ᵅ坕⎮峲㤆থ⳩㕙皦੽梜喲杊尦桋➬⻞潽ఉ⻑囩庶典ᦆᗐ箬屈柽濔竟哿⯝䰭㩑䙷౾⟜槮⟑崼瑾泭䍉⃾㎺ํ㹭楷੽ⶅⲵ筙妺湭籮䋞ܛ妰滓㯡䭷㤻䎔憤㙼ᷳ⯋众磙⤓ᯊ㖫ㄕ䊦佹ຄ䋇ᛈ䑘痫䊏峔婾涮疝㳍狶㜺原疣欬密秕ถ᧟⫽寵฻㳵圆⛹ᶎᗰ⏮媯⤻⤗⻜擬㭗姶㉕嵦ⴉ斖禱㳯営皋峭㛈⋼䯾⾪㐽劷櫸獯⠉巊橛ハⳐ盷搚⻸㧍墆曽➗嘔瞚峮恫洏燱漍䭮漮㷦嚋፺㧗ï㘥ᷢ抣籎緙⻾ศ㘼堕左Ž厚嘆矖峲玣刌ᣛ仳୽濊㣽槖ҿ溈㫄埤ᤐ狫晗㓒㓳⯰倇㶵磷勹ញ㸐䞥ᭆ穃ᬎ糗ᳺ毁洗㐭编⃿㆓圔㠎崎綻漌晔仴݆ⱒ㡝搯嶿ໟ嗏ޯ帏㈣媮૰⼇篎滯㤽⚇ᮏ䵋ⷿ皪嵘⁛῏歕弜珀Ṁ矝䒗ॹ涋▼༪畞玓㉬႑哵篁⳿ㆍ忚坹⎎᧔㝘㦞痞ᅏ忕䜓歜㠅㧕峖⯸梏淊矞嵄㛛㖌僺櫲䟌ᵻ㷭宖ぞඌ縘๏壷廣䌿䷗ⓡ⌦ḑ㪵瘯㝹惃෍䜄㦖悅ሿ⃨紀䛢ᣞ㍂ᵣቒு䋀ᝥ澱䠓কѹᡭ䓂昡㦹䋚㩒⯜ؑ䍂㪷ㄠ㢾㗷ᢜ௺‼䯎勢䡿䣕؃㩰壢樄唶瘾∘娀ᶷ㈕沷毽嗓㷬⟉壂瞛㴿㗜䬁篪㝟す摷䝈玙䎾据导翛ƍ傞洕嬮ῦ㗳氮ᏽ䊏䳂砂䦶栛ཏ也缇⎴混㏃抖ⱛ㔃◽㙘㪑柣爌窕ᤎ䞜䝇㈂烯瓫ῒ㞄㙄ᵦ樛举᫝ᇻ笤Ჟ㪹帒滾䶺㗆矊㴒暧<⧒嬒᥀᾽嘣碖㭛➏㏃瘮㳨樻欮碞㈀ᆍ⸬燵戫ᇽ㢆ố཯᥊ࢳ⤽ဿ䈈ᶎὯ㩶拯ᑞⴅਂ垈㳱栧意㟐܋ఀ廱媣呏ᵜ㴛同独㵙糹玿⨆䗮宷⻼焝緮枾ᤓᗷཅ徱暛岌➍秵⟫淭㫝柷橚匎檦佽ᯅ榧績ᦒ⤚ា渋㶢䭖⪻㎗叞ཏ婡櫧䮿⣽指㌢漯㮍䱏ㇺᬀ䰄枽幅擡城淼凢埊᷏㴎怮櫛ᆃ⯰〚㧔戧⮾ཙҞ埳嘼緣旜৾ᶙா⹃法焻僎֓洇䎳᷒絓晖ዟ㤊Ⰾಬ矦憛਼纟ᘙ㮥䛯倫䫗歞椌皭㙣㮚汗⭾䇒㪔ᝂ渺瞣粖ࣚ猈㶖坻᳕眛匯濑七筂幨猃棷џ㴅痥ལ㸙文䩿⮘໭᜻ῶ烽䖮旚㌟䯶盃㴡㧧榿ຘ洌ᰆ忣㊻炯璿ᦎ琑฾㢕疳❼撚秱៣矓娃䜂ỿ恋淲矫㧉疇䋮嗜؝㯝幯尭壯ٛ漂懱㞃㮡擷䑾礽昒ݜ漊牃䤏ᡚ஑掮澁㮮昇䉽玖痳⎓嵖烛䕏罛ⴈఄ᯷㸣甃停ཝ㘋儰㸧挻屏♝䈊䞭猰祟㓫懿ཕ䗭殸㹹峧磖䎻䴐䇢湁ᐄ悻䘍䦓盯坪巴纩䂎繺܁寍⿖㻽緇ᙿ剑ḁ眼廑痓䃮䧜Ő㮫澌㵣熭㹜歗㫩䝢㹝㕝䰎」ጋ㰒⼟婽沯ⴾę姢㟍Έ篓时ಜ≞済ẝຂ瓷䷼ҙ㬕䟞百瞃惗᧘䤎篑皢緭绫䥽楹秴㨻㠒㩻峎呝᎕栟澋㤓犯絟枑ס箺㵷忹亿ҏᾍ䟗૯㰅捯ż㏛揶㬩㲿㡇揗㍛姃㼯⹠笕拗糭⮖琊瞕岛剷儾斟℉ᘟ ৲灓⎏排㸂㜼㹥短稚㲞弛த挖塖戗ᱜ嶗㐃⌳⧛㸃琇ገԎ䌉೽❩簓㚤⊗枊➹両㠡㽢獀┄ツ伤ⲛ檁榦㙮ᅡyᱰೠṮ⬬ᯐ受൭櫂ዄ準粑㯠嶡Პ㠺⯾䒣帍ȧ忸⧑Կ䁏⯮簈ன 河俾㙀౿矍㰂⁢潽精嘲熱⠇Ⴔ緐奯᥀榢叨᯾⍅ኹ䢊⼬㑔は⃎䯺䌨䱇昭䩪ለ㍽࣐糠␠%৴\"⡄Ɍɠ〡洭⤺理Ơ᯸燆㊳䩃₩ᘾࠔ⋢揧ⰼ࿽䚵琇摎纟洟䞼睚禣攇ঢ়箒䗠瞭㱓ㆫ嬮盛皊㐋Ớ络枃廞ञ栜炼緷ⷯ潟䮧琌仡㾸ℷ睡熜橬㑔徒籋焚㋟⬟Ⱈ桭㹄۷睈㶟ᥠ㟦f粒䊏嵾歈尀㶪廾᷻愗ᾟ渜㷹㌦㻍纛䶯㺺弈⮻濧㾋眧ቯᶑᛪ〙巅眛䳲$ፚ䫯宻娱ࠜ㥐纉䂍Աؒ慐࢑缔⅏択匝သ⿥㻳緬͟ⴜ琛埽థ紷硲⦟痌懍䎮仔笏殧㮟̛Ⰳ彵᝛缵毟᜝㞌柺㰍㧗祳⻼༗瀋堖㴒婙獒䇯䈕ࢸ᨜紙╧倈愦ῒ羘഑絅碏炕ן啟૞帜䧀㘒氀琧⾵塃绤ĭ箚ُ核ᓿỲ潜㫘瞗㰄ㇻᯍ㾛纼崿禍暟抽嘟֞曜䏺嬑ྃ㿩珞ᝧ滘㸛簁煛摟䪨 㹹⹸⥠ނ含Ġ≟ᐡ⤜చ怭┢忶愺羉㹢ɰՋ獠ᛏ䌠暞Ⱒ倠瀫标㰿㽢Ǉ絫烺Ӟᡟࠠ傡犣Ⱙ〯䌽⭘䄓䪫烄ݶү敬婟マ㠣烂筱䀥ᰶ㡄ⰹŴ撇揠ൿ悿䕠媡ḝᨧ㽤怽俻㽜Ĥέ笰ফ䟎䞿ႀ欣㘧氫ጀ浩城瞋㺶㳀秿牝掔妏⎞୽䰤䚓✂毫㞥侊纽岛礐౛扇奣〡ㄣ䈙䀬䊢灎㿌䂸ƾȴҤੰᘰ⩿⪡ᔝ樧吒栿忮ႁ羝㺦ɯ碷畐ሠ᳠映㈠ᤧ攣堹⥳桃䃾橽˼٣ℐᓟ忀瞡㊕㸥溠д㡈ၬ爡䆤ƴܬࢨᇀ⾟ມ㴢थప␿డゎご䅋ʌ׌૨ᔇ䝀澾㲣淘ਪ㈍䏺ෑ孏ẇ᲻硴༭杧䎏ᬡ᪢涛䀐㏏寲秌䝜Ạ̖ᨨ৔рⲟᙾ䪼津耆倉㸼Ή䃠䆛̄ؔਔࣀ㬀僡ᱢ眧䘮䐽偖ႎ䄘䅓̲԰஘ឈ䳠粰斢ᱢ嘯ⰾ幫べᴽ䆄䌋同ද橈㲒ৡ缣崤⸭㚥㡚-惚⇃͂ќຄᔐⶰ䯡๢␦利㼥硓ၦ愂㙔㲧㥿瓋渏䉋⺾ޜႤᄗᐷ⥹ߔ⼯缀䶥嬢ૣ抨⽛ᐎ瑣䞙.羌ⶨ⡵ᤱ∇ϩܔࡘᕨⅰ捈婣䠤唯就ᡑ炋ᄜ结ά߬଄ᣐ➰斡繣㼤䀯㐱။ؠㄌ慂㇥֘௬ᤪᩰ緰嶢痳ȫఊࡑ儍绱䌹٬঄ᵐ㹐筁ጣ䦤㸫樷摛灠儗ᜟɻ婰ර期᫏Άኢบℭ娺᭫䟈杺ἅഭᦟ熔၇吰篁帢%㴬戽ᗱἴ䁱ǣ䤝֓癄᭟䳐礄ˣ紦⬬స䁊⁝ᄔȕ䎃Ֆࡐዸ⥐䬂湢ᘧ甩簸㑇㢈㽝憰̣֪ࣄሸ㙰摔ዢ朥ବ熍⑑⡰愓慱䈹ؒ䊄႟圠曁㦣䤧帩ᨡ汊恷ガ懺嶛޵狗搨⻀毁怜悥᜕ำ㑁垽僫繵ϖ媛皔Ꭴㇷḱ◢䴤笑㐳瑈㜻烂⅜縗٪౿Ҙ㑐䨁ᩢ枤⼪䐵Ɂ塦儆慺䍻ў६ᔘ㏐䇁䅢妥ᰭᆫ䱖⒀Ɱᆟ䌋倡๲Ꮽ䱐䷡灃㖦₩䐳ɟₑ罤愨⋻Ձཨ᪤ヰ恜ᩝ⧙キ㌉恝䮭⽚Ƕ䊽稹璐揑ʠ旖瓼梙挕弄䑛忎䭾绢㸈䙙㋤ᚉᲟᅖ晃两㼮䠵籐硯炩⇼⍠䖾ಬ᷄㌐䂱毣でү䄹摌⑲惔憆⏄䘲ࢪ᫤㐐倱ᱰ䩤༬⾪剜呾渭ᆀ⊲䛀৲ᴤ⪀穱寢≧漬⥋呔摴䢾愷綒ࠖ࿨ᕤ㛿⌁ᙜ嚦䨫฼≂㢝僳ỵϻ箍犼⁔⠟͡䀜ŧ䇰ࠊ桛㡬䤍䆱⍩ݥं᬴⸠籱烣॥碫⨷剙炆⢽∂⎙Ӂଊᆤ屈岱ⷂ橦皮رᑇ㒉౪刌⏊䐽ೲ᝴Ⲁ䩱嵂䵧璨☺硂璛ヮ兏䊄檠㚅涄㬟ྱ秝⿻炩眏⁝䟘焀ᅰ揿窍熺᭰∻ඞㅼ叙庒䮌⇽㡣玈㼜ᦁ笓共䦗䇁のƨ椚ᒃヌㆤ俓呠ᛃ綠娬ᛲo䁥⫚ᒼ♐妩䆀ߧ㈥ᾌ享،㇨凇愒ഫㅮ༹╛䷰稢柯ࡻᾙ⢗⍄ѝ૊ᣄ⾈爁᳸ࠧ堖⠌䩟䒟棦懭∬䜣ୟ憦䑊⓱圜吤瀓挈ၱ㟂ᣧᅯ綼䕕Ⴚᩤ㖠淎瘢玧暨瘄ᩆ柄箆䄲⳶䛛䉶Ꮈ╸䟱㖃佧皬欵ⱛⱯ棵⅑䏵צঊẔ⓸沺猝厛墖愽䙄ࡻ儁刕絴壍煦ၚ嚳ᑾ⧃炦ㆬ∿ᱞ箭ࢼڈ䌘҂௜水▸桱ϸ䇧䀩ܺ穌ᲂ罘冱捯ߏ瓿愤〈捱΃å漪᤺ᩒ㟊㣐ṓ㸚䚇෢ᣔℸ䡾ሣ晤㲷ഺ䙅沚ᤒሎ拝箉燀Ჷ䖐湶᫙Țᖨ洼ᑍ屩⤙₅⊊䙀ఎᯌ┈䁑㏃٥㊬ᄹ痿⎠პ儹搕夃ਖ਼榈㝘䛶㇂緻℮丱揣撙侒熾掜䑍璈‟䤏㼑笂䓤暱࠴湖璑礟⇇戴䖁䃞ᘔ㚰燱㤃❥您㼱㩇ᒓ焎慨ሪ䟽੊ᔴⴘ䘑眂境庮傷⥲粚缱䅗抐◿௡᲌ㄨ柡䥃惧㪫ᬶ幍籭䣸ㇶ掔଴ෝ➼Ⳁ䬑䌂屺宔篡幁ࡧá঳岋䘏ྐྵ戩࿏⛡搳㮧䡮洹⅝ⱷऎ煜⌸➀䫜Ἴ✐凑浢⤦⺭攳㩁恦䔗慺ጾ䚱䋁᚜㚤娑ૣ穄ኬᢿ湏Ⲁ磁ᆩ搐⑸䴦ᑢ⴨媾爢㆚䴪堃ṁ㢖㢾ห掳䖿ෑ曗嬇಩㔂ᑤㄐ圸䯮翎礈ॊጥ䦩疜䎨⮐悑嬲Ɽ䤨㢱湞⁾䔈ᱺ扴ӧௌ᪴ⓤ懑₃晄ᘬႵ慘䉭䓲৪搌⛋ཡᯂⳄ䴩㼣▦䎬⃀慆剱䔚䧘ቒ䠘䤁Ფ㵐匑琝㱆窫欍ṃ粝⃟ᇽ嶂╃࿋瀜⒨勩ᑝ卦䞖ଃ䗼ᗘ筌䦞掞⨿ཱ᧲㡘睩憳禥穩ĸ㩑䊍⒦冢∳䖸䴲Ỵ㋤偩埣䕆ભᒳ楞犘㣣䇮ጦ☡ୡὢ㌤疁ឲϥ幭ᢴ楓犎椮兟ቁ䚃厒ቃ䂐䴂ୣ癥甗嬰恑沕፩঳䋨䓄䳾ᥤ㉄斑㨃㑥⁯Ჱ秸ᒆ烤ऽ዇簜䮂ᝢ㈴ة眲佇☒椿⩖੺⤁燍⍧䖜䶉ᶔ㮤䤩晲摄ū岾敁犔哄⡎ቁ⑮ഹᕏ䞴濱漲烆ᩩ༸繉ੲ慮ূ叺➄ਊᜏ妄簑ͽ㏧噬ᶎь㱳䣈⇛Ꭽ⠌䶱ᙼ㹤穩⾃兆縓ঃᷡ⎠㤀⡍捚ۀ亠᧼≘啩⤃峇䙯欻煃牻⢽⥂匆⠅ࢵᗲ⩴孉⑰乆ᕯ䪶՟劄ᓮ⦺⋣┘侙Ⴊ⩔碢摲浇ɫေ䉍ᲘⓃ㳴ϑ✮റᰜ⢨仩枂慄䥩䈳᱆涶磻ᅙ工㫷ർᬢ⽄楌㮩ೆ紫粹ᕕ䩮䔀⦵Ꮭ୴䥵ጪ㵴罉簃汇ጩ䚷䩙岐璤槃即⚵ඵᒺ✴ˉ廴湇ͩ眽敆㪍磁爓厺✹௵ᬺ➤癬㶳冚ㅨ粅繇੨棇焮掍♖俕ᄈ℄枱ㇽ䝅⬑漵浙⊊棦ᆹ䏎⛗ෙᷚ㴘泉⡳氛条暱啀⩲㢶䧉䉱Ⓨ䴣᠊㰬変䃲⃄㝯䨫嵌仞瓩楁叇◡䮽ᛢ㴔墱䂳䗇晭ᬳ㵕籩咡ॎ叠⟣ྥ槒⼴牑ल丹ய⸃㧣ಁ撮统卥㪼䠣ᶲ㑯↼㈴ⓤ⨲㺃杪䋟䜤㹷㶥欓๦َ屇ヨ㿬ⵀ妬ƂၞᏞὯ庤緞窃熉׆⍇ᰶ䆃䬣֯毀⧶俄ἦ㹛ֹ笂ಳ涷䂰粉᮳৆ヨ咺៫ᩰ悽㇜厇⑔䡣ᵒⶬ䖱曼⚦Ⱄ嚵㙎摭㔂ᩍᴟ䝿㙓拿婓᠉ဳ仅䁭怍癝橸歯⧆哴♯焈ᒪṨ䂉睓ང渮禶啄穤㔜楢勤➻甩ᝦ⌴䫩㍲充⮩䒰翰ᚒ碦構抻⛛঍ṓ䬧ᚎ໳翅熮㼃浟✣㤛᥅帑ߍୣា㿴佡ⱒᏄ儲亽㹇晹Ⳝ楺匷䛂䶀殚㛧㸉緌榅民ี⭞媌Ⲡु㋚擖爋ầ俌䊩仳Ά㴩䂼⻡Ⱶ攇ᦀ㍼攁䤅ႚ⃤瓞◓▄塭Ặ⍑੽㔇煳㷚枡矋ᴻ偏ᅡ瀂ކǭ㺰⹓䙸涂然掠⚟瞍ᬬ⮠䷑䠳䭤潕঵箢ढԙㄳ綝❭䣣᜖⨬枹櫢⒅糫Ằ݀ⳃ烋具句✅䧥ྶ㚌慹㥲㯇卬ʴ啚ژ⃏ो㐁◍䠩ኄ┬砎ਃ枆䇭᪾ݚ䑵ᒼ燰珂攽䰱朶ㄼ䉹䝲粆暭Ὂ奜橤Ӆ凖㶉⛮眕ᵼࢼ獙᧓渥䧨綱煗亓ԃ঳ጜ⑎仪Ღ⪬岉⚓犠姭ᮾᵃ᪑ヮ㨌琁攵䫡៮㠌祹䆒㍅䆨᪷硈橿ㄚᥐ挸旣ນ潜◌痉墒ᲆ岬疾幔䩼䒯ㄴ剒☍䦹栏僛๙劤礅䛬缅Ꮹ䒊璷ᨋ刪晲ओẎ⮴烡揲Ȇ囬ઽ啐媗擧㧈㎾柁䶛᥾㠐坙㓳✤㷮ļ商墒沦礢犻撣ื᛾㑼䵹㠝籅⏩▴ᅙ䓋ತ稘勿⒕䤝ቼⷸ窙咓分៭摋㭛媝沥仠㊼杛䶗ᐸ⺌疙䉓߅毬厳㝒᪅Ⲷ祫双┮䪻᲎Ⓖ瞙ៃ⃇篭瞴╈㺝㴋㧌዆◻䬙ᥦ㽴䦉櫒旄䇪伹᝟㮶㣆妑崍䓏侃Ỷ⢴婑䨣䤅ᴫ⒲䭝๰楅ू㏙ᨖ䲮䃪₼塱㌒⾄⯭㎵⽗溏ट㦠ଞ朠⽃᱊⇼砥徲瀄巩᮱㽍乤೜ᦒ䈢ԓ䥵ឞ⠢淙☪㫅䁈㎴姪Ƙ岸Ԭ㈷摥䦦挚㖜屙攒ᰅᇬ▲䝜䪆崉㤶危Қ౟Ꮂ㭑⅙爫Ḇ⡋㮹㽆䅬ುԬ੤ᓳ䷗䝮⫤壉♲栆㡎績睗纎೏㤰㈨摍䩃᫊㙘紥䄓搅׬庼嵚㹴䋋ᆠ䎄ᚇ乤Ⴁ㾌涉禒㛇ᑎ₂㏭↉㣕㥸拔ᙲ䧰嵪⬼翞䈪抆彀຺⃝库䊯祴છ杊䶣ᝡ⊄炥ࠓ丆槭㞺惉湹礓秎௬ល一夭ᯢ篤⧲唵ⷩ命ノ兤粰䕏狣晌䵰屑䰼尥ⶓ䲆旯䑰旿ᱲ㴋䫇㍳景ණ搚➏㑥⅍娅乬Ա㥀湰㾖׍ં䗘Ⳉ倡₂恥䑓௄塈䡺罃庑᳎稅૟攁䴈幸㌀䂥㺪␄Ɍ㞵㣂䚄糆䗷卜ࣇ䮿ᚈ⫔搉䣒㼹䏔ⱺ䃇溚̗ᇜ㏟┼䳸妱⭜寉⓬㓅癋劷Ŝ刧⡲ㅲ㌁磄瓆ᐳ寄ᆹ媃㾻㦩墢ၓ♢瑜㹣֔暓ಢ攳僬月㊝ᥚ䳩攈䋬࿄夕䋼䭐塏䎶ᄆ⊌兩⎪⸴乏㑰Ⴤ嚟䊫䕟ਢ杀⨫ጜ㚜撙偫憅ܨ⡸㭑ᅲ拡橉ੵ斏䪕ᆾ┲毉墪㨄㵨ጵ畄纄洛䘏猾ᖸ⮇ᅉ㴂碉ᥪ‷問瘀哅䂄⌙祻ઃ析ೕၤ㧲劥䵪岅ቯ◍Ýㅲዙ冾䮐ᛆ台堦㽂湙埩෧ੌ㎲棔⥳椑☄玛䟺ⷭᙞ㠂报⍣䆇㕎ῃ孊柕㓕═琝ᓢ⥰壉⇴滅璫⁆㵋澿潷⺆ጝ㨆䮥ᙺ⤀噱⛲甥敳待╈㩽䳖⦎㌙◠猠⑫䪨傉⦬沙ᙓ爅݋㖼㭎橤㴊敁䭲╽亯᤹㾜縥㶒ṛㅎ戸⥇檑䊧䗆૘ព⠰哢Ⰲ瓅Ǫ亵Ῡ屺ࣉ憒㋮旧䩊ᔐⴐ嬂㸂窅䮓枷筌檴ࣘṨ峩؁獐䟚⹴嶖⚠䢩⣒ଷ䑨噼壀奭坕䕋䰂碡ⷦ᧙㧒姅䟒㦇潎婸糋屭㳅ⅶ୎ᘮ⺭᎙㒂䠹盫䜶华災罆⢛䌎䖳ࣇ▾⨛ḑ㌒梥ᜓ戶潌᪾ᣑ㥽瓉䖰㸀ᓫ事ᄄ⹲崅䖒D≈恰䓉᚞劦她௕月⹼ၡ⡈伅ဠՆݭឲᓁ祻⋻☏䮏杴⬜怆⬒䍥栓ี湍ᑹ䋃▗㌇敟珝擱⯂䝥㍒簹檒ׄᩍㅼ⋝Ѡ૪䇰掠圏侰喊㚒笥Ҳ䬇㣮Ⓑˌ䪖̚斪Ꮓ៩⿸嫹㾒媵半抶㓉慱౏փ匆ᔦ⪨唹⵲婥╒掩ⷳᑵ٪硶糑ᖔᔄ啬⮌ᜅ≍ဩⱂ宵ცᗇ崳ɴ௬քዐ⻰䰇៞䴂姞㦒䡵嗪㠷䋋䥵峀审⌞榛䬭搾⫔咙⳪䕥ྪ╷㽉晸⋂⒅⫛敘㋨唅ⵘ内⪪喵䋋堆㻬ࡳ勋ᥬ檢ᕌⰞ᛼⬸学⫒圵堪㱴晊乷ᣜմየᗍ⯷施⤊嵁㑒缹摪剴ᚮ摽⹂ᖟ⪲⻱⩦囥⼺張┒嚵㼪畆瓈㥸罍ᖜ欃啄⩬唣⽂庅⽊硉㷳᭴籉徶ە犉೦օ⬉偵ⶦ嬅⎪寅ၪᅄ❊穱䝇楲˿ᘍ䰜咩⦢忭及眙䴪ὴ手煾䭚㯉务喑䰛┷䴹⒁〺煱劓✴㹋好䛆憃䫛֭਩呺⾦塍㐜憁ឪ⾴烮奵䂷冈嫊㨟㉅垵ⷵ᭒ⶪ䧵⁪ጶ୎煸揪疗勘礢⯉坛䷆僙〪墵喓ࢵ廏ٶ⛁她卼䖙爸䗁⩗ᇹ⹊払䧋⃷嗏徱⭞冄嫣ᗁ猁咁⡦動㷂嫵糋⾷攩୽᫏▊⫩㗮⩒唅熿ᱭ⥲楕ᚋᎵ䷎乱㛏楪ʧ喈௱⚞䭨儍㵼唊榫අ姏≶盈䏖狂վ᱄摰嚳᠃徽ᰆ䒝垙㑠ᒺ৵僚ήᤴ䮹ᚐ勱৘㭬嵅縴⬊᥍┆Ộ暀ᾖ☆㏉箣狓ᓂ哽㓑ⱍ㋦秎㋄䳉㖖⬒䥀檪坧౮夭㡚巵䠫啴廍啿灤牣⫈㨓૯呋䢫怵⡒䤊᫪ᗴ㉉杺䭍঑劬妼欞嚛ⴺ帍㉚缕㾋ߵᐐݻ⣈ᶚ泠╔㦡ᖇ⬫ᚮ㯪濅㋪䗷Ӊ孾ⵙ媈猛ໝ㈰嗎⸊坤█沅̓熵㟋ႃ廓㒚䬀㗀᫖呻䩠Ო㍺呕ࡋ柵৏㥴˛ᵴ峡凿欺坥㒍應⨪囅磒㱹忈䥳彎Ⅽ洄ᖤᰝ䠝ⱘ喵㊦濕汊㑖毭百ۏ㕲㫼㗜᩽ᒮⴲ弣⻊罹ዪ㹶௎沼⻖উ㬇啈฀垙௡幃⠊䨵⺋䑖䦇掸ᓀ͠媪ॢ櫳ᖠ淘ᯕ㻪䌭吊磵○歾໗㵼䛈甴⬵噹⡊弽⭪紵㻫⩔俎౻囅敨ⓉՋ੩呀欒嫉⃦䨭⌺桕嫍孿Ӟ浨䜆㔼᭞哩⧨哹㉦呵朻㉔緉Ӱ㻑⎎૏ං檦ᑸ䴮儡›畭总㵆囎⍰὏纉猚൘櫕嘘浮嘽ズ槵䴊疄⻉᭳⻋疟ૼ⦢⬜呻౩ᄻ䆺嘭埋ᗵॗ⹸泗沍䛡纪⮴噆ⱺ兣⛆䠭Ի棷㛎ྰ拂禞欝ᕁ毲嚬榶儽⹺句֊㸥ᗍ⍹ৃ掅暸䷾ᬦ㙐滶剓ⷆ偙㆒⥔璎彷絟⎒ڤ䖩琘㕱唥哙☊䖭伝ࡵӨᾳೊ⍵⛹㗎ᰅ咋ଙ儣も吭ᚻ睕Ɗἲ燛≻䛰䶏ᯢ㗧　唳㼶縵宺Õ່Ӷᧀ涛⪫ㅥ䭟䛿⪝ᐜ㨶禅挻ᖴ⚋᝶住⦈䚨昘ᩑᑴ櫤哽⎑थ✻糴㪎㳵泚䎙曺ම欙⒋Ⱉ尃⠌㶥㿫䙵Ẏ拲秛ٵ᜕唱ᮉ㒘潵将ず備௲ॕ反㋻ǐ涄㞃㔡㷔ᚴ槚哵⍦罍᲻ཱུ犈⋴ᷩୠ䴍煨⪌㕪榌妫⃶祍ᱻ玄積硰᧜⶟曟෍᫸ᙊ汕峋㨂䧍夋䫵凍䛱䛞ᮓ⛿敳琟ᓐ槊娶㝦戭಺僕ᢌ㽺滹㎌Ⴞᨅ欪㚥⭆嗓㗺祭沒䑗⚲儤⣞⭹˒ⷝᭀ末〖徻ザ刹ᢊⳖẊӲ㧋厔㪾䷴⪓㛱⸐彫╊窭瀑磴➍ᚱ㻞ங欑斿橽场皝ᢃ⡪吕Ꮣ瓵愮ࣱ僙孾皩⸕歒栟⡵喫⩖凍᣻௔㇎⻺⫈㍮土ඩ᫻ᙞ栽劺㍖䩕籒௔泊⻲᷆歿抱䘖媲㑿⻱奓㞖煭嚋㍖၎⾹㛞ቲ朆绪犤㙓ⴵ味㫚璵妪㻧㬓۸滐㖄呓庍氁窗⾳ᰳ嚚奅ಜ೤婤游˧㥍጖㈔䫇嗉䱠ƭᖲ䦹欸䋦犑଼䋾俘壚㻪ᗷ堒ⵁ圅岦䨑悻❕ͯ哵獝筭朄甯殡㒇ⶁ媳㳖穭偊矶滎㕿㫇歩㫍姉੏㖀⼊嘵㫦彵嶻滚⹯ⅵᷓ印ᔗඪ㬰٪⥱尓⅖盍啝ᯔ䮋⳵㻜懔暢᷷⬆㘾櫩岛㛖昽䃋䆵嚌۾竑ގ㪪㗒⨨㒖桲卋⒟ᒽ⿼䝖攎仴珁ᕫ京昀㪟ᛕ䡹ṓ㍮塍Û⻖㢊᩽懏受亸奦㩬㒹槴尵⦺嘍磚念്汲⏋ᙽ仏㗫Ⰴ眂濫嘖㥮媭俺疗䞨槺ⷃ斛ܜ᷈䯊瘉洕幗⾦䃍撫ɖ惉䗵櫗ͯ⫋ᷩ㬒ᛅ歃墿ᇦ磹ࣺຕᖊ慰叕⮍㴈与㪺㚮滘幛⠖䱵哺俗厍㳼㡝玐໯䵣㭜㠔⢦吃㹆䢙ቻ咛獋ⷿ⏥歼澝淖捰甾汹嚕唖桝珺ⶖ焋㗻ᯐ榍㪿甼歲竹桘婫㨎耍㎓得⼊捹嗓条Ԃⵉ嬟㟘⠣弗㪶皍⿛ប᪍緻য়瞐⋛⴯᪜皵檻団ⵆ盽嵚㳕旮囼寁垀嚬ඇ㏬㚍泑寯⑖疽滚筕匎࠱䯄庀✃䶮㪅┮毥塷㚊瘅ߛ傖羌䛿䟛卸⛳ⵔ嫏摓橪壳Ⓘ䆍孻ė⣩✹ᯒ絹㜐⸆䏡ᚶⰅ媣┖稭㖪厤Έ䯼䗇➔廽帎橑㑞濷啯₾姝拊᜗ⶊᗿ㝇⾛ệ嶴篝杳櫆⬑㵨樅ᇚ煖娉寱孎⦷ọᵮ簊噣倇徝⃮絽ྛ㥖䘍ⱱ寕坥亶浗寻㘍槦潏⛰᳍揚∖伋⛾㯐㝤㻫ձ筀㑡満圿⠾綽ᖚ枔⛈曳⟘潽ἓⷿ㭍㠓䥳嫛⹢㬍䟚᎗ኋỶ淡ފἍ䕼ᨶ甐橻匫▎䂭ⱛ殔縉埵寒杠沩൉㭊㟗洿姿㲞䗽峻孵栍ྰ忌㝲缏淚稳皧橯宵⣾嚍ྺ㐔簍ڷ激䭠绑׬婷矉漨廟⃅✝䯊㍗嶉׻旐⽡缁㷋㮯盌漷嚟㉾磍ᷛ዗『䫰㯖⮂廧ᦳ嬏瓝欏匛㐮對䶚ݷ⇏厱巛罧㻪̯箭㙯栠㨗⠡吝㕺ᨔ娌ᛰ嫝䖇ầ㷳㪙瑿沥啭☾䵕౛焖〼⏸䗗潰㚵▷筣㘰Ἥ実㭎櫝擳戔砽垹磊獿滍ⶄ窧瑳樟儦㥞老࿚簶不桝穎䄃ᜁ䶰۟盏涣嬠牮❍幋䢕扏槵痝潤⻚㔨稻㒪淌岶⼡䪣ᦚ樮䤎獾⏅嵹ᢹ᤽殈⥳༉ƭẮ愕抜䲕᦬㲥儶㕀ȥ唃毸癯⢢旧❁幣㨊˧礋ᦸᏂ暏梖℁ᅢ⋴ᰄ妲Ӂ廢ⵀ䓻ݍ昏㓮➣䪚ഌ⥺戲⇄ହ᪆⍈渠㒢㡦䘧ࡇ坔۸嚰棿⌬᯴戠ᑄ⹬廵㌭値摨哭ฯᾛ儒䔶ಌᬬຜᅎ纕湙䒒ឯ⨤ܩ㎬伥㚊ᵙ儔ᾤ䟰煂ãನ䌮嘽ౝ㜢ㄑ懢۫टƈ䘚Ð泌㳝ਗ਼Ҷἒቴ䟦矎⇴㻪㐎秄ᡓᚳ䰱汮፠礭夋Ƈ卋䲚⇔伐䚭䁸掄兰檿২ᪧ慀産妡ᠡ僤仆䐈䙝ǅ槔βངŨጝࠢ羦☫䠵၏ؠ␄捿ᩄṄ堺ᚊ㩃㼋按ℼㇶ䒘栢橠ᘼ−ൂᢄ嗧⑱奣䤵奙በ⌤Ꮨ䠸んあ㰑྾ٴ㣰矰ܰ䷔⠢ᔼ㶿ặ嶔纈ᱧ᣿掕䞯兗⌁䖖⺧牺煤刭\"Tっダ⧷珠撄㍨ໄ⹠Ꮙ擂㇡ᲇ咍䳁刅㳦䟭抺έ庈狗ݦ᷈㚬犧婞刱棸檇⏉Žౠޔ㾽ᑭՃ楱㥁‧撫琴翛ᤒ䣑ࠑᛒᶳᵧ⥁悈䥧⤬㨶䉑戹䲋᣾਼㪪യⱠ౟䌱氶稊ᔬ㥉扐熳瑘仦㹒捠ɖ᳻⫰紹ẅ扜⺚䤕ţ䨼籉䲔أ࣎აޡ䊈ኤ↞簢᳓䜤盼ᙲ䤖傊⍹䞉෰܊kӠ㮈㖦ⲯ戾㒤ⲃ䣻呦捜䙴架 㣸瀫 纊措疋ള皤ㄘ澸盨祧榀∢吧‧䦄‿捑ᄓഘ灌グ縓㞕ဠ澮ᘨ堳䀪礝ᤁਯ䙸皈摤㇬㎮綃䀱㲖浣帤〮]碜⢖䞪䌫ٱன↚倃盦牊约䒪熡㤕ц ➨仗Ⱔㅬ◄ៀ䂱喡伾ᐦㆮ䱷ຢ偘紿ಝ瑈㌘羱䭅壱糥㬦ᨭ䊗Ӧፂ縓ጱᶌ㨰ᒩ桞໦ᑯ䉦児䀶䓥永㼙䞯೸䆂㤂ඩ䡃纨剓䥍≙䢜ሴ䁲僨➿ဉ倄ㆄ泦س°㘣㊢┪抆⓱৵桸⚐䷠Ϣ㌜෩慠㥆ପᒿ䩒劊䓵ҕᎬĈ䰫ࢂ㈤攑庳占ٯ⼖ᐨī䓺া፹۩ㆉ䫒い曩炪ᤠ䚄Ჹ䀪㸢8=hჀßը౜ᅀୈ浠―䒸䥝犊┏䧿ᄎ⟅๐Ԣ཈浩䓠ࣇ⹐咼楗䓘Ӯ䨆Ꮚ縂伶ᤂ޴磩䌽峆咷劻教䪄֤笅㪕䝱෭᪌㿬☠Ꮃཀ⹯璻祕栠ሱ⦲厅♊䵵᧊㊸ᷩ絳⽆㹬ࢻᵟ犜儈炖厄⛔↕᷂㯴技㑨织ኆڿ㝻઄㓢⧾㫋❁ཾẺ㍔籄 ㉰㎜⚔枅ᥤ㴨簹嫳涰剬崥ʮ犎\"燥⁃䀠ω㽥瘪檈྽y⎯❛಴䗈㬃ᑄㅨ癡ف㘵妻琮೧倯䇆䃐Ͽú㓲О啃೦㒯ራ剗ㆥ婔w搫氧ྞ甬し倗⛴❧瑓朾㨯䁏灗_䀼䈵穇皶ㅀ᰹䒠繠缡Ȏ嶍ί灗Ⱗ⣍ㆅ䲺°ǘϨ⒀ỡ侁㖼⻥២䁌录㐋孔Þ൘㚥㢒僓懧䊈挽ѧᲁ≄妩ŵ䷫ῶ㣌祹櫓≡⟣ㆽ窫ⴧ焈繤䂪䄊ˤӂǐ⍹矂ⶇ最疾ᨧ嚑῁娒卆會憻᫹䆌櫹兀噋㛭氩娬ຊ塈㧃惢ᵃ佧ᶮ㞮ऑ石ᬰ〠搥丯娤ࣶ䑘㎷䜡䷡᪄墠ู怶 㻝杁乍ᬛ挬羱羓碇㑠•⍑翕ഐ䂔㍐Ñ亷ῖྨ༉炨ʆ䩯䢽岬⚎儆禪㍴暹笚̾㝬瞘⍓氠垠溻浖暓ᣵ桷瀽⚙乥Ү俬懹嫪➆㿛猕୛ಜ⳧姥捾暅伛ᡶ㥀Ῑ䫓㖆燮礔歝嚗ⴜ妣㎖䂭亇ᬅ඼羌⺓殆㫶䲬᝙璗烤罧㍣㷾姟Ἴ䙌杖ӓ瀇廮斾㤩Ƒⴀנ珥晣䶃䌮㱃幀⩠㌠㨠掹扴াᳪᅤ玟঳仇᪡㌢牿ᚓ㑩ࡏ玾㋺䆒䌂秱桔៦槰墁㓢瑔ๅ⣆焭殹㒠溉峸槍ࢃ査䰯⨦㗼沙怶ࢇ⊬傾ⵛڜ㳶Ⱪ珀凂䀥᳇滜确玬Ệ抔⹠䕞咃栤ᦵᘉ橣඀婶浻岑䣾瞨␰笠㺤Ƞ惯䓛塴≎搅ீめ挝ボ໗椲㗴㛊㎅⺲䶤㩰瓮⪰㖍♡柝ᄦ嘖倎⏻⿚箞ǻ涟毑睨泱凰纋⵮㽼㣂㱸ᘍΧ挞たவ䀢⸩਩㈲殆ᡫ⠶墲唍៲炗杼ຽ派䬋癶沰㘷㘾僮¦爭ȹ懲࢒▛⻶洫㓱㙥⩀㴰煞ē朷嫚屼⮏監拤)揇䔈ᮘ奢䰂祔㠈Ά༧᩻≦概ጛ终䭐㮜瞎滻ḯ␑ң梛䍏␻䏱䦎猉仄㵳ᛥ㝛⿏叓㙾八⠆䥨咔屛痪棵◽䰐ᦊ〄䉙㣲甅慄悷杏〬峘䷗愛∛㷝᠎⿤宻歒樾䩫ា楍幸執俟᎐∗疕䨦⾤ᰯ僽⻦垍嬆咕ᑺ攢冄N䗅ᦁᱛ䶑梦㟼炙䅣◇ɯѰཞ粂㳴秅珂w䰩洄凸暿ණ歓癌䤹卜᫘ᤜ嬫␅១⾌嬑㥑ᨵ絫掶㞗唫᳚ঙଃ懨䭨屙痒氕埲珪墭㺚Ⴕ砋ᬂ櫝ñ终巏櫞⾲崨㰒罅䎝ℚ㠕娻᠌珺䎸㥍䭛᠅䣂ድ㬪攅廋Ѷⵏ盠峔㖊狩嘆෢ݑⲒ梙㖪◾晭㞛套䰍竹⿎浹ᗆ淙ᚆ⸜幃夰皵宒᭠⭎ຎ䨌喅紜佌ᠰ垣「夛࢒翥碋涝竎婼᫑榘欜ྈͻ嫼໹ᅭㄚ㮶䷋嫚盎ഊ曜㏉殊朌䯿ᜐ瑀᫋庯⯎䦋篺㻏ž笊֒椕㭪䰊埊⾚ᔭ㋺睵宋䣶䣏䉽䛚䖟㾐ỷ╙埪皌橡呒捕硽䨢痗⑮䗽䂇ጙ绪⬡稨๗汹㾃♁紳礶೎ᮺ㋖㲕⌘ሖ⬺᝛仄瀾㬳仰Ƀׇ㳏޾佲ㆶ㔼ස୍䘲∳ᰴѨ籄Ạ᱖Ὧ⊺൚㲅峴㩔ᰊᙲ仂ᵣ㑈絉泴渡炍妫ਗ਼䊒䛽ดᰂ坅ⷨ団㕠ҹ嚨㱖岎⊺楕窊䞛ᆲᯔ㝪බ᪣㊦断怶෇厣怡䘥䪏䫮⧎獒㜄滑妑܂Ϥఠ⼰玀䠥碭㰱崒йĈƀȯڴ㰯䝸㕈⿠纠犧撣没崁砽₅ㆢ䱬ӆ㬃Ṱ㮻᝗粌ڿḈⓆ䋓ᖵᯕ⟨油Ấ〶檰穳欠瞠怡癣斑䛡䘞⌱㞌泹䍳㴠Ḑ⮨眱ṃ㱥槑戯戡丑䣦㞫θ廲ȯ䝰㮨䃰঍⋹妯㎈簳䶫᧩<沔䖓㗂ᷭ糀佖Ҏý秚椹䬙⸈孡㛆䶗Ἃ㒶瀫⟘悀穏ⲹཛྷᅸ㜚䧒䍅㛌氭岔ն燭汨㲇Ӯ纡〭庌ሻ䶯ᮁჺ澉ᡱ㱦簩擻灗練⣾䉘㮚✞ᑔĒ㘰滥怅㳆挍愐݆㎍䫹姑⮞㛬䂚宅レ澕ړ㇖此ۈ忖痂癠䰦宓㛫⸍孠⚜洢᮳ 缍击幧ᩎ劗ƨ⿬᜘⒏ₖ䟿å忱㮖焽什䣠ᤍս☩㎙眄ⷛᰏ㟊浍径勖砽硨曗唌盼৑殘✘৔㮘皩̀䓠̤掵綃ᚖᤎÔ弣枓໸渄᭖ሙ漃忧㵖梽寈㧗笁䧼ⷘ⮋ࡅ䗯偀皺涍孻㽮爽匳緗䌊䗿⏖枚Ԝᶩᭂ砒↫夾嵊ؠස瓡⎏↾௒椨ਥ巉宯㝅消䚷ブ睰Ϋב㰠య䨪㐱䨿灿䤉䛏䲡ど౐噥糃࿖Ď⡥洫帺仵ৈ⡘ᇳ⍋尔࢈ڙ枰䔗㾢⏹䟕儷砢㸜⏩皓滘惌Ȧ煝烈䫡╄ǹK㸾⠾懘簁兓氤䜒㝾椽旻㪖ᄎ⤌㏖ʘ⺽市即㛱湸ԇ㤦殮垛瓠紏牥䏕㞑✘淎琜盧汫嵋㕎昍楛࿗漎䘤䀬ḻ漏希䠻䟹䶎ᴆ㒂ᑝ䖹柇ਏ绾។ޜ໠෽孢㙛漤皿㲮渽氳⹚㠏᯼Ɖ瀫滯巁ः皰涑榟㛞渝椠ʗ窡᷾姒➒圌巗㰒嚶力娟㇞揰☓ງ⿡矿ጯᒖ仠ᶠò墡ㄢ䤧䨢〮偂ₙ⃉Ĳɧ᧰ࣾ章⼐䵗無洼ણ依⻻㷈㭺瞢㮟幀ໞ縝孋揗䆏礸ゔ愔䁀ବj䘴溟忌㏡疭妻ୖ琍㑥矔㟶੟㸙⍝䣏䙏㵶怽桻㬗⟡怤㢩␯廽㷟焒䁈ᵝ'㗈ર㠨㬖橀Ⴅ䄨侕㜚淤箟ᅳ滃巾ୁ樠㳀࿠瘏㲠䗝琿Ỷ䒕⡈Ŵ氣幠盎痝挳㙦堏㩤ࢗㆧ⠦䐛笢࿕⏅ᢆ㯡笍噛╗⥛≚࢔ߤ⇵丑߾䅄ᳵ忩捁橩嶛℠䚢㘓埞ྑỪ䏕ܺ༴ֳ᳸㠶煝嚧ᴯ䮢ᑙ樥&ᡂ㷭炈眺ᴸ㧐૱槃硨༮帾᏾㢞Ȩ戄⑃ߺ䄭∟子睾瑄⊛窆瘼ᱟ揗椓㠮⡷ޕ皜ᶙ崚㇎恃垕憕़䉘刯澄真ᇤ䞠ⵓ篆䐀粨曽戠掮䤾䳩⒘ഭᇡ偨恲์构㮰縲ࣃ橛ڮ崾岇璟㨠༐䁳‮䅎湲ɴ㢾才廁犯ᔾ㹚梢⤔桚䏗߸ᇔᶷ屯㲁殤[㐁۠Ǻ㥝䨹㈊巵䞤㜖浓帷⦑枃塧⺗⢮⹜Ə䔹丧緓䝼㭉ᱝ夲㷒‘ᐰ彁⡁牜怪Լ'ち炖䘤ㆰȥ෈ܠᓈ㙮Լ㢤ဤ␧䧮ぞ➐Ȫ㾥౉掳搠Ⱑᘡ㜧ઙష䨟㢉⟦傀慝宕Ÿᮅ䎓ᾗ䕭䬠㲚̼㣣㨅㹆䁩ṋ帚Šᶍ淇傖ጢ浘叟揂၀墍悷㝡⋀ߢ㇁粱緰เᮠ㬤䬭ᰯ㱑ၬĞრʶ̀ຎ篝䦀姀䬩崧㘯琬䁁㼴ၒƕ䀽՞ɒՓ尠ᤡ⟢缤伨瘢)偒&䅌aϑ䅱橓䕧勯斿䐢䥝ᰨ砬ࠤ案丶࿶㭀࿨৓䇐缱尢గᬡ戻䀬࠽炅ཻὺ䄂ǹ矓旻䪑㎣㲃嬦ᬰ᧾ѭ傼侳ǆ㼼Ԅဣ廇吁暽洤媟澋䜨䁠桟࿆ܶ㯌綊۰㽀廮ண䴤᚜ⴂ姣㎻⁝丳Ⅎݜ礙曰ⵛ畠䑀‣Ὑ䤮䧪琋儀­䏮㹱䓴籽璇ᴸ笈፞椯㴓姷ѿ✨⁬Ψ夠޹燺ڨ⩁掿᭞ࠃ梮؍㐴្ᘤ濌㱌㠞播嵇㢖碣性Қ䒘䘀୨惤ƨ彲㼴㽸窫洷㊦䲽倡㊕生ᇢ収⟊俵ᶻ場羦ṳ夠ㅯൡ啜䪑唆⨟ట焌伤弨۴ˉ硫伷䫡承㕟⺖㔆⁁叐æ伾 燔獮殍叇䋗⺽籙䕞ᆹ䬃௎ᝯ႒䂉㣨穥渠㤷桦晿᧦䧙㸤簽倵ݰƈ庼㿂窨掉估㑯湿䳞䷘匒怲⢘䃦䅥猔猜ዠ㉠怖柃僚怮刢瘫௖៤䅄岪㩼緩摫畨弱䐣ൡࣛ氵4䦰杏䃘ᴪ㭪秥檳柀ⳎჃ神ນ㸫V⯪健⺒庵㮴繵穫擐९ൿ╢⦖欃䘔䯅➒⻊屉㳴硉篴ષ絮橾Ⳝ榙䤗ः叽ក研循屒纞憽洧䉏䴏᳛禔挝◬殻ព〙ങ㦒眅犫穳況悂׾寛┃搥氟箾䂇ˑ㸶૩緋棇Î嵼櫞性挌嘟⯱⟜栄庩㨊痉濋咷忏ͽ⛿㶕ᔉ☘毱ޠ睆弍㣨终ࠍ緇ᖗ୽㘶䩒嬎⋥緦㯬埮彗ᾦ犉羋楇桧㣾䷻⢮㌶ਧ䯸䝢盘疳㩌礸ফ䎳擎使壙Α䬛䗠᯺埒乹必㨲籕掻棷ॎ㽾£Ξ望嘂䯍⟰滌沎㡔絕愻啛む⣿曞㪚ᰣ෾஺޺癖弫嗆煭恋繗瓱兠໘䷒埮三毴㮀ì≳㢃㜱犝扛玎⡠᧘㊝⸡痪⮡៏⽊屣㣴睆殻橷↏㳼㷜Ν眕渐对᠀濊幣㢶玑睳檷㶏㍿ᒿ䶐甍㡒宰Ⴡ¬崱島簳尬ח嶏㋼৘ᮔ✐痽實厮⻮崶㶠ক抝秧䠠䱂⧤㎜眙䷯寶㝬〝库㰶磽瀋彗ㆎ˿㻛㞒ᜟ瘇㯈㞱滔⍫㪺璉湻症礏૾Ꮨᦒ伕㘞த䍘潫平䆮硭悝綃⬎旾Ò䄩㜆壵氚捻渢廷㺄罽桛厗ㄏỽ㻞Γ朝帓㯎瞷渵ᳩ㹴稽撋䄗㽠፾㝙ྕ㌄樂ᰊ䌳湕ȉ㭦疳啻瞻疎沯᥿澙⬗弞寭䂦滛侠祧㬃ؠ⒀䫠䗽⻺宝✛仲ߘHὸ浓㥡෭拋晷ᇎ廾寚徙欌締㮲ဗ澛岗㤚猝杳儗椎㧽㓛䶐圏縊ᯄ瞔䚇広㭺燍翭是氿䒽₝砣ȑ༟߳㟎᤭y䏂瓦稱撯ᇗſ╞֓4ᘘ⮬៉⻂峥㺠痆ṋ懐Ⓨ痽炘㞓服瘙޲垴火䰵㹄೵筍湷۰⟿ಚᄗ挛䡣⯬䡇應⃕㷑猕癨⣗娾䃿炘ඒ༛搘㯑垣澁忟㹾稳懙䖡磡忿㓝羜䄉㘚ᯗ❜䊳ṵܔ禲S夠î㦳͛ဢ␼ᨄ㎮Ⴠ⸽淦㷬¹愈੯瘰時罚䷑䀳ᨒ㏊侙侨6㶪ѹ緔ඇ἗ᖾઞ嚙㮖姣玦栝俀怘䚜翳憁惯≠㶾䝟ࠨᴈ桐琓枳ῧᴮ㪼焈Ĩ⿐ⲿ冬䊞ྕਆԝᘌ㟀㛅䅚ޱ糝潛欗呦牜ဤ澗㐷䁙䯯ᝒ’໮˙祵爍偷჎慾⠔䖝吳⏰䐽桚ἲ嵱ס獸໧篗ጿ㥽䲚僘⬍搕䟶垞ỽ帰耆籣槧梷灿䕼沙⺢㼚縙ࠑ㞡潜㹊㠩矽柧灯堎ヿߟԜἌةω࣓粂㳐繦監楻甗稱䥞㵟⤗挗樅䃕俈籣Ḅ穄Ĺ築ᅯ壮婣捙唑⨛ᨕ⠖悕Ṙ䂪粉糳槰ㆇแ浟玼甘犚㡜堛枍並㿶㦌籓緓壯啿፜ݘ些ᨂ秸琉侳佱筌綼绫碲䑈ǯ眿弤ഛᔐ䯴寵ង弹⁲窚ޮ᚛䠯Ɏ恞⺙涔戅灔ࠜ矢ᘎ㾨竱ٸÍ䷯㣗䉋䎟劙䒝牞䞠⿸怌㷢磞紫毧幏₿ᑟ粜㾘਌◤㯧⾡冩䀚祑ഋ棿⯏皗䮡⦛䞚戞Ꮰߡ㇎丹㺶㪅瑀ੋ穯㽮玿㊜猖ഛ䯡➠䤖砙㵦㶔ы掳䣏揯㕝㍘㔟䴚䡕珖佝Ṛ㲬禳㋋滓搇畿桽Ὓ⬚ᨃⰗ㏃⽳ḭ㹳䎹矹玗拯㍾㎾嚛丧䨭㧱៲濾䇫㹲老⨙槄Ũ㧿㺠㜢憞⺗ॲ搡⼠D䜘烡支␧嘦ᑽ澋往巠ޢ繼睑柏缯廝皙䜔␨琀㞳俰䜀統㳼ٴ糛缧呧丿儛嶝〱⏫柵༷䇝ẜ笘㻢ࠇ浸䛀ঢ়䅤̛؛嘉䟀玀彌㱢純ʫ篛冯⁾๝櫜栈䘉䠒ៈ⾦‏嶰纞簃息皏⇎㟽梛㾓᜔㷡ᮨ侣侔䋧㣾㍻耛䜯۾尢ᦚሚ清簛㟫⿨惛㶩䈅甹翗垰ኾ䏞ፙ༕⨌㰘埪俉仅㽮禉筋楝妇秾喿ᖞ㼚嘅㰐࿎栋彜緁㼓篋焗经揾枼瞘ⴓᨉ㐉矬倇彅䐀䃪穋猗叏䧏妿㚝➟䔔旺࿾ऐ㾫㼼翸籂嬯晿楖␼禞䀪䈇㷥㯎ᵗ廰̵箈箧稇犯垾ᅿᦞ䖛ଛ珷㎤圴䀎崿㡑獧睗䬿㳏ࡾᤝ㤗搃搏射澽瀁㳆ຑ熘૧彿ᇞ淽ԟ玛欍ᯮូ漹弓㰲翁睇撷檷୯牣ᢞ圓☖尊俄佭彔糒稈䛫穏䝏岿巜㪥眗昄柠埲俣怊㻆㫓煛盯唏≠㋞枞㨐嘁㰗⟟弾㹦䀊筽爷矯仏ᏯƜ䶜ᬟᨆ࿤⾵佱䀇ᴋѼ琙睸ɿ䋾㮟㝛渕㼪ࠑ䯟ᮛὊ罵簾§硧傏敖䖞䬡ᘚ㞏剟䯊➱忑沸旇焍湗绀㫞⩝庚㘒␎ᗻ⿽ྟỈ罝㴻燧总紿糏原ᤙᖗᰝ䠍ྯ圳䀊崑稻缃男癏瑿䊝㆝箐缜⟦៎瞲潑緣㹍睇皿绿㤴忂䩛䔒吞䰚俳忉Ổ绒穧移朏䆿篟䚞坥ᨖ⨝䉐埫Ὃ䟸⍹粵瘗暗䦇睞䫞崚⼗樑姶瞿ὃἜ糖㢹累澗笏㢟爞穧ᬖ㸙࿧猼⡌儻Ỻ翕矘ࡨᬛⷡ尠眢性倐䘑㿊恹伀·稣秗碛凟岟屝柙Ṟ伛剓‌睒㺤㶱㽇窳嗟熗炰罁繧娨琣߭ᐚ搝缧絊Ẃ灏福壿妟⧞䔝綐尟巨俔⿴Ṅ耆秏磣緟抿Ⴑ期增侚䰈✓ᗑ罩㜤㰦筇璧羱爟∞ᒽ㥚䊧<籔䟈潽有᷿碟祟每抏↞㌝╞ᄖ搐⠏⿬⽌潰㝼⼺ཬ澅ᝋ澝㽍罊澏恢季ࠣ罽佂᝻缪筌彍缵睼徇罄ě罳㭜伲Pᒙြἦ㾘䜳఼æޜ彩っ睧垎彄澁㾑彙罔⽥羜⽀Ā睵彰ĕ彔ଭ罨ï睾硵ᝍ侍罯债⽰䠺⼷ⁿ睸罿眣潿眷‫杶༮ࡅ傔栺⾎Ὦ࢝杶ཕ侙‵彙᜺⼬佶༷缵⼺⼷缨B偙Đ䠤傞ₙ‽ÃØ3ĝ×䄺⾃ę₉杤㽶ཏ₝债⾎ãò㍗ÿ睉᎗Íࡋ¿¥⌼ࡵēᝣ弫㾑⬱䊗✴侗伿✫徛㽀枝ᾜ佾⼷㼷灇当ᾒ伫ὗ徏㾑潷弼杛ᾏ彶你罀㾀罎佗ὢ䃐罵澟ὶ木㼨缠徐羀弱杣潐彳⾄罨徟❋弬㽈睩坾¯⼦罏⾙睝伲Üî⡬弫᝴¼彖ށਡ䃒ó㮎F笴ႁ罏ឈ⌹䂫孙䃛垟侊ᾊď羓眭ݟ缮圠û瞅彭㽇睥徕罉Ἧ眹垈ď䍑ÿ眧强⽏ざጺ⽪恐࡜场⼭板瞛Ĕ✭¿䜰䃝罐䄘ĕ垆⭅䄌朴ÎÓ置缫羁ੀ⃓ࡳ㬷羇䞙䃻侁੸₻᡹ܼཉ羙罖㝕彾ឍ䃛睽䃬⃠½䄀¶Õ缭彳䂸眫䃺⽉睟䃜㽔眼㝻罘₱䃰⃔đ䂬Ą怷㦄₼䝊᝾࡮࢘⃇罴举ࡈ⃺徜ᾚ形Ἳ㼯伶徍ཾ㽿佪Ἧ羕䃏罾影㼡影୾ὅ㽬偈=/䜨⠤ၦ࡝™€⃶Ì⃪㢙㽦坄⽅㽝⃟㞍㽅徔⃕Ã䃅缲₨Ð伣㾁瞄彞¼ⁿ瞍⍋み眿⡶ྛ䄐䡩㽶ྔ朷ĉ౶ཐ罶ཌྷ⾉¼ᠱÉ¿䃚⽐䃾䢘့ྑҝ杗⡗⃸怽⍽ᡮ䢑✻༴㽫㮑౪炈塑䁄䎘䀽⎞枀惣ᎌ⑥䆘D偰恕䝿ね㬵ာ䠹,筦漯❓很䃙杸䄋弮၎⽛彤䂸杧彡澗㽆䢔䂼林後䃼枟㼧὿彺朹ᬰ罀罒䃏Ὥ⼭澈羍潝⾘㼤缦䂭愆䃤㽶䃔罸彔㽵札併᜷℗朧瀧漮愖⽀᝽㬣偏㽟机䡥掖恩潆侁ኋҟ䃾ཝ侞⃡ℍ䊌彤ᾔÞ⃎ℓ侔升梗梊㽧罦㾑಄恊㼺得罪ï罦眹缿罚µ㼦Ð¼⃢⃍㽕㾖ò⃇⃌㼽杞½᝷్澟¿㭄ࢋ౶ཱིₐ筻䂴oݠ嬺⽛恿⃾厝¸怺⾍⍠䃺᜺⼴⡿瞄䃿睐k|⡤၍è未უὶ༼侅Ë弪ძ⽮ᄉᄐ䡱ö༿彈悷朡Ö枅὿䄉⎐䂭ὑ⃫悽Ὡოὧ㼤䃃ἡ惷㼴䄁惯㼬䃼惌䂩⾇愉⾜䃙⽀罙愂䃰缭潰㼪䃍⾃⾊䃈㽺䄐彭愍⽄羄〴罎患傔ᜨ⠮枌羂ᄊ罳䃽彐䜽传⃝估ᄈႲ㽿愓羟悳త储掘ཌྷࡗ梍睇捽睴⎌傣睧㝴悖㼦录༶澑⃍དྷὉ₮录䃡㼤Ⴚ¨⡥ℓྑ㾁待㾙⃯⃜坎Ὁ彆圩㽶ᾔᄔ漣ℜ℞傻⃝䃩ἧ℉ὦ⃙έ愙㜡Ï₵据Ⴤ枉Ú侉Ē罾ᄁ჏䃸ိáႺ⾑ႷõႵᄅკᄈ惚䎃僂შ惕ჿ瞟₺⽮ࡈy悙౪₭ჶ惨䃆彖潫彔缼伾惻徐㾃Ⴞტ佴䂯㽱惱⼬术弼䃉惥ᄛტ䃧Ⴥ⾇ჯίᄅ惊䃐㽏ᄕ⽚䄑¯ლ䂯䃴缼搣惎➘徃惄当࠴徊⃔彝伢僪坲㾐⃴傻ࡒレ傠䡕ࢄ恪‽၍息ၢ»㜳సナ⁆オ‶ヴ⃹⃚儉㽝䃿羁僵㾃䄕㼾眰Ăℌᄑ僓䃑睄㝛➐䢃‵႗䂣ż䂩Ⴌ澇Åㄗឌ㽒䜧䄍⁼᥅傋㡽ݽĕ儐䠾Ⴍハ₥箑ѹ繍µ㹫r⁎❏潛⁧ܰ愝傳僣僾即傰䠿ㄑoÐ悠炸悧僌乘Ăャ罢㽎ユㄆㄔ✿惱䃟愆⃤㭈炾ョ瞈掔厞缼儞᎒影罟䠶㾆据彘კℚ僭䃣⃆«⃌ᄓ⃣䃱傳䃹ヒ₹僥ヷష羆算ハヿヶ炪⃏䂾ႄ⡴㌴❮炴ܭ᭸悭ᄗ惰ཝ伬炠坨ཐ⃻ᝎ缳಑烾罷ಉ恾>₨Ⴖ䡥焆猪·㜭䄁㄄Ⴍ㽴ზê烵罫₺烤彧⃈â㎁¿⃈ᄉ漺⾕ㄋ儈{焎䞄ࢀ⃫焗样㥨捏ē傽僠働ĈÖჍ⁀䃊✺⽣⡦⠷⁭悔⡧ă⁦ჿČ愚Ⴖჴ㭣⡪筎䢟õ筅倷㦊瞘ࣦ烛恔एìࣩ眤佰炱炸ἲ᭕炰⃝坑䃞宎罅烠ᘶ፮恬烈㎌烴⍺च㝢僶㼢热焖僡僮傩ヲྊ炾࣊ཉッ焛₳炩儓䄚烏䞏䃓㞜፿睥Ⴖ烛朣儙ࣚ澞ᵐ炾䄈὞䂲ᮆࣟ⾘炴僤炳౭࣎ᝠᙓ恾ࡓ悎梚ࣁ猱罴⍃ࣈ3ࢺ᝶ज烺儉缦僄ᄌ₣䃝炪༣烡ࢪ烽㼮䃳烰ℒ⃢ჍࡹႩ࣎点í儗䝟笺⽘側⢈ࢠ䡨P❨䤜䂥Ⴏ₧罨䢴m¢࣡ㄵࣕ㝕ࣆ羆⭋ࢻࣦ࣍₪ࣞ〈䃒匢䢣࣓坻美p䡖リ睊䣥䌭焃睍炮傱ヷ࣒ࣞ烊炮僑傱ࣙハ眵孡Ĝ⎙儐䡱Ⴅ傡䢩࣐䢥烋杍傠䢿㼨䢥坁烢ऐ炤Đጷ羊䣒ऋគ䢤㬳౵䢴ᝪ䣶₯杓玅烂»࠷缣䢶㍵䃔₾弶䢽焙徖䢯ࣂ⃁ࢹゾ䤍彩垈儃㽫䃐惙僫㭝僳朵ჿ䤐䡎ᄉã₝⠤䢻机⽙惙࣑¯ヷదძ傣ė℟潘`ࣜ࣠ဴာࢳ᭾ᄌऔ⣼࣫僻圷ó₂厍ގL⡐惢⣐⣲⤀炬䤅ࣇ儆潔侍ὗ傧㽯僇㾞惼惟僡⾓Ἡ愑愋ჯ強惜䃧ὅ澈ュ漥悷შ㾗ჭ潄ヱ´タႰ彤缬ム僝愌ヴ㽼ㄔ㾜ㄗ睗䣒塝杋᭣朥杼愙ᄚ䃫朡⢣ጨ⤅潛杪䄓⣗枛潏杙䉵⣴㼠᝜傋惶㭛ಞ潨ᝮ⣗⤘フཷ潐ἤᝄណ刴ᝓ村佰ᾐὑ杸獂कࢵ䣻罓䣄儍࣪ヽࢳ䣈椓惣䢻羝䤌ፃ䤖イ棴棶᎞モ烡アྍ炷ऋ⃑ホ₮䣣烏क⣱ङタ睯䣶ྎ㹿睊ᄙ䣐惟ヰ悥ࢹࣤ䤚კ報Ćი⤋Ù჻⼥䣬䤐棼䣝佳䣔棱匦ℒࢤ烪ऍ䣤梼棢彿炬椓䝶䜺睂儙⡫䤆䣎ࣶ䤂棗ࣁ傣䄒椑デ䣝㽿࣑ऑ睚棲碐⢶梕ጧ䂷恔.䝏°傯烧做䭿瞃⁝䍷椔䢠⣲獶ཻÚၿ睿棧梿梫ę⁾Y䤏ㄟ䣲㍟コ灊径⡠᣷䄑捃ン⁖⢟ 杤ᤄᤎკ恼ᤦ䜴ᣬᢷ⃧Ę⣚棤⤄⤖棐⣴㭪杨⤆椖烫ヮᄅ僱䢱ÐPᣌ僟垚ჸँ䤀䃆梺⣱恌䤀༼䢳ᝢ㾌ᤕ䣼瞉梲䢪㽥棴ὓࣤᬫछᝌ偛ञㄧऋ⃤Ⴭ䄞ࣼ⃎࣋₵罯ࣣ椐ć䤟⾒ℚ⃷䂥ܺ⽴⡮ࢃₙ⁕ጴऌ⣿睝䌼᢬Wၬ捶ྒྷ㭷ត㭔᢬ᢩ䣍࠱䤐䡺㽛É䣃儖焐愐⢪䝤ས⡞ᄟĝ¨傿⃗ဣはၻ䂻僉ᎍㄐᣅ⍟䣤墮ᣅ࣎ᤁ棞ᢲᬭ恢䣉梽ࢹ梻ࡌ墪䤐䡫➏〲ↂᤐᄃ䢶䢂壨挺げ壸Ⴎं烢椅ᢥ罛䣱ィ棲棍ᤃ棊棞䤋✷㤪ܪ䐺⽰❄⢶潲Уㄐᡚ䮋椐䢚梠惁䣂ც罵傠惨捄⤊䃶ჵ䍽ᬪᣖ椆梨ᣍᡥ傭僕儋烙Ⴆᣏê羏ᣃ壳⁛½夞棸⢜㬷¾検ᣞ梤睮ᣄᣚ惾ᢢ㼲ᭊ壺䜳ᣆᝩ烆⃜壪墿ႊ墾悂ᣠᘶグ傚㽊㝜儈⍰㣜烙᢭森ࢻ瞍椚¶夝梭ᤖ夏ࢦ཮ó椙⎄❗ᣚ栣ᣋ䡙Ō⣦䝔J答棦ᣐျ?᣷౰㤟ě僝傤梟ā侟ùࢭ僳¯ႄ壂წ枖㣁缭ッハğ₞㣅僦ޚ㢫レᤏᢅč儁䤓ㄑ䣼ᦚ•東䣙㢥㣉ࢳᣮㄅ㢸⣎棶༮䝁壞夛ݰ䣚㣈烈⣍墬₡墻ョ‰᣽罡椅औ壗夐ᎈ㢩烰䜮羉炨℞嬮㣰澐vᝅ棺❯㢫䢡ョࢲ炶睪烽椝䄂棖壦®墿࣎夎÷䣯㤟ࢧ棎枟²A႟¼傁⢛椅Ú႗恜東㢩ྃ⁫宍ݓₒ杷䃊恼怫墸⣢碩夑䤗䄏烚ᢥႮ梴墮཭ᄋ㽈䃷僀儝Ⴖ⣣ტ佄䃗㼷彾⣑惬䃿㼻ᄛἨデό惥⼱⣲䃑⣯Ⴉ⣵愑伽潀役⣣⤔ュ磬ブ碨傩⽙夁灨價ㄓ㜡䡸傯惂᜿㣘烂䤁ᣍ䢳䣯㤉᭐⤳䜨㣦ࢰ孋磶᭜Ἢ•Ὦ㾒儆彪働澖彝ཟ㢥ᣇࣨ⽰⾅⃥㽨⽉㼢椋䣎傥㼹彩㽖僻䣎䤅缵㽐磐Ĕ㣍弽ᤑࢽ羅Æࡨ怦型䂠⡀ဴ礋㡡ၬԛᢡᢠ惏桧⁋ろ※垊碧依ヂ墾㹁塧ö᣷ఴ㣍ࡽ僿ᣥࣨᤖ烶㣃儃㤑«傰烁棅䣘傲ᬠᅅ瞄僘棟壤1Ҹ⃝ㄋ磔ཨ㤞⍭⣁⃇碱₷礂Ἡ⃊僅偯礞㾏磋䢣ℚὀ礄㣰磴㤐磤ӂ潴ÙὭ⣘磞ӧ壮ཚ⤖惶磅⣘䂣Ⴞ潖⤂佳ჾ碻ᾞ磫ს磞⣻ს⢧ᄑ磠㽾佉磄ス磨㾉⣽潴ヰ徍悠傶䂮漸張⤅杕⢢潨碹kԋ⣧潻⣄䔛⣫だងむវ獷⢹ਨ᝗惡ң碵䢹ӡᣇ㢱ྍ䣪䔎ݢハ㢡ܦ䓅Ӆ༮㽦彷礎㽶彭Ӟ㼹⃜椟㢥₰⼮䤀磕ᣘԃҤӪ棾䤈礗瞉僓椊⣴处睛ԍႧԘ䔎惰杶⣃ᄖ⢾磎⣞礀ヹ䢩愕ㄉ悢䃑碠㼲䄀䓘ㄑ⢵愐䔙碸䓔ッ漵磥⢵䒼惀恣愁笩䒹䔈棷僧⤜䒻惯ӱ⽢余悆ݟ㾞⢫␻㣮孝作ᤃ碼夑ұᣴ丷₰㢾r彼僻礘嬤⒧碲僱⃈䃮䓩ℎ䔉№ࣆ䤘㤀⽸ӽ烣ԕᢧ䢪梴䒬㢳椋᝙ἢ缿⁋ә䔃彥䒶磦⣖碯僕䓮磞潿働䓔䄎⢡磰ラ愞⢠罨㄃䔙惩礓䔉磫䓯Ⴈ䒥磆䃅磛䓹⓵磧ԑ侗澔୿䎀傤礄杕澖䃪ⓨ佴┕₍⢣杇枖恧椎䄌䤜㽐⒲᭺Ⓤ䓉為䒻ࡋ⒴椞ნ极灷ᝦ䒪᝻罇Ⓡ桗罇侁⃖䓒僕ԗ礒὏磞䒿碲焝ӱ㄁䓂ⓩヒ⓭ᣳӭ罟ࢵ孟ヾӮჯ烟ℜ⢦磸ð┆罠样缯Ⓑⓩ梭䣳磣㬶䠼攘့Ⓔࣤ梈ℒ壬椆ጪ撵䂥྅ӿ┖惌⒭ԋ怾䓜Ⓤ¢Ⓘᝐ擖䢸ӆ夆ìႸ撩䒷䤉䒦䔒₮䠽僿瞝壊፫ᣪ缬ᢧ灿瞓Ɵ嬦⓸ÆⒷ傶Ⓟ⓾䢘䂷ҭ䓗Ӂ悯ӱ潞┝䔐ホჱ碷὇ჱ⤑⓰䓩Ⓣ⤋䔟჻䓦䄁来ⓧ䓖ㅘ径䒮±撥ὓ惁;⣶⽏䓤栿䒣攛悠⓲罁碽硬攆⬩Ѫ擨⒢擼墸ⓝࣺ擀ᄐ䢙㣴Ⓤ攓䞄ᓢ罔Ⓙ⓲僆攕ү磖攙᣽ԟ㞎撽梲⓱䔈擔㣁擼ხ䃝ⓢ㍋┛᣿恪磍ᡪ擻䂩墈壟₴⢷恑⁌⤂Nᓩ㢹䣯棦ӭ恫㤞Ӻ⣋㽖情䔕攇擖⓾意僷ҡ澟僓Ⴠゾ⣿䒣䒱磁⣠䓳䓉孥惯⣨罟Ⴛ攕惛攈䔟Ⴧ擽Ὃ⒩⽄ー怤ၡ潋ᔍⒺⒺᔂ⁄惹嬴ᓅ䉋ᓳⒾᤓⓌ擗⢔ᒸ梳磸ᓓ碶䢏ᓳ㭒罍磴ᓎᶀ哢ត⒦攌ᔍᄆ擜ᓼ⒢ᓭ棂ᓡ䒣Ӿ擒棑䔝烸擬㤊棸佺森ჭ碪㣾惽壑Ⴚ碠⣒磍᡺ᤉ㣉擿ª碦梲磖惑გ唝ᄂ唎⠪咥烫侄⡦唛佐ᑼ㣞Ⴓ壞ᓾᄞᄊᤁ䤞჌䂰惑‮䜴⤞ 咢嬷ę⁊壔擲㎙咠㣥咸ࣾᒡ墤┙‧為㣭咡ᔇ㭭哓恴倥Ⴏေ孳㤉࣍Ė᣷౭䍼㢰ࣷ⁏℗Ἲ⼳⁏ܷã墠惙漾唛唇ᾍܾᓯ哌!Ⴙ䤖佖⃃唐⤃壽桋㣎ᣵ撧⁸䁿`桥䎐响⢦⢯‡⾐哔䒵㹫孽ݵ⒴㓔纔㓚䞗⡊缭磊缽ょ漢㔒罔杀罎⼮碠᝖磣὎礃Ⴑ惾━箝磱炲ᮘ㔜擁ᣟᓂ擤㒰㤗ὺ䣎ᵅ潨哶䔈哬⓼ᓠ攍Ԁ擢ᓢⓞ攒热᣶夔唗࣬哊┎夌㤚碤ྒᢦ㤖Ӗ热㓯ӿ睄࡞ㄋԙ䓤F礑ᔆⓛ㼭攖礖┍擺㓭䔗ԍ䓿䔅ᓀⓟҹ惓撸カ撰㼫䓤オ䄉Ⓕ䓃ᒥ⣘䔖⽼ភᒺ⃝佅漪ㄇ㣊ザ䢙⼺ࢲ⣹Ӓ彬ᾈ⎝ò⤚擁㒬Ⓨ㽱㔊僀攚壁レℂᓄ㣴唛䢡撪ᒪⓄӓ烥㭫ᓦᓯ‴⤐墡壋壏Ćᔁ䢵㹽㓶ᔗ⃁ᔉæ哑咺ᣦݻ⾋᣷ᣳË够»⌿咿烁瓣ᣂ⣤生Ã張擑ᔇ僷礅䓽ᾉᓏ傺㓮Ⓕ㓝擛㓠ᒺ伿Ӑメⓣ䔁Ⓑ㒩磓䔗㒩⓯㒸罻擈䔙⤛䔟㓝ᄒ甋ᔐ㜽悎甃⒭┛ნ㬼罠璷墯ᒨᒸ甋⓿壘ᓽ፯璪❙悞₟䝖፞㓕眠ೀ೬ᓈ哴璮䔔璼Ⓔ僘㢦墼甄唐擲ᒭ㾘Ҭ哪ᔓԁ着၏•჋䃶༤ႜ䢚唚Ⴚ唂哨彋ブ瓑䤜ࣩ壐朳|坸䀷ᢱᒨ㔉甚⣻㼸䄓㒥甕䔋㓽撥ᔝ擛悭甞⓵ᒳ攕ᒳ䓸ャ瓋攃瓕惘罓瓍愃ᒧ䒠璩䔌ೂヵग瓱棐೼㓐瓻│擕೷œ圠ೱ⢉漰ಪ᝝ಪₛὡ㔇礖䔟Ⓩ侌⓶攘唘ഌ瓝ӄಾ擵ᣨ擋睔ಥ㒬ഘ擹䒦炶Ҳ哊碪೫ᣋ怪瓩瓊℅ഀ瓂ឃആ伭ಹ炳䢨䴊⁠ᙲ筤Ⓦ焘甞⌤䲨಴瓵ҭ༸಻೘ಽӤ哉㓁䒴ೈ擢璳үೝ坙ὥಢ჌4I哹悅❯₰惦⠸❉哮⢘壁睚哦唜Ҫ瓝哸䒧ú磮甁ᒻԃ㒹瓤㓖೉ᓍ擞悽攙ᓮ⢾Ⓗ䒧㓰ᓁ⓳攟影⒣甐羑ೈ罋䒣ᔉ೟ჟ㓽悵䓻ᓌ೥ᝅ೓ⓐ䴐፴䳖㔊䔈䳻㬯碉᭪羔ᣰ唎㭻䴍恵棖ࣧ礔䲫೬䲠撬甑㓌環ҧಷട羜瓙㔒ᒲ䴂瓓ө儇⃱撵孂猡Ĉⳙდ䠡Ęⳑ㣼㤚㔁㢡䳣㓁䲶ഓ彮愖഑䳹ᓩ䳡悾ೕ瓞೑⼡ഃ攟ӈキᓱ೵䳗ᄋ擏㓳瓥礛撸䒳ᓝႼㄌ䓷䓰ⲳ惨⳱䈫惯䔚悢䓻悫Ⴠ性惠⓰ᒰⓒ䔆㔆㭧䲼㾓䲻⓫䳩Ӊⴍ䄔匧ᡷ᝸瓄┄䴁અⳭ杔䴓೟⒯䳋ಶ操Ӿ䒿䳡ᝥᣞ徉㒲椐磀ⴂ䴑䒮Ⳍ哹Ἠ⳯擈ⳑø⳾卤Ⳳ㍗ⳤɨࢦ㍎䴔ࡷᢡ㣪ೝ䒣㓦磵擹瓩ᔙ瓼ⳅ璧弳ჵ璹䴛㓣撽䓡ഒⲱ┓擑ⓑ಺ⲩ೙磭䲦⳿㒫瓽䳳ᓤ䔑䡗擳䄗䓄棬䓿擞Ⲡᔂⴟ䓧悡ⳍ瓹桲䓰䲲キࣞ࠵ⳏ瓭䣮㓭ⳑ坞罟䢇烣ഈ⎞羇焄璽Ⲽᓯ䳸೬甜⒤೟䴓Ⲩ攓ⳗജ⃥㓈磞 洚嬹䢷⽕㸪漸䣘䡹᭿睟䡠愔撰䴃䳆洐ጡ泈ᒿ外泎ᴳ泙䄘䳏‶レ䀣侕፞沴䲻沯ၛ泉ཁ沵ԗ䲪儝Ⳙ咼䲩㓜䳎擧ಲᓠⲴ㤀ⲻⴗ擥洒⃓佈悧瀺䴄恽㸱æ䴕ݑ¶䳫傲೧咠㤅㹉᎕ĝ洁焑ⴂࣳ䴇泈w泣佑Ԑ甘棻㭢ᴂ᳤ᓷ౻K杧洁੺ᴍⲯ泽ⳏ泲Ἷ洑沮擩泄唟䲵ᤉア瓻₰ⴐᳩ䓼೗哜㮇律䂦ᓏÖ哠䣩ࣷఢ桚Ⴜ᳥䣦沨炲᭦Ჹⴏ生ᓤf᳠ᙸ垛䳴⍽ᴗ泦撸哌䳣ⴖ攘ᄛഎᴉ波䳷ങ㔙泲䴌咳䢃‹䣄ᢒೞ䲠⤉᳎\"栴⢟Ü礙ၓ4擦礐ᓝ伣᳈䲷㢤䜭笫使傚᳸ཫ但᳃Ჱ㓱洌䲮ᴓ᳿䳫Ტ䴀᳃Ӱᴔ೻ⳅ㔗䢡彸⡊哠ピⳠ峜Შ椁㪛佖波擎ᴪ峊ᝢ纝傈峞⃚峘崁㓔瓤峳Ფ哮撱㽠᳜甇೹泻Ჽ㾛ᴅ㔊䌯ⴑ0⣚䌱崞⁑岲崅ᴅ䤁㨬ӊ彪岮㓎ᶙ峖恁嬪⁥Ҧ岳ಌ僪䒶䔁洃᳖崜ᓛ೴崜䲴哾峔哌崗಼峥沲潷䣪䔚┏ೡ䊟೴ⳁტ崎䴀䳧儆ഛӐ泝ႮಮⓈ沮⤑᳸洕璲ⳃ攍瓕ᒠ䒱೗㔊Ⲥㄕ䳉┚⳹ⓦ⳹೫甝悢泜ニ峴㔜თᓗ璳䳍㞕岽崈ᔖ㔈⓭ᴍ崜ვ峒枆䓭崊オ ⓓആᲱ洏泑㓃ⲩ沫Ჳ崄ಬ峲┋ⴌ峁ᴁ撦猹䒥ヲ㍏䢪璴ⴞ䲷峟Ⳁ泉璨䃬ⲽ჆⣇Ӫ㒩䳎೉䳠㳂峹䴘沵ᓒⴇ㓅䲴沵䴒䂸㳝ᓚⳌ沤㲼沥ⓙಶ⳴㳂泹ン惆㔜᳼㴒㲥ᾕᴓ洚捗桘└卉㹷┈⍷㳛圤傏ፔ嬸砳࠯絏孕猿孉ㆎ挭異w㴞捶假ᚕ挠筦傾屸獲岱棣ጯ㳐岳౷㴘䳍简಻礕Ⳏ獫獶᭨恆Ԃ灏㳐?㳖⡟㴓猸傍㢺愀ཊᵜ紙㮜㍣࡙⌣筐匩䀯ీ峣ፚ糴粻࡜糭睥វ㭪㳵烞糶ᭊ粸z惶畊ᶉ恁糏ၢ糎㍖ᬦ糎ལ沵᳤卩紉➑㬨瓤5粨~㮔匴ာᓝᴈ⍽糸澜炢糝灸だ約䢖糤卣糩匿璶䢋糠ᙰ紞⍧糉⍜㍀粫ᦄݡ悊ݷ壤6杤匷紕糰`ᙍࡇ紁ਰ̄璴傁⡊䡄倭⃦⡓⁔倧す糥甶ྎᬪ⃪㎅筍ࡨ粭̴ख़ᴹ浪⴮Ύͭ⭻搾堲ஆ孱䄷桰嬢⍺杆綂Ϳ塋㲮甾❑厒;糭᳍ࢀʰʡ粮挶䓨˸⢌8ʲޘ˱⬸偀⡙恮࢘䁶ណ栠糜㎄̊潴̄ޔ̐ݰYੌ˞浜㶗֗冚ఽᰲ˚怩R˥㸪ˠ壹ᝦᒜ祚⭰ⓦ̖ፙਖ਼ⳙ੠ᘠ2ᯜ罃ᶢ眢焐⼢暻Ⱒ璛ⲳ᧛⢢尠㢢勰 ⹓̕ᕣ๴樢炀砃〃㌛ᶢ䪢伩ᓈ㶽⤸⦛⼨⺀㝀矙ࣁ⴨㴬ජ淢⣡ī　⛍ᣣ┧ঢ宒㴢汳᫇ጢ探垜䭨ᶢ怶 Ý䆐䔵ⅳ䅴ſŬ;䆀䆛䦨䅦8䅤䅿䆍槙繳㹰ⅲ墝⑟熸ↂ䅨5↏厲旑ᣂ㺎䦱↛্↉ↂ5←冨凇ƂD冣䦵Ɀ硐㼹䗂嶸[瀵珅শ䐨ↁ媂␥繤慽繣㦤ᯛ৒慫Ƈ᪅慢憂憖㹴䲟ᇒ慪慺瑰砫ᢚ慧络凖憎慿ↁ灄⁁憜纈ኞ␬䁙憁䦳慵慤冭憚⦺_淇Ɣᆋො凗䠿緙᧊Ɨ䡉⢱み慬ᑳ⑙磚ᅺ川㹲␪⑞秏㑋呟ፂᆎ冹ٞ凟☿凓乂张ㆿ戻倸ず姈ח儯扂ᅮ᪂㼭冣瑗ⰰ䃜䁀䖨⊤⁓䆿䡞⍎偙ᠪᄱ偊弹値䀺䦤䀩㦣◅㧌‭၄䗃׋ⰶޢࡁோ૟ᅰㆣ☯凙刨Фಿ砭䇄戸冝ᧄ典⧔兩ʗ琼兢冝ֲ兪ࠩ:沟䚦兴ੋ穾Ꮅ໅涴淂⦼ᅼ噼ᅿ㧜榼䊒በ嗞⦫憙寀〳增ৄ琧䡀ᇒ⁘叏榹䁅框憅秌ㆈ灆憜凐灚㑃ⶥᡍ搾禯ㆨO㧃䛟懈ነ㆛冏ᵎ㆘ᆝㆩㆁ䑣棈ŷ㦷₽毜冫ᐫ悻榠ূ䕚ᆗ熢䅼纞ᆈቪ[淜犛ভㆌ慮惚⧛ 䁇Ű熜ᅥ䳝ㅱ彃㆏燓ㅿC㆚Ƈ㆗㆟淁䧈煼嚈熁䑥≇ż㐵揋ㆧဧ⧓㺇䡋ㆊᷟ搤恙栬煡煶ㅸ㹣䪄⡟ጦ㶻硝㶿搩溥ơ廌盟纰໕䇎䅆↞¼㐴彜弧〶⠤䁜 ᑓ砰ࢄྫྷ溍Ω砳Ŷ煼噶煦㺀〥ၕ↎㺗䧂䟖熞摎熁᧊゙桗纙剴_䑂⧃悒ॼ嚞জঀ୐㦢堵ㆊ❉঍㎣䧀㺛ှ熞❉ᆅ‶禹煻榥煢籅ছ倩ᆞ〷憫יᆏ凗儱昭ᅠ౗ⱝᆙ瀨֭⃔หᅷॻᅤ䀧ᅠ幗ᅬ䱚兠农ⓐ兮㘱冎砩六䲗琬入兴㧜冂册⁒兽兺冓ᛃ再廚̥ᅥ⡎冒䥡兽਺䥤兴冖䥤䁅冞䦁䦊养ᶭ狉䥭㧈኉硎এᵛউㆊᇟ䦍䆅䧝慢恣䆚ফ憘宯ŵ␢ƒ禦䡠ࡕᦧ倭䅡⡄Ⅼ亮Ů⻇峅䫆䆑Ż籉ƛ䷙ű居Ƒ䅦兌䗂⦩↚纒⥯⅚⦥Ⅸ⥿兮㺊✭⦝䧄⦆叔⦋硆憜⥰憅⥫⇃熆䆸纴傷峖⥿ⱖ䆀ぎ䆞⦞䆁⦁䆒发⦃䭉⦏ᴬ憚纃⦉嶠!嚊ˁ㚊উ℩㕇։ⶉ⎉㜯嶓審哝䊰᝭䬩ⵛ偃䲠ᮉ㶉⁉㨱䌉⎉〫Ềೠೠ޵䄄Ṣ㡥Ἁ㈉⊤מ⌃徨྇三⼝乶㠉⼉⦱彁娉㿱⯙冱䢰௉夠નᰩ尹㟍圞ㄠ᰹〹㥀ᣌ⡨ਠੑ㠹イȁ㘉㕀᤹⟨ᔹ㴹␠ሹ㠠ᨹ㡽ᆱ圹⮐Ἱ〉㚁ⲹ┹⏨ੑ⤹ㅫ䌠ᴹⶮ䐹㻉ⓦಹㆹ₹⢹Ⓓ㡇ι㩳䦹⪹㶞⾹㡠ẹ㵉䲹㙒ᦹℭ喹⬹ⰹ✹≹∹㐉㢹⠉⹹⍂¹㱭䮮屹㕹㓽屹≑䊣亹⨉㌹ⱉ㬹㥀ᨨ⽹ⴹⅹ㍩⽰޹㯄ݹ㛱䩑䵹∱媹⹹㝹㻹㭹ㅑ䃹☉ⰹ㷹␉㋹Ⰹ㬐ࠉ㯹▣䃽䍹㷹〫Ṱᭀϐ࿄̠Ṥᅤ̹㏹㕇᱙㉙㡠ٙ⋹㪤ਹ⾇兙㋼ᥙⅤၹ㲮ㄠፙ⩙╙ⱙ⣠ῄ៧׬ؘՙ⹙㐹⅙ⓙ㸠೙⹄⸠ዙスㅹ㫹ごṰᛙ⸠ộ㼩䧙㵹㻑巙㓙㹝䇙⣙㵉忙㸠ዙ▹ヹℰ⯙咙㇙❙⟹ⵙ⥹⒭䚙⟙ㇹ㶞㦙❙〫๱⏹㫙ⓦங㺙㷰ᷩ尩侙⡙㍦ㄠங㎙㮙ⶹ⛤ᅀᕙℙ㜉䤙㝙≢✙〫Ὡ㌙♹㕇ᘙ㾙㙉Ⱶ尩吙┙⹶㘙☙⸙⣹⯙幀᜙㰙♈᠙㈙㸹Ⱕ〫Ոر⩹㊙㞰ⓦḥ㰥⿹⌠྇唥⸹㍮㔥〫٠ଥ⊙㹙ⓦἥ➨ഥ㳴྇䒥⦑㟙▉圥ⴋ䴠ᠥ⪙㕇᳻䴥㛹䊠༄ીᚩ⺠ી፠ીფᶰᆠᎰᒔ㺥㬥㎺㦥〫เ£噀ᅰࢣ䫙⬙◄ɥㅀ੥♥㧙㟹⭤࠹␠࣠ࢰীࢰٰࢰٙ䛰థ⛰ᭀࢰగ䢰ፀࢰ ੨䠥Ǩ䠽瓄 怨䠷ဨ䠤怨䠴䠨䠠1⑨ೈΈೂ厜厈ݰѨ ۄ␡䚄␩掂+掂 %偱䘷ⁱ⩱⺡ⳳ侩⺱⨪䤮獎疱⾞⥑䌦睩⥱⭮⸐൧慌ԣɄʻ㉼⫝̸炽ŜɄ؂䤠ܷ㠑¿灒㕴㠜燔Ⳅ㟮㏡·ウ⨮㙴䭜牄ذహط⛩⪼畾⯮⠹ⵆ瓼ӄ۰皼Ϝ瑁⧾⻆ହ⢹⽕ದ⫱Ñ⯜ɄިΠݕ଑Ҷըּ⧔̑ѸパⳞӑ⫝̸Ʉըˇ੄ǰ㇔Őǆ䗨ϔ֮⤠ƴʬ֩⸩捱޲ܹ⡭ݕແⵛ㎹⤙ⴹ⮙⧏ゝ䱡⩁ⶹ〙⽌౹⤠ٹ〒ڌչ⽹ⷐڥⷹ⺠زठ۹ⲅࠑϹ⩙⯌䡙⡈燔ՙ⵩KㄠÙⰂ࡜ʫຑ⼸ㅅ⧔יⴁªǱ⪬مⷱ畆ஹ⽌ଙ〄㖙⫄%ⵗ㑩䢁ற⿗ŢⰪً㐠熗㔠焳䢈㓬䭚⪷㑩ⴆ䷆஝௬䴀⺵⬔䨬⹨癎䡯˓ฤⰾ࿄䮵㑹䈾畜熌⑪ⵖޝऔ˴̔؁֞הࠂِ⺦⣩灕⺴烺ㅻՕ⻜ݕ⣅ⱴŐԩ⫕⩕ⷕ⿆ア˂רƈҚⶕ⧕⥕⤕⽙灈⸤㜢㎵⢵⬃匭⩘瓰ඵ⳰ඟ付牵ⴍ䵵ⵋ㝵⫸❷䋵⢿牥䗵ⷔߵ⺑ە⹕⢥ݕⷔӕⷭ⮕⥕ⱍⱄ㌕⪕⦕ⵍ〕⢥Э⨣眕⽐ؔѕ⯍ⰽ燊五⾋㝺猵⿸ⶭ⺅⸱⛚件⻍⳺⾆⸽⯚瘰灭⦍侞熅ϫ䧔烵⭭⽏̚r䋭⬭Ⱅ⿭ⳓ͕ⳍⴉō⿋͍⡍⳽ⴕⲕ⺕⦍⯭⾕⹞
... [46053 more characters cut, run the example to see the whole response]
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
{"type":"response-file-analysis","format":"json","id":"1","results":{"parse":{"files":[{"parsed":"[1,1,1,6,7,0,\"expr\",false,\"x <- 1\"],[1,1,1,1,1,3,\"SYMBOL\",true,\"x\"],[1,1,1,1,3,7,\"expr\",false,\"x\"],[1,3,1,4,2,7,\"LEFT_ASSIGN\",true,\"<-\"],[1,6,1,6,4,5,\"NUM_CONST\",true,\"1\"],[1,6,1,6,5,7,\"expr\",false,\"1\"],[2,1,2,5,16,0,\"expr\",false,\"x + 1\"],[2,1,2,1,10,12,\"SYMBOL\",true,\"x\"],[2,1,2,1,12,16,\"expr\",false,\"x\"],[2,3,2,3,11,16,\"'+'\",true,\"+\"],[2,5,2,5,13,14,\"NUM_CONST\",true,\"1\"],[2,5,2,5,14,16,\"expr\",false,\"1\"]","filePath":"/tmp/tmp-1393055-iRYTaKY2DaE9-.R"}],".meta":{}},"normalize":{"ast":{"type":"RProject","files":[{"root":{"type":"RExpressionList","children":[{"type":"RBinaryOp","location":[1,3,1,4],"lhs":{"type":"RSymbol","location":[1,1,1,1],"content":"x","lexeme":"x","info":{"fullRange":[1,1,1,1],"adToks":[],"id":0,"parent":2,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-1393055-iRYTaKY2DaE9-.R"}},"rhs":{"location":[1,6,1,6],"lexeme":"1","info":{"fullRange":[1,6,1,6],"adToks":[],"id":1,"parent":2,"role":"bin-r","index":1,"nest":0,"file":"/tmp/tmp-1393055-iRYTaKY2DaE9-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,1,1,6],"adToks":[],"id":2,"parent":6,"nest":0,"file":"/tmp/tmp-1393055-iRYTaKY2DaE9-.R","index":0,"role":"el-c"}},{"type":"RBinaryOp","location":[2,3,2,3],"lhs":{"type":"RSymbol","location":[2,1,2,1],"content":"x","lexeme":"x","info":{"fullRange":[2,1,2,1],"adToks":[],"id":3,"parent":5,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-1393055-iRYTaKY2DaE9-.R"}},"rhs":{"location":[2,5,2,5],"lexeme":"1","info":{"fullRange":[2,5,2,5],"adToks":[],"id":4,"parent":5,"role":"bin-r","index":1,"nest":0,"file":"/tmp/tmp-1393055-iRYTaKY2DaE9-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"operator":"+","lexeme":"+","info":{"fullRange":[2,1,2,5],"adToks":[],"id":5,"parent":6,"nest":0,"file":"/tmp/tmp-1393055-iRYTaKY2DaE9-.R","index":1,"role":"el-c"}}],"info":{"adToks":[],"id":6,"nest":0,"file":"/tmp/tmp-1393055-iRYTaKY2DaE9-.R","role":"root","index":0}},"filePath":"/tmp/tmp-1393055-iRYTaKY2DaE9-.R"}],"info":{"id":7}},".meta":{}},"dataflow":{"unknownReferences":[],"in":[{"nodeId":2,"name":"<-","type":2},{"nodeId":5,"name":"+","type":2}],"out":[{"nodeId":0,"name":"x","type":4,"definedAt":2,"value":[1]}],"environment":{"level":0,"current":{"id":168,"parent":"<BuiltInEnvironment>","memory":[["x",[{"nodeId":0,"name":"x","type":4,"definedAt":2,"value":[1]}]],["#sink:output",[{"nodeId":5,"name":"#sink:output","type":4,"definedAt":5,"cds":[]}]]],"globalEnv":true}},"graph":{"rootVertices":[1,0,2,3,4,5],"vertexInformation":[[1,{"tag":"value","id":1}],[0,{"tag":"vdef","id":0,"source":[1]}],[2,{"tag":"fcall","id":2,"name":"<-","onlyBuiltin":true,"args":[{"nodeId":0,"type":32},{"nodeId":1,"type":32}],"origin":["builtin:assign"]}],[3,{"tag":"use","id":3}],[4,{"tag":"value","id":4}],[5,{"tag":"fcall","id":5,"name":"+","onlyBuiltin":true,"args":[{"nodeId":3,"type":32},{"nodeId":4,"type":32}],"origin":["builtin:d"]}]],"edgeInformation":[[2,[[1,{"types":65}],[0,{"types":72}],["built-in:<-",{"types":5}],[3,{"types":4096}]]],[1,[[0,{"types":4096}]]],[0,[[2,{"types":4098}],[1,{"types":2}]]],[5,[[3,{"types":65}],[4,{"types":65}],["built-in:+",{"types":5}]]],[3,[[0,{"types":1}],[4,{"types":4096}]]],[4,[[5,{"types":4096}]]]],"_unknownSideEffects":[],"_ambientAccess":[[5,{"reads":["#options","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}]]},"entryPoint":2,"cfgEntry":1,"exitPoints":[{"type":0,"nodeId":5}],"hooks":[],".meta":{}}}}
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
{"type":"response-slice","id":"2","results":{"slice":{"timesHitThreshold":0,"result":[3,0,2,1],"slicedFor":[3,3],"freeNames":[],".meta":{}},"reconstruct":{"code":"x <- 1\nx","files":[{"path":"/tmp/tmp-1393055-iRYTaKY2DaE9-.R","code":"x <- 1\nx"}],"linesWithAutoSelected":0,".meta":{}}}}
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
{"type":"response-file-analysis","format":"json","id":"1","results":{"parse":{"files":[{"parsed":"[1,1,1,15,10,0,\"expr\",false,\"library(ggplot)\"],[1,1,1,7,1,3,\"SYMBOL_FUNCTION_CALL\",true,\"library\"],[1,1,1,7,3,10,\"expr\",false,\"library\"],[1,8,1,8,2,10,\"'('\",true,\"(\"],[1,9,1,14,4,6,\"SYMBOL\",true,\"ggplot\"],[1,9,1,14,6,10,\"expr\",false,\"ggplot\"],[1,15,1,15,5,10,\"')'\",true,\")\"],[2,1,2,14,23,0,\"expr\",false,\"library(dplyr)\"],[2,1,2,7,14,16,\"SYMBOL_FUNCTION_CALL\",true,\"library\"],[2,1,2,7,16,23,\"expr\",false,\"library\"],[2,8,2,8,15,23,\"'('\",true,\"(\"],[2,9,2,13,17,19,\"SYMBOL\",true,\"dplyr\"],[2,9,2,13,19,23,\"expr\",false,\"dplyr\"],[2,14,2,14,18,23,\"')'\",true,\")\"],[3,1,3,14,36,0,\"expr\",false,\"library(readr)\"],[3,1,3,7,27,29,\"SYMBOL_FUNCTION_CALL\",true,\"library\"],[3,1,3,7,29,36,\"expr\",false,\"library\"],[3,8,3,8,28,36,\"'('\",true,\"(\"],[3,9,3,13,30,32,\"SYMBOL\",true,\"readr\"],[3,9,3,13,32,36,\"expr\",false,\"readr\"],[3,14,3,14,31,36,\"')'\",true,\")\"],[5,1,5,25,42,-59,\"COMMENT\",true,\"# read data with read_csv\"],[6,1,6,28,59,0,\"expr\",false,\"data <- read_csv('data.csv')\"],[6,1,6,4,45,47,\"SYMBOL\",true,\"data\"],[6,1,6,4,47,59,\"expr\",false,\"data\"],[6,6,6,7,46,59,\"LEFT_ASSIGN\",true,\"<-\"],[6,9,6,28,57,59,\"expr\",false,\"read_csv('data.csv')\"],[6,9,6,16,48,50,\"SYMBOL_FUNCTION_CALL\",true,\"read_csv\"],[6,9,6,16,50,57,\"expr\",false,\"read_csv\"],[6,17,6,17,49,57,\"'('\",true,\"(\"],[6,18,6,27,51,53,\"STR_CONST\",true,\"'data.csv'\"],[6,18,6,27,53,57,\"expr\",false,\"'data.csv'\"],[6,28,6,28,52,57,\"')'\",true,\")\"],[7,1,7,30,76,0,\"expr\",false,\"data2 <- read_csv('data2.csv')\"],[7,1,7,5,62,64,\"SYMBOL\",true,\"data2\"],[7,1,7,5,64,76,\"expr\",false,\"data2\"],[7,7,7,8,63,76,\"LEFT_ASSIGN\",true,\"<-\"],[7,10,7,30,74,76,\"expr\",false,\"read_csv('data2.csv')\"],[7,10,7,17,65,67,\"SYMBOL_FUNCTION_CALL\",true,\"read_csv\"],[7,10,7,17,67,74,\"expr\",false,\"read_csv\"],[7,18,7,18,66,74,\"'('\",true,\"(\"],[7,19,7,29,68,70,\"STR_CONST\",true,\"'data2.csv'\"],[7,19,7,29,70,74,\"expr\",false,\"'data2.csv'\"],[7,30,7,30,69,74,\"')'\",true,\")\"],[9,1,9,17,98,0,\"expr\",false,\"m <- mean(data$x)\"],[9,1,9,1,81,83,\"SYMBOL\",true,\"m\"],[9,1,9,1,83,98,\"expr\",false,\"m\"],[9,3,9,4,82,98,\"LEFT_ASSIGN\",true,\"<-\"],[9,6,9,17,96,98,\"expr\",false,\"mean(data$x)\"],[9,6,9,9,84,86,\"SYMBOL_FUNCTION_CALL\",true,\"mean\"],[9,6,9,9,86,96,\"expr\",false,\"mean\"],[9,10,9,10,85,96,\"'('\",true,\"(\"],[9,11,9,16,91,96,\"expr\",false,\"data$x\"],[9,11,9,14,87,89,\"SYMBOL\",true,\"data\"],[9,11,9,14,89,91,\"expr\",false,\"data\"],[9,15,9,15,88,91,\"'$'\",true,\"$\"],[9,16,9,16,90,91,\"SYMBOL\",true,\"x\"],[9,17,9,17,92,96,\"')'\",true,\")\"],[10,1,10,8,110,0,\"expr\",false,\"print(m)\"],[10,1,10,5,101,103,\"SYMBOL_FUNCTION_CALL\",true,\"print\"],[10,1,10,5,103,110,\"expr\",false,\"print\"],[10,6,10,6,102,110,\"'('\",true,\"(\"],[10,7,10,7,104,106,\"SYMBOL\",true,\"m\"],[10,7,10,7,106,110,\"expr\",false,\"m\"],[10,8,10,8,105,110,\"')'\",true,\")\"],[12,1,14,20,158,0,\"expr\",false,\"data %>%\\n\\tggplot(aes(x = x, y = y)) +\\n\\tgeom_point()\"],[12,1,13,33,149,158,\"expr\",false,\"data %>%\\n\\tggplot(aes(x = x, y = y))\"],[12,1,12,4,116,118,\"SYMBOL\",true,\"data\"],[12,1,12,4,118,149,\"expr\",false,\"data\"],[12,6,12,8,117,149,\"SPECIAL\",true,\"%>%\"],[13,9,13,33,147,149,\"expr\",false,\"ggplot(aes(x = x, y = y))\"],[13,9,13,14,120,122,\"SYMBOL_FUNCTION_CALL\",true,\"ggplot\"],[13,9,13,14,122,147,\"expr\",false,\"ggplot\"],[13,15,13,15,121,147,\"'('\",true,\"(\"],[13,16,13,32,142,147,\"expr\",false,\"aes(x = x, y = y)\"],[13,16,13,18,123,125,\"SYMBOL_FUNCTION_CALL\",true,\"aes\"],[13,16,13,18,125,142,\"expr\",false,\"aes\"],[13,19,13,19,124,142,\"'('\",true,\"(\"],[13,20,13,20,126,142,\"SYMBOL_SUB\",true,\"x\"],[13,22,13,22,127,142,\"EQ_SUB\",true,\"=\"],[13,24,13,24,128,130,\"SYMBOL\",true,\"x\"],[13,24,13,24,130,142,\"expr\",false,\"x\"],[13,25,13,25,129,142,\"','\",true,\",\"],[13,27,13,27,134,142,\"SYMBOL_SUB\",true,\"y\"],[13,29,13,29,135,142,\"EQ_SUB\",true,\"=\"],[13,31,13,31,136,138,\"SYMBOL\",true,\"y\"],[13,31,13,31,138,142,\"expr\",false,\"y\"],[13,32,13,32,137,142,\"')'\",true,\")\"],[13,33,13,33,143,147,\"')'\",true,\")\"],[13,35,13,35,148,158,\"'+'\",true,\"+\"],[14,9,14,20,156,158,\"expr\",false,\"geom_point()\"],[14,9,14,18,151,153,\"SYMBOL_FUNCTION_CALL\",true,\"geom_point\"],[14,9,14,18,153,156,\"expr\",false,\"geom_point\"],[14,19,14,19,152,156,\"'('\",true,\"(\"],[14,20,14,20,154,156,\"')'\",true,\")\"],[16,1,16,22,184,0,\"expr\",false,\"plot(data2$x, data2$y)\"],[16,1,16,4,163,165,\"SYMBOL_FUNCTION_CALL\",true,\"plot\"],[16,1,16,4,165,184,\"expr\",false,\"plot\"],[16,5,16,5,164,184,\"'('\",true,\"(\"],[16,6,16,12,170,184,\"expr\",false,\"data2$x\"],[16,6,16,10,166,168,\"SYMBOL\",true,\"data2\"],[16,6,16,10,168,170,\"expr\",false,\"data2\"],[16,11,16,11,167,170,\"'$'\",true,\"$\"],[16,12,16,12,169,170,\"SYMBOL\",true,\"x\"],[16,13,16,13,171,184,\"','\",true,\",\"],[16,15,16,21,179,184,\"expr\",false,\"data2$y\"],[16,15,16,19,175,177,\"SYMBOL\",true,\"data2\"],[16,15,16,19,177,179,\"expr\",false,\"data2\"],[16,20,16,20,176,179,\"'$'\",true,\"$\"],[16,21,16,21,178,179,\"SYMBOL\",true,\"y\"],[16,22,16,22,180,184,\"')'\",true,\")\"],[17,1,17,24,209,0,\"expr\",false,\"points(data2$x, data2$y)\"],[17,1,17,6,188,190,\"SYMBOL_FUNCTION_CALL\",true,\"points\"],[17,1,17,6,190,209,\"expr\",false,\"points\"],[17,7,17,7,189,209,\"'('\",true,\"(\"],[17,8,17,14,195,209,\"expr\",false,\"data2$x\"],[17,8,17,12,191,193,\"SYMBOL\",true,\"data2\"],[17,8,17,12,193,195,\"expr\",false,\"data2\"],[17,13,17,13,192,195,\"'$'\",true,\"$\"],[17,14,17,14,194,195,\"SYMBOL\",true,\"x\"],[17,15,17,15,196,209,\"','\",true,\",\"],[17,17,17,23,204,209,\"expr\",false,\"data2$y\"],[17,17,17,21,200,202,\"SYMBOL\",true,\"data2\"],[17,17,17,21,202,204,\"expr\",false,\"data2\"],[17,22,17,22,201,204,\"'$'\",true,\"$\"],[17,23,17,23,203,204,\"SYMBOL\",true,\"y\"],[17,24,17,24,205,209,\"')'\",true,\")\"],[19,1,19,20,235,0,\"expr\",false,\"print(mean(data2$k))\"],[19,1,19,5,215,217,\"SYMBOL_FUNCTION_CALL\",true,\"print\"],[19,1,19,5,217,235,\"expr\",false,\"print\"],[19,6,19,6,216,235,\"'('\",true,\"(\"],[19,7,19,19,230,235,\"expr\",false,\"mean(data2$k)\"],[19,7,19,10,218,220,\"SYMBOL_FUNCTION_CALL\",true,\"mean\"],[19,7,19,10,220,230,\"expr\",false,\"mean\"],[19,11,19,11,219,230,\"'('\",true,\"(\"],[19,12,19,18,225,230,\"expr\",false,\"data2$k\"],[19,12,19,16,221,223,\"SYMBOL\",true,\"data2\"],[19,12,19,16,223,225,\"expr\",false,\"data2\"],[19,17,19,17,222,225,\"'$'\",true,\"$\"],[19,18,19,18,224,225,\"SYMBOL\",true,\"k\"],[19,19,19,19,226,230,\"')'\",true,\")\"],[19,20,19,20,231,235,\"')'\",true,\")\"]","filePath":"/tmp/tmp-1393055-PH2E7e5cc1tn-.R"}],".meta":{}},"normalize":{"ast":{"type":"RProject","files":[{"root":{"type":"RExpressionList","children":[{"type":"RFunctionCall","named":true,"location":[1,1,1,7],"lexeme":"library","functionName":{"type":"RSymbol","location":[1,1,1,7],"content":"library","lexeme":"library","info":{"fullRange":[1,1,1,15],"adToks":[],"id":0,"parent":3,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-1393055-PH2E7e5cc1tn-.R"}},"arguments":[{"type":"RArgument","location":[1,9,1,14],"lexeme":"ggplot","value":{"type":"RSymbol","location":[1,9,1,14],"content":"ggplot","lexeme":"ggplot","info":{"fullRange":[1,9,1,14],"adToks":[],"id":1,"parent":2,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-1393055-PH2E7e5cc1tn-.R"}},"info":{"fullRange":[1,9,1,14],"adToks":[],"id":2,"parent":3,"nest":0,"file":"/tmp/tmp-1393055-PH2E7e5cc1tn-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[1,1,1,15],"adToks":[],"id":3,"parent":90,"nest":0,"file":"/tmp/tmp-1393055-PH2E7e5cc1tn-.R","index":0,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[2,1,2,7],"lexeme":"library","functionName":{"type":"RSymbol","location":[2,1,2,7],"content":"library","lexeme":"library","info":{"fullRange":[2,1,2,14],"adToks":[],"id":4,"parent":7,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-1393055-PH2E7e5cc1tn-.R"}},"arguments":[{"type":"RArgument","location":[2,9,2,13],"lexeme":"dplyr","value":{"type":"RSymbol","location":[2,9,2,13],"content":"dplyr","lexeme":"dplyr","info":{"fullRange":[2,9,2,13],"adToks":[],"id":5,"parent":6,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-1393055-PH2E7e5cc1tn-.R"}},"info":{"fullRange":[2,9,2,13],"adToks":[],"id":6,"parent":7,"nest":0,"file":"/tmp/tmp-1393055-PH2E7e5cc1tn-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[2,1,2,14],"adToks":[],"id":7,"parent":90,"nest":0,"file":"/tmp/tmp-1393055-PH2E7e5cc1tn-.R","index":1,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[3,1,3,7],"lexeme":"library","functionName":{"type":"RSymbol","location":[3,1,3,7],"content":"library","lexeme":"library","info":{"fullRange":[3,1,3,14],"adToks":[],"id":8,"parent":11,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-1393055-PH2E7e5cc1tn-.R"}},"arguments":[{"type":"RArgument","location":[3,9,3,13],"lexeme":"readr","value":{"type":"RSymbol","location":[3,9,3,13],"content":"readr","lexeme":"readr","info":{"fullRange":[3,9,3,13],"adToks":[],"id":9,"parent":10,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-1393055-PH2E7e5cc1tn-.R"}},"info":{"fullRange":[3,9,3,13],"adToks":[],"id":10,"parent":11,"nest":0,"file":"/tmp/tmp-1393055-PH2E7e5cc1tn-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[3,1,3,14],"adToks":[],"id":11,"parent":90,"nest":0,"file":"/tmp/tmp-1393055-PH2E7e5cc1tn-.R","index":2,"role":"el-c"}},{"type":"RBinaryOp","location":[6,6,6,7],"lhs":{"type":"RSymbol","location":[6,1,6,4],"content":"data","lexeme":"data","info":{"fullRange":[6,1,6,4],"adToks":[],"id":12,"parent":17,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-1393055-PH2E7e5cc1tn-.R"}},"rhs":{"type":"RFunctionCall","named":true,"location":[6,9,6,16],"lexeme":"read_csv","functionName":{"type":"RSymbol","location":[6,9,6,16],"content":"read_csv","lexeme":"read_csv","info":{"fullRange":[6,9,6,28],"adToks":[],"id":13,"parent":16,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-1393055-PH2E7e5cc1tn-.R"}},"arguments":[{"type":"RArgument","location":[6,18,6,27],"lexeme":"'data.csv'","value":{"type":"RString","location":[6,18,6,27],"content":{"str":"data.csv","quotes":"'"},"lexeme":"'data.csv'","info":{"fullRange":[6,18,6,27],"adToks":[],"id":14,"parent":15,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-1393055-PH2E7e5cc1tn-.R"}},"info":{"fullRange":[6,18,6,27],"adToks":[],"id":15,"parent":16,"nest":0,"file":"/tmp/tmp-1393055-PH2E7e5cc1tn-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[6,9,6,28],"adToks":[],"id":16,"parent":17,"nest":0,"file":"/tmp/tmp-1393055-PH2E7e5cc1tn-.R","index":1,"role":"bin-r"}},"operator":"<-","lexeme":"<-","info":{"fullRange":[6,1,6,28],"adToks":[{"type":"RComment","location":[5,1,5,25],"lexeme":"# read data with read_csv","info":{"fullRange":[6,1,6,28],"adToks":[]}}],"id":17,"parent":90,"nest":0,"file":"/tmp/tmp-1393055-PH2E7e5cc1tn-.R","index":3,"role":"el-c"}},{"type":"RBinaryOp","location":[7,7,7,8],"lhs":{"type":"RSymbol","location":[7,1,7,5],"content":"data2","lexeme":"data2","info":{"fullRange":[7,1,7,5],"adToks":[],"id":18,"parent":23,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-1393055-PH2E7e5cc1tn-.R"}},"rhs":{"type":"RFunctionCall","named":true,"location":[7,10,7,17],"lexeme":"read_csv","functionName":{"type":"RSymbol","location":[7,10,7,17],"content":"read_csv","lexeme":"read_csv","info":{"fullRange":[7,10,7,30],"adToks":[],"id":19,"parent":22,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-1393055-PH2E7e5cc1tn-.R"}},"arguments":[{"type":"RArgument","location":[7,19,7,29],"lexeme":"'data2.csv'","value":{"type":"RString","location":[7,19,7,29],"content":{"str":"data2.csv","quotes":"'"},"lexeme":"'data2.csv'","info":{"fullRange":[7,19,7,29],"adToks":[],"id":20,"parent":21,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-1393055-PH2E7e5cc1tn-.R"}},"info":{"fullRange":[7,19,7,29],"adToks":[],"id":21,"parent":22,"nest":0,"file":"/tmp/tmp-1393055-PH2E7e5cc1tn-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[7,10,7,30],"adToks":[],"id":22,"parent":23,"nest":0,"file":"/tmp/tmp-1393055-PH2E7e5cc1tn-.R","index":1,"role":"bin-r"}},"operator":"<-","lexeme":"<-","info":{"fullRange":[7,1,7,30],"adToks":[],"id":23,"parent":90,"nest":0,"file":"/tmp/tmp-1393055-PH2E7e5cc1tn-.R","index":4,"role":"el-c"}},{"type":"RBinaryOp","location":[9,3,9,4],"lhs":{"type":"RSymbol","location":[9,1,9,1],"content":"m","lexeme":"m","info":{"fullRange":[9,1,9,1],"adToks":[],"id":24,"parent":32,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-1393055-PH2E7e5cc1tn-.R"}},"rhs":{"type":"RFunctionCall","named":true,"location":[9,6,9,9],"lexeme":"mean","functionName":{"type":"RSymbol","location":[9,6,9,9],"content":"mean","lexeme":"mean","info":{"fullRange":[9,6,9,17],"adToks":[],"id":25,"parent":31,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-1393055-PH2E7e5cc1tn-.R"}},"arguments":[{"type":"RArgument","location":[9,11,9,16],"lexeme":"data$x","value":{"type":"RAccess","location":[9,15,9,15],"lexeme":"$","accessed":{"type":"RSymbol","location":[9,11,9,14],"content":"data","lexeme":"data","info":{"fullRange":[9,11,9,14],"adToks":[],"id":26,"parent":29,"role":"acc","index":0,"nest":0,"file":"/tmp/tmp-1393055-PH2E7e5cc1tn-.R"}},"operator":"$","access":[{"type":"RArgument","location":[9,16,9,16],"lexeme":"x","value":{"type":"RSymbol","location":[9,16,9,16],"content":"x","lexeme":"x","info":{"fullRange":[9,16,9,16],"adToks":[],"id":27,"parent":28,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-1393055-PH2E7e5cc1tn-.R"}},"info":{"fullRange":[9,16,9,16],"adToks":[],"id":28,"parent":29,"nest":0,"file":"/tmp/tmp-1393055-PH2E7e5cc1tn-.R","index":1,"role":"idx-acc"}}],"info":{"fullRange":[9,11,9,16],"adToks":[],"id":29,"parent":30,"nest":0,"file":"/tmp/tmp-1393055-PH2E7e5cc1tn-.R","index":0,"role":"arg-v"}},"info":{"fullRange":[9,11,9,16],"adToks":[],"id":30,"parent":31,"nest":0,"file":"/tmp/tmp-1393055-PH2E7e5cc1tn-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[9,6,9,17],"adToks":[],"id":31,"parent":32,"nest":0,"file":"/tmp/tmp-1393055-PH2E7e5cc1tn-.R","index":1,"role":"bin-r"}},"operator":"<-","lexeme":"<-","info":{"fullRange":[9,1,9,17],"adToks":[],"id":32,"parent":90,"nest":0,"file":"/tmp/tmp-1393055-PH2E7e5cc1tn-.R","index":5,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[10,1,10,5],"lexeme":"print","functionName":{"type":"RSymbol","location":[10,1,10,5],"content":"print","lexeme":"print","info":{"fullRange":[10,1,10,8],"adToks":[],"id":33,"parent":36,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-1393055-PH2E7e5cc1tn-.R"}},"arguments":[{"type":"RArgument","location":[10,7,10,7],"lexeme":"m","value":{"type":"RSymbol","location":[10,7,10,7],"content":"m","lexeme":"m","info":{"fullRange":[10,7,10,7],"adToks":[],"id":34,"parent":35,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-1393055-PH2E7e5cc1tn-.R"}},"info":{"fullRange":[10,7,10,7],"adToks":[],"id":35,"parent":36,"nest":0,"file":"/tmp/tmp-1393055-PH2E7e5cc1tn-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[10,1,10,8],"adToks":[],"id":36,"parent":90,"nest":0,"file":"/tmp/tmp-1393055-PH2E7e5cc1tn-.R","index":6,"role":"el-c"}},{"type":"RBinaryOp","location":[13,35,13,35],"lhs":{"type":"RFunctionCall","named":true,"infixSpecial":true,"lexeme":"data %>%\n\tggplot(aes(x = x, y = y))","location":[12,6,12,8],"functionName":{"type":"RSymbol","location":[12,6,12,8],"lexeme":"%>%","content":"%>%","info":{"id":37,"parent":52,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-1393055-PH2E7e5cc1tn-.R"}},"arguments":[{"type":"RArgument","location":[12,1,12,4],"value":{"type":"RSymbol","location":[12,1,12,4],"content":"data","lexeme":"data","info":{"fullRange":[12,1,12,4],"adToks":[],"id":38,"parent":39,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-1393055-PH2E7e5cc1tn-.R"}},"lexeme":"data","info":{"id":39,"parent":52,"nest":0,"file":"/tmp/tmp-1393055-PH2E7e5cc1tn-.R","index":1,"role":"call-arg"}},{"type":"RArgument","location":[13,9,13,14],"value":{"type":"RFunctionCall","named":true,"location":[13,9,13,14],"lexeme":"ggplot","functionName":{"type":"RSymbol","location":[13,9,13,14],"content":"ggplot","lexeme":"ggplot","info":{"fullRange":[13,9,13,33],"adToks":[],"id":40,"parent":50,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-1393055-PH2E7e5cc1tn-.R"}},"arguments":[{"type":"RArgument","location":[13,16,13,32],"lexeme":"aes(x = x, y = y)","value":{"type":"RFunctionCall","named":true,"location":[13,16,13,18],"lexeme":"aes","functionName":{"type":"RSymbol","location":[13,16,13,18],"content":"aes","lexeme":"aes","info":{"fullRange":[13,16,13,32],"adToks":[],"id":41,"parent":48,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-1393055-PH2E7e5cc1tn-.R"}},"arguments":[{"type":"RArgument","location":[13,20,13,20],"lexeme":"x","name":{"type":"RSymbol","location":[13,20,13,20],"content":"x","lexeme":"x","info":{"fullRange":[13,20,13,20],"adToks":[],"id":42,"parent":44,"role":"arg-n","index":0,"nest":0,"file":"/tmp/tmp-1393055-PH2E7e5cc1tn-.R"}},"value":{"type":"RSymbol","location":[13,24,13,24],"content":"x","lexeme":"x","info":{"fullRange":[13,24,13,24],"adToks":[],"id":43,"parent":44,"role":"arg-v","index":1,"nest":0,"file":"/tmp/tmp-1393055-PH2E7e5cc1tn-.R"}},"info":{"fullRange":[13,20,13,20],"adToks":[],"id":44,"parent":48,"nest":0,"file":"/tmp/tmp-1393055-PH2E7e5cc1tn-.R","index":1,"role":"call-arg"}},{"type":"RArgument","location":[13,27,13,27],"lexeme":"y","name":{"type":"RSymbol","location":[13,27,13,27],"content":"y","lexeme":"y","info":{"fullRange":[13,27,13,27],"adToks":[],"id":45,"parent":47,"role":"arg-n","index":0,"nest":0,"file":"/tmp/tmp-1393055-PH2E7e5cc1tn-.R"}},"value":{"type":"RSymbol","location":[13,31,13,31],"content":"y","lexeme":"y","info":{"fullRange":[13,31,13,31],"adToks":[],"id":46,"parent":47,"role":"arg-v","index":1,"nest":0,"file":"/tmp/tmp-1393055-PH2E7e5cc1tn-.R"}},"info":{"fullRange":[13,27,13,27],"adToks":[],"id":47,"parent":48,"nest":0,"file":"/tmp/tmp-1393055-PH2E7e5cc1tn-.R","index":2,"role":"call-arg"}}],"info":{"fullRange":[13,16,13,32],"adToks":[],"id":48,"parent":49,"nest":0,"file":"/tmp/tmp-1393055-PH2E7e5cc1tn-.R","index":0,"role":"arg-v"}},"info":{"fullRange":[13,16,13,32],"adToks":[],"id":49,"parent":50,"nest":0,"file":"/tmp/tmp-1393055-PH2E7e5cc1tn-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[13,9,13,33],"adToks":[],"id":50,"parent":51,"nest":0,"file":"/tmp/tmp-1393055-PH2E7e5cc1tn-.R","index":0,"role":"arg-v"}},"lexeme":"ggplot","info":{"id":51,"parent":52,"nest":0,"file":"/tmp/tmp-1393055-PH2E7e5cc1tn-.R","index":2,"role":"call-arg"}}],"info":{"adToks":[],"id":52,"parent":55,"nest":0,"file":"/tmp/tmp-1393055-PH2E7e5cc1tn-.R","role":"bin-l"}},"rhs":{"type":"RFunctionCall","named":true,"location":[14,9,14,18],"lexeme":"geom_point","functionName":{"type":"RSymbol","location":[14,9,14,18],"content":"geom_point","lexeme":"geom_point","info":{"fullRange":[14,9,14,20],"adToks":[],"id":53,"parent":54,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-1393055-PH2E7e5cc1tn-.R"}},"arguments":[],"info":{"fullRange":[14,9,14,20],"adToks":[],"id":54,"parent":55,"nest":0,"file":"/tmp/tmp-1393055-PH2E7e5cc1tn-.R","index":1,"role":"bin-r"}},"operator":"+","lexeme":"+","info":{"fullRange":[12,1,14,20],"adToks":[],"id":55,"parent":90,"nest":0,"file":"/tmp/tmp-1393055-PH2E7e5cc1tn-.R","index":7,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[16,1,16,4],"lexeme":"plot","functionName":{"type":"RSymbol","location":[16,1,16,4],"content":"plot","lexeme":"plot","info":{"fullRange":[16,1,16,22],"adToks":[],"id":56,"parent":67,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-1393055-PH2E7e5cc1tn-.R"}},"arguments":[{"type":"RArgument","location":[16,6,16,12],"lexeme":"data2$x","value":{"type":"RAccess","location":[16,11,16,11],"lexeme":"$","accessed":{"t
... [1030278 more characters cut, run the example to see the whole response]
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
