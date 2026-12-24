_<span title="an overview of flowR's interface">Generated</span> from '[wiki-interface.ts](https://github.com/flowr-analysis/flowr/tree/main/src/documentation/wiki-interface.ts "src/documentation/wiki-interface.ts")' on 2026-12-24, 18:31:43 UTC (v2.17.23, R v4.6.2), do not edit directly._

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
{"type":"response-file-analysis","format":"json","id":"1","results":{"parse":{"files":[{"parsed":"[1,1,1,6,7,0,\"expr\",false,\"x <- 1\"],[1,1,1,1,1,3,\"SYMBOL\",true,\"x\"],[1,1,1,1,3,7,\"expr\",false,\"x\"],[1,3,1,4,2,7,\"LEFT_ASSIGN\",true,\"<-\"],[1,6,1,6,4,5,\"NUM_CONST\",true,\"1\"],[1,6,1,6,5,7,\"expr\",false,\"1\"],[2,1,2,5,16,0,\"expr\",false,\"x + 1\"],[2,1,2,1,10,12,\"SYMBOL\",true,\"x\"],[2,1,2,1,12,16,\"expr\",false,\"x\"],[2,3,2,3,11,16,\"'+'\",true,\"+\"],[2,5,2,5,13,14,\"NUM_CONST\",true,\"1\"],[2,5,2,5,14,16,\"expr\",false,\"1\"]","filePath":"/tmp/tmp-3233343-cjOPVP0vKbQ4-.R"}],".meta":{}},"normalize":{"ast":{"type":"RProject","files":[{"root":{"type":"RExpressionList","children":[{"type":"RBinaryOp","location":[1,3,1,4],"lhs":{"type":"RSymbol","location":[1,1,1,1],"content":"x","lexeme":"x","info":{"fullRange":[1,1,1,1],"adToks":[],"id":0,"parent":2,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-3233343-cjOPVP0vKbQ4-.R"}},"rhs":{"location":[1,6,1,6],"lexeme":"1","info":{"fullRange":[1,6,1,6],"adToks":[],"id":1,"parent":2,"role":"bin-r","index":1,"nest":0,"file":"/tmp/tmp-3233343-cjOPVP0vKbQ4-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,1,1,6],"adToks":[],"id":2,"parent":6,"nest":0,"file":"/tmp/tmp-3233343-cjOPVP0vKbQ4-.R","index":0,"role":"el-c"}},{"type":"RBinaryOp","location":[2,3,2,3],"lhs":{"type":"RSymbol","location":[2,1,2,1],"content":"x","lexeme":"x","info":{"fullRange":[2,1,2,1],"adToks":[],"id":3,"parent":5,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-3233343-cjOPVP0vKbQ4-.R"}},"rhs":{"location":[2,5,2,5],"lexeme":"1","info":{"fullRange":[2,5,2,5],"adToks":[],"id":4,"parent":5,"role":"bin-r","index":1,"nest":0,"file":"/tmp/tmp-3233343-cjOPVP0vKbQ4-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"operator":"+","lexeme":"+","info":{"fullRange":[2,1,2,5],"adToks":[],"id":5,"parent":6,"nest":0,"file":"/tmp/tmp-3233343-cjOPVP0vKbQ4-.R","index":1,"role":"el-c"}}],"info":{"adToks":[],"id":6,"nest":0,"file":"/tmp/tmp-3233343-cjOPVP0vKbQ4-.R","role":"root","index":0}},"filePath":"/tmp/tmp-3233343-cjOPVP0vKbQ4-.R"}],"info":{"id":7}},".meta":{}},"dataflow":{"unknownReferences":[],"in":[{"nodeId":2,"name":"<-","type":2},{"nodeId":5,"name":"+","type":2}],"out":[{"nodeId":0,"name":"x","type":4,"definedAt":2,"value":[1]}],"environment":{"level":0,"current":{"id":1478,"parent":"<BuiltInEnvironment>","memory":[["x",[{"nodeId":0,"name":"x","type":4,"definedAt":2,"value":[1]}]],["#sink:output",[{"nodeId":5,"name":"#sink:output","type":4,"definedAt":5,"cds":[]}]]],"globalEnv":true}},"graph":{"rootVertices":[1,0,2,3,4,5],"vertexInformation":[[1,{"tag":"value","id":1}],[0,{"tag":"vdef","id":0,"source":[1]}],[2,{"tag":"fcall","id":2,"name":"<-","onlyBuiltin":true,"args":[{"nodeId":0,"type":32},{"nodeId":1,"type":32}],"origin":["builtin:assign"]}],[3,{"tag":"use","id":3}],[4,{"tag":"value","id":4}],[5,{"tag":"fcall","id":5,"name":"+","onlyBuiltin":true,"args":[{"nodeId":3,"type":32},{"nodeId":4,"type":32}],"origin":["builtin:d"]}]],"edgeInformation":[[2,[[1,{"types":65}],[0,{"types":72}],["built-in:<-",{"types":5}],[3,{"types":4096}]]],[1,[[0,{"types":4096}]]],[0,[[2,{"types":4098}],[1,{"types":2}]]],[5,[[3,{"types":65}],[4,{"types":65}],["built-in:+",{"types":5}]]],[3,[[0,{"types":1}],[4,{"types":4096}]]],[4,[[5,{"types":4096}]]]],"_unknownSideEffects":[],"_ambientAccess":[[5,{"reads":["#options","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}]]},"entryPoint":2,"cfgEntry":1,"exitPoints":[{"type":0,"nodeId":5}],"hooks":[],".meta":{}}}}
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
{"type":"response-file-analysis","format":"json","id":"1","cfg":{"graph":{"roots":[0,1,2,6,5,7,8,12,11,13,14,15,16,17,18,19,23,25,27,29,30,31],"vtxInfos":[[0,[2,0]],[1,[2,1]],[2,[2,2]],[6,[2,6]],[5,[2,5]],[7,[1,7]],[8,[2,8]],[12,[2,12]],[11,[2,11]],[13,[1,13]],[14,[2,14]],[15,[1,15]],[16,[2,16]],[17,[2,17]],[18,[2,18]],[19,[2,19]],[23,[2,23]],[25,[1,25]],[27,[2,27]],[29,[1,29]],[30,[2,30]],[31,[1,31]]],"bbChildren":[],"edgeInfos":[[2,[[6,{"id":15,"when":true}],[12,{"id":15,"when":false}]]],[0,[[1,0]]],[1,[[2,0]]],[7,[[8,0]]],[6,[[5,0]]],[5,[[7,0]]],[8,[[15,0]]],[15,[[17,0]]],[13,[[14,0]]],[12,[[11,0]]],[11,[[13,0]]],[14,[[15,0]]],[19,[[16,0]]],[18,[[19,0]]],[17,[[18,0]]],[25,[[27,0]]],[23,[[25,0]]],[29,[[30,0]]],[27,[[29,0]]],[30,[[16,0]]],[16,[[31,{"id":31,"when":false}],[23,{"id":31,"when":true}]]]],"mayHaveBasicBlocks":false},"entryPoints":[0],"exitPoints":[31],"returns":[],"breaks":[],"nexts":[]},"results":{"parse":{"files":[{"parsed":"[1,1,1,42,38,0,\"expr\",false,\"if(unknown > 0) { x <- 2 } else { x <- 5 }\"],[1,1,1,2,1,38,\"IF\",true,\"if\"],[1,3,1,3,2,38,\"'('\",true,\"(\"],[1,4,1,14,9,38,\"expr\",false,\"unknown > 0\"],[1,4,1,10,3,5,\"SYMBOL\",true,\"unknown\"],[1,4,1,10,5,9,\"expr\",false,\"unknown\"],[1,12,1,12,4,9,\"GT\",true,\">\"],[1,14,1,14,6,7,\"NUM_CONST\",true,\"0\"],[1,14,1,14,7,9,\"expr\",false,\"0\"],[1,15,1,15,8,38,\"')'\",true,\")\"],[1,17,1,26,22,38,\"expr\",false,\"{ x <- 2 }\"],[1,17,1,17,12,22,\"'{'\",true,\"{\"],[1,19,1,24,19,22,\"expr\",false,\"x <- 2\"],[1,19,1,19,13,15,\"SYMBOL\",true,\"x\"],[1,19,1,19,15,19,\"expr\",false,\"x\"],[1,21,1,22,14,19,\"LEFT_ASSIGN\",true,\"<-\"],[1,24,1,24,16,17,\"NUM_CONST\",true,\"2\"],[1,24,1,24,17,19,\"expr\",false,\"2\"],[1,26,1,26,18,22,\"'}'\",true,\"}\"],[1,28,1,31,23,38,\"ELSE\",true,\"else\"],[1,33,1,42,35,38,\"expr\",false,\"{ x <- 5 }\"],[1,33,1,33,25,35,\"'{'\",true,\"{\"],[1,35,1,40,32,35,\"expr\",false,\"x <- 5\"],[1,35,1,35,26,28,\"SYMBOL\",true,\"x\"],[1,35,1,35,28,32,\"expr\",false,\"x\"],[1,37,1,38,27,32,\"LEFT_ASSIGN\",true,\"<-\"],[1,40,1,40,29,30,\"NUM_CONST\",true,\"5\"],[1,40,1,40,30,32,\"expr\",false,\"5\"],[1,42,1,42,31,35,\"'}'\",true,\"}\"],[2,1,2,36,84,0,\"expr\",false,\"for(i in 1:x) { print(x); print(i) }\"],[2,1,2,3,41,84,\"FOR\",true,\"for\"],[2,4,2,13,53,84,\"forcond\",false,\"(i in 1:x)\"],[2,4,2,4,42,53,\"'('\",true,\"(\"],[2,5,2,5,43,53,\"SYMBOL\",true,\"i\"],[2,7,2,8,44,53,\"IN\",true,\"in\"],[2,10,2,12,51,53,\"expr\",false,\"1:x\"],[2,10,2,10,45,46,\"NUM_CONST\",true,\"1\"],[2,10,2,10,46,51,\"expr\",false,\"1\"],[2,11,2,11,47,51,\"':'\",true,\":\"],[2,12,2,12,48,50,\"SYMBOL\",true,\"x\"],[2,12,2,12,50,51,\"expr\",false,\"x\"],[2,13,2,13,49,53,\"')'\",true,\")\"],[2,15,2,36,81,84,\"expr\",false,\"{ print(x); print(i) }\"],[2,15,2,15,54,81,\"'{'\",true,\"{\"],[2,17,2,24,64,81,\"expr\",false,\"print(x)\"],[2,17,2,21,55,57,\"SYMBOL_FUNCTION_CALL\",true,\"print\"],[2,17,2,21,57,64,\"expr\",false,\"print\"],[2,22,2,22,56,64,\"'('\",true,\"(\"],[2,23,2,23,58,60,\"SYMBOL\",true,\"x\"],[2,23,2,23,60,64,\"expr\",false,\"x\"],[2,24,2,24,59,64,\"')'\",true,\")\"],[2,25,2,25,65,81,\"';'\",true,\";\"],[2,27,2,34,77,81,\"expr\",false,\"print(i)\"],[2,27,2,31,68,70,\"SYMBOL_FUNCTION_CALL\",true,\"print\"],[2,27,2,31,70,77,\"expr\",false,\"print\"],[2,32,2,32,69,77,\"'('\",true,\"(\"],[2,33,2,33,71,73,\"SYMBOL\",true,\"i\"],[2,33,2,33,73,77,\"expr\",false,\"i\"],[2,34,2,34,72,77,\"')'\",true,\")\"],[2,36,2,36,78,81,\"'}'\",true,\"}\"]","filePath":"/tmp/tmp-3233343-COme4mQJlRcJ-.R"}],".meta":{}},"normalize":{"ast":{"type":"RProject","files":[{"root":{"type":"RExpressionList","children":[{"type":"RIfThenElse","condition":{"type":"RBinaryOp","location":[1,12,1,12],"lhs":{"type":"RSymbol","location":[1,4,1,10],"content":"unknown","lexeme":"unknown","info":{"fullRange":[1,4,1,10],"adToks":[],"id":0,"parent":2,"role":"bin-l","index":0,"nest":1,"file":"/tmp/tmp-3233343-COme4mQJlRcJ-.R"}},"rhs":{"location":[1,14,1,14],"lexeme":"0","info":{"fullRange":[1,14,1,14],"adToks":[],"id":1,"parent":2,"role":"bin-r","index":1,"nest":1,"file":"/tmp/tmp-3233343-COme4mQJlRcJ-.R"},"type":"RNumber","content":{"num":0,"complexNumber":false,"markedAsInt":false}},"operator":">","lexeme":">","info":{"fullRange":[1,4,1,14],"adToks":[],"id":2,"parent":15,"nest":1,"file":"/tmp/tmp-3233343-COme4mQJlRcJ-.R","role":"if-c"}},"then":{"type":"RExpressionList","children":[{"type":"RBinaryOp","location":[1,21,1,22],"lhs":{"type":"RSymbol","location":[1,19,1,19],"content":"x","lexeme":"x","info":{"fullRange":[1,19,1,19],"adToks":[],"id":5,"parent":7,"role":"bin-l","index":0,"nest":1,"file":"/tmp/tmp-3233343-COme4mQJlRcJ-.R"}},"rhs":{"location":[1,24,1,24],"lexeme":"2","info":{"fullRange":[1,24,1,24],"adToks":[],"id":6,"parent":7,"role":"bin-r","index":1,"nest":1,"file":"/tmp/tmp-3233343-COme4mQJlRcJ-.R"},"type":"RNumber","content":{"num":2,"complexNumber":false,"markedAsInt":false}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,19,1,24],"adToks":[],"id":7,"parent":8,"nest":1,"file":"/tmp/tmp-3233343-COme4mQJlRcJ-.R","index":0,"role":"el-c"}}],"grouping":[{"type":"RSymbol","location":[1,17,1,17],"content":"{","lexeme":"{","info":{"fullRange":[1,17,1,26],"adToks":[],"id":3,"parent":8,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-3233343-COme4mQJlRcJ-.R"}},{"type":"RSymbol","location":[1,26,1,26],"content":"}","lexeme":"}","info":{"fullRange":[1,17,1,26],"adToks":[],"id":4,"parent":8,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-3233343-COme4mQJlRcJ-.R"}}],"info":{"adToks":[],"id":8,"parent":15,"nest":1,"file":"/tmp/tmp-3233343-COme4mQJlRcJ-.R","index":1,"role":"if-then"}},"location":[1,1,1,2],"lexeme":"if","info":{"fullRange":[1,1,1,42],"adToks":[],"id":15,"parent":32,"nest":1,"file":"/tmp/tmp-3233343-COme4mQJlRcJ-.R","index":0,"role":"el-c"},"otherwise":{"type":"RExpressionList","children":[{"type":"RBinaryOp","location":[1,37,1,38],"lhs":{"type":"RSymbol","location":[1,35,1,35],"content":"x","lexeme":"x","info":{"fullRange":[1,35,1,35],"adToks":[],"id":11,"parent":13,"role":"bin-l","index":0,"nest":1,"file":"/tmp/tmp-3233343-COme4mQJlRcJ-.R"}},"rhs":{"location":[1,40,1,40],"lexeme":"5","info":{"fullRange":[1,40,1,40],"adToks":[],"id":12,"parent":13,"role":"bin-r","index":1,"nest":1,"file":"/tmp/tmp-3233343-COme4mQJlRcJ-.R"},"type":"RNumber","content":{"num":5,"complexNumber":false,"markedAsInt":false}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,35,1,40],"adToks":[],"id":13,"parent":14,"nest":1,"file":"/tmp/tmp-3233343-COme4mQJlRcJ-.R","index":0,"role":"el-c"}}],"grouping":[{"type":"RSymbol","location":[1,33,1,33],"content":"{","lexeme":"{","info":{"fullRange":[1,33,1,42],"adToks":[],"id":9,"parent":14,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-3233343-COme4mQJlRcJ-.R"}},{"type":"RSymbol","location":[1,42,1,42],"content":"}","lexeme":"}","info":{"fullRange":[1,33,1,42],"adToks":[],"id":10,"parent":14,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-3233343-COme4mQJlRcJ-.R"}}],"info":{"adToks":[],"id":14,"parent":15,"nest":1,"file":"/tmp/tmp-3233343-COme4mQJlRcJ-.R","index":2,"role":"if-other"}}},{"type":"RForLoop","variable":{"type":"RSymbol","location":[2,5,2,5],"content":"i","lexeme":"i","info":{"adToks":[],"id":16,"parent":31,"role":"for-var","index":0,"nest":1,"file":"/tmp/tmp-3233343-COme4mQJlRcJ-.R"}},"vector":{"type":"RBinaryOp","location":[2,11,2,11],"lhs":{"location":[2,10,2,10],"lexeme":"1","info":{"fullRange":[2,10,2,10],"adToks":[],"id":17,"parent":19,"role":"bin-l","index":0,"nest":1,"file":"/tmp/tmp-3233343-COme4mQJlRcJ-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"rhs":{"type":"RSymbol","location":[2,12,2,12],"content":"x","lexeme":"x","info":{"fullRange":[2,12,2,12],"adToks":[],"id":18,"parent":19,"role":"bin-r","index":1,"nest":1,"file":"/tmp/tmp-3233343-COme4mQJlRcJ-.R"}},"operator":":","lexeme":":","info":{"fullRange":[2,10,2,12],"adToks":[],"id":19,"parent":31,"nest":1,"file":"/tmp/tmp-3233343-COme4mQJlRcJ-.R","index":1,"role":"for-vec"}},"body":{"type":"RExpressionList","children":[{"type":"RFunctionCall","named":true,"location":[2,17,2,21],"lexeme":"print","functionName":{"type":"RSymbol","location":[2,17,2,21],"content":"print","lexeme":"print","info":{"fullRange":[2,17,2,24],"adToks":[],"id":22,"parent":25,"role":"call-name","index":0,"nest":1,"file":"/tmp/tmp-3233343-COme4mQJlRcJ-.R"}},"arguments":[{"type":"RArgument","location":[2,23,2,23],"lexeme":"x","value":{"type":"RSymbol","location":[2,23,2,23],"content":"x","lexeme":"x","info":{"fullRange":[2,23,2,23],"adToks":[],"id":23,"parent":24,"role":"arg-v","index":0,"nest":1,"file":"/tmp/tmp-3233343-COme4mQJlRcJ-.R"}},"info":{"fullRange":[2,23,2,23],"adToks":[],"id":24,"parent":25,"nest":1,"file":"/tmp/tmp-3233343-COme4mQJlRcJ-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[2,17,2,24],"adToks":[],"id":25,"parent":30,"nest":1,"file":"/tmp/tmp-3233343-COme4mQJlRcJ-.R","index":0,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[2,27,2,31],"lexeme":"print","functionName":{"type":"RSymbol","location":[2,27,2,31],"content":"print","lexeme":"print","info":{"fullRange":[2,27,2,34],"adToks":[],"id":26,"parent":29,"role":"call-name","index":0,"nest":1,"file":"/tmp/tmp-3233343-COme4mQJlRcJ-.R"}},"arguments":[{"type":"RArgument","location":[2,33,2,33],"lexeme":"i","value":{"type":"RSymbol","location":[2,33,2,33],"content":"i","lexeme":"i","info":{"fullRange":[2,33,2,33],"adToks":[],"id":27,"parent":28,"role":"arg-v","index":0,"nest":1,"file":"/tmp/tmp-3233343-COme4mQJlRcJ-.R"}},"info":{"fullRange":[2,33,2,33],"adToks":[],"id":28,"parent":29,"nest":1,"file":"/tmp/tmp-3233343-COme4mQJlRcJ-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[2,27,2,34],"adToks":[],"id":29,"parent":30,"nest":1,"file":"/tmp/tmp-3233343-COme4mQJlRcJ-.R","index":1,"role":"el-c"}}],"grouping":[{"type":"RSymbol","location":[2,15,2,15],"content":"{","lexeme":"{","info":{"fullRange":[2,15,2,36],"adToks":[],"id":20,"parent":30,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-3233343-COme4mQJlRcJ-.R"}},{"type":"RSymbol","location":[2,36,2,36],"content":"}","lexeme":"}","info":{"fullRange":[2,15,2,36],"adToks":[],"id":21,"parent":30,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-3233343-COme4mQJlRcJ-.R"}}],"info":{"adToks":[],"id":30,"parent":31,"nest":1,"file":"/tmp/tmp-3233343-COme4mQJlRcJ-.R","index":2,"role":"for-b"}},"lexeme":"for","info":{"fullRange":[2,1,2,36],"adToks":[],"id":31,"parent":32,"nest":1,"file":"/tmp/tmp-3233343-COme4mQJlRcJ-.R","index":1,"role":"el-c"},"location":[2,1,2,3]}],"info":{"adToks":[],"id":32,"nest":0,"file":"/tmp/tmp-3233343-COme4mQJlRcJ-.R","role":"root","index":0}},"filePath":"/tmp/tmp-3233343-COme4mQJlRcJ-.R"}],"info":{"id":33}},".meta":{}},"dataflow":{"unknownReferences":[],"in":[{"nodeId":15,"name":"if","type":2},{"nodeId":0,"name":"unknown","type":1024},{"nodeId":2,"name":">","type":2},{"nodeId":7,"name":"<-","cds":[{"id":15,"when":true}],"type":2},{"nodeId":8,"name":"{","cds":[{"id":15,"when":true}],"type":2},{"nodeId":13,"name":"<-","cds":[{"id":15,"when":false}],"type":2},{"nodeId":14,"name":"{","cds":[{"id":15,"when":false}],"type":2},{"nodeId":31,"name":"for","type":2},{"nodeId":19,"name":":","type":2},{"nodeId":25,"name":"print","type":2},{"nodeId":29,"name":"print","type":2}],"out":[{"nodeId":5,"name":"x","type":4,"definedAt":7,"cds":[{"id":15,"when":true}],"value":[6]},{"nodeId":11,"name":"x","type":4,"definedAt":13,"cds":[{"id":15,"when":false}],"value":[12]},{"nodeId":16,"name":"i","type":1}],"environment":{"level":0,"current":{"id":1508,"parent":"<BuiltInEnvironment>","memory":[["x",[{"nodeId":5,"name":"x","type":4,"definedAt":7,"cds":[{"id":15,"when":true}],"value":[6]},{"nodeId":11,"name":"x","type":4,"definedAt":13,"cds":[{"id":15,"when":false}],"value":[12]}]],["#sink:output",[{"nodeId":15,"name":"#sink:output","type":4,"definedAt":15,"cds":[]},{"nodeId":25,"name":"#sink:output","type":4,"definedAt":25,"cds":[]},{"nodeId":29,"name":"#sink:output","type":4,"definedAt":29,"cds":[]}]],["i",[{"nodeId":16,"name":"i","type":1,"definedAt":31,"value":[19],"iterated":true}]]],"globalEnv":true}},"graph":{"rootVertices":[0,1,2,6,5,7,8,12,11,13,14,15,16,17,18,19,23,25,27,29,30,31],"vertexInformation":[[0,{"tag":"use","id":0}],[1,{"tag":"value","id":1}],[2,{"tag":"fcall","id":2,"name":">","onlyBuiltin":true,"args":[{"nodeId":0,"type":32},{"nodeId":1,"type":32}],"origin":["builtin:d"]}],[6,{"tag":"value","id":6}],[5,{"tag":"vdef","id":5,"cds":[{"id":15,"when":true}],"source":[6]}],[7,{"tag":"fcall","id":7,"name":"<-","onlyBuiltin":true,"cds":[{"id":15,"when":true}],"args":[{"nodeId":5,"type":32},{"nodeId":6,"type":32}],"origin":["builtin:assign"]}],[8,{"tag":"fcall","id":8,"name":"{","onlyBuiltin":true,"cds":[{"id":15,"when":true}],"args":[{"nodeId":7,"type":32}],"origin":["builtin:el"]}],[12,{"tag":"value","id":12}],[11,{"tag":"vdef","id":11,"cds":[{"id":15,"when":false}],"source":[12]}],[13,{"tag":"fcall","id":13,"name":"<-","onlyBuiltin":true,"cds":[{"id":15,"when":false}],"args":[{"nodeId":11,"type":32},{"nodeId":12,"type":32}],"origin":["builtin:assign"]}],[14,{"tag":"fcall","id":14,"name":"{","onlyBuiltin":true,"cds":[{"id":15,"when":false}],"args":[{"nodeId":13,"type":32}],"origin":["builtin:el"]}],[15,{"tag":"fcall","id":15,"name":"if","onlyBuiltin":true,"args":[{"nodeId":2,"type":32},{"nodeId":8,"type":32},{"nodeId":14,"type":32}],"origin":["builtin:ite"]}],[16,{"tag":"vdef","id":16,"source":[19]}],[17,{"tag":"value","id":17}],[18,{"tag":"use","id":18}],[19,{"tag":"fcall","id":19,"name":":","onlyBuiltin":true,"args":[{"nodeId":17,"type":32},{"nodeId":18,"type":32}],"origin":["builtin:d"]}],[23,{"tag":"use","id":23,"cds":[{"id":31,"when":true}]}],[25,{"tag":"fcall","id":25,"name":"print","onlyBuiltin":true,"cds":[{"id":31,"when":true}],"args":[{"nodeId":23,"type":32}],"origin":["builtin:d"]}],[27,{"tag":"use","id":27,"cds":[{"id":31,"when":true}]}],[29,{"tag":"fcall","id":29,"name":"print","onlyBuiltin":true,"cds":[{"id":31,"when":true}],"args":[{"nodeId":27,"type":32}],"origin":["builtin:d"]}],[30,{"tag":"fcall","id":30,"name":"{","onlyBuiltin":true,"cds":[{"id":31,"when":true}],"args":[{"nodeId":25,"type":32},{"nodeId":29,"type":32}],"origin":["builtin:el"]}],[31,{"tag":"fcall","id":31,"name":"for","onlyBuiltin":true,"args":[{"nodeId":16,"type":32},{"nodeId":19,"type":32},{"nodeId":30,"type":32}],"origin":["builtin:fl"]}]],"edgeInformation":[[2,[[0,{"types":65}],[1,{"types":65}],[6,{"types":8192,"cd":{"id":15,"when":true}}],[12,{"types":8192,"cd":{"id":15,"when":false}}],["built-in:>",{"types":5}]]],[0,[[1,{"types":4096}]]],[1,[[2,{"types":4096}]]],[7,[[6,{"types":65}],[5,{"types":72}],["built-in:<-",{"types":5}],[8,{"types":4096}]]],[6,[[5,{"types":4096}]]],[5,[[7,{"types":4098}],[6,{"types":2}]]],[8,[[7,{"types":72}],["built-in:{",{"types":5}],[15,{"types":4096}]]],[15,[[8,{"types":72}],[14,{"types":72}],[2,{"types":65}],["built-in:if",{"types":5}],[17,{"types":4096}]]],[13,[[12,{"types":65}],[11,{"types":72}],["built-in:<-",{"types":5}],[14,{"types":4096}]]],[12,[[11,{"types":4096}]]],[11,[[13,{"types":4098}],[12,{"types":2}]]],[14,[[13,{"types":72}],["built-in:{",{"types":5}],[15,{"types":4096}]]],[19,[[17,{"types":65}],[18,{"types":65}],[16,{"types":4096}],["built-in::",{"types":5}]]],[18,[[5,{"types":1}],[11,{"types":1}],[19,{"types":4096}]]],[17,[[18,{"types":4096}]]],[25,[[23,{"types":73}],["built-in:print",{"types":5}],[27,{"types":4096}]]],[23,[[5,{"types":1}],[11,{"types":1}],[25,{"types":4096}]]],[29,[[27,{"types":73}],["built-in:print",{"types":5}],[30,{"types":4096}]]],[27,[[16,{"types":1}],[29,{"types":4096}]]],[30,[[25,{"types":64}],[29,{"types":72}],["built-in:{",{"types":5}],[16,{"types":4096}]]],[16,[[19,{"types":2}],[31,{"types":8194,"cd":{"id":31,"when":false}}],[23,{"types":8192,"cd":{"id":31,"when":true}}]]],[31,[[16,{"types":64}],[19,{"types":65}],[30,{"types":320}],["built-in:for",{"types":5}]]]],"_unknownSideEffects":[],"_ambientAccess":[[15,{"reads":["#options","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}],[25,{"reads":["#option:digits","#option:width","#option:max.print","#option:digits.secs","#option:useFancyQuotes","#option:scipen","#option:OutDec","#option:*","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}],[29,{"reads":["#options","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}]]},"entryPoint":15,"cfgEntry":0,"exitPoints":[{"type":0,"nodeId":31}],"hooks":[],".meta":{}}}}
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
{"type":"response-file-analysis","format":"compact","id":"1","cfg":"ᯡ࡙䂼ࢀܠ墠⹰ₛ⨢灓䤦栱䀭&℡ᤨ೨‶™堥樲Wؠ㰤䠧〬檧ᅎŢ尵礻ᬅᜲ╌⋈夥峴獊嗳䧊彬⢳ʰfጡ䊐Ōlဢ䲙獑җ㘱瞠傱▊祵ᄨ咸䕍ᖳ䮦嗵㢔ᤉ㛎άᜀג䀢㰠ተ噧0䨫րٔᓺ僪ö⅞ᐭ䬱怫熆㢀⃒*呋བ༲⻱拐挗笧䉬ᙇؠᗢϧ玑ᥙℋ⹌ṧܴ眱䋴  ","results":"ᯡࠣ䄬Ԁ朥ᢠ⹰ڀ■㚑䤦檲ⲐŒ≎ĸó⻀ᬵǸ吠拀ຨ㠠禥Ꮚᐰᨀ㢦瀠‣怫₱⧠ᝪ劭᫺⨡䲂ƴŔƄ¤ȄȠ峀˙憮牲凃㮓✾㸢䉧溔㤦⫋㗈L⨠ጳ౬怪ဣࠠ吡稠䄽ຠበเβ嫹籡㉮唦㴵᱀૦ᗨˈ඲â፼仂⃎晀吮㥳䰚呕睎⽟аⱊᔁ甥⏈兕ਦᬧ䲛敔Ⲱͳ敫玱畖Դ㎿Ⲏ㔊瀍吮❔ٕ垤柺㹃㻲䒦椾†犍倅㦩嬻䛈声←厯⩔ⵖ䏁᭸崹䰸㥍憅䱩玭፿ᯄ偬ₔଠH₶\"晠ȉᘠ᛬φᥒ⚢ᓰ㧁⚦⊈剠ീθö=䫄៲Kᰦ‡栠┰+癰䄒絎Ӑ⁨⠲捣榈ᣈ⩠≊䫊䄡䔠㶴཮ࣰ7䄬䂠းዧ咡ᘠᏬ֔䂪楊ǖ攠ㆷ喉Ꮠ㱈ਹ嫝㝿倻ᄵ墸涡䃰᭸嚃⅝⊘㥬憨⠼ً䚝羀㣊᦭桏劃©భ常劓䬂ళ⥢畦३憳᫺㏅簉1䛱䋗淮睗䃘㒕㱛乸ᗄ籪洐灍ⲭ愳䚴۽瓀㘬̨呠⛷㕢珊ႂᅃ㒫䏼ᵶ䊱ࡖᰭʎ暵唬堹ҽ䚬䖼囑噀㰲؜拖ɭ㾬㗄ಳ፣ⳛᔅ岿ᐵ⊤劵㊢噴ᚰ਽庻ㄌۂ爌ᕝ=㯞瑠‥ɜ抩獜឵燜䊽珃絃皝⿛甝忕Н斸剬儨أƸ଴㈴΂め瑡扢ౌ㿔㓡Ǔᝢⲻᄅᨷህ糐圵ኬ厴䫊勔⧍㗨㘴玡䩵卼剠ஔ拓䩡扺璄塗ʒ⺒䱡⽝䄠ິĴ⑊↡ᤴ䩠ᆉठ㚠㊠ᒽ十㈮眀節㗪傛൜滙瓝埍牽樠䫔侫玜硈䰢ቷ䢁囂஢㩨຃窞䳣䚉䷢ᙡ໓䑪䶣媌䦽Ƽà㉘㕵ᛞ唽䱽れ倳ㆌ囅ࡽ巎̙݆䀽摨畬殘犼㎼狂嶾Y獊睼庖燻ಀ㑝䕧୊岅⸃瞍慼異䲊㷓ⱡ婋⩫࠭⚺㵨rၤ歳炇⪺⢏⭣統仢晾೓ѭ䥃ᛌ䵛⁎滃筤ᑸಞ⪂ⱻ༛⡏樂矕ᨹɣ⤲傗眨僲㖦犈༢湨ڣ፦䭧䢎䵣ೖ᫢♮ན硵䩃㙩ᢒ榨ⲽ⹱㚛儈ȓ璿侒㛀⨁嬎弫ᬵ嚫㆑ޫॲㅪ┚ⶒ奸⤡嬾⡊摗嬛▓ᣋⳠᡸᴐᬆ䵯ᩡ㄁Ί囆䩣嵾䫦ᡮᱶ磨浶䔒ᥖ焌澻୥唜▗埋䉴㬷忛Ɱ嶑ᆷ᣼孮૰湶Ӹ淒䁬歀঴㌶拊䮣⥬㝄哌塒怠淧䍪屇捺倯康牡ొ⳵嫎噭ۑ啕檊⹀ᒤŠ涠ޖ穖౷੖䔛પ両⃎⋗ۑ䰾ᕵ囱䆹ᰑ䦂䈧卥㫓仙兰⇑婯眜墋缔瀍U槭ᵰ洭䅆㸦婐஠〇⹰ሔ䒳ⴰྸ惚Aϖ䥋†㞁ϐ◨倫无抴䋰ᑑ䔶倻ࠢ恲஺㬎ౖԡቩᥠᦛ咵⁤ಳ䜶࠱忩᱖ডᘱᖂລၒብᛇ剛☔㰫䁀 縳ʣ㡄瀠Ϊ栨㣱抶牨璩䢃①洺㜌⚡㯴č啁‰僠㱰ᠯ⟖㈬Ⴐ∡妷㶐ͥ咋Ĥᑳ⃨Ⴈ䔮咜ີ䎹ㅔὥ禰僸㐦ႁ攠洶甅䦁屌⧲㘧݈⃐$燰ׅ┸亞ᠣ䮰翾Ⓞ⌠സ剀ㄢ⥽⁮窷䁺ᑩᎣ栰ᵰ㿚ޞɔ㓫ӑᚽ冊䨳绷⍶䃥ಝ碸焭ő䢹䐣ľ⺠๜ţడ扽Ĵ碷礕଀噉⠴ˠ唴ጀɀ♈≼痯⪄䵩粽皎䨃祎Ÿ䟓挼 ⎴䞶㹩幕นㆌᰰ彈䛵擰ࣘ䁤ᖰƇ䩖戴㡼႖⿣კਢ䰡ˆᙂ猶⊿ᓜ啭⇖斸ဿ疸囲ᒬᕠ᱈䢈٩昹〲ঀ㚢‴凐␻媅ݍஂL䠩ュ䌝ਖ਼㖄䀵ū窠⡊嘢扥ᠭռ⑨㚥èࡷහ哱ᜣ峋Ⓞ᧦䥫涫䫄䮜㵶㖁免ɍ挟捀+悕㕱啝䫢ᖨ⣧嵰㦗匊淩㬎䫠፥痥扬媺勉げ楢欆ਇ娨ҼⰤ敜ᄡ㺧¬㡴⤸圮ӈ⌒搥ػᘎ䙈情΍ྦॴឺ䂎ㅍ⧕ⱴ嘒䇹Ⓡ⯛ཱུु咀㇋㩥⩅㍺啶䦋㗚歨吡綞咠➎眒ㄕ㈌扲ഋ癴呈ᒔ䀽垶๴⻔喕ഴ඾嵩廐ᳲ䷗綀甎篎ڣ洭ੱ෴删嫆Dᢢ㦙㑨υ૪➅䩧2ߚ咷䩰ា✤㈗჉䀱⻭Ը⡔​惟᪅␴䭢嚺䫊樦⾥۷浈厈棙娩㟕↎᠂擈ሂ⵵㕦ප垛凞䬹㦷᳆珒李狭嘅ು癤䘦ႛ窓㨭玔嘶戽᛬ᫍǽ嵶巊࣏毮㊕ඞ⚱羍ዓ梳競嶆朽໋㪧㞖条畎濉ẹỳ௿嶡ක兪䛃㝐捩⯦抉缈Ӫ㓹掹创拏䜞⃗Ź㥁硏ᚳⲍ櫼口巊⒅޻㚒孹Μ䞋䦠嫣⃞ፁ㫇劖ᛛ㽅羕Ꮾ圉竝璵痸⩺㺛ᦗ傝ख匐ⴉ昋ᦪ᧝ᠩല㤛係ⅿ㸗ଷ甞晸ǀᤣ᝞͹另傎憊浮ᤲߙ烺娹͎ᠪۀ̶炀⟜搆糪щ樽䊬᳍摺䘈夶ࣝ㚨瘩䌀⾱祈姻櫓㩰搈㲺ⳑ䙙⮴㛏凑篐૞弃ৗ²弧ʇ枤箎ᓥ囚縉້ᥝ৵Ḓ㊧ঈ㭡瑎涚俺猲㪺櫋単㴦㴶Ꮨ晪窤䜘㟵甾姍䯔ݯ㏩唇槔ယ淮礄溙䈿縗瑬磚፪㒷焕✮柤ঘ病甌ε⤇㢗ⷋ忮ێ᛽ӏ㋮ݎ欈ᗭ歧ፕ瘚㜈ጉ៱摔ਅ乕吉㻤掝Ǒ毟寇嶆榠渢⌧氭培䇛䱻⽔⸒師殖䛖綎盾ಽ嘺ᷣ戗皙ఇ㡮ආ䯌緽滣൩ጺ㷿疃㹱挹孯႑Ɠㆽ绪氣寛ৱ㬧ㇸ㌢累➄⹡汿狲᲎䩚ᗠ淳勛䰙紶䚘型缿Ў嶧抵Ꮫᩭ䝚䷴痧㜞俞羭ᷰ䳓䖎枲祳嗳杍帯ฐ廹沭⠒⾫䆜䰔壂嬛ដ狛昑䦱磃⯻嘃嫘㠆ᆫ䫒坷叏ត⾺痏෵ን姟⪾嫗做獉煋林௦梜䦠t᧓䶹擋ఖ旓䫊汤晦㑓䋞౰明౰ޮᗴ汦ϑ䎹浈枞༑䠤㸈櫪ᤑㆫ氳漖└綠ɧ擮䴖⇑㶡浞稐忄᳅挡ₑ嚷ᰵ慾䃥⎵絯晶Ⲓを崑溆ᄖᏇ㶃♮ӱ瞪㖼湡䈒ැ緳椡拰ϟ䲛⦡ᘐ灪εℶ㺐䏂練ᝡ瘫ៃϻ⇞䆑䮱紅栄丨῅㳌ᯡᜓῑ痑摁ᜑ࢛㸁擶Γ㊻ⵟⴞ厔廙嵍涎㤫厢䐍渡◖㯔ʥ漎Ь㚲Ж櫡⛳ₑ汐ᒁ尒Ꮅ洐᎖㩑㢴㳹⤖戭㷟ᗒ䘱瀐禴啧泮垐條ͷ檁䰕䧆紬Ⴖᴕឨ瘗懆⬓㢕ⵑ滎瘔毕粊曾ᰭ⃘䎌湮椪厭巢᪾⪨䁬⍴᫮㚬ߑ䋚ᆱ徕玴ⱏ捆⢒⾻΢旁⚯汫ɦᏞ縫旂ᴌᡶ㺨揓䉊汑愪撈㳜῎ᛔᮿ䉭时㠐寏ⱊᡖ֮ා練瀞ࢪ娭ၠᘒᾱ₲拧東叓䁧崰Ꭶ㷐⒏峲‎⶯ⲋ拤᮱摬䟁Ϊᴖ劬➭᱈ᄩ┮ⲍϺᧁ㆒㒓ͺ኱墔瑢ᵠ࣎庬㢟⌾῁湨控䏦ᴺ⼖䱣䲄῾〒ɺ㷊ᵡ⠩Ɽ縊ᇑ癪௎䎖ᚁᚬ௄簺ኑ琗⩡揅淞ܪ屾粎Ᏹ⍭掳䋎ᯉ叶㲛䌑ᠸ߰粃籟␑堔ǟ扟村䪩ɵ冀朩梨≺浐Ჩ౪䊲⍣᪡玆扫ዐ᝶㞩冾⏣ѩߖ㇉፨ṱ੯䢐ጴፉഓ䪍᏶Ბٮ婹掹ᜱຮ俗⌯握孩牵剼៑箮殸插ᙠ慨䢗㳥᭑䁫宵̓዁爔Ა巕ኁᒭ⪉戬ጹ穬汩㍇ᆑ⍭斩剙ᗡ▗犊帋ᔑ୯璀卻ሶ漬粏䊿渚䂯滐∡ᦹ禩義᤟懘䨩 ĕ傽琥尚⛂㐸䔖䒦㭣墋䎄Ԃ㉒磎䣉攧嬣㮱ᢢ⚍奓刂ⓘ碰㶬搱㴏┆㸳㔴ೃԶ⽜භ唓䖊⥳⪉撰ö⮒༱峞⛶⁳皶沲㢖㑳ᔇ潏╪ㆂƺ䋰ࡊ㴫ᴊᲵ┌ㆲ玻䊬ᝊ⍽窳ᶊ婼㆓㘶㒥楖⽭⑺烕擿䗒漸璧禜⤒〄ࣟ䒤㐝䨈抿⟖函㊰Ჯ暩䰓羼喐枞⿼ᆶ惪ᜀ㼢Լ⓴曡ⲲࡰὫ救⸓禴㌅碮㌪伴ጒ杮㥲Ѵ⌆秶㻜塼椂᝖㐫熽⋉䕨⯓瑳泪ݲこⱴᳶ♶㓪䷍拹枸⣜璳犡ᔬ㿫ᘹዽ箩ㄝ敾⌕枥㎓ⅱ⊥ᗾ䥪㸴㜷␤㠃溹劦ᗻ吲掋㲨⒠!④⪜寀录ᕌ⽌䦴剜旹Ⳓ砇⭦昀⯒緻⃑敜坬惊╗妳⾜娶૏֊䧔羵磃䕓䴻ᧄ䋆庁⽋ᤵ⋞║⿤䣄ዎ䗒ౢ亷კ䘛⽪嫧㳈甶ⷪ䑵ᥓ⦪倂䩹䣔喦今墵⭞懵⢚嶙滖╕Ⲛ岇᫐椛五筸㫍樏用䟶竗椮疜䆴巠痦⳻ᖴ罝श⫤畕ᛉ啙ൺ慥ࡍᨐ⣬段Ⴧ盿ⴒ䕗络෧ⵌ桗壗ṡ⥼坆凉ഢଠ岶䙉留চ䕚篽畼洚佔㳐斅啸瀴Ǟ㕠氒丵䇜痥⡿㹵㟤┫侷᱕湎ⴣ௪哖寡⸗疊矦燝╽⽜嫖竚禀䠺的䦨㕔䔺䟪曦ॱ೶祔捆㕢玺备槑㗑䣛ᠴፐ䤤६沚㛃䷻⻲滶獙ⅱ株兵瑅෇⹖壗烂ⶤ⹟ᛛⓎ嘗⢊瑷凑ⵔ⶚䫔╗ᵉ⿮䵅糧ⵥ毶处ි൦洶孄⇔帇୊乻ⷔ極⧎䣧淘൲⾶玔巀禍⧦爆㫟ൺⳄ䂗唯榛Ⰶ璕⧛禑楴䊗㋑䷮淒抅⃈儻⾯㚔立嵈⨚羖ׂ㨆氚凤䷒巗ೳ㌖៞啗Ⲋ丗䃉ⵓ੪慖志䵺渚滖אඓ炖妖䟋ᗈᲾ瑗⟆慖浼揖祌涮槼抶㇉楊⾊圕燃椤漖䀥竌Ā䠮䕪䌪剕አᵫ榼扭ዑ᭪㊨䡸ᜉ఩穾Å㈹ثᢻ䐃ዑ㟓♥⁀ڻઠ嚼琫៝ዩࡵႆ፹ᖪᒍ⚖ᇹ౫癯撧ᆀ㇫汴犷炙ᗨ湿⩶᪙ᗀ幪¢瞙᳉䏙秐䩞簯⛔緹⽞懺⿗ⷫ⵮搷叝㖹檞寺㧇㗐Ხ汥仂巧⤦䅶୏綵⿐痴俲樕楦払ᷕ㷘ಡ扶嗚፴伎婶偭䖧⩡绔傉㷿污橮኎㥳滐痧ᝀη෩愮ю浄ᣦ絁㇂䎻歲樄㓋浅῾煔⏌䶑Ḭ侮曍৾瞺䁯篈ᐁ珞桬῜᎐ⲩ井矚⦏湞䠖劋紺乩䃖᪖㸉ι弧㊑姝᭹擥捶䘍榞楮຋掊ࢉ䉯႙ᄱ⸶秮翇珇᪦旔懆㸍ᢲ䷭㊙ทṁ狴嫝㶎櫁䟔矍琛渖罶筁⎃⾻ޭ䪊㗹熮柚ᚏ稑檬䍕Ꮤ⇬棹綴㏄养⽥䇭悐帑ᬾ卯檘珠岥疇↖畒槔湭窅帑⹶磅ᦝ敓ᾴ䙴⭕㻟᥎佭了⮡⼾拎䆔曂⢥旵柈Ͻὴ僌ᆌ䏪ⱜ攬䚟窃ᴔ牴≀組洑歍暝۴民硸嚗֯ᢢ淺㚍䵮ⲅ嗌Ϗ夥涹種ᩓ΅䮅䘯㖚珚妲屌ඉ䵴⪙撥䖛奐ᾙ䭎手獼待糍ח䘅滭䡍れ୘ᮉ撎淀䍑嶶籏掏㨄ᥕ烬作殾法檌㆔汸寜瀦䏔ĳ⡅簕ঞ㏑浅忯粂䮩榍ඌ囖䮋⫹䍏῏毬嶩嚛玁䇶䩩狏்ᏼఅ䤵溟⮭武犖拑ᮽ䮚䞗皒Ⱍ䱎暏䎎⭕ᰙ悴䟊厷᭽獯ゕ卫䭍縭㪒客塝䬕ྟ厣῍群冔㏭巁䓬翪㐚⫝傎㽐㭄帜䤌嶌㭷櫅枧ʓ殔嬩崎皂⬬琍凮澃䆥嬭䬍澇䭱寖廎⋟箙ᰣ䣏ẍ市塽明Κ⭟渼䄕㣖厦潃炌畟玏幍䠍㞛簔㷃厚䂉嶬㭾癖䄌殿僕搾㯚殸岁翖獤p伍碖愃䜥䶠戾兙ߴ桺稼➜͸㿨䴏㶋Ḙ㮃愼㺞殢㹌嵭ᖋ䞹ⳃ堎◇箛尝䲾ྚ䬩姓㌿᎚Δ᭭匎݋柒娳洘ᾘ㴢㺝睌㴝⮓勖渭⺜尞㶥缍̀݁㷍燌㟑➭平䐾矋᧰㯲楕愙㭨䥓执ޜ柎屴篌姁旻Ẓ呭唟殖徣䩬ኌ䝂浫䆍⤛㯱堫璾㊛㨎屉娌ऋ畑㸎敯܂㟜㩫儭傜㜱怃䖧徂喘ᴉ撾羖㟕橋枦ᆁ⟎䵥䴯⬍敀䣳匯㔑禚㾑瓬ᬈ栝噅榾槙㎈㰩攌洉᥾妢䎽䩏㍕㾃侗秈ఌ娂杌䤓䗡⧽海猐ន㬡繬ₕ崱㹉罾ដ⯑㼙曾ጁ⯸⥫䛿眙ឧ㴳燼猂➥㸡䎔娘Ⱂ㨹祿㟁矫㲨䆽戄綮孞歽槈࿋ᤧ竭叇ߓ徆掾官俿㬒䉞垘⟨磃傽刚㞸磛䌔㨀吘窡慜⾙栉崃奜⎂俙彷宼⻀眹㉛燇䔔睌窳倯瘝燅㹥劽佅孱㮍时式䛣⤮殬箟୎㨻熿ؗ揂簧怷⍂⿶㪷䡬昞朱ᪧ彜ΐ⽹嵷搏⨂玉㫷䴾羇༔㤗箆䖈瀇妧槞圛⸋㱏祟䋨㴳桏䫜紟—磵噾䮀䔨歛䁽䰝侦堹嶍䬎砀㭥县㻦歿㱓狜㛦Ἣ᭓壜ᐒ䭶㷧桟濝Ὓᳯ䴜㗄侫缓椾䎌㝔稓熜⮆㠎硻懝આ彯㥻刜ᰃ㭜㫗棾ƛ䟵᭟䏜ᨉ潇㮺⡟ໝ㠔仦睎㵇犍媞֛⃠憰㺳㌭ⰽ⹌怰௼匡涷爽喞礛偌ߒ㻷㍫枇ќᨗቿ潥㰷瞧尞Ꮊ徃㞾溷祷↳◽ⴑ擼彛糋炟䭞䇛下侯丿筰ᨇםḓ可缾緡㛫劎暛㈁䞠団穨᰷㗼䛕㭵┪嶝畳䓾娘意⯙Ţ篠≏ᘣ擗⿼㬰ᓗ煯嬮䈦ῇ復Ű㫣暠䛝溗寭缿綜盎孾ź瘂磄幇壜櫧ఢ瘑㿡ΎȲ熏侮ዉᾁ㾰伖к〟ⱔ䴑㯶℉㔦ቁ乖瀻䀲τƵ㭠᩠氢⾒槺ض෻ˬᛄ⺲⒆᥏܍ဨ摰䚩㩑࣠㈤烰₱咄ର璆╈ⓠै欢ᾰᄤ᢭⍢६╹ᇁᚲ娷凖擾䈸悒ᇨ嚡Ყ堭ौ㒙ۦ箲昼礪⑮᧜䲠澍ሔ㗡ܬʰ瀧彡ᰥᐌゞǉ禸᏷⿌㸮㿩⼪ɯ珐⡡ܤ径灣ī櫱捀挢ᘓ䕼ដ籘੃吆㼈刁㫏ȉ㪤ᓿⵜ渖石᝱̛狎䂞垚䰊KՂ擀佝嵰΅㽴̩ゕ䝡夙琱㻘庎墘ላⶽⳲ၂悷ᓌฐ⌁Ħ倆域ġۃ潠穜痱A玜⌶疙䄞洛䪃㷍䆟Ԥᷗᱍ㮓ѓ䔨䎤儰ⓖ俻簀撜℮楄ᮯ੢ᐗ㭪㽾㱱໨㬶槐㼎᪤㺆礝擟♂Ⱁ汇ࢣ͌牐⹮專࠴⒙䇝㭣攟∜ᒭ剗攻䌂煵姾朤䰄ῌᄧ֥撻ߣ沬灔佛⎵᠘⯞〙⸷㞣兂䖢ᙈ珂傫䑉䃥ⲅ॔㏾䔦䶌偪亯㮓⪨暢㨗⁗⣬Еഽ僱尤㴵毝ᚒ簏暐䷂娯穒來䐥ਤ⺡ຸ崽㾳ᇵ娀ᨈ樌沯ᙃ䣉哙෗䁑幧⬰׍憉㬪Ὑ㡃抬䉒⣸拋㞬㣎䓤ᄼ䱲ሃᤳ新箍᪖拫子縔瓬⛡⛙㘿箲曛ԡ⿐䊃尗Ϣ棳䍒ང㋑徦ⓧ悍ㄽ窋潨䮢फ䙅䂶␏牻䟱⾧⾃碗ᆝ䙖乙ḃ¨㹈⣐捧ಬ〡棦ᠴ碛儩䗪ḏં喓珣᣿⎯瑬䧶㤚༸侾ᇍ䜶ᮧ⦃ᘮ⹊磌挟࠼⽖廧翅㫄熎筒᫸歃帬幜烪抛වぁF小撐঴ܮሰ妄ⵔ㏼⃸䏀佛嘩姧悸䒕ۨ䞶ᜠ乢࠭槳㣯峱ဍ䌱ᑨ嬍䒞㆛ԁᑸ甍暩ᱞ㭮捰䳘㹎殤䄼಑䤷⥿枷㒣≬懭烏⏸ଜ㶁㽤漽束ㄼ売ጄ嬙♨孴⣑ᵀ仂☱婆政ҍ渪䕠ᓈ璲ᨬᥛ⃵ዐ暕䀩盚㉏䑾৒礚濄挲ᖩᅂ䔋㱜䵂㧱ަ溌汬燖⚘ዧઌᥪ癝紶ጥ਄㶩悤眅扨㇆檑៤揝儬ैĈ⊏爪⸩Ⴤ‶ચℱ⒅ፄ癍澐⥃⤙糒䳸❑涤༰㒆䤽㭅Ꮔ睼碓ᙂ唈勋ྒ㼑湆㜉㊐Ƕ┕᭘斝漨㥀攏打㘜㭉᳹ላ䩵楗⒅斶⾝推㙊ӧ䌢䦌㡉㈙㸁ኝ湲✭ᔴ秲ᬬ卯㣕ጓൣ䃑揥າめᅋ␱ᩨ儲䱪䵆哻揉໺⧉䩆禌粔冏䗱መ䞃歬͙擜収丟䢑䷘䜿扠őڕጸ䴲Ὥ畋瓄戻㑼⿾㉦栂命牃⫌ᧈ綜ㅨ慝┐㈶䩪㜩旄䬶䪜帤教ᚤ參睬㕜攑㐻ࡊ☶χ榵ډ⤤穟淭╲䝖啎壖Ꮦ៊⵶㦅ᴵ婱㛞␩ᔀ毳թ⭘唑䗤䡼㉩◥吿柖爈䜎ፔ缂擗䵈磍ቯ຦ⰾ㔛ह㒇慲改ፌ楓ຬ滰Å㐙㆜㪑ᲄ㴿⊙⦌暅᧨旳ⱬ煰᣾Ꮿ珶㐩ۆ媵ࡶ嘲䖃ᵨ淒恷孙䳧㍹䡦⒌ᯫㆄ່㼎䇘慔劳䒑⥟䳐㈲䷤ㆉᆅ䴻ژ妋Ⓡ᷌垭ṭ䭝弽剃㏺⯉䲛ḷ埋Ň⚞ᚔ梓縬祄䲠⏧佦⯩⎄ா㙵᤽╻᳌岒夑㱔㾀ḅଣ屉㿄厲䊁ᦈ☝樬峲ᩩ筇崍ጛ䬶㈾䉇ᶼẋ丹柺ᾼ互⁨奉磷⊪䡮⿹疇㴴并冋㦳ᦏ᮳―䃐℟玤ࢬ⿩檄ྻຖ᥃禠៴橢ͩ⡍ᤕ㑦䠠佁㘺ਵ憩⅍ሐ懲㗀ᔩ0ㄊ䋤㏈⒄⤻噬¼䘺ᅢ⛰庩ᴬⲧ債䦪ဈㄠ⸵ؾㆻ僃ܸ湐徨扌Ҷⵛആࣙ᫦䖦幭琫䙭枧楔伃卭䕌ᥬᏝ仢☙瀴रຑ懋⚟᭿≒婎⍚夕浃䨃䪙媇庶⺑皍䖘᲼䶓忨嵑彠టࡖ⾱⪘qṲ׻暢ᤔ夂冨Ս棣各ಆ㺑䬆纴癥䕎撍ᶸ亪㮃棉粣஥䶞⤁嵅䱿ٷ祉ᘅႢ嶫ศ㣘┎卵䥊㗥㋆⌄Ṧ槚攘嬄嵳繉噘泈牪⼬ⱅࡇ偹ঈ׸ᗢᬲ桲៬ൊ粺玨ⰺ䵱燅熉养姺ᒗᤜ惓修擈抴厗瘮㇩栵䎹嶸禡ᚏᴼ彪㛫ÍⲺ䩕䤮⮅ᘇি㶭䘄✟᳴䁪⡎瓍̝献⩞㚙眦ٶ㹢ौ曈ᒲ专䯮磤೘剒⩹⭅䏊㬊᚞ण枸嶈枪䃭杏粶化⾶⌹橙ᬺ灭䥢䧹Ỹ䌳畍录署䬎૮㤥䐷䈽亃昘ᯕᦌ毪塉䙃漪珙狎㠅此♿痝׼曬峄篒楋ᥤ૎牁世┅㖵α㱾ᔠ嚯ᐤ䜒⣏敆䪯ᶼ⺚伹屴㱰榚㧶ᓯ伢擋䣉᭗㊪⭕㌰㪵ጄ㗯ᕣ勘ឿᐏ⪃䡨͜⬖玔എ㌲漄噴ᖄᗉ⒟ၲ剪烎橓㳮䭖䡙ヵ↫ൺல㦕ᝊ循旪睬཰泊泱亵❉߆⥴⹤熞噄Გ䱪彉絑⣑䮽䶅㭮祇呵山◼呌嘌晪ᰖᩉ櫗狁ⶕ⿎䊶䍹婮嗄嗲ᣌ泊䛉⛋ન୮䲶⌅સ᭻⩿䕗ᓰᛊ槒㯭⃂洂牠⩙₅俅印癢◵斆喊型⥊ᛅޞ⪥伥⦉૴嵼⁻嗐吶垒夲ψ⋁Ⳋኳⶭ嗕ᔋㅶ熐㕕吢売偫竬ᆣ䓈毺⨃䊹㛄፲窓㘞垾婣ძ絩ೀ䌄቙䰺䲉㳶ᒺ癷ᘓ᛺壒欋䭏⻗峼䰛䫍⫱ⶅ睶喝㖤唷氢穊潌拂笖欷䴍㞹滶ー澫☝国Ὶ園ཉ祄㫝爭⼽㜭梵涺㖗敬嘰呭ᵼ梎䟣沧玫ⴥ㓕㉰ჺま▐杶弊眺䵍䛅竒䯐櫒⤙㜥济类Ƥ㖪嗺帋筎峚⛉⯕⢮⯅磷當ᵮු咿Ꭲ怊硈ǂ欅⍷ྠ㢜ᄘ㥺湨祖喂ដ愹९䇇኱᪰滽㱭巶歱ᖚ祺咔凴䲓㯑住ڷણ⹗䉭嫴㓳൶䴸㙲ូ䡫㫊㵂ዳ横珅㔙爙壻ᶓᘉ䑎屦匋傏燖ې⮑ჽㄭ砄糲䎚娾坫Ꮢ庺㻎協ᛉȴ梫ⅵᕗ熶厑එ㜉嗗ȋᒌ໛櫪㋉⩓㹭ፕ架㎔瘑ᒆ墲䭋䂋㋁岧ᩀ殎フዔ坿㕠喦ា啶斊㖏᳈圂䭕⭒㿍犵庵ॵ▍嚼夢儺縩ᇉ᛾欿ⲭ┊ᥕ渴಍൯ᚮ墺挺簨ۄ坆㌹⯫⎭稺૿㮑ⵎ㓡嗖嬊ᖎ৆ഊ婩ณ㔭罗໺䙻浸㕖冶崽Ꮚᣊ᛭㌊極㯥篶㎱啺ᵚ㜥噮桪ڈ䉓竌㬴澻媍᳗卹㺜渉䙍兊⤪Ԩ烨傦䊘㋁ⳁ亱ᢩ憏┝ᅐ帢ὢ䵇Ⲫमਿᇱᥦ坢和ㄦ䙺ᤨ夙ⶩ䌯࣏㉑䍬ジ♥榧乯ᆜ䛇叨峂狣⩉ⷒ⚽⊙⧆䨽㝔ᵱ玊旮埌婊䢋囎救ᜆ婢欝㦡Ე乷䞁渗㘕兮煊⦉盞狷宧⬛㺭燗皴捵清曑峮棫ⴊ჌໻≁毴㛽H懿窤ᖻ坛庴佻愍⏄㣵牺漗ⴕ得⩿瞆旝㛊咚獪緎槈ᛷ毩ⴛ㪽柅ↇ❧ⵆ垹嚊戲᤮彝伀糆⬣◙嗕᳾宄᷅㝣圦汛ẏ䏟㛤㮊毮䷽⩔㷶⽷嵸矜哆湒嶊⫆笕ᰋ檳⶙࿖䣼҈㶱܏ᙖ俻䚋䫇竀Ჹ榽⺍㧵繶侕燮㚇卞巛完㫚匁⯯౏㗽䗴䯶澙縕䒾尖榒ညㇾ擵ᮠᯏ⢽䵔⍺榀爀඲剪嘚璉忖仈٠㋫ㆽ濇ῲ枋紫㓹孄嶺᮫࿆㋧᪟並㞭恴ֶ⮀䶙瘍嗚猚ȏ⟔ȏᏰ᲍㈣㰔孵⾕浕畠墡墛ฎ㷕勻ା漯㩣灇Ṱ捠䎌砰㨒君㎉႟ᛴ竘楧⪝〖㛳置㷶⩵嘆䉚᭍࢘弗㪺泿㼁ଗ掴ᄞൗ㒖呾淂䈏㿴仲竎⪋㒍࿵㯷䄗瘖༞卖做「梇涒ߑ㗭㐄灖ⷿࢦ涍㯻彞換稉ૈǣ窮泐灍叔⧾㮕妑砝垯㼛湋⒐ἃ箩檛✴⟴⏲澃䆇砉埊䵛㸺⢇溵ۇ⭰硃ബ䇽㗛絨攑嶎米㐏ᗗἃܷ澀泣㯕㡑䣧䐁哸㷾猺ู࢜㈆፪Ṡ悍朕㉚澆Εළ怄泧爌ҍ凔䌠滓ぞਬ䦪ʹ␃瓤㺤屦气ᢛ䝶٬᩿ⲃ本㿹᣸৶ഄ㢜忺〼ۑ⫂䚂淝㦃磔偑⎔㘝㛴㽁矻㠺㒕碠䜿橀絣攖䡐⮖䎋矰㟱彊̹゘ㆳ୤溥➕撕児潺搂೪寑繧䝫䂛嚤٪᩠砳喯㵽・疥昹实䓻倻䊗廀䜮᫓㩩戔ဵ暚兔౯坡潧䯏䒗级㮖沘璃ភੑᤚ絇㚲㰊徧䴽᧏㺥珉ᾴ榃㩯竲཭ො຦Ꮱ囧慉沕⧸♺ᢆ㮳簶祟窊ፀ༈㮸嚚㨷㧑ሉ♦ᡏ≹ឬ穕ᎃᎾ೬㺉嶧ᚻ篏爋模᩟㝳愗屖ì䏊孞夾䞛榌ڛༀ杳⡘曳⑇๗⺇ᥨԪ㊠䣆刕緹坦ݼ滯⺝↭懻䔗䴼໷冁拇᤾⪜弍窛渘烃ロ糸Ԅ㎎ྱ呚畧澋ś懶⟁ᾄ灣哬壷澎ⵁດ㥓㷇椺䇚㼝۫᰸棣䫬砂䣷協䱊㺦喧纼粓ʮ⛧Ᾰ瑓棔㭑ഃ㍀䲲㢉碚根᪇劷䯩ᨘ怽㢷婔䔈␔ᰒ㸖❛啇Ⴡ劉४ခ偽㯢旵㑃֣ፐ兎璬ⵄ㹦⻎㏘⾹ឥ溧ᙩ冤ఋዡ㩂䆬嬌䣇⼉ਢ⟷㺁欹෻ㆢ愮᥌ᴃך㨿亏↩✎Ở䆝⫮䱗ᔘ㎓侎ヹ嘇⣊䷹ᦽ稹棴檳Еᣛ┙猬䵊㛥町唽◔槾䮻᮸羃Ѭ彔㤄⧓䷶㺩磇㜿ᚅ㧚ᛷᰠ掓浬絖⣪ᥳ൱勉䱆䆿⪑ᴃ树浿ⴓᅎ俳ഇ嶴瞩㞙抦⎿碐禹ᜡ樄獓㹯䉗㳈紷༪㖑縒▾㪕ᄤ䙋ᣲ洑㵇㓟拶珤䲏寙岻㈎粓䧶杕ᰂ甓ㄯⳐ䮐䯑亩㝁愆ഹ櫳䖶暿ḹ㳵位浘㺥௪⳼㶠媷眹抓◨圧䳼瘃竬೜᭶緩俳厯⹛晼炇⧡᠕ᮉ㲽තᅰ狢䍑睯ᆪ璷炿㦃᧡篦⤜栢牍॔⳰ᗚᕐ㖩憢䊏֐᳍ឺ姲櫥壏㋗㋾玁㑮嬅杻⥿粝ᖡᝒ壜湋榬⅟䬇㶥⼹㲜哻⨽䦃斥堇Ⱳ晋㗌ᡑ嬉㍎亥㻅剦氼窀瘈坺如緋扭೜猒㗩ⰻ曹䨇Һ妇ᖻ᝖ᯒ禳气籖竲᮵白㗩窇ᚏᖈ㼏ᜦ咨秙罍⫖ᓭ⭸➂㫙䑷祊⏀会㞝ᥚ搃Ӎ⛗䤃猥ཽ㻹䙖᥺掋ᗶᛥ奚昋⓯廕拯⮂♇屡氇厽嗲嗵囍楲盋旯櫒曾歭Ⳣ前劷䝿妐◓固治␅㍍凑㋬⚗⹫㑅䧗睼㮖禩囹ᱪ愓卍ⵖ⛹⯟⸜哕嗁朽原ᦠ垫Ḧ硋୚଱۬印氻㇭竖廎玞ᗬ㪪妺瘣ᱴ滘㛫䍠上㴹燇㣸ຝ竁机ᩆ獍侌ᗑᳲ㸒Ⱶ㮋❖᫼㎟⌆㞖嵑Ɑᘖ淐۾䮣㖢㶱潗์哂䧫殊⽦湛䲍泔᫭琙洃㵍姇潾疖➒矍὆矻㈬也⺃㦞⼧㭽汦ா冎嗺ᛃ夔經梎滞滢㬲溽㏽䕫憍➅ᗾᙓ帾瑻刎珙㾝寯⸷ふ籕㘸綒淏㟞徺梉氇㩔㬀ᬸ亍め漖ᢖ巀ȝ㘩῞棻⺏ᷞ㼒㭓漵㡍渗䋽䄋᷎朼ା眅໌႕ἄ䭽Ⳁ烪俷翼ⶊ䷅宓ẹ⎛礏⹝弊䯺渏㼉紶似㆘緸㞭墤枻␼䯕缎絶洫㑝斶࿾墈㗙ڹᡎ斳砎猎眈玅淆㰝挖摛綍⶧❈媔簝◮ᯟ廫ߒ仄㌭溷⟿䎄细暨㻞画䄼淝஽宯洖㠉号㙸ᄞ秓༖ᶺ稓刾㍷盥ܼ璳ॲ᝛᱕纏件䠥淁⡽答䃚᝸ం瘨奎喨峩䆉Øᙴぢ楽庤抙̂ë㟋噂䄡᡿⤤捓ඐ宱㚁䉏烟ㆨ®ᦱ㞹嫢橞喞䏍㟔㺁燋㚎寝㇩篲噝㢅榯㋹ℒ䨔矰㸱曧儽ῐ㓫箲 㑽慗㉞⢞␑昷娖祧㠗绑成޺浓㷕䏦߿涖ᷡ俺㼮℧渿硛戌箒ܨ㟵涇ᡜ඄㐁圛ᨂ㊛㠎廑绣獈淮᩵䄛୞⾛᧩䩶巉憻窿嚔㑮歚ὔ狽罷٘甑ḉ䛭岄⌋妽ཝ㛸ញ斀瑪痯扟窕緉༾㦱澻Ⓦ䧙枥䴫ẘ狪怮獋唊䖦༺䀟⧽䐌皖滪朽湾㾍瑎动箓疡໰㨱溷ᴚ屝䈕栃汨羓晎㋾ᴘ䏥㜱ᫎ犻ᘎ㮃稓டᾲ烳䛮ൽ㎔஫倉㩑縃┍ຝ᧺厌引カ櫏峞枊᧛ཁ㬉橻޿֝嗥厐巙㼃怖䓙⊕⏹⽶㿎擕䕾痜漞ᐌ漌盋䑎ݜ欓ಷရ塃⭳̽ᆕ㧩堞屘硋䓯剘䡒縉坼㵆照䉼叶ࣴ埴泪眣嶗罘㞝毆眑ṣㄷ剾㢑嗴᜷汽喝劎㟿甓䯖並媖汧尼ᇑ睳䝮⵺穽滏現箝玧⻔᪕筗⸏斐؄㭭Ὂ瘋歮Δ澏氃ู㱦揗ᓬ涕㫧᝶ᵮ秹䒎丏夌氜ํ㺾摷猾废綊㟨䴰怍泛啙獐㯚ྦྷ㯭瀷䶾璓໬ݞ徢翓圮Ǜ⋗䏙㜇廏㴇献⺘渊៭岸纋僎篘⼋篳丳棎楻ॿ䙲☄඄岈磙桗ኻ㪊䰄䟖㪝殷‼ᦕ巾߬嵮ᣛ垎㿟欏箦瀍姡焕恜瞚Ёߨ᰾牣緎槟㺛搀紥ề曇杼玓㷻垗嵊矍䭯䗘∔寜眮㰭柇Ͻ窕㵽㞋岯㱓撎濞䜙編⟃殖朷簔庘揲䞝庑偛筯Żޓ⎴Ẉ墡懣⠾Ԑ㗮ည崃㙇䠎௙ᴊ睓佨籸烷摽匉⏰浍嶘㯛崿篞圄嗃澛㺃絮噜Օ∕͔Ἔ猋溏㲝༝ߨ㚉㫣绗៾᫶㼍似Ⱪ耇樯㗝⼌䃷ṗ㲰琳璗䦾ᨖ̤浜犽噾媞Ἅ秎䞶㼥惯璶䂕刞㟠微瑻斾◟䄖㮵䘨篆㡗䜯恘㬗ㅦ徖㧛伆䪟䚊会䛑㾭狗䓿牝⯰⽇忆瘓猭㹝ヿ掾㫄㠜暥䄹嵥䧢ᢱỴᴳ潚ᥞⷆ⻠պஹ᥇⺦劐ᅹ澌ᘬᗒ๯㭅䒯撆壑䃽኿☴⋲䔻䀄ḙ睚ᑋ纟亠ᝢ㨢欏ᆖ䒅ਐ摈⵸䴯䳚㰱币⺴俴㍩爏⬰歂篦ఏ䀄畂擣㉉䱀䗟廪㪩ҫᔵ崪䜥瞼嗪䩪ప岗Ḭ⡨愎䕽༕ૣ桨態ᑫ≮滚Ɓ㦠䠠*Ꮘ$偨xҠ怡娺剔I旬̠៑捤攧ᑦ䆣恜〈֢ᑦ塼忌ଋ眯卿焑⸎⏘嵎皽璿㬞ᅜᮠḴ筍算౾掛ᯰ䨓䀓㧇壎牽媀К幡₇悵ᒫᨚ栂焌纴㧯䌩㦡球澞㺊⌴᡿㆜☘絔忒翫癈⋞ሦⰋᑕ㺹⃷挠⶟奣埰例㗕㮅穿R܀ⷉἧ峗狥ᇝ崖⎘潱忻礃便也刊堗㹜㸫恞㗟㔀A᧴媞桛矸㕸〧祬⪸ᴛ催ῆࠠ䒯拜Ɯ搔៿䀂繫碿皁䨝⠝῵㼈曯睟݁Ⱊ亞忶㽉牿徽悝甀㷓䭚竊㒏幾渚ᐚៅ㵧厡熖栘㈝忆Ṷ紧㯿㌁ࠐ筰峃緓璵ş䮿㢞᨝䭱␔ఈ忡橒缤繒糷祆䁷擏仰૞㎁尛ࠤ氉琯ᾠゝ缕㗖⤽⏣昇䁓⮞ǜ଻㵖封⏯䮰ཙ湃㖻篖睳澡䳿㹎缔㽈嗑⹁䷭䪠^ᚎ⯹䀙潰4࿨h㽩综糠ؓ玿洿塿ܡᠢ匙怫䰀䁅ᾲÈH͓磾ݠᎿ匠弞旘嚠⾠ᨫ᰹䑈ₙ…ɸ2䆓䯠㓃㼡䫡䈙৵ࠂ၉ᐵ䃁摐Gͮҫࡀ⢽⫄瀣戦‪䠿࿦⁲㾙Ļ綰҇獠ᆠ㭿㘡ⴣ剈娔ؠえ恩䃈带糲篞烫樛崟ࢎ㓍᧻䤕夏⿱⟃㽜皍嵆嬗㋍棗帟㚾伝⫸毕ᠷ偏濟缫炡経਼ۘ䎀㐠嶡༢瘳栔䠽ၕ㾼䂿梨˳稤૿滏䵠漞紜㐓㐪䤩䀬䁔ℙ⃦ȯ碜䍐ᑮ䋠礞™‧⠖㐰䔮竃䃋偎˶ڴ㞐ᙀ㗀䒡↝帤堕䠾忱ₒ䄀䈊͢ۦĸᄰ㨘ӡ䌢匦截爄㿪㟚捹ᩜḌ磄఻樻嶧㹾ᮜ大ఐ䀃෬埄未廤ȥ奍熀ᐦ呏ᶺร縘㤔弃恒傐罈⠫Ќ֑撈ዐ⯰ⴞ綢帧 砹桔炏⃅šȦҤૠᶐⴁ⣡崣眤戩䰿⟹ࡿ羕墈䐊҂ะᓰ㬰歁ᒨᬧᰬⰶ灇ㄫ⃢̮ࠂ๘᠀㯀䊡扣朥䤬就⑊忎嵨䇔䌾߲ಿ⑿弟㦎ྣ琤暖ሄ珲採㾏䋕紀⧿癟搨㥯ṡ㕜Ԧ憑樵Ͼ㏒潺幓䴔砷⎸ᑙְ盡欣沥ㄭ琎Ƣb罘ℽɮ࠘୘ᩨ⭟⃡ണ䌥⤩#停ゞ䂧䇳ϟ䭚ઇ捰ⲟ㩁ᒩᢤ␒爴ᜧ䢕栴懋ഥݠش᠈₰䂁ॢĤ䤯琲౜䢆䂻䇹䄵Ӧ௄ᮠ❋ġ橜綘䒴䨁㿶皹º縥㱊ᣝ堅檈㘀箚᧝ᛙ㔮⎇䗠ឡ᝛⇌ξ烢ॆՀᮠ叁䙢簥ጬ6瑁偧儔憛ʥмરဈ㱰潈䥣ᰚ倩䨴ᡌၭ惈憚ɠɬ஬ឋŐ翞既Ȧ圫㈼塝ᢃ焎Ⅾϓ҆૗䞸↴㜁巣瀤䬪ؾⱕ₅ㄐ憬␵׼ௌ᳈⇐嶊䎝Ф嬬巂⁗箫侒ƹ̪笖㎘Ό址洡粢৚帓ุ㷢㡴Ⴔ⌐㰹Գᒍଈ┰版㓣∧㴬砰忧㡱ポ慝̯ӈ৿昸㔐䒁珢䪧⼮繋㱚偫ᾄ憿䉰捱൸ᥤ㥴ᚁⶢ扤狁㚭籘⡣࣑∟䐗ڶິᅸ㙰喁࣢㖤€帻౉灵睷溠䉕֊焼ᱭ冠䖮ᗽ窤缴ᨳ恲䁵ྊǾ㶈磗琓摰㨯㣎依摛堮槩አ㾨卞ᇬ䐏״ගᑎѨ杁䷣禧㜭਻I䑡烞䅧䍴䒾ೄᘤ㉐壡௢垦璪∶≄㿟䣞↋䎿֠పỖɨ癱⹙㬦梭房≂ᒏ䃥ᇬ⊂䛑ബᖐ㹰淡⢢㩤唭ઍ毮澱彭↶䌐䚹໫憏䋨垪滢㨲⩓⌉ᯬ◀焍䛞㵿秗熒ሏ䊻᰾瀝㌦ᜯᠵ䩇ᢚ沀兾䎑焚ื惚တ坡╃f抮Ķ剔ѻᦊ⇱䏔䟶ড়ᓔ㺀䫱⅃ස嚭ⴲ䌰咃梾曒⏢䜍੄ዤ⌀籱ۃᩥ᪬崽᷿⑭佤䇅緡Ӝ烏榟䲯ῡਣ䚤ܪ㮇䛤ࡼ㞇㹆絹㮟㜍抻劐瑁གྷ㤪ȓჂ߰Ꮣ⒀丰縖碈䇌䨥䔏㱞璽歂凡䯇濮⻛↕ᄈ縘⭁㋆ᖂຸ癮㲜䙐ਖ憄⟯ׂ䖋䣅ḙ䑳烉橥彄൞Ѣ甛崥礲䌢䑳ᄁላ䊈䚍ூᬿ䋈慁䃢劧̪ᴳ穟咜ᕖ刊䏗㯡ైṿ巐厦ᛍ僦傩瘵ც䁪挧㺨抽磳ᗢ᪏嫰淎㞼䑤ᓔ㨼眺ⲙࣻ则␅䜅ຈᨴ⠐搡㤜੥皮唶ⱐ瑻च党捝⣮灒ႌ㣿៦咃籙疓樵㿧ⲭ缴⻐抎㢁௙晕岈䒶䝃ἥ怑䴱濳羨⾌ㄨԉ䞙૚ᆴ㔰俑⥂ཥ庬䀴忱䑵⤈儱掊䒡ंᲤㄟᲑ綂ᵥಪ甴癍౩པ煰扰䟩瀤ၜ゠淑⠝斛㆖༱叿҄ᄖ᪶吶䚱ಇ枘⁨䬁䜂૤έᔵ居岊夂戛≕䔡મᝈ♘䍺簢᎘Ꭼ甸癙Თ஖⹙㷏䕴ાᚤ⧐嶱ᩝ༛ܪ⼰恙汻䝷ㆋ拓ᨛ⛥䗠⛘漱毂⺤᮫䬿㩟㱨⣣熁⋜ҝྲྀᘔ㤐笱Ӄ❥ኩ刹ɇ䑥⃚燨内䜠િ挘⩨珱㯂下ᮭ稺䅀ҙ磨熕⋏䝶๔ׄ㕈䭱䋭焧㈬༾ᏹၻヴ䆗涿㩯န擻囨䷑䠝হ䄖᤹淴㱼朾溎揋婫งל㾨浡⋃⦤ၨ洰䱫㒁惺ই揰◥ೡჴ⮨帩㓂஦࡮⪬ⅉらӜ刄᏿٩஡ᕢじ䆁崳懤咪欸ㅜၿ椎ᇆቲ竿࢏淢⻯ᒩ≜㉇憗༻湚羵䢧檶捛嬵烟✬◻ᑆ᠜䅄ᴐ㇮䙎㖩ℒ煽糠◾⎤὘㏸琩䓢㯤Ἣ漿癑ɲ壒冲ɯ䕥๲᧌㌘窱䓃䙄⺪䄻⹙≿䣂䤡≪❸䴲ᄂ⨴ԩ徃⽥ᱨ᰸ⱔᲇ梺凿≜❐䷌ᓲ㼤屡អ捥ᷔᬵ㑄ኄⵄᆽ䉂☭າᖌ㑤絆㨂ቆ⚪ұϱ枭僙ीᏽ䞴অ䘌㍈筩㔲䅤㑩戴㹗桵┖煕቏䙐俉ᶢ㇄嬩磢Շ㞭⢲穋س㤞䥸ㄚ╩ॊṲ∄敩ᜲᷥ屫咲㩁೘ट凭ጡ䛅爋潩冄筺㸳弥刨愁䡃粔ⓦ⸳渓䖀㞾ᨨ㆘搑3䭅l؏ᅒ⯗㾀粓䍀␰䶉ፌ㘤䤩嬢故㑮⬴៾⒄⤇䤧⋛䜽਎ሒ㥈瞩ᛃᝇ殮岿祊ੀᓻ঻ʎ▞హᤠ➴敱㄃僆橫㲷Ս₢ᓱ⧰∢榐䮢ᢼ㾓Ხ䀳朚Ⱃ㼵ቅㆨ䓯Ỵ㶖┮ಱ“㭰敉擽楄欒举偣㱴墿䥊ጤ䔢亵ធ㪤盱⡲⽄ᡮ眵䅞੮ԓ兿ቺ⟟অ᥊㊤忉劳狅ẫ墴䵀㉲Ӏ爔⊣⠒伹ᴼ㊄欩曃㫇㡒ኴ旰檙欬⥹㱁䒖ୖᑂ㪃޾⼍⍻扩⨌翪㏒⓱⻅扟篺૜䍘⫰ឱঃЙ㵫㒷神᩵ट⦪只䖆俁၊㭸威ᅲ♅䕨ົൈ㪏咱榩勅❂䄥Ᏺ㼴䂉湲但啮ڵᵂ㉦䢶ন劆❜ဎኈヨ伩⧃ࡧᴓⲱ乒ቩᶌ煃⊒ֺ໢ᆈ㲴揉ᔂ楅涐撹浖©࣯⨆ᐅɸ侔᫚㮔仱㜂篇㍨悻䵓䒌甉䥞ኝ硎伖᜺㦔狈ᥳᯇ䒩⚶嵈㑬䣑槻⎗⚬䴎Ꮊ⦤刉⦲凇ᅫ確䕌盉㔓㙯搅妯དྷẼ⃰䛩䁅繆枪㠀牎䁣哱慝⍷䜣勦ᝪ㢌᠆瘸Ř⃕渎⡬Ꮫᣃ廐籉䟴ᖁ⛬㧴೚⸢䥙刓币䟡瞢䲶䡊㏰墬Ꮹ泐ႿỚ抽┙䱁ᯉ⟬滕ᾘℱ㵘禳✵ᑢ㖴喩癳ᩆ朶梲๗䩴೩楄㏾❶䰎ᐬ⌔縑∂ῄ疒㪳ⷯ咓೫ᇌ㎦䝻৹Ṃ⻴绩ṓ囘䵪〹᳣凚碯ㅨ㊠撡䧪ᗲ⎴䮹⹲溄啪ᆳՃ⩰咿᧢㴕䜶䱡栶◿ז⿳ಆ徯ְ᩟炇磛熘ᰱ䒲䩦ᄌ⛌紹濽㉄ㆩ劾版♽䶊熝劜䝁䫙ᓚ㏄厹箳䡄᠕㜲᥍ɸ撸ᧄ㏢☷玦滴⃴䐑滓䛄䋫ᤰ歂㱷ㄆ娘博㧕䶫ᅔ⣘䇩㛳㚤۩⤎㥒ᴽ䲫म㍠攅亓ᨁ᭤糹睒䖇啭ڳ䁊熿䳦楇紻ख़๖ῢ₇㘾䏒ョ➬喰ᗲ嚙儁曥揆䝽䵙᱔䴗Щ凓凅⒪斴籅癬沬樍̀斝䶙ᐖ㱀柩˲ᤆヮƴ筛ᚔ洁楸㌅━䳹ᬖ㲂㚩⎣ᾆᛮᆼ孛晶哦党匞擂䣻᳸㚬䱎滂䦅盫ְ㭝㉱泼᥻Ꮝ➟෕ẖ㮬偹䓓㮄ࢮ〼䝋濚ⲿ缃㉅♭䣇ᓼ㼬亩ʓ洇૮Ꮃᵗɢങ榹㋉枃䧇ᚦ㹰܉㯴惆㥨咸㝁㙽ԝ਎ᎀ晅଑᝚ピ實悃ំɨ▲㋴⺏⣓⦭㋘ਂ亷ጲ⒋൦乓㿧浪⮲ཅ⺟೉暢㏒☭◩ᣪ⌄盙筓⢅⛨爴杌ԫ᳢᧦珞昪䬭ᷮ㒼䁑♲㇄僭殶敐幣Ყ㥛ȥл丹ᛮ㷼勹̲弇ど箱㝏湺償ᤡኲݾ䤧ᖪ⁤硙䦓ᄄ嫨␺ᩏᖻ甘㦷㉫䕃䠳ᱤ⏴助㬒ᎄ絨ឹ瑗๡ヲ祽牙攗䥻᱊㳼䔹嬓ᤇⷯ⢶͎湫㴞↘㏳␿䢽ሎ㘴楹溓縄⿭䲾㵀๨ᣳ绍卑⚰ୋᾚ㉌澁棓悻揫嬷繉Ẑⓚ妝㉽⚃ഡᇻႊ͉璒偅ⷯ枷坔㩳糿慦犯撻䣏ᒂ㸬堙篓㨆Ử恸潏㺍ᴛ㧸㏈ᕛ䯫ጎ㥴嫑簫昇❫ᆿ䵆店紟娓ቫ▍䥦Ꮦ⸢桩♒ጄ䁊䮸杝Ҁ䮙㦥挵枍䴝ᴜ⠛ȥᯒ䭚㗬ⴱ䃁広䳆稀㉿林䴗᪞㱔疙⑳᠄⧪掳㽇ຕ̛祣䨈ᗝ䬅ᓡ㔘殩嘫߇㷮ẻ杒䚇究妻㏊栐⦒援㋔槑懝各ⶮ䞰╆຃㓘㥩Ꭳ曠⾰帚㠤嬙⽍ᗥ泵皽㍑ࡹ䔆⨕犗斀⬣ႎ∬寙㴲㨵忬垱ㅬ瑪⣒㨈୲ត䷾ᆱⳢ帙娪眅ⱎ㎳バ纎⌃秚૙昴⨇ᰎ⾼唹Ɠ忧兩༸Ⴥ㊍甀Ռ㋤ᗑ俵ᎊⴌ璥᱃㈷˯瑵═䒚崙兊ୗ䖏䧷ằ㊢䜁ᰪ䫆ᩏ塴❐䅩ᴂՅબᕎࣀ凁⪢略窒琵寬汾ᵏų⊢֌઼ឱ䱘嗡㾼䂙Ò埄H嚲㙈㞸㜨㦡௤ᖟ଱ᰨ⏌緑ఴ旆櫪䑰凱Ⅲ拌橫Ɽ攞㜳ḯ侏ᴪᵓ擦健ḅ卑7ąᦫ共碔ᝳᳬ╽Ɱ浒寂爓榿䟠景ᣃ᥄簥䖳父᪎偼㣑⒫੄Ử厲㣙癭Უ㤥㎸ᗼ⢐対⢂歱丳崶笒ல无ↄዽ⇢୶本⦿Ზ㘨磥ⱂ岅♊硳ᣂ⦑攞奐䮴ᗽ䷓ᙡⶲ窥๫ᨵ㥎汶啗ㅣ招槊䏶旜⤿ᨬ㠼硑澪㼧刯ᬵཀছ䊥◐猷枤⦠劲㺵ㅡ坳樇။㋂᭙䦟㓕֋୮ᒌ⼥᭖㡿߹䋒昆䵌㡾㓐⥼攇槶䰟摤ⱙ᪲㻌磙楪ᆄ䙊䖽奂Ƃ劤稑㊀ᒆ⨔建㠔寉撵┴噋枿哚亁匋䗱䮭᠎䬓᧊㠂祹Ⅺ嚴㱈籱ࣛ榜祉▩䪺曪⨨堩♌灅㶲ច筊嶲㥖ᅪᴎ楀ñ朦⬻ᨹ⋂童䖃伄Ⅽ㮹潗䦜㌞╵爮ᚐⵀ嫙㣄敥宓㋆礨㎷⣘幷ᓶ㧑䩸ᘎ⯰刞㧢䝥圪吩柯㱴པ奷惀؞୤ᒮ⦔则㔌内⠫ਇ♎⮻ᣙ橯瓟☋状ᘡ䭈嫑ⶒ碅෪వ㝋平擇ㅨ㓝䖆獃❜⹜傥⻒墅ͪ朴⽈縻⣊熄㋜㧻䰏ᜎ⫢嚉㱔栙㱊穦幎䎷罈๢᲻榁ኧᙧ丱ᎄ㙼偅睪䪷彯ż佒֒⳪皎⎁ᑎ⫯ᚡ⤂狱癪ඵ⡏㞲泚٩糶䕯碪ᓘ⮲厔Ⅺ䷙䴫朶⽌屸罒䖓系䖸⨯⠎⮈壥⤒猵⺪㏦׫灴乜⥣೩☛㊓ᜮ〘婑㡲礅埲䉵៯♳᳃⥼犭㧺䯲䐱⽀役⽪劵⛪⊧㑎㑿䣈䆙糆ᖁ⮋ᑥ⩂壅Ⲥ䕙ଫ䕤⣌湵ೖᕹ䪳▔⨳ᑑ⦜偞㏂宥癒๶㱊㥽烔ẏ䊿䗟ʋ➎珍ᬲ㡅⡥ཪ⷇❉⾻᳍Ṳ˕抗䥰ᝎ⽇Ბ㉊榥乪ㅶ汎咺勅军㊭ᔱ厪ᓹ⥪喞㝪磵絋⑷汬㮻䫕֞⫉喜卜暓䮺咥᭴氅娽尴卉癵糄╿ݕ┣૘吪⤒崉⯪綵㦒ጶ᳖⩻⫕⥫䬕◰䮢噌⴪励㕊廅瓊兴⍋敵⋏㕧䳷祅㈪៭⡐媚❲䨅າ枷囊敳⣔ખ欋֬ଂ埼⥊崙⨂勵彽尵第޺ὓ熇ૡ支⪘囶䰂彺⹜䔅㣒厵㵌ջ竏啼⋁姓䋌柏㇓᳕㣢瘙害ᤶ⛉⥰㫍╱櫯咺⭮唇䩦媺‴翉͊摴㇎᥾ێ⒐嬈㗆珸ᒾ䱣ᰆ▪森⫓㶷㽌z奊䵰೫⦠㰫ᑳ劰引㡪䫅ࡋ㝵晋⮷竖癫ዽ╆ਥ喸⫨嫍⽂䱕䓋㡶৏撽ᛁ书ക䈈橉松⮘䷂㭂伅獊涷忪奶⫄䆍䫪嗴㏛婙⩕᝵╼䍵ݪ㣅ᵍ煽乄䵫璮喞⭝᝽「塡喺橹绋㚋䩢娧燸ྸ䴔串㌠宔䗩ᄳ噬穅䪂夘䥎㑏ᆮ㢊䴜▜ᒰ夲⣩毽㝬曚੪՚痲ᔃⓁ⊹䲱ㅴ絠Œ⼆岱㿺硵悊䡷࣋ͳ嫊䖗ዛե⩌啞⤌囖⑯ㄙ䯊擴ˌ᭸ᣏ祬勯ᘙ䰘唙ⷶ嘱⯊䇕䒓㵴⯋᲼盀ᶕ̝㥑⪗坭⤶孕㙚卵涊癶壍፳㓃䖘糿斧每啝Ⳉ澽㠪悵拪䳴䯉㍽ˑƛ᪬禡䫙唧㈆堭▊壵㞊፴䳈ᰳೃվ窸痐欽ᕹ爟Ꮱ⽺嗵ᮋ剅䓋ாངⅬۼ異玕咤ⷁ夝ⰰ漩᠊䅵姈⢲ೕ㶋嫕凸ந㜿০埩ℚ倭仪獇悍὾ǜ䶄ۃ㕷殓ᐡ⺚娣⃚云̂囷糎㍳櫀⍻笙昑੩䅎⩾初⑦罕ㄻ˴⒉傸⫕妁櫠෧⨶喉⪶喃㖊愭咋䇴⹏ᅴ囋㶓䒧൓⨲嚘侮岵⢺仕娻Ć嫶ஷ棎涉哨㈎⯉哕⭖垝ヒ澵␺㈴ᢉ嵽竅沕ᓭ◤屗曒ⴱ堌㷺䱵瑋㯶᲍୼燜ⶋ䛩㘘⪡咴澡ᮞ⎊䳕㑃寄⪋罶四զ嫗ඇ厩垠⥮卵ⵚ漹立皷ㅬࢷ磖͸̓㔭劔㜲䲼喳㐊䦱儓⨇಍効䇛✬䬁啕䰐㒣⭺崵⻦摉₻翴䊉慸嫐憛䛦䷶᭪㞾⭦尃ㅺ䮡敊剖὏⥲燚斅朞䶱ᩎ坵⿶嶕Ⳓ䄅㝋屴䷏劅㕎䶆ࢬ䷀⩫᠜浡匱て䡵䬻坖㲉壶⧈獡⪼䗱檼㙰淉弭⭺檥༺є冋峳燐敿䛇丅᭝埥⼖娳₺柭䔋澷Ꮟ壊ᓐ䟉㪾ᙠ宭囏ⵖ垽ゆ峭爌㱕䥩⃸㇜嶒実┣⩰ᘄ䣫ၫ㾆垭䎻䫶灈拾⇋୯媫䴨殙嚭⺵呫㯦楦泊ឹ㑉᳽槞䖞᪮֔嬖㮜樅弐㢆硅昂㸷䚌侼䯹啾ݐⶍ⩐ᩢ椤崡☶働㐺䨶ઋ䅹彏㎚窬啈⫑喎Ⲧ塮㣊斵㢋޴䶋惷曙஍曍ⵤ璕㜆૨匓㱖䲭瞺慕緎僰᧖㍥囟䷹᭹㓟໬尫㎶桍媋仗ዴ᝹䧃畨暵䵉玝ៀ楑凭⟔瘭വ䉕ᆌዿූ⭠✗刚嫝埋⢉ᔻ㕶䲍畺ǖ䇉墿㧔䮃曂稁樺ᛆ濾圓㛆䟭懻㹅Ꮞ祳⍕ᵵ圇ᗝ㊤្歱夕㶦洙ㆫ⽴䃋㫶˛፠ᛒ畾娪㙚瀦勝⏖䛍⻻᯷΍浹◗൤㚷ෘ孍敪欽傓㍊䥍֋⇶㇏呸惍箔䛥浿の垵⮜剗ᗲ佥晻綘和彽ǝ⍭窹䶉ᩍ噠⭝崫⃖汍粻໵㲕᣿ӟಂዂ㇨䫢㢯⭤幃֥㚬ᚰ玤旷ᕧ䓑䱡ዡ用紈皲ⶭଗ䉥㝑䊽徛䨔଻Ồ厸壶渙喖㛦洍峳㔶峍愂悖庋୹᧎⍭ڿ丐㭗㗱份大伊敕緻䥖ᶍ⓾׏ᱣ竮嗜᫧旛烌匥㸚箍罻➷坈ἶ䗗綞檣⶘橰璐侱庋⼁⽥Ồ᪗ន滼珇➁ö嗑牁㕶檥岣㜮柍㡻歖۬泼ྨᥥ䛫Ḃ㬿㙩橁嵇⺌沽㓺႕⟪ά⭓䍻સ䶂䬄ᜄ漓屻⎶偕⹺᱕⊏瘽懈杠嚫涘㰆ᐱ樕垛㉶䐍忺㋗ᾉǵ峔䎅✀䷴婃曧৭冧⦶檽墻ẕ๬槳珖⎟狔᷈೼琹澹傲㕯㺭䅻籗֍䈅ዔ捵傓൘᮷坕櫓岭⛮湹៺呶㪈㧿淇厀盄啹嫕暟⯗ᐽ㭶䢕ⷋ繕༌Ӱ嗊占܌ⶰ㯺ᝡ歚嚋㝖箽њ义ᄏ嵽叄୮㭇槓㩪窾汹卻⮖䅽᷺祗欏䋿竑୾滖䵋勄甖楡៻⪶䄍㐓㻷⎏建䟐ᵼ嫶䵷䮠瓾⦗ኗ⨺姽䍺燶榉⻽䷒።䛿且᮶㚩⾩娶▦剭傛䛛䬎㏲㷑ͨ⻅䷕对瘵檢儷⑶斕厭ᮔ䔎䒆Ꮤ㮕伄ᗖ㩲眼涛号㜾纥⇺磗ᙊᏵ组侄盠ᶯ㯩㗂椏፥㌶畭࿚䐁℈❺㗄ͮ⻐ඉ䮿味⢻啣⪆戍㥪䁴㣪䏸曘⾌ỏ嘐簍哅䲷冇▒倍䖚᯵Έ痿䫔潹ۗ嶇ᬀ晽桇寗ⅎ歽䵺⑴ฌ浺潉睴㼃嶉㨷㟩櫗嘗⛾䑭㮛玕梋ὰ㇋熈Ჹẙ㰽㠙潍堷⺎彍櫚玙䌉ⷽ㷁坻ᴥ散⬂皧榋帿ざ狝䲛ᧇ㈏㻾䷇୶式渝簖畋洄Ὅ㍞䐙掚⬗㥯仱⇗璆㛄締᫷㓝⤴屗㽎翝⽚ॕ⭩Ϻⷌྙ⼅ᴢ⬬男⪞刋㷞䓝㗚媴刉⟰῜㭰缇帒嫃噊棗峋⿆払ㄚ㐔␎環ρ㾅䌒㷓寑嚯漣偿Ⅲ㗝炻⯔ᦏ䜺䳝䖒䛛◵箞曥哮ἇ䇞淮䢛̗ㄍ׶柒ᅸ弑ᕐ㵄嘱溍喁᭜䍭嶛㞗䒎⿹໌潷缗嵟簊㘟溿嚯㴬绝怦ᰯ䑏Ʒ俍㽭ᜃ⴬竗瑀᧿嚪‾䈱ₚ媖紉珶ᯨ箚盬᷾稵擣歳圯ㄞ䤣坂獥᷏䗰埀Ā绣嵙穵囏橵忑ㅞ炣类氯ਉ㓱俇䃸㫛栱氘ಸᯭ᧍㶤滑⻪婕ျ旲旇禊䚹χ箙矨Ἄ圉㡎縣徛⨮䚏囶㏑学暠敞᲋嚍珎巗劥᤽䥒䁻⫂凾˵䲛༎町Ⴆ删┺䟽㦮䄕斔沖㊗摗嘿⍙ዎㆴ䮘畬ᖚ౲ᑄとڦಷ牣摖廨ᶺ䠢暎ڧ㥁燾瀎ኖ㱄ᛑর椣箦檡䩗:ℌᅃȤষ亠綗᜼矱挭捖ң⑮竂懔Ğ烩᥿䆇涔ઑૣ捐抢䌣Ἡ䳕敷䄹洛緵#䗁棷垵㍾捝䞀ظ٤ᢙन懌⒃ٖ๬᤟͐紁噑▩徠㑤索-∳桸䍘搂ണ申ᒰ氿੣✊ޛ䨽㝳⡽嶜䳺ᶅݦ僡㙔p榮拚൒⳦㯌攁䒂僦嵼临䭇嚼䔚ð繦ເ筐ጣᨿᦸᜨ㔡ᇗ⁣㊠䎊שྲ፠戠 ঢ爥␡ࢺ嵻潜㈕櫮穗ⲧ淲Ʊ壀ʦ㊆ᄾ出⢜⣺ᆪ㸺ᆸ䈴Ụ㡩㓁勃刋䒯⨻倠䤶౏ᤂ⃁䆭䄫ೄ㪘Ẳ嵃粱䱡獑†㒒ⲅ䈶畮禑熚掟׶᳡噽湝㴬⦐奩␺$h惚懟ጓ智䏨暰ᵨ岡矱䥣⮡ὶ椄ㄧ⎉碽ර䆔ㆉ⹷㯃ս獱㴼攫璙⑟刎咡䝲̦ᢠਸ玆၎晦勀牢䀧䤻栧ᆳ䄅ᆑ䖍甧搳媥⩣溱檬㈸扲䒙䑍ᤚㅜᑸ璴᫨㢠ߟ⅃⹛窄⟊縇⢓瑀仱ㇾ䈛ฆ㔈㇔䥒瘎擦⏙פ攦㸶嘶挺擙へ͍♔๢ݟ㨡炙⎡☌緽䤭䣥㈜纨Ĉϕρ䊀ු⛣扚䊬眒≸沍機ㆤ⎂瑛嚂「㍎䀠㽇㈘᛽䝑窂⨜㇬㯰ể䰐ᄡ⨣倠兼Ԅਓ壕歁෶᱆ჸ瘱䚨⁇ᆦ琩性߹ࣰ䔿挬㬴ㆂ᪆᫧㟑䀨㉪䲬漢ᠧ.簾ᐿ⌥⇁䉈䜤㗈瑀г剧⎬☤䒯ᆧ㤅цqႋไᡢ㖂ϰ㾨䫡クਥ棣ᒈ䔔沄㻟䞎笴ᠢ㊨掮散剆抣䢼兑䀺䓯ᾌ攔⛦॑᤼㭂合ᬳരᱬဢ煛ʁᄜঢ㈜➅礪Ȳ㩈攼¬䲦碭ᓨ⩜⠨呞ਟ掺㉱൨ق㧧➄ఠᬠᥣ护फ़劎䓺瑒ጴ✀űẞд烀⚳䤵婭画楚र擤恦ü⟡ส᪤㐳䁩綨歇箛Ჽय़㊓ই䦩፮⚄É䶒㍄緩傪勆ά粹ἡ,.䁤ࡰƿ䋄>ࢰᦴ㛀ᠦⅭᒻՑઆ䓲む叼㬸éϴ㒴殩粬ӆ♬ℸ≰滅制⧋፯䘴ㄉ䬲㞨竉䳚勆敯旷睸䋧夊榮Ś㉨亠ؒ䀄狩柁െ繁檸㕔檅哻⦮匣⟂侕Ṳ㸴畩摳⽁ͭ犖൜抖⊸榴匳❸仅ᠴ㭸糩峳叇୬㚻奚沊唞榼䍀 Ʋ憺䥖卂唎ᇬ☐暊䱱 Ԉఴび㠠㮮ᔢภ=⸚ᯐ㯳爊㪭㺸ɟ㤤別ᇀ䡴枪␈䘶ᑇ㯰ᩓ㝠㖥Ԣ性㸷擳⑎叧䛫࿒᭜㉔秔㐠䇉毸朽垏棱ߌ⽁㠡䝇㎎Ეຠ　㜠㾠ᒤ☑䠈嚂⁜ᦩÞ䄞΋檍὎᜾ῠ⻐ເ嫦⭜㐢›灷ᄁ䃛ç䑖㱛ࡿԠ农㫮怼栬呒焂䒮ल暳൫ύ͌簦᳓左ሡ縦歒嚌洚姭㏺暩¿ن㰊м⁃篥ढᔣ含ࠩ㐪儉㘦暭䲻ᵶ㺌曰◓殇ྂ涾⇯㚑泱ၦᕎ枬պʮㅸٙ䈀⁜৭Ꮉ❟䜮磦⧢ㅐͮۺ΄捤ᩓ埧ᡬ椊ࣆ䚆⺠?ℓ䒇孯漑⍒䒘㴚ᨉ㢸柑䱝ᷦ㱀Ἱ䰠⊆嗯⶧戦篫⤙ᦽᎴ杊ͳᲈ㝬憹䭣潠叮妹漡暛%炛卽kಾ᭚̜ၹ炠憆泊䖿㭖炓洔⽥捞染໫ᯁཌ灙勓ᄆ櫮␦ཕ嚇ⴊ㦫⼉曭挻᬴ઌ晟ד曆秮㥠᝗嬨峳姂縒䃫侦ᨤ㬜筱㰓㝧廬僥筛䞿泷灠珡昼䆇ὶ㈢扙䖓椇欂掺ȏ࠵္䀽é柋嚘据ジ價含䴆曯恺存៿ᳲ≴୅曢㚀巁㫜沔̫⩜䱌塻ペി䣼হ叢䙺⋗ᾎ㔘捤ᔓἆ犅箾ቸ䀪㳬崤㏪䘨伍ᵦ㵜粸ⴓ擀㛠㞾毋⢘侯漶ß✉ᕸ慪㒜淰ɓ⨦埘渹寄㏤ᗊ྄⣫䝉㮬╀䗸ሔ䀀䘧䩧巢倫紸㭏ᑅǃْ矺椰㬧㏾䭝ଛ㠗Ḏᗲ㿔坹㜐㶟㬆瑏仟岇㦜帝籚䤗㐺瑛๛拾֨癫䙀Îᰃ渣х満シ斠≻ᰵআጒ๘䯹曃Ꭿ桳嬈痮繫巄ሯ穷愹仂㎆⻖ൔ毙㜬宩ᙿ㾶殝䈧הᑈ矾⦜䄔⺤Ƀ杜〉甮擷䐻ᾫ㮭Ŏ嬕乌榏ቒ㐿棑穚⹆⚩㒱߅䉫栧㊙㺍៱㿜⃾绢ặ嫹㖄尐㎲洞恣ᐋ䄭⬊ᓓ⯐䄇时䙦ᮣ用泉㞜侅淣η㕏囦᳘榗༹时䮷៚番ഉ㞒礠䏫᪺͎ጾ时⿚ᎇ笵䭁䶰癭溹㊳㚅惽窊砯∎孼妎坣嬕䮿ᵖ⺞㈂㚄璮媫瓀ᩍ憹䐍ᒀ哪ᆤ㍣杧䴴᧺㭄桥ओ恆㏭ㆺ壞庛䝭↪㏦㊼⺹䳙ଂ泱獓ॺ緧⩼抆ǻⶲᗘ廡᠀劤壙㻲猵䷫⺶箃湻㱘䦉猝ᚴ䯧宗発漨㮍㢡猭䒺◖繸ё矑欝竀⯵娹ⲫ槩倿㱾奫䣚ᕌ䏗ⶏ妜᷋匠䰕ᚢⶡ╥㪊欅秋摩㝎批拓㖑猍㼄䮨礀畚忭壪挚灝ᾶᛆ牻珱ߞ㌓㼀⭫ᚣ⺲媤囒籕䛫偦孍㕼⧳喎焁旚嘦坁䪘≭㸲敕狞ⱶ᧏扺曗䖊㋼爓喵噀ᨶ娭㘪畘璣੷⢗⚉䮿受õ纠歫㮊瞥欭㤪愶洦᝛玮暵磐䖅د㗡⪝垭Ⳕ幭ㆪ梕䗋汷⏍穽嫓䶑❠滕殳敦ⱍ犰㌏㭚嶝橜Ɣ瀺囒Ꮃ㬑㫖緮⍷擒嬏呧⎵犫ߧࠣ㥸睒♄4嗉⎏䛐丈夾㌥䛰♃ⷆ拏䞺ེ䋻ܙ䖻ங愕ఠñ剚य⁅෉吉✘乞Ṣ㱕ࢭ皫⑧㩏伒ᇓ˻䀮ඦㅊ䜨丂ᨺ䗦碭䋋╶ᒍ⠡卒:䛸䶠㍪ᙨ盭ᦤ㧼碊₻ᙖ⭮ㅈয়ᒔ቏䧩愐Ãεἵ㥴潥暻浗䒍ᱡ㢦焦'䑹塄ǜ≾Ύ㒢٠㨠堠締ᕼ縃吵扗⒋W䂀͜斎゜ݰ⥸磆ጠᦿ䣯ᐤᜀ⸉ᯆ➀潄ᵀࣦ热杳敗ˍѵ䗝䑉擧䷜䣯ᥥ⼑嵑㊨畍垻㊑䚏‡ਬ焵扛䑯ࡶ㞸䄘䗓㹒ǭ憀ᣇ橠峺劮簧框⡔宄炜渿ࠓ㒆㥀⾻ະ䆌㑡ןᐬᜍව㏄㯂汉姫㺶繍摓㴷掍狹䯆䌿瑑䗗ጳ暤⯭婒㇈柰ͻ睗䶎狿娦殏朔⑁捪坞䃐߾㈲ᡍ桻Ⴐ䎎碾͟ᎉ܊渞⮈㛸濌䟛㍎尬ພᵗ㢎㋸䫐㎏਺^炧♖淙宕͖瞍䲠滗▀ᕿ㔠஌盦䐭⡐砏∌䂸ʖ納䃻䯖ゎ擹⣛㮎䊻淟嬯㞛亴᧧㲶捭什烠⊠㋹ᣝ箃Ꮗ倿⎄矅《ӻ㰮箍瞻゗涌໿ུ㮉༈⒞宼盎溒害㒤慭畛劖䒡ၤ怡䊇⋡ᶲ㮄皅桿ȷ㭮睭縻劧㌍◾ᇚ玑囨ᶡ䱌砖滵嫤ො瘈㉛㻖ឌ份珙ச࣠巄ᯪ皉沫形㤖楽幨ᖖ㌋Ţ穚䰱㜒ᦢ᭶Ⴝ濵᭻〮浽囻佗䴏䇻㣟ᬷ䁊䄙⁢䀹⎞Й੸糑帓㢱ᴫ礻橞ޞ༙ѭ偛慙濑ấིᵔǛὡڠុ㤣例砪㸔笺ჟ·崩᱔ছҖ㳏懺મⰵ⊜ᶤ၇戅ļᳯ㕾總簠淀㨎৹珞䞞磴ⶰ乨㝝泛少ψዠ㣛噗┬䟸‣ត቏涯孜㙉瀉壩歎憝櫛ږᩀ㗻淛吨Ἀ恨#惣汧弔௬晝糚㤗穀ᏺᦶ᪇Ỽᶼ箅䆋漻怏㳼摱䗛稗澍燸䯛沍㻧綹㪾ţ澧幾଎潭狻㴷耎࿼ᮇ漆緆尞睺涋巿㇊粊࢛࠯䠍㉥㉗暔磸℆ᵷ皪㮓徧えᙀⱠ剡犠䰣吨䠾⡊⁤䀩暔ͷ崔êӰᦻ碠㺬է្㞃໼ณ㮔ᗠἰɟ㐡甭繛廦㰽硝ဣᝣA冥㭘䟽泔䜰瑆罬綰ᠯ唌ത稧Բ㻾切䰷䁚⏿律㧾曠ᚻ㣖㨌侣䀯ㄲ䠤縊篟戅Ð㯚༮歰ᕀ〱嘌呡䄩ȧἑ淳孙砞‷壳㏜፣吠祡⾣⯸礡玓桙㸙ഊ偰Ĺ徧㾡樝婳懗納߻僋ᄂヘ緩筊㙱໨㦷⻬扣査昗‼㊔撗ᄄ䤀ᷦ孪໕竈㤋㑳䍣檳欖䈡തⰍ⾉ἁ䐃ݢ䅬Ფ㣱Ҷ糣䐠䬯ฌ篹樥*ᠮ㶭烴眚᱘㧐ё翃桨ギᄼ珼Ҝȡ战␧ߺ䄭⍥妐絾硄ྛ漯⩮籟碟ކ㇧偓ޱອ澥庺㇡炝煑㨵礽ቘ刢䤁᛾䘜䝒瑳篆䒰竈矑䏧ʯ唬ᑚϖ検㼉␐悊ຬ晴㫰稲ǃ煛校挿撁䲝㨾༐䁁ₖ䄞湲є㎾揭巡崯稽䅘梤㄄戞掼笶໌Ṏǐ网總樐嶁焍粸攭⾊ᇱ揚᭗㛘ᶤ疘禑泣悧㱧⼼旳抪朸Ȃ巾揌倞澙᭎՘ഠឰᐰ㔾〣ʮ-堿㠿⎌ᢛ䎀۴ΠቴჇ㪯䱢ࠢሡᔋᠴ叇惒丱⏪㤴礠ଠ■෡䪿䌤䪜戼塚双௞盽↶߉㫼籝絳ዡ㼾㣦⹚溚⿑倦✼皡䋳ᾔ燈̍䔠憃岔∣猩尯相ᑴô⛬ᵒỚ೤ඐᮀ冁Ꭲ瞧圡本QげPƽ澛岺ൂ䗰⮀㽠搠琐℣ဳⰮ栳灃ᆓᷪŞؘಘⷐࠡ䚡䠠ᨩ〤Ф慝ߩ伔Ỷ㿌繀ᕩ攀Ϡၠ፠炥㐷桛㏒Þ䃛ᴋؑ෠ݟ㇐晁尠₦漯夈ࣸ玡杳亭î㺼ԃ૸᪸森㡂嚥ઘ䰿ᨈ瀭ぐཌྷᲿʔ玈׳攛晘∣㩤ɒ墀姻㐋⣝伇ᴍǣѨǰ㖇ۮᶽⴥຐ䴨䠿㏯杶䇙濊AĠጙ繨⹮㮿产'嘽㨄䘷叔眜⋆㵃㴈Ž㰇⇮᱃䍙䄢〺⋨R枹㣴₳м绹攫猄㑎℀烜⣑஄燹巾⭼举渂ޠࣩ猲唷ᦕ憣ࠢ冞攊∉⇆ᝌ⿶渟̢I摓浧浮押൚᪕ᔻ⛦叞២仨Ŋ㯊ࢉ畳燇㠡⚽敛缡጑⨐䂍ℚ俄弩㥔粊ڤ㧇ര޿ⵜ攦.槿揂亿₝᳃墸Љ涽坑罯倏棽㒫斃䘀䮧ದ⾬峜Ӹݥ攱厷嚑⾌⾦Ἥ㸵搫ே䞜㝑᜙ᾂѩ樠✷ᾖ⚾Ⱗ䔯ࠬ⠳⁅ु便䉸٨ड灔㞇䯡㫣仦熟攚ీ叅ᜪ仗ᾪ㦲絲ᯤㄠ捰቏㬥‪劎᧳灱ު〘幩㺒缈ᓋ摈恰㊼䗹⠋ጆ嗵ᒒ圭⽕ḵ㻴籌捫沷⥰੾ۚ㖒北⨚䯶垺〄徉㼕࿙燳䲠᭮䙽䩟⨭ޜ昁巴㭶⾊滹㦨綖撍潋ハ繽౜䖒欍㗻䮺ថŜ幅尒焵憫厳ು悃䧺ⷝᄑ+殮猠瞒弑㹄ѕ秋孇㧎捼㫛ᢘ欙◤䡁ᝀ渶嶩䀚畕瀐೷㗖⪽䫛䦐匉㘇掤㭶佶廙㣺眉箋埇巏㺽犐ᶘڈ瘟ᷪ៎ⅾ峙㷔癱朋巷㴶彼憹⢯⬮ਰⰌ䠏⽪ན㫌縸ੋ佇ྰ粽绚檘܄嘜毱ᜤ傥峉㴶ಭ緋䱗熎ÿ⛛⦔䜍嗺句圿༺瀉㻦獭绳曷⍒晽㧾窔✟ྩ᮹ᬣ癈幑嬆竭猋乗筮瓽㿻扑㜇一䯷宀l⇓㩿㇭矑砸垎⵼绘ட䬜◱⯮៲滅ᶫ㼦砽撋灗ᒏ捿㓜䶑܇⨂寈㝱滔廪㽦绍斋嗷岎笍痘妒尺昐炃㞄⽭忶ᥚ猍愨✷എ㛼⊧厕➔帓榿៯⻋ỠΚ眎瓁搠ر唂緙熟眎෼㮶埡漄座㶮總橻狗咎ㇼϞ඘䜑ᷬ寔㞊濚₋㣎犅沱斷綏ӽ珛ᨪ࠮昕Ꮺឭ濉扏㾒簀᫛竨㜎䷼旳Ħ看士㯾搇溝帓㮵ࠍ礤ԗ憏叼䏜疖༘㗨簙圳⺿屋㯴瓍氛櫗⊯珿叞宔弅䔇吜ޛ⹨溒᳾碕澽晛凖䢌濚Δ儝ᨵ㯛㞸䮰㴳徱䌠᱐㦀㬏ఎ⿙笗О߾㜪⠏嶗㲞珽灛得刎≽忚ྑ缅緸篸㜲渱屇㴺璽登亷旎壿矙殚㌅㷮㯈ྞ侀㺳㾡秡攋帯㠠ќ䮾⒐㼖䗦޴⏄ᾄ㵝㴩࢈ǌ⬷枮碮㒘ⷞ定恜䯸坐Ȃ幅㢇沵筰᩷㐯㯂㋚怬刧ᗣ篊愌ả忰翊絮ዙ畷扡㕿竝⦬爎䐈寮埃ːÃ㸊睵拋澯福ჽ㢙侞ἆ䐄篮ྱ溂㳇㮾熉搧囗缐⭾琭䘨ሙ㷤ޣ㠋満㼚⌸ᶹ泈⢇粰冽䠢䚑䲶᧹2⃞ᄳṝᅬ瘎棐㪇泡ᦼ皡ᔚ愤扈௕嬸«ᴆ㼉癹碠և⣀喽孡㚖宓⛳㏩怳ẩ㤌煙礫澨濮ଢ଼ĺⴗᨎ㨂柑枟㟉或㻕೤༫甇檑䮼悤笥⨓ᣪ⟝ឹᾔ䂁᪎㾅焧崪㴾殏矝宕ᾗ壳枸㏳䆘͙㸪疶桥៯爾䒭᫺ᤗଁᗲⰟ坉⻌㰨䇑籙滧妸㫁๟䅣礔ܟ帛倪堎Ἀ⺤稑竚ᤷ䣗梎拽ʙ疕爏嘙⸐佘彂㵩㱩狍涧䕏啎翼增䞜䨈Њ⠞࿀ḽᶃ㬣඀๿⣛䗠㥟䂟掙Ȑ淭䮠查ᾣᱢ紊縹挐积庰熽檚ሠ標᧼గჍḰ嶆㤴特柇殀线䱠㖚ഒᨙ稘柟寍仆㽑ӳ㭓縓羇⶿᥽㽜嬖娟ר班倂7ᴌ秕翓滷凯庰皢亜唓ᰣᤶѨ⢳中ʳ婹燉禷嗯๾嬘ᥤ䢦῿฼߳㯥漸氢竖纳照混政罜洦紟⼔ሩ〺察Ὁ濌䗭緩抧節䑾տ懙㤐਌ෳߩᜱ潱㽇㮶煻溷泷竾㱞叞Ě昅ᯱ䐵垼廃㴒糌߫睩炯᷎⯼ટ窔⨖姸埁I⿪㱦㭼絳癷映窾䦾䶚⬖崥Ⱋ⟶ࢽṕ㽾㰉籹炇禇橡ᖿ⭞ㄮ㘏扃㏳⿭亭㷍徹秹绷䷏修ݟ嚘嬖瘒㨖枹枛ῧῚ籼粓毷欇楾箼㇘殛減䯬㟞ઠ⺺⏒ờ縈ඐᄷᬇ焭ᙣ⤢ $䭿ุ䳁璣㫣夤瘞簊௘Ĉ⺋佶ᮭ繥慗䊻⋾䒠废№稏ङ࿦᠋䂺佗㹁绥纯眨喖ㅾ䆛ᤗ偂搊Ⱄ均熌㾅㥆క篛湏پ湞⎼挜☌Ꮰ殿知⸹㺣㻇Ɯᡇ繨搀ⓝ冞䨗ਖ將簈㟿湔缟㦍罣懗漯⁞楟囙宙䜐秴班ᄅྒ㰪翩翕摷攏㏠敜愛伝ᘄׂ瞤杋往彔繵璧淇潯淿嵞瞞欕樏᧾埃濃ṯ㼇富祓挗稏ᦿ傜⶜㼓䐚毽琄徘⽲糾㬝眛揷帇㝿ݜ羜笒崌琏埱ヘᆪ床簣皽欻䦇宾寿ໜ㇘ँ䠕᯳ᾈṜ忆篱㓷疯毻⹾൞䅜㈑攏झϔ㾦ᷳ帥煨ί硏槿ᙞ礙䌗ᨮ௣䟊཮ṉ䀘笺癇櫋娀漿ⓟ唙ਝਕ緬珥ὤ年絩碩瓻歯眯ᵟ也ᮟ羝吐Ў䰓ἦ⻛㹝禰ഉ橨ᠯ⇾祝域娑Ḉ᧳侹潎㻅㺵禵筳榗糏⽞䵞䟾㼧琕⯧⠕⽡㸯໐䄫篋焗吇ㆾ㖾ጟ䘝ᨌ簍矋⿣丿㻌磫羯昗癿松῞ᶘᘒ瘄ֿ瞲怋倌䊎㤢秌૏䞏୞澜ᥛ崝弆ᜏ。愝㹺罽㫃窱煍睟㓧塜㑣璡㬍䨞㞵簋ᇥ縢綛梃犏䦯み晟䖙爝㈕䉟ရྡྷ㻫㳩糍绗紷碿䤷ኟ㆟㾜缟㟠篠佩⊴綍絳罵洏岗㫾ڜ碙圗吖砅瀛徜Ṍ糜禛繏搏䚨濱ᢿޘ᎚ḇ砍ѧ῅ḡ繪稕睯愸޿旿൝垞䐜䴖࿶砘㾙侢耎笫窯礗懏ᣞ◭挛ᬙ䠗࿪。㿓俲罞竫瞛睏洇糞攞羞ᘝဏ毶㷫ݎᅛᴦ礴Ȼ析⼰䐖ᮣ㠢渥䀻怈涡缵䆫ᷠп綧戏䛗從㖃चម䊗䬌怄濍㽳㴿㫑ࣟ筗粬羱罂洧娠ᰍ䘏㇍罛缭එ㧷篇癯租ؿ嗞瘜㰐Ȇ䯳㟉眷缬翖禅瘏涷意཯㚟㼞䄐⼘燼翾೜圯紒渉ᳺ累屚籒㤠Η籹᳥᷁℀ï䇔㱢山೙ᲀ̀ɯ綶粱㵶籱㲽紧巏籎粲㴻㰽簿糉㵸㳭ᵝ精綷紧㰪㵏涇籿泈⥈巀λ汈糹㵾㴥簹师΀ʁ䴊㱨ŲჄ䆺糅綒᷶⅘Θ᳚絥䅛崒巈㴖粨͏紏簽綐ω㸐ϣ崨ͻ㶇峣㱾緝籕峒㴝絾䈑嶢∑岽£絧ᶏᷔЏᶔά͢⃸℆䇳∑巚巸⇯ᵝᷮ㸅ȃ帉㴌́ḑ岰ϭ㵼πɀȒ䅌͢ↂ䆝ȅǼΜ̀Ȝ˜ώؑ崜Ѕn㶩ḑ屝ǖ䈑巘ÜʜЄ㆝Ĳʣ絴䲲ɔⅢɒЕช‼μ嵟籣緀㳚णᱪ㷘綇㲡粃粊㶸䄅㲋呁紳籗㰢糳紅S簦㳓綦㱂簭㱑紓絿᷑粫綍㳿㵒籶㸇ḏ㱩糋紪紒糟㵉粷Ᲊ紻籎㱴ϴʎ㲇籄㸃㸇紸洤Ϙəⅸ紙綉尥粎᱒㧶Τʁ䷘氰䄗粔㵑ᖮΞ浮Ϧ粤緤ɐ̑㷘㷐˯絉㲴΂㷎紴ʽ綴͇籬糼巿糔ͮ渑嵁粬丑峽䂤丑巫àĄ⅊帑尯Უ糂˼䈑届㳞紪Ϙ瓈ζɨ絶ȴ济ɫᴸ˛㶖ˆ汒㧑ɬ₁䲰ȡᳮȰʤ⥩˩慔ᶨ涎ɶ籋㳶紾̸㲐̄綽総籞Ώ籨ά絛㷨ʵⴥ㵈Њ緩崸泉Ѝϖ͋巺緈縈巀˩̸巘⇸⇩̞㵚縅ϝ洏屆綬㵬㷆絣᳁㸞ౕ綁㰤簱㳰ϫ㶛嵐Τ屖結屄籮緑㴧⃀ƚ᳣᳴㈈ℎխ紵ᴹʅ尩㳍綮緖糴縍綧嵹ˎ綉㱙̎粹㷞ʙώ屾綊緌紊಑£糍೭䂣粝⅝᳡͢ℍ絝ᰫḂ̤ㅝᶏ㵝Ღ͝ᵱ∔ͬɤ㲥㶧Ú࠴䄥惯ᴺ沃σǍด怳䆵ᷢ㸉絧淘Ĥに䇂惦ŲขǍేᵓʌ䷗i䅦ᴀȂ䁣Ʈᵨ瓫ͻ䶫涞絪͵緪Άɡ緊ˡ綊ȳ粜緷㲁絗㲺₺͕㴫ᵓ絫ᷓ終經維㰫糏㷚˻ᶲ簦ͫ粦ʿ㱦͋糖㷋絟㶦ϋ縁·̻̣Ĺ綗ᵎ㱃ɬⅇ氠岠崡緒䃀峍沖䀱糠岊↗ൻ/㷺ΐㄥȰ㴼屵Αη綸̖϶⃘⃀5ʅ榿 ↙紘ɞ巰䊙糦絰ˤЉɭȾϽιξʏ綣ЄЂ㲼̈́ʿ緿ȷ岸ɾ糹絔ϓ帆綌Б巣洰€ㅝᲥ³污ɰǢᴂ沂˥ƳɆ䳜˃ȑ峍ඒɸ帑帓̌΀䅝᳠Ō»∄䍼ʳᷘ䈵㵝ᲊ㶼̉緸䋼粄䌔䍢‬̭ฑ嵚˓ЛᲓϬ䈪Γ嶊涪ͥ㸞籅㶷၊ȷ㵡絜粷ˁ簺˵㵺κ̱紗㳜䊄Ǣ糱糂糯㱭㸂粑縚ɋ籏̍㵒粬䋦ˉ粋絆̋粪緝㵃ᶡ粖䅒嵁℧᷻絛綹籿粯ᱯᲶɭ岈ȼ崸沐䉥紀䐙絅ɸɒ㥪䐚紆汉O崟೏帍帊䎏屫㰵籕ε糘絵粕ɒ帕˕紭Ȩ䏰ȹͭЕ絊屍ʭ糍ʖ綝Ȥ屦䊹̮線屢㶭糆䏩㷮縝˾̣Ȳ㵾ɣ͕ͨ帀䉟ˌ紞ɸ䏐ⳳȯ಄䏓ᴓК㴓ɧ粣籔䌱ɼ͢₳絔䍭ì䊟Წ;䌬䌫ʢ⅞䍸ℿᶱ͝ᵳБ巸⃀ǇŤ㇌䊪͇ˇ㶼糃籲䍊̃緡糼䋳ᵷ̺̜䉺ʕ㷠䐕㷱絯㵑籢䌫綯Ϋ糯ʛᳫ紩籋粂䊏ϦЂ䐏ϩ䌿ʁ䉓ᇪ絿ͳ䏣㱌絃΃㷱̟綈ϭ屺䊡嵈絊䌰䋌⇿⇴㲐㱴ℳŉÈ䁗ü䃐䈩涥䋉å䉉E䎉ͯ籄ͻ㲾ώ綄Ψɽɘ㷈䋖䋙ϊ絿米㴮䊣粔⃥͢4䄁ʹТ䏔䉐紂ɭ䍂嶯᷾粣緒∍攆䁟懌ᵴ䊯㴱ɴ䈾䐎䍉ಹ浄ყ破䊅祌ũåᶰ粍ǖḂ͌䌺ೃ䉆䷞䌏˓Ͳʓ̳䋌䍤㴒㣱̪䐎㱮岅䍥䏥䎩᱊㢸БϿ౴㷓䌅䌟嵓಼䳗簺䏄䲸簯縞℅粖℉ʦ䊨䍹͵䎉㷵䌹㵈䎋㲣Ͻ緖䏙Е䎙˓岭䊎䏀Α汾䋿᳾䏧䍷岣糖ⁱ↑䲛ᴎ䏸䁻糼泡䍱ˀ䋄㴸测䉺嵰㱷糠϶⅗䉗糥綘ĵȫ㳷粯䊎ʵ䐎ɻ䍨䋵䋶䏄ȴ͖䍞ɝ紛䋨Ξʵⴔʳ̳ô䐑嵍䌡䏀䉆Ჰₑɟ䉟↠旳ೲΞ䐑崿ȴ䏀ǒ̈́䋕Ē˹ḑ崭‹₽ǷQ∞䎤䊣簡䉳Ϥ䉔洭⁻渝㲎䊏Ć䆠旻嶐␄〯汨⏲Ϩ≧㱷䋳䋷䋂氷糯䐓䌑Ι䈩ʅ粯䊅栤䷻Ë䊱䲋䌑ෘ⌽岡嵤̥嵏䌿緅᳏糨䏻䌬籽糕䐔絙ʬ紕䉿䍓峖川䍀䄡̀Ʊᱬ䏱糧䊭䋃䈥ψ͓䌸洤⏫尫䋸⊫䊤⡬⊽岼䱯ǘ⁯Û↘⋧丗紑ඌ⋀Ȍ⎸嵺䊡㴻䎭Έ㶆䉨䍄⊏䏤∣Џ簿䈴⎿粹䎴⏕崑峴⏪့䉰Ƈ䊌ʣ絝ǂ淔≼ⁿ᱔⏈䲣絬䉬䌃̀ʒ⊱ͳ䐑秳䌫岪䈾㳢㥼⏼⍬⍸⍠˅ɱొ⊭℥䉔₰ϘƢ⃅䍙᷀ɺ⌵䊭Ε糽Ȯ紏䎸㲢⏶䉢⏕䌿䎛䊴⎖䍿䋓嶭䍉൮䍢↎䋬Ϯ䌎䏴⍢⃔䍝䊮䎜䌞䌪⋙䖪⎟絪⌈̳ȅŚ⏥ɠʴ㶊⍉ɚ⊐嶾巀ϟϙ一ʵɒ㢰ʎ⎫㳜≏䎦䎨䌚⍛䍅嶏䍞⌄⋽紐̴≹終≒㳑岸䋃͞緔ȳΆ⎃䌬σ䊁␄ㆄ䊄䌭ȕ⇔⏲≔活ᶔ≌䏾䐄わd䍒Ϝ΃ɐ紀0⊈⌟0䁐Ũ⌼沨⋩≱№᳐⋉市ʥȊ䵌ᷘĵₓ̹⋠ƹ⍹≳䎫ʰƌ䏣糪̡粿΃籼䐃紵㶷ʳ絭㱳緷ɱ䊜䎱緱䉚͑䏂簯Ͷ㶑䍻ḑ䉂䎍㲩紩䍩䊐綏ɉ紲䏉簻粉䋪簹糥ᵊ紈䉶嵡⏵Kɏ᳟᱗᲻Џ᱉䈿ᶾ䌗Г糿ᱯϽ⎓Σ縟ḏ䁀糣ᰨí⌉䉀崟ȱ䇀屫䴀巴䆕楓ᵃ≫簨峴愀籇ᵃ䴁ᰧ᷐糕⋚䎀縐綨屳䰸⋭尴派⎝⍏䷪䊖Ϭ⏰氾⏎∫⏙䳀Ȯ⊀䄤䶯䏅糌∓⎋⏯䏚⎾Κ≍簢⋻䏞⍕䌼Є≈䈡⎒䉆≴⎕岧䍝ᶹ碣綘䋇䉌䌁∡ಃ䋞䋑≔⇒≳Ά戔ˤ䋐␑⋓ϻ籱Ј⌬⍙紓⏫⊻≸␀䌫䍫⎯帗⏒䲁䲦ᴾ᷹岺䍢嶚ᱛ峵Ϝ⊚⌜≞⏛⏨䊛䊞⊛⌞⌄Л≂⌧⋂⌧䍧∧℡λ↡͢⅒䂥Ⅶᳲϲ䏠⎎䁺ⲣ紮ා䈀截⋬ˋ䵝᱂͈䂣緰揀拰探̮⋠r≞䏇⊽≄䊓硙␍㷒ȯᶽ䋅ŗǒ˃᳈捹ↈ抇ȍ攏⏇䊸捃О䏷≄䌩⎩⋒⊔⌡ϱ⍃䐇⊩䏇䋝䐁⍎䋮䏆∡ฐ掘戱ɳȻɜ̰⍇⋖≫ʓ⍨粰浏⊫≅ʊ⋊䏶⁔挈紼⌐涼⍑ᓷȋ䎙ᱻ⎵䋐Ϗ䍛⌦␚⋛䍢⌛⏢⍴˿粵⳩͝᱇␄ヱ⇸⃥ȅĬ䷒͈⎶␄ギസ扐Ƽ䇫൝ᱳ᷏䃣泰Ü捸戢抺⋟䉶⏀łξ䌤捇䎲·␂絨㱦縖ᲂІ㱌Ѐ掼䂕䆄换Ს䍴䲍䏁⎬䎁⍊披Ȭ⋹䌖⌺緲䂷籊䏔挙䉺⁬揌≔㵜䇳൉䂘挎≯䉺⁽᷽䆊֚搐䍤⋾⋏䉛⍶䊌扟⊎糛⌼搈䈭䊮涠摸ᶂ≋淳಩⏇㳨ᇡϐǅ礒Ⅰ搄ョ≮䉽沄䋧緎䋳϶抉⎩籄䉖ೌ汑≇䌔⊨揅⏔䊎䈲扆䷄拎䊥Ʋ拲˧終̶⌬䍗∳䌛糷⋢ʴ抙⌰⋉᰺簴洦揚招f揗䈰䏸⋌₁掑ᷜ挺⊝ż䄢䅅総␘⍑ᑅ䋑掾⍾礿⍻⎿⏻⎌拞⏆捿⏛䐞␆択ʧ⊪㤼ḇ䊡Ეḑ岌Ҩ⌚ᳰƤŻ淐 ᷡʌr手浑插͡䍲插ɶ㷒̷⏡Ჸ搑拲ʫᰢ͑掂掽䋲̝µ扎䎘ᱥ拴⏙授捤搂扝䍕技ȉK᱄損攭挕抐㰯汭抭抷⎉渑尧ζ揆ගᷬ˸䉔淓䈾揊抺␒˶挀ḍĮ⊣縙ʌ䍴捑ʰ渑捘就掯⊾泌⁣扚扈␙ᴋ␘Ȼ⎃掻⌦䊜⊆䏾⋩抆揄⋹˨䏉揟⎉拣Ή崸䎃挭䌓ϐ捹推Ƙ䇒Ϡ拰ŀ挌͈䁥ë᱕搄ㆭĞ浌ᱭȋᲁɋǓĞ揑⋻搖扔↰搄ダ≄掘捱⊊抌䉁䐌䐝⋷Ქ⋊Ѓᵥ⍷㷥≜䌁粅⍧涜䋱䋺ɑ䊢䏑䌯Ȳ紑䏢䋏͂䋳≖㵿㰭≉䍏ȿʆέ⍻ǀ投㵮戧䁇粖䉽尦⁙糁抰沿捔扮⋳㳮∹嶃捾洌Ⓩ⏽岏≴㸟拸籡㲵絘絇抚䌘級䐁㵫㷬拤⍄ϭɜ㲍絮籶䎻䏤≝ʮ紶䍆䊝˰ጝ͉掄⍟⌆才␓搟⍴⎲χ䈸⇣Ƣ㲲⌡∟ŋ扟悘䂈Ꮲ扸拳ϟ∍í䇕ŉ崁͓㳙᷒ɸ┦戞䐄换⁰%挧拤ኇ⊤掓ɱ⎑⍋糇⏽掣紈⊪⌣搟粂池Ꭾ⊗䏟拉池ቹḍ䐖ᳺ⌑ൡ⏦緺䋆籵粆糵緁㴕ȶ簭̀Ꮃ抿⋳拴緩拂㲈䋓揾Ќ揿⊟⊼掾籕峍⏂⋧揟簼紞籃簼䏇拏揼籥␁䋥⏼䊱䍜䏷揜䍷挅≗戵⋗掯ʑ䊯˵␗挦͕≩䌽㲒緩䌏ϯ拉䍏搇㱭⋠帉䎇汨፹純ዟɋ⋇揪ፄ嶣⍝䄳†䏜籴ッ∵楨嶖⊬⌓⏊቟捔ኔ戻⎚ዤᵟ̃扞巸戬㷸締ዕ́㴆糌ዒ帚䎌ዦ揰ጰር絿⍓探∨ϼ኉捊ኡ⏹㶹䉦Ꭻ揙⋧㴢዇ϬኇˢᎥ␇ͼ䋂ጱ䎳糷̢緳綅⏗М䎗͚ˑ䍲ኗ拢䍯ɕ⏫糏ʕ⌒ጂ䈪Ꮯ㴂䏉䉪ᐍ≿̣⋿Іɶ屹䏠粟ͅ㱣⎺Ꭵ洠䌾Ꭰ䊇Șᱱ籀䌒恴቙䈴淦ኙ䉺抱抄ᱦኅ榛紨㴺䎑插沘ĩ抖⁬዆ዬᏕΆᐍ㴶緕縀Ꮶ扏糤糶ዛ⌨ᎆ捉挓搛䏣ϴωዡ⊗䲮፣籪́䍃紼䊇持䌷ʎቺ㲂Ꮇ挂ፗʱ綾ፍ䍽⏾Ꮅ⎚̗揞ሯ插ጞ᎒፯抡዆Ћ網䋡᏿Ḁ緐Ⱞ㷏控ᵁ∏㴹䉾糩፪悍⋽⅏᲍ᐒ捹䉓䎗⎣接ቔጱ扌⏆涥ዋ⊴䋫ᰧ䄰挚搋≺₰ͣᎿ⁰ς峠ፕȹኆᏵ綹ኌᎩ扌拭Ͷኙ᏶ኦ⍖ቦ⋢⊖ጟ⎸䌃䏞䈱⊷⏪授⎴掙⊑Ꭺ䌗∮⊃Ꮳጯ⎺据∦ዃᏀȻቷ಼䳄ᆩɃᐃ挆䴳ₛቆሳፚ䍀ኹፕ綀Ᏻሰ፱㵙ᏓᏙᏹ˖᎓挫ዴʁሮኵⱚ⅀⊣糭戬䴽䋧絸搏䂣粔ԁ泥Ꮱ䋣粢ሥ⏁䏭ፎጇ捂ሷ揂ጎᎱ䎵፱䍢粗ɀ䊓糚˕ፏ㶗扒᎕ዒ᎞Ꮒ䌭᏿㶖㸕⌠劲䐟㵲䈹䑊粹紫ᎁᏚझ⏪̱ዣ≱ᐂጣ`䉑ᐅ⍀䊗⍿挈⧛ᏎʻᎫ〈ሣቒ㢐厇沼䴭掝ሬፑᓨ务掬ፆጳዚ䏬ዀ፸䉹ሦ䊶᎜∼ኇቹȨᐇᐓሼ抷ሸ䊥ኡ挞ʽᏢ拟ě掿ኣ細‵䐞䉩⊿ǅ¨⎨Ą匄䊮䈧掁混ĝ挌籯ቅፇ揮ፏᎇ把ϠĊ̷挵፳籷掚㴲ቿፗ搗΂籵⏲኏㵒ᏯЕᐟቯ扠剆͉䉡Ꭺዼ籑抡投㵒緓䆳縜刽ሤ勝Ǎ⍄ᇯᶡ涝Ꮔ⨜卝ቪ⏚ጎ涤匐勔扻፺挰È卥緽⇧綛ዦጏ拀ᳵ̉ገ卧ታᏧ኶紌ቩ揸勓ፘ剼ቖᐏ䊘剜ᐙ᎖ጮሡɰ捒収抴悶⊘ሻ紓ϛ掗⇤挆⍾捒Λ揧⍛挞絔䏚厥⍔䍓㱱↚匧捆劾捀⍆剴叠´䍶∾䊕抶厴䊮䌴䋆刨扆䷅Ŧᱩ⎝Ė劊渂Ѕ搉⌺൮勚揮发∴刳ωᐅȟ䍉ฎ匶勩Ꭰ擴卝Ḏ淮捒∴䍝搄ゖം掄恰∳̲縑嶭BḂϾ搑屆㵲အ叁厄厡劂籖刱勐þ劲䇢択抣⃗⊪≇揵惀ƂƜǚ⁶ට縏揍⋁䍠°綩勺ℳ礞淌᳍ቒ剧絾粅碉匑ḉ吏掏捒劵⌣ŉ吓ᵑ紅㳎᎜⁊㱎ስ㶏ሿᎿፊ籿报̑ኒ匚ᐝቯ⋌ⅉ劁䷭㱈叒浑縃ጵ簪厢ቌ᎕ͳሶፇᏹቶ᎓ᐐዊ匭勈䎛⌊匘匶挕浅拺ᰤ扞䋄ቒ抠≡Ϧ憪捋ዡ挙⋯Ꮗ̥≎ጔ刷Ȭ刱䈵ᐏᎂዥ势ፑፌ叿Ꮜ叕Ꮯ፶㰩䎶㴼卫縞ክᎠ剏抭⋡ፚፁ捅厣捑簩Ꮂ助፳懀糘≹∠ከ㴦絑ᓜ͹⊧Ᏽ剧ፕ匸匆Ꮈ匶Ꭴ糇፼㱊勄⌇Ꮣ户ቕ䐊劫ብዂ勤剉À掍Ꭱ厱ጱ⏎ͼʅ硄厽厃Ͼ厧拵掅掘᷻綢挵搇南ᐁ叀⎎变䊹⋫叒Н捔匌䍕劔卜劝収ብ刣卅␎቗ɣ台勿ፕቃ卟ዞᏃ办Ꭹ䈭Ꮌ匕⎋籼刱䁜叠匜剰卤厵᳗·勲䈧勑䎣㷨扳䵐剓叐匫劅口捪ൗ剩ʇƝᲤ䶵卉Ѐ㌰㍠ፋ剀Ꮛ勧ኀቪ卸即捤綻匢⎭劼ከጙቍ化䉕帟]Ǜ劮䍄拴ㄒ⁦劤䏹䳤劧拴⎵挈㌥㰮抷㱬J嶂抴Ꮦ⊑可ᏅᏝ厅ጝ吅᎜紣劵Ꭳ劾ጜ䏵ዾፙ勽⍃匌功ሼ匟ᐃ删剿刲䋿卡ሠ紫ወ㌊糠㏀䎥Ͱ㉹叓募捻፞嵬㍌־帀㉥₯㶰㈹崌㉉B糵剚䍐㏘粋劕則፾⎶Ꮗጨ㏌推㊆抓扛叨㍆⏨቟籶⊆ξ拚匈㎌ǻ捡掊拝ዐ勢㧅礵稌㋀㉫≃拃Ꮌ㋧䄽浍ㄼ㉒㠻沉ቋඈ勋卜㏐㏌᎕厜㋸刨㉭協絻勼ᎊ取Ꮑ፨Ꭱ≌簬㊈㋐p.叇ĕḃ˓ȹ↺ᰮ剙⁋ᐈ㋛挈㊸ዤ匶卸㐁⋦剖⎯፱ʤ㍝剏ሯ勤㎥卺ᎎ፯卥劗㶄㎵ᐄ㌵⎢䍞ጚʹ㌩䌯抒Ꮏ吒ኳ努ታ匔㍺㉚㉭ᴬ㌊挂匈⦪㍒㈨包剺⃾㍾泧簸捦ሩ涞㊈揰㏼㏆ᎆ粪劐㍹፪剓፦䉨㋿␞⊙ቢ㉛䍜ሶ扈㉷ሮ䊮淫䷔͑㌬䏮⇔Α㋸㎂㎇叴募粶㍯፮ዩ卢᎔叶㌬匏Ꮦ㊣厖㈲ድ፾ጮ㏗抌募ቴ㐏匕Ᏼ㏕⍔㋎㍿厳勭፜匉䍁ሹ䏀卷ᎀ吁ጼ䈰剺ሹ㉰叱ኧ緰发ኬ㏷䌥洡㈽䌝Ꮐ㍝峵㋡峛ኘ⇏䂫剉ቫ剱഼戕㎡㍬ᐈ匹Ꮱ㋊㊜㋹ጜ㊻吊㉉抢㋉揻励㍛厷ኊ緥㐂䷑㎲ϝ㈡ฑ㎲Н㍎灐⎸㍸搜劂㏇劄䏆卽午ζ㋮ዝ勉㉂ጅᎯ卄㌉㏄㎅㋕㲹㍿ቕጴ㊚Ώ剮㍙㎟ጿ劼卩糿厭፯掔㏠厥㏗᳀后㍻䲀劾␀劺ጰ劄㋱፠䊰剾ዑ጗悋ዪ⊠塭㌯᷾㊓匨叶ℛ㉳嵢⃗粠〉㌗䐞₠≋剡㊳ዡ㍌Ꮬ㎐㈻吕吜㈽㎼ን䎽㎺㌷ᎋ㋛匞̈㏚沮䉠緃㳽䌆⍣Ô沣縞⇳̲㈣掵㌸≗䏇㌧ዣ拒㍪෧㎩̽洖ᵼ䅒=6浇㉝浟㋀ǟ㋔㶇㏭㌪匷㎪十㌐㋭簭厁㊓ᎁ㌱㎈䎗㈤㲵ⱞ㳬䐏䆚㌳ŵ稔ʦ㍬Ჭ䍦㋐⌦卝ᲁ拲㉉ä受卷䌏㎓⎧氠犠琔㷬㍷糞㊈犟㉨勠搙搞㎛ඌ}⋼㍠狐㋍㐆ኍ㋁㌻卓᏷㉾ͦ⎢㉽㌰獣ȥᐉ抌籋洁⃿Ɓ紡ʟ劇口㋧㋄ℤ䊏㊪ϛ㎙ⵘ爧㉌㉲厔牒ᶯ泒卪ෲ岈厧ቜ㏚䍊㐘玷㌎ͷ㐍㎀猺㉖䏗㍢㊰玼挕泥®䊰慴猆㌈㈶㊎‫ⅱ⇒˥}ᳬ@⋽叔猸泬猲卟戸猰ǲ峯嵓㷸猑ೞ㳭㐉ቍ㎳Ꮰ牁㉸剷㌍㎤猼狘勻剼獽㋢㊄猊ೃ䴁⃗ቬ卖≂獈狴挈⥲牕㉿㏏岲猸嵨掲玬揺珬牐㍡㋕厚䏍㎌猨䎊㉙ሢ㋆抽㈱㉄狻㵪狨᎕崣㏤Ʊ⌺ആ玝6犲㎂叝ገ⧈ቦ純猂獖牻Ċ䍌¬ጟ㉺‥䎚Ꮪ猇㉒爷㏕剀犒猌猒犁㉓押玦⋭剺㋄玖Ꮫ㱡⎚ጺ剈ኮ拤匆勬˃㏤㊜珃㏧择㍅ቢጥ刳㐙劏ፖ㉯剓Ზ㊠䋬卓㋣叏労㌓㊕ራ㋴㊫㉔㍎㌡Ꮞ㏼厎㍋㍭⏋㋁፾猹吒䊂勚᏶狢㡮琒䊺牞㏒㍲吊䊦፨剉Ǹ抮猹猋ᱦዮ犘牊㌘猋匕匎狃屘剻匪犺㎾犗㍩珽㐖Ᏹ㈠扁⊞珸㊩㈴䐚叇把犃㍡珔吃㋶㌳㏤㎳㉷˄㉬匿጖㋥刮㉲቟።䐓㌏㴫㎦Ϋ㎂䏩縙㊎㌥㌩狪ብ㉊᎗㉹䉅厬㈴淿∑ዬ␉獙嵹物ኼ䲥硚牱ඣ珦綂䇢䲪洪ၬ°⃚䵁泗䷁淪㢹䳽ƣ珇಺䁟᡹ස流Åೳ厂ᵝ玒䳣狔᏶↣琒㏃汣犤⥯涨淣Ťጓ䁃狠Ã獹₃狏䵂䀧ʧ˨嵨畋犕淕ด↕ා汈€䲾⅂玛͛犫牝汐᲌㉶≭ḅ沑抭㐞㳇玨浻犀Ƨ̑䕧Ї珼䂋獙೛爲⇤㶲㏠㋘ヷ獧牺ⅇȇ琎ᷨ劇犬扱ర䇈叶淋玗䅁䈃猲₧玒䳏猛䅌㉿犁䵠l玛ൟ珶氿玛猐ᱎ減Ǹ᷹䌰ĩ䎒䲟獌㍠桔⃟猑ಀஇ㌲䂥⃊∂䄍ȸᶗ䁂䃛猬撤㳄沓崯䲰ᵠĵ෈㣥䷔咀┃㒲琳㐼ֈᕇ〾燚恈⸚沜տ₲泉ൻ᲻㓹ⶓ狩嵑汅ᴶ一ୌ㉔⇀઀௹玄⣮猰ଁ⇐p૙㱭ąⵤd岇Ǹ∂ș᳛℃犧೐ஒ㷤渐ᴐଇ呌搨ନੂ禨૎㒈൩疶傈૿愈੢永ଭ悸ਲ入㓋呝猀泘த䲤ଯ猊ಅ栠i昒穌渫䈪ϡ∪暍⠪樍杭䃁㈪瀡爪獡御⓬౬咵堫抍ᦣ偭೬Ꭼ溠渪樒ߍ崭撀ࣀ绔䮬圁屁妡⡢眄ⲥ呁Ꮠ⸫ᚨ㸤⑍栥穄匭ⰽ嘫✹㘫䤭瘫㶣Ḫ个渪㌈ ̎ԹᱍվըւՐֲԡ׸aՁ֪؇⚟禎仱սႱ0⚑ؓ橀M؁乍圌嚕㦤拕י✍ծՍՒ璨j䜌离פ㙐營悚ȸ֚皀B䃯√⛂䚱爑Ⴏ禫ն႙ၒá滢♛כ慶ၛԻկ׻կ؋㚛Ը儇⚚䛧ׇՆ戃ֱဥṷ՛禋㧄㪗ԯם䆻؊䚶ᥐ䕐暈県禨䗤㚚䘾⃱㙥ქᄂ㘾℈㌍䄷׸六ᄒ䁵䇦登禩ᄘւ惎僴ᴈ䕖䚦䢖䚂⡑䚖㢲粑䙡ࡎ䃁䃚暼ᛓ䐡ई䗬楑籾䚯偽〼̒Âᙯ਱»竾⃫೚䃉⃓䑦䃒籆䀲¦☲µ暍ᚕ曑T䃒ᛌᙍヒṐ⃃㚬⫂䔩䚥桱䛍ᣠံ劲䗫⡒䖌朒䘝禪䘌य़偊䖊䗬ᘺ䔨⁄×㆕᫺⊚䕢㔌ֲứڟ㚋㛙♈䗯ԣㄺ偣暻⚠঴䦲嘧⚊䅎渡䁁懴♳僎⁢䛩ê仇⚆Ç₧ׇ癉䗣䂧֚䚣䄉僝㛄愉偠؄䖣晫䨼櫵װ䙱䗞䕜瓥䔰晣奶ჵ䕒琫ːָ䪭䘋㚚䛬傷ˌ⚳զ璘䘀☺ԯ禀䖴秄㩈眛䧢♍䖶ᦈ䉮✌\"Č秳䗈䕦㌍䕺粽䖰⛽䖜½䖧晕䧣䔤Ⴋ⚓䔡䖨䔭䘅ऌ禑傏วႺå၃⚝禎⃝䔺㘠倳ç⃋䗷䕳պפ䂟䇴᳥盏悞႗䕚ܒ⨲㫒櫶ۼڄ竹窀⡅פ䉢紂粍䄉′Đ 偯恄⥤㻯ᥗ㛧悫♇䖛䕇䘙ᤡ䂝業䕈䘰䅦ệ䗦ᤇ䖷䕳檘䗧⃠եⅰÞკ⛘╸╮״☉⤵㨕伌礬◊䅅弑礷䕪围䗛晸䕗ၝ䗯䖢烬◨Ӵ䖮㒦䔵⠬䗌桬䖠ぽヌ䗇䄀ᙢ峘硼䗙䁢傴怲䗪Ң䕒ペ䖂䕆䕖倩䔆䕛悶䕁ㅟ偪䗖䖩曊䘊䗑º䗮䕚䖁ᬎ䗎ٵ䁂╷ࣦ䔴狟恓媗傚▒䔪䗦┲䘆▶◺䕽⹩⫖▭晕䥇悴╜琢▛䔢◎Վ✇稇ň䙎վ♅幺⹂յၲֱ⃈䇟䃩秀)◞ⰽٯ竚ٜشዴֺ⣔Օ䀲Ĕֲ粬֚໺㛬֋㙈猜䛙✕ֶᥙ═晭Ց◁䗓禚ᚍ◚ᠠ盩◾׉▋曲Թ☄䕍╩֝稦Ֆؾ磦֠テؒ䄆֌傶״䛪䐭╜瓋ֶ᧽═映&⇈⚥⇈䷅嚥疰淅巅緅挩緮烆ܖ剙删㉅箾碮窀⏅㷅᫥侹䐠篅緅ᦔ窠㌠㌠其䎰 ℴ矅俅㈰缙␠獰䙖㿅倖✥傅㟅幦䊦濅ュ㴶Ṧ≠Ⓠ搠ኀ⑖碅䧖嫥ᚰ碅䢅撠䇑幀⠠䓥梅簰ఙ必咠沅佀岅粅ဠ䒅怠撅㨴Ṧ劅෠犅ゅ䬹㪅ᲅ址䓥ⲅ፮ఠ粅♚ᢅ仅಼㪅亅અ⪅᪅ゼƅ祎⺅⚅ᓉㆅ愠皅❆㪅㾐溅屖庅⊅㢅ኅօ҅䂅⒅ႅ㖅ⱨઅᛦ璅䐠禅嶅ᢆ禅㓦ᘮ㚅⿅䊅㣅抅撠屁玅㲅අ䍅㵠ᆅ⁌厅潦೦㶅揜炅㖅㎅྅ᎅ糦䮅῅㢅ą➅䐠悅Ֆღ䦅崉⤅ᦔ祠沠㛠㺰ఠ㤰到䄅墅಼礅䔅愠ᔅ䞅䨰ⶅՖ䴅ஐ洅礰㒅⟅䌅┅ᴅ㤅⌠纰¼绐栀ᴅʅ℅അ欅砠嬅䴱㠠܅䪅䶅檅䙖祠ᜅ㠠㜅橆伅綅㌅缅䈅笅礰⬅纰܅ẅ⮅੡㴶㼅樅ጅ⼅ㄅἅ̅缅戅⾅䬹䘅砠䬅❆ᕥ㔅㺅疰Ѕ儅㴅惆⑖ᐅĮ㷥Ѕᦔ䒠䐅ᖅ಼㰅吅坠琅㨴⠅Ⰵ✥㰅ᦔ獅簅殅㴶 栅㓅䙖5စ䬹 瀅怅稅಼碠崅坠䎥⑖ᠵ包ڙᠵᦔ䓀⑥▅㨅箱疰㐵堵₅⹀䙖ᰵ␵劦ᰵ痆䈵娅✅疰ᤠ䈵ᘅ㴅अ⑖⨵癀椅΅ص⃥柎㐠䠵ⰵԑ尵ࢀ祠ਠް⪠௥㨠⪠䴠⪠細抰䘠抰䢀㠑瘵∵乮瘵ᦔ㢠樮墠䕠娮䜅甅疰䔵䒠攵唵ᨵ⁌⢅ဠ⌠≠⚠≠ ᅂ₄獋⁤ર䁂₄ὂ⁬䁂†IᅀÀᅀ㿲䠠Ơᅀ⹠ᅀঠᅀ⥀ᅀ ⊱ၒ倵倮䖛祽‱၏ေအᦱ၈䶤䶱ဠ6䱦ລ፥㭥⦥⨉㕅╥☹儻䧛䵥⤙㹺ㅻ坅㝥㯄ڥᷴㆈࣤࢰඍ丽䋇ϔऐࢰᅪ␠ث埤᤟嫩䓱尫䫰 ࢰᑸ᪼࿘۠Ĺ㉙亇仴⫰འやŃ僅㤇䮙╊❅㒖㹦դ੨ኰዣ劐ณ岥㵥㾸㶐ƅ⅔ᷴㄹ⍤ᇥ✐ࢰṀภᷴ⏤ᑸᕀඑ⫰Ϥց凥⌘৥⌐ࢰᕀථ㑅㱉䟥₺ᝀ۰ᕙ⫰ӥ⫼᥅㪾㶅ㆅ㷴⒙↾⺅⪰စ⦻堅㍐▅㽅㤎ⰵ㲁㣅ⷴច⟨ᇐᾅㄅ㛠ᄵ㴅㨠൨␠ᔅ↴៤̅✅㜪⬅⻃䫰ἅ㥄ۍ䐠ݠ᱉䎐ᑈᨅ⎴࣌⯥⸅⾐ᚵ␅⫼Ƶ㭋峻娵㾐ᙥ㻻嶵▮㊱䄉㉜㼩⻍帐㮝䄣䚦⚭寖㜉⠫࿘5㓁嵊ℬ⸠㶾⹵⁵㱨ȏ乜ࡌ㼁㓭呵⚠ᵵ嗖ཫ圓三୉㫰ँ寰୰ϰᮤؘ᫰நૡ㤹ぺ㇤ṫ埩妌˵㌐૵⫰ᝀᅰӠمⷰӵ㻵㳵ⶹ䐨Ҹᝀ׀ᐉ㏵⻵⳵㈴៵㚝䳑㻑䉵㯄ᅵ㎵㌲兵㼃䤰ⅵ⤰㠞㹣䕠㕵㽶㵵ⷭ儂㭵㿾᝵㤟侢õㅵ㡕㓵⇵㳴᧵㫰۵⋬ᓕ㳵㳕㪱念ⷵ⏵㛵⛕ⱕⴙ嗾⁕㳠ᣵ⑕⇵㱕㐦ㄩ⒍婕ⷴ 㵅↾㢕⸉㇕⾵⌹⊕㲏塭嵕⒖⭕㦨㋫坕⊆ὕ➐໒ࣕ⣵ⓕ㯵㈴໕⿵⅘૕⯵㑕ⷒድ㻕◵⊕⮕⤕㉴り㿵
... [46057 more characters cut, run the example to see the whole response]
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
{"type":"response-file-analysis","format":"json","id":"1","results":{"parse":{"files":[{"parsed":"[1,1,1,6,7,0,\"expr\",false,\"x <- 1\"],[1,1,1,1,1,3,\"SYMBOL\",true,\"x\"],[1,1,1,1,3,7,\"expr\",false,\"x\"],[1,3,1,4,2,7,\"LEFT_ASSIGN\",true,\"<-\"],[1,6,1,6,4,5,\"NUM_CONST\",true,\"1\"],[1,6,1,6,5,7,\"expr\",false,\"1\"],[2,1,2,5,16,0,\"expr\",false,\"x + 1\"],[2,1,2,1,10,12,\"SYMBOL\",true,\"x\"],[2,1,2,1,12,16,\"expr\",false,\"x\"],[2,3,2,3,11,16,\"'+'\",true,\"+\"],[2,5,2,5,13,14,\"NUM_CONST\",true,\"1\"],[2,5,2,5,14,16,\"expr\",false,\"1\"]","filePath":"/tmp/tmp-3233343-Ob0xpA6OQ7JQ-.R"}],".meta":{}},"normalize":{"ast":{"type":"RProject","files":[{"root":{"type":"RExpressionList","children":[{"type":"RBinaryOp","location":[1,3,1,4],"lhs":{"type":"RSymbol","location":[1,1,1,1],"content":"x","lexeme":"x","info":{"fullRange":[1,1,1,1],"adToks":[],"id":0,"parent":2,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-3233343-Ob0xpA6OQ7JQ-.R"}},"rhs":{"location":[1,6,1,6],"lexeme":"1","info":{"fullRange":[1,6,1,6],"adToks":[],"id":1,"parent":2,"role":"bin-r","index":1,"nest":0,"file":"/tmp/tmp-3233343-Ob0xpA6OQ7JQ-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,1,1,6],"adToks":[],"id":2,"parent":6,"nest":0,"file":"/tmp/tmp-3233343-Ob0xpA6OQ7JQ-.R","index":0,"role":"el-c"}},{"type":"RBinaryOp","location":[2,3,2,3],"lhs":{"type":"RSymbol","location":[2,1,2,1],"content":"x","lexeme":"x","info":{"fullRange":[2,1,2,1],"adToks":[],"id":3,"parent":5,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-3233343-Ob0xpA6OQ7JQ-.R"}},"rhs":{"location":[2,5,2,5],"lexeme":"1","info":{"fullRange":[2,5,2,5],"adToks":[],"id":4,"parent":5,"role":"bin-r","index":1,"nest":0,"file":"/tmp/tmp-3233343-Ob0xpA6OQ7JQ-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"operator":"+","lexeme":"+","info":{"fullRange":[2,1,2,5],"adToks":[],"id":5,"parent":6,"nest":0,"file":"/tmp/tmp-3233343-Ob0xpA6OQ7JQ-.R","index":1,"role":"el-c"}}],"info":{"adToks":[],"id":6,"nest":0,"file":"/tmp/tmp-3233343-Ob0xpA6OQ7JQ-.R","role":"root","index":0}},"filePath":"/tmp/tmp-3233343-Ob0xpA6OQ7JQ-.R"}],"info":{"id":7}},".meta":{}},"dataflow":{"unknownReferences":[],"in":[{"nodeId":2,"name":"<-","type":2},{"nodeId":5,"name":"+","type":2}],"out":[{"nodeId":0,"name":"x","type":4,"definedAt":2,"value":[1]}],"environment":{"level":0,"current":{"id":1528,"parent":"<BuiltInEnvironment>","memory":[["x",[{"nodeId":0,"name":"x","type":4,"definedAt":2,"value":[1]}]],["#sink:output",[{"nodeId":5,"name":"#sink:output","type":4,"definedAt":5,"cds":[]}]]],"globalEnv":true}},"graph":{"rootVertices":[1,0,2,3,4,5],"vertexInformation":[[1,{"tag":"value","id":1}],[0,{"tag":"vdef","id":0,"source":[1]}],[2,{"tag":"fcall","id":2,"name":"<-","onlyBuiltin":true,"args":[{"nodeId":0,"type":32},{"nodeId":1,"type":32}],"origin":["builtin:assign"]}],[3,{"tag":"use","id":3}],[4,{"tag":"value","id":4}],[5,{"tag":"fcall","id":5,"name":"+","onlyBuiltin":true,"args":[{"nodeId":3,"type":32},{"nodeId":4,"type":32}],"origin":["builtin:d"]}]],"edgeInformation":[[2,[[1,{"types":65}],[0,{"types":72}],["built-in:<-",{"types":5}],[3,{"types":4096}]]],[1,[[0,{"types":4096}]]],[0,[[2,{"types":4098}],[1,{"types":2}]]],[5,[[3,{"types":65}],[4,{"types":65}],["built-in:+",{"types":5}]]],[3,[[0,{"types":1}],[4,{"types":4096}]]],[4,[[5,{"types":4096}]]]],"_unknownSideEffects":[],"_ambientAccess":[[5,{"reads":["#options","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}]]},"entryPoint":2,"cfgEntry":1,"exitPoints":[{"type":0,"nodeId":5}],"hooks":[],".meta":{}}}}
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
{"type":"response-slice","id":"2","results":{"slice":{"timesHitThreshold":0,"result":[3,0,2,1],"slicedFor":[3,3],"freeNames":[],".meta":{}},"reconstruct":{"code":"x <- 1\nx","files":[{"path":"/tmp/tmp-3233343-Ob0xpA6OQ7JQ-.R","code":"x <- 1\nx"}],"linesWithAutoSelected":0,".meta":{}}}}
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
{"type":"response-file-analysis","format":"json","id":"1","results":{"parse":{"files":[{"parsed":"[1,1,1,15,10,0,\"expr\",false,\"library(ggplot)\"],[1,1,1,7,1,3,\"SYMBOL_FUNCTION_CALL\",true,\"library\"],[1,1,1,7,3,10,\"expr\",false,\"library\"],[1,8,1,8,2,10,\"'('\",true,\"(\"],[1,9,1,14,4,6,\"SYMBOL\",true,\"ggplot\"],[1,9,1,14,6,10,\"expr\",false,\"ggplot\"],[1,15,1,15,5,10,\"')'\",true,\")\"],[2,1,2,14,23,0,\"expr\",false,\"library(dplyr)\"],[2,1,2,7,14,16,\"SYMBOL_FUNCTION_CALL\",true,\"library\"],[2,1,2,7,16,23,\"expr\",false,\"library\"],[2,8,2,8,15,23,\"'('\",true,\"(\"],[2,9,2,13,17,19,\"SYMBOL\",true,\"dplyr\"],[2,9,2,13,19,23,\"expr\",false,\"dplyr\"],[2,14,2,14,18,23,\"')'\",true,\")\"],[3,1,3,14,36,0,\"expr\",false,\"library(readr)\"],[3,1,3,7,27,29,\"SYMBOL_FUNCTION_CALL\",true,\"library\"],[3,1,3,7,29,36,\"expr\",false,\"library\"],[3,8,3,8,28,36,\"'('\",true,\"(\"],[3,9,3,13,30,32,\"SYMBOL\",true,\"readr\"],[3,9,3,13,32,36,\"expr\",false,\"readr\"],[3,14,3,14,31,36,\"')'\",true,\")\"],[5,1,5,25,42,-59,\"COMMENT\",true,\"# read data with read_csv\"],[6,1,6,28,59,0,\"expr\",false,\"data <- read_csv('data.csv')\"],[6,1,6,4,45,47,\"SYMBOL\",true,\"data\"],[6,1,6,4,47,59,\"expr\",false,\"data\"],[6,6,6,7,46,59,\"LEFT_ASSIGN\",true,\"<-\"],[6,9,6,28,57,59,\"expr\",false,\"read_csv('data.csv')\"],[6,9,6,16,48,50,\"SYMBOL_FUNCTION_CALL\",true,\"read_csv\"],[6,9,6,16,50,57,\"expr\",false,\"read_csv\"],[6,17,6,17,49,57,\"'('\",true,\"(\"],[6,18,6,27,51,53,\"STR_CONST\",true,\"'data.csv'\"],[6,18,6,27,53,57,\"expr\",false,\"'data.csv'\"],[6,28,6,28,52,57,\"')'\",true,\")\"],[7,1,7,30,76,0,\"expr\",false,\"data2 <- read_csv('data2.csv')\"],[7,1,7,5,62,64,\"SYMBOL\",true,\"data2\"],[7,1,7,5,64,76,\"expr\",false,\"data2\"],[7,7,7,8,63,76,\"LEFT_ASSIGN\",true,\"<-\"],[7,10,7,30,74,76,\"expr\",false,\"read_csv('data2.csv')\"],[7,10,7,17,65,67,\"SYMBOL_FUNCTION_CALL\",true,\"read_csv\"],[7,10,7,17,67,74,\"expr\",false,\"read_csv\"],[7,18,7,18,66,74,\"'('\",true,\"(\"],[7,19,7,29,68,70,\"STR_CONST\",true,\"'data2.csv'\"],[7,19,7,29,70,74,\"expr\",false,\"'data2.csv'\"],[7,30,7,30,69,74,\"')'\",true,\")\"],[9,1,9,17,98,0,\"expr\",false,\"m <- mean(data$x)\"],[9,1,9,1,81,83,\"SYMBOL\",true,\"m\"],[9,1,9,1,83,98,\"expr\",false,\"m\"],[9,3,9,4,82,98,\"LEFT_ASSIGN\",true,\"<-\"],[9,6,9,17,96,98,\"expr\",false,\"mean(data$x)\"],[9,6,9,9,84,86,\"SYMBOL_FUNCTION_CALL\",true,\"mean\"],[9,6,9,9,86,96,\"expr\",false,\"mean\"],[9,10,9,10,85,96,\"'('\",true,\"(\"],[9,11,9,16,91,96,\"expr\",false,\"data$x\"],[9,11,9,14,87,89,\"SYMBOL\",true,\"data\"],[9,11,9,14,89,91,\"expr\",false,\"data\"],[9,15,9,15,88,91,\"'$'\",true,\"$\"],[9,16,9,16,90,91,\"SYMBOL\",true,\"x\"],[9,17,9,17,92,96,\"')'\",true,\")\"],[10,1,10,8,110,0,\"expr\",false,\"print(m)\"],[10,1,10,5,101,103,\"SYMBOL_FUNCTION_CALL\",true,\"print\"],[10,1,10,5,103,110,\"expr\",false,\"print\"],[10,6,10,6,102,110,\"'('\",true,\"(\"],[10,7,10,7,104,106,\"SYMBOL\",true,\"m\"],[10,7,10,7,106,110,\"expr\",false,\"m\"],[10,8,10,8,105,110,\"')'\",true,\")\"],[12,1,14,20,158,0,\"expr\",false,\"data %>%\\n\\tggplot(aes(x = x, y = y)) +\\n\\tgeom_point()\"],[12,1,13,33,149,158,\"expr\",false,\"data %>%\\n\\tggplot(aes(x = x, y = y))\"],[12,1,12,4,116,118,\"SYMBOL\",true,\"data\"],[12,1,12,4,118,149,\"expr\",false,\"data\"],[12,6,12,8,117,149,\"SPECIAL\",true,\"%>%\"],[13,9,13,33,147,149,\"expr\",false,\"ggplot(aes(x = x, y = y))\"],[13,9,13,14,120,122,\"SYMBOL_FUNCTION_CALL\",true,\"ggplot\"],[13,9,13,14,122,147,\"expr\",false,\"ggplot\"],[13,15,13,15,121,147,\"'('\",true,\"(\"],[13,16,13,32,142,147,\"expr\",false,\"aes(x = x, y = y)\"],[13,16,13,18,123,125,\"SYMBOL_FUNCTION_CALL\",true,\"aes\"],[13,16,13,18,125,142,\"expr\",false,\"aes\"],[13,19,13,19,124,142,\"'('\",true,\"(\"],[13,20,13,20,126,142,\"SYMBOL_SUB\",true,\"x\"],[13,22,13,22,127,142,\"EQ_SUB\",true,\"=\"],[13,24,13,24,128,130,\"SYMBOL\",true,\"x\"],[13,24,13,24,130,142,\"expr\",false,\"x\"],[13,25,13,25,129,142,\"','\",true,\",\"],[13,27,13,27,134,142,\"SYMBOL_SUB\",true,\"y\"],[13,29,13,29,135,142,\"EQ_SUB\",true,\"=\"],[13,31,13,31,136,138,\"SYMBOL\",true,\"y\"],[13,31,13,31,138,142,\"expr\",false,\"y\"],[13,32,13,32,137,142,\"')'\",true,\")\"],[13,33,13,33,143,147,\"')'\",true,\")\"],[13,35,13,35,148,158,\"'+'\",true,\"+\"],[14,9,14,20,156,158,\"expr\",false,\"geom_point()\"],[14,9,14,18,151,153,\"SYMBOL_FUNCTION_CALL\",true,\"geom_point\"],[14,9,14,18,153,156,\"expr\",false,\"geom_point\"],[14,19,14,19,152,156,\"'('\",true,\"(\"],[14,20,14,20,154,156,\"')'\",true,\")\"],[16,1,16,22,184,0,\"expr\",false,\"plot(data2$x, data2$y)\"],[16,1,16,4,163,165,\"SYMBOL_FUNCTION_CALL\",true,\"plot\"],[16,1,16,4,165,184,\"expr\",false,\"plot\"],[16,5,16,5,164,184,\"'('\",true,\"(\"],[16,6,16,12,170,184,\"expr\",false,\"data2$x\"],[16,6,16,10,166,168,\"SYMBOL\",true,\"data2\"],[16,6,16,10,168,170,\"expr\",false,\"data2\"],[16,11,16,11,167,170,\"'$'\",true,\"$\"],[16,12,16,12,169,170,\"SYMBOL\",true,\"x\"],[16,13,16,13,171,184,\"','\",true,\",\"],[16,15,16,21,179,184,\"expr\",false,\"data2$y\"],[16,15,16,19,175,177,\"SYMBOL\",true,\"data2\"],[16,15,16,19,177,179,\"expr\",false,\"data2\"],[16,20,16,20,176,179,\"'$'\",true,\"$\"],[16,21,16,21,178,179,\"SYMBOL\",true,\"y\"],[16,22,16,22,180,184,\"')'\",true,\")\"],[17,1,17,24,209,0,\"expr\",false,\"points(data2$x, data2$y)\"],[17,1,17,6,188,190,\"SYMBOL_FUNCTION_CALL\",true,\"points\"],[17,1,17,6,190,209,\"expr\",false,\"points\"],[17,7,17,7,189,209,\"'('\",true,\"(\"],[17,8,17,14,195,209,\"expr\",false,\"data2$x\"],[17,8,17,12,191,193,\"SYMBOL\",true,\"data2\"],[17,8,17,12,193,195,\"expr\",false,\"data2\"],[17,13,17,13,192,195,\"'$'\",true,\"$\"],[17,14,17,14,194,195,\"SYMBOL\",true,\"x\"],[17,15,17,15,196,209,\"','\",true,\",\"],[17,17,17,23,204,209,\"expr\",false,\"data2$y\"],[17,17,17,21,200,202,\"SYMBOL\",true,\"data2\"],[17,17,17,21,202,204,\"expr\",false,\"data2\"],[17,22,17,22,201,204,\"'$'\",true,\"$\"],[17,23,17,23,203,204,\"SYMBOL\",true,\"y\"],[17,24,17,24,205,209,\"')'\",true,\")\"],[19,1,19,20,235,0,\"expr\",false,\"print(mean(data2$k))\"],[19,1,19,5,215,217,\"SYMBOL_FUNCTION_CALL\",true,\"print\"],[19,1,19,5,217,235,\"expr\",false,\"print\"],[19,6,19,6,216,235,\"'('\",true,\"(\"],[19,7,19,19,230,235,\"expr\",false,\"mean(data2$k)\"],[19,7,19,10,218,220,\"SYMBOL_FUNCTION_CALL\",true,\"mean\"],[19,7,19,10,220,230,\"expr\",false,\"mean\"],[19,11,19,11,219,230,\"'('\",true,\"(\"],[19,12,19,18,225,230,\"expr\",false,\"data2$k\"],[19,12,19,16,221,223,\"SYMBOL\",true,\"data2\"],[19,12,19,16,223,225,\"expr\",false,\"data2\"],[19,17,19,17,222,225,\"'$'\",true,\"$\"],[19,18,19,18,224,225,\"SYMBOL\",true,\"k\"],[19,19,19,19,226,230,\"')'\",true,\")\"],[19,20,19,20,231,235,\"')'\",true,\")\"]","filePath":"/tmp/tmp-3233343-Db9AnCtIxmBY-.R"}],".meta":{}},"normalize":{"ast":{"type":"RProject","files":[{"root":{"type":"RExpressionList","children":[{"type":"RFunctionCall","named":true,"location":[1,1,1,7],"lexeme":"library","functionName":{"type":"RSymbol","location":[1,1,1,7],"content":"library","lexeme":"library","info":{"fullRange":[1,1,1,15],"adToks":[],"id":0,"parent":3,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-3233343-Db9AnCtIxmBY-.R"}},"arguments":[{"type":"RArgument","location":[1,9,1,14],"lexeme":"ggplot","value":{"type":"RSymbol","location":[1,9,1,14],"content":"ggplot","lexeme":"ggplot","info":{"fullRange":[1,9,1,14],"adToks":[],"id":1,"parent":2,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-3233343-Db9AnCtIxmBY-.R"}},"info":{"fullRange":[1,9,1,14],"adToks":[],"id":2,"parent":3,"nest":0,"file":"/tmp/tmp-3233343-Db9AnCtIxmBY-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[1,1,1,15],"adToks":[],"id":3,"parent":90,"nest":0,"file":"/tmp/tmp-3233343-Db9AnCtIxmBY-.R","index":0,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[2,1,2,7],"lexeme":"library","functionName":{"type":"RSymbol","location":[2,1,2,7],"content":"library","lexeme":"library","info":{"fullRange":[2,1,2,14],"adToks":[],"id":4,"parent":7,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-3233343-Db9AnCtIxmBY-.R"}},"arguments":[{"type":"RArgument","location":[2,9,2,13],"lexeme":"dplyr","value":{"type":"RSymbol","location":[2,9,2,13],"content":"dplyr","lexeme":"dplyr","info":{"fullRange":[2,9,2,13],"adToks":[],"id":5,"parent":6,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-3233343-Db9AnCtIxmBY-.R"}},"info":{"fullRange":[2,9,2,13],"adToks":[],"id":6,"parent":7,"nest":0,"file":"/tmp/tmp-3233343-Db9AnCtIxmBY-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[2,1,2,14],"adToks":[],"id":7,"parent":90,"nest":0,"file":"/tmp/tmp-3233343-Db9AnCtIxmBY-.R","index":1,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[3,1,3,7],"lexeme":"library","functionName":{"type":"RSymbol","location":[3,1,3,7],"content":"library","lexeme":"library","info":{"fullRange":[3,1,3,14],"adToks":[],"id":8,"parent":11,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-3233343-Db9AnCtIxmBY-.R"}},"arguments":[{"type":"RArgument","location":[3,9,3,13],"lexeme":"readr","value":{"type":"RSymbol","location":[3,9,3,13],"content":"readr","lexeme":"readr","info":{"fullRange":[3,9,3,13],"adToks":[],"id":9,"parent":10,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-3233343-Db9AnCtIxmBY-.R"}},"info":{"fullRange":[3,9,3,13],"adToks":[],"id":10,"parent":11,"nest":0,"file":"/tmp/tmp-3233343-Db9AnCtIxmBY-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[3,1,3,14],"adToks":[],"id":11,"parent":90,"nest":0,"file":"/tmp/tmp-3233343-Db9AnCtIxmBY-.R","index":2,"role":"el-c"}},{"type":"RBinaryOp","location":[6,6,6,7],"lhs":{"type":"RSymbol","location":[6,1,6,4],"content":"data","lexeme":"data","info":{"fullRange":[6,1,6,4],"adToks":[],"id":12,"parent":17,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-3233343-Db9AnCtIxmBY-.R"}},"rhs":{"type":"RFunctionCall","named":true,"location":[6,9,6,16],"lexeme":"read_csv","functionName":{"type":"RSymbol","location":[6,9,6,16],"content":"read_csv","lexeme":"read_csv","info":{"fullRange":[6,9,6,28],"adToks":[],"id":13,"parent":16,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-3233343-Db9AnCtIxmBY-.R"}},"arguments":[{"type":"RArgument","location":[6,18,6,27],"lexeme":"'data.csv'","value":{"type":"RString","location":[6,18,6,27],"content":{"str":"data.csv","quotes":"'"},"lexeme":"'data.csv'","info":{"fullRange":[6,18,6,27],"adToks":[],"id":14,"parent":15,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-3233343-Db9AnCtIxmBY-.R"}},"info":{"fullRange":[6,18,6,27],"adToks":[],"id":15,"parent":16,"nest":0,"file":"/tmp/tmp-3233343-Db9AnCtIxmBY-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[6,9,6,28],"adToks":[],"id":16,"parent":17,"nest":0,"file":"/tmp/tmp-3233343-Db9AnCtIxmBY-.R","index":1,"role":"bin-r"}},"operator":"<-","lexeme":"<-","info":{"fullRange":[6,1,6,28],"adToks":[{"type":"RComment","location":[5,1,5,25],"lexeme":"# read data with read_csv","info":{"fullRange":[6,1,6,28],"adToks":[]}}],"id":17,"parent":90,"nest":0,"file":"/tmp/tmp-3233343-Db9AnCtIxmBY-.R","index":3,"role":"el-c"}},{"type":"RBinaryOp","location":[7,7,7,8],"lhs":{"type":"RSymbol","location":[7,1,7,5],"content":"data2","lexeme":"data2","info":{"fullRange":[7,1,7,5],"adToks":[],"id":18,"parent":23,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-3233343-Db9AnCtIxmBY-.R"}},"rhs":{"type":"RFunctionCall","named":true,"location":[7,10,7,17],"lexeme":"read_csv","functionName":{"type":"RSymbol","location":[7,10,7,17],"content":"read_csv","lexeme":"read_csv","info":{"fullRange":[7,10,7,30],"adToks":[],"id":19,"parent":22,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-3233343-Db9AnCtIxmBY-.R"}},"arguments":[{"type":"RArgument","location":[7,19,7,29],"lexeme":"'data2.csv'","value":{"type":"RString","location":[7,19,7,29],"content":{"str":"data2.csv","quotes":"'"},"lexeme":"'data2.csv'","info":{"fullRange":[7,19,7,29],"adToks":[],"id":20,"parent":21,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-3233343-Db9AnCtIxmBY-.R"}},"info":{"fullRange":[7,19,7,29],"adToks":[],"id":21,"parent":22,"nest":0,"file":"/tmp/tmp-3233343-Db9AnCtIxmBY-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[7,10,7,30],"adToks":[],"id":22,"parent":23,"nest":0,"file":"/tmp/tmp-3233343-Db9AnCtIxmBY-.R","index":1,"role":"bin-r"}},"operator":"<-","lexeme":"<-","info":{"fullRange":[7,1,7,30],"adToks":[],"id":23,"parent":90,"nest":0,"file":"/tmp/tmp-3233343-Db9AnCtIxmBY-.R","index":4,"role":"el-c"}},{"type":"RBinaryOp","location":[9,3,9,4],"lhs":{"type":"RSymbol","location":[9,1,9,1],"content":"m","lexeme":"m","info":{"fullRange":[9,1,9,1],"adToks":[],"id":24,"parent":32,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-3233343-Db9AnCtIxmBY-.R"}},"rhs":{"type":"RFunctionCall","named":true,"location":[9,6,9,9],"lexeme":"mean","functionName":{"type":"RSymbol","location":[9,6,9,9],"content":"mean","lexeme":"mean","info":{"fullRange":[9,6,9,17],"adToks":[],"id":25,"parent":31,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-3233343-Db9AnCtIxmBY-.R"}},"arguments":[{"type":"RArgument","location":[9,11,9,16],"lexeme":"data$x","value":{"type":"RAccess","location":[9,15,9,15],"lexeme":"$","accessed":{"type":"RSymbol","location":[9,11,9,14],"content":"data","lexeme":"data","info":{"fullRange":[9,11,9,14],"adToks":[],"id":26,"parent":29,"role":"acc","index":0,"nest":0,"file":"/tmp/tmp-3233343-Db9AnCtIxmBY-.R"}},"operator":"$","access":[{"type":"RArgument","location":[9,16,9,16],"lexeme":"x","value":{"type":"RSymbol","location":[9,16,9,16],"content":"x","lexeme":"x","info":{"fullRange":[9,16,9,16],"adToks":[],"id":27,"parent":28,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-3233343-Db9AnCtIxmBY-.R"}},"info":{"fullRange":[9,16,9,16],"adToks":[],"id":28,"parent":29,"nest":0,"file":"/tmp/tmp-3233343-Db9AnCtIxmBY-.R","index":1,"role":"idx-acc"}}],"info":{"fullRange":[9,11,9,16],"adToks":[],"id":29,"parent":30,"nest":0,"file":"/tmp/tmp-3233343-Db9AnCtIxmBY-.R","index":0,"role":"arg-v"}},"info":{"fullRange":[9,11,9,16],"adToks":[],"id":30,"parent":31,"nest":0,"file":"/tmp/tmp-3233343-Db9AnCtIxmBY-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[9,6,9,17],"adToks":[],"id":31,"parent":32,"nest":0,"file":"/tmp/tmp-3233343-Db9AnCtIxmBY-.R","index":1,"role":"bin-r"}},"operator":"<-","lexeme":"<-","info":{"fullRange":[9,1,9,17],"adToks":[],"id":32,"parent":90,"nest":0,"file":"/tmp/tmp-3233343-Db9AnCtIxmBY-.R","index":5,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[10,1,10,5],"lexeme":"print","functionName":{"type":"RSymbol","location":[10,1,10,5],"content":"print","lexeme":"print","info":{"fullRange":[10,1,10,8],"adToks":[],"id":33,"parent":36,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-3233343-Db9AnCtIxmBY-.R"}},"arguments":[{"type":"RArgument","location":[10,7,10,7],"lexeme":"m","value":{"type":"RSymbol","location":[10,7,10,7],"content":"m","lexeme":"m","info":{"fullRange":[10,7,10,7],"adToks":[],"id":34,"parent":35,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-3233343-Db9AnCtIxmBY-.R"}},"info":{"fullRange":[10,7,10,7],"adToks":[],"id":35,"parent":36,"nest":0,"file":"/tmp/tmp-3233343-Db9AnCtIxmBY-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[10,1,10,8],"adToks":[],"id":36,"parent":90,"nest":0,"file":"/tmp/tmp-3233343-Db9AnCtIxmBY-.R","index":6,"role":"el-c"}},{"type":"RBinaryOp","location":[13,35,13,35],"lhs":{"type":"RFunctionCall","named":true,"infixSpecial":true,"lexeme":"data %>%\n\tggplot(aes(x = x, y = y))","location":[12,6,12,8],"functionName":{"type":"RSymbol","location":[12,6,12,8],"lexeme":"%>%","content":"%>%","info":{"id":37,"parent":52,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-3233343-Db9AnCtIxmBY-.R"}},"arguments":[{"type":"RArgument","location":[12,1,12,4],"value":{"type":"RSymbol","location":[12,1,12,4],"content":"data","lexeme":"data","info":{"fullRange":[12,1,12,4],"adToks":[],"id":38,"parent":39,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-3233343-Db9AnCtIxmBY-.R"}},"lexeme":"data","info":{"id":39,"parent":52,"nest":0,"file":"/tmp/tmp-3233343-Db9AnCtIxmBY-.R","index":1,"role":"call-arg"}},{"type":"RArgument","location":[13,9,13,14],"value":{"type":"RFunctionCall","named":true,"location":[13,9,13,14],"lexeme":"ggplot","functionName":{"type":"RSymbol","location":[13,9,13,14],"content":"ggplot","lexeme":"ggplot","info":{"fullRange":[13,9,13,33],"adToks":[],"id":40,"parent":50,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-3233343-Db9AnCtIxmBY-.R"}},"arguments":[{"type":"RArgument","location":[13,16,13,32],"lexeme":"aes(x = x, y = y)","value":{"type":"RFunctionCall","named":true,"location":[13,16,13,18],"lexeme":"aes","functionName":{"type":"RSymbol","location":[13,16,13,18],"content":"aes","lexeme":"aes","info":{"fullRange":[13,16,13,32],"adToks":[],"id":41,"parent":48,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-3233343-Db9AnCtIxmBY-.R"}},"arguments":[{"type":"RArgument","location":[13,20,13,20],"lexeme":"x","name":{"type":"RSymbol","location":[13,20,13,20],"content":"x","lexeme":"x","info":{"fullRange":[13,20,13,20],"adToks":[],"id":42,"parent":44,"role":"arg-n","index":0,"nest":0,"file":"/tmp/tmp-3233343-Db9AnCtIxmBY-.R"}},"value":{"type":"RSymbol","location":[13,24,13,24],"content":"x","lexeme":"x","info":{"fullRange":[13,24,13,24],"adToks":[],"id":43,"parent":44,"role":"arg-v","index":1,"nest":0,"file":"/tmp/tmp-3233343-Db9AnCtIxmBY-.R"}},"info":{"fullRange":[13,20,13,20],"adToks":[],"id":44,"parent":48,"nest":0,"file":"/tmp/tmp-3233343-Db9AnCtIxmBY-.R","index":1,"role":"call-arg"}},{"type":"RArgument","location":[13,27,13,27],"lexeme":"y","name":{"type":"RSymbol","location":[13,27,13,27],"content":"y","lexeme":"y","info":{"fullRange":[13,27,13,27],"adToks":[],"id":45,"parent":47,"role":"arg-n","index":0,"nest":0,"file":"/tmp/tmp-3233343-Db9AnCtIxmBY-.R"}},"value":{"type":"RSymbol","location":[13,31,13,31],"content":"y","lexeme":"y","info":{"fullRange":[13,31,13,31],"adToks":[],"id":46,"parent":47,"role":"arg-v","index":1,"nest":0,"file":"/tmp/tmp-3233343-Db9AnCtIxmBY-.R"}},"info":{"fullRange":[13,27,13,27],"adToks":[],"id":47,"parent":48,"nest":0,"file":"/tmp/tmp-3233343-Db9AnCtIxmBY-.R","index":2,"role":"call-arg"}}],"info":{"fullRange":[13,16,13,32],"adToks":[],"id":48,"parent":49,"nest":0,"file":"/tmp/tmp-3233343-Db9AnCtIxmBY-.R","index":0,"role":"arg-v"}},"info":{"fullRange":[13,16,13,32],"adToks":[],"id":49,"parent":50,"nest":0,"file":"/tmp/tmp-3233343-Db9AnCtIxmBY-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[13,9,13,33],"adToks":[],"id":50,"parent":51,"nest":0,"file":"/tmp/tmp-3233343-Db9AnCtIxmBY-.R","index":0,"role":"arg-v"}},"lexeme":"ggplot","info":{"id":51,"parent":52,"nest":0,"file":"/tmp/tmp-3233343-Db9AnCtIxmBY-.R","index":2,"role":"call-arg"}}],"info":{"adToks":[],"id":52,"parent":55,"nest":0,"file":"/tmp/tmp-3233343-Db9AnCtIxmBY-.R","role":"bin-l"}},"rhs":{"type":"RFunctionCall","named":true,"location":[14,9,14,18],"lexeme":"geom_point","functionName":{"type":"RSymbol","location":[14,9,14,18],"content":"geom_point","lexeme":"geom_point","info":{"fullRange":[14,9,14,20],"adToks":[],"id":53,"parent":54,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-3233343-Db9AnCtIxmBY-.R"}},"arguments":[],"info":{"fullRange":[14,9,14,20],"adToks":[],"id":54,"parent":55,"nest":0,"file":"/tmp/tmp-3233343-Db9AnCtIxmBY-.R","index":1,"role":"bin-r"}},"operator":"+","lexeme":"+","info":{"fullRange":[12,1,14,20],"adToks":[],"id":55,"parent":90,"nest":0,"file":"/tmp/tmp-3233343-Db9AnCtIxmBY-.R","index":7,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[16,1,16,4],"lexeme":"plot","functionName":{"type":"RSymbol","location":[16,1,16,4],"content":"plot","lexeme":"plot","info":{"fullRange":[16,1,16,22],"adToks":[],"id":56,"parent":67,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-3233343-Db9AnCtIxmBY-.R"}},"arguments":[{"type":"RArgument","location":[16,6,16,12],"lexeme":"data2$x","value":{"type":"RAccess","location":[16,11,16,11],"lexeme":"$","accessed":{"t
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
