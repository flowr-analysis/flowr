_<span title="an overview of flowR's interface">Generated</span> from '[wiki-interface.ts](https://github.com/flowr-analysis/flowr/tree/main/src/documentation/wiki-interface.ts "src/documentation/wiki-interface.ts")' on 2026-12-08, 11:22:21 UTC (v2.17.21, R v4.6.2), do not edit directly._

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
flowR repl v2.17.21, R grammar v14 (tree-sitter engine)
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
flowR repl v2.17.21, R grammar v14 (tree-sitter engine)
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
> For example: `:df watch://analysis.R`

```shell
$ docker run -it --rm eagleoutice/flowr # or npm run flowr 
flowR repl v2.17.21, R grammar v14 (tree-sitter engine)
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
flowR repl v2.17.21, R grammar v14 (tree-sitter engine)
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
flowR repl v2.17.21, R grammar v14 (tree-sitter engine)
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
(`defaultPlugins.*.1`, `repl.plugins.*.1`, `engines.*.wasmPath`, `engines.*.treeSitterWasmPath`, `engines.*.rPath`, `solver.sigdb.additionalPaths`, `solver.sigdb.downloadRepo`, `solver.sigdb.autoSync`, `solver.sigdb.installedLibrary.paths`, `solver.sigdb.onDemand.enabled`, `solver.sigdb.onDemand.repositories`, `solver.sigdb.onDemand.cranMirror`, `solver.sigdb.onDemand.bioconductorMirror`, `solver.sigdb.onDemand.cacheDir`, `solver.instrument.dataflowExtractors`),
unless you pass <span title="Description (Command Line Argument): Keep the security-sensitive options (e.g., the R executable) of the flowr.json found in the working directory or a parent. Only use this for projects you trust.">`--trust-config`</span>.
To analyze code you do not trust, use the secure mode (<span title="Description (Command Line Argument): Run in secure mode for analyzing untrusted code: flowR does not start R (or any other process), does not access the network, does not search for project configs, and ignores security-sensitive options in every config. Cannot be disabled once enabled. Can also be enabled with the environment variable {italic FLOWR_SECURE_MODE=1}.">`--secure`</span>, see the [security policy](https://github.com/flowr-analysis/flowr/blob/main/.github/SECURITY.md)).
To inspect the current configuration, you can run flowr with the <span title="Description (Command Line Argument): Run with verbose logging (will be passed to the corresponding script)">`--verbose`</span> flag, or use the `config` [Query](https://github.com/flowr-analysis/flowr/wiki/Query-API).
Within the REPL this works by running the following:

```shell
:query @config
```

To work with the <a href="https://github.com/flowr-analysis/flowr/tree/main/src/config.ts#L160"><code>FlowrConfig</code></a> you can use the provided helper objects alongside its methods like
<a href="https://github.com/flowr-analysis/flowr/tree/main/src/config.ts#L1028"><code><span title="Creates a new flowr config that has the updated values.">FlowrConfig::<b>amend</b></span></code></a>.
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
        - **quickStats** [optional] _Whether to show quick stats in the REPL after each evaluation._ (boolean)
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
Please have a look at [flowR's Engines](https://github.com/flowr-analysis/flowr/wiki/Engines) for more information on alternatives (for example, the <a href="https://github.com/flowr-analysis/flowr/tree/main/src/r-bridge/lang-4.x/tree-sitter/tree-sitter-executor.ts#L26"><code><span title="Synchronous and (way) faster alternative to the RShell using tree-sitter.">TreeSitterExecutor</span></code></a>).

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

Every message has to be given in a single line (i.e., without a newline in-between) and end with a newline character. Nevertheless, we will pretty-print example given in the following segments for the ease of reading.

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
    "flowr": "2.17.21",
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
{"type":"hello","clientName":"client-0","versions":{"flowr":"2.17.21","r":"4.6.2","engine":"r-shell"}}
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
{"type":"response-file-analysis","format":"json","id":"1","results":{"parse":{"files":[{"parsed":"[1,1,1,6,7,0,\"expr\",false,\"x <- 1\"],[1,1,1,1,1,3,\"SYMBOL\",true,\"x\"],[1,1,1,1,3,7,\"expr\",false,\"x\"],[1,3,1,4,2,7,\"LEFT_ASSIGN\",true,\"<-\"],[1,6,1,6,4,5,\"NUM_CONST\",true,\"1\"],[1,6,1,6,5,7,\"expr\",false,\"1\"],[2,1,2,5,16,0,\"expr\",false,\"x + 1\"],[2,1,2,1,10,12,\"SYMBOL\",true,\"x\"],[2,1,2,1,12,16,\"expr\",false,\"x\"],[2,3,2,3,11,16,\"'+'\",true,\"+\"],[2,5,2,5,13,14,\"NUM_CONST\",true,\"1\"],[2,5,2,5,14,16,\"expr\",false,\"1\"]","filePath":"/tmp/tmp-147471-r52SLydgLC4W-.R"}],".meta":{}},"normalize":{"ast":{"type":"RProject","files":[{"root":{"type":"RExpressionList","children":[{"type":"RBinaryOp","location":[1,3,1,4],"lhs":{"type":"RSymbol","location":[1,1,1,1],"content":"x","lexeme":"x","info":{"fullRange":[1,1,1,1],"adToks":[],"id":0,"parent":2,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-147471-r52SLydgLC4W-.R"}},"rhs":{"location":[1,6,1,6],"lexeme":"1","info":{"fullRange":[1,6,1,6],"adToks":[],"id":1,"parent":2,"role":"bin-r","index":1,"nest":0,"file":"/tmp/tmp-147471-r52SLydgLC4W-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,1,1,6],"adToks":[],"id":2,"parent":6,"nest":0,"file":"/tmp/tmp-147471-r52SLydgLC4W-.R","index":0,"role":"el-c"}},{"type":"RBinaryOp","location":[2,3,2,3],"lhs":{"type":"RSymbol","location":[2,1,2,1],"content":"x","lexeme":"x","info":{"fullRange":[2,1,2,1],"adToks":[],"id":3,"parent":5,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-147471-r52SLydgLC4W-.R"}},"rhs":{"location":[2,5,2,5],"lexeme":"1","info":{"fullRange":[2,5,2,5],"adToks":[],"id":4,"parent":5,"role":"bin-r","index":1,"nest":0,"file":"/tmp/tmp-147471-r52SLydgLC4W-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"operator":"+","lexeme":"+","info":{"fullRange":[2,1,2,5],"adToks":[],"id":5,"parent":6,"nest":0,"file":"/tmp/tmp-147471-r52SLydgLC4W-.R","index":1,"role":"el-c"}}],"info":{"adToks":[],"id":6,"nest":0,"file":"/tmp/tmp-147471-r52SLydgLC4W-.R","role":"root","index":0}},"filePath":"/tmp/tmp-147471-r52SLydgLC4W-.R"}],"info":{"id":7}},".meta":{}},"dataflow":{"unknownReferences":[],"in":[{"nodeId":2,"name":"<-","type":2},{"nodeId":5,"name":"+","type":2}],"out":[{"nodeId":0,"name":"x","type":4,"definedAt":2,"value":[1]}],"environment":{"level":0,"current":{"id":2486,"parent":"<BuiltInEnvironment>","memory":[["x",[{"nodeId":0,"name":"x","type":4,"definedAt":2,"value":[1]}]],["#sink:output",[{"nodeId":5,"name":"#sink:output","type":4,"definedAt":5,"cds":[]}]]],"globalEnv":true}},"graph":{"rootVertices":[1,0,2,3,4,5],"vertexInformation":[[1,{"tag":"value","id":1}],[0,{"tag":"vdef","id":0,"source":[1]}],[2,{"tag":"fcall","id":2,"name":"<-","onlyBuiltin":true,"args":[{"nodeId":0,"type":32},{"nodeId":1,"type":32}],"origin":["builtin:assign"]}],[3,{"tag":"use","id":3}],[4,{"tag":"value","id":4}],[5,{"tag":"fcall","id":5,"name":"+","onlyBuiltin":true,"args":[{"nodeId":3,"type":32},{"nodeId":4,"type":32}],"origin":["builtin:d"]}]],"edgeInformation":[[2,[[1,{"types":65}],[0,{"types":72}],["built-in:<-",{"types":5}],[3,{"types":4096}]]],[1,[[0,{"types":4096}]]],[0,[[2,{"types":4098}],[1,{"types":2}]]],[5,[[3,{"types":65}],[4,{"types":65}],["built-in:+",{"types":5}]]],[3,[[0,{"types":1}],[4,{"types":4096}]]],[4,[[5,{"types":4096}]]]],"_unknownSideEffects":[],"_ambientAccess":[[5,{"reads":["#options","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}]]},"entryPoint":2,"cfgEntry":1,"exitPoints":[{"type":0,"nodeId":5}],"hooks":[],".meta":{}}}}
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
{"type":"hello","clientName":"client-0","versions":{"flowr":"2.17.21","r":"4.6.2","engine":"r-shell"}}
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
{"id":"1","type":"error","fatal":false,"reason":"Error while analyzing file sample.R: GuardError: unable to parse R code (see the log for more information) for request {\"request\":\"text\",\"content\":\"x <-\"}}\n Report a Bug: https://github.com/flowr-analysis/flowr/issues/new?body=%3C!%2D%2D%20Please%20describe%20your%20issue%20in%20more%20detail%20below!%20%2D%2D%3E%0A%0A%0A%3C!%2D%2D%20Automatically%20generated%20issue%20metadata%2C%20please%20do%20not%20edit%20or%20delete%20content%20below%20this%20line%20%2D%2D%3E%0A%2D%2D%2D%0A%0AflowR%20version%3A%202.17.21%0Anode%20version%3A%20v26.13.1%0Anode%20arch%3A%20x64%0Anode%20platform%3A%20linux%0Amessage%3A%20%60unable%20to%20parse%20R%20code%20%28see%20the%20log%20for%20more%20information%29%20for%20request%20%7B%22request%22%3A%22text%22%2C%22content%22%3A%22x%20%3C%2D%22%7D%7D%60%0Astack%20trace%3A%0A%60%60%60%0A%20%20%20%20at%20guard%20%28%3C%3E%2Fsrc%2Futil%2Fassert.ts%3A125%3A9%29%0A%20%20%20%20at%20guardRetrievedOutput%20%28%3C%3E%2Fsrc%2Fr%2Dbridge%2Fretriever.ts%3A137%3A7%29%0A%20%20%20%20at%20%2Fhome%2Fostwind%2Fgit%2Fphd%2Fflowr%2Dfield%2Fflowr%2Fsrc%2Fr%2Dbridge%2Fretriever.ts%3A106%3A4%0A%20%20%20%20at%20processTicksAndRejections%20%28node%3Ainternal%2Fprocess%2Ftask_queues%3A104%3A5%29%0A%20%20%20%20at%20async%20Object.parseRequests%20%5Bas%20processor%5D%20%28%3C%3E%2Fsrc%2Fr%2Dbridge%2Fparser.ts%3A110%3A19%29%0A%20%20%20%20at%20async%20PipelineExecutor.nextStep%20%28%3C%3E%2Fsrc%2Fcore%2Fpipeline%2Dexecutor.ts%3A189%3A25%29%0A%20%20%20%20at%20async%20FlowrAnalyzerCache.stepTapeUntil%20%28%3C%3E%2Fsrc%2Fproject%2Fcache%2Fflowr%2Danalyzer%2Dcache.ts%3A124%3A4%29%0A%60%60%60%0A%0A%2D%2D%2D%0A%09"}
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
{"type":"hello","clientName":"client-0","versions":{"flowr":"2.17.21","r":"4.6.2","engine":"r-shell"}}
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
{"type":"response-file-analysis","format":"json","id":"1","cfg":{"graph":{"roots":[0,1,2,6,5,7,8,12,11,13,14,15,16,17,18,19,23,25,27,29,30,31],"vtxInfos":[[0,[2,0]],[1,[2,1]],[2,[2,2]],[6,[2,6]],[5,[2,5]],[7,[1,7]],[8,[2,8]],[12,[2,12]],[11,[2,11]],[13,[1,13]],[14,[2,14]],[15,[1,15]],[16,[2,16]],[17,[2,17]],[18,[2,18]],[19,[2,19]],[23,[2,23]],[25,[1,25]],[27,[2,27]],[29,[1,29]],[30,[2,30]],[31,[1,31]]],"bbChildren":[],"edgeInfos":[[2,[[6,{"id":15,"when":true}],[12,{"id":15,"when":false}]]],[0,[[1,0]]],[1,[[2,0]]],[7,[[8,0]]],[6,[[5,0]]],[5,[[7,0]]],[8,[[15,0]]],[15,[[17,0]]],[13,[[14,0]]],[12,[[11,0]]],[11,[[13,0]]],[14,[[15,0]]],[19,[[16,0]]],[18,[[19,0]]],[17,[[18,0]]],[25,[[27,0]]],[23,[[25,0]]],[29,[[30,0]]],[27,[[29,0]]],[30,[[16,0]]],[16,[[23,{"id":31,"when":true}],[31,{"id":31,"when":false}]]]],"mayHaveBasicBlocks":false},"entryPoints":[0],"exitPoints":[31],"returns":[],"breaks":[],"nexts":[]},"results":{"parse":{"files":[{"parsed":"[1,1,1,42,38,0,\"expr\",false,\"if(unknown > 0) { x <- 2 } else { x <- 5 }\"],[1,1,1,2,1,38,\"IF\",true,\"if\"],[1,3,1,3,2,38,\"'('\",true,\"(\"],[1,4,1,14,9,38,\"expr\",false,\"unknown > 0\"],[1,4,1,10,3,5,\"SYMBOL\",true,\"unknown\"],[1,4,1,10,5,9,\"expr\",false,\"unknown\"],[1,12,1,12,4,9,\"GT\",true,\">\"],[1,14,1,14,6,7,\"NUM_CONST\",true,\"0\"],[1,14,1,14,7,9,\"expr\",false,\"0\"],[1,15,1,15,8,38,\"')'\",true,\")\"],[1,17,1,26,22,38,\"expr\",false,\"{ x <- 2 }\"],[1,17,1,17,12,22,\"'{'\",true,\"{\"],[1,19,1,24,19,22,\"expr\",false,\"x <- 2\"],[1,19,1,19,13,15,\"SYMBOL\",true,\"x\"],[1,19,1,19,15,19,\"expr\",false,\"x\"],[1,21,1,22,14,19,\"LEFT_ASSIGN\",true,\"<-\"],[1,24,1,24,16,17,\"NUM_CONST\",true,\"2\"],[1,24,1,24,17,19,\"expr\",false,\"2\"],[1,26,1,26,18,22,\"'}'\",true,\"}\"],[1,28,1,31,23,38,\"ELSE\",true,\"else\"],[1,33,1,42,35,38,\"expr\",false,\"{ x <- 5 }\"],[1,33,1,33,25,35,\"'{'\",true,\"{\"],[1,35,1,40,32,35,\"expr\",false,\"x <- 5\"],[1,35,1,35,26,28,\"SYMBOL\",true,\"x\"],[1,35,1,35,28,32,\"expr\",false,\"x\"],[1,37,1,38,27,32,\"LEFT_ASSIGN\",true,\"<-\"],[1,40,1,40,29,30,\"NUM_CONST\",true,\"5\"],[1,40,1,40,30,32,\"expr\",false,\"5\"],[1,42,1,42,31,35,\"'}'\",true,\"}\"],[2,1,2,36,84,0,\"expr\",false,\"for(i in 1:x) { print(x); print(i) }\"],[2,1,2,3,41,84,\"FOR\",true,\"for\"],[2,4,2,13,53,84,\"forcond\",false,\"(i in 1:x)\"],[2,4,2,4,42,53,\"'('\",true,\"(\"],[2,5,2,5,43,53,\"SYMBOL\",true,\"i\"],[2,7,2,8,44,53,\"IN\",true,\"in\"],[2,10,2,12,51,53,\"expr\",false,\"1:x\"],[2,10,2,10,45,46,\"NUM_CONST\",true,\"1\"],[2,10,2,10,46,51,\"expr\",false,\"1\"],[2,11,2,11,47,51,\"':'\",true,\":\"],[2,12,2,12,48,50,\"SYMBOL\",true,\"x\"],[2,12,2,12,50,51,\"expr\",false,\"x\"],[2,13,2,13,49,53,\"')'\",true,\")\"],[2,15,2,36,81,84,\"expr\",false,\"{ print(x); print(i) }\"],[2,15,2,15,54,81,\"'{'\",true,\"{\"],[2,17,2,24,64,81,\"expr\",false,\"print(x)\"],[2,17,2,21,55,57,\"SYMBOL_FUNCTION_CALL\",true,\"print\"],[2,17,2,21,57,64,\"expr\",false,\"print\"],[2,22,2,22,56,64,\"'('\",true,\"(\"],[2,23,2,23,58,60,\"SYMBOL\",true,\"x\"],[2,23,2,23,60,64,\"expr\",false,\"x\"],[2,24,2,24,59,64,\"')'\",true,\")\"],[2,25,2,25,65,81,\"';'\",true,\";\"],[2,27,2,34,77,81,\"expr\",false,\"print(i)\"],[2,27,2,31,68,70,\"SYMBOL_FUNCTION_CALL\",true,\"print\"],[2,27,2,31,70,77,\"expr\",false,\"print\"],[2,32,2,32,69,77,\"'('\",true,\"(\"],[2,33,2,33,71,73,\"SYMBOL\",true,\"i\"],[2,33,2,33,73,77,\"expr\",false,\"i\"],[2,34,2,34,72,77,\"')'\",true,\")\"],[2,36,2,36,78,81,\"'}'\",true,\"}\"]","filePath":"/tmp/tmp-147471-5QjhiO6s3uQV-.R"}],".meta":{}},"normalize":{"ast":{"type":"RProject","files":[{"root":{"type":"RExpressionList","children":[{"type":"RIfThenElse","condition":{"type":"RBinaryOp","location":[1,12,1,12],"lhs":{"type":"RSymbol","location":[1,4,1,10],"content":"unknown","lexeme":"unknown","info":{"fullRange":[1,4,1,10],"adToks":[],"id":0,"parent":2,"role":"bin-l","index":0,"nest":1,"file":"/tmp/tmp-147471-5QjhiO6s3uQV-.R"}},"rhs":{"location":[1,14,1,14],"lexeme":"0","info":{"fullRange":[1,14,1,14],"adToks":[],"id":1,"parent":2,"role":"bin-r","index":1,"nest":1,"file":"/tmp/tmp-147471-5QjhiO6s3uQV-.R"},"type":"RNumber","content":{"num":0,"complexNumber":false,"markedAsInt":false}},"operator":">","lexeme":">","info":{"fullRange":[1,4,1,14],"adToks":[],"id":2,"parent":15,"nest":1,"file":"/tmp/tmp-147471-5QjhiO6s3uQV-.R","role":"if-c"}},"then":{"type":"RExpressionList","children":[{"type":"RBinaryOp","location":[1,21,1,22],"lhs":{"type":"RSymbol","location":[1,19,1,19],"content":"x","lexeme":"x","info":{"fullRange":[1,19,1,19],"adToks":[],"id":5,"parent":7,"role":"bin-l","index":0,"nest":1,"file":"/tmp/tmp-147471-5QjhiO6s3uQV-.R"}},"rhs":{"location":[1,24,1,24],"lexeme":"2","info":{"fullRange":[1,24,1,24],"adToks":[],"id":6,"parent":7,"role":"bin-r","index":1,"nest":1,"file":"/tmp/tmp-147471-5QjhiO6s3uQV-.R"},"type":"RNumber","content":{"num":2,"complexNumber":false,"markedAsInt":false}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,19,1,24],"adToks":[],"id":7,"parent":8,"nest":1,"file":"/tmp/tmp-147471-5QjhiO6s3uQV-.R","index":0,"role":"el-c"}}],"grouping":[{"type":"RSymbol","location":[1,17,1,17],"content":"{","lexeme":"{","info":{"fullRange":[1,17,1,26],"adToks":[],"id":3,"parent":8,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-147471-5QjhiO6s3uQV-.R"}},{"type":"RSymbol","location":[1,26,1,26],"content":"}","lexeme":"}","info":{"fullRange":[1,17,1,26],"adToks":[],"id":4,"parent":8,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-147471-5QjhiO6s3uQV-.R"}}],"info":{"adToks":[],"id":8,"parent":15,"nest":1,"file":"/tmp/tmp-147471-5QjhiO6s3uQV-.R","index":1,"role":"if-then"}},"location":[1,1,1,2],"lexeme":"if","info":{"fullRange":[1,1,1,42],"adToks":[],"id":15,"parent":32,"nest":1,"file":"/tmp/tmp-147471-5QjhiO6s3uQV-.R","index":0,"role":"el-c"},"otherwise":{"type":"RExpressionList","children":[{"type":"RBinaryOp","location":[1,37,1,38],"lhs":{"type":"RSymbol","location":[1,35,1,35],"content":"x","lexeme":"x","info":{"fullRange":[1,35,1,35],"adToks":[],"id":11,"parent":13,"role":"bin-l","index":0,"nest":1,"file":"/tmp/tmp-147471-5QjhiO6s3uQV-.R"}},"rhs":{"location":[1,40,1,40],"lexeme":"5","info":{"fullRange":[1,40,1,40],"adToks":[],"id":12,"parent":13,"role":"bin-r","index":1,"nest":1,"file":"/tmp/tmp-147471-5QjhiO6s3uQV-.R"},"type":"RNumber","content":{"num":5,"complexNumber":false,"markedAsInt":false}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,35,1,40],"adToks":[],"id":13,"parent":14,"nest":1,"file":"/tmp/tmp-147471-5QjhiO6s3uQV-.R","index":0,"role":"el-c"}}],"grouping":[{"type":"RSymbol","location":[1,33,1,33],"content":"{","lexeme":"{","info":{"fullRange":[1,33,1,42],"adToks":[],"id":9,"parent":14,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-147471-5QjhiO6s3uQV-.R"}},{"type":"RSymbol","location":[1,42,1,42],"content":"}","lexeme":"}","info":{"fullRange":[1,33,1,42],"adToks":[],"id":10,"parent":14,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-147471-5QjhiO6s3uQV-.R"}}],"info":{"adToks":[],"id":14,"parent":15,"nest":1,"file":"/tmp/tmp-147471-5QjhiO6s3uQV-.R","index":2,"role":"if-other"}}},{"type":"RForLoop","variable":{"type":"RSymbol","location":[2,5,2,5],"content":"i","lexeme":"i","info":{"adToks":[],"id":16,"parent":31,"role":"for-var","index":0,"nest":1,"file":"/tmp/tmp-147471-5QjhiO6s3uQV-.R"}},"vector":{"type":"RBinaryOp","location":[2,11,2,11],"lhs":{"location":[2,10,2,10],"lexeme":"1","info":{"fullRange":[2,10,2,10],"adToks":[],"id":17,"parent":19,"role":"bin-l","index":0,"nest":1,"file":"/tmp/tmp-147471-5QjhiO6s3uQV-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"rhs":{"type":"RSymbol","location":[2,12,2,12],"content":"x","lexeme":"x","info":{"fullRange":[2,12,2,12],"adToks":[],"id":18,"parent":19,"role":"bin-r","index":1,"nest":1,"file":"/tmp/tmp-147471-5QjhiO6s3uQV-.R"}},"operator":":","lexeme":":","info":{"fullRange":[2,10,2,12],"adToks":[],"id":19,"parent":31,"nest":1,"file":"/tmp/tmp-147471-5QjhiO6s3uQV-.R","index":1,"role":"for-vec"}},"body":{"type":"RExpressionList","children":[{"type":"RFunctionCall","named":true,"location":[2,17,2,21],"lexeme":"print","functionName":{"type":"RSymbol","location":[2,17,2,21],"content":"print","lexeme":"print","info":{"fullRange":[2,17,2,24],"adToks":[],"id":22,"parent":25,"role":"call-name","index":0,"nest":1,"file":"/tmp/tmp-147471-5QjhiO6s3uQV-.R"}},"arguments":[{"type":"RArgument","location":[2,23,2,23],"lexeme":"x","value":{"type":"RSymbol","location":[2,23,2,23],"content":"x","lexeme":"x","info":{"fullRange":[2,23,2,23],"adToks":[],"id":23,"parent":24,"role":"arg-v","index":0,"nest":1,"file":"/tmp/tmp-147471-5QjhiO6s3uQV-.R"}},"info":{"fullRange":[2,23,2,23],"adToks":[],"id":24,"parent":25,"nest":1,"file":"/tmp/tmp-147471-5QjhiO6s3uQV-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[2,17,2,24],"adToks":[],"id":25,"parent":30,"nest":1,"file":"/tmp/tmp-147471-5QjhiO6s3uQV-.R","index":0,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[2,27,2,31],"lexeme":"print","functionName":{"type":"RSymbol","location":[2,27,2,31],"content":"print","lexeme":"print","info":{"fullRange":[2,27,2,34],"adToks":[],"id":26,"parent":29,"role":"call-name","index":0,"nest":1,"file":"/tmp/tmp-147471-5QjhiO6s3uQV-.R"}},"arguments":[{"type":"RArgument","location":[2,33,2,33],"lexeme":"i","value":{"type":"RSymbol","location":[2,33,2,33],"content":"i","lexeme":"i","info":{"fullRange":[2,33,2,33],"adToks":[],"id":27,"parent":28,"role":"arg-v","index":0,"nest":1,"file":"/tmp/tmp-147471-5QjhiO6s3uQV-.R"}},"info":{"fullRange":[2,33,2,33],"adToks":[],"id":28,"parent":29,"nest":1,"file":"/tmp/tmp-147471-5QjhiO6s3uQV-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[2,27,2,34],"adToks":[],"id":29,"parent":30,"nest":1,"file":"/tmp/tmp-147471-5QjhiO6s3uQV-.R","index":1,"role":"el-c"}}],"grouping":[{"type":"RSymbol","location":[2,15,2,15],"content":"{","lexeme":"{","info":{"fullRange":[2,15,2,36],"adToks":[],"id":20,"parent":30,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-147471-5QjhiO6s3uQV-.R"}},{"type":"RSymbol","location":[2,36,2,36],"content":"}","lexeme":"}","info":{"fullRange":[2,15,2,36],"adToks":[],"id":21,"parent":30,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-147471-5QjhiO6s3uQV-.R"}}],"info":{"adToks":[],"id":30,"parent":31,"nest":1,"file":"/tmp/tmp-147471-5QjhiO6s3uQV-.R","index":2,"role":"for-b"}},"lexeme":"for","info":{"fullRange":[2,1,2,36],"adToks":[],"id":31,"parent":32,"nest":1,"file":"/tmp/tmp-147471-5QjhiO6s3uQV-.R","index":1,"role":"el-c"},"location":[2,1,2,3]}],"info":{"adToks":[],"id":32,"nest":0,"file":"/tmp/tmp-147471-5QjhiO6s3uQV-.R","role":"root","index":0}},"filePath":"/tmp/tmp-147471-5QjhiO6s3uQV-.R"}],"info":{"id":33}},".meta":{}},"dataflow":{"unknownReferences":[],"in":[{"nodeId":15,"name":"if","type":2},{"nodeId":0,"name":"unknown","type":1024},{"nodeId":2,"name":">","type":2},{"nodeId":7,"name":"<-","cds":[{"id":15,"when":true}],"type":2},{"nodeId":13,"name":"<-","cds":[{"id":15,"when":false}],"type":2},{"nodeId":8,"name":"{","cds":[{"id":15,"when":true}],"type":2},{"nodeId":14,"name":"{","cds":[{"id":15,"when":false}],"type":2},{"nodeId":31,"name":"for","type":2},{"nodeId":19,"name":":","type":2},{"nodeId":25,"name":"print","type":2},{"nodeId":29,"name":"print","type":2}],"out":[{"nodeId":5,"name":"x","type":4,"definedAt":7,"cds":[{"id":15,"when":true}],"value":[6]},{"nodeId":11,"name":"x","type":4,"definedAt":13,"cds":[{"id":15,"when":false}],"value":[12]},{"nodeId":16,"name":"i","type":1}],"environment":{"level":0,"current":{"id":2514,"parent":"<BuiltInEnvironment>","memory":[["x",[{"nodeId":5,"name":"x","type":4,"definedAt":7,"cds":[{"id":15,"when":true}],"value":[6]},{"nodeId":11,"name":"x","type":4,"definedAt":13,"cds":[{"id":15,"when":false}],"value":[12]}]],["#sink:output",[{"nodeId":15,"name":"#sink:output","type":4,"definedAt":15,"cds":[]},{"nodeId":25,"name":"#sink:output","type":4,"definedAt":25,"cds":[]},{"nodeId":29,"name":"#sink:output","type":4,"definedAt":29,"cds":[]}]],["i",[{"nodeId":16,"name":"i","type":1,"definedAt":31,"value":[19],"iterated":true}]]],"globalEnv":true}},"graph":{"rootVertices":[0,1,2,6,5,7,8,12,11,13,14,15,16,17,18,19,23,25,27,29,30,31],"vertexInformation":[[0,{"tag":"use","id":0}],[1,{"tag":"value","id":1}],[2,{"tag":"fcall","id":2,"name":">","onlyBuiltin":true,"args":[{"nodeId":0,"type":32},{"nodeId":1,"type":32}],"origin":["builtin:d"]}],[6,{"tag":"value","id":6}],[5,{"tag":"vdef","id":5,"cds":[{"id":15,"when":true}],"source":[6]}],[7,{"tag":"fcall","id":7,"name":"<-","onlyBuiltin":true,"cds":[{"id":15,"when":true}],"args":[{"nodeId":5,"type":32},{"nodeId":6,"type":32}],"origin":["builtin:assign"]}],[8,{"tag":"fcall","id":8,"name":"{","onlyBuiltin":true,"cds":[{"id":15,"when":true}],"args":[{"nodeId":7,"type":32}],"origin":["builtin:el"]}],[12,{"tag":"value","id":12}],[11,{"tag":"vdef","id":11,"cds":[{"id":15,"when":false}],"source":[12]}],[13,{"tag":"fcall","id":13,"name":"<-","onlyBuiltin":true,"cds":[{"id":15,"when":false}],"args":[{"nodeId":11,"type":32},{"nodeId":12,"type":32}],"origin":["builtin:assign"]}],[14,{"tag":"fcall","id":14,"name":"{","onlyBuiltin":true,"cds":[{"id":15,"when":false}],"args":[{"nodeId":13,"type":32}],"origin":["builtin:el"]}],[15,{"tag":"fcall","id":15,"name":"if","onlyBuiltin":true,"args":[{"nodeId":2,"type":32},{"nodeId":8,"type":32},{"nodeId":14,"type":32}],"origin":["builtin:ite"]}],[16,{"tag":"vdef","id":16,"source":[19]}],[17,{"tag":"value","id":17}],[18,{"tag":"use","id":18}],[19,{"tag":"fcall","id":19,"name":":","onlyBuiltin":true,"args":[{"nodeId":17,"type":32},{"nodeId":18,"type":32}],"origin":["builtin:d"]}],[23,{"tag":"use","id":23,"cds":[{"id":31,"when":true}]}],[25,{"tag":"fcall","id":25,"name":"print","onlyBuiltin":true,"cds":[{"id":31,"when":true}],"args":[{"nodeId":23,"type":32}],"origin":["builtin:d"]}],[27,{"tag":"use","id":27,"cds":[{"id":31,"when":true}]}],[29,{"tag":"fcall","id":29,"name":"print","onlyBuiltin":true,"cds":[{"id":31,"when":true}],"args":[{"nodeId":27,"type":32}],"origin":["builtin:d"]}],[30,{"tag":"fcall","id":30,"name":"{","onlyBuiltin":true,"cds":[{"id":31,"when":true}],"args":[{"nodeId":25,"type":32},{"nodeId":29,"type":32}],"origin":["builtin:el"]}],[31,{"tag":"fcall","id":31,"name":"for","onlyBuiltin":true,"args":[{"nodeId":16,"type":32},{"nodeId":19,"type":32},{"nodeId":30,"type":32}],"origin":["builtin:fl"]}]],"edgeInformation":[[2,[[0,{"types":65}],[1,{"types":65}],[6,{"types":8192,"cd":{"id":15,"when":true}}],[12,{"types":8192,"cd":{"id":15,"when":false}}],["built-in:>",{"types":5}]]],[0,[[1,{"types":4096}]]],[1,[[2,{"types":4096}]]],[7,[[6,{"types":65}],[5,{"types":72}],["built-in:<-",{"types":5}],[8,{"types":4096}]]],[6,[[5,{"types":4096}]]],[5,[[7,{"types":4098}],[6,{"types":2}]]],[8,[[7,{"types":72}],["built-in:{",{"types":5}],[15,{"types":4096}]]],[15,[[8,{"types":72}],[14,{"types":72}],[2,{"types":65}],["built-in:if",{"types":5}],[17,{"types":4096}]]],[13,[[12,{"types":65}],[11,{"types":72}],["built-in:<-",{"types":5}],[14,{"types":4096}]]],[12,[[11,{"types":4096}]]],[11,[[13,{"types":4098}],[12,{"types":2}]]],[14,[[13,{"types":72}],["built-in:{",{"types":5}],[15,{"types":4096}]]],[19,[[17,{"types":65}],[18,{"types":65}],[16,{"types":4096}],["built-in::",{"types":5}]]],[18,[[5,{"types":1}],[11,{"types":1}],[19,{"types":4096}]]],[17,[[18,{"types":4096}]]],[25,[[23,{"types":73}],["built-in:print",{"types":5}],[27,{"types":4096}]]],[23,[[5,{"types":1}],[11,{"types":1}],[25,{"types":4096}]]],[29,[[27,{"types":73}],["built-in:print",{"types":5}],[30,{"types":4096}]]],[27,[[16,{"types":1}],[29,{"types":4096}]]],[30,[[25,{"types":64}],[29,{"types":72}],["built-in:{",{"types":5}],[16,{"types":4096}]]],[16,[[19,{"types":2}],[23,{"types":8192,"cd":{"id":31,"when":true}}],[31,{"types":8192,"cd":{"id":31,"when":false}}]]],[31,[[16,{"types":64}],[19,{"types":65}],[30,{"types":320}],["built-in:for",{"types":5}]]]],"_unknownSideEffects":[],"_ambientAccess":[[15,{"reads":["#options","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}],[25,{"reads":["#option:digits","#option:width","#option:max.print","#option:digits.secs","#option:useFancyQuotes","#option:scipen","#option:OutDec","#option:*","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}],[29,{"reads":["#options","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}]]},"entryPoint":15,"cfgEntry":0,"exitPoints":[{"type":0,"nodeId":31}],"hooks":[],".meta":{}}}}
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
{"type":"hello","clientName":"client-0","versions":{"flowr":"2.17.21","r":"4.6.2","engine":"r-shell"}}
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
{"type":"hello","clientName":"client-0","versions":{"flowr":"2.17.21","r":"4.6.2","engine":"r-shell"}}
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
{"type":"response-file-analysis","format":"compact","id":"1","cfg":"ᯡ࡙䂼ࢀܠ墠⹰ₛ⨢灓䤦栱䀭&℡ᤨ೨‶™堥樲Wؠ㰤䠧〬檧ᅎŢ尵礻ᬅᜲ╌⋈夥峴獊嗳䧊彬⢳ʰfጡ䊐Ōlဢ䲙獑җ㘱瞠傱▊祵ᄨ咸䕍ᖳ䮦嗵㢔ᤉ㛎άᜀג䀢㰠ተ噧0䨫րٔᓺ僪ö⅞ᐭ䬱怫熆㢀⃒*呋བ༲⻱拐挗笧䉬ᙇؠᗢϧ玑ᥙℋ⹌ṧܴ眱䋴  ","results":"ᯡࠣ䄬Ԁ朥ᢠ⹰ڀ■㚑䤦檲ⲐŒ≎ĸó⻀ᬵǸ吠拀ຨ㠠禥Ꮚᐰᨀ㢦瀠‣怫₱⧠ᝪ劭᫺⨡䲂ƴŔƄ¤ȄȠ峀˙憮牲凃㮓✾㸢䉧溔㤦⫋㗈L⨠ጳ౬怪ဣࠠ吡稠䄽ຠበเβ嫹籡㉮唦㴵᱀૦ᗨˈ඲â፼仂⃎晀吮㥳䰚呕睎⽟аⱊᔁ甥⏈兕ਦᬧ䲛敔Ⲱͳ敫玱畖Դ㎿Ⲏ㔊瀍吮❔ٕ垤柺㹃㻲䒦椾†犍倅㦩嬻䛈声←厯⩔ⵖ䏁᭸崹䰸㥍憅䱩玭፿ᯄ偬ₔଠH₶\"晠ȉᘠ᛬φᥒԴᒃ头ಠΔガ㐠ཱྀ‡ຬᕠݰ´1ಠτ䩠O奢ǫ瓘ዡŁ⁫യ◀[<撤梵╵Ȥᨥ⡝᱃†⼤ᤢ`にݲɸoᠥ椢◄吠⠡ⴀQ叵㒳塜ᐢఫỷ㟿疱ዸ䲍䃡ˣ⳦䂚䒨犹䌰偘ჿྚ纠牿昻倿ⓦĲᠡ≑✆碊щ⫊ᡪ✢䳷榽߿␠䘢䘵徎㬢斑հ峊䒁㳐⯩碵威怺夻䉅ൈË楠永ز⢠䵎猝╴⃤≠⠣ⲧ届嚥ᄰ㙘ത湨ੁA䬣ဳ䣱䡓䫲᫤ޢ₟僶惩倕䛔䆲㈸㖷㊼䞳犢䑳ੲ噰⫪勱ƣ䯳㘽佰⻽傇儝垗溨Р偧僱ẇ䌒幗壳帵ᆪ婯䘗㺘఑维‗ᚦ奖ǀ⁐䆦䙢䀼⸬Ẩ੪↥堑䚸V㊸△㈼冢狜徲ૂ䉱䬒具ᇉ囕摖ና䃊⫳⻒〭㪦䗪⁲ⶔ㉸ᮦ㧎㕬⃏ỡĖ䨥㹄ᕁ䂹ᙪ₱⋲娢忲䀴図გޖ炛䁓敐㎭Ỏ崔廷圗儺຤㻯丐縲⠪媤ᯨヶ夨↚Ⱝㆦヮ懆㳯慶⢭姄Ⓩ⧽␮両丠恒ɓᅴ᝱໌⻒᪭姕乔⯒⹿ᄄ椝劮ຉ嶋ຳ媑渓冕性ẅ⼋寮湶塌ᔧ䎪爅➪嘜⼧嵔ọ७☩绺ᩮ祕ڍ畀४䆊㸭榽❭√㴬㈣⓭愶₮姤⻮ⴴ⢕ô✏絣ᴲㄥ▫ㆿⳍ ⾫帰冂έ㱭ͨ᱀䏩ㄢ䌪㰬䈎␥䆨歪畨洫甸㌹憆⼬妤⛩ሖ⫴㨉呈于⣒㷜琥稔忨礢䡉為筸䖻૱䖑㢠╩㥕☄⍋㧹㱉û὏㷌㏹ᕿ↼啬粸Ᵽර५始珍‭猽㭩⅝⃩䭸⬿䭘璎⬤犋୶䁽㈓ㆋᅿ哊穂㶸䞼焣䜲甹䐝╛䯣ㅻ搃ㅵ染Ⲥ⛱䑼ᩳ㠓◤彯ቴ崺ᦀႎ捃⥿揄╳簔摹纬⪺孱✚䣵ᬝ粮ဴ䈡₍䀧㦚ᬰ櫞᭨縺䥮À㝂塦㣢崗⫦槡䲧笡ۦ伵櫬瑤䭯嘢伜㾪ෟ䁒綿磚-⨡⇐擯䃶䰢瀣緆尤㺺姍㝓䆔ɢ㮇ቶ䷩䈮懛ᅡ枷Ⱥ㝃‰摔൧噀֡岾㗆䉐水é㊅戢⪡࠽⛵瑛䊱䊐汆ɸት䑪੠摥਺佩㚧椐ᜠ䀠Ș♂ߋ⚰䐠Ă娼੔磅层ᙂ㈨椰൧෇ী㜕;㕨⠬㑐´ؽ榍䲣єࢠຆ潼ٱ䔺恡വ䡚тᅢ唿ᄆⱭ۱溌㑖ഡ䐸䵴⯳䭅䇐懆ⓧሼ傢怠১‶䁜ᅑ粀آ济⁠ൖ᢬ϴ䍨䃤˅媪槰⦐創偮㯀⁵⎞ᐳ糐橃㕔搊ⵤ啀✛ګⴳ䗱ု冘᪰䙐㍌ᢆ၄ڙ㨡夐Ĭ〥ঔல剻抴⮣壅⁰ଢ呠䮠ࢡᣁڒ᝕⨂ㅇኇ嫚⮮ⓘނ◠䲐౉≜妲✒ᑷ撫ᄁ˙⁖㝆䁫⠢⃌䀫๱孑兢炦⨵喥噏֡☡䅵૘㐷憏䩾㋃ᄋ㛬ࠧ竌⎉䩢ી਴⑔Ϥ崬堩Ӑšၪ⣸ሥ泒喷ב6␤墂択ᤳ؅䰓呉絠ဵ⬡㇢䰧ʾቄŢ䂄࿫ۦଈ彛⹵割㔂Ⓩ⎵౰喤娂⫍Ⱅᦊ䀶ᐡᤠ~᷎⫵⮉Ⱒ㑃櫉ⳋ棕⮠畨κ䯈嚃➕ୢ◱♪ᓉδ嶆浝偮ᘧ化ࢠὣ䂚၊ᒸ⪧ᑵ冘嘜哋㩣∥䐳㒼Ẫ惔檽⋴㕬ᔺ塈療⳵䗣畤䟊ᠠ歽۔ॲ埅㏍䳫⭪倭畷᳻站፽⡗⥋२⏋⭒僀绲V幹㥺㬝㧷ᑸ矚䴊竦樽滷䀬ᠻ䇅⧨䍱䪙ᐦ㫉䀩ـ㙼ⴲྈ䋒䡹㊱怤䂎吉⫎⢼烥౤俪〰⩓㩦ਖ਼Ԯ灉曩⠥˻ᘘ劊⹲ுⴴ㭢噂牉亊涣㥥䕘冧狑Ⰻ㑖佬ξ夢効ǅ㩰昐㭄ⳍ䩙⨠紷ᚅᯓ绔沝ᅲϹ吓㧊ܫ⼵焙㘎欷⫼Ⱅᷲ㥀˺淟䞭㼭䵯㒩紌⺠悕૰ඎ嵨ề㴧≯続瘾暹ڳ漭æ⏱垈ီ᭿㨡㋒㛑䀿⚷泭九礲怓◺ޡ㣖ආษ欌囋ⵍ䱱燂㏇䏕宲㤭擺伖喋⋐巵ᇵ∦㳚䒳歔䥬䶻⫅傿榭Ḉ潭吂㛆禜㬢࣮䥹瑦明廻橬篸珯嬛濋䩰ఔ羗㰞怺㨀ᯐ揼㚬伢᲏囍٢䮬Χ⠠糊患睚禾㢢冂䜰晭䆊෶梺䘌ᾢ屛ᐅ忶懊坬憓䤜໲䒀⛦⳼婞斻⃦䲕涙㻯㬐淠ᣎ燨ᤓ㹔ஐ㑪䊖ᝢ枖絴乥澺真ḳ㻳ת㾊⯏☯㽍㔖疰⼈䏲婝䉒㏄㊗暖ᰃ⛭፪㜖䎿㈇᤻坓捿㬜䦧昤簿絠΅囹֦楧悔䰍嘮羂༹疿㖘⽩䉛ᗩ楽瓗ᷰ疷㛄⹪桾㞁⽃罝旹㱓ϔ⍄㤯璪窏≡潣眶፻㺣ᶋ盙ಽ㛦䂑ť㕱䄂ۭ庉䬀⩻㏕ֻ㦧殅஖盕㋮ു坟⇬㩛沝◮熖咉䪎纮ᤗᓑ檉Ꭻ㫭ઙ簓㸖伛丹煯挑⹅䑽叝忇Օވ匯Ⱶ⚵縔ଚⰮ嚛␅㽋喕䞴厮த硌櫬ᎍ䴳坼㧷徛㝟㜫㐢◕ 恍ᨆ෶稼枴㢳ႛ侅徿␏侮⁾䝪⽫圈斩㲄⦜⢐盛㘉ཽŌ氙㶰綜ޭ㫷㫜斚甚咹嚭琔՗皻現矒㮛僵䕣㈟摠É掉ᮅ管䐌玍ᔡ礝兴᪮㭷㨁巽ᐊ孬⮛䞍㼇✢ᬹ䌝ᇊ㮈ٱ䇥和敶⫽䇑瞍ཇ嫧䘍䀅捞笑䘬栲Ἥ㨣䶼ⰇὮ槇䃜熍㕩㥎䓜簏嵳碏䫜䰶⼴妿䁝䒁൓᭗䙕ᚏ䝤槹岣瀋歗奰㊽䨍❁稛䙍ઉ瞀寶䪝ଉጮ㩀㠍琻枝Ֆ孝̎⾕篫厜䘅惂匐㵬斈㽡и㸽⠁⭣宨⌕窥㼽㯵圜܂歇磟堔਺❅ڡ嬄‽⃊㩛䰼㠲孨ߠ㘣㊍季愈ⓣ䓁䂿ԧ嬢ࢉ㮜ѧ伌刌捒ܳ䊢儲僄箠╝ᨿ第秘㦝ᘺݚֈポ᰽徎Ҡᓜ⠂Ⴁ֩媜㌉焓稄㇜凅ჶ竨⏜瀉࣫㣙䐩‿澏宙厽洸森䙠⊝ి丹礸㈢纎位䜿嚝⺭ヽ秅嚕ᦍ棧Ҭ₃㘼椉嬨ㄼ帶垊娘㛌ĳ㽦寿僼᪌㞇碕亃爂͏禅䠝唲:∠㸅Ὃ㞅䓰⅂甄䣔䗍䁰䣁孌䖁夣᤺䃜節㋍挵䄅头㱝й༧夒䝈ᄺԒ㥌⹂樼䒢⚸⧂䌰ビ䜸㩍ᬱ悥桘㘽眸䝡䘮埴Ḳთ䑗䬣㤃ᄋ᧨㏝會欥䟲⻼䢴ⴺ㯌▲ᴻ攆㨈⨃洃伭⟯䶣ఎヴ㪒㛜㘶᜻䞅䛢抴ᓧ䟒⋣紺磑䟋噍縻坿䓞怃揈Ӑ䖻九વ㝋⃻兜怿䶚䓂ℬ梿մ䞂⍂ㆽ䣷⑨┍Ⓐྋ塲㓂咳ཪ䙈⥳䨶ವ䛰㍲㲻墶䘸⃲岴㤖إ壝㴴焔㪉塳嘇㒷Ѫ㌣ሺ⪉䛪㚃㒴೥䓊㹂檱傭䔓季碻ⴶ㪺㾃ᖸ㢥硐㺕✰㢫䕮䬃繭㒽竎☂⸼洁䞎⌽㤶璺宋右࿌ࣧ秕䠳〇沾箢れᮩ₰ ྲྀॾ䚻ⱦ呎凥便⩇ㅎᤳ䩠槑煊奪噬燻ϩᆄ䣬崹㍔䅔䷬糤Ꮱ䦿䢬砆塕䦝啔细׸㹺䷌罄硐⥛䢔䣅ࣀ祤䮔构寯๝䱇ࡇ筙⦨䨼愘塛ᇅ䬿Ḹ癉㺆䡘渷壛䗸⵿㹺ⵚ煻燔旧睉奄⨧ᤴ嗬Ⅷ䴘䨆ɋ椯瀤桧ņ租盗౤ᅑ䥿亄倇⍏礸䭣⊄煈ֆ⿻㲴卂֥ཬ䴺㍘䆅ಛ㰵㯱ԣ䪂卆ᛡ冃䳢古杇՞⹘潅歏凍䮷▚ᵙ燮䮌堷牚⦍灇㲤჎䤥乢浦僋朊䤢燄᝞ᥳ倒猦൝֘ⱼ疛䵅㧂甲綦湇ᙑ⢪兹睞喒ⱜ䟦㗫燇俷ῤ䉒稞係渇䢻縯䪤䀢䡦嬙坧㺎䩰儎潊䙬ά妩ྐŢ吳ᶩ⭍㖘ਪẖ⡈㥬઼嶹ફ㦊⮛捕ࠫ熏䩕▥⋉敦੢健竭䥥㴺弁縕ಕ䫖債ᦫ円䯊᡹啩㆑⫸妕䃑橢˂塅噎牨᫪呁૪塺籄宁熑喘䫗ᳵ柈⮳叢勵ੋ㕧厴嚙滈幩巢ኵٌ羨㊔怕晋亏牶傪ፊ扣᫶僭෋捶櫳ឡ牯涇ᔀ埪թ瞭⏣᭕寍ᖔ犎坙峋ᡷ⏤嘵㟈㲄⮯掭㬐綜⫆፥眑継᪥卭⽌͸尘勭ˊ䕠⫺ቹᢎ煹宲汅⒊婸䭗ჹЕ湾抾婁䷌嚡᪞ᑭ潩疉ᨣᕱ糨ᶰ檥删ᇉ剘歾⅖㡩䷇䰔坕㴗卷ᐟᗩ嚋୼⩆ᷕ尪嶾檨៭犭㦀孈៍礌᭬ᯎ嫱⢎噩厅叞禋炂婾嶭։㩺孓嘕婎░橉媕್୲ѧᆍ惍Θ籭婥䬊Δᮧ嬭๮⺂ᯱ徍和㭻婽峽܍㝧孏懵䊊疏婩喙㊎瞍狉嬽㵌敢㬬僕ډ➖掑ᦅ偋㝩ባ毕ȭ獩ȫ偍䃭殚⩥底⃉噵孅冕樈㭯␋崁ۊ掔⩵弍ຏ⭷㍕咵祪羑㪟呹Ⳍཱ匎剝之ྙ⮘思ᬍᮄ孊囙㬭坯⏱匣嘎䃫㮂夝揮徣ⲝ嫅彯⦕犕嗅䇈䊐檣屲ქᓙⓀॲ檲ⲹ䔺▴≥㓒䕀⧲砠ᗏ╰⫤᪶ⲹ䕝䙒ᔡ8汴૔㏆䲾䖏䂂簷Ĳ摶ⷃ㹪壆摂⏒罃沫.ⶂ⎶㲍旮⦒ᵱ㤝操ऒ⠤஫旅ⴽ㟯䉩㯯別┉⑳᮶媽㰏ⵣ筗唝䡏妋笓弝ᝌ羀㪰塙綊䮖ؤ吣䈻敲章㔍縮䥼᪀㻹扪冔䌲坉绍℆❫偝⬏乬寖ឣ㢏᪐ؠ㮳ਉ፜竊廙倻岄䭑咞᥉ഌߜჅ益⦗宗嫣⩣穦䭘㔱浍ό歃ᢽ⍎彤⟡嗖梻㎌✀㦽⺉杲❉῭㪻絺ء嶳熌ᖏ✎㒍ਹ⧑✻唣嵓儙૆㎅䗀歬動嗽⌎峣♢㓳䨎坡❳廳垌㳷⚨㓙姭ღ籱匓㫎儉➁ㆭ䦿㲏䊆㓣₮፺䮚峓␊烠泠ऩℍඤ櫆搳ᮽ即峢㔶ᰏ泥䪂㡩ᾼ玓笲㉱ό崏毉㰳缏䋢牋弭玊愉⪦ぉহ儈勞㮭⹿䄕ਡ㒣⮺ૣᛒ㛑㌉đ宕ᄭ㲽๾圕ባ纻ᄊ᜙᭵孬⬈杭ㅓા䳷宸㽓Ὤⴛܯ尫ℋ⳧猛堝秉㯂歬弹ο➃竨檓抬㦞㭲㇋಻䝸ᝥ㣮ঋ䌞❺㨵㞿婲婻ᮋᱼ䩵⟛ᠫ搿ⓧ䫯忽ᵺ㴅尕㸭䑼֑埚㊻ॹ宐崍嵵㑹嬚箨嶻⛏ᓦ㯽ᷝ㦻徾箩䀍㣻ʗࠏᨽ*䝰ˆ屋罺泵箳寓㍋❽望ㄻṾ玔ல㴅橫⓾㐃㙻׺䬛௥㧳㓿ປ㜾坋䱻⽤ڵ㮫ᕾ唗檡㊣ၸ✙㟒奻፻㓡埧哻ࡹ㓵眭㤓摾⍦獈㦻⻺㞊ᶛャ䕈ዪ䫽㈚ቸ烹᝶㊝彽羆杏堻ᶺ⵾柧樻痿܊㋗㚓㹹䜞盧㣥揽懩⫯ㄓ䁝櫣㟏㸣䛫嬑ؽ㇛✐⃺垊㡋⏸洚䎺㵍ၛ͹㏂军竸⌞ڱ㺋ᑼ䈐柑㍣侼眗暿㗝妹㫰瘶㪧出ਘ癉㕫⳶䊍ហᵕ㽸ㇼඹ㜎ᗹܛᜮ㧫ⵟ䓽䯗㮽ஸ羍໲娫ᅼ廿䭠狧Ώㇵ圅崧䠻೹➓㤋徸睱㚜篽ᱝৰ࿤痑䥙甐⺳㈧X喂乀獋໸㻷ภ缧㢼ㄗ掔纙ᇸὠ㬯㘩ⱚ娒⸬姺㭛䁣乹剧屍爍䪖寫棹⓭ຬ睧ᅙ㘐ᯇ壻ᥚྈ⹓㋝㯽僦伿㾻㹝⫭➛ዓ䵻秤ɋ㶷瓝ྟ砄睻槛䧳⬒箍؋㛸⾷宛滺拹⾮㿻ᵜጐ相㚧使㼗噇㥫帻᧫犇㌽江⃥筺緓旼ሊ盚私Ớ枈㱜纓塎稐澜稛ᏼ㈙㰍㖷ß嶕嚏㫇秘⬂潵圳˼℀乖籇歙☋ຨㆷ珸ᄌ仁㐷㏙㛥漦㡳ᕘ挍瀏㧧㳼恥⽚埇ᑚⴚໝ㰹⛴Ѝ暹㨯炿Ѓ俑⊡ヾᐙา㜯⩜෮㉐秗ᒙ姴稠㥗窞ḃᾆ玗塟⨑⾙祳ᗙ㼇㮫㽷ᇜ另ۤ玳糈ḉ渭窛⫾㈓ṧ䉅㚞廵ޓ㛇㞍䗾ួ㴗絞ఛ湫㟶㯮縈㫦冇㧺欃⛅瓛ᦞ܇⺼磏ߜ滪彈灗㷸氈彫㩗悟෾幑畗ྜྷ缑弑痯㡙䘔 绋⒚◰ḭ刷᪟淭㟦㦯ڝ㔎⼇店ƿჵ滀睗笘ᐙ幣稍Ǻ嗱᝾碇犘㘘庺绿㪎䯫ᙚ申ⴝᇲ徚綽⣻㾁㺮屿箞㗹㾕穞綝于濑縷ਝᰐ㺻耓㗞殆幉熟༛忮߲ጫ狪埭ཿ涋㈲䖾ሚⶇⲠ㺤竘ⷧ㙌㐖槩ܶಥ焕从睈搅築亼ㆧℽ⊝瓒淧⾅壬喅墮帛㬆⎡绐簇沟⇵װ緳羕粟瓫倡猙ࢋ⿇Ố㥯揯㰢劵㿵筻㳰๧庮⪚㰈柍ẵ篛搠桽А⧸㼫ⶴ睥偞粛 䏞ᚵ㮧沠寽⠩ᵧ歕絅瑨厞筚昉俜廠⨏掿㋝溒偗㬺ȯ〰ⷞ㴧簆撨Ů筪滯Ⳍ瘒㿧䞒̞㠃丞㟻␈ႉ㻿禃氟┅⼒拹䃋紹皐㴂糚៏瞤⹲⯷暏ᜢ緗珧㵡㴝嗋兎多〷歟܍䎆Ųᕩ੣ࣾ利ය⛔Ӂ緳䲇ᇗ⑍ፀ䓃è♃᢬㘭ප†䝦⠳粣儡䛘ሸ䊃ୣ畄瑂挭䣝ۑ垄綱⴨㤲烪ፘ枒ᮬ㝀ⱁ爤䢜㚙ᜡ疸ḉ㿁š孓⏟ণ矱㧹㜪ɿ卷䔞娤ȿゃᙁՐᅀ䬢䜐㵣䞇㒴ଐ㾞ἦ圇悂⻢每揗෢⼑矣卛䋂࠿埞澘❪涿広碓检攝䨯ᗱݕΰ狨⿊團琿ᶡŁ焰ᷟ⸕␪䏻惨沙囐⁶昛倀恭慗礽浿೽༬⑄圼淀ༀⒾś圁義㹻ܤᤀ廽㡗рÀ⍁ㄤⷾᤥ䀷ႁ⹨毐ሓ᱂ྗ⑐㮊崷盨㔱త缅䁸洟㨤槐堜ᰓ⟫㽃Жਗ᭞數亁⎱繤䙃扨恣沩࡙ᮑΏ琘ⷡ䉈丅Ǉħ牒ᖏ↌⸓ᩊ焍⷟㒀䀁⥚⇊䯓应礪ᐏу␔䁖䢸ͪ璏䕡ㄙᄿ庪ᄾ䗂Ჿ⊍稪橐悬綕ࡷ䳡ͥ崇毊帥磸ᘐ穂桷届棸͂င␮㘤愹灼ŏ笘ᨐ殝弭峷烮⏕ᜏ䩮殈̺灷幣笪ᓇ⣂倯ᯨί䋅ࡤ⁾奧嶉偮↪䕮懐䓝在۹ᆍ≓৤℁๻緦硡ᅛ妙欻ᎃ䖫෸ࣇ͡ఄ㠮ⶫ⬽嚲䔆ᓨ徣簩ᵹ壺㕻౗嗆ㄥᨊ㱺⻜䭨ႭⲢΫ婌⢺挽ໜ㗮楧栂箴煫竒ጿ⍼ޮ汓ࣽ䍂㍼⽱泦崋俅䇦䜎ᑗ߃ྪ擱䂪⍅㒰㖡ᩦ ᒈ煗䛚ᩯୂ栗ᩃ⤇拉ଏ宱d∱粀㇝䜦Ḩ歜憨㵨㢾㱧ௌ♑㨛吼䒉ᛴ✧⏣⢔サ⩒㕜ϕ煌⨢̧嬃呲ॹ䖰ᗘ凃Ҭ慈彚˹ࣴ⼩武⤸≣慘祜ታⱂ摭⅂䔆⏿甲✩䚹梸㊋焽䛼ᎈ它Ɔ織°捘䢠㮩ࣥ⼾㊄勀┩Ἰ䢳婮䅕㽸።ひ㙬戦㣉ߛ⋰箎ᨇɜ箮慂ᓫ⎯ఴ⃩勥⬼≣共㧽洸寣专ᏪҺኞ༔㛱桸礽Ꭻढ़䞶៸枳怯䡈坾ᐆ煨㧱㒧䜱䢄焦㯪ᢸ洃ླ緿捹沄䨰ㄑᶤऊ屻ᜋ䝙様禢✯痺䄂⍪䴔╞牧環⊖⨇䜅ሀ倳繨癲擛披๬Ⱆ䰸ᲱᎳ䥡䖅ᒘ䧤➯ㅎ喘䋁ࡰ㌑ឧ碿Ҋ䄳䑏愤彲⭪♟Ùቆ䬧䪉ሤ暿呥䤫⠆ᓔ槂⭭奅᣷ጠ㕭帹兤䲾秞⨅䯽湤擤ඩ寸生匽県㨆㿹ᢻ摫䥏䔅梗޲ᱪ㕐㣿ዺ丢⁉⻄攵窏⤩䜝ၔ棵ᇶീ̷ཽ౽弮₅瘼劉䇊⟭ጯ⧢֮ⵆ擔匔侜㒹穅ರ羾⤸碃Ḭ篣圐◿㢳取烊⤹櫹紴㖹᧗☢ᾔ濜屩揧䔇䋬䮚ⲑ࿇㪼暄㹺ԗ⠔河捯䅒㓡㏆乢⑹䲅䖸婩光ⓣᵌ竳畫䭜甍厬䷆㥁窄ີ䙧慘暋ឬ焄⸬ፍ碸䏉皨⊹曺᪲ᒟ然暹᭸䫒೭孉䴐ቹ䤪㌁岥ᔲ᭖Ƽ旚3㒳檫቉㣌⊴䴖╩㱥咷侦৩▁ᠼ囒᢬繟ⳤ㌭俟仚䤄㠽຅廑柋Ἀ従২牄㳰䎔ᙆ➪儅㚵籽楟䠖ၷ⺓揫浚沼挢䮬⛎嚆䒼癸榐◕洴療淮ୃ峱㌲侧徶梅▿湠ᦇ䕽⛤痳ᖯݑ⳽勱䡻媞童掱嚊⦏栃Ẽ掳౬癀洙㈥ຂ⓹僧㲾㙾礠៕ἕ㯳ㆪ⁘⒱㵢䴟ᶹ㸻䢢⤱⇢᭴᳃ᥢൂ㒪⍒ਗ਼੄ແԺᨿ椪䙋ဠ⻰禼崬梿⍹䤬㞹ᆄ↦ဣӅ䒃ۚŐ涬匪碱捹䉺ᄑ冁厲岂塳摾䈘杼䣳෨㡏䴅揳ख␹⾇澳皃禇ضႼ䯒灬ཙ攏牟俢䉙ቄt瑦ׂ朵ᕤ師⭫˾攕犷䵺怞嘄ⱶ㆙䖴摝ᦗ㢂㙎⭐咻㋐ⶕ䜥⤙渉⛘⨀ᙿᔴ穅ⷩ棝崘向ི➑ἅ㒹㢌᨞㯣ᾤ犓ἒ㵞椟玸瑎♙㖅崲⪋稓枢椢䗳偈⍏彥犇兆⮙洅缰䢐◐ִ屩ሓ塎՗ʪ爨⭓䕱⺅唰岎৉䠓ế㚫ㅭ払ዮ珰䣲㍅君ᱳ䦊Ἆᘘ偲䶜㭯੖择獈呚㇑〴橶煭樍䑔喔曳杋㥓㴟୭乡ⴺ吴䉰撇⧥斡ᄿਢ㤩䅎የ勳౲㠹㦶䆲䊑懞晣‌澓啉ᣎ勠峳佪㠙㈅㩼囈╞晘嶄嫪楫᳇粫䬟益⯑ᡴ㞹䪝敨᝕ဤ䯲凯浗勦㉞⣰㈩㐇ٵ䂔皃ᑗᅒ嫳䷨ⅈ䝀⮔⡹∙璵ኼ繠㥰呿ၪ儒䵋䃇ᔋવ䨫䟅䎷➹⥳䗹ᚂ双獫㺪泀䳢䯼䫮⪹ᴆ㩵ᕴ㇏ᐩᔗ㈒犭Ὑ挓犢೴㪅ᗦ晾䢼⦺䡅៪吓咒據኷ஒ⺉㽅畴癹ᕩ◽ᓂ嫌婋縭㫝㋵䖵⼵⮱屴垿䖜ᖤ呀囲益ᵊᓌ䬁按䳅⧶䅇ൽ窉啣ᒹ敼犥暒䥎䭕ங䯣卥t浵睜昖嗄嗼狪ˌ䋃૿䪃ⴵ⋑䬶䥲䙶㘳旆圷⼣燩᳚ૺ䮻⤂剕ᛶ檸⚆嗑ܞᏜ滋㻏櫈ˣ⬰ࢩ₅⢵氾㕥凉祺嗂戳㟬ᱎ㔝ଽⱑ㉹䛴橳ᙼᕞ䠞ᇺ䰽⑨ὀ᫾歠⮾ₕⱵ孺喇啂哔却截幭ዏ᳴㍪〕⣙炶㈼嶃夣⬆娽ჲ⩎獈ᴖ⯽份㥅㰄祿嶍㔹៶匊嶢⇏㽌拋䯖⻄⟵㶴广ᵱ⦗囯ᑊ䗊俍磏ⳕ⫿⫃⋲ቴ榴䖏㹒堃↺罪⟯᝕櫕殔䪹ⳕ氅ት敪◵噌垸喣ᩭⳑ⫆歯ⳮ⯵展羿䍿唦唱嶬縋⒈婜䛶ኩ䦡㢙烶捺榑ᕿ埱埊絃ҋӅ䛅櫸氹⎭ٷ⮰俁㖶㭡凂䮓Í嫊嫉ⰽ⹣㾵杵䓼ඝ䷺㚮囜䷫淎㳚⬟毪Ⱝ㼑ἈヱŰ畏咍Ꭶ䧽㏴绚䳽爸溫䅭ፕൺ捩嘌㛎吒䨋岌㧂嫠ᖡ⼖㕹̴▲纑産噩呪屺૬⋐暾汢檾⋅䩇兾ᎉ斁喧Ꭺ塢凍䃋囻䪊沽㮙䟅ɰ歡⦉㘿ᵪ偳暉⻛⃋ᰓ⼮囙㞳䙳暄敐㐫ᜦ缺ࢌৗ䬗᪽⽷䯭瑔糿歭ง埑搶崋⤮硌᛼㌿ⴋ㎅ᣖ斳熚䴳嘔敚䣺㹩◕甩婠䪻㍕㌄ⳳ䮌▙㟍卒曻于ᗏ⋲娯⽋ふ䫗մᶋ痱㑾冖冺垌⧄ʲᰁ歃㼍ÖỶ㶅⥁柦倲摃⎍仍ຮ刷Ɽ㍍⳷㋷᭸ෟ瀴ᡃㅣ≓ࢼ⍊੺⇁㶥墁㩠慨ңԬ䚂ౄ汉㹣䋉䦚༁㿁挻䡿憈巃٨偠㛩ጯ壺ラஜ⚱ↁ䴺督ᅢ䖋Ո彘櫺泈㧃䪨㱼楊䷭▴價獥懾㑩尼毻䤏᷋眎㵉棧⚙⪷ㇺ厎᷸咘喦ឫ纮凛ہ寺⺽⥕ῶ㭿平ශ窹否䳺₊楷ᛊ尒楗⹾湴直䎅崾㐽厎出看擋紋䪝氫㧽䀷凰熑ാ矕垖姲ྌ凉໓媩毳⥍᧵擼䕯洠㓧叴䏒㎨㏊ॱ䭀楻㤍存ቻಭ稐㜎厱⻻ᨏ淜烻ȿਿ⁍№ϴ睸济矸媪䖚્寃嚺笑每㙍楗拴璸ᅄ疻ᔒ䦚癏੭狠᫛欙㔱䔔ᇱ嵯ඩᕙ奺摛ࢎ䏏㛣橊櫏㈝箕⓼彲㖷噥栚箛↌濍圍篋淋⨥ᇶ᩺浥ഥ疊媞揫垗Ꮡ囐ۉ⾙㪍Ⳗǿ❸⺙ࠆ哪䄚Ⳍᯎഃ㮀洅∽㔖峳ⶔ緿痣尞䗋喈◙盚剏७⫹⤗ᾏᖄϙ甏匡絪瀺⿑滇媻槵ⱝ咖勼㎄淸ဝ巾縛䄊⟔་⯡殟⚣玕桜᎗㧈㘽彞庚Ịₐ绚媪ㅏ㴥Ⱇ⻱ð㘜འ㲁氦㶌槌⪳尀ᢊ⅕儕䧺潥ḋ眝坁䵚č䷉洙寨䒲㦵⋶奾℉㔥㗈㑶䚦䦲梐罚母殿≍ؕ௲უ㴼໕ᗡ卻㋉㗊攋ࠔᠰ滣ℬᱚ㮁ᴮ瞡或䨪᠈᳙䚬嫬淠恃搉ᑗ罪䍻啰㻁䂻㐺ুᇋ㯓湨簚႖ౘ澀䌨嚸㫞榛⼏៉⛌㪸ᬗ㞝⌗燰Ĉ䎐噴㠲柺ጿᢃ㶔嬷⶯㇃礖嚄ࣵ倰㝍婡橦滨淃冸䛚ᳰ柃䨤瑔䤍淍༬ㄎ䙧㭌ş㌎歞勐籍䆮汘Ċ㦗ᚬ㏆瞫戼⛃憯䘨歏㙣ᰗ涷㾂ㄯ睐㲾攧✏㿝ữ簈ᶧ⇕㦭㣿佨揥ඬ㬓ᦧ㔾粆㇪竀ᡧ⵭㫆Řᮀϋ෤ố畧ᬹኖ㾚䜖᷇⼣䂮篽▸㩫㟷ᘱ大滌䒅ἃ΂ẫ˽洮቟棳捨丂㬑慛᤼孋媻歡⧛㣥䩯㷼綞綂༢ざ欦悿㢃㈔ߞ榰柣塮䮰僢ፍ໪ㅡ旧⢻ઝ䴬筅ᰈ皝᥯坿羍Ꮒ๊㾼瘋尿㝧燗➈䳴焣ൔ屟玂捨痌㩮凇Ḹ悔榮竹ᷟ㪑է㥖㏂洦瞼㖜䰛֍⵮欎䛇溔歝坯啓㔏䶅་ዞ燆氈墍滾تᥨ槕⩬厹㩡綔䴢㰾宦唿ῂ㇫篖ᦤ珝㡯ፕ㔈㈦༪㊩檚㜻䒎爑㋁䲀抳勬仿⽢吏ྲ偼书㷋ኋ㺻ٕᡸ歳⫆竵厓䎱䱒㴹卆喼䲛憤枖ᩬ溵㍵ɔ杩Ղ᪴ᛮ祢ᴊ呅䒅अ濁⟄䘴׺凝⑏䧐傿ᣚ穐䯎㈡䊅氷㻄恏旵ㆲ嶂ᓋ兂侨猩Ღ⋍㯼㙸⯦喦粁䴈獀簜實氛圾淟ᧇ➚ᩌ棥绷Ṗⴚ⏫丁天灻ᠽ撍⧊ᚑ淼摓ᩯ畛唛甡盱忆牺㶹㊁Ċ㨺ᤄ槃ԗⵞ瓻␅坤㮹姚厸᚜䖹筈墝㪫䗭ౘė叟埩弹砧ᮻ炐刟䝤ᴂ睭湍䍜❣旿啨㹖溶堿᪓狁曹䵬祱屍ٖ᳽匳䲱㮑抷眺䪘姶ᛄ妘緓䵌坙愒厞䴐῅綆缹溌昍⠅ᣌ杳໬偕㋭⍿໒㶙愇㞸坑ৠ埼嬧⬃㥍党⋦Ꭵ佉㒚乆䷪֓槗䠈嵼石痮䥙䞙ᏻ䷑㜵缇ุ₅眅䛃᭟ⴣ壬泝ӹ匣䱺㼩厶л曟繷឴ᷔ惋筮❞ᔜ⏞Ⳛ㋅䪻㢾喋䖢❧伸紓廯梋ⴋⷱ⿴撅䎚♽ʝ嗄图渻ㆳ滮盔ጃ溹⺭㤅娓㥿⶟ᗵܪ归壋潍䣜嫥ଵ⿮㞵窷碹֎嗐嘺媂掓曍㝘㌌⭻⼛嗥ጇॿ劝皻堚墂淝孏卸䳶⭟⟲崅疒ℹႀ⧬晧楣ಝⷔ⟱ᓲ䬬ྂ㠭寷䃸▅⪴㫲奴潫梌೐泱⌠䳖㦕䫧䅻熙廩ݹ墪濅兏籐㤗囏⵵㼕筧獺禁◿嚇ᢥⴭ墌᝙奲ᯬ湶さ穓൹炐痿䞮宦枻䮴㓟朇叝⻀㹟㍇楾ও瓇埒峓₻糴也擽䶘⼯健皇㉺綁槃䲵尖㑭ᴕ嗔ۦ寍䶚㨵噧慻殟槈圭夝壻捎秔曹㍔㙻㪵悷㛸㶄☖♅弙㉫ڎ㷙嵬䮿ⷎ扶桊斍于䷶坣屿⳻嫎擱䛷䍕佬㇭凶৻㖞ก歪ᳶ畛揮凚㴍歚汾㋽羆㣸㮏ෛ枽彂ۭ傯巖猞௥渱㎹濖୼㪔喺㛑ᵶ殻᧌棞໣㰕㗽㖽渃䝍⦓嶳㞤῾糃Ə叐㍱箌淹㉕䎷໺τ㦥皫废㒝㹗⡖弟嬻渝㹵倛瓹䮑丅䘯姺碛⶯盚漛嵐洏㢽槷䧻Ě綫㙯ᰊ竻班ₙ厵獙泾㥝亊፿䟧û᪳瞞繩⾍㿔⋱⮞洼Ṳ斖⫻梞Е㜋将簧≮㏐缓ଡ䲶㽑䗶杽熁庪䛰㫖稱竎㹙懽⎯⽟㾣䜻勿⣖ⶲ砅嫆榋斍ϐᣱ寬᷄㽽崷෻औǌ㛁嶡玻ᣏ俔伉孀澻㜺䇆嶿⎏⎽ᚦ姡绻椿㍴省ެ田偃␆摎㑖劖㭄㔇␓幭桻杯琜癡䀙戠਒Ƈ°ᙽ́㰫榔粑ਚ㍢ᑋ嗒⑨ࡸ㣹֭㭼㝢榁礵ヘ冋僪ᚼ㉭䟗摚⾛淲眓ᨚ耛唼噼໳ߕ消竣亯߾ྏ㘌࿹婑緛⶘႘➟ޝ㛷帽渖ɿ徔⷟嬜᳔砉㤼䭸弇簄澟㧱䋗୾亐ᶦ俴㤎秇㛶篔㴖孭淦㄃睮疿䞏右༰㽑悽撌竜ᇦ㮸´㙍溗卟掍揞篆孲搛⢯⪟ጊ杞⿴篁据♞洋ۋ眲嫲扝焼⋒㻿㖇漐痽勧䛫゜㪻瞎㯞揇޾⚞ᜓ枆囬盖泶ὺ⤃㣩稣弥ⵧ䃬䂖໥䞌Ῐᤣ緷僞⧓滀柸彳ⴋ棶ғ㧠簈Ẩ縭娪ᣝ碋௑噾㤮划戮䪟Ἆ簓ᶜ硫泳䓛唝㎠⽖㭙砷Ჺ棖؄㭪乧匽摶淽ᴞ䂶掣ᦅ椧䑾௷峿ᯃ᳗傓䧆䝜㾜㸇༉檖㜷⎔ᒜ廯宅浣兽䱚嗾澈௢癸㫙死 ⳛ圄᭭ⴔ篋亳敮㌚䧃⻌㣚攻毎ߛ㇯᠚ὺ維咯㓉䤕㫃䘫⮾璧ॾ㺒ᔆㅋ῏㈋堚导ㄇ殪⼝㠶窷抷农㻱敐巍㤻弮㇞ῌ㪭⩱㴅摧柇᎘拡䟱盺熻䮯⿾卼叠㌆崒祧㖾䦑娙᠒Ạ獵孮ၜ嬘ᮡ瀕忨籗剧疕ณ㎷ὀ經樯巛崖䯌眾㯡撗簯֕Ӌ寊ឤ㑉擏ך୚㯟倅㲘枧彼媒仾枡岫㗋絏㌾ć㯶瀗㹕湗⻼᎕昏㝱溊爻䙷㡝排箧⸫嫍抗ɽ➔☕ᬠỳ㸋䚯䫟峪䰅濸㿙懗㥴ෟᷳ焦彦稧沏烟瞒޾湺䣵瞷㏾㆔稀坳滜珩洗䓿ଃ玪丶㲆䦇扌徒◨䶓岞窧仯⃘ܜோ歁䀝燗پ⫝̸Ͻ༽⾶〻傯䟛⌕㮦紀篖滹਍ᄜ棻簙尩畋䘾㋚戟琗渢崝穯䉝喖۬ཌ㱨稻䧮ᒚ穗㯢䭹㨹澝㎏䶜᛭宎㿡甃焏盝ǋ䟔枨㷭璉䴼⹙Ḉ叟滰糶紮擜䨁㯪⿟㸹砗฽↔吀ཕ浒爧昗ⵜἓ㗋噣槑挧竼䌐㏩㦖庒㊇夎摛∎ⷫỡ䵍猳⽼⮗䐝佀幙筇竎㺽㨟្ὗ㴓滩⩝瞚Ⱏ垝氥窫壯⟛嘛᷐彂Ⲷ櫼篬㲘⡹⑌睞㰃氇繟㺎砺玢㾱呇㺱罒奚㎌ᘟ䧰擩⁹䲡Ꭵ䣎筑༏ᶂⲎᢜ஺⍐ҥ厭⡼毎ガ᠄⻻禽制姰㰅է㽨戠㯾ᵁԁ僐亲㦁㖥ゲ㒊⼣澑ᶡ㏢䐷䤛᢯冕䣲㴱㍨㬹㊟簞✷ሄ睂枬…磰⹵ᡨ㮫濚≱⋵୙炦䅦׸㴈杈嘪䈺ࢹ≎ๆ䗰ଠ尤䀠pᵠEɠˠ␦ 傅ᇀ۾̀ᠤㆥ庚⥹⁔ᑜ弁彠Ⱑɕ䆎癴晿嗛ȍ⟼忦㱳粏⏄㌙␗俟娬碙乾媘㈄篽὚㩻侾㙜⾑௤䯆㶶拯劓᏷㐓俚ᇙ緧㞿樰ᜠ᠗Ǣ羴䢈㣞匙䰊窙㼵繷烰喜␮堖⡺翲䏏䘠笙㊠濩幂ᱽ皯傎璗渆ᯉ常爇䷞庙ᘇ帍࿪絒祋䭌甗ㇵ㽳ද㺻竾㸊䘋 ĩໄ㐘嫷䠣硾ⰴ愞梩ⰸ㿛瑧翯怰㈚灤〘绥稿穿妜吓䰺㼹綇秏攸稘᠛ኂ縿㫫曗≜榖矽ᜥ㳕㈽煾朘㰉懇㹀立活᫝〚搟᠌㽝㎫䨾Çတ㪻ὓ灁粇磢䈇楢቟⴨䘜緒搕ఆ忮樦羄縪緗篦䅷曏困۞ᎀࠛࠥ氁琰忟偣㺎呖⢻獏愽姯㌾ᓼ帚潳䞂㿻ⲽ彰峞㴽簙烑样䈳ޞ朌綻ے་濥᧟㾊爠ę潘曀6㥪㾷ὐȁ籀я癪ӟ寂ଞ熝簦ါ䰌䁉⿊Ĕ缈ˀʀ৯掘ܠ纞㰣䠙ሂ娦㸯⠬灶Ⴡąθঀ੆࿮ࢡ岔戦䐐䠷Ὺ⁴㾈ƈ僮⣠ܼ՘ᴬ⎡⢈屰怮〇࿡⁲䃍绊Ϳ⇀೯憠㭟㘡尣笘ࠩ秪坣侠んƶόֹ猝溟䧯֞᝜傹⠭⪍懮枫㜧纍差妻皗欟兗㰞瘣刻Ⱄ༃濸۞㭟㻢ͬا猄侀㐠审䤢紘尩䠿灎₀⃑㺪ʳ筈൯曀㞟②縝嬚琪 ⿰恨Ƹè̈́ழրⷵⶡ帔洦˧5桊o₮䇛瑜ٽܐ័㟠䭘庣У搨఼ࡅ⁮缭źς؈ඨ᜸ 亀䒣ତⰮⰺ䡟䟚⃅溹Ϻ㬉狡戏姍ଶ塽砘⿔㠈᯾㞫å帶峊ح㗨ᨏ䰟㟞⛝擑砯曏恘㿌⽱绲僶գ⃸᭟䨺㴞溣Ả搯᰿桝ࡵ悱䆁ϴѤ೰ᔰ㊀䱡簢伥䴲ᠻሡべ䄗䅋ʒ⤂ਯ氠㪟⛡亣ဧ␑砹Ạ灷䄞⇛甜ٟ■᫟岰僡Ⴂ㜤椫尿⑁炃უ㸩̿䇜२ᑠₙ૎ᥝႥ攑淦偦瞋㸥ʹ禢๾⠆䤷➎厝ᖚ㭓䀍旻ၱ儘⅖崊ק傈ዷ吖㝁嚣㲧䐮᰹Ằ䡮愂ↇπ|ප᧟嬀棡客璦琒䰿偆んკ䇌䍬Ҡɸ᧨㡶㟁䠨碧Ԫ牨ై⢟僎Ⓜ䋎䐂ಾ䥈⡿a㠣憥ာ刵攺䡾罌Ǫ䏆פຘᒈͰ筁ⵣᆊ䱵樱ч管僄䊋且箊猭歠㑕㴡م㎘ྔ樁日濛㽪縼π㮗灣撇䟿⇦樌嚡␢࠼柹偤羘⣹䈫٠⏬ᴠ⩰䖁嘜删⤩‵⑌ろႩ䇑䈹и౬ὐ═媁侢䴧в1柯䡩ー懮ʣުદ䑸⤀企伵痀䌭劯桌硼僨憷䏃Ӿৰម⅐楲畢䤤㤩㸿䏩䜹⽁弄ɦ礄೜沓岯ᶞ⧜掦䐶ᐰᇥΥ⽡㘲೸׮່ገⵗጁ䛝扺㄃耊⸳ᢛ炰Ɵ䈣Ԟ਴Ი⿀尡ࡂᆤ欯пⱛ₁羘懭䈿݆೴ሐ㖀省䀣ᢁ眪ķᐰ碎惥ᄠ≘䟉產ᆐ㾨疁௣㖥⼪⨻㱅⢝烤ᄲᕾߖາ᧸⸕⻮᳜綥椴ᴋ≆忞࣓⇖簻空དྷ抋䑓㲎犢備ᤖ愿㇡撍ℚሁ㶱ێ൤Ṥᖒञ篽Ⱨ播稰灟㡴ⲅᇡ䊘䚲ంႠ㈨悱㫣挤ᬬᤴ汉䡩䣧慲⏳ҽᚪឦŨ岱㱑१咬䁦剋碈㍭ሀ⋲䐩ෲᑄ⭈䢱㣣༥唭ᤶ汕ᡪऍ↸㗛ޅ皀ᮄ㉑⌺䮜示䴩ȸ⡂梐ࢵ狄⎻碴௔ኵ嚐叁䯔Ŧ䌔ᨀ扃㞪繦䅻䋿ӥज᠈ㅨ敱ባ↤᪯Ḻࡏ⑬ऌ冐⊬䑁ໂ⋨ⓠ慱呂⋰䪭䦦⩋む僷Ǌ⍜ܶ৬᝴㥈槱哃杤ᔮि㡗ᒇ⢷䇽⎿ؕඖ⁗亏⾁懝婺㰕愴џႄ椓ↆ᱇Ԝ઼ᒛ䚐勾羢糛泖Ը打睔笧曛㷡簍珉ԯ勁౞㺩徺ሔ帎৥㉊䱖੣練⌈拧攗䜿≮昴晃妭┇ˣᎩᾑ੓׵毬ᗩ搯䊿ᩞ媝塻በ㐉䑊ᒌ䣱Ǒ⏺Խଂᒘ㳐漱嘝ਙ᪨崲橚碕棱ᄽ≧ࠕࡃ桔≓㻮塣喺㠫搳⁀䒋䖉幞㱨䘙瓖ᚋ娰偾஝Χ侔∂届ⷓ࣑绪挌ۋ૊Ⴔ⍸佡恥怭欳剟Ⲇ⣣ㆍ␀䞩སᝓ䴟㙑絣ࣤ↔倲䙋䏝备ሕ粪ӱ熏曹圸瞱䙝䧈嚯丵槵桰⢾ȝ⓷Ҡކᤴび⯱䨜⇦檫ܽ塛䑶墴凋緷篅ຊἼ⃨䷱炃⛦憨റ䡓Ѷ₪Ǯ䊓䙙ࢻ愌㔉⮱ᧂ嚤㲮疋㑂䒘ጸ昿籶礛๼ሴ㿸仱ែ䇧嘯㜷穓岇梨煝挡䘗ಊᬼ␸歱も扥犮㜌㟻炉ú滘禶禭眺᪝嘘䮱䌂壤㾫ᄼ⹓㲁卓替拕㨏೺៿嬗ཆ䄣䷤㌩Ἳ䑌粜⣬ᣧ␊䙶ฦᔸㅰ䲁ሃ俦㪨ᔾ㉈呭䄄ड़䈮䗥ྲྀᗼⰈ祱奐㕧侪㥉䅆⢖Ԉᇘᎀ䜻൴ἰ⯈爱໣朹憬伱之Ѳᣱ冣䈠竿犉樨㌸硁ஃ⛙䨯娱⡑桬磵冓挢䗍矈ᣁ䤘緘圃㮦偪傹㹉ᒕ磈燬ሧ䗧࿲អ⎤熱篂䦦ẮႼ穋≹ҿℴድ䛰䬥Ƣⴤ常稳湅恒ゴࡄ扣碤煯扭䓖୒Ᏼ㞤礎ݝ烤沬朿ᏻᲈ箊Ś峧䓔઱ᜄ㫨猡⽃牄粨圴兊岀ლᆊᏽܐ஡ᚇᴰ朁搂筦䪭梲煞ਦӨ熁䌏䜬ాᚂ㶤筱丳㌥࡭ұ㉉ʙⓗ况቞䝨ฬᘂⰴ➩䕂斤ἆ䨰偞劜傼ী挻а䬁᤬➤杩炳籄㞬缼ÿ墌ྕ滑氲♏ீ᳜⿽㕲㧂㣧䢭〽幚汾位䧋㱖䜳ૺᘴ卤耞ܲ妦穨ਿ楐⾸撳愳ቸ♽஁ᒌ◄斩㰴ཥ夨璲⅋梃擖ᆿ䈸⑵༮ၒ㰈懡儃ె橫ሹ᥊җ撹䥙⌆✤䪦᯴㋨扚✜句縯Ჰш伬ݺ缙挨䠌䱦枪㈰穩◃磦६ጴ绦犌ԑኯ䡗ـ乊ᘪ㾈笱༃桇Ⅻ㲳䱼㉸徍ᄭ፬╽౮ᮔ㥘喩皳僥㤬犱⥉抜ᓈ⧴ቴ䕴䡵౒㕴䇩漣ࣅ碪粰㙘㱥䓛儠变╝দᗸ㳸䂩҂䉅㎭伷ॎ汮擒⦮抨䟸ㅩៈ⠗Ჩ婲ェ⢪嬆婞垭ᕚ煓ᰣ䞂வᏲⅴ佉╳穇祭㧨ᕘ⩴擶ঈ吐┤䢲ᎂ㠴嶩޳嵅宭ڹՖ☻䓸⦂䋣➘仵᪘㝴儑猲罆൨ф䉄橮ᒶۀዶ┦焾殌⼨䌑ݲ䯦n䢹ᱚ䪔烒燎縉⚟牆 ⡷୉⡨ᅦᖩ㜼ൃ᪗ᓌ槎ጙⒽੑṏ䪔ㆉ⚳㽅Ꭹ㼴㕚⪖ᓎ䧌糙③䰹ᵲ⚔唉硱櫅乵ರᕃ牰唄⤹⊷➪䴾ᦪㆄ䡉⾢ᅄ⵪䒵㕆ቭ哦槈挓䓇ࡎᵔ㍴欑灜᯦乨䂳幂㏂ჿㄧ拥珼䦂Ṛ❤暉已ી橬ᢵ剂窃ⓑ⦡፺╆䨥ፊ㎔剩灳ݤ㕩暱啈窎ᴳ楱勯⑎䰑ᵒ㈘泩䓲♤ᙪ嚷慂㲚㣫⧳挜䝃෕ᓺ⊈耑濳䥄垯㤿絔䂀ು瘤挛♒䠽᧧䣄䠸犂䉑ὓ纇燶䱷ᴡㅜ痮穓ઈ⟬㻄㭑㘵Ȧ抑瑍晊⺫澆ㆆე曡㌛汌㦀⣑㖔⡻▪吃坰厾嵷‪掘稆砗洦ⅴ㯱ឲ䒦⍬䩨ᕆᱨ唟ਚ勫♪䲅敇䖄礱㫲翚䑩怇ǲ宦᢫习ᏻ㮦㖱ጟ䍄禑焕⿇ᑯㆳ⹟ኞ振ⅸ䋽Έ䶓ᴒ⧠狉̳潇㖨⠌䍔⩯攋椸剻✰ྞ᭺⌟ᶎ慒⮙䑪䖷毪㑯೿榜㍪֖乫ᏺ⯴嬎捣㻄灓ঋ㥟ʣ㣆燃叐晉ஓᑶ≔洉ண緥疫禺ⵅ㪁Ċ椾䵢晕䬞ᰦⲈ灁⹓擅孩㪱䉓婠ಯㅴ⍋䓱ॱỔ⇏ፉളầᳯ⚳͒㩼೅ማ匫➫牻ᾜ㊬䁩橓梅㽪㬊⿡嚏悵滝剺晥乑滶♌䃮抢泘䁨绁㋮䚽ᒡ夭刷֐ஔᶶツ儉砳╇汪㶰⭖پ䓷䤫㋩َ䵣᠖䀄䖉欳ᢄ㝨犿䝎⡌沢∛卾攱䢴᪐␌旡੒燅⣯⊳⍊扽೻৆勌䛚亝ዦ㡤嗹೓㧧浨θ畂䪟嵷ㆩ㋮枉癧ᦖ㯴痹懓爸㤑斈൏ᙫ䲦㦥㊹朵䴓ᦡၴ惡旒㾇糫ⶵ慝㩸⓲ਔ猹暑੗Ὰ⢄俱䁂᫄䣪禶㵌溗洎㧟㎙栝倇᫸⼔檉唂␧ǯ抺݅๱ᒫ㱲玧܌䴼ᝎ⼵˙佃㶄㵬笹ś汷彐᥄捖硗ॉỪ⻼圉祲⾅২禲❒塥ⲵ姭ው旔䲲ᡎ㙴緙Γ༇曨Ặ啕溂咢榨㊱△䫋ᚦ㊼瑪䫳瘄ᣯ᪺奛㚚擛ᆊ獅柯ഃᐶ㨼扶䠜嵹檷㪶濥⺖⒩㨏匒❼䬳᷎㈬悑䜓ԇ烯㶵潂幯㴘椦匢敳䧗ᓒボ丹淲碅穫ឺ潎⡋Ჳ䅀≙敶ณᆎ㖌䓉嗲唄ש⚴᝗੯ヱ㤤勃板狗栜㚜䀩ῳᓇKⒺ佅㺇哵㦣㊝╼䷛ᷞ㗧ҹ欄泅⛫厴⽄ᩩ㳣祮犜┪䵟Ꮾ⅔䂙㗲瘄H㞿䃂㩮瓲租䎽显侏᳡㞬䤥ᣲ⣅畮羳㵑ᢟ糌᧫ጸ斍䤧ᱧ囏ထ緒倷㣭䖾浔㺜棾ᚢ㊳㭀⣙ᑖⴢ忉申䎸ử㸷⃙癣˂Ս牙暐ⳝṮ㿼羙ĥÅἭ厳㽆㙳㴏懤੹曐⪟ሎ⓼夹㈪缄⡍᡺䪰㹭́稈⍂┭ຩᢈⶬ䜙樓ဴ唖䁹歖ſ䋗ㅔ匰ះ事ሦ㿔窥燌堷獱ຸ獉侹┍Ԥ猨ᑟ䪀凡㋜堙欒䀆࡮偰჊慦咧㧖੻柸⮥ᛡ⯌繥圫ᜇ੏䲴ཞ䚀䊱秢੃暨ⷻᄶ∢厎䤫ބ恏䮴恚ᅲⳔ礷㋷景丨嫂⮜剥៌㬄䋢摿址纎⌎燅㎛䟮䡈導⧂漥糃┶ⱍʿ彇ᆛ䳜䕕ଓ♘⾇Პ㔐囥味搷俭羰὘橰紖䗞ਜ਼❑䴠品㩜䯂㺫䪙ėѽი癴⋥㤢㏮於䬠剆㮠峥煓夆䕢䦷寶⚁澙ᦡᲬ摓੡ү䵬戠䄣᪇❤搃协傱䚝ᦘ縊₴䰶ኆ⛦࣑䑌拦ⳮ吋ᅦ暌壂什<斪犓ᗁ㜜熙崫⬶㖯ⱳ㹜嚃⊾Օ㊅暿猯ეⲠ壙歳榇♉ᨺ࣏煴䊸㥥扥្牷ឬ⤢擥ᮂ椆Ვ䱰⥃↎⳥䖌䨨ᒒ⥘囑㔔她জ㜷㡊ᑻ壀癩㽔燠ቤᙿ猧ṁⴸ嗅囲䌵Ꮹ౼Ӕɢ䋪䈀䮗䖇俾Ꮎ㣮ᡱ⭡ᎇ剉橿䭙㆑拙姤牨ᖝ䴟᷑㾲彙ƫ嚷ՊᲸᅌ⥺ⲱষ፺晣䫹楂′漹啽䝇括⎿拥⦋೬敊ீ◽仴哌⤂䇅⣫င㧭䙻ൖ煻䌛䘋㊜ៃ掠圌㢈弲䝫ῇᵋ沴㭀奵ᓗ⤨઱斶⼷ᜨ㵼檥ᇒ秹㇬仨粡ʎ̒䕊扶ᘺ⬄岉⎂杙玓熴ⵈੵᕟㆍ峣䕫୊ᐾງᮺ㠈毹✫䒲䷫牿峑᥿糶䗯୺穞䶰嗱㻲䩙瞝䓄㟰๴䳅楤⌁䕯縀ᕊ⼍᳔㕲犥吪喴き༆೏⹹犫燱䯿柾⹽ᳱ㛜犉㊪➵畏偿㽃㥪唗Į௏ᙼ⼄坚➒俙囪㬴ཊᪿ惀煣環威狳ᒜ⢢嘑㠥Კ嫒ਇ݊疺䥔ㆉ㣞娀⯫៹়崥⨲䄮ᒫ摣珩⹵䋚憚犦料௿斺⥍ᄙ㊢昙⏫堅Ⓢ味ボ祽䋫斎环✱⫼叩₀䊵⯲縇䭬㱳⋘祽ુץ䫷䟐〨凒Ⅿ⽥怃紵䉍䩿ὅ沛労秀⬘囏䠲啑㵲䉁䒪媴ͭ澴ൎ妎ૹᕦ䭨撺⤟ዹ㳲樵䭪吴ネ兺據▄㋣㧵ઔ咗䵈扡㙊圥䕊ॵ⣊㹲॓յ䪮䔬⯾ᙧ䴘帡㧪濥⋜ᶇ獊煺᳙翏଑䖀䯊呢⣧ᩖ㦴挅懳㤅卭ṹ勑փ㋋䘓剰坵䲜夑⬜縉哊ᩴ擈敽ೌ煵犱䨚⯂垎ⱐ劦㟜䕙㍊昵Ṏ硲磋奬䒰曝䭾䰖⺷ᡙ⎪毅姃䨇垩Ჺӈڙ攏救獄㫷ल孃䆂碅ы㳇ࡈ᡾᫔敥糉嗊⪆圍఺录㧜拵Ⳋ甴潋㩭൏疖檠㗛⩌嗉⭊嬑⦬䠥⫋䱴櫈䡺狐ㆀ૗◠⪘咢⹷ᥙ㱲乩Ύ椆廎ոᵗ啯ፔ䗬䩒ᘃ䴦庵㰺䣵ቊ䢅應ᡳ嫓憕Ძֶ⮆嗎⺆啱∺愹䉊⭵忭ൾ㵃䶛䋎㔴棜ᚵ⾫潥ⅲ夙竲佷㹍啸⯮羣⫙░㊵嗨⭕䱭⹂揵ٳႵ⧍耊૗⺘⫪চર呫⽃ᯙ⊪䊅敋÷ዋ獲ۛծ䊨唫⬿敍ⷲ屦㖊柙፪盷䣏䕱᫉涂ᬇ昛⭿ᙋ⮧ញ⧌䏅㷒亷罊๵㫓喧㞀̃䭫ᘻ⨔傱㑬寵⳼擦䈒礁ߺ䱥↊૨䩷⋂ⱱ䓢哦↹䝰汈㜮榵儷♡ዞੰⴰW⹓ቂ小ᦹ䩪ᚄ犔吅ᙆ䦎嶚㸸䍣ᛶ⪆役⯺岵ঊ㺅拈ᕺໃ慤䔀姶⮕咞⮮嘙⬺投᲋㌆㣌䑴組ս檣㔳ଜ嗊⻎᧞㴢底津໘ⷈ佹盅䶔竖㘝·堅⥒弭∂絵㠂澶测⽳孞ᵳ䬌㕒䮑噕⯾嚭ℚ柅篊䊅翌岼ዔ消䪸▣絧埳⮢妍㧤杅Ⰳ࿵怮㙲绘憔媤㖺歟噋⵬奵㯂凕剝櫷䑮䖿磛⵬䋮䗇㌯坊⫮品㕺瘚崋し廏᭻响ᖄ笛畱⨣垎⫡咁⮊杕㰺䯴ࢉ⽳໇綘粱冢⫇柙犒ᡉ㥚幕ϬӴ㵈⎽㇡梔ཬ㖽⭉嚃俎ᐹ␠㌅㈊揄傎敷嵇畤嬏㦑䨽啉Ȿ嬖᳢孥嗫䇥䇊୽盒൥挑㔸ᮬ⟻⤮怕㸚睕⒋䃷笑⽴⇝൩ڭ疄ᨠ㒟⫁弅㹲䡭〺⊵㵌⢲㻒հ䫟═ᐎ杀淞喍⴦䥹͋⑶ⲋ佺绘⍿䛹㕜樼㟉⠶巣◦槥㜺䑴㲋擶ొ⶛㊶䕅⩲嗁ౚ圑㑆栅໋愄繈歺ᇚ፠㝦Ŋ᫜唳⢁岝⪒䨥咻₇絋බቦ䶑ⓤඎ汹ᗛ⬁垝㫆漭未ㅷ೉惼槝խ᳷㖹௽垄⫉嗅㍊䣕媫湕㕨壳姈⎎ڲ䶖ᬖ埫⾉兗Ѽ羥៳Ĵ⭍⁽䳗厾坡䶰䈷旇⪰♑㙂䓭劋氄ˌ方哗⍨⫭׋ᬆ嘫⭙厍㏦柩⺓噖ૌ䵻嫚㕨㳝祹᭰㘁⦥ᆓ㴂嵭殺⣕ೊ㓰ୁ獧籙㖍᪢㞵⭱冕䔊䕊庻摕嫭晵囆፮媩ඔᯠ㔿⾊嗃㟲䳭璺穕䓏⸿櫊٩䛚䔨㋩㒍ⳋ᚞㊶䥥ឋ䣷秊㣸䗘㕭⛂ⷫ⯽栛⫹廕⊶䶙㸪ᇷẋ勺䛖䎑܎䴰⮸㙸㐜川‪瀭⁋ఇᆖ祶櫁疘⛡ⵡ⪁㟬⤁娕⢊矵紫㛷疋ⅱ䍗䶒團ⶵ᯶㕂涑始㟺孙窺歶್䫵⽃୸㬟൦安㝏⿅巫㳶笕Ẻ杵壈⣹㫉⎊㪤姃ᮙ㞬瀅岳▪啚ⳓ嵴ᝋ䟪敉㍽瞃඘孬㟡䩟ፋ㜆糍ͺ笵ᖌӸ曘獤㋳上尓۴欶婫⇆姱㑺㹕忈䌶䷐獦㛳ⵖ⬹㟹⢿᪝㝄䡥ᝋT矉❱叧䭢⚨ඪ୍㜻⬊彙⛒玍Ǻ彷䍮⋱᷈౴眙痞ᬵ㐼洭咓ⶆ癭ɻ⷗῭୽嗎᭿ڤ涽嬎ᑊ榉喪㺖墭䳺㝵泈糰狖ኄ匍䨙婎埳䮖᱓ㇶ䷁ㆺ恶糌䳺䝌絫檺淇宲០濨⡽⊸䲹炼犅䯉ḁ滒嶏猣ᨕၗ߷⧤姬⼲據ᜋ⾘椉⺨⟨ⲙኾ疄糄⡫࠾冁າ嵞禃෕⃳恱㷗歵盶㕗媕䠞殌堧㹜姑䗻⯶ᣈ捼䧊歡殆椥娰皺琥剻㜊匍圜Ꮆᢊỽ凇ޖ᜽禐婿㑂樽堋㬖粍剋俶Ҋ直ී➘磐ᶾ⯴楒格ᖹ∼濭ࣼ琅ڍ䎾ω殊຿ᕄ橓ᓨ榣孙㍼倞㠺୔ႏૻ䗌➓䛨洯櫄皝䦳奥㌶縭儓疅ᔎ曻绍歾㛲⥎㨧㙁椒剓⽮缍㹻⻕ᢎỳ凖孹眉奶㩃㜮泼垇ㆌ䙽䞋㙕⇩旵绂啷⚼洢媪矨澣哑Ⳏ糅⳺⵴䌉㫹ǛᵴӔ䷵䬐痥栰Ⴗⱊ䮍⥻淕匋ᅵ㇚㮑⛧流嬛㐭⩫囋⛮咍ɋ᝔䦎ᮻ㳋満㛤嗥⮠睞桽凳㸒犽セ㖔⊊潵巎殕۠☛欩堉決ᨫ⋖䘽㕚㬻欍懵痂枟㛷渘孂嗕渝徳㜎兵枊俖༈䫾寉繡ഓ巤嫧㕽榦厗⼖六箻㏖媉ǻ毚ᵰ⻢䪾㩁宙氉兣⟎宵Ú᎖⨏❺櫈཭⻁帓㪥㙍滆彻⨲ҵ⌺䶗䎋㻷ߝͶ滜單㨠瞖汜寻✶嫽換嚔┈櫽䟋⭾䪿淚嬬呫泺唇⼎禵㧻ྖ䄌⧷ে奪眉พ⫐痨棳婗㓎皽狛䢖娏僶䏌ជ暨ⴶ窎旈⮁嬥㲚䋝ᛛ➖匏㗽潐侎曙ᷡ寪㙝䣧嬖⬾湚᠓▤疎巽姉ྲྀ⻲䴡ᬅ睆ⷫ套㸆窅ល厶撊䩹巊ᎃẠⶡ㯼畏䣮呍䰶硽ᴛᆔ悌竽ә㞊⋵嵗檝璫檾姓㹞廍ℚ睕皍߲糂厊囥㷹剏ᝦ椝崭≔ⱕ会㬗ሏݺ⟀澙ἀ䵌窄楑⵳姝⛶埽䔻盖๨⿴㽪垙㚮㷫穬睢梋嬫㍆玝墛⸗戈毺⋑ᮁ⌄淽㪴ᏸ渏帿㔞䠍⤛笥㾋⯾᷀Ὦ咩絲箼瘧䦿嚯⼷἖滫⛛⨍฀仕㽡㻀ൟ㩧ᒠᵍ僫⃮暕ଛ娕⚍柱坊㎶峬ؘ㭲ᜩ氿⩇☾䰝䷚怗⹌⟲䷔厖ᚹᆲ孑甯楷医㘜栝қ泴耍䧽៚䖞廠Π犍ᐣ洴哟␾䬝珊䧶ஈ濽㫄徐⼎Ω᭔㠏澕嫣㛞禽ᐚЬ㜏ᣱ淔䃽缜搯筃嘗浞Ჷ㗎縵椛瀕総⯾濏筪䆹㖯ᩳ瘠⧍Ⴀ糟⼣灺嘖↍䞼⯚澂䤑嵼嫗璇ᎇ墇㤡吽罃協㶊Ώ某䆱⑶傾Შ瞘煱䩧⁇㤽ଊङ兊㌴ⓝ嵽㫔㻪ၦ刟䜺䣽㹇ད䉪ᢴ刻⑙滑⻉䳲㻊痒㨾ˀ޲၄㾨㊧䏷ቡ摑㎣⑀博天㷰祅瓨䤝ղ໘ᄐ㒠㉆ル┻䀭၆ࡱ䅂ף愌壹圽ЈẦ窸䀧碬஬犸懔¹ফ楋䄇斔೾擣ᦑڠ䌡Ἤ竒潭♓䲤͵Ν䖜喹劧ଖ㗉⴮ᅇ㑔䢳儎኎䎓ܚົ䐸㯐濟ᷘῡ䩀䨽ⱘ稾彰∔亀綨畄炨㲗徔ൣ碝䪆戽⦳⻚׊∂⢡ၦ儺ͨ㮩⧚繅帴Ⲗ⊕䉑篸⋞⇮ᵥڮ₴ᭈ㧃୰ᖸডᔮ泬ணҐ桍㤴䗙慕䋩ѿ儠᠐ⓡ㤢刢䑥碘䋈∂瘟ځ窲ᷨ㥧㴲硃ᑦ播ℼ棪戽ᄖὝ᧍橂㬪ᯨ㺳厮崠ᢰ僡⥎ሢర氭ዜ⏇䂧圲ṩ૤᛭ਠ╧㦄⹁ቱΡ睏ᙯ桍じ෇沈㻷姁欌䩡倠•䘭嘻ॖ⅞沬䚉ɴ䗨̝ᢴܘ㈭窭᪲ᩚ垤棱屓⍢䫺穈焋淑۱噰筧⩢ᴻ畬璕။冨Ď䜲㌲烄㓑ᵄᐠ䲰庣ဒ梤⤰䞔䳐䌴ᕫ噤´ै枱屣౫ⱡ妨猽桡ࣳໄ⏴㬰/獤㑯寚慣㿜剈䨸৷ᙋ栳ㇻ᪕۲䬦ᣔ㨸櫱癄Ⳁ⟣竤ϻ䞽ᘫ^汦䂨␇燠ῷҐᶍ䈭ᒯ匼晚㨩簽.傄塬ɖ䞸㜩㊸䉅᪂撗睢㙜Ҟ僈ሊ瘜ᒻැ倠࿭ⲓ䋈分ᴭ䘿າⶔÈ稂Ѡ⪠畡⨖繗⨴ᩋሜ搌䜱ᚾᮉܘ満䦡ᰠយ䄿烀粞嶖䚘⌹ۥགḞ໧⯰ހ䍠䘡怡弭䔮椁⡾げᆢఴᴨИ欱䞃ড⅂㒇乒℩䀸⑜搐䩨矴䞔ขዐㆃ䧱晑⯍⅖桩ᄏ≧搂疻埶ᾨ㛧㧜ᩮ䱇塮炸怯䊀⾺䈉⎳Ө俖ί≰檩犨ᩆࠡ梼Œ࢘ӵᣓࡌ⟌⇑ᠤ㉾੦ᔽ慇ʯᑢ䠬⨩ԓ燁ጸ䩌侸杢㈘曠♰Ӂⱬ撺ᅐ崦砤䧘✿䇙᱈౤晱椳ເયᒼҦ劂ぃᏤ⚞శᦜ梠ཀྵ燀͇ⵃਥ缥抁壽䧓፺ᣔ敹ᰲ㮯䌲䲠⍒๮䀡䀤㸢8=Ⴠɟը௼ᅀ͈䵡研㲺慓䊛擴䧿᏾⇼伳璀తű硳㩇ᩒ䊼楓寻┑熤卩⟜㠵Ṓ㯨羥⓳㘴կ㊸ㇻⲙ矘凓ജ̪亩̠᳹৩宰ᝇ穭粺琥焴唙⧪叵➊俵Ṭ༄籩䭳὆Ѭ⺿祗኉W⨒ᐊ甚乥ᠺ㥤橉矣⌊㩯ᢼⰈ䪌Ӷ⧃ᦉ⠂࿭ᳪ〠ಬട১庨䜒丒ᢦ㳸玄ᒳ䝠䃃岻䀯Გ⡀炑⁏儷ʕᶌ㝈稉毣᮱祂焻碤⚏ቖ䐹ㆢ㫝ϣᤜ㗜ଠฐ⷇㕂᪻⒭⒋ᤍᆾ厕净Ţ⌵濸糇౲籽搈挾ɫᲒ䈣值ƟǘȜ҄ፏ幟ӓठწ␡稧砵ᾚ㬧岟z懺䇷Ռ棰Ҡ㗠湠⌥昣㬽ⴎ晑㸴Ņ筋ᧅ姀ᩨ绣ᵫ䐧禾㬌姬攳凧璓䛥䱨Иӌ穹仓㦆૭ᖺሤ㸻೷吾梏޸੄Ҵݰᙀᤰ᜵⫬猷⭔㜳ⴁ傍㐑紕䵵᱖㡡᣹愼厇曭ड兵㚊恵倠猵䂣䲀䊟昼扙咓㐑ޮ縿џ⤦,䁉恍䇸佈䞦㆘澽㦃㢇ჭ塰#猎㔬殸䱓庂粬箸⍕∢R᧦厈枤ᦠ֬棙旐籠ཬ䨗捘劐䴅₂㐅۩䱳᫈㘈ᢙ浓፡瓯〠帧㪀瓫᦬捔䜂ײẸ⧬籈ᦼẇ㛬瘇存緤㣣᪇㎑᥽䱎ᾖ㥌毹泓䤠㷮ᖾ⭝ຖ玺妭㍺暅伋ᠴ࿌浙孈ആ梁㎸孔秎⠾㧯⏋ࠏ㧻ᣆ恌犻დ堐⋯朾縮皓洃䡐ஒ期丛ᡎ㠼検ん↽焢刣ᠣ倲ᳰ∀䱑杼燧ᠤ䂼楙砫䠷⌛县䁧Ƈᳺ㛄஄ᜇ䰮䓁㤏媥洫稶䚀夺楘抏焍㨚猹⃠佈䘾㫼昩瘃㜋䏭塴䍒ᒗᔀ稞੺ᛅൃᨥऴI狚湛拤ȑ〦窐㵫䙨叻杽ɣᡏᚰ⢑䯎澽彸ᕣ๚Ᏽ杉ɼ恷倠䄍樾᳖ઠᰈ嶸峂㐪瑚傏獰ǀ㦙㨦琵澛勫㉆白䌚㿘甎娰矜⃡眏☑ᚓ咻ⶰ㻣⨾栕⎧୙⢕⾂姣挆ཧ瓾ᘷ̘彌ဂ罨恫悷Ғ䉿Ôʬ䄅ۈ䭼یഐᥳ冧⫖窽ᨓ㛗堉䁔櫎ą⼈樲ޜ䜔寋媇㌡纕紻㷮ᱸ㺴⦈➩◗⺘㇪⵹瓉㹱ߥ䊈埱Ֆ渨㓟¹匘◳̬筘ೆ⮐㺻ᓾ徲ҷᾕ‾滴⷗㭸猇⸌箆瞄嬇堀戾姕ʷ㶗ᙼ㽝⇡㖦旮庸࣊⺄䗹㝲愅䢘₶䝌〩᳒ᇝ匙昔綷ᙅ⦇漐㐱㻡䜍㫊䥏‼狳⇟垜✑䮹ᚲ㕬塟冝㏾嘎氦剏ڹ䣓⺑=㦦玪ᙠЈ孌㬤淚枓幇㷯㑸ཕ䢈㳨稓䒃暬⵻Ѿ㗧₹乮⬷粕乥壑咚䴃㻡掟៰⹛ᴼㄠᲑ曫㢹⃌橻泝䇑⢁新䯐城౤尓坟㺶燝倧坎仈䁐႐㋰䈁䭀᫭㕭棩㵷⸅熽椧㥏簾糟㺝糜嘁Ḡ囪⽊崑㥉ᵵ硋綷嫍ⅼ㓖䌸猞嗳䰌嬭睝漞嬗⋶斍縦炖к槱拸彥⻲紾ڰ༣淐㪠竞䋽ᡊᓎ㸺娠妒╲旒㙋᙮೴瞑㠊担嫋涷啍ͺ櫞埧⫳◝⯍ᘭ⾎牕㒏㤵慆Ӷ簬㼌䁝䖁猐䇟楝㉾⺘᧭㥿ⶖ祕൪操牺篿⢃ࢷ嗵䯵圅Ģ夥∪懕塋㼷䇌孽ۓ֌ጄ㘘⮇៭౳洰㕯⳵獍懚圔卻෻㟙佥瘔䭽ᙆⶄ䱭㩪揾䌋⋶紖ࡶ䕝窘礝ᖥ୭晠ʒ婳ᦘ砹䙅弆䁸ԣ䉘媙ӫ爘䍃⢀渒壤㔲ᑵ䀠ൢ⎡ᄔƁ娺㌴搩䨃恖䢏㤹䑑Ώ䤑෬千⧘ˡ姌㼦曩礻橖⢏ո懕䎓⌮ෲ䎿⚠䳲屌㜙厱挻ᔶ⪅呾┈掍䊶榩愐ǃąἅ㋔泤ᢻॖ䲍池㢤焦+䐩塄Ǽ≾ߎ㼢٠㨠堡巣ਐ倫篫⡃䒝棶àۂ䝼澘ᛀːⅬ☠卙冮⠳丛ᮼ㟄ⴾ᪂ヲᆵ岻ۆʍ⼾≝玘䢏৓᮹ᇈ列ᲃ峔礱灻ୖ㇀ᓾ䀪簾扃䒇࣎ᇴ滑đ׆禄⺻䋠♏粢᧞┣硗偌偁㚃ⅹ忾ஆ濚牠歗䵀᳾⢤玎⠫䷜ᰟ噜溰أ㔶瑍澻㉗籊嫹䗖慺Ŀ桎⮕䞁倐嘋㻄橱熻糖嶍洡ᗓ㎜ቋㇱ⭅ٸᠩआ秭䁨ۖ沬纼ᇘ㊙≐淓开㙬䲂⧻㛢岴㇀狡䚠⤧⥕ᎀ㜎䗖痧㝮澽媃㙖瓭慻棗ᎌ搤嗐⬠朐⧞瘓㜢⋵墸Ö涍䣳⛗㲍㧵巗,盦瀼獺䅌͡ᰳ㲨氽䑛С⊍㔠䘪簬ᛲ槬䍒㞋䳃孧㼘睰ṻ⟗暎⳻㷚⮆㛡⇙尟㞞泍堧ヤ緭沫䷖ㄘ㴣婛䞒Ԇx㮞㘻൓嵧㦴洘᝛岗ឌ⋸㙛枇໣涢㮍၆溋䅇㵖筍䥞ખ䮌櫾叚玚䫽᷺⭥䛖浆ఇ㑨Ḥ᭛㜇Ⳍ⊖௜枓ᓠಜ纲㜀潹᰻㛽㣽娠漀䕯㴣௜儢⻴渍₄皅෫塻㧃ᕴ㳛妱孂⧾⷗⮕㜍Ḋ獜㟁禓勗㷼ֵ傻ᖰ戎㊿粣㒍ᡟⷡ㰑ރ涵᤻㮎爍磛柗䔏廻壕ᬷ䀮䃙⁇㚤⎜䝼㺜樘㓨⾦ય建篔℡䘶硿㯊⟡₴ᅭ༎懽绀䨇湠导⼣⾞异碆管ᄕʾ䈏㙸࠭枛繱斣墪篔䈨籚疡⃳矠∗峱传ᇙ枛椖ȍ罿ⷜ㲍⻬ᾄ簑盜⍣徇ㇶ淚伛⒗㱬•ギ䞎䛥嶨亇睳沍᫬㾎惍兛拖匏᷾䫙᪯Ἇ㠢篔傟̷嶆㧘橄ຨଗ後篻緕瞞ွ⁼䂴眡澑宪㗞琽稛榥簎痼䟛劜绻վ㯸凍汿彗㶖罽晨䰮㜍濹☠羑滫綢塴柿湠ԟ㡾栝媃䀗᳤^梤ěᎿ⧮箾睧洛孿㘔掝灛ᄗŘすᯛ宙Ȓᆡݸ໸⪘߯㍡笣享ṷ籈⑞傝羔⻩䶬筯睾澇実㮾檣焠〖䘍桛ὖ暂紙㶡瀪䝠ẗ堠ോ࠶၉ၙ⁆ĊɄδરᅀᢓᴠ㸌㴥劢㐹✜⁛⏜儛潠㥷㰾椲䧾礯娽⑟㗟宏䤐⎽߄ø⢀ٴぎ猽牃墮䲌೻⬠羉仾倯⁰凹汊Ể䆘ᧄ⤛勖弌˹矔㸮U䑪⁐皛汖δก毐៛ൠ咣a矟ᄮє࡮筟㝔㐘䔏㱈ϝ恨ឣ煁Ⓔ䀧ᐭ砯㷯ႆ㙝O幱ˊԠ㲻⾗☽ᗿ懑宎Ȁ❄䞨้?弨翢䥃嬪捡⬿扙⅐沗㈒凉⍉།潈㹱ັ潿ᙧ㋗奚牚䥓澈‡偵㹣眪ẗ嵈繱狃內ᬡ抌糼矝⤖函ࡂ䝺䃀ͦԏ㛜ঽ䡇暮㘠⅝ʘऺ㈌揮箃འ䍔㸩ೱ獰Ỉ曗洼篺璗椋㰾⏁䝃ໝ浂㾔਑珝糧㼮䈎恙Ϙ২燴ḕ䟢༮ᾌ㸂㺿䕔㻧іᢴ奞⒝滕ሙ揝箽䅒ᱦۨ矽⼃繧䂰嘌埾ʛԓ⌲Ꮛ偾瞤̺הඎ犰㋃伖暌㔪粓礊⨒䒗䟦䁊Ṭ㫈⍱抝枛ᚯ䱁㷾Ἥ嘫滳䧬偀༵汲㶪㤯妃䧾乮款⩝⣜䒓䧻֌⡔瀳汄㢌㘉炣柾垱Ꭱ倦礨䄱爆@⤀ûΗϔ㡃Ꮨ㘠䵠㠠慧ڜ礕䑁B⃑俓Ϧ㪜ҹ洴ઇ䣯အ〤堩ޘ␤じ柌⇫Ć㹡㺾祤ᦀ敶痬任ᕒⰰ⧿瑑掕栅示֔睎抠⋻Ữ缌☡皒瞈㠤₎セ䇍洢䕠ྤ狃毀㗠⦦束䅡᰻㱀碎㢀ƫưƠܾ畝扐व亢嬥稦‿ᾲ࠹Ċ慾䄿ࠉ࢙渠ಠ␁徠䞦嬡(根]₶à䍬᜘给簃吇៯戡Ⓒ丠㰪х䱳➳ڟᶰȔမ歸➨渡稚ඥㄭ怪ц硯䝠⽍⋑Ԣ甥竽兘⧠㹐ⶣ牦永ⱆ䑈杩䆯ᲮĞ滓刐目ʢ㭟㏚喤⁞瑗䍳ٯᾞ㳕ֈ߰ᐷ姡⚡潘㺚紗秵偨ាォÑ㰂疈ဍ櫀ᰰအ྾⒯甐䗹梐Z悐御Ί㋮掓䪛⎀㮽抒勘夓㼃ᘟ❢༑ϠΔ砉穓晳࣡䐣㓙窐㤞ᄑ䯳ᝲ䛊⁡Ԭ祙樃䆇䍏▿䭚ⱡ᎗᨝䮨构ǳὙ㫬煹渠ᖇ擮啂㳛⚜ဳ⠩㏗₅侜嵌‪爊ҫ宇ᤡල䀦㚔ᔘ僠珊㰞眧ᳫ夼砾绳䦕䙷ᙽ᳝吅䨩ᘕ揽ថȔ屹㥒碅瑭娐䐁㐍岥ᦖ攞䜟Ս厼⇭ᵠ˒皾狓斠Ӂ焢ഢ㐨壒㨃硫éÄ᳚䀢禘᭸⢈᭎↾禣ڔକ᨞ஸ枱⻪⏘䙀ၥ挀吠剭᝚㸭ऐᗣ䯏ឥ⽓ọ㰒眅歽窞彏孿䥣⶟嬏᧢殢杼暜庽㺪炊ċ灷翠䖿䋙ᶚԲ姻毸埜佨屖㹊粵會癃㓏綾Ƣດȴီ⮢ᯭ㟵滕㯊穱揋慷䓏⃽䫘喑䓉ปⰍើ仼䀡䚰絆礱晰䊎礍崦ڗ㌘䠣毃埾乂峙䀙ࢹ瑬㺇⽎使槚䖗笝昕ᯣ坁⻞岭娚綹耋佇糖䃼ዙΝ㤕⠽䷠グ潒幏Ừ绞栽絛Ҏㄚ䧜㝔⬉娉⯨偸漙໋㳪㽂᢬ᑈ䛎朌摚揘䀿⸝玨悽⺨Ὢ䓆睕揫拷⭎˽仚㎞笁添ᯇ㟏⻙峓㸆瘵羻䫷忏繽כᲒ᜞ᘚᮩ㟽俲巅㺦睨瘻䋗ᠮ຾᥿ᮘ㜍ธ家枸漁汖ᩮ禍立漳Pفෝ凓䄖∅巐ę漪廻妺畭篻勷೯绿损ᶚ眑瘐堯㞼澹峳㨖籹濻䍗䄎䦼Ǚޟⴌⷦ家枲澠Ὣ㡷ㆵ晸煞福尾ᗝ⯕玔已ࡋខ滳嶋㣮缰潛挗ᴏł…傪攘渑ᯟ⠗侀ő峎瞍箻䟷䞎痿ᷜ咘漕专㯋瞾滻崓㴚簍盛瞗ᣏ䋿睥ஜ弅ᘘᯑ瞊䁶滫㪾笽暛粗㳏䂌矞ᾕ熵ᷪ㑵眼砂๠縎砲ȨƗ⟦⛿ᄹ℞⼚淥᯻ជ濋广㼎烽缋琗潏泼廝㞛㼃帗殧眴Ἓ嶟㴮猣氻䔳耏‽縍Ἃ䜟䏸ެ坐㷳㽨笣玀㛗縵㱞˻璑఼塋⨏❭⻏浧弱眠ቧ䂇瑦㡞曘₯㜑旽᮶眩亏弰磞缍暧侗⠏㩝秛㾑最搙к柾瘧崟㪁瓄戻礗⤎奼䂜焙━ḐමḴ㷲㴘眣焝䑮眾ቝ燝煟吤䘹䰖➜䞢㸕崻㷵矋罷䇏哿۝඘儜㘘ௌÊ⇆廻㵱纝懻燷ࠎ筽৤᝕嬘䠮毻垡㈐㴄籁瓭新嘠叏坾盟⶚⨝帔䠳ငỬ㴈箖粃程䂗ဏ䇿梚夘戏≜⮳Ƒ䁧廅㦁砣犛笯凯ⲧ睟ᔥᴙቌ珒ē侥䉎㭀ɨᏤ⬇灤䩾矼㼡刵◾珨朷仄岭壠ڙ愓䆨⯮㞿⤠熘洳秨淑ᰏ乇˼穄௥砓䰷く|ӝ㴙ᢝ珤௶តὰ屁㦂璥簇䁏瑏㚡悧㬤娕ਯ⟖䣂溦㽡ᫎ㮵籦⍋ࢾ⎏ⲟ➟ȃঊ៬即䆘ř㺱管斄⹏⮏ƾ甦䔓/嗠殶㹣⽕Ʉ稱໚ʋ橯狑䉠㊚嘦⨃␎⠕堙Ῠ⻴祉罚ᶷ狷ાࡽ侦唜䤰簭毴尕’㹔絁秃恋孯䟎ᵝ䢚甔༂搗簞侶Ứ川寷歪Ѥὁᆾ翽筟夕ܑ揨㊉伳倂㵓㦼疔ᖨᑏະ䮽嚚ሡ娝㨆珂惻亓̎㶚͓憤㧯َ❟佟ᴝ㴘䁍琈儗于㽻嬜羓疨ᢻ➾㱿ß紑ᬟ䘜㞰⾩弃㼢綢稫楗灏ᑏ災䆜憙ؚ㡜ઙ箟伕˃娙箹昷涇磏翃ⰢⰍ垎䐹籘睼ὼ㿋幅犽梛䂯张䉝寋㜓✭䊩が嬤徫層瀽磃浇⨗䲾˟᪘ޔ∍⏽簉澢滝峪紪秽憗德溾櫜ᢘ眚洀㷭㟽〕彋:纁璋性䔗椎⎽䶚㺑㘈⁐氙佖忐屎㢕禠ᶇ嬇棿⻜㲧㬔琸琗埣侞彮㻑љ琻摗緀߯Ɫ掚碦級ᯧ玨潃㙾㸞㨜爓祗䨷哿౿⃟ࠧ̀桀៟佀従㷰圥疥滷燾偱ま䮝㸮⸚ఆ矽潚弋䀊籥缭熵椏≡棜粜沖滑䟻Ց䞵⚩嵽帽狒Ꭿ嬨ߗ擞⦛䔓㸖䯸殦⽉Ệ徱½盫晷祯⣎祟綹猔⨂⯻偉⾴ẋ应翎祳楐棏㏡䕞▛嶗Ḅᘝ簗瞏⸵㻓㩵睋畷屷㺿寜ژྑ㴗縑矨睆弅嵬竝皘ງ䘳篿Ҝ嚝ㄨ瘕呋矏ए帷⊞紕烢ࠗ濏旦ృ羙笔㴈ߵ柰激㿝á秮㤧戯揯㓞燝磘✞̉ᰎ⾴瀙㻳㷁磭箧禫瘿᳿ᢝ玘䌘娐導௕偫⺮㱱緓痋槯嶘⛾⹟䂟⯟搘ⱓ࿡ྋ湑᜕穗㭻掇琠厗׿傜珚ᰘ塘濡„⺚屲綩絫狷䣷煞ూᦚ䨒昗Є矙Ἴ幼幉糺翇畯廷ھ⑟攙㔞㬊叵段ᾕẬ綄窎盛爛䚿䋯⿽㔟⼓㐐෶瞲垉潕㾱㳂玃疙䨏嘾፟֨弑ℳ栌査潞㼇῵篁┛斓灿ⶾ宾皘笝縀琔⿽簞廮㱅糙瑨Я碏柮睜㌙䜝䰛稁⾬潈㽞㲡㨙紓笯奿櫞姝儚嘖䌏ࠞ㟚徒⽐⍩㲲绌᢫埿Ȏᶾ撠⌗܉ㇷ䶹弱䟛䐕笍硗澱宧㐠掞⅛ド椵෴䠝睜㽭彋祅瓃章˿ᢾ哞䰩化尉Ꮴ候偬忲㴍綳纗羏䊿⹾䪝ѽ帗昅知澹潚㹥㳽缵瞗洏溯卟♟斞ᨒ缕㰛瀇徔ᾁ㾝磦砗给琠束欈彠粗㈔篣䠗ᾷ忧ᶙ级綋瘿束墀ज徜洚ఇ㐚珏瀛ẑ繾㰝瀻眿炏ⓞԞὛᐕณ᠘࿘ᾙ㼰縵繣籷甯簿狟ࡿᨘ戚栃剞ྡྷ澹耇泴㢑ɻ樴᤿ў㑾座ϑⰻ⇦炎{䃐Б؎Ϙᆟ稇⨞䰝稟瞕嘙【忮彨忪ऐ纠ӝ翇䬿槆㷞ယ澙冸⡐倻ₖ䇘繇壤喟期燧ଏⳟŢ伔ထ世䠟㿒怔㸛碛禇渏奷冗嫓嗏堻宗䤗嵽ῤᠿ岇崗䧧䷭䯏夷堭刟䙍䗳受佫䙿徥ᤠ㜟右婓尴ภԘᑇ始䷚忳传₠㫫嘟庋䫿偷哧嚗怟䓯䨏䊧䋯䪧䯛埿吏原䰠⠏婟婛䦣垟庯䈧圠⪝䦯够䂏匷䝻䁠㼠㍉䶇䒠ܲᙨய傠♧䳤੠㭣墏岻䙯丟侏媠㌏䗻䦠⧇䐟嗇尟䖗媧䳯埛君呟仯厠➗䭷帷倿䘈ԗ䨠いᇰṟ别䦫仠㖫怛凰෠┗冤ẈՔԗ匋䦤ʟ䔗䦇买ᘏ偟䡀㙳䔗䒠㙗剀㜠∠È០い่߰๰ᩀㅀ⸠᥀⹀⨀䔗䥀⹰̫囏怛巰ᇙ䔗宠เ⅀㏃哀㹟䩩䳀㥤ፀ㫀ㅱ䓁р⧫娠ⴗ䙽䚄ಓ䚇僿众䍟列喇娗䧷䤿佟屏崿壟姏唓䳟匓兏弿䱗嫟䢿嵏䰇咿嚀❏䰇势嗟媿夫嚿䓏巟冿䋏字察䄫佀₯丿䎟埇䫠㽨ޟ吧姗寏䘿ॠ♠㖴o娧廯䔟巙徥܀㢏䶥ᮠ૽䤨༟埳幁䐀㌣䰀㕠⊠㰟姿孯䰟亠㝠⠠␏䦗䒧僠■◇䎗吠゛䋠∠⠿埓促帗䔗䗸ඩ䔗峐ఠቤ΋䔗咫幟䄀㷨᱀㨨ᧀㅟ墿ޠ⌀℠㾟堭倀⌓䡠㈀①㟧䖄ư⃤ፉ䒠⑳尀㳫䌲䮰♔གྷ䔛䠰㰰₧䚠㭠⃠⟿帰㳯䃠⫯堟䶠─⎠㐻䔰⅟䷯䪰⑿卫徠⥐Ƽ䁰㼃䈀⋠⌷喰ⳤᾰ⻰ၰ⎯䶤ģ䢗哻喤ਠģ䩇坿䦏彿啟䱯壿䎏副䵇婯塰㸟到ⵯ䎋䐠Ç夏叿姸ਠݠታ吴ศતͰ䧿嫿䭠㡷匋䛇䇿僯䯿䷻剰╷娰⣧倠㫯䓠㋗䉟崷䉟巏奰✰ṟ䝱䓸ṟ叴‛嬰いᔏ怛䔓壀㴤‛丯怛媿怛儴ৠ㏠㗯䶧塸䚄२ၼ᪫彍僐♐᝱䮔͓ׄ廇䮿嘯崤ᣘԼಀಮ幀᝱䘫仐ラ宐Შᨳ丠ňᡐ᥽夑寐⻙寝奟䏀㖏䯀⎿䟀⁏俀⡏坟奫䐗唿僟䯷䌿䤓哟䒀㊀㬇䚀㉗䒿娯冀㲿妀⎀⠫姟吐㧠㓏侀⢼࠷䯟南域嶿囷丿䲐㚻妄ឿ哠⫗凯䃤ᶽ呫屫䘿䝈ᥦū嗐ጿ䁐᳄Ƒ崨㳟䟾ᱼᵰ⧍彋峰ⴷ塠㩿呠㾥᫰ⴣ垩䜔ሔຏ幠シ屦ॐᚏ刳倰⋿嵠⪠↠⭧䵐㥐㎨〟弧嘰㞨㹰Ⳡ⭷坐㑻偿䯓䖙因いᲟ什┍两ۦ‛声૝匰┠ڃ䟭䔗䜐ː₉乀㩐ԗ䝱䇀㓫䯠⌲ṟ彟怛䰠ዠବḨ೨ⶓ全㧷怛䖇怛价䔗声২㩨㗨₉䷐㍦૟廐㠫凐㟨⊰㕰㰏ව㳷䧰㪓厢ᯀ㦇孟忀ⴐ㮇䢀⣟䀯䌨㗐๏倯伿刐Ⱟ䛟䘐⭏丐⇟崯岟䃏䰇䗟倫堐⮀⟟叟䚿堨㘸࿟儐㡸٨⚿咯岯夀㡨䀏䡿䏏䚰⾟叭堭䚨㦨㉿咨㴠㲨ⷚ䯈≿佻䊰ᔧ䁩䄛幁䈔୿䵇ݿ䊰ཿ䑯䪓亷䘁嗰㓿䮏奧䫛䍠⨏儏俰㥯䏿凿䝠㑰♐⢼෿幐㞈ㅐ㩷䘰═㠠☏䁨⽠ℰ㾿䑨⍷呻彐≛參哐㦑䯠㾓姐㔇姐㪟幟仨Ⲱⓨ⫨┗䇨㣀㿨㳁䰸⏨◠㰸⨸㍦אⲇ䊛卦ૐ┗䦤ਠઐṦ၈㏐㞐㬗寯嵟嫈㸿埀ㄿ䙈┿䃟䉏囄ܐⓟ䙏嬿䅈㜨㋟媀㵈⸐㛟䆀Ⱃ䝈▀⧟䃈⠐㺿怐⦿峈⏟䒰⼸∨ⵓ婓姏凈㘨⷏帨㗈㧧巈㥻䮽ኈ㷗彰⨀⽽䖄ᙸ⿗坛幤ॐኰݠڨΐᷨደ㿭䵸⪰፸⊰᭸⡰ⶨ㊠⌛䐰㬛宨㈏圈㩰⑰✈㯰㚧䘨❐ㆧ奰Ⓛ仠㹟僰२ᢰ❠䈐Ⲱ⭈ᆰϸ⏋䊫䗈䀛䵄᨜庈ᓼໃ剀⛨⡀⠸いƇ嫐㍝婢ྰ䳨ⅿዠᒰᩓ䀠ɠ⠰䧴౐◵恟᱐ሸ呏摆ౕ烢偑塜局ᑃ塜䥺䡒ⱏ䁑෿ⱃⱋⱂ槽ⷾⱅ䡕䟯揱屐汓巺᣷䓪翴㑚೽⿹ࣿ屋ϴ䯭㑏ϣ㑏⁖䁟䑒瑊ࡐ揽口ᡎ⡋ᡒ䟡瑜E瑔䳬摗Kǧ摐屓凢ౘ毼ၓ䐡ਭ೴槰籅(㿤曣ె局䑉ⷱ䫤㱏䏩Ǡ桃居㈾籔⏳⌢㠷䀧䡌ᏸ⏳籕䑅⏲濼汚ᡅ濬ࡆ㱐⑊汀Pῡ汌揤ῴⱑ⡜ᷲ⑑恜塉䑊珤篷汌ᓺ-ɓ⌮ȹ秣䡉ɑ稡乲ᣲ偘摞摊呌摊Ῠ塟汎1偛槤篯⨶䨱栽㠥ਠ偐栫⑆偔㡃⑗⑝ࡖ㻱廰㻬䉉У!乷㷳䉓〉䇾㐡ਤ䧾ῤ࿻䁆籎㷸ۣ籍ⷪ⿯呐桞刾≓ᓥ䓽堠㱟峨㱁壽≛ᷮ䷥翴汘ࡈɔ࡜ɞ䁆汔所Ῠ恕䁙㱑࡚揵汄摂၏凲=⧤篻摏ᱛ䗠屃扔࿺籗䁔⿸۷≈翹䡌䑙≞ᓷ㞯≍籙∤砭䈤砵娳≜ᛧ灃४ቊ&ቊ嗿≛ϭ⁌汛ᏸ扒汞㱚汊ɏ䑙㯶⡘恄^瑎ɘ㷽㱁篴䡞᱙常籀ၞΰ根囵扁䨳䗤篡春扐ር扃剘塀䁕扅!ᱚ屈㠶属Jⱑ䫩ቅቐቍ屘቙籑⁒哼㉂翹∤䁛䀿户ⱀ旫⡉㉄江籝䑐ɓ⁘ɂ扇翸剚瑈剚扄剝䁉ࡉ⡎㛾恏ࣽ瑛㷦ᱚ⑓瑀౞摝䗶ᱍ汚⑛瑊屛扐㉆≐士◷]㉏⡃෡ⱅǾ刱㉑∧K⡑щ䳾䑗䟨桗Bੌ㯳㈣ቈ扇㉄扗቞㯼払ਖ਼䁌Ʉ牁⡌牔嗢ῼ⑚῵ࡕ瑚塚牒ౙ⣵恔屁䈸䉋恟⠧⨩剅剏凭秧㱋扏㱗㱆偅䉞ῶ偂䉀摉偛㷦砬≓ᛸ≁㉟䩀≊偈⩎岨偈屌盬&击䀮⨱塚⩖⩞⩝牛䁋౔ᑀ硌ѓ῿柹㧧ῥ毼硌៲硔䱊៶硒䱙ᑐ᯵ᑙ៰俹硞さ硙䱙᯵䱓戭え埨呓䱂呐ч䱛げ呔ђ前ᘱ埧俨䗩汌⑘᱂⑗塖䗿䗷橗㻸屌呕琸䉒橎ぎ俰◫硛䗡ῤ◶簬◶刢◨ⱏ׭ⷪ௵ѐ滺サ毳␵⺷㧳㸫牛䏳⡂摎੉䡒㉉≚㉘੖੍ᩈ糳䡁婕䓫籈䁂Ꭴ䁎е婏籝㑃䑊㱜⡎汖㱙矿㑞汓ᡛ੉呗ੜ剒⑅牘䩏⑌簾Ό⑝塚౜䩈屟㱉ᩞῳ剑ూ㘩恇⑓䩞၉恔䟲䡈ᑌ婅寥ⷥ婟⓺婀੝屔翣婜穟瓹໼䉊੔淢২丠打㉓ቝ⏹ੇቚ瑈㩑䁆⡑㱀牆ə汍㱚㩈塋娵剎娽ⓧࡉ砭:৲偂㗮偔䰺㾮偝ヶ㻣江剚⑈峿緧ၚ䐾ῧفُٝ၎⠷䀱剕㩒䩝機緰簾⿼≜׮偔䗼᱘栩䨮偖㧡䙉䙁所≅穝䙁਼ⱀ偟㩒䙒䉚䉜⩓㩂燩䩝扞Ῡ塙牒偍牎牒牕烬4䙋摉痣⑝䉛㷷䩆ⷣ牉(㉙⻶䡃呑෸২丱≜嗣R滿♈旣ᐿ௭⿾翯䣭㠪㑁੓桒㱊ɚ㱙㯷穟⁎汈牊⡆扔剒㩐䩘䠧⡙到䡐凹摍)䈰栮⠭⓮偔≜䡐ሣヹ䙚㠥搳᣿緣㧻䉉ਤᙝ䙏瑖牝籚7၉牕㩍䩝㩑ᙛ燿揾⿳燣⑅珧恃汅搫Ⱚ剋Ʌొ⓲⩌䩜♓摀籃♑+♃◰䑘ۦ晎ⱊ穊㉆穏䟼晅ⱐሳ姵氤p♍婁⁞券㙒᣺㾬㙇婂㱏婑晀㩔ɝ੐牀٘牜揶扅汎㛡乻懦䤤篭⧪䉆篬䄧࡛>⾳ሪِሽ侭瑞ừ恍㿡♁滲ᣪ䉏ᑒ䙎ヽ⛹䩑噏ᙂ䙃瑖♛׽ᙅɈ属♒停໻ᙈ๘样ၞ版屐穞塗㩗䙋၉㩚≗扃⡝⻪㙀৴ᙊ旿䏥瀺穙灍嵥๔㙐᏿廭搨ᐵ⿲㟼㑃ॻⱈ乞੔尾晁㙓⏩時瑋੕㙒Ɍ㩃㙋晎扔⫤槪ᙓ⌱㩋⺪⁯瑜㟭8‽㫻;䈴᱆性ᙏࣰ乎偝ౝ扎偓珮偘♛ץၐ乊♆㿹⹑摚㠼᱒偗栳⹋瑛⇺⹚剀≝昱摎᱄≃ᙙ∥䙆>䠶移癙繪湟癑㻪䇶湚湒塛㩟緥㡇㙀ヨㇻ恐၏凱屑噒䩐摟廩ᱎ核䙒≆U偄穊灋亼九๑籐੒ᛰ也ไ≄᧼㙁䑘੅Ṏ㙗㟦也⏮乛濡乄㩝晕ᡜ㩖ɛ晒恝姥Ṟ扙塀䙟緤䀿䐮偋ᐿ䨮ّ摚䐵砺秿⹓⌨栺滦凿㳢癋乂堧ᠢ๑ే幍ᙄ䉝俹塐㹛㛺ぞై穓ూ࿥Ὺ࿪毼ᑟ䱋ῠ䱗⩍篿⩟Ὼᯪ硒៼䱔ざ៼あ珢忪ぅ៼߱䱖橖߾橓硉橐呗珽ᯫ䱇えї䱊呓⩞Զ呀߮癅埫晔巻刮䟯扝⻻繒穓ⷫ๑ⱈ桅Ṕ⛵湯㷤乛≝㷢Ş㟶㑁桞㑁ᏽ㟼㿬濣桐扄⡂汇桛䯾濴瑇桉ᡓ穓䑊矷⟽濠柯Ŝ瑏ṅ㙀幍㙃晘幘ٙࡂ則癀泪哺叾剗爠о幔港䐥䅑ᙔ晚塅種栤氳⠠䷸䡀⠯௩ᠮ偕塧嘠偅♃滼⹙∤౗ᙅ䩏戭㩁⹘层䩅㩝♁ํ呞屑件ş版ŗ噛๏揶œ槸ᩒōϴ乇ⷬ慎ő㟸⟥㟴⟨濾䯹㑒㗽桛㟽穉੓㑖濧穟ṟ穉义㱖䅝⯾柿ਗ਼慒幅⩔毮㹏㡁慃⩇橞毵㹚ᑏ⩖ᑐ橘ず䱂䱋࿬橆䱘繊橘俦橋ᑎ橂俪繉ߣ䱎繍橒埾繋橖埥繁埻俫ᩀᩛᡈᩀ࿵ᩈ ф⊦兛俶◥іభр婙◨婏㏴婑ใ噟繚慟ⅅ㷸ňੑ 䩓ᓽ埩穑ᇧ䙎桞Ŏ慀濵㟱㑏䄳㟵慜㱋ṛ㉓慖汙㙟ቇㅐ剚䅈幅乔牔⑞ᗹ瑔ٚ㹊籘㧣柾㹓偆࿹㹛⩐៼ ぃ㹎ᑚ硄ぎ硅ᅐ繘߮䱕១䱓ᑞ忲繙癝㩝じक़呟珣忽橔ॉ繛橐䟻ᩕ光໰ᩌ煜ⱑ兝ᩌᑇ橏ᩛ仵琱ᑚ᯺㠤⹞២く࿿兛⅏繆ྺㅕ屇噖婏噌戽埭䊶㿢㟢慚Ō乇䀲久ᠨ⟹㟩ㅁ慅ㅙᏥ㑝ㅑ੃śቋŃੂ࡙乊䅏慐ىड़恜΅௥䥆恆㩙噖M⩁㹝ु㏲兟ౘ硐䱁ᅘ䱋㹈橗㹓煀䥛煖䱄繃ᑇᅐय़ᅘग़繈兏硄兗あ呏䱍⥇䗤峲᧪ロ繙慓織牞䥀嘴ᩍ刮䗵堠䙑寤䥉ๆླ楄ㅍH晟呂Ꮃ楌ੂ摚秷尭نㅕ㉆ᥖоᥞㅖ慃䥔ᑛ䥄濥慙䯣ㅀɋቋ穈⥛慒䅗慊扆䅘煇੍乚㩉噚ᩈ摎⅂⩌ṅ偑㳭噑囶籂婎⠶᥆稬䁐晛寶穋⡃奍و目ᨷɅ㉞ღℷɕ᥎㑞慁㑙ōㅇᥟ䥋桃深⟨奏ㅏ㉔㩟慜奂㩔煎ћ␦恟晙Ͼ῾湕⓾ῴ盡扖簾Ὸ恳滬ᅉ奉⥎煗ు楅㹃⥍㹄៵煉ᅞᑀ楟⥅ᑈ繍ᑏ煚橁珬楃硂楐兌ॕ橒॔兎楙繆ᅆ壩基ю兙े㥕ख़兜ᑃ兎ᨿᩝ祑埫џ॓祏ѝ◥奖≝⻬㥀ࡂ䥀慊䥈慅㈠䕄绣剄᥄㥀盤᥂㥁Ŋ㥉Ņ桅ŕ㑞㥁晑㥋慄㩅晀剆ࡐ幊瑈ِᅟ⡂ῳ楙⡄ᥕ剛砷幝㨷ɓࡈ㘺噆停⩉破ᠯ乘䀱╘湞⥗癒䙝㠡奆㹆屆祟㡞煞祑煄硙煈䱍毵祝煋煃祜橋祎ᩞ䱗祊߷ᅂ繜楊俨Յ߼ॗᑔՖ楆ू兒Փ楀ߥߧᠮР忰ᕄⱈ╖⥕⠻楁滶⥕⺰ᕀ᥎屔䥆ⱖ䕛奘時Ꭺ湖⥆ᇣ繁ᥞს㿷瑜䷦㑍ᥑ桙⥓ᥙ慕ō慗婋ㅈῩ㥓䕇慍晐煏䕒⥕㱞䅂煝汇瑅㿨塄硁牘౔䉛癅⹏癓䩘㹟緮гሥ῾摂㹅㹄䉛䀡਺♝籔⅁਴㕗௧ळ乁㉂摁⅚⧤湉㕒摍╜摒㕞癜‴ᠺৼ⩇栯㕋ᛸ偎⠪㙌䷮恔畋搶>噍䉅╟㙅䥝奕ᑞ畎㿡㕔塁畄砹ᐿ緧㛱ᱟӯ瑍♙∩ヱ㕐愾䉔塛៤篨栶ㇸ偐๚塆ߵ畆ൈ俦凹╔ുൔ摟㙖ൃ畜⩞,๕樻═㉗╖栶့怿㨥楃繜ᕇ౔7㏻ᕗ尦‥Ὰ滮凥ˠ稥㿦䵁⾮䵐ৱ䵗瑝繕啍Ⱝ៳䵚㿸秬俱毱祖◹㹙毽㹋࿸橕ᅉ໷繈᥋亪䵁෩ᕂ᥅㈮ⵓᓶ᯺䕏䣼߫嗾桑ㅃ᥆㥍桎㥚乜啛桒啂⡚啟䑗䕎㱃㥄幒奁⣡⹞珽癏摏ᙑ䡟緻ɂ槪祊䡗╊ᅟ╒Ր敓⥌ⵛ⥏㏼敍Սᅀ繁硆敇祛ᅏ祌俥䱀兛硘՘元救繓橞楇橇Շ䇵奝⻼ߡⵄ቉珨目⩜慌㑉䥏䣮ၞ⩎䕛ⵐ啗ⵗ䥟ⵝŁ㥓䯿ㅞ乘奆啜⥝㙟䕌῾Ɂ⣠ᕂ╍格⩖呆ോॆ䩀ࡒ၁⾾ῥ浖╗晓畛啗⹅⹅ၔ㿶ᙈ൅䙔䟮偆棩ൌ䉙㵙摌哩⩎偊≕偃浜䵗癀敊ᑔ硋⥔敄䱙ᅈᵘ珽ᅐ䥚敊忶敂ᵞ敟神߹敖ᵕ敄Փ橊ेߩᵂՐ䟣嵈ᕟ䷫㠡㵏楖䙚忬寶呕ᵖ㷻牟扏ᵐŔㅐ慄ř䓲͔慕⾡⧭䓭ⵟ䊾⾱͍䵓ⵁㅝᥜ嵉䕖㥜濽慀⥀奘浐㩔浀煉嵌奅嵊⥏੔ⷠн栮⥜♁㩟幘㕃⑟啓啌㹃商♋╅癒砤怽㗶ဵᙊ煓♇㵍Ῡ㹟㵎ᅐ絏浘絇⥔絗篴橄ᵂ橚絜ᵞᩎ絊ᵈ॑絝䱎ᵚ楁ᵃ橔呙ᵊ௤ᕆ䍒姼灎ᕆⵐᎭ͇栩͊͌᥇奅㈼捒捁͏栢䠪珥͘䁚㠱捄᯳͟ᕑř桉慙䕏䥀浟ᥛㅕ㥋䕎嵝ᡜ䍈煒䍁啜牉啍࡚㕝䍀湋⹇癖急秭浘穀ㅝᵅⷭ捐⨩៫ᵎ婂ㅋፉ捆Ỻ礥捂Ꮌ㻵䥌䯫ⵛ͐濨問捊嵀䍆嵀矣䕄流嵌浖啂浒ፌ剓帾ᗶ䍇晒׶簠畊㠸姤塞塖䨷⧠畕䨦畛䊨㕔㕋䅓嵃َ፟၂㵋恊㕁⥛㵂ᅛౄ⍏㵛浀絘效終硄絍祖⍘ᵞ硁⍗煔繀ॕ⍉敕ぅ敕忭敁俴呍絅俿こ絈灞啎峧卂ⱘ㉇⅋京半捓ๆ͜ㅗ獔⛼໭䙓ᕛ෤୓㠵穛ϯᕒ㥓䥚㥗͏ⵟ͌啐ፂ啉卄䍅卌䍔奂ፍ獔幁柬ⱞՎ㛿ᳮ恈䭈屄爮恌䭁፜㹇癛࿲煀㉈⍝㍝⩋浏柧㍔ⵙ祑ᅀ獐ᵈ獜絞⍊経獄楒ᵛᑍ⍚獉絖獅絁獌Ջ敐灓῾ी䗦Յ㱎峼煎ੋ偙Ջ兌絝㧯ु෫Ղ㨿ѝፏՑ仢ୄ᱈䕚̈́䕖͎䫠歆練绽䈶㻿ᵐ㱊晟䊦昺歆慖େⵁ୒嵉୞㙐浝䕔ፇ䑃େ䕍単ῧୋ㥟୘㏰䭜♄䭀㓢䭓凲᭓䜹䉗㇮㍙Ȥ㹉㍕片㕋㵚祁䭙⥚ᅙ䭜⍗㍒⍟㍚⍐獑ᑌい獗䭘楟煔楒獀՝⍜呙絞ᵕ終⭃絖ड़ъ՟橍ᠠ捎Մ᭒⺭ख़⭝氥Ջ्⭗ज़ћृᅘ䥄捐ㅆྡ歌䗯獉籚䥙䓪歒㭍䊪翩浄卅籘⠩浔嵊卙ㅂ嵛ᥝ歓ㅅୈ浍ୗㅔ⥄奎࡛ୖՊ䍊㩁⣧癒园╏㯦䟪ᱛ㷤ᠼ⛾Ὸ⠦塞โṗ⭜͝⻱㭜㥃๚㭔䕌戻筋灍䊫ᐣ栭搳ှ栯囹㭌戤ݛⱜ݄ᏽ㭀啚卋㭄啗᥋㉏㭋歘ፔ䍏歜ፎ啌筊ፍ嵏嵻௧摟卜♐㍓⾩恔㍂凼♂㍏啎᭞Ὺ㙍͞盶䭅噙奍ᵏ⭇獄䧬݂݄䑈ቄ歐୓䝊.ݏ琸݌⹕Ṛਫ਼制怽䗡ݛ捑慉㑖升㭏᥀䅕୛歏ቈ筑嵋ୗݞ⭔幔ᅟ廦㵊硌═ᕒ㵝⹈ൂ⨽⑍等奒ṑ]⻲❊㭞ṁ壦杇ㇱ⇬୏䣴ᇺ❁䕇捎❏͍Ş卍䕖嵓ݗ歌ፃ❝卐ᭋ㙒⑐栭╚ظ村ፇ商幂⨱ਥٓ姬怺䩅䝒李䡝⻵杗ፆ㭑*⇩⿴⅌❃⿯᝗ᕝ䥑ݓ㭕歛㭛杙୉❟㭅❍੅㥘⥔၈ᝀ᭏ݓ卆恀ᳪਰ祇㹋䍎䭕噕᝗♆ྷ௶杌ㅃϯᝃ䟿ᾱ峪ݞ刢ᠬ㝉歞䕎୑䕗捋杔啃歝ݏ杞坏⏠牌⥑坑汙坛❎㛺᭜‮䩜僿㝇栰睋⅔㭃ፋ亪㝞⿰㝀୙࣪睅堧囤㑘ㅂ㝌淩着࿨坒卄坋䥙݅䕀ፊ坃ݍ㝄ፕ㥜浉坋❈᭙呂⑊ⷹ啟㙔䩝㨴㕆䭚᱃坞㍕㍍᭝偃㍑㹋㍋ᭈⵂ⍍䭟浍࿠孄橘獋煔ᵑ⍜獜子⭊獍䱚孔⭖孜⭓敁孛敎ॏ橁ढ़楇੒ㅖᕋ獞ᕐᎲ㑘ㅈ歚捙ᕉⱍ睅呑睇ɇ㥙杈㛢䠼䥓捙歇́㝑ୂ坙㝟睕㝙㥍❕升ݘᝇ㝜ཎנ䭆ፖ㩟延ན坈村ད᭜杝浝᭖祔⍛㍛᭕䭙࿪⍀ᵓ坂敎⍘孇煔孎敎忢孁絘⭃⍆孋⍎孞佗⍅獚⭙佖⭖克❟ᡚⵌ㭆ⱒ⽎ㅓ᝟筞刡稶䥗䓬⾿᝙ࣹ὜䷮ᐻ擡᛿Ĥ怾ȱ哳盹㳪ⷦ侢䇴9὏壼␾㚭㣯续栮༪᳣筜婑㡍ὑⵌ戹὘݊䣣ᣥ὞杍彀擶滢ᠥ;㰪␣Ὄ+Ὁ䨧὘糪ᐥ㡍㡍書磴糠擿Ὓ∾⣯嵯哾爷坚ⱆ䰦㽊㓮ὑ=㽉⿲姿仲晁቏䣢㠷㽉䛢㽆=㡌ླ㡘罃搯彅吸⫶⣶ሥ㽀೨罟日令቙罂-໭䊩Ю㿣彞჻罜十㨦网<మ㽎[♄㉝䓳吧罀⽌房罓ᓴ<⽍嵡Ä燯೾㽔⫴ǴအㇷՂ䊰׹ᓹÄቔ-䊹∱ÂᎸ䃕᥉ᐿ䨴刡ᐤᡝ懻㰸拮罜晴㏤䳥⡋㳣⇼䀶僾⃹坥彧䍦䉶䃯རᨶ圸渰䋶囨の稠᛿࣫秩㝧競ॷ坖᧠೬䃄቙∨䃘䃅睝⺣睂䠢䃊਻:䃖寤栥ᐨ⫿爺㠩䈾ဤ᧵娯ὕ壱䃏緹䃔ǵ䃞䥮晴=⺬彛潡⃩繾䉲勿椨⃆堢․⃖⾬⃐噌ᗦ⤧啺⃒♶⃌姾⃁⃏፝⺭䊠$䰟ᆩ⬰廀幂௼׀峆捠坾歄梀冠ಀ媀吘஬扤毽ⓠ堲ݸ‘楬淸欈ର唀哚暌〉ৣ⤡๞曢θڡ欖ⶸ♢झര厀䑐⼜枢暪⿰搁搰堰愿Ὦ杀夠傰哿ὲର团䀠Gࡷ撍ᡸ䡹偵⁳&䡷偱䡽䀤ぷ\"みᨫ䡿㪇ᾰ徸⡹冬⡳粊⡰擂-᡽㘉碈᡻▌ᡸ尷ᡶᡸ䀭ᡶ慨䀬ᒂ箴硴掅ᬰ氪く⁰咆*簮挂劀҉ࠢ欽ठ羷⾹ߩ䤣ဠᜉz硳⤪硸硽Ѳ硽ѵᒎ硲䔫ኍ硻硱窀㡽⡨ѽ༌Ѷ~欿➎ѹѸ尴硹ᒂऺ⑹䪆䀩瞂箵⑴掀咉爬残䤧䤬恹爯͍᰸Ѹ䘻⤤剎摰ރជ䑶恻⑻㍠摷咈䚠㒅㒧璉⎫០ಀҬ琢ఢ嚄ƃ䱧碠摺暿࿣㒅㴢欯恏ဧ憊槁ࠫῃ爭睭吠Ḫ玠㐨埢㐡ဦ劁ဨ⺋⦆⺋ࠣ␦ᆇↃ圯ሇȠ䜃⋋呴ಁ£璆↠Ī筀氯恰ఢ㑿椎㑼K紥㑺紣㑷㑳ↀ瑴䈢…笶⧎摆瑳䢪ƶȆㄭ㞂ᮌ䪋⑳Ѹ䀫⑽満媅·㖾冎媆Ḻ⼏琡丿䊅ጦ爫碌䠡䴇窇䰢㨯⁳ᾶ〧ⱴᖀ咀ᰢ䴭⮄☣㤬㡿ひΈ㇆ዉ㡱Ⅼⱶ䱽燥溄ڇ䦲ᱹဲโ⁲夡塎✀咀攠硉⊄㡵坮摽粋ぺ{殲䀦箆㲹sᱷ㡷䑋抎怠ဢ箸㱷⑷滏ᱷ埨屻粇ᡢ屵⠥庁屵屹瞈尲㱹䱲㱶慢漣ᡲ砿ʫ㞏侷䤣檈徴笊屷椃礡ᠤ㨬屷怡窃例猾ਧử澌縯,ᐩ恼ំ㿃恻傆翁㯋䟍恥桳䁂漦៭៦氡䨡ုɷ〪硌㴤䱹㠸倹焬䪎籹䱾籺澿琡␡籴㾍犀尅攀⢉倫籺ᖏ水㨧㔀⎅)≽燫䐲批䱸ተ扶慦殲紂箾ቻ㾄ⱷ䚁批ሼᑶ庌摹㤢屵汸ᜥቱ㎬ᑾࣩ瑴厡ᑼ⢥ᑶ欢欫ᑺ㰨ƌ㷠箤呰尯攭ῡဦ呴ឩ呱ጪ瑷呼炈㑷ঠ౵帤౱䀧〩㑿悶౾຋㑿㑻ࠨ瑳౲瑶䷀䱸Í剻キ瑴牷瑶‪牶㑱㑺౱ီ౿牸੼瑱㬌䫊੹⺋殴㸯扳☮剹䱾剳ࡹ㊏徻搷撍ࡶ䊍䈇笀塴縯⁵␷簬⾲&⩿潧㺌灵恼䉸ⱀ烎灱欩灿琭灴玊ၿ⬮ၸࡰ呠Ḧ᪂᾽玡抍،䪊ᡲस橹䪆⩴⩷䱰㾿慯᩿㊁⩸༅⩴ᰣ⩴਷⩶⡺+᩹⡴៏濋矁煁橶喁灹紬ၷ橻灰᩿灼ⴄ᩿橢ᩳⱶ᩻ඩᴧ䨮∥ᩱ徺㖲婹䪉ᡰ婸撿䱱৫空婶ḹ⩼䡺⤯偰庋⩶恿婷ừ暈燅傂㯂㩹㧉橺㜭橺紣灵㴧灹唁ၲᮆ晨空犉尬氢穼⠦桩{㡲ऴٳ穱䪅ᱶㄫ穾⩲پ婶ٽ⩴ᖅٷへᜣٻ揧ٹ傂䅍傉䌦灶㩵橱㩵灱䙹⮨ᩰ⒌᩽ᐄ穸♾ᩲ䪊♳㡹穾ᢷ♳抈ठ ㄺ䒸⤺䅶Ⲃ⢩捶⣶⫶ⷪ䥂眒㜿㝛㕀Ȃ⩸盄瀬׶⳶⡶⹤㋖⫶⮁⟈͐͐ݧ㏹Ӑ倁⒖⺖ⱁج⩠Օأㄖ⨰燑䭑ࠖ⢖⪄㒎喖ⱎ侖⴮⤠ܪ㙠ޚ⬇⒄〮ⳬ⡮⤮⹨ػဂʠˌ⬮⻡ɺ⮎咄㕮⬒ݮⳮ⺮⼖ⶮⰖ⵨߮⣼юⱮ⯘⯮⭮⮒ˌ⥮Ⳍ烠Ӯ⾤㜮⠦⥹Ϯ⪎⩎⦮⸠ήⰩ攎〒皎⻎⤩࠾⸰⸂㏮⣨䆎ⱺ㎎⧮⢩撾ⷤ䜎⥎⸎⭎⹨ʾ⸾⯩䡾⨢䜾ⰩҾ⢬㜐矎⦖⻮⥊Ⲯ⭾⿾⪬㉾⤒⦔ž⽷㏾ⷔマ⣾⫫䯞⺻౞⢖ⱬ㉞⮖ⷮ⾞⬖⫞⨖⨂Ж⼞⬣や瞨㎔㓪㎴ۨΌԉàұ܄Ğ⢮⮎圡ⲡ⸰ơ⩄ȎⰎ⥛摡⺟١⪱̨狫䳡⪡⥡⮁⎴ɐ̉ʜ掉஠š⫮ⴞ⢩晁ⵁ⪏㚑ࣁ⧡⹎⸞ⵎ⽷㗁⾠́⢁ⳁ⨡Ⱞ⿉ށ⮠ԁ⿢㑁⸂㠁ⳁⶎ⹞⼞ࡡ⥁⾠܁⭡⸣㔱⪁⢯㙤ぱⶡ⮁⇔⮡⾎⭑ݱ⨞⥁ֲㆧ曱⨁ⳬ⽱⭱⣱⮾⥹Ѩա⥎⾒㟱Ⲟ⳿䣑⮁⠒ⵑ⥞⮎咑⧱⦔߀⦧斑ⱑ⯘ⲑ⢑⪑ⲱ⢩枨ӑ⦁⤑⬇∩ⷡ⳿䨩⮁≪ۄ⦾⢱⾍ॹƩ⸩ⷱ⸖⽷㉩⢩ⵕ䩩⮺㝩⼱⻁⭑䝩⺁⥩〞⽷ㆰI⩱⢌㕉ⴂԄୠࠑ⡩ⴠ乩⦔˖㎄Àˈ؜⯀ˈӰל⯩ҀϩܦŶ燉⣩⼸䵎瓪㎨ʐ疨ҴƐ狁⾡⢩改ⱨܹⲹⱉ⥛抮⩐ɄʈɄڴɄҮ㋔ܩ⤠ۨɄӮ੄ӨɄ ʲሣᢒሤ等 ᠢሤ䂒娡ᠢሥሢሠ$⤲Ǘ L呸啺ǴĲ ǉण䔡ढヹⴣ壸䀠!㐴ベ榆Ⰶ⮌⭭㋁⩆⫆᎝峀㶒⯆⪵匱⪩悃䪊̈⢫ğ₩f洿ૄ犲簦⩠t剠y浜↮ᰬ䳵಄峍0䮓䂓䳲惕浰Ⱍ䶾㷣⋍ļʚↅ勱⪁⯦ጙ嶯岚混ŉ᱇ǘ嶱⭔Ⰳ爥⪥⮳≑⩠Ʈ⪏©ȂĀƳ≼↥䅲Ǡ䫍|⃆ථⰇ⋍Õ⭜ⅲŤ狍ǜ䲩lé冒%ƀ⫍ǅŃA⯙牅⭌憳⏪⩆䐍⮥⬕居⬋ͥ⫬⫬∄ↄ䄥⨷υ⮅⮜䄻ȅ⬵⮌ƣ⯵⯀䉠ŵ⮉⅜⁕⩮⫯䁦涕⫆ตⰂ⃒淾⯜䱗â䁭⨦ೊ抎⩍⬗ē⫍⭃ī⫆嶠沝⫉≦沽⨮淽⯊उᏕ䩶†ਬ涒涙ᵨᷴᱎፊ౷牍䭬淙⭂浒䵰戨ɾ猧⭸䭑ීΨႂ扁઴済㊈Åⱖ熋Ჸ嶾ਊ䩧⭽Uǽø₿䇍䄢௾䭵ᎌ∜峖䴆惗⭏⫍ƒŅl!⭷⨯
... [47032 more characters cut, run the example to see the whole response]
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
{"type":"hello","clientName":"client-0","versions":{"flowr":"2.17.21","r":"4.6.2","engine":"r-shell"}}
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
{"type":"response-file-analysis","format":"json","id":"1","results":{"parse":{"files":[{"parsed":"[1,1,1,6,7,0,\"expr\",false,\"x <- 1\"],[1,1,1,1,1,3,\"SYMBOL\",true,\"x\"],[1,1,1,1,3,7,\"expr\",false,\"x\"],[1,3,1,4,2,7,\"LEFT_ASSIGN\",true,\"<-\"],[1,6,1,6,4,5,\"NUM_CONST\",true,\"1\"],[1,6,1,6,5,7,\"expr\",false,\"1\"],[2,1,2,5,16,0,\"expr\",false,\"x + 1\"],[2,1,2,1,10,12,\"SYMBOL\",true,\"x\"],[2,1,2,1,12,16,\"expr\",false,\"x\"],[2,3,2,3,11,16,\"'+'\",true,\"+\"],[2,5,2,5,13,14,\"NUM_CONST\",true,\"1\"],[2,5,2,5,14,16,\"expr\",false,\"1\"]","filePath":"/tmp/tmp-147471-LCvpKvd4Fgc1-.R"}],".meta":{}},"normalize":{"ast":{"type":"RProject","files":[{"root":{"type":"RExpressionList","children":[{"type":"RBinaryOp","location":[1,3,1,4],"lhs":{"type":"RSymbol","location":[1,1,1,1],"content":"x","lexeme":"x","info":{"fullRange":[1,1,1,1],"adToks":[],"id":0,"parent":2,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-147471-LCvpKvd4Fgc1-.R"}},"rhs":{"location":[1,6,1,6],"lexeme":"1","info":{"fullRange":[1,6,1,6],"adToks":[],"id":1,"parent":2,"role":"bin-r","index":1,"nest":0,"file":"/tmp/tmp-147471-LCvpKvd4Fgc1-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,1,1,6],"adToks":[],"id":2,"parent":6,"nest":0,"file":"/tmp/tmp-147471-LCvpKvd4Fgc1-.R","index":0,"role":"el-c"}},{"type":"RBinaryOp","location":[2,3,2,3],"lhs":{"type":"RSymbol","location":[2,1,2,1],"content":"x","lexeme":"x","info":{"fullRange":[2,1,2,1],"adToks":[],"id":3,"parent":5,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-147471-LCvpKvd4Fgc1-.R"}},"rhs":{"location":[2,5,2,5],"lexeme":"1","info":{"fullRange":[2,5,2,5],"adToks":[],"id":4,"parent":5,"role":"bin-r","index":1,"nest":0,"file":"/tmp/tmp-147471-LCvpKvd4Fgc1-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"operator":"+","lexeme":"+","info":{"fullRange":[2,1,2,5],"adToks":[],"id":5,"parent":6,"nest":0,"file":"/tmp/tmp-147471-LCvpKvd4Fgc1-.R","index":1,"role":"el-c"}}],"info":{"adToks":[],"id":6,"nest":0,"file":"/tmp/tmp-147471-LCvpKvd4Fgc1-.R","role":"root","index":0}},"filePath":"/tmp/tmp-147471-LCvpKvd4Fgc1-.R"}],"info":{"id":7}},".meta":{}},"dataflow":{"unknownReferences":[],"in":[{"nodeId":2,"name":"<-","type":2},{"nodeId":5,"name":"+","type":2}],"out":[{"nodeId":0,"name":"x","type":4,"definedAt":2,"value":[1]}],"environment":{"level":0,"current":{"id":2531,"parent":"<BuiltInEnvironment>","memory":[["x",[{"nodeId":0,"name":"x","type":4,"definedAt":2,"value":[1]}]],["#sink:output",[{"nodeId":5,"name":"#sink:output","type":4,"definedAt":5,"cds":[]}]]],"globalEnv":true}},"graph":{"rootVertices":[1,0,2,3,4,5],"vertexInformation":[[1,{"tag":"value","id":1}],[0,{"tag":"vdef","id":0,"source":[1]}],[2,{"tag":"fcall","id":2,"name":"<-","onlyBuiltin":true,"args":[{"nodeId":0,"type":32},{"nodeId":1,"type":32}],"origin":["builtin:assign"]}],[3,{"tag":"use","id":3}],[4,{"tag":"value","id":4}],[5,{"tag":"fcall","id":5,"name":"+","onlyBuiltin":true,"args":[{"nodeId":3,"type":32},{"nodeId":4,"type":32}],"origin":["builtin:d"]}]],"edgeInformation":[[2,[[1,{"types":65}],[0,{"types":72}],["built-in:<-",{"types":5}],[3,{"types":4096}]]],[1,[[0,{"types":4096}]]],[0,[[2,{"types":4098}],[1,{"types":2}]]],[5,[[3,{"types":65}],[4,{"types":65}],["built-in:+",{"types":5}]]],[3,[[0,{"types":1}],[4,{"types":4096}]]],[4,[[5,{"types":4096}]]]],"_unknownSideEffects":[],"_ambientAccess":[[5,{"reads":["#options","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}]]},"entryPoint":2,"cfgEntry":1,"exitPoints":[{"type":0,"nodeId":5}],"hooks":[],".meta":{}}}}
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
{"type":"response-slice","id":"2","results":{"slice":{"timesHitThreshold":0,"result":[3,0,2,1],"slicedFor":[3,3],"freeNames":[],".meta":{}},"reconstruct":{"code":"x <- 1\nx","files":[{"path":"/tmp/tmp-147471-LCvpKvd4Fgc1-.R","code":"x <- 1\nx"}],"linesWithAutoSelected":0,".meta":{}}}}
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
{"type":"hello","clientName":"client-0","versions":{"flowr":"2.17.21","r":"4.6.2","engine":"r-shell"}}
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

You are running flowR v2.17.21 (use :version for details). Check for newer releases and per-install upgrade steps (Docker, npm, source) at:
  https://github.com/flowr-analysis/flowr/releases
```

</details>
				
```json
{"type":"response-repl-execution","id":"1","result":"\nIf enabled ('--r-session-access' and if using the 'r-shell' engine), you can just enter R expressions which get evaluated right away:\nR> 1 + 1\n[1] 2\n\nBesides that, you can use the following commands. The scripts can accept further arguments. In general, those ending with [*] may be called with and without the star. \nThere are the following basic commands:\n  :controlflow[*]     Get mermaid code for the control-flow graph of R code (star: Returns the URL to mermaid.live) (aliases: :cfg, :cf)\n     variants: :controlflowbb[*] (:cfgb, :cfb)\n  :dataflow[*]        Get mermaid code for the dataflow graph (star: Returns the URL to mermaid.live) (aliases: :d, :df)\n     variants: :dataflowascii (:df!), :dataflowsilent (:d#, :df#), :dataflowsimple[*] (:ds, :dfs)\n  :execute            Execute the given code as R code. This requires the `--r-session-access` flag to be set and requires the r-shell engine. (aliases: :e, :r)\n  :help               Show help information (aliases: :h, :?)\n  :normalize[*]       Get mermaid code for the normalized AST of R code (star: Returns the URL to mermaid.live) (alias: :n)\n     variants: :normalize# (:n#)\n  :parse              Prints ASCII Art of the parsed, unmodified AST (alias: :p)\n  :query[*]           Query the given R code (use 'help' for more information) (star: Similar to query, but returns the output in json format.)\n  :quit               End the repl (aliases: :q, :exit)\n  :signature          Inspect and extend the signature database: `query` (identical to :query @signature), `info <name>` for where a function comes from (identical to :query @function-info), `add <path>` to mount another database/source, `download` to fetch the full-history database. (alias: :sig)\n  :version            Prints the version of flowR as well as the current version of R\n\nFurthermore, you can directly call the following scripts which accept arguments. If you are unsure, try to add --help after the command.\n  :benchmark          Benchmark the static backwards slicer\n  :slicer             Static backwards executable slicer for R\n  :summarizer         Summarize the results of the benchmark\n\nYou can combine commands by separating them with a semicolon ;.\n\nCommands that accept a file path support two path prefixes:\n  file://<path>   run the command once on the given file or folder\n  watch://<path>  re-run the command whenever the file (or any file in the folder) changes\n                     Press Ctrl+C or enter any other command to leave watch mode.\n\nYou are running flowR v2.17.21 (use :version for details). Check for newer releases and per-install upgrade steps (Docker, npm, source) at:\n  https://github.com/flowr-analysis/flowr/releases\n","stream":"stdout"}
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
{"type":"hello","clientName":"client-0","versions":{"flowr":"2.17.21","r":"4.6.2","engine":"r-shell"}}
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
{"type":"response-file-analysis","format":"json","id":"1","results":{"parse":{"files":[{"parsed":"[1,1,1,15,10,0,\"expr\",false,\"library(ggplot)\"],[1,1,1,7,1,3,\"SYMBOL_FUNCTION_CALL\",true,\"library\"],[1,1,1,7,3,10,\"expr\",false,\"library\"],[1,8,1,8,2,10,\"'('\",true,\"(\"],[1,9,1,14,4,6,\"SYMBOL\",true,\"ggplot\"],[1,9,1,14,6,10,\"expr\",false,\"ggplot\"],[1,15,1,15,5,10,\"')'\",true,\")\"],[2,1,2,14,23,0,\"expr\",false,\"library(dplyr)\"],[2,1,2,7,14,16,\"SYMBOL_FUNCTION_CALL\",true,\"library\"],[2,1,2,7,16,23,\"expr\",false,\"library\"],[2,8,2,8,15,23,\"'('\",true,\"(\"],[2,9,2,13,17,19,\"SYMBOL\",true,\"dplyr\"],[2,9,2,13,19,23,\"expr\",false,\"dplyr\"],[2,14,2,14,18,23,\"')'\",true,\")\"],[3,1,3,14,36,0,\"expr\",false,\"library(readr)\"],[3,1,3,7,27,29,\"SYMBOL_FUNCTION_CALL\",true,\"library\"],[3,1,3,7,29,36,\"expr\",false,\"library\"],[3,8,3,8,28,36,\"'('\",true,\"(\"],[3,9,3,13,30,32,\"SYMBOL\",true,\"readr\"],[3,9,3,13,32,36,\"expr\",false,\"readr\"],[3,14,3,14,31,36,\"')'\",true,\")\"],[5,1,5,25,42,-59,\"COMMENT\",true,\"# read data with read_csv\"],[6,1,6,28,59,0,\"expr\",false,\"data <- read_csv('data.csv')\"],[6,1,6,4,45,47,\"SYMBOL\",true,\"data\"],[6,1,6,4,47,59,\"expr\",false,\"data\"],[6,6,6,7,46,59,\"LEFT_ASSIGN\",true,\"<-\"],[6,9,6,28,57,59,\"expr\",false,\"read_csv('data.csv')\"],[6,9,6,16,48,50,\"SYMBOL_FUNCTION_CALL\",true,\"read_csv\"],[6,9,6,16,50,57,\"expr\",false,\"read_csv\"],[6,17,6,17,49,57,\"'('\",true,\"(\"],[6,18,6,27,51,53,\"STR_CONST\",true,\"'data.csv'\"],[6,18,6,27,53,57,\"expr\",false,\"'data.csv'\"],[6,28,6,28,52,57,\"')'\",true,\")\"],[7,1,7,30,76,0,\"expr\",false,\"data2 <- read_csv('data2.csv')\"],[7,1,7,5,62,64,\"SYMBOL\",true,\"data2\"],[7,1,7,5,64,76,\"expr\",false,\"data2\"],[7,7,7,8,63,76,\"LEFT_ASSIGN\",true,\"<-\"],[7,10,7,30,74,76,\"expr\",false,\"read_csv('data2.csv')\"],[7,10,7,17,65,67,\"SYMBOL_FUNCTION_CALL\",true,\"read_csv\"],[7,10,7,17,67,74,\"expr\",false,\"read_csv\"],[7,18,7,18,66,74,\"'('\",true,\"(\"],[7,19,7,29,68,70,\"STR_CONST\",true,\"'data2.csv'\"],[7,19,7,29,70,74,\"expr\",false,\"'data2.csv'\"],[7,30,7,30,69,74,\"')'\",true,\")\"],[9,1,9,17,98,0,\"expr\",false,\"m <- mean(data$x)\"],[9,1,9,1,81,83,\"SYMBOL\",true,\"m\"],[9,1,9,1,83,98,\"expr\",false,\"m\"],[9,3,9,4,82,98,\"LEFT_ASSIGN\",true,\"<-\"],[9,6,9,17,96,98,\"expr\",false,\"mean(data$x)\"],[9,6,9,9,84,86,\"SYMBOL_FUNCTION_CALL\",true,\"mean\"],[9,6,9,9,86,96,\"expr\",false,\"mean\"],[9,10,9,10,85,96,\"'('\",true,\"(\"],[9,11,9,16,91,96,\"expr\",false,\"data$x\"],[9,11,9,14,87,89,\"SYMBOL\",true,\"data\"],[9,11,9,14,89,91,\"expr\",false,\"data\"],[9,15,9,15,88,91,\"'$'\",true,\"$\"],[9,16,9,16,90,91,\"SYMBOL\",true,\"x\"],[9,17,9,17,92,96,\"')'\",true,\")\"],[10,1,10,8,110,0,\"expr\",false,\"print(m)\"],[10,1,10,5,101,103,\"SYMBOL_FUNCTION_CALL\",true,\"print\"],[10,1,10,5,103,110,\"expr\",false,\"print\"],[10,6,10,6,102,110,\"'('\",true,\"(\"],[10,7,10,7,104,106,\"SYMBOL\",true,\"m\"],[10,7,10,7,106,110,\"expr\",false,\"m\"],[10,8,10,8,105,110,\"')'\",true,\")\"],[12,1,14,20,158,0,\"expr\",false,\"data %>%\\n\\tggplot(aes(x = x, y = y)) +\\n\\tgeom_point()\"],[12,1,13,33,149,158,\"expr\",false,\"data %>%\\n\\tggplot(aes(x = x, y = y))\"],[12,1,12,4,116,118,\"SYMBOL\",true,\"data\"],[12,1,12,4,118,149,\"expr\",false,\"data\"],[12,6,12,8,117,149,\"SPECIAL\",true,\"%>%\"],[13,9,13,33,147,149,\"expr\",false,\"ggplot(aes(x = x, y = y))\"],[13,9,13,14,120,122,\"SYMBOL_FUNCTION_CALL\",true,\"ggplot\"],[13,9,13,14,122,147,\"expr\",false,\"ggplot\"],[13,15,13,15,121,147,\"'('\",true,\"(\"],[13,16,13,32,142,147,\"expr\",false,\"aes(x = x, y = y)\"],[13,16,13,18,123,125,\"SYMBOL_FUNCTION_CALL\",true,\"aes\"],[13,16,13,18,125,142,\"expr\",false,\"aes\"],[13,19,13,19,124,142,\"'('\",true,\"(\"],[13,20,13,20,126,142,\"SYMBOL_SUB\",true,\"x\"],[13,22,13,22,127,142,\"EQ_SUB\",true,\"=\"],[13,24,13,24,128,130,\"SYMBOL\",true,\"x\"],[13,24,13,24,130,142,\"expr\",false,\"x\"],[13,25,13,25,129,142,\"','\",true,\",\"],[13,27,13,27,134,142,\"SYMBOL_SUB\",true,\"y\"],[13,29,13,29,135,142,\"EQ_SUB\",true,\"=\"],[13,31,13,31,136,138,\"SYMBOL\",true,\"y\"],[13,31,13,31,138,142,\"expr\",false,\"y\"],[13,32,13,32,137,142,\"')'\",true,\")\"],[13,33,13,33,143,147,\"')'\",true,\")\"],[13,35,13,35,148,158,\"'+'\",true,\"+\"],[14,9,14,20,156,158,\"expr\",false,\"geom_point()\"],[14,9,14,18,151,153,\"SYMBOL_FUNCTION_CALL\",true,\"geom_point\"],[14,9,14,18,153,156,\"expr\",false,\"geom_point\"],[14,19,14,19,152,156,\"'('\",true,\"(\"],[14,20,14,20,154,156,\"')'\",true,\")\"],[16,1,16,22,184,0,\"expr\",false,\"plot(data2$x, data2$y)\"],[16,1,16,4,163,165,\"SYMBOL_FUNCTION_CALL\",true,\"plot\"],[16,1,16,4,165,184,\"expr\",false,\"plot\"],[16,5,16,5,164,184,\"'('\",true,\"(\"],[16,6,16,12,170,184,\"expr\",false,\"data2$x\"],[16,6,16,10,166,168,\"SYMBOL\",true,\"data2\"],[16,6,16,10,168,170,\"expr\",false,\"data2\"],[16,11,16,11,167,170,\"'$'\",true,\"$\"],[16,12,16,12,169,170,\"SYMBOL\",true,\"x\"],[16,13,16,13,171,184,\"','\",true,\",\"],[16,15,16,21,179,184,\"expr\",false,\"data2$y\"],[16,15,16,19,175,177,\"SYMBOL\",true,\"data2\"],[16,15,16,19,177,179,\"expr\",false,\"data2\"],[16,20,16,20,176,179,\"'$'\",true,\"$\"],[16,21,16,21,178,179,\"SYMBOL\",true,\"y\"],[16,22,16,22,180,184,\"')'\",true,\")\"],[17,1,17,24,209,0,\"expr\",false,\"points(data2$x, data2$y)\"],[17,1,17,6,188,190,\"SYMBOL_FUNCTION_CALL\",true,\"points\"],[17,1,17,6,190,209,\"expr\",false,\"points\"],[17,7,17,7,189,209,\"'('\",true,\"(\"],[17,8,17,14,195,209,\"expr\",false,\"data2$x\"],[17,8,17,12,191,193,\"SYMBOL\",true,\"data2\"],[17,8,17,12,193,195,\"expr\",false,\"data2\"],[17,13,17,13,192,195,\"'$'\",true,\"$\"],[17,14,17,14,194,195,\"SYMBOL\",true,\"x\"],[17,15,17,15,196,209,\"','\",true,\",\"],[17,17,17,23,204,209,\"expr\",false,\"data2$y\"],[17,17,17,21,200,202,\"SYMBOL\",true,\"data2\"],[17,17,17,21,202,204,\"expr\",false,\"data2\"],[17,22,17,22,201,204,\"'$'\",true,\"$\"],[17,23,17,23,203,204,\"SYMBOL\",true,\"y\"],[17,24,17,24,205,209,\"')'\",true,\")\"],[19,1,19,20,235,0,\"expr\",false,\"print(mean(data2$k))\"],[19,1,19,5,215,217,\"SYMBOL_FUNCTION_CALL\",true,\"print\"],[19,1,19,5,217,235,\"expr\",false,\"print\"],[19,6,19,6,216,235,\"'('\",true,\"(\"],[19,7,19,19,230,235,\"expr\",false,\"mean(data2$k)\"],[19,7,19,10,218,220,\"SYMBOL_FUNCTION_CALL\",true,\"mean\"],[19,7,19,10,220,230,\"expr\",false,\"mean\"],[19,11,19,11,219,230,\"'('\",true,\"(\"],[19,12,19,18,225,230,\"expr\",false,\"data2$k\"],[19,12,19,16,221,223,\"SYMBOL\",true,\"data2\"],[19,12,19,16,223,225,\"expr\",false,\"data2\"],[19,17,19,17,222,225,\"'$'\",true,\"$\"],[19,18,19,18,224,225,\"SYMBOL\",true,\"k\"],[19,19,19,19,226,230,\"')'\",true,\")\"],[19,20,19,20,231,235,\"')'\",true,\")\"]","filePath":"/tmp/tmp-147471-Ruv4I3ahIECw-.R"}],".meta":{}},"normalize":{"ast":{"type":"RProject","files":[{"root":{"type":"RExpressionList","children":[{"type":"RFunctionCall","named":true,"location":[1,1,1,7],"lexeme":"library","functionName":{"type":"RSymbol","location":[1,1,1,7],"content":"library","lexeme":"library","info":{"fullRange":[1,1,1,15],"adToks":[],"id":0,"parent":3,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-147471-Ruv4I3ahIECw-.R"}},"arguments":[{"type":"RArgument","location":[1,9,1,14],"lexeme":"ggplot","value":{"type":"RSymbol","location":[1,9,1,14],"content":"ggplot","lexeme":"ggplot","info":{"fullRange":[1,9,1,14],"adToks":[],"id":1,"parent":2,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-147471-Ruv4I3ahIECw-.R"}},"info":{"fullRange":[1,9,1,14],"adToks":[],"id":2,"parent":3,"nest":0,"file":"/tmp/tmp-147471-Ruv4I3ahIECw-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[1,1,1,15],"adToks":[],"id":3,"parent":90,"nest":0,"file":"/tmp/tmp-147471-Ruv4I3ahIECw-.R","index":0,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[2,1,2,7],"lexeme":"library","functionName":{"type":"RSymbol","location":[2,1,2,7],"content":"library","lexeme":"library","info":{"fullRange":[2,1,2,14],"adToks":[],"id":4,"parent":7,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-147471-Ruv4I3ahIECw-.R"}},"arguments":[{"type":"RArgument","location":[2,9,2,13],"lexeme":"dplyr","value":{"type":"RSymbol","location":[2,9,2,13],"content":"dplyr","lexeme":"dplyr","info":{"fullRange":[2,9,2,13],"adToks":[],"id":5,"parent":6,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-147471-Ruv4I3ahIECw-.R"}},"info":{"fullRange":[2,9,2,13],"adToks":[],"id":6,"parent":7,"nest":0,"file":"/tmp/tmp-147471-Ruv4I3ahIECw-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[2,1,2,14],"adToks":[],"id":7,"parent":90,"nest":0,"file":"/tmp/tmp-147471-Ruv4I3ahIECw-.R","index":1,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[3,1,3,7],"lexeme":"library","functionName":{"type":"RSymbol","location":[3,1,3,7],"content":"library","lexeme":"library","info":{"fullRange":[3,1,3,14],"adToks":[],"id":8,"parent":11,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-147471-Ruv4I3ahIECw-.R"}},"arguments":[{"type":"RArgument","location":[3,9,3,13],"lexeme":"readr","value":{"type":"RSymbol","location":[3,9,3,13],"content":"readr","lexeme":"readr","info":{"fullRange":[3,9,3,13],"adToks":[],"id":9,"parent":10,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-147471-Ruv4I3ahIECw-.R"}},"info":{"fullRange":[3,9,3,13],"adToks":[],"id":10,"parent":11,"nest":0,"file":"/tmp/tmp-147471-Ruv4I3ahIECw-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[3,1,3,14],"adToks":[],"id":11,"parent":90,"nest":0,"file":"/tmp/tmp-147471-Ruv4I3ahIECw-.R","index":2,"role":"el-c"}},{"type":"RBinaryOp","location":[6,6,6,7],"lhs":{"type":"RSymbol","location":[6,1,6,4],"content":"data","lexeme":"data","info":{"fullRange":[6,1,6,4],"adToks":[],"id":12,"parent":17,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-147471-Ruv4I3ahIECw-.R"}},"rhs":{"type":"RFunctionCall","named":true,"location":[6,9,6,16],"lexeme":"read_csv","functionName":{"type":"RSymbol","location":[6,9,6,16],"content":"read_csv","lexeme":"read_csv","info":{"fullRange":[6,9,6,28],"adToks":[],"id":13,"parent":16,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-147471-Ruv4I3ahIECw-.R"}},"arguments":[{"type":"RArgument","location":[6,18,6,27],"lexeme":"'data.csv'","value":{"type":"RString","location":[6,18,6,27],"content":{"str":"data.csv","quotes":"'"},"lexeme":"'data.csv'","info":{"fullRange":[6,18,6,27],"adToks":[],"id":14,"parent":15,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-147471-Ruv4I3ahIECw-.R"}},"info":{"fullRange":[6,18,6,27],"adToks":[],"id":15,"parent":16,"nest":0,"file":"/tmp/tmp-147471-Ruv4I3ahIECw-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[6,9,6,28],"adToks":[],"id":16,"parent":17,"nest":0,"file":"/tmp/tmp-147471-Ruv4I3ahIECw-.R","index":1,"role":"bin-r"}},"operator":"<-","lexeme":"<-","info":{"fullRange":[6,1,6,28],"adToks":[{"type":"RComment","location":[5,1,5,25],"lexeme":"# read data with read_csv","info":{"fullRange":[6,1,6,28],"adToks":[]}}],"id":17,"parent":90,"nest":0,"file":"/tmp/tmp-147471-Ruv4I3ahIECw-.R","index":3,"role":"el-c"}},{"type":"RBinaryOp","location":[7,7,7,8],"lhs":{"type":"RSymbol","location":[7,1,7,5],"content":"data2","lexeme":"data2","info":{"fullRange":[7,1,7,5],"adToks":[],"id":18,"parent":23,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-147471-Ruv4I3ahIECw-.R"}},"rhs":{"type":"RFunctionCall","named":true,"location":[7,10,7,17],"lexeme":"read_csv","functionName":{"type":"RSymbol","location":[7,10,7,17],"content":"read_csv","lexeme":"read_csv","info":{"fullRange":[7,10,7,30],"adToks":[],"id":19,"parent":22,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-147471-Ruv4I3ahIECw-.R"}},"arguments":[{"type":"RArgument","location":[7,19,7,29],"lexeme":"'data2.csv'","value":{"type":"RString","location":[7,19,7,29],"content":{"str":"data2.csv","quotes":"'"},"lexeme":"'data2.csv'","info":{"fullRange":[7,19,7,29],"adToks":[],"id":20,"parent":21,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-147471-Ruv4I3ahIECw-.R"}},"info":{"fullRange":[7,19,7,29],"adToks":[],"id":21,"parent":22,"nest":0,"file":"/tmp/tmp-147471-Ruv4I3ahIECw-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[7,10,7,30],"adToks":[],"id":22,"parent":23,"nest":0,"file":"/tmp/tmp-147471-Ruv4I3ahIECw-.R","index":1,"role":"bin-r"}},"operator":"<-","lexeme":"<-","info":{"fullRange":[7,1,7,30],"adToks":[],"id":23,"parent":90,"nest":0,"file":"/tmp/tmp-147471-Ruv4I3ahIECw-.R","index":4,"role":"el-c"}},{"type":"RBinaryOp","location":[9,3,9,4],"lhs":{"type":"RSymbol","location":[9,1,9,1],"content":"m","lexeme":"m","info":{"fullRange":[9,1,9,1],"adToks":[],"id":24,"parent":32,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-147471-Ruv4I3ahIECw-.R"}},"rhs":{"type":"RFunctionCall","named":true,"location":[9,6,9,9],"lexeme":"mean","functionName":{"type":"RSymbol","location":[9,6,9,9],"content":"mean","lexeme":"mean","info":{"fullRange":[9,6,9,17],"adToks":[],"id":25,"parent":31,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-147471-Ruv4I3ahIECw-.R"}},"arguments":[{"type":"RArgument","location":[9,11,9,16],"lexeme":"data$x","value":{"type":"RAccess","location":[9,15,9,15],"lexeme":"$","accessed":{"type":"RSymbol","location":[9,11,9,14],"content":"data","lexeme":"data","info":{"fullRange":[9,11,9,14],"adToks":[],"id":26,"parent":29,"role":"acc","index":0,"nest":0,"file":"/tmp/tmp-147471-Ruv4I3ahIECw-.R"}},"operator":"$","access":[{"type":"RArgument","location":[9,16,9,16],"lexeme":"x","value":{"type":"RSymbol","location":[9,16,9,16],"content":"x","lexeme":"x","info":{"fullRange":[9,16,9,16],"adToks":[],"id":27,"parent":28,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-147471-Ruv4I3ahIECw-.R"}},"info":{"fullRange":[9,16,9,16],"adToks":[],"id":28,"parent":29,"nest":0,"file":"/tmp/tmp-147471-Ruv4I3ahIECw-.R","index":1,"role":"idx-acc"}}],"info":{"fullRange":[9,11,9,16],"adToks":[],"id":29,"parent":30,"nest":0,"file":"/tmp/tmp-147471-Ruv4I3ahIECw-.R","index":0,"role":"arg-v"}},"info":{"fullRange":[9,11,9,16],"adToks":[],"id":30,"parent":31,"nest":0,"file":"/tmp/tmp-147471-Ruv4I3ahIECw-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[9,6,9,17],"adToks":[],"id":31,"parent":32,"nest":0,"file":"/tmp/tmp-147471-Ruv4I3ahIECw-.R","index":1,"role":"bin-r"}},"operator":"<-","lexeme":"<-","info":{"fullRange":[9,1,9,17],"adToks":[],"id":32,"parent":90,"nest":0,"file":"/tmp/tmp-147471-Ruv4I3ahIECw-.R","index":5,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[10,1,10,5],"lexeme":"print","functionName":{"type":"RSymbol","location":[10,1,10,5],"content":"print","lexeme":"print","info":{"fullRange":[10,1,10,8],"adToks":[],"id":33,"parent":36,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-147471-Ruv4I3ahIECw-.R"}},"arguments":[{"type":"RArgument","location":[10,7,10,7],"lexeme":"m","value":{"type":"RSymbol","location":[10,7,10,7],"content":"m","lexeme":"m","info":{"fullRange":[10,7,10,7],"adToks":[],"id":34,"parent":35,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-147471-Ruv4I3ahIECw-.R"}},"info":{"fullRange":[10,7,10,7],"adToks":[],"id":35,"parent":36,"nest":0,"file":"/tmp/tmp-147471-Ruv4I3ahIECw-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[10,1,10,8],"adToks":[],"id":36,"parent":90,"nest":0,"file":"/tmp/tmp-147471-Ruv4I3ahIECw-.R","index":6,"role":"el-c"}},{"type":"RBinaryOp","location":[13,35,13,35],"lhs":{"type":"RFunctionCall","named":true,"infixSpecial":true,"lexeme":"data %>%\n\tggplot(aes(x = x, y = y))","location":[12,6,12,8],"functionName":{"type":"RSymbol","location":[12,6,12,8],"lexeme":"%>%","content":"%>%","info":{"id":37,"parent":52,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-147471-Ruv4I3ahIECw-.R"}},"arguments":[{"type":"RArgument","location":[12,1,12,4],"value":{"type":"RSymbol","location":[12,1,12,4],"content":"data","lexeme":"data","info":{"fullRange":[12,1,12,4],"adToks":[],"id":38,"parent":39,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-147471-Ruv4I3ahIECw-.R"}},"lexeme":"data","info":{"id":39,"parent":52,"nest":0,"file":"/tmp/tmp-147471-Ruv4I3ahIECw-.R","index":1,"role":"call-arg"}},{"type":"RArgument","location":[13,9,13,14],"value":{"type":"RFunctionCall","named":true,"location":[13,9,13,14],"lexeme":"ggplot","functionName":{"type":"RSymbol","location":[13,9,13,14],"content":"ggplot","lexeme":"ggplot","info":{"fullRange":[13,9,13,33],"adToks":[],"id":40,"parent":50,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-147471-Ruv4I3ahIECw-.R"}},"arguments":[{"type":"RArgument","location":[13,16,13,32],"lexeme":"aes(x = x, y = y)","value":{"type":"RFunctionCall","named":true,"location":[13,16,13,18],"lexeme":"aes","functionName":{"type":"RSymbol","location":[13,16,13,18],"content":"aes","lexeme":"aes","info":{"fullRange":[13,16,13,32],"adToks":[],"id":41,"parent":48,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-147471-Ruv4I3ahIECw-.R"}},"arguments":[{"type":"RArgument","location":[13,20,13,20],"lexeme":"x","name":{"type":"RSymbol","location":[13,20,13,20],"content":"x","lexeme":"x","info":{"fullRange":[13,20,13,20],"adToks":[],"id":42,"parent":44,"role":"arg-n","index":0,"nest":0,"file":"/tmp/tmp-147471-Ruv4I3ahIECw-.R"}},"value":{"type":"RSymbol","location":[13,24,13,24],"content":"x","lexeme":"x","info":{"fullRange":[13,24,13,24],"adToks":[],"id":43,"parent":44,"role":"arg-v","index":1,"nest":0,"file":"/tmp/tmp-147471-Ruv4I3ahIECw-.R"}},"info":{"fullRange":[13,20,13,20],"adToks":[],"id":44,"parent":48,"nest":0,"file":"/tmp/tmp-147471-Ruv4I3ahIECw-.R","index":1,"role":"call-arg"}},{"type":"RArgument","location":[13,27,13,27],"lexeme":"y","name":{"type":"RSymbol","location":[13,27,13,27],"content":"y","lexeme":"y","info":{"fullRange":[13,27,13,27],"adToks":[],"id":45,"parent":47,"role":"arg-n","index":0,"nest":0,"file":"/tmp/tmp-147471-Ruv4I3ahIECw-.R"}},"value":{"type":"RSymbol","location":[13,31,13,31],"content":"y","lexeme":"y","info":{"fullRange":[13,31,13,31],"adToks":[],"id":46,"parent":47,"role":"arg-v","index":1,"nest":0,"file":"/tmp/tmp-147471-Ruv4I3ahIECw-.R"}},"info":{"fullRange":[13,27,13,27],"adToks":[],"id":47,"parent":48,"nest":0,"file":"/tmp/tmp-147471-Ruv4I3ahIECw-.R","index":2,"role":"call-arg"}}],"info":{"fullRange":[13,16,13,32],"adToks":[],"id":48,"parent":49,"nest":0,"file":"/tmp/tmp-147471-Ruv4I3ahIECw-.R","index":0,"role":"arg-v"}},"info":{"fullRange":[13,16,13,32],"adToks":[],"id":49,"parent":50,"nest":0,"file":"/tmp/tmp-147471-Ruv4I3ahIECw-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[13,9,13,33],"adToks":[],"id":50,"parent":51,"nest":0,"file":"/tmp/tmp-147471-Ruv4I3ahIECw-.R","index":0,"role":"arg-v"}},"lexeme":"ggplot","info":{"id":51,"parent":52,"nest":0,"file":"/tmp/tmp-147471-Ruv4I3ahIECw-.R","index":2,"role":"call-arg"}}],"info":{"adToks":[],"id":52,"parent":55,"nest":0,"file":"/tmp/tmp-147471-Ruv4I3ahIECw-.R","role":"bin-l"}},"rhs":{"type":"RFunctionCall","named":true,"location":[14,9,14,18],"lexeme":"geom_point","functionName":{"type":"RSymbol","location":[14,9,14,18],"content":"geom_point","lexeme":"geom_point","info":{"fullRange":[14,9,14,20],"adToks":[],"id":53,"parent":54,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-147471-Ruv4I3ahIECw-.R"}},"arguments":[],"info":{"fullRange":[14,9,14,20],"adToks":[],"id":54,"parent":55,"nest":0,"file":"/tmp/tmp-147471-Ruv4I3ahIECw-.R","index":1,"role":"bin-r"}},"operator":"+","lexeme":"+","info":{"fullRange":[12,1,14,20],"adToks":[],"id":55,"parent":90,"nest":0,"file":"/tmp/tmp-147471-Ruv4I3ahIECw-.R","index":7,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[16,1,16,4],"lexeme":"plot","functionName":{"type":"RSymbol","location":[16,1,16,4],"content":"plot","lexeme":"plot","info":{"fullRange":[16,1,16,22],"adToks":[],"id":56,"parent":67,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-147471-Ruv4I3ahIECw-.R"}},"arguments":[{"type":"RArgument","location":[16,6,16,12],"lexeme":"data2$x","value":{"type":"RAccess","location":[16,11,16,11],"lexeme":"$","accessed":{"type":"RSymbol","location":[16,6,16,10],"content":"data2","
... [1030556 more characters cut, run the example to see the whole response]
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
{"type":"response-query","id":"2","results":{"call-context":{".meta":{},"kinds":{"visualize":{"subkinds":{"text":[{"id":31,"name":"mean","calls":["built-in"]},{"id":87,"name":"mean","calls":["built-in"]}]}}}},".meta":{}}}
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
                    - **call** _The function from which calls are being made. This is a slicing criterion that resolves to a function definition node._ (string)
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
                    - **criteria** [optional] _The slicing criteria of the nodes to get the inferred abstract values for._ (array)
                    Valid item types:
                        - (string)
                - _The taint query conducts taint analyses and returns their results._ (object)
                    - **type** [required] _The type of the query._ (string)
                        Only allows: 'taint'
                    - **defs** _The taint analyses to run._ (array)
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
                    - **restrictFdef** [required] _Whether to stop on fdef boundaries._ (boolean)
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
                    - **package** [optional] _The package to inspect (glob wildcards allowed); omit for a summary of the loaded databases._ (string)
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
