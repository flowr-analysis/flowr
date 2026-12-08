_<span title="an overview of flowR's interface">Generated</span> from '[wiki-interface.ts](https://github.com/flowr-analysis/flowr/tree/main/src/documentation/wiki-interface.ts "src/documentation/wiki-interface.ts")' on 2026-12-08, 12:58:25 UTC (v2.17.21, R v4.6.2), do not edit directly._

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
Query: absint (5 ms)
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
Query: linter (7 ms)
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
{"type":"response-file-analysis","format":"json","id":"1","results":{"parse":{"files":[{"parsed":"[1,1,1,6,7,0,\"expr\",false,\"x <- 1\"],[1,1,1,1,1,3,\"SYMBOL\",true,\"x\"],[1,1,1,1,3,7,\"expr\",false,\"x\"],[1,3,1,4,2,7,\"LEFT_ASSIGN\",true,\"<-\"],[1,6,1,6,4,5,\"NUM_CONST\",true,\"1\"],[1,6,1,6,5,7,\"expr\",false,\"1\"],[2,1,2,5,16,0,\"expr\",false,\"x + 1\"],[2,1,2,1,10,12,\"SYMBOL\",true,\"x\"],[2,1,2,1,12,16,\"expr\",false,\"x\"],[2,3,2,3,11,16,\"'+'\",true,\"+\"],[2,5,2,5,13,14,\"NUM_CONST\",true,\"1\"],[2,5,2,5,14,16,\"expr\",false,\"1\"]","filePath":"/tmp/tmp-2461040-2nJSlCXWtUCU-.R"}],".meta":{}},"normalize":{"ast":{"type":"RProject","files":[{"root":{"type":"RExpressionList","children":[{"type":"RBinaryOp","location":[1,3,1,4],"lhs":{"type":"RSymbol","location":[1,1,1,1],"content":"x","lexeme":"x","info":{"fullRange":[1,1,1,1],"adToks":[],"id":0,"parent":2,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-2461040-2nJSlCXWtUCU-.R"}},"rhs":{"location":[1,6,1,6],"lexeme":"1","info":{"fullRange":[1,6,1,6],"adToks":[],"id":1,"parent":2,"role":"bin-r","index":1,"nest":0,"file":"/tmp/tmp-2461040-2nJSlCXWtUCU-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,1,1,6],"adToks":[],"id":2,"parent":6,"nest":0,"file":"/tmp/tmp-2461040-2nJSlCXWtUCU-.R","index":0,"role":"el-c"}},{"type":"RBinaryOp","location":[2,3,2,3],"lhs":{"type":"RSymbol","location":[2,1,2,1],"content":"x","lexeme":"x","info":{"fullRange":[2,1,2,1],"adToks":[],"id":3,"parent":5,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-2461040-2nJSlCXWtUCU-.R"}},"rhs":{"location":[2,5,2,5],"lexeme":"1","info":{"fullRange":[2,5,2,5],"adToks":[],"id":4,"parent":5,"role":"bin-r","index":1,"nest":0,"file":"/tmp/tmp-2461040-2nJSlCXWtUCU-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"operator":"+","lexeme":"+","info":{"fullRange":[2,1,2,5],"adToks":[],"id":5,"parent":6,"nest":0,"file":"/tmp/tmp-2461040-2nJSlCXWtUCU-.R","index":1,"role":"el-c"}}],"info":{"adToks":[],"id":6,"nest":0,"file":"/tmp/tmp-2461040-2nJSlCXWtUCU-.R","role":"root","index":0}},"filePath":"/tmp/tmp-2461040-2nJSlCXWtUCU-.R"}],"info":{"id":7}},".meta":{}},"dataflow":{"unknownReferences":[],"in":[{"nodeId":2,"name":"<-","type":2},{"nodeId":5,"name":"+","type":2}],"out":[{"nodeId":0,"name":"x","type":4,"definedAt":2,"value":[1]}],"environment":{"level":0,"current":{"id":2093,"parent":"<BuiltInEnvironment>","memory":[["x",[{"nodeId":0,"name":"x","type":4,"definedAt":2,"value":[1]}]],["#sink:output",[{"nodeId":5,"name":"#sink:output","type":4,"definedAt":5,"cds":[]}]]],"globalEnv":true}},"graph":{"rootVertices":[1,0,2,3,4,5],"vertexInformation":[[1,{"tag":"value","id":1}],[0,{"tag":"vdef","id":0,"source":[1]}],[2,{"tag":"fcall","id":2,"name":"<-","onlyBuiltin":true,"args":[{"nodeId":0,"type":32},{"nodeId":1,"type":32}],"origin":["builtin:assign"]}],[3,{"tag":"use","id":3}],[4,{"tag":"value","id":4}],[5,{"tag":"fcall","id":5,"name":"+","onlyBuiltin":true,"args":[{"nodeId":3,"type":32},{"nodeId":4,"type":32}],"origin":["builtin:d"]}]],"edgeInformation":[[2,[[1,{"types":65}],[0,{"types":72}],["built-in:<-",{"types":5}],[3,{"types":4096}]]],[1,[[0,{"types":4096}]]],[0,[[2,{"types":4098}],[1,{"types":2}]]],[5,[[3,{"types":65}],[4,{"types":65}],["built-in:+",{"types":5}]]],[3,[[0,{"types":1}],[4,{"types":4096}]]],[4,[[5,{"types":4096}]]]],"_unknownSideEffects":[],"_ambientAccess":[[5,{"reads":["#options","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}]]},"entryPoint":2,"cfgEntry":1,"exitPoints":[{"type":0,"nodeId":5}],"hooks":[],".meta":{}}}}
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
{"type":"response-file-analysis","format":"json","id":"1","cfg":{"graph":{"roots":[0,1,2,6,5,7,8,12,11,13,14,15,16,17,18,19,23,25,27,29,30,31],"vtxInfos":[[0,[2,0]],[1,[2,1]],[2,[2,2]],[6,[2,6]],[5,[2,5]],[7,[1,7]],[8,[2,8]],[12,[2,12]],[11,[2,11]],[13,[1,13]],[14,[2,14]],[15,[1,15]],[16,[2,16]],[17,[2,17]],[18,[2,18]],[19,[2,19]],[23,[2,23]],[25,[1,25]],[27,[2,27]],[29,[1,29]],[30,[2,30]],[31,[1,31]]],"bbChildren":[],"edgeInfos":[[2,[[6,{"id":15,"when":true}],[12,{"id":15,"when":false}]]],[0,[[1,0]]],[1,[[2,0]]],[7,[[8,0]]],[6,[[5,0]]],[5,[[7,0]]],[8,[[15,0]]],[15,[[17,0]]],[13,[[14,0]]],[12,[[11,0]]],[11,[[13,0]]],[14,[[15,0]]],[19,[[16,0]]],[18,[[19,0]]],[17,[[18,0]]],[25,[[27,0]]],[23,[[25,0]]],[29,[[30,0]]],[27,[[29,0]]],[30,[[16,0]]],[16,[[23,{"id":31,"when":true}],[31,{"id":31,"when":false}]]]],"mayHaveBasicBlocks":false},"entryPoints":[0],"exitPoints":[31],"returns":[],"breaks":[],"nexts":[]},"results":{"parse":{"files":[{"parsed":"[1,1,1,42,38,0,\"expr\",false,\"if(unknown > 0) { x <- 2 } else { x <- 5 }\"],[1,1,1,2,1,38,\"IF\",true,\"if\"],[1,3,1,3,2,38,\"'('\",true,\"(\"],[1,4,1,14,9,38,\"expr\",false,\"unknown > 0\"],[1,4,1,10,3,5,\"SYMBOL\",true,\"unknown\"],[1,4,1,10,5,9,\"expr\",false,\"unknown\"],[1,12,1,12,4,9,\"GT\",true,\">\"],[1,14,1,14,6,7,\"NUM_CONST\",true,\"0\"],[1,14,1,14,7,9,\"expr\",false,\"0\"],[1,15,1,15,8,38,\"')'\",true,\")\"],[1,17,1,26,22,38,\"expr\",false,\"{ x <- 2 }\"],[1,17,1,17,12,22,\"'{'\",true,\"{\"],[1,19,1,24,19,22,\"expr\",false,\"x <- 2\"],[1,19,1,19,13,15,\"SYMBOL\",true,\"x\"],[1,19,1,19,15,19,\"expr\",false,\"x\"],[1,21,1,22,14,19,\"LEFT_ASSIGN\",true,\"<-\"],[1,24,1,24,16,17,\"NUM_CONST\",true,\"2\"],[1,24,1,24,17,19,\"expr\",false,\"2\"],[1,26,1,26,18,22,\"'}'\",true,\"}\"],[1,28,1,31,23,38,\"ELSE\",true,\"else\"],[1,33,1,42,35,38,\"expr\",false,\"{ x <- 5 }\"],[1,33,1,33,25,35,\"'{'\",true,\"{\"],[1,35,1,40,32,35,\"expr\",false,\"x <- 5\"],[1,35,1,35,26,28,\"SYMBOL\",true,\"x\"],[1,35,1,35,28,32,\"expr\",false,\"x\"],[1,37,1,38,27,32,\"LEFT_ASSIGN\",true,\"<-\"],[1,40,1,40,29,30,\"NUM_CONST\",true,\"5\"],[1,40,1,40,30,32,\"expr\",false,\"5\"],[1,42,1,42,31,35,\"'}'\",true,\"}\"],[2,1,2,36,84,0,\"expr\",false,\"for(i in 1:x) { print(x); print(i) }\"],[2,1,2,3,41,84,\"FOR\",true,\"for\"],[2,4,2,13,53,84,\"forcond\",false,\"(i in 1:x)\"],[2,4,2,4,42,53,\"'('\",true,\"(\"],[2,5,2,5,43,53,\"SYMBOL\",true,\"i\"],[2,7,2,8,44,53,\"IN\",true,\"in\"],[2,10,2,12,51,53,\"expr\",false,\"1:x\"],[2,10,2,10,45,46,\"NUM_CONST\",true,\"1\"],[2,10,2,10,46,51,\"expr\",false,\"1\"],[2,11,2,11,47,51,\"':'\",true,\":\"],[2,12,2,12,48,50,\"SYMBOL\",true,\"x\"],[2,12,2,12,50,51,\"expr\",false,\"x\"],[2,13,2,13,49,53,\"')'\",true,\")\"],[2,15,2,36,81,84,\"expr\",false,\"{ print(x); print(i) }\"],[2,15,2,15,54,81,\"'{'\",true,\"{\"],[2,17,2,24,64,81,\"expr\",false,\"print(x)\"],[2,17,2,21,55,57,\"SYMBOL_FUNCTION_CALL\",true,\"print\"],[2,17,2,21,57,64,\"expr\",false,\"print\"],[2,22,2,22,56,64,\"'('\",true,\"(\"],[2,23,2,23,58,60,\"SYMBOL\",true,\"x\"],[2,23,2,23,60,64,\"expr\",false,\"x\"],[2,24,2,24,59,64,\"')'\",true,\")\"],[2,25,2,25,65,81,\"';'\",true,\";\"],[2,27,2,34,77,81,\"expr\",false,\"print(i)\"],[2,27,2,31,68,70,\"SYMBOL_FUNCTION_CALL\",true,\"print\"],[2,27,2,31,70,77,\"expr\",false,\"print\"],[2,32,2,32,69,77,\"'('\",true,\"(\"],[2,33,2,33,71,73,\"SYMBOL\",true,\"i\"],[2,33,2,33,73,77,\"expr\",false,\"i\"],[2,34,2,34,72,77,\"')'\",true,\")\"],[2,36,2,36,78,81,\"'}'\",true,\"}\"]","filePath":"/tmp/tmp-2461040-Uf48RWGf5yCG-.R"}],".meta":{}},"normalize":{"ast":{"type":"RProject","files":[{"root":{"type":"RExpressionList","children":[{"type":"RIfThenElse","condition":{"type":"RBinaryOp","location":[1,12,1,12],"lhs":{"type":"RSymbol","location":[1,4,1,10],"content":"unknown","lexeme":"unknown","info":{"fullRange":[1,4,1,10],"adToks":[],"id":0,"parent":2,"role":"bin-l","index":0,"nest":1,"file":"/tmp/tmp-2461040-Uf48RWGf5yCG-.R"}},"rhs":{"location":[1,14,1,14],"lexeme":"0","info":{"fullRange":[1,14,1,14],"adToks":[],"id":1,"parent":2,"role":"bin-r","index":1,"nest":1,"file":"/tmp/tmp-2461040-Uf48RWGf5yCG-.R"},"type":"RNumber","content":{"num":0,"complexNumber":false,"markedAsInt":false}},"operator":">","lexeme":">","info":{"fullRange":[1,4,1,14],"adToks":[],"id":2,"parent":15,"nest":1,"file":"/tmp/tmp-2461040-Uf48RWGf5yCG-.R","role":"if-c"}},"then":{"type":"RExpressionList","children":[{"type":"RBinaryOp","location":[1,21,1,22],"lhs":{"type":"RSymbol","location":[1,19,1,19],"content":"x","lexeme":"x","info":{"fullRange":[1,19,1,19],"adToks":[],"id":5,"parent":7,"role":"bin-l","index":0,"nest":1,"file":"/tmp/tmp-2461040-Uf48RWGf5yCG-.R"}},"rhs":{"location":[1,24,1,24],"lexeme":"2","info":{"fullRange":[1,24,1,24],"adToks":[],"id":6,"parent":7,"role":"bin-r","index":1,"nest":1,"file":"/tmp/tmp-2461040-Uf48RWGf5yCG-.R"},"type":"RNumber","content":{"num":2,"complexNumber":false,"markedAsInt":false}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,19,1,24],"adToks":[],"id":7,"parent":8,"nest":1,"file":"/tmp/tmp-2461040-Uf48RWGf5yCG-.R","index":0,"role":"el-c"}}],"grouping":[{"type":"RSymbol","location":[1,17,1,17],"content":"{","lexeme":"{","info":{"fullRange":[1,17,1,26],"adToks":[],"id":3,"parent":8,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-2461040-Uf48RWGf5yCG-.R"}},{"type":"RSymbol","location":[1,26,1,26],"content":"}","lexeme":"}","info":{"fullRange":[1,17,1,26],"adToks":[],"id":4,"parent":8,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-2461040-Uf48RWGf5yCG-.R"}}],"info":{"adToks":[],"id":8,"parent":15,"nest":1,"file":"/tmp/tmp-2461040-Uf48RWGf5yCG-.R","index":1,"role":"if-then"}},"location":[1,1,1,2],"lexeme":"if","info":{"fullRange":[1,1,1,42],"adToks":[],"id":15,"parent":32,"nest":1,"file":"/tmp/tmp-2461040-Uf48RWGf5yCG-.R","index":0,"role":"el-c"},"otherwise":{"type":"RExpressionList","children":[{"type":"RBinaryOp","location":[1,37,1,38],"lhs":{"type":"RSymbol","location":[1,35,1,35],"content":"x","lexeme":"x","info":{"fullRange":[1,35,1,35],"adToks":[],"id":11,"parent":13,"role":"bin-l","index":0,"nest":1,"file":"/tmp/tmp-2461040-Uf48RWGf5yCG-.R"}},"rhs":{"location":[1,40,1,40],"lexeme":"5","info":{"fullRange":[1,40,1,40],"adToks":[],"id":12,"parent":13,"role":"bin-r","index":1,"nest":1,"file":"/tmp/tmp-2461040-Uf48RWGf5yCG-.R"},"type":"RNumber","content":{"num":5,"complexNumber":false,"markedAsInt":false}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,35,1,40],"adToks":[],"id":13,"parent":14,"nest":1,"file":"/tmp/tmp-2461040-Uf48RWGf5yCG-.R","index":0,"role":"el-c"}}],"grouping":[{"type":"RSymbol","location":[1,33,1,33],"content":"{","lexeme":"{","info":{"fullRange":[1,33,1,42],"adToks":[],"id":9,"parent":14,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-2461040-Uf48RWGf5yCG-.R"}},{"type":"RSymbol","location":[1,42,1,42],"content":"}","lexeme":"}","info":{"fullRange":[1,33,1,42],"adToks":[],"id":10,"parent":14,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-2461040-Uf48RWGf5yCG-.R"}}],"info":{"adToks":[],"id":14,"parent":15,"nest":1,"file":"/tmp/tmp-2461040-Uf48RWGf5yCG-.R","index":2,"role":"if-other"}}},{"type":"RForLoop","variable":{"type":"RSymbol","location":[2,5,2,5],"content":"i","lexeme":"i","info":{"adToks":[],"id":16,"parent":31,"role":"for-var","index":0,"nest":1,"file":"/tmp/tmp-2461040-Uf48RWGf5yCG-.R"}},"vector":{"type":"RBinaryOp","location":[2,11,2,11],"lhs":{"location":[2,10,2,10],"lexeme":"1","info":{"fullRange":[2,10,2,10],"adToks":[],"id":17,"parent":19,"role":"bin-l","index":0,"nest":1,"file":"/tmp/tmp-2461040-Uf48RWGf5yCG-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"rhs":{"type":"RSymbol","location":[2,12,2,12],"content":"x","lexeme":"x","info":{"fullRange":[2,12,2,12],"adToks":[],"id":18,"parent":19,"role":"bin-r","index":1,"nest":1,"file":"/tmp/tmp-2461040-Uf48RWGf5yCG-.R"}},"operator":":","lexeme":":","info":{"fullRange":[2,10,2,12],"adToks":[],"id":19,"parent":31,"nest":1,"file":"/tmp/tmp-2461040-Uf48RWGf5yCG-.R","index":1,"role":"for-vec"}},"body":{"type":"RExpressionList","children":[{"type":"RFunctionCall","named":true,"location":[2,17,2,21],"lexeme":"print","functionName":{"type":"RSymbol","location":[2,17,2,21],"content":"print","lexeme":"print","info":{"fullRange":[2,17,2,24],"adToks":[],"id":22,"parent":25,"role":"call-name","index":0,"nest":1,"file":"/tmp/tmp-2461040-Uf48RWGf5yCG-.R"}},"arguments":[{"type":"RArgument","location":[2,23,2,23],"lexeme":"x","value":{"type":"RSymbol","location":[2,23,2,23],"content":"x","lexeme":"x","info":{"fullRange":[2,23,2,23],"adToks":[],"id":23,"parent":24,"role":"arg-v","index":0,"nest":1,"file":"/tmp/tmp-2461040-Uf48RWGf5yCG-.R"}},"info":{"fullRange":[2,23,2,23],"adToks":[],"id":24,"parent":25,"nest":1,"file":"/tmp/tmp-2461040-Uf48RWGf5yCG-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[2,17,2,24],"adToks":[],"id":25,"parent":30,"nest":1,"file":"/tmp/tmp-2461040-Uf48RWGf5yCG-.R","index":0,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[2,27,2,31],"lexeme":"print","functionName":{"type":"RSymbol","location":[2,27,2,31],"content":"print","lexeme":"print","info":{"fullRange":[2,27,2,34],"adToks":[],"id":26,"parent":29,"role":"call-name","index":0,"nest":1,"file":"/tmp/tmp-2461040-Uf48RWGf5yCG-.R"}},"arguments":[{"type":"RArgument","location":[2,33,2,33],"lexeme":"i","value":{"type":"RSymbol","location":[2,33,2,33],"content":"i","lexeme":"i","info":{"fullRange":[2,33,2,33],"adToks":[],"id":27,"parent":28,"role":"arg-v","index":0,"nest":1,"file":"/tmp/tmp-2461040-Uf48RWGf5yCG-.R"}},"info":{"fullRange":[2,33,2,33],"adToks":[],"id":28,"parent":29,"nest":1,"file":"/tmp/tmp-2461040-Uf48RWGf5yCG-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[2,27,2,34],"adToks":[],"id":29,"parent":30,"nest":1,"file":"/tmp/tmp-2461040-Uf48RWGf5yCG-.R","index":1,"role":"el-c"}}],"grouping":[{"type":"RSymbol","location":[2,15,2,15],"content":"{","lexeme":"{","info":{"fullRange":[2,15,2,36],"adToks":[],"id":20,"parent":30,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-2461040-Uf48RWGf5yCG-.R"}},{"type":"RSymbol","location":[2,36,2,36],"content":"}","lexeme":"}","info":{"fullRange":[2,15,2,36],"adToks":[],"id":21,"parent":30,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-2461040-Uf48RWGf5yCG-.R"}}],"info":{"adToks":[],"id":30,"parent":31,"nest":1,"file":"/tmp/tmp-2461040-Uf48RWGf5yCG-.R","index":2,"role":"for-b"}},"lexeme":"for","info":{"fullRange":[2,1,2,36],"adToks":[],"id":31,"parent":32,"nest":1,"file":"/tmp/tmp-2461040-Uf48RWGf5yCG-.R","index":1,"role":"el-c"},"location":[2,1,2,3]}],"info":{"adToks":[],"id":32,"nest":0,"file":"/tmp/tmp-2461040-Uf48RWGf5yCG-.R","role":"root","index":0}},"filePath":"/tmp/tmp-2461040-Uf48RWGf5yCG-.R"}],"info":{"id":33}},".meta":{}},"dataflow":{"unknownReferences":[],"in":[{"nodeId":15,"name":"if","type":2},{"nodeId":0,"name":"unknown","type":1024},{"nodeId":2,"name":">","type":2},{"nodeId":7,"name":"<-","cds":[{"id":15,"when":true}],"type":2},{"nodeId":13,"name":"<-","cds":[{"id":15,"when":false}],"type":2},{"nodeId":8,"name":"{","cds":[{"id":15,"when":true}],"type":2},{"nodeId":14,"name":"{","cds":[{"id":15,"when":false}],"type":2},{"nodeId":31,"name":"for","type":2},{"nodeId":19,"name":":","type":2},{"nodeId":25,"name":"print","type":2},{"nodeId":29,"name":"print","type":2}],"out":[{"nodeId":5,"name":"x","type":4,"definedAt":7,"cds":[{"id":15,"when":true}],"value":[6]},{"nodeId":11,"name":"x","type":4,"definedAt":13,"cds":[{"id":15,"when":false}],"value":[12]},{"nodeId":16,"name":"i","type":1}],"environment":{"level":0,"current":{"id":2121,"parent":"<BuiltInEnvironment>","memory":[["x",[{"nodeId":5,"name":"x","type":4,"definedAt":7,"cds":[{"id":15,"when":true}],"value":[6]},{"nodeId":11,"name":"x","type":4,"definedAt":13,"cds":[{"id":15,"when":false}],"value":[12]}]],["#sink:output",[{"nodeId":15,"name":"#sink:output","type":4,"definedAt":15,"cds":[]},{"nodeId":25,"name":"#sink:output","type":4,"definedAt":25,"cds":[]},{"nodeId":29,"name":"#sink:output","type":4,"definedAt":29,"cds":[]}]],["i",[{"nodeId":16,"name":"i","type":1,"definedAt":31,"value":[19],"iterated":true}]]],"globalEnv":true}},"graph":{"rootVertices":[0,1,2,6,5,7,8,12,11,13,14,15,16,17,18,19,23,25,27,29,30,31],"vertexInformation":[[0,{"tag":"use","id":0}],[1,{"tag":"value","id":1}],[2,{"tag":"fcall","id":2,"name":">","onlyBuiltin":true,"args":[{"nodeId":0,"type":32},{"nodeId":1,"type":32}],"origin":["builtin:d"]}],[6,{"tag":"value","id":6}],[5,{"tag":"vdef","id":5,"cds":[{"id":15,"when":true}],"source":[6]}],[7,{"tag":"fcall","id":7,"name":"<-","onlyBuiltin":true,"cds":[{"id":15,"when":true}],"args":[{"nodeId":5,"type":32},{"nodeId":6,"type":32}],"origin":["builtin:assign"]}],[8,{"tag":"fcall","id":8,"name":"{","onlyBuiltin":true,"cds":[{"id":15,"when":true}],"args":[{"nodeId":7,"type":32}],"origin":["builtin:el"]}],[12,{"tag":"value","id":12}],[11,{"tag":"vdef","id":11,"cds":[{"id":15,"when":false}],"source":[12]}],[13,{"tag":"fcall","id":13,"name":"<-","onlyBuiltin":true,"cds":[{"id":15,"when":false}],"args":[{"nodeId":11,"type":32},{"nodeId":12,"type":32}],"origin":["builtin:assign"]}],[14,{"tag":"fcall","id":14,"name":"{","onlyBuiltin":true,"cds":[{"id":15,"when":false}],"args":[{"nodeId":13,"type":32}],"origin":["builtin:el"]}],[15,{"tag":"fcall","id":15,"name":"if","onlyBuiltin":true,"args":[{"nodeId":2,"type":32},{"nodeId":8,"type":32},{"nodeId":14,"type":32}],"origin":["builtin:ite"]}],[16,{"tag":"vdef","id":16,"source":[19]}],[17,{"tag":"value","id":17}],[18,{"tag":"use","id":18}],[19,{"tag":"fcall","id":19,"name":":","onlyBuiltin":true,"args":[{"nodeId":17,"type":32},{"nodeId":18,"type":32}],"origin":["builtin:d"]}],[23,{"tag":"use","id":23,"cds":[{"id":31,"when":true}]}],[25,{"tag":"fcall","id":25,"name":"print","onlyBuiltin":true,"cds":[{"id":31,"when":true}],"args":[{"nodeId":23,"type":32}],"origin":["builtin:d"]}],[27,{"tag":"use","id":27,"cds":[{"id":31,"when":true}]}],[29,{"tag":"fcall","id":29,"name":"print","onlyBuiltin":true,"cds":[{"id":31,"when":true}],"args":[{"nodeId":27,"type":32}],"origin":["builtin:d"]}],[30,{"tag":"fcall","id":30,"name":"{","onlyBuiltin":true,"cds":[{"id":31,"when":true}],"args":[{"nodeId":25,"type":32},{"nodeId":29,"type":32}],"origin":["builtin:el"]}],[31,{"tag":"fcall","id":31,"name":"for","onlyBuiltin":true,"args":[{"nodeId":16,"type":32},{"nodeId":19,"type":32},{"nodeId":30,"type":32}],"origin":["builtin:fl"]}]],"edgeInformation":[[2,[[0,{"types":65}],[1,{"types":65}],[6,{"types":8192,"cd":{"id":15,"when":true}}],[12,{"types":8192,"cd":{"id":15,"when":false}}],["built-in:>",{"types":5}]]],[0,[[1,{"types":4096}]]],[1,[[2,{"types":4096}]]],[7,[[6,{"types":65}],[5,{"types":72}],["built-in:<-",{"types":5}],[8,{"types":4096}]]],[6,[[5,{"types":4096}]]],[5,[[7,{"types":4098}],[6,{"types":2}]]],[8,[[7,{"types":72}],["built-in:{",{"types":5}],[15,{"types":4096}]]],[15,[[8,{"types":72}],[14,{"types":72}],[2,{"types":65}],["built-in:if",{"types":5}],[17,{"types":4096}]]],[13,[[12,{"types":65}],[11,{"types":72}],["built-in:<-",{"types":5}],[14,{"types":4096}]]],[12,[[11,{"types":4096}]]],[11,[[13,{"types":4098}],[12,{"types":2}]]],[14,[[13,{"types":72}],["built-in:{",{"types":5}],[15,{"types":4096}]]],[19,[[17,{"types":65}],[18,{"types":65}],[16,{"types":4096}],["built-in::",{"types":5}]]],[18,[[5,{"types":1}],[11,{"types":1}],[19,{"types":4096}]]],[17,[[18,{"types":4096}]]],[25,[[23,{"types":73}],["built-in:print",{"types":5}],[27,{"types":4096}]]],[23,[[5,{"types":1}],[11,{"types":1}],[25,{"types":4096}]]],[29,[[27,{"types":73}],["built-in:print",{"types":5}],[30,{"types":4096}]]],[27,[[16,{"types":1}],[29,{"types":4096}]]],[30,[[25,{"types":64}],[29,{"types":72}],["built-in:{",{"types":5}],[16,{"types":4096}]]],[16,[[19,{"types":2}],[23,{"types":8192,"cd":{"id":31,"when":true}}],[31,{"types":8192,"cd":{"id":31,"when":false}}]]],[31,[[16,{"types":64}],[19,{"types":65}],[30,{"types":320}],["built-in:for",{"types":5}]]]],"_unknownSideEffects":[],"_ambientAccess":[[15,{"reads":["#options","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}],[25,{"reads":["#option:digits","#option:width","#option:max.print","#option:digits.secs","#option:useFancyQuotes","#option:scipen","#option:OutDec","#option:*","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}],[29,{"reads":["#options","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}]]},"entryPoint":15,"cfgEntry":0,"exitPoints":[{"type":0,"nodeId":31}],"hooks":[],".meta":{}}}}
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
{"type":"response-file-analysis","format":"compact","id":"1","cfg":"ᯡ࡙䂼ࢀܠ墠⹰ₛ⨢灓䤦栱䀭&℡ᤨ೨‶™堥樲Wؠ㰤䠧〬檧ᅎŢ尵礻ᬅᜲ╌⋈夥峴獊嗳䧊彬⢳ʰfጡ䊐Ōlဢ䲙獑җ㘱瞠傱▊祵ᄨ咸䕍ᖳ䮦嗵㢔ᤉ㛎άᜀג䀢㰠ተ噧0䨫րٔᓺ僪ö⅞ᐭ䬱怫熆㢀⃒*呋བ༲⻱拐挗笧䉬ᙇؠᗢϧ玑ᥙℋ⹌ṧܴ眱䋴  ","results":"ᯡࠣ䄬Ԁ朥ᢠ⹰ڀ■㚑䤦檲ⲐŒ≎ĸó⻀ᬵǸ吠拀ຨ㠠禥Ꮚᐰᨀ㢦瀠‣怫₱⧠ᝪ劭᫺⨡䲂ƴŔƄ¤ȄȠ峀˙憮牲凃㮓✾㸢䉧溔㤦⫋㗈L⨠ጳ౬怪ဣࠠ吡稠䄽ຠበเβ嫹籡㉮唦㴵᱀૦ᗨˈ඲â፼仂⃎晀吮㥳䰚呕睎⽟аⱊᔁ甥⏈兕ਦᬧ䲛敔Ⲱͳ敫玱畖Դ㎿Ⲏ㔊瀍吮❔ٕ垤柺㹃㻲䒦椾†犍倅㦩嬻䛈声←厯⩔ⵖ䏁᭸崹䰸㥍憅䱩玭፿ᯄ偬ₔଠH₶\"晠ȉᘠ᛬φᥒѴᏀ⡌⡥䆰æ2䔫晄+⿪ᠠ义…熰繨%筈‥㺷ɸ၄ᐩ㇁瓔'〣䲰⥽ˉ⫈ၑ倧奡甁ഠƘშࠢƢⲚ䠲怢㳠ཨ࿭ዀ筠և̓㻻Ⓗ䈁 绻皛Ȁ沯曤掌ئ䏻䛓ണ申㳪㌬Ⅰ炃⥟甦⇩⓽&♐ࢱ䏻㲪⃛⹁䅕ᑎ咁ᒼᵐ涆㨠纰Ļ洸ދ娎஘஦䝶禥斦孯䐽伮˵䣼ᅄ楣涞䨦惠ㄜ䐬椖呎㫂ق጖䀺晝懵㑉ࢣ㄀ᨡ湨ੁ1䬣ၓ䓱䠫囱᫤ޢ₠㣶悉倨⛔䆲㋸㖷㊼害犢塷લ䙷䩪啱嬀㒓窽寐ᩋ忐唔ᢐṧ儡4ᔖᬇ化廗引᪯䖯瑏且绿堗维࠮囦䵓İ⑖䇦䙢䁜ㄩẨ᙭⇅䀯䚸і㉘△㈼䮱爢䡵ਲ婳䪪奶儹凕摖ᚓ䀺㛴渪␬竦巪⃒㎔㉸ᮣ㤾⍬⃏ỡî䨠繄ᕁ䂹Ū⁑㫵嬖塒䀴凳გᾖ炧䑔ᘐ㞨庾䬑店䈕⼊౭嫏帒纘ᩭǖ傣礬໳⇨レ䆼ⓩᦘ⋬ᇶ⒫娄㇬楨⃯ȓ䑓䀸ྲ兴ὰ亼⧖ᩍ䷔⸬㟓恿ᄄ棣嚯ູ䮊仓店淫俕性Ẁ湻俫滖䱉ᗧ䞫煵⁭嗢⤍崋䧈䧍㿗㖨᭣䦞⛀ⶣ␥⧐㚎楈⿏䶸⢎慃㳨ᅶ㢭妄⇬冹⚫ເắ嵠簲ಌ㣈煼⠌嗈 য䈴ⴂ◊䨐䀗ѐ浌ₐ祪䅐⯩(⺍樈挪᥸ㆱ搘㋪ᅖ㒯头⧭婎⭐䕓叫ᛏぽ!㺲׾㻵՜᝿毱㎅嬑ㅎჩ㕋☹㪮斾⽊䕀ᮂᕿ㎭簅㠉㍕ⶺ̫ᚽϼ淍獨ฺ疢柋樈₎᧸眭揪抌ᐊ暏ᕺ⳿䍫▍牴㠐喞姌䥑承繩晽⠒瓫Ã⼹⮳⢸此䑼煉乐䯦䃘Ǆ慗ቴ䧜⮃㼽⭳㢺㨅硝坨ᆥᎺ孵欉僱ᬆ增凤ʰ䁈Ꮡઞ䛦ᨿ䇱૦徳䁈Ꮹ囜児䐅⻐㪨㍇纀➈㎅㻔崱۳ෝ叟䀃䎏焬䄇績䀣檾梌൓瀽匠尠羞叔ࠠ晇䗍᭿䴰崢傳婉ⷅ䪁ϐ嗨傊䮈㖶⣰ɓശ儻ࠢ恹♺㐻摖ԡ牭ᥠဒ䂥ʈ㑐➎੾秃᱖ডᘵᖂᣲ攲͂Ⱳ檚⒔ç䃘Ƞ/慑࡛Ⲕ䉀'ᛱ灩充⼃ࢩর፨䂺ẍ㱭吠᷊Ⅰ⧁䂄偐潨的ీ灤ȓޚ瀺䓈欢ј噡㡁ࢪ່簻ᓧᦂ㐾䠓⧁墈ـ犁冞䵹ᘣ䎭ൄ岸玒◆婲㚩䠃Pउ㤣ɴ層〡区∦႕ᗴ孮Ƙຳ㚦㧝ģ唻磀耄⌺䳐ି⦺ᛈ⅐ᷔ㎈両䒠ᆨჴ䕑䆼ᦨढ㹽Ȍ㰠⌸ˤ崦特ᐑ唵惼⥱Ც偢⸠∤护⧬䓻≩ᒶ䧞樈ṍጀ᮫筒㇠$㮨疃┛慱ྱᚃ䰪ત浜䴢䯀ܢ夡ᘥ┌卩עૉ武୘临䊸ƥ੉炰⮥Ã㳊䅣盯ᡀ်㢣凉㡊䁨⢰栤䤬ᦀሲ戍ɢ咫とߕ收⼶戢Ⲱঁ斩縄㨷⬯曰吕 ⯌ያՐتɨ䨍ԡ䠿ᚻ㑊ㅎә孩┓䪲纶⯱㹴९䝊櫌ᩕ唠䱼ʄ!㳖哊⫟墸⛒䵘篊ୋ穭⣙䝶楸ډ滚榩⹊䦙ᕀ媳⳧⚔᧥䂔姢ဠᢐყ祥ᄪ夁૴⬵徹ᕾ䲉ÑȽᡦඈᒺ濌煕ⳕ㑺׽䡪᫏壕⢲畦Њ柆᜜ⱵⳄ痓ᆋᥴǝ㭴䀳㓖䕕㬑甂⤠畺楴ᐷ婠᫷⬡⩮䠣ᬇ〕㝽␾峭䯞媝㏕綈璎傎免⍉㉲ಊ匠ሸ䅹ピ⑓刪敆㋪⎠द嵴䧪⠳䪇ᩒ挱ሒ䰠૔殱䊩ℭ吪姂Ⱎ⽔敾᜺箰䋈ⵥ㛿ᔨ咪஺ர慲㆖ᒁ永⫺渭Ᏻ噡ᓆ⇉㚷榜౉㍍㌖⪠é教☌翅ᨿ㡴䄆㞜皊䈜淥㥿䏆嗺ᗎ嫨ฆ᭾嗄昽ᛝ潍ỽؓ刹盌嫴⸔㝴疚伎ᴅ檕啐㶡Қⓔ竣Ⲯ⍳偠ಉ㼈ת䓺挠㪻保᭘琇䕿晷㐺ˢ桕㱓ፚ㺋櫗ؤ曗儊រ皺້ᨓ໷玒〷↋♄秕剺乎兄窽ᖽ䕚䯒㟆ǝ⠝க䋪䳚幸᧕♝僾㶦䦛埂↏㼗䬳瓞媸经樝缏綠㤇䂎懪糺ᥜґ潽娹ӎᠮۀ็悛䝀緭磵㟖囁勤 ⍿ؖ䢪㗇ਸ਼繷ヲਥ嫽ᛞ夭捒಄ㅧ㲮ᨹ➒棻᝖̺㇯㈅㭕正㜡⋆㛼稄㴂ݩ瑹⼎潵磖ጣ儷庀➜怼䓢䱻ᝳ嫅楽峞川w᪄ྪ敌⢑洱䤸勢搄䋮㴆㦆燆暳㯗洛൙烹㦾ᮻ堊䴀碗羘⠄椭焐⾍羌☁槻䅖ⶠ祻崇⭄溫甘畎穹亸㲄᭱᜸翇ᯍམ垔拲Ḧ癜嘟᧋᯺䲗儆䶕稯㗏浗瓦ݻ㇀ᱠᅾ呞嵗⺇ᯅ⠵绲湢盼懴᫻ϝⷐ玧洂༵㍾伉ဃ䗺帊᪅ᙷ㭛№峅䞳㊽ⷦ㛳泾縙尛䉻Ꭲ穆⬜ᝥ痕⌆㳥皙䯘㴂敓䭅㲮䬓梪狞㈁䲽焹᨜㭓棻෶セ攓嘼渌㻣弑䍚ᛢ稳罙ⶸ㧮㨈犙牌ϱ㵣孛皤夷ⓖៅ㽎᪃ᝫ湿ਢἉ喟㫭穿ㅝ厨炟߈Ά櫏椮巵廘㗧櫄曜㟪囷朅瞛窿弐㚂惺耊ဠᔸ汆浞箓厺㲀怾垑⶿ᵝ沪澐拏帖瀎暐ᆥⶣ枮⩷䇒淣棪寗凃ഃ洖ԕ㷟糘恞窖㮨簥扆悑⯈ḓ櫖ዱ㎸絒欮Ḑ垺巯抮瓖῝ȵ橶Ⲕᆶ嵐ၮ૆Ꭷ㸃⮆ሬ羯ⷾ湡瀪䪯沠ⱞ㨕࿌ⷧ懮漲玮琸᫞̓⡭̷淚璑⿏ᱲ懞咒濊ᓒ榁㐔掱籬ῡ笔⯃㲑昺௲廎岹℞䎑㗋絭滶ဒ厼䍠枎䐰䆷沴Ế⣖䂛崐朡გも͍䊘Ы䆺ʬ斞ᄒ悔ΐ᎖⤐ႃ淙⾴ᤩҕ嶼渤俔㯒䌙椮嚒οχ暁娕ₚ䉫掁瘨⻙㴗濚䄬㡽㳘ჾ䰕揘㓤ᑮ眒妴䏛榎滐呭᳊ᅡࠬ秃ᰬᛱ⌫䗒⎖淁⨗ফ⊹泡稐㑰嶷桚䘮炅䋅曡妖璎簤ᵾƭᲝ䍼ቑ༮喷䌏搁Β㾱崒抎㎕纹⊳戦―䎿絢ᮈᩦ旾ℱ檬ྵˀႦ碨ূ≱ᛖ㷓⑪̮Ầ愨恸拣敦㰬ᒝ洨᳦戨叉Ɂኾ⢭暬⌬ᖾ娪㒊峡曑ᱨ沅㖌ሠ丮㲟⋌ᳩǵ犕㳼ቁㆫ㞥䵄᙮悮ɢ捂፱秒离ᏻ⒑嘯⑶ಖᝡ۷汲剒ự梔橫Ꮾᆁ㮬濔嵚᎑勅璊电椑匪౫挑ᶱ壕忝ⷞᴚ徯⻟抢ᐩ㦩宵Վ☡唖䒄ι朱㕫≺卑ẩ癭㱹浣涡䩖㢤㸐ᩩ抯䟅ᎄὑ礩劜剣ứ䙩皡匓濁⶯玡㍖᝚⺪⦵叵澶帪㢓␍ᡁᅯ抉䴩攺४䱴劝៾Ԫٽኧ悑敫檑䉇應普ᚏ᱓扙૬ಋቧ⻞፪塹勍╹泒㙣搙ჹ㶨湦崽ᩑ伭嗋刿⠁᠔绀⏿揹耕ɠ淗١ဠ>娲纥᭘╌㡓ࢺഄ➦⎌梍಴䖂夣▴㮝擗坂࢏䢺ᢲ♜撴筲䒆㳃䨈壥Ю㐓禼⽆➎⽢厽ℒ暒ⶒ㴿㣣禎㡽㮱㽰ᗦ≕涱჎斗婳㺹⣙⑂⃕⬼ʶ҈㚔掻ⴣ➁㗃桰役月⚜氌䝫䝮嬂昄峁✱㻓⑽ጒៀ⧳Ă甛秚㨜缰ࢠ⑻兜౻死㠦⸒⡴睿嫤㰓墷Ԩ枹㞌䠵䓖ᚄ⧝⌾㬤晽䢲Է⍴攰㸪㸈䋦២㊢♰撬ᘶ⊓䉳哒攥⋒岳攝硘⒪伳ધ♉㇫⸍⋩䚳亪垽┄᠖㣪⨴᳽⒒㎪娽抰垊⻪㎲㢳窥↓≴峋䞏圂Ꮔ⋚昵幊紼ᓸ枋䐃䞸欿䠘㴒婿⋞磾Ⱑ悵䴊ဠᒢ㗯䴔Ⰴ獙䖌⬬喷図㜐๺咅啄թ⬢礻ֱ᳒瞒䰵卂䧾⦴皇㋖䧙⯈笷㏧䗵⻚䫄㣁嗵亊伦嫎樒⭋Դ牜ㄽ䥇➛⑁և』ᆶ橑⨅ⱊ撇䝋ؗ⺼摕滌唷ொ碷ờ㦿⧏Æ廈⇻⻟વ㹄禝⭜尚ňේ⼟㿅欩䘞ⱺ妶䭒旅䣺狵㛋ᇩ⼢並峊֧⤅➶祶㇝侺畔Ể嗛಼強ݞ෋䣔籙㇖槙狦䮅ᓍ娂୪䁔晇☜棚溄噕∋௢兵˺ඓ佘展痄⸗⹔卶䵂╛瓖夵廙⺭佦䋔ཝ照䵲䅗嵟嗤滲啇䛄㖃⣭ࠠ⛆䣳⺙㣸慒䶞⹸䁵㽙㜟䥣々㷽㕖⾮罚㫔↤䩬煅㧖ἄ䬒录䡀ⷱ梦廔ᇌ煅䨶䓖⭊ⶤ⦐彆擈▕椊矶䑜⨟⺸僶௓⴫⩡໗磘爚棤懖ᯜ嵘Ⱚ䂶⫙懃湫㣛ᇈᓶ沊䶇㡃൐檎弄燋喎濦潶㷈䴷䥆槵䧌ᄦ⩎䠄揙䅫⯆投囁䵉泺悘寀䦛⤆䇷⏻䶙渆竕㯊䷥泎榖䫚㸙⼪䔔ៅ疋榊䏔睉渉欴橶㭝ᖠ汞䛔翌継⬪給啝㗣櫊扔䷂ᖳ沌紅ᇖ渕⽔撶淝ි沖䉷ᭆΧ伐绘㷝▾䳲矆䧘㗴☟Ḇ䉘刱䕉㥩′刬捑⵪ⱱ務≄⭫ᵲʽហਗ਼穵ʼℱ僪ⱷ沃ᅰࠢ䛥※ⓚ㓪౶糦ᑁᐱᙲ扺᳌涨㙺ዻሪ⻨堿㊖ᑙủ⹥䂇ჱ漋᲌猊䟙ᐢ秩牲圮䰆慔緈⽞拺槖Ƿ橨彚ᧂ൐᪒幤必ᥧ⨆枕㋅́᥎縮癗䕠ᣡ叵䢃䅫涪䎔㻆䏭棾殕悝巽侁砕⏕ϝ淩䷷畁䷸᪾儭炄Ϲὖ洔䢅ഥ᱾䳕拔名⽾䭕幆绽⾖众ᢝ竌᳜浮䉟▱澜䙯⻒紱ᵺ呬⟮絬梞䕭῁፹殒尖珎ֿ渖刷劊疽ᠾ円懗չᵦ涕淅㶣ມ搕ᗂ㈐ᵶ橯䛏妷⬦欵翉獸᥊眆䗉厯⤈䀭ࢂ液砉擗䢈卖丹峗䂋甧῁柦ᢆ㌾䮹䃵墉Ϸ䴁塇㢟玺ᦺ擹ʛ嶢榗㡬㷲Ꮙ榩斕択ᥧớ❖亖Յࣙ暅⺞压ᷙ欥䯃厯ᬉ䃭䂕獴ᵷ߬຋玟Ⲵ䙶᚟珡᫚硔䆂⯍ἥ椵䖜㴣漉扗憍ᚨ廎牍ڄ即段磮燊㏻沟⼔㓐䬫ṅ勬⧐ᦠ忄沕巧祻ẅ滮抓琌墢扯⃝縇ᰙ䃎嚆琂寙汏ූ᮸ᩥ慬⶝瘈嶙珔盍嵪屡䆕劐Ⰺ帥烏犛⭱ᩖ䖗ஆର娉挅窞㷯᪲奬操᯴ᴹ䊴涓㴬Ḑ慕ᶛ涱夤楎潗奀Ƞ墔䁎㗔帞絍揗殟䲬䂎妈ᮌ汬李忈光ᳪ櫎➁厵峢滌᎟⭩孕䪌ㆍ獃滕䎵㎊卙孶旮糚᭠導磖䷌அ夾廎痔ஸ橕潬ᆞ宲学厌ₖ弇娣晌㮙榖工䏎暑笓ᡞ庍緝殦⧪浧➇毫⿆瑬ណඌ幽䮷຋䰋夞美敀守㱭䜷溗δ㫍呴冞嵍媡堿㇂ߐṶ俬㯓㭱崦䋅஖䝍ẩ孮ࢀ箿嫵疌羖実廐犎ڔ筒嵟ା㎖死溣樆箟㵞瀅䄏竴㘄尮呅䞂ᴾ嫶桭惣㎬尕紎剕ᷬ泝收盃䯩䬭姮禔䠇⻙䔾ྊ䟿尡稯᪘戔㵭搮Չ➘㸚䴴႖篺㭃䐍礉笥⦝榌瑎椿怎刏瞂左嫖䎌⢅䝒崫宏䄞枽姥瞎ᶅ䏮塣堕嶌و㴕庅䊆㮸㪅疾Ö斫徵炏姐䞋夒䤿㤞篜㲋扽㊚䞞㳩碽̞➈嶍痆梉㬱㥶圼喇䟈㾫呏׊൚嵘婿ᾋ笲㢻焯┅㧧害瓎朙䝥㶃䥾ℕ⠅㶣埄嶑ݖ琽庿މ祦㰩䫯܍խ㣣嘕ⴙᵖ㿞綷屁枹浽副䎍枣㶫濽䴘Α嵾凾瞐ᜤ⼄䌾㝒歺䣭硿㎖䗙始圎㴃㠞㺥悽㣍築㴳穼䮅ྐ帝䧏羖➶丫䠼䚞㠅ᮃ癌竆࠘宣啽㔇斚⹣嫍㴛歐೓崏ȝ埖㿹嬿抄ᯝ㺧殿单歄罃埍樖瘑壍䂿分嶸羇䀬⾜ཟ⡇呿崄ซ㰼祝㜕等㽭廾䜜⠅彐卜猀ޖ࿫旾ᔚ矪㵋彟唒垝宧砙开ᶼ㈮梗粜㭔嵇䣼ᕢ朩උ泝緰᭽㿣绶嘇䰊禛僾渏矎繧晽䟌✦弗燜朇࿒嬫拾⸗琁秗䍿㗓㝵櫇叞爅潨磫簍൓濫䴡怿⼀堒毁毕㮍┢窛畽澔⾕㼷盟缊⿉稧渔䈏㎀紴勜笊ཎ㯯䧴ఞཥ籧幮瘐睝罟悿✂矕耗坝䚖砌㼙畯ᖃ⾋㶏䬴጗怔紏委植玵㜎磯╇㍜㊓ᷭ伺粸炟囒招万㮴繬ᣯ漧ポ䃷筿➈綣喯䯰º曀侶幩硽䪽ᘼ㭔濳ὥ㷚煽姮ᴊဏ仑ế窹楗⦝縗毨»籑皪咞䯚ଈ翛㛯硊椷᎝⮔៫罔ම੝怞兺樏宻廌қ映埝ⴑ࿯䄛㑙狕廞ⱺ⠆⯔繾檉涏㋬⚑睽ݵ統፯䎞㦚䈋䒶㺮㭋濟ⴣ䝷偞㼯ᴨ๏堞ఘ䀾澲⺰ݫⴠ搭〮⽰Ὢ䱘玟䢾朤射悃✖碗汵㕝休䡄彞粐㉛孎√猅䟓㜞ޯ椝⽝南珯⃡喻烠⿜帹㬧䰥⑵ጸ慂᢬䵄䣲儇⣬㖱寄ᚳၨ冠攆ኸ摪ࡨ䀶棪ɀ刔⟱弤ጱ⨻⥒摝޸滒῀噑沯㉻‮⠌൤✸湦燖吾᫼䈠㞭㹒勴ƚ嵂ॐ⒡猧ㄎ₇⺴އ樻΢ᯑࡄ网͕ㆀ⚾㘤Ⰴ㷍纴ᤐᶰ䶣ฑⷣ罱͂ࣵ䴾૩␻玵縡㨩⾐䊣㕳团Î┒眀㛞帥怳㮢Ǫ⥡愗ਢ䌐ᡌ⾍沥㕒姎䂘昁て㹇Шᕠ䄽瘮狱惞ⱥ熐⹎∧ĵ澮牠䑳梏⒴尭⡌箄䋭燿䕊Ⴄ澍㞠ᙟࠑ滠椅ㄫ剒ஈ䏜ഐ㏰咦䢌偯幐䓠ᜐ佝娮ߧ孰縔ੈ㉞䰧۩▷漘ԝ檟ൔ㢬泯ࣃ䍌૿嫡厦氷徭Ƅ䙼ᘐ痢笨ᯱ儦㰲ྐ⎡⎘夿Ѹ织夤ጟ⋍Ԗ䗲䢨䊛嘘ㇱ䴨ස寈ᆂ橄Ὧᦝ Ʉ瞁綅඄⯱㲘爴呾⅁砲昿ᗣ擴⿳ࢸ沱ᑔ㩾┋焴ˁᆨ䜏浠皔㚨෧ᣀ按㔬‡咚ᬰ涧凫桉惈兂呶牟棾⊷珗䉡䀛Դ汣ᄮ程昨夈珴䉃ྈ⎳గ发䑦爿㗆ㆢ箆ឈ䒝㪒䟫⣱洃癓垁挧㄰ޱ充䒺ၨ渽ஔ䏺椂᱃㚏侱ϦԴ璌ㅾн洐濝エ⹓䤎捿爄㜑绥将ᑡ渠䝚ᄐ仝ʒ㹒⣡緅ਐ⥑佦帽瑤纳᯽毀引ԫ噐愝戻ౌ⤑拤濊㱹㈇䓸ᦘ疃垭䏮壛捐䲘⟮䰘崽㾳ᅇ姿潈簲ถ廷壿搓ಝ娑煙±ᒀ燠܍恟⊢椪埶㣸ᐏ焜㼲◥唂呶ㆊ䗁ᇈ焍ڕ湛睃Ɉ䣞䆶㘛ശ₉儴֖ᦈ喂❑ᅟἦϞ࿜㊩༧搵ಋ冔⛼⛸煬䲓䉐ᄜ㱸䫗䶩䔛缻抅ợ䝨ሤ沣ᘔɀ┘揠൛䨱ಧċ玧ᄲ⟆᳘璳⮭䥝㤃甕৘㾁姸伵剹燴஥摤䆳綑幌䓟拯痄⒑ᩆ઺沈⦊ڻ槀䗂Ἡ哾ᔒ᎟儬∑ュ߁ಜ⅞❦៤牣ഔॊҰ剭瑛䉉╊⒲䑡Ⅴ嬿懘姌宯䡱禍䉇㎒⃉ᔙ䰾徾ऽ㠱ᆈ噲䒑敔䓺吒䤒㡊恇䰊ʕ䥲壜Ἐ匳漮㥘ℍ司䭇垉羥㲿牻⥶⒢ỳsᎨ䉘ᒹ拪䮄⍡ĘႷ䚴䤵㣩᪤米桩浝㎕ጶ䳲⎼᱘㊱㲓穊砿湨徃坩剑䣧搘䲚㚩䣊㠵穧ㆇ╵ᆔ柢捯噞咡⋬䴒㱑㢤䔉䙩⨃㦕ᠴ劣偬㛮⣌䐑亟䢉摄㔌ڑ᧥߾╕ೲЮ前愂ɲ䷢ⵉ籆憸⊜ᧄ䘹ᒟㆳ皭ᥐ甔㍃ം⿩⚆沺䗉槉䞽ᏸ䮲祩⍝擻䍄࿚㾉䭅ㆰ⇁剹㩡᪋⽲縯⡗༡剽呢⤡㱸䚼篜姙䞤☬牲ⶒⵜⲵ卅䭺㩹⯦㚴㊘↕┎棸嵓䕫⍟֗⎑侼ⶹ૥㤽粋ਚ旭Ṁ凒䎬卄⢧䴺䶽ީ揙ʸ䲓ᦓ䖩ᒼ棄ᳮ⁍泙粂眺⮦懻〰ᚂ⤮䖁᪀嫹␮䍘烵厔佺⿎撺欵㩦㥹枹ዌ䀲厑捏哙ᕊ䷲㫉砛঱๺昭➳ᑈ亓ۖ㙟ᴕ琉䮚⅑璥➺Ϗ榉䝛Ꮐ疒⡭ൃ沤剴䪽儑眆䅩湰ⱐ昸⦴炓䑭ݎⴐ珝䪮㲑㎆榳ᒕ㸬⛓᷌䅓㫬嵁㳐㎷䩶⧉櫳ԏ⑬㦃䝱ᖌ睲㛬絟㴖⊇䱼⩉Ἂ䁡䈒⠟䩰缬ᔮࣰ㈺䉄ㆉề㔳䘴梜䛍ࠔ䳃ᣢ崨棪ॾ䊔⏱嚄̻晨大∕ፐ児䎭Ầ䱆捹䎜⠁⁄暩嘲塵摗ᆘ沲ྭཆ㝊糨狻䡘⿹⼇㒾ⲇ熚⒲ሼ䄓㥪ཕ悢厃䫾⸥⬊弲暝妕稿Ꮜ檒端棈ⴏ絵乖⶙潄ົ牲⅏♀僬傲翩ढ़壘አ⾆㌥懅侾皘⇀搻ὔ䑒ᷬᱟ洙㷗疌墱ᴚᆻ㑸Ա᛽ᮼ怢⯮捞᳴௳㒖⬖ဵ঱㺂禥够溌愕偉㕚䳷௺䬢⌹১⤦ካṬ朘垄怫祉⧥洜䉢ⷎけ庄⅍呲䧚䙈喨犫⋮泭⌔势䮦⧮堆瑵媊◣昜ᝨ乭揫⭌拒琌伲ㅺᔅ紻ㆂ攦ᚇ᳒䕪ᣁ䃕㌔䨫䣒⑪ḇஷ幽威⟀奼偫᳭⩛䲫珢⩹✙ᔵ↰纗㦡朗ጜ癳獋ݎ岲㊴⫩⍅คⅲ⹦妬㯔夒䉪徫泔̂䯠⭆㈥Ꮇ㙅⦌Ք攸呴枪㝌㍖沠ੌ⠨㢂␇纼ॷᨇ斤垢䃪㮭恞ἶ猵䥿尅哆♱ᚔ敲曬吪䱜⃌ل助㱑⦑⠙㱵Ⰻ֖ṻᑷᢪ勽Ბ啀猛મ⦌ㇾ挶煿Ƙॕ⨲市䭪৪歃勀籓প㚞㐥࿁禁昀收ᇄ筋㽏⣇崄狮ࡦ⌁䈄ᕰ䞥旱旊媂攓睏畁ઽ䪱⨰⣅စ創ࡥ旻㥳Ꭺ䵪佨孔⣭⬺⪼␉⎚婹嚃डᒀ岜狃í䕍狺⭗೴⪉䕆᥷岇禃᜛ᐒ䙅࿯ⱹ精⩖严㸙偶ռ忍▛⒊剜寃䲭櫊⫴歔⮾ⱁ竵其⦏祢㮂庒残䘱㛊⤄ଳ⤍⑎涵ᶹ╫敠擲娪始ૈ嫛Ӌ⫥䤅⁙⹵ν⶟㦜嗶偊熋像㫒ᬒ䭪䷩⺎硤紸႒漒囂尺䐪湎杙唐檃ⴽ㨉檵挵啯⥈រ弓⿊珎≁㫌檷Ⰹ⺵੺㼄ᦕ᛬囉᫪磫结糇㪠⬗ⷯ䤹均䵼㥨單៳懒梳᷏櫘Ⴛੱ⨭㢙⟵᭷㪓䔯▾塚礋囮㓘䪳刨氣⊆秶侽█◫咂ᨒ䦋㢮嫜嫄ᭋ⦹⻡ᴴུ灿㗡喁帜为璒竄䪪勌⸡㢭䃴⓶⎚ᗯ啶淤絫⋏⫛✋䬃⾚ⓙ⓵慺▌痌㜡廦毪悏⁂۠瘙䧴☭ᆴହុᖻ哺啒傻峉ৎ㋑ᩉฦ䇕咇׍䍺敯ש哦䴋勋竖⫰䈣ဓ㿕ᥔ⦺絪料杢嫊䍫段绊㫫歌ⶄ⟱⬆嶳楩嗣⮑妦埪ࢋ㗣暸斤櫔⟭㖚ཷ஄䵿摀卦壊翨䫓ჳᭂ涆婍ῧ厾㖙൱嚂廉㙋濎᳟ଔ媺⺼⭍翵嫋䭿椶㐵処潪㚍曑岰琴⣢㬙幗༶獠䷖堜徊嚪䥊㫏⊷Ⱅझ㥍䲴ㅱ㵬涼签唄慫矍ᇟ圕ᩈ檡㔅懴勽㮐ⷑ咅奚种㞉絎㚪⨶漉⦍⋗⽂⮊畞昑寖俙ʊ嗋暺宙⯋㱭⏶᫿争畚㚚厲恚埌㥙䓧將䢝⵭Ƕ嫴ᵻ畿㒉坲杳⽨᧗㴁Ꮗⴋ⯕䣇卸㖆㗦圀嫖縫呡ᒼ僡ชྈ㑦窳䒌楚м⇈䯢甪㵅僄サಘⲁⵤ⟨塵ᤠ戌ᔬᒃኬ♗咹⻞ୌ㋹ځ㬹昺ᆂ懧ၨ壐櫣剋岶⋍䈼槸㤕㕆⵹ڟฐ砍岦懺緫⇅ኲ㭪泧㪭沗㰷䍿䖚哑儇ྋㆊὠᛣ㋦極⠍௖⹶ẏ涳㑆倮粺⤔ᇉࣄፌ汽㎭㺵⇺畺痗摹⌲圊煏ᩅ܏ᩱ毀⿭䤔᷽➓㖚㒥宦塺澩⛃ỻ欅⹇㨍嗴۾㶌㷲㕗凴歲ᎏ䛈曆㨴渧⭡㚗⊱杮؊䞓偒棸眍䵗溷ᯪ潯厵佖睹⽭㗞㝃Ꮶ䨋缈◈瓿˳溾ㅭ娆঴箊䵏㖳弢嚻ਏ䟍ᜏ氉淙ㆽ泔Ჾ╴綌㙍喆溛栯柜皸㪖梹㷭世ᇽ徒ᷛ盃卾爭Ⰾી㻰毥⼿⟵ఖ໾ྞ緗眿奦剻授߀睢片⢃〕㐖替㭨ᵹ真厾狻⛍姚ἦ⩾♲㎍灶᷾嶓嶐琡⥶磔嗉濟㪸ݐầ⧍ᛴ揶歪Ї癯哆牊⪏⏔伌߾櫥㱕ᇴ䑚㚞䶟㜰㵖椦瞈Ꮫ绰㩷ഇ⣁䀭኶⮉㕎皐㸡眧喏楚Ȋ稤ᡏ⩭曗灑Ẏᶺค娾䗜堊矆纾签氻ⱕ䡶䜵⻁Д㕭媾硻䴈柟ᛐ㬟槀掦ؔ⦀ⶃϣᝐ㩒嬚☸炚攤㩌ᩧ⫣㸬汑䎀䎞瓈㡞宋瑫ҁ狔ߛ⤐矕᤭ぜ⤊秘෧峁崺䡏⢔ᇶ穂榇ら枷㏺Ο緆嘸㫼橧ㄍ㛎ت刀樣岯僷歡⎧瑘㝁䱊戻ႛ⇩أ⻟⛃漭濳ࡵณ෴㨚䒊》⢄ᆻ㒶᭡⋃嚔翵क̰界条囂傌ᛉ䇚篬犩⼙ጕ䁝嵶紵癬㘎珊㼍䲁ǂ䚰ᴰ搝㍕䏵⣤㶐ຌパ徧倉䊎ỂޮὛ䳃甕屘䁩祴༔㌱摚禨῕䇂稳啱␃㌕७䤖䗕㘄㍑嶦䈼㟘ਕ㍮ᶐ紃⣔た䣡㷝瘮儞焛฻⭈ᆶ䚱᪠◣粕㿸咔絸ᛂᛘ佒眺䵞月ᰍ棧⢃ီჶ睷挾瘢嶁瓦癎劐刁޵⤤漽᳗䡝ㅴ䐋ౕ孁廧爾ෑ⇊㫾桯⏥ሖ೷㦀匦䳌㠲棆哎䒆燄ᶑᾠ縭㒬䙚睸掉橸㹩喚᪻᷈戍➉᪟㤣法䥸䫊掗嚘㇑孆㸻矙᝜ࠁᱠ棙≴䡒䓠൬䴡奡嗦墼窕睘䜌潻㦝䆅㕐哮ਞ䶸㨑䐧弹撗燳尞᧌瀳ᵮ㞳ഞ县矦㦞兛唽᪖凚❙Ἇ䓥煥⹱ɿፉ璼㨩坻暊ᚏ⇙竰䠸斵ឭ᷽ॱᏃྸ㹑炇䞉噍娎穛῏㥹⹮㍟┌㎀俘㡙摆畖䊜槁孇拧⌓幭㱹䭻␆ᑯ墉䣇᜾⺍ङ穆䯭⣄仁碏杰䛵፴቎浣摈䯚㒮䣚⇁␤㦗ᙤ糚䚊ᐓዎ溬欋䲸ネ㯘Ⱡጫ㶕☰㝰䕦璨怂⧚剉㣼牫㪈妱∄㽡粈磲⏯ཇ欑熛宸ڗ㧀曩ᡜ癹㒗ݐԉ玷㕢帖廆亻皁㝃⛶ᩬ桫ᓭ㙝灸玶擕密搛ࢽ亙ਖ䙌⪲箾坭罔㕪獀旎㜦䜆氺溌嬎᜻᫨爣ᛯቷ礑獠ೲ㭮䟋ȉ㟋秴لᠼ祭፮毸綊㌼䲻᡼卦冸榌㻋昷ᴉ⌳拯瑗ኙ㏱祏孉䬛䉻ᦀ䦵啌墌撳ভ泒㭢昍䵙㤹搛䨺ߍ劽៏ᩃ㣳㥍糖㔈獡⵮㝩獧澿緎㧾柪峯⯅翬╞祩䭻㛶㇚綆᤾⪉姵❰濒椓⼬体㓫环䳽唉岇剸⚓廁柊夼穓瓯⛐欈⯡ຉぉ庇䬾ટ◽ܬ堢湋⁏ހ惾Ʈ㝄㴆繇⺈උت殦峱㏽㇍狘狤㎓ඖ㪶侇ቻ㖃庸完Ὓ㶳犗ᓔ儎占來㷊挻婿ᒋ旔樬嶿┋捏㵒䬛஻䷜㗥晶嘭ኖ新柵἗㸋䆮㭕഑Ⰾ⺌弪䆆Չ禊嗈☴壜祫凗䇖糯痭ⶉ㈅纆烺㳍榰ᮂ夦⩳橀቙㫼厘会㱑勇ƻ姤㗾ݻᮚ抋ˎ㻟⫺殷仕㤵万哾ⶖ䷀㘢夦滋⋍᧘囸⮮不㗁䇷烺ᶑ෎团⨊斣冎ᕑ⭯ல潝㛉哦ӻ䮃瘂㙼嵲朽直⋙椗ⵌ䵲㗍抷m殜禹噖岦搓ᛍ曖欄⎽ⷥ᥉籷眸淍䖱㌝ἶ懻֛᭗䛫嬮ⷛ㑭䢶炿ނ☃㚡樜篫䫌㗟㳽ᯥ汳婅䁧Ꮏ⦛㘐噵尖熓໏໙㛷ൈ湭㚭禶᣸斐㖩㛓媶栃埏祿ጜ嬾涧㝩䥷䧈厓䶹⨣峴桛窎䏕綋獻ⳮ㋽䲗⫿⊃ᬌ઱屮洋㺄瀸䣵毉潙➕䚗噻溏䘓䌯ᶶ祓⨎௘椘ᮓ油嬭禗核䊐ර䎡忟㶛ᕏ㥞熘猤囟厹䚧◸㭍ਖ埂微筕漍㶿ᔍ氋皶ᮝ漷㣿熍糡ᙶ嵦糅ऎ䧜焔ݷ㩏㳩瀗ⲽ⾖嶦㟍Ḑ扛䎏忿唜殚ⶻ㓙枖৿㳟䷻₻䫌瘭廎傞伝嬸ṛ㍊䯷㥸侏Ͼ瘨㩟㛛ဎ╱椛㷛ᛩ㕽續྽喇㇏埤墦憧ἴᥓȅ᭱ⰿ㹉䜮囹瞅練埏娱歋緬ῐጌϵ澸硖愯濻᎟ڥ矟峈眓䀏礼໷ॠṓ㷹嚆㩙櫗涨䟚᳤瞻搌᮳枈அִ䑢搷䌈㒦ؑ㬿Ư䢰榔娼䌞௃ٸ俬稶䇷ⷋ֯⃸ⷢ獽↗旸⋱⟤Ⱘ婥亱㙗売䘑ஶࣗ㪫伻ⷸ指僬⾿㱍俆ᙛℙ㔋ဏ岕㈛ा㗞看筒ữ㬃炛䲈ᤍⷪ眏ᵱ曛甼ᩕ᧲宭ⳓ㫱璖⑝榉罶๛壖擧␼係䈍宕䳿㑓嘯㙙愞搅似㺱瞃榿࢓܇䬾ᵏㅣ悗翾殐έ๩忶珻䎯Ᏻ廩߬‌痭䉗ߺ瞜ۄ盆䱪斫఍亟樀䜻眨牝受⍿ञ囩฾㱊⸛䂿ᗛ竾篞䝈瓓曜橚⮔෺໳ự秛⎎庞ᄛ杽ྒྷ㏱摯嵻ᤂ㐄⻥嫑笻泌珓ᛸ朮Ẓ甃嚆䑙箉䏟嚴㱬敧牼嚙☟䟴廱嗝卷孛㎜丐䞀㮮綧䐼憒㼝ᕉ浂矽婷矩溍ఘ䫂欱璇汿䚐⻴氋ᶪ穱䍎߫ᄟ淯乷弙矧㖅⦕㮁㭥浇婞絏泾㬉䯢朮㪥礇㴔㦛㗱垶Ể疓皗塝囗λ⿷ᤵ樇▍撑殗獎䴟㘃攮ớ⾏珠⽗幍窓ᕿ祒偻䜺忬翝筛懙欅㛝。ᡕ摻⹽淗ฏ᝖Წ瞃瞯⧜㴓⏿⺞巹牷罷▖☃ǡ䔜緑嫮ჹ։帍眣㽵氛᳼↞㜝㟶㠔㔻徎埸ഖዮ澦㦶㜇廾䳖丐⭎᳜琻姦⻚厑㐃潩䴕槥᧽侐☓ᬰᵣ㮹収埙ܝ帘࿕㣽癃⛾π磯⟩⵨珛䩏桟䜔㶼囍㹭桷棿箘団坖☈紉槗ṟ⮜㮳ጥ倡窗䪵ⵓ痭厞幧㫭滷Ίច㮫䛷㹑懗䷿ႚ淬㟛康忛痯巚἟ᮤἑ㴵紗煾矖漘᎙嶜球憎俟紅簅⻖㣍昩妿岙␓ឰ峱耛䥍ボ䵬緁㝠緥憉୎䱔ἆ㰆徕妋侎Პ漈挜⿞奎粯紿⾐ᐆྗ屔殧劶䁛Μ⠙濫㧺狗ᥝ䫜◶坧ự籶圎⟛➛䮮滭০慗ᮽ᎗㨌埘庹緧䅏᧛Ս珙ώ㰳緷慟⢐嘁ྔᴤ睫挮粛ԅ䮨京媩沶㗕唔敳䵢垼翵旮ⲟ؍䟨弌票窛〽㷖狥睫廂㍻䥎揚㘔励‐翎抓Ȭෛ䰎䠓們炊䴛毛璟栚Ἒ㲃戯䆽欝П᠃潺缧䦾䆋䘜柢⽡㤽柍㔅匙ᷣ睏嘭熹涗⿚Ო栉Ὢ廭累⩝墛珲俗೉灢砷̎⣴䋑㫄モ竇䲽ၭ䧥⟫ᅗၳ䀤㴬䲻ֹ䣪㡹ԫ䬳䈐㘥䙄ⳤ䐴㌠ᑼ㣬溶仕፸㡔㺗抐ទհ⽄癢橮浀␁יಅ樧纥碝@⧥㲰粴玥䜪硾В扮Ӷ⠁₠㪿ᘬᆜ憂ᕌ፥撪❇冃叙ଝٳឧ❖७ཾ౷䌺ସ⇱㏀ේ䉺फ҅೘λ杢ⱁ〲 ů㔠´ठ䬡းĖ䆴䚠ख़֠怱䙂㤉ↅࣰᝊު紩ケ灖֧䋓ƚ爖㮾Ἵ㳝抯ߟ䢚䰘㐉㻌纗妾婜洍篈盵㫍禗℞䎛縓濓㴂㽗璌㌘㣌ᖙ㼵祼᥿Ἦ嘗Ω彞䞋繲㇁笚ᰄ濫槭糗竿换渑ၝ徙⅛睪௞ᠣ㰙䨯㼚立滷瓿ᄜ㪅俄ᾞ率渏䚙戊㯧ẫ㦾掇ड़搚⏧侗㵅碿倎䙙坔妽ᴠ纯䀠䈧⣅绚獟╴ӣ倃ࣕ䐇琟↟欙Ĥ忎䒕罏潿ḟบ㟭䀙䇷烿原༜冭微缒✏燕叽ᄗ知ޤ潥ໃ岶媛狄❋奣㟎ㅍϛ嚖ԍ۠᾵侁繳㳥᧏睤‷娄Ȟჴ紃ဒⰍԥ⾬䑕㼔჏磠敏每弟ⷈ䠝嘘⸑䀋ദ澽彧‮籍䊟癀ଏ䟰➞惡急䅶㘉᧯忀¡纨ʧ筅燝橫堟Ă祼吘㟔帋Ὼ瞨ᝡ纀帘࠼癯捗嬳⯾东媨#烖灍䖠₍⸡㴝砤ఔဴ⿤䂃穒Ɨ籔հୗ捠⫿ᴡ笜థ•〲濾硋Ė缌ʟ箧旔ڜð̀乁℠ᔧ砲总㙕晽Şดڿ瑐ẟ壠昞㓀栙䀭ᰮ㡚౨䅠᥇抰য়晿彿□⬝嘦氓堶翱䂓㼶ƌϽ窐ྒྷ䲎䅿ࢀ缣ħȨ⸈䏯ⷜ⼹享紹㬨ि橀ⲟ㸎ǜᾈऑ䀴⏡স漰仍氪硉獠ႁ䌠哈傢䀓䈬嚠⁆䈩䃸䈉ʎዿ狨ᖀ㨟ⶡ៱琦ᰔᐱ翹濋䄏繽絜Ҡܐᦠಠ㕡ՠ䄧㠮桫៨羹硼縱ͱ⋬ੀ᱿䕀塴Ң㝣ረ㰳热ၹ䂬䈄ϒ՟燐ᬟ䇠厡抢渦䨬☨㡟ᡅ⃳䄡Ϯ۴࿡搏娗⻾ӝ敩᠗皋䷶枧ℛḳ籣婨ࡘ扻媟㰡࿽Ȥᐯ䁊巩瞪䄕纚⣘㢠ðᯟ䥋㖆᳉ጥ䰷ࡌᔥ羂īʞՌ೨៏亰櫡䁣礧Īᐻ塄偧¨⅙䓜щŘ᠀㘰䗡ኵ䲧㐕尲㿦ぱ䃙䅑Νǒൌ䜐⥀櫁’弥㘕簱げ䁮⃕䅠䋖٘ऴ᫿侀管Σኤ䑶䈻ᑆ傅悾缟簺݂ઈὝ䯯⓾્津ԑḅ桁↰潷ᙃ㵼穩燛橼幟᝾歜⠧嵖岎䁝ᾱ䩥⇅䥹Ӝൌ䇨㨀睁䈡䬥礩ᨰяၦ愛Ķ䉡ڪତṈ㰠品ἢェᴨ⨻灋ᾪㄅ↘͞դུ᧨㍰媁㺐㪦溢樷⻺羯ჟ䆙䏈жഅѸ㸟㌡勣笥䨬䈲㐱籕ヘⅎ䌟篴຿濿唝㻾扽罺競Ḏῴ矆䵬廝ϒ篆牄ᔣ幠沖炼ㅻଔ焂叶栴䂍Ĺ紋ؿ獻સ㧐倬ೣ☦യ瘷㿪†儁憻˧ݘଟ殈⪐緁掣㸤䀣᰿ᑍ⭒ゼƭ䈬ݞ྄ᴰⷐ廁碣ध㬨瘿羱ゖヾⅿ䍭تౌၰ㋰仡止护㰯娵і㡳儙慱甬⮍瘗棰⏏ᒁᚣ䰙娭瘅䑉㲮ჟຘ䎼笍皯歀㆗̱惽⴦挩玁㱔揂テ∗䏐ځ䊜ᄘ㐴Ⰱ⹣澦クွ䉟ᢍÜᇢ䌨䓘โឈ㶑▁ᥢ恥支䈴䱂⑾䂸ሗʄ䗢䎲Ỹ⸨盁ᑂἧ䲪ط汑⒇焏懊≧ࠁौᑤⳐ䤱ᵂວ䢯椳ⱒ緌⽞Ɣ⎘秎ਔ᏷䰠墡殣㮘梒昃◪矐᝞ᆾ㸎篂ངᘻ兯⪞㔣兘ٲ㕧忲ґ䣐䇆⊰䟡ඌᦸⅨ琠᳢Ꮐ岯ⰶ牝⒘烯ᆳ䉅ԙढ᝘∨纂⡂剥઩瘹䌲撑⢻ሏ̚䜖࣢ᅴ⬨愁岣⹦缮氿⩓⑷䤍ᆃ⑊ؙ༢ᢄ♏റǼ紤ⴔ࠷姱⁦ཱ缞䏗ئ೔永⷏⢁㭬䃘Γ昌᷻枹炤๏㳝ᦩ೚䇴⹿᝱㑂碂窬㤲ᩉ⑸棓Ⅲ䎫պ঺ᣴ⋐凡楣⁥ᚬ尸穆灢張⇽⍾䑁ຘᶄ㏐涱䇃桥㌨紹籋璎ࣺ凟≔䐡༤ᠬⲨ啡͂஦˴ᕬ燤ᒟ彮帼涰ܚং។㏀䙾㱢ś㢩䠸䩂瑩烋冥㷯Կ㓜Ề㸌㯾粜ၹ时縇⡮ׇȠ㸪ᤈ⮋呠ೆÇ༞ⴰ㩑ᨖ䐂柼厭ᾚ䣒抌≬ᗉ抯廇὞᎕䵙ؕ㔂៽厦愻㪉ᅅ硒ఁ慐⃈員柃烤窭䌶籍䝙䂪缈抟ڮ઺‘⛰湑⣃呤䦯嬏恕㢀罍冄䉞㢧矪恻庸梾睢刚䜐⼊晓㒉炮ㅗ⍒䗽൙戰⫸䭁ᮃ癤ᔣ㴼ᩆ䩏ც繊⊊䙭ࡂᵔ✸禁澂滈眒椂䑛環却允捑۳໤ᏘㅍҞ⬃〦༨ర䁂䲞殚爒㷈窬൚涴⊶ⳑ㳃浧厪⨹ى塶㢼煈挓䞰࢟掤㗸箱㿂旧㲭ࠅ寷沍ࢯ∔⎲䝦૆ᄴ※⬱络ᇥ宮漽์᡼罵⺄㸃䟓सᡶ䅐檑ᴢᏤᬪ伻Ɇ㲝夙ᆮ抭ࠋ瑾᡼㳰态偢ä⮯䟊♇㲈⣖㈁≗Խ烾῔㔘睡缭䎙搵ᜏ痡榼㢾煿崤䛶皻憴㕠忔ᩢ娥䞫✾ၓ呻磓ᆲ⊁䚵࢖ᴟ৸彁櫂G嶪¸ɉ咜检ㅵ䉈䗕แᴴ㐴㒱ਲʀ玭嬷䌫塽䣞৘ඓ䔆ဘᑘ⊈寑ጂụ㒪ĳ牟ಋ⤅凢岷ە無泾垘獡ł䱤ᚓ稵屎䲘㼤৤㴇㪽൰括㲏ს䵽坥羖✷璼ぷ傐ㆯ䍓䚨䶲᨜㷐崑ळ瑄纬±᱙䊀ᢶ儼ቴ♛䊑Ꮲ◤握禢噥㎮ࢴ䙘㣘䓾↲Ꮶ䔷঱ሄ䀈義犣㹤নԸ㗭⊞ჹ຾䍟姂ࡺ慽彤氩䌲ሦ⎮⸰װ䡷㤂ℸጹᣦ໡᪠∘怶戃Ǳ椭帴㉄䉳棒৑ᐘ⟘䳷渜␐噡ឃ剄垮挹癜岁惠䨞⍈䠅༉ᄬ⼀彩㗐ɇ≬⌽ٍ㳜⒡懾ዴ䖃ൎᥒ㶘䟒ׂ奅晩撸䑀yᣀŶᏚ筠俹☼ⱟթ㐂此༩焱ㅐぱថ兞㵉ٟࣖᤂ☘琱庲᭄器ಾ穞㲑傽䦸掜⑕ཀྵᵒ㠸犩ゃ罆䡪ⲴՍ扵ҥ䆢ሤ惤䥥ᲂ⮄硉☂捅檫䢻ᩁ⊋Ӆॡኩ䜫᝙ኢ⍗ũ礽嗚ᩬἹ屌劓㢣凯䷻䟍എᬼ㋤繾欳০汫悶⳧䲕࠻慤Ꮏ䑌云ᠪ☈罩㑲ṇ䪫ʿ培⑴䔄䨃ᐖ⟨䦁ᒒⶤ庱傃㖧䕫ҹᕃઐᒹ⧫፡ↂ䪵ᙂ㏤嘱ࡳ䗦剫⼷ᩃ⩹ᓹ䦼ጊղ䭑ᾲ⭤埁Ԝ緤匔㜰ㅅ䪜ҧᆱ籛䛜佚ᷪ㌈柩ᬲ⨘թɭ㛯犎哘⣜ቂ⒊హ።⠘廞䕲䥄ᡭ䢴態沌ᔖম厢⠜䔩Ἲ㱄嫁➢␤൩᪾奌檙潼⤪勍Ⓞ䵾႒⻴玢掳烅⢬圼ੜʙᤞᆸ᎔❳ಪᲜ⎩㿉䏂រ㛖労㱓秝ⓚ燥ኴۏ熉ᑜ㓏㸄峃曧☔⊳楙ક㒫ᅀ压◆䴹᳊ゴ皉⦳䁥慯ኳ啛䊑㔝⤿抭➂侵ઊ⋔义୳ὧ歩⪴╘ʔ烧∙剉┛သ亜⏘䶑ᓤ…༓岸⛠ᢐ瓖⧟剙✦䭡ᨺじ䊑簃愈繭⺷൞⨢㓲榱Ꮃ♂ᗁᕴ㼴缉㶳⿄慮ặ䵛⪜攓楈㉫ⓖ୍Ẫⶄ䃱᯲⏄睮憿繇抃ӟख़卨䓮ख़ᔊℰ偱④嗦楪朄⥅䎮棲䨗፠攸䠭Ừ☄獑ჳ潅䊮రṞ㩿᭗廜瓠尓ഛ扢娫फ़応‡喬⌨䋪便⑘㻊戽‴狰ᱳ忁⋑ඕㄘ犔唊㍆受Ὅ㇜編尓狂梌㚫᭮疥ᬪ䶯到䗷厽焄ᤪ䅰摱佣ᨪ❐䆑╳ᧄ浪㚲╄⚗徎ᤷዛ╼䤙ᠦ㦛㍉㙂ⷧ橒㲿ୂ粋哴ब璀替༭៪㉔啁侄俥糭ᆰଡ଼䙫焍榯匏禥䣭ᓦ⭔䬹⏳㻄砭砃捏穿೤庴拐♒䦡ጶ㳄吡㷢෸亪䠻䭍绞ⳉ楢̛◠玽Ⴆ㗄按Ƶ⏤坯瀆嵑㉴ᣭ樒冇䗪䧬᠜㱌捹䣒櫅㠯㚺ŏ沅撡ų㊣䑂ሳ፬㗌䨑ㅒ⏆ͬ䆳ํ枼䂢妒㉉܀䥋ᦜ喌羹䃓喇⽩溷孁嚎擈⦉፸旽䶔᮲ㆸ漹睳Մ竩䶻㥄䛞㭱᦯Ꭼ■仫ᙖ⒯㘑؜Ễӯ̈篽ᒀ磥ᥢ厍Ȱ䥻ቦ㻐䁉ෳ矅㛩喳孁ና璣槭㌮ⓖ䳵ሬジ娉⪒䣄㛭厽乛㩿᳛楹戭Ԭ䪒ዐ✬䑹䛲䞄㉨㪼⍌牼Ⳉ熽㌁旲䴕ፚ✌䄉✂榆奫᳈嗼亴೜奒㎀旿ླὖ㖓Ω⮣崇坭玵㵒䚌哱㧈揥晑䴧᳦㨴䑙嘲㍅旪点㝝㚔磷ॻ匡昫䫍៮⑼䪉憲瑄◨ᶵ᝘䪚哖㧒獙春ൺᙇ䅌䗹Ỳൄྪ⎽ჲ㷘㢧娀㉚杝伽᭲㤐䥁㡒✄㵒珊❖䢗䲰Ậ䈾䗍䢵፮⛼灹ᷳ粤⏮㮴歕湫ⴗ㥇卟▓䫮‖Ⓢ淙捲烁׫箰牙幾瓩㤳Ꮕ柞䱺Ἶ㹼抙䖒᳇罯磌䭍毊ⴛ妈珤摡䲳ᦜ㞨稩唒䠦竪粵筑ڏ沪娝珳߳俗Ὂ㝐卙㱓߆姫坋剃亖Ⓩ㦝狊搯䪏ᠾ⚬曹㩓㖄䙫徶ݖ檔⳸稌㋻⑇䫾ើℐ猙猄偅▐殹݆瓆糧夲㐂䕩亣ᢎ㣜燙俓䔄䬒໤嵓劘䣟夿獏昣借ᚺ〢䯙炓Ḅ㕨箷Ὅ纈糪妷匸ᛌ䲀剞₍࢙䱓⧇卮紶潐皔㳜ㆀ୯①⨝ᴒ⚷థ㦼ೄ㏭禂䷮ɮ㲽㦑⊵㬏䮙᷼ℜ娾⽲Ⱉ殑ᾶᡞ瑨ⓚ禚刻擐⫟ᨾⱼ䔥圓Ⴥ⡎sཉ纛ᴐ؃推ᝐⱭᢤ㚬笥⾢㬳棬偾潚䆃糪⋍厤៯䲠咾㘼䐩Ⱚ瀶䀪Ἱ坃㹰沦㇚狴壴䬅ᦡ⪌楁毓ԇᐮ桰嵟Ů⣊稊㲋昈⢐墁⧢奱氓ᕤ⟬䞵ὀⅦⓚ׏狥➿䥀埮ᖢ䃺圫窧屏ၰ损㙿ˈ福勸撞䴗ᴊⅼ乹ᩳ䬇磬ㄱ僙䑢̕祣各᚝呰城☌碁㟓ង䯩恰升䲬㒫㨏猼ᗁ䩭ሶ㒈枥縪崷᪮瞻棜嚗崚秶犬ᐧ仃ᯈ㚬朥全墆䩈瑾⣀熉ᓁ՝牤ᖭ敠塚䉢沾䒓瀴≌ⁿ獆䯌⤝憈ਫ摄⵰埜ℼ棥⅃Ⳙ䒮⻏曯䱠䘡ㇶ㊥䛡㍩殆ⱸ泚歓䭁㐩ᦹᴱ俙䳡䊦ᣌ旓矉ǲ㵸坞䶰ຄ᪖ᯄ槰⿋䘣ㅘ糥笓䍖ᐆ⍯⶙粫朶੎債惌ẝ⳾Զ૜ᕸ⹛ἑ␦ᏹ株嶆儩౶坁岎梠┵㊡ᕙ疨報亂嘑⥝ᆦⅉ梽Ӊ剼ゲ曇獉撌⡈嗑㧢伉繪ᣧ⵬瑰⍞⦗璯䖽厢ព䳴寺㭲役恒⤅摎⁻佈ᅰ㔔Ԧ牁ឈ䪔卉㿘狥厒┅婮瀍䣂垹糳䔦૙᜺⩈劁⇼䔡㶫ᚵ巨ඳ㛽噶ⳅ㥁ଶ៎ఘ哪ⵒ囙げ਴䅊⡰ᣂ㩮权㦥㐀斷䧰噶⯄浥䶪䆇㙊ΰ磐⦞拋┳ଷӚ䫧ዘ☆ⲹ堽刴槔渎瓚ᆅⒾ旵ዑ架⮯椉ⵜ则ࣳ彄᛬摱▼乻ዼ䖥吔ᑾ䩔哹⓲礥䒲ʴⵊ㱱泖䅱挚Օ௃ᚎⶬ巙⸸嗥呃䈄婈㎷硙ᦁ狴旀ચᚾ⬃პ₂澅耄懆埭ܲ̈́㦘ᮈŃ㎰▶ⱏᥚⵢ嗹㳕玷剎⎋僝㦇ዿ㧼䫟䑆⧟៙㳲䎉柪㐵姪呺㥁䅩䣦攠猧擘⨯ᱎ㼒煥䚓昴ཌྷ⪱⣆㹧ಢ槑㍟ឮ⽛ြ㑂怅έᶶŌփࣆㅼ⋩昀⩋ᗑ⸅ᵹ㹐挅矙瞰㩭લ㣐榅狂ᕭ玗ᛖ⻂徦☒䶥屋ᲇ歏Ṷ⍐䖇紆旿珎ᜟ䷘復ᚤ䮙➒涴华慳ノẕ⊯斡ଷ摪⨸巶⭲悅潲状㣈⩽拌㦐ܢ∊Ꮼ❩䰔垮㩲悹咪玄歋ᮿ˒就㓍ᕻ䬄坖⡲唙⚪珥揪䒇彈楳ዉռ㌒楗䩤⒐⽂媥≤抵䱊ॵཌྷ㹻὚數ྞ䗬⮳曑⩨傗䕌䆅⢪䁷۪₳擧楤泤䖊லᝡ⩋კ⍂碵᳃д㥈㙽ે╮犧旮⋈嘵⹲内㟢涥缫硶મ楺⃘䖏糆䗉Β園ⵐ叡〉䰉ࠓ䷆ⳍ㱼㣜啳૏ᖎ叓ᙡⷊ回㻊擥ཫ䖴䃉㕼像敽┓嗸઩擌⾅渵㌠䜅⣋㉴䛏䙱嫑᥶欅燬牛攘⭚䴞⻢糵殃୷橈வ䫈㹸糶䘑⫆嚣⭆䠁⸂䁥優庵៬䩻⹚㚓勡敒屇㨡⡅氩⼊栮㲳掆ₐ䅳᳚㩰⫀族⩣ᘀⰊ八ᦔ欅徳欶ᡈ徳ی䅸檥⤥⪖哓䯺单⵪䌵俋ࡷ徨屼嫏▍狒ᗕ刈栓⸦币⡺塕䲲ჵ穎ᵵ扞概⳿攣䬓᠕䠢塖㇊朱敫෹䃏ɴ竆䶚䌇ᖺઐ✀⾚坹⢢僵Ὴ䭷操獻嵉ඎ檰׊⩯ᖵⲖ姅⦢烵ឋ㩵應屾嫎熗ʥ㘗猥喛⦺喅⼪竕孊啄壋癹ŝ䖋䫋啨୧ᚅ仅᪂㾪秕⌒㕴廋⑷㛇᪰哤┩ᴥ䒉䨛慢勜䙮㵒奘೮批ㄣ剡✻憆㎔⁹乄嗢均㵨㜊皅⥎壭噉暎多▎㍼摑㜷樈ᖲ疙皋ᅴώ㭽曙㖙˓╠櫃咣⹶厫啤瞅Ꮛ余仌孵ˁ皧બ畼⪕嬻⸂勉∊䘥罋焅᳋却俤ᖈ䫐售欦堛⬆垌➺䔵爢⯴५⽴囆ᵶ㳮ḵ⩉嘬⯾怉㚒濥炫禴෋窵ᣒ仙竳㖙歾故ଡ孭₼絕挊潶䯋ٵ呹㙻᫄᥮毲啾⨄帽ⱜ灙緫፶㷎塼绫㵰ۭ㕹䨽ᓀ櫖垝①淹㝋绶ᕋὲⳖㆅ竿┶欸㐿⣀惭㑊尵栊礴࢈䭼䋎湾⫾ↄᯖ噋⸴刢㻣ᐥ焪㣵熳Ѵ͙ຕڧ䥹毱暜⼁弱⤦缙䮋ᵷ曶ټᇉ䶄榊။䪇堀涞坱㸚匕㞋桶埊u୊䍪媱㔨句垰䲱弭ⅰ⫵ドٵᓆᥱ盚ᶛ䛴㗊欆呇⳦垅╦䎵⥫㟵傉㥼ፚ΁㋸൧≔┯划噻庂爭Ëॗ㚮յ僄嵩杹畿Ⰷ嘰榪婕㐚䖡傻毷翈䓹燗庇ᬛපዅ咧⡒嘽⣪檉机㿶岎侽棔喜㪻ᕑ᪳啵⥮呅✄廕坪婖凩棵彙⎉㋤ෙ᪬㙐楑塃⌦捕溃塕⚴䥱❞憘䚿ഹ⩰堝⭢夽㿆洵䉒嫄勋筶䫂⎑曈䦌୨噐⨩婑ᣪ秭䬪湖ы㹻盆䍦媳㕏䕴㓏䷶夣㽺寅䎊⓵ᕏ䃺ᭇ㶖ᴕ◦㑵栏஼巵㘪櫥玒珵忋㓺盆占ʩ唢氊㞤殛อ⩆璵ᚻ僴ᲊ羱槎祼嫘喘射㖜榷႕✆忭䔋ᕵ㗉➼㇂疟猐ⵐ᪎咭倥娥㦆嫅࣢ٍࣗ眽㛐揑⛬ฐ䫏ܴ:噃⻦祍ⱻㅵ巌ͷ槓獠曣䗩⮞㑊毙咓⢦唹➺䀇⦎␸䛎䮏窥ඔ⫵咬淔噁Ⰲ偍ᄔ卖䆉䳰ǎ㍱嫯ᖔᰓ斻ⱑ奖㨊喅匓࿴䒋ᓽ燏掖沼ⶆ୬啉ⳁ倲⟺热哊擖ό⽹◈殞䪳ⴸ㉨㚍⯉堝ザ堘㒋ݴ嚭㋼Ǜ禛ⵧᔡ䮸㖬〘団⭘䜭佊ㄇ㵋ɳ痝喇ᛂ甯欕ᖩⳑ嶘≒冊λ૖ᎈ勲嗜᭻⊰㦆⫐哃⩅孕㴺摕ം䫗╯㓲䷆⵫曎䷡ᩃ喆法塓㺪堉໲盗䧶籽瑍ᵪ⚾ⶉᬙ㔔୆匸啲弙彻篵ᙊࣸ෍୧櫫ㅁ守斦溱唚㳶䗭䓊㡶掏⥻㧁᭢笞浆䯅垅⮐卫㕶䟭Ⅺೕⶉዴ㫐孽㜌㘑ᮑ埌榲櫣㤚箵吋㗔֏嵰㇅㎅盕䷷孖㞸滹壖㲊㦕ʝख़橦ᐍ⻎ֿ㫬◴絅䓾ඎ復㹸慅疔巶೬‫㚳俞嶊╚按ᚃ矶ᶯ䫽㇑亽‣⟉摼ැ玈㜃ׇ᭢斡澌勅㚆挵䋻ỗ泍ÿ䧄淞ᬉ䶺᭽㜳⦪ᔫ⮦張塺厴澩晿痌掍眛㘂㮛㘞湵嵳☖嵹奛晵䞎๿懷䂂暽洮嫻梢棱妾㎚皭睻姵䚌掼ǈ枎᲻疅媲㓻⺉ᗓ⬦儽䄉㡔沊䙷嗒❧竛ᷟ戼皮棾孁◮䚅墻盗愈Ƶ珎喊⚦喰存㚾櫩墇⁪甅縺碖宋㌊ቔ⍢઩ᵯ嫄璆汬孃◦䛍䮻嚵㞊捲叁䍺伐ഺ㮽㖉渓國㓎稽桻˗̊嗼㏃喍⻉ⷱ㪅㑷仑噇㛦剽ᛚ⦗┌兹ෂ䍸⚸淺嬃㔞桂埻⛮瘅秺䂗ᩉǾ෗厎ഗ淥Ⱆ唜橛勫㒆癭帊Ε䌌ࠌᯛ杬䌇ᷜ将㓀⻿ᨩ㯶瘽⛺㖔完ⷰ⏁垅亭巟玿㞍沜圛⯎䠍澋ޗ㾉㽻ߏ乣⊿ء᯳᭗䵽儧㶖痍桛⾕ஏ笱᧐嶚䛂嶧婪眉樂忇⌚嘽慺ଷ月䏻㛚⮎圽䵶᫛㕜㈍妯㇜䄍哛㠅ሏǹ嗋幺ự㔯宺痣润冗⿦毭ヱ潔਋௿㕉䭮园燄箴痤浳娗ㄜ䐭Ὶ䎷準枼㷃᎗䫪帙毉垣浓厛ⷖ吕ᢛ㿖⪍絼⇛卸㲳ᘍ੧㔵⾳刃Ⱆ擝壳匕㈍䯸棙獮⬋嵢竽眮檭志ㆶ叽璛Wໍ䇿毛ⶊ㫢嶷⮪睽⠧娉❚䔅᧚᜖ӌ叱筆澝⼅嵼篏ߪ檋喇ㇾ傕孚ग䛍淿䗛᭡漋上穂垴泥孛㥖傝捻㋶䶍⫼埛坫抸緞窎嫙泬圧❾才䃊ᆔ⮊䃳⟝ᾟ份ൠ窶㞻沍嶝⊞䅭愃桕欋䉹෾筿庪縗ᨭ㕨槏坺⑾岽構弔☊磿矀⽠໊ⷽ篳㓛泭媟㇮晽峻ᅖ➎䓻㗏垖庯嶋篢瘴港撝ⵞ暕稚ୗ䀊⿾絤ឍ潡巈ᨠ࿿ⲧ庇♎包䄉⳴ገᩰ矀罵⛟喍㪏攮潁彿ⶖ囍✛侖疈恟嗋Ć⫙㷁正眿澖崟⍎䍭燺燶搈毵翗ល伜巠媽㐻汆嶧䈶嵝ེᢗ䧉໅⥵庢縘㬰ິ潻噠祎掭䇻榖㸏Ὸ槇潵缝縄ڽ瘺洏媻㼞以基瘗榉⯲⫃㭩泅฀٘ྯ欵怟⎞牭摛䀬俍紉ᯁ佢ڼ絋笘㓠᯦克☲兾⺂䠯ᧉઢ⏙॥❴◄綽⋻⇃壽㒲笽捓㝀バm᪽嶉❅ㅄ䩵䘱㞨㢯䍸綹䈋ຆ᪔Ქ䄪⠨⑀䠥ه圓䂺亰滽㚰毌儇䄖؉Ϧ̳ਗ਼壮⢉ʂ⒁䍪ᮠീᘱㆢਭ痢ᓟ斯纛梍بㄤ䉛䁖䂁娠㒩଻ૠⰋ㨶岐懓磦䁃¿Ũ堠橣⬌⸣檣曠㈄௽宽⇧琭َ捔᧒䫰粁䝣玑崭嘿ិᒿ砺䑌ࡀt⃝٠㈦၁媹⊝⌋֫┆⢁ᄎ䳪㸭櫺ૄᴘ㣎䡚ীҦҴ㯊ቹ慭䝤檀⌹݉ᘨ凲୩⽁䓠ʦᩐ甤妤䒃晩壟⁰䞭Āᇹ守ፄ㙨岰帚ဢ缪䰷၊‾೯ܩ祄玘㚩ⷄ㙃⾦ᄭ縼䬰撐इࡤ䏬経林ⳉ滨翚屃㢰穁憦㦼␢ᡉ塷᥈䙏ί⺄嚲Ꭸᷚᐡ⊮繮ᩮⓈ㼻๤䳏灺惐἗旇䂛຾ߍ᤺盤刭\"Lゝり䨔࣠杄㍨ዄ⹠緈䓂㟦⒄咁ᣊ况㴊䞭把ừ壗囁狾痉ڮ犡ᩑ刬椀樫⏉Íౠǔ㌝౏ṃ⪨奁‡撧琧翎䑂䣪㌂㥂⦘㍨敇ᚹ幦䲬▨ᆉ戦ⱼ壞䊀䙸瑢᪎嫌☱圽沦㒷刐ⱎ稩䥰仩痀×箌ᓈ㘬增宎஼㳛ᛅ攢㸯噟坮ԉへà慔ɢᷟ⬡僸Ꭳ宋曏䒛⡁መ揤䜈ĕم䊀Ổӣ⩦撔䈺榴沂俓Ⅰ㺱ݲൖᡉ怠ᾠ夋ծ⏌㭫เٜㅩ⎄ッ㶨ᄡ⨣倦Ở礃燼㹊㍳ིὃ孨瑁媨⯦䜤簩怯卙䣡ஃ揍櫔㊢ᩨ㗨涮瀐乚纣㬦ᨤ〮-硌⣦䙪䈫ޱଳ勑桠ߦࢬ欺悡ण⌨燒࡬ł⍆᱁⩧㋚戠潠繂欣剞ᴬ捘壈Ꮓ㈉碾ᵷ⧽ⓑ呣◰の㴣䅐䊉Ӧ4ጺ糓ႁᦸⶤ竑墪㱆⅂ࢸ‬⊕磪ㆪ畈䰊ⅱᯑͤ瑁睄䤸墴㢼ɕာ员৓搌❲ྉ᭑䗤琠ఠᬠ㥣ኦ兘ኝӼ璛惜✀́Პք烀コℵ≯Ը䥐⊔䉔䧦D➂㦱ᨨ㘗兩旞占⩭⒆ᐫ縡䓥燣Ꭰ䚄ʹ䷲㛤疿⩣壇断紡䀢ᐢ8=Ⴠɟը࡜ᅀ㵈浠爳㲥奘䊞攟১᎞⇌䷢ᲀؤᡱ咳ঠ㹬㒀䥛ኟ擺㈒ᵪ♢俜ᭀ಴码亃Ἃࠣኸᔋ઎ᓳໂ捐緙ཌ䄺㊴珰⦳獇䅮Ⴊज़焽ᔆ⨌叙⠒丵᭬඄枩女݇⡭㚾㥐Ọ㡍⦼ᎂᐺ伱ẊㅐɄ⭳࿜ᾮⱤ畚ઐ⻔槞厌㯆䰴瀠ٮ窅䓴ᾐ⎩❅䚝ᦺㅬȠ⯀䁱噭怡๟搴㠠㐈㻡啬稓倯न⤎壌ࠥᆱฤ䋙ˠੰẨ౧䊔䀠͛᪛㰶;烆➊⌵Ậ㭘挈ᐐ㫆㗃†ೃ槥夁圳⸢ᴊཌྷ❔㤝ᢑ䯀嘢缣㠣簮ᑄ濙㼾㌲Ş䱨,ࠐ៾塶㙘缠嫥媧⬯䳩倩»䅜䌒،஖᩹摬㶜ᐢทୗ䷁⡆䂙愻߹囚ຆ㵷墳₃₨䎬摢獑ု瀸娞㌪暥䲫ᬶ㑨Ѱⱓ⽰巂渹㯨䠿䠽⁸䁴⇘٫ẟ䵌磼ⳓ捡狯䰒⭓䪕⳴㲕㍻ᥕ例ᩄܾ㽹偡孡⻬欧㭝稰䟗姿㐞曑懎ᣂ㌠٠ᴀ盡㑭呠͝岉־爟卿☪㠠ȕ坝突ⲏ樅ㆲ搋丣᪁బ琹懳炇䈢↹䀣ڝᴍ墜⁧⚌ㅃᵚ㎐猹䳀䊧Ꮼ熹ᑖ䤭崁᧓⃤某;Z㗰ʹ沃≦攤䤻䱋⚊ᑀ㨦㍦期碻ᾌ㳧䶹傃ຆ囮䜹孛暞洀姩ĕ来侫ᠮ㳽䩹䳓㦆ˮᖿ娬嚚ᴋᑸ玈㈃䴋ᾟ怀㥙巃㮦䟭ᐁὙ璛椉㊖㌧ᥙ使ᷖ㟬旨⠓ↇ࿯ᶽ❖皖帧娋✑ŲƸǰࠌ搫ぬ䄇ࢫλ籪ຜ᳷禿珚粃乄␡㢼榶栫䰷ϭ筡惘⏯ˡׂ୧偠奲⮊㞔组↓指嵯ᵣ㝑⺐ԟ⧪亍晞乗ẃ兔涮埳毦瑢㮿┧㘤㳰竼䍕䜥祕ᲄ姨ߩ崓㽠彭Ⓥȍ咓䗀筝⍣ⴁ⎖᪣橉ࢢ⾀䯱䁠␉⒱㬪䁋瑨䲼儼Ӕ᪓咏⹞劽℧ᩆⰽᛵ篋感㓪浈㯸㒙⠫圗⚟༭㛋ⰕⰾӞⷛ愇ᤈ⸠෭杴ᵑ㡩峥䭌䱑噌圕壞Ⓘ拼㐷椘ޡӘ宑㗓ϥ堓咩䨭㌏♶瑐ឝۄ綳᫄ᚉ樓坲椖䚝ᠴਗȊ૱㷌ཧ䇤ᷟ䰣㛻洬嬷㩞Γ挷᪘㣒擛咇ዾ౜䯁㲀ㇸ屌Ă竐Ꭻ睃敎ቂ哕熕罯䗶΂䫮枬樜她㾖嶣娚‬✊䓛חᶒ绰㸑ᚢ⸋溔岞Ⓠ伝䛚媬晿▇ᦑ疵䖨]䚶⹟ⅹ㎲ᣅ䛫㊷乲屾泘恗㌃ǟ嶍㈺ⷒ檉㇫㜮溅ᇛ济慽叵凴䶓⬒㖰ކ皥氟呗⑅泹Ч⍌ⲎƏ亁│A௹⁤⶷ᯎ吐瞑倳ǆ㗮戹 溃䣢⦶猤ⷹ〗。㈬略焓繦單漻燳冀❫௲䜬⶷椙㺭䳥矫給ઢᙹ楈䑨ૺ斲䮒᮫֌徑㔪椁瞫棜⾕堺繾⟄猛沴緼娴砐᳥㟇㳎䵚ႛ䴕犍毴懊㾒◄煱刷猏殌㴢揑䡾勩䫌㑷扦善ଉ◍Ⰰ噊ⷁ䇹㟊澅䇋強└穻旸ঁ᎕䈅䏖ߦឤ廍夲憞宽͛㣎琎嗸ᦁ㞛ễ嶼篦ⶊᒹ㿓⮁䵣ᶦき秧竗㕠勳求䮮ᙣ⿻盵㥲睵䵫絶䓴㴽撵埁ᬏ纤䭯ᚩⰳ⸈㍵䓾䦩洚∭煾䁔疀⍮䍓᷄噌癵猌妲氅穦ଷƹ歸᷀涛䨳㘕䭍圸ז墭ㇺ緎⵫瑷唭䛑む㬃旯ͩᝢ⳯法䀗㐡恝泷ക穹⡾炉櫰旣嘫嚫璶岘㯶ʵ灣䄶䗬楽᝖斞䫮燨危ػ䰴為侈б壳ࡇ枭∸⇕碘攚䗭ஂᐠ儸棧倽࣭槵ᤢᙈ盲娮䢦樭斓♷ᕛ僼ɑ᪻䀲෢捈㠔䳒ᲃ㻼羱礓ဠ碍⠧⍒0䜏෿᎜ណ俎ᫎ幦憭捃笋೎⑹Ў掀叉䦹愐ăϥẎ㊰牸䊻╗淮ᱦ㢪焦[䒑塄Ü⃾Ɏ㼢٠㨠堡緣礻␃吥戻⒋ė䂀l⑎㿜ݰ੘睆ጠ熸棠吻曧䷁ᮘ緿ຩ墉๦捭关然⽬⼹י呕䬝䶼䠳঄⾭Ṩ㥔狤౻䝖凁㓾䀡簩戫䑗࠾ᄬ溑ܑʆ梄㦻勠⹬璦姖┻硟偼僑㛃⍙塞܆睸牠᝗䵂㳻⢭玁⡏丂ᬡ㙈亰£㊶湍塻楖沗竻◐⧩㙀ᠮ⯊㚲濴䜻㵄翚䶻䫖⎍ᴣ嗚玊ሢ᧎᭸ၸͯḩ؆柭灨⻗牬䃻ᇑΖ㛵ඩ஌㭮水獅ઈ᫐⧀੡剬哾ᙗ窀䗕添尗㟻䱍寓㵶畍狻ᤡ䶌凢૑宂〶淽嬽㠖溱ᤳ㏶捑䶕埖瀡滾渨亇⡅䀠ᐁ㛂໣徧゠ṭ什幠ᾣ拹㇜简㓯傃⏘皴⿆Ë㘖懭去㿗疍图剴އ㛻ⷝ孻㘮澱᳅㘘歬兛Ზ䒣恤怢䞈㛤⸌㯘瘪㦿ԇ㉮爍粫௦⌎׸緞➙樲涻磴睶溵嫤ل抙䍛ൠ䴍系㹘㮐ᔑ渏捠捥澓怜㵦晭斨⦗䔎ĸƮ濹✒ෝጤ睊㥻孠࿼ጭ査㦗徍⧿緛➒夝ᶰ㮊ၵ⏋嫌ฦ矽䛛゗䴌⇹ᇘ஝仭㫧㰝懓ෑ榯㠨瀄⇃䳡ᎍỺ狐᪉Ủ⧙孎瞅淈䞷㋖睰ƫ姉㰠尨⨣㮗䉇倢⎻朇ྏẹ௢硱翻疖⑀ᣦ漬ޒ⓸ᑊ䡩冣氺˴೾淝䚬㿠縏嗻縥澄ሯ㶨⇡眣沷Ჿㅊ঄竛呀⊡ᕿ娨徜Ɉ維ഐǇ沤䁯㸮濩摛㚗儍惔柒侗戲ᷞ㭐㝲ി峧㫪戠ନ㲖眏叼唃㾛ἁᱪ◎眓濛巋㣎烝哋挗ဢޣ៓┿硇搸掑䛉令䟱ཾ改羛䚗∌䉧䐧⠷ျ㶶㬡⟴昋嫳ᔞ焽䕀㐖ᩮ券悜ជሶᑇ㮗睙ⷉ塂扎炣珛᠖ᭁ忺嗙➓缇嶿箳に瀟彏㐡掙栧禃怽瑤䂔槼甐㸟㮳盖⅀㼯㷶羝暹ᬋ搿ⷻᷚ䞕ᄄ䏂ܥᵜʷ嶀籡檍嬽䔮ⰾY䯛㎍滽Ͽ嬬ဋ༓䝰籠#䖛怯ᓮ㡟ᦳ愐牛⸈݀ ͪ戥䐪␡⠩䁚䂩5˄Ѩฌ杠⶧ὠ㓁䴥槟࠸棯ᑱ篨࿺䲎᧎咁擣潻澧傌灜䬵ङ⇡✬䟥湅它励掭佞ⶁ㨌俹瘣琲ਿḁ⌳৏͔䒿㽶絽摻嬮⊡怣墩␹།䎽倪䆢ḽݷ㗈ર〨嬮䩂Ⴃ䄬ྒྷ㜖渀筿ნ䌧媤ᒲᾩ吠աᾢ汙礯㎇栺緕࣪偰ʉ彷㎁枝炻ख儏䑛䆉䤎ド綳㬹࿵⋒嵔ϑ浃搳௧䜽䔻牝䤟桎⏂㬦䀪ἒɈ篌Ⓝ缳嬮䈡ഥ尋ㄑ弐㶺䞕ฺṴ㧐ࣆ瑍炛⚮ⴼ圤咓吪<む簋悩浢㬈玀ำ瑇Ⴑିᙞߓᤂз⏐䡽࿕̊䘋㟱監偨ᆯ寢䩘䲕ᤝ⻦ᐏ℟ྣ滌㬯㯞掃墧䩚楘⹜悐検眙揬䜥ḋ祆䕘窦畁睇Ⲯຄ牞梖儮燻形䜭㚺㣜㭈爲ᰃ圛䡯䢼㒀抛㨽⼐䁳₮䂽湲̴㷾濱璳ᆯ½兙ҫ礔桝␙䠈ᆺᷯ帯㷱疤㫛搁竣嗻ᥓ䨶戍Ꮝ㮒❹洽媯㜥䁳滧Ⱟ笼⼸ઐ⧫੃ᱴ笲盂ദ㳀璯娄ⴀ㐠繢ၧ㲙䀰੘n愝憭တ捀ࠒ᭰ภ桱熾㹜焨 䡊㏜愉伀˞ˬ窪ݓ抇䠠堢Ⱐ⏔樷䠺㏾灅倕⊡䇀畸စ憓ᯖᥬ⬤㲗紻夁㨓㹆䃹ῳ壀ූ撓桛ঠ⎽㷻ฦ搪䉔僠悷䁰䱔㼂㮔Ꭸ✀仡拠朡漬␳/䑐ą䃨àٯ㶾溈ࢪ睠ᶣ杜焮濵Ь䂍〿⁥Д䋜眠٠ࣀ㿡揣涠䀢㐬䀡偫°℆ਢ㡜砩簓瀇無籬朦ḫȢ昭叛䏀⻨&¢矌ߤ㜠眝⛢㢦瀫ȫ㱟搈᜶兘䇡㹢甎粼ᴀἸ㛢⭇⺖䬳㐲㏴恗乇͙ר盹摰㾇筡ν秾糢ိ前戁䏗习屺䗔8ᤫ挀獡澾㽛纖̖栲஫ᡤ䆘復㷔΁絰Ḩࠡ⯭剧ڕ⌒瑘#ツ⺴ふ᥇㰂ओ憐糠枿愿࠯̕䉒珤၆ǸⲠƜ祘䕤㔰屏ၾ簭⹪㌋婕䯾ఞ㚕滀㦨痆㱓唻㱡瀣奛ڜ䴐एႂ~⹣ῄ㣜㐵摋羕ఱ偢捝‡䄡᧹h垥仪⌶㩳㙹湋䟧䫮瓭歘㚕⢴娖氪枩⾤Ί׌瘈ồ冇䛯祼孝冗洆⁇㏐ý亾ᵔ狡ٙ昣䔇疤炭夡࢖猕焙ඨ圡⼎⌅煉柫尠㽏⤯竜㎯ᎌ簱碅箾⁢弒㶃づ哩漰㭮倢⋙㯝Ⱒ䡒⢘䃦䂺żப礜ዠ㉠支⯁泚怡券ᩔ⮸枢愃ῥ㷬煥敓祷ᓏ福ࠧ檢憏塊፻使ʰֽࡵ潓䃷㋏㥼㍜憖㸫+每垄僜⇝㳍-湨Ƈ柎⃁㛞㚞ⴞ痶Ⰺ柅⾲彃㪌疹援൷目畽ۜ㖙ᔑࣨᡖ堋䃇ạԨ෵緳滛ཏ刌曛⶙ଞ嗩ᯱ堃⿴浓㮺绕恋悇佀呛⟚℀㓮⠡㟄盅⍦㶪籨ᴻ扷₏壾勜暐⬆ⷾ㐌埠湊帅㵦熵態䫗䲎玏旜喜洟෨叹䣕⽹屪㽴༆粻䢛盎哼䤹原└⇧吒ᯂ湫䲌ᙆ牕晈ݗɌ⻾ĺ⢬⌲ਢ毻㭄࿆湀Ж爙瞰۷⨯ᗢ◝嶕圁痲⯄㜪渺ᾆ㹶炭杋竗ᒏ楿◜斔⬗⸂᮰㟘滠⻖㵖缍染䗗⠮图噜亚⮋嗣宾坔䟨涧㠮琭泻侇皎㈾▪㞑༗下ᖠᣦᄣ彑忟㱍懽堠缎䃾ヾ嶕᜞෢㮢瞉⺵崇㥶繌ύ䛗ⴏ叿૙嚗圑ᷡ寜㟢佊深㤌穽構套囏图⧙垟㜝㈃尚㟡㝧廁Ɔ碝昀⛠⾏Ԏ濟ᕕᬕ䬄z࡜亣廈㣜㨝瘠㮓䨏ㇿ㏞殘笟ᷦ㰌ª湳屏㭮盍昋䬗稏⁝⭙ᖙ开巵⯃㞛湫嶖㽖籙摄ᖗ໎畚毜徟⼓礓宯朠ἦ往箎稍換矗爾磼䉦䄠ἔ礐㯖ᵬῧ嵧㪬猵砧甗㦎寽⩃依ȉЊ尅瞹漰㿧㽾疭羧墯櫏䛿矚᎕∈縎ਖ堃仯忈婁笅溻箷牗江͛撟礆䐟᷈䏚Ể涏帄൸ป䷛䈏ⱜ⋿ᤗ2搀޸眨ᄃ并㰁筝樧婗ᠿ禿叟䄓ሓ搐䟜睞ẑ忀緾盲ṧ殗┿扬咘厝⼝⏥篭཈ྚ屡妠ރ懧俇̾俾梜Ꮪ䨋旡❣⁄ㅢ嶼㪨㾳抍系⷏ᘠ盛涐㬚ⷱ殳垺໮屁㣚炆ৈᎯ㫡㱝璞⾛笜为㧯埤䇞峣㰚瑃繛宯࠾珽┨䎖䤨籔᯷垣“㱨穾絃烛僯ಎ⡟䂝礔娃ϸ⟌࿣⻻岻㱆琀ㅐ㦗曏兞保䔙欟䰮灇㮠儮幋㹼稤ⶓ簴䷮搠䤥溟崓䑁珌箅䁯ḉ㮻㭲ᅓ搇敏㽟潛ဠ؅稑W枑 ῶ䈢睖慭䀷᧠ポणখ̕ױ䮿ࢲ⹱㷼᭥璫澫橏㱏᡾磞憕䘟௡௧₨⇝䁜砬㨳秴㲯ξoþ徑΄叼涨侯澜͟㳉泫瀱崀帠;ᛟ寜大䰄㯨栚䇪㹴翺獏䜇燷叏⪃仟欥㬕台ᒖ佯⾒嶔禖㖢樻俷墏罾叙侚ᨑ⸘枪垺带㷣㷵牃熇啷㦾⭜㟛ⴜਐ渕៕ँḿ常䗊耚᫠ᗞẖ⮡ພᾗ䈏㛹柢༷ἇὼ秉箓疒㷯秡ཝ㝙㴔␯㧼㔯俧眿䎉՜簓挓匨挱Ü㬦̙㴝᯸ឨ⿮䅟ẑѥ籅縷冏၏扽熛妑ጆ׮ఌ⿂⾑㸹㥅畻梷渷౏ⓝࣘ匑ผⱊ縐ᜦ䂑淂筌玑湧每㞜㓁䑡⨵䜮巶䟄倚皥㳗㺕碃紝擑姿濼䉠嘢⮟䯣縅䢋幃Ẅᬔ࣋漋垯ᆿ歞Қ嬔⬁㏺߭㝀Ṅ㸤管瞋枛意䰿Ӿ妙㬘✍氈矯⿕䇝㽈糎砋悧囑᧮尡Θ⺔㬍ሺ珒´幒㥦秼猻渇皷便幣㺛㨢丟琚㟮᜸Ó㷆络箻窰₷桾伏Û䌞稐؞࿙寨忠庡㪢熫瘫涏⹎⡼ᮝ㜔渎䟫㟃₸⼨徲缣移攴Џ⶿⿜䞘笞Ḑボ䯺䣙ၨ绡ṡڅ獙曨̸䧜 䧛烻ழẰ⭸⹞桼⤟妙ⲱ昗桄掳弲㱗㢣㷛械㐏׿焼࣐ᨐ⧦㈖⧡㟁乆嶎ӓ繍櫍䦇ા〢盘䬞合⁍➹⼽机㿪绂У秧嘏圾ᵟ碛⬑笒硟➹俆弯㴥羑瘭统ᇏ㺿卝㴦欜娌簍堂架幼㼇㵹琳絏総湞㓟㚛㎗娞䘚௝Ⴤ濟㲿㿡箍怯旯௮勞䄙⺒⌒ᰓ栈᾽ↀ翦繜璻标稇ᑟ垽儘戚ؕ秮࿨⼥思ʩ繍瑧愷磿㋿ᣞ唜圓挚少᠙忔㿨籑硻系紫䬿㛿沞坜爝䄥◲䰍ご⺧㸳㲜罫皻溿刾ႌⴘ炨㐞㰆⟃བ㸴䉹竧㍪ᙗ琠⬾ⱞ翚䑗焍[瀘⠖㿌ə缵絳緯盀㪾ᘎ斞稙㬗栞矬徠濂翋㤫熅捷䉿⵿㍟戛ē䰑姸柀ㄳỢ繅縚礷硧稏࠾ᦜ̚易㘛࿢߹ྯ幪罞繋烥榫祿⢾㿝䇿笟縐ᰗ琀澀纷ᶦ礃穥揄ᐿ⌑㇜ཙ榐䐋埲྾彀彰籮᪁W杗僿≡秝焙纛؟稄濲澄㹋㱁㫍繻榏滟㫾䓞唛⸕䌉䠆瀜᜹ᳩ㼱㢣翗摐⇿橎ໞᨙ䠠ᴁ⑙澽 ๥欥徕耗翘ᆿߟ௟ᛙ簞Ⱓ砗᠈ìὸ依絨㧲޻庯䷏䄟ᴚ唙ᘄᰔ堚佰羶䅔硵緣翯狏㓞㍟㪝␕᨝ထ 侨羯㰺篧缷棟䧏ᵾ幟䶘弚弌毭矱༻ẽ絚籱篹炻䲟䢾橃ὣ粒㨊堙篹柼羠约祂灏秏朰棾涝掟గᴱ߹环僉帡䀕碜磏簷烿ᖞ徿✜ማ焸䟺徼〚缆縻红翏盫䨟⑏䜜⸘ጟ⸙䠅微䣶繛㸫絩潊Ẵྏ䡰ᾣ箟測ሿ编炎Û䃐粂ᴠʋ?ᴁ浠˘綫峛緀ǽ綨㳇㴔粇㷣紇㱛緻崾粷㲰ɷ㱔マ⃞‽½Ì糢峂ැΐ͎᱇崁籉簱籵㸕㶳嵯㴷崓粉粈ʠ䆻籍㴒糀Љ簿峟㳤⢢⅊綟㷊縂㷕渀ˎ縕沨˲淲㲳↬綈琨妤̣̐ᶳ᳡℀o䄪㴙ᵅ䗣ᴄȴ˂峨Γ緉絡崻紋絩緶㷩糷岸Ȼ粫尩峸ɛ籘΍巘ᱝ絨氹崀塴ȷ洎籰Ϥˋ䷝嶄ȼȪ㡾㱨>妾綎紴ʶ尦䵜ά᲎緥䅨ϓ糺㶕㲯㲑屯㵑緜㶏㶒粔Ȣ㷒紂ϗ屬ɮ糬ʖ㷛憊崉㱹糵汯峘ɢⅽn㵏糥ഒ̘峍嵽êɯ嶸↶䂳⁯崂籸ⅸ峍嵉㰵ư㳉籯峠糍屴ʫ㱯屴ɀƪ䆊ɢℲ䀣5ǚ̦̀Ʀ̚Ɂѯ岦ȵø縍ᱯ川k䱯巘ĚȦɔ〣Ŷɮ㸘䳶˴ⅆʖɥೊ⁺Ȧ巘Ϲ紟㴧咆↊粙紷᰺緣㶿精㳇絺締Ǻ紇紳㰯᳅粷続粿ᵷ粅糐粵綐緗簯籆紗糆紡ʆ編綶糈粋㳴粑㳏紻㷶緭紁̱䄿籇糉㸒紽㳒ʬ䆀Ȳ㵝粢汀洢Ϝɹ↜˽岼ȣ籬簢ʗ᳜΢̡ෘĽ浰䈐ʪ㵲ಉ̨ᴉЌ紜緢˂絈ϫ緈ʂЋ糩絏㴬ʲɻ籢㳱ν絹㱘Β᳗ͧ淥籯屝䂈䱯巋àǄ⇾屯崈屮㴆˜䇺ɵᱮʍ嵪泌͎̀糤㇨油̿ᴼɒ˹㶜峒㵊㦭ά℡౴υḉʴͼͳ\"擃Ⅺᴼ㳢ʵ㱂˫糂ɜ㲙̔̏㷤㷍㳄㶬Ή粘緲ɩ工ͮ㳮˧ĕϑʌν嶄Ѝ͈㳭Ͱ̣籥崳ͽ;ᷬ籘↏洜ȥ㵌⇸⃀Ɠ˪㰳籼絡紷᱁緎೜籓粜籺㱝ȯ㲰㵂Ȧ㰫絸⳱粋糒䃀5ᱡℰ䂈ↇѲ籈̈ϔϙ洂絁峻ɂ綋籩粧ʶ㰸ͺΣ̙Џ㵸ȯ屰ν糮粒ͦĘn㸅్䁮㵝⃍崅ɢ₩糍嶏ᶶͺ⃍峨糍峈糍就₪͊Ν㵮͌ɚ‰䅆㱛ᅸ嶽ₑ©Ǘ͎ᴗ̍+ᶁ崍粱㵺⇫䃤惦Ǿข5൰峯ʹ䳑Ⴎ؀Ʋ䇣ý᱈䵴䅲₄§洠籧糊䇎ˤ綎͇緗ᱥ綾Ѐ縇絅紷粸↷綅綯淰糷綞ɗ綵糁㰡Ȩ籕綡˕紶綯絈紶緯糀嶪Ͷ糖紸緈紱ϵɱ˨尮綳᱓㶮紉紫䳷΄嶏䂤紙粺緝䂃⁍汞䇨䉣ǪⅧ౛Ƿ糧⇅恎粑Ό˲㤫ΫН緹㵍ζ∔䋏涅ᵳc簡籗㶧嶶⇏‿Ⅳ絹ɔ˝͙ʝϙϨ΀㲥Йʻ紥θ̷ͬηɳν絽粧ᵵ淾䃊̌帖ʎ洀⇌ネ嵭Ļ沅ɰ¶ᵢ氶έ/κ䴚̃o帅മɢ峊ɖ恮㵾͚͌Ð悰䅚Зᶂ䍥糍岾㲺̖籯嵭ƍ糊Ⱥ䉢⃘䋍峗緯ʀ嵏ɚ䏕˴㴁౎ʠ結䉠緐䌤䊥籺縐䎇紨䍾Ͼ㷾ͨ䍞ɓ㴏᳈䊿᷐綈䍦絫㶗簴涸䊯粈絁ȭ絘䐋㱭粘䐁̘䍭簤䎖綿糴籡℀嶛㵟緮䍀М䉽紸峽糪懌̓淨洌䍌䌝縎粬䋰Ȩ壾䎝൬㱔㈏⁃粞䲥屣崡䉘㱥㰼緖崳絼絧絳絁緋ʏƋ̗㸋ʂʻГ緵㵻ϋ籇ȧˑ網Ȥ㱋緡峋緢粲籑緼䎂͜䈲Ϗ㲜䉣͖㰪粿㶽㵷άₛ糢䍅ɱేೊЇ᷏Ρ㷏ɀ˪䊐絕̀䇺ͪ䉯巊䎶˚䌪෥䎺䴏϶υ䍴戒䋹籮㲯ɯ屸⃀ćĄ゚䌊㤚䉐䐊粦䍮䎐䏇精Ϧ䈳㰷綰粞˞̅絈䋭䎿ᴞɦ絵簸䍑㷶䏆緕簻㱁ϸ䊈糘䌑㵭紩㰱ή䎱̕䏥䂔ℾ嵤䋻綊嵄䈹㷔㱮汉ȏ屩˞䋳͊㣡䍐ͥᲴⅳŉ8䇗Ü䇌䉣岀Ƴ䋉ó䉉S䏽ʎ岓綼䏇ς˩䎙Д˜䌋粬ȷͲϤ䈴㳭̓ɺ嵹䋴↭Ŵ䃵ɼҶ䊊䉐Ĵ粶ɢ‶ජ䐖͒∜㖶䇭慺ᲚϪ䊥䉻䊵᳕˧江淬恵՚ɍ祌ũƳᲄ縍ǩ᳥䋄嵪ʗ䎺䎅䋭粪͖͏ί䏚䉙緮ϔ䐃β㶓䍳䏳䐍ᶩɳμʈ涶ₓ䍗䌓䌏䈣൹ⷐʡ䊻䱡䋸痟䏡䎗㳹͝ə˫䎝ɋ䐝Ђ̣͉縇ˋ䌜䋲Ȣ䉃ΐ㷶ɮ㱴ʨ᷺䌗䊅䍐⊂㱢⃶∁⇡䲍ᵕΘ䆺Ე沕ϴⶃИȭ˝籀氠⌔㴎᳤ͩɄȦ䶈␞䋴₇Ƙ=М͊㧸⍽嵢Ϋ䏹̻ϝʳ嵉䋒嵀≲ʑ䌇Ͱ㴋䍣̉䏣ʐ㵢䌪ЗɌ䐙䊭ᴞε䏀Ǜ䊅Ѐ⁭ʴ∿•攝ೖЅ䉥䎱͚ʀ˗̴紀®Σᱯ嶕₉ⅽ×Ʊ⃍帏ò䎖Пȶ͒䋅η汛汯ⅰ␏ƶ䀢擟屜≔ㄟ渜⏖ʢ⊐⍌͏䉾䉀沘⍭˹岿䍭渊ↂ⋎渂㧛嶣᳓䋸瓈䳛ƥ㲠⊼䍠⋔̀㳼䋷峤␈ʙ΋䌀␋䋣̰␄⍍尥䉮㸌憇պ䌈䉐≤嶗䍺⏃ʰH⋽᳈⎑Е泒⋲≞䊃䉍Ϟ䈦业⎒㵹ⷯX⇯ƻ₟䌄ⰨͲെ⋀ǆ⎢崠⍉ᖠ∻ͫ籼䎤⏀⎈Ȫ∬Ϝ䋉紑䊄㶉䏱Љ䏬ΰ⋴₺䎇䎨⏊̥䐅ᶚ汯市䄱⁼⎜⅀ĺ⌾⎺⌾⏗ȴ˞≚ϯ䊃˂⊚淨洶⎶⏃䌿䌸≼Ȣϒ䵡⊛屢⁴Ϙ¢⁒⌟嶄ȱ⊫䋇嵫䈪⏫䎪⏇Ж⊋䏉䏄≮⍥ϸɖ渒˹䉳浇䉴≔ㄞ㰪䌇䉔ㅥ䎐⎥䉢⅍䈵䉕䋕䓚␘ⷂ␕渁⎦ബ䎦⌃䎶⇙⎍΄̄嵷䵘␓Њ⁴ɥ⋩䴼䉱䋩䋱䐑䊪⋭㱪⌜㳪␑≊⊄⍮⌄⎖㸄㲧䏷ʇ䉑䶯Ϲ䐗䏘嵪ɭ⊹⊬⊹⌭Ǖ⁞⊤屯崁㱺≮㳏ɲ䉾⌖Ϭ⊒䎮́⌜≐\"≌涜⍰䇝⋢⌵䋥嶶̎泠ƺᷘƅ⅏ͣ⏣⍃⋯䉚⌰Õ䋎㶁䊎Φ䌱䆥絾㲭䍚糾ɨ䏉⏓㴚籍䈵緈䌓㴈䌫㲗紸䌽䍡ν䍸䏱㳽䏁ʭ紈縖䐏累䋁Ν䏻㵳⌣䈽絓ä䋊␎䎹緵x嵊淸岤䍨糪̯䉞䈅䎍䌳丟ᴋ㳄嵯籤巍峄䊤4峆ࡤ䉛⋴帒䁔崴䌀綔ㆭ樔嶄䇋⋤絔絰屽䵕ᶀ峘籘䏴絗¯⏠ⷔ縕ʔ䈳ν˅⌦⏡⎃䋩͊㥅⏄䍥⊄̿⏐ƴ䳥⍗㵌 ⏈䳱⊘㱑⊮〉≤⍲紖⏋䌲̮≉䍊⎄⏊⋫屎⏠ⳍ帅确㸂䐏̽∯䉏˺≮㳺䈶Ϧ悯䐟紵䐚ʪˎ䋨⎚䌡⋹氿⎪䌰䆠掳Ђ≁⎿䌠接⎟⋚䳑泬⌓Ƞ挤ⵁᷩ愘⏱␒⏠拑⊵⊑⊀拉䌀掜䈰捕⊰掹䐕⎩[ℍ⊋⇄丅Ϳðı᳖ɂ䌬∮䅶Ɱ㰶භ洔挞⊹⏳䳍岆Ј䁮㳬拔捬揦ȵƘ>⎭≪Ʌ䋭≔ク䄞縁⃌扵ϛ൧䍭Ĺ∖˷ᷜ掜抉⏝⌁ᴜ搇ȁ₹䍨拆ɢ⇒䋕Ì⏢⍇⋍帍⏗䏺⋐≲捎⌹⋉⏙䉙䍩⊎ೠȌ戡䏒尶˼⌁≝⍴㸞⍚⏈抽嶲㴘挂≝嶸挲⋉Ⲋ揬緒䄙㲟崟䏢屺挃絘㱅嶅⍔Τ揠⏑⏀捀投峵∣ɕ⊩⏮⍢䊳ɵɊᴊ䋰x↭5Ä世ɢ⌎≔ㄶൢ扐Ǽ䄃ല掕ℷ洱‶抢捰⋇䌸㷀ƆȤ嶲提提⎡ɲ㳾縞ᰶα㲊̔揼䄕䁕ɱᱵ䐘丛䋅䎼挢 䌧編⍊挹㸕浗á⊸捿⊸⍊㡡掁∧涜䄝౯礂搟⊌䍌℧ᵝ䄎б抅␘≠⌤⋖⊑簦捤抦抖⌸ͦ拀⏦揻粻䉖氢斢ᵪၯ希洿䅉拚೾揶提ǭ碒⁴揂拯䆗ʭ⋉⏠̧䆗Ε᷼挭糒䏦ബ氽⍚䏎揝䋖͙䌊⌙䊪̒拖́淮搅捭Ɔ˅掺䉈揯ɒ䍂搖О拈掾䊡⊹㶁拡ᴶ捂师⏭˦嶬䎱挭拱揦⋧浜䅢䇲⋺揌絅䑓䐍抗㳶⌒⏑拠⌵⎔ˤ掦抩捄抉䉣䋮⏩换䏍ᳶ挽㶆揮↬֜⋁ᳰƤµ⶟␒拴↌N掍掶渊⋹担䉌或ɑ㸖Ȩ掐⋢扽拖Џᱦ̍抢捧䍅掦ϵ䋊ɫ揋戫揝⋼悺ɒ拴⅊䈥䐜㘉ÿ᷒揻捛拗洟淛捉⎖ʨ拍崱ᵌ⏼粙∐∺ЖͿ䉳䏐択拑粉户䐉ƌ戧粘Ε̡扃䐕汽扭挖ᵳ˿⎶⃗揁扻抃ᴱ扣嵧嶿汁䏶⍱䊤⎑揝拇ȩ扄⍄㳄⏵〈⋩抪粕⎯掻䍔戰帖ɨƤ䆧䋴扔抺Ј䁟ᴋ抁抽涺Ჷ䵓挽㲋ȓŵ扔イ䆟᷅掬⋻⏏Ѐዴ∓拪搃⌳⌊米米␝䍀給䉓⋥籆䉭䏅紓⏭䉈䌫⌶䊍䋗絫⍡˶䐗綠峋⋖䎋⎶籝䐈簮䎻⎩㵻⊖約䉛Ô捏Კ挞岣扪糯抾䌏⋏䋙⎯挸挊握捁⏿⎯搄涌䗟巌㳃練汴቞泥㷁䏫ɜ糳簱䍓綁続拠捚㳾屻Κ㳑䉩䉫索粑戵⏩愩䋧͌ኩ絇І㶝挩捄⋼፩挪粊≋崒Ȫ䎈↙A帊⊞↠䆧䏭愰ዂ揷沊掯ο₽M䇕ș峵Ѝƙ㵳Ȗʇך悼⎪扼捳按⊒኎൅䎞揎捐ᐒጇ扅批⏪戳⏷揇㱙浔ᎄᏈ㸊搃浔ጣ᰾䐞Ჱ⋣ᱺᐘ揚捁䊼糫γ継絋̝℅㲁紋͑扖⊌ገ˵㰿掵⊇͵∣戩⍤ᎄ捛糤ቚጕ≷房ʧ緰䊳∦䋧糠簨ቦ䈾˦䉨Ꭽ䎨䍭䉈ጆ䐅簶䏍䊈䐞Јᐍ䉫㲽䉸䍸ዯ緽䌖䏏緩恅扻⋘ቮ䐘ሠ䉈Σ䉥ʕ≶ጷ⊄䌴嵷⏨嶘⍘絗⋙洆࢔尬巚糗惊ሰ͜屶ጊሸ␄ቸ扅≶Ꮂ᱂揘抱搊⃷̡緔᎚ዼ籋͜糴紬ቦጤ捝揉絆ᎇ͋䋦按Ꮺ⋦承揜Ꮥ⍣䉂损揪ᐃ⊊縚䊕䌎㵳␎̐䎨᏾㱾˨቞ˍ䏞ˮᏛ䍇⎎Ᏽ簽䊸ቧ⍖䌋⌇⌘䏸፾ጱɞኘዞጝ䊞ጫಣ䊮簶፪紮㴤綷⌎㱗⌱䅔巴䐓≴嵴䎘₴䊫⌺⣔䌕抈所氩ሿ䋡挙⌗捌⃷Ȫ㤟絞絃緺拂ഝዔ፫ʳ籩ጔᐁ䏩኱䍏挅⏏扩䌝揩䋄房抹ቩ批Ꭳ拿拒ʘƝřጃ⎘Χ糖ጙᐙ紖ዳ⊨ኀ絓⋞㱮Ꮸፐ絈ኡ㵎Ꮕገዦ簸Ꮻ∵ጯ綆精ፑ㱏⊁Ȼ⋾᎘䍞ኻ⏞ᎍ紗Ư⊘峯≞䄤ሱ䎎䈰⊏᳓ቱ性⋸屄尤Ꮯ扄ጃ͙⋔斣፱ይ扙㸗抇Ꮯ⎪䉿ᴧ䀬掑፯掄ЗᏏ⃴Ѓ糁䎩ᎁ䈦ሺ㲋ΦᎱ䍦ዏ掌ᎉጝ͜ጹᎩ揤⋳ዕ⌄戯䋪ጒ䌒᎐ࣞ扂⋷掽ዊ拙≯ሰ䄯ᏽጄ፝ቁ戥≀刯ኛා沃₍ʯፒ≰剹ɫ͏ዣᏏዩኦᎺ㰿ዉፖ≆ዬᏼᐉቩ揿ጆᎿ挭ሹ縄㵄䋘涺⁥䉮㰧扠Ƅ⃍嶎沉⎏䁮㷜؝涓᎕Г᎐᎙縐᎕ጥር䍥籥፨ፋᏥዮፅᏋዎᎫ≶䋫␅ቡθጾᎵᏖ䍛ᐋ⏘䊻⍕ጏ絸粕ጧቛ⋡ዛ⌭ᐈ叵桡Ꮠ䏭ሴ䏁ጄ匣䎍Ꭰɔ䌽ቼ嵈␏≀汅ᅰ叀吊Ᏹሺ揼匉˦混ዺ፲౛抇ጩ፣ኁ䏖ጁ䋋˃ᐏኃጚ捬Ꮴ捤⋿ᎆᎀ⎹ኈ刹䎉㲇ፃϷግ⌟ǀᏋቮ㴀Å䊼␂捿ŃƜ⎨ê劻搄抬扼拗öፈ捕䈤勎̦䐙Ꭻ፤匾Ϥ受⋓⋆䊓⋨䏍ᎋው䐋ቫ⌻ጎፕ簾ኵ፽䎾Ꮅቘጻ⊏籖縘䈬化縝ፏᶶ縓İ䃾ɖ叛⌰揇ቨ搛⍿̶汢剤⡖則㵄፷ኋ喢剨扗᎗挀卌ⅎ卸≽₠ɯ扒ᶤባᏐ叢勅㲏Ᏻ紱䊂剝推劉፨勆ኲ剋䉳፟ዲ卆掊⍻䌾厙䊥捓憰ጸ㱬⏒掫抳挭䌵䋀ቐ掀ኳ⋊䏰ቫዊ䎲ᐁ⃒戱变ȁₑ劙㰾姣揠ƪ䐉⊵ᶻ捉剪䐄拠ƪ䎹⎶̓ıḂ戣Ź剪涶ȵq掀 匎ಙ厁掣⌯Ɋ厗˓ስŔ⎍搟緩勥叅可ò䅺䍜䁆氷扰䵰⍪拻䊊厛籕ᴴ⊉揦籯屭ƶᶶ̅掯ɨ粅剭勵綺ᵥ叭勐ȉ厗ͭ吅吂搀Ƶ搝›勹⊺勝⃀ƂƜú↦ౠΙ搛⋐䍝³㴝区₋碽浺ᷠⲤአЎ䌀ቃ剣剡㵾動䅤糃占ʏ᷆緃㰮ኜ↖᎕ፚ剚糋ቷ緈巣䏊ኋ嘃収刲≾劾厝Ꮶ索厽揆籏ኚነ剂勞刬Ꮓጞ另ሡ刲勀揠掑⎀扲即Ꮱ剣接ඪᎡΏϥ截ᐒ勍崪吆ː捹⏮Ͻ剂厤匧ᏺ匮ቄ厮Ꮣ⍮ᎌ别⌋ᎈᎦ卶䎻ቴ匵ዻᏴ勸቏緵ዝ䎏粛ሿ系∨Ꮌ叚⍼南揆継⏭扦⍊㤱㳎汃⍴ዞ紣᎐ᱟ勾刻剞剳綻参刨厂剬Ꭲ紡匉Ꮖኛ剄挛勡刡፹Ꮉ䏶匒剉ß抾扭叁ዊͰ劚ɍ砪匦愹挝洊勰ኒ扎Ꮁ剦ɟ絖揫拎䐖್̭劚ͪ剮㷃⌚΃⊇削ነᎺ劖ጺ粷右⋫ኮᏚ厳㸓厴䍓㷗収ኅቦ包ᐎፋ⋴卆剛ቾᎁϯ吆厘ኍ粶劰㍖匕嶗È㌷ኾ捫⌛㲎䎏剙␕挚⎟勫刺቏ಸ㈸㶢␇#ǵᲈ䲋叝嵌㏌㌟剡級፩ᐔᎠ㋓紿ᎃᎿቀ㍿ᐏ捈厀㊉糟ጶቿ㱪綠䇝Ŷፏɑ劒⃑割䎮ᴒ判䊛䍋搊勰抗ᱬþ嶂Į掇劃Ї匫Ꮷ糺变㊇綘㉋᏷判㐚劤㌦劗匴劻Ꮄ剖䊯叄㍵፯匄㋘᎔协励Ϗ吘Ꮦ劄抄Ţ㋑ɼ勄Ꮁᎍ砼㎬㏜勸痭砦㌓硟嵌㈥ₐ綌㉥嵆㉉Ʀ縋劼㏣Ꮱ紐叁籠㋻厅崃ቿቀ⎡別ˈ卲吀㏳ኜᎮ㱂㌑印ᐁ勉⊑厌°ቸ㏐ጱጤК㊣Ȇ㎊拜厀刴ሥ⌆㏧䀪㧋ġႆ㍊㢞㋽揈Ჩጻ卞卶㌏᏶㎬ኤ搂刳Ꮸ古⌜㊿戮㊷̻䉓ጩ巚㌕⋐pǹ匇Თϯʉ⁭᷹剹∙匰䃂㊑剂ኮ拮㏸粨㎱劲㍸㏒㌐᎕䉤吒㍱卷匘㏚緄南勈Ꭴ㈴匍䏤㋦卄㉆副籔厄㏛ቕ቏制勺㉀籚㎽糱㍮剷ሬ㋔搡㉾㋱ዾ㉑ጰµ㐄洁洢拰剂法㊗Śቁ䊡緾厔ቶ㍼㐐叼㊨叻匑䏖㌦換卛剦搖㐛匮㏟኶ቄ䉙ቖ汳䴒͝㎺䎮ℒΝ㐋挲㋙䉱劕挺卖ጤ匣劫ኹ㍫ሪ㍹㊪㊚剗别務㏪㉤㈻጗及㏦厊㊥㉯厖䌺㊔句㌴㊿縀催午尭Ꮍ㋽㋪綡፭ዣ㳌卍ᐍኋሯḇčጄ劶䈱፠务扙洕㌾䊦㍵㈺抽匢拎浘↷浟刣ኽ找洧㐈崼㊔Ꮌ㉃ዂ叭㊬ቜ㌂叠㐍㉜䊳ᐁ㍜ጢ㎱㉦崹䉋㉝㌽⏝㎺丝㏶̯㌀ࢼ⏱劊䉖刲㏉㊣㎉㏐ᐉ㊤匹㋘㏃㉹㋚匃㐘㉙㌳㈦勅ቊ㎙㋇⏳㈥㍓㋸䋆勵᎓㌆劝䏕ፅ㊶厫㊦Ⅻ㊱㋬势⊎ʋ㋗≟㈻㋴䌋㐄劼劫励ኁ淧㏩悿勗ᐎ䲐猡ැʔ⌞㎶↨牜匶㋇㎶㍂匦ዶ㉍㍠拁㊷㊁㋀㎷㉜ᐏ扗㋥˘涨㎺渄拿㸘籇䌁≃Ĵ汮㳞⁯Ύ㍂⋻㉗拔旨獐卭抎叾㍌₄独䏶拉ᵜ䅒ƽF浨獌→䂝ô牔珯掗㲭㐟剭㊈玏ኞ剁㈷㋠㍵㷜㊖㎜㎲刱㊽㊱㍘獢䋙㷺䎏䃑㍳Ľ碪Б㐊ᴽ⊩㋱厂㉮㶙卦㏾泙ቄ狮刵㊋咔牓䏴爪㵜創㎿吙⏔獴狀Ƃ猡䇞㊌$峔琊⁳捇㋏ኻ勡㏬琈牫䌸珌獸玁㍪≡剟ሢ㈧劰⍢䐄拈㏾ʒ剏㊋扱单剠ǥ↲䏤牠剂牽ᐕ涒珛㌲狝ኒ獒猡පᲕ㋂෦狐厬珇㍭㍃ጇ㍉ሸ珉Ꮝ㊌玍㐀掳Ꮚ玮⎊玮㌮↭Ȅ揀慏㊱叏㋍岆怱∖έħᳬM⏢琅㌚狔擆猐牍搊₲ᵹⲙ㶾剏೾獢厭㎆獬珞剉ጨ劶琞剶珪牸犁㍡劊狫㍗㎰换䍽䵁⁸叉⋢犚玎狠勔敞琂獗ኾ猰þ珬緻硫䷒猰Ģጞ紒牡㌠㌪琞獠㍪犱絶琑挍㋡獖獻絁玼珼䶯㏤Ǎ〉౹爣ù犎玚㏮匀天獽崾牿剬䎑玝峃䉱ᐑ猡䉱Ꮖ状㎐勭㌈琇㍍㍖㋜㉡玖㈮␜㋖猹珲厊嶕⊓዁勤獎㎨㎹匁≮掇䉉剣㋽勣㏸㎄䏓匿㍓劘㎃㉅綪㏿㌤㐆䎳㊙㐈䌙㊸䉓㏡˓㊠爺㍥㐄㋠琛ጶ县糀琞኱㊕獐爾㉎勥玹紦琐犆涃猾䋦汉)ቅ獳犑Ꮕ狈玅理琅猶牪玶珁㋨卡狨叡牕犼狕獮緽㐊猽⍙揩⊹⊑劭玢≭獎⎉⎠叨⌏㉃㎒㋃㌍犃㉿㌽球㉪㐋㍽狟㉳㎗労剄㍴匥㌠犄㏆勯劺㐓㏠猘ጬ叡Ꭼ卑浬剙ዃ猭̓䊟ᵓ猥犲猳玗狪簪㤕秾狂൯琌紲䈌䳒汃恬Ȁ⇩䲥⳧䲋玉䂫浠ů牊೺䃅ᧇౠᱡ⁃ഔ㌗汱猥桏犥獌Ⅿ珞㊇ඃ೯牏汀ੴ䵐涙p䆄䃏狠猹ℏ狷䶂䁧搀䐘Ɉ䳋汴䴿猥೘淮䵜㈎㏗獴䴐௴䶎劒犀௙㳖峥洽搆⊷㴈௻䳐઀0䋨䲰䎸௜䀰ਗ਼䃐洱䰲Ⅸை⍴䲇Ø੠લ⎸૙ᱢ向獰䃎君嘀ગ䄤‱丂℘̏匚㌥梄ఛ䀯猰TଡൠF獲ഔ૎᷉ᒿ玥൶Ყâᵨ泀峢䴬૔ୠ*㣴∔୅䐼ெ獲䄙Ⅺ↲䃛МᲗ䂂䆵涥ⱋ崘浶ᶇ䴸ᷨƻญ瑮痌痻疣哈බⳔ兺恰ⷺ沒֏⅂浱ච峦ⴠ涙䔤ୈ下ᱤⱢ୑狴∌਼఑狤⣞獄℧䅁⇐\\௽㳭%ⵤ$㸇x∂ᶻ‿爱䲘瓩尢ଖ沢ਬᳲ⃤⡟犄෢ୋ琱䒟攡ⶂ୿戂௜洲କ憲୛ᇫ擙瓗猴䷒ஈ䷨Ƽ૔૤⠪㠠h倫ዥᬪ┫⸫攫㪍ḫ⸌䭬罁甪瀡ഫ䭡羡热岕䏴❒粌枣侭㣬ඬ‡ᬪ紪唬嶵惐ᳵ㥌ㆠ᱁禡㠍䀅⦤ᑁ࿱欫撨㤤ࡌ羠毵ᴬℽ㌫◌ᤫኒ䔙⦼㤪㬪戫ࠡᬪ՘ ɻԤⰸ䗛օ؎Ր§׵ק׸Ç؇׭ի☤ר曗ԣ憵ұ/䚯ל瀸䗫伉؟礬乧㘨䕫׸䗨䔸䔥ᲨČ䜘秜䘍曜楛⃞ɞׁↀ?䀢⼘⚍慔䗷⛞תֹՙၽᦩ湫Ԣ䖸礢䕜䗊䘜䗊䘝橢䗨偫⛢䜂䖲䗴䕧䂱đ儢䙊ؚᦴ嚪䘒湊䗺䕺ל䖙䛌嚈Ğ眘秮䘍曢䙞⃝㚈春煙ჹ拀⇆䔨৕႞䖻䈛㚒䔩ს֎䖖璾䖪䛓棪䙷࣮䙰磆糎䚟ऎ䀱䀲曏曯硟ࢾ䘁槚粦䚷偍〺̒¬ᚏ䨱Dډო瓚䃄您䑦䂶粆䀲r☲朋᛹曑T䂼ᚤᚕㄖẨ⁑ຑ狅䘎䘭᢮䜀Рႜ牛 穪⡕䗃༕䕾⚭䗑ॏ偍䖍䘘ᘽ䗈⁄B焳嬞ʝ䗄䱌䕷滈๮皓㚁⚎䖸禎䖕曃⚊৿槍曖㊸㛃满䂋慈♣傾⁡۩%丫⚆ć⃂䖘Տ䖃䃂䗢䙃䁩働㚄恷ᄔ䘓晋䪓ֹշ䖛䖢瓕曖㉺ְ■䛳ʮԤⲐ☝櫢䜔傀䉷⚔䖎ᤞ䘗䙽ԤԶ䔠ך癈㙼⥫֨╺׌䋌圌\"Ę礴☎䗚扈▎粈▯䘸╁䕸◎亶䕧㘤▘ၙ״▸秴┾ǅघ祤炢亵䚺r䂕⛚扣癌☋盿ဳÇ⁬╾⃒䗽ַ䀻凒䲝盯惞ჲ☝ԫ⫇㪱ח竱։婞䒀䗌ɤ炚糦粽䃹′Đ_ု恷盗凨稘╞ႁ⚢▸禢☀ס䁈ᨐ┹眖⚮㹢╛၂▂▔䬞䗇‶֡㙰.▢琪䇾▸礱╈ᤥ᳐租优禑┦㧐䙪ׂ╼㛱䖵x暜㘿䇆䗏祈纒恱䖥䃷لᛑ䕮䛯碩ᡩ䖿偍ド䔷䁏曻沌㡹䖥╙䘅粙䕓碥䗺ポ䖅䖞䀵䖋⃯砳䗻恳䕻ㅏ偭䖓䕞曍䘍䗑½䕋䕝䕬娻䖻婨梑䖵⃣䗵媵䕐ᢝ▕䔭䗣┲ē䘃△◽䕃䇩⫓▙暹Ղ䂁┬悩▴Ԫ㨕ᄇ┻՚☬Ԭ䇻װ♽ै溛ׅၕב⃝↠₾㊞䄋֥⃏؈أָۏɵ剃؍ゑԭ䀲)׆籩Ԧ久⹓؊䓄怯⚈Մ㢔♼㺁♨䕺՟╬⛌噟◗◇䗃夣♘敦♯╭乏╯惂䔿◡ָ旁ֺ╰櫺▋テ剀昆炀旡䀰攳հ敳Ր敕亐斒␨攫♨攱夃傥⃴₈攷▊妤斠䚈䗘敿樘斵Ჲ敤攰懯◘䖄斊ᘴ斪▾䁴斟▜竒ل⫣ԧᢺ㣬敏傰斷僰敠乼斈䜐旞㺜敛䂍䀢日l☼䗂攭㆒攲旱☾◒旎昝檪斎ת斢嚺憿▸䜊旟◒䲬晳媳抔斵勚斌㤚斃؀敦敘壳؆敜斶斶⛶旨昁✖旊⚼䕺ֲ敢旌嘠&ৈ㑥ৈ㴅䱥ǆ̅⌅ጅ䂞婎筆Ᾱ篖删情䶮♮㈠猅挅䞅㙚ᜅጅʼ窠㌠㌠磖嶰甩Ɍ漅弅戰⽆␠፰ࡖ∅椮摥䨅⼅੦眊缅㏥䈅㨅噉刅搠憅ᬊ牦⨅ⴥ丅娅撠ᒑ慀⠠䟥稅尰䘥★㸅彀Ѕ␅ᘅ䇅㵠瘅㡌牦琅淠䰅⸅懙䐠ࠅ縅佀䟥帅ⷎఠ␅偦؅ᦅ新ࠅ Ⰵۆ㘅ਅ咠撠ဵ᠅⨥㠅䠵栵帅䱨䀅㇆5吅ǆࠅ␵≠〵怠㰅㒼వᭈⰅ㤖௦簵咨々噶వ彦悮倅㼅ᐅ篅㐅䭁⨵䐅ⰵ嘅ᰵ࠵撠ص罦䈵⥖清䠵ีഁ㈵Ⴐ武ᨵȅ琵ユ昵ᰅ津ŀਅㄵ䇖清ㄵʼՠ沠仠亰ఠ椰㙉者娵䝡ǆ䔵攵愠㔵焵㈰瀵綖ᴵ厐㴵ᤰᠵ䯅䐠ጵᔵ紵Ե⌠⺰ࡌڱ㠠紵搅ᄵ䪼ՠ笵砠䜵㞱朵猵ህव嘵挵伵㠠漵ᑆ᜵墮㽮⢦༵ܵ伖ἵ嬵噶梵砠᜵വ㜵新䒵張㙉氅䌵䂵ⵒ璵炵∵⢵悵碵Ⴐᛥ愵䘅ǆ劵缵䌵歆ⵒ䪵ࢵԙ䐠劵ʼ䒠㊵䀵䬰ᚵ⪵འ᪵ᬊີ窵䲙ᚵʼ燅嚵㐵䪼↵亵㟅ࡖㆵ㺵摥↵䆵憵㨵ǆ碠̵འ入ⵒ▵夵堅▵ʼ哀ᝥᐵ䴵⸱新ᶵ斵㈅⤵綖⎵ඵ堵⎵懆玵ᒵ犵䪼ᤠ玵ⲵའ爅綖޵幀ଵ㕹㞵ᕰ䃮㐠禵ⴵ䔩掵⢀ՠਠ殰⪠充㨠⪠䴠⪠㴰⥠䘠⥠梀低徵வ䬵刎䁦㢠⼮墠繠Ἦ圵㮵新瑵䒠䱵汵➵㚰昅⌠≠⚠≠ ᅂ ㍻ₕ䪰䁂‹ὂ⁬䁂†Iᅀᶧᅀㄒ䠠Ơᅀ∧ⷀঠᅀ⥀ᅀ ⊱ၒ偍倱ᖏ╽‱ဠ:䢰ਹ䢰ޭ徭䢰౰Ṧۚ張サ␅⇌⭵⬵〱坻䊧圅ⷅ㼲┧䊧墵㧴౽Ẕ㓘ფࢰຍ忽䎁ᇔᔐࢰዊ␠୫䟤ጃ䕩剱啫困ఄᯘᅙ䵌ᮽ䬥◹䤷䆒㛰Ⴠ⟄Ӛ⳵₫宥㘙ヵ㳦⌢⮐ኰᧃ䚐ѫ壵⒅㦄।Ũᥕ⋬ẔⰥⵤඵ㼐ࢰṀภẔ㷤ᱸᕀё㞵⅔ᶵ⎼㛰ඵ㬐ࢰᕀᒎ⩵㻩䢰ӠҺᝀỰፅ㊵♐͵⸫୕⪰Օ㺔⃅⡊⥕㢕㟻岕ⴐ㵕ↅ㹘⪕⚱⋵⃕㼐ᙥᢁ䓕②▕⢰᳕㳈␠ዕ⚴ߤᷤᢁ䇕㌪⇕㐃困᧕⥄
... [47179 more characters cut, run the example to see the whole response]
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
{"type":"response-file-analysis","format":"json","id":"1","results":{"parse":{"files":[{"parsed":"[1,1,1,6,7,0,\"expr\",false,\"x <- 1\"],[1,1,1,1,1,3,\"SYMBOL\",true,\"x\"],[1,1,1,1,3,7,\"expr\",false,\"x\"],[1,3,1,4,2,7,\"LEFT_ASSIGN\",true,\"<-\"],[1,6,1,6,4,5,\"NUM_CONST\",true,\"1\"],[1,6,1,6,5,7,\"expr\",false,\"1\"],[2,1,2,5,16,0,\"expr\",false,\"x + 1\"],[2,1,2,1,10,12,\"SYMBOL\",true,\"x\"],[2,1,2,1,12,16,\"expr\",false,\"x\"],[2,3,2,3,11,16,\"'+'\",true,\"+\"],[2,5,2,5,13,14,\"NUM_CONST\",true,\"1\"],[2,5,2,5,14,16,\"expr\",false,\"1\"]","filePath":"/tmp/tmp-2461040-Gf28op9IKKbh-.R"}],".meta":{}},"normalize":{"ast":{"type":"RProject","files":[{"root":{"type":"RExpressionList","children":[{"type":"RBinaryOp","location":[1,3,1,4],"lhs":{"type":"RSymbol","location":[1,1,1,1],"content":"x","lexeme":"x","info":{"fullRange":[1,1,1,1],"adToks":[],"id":0,"parent":2,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-2461040-Gf28op9IKKbh-.R"}},"rhs":{"location":[1,6,1,6],"lexeme":"1","info":{"fullRange":[1,6,1,6],"adToks":[],"id":1,"parent":2,"role":"bin-r","index":1,"nest":0,"file":"/tmp/tmp-2461040-Gf28op9IKKbh-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,1,1,6],"adToks":[],"id":2,"parent":6,"nest":0,"file":"/tmp/tmp-2461040-Gf28op9IKKbh-.R","index":0,"role":"el-c"}},{"type":"RBinaryOp","location":[2,3,2,3],"lhs":{"type":"RSymbol","location":[2,1,2,1],"content":"x","lexeme":"x","info":{"fullRange":[2,1,2,1],"adToks":[],"id":3,"parent":5,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-2461040-Gf28op9IKKbh-.R"}},"rhs":{"location":[2,5,2,5],"lexeme":"1","info":{"fullRange":[2,5,2,5],"adToks":[],"id":4,"parent":5,"role":"bin-r","index":1,"nest":0,"file":"/tmp/tmp-2461040-Gf28op9IKKbh-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"operator":"+","lexeme":"+","info":{"fullRange":[2,1,2,5],"adToks":[],"id":5,"parent":6,"nest":0,"file":"/tmp/tmp-2461040-Gf28op9IKKbh-.R","index":1,"role":"el-c"}}],"info":{"adToks":[],"id":6,"nest":0,"file":"/tmp/tmp-2461040-Gf28op9IKKbh-.R","role":"root","index":0}},"filePath":"/tmp/tmp-2461040-Gf28op9IKKbh-.R"}],"info":{"id":7}},".meta":{}},"dataflow":{"unknownReferences":[],"in":[{"nodeId":2,"name":"<-","type":2},{"nodeId":5,"name":"+","type":2}],"out":[{"nodeId":0,"name":"x","type":4,"definedAt":2,"value":[1]}],"environment":{"level":0,"current":{"id":2138,"parent":"<BuiltInEnvironment>","memory":[["x",[{"nodeId":0,"name":"x","type":4,"definedAt":2,"value":[1]}]],["#sink:output",[{"nodeId":5,"name":"#sink:output","type":4,"definedAt":5,"cds":[]}]]],"globalEnv":true}},"graph":{"rootVertices":[1,0,2,3,4,5],"vertexInformation":[[1,{"tag":"value","id":1}],[0,{"tag":"vdef","id":0,"source":[1]}],[2,{"tag":"fcall","id":2,"name":"<-","onlyBuiltin":true,"args":[{"nodeId":0,"type":32},{"nodeId":1,"type":32}],"origin":["builtin:assign"]}],[3,{"tag":"use","id":3}],[4,{"tag":"value","id":4}],[5,{"tag":"fcall","id":5,"name":"+","onlyBuiltin":true,"args":[{"nodeId":3,"type":32},{"nodeId":4,"type":32}],"origin":["builtin:d"]}]],"edgeInformation":[[2,[[1,{"types":65}],[0,{"types":72}],["built-in:<-",{"types":5}],[3,{"types":4096}]]],[1,[[0,{"types":4096}]]],[0,[[2,{"types":4098}],[1,{"types":2}]]],[5,[[3,{"types":65}],[4,{"types":65}],["built-in:+",{"types":5}]]],[3,[[0,{"types":1}],[4,{"types":4096}]]],[4,[[5,{"types":4096}]]]],"_unknownSideEffects":[],"_ambientAccess":[[5,{"reads":["#options","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}]]},"entryPoint":2,"cfgEntry":1,"exitPoints":[{"type":0,"nodeId":5}],"hooks":[],".meta":{}}}}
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
{"type":"response-slice","id":"2","results":{"slice":{"timesHitThreshold":0,"result":[3,0,2,1],"slicedFor":[3,3],"freeNames":[],".meta":{}},"reconstruct":{"code":"x <- 1\nx","files":[{"path":"/tmp/tmp-2461040-Gf28op9IKKbh-.R","code":"x <- 1\nx"}],"linesWithAutoSelected":0,".meta":{}}}}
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
{"type":"response-file-analysis","format":"json","id":"1","results":{"parse":{"files":[{"parsed":"[1,1,1,15,10,0,\"expr\",false,\"library(ggplot)\"],[1,1,1,7,1,3,\"SYMBOL_FUNCTION_CALL\",true,\"library\"],[1,1,1,7,3,10,\"expr\",false,\"library\"],[1,8,1,8,2,10,\"'('\",true,\"(\"],[1,9,1,14,4,6,\"SYMBOL\",true,\"ggplot\"],[1,9,1,14,6,10,\"expr\",false,\"ggplot\"],[1,15,1,15,5,10,\"')'\",true,\")\"],[2,1,2,14,23,0,\"expr\",false,\"library(dplyr)\"],[2,1,2,7,14,16,\"SYMBOL_FUNCTION_CALL\",true,\"library\"],[2,1,2,7,16,23,\"expr\",false,\"library\"],[2,8,2,8,15,23,\"'('\",true,\"(\"],[2,9,2,13,17,19,\"SYMBOL\",true,\"dplyr\"],[2,9,2,13,19,23,\"expr\",false,\"dplyr\"],[2,14,2,14,18,23,\"')'\",true,\")\"],[3,1,3,14,36,0,\"expr\",false,\"library(readr)\"],[3,1,3,7,27,29,\"SYMBOL_FUNCTION_CALL\",true,\"library\"],[3,1,3,7,29,36,\"expr\",false,\"library\"],[3,8,3,8,28,36,\"'('\",true,\"(\"],[3,9,3,13,30,32,\"SYMBOL\",true,\"readr\"],[3,9,3,13,32,36,\"expr\",false,\"readr\"],[3,14,3,14,31,36,\"')'\",true,\")\"],[5,1,5,25,42,-59,\"COMMENT\",true,\"# read data with read_csv\"],[6,1,6,28,59,0,\"expr\",false,\"data <- read_csv('data.csv')\"],[6,1,6,4,45,47,\"SYMBOL\",true,\"data\"],[6,1,6,4,47,59,\"expr\",false,\"data\"],[6,6,6,7,46,59,\"LEFT_ASSIGN\",true,\"<-\"],[6,9,6,28,57,59,\"expr\",false,\"read_csv('data.csv')\"],[6,9,6,16,48,50,\"SYMBOL_FUNCTION_CALL\",true,\"read_csv\"],[6,9,6,16,50,57,\"expr\",false,\"read_csv\"],[6,17,6,17,49,57,\"'('\",true,\"(\"],[6,18,6,27,51,53,\"STR_CONST\",true,\"'data.csv'\"],[6,18,6,27,53,57,\"expr\",false,\"'data.csv'\"],[6,28,6,28,52,57,\"')'\",true,\")\"],[7,1,7,30,76,0,\"expr\",false,\"data2 <- read_csv('data2.csv')\"],[7,1,7,5,62,64,\"SYMBOL\",true,\"data2\"],[7,1,7,5,64,76,\"expr\",false,\"data2\"],[7,7,7,8,63,76,\"LEFT_ASSIGN\",true,\"<-\"],[7,10,7,30,74,76,\"expr\",false,\"read_csv('data2.csv')\"],[7,10,7,17,65,67,\"SYMBOL_FUNCTION_CALL\",true,\"read_csv\"],[7,10,7,17,67,74,\"expr\",false,\"read_csv\"],[7,18,7,18,66,74,\"'('\",true,\"(\"],[7,19,7,29,68,70,\"STR_CONST\",true,\"'data2.csv'\"],[7,19,7,29,70,74,\"expr\",false,\"'data2.csv'\"],[7,30,7,30,69,74,\"')'\",true,\")\"],[9,1,9,17,98,0,\"expr\",false,\"m <- mean(data$x)\"],[9,1,9,1,81,83,\"SYMBOL\",true,\"m\"],[9,1,9,1,83,98,\"expr\",false,\"m\"],[9,3,9,4,82,98,\"LEFT_ASSIGN\",true,\"<-\"],[9,6,9,17,96,98,\"expr\",false,\"mean(data$x)\"],[9,6,9,9,84,86,\"SYMBOL_FUNCTION_CALL\",true,\"mean\"],[9,6,9,9,86,96,\"expr\",false,\"mean\"],[9,10,9,10,85,96,\"'('\",true,\"(\"],[9,11,9,16,91,96,\"expr\",false,\"data$x\"],[9,11,9,14,87,89,\"SYMBOL\",true,\"data\"],[9,11,9,14,89,91,\"expr\",false,\"data\"],[9,15,9,15,88,91,\"'$'\",true,\"$\"],[9,16,9,16,90,91,\"SYMBOL\",true,\"x\"],[9,17,9,17,92,96,\"')'\",true,\")\"],[10,1,10,8,110,0,\"expr\",false,\"print(m)\"],[10,1,10,5,101,103,\"SYMBOL_FUNCTION_CALL\",true,\"print\"],[10,1,10,5,103,110,\"expr\",false,\"print\"],[10,6,10,6,102,110,\"'('\",true,\"(\"],[10,7,10,7,104,106,\"SYMBOL\",true,\"m\"],[10,7,10,7,106,110,\"expr\",false,\"m\"],[10,8,10,8,105,110,\"')'\",true,\")\"],[12,1,14,20,158,0,\"expr\",false,\"data %>%\\n\\tggplot(aes(x = x, y = y)) +\\n\\tgeom_point()\"],[12,1,13,33,149,158,\"expr\",false,\"data %>%\\n\\tggplot(aes(x = x, y = y))\"],[12,1,12,4,116,118,\"SYMBOL\",true,\"data\"],[12,1,12,4,118,149,\"expr\",false,\"data\"],[12,6,12,8,117,149,\"SPECIAL\",true,\"%>%\"],[13,9,13,33,147,149,\"expr\",false,\"ggplot(aes(x = x, y = y))\"],[13,9,13,14,120,122,\"SYMBOL_FUNCTION_CALL\",true,\"ggplot\"],[13,9,13,14,122,147,\"expr\",false,\"ggplot\"],[13,15,13,15,121,147,\"'('\",true,\"(\"],[13,16,13,32,142,147,\"expr\",false,\"aes(x = x, y = y)\"],[13,16,13,18,123,125,\"SYMBOL_FUNCTION_CALL\",true,\"aes\"],[13,16,13,18,125,142,\"expr\",false,\"aes\"],[13,19,13,19,124,142,\"'('\",true,\"(\"],[13,20,13,20,126,142,\"SYMBOL_SUB\",true,\"x\"],[13,22,13,22,127,142,\"EQ_SUB\",true,\"=\"],[13,24,13,24,128,130,\"SYMBOL\",true,\"x\"],[13,24,13,24,130,142,\"expr\",false,\"x\"],[13,25,13,25,129,142,\"','\",true,\",\"],[13,27,13,27,134,142,\"SYMBOL_SUB\",true,\"y\"],[13,29,13,29,135,142,\"EQ_SUB\",true,\"=\"],[13,31,13,31,136,138,\"SYMBOL\",true,\"y\"],[13,31,13,31,138,142,\"expr\",false,\"y\"],[13,32,13,32,137,142,\"')'\",true,\")\"],[13,33,13,33,143,147,\"')'\",true,\")\"],[13,35,13,35,148,158,\"'+'\",true,\"+\"],[14,9,14,20,156,158,\"expr\",false,\"geom_point()\"],[14,9,14,18,151,153,\"SYMBOL_FUNCTION_CALL\",true,\"geom_point\"],[14,9,14,18,153,156,\"expr\",false,\"geom_point\"],[14,19,14,19,152,156,\"'('\",true,\"(\"],[14,20,14,20,154,156,\"')'\",true,\")\"],[16,1,16,22,184,0,\"expr\",false,\"plot(data2$x, data2$y)\"],[16,1,16,4,163,165,\"SYMBOL_FUNCTION_CALL\",true,\"plot\"],[16,1,16,4,165,184,\"expr\",false,\"plot\"],[16,5,16,5,164,184,\"'('\",true,\"(\"],[16,6,16,12,170,184,\"expr\",false,\"data2$x\"],[16,6,16,10,166,168,\"SYMBOL\",true,\"data2\"],[16,6,16,10,168,170,\"expr\",false,\"data2\"],[16,11,16,11,167,170,\"'$'\",true,\"$\"],[16,12,16,12,169,170,\"SYMBOL\",true,\"x\"],[16,13,16,13,171,184,\"','\",true,\",\"],[16,15,16,21,179,184,\"expr\",false,\"data2$y\"],[16,15,16,19,175,177,\"SYMBOL\",true,\"data2\"],[16,15,16,19,177,179,\"expr\",false,\"data2\"],[16,20,16,20,176,179,\"'$'\",true,\"$\"],[16,21,16,21,178,179,\"SYMBOL\",true,\"y\"],[16,22,16,22,180,184,\"')'\",true,\")\"],[17,1,17,24,209,0,\"expr\",false,\"points(data2$x, data2$y)\"],[17,1,17,6,188,190,\"SYMBOL_FUNCTION_CALL\",true,\"points\"],[17,1,17,6,190,209,\"expr\",false,\"points\"],[17,7,17,7,189,209,\"'('\",true,\"(\"],[17,8,17,14,195,209,\"expr\",false,\"data2$x\"],[17,8,17,12,191,193,\"SYMBOL\",true,\"data2\"],[17,8,17,12,193,195,\"expr\",false,\"data2\"],[17,13,17,13,192,195,\"'$'\",true,\"$\"],[17,14,17,14,194,195,\"SYMBOL\",true,\"x\"],[17,15,17,15,196,209,\"','\",true,\",\"],[17,17,17,23,204,209,\"expr\",false,\"data2$y\"],[17,17,17,21,200,202,\"SYMBOL\",true,\"data2\"],[17,17,17,21,202,204,\"expr\",false,\"data2\"],[17,22,17,22,201,204,\"'$'\",true,\"$\"],[17,23,17,23,203,204,\"SYMBOL\",true,\"y\"],[17,24,17,24,205,209,\"')'\",true,\")\"],[19,1,19,20,235,0,\"expr\",false,\"print(mean(data2$k))\"],[19,1,19,5,215,217,\"SYMBOL_FUNCTION_CALL\",true,\"print\"],[19,1,19,5,217,235,\"expr\",false,\"print\"],[19,6,19,6,216,235,\"'('\",true,\"(\"],[19,7,19,19,230,235,\"expr\",false,\"mean(data2$k)\"],[19,7,19,10,218,220,\"SYMBOL_FUNCTION_CALL\",true,\"mean\"],[19,7,19,10,220,230,\"expr\",false,\"mean\"],[19,11,19,11,219,230,\"'('\",true,\"(\"],[19,12,19,18,225,230,\"expr\",false,\"data2$k\"],[19,12,19,16,221,223,\"SYMBOL\",true,\"data2\"],[19,12,19,16,223,225,\"expr\",false,\"data2\"],[19,17,19,17,222,225,\"'$'\",true,\"$\"],[19,18,19,18,224,225,\"SYMBOL\",true,\"k\"],[19,19,19,19,226,230,\"')'\",true,\")\"],[19,20,19,20,231,235,\"')'\",true,\")\"]","filePath":"/tmp/tmp-2461040-65MgOOyIebZ2-.R"}],".meta":{}},"normalize":{"ast":{"type":"RProject","files":[{"root":{"type":"RExpressionList","children":[{"type":"RFunctionCall","named":true,"location":[1,1,1,7],"lexeme":"library","functionName":{"type":"RSymbol","location":[1,1,1,7],"content":"library","lexeme":"library","info":{"fullRange":[1,1,1,15],"adToks":[],"id":0,"parent":3,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-2461040-65MgOOyIebZ2-.R"}},"arguments":[{"type":"RArgument","location":[1,9,1,14],"lexeme":"ggplot","value":{"type":"RSymbol","location":[1,9,1,14],"content":"ggplot","lexeme":"ggplot","info":{"fullRange":[1,9,1,14],"adToks":[],"id":1,"parent":2,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-2461040-65MgOOyIebZ2-.R"}},"info":{"fullRange":[1,9,1,14],"adToks":[],"id":2,"parent":3,"nest":0,"file":"/tmp/tmp-2461040-65MgOOyIebZ2-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[1,1,1,15],"adToks":[],"id":3,"parent":90,"nest":0,"file":"/tmp/tmp-2461040-65MgOOyIebZ2-.R","index":0,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[2,1,2,7],"lexeme":"library","functionName":{"type":"RSymbol","location":[2,1,2,7],"content":"library","lexeme":"library","info":{"fullRange":[2,1,2,14],"adToks":[],"id":4,"parent":7,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-2461040-65MgOOyIebZ2-.R"}},"arguments":[{"type":"RArgument","location":[2,9,2,13],"lexeme":"dplyr","value":{"type":"RSymbol","location":[2,9,2,13],"content":"dplyr","lexeme":"dplyr","info":{"fullRange":[2,9,2,13],"adToks":[],"id":5,"parent":6,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-2461040-65MgOOyIebZ2-.R"}},"info":{"fullRange":[2,9,2,13],"adToks":[],"id":6,"parent":7,"nest":0,"file":"/tmp/tmp-2461040-65MgOOyIebZ2-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[2,1,2,14],"adToks":[],"id":7,"parent":90,"nest":0,"file":"/tmp/tmp-2461040-65MgOOyIebZ2-.R","index":1,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[3,1,3,7],"lexeme":"library","functionName":{"type":"RSymbol","location":[3,1,3,7],"content":"library","lexeme":"library","info":{"fullRange":[3,1,3,14],"adToks":[],"id":8,"parent":11,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-2461040-65MgOOyIebZ2-.R"}},"arguments":[{"type":"RArgument","location":[3,9,3,13],"lexeme":"readr","value":{"type":"RSymbol","location":[3,9,3,13],"content":"readr","lexeme":"readr","info":{"fullRange":[3,9,3,13],"adToks":[],"id":9,"parent":10,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-2461040-65MgOOyIebZ2-.R"}},"info":{"fullRange":[3,9,3,13],"adToks":[],"id":10,"parent":11,"nest":0,"file":"/tmp/tmp-2461040-65MgOOyIebZ2-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[3,1,3,14],"adToks":[],"id":11,"parent":90,"nest":0,"file":"/tmp/tmp-2461040-65MgOOyIebZ2-.R","index":2,"role":"el-c"}},{"type":"RBinaryOp","location":[6,6,6,7],"lhs":{"type":"RSymbol","location":[6,1,6,4],"content":"data","lexeme":"data","info":{"fullRange":[6,1,6,4],"adToks":[],"id":12,"parent":17,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-2461040-65MgOOyIebZ2-.R"}},"rhs":{"type":"RFunctionCall","named":true,"location":[6,9,6,16],"lexeme":"read_csv","functionName":{"type":"RSymbol","location":[6,9,6,16],"content":"read_csv","lexeme":"read_csv","info":{"fullRange":[6,9,6,28],"adToks":[],"id":13,"parent":16,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-2461040-65MgOOyIebZ2-.R"}},"arguments":[{"type":"RArgument","location":[6,18,6,27],"lexeme":"'data.csv'","value":{"type":"RString","location":[6,18,6,27],"content":{"str":"data.csv","quotes":"'"},"lexeme":"'data.csv'","info":{"fullRange":[6,18,6,27],"adToks":[],"id":14,"parent":15,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-2461040-65MgOOyIebZ2-.R"}},"info":{"fullRange":[6,18,6,27],"adToks":[],"id":15,"parent":16,"nest":0,"file":"/tmp/tmp-2461040-65MgOOyIebZ2-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[6,9,6,28],"adToks":[],"id":16,"parent":17,"nest":0,"file":"/tmp/tmp-2461040-65MgOOyIebZ2-.R","index":1,"role":"bin-r"}},"operator":"<-","lexeme":"<-","info":{"fullRange":[6,1,6,28],"adToks":[{"type":"RComment","location":[5,1,5,25],"lexeme":"# read data with read_csv","info":{"fullRange":[6,1,6,28],"adToks":[]}}],"id":17,"parent":90,"nest":0,"file":"/tmp/tmp-2461040-65MgOOyIebZ2-.R","index":3,"role":"el-c"}},{"type":"RBinaryOp","location":[7,7,7,8],"lhs":{"type":"RSymbol","location":[7,1,7,5],"content":"data2","lexeme":"data2","info":{"fullRange":[7,1,7,5],"adToks":[],"id":18,"parent":23,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-2461040-65MgOOyIebZ2-.R"}},"rhs":{"type":"RFunctionCall","named":true,"location":[7,10,7,17],"lexeme":"read_csv","functionName":{"type":"RSymbol","location":[7,10,7,17],"content":"read_csv","lexeme":"read_csv","info":{"fullRange":[7,10,7,30],"adToks":[],"id":19,"parent":22,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-2461040-65MgOOyIebZ2-.R"}},"arguments":[{"type":"RArgument","location":[7,19,7,29],"lexeme":"'data2.csv'","value":{"type":"RString","location":[7,19,7,29],"content":{"str":"data2.csv","quotes":"'"},"lexeme":"'data2.csv'","info":{"fullRange":[7,19,7,29],"adToks":[],"id":20,"parent":21,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-2461040-65MgOOyIebZ2-.R"}},"info":{"fullRange":[7,19,7,29],"adToks":[],"id":21,"parent":22,"nest":0,"file":"/tmp/tmp-2461040-65MgOOyIebZ2-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[7,10,7,30],"adToks":[],"id":22,"parent":23,"nest":0,"file":"/tmp/tmp-2461040-65MgOOyIebZ2-.R","index":1,"role":"bin-r"}},"operator":"<-","lexeme":"<-","info":{"fullRange":[7,1,7,30],"adToks":[],"id":23,"parent":90,"nest":0,"file":"/tmp/tmp-2461040-65MgOOyIebZ2-.R","index":4,"role":"el-c"}},{"type":"RBinaryOp","location":[9,3,9,4],"lhs":{"type":"RSymbol","location":[9,1,9,1],"content":"m","lexeme":"m","info":{"fullRange":[9,1,9,1],"adToks":[],"id":24,"parent":32,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-2461040-65MgOOyIebZ2-.R"}},"rhs":{"type":"RFunctionCall","named":true,"location":[9,6,9,9],"lexeme":"mean","functionName":{"type":"RSymbol","location":[9,6,9,9],"content":"mean","lexeme":"mean","info":{"fullRange":[9,6,9,17],"adToks":[],"id":25,"parent":31,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-2461040-65MgOOyIebZ2-.R"}},"arguments":[{"type":"RArgument","location":[9,11,9,16],"lexeme":"data$x","value":{"type":"RAccess","location":[9,15,9,15],"lexeme":"$","accessed":{"type":"RSymbol","location":[9,11,9,14],"content":"data","lexeme":"data","info":{"fullRange":[9,11,9,14],"adToks":[],"id":26,"parent":29,"role":"acc","index":0,"nest":0,"file":"/tmp/tmp-2461040-65MgOOyIebZ2-.R"}},"operator":"$","access":[{"type":"RArgument","location":[9,16,9,16],"lexeme":"x","value":{"type":"RSymbol","location":[9,16,9,16],"content":"x","lexeme":"x","info":{"fullRange":[9,16,9,16],"adToks":[],"id":27,"parent":28,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-2461040-65MgOOyIebZ2-.R"}},"info":{"fullRange":[9,16,9,16],"adToks":[],"id":28,"parent":29,"nest":0,"file":"/tmp/tmp-2461040-65MgOOyIebZ2-.R","index":1,"role":"idx-acc"}}],"info":{"fullRange":[9,11,9,16],"adToks":[],"id":29,"parent":30,"nest":0,"file":"/tmp/tmp-2461040-65MgOOyIebZ2-.R","index":0,"role":"arg-v"}},"info":{"fullRange":[9,11,9,16],"adToks":[],"id":30,"parent":31,"nest":0,"file":"/tmp/tmp-2461040-65MgOOyIebZ2-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[9,6,9,17],"adToks":[],"id":31,"parent":32,"nest":0,"file":"/tmp/tmp-2461040-65MgOOyIebZ2-.R","index":1,"role":"bin-r"}},"operator":"<-","lexeme":"<-","info":{"fullRange":[9,1,9,17],"adToks":[],"id":32,"parent":90,"nest":0,"file":"/tmp/tmp-2461040-65MgOOyIebZ2-.R","index":5,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[10,1,10,5],"lexeme":"print","functionName":{"type":"RSymbol","location":[10,1,10,5],"content":"print","lexeme":"print","info":{"fullRange":[10,1,10,8],"adToks":[],"id":33,"parent":36,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-2461040-65MgOOyIebZ2-.R"}},"arguments":[{"type":"RArgument","location":[10,7,10,7],"lexeme":"m","value":{"type":"RSymbol","location":[10,7,10,7],"content":"m","lexeme":"m","info":{"fullRange":[10,7,10,7],"adToks":[],"id":34,"parent":35,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-2461040-65MgOOyIebZ2-.R"}},"info":{"fullRange":[10,7,10,7],"adToks":[],"id":35,"parent":36,"nest":0,"file":"/tmp/tmp-2461040-65MgOOyIebZ2-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[10,1,10,8],"adToks":[],"id":36,"parent":90,"nest":0,"file":"/tmp/tmp-2461040-65MgOOyIebZ2-.R","index":6,"role":"el-c"}},{"type":"RBinaryOp","location":[13,35,13,35],"lhs":{"type":"RFunctionCall","named":true,"infixSpecial":true,"lexeme":"data %>%\n\tggplot(aes(x = x, y = y))","location":[12,6,12,8],"functionName":{"type":"RSymbol","location":[12,6,12,8],"lexeme":"%>%","content":"%>%","info":{"id":37,"parent":52,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-2461040-65MgOOyIebZ2-.R"}},"arguments":[{"type":"RArgument","location":[12,1,12,4],"value":{"type":"RSymbol","location":[12,1,12,4],"content":"data","lexeme":"data","info":{"fullRange":[12,1,12,4],"adToks":[],"id":38,"parent":39,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-2461040-65MgOOyIebZ2-.R"}},"lexeme":"data","info":{"id":39,"parent":52,"nest":0,"file":"/tmp/tmp-2461040-65MgOOyIebZ2-.R","index":1,"role":"call-arg"}},{"type":"RArgument","location":[13,9,13,14],"value":{"type":"RFunctionCall","named":true,"location":[13,9,13,14],"lexeme":"ggplot","functionName":{"type":"RSymbol","location":[13,9,13,14],"content":"ggplot","lexeme":"ggplot","info":{"fullRange":[13,9,13,33],"adToks":[],"id":40,"parent":50,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-2461040-65MgOOyIebZ2-.R"}},"arguments":[{"type":"RArgument","location":[13,16,13,32],"lexeme":"aes(x = x, y = y)","value":{"type":"RFunctionCall","named":true,"location":[13,16,13,18],"lexeme":"aes","functionName":{"type":"RSymbol","location":[13,16,13,18],"content":"aes","lexeme":"aes","info":{"fullRange":[13,16,13,32],"adToks":[],"id":41,"parent":48,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-2461040-65MgOOyIebZ2-.R"}},"arguments":[{"type":"RArgument","location":[13,20,13,20],"lexeme":"x","name":{"type":"RSymbol","location":[13,20,13,20],"content":"x","lexeme":"x","info":{"fullRange":[13,20,13,20],"adToks":[],"id":42,"parent":44,"role":"arg-n","index":0,"nest":0,"file":"/tmp/tmp-2461040-65MgOOyIebZ2-.R"}},"value":{"type":"RSymbol","location":[13,24,13,24],"content":"x","lexeme":"x","info":{"fullRange":[13,24,13,24],"adToks":[],"id":43,"parent":44,"role":"arg-v","index":1,"nest":0,"file":"/tmp/tmp-2461040-65MgOOyIebZ2-.R"}},"info":{"fullRange":[13,20,13,20],"adToks":[],"id":44,"parent":48,"nest":0,"file":"/tmp/tmp-2461040-65MgOOyIebZ2-.R","index":1,"role":"call-arg"}},{"type":"RArgument","location":[13,27,13,27],"lexeme":"y","name":{"type":"RSymbol","location":[13,27,13,27],"content":"y","lexeme":"y","info":{"fullRange":[13,27,13,27],"adToks":[],"id":45,"parent":47,"role":"arg-n","index":0,"nest":0,"file":"/tmp/tmp-2461040-65MgOOyIebZ2-.R"}},"value":{"type":"RSymbol","location":[13,31,13,31],"content":"y","lexeme":"y","info":{"fullRange":[13,31,13,31],"adToks":[],"id":46,"parent":47,"role":"arg-v","index":1,"nest":0,"file":"/tmp/tmp-2461040-65MgOOyIebZ2-.R"}},"info":{"fullRange":[13,27,13,27],"adToks":[],"id":47,"parent":48,"nest":0,"file":"/tmp/tmp-2461040-65MgOOyIebZ2-.R","index":2,"role":"call-arg"}}],"info":{"fullRange":[13,16,13,32],"adToks":[],"id":48,"parent":49,"nest":0,"file":"/tmp/tmp-2461040-65MgOOyIebZ2-.R","index":0,"role":"arg-v"}},"info":{"fullRange":[13,16,13,32],"adToks":[],"id":49,"parent":50,"nest":0,"file":"/tmp/tmp-2461040-65MgOOyIebZ2-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[13,9,13,33],"adToks":[],"id":50,"parent":51,"nest":0,"file":"/tmp/tmp-2461040-65MgOOyIebZ2-.R","index":0,"role":"arg-v"}},"lexeme":"ggplot","info":{"id":51,"parent":52,"nest":0,"file":"/tmp/tmp-2461040-65MgOOyIebZ2-.R","index":2,"role":"call-arg"}}],"info":{"adToks":[],"id":52,"parent":55,"nest":0,"file":"/tmp/tmp-2461040-65MgOOyIebZ2-.R","role":"bin-l"}},"rhs":{"type":"RFunctionCall","named":true,"location":[14,9,14,18],"lexeme":"geom_point","functionName":{"type":"RSymbol","location":[14,9,14,18],"content":"geom_point","lexeme":"geom_point","info":{"fullRange":[14,9,14,20],"adToks":[],"id":53,"parent":54,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-2461040-65MgOOyIebZ2-.R"}},"arguments":[],"info":{"fullRange":[14,9,14,20],"adToks":[],"id":54,"parent":55,"nest":0,"file":"/tmp/tmp-2461040-65MgOOyIebZ2-.R","index":1,"role":"bin-r"}},"operator":"+","lexeme":"+","info":{"fullRange":[12,1,14,20],"adToks":[],"id":55,"parent":90,"nest":0,"file":"/tmp/tmp-2461040-65MgOOyIebZ2-.R","index":7,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[16,1,16,4],"lexeme":"plot","functionName":{"type":"RSymbol","location":[16,1,16,4],"content":"plot","lexeme":"plot","info":{"fullRange":[16,1,16,22],"adToks":[],"id":56,"parent":67,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-2461040-65MgOOyIebZ2-.R"}},"arguments":[{"type":"RArgument","location":[16,6,16,12],"lexeme":"data2$x","value":{"type":"RAccess","location":[16,11,16,11],"lexeme":"$","accessed":{"t
... [1030649 more characters cut, run the example to see the whole response]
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
