_<span title="an overview of flowR's interface">Generated</span> from '[wiki-interface.ts](https://github.com/flowr-analysis/flowr/tree/main/src/documentation/wiki-interface.ts "src/documentation/wiki-interface.ts")' on 2026-12-20, 09:44:04 UTC (v2.17.23, R v4.6.2), do not edit directly._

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
| **<span title="Description (Repl Command): Inspect and extend the signature database: `query` (identical to :query @signature), `info <name>` for where a function comes from (identical to :query @function-info), `add <path>` to mount another database/source, `download` to fetch the full-history database. (aliases: :sig)">:signature</span>** | Inspect and extend the signature database: `query` (identical to :query @signature), `info <name>` for where a function comes from (identical to :query @function-info), `add <path>` to mount another database/source, `download` to fetch the full-history database. (alias: **:<span title="Alias of ':signature'. Inspect and extend the signature database: `query` (identical to :query @signature), `info <name>` for where a function comes from (identical to :query @function-info), `add <path>` to mount another database/source, `download` to fetch the full-history database.">sig</span>**) |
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
Query: absint (8 ms)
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
Query: linter (15 ms)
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
<a href="https://github.com/flowr-analysis/flowr/tree/main/src/config.ts#L1062"><code><span title="Creates a new flowr config that has the updated values.">FlowrConfig::<b>amend</b></span></code></a>.
The schema below documents every option; the ones you most likely want are:

- <a href="https://github.com/flowr-analysis/flowr/wiki/Interface#configuring-flowr" title="Configuration Option (boolean): Whether source calls should be ignored, causing {@link processSourceCall}&#39;s behavior to be skipped.">ignoreSourceCalls</a>: ignore source calls when analyzing the code, i.e., ignore the inclusion of other files.
- <a href="https://github.com/flowr-analysis/flowr/wiki/Interface#configuring-flowr" title="Configuration Option (boolean): Whether load calls should be ignored, causing {@link processLoadCall}&#39;s behavior to be skipped.">ignoreLoadCalls</a>: ignore load calls when analyzing the code, i.e., ignore the loading of r-data files.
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
- <a href="https://github.com/flowr-analysis/flowr/wiki/Interface#configuring-flowr" title="Configuration Option (array): The default plugins to load when creating a new instance of FlowrAnalyzer">defaultPlugins</a> and <a href="https://github.com/flowr-analysis/flowr/wiki/Interface#configuring-flowr" title="Configuration Option (array): The plugins to load in REPL mode">repl.plugins</a>: the plugins to load for a new <a href="https://github.com/flowr-analysis/flowr/tree/main/src/project/flowr-analyzer.ts#L237"><code><span title="Central class for conducting analyses with FlowR. Use the FlowrAnalyzerBuilder to create a new instance. If you want the original pattern of creating a pipeline and running all steps, you can still do this with FlowrAnalyzer#runFull . To inspect the context of the analyzer, use FlowrAnalyzer#inspectContext (if you are a plugin and need to modify it, use FlowrAnalyzer#context instead).">FlowrAnalyzer</span></code></a> and in the REPL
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
        - **disabledRules** _Linting rule names excluded from the default rule set (a rule requested explicitly via a linter query still runs). Usually set per project kind via specializeConfig._ (array)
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

Nowadays, instances of the <a href="https://github.com/flowr-analysis/flowr/tree/main/src/project/flowr-analyzer.ts#L237"><code><span title="Central class for conducting analyses with FlowR. Use the FlowrAnalyzerBuilder to create a new instance. If you want the original pattern of creating a pipeline and running all steps, you can still do this with FlowrAnalyzer#runFull . To inspect the context of the analyzer, use FlowrAnalyzer#inspectContext (if you are a plugin and need to modify it, use FlowrAnalyzer#context instead).">FlowrAnalyzer</span></code></a> should be used as central frontend to get analysis results from _flowR_.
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

For more information, please have a look at the [Analyzer](https://github.com/flowr-analysis/flowr/wiki/Analyzer) wiki page, which explains how to construct and use the <a href="https://github.com/flowr-analysis/flowr/tree/main/src/project/flowr-analyzer.ts#L237"><code><span title="Central class for conducting analyses with FlowR. Use the FlowrAnalyzerBuilder to create a new instance. If you want the original pattern of creating a pipeline and running all steps, you can still do this with FlowrAnalyzer#runFull . To inspect the context of the analyzer, use FlowrAnalyzer#inspectContext (if you are a plugin and need to modify it, use FlowrAnalyzer#context instead).">FlowrAnalyzer</span></code></a> in more detail.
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
> make sure to call <code><a href="https://github.com/flowr-analysis/flowr/tree/main/src/r-bridge/shell.ts#L328"><span title="Close the current R session, makes the object effectively invalid (can no longer be reopened etc.)">RShell::<i>close</i></span></a>()</code> when you are done.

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
{"type":"response-file-analysis","format":"json","id":"1","results":{"parse":{"files":[{"parsed":"[1,1,1,6,7,0,\"expr\",false,\"x <- 1\"],[1,1,1,1,1,3,\"SYMBOL\",true,\"x\"],[1,1,1,1,3,7,\"expr\",false,\"x\"],[1,3,1,4,2,7,\"LEFT_ASSIGN\",true,\"<-\"],[1,6,1,6,4,5,\"NUM_CONST\",true,\"1\"],[1,6,1,6,5,7,\"expr\",false,\"1\"],[2,1,2,5,16,0,\"expr\",false,\"x + 1\"],[2,1,2,1,10,12,\"SYMBOL\",true,\"x\"],[2,1,2,1,12,16,\"expr\",false,\"x\"],[2,3,2,3,11,16,\"'+'\",true,\"+\"],[2,5,2,5,13,14,\"NUM_CONST\",true,\"1\"],[2,5,2,5,14,16,\"expr\",false,\"1\"]","filePath":"/tmp/tmp-3335384-drl0RZ50vy8P-.R"}],".meta":{}},"normalize":{"ast":{"type":"RProject","files":[{"root":{"type":"RExpressionList","children":[{"type":"RBinaryOp","location":[1,3,1,4],"lhs":{"type":"RSymbol","location":[1,1,1,1],"content":"x","lexeme":"x","info":{"fullRange":[1,1,1,1],"adToks":[],"id":0,"parent":2,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-3335384-drl0RZ50vy8P-.R"}},"rhs":{"location":[1,6,1,6],"lexeme":"1","info":{"fullRange":[1,6,1,6],"adToks":[],"id":1,"parent":2,"role":"bin-r","index":1,"nest":0,"file":"/tmp/tmp-3335384-drl0RZ50vy8P-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,1,1,6],"adToks":[],"id":2,"parent":6,"nest":0,"file":"/tmp/tmp-3335384-drl0RZ50vy8P-.R","index":0,"role":"el-c"}},{"type":"RBinaryOp","location":[2,3,2,3],"lhs":{"type":"RSymbol","location":[2,1,2,1],"content":"x","lexeme":"x","info":{"fullRange":[2,1,2,1],"adToks":[],"id":3,"parent":5,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-3335384-drl0RZ50vy8P-.R"}},"rhs":{"location":[2,5,2,5],"lexeme":"1","info":{"fullRange":[2,5,2,5],"adToks":[],"id":4,"parent":5,"role":"bin-r","index":1,"nest":0,"file":"/tmp/tmp-3335384-drl0RZ50vy8P-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"operator":"+","lexeme":"+","info":{"fullRange":[2,1,2,5],"adToks":[],"id":5,"parent":6,"nest":0,"file":"/tmp/tmp-3335384-drl0RZ50vy8P-.R","index":1,"role":"el-c"}}],"info":{"adToks":[],"id":6,"nest":0,"file":"/tmp/tmp-3335384-drl0RZ50vy8P-.R","role":"root","index":0}},"filePath":"/tmp/tmp-3335384-drl0RZ50vy8P-.R"}],"info":{"id":7}},".meta":{}},"dataflow":{"unknownReferences":[],"in":[{"nodeId":2,"name":"<-","type":2},{"nodeId":5,"name":"+","type":2}],"out":[{"nodeId":0,"name":"x","type":4,"definedAt":2,"value":[1]}],"environment":{"level":0,"current":{"id":30,"parent":"<BuiltInEnvironment>","memory":[["x",[{"nodeId":0,"name":"x","type":4,"definedAt":2,"value":[1]}]],["#sink:output",[{"nodeId":5,"name":"#sink:output","type":4,"definedAt":5,"cds":[]}]]],"globalEnv":true}},"graph":{"rootVertices":[1,0,2,3,4,5],"vertexInformation":[[1,{"tag":"value","id":1}],[0,{"tag":"vdef","id":0,"source":[1]}],[2,{"tag":"fcall","id":2,"name":"<-","onlyBuiltin":true,"args":[{"nodeId":0,"type":32},{"nodeId":1,"type":32}],"origin":["builtin:assign"]}],[3,{"tag":"use","id":3}],[4,{"tag":"value","id":4}],[5,{"tag":"fcall","id":5,"name":"+","onlyBuiltin":true,"args":[{"nodeId":3,"type":32},{"nodeId":4,"type":32}],"origin":["builtin:d"]}]],"edgeInformation":[[2,[[1,{"types":65}],[0,{"types":72}],["built-in:<-",{"types":5}],[3,{"types":4096}]]],[1,[[0,{"types":4096}]]],[0,[[2,{"types":4098}],[1,{"types":2}]]],[5,[[3,{"types":65}],[4,{"types":65}],["built-in:+",{"types":5}]]],[3,[[0,{"types":1}],[4,{"types":4096}]]],[4,[[5,{"types":4096}]]]],"_unknownSideEffects":[],"_ambientAccess":[[5,{"reads":["#options","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}]]},"entryPoint":2,"cfgEntry":1,"exitPoints":[{"type":0,"nodeId":5}],"hooks":[],".meta":{}}}}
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
{"id":"1","type":"error","fatal":false,"reason":"Error while analyzing file sample.R: GuardError: unable to parse R code (see the log for more information) for request {\"request\":\"text\",\"content\":\"x <-\"}}\n Report a Bug: https://github.com/flowr-analysis/flowr/issues/new?body=%3C!%2D%2D%20Please%20describe%20your%20issue%20in%20more%20detail%20below!%20%2D%2D%3E%0A%0A%0A%3C!%2D%2D%20Automatically%20generated%20issue%20metadata%2C%20please%20do%20not%20edit%20or%20delete%20content%20below%20this%20line%20%2D%2D%3E%0A%2D%2D%2D%0A%0AflowR%20version%3A%202.17.23%0Anode%20version%3A%20v26.13.1%0Anode%20arch%3A%20x64%0Anode%20platform%3A%20linux%0Amessage%3A%20%60unable%20to%20parse%20R%20code%20%28see%20the%20log%20for%20more%20information%29%20for%20request%20%7B%22request%22%3A%22text%22%2C%22content%22%3A%22x%20%3C%2D%22%7D%7D%60%0Astack%20trace%3A%0A%60%60%60%0A%20%20%20%20at%20guard%20%28%3C%3E%2Fsrc%2Futil%2Fassert.ts%3A125%3A9%29%0A%20%20%20%20at%20guardRetrievedOutput%20%28%3C%3E%2Fsrc%2Fr%2Dbridge%2Fretriever.ts%3A137%3A7%29%0A%20%20%20%20at%20%2Fhome%2Fostwind%2Fgit%2Fphd%2Fflowr%2Dfield%2Fflowr%2Fsrc%2Fr%2Dbridge%2Fretriever.ts%3A106%3A4%0A%20%20%20%20at%20processTicksAndRejections%20%28node%3Ainternal%2Fprocess%2Ftask_queues%3A104%3A5%29%0A%20%20%20%20at%20async%20Object.parseRequests%20%5Bas%20processor%5D%20%28%3C%3E%2Fsrc%2Fr%2Dbridge%2Fparser.ts%3A112%3A19%29%0A%20%20%20%20at%20async%20PipelineExecutor.nextStep%20%28%3C%3E%2Fsrc%2Fcore%2Fpipeline%2Dexecutor.ts%3A189%3A25%29%0A%20%20%20%20at%20async%20FlowrAnalyzerCache.stepTapeUntil%20%28%3C%3E%2Fsrc%2Fproject%2Fcache%2Fflowr%2Danalyzer%2Dcache.ts%3A131%3A4%29%0A%60%60%60%0A%0A%2D%2D%2D%0A%09"}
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
[visualization with mermaid](https://mermaid.live/view#base64:eyJjb2RlIjoiZmxvd2NoYXJ0IFREXG4gICAgbjAoW1wiYFJTeW1ib2wgKDApXG4qKnVua25vd24qKmBcIl0pXG4gICAgbjEoW1wiYFJOdW1iZXIgKDEpXG4qKjAqKmBcIl0pXG4gICAgbjIoW1wiYFJCaW5hcnlPcCAoMilcbioqdW5rbm93biAjNjI7IDAqKmBcIl0pXG4gICAgbjYoW1wiYFJOdW1iZXIgKDYpXG4qKjIqKmBcIl0pXG4gICAgbjUoW1wiYFJTeW1ib2wgKDUpXG4qKngqKmBcIl0pXG4gICAgbjdbXCJgUkJpbmFyeU9wICg3KVxuKip4ICM2MDsjNDU7IDIqKmBcIl1cbiAgICBuOChbXCJgUkV4cHJlc3Npb25MaXN0ICg4KWBcIl0pXG4gICAgbjEyKFtcImBSTnVtYmVyICgxMilcbioqNSoqYFwiXSlcbiAgICBuMTEoW1wiYFJTeW1ib2wgKDExKVxuKip4KipgXCJdKVxuICAgIG4xM1tcImBSQmluYXJ5T3AgKDEzKVxuKip4ICM2MDsjNDU7IDUqKmBcIl1cbiAgICBuMTQoW1wiYFJFeHByZXNzaW9uTGlzdCAoMTQpYFwiXSlcbiAgICBuMTVbXCJgUklmVGhlbkVsc2UgKDE1KVxuKippZih1bmtub3duICM2MjsgMCkgIzEyMzsgeCAjNjA7IzQ1OyAyICMxMjU7IGVsc2UgIzEyMzsgeCAjNjA7IzQ1OyA1ICMxMjU7KipgXCJdXG4gICAgbjE2KFtcImBSU3ltYm9sICgxNilcbioqaSoqYFwiXSlcbiAgICBuMTcoW1wiYFJOdW1iZXIgKDE3KVxuKioxKipgXCJdKVxuICAgIG4xOChbXCJgUlN5bWJvbCAoMTgpXG4qKngqKmBcIl0pXG4gICAgbjE5KFtcImBSQmluYXJ5T3AgKDE5KVxuKioxIzU4O3gqKmBcIl0pXG4gICAgbjIzKFtcImBSU3ltYm9sICgyMylcbioqeCoqYFwiXSlcbiAgICBuMjVbXCJgUkZ1bmN0aW9uQ2FsbCAoMjUpXG4qKnByaW50KHgpKipgXCJdXG4gICAgbjI3KFtcImBSU3ltYm9sICgyNylcbioqaSoqYFwiXSlcbiAgICBuMjlbXCJgUkZ1bmN0aW9uQ2FsbCAoMjkpXG4qKnByaW50KGkpKipgXCJdXG4gICAgbjMwKFtcImBSRXhwcmVzc2lvbkxpc3QgKDMwKWBcIl0pXG4gICAgbjMxW1wiYFJGb3JMb29wICgzMSlcbioqZm9yKGkgaW4gMSM1ODt4KSAjMTIzOyBwcmludCh4KTsgcHJpbnQoaSkgIzEyNTsqKmBcIl1cbiAgICBuMiAtLi0+fFwiYnJhbmNoIG9uIHVua25vd24gIzYyOyAwICgyKSBpZiBUXCJ8IG42XG4gICAgbjIgLS4tPnxcImJyYW5jaCBvbiB1bmtub3duICM2MjsgMCAoMikgaWYgRlwifCBuMTJcbiAgICBuMCAtLT58XCJmbG93cyB0b1wifCBuMVxuICAgIG4xIC0tPnxcImZsb3dzIHRvXCJ8IG4yXG4gICAgbjcgLS0+fFwiZmxvd3MgdG9cInwgbjhcbiAgICBuNiAtLT58XCJmbG93cyB0b1wifCBuNVxuICAgIG41IC0tPnxcImZsb3dzIHRvXCJ8IG43XG4gICAgbjggLS0+fFwiZmxvd3MgdG9cInwgbjE1XG4gICAgbjE1IC0tPnxcImZsb3dzIHRvXCJ8IG4xN1xuICAgIG4xMyAtLT58XCJmbG93cyB0b1wifCBuMTRcbiAgICBuMTIgLS0+fFwiZmxvd3MgdG9cInwgbjExXG4gICAgbjExIC0tPnxcImZsb3dzIHRvXCJ8IG4xM1xuICAgIG4xNCAtLT58XCJmbG93cyB0b1wifCBuMTVcbiAgICBuMTkgLS0+fFwiZmxvd3MgdG9cInwgbjE2XG4gICAgbjE4IC0tPnxcImZsb3dzIHRvXCJ8IG4xOVxuICAgIG4xNyAtLT58XCJmbG93cyB0b1wifCBuMThcbiAgICBuMjUgLS0+fFwiZmxvd3MgdG9cInwgbjI3XG4gICAgbjIzIC0tPnxcImZsb3dzIHRvXCJ8IG4yNVxuICAgIG4yOSAtLT58XCJmbG93cyB0b1wifCBuMzBcbiAgICBuMjcgLS0+fFwiZmxvd3MgdG9cInwgbjI5XG4gICAgbjMwIC0tPnxcImZsb3dzIHRvXCJ8IG4xNlxuICAgIG4xNiAtLi0+fFwiYnJhbmNoIG9uIGkgKDE2KSBpZiBUXCJ8IG4yM1xuICAgIG4xNiAtLi0+fFwiYnJhbmNoIG9uIGkgKDE2KSBpZiBGXCJ8IG4zMVxuICAgIHN0eWxlIG4wIHN0cm9rZTpjeWFuLHN0cm9rZS13aWR0aDo2LjVweDsgICAgc3R5bGUgbjMxIHN0cm9rZTpncmVlbixzdHJva2Utd2lkdGg6Ni41cHg7IiwibWVybWFpZCI6IntcImF1dG9TeW5jXCI6dHJ1ZX0ifQ==).
			
_As the code is pretty long, we inhibit pretty printing and syntax highlighting (JSON, hiding built-in):_

```text
{"type":"response-file-analysis","format":"json","id":"1","cfg":{"graph":{"roots":[0,1,2,6,5,7,8,12,11,13,14,15,16,17,18,19,23,25,27,29,30,31],"vtxInfos":[[0,[2,0]],[1,[2,1]],[2,[2,2]],[6,[2,6]],[5,[2,5]],[7,[1,7]],[8,[2,8]],[12,[2,12]],[11,[2,11]],[13,[1,13]],[14,[2,14]],[15,[1,15]],[16,[2,16]],[17,[2,17]],[18,[2,18]],[19,[2,19]],[23,[2,23]],[25,[1,25]],[27,[2,27]],[29,[1,29]],[30,[2,30]],[31,[1,31]]],"bbChildren":[],"edgeInfos":[[2,[[6,{"id":15,"when":true}],[12,{"id":15,"when":false}]]],[0,[[1,0]]],[1,[[2,0]]],[7,[[8,0]]],[6,[[5,0]]],[5,[[7,0]]],[8,[[15,0]]],[15,[[17,0]]],[13,[[14,0]]],[12,[[11,0]]],[11,[[13,0]]],[14,[[15,0]]],[19,[[16,0]]],[18,[[19,0]]],[17,[[18,0]]],[25,[[27,0]]],[23,[[25,0]]],[29,[[30,0]]],[27,[[29,0]]],[30,[[16,0]]],[16,[[23,{"id":31,"when":true}],[31,{"id":31,"when":false}]]]],"mayHaveBasicBlocks":false},"entryPoints":[0],"exitPoints":[31],"returns":[],"breaks":[],"nexts":[]},"results":{"parse":{"files":[{"parsed":"[1,1,1,42,38,0,\"expr\",false,\"if(unknown > 0) { x <- 2 } else { x <- 5 }\"],[1,1,1,2,1,38,\"IF\",true,\"if\"],[1,3,1,3,2,38,\"'('\",true,\"(\"],[1,4,1,14,9,38,\"expr\",false,\"unknown > 0\"],[1,4,1,10,3,5,\"SYMBOL\",true,\"unknown\"],[1,4,1,10,5,9,\"expr\",false,\"unknown\"],[1,12,1,12,4,9,\"GT\",true,\">\"],[1,14,1,14,6,7,\"NUM_CONST\",true,\"0\"],[1,14,1,14,7,9,\"expr\",false,\"0\"],[1,15,1,15,8,38,\"')'\",true,\")\"],[1,17,1,26,22,38,\"expr\",false,\"{ x <- 2 }\"],[1,17,1,17,12,22,\"'{'\",true,\"{\"],[1,19,1,24,19,22,\"expr\",false,\"x <- 2\"],[1,19,1,19,13,15,\"SYMBOL\",true,\"x\"],[1,19,1,19,15,19,\"expr\",false,\"x\"],[1,21,1,22,14,19,\"LEFT_ASSIGN\",true,\"<-\"],[1,24,1,24,16,17,\"NUM_CONST\",true,\"2\"],[1,24,1,24,17,19,\"expr\",false,\"2\"],[1,26,1,26,18,22,\"'}'\",true,\"}\"],[1,28,1,31,23,38,\"ELSE\",true,\"else\"],[1,33,1,42,35,38,\"expr\",false,\"{ x <- 5 }\"],[1,33,1,33,25,35,\"'{'\",true,\"{\"],[1,35,1,40,32,35,\"expr\",false,\"x <- 5\"],[1,35,1,35,26,28,\"SYMBOL\",true,\"x\"],[1,35,1,35,28,32,\"expr\",false,\"x\"],[1,37,1,38,27,32,\"LEFT_ASSIGN\",true,\"<-\"],[1,40,1,40,29,30,\"NUM_CONST\",true,\"5\"],[1,40,1,40,30,32,\"expr\",false,\"5\"],[1,42,1,42,31,35,\"'}'\",true,\"}\"],[2,1,2,36,84,0,\"expr\",false,\"for(i in 1:x) { print(x); print(i) }\"],[2,1,2,3,41,84,\"FOR\",true,\"for\"],[2,4,2,13,53,84,\"forcond\",false,\"(i in 1:x)\"],[2,4,2,4,42,53,\"'('\",true,\"(\"],[2,5,2,5,43,53,\"SYMBOL\",true,\"i\"],[2,7,2,8,44,53,\"IN\",true,\"in\"],[2,10,2,12,51,53,\"expr\",false,\"1:x\"],[2,10,2,10,45,46,\"NUM_CONST\",true,\"1\"],[2,10,2,10,46,51,\"expr\",false,\"1\"],[2,11,2,11,47,51,\"':'\",true,\":\"],[2,12,2,12,48,50,\"SYMBOL\",true,\"x\"],[2,12,2,12,50,51,\"expr\",false,\"x\"],[2,13,2,13,49,53,\"')'\",true,\")\"],[2,15,2,36,81,84,\"expr\",false,\"{ print(x); print(i) }\"],[2,15,2,15,54,81,\"'{'\",true,\"{\"],[2,17,2,24,64,81,\"expr\",false,\"print(x)\"],[2,17,2,21,55,57,\"SYMBOL_FUNCTION_CALL\",true,\"print\"],[2,17,2,21,57,64,\"expr\",false,\"print\"],[2,22,2,22,56,64,\"'('\",true,\"(\"],[2,23,2,23,58,60,\"SYMBOL\",true,\"x\"],[2,23,2,23,60,64,\"expr\",false,\"x\"],[2,24,2,24,59,64,\"')'\",true,\")\"],[2,25,2,25,65,81,\"';'\",true,\";\"],[2,27,2,34,77,81,\"expr\",false,\"print(i)\"],[2,27,2,31,68,70,\"SYMBOL_FUNCTION_CALL\",true,\"print\"],[2,27,2,31,70,77,\"expr\",false,\"print\"],[2,32,2,32,69,77,\"'('\",true,\"(\"],[2,33,2,33,71,73,\"SYMBOL\",true,\"i\"],[2,33,2,33,73,77,\"expr\",false,\"i\"],[2,34,2,34,72,77,\"')'\",true,\")\"],[2,36,2,36,78,81,\"'}'\",true,\"}\"]","filePath":"/tmp/tmp-3335384-Tjub7RJDcaPh-.R"}],".meta":{}},"normalize":{"ast":{"type":"RProject","files":[{"root":{"type":"RExpressionList","children":[{"type":"RIfThenElse","condition":{"type":"RBinaryOp","location":[1,12,1,12],"lhs":{"type":"RSymbol","location":[1,4,1,10],"content":"unknown","lexeme":"unknown","info":{"fullRange":[1,4,1,10],"adToks":[],"id":0,"parent":2,"role":"bin-l","index":0,"nest":1,"file":"/tmp/tmp-3335384-Tjub7RJDcaPh-.R"}},"rhs":{"location":[1,14,1,14],"lexeme":"0","info":{"fullRange":[1,14,1,14],"adToks":[],"id":1,"parent":2,"role":"bin-r","index":1,"nest":1,"file":"/tmp/tmp-3335384-Tjub7RJDcaPh-.R"},"type":"RNumber","content":{"num":0,"complexNumber":false,"markedAsInt":false}},"operator":">","lexeme":">","info":{"fullRange":[1,4,1,14],"adToks":[],"id":2,"parent":15,"nest":1,"file":"/tmp/tmp-3335384-Tjub7RJDcaPh-.R","role":"if-c"}},"then":{"type":"RExpressionList","children":[{"type":"RBinaryOp","location":[1,21,1,22],"lhs":{"type":"RSymbol","location":[1,19,1,19],"content":"x","lexeme":"x","info":{"fullRange":[1,19,1,19],"adToks":[],"id":5,"parent":7,"role":"bin-l","index":0,"nest":1,"file":"/tmp/tmp-3335384-Tjub7RJDcaPh-.R"}},"rhs":{"location":[1,24,1,24],"lexeme":"2","info":{"fullRange":[1,24,1,24],"adToks":[],"id":6,"parent":7,"role":"bin-r","index":1,"nest":1,"file":"/tmp/tmp-3335384-Tjub7RJDcaPh-.R"},"type":"RNumber","content":{"num":2,"complexNumber":false,"markedAsInt":false}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,19,1,24],"adToks":[],"id":7,"parent":8,"nest":1,"file":"/tmp/tmp-3335384-Tjub7RJDcaPh-.R","index":0,"role":"el-c"}}],"grouping":[{"type":"RSymbol","location":[1,17,1,17],"content":"{","lexeme":"{","info":{"fullRange":[1,17,1,26],"adToks":[],"id":3,"parent":8,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-3335384-Tjub7RJDcaPh-.R"}},{"type":"RSymbol","location":[1,26,1,26],"content":"}","lexeme":"}","info":{"fullRange":[1,17,1,26],"adToks":[],"id":4,"parent":8,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-3335384-Tjub7RJDcaPh-.R"}}],"info":{"adToks":[],"id":8,"parent":15,"nest":1,"file":"/tmp/tmp-3335384-Tjub7RJDcaPh-.R","index":1,"role":"if-then"}},"location":[1,1,1,2],"lexeme":"if","info":{"fullRange":[1,1,1,42],"adToks":[],"id":15,"parent":32,"nest":1,"file":"/tmp/tmp-3335384-Tjub7RJDcaPh-.R","index":0,"role":"el-c"},"otherwise":{"type":"RExpressionList","children":[{"type":"RBinaryOp","location":[1,37,1,38],"lhs":{"type":"RSymbol","location":[1,35,1,35],"content":"x","lexeme":"x","info":{"fullRange":[1,35,1,35],"adToks":[],"id":11,"parent":13,"role":"bin-l","index":0,"nest":1,"file":"/tmp/tmp-3335384-Tjub7RJDcaPh-.R"}},"rhs":{"location":[1,40,1,40],"lexeme":"5","info":{"fullRange":[1,40,1,40],"adToks":[],"id":12,"parent":13,"role":"bin-r","index":1,"nest":1,"file":"/tmp/tmp-3335384-Tjub7RJDcaPh-.R"},"type":"RNumber","content":{"num":5,"complexNumber":false,"markedAsInt":false}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,35,1,40],"adToks":[],"id":13,"parent":14,"nest":1,"file":"/tmp/tmp-3335384-Tjub7RJDcaPh-.R","index":0,"role":"el-c"}}],"grouping":[{"type":"RSymbol","location":[1,33,1,33],"content":"{","lexeme":"{","info":{"fullRange":[1,33,1,42],"adToks":[],"id":9,"parent":14,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-3335384-Tjub7RJDcaPh-.R"}},{"type":"RSymbol","location":[1,42,1,42],"content":"}","lexeme":"}","info":{"fullRange":[1,33,1,42],"adToks":[],"id":10,"parent":14,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-3335384-Tjub7RJDcaPh-.R"}}],"info":{"adToks":[],"id":14,"parent":15,"nest":1,"file":"/tmp/tmp-3335384-Tjub7RJDcaPh-.R","index":2,"role":"if-other"}}},{"type":"RForLoop","variable":{"type":"RSymbol","location":[2,5,2,5],"content":"i","lexeme":"i","info":{"adToks":[],"id":16,"parent":31,"role":"for-var","index":0,"nest":1,"file":"/tmp/tmp-3335384-Tjub7RJDcaPh-.R"}},"vector":{"type":"RBinaryOp","location":[2,11,2,11],"lhs":{"location":[2,10,2,10],"lexeme":"1","info":{"fullRange":[2,10,2,10],"adToks":[],"id":17,"parent":19,"role":"bin-l","index":0,"nest":1,"file":"/tmp/tmp-3335384-Tjub7RJDcaPh-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"rhs":{"type":"RSymbol","location":[2,12,2,12],"content":"x","lexeme":"x","info":{"fullRange":[2,12,2,12],"adToks":[],"id":18,"parent":19,"role":"bin-r","index":1,"nest":1,"file":"/tmp/tmp-3335384-Tjub7RJDcaPh-.R"}},"operator":":","lexeme":":","info":{"fullRange":[2,10,2,12],"adToks":[],"id":19,"parent":31,"nest":1,"file":"/tmp/tmp-3335384-Tjub7RJDcaPh-.R","index":1,"role":"for-vec"}},"body":{"type":"RExpressionList","children":[{"type":"RFunctionCall","named":true,"location":[2,17,2,21],"lexeme":"print","functionName":{"type":"RSymbol","location":[2,17,2,21],"content":"print","lexeme":"print","info":{"fullRange":[2,17,2,24],"adToks":[],"id":22,"parent":25,"role":"call-name","index":0,"nest":1,"file":"/tmp/tmp-3335384-Tjub7RJDcaPh-.R"}},"arguments":[{"type":"RArgument","location":[2,23,2,23],"lexeme":"x","value":{"type":"RSymbol","location":[2,23,2,23],"content":"x","lexeme":"x","info":{"fullRange":[2,23,2,23],"adToks":[],"id":23,"parent":24,"role":"arg-v","index":0,"nest":1,"file":"/tmp/tmp-3335384-Tjub7RJDcaPh-.R"}},"info":{"fullRange":[2,23,2,23],"adToks":[],"id":24,"parent":25,"nest":1,"file":"/tmp/tmp-3335384-Tjub7RJDcaPh-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[2,17,2,24],"adToks":[],"id":25,"parent":30,"nest":1,"file":"/tmp/tmp-3335384-Tjub7RJDcaPh-.R","index":0,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[2,27,2,31],"lexeme":"print","functionName":{"type":"RSymbol","location":[2,27,2,31],"content":"print","lexeme":"print","info":{"fullRange":[2,27,2,34],"adToks":[],"id":26,"parent":29,"role":"call-name","index":0,"nest":1,"file":"/tmp/tmp-3335384-Tjub7RJDcaPh-.R"}},"arguments":[{"type":"RArgument","location":[2,33,2,33],"lexeme":"i","value":{"type":"RSymbol","location":[2,33,2,33],"content":"i","lexeme":"i","info":{"fullRange":[2,33,2,33],"adToks":[],"id":27,"parent":28,"role":"arg-v","index":0,"nest":1,"file":"/tmp/tmp-3335384-Tjub7RJDcaPh-.R"}},"info":{"fullRange":[2,33,2,33],"adToks":[],"id":28,"parent":29,"nest":1,"file":"/tmp/tmp-3335384-Tjub7RJDcaPh-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[2,27,2,34],"adToks":[],"id":29,"parent":30,"nest":1,"file":"/tmp/tmp-3335384-Tjub7RJDcaPh-.R","index":1,"role":"el-c"}}],"grouping":[{"type":"RSymbol","location":[2,15,2,15],"content":"{","lexeme":"{","info":{"fullRange":[2,15,2,36],"adToks":[],"id":20,"parent":30,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-3335384-Tjub7RJDcaPh-.R"}},{"type":"RSymbol","location":[2,36,2,36],"content":"}","lexeme":"}","info":{"fullRange":[2,15,2,36],"adToks":[],"id":21,"parent":30,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-3335384-Tjub7RJDcaPh-.R"}}],"info":{"adToks":[],"id":30,"parent":31,"nest":1,"file":"/tmp/tmp-3335384-Tjub7RJDcaPh-.R","index":2,"role":"for-b"}},"lexeme":"for","info":{"fullRange":[2,1,2,36],"adToks":[],"id":31,"parent":32,"nest":1,"file":"/tmp/tmp-3335384-Tjub7RJDcaPh-.R","index":1,"role":"el-c"},"location":[2,1,2,3]}],"info":{"adToks":[],"id":32,"nest":0,"file":"/tmp/tmp-3335384-Tjub7RJDcaPh-.R","role":"root","index":0}},"filePath":"/tmp/tmp-3335384-Tjub7RJDcaPh-.R"}],"info":{"id":33}},".meta":{}},"dataflow":{"unknownReferences":[],"in":[{"nodeId":15,"name":"if","type":2},{"nodeId":0,"name":"unknown","type":1024},{"nodeId":2,"name":">","type":2},{"nodeId":7,"name":"<-","cds":[{"id":15,"when":true}],"type":2},{"nodeId":13,"name":"<-","cds":[{"id":15,"when":false}],"type":2},{"nodeId":8,"name":"{","cds":[{"id":15,"when":true}],"type":2},{"nodeId":14,"name":"{","cds":[{"id":15,"when":false}],"type":2},{"nodeId":31,"name":"for","type":2},{"nodeId":19,"name":":","type":2},{"nodeId":25,"name":"print","type":2},{"nodeId":29,"name":"print","type":2}],"out":[{"nodeId":5,"name":"x","type":4,"definedAt":7,"cds":[{"id":15,"when":true}],"value":[6]},{"nodeId":11,"name":"x","type":4,"definedAt":13,"cds":[{"id":15,"when":false}],"value":[12]},{"nodeId":16,"name":"i","type":1}],"environment":{"level":0,"current":{"id":60,"parent":"<BuiltInEnvironment>","memory":[["x",[{"nodeId":5,"name":"x","type":4,"definedAt":7,"cds":[{"id":15,"when":true}],"value":[6]},{"nodeId":11,"name":"x","type":4,"definedAt":13,"cds":[{"id":15,"when":false}],"value":[12]}]],["#sink:output",[{"nodeId":15,"name":"#sink:output","type":4,"definedAt":15,"cds":[]},{"nodeId":25,"name":"#sink:output","type":4,"definedAt":25,"cds":[]},{"nodeId":29,"name":"#sink:output","type":4,"definedAt":29,"cds":[]}]],["i",[{"nodeId":16,"name":"i","type":1,"definedAt":31,"value":[19],"iterated":true}]]],"globalEnv":true}},"graph":{"rootVertices":[0,1,2,6,5,7,8,12,11,13,14,15,16,17,18,19,23,25,27,29,30,31],"vertexInformation":[[0,{"tag":"use","id":0}],[1,{"tag":"value","id":1}],[2,{"tag":"fcall","id":2,"name":">","onlyBuiltin":true,"args":[{"nodeId":0,"type":32},{"nodeId":1,"type":32}],"origin":["builtin:d"]}],[6,{"tag":"value","id":6}],[5,{"tag":"vdef","id":5,"cds":[{"id":15,"when":true}],"source":[6]}],[7,{"tag":"fcall","id":7,"name":"<-","onlyBuiltin":true,"cds":[{"id":15,"when":true}],"args":[{"nodeId":5,"type":32},{"nodeId":6,"type":32}],"origin":["builtin:assign"]}],[8,{"tag":"fcall","id":8,"name":"{","onlyBuiltin":true,"cds":[{"id":15,"when":true}],"args":[{"nodeId":7,"type":32}],"origin":["builtin:el"]}],[12,{"tag":"value","id":12}],[11,{"tag":"vdef","id":11,"cds":[{"id":15,"when":false}],"source":[12]}],[13,{"tag":"fcall","id":13,"name":"<-","onlyBuiltin":true,"cds":[{"id":15,"when":false}],"args":[{"nodeId":11,"type":32},{"nodeId":12,"type":32}],"origin":["builtin:assign"]}],[14,{"tag":"fcall","id":14,"name":"{","onlyBuiltin":true,"cds":[{"id":15,"when":false}],"args":[{"nodeId":13,"type":32}],"origin":["builtin:el"]}],[15,{"tag":"fcall","id":15,"name":"if","onlyBuiltin":true,"args":[{"nodeId":2,"type":32},{"nodeId":8,"type":32},{"nodeId":14,"type":32}],"origin":["builtin:ite"]}],[16,{"tag":"vdef","id":16,"source":[19]}],[17,{"tag":"value","id":17}],[18,{"tag":"use","id":18}],[19,{"tag":"fcall","id":19,"name":":","onlyBuiltin":true,"args":[{"nodeId":17,"type":32},{"nodeId":18,"type":32}],"origin":["builtin:d"]}],[23,{"tag":"use","id":23,"cds":[{"id":31,"when":true}]}],[25,{"tag":"fcall","id":25,"name":"print","onlyBuiltin":true,"cds":[{"id":31,"when":true}],"args":[{"nodeId":23,"type":32}],"origin":["builtin:d"]}],[27,{"tag":"use","id":27,"cds":[{"id":31,"when":true}]}],[29,{"tag":"fcall","id":29,"name":"print","onlyBuiltin":true,"cds":[{"id":31,"when":true}],"args":[{"nodeId":27,"type":32}],"origin":["builtin:d"]}],[30,{"tag":"fcall","id":30,"name":"{","onlyBuiltin":true,"cds":[{"id":31,"when":true}],"args":[{"nodeId":25,"type":32},{"nodeId":29,"type":32}],"origin":["builtin:el"]}],[31,{"tag":"fcall","id":31,"name":"for","onlyBuiltin":true,"args":[{"nodeId":16,"type":32},{"nodeId":19,"type":32},{"nodeId":30,"type":32}],"origin":["builtin:fl"]}]],"edgeInformation":[[2,[[0,{"types":65}],[1,{"types":65}],[6,{"types":8192,"cd":{"id":15,"when":true}}],[12,{"types":8192,"cd":{"id":15,"when":false}}],["built-in:>",{"types":5}]]],[0,[[1,{"types":4096}]]],[1,[[2,{"types":4096}]]],[7,[[6,{"types":65}],[5,{"types":72}],["built-in:<-",{"types":5}],[8,{"types":4096}]]],[6,[[5,{"types":4096}]]],[5,[[7,{"types":4098}],[6,{"types":2}]]],[8,[[7,{"types":72}],["built-in:{",{"types":5}],[15,{"types":4096}]]],[15,[[8,{"types":72}],[14,{"types":72}],[2,{"types":65}],["built-in:if",{"types":5}],[17,{"types":4096}]]],[13,[[12,{"types":65}],[11,{"types":72}],["built-in:<-",{"types":5}],[14,{"types":4096}]]],[12,[[11,{"types":4096}]]],[11,[[13,{"types":4098}],[12,{"types":2}]]],[14,[[13,{"types":72}],["built-in:{",{"types":5}],[15,{"types":4096}]]],[19,[[17,{"types":65}],[18,{"types":65}],[16,{"types":4096}],["built-in::",{"types":5}]]],[18,[[5,{"types":1}],[11,{"types":1}],[19,{"types":4096}]]],[17,[[18,{"types":4096}]]],[25,[[23,{"types":73}],["built-in:print",{"types":5}],[27,{"types":4096}]]],[23,[[5,{"types":1}],[11,{"types":1}],[25,{"types":4096}]]],[29,[[27,{"types":73}],["built-in:print",{"types":5}],[30,{"types":4096}]]],[27,[[16,{"types":1}],[29,{"types":4096}]]],[30,[[25,{"types":64}],[29,{"types":72}],["built-in:{",{"types":5}],[16,{"types":4096}]]],[16,[[19,{"types":2}],[23,{"types":8192,"cd":{"id":31,"when":true}}],[31,{"types":8192,"cd":{"id":31,"when":false}}]]],[31,[[16,{"types":64}],[19,{"types":65}],[30,{"types":320}],["built-in:for",{"types":5}]]]],"_unknownSideEffects":[],"_ambientAccess":[[15,{"reads":["#options","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}],[25,{"reads":["#option:digits","#option:width","#option:max.print","#option:digits.secs","#option:useFancyQuotes","#option:scipen","#option:OutDec","#option:*","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}],[29,{"reads":["#options","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}]]},"entryPoint":15,"cfgEntry":0,"exitPoints":[{"type":0,"nodeId":31}],"hooks":[],".meta":{}}}}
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
{"type":"response-file-analysis","format":"compact","id":"1","cfg":"ᯡ࡙䂼ࢀܠ墠⹰ₛ⨢灓䤦栱䀭&℡ᤨ೨‶™堥樲Wؠ㰤䠧〬檧ᅎŢ尵礻ᬅᜲ╌⋈夥峴獊嗳䧊彬⢳ʰfጡ䊐Ōlဢ䲙獑җ㘱瞠傱▊祵ᄨ咸䕍ᖳ䮦嗵㢔ᤉ㛎άᜀג䀢㰠ተ噧0䨫րٔᓺ僪ö⅞ᐭ䬱怫熆㢀⃒*呋བ༲⻱拐挗笧䉬ᙇؠᗢϧ玑ᥙℋ⹌ṧܴ眱䋴  ","results":"ᯡࠣ䄬Ԁ朥ᢠ⹰ڀ■㚑䤦檲ⲐŒ≎ĸó⻀ᬵǸ吠拀ຨ㠠禥Ꮚᐰᨀ㢦瀠‣怫₱⧠ᝪ劭᫺⨡䲂ƴŔƄ¤ȄȠ峀˙憮牲凃㮓✾㸢䉧溔㤦⫋㗈L⨠ጳ౬怪ဣࠠ吡稠䄽ຠበเβ嫹籡㉮唦㴵᱀૦ᗨˈ඲â፼仂⃎晀吮㥳䰚呕睎⽟аⱊᔁ甥⏈兕ਦᬧ䲛敔Ⲱͳ敫玱畖Դ㎿Ⲏ㔊瀍吮❔ٕ垤柺㹃㻲䒦椾†犍倅㦩嬻䛈声←厯⩔ⵖ䏁᭸崹䰸㥍憅䱩玭፿ᯄ偬ₔଠH₶\"晠ȉᘠ᛬φᥒ⚭䫊㐠݈⍅䕒Q呀㉒偔ીǛ㡒.䀢⢠㊤ڷ榐▢ɢ䂶ᨾ䭠Y䤢㡊૊Я吡癰㵘⍠~ђȠ䂀䬶判堠佐᧲˫Ⓢ૰Ź愜䟂楇゘⠸᫔㵎俏歂旑᣻ơ偶绌捣嵤罒䳣ࡰ᰿ⶭ㷞翖⩐෰㟄挡सᗟ䣇㌵戸፲䋪䘲䧡Ᏽ檇✗椠ᆵ冡㛻໮㞡㢈斟Ꮌ姫䔘䋹焀㕹෢ርᐵ娉₌దୈ䂭枊䌆⩀扂█ǌ䏼᥶䊱ࡖᰭ䠴℡䆶̀Ꭱ冰㎥偕䐯ɡ㿞囡৏皭㒣ኅ梋ង岯ᐅː吀拄况犹僔偀甕ⷛㇴௗド瑟ㇼ篂Ġᑁ矵䟉睝៕瑕㞣ဈླ疝濇眝吿獍竂㈢₟圣窬䊠᲌࡝ࡄ䱢֯犭ᡟ嚄ᡫᎅᨧᜅ㲠刴⊱઴狂僕䦭㗨㙄玠⩥啼㉠ক竓䥕湵咄塗ʒ⹪䱡⽝䄠皴Ɯ⑊↡᤬䩠ᅹठ嚿加ᒭ十㉖省㯟嗫傇ड़⺹烜垭瑽樰䣕࿓玜硘䰢ᛁ̒౅剣炎䴣ⱡ䡒塩䧣暞૒ክ侵䕺伋䂔研瀦Ʊ糂坕媨疃㗝㊡ීフ咜猍㠷摙᩟㓃䎪ヺ揄皽㎭ഌ砡枸⮺猒宾溃纡癊屹⨃ᖟಛ㝒珊⊃⼍䶂۰剷䧉㎏⤡઄൲灮䴋婪௲梃ျ䚉䷢ᙡവ捩ॻ撙洡箍ౚჂ抃祫ஂ᲏浡罿ෝ㓰昲൸亣忘↦䦂Χ牸ࢢ湨ƣ⤆䬊椊ఋ梎Ợ晾೓ѩᷓ暵㓚ƨ⢽⺁㖚䌈ȓ璿䤡⯀⨀竡弫ᬥ嚫㆑ޫংㅪ嬚ⶒ奸⤡嬾⡊搿娛▋ᣋ泰ᡸ崈ᨆ䵿᩠烻⨶ᵶ乢㶞䱷᡾ḻ⫱ồ⓴溷摼歀୲楻ᾩⴕ疈䶯጗癯㌆ᡧ綆㹶Ԉ潷䒍䩎ज㒭ጞ嚺㿊⺭撵ᛧٸл磨歷䓷㵂ᗫᯎ䡃ի⫚哴䧎偕䛐竷䐥Ⴀ⡋〡溾䛧橏嫵‚噳䁈ᗯ᜜䙐䏥㋖嫐㍆繠㽰䂬棋㗓偤⫴婋⌞濧ڟ棬䇨̠䥰ⴵ僸⊇恐ࢡ᧍ſ⑨๩%嘫偂୛Ⲱ媑☰㬨岪¢尿⧥ണ͞凊㇑Lܴ׃ᬜ䎀债┳ᐡ㽊砫⊑炵獦ৣジঁॶႈ⤣ᅄ⧊㵁媏⏠尢 ࠁᣈᎢᩢᅙ˳灡凥✅ऑরͨ䄊 ᱭė吢᷊Ⅰ⇁䂘偐㝤的ీ偤Óྚ瀪䕈欢ш圡㘹ࢪೈ簽ᒧᦀ炥刺ඦ䂂ȼ倮兎䙹ᘳ䐕ॅp犤ଠnᴣᩴ傩᠃PΉ㤿簴䱤〮吊∦ႅᓴ୩䆘ۂ䒢㣽ģᕇ秠㠓ĺ䳐匿⨊ᓉňᵔ㶈乎䒠㺬ჴ䉑䆼ᦨଢṽ㰣̸Ť崥擩ᜑ攵愌⥰ᐥ䃊၅怤⁬⡥ᴓ乴㢰䥹᠌⺵拒⸣壗㇦ᰠg᢫ᙌ仜┹禲摘⃚⥭嗩偒檠纃ႜ暴囨㑰局癷䍡㸶ⶸĥ⩉˘⦠灳抪䥢໳ᡀ်壕光эઞ₰栧বᦀሲ惍ɢᒣと⟔收⢶戯䲰ঀ䖵綄㐥䭏旰氕`Ⳍ塺挐各ឨ䣍ԡ䠿ᖻ⠫兎˙୩⓳䢳Ặ⫡ⅶ㲒囊滃፰ӥ翦†௣㕪勋嶹䏫ჳ䟒僒柄櫫䢕㚵䁦䜊暸䫂咷䥸Չ᫩婛₼Ⱗ╼ᄡ座Ĕ㾴⤰售࣊偏伵羵⼚䐫⡚梤ヷ斁ᙀ揍䴓⭂㑷䗲仹ૃ⫛୵ॎ咀㻉㩂濥捳痌⛊ᛍᐻ㯴畾善忍㬊▂⤯㘖⩴ᐲ婍䁉媮⩮婴㪵ऽ㝵ᶾ忻嫙㮝◴Ͳ冋᫃ᓒ〔㕳2ౡⳀ婄໲օፒ敃䀩ͽ篼喼兘憢ᢩྴ怠囆䲬ᑊ༕恶ᖟ᥋⺷᪅㴴㮓䩢瑈曼⮵籸䗨単ペڋ㺗㆚ྲྀ枈Ẳ⹝價╒൪僖ᨹ⎓ᦋ្直犬圖濼䶗屋ݠ扴Ƅ༢箈ዥⵍ㍾唨㘋䝄ƻ㗕⭲༑䧋ᚾ涽⭶Ⳗ哛⛉橿㟁㴨㨖䦑ਅᵽ㷽⒴ᾧ䇐䠝᢬⎍偠㒊㼈ӪӸ揟劻࿍᭸獕䄇ฆ䧐☣⣣仿揽兺㢒➋ⴭԟ㒩墺撾ᨓ᷷琊彺媉媧⪩甂瞀甋䨙滕燴卋崋统♗◳ӷ㜉幼Ѡ汝ჺ㷚些ែ⇏㜕ଣ畞䰌犴ޝ俿湟堛຀܌ხ㆒ӑ彸娹ˎᠮۀ༓ᖽ䟓★㤊٥氹劼⨃ᑛⵋㆧᣛذ熍歰㔾䰡Ồك剛☔嬦㉪䛹⮋㴽ඛཋ娎娻㠪ᕟᬆ㧝朰棴䮔⾶悽O⻽烕珘㐗䪏瞛㹯紽圵湽໕ᤕ䋕巐竆ڟ㝊礌猲椆㈇᧫ᶭ᭘丅徇䲉枦旬㣧沟➻㜏ᬧᥟ獛㧖ṇଡ慌孤ⷳ弽緹᮫噀᷂㢶⺵⛒界䵚⹒♾ᒌ巽勞町㛯㺄堁洼⬑䰩䵺庤懝ݔ毯埇⶝埣Ꮝ᤟癀࣎⪀ᵡ᧞ϲ左甍⦶恍䅺泂珘拌ᮢ瞓Λ㛏ވ䛑甏䣥浒䭎巟痃⹰捩剮朝ᩉ皍▜汩矾琐㶳ჟண凮ℒ⛂絞ᨅ咅䊽ㄸ㩷㢞帊㧚娚឵羗刚屲噛ᧈ榭歟൤痶ນ睾歖渒㶠憊琉ᠳ廳捡㫯↝俤氏୺㱓汼栞㬫↙⛩㩎ֆ㭠⨼匙㻃䅸ω篿據圤䀎喞䥕滏㗣⿾商㖣㮝⭡緦礗希乾桔ܚ炟囐J᣸⛨狳㎛╙曳皫㒗ᑈ㛺嫎瘫ઘ㷪氧䜗ᒹ९湧㊏ᕉ᛬䜇㒅ᗸ棶癱炛ಙỷ續㔠折⃢ǣ猍љ秱嫹熿⻸䟦ᚰ癏㑘日♇灟⚻移㩚ハ㺻䫬縸ଭ㙘䪯ຍ玭ⶸ䡝绝㆛㤥篭更爿⡛柴㻓圿୛桀⻠症᪤塎䅚ਧ⬚ї㹵烲Әᝣ㻕獐糛⯯䅈煟ゥ೼縺烝ᛙ᥶纚熋ᐘ快竒േ㲥ê牀ダ羛⡔๰ྣȧც桨坻ਥ㛫湬灐娤䑀Ṹຨ炙灌Ḥ௛㝋㊰ᆑ皓〳䉙∖獨澹桉㻠ಀ杙⩇亥玽ⓘ䯤痐缘ⱐ繕瀰橘局盂൓๚⍢晲ేᰙɜ滅ৗէ獦仑ൠ畦秵ᆡ㛰浥⛾凙畯↤噇凫皿ㄋ基⺂瓐眛塜憝ༀ睦硎冽ຐ憺ٔ᪇儐瘙㱗⼗矷Ṻ෹總㒸䥥竫缓吻ᤤ䀦䢠ங߫ⷼ兴瓈庛うᇓ玨䉥巵ㆀ器爥兎㺈わᮦい䘨䧨改牆瘥ຯㅚ䡘ᆪྛ㠥⃱儥砛ⷦ瑔懬ව廤婚戍ഀ嶛狦熪矘峘ك༘䦏ᣥ⳺↽畗ཻ♜亅ੰ汇晕∐佰欦㑙井僸䦤珿⇪䷸獧祏↋畋ඦᇫ㸨ㇿඥ⹎⹜င嗄嗨⦭琛ᘛ櫣熯匘椈繟慆疯㓄ⷢ桶灯ѥ楞ৱঠ撹恌ᨈ䴗♆ᙏۘ䨸悚ॗǤ仃⥅ࡈ儴䮰䳄ᑐᦓඬ絘㑃ㅋ直纄啈戆䣘榛㥎慖䩟Ç浑燢䬰棇燽幒೬哧揮⥔䩯⟸୻ㇸ䮄獥㑃⨛௘懅ᅉㅭ౿ᤆ㙐⹅䭐䧅勼燍ొ㖅㩑໓仳๻穑妮䦘浸嵎穞ಟ᭺繕绥ด怹ő䡀䫄䠠/℩佢䶸␅᭩㡮緈㉰ᄹ⒮䚄㌧៙㱫ࡰ㶳ᦖቨ䟁Ј污໨ɮ㏛ᘡ廮ٮ抧ᣩͩ㉭ζᳱ୪牳䏍៩撖῀加傹烱಄䏥ᅑ䯩矕ጰ啡ᔨ๯崕ፙ䧨俑䌮ᣥ⧨㊏㗰僙ᆑᲆ糌ᕎ৳慪嶋ቼ縩湣搃ᴑ櫕㱱猺樑弫ṷ吞ᖙ䁯窈⏁Ἑ⑌纑㗟ᖩ摭↠఑↩ፍ⁩୒ၩ沫ƈ㵳ᤥ㉩䅷㵛ፑᡨ繢浐嵙䨑垤獹ᖥᙉ慧⌍᥾䷪㊖玅惹᥉᧓㷨嫾䩈瞺䪈容ը禲剰怅㈗⪜ˢ凥ᵯ╷䮇⑶ⶮ௑扤塅ᗬ特Ⰻስ֓嚐⪤ᦅఖ㩭絽ᄞ澫硿揈尞ᯫ=珓ᗌ%ိ㨒⺪納ᔖ㺪穳̣ᙌ㠓ٹ䍄޹⹓栵㋰ᑘ䑝砶䴈ᒆ㧪灻漩嗻䏫環徏ᙘ㣋▼拖ێㅭ≳⪧ѐ㫊൵૬㦱≢煰✤喕⪳䥾狴嚑㽜❶唊槑㍳㥱㫴ᔑカ玳ᾞᕵ㓲䉶棊埵ℽ㕱ዻ啝▊䵿኶圾⥫➴㜠䛡㵫 劰ԉ㊊䝲೘᮹⺋ଶ㊴ݍ⍃兵䣘ᤲ㰫癱斔朒䩲䥰䋪ؽ㰺ᥳ儂敐㏫屰䚮߃┻睷ᴄ㚿嗣⑾ჼ㯝ⷓኳ瓾㛬╋Џ窢曊⥃欵峐㙮›ᨼᛃ㛣⦕烱⬁៎㬃ⅴ⫧喵凋游㲼㙉ⷳ䩰✏♲㿊㵷欔梠㒬᪷䮭刲擰㪡穠㪺㾿ःᘞㆊ೸▇㠂ⶊᒎ朐窓㮋峾囒ԝ㝫ᓿ䬑㚣㴋䛻園攷嬊喵᜛Ճ䴺䑹૬㓝⥻⌺沩♅⽚糴ഀⰖ⽋δ᜝㚮⦲媺ᜃ嚻ⓛ僴㤃␩⋢暹⻪囻㼫盵ۙ㑚㠪޹炽㬃⏻磾㳢㜍㢺ℱ໚ᐫⳚ㍹ᳺ㛑䀒䧻睆㝗ⵚ᭱ˌ矽䞊㳹滭㜝Ⳛ斱佣㚷⿪ս㛖䔥⩪䯺䚣䑗㻜䷲ᓸ喪␋涰㺭㗙⃚罷滆ᑣ⠺欴ầ㜙ⱻö㛲瑻㔂珱撻㓷㱫恘眙㕜⬻⻾礍痕⏲ᵱ㳂㔗俺䀌ं䬦ᓅ故j䩓ᣥ㕆ㅦ䪅ࢱⵄ畸ઔ帠檋榞䫑f䍆ㅟㆬ䕠‪ᬵǍጉ升儧瀸䢤͂ㅓৈ溔噁夨䮌䓱㭂悝䭸儅ᬳ㥓䡼孵癗㥸䯤䨠㐌祉⦧☒傿亪㠆㴛⮇໤䟭㺻獸暥㛍⥓死䢮㙧孚᷽竎瘆Ⱋ᝾拟眀粛珵ក౥⼊痶㫪ාㅺⶾᣯ哐縚䡟爍㛀殪硚ণ㜯⣻翾᜔乯⥍号܅摶⫚㏷ᜒౝ㖚⧴甌㗰緺ౕ⑯⚕⋇䄹㝍ᘘ甛凴瞙噿㲝埾਄睝㕛兞仛ᚇ㹆⿳亿㖖␛䡚䨔ശ㧇ᥗ嚾互㝆尺ƹ㞥∇෷㼈ෝ㘧⫸䨞囱㾺Ћ满㐠懆塗Ⲽද✇㿾榲嚔狻嵝䧤㙏ⱪѻ械ໜ牆㑙式؃㷊⩽ᦤྕ⭹怃⋵ಭ㊍㹜䧍㕌稣ㇲ䔌嗌煚᭛㼔⿿➇࿷ৈᘼ簆❕⧥佼曃㎲Ầ䜊㴧Yᚨ༒㦛痴⨁伬␆淵⊹䴜憇罐夓䰯㠷奻拱眪絶˞㛲团籽⋙㣴〄潷拔盍䲬皦対ᨗ♬榧篶绹亳⸓ᇹ࣊㝌皋䅚䓚㟌簺㋘䲻ᓤ敓筑既䔼歓峞⛾⾢羶㥱䧘濒かࣖ㖤潪櫷㋜囯俗Ⰺ䫑◯琢浶䃗⛦侀挪䧟哰⺸ェ敻㧲౺盛ე᧋ⲏ⸃㛗㼽甂毺峝㳢⼢㶦㽒 ڧ⠢捼喯⶞♚⭓痚⺍忷杘බ㓲䶺筟䣎㜖癳❝⦶丣⊚惓喲沰栧⧑ᗐฬ瓶᣶稆擠繷敟䗄侎甚䗛巌仑Ⳗ僰㷂矴糶僔㔘㥎⣷痐䗒ག烆ⷕȋ⺂痋盚絼⽐戗㻺瘑咿⩚།ḏ⻲糪慐෬洦疻㙹媧ᒎ潗凞瘄᠗⃋᝘䷣滔砮拙↡仫㌗ᛙό滗ⳇ灜瘜浞敶楹⏚Ặ搶㹱ⷺᴞ絖Ꮋⷹ瑫⓶祖㷇䳷㣇㉹㽱䲖攓巗式㕦濗繫㳡氧㰳⏞໗⻁犗穱䎫目笮௚擅潹₮⇑伕汄璯⹳ුṶ洫Ὶᐏ淞敗ₙᘐ᳑檦䶾措ᗠ浻䝖琒ᴗ㕷⿑ؗ漩烆忐ᐑᶊ檚ị㟱癮⽖䷻✥楮ᣞ淌ⶖ熧炔痼瓚燔⚗秓Ὥ⋮䅕䎤疂䕃㢖搜᳎炮俰㦨溎縫㲟⯚丶㈶⦖䇽⼾憯絖ϛ䑡笖憒囼湊沯⚐拺䲻ⅎ⎹嘊汎㹎ᗱᎺ氺梦㊙㔀嵑稆㲺搋淖慫᷑᧘ᴖ痯¿淝ἲ樒䚓爃痵抮ඕ痫ὕ瑆㚓⃛ᱟ㙆懘狷畵枮㳑珑Ჭ槆㒛玤怙燖䲙ዙᵽ禷潝䷛涑樾⮝篸怑粎䟕寳呝ⲏ䎐䰔岔獎嵔Иⷎ⁏某᝙嶃樮▓ϯ㚉翎䟻Ⰾ瘷㳮羔氘瘣憷涟ᯮ崀㇮毕嫮ⵝ悎ㄔᮭ忦糗㮗昄湶㜫⤓ᰆᲃ摏ະ宼汊焮Ԑ឴ย灯ঝ宱Ή珯჻㞸㔽滗ഛ䯫嵖絖洝↷㝡级ゕᦤᾑ拼⾛欝ố做⇵燑澲炎㾐╠䲁喇珞៥渁禗匛姂Ὗ⿎ଟ嫵嵭⪿⬝珛㷣社嬟㨗㷃煮皚⨘嘃橎寔埕幻籮攖槪㳋網㔝ך㸺洂㦚㰝㵷燖䖓矮㸛箿⩻俙䶝糾柸毤絹族宁᠖㲽営愜琙㽍穏稘ឲ㼷㒎㺚䯟ᾷ甗勰⧹帵曟㟙揨徉營溗泘岋碒奾⟙撗糚帓寇㳢礏䛔࿯យᵏ珷堡䲛㸃୓⪃᧽瀏⏌媑㥹睽ᵣ癅䡚䤚崭燈橑祗恿⧸㓲⿬⽶岃ᕯ䏎甙代ា㻝㮲⪏⼝ԗ濰弿琱琝壖⮘刈揎弈箠ႏ〴䜕揾罤̵犟姞ᘦ導翛㻧砿暷㆜耕矠¡級㍛䎡欚宇ክ囅㯽怿╼ฑ፦圴ᴈࠩ䆞堨࠷疪㻖㧇澇᝼ᐩ痼ᮊʣ痀⺞㷚ᠶ埖器簍曠瓽ƒ忿⽱緑焃仞縥盋禼繏嫟拥ᮝ咖け惊洽烫岘䁛簊瞰Ƶ笋憗ᶤ㸨珶瞕ᷪ璛䞞␤㥏盀಼᧖সը啇棰⎚䦤㚉ደ㊥ᵤ㇄䛽ე䰲ⲭ࣢Ⲱ捂⤢†嵦㠳㑣᤼撦ᎴჃ㵨崮᣽㉯⃬ㇹ྄ୠ๭氪䒖᫼䤃㗨ଯ岭振൩㘠徾ᒹ⦈䒨幁ᢸᑠ勵᭕၂悬糹㜧䒮岦г௝ƽ硶俛Ңమ慬羆㲅唀㷾璦砷㿏ṡӄ戰緜ᡗ≣等ⳟ眞婁據༏羫庳㧛捹ኢ␖೦睗㖀ಿ伶㬤㓋偤皑稀፫⣝笩⿤䃩㳨ൽ务ᬥ᳆䑵憛磗漯㎢䋕㡓⽾䱋疤㏡〧帳㾼噿܇搐囔缭៿㞐䊯煏亱で䝁Ҍ䅰䔁⒭⊣䲭⑗㤵ɴ獰⮾帉⠉㢟Ⱓ嬲橖߼堭俫ㄔᶥ瑿䀾㱥嬀⑺繲箰ᦿ㖢ᄔ䛠⃜縔र㪱椦椲㾹㸬䞿戏Ž師㉇༮≵଄ブ᠛縸ậ开䘪ᔈ绽帗绮჌崁㚤⥁♤娆硺ℨ䛈ᰏ᷌⢬߿ྋ新瓤㜡ѫ瀰㑵竆ܣ満桝⇒濧Ἷ⏓৘㰞㮤Բ炈㈔䗼欈秽䨮᱖弨州ೌ⋾㭦㜆ၤ⅀䗄澣㌢劖旱Ⴅʧ煨◑毛ጾῊㅪ䛂ᆸ幢䓕ɤ㭈綬珰⇡嵧⦃ᷞ㈔堼᎝ๅ䜩ᙉ杙㷫ী㈞殥⤺哝慁䙨᪟ூ⼭A᣹⍻ෟ忡໤ஆ㦯ᅢ䖤᯸瀍綩ૺ碹̓࿇䅁ᣥ䜵悐縹婡梨䰢夨㫢圤̖冿厁䩺㜳增凘䐶៘捌ެቄ烓⋮ୌ㛡פ⤻㑴ⅾ㣤Ꮝ⡂Ŷ㱇⾉⍇॔㘊⽥弹撇ㅕ᩾៨瀂ޑ幑炶ᒉ෇堩㼛ࢁᑳㄳ䟢ᝈ琢檖拻Ⴞ㷇焯䃁懑䅎墘瘿䔎暤広ᡭ湟࣓̯ࣿ哑Ꮷࢽ偭儻䠜ᠤ揃㞮㩑墧掟㌗呎ᣋ夲扥㇊❞瀈潃沷牉䄟扆眬㆒⣤ᨆʄ刃䝒ᔘ璵偮乓ᄉ᐀䧨ⴑᴤ͌犌ṳ娊ᒀ伃䨖慕㽨ɠ史㤑托崄犌㹙䝱ሟࣕ晭煊畋ገ䦇䙱僅炶汷曌⟥ᴟㅝ╨Ƀੀ≈㌒⤖繄簈ቼ䇃䘥ᄤ墲偪乞⢴掱஼㵑⍅墆篒䧸ԨᎸ䊝䥬楕ᔍካෲ㡖獧妉㒛爙╶ᡴ碢㱭屆䔛扊䶘↩ೆ㸸牬⧦✜ᬄ砃᥶ͭ咪㰾ౚ⇾惥¶ᴿ䧀⒩ᶄ匣㙯湼ᓄ⌀䢛噩ᕧႾ屮共ਸḹㆢ塩ⵍᄰ㳒䶷䝉渙⺻瑹朄┵ᖓ爬㉃㥪勮䯒⦩㼧嬿⩮楽䒃ዴ榵ཬ翹甊挘丟噁࿄䂼ቶ弝❄ὤ碲慩െ㣑剔癴⬉⧆䅄᪬槺䛁᤬剳僩╘ീ㸁乌ㄹብ㚺♮Ǜ◄暄唲Ω捔─利䱗廩晄䦷䪒娄暤ᾔ昬䆪㵀瓚㍾䣖㸉猨䜰੶娑䔋ờSぬ䕘ഞ㏩ఇ尹ㆆ㶅岆๫❫ᡸ泒歨㧣㔓䎒䵦ⶩઅ笻♾榠ދ滠䝒䍬ㅅ嶐崊䱖⺉䕫喰ɰ伆擳ᦌ粓㇫煹澉ᰳ䮆⹑՚㦼᪄䨊נႤ潝˯幭±㉰䴞宁൅瘻ٱ党☁ᒘ剓娔᥁署ቬ䮒⛑佅掱嚈燘旻┌疓⧭啉㝈爺丰⊹䃤䀈ᖮ㧾⑚၄卒䉩᷼Ԗ㌇䥮⍉ᡅⒶ⮴⥀搫ᖸ䬓獪䍅游㋔䨎㖉㼇斱㑥懫斳᷸冝ᑯⷪ沣犇䲙吡⫇࣎も祆禛ᚬ畬徯噍缧劲焴ベ⨇㢻㚜⅌朔慼幒嗩Ὁ奓猋䭬⭡戆唺篏籥ސ橰缭ࣩ͂剱ඊॱҁڧ⒌梗烍и汐䝢⩗ɻ働ࣔ㖹ݦ禲ᙦ憂|ᚬᎃீጨ壪ハࣤ⸑ໂ机ᘲ㤣䙋ٜ䨈➬ᠮ䟴ⴖ珴䧤⯙⠇࠻溊㨝摋ሜ搫凩᭟㓚扌䮐㚩┇ྷ穯ƚ朳ᆼ栒䛯ㅛ紗ዘ䨒⶙㖇㪷序⤮攝Ἀ圣椫惑⣞㐇಺✙〄㮳冏国栈匜憪濬浄抲Ꮞ世⼉䇤㪺恭䔾ࠃ὜秳๏❉㳳ஏ仮〙⌅玹䚂Ố៳ᰜ䒂繏੕䳧㏐⿑㑢傴⠎᪁׶䕗ᑛۃ⮬緭崔㏔⻼す䃐於ᖢᨋ☱ႄ奂楊䃖᭑版䮚Ⓣោr榃燮撴欘䇒⹊杘洌㋊⣑㖅耇๻幽姱䞝ኔ曪Ս惕洓牔ྠ㇙⢶屳ঈ旚ᝍᴜ䢓⿮䳓㽹䭁牒ↅӆ橽⦄∆ᑇᠢ前䧫㓊斐ఏ㕉Ⱉᠵⱱ熜ؙ朵ᗜ杲೯᳍ʣ獐ⶾ㗅氘Ⓔ叞սᙁᢝ⽪Ǳ⹝⋕括⼶㿹翙䙵೐㦳ᗫᰒ纳䣭ṁ૷䯬⨑⎩ۤ犁奭䦤哞ᄄ滪峏泍挏મ⸅㷥慧᥂⺄ᆅ柨ឪ倪䋈穈䪥⍚⼩⊉∵䆻╿娈♍ሒ傒楮ᩐ勂⏚煩㉙煴⼻ᖒ斨ᙸ峴䑋ˌ篸⪺劖⺑⛵䩦╾զ囀垄啀絫㹮㍗ષ⨽冥㣎ࣄ⾱癤◚埩ᘿ⊳ڐೋ⣁䫴䯅ヵ䦆᥸䃉唦ឺ徤煃濮嫞㌝⭒⦵⩵うⅿ䮪窎呏ሊ䥫䗋ᓀ狅䭭䰤℥祶ᵶ她旞ᑼ怄嗫㙍ᵖ猟叙䪭㈅܇⠂祤喏ᐧᲊ磫䳉Ⅺ㋐犆⤅⢙步ż域秥撖媒曓ŋ啦嫜欁⿏䢥㗶垻疔嗕䒼奲䨫೩盋甆䮗⥥嵵⺆殶६䦾旄兪碝澖⛌䭭஦⽭㏙㢵瑸㡳ᚙ唸塺䩒廋ᅇ䫟捇䷮⋕ヷ⭴綛嗂嚚僺手㝩˒䲺槉䳾⋅搴粼ᲅ昗坼囊灪䦮໐ഗ㍔୅㖦৶浵ᵣᕓ啒厺扪悎Ⓜ᳨ᯰ漅㓩௴ㅳ䦑樝圠嗒汊痈䃛䚩⪱⪕⿵ⲵ惽幰㕤㜖剦傻䷗滎狪᫽亭⚭䜇捺䂚Ǐሬ同嚪䓎㬳⬁䦅㑙䬧䎴≼斠咶喦妊柈⇁竀嶰淍㔭竷泸浯喧᝻懜噓䷌ᕧ㴎檑⽎ㄭ⥸⍶ᾨ瘕来ᘌ廊㺌㇗ダ᭞⡩㰅⒵好䪀禖㜾儆牋揪畏䫇䌤毩₵睔ྲྀ᎜ᔲ㛺商枊㊌滒窢᫑⴫㐉琴៊獷䈄㒊婔偓媋䥙¥ሴᐮ塚圅೿絡喠㖹孚欻榏㇓ᚡ狈৫㖕㳗᪴獿与ժគ媻㫪ፘ匑ᯜ棣⧉㫗佱Ṳؐ㘱婼緒緍ᗆ犼ધ⦝⭵㟶捳榝෾啅冤猻姈姞㫶⬷Ⱉ㦕◖Ȳ孺攭㠑幇ۺ䅯擎皧஖汻徍峔系⮖畇㘵垊痒׭⃕困橚榄ㅑ滔离歳昝㠄Ⴚ䯸摉ᑗ䍺䍸⣈⇄ᨴ婧ⅲ䤶䉐史㌫̮Ⲽঅ౴⊜宥⦰瑭冡Уר曰絩崍ࣔ捍䥆૑媁ᤵ昼㥜䕊ᠮ佂犫湒㲴㜀㮓൓㫮㧶Ë箕䵫垅倪䉛光䇔盍櫏⢧₉涆ݳݺ㦐畵傖殪䤊廃擏஼棛ㅵ⯗ᓳ㭹෌䠃匶䄫㒎畵眈ᩬ澙╍獕㹹㍯斟㟒傎嗂䄌◄滴㯫⣗⤙㋕㫲ᖞ妈㑛奆昻禉繕ଟ⬄泥Ⅽ䯗ࣱ䅤ⴴᥥ唠煋⿌彝竩厔洤必橶೾坢榹嚝媅Ӫ㾊委焟嬃滺➭⃕围ஓ啘璥ᨢ暚乊秈滧㬓溳┽ვ૷⥪旸喃帶䔚⊌䛊䛍᪩洦㡝分኿▒⵳㓑帖仚縈ᅀ㻥嬭湻ㅝ幗⽶ݽ爅Ⓣ嬊祻ӭ寘澛㬇淯⤍撗系፹渒㟕ᩈ佲䵈埇ະ૱㕞㼅ቷ㕽楲७矾╪䆺⧋෍᪩孕湿剝弗⏷坭緄䗿傾燛ဍ㯝㛼䭖栽㨽涶㳿ޝ綧㝟司憚巉⿝ໜᨺⷝⷍ۹忴এ巯囷外綛侊⅐纨㋐ᬯⴝ⿖灙㾞Н盧实粛߱Ề哵㌘濣㸭唖⮼᎕巔ඇ孞䌧琏翙滯஺殀硍匔㷾⾛ⷄ㟟冾䶓Ƚ乁Ǡ箆㙠梖⓶対䄛㸗柢䒿Қ榊䟃ᚸ竒汰條䧵ᏼ彺ḋᖏ寁梺琹翐懟窸ᴂ▣刖㉺愐㘛暏宁弦礈࢓⫇ھ槵☍౤῱ᄔ瘁睭冞娬ைႁ⇂ڴᱡ屃㈭䱕घ絙ฎ刞仺怋灌ᆺ娷湛〣傔㑒ã啗喥峊斛ᶏ炁憢䞙䩈焣牵屐໗疾༞媺拫䠈曁糉㋊ᦰ曃嶗摒ࣣ⎝ෝ儱灃䘈৕缏㮞任⛽䏴ȼ僻८着匎摧族㯌⣅⬚䪸疾㮯婷ý㵑圴㩁楧␿ᒉ䛪䟯濸拪䎯⿿⤂妹摑庑栧䀺ừ⇌ઔᧀ湃累桒⃱䏩ೂ嚌冚梺寵໥ᬏⲠ揃䟷汞枧▥༨㈩勦΍Ꮠ㖝᭐ླྀ挣䶭؂㽧浰佨〱带䄻咘燤✖⹤旃ம䥞ޅΰ睰㵾不焺ốሞ䞬ᶘ瓣⥭䷴殆吃ಏ契䱧墹濓⛱欂椝Ᵽ಴祝夏䎯曅刦渳䊺ᲁ㚳䚵予撝甯䱞椏ν໲ㅶ勇༺㒕⧢✀⹄栣ⵯ仺棥ᏼಡ浩喛缾⧡皦➡ᱸ疦斯䐂溆冼侘ㅌ仦姎矛⺣䛏桍⫵⹔珱ᓻ叆癕姁泇ᜊ淋创䝊湴缳⒬䙚➦压瓖㙩摧ᆾ揆ᦫ洋ᠤ捭޶拵㺜⸆伹儩樚嬉䷐ᇙ客᪔汳⡕࿸玛厍എ对湛侩⇗ত䚻ᰬ揓儦剒峧挱䶷哆商庹劆㇚✡ᨰ楓ᜮ緊䳿ⴄ疴䅢畩扆僄⎚㩸䌇⏄⺱᡾䄰嵢ᕞ⧮䒜ᩀ棹桾చ௱倫媳ᙬᚅ䒃ި兎撪匎䣇批㪶࢑䅽✻ᘺ熪䕎䇈嚡暆攺沒㛉柊ᶤ烓䭶㣹斕ⶇ๪㻹䟆殸庍暿❟梘甃孤幟ͻ捚䴦㫞䷓㪹ۛᆶ᜛ᮂ缍䜯晘攒㍡疢㱞椷堼၂䖨䶇ᤴ纓咶䭟⌙㏩睙冩繊墸⪂瓑⬈嬂悃.磚䓸㏃ಃ呅噧窿⺚Ǩආᨋ㪭縔ָ糰浍由㇐均䃍緷䧃Ⱉᯬ窓Ⅾ哘甑䕥嚉㈾皷漽榚委箎汒棅㮖᭔礂ᶆⲸ㢙䖇籿ゟ⭋ۯ᧐瑫㾯筟ഄ䮤疮傞岷⺸⦒−ᚁᥲ琝灗୛⋴⭫倇剩喷梿䖛⇵ᩪ庆䟃潧䕝疗ଳ㡹㙑乶ᘼ妖星௎櫀惫㣭ൔ᳠㵚㓒㱫⨦Ჹ禋ᦠ坛横憊჎摐甜Ꮒ䲉㰞妇◍䇚⦷稥⡔楋増㿺䫠㏣ⲅ㻉噷搻࿆⬎晤姘睃䷯⽘ᴜ̫࿾㠉ᕶ杼媌䖼ܥᡚ汋⏏哙ଉ歺⾽㔞缆坹Ừȍ箻儂旳㷭ᣔ彰㗧乸㘑柛枾綛構枀‚栳㻖䆱狶堾ྙ㋄硆㕸咊∀垴婘⹣ᢌ⋒ⴜᯱ⹃㜕穧䱹᎒ᚥ噑墌翳䪻᭓䛰挷⺕㧹弶ⶎঞ旂均榠絭ӭⓗ㴓敀汃㘭抷ڬ䎀妮㚫ᧂ斕巬痞欈㎵䱭柅櫊瘻᎝䗑㝘帨㨋ṍ孞ᬒ᯴碾㾵敇պ஖᧞埂淿⓳ᇬ㽳⛥僋࿳㭔桗繺媈敎笖宆琭䛌㣻㎑Ή⹓㳙癶Ỿ壄囙嚝毨殓ᨕ煞仡ᏹ洲㫺纒᰽⺆⸉噀Ḗ潛宬ϓ⽼搅⺺㤲盗㳽殖喨㜍Ὠ儋掎变棤寱滍咙屷㧻䪞㗆眵Ỽ戋戍Ỗ唋寏⻔㾭哷氌⮇燔㞂ᱺ总楍Ǔ厩ᶚ㗋剥垗䳻喀淪ᚭ廂炛➏䑗朌⬴౯㍹糆⋽硏㚽晫岶竛榍㏕ᜇ搀ྜ〲笆⫺㦏瘕㝻央緛㣄㏓༘᭪⿵㻭羗埿糈㷧渄峮杫䠏⹐漘㗏泯㑽䠗ཽᦑ㷱国姒抋䮏埗㌆笮⿃㳽䮶簈喝旵嚥䤻⍓䷌俛Ǿ少᜗㭱硶ႉ㖇䷖坧帞簛ᮍⅻⴘ䰕业㮝睂⻽ᄙ㸙㜟嬌甓ᾌ硗相䰖汩㋽殶䱝຃币࿑༎縧ఌ᫝棳⭆渣娝䤖ℋྋЋ垈㻾瑻᤽㇐廥ࠕ㗸缕䬇ὺ⮃⎭柊䬡泋崽寗൫ܼᦋɲ՚籓㺆今䎈⼜琫⚕罒杠௴甬ᢠヒ⁹㝇仭ങ氁⁽桍劗˨洨ⶨ偠㈶ᩤ壺掔ᜄ⡸㬫䱌岂#摊盈岝䰯爑碎᷽嚐獕㥛秕㧘ᇪ吆沨翭嘻ẻ礄ϋ汜涾类㐽㿞⵸氍啻㉾挷᤹䶋溼ະ檱悓瀿ʙȎ喃侭哭摆⳸➁τ矬㥮攧夿䝟㻾ᰃ澀祝潷孙技䏙眆㻦簛䖿其⻼啟Ẑㅑ䴮䕼㦊㐒㞖㲁摇ẵ䏒◛ܬ激痣熯竽焎ড矎㶑珛஍剖ᨀ宻Ἣ㵝冷娊आ璲ཻᱱ疇嘎ӕ√柤漂童嚮⻨厖秊㟏䡑漛同亞㼒᝴⵸ᳵ槗噞ഖ揄㛅弱櫕䯬௝᧻染ὣ潓玻彜׀⸏ུ㪬榾䜾൘༑口䱗娳戗䮫㔞ம俓Ổ瞃桮䲘䈔ᯈ尣嚽儯٘滆帗࿇丘犇ࠤ᷒燲ᎎἜ灾䢆壘它ᆿມ㢹溧ಥϙ嗨䐄嘼禡燯Ꮉ瞟㣞短㹡狷吿▓㈍坢嶨緵晇佟匏⇩⺎㴜㹧剽㶙燢埉帚琣灏ǟ劃⸆。溥溻෍憝⬛᝱岸痫嘖㳜夊氙癑㤹戛⼼峼Ȁ㜤尸㚍焯盙羔㎿⹞婵染斌⮓㴂㏵嶺㫫䗆ࣛᾚᮼᎃ㰉溓ƽ禝㗻ី崶綫䏎寻⬍綴囅㭗墷ㇽ斓⦄瞪徛㳋䱂᧛宜⯐⺢㢥羇⡽䊔ᶤ㰕嵧か䛛ࣙ焆ᯞཙ報瞗⻼涗媗垫砖筛厮柟嶂簛ˏ㤕旕囅孵⻥ᝫᵲ睽窯㓜椕篕㟿㸮歷ኯ₟嗱䞋峖爧䩏燜࿝ைỴᵭ敝瓿瓙䷱࿽຃㜋椎梞懄ൣ漏㥍窗⿌ट燴緮ⰳ埓夾䠾缀ᶁ㎁䀝篗⩜㦞帚⥻巉㏛單篙⼇寅໳㪞態紎绛瓬柙彠徻嗝୚戍溵฿㦽恗ѝΑ嘒氃坎箓厎粽ᴇ叼橔老瞷浞℟巾例渑繓墾⃞㬋䟧㜸絣橻᯽䅷玙ፂ㼘焷崏೘⼍斺漄筬涧ῴ㢞槪俭嵂筧睎㚋⌇䟆Ṏ㏕汏ᱽẘ滫栝⾑瑕漿熛ᄆ柄弌籆竣籟欓章➏崈爛䲾懟㨈珯ἢ弓柝⢍紖Ϡ⾽岜瀧琿ʝ䈄⮰ɘ祓旷㍞挗ᇩ᝶㶰耓砗䦟娔⟞彩崃憷灾䤚෪㍙㵞ㄳ圬党叞⌯柊଱䕤沾ᆬ䧳⇉Ῠ汳烴⁻羫僩䦒㰈㾥䆕ખ㄰ᾦ悸湐䕮ᐦ〭׻അ毉溁ᱍᑰ簑⅏乳奢簇ᔫ叆傤俁穩橦ᒽ穢慿潰簠∥妘℘䆏Ꮘᘶ⎇ⳤຩ噦⨆撱Ⴡ㵳牞൘⣉⻜ᙺ㦔ؼ䕝罺瑂呤窑⚘㻀ᆠ㴶㩉ᯫׁẤ䙳䮩Ϝ䴙䄆ŀ ᒖ倠ॡၞ〲Ơֈᥨ栧控ᠬƎ旧ິᙱ甦㭀磯吆ਾ㖁䢟ṉ㠆ṇ㵻涯宏笑Ꮴ堏濜璻篎涛ጒ䯺床砥潳罽䔔瘗śᲱ爻卆璋ฌ⾹恅緉䩿ᦜᜧ២紪緰䎸㋟椫Ⱌ劝⃕緷罿珱ฒ㟹怚䁻煀ᗞ奥導䪛㹐җ禴枟䴝擡睌㱜焃禎亚༘嶽Ἕ௻愓䋿㰙毡ᬠᴳ㽽姾拜減⎦࿎籯悶㯝۰AỴᆜ㙞᠙▫ࢇ絬⾉猙傯ᾦࠠ䑏磜疜䰙埦羚簻祿嚁嘝堞徻㺐ᚏ痟݀帒Ẑ⾢岛硑嫾᠖ᨀᯫ㞮㜽廣総㯕瞵撛呧⦎姍㐙榐帇࿨㞲缹ᛵ㡈磦懿擺䰴㼞妝⁁နⰏ俬翐時縺総磺䗟慿壿Оᣱ朚⸑娭㟠ᑋ羂.緽Ǘ琔ਟ嵅޾⼝ᡙ算耆瑼矜羉໻㵊秥猙悗删傾揝嶘૕瘌绪㷃⾕⹫⵩⣍ㇵ澙 Ἶ垔ǉ綗穮⛠ᖿ圠亞搜䬚ࠪ嫬⁊翊䄒Ʀ絈ڻ盀፿嚠吠稣ป⼢〲濥䁧羞尶䅏䄊կ戠ᑀ㓀弢Ⱐ煢㻡䁗曄䱽ĵ䇓祕ᗯ撀⥈ѡ么〣䜢並䌿⁳⥖ᑤɏ笷狷満㳟□⬜㘥–倰濱䂓Ç㺌ϼݨ嚷瀈០羡䂣ᒘ厕耀÷䂄ॻ嘣ⵎ䩎㄰დ䈠渎塝翺ᩴċV₀ÿ㺣㴷硇煠ᒧᥟ୘㔜簚⾤栎࡙ႇੈ䄤ʂׄඈ䦟區䖡簝嘥ὡ倷⿠偫罛㻮Ͽ篗灷䈀♨☠㈠唧┠б恊⩐⃉᪁̯砸࿠᪟妀䈸⥕焤溢␶硁㻊₳ȉɨք௟斀㈟ᶡܢ䔤尩ᐳత炙₷瀷̜ռৈ᣻䮠䬖Ἕ⣺喖㐼毭傎澐Ł編㦧瘳抗問ᰡ榬ࠦ䫒›ᡟ㷂煕⋀䥴ڏ矫惻䄊ᷡؔ༦戭哨塅灧傓绋ɒڋ痄ᇐ㠰幡偣Ԥฮᐺ恊ࢅ慳䅾́ݴ৘኿唕㖈ᙣ猥夬ᠴ塓䡲僥䐿̲ٜ२᷁ր愠㖣㲥䠮搹塄ࢎ愛Ǣ䊻稼ඐᲐ≰䱁䪣炧⸩⢂噺埈䝶Ầ㲚塕狭欓忿㬡❣ᠥ‮娎ၛ偷⽉繝㷃ᯡ畝洇兠玦ⶌ栦ᤪ栿瑟ੂ儏䆱ɵҒॷ涛ᓠ晡⍢䂦爮氻が桸Ⴑℰ䋥ڟ璴Ẑ㖨◡䝢୑ᤪ㕌䱑ᢔ傖℥緵ٮ⓴ᮔᖰ凪㵣倠ഫ爼㑀⢞ㄜ䈆䐖ٺഴᜀ㨰嚀ણ劤ᄭ䨹濤៛宁⹾籄㯇匔ᓷ䙏ァ汣碤ጐۆ網₈ㄉȁ䌜㩥疯晨⒀殾檍Ⱉ㖢䠡偞ᢜ僰䅓ȯ碖಼䓸㣠櫞羢堙␧爷䱓䨡ㄇ縬ΫԼൈᴨ㏠䖁ἢ຦ᄩ帵ᡇ₝炼ŉ䈶׆ຌᬤ㛆ᮁ⾢ඦ縭㸽摄䁧烞慿䊖ܞಐᜟ嫰怱孢Ꭶ愬嘶Ɇ㡿䭙慘㸑ٔத⤸₟℮⃜ᮧГဏ⡊窯⃎خ㷃篅狛慨㙐糬杅㖦☖䄷偑҂抇懫̞ҁྜᨘ⪠䄁Ⅳ䎥ᰭำ㑆ᓙㄏŵ䏠䒿∲ế䑨峡ㅂ侧悬ဿ則䙒ऍ↼⣰䚆ஜᗏ䬨溁㥃徦ܪᘲ᱄塸焂ᄦ䅨䚡঴᠈⩃ユף溧ᾕ意䗹ᖲ༮纜㢑ۑ।ᅟ呏Ҟฌ旚༩焿࿬碓ܵţ塤冏猄淄㪀瓞ߢⶤ磠䤶告⒞傾ℳ冄䖌࿒Ⴤ【厱C抦咩,ɝ⒙ࢥ䨹⋀䖅ঢჸ⽈妱⑂ध嬩收ၫ墈偂兙䉈ԁਜ័⋈励杂⩧䤶䯉᱌䒇䤕㫫㵽ۂ઻䷤㿟ၱ庭‥玑ဆ綰ᡷ⃡䘼⌡㫥ॺᤸ㋗Юᇜ䨙挪椰䱄ၶýᄽ⏤䘹ಲẤト昱䇂㤥沭愺᩟ѵ僨ↅ䎊䖼࿊᝔と嗱箣㝦Ἥ攰積⢑䢬ᣆ⋡䜕ࡊ᷸₈䥱卢硧䄪唻穄䒝僠ㆥ㴊ѥ਀ᣘ㑷㿖礣࢛嚯⸶S㡸䃽儠඗ܔ຿捀⣯ఎģࠦ伪⠼❩㣘❶傯㷑筤琸⬗幇⸀䔅䴈缗ᐌ柾刬ᰰᘻ糠夔ᒢ港僇╞窰ዦ䪗௉柲厴䔹䋒ᘆঁ㍧毯好ഘ憝璥ᔕ室橇䙝ㄋ刐出䖒ບᖟ䳟ⶱ勂ὥܫര≇瑨⤕樫⋸䝀嗂ᖎ庨嫱䇌墥䦩ㄱ⻠ᛅᤖᅁ䊉䖦ॵ愸ⅳৱ楜㞚擐崿暨汦ళ㆘ɯ策ྦῴ⒠痑⇃潤䚯嬵穙⑱ࢶ幵㲥儙ࡓ椓䂀䍑‣冚嶔᜾桖⮥ᣤ庝巉䚑൛湼⁈兑⣣㯺㗕㌽⑞礤壔兕䎡䝒ദᏴ㫔㧑㻂ڤ瀖愽乁摥儑冈掽䖂ᇦῇ䷰妑窂㼚嗒圴၆岓ࣱǘ䉚穗म᳼⢰殑ⶼ⮤ᐬ眸巪Π䣀䆣挋ܯદᩜ∸䚁皘妦䠪⌸ᑐ墌磧㇅䈷䛈㆔ᷠ㣗ߑ⢔ᢥ圮漷癗㲘⤛亱␇׌珣悘ⵏᎾ⤃䎘掭㢁㱂桚䄞煠掏ӽঊᩄⷈ向ஂࣤį㼿ቓ粂䤏煎⊊䗵઼ᵸ⬤搱掃矧灮㰰䉁塬ᢱ煁䷧䔒తᖼ㛸云䝂珦ࢮ唵ᩎ桭ӭᇪ㲷䞲牺᎕⫱㯌ⓥ䁬洶ੀᱦ⎌ṵ沀Ҍ癄ᱵ巘利搣ᒦ抶弳斡ᱢ僦৆搑↯୮ᏸ⒤奱㈲໧㺩缴ɟ璈䒹慦ጏ܀䯲ᓢ╘冱嘲嵤傭ᢳ䍮婇Ԃॳ掘⓯ཁគ㊤炩ಂ久㲩䝂寯翞ᤕ帵抦ܠਔᰜ㭠䝡屣ޛㄔḎ兆䯆䓃慁ᘇ㥶狫樽䴤䠠婣垦⺮悿ԩᱳ惯য⍌䝩໬ᖂ⻸缩ਲ਼፤䢳⤽ी㲕Ⓞ慆Ꮃ䝤ದḂ㐀己䀭Ņ䰭㴲㑃籪᤟憢Ᏹ䗙೦ᵘ♄䩆儝㹦垨稾幔ω估Ǆ挴➳௾ᐸ⾈我σ紥垭Ἲ⑇㷅ᬲ䥷捥穬ཀྵᢼ㿄嵩䆳俤㊵㼻汆沒ᣯ凈挆▴ແ᭔⦄佩稲ཅ屭ಾٙ䉷䓟ঌሿ䒐䣑ᗢ㊄羁欲㍆⪩精᱁㊗⓮๴⋒╨从亨⼧̱ĝ៘瞨撹Ŋᑱ潏㙲˴㯠俩ἴ㲰扱泝䥤ς帹䅆粏┉⃕፳ޢ䢉ጜ⫨曞ᭂ㱆㹭朽祉汣䓉∟ᎈⓒ䨥ᲂ␴汑䠃᳅٬䊳煔੼ᣇ兤ኄ䜤䠵ᛲ㱄䝩津卧岨椱≅沛彾溠ሲ␠ഔᆒ㧧ᜑ徂筇綨戉⻰牵ᤃ䦱紮䚈䦯桲⍏ㅩ㴼䯙掬ᬻ㹘⒔唖ঀ凬Ⓤ佮ᛊ␄瓩⾳㍇խ娷祃摠ᓚਗዅ⛬ੵᭊ㻄糉瞣ૄ敩䊲ീ桿ᓗ允Ꮺ䘇ࢺၼ㉄婉ㅲ扅ப凧ु傉哞Ɠ絋䘨৹Ⴢ⋯ᛱ昬Ⓞ恮撷䫢䪃睸挞␘і䪆ᕇ夤猞吲ೇ䐅┿噖牫䒼৩勓┦䡁Ṓ㫨籉懃ⅆ汯朴ᅓ剿棱⦑句☸䰕Ꮔ⁔瑉秲狄卬䦥ՕҎ僸⥏≺☐䬞ᗊⓔ有⢳旄൬⼺癘橴Àॏ洢䗨䨖ኅ姻⮉ᒭ淇⢮⤏号ቬ缳熘巔┴䵚ኢ㲀俉q叄橬㲱敍ᩫ擆擏措䟊䢭ᡊ⩔綩ᣳ็Ὤ㔿嵓ᒌ瓠榆户┾侥ບ⿤䖱湲䵆祮⺽Ṑ婰哜ᥕ⊿┎䣍ḟ䉤䞉汳৩抭䢲桘旋⭺熞㓗ټ㐭⩪Ⱜ嵑ඳ緇ቨ〄ᵗ⊒䃖㈝⦿ᤐ朆ጥ仄ⵚ俭ԛ禨⬵篴侰墶䊒挰kढ滀❇㵞゜ՙᨐ榼夼晸嵘㻪掶ˋষ⭳卸䌤纜䵚嘲撧噍ㆡ⽝槌叹◡ढ़ᡢ㑔榞䙒ׄ汪ᚿṃ㑤㜬༏劤窞䱪枪㯸歡㿲⊅箑洰湘寞椇⧇ኄ晡䭞ὣ䅬弱㝝炅⮤↷楐穧䔇䧁㈭ڇ࿭ᇊ⼔笉彣獥൪䂷䙏撛ང䤻挻⛄䶫ጄ䀬禖㭲ᵻᚓ䮉ፅ឴㾊⦨Ꮐ杧ऽᄙ䳄徑䧳尛࣮㔺⍒䙹䒥楷勏穯༭ᩢ⤴䂩棳䷆朩耀䭓澷ⴏ㼇ጹ䞚ཝ暲⇐惦ⳓ宦㷕ƹᭅ橤ഘǷ㍎╒盙႓䊀敹㙳䢇˭↷⭇䢎洞⧸㍕ⓕ䯛Ḅ㫔秚嫳䶨Ӭ戾䭈䩽㣬䤮厣䙯甮Ῐ㱘缹揃㎇ݫ఼ྫྷ剦ԅ娉⍶摐介᠂㡔捩䮃欥ワ涹൙ੱ洁৑吕┱䰫ᠮ㥰䡹㉓磃⣪䧋⍕牯ᔎভ㉁杕乍ᇚ❴䢩䉒涇羫ᶿू癲焄姿匤昲爹櫷䈤犩ᡜ䝄廬ስ᭝皁཯娇拎▚䧙ዖ⎼教Ƴ⪥僬㩦祆窊甈奈吐枎䮇ᠪㅔ殩痒㖅ⷫ亵⍓ᩯᴟ३ϖ旳䯻ᢪㆼ懹噓◄暨熲絏粑㣸㨎搁昭ᄡᵼ㫴䮉┲⎆⢗戴湄牦䔝㨂㶚昮倗⋬㴐変䕄ᕇᥨֹᕝ準⢭妭䋖攆䮥ណ㦬渹ࢳᯆ姨㔺睁塰Ⳏ㧠猝易䨘ᦚ㻜䁁࣒䶅䉪䎺䕒ṫ岬⧇㎷䜑䳍⢲㎄桎ᒳ㞄ۭԿ奈ڞ碼奮劂䠅䰍ᡶ⋴煹䌒ㆥ䫨ᢹ停湧峊㦕犉曊争Ὦ⑜丹⚓戆寨ᆵཝ亅㲹槵獝柆༗ᯮ㟼䶙Ɠ梅׮ྺ᝔㺘崙䤳珻敯伃ឨⶄ澞岒䨅⵮⎾Ř䪆峘稁䵑政௷ᚒ㻔岹䯜॥௪┼卑䪅┘爄玡➿䳗ᘞ㆔潉䜒冄壩㞹ᝍ并ᢪ禎珿曕ࣟᷮ⛜徙ᵢņϮ偻㽕剸岸姎⏠ᕐ⩤ᕤ⎜䠉ԓủ恊㚲佐㙺㳊㊸㷱枊㕹敆⪴溙㝲ᒊ碫劽畄繤ࢶը㉍敜䬗ᕡ⽔哩ړ砅䏯偼ṫ劔岤榽獙柽ऀ屒⭰砙羓圇À憳⃀皛⒧榲珸景仦᜚⏌䧉֒Ӥ䤬ᮼ♗窐䲴㧂㐋䕝䬬⹪⾐敉Გࡅ燨窳͞㙱Ჲ祣㑇☙䢄ᕲ⸜憥爫䘶⡍灹䍘Ṡ䊰բૈ❟䰨峡⇢冥ᑓ㖆篭羱㵇䆀紗慠ੌᙣ䴠噰⁂䐥₫涆⑯夆䑂ᱪⲿ榉㊂ᕀⵧỞ㥢娥唫⾄矮疰彊៎˺⨘ఔ㮵䦙ဖ⯜厥ἓ攷㩋徻棆八᳚䖣਺ᘘ䯸傄㧢䋉ᆲ渷翩害敂冘Ჾ䖢ଽ旑䭍ጞ♼沙爝ᶇ噭澸♈嚞ޞ姛፳族䥠堑㎜稥洒祆珨ᒵ像ű紂禤ପઃ睁⎯䙇⚹㢼徻禯妸ᙍɐ壻ᦆᇴֹ䲽ݯ䓰͞ᦂ㚆∗咡⥑ⲃ䴓ొ捰始࣢棂崄㵮癪慀ؕ欷⑟ᅡ墤ᧄળ⒟侀傑㏂硹漫∆籈䮴◷⟔粱䘟஀ᔽর娩㤌欙孳਷浪ܲ僕㊌Ӟ䅙狐ᒝ䠽ኘⓌ亥厒攅俩ੱ⃕Ი匍㹧૊ᗎ䰈勞ヴ泙Ⴋስ䉏侻፟ṭ洀凮䭹⑝侨幆➐剥Ⲓ⤵ᾑⱵ瓋㊑༭䗨䨨ᔗ਽䓖㾲唉Ⅺ嘅塎婲籊繸ⳗ爜ஏ❴⤘坁㊨糅嵪⯥ᕍ㪸᷵ᙰ䳹╓ଂᐼ仴僑㝲媥咪斴曨摷᭐了ㅟ奉䭸ᘀ䴴勱㞢塙ᆒ漵獎㎸䃜㟒თ▩㋄ᜠ䢸勎㢗㽎疓䠷叩᜹浀䌲抣┥㊡᠏䤎᲎㈷ⲾᲪ嫠䧪♶㝈兵Ⲳ䗭੬ᜐ⸷ẁ㤂篥ᇪష乍ࡿ僑兹狀㥍୘ᗔ⧃ၞ㍒斩ᳫ眅桎檳ナ⺗拨סਵᚤ⠤儹⾜摥ၫ䰅䅏䡱Ӊ㦘㽒⥚珛░ຌ庱㭢曥崫䦶ⵋ♺⣆榗狎ল䭌ᝪ⸚ᣡ㹔䓉̫➵ⵏ慱Ճ᪝拟㦯ଡ଼ᔫ乂劑㽒搉⾫电䑊ᙽÔ岉㌘★䭆ᙶ⭷‚Ⅲ箥ഒ₄⛭殶筐楤⌃╿㍒碻仵檩㓜彅䤌㡴佈δ棕祥狻☏፾ᓾ⸼夞㼒珙஫⠆㓎屶Շ庛犦ᖟ狟ᗱ䷇ᢈ㖪清捋tٌ㹶矵楸ଗ┰⭎敡⾲妊㙢椅灪᪷䓊殸畅֒⊾榧摗ᐻ䠪傞㡗ᧅ忓嬶渪發⣆䖙狒䖚ⰍᜆⲔ媑⨜榵ཊ␶烉百䳕火䌎冖⩚ᘱ⨿ᴅ⣪疥ĥ㫆᙭溽拊Ŷᓱ䗫⏆斛ਲ嫎⒗⢵ы᪶䛫༅住ᚚ狠▒⪐ᐷ䱪喥㇝ᥩ♳┄㯪屸烆煸劺喁刬呚⢗យ〪礵ᛊ侵ᛎ楽潍祥⫿ਜ琌嘫促ᚁℴ曵翪縵峌煶㋙ᯈଂ旓猽㨩ⶼ塟䦨疅䳓ᴧ㋪䀻䭛㹸櫨ᕦ䭆咺ⱟᠭ徨䚵⩊婴彊ᵻ勍㖕䣚喙⯸咹⤢ᗥ㾊䡑䏋笷໋屺烑䖙檠ַ⪱喍ⶒ壵⠪穕佋㼴i祿拖╾㳈斻抢坬⧕ᇎㄪ呅翊↴ぉ䥻૞䶂紙ᨀ欗奉侬壪⵪怎⢋侴㋉極䫁ൣം㗗⪅ᖳⷺ姦⋌婵橊硶㋉セ䛒喛⊠秖䩾ᘮⱒ岭㮊奕睊ᑶ樮㵼͏䕸拧ỽ⩞噑౻惙㚂摅㞃疶ⷌ㙾೏敨ᬏ┪⭝✎ⴻ抵⹰䖵旊噵筋歳䫏禓㲠ᖪ樿ᖻ⽒崭㋪䘸㈂㙵燊啻囆⶞嬋敗⭃嗽⥖儕⣊斉䐙泶❈究㕍岐ጜ⧍㏲夭丬洍㜸瑅⥋⡴宫印䓏滔櫸昔剴喳坤唗圿Ɱʝ澛䩪⺠Ⓠ⌥ᾁ㪨J⒡㋜ᆆ㊲喹崸㒷೪佰獉ֳ䳊仲璊㢋ऄ嗌⮲仑ὓ⋴㑶ṿ໘ᶂ㫫礮⯏旺⮶嶽ⅺ彵⹒ᛴ⑎᝻狑⺀意㖡⭵ᐶⲊ♅⁯⋱栲滵坋䉷⛓↋㪷ṓ⮲嘈ⱈ墝⬺䫵儊㋴᫬杻䫄䵣⬋疒䫺埬⻖教㦐圅ଋ億䛐ᜋ⻂㦐ジ◃⬟唓⦎徱妸箕劳箴ⴤ♾勀絤嬕㕲樨嚿⫬偙㘦䒕ࠒࡗ杈᝷嶩թ㌋㗪䪇ᕃ了刵㖺惵ᔳ㚚⋍ٽૅ⫃笓⧰⪔⚵䳊怽⼄崭勋㑵㥨嵸狅䎕櫘ฒ歋唬⬒另⏊璩㼝㛶Ҋ噲曑㦈䜅昂ᨻ啥⭢偅◒昵爻㍶⢏ᒼ⃗橩⬗ঢ়䰁啐樜奱❦昕㉊ㇵ盋ò凋捹⬔椫瓘ឹࡆ唑㺬嘅洺汕ⱊ䝷ʩ喚ᔝ൴欅擶䥎坺⯺䍕㻓ふ問㽰ᫌᕯڻഭ䮟垡倞卪Ⲧ䑕搓拴ໍ䍽䛇捦䛓甩᩷╗侁劳㢺ⶥ恋ᑵ䊍Ẽ㵚敩櫡三狈។檃᭡う罥㴋ㇵỎ౸㇑⥿ێ啊䬪㗟〔庅偒时染㙖⒏壼滆厉匀ൿ嵼㖷䡺征㇆擕㢋勶粈㞻糓厒⚼痉᫗◃Ⲛ娳㌆紭殻᫷棉❳囃憈䉗䨁樾㚱⦹剁⺆敕⫲念ᚌ畱僝畹䚱ᔹ㎫㩝䨬叓⋆璵斫ỵ拍ͳ盓ᆛ㌔≪ᮖᔿ⵭ᔣ㜆浵箺单㪊㳳槅獠ᤐⷥ⪣呠椮劁㥚盕俫啶䦈䲱㻒䭵笊ⷆ橢㞨䣖廵㨶熭㠪ɖ䁯⳹勀᥺᳚时Ⲓ♴溳ṕ㞺嫥⧊䁗᲎⥼ᛜ㪛䛡▾᭦㚍伇ṱ⮶揭ṻ侂窈卿◜ͳ⛨෬婦㑜ⶩ峥⢺祍Ἣ矇ඈ羦䧎慦⛨ⵎ歰㔄檈ᙋ㥜灵硋ⅶ㿊竲姭ஃ㬃燵ᬼ㕂⯉壃㐦种ƺ渷⧨狸䛑歴匇ⵡᬪ嗲椑僫㋶卍䨪Ⳗ仏瞾旕卶㋋唽ᩉ㔺欠埊⸆䃍ֻ㱶碉䋰㧑ຘ嚠渊䩤㚴橎徣㞆坕౺㉕䯊湿ᇉᕩ曮疷䌗哲僙妭㝖爕絺懶ඉ˲ᕕ玞㬍ⵙ嫎㝔濭压㼺熍䊋๴㏌⓼םᮈᜊ浫媰㛿⥡嗵䟶崱喻㺵惋㛹㇃孨㜑妁嬌㕗⨆倣㒦凭㕻撙掎曱㗕㭵嚻䵅宓┢棍彛⧼挍⳻䯖羌糶巛獴⚯文⫗㗤槽尧⧶夙愪䟔℉ỷⷈ⮘ૺ㗤ᬁ㓖樱堻㷖炍㬊᳴ࢌʹ⇑⭩۩Ḣ櫛䓂⣵得䎸噞㕓侙⡷損區㶂笁痌疩៴䋜ᥝ㲲砶ᨋ紉柌࣋ˬ戵⩖㹪抹᝙䦄嬆⎚彞屌庇烕+獆䍥劵淰㰟㙐氣叨☦弍ၚߕ絉䞹痋፼Ძ淲ଝ㑀⩃宛⧺孕ߺኅᾋ泲緑⭻盺ᶍ檃㓒灅嫍☺怍㳻㪗㞋ὰ㏜宊໇╗婽ᚄ毡彎√硥╻䞦圯竻㏘印㜊㉘㯨瞖涤啳㼮咍ᣪ应㯌ㇾ忬㭻㴩浣挹㝮浺岻㭒羭Ⓕₕઍ㺷ⷎ継泸嶾䰜垂榞囓㗖䩽ቛ㢉侌㻳绝୰᫬⵺Ꭱᘮ湙娩䟮仍䓺⟵甉ဵ凔᝺㛔ḕ㭬瘷⻆徝⼮甽ɚ䦗䲎ࣷ㷔䞔⺨喹㬨㞅泻宷㛆惕漂⑉吪櫲囊㝿峄淓㫬׮湓嘧㚶罍Ὼৗ漈冱巕ᶟ曰棖獳㒱⦛娑ⰶ篽ᰋඕ笉䪉㏒⏙㪪旝⭘㙂栬ᰕ⅂倜ऺ㷕܋盵㭞ᖖ猏奪⫟㑔沽怇⋎䥍䟚䈄㛈ӽ旃ᮘ໐㷗㫔盈棶坥⸮涵㾺℅ɩ嗿巉㝤㲬ᵔ筘ڂ䲧劭凖乽医Ҕ眎ᇷ寍សỴⷜ⯽圖並兕㨚䉵啻禔⢉໾䅘坷䍲嶗揪眲榉吷⭒纵Ί姶⨍粼৙⵮拿ᴩ檕矎櫶塻㮢媕⫚ܖ墈現௄ྗồ㶃䯤ᙫ槮拷㓚噝盚儵♍௷㏆奼抹ⷁ娦瞦泠嬛ㄆ崽䰂⁔਋ᗵ᷊澀⻄ᶍᩰ癍榗嚑㍖佝哊瞔毪❳篅侘朔絠筙璑ⴧ式⹌礅割ු䖋⑵㷞≤圈㕲媠柅械᧭⭎䋍㦛熗嵪㣼埅掊异䁗㯭瘇洟኿㻶伍柚昖凋㷹⿙⍧朚㴬ᬹ畕ᚩ孳প䁍枪吖㐏៶矚ẓ僈巾⯶睌涥峻㮎䉍墪㽶歋絾濍྇㼕ֱ婐坦棛嬻⅞囝┛ኀἋ毻䵋㾞⪹縉᭎ᘳ滳倷㦞屡硚䗗渍᏷惝佱伉縗⩋瘏潐涃⣦义ጺท≊߽毜⽻㕖絽媀⓫榪媗㈞幽栚熵⼉┾埘䗟⚥縁᫴㠅ල堯ⶪ燕枺䫷ᱨ寴◃羗溻㷚寤嚸⥏壠璺班㹺琖୊䁴毆ᝦ漎縎㬝窕湫凓㍋⢝氛㠬␎㻱ේό溯渝簃盰滀㷠琞檝勺簬峈烲㗆䮟绘疿㰓皐ᨙ嫫℮䐣〛ࣤᠺᡝ槄惰䆤͐獛㞨ṟ哻㡾娝䐻彵ᆊ泻ᛩ枔弙⸗窥癧࿧ᣆ㌎䨢刵巵㦫ㇷ䟫♻漦㩵⢘眝猾剅େ‘應叶稵ৰᅤⱦ➌䍐細宴煾匆⛇㟰㲱Ń籦呓廓栠檂䐌ᷴ䌙㝽⇾䝓㲖窈囒晃喠䒦䠦ቍ瓂䇘òցĸÀ䳜㴻◺ᙅ庤ᢚ泟䒆ɲ㒆ව٠䴱峜㓞寁㥔䀧䱐Ⴟ⡐ん瀩㩚甆旹仠㥰⟸沃洭ඕ暆㧹ŗ−䓝߂ᐔẬ䡐禁䣣掑振฾⠳㜻砪䒏偻۴悮浳ᬙ䞸䜽撦ग़ᨹ摟卑僁ዃᦃ毡ಐ儛悈݁䕅㲧祙䔌ᑐࣩ᪱∖㸲ᑔ䇏ⱙհ灄ۀ䭐ጡ樹牵䤣ञ傔ʽ毨䏊éֲ෠戠怀ঢ爥␮৮ᄋ໾痸䰛呓僄ㄨ流充婪ᥚㄹƊ户ᄔ夋ᨂ㯲㪪᩾噰癮崠⹠烢奎ሬబ氷ኵా凗喲ᴔ૤ᶧਠᕧ⌛磇剽Ꮊ筁๗桍ん畷桕淕䏁睮槝♲⤦䀡\"ᠡ場ќ禦ヒᧄॲᝀ⬌≰րご᩟幤棥œ⌦灍ಽ䰣浧䓏⡬ݧᥣᴹ⤪璕╛凴䂾䙀Κ᷒䟽媱奤環倢㉤稠撔栱⒆ᴸ䯴旄瘆ᮩⷄ㓃繦キѵㄮᙒⱯՊ┲䜪ා狤㍇㉽㝞妥潢㳮㔃ἥ夓⇻䤣燣౼ᬉ敗当㓀䳁柣烠䠁梱ห䰦䅨⃗犀᷷Ґ㑣䇔㒯㌽晑㨵簽.儘塬V䅸㠨猲灃⒦糥婡㙒⟪ࣨ笆搐䙠 ࠇ噛杶㵡⇞ᶨĿ౒⦔ӈ玂Ѡ⪠琠ᑵ繟粈ᩄ➘䎼䛫ഉ䮉Ș盈垡ᰠ攛⬸䧿⤱礄竕೨䟥ෂᮜ㠢ᩮ柀盡窡ణ䀯㸫ਲ਼冢偢憄⍑殴㨰ထ幃仧彠∤Ҩ岜䈳P䤌䚡ಉ䭑܈ᯤր狧揁ಁ幑䊔㘭὇揀縒ౣ癓ᓚ଩䯀᱆硬ࢸ怤⊙⿖㉒ᎳՈ䵃盂ㅐᚩ䪬穆ࠢᢾř晃䣶ዖፆ紭ʑᢢ㩾ᑦ⼽䅧盂⟊ᔪ䊑多ৡ⍲Ő䴃䞇挠ٰ۠磀ᱭ撽ᅑ㘺破䧘¤♿䂙᱈Ä牥ኳ╦㑭梻Ⴉ劑䀳ূ捝欔俴䞂㶂ࣩ墬抡B碻奛䨤֬䂓᧶♿಩ᬾ喴痑柀ᠡ⟠‣#倩ȴ7烉ħ䉄߅່Ṣ㮰潇确粹䥟犋摇䦼⎬ 䅊ᣲㅐ੉䪬デ婬変ㅚⲞᓡ䧄却琪丹䴾呂䃉晳唣奯ԉ≘柲⤒摌吖㏤亠ڒ㬄粉䁳⺠幀䪻ᕑ⪊哭⧚厩䅜乩Ẋ㠄碩秳䃆ᴙ᥊畕⊖⋏⧦ጣ❴佥ᤇ汸慁䵚Ӈٯ伽ㄮ媔攚⇹匫✏ఠ̓͘ኒ暐䧹ㆃ橁丵ḷĠǰ၈但瀢᜽䨨ᰠZ刔ក໇焛攼爨咕暗桼䢙ᇊೈ树੬现㝅ᕛ̚䀧䍕粗㰶烮➊⁕᫬㝨潑箞䙧匪武䀯㲻斫↵媞ే᫺ぬ㠑ẑ䴨筠䰥縦瀧砬⢞弲绒晄cᢰจက▝滭埑縡㖣㔮噜妣′ŷ˙ࠄ৸ଌ໓姹ᬘ⠡氁嚍殈࣭ó䍮మᨻ䉌牗ᣓ秈溭ⶀ⹝ᚂ‿悕㌪札佋ᵶ㻌械⨐ᲇề䭥籖᮱၌做䃑v䋪૶㻯ݹ䇘㶇窠ඹ᠌㚒哹姐砶枉ㅻ᧖㑨䏓¢ᚡ䎿ᘡຟ㡘䂸玑昳䰹䙜㉸昏㵨ᠠ㈡✥洬㊅≜᧋搟䰥༹侦㈥䀠ྠ秈㍂㭱ໞᰴ㑜愹敐⒆⣭溻⍜ဣ೬㌵服䐂ߚ㏒ű右ᾧ坃牧ፗ焧㳾⒊㐕ٽɯᲆ㒈ᦹ瘠珡㝯皻⒩暛㣰炎厜曢䀧␶㴌湞⯓ড়笸⿔筙λ泲燿㎒昣䵋Ჰќ浹䛓䔇叛㖽歟嚑⳱始⁆暓仒䏮㪦Ù淓犋加䮽穗碃㇅ࢯ珋嶠碛ᱬ㘌橹耓㾇独Ქ䃜嚔˨㧒琁未执ἰἰᕀᦠᴡ燮଻磤亃ᒪ㨏䒉晓䷠塡㇏坙尤吶䗬Ọ惛ↅ㳠ᰦௗ岸Ⳑ宁㹶ბ柳壇➬宻㝟窅≄税玐⚆䱁ᱠड़搫⑓ㅦ㙯䞻睕ẙ䈬稄儖懷䶓狾㜆㿉圕笸兯྿卜ῃ潱⽏Ẽ屰ၮᶍ滯ࢢ➀珱羢ซ為㬪䁓瑹沼刌ЬṐ㘕ⷥ梣⾛糉㰻⡓炆杦Ǚ͏ⰴೃ段⛂㑁厅ᐚ䐯伏函珛筷ഁ挨傍ᰘ㝒丂瓏㘌㼶㦠ɻᘤঁ摨◐䯔塂ⷠ婠䁀愾嘽̻痖廉ἆ䂐ᾙ缟ͨ篅㙈ỷᒗ㊮䧽漚㒖ʖၘ⦀坹Ơ瓣柫曕ⵉ㞢笁敫ࠡᎬ㞖೫⦓ቌ㑇桮笫ݔ宠䛲橅玣ᢷᚬ磋࡝䧇澆憱崸ᬁ痮⨿憃㻮喭㊻忷㉼෵⏒⃬㻯ᵄ᜴ۖ婡囒糅堓䶷孏唔㩧妞匁旣ᵶ籮⾤寀Ẓ檶䯫⮷䡕䐊岁႘㝬昍䧏櫚痄婾櫿㹅忮⻲⨭␌ၑ࢕奡᳝৤ᒂ࿓ੱ㨤湉戠唷楣呹(㆒࣯㨘ᐉᵁ丯᤾㳔窲櫳㌱䏮㼾作䚒拺禼⎒㩛࿋१拠ụ䞹厰乍㔹㨩څ㌒㜰⯦尥ᮢ娑ㆴ娵䇫䚷₤ᅽ㓔䖉焔▧㕼ᰍ࣯习㟦㾦狙硺縮幹߻䇐署䇏䮱篙嗙氙㓏‵瘵ᰶ洮㪓ᓕ喕䶬ፊ䭛ᛍ㐊尩㒒縵䉄傷❎䵸瓞㖐῍㚾䭘ݜห棅㶇⦺橫䥻᭖䙼擐ዤᄗ旉䯸埝⽦೰㱛ノ囐斷杗丼۞妇枦౐殰垠剦墉㴺溠燋呐杍䵸峑㖜཯▻䬶㬎⼚濕㉏⢅友䰚᥌册⑻㿘睷㼁嵲ަ҈ḕ㺉⮋Ⲗ⃶圮᭾嚬涗厴ᘈᔞᘭⲖ忐ᗺ盔ྋ䓶総፼嫕㱵Ɨ嚱殩狓⸂嶰㮺繡䯋䖻痵瀹擑盓ྖʥ㵘笴嘛ⷛ濙⇙石䵒ⳏ宸ིᖓ䬖䗢䏣曒㥺ɤ㓔洩䦫塦ࢍ䱺䫛ㆀ&䒱恨㴠㢍ں絖ʄࣻᖡ咈㛔⽭ὤ㚦歇㜠䑖勧౻敔ᅠ㔭ดᰐ糐洁奱䞦檠ᵣ晆➮墾ᇕ抃矓ฒᯰ䚔⿄犃〯宲䪨杆Ꭳ怤䘣䪆ജ竑痲㞄涸寑Ă৤ఠᜱ掀䠧㢡㰵崒йĈƀЗʵ㢯䍰⎨㚱嘣⼡䀬嚥崁砭₊ㅢ䱬ۆ㋃ᩰᮻ杖Ὤ䂽楚㲔䀠䷏ࡖ濵ḳ㚴磬犻竆⁹⳼撬嚿䬒ඦᯚᝂ泹岭૆稠ఀ笱ใᱥ㢣厕䐧䒝᭣Ⴌ氶Ȫ㇄೭奈矠庢㊢䗙മ曱硧ᯎ㎲Ϲ庉̆敤ᮻ楠Ẍࣾ⣗掁刻ᖤ寱㞢涹ṓ᷶楍䠶䞑á౽敛ڈ⋐淭ፒ䛝µ峓㹶煍淀⫖ຏ䉧捛㆛琫:䌳V滙従〲෍捋ὗ岬ኔ䷛糠晨䷢䍇㙠嬞䆏杆椭紻燗㩏⻻ 渳㓬涫᭮倦湍妰ྲྀ浬ᓋເ二ɡ⣢唰໪䑲惌噡泊׻㇖羍瞻໖㢴㮺碥䔹眉渋掝㚴浃崄᥆毤ۀ繠⾠拿巘厈⋛假⎘睥ⷝ嵋㨖猜㟻櫖⮌埋ⷕ宐ቓⶦ㭐癦䵗᭜㠆碽湛≡䡂〥䅑⎍礇ᷜ㭀ⵏ䈫忧㙖炽溫ᆖ㤎䧾䷞㎂伜添᯴瞶渵嫤ೄ癥㫻䚖儎㳹楚枝䞛ᶤ㭲癩澓妢㗪瑭狨䎖崌䃗粠璅ᡈ涥᭢堊⍻嵊㕖瘍峛㧗嚎ᗹ緜熔いa烲䄭ʪܜؒ᎑絃溇卂ᑺ⩓箂༉ҍ僛怹濉ἥղᅔ㛻ᔰ㪡唡䟟྅∷瀬笰盟͇屄㯈ਰ䪛妰孂㏿ᚦⰹᩤᷤჇ懧ൺǏ㦢Ὕ䪬砡㭣௺㷙఺໯෦玚码氯⪗㮎笽䕀㺗枍弻矐䀸⼆␬㮂砍渴ᤷ㥞沽寛࿖଎⫺⯙吻漇䁇Ȟ眣溚מ㎸瑝楡庤ሎ峩㵜⾘༑㷐㭍矕漭ḃ㩔罽䄕娖㞌函ᯓᾂ㻣綰ᜋ眝氧封ގ沙屻璽瀏ࠤ濕羖⼌淥笾瞷涛奵㥖ហܛ倖䈌㦽濕暟㼘㷴偪䚹汣堠ോ࠶၉ႉ⁆ĊɄڴરᅀಓᴠ昏崥ਤ㐣✜⁇⍜刓泓廟㛮柝䍚耗>糾䇟析⣫ϸޗ䙐ˊᾳ㐞戍穮帮ⲍᳯ夢Ċ⛦倽ℎ䃁ℯ婴㳍ᴐ㍨㐗喌⇻מ澐቉硘öᅉɸҏ㋂ဘ㓀ᨮའ⇻⨥␼ȹ㶥࣐⃀䌷壷ㅬ泝矨㝁⸎瞠⢕:⡋灒笾⃌濚װ糚Ԡ઻࢖格㯹䕐㮎໱渞㇢࿆੨㨿㈶沚炧၍ڣ䉟炒媐儜⏵⏳㙐澳安౮橣什繡㈾峯䢓ኌ廰䁝‶糫浧幏㇁正产㈮ƍ籞៟儐懢瀵ܺ䃀ǈ㡷⇈ᢽ歧献㘢㩛㒒儹⩏䏀寥癜Სݐ簲ૣ恨ጯ㫂糾墖⾟扃䏃ོ⃮ẳ常盘ፈឧ㌖ľ⿼ᇔ斉䇢✴䝥杂ᵟ宜ゑ搫ඞ䓱ाռᑞ㤄∌仑ࠏ㙄Ზڰ箱曍䵮ʯਾɧᒘष创䏕䟗⁁漨єΈᨍ敀啧䘍⳽䈲儖凰搕޺༭Έ㼐烱狝熛ମ⅃௻ἠ㘢໫䦬傻໕濰㬏㢰澃网ᮮᄾ߾Იᒆ燨ୌ⢾㇟浄㮜㵩昍掳න翣䂢礪䄸分@⤀ŻЗʔ㷣ಠ㿨畠㠢䁠犚⤕䑁Bₜ体*㮠घᡳ䈸兮岾•怩〽㡄吞ℜ佸䆶δ疢憝桛০ⷬϽᕜⰥ燾䐣❒­砺ۈ糈=䔠䷖⃡᫽淗㔖仳ከ䀢恗͝娥ઠࢩ畧े㝢墥⸪氢Ⱔ灝烤䅐ʘ䌠Ѹಠఠᮖ⼎冦䣄琥堯偒M細䃨ǡߔᔘପ哮瀠搥ἥ簼㰣堨&䃨ĊӐਤ᪁{森ƍ䭘嚞ဦⓤ炝悰⁌悤䋸ヹ沠㟀曯竢㱦瀢濬汋ࡉ₝侾洳䜔߹揓搰ḁ唽᧱娫ȧ汀㎬摺ᇙ᱆ݬ牘୸ệ጖孌宼媓ረ㼖㘱ᆞ࿬ᣬ罹糴׀凯➿ᡧ䑤␮栩㏪枭乍̖㣓Ѩᒓ吇ୠ䴏ᔧ悡*糶␦❋井䏗ᾼ琌ᩔᇛ榥ㆿ䶢昨䴗घ䁎枌ᄝỡŐൂ搠㺇䣤䩁㖤皐洖ױ㲘ច兰幈嬓㯎炳孋ٯဍ焧䀣Ξ䧯Ꮫ搜䆨̱㷄疑渑男婏厌奛…攛槩⏅➴⼊䂊㺴痉笠Ⴧᱱઽ䠠䪝挓⧹∽❂借䊒㸲籀ᵰ᫇兏㱿䓟檥ℽ㨉ね杒­ᶠŔ瞱狁䓠㭮㮌嫾⸢甁紈⁮節㚤㇒岂痥槇♰ⵎ㈼帤氮⌐⣵䯯ᡷ㝏䂿Ϗ㬄ᚫ旧⛦̏峘投)䘋帍➶Ȃ䏤ߴӰኀ矇᠁ᘣሦ炒匥姥瀣ち偸巑㹄Յ汳匇幮㱽䩧㢬‿⨤䗎惈亦㲜੠ᚔႷ煯噽╝斗挖⛱ᱫ灸Ɗ張㭅޵糋撷๎㉼□喚Ի⨒䮥✹⺵ứ㵴畖柋䳇ॏ滃䑘溚㸰樍䰍៏ထฉ㳷㢅秳慻㝮晽ࣼ痑枟昇䯠埶⽔忭㵂眠৫桻᷎ᨽ盝㦕䞃ᑏ瑉笢ๅ濄盚瀥榳喐䧡ⱽ֧㊘ᬘ☕⮼埝〘彴㤊絅米罓Տ㕽ᓟ䪞挐෿瀵⠒⽽ĝ㼺糅犋䏧槏㍿ൟ妓㔘䳲殣ᝫ⾬帡Ւ琱瘽丛㘮϶Ớሠ㬞旱殳垃橩崭幗汹羰㞷㯗挌᷼†儰瘴ᑀ埯⹾⋝㭪祵歋竇ㅏʿ绘඙欈ท⯘㞜⹄弫㲦糉湫棷熎惾畚䶖匆㗦䯙垈瀉汚㲧㋕暹乃痏磼ࣝ䔆斕䷽ᯆង潭ᱥӆ煖皻筗䩎垍䀠ᢠ朎䛳ᯢ䏟倽役㶛㪵縋䑗䳎䱽䛛喐ጀ෯尀㟐渥廪䀊縍梋瑗㦏⇼⛟岚⮙ⷪᯛᝏ࿱弉㳶皡疋疫䙦磼᥸᎘愍䬋寤჆滵徻㲒燡瑍緗䌏㛽⻞᚛6痽Ꮱ⎰Ĉℳ䄖緭毻穷ᆎ糼䇝綟⬐☇毱㠜漴帕㼦绽穻烷ᢎ综ᗙ⦔圜槹宽ឫ⻳嵚㧶煳佻亗Ώ墵ࣙ垔✶㷣䯿¶澔⹗㷎爥尨⏗ۧ份弾ᾞ眓䷴呶睈၃嶝㧄爽炛忷戏㳼䓜㾚܈㸏㮮睒湦尯㤞瘽硳扗礎㏿௛侒劁㸖宼㝹湖弌㮅㆝戛噧䓰᛽䯛ཿȓ༗搞₅䁺䳲㨒箄瑍是㠡塞ᥝ䐅朕䧻㯷矿⽣崗㰮瑕汻䲗焎⏽Ϛ䞗缗瘌㮬䝮倳廋㵦粽捻纷䝯ၝ回枟䌁䈗㸜眤Ẩ㸼㭄煭攧兛焿䑼䃕樤㬮䘏䯡⎪Ṧ滫太瘵手呷瓎ㅽ拚濐䬛姶5၉⺏并Á焝抛奷⊑旭૞ሢ⬍嘏㐫࿹⻈㰩㵘ᓵ歄ਐ囏妏狚㤗漊␫࠘㝏瀜㴟㼾罍琛唗⒏ᱟ㟛᪞匋恬〴砓漘㶋㻦硃翲᧡擮敠絚撨ഌ䁀ம䣁乩f㪬竤ٓ珛䋡熼⃚䷛⤫䧮㏟柵ồ᳆㡑޹惓畀⋮▾墥嚕ᮚ✕㎩恽ẩɞ㲌灙昫枨៮䍝㘹ഐᨌ㨐柁杳任Ὰ䖂ລ犓兘⧡湒涣交എ摛ࠝ➑ἔ䋡ᤣ㧕梻䍚㔾厌択ℜᾕ⏽偠で滍̐̂箣攭傪⧠睜῞֛ᔔᗬ垱⿥筥㽴࿃澤↯ׁ䙝䫣唦㈘੓䟠佞Ḫ嵁㯁㋵瓋澯૎⅞⢚㾓漝搏௘⾮ἱ㾟㸮煝扇哗☿㋾↜侔ȍ剔⟰࿿凭ᴞ䛐એ䞽䌀䒿恟ኟ➔弙ⱻ吔侅仝Ἀ砲砉篠繯⚕՟䍚ሩഃ璹⠞筏懴䁆㻉禳禤㍯揮ᠢ᪝ㄧ⨟ᨑb東↫᱖䠉瞙矇䛏竮侼暜▜紝娂柩伯俆㽡㶹牙瓷勯㵠獞嚝亗䨚㠦㈦筭互᳞Ĺ罉箇牗濗༚䔥ࢠ㿠晞宱ྤ⼜潜穎緣椧榗ி䚄䎚垘स堡⶧俟瞶⇦繁穰痰ᡏ࿏忿ᆟ羝∟఍߂⾘式崣㺁痽桇拗⢾⁝䎘匞匊䯯基⼵䈉㿋峦翣畇暗噿呃妝ḭ䨛ԟ厭伹䡣ᶰɉ硋擇垨く湢⪜㨩ᘖ召埵揬ህ㽪筬瓋敷万畿侍歙甚⨆娊矉宣ẻᲁ㴹碋抇式⦾ଢ଼䶞ⴐ㘄篵堁朽ႇῌ翩盙窛疏潾㓝綟珅紖剝ᇍ濽忐嵷ᤆᏃᱷ䀠१㼑॒䏲їד炓经㡎瀠ლ坔⤦ϯ䷖⯩彩徲纱礻沚刿၌Ḽ⪻垟⌙旺炌–睔㺜绱琓玷汷磏⯂ዞ̚㈌䐍篦ྼ⽌㿫㻑稼瘷綯漿⺠ᆙ償㼅揪ៗྟ≜㺾甫濧癏㨾俾◜᜕ܐ䯩㞩㜨漃庲磍璽珜㧇ᳮ恞ᮘ䄒渗⸛厬似庤å㧩珻瞷扐繿崁֞䚚Ḃ汘矤枛⃅㷴綵睛煷歯毮櫞䭜缙嘃㯿⟗὚忦㱡缌炋睷戏絾⛜侜ຖ㸌稅垩柶并㳾箼焋扸⌇忮㡃澟᜞匕⟳娠漤伭帙嫣秢᤯斏呟儽ѱ星ಋ༙ϔb忀˽媖絞恽畏૞崾ट㴕创琊㽿倄㸬㹱穑粵歸⟗㩞ნ攘爝ؖ搀倖ᾅ⹤罫㫭緽澯捷瑾沟憟㖛下嘞㞠ཿ潧弶羞竣湯䟏㉿禞㶞溝㔗䐒毭Ύ濔粖竩翇篗住㣞՜ޘଚ樸㯨埘栂廊㵆㪽皹绯皇暿௝媝⬑樋样倕瀞㝜羶㻽炛矯殇ㆿ掽ྞ؟洔篴〓濐罏㳺禫羋率綰痀奿檚洚匜樞瀝倐㼁瀇㯋瑸ዏ广╞㯽䣙䤘箘俬㈔ཊᥚ⁽㫋窝曏惃ڞ᳼䢞樤␋珮䟝ᾟṈ羸嬋犃柏窏䥟㻽᤟斓㈕䟷䠙怃㺝幭禴窫羯泿榟ᣝ㤟瞐ᰀ尝ྐྵ᠋㾑㳍粩簣絫䱯佾ഝ唙⢨紪凳㞴佦⻲㿖純移挏睏咞緜䴞ᔜᘂ柸堈朳彾絔羛獛湷柿׾亟媙⼒ࠈ峵㎯Ὼ店㸊簓縷恏稷⃞➾戝؟ࠜ៥矨彷忇᷌綫皯杬繈穱仝Ⅵ㬗师丶႞矷ΐӼ੿糐ᬧ欟Ϡ卛䀦〜嘜侮ဆ乭翅絾砻歏䉛㚟筼償ᴘⰗ⌏㿫垡ᇞ⎜䛔ஈܯ䪯捒搜⠝⒒漖䠙䟄⾬㽼㴫㴷玫籇廟䗞䗟┘渚⸟⿢俣䀄帻䀏ᣳ綏痗傯ᶖ帟埛秛 ᜉᏉ朣绱洨叟祟檳佇灰瀣侦⤗䈊䷧耊箆ᛝ㹫纹幋络㺋繺缊纛绒㻡Ỹ幚纻續Ṙ繧纵席幰Ẽ䀤纤湤⼟繿纄级⹯绠望湸Ƴ䙸癥Ṅ¸げ․㸩庢໫၄Ġ໥㺠ł縰ƽ湰ƅ࡙弋纂㼟渲㺬ǁự漂㹻㺨Ŋ湦纼ἑỆ缏⃩἞ჩḮ䂶绝仇亂ƃ人渮䂒ǩṌါ₩僩ṕ粈晊ƶ纠⻲䃼źȟ໩Ḭ仲䀺带Ŀ縰ę⃊ơბ⃾䁦Ǝ㻩ṶĦ༆ƶ编ǖ庸仩Ẏ䃛⃩ỼĶĴ曾ƶ繒♞ŊႆŰ䋩ẚ䙵ၚż⺬庫滈ƌ庖缇㹼幥灷㹙缝廌₣弗㺎缅ẃ廯㹾繖㺏㻙丿㹞给仿㻮㺟㻺庠绲㚱纀绦庍云绵ǲũ缉纓ἇ亨纭Ǳ㹹繮缑䙍繛Ṋ滢Ľ绢ẹ㹗縨癔ƄŌ僙㻑ᄝ縱庣缉᳣Ɣŀ⳼o㚨⁳统繢ᔓŨ皫Ƅ癠Ȁ廫繜㻹帡滻縡Ḻ繻缋纐ȔẠṽƾ廻湇绂Ȗ仩ắ㺶纾悼⛩ẅ䂀rဥ⻩Ừ溶繎Ǝ⃩ộẇ縹湘䚈Ĺ㼆⺵Ҍ囋ř乘Ȅ溘ǝ暃檀䄦႗䚦ȏ๫ƯḤĩ䂌励倪༔ƫ繻ŀśų㼀Ǐ渻织ǋ㸤廟溧Ĩį帢ǧ绖ᙬ廈Ȉƙ溞㘨䈈䆥༃ș㹰䇼囫Ⴌ䇖䀸䆸㺼჌ၨ䆩庆ြၰ䆭㸴䃭㹜繞伟ỿآ繠廽㻀幸䄹帳㻀ǀ滬㺥⹃㹒績恰ZMໞ亜ᓔა䊊繬ǚ纪繓㻭⺓㻊缛Ə滚纼Ĥ䅇ǜƇǻ㺪㺧⺾庉㹷Ř䂶纚䘡₶縺䚊ƶ纃㺺渹亾ǍႺ湛庺溰纺溨偲ƪŧ㼇縠䅬瑐₾ểछ乮儎䅱䄚䘻偍Ⴒ仞Ἀ缝盼Íဵ恅悃挑Ě䘣仡䇦♻䁺恝ຐđ⁡䁷盇䚪₩ၒY盖纹ẍ㸦㹩Ǯ绗㻆㸯㼎繶㺳庥Ÿ纹両繥š统㹁纋弁繠纵ġ㼀缛廕ǰ纩绛庁㼓ṍȆ廷弍ġ价㹙䈞䂩㻋伇ƼỎ䇏廿亷㻹ₒᣍ♒皖㸸缅ၫ䙍䁿㹮㺇࢔䇂ỹ㻜䇇ḳǛ湴缉ᱢ䆜䅀ⲷ傗僄繟绨䈉Ჟ䅄縭㻬⸬ȝ㻬Ƣ湐ǃ漌ƻ㹐⅄䆁Ṥ䄧绍繨Ȅ绑Ṋ溘縫⸬庡ქ纶縡癨ᄆᢺ溦䁱盩ḣພຎȚ䂯ơၾƵ績䅀㺐1Ŕ乪ŷ人渾纺満¶U傐‼ⅱ令ↆ㺺漝庌⇻䇩Ầ䃜幪Ȃ⅔⇱䅊ᣫ幱䇏仒Ȓ⅑䈟ĵ᱓ှ亍䆄㸽䄽ŗ㻉Ɨ㼀Ý䆹ƶ㻹Ƕ㻬ზ㻳弝眞纣䇥ǡ绎㻁缎㻳䅾㹱纆帩纰繦庫䈕ǫ䅉绋䅰繋䅿ź↛₩⻀傽乎庎廸縴䅻乶䁶优繠䆧Ẍ噀⇔縰䅅渿䆈㹢ᒑ⇄繣㘴䁇滯䙌绦㋗儌绉延m㻤㹍㼖纜總㹒䅩⹢缒䆏⺝㻻Ť廊䅐庲ᜆ䇢㹸幪䇘䄪绳㼊Ɔ䅊续↦䅶䈐ĬỖ䇛绶䆜ƁⅼἈⅎ䄦၂ǿ₂Ǿ䇋䙪ǩ丱䆭ḱ䅕纶縢⅟Țơᄌ⇩Ṣ↾ȍ亁䆛⇛⅒ŕ۲⇋僌ⅱǺ湊ᤞ䇩Ọၰs䁲ᣑ䅊⇑Ȋ⇜绞亩ƞ⇦㻽䇎缆㸦ℾ绅ṙņ↙ţ䇓幃䅍Ừ幟㻒↽Ḡ繳䄵Įⅵƫ䅎↡㹑繫䅓ṋ䇭Ǿ↾⇞ⅻ䅙縩㹜乸绩㸦繊滎䄧Ốẞ㛙↝绌䆳ǯ绚ᚄ慃繭瘪ဩ䂴䁚Tℋ䂎₴ȗ⻫ၐĔ慴䁬愴䁌憸䇵⇠Ǎ⇫㻌żƤ䈖䇤䆱湣∝℮䈜Ʃ漓⹷ǳ⅗ơᄚ䂪₿Ůɶ∋ℸ@㸾Ǫ憡⸱⅛亶纉ჲ䄐xµ瘦Ɯ⅟Ŝ↺懾䅫眆〧簼⇦粶Ä䁜伟并䂎แ䄧⇧↪℣♇ⅾ⅁䆞Ɓ䄡戇⇧㻪抠䆽縣Ķ⸼發憬懬憸乖⸴慩ⅳļ懱慜慃⹅㻃绿ႹⅢ⚗⻬溃纙∌粻ƪ䆒绪䆘䄨↙庄䄣⅁ẃ湜ļŃⅉ㺴䇨Ƨ㻖฼ℿ绨瘾懾憞Ⴞ慸滢↼ 债Űℋ⇝戔倶ǔ䇱⅄愨皙懶⺨Ḵ继⺿䇫Ⴓ懔慊ဳ䃜Ĝ䅴Ɔძ慯⸼纉帪䇂缒缞漘䅵憐∛纶䇵懫㼄䈕憒戊溊癊Ⴒƺ渥倶戊๡绷⇰:憡ၨᄅ亐䆗愩䁥䂌勑䜞Ƈ↡პℼ⇰¡Ǫ䜁ǔ⻩Ớ僂䀮䂋䁈傺滷䃴↷⇹䆎Ʊ䃗ǚ儕癩盋⇷䀫₌剭滈ᆡპ癘ᄡȘᇽ懪⇁慯䅡幝繋慌䈈↌䆆看態慀ⴌ⚍䁹懰晙憥۬ሔ溷湻憥懛慅戍℧懂㺇憵懐Ų懨⅄廈ℭ戄縪憚ģ懿ະ°仩Ồ∍戗个⇊ᇬ幬䪁戝Ǡ䅻⸨皼ᇁ廔ᆴ战ȉᴚᅑ幠瘵⛧䁍僌ᇃ朕滦㋧䂼Ⴖᅔ⻼ᇉ廜ᅼƛ慌ƛƌǢᆅ懺纂ሂ慈⇽Ʒ慜ỷ懷Ŋᢲↁᅘ炝懌႒ᅭ皶Þ㙪ሔ僗仗Īᆺ☩ᅩᆳ຾䇿繪ᅈßƄᆺᄴᇽ縣欖ᅰ®ᄦᇘŦᇰ䅢ᓥᇅᆆᅊႦǼĞႌ懬漕ሓث縢懸䅢憧ł愤䅧懰Ĳ懞ᇄ䅰↚縲ᆡᆃ−憋㜂Ƥ䚓ℤᄯ慊ᡕỒᆿǦ䂌ⅶ懘Ⅻ⇡愯∄ᆃ愨㸬䄿縭ᄩ∁庩慴愯⻛ᇈ⹷⸿线乷曋戌憆Ⴆķᆌ昻İ⇕ⅽᆾᇂ懝ᆳ湇憖䇕慒懃↢ǘ缚愧㹁ᆪ懭懩ạ䅲Ⅷℴ曞憱䄱䇚䃺傉ᆨᅲ㙵乊ᆶ缁䆴∐凎䂮ƺ溁Ɗ䁬⅄ᆕᇸᄸØᇦ㙸ᆨ․凤ᆞ䅗⹁䆦䃅☮ǐ傁䅴冀T净ᅔ䆥㛊⅚㹅⇏℻ἏⅉƁ九䄹ǂ弝䇾縪庆ℭṀ慶∃䅖↳䈃Ṑ懖⇾㻛廮℧弑繨戎ⅈ憾ↈ懎⅞ⅈ繸愫丸纛䅉䄘憧纸∟ᇛ乩䇅㚧仸ၓ弎⇉绉๰刂冺幆廏乕ȗ义ḿ丯悏帼凚凛䆦悻ἇ䅀⹃弅Ṱ⹏㹰⺓䅿廰㺨⻨⸿Ⓢ⺇亳Ṱ㹐㺫ḩ春ᆣǤ漇ᇎ冷ᅔህᆧᇦᄼ䇩兢·ሏ终䇐‼♷ᇭᇩ冥儯ᅛ憎ሜማ慞ᆰǣ⇵兲㺣ᇕ内帤慡ᅳ⇨儾䆷悶组Ⅺ⇧∀兟ٽ憽愽懖冎ȃひƆǘ刈允Ŕⅎ幁戙ᅻᆤ繛ሙ凸©✛ᅓ憛滧ᆫ冥具㙍ืຬ滹Ⅺ㛻刜慜湯ᅣᇽᆧ懾ምᅛ縭凲慭儦免凸∊㻁Ņ僗Ǖ僉ᆡႹₜ偝༞ġ∟戗ₕᚶ绛ڕ真凙ᇘℵ暺漖Ǵ⁮ƐöƘↀㅰㇲ䃜đᆀ凊䛒ǝ刖ἅ㸨僿冺滪滦憭纬僀ᆡ乘ㆦ䂘㇒ᇦ愧凢⇄决↞䄸凁Ĭ⅘冶绪ᇗƨ凛↣先冻⅋ᆓᆋᇘÅ↾ƀ¨ㅒ⇠溎Ǩᄤᆱǽ凃戁慚ᅧḩᲽ๻漏䆴绩⇴繀ᅴ⼉℗ớ刌ᄬ⻪㇏ṷ滻戍ᅥ愬㺍ⅵ儷儧ţᅖ䅵憿ሐ⅗冲ᆗ具ƨ䅸㇪ໂↈÌᄚ䃲䀺⛀ᆤᅑᅊႛܘㇳ䃮⃙䚺湑井眞瘮㇀ㇶ懜↍ỻ⇰ò䁛ⅲ⅌㈝兠繐¸ἅ㹳于ƣẺƗ懮ℚ惿Ə慗⅒♚慞懈ㆈ憟ĺᅣ䁺ᅷ縱慀䇹㸺㈝悇ḵሌ䆢䆵㆗䙶乾惓ʔㆠ™䈕Ⴍ㇑䛴恍㈀∅冰⇦䅏ᅝሇ凝⇇愵懿ᄷ憃ᅷ懁⚌剔๥ࡀ凑䚬↚㻤࡯Ǹf粹჏兠瘽儡䇳ᆓᆭ繋℡䈓ㄸㅑ绁ǫٚ㙨创⅑㇈㈓ሄ㇋⇓ᅟۜ㈞ƭ纱ㅫᅪƯ㆝ẳᄣ⛳刞憔∐ᇴ㇂ㅌ儩冱愨瘽ㆭ๮ㅬ⻳愥㹧ᇫრ燭㈒Ṹ癌憡⁘Ị㇖ᆃ欐爙懬亯ᅘ䇢愣ㆇ凃ㆦ㇚ǘ無ᄷŴ䅁ᇈ伎㇓႖ㄷႦɸᇍຈâă䙫农ㄾㅖïㆤ䛎₷炶缗⇬ㅒ㛨儭什ᄬㆻ⇳䁦ƌ爞Ź乢熳缄ㅘ㈞Ş䂲熫℠ຼ焢焤凹僫ᅠ冕ᇗㄻỦ戔䂥伓⇶Ƽ慺爒ᇷ䀺熚熷⅃冺滵䇳ㆃَ໪ț亞ㇱ慜燈㄰ᆤ䛖戔䄐ㆶ绬冹湅ㅷ皅㇚ᄣ櫈煳慧ะ熹円პ熫戀Ì⹥冥ܖ湎発㇎ᆝㆻ织兢ᄤ焿ᆞᅿᄶ㇃ᇟሊ⺱爗击昱䆸㇩ṄĜ⃀ሏ冈¿册⇴⁏䄙伒煊ᠦ䃯㘦༇朋㇀眅䁹䃼ㆡႜ‵乁ㇻⅈ縱䇭爜㈉ᇄᅥㅨÌ冇㼍䆷㹼兎繣府兯㺾绦∓ᅢ凞缆℮㼗䆀慅ĳ䇽Ự憻幒冮⇡凑缃Ẫ凍仪冐縹繾∊儸憺凝帲悘K廛㈕缚冶ㄶ亁爞异ㅑℬ䆁熉冰䅕㈔ሕႹ煷㙞ቛ凵㺊ㆢ䛨⋭湺ㄥↂ䅥Ⅎ䆚Ἔ纛廴㻢绝㇧其Ḳ繌㺭⇽↣㻒纚ㅸ熓Ệ䆾Ṣ㹈्Ⅱ溏ᆺ纣ⅷ刂ᄧ䅮䆳ㄸ溁䅺Ɣᄜ䁭⸼營ᄟ䂥燦烍熳凑ᆪㄡ䆯僖䀡ℊ䃎⃀ᇱ帩䃀ᆎ≝ㄐᅢㅠ癌爔绂ঝ兑ㆣ刜熙㇨ㅝ凒ঝ熂ㇺᅯ焨皠ो儡熵ᆯ㙟爐䅦刁爔乚ূ䄿Ỽ组㹏ⅲ䇞側㺒䇺ㅧ冸焣㻬㻣㈘१ǂ憆㈛繃ᅤ燛㺼Ṹ⅒ᆥㅰẍ床⇚㹽庮繺凡亃爉ǿ∜兦℣䇓爙ƞ縫熡繫燶↰慒刅ȋ熕亻燵Ĩ懛煝仆廩级熊冧帺冻䆇爆刟付慩㹄ह煚ॎ兙刏弃хग़兾冇䆨怷䅥暀⸡兾纯䆓儸Ĭ䈚਑憦ᄹ儺य⹚ीⲉ㻍ㆋ戕უऺấⅦ্㺄㻆ঠ帵⅀庶਄Ẑਂ繂ᇐⅣㅩ煤ਞᅎज़㼃↧䆴ㆾ਋ᆙᅆ⹯↞म纏↡৺⅜兿⇅ẝ䈁ঢ刓幱ਓ燂冃䄰戟㺩ঋ燠繉ঐ戒儫䄩缛燹७ı㼋䆹纖帷ज़䇼㺘憅ত戛১䇵ৼ席ৠ⹼皛⃢凱仳䁠ຮ㹫爍য爃愣欃৵㆝৕ㆃ঴ㄱ㙜l繹∟爝㛄䦆ᙀদॄ㻳ॆরਆ঵↫ॕ⇶৬ǖे或ॆ㇂ᆻॉ熤煛৮䅢Ŵ䤧টㄷ繇਌冺ↀ䤿⅚⇜凁঳熟⇳燆↓煂冶⅏ॎ㸩ল兺廐懓䆉प冕Ź্Ĩ缈憧熸憥य也廸᚟ܞ⇽什偧幗燃ᄵ績䃪䂛仆凯乍䃿儯煪क़䤬璮䦊ঔᆥ۞䦙兼∙亣悠ㅃ৷ᆿ焿繁䦷僿縳ীॳ਌凓ঽ㻒䇬䥑燫ং⸼䥾ᆩ燧ǩ爆㈜䧄ৡᇁ⛞愥ㅌ∂सә㇭帻ᇓ凸䧻ᄨ皦Ǳ䦁䥝ਉ冒ㅩ慗ᅱ䥐₠ㅬᇱ傿慭ᄼᇽ䨋Ƒ䧔䧥∑ȍ㸠廩䨓॔㹚㆜ሚㆣ㺕冝⇨℻२ⅻ॰䦗儸⅍晧䅁ᇭ჻↶纁㆔⚦憭纚į悶纾ˠ皧ਝ熨£熑ǣ無আ䧲䥷ਃ熒䤵ẗ৙ƣ䄥Ʊী慫弊䦏঺䤱绺䥞㻚䧟४儦䧠䥧熙े焥०㹘懫仅ম䇉㹐䨙᲎儽䄨䥭২䧪䧈䧗䇈⧃䆸䥻瀠爅㆚ም䦏䄩慍䦰熌☤⦗䚺煴䨁䧬渴⧿ㆣ䨂䇦ল䆬䦢縫উ䦌䨐োঘ਋ख़䧜䦙䧻थ䧪㺑Ợ䧖ᛞ䦞ㅿ䄕焯ਗƣスㆷ∃冯䁁䁸ᇤĒ⧪焫ᆸ冋䃎燱Ō刂䥃䦲䧗䧼冉ƚℳ煯䥳焱यॠ愶∏䦂减অĿ॓䈟䨐憚䦎⇠⧈慠䨙ী䧗䧞䤪帩繹䃐₾繞⨖䦾廞䧮䥆冶㚴⧲ᑞ⦾䧅ㄲㅦ湂⥭䦏焤䤿煌溡䥸皕绞㛝䦏䙉⧴䥼纔䦩䥬⥉䥌⤸熽ሌ䤨খॼ⦮৙䧮ो䤳ㆥ䨄॓⇫Ⅽ績䆗㼍熠ᆽ燺煂熬焦⦞䆕熽冭熖红⇽煫憅䧯Ḩ傼㈔绗Ḩ儝⦨悃⧠ㅊᢼⅯㅺȌ㆕ᅼⅻℤᅼℶ⅁䅁䁝༃凾䀻⤥㚾ǲ䀽ㄴ冂ț⦾⃐5䤼㹪⥀凄䧲䃏戊䙷⧳⧉癷⧧䁩₺湇㜛ㅤ⛋⅂ㅊᤋڄ煰ᆮ䃾䇖ơဦ䀴⅔∗ㄡ䅻庸や煽Ḧສ⨟⥀综⅊燿䤫ㆊ⦞ㆯ㆞偓凥ㅺ⤠灰ÑÞᄓع⧮䨞ীĂ幉⤶仦糯㙦ຶ䧄榵簴業໮儕⦷爕⨖₿庬楕缉乾㺣幒䦾კṲ䦆㹗द⅓燆⥩㻤懕䧘䥷熌༘䧤⦡熃ਂ榗䘺庉⦢䛺序ἑ䧹⥃䥩䨅⇰ॵⅶথ⨌⦓䦂憜䦫䥕懜⦵⦷ǖᛲन刊ᅞ憲শ構傿憄ⅲ⨊⤢Ἆ熸椺⅃煲䦚⧚↜榞冁০⨗ॷ䅯৊䦑ਂ儺䧋煲凩ী繚䨖⦠⦛煮⧊兎⨀⦎⦗幂樓儨盺庲槓戒㈉ᴝṬᇼÔ優槦㊆ǔ冔⦀ब⤰অⅰशৌ⥚楋চ楼䤼⦲慜⤵⧐⥲ሃᅁᇾ⨂⤴䁿兖䨟⥨䥪Ɩ椤ᇦ粲⦜懊⧯⧍⧒熍⥖ǘ百ㆄ焤ㅎ廀ᄮ䙐槠ᆫ槂⇴冥楬儺⧮槍䇇ऩƼ刎槡ऽ⨜楞椪䥆⨞楊䤶⦊䧅Ű憁榿ऱ榖⥟ज़爚䥁㺦䥶処䧨縰⧻䆁⨞䄍榲亻䂓樎䧽榰懘癁↘⺱⧪ण檋榞䨏焼ᇙ榠ḣ椶籠亼✙楴滳䃾䀨ᦹ⦳৊榍㼊椵槉䤥⧥慓䦹䧏ᇅ⦤५䦜䦜⦈↢䨆伟䂎䁹燁ᇇ缏ŝ⤳⥬িō⤪煲爏ㆵ䧧ㄷ䁆ę⻑®㈈椣煎楏⅚⥦㸾槒䦧樒䤲庞楈䧣䆡榿䦷樏৷槖⦒全戉য椭ŀ⧙२纍Ʃ槷㼞⦼Ỵᥱ⅕䥉槤湈ᦈ᧏熩ⅲ樝़䆆᥹籷⹈ᤢ傍Ṩᥢᑦ簶粮ᨈ᥊槣䥸᧙⤳䥐ॳ䤵儤᧥⦼䧤ᧆ㈅⦝ሙ䤴ᦄ৉滕⤽爍Ƿㅽ焼᧠ℇ䄂⦎焠䇘⧾焬瓎᧞䀴䁟㼉榋兖ᦎᥙᦗ䘵的䧹懨煢ᑅ᤾ᥣ䨀৅Ↄ䤺榵榘ᦈॖॡ᥹䧦㈕椣ᇄ᧦槭構䦾度᧔᧝丯恻⥳䃊乾䅁䇂䄐乻⥌傇⧐₹ო⦴∑༂⨗⦳⦑ᦃ楪Ń⦼ᨇ䦷䧯Ⅴ槛槚⨛楾榗ŹǞ楏䨏䦏䧆⦶⥿䧶⥪ᦟ䥊ᤰ縮⦟৑楙਑楆䧇熗庵⦝ᤱ⦾煱⦞㚵ᤶᤧᅶᦤ䦨µ᥷㛘ㄻ䃟燬縴䥪㛀夦愦ਔ⨔䦬⨅楬䨙⧐ঌ⥕榘爚榙䦦楣㈄᥍樄渳ⅺℝᧅ暂Ť奔⇧ႂƄ妌ᤩᦍ⦮椢ᤷ䥢ᥛᥜ榛ᦿℯ䤲ᥦ⧧槲ᦈ⧒ᨇ楡楶⥷楺䤻燿৊ᨗᥠ⥯榺᧯ᦏ槚᧸慚凕চ况⤻䦗ᄼ则Ṟ全䥢槷䆈䧕纫熑ј⤽ਔ䅊ৰ妓ẙᦓ憆ᄐdㆀ妗䛶ゕ眀娄䨅᧚ᘶ奓⹵ᦐ奙⦨姬⦳䧺樘ᦕ⅍ᥤ᧹䦅⦭樁ᥘ奝ᦛत太慄头晁奟ش头昱妷㤐ᅽ⧢⅞⨑᧋᧋ል⧉᦯ⅻ椲䦎楬奼楌姾榲᥏㹇᧊夡槼娒᥋熁绷ᤢ妱樗楰縯ᧂ姮⦉繀⧆䦰⧲姰⨛䇽ᤳ乡姐䦪姷㻪妷䅈䧅Ἂ妗䇑ॺ奀᥿ᦀ᤬璖奒ㅤ⤹槍䨑♼Ⴖ妗䚃缀䅴⦥ث妿懥椩䦊楞ᦺ楌䦢戎姭ᨍᥕ凷凣ㅮঞ奆槤煪䚩ᨕ㘨楕廯幦ฦǡ䃼熺滿Ⴠ優ਟㅚ姯䄳懿Ⴋ夣皯繰ᦏ䙋妫Ŷ皎䁌憹wẺ⛮᧚ᜋ໠㧀㤮奅樐妅榕ᥘ᧨娞᧑焹䦾妣ㇾ奄ᥦ業槒慵⥂Ňṱ䆣᧨凣ᥖ籲ȃ᧺໨关ᦽ⤫ᦶ總㇎ᤴ䁉᤻榉ᦏ妴ᇝ癠㧎⁀㥪ố⦶ᥳ奄⦮皌㥰<㧷Ṹ盖kሀ㨉᱂㥐㨋姾᧮妙⧎奫ৈ姈㨛奦ㆭ內妁᧤廇妭憠兝榏䁙ǗƂ⧴天姃纂ၡ㚇䦪ী᧾䤩ᰲ㦟᧋兦妮盬熗䛼๫奇๻盐姐㥮夨㥨妒㧌䧵榪㧕楁ᥜ䦽᧸㥟ᆇ姎㌚䀨榰ウ㦓ᄳ⦋⦙爂储僀ሚ䁶了 ᆆ㥃夶㨜抮㥼㨟ᥜ㧲榨ü๗ỿ₂㧫ჯẲ㦸ᥓ঻夭᥈奞㦪⺤ᨈ㦍ᦚ槧娊㧍姆楁ᆁ晰僛䥱㦩᥉妻ᇦᦽढ़绗Ằᨑ⦥م㦸㹍糛⁥㦢䆃㧅㥾ᨅ㥒㧞᥺樒㧵㥊䆈㥘爕㨈妭㤱἞姘㨝ᥱ娂Ð兕ۛ㧾䄛㧉㥛ໂ椬瓴ਅ㺣㤠天⤷㧭䄉↶xⅮ㦢䛙⇽৪槵ᧅ槕᧲䆨㥾㥛奭ᥥ⥪㨓䨞ᅸ夤煻㨉熦冱∝ᦍ养㇖皩夼㈍⦋↴姆㦺⦉姺⤹姂ᨛᨚⅧ楲ᨙ姇楍䁑ॸ⧥夲凁樜奿व奢姱榹ॕ妑榕姎⧗帿楰⥣ၐ⥘㤾৩榝㤣橏㤰秶㨊ঠ夼礦戗㧣ळ㨕თ儃এ㦮夻妓㥻奵槛娟㦞㤸㧁᧞奭㥘㦀程䨐⧖乪戊䛻㇋僱㨋᤽⦱㤻ᥑň秷䨇হ娗䥁ৌ奧ᨌ奘祒᧠憒ᨀ憷ᦜ姟䨅妗樄礯榮⥴祯ᥔ礩榔祲姥৭姒姍奤戉ᦲ㈜拢禴ㅼ稞䦏䛁礤奀Ⲻ糚ঢ䛑禄监⃞⚉㙁灆èᄌ暟㚻智㥼惾监稝䘰怾ⰻ䚗曎䁒砩曬㦥ᅴ琩禹槫ბ祶盔䙙䚑秦㉛癦⛏㜜䁈悲⁩禀I禬傉秷暱⃵䇕䅷织䛭禢弘晹祝☱☳ၡ稟✐๩⛜㥠娕稁ɸ瘳䃺仄皢禨秒乒盏㚣祐䄸䨭䈋禥䄍祍₹滱ჼ䃓祼⚨恇秖㥻祇禇ິ⦻禨⃔⧍禇祰恊瘤暷纉㦇㦬惏稝想妨 ֗䛀o㧦㊀։༃禤更䇛㚝䄘乚ᇍ仩⚰ՠ׀@ⱊᄀփ樸֣䦩ₜ僅ᄑ⃺䄴ປ怱ⁿ礵ܓ溛晶繧暰༄ċѢ暺笞匏穣ᩘ櫶ږٰ噾䢦瀴᛭㛹˷僊๤䚕仄ڔ噊㌉ᦜ亓秸ՠՊᄈԸֻ秒ᐦ৘հ僸$״幦䀲囂Lǳ䃌ᄑÌ⹍倹稘暄؀Ḵֈ๴ה晓烒ᔙ禺㩰㪫窽∬⨱圌֏傼֎㛼׺烜ւ䡢檫ᚈ䬅禺㉂՗祒׵禆გᑀⰠD䜙㈊₥夥䈀礥ൖ䈥㤖祆㔥ఠഥⴥ濠㲆犦祚唎ਥ惡䁆᪆ỦⲰ₥㌥ᦒ倰稚Ṑଖ丰Ⳡῡᬒ䕢䨰⭸¥䭤沢䀆⿠੺冦娮圥䄥ᅰ嚙㚖⼥ૡ傥弥窰₥၌ ƀ䋁ઞ䋐䋜ʥʸH䌅ʸ䌟䢕˘mʥ偤䋛卬粸̌糔䋒䉨䁟捬䌏᥯₞䋟❗ˆᵾ峖䊭❙糁䋎䋤䊱⍱⍭糤⍷嬮壟灴縲ʰ䣐7恅䣕፝ݵ䋺ፈཫ粿糳岮孬䠹Q圻糋䋀㎋೓ࡀ⌓䊫䋄㣼ᾃ᥋䌋䋍᣻䊴⠸䋅⍇䊷䌅ㄗ䌓擏䌔䳟䊠⊪悸⌀⋠⳼⊥ྀ㭭糔㮉孅⌯ၿ᭲㌪ʯၓू惰䡫僺䡦慚⌈㭏粸䢃ʨ塧⢜帪⊣⎃䑃⎘㑀捬簣㸰掏䑇₀恭㍨஖㱯䐪⋺㒲縧⎓栶塵ƙqஐԨ䁬ᶏအ䙭⁴倬剝″㹃 -ጩ猦䬺獸䀺⁹୶୚塢ླྀၖܡ䕵⋐挡砠捳䐰࠺祟灟嶟‽⊩慣₝⊨卣⌖Ӈ栳⋓⌆ଫ⋤ဲs壳͒ᅛ⋔ҁ沿䊻箇孉宄匲⋜⊤哤拡獥卟碻ⴔ両猭卍ᤛ㝟₇ヂፑᡷဲ掄䁩➑卓倧䌆紒拁性䋅⌡恤桦宀ၪၪ䀭䋵ᴰL挎潽䋎甯ʻ䤒徘拊㨮挛粮抰ᘧ䅬ˊ䣻兒㭅⎚⠨ⅵ᎕䊥㩚⋿捃˥䌏䌖嬻笴孃撻糱抳䊶⅌㮖!m紝拓୉抧࠹拕䌟掙拞y拃玔䴕挜࡙糃挛糃抱拂䑭糼㡻䜭獜䢎千简㝥挏䜿䠩䁳偫拗ု䌊̗挖ฬ筗灏ࠠግͫ͠ʸᴰ͋˿䵖⵶̀ᑺ䋆ż㡭㹝㹶悔倩䢇灑箚獻拯ࢄ厗挛紗拚糟⁮瓑抨᳿᎗伯披౭O拻୴想値˭坈rዊ㪇䂦ጛ糾ዮ環ᙖ岪杭紁ወ磍烬粶ኰ䤎⋪䁽猫䠥拶拚㌸⽌ゖຎ⋴橧⋡ᐡ⊭呁⋖堶塱⊳怨஛ẋ汉⊼恞⢊〩Y⌟㱥⊱᡻⋕⌛奭⋨ᰯ⋽炏⊬[⋇瀩 挓⋸䁫⋰抻⊧啨拗̭ካ҇⌛዗⋒Gዝ⊣⋃⌟⋸獳⌏ዿጋ⌎㮓䕠匂ኾ挚䡳炎ዦけዄ拢䌼勠䋋፨⌉缰䊧ፍ烞坙˲䠵˨倠⃿恌䋯†䋼偼䌚ʣ楦ʿ㦋˨ᱭᰮ̊怩Nʣ㸾̈❵✷˙ቴ偿匮ⅆ恮Ⲏፍ侄卮䋀ʦ匞ፌ㬦勢匔拈⊲勲勴澒匐䋪勵獵ʺ匊˙勺˷紦˂㶊桖ऻʮ塎募‾劧˞勇ʡ勞ˉ宗ᘱ勽匭悑勞岑栬医粹勥糥匙勠䡾䋅动Ⲭ挅䢟勃౷嬭励䊺拋୽化⌚勦匜幚ˊ͘ኺ̵絿㥓匃㠫勇桾匓梞勠孡匂⎁劾徇効ၷ劦ᡩ勍や厃䋀ʰ㋛掟加㌋ⲵ勡䌛፰㋍ᤐ㊨䋊劶⣺勭䊷₝勆勤㋤綃勓楴㊮勻˖墛̉⁧ˆ⢇̜㌊㙇北ጷ劤䲗匞ጻ糪㋥糺㋿劵ఠ#ô⽢䃴ے䃢溫ᛒ仒廒紛዗⾳֛㴼椠ܲ滧⡧ᤠ⇒滒湲尃᷒廒䠶㵠ᦠᦠ㽋⻨Ἀ傪⯒篒䤨ᔜ瀢估Ά࿒搛㹬妨を䯒歃⹣⟒摌矒撒䠠⽳㈠㥒䍚ୃ࢒縜䪒䒒牠⍸缰ᐠং咒帨͒溫ୃ⚒枰㚒溒粒習瀠ኒ䉮ᆒ嚒殰ᦒ喃ɴ䶒䦒嶒布ᆒ盇ؠ⺒牃㒒偒墒橠㉠㮒妒䊒斒傒徒䄒檒䧢宒泇ޒ殒徒䙄➒勳㞒䆒穮ᆒ崒兀ᄒ喒网଒璄㶒矾Ԓ洒眒䴒牠⠰䴧ஒ庒埒憒洒䲃਒互嬒䖒䜒孨଒嘒岃༒姻ဢ搒揃㐒殒檃ߒ纒煲矒砒忒殲珀㇈႒䀪笧Ԓ砒䠶㓀㙠⮀❨ؠᒨ㣀ဒ稒穮㐪氪炠Ȫ渒倪囀㸒又⨪琘㨪璨⽻⹼帪尪䘪吪冠ᝨ㑮㶸ఐت娒䲒溫㓀Ԫ簠ᔪ䩨洪禒嘪抒徻〉攪力⬪愪砪倢眪猪漪儳ᤪ噛Ⴊ尠⴪垒瀒狠䌪匪撪缪笒圪粪嬪䎒慣Ҫ墪恨ূ刪紪穮㚪怪礨ౢ䄕㺪䂪挜皪䠶≠ສ侒絨▪䆪珀➳ㆪ礒倢斪䠶㞲喪匒狨᮪嶪筒䉛ឪ榪湼宪殪箪怒溫㱠☪憪䏢䄕ᡪ優䡂絨ᡪ䠶≰ᅂ䌒䲪倰狨≪硪瀪悒䉛㩪䱪恌穪晳๪璪爪嫳๪笪憪䠪䉛ಠ⥪媪尃ᕪ朰㱀娠な沪䏷⍪瞪呐㓀Ԡ෨ᕠ᠂崠݀ᕠ❀Ṩ⌠Ṩ㑐ㅗ⭪羪汪戠㷗ḃᱠㄧⱠⳀ⤧ᴪ疪戠೪扠ᳪ䋪奪网Გ冠ᅀ፠ᅀ ࢱၜ㦥偔╨V‱ၟ瞱၆‱ဠ4䢰ᴣ䢰៹␠àࢰᝀࢰӠࢰᒰࢰ ᅨ䠲㐤=㋖拄.倨䠠-⑨ব摨ඦ憈০戠 ׍ᆠ杢奶奴煸徴䕿ᥳ愋ᜋ⼈奱煶ㄥ༅䕱奶椭⡤甼娧儤␥ᮊ⑴夺ጨ㰤␤劲)㰽㴊ᆤ唨ᘄ␭礤␡ᘤ✯渣〦幺຀ᨆ璱㐩ဳ椠杧䕲娋年|ᕾ⊶尩␠㄁ᰯ㴄⥻兼夠儣ሥᕱ㌤田乲儭㥽㰤␯ࠧ$甲無ᘪ䠥㱱㐢焯ᢍ㥹嬲*㕹焪䠯㎱㐣倫犆祸⚫䠥㐨䅱㐧奾ఠ䕼㮉ᕽᕴ申⥼箹畲啱ᕴ啸侇尭䕲ॾ䧨啵␤൵ᮆ啾㕽㰦熯ᢍ啶德൴␧啷戲 㕺ᐩ焬㕳㥹㸥ᮁ㕿ᢅ㕷ठ⮏祻犎尪ਯ㕲攡䬲祴畻尩⵲畾ణ⵼䬊☹畾ⰳ畳䨼浶⡡ஏ噵亸扴⮎㠹➄宊征圍掎䩻㾃璲䕻䮷⠇儇墅浼夠̻಺箎䤎崁༩猿硾厉޳‬喈喪ށ㴅梧⩽爭ᵲ琦否琩愪縩㐣戢灾♳暻ㄫᔌ
... [48166 more characters cut, run the example to see the whole response]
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
{"type":"response-file-analysis","format":"json","id":"1","results":{"parse":{"files":[{"parsed":"[1,1,1,6,7,0,\"expr\",false,\"x <- 1\"],[1,1,1,1,1,3,\"SYMBOL\",true,\"x\"],[1,1,1,1,3,7,\"expr\",false,\"x\"],[1,3,1,4,2,7,\"LEFT_ASSIGN\",true,\"<-\"],[1,6,1,6,4,5,\"NUM_CONST\",true,\"1\"],[1,6,1,6,5,7,\"expr\",false,\"1\"],[2,1,2,5,16,0,\"expr\",false,\"x + 1\"],[2,1,2,1,10,12,\"SYMBOL\",true,\"x\"],[2,1,2,1,12,16,\"expr\",false,\"x\"],[2,3,2,3,11,16,\"'+'\",true,\"+\"],[2,5,2,5,13,14,\"NUM_CONST\",true,\"1\"],[2,5,2,5,14,16,\"expr\",false,\"1\"]","filePath":"/tmp/tmp-3335384-NBDvsWPQrfp1-.R"}],".meta":{}},"normalize":{"ast":{"type":"RProject","files":[{"root":{"type":"RExpressionList","children":[{"type":"RBinaryOp","location":[1,3,1,4],"lhs":{"type":"RSymbol","location":[1,1,1,1],"content":"x","lexeme":"x","info":{"fullRange":[1,1,1,1],"adToks":[],"id":0,"parent":2,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-3335384-NBDvsWPQrfp1-.R"}},"rhs":{"location":[1,6,1,6],"lexeme":"1","info":{"fullRange":[1,6,1,6],"adToks":[],"id":1,"parent":2,"role":"bin-r","index":1,"nest":0,"file":"/tmp/tmp-3335384-NBDvsWPQrfp1-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,1,1,6],"adToks":[],"id":2,"parent":6,"nest":0,"file":"/tmp/tmp-3335384-NBDvsWPQrfp1-.R","index":0,"role":"el-c"}},{"type":"RBinaryOp","location":[2,3,2,3],"lhs":{"type":"RSymbol","location":[2,1,2,1],"content":"x","lexeme":"x","info":{"fullRange":[2,1,2,1],"adToks":[],"id":3,"parent":5,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-3335384-NBDvsWPQrfp1-.R"}},"rhs":{"location":[2,5,2,5],"lexeme":"1","info":{"fullRange":[2,5,2,5],"adToks":[],"id":4,"parent":5,"role":"bin-r","index":1,"nest":0,"file":"/tmp/tmp-3335384-NBDvsWPQrfp1-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"operator":"+","lexeme":"+","info":{"fullRange":[2,1,2,5],"adToks":[],"id":5,"parent":6,"nest":0,"file":"/tmp/tmp-3335384-NBDvsWPQrfp1-.R","index":1,"role":"el-c"}}],"info":{"adToks":[],"id":6,"nest":0,"file":"/tmp/tmp-3335384-NBDvsWPQrfp1-.R","role":"root","index":0}},"filePath":"/tmp/tmp-3335384-NBDvsWPQrfp1-.R"}],"info":{"id":7}},".meta":{}},"dataflow":{"unknownReferences":[],"in":[{"nodeId":2,"name":"<-","type":2},{"nodeId":5,"name":"+","type":2}],"out":[{"nodeId":0,"name":"x","type":4,"definedAt":2,"value":[1]}],"environment":{"level":0,"current":{"id":80,"parent":"<BuiltInEnvironment>","memory":[["x",[{"nodeId":0,"name":"x","type":4,"definedAt":2,"value":[1]}]],["#sink:output",[{"nodeId":5,"name":"#sink:output","type":4,"definedAt":5,"cds":[]}]]],"globalEnv":true}},"graph":{"rootVertices":[1,0,2,3,4,5],"vertexInformation":[[1,{"tag":"value","id":1}],[0,{"tag":"vdef","id":0,"source":[1]}],[2,{"tag":"fcall","id":2,"name":"<-","onlyBuiltin":true,"args":[{"nodeId":0,"type":32},{"nodeId":1,"type":32}],"origin":["builtin:assign"]}],[3,{"tag":"use","id":3}],[4,{"tag":"value","id":4}],[5,{"tag":"fcall","id":5,"name":"+","onlyBuiltin":true,"args":[{"nodeId":3,"type":32},{"nodeId":4,"type":32}],"origin":["builtin:d"]}]],"edgeInformation":[[2,[[1,{"types":65}],[0,{"types":72}],["built-in:<-",{"types":5}],[3,{"types":4096}]]],[1,[[0,{"types":4096}]]],[0,[[2,{"types":4098}],[1,{"types":2}]]],[5,[[3,{"types":65}],[4,{"types":65}],["built-in:+",{"types":5}]]],[3,[[0,{"types":1}],[4,{"types":4096}]]],[4,[[5,{"types":4096}]]]],"_unknownSideEffects":[],"_ambientAccess":[[5,{"reads":["#options","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}]]},"entryPoint":2,"cfgEntry":1,"exitPoints":[{"type":0,"nodeId":5}],"hooks":[],".meta":{}}}}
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
{"type":"response-slice","id":"2","results":{"slice":{"timesHitThreshold":0,"result":[3,0,2,1],"slicedFor":[3,3],"freeNames":[],".meta":{}},"reconstruct":{"code":"x <- 1\nx","files":[{"path":"/tmp/tmp-3335384-NBDvsWPQrfp1-.R","code":"x <- 1\nx"}],"linesWithAutoSelected":0,".meta":{}}}}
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
  :signature          Inspect and extend the signature database: `query` (identical to :query @signature), `info <name>` for where a function comes from (identical to :query @function-info), `add <path>` to mount another database/source, `download` to fetch the full-history database. (alias: :sig)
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
{"type":"response-repl-execution","id":"1","result":"\nIf enabled ('--r-session-access' and if using the 'r-shell' engine), you can just enter R expressions which get evaluated right away:\nR> 1 + 1\n[1] 2\n\nBesides that, you can use the following commands. The scripts can accept further arguments. In general, those ending with [*] may be called with and without the star. \nThere are the following basic commands:\n  :controlflow[*]     Get mermaid code for the control-flow graph of R code (star: Returns the URL to mermaid.live) (aliases: :cfg, :cf)\n     variants: :controlflowbb[*] (:cfgb, :cfb)\n  :dataflow[*]        Get mermaid code for the dataflow graph (star: Returns the URL to mermaid.live) (aliases: :d, :df)\n     variants: :dataflowascii (:df!), :dataflowsilent (:d#, :df#), :dataflowsimple[*] (:ds, :dfs)\n  :execute            Execute the given code as R code. This requires the `--r-session-access` flag to be set and requires the r-shell engine. (aliases: :e, :r)\n  :help               Show help information (aliases: :h, :?)\n  :normalize[*]       Get mermaid code for the normalized AST of R code (star: Returns the URL to mermaid.live) (alias: :n)\n     variants: :normalize# (:n#)\n  :parse              Prints ASCII Art of the parsed, unmodified AST (alias: :p)\n  :query[*]           Query the given R code (use 'help' for more information) (star: Similar to query, but returns the output in json format.)\n  :quit               End the repl (aliases: :q, :exit)\n  :signature          Inspect and extend the signature database: `query` (identical to :query @signature), `info <name>` for where a function comes from (identical to :query @function-info), `add <path>` to mount another database/source, `download` to fetch the full-history database. (alias: :sig)\n  :version            Prints the version of flowR as well as the current version of R\n\nFurthermore, you can directly call the following scripts which accept arguments. If you are unsure, try to add --help after the command.\n  :benchmark          Benchmark the static backwards slicer\n  :slicer             Static backwards executable slicer for R\n  :summarizer         Summarize the results of the benchmark\n\nYou can combine commands by separating them with a semicolon ;.\n\nCommands that accept a file path support two path prefixes:\n  file://<path>   run the command once on the given file or folder\n  watch://<path>  re-run the command whenever the file (or any file in the folder) changes\n                     Press Ctrl+C or enter any other command to leave watch mode.\n\nYou are running flowR v2.17.23 (use :version for details). Check for newer releases and per-install upgrade steps (Docker, npm, source) at:\n  https://github.com/flowr-analysis/flowr/releases\n","stream":"stdout"}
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
{"type":"response-file-analysis","format":"json","id":"1","results":{"parse":{"files":[{"parsed":"[1,1,1,15,10,0,\"expr\",false,\"library(ggplot)\"],[1,1,1,7,1,3,\"SYMBOL_FUNCTION_CALL\",true,\"library\"],[1,1,1,7,3,10,\"expr\",false,\"library\"],[1,8,1,8,2,10,\"'('\",true,\"(\"],[1,9,1,14,4,6,\"SYMBOL\",true,\"ggplot\"],[1,9,1,14,6,10,\"expr\",false,\"ggplot\"],[1,15,1,15,5,10,\"')'\",true,\")\"],[2,1,2,14,23,0,\"expr\",false,\"library(dplyr)\"],[2,1,2,7,14,16,\"SYMBOL_FUNCTION_CALL\",true,\"library\"],[2,1,2,7,16,23,\"expr\",false,\"library\"],[2,8,2,8,15,23,\"'('\",true,\"(\"],[2,9,2,13,17,19,\"SYMBOL\",true,\"dplyr\"],[2,9,2,13,19,23,\"expr\",false,\"dplyr\"],[2,14,2,14,18,23,\"')'\",true,\")\"],[3,1,3,14,36,0,\"expr\",false,\"library(readr)\"],[3,1,3,7,27,29,\"SYMBOL_FUNCTION_CALL\",true,\"library\"],[3,1,3,7,29,36,\"expr\",false,\"library\"],[3,8,3,8,28,36,\"'('\",true,\"(\"],[3,9,3,13,30,32,\"SYMBOL\",true,\"readr\"],[3,9,3,13,32,36,\"expr\",false,\"readr\"],[3,14,3,14,31,36,\"')'\",true,\")\"],[5,1,5,25,42,-59,\"COMMENT\",true,\"# read data with read_csv\"],[6,1,6,28,59,0,\"expr\",false,\"data <- read_csv('data.csv')\"],[6,1,6,4,45,47,\"SYMBOL\",true,\"data\"],[6,1,6,4,47,59,\"expr\",false,\"data\"],[6,6,6,7,46,59,\"LEFT_ASSIGN\",true,\"<-\"],[6,9,6,28,57,59,\"expr\",false,\"read_csv('data.csv')\"],[6,9,6,16,48,50,\"SYMBOL_FUNCTION_CALL\",true,\"read_csv\"],[6,9,6,16,50,57,\"expr\",false,\"read_csv\"],[6,17,6,17,49,57,\"'('\",true,\"(\"],[6,18,6,27,51,53,\"STR_CONST\",true,\"'data.csv'\"],[6,18,6,27,53,57,\"expr\",false,\"'data.csv'\"],[6,28,6,28,52,57,\"')'\",true,\")\"],[7,1,7,30,76,0,\"expr\",false,\"data2 <- read_csv('data2.csv')\"],[7,1,7,5,62,64,\"SYMBOL\",true,\"data2\"],[7,1,7,5,64,76,\"expr\",false,\"data2\"],[7,7,7,8,63,76,\"LEFT_ASSIGN\",true,\"<-\"],[7,10,7,30,74,76,\"expr\",false,\"read_csv('data2.csv')\"],[7,10,7,17,65,67,\"SYMBOL_FUNCTION_CALL\",true,\"read_csv\"],[7,10,7,17,67,74,\"expr\",false,\"read_csv\"],[7,18,7,18,66,74,\"'('\",true,\"(\"],[7,19,7,29,68,70,\"STR_CONST\",true,\"'data2.csv'\"],[7,19,7,29,70,74,\"expr\",false,\"'data2.csv'\"],[7,30,7,30,69,74,\"')'\",true,\")\"],[9,1,9,17,98,0,\"expr\",false,\"m <- mean(data$x)\"],[9,1,9,1,81,83,\"SYMBOL\",true,\"m\"],[9,1,9,1,83,98,\"expr\",false,\"m\"],[9,3,9,4,82,98,\"LEFT_ASSIGN\",true,\"<-\"],[9,6,9,17,96,98,\"expr\",false,\"mean(data$x)\"],[9,6,9,9,84,86,\"SYMBOL_FUNCTION_CALL\",true,\"mean\"],[9,6,9,9,86,96,\"expr\",false,\"mean\"],[9,10,9,10,85,96,\"'('\",true,\"(\"],[9,11,9,16,91,96,\"expr\",false,\"data$x\"],[9,11,9,14,87,89,\"SYMBOL\",true,\"data\"],[9,11,9,14,89,91,\"expr\",false,\"data\"],[9,15,9,15,88,91,\"'$'\",true,\"$\"],[9,16,9,16,90,91,\"SYMBOL\",true,\"x\"],[9,17,9,17,92,96,\"')'\",true,\")\"],[10,1,10,8,110,0,\"expr\",false,\"print(m)\"],[10,1,10,5,101,103,\"SYMBOL_FUNCTION_CALL\",true,\"print\"],[10,1,10,5,103,110,\"expr\",false,\"print\"],[10,6,10,6,102,110,\"'('\",true,\"(\"],[10,7,10,7,104,106,\"SYMBOL\",true,\"m\"],[10,7,10,7,106,110,\"expr\",false,\"m\"],[10,8,10,8,105,110,\"')'\",true,\")\"],[12,1,14,20,158,0,\"expr\",false,\"data %>%\\n\\tggplot(aes(x = x, y = y)) +\\n\\tgeom_point()\"],[12,1,13,33,149,158,\"expr\",false,\"data %>%\\n\\tggplot(aes(x = x, y = y))\"],[12,1,12,4,116,118,\"SYMBOL\",true,\"data\"],[12,1,12,4,118,149,\"expr\",false,\"data\"],[12,6,12,8,117,149,\"SPECIAL\",true,\"%>%\"],[13,9,13,33,147,149,\"expr\",false,\"ggplot(aes(x = x, y = y))\"],[13,9,13,14,120,122,\"SYMBOL_FUNCTION_CALL\",true,\"ggplot\"],[13,9,13,14,122,147,\"expr\",false,\"ggplot\"],[13,15,13,15,121,147,\"'('\",true,\"(\"],[13,16,13,32,142,147,\"expr\",false,\"aes(x = x, y = y)\"],[13,16,13,18,123,125,\"SYMBOL_FUNCTION_CALL\",true,\"aes\"],[13,16,13,18,125,142,\"expr\",false,\"aes\"],[13,19,13,19,124,142,\"'('\",true,\"(\"],[13,20,13,20,126,142,\"SYMBOL_SUB\",true,\"x\"],[13,22,13,22,127,142,\"EQ_SUB\",true,\"=\"],[13,24,13,24,128,130,\"SYMBOL\",true,\"x\"],[13,24,13,24,130,142,\"expr\",false,\"x\"],[13,25,13,25,129,142,\"','\",true,\",\"],[13,27,13,27,134,142,\"SYMBOL_SUB\",true,\"y\"],[13,29,13,29,135,142,\"EQ_SUB\",true,\"=\"],[13,31,13,31,136,138,\"SYMBOL\",true,\"y\"],[13,31,13,31,138,142,\"expr\",false,\"y\"],[13,32,13,32,137,142,\"')'\",true,\")\"],[13,33,13,33,143,147,\"')'\",true,\")\"],[13,35,13,35,148,158,\"'+'\",true,\"+\"],[14,9,14,20,156,158,\"expr\",false,\"geom_point()\"],[14,9,14,18,151,153,\"SYMBOL_FUNCTION_CALL\",true,\"geom_point\"],[14,9,14,18,153,156,\"expr\",false,\"geom_point\"],[14,19,14,19,152,156,\"'('\",true,\"(\"],[14,20,14,20,154,156,\"')'\",true,\")\"],[16,1,16,22,184,0,\"expr\",false,\"plot(data2$x, data2$y)\"],[16,1,16,4,163,165,\"SYMBOL_FUNCTION_CALL\",true,\"plot\"],[16,1,16,4,165,184,\"expr\",false,\"plot\"],[16,5,16,5,164,184,\"'('\",true,\"(\"],[16,6,16,12,170,184,\"expr\",false,\"data2$x\"],[16,6,16,10,166,168,\"SYMBOL\",true,\"data2\"],[16,6,16,10,168,170,\"expr\",false,\"data2\"],[16,11,16,11,167,170,\"'$'\",true,\"$\"],[16,12,16,12,169,170,\"SYMBOL\",true,\"x\"],[16,13,16,13,171,184,\"','\",true,\",\"],[16,15,16,21,179,184,\"expr\",false,\"data2$y\"],[16,15,16,19,175,177,\"SYMBOL\",true,\"data2\"],[16,15,16,19,177,179,\"expr\",false,\"data2\"],[16,20,16,20,176,179,\"'$'\",true,\"$\"],[16,21,16,21,178,179,\"SYMBOL\",true,\"y\"],[16,22,16,22,180,184,\"')'\",true,\")\"],[17,1,17,24,209,0,\"expr\",false,\"points(data2$x, data2$y)\"],[17,1,17,6,188,190,\"SYMBOL_FUNCTION_CALL\",true,\"points\"],[17,1,17,6,190,209,\"expr\",false,\"points\"],[17,7,17,7,189,209,\"'('\",true,\"(\"],[17,8,17,14,195,209,\"expr\",false,\"data2$x\"],[17,8,17,12,191,193,\"SYMBOL\",true,\"data2\"],[17,8,17,12,193,195,\"expr\",false,\"data2\"],[17,13,17,13,192,195,\"'$'\",true,\"$\"],[17,14,17,14,194,195,\"SYMBOL\",true,\"x\"],[17,15,17,15,196,209,\"','\",true,\",\"],[17,17,17,23,204,209,\"expr\",false,\"data2$y\"],[17,17,17,21,200,202,\"SYMBOL\",true,\"data2\"],[17,17,17,21,202,204,\"expr\",false,\"data2\"],[17,22,17,22,201,204,\"'$'\",true,\"$\"],[17,23,17,23,203,204,\"SYMBOL\",true,\"y\"],[17,24,17,24,205,209,\"')'\",true,\")\"],[19,1,19,20,235,0,\"expr\",false,\"print(mean(data2$k))\"],[19,1,19,5,215,217,\"SYMBOL_FUNCTION_CALL\",true,\"print\"],[19,1,19,5,217,235,\"expr\",false,\"print\"],[19,6,19,6,216,235,\"'('\",true,\"(\"],[19,7,19,19,230,235,\"expr\",false,\"mean(data2$k)\"],[19,7,19,10,218,220,\"SYMBOL_FUNCTION_CALL\",true,\"mean\"],[19,7,19,10,220,230,\"expr\",false,\"mean\"],[19,11,19,11,219,230,\"'('\",true,\"(\"],[19,12,19,18,225,230,\"expr\",false,\"data2$k\"],[19,12,19,16,221,223,\"SYMBOL\",true,\"data2\"],[19,12,19,16,223,225,\"expr\",false,\"data2\"],[19,17,19,17,222,225,\"'$'\",true,\"$\"],[19,18,19,18,224,225,\"SYMBOL\",true,\"k\"],[19,19,19,19,226,230,\"')'\",true,\")\"],[19,20,19,20,231,235,\"')'\",true,\")\"]","filePath":"/tmp/tmp-3335384-NGcLnzQt1tBZ-.R"}],".meta":{}},"normalize":{"ast":{"type":"RProject","files":[{"root":{"type":"RExpressionList","children":[{"type":"RFunctionCall","named":true,"location":[1,1,1,7],"lexeme":"library","functionName":{"type":"RSymbol","location":[1,1,1,7],"content":"library","lexeme":"library","info":{"fullRange":[1,1,1,15],"adToks":[],"id":0,"parent":3,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-3335384-NGcLnzQt1tBZ-.R"}},"arguments":[{"type":"RArgument","location":[1,9,1,14],"lexeme":"ggplot","value":{"type":"RSymbol","location":[1,9,1,14],"content":"ggplot","lexeme":"ggplot","info":{"fullRange":[1,9,1,14],"adToks":[],"id":1,"parent":2,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-3335384-NGcLnzQt1tBZ-.R"}},"info":{"fullRange":[1,9,1,14],"adToks":[],"id":2,"parent":3,"nest":0,"file":"/tmp/tmp-3335384-NGcLnzQt1tBZ-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[1,1,1,15],"adToks":[],"id":3,"parent":90,"nest":0,"file":"/tmp/tmp-3335384-NGcLnzQt1tBZ-.R","index":0,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[2,1,2,7],"lexeme":"library","functionName":{"type":"RSymbol","location":[2,1,2,7],"content":"library","lexeme":"library","info":{"fullRange":[2,1,2,14],"adToks":[],"id":4,"parent":7,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-3335384-NGcLnzQt1tBZ-.R"}},"arguments":[{"type":"RArgument","location":[2,9,2,13],"lexeme":"dplyr","value":{"type":"RSymbol","location":[2,9,2,13],"content":"dplyr","lexeme":"dplyr","info":{"fullRange":[2,9,2,13],"adToks":[],"id":5,"parent":6,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-3335384-NGcLnzQt1tBZ-.R"}},"info":{"fullRange":[2,9,2,13],"adToks":[],"id":6,"parent":7,"nest":0,"file":"/tmp/tmp-3335384-NGcLnzQt1tBZ-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[2,1,2,14],"adToks":[],"id":7,"parent":90,"nest":0,"file":"/tmp/tmp-3335384-NGcLnzQt1tBZ-.R","index":1,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[3,1,3,7],"lexeme":"library","functionName":{"type":"RSymbol","location":[3,1,3,7],"content":"library","lexeme":"library","info":{"fullRange":[3,1,3,14],"adToks":[],"id":8,"parent":11,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-3335384-NGcLnzQt1tBZ-.R"}},"arguments":[{"type":"RArgument","location":[3,9,3,13],"lexeme":"readr","value":{"type":"RSymbol","location":[3,9,3,13],"content":"readr","lexeme":"readr","info":{"fullRange":[3,9,3,13],"adToks":[],"id":9,"parent":10,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-3335384-NGcLnzQt1tBZ-.R"}},"info":{"fullRange":[3,9,3,13],"adToks":[],"id":10,"parent":11,"nest":0,"file":"/tmp/tmp-3335384-NGcLnzQt1tBZ-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[3,1,3,14],"adToks":[],"id":11,"parent":90,"nest":0,"file":"/tmp/tmp-3335384-NGcLnzQt1tBZ-.R","index":2,"role":"el-c"}},{"type":"RBinaryOp","location":[6,6,6,7],"lhs":{"type":"RSymbol","location":[6,1,6,4],"content":"data","lexeme":"data","info":{"fullRange":[6,1,6,4],"adToks":[],"id":12,"parent":17,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-3335384-NGcLnzQt1tBZ-.R"}},"rhs":{"type":"RFunctionCall","named":true,"location":[6,9,6,16],"lexeme":"read_csv","functionName":{"type":"RSymbol","location":[6,9,6,16],"content":"read_csv","lexeme":"read_csv","info":{"fullRange":[6,9,6,28],"adToks":[],"id":13,"parent":16,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-3335384-NGcLnzQt1tBZ-.R"}},"arguments":[{"type":"RArgument","location":[6,18,6,27],"lexeme":"'data.csv'","value":{"type":"RString","location":[6,18,6,27],"content":{"str":"data.csv","quotes":"'"},"lexeme":"'data.csv'","info":{"fullRange":[6,18,6,27],"adToks":[],"id":14,"parent":15,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-3335384-NGcLnzQt1tBZ-.R"}},"info":{"fullRange":[6,18,6,27],"adToks":[],"id":15,"parent":16,"nest":0,"file":"/tmp/tmp-3335384-NGcLnzQt1tBZ-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[6,9,6,28],"adToks":[],"id":16,"parent":17,"nest":0,"file":"/tmp/tmp-3335384-NGcLnzQt1tBZ-.R","index":1,"role":"bin-r"}},"operator":"<-","lexeme":"<-","info":{"fullRange":[6,1,6,28],"adToks":[{"type":"RComment","location":[5,1,5,25],"lexeme":"# read data with read_csv","info":{"fullRange":[6,1,6,28],"adToks":[]}}],"id":17,"parent":90,"nest":0,"file":"/tmp/tmp-3335384-NGcLnzQt1tBZ-.R","index":3,"role":"el-c"}},{"type":"RBinaryOp","location":[7,7,7,8],"lhs":{"type":"RSymbol","location":[7,1,7,5],"content":"data2","lexeme":"data2","info":{"fullRange":[7,1,7,5],"adToks":[],"id":18,"parent":23,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-3335384-NGcLnzQt1tBZ-.R"}},"rhs":{"type":"RFunctionCall","named":true,"location":[7,10,7,17],"lexeme":"read_csv","functionName":{"type":"RSymbol","location":[7,10,7,17],"content":"read_csv","lexeme":"read_csv","info":{"fullRange":[7,10,7,30],"adToks":[],"id":19,"parent":22,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-3335384-NGcLnzQt1tBZ-.R"}},"arguments":[{"type":"RArgument","location":[7,19,7,29],"lexeme":"'data2.csv'","value":{"type":"RString","location":[7,19,7,29],"content":{"str":"data2.csv","quotes":"'"},"lexeme":"'data2.csv'","info":{"fullRange":[7,19,7,29],"adToks":[],"id":20,"parent":21,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-3335384-NGcLnzQt1tBZ-.R"}},"info":{"fullRange":[7,19,7,29],"adToks":[],"id":21,"parent":22,"nest":0,"file":"/tmp/tmp-3335384-NGcLnzQt1tBZ-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[7,10,7,30],"adToks":[],"id":22,"parent":23,"nest":0,"file":"/tmp/tmp-3335384-NGcLnzQt1tBZ-.R","index":1,"role":"bin-r"}},"operator":"<-","lexeme":"<-","info":{"fullRange":[7,1,7,30],"adToks":[],"id":23,"parent":90,"nest":0,"file":"/tmp/tmp-3335384-NGcLnzQt1tBZ-.R","index":4,"role":"el-c"}},{"type":"RBinaryOp","location":[9,3,9,4],"lhs":{"type":"RSymbol","location":[9,1,9,1],"content":"m","lexeme":"m","info":{"fullRange":[9,1,9,1],"adToks":[],"id":24,"parent":32,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-3335384-NGcLnzQt1tBZ-.R"}},"rhs":{"type":"RFunctionCall","named":true,"location":[9,6,9,9],"lexeme":"mean","functionName":{"type":"RSymbol","location":[9,6,9,9],"content":"mean","lexeme":"mean","info":{"fullRange":[9,6,9,17],"adToks":[],"id":25,"parent":31,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-3335384-NGcLnzQt1tBZ-.R"}},"arguments":[{"type":"RArgument","location":[9,11,9,16],"lexeme":"data$x","value":{"type":"RAccess","location":[9,15,9,15],"lexeme":"$","accessed":{"type":"RSymbol","location":[9,11,9,14],"content":"data","lexeme":"data","info":{"fullRange":[9,11,9,14],"adToks":[],"id":26,"parent":29,"role":"acc","index":0,"nest":0,"file":"/tmp/tmp-3335384-NGcLnzQt1tBZ-.R"}},"operator":"$","access":[{"type":"RArgument","location":[9,16,9,16],"lexeme":"x","value":{"type":"RSymbol","location":[9,16,9,16],"content":"x","lexeme":"x","info":{"fullRange":[9,16,9,16],"adToks":[],"id":27,"parent":28,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-3335384-NGcLnzQt1tBZ-.R"}},"info":{"fullRange":[9,16,9,16],"adToks":[],"id":28,"parent":29,"nest":0,"file":"/tmp/tmp-3335384-NGcLnzQt1tBZ-.R","index":1,"role":"idx-acc"}}],"info":{"fullRange":[9,11,9,16],"adToks":[],"id":29,"parent":30,"nest":0,"file":"/tmp/tmp-3335384-NGcLnzQt1tBZ-.R","index":0,"role":"arg-v"}},"info":{"fullRange":[9,11,9,16],"adToks":[],"id":30,"parent":31,"nest":0,"file":"/tmp/tmp-3335384-NGcLnzQt1tBZ-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[9,6,9,17],"adToks":[],"id":31,"parent":32,"nest":0,"file":"/tmp/tmp-3335384-NGcLnzQt1tBZ-.R","index":1,"role":"bin-r"}},"operator":"<-","lexeme":"<-","info":{"fullRange":[9,1,9,17],"adToks":[],"id":32,"parent":90,"nest":0,"file":"/tmp/tmp-3335384-NGcLnzQt1tBZ-.R","index":5,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[10,1,10,5],"lexeme":"print","functionName":{"type":"RSymbol","location":[10,1,10,5],"content":"print","lexeme":"print","info":{"fullRange":[10,1,10,8],"adToks":[],"id":33,"parent":36,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-3335384-NGcLnzQt1tBZ-.R"}},"arguments":[{"type":"RArgument","location":[10,7,10,7],"lexeme":"m","value":{"type":"RSymbol","location":[10,7,10,7],"content":"m","lexeme":"m","info":{"fullRange":[10,7,10,7],"adToks":[],"id":34,"parent":35,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-3335384-NGcLnzQt1tBZ-.R"}},"info":{"fullRange":[10,7,10,7],"adToks":[],"id":35,"parent":36,"nest":0,"file":"/tmp/tmp-3335384-NGcLnzQt1tBZ-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[10,1,10,8],"adToks":[],"id":36,"parent":90,"nest":0,"file":"/tmp/tmp-3335384-NGcLnzQt1tBZ-.R","index":6,"role":"el-c"}},{"type":"RBinaryOp","location":[13,35,13,35],"lhs":{"type":"RFunctionCall","named":true,"infixSpecial":true,"lexeme":"data %>%\n\tggplot(aes(x = x, y = y))","location":[12,6,12,8],"functionName":{"type":"RSymbol","location":[12,6,12,8],"lexeme":"%>%","content":"%>%","info":{"id":37,"parent":52,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-3335384-NGcLnzQt1tBZ-.R"}},"arguments":[{"type":"RArgument","location":[12,1,12,4],"value":{"type":"RSymbol","location":[12,1,12,4],"content":"data","lexeme":"data","info":{"fullRange":[12,1,12,4],"adToks":[],"id":38,"parent":39,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-3335384-NGcLnzQt1tBZ-.R"}},"lexeme":"data","info":{"id":39,"parent":52,"nest":0,"file":"/tmp/tmp-3335384-NGcLnzQt1tBZ-.R","index":1,"role":"call-arg"}},{"type":"RArgument","location":[13,9,13,14],"value":{"type":"RFunctionCall","named":true,"location":[13,9,13,14],"lexeme":"ggplot","functionName":{"type":"RSymbol","location":[13,9,13,14],"content":"ggplot","lexeme":"ggplot","info":{"fullRange":[13,9,13,33],"adToks":[],"id":40,"parent":50,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-3335384-NGcLnzQt1tBZ-.R"}},"arguments":[{"type":"RArgument","location":[13,16,13,32],"lexeme":"aes(x = x, y = y)","value":{"type":"RFunctionCall","named":true,"location":[13,16,13,18],"lexeme":"aes","functionName":{"type":"RSymbol","location":[13,16,13,18],"content":"aes","lexeme":"aes","info":{"fullRange":[13,16,13,32],"adToks":[],"id":41,"parent":48,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-3335384-NGcLnzQt1tBZ-.R"}},"arguments":[{"type":"RArgument","location":[13,20,13,20],"lexeme":"x","name":{"type":"RSymbol","location":[13,20,13,20],"content":"x","lexeme":"x","info":{"fullRange":[13,20,13,20],"adToks":[],"id":42,"parent":44,"role":"arg-n","index":0,"nest":0,"file":"/tmp/tmp-3335384-NGcLnzQt1tBZ-.R"}},"value":{"type":"RSymbol","location":[13,24,13,24],"content":"x","lexeme":"x","info":{"fullRange":[13,24,13,24],"adToks":[],"id":43,"parent":44,"role":"arg-v","index":1,"nest":0,"file":"/tmp/tmp-3335384-NGcLnzQt1tBZ-.R"}},"info":{"fullRange":[13,20,13,20],"adToks":[],"id":44,"parent":48,"nest":0,"file":"/tmp/tmp-3335384-NGcLnzQt1tBZ-.R","index":1,"role":"call-arg"}},{"type":"RArgument","location":[13,27,13,27],"lexeme":"y","name":{"type":"RSymbol","location":[13,27,13,27],"content":"y","lexeme":"y","info":{"fullRange":[13,27,13,27],"adToks":[],"id":45,"parent":47,"role":"arg-n","index":0,"nest":0,"file":"/tmp/tmp-3335384-NGcLnzQt1tBZ-.R"}},"value":{"type":"RSymbol","location":[13,31,13,31],"content":"y","lexeme":"y","info":{"fullRange":[13,31,13,31],"adToks":[],"id":46,"parent":47,"role":"arg-v","index":1,"nest":0,"file":"/tmp/tmp-3335384-NGcLnzQt1tBZ-.R"}},"info":{"fullRange":[13,27,13,27],"adToks":[],"id":47,"parent":48,"nest":0,"file":"/tmp/tmp-3335384-NGcLnzQt1tBZ-.R","index":2,"role":"call-arg"}}],"info":{"fullRange":[13,16,13,32],"adToks":[],"id":48,"parent":49,"nest":0,"file":"/tmp/tmp-3335384-NGcLnzQt1tBZ-.R","index":0,"role":"arg-v"}},"info":{"fullRange":[13,16,13,32],"adToks":[],"id":49,"parent":50,"nest":0,"file":"/tmp/tmp-3335384-NGcLnzQt1tBZ-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[13,9,13,33],"adToks":[],"id":50,"parent":51,"nest":0,"file":"/tmp/tmp-3335384-NGcLnzQt1tBZ-.R","index":0,"role":"arg-v"}},"lexeme":"ggplot","info":{"id":51,"parent":52,"nest":0,"file":"/tmp/tmp-3335384-NGcLnzQt1tBZ-.R","index":2,"role":"call-arg"}}],"info":{"adToks":[],"id":52,"parent":55,"nest":0,"file":"/tmp/tmp-3335384-NGcLnzQt1tBZ-.R","role":"bin-l"}},"rhs":{"type":"RFunctionCall","named":true,"location":[14,9,14,18],"lexeme":"geom_point","functionName":{"type":"RSymbol","location":[14,9,14,18],"content":"geom_point","lexeme":"geom_point","info":{"fullRange":[14,9,14,20],"adToks":[],"id":53,"parent":54,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-3335384-NGcLnzQt1tBZ-.R"}},"arguments":[],"info":{"fullRange":[14,9,14,20],"adToks":[],"id":54,"parent":55,"nest":0,"file":"/tmp/tmp-3335384-NGcLnzQt1tBZ-.R","index":1,"role":"bin-r"}},"operator":"+","lexeme":"+","info":{"fullRange":[12,1,14,20],"adToks":[],"id":55,"parent":90,"nest":0,"file":"/tmp/tmp-3335384-NGcLnzQt1tBZ-.R","index":7,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[16,1,16,4],"lexeme":"plot","functionName":{"type":"RSymbol","location":[16,1,16,4],"content":"plot","lexeme":"plot","info":{"fullRange":[16,1,16,22],"adToks":[],"id":56,"parent":67,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-3335384-NGcLnzQt1tBZ-.R"}},"arguments":[{"type":"RArgument","location":[16,6,16,12],"lexeme":"data2$x","value":{"type":"RAccess","location":[16,11,16,11],"lexeme":"$","accessed":{"t
... [1030251 more characters cut, run the example to see the whole response]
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
                - _The dataflow query simply returns the dataflow graph, there is no need to pass it multiple times!_ (object)
                    - **type** [required] _The type of the query._ (string)
                        Only allows: 'dataflow'
                    - **environments** [optional] _Whether to include the environments of the vertices and function definitions (default: true). They make up most of the answer, so leave them out if only the graph itself is of interest._ (boolean)
                - _Either returns all function definitions alongside whether they are recursive, or just those matching the filters._ (object)
                    - **type** [required] _The type of the query._ (string)
                        Only allows: 'does-call'
                    - **queryId** [optional] _An optional unique identifier for this query, to identify it in the output._ (string)
                    - **call** [required] _The function from which calls are being made. This is a slicing criterion that resolves to a function definition node._ (string)
                    - **calls** [required] _The constraints on which functions are being called. This can be a combination of name-based or id-based constraints, combined with logical operators (and, or, one-of)._ (object)
                    - **expandLibraryInternals** [optional] _Expand a reached library/built-in leaf call into its internal callees via the signature database and match constraints against those too (default false)._ (boolean)
                - _The dataflow-lens query returns a simplified view on the dataflow graph_ (object)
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
                - _The id map query retrieves the id map from the normalized AST._ (object)
                    - **type** [required] _The type of the query._ (string)
                        Only allows: 'id-map'
                - _The normalized AST query simply returns the normalized AST, there is no need to pass it multiple times!_ (object)
                    - **type** [required] _The type of the query._ (string)
                        Only allows: 'normalized-ast'
                - _The cluster query calculates and returns all clusters in the dataflow graph._ (object)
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
                    - **includeCallees** [optional] _If set (and slicing backward), continue the slice past a function-definition boundary, also including the definition's binding and call sites._ (boolean)
                    - **perFile** [optional] _Reconstruct the slice as the project's files, reported in `reconstruct.files` in loading order with their paths, instead of only the entry file._ (boolean)
                    - **reportPackages** [optional] _Also report the packages the slice calls into, i.e. what this selection needs installed rather than what the whole program loads._ (boolean)
                - _Provenance query definition_ (object)
                    - **type** [required] _The type of the query._ (string)
                        Only allows: 'provenance'
                    - **criterion** [required] _The slicing criterion to use._ (string)
                    - **restrictFdef** [optional] _Whether to stop on fdef boundaries._ (boolean)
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
                - _Query to inspect which functions throw exceptions._ (object)
                    - **type** [required] _The type of the query._ (string)
                        Only allows: 'inspect-exception'
                    - **filter** [optional] _If given, only function definitions that match one of the given slicing criteria are considered. Each criterion can be either `line:column`, `line@variable-name`, or `$id`, where the latter directly specifies the node id of the function definition to be considered._ (array)
                    Valid item types:
                        - [required] (string)
                - _Either returns all function definitions alongside whether they are higher-order functions, or just those matching the filters._ (object)
                    - **type** [required] _The type of the query._ (string)
                        Only allows: 'inspect-higher-order'
                    - **filter** [optional] _If given, only function definitions that match one of the given slicing criteria are considered. Each criterion can be either `line:column`, `line@variable-name`, or `$id`, where the latter directly specifies the node id of the function definition to be considered._ (array)
                    Valid item types:
                        - [required] (string)
                - _Either returns all function definitions alongside whether they are recursive, or just those matching the filters._ (object)
                    - **type** [required] _The type of the query._ (string)
                        Only allows: 'inspect-recursion'
                    - **filter** [optional] _If given, only function definitions that match one of the given slicing criteria are considered. Each criterion can be either `line:column`, `line@variable-name`, or `$id`, where the latter directly specifies the node id of the function definition to be considered._ (array)
                    Valid item types:
                        - [required] (string)
                - _Either returns all function definitions alongside what they and their formals do, or just those matching the filters._ (object)
                    - **type** [required] _The type of the query._ (string)
                        Only allows: 'inspect-fn-props'
                    - **filter** [optional] _If given, only function definitions that match one of the given slicing criteria are considered. Each criterion can be either `line:column`, `line@variable-name`, or `$id`, where the latter directly specifies the node id of the function definition to be considered._ (array)
                    Valid item types:
                        - [required] (string)
                    - **natives** [optional] _The native routines of the analyzed package (as the signature database records them), whose purity and concurrency the calls to them inherit._ (array)
                    Valid item types:
                        - (object)
                    - **maxDepth** [optional] _How far a value is followed back through names and calls when deciding what a formal stands for (default 6)._ (number)
                    - **only** [optional] _Infer only what the formals do, or only what the function itself does; both are inferred when this is left out._ (string)
                        Only allows: 'arguments', 'function'
                    - **formals** [optional] _Keep only the formals written as one of these names._ (array)
                    Valid item types:
                        - (string)
                    - **props** [optional] _Keep only these properties, named as the ArgProp/CallProp/SemanticCallTag members they are._ (array)
                    Valid item types:
                        - (string)
                            Only allows: 'Forced', 'NoDefault', 'Alias', 'Value', 'Shape', 'Flag', 'Resource', 'Written', 'Nse', 'Callee', 'Presence', 'Bounds', 'Atomic', 'Handle', 'Lazy', 'Injectable', 'Deparsed', 'Optional', 'Required', 'Guarded', 'Pure', 'MayPure', 'Throws', 'Invisible', 'Generic', 'Method', 'Scope', 'NonDet', 'Ambient', 'Configures', 'Ffi', 'Lang', 'Strict', 'Concurrent', 'Primitive', 'Random', 'File', 'TempFile', 'Network', 'Process', 'User', 'Interactive', 'CommandLine', 'Glob', 'Graphics', 'Console', 'Database', 'Opens', 'Closes', 'Reads', 'Writes', 'Prints', 'Narrows', 'Edits', 'Statistics', 'Transforms', 'Deprecated', 'Eval', 'Html', 'JavaScript', 'LoadsPackage', 'AttachesPackage', 'ChecksPackage', 'DetachesPackage', 'Declares', 'Frames', 'AsksExistence', 'GetsIfPresent', 'ListsNames', 'ShowsValue', 'SetDifference', 'EndsDocument', 'RecordsPlot', 'SetsParentEnv', 'DrawsPoints', 'DrawsLines', 'DrawsBars', 'DrawsAreas', 'DrawsDistribution', 'DrawsTiles', 'DrawsPie', 'DrawsMap', 'DrawsText', 'MapsAesthetics', 'ArrangesPlots', 'BuildsTable', 'ContinuousScale', 'DiscreteScale'
                - _Returns what function definitions ask of the calls they return from, for all of them or just those matching the filter._ (object)
                    - **type** [required] _The type of the query._ (string)
                        Only allows: 'inspect-fn-guards'
                    - **filter** [optional] _If given, only function definitions that match one of the given slicing criteria are considered. Each criterion can be either `line:column`, `line@variable-name`, or `$id`, where the latter directly specifies the node id of the function definition to be considered._ (array)
                    Valid item types:
                        - [required] (string)
                    - **kind** [optional] _Keep only the conditions the function checks itself, or only those R checks for it._ (string)
                        Only allows: 'explicit', 'implicit'
                    - **onlyPure** [optional] _Keep only the conditions failing before any side effect._ (boolean)
                    - **formals** [optional] _Keep only what is said about the formals written as one of these names._ (array)
                    Valid item types:
                        - (string)
                    - **builtIns** [optional] _Also state what these functions of R ask for, written `name` or `pkg::name`._ (array)
                    Valid item types:
                        - (string)
                    - **natives** [optional] _The native routines of the analyzed package (as the signature database records them), whose contracts the calls to them inherit._ (array)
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
                - _Returns where the value of a node comes from, as the origins it reads from._ (object)
                    - **type** [required] _The type of the query._ (string)
                        Only allows: 'origin'
                    - **criterion** [required] _The slicing criterion of the node whose origin to find._ (string)
                - _The linter query lints for the given set of rules and returns the result._ (object)
                    - **type** [required] _The type of the query._ (string)
                        Only allows: 'linter'
                    - **format** [optional] _Print the findings in a machine-readable format instead of the human-readable summary._ (string)
                        Only allows: 'text', 'sarif', 'github'
                    - **rules** _The rules to lint for. If unset, all rules will be included._ (array)
                    Valid item types:
                        - (string)
                            Only allows: 'deprecated-functions', 'file-path-validity', 'seeded-randomness', 'absolute-file-paths', 'unused-definitions', 'naming-convention', 'network-functions', 'dataframe-access-validation', 'dead-code', 'useless-loop', 'problematic-inputs', 'stop-call', 'roxygen-arguments', 'software-has-license', 'software-has-tests', 'no-leaked-credentials', 'undefined-symbol', 'unused-import', 'syntactically-valid', 'unclosed-connection', 'overwritten-file', 'unescaped-arguments', 'namespace-access', 'class-string-comparison', 'description-metadata', 'documentation-mismatch', 'non-ascii-code', 'true-false-abbreviation', 'bogus-return', 'package-hooks', 'global-environment-modification', 'namespace-tampering', 's3-method-consistency', 'foreign-function-calls', 'dependency-declaration', 'call-arguments', 'package-structure', 'compiled-code', 'package-metafiles', 'rd-files', 'package-data', 'package-runtime', 'secret-exfiltration', 'process-state-in-session', 'code-clones', 'call-contracts', 'interactive-functions', 'autoload-files', 'notebook-cell-order', 'project-entry-point'
                        - (object)
                            - **name** [required] (string)
                                Only allows: 'deprecated-functions', 'file-path-validity', 'seeded-randomness', 'absolute-file-paths', 'unused-definitions', 'naming-convention', 'network-functions', 'dataframe-access-validation', 'dead-code', 'useless-loop', 'problematic-inputs', 'stop-call', 'roxygen-arguments', 'software-has-license', 'software-has-tests', 'no-leaked-credentials', 'undefined-symbol', 'unused-import', 'syntactically-valid', 'unclosed-connection', 'overwritten-file', 'unescaped-arguments', 'namespace-access', 'class-string-comparison', 'description-metadata', 'documentation-mismatch', 'non-ascii-code', 'true-false-abbreviation', 'bogus-return', 'package-hooks', 'global-environment-modification', 'namespace-tampering', 's3-method-consistency', 'foreign-function-calls', 'dependency-declaration', 'call-arguments', 'package-structure', 'compiled-code', 'package-metafiles', 'rd-files', 'package-data', 'package-runtime', 'secret-exfiltration', 'process-state-in-session', 'code-clones', 'call-contracts', 'interactive-functions', 'autoload-files', 'notebook-cell-order', 'project-entry-point'
                            - **config** (object)
                    - **tags** [optional] _Lint for every rule carrying one of these tags, e.g. cmd-check for the R CMD check rules._ (array)
                    Valid item types:
                        - (string)
                            Only allows: 'bug', 'deprecated', 'documentation', 'experimental', 'performance', 'robustness', 'rver3', 'rver4', 'readability', 'reproducibility', 'security', 'shiny', 'smell', 'style', 'usability', 'cmd-check', 'quickfix'
                - _Dice query: selects only paths from the given start nodes that reach the given end nodes._ (object)
                    - **type** [required] _The type of the query._ (string)
                        Only allows: 'dice'
                    - **from** [required] _Slicing criteria for the start of the dice (forward slice seeds)._ (array)
                    Valid item types:
                        - (string)
                    - **to** [required] _Slicing criteria for the end of the dice (backward slice seeds)._ (array)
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
                    - **includeCallees** [optional] _If set (and slicing backward), continue the slice past a function-definition boundary, also including the definition's binding and call sites._ (boolean)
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
                - _Reports which packages export a function name, its signature/details in each, and whether flowR itself carries a built-in definition for it._ (object)
                    - **type** [required] _The type of the query._ (string)
                        Only allows: 'function-info'
                    - **name** [required] _The bare function/symbol name to look up._ (string)
                    - **packages** [optional] _Restrict the package list to these names; every exporting package is considered when omitted._ (array)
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
                - _The alias query returns all aliases of the identifiers given as slicing criteria or node ids._ (object)
                    - **type** [required] _The type of the query._ (string)
                        Only allows: 'aliases'
                    - **criteria** [optional] _The slicing criteria of the nodes we want to find the alias for._ (array)
                    Valid item types:
                        - (string)
                    - **id** [optional] _The NodeId of the nodes we want to find the alias for._ (array)
                    Valid item types:
                        - (number)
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
