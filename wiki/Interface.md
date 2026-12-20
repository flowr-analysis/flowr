_<span title="an overview of flowR's interface">Generated</span> from '[wiki-interface.ts](https://github.com/flowr-analysis/flowr/tree/main/src/documentation/wiki-interface.ts "src/documentation/wiki-interface.ts")' on 2026-12-20, 09:44:04 UTC (v2.17.23, R v4.5.0), do not edit directly._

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
    "r": "4.5.0",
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
{"type":"hello","clientName":"client-0","versions":{"flowr":"2.17.23","r":"4.5.0","engine":"r-shell"}}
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
{"type":"response-file-analysis","format":"json","id":"1","results":{"parse":{"files":[{"parsed":"[1,1,1,6,7,0,\"expr\",false,\"x <- 1\"],[1,1,1,1,1,3,\"SYMBOL\",true,\"x\"],[1,1,1,1,3,7,\"expr\",false,\"x\"],[1,3,1,4,2,7,\"LEFT_ASSIGN\",true,\"<-\"],[1,6,1,6,4,5,\"NUM_CONST\",true,\"1\"],[1,6,1,6,5,7,\"expr\",false,\"1\"],[2,1,2,5,16,0,\"expr\",false,\"x + 1\"],[2,1,2,1,10,12,\"SYMBOL\",true,\"x\"],[2,1,2,1,12,16,\"expr\",false,\"x\"],[2,3,2,3,11,16,\"'+'\",true,\"+\"],[2,5,2,5,13,14,\"NUM_CONST\",true,\"1\"],[2,5,2,5,14,16,\"expr\",false,\"1\"]","filePath":"/tmp/tmp-5512-ZdOmItNbt1MX-.R"}],".meta":{}},"normalize":{"ast":{"type":"RProject","files":[{"root":{"type":"RExpressionList","children":[{"type":"RBinaryOp","location":[1,3,1,4],"lhs":{"type":"RSymbol","location":[1,1,1,1],"content":"x","lexeme":"x","info":{"fullRange":[1,1,1,1],"adToks":[],"id":0,"parent":2,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-5512-ZdOmItNbt1MX-.R"}},"rhs":{"location":[1,6,1,6],"lexeme":"1","info":{"fullRange":[1,6,1,6],"adToks":[],"id":1,"parent":2,"role":"bin-r","index":1,"nest":0,"file":"/tmp/tmp-5512-ZdOmItNbt1MX-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,1,1,6],"adToks":[],"id":2,"parent":6,"nest":0,"file":"/tmp/tmp-5512-ZdOmItNbt1MX-.R","index":0,"role":"el-c"}},{"type":"RBinaryOp","location":[2,3,2,3],"lhs":{"type":"RSymbol","location":[2,1,2,1],"content":"x","lexeme":"x","info":{"fullRange":[2,1,2,1],"adToks":[],"id":3,"parent":5,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-5512-ZdOmItNbt1MX-.R"}},"rhs":{"location":[2,5,2,5],"lexeme":"1","info":{"fullRange":[2,5,2,5],"adToks":[],"id":4,"parent":5,"role":"bin-r","index":1,"nest":0,"file":"/tmp/tmp-5512-ZdOmItNbt1MX-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"operator":"+","lexeme":"+","info":{"fullRange":[2,1,2,5],"adToks":[],"id":5,"parent":6,"nest":0,"file":"/tmp/tmp-5512-ZdOmItNbt1MX-.R","index":1,"role":"el-c"}}],"info":{"adToks":[],"id":6,"nest":0,"file":"/tmp/tmp-5512-ZdOmItNbt1MX-.R","role":"root","index":0}},"filePath":"/tmp/tmp-5512-ZdOmItNbt1MX-.R"}],"info":{"id":7}},".meta":{}},"dataflow":{"unknownReferences":[],"in":[{"nodeId":2,"name":"<-","type":2},{"nodeId":5,"name":"+","type":2}],"out":[{"nodeId":0,"name":"x","type":4,"definedAt":2,"value":[1]}],"environment":{"level":0,"current":{"id":2164,"parent":"<BuiltInEnvironment>","memory":[["x",[{"nodeId":0,"name":"x","type":4,"definedAt":2,"value":[1]}]],["#sink:output",[{"nodeId":5,"name":"#sink:output","type":4,"definedAt":5,"cds":[]}]]],"globalEnv":true}},"graph":{"rootVertices":[1,0,2,3,4,5],"vertexInformation":[[1,{"tag":"value","id":1}],[0,{"tag":"vdef","id":0,"source":[1]}],[2,{"tag":"fcall","id":2,"name":"<-","onlyBuiltin":true,"args":[{"nodeId":0,"type":32},{"nodeId":1,"type":32}],"origin":["builtin:assign"]}],[3,{"tag":"use","id":3}],[4,{"tag":"value","id":4}],[5,{"tag":"fcall","id":5,"name":"+","onlyBuiltin":true,"args":[{"nodeId":3,"type":32},{"nodeId":4,"type":32}],"origin":["builtin:d"]}]],"edgeInformation":[[2,[[1,{"types":65}],[0,{"types":72}],["built-in:<-",{"types":5}],[3,{"types":4096}]]],[1,[[0,{"types":4096}]]],[0,[[2,{"types":4098}],[1,{"types":2}]]],[5,[[3,{"types":65}],[4,{"types":65}],["built-in:+",{"types":5}]]],[3,[[0,{"types":1}],[4,{"types":4096}]]],[4,[[5,{"types":4096}]]]],"_unknownSideEffects":[],"_ambientAccess":[[5,{"reads":["#options","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}]]},"entryPoint":2,"cfgEntry":1,"exitPoints":[{"type":0,"nodeId":5}],"hooks":[],".meta":{}}}}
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
{"type":"hello","clientName":"client-0","versions":{"flowr":"2.17.23","r":"4.5.0","engine":"r-shell"}}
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
{"id":"1","type":"error","fatal":false,"reason":"Error while analyzing file sample.R: GuardError: unable to parse R code (see the log for more information) for request {\"request\":\"text\",\"content\":\"x <-\"}}\n Report a Bug: https://github.com/flowr-analysis/flowr/issues/new?body=%3C!%2D%2D%20Please%20describe%20your%20issue%20in%20more%20detail%20below!%20%2D%2D%3E%0A%0A%0A%3C!%2D%2D%20Automatically%20generated%20issue%20metadata%2C%20please%20do%20not%20edit%20or%20delete%20content%20below%20this%20line%20%2D%2D%3E%0A%2D%2D%2D%0A%0AflowR%20version%3A%202.17.23%0Anode%20version%3A%20v25.6.1%0Anode%20arch%3A%20x64%0Anode%20platform%3A%20linux%0Amessage%3A%20%60unable%20to%20parse%20R%20code%20%28see%20the%20log%20for%20more%20information%29%20for%20request%20%7B%22request%22%3A%22text%22%2C%22content%22%3A%22x%20%3C%2D%22%7D%7D%60%0Astack%20trace%3A%0A%60%60%60%0A%20%20%20%20at%20guard%20%28%3C%3E%2Fsrc%2Futil%2Fassert.ts%3A125%3A9%29%0A%20%20%20%20at%20guardRetrievedOutput%20%28%3C%3E%2Fsrc%2Fr%2Dbridge%2Fretriever.ts%3A137%3A7%29%0A%20%20%20%20at%20%2Fhome%2Frunner%2Fwork%2Fflowr%2Fflowr%2Fsrc%2Fr%2Dbridge%2Fretriever.ts%3A106%3A4%0A%20%20%20%20at%20processTicksAndRejections%20%28node%3Ainternal%2Fprocess%2Ftask_queues%3A104%3A5%29%0A%20%20%20%20at%20async%20Object.parseRequests%20%5Bas%20processor%5D%20%28%3C%3E%2Fsrc%2Fr%2Dbridge%2Fparser.ts%3A112%3A19%29%0A%20%20%20%20at%20async%20PipelineExecutor.nextStep%20%28%3C%3E%2Fsrc%2Fcore%2Fpipeline%2Dexecutor.ts%3A189%3A25%29%0A%20%20%20%20at%20async%20FlowrAnalyzerCache.stepTapeUntil%20%28%3C%3E%2Fsrc%2Fproject%2Fcache%2Fflowr%2Danalyzer%2Dcache.ts%3A131%3A4%29%0A%60%60%60%0A%0A%2D%2D%2D%0A%09"}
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
{"type":"hello","clientName":"client-0","versions":{"flowr":"2.17.23","r":"4.5.0","engine":"r-shell"}}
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
{"type":"response-file-analysis","format":"json","id":"1","cfg":{"graph":{"roots":[0,1,2,6,5,7,8,12,11,13,14,15,16,17,18,19,23,25,27,29,30,31],"vtxInfos":[[0,[2,0]],[1,[2,1]],[2,[2,2]],[6,[2,6]],[5,[2,5]],[7,[1,7]],[8,[2,8]],[12,[2,12]],[11,[2,11]],[13,[1,13]],[14,[2,14]],[15,[1,15]],[16,[2,16]],[17,[2,17]],[18,[2,18]],[19,[2,19]],[23,[2,23]],[25,[1,25]],[27,[2,27]],[29,[1,29]],[30,[2,30]],[31,[1,31]]],"bbChildren":[],"edgeInfos":[[2,[[6,{"id":15,"when":true}],[12,{"id":15,"when":false}]]],[0,[[1,0]]],[1,[[2,0]]],[7,[[8,0]]],[6,[[5,0]]],[5,[[7,0]]],[8,[[15,0]]],[15,[[17,0]]],[13,[[14,0]]],[12,[[11,0]]],[11,[[13,0]]],[14,[[15,0]]],[19,[[16,0]]],[18,[[19,0]]],[17,[[18,0]]],[25,[[27,0]]],[23,[[25,0]]],[29,[[30,0]]],[27,[[29,0]]],[30,[[16,0]]],[16,[[23,{"id":31,"when":true}],[31,{"id":31,"when":false}]]]],"mayHaveBasicBlocks":false},"entryPoints":[0],"exitPoints":[31],"returns":[],"breaks":[],"nexts":[]},"results":{"parse":{"files":[{"parsed":"[1,1,1,42,38,0,\"expr\",false,\"if(unknown > 0) { x <- 2 } else { x <- 5 }\"],[1,1,1,2,1,38,\"IF\",true,\"if\"],[1,3,1,3,2,38,\"'('\",true,\"(\"],[1,4,1,14,9,38,\"expr\",false,\"unknown > 0\"],[1,4,1,10,3,5,\"SYMBOL\",true,\"unknown\"],[1,4,1,10,5,9,\"expr\",false,\"unknown\"],[1,12,1,12,4,9,\"GT\",true,\">\"],[1,14,1,14,6,7,\"NUM_CONST\",true,\"0\"],[1,14,1,14,7,9,\"expr\",false,\"0\"],[1,15,1,15,8,38,\"')'\",true,\")\"],[1,17,1,26,22,38,\"expr\",false,\"{ x <- 2 }\"],[1,17,1,17,12,22,\"'{'\",true,\"{\"],[1,19,1,24,19,22,\"expr\",false,\"x <- 2\"],[1,19,1,19,13,15,\"SYMBOL\",true,\"x\"],[1,19,1,19,15,19,\"expr\",false,\"x\"],[1,21,1,22,14,19,\"LEFT_ASSIGN\",true,\"<-\"],[1,24,1,24,16,17,\"NUM_CONST\",true,\"2\"],[1,24,1,24,17,19,\"expr\",false,\"2\"],[1,26,1,26,18,22,\"'}'\",true,\"}\"],[1,28,1,31,23,38,\"ELSE\",true,\"else\"],[1,33,1,42,35,38,\"expr\",false,\"{ x <- 5 }\"],[1,33,1,33,25,35,\"'{'\",true,\"{\"],[1,35,1,40,32,35,\"expr\",false,\"x <- 5\"],[1,35,1,35,26,28,\"SYMBOL\",true,\"x\"],[1,35,1,35,28,32,\"expr\",false,\"x\"],[1,37,1,38,27,32,\"LEFT_ASSIGN\",true,\"<-\"],[1,40,1,40,29,30,\"NUM_CONST\",true,\"5\"],[1,40,1,40,30,32,\"expr\",false,\"5\"],[1,42,1,42,31,35,\"'}'\",true,\"}\"],[2,1,2,36,84,0,\"expr\",false,\"for(i in 1:x) { print(x); print(i) }\"],[2,1,2,3,41,84,\"FOR\",true,\"for\"],[2,4,2,13,53,84,\"forcond\",false,\"(i in 1:x)\"],[2,4,2,4,42,53,\"'('\",true,\"(\"],[2,5,2,5,43,53,\"SYMBOL\",true,\"i\"],[2,7,2,8,44,53,\"IN\",true,\"in\"],[2,10,2,12,51,53,\"expr\",false,\"1:x\"],[2,10,2,10,45,46,\"NUM_CONST\",true,\"1\"],[2,10,2,10,46,51,\"expr\",false,\"1\"],[2,11,2,11,47,51,\"':'\",true,\":\"],[2,12,2,12,48,50,\"SYMBOL\",true,\"x\"],[2,12,2,12,50,51,\"expr\",false,\"x\"],[2,13,2,13,49,53,\"')'\",true,\")\"],[2,15,2,36,81,84,\"expr\",false,\"{ print(x); print(i) }\"],[2,15,2,15,54,81,\"'{'\",true,\"{\"],[2,17,2,24,64,81,\"expr\",false,\"print(x)\"],[2,17,2,21,55,57,\"SYMBOL_FUNCTION_CALL\",true,\"print\"],[2,17,2,21,57,64,\"expr\",false,\"print\"],[2,22,2,22,56,64,\"'('\",true,\"(\"],[2,23,2,23,58,60,\"SYMBOL\",true,\"x\"],[2,23,2,23,60,64,\"expr\",false,\"x\"],[2,24,2,24,59,64,\"')'\",true,\")\"],[2,25,2,25,65,81,\"';'\",true,\";\"],[2,27,2,34,77,81,\"expr\",false,\"print(i)\"],[2,27,2,31,68,70,\"SYMBOL_FUNCTION_CALL\",true,\"print\"],[2,27,2,31,70,77,\"expr\",false,\"print\"],[2,32,2,32,69,77,\"'('\",true,\"(\"],[2,33,2,33,71,73,\"SYMBOL\",true,\"i\"],[2,33,2,33,73,77,\"expr\",false,\"i\"],[2,34,2,34,72,77,\"')'\",true,\")\"],[2,36,2,36,78,81,\"'}'\",true,\"}\"]","filePath":"/tmp/tmp-5512-BpaAM9UbSv6Z-.R"}],".meta":{}},"normalize":{"ast":{"type":"RProject","files":[{"root":{"type":"RExpressionList","children":[{"type":"RIfThenElse","condition":{"type":"RBinaryOp","location":[1,12,1,12],"lhs":{"type":"RSymbol","location":[1,4,1,10],"content":"unknown","lexeme":"unknown","info":{"fullRange":[1,4,1,10],"adToks":[],"id":0,"parent":2,"role":"bin-l","index":0,"nest":1,"file":"/tmp/tmp-5512-BpaAM9UbSv6Z-.R"}},"rhs":{"location":[1,14,1,14],"lexeme":"0","info":{"fullRange":[1,14,1,14],"adToks":[],"id":1,"parent":2,"role":"bin-r","index":1,"nest":1,"file":"/tmp/tmp-5512-BpaAM9UbSv6Z-.R"},"type":"RNumber","content":{"num":0,"complexNumber":false,"markedAsInt":false}},"operator":">","lexeme":">","info":{"fullRange":[1,4,1,14],"adToks":[],"id":2,"parent":15,"nest":1,"file":"/tmp/tmp-5512-BpaAM9UbSv6Z-.R","role":"if-c"}},"then":{"type":"RExpressionList","children":[{"type":"RBinaryOp","location":[1,21,1,22],"lhs":{"type":"RSymbol","location":[1,19,1,19],"content":"x","lexeme":"x","info":{"fullRange":[1,19,1,19],"adToks":[],"id":5,"parent":7,"role":"bin-l","index":0,"nest":1,"file":"/tmp/tmp-5512-BpaAM9UbSv6Z-.R"}},"rhs":{"location":[1,24,1,24],"lexeme":"2","info":{"fullRange":[1,24,1,24],"adToks":[],"id":6,"parent":7,"role":"bin-r","index":1,"nest":1,"file":"/tmp/tmp-5512-BpaAM9UbSv6Z-.R"},"type":"RNumber","content":{"num":2,"complexNumber":false,"markedAsInt":false}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,19,1,24],"adToks":[],"id":7,"parent":8,"nest":1,"file":"/tmp/tmp-5512-BpaAM9UbSv6Z-.R","index":0,"role":"el-c"}}],"grouping":[{"type":"RSymbol","location":[1,17,1,17],"content":"{","lexeme":"{","info":{"fullRange":[1,17,1,26],"adToks":[],"id":3,"parent":8,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-5512-BpaAM9UbSv6Z-.R"}},{"type":"RSymbol","location":[1,26,1,26],"content":"}","lexeme":"}","info":{"fullRange":[1,17,1,26],"adToks":[],"id":4,"parent":8,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-5512-BpaAM9UbSv6Z-.R"}}],"info":{"adToks":[],"id":8,"parent":15,"nest":1,"file":"/tmp/tmp-5512-BpaAM9UbSv6Z-.R","index":1,"role":"if-then"}},"location":[1,1,1,2],"lexeme":"if","info":{"fullRange":[1,1,1,42],"adToks":[],"id":15,"parent":32,"nest":1,"file":"/tmp/tmp-5512-BpaAM9UbSv6Z-.R","index":0,"role":"el-c"},"otherwise":{"type":"RExpressionList","children":[{"type":"RBinaryOp","location":[1,37,1,38],"lhs":{"type":"RSymbol","location":[1,35,1,35],"content":"x","lexeme":"x","info":{"fullRange":[1,35,1,35],"adToks":[],"id":11,"parent":13,"role":"bin-l","index":0,"nest":1,"file":"/tmp/tmp-5512-BpaAM9UbSv6Z-.R"}},"rhs":{"location":[1,40,1,40],"lexeme":"5","info":{"fullRange":[1,40,1,40],"adToks":[],"id":12,"parent":13,"role":"bin-r","index":1,"nest":1,"file":"/tmp/tmp-5512-BpaAM9UbSv6Z-.R"},"type":"RNumber","content":{"num":5,"complexNumber":false,"markedAsInt":false}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,35,1,40],"adToks":[],"id":13,"parent":14,"nest":1,"file":"/tmp/tmp-5512-BpaAM9UbSv6Z-.R","index":0,"role":"el-c"}}],"grouping":[{"type":"RSymbol","location":[1,33,1,33],"content":"{","lexeme":"{","info":{"fullRange":[1,33,1,42],"adToks":[],"id":9,"parent":14,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-5512-BpaAM9UbSv6Z-.R"}},{"type":"RSymbol","location":[1,42,1,42],"content":"}","lexeme":"}","info":{"fullRange":[1,33,1,42],"adToks":[],"id":10,"parent":14,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-5512-BpaAM9UbSv6Z-.R"}}],"info":{"adToks":[],"id":14,"parent":15,"nest":1,"file":"/tmp/tmp-5512-BpaAM9UbSv6Z-.R","index":2,"role":"if-other"}}},{"type":"RForLoop","variable":{"type":"RSymbol","location":[2,5,2,5],"content":"i","lexeme":"i","info":{"adToks":[],"id":16,"parent":31,"role":"for-var","index":0,"nest":1,"file":"/tmp/tmp-5512-BpaAM9UbSv6Z-.R"}},"vector":{"type":"RBinaryOp","location":[2,11,2,11],"lhs":{"location":[2,10,2,10],"lexeme":"1","info":{"fullRange":[2,10,2,10],"adToks":[],"id":17,"parent":19,"role":"bin-l","index":0,"nest":1,"file":"/tmp/tmp-5512-BpaAM9UbSv6Z-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"rhs":{"type":"RSymbol","location":[2,12,2,12],"content":"x","lexeme":"x","info":{"fullRange":[2,12,2,12],"adToks":[],"id":18,"parent":19,"role":"bin-r","index":1,"nest":1,"file":"/tmp/tmp-5512-BpaAM9UbSv6Z-.R"}},"operator":":","lexeme":":","info":{"fullRange":[2,10,2,12],"adToks":[],"id":19,"parent":31,"nest":1,"file":"/tmp/tmp-5512-BpaAM9UbSv6Z-.R","index":1,"role":"for-vec"}},"body":{"type":"RExpressionList","children":[{"type":"RFunctionCall","named":true,"location":[2,17,2,21],"lexeme":"print","functionName":{"type":"RSymbol","location":[2,17,2,21],"content":"print","lexeme":"print","info":{"fullRange":[2,17,2,24],"adToks":[],"id":22,"parent":25,"role":"call-name","index":0,"nest":1,"file":"/tmp/tmp-5512-BpaAM9UbSv6Z-.R"}},"arguments":[{"type":"RArgument","location":[2,23,2,23],"lexeme":"x","value":{"type":"RSymbol","location":[2,23,2,23],"content":"x","lexeme":"x","info":{"fullRange":[2,23,2,23],"adToks":[],"id":23,"parent":24,"role":"arg-v","index":0,"nest":1,"file":"/tmp/tmp-5512-BpaAM9UbSv6Z-.R"}},"info":{"fullRange":[2,23,2,23],"adToks":[],"id":24,"parent":25,"nest":1,"file":"/tmp/tmp-5512-BpaAM9UbSv6Z-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[2,17,2,24],"adToks":[],"id":25,"parent":30,"nest":1,"file":"/tmp/tmp-5512-BpaAM9UbSv6Z-.R","index":0,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[2,27,2,31],"lexeme":"print","functionName":{"type":"RSymbol","location":[2,27,2,31],"content":"print","lexeme":"print","info":{"fullRange":[2,27,2,34],"adToks":[],"id":26,"parent":29,"role":"call-name","index":0,"nest":1,"file":"/tmp/tmp-5512-BpaAM9UbSv6Z-.R"}},"arguments":[{"type":"RArgument","location":[2,33,2,33],"lexeme":"i","value":{"type":"RSymbol","location":[2,33,2,33],"content":"i","lexeme":"i","info":{"fullRange":[2,33,2,33],"adToks":[],"id":27,"parent":28,"role":"arg-v","index":0,"nest":1,"file":"/tmp/tmp-5512-BpaAM9UbSv6Z-.R"}},"info":{"fullRange":[2,33,2,33],"adToks":[],"id":28,"parent":29,"nest":1,"file":"/tmp/tmp-5512-BpaAM9UbSv6Z-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[2,27,2,34],"adToks":[],"id":29,"parent":30,"nest":1,"file":"/tmp/tmp-5512-BpaAM9UbSv6Z-.R","index":1,"role":"el-c"}}],"grouping":[{"type":"RSymbol","location":[2,15,2,15],"content":"{","lexeme":"{","info":{"fullRange":[2,15,2,36],"adToks":[],"id":20,"parent":30,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-5512-BpaAM9UbSv6Z-.R"}},{"type":"RSymbol","location":[2,36,2,36],"content":"}","lexeme":"}","info":{"fullRange":[2,15,2,36],"adToks":[],"id":21,"parent":30,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-5512-BpaAM9UbSv6Z-.R"}}],"info":{"adToks":[],"id":30,"parent":31,"nest":1,"file":"/tmp/tmp-5512-BpaAM9UbSv6Z-.R","index":2,"role":"for-b"}},"lexeme":"for","info":{"fullRange":[2,1,2,36],"adToks":[],"id":31,"parent":32,"nest":1,"file":"/tmp/tmp-5512-BpaAM9UbSv6Z-.R","index":1,"role":"el-c"},"location":[2,1,2,3]}],"info":{"adToks":[],"id":32,"nest":0,"file":"/tmp/tmp-5512-BpaAM9UbSv6Z-.R","role":"root","index":0}},"filePath":"/tmp/tmp-5512-BpaAM9UbSv6Z-.R"}],"info":{"id":33}},".meta":{}},"dataflow":{"unknownReferences":[],"in":[{"nodeId":15,"name":"if","type":2},{"nodeId":0,"name":"unknown","type":1024},{"nodeId":2,"name":">","type":2},{"nodeId":7,"name":"<-","cds":[{"id":15,"when":true}],"type":2},{"nodeId":13,"name":"<-","cds":[{"id":15,"when":false}],"type":2},{"nodeId":8,"name":"{","cds":[{"id":15,"when":true}],"type":2},{"nodeId":14,"name":"{","cds":[{"id":15,"when":false}],"type":2},{"nodeId":31,"name":"for","type":2},{"nodeId":19,"name":":","type":2},{"nodeId":25,"name":"print","type":2},{"nodeId":29,"name":"print","type":2}],"out":[{"nodeId":5,"name":"x","type":4,"definedAt":7,"cds":[{"id":15,"when":true}],"value":[6]},{"nodeId":11,"name":"x","type":4,"definedAt":13,"cds":[{"id":15,"when":false}],"value":[12]},{"nodeId":16,"name":"i","type":1}],"environment":{"level":0,"current":{"id":2192,"parent":"<BuiltInEnvironment>","memory":[["x",[{"nodeId":5,"name":"x","type":4,"definedAt":7,"cds":[{"id":15,"when":true}],"value":[6]},{"nodeId":11,"name":"x","type":4,"definedAt":13,"cds":[{"id":15,"when":false}],"value":[12]}]],["#sink:output",[{"nodeId":15,"name":"#sink:output","type":4,"definedAt":15,"cds":[]},{"nodeId":25,"name":"#sink:output","type":4,"definedAt":25,"cds":[]},{"nodeId":29,"name":"#sink:output","type":4,"definedAt":29,"cds":[]}]],["i",[{"nodeId":16,"name":"i","type":1,"definedAt":31,"value":[19],"iterated":true}]]],"globalEnv":true}},"graph":{"rootVertices":[0,1,2,6,5,7,8,12,11,13,14,15,16,17,18,19,23,25,27,29,30,31],"vertexInformation":[[0,{"tag":"use","id":0}],[1,{"tag":"value","id":1}],[2,{"tag":"fcall","id":2,"name":">","onlyBuiltin":true,"args":[{"nodeId":0,"type":32},{"nodeId":1,"type":32}],"origin":["builtin:d"]}],[6,{"tag":"value","id":6}],[5,{"tag":"vdef","id":5,"cds":[{"id":15,"when":true}],"source":[6]}],[7,{"tag":"fcall","id":7,"name":"<-","onlyBuiltin":true,"cds":[{"id":15,"when":true}],"args":[{"nodeId":5,"type":32},{"nodeId":6,"type":32}],"origin":["builtin:assign"]}],[8,{"tag":"fcall","id":8,"name":"{","onlyBuiltin":true,"cds":[{"id":15,"when":true}],"args":[{"nodeId":7,"type":32}],"origin":["builtin:el"]}],[12,{"tag":"value","id":12}],[11,{"tag":"vdef","id":11,"cds":[{"id":15,"when":false}],"source":[12]}],[13,{"tag":"fcall","id":13,"name":"<-","onlyBuiltin":true,"cds":[{"id":15,"when":false}],"args":[{"nodeId":11,"type":32},{"nodeId":12,"type":32}],"origin":["builtin:assign"]}],[14,{"tag":"fcall","id":14,"name":"{","onlyBuiltin":true,"cds":[{"id":15,"when":false}],"args":[{"nodeId":13,"type":32}],"origin":["builtin:el"]}],[15,{"tag":"fcall","id":15,"name":"if","onlyBuiltin":true,"args":[{"nodeId":2,"type":32},{"nodeId":8,"type":32},{"nodeId":14,"type":32}],"origin":["builtin:ite"]}],[16,{"tag":"vdef","id":16,"source":[19]}],[17,{"tag":"value","id":17}],[18,{"tag":"use","id":18}],[19,{"tag":"fcall","id":19,"name":":","onlyBuiltin":true,"args":[{"nodeId":17,"type":32},{"nodeId":18,"type":32}],"origin":["builtin:d"]}],[23,{"tag":"use","id":23,"cds":[{"id":31,"when":true}]}],[25,{"tag":"fcall","id":25,"name":"print","onlyBuiltin":true,"cds":[{"id":31,"when":true}],"args":[{"nodeId":23,"type":32}],"origin":["builtin:d"]}],[27,{"tag":"use","id":27,"cds":[{"id":31,"when":true}]}],[29,{"tag":"fcall","id":29,"name":"print","onlyBuiltin":true,"cds":[{"id":31,"when":true}],"args":[{"nodeId":27,"type":32}],"origin":["builtin:d"]}],[30,{"tag":"fcall","id":30,"name":"{","onlyBuiltin":true,"cds":[{"id":31,"when":true}],"args":[{"nodeId":25,"type":32},{"nodeId":29,"type":32}],"origin":["builtin:el"]}],[31,{"tag":"fcall","id":31,"name":"for","onlyBuiltin":true,"args":[{"nodeId":16,"type":32},{"nodeId":19,"type":32},{"nodeId":30,"type":32}],"origin":["builtin:fl"]}]],"edgeInformation":[[2,[[0,{"types":65}],[1,{"types":65}],[6,{"types":8192,"cd":{"id":15,"when":true}}],[12,{"types":8192,"cd":{"id":15,"when":false}}],["built-in:>",{"types":5}]]],[0,[[1,{"types":4096}]]],[1,[[2,{"types":4096}]]],[7,[[6,{"types":65}],[5,{"types":72}],["built-in:<-",{"types":5}],[8,{"types":4096}]]],[6,[[5,{"types":4096}]]],[5,[[7,{"types":4098}],[6,{"types":2}]]],[8,[[7,{"types":72}],["built-in:{",{"types":5}],[15,{"types":4096}]]],[15,[[8,{"types":72}],[14,{"types":72}],[2,{"types":65}],["built-in:if",{"types":5}],[17,{"types":4096}]]],[13,[[12,{"types":65}],[11,{"types":72}],["built-in:<-",{"types":5}],[14,{"types":4096}]]],[12,[[11,{"types":4096}]]],[11,[[13,{"types":4098}],[12,{"types":2}]]],[14,[[13,{"types":72}],["built-in:{",{"types":5}],[15,{"types":4096}]]],[19,[[17,{"types":65}],[18,{"types":65}],[16,{"types":4096}],["built-in::",{"types":5}]]],[18,[[5,{"types":1}],[11,{"types":1}],[19,{"types":4096}]]],[17,[[18,{"types":4096}]]],[25,[[23,{"types":73}],["built-in:print",{"types":5}],[27,{"types":4096}]]],[23,[[5,{"types":1}],[11,{"types":1}],[25,{"types":4096}]]],[29,[[27,{"types":73}],["built-in:print",{"types":5}],[30,{"types":4096}]]],[27,[[16,{"types":1}],[29,{"types":4096}]]],[30,[[25,{"types":64}],[29,{"types":72}],["built-in:{",{"types":5}],[16,{"types":4096}]]],[16,[[19,{"types":2}],[23,{"types":8192,"cd":{"id":31,"when":true}}],[31,{"types":8192,"cd":{"id":31,"when":false}}]]],[31,[[16,{"types":64}],[19,{"types":65}],[30,{"types":320}],["built-in:for",{"types":5}]]]],"_unknownSideEffects":[],"_ambientAccess":[[15,{"reads":["#options","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}],[25,{"reads":["#option:digits","#option:width","#option:max.print","#option:digits.secs","#option:useFancyQuotes","#option:scipen","#option:OutDec","#option:*","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}],[29,{"reads":["#options","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}]]},"entryPoint":15,"cfgEntry":0,"exitPoints":[{"type":0,"nodeId":31}],"hooks":[],".meta":{}}}}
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
{"type":"hello","clientName":"client-0","versions":{"flowr":"2.17.23","r":"4.5.0","engine":"r-shell"}}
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
{"type":"hello","clientName":"client-0","versions":{"flowr":"2.17.23","r":"4.5.0","engine":"r-shell"}}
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
{"type":"response-file-analysis","format":"compact","id":"1","cfg":"ᯡ࡙䂼ࢀܠ墠⹰ₛ⨢灓䤦栱䀭&℡ᤨ೨‶™堥樲Wؠ㰤䠧〬檧ᅎŢ尵礻ᬅᜲ╌⋈夥峴獊嗳䧊彬⢳ʰfጡ䊐Ōlဢ䲙獑җ㘱瞠傱▊祵ᄨ咸䕍ᖳ䮦嗵㢔ᤉ㛎άᜀג䀢㰠ተ噧0䨫րٔᓺ僪ö⅞ᐭ䬱怫熆㢀⃒*呋བ༲⻱拐挗笧䉬ᙇؠᗢϧ玑ᥙℋ⹌ṧܴ眱䋴  ","results":"ᯡࠣ䄬Ԁ朥ᢠ⹰ڀ■㚑䤦檲ⲐŒ≎ĸó⻀ᬵǸ吠拀ຨ㠠禥Ꮚᐰᨀ㢦瀠‣怫₱⧠ᝪ劭᫺⨡䲂ƴŔƄ¤ȄȠ峀˙憮牲凃㮓✾㸢䉧溔㤦⫋㗈L⨠ጳ౬怪ဣࠠ吡稠䄽ຠበเβ嫹籡㉮唦㴵᱀૦ᗨˈ඲â፼仂⃎晀吮㥳䰚呕睎⽟аⱊᔁ甥⏈兕ਦᬧ䲛敔Ⲱͳ敫玱畖Դ㎿Ⲏ㔊瀍吮❔ٕ垤柺㹃㻲䒦椾†犍倅㦩嬻䛈声←厯⩔ⵖ䏁᭸崹䰸㥍憅䱩玭፿ᯄ偬ₔଠH₶\"晠ȉᘠ᛬φᥒᕪ兘撔>榅ፒ⪷አ´畬䀩憰Ⅸ%筈⁩㺷ɸ၄ᐩ㇁瓔'〣䲰ੌ孊偠ᵷᔧ厤㐠؀䍀 ة㏊⁫)猣浀ე䪡㤠ᖼ&ᣛ⚲㬧䊡纾㗱疚摁㙆ᮀごள喸梇⢼๳ᢂਧĊ凗㏽甪䙽㨮璸恂⌥朦ᔔ擘䌤橰䅱䉲㠧㹑ⴉ漚․㌄〭厅壭灎ഡ⸬㎶ㆅ汣䐭伮ٵ䣼ᅗ⥡㧎䨦惠ぢ䐿⿖呎˂قቼ䀺柽怵㑉ࢣ㇠株璢䑠罫ưᇷ⣨৴權戧䅀⿧⮀嗫硦婡䥒ᑕ䯒ࢳ䤒㹠⬪兢⭪㥤校廵橖曳⣮盢台滳㮎㗢䈎ᵠ社Ꮼ硾㵪磱纶篾⟥秞࿺䎞⋧⫎翰ޚ၇⣨⠹䕡己©㡇᪞烳Κ晵Ӓ㙣䮒广䨪ᅼ⥪᥸䐮䓷ჸ凮ϩ危㮩忡椊᭐桙⹱䦀渺曹祑˜笤ź⠱碰咦ʄ煉ȥ捴榒⽪r୬䋨෻䆎潭ᑡᙐ硚援箾䯶㯈幔槾߹稀⅏窺䈹摐㍾ӡൈ׎浛⟁絛Թ㱔昱᳑ⓕ\\㮚㠣è惨䕰ർ婆⫧⣶㫲㡱囯Ɯ䎳⎖剟姭㗨⤮凼㣍槭嬀ξぎ◹柎卻暅᷹䛑糝䔵⹝㛼秼堑⫝壵䐻⊩杆傭㛄éぁ❡畉嗉䑓❁䙳嘉䱀攁损ֹ槄䘖值䚽࿜ब㩃ᑑဩ䔅柕˝乊硢䖯䙵䅂Ҟ炨ཥ䐤൩恔߹ဲݣᕙ哣⑝品撃ց䍗ҹɜ暺䭟㜙ᇮ朆毃亠坞䯙ေ㦙ḹ⻋Ó㊺჌ᜰ࣊ᛎ壘䑅㭙᠙ျ㏅ߍ㭛䪏ᝳ䋖䲝ָ依⚚哓␤࿵ຑ囉ѕ喉熍Ӄ⦝ต㦊൉ᅛ䷎燒㔱㟷ᛚી┧纃硧憞ඣ໎ṫ㒗囫Ⲕ毇ᇖᨭ梅䇥扳➲⩱ഉ〫囃Ệ⺃䉞⢛坽祀䘭嵊ᕭⰖ⵷⠺俭弰੢À䛠Ϛ崻ϊᾓ⇜畁✠偛ᱻͨ栔狲溉⃬䈛罥噯㋒悺ဨ䊊㗎⮜㼰㤟㶗㌝皽簵ர汊琀ᧂ罘Ϟ懇纯⃌筭䳀崡悥塩⧀Wィ塹摰ህ恚䆢栿梕ᥰ㖨ƀدඁ嘬ᬥ⫙‼㳿䉀堻ᦧ〉ខ儼ᬩ䂶Ե㄰䊰ᤱ˒史ׇ㩜נဠডƪ抐#䪉䡗⧢喓䇏Ҁ□䡽①㤱牌⚡௴í啁‾僠Ѱᡇ❖㈬ᄀ∠榱㶐ᩦ⒋Ĥひ䄐Ⴈ䔠咜´綹ㅔ॥妾僸㐦ၼ㖱坤Ⲷݢ㪦ሧ࿒䈫ƪᴦᩖ琩球PƉ㤢é䞥碞䜰Ჳ⩳⎡盫৆䉘亡5ܛ⁧熈弫梽⁑㥯煊ԍ牖㕿奦咑篈娮ƍ෱細Ʈ⺡♜ȝణɽǄ䢱㣉଀ઊ࠴ˠ唫挀ɀ☶攌佩(䪩ᢼ瘮䞂ㅎ¸巓⌼ ⏏Զ౨幩࿙纇汿᥈嫮擰ઈ㾷新㚄䩦援|႒䍕䃍㥡⽹䁗䭢匮糰ⶒ叭槤Ⳉ祂Ǿ䶓䵌䨜吠ʩڠࢶ↶Łᘫ䡄٨欤䇻ቶ勞㙀泩¶޸៤⊡⣓ẑѿ⠧㳲曬ၳßỤ䒰⣨ᖷ㖰ᕱᜠᳳⓄ燭ঃ檪拝઼⩵圬坭⠠⊿捀+払䥲䂘ţ䖯⣛䅳⦋只绫᪫⫠絣㗦䞣⛵ᦑ㯰঄梆Ȅ娨ļⰪ☔ᄡ溧Ŵⶴ⥇ᘖ㝉䋾⦙Ÿ瑚䈒ၜ楘⑵慦呪籷᪽⫴㵻՟᳸ᣎ⫻ŵ॒咀⫈㩌標䵴甥孋旌䄽⥴啬ⓚ痎剕抰印嚙⒈䃀檫ᕈݨΊ璮皻ⰽ筱⸍奛秚㫍ⷷ收ᖚ幉9⦠ब⁔冺ሪ桙㊱⦅ᇠҡ仳水ٲᱡ䨸䒵䪀ᶶ掐䘴㸬㫯䱭繶秉屋櫜⮵ᢶŬ៶桏˨⢼⁶΂傪䣚ؠ燗垇唂圍竂⥅㉳㉋䕪㓎䫀ᷰᦂ⡛␎䚳欅矰䵯ᒻ㿍ᩱ㑷䕦ᘆ瓌ᛶ森ંõ孻璛ᬸ歷玖监䤌禚噕৵ᶶ嬋咶歝劔ᝧ౩嘌җ⣽呓甹䠋㥰ᮣ⌗′⡦椾㺸潝㣹⌯៫⽏ᴟ㐄㍺呑掎㈆橍ᡙᓅ唦チ橘殬扫䱙匉ㆶ椓祕ⶽ噥⯗宪ʕ涒䧥㻉ৣⰍ煜嶲㏻㴭榄班᭪畩犾∀哽潣嶛傚㲨箬洔⽵瑒䨥弛欬䅔㐄㪆瘯ᘱⰤ⣫⺺ಣ朸ؚ倫㧅丛ᚊ珌戦紖༡牎ᜐᬄࡺ⵳㌆炚а绬╾⾂䰦竒ݣ৙䎶ᶧ扷މ㫐ࣱ࿻㍌ᦷ楓㟹氆㍦嚎䟆杕᤟䵙嬼嚮槍὘䏙嬗ʐᜂ熰የº噹◹潫秶涪嬗妕ᜐ㶌ଖ沉䳨婋⇳僿厱僶垃圀޷⣯瑝瘕䙚樛៝嘟㴆曆懴戗䷹漻秪㷵壗Ᏸ父後ᚒ煍॔⼮䱍໌剫松உ㴷‾仡楬ᇧ堅媸׽濽न㷧垸ᖒ篢竎櫨㏵名搆忧թ細ᑗ䧈⭞㲍àᑍ䀸䈙奻幔寛䔎෍㠅掍㜞ᒉ䘾ٰ潅ᱝ◧㣕➑䩨橖ᬋ癀㲋巂㤻䟞᬴灆洈᛻⯮䋹ọ犘ׂ渷ㅓ᠂獆儝䜫杍昊亍娹␟⭧⃲ක㸻夀澬漼৥䱻棼罬潇繛倌磗๎侢琏㣳渑厊吖㳫刕渂矮珆ឤ栽䝢绣硞䧥窷ሞ忒狆⢊弪歳ᗩ⹲竝ỊⓋ涓㵼䞚笒睻棾嫨俕吝ᨠˁ痞壹䇘⟣㡊帎Ὗ㧻䆬༅՗㯢䑭炊;窂䄝弉Ţ⬍忼墁╃封傭戁㭨稻䜍礅⌮竱怕娇潗姇䍘ഉ伾ᯛ䝜澌影᧎ᐽງܨ㩫䎼ᐶ⾘㰏䅽ࠌ䝹ዃ孬ฆണᤀ㈜砾澛塇䒼㸂⃩秓䈣やᾗ婎冼娌板嫓䡭搱筮ᥰ⎝描杁毓彜氈卂福嶢㨶ㄒ箐⯼寄⬵㧋峍᠅坉ᤋ圜疀罆宨⓼݅絟窗兜㾃㜰᭰⚌玎¸ё䗼‾僒檛䤼㼄䂰䐧䄍ᓌ༬ֽ䦴⥪ᄏӧ䳬`ࣂջ嘣຅ᾍЭ嚜䴃⃲կ庣䄄惽箸㈼ຣ὆䓸ㄽ଄䣭ᠦ崼䈵䝏ݧ噝Ըℂ㣹咼愼筺䟨⩃伄傪䒇宼樳⣙ֈ㮝樅村祉䶜̌ㄘ嫏前᰺悬夏嫢尹棾ݖ䔝⬊⮓窋䫌㠇㼧欄⢃濏᝖孎ผ‣⑏磼伄朄⣑䖭塃罊ऑ禠㷭ጺ獈ݍ嚂⬱㢤ԍ䕃⠴ཛྷᢽ匣䒍䂼㦨㽃㞂ᣩР⡃㈶⣴篌⎢唼壔⢈╜欻嚝䞚ᇂ朼㢲祸㥌簀䔊簐㛝Ȼ厁ݗ䲭⼷䔓㬴㵔ጴĊ⠗䅣⺏ᣒ┈㕢傲机␣勢⨷儍䘼㆝̈ܦҊ㷃焁ㄉ㭐㽢ᘏěܿ壌㜶㾇޾嗢㷎烇䠋䁳型䔃㪺ᓼ爏缴椲㵢℻ࢿ䡢⿳ဿ噷㧢⪳焹⽤✛夣⤶䂬䟂⭂ል䓜䜬㡲䂰咩▰㙳ᔻ僅䟆㚢甴រ␷䣳㌀㓳䗒⣝㘸䣤Ԕ⻜ᤈ漱Նび砱瓠䝨㫂憽᣺☯䳔ହ夏嬲「㌵䳥䖌㺝㪻多䐼㿔䜹弶䒮㚓㦀䣎䠝嬂串㶛䝿䛌ḿ㼷䝚㮵漲罯䞨㓰'嘘毀ۿ懃ર䥦囷楲䠬哄扊⥨㙼旤歏湑䵤䢛楫řઌ缄੕᧗两愆㑖⨵ೀ溇䕟᧣䯄䬘ᥔ⹕ᕌ約商๬亳ᖄ块樢ఈ潄ُ㦍灀䅅㵝妴䪸櫧ᕇ妰佢羄㭒䕄䷄懄獌㧜炼冥❄⺫乏⭤ᝣԵ䤈簄၁懇獋܄屁燻䢔惥Å回ฟฆक़䅞䴤悅䕩私䶣ౄ䍏ᥰ㘲杄搫祈䱛ᲆ䏣ਇ〢䮛ፘ֠䴢庵⣘㸻ࣄ䎵ᣙ⥆ध㈴塎㦌ஈ昵ᝂᦦ⯢綘ࣉ廒⹂殄䕛帬⢿᮷⧺ᅒ䥴椄ݎᅽ乴孧敟⅛ം憆Ⴠ慅予澷䭌⹢Ⱚ创椭㧗໔嘙屑熾ੂ吚ད䣏煜䠠4䛵௨㨵爡ᓅ㉋床䭆椙委䇚䯁᰹㇋㹹⬘ᒅ棩ᦚ⋱ẅӪ投䮻ᅁ礖⥠橶᜵攮䅸粳暵㴒ᚃ˜岉㋬玡⭪媉畒牶丐妮ト㕩獂嚹䠱䢊⬼偞᪔╫୒傕俍涝਽້᧬橾挒媁䅏橺੸怅፩灨䯭ᤁ⫈䥭勄寎枬Ż㰴嶙剌宸ଦ宎懈䒍ଶ揅䧈篔毚ᲅ緕䚂欟ᦩ⭊㩤Ⱁᇕ终᎖檧᫦㻩㦌ମ席ᵬ㉴᮹៥杋橺琬厕嫩牣欻᫕㥉㚋᭝ᾭ棈册⫙嵥濍癢玙怕᷎⢒⪙檶泌ᨠ审樭熉祩拥圭汈纈䭍ṅඔ䥶牑変⤐⮓綺岙ᝮᄻ⪉৵⮵疿挴垭䀮宺䮩婕柯ᎋ獉嶕ᧉ厀㵬彭ㄔ㍫ᖹ圞៏奿᭞唥₍㥦媮儭佉熙毩ᦍÈ➗⎢役㹯ն㪵囹熯㶇ᩀ張㦮歽க婱⌎俟ਫ喵ํ᭷ఒ好幊晠䩪庑䦊⮥号ᴍ㒍㭮獑彍沋㩿䎚嘽潯㮣狔嘪ᇌ㯞穿῝⧎垇猆孭Ῥ撟牓刍ᚉƆ橙姹㴉残ੲ国╮ក孮媥⋉宐嫐凩⦍垟⌾喭䜌㾛᭵塽眊絢⫛况㴫歿㨭塝ႊ䖮⯕ẍ怌ᖕ孫榕ᨊ厊琇劭䘉啽匊寙࠹碑࡞᛾沷穎☒┠䊶ᒤ擪ⅲ≦哔䐠⽲砣◓⒀⛘኱梧┰ഌ祢磗ⱴR筢ೖ瑦⪢咤棈䝆⧲᤻劑䔆⠲䖴ᩒ摸૒ጷⳅ⊮⯒康㚹䙮⚒⠣࿅攥ⰽ䯯粖㪿庹㸊䊆䫁ኝݎĂ㭏岽׍繺㭌垝尭筩ૹ勍崉涞㪛帥》᭡报嵝ᆌ佯଍夹寍瑨⮅忩簌䃽䭼㜕ᣌ⪄厯吕ȋ䓧氕嬳砊᭷㡭哞峉橥嬁幽噩⓰އ喑刺媊ᩈ㕨筯啭ޝ厭⸌䔘㩡ᑕ縌礘緜㮽弾原䛲ạ磭彣㮾哽⣎䓿㪙坳㖍ᓽκヱ尿៛⟓ᮍ䖹嚈ݢ坍䴌泴ۂ㮆θ晡㋜ㅳㆋ綏㬀㚣庈愁䉧岓槭ᴔᰟ偣爈擹削寳➈徲箊嵅憻⾃⬈㒙扉Wⲣ帞ỉ㤔ߥἃ灬ᾄ⋜㬽吏䝢ᬬ咽ᖻᥣᩢ㇓炽拴♰㜣媺紜⛪㶣Ⓓ̊⟛儫⮽憗ᐎ價㲻Ӫ㌪㞫枽䃢➿ሓଋ㌕❰㫫㕯๥孇ᐫ湌ჯខ堣⬈匙⭊埳爽媀曈㫝箽೦筣兓Ḋ剡ᙼ歓㊈䵼㯣ẝ⑭ʗ牳吳୎撈⚑ᙋ㻊㌗昲㟓祼罧ᘰ吝㌉䎑⩰她繹垽檒㱋穿笖篨啋烹关䯡㨻᠉哻筒怓ろ྄᭚ㅎ簹翆囚㱣ވ⽼ᘦ㶚䑾儒ឈ㈄澏⌇糑㈽岎嫪䮗夽ᦺጉ᪉橫Ἶ瓥箱ᖝ佹徚㩳㮅ü䴛ᝓᯫ峼ㆂ坙㒥⣻˧➃㖕㵹䵭枒㝛Ⅿ૳曥ᳫ楿ᔂ݊㿓೺ᳺ✞㋋䰼˦盧図棸嵿៧㭻㈿圑圻㜍揽㪅㒛㳍䗼፸ᐍ㑛㇏䴟氃㲱睿䶊暶廓⟈㋶松军缑ܒڣ㸻ཎ┎睡ㅻஹ欜ᬌሣ䅺✝㫰窻廹㝩❾㼥⳽納皖㐓᱙䅱㙺ᗉࣹ惶癨烆㉜䌞嚁㞑ឈ⌀ྈ眑呿㛷択ᗻ✺嫸ຍ㎺㭿寔຃唋㉹㬞皶㥛¾∍᚝㐧痉⧿㜓㯓߻ㇶဏ㟧⹸৫ጷ⦓燸ଂ㜋塥ᆻ则丸猓㡎癶守尕屚⻻晷㳋癍⫶ࠌ燋爏᳴窨煍᫺⍸䯤缫䨺㛹堒㐁䭽ȓ㮿囇Ǹ礆侯婛ֽ㧴㈬絫唎笂㉻㺧䞿Ǹ㞷㒣ᡍ姸⸨緫⮊㧰仫㹧櫫㨖♜縣竞稞⺀㻧䯿㴕睞㈷ո燡㙂粍戊㔋睫㢷滝஘ᙼ粷桾⎁土㺭ᘏ㮈嚄盻〡㖘♠ນ䕞疓䙐玽ऎ䴑⹩匧㋛䇥⸰簦ོӬ眉㵇ᏸ⼊俵勫歝⻨Ệ猷拫䗧癋受坸⛰滠㞓泘㘉眠᥋䧜最⿓㝉㧞㗸⾢痧⟸̊滁绗潏ᛳ串祯给⹯瘮秙䥞ḉ仦㣫⛝嫱⼩㬗ⵜ⋌ዧ㱣㝾緲ຉ㰳ፘЂ嬺簯䎿ᒂ滺瞧㭜瘃他祻⿼ంἋᲯᅻ笜盳㰇㯻׫མ翕֜Ꮾ紫㉯拿⫻盨纓廘渎噈睝緝䋳Ṓ畇⽛ᷤ㝎缺盌ݣ䟑㾗⦘威⾾緯植ᘖ严炯⿛淁佥筷ᗏ᫸濖㻷副؜形缥▚囵ṵ紇慟䈔媥㍧侜Ͼ彥᫽䭘ⷼ枅㞯䴟丄ẩ盥旚䗫矩築矾满㼚片枝☕Ⱏ㑓曾⟻排繓὘ᘀ೙甧ẜ䟿ᾔ幷疝䟪ˇ㰗㖽令廬繗ⲙ㘙怑絿䢙柬Ί羏媛短㫈籗ᒝḙ䀈祿䙟稆娰㐷縘㟡 嫷᜘㓪澘爅嚽寶ཱུ㸁珳䒦យ匀淐繹㫿沎Ⲽទ筷澟㘝璔ᇦ㯛ᔃ徳湤樮束ौ划⿦ό哊珆䯶旉᧊䞪㺸㪻溿㎜ῴ῿ރ啫嗯䊚幸䀴矅缎㦋檇ѭᐐ䷭ἠ屿痧啲砙样㎭ȕᡥ䛿ᥝ耒痯ᾋᵸ໌䆾垘┎瞫ṻ秓愗ᅭᠬ䇣✼̆㞛嘢⌙⦌ⁿ漂禷楏㩝匒ㇻ䵙㱭狯嚲搙㰈Ꮪ♥稾治᜝尩濳ཞο甎嘞姛ж嶭㹿积䤷㐌刨぀Þ崍皐㰖ᓚ᷁p细墽描㲴瀩篽穦಻լÄ⊳⒡懇┅ᅅ෣⹢ᛄ棿䍦䣊⊡ᡦ㚱䒏兗Ⱳᬔ䨞ⲭDᨢဵऴㅡͤ熳婯儳ⅺ᫬䬈⺬䭁Ⲵ桕䧻ڱᓦ涳䲁ᢂ呶ᡊ΃ᶬ嵷疨Ἣɣ皿䱞娘␋䁢縴欉曠䔍࢓⿨村㴊甿伞Ḧ砋ឦ㻖ٗ潠䦕ҕ叾᜸䎷癏媮佚䜋埝络հῠ澣ȫ浶䃠䊻燝䋾傦䨇群⅒ݐ᷋⾜坔⡁Ⴣ岄印㲞皚ⰾ又Ʌ㮌ᴡ㒝‪௮ᾊ屨ൣ䳡渚吃碄੖آᄯᷣᇒず჆ɏ盙䬞丧尺䒚㚷ݑ掯⬽愑䯳罗緟炰ⱁࡤ䯉ࡣ廰䓦溟᱂焫园漳ⵒ癨⛪咧伎䢇ⰸ奌ᐞṽ⒯幦㼽˖௰⼡࿘帴ゕ稻簝汨䞣᪭屏㽯淙ૐ㷪ؤḶ㪰ŝ窪შ惽ᬕ峻⼥⏬ਧ䶱漤㯂ⴽ㹢Ӽሟ㌴₪ⷧ罩ʥউ䨱➧椹ᑾ渣簔械峃ⴑ≃⃜Ⳕ଺䇶ᇻ田ょ溤ؼἿൽ␭竫梲⍈ௐ㲱Ⓤ߇璂⚻嫲ᔈ娝䚵㩃⼹㓼୔㖱綛夻硠ㅓ㤆悟၃懖ќ⃑瓵㍻叞䀦倌碙笐䘯梨剌札䁉⢤͈愠Ꮦě㮁ᾦųᦀ጗⻃໑汙殝ᔭ๹壡፦䰱碙懻䙶‐䶂撮罤玅㴄౏彑圦䰉㲗儵箜᎘簬缬ͪ匰揲匬㢾づ⸎ᱨ冯՚፯㎃熨᫩℔嶅ग䐑࿲㟉汴绠१⒝ᙃ紗恗࣪崫ࡄⓡ厧䠹硥懕䜻楨佃瘯婆ᣦ揇௢⭆睥ྂ撚ㆇ奷桘嶼䜐剑羞㓙༬ⁱ灥欳㞴↔◦ᬰ䊃焫乙㵄⎩ઊ帡瑸ᔁ屲为䑶ᄧᚃ᢫橐碽ᶯࡀ⣱槻似≬ȅ䙝澘耂㚕᥄学ɯ煃娩癪弴摧兼ׁḘ旃ܔ牉⬠䋉ര㠩繦䜽௔䅯䓐ጘ滼灨≚⒥扨侲䵑愙㛉枦慚䖁ᧄ癃㡯汏ࣵ粫ౄ㎞໦墱枧ॷܮ᠇⼳圑ᵰᓟᖢ䡀⸑瞦᜼㉱♾ѹᖛᾣ綬祊䓀ᐜฒ㇆⣧礀汴熂⒥ᙇᒳ䴑䥙әᎵ࿠嬎㕤熃䩺ᇺ䒂ᯀ䈃䥨ᩗ⓳掭ॣ䭉摇䴺劀ৗ䐡ቀ䝼㑭ᕆ箙ʐ喌ⓞ⫆⊹籷懥ᨵိͳ孯᥇磓፡ඏ偱⅄⨈璗㻖◦湄桲ͩ⡈㔊叴প㴩搫咷ᩮㅺ│᪴縳䌒᱁ἲ押䪺ⶁᛆи㛕標増愈怔中畂咧Ꮈ仪⠹ᝅ㚻粏ㆭ⛋授吜䗀ᕏ౫㲘疚⊑ᅄ窶垬煲䜞捈䀽⨭䥍Ⴕ扵ऊ䊉ᖤ紻ઈ㻛䞧梴糲㡬ⵁ䒢抁䣪⢩┛亳⩦㇆⒙᰸滳娗浛咻ᐈ䪦ㆩ㛧弽⩦楙槵ᄔ淳ཨ๋擓㷍ဂ⿩眘ʹ嚕Ỻ摈᫬捝䨬⅓䴁参䵸⡹疤䖹塸娀摍ី䨂䐩ⵘ杣ቲࣚⲩ文㢶䚚瘸曱ᓬ凲ᾳ㩏ⳓ劬䱖㛉珻檽᮹᧹䡳ᑴ䲒㓭Ŏ䳫ቀ侚㬹暆䀻ᱲ㈓䒯惌䣲㳫൉Ğ㏰ࣔ㿖磆暿屠㤲攧ᓔ䢓穭ⵔ椕厼伌⫑ㄦ掳⾣䆳䖋Ꭼ哓ᕩ෠沱玭䶒⎱ĥ䶼檍兴攙ሰ珳ɭᝁᲹ獋俸㫙⍺殽d㥈⛗᧔屳㻨╘䭄力䶰僡旄޶ຜ娉撯Ṥ憓⏨㹁枛㐓犌⻩ឧ枳㾥礹摪於䧒㧩⍎磈ோಝ壙㇤㰆⹶ᥝ㩛Ὧ㏓灬䁉ჶ㷙䢁墨Ჳ㈺憩⅂ᰄᢠⅣᕃᨤ䌉च཈て⪦婦凘䚿灔ᵂ࿥䴬⢭儁䥚ହᒥẦ㩮憟⇦ᡚѐ纬⌮㢸⋗ो㋑䋦妥☽㇄ⓖ᡼䋼䪲♪橃峾᧓ຨ彡⠇猷劚纣摾ᣜ打廮⍝㳵㌒佶㼁ЄᶻṮ姏ݿ樈嫵恋ㅇ䒻叀⽑㊩万篅㙨৛斡Ტ䶫稔絏㮃獐⬪らࣅಸٷ姠柂ᧂ䚳括⿲ⴛఔ⹘ㅞ㈤㾲㆐ᦴ昑ᇜ湫ᙬ捏͔ଌ⠻䔉㞤ឰ噫䔸穠勜侃烄ٕಣ㶙ஊ➙ࣤ庿幡椠᫢Ḕ署㗯Վ崈䬐⬘匶╅债円䅛䞈᧼翓婍晗⌀爨䭜ュ焅䬽⦅䇙ᓋᘂ䅫䕪契惻ય䭉㝹叆⩵䦁᥷❔彲护綯埢披㉺⮵嫹໇榲䆑◡ៀ徍㡫㽫㭟甚獝䰶⹅ᧄቶټ攰擅ᒒ瓓碮ⳍ糬䫠ⴞ㩙砷溷⥽凶ᖔ巗㥲珫捝夁珒⩆⵹⮷╃㥾㨆斸垲筳䀑㳈዗璳䱦䉩楦嶱暏散ᝎᇻપ宫㝆紉䮡⬎㐵䄄ᙷ湲旁撼Ἔ屋㣉罓拗௱䪾ㆹ䐄楴શᘚ整哜浫䓩䫨䪠⍅⮮㲙⌇籲⺎族ᖼ攤䟫㓉絟勨䬦⣞♅u岄֟助ភᲲ澒勫Ⓨೂ⊑⽙Ⱉ䑷玾熜㦈圠ᆪ綪⁊㣓涕䮝໮㛞≵᩾ᕹᖍᐩဲ巓噩ᓐ犬ଉ⮆↵⠧收媣㤪◒弪窫㟩䳞糄䮖৲㧵᠄౳։㇮ᘆ岪巳廊䫃ⳤ毾ⵉ㤉掴⩺ź旪埑ᾒ䅋㔀䫂㴀⎜⽅㉑䩵絼瑤凝ហḒ捊兌嫟狏搑㗕㱂ṷᷣ內櫯栗ᅺ烋ヌ盌⫯⯉亭㞅⊶൸习㔰唦催秫䯭⫔沪ፕ⨨⾱壴涾࢐兴噂坊梼友᫏瓹櫫໭Ⰲᯙ䙼塵禊ᗉᦤ冊້ᛎŒ歗⽩㸹ᙄ㵰䖖喧垮Ლ焼݈绀笥⫳䴵⬕ᕷ煳炉ᦕ咲市羊㫏㓏㴝⫿⦤◱塅空㹠昇昞彚旳᦯ǘ㭾⬿佽⽥狵惶疑䖨㔞រ䄋咬㹟紊⫯ⶍ⇥晤঻ॾᖶ᜖売氫㗉磉唁橚⫃ⲕ䀵㺷橷甬㞺哦嚋䍍㕯䳻嶠梹⥹糵㥷㕨ᗋ埬左拪㋬ᅀ撱⮗ⰳ╭⶷潴㿃㘛᝖岺犓敌㣒站ᩎ⥣≕崄㕲᎗䥣啞崒杫把Շ勽ᬳ࿳⠕୷ᣲϛᗷ末ᶆ猋㍋姌઴䩁⦕㣑繕ᕷ嵲ද喙婆怒䷈䧉᛼㉘ಒℭთ⽰⎟儭ᙦ峆下忮燩ʤ殜濋㚭䧴勸㯃ඹ嚛〚䦺ǵ曂囋᭡䥽ⓔ㗷慃掌෎嗍၆䡻篎潚囥㲜溾⌭䥔˶浰ⵍ㝺娶涂櫈䗛圖孴淙㙍੷拷⮂ⷣ㝅奄砊㽍绋᪶᫃侻㶭㟛泲它䵰唪冲喊⇉囘䴁᭎⥥⚱柕䪰殆ᕭ㠃Ἂ死碈⧐䛮宓䪭㌍梕߂ᵳ涣㟞咖䧋璋ව暩寑噓㟺䲧ᢃ䢛ۅဴᗣᕩ呎籨䡚઺₁㯁媤ѽ椷䔇䢐埔ʬ橆⣵〈䧤〷⡥ᴸᙬᢁ䛃٨児曩牍䣐犙ఆ౱ㆁ㍗唵䮈ญ搶巪繺䮌υ紭欥⶞㮕炔῅宅ⵑ㜍埔橊উ凂㬀ௐ浙㜭㒗㭺▍疀碱叒俚繈凞᫨⋧⤩⢦ᚆ卲癢॓埅帖晻ᄌ狁㛣㪣ᑋ⧵咶磾孰离㞽巖歪眊壎ໂ㨱涛㇍⒛᫻᎙涍㒃凶痫変巊廛宩⠯⹕㵷䂽⎘児⒭弖橻ᾉ䟒㜊㮝甹┡䄘䃹᥿淸ٍ岾彊ຈૉ月⩍渫㭝ᮖṿ䥡㧞噛墔䥛狎⏛ૌ稷ⳏ⟕䲔毼⍪絞坁埶羳䈏⿓筬᪚㏳㲽㓖೹᭯混䖡幞力婶ᯒ䕳㮇洧㸭猔ᝳ佺䷻ᛏ嵊棂璯秓ᎉ᫫浧⋝璔࿽⾁ᗕ甍὾䲊⎫䗓⛋篱Ⱨⱅकぼ䱲ठ栗嫘笂䐌湞Ẽ嬳梣㎭䝷祳͹嵻喣僞䀦䰏巏Ἂሽ澧⎝氯佺睧㗵喪忞埚Ṍ秊᛫㎷潳㊭圔䏼㕴ᛆ垗崾搛毳䟎㛷笗ྟ㲊ᔖ桖佺淅㒍并箺儎罗໴᫻漉㣝⒖䯲䞎綷☨㩦矚廍篕㺣毯淖㌝中䱜瞘㶒࿿叾抦⣑㋞❹娬ᡯ䀍庙⟴ݬ絀瞻壡姻䰺য়滛䪤᭿㷣㢚㟹⏖綪喼刎嬧ࠌₘ绤䜌ᡨ戍ʔげ䣮皾൷ᘒ䟺਼发喇穙⣀瑃稛䉒㞊渔ฑ埁噧ఏ䒁憳稻⤀烝眕r⽳ज़砈㶱梧⯫繏༃ޚᢰ桝埵㓳ᄇ痃㟓ᆺ渪Ľ㕰۲޴䧷㒝售䖵⃡ⵍඟ囱倛儻翆ǘ䙜橈权怇欶⤘甽瓛冱为溈䲆຤ܛ⤰球ܖ⋾⎓㸝㗘㡑瘚椿矫庿ڊᵬ㥣悮ᩖ罱捦皈㵞崧朸を爋ޞ様溃怬絺Ąে垐㕆䘋ㄹ墎Ǆ䛘令漃ܕ⍲烫痱䕌㋺柫㠸䓁绺䝻㜗凙㾋ွ㥎搄ഛ᮶䚵盎傊܏竂᭤泍⺯⹘ㄕ慘倔ま䇺纉忑䣷䛽澘瘣侖ਫ਼ஞ⏒䶊取灕㓪ʑ㇬ߪẘ毣㊕噓䆒ᅐ佻噞媦ࢼ俋䚨䙱᬴揃䴗䙝棶ጧ囬㞩禒䧊⪅Ჳ䬘ᢧ⁣㉮㕑⓷吁坘ら䘚䚼㲛⛰䪽亄窕疭吴ℏᥓ㖋奔汇粼傃䜃䜽ᶈ砽瓇ᳲ妋东྆㚂俦憉窕˥⛡ᾀ㋣ㆮ╚ⓦ厞疊㙦塺栎䚕懸晡ᵨ炳♯㱑㓪ㅶ俚⋁廚ʸὶ曤♮ᢿᑳ拭柳ट緌㓐㣾䅦涹嚍狁婊ᰭ㞣惵ⷾ哵፷㓠岡簧咿⃻姚⛚䮬禃灯極ཪ㍼暌㍮䄪䱒Ⴭ䍜䌹潁㦽⨴᢭ᅄ崼癴Ḝ㝛橔‼祶ଝ砉ׁ敁㡱梈摊ᢡ㹃ὒ䙀ౄ⊹㫤⮷≥圲ᗺ垑摊癴ێ槀ମ⣓ᦡ㋅ᤨ縳㳬材ⴉ捥䴝欉冫溿ᆞ廊柝Ώ♵䏔ݙđᏫ䱼ᮁ宇憻檗熮枉ᴊ㠶椮ᥚ❽緣䰰㠒痆Ẹ亗ᦠ㪱᪔筣皬㏸挓㎸佪ㄹ尫᮹Ể崟✢榳⬃᛭ཟㄎ䭊㛀㿉截ㆿ劘槲᳘嶰糳瓶ⵔ糧ᐈ娯叩磪笼姀營㐍᤟╫䋮≐崏紲俛僅添Ɀ۟☔ᬋ᪒絃䛮㉙૾緁䰩㼄淧ጽٖ溻ផⱔ绫䞮䏴䮹史⻙㉙河甾旇ᧆ䟐䧀礳㕎児挊昅䳺㨉啻好䏌⚻杄嫿㥋㞮嫘㴇⭿൉媙剦冽妇姢圛―ㅋ㯭印系䯣◆㙔䤧广᧗无涍᱘檫ݯ櫚匑⸉眈㜉嚶〉榈☊柸嬠棵廍ዚᣪ⮊䷅㫹欛ɽ斘◊杤崽⇫拏⮊⬊搅⻩㴲啷㬈冎槽嚢嶼洚杭䋑㣤⮯Ⳏ㏱斶㶎⒆㗧៬᷼敳⃬པ笙䯢സ㤹䝶¾㻌◸嵱徬汝䪭፝⤃珫⽞㰏⊲㬹福䦬ፈ干爻牺᫒瓦䭍⼦ㅹ瞪ㅻ榊瘜➅⿌祳绎啘᫮ᯣⲳᖮ盇㣹䪍ǧ孪ᵦ栋䞚ፔ᳠ᰎ搣ᰭ继੽喁紝噢度纫溍䭛曻Ⰷ⼇嵍慫☺悝඾ݑ忼惆⇏廗䜅᏶渃娕慚ા溔槪㙕屺拋媌㳐Ͱ⌶溣㏕孖㑻二燎㞮峲畋ҏ嫖笅欣ഛ㌖伆໿஋ง㛅嶖緓ƍⳑ笅獄漩ᶕ䟳㞽忟痠眡宽㹫晌櫚書⏱浣㧭䱗押璑ḍែ忦灻㔌㣐ƅ㮂濽さ秖⻻ו痀ࠅ墺罋㭏⽖⛰筇晢㍭愦瓽⹔曀ᯕ溆搹綏୴㲔ඍ治㼽佗壺➒渑ڕᲾ⡻彬ዟ㛱᎛䵐㚅䟖滾⇖㇎杆嫜籫濎៕⤜䍋淩㙙彗煉姂㺨㙻夆焋ᴮ㊲㫷㮇ⴗ㼍纖煺櫨ㆽᩦᵮ≻㈍珑ἆ⬨ẖ㡭繚᪊䢁昒㙪怖旫ᬍ㗟⹪殞梆㧝嚇懻䊌෈眭巂瑋␏ₐ伜᯽泑㖵戯埽嚙磙嘻᤾挧名磞䫫歘ởね䪖廾⮝᷇㬝姠恛氵ϝ圝㮇汧〵硖ᨿ㎏ヨ࿴幞泻ㄽ悓戎ތ〗㹽憷⋸ڝ嫇㘾ㄘ笧㘄晓ᇴ箙⸧勾恪ಸ䂙旒噈㪅㋵樾槾糩ՕڊӮ兢ⴋ纒ך䠺⟁㠫㸴秸䀿ᤰ⽗ᡎ惩べோ僤你孩橽䆧僜刡䙦ᮁ㵂狚㌭憗㊕㯮▔Ủ䚌㛝弐ޙ㘥㯃砯穚䧄嚮๯差獧㌿⒗漜匣渨瞝燺债墉䗇砓岾疣栌ᗞ爀᎓涟㑵倖哻羉㘕༠㢁燛☿ᯒ懬㮔ⲫ撃伋ዽ甌禷ฦ㼊憛寍ヸ眃簂Ὕ㐊瓮殼徐㫗ຩ彠梧Ọ粒壤ፒ⹰糪䢗⵲禕¦俧᫱漙ᴾ愊佡䝭⺻㲓是❜嚗䏴眦㫑玫ᆿ㣐绩ᐗΎ㔓翦硝䤄巏垶㻙櫛徾㗐০ⶻᵥ㣣撗㭙ખḖ瞺幑柇渽些滱㭆྘璅䧺♸抓悩༾㪱缧㠏炗ሇ杷ᾜ罕撛⩝垏笊๟挮暷涽榜棻⟅嘿㢓坮Ⳙ㤙⯄⼆㰁狧憏写伝篗ᾂ灋䏯棫挎廓晤婅篻↼㏔刚射Ừ耓嶗哘㞅䶽仵㯹痛᡽揝嘜ᝆ᱔㻫禯ㅿ焋㨂㪤㸾紧ᴎ疕䈌捯ᴃ嬃祒佊⮂⮥๰㡬敕ᔿ灑瘜型泊ჭ競寻̖䰍ྸ㢅愇墅ນ㞋ំᾦ翳李⣾朔৸澌㵛㞫䭾熜ᗪ㯂帲爝榖潨ङ氁䛨㰑緷䩾揵瘂᝛浗㠋䶎汚欎Ⲱ漻㬭罷⒎滳㜗᝖Ἱ㴡罏字熒␇๙㹦暛༼૟Ἓ㞖溺硙寎י伏异滦仸泗稽疐帏垕⽎粍欎⺏⼑ᰙ潖⹥拧呿ඛ㼝瞸徺珻爏˞嬟宫矇壚籷⼿㿚◸ǵ潮瘖吚ᩛ㌇毵⾟㿾纓瘽垐渐༤䀓㺛伎䟍宖㖬⼚失慗㒛䟜䷲ဉ帔㯉嗗潜朝ߏ亵᩾瀇柽⧺緷፪徚縛儾ۻ缓⯚澣㣃疯䥞䄐㗪ិỾ犉䔎᣾枞揅὆㪑窃そ厔಑⎤‑狍䫯秛Ὅ䦫⸐窍炯⫿榒␃ង㸡磇䔢⃻甄⯨溭㧞矻ⵝ㏜搎伾㺇ᖋ岒⧝嬜㗑⸽㾱槷⌗ℛ爖཯弁穇恎垖㝔䖱笜寶熗扟㒰㼀㝬巢缇椳皞刕⠐ῴ箫殣䙝滟ฐ⿅㿡瘷䶜㛛ඓ⨗瞇媺朗櫜㮛Ⱄ垘ཹ紩崎咚㔐⨉朖嶳烏坞䭔Ͼ佴㳉緛䨦璛漓宣濦㵚槏㻽侑෼ַ屌痷勯ዜਗ縅矶㫁汯悽牯➇獚ነ椳瀆垧㕦㛸两㔇ⅇソდ᭤ఏ煔Ⴢმᥚ⣻Ꭿ徚ఈ⚄愴ࠨ⧥ìƁ㊃ዚ硸唀䘃䨅摁⬏戴᧻㯤➴ᔐ曘洪煛㸅剤ᙡ簇㟄☩缑䨛ⅹἐ尯杩ളК⻀䡐奉瘿䪽癧ᅲὤⲋ匲⡙ᦘ姈㹎扼晜ݰ僡嚮杞緥䄰䉢Չ姦ჴ㪌恓° ਲ਼⠠Ӏ䠻ᠩà̄ང㐠㇡䰦¤〦䩪㕉媡⁧⢂ŏ⛬ᵂ狠ᬕ㲆砅㳖粭刯ᮖഁ៚弣᧗牙廾暚毲ᔷ廁猷嚎㶟皏埒』᧣矝┯ܑ㜦ᔜ簡䡏烞㎥ఎȑ㾨⃬੿٦星䤮傪糋盏漉ᬞ気⾽∕碰ჿ擀业┹弶罚ժ㗞睛ᘁ㠏Ṏ㷋⤏緾禘㷤杘徛燧珮⢙爀䏩߬磳活垟笒攏䍖㰾⃋䠠$ኺ䏯曶㈘㿭⶘罈䅌य़滴吙᠏瀹而❏皞ଛ倕〕㸫筬ࣟጝ䰜㠆౵粀এ涞庠簑ⳍ垳幣皇➞搾Ḋܶഥ罿替帞渁濍྄⺈㰦欯當杯ȗᔎ擜ሙ橓娆礩㿜䵩⃋籥礢䌷桢ᕟ⤨Ḝ坒㐗䰈㿨橑羜繺糯碦䏷悏䋰ᇞ佁堛丕怃⿥቏羊噻岻竖瞟晈䏣௎㍼㪛株ᭀ䏼ឯ㽴滛㷂笮癅櫿噗Ⴞ੼⦛籓☋瞠?ɯ⑬Тញ搑漠俽㿊Ą缈ϗ筥׿拞ᾟ⋞椢Ф㘒ဳ埤䂑㽒ŰHѷ烜ൠ⼟ᴡঙ⚠瞤模ᰭ㡈⁩⁎ɸŭ䒙䃀㾝㈡䔜樦㠐栶俫lᒝ穐ƧƮʣࠀ♊ᾊ氢簙㐓栰ご翑䂫棄ͫ箰ཏ敠㫟ᗞࠜ䂓旲఍琥恻䂯ŻᴸЮ爓愧俯⠞峽⍘磕ᦅ濪㎯㾜⺣嵿笑煈栿䴷ᐾ瘣ဥጔชᳵӋॏƐಜۈศỀ≿⁡ⴢㄤ琫䐰埿⁾㽣ƥ籬ѿ獨ᖟ哿㖡娢瘙氩 灓9\"䆲䇼՟瀸᷺䢀冈㐢挦〨䰲ᡛ嫈⃃倱ˎդੰ䥐゠⺡ᦢथయ あ恦₺Ź̓ʌ୬ް㞀殡綢䔥㾔㠏濲垫㾁繄ᶞ実矋无㑏᛾䍜㮚宓渌⛸ₔძắ岚ߙ㟁䘑᩠紞㨼摻搪㠼忪ऩ悭繑⣗箬ঔව㨀瓡ɢ漤ᘮ␺さ႙䄔䇋͒߿琘 廠碰ᶣ丧Ĩᰲ煨灬⨪↱˵卲ࣘ᭨≰呄ᮣ愦丫䂍࡜㬮£纬䌆لघᛨⰀ杁ᾣ岤㸕搾㸨ࢁ⃇给▻㡽㒤ᄑ䋯☾⻼糚㰒簏⡀e儃Ἐ屠ܢ㌠ᖨ⨠乁྄瀥玥ਲ忹⁺罥∞Ϯ߇犘ᴠ؀竁ᐝ漦ᘬ簱摒徺惿䄦䋖ࠒઐሠྀ烁䙹级䤬ز䁞炄傠䇲䎣ӥ➴Ეኰ嫔敢㌚戭怵౐䂓Ⴆ⣌䍏穰෴ᎀ⎀潁व¦ԩᨺ൴拝彆Ʈ糃㠹㐔替䲇ᎆ堼耚ᴮ∸寮毇嬠繣粣硑甿樿䆋㢞㼭油焭㕥ီₒ媌戃燥ࠆત䕈ⱐ䫁櫢࠙␢㈼⁅䡲愖⅋ȳ֒ැỸ㮀媁ೣ₥燅渰៷ᢏ䂣戃炯Ԥౠ᩸⼀戡䫣柲唬Ⰾ㱃⡬ニ憑䎏ո࿜ᛸ␑⇁粢䊦弩ȏ暰嶠烿ẃ崴㠥焀ᐟ䋷ԁ͜䒈㭒㐳᧥偹佰ī䊾ᤁଈṫ忧ҡ᳙㺥⹧㸴偈⾰ㄒ憧䌫ܾૌᕐ㜠砱棣疤刪㘹う翋ㄌ䆻ʿܺतᢐ㒰戡緣ࠦ缬尿籌ၹヹ∍䷣ܲ䚸៤⻐昁ۣ垤甫帷呁硢ࢮ慦䋛թ਌Ꮂ䴨䴾◜峛࢒ྋ㑃徦潷呇岥㥚ࢤᲇ䚳ᴁ੃洧紒而击࢘洭䙲ͷ࣮ⁿ斸♨抡ِ牦⊭熠剆⡩炾ᆇ䐐ѡ࠲᣸㦀玁̓≤礮ᤱቌ撆ㄞ䄱⏜ڞุὄ㎨态ᣂ㽀®ᘱⱑ灢⤚⇜⎲䠑৲ᡄ㵈炱䓣窤爩ᤴ䉛墖箐⇭˴祢ೂḠ◑㮞痝控Ჩ瀲毡傄⾖弞粤ٚ爒ᥰ⊻㾱⽣Ŧ稪昇柬䡾焂凵≘䚦ૠ᝴≐暱䛃婥ር椽Ƀᒌࣣሐ⌷਒ಐ᥄㽈枡䋃̤皯ㄳ籌咂䢪净僊䗝ঃ仄☀羈௢杤媩帹㩄⒚惑ል䈡ڹཬᲤ㓰䛪⭂⢤クᐵ䉇ᯒ棠弐䐐䑭຋椯ɏ᭾㛬梤㺗丸婞ះ⃉᛽˶䜂୥䔞ጏବ࿬⁹漒搊東兀୨ए㲸Ⰸ䔧ĥ亟ᐶ临ᔚȒ吁晓刯ᢴᜀ縆⁓牉湂䲁ᒪ䦥焘㻣䱁柦厣傎㹤䉖䝑પᬔ㕨䮸㣃匘䂭ḳ俤璜愆冉⍡䗕஢᤬㛀䎞䒃$沫㜄ᩞ摺潑慼᰽رබ汤◰䘆秃㆘䦩嘄屋ߍࣵ憳糧牑వ໌㞬㑱㎢ᠥ㢫欸䩀汰ᣍⅢ⏞օಟ憄㠃㧮昣Χ拕礵⡆߇Ìㇼʑ䞃排ᜓ䂷঑㝣㶺ㄬ戆၎䑬ĕ懴捺儓ପၴⱕۑ噂禦䪯洱ᡐ瑦䣼ŧ籲䜻௲Ἰ⬈犑ѣ妛悑嬳᱖摩ᝉ⻢ᵑ䗡盦ᒨ⢨稱‣⪛䮮䶁瑊屩澁ἔ⎌祧瞠ᴔ㤀曑濣嫤㺯䔽扞呡罞煭⎡䒻࿲ᱜ∸癱⏼థ笯㤼濪梅㢹熑巽窯එ〟䪐羁ᘃӥ礖礹ϻᲚᣜ渡≉椥ࣼᖗᙠ厑⟂ⷧ䎪ἱ湊ᱡ椓照⊋ߧඬ᷈⢘硑ⓣᵦ犭䌳橙岌㽶煊Ζ䟝എፈ㤘䀸ῂ嫦㤷細摋ɴࢼॐ⌐⒕ဘᯈظ䰁碂䣨徯甹㑚ཕ僯焮⋦䝛ࡂủ壘椱匃剅垮瘃癗垿夊熡抦稔ࡡᩢ⤤宑⿢⡆㐫ἳโ粜℞煗挧䗐侊ᒄ㜈䪁篂祤傩渰㹌⢒ӏ冂傕䜝ශ᳄〨掩㲬璤に⨼慜璋Ӑㆆ኎䞽ᑢᄔ⛤嗑堈䣤垩〾ç䯈炧噇ᴊۛ੟ⶅ彛ဩ嚣䓦䁩䜂࿿汸㾈Ƌ䍦㍯灄ᷘ㩟ᶩâ婄䪨碼煑䉭ャㆺ䏐♇ঌᄜ㥐愩Ḳ⊦䩩显⥂䉩磊ॽ፼⛼ฉᛜ嫄嫁媳ၥ籨㒹䩉劇⤈ㇽ⏬䜕໖ᴈ⸘傩ข≆ᶯ䒰䗱ኄ䔟燅ȤԮ甋樝咻㋩揝⭚伓⤀ǭ⊉癐煟၃䚬ൡᗼ㴤侑憳㹄䆫弾慜抐⓫ढ䊨⛬䥁ᗔ␐杩ᜲಁ⩩傰挮䊐ᓟ扣ጔҬ䵪ኂ⁄科䠃潇♭һ慗塿⣮Ἃ䱠᪇๡曠㪨溑㱃珤஬⼶癝᱿從纒ጮ碟ਖ਼ᖇ劸炖ᠳ㼑㜯䂱㥝劖椟䨔ጡ⚿෶ᨠ吨䋞ⵂ䛧౨崶㙚瑥墫्ጁ䗔䱡ᖒ⇤撑崲͆磥ʴɖ咝撠ㅯᎏ䜀䰩ᑊℴ圩ᦳཧਯ炽ᅐ≩⤬ṋ፦䕛ࡩጌ㎄匑⍜㭇窫ኰ㥞沆礃䧻掋䜏ཙျጄ案殲↦湫梹敟ⲗᔅ⥐別⒯༲᪸⤴壉ലዄ奫ʳ礨ੲ䤞䤠叡➗ੵᒂ⅘歱┃ፆ㡬瘵祛⩸ᄙ䧏打䚁ອ橬✴匾㨃ᛤ⑯ۇ䙗激ӡƛቧ㡓ၱល䲸找Ă祅ά⩌੅⣈⣵㇜糽▪䄕ᕨ㶴垩޲恥Ⅸ༿敍᪞Ԁ楶ዓ▤俾Ṋ㷴擉᮳勇捬唶煆⩱ࢨ⧼卧☒們ᠺ㵔呑䵳⇅晨䒱ṉᇔⒻ噦匂⚯㔭惜〘䗉૜Ụၵ嚱䑎檇礅্却○અ᠒㲤䬉偰商፮ᴿ畜㪃ⓩ榯䉣❸亲὚⿔按佳䯆奭䪶嵏窒⓭榠掳⟴䵭ᨦ⎤䈉䳳ⵇཀྵ䓭㉒㱽墦榫䊻◛珑搜⛅↑乄簤暨ጳⵊ篂杻⥄㉧禱䬿油䴏N婲ᤪ归摊䟾䱮❦㇥ׂ㢫༦ޯ䠫ŞᲽ扐禨䆋ၝᏜ䘠㹜ᐰ奩俱݆㽇ᨶঃ䬡▨⯆⧮ⲅ䙢ᛇᅙ竚Ŷέ峗㪩徲ⱦ罨↽൐㪆瓼绷扳⚻ࢽᶦⳔ琑呲⚛旗ằ⻦梊攋椻嶏♮࿝᪚㚈滩䙒ޛᣬ撽䉏撋坵兰᏶䔖伝ᦆⶨ疹翳㚆í怿㍔璃䲷䦊吁╙ഓ溈⽔牑⫝̸Ⲅ愫⮋䉔婳碢⦗助☱䪫橪⯨篁䩂斄 ጲ浛梊笮榃┻䞖䱿梶Ⲥ特⣳⦄穪າ硊籶Ⲭ᥮㋐旜俫ᯍ岘䋩糲⣦୭笶捖㲗礜熨䊊杄乾ᮌ⏏᡹網旺⋩ⶼⵇ珎⒮妇ዟ❡䩠ᬦₔ䣹䷳掆祮斺啎੪㤜᥶㥂⛻ଓᶃ喏㇉㖲㟇⫬ֻ⭃癱೔䨄⊺暵䴔ᅬ⹌啑㥙⵱恭疾੊皟㒢憗㏲攘佣ዢ㲄縑げ㥤⃩亵͜ᩢ瓨楚኉ߎ会ᒦ╌䨹㒓لᳬ䶳䭅癴擣榰㍳䞪击ᑦⰌ䧎嗒忤⣨涱ź䙻䥉ा㎆㨍俻悖㒗㋹䔲崇彯ᶴۤᲃ偾槷㎩晴䭫ᣊ⦤䙙ㆳᢄ♩掼ᕏ๾ಿ䧒⊎擃䬕᙮ⱴ᳉༳䁤絭䜺硝⺓攇妢匒摧ᄩᳮ⸌桜悒柆ㅮ㰅䥏沈䒳⨋ይ⑶䷃ᾬ⧣̹冒痄൲朵睊⹶礑Ů勇禩畔Ѳ↴毉结ᩅ⳪ප煅⺞䔏র厠朎亓ፖㇼ䟩柣⋆ᇬᎳ͉⹴哲㧨㍅ƻ俿↎㾁ᝉ嫣྅槫宴േڗҲ礵崪搨䭈ቶ⤌擙Ꮢ㝙环抹子ຖ泫⧈䌆䝞䡺῾㡟ኩ椒㗧牨ṣ图⹪㲨榉物收഻შ㮔叹匲അ❬粷坜晡岪祫勋晳䧏ᅮ㵜枩䷲丅橬掹坛๫䲫ন厽斗䥈ቼ㽴廪ੲ⎤横喺Ὁኇ䔂⧵刺斛ஈ᭞㒬愙既㋘㽭⚏མ偑ⓙ榅猵撏乷᪮㕼漱崒夆幪ҳn瑱糮祇牜❃䯺᲎㫜涙╢ૅ㏮ື畆湪唝稖玳ן俧ዮ〣ỉ弓ͤ壮ല火ந糞㦤叧摞䫕ᭂ㇌䖑埳ᓆ⁭㊉絁ᙲ᳣㦄ఀ杳䯀孮㈜哹ⶒ〇幩઼⅘䅱⣓禐㉏擿䳀巺廜疄⹲㳄Ῠ殶僙繡㳏≮獸ᓛ中䝶㍳ݙ䈌㺆绫禹⏿湼ժ樕嗘禷ର廜㧌摙盓哆㫮熹浐䢉䳯溏䋷攳䭠奾⮜樹帒⸆ᡋ㞻䝚㪑糦⦒ଔ᛽佀妞⣢䏡㋰䤷お㾻䃝⪞ˎ內剟朊䨷ᢋ䦌儁ຣ倷㧮眊獀๰̏䘳物❺䠨彂㈢唱棒၆拮䡿୏嚖⌘䘇猲ᕈ⭣዁㋢絙☪ц痪ၵ䣅Ɖ˪ঙବ᝿侵ᑱ⪂牥唪猵前㾴杞憕⌗᨜̶昗䣈ᑺ₂畡㸫ⴶO᪴ݚ㢝ⴟ؀੒♼⭦ᩣ䖈呙憪ㄇ撱医捎人Ἳ弁ᷟ᯽盧曆㖸催䘵挊哮ᐍᄨ劜䳶䌜抴斫堁⢠Ĳ窹࢝᪇ગ䯊⧶Ⲕ憙ㄦ㎨嬹䲨创墰涩ㆫΆ㟮䜹㝀扲彽䗓୻栎䯘噜⯯㛩玪尵穉灿㉶ޫዿ熃玠ᚔⴠ己㘂䠩瞪Ї⹋㖶㭔ᅥ泹ՋఄᗌⱰ妡℟♹朒笵᥎殿㑎濉拚ᤸ别⑔⬡ᨑ⌸竹縫粷婍අⵗ㙨㴔⅓珥ᙖ䪈嵎♲圹笂垐竪䑾Ⓞ劅጖爈଒ᕈ⢛ᆁ㛼橥晪6奎瞱惑㉡唉燑ᐟ斊⠫ẉ㵵⻅吔吇盫޿⏿兮㤆槲䯁攚௾᠈㙂禙熫稶♎⩸埿榈擠旐吆ᜓ亟溝䴴䯮᫕濥ɋ㡵㵔⏟䳖䔯તᕜ⤫጑㪜矑㺪ⶄᤴ㩽䳌ᅫ効Ũଓᖚ⻱ᐉ⥲䴥䣢┵ⱋᑰ睖慱㳊䕚੾䔄⩗ἦ⎂岉䰒☴坄㞿᳟㆐㊭⧘㊶ᔆ䥝ზ㣌杅㭫᪚╉ᚲ㓏䥵ೡ֢䮤ᙯ䴫ᨾ☔眥悪妴繉晲畆ᆄ犪䤩ઉᑗ丕᭐⚂䖅㷳᪴⩊桽祍㦁碭攪ਬᛦ䡴ᵾ⾒䠄ϫ琴ͯ枷䃐幫ˬ䘇䨨旛亐刎␟ᗥ೫撄婉ٶ㓃奫狎昔㋠᜖⢠厙㖬䏅ؒ⩇恊疼∱Ṣᴝ㥄ਵប且剹⚀䍅䡊㡷䩌ុ˛᩠ଙ▨⬵ᝁ⤑ၱ⛈盥態砇䭈べⳀ煩犮秺ક⟙䲈᧡㇒堅曪ㆶ曨ࡵ孎䖅猁◂୥ឣ䬄帙▐尥䫌猆㚭Ᾰⳗᅬ狺◹牤嘾⣴凁☪拥嵋䨆É᮹ᐦ᪂䫭䘆珈ᖙⷀ囅㨴䠹甪㘷ᭃ塰⋙⟎㓏禦⪶╖ⳝ᪅㲈箅ē̅乊瑷ⳑⷚⓑ◈揑◾ⵛᤅ♼恮Ы瓆磏䅿ㅎ▀䫯ᗀ⫍枸⽲嶥㪌渵旪剶杨乻ዝ斆犥ᕁ͂嗷亪廵⺲杵磊稄竈䥼峟չ狔唷䯹ᕾ⩒待⓪淥橊侴Ⳉ瑺糘喍⊡縫ഢ᜹⮝ụ⧪怅䯒䍵⥎乱㽊㆏䫀旰⭄嘥⮢峑⋬䃹潫䁷䪫൳峆纚ત҆ା嚉⹜共⦊偵ᗊ䑷棋橿⣂ẙଐॗஙᔍⲛ̄ㄯⅵ䓫棪䇬ဎ⫂⺝勊嘌㏉媑䯊嗥㓰ញ睫坴㻍➻㫛畽擹敠㋐呅⻐寵㥊䬅砒䵵䩮൴䋑ᆖ狴ᗛ䭆嚸⸕ᵑ⊌竅⟋繵烊ᱺ䫕Ҋ檾礱䪟摨Ⱏᷕ㙒繵漫卥Ϫ♾糆楿㊶ᗼ䫾椞⢿捁㒂䷵⿊ጴ䃈ୱ櫔╦䫈ᖂ欚囝⺲剨⑊疙烋㽶秏絿曟㦀媫㗽⬲坓⡶䊵㦊哕⢊F㻭ᅺ恏൥ુ禘匿ᓃⲺᮬぜ旅႓嚵঩捰㓒ṻધ⥑犷斛木微ᚸ痾ڃᤛӬ㸁䓒ॷᴵᦽႪ②㋼ᢩ☫㉅硍⢵ኒ坹䓜Ȿ䙩ㆸⷅ䔁㑧恩㽬筞䍒䫦䀡ᦶⓂ䵻䬊㕆櫰◳⣫ᨍㆺ挅埒✷勏ٱ擃㖖媧㈎୻ᚘ⽍ውぼ䆵ᄪ䝴浬ᶴ廞橵ᔁ旒䬭噳⽿ቝ⣒槕瞊圆啈ٹ㛜╲狳⧺䬇圗玟戽♄䋕⒊䫷湈ᕵ奃ᖖ端ᇖ⯤ᑣ䡞啁㽺朵洋䑡嵌ཷᓔ絼⌓甾Ⰾ圩⭌孕✢湹ᨊ系瓈捷๥慫彎㥞猞旖⼞凝㠚紕䏋⺤穏኿ᛔ⁥櫺啴帟៻⩖啙⚺矉⧋幷ႋື᫛浢櫧疎㎿唵⪩᜝㑩๵䖊晴棉罴ୈᵢ㫦ᕉ䭟᠖⢒嬡㚦冺Ы焇䧉䃼Ộ浥竑畑⬇ᑓⴁ哭㮦濕嚋䜷姈璹曞▗᪴ᕊ⍽哉⼾庮∪帕秊࿶ಏͶ竐䖛洀夻䴤㞙丱娝㑦滵ū筴㲎ޱ囉ᵽ䬝瘇⯳噏䮍ᰧᝒ匱糫⠷悉ർⳖ捭ᴁ㖬䭥啅ⱑ念₼氭˫ॕ㧋س曊捶抨䅪௠嗄欲夃㦢䓕羋玙碊惵㻿⥼᪯䗐䏔穧⹦喖㲳Ვ弪࿋⒈繻㓂啸㪤㕲䪊啚⹆儣⅜楅ၼ暇廏⣴懔㶍ᬍ൛玡啻⳩垮¢熙ࢊౖ犈⓱凁ͥ䚨喟⩪㒒䶁嬵㊚庭樋ആ佊泷⧚ⶉڡ൭᫑◯䯡将㖚峾⼫ⷘ縑瓺秦敳૗䖣ᮏឧ⦠偗䲆崭∋籴嫈Ơ͕▙更ധ珠撄ⷉ娉ㆦ倵ֻ呆ⲏ㢱᫆捲暺䥋ᰏ坴滙嬃㈺箭䤻漆Ẍ箿ۈ楥ⲧ攽ᩰᖔ潦囍㌺投怲慔ƍㅿ䛘஘罈✀᭧ᒥ༼圳⇺昙桺⥗ᑈ哰燋䍳䜕䵦ᭅ呲⥥娵⧺尦╊Ṋ僫拵⧊獮䫂ⴡ橩㗍⢙嬭⨆恍憻瞴秭᩿燞ᦕ浦⶞ஞ㓨根宭⃶啍ᩂ竷㦎㥻৔Ნ⛵䗍⬰㒪榺凣⸶喅ѻд溎⋳姝歴᛻ᥥ᭑㕰⻥媓⥔維⾋穖▊ᮧ盐᭳竛䵏權ᑼ⮅偙㞢澭㳊䑖㺎瓸烽ⵯ㌋⵺歓㟨椥咝㧲汙⯘擷₉ί᧕ஆ䛥䷱尉囦檾嚣ↂ才擻ͷΈॺ෎皘㛰唠櫗↸ⶥ婱⏖䚉ൺ盶溌ݳ嗘ᶙᛒᗧ㉙㝔⯔᠃㩚罙⦬ቕ枊䣲ᓏ玒㬆䴲䪡㔄䴹奻㏷㴭奻㷖↋㊱䃋歸皥攳尝㚌泵军⇖糍ヺᣕދ㭱䋃涊嚩ⴤ嫇㐭⡋᨞Ⓤ氕׻⇵⁎⻿䇃憛朕瘙娹㟧⺘刧Ⲩ癕噻㛗妊Ỵ᳗票猊淼冓唢⿮娩⦸瑮䜊◷妩䉹椫㢅㪡梄簴曷ⴷ⡯䊮䔈㪜՛ㅎ榷䓎ྷ㫖㹵ᴵ䕈兄快㗶惍ᰓ䋔熉⩷㷈禓欑ড়᭳㖏⡾喵ⴊ璅ᄻ㧗䳈Ӹ౦❹ۯ㆛孰瓇⪫ᆧ⚦桍姽柕΍㻸盓Ṩ付燚ᮝ㖉⭽埢❲䗍䚺竔⦉㓾⭑ඐ糈疽᫣ᠶ欃毳㣖罭勺梕㎌矈痟綵㛟䔭拆㜯危儫⳦䟍撺暕瀭绿ෝ;䬇疊㮕㒆正反ⴧ്》䪕䶋䮌᝙ᦏ伆ᖌ孒癮眘嘣㧶憽搫ៗ⌏直ዄ⮛ڽ榶㭡啉槌彖⣌婽毪旕㛉曹Ꮩ⵼າඉ媄┭淾幎㭮厽囓ᦴ侊懾㯤䵨5ඕ孫擵濩広㌚砍⮓敕問⓲ۂ❫ᬌ䶁厶瘌橩塳␖娵⿻õ䃈◹㧒㭶哠ᶓ㋹ᓫⶳ夹㡤䊽廚㱗笎⎅秐孳ᚰ䵌媠㚍⢩墝⚎泙᝻ⰆԎ創凅宆ҫḃ封㟄⠭崛⣮命ᗚ㆔伌ᳲ盘玖紈㶍婎㑞湒ጃ㪖硩姺翵Ἃ䭼Ǉ掋仺ⵛᰉ㘭瀁喉⿆曕招纗䮊狼௜㎏ᚵ≜⭴㟶湧咗⃆摝㎊璵拉竻ߏ殜ệ涤篊眹樵弛㴾煭⣊凖؎祼៉垈廋Ḃ欩㙫檳屯㼆納ݛ௖ྌ᫹⋕㮋⻳ⷔ⬢㕹⿇寛ⓖ卝燛ܗ涉೰凟❾཰㷎⮙矬檍勣⥾姭⯚礔痪相䟊⾛廦減᫱睛⾷喫㓆䱍徚焖์毷㯔ᦐແ巿狰氊潣咏≚敹᳚扗ࢊ滲⟐畠ۭḟ㩸吥淶嵗⋎䵉ບ捨ᫎ珴寚⽰仳ᵰ端ӧ欷怏ℾ囝ź狔䴈໺㯏䶂廋痳⩻矋決即㯖倽᪫⦕瘏◷㟙獳⋈ᶏᩢ笅潗嫇⇆俭Ḋᑔ⋯ӹ჈ㅥ㺭乵㪛㟷梧峻㯾䲍ㅺ燗⼌㻺峖㎐㻗浝笅瑦湐店⒖惕√ⶔ䠏䟼䕒撊㛚㸌狜㞝仩Ὗ▯⌝ᴚΕ琊⇼ᯐ彭弟䷬穠㔏檕奿✮䡱烚搹磍桻⯚箝⻘嵢櫖癴氝姻㷞䊝㞚栬刋嗵峗徕䛈緗孿眍溑婟ぞ盝浻ྗ囋䧰ߕ瞅Ἄ綆篤㙜ⳗ叛⫶兽栦㐕涍㓳ଡ଼垜ǝ縀宨ณ浻偏₞瞵氧㟷個篹僖涁ƥ㥁婐ධ῟娛㿞竽槊投糋⳸䷒养ᬄ巿筷瑖⦀㉿㦚䮅‧඙捎⿵歮杺绨Мࠗ㗇浏堕䑂樍⋼屵焈শ২♴❧帶楨癩仇梠ڒ⩮砑ᵳ⯎ீᙙ⚘⇖哱۵䎈憃勽⭬宕ᵓ㮡⠣ਥ焣扎∊仜㨽ńἄ浓⥨⛶㍢ຘ↖圅㦸⥊岄є䁽掩♅෠ڰᔨ僠椥堂◶揠ّ琶䍻擨䎃俞俁娠垑瓨ᴲఌ㨼ݰ憩ᡚ䈝Əһ岏㞲l䠜ઢỢĄ嵬㟈ݶ从燧ㇴᰗࣰ杪㍣ㆦ洭痤瑚墈ᒙ尯惲ᇒಠұ֔ᄡ䭸㼧⅙咄ѐ篢権∖㬂㋹䖤ᨶᲳ奁橮嵠ㄬ椊≽慮嵣༄仠䙲ແ㋤庰眲竨沧㤮穥⨣匢〡↾ᶃ烺卢ᢔල㻘ી䒱䥁氓㼩⡲恎⁴䄂࣒⇵Μ濦㘁太ਵ׶㸾䉒篢像戊䌟ߑഊԊ䄥䶐Ᵽ䕒Ⴍ䯌‫撉嶈䕂仁ၡ䏗⹄ဈ᭸➕⼰盂攼ᑖἭ㠶崴ò䛒篊⃤寑ᴚሼᯰ喀㰏已嗱枲瞇撴䇀`Ԭૌੲଡ଼⮹撬椤ᒫ䠧睗⑥磞ⱕೝᛴ㒐坱盘絧ਕ┒ᩗ䯫捉凄倶䠄䅺ᦲ䎈畀᷃ࠠຯ曆䇇䒐儢⑈iᄃ̲ᥘֲ2䡮璜₴᤺ё㔸⤈∖␄㪥෢⶿毬䀏ᴽ₝缬树䉖ᙔ⣦⇆㼃֎䁋ฎ呰琠ᖃⶕ攬䞳㗹ⷺ僳依瑩⃗䍁䘃棱ᩌ⮐燹㪡づ怎㟤⼼栾ⵯڢ䏤䑄㲸筀戠㨡ൣᆁᠡⴼル懬搏ߑ祶ᦄ㼳倁憃⫦ၸ'状὇渨纮惃珧⋥晤䩙⢢ဵ⁚Ì籆Şᦜ㲯䚱嵑㩦徻㌸籓⤶磶惧Řȑ砶᭤庘狚䲬偦㗵⼸噘ⲙ籓໼⌷䂬Ǡɞࢪᳱ晰຀≃⤽ㇼ粁ࣣ㈌䎞ᆚ⁮᧡Ӡῤ㪃婦㮮㩢㨢焤堮㇞梺ᣁᙢ᭪ĥ媮岬て灻⼿є揟樸夆恚䁰䷁ᣠƤ橿௄᱇椯ᙣ慓ߠ䓻燏ࡄ☰Ʊᴜ㟦㰑唳䐠㑬䱣兟粄๗ٲ痼➫൨۪ത湁䩅晆࡮碿幓〱ᐤ⡺Ꮒ⟐伋٢㪤渠㨳琁㙮ਧड़ᡪ┄凢᎒⟐⁉ᲀ๤朩恅缦漯⢾氇吳┕⒂䃯悸个ᡒ㽰䟄㒨ᤠ犅ಿ牕抟烲⨊搗䙗䁠̠πᐤᐠ琁⤡且␦┥⠾ȧီ⚤䲩Ẓބ瑱挠翡ኯ撸䰯犗剗䧅፡⚟ಃ獲㘴扉桮ೆኅ䂺━䪂ֲ⨄同⚀云ᮢ㚩㒉晳坠〢ⲻ夭㊃┋䧎䃮ᇒ伅Ὺ㡴磉楳嗠癯碼॔犘⓫䦺厎➻嘖ߊ㾤橥፳㉇⵮撿㕑䲘ঞ䒕ᐁ✹෎ƺご稲瓳椣㈤⃐&☚㆘皮氳䆃֯纽䵜ڢ-倯䢖✀nᨴ௸ 㫙瑖惕❁称ܴ㦔省懨璱䢯屦捖ᐩ∢䕞畀á䱚$ៈଠሐ秆㩃䪿䙘岗㑒熦叅净˕⍍懸毜嚪罍ႊ䌼硥㦼㤕傓㺟ǘȜ܄ᛏ孟დड罬␧㨧砡ᾇ殓璟Ê愺䕷Ɍ睰Ҡ䗠癣̥㘤㬱⳰瘥㸴Ƶ竫ᰖ姀੨竣ෂ暦㦹昏璜㹕凑掤ဥ䱨И͌瑹嫓আ勬斺ሡ帹ഝ吡ᢗݷ㉄Ĵରࢨ⋒禇‪ᖾ殬嚇⡊娌縺昪例ḯௌ撺㻓䎆䒡ᛉ᭞灔样娂恞栀≺⠮㝰࡙器ґ宮Ẽ璣&‸炚愔⟄↣ᡜ㨤琉剮ゆၸ!筗ᰦ㇤犿ɣ羧ⷯ䆻挩ښഉ槸㏢ȁ䳠ɦ㶼磸㹀㏇穐ㆾ䥕ᅻჺ⑑⃘栎ဃ᱆㣈晄ྒྷ㊆௢⦾怢㰷㔉榥掩䚩๓ᴸⳬ翨⿜㚇曯Ȅ孞׸⦯ᨛ碜栍乮Ზ㱌旹磓䤡ⷯ▽䭒ຈ䮢姅㍊曥俋ᬄৌ繙䵈䔇ႃᎺ᭜ゖಚ㧇⏫枙硻ᨴ旬眙缔宇䑓禺㽔的Ⳡ瀠ଲ晟䲛ᳮ㸌痂⿓㬕焢刣ᠣ倰崛᱈ು栖஧ᮐ䤼穙怫怷猘Ꮈ䉡ƕ᳭⚸ତ៧䵫䙁㲡咥礫䨷毁⤿଱檕┙㧪珏⟄℗ᯎ㈔爱侓㿇淬⚼睟⻔֠᧛掄∛䳥Ŗ՜痚綃ᦂ焘媸␄㤿擺秷†暳晩画教䞁呎ّ綮✑⹥䂵塎琿恘ޏ䘛䋀চ࢖͈猢䴮఻⽰悕湰⛼⚟筙旯涙宀盿㶣⸧ᶴ砼⇾忐Ή櫶ς浐眏湞壳䮁䶫甬癎磠㣜珸䍓䖬惎ᚫϘ寲ᨂ篥䥔強O͆孾節棲㺿綄尕瞡潯儏⣶唵ว毗Ὀ寱毊澘Ǳ帕匄㛠ᴰ㛯⟡䓭ဠ淮Ɀ伍㆚糸ݝ伙᠒祼扉㒲ᑔ؈ԧἤ⩸䉭⦟拯嬟夭ᙇ瞸᯻☧㙑՝皺嵏崈斉廈狸䍞ά稤ా涿峛ⵅ墣ಷ唶晼⃝⋡㋤!捫៧ヌ奉㻒毊曫搨幏㙿ျ妀掞斿⏖㨰璱⥙㑃ⶡ秫歚瓔㴏䇽秈㣓ᛒ啺㬾ⱡ淳夳⎪濥凄≌刑⥚⺑$䖤偲ᙩ侜ᶛ杂灱䁓ᜆ䩏ಸਫ਼ࢍ峦䖨㍰柔⹯᷌㎩㚙䞕ጷ⾮ሕᣙ䒆ሥ䗦啚剞⾭瞹㙕ᆅ摒櫨Í噻ᓒքᄸᖿର垮త妣吲燢䇵仛௴䬎塛䫏坾㛯巊欁ⱑ⻗嬀朵媝勚張㰾϶㷒糿Ӊ⯖ា檢䎵㸪䧥晄᜶䫌㙾樵妝⫿䗭⮛ᜨ㓢忉唀拡珽怒㾄氾瑔䷶ጅ䫞䯜٦璏毾巷〾栭垶↗ॽᨥᦂ⫷睷⭙៽ⶪ䔕㑶寵秸彶湏絼ᰈඊ勦嗺䭺垠๴᱙㤺礅䭫厶䣍㐉⋝⟍଀滩絉埨㕄师嗟㕅庽漦ڗᵽ瘴ⶅ収▿䢅埁㡶媅պ瓅䶋爢痎⃡泒ඊ૸㗎掁䮳皅⺭㶵⯕白ỷࠤ樋P㶟給仈Ύܼ癵⿥㐯㵅事乬◬ऌ動⺟礔䗺⯌䚂䷒幌㛵ரࡃ燆ⳍ劼ᙘΆშ凨㺸晠 ÷≕焯•ป厴⟩⸞ủ愦栕戃䇇㥙øǝ怸ܔ୰᭳⚲㧕⁃㯼睥纫椱炌爼⇜䎂䓹ᖢḈ㝹榱岣㾸懙湮牖ၻ暹ฯ,ᠪ⨒捀曱ᔑ尃ㅦ糤▨欰〢汥疢‡扉瀪玀ႄπ֠ྲྀᛑ瑞啠噀ⵦ堡㰦O⊒獋慵ǅ䌒ㅐႹ潨䥡暌䳸՚ᆁ瓳ช⭂㛪仨宄㇦籦㶻婢७崢┤䤷兓ᗴ卄㝠安嬓㚮౭琠䟠ᙁⱡ墧ㄶ⛺灧ࠪ㞔⍉姬༄烰㪻屰⾠㳹槗历‡䷕‪䅅ང˫㦆泭䖻⨡⯬᣻杸ፀ僕ᖠ寚㚢湙尝䀐櫍瞻ࡌ䂃庣牘ᎋ崁㈆嬪⚻咉嵫ヶ洼㺻嘀概祹䇝䢅䀾↩䂃㜪湪»㖆璵奻¦׷⮿斩ㄫ圛෨⎽㞫ཞ䗟濦搭澻⅖䥙㛻 ⬱Ӧ倴孺㝜潵峔V热䁨㒆⎌曽璮㔳扏③恴垾潨䝓㵖珤਻䙗斎ऋ姘䔨盶บ现䜮淙嬑ഈᳱ搀ὖ涎呹㧚吸ᡔᶮ⯇㝔泴䐋㖖獍惻寗墷滿㷘吨囸涿尓㙢倝婻㤮焽兀〱ᠠ䂿勞࢜伔ᶨᙛ戉泣带㻶洲卛Җ䤏㫻ᷖ䞂盦⸜寸癄伃岻㈖悽泻⿧䔏椹纍䟣仴ᷪ㯠⟐潙忱୎抽䐶垱⚬ጥ㗚枎༞䒕㭙⛚沽宔Ϯ穤㩛ૉᤌ滽૙㲷䀵䃩ₚ䆩₞¸楑䍓ఁ䩀䑼䩟䮏໶Тᠫ怾潨䃡ఒᝁ⒈ᆖ溡㔢ཟ㈤Ἓ炏㮞皫䌧宴㘾湝䯻ְ㈎奢ᘮ⅏໼࠭炲䀶ว廥̾縠ᖓᄖ愌曺Ꮯ䏏眓จ亚睕潘䕴ঀڽ去䡦嘌ဤ㏔䤰໮淂ᮛ㛹浄犇㛾抭佻珗榏竿ᯝ䮒漗⪋㮆綍濻宩h焙匃垖洫巹榽㪄ỳ涰篏㜫澫干㥎砑瓛嚔㸏㛾ϛ➟焞緀㬰ⵜû寗㹜୽擳緗⁻俸俙㾔䁒᷃㯈癭渓娿ぎ璝罸爗䐢⟾エ瞞䳼䚀䠫盻䉪ᴛ㌾怠㓌⁸䃄䅅¸ψࢰተ⩠䒠Ǭ琧柝〡㱄丘䄆䞹⇧嵏㰴橽塅嚕砎翼㿘㾁开冲ޟ睨aム͈恭盛䡦琼⣽噐嘸滭㶶惮䀡⏷岴㯱Ԑ╨㘗΍燽㧓ྃ㰼3ࢴ䄋泧屺ैܣ嫰㲗䪡⤢缣ྜ∴࢐၁睦澭寧㤒ɝ䑛؁簽․䨤簦ἃ䢍ᯮ䄳潨䐴ʠᑭ幛瀯徎䫻័宔价疪ࡒ䙘ᵨ㤧㡈禣䐶ઇ琾盽䏙җ懫Ј᭏睲湣峴ס硐༧ᵒ簿ҹ䟔ျ⡞弴筢๣涨㢰畁硣䶠幖ຌ䏹䢗ᄆ㡐䏵⁰ã§妾म磃䪧ᬡ攼䩚碥ㄆ懨㷳ޠ⁴ᴘ䅰狈ᥴᐛമ㈌㱢៟儘━䐃ޘ眺ᵚè爾滣慛ܮм矺ႝ২ለ慺簕眊渶ᨨ焥壟⒈خ㠍㯽Ɗ夘ሆ䳖ߏ矼ṻ眀璆晃婘縯䤾೼ᒝ&刏⑦䟧ℑ漨ϴƈऍ敀ᥦ∏㓺ᨹ䤛ሕ搉ࢉ༕ɨ㣐畢噣窛ᄗ⨿⡣揙帵ⰾᷫᎩ₃涬㳿㙂洭漛梽嬽晘删夗┟戍䜰ⴱ⅗ݸ狂爱乇揗晭玥ฦ䀹搤Ф䞸^⎠Ҍྲྀᳱ猬㈡⽀唡怤Բ䧲⏕悤©ϲ㵬ࣩ渠Ḁ᙮チ奞劙+E䂅恼侣R㭼Ѹᾳ氫编㕂ଡ糞⺎滮⨜恱༿␖὎㧏坰ާ岖ᐡ㑟檕ᮂぞ叡㮝䁂ǓżҖ搄⨠ె刾焾ᴦ就㡃ぞぃ䄷䏗ƛؠཐᤠᠠᬌ෾䌡ᅮ栣〯₄Ə秡ư঄༈ܐ嚱↽怡䠡帽砷㡳〰ƕưӴঀࠨ⣢ⲯ庽㉛⚑䴜⁐䦱恛䃠䄦䌤羐惓惣拮⫡ᱦ瀫㿻ⰺ炎∇䂄㭌硺ඐ㯀䛯媣᭛หㆨ氽ኇ⠜焖䃲㨄ู溈ְ瘯઼㞢檕搧⨝㸌䱂M⇼ᨸㄹ罓憈卡溢歜丠㐩᧪㏬枥佭ö㨭Ѩᶓ戇卡怼ᔦ₡7㳬③❃使䎠Ͷ࿹摦ᇳ⺖㺿痹欦䰰ᨒ䢝枵俈⏺㪢ʀྥ䠠磮䀒⑦ᄮ洀娏珘够两抡㥅ㅎ燣䥛⠖⸾ग़懗䐾G䐐䍈⹀嬦ـʥ笝繇䅦㡽烚㝴⤤љᎻ➩ྥỲ㢴畉烂ἻŮᑽ⥛ဩ攜呄厾⟲伙Ị䖄瑲ফ䝇愠⪣䕝㆛⌆⧷௻⤃何᳨Ŵ瘠൳瑧劽央൝௕箄樂⷗烁Fẕ᫬㵪梫男≌䥣ⓚᲖ䌎&ట䏺⾃Α姾ໜரᢧ⠠硽煟䑓垌峥䮨❖⺔徕妴禀Ɉ㱠ᵠ䴡稑媞㸲恒⁒݈⡫Ếնཎᒫ奇຀ᒼ磟㊔ᴎ䧻௜䠮ᆨˊ䜁㛸ᔠコ㝮瞠桞熙⌙䘋䰎➩⹘忱㳇㱿嶫穷屰䥿㋜ઓଘ⧫ᧁ᠌⼪ዪ㧪篥簐⣇䅏ຠዞ粢ጅ䧸䰝䜳侵ḉ㦲粑湫燇⼰瘿ᓝ棞㔝☊䧄៸縆䳑ڒ籥橫僷䍏䙾ି䶙㌚时గᮩ↿⃓壸焅焠⻷俷܌⋟ᆜ␦嗾⯆瀽⾤往ڄ畖ࡳ猷㫎㝼᫞疐笒痿௖坽㘪嶕㴂珵澃橻经ቾۚᲓ䮋ᄈ毃⠓䅭ḞͲ破曭禛橷䝽दⶐ㌐ᐺ比╨溺涋癬簸᛫羧䘯ʯ䑤涠Ը䘉毲⠇⼾岒㿪秵瞳煷曏ㅼ壙㶘⬑嗷ఊ埙⽞尩㼚獭掫卷廏üⓙ⎞唌෨每傪⽦彣㵲絕洭畋⊎㣽ᛙΞ唕㗱綮寸湩影㼃㘠ᵤṗ༖ľԾ㺥圕旹ᯒ᝱⼸屓㻆箕溻字ᛏ೼绝犔權淣ᰞគ仙廽㸆瀭拴ၗ䆏㉾ᄸ䎖ᜊ෪䯉垐潰滹孇㧍渨㳗啯⣾㘧⎐㮌ḁ槓᝛⾳Ỡߺ灥猫劗沐䛾⋟ª㜊䘕毻㝥『忳㷊矬Ὓ䭗َ᝿姝㖙朆䘋毟垒俤嵊㸦礽桻廇㇎䖌⛝੘༚朐㮤㝫㝀̰䛧؍昀㒗斎᣿叞ᙒȻⷿᢢ㠁݇帻㹄疒᲻䧗ଏ囿䷝垙㜇ᷳ殲矼滫忝㳎牉竛絷暎潿灧䪝ᄳ淢小㝒❥怃婲犒Ꮫ汗漏㾍ᱝ䶚杮㸕氐䞱僱庯㩩漝簽潨ᠡ䆡ଧ䞞澚㷡毰㭠ἀ 磃㚕禛敗㣎㗿࿛嶕ᄈ巶篤࿟」序㤆納紧巗兏滼ᕘங㼘㗯宻砃』帴猎睖愫絃㭗ၟ₝⊑䤛緥Ϛ㰔ῖ嶘䋴זἫ綷䡧ᱜ嫻㦗攃旬O᝞⺃稙㥴࠵檝灷⫮堣撧֔弛ᷪ篓㞙溗嶅㻧ּ测煀೏ᕽ୧䄜⌔巳ᐆ杛惐ȵ㽊禵祋溯࿏≢炙玚朋ϵ㮼ཧ湐䀀紨爍梧玗朐ቾᰬ䘬᜔䏢䯻砂渣屺䀄᰹罈⷇ᢰ亽䠢㪐ʵ槹2⁮ᅝᱥ䖜絾紘ኰî嶌瑦劓ഖ秦⟈杁俴⇦㡬絨ᮓ䖈峮嶌磾暒ᰬ叱ဣ枥個ᴞ㪑ಙ滇緣ھ㕜㝟唛ⴈ眖Ვ柍乺㺔笌熈ਨ⏐梾↬࢟ᾕ爓␨ৗ毝湼Ḑ笋㑝楻䬯羦獜⟚爫性◽䮳Ꭲ䛧ό绚碎章₯住幾糘嶟猒␓҉桁⾄㽉䝊Ã瓐ắ㘏䳽咜筘↌揮䠖㠯Ṵ㱻㿚矨ⓧ䱨瘀ᕿ⋸夑稊揭宽睇渽廵㬚玃瞛樗܏Ꮍᯟ榘圛㨤䯇核ຘΩฑ綝翧礯এ暽嵁ԝ㔔琝氛➉䉦㿓厔缳械≯潯㺾猧窑紃ᐈ➪ࠥᾷᲀϩ盘ᭇ粇戡িʦ⚚⨈盾㎪例䂘潴翼繹揇䡷⏮ዝ窚䬞ᘗ口㐞俽Ὼ㸔窌綮ᯓ僯⢿掠Ã缭礡娆偤㬭ḥỘ籁磽洷煈౾歠ᇢޜ缑ؕᖽ伱溱㶟㤾瓓烑䏏疏溏猠◙娕䬟懏⽤佲๏㹖磃琇籷澾⡞↛℔爏Й㯝཮濺尸篎眫濋箯❾᪽䶜封㘊们灌⾓枝尤耖祕硇媇≾䈣糘䔐甏姬⟪⾸2㶚㤵睫懨͏孠䳝㊝㌓ᲂ䈧ា⾁俙㼒竔ʹ涐ᣏ朰妼䖙暘ᘋ圍⟂朰⼺㳪缢睋斓嶇焠ᶽ㪞䬛樜׺堖㪣ᾛᾲ笼犻捗珀⳿ᣟ㡴库儹ቘ矷₫䇀弇ᰀɒേ䀠५㻓ゲ䏲Ƿപগ甏௾偀Ü㴦䲆氖緎叏濂㰚繦籣熇拧㑫䂟ペⸯ䪅ᷯߢ៰㼈∗徒璓瑧厡焾Ž˜崓ሌᘑࡸཁ彡㹜缙ഓ畋刀派䃝⫟够刜ఒࠌ㣦Ừ嶈簥礈ᠷ樯㹏対巛夔刊ఁ篆㟮„岺缹磽憇䩏䜎ㆽ⿛朖∝工ީ㈘帨₶穜ำ琗奏浾⺼殘窟⸙扃㟽ロ弣᷽څ綳涷垏⹾䕝ध眐ᘝᨙ➱濣廊㾾缵碙牷喇楾皞斘㨟ᘑ㰂垭澋乵㿎紌绋殗烯敞ν潙庙㈷㰟᮱ ჆㵫㤮猁瓣䰿嵎ṟߝ砣༔׌⿤ῼ㙐Ṅ竘笧殇嵛ೞ禡㌞㿐㨂䠪ླ侅幄㺁磁֓术淯惿睜च紐欘䟰௷伬㿬㱱紃疕汗笗ι⦥纝መ搋ᘅ䠝矯⼳㺀礋綣慗甿㞏粟Ԙ⌔ᐈถ向ႂ㻑䱩篞瞫磗嗇祟旞ᔚ欟洎削俚潩ὔ组缔狻桓宏ヮڟ⍘ᔛ渘叿ឡ濁矬织᳓穋曯纇❟૟枚㔑ⴃ簋俉漾㹻Ṏ缓狛滄᾿州rᖣ䖓䨍篹篹彳亇ἅ䐝獣砑嶻㳟Ư櫠ⴜ戜ߡ淔㽹㹀寴䆒箩缻砯涿倢䧘⾑吹ࠐ䠃侂ᾩ㲁窱疧粈㗯礿㖞㹥ܓ؉埦䠞徍㺦经㢋璣磋濯穞Ü稙̜ᰍ䠍㯑徑忁㽦緑矧瘿䘗ӟ⩀ⓘᐜ尓䙘䏟䞁䂑㹩罻火湯塯淟ⓟ䈙⨗ਖ尕᠕ῩἝ᷄粅纗罇旿໿泟⼙眜㐄吊㏗忢廌紮粽羇瓓矿㛯ⵝ缘甐ࠇ台 漣ẛ’篻焗䱴᥈⋮۞ἢᬑ尫䐤縅惼Ŕↀٯ璥损熀森瀢㐙䐟؂⌔h彨罆ᰡ翕癯痫晟᝿夞䃐ᐞ戗剃摧䤆䅍΅縕硸槟䮟㜯᧼⧟嘕氀、㯨濌㺁㱢糃缻旻擟᜾ଞ厚ඛ丏ഊ濠佥廂糬继槿曍箧松䦜翝Ɔ怕怖ᏺ⟟ᄀƏ܁玷老慇䐟䠜䣛崖栏忨羺ᾛ濍岭窻燧穿眿凞吞జ⌛‒瓤寅࣫繿幃㠿窇墡祋禃碂㨶ᮿ笠ѡ㏤碰͢⎩ǥ礚禡姂⣠ܟ嫅稓ė秠竿竫秱㨯禯硫祀祫窢箯秿筭筯稩窡秣箦㩬碰箂砺㦘䃺І磶㫎㰘碧簆磺㣿㩰䎭ɦ䐘窵㥰䏮㣿㢬穪?㩘簘穤磿㮿禪簘箿硠Đ֘䆥ϚɪŨшנňۨ؜ఘ穈٪穢㰘祚ŷᰘ箐˨ߨܔ䏚¸ࠆ笩᪸ݨ䂈ݸժᬄጨԉ㮋种磉㯔ቺ㪤篁硶祉祧竤秎Ų秵{笽箉竖移竦㥽窤ش礒秽窹秛祝笎㩴禛磪窝磙禶㥙秮磄Րי禧筊秎箄ڎ硧笻砷税硂箘碷祟㰞窉㥍壀נݲ䉁篥秆禡箠݀۶章׀ܶᮐȽ姡Ǘ祀Մ炔أ妔ݟ威秵簏㨱竳㬀ޭ筸简گ硬Ҩ٭篑篫窟礯㧯竽Ðࠆ穻簆移Ǳᰘ礶ƠȨ䃅㰘确㰆笈߹ƨ׼㭘ُ窪᨟窷碉㦴䍲娔Ӧ㢠єֱ֠槂⯼߈䌶ᮿ竤㩴䉀ؙ宨抜ڼ㧤㨬ݿ筥㢬ࠓ笝㢏㣬՟篬џ穛㣫礑磦篷㬴Э㡅筌܂竘ࠟ秺稗㠿禜ٜӍ㭜Ծᢃ㮂Т׊΁㧰䅰䎔ܜࠈ䋰䅠βص祳碨窵竺㮼磼᩵箁秨笁笢ٱ窬ޱ篈磕碫篜篥ŠĈĴ㧺㩈愰䄺࣑础祬߿礫窸竕篜穪֢筢يܰݪڰٌѰԣ㪩磰ӫবІ竊᪙І篪ᬐࠆ稭磿㡦㤸נ䃿㩮磿㮝窐ۭ䉐Ґ޼ض穼״䉡М秷䏮㣴䄂Ĳ:ט㯪ᦺƒ㡸础䍷宐Ǡ䄇ǖ䈊ԤᯤǊ᯶㥺։ᢦ↌௠eȚƏ婛³壩ͤ䃨ͧ娋窍砻碲秥䎘ݶ窻秉礽秞㥖筻禽笉硽禤ћ稹磽磛篽禹礪磝禮秤ߝ答筄ܛ竮砧硎簝礙竎窧祊簄ڊ穚㠥碦ޚ̥窮㦬穰ފ޾㬿¾秺㨶ӅŞ㧫姽ϖ秾㰄䉮ᡖVդү₂۰祍孲۲ڼ䊡簂ԁ宨挾ݗ寙導䂾䀵礜ۿ宨拾ࠅ硴㤢ۓ碢ؓ簗箢ެצ簀ܑ磢֑穘篢׫穂֥秭窊ѩ㩍笊㰒壌֘䍮秸׻媠䈈惿㨊ʛ尘秴㡙專Ԋƌ֘䌸ׇ簊ݞ秠ɘ՗И箢䐆碽硨ٸ˙䍡h֚㣁Ӳ磿㫤稨ޮ࠘稊β窐ߑԸ՚֘䃤ݺ޶㫺ࠑݚҗ㨴燘ز禍砶ؖ㨴ࠍ碶ؽ竲箶։究ԉ硰䈉碎܄祛竦㫽碹簒竤Ӗݔ竝篖ޛ篞禝礖ܝ稖ԧ砮ڙ笄ܮڣ破֮է篡Ѷ㯧穇窥秘穗㥡ִݰ禷穴Ә㭞߃笂է㦏竚秂⬙؃篙嬾䅯㦶ᣯ㰜ᮥ߯㨦穳稼筳竁箩߳硼竒Փ筵穚ʒӬޒՑ磅㭕礐寪ޱ笓筈禞֬Ը窵㧪ࠒԵ֫穟稞тӊעߟ硌Ղ֟砹㫮ѥ礊Ӎ竌޺Ӯ᪱ܦ㪐؄窐ԇ簆硑ڼޡƨӱ࠘祑֑Ҿ㣐ة܁ޑָٍݮ䁚я磿㦺࠘祰䅠Ʈ(惚ҩ܆Ҙ׳禘թޣ=箻禶ӄ笤ۻ窒竉і϶ݛ税ۛ種篛竖ݹ砹Մܖ؛筙窶㪄ࠖң稣礝砣笼ҽ٣祮цÙں硂秮ݬ砠Ս壥ݽ㭷稥۷箨揣ࠟ㭨䃠Ψ䄒ɲĈq͎Ϲ^ڌ㣙媃ղăѲȃӠ禅ߓ筪ѢܞҰӟ礰ٕݟ筕݂֡׆筌ߩ㧰ܔ䄊éļոઉݑҀ͞稸֘䏬ᯙࠆ篤䃷䮭ȋ䏨㭨ױѭғӼ㦼תᯟ娦䄦ࡨ֋猒˲㧾禒,㣭؎㧭ۭэݐ؄᭍ިxۺ޻ԩթ磗⥼޴݃箷禳嬳ރ܃٢㪾ڠӷ祔н奛ڳݛ㢦ᯙ套硥پᢳ箤ᠧۥۢ᪅ߞֵ֢֒ۦ礰׵ҡѕן祓ڡۙޡӂۗ㦸ҭп礣娑ػՍ؇؛㪼ӑƢ䋣ᦢ㤷Ӏ˨㡩塼ҩоӃ祍媧ҟ㯬㩅篁㮏箨恗׃ޣ̐rٞࠈ䂮Ɨמև㬬ڞ׿磳ק׳ۧܭ穓݊ؓ㫇ۓޟ磡ѐӿ㢆䇫֘䐓ڍݠǏ۴㦠䁜ՏԒȆŀद᩸ۍխ֣硨ܷ砱ј؁㰘筊䌲䃺ŎŢ䏍ށںܦࠈ֋硣孊䆇嬊碭Ѿέŀ࠯㧟ܔ䉠ǡƢ䌬㰆秂܈嫻ڙӼѵ奍娗ڞ婃ӗԥܟ㦗ѡヱᥖȧԣᬧࠜᯀ䜃㦧֫बӿ窢ڵз㡦稀ޯС՝㥯ٯ筓ۯەӗ㣡ыݨ䎨࠘礹䂜㰘笑؋ࠆ秺ܩѫॠ䟡㦙ۼՍ嬀䙚稂қӜՄ炨䒚禘䀾ǰ䀾ö䊀䒗᧡箤᫨䕠Ϩ䜁㰀䗬䈰䒞ҵүԞ֯׊߳ٯՇݯӮً秓҇ݐ䓑֘䃬䂷ࠐ׌ٸş墐䖲䄎㫐䙠ϐ䔑މӿ㯲:ܿ碐䓀Ð䝻ؖА䗆ب䛠䓘㫈䟈䚨䐥Հ䝃ࠈ䉤䓊䁗筨䎿箐䀳ؽ㣄䔬ᢀࠁ笰䘈䖰䙢ߧۢ礯硘秬Ӱ䓇٣ׯڣ㢭墘䐘硺֘䊭סࠕ֭Լ֎㯫ٸحջܟ竷ћ݁㠿竄䠙ً㮾Ջ媔䊄䒜п硾㬏ᮗسࠈ䎿硬䓳ᠯܗ笄䝳ࠈ䞫硰䙇ԡՕ޴䐩秇єٰ֫ߓސ䔺ܕԻӪ᧭ܻܔ䆱ڐ֊Ɋ䍘䛘䑣妆㬇ࠋһзӆ䄁ܔ䋸ѿ̱݊Р䝄䔟Ҡ䟥夜䞞̠䚠䑅專؍㭺؊ą᫨㮐ª䋺٢䖠͢䛢䚔䛘нڶ硉礻秹ֻؘܶ砤ѽջ窽祉ڄ硤ޤӽѝؖ箉ݝߖқ簉؆㨹֖Ӯ秄ܖܝ޹ࠝېࠛ筹ޣƣ窂䘓ʣ۲㭣硣ތ䟣祍秅䇮㫅婎㨥确碐У׽ˍՖݝ税㢖ٙ硊䖾㬾祾㨬ሒ䚣ў㣎ޣ͞㫇᧲禞㯄礋ϲ䚞祾篶㪛᭜㨬᧞範١㧲⊺䝏ᬞ移֤䞰删ԒɪǬ䒃禾ި䐲Մ独䑎٬䠏竚䕡˱ᥬ䒄䞬䞀ᡳ٧ޅݧڰ䑯۵׌䜴䛬ѯ砰ҟ磕Ռٸ䝏᣿㨫理私ח㧿㥍޼䛼ᯭࠇ՜䜔䊐䖘䇸䉐ۨآ䒜䝺ߧ筷ؐ䞔䞙ރ猚䜦䟴֨䕃ڛڡ㋖䑦䟅箿ҿ篗笩头㢇㡳硧د԰䜯݌䠄䛳ظ䗦䛢Ҹ䖴䝆磓߰䗋祐䜲̆䋐䚶䁉ᮌ׾ǀŴ㩸ҥ㧸ࠃǏ燸߬᥹㰆祬ᮭסއ᣿㮈ޱІ秾䘾䑞䗈٪̐Ř䒼䞐䚻ߏǀB䑙ӿ㡮㩫؊r䇸՚㨡䜡䞱ޮ÷䬮䑡䒠䞊ߍרڜ䔱տژ䗼䐠硜䖐䐩Ӝ䑱ڱҔ䙔䓴䜁֠Ϟ䖶䗵㰈ӟߴ䕘؆䑖䓻Ֆ䔨䓘㮴㨯㪚䚖䑨䚡㏱䜶ᩎɈ䝈孈䒹㡅ʈ䒲㥦䕳ܡԀݮ䐸䘩䝬۟碌䝇Վ䗰䟆䓡Ԃࠞ䔨㫑׀Ű䄊ɪϩ᧸Ԡ䖷֘䁌ᢡ䞮ùņ᣿㤚㥹㫻奉䓾䝔䛱ܴ祭ݠĈ۔䑍Ӝ䔐䟼䜑夠礞䒄㰈۴箐Ѿ䓹Ë¼۴㦍ܩᬫە᪻ې׍ܐ䝱䝼ӭ㦉㤑䑃ّ䛤䖖䙾٥䒗Ԋ㯻Èஜ䒦䜐祙Ħ᧏烅䑌䚀Ռ䚩䟿磊ش䖩䑓ю䓆䛰䑴䓎䚕ިŀऀ㤄⋴䔦ᤱֶ简⎌ހʋ煄䎎䓨䔏ļ䚋媱؇笭޺ߵ䚠䓙簘節ı䔶䗹䜶䟘䊻Բ䐫ҭӏەᨱ䙸؇筹䕍䘊ĈՔ䜁߶䝺ݶ䚺с䜥䔤䕀¤䑂㭥箃牅䒅䛖ƅ䒏筗Թ㫗ࠈ䆽䠄㣉䕄䗚ǹƙĳ礋㥥ضᨃ۝䐦箧ވ䕧Ұ䔩䗮䜷㡆䖯筰䚵䖌䙰ө䙪᪢㥾䓝塉䘌䂈டܴ㧀̨·宦䖭䐡øù䓂ᣝ䗸܍؋׸Ք秸޶䙋Ҡ䖝䟔䜟害䐫٫ٸҚó䐭ܟ尃䓸䙡䙹䈨٭ߴ䟭䕸䒠䒃ن㨕Ոԓ䑹䑣夠䓷䯲̓䑶䜕䐆祴㡕䓵䘸㦐Шې䕛ڞ䘶䕪׵䘯婺˞䞠䔋篂֥䝫㥍妝䜱㪟㭽䝅箨搋䝨䘠䖲㫅䘪᪋㠻媮䘝䝦䐣䘸礣䕦稅䘰ܸ䑩䚸䓭箸䓍㨌䑻䐼䚐՞䓿㢰ƑǸՅ˒䐎䘨ޱɞϦ㥓䜔䌊Ľ嫨㰊㠼ܶǆ䟜䙇䟕䚳䔼ڿؓ䠆碳䘷н䙀ʩࠋ窘ԍ箒䑲磩޽שٽىҤڲ䛶ݷ婛硤ࠓת䙲䜉фם秲䚝ҹ߮筒䟞笧禙稄ӹڮն稓Yڒ笕䖻焴ݎ䝻䙃穚䓠䝚䘗㡻䟖䓤䓽䝀䞖䑻䞑姘䧌㬳竇㰜ᠡࢮ䗥ҙ塅ђ۳禵磅Ӓݮ筓碒ࠑ䖀ة䚓稒ֱ笅ܵ܇㡛䓪ܕ笫祟䘭磵ٛ㨵䕆穆䛊ӛ䛆䝎䕣䞣㫺ޱܰ䌦¸秌ݜ䄞§䘋䊑͠␹䝡䞺޾䉺ʙÊǹǸߚ礒Ǹ֐䭽䏍ֱ䙝它䝨䍭۹䚶䕭䓜䠇䘖Щ݋䑠䙼ӱ䞤䗭㮏䐬䚏磥䝑䓙壐➂㭮㬪䐮䔔ޖ䔐❖㰌篲ӳ私秳筒ݚ䅵篒ӵ箮䔈䛟䒓筅㥛䜯竮䙰䑭筆䠞թ䞵䟭穡ب⛎䚋䓘Զ竂䝅ܽ޷䝩ނ䚶ݷ䠂䒪祶݉Ӷݣ穦㯉٤޲䑝礮筲䗖۲䒝ڹ֝ݺ䝶㣊篙硹Уߒ䔣֒䚯䑪䚕簒䖸䔈⑃篮ԨǊ䒨傊䘮㢽㠥竎ѳ媬ᐊ䔸択㬮䉐♏䝁㬈⛐┻䛽䒬䘄⛰㢕ؐ♲ڔ䇡䐨笵穅ּْ硵祿䒅׻䐩䚷㭜砵䒣䙢֣䒈⓯ֈ②ޥ竉ɵ䗎䟰♰碍稽޿䒸⚤▸⟚㫩і篩ҽ筸☲䓉߻穗䟽҉ٖӤח䑹稉ߘ♪䒝算䙒䚹ؗ䠘⛒䘯䒒䜣ڸ❡ㅣ碥穤☔┘竊䚾穉箊䜦䇎ޖ硗䞚Ǝտ壜╘✖䆄┋䒽䛓剴♀䗏䗤䑴⒕ѡ㋇窠穥ހ䚝䔐ĝ䖫व礨窿䖨➿䑨❨篅ݨ▮䙌䙮䟿䙈⛈♬Ԡ╈⒴䟈⟵ޔ☪䑵䝋穗㮢␬⠈╱䖺㢬◂䘻稶ҽܘլ╷䓬⓷䐲䗷䚜⒲䚜ⓗ䟌♝篗䚮秝Ҙ✌▘┗䒄ؘ┯䘤⛊砤▼⑬⟎ƺ䗎㩺䗽Ş䚒祪砪䙰ٲ⑊ʪ䑎㤾㡖Ş䝺篯䞥䘋䓢⠄♔Ґ⠈䉲␦䕱ߦ㦻玾䖴┗Ҭ䐿磺⠎䉿笨Ⓙ䚨❅ӂ♓窥㯂╔◿䓔│◔Ⓢ⟌䚴䞣䚈⚲⚠◩㨥䝭䜿ޫ䠙䐷䖔䜜Ⓩ竓县筚◺◛՜֚䑾Ӭ䕚♡ξ䗀䜦䏜ߺ❬䝱ᨶ␬մ⑂⒚⠆ѿ䙨◒Ӽ碂┅䖂␦┸䟦䜦␠⚔✲❼┌䞛䖊ҕ݌ٴ䅭ࠆ稫䜱᮫؇硡䜿ɫ䞩ŝ孂䙠䔸❶➬⟑ڽٷ䜂䙸⟲竷䝽֒◶٘✒⑲䠒⚌⒗䟝Ҫ✹ࠌ✗䑪⒒䗒䝪⠝۪♎✒䜮㥼⚛䑩㧮׼╎ڤⓄ▓尉種㯜▇笎є愜☺✋䓘㯷䄶⒆⒖䟐➚䚡ㄡ▔Օ婲✶☽㪫䒺◲ߚ╅ݶ▚◅Ԛ⟶☚✅䝖␲╊َ䟖⒵䖔▖♴䝂礣㪊ⓡ壡⛐䟞ʇ䝮䄶⟁ߕ䎙䟜䓶䜰&Οݑ➱ߓ䖇䖆䕎Ͳ☍ؐ䗮⚷䒂䗪❒⠘ޠȤ۬╽ݶܲ䖎❗䗌✎⛘⛝لԾⓄޘ╒䖾␯䕹ܤ⛹ת♲⛊Ⓞ׆šʽ砹⟊⚱Ⓔ▊⚚ܕ塁⑨倹␺❠䔺ⓘ㯡⠁ӏ䘬䖆✬䙀Y⒗އ祯䛡═㩯䕁㧚❴♂⚚⟴╨⒁♳ࠚ⛈稦␠☟䛛䙟碖⑇Ҳ♣䜰稛䞕ԕ䠇禆䔂䖹䒿дڐׇ䝮䌁䘠䚓䓆䁳᭱♈慄䊍穑܅╎♑׌禢䐅⚰⓵⓭䒿ސ͢⋣䝄䕱ְ⓼㢑◕❱׎䖠ű՗䝺ЦŴ㨢䟚ĭ⚢䜁٪ƽ䞢䓐٭⟅䝭⑶䗑➺Ӣ♪ʏԃ䗇磕┺ݍ␾ͥΘ䗹Õ嫋䒘䘠䑱䖓ؤ䜔䃿ۺĺӹ簘笊ø㤸ٍ䞺ޮ碍⑝➹竨㩍⛴䙝➁䟧壝➍☢䟠Ǎ䓚䃲☽䠑♮䅠ˤ̘z䄬᪙⚰Ɗ⟂䚠Ǆ祣ⓨ7焽寨㧠婺䊇穃▋獃␴㧃✭ѯ䗅☎⒦㬙╰ߖղ箸╘䉤箼⓲秒⚒⒞➣ӣڂӘ㥣⚺┬䔙⠇禢⓹範䙢᤮簙♶❁⟁竁⑔✚▥▁⑥ⓖ✟䟔➩䚦☱⑞➰߇ӡݰ⑴穜䚞䓜䔏ױ➳ࠍ䜟笣▬▷䔩▽ӎ❳◎⒒⒎⛳◉ө♝ۗ䐳⟤ت♉⚖،❔礘◔硊穪⑾✣箧碯䔎篳☾Ә㤮稢✻䑺➾秀䓢䔏䟝䕢◂⫨ۢ䑶⒵禿䕒ܥ◶ⓓ竨⠝䑈▫✣䗖⚣䐱⚖⓫➖╴䓡ࠉ⒵⑲>䕶㧸֍䚱۱⟴䖋炌߱⠊ޑ┅⠁䑼䗵⚖穳䐢䅵˭䝳䟧秸ں᧝⟴䗾ÑⓁբ䞧◸Ԭ☑⛩稆Щ♒➼✩│䚩☂䘻⟬⓳⛽ј▻❘❖ࠎ❻⚗䚘✾⟻⛉╛➾Ⓖ⚉⟛➮չ◜╱▒㪈䇗☊☷◛稺硙ס㪤䑏䘡穝琗❓ⓙ♢᩟➐⠋牜㧱᪓╻䞮Ϛ╁祁⛴➵硓私❿䓨⚂✈䞀۔╥⑫✵䟛䙎䑅▛䗕ԣ㤞ŚŲ➠⠞䓇䞵▁ܵ➇䞅⚅☁䔑✭䛶碸ͅ㫤͉䘣┷䖋⛣♩ޯ☋╯⛎⑶Ի♩⟷䟸⑗♏❤שⓝ֌┪┌⛻⚪Ⓘ➪➏⟉┮؏➎砥笹⑩㣀撙Ш䗿♃㤟☟╙◐┢⛥䓬䟨晇焍㤟⟒䌴禟⚁㪈摲ǽ礓╧╂ⓧ✠昫⚥⛿䒫⛱㥠枰䛇⒔⟇⟥┱⑵䝅⚓ߵ☀杓䛕⛸➫Ҿµ☯⚥䠞☜❤犋琋熈敟║䞡☜؈斗ǋ嬎℈栜ᧇ嫢◬䏢┸攥⚸撥⟧➠柨♠晥⓸栂✂╆䗌䑀擯祀晨擪㫎䖀À­▮ƪ㨺ݺܲ䊋箐䝲䏦⚵⛇䛷⓸҇䓡䜀暊磷⑳䘰昷䜷䒯┽ԋ♎⑯⑸␻♐曯✻⟯◐擐攎ⓘ▐搾✪☐撏┝窾┨搤ⓛ♪❾➨晘敨旯䛹␡➃珤暤斡➆⚔䄼枑娇管䞙☋㩼擎ȿ䞧Մ擴❧◴⛄旧⓿䑇⟻䕇━╢؁◇◠斦☴曫✌䜖⠔⟓҇ᣐޢ朁ѳÐݢ柘曳䛔旐撋Ⓜ䜯⚬❰摳✋❎⟰斬摉Ր暘擐枒┹箻☒⟩➐擻╮筌柒䛌斄ԏ⒉⓪⒤⓾♄⑄➣٘敞⒔቎ٜ֘✊䟎Ռ◜➮☲朞⓿✽䝆❤爝╼撡⛏䘛▷᫼未䗀䟰䅹㬧■稏䘶ᨉ䁊栟␥╶⠓⛧◂➸撜杔⚫➜来❇╰䟸曢稢文⒱♞☖⒭婢斸ۺ曼᫢斸ٚ晳扟Ԁ村йⓗ✇䑓䜔暋Ⓜ柲⑩߂本旰敳⒉箩⟎❐暎❌➎⛩◬敲䑉●╉➖Ш攝׉⟌朏◲斉⑒攥祒杗壒杺旒旤❎߆֒晦朒枎ޒ曌☎Տ䎄⟿⑺䋊普㬼杈枺❱ᯪ摖摡ㅗ礏ۤ撗穜䄏٧╜朸擜曅ָ柄晖①枂✺杈✄撦┲⑘暇✱○硂斅姎䞺礋玆秜䝄䠚̑将穜䇴䙣㢥䜤䓶杲墖朡☻䖺➤栈䌾敡⟙奅͚ǹʄźÕ妖旂⣾昃߾斐稖春Ⓛ➊柁⒮攄䕖␺昄攜斦⠁⠜杫▰Ѻ旋磌稑ܿɴ攒̻牐״晨㡔旝宀敇䒐篅䔤摲Ę斋䙠䘾敍壞旾摞柬筥䕖枾於本㨱斍䇋妃䙻䞤᫸Ǝ㢞暊枨➞暠摖☞斮极☡攺果日►晘晦☘篧婃壻砹䜿➚暚斘䈒䊁ٱ䜑☘栌搤晝珱晖敪晀ŉ攘㥯孼枤ᦰ㩁⒊易❑曜攊朞支ґ搡攦╮撡敫⒇➡柮晵䔊ǎ䘞䁩摼䙵␭⠘稳䎢䊾䔊㦸˦♆⠘撪晝玉摪杙▤暼晀ư㰃秌竱栜ᤌ篊朓☠擶⛂┞柜撄暕禜斑擠旛䙹曮杹敘擡妛ᠢ䌮❮䉵✘搾敆⛣Ә㭥晈搴⟏䞨捥极㫿煷ᥞ敄煠┞䓥杄斞搹晅斠暮暄枮昺柅曥⚺撿㮺擹染ݚ枨ü䘄᦭柚m攙柩昙摺䍕摀䒱擉晍朶ᮥ؄⚉来Ѳƫԉ曥杜攠攮旄故枕擅斄摮昂⚌䝮搴树朔⑂簌䒆䑂朎昵摂擙撓䐵晩Ղ曮☚朸┬搿⒬杬⚦柒⑬摦撻◽ݦ攲暐旦暲摆敌杉▪Ⓠ旌朼⛲敾⟲搿⛾✈䏾➅栌䚛◷߹➍撍春效擉柍摃祕塲ǡ䙕暡㌾䉴☸栖擄昽旜斕柑攕暑方晽摹擮昑旮斲⟕ڢ摝斕䒵♕◡߷⑔䚑⓮⛚ޝ柮✝攘ܦ斩┣昺䒣敬敗䓬擦杏⟪䑌朐枲旣杆朘♃杖㢌暼⛃敧篃摤➓杣؁昃柆㪴☳敵朢◙➳暢⟙塋牥昶᭛束妥řᦥ姄₸Ơ䋳ᬒ壯ᬹ嬳Ƹ塚͛柖᭵Í㐂ᥛ失秏挧᪵摓♥᧛杵栈䍛杤敛壛杞擯媉ᨻ嬦Àɏ©斠ƛ摲䄛昏ᫍᥫ䓆ߡ㠱栿᪉ᰛ效䁪᥏嬙ᡬŴ灻晥᭷攉᭖曉暇摯㣪㥃婳擵攗摱宷擠ˆآ⠱梮/摙̇曵ɱ寃ᦤ䃗曜ᡯ敇暔䎯昒㡓寙姡ə☗栈䂏摄摾祯搣É㢤䇯旧斛♥ᤏ柗斱晀ο摡㊠ʍ昶᫿敡宂⠧攉䧸㦖Ѐ㡏䚶㩥ᡟ旻暠a㍨䇿旂Ⱏ摶╥˒䌄䁥̪ܲ䐊Β媨ï旑檰祏᧸㫏ᦟ宰ǊᏓᢸ歒䯀᫥૫殧橰᪠ጽ愋䎀媝姬ਾ䋙嫂ᨆ㡀᪥棞タ斞㏲㫝ᣀᘴ⓴䈟栟斏暔䅨匍撠ᐢ䎀Πᒀ㥠ᑯᣠᛜ䎮Ű䏤Ʋ㣶䈛旃᧠᝿㡀ᔵ奀᝖᦯䅨冧晥橨ᢛ梶ࡳ䰜塚‰ាhİ់炰ᖄ㨑妰ᖕ塰ᜲ夃斕᫰៱᮰Ġᗻ敨偡〠³吅ኑ氷堵丒㠶⓸‶緹䒹棚е怣з䚠㼢冺夊㈸䗙ឹⴧ弹স嬸䀡水ᐴ⨸ᆩ⛡师峡叹桡匣䤦⿫䔩灣䞀水䬱昫偻弢㢋娺灛⁩Ⰹև懙᱙䰵㒺ᰵ᠆အ水⃐ ،ୠ妊઼ୠ૘઀ü஘ଌ䰤੐¤੤ଜ୮䶋琋犢੥䉪ूƿೢ૧憊఍ᴇಪછ屪୅ᴈ਺੊ஊઙ඙౸થඥഭ泮挶䂼Ԣ䂀泠Ŀ×Შ䷄⁢ଫ抯猿崆犼Ჲ₄ƍ巬ફసફಶஶ஗拘挫൶ੈ汖ુ⁜୅ඖఖଦௗłƮஇ獮઄㍴䱎૎૔䱾எ଎௼泰¾汶ுੈ浅഼䂿氷䲷䴼䂼ⓃȮఅ擈䊝Ϟ洯爡ரଁ૕椱௵෧ᅕಬᇽബ燵祝೼ᄍȝą䲟䵠ࡼᄱ૑叓祭඗⃊懄؄XⵯᑂȈ౼䃩ᡩΨ㇕Ǖ稕DȄ䱄Ó䵪⸓䶂$ⱈ⵵惀㳀䂰岶咙௝ೂㅽ൩燿䂏收䁮㗋Ⴅ௩䵥ஜ䷥૰቏⃅અ૨ⴅ଀䁨Ƅ汖㒡ѵ୑⃆஍㳨⢮泚浂䴁ਸଁ੻䳦䱣厵㋱ᖻ䳴攭浕峝ũ®䴀Ø愌䈜඲ÙᲚ䳬䇖ଉ䴳ಃଛă୅ಛŃⅬ淄⃀Ũ䅊Ŧ௷䱴㑀㑬੡ᔣ੽ୢ㤝੏牢獫ீʖ䐠લ㡮ֿ浅೩₞ӿ౦ੌㇱ૊஋猡ஏ却䱰Œ汇Ꮼ஋੊੉׼淸$v੧ఁઔ搻୍碻੿౻ଘ»੪淈૚䲛ர℈௧ਸ௧ீʒၶਣₖ᱄䵔å:䰻琌䂿ෳ஼₾⁆Ö䄇੯ઓયw͗姃浏䇯ା⁄෷ᕐઌ攏璐௔ඐఖ৒௭砣‵祵礻2䁄Ȁƾ⃯䇏Ƚ⋮੩混䄈஗ਸ஗ூ㋝ȓ友ୠ墖̤㴗શ ય଑ᓃ˖䇿獴䳀¼ⅻ犼䱐䨸௰䰓剀夒牓ᱶை䪍抯搝猯઀沩୊䴖⇱ஏ਽Ĉ䫵ࢩੌ槵ૡ凩੶ㅉઊ惊悉ଯǟ䲤ׯ儹੓Ź⃷硄Źધ灙੘憵ங௯Ⱕ௯儕਷䀭੐Č­୯䁄ŭஅஂȅ્વઊ㔍ୟ疘祩ଟŏ旕ਹ॔䩥૥੅੭ଣ䳭ତⱬ䬵੪崱㑌䮫䷒቗䆨䭢㧘䨸௘䮌ବ䴾୯紫ಌ૬䲯扤屘ஒ⇀ઢ䅎˟ƩᐽÂ䮡㧟惰௏璴੣瓵儈⓴ଊ恔૝Ô௬涨୪慨੢冐⣻䆾䷅ԋĉ〸䳿㵂䷪଍狲䮫ೂ䫢䯝ા૱ᓺ䭔ㄭ涂䮼ం䬘ଲ䩤䎲䪬敲䫲䃂ଋ璏瑈ᕴପⷴએℨ੪䪔૪䬔ਤ届䭳ᣊ䪚䶫率ㄛ⁸䷬઺䩴㍚⇚䮫්௺䪵㍚䪲㡮䪚䭧⌚䪺ળઔⲲ䮰੺䩆䭰೿੨ౡ⒆䯯刐ఆ䭔௔஗↔૞ᰬ୊䮐絖䩷Ɗ䩬爊䮨䅂丆଍獎䮮䬂䴊௤の䯂䯣䊎䩼ਲ䭼ɦ䮩䲾䭗奒䮢哛瘒ᑞ䬐ଆ䪊怶䭅Ū䭉⇪䫱෶䮡䪌䵡䯖䫂上৬ு䨮䬰±䰂䳜†,浱唪浰ᳪ࣫穀峪㳪糫֝掼乬樌墓僲㗒䢽庡˫㳪斫⹳㋪糪ၹ甠映映䩍䭀ᾂ梴⫪櫫ᡁฒ堓池䮍嫫搼眒䛫䫪ᒭ嗴᫫⇲䥙撬䒠䵭䠡ძⴈ㛫㖌⳪㛪曫䤡ং屠倡ᆪᛪ䡁杫⁹播滪乡ừ廪†盫䀠໫兘ǪỪ癠⇪殍ʬ凪䇪㇫䖬Ǫ㊼ᠡ廫偭ᛪ㺫囫⤡䤡⧪⇪懪ᇫ྘⧪粼槫䛪⻪㧪秫䧪㧪⼁槫捭᧪绫扐Ǫ㗫㛪竫懫۫嗪㩱㇪㼬⛪ᷫ䆱ᆪ滪⾢㠼䧪㻫᫫姫䤡ϫ䆭秫ⷫתᛀ䷫Ƭ䏪廪旪Ḓ珪暭Ꮻ䧪冭櫫㻪ᅪ嫪ᯫ㫪㩫皡᫁۫㯪抄瓌ᔫ皭䖭ኡ夡ඡ畀ᠡɀᡁᯫ⏫⁹៫埫䈠矪ⷫ篫檠㏪㕁俫㠁⿪䉁仪Ḓ㿪㟪濪ၹአ䘠ീᾸ求瀠濪⏪囪俫恋瀡။湃偋翫⇫只䮌恊၊䈍䡊お⟫㿌Ⳬᡋࡋ塊ᡬ⁋溍ъ⡋矫お姫灊ു㡊תᡊࡊᑊ䯫᠓摋⑊幀努࿪灋扐᱊篪㡀ḫ夘㱊硋଍Ⴌ᱊ၹड᱋呋屋濪籊癬ɋ䱊↓扊ၸ䙪ቊ෫穁䩋㱋皠熫夙橊䉊⪓䩊䩊⩋寪䥙無剋ᩊ㩍婋牋⹲♊ၸ兠オ痪寫ς䥙㙋♊䠡ߪ⸽乊K᠓乊⍬Ṋ᧪๋簳扐㈠Ṋ桊Ύ竫➠䮌䅊ⱡᙋႭᅋ曁墼校ً๊ᰂ⹊áአᐠ孀唡ު琠唡ᨠ涪抡ఠ抡àⷂोṊ↓᫽䖬焠⠽ㄠݡॊŋ穁ᕋड啊格ᩊᛁ曪†䘠䒠䴠䒠 ≤䁡曆䁆ᗆ䃹d䂗幤䂹d䀠r≠࠮≠ᶅဠ̠≠岠≠ጠ≠剠≠ 䕂‹⁳₆䪰૳⁚䁂†Uᅀɓᅀ഻ࠠሻ⧀ ᛀ䙋ᴣ╳▔▀冣敭▍χᯒ㮵֊䕥⊛斖᰽奭䂛ᵎぃ琱့ⶳ淉搵㐾瀱ု㩨[物俗ل呕ឱါ熝㡊㧟᱅᷍妇妭⟎劉倣s⑟扯敳斘↷毒㮶ᯘ䡅၌䎨瀾玿䖃祪ᡲ瀹ᕰ㐢呿敨$敥瀱ၜ‼\"咍䐿ᡊ⁜熉偍䐰憤文ⲉ倠啳䑊‭๮敳䧒斆ᩎ‷၅ըW╨〽斔❘䑉ᖙᕢ呼㦘⇒啵၊啺溍ᖎ㶢䦵ᕷ֞䑆啹ᖜゃᖓᖋ䠭かᖛᖍ䁅喏ᖔ=ࡨWᖑᐳ䐿ᖄ敮砷ⷐ啰懈啤␢ⶨ.䀳䧒瀿䡄喕ᐷ䲂敬啶灈㖉停啫䧈㖎ᕲ喎喜゚喔⡢㕩ℸኟᦇ⑎繦䳚⇒ⷞ揉巕涨緃ҝ඲煶㇔奶䶡ᖝⷑㆹ璑羪慵㖆८塌Ὲ㱖䲅慵㢒⩨喨晙篊珃優⦆堢懋偒倳倽Х砹偛ࠥ⦄ᥥ᩹䐿Ꮬ槐汐疉灈疉偎‰倩䀹散偟㕴異疙ᦰࡑࡎ‫›奪疄疀疗搦疓㶡ㆎ燋ᵍ㖉▋䪍㕪
... [48137 more characters cut, run the example to see the whole response]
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
{"type":"hello","clientName":"client-0","versions":{"flowr":"2.17.23","r":"4.5.0","engine":"r-shell"}}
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
{"type":"response-file-analysis","format":"json","id":"1","results":{"parse":{"files":[{"parsed":"[1,1,1,6,7,0,\"expr\",false,\"x <- 1\"],[1,1,1,1,1,3,\"SYMBOL\",true,\"x\"],[1,1,1,1,3,7,\"expr\",false,\"x\"],[1,3,1,4,2,7,\"LEFT_ASSIGN\",true,\"<-\"],[1,6,1,6,4,5,\"NUM_CONST\",true,\"1\"],[1,6,1,6,5,7,\"expr\",false,\"1\"],[2,1,2,5,16,0,\"expr\",false,\"x + 1\"],[2,1,2,1,10,12,\"SYMBOL\",true,\"x\"],[2,1,2,1,12,16,\"expr\",false,\"x\"],[2,3,2,3,11,16,\"'+'\",true,\"+\"],[2,5,2,5,13,14,\"NUM_CONST\",true,\"1\"],[2,5,2,5,14,16,\"expr\",false,\"1\"]","filePath":"/tmp/tmp-5512-ekjZ4zH1S1ax-.R"}],".meta":{}},"normalize":{"ast":{"type":"RProject","files":[{"root":{"type":"RExpressionList","children":[{"type":"RBinaryOp","location":[1,3,1,4],"lhs":{"type":"RSymbol","location":[1,1,1,1],"content":"x","lexeme":"x","info":{"fullRange":[1,1,1,1],"adToks":[],"id":0,"parent":2,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-5512-ekjZ4zH1S1ax-.R"}},"rhs":{"location":[1,6,1,6],"lexeme":"1","info":{"fullRange":[1,6,1,6],"adToks":[],"id":1,"parent":2,"role":"bin-r","index":1,"nest":0,"file":"/tmp/tmp-5512-ekjZ4zH1S1ax-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,1,1,6],"adToks":[],"id":2,"parent":6,"nest":0,"file":"/tmp/tmp-5512-ekjZ4zH1S1ax-.R","index":0,"role":"el-c"}},{"type":"RBinaryOp","location":[2,3,2,3],"lhs":{"type":"RSymbol","location":[2,1,2,1],"content":"x","lexeme":"x","info":{"fullRange":[2,1,2,1],"adToks":[],"id":3,"parent":5,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-5512-ekjZ4zH1S1ax-.R"}},"rhs":{"location":[2,5,2,5],"lexeme":"1","info":{"fullRange":[2,5,2,5],"adToks":[],"id":4,"parent":5,"role":"bin-r","index":1,"nest":0,"file":"/tmp/tmp-5512-ekjZ4zH1S1ax-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"operator":"+","lexeme":"+","info":{"fullRange":[2,1,2,5],"adToks":[],"id":5,"parent":6,"nest":0,"file":"/tmp/tmp-5512-ekjZ4zH1S1ax-.R","index":1,"role":"el-c"}}],"info":{"adToks":[],"id":6,"nest":0,"file":"/tmp/tmp-5512-ekjZ4zH1S1ax-.R","role":"root","index":0}},"filePath":"/tmp/tmp-5512-ekjZ4zH1S1ax-.R"}],"info":{"id":7}},".meta":{}},"dataflow":{"unknownReferences":[],"in":[{"nodeId":2,"name":"<-","type":2},{"nodeId":5,"name":"+","type":2}],"out":[{"nodeId":0,"name":"x","type":4,"definedAt":2,"value":[1]}],"environment":{"level":0,"current":{"id":2209,"parent":"<BuiltInEnvironment>","memory":[["x",[{"nodeId":0,"name":"x","type":4,"definedAt":2,"value":[1]}]],["#sink:output",[{"nodeId":5,"name":"#sink:output","type":4,"definedAt":5,"cds":[]}]]],"globalEnv":true}},"graph":{"rootVertices":[1,0,2,3,4,5],"vertexInformation":[[1,{"tag":"value","id":1}],[0,{"tag":"vdef","id":0,"source":[1]}],[2,{"tag":"fcall","id":2,"name":"<-","onlyBuiltin":true,"args":[{"nodeId":0,"type":32},{"nodeId":1,"type":32}],"origin":["builtin:assign"]}],[3,{"tag":"use","id":3}],[4,{"tag":"value","id":4}],[5,{"tag":"fcall","id":5,"name":"+","onlyBuiltin":true,"args":[{"nodeId":3,"type":32},{"nodeId":4,"type":32}],"origin":["builtin:d"]}]],"edgeInformation":[[2,[[1,{"types":65}],[0,{"types":72}],["built-in:<-",{"types":5}],[3,{"types":4096}]]],[1,[[0,{"types":4096}]]],[0,[[2,{"types":4098}],[1,{"types":2}]]],[5,[[3,{"types":65}],[4,{"types":65}],["built-in:+",{"types":5}]]],[3,[[0,{"types":1}],[4,{"types":4096}]]],[4,[[5,{"types":4096}]]]],"_unknownSideEffects":[],"_ambientAccess":[[5,{"reads":["#options","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}]]},"entryPoint":2,"cfgEntry":1,"exitPoints":[{"type":0,"nodeId":5}],"hooks":[],".meta":{}}}}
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
{"type":"response-slice","id":"2","results":{"slice":{"timesHitThreshold":0,"result":[3,0,2,1],"slicedFor":[3,3],"freeNames":[],".meta":{}},"reconstruct":{"code":"x <- 1\nx","files":[{"path":"/tmp/tmp-5512-ekjZ4zH1S1ax-.R","code":"x <- 1\nx"}],"linesWithAutoSelected":0,".meta":{}}}}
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
{"type":"hello","clientName":"client-0","versions":{"flowr":"2.17.23","r":"4.5.0","engine":"r-shell"}}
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
{"type":"hello","clientName":"client-0","versions":{"flowr":"2.17.23","r":"4.5.0","engine":"r-shell"}}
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
{"type":"response-file-analysis","format":"json","id":"1","results":{"parse":{"files":[{"parsed":"[1,1,1,15,10,0,\"expr\",false,\"library(ggplot)\"],[1,1,1,7,1,3,\"SYMBOL_FUNCTION_CALL\",true,\"library\"],[1,1,1,7,3,10,\"expr\",false,\"library\"],[1,8,1,8,2,10,\"'('\",true,\"(\"],[1,9,1,14,4,6,\"SYMBOL\",true,\"ggplot\"],[1,9,1,14,6,10,\"expr\",false,\"ggplot\"],[1,15,1,15,5,10,\"')'\",true,\")\"],[2,1,2,14,23,0,\"expr\",false,\"library(dplyr)\"],[2,1,2,7,14,16,\"SYMBOL_FUNCTION_CALL\",true,\"library\"],[2,1,2,7,16,23,\"expr\",false,\"library\"],[2,8,2,8,15,23,\"'('\",true,\"(\"],[2,9,2,13,17,19,\"SYMBOL\",true,\"dplyr\"],[2,9,2,13,19,23,\"expr\",false,\"dplyr\"],[2,14,2,14,18,23,\"')'\",true,\")\"],[3,1,3,14,36,0,\"expr\",false,\"library(readr)\"],[3,1,3,7,27,29,\"SYMBOL_FUNCTION_CALL\",true,\"library\"],[3,1,3,7,29,36,\"expr\",false,\"library\"],[3,8,3,8,28,36,\"'('\",true,\"(\"],[3,9,3,13,30,32,\"SYMBOL\",true,\"readr\"],[3,9,3,13,32,36,\"expr\",false,\"readr\"],[3,14,3,14,31,36,\"')'\",true,\")\"],[5,1,5,25,42,-59,\"COMMENT\",true,\"# read data with read_csv\"],[6,1,6,28,59,0,\"expr\",false,\"data <- read_csv('data.csv')\"],[6,1,6,4,45,47,\"SYMBOL\",true,\"data\"],[6,1,6,4,47,59,\"expr\",false,\"data\"],[6,6,6,7,46,59,\"LEFT_ASSIGN\",true,\"<-\"],[6,9,6,28,57,59,\"expr\",false,\"read_csv('data.csv')\"],[6,9,6,16,48,50,\"SYMBOL_FUNCTION_CALL\",true,\"read_csv\"],[6,9,6,16,50,57,\"expr\",false,\"read_csv\"],[6,17,6,17,49,57,\"'('\",true,\"(\"],[6,18,6,27,51,53,\"STR_CONST\",true,\"'data.csv'\"],[6,18,6,27,53,57,\"expr\",false,\"'data.csv'\"],[6,28,6,28,52,57,\"')'\",true,\")\"],[7,1,7,30,76,0,\"expr\",false,\"data2 <- read_csv('data2.csv')\"],[7,1,7,5,62,64,\"SYMBOL\",true,\"data2\"],[7,1,7,5,64,76,\"expr\",false,\"data2\"],[7,7,7,8,63,76,\"LEFT_ASSIGN\",true,\"<-\"],[7,10,7,30,74,76,\"expr\",false,\"read_csv('data2.csv')\"],[7,10,7,17,65,67,\"SYMBOL_FUNCTION_CALL\",true,\"read_csv\"],[7,10,7,17,67,74,\"expr\",false,\"read_csv\"],[7,18,7,18,66,74,\"'('\",true,\"(\"],[7,19,7,29,68,70,\"STR_CONST\",true,\"'data2.csv'\"],[7,19,7,29,70,74,\"expr\",false,\"'data2.csv'\"],[7,30,7,30,69,74,\"')'\",true,\")\"],[9,1,9,17,98,0,\"expr\",false,\"m <- mean(data$x)\"],[9,1,9,1,81,83,\"SYMBOL\",true,\"m\"],[9,1,9,1,83,98,\"expr\",false,\"m\"],[9,3,9,4,82,98,\"LEFT_ASSIGN\",true,\"<-\"],[9,6,9,17,96,98,\"expr\",false,\"mean(data$x)\"],[9,6,9,9,84,86,\"SYMBOL_FUNCTION_CALL\",true,\"mean\"],[9,6,9,9,86,96,\"expr\",false,\"mean\"],[9,10,9,10,85,96,\"'('\",true,\"(\"],[9,11,9,16,91,96,\"expr\",false,\"data$x\"],[9,11,9,14,87,89,\"SYMBOL\",true,\"data\"],[9,11,9,14,89,91,\"expr\",false,\"data\"],[9,15,9,15,88,91,\"'$'\",true,\"$\"],[9,16,9,16,90,91,\"SYMBOL\",true,\"x\"],[9,17,9,17,92,96,\"')'\",true,\")\"],[10,1,10,8,110,0,\"expr\",false,\"print(m)\"],[10,1,10,5,101,103,\"SYMBOL_FUNCTION_CALL\",true,\"print\"],[10,1,10,5,103,110,\"expr\",false,\"print\"],[10,6,10,6,102,110,\"'('\",true,\"(\"],[10,7,10,7,104,106,\"SYMBOL\",true,\"m\"],[10,7,10,7,106,110,\"expr\",false,\"m\"],[10,8,10,8,105,110,\"')'\",true,\")\"],[12,1,14,20,158,0,\"expr\",false,\"data %>%\\n\\tggplot(aes(x = x, y = y)) +\\n\\tgeom_point()\"],[12,1,13,33,149,158,\"expr\",false,\"data %>%\\n\\tggplot(aes(x = x, y = y))\"],[12,1,12,4,116,118,\"SYMBOL\",true,\"data\"],[12,1,12,4,118,149,\"expr\",false,\"data\"],[12,6,12,8,117,149,\"SPECIAL\",true,\"%>%\"],[13,9,13,33,147,149,\"expr\",false,\"ggplot(aes(x = x, y = y))\"],[13,9,13,14,120,122,\"SYMBOL_FUNCTION_CALL\",true,\"ggplot\"],[13,9,13,14,122,147,\"expr\",false,\"ggplot\"],[13,15,13,15,121,147,\"'('\",true,\"(\"],[13,16,13,32,142,147,\"expr\",false,\"aes(x = x, y = y)\"],[13,16,13,18,123,125,\"SYMBOL_FUNCTION_CALL\",true,\"aes\"],[13,16,13,18,125,142,\"expr\",false,\"aes\"],[13,19,13,19,124,142,\"'('\",true,\"(\"],[13,20,13,20,126,142,\"SYMBOL_SUB\",true,\"x\"],[13,22,13,22,127,142,\"EQ_SUB\",true,\"=\"],[13,24,13,24,128,130,\"SYMBOL\",true,\"x\"],[13,24,13,24,130,142,\"expr\",false,\"x\"],[13,25,13,25,129,142,\"','\",true,\",\"],[13,27,13,27,134,142,\"SYMBOL_SUB\",true,\"y\"],[13,29,13,29,135,142,\"EQ_SUB\",true,\"=\"],[13,31,13,31,136,138,\"SYMBOL\",true,\"y\"],[13,31,13,31,138,142,\"expr\",false,\"y\"],[13,32,13,32,137,142,\"')'\",true,\")\"],[13,33,13,33,143,147,\"')'\",true,\")\"],[13,35,13,35,148,158,\"'+'\",true,\"+\"],[14,9,14,20,156,158,\"expr\",false,\"geom_point()\"],[14,9,14,18,151,153,\"SYMBOL_FUNCTION_CALL\",true,\"geom_point\"],[14,9,14,18,153,156,\"expr\",false,\"geom_point\"],[14,19,14,19,152,156,\"'('\",true,\"(\"],[14,20,14,20,154,156,\"')'\",true,\")\"],[16,1,16,22,184,0,\"expr\",false,\"plot(data2$x, data2$y)\"],[16,1,16,4,163,165,\"SYMBOL_FUNCTION_CALL\",true,\"plot\"],[16,1,16,4,165,184,\"expr\",false,\"plot\"],[16,5,16,5,164,184,\"'('\",true,\"(\"],[16,6,16,12,170,184,\"expr\",false,\"data2$x\"],[16,6,16,10,166,168,\"SYMBOL\",true,\"data2\"],[16,6,16,10,168,170,\"expr\",false,\"data2\"],[16,11,16,11,167,170,\"'$'\",true,\"$\"],[16,12,16,12,169,170,\"SYMBOL\",true,\"x\"],[16,13,16,13,171,184,\"','\",true,\",\"],[16,15,16,21,179,184,\"expr\",false,\"data2$y\"],[16,15,16,19,175,177,\"SYMBOL\",true,\"data2\"],[16,15,16,19,177,179,\"expr\",false,\"data2\"],[16,20,16,20,176,179,\"'$'\",true,\"$\"],[16,21,16,21,178,179,\"SYMBOL\",true,\"y\"],[16,22,16,22,180,184,\"')'\",true,\")\"],[17,1,17,24,209,0,\"expr\",false,\"points(data2$x, data2$y)\"],[17,1,17,6,188,190,\"SYMBOL_FUNCTION_CALL\",true,\"points\"],[17,1,17,6,190,209,\"expr\",false,\"points\"],[17,7,17,7,189,209,\"'('\",true,\"(\"],[17,8,17,14,195,209,\"expr\",false,\"data2$x\"],[17,8,17,12,191,193,\"SYMBOL\",true,\"data2\"],[17,8,17,12,193,195,\"expr\",false,\"data2\"],[17,13,17,13,192,195,\"'$'\",true,\"$\"],[17,14,17,14,194,195,\"SYMBOL\",true,\"x\"],[17,15,17,15,196,209,\"','\",true,\",\"],[17,17,17,23,204,209,\"expr\",false,\"data2$y\"],[17,17,17,21,200,202,\"SYMBOL\",true,\"data2\"],[17,17,17,21,202,204,\"expr\",false,\"data2\"],[17,22,17,22,201,204,\"'$'\",true,\"$\"],[17,23,17,23,203,204,\"SYMBOL\",true,\"y\"],[17,24,17,24,205,209,\"')'\",true,\")\"],[19,1,19,20,235,0,\"expr\",false,\"print(mean(data2$k))\"],[19,1,19,5,215,217,\"SYMBOL_FUNCTION_CALL\",true,\"print\"],[19,1,19,5,217,235,\"expr\",false,\"print\"],[19,6,19,6,216,235,\"'('\",true,\"(\"],[19,7,19,19,230,235,\"expr\",false,\"mean(data2$k)\"],[19,7,19,10,218,220,\"SYMBOL_FUNCTION_CALL\",true,\"mean\"],[19,7,19,10,220,230,\"expr\",false,\"mean\"],[19,11,19,11,219,230,\"'('\",true,\"(\"],[19,12,19,18,225,230,\"expr\",false,\"data2$k\"],[19,12,19,16,221,223,\"SYMBOL\",true,\"data2\"],[19,12,19,16,223,225,\"expr\",false,\"data2\"],[19,17,19,17,222,225,\"'$'\",true,\"$\"],[19,18,19,18,224,225,\"SYMBOL\",true,\"k\"],[19,19,19,19,226,230,\"')'\",true,\")\"],[19,20,19,20,231,235,\"')'\",true,\")\"]","filePath":"/tmp/tmp-5512-eFbD1vQ5KDIb-.R"}],".meta":{}},"normalize":{"ast":{"type":"RProject","files":[{"root":{"type":"RExpressionList","children":[{"type":"RFunctionCall","named":true,"location":[1,1,1,7],"lexeme":"library","functionName":{"type":"RSymbol","location":[1,1,1,7],"content":"library","lexeme":"library","info":{"fullRange":[1,1,1,15],"adToks":[],"id":0,"parent":3,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-5512-eFbD1vQ5KDIb-.R"}},"arguments":[{"type":"RArgument","location":[1,9,1,14],"lexeme":"ggplot","value":{"type":"RSymbol","location":[1,9,1,14],"content":"ggplot","lexeme":"ggplot","info":{"fullRange":[1,9,1,14],"adToks":[],"id":1,"parent":2,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-5512-eFbD1vQ5KDIb-.R"}},"info":{"fullRange":[1,9,1,14],"adToks":[],"id":2,"parent":3,"nest":0,"file":"/tmp/tmp-5512-eFbD1vQ5KDIb-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[1,1,1,15],"adToks":[],"id":3,"parent":90,"nest":0,"file":"/tmp/tmp-5512-eFbD1vQ5KDIb-.R","index":0,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[2,1,2,7],"lexeme":"library","functionName":{"type":"RSymbol","location":[2,1,2,7],"content":"library","lexeme":"library","info":{"fullRange":[2,1,2,14],"adToks":[],"id":4,"parent":7,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-5512-eFbD1vQ5KDIb-.R"}},"arguments":[{"type":"RArgument","location":[2,9,2,13],"lexeme":"dplyr","value":{"type":"RSymbol","location":[2,9,2,13],"content":"dplyr","lexeme":"dplyr","info":{"fullRange":[2,9,2,13],"adToks":[],"id":5,"parent":6,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-5512-eFbD1vQ5KDIb-.R"}},"info":{"fullRange":[2,9,2,13],"adToks":[],"id":6,"parent":7,"nest":0,"file":"/tmp/tmp-5512-eFbD1vQ5KDIb-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[2,1,2,14],"adToks":[],"id":7,"parent":90,"nest":0,"file":"/tmp/tmp-5512-eFbD1vQ5KDIb-.R","index":1,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[3,1,3,7],"lexeme":"library","functionName":{"type":"RSymbol","location":[3,1,3,7],"content":"library","lexeme":"library","info":{"fullRange":[3,1,3,14],"adToks":[],"id":8,"parent":11,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-5512-eFbD1vQ5KDIb-.R"}},"arguments":[{"type":"RArgument","location":[3,9,3,13],"lexeme":"readr","value":{"type":"RSymbol","location":[3,9,3,13],"content":"readr","lexeme":"readr","info":{"fullRange":[3,9,3,13],"adToks":[],"id":9,"parent":10,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-5512-eFbD1vQ5KDIb-.R"}},"info":{"fullRange":[3,9,3,13],"adToks":[],"id":10,"parent":11,"nest":0,"file":"/tmp/tmp-5512-eFbD1vQ5KDIb-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[3,1,3,14],"adToks":[],"id":11,"parent":90,"nest":0,"file":"/tmp/tmp-5512-eFbD1vQ5KDIb-.R","index":2,"role":"el-c"}},{"type":"RBinaryOp","location":[6,6,6,7],"lhs":{"type":"RSymbol","location":[6,1,6,4],"content":"data","lexeme":"data","info":{"fullRange":[6,1,6,4],"adToks":[],"id":12,"parent":17,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-5512-eFbD1vQ5KDIb-.R"}},"rhs":{"type":"RFunctionCall","named":true,"location":[6,9,6,16],"lexeme":"read_csv","functionName":{"type":"RSymbol","location":[6,9,6,16],"content":"read_csv","lexeme":"read_csv","info":{"fullRange":[6,9,6,28],"adToks":[],"id":13,"parent":16,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-5512-eFbD1vQ5KDIb-.R"}},"arguments":[{"type":"RArgument","location":[6,18,6,27],"lexeme":"'data.csv'","value":{"type":"RString","location":[6,18,6,27],"content":{"str":"data.csv","quotes":"'"},"lexeme":"'data.csv'","info":{"fullRange":[6,18,6,27],"adToks":[],"id":14,"parent":15,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-5512-eFbD1vQ5KDIb-.R"}},"info":{"fullRange":[6,18,6,27],"adToks":[],"id":15,"parent":16,"nest":0,"file":"/tmp/tmp-5512-eFbD1vQ5KDIb-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[6,9,6,28],"adToks":[],"id":16,"parent":17,"nest":0,"file":"/tmp/tmp-5512-eFbD1vQ5KDIb-.R","index":1,"role":"bin-r"}},"operator":"<-","lexeme":"<-","info":{"fullRange":[6,1,6,28],"adToks":[{"type":"RComment","location":[5,1,5,25],"lexeme":"# read data with read_csv","info":{"fullRange":[6,1,6,28],"adToks":[]}}],"id":17,"parent":90,"nest":0,"file":"/tmp/tmp-5512-eFbD1vQ5KDIb-.R","index":3,"role":"el-c"}},{"type":"RBinaryOp","location":[7,7,7,8],"lhs":{"type":"RSymbol","location":[7,1,7,5],"content":"data2","lexeme":"data2","info":{"fullRange":[7,1,7,5],"adToks":[],"id":18,"parent":23,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-5512-eFbD1vQ5KDIb-.R"}},"rhs":{"type":"RFunctionCall","named":true,"location":[7,10,7,17],"lexeme":"read_csv","functionName":{"type":"RSymbol","location":[7,10,7,17],"content":"read_csv","lexeme":"read_csv","info":{"fullRange":[7,10,7,30],"adToks":[],"id":19,"parent":22,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-5512-eFbD1vQ5KDIb-.R"}},"arguments":[{"type":"RArgument","location":[7,19,7,29],"lexeme":"'data2.csv'","value":{"type":"RString","location":[7,19,7,29],"content":{"str":"data2.csv","quotes":"'"},"lexeme":"'data2.csv'","info":{"fullRange":[7,19,7,29],"adToks":[],"id":20,"parent":21,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-5512-eFbD1vQ5KDIb-.R"}},"info":{"fullRange":[7,19,7,29],"adToks":[],"id":21,"parent":22,"nest":0,"file":"/tmp/tmp-5512-eFbD1vQ5KDIb-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[7,10,7,30],"adToks":[],"id":22,"parent":23,"nest":0,"file":"/tmp/tmp-5512-eFbD1vQ5KDIb-.R","index":1,"role":"bin-r"}},"operator":"<-","lexeme":"<-","info":{"fullRange":[7,1,7,30],"adToks":[],"id":23,"parent":90,"nest":0,"file":"/tmp/tmp-5512-eFbD1vQ5KDIb-.R","index":4,"role":"el-c"}},{"type":"RBinaryOp","location":[9,3,9,4],"lhs":{"type":"RSymbol","location":[9,1,9,1],"content":"m","lexeme":"m","info":{"fullRange":[9,1,9,1],"adToks":[],"id":24,"parent":32,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-5512-eFbD1vQ5KDIb-.R"}},"rhs":{"type":"RFunctionCall","named":true,"location":[9,6,9,9],"lexeme":"mean","functionName":{"type":"RSymbol","location":[9,6,9,9],"content":"mean","lexeme":"mean","info":{"fullRange":[9,6,9,17],"adToks":[],"id":25,"parent":31,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-5512-eFbD1vQ5KDIb-.R"}},"arguments":[{"type":"RArgument","location":[9,11,9,16],"lexeme":"data$x","value":{"type":"RAccess","location":[9,15,9,15],"lexeme":"$","accessed":{"type":"RSymbol","location":[9,11,9,14],"content":"data","lexeme":"data","info":{"fullRange":[9,11,9,14],"adToks":[],"id":26,"parent":29,"role":"acc","index":0,"nest":0,"file":"/tmp/tmp-5512-eFbD1vQ5KDIb-.R"}},"operator":"$","access":[{"type":"RArgument","location":[9,16,9,16],"lexeme":"x","value":{"type":"RSymbol","location":[9,16,9,16],"content":"x","lexeme":"x","info":{"fullRange":[9,16,9,16],"adToks":[],"id":27,"parent":28,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-5512-eFbD1vQ5KDIb-.R"}},"info":{"fullRange":[9,16,9,16],"adToks":[],"id":28,"parent":29,"nest":0,"file":"/tmp/tmp-5512-eFbD1vQ5KDIb-.R","index":1,"role":"idx-acc"}}],"info":{"fullRange":[9,11,9,16],"adToks":[],"id":29,"parent":30,"nest":0,"file":"/tmp/tmp-5512-eFbD1vQ5KDIb-.R","index":0,"role":"arg-v"}},"info":{"fullRange":[9,11,9,16],"adToks":[],"id":30,"parent":31,"nest":0,"file":"/tmp/tmp-5512-eFbD1vQ5KDIb-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[9,6,9,17],"adToks":[],"id":31,"parent":32,"nest":0,"file":"/tmp/tmp-5512-eFbD1vQ5KDIb-.R","index":1,"role":"bin-r"}},"operator":"<-","lexeme":"<-","info":{"fullRange":[9,1,9,17],"adToks":[],"id":32,"parent":90,"nest":0,"file":"/tmp/tmp-5512-eFbD1vQ5KDIb-.R","index":5,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[10,1,10,5],"lexeme":"print","functionName":{"type":"RSymbol","location":[10,1,10,5],"content":"print","lexeme":"print","info":{"fullRange":[10,1,10,8],"adToks":[],"id":33,"parent":36,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-5512-eFbD1vQ5KDIb-.R"}},"arguments":[{"type":"RArgument","location":[10,7,10,7],"lexeme":"m","value":{"type":"RSymbol","location":[10,7,10,7],"content":"m","lexeme":"m","info":{"fullRange":[10,7,10,7],"adToks":[],"id":34,"parent":35,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-5512-eFbD1vQ5KDIb-.R"}},"info":{"fullRange":[10,7,10,7],"adToks":[],"id":35,"parent":36,"nest":0,"file":"/tmp/tmp-5512-eFbD1vQ5KDIb-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[10,1,10,8],"adToks":[],"id":36,"parent":90,"nest":0,"file":"/tmp/tmp-5512-eFbD1vQ5KDIb-.R","index":6,"role":"el-c"}},{"type":"RBinaryOp","location":[13,35,13,35],"lhs":{"type":"RFunctionCall","named":true,"infixSpecial":true,"lexeme":"data %>%\n\tggplot(aes(x = x, y = y))","location":[12,6,12,8],"functionName":{"type":"RSymbol","location":[12,6,12,8],"lexeme":"%>%","content":"%>%","info":{"id":37,"parent":52,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-5512-eFbD1vQ5KDIb-.R"}},"arguments":[{"type":"RArgument","location":[12,1,12,4],"value":{"type":"RSymbol","location":[12,1,12,4],"content":"data","lexeme":"data","info":{"fullRange":[12,1,12,4],"adToks":[],"id":38,"parent":39,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-5512-eFbD1vQ5KDIb-.R"}},"lexeme":"data","info":{"id":39,"parent":52,"nest":0,"file":"/tmp/tmp-5512-eFbD1vQ5KDIb-.R","index":1,"role":"call-arg"}},{"type":"RArgument","location":[13,9,13,14],"value":{"type":"RFunctionCall","named":true,"location":[13,9,13,14],"lexeme":"ggplot","functionName":{"type":"RSymbol","location":[13,9,13,14],"content":"ggplot","lexeme":"ggplot","info":{"fullRange":[13,9,13,33],"adToks":[],"id":40,"parent":50,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-5512-eFbD1vQ5KDIb-.R"}},"arguments":[{"type":"RArgument","location":[13,16,13,32],"lexeme":"aes(x = x, y = y)","value":{"type":"RFunctionCall","named":true,"location":[13,16,13,18],"lexeme":"aes","functionName":{"type":"RSymbol","location":[13,16,13,18],"content":"aes","lexeme":"aes","info":{"fullRange":[13,16,13,32],"adToks":[],"id":41,"parent":48,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-5512-eFbD1vQ5KDIb-.R"}},"arguments":[{"type":"RArgument","location":[13,20,13,20],"lexeme":"x","name":{"type":"RSymbol","location":[13,20,13,20],"content":"x","lexeme":"x","info":{"fullRange":[13,20,13,20],"adToks":[],"id":42,"parent":44,"role":"arg-n","index":0,"nest":0,"file":"/tmp/tmp-5512-eFbD1vQ5KDIb-.R"}},"value":{"type":"RSymbol","location":[13,24,13,24],"content":"x","lexeme":"x","info":{"fullRange":[13,24,13,24],"adToks":[],"id":43,"parent":44,"role":"arg-v","index":1,"nest":0,"file":"/tmp/tmp-5512-eFbD1vQ5KDIb-.R"}},"info":{"fullRange":[13,20,13,20],"adToks":[],"id":44,"parent":48,"nest":0,"file":"/tmp/tmp-5512-eFbD1vQ5KDIb-.R","index":1,"role":"call-arg"}},{"type":"RArgument","location":[13,27,13,27],"lexeme":"y","name":{"type":"RSymbol","location":[13,27,13,27],"content":"y","lexeme":"y","info":{"fullRange":[13,27,13,27],"adToks":[],"id":45,"parent":47,"role":"arg-n","index":0,"nest":0,"file":"/tmp/tmp-5512-eFbD1vQ5KDIb-.R"}},"value":{"type":"RSymbol","location":[13,31,13,31],"content":"y","lexeme":"y","info":{"fullRange":[13,31,13,31],"adToks":[],"id":46,"parent":47,"role":"arg-v","index":1,"nest":0,"file":"/tmp/tmp-5512-eFbD1vQ5KDIb-.R"}},"info":{"fullRange":[13,27,13,27],"adToks":[],"id":47,"parent":48,"nest":0,"file":"/tmp/tmp-5512-eFbD1vQ5KDIb-.R","index":2,"role":"call-arg"}}],"info":{"fullRange":[13,16,13,32],"adToks":[],"id":48,"parent":49,"nest":0,"file":"/tmp/tmp-5512-eFbD1vQ5KDIb-.R","index":0,"role":"arg-v"}},"info":{"fullRange":[13,16,13,32],"adToks":[],"id":49,"parent":50,"nest":0,"file":"/tmp/tmp-5512-eFbD1vQ5KDIb-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[13,9,13,33],"adToks":[],"id":50,"parent":51,"nest":0,"file":"/tmp/tmp-5512-eFbD1vQ5KDIb-.R","index":0,"role":"arg-v"}},"lexeme":"ggplot","info":{"id":51,"parent":52,"nest":0,"file":"/tmp/tmp-5512-eFbD1vQ5KDIb-.R","index":2,"role":"call-arg"}}],"info":{"adToks":[],"id":52,"parent":55,"nest":0,"file":"/tmp/tmp-5512-eFbD1vQ5KDIb-.R","role":"bin-l"}},"rhs":{"type":"RFunctionCall","named":true,"location":[14,9,14,18],"lexeme":"geom_point","functionName":{"type":"RSymbol","location":[14,9,14,18],"content":"geom_point","lexeme":"geom_point","info":{"fullRange":[14,9,14,20],"adToks":[],"id":53,"parent":54,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-5512-eFbD1vQ5KDIb-.R"}},"arguments":[],"info":{"fullRange":[14,9,14,20],"adToks":[],"id":54,"parent":55,"nest":0,"file":"/tmp/tmp-5512-eFbD1vQ5KDIb-.R","index":1,"role":"bin-r"}},"operator":"+","lexeme":"+","info":{"fullRange":[12,1,14,20],"adToks":[],"id":55,"parent":90,"nest":0,"file":"/tmp/tmp-5512-eFbD1vQ5KDIb-.R","index":7,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[16,1,16,4],"lexeme":"plot","functionName":{"type":"RSymbol","location":[16,1,16,4],"content":"plot","lexeme":"plot","info":{"fullRange":[16,1,16,22],"adToks":[],"id":56,"parent":67,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-5512-eFbD1vQ5KDIb-.R"}},"arguments":[{"type":"RArgument","location":[16,6,16,12],"lexeme":"data2$x","value":{"type":"RAccess","location":[16,11,16,11],"lexeme":"$","accessed":{"type":"RSymbol","location":[16,6,16,10],"content":"data2","lexeme":"data2","info":{"fullRange":[16,6,16,10],"adToks":[],"id":57,"parent":60,"role":"acc","index":0,"nest":0,"fi
... [1030055 more characters cut, run the example to see the whole response]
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
