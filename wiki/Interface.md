_<span title="an overview of flowR's interface">Generated</span> from '[wiki-interface.ts](https://github.com/flowr-analysis/flowr/tree/main/src/documentation/wiki-interface.ts "src/documentation/wiki-interface.ts")' on 2026-12-07, 06:32:54 UTC (v2.17.21, R v4.5.0), do not edit directly._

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
{"type":"hello","clientName":"client-0","versions":{"flowr":"2.17.21","r":"4.5.0","engine":"r-shell"}}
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
{"type":"response-file-analysis","format":"json","id":"1","results":{"parse":{"files":[{"parsed":"[1,1,1,6,7,0,\"expr\",false,\"x <- 1\"],[1,1,1,1,1,3,\"SYMBOL\",true,\"x\"],[1,1,1,1,3,7,\"expr\",false,\"x\"],[1,3,1,4,2,7,\"LEFT_ASSIGN\",true,\"<-\"],[1,6,1,6,4,5,\"NUM_CONST\",true,\"1\"],[1,6,1,6,5,7,\"expr\",false,\"1\"],[2,1,2,5,16,0,\"expr\",false,\"x + 1\"],[2,1,2,1,10,12,\"SYMBOL\",true,\"x\"],[2,1,2,1,12,16,\"expr\",false,\"x\"],[2,3,2,3,11,16,\"'+'\",true,\"+\"],[2,5,2,5,13,14,\"NUM_CONST\",true,\"1\"],[2,5,2,5,14,16,\"expr\",false,\"1\"]","filePath":"/tmp/tmp-5748-1FulfNGTjP1A-.R"}],".meta":{}},"normalize":{"ast":{"type":"RProject","files":[{"root":{"type":"RExpressionList","children":[{"type":"RBinaryOp","location":[1,3,1,4],"lhs":{"type":"RSymbol","location":[1,1,1,1],"content":"x","lexeme":"x","info":{"fullRange":[1,1,1,1],"adToks":[],"id":0,"parent":2,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-5748-1FulfNGTjP1A-.R"}},"rhs":{"location":[1,6,1,6],"lexeme":"1","info":{"fullRange":[1,6,1,6],"adToks":[],"id":1,"parent":2,"role":"bin-r","index":1,"nest":0,"file":"/tmp/tmp-5748-1FulfNGTjP1A-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,1,1,6],"adToks":[],"id":2,"parent":6,"nest":0,"file":"/tmp/tmp-5748-1FulfNGTjP1A-.R","index":0,"role":"el-c"}},{"type":"RBinaryOp","location":[2,3,2,3],"lhs":{"type":"RSymbol","location":[2,1,2,1],"content":"x","lexeme":"x","info":{"fullRange":[2,1,2,1],"adToks":[],"id":3,"parent":5,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-5748-1FulfNGTjP1A-.R"}},"rhs":{"location":[2,5,2,5],"lexeme":"1","info":{"fullRange":[2,5,2,5],"adToks":[],"id":4,"parent":5,"role":"bin-r","index":1,"nest":0,"file":"/tmp/tmp-5748-1FulfNGTjP1A-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"operator":"+","lexeme":"+","info":{"fullRange":[2,1,2,5],"adToks":[],"id":5,"parent":6,"nest":0,"file":"/tmp/tmp-5748-1FulfNGTjP1A-.R","index":1,"role":"el-c"}}],"info":{"adToks":[],"id":6,"nest":0,"file":"/tmp/tmp-5748-1FulfNGTjP1A-.R","role":"root","index":0}},"filePath":"/tmp/tmp-5748-1FulfNGTjP1A-.R"}],"info":{"id":7}},".meta":{}},"dataflow":{"unknownReferences":[],"in":[{"nodeId":2,"name":"<-","type":2},{"nodeId":5,"name":"+","type":2}],"out":[{"nodeId":0,"name":"x","type":4,"definedAt":2,"value":[1]}],"environment":{"level":0,"current":{"id":1163,"parent":"<BuiltInEnvironment>","memory":[["x",[{"nodeId":0,"name":"x","type":4,"definedAt":2,"value":[1]}]],["#sink:output",[{"nodeId":5,"name":"#sink:output","type":4,"definedAt":5,"cds":[]}]]],"globalEnv":true}},"graph":{"rootVertices":[1,0,2,3,4,5],"vertexInformation":[[1,{"tag":"value","id":1}],[0,{"tag":"vdef","id":0,"source":[1]}],[2,{"tag":"fcall","id":2,"name":"<-","onlyBuiltin":true,"args":[{"nodeId":0,"type":32},{"nodeId":1,"type":32}],"origin":["builtin:assign"]}],[3,{"tag":"use","id":3}],[4,{"tag":"value","id":4}],[5,{"tag":"fcall","id":5,"name":"+","onlyBuiltin":true,"args":[{"nodeId":3,"type":32},{"nodeId":4,"type":32}],"origin":["builtin:d"]}]],"edgeInformation":[[2,[[1,{"types":65}],[0,{"types":72}],["built-in:<-",{"types":5}],[3,{"types":4096}]]],[1,[[0,{"types":4096}]]],[0,[[2,{"types":4098}],[1,{"types":2}]]],[5,[[3,{"types":65}],[4,{"types":65}],["built-in:+",{"types":5}]]],[3,[[0,{"types":1}],[4,{"types":4096}]]],[4,[[5,{"types":4096}]]]],"_unknownSideEffects":[],"_ambientAccess":[[5,{"reads":["#options","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}]]},"entryPoint":2,"cfgEntry":1,"exitPoints":[{"type":0,"nodeId":5}],"hooks":[],".meta":{}}}}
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
{"type":"hello","clientName":"client-0","versions":{"flowr":"2.17.21","r":"4.5.0","engine":"r-shell"}}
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
{"id":"1","type":"error","fatal":false,"reason":"Error while analyzing file sample.R: GuardError: unable to parse R code (see the log for more information) for request {\"request\":\"text\",\"content\":\"x <-\"}}\n Report a Bug: https://github.com/flowr-analysis/flowr/issues/new?body=%3C!%2D%2D%20Please%20describe%20your%20issue%20in%20more%20detail%20below!%20%2D%2D%3E%0A%0A%0A%3C!%2D%2D%20Automatically%20generated%20issue%20metadata%2C%20please%20do%20not%20edit%20or%20delete%20content%20below%20this%20line%20%2D%2D%3E%0A%2D%2D%2D%0A%0AflowR%20version%3A%202.17.21%0Anode%20version%3A%20v25.6.1%0Anode%20arch%3A%20x64%0Anode%20platform%3A%20linux%0Amessage%3A%20%60unable%20to%20parse%20R%20code%20%28see%20the%20log%20for%20more%20information%29%20for%20request%20%7B%22request%22%3A%22text%22%2C%22content%22%3A%22x%20%3C%2D%22%7D%7D%60%0Astack%20trace%3A%0A%60%60%60%0A%20%20%20%20at%20guard%20%28%3C%3E%2Fsrc%2Futil%2Fassert.ts%3A125%3A9%29%0A%20%20%20%20at%20guardRetrievedOutput%20%28%3C%3E%2Fsrc%2Fr%2Dbridge%2Fretriever.ts%3A137%3A7%29%0A%20%20%20%20at%20%2Fhome%2Frunner%2Fwork%2Fflowr%2Fflowr%2Fsrc%2Fr%2Dbridge%2Fretriever.ts%3A106%3A4%0A%20%20%20%20at%20processTicksAndRejections%20%28node%3Ainternal%2Fprocess%2Ftask_queues%3A104%3A5%29%0A%20%20%20%20at%20async%20Object.parseRequests%20%5Bas%20processor%5D%20%28%3C%3E%2Fsrc%2Fr%2Dbridge%2Fparser.ts%3A110%3A19%29%0A%20%20%20%20at%20async%20PipelineExecutor.nextStep%20%28%3C%3E%2Fsrc%2Fcore%2Fpipeline%2Dexecutor.ts%3A189%3A25%29%0A%20%20%20%20at%20async%20FlowrAnalyzerCache.stepTapeUntil%20%28%3C%3E%2Fsrc%2Fproject%2Fcache%2Fflowr%2Danalyzer%2Dcache.ts%3A124%3A4%29%0A%60%60%60%0A%0A%2D%2D%2D%0A%09"}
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
{"type":"hello","clientName":"client-0","versions":{"flowr":"2.17.21","r":"4.5.0","engine":"r-shell"}}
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
{"type":"response-file-analysis","format":"json","id":"1","cfg":{"graph":{"roots":[0,1,2,6,5,7,8,12,11,13,14,15,16,17,18,19,23,25,27,29,30,31],"vtxInfos":[[0,[2,0]],[1,[2,1]],[2,[2,2]],[6,[2,6]],[5,[2,5]],[7,[1,7]],[8,[2,8]],[12,[2,12]],[11,[2,11]],[13,[1,13]],[14,[2,14]],[15,[1,15]],[16,[2,16]],[17,[2,17]],[18,[2,18]],[19,[2,19]],[23,[2,23]],[25,[1,25]],[27,[2,27]],[29,[1,29]],[30,[2,30]],[31,[1,31]]],"bbChildren":[],"edgeInfos":[[2,[[6,{"id":15,"when":true}],[12,{"id":15,"when":false}]]],[0,[[1,0]]],[1,[[2,0]]],[7,[[8,0]]],[6,[[5,0]]],[5,[[7,0]]],[8,[[15,0]]],[15,[[17,0]]],[13,[[14,0]]],[12,[[11,0]]],[11,[[13,0]]],[14,[[15,0]]],[19,[[16,0]]],[18,[[19,0]]],[17,[[18,0]]],[25,[[27,0]]],[23,[[25,0]]],[29,[[30,0]]],[27,[[29,0]]],[30,[[16,0]]],[16,[[23,{"id":31,"when":true}],[31,{"id":31,"when":false}]]]],"mayHaveBasicBlocks":false},"entryPoints":[0],"exitPoints":[31],"returns":[],"breaks":[],"nexts":[]},"results":{"parse":{"files":[{"parsed":"[1,1,1,42,38,0,\"expr\",false,\"if(unknown > 0) { x <- 2 } else { x <- 5 }\"],[1,1,1,2,1,38,\"IF\",true,\"if\"],[1,3,1,3,2,38,\"'('\",true,\"(\"],[1,4,1,14,9,38,\"expr\",false,\"unknown > 0\"],[1,4,1,10,3,5,\"SYMBOL\",true,\"unknown\"],[1,4,1,10,5,9,\"expr\",false,\"unknown\"],[1,12,1,12,4,9,\"GT\",true,\">\"],[1,14,1,14,6,7,\"NUM_CONST\",true,\"0\"],[1,14,1,14,7,9,\"expr\",false,\"0\"],[1,15,1,15,8,38,\"')'\",true,\")\"],[1,17,1,26,22,38,\"expr\",false,\"{ x <- 2 }\"],[1,17,1,17,12,22,\"'{'\",true,\"{\"],[1,19,1,24,19,22,\"expr\",false,\"x <- 2\"],[1,19,1,19,13,15,\"SYMBOL\",true,\"x\"],[1,19,1,19,15,19,\"expr\",false,\"x\"],[1,21,1,22,14,19,\"LEFT_ASSIGN\",true,\"<-\"],[1,24,1,24,16,17,\"NUM_CONST\",true,\"2\"],[1,24,1,24,17,19,\"expr\",false,\"2\"],[1,26,1,26,18,22,\"'}'\",true,\"}\"],[1,28,1,31,23,38,\"ELSE\",true,\"else\"],[1,33,1,42,35,38,\"expr\",false,\"{ x <- 5 }\"],[1,33,1,33,25,35,\"'{'\",true,\"{\"],[1,35,1,40,32,35,\"expr\",false,\"x <- 5\"],[1,35,1,35,26,28,\"SYMBOL\",true,\"x\"],[1,35,1,35,28,32,\"expr\",false,\"x\"],[1,37,1,38,27,32,\"LEFT_ASSIGN\",true,\"<-\"],[1,40,1,40,29,30,\"NUM_CONST\",true,\"5\"],[1,40,1,40,30,32,\"expr\",false,\"5\"],[1,42,1,42,31,35,\"'}'\",true,\"}\"],[2,1,2,36,84,0,\"expr\",false,\"for(i in 1:x) { print(x); print(i) }\"],[2,1,2,3,41,84,\"FOR\",true,\"for\"],[2,4,2,13,53,84,\"forcond\",false,\"(i in 1:x)\"],[2,4,2,4,42,53,\"'('\",true,\"(\"],[2,5,2,5,43,53,\"SYMBOL\",true,\"i\"],[2,7,2,8,44,53,\"IN\",true,\"in\"],[2,10,2,12,51,53,\"expr\",false,\"1:x\"],[2,10,2,10,45,46,\"NUM_CONST\",true,\"1\"],[2,10,2,10,46,51,\"expr\",false,\"1\"],[2,11,2,11,47,51,\"':'\",true,\":\"],[2,12,2,12,48,50,\"SYMBOL\",true,\"x\"],[2,12,2,12,50,51,\"expr\",false,\"x\"],[2,13,2,13,49,53,\"')'\",true,\")\"],[2,15,2,36,81,84,\"expr\",false,\"{ print(x); print(i) }\"],[2,15,2,15,54,81,\"'{'\",true,\"{\"],[2,17,2,24,64,81,\"expr\",false,\"print(x)\"],[2,17,2,21,55,57,\"SYMBOL_FUNCTION_CALL\",true,\"print\"],[2,17,2,21,57,64,\"expr\",false,\"print\"],[2,22,2,22,56,64,\"'('\",true,\"(\"],[2,23,2,23,58,60,\"SYMBOL\",true,\"x\"],[2,23,2,23,60,64,\"expr\",false,\"x\"],[2,24,2,24,59,64,\"')'\",true,\")\"],[2,25,2,25,65,81,\"';'\",true,\";\"],[2,27,2,34,77,81,\"expr\",false,\"print(i)\"],[2,27,2,31,68,70,\"SYMBOL_FUNCTION_CALL\",true,\"print\"],[2,27,2,31,70,77,\"expr\",false,\"print\"],[2,32,2,32,69,77,\"'('\",true,\"(\"],[2,33,2,33,71,73,\"SYMBOL\",true,\"i\"],[2,33,2,33,73,77,\"expr\",false,\"i\"],[2,34,2,34,72,77,\"')'\",true,\")\"],[2,36,2,36,78,81,\"'}'\",true,\"}\"]","filePath":"/tmp/tmp-5748-CBK1Famb1NwE-.R"}],".meta":{}},"normalize":{"ast":{"type":"RProject","files":[{"root":{"type":"RExpressionList","children":[{"type":"RIfThenElse","condition":{"type":"RBinaryOp","location":[1,12,1,12],"lhs":{"type":"RSymbol","location":[1,4,1,10],"content":"unknown","lexeme":"unknown","info":{"fullRange":[1,4,1,10],"adToks":[],"id":0,"parent":2,"role":"bin-l","index":0,"nest":1,"file":"/tmp/tmp-5748-CBK1Famb1NwE-.R"}},"rhs":{"location":[1,14,1,14],"lexeme":"0","info":{"fullRange":[1,14,1,14],"adToks":[],"id":1,"parent":2,"role":"bin-r","index":1,"nest":1,"file":"/tmp/tmp-5748-CBK1Famb1NwE-.R"},"type":"RNumber","content":{"num":0,"complexNumber":false,"markedAsInt":false}},"operator":">","lexeme":">","info":{"fullRange":[1,4,1,14],"adToks":[],"id":2,"parent":15,"nest":1,"file":"/tmp/tmp-5748-CBK1Famb1NwE-.R","role":"if-c"}},"then":{"type":"RExpressionList","children":[{"type":"RBinaryOp","location":[1,21,1,22],"lhs":{"type":"RSymbol","location":[1,19,1,19],"content":"x","lexeme":"x","info":{"fullRange":[1,19,1,19],"adToks":[],"id":5,"parent":7,"role":"bin-l","index":0,"nest":1,"file":"/tmp/tmp-5748-CBK1Famb1NwE-.R"}},"rhs":{"location":[1,24,1,24],"lexeme":"2","info":{"fullRange":[1,24,1,24],"adToks":[],"id":6,"parent":7,"role":"bin-r","index":1,"nest":1,"file":"/tmp/tmp-5748-CBK1Famb1NwE-.R"},"type":"RNumber","content":{"num":2,"complexNumber":false,"markedAsInt":false}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,19,1,24],"adToks":[],"id":7,"parent":8,"nest":1,"file":"/tmp/tmp-5748-CBK1Famb1NwE-.R","index":0,"role":"el-c"}}],"grouping":[{"type":"RSymbol","location":[1,17,1,17],"content":"{","lexeme":"{","info":{"fullRange":[1,17,1,26],"adToks":[],"id":3,"parent":8,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-5748-CBK1Famb1NwE-.R"}},{"type":"RSymbol","location":[1,26,1,26],"content":"}","lexeme":"}","info":{"fullRange":[1,17,1,26],"adToks":[],"id":4,"parent":8,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-5748-CBK1Famb1NwE-.R"}}],"info":{"adToks":[],"id":8,"parent":15,"nest":1,"file":"/tmp/tmp-5748-CBK1Famb1NwE-.R","index":1,"role":"if-then"}},"location":[1,1,1,2],"lexeme":"if","info":{"fullRange":[1,1,1,42],"adToks":[],"id":15,"parent":32,"nest":1,"file":"/tmp/tmp-5748-CBK1Famb1NwE-.R","index":0,"role":"el-c"},"otherwise":{"type":"RExpressionList","children":[{"type":"RBinaryOp","location":[1,37,1,38],"lhs":{"type":"RSymbol","location":[1,35,1,35],"content":"x","lexeme":"x","info":{"fullRange":[1,35,1,35],"adToks":[],"id":11,"parent":13,"role":"bin-l","index":0,"nest":1,"file":"/tmp/tmp-5748-CBK1Famb1NwE-.R"}},"rhs":{"location":[1,40,1,40],"lexeme":"5","info":{"fullRange":[1,40,1,40],"adToks":[],"id":12,"parent":13,"role":"bin-r","index":1,"nest":1,"file":"/tmp/tmp-5748-CBK1Famb1NwE-.R"},"type":"RNumber","content":{"num":5,"complexNumber":false,"markedAsInt":false}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,35,1,40],"adToks":[],"id":13,"parent":14,"nest":1,"file":"/tmp/tmp-5748-CBK1Famb1NwE-.R","index":0,"role":"el-c"}}],"grouping":[{"type":"RSymbol","location":[1,33,1,33],"content":"{","lexeme":"{","info":{"fullRange":[1,33,1,42],"adToks":[],"id":9,"parent":14,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-5748-CBK1Famb1NwE-.R"}},{"type":"RSymbol","location":[1,42,1,42],"content":"}","lexeme":"}","info":{"fullRange":[1,33,1,42],"adToks":[],"id":10,"parent":14,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-5748-CBK1Famb1NwE-.R"}}],"info":{"adToks":[],"id":14,"parent":15,"nest":1,"file":"/tmp/tmp-5748-CBK1Famb1NwE-.R","index":2,"role":"if-other"}}},{"type":"RForLoop","variable":{"type":"RSymbol","location":[2,5,2,5],"content":"i","lexeme":"i","info":{"adToks":[],"id":16,"parent":31,"role":"for-var","index":0,"nest":1,"file":"/tmp/tmp-5748-CBK1Famb1NwE-.R"}},"vector":{"type":"RBinaryOp","location":[2,11,2,11],"lhs":{"location":[2,10,2,10],"lexeme":"1","info":{"fullRange":[2,10,2,10],"adToks":[],"id":17,"parent":19,"role":"bin-l","index":0,"nest":1,"file":"/tmp/tmp-5748-CBK1Famb1NwE-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"rhs":{"type":"RSymbol","location":[2,12,2,12],"content":"x","lexeme":"x","info":{"fullRange":[2,12,2,12],"adToks":[],"id":18,"parent":19,"role":"bin-r","index":1,"nest":1,"file":"/tmp/tmp-5748-CBK1Famb1NwE-.R"}},"operator":":","lexeme":":","info":{"fullRange":[2,10,2,12],"adToks":[],"id":19,"parent":31,"nest":1,"file":"/tmp/tmp-5748-CBK1Famb1NwE-.R","index":1,"role":"for-vec"}},"body":{"type":"RExpressionList","children":[{"type":"RFunctionCall","named":true,"location":[2,17,2,21],"lexeme":"print","functionName":{"type":"RSymbol","location":[2,17,2,21],"content":"print","lexeme":"print","info":{"fullRange":[2,17,2,24],"adToks":[],"id":22,"parent":25,"role":"call-name","index":0,"nest":1,"file":"/tmp/tmp-5748-CBK1Famb1NwE-.R"}},"arguments":[{"type":"RArgument","location":[2,23,2,23],"lexeme":"x","value":{"type":"RSymbol","location":[2,23,2,23],"content":"x","lexeme":"x","info":{"fullRange":[2,23,2,23],"adToks":[],"id":23,"parent":24,"role":"arg-v","index":0,"nest":1,"file":"/tmp/tmp-5748-CBK1Famb1NwE-.R"}},"info":{"fullRange":[2,23,2,23],"adToks":[],"id":24,"parent":25,"nest":1,"file":"/tmp/tmp-5748-CBK1Famb1NwE-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[2,17,2,24],"adToks":[],"id":25,"parent":30,"nest":1,"file":"/tmp/tmp-5748-CBK1Famb1NwE-.R","index":0,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[2,27,2,31],"lexeme":"print","functionName":{"type":"RSymbol","location":[2,27,2,31],"content":"print","lexeme":"print","info":{"fullRange":[2,27,2,34],"adToks":[],"id":26,"parent":29,"role":"call-name","index":0,"nest":1,"file":"/tmp/tmp-5748-CBK1Famb1NwE-.R"}},"arguments":[{"type":"RArgument","location":[2,33,2,33],"lexeme":"i","value":{"type":"RSymbol","location":[2,33,2,33],"content":"i","lexeme":"i","info":{"fullRange":[2,33,2,33],"adToks":[],"id":27,"parent":28,"role":"arg-v","index":0,"nest":1,"file":"/tmp/tmp-5748-CBK1Famb1NwE-.R"}},"info":{"fullRange":[2,33,2,33],"adToks":[],"id":28,"parent":29,"nest":1,"file":"/tmp/tmp-5748-CBK1Famb1NwE-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[2,27,2,34],"adToks":[],"id":29,"parent":30,"nest":1,"file":"/tmp/tmp-5748-CBK1Famb1NwE-.R","index":1,"role":"el-c"}}],"grouping":[{"type":"RSymbol","location":[2,15,2,15],"content":"{","lexeme":"{","info":{"fullRange":[2,15,2,36],"adToks":[],"id":20,"parent":30,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-5748-CBK1Famb1NwE-.R"}},{"type":"RSymbol","location":[2,36,2,36],"content":"}","lexeme":"}","info":{"fullRange":[2,15,2,36],"adToks":[],"id":21,"parent":30,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-5748-CBK1Famb1NwE-.R"}}],"info":{"adToks":[],"id":30,"parent":31,"nest":1,"file":"/tmp/tmp-5748-CBK1Famb1NwE-.R","index":2,"role":"for-b"}},"lexeme":"for","info":{"fullRange":[2,1,2,36],"adToks":[],"id":31,"parent":32,"nest":1,"file":"/tmp/tmp-5748-CBK1Famb1NwE-.R","index":1,"role":"el-c"},"location":[2,1,2,3]}],"info":{"adToks":[],"id":32,"nest":0,"file":"/tmp/tmp-5748-CBK1Famb1NwE-.R","role":"root","index":0}},"filePath":"/tmp/tmp-5748-CBK1Famb1NwE-.R"}],"info":{"id":33}},".meta":{}},"dataflow":{"unknownReferences":[],"in":[{"nodeId":15,"name":"if","type":2},{"nodeId":0,"name":"unknown","type":1024},{"nodeId":2,"name":">","type":2},{"nodeId":7,"name":"<-","cds":[{"id":15,"when":true}],"type":2},{"nodeId":13,"name":"<-","cds":[{"id":15,"when":false}],"type":2},{"nodeId":8,"name":"{","cds":[{"id":15,"when":true}],"type":2},{"nodeId":14,"name":"{","cds":[{"id":15,"when":false}],"type":2},{"nodeId":31,"name":"for","type":2},{"nodeId":19,"name":":","type":2},{"nodeId":25,"name":"print","type":2},{"nodeId":29,"name":"print","type":2}],"out":[{"nodeId":5,"name":"x","type":4,"definedAt":7,"cds":[{"id":15,"when":true}],"value":[6]},{"nodeId":11,"name":"x","type":4,"definedAt":13,"cds":[{"id":15,"when":false}],"value":[12]},{"nodeId":16,"name":"i","type":1}],"environment":{"level":0,"current":{"id":1191,"parent":"<BuiltInEnvironment>","memory":[["x",[{"nodeId":5,"name":"x","type":4,"definedAt":7,"cds":[{"id":15,"when":true}],"value":[6]},{"nodeId":11,"name":"x","type":4,"definedAt":13,"cds":[{"id":15,"when":false}],"value":[12]}]],["#sink:output",[{"nodeId":15,"name":"#sink:output","type":4,"definedAt":15,"cds":[]},{"nodeId":25,"name":"#sink:output","type":4,"definedAt":25,"cds":[]},{"nodeId":29,"name":"#sink:output","type":4,"definedAt":29,"cds":[]}]],["i",[{"nodeId":16,"name":"i","type":1,"definedAt":31,"value":[19],"iterated":true}]]],"globalEnv":true}},"graph":{"rootVertices":[0,1,2,6,5,7,8,12,11,13,14,15,16,17,18,19,23,25,27,29,30,31],"vertexInformation":[[0,{"tag":"use","id":0}],[1,{"tag":"value","id":1}],[2,{"tag":"fcall","id":2,"name":">","onlyBuiltin":true,"args":[{"nodeId":0,"type":32},{"nodeId":1,"type":32}],"origin":["builtin:d"]}],[6,{"tag":"value","id":6}],[5,{"tag":"vdef","id":5,"cds":[{"id":15,"when":true}],"source":[6]}],[7,{"tag":"fcall","id":7,"name":"<-","onlyBuiltin":true,"cds":[{"id":15,"when":true}],"args":[{"nodeId":5,"type":32},{"nodeId":6,"type":32}],"origin":["builtin:assign"]}],[8,{"tag":"fcall","id":8,"name":"{","onlyBuiltin":true,"cds":[{"id":15,"when":true}],"args":[{"nodeId":7,"type":32}],"origin":["builtin:el"]}],[12,{"tag":"value","id":12}],[11,{"tag":"vdef","id":11,"cds":[{"id":15,"when":false}],"source":[12]}],[13,{"tag":"fcall","id":13,"name":"<-","onlyBuiltin":true,"cds":[{"id":15,"when":false}],"args":[{"nodeId":11,"type":32},{"nodeId":12,"type":32}],"origin":["builtin:assign"]}],[14,{"tag":"fcall","id":14,"name":"{","onlyBuiltin":true,"cds":[{"id":15,"when":false}],"args":[{"nodeId":13,"type":32}],"origin":["builtin:el"]}],[15,{"tag":"fcall","id":15,"name":"if","onlyBuiltin":true,"args":[{"nodeId":2,"type":32},{"nodeId":8,"type":32},{"nodeId":14,"type":32}],"origin":["builtin:ite"]}],[16,{"tag":"vdef","id":16,"source":[19]}],[17,{"tag":"value","id":17}],[18,{"tag":"use","id":18}],[19,{"tag":"fcall","id":19,"name":":","onlyBuiltin":true,"args":[{"nodeId":17,"type":32},{"nodeId":18,"type":32}],"origin":["builtin:d"]}],[23,{"tag":"use","id":23,"cds":[{"id":31,"when":true}]}],[25,{"tag":"fcall","id":25,"name":"print","onlyBuiltin":true,"cds":[{"id":31,"when":true}],"args":[{"nodeId":23,"type":32}],"origin":["builtin:d"]}],[27,{"tag":"use","id":27,"cds":[{"id":31,"when":true}]}],[29,{"tag":"fcall","id":29,"name":"print","onlyBuiltin":true,"cds":[{"id":31,"when":true}],"args":[{"nodeId":27,"type":32}],"origin":["builtin:d"]}],[30,{"tag":"fcall","id":30,"name":"{","onlyBuiltin":true,"cds":[{"id":31,"when":true}],"args":[{"nodeId":25,"type":32},{"nodeId":29,"type":32}],"origin":["builtin:el"]}],[31,{"tag":"fcall","id":31,"name":"for","onlyBuiltin":true,"args":[{"nodeId":16,"type":32},{"nodeId":19,"type":32},{"nodeId":30,"type":32}],"origin":["builtin:fl"]}]],"edgeInformation":[[2,[[0,{"types":65}],[1,{"types":65}],[6,{"types":8192,"cd":{"id":15,"when":true}}],[12,{"types":8192,"cd":{"id":15,"when":false}}],["built-in:>",{"types":5}]]],[0,[[1,{"types":4096}]]],[1,[[2,{"types":4096}]]],[7,[[6,{"types":65}],[5,{"types":72}],["built-in:<-",{"types":5}],[8,{"types":4096}]]],[6,[[5,{"types":4096}]]],[5,[[7,{"types":4098}],[6,{"types":2}]]],[8,[[7,{"types":72}],["built-in:{",{"types":5}],[15,{"types":4096}]]],[15,[[8,{"types":72}],[14,{"types":72}],[2,{"types":65}],["built-in:if",{"types":5}],[17,{"types":4096}]]],[13,[[12,{"types":65}],[11,{"types":72}],["built-in:<-",{"types":5}],[14,{"types":4096}]]],[12,[[11,{"types":4096}]]],[11,[[13,{"types":4098}],[12,{"types":2}]]],[14,[[13,{"types":72}],["built-in:{",{"types":5}],[15,{"types":4096}]]],[19,[[17,{"types":65}],[18,{"types":65}],[16,{"types":4096}],["built-in::",{"types":5}]]],[18,[[5,{"types":1}],[11,{"types":1}],[19,{"types":4096}]]],[17,[[18,{"types":4096}]]],[25,[[23,{"types":73}],["built-in:print",{"types":5}],[27,{"types":4096}]]],[23,[[5,{"types":1}],[11,{"types":1}],[25,{"types":4096}]]],[29,[[27,{"types":73}],["built-in:print",{"types":5}],[30,{"types":4096}]]],[27,[[16,{"types":1}],[29,{"types":4096}]]],[30,[[25,{"types":64}],[29,{"types":72}],["built-in:{",{"types":5}],[16,{"types":4096}]]],[16,[[19,{"types":2}],[23,{"types":8192,"cd":{"id":31,"when":true}}],[31,{"types":8192,"cd":{"id":31,"when":false}}]]],[31,[[16,{"types":64}],[19,{"types":65}],[30,{"types":320}],["built-in:for",{"types":5}]]]],"_unknownSideEffects":[],"_ambientAccess":[[15,{"reads":["#options","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}],[25,{"reads":["#option:digits","#option:width","#option:max.print","#option:digits.secs","#option:useFancyQuotes","#option:scipen","#option:OutDec","#option:*","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}],[29,{"reads":["#options","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}]]},"entryPoint":15,"cfgEntry":0,"exitPoints":[{"type":0,"nodeId":31}],"hooks":[],".meta":{}}}}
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
{"type":"hello","clientName":"client-0","versions":{"flowr":"2.17.21","r":"4.5.0","engine":"r-shell"}}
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
{"type":"hello","clientName":"client-0","versions":{"flowr":"2.17.21","r":"4.5.0","engine":"r-shell"}}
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
{"type":"response-file-analysis","format":"compact","id":"1","cfg":"ᯡ࡙䂼ࢀܠ墠⹰ₛ⨢灓䤦栱䀭&℡ᤨ೨‶™堥樲Wؠ㰤䠧〬檧ᅎŢ尵礻ᬅᜲ╌⋈夥峴獊嗳䧊彬⢳ʰfጡ䊐Ōlဢ䲙獑җ㘱瞠傱▊祵ᄨ咸䕍ᖳ䮦嗵㢔ᤉ㛎άᜀג䀢㰠ተ噧0䨫րٔᓺ僪ö⅞ᐭ䬱怫熆㢀⃒*呋བ༲⻱拐挗笧䉬ᙇؠᗢϧ玑ᥙℋ⹌ṧܴ眱䋴  ","results":"ᯡࠣ䄬Ԁ朥ᢠ⹰ڀ■㚑䤦檲ⲐŒ≎ĸó⻀ᬵǸ吠拀ຨ㠠禥Ꮚᐰᨀ㢦瀠‣怫₱⧠ᝪ劭᫺⨡䲂ƴŔƄ¤ȄȠ峀˙憮牲凃㮓✾㸢䉧溔㤦⫋㗈L⨠ጳ౬怪ဣࠠ吡稠䄽ຠበเβ嫹籡㉮唦㴵᱀૦ᗨˈ඲â፼仂⃎晀吮㥳䰚呕睎⽟аⱊᔁ甥⏈兕ਦᬧ䲛敔Ⲱͳ敫玱畖Դ㎿Ⲏ㔊瀍吮❔ٕ垤柺㹃㻲䒦椾†犍倅㦩嬻䛈声←厯⩔ⵖ䏁᭸崹䰸㥍憅䱩玭፿ᯄ偬ₔଠH₶\"晠ȉᘠ᛬φᥒᕱ䔨<᥎․瀠幌<性姰ଠڰüᐹ'‡ᑠO奢ϫ瓘ዡŁ⁫യ◀[⃉¨啊唤ٗհ㵘⍡礨㈤ 悶ỄӐ¾〫判⭩⡐倢姠⟚楇゘⠤Ḷ㷎濟歂ᗑ᣻ơ僢燌捠㵤䒒䳣ࡰ᰸澯㶞䂑⩐䷰࿄挡सヂᣆ獵戸፲䌊䘲䧠叕窇∗椠ᇐ冣㙛⻾㞡㢈畤㞼奋攘䛹焀⵹෢ቭᑐ嘉₌దࣈ䅭ដ䌇⩀扂ⱋ੧屚嚥ᄰ㙘ഢ漆嫱ٸಢ乆䙣件䓶ၜण绦嬦⚟噕刬䦷⇌嶲狜䁱ଂ䩵䨪奴嫠㢒笍叐ᩫ埐唔႓渧儡4ᤖ᫇崔廷圔ଗ亯瑯䘓㸿䰑维‐囦奒䑀Ш܀㣱䡰ත䅧儧ন⣕繑匠۬䌩㊌厶猜䡵ਲ䙳䩪啶嫉仕摖᪓䃪㫷⹲〭㫦凪ℂ㶔㉸ᮠ㥮㥬⃏ỡ.䨣੄ᕁ䂹੪₁㒩â忲䀴仳გព焛䁖旰㶫Ỏ䌒幗伖⼊n嫯嘗㺘ᑪĲ⏨ざ䤯䅚㐮㈚㽪懦㜫ᤤ㋮ᅊ⸮槒㚐ڐ̡䠱啲嬚䲖㈕凒䃭嗖媴㆑盘ఄᲺ႗ᇃ䵖ⴳ媕伓䪮皘ć䲋䎐祛厌ㄡ䤔ᔼⓊ爅㞩巗ᖑ啢㻍皭ㄦ棭⅌⁕ʊ畀Ŭ䇃⵨∍㲍⇽㴭畦✭ᨘ⋪ᇶ㥊䁧㐢淴➈䊫ƭ敬▫ㄿ㔢絜㼗፣ၫ啂㨩缁᰾♰湫İ◩PⲈ槨攭榈ㆰ揸⓫戆オ奄㛪ⶡ䡊仮㣐㴰琢稔䟭㧢忩炊捽ֻ᫴䗱㢥䘑㥒╶䕋┹⑉û݋斄෿㷥㺻ᖬ砈ⱌ总㌭⎺⁰炡㗶卮↽⽯⎸㌽䮣㜼⬨罾䍳⚋䶶䰒ᕾ囎ু桹绍♘痤䉻⍲煙䬣✸⭃㠬䶄ᅖ䙢磵⨐㥍䜄䪴䬦Ⱓ畸湺඘撫枔據€᥌櫺坱⚦䓳᫟奎ဴ䈡ℍ䀧㦚ᬸ榪孧㼺䕮À杒塦㣸ี櫶櫡䲧磩换ͳˆ墽୪䄋慱紞⢊维昍ῥ桍ᵳԭ䍆㸡婟玠⠁⹠ᬔ䒮撰஺惚Ɂ㗖䦋⚴愧ル䣀檺楋ᩱ倨㌺ᛆ欰ˠ業ᨵ愸㘪ń奒䁗焙ѡぐ㒮樾戃╘㘳ŌṊ扑卪ሦ⊐勴穧㑞䞡㠤 ࿢む㔧咤ₒ㗀悳↪淠ᅢፀ⚱ƴ⃻墺ˏ⠤孴䊠䅣Ñ₁溪注ᡡ₨Ć⬕急ற嘤࠱✢偢ᄴᵱ硊⢮㋤栮⌆䅣ヰౠ⎴ƴ㗰⭅䅐燇䓰़傢恜䝡ᚹᑢ㬘怬Ǻ⹣㾙ᐱఠ㓦䢡䐩▕ᩙ䩾ň兂亗⁠畠缐ᐙモ卌ყ⪒䗊⾪筵੺Ꭹ兀ෂ塕ᄔ㟇窂 宷‫༠ღᝠ奜◼㹥㡋ੴԡお䘑㠡࠳਱ݘ珵ᩆ抚◛⯄㤔䮠噋氩䜠1桂ᖽᎏ๦幰墮O䩽㚒㐣也怪搰娅᷒Ըᜨඳム⺥㽆!⢫კ䗁⯩⽊儰䗖昨Ț晋㒪∪倬੄ᨣ≵ٸҤ墁₰Մ氲વ乹沩ᢢୄɸঁ彩ࡺ奁祿᎝‷珋ბⅬ̢圲ኁⅠ㈥斚桊㑫䃮㫲⥌燤埄䫌⺵ᱺ爒壋ھ㑁㔴¹ ⽅嗪䋍瘺ೌ䅯漊䃪庵⭮㛵᩶ʺ㏍朧㋴⊴┡䩫㍯᥯Ự‴熀ᕎエȔᰥ凼全糄㠥∴⭇枰棋㪃␙ᠻ㓌ᦪ䃀歝㦩ᖉ啂哏䩮日ᕳ沊呩᫃Ǖ㗲疑㛪痂᫒楕削Ď廊 婻㢺ᶟ㭑ᒡ嫻ᙊਫ浀ຊᖫᕇ╉浢䞚収刷⨖ᓏⴾ姺⯁檝⎕絡ᘦ煌䳣↠ब€偺ሡ榙㊳榅ᇠң⻊▅ᐪ敳丸决䪳∗禁⌰䎏粬椵Ά䴲岫竑敡㰶⭾哢烃䊺棥㛲䖦暪灰⯰昮殞ᑥ⅋Ằ潅䩽◐㕅瓑䮹ⶊ女塒惒犸ȅᓱᅠ㺻䋋ᩀ潔ᄛ㜂弎ᬅ⢥睿妣嗋楗څ㾯ក䱶崌憫⺂歺ⷋ婚ᯊ㫽➖䓷㛉戌҃汃叼඙䨺䕢᫃☗⁚⯦怎㈄溝哾掏ᦻ彀嵀耄୮坡咼᫛⽝敳䏾㍺玮嫨ᨆᮘ䶙喉ᚡἍÜ፺ㄷ䷝ዿ㪳䝲盚窵伙濪◳匧廛㴻棗⑬員⼚嫇竂ᠬ╹㷷允㟞穫ਔ徊Ⲟ堉编犃ᙐ玌㞁ᖀ洹ਦğ⽺ಠ᜸Ȧ倮ீ㧧⺁珼昦┉࿡冎䋸⾥ბֲ㪫棐ែ癴܁䳠ႋဲᶣੱ౑卪宪䚹㖈紽࿒䌽妾夻㠨ᖀ㗦溇䛶漮紌亥猵滑ṫ⣘䍑㍆熎⚒櫵猞盅兼旞槽ǿ䮨瑢䞀ᩮ碬䳲旺π妸滓Ӿ㶖〧ດ㞼簬缝祆㡛熠㺧姳孎ᆫ緉ឧ「紉㠙岸玭ⲫ坨䠉㊣叛ᘴ憖䘌⼉慼滭ᬫ㒐䞊㿆多圤滌潲ㇾ綹㗷歳盜ᓿ夸嶟筸焠֚傚泹㨌漵羼嬷㘪梛晖甯眂།瘾渏᥍㖔㎇㊆⮚癈溴ᦝ滟ⴻ㌔军䓾⠆皻唛瘶砎Ḕ䶖彚ϝ䴇ज़眽唯ᨐ⮁楯懷哋糝㩲妷狔㸞环䚑☑糯⍵䷦楞瘛ᾛ俗ᮖ磗㿰嫳榾௯嵶灿㏤尷゚涙纾纜宇⫞䇷Ძ煠昑㩏䦛䮅ㆮ᪒幇樾日ⰱ癝ᷘ峷۝坭㤚咵嘭繴㫩廝果厯塃呼᭏焌*䅖厛ẍ暼⨅̣妊ጌ⼅ⵗ㡂䏼䃅睃捠㬵ތ㾕㢲䡜伅㮒᫲伌㒈箈碒乜澉缮᫻宭䀱ޜ碇府ঈ圼硓䄣㐈ܭ穒ᅬ‬厊礏壌ଌ݅㦷佭ᤄ䂠磀㇜懀❨棗噔㚏䄇稕䐌䐸Ñ⨗嘤Ѓὁ篯帣勆Ὄ碣䢕㨀㮚ݓ卢ύ傪჋婼ᰵ䭦٧ᆕ導⽽磃媢氾⼣ᢿ䴕㖅㵍㧲䬜笆殛礻双倁➉ܡ嫼ぅ箙寨㕜稊ć㧈⤬⢅±窛匬简䣦㨂䫌ȻŒ⧀⑝ᠾྌ՝䙝ᥩႠ䑻䧬䋌⃺㡛奣㴉⃛ܣ呬䘽ώӈ⟔ᘼ惶п䛜䤂⮝篃凢瘊㽬䚹展ԆႲ㰘⅜攺ࣾ笝召䴶⃝ܯ垬⣆杭є⡽䬿笺䛔⪣申℁㢸㖜挃爩㥐⩼䜰烾۸㮔憍厅㬐⧣䠿玓穕坼㠏坣樻壽㿌⣩䠕丝ᢁ罠䝺ڱ䀄礷䢤⟜␵⢰ס尣ࢉÍ媌㫔䤽瞄☛徣瘈ཌ䕤㴢㙊ཌѝ䃂砶✢ܢ⥜愳䴨䝔㮂䊇⢦橯䮽ЋⒸ㪏丽嘵㣓߲␼細碡䜃䡢暊ᣫᮨ㷜朋歲䕳峂爵ⓚ㥈⚳ㆄ夎㢈㞂಴弽ь◃熍擣Ҍ⯃☹䬹槔㴂Ꮑ擙㭼⁽ᴱ䝧䒄㗣疊碧榘⼝Ή烧笜≳ᜂ⅓䠠㥝愺№欂㸲䃈䓀撁䣸瀲䣚ҥ匳̾㭼┄㜌礴⓼ۧ咲刹ᒹѲ⚃纵ಶ◌㾃梾⃙礌㐡䘂惲篺嶣䤃㣝䙼⹼㚵䓡ܬ③䔊漩׆Ⓝ਍ᓿ⛪⏭甏ᣴ䙊㕣ᆾ僵䛊㱍ಱ員搷墓岾壉碮佬ھ当⧒㓣㲾㓎⓶㭜疴㾔䙖㨂渱㼯ל㨔Ἶ嵏䘘㷲帀Ӂ媎Ⴂ†]ᡅ㴦㚰䣈値慌䆡䦨䢄扖ǁ䫸罄᯦⃡烠抇⣹ᨔ㉈䞅繓᧽䳄緙᛺兣䨍㤆畁㧼璧Ԥ䭞⚇ࠬݤ㝙樶䵧ᧅ睄稧䤭᎛՘亍炸䟅♊঵࿭㾆୑㇓乴处畀奸⩌䌧僇䕋畔漙ൕ㨘⫐漇哫㦶䩂涘捅愷剜䏇᫽燾ঔ矦䷾Ḭ〘埇⬺ㇰ乢汅䁗秨㓻‴兜ᨆ⣤缆捕ȑ伢改ፒṘຢ挻䕋廒਌刵壋⨃痘伷ᥕ׺䯢斤䯬䕲⻌挚擕⼒⤢甶䑄⨃ໜ愥㍀昝痀囥ˎ⛌痍㤇杉䥈⦼渶៱冫䱋㌄乘楻璲睦㡇㥶倈汴㗩▷畜渚㹇愺⿂丄ᶽ缗两䠠4䡕៭㨻獲峥䋩繨玂ᚅ翭≤㊜嚱੍奮ጀ悹䝌䆓䮩᪹༔皃੟᠉⿮乮ଉᷙ⴫檀⪪尵㋬ᆝ捗ᤵ剉啿ʌ偉曮㟂⬈岵牨↖㌛Ὁ䵫暟狘底ైᕢ収忮⟏⪑䊷ᆑ㌭উ㋷Ἥ棈埗ா價䆫媛䊕椉啎㩣粞ᬥ浍㿎䪝ᢥԬ㯔殱᠙ᧈŬ⏌動㟋ƞ᎒ᗕᙱ♬ଖ圥演ᶏ㌬堭ⳏ暄牒叮↊喛Ꮎ剥罈掐௑ἕᩋ㙸勔刅ৌ繫ਡ劕拮ծ⪱ẕ糊于㏥垵䅌Ა䨱媑僉⎝殨嵅庩孼䭾卶䕏媋⬑嚙㕌ᎆ䫩ᆹ⏓畧䪦卨ᇈ㳄淡ៅ♏⭴欁ኅ㢫歮氶喅䐪㮜婹厖䷈䞧᭼巵ᓍ絺⮘廥㑏⍬ᨧᒍ䢌宛≋ᢞࣉ璝䈺埩⛊㚜⭻ᩉ洉綞䭆壁冎憖寒吶ႌ媉Ⱃ尅ؖ䎀窤回䫋ॵ寭媭榊炘⪂岽㐑㕩珽廵௬畵玩厙㊏㹬叜寥檎珍᮱Ὥ᧌㎑浶娥沨㥸㷹唾ⴎ綏孜六橬୹㩭前ጌ敹㩅嘵⦋孬嬋役㦌㞐䉞孥目獩ᮙ忝ԫ䱲殭媝缏激竎媕⢊ø竭兝猪侓ʇ儍嫋澰ݱ妭Տ别拽勅ྈᎋ助崣Ọම¡ᰍ粱ف▪┠劶卞䕊⒂媷┱Ⴐ⓲ဵ㓜ª槲жㄿܚ⒂㞂ಪ䁠๖ᔤ⴩槦◂琁棖Ӡ䝒⌱⤜䳬⋒Ⴗⲯ䥖⋠涷ᣎ摇ᆒ⎱᳚喌㖒歡岴Ù澒ㅵދ牁ᛍ⏈ୠ㏃单ᐎ⩢㨹咽⚉Ɗ㨩ᔅ䴎㶷᯼厽県䝰笓၅「ℏ簐㺑㯉灣檋彝妈㝰抻噑⿎潢♃尃瓎罸婒㲣峊᝺ܪ冣ል垖܁庍䍯ᝩ卋嗱㒍͢穾帳曍㮊窈㻝矴潻勪㠱⮖穾竜奭䢨ӭ᭬弎㪉ԙ竢㦝暉律ᩀ冽ࠍ䓻䩵平㺈ᾚڛ屍挏┓✟幹ƻ依⫨㨣⊿Ă婻唝⻬┅❛嵳漏煽✕創䯊㔅曎㛳狏䎇✎㡣Ჽ它歨㑣䆾洓孈㋝岋ങ牆㻅⸌ㄇ綏ዣ绎㾒䝦嵖漽杧㫉峓損ⴜ⍯凓◉㳼㏶宝䉮涇ᮮ㐍⾸唟᪎㦓咾崒⚰㈵ଈ㴀ࠒ㰣牉⌜宪㨕⠿䓻㪙ゝк଍❘彳纻┊垎かࡻິᙷᒭ煏⹲᜾㏩⑿ᄊᛈ㩓氕僧⪑㕓㱹䴎窜㯫䐎匄䲢㼽䭍Ԟಷ呑䢻㍡晼咓圎㾋埮㨫䂔羀噎〫ᅺ擯⛋ឳ➸嫳ᜑ朓ӌ䄒嫙ゕ㠽䲋௕㘫㪉⃶١ㄭᵻ争寺㮣䒈✕⭅㵽㫈亃㜷呓昉೦ឍ㹓䟴䳣ص㰍ɽヺ㑠Оᄋ翘橉㒳⩾ᦀ➉㜽⃐㌒⟳㛕䯐浽箣㏕㢹ᴂ囮㣓૿狣⟫㼝䫿圄孻㟳᥋✁⛈妻朊▔柣㕛Ᾱ⫼㠔ቻ൸ྑ盕弻⿼憘箮ឣ⍾佲㚌ṋ㕮㴁⟑岙⻺㪝囝嘻佩ǜ板厹ᡒᾇ堇㺅㐌㋭県勫㶿➞≙㢧㳸⳻窟㳮᣼㓡砃㮕停牢ឋᆛ䭹䫽癪㽋᷺㼗曽㬛⣿㼀᜜峧ᩙἑ㛋㗋Yॷ☻㭝灙㜄ဝ㴧敎盶លㄋ绺爅嶚堩≹༈Ꮷ㘽犋絿䘰ᆧ垒戜檝㧓㽿㛠㞖㚽෾ሃ笿㷫㷸刉㮺㯋濸秸仯䀝௻ᬗ͋ᣵ罽廰勓㓍剚䩯ྵ㡻㟺⪎媤盉ᅜ凲匟㳞᰼ǽ㛫ᬫ惜㇪㟭㜫䞍姲俈㋇侏儗寳ᒧ您䜞矟ላ獝䞖ື㳩ᗾ徝䬨礇⡍܇曨窧揉稔㟤笻繚⪝໥㓧哺ᗻ㟅㘣烟弉⚽㷧╿䃼⻦燥䓟̗亟媛恿缆⻄猫ٝ攓㜎ፗ摾㡵埱㨁粏䈅⻂笞浛幠㮿ႇ⼿ݻ仰獊㍘䁥俶㖇屝؞໷㫫梼ᴁ⍙㵷绞᧿ឦ秋凝几伜羓:丁⼒爣㱜੨扂爓᝙䏾㬘璯ӛ瞇睧受᪻淥Ḯ獻Ⳟ䧤䨢睇⃚垌滎籓᲍巽噗廇⫟浮䮰睷睟∃⼞糷䭚懂殷㶯໘ᇣ仹㌳䢜㸌ߨ縗羺凨湲瑗撘䷺Ḫ纗䲚䬛 箯䗜爎㟂竗˼殖彩穞勾ਅ῵皷吻檄乍岗䧟毠杸燻些㖊住ᤋǺ樓ާ㻦⇎ݧ䙇㹫ᣟ嘟䞇㋓熘Є弳厇㧛娇々縯ჺ⯿⽍瘗䇝渁瘱痏挛划ᯒ㢏⛹ფ嘴箇ポᯧຓ㴯̟曼勛埥撚混佐強๏◪⴮爏䲹䨉垹琏ួᗭ圀珯џ栉ᬥ紛㝹伔⌇㲿穼Д御竛㉒痢幁物旝㨛㺫畯ጟ渘᭤煿捽⏳῱炏嚜巳挻狹朞⯫箁簓㢞矹ạ㬏㼘㜌⪠Ĺ㧳撗⤝ക䧡罩糀熖忾㘊Ї涿Ṝ椮毇ҝͲݴ䮟硰猟喞嗒㄁忐♻秕捏₍筒㧷圢㳻畷䴞枚橊⾳幽箭楿৽烐ᗥ佾䶝疙䆎砘᠂垠渺檗恽໔耒◢畠ɩ瀿䚾倦ↁ槁噈笅攟⁼〬⧮¸᳙爍䡞൘⸈忍⻫穦撅ᬜ䨓䵥ᾄ䒡炏䐾㸛㐏㻎㹧碧桯╌䀫ᵲ罣㗫燷䖡⾙伂健䅘租杋஝紗䅮ᾋ㲤฾堺犙䮁႕绨磘ᬭⲣ㗐㏤欫峭㒟厡⨙吼双绸寯敠叼戓 嚖౛۬ӄ䚰撋椠䚕ጨ晰䊨ٗࣽ劈焀⚱䟄̳璇䕏䑟狈樢ܨፂ䲷≽ൺ້Ꮑ䌻ᙥ琩䘻ᆌ䶈໩㶠⢦捫䨌㝙ẁ殰扪熽摸ٮ氰嫜样ᥫ步涨່巎㈥ः殾㻙ࠐᮠ厢戫͵愓粏狖䫞┤⠀⦮縪樃愛㈜ส⓸侈䌍甗Ǿ據ᠼႆز娊暶Ǎ᏶Ǡ䍶ʋ牎廞ഛ⠋ν溓硝柠泭ᾕῤ朱㴳燅傡潺吋痔㉏Լ᷷㭍亐籚䂡ʟ瓯᪮䁥䈱买ޛ洐侣⼫ᯠႾ㕟片嶎䤦烃濆廔䔣⍨浝焯右潝㳜ຄ㸱ಥ䬅䡺乙޲ឰ䡵戕ඤ䮗峦喯䫾ⶦ缀䓟溻簂ᶇ⅂Ⲯቀ罻Ζ埐⊱த礼炔䅗װᮥ⻝砗せ悬絿炡剎㸦㤱滗應㪍橀䆤Ŵ居匰⋽瘿娶穧ⷌ䡳慌㯄ᚫ➌ᨬ⁗侅㳱੓佚㰤瘻呱Ț䞸ገ斢碶塓㬲ᱝ਷䮁⁧㜅࡯刖䒘Ṉ涝厖埭伷籓㈀㿡ရି竈↢䘩晸嘜ᖮնႣ䓠ि刱溺㰳Ⲝ价嫈ᬸ簣ᣐ嗫啴⎾瑅䁚ㇻ␈㎮ǉ䕌涨䄢☫橌愍粭࿓䩆ᬥ㞅߀∇׎ᖈ嗢Ưṑმ紹ຍ䎡歫嬋ᗖ㙍䠈ᛗො渭籆Ɵ䏤༌㛾⤦媂ౠ熁䔮ᙟ⒃椗幄ᜲ巅ি䤱沤儶㢒㇋䙘ᢀ縢䶒湓ᢽ扨੄㾑⃸⠺㡢凇䝁ᐐ索綪剃䔧⎏഼㕁ߤ昄粛冇ښᘐ睃䑭牏棁⎟ज䀑䞛Կ喼䄰䑈ᴨ焬⎓䉘潣攃࠯䚑屻䴸咟娯䰉泘䟼⦪ᅁὃʑར⼱䱄ฺ⁮਄Ҽក暽Ἡ糿形琸ཌ】䫦瀀碏⛪٪ᩄ毃潗㱚ⓢኸ侜㜁怛渁࢐ㆆ⚑ᰠ䀲㱫ɏ䓀ᰤ䤼㘱燥₹Ლ䄲◰歘䈲⻕㹘⼿嵥燴㜱㶥㌻屮㇛稆႘䆂撪㥑䓃ጣྂ㛱☧䢵ⲃ儲䝦᭤笽䶪ᙞᒮ紞ㅊ㖩ཇ耉ࡧ঎ⓛ櫴儜䁯䡇ᝡፏ㟖䌎⸤ᄿ಄䧡砹‑㴃䪩䡩禕䉕౏匱䓄㜶䉺曻䗂⺴嶳㦯⻤棃承೸㚡䛇ⴷ牻⦖䓽♴攳Ⅼ൑礊县්⾉䄤᪺Ⲙ⅍▙Ე䇳䂨ɟ擦㶠个㫑௅欼翍勰♂ᷯᰲㅨᅑӶ戶䥻ᵑᓆ䟪殶䧸▇涴帳穩桙撢勏੊㷑慸⢾῔ǖ⑖ᰀ寃礐ᅟᓾᶸ䨌㟚曅䐰㛖ᦊ媱Έ㡂䅭畄ᔝ㖽ല㢉⣇漆ٳ䧈Чⱕⳳ梩偊഍䊃坲㕉䵄楈㡮䧧ڲᥠ楓ძᅄ擡紉䵝圹ぅᴰ♦⌖◜ᓗṳ૮翨官洙൒㘉䟆簃ႏऩ֪Ṵ椂ၯ坢㤋ⶡ䳰⤡ⓥ抷㩴㩫▫湌屓笪䭛Ⓞ㎐䯲⳱燅ȹ咞槅䖃ᄔ嵂⁯Ỽ瓖㋕䳂凑✘檰扡姾䞹ቀ畒嶮ᕜ洞⍞䣊妹撊ᐽ㉼仴♡ᕈ䑳᤭䅎⤘Ꮱ䲺⃁槄〵ྻ傾ᯊᑌ敃滒筙ᒿ㌲ᐖ〺榆λ剼娘⠋᝴䒓䏰字Ჸ牱狒㥖㯧妸⚋ᇜׇṜ緲䫪杏烯቞䭖⚙ᖇ笲ᒘǑ敄—䶳ᕬ㭆睎㎱ਆ㑙₩暀㙺ㆂ操ᆤ嫲填湈㳹㌵畦㗞ㄇ暱幭ᦷ䓑᪔斲絩⑑㴍㎳䰐✉嘄㶸㚑䦻斞ᷜ䮌昗㕋䔚啡ଚ⟉挆䁶⺘ԧ䪓Ⴀ棳娩罏洽᳛扈㎦劦碁⢕⒢᯴䎈ൣ⏑㒭剩಺༉ᙦ禰翨冢䓀䦔ᛂڭፂ棺㉹䤦ౠឥᆥⲊ瑘憆ᩬᜂ⒫ṁ湱挥䈮⏑妁宱㴮燋㥑碗ᦈ䍽差٣᢭፿䡦㸙㦛ᆼຖ皈斳ႀ倪ឪ櫾˶①ⶆ⬖䯅⪴沔Ԫ族ᕳ䀒ⴃㅈ箏፰⸒☉⻆ྸᱯ槖昝ᔟჲ䃩൚ᓉᎏ䢦⯥⼆咹岓祦ᕫ朜䙳㌕Ͽ㼼粖䷚㱙ᆆ⎿于礽䛯Ꭲ繓柩㉎䒲㋧䶡⍙ὄၲ墲ה杧ᙲ䍓漖絅䳿刳䫉㋙➆扽暜█易ᄙ㣸檫ዧ⋓挔⥩㦉㩸徱䥩䕹᜺ឲ憂がᓇ拉獵专嵹吅⌲ቲ祕ᙙᮜ疪澮泘泟୭亾㷅᭥戵㚈刁䒷὜巒硊捦ዋ獡丹⒥䒶恸纚绝擠⼬翓࣫ᣈᲱ珟䥜㔅ӄ亰Ɲ䖡䗼杜堽ᕈ᳂˂㈼䯶┅甄⦹乵᥻杝Ả䃃䋐瓔ᣌஏ犙⤵♥穱暛斤ᗤ噔䣪෬⹐ⳅᏇ㝼㚅澅剱ᚑ䗠嚸厲纂⣩݊抧猪們㓅ᲅ亷䚆奴嘼嶔紳ṏ哛૦䮑ⱡ㼵ῧ⹴▍攧柼咜硫燩㣟甈䫋䦴⛙ⴧဳƯ攻ᝄ媤䝋獏Ⓧὣ⎶⦶⒱〆ղⅴᕅ䙯ቲ竊櫕泑焄⫢䫩⤅౵մ䥣□ᕔ婙୫L午ᢢ⨫䪆㭎氷ᱰᩡ啑䐬划涒㟨㋟Ⴀ瘄䫱░慴傳٠ᖁ䧅ᦲ䛳ᥪ浕㋼卑⩩⇥罥慵㱢ᔵᕪ努劒棍歜潗⫑ⶒ☵強㎵奻┺唽ሲ益慎瓂ኤ㳻⮙⣵ᡄ䆹䵷敇䑺堜嗋䗌狗泒檶⣍㭅⬧䱾֋喰嘶宂亓杏㡉抾䫂倭㮕⃵㭸㶈㖪垦峊獫⫍㓇抳櫕⠪㫹䞴孱⪔甴ᯆ孪僫瓎糑䪧擾灲㷙ᙴㆳᦕ啝柎埼朊㳌㫃紇⬯灝⎱⏴捸ᵻ瘁䙂德̓৪彦笖⊀㞕ⷑ⇵喂㚞祘㚪婚栊ཎὂᣝ䯠䶙䀕䰆ý㺂畈ߛᦊ快䘯䇐ଞ獲ᐾ㐵戄嵹㆗㖕咪寲䨪緎㛙᫤⵼⦘㢭巆⵶ർ䴿壞崺之㇎⃐Ӱ䫚⩭⌕ᓵ≶䶛ෳ䗲屢匋₈ൠⲩ䯐ೣ㓮Ⓞ౻٢඲搯ြ梻Ύ⇂⛛殞⺳㪭⎅使㡯畏ᘱ圕઺Չ⻝⛗君⯥⻥䒛཰涀嚽ᚲ刧ʺ瘒廉焢ੌ樣⫭湕᠏獱㕯曺嗪拪䢎滅㋣拶⾵㞭Ô䀽畺夲咋ᰚ噻⣎⽕ᳺ寂條⍭以⎳⍬业㖮墆奋↎्圜ઉⷫ㎭恗ⳳ䵣狭杒咤歋䖏糀⛲毼渳㏭㹵睾᎑焸㕩妬活⟎ぜ竩氕ⵓⷥᔄ㱷⥺䵝㛥唔䉻㊈㷛ۦ㌢䱭㒍೔℁᭬甠㝭娒泺֋案嚸᫷ⵋ⎕䷖獂፮涀嘍嫆䬋痏痈ᛳ婢欛ⲑ╗⩻ᖍ◕告寺䯺綊竄盔ଔ澭㸍毧䥿䍵ৌ㝽湄䜺ď旜檻᫸ゖÄኧ㢆⡫∜᫰啰䍨䱡烙䊩ౚ⎁₁䪳晪ӗՓ☐噒کᩔ悿儒䍤⺜哤冥⑶夤愶ᥬὂ泣筂⣉⍽梴⭱㖁വᛸ獶ሌ嗡帮宻峈秄સ㫤樓㾍剖䷸綒ⷯ㘇Ṳ婛盪揹⛌㮮⤭㜽⊕ᪿ஋嶤埳᧊奵䎋◊࣯㯉椇剉㪔᝸ޙ啜㑃囪氺⺉ᛝ⅀⪍清㞕墔᷿ݦᆻᘳ兦卺枋櫄曔䋎檡⹵寗㫷䞛嵴㑕堾澃丈结̞ቇ⣏ㅭ哶总ᶓ天䟪ᯬ博⏗ೂ۩䫀楿䵝ゔខޕ嵻㛻垾緛⚭秀皰㫐湛㓝ᶷ᫼掋㕟㑥導炋ኈߋ㺫䨧⳿₍䃖勹潱万㝣⠚䵚厯ᗲ曓⪗呋⻍嗗磹㞀䶨㔇岦垻⢉⿑滵㔮湝⤽竷擼㍯㶷㔛异涚㤋巁庹犻洊◝矄䧹㚝൚喗奊歺ᤏ瓜朇笒涟㼶ሔ␄岞㖪❍崦䪳樏ⶰ拒對⹺思㮗㳴ā㷢朷喒娧垫懔睐寅⾋㉍疷毳愃流琤寶眧渌ᝃ眔嫀ᳫ㼣橷篸ᥬ洬痟尮䠛℉ᗖ㻋㯪氟㋍❷㚳⭽㵥睃剤定΍竔崟⪴ᦵ⸣沗緸䃸䎺㛢墶䲋濈䟋ȑ殏漏㦮ࠕ揽⺜痆商ᙡ䫂秌㲪䈇㯁䧰旎⅕⇽孲綌င剁妧ई応憫፱桰簍㬭ј㾍疋睘㪞箳䈍㷂Ƿ寏橎㐍Წ㈃Ę⦟㔰㛁䤧仗㿕ữ竴佻⭝碭È䣶⨙矐㔶婧疍₄冴㭥㗈糙ކㇰ烿巧眴ざ䨧屫ૌự䛜ᤏ㫃礭濽õ㴷曳怖抛樽႞㚡嗠泀爭樭⟱椊◿璍彞䉧ఏ璙㺴䛚游植椭ⱓ彿喛瘄㻺䝺㞈ₔ⇑䞝ཟ␃䲮寲ᵽ旾ಭ嗑徧㤽矏㇇箅न由ᔕ幝僺淗ྔ㰞䌛㨊㲙ᆳܡὤ掝䇖⑟䝧嶳໧劏ඛ฿䲈৥䝎⢆⋃጗噛ᄙᶃ㜔倱忝爈ᲅতዢ᪎◙䢬⹝ई妸伈㐞摛㴼㲊嬊媋⪐緃〬㉜擥ᏻ่ォ䳧垏䂁⧓ڂ沏ㆳ焗䅞䄕慰䲌㝁璛㔺篈澌嫆檈纽ᚮކ䔇ϋ囤ㅏᓆ㴆䏉ᇠپᵐ秳璮䥒壹㷹්㭸絧ǈᒄ䚰ٯ梄琳♯慴䝵␆伮ᥩ硻ဉ犎槣䘽ᴯ䥱䜄ᶨ宝䴻ֈ㭡䴚焹抁燜➅᧪㹹彮㮿甀ⵊ佸㴒摫㬼檆䧙䜜桸棳㣔啴箈㷴穢㍁䊋油䟕᧠䞭⸨痹呭婜⓳业៰㬆擇眾䪂姐㴅Ọ梳㽬䙜夃ⷻ瞷审啛⎾劘䴖暪ῄ毓焯䁟೫ᎏ㖞壦䕛簿෗燿嬨Ṥ犓繬乜枕僌甴䕢票䉄呈⍾㰏ҷ㘸ᘵ׿縨嶒᭴䴙Ӛ˪䯝⌹㬤⮷❦֖䗴ㄼଲ᜸曎䲪ᬋ䣃抍㬶௑佽ܹᘼ熪憎ᢻ娡熇⺽ᡉ㦯✚᳌恵嘕᷵⋮丅ൾ㫉屆甹㚜᧹䚯椌洓ᕭᙓ幮珟娺㢹焇ᚺ劌Ⓞ♭⮜簹❮歝Ὥோ⠈㮩䬦庾ᢞ⧚⚇᩵㏣珮烱攅畯䰿埥慦Ȿ䚀斢㨣ᴲ晁䬬潐掎嘛乞㇉䄧笸暏䨚牟ᴿ㊫瘖杞㝦㵽౹♹猆᩿抛槢⚕᳼縃竬㣘泥ᔤ㘨㠑炧⼾㪏⨄حᠼ猝煌䥳㽭⍁侑㍤扇榽㺑ᣉ杔ᱴ窫煮䭞瓥窦ು嗅笆兺⦆ᘛᘻᬘ曣䩵㥝恶叔䰩㯉緻窽䚍單ឩ⼊⽋塯᳙攞綉䴤㌌奷澹暉䪢朆䷲熉Ï杙侐⯕ⶌ潵䀧ൽགྷ㦶嚵ᬤ緋㷬嫰ᄗ⭚旒ᇡ枓楻ᓘ◕⩼ᣨ扫ᮅ㣕㔑⺎⻩ㅙ䋶੾亚ᖬ⛟梴漃㕏䭖ଃଶᜠ㪓᫶緌庉嫣ᛱ檸篽囯ཟ按猣ⵀㄕ晷宾㶆旳⛹ᮚ檋捎峜儃⏅⴯傲䃆໠䒍岩筎᧑⫋₌櫗⋽⭫敵啹懷䵽棄䧸堁岃⾣㘦ዕ㬄׈澹㔹枆䉾掄◼㛏淪玃୬૑笝ㆠ擈ㆺ枷㳬⦛丟ᜈẵខ㨖䇚૾毌౥㷅罶ù玄㗞㝘婆狝⋌凞䕸寰淅㡕䙷䍻Ⲋ旜㜧ᭇセௌ峖ഉ᭏䷩㰕焛幸䟬爁✉崴筱䃍ㅝ嫫ᯛⷓ㒁疊䵹榜淖឵᮪揋⛭❳᫻ຆ⹦㔍巶⻺掍渀䪅姪粋福ፘ圔䭙㒙㽅䛗罾ᶑ䷮䞃姣嶉䔌᫜伇ᯉ潗㺽柗Ἷᶗ㻜٩忐矋Ꮼⳑᛧய⻞刍壶ڊ䟚巎ᚱ廔敻㊍ϑ✖㕫ⱍ呉浖ຍㆌ溽㞆刪緛狶㯟嬗㬰埃㚽康決实ᗪ㮻ᯖ瞫爍凙ἀ䯳浫㔕灆䅎䮋添暼帖杛ፎ曞ᴜ殻澜姍瓪ⷹ岘ฌ⚖彯䣻䵎⿞䎛筐滥圭剺ࣹ⚉ᗂᩃᷚ氞篏փ἖䶚〉㬕砋ࣽ垖樒㜋䤮箛孖〲嫴旪➋㉹寇燼ℜ縃㘮嫞洧ᰌ巷㻶ࠜ洹㾞準䞸㮀巽汑左爋፬翑ӹ㰟湙㎡倮ញ熀ḗឈ㫭㈧✍㗘㼛ߔⰻ㽥䳇⮸玏䐑㝊怎湓簍㏐䫡珘ẹ㬝揗剞㮓ขໟ嶾敳税⏱᫢寫潰竍䊛櫼厔ᷢ䉹椁䶽ḹ罕杭⑜瑐埮撜̈㑖Ȩᝰ媢焠Ɔ惙䂜୎䀨埰䨷ᴈ攑㜅㭄⡀ᬫ畃䲉㇞ப៬ᱥ愶乑%挪ី㲿↻㘼哐女ξ侥㯣樯ᙟ℘勳坓娾簃↏䒓櫻㎏氬眃沮忿䤛ᗌ嘼廠矣ᮎ母櫽㯺ᶑ岾庯偘甚單ྫྷ㶆緍皍ᣕ܋䞝滿㶙姷䆸Ԑ秩佥媱斎ဍⷒ∃㗢ᰯ㳓侧祻崑揰༇⼡溧傼ᢜ▸縇๧ゝ競䟻殏∎丸孑洇Ƚ皕㨐柖Ậ秵磮⁛枙揇乯疹慧⟶⍺啢枓汷ポ微䯻ⴝ⨟㚍ᨩ瞳܌ትȋܦẔ瞊䅃䰺℗厴ྸ妹猇䄿⺒ᨍ杴度㇃外卙㤙玹ษ㼌稕㜭巷庝䬴᷾㩃仧俼椛痠⺔㮻␷ᇸ⡑༞箞Ⳓ炓冮烝ᤗዕ暛孖澷墌㏖䗰垊ᶨ疫䒯᷍挐攒㏼㳃㺇刼己ᄆΆ乩㍽緯᭘澈ற䪹㥻〻圍悗໱朩沼璽䗎ᙜស␞⽞㧙抃ˌ埙笕瘘ᴬ㾫䲆攸ଊ涿࿁᱾琩戌Ბ姭݁嶊犠啖₵禈娝亹屙瓷ᗯ䶞㈟⟩彂窻潖὘㾁稀ཧ忨罛⑽㴼⻧䟅渟㣓劯Ⲻງ涪溿壎㵷ዌ殝姦䐗晢猱燏⩻㜜ඤ⽁嬽扗ஏ州丂㙴ῼ綕䬓⥺ឃ毳泾㾐杭爽旔䴙㞃Ṷ煓炎㽸䄛⯹፮᲍櫧⍼宒㘛᝝ᱣ㿚住州㌗寣⛯㡂䕷橾䖒ᷮᝧ峞慛柎叞羆㰉滞㦤翧慾૜帍᠋澞稻溮ᕿℚᷭ噯廯㵫乿䄗ݾ㟶岀瑻美癜㾚㗇⸾㲱甯睽暙䏷䟃⹊猛䂏㽚圎䰚瞣帥瀗批泾ὡ坭崡画獗㇚焞ᯎ眳㬍指ᓼ涚䗻ဈ徇㻃嫎拜㴗䟸崏㸓乧潽⑛ᜅ㯏幠ၧ勖ì䷂⟍亳棽斧揿ᮜ吋㟀㿢燻扎䲙樅䟔漥㣭汯ঽ⾙歭㎤῁羛枯嚟ኄ尟⸷㾝濻⑜崒␆堋弼㏋稢䱟䨐姠ề㱑瞗㽝䶟斁睡㴖篇徎Ḿ愐ᯟ俑㼵痷୥㤱㏹綥帉罷䯶⊝☃௫坟㻍璯嫼皑⏠䟻弡癷䇂᳞焙ϭὀ绳曏ნ沟吝垫庑籛牷㧝⒟ᮯ㘿㾵朅瞍ᖘǦ濤泲盝悖⎙昆㍊㙈⪩掽夸ßⅨ䜖傴稥惛ഫ┈吙䤶梷Ⱌ亦䙠䌏Ⅲ៫吗冨Ĝ欨捑䉊㣀ᦠ㱏ⲃ坽⟓ұ㫂䑯䔩纝伊టἇ〫ҿÙࠕ儕ې帗䜪ᄚ烈ቅ൸ሧ潇䑌ઓ᥄ఓ႔ⓒ᥯⭅ҧ؊伱碉祥Ε䣞冋僪㋔罭湉撎≢碃⃃ۚᚔヶ䡮ℾピ叭ࡳ㴉֣昢†I囀2䅀ↀሣ8⡂䣰ɇཐఢỮവᐬ儺ມ➑⿄ᘬṺ慺縞ょ佷㬔緣』⽩㔷䁆峿㘟䟎弊算矏㭞䔘琀❹㸯噧匋懛ત〕珙朷牿◣☐綌弴။痠狟䕆ᨽ⿍㺕糝὿䎟ผ㑉弲λ熴ᗞ品尃[䀉ₗ泯礛ⲙ㛺瀁㰱疻狗宝༚堑湚絈染絏㲜ᐐ䀝㸹箍儿រ植㰗ᾒ禳撖\"ࢍ∷扖够㱿࿡碩絶ಿ殳⨟䰐Ь罅慷筟㖟栝堎弥紆ѿ䦞昜尌䙊纋篒ᇿ璅⹒㫠㾄Ί稿明⋹爋德ጝ簏桧ờ䅑Ḋ凬矃坍廯䱇筽犿櫱岏∴昜灋㳠⠊☮☬彑࢒絈⌏熙䦿啿ሞ䭰⠛琐ᰎ㿺ᨩ当㺖䁍稻ǟ池᛿߀嬝纠–ᇄ⥥濊漠ģ崥增猃昏孳⾖壜㸚㼵䬏濨⟑潞庴Ა㮩眯摢䭓း冴Ͱ#瀡矾䜠ⱕ∡⦝ˀ倫Ⴆ俣r徝繹緵筨௠៏䂠凞∣䘘䠪䀦⁂忍灪ǵ緈߿璛䶈Ęǀ㧡䱢䈧䨬灅䀦ᐸ尪ȿ⥈੯拀╟⨡產ॢ㠕ୣ2㠬瀰壞ͼ䢈ⓠᗀ㬠溡㴝稦ఒᠹ㿴䂙㼪ŴЍ竰ැᝂ䉿朣⸧尬⨃ϩ㎼མ猏粺筚燚渟䴯༡ၭ缚愐࠻᷷޹㜧Ḯ巶㤭疓楟䤃㐡䷼Ḧᰫ䠉ጻ恦缨䇂槗節నᴰⴂȞᴢ稥倔ᠲ紸䂉㼴䇷緍穸௟板䆞ᶡ⥁ᠡ䠣搿ᐭ悃罖㣂絷硫牠ᐰ㫆⣡甝䌧⪁о㨼ၤᑐ橱͔٬໰ᛏ乀樞̢᠘䰫ᠶ䡊恦⃘总ϒݿǸጀ⾀䅡拝㖙ᰖ〾揰㯙漬庘ᵛ笍痝氟侠昮#䦘৖࠹䷬᾵澌幰̧㏶焠ീ↟ⅾ嗌干㰭㥈ᡙ䃕ś緦՜ీՐ㘀渡碣㌦㸬ⰺさၪ愔䅔О܄ᓸᄀ㠰繡Σ撦䗄制㡙थ悬ȗȿ⣼ନᕨ㉀櫤ঢತ帪ሳᡃ灲⃏䆼䍋竌໐Ố⾰恁岢₧瘯倵惥羯块绍̰笹癣拷廟ࡢ楼ឺ涐紋㏼䮵㭗渣㲷㭬㌚櫛删坡䝭㭘஡਽⦬⡵悩∞ΉښϿ洐㙀獁瞣ध昮ᠾ摛灷ჿ䅜䌽簒໸ᔀ⣰塁礢紤堐శ忴炈ㄎ㢲䏦ݪඒ⭈⌈㣁畹愧椮䀨摕⡫ᄕ℩䎲Ғ๸᷈㮰䶡b㦠爬਺р灣㼴⹬̣筻㓔ቋ嫰䞞ᑜ唥礐㨺烿䂑㝡绎䐌碿፫槗䌏♾ᱢሚ䜒ョ䯥⢴䁙Ƅ䌓ߠ્ȸ㳐䣡烢挦〉⨿ⱅ灴䁕∑䍹≆૟湠═嫡䲢§氬昲7ゑ僅繧䌴ض๰ᚘ㴀䘁䮣䁧ᅄ嘷㡟᡿冋愴冏߾ీዸ㍰箁ଣᶥ用⩉坷塶チⅆ䋛ᰟ焼ዠ☱ᄎ痣炥✬∽恙ࡱ᝾暄䷽棚ฑ月◀䠡㚢岙㾕户瑆圯⃅ⱡ䋥稡ਐḤⓐ栱ണ绑〬 㱉塣炥䇯䏬ۿ痴Ἐ㽰栁䜣徧㌮ਿ籋悏ࣁ䈜⍄抶૜ᧄ㯬␱祣⋲Ḯळࡔ③ࣙ䆯䍻݆ऌ᪸⯐绁Ợ䂧ク瘻䉎姄Ⴂᇰ䍸߅炼ᩤ㛰甁獝ᑧ⭦繈Ꮱ㢀䃁纸䉂磑฻曤≠䓲ソ卪䵄』偻䒑愕縦≠䓲೜ᣏ壨璁元ㆧ瀨䤴籉に焋ᆏ䎙ҁठÄ⿐瀁䓃⩤⤯⤺䩌ᢚ⣐ᇰ⋋␉໌ᗗᘨ捁ৰ晥太䤳硄咚ィ↵⊓ѭ煻潰⻷ஞ㇣ҙ㴩最䑆箥ࣹ懶Ⳮӹ獅潤㦐区嗢䚙䠐渱Jᑻ夠愯Ⴒ䐶क़ᐤ㧈戸浃ᥦ洁ा埫咘䣤ᄶ⎰䔵ൢᎄ㴨璲ೣ੤缮഻F咈僚再⏜掽చዴ㑀喁拣浥欫䄽䁆瑼ホ冲〉䝩৴᠐₈綱䍢㡦䕒ഌ᱕羨䜫漅Ϙ磚珔ὴ䃗„噜梦ᜭⴲ࿲㑻㾇ἀɕ㦎৛澨㙈幨⿭ᅚ㈖䔉˹矕Ⅴ丽঩管㌉࣯䣤㊸ক琘呣⣫⟤࿒ଦ㼉ḆÅ൉斥嶿╮夵匨ᑳ䱄⋥࿗ὣ㩼焥碲ഓ挿專炁心⃧纬ष⑋ᒒ儌Ǚ緁䞹ඦᛸ㈈䲱䒃磤➱ⓤ瑊ࡡ供຾䎱壟㈒Ṥ㟿˱᫣呦͕秧≔宥ភ⅃綸䖠ஃ⏔㚸幁ใ嫥崤ᴰ䁟Ⲏ䣊栠扚䓜བ឴☸䅱殃烥傫䤷ᩙ㟚᣷ᆸ捧Ցတ椷吟ṑ彂杈綨ḇ泠Ᲊᣀ焬≷Қ୼ᜨ≘䵑焣ℸ᦮娤ᙁᒏ₢㇩⊫Շ୚ᒌ⬐硑䙣䠚溬嬵乊摳椞刖戸ٛ඗汼エ傲扂淥拁渏乛忟䢵⑮执ا५昴Ⳁ梡䷣ᷧ䫔然㦾ᱩ烤燇⊡⃇༾ጐ㊘䗑Ể烥窭䤺⩆ឡ㣦ť揭փरṼ⏕╡⾂㯤殨☎秤䱨⣅戄捫䞮ૺᵬ⟰滱㧥左नḵ穀㱱梴冠执䙕ਲᦔⓨ瓡⨃⿧㎯㼷㙃硶愗凪⏌⭿ౣઘ⼘瑈ᔃ䏥ť㔰㙛᳊㣸䇽≕Ն૴᝜␘剑፠๥ᒭ⌵巴㒑⃐弇峄墟爡ᶛ䰘栩䊂⢧瞮᜸㹃࢒圱晘捸䕧ྂ᥀㩟Ბ嶂㱧ຫ焿⅚⨣碳ㅗ䉘┰䬁᯴㘐弩ⲢᕦᲪ唿湈炆Ӂ煦ᐅɐ䶑ዢ⦤弡瘳࠙帨朽Ṓ摯ӻㆉ䋒݃਺ၘ㨵⢩᲌㻦垯畊嗾ɳ䝯ㇻ抟禠䠳梷嚨䎑␃⩄h䔱桗梔⢹ኄᐿᄲୡណڤ偈㨳䞤火‹㡑籬ヮ२⏘ⓁษᮄⳈ嶩Ⅎ乥缨悰乀扦䣷਎ዊ❐並ᔤや瞩㪳㹆犨␹乐ና⒤ㅁᏛШ䥦᧲⑤憑ㄳ捤⑬㘌᛺⊔⽃圓␄╱ต殅䏉⍡‣⭚⚪㨈㕬⁫絝児˪☈䰾ኔ㒄熩刂ᝤ㐂崴摁劝棆䥖挆⛔䶚Ṵ⊤硩樳睇ᱬ㲺偆剴傯ৣᐊ䜛બ᪌⊄柩⮃㏤婩㴺๳Ҁ䒯儱ቝ⥏ࣦ᠜ⓘ䛱初卤䴒耂Ņኞ撠共呀␿೩ዂ㔏ŉ碲䓇䠐眽㥙ʎ烘凅ኞ⎴亥ॲ㰴䁡㈃♄↭ᤱㅑ創䔂兖Ꮸ␪࿑ᨔ⼄睩ᰃ㵄慪椲祛ɰ擻䄪劀䞬仚ᢪ⚘偩徳⣄琷⊴奁抁₨↋Ꮋ碌䤗敂䀃✡⭼筇眒笅╉≪棦熋␏ᢙཾᘄ㷘戩䴲Յ澵䜸㡟偯ⓌৌᏊ☒䶙ᩄ帄墱᠃ᙅ微墶⅞⒀ᓉ⥊⎅⛰䷞ᔒⷤ勉惲⫅攮⪶᥀⪇⣍⥓ኞ✇ഞᚪよ抉杂容捷笷㡢㒌Ԕ㬁捗䛭නᙪ⻴婩ݲ磇儯伌㹂䲖შ爇挶壯炯伴⭸孮⹳勀祮刱՘沞Ԍ凷⍆⛒ອቢ㙔糩磳ዄ㩪᪵㹄઀㒷উ刦▦唑ᬂ⣨䴉硲珄୨㴳乙瑾㤟䦁Ꮻ◃ਞ᪊㧸竾穲嚤ቬ㚶≙ን⃽燿䑩㠯特檒⠇਑皢均ࡑ岹㹗ᢒ㒪䧉厙⑦ଭᔑɔ紉曢彆䕭炷്剢㔕槲卙▎䮵ᐺ⯤珩尲斥Ⅽ⪳䵀牯䓳槢劰擦䬵᪦㬔择⁲矄煭缵ჶቸի⥉ⶻ⚞䵩ᝰ㔗͡⫲璉㉫劲湖ࡧ唟丣瘛▙㎅ᣬ⶿┪Ⲝㅙ⩣䔇䟵瞢䒉ㄿ㱲㥨极⟃᫄ბক㈦犑瑋᝻⌤夐㻵ᆔ暁ㆧ杌㦀ˑⶕ㕘喨㉫柩叙ஔ䢺握㡉瓽ᄦ㮴吹䧳⇅慫ᢸ㿽ᱴ撠䨇卨Ⓨ䤝ᔟ䔗⍡ኢಪï〱⹘ʈⳟᅼ㊩䝏ऍᔊ⁬瀡柳炸䢬窷᫻檈೟⦃吅n䫿憺⍴䛞ѓ祦୨庿Ṋ岄⓵䧱ጧ奞䨳ᡪ㷸䳱矲ᲄ术኷幔័⤚奭Σ䙑࣫ὺ⭌梹唭皹㮬䦳湘䡫䳂开㊼➎䬥ᘆ☬侹䅳欛ᾯ碼⅙઎哋槛Ꮯ䙑䢝ᜄ◸䜾䷃ೆ✪Ⓘ歁ᚇⴏ樉ስ㨞䨰ᶲ㎄倹㐂Ⳇ抷洳噝暘瓯᧥㈨栒九ᰆ㖌祹榲䆇ᝫ粳孚ީ哾妱㊏૗甗欶♤桙ᛳዹ孬㼈畊ɹᤁ绎捻䒩䬼怫坌歉䇲⪪搫眵扛٪㔙⥄㏳➝䶣ᆱḄ復Òᮄ畮ᚰᩝ劆ᔀ⨏㌪暝作᥮㲼䈉㓲䟅幨Ⴚ硌窗擊娂匌䗱䷝ዒ㼔䑹焳炙呪沵㕏嗕筄↩㈴❅乺ᮖ㑈緹୳橆⊭掲策牶ೖ㥥㍙敮䨛΅㚔惙੒䣄᧬庲ⵟ⩠ᓕ楌狚◭䧣Ꮪ㨬䙱溓僇䧫玾ീ⺍Ქ楂勈擁䤫᭦⬨䘹Ⱳ໥ׅ∰㭑嚈㣒煑㏖➛猀Ḍ㌌敉撒⦆凮㪳Ő㚅ᣫ䥯㉠昃䩉ፀ⪌绎᧓ޥ෨玶䩔湵Უ摔爡春丷ᰶ␼緙暒呇ᷨں睁㙷洊禾玨暆䷭ᰖ▌䟩⮓嫆晬㎺ड़⺘㲪槍⸖擏ྒᑤ㤌䭹扳ᗦ䥬熺佘䯕泃幇ጎ昩䮯ᦶ⎘癙ㅓ侅绐᮸ౄ亄೒㨝琐攗䭃ᱞ⩔悙◳咄䏭ᚺ潘⊃䒮秄玐栔䣭ឦ㹰ཙޣદ䫬㘿㽒䚃紀秭犟䠺促᥎⾌䑙ᦓ┤筫ㆵ幜皕㤕禒崋䖩㓯ᚶⴄ嶉崒暉筮᾿⇿ປᓂ㦎㉽暟䮗ᣖ⏼渙䣳殆ᝬ涾ὂ⩷烇㧵≋晿丟៚♰埙Ⱂᓆ欫暿Ʉ㺅Ⳇ禚區ᖶ䪿ღ⩜抩㱲ⲇ癴°坂㷏᝻⦨珘杫䨋Ꭷ怔擶玳㷇ᥨឿ坌ڙ㴒Է狟朎䥋ῡ㈸僙摒⣇㛩㞾䍅䆛糷০狋枙䨀怞∕࿙㡒̆桋县⃆溕ⳑ㦁猌᜺䪩៦㜻ಥ嬬෇ᬕᨃ⭍乴䍺煔⊎朕䣰徧儢仙㲲䡄ݪូ▸㪔泲∈ጬᒙ侀帞⮼䴥笓甅䟭宴杖慻㳶ؙਫ਼昴⥐山㠜殥գ㗀䩈塴ཊ慽峱՗古ᓠⲰ囎㲳ᡥᾬᄴ⨫䎳矮⊋㒵՘㶟➏䳷ᯞ⌼挙嘍孤瑎㒇䭔㪙粢䗦௽更䭐厴㷂堥享ᔶᷮ呿ネ᪃䊦兗犺ថ⸟ἁ㪼枥努㸷䩋硶⩇冀⌐⇡੐᤼䵊⢖☰獹▫幥≍⾱歒ㅲ⳼⨊猲ᔏ佫ᓶ↴匙♲廇䓪ၹ䣀⩝漶ㆯ㲈⡉䦛棢哬睑⿝㳦▪᢫၇⚄琺㼚㊰娹䤱⚥䓬匈᚝㋦䲇䬻䋱ⱡଵ૧ሊ㭒ⳇ愆㾿⠠杓☆牉䪻⣝亝⌍䖘Ꮽ撾䭋ῑ↢䕥؃⚥䚫᪻ᝒ≮᢮ƪ琘㭋䭠墒㳛ۙ栳椅໭<᭐纈泬暋஥碌⯈嗑⪢以䈓ಧ糨޺Â⦓抴ו㋅撤⦩὞⶘点埳ᄴ䥯䖺䃄ঊ峐╩㲉▖䫷ᴮ⡗⻙ѫ劙ᅈ䟫湄㩱勖׆䯛杘ⵋᛖ㯢䐙孫⌅㵈㩻Ú㆜ˈ奺રᕖ侧ᛞ⟲䇩籂⤆晌橽济婥攜Ջ૦摿࿫Ᲊ⁲岅᎒শ癏綾ᓗ慺㌛◸吚ᘚ⾗⑑⒛⻅冪㭇䙈⎹绩ກ澁樰䬆ᕢ⯿ᑖℜ睆᳒憵㟖ၰ瘰五㌖礮ୋ摼⦌冉╰箅➫ᶴ忪呶罘二㋪ؑ䪶擘⻘墚〢殅䮒‷ⷨṳ⍔媋抳䕡ଊ斆⽹ᝉ∌䊙礫卙ℕ๺秾檚㴐☊ୁᔀⰻᕹ⿝〹喪疷噋ṵ潙妅狀؛䪫♪⪀奢┒夥ဒ䘷佊ⅽ⃊煿㲻䗗䮗ី䢜婞⴪巅៫ᐅ幎㰉䳓熈⊷░ᐃ撬ⷦ᜶⯒罅墫恄䃏穵䃖䩬犥䖟௓㬱矯ᬥ⍂䯼抲★矓ិ䣇ֆ拜ᕮர嗾⸠坡╒䞅柪㘷๊慻᭎╩劥ᗻ䭏ᘱ⻭Ꮱ㜂涙㾒༵哊㹼罞溋猍ᕃ≟ᖁ焖濹わ々癒ַŎ⡺ӆ⦄Ӓ斈牋ᙡ⻰弩ア捎埓㩄჌ᢰ棆繰ʫᕖ䯴坹ⴰ嬞㦄槥Cʵ䵌䊶䵙冁䢲ᕂ䬞旿䵲嬵⫪䐥䂤倴◬ᬄ⡎ŷ犤טઁ晇仕ᓎ⥢夅⦪౴綬皽盿斔኶ᖣ䪄夥ⷰ兆▒痀緣␴瓌湺䫂禕˲奾்ᙞⳂ墙㍪猥㟫塴䛊㙸勀䕱ഃᗤ⭺ᑭⵢ剎⍪睥ᩊ୵棉白狆ẍ㒠喙䫺柙⣛ᑹ㞢忑⾫㿺᳊⑹◷ᦊ⊸ᗕ䬔៶⼪埲㉊伅᳊䐆⛌↽᫇㖜⬂售理嗹ⶲ哕㽪䂱䚪歴䆨海惔䕰唒ᕢ஡撨⤦宅⥊簅䝫䵴᫭ᵱ櫎ɩ沠▾䩘圉⯥ᜱ㫔嶶㹋Ʒ晎橳ӟ熖Ⳑບ猚呦⯼ᕅ㭥㰵繫朷⇊䕷㳊ಞ⫠㗢ௌᑅ⹜妭ㆊ姥ⷫ峷᱊᥷ۆ禆櫾㕑⨥囃⨶庭㾊硕惜๴置晵ݙ疜峗ᕃ䬫ᚙ⸔岕㓒堵槪ၷ燊䴻әㅯ⫑ᕇ琔ᑣ⼶婕㼪秅忋ᵤᗈ兴ۈ啼੗凰ல嗉ખ動⧈䙵毫㴇㋍箱㝏䶒㊢啓⮖哋⠨傕㻪癕⃃㊵⫉枳⫏祤坜⹊䯎喕丌傱⧲崎㛊䆴前ἰ⃗喂ኩᖡࡱᖐ斆ẳ嶸倶⚰╅ਓƋ䓙傹Ὂ☍Ҵ㐎௳Ể౸祅㺃啃㯋ᦺ坢晵❭㩕ᶵ䓒⵶ᛩ㵸厹㚊׈橍፵曑⪑⋲奶䨡咛ⰶ嗱⛴滹⏋㐇⑊ㅶ㹷ⶒ˫嗾䬭圶⪰娥∊砵R㫶ừ᝻㛑巉粣儭䮷嘻ൾ垙㶚䕹ₒ倅㷎⩾囉ᶆ紑⩟૽◚ⱆ墲〲窅᢫撻䧋嵸几嵿Ⳇ爋≍嘀⺢婅⸊獕䬋䓑⍉摱竓䵤媵畜欱嗖ⰰ吝㰢婕立㯴㿄彸ᣐ綌䋷ᕇ氕咙Ⲋ嘅㾚嘕ችུ䎬ॶ๋啦䓅昄㸍嘒⩾偣㸚儭垊俧巉⍻绂䎟竊඾㦩䒽⽕᰹ⅲ汙懫䨄♏έ㫞㢓傠敥檉圜⯆居⸲挅惋䮴姎䵆峗ͧᬁഡ樬垭⹲巕⮚凥る⋷ی㭼嫎捰㬝楁樠ᗫ⹁徙㾺朕▋寷㷋ࡻ⋑ᶝ૭㖵⪓ᙶ⽮埍㵦怵ྼ嚛孯ヽⶼ妑㫸䵁䫲ᕓ⪞塃ー縭嬻ድᓏ磿睃㵴䜒෪止㙅⣽ᜃ╊䞭⊻⭷ϊᅻᛁ඘䛒ᖡᯪ㘼⢿Ἵ⵺岭ఘ䲆梉ð彈▛㽂㕋狀㚑⦡工⊒櫦⧫楗璍ò᧊䱣᪼㨜ᮟ㮸浼彝⩃⌕䢋ࡶώ੾໔⥪䫈疪毄㙴楆䐍㓊樅ʻ畖ࢊ䭻ۄ㊏䛶䶧ᮒ圼檺吳ⴆ䡭஺慔Ꮞ㈁囈ͯ啚ൌ㗮喽䵞很㕲䦅ഓ㹵㏪橰㇅窘ڱ妊氹㦦甪怊㞆䑵Ⅻ叅媈⊺⇑庐✇ම⭼㐸⧑宓㑦緭⚻歴媉垸᢮広䜜ⷽᩑ✜校彥㥚搉㲋㎶傍䂁㫉䍵櫭ෙ樦㒄䫆埃⁪浕介玷㫉᣾⻜᥶ڱ沣⯷ᔌ澑唭⼆煭汻᫆熌塵孋玛汫䷝ଝ囵౉峋㇆瞭暻⇵粍⫶埿疗竜⶿ᰘ└橅堓㬺呭ᔊㅕ仉⣻⫉⦂䊴祙櫎擄渂崫㬢渕䲺⽷傈᩷ˆᥭ曅ⶄ婵㓜氚坫⛶涩ᆊ㕗এ⋵竓୮䢧䶊勸▍⽵凱㍶淍䙻㵕䇨籺旑⎗猐凌⬵ᑈ⠢傍▦凕Ṓ樴燌⃲畁ޡ᫋㔨ፅ㙟⺵僘䈒㙥Ṫ硔䦌䛼乔憟䛨瘏᭚㘆桭嗅㻶傭ᓻ᧔䍬ᥱ䷛湸㪯Ա歄㖰欉僒⻶劍ݻᅔƊڎ旛䎜ᛖ洰ᮩ喢溡呕䧊反Ὃ⛷暉૷ן㹶Ქ斬櫶㔣叩嚞㐊崍簃䏗䶍໶⧝㭤皬ᗞ毎㐮毹娃㵊燍䩻⛗ẉ⻺ᓗ筵嚭ⶬజᐶ溽埳㸾ẕ㊵乶㲯㩴᳉Ṯ窭෕婏垕䧱呋‧ḍ䖻ٖ䚉⳴㽊⭹䚹ⵠ㇋圞㎆ᮯ匲扮∊㢶劓扼㍑^炩㫢⡩᜗⡓᱂䂚眽橪懂娖䣏ⓓ侬愻ᥳ欌暱㄄咎䁿᛭ᅬ૕檌໿ᷞ掟䛏疠珍㑴櫵嵻ⱌ掞㘻͖揬Ự緛ݻ૑䔩᪋㔡ⳣ斛㪴䛅㽊ᥖ嶍ᝳⳔᮛ欋ී審撸䫳四㝮䜍⁫浙ܨ૳ṳކᲫᶵ尟ᕍ矣宇⧊䦍ᎋූ㢈඲䇐ᕧ㚬വ毛㐭⇡埻㏮拍做ൔ巉䛱ṏ杢༔ᖡ㬧޵ⴜ崋㭺傍搋禴禋ὰ⏋⎄ᛴ䴲㢏嚈ⷋ徝ⷮ䡮ᑻ俵廨䛿䯐殁⺸ᷙ⪳ᖮ瀝墧⊆挑㸊ᕷ⬈஌ᧂ䞒曗槀娺瞢漕嚾⚆羆㦺五ᚈⷶᗑ筤圇淆᩠检䳑厷㱖䠽౺極ㆊᗷ峇᭡抠᷋剼㞎榽垷⬎壵⼺尴䶊㳽◌稭᳘涚㰓㘺䳣ᑻ䀆濍㻪䃗ي畹௓ᵻ坾⵭㰙㜹氵怋㾪秕姪偷૓◾珎涟㛏ᵜજ瞺浉弧㝖擽羳啔䈉㽱緛杯糥浆⮷㗼⣗ᑯ❮楽⩊㙶嗉⇺ߐΘỰ嶰稧ឪ榧坠⟕᠉ේᠶ⧎淳ם啧ᛴ嵧㪈璽梻ᡨ㥮䑎㵺㽤ඊ䛹叐佩⺲㶅㫰敮榛徳㌎檍毛槔⦉䭵ϗ睠ぺ⸗㭳ᛧ⴩冭⽾杝巻崔ㄍ珲狂宊䛼ᶴ᪂畄渢姗㻘掽ছ五ⷈ揰棤᭯⺡ෘ竾瘻椛傓⒎儙㞺翗紌㷳埙睥἞崦筟㑐䧇劏㈆宥窚晶ᨌ毰篔侕્淉第眥濍块◖崅Ϛ̕╋⚵拜㦈弃䤨᪲睗ષ喳㘊癝೚卨ᶣ䫵㇂睾Ắ׿宎瞸⫗圵〚盍傋ӗ渌台ᯝ瞓嬐ᵿ㭀甝湻Ὰ㲞慵᤺吕渋៴௒垃䫨㨓㭽ᔊ〇式⻊沭⾚'኉煼䟆筮滒ᶛ㯬瑂毴咫⩯⽽㟺琗后叱组㭠Ạ巩窇眏桋᜝⢖䱕洚ᨖ䣮曼䛂㞖廰秨㮇瓰㉓字ⶶ劭ጊ爷抋懸䧊羔朆緤疇姗湡凿㡖䐕瓚巖簈൸埕暍✟㗄孠ඨ洿埑⎞䲕悊啖ᎊZ组⍽Ȓⴰ㭭盏殈哠珺圝᠐╶疊捸矆罯ề䷧窘㚿澕啻㩎嘣ᇣ堖縌恲䟚䵣缉ͧ尉噂温沫㱞湽㕛Ε嘎෰柖ށ㼋㵌ߞ㞳橭Ὗ⩞挝䉓怭ឋ᫰悜䚔Ǥ緥竹皷梯ᵗ㪦儽ᐦ旗ᒋ嗽旚枓۸巌᮰ౙ漷倻⏎媕伛∕琿⳷⏜Ꮃ᢬㹕櫱ᔃ烤凬㠫㧔癛檇ԍᩫ˫縨樾瘙ᵡ稴瞎妳䣁呞ᖕ敚䟊妳⧭琯ၿࣾႺ໯⬔ࡕુ綺㕁瓸⬌七珤߁⚝ᐭヰჲ֠䮭ʴ㜠᩠瑁⌡␵殰⾝畷጗偆࿝ᜑࡋౕዣ㐠瀲硑瓡២瑓રËࠒ挺Ĭߜ঎䟅㲘ຐ‗⨫第啿⇸๊㶆碄∸㋖ᒁ䋴熧ᬭ☹᮫ᢒ焘洉䑟䀴⇝X㑶֒䌽奒䲖㈸㝶篪儓㫯帼㫻嚉䳈㉕ᘫী抧粖䨿଱ⓘ厪ሊ䐂㮁箯ࣰⷹ矤ເ୐ጢ娻琈叔@檌⏎䆨ᜡ۴લᵄඡ䐠⿡ጥ搪䠪嶈ᇺ略ḋ堃犉ը磰ㅣ啒┚㤈呟撉अἥ࣬⁪ෳ獈㒆⋁哃戋㔭楏ҡ搪ృጂ⁁䄕䇒⩱䬊ښ祃⺑䱣泱 咖ᱪ籆甶榌狒柟۶ġ禝ዝⳚᡗ繩␺$H怺悂ၝ憙䛨暰⥨岡毑煥澩㣬棢Ⅻ␛种఻䗔㟟⼁峪棽⟹˦㩞䨭椒䠯⍽⣝ໄȔㄠ࿱渔昭㒭ա⒥-ሷ偆⍇Ē⏃熳ᗨ樏㌽Ⲧ䵀ᔽ摜᝿ক⒆Ⴂ接䞔ဳ噩⡮䎃䐡㐘焽剾坪❢䕗儖㎺㯄䜌㗰濴䊤⣦抹✒甃ࢽᐾ砡墓屚ኅ䆀̓ӰḨ欝ᐥ䈃ศ⽉ᄘ⢄䠬䚫෷瑠ݠᗈṌጡ痁㘼牞䢖Ꮍ֊搖凛ೢ᭳ὸ殮瞃ঔ#硻တ冴ㆨ确䠃ᦂ庣唸乡ࠪ倽ૠ❠䰱䜜暰笿ฃ碼䪄䀣繞⩁恮>㈐䝤⢞ḃ勃റ砃缋ᶬ㾡創琳塑偃ï䇂䖔㞴ȸ⒨ᒧ䪮㙡ş䒚❻桠䡪᧷ర䊀в೑䏾ᡇ犇崧㢥ⰲऑ‣ಙܐ侭䂷Ⱪ⑸楅窝᢭ᨑ癘⊖砩৒ጸH䱋烬䍤抁㴳ҝ౬☦ㅐ儵䓢Ꮀ➹䝡᮳ᒂឩ禨繇㲭ᓦ࣬粂僭呾ᴥ⇐丗⤌㗧⩠㸳ㅚ⭀怡堦䨶ᐿ঵Ᏼ✇⏩ᵂ㜠Ჩ瘐㽇ԡ咹䣁劝⣳৿࢚♆ɐĂ㊰糑瘃ṇܚԠ奚篸倧碁ፎ⟒䁫冰ெ㇩悽゜ᔬઽ䥚琦.砨ɠ䊠ගᕀ➐䒡哃㔦䡪爰ᔂ䨅ጾ∜䱩沀̈́ᵱ屳癆䩐押ᥚ䢑䝽㬊䢆⟲䷾ṱ䪆❉楳䉪ኮ暼ᕑኍ壴䨁ᴥ❬搱ᣊ㘄秨ླ獆慭㨣㢥⪆哽⦦卭♺但ࠒ㑤慩灳╇Ⅿ㪿Ֆ柮䥿⦦ጪᔦ䱅Ḻ㷄煉璹⹆♮⚻║䪃仆樋Ꮔ簱ಣᢷ†ಲഇ爉㩮♪䱂Ầ㹴碸Р㹠罃粻䀮岑⡐瀠Ċ柰㶠窽䐇•ሺ刋ᦣ䟒⅔ᩱ丂ୄཀ๡沷ܺ稤䚂哪硌慜乴䎊㞸愑燰ᰁ絬武䀠ᪿ⯗∇㩐岀㩚ᦺ䨈烆ᬃ䝡ᐥ縦瀧砧䡮後纒晄ͣᢰЈကᦝ्㚑縣㖩㔡嘢妳′Ƿ͙¬෸༌⻓秸欘⠤氉嚄ℓ䃭ĝ䏎ྮᡪ⩌篯᭎ই⦭▻ࢣᚂ‿怭㎪暭䳋᭶㇌械༐粆滁糤ɖ⾱၂做䃑Ȇ䉟盶ㆿ᝹䇘綇䚢඾栂㚞唙娐碶枃卻ᷖ㑨ᘒ揓㜣嚣䎼嘩ຐ硉ݸ琑朳亃䋜㷤棤ఠᤠ㎠㚤奐儩ഃ爁⎈❉ᙀɦㅎ䀠࿀秸㏠綪侴ᡤ㱜礹䴨咇棭Ẽ捜ျ೬\\㎵曭䐂ښ㇒ҹ寳g杀⦾㑛庖䴝᧧᥾䃇体ᵔ૬笠☀⯆佯眸ᙘ撈磿ᨁ\"枩ㄫᦖ㸗෹劾྇䢲▿竭ᚃ㣿娙㎡枵乨ؾ㻌獹劓ᅜ㫭疸᭔嚘洐偳㏙朹␇᳻ࡼ滹俭匆ƭĻ㔁⯃紝冰Ế朜ዎᨖ䀜翹䋓㭁が喽Úຜ峤㧪硱杨㯤ըڀݠʓ䚃⻓Ꮍॊ亓煚㧬玐ᘰ⻋珮㢩ᔥ熓緊ᡌ桽⽗派䋣哦௬᝸⸚䊳ᔤ粉睃檰ⷭ宻幐優㴗㧴ጺ㍤⥯᪦㩜瑸礓㥧࣯➺⥖䚑ᑙ堭猼緗䳹䴚㵝㛦ɳ㚧⺠憺൲ᩊ䟎嬦ܚ淬凮᯽橄䕒㞀䯰`争伲嬪䁋璙泌公֬Ჿ傇㊑塝ध伕␿汙㛛ℙ或ᖇ孆㑾漨㕷㬖瘕㎋ǔ崊痳㛔䄛绗琛◼⼿㎎歧娴ྫ狝㚓类昨ং塐◫ᇁ២⻧⒩㜢籒▣佺༔月⃸㿚徇᜛㜃ᩩ囘䲏圷⾖忝⢧⤔੹◷ࢄ䄗㻒ϙ䷍¯ᶑ㳧䋅渫㣦嗂橹丂禡勺␸桏処畆உ㢩Ꮕ瑫Ωਮး基僊彼崔άᩢ࿣欨㝻⼅湫฻涗ቌ痻䥋彸㻈终定൮ 㵗夲⻫泤繏棠Ӕ㦅勷惓䬱ᝨټ彙寲毯ⷫƶ嫵ဎⓜᦃ沄ۑ䬭竆㕗澨嗞㗞埫⟋啴ᙾ痰䢎宣ᣦ琟✰ˈ嵪ໂ搠౓ⴷⷴ瑻睓ڈ㳡䗩Ꮢ䟄䴸䄾䀘硼ⴓଷ毬┌妰據暒壛ஒ㩸ɘ忴㺲ץ糍宧䃏渽稃᪼૧㬬䐧ᚺ⼼塯序帵䝫䑶漬找峗㒜๮◲淉檣痤檙㦠曮矝㭚华吻忰࿗㞆䇇緧媔࿲玟忀柁摩䶷Ṏ憕乑>㣾既䳺嚁Ⲽ念㚡౅秫⍷嵌䵼䬁য়匃㛡䯸抢್溙㣷㘅愽瑛Ꮄ䥿擓࢞㌑Ǫ⭞圲຅湅䛒極健öஸ䇖磒඗拳戨歡ᛃ⺰ࡕ㧖̅燋⮶䧌瞉⛟㏎㹲◃疯᠊疆孻埫⟶䉫糶祎澋⏶㏅ዱ䜋㕸簞⻞歉㉌囕囶涷ࢀ㕻ᾅ喊ଃ◨殚埻⳦徉㧺繕擜ặㅍŸ㥿ீ絰痼ੀ宑Ⲅ嵆兒筅檋幓খ䥺烺ᗕ宊◇淋ᮮ瞶帏孪簱䍋眇灬պ੝冘❨秸ᛢ䅱ໍὤ㮤殮惴硗叭䕹壐#⩨矤Ạ᱗⍯ኺ㝕Ⲓ࣢䑴ᮢ䜋ඣᴱ♦珚椻渠ࢎ嬺⇜犔⣽ดᮘ䝔䱈団㕠ኹ䊨㱖岌纼⣖҂㓤ᆮ獣⡸滒室㻪磇଻কṭ✧䀭న唛ㆤ㏂ᖄ濩庾㖂ۤᶨᠠโ⛡ာ焪硋㧈ࡒǰˠގي縿ເ嬰䵃Ⱕ帣$ㄫ㦭灚䂪捥ᢸݬ楦㳀བྷ⺏磺ᥔ冒壭⑆⯊㝺侩徺エ灍撁◆㚍剡౭斍㔏ᘁᶱ㜌氳䝳㴠౰㖨嬱療ᱣ槜戥扁䷞䡆㚫eὲƆ梴ࠀ潡楡⋸Ꭰ玓㱓下᧩ļ濴䎓ヂϭ糀⽖ҍ线ɚ․䛹ⷻᯱ㞢泹ᡤザ積䓚倨㽣┿䍑Ẕ⊨渝Ꭺ䟝µ廓㹶煍緀⫖亏ɢፓㆍ琫獞ᇼ溙娑۶甲儻慗灭⛾┃溒✜搳嬲璩∪Ìࡈʰ㺳䕗歮㬾巛㮞眔秫ᯅ㜦湵妰ྲྀ棌ᣋ囀⺏㛺㗛宓㜞渃ጽ㜀乐军㜠།最挆㪢Ⱑ⅖斘➔᷸㬨洊¬وٍ挻敖緬㴥㩝䞐⬞偙尖僞浍娛㵶疍椕痖ጢ㛹淒殏㜇ণ宔垏ඕ塇㖮械ᐨ䰠䤌⓾ৱ枛໤崣瀢皑洁᪃エ硽晛⊖㎌㻿䷓殛眏渊㯔➉洣壴Ȯ篭壳䅗䩍໼ドថ价Ḅᎇ㞤瘋崇㍆洴ᨠ՗ࢍ䗻揑䧹䙕㾖烻♩浹孇ブ续敛ᗗ֍ㄧ㇓底⻢呵㰅䄹⻋庋㝮捽愻嚗ᄎና寑㞔眔෮捱矢漘䜙ഈ浐᣻⌶糏⩢⟝⪚㜃巹寮瘴⎳峁伎睰Ꭻ槑㰠Ⱟ䨣㮏䈻撜接䚙䶤䃱Ն㵱濻喖硁嚡⼢྅䔐ᑒ䠩刉瀇屔Ü旨⾛ጁ⸌㯸⢭簧廱ሞ笳皴〧壺ў殴րᓃ⬎Ⴁ漯ᐤ烷㶠棃盼⌥᫿㼾摝塛彗梵姹৙侅ỻ䐤㯜癢溨啟㺮榉䐠㨱⌏䛾ᣚᅾ编㸗፥䝩瀇嶗ノ檽糋埨明㮠埑┧硕㸎㍂搋沒ҏ㙬殝炛喗無樥搯徙优᷁ᯧ砀仟徧ㅨጝ罻᠖ဍ׻⒮㞒滣ซ㬳㜛伫局编琝睻૖ᔎᗻ翖᪠ȑ@ݵ盙䷿ᱜ㦰㟚吧᪽ͭ߻篟ᾍ㈲τ名㝰ᱧ帢湡绽䲛撗ᶯ䑞䟑ᝳ恙㷪箽㜾淥崌㽁瀣抧䨮稏⡜ⷘ⾎䇢从㢊ຸᲈ㩩ཨ涣嶛Ấ尾癥䂔ᾒ⡌⁸䃄䈅¸ψࢰṰ⩠䒡㇬琥濝〥㰶丘䃎䘸息塟㗎濭娧䘵ؿᡜ痕Ί⇷༐䜺ๅ梀˴㳁树枃үⲌⳭ夥℀仡倯₀写濊ᤸ䦘Ễ㴛櫗⬍䋺濓帮Y䑪₨盗滟޴ခ笈⫛ⵠ咡羢濓ᄶдࡁ笻㛖洯徙࡞矤ཱྀ械䩭‧䨦簫㻻䠻ᬾ䇇汈䞵ʠ൭傛疖䄼⬺Ὶᄋ樶刓筸ອ泄㹵Ӕ灰⩧唖䪎䡘攇夝㇮㶬ᯙ睪涄㯗殱曍䵮ʮ䩭㟺ࠤ㐴澶縆筣癊ᵴ㧈穱曠᲻⃖䐍橘㒔尴凮偈ñ䂧汏G㨩淃䶠䡮悾籥䲟ᤈ㻤掰ႍလ⇔㻴৊Ꮝ坧⸗幁߼ಘ⤄ㇸ揵㯨俽Ɯ㨿㶁瑝炧涗ℾኑᲙ䄆刌㷎ᶔ久欷灭ұ礭䕣噮椿ᔸ撕儊燮⎨悙࿌柼㩈簂ฃ䃧ၮ炽ᒆ⊑㨵⼐䀱‴僉Ɗᨿ㎆栰矧微劼ᑠ粘ᐺ刔掦କື洯很罢ᕽ漐ඁ⬍㲻┣đ㈒ϣ笹ډἡ㌄畐䌝囧⹚岼◳⊯✠燳淎ᶾ丽濟墙൘ഠްᠰ伾〣粮=塛㡷⎼᥻䎀۴Πၴᢇឯ䱢ࠢሣഛᠼ㐇悩乁⍆㢬礠ଠ■㢖㕠⌥䚜戢塖㏬௒砍⎶ĭ㋼服畳勡ʾ湘ቑᠢ䀶渖本盻ῒ⢳儰ᑀ⷇悮䠍᥻窚㮏࡜f✵٧ᱫ催ౠғ矇ᔮ岔杛亓ᮍ籘࠰柈ÿ䎦㭀೙捓全㣯犌獘溜礟᧠妲枅亥≶㩬秙敓耀䋯䖽崥ᚙ䴜姼k李僈Ỷ㧾ཹ絈ᠠ⛮䊼ᨾ皕洕㠲嶱悝丧Ὄ㿔瓪榓咇≠඼罙岖ᴎ$玤⍰〉恫呔ખẓ牧⹛桾䛹䯑ⴒ恌⢘䃦䂺ȼࣼ綜ዠ㉠振⯂⍦䴥䀹␡౵柡乁䊦㻜羹稫娇⟮溣ࠦ檮ᆇ塊EᏋ惘庰ֽ޹箓笷߯枿㹠⚕枘徳琞ᝤ冼⎑㮳੅畓樇ॏᱼ⭞檥㴘稖琁ú䈏Ἆ㰥৅煓將⴮᾽㽜㚓㤝⡀ᷮ柠眹濖㸢纈ΐ傧ᚖᶍ᥹憝ᮖ؏玷䂻°庨儒獦瘸ダ帡汿奟௚ᅦ㠨⯏➘⹿ᰱ㦠ѥ撫䣞㉏媢⣞甦䗵瀭〬⺣῎㹄૥汫瑷䍏੼磙!⺏䘑အ៥⾴怅㵬繅棋琇Ϯ㉽〣溒⨲嘖ⷅᝂ⺊屩ݬ礙旋䘇ⵏ㦽㫘᚟匚㜝Ⱎ坆⾙ẵ归獀௫喷ᖗ㙽嗿妓洂又ஷᝈ࿉ᵒ岪糙皋率ю繽箺涝̆⛡碍烢䁊ᵠμ瘵曽糨佇污䵘嶞ጇἕ䁸垤⾨庱㯪繥畋弨橏櫢㋟冐瘱䘎⮵ឱ伪引㰥ഘӋ奷珠浽Ӟ喓化嘈ᯩ᠑仞ᰢ亊纲ᮘʷ盏䉿㓚溚匐ⰸ氃᜸冡弭㩌穕氻嚇ⵏ♽⛛乑㌎ؓ㐋៰သ䇹㼌礅禱玷忇⹾偘ג㬞瘖氏柾⼖彤㣈㮕甋秷⧮䭮䬠ᗕ㬈爜摩㠞俁稦㭼糥椓湗ႏ冿䧘㖝ጇ෭珔朼⼚帳㻶犙漓套⒏⾾⛚㒭ᬇ㗿珶杬漶峓㱋㫕掻竷Ⴎ䳍旙䆟朞׸⢝圹᳽彮㣼ݴ爝媛慚ጼϞᏖ⮅瘜⯗坩⹞峅㫂獜砋崷結㕠狞⮗䬞෺宾堇乁庳䊦竵猻汗仏槼睘殔ᔱ嘆惔㟰瀓屣㮦竍睻窷綎⾼ۙ⮓圏☉ᯬ眺⼻屭㣘熍暻䳷ྏ瓿曝碫ā旣尖㜢㟠峾Ტ耍榤㯗䭏㭽㷚ஜ䌚㸒㇅厉↸戧㱘紞濙嬗眆㨎ǝ➜✎嗩㯉᝕༭弉㿦粝珛兗⇏ⷼ೜徖㜛巭㏾睶湻ᶉᷖ籝禋峑䞏揼劸࣬ᴙ摚簇ഝ渳⁏㰇㧸枛恷ᤰ➁䅤嶕㞉缚㷤pṀà粚瀹汴ગ栱䷽壜⎑漑嗹篜㠍渻幾㰺瑽眛䧗༎࿿⭘⢩㜘Ћ管挠⾹崡㴾瘥砛洪♶䡜傞䖒缐ⷸߎᴼṃΫ㢴煪ఠঀ栠䐽㼿䄟枛懨䞤搒溊ྦྷ㣄କ煋採擎ᑽ揚⥐伋ᗠᮬ࿵䄯崀簊綽汙洫祏ɿ⯜ល⼈緲ᯒ矈漄屵㫎燵缧睷㶎䙽⿜㤒✎縉寪㠆溿巶㰎睝竻尗׎῾姞羓玐㧤ఖ㯲ὤ㵢㨡考柫澠澎㝽⊝䤘ଙ䘮䑸࿤ང㷧嬠ຳ甧䋗琾䫾゛➑㈟⏫䟜ངᾋ巉㡆笃拇䮗掏ќ岜儞紙縍ަ㠟俿弍夾疂涻䬯䏗ᄿ悻┘䈯䷼➾ཷ砑洄稹璕疛爯堠᯼絜亓ᨔ举箽ဟᄔ㿋㫑痍盇䨇ఏṞཞᔗ⨄㗣➪㝽滈㹬䆉眳淇䷗₿ᵞ㿛剺ਓ⻤簙᨝Ἰ⩠݁੮ᮧ栯ㆾᥚ庝䴑᝼Ц➩ཡ潛လ篩罃羛兯㖾䝞㗝ᾕ娜練᠑執潨㿴纑粓櫓獯弾⿾⺜Ԕἆ珨⟑瞁Ἶ㸟㬋㈫穋噧ဿ㹾៘䖖䀰⏲䘸1䁋ǽᬔ絍殛淛穾瀢ᦛ䤚柼ఎ䟁垶ᾐ㺌竡眫攷琇房˞哞⌟⼑号䟧矴΅㷳㠩罣揇勷㱿㵞姸ז昃䰝ᐒ⼩Ὁ䀃壵獫慤⭨ߎ䳝悚̕揈氒珇堘⺴㿝㨰ਕ絧䙷䔏奾ઙ猔⼏䯡䠎᝙澬㷸絑焃瘷䉗疿糜凘ἡ⼏ḏ堌㠞庼㹪絥眃沧籏Ύ哼篘挚樆挓瑯䜬Ἅ嵐缉羓汝宷承倣ڟ䬟ਜ㨎垬丶廆㼘䞙༒ᛰ㷀㦾஼⨺圓⸔燺ߗ⁋Ṹ巚絉翙恷绯涿燜檛ଛ㴐琐垤⿠ㅮ㳰磙玂篤㗯敿䱝四媙Ἃ圃㟄寮佖Ậ秠矼榗涏཮冿ţ䀧帳קᎤ⎞侗䀎祼盻悗熗඾ボ⾚唟㼉巯㟽ᜲ忊㵔筒睋篫噏信֎⁛伞ਁ㯨七潋瞇崶筽祦箛伏䁞ገ䤢怤愄ᷬ箣瀁⼛䵡祀ʩ੨⢗㏾⻞嚝猙渚௾栂㟗徖㹂糉甛漗䧯瑿᾽粚ᜑ縇滢毉濞ᄙ缀ൿ䭱䴿♞᧝礥㈛㜖䉔栤栫⾄巰䄰ƻ綐㮀ᆯ湟璸ⶔᐃᰑ瞣₶Š䋻㹝焠ᝈ༿弱兠紧䨭ᐖ⟢段―༴粆竳獘ᗦ㧇׏溠㚠⶝怡⟲俊㐆㹓㵉ᣓ烂ů翡׏䚭䩧䨧ᴚ㰝導俿庽忮窙瓪椯䰿明䂜ל紞布Ꮏ侴Ἤ傇屫圀Ծ焨ᶏⱎᔯ⌟ᯛఌḗ៬Ἵ弣㱗㽉玛枇䔯篾碟घሚḌ䠍ᰗ澣滉䲆禠ಾ汯籇罡籬ᛘ嘦4∯஥圿乓䀉綢̄ᱯ泇㝞姜┌稓缏右ᗤ念網絔痁爧摱䉃懞㩂˞ἒᔎ᠁矱ઓ㸩戴㺾㪷緗䥯ೞ敟㮛戓䰈䏾⾻眥㾒纱綝粻抗矛䳾嵝笝⬗丟篮砙忑ᾠ缥紣縓缏䫿ޯ厽ᡠ㿟К痱䑦ࡰǞ糥㱱礽祧稀੆橝勜器瘋␒㮬Ἳ㺕忚缦程棧䒫὾啼ᶣ娣倲⨀ᑸႄႡט籧痻硗沷ᛎ♟初䜗尊Ⰾ࿣彣心㲪纵癛渗峷௞㢠㎞ᩘ㘣ᰎ凾Ἱ忋廻㵡஍箠ࢬƞᩜ㎙稢᠓䠒దἼ㺚絽磉慒Ũ᝘岘ʟ浥㐓త棦䲈焉亴彋͟㡏燄Ẑバ挡㈿䐢㒙䐾徣怢♃Ꮅྠ଴ᡐ⛛灦ଜ容࿓㰋䷷⸟徠繞㱲縁煰緿減ㅮ䦣⊟गڌ毥∋栯僤㷍罝焛恗徏ⳟ初⎞㼐㰉఍ῤ罇㿉嶽糃癷栋眿೾㞎⁥ᣫ㜐⡓㶥在亢洹織ݷ矤ᦿ渡冢ᴟ┥吥栛஥埐儤緡γ禀᫔ᮟ׎㉞琙砛㜊㠹偻㝢㺪၍㰴౟珏澨డ搝☙᪫㜁栩偉㾱入羫禷箓撐㽿ɿⱟ糺痖တ ⿯㝾绞㿬䗿犳碍䕀䈞㟘℟㴲毫㠇埠縲建缧瘕老粗婎ㄞ宛䐑㸐俶ᯏ⿈繑徦磷㡃箁窷㭩㮷㫸砠޳穦秷㫇稱砼秗㬮硆箘竪碇窵硽秝ñ窓箎᭗笚͹礏ʕ字究0ܘ䈗禕祡Ω禗笘䀯穏祮͏祏笫端磑穐ٯ穫祊礓箋硍㧰䅠îh挕秫磛碍㦕壿箩㪛礊箛硂ᬨہ㥍ᣠè䅆ɲĈűʎÙ͒础磨ܪǨшѲň٧禟篧穾礦筳窰穳磦筠צ穀ۘ穆礘箱窂禇礢᫻㬺IǕ硸एΞЗį竮Ϸ碹笘䌼ᰋ為Ɯ㯵箊ȟ䭭»䉔㮗碶˗碀ܘ䁩稓箟塦䅀৩砻牸ʲŦ㠠k吥৺䴘堛ᨹ㈧ڻ☛㈧ᠧڹⴚ淘紡ਦ堚姘㠘ẙ㠛ẚ⏺搥⤢㐦䧚֢䐤䮛䐤哺樧搦ᐧ崹ᚹ⮘〙䞹〛ԋ㨦䆙㦙␚↛䰥搚眙箚䖙琥䰥樘䞚Ⱔ倧Ⱔ厛倦䘚┘瞛⏻؛栤夘㘤熙ᛛ╙䍠慢ㆸ䵙㬛墣橚㓻崛⼘羚ঙ墚ល幣᝙䦛சლ䮛晠إ␥⠦砠᜘ᄙ䮙帤匛إㄙ㜙ਚద⪛ధ樘ħ怤㲛༙冚优ᘧ伛唻椛氤Л⤢淘尧ࠡ尦㠧‡ᄤ儧慙⁠䜛⬙ᒀୠ䬢૪ጻⴚ堤ᛛ嬚ഘ䠧•洘㔻ᴚ崚籢㕠⥡礠㜠ᅢ淚漢Ⱉᒂ稙ച氘ٚ㕢培ၢ⤦•Ⴀ〢૩庚㤥ᒃ礧⚠慢䥘㎛ʙ㾘Ф巛ঙ㸥䜘䚛Ἒ✘⋙帥⻸罐Қ䋚䶙稧Ỹ㔦瀛犚䀙ᣘ↚縦搘眘濙Ĥ䞚䰥༛眙吙᎙Ω㐙ᘧ尧䠤ٚ‡啘ᛛ栚夤ĸ爥㱡㈧䨦攥ݙ㫺碸㬢ங̚ဘ䌛晡̦㔤帥ᒂ伡ᡢ伣᭠稦౸甥㤊挥‣挦杚ؤ噣圛䀘䀤俘䄦箛䰦☧猘吘䤘℧君津値泙∦朠䠛⬧ล㤛ᴦ榚Ⱓࠥᒂ⊡慢㴥屢崤焤ᑠ㴤㎛椣娛瞛崤倣∦昙斨⨦玚帘䓺匧匤䌤မ䐥မౣ✥㕠඙嗛攣㠣㱠吧ԋྛ圤琥ദ嶚㜚䴧⾙☤ⴤෙⴤ䬦ଙ春亚倧ᨛ⊺椘画〤䠧䈦㤚瀥ᴥ嬚࠘⠦∥ᒀ〣瀥┦熘攤⸥⨧ݘ瞘眦Ἒ䌧朧䌥ౣ㜥摣㞙ጣ攠だ‡⾻带缛⩣ྛ悦Ⴇ㸦琤䘤春猥怤ଧェ箙☧ⴥ⨙䬥洤䬘漦᧚〥稘ἦ爤ਤ紦梤档द⠚ണ啣崧႘㬦擸栥栦栧ᤤⰘ稘甚淙ᴘᰘ椦䔦漣䔧狸䔤ᑡ䔦Ԥ洘⒦宱㰧ڹ滹䀣㔚╣ਦᒧᒦ⤧┤㴛紤⊙漚悥傤㦺䂥朧ᨤᜤ傤瞛璤ᏺ䔥䲧〣䲹Ⴄ旚₥ⲥ確眥ǘ䴦䘥䴥త☥ᐙछ伧䄥ଚ℥䢤ߚᴦ⢦ᴘྠ㎛ఛ㘧᠛梦ᤙ㘥⦻㴤⊡墤稚⛠ᤘᔚ撧洚⤤氙䅠㈥堙ဣ䜥⥙攦璤㰚悢Ღಧ柙䌤弛晢傧ⲧ⚸ㇸ⤦沤妙ኘ檤ゥ眥匘༦岥༧䘦ଦ㲦䄧䢘洤䢥Ⱗ粤ᖛ⤚籢䪢ᬤᑡ榙瓘㎛务㥠慛ⴘ㋚⤤䦠ɸ㎛ู仚ᚤ䜦⠚⮺淙㔚⢢甙怢唘㒘琘㚤皥圥䀠嬥㴧梥䘛梧㞣⦘┦绚⤤㽙ȦԢ楢⤥ԛ溦ẦԚ朡翨䅙ầ座ㄦ⤦劥娛氙怢ᰙ㵚墤᠚淘㢧嘧㢦㘦↥∦⠥㼤缧ἥ漤Ļລ符余ഘ㠤䠥ᰛ䊥砥䜧㒥羘ښ㺧砘䪧䂥䪧᮸থ線ጤ祻挙៛甥䆘縧匚༧猥֛炥ତ樘ဧᦤᨛଘ⤚⬧՛弛橠嬘䩚䠙倡档ണ攡璹礦䒤䚤⚢㽙庤〢Ტହ䆧㤤⯹֧嚥䠦┙ἤ䤧‣攣⠤↥㢤⬘繙榛қ簦籠ᔙ皤ԛ氦Უ喠⠙ᒃԡ㠥ᒻ撦产ᤛ爦ᶦÚ䜥楈犦㧚Ф䓻圢朥ধತ₧⩣㶤⮙ᒁ簧奣堑ƥК稧暘ᄸ䎦ጺ䦣䎥Ფ࿘岧炥䘧䴤㲦ᦧ䖛㲤窦粧䬧窥梘ĺ૫籚欤町ጺƥ涚揠ȧᣢ᩻㬧ठ䊥⢤叺ࠦ碢㮢㨘䮧⺦ลڦ㘹瓸疧ਦ抧产ᶦ坠弦喥攛喥Ⱋᆦ㤘懹㖧弥嚦ԡ㖤ޥⰘഢ㧸؛እ碤ᴙㆦ嶧堚熤紙㫸掦Ř䖦渤嵘✚箸㊓㞥䎤圥ᐧ粠䶚㊘䐘ۻᲣ侦㦙㌥榤媧Ꭵ岦ĥ厦炦ᾚ㎧ࢧ㎦䢥㦧䢤檓൚▥䊥痳簪┙䒙倣С埻Ⲥ亦撠氢➤甸澦⤦砦㈦⍢⤥䘛ၤ冦䆥䠥唘澥瀥ᡙ侤斥ȧⴚ素ࡦ㤛瀧ࡦて峡ࠚ憦⒧ަ瘦Ԥ搤ㄥ㼥ࡧ桤ᄤᛙ泠䖧ᡤኦ㊥ᒀ慚䮦த䙘ᬤၥ娤⊥箤㏘戧旻洡圦缤枙㒤¦ܙ㫹侥瞦垛ᔦྦྷ晠ᑥΦ⒧͚檤႘犙忸ധ㌥琤耚䀥媦厤㪧厦ޙ妦急㾥窤群ʥ⬥㼦暤㎘䠢碢⤦⚥倣⚥ࠚ⢡䔠尦ၦ籠䴠ⷻ橛侻⮦悡剠ⷺᆤ獡癛⮦嚥ᒂ䤥⶧箥䉦笥堧ㆥ嶤㞥ছ羚㑧ધ㖙綤䦤傦㑤擻٩奛㔥⎤哻牧廻⶘䈙‛涚∛㐙给ᏚധᲧ榧ޚಚ磚⯚'䲛%縤焙᫘․懙䲘⨚徦掙ࢤ掚⼧䞘ᴥ汥㱢ԛ䡠⌣᫘⬚㹠 層䷠碣♥䆤থ稛ὣ洢ඣ㔠嬛˙絚⤤Ѫ竣ᤧ冤挦恦඘乧䐠箦护ቦ㈥亥爤嶥㊦ဣ嶧̤ᷘ䓺₫庛䜛ᑧ任᮸䩤㵛ԡ簤੦⾧ጦ❚繥⒡ᚙ瀙䩦‛⏙涚揙⩥怘橧ᶙᪧ戛゘㩥ә䱤怦䬤٤㾥٧ဥ⼤⬦羥⺚垧湤玚犧ṧ悺簤䅦দ㉤Ḥ娧㟛Ŧ俙ᚸ纥㑧Ԉᥥ䏛瀙拘Ⅴ咘揘∛㻚慥ᶛ㒚ゥᎥ䛚ಙ穦䱥徤㎤Ⱨ內٥ᨚ汤⢤।喚摥喙㫻ᥦᔥἚ䪤唥箸ᥤ◲㜠氚ᥦ㬹㕥澥଻䅥⏘㥥Ⅵ㥦怚䶦祦战ᅤ猧ᅥզ䰤伤ࢧଧ䕤⼧ㅤ䙧㦧媙䨦枙㴚羚㞤䓹畤⥧渦ኙౡ絤悤㰘尦㮣ᚤ缙沦䲦悥䍧⽢侙⶘⏛奥䈚⩧㥧䵤䀛瑥ウէማէ妦內☦ⱦ╧⼧╤ᨺ湥梤䑤尛ᤦ㵤摥㵦⸧㠛犧攢捤⍧ᕥ䂥㉥啦弘捤患ᚥ⻹⍠朚⍥檦䲺筦䜘፤’൧፧Ⅶ卧∛绚ⵧ橦ᾥ㍦㪥炦ⱥ伥ᵤ粦୦照୦癡禥⠤㎘塦抸⚤懹座侠㎛氩緻⭧並武¦̥ݦ㳛幦啤呦ݧㄦₙ絧筧〛ὥș奥䝤䪣‘ᶚ㒛❥橦Ꭴᩤ昦浧㌛穧ᝥ䄥㎥坦玥⤛㴠砢撤猢患ⴙ筤䰛ۢ扥崠劧ࠢ䌠䁤ヤ∤斥娘㜡⑥丧砧敦漛໹彥ᨥ⥤䲦ႛͧ楤懹ࠤ略㤉〢ᮦ≘䝤㽦䈙㽤卥䵥❦橤㍤դ䯛ç༦䃤澚٧Ħ窧春⃦氥䉦ᣥ棤Ҧ〢▥≦඙洠㬚ࡦⓧ憥䈦睥夦ɦ䊦⬠猢枧≦瓦乧㙧㠠慢哥⠧˘慣瓥˙೧擧䀠㰛㖤㼦┘㰛⾢㼦⒤㰛㼥⁧㠢䌠慚撤索㳤ૺ䴛攠接⭧ᨸ˧岢怣涥㣚ュ稚惦᭦尧哧珻⋧⳥畦૫烥栛Ტ䛸ᛚ啛⮧Ҥᑢ瘺▥椥ᴢ㨘ⷸ㔚籥剡䰘䞥⁧唚Ʀዥ૦Ƨἢ⋤㋤櫦㰛᳧㴢᫦传ኡ䆧䞧㵢ࣤ熧ࣦ✧悹ⓥᮤ㉤ͦḥౠۧӘ⋸櫧棤⨺⫦䩦፦㽦咘怛勚罧㣤ᾧ婧憛磧媦獦䕧䱧䃦㾦⃤汤ڥ护つ٘繚㢧㮧⊦坡ღㄧ㐦ብ垧㊤剥⸦給⛥ۤྦ㹧⩠曥⻻㠠咦㜧ỹ㻦䅤ദ奤涚Ⅷ㽤慥卥罤磦ç来獧浤妧ᐘ坤⃤嵥╦໧惧⮤⤠暤溦૤ឧᰙ⻦䔤ฐ㎚⁠滦ᴘ勤瀤哥⁥峥唘㊥㺥擧座枧檢淛ᴻュ攙櫦琛⪻咤ࣥቧ垦竦㶧偙继給廤出秤繦丐䔣碸绦絚朠素䗦曦䝥壤ᛤ罧怛䇦囥ᅧ囧㍥浦Ӧࢦㅤ䓥ⱥ䓤໥玥ạʥ䕛㓦䉤稚㓧簚ᓥ䤦桧ᓧ姦ᴚ擤䰣㣚戣֧㫧ብ㧥犦䥤◥◤廤㹥㜧工ᐒ埘◤祠ᄥ䗥Ŧ丐ϧ◦壤⩤❦㣧ᛧ慦来囦ᩦ嗤䃤䕤ㅧ懥盦ᇥ୦໧᫥䉤扦烤ᆤ⚦⼣⮦㒧佤ܘᕧ羛緤⤠ᄤ孥ತ⣧綦ဣ瘐䏧䯦˚៸⎥ጥ੥箹ᯥ䏥ǧ൤䇦❧⏥祥ⵤ౤䀤㛤䱥㛧Ꮶ盥ㅤ斘照䓧倥〠倣㳤朡୘㨘ؘ⥠畛㳤ᥣ䋧ɤ瓥䉦ᙦ≧㬚䳤ച僦⩢䧧ⷧ湦ṧ㴚剧悻實㷥潥廦ဣ寤擸懺庤彧秸ῥ㜣继撚ǧ䩧Ǥ㣥ᛤᗤ囧祦⇥磤ᏤӥᏥ䃧㪦古⟦嵥煦ᢹ䮸椘恅Ⱋ癠椘၇⬦▦࿤灧࿥紤巤䥦ᡳ怠Ầ忥秥㷥揸忧䥥⻻ᡡ仛繦ƚŤᄹⳡ䡄㯦㿥㯧㿥√篤杤å杦DᝥᦥᝥӦ㗦春叧坤㏥恅⦸фĹ၅⦸䑆娀碤≥庤ღ弦珤䡥⁦௥ࣤ⽥摤䓻⡇▥⿧ধ孤⌦䡇▤◱⮚ὥῦ㬹瑅筧彦㯧䝦䵤翥慥篦揧ᗧ揧塄࢘䁅㡄叧䟦ᨛ句痥䉧櫻᫥ᣣ㱘ѣ戧㰘䌡擸㎛幣稙佦ᑇ௤䣦ᡱె䜙渧秦ే幢ὤ◳加㴣Ტ㈠ᴢ䛹Ϥᄺቅᐤ剄ヘ䱅桅䱆ᛦᡆ翤揤塅揥åF㛦㡄㗥᱅㗧盤氤⼘˛؛価查ጢ⸐ᤛ៧⩚䘙埤䷦⑆淘接毥建滤俤ủ此⿦䥛ቆ剄潥ᔧ⿧Ԋ㉇䙆仠ቄ恥⛤㉆ᙄ奦൦旦㥤ੇ⩤ⵧ罧തE㏛䩇ߦ⩆ᵥ䟤橆硅⟥䙤嫥ㇸ猣ᴠ⬛㼣⮥峤珤ᛚ㍡䫥湤ぅᑄ䯤⿤噆⯦綧⯧㉦濦ᙄ◰㑘౅ᥙ勚噅曧噄䵦㙄祧卥ᗤ૘浤็岤᱅⩄乄硄⁅ᇥ痧ണ᫦⃠摄䧥偆淚㣢慢⤧ഡ簥䰢ᢥ幅䉅竦ᡱŇ㹆⥦ͧ⩡扙ᚺ⋙ᙄ⋛˚桅፧壦⏤ⱇ㙄⇦塇癅汄ᐛ兦䁇穦橆ᘧ唻䎹䅡拤桠ⳤᑄ竧幇䉆ኑ᥇呅孧潧⩡᥇❛Ⱀ㚣剆䑱♧⦙奇曤㙇旦ⱇᡆ癆祆㣙ߦᅄ䟥ՅᏤ䕇℥䦹䑇䐠墧ᨻ浄索ᵇ䥆㠛ᑇ悸畇宻䣥楆အ㵆ₛ倚楧䡆〚寤㊐瀙ͅ畄ⅇ㯥⏥੅ⱄ䩄汅䩇祅兦ଙⵄ䟤浆䙤敧䬙殧湄ⳤṅަ╇ⳤ敇ᷥ敆⥆ና䍅繧灇♆㬻䭇ࡅᚻ潣ᥥ㕅箻歄瑡忦娐㿧奅旦䇥㣧੄䵆䩅⇧㛧ፄ粦卄୥乆痧⃦㏥〧殦⠚獄䳦䔤桤ᑢ୅缤此⥇㧦ᡳᭆ㒢⭄㑄商႘⤠㕥ᚹ嘓᥅箸ཅ䏛⊣ʹ勺䏠䰡⁢㦻绹㞺ᴦ᪐ᦺ崠ཅ䜻ƠՑ椸毻䇙㬂Ꮊい璦㊻ཇ⥤㊐ངቆ䱚䗦੧殘㉇Ç➸⌠倢垣䒢佅䀣但楢⽇⾹ຸ硦渙䊛䄺澸Ⲹ潆唸決ڹ⹣ه⨤̢テ䆺㑅ౣࣅ纘⭙৺ᭅ䮚⣇➺僄怡渘擨Ḛ棆岣⃅᪣デ熚⨤㵆ἐ壇罇晡✢棄奚惦ང㊒Ⴃ㕥䏙⃆垣㡡স≢㣄✦均⦡䓇客⣥ᓆ˚䀣ń⨻哄曻テ䦸檒恘ܡᙙ㠘䵚Ⲹ䀡㓆⣦䀠◰ᑠ㓄ᄹⳇ彧抡㥢੢抡㈘⥢䴠䕺䐣㪛䕻笸緻㣺㎙榸䯻䠡〳ֺ唈栻唉㾉䀸砻℉㕸㓃嫣䡻᫻截潡䋻ऺ攛䓈⭻ᅋل捘暺泆⣤ᑢⳅⳇ⣇晠ᑱ䅄⤣泅䅣〡᳇㱚峅垻峇㹢朡档戣͛᭣⽅঻樸淘糆恙糇桚䀠ᑳ὆ࠊ␈‹翫㡋䍻⋇濢拄㳻拇㗢ዄዃ䛨䄻勆䭚㋅㋄毤ᑰ◰ 䡤吆ⅶ努厤⅛䅪勔涼叻浴䵫嶊匀Ȋ叆䂟ĩ䴊౅ⷺ㲜劥締䲯䵙ᑠŶ劚券攥⃱㗙愷沸ₓĐᶟ摣ҨKㆶ劯ਂԟ䷟Ǎ㗆ఢ᷆剖㑠沤汒判䱖匘劬ⅶ剅栠$歲䙁䣳᭲╳๲〠筳ᕳ繬㕲ᠠ畲൲杲佬㩲⬍坳ുᄠ⁬睲ᒬ‡䣲㒬ჳ㍲獠ɬ棲烳啁䣲ጉࠠ劭祲䙀ᳳ召㇣⿡ฤ慠㙌怠抡М㩭㲭ᄡ睂⪬牳䓂᤬楀㈠䕼ɬ㳲⎃ඬ䶬䭬ᳳᳳ⁲哣≉櫳㳳Ↄ糳᳭檭䋳⋳帣擳Ł⳼勳䌲狲૲♲㫳䫳櫳⫳㹂缌峳啀栠缌㎍檬湡ᶌ㓬㹲湡䙄䜜ዲ沣ᕀ湅绳ℍἍ䓭ᅁᵲ䋠盁犙ỳ⚭ܱ暭ᵑ↭猑㬙憭ἱ亠↠嫭၌ᨑ漱Ỳᜍ曭亭ៀ涁別爠≍燴ᄠᴕṠ㶉㪡䥡≨䚡ܙ⚠ሠ穬ሠᗭ䵍㗭ㄠ㒠㉌ⱌඁ泝ちᄽ⾵旳ᆬ਱䆭忡捍嗲⽐痳̽ෳ础⿀ⷲ⿀淲ᷲ䱌巳ࡠ␡ᷣ吕䂤ϲ椰੍溲瓌ᜍ厍ᥭ⻲⑳害߲䏬⭬Ã↳獁Ϭ孬ⷜ㥝纡䤢ᑬ䏁习岭䤡榽ì映䝡˳ⰽ禠ῳᙍ檬䎠ুඍ㉡摡ᔠ哲崀埳ѭ瓳徳ㅙ㟳篲ᴉ恒盳恓ႜ略噳≉ᒤ懽檭品㼥婭ᓲ笉绳䁬ᵲṳ懳勲Ợ續⠠㾌䟂ɬ桒ⳳⅡ㽤䭭氠ȡ仳ࠡ瑓召ᡒ㙀塒ᓳ⁭㡒簡塒繳䌲摒ᡀ㍭䱒盳䱓ႜ䔱౓懁岽ᯬ㲡絭嚄␌ᓳS瀡潀ጠݠ屒⹠曳ᇲቓ皈␍㟡尌䩒جⅲ䘬尬௕ฬ甕丬估䃳ᐥ懀欙嬙涡⥠ሡ੒瘡㶥ᖁ寲屲瓍寠㍬ቒ盲ቒ䁳纠椂⡒渃䅭ㅽቒ晑ᨡ剒㙍⬜ݡٳތ倡⹁ᥬග䅒盳煒椂ጉ抳㊝౓⥓㩃牜㞲慒ឝㇳᔠ篭⩓彭繲ᥒ堩ㇳᐉ䏲劐䧲Ұ⧳῀涁槲枠၍䈙㚐㧲禠峁ⓠሠ׳ȑ䗳⊁緲ᗲ揳⛀ᨑᏲ⯡右㋣㏲歃珲燭淳ᷳㄡ巳⯲緳筵᯳帬珘৳䕡⏲ต揳Ր䍒ෲ䷲珲ሠ௳卓㍓㷲㉽䜵୒෭䌲㯡ㅒᴈ╒盲╒⭲๭᫳ஜ緭䭲湬ڣ᩼ᣲ㟡ῲ綜羠ླ‡佒惙⿭穓竕㐭ࢀⱄ䍳ᶀㅳ㖠ሠ煳㬘ॳ竣穼卲玩䥠卭ឤⶡ⇑揁≬ヲ䟲㠂罓Ž体睓柲恳≈磒ِ㨌潓孳Հ湳慠当ᇲ㣒佳䅲䃓ⅳ僁⃓绑ᖐდ纠僒捲ヒ፲烒䖼࣓粸䣓íࡲ姱揀祭ᣒ盳䓓Žࣳ磒ᐲ៳⣲⽓牜擒๲ὓᙍ哓稽楁㓓犘䅳䬔童⬔䃤縄惒✀泒⿁僓េヒ᪼䥳厍痨˓㹬审⣒䬑棒㙠♳䳳ᒂ勓≬䭬勓勒↳Ӓ緬Ồⓒⷝ૒㭳ᓒ忝当䟭⺠᫒⺄嫓䂔䐕㔔ے冠䛒᳓犡捲瓁፲⒭࣒ý˓㛓䋒奬ᣒ仒壓䊕㻓ż ڣ⢨榣⢥奈槵ქ姅娅奌刏仡⚫眗㛄qᨁ皪㈼瑵妅妙妽䜍娅夲甕Q㚻ၷ懂ᒝ夣姘ၓ楨&偽㛃妲໴ᥓ姝娌䙝橣妴ृ妫奀⛨.愐⚌䛓妴ㅛ夫姩A懜⁰O楫娈ჾ夹᲌䚧娎⃧姇娋夳妻姳姉÷妻䃗姛奕煷奧姮⁏椧夵丸Ç娜㫫姒姵ၷ妟妗夻姠{妬ᓀ㥏伟娏妟ॐ㧢_奫♷姐ࠠ㧋♠㤷娓჈㤫⤀㤯妰㥯姩㨐㧄⥀㧯姤㤧姱἞໿妣娇奺榝曈㤩䛴㥇奤䀰㥰㦩Წ㥎䙩䚗头㛄㦨¼㧑慔㧝妹䛔㧣夬㥂㨃姃ᦳ奼⃳夲㥱ຓ奂㤲甒䃹č䃍းÂᄂႇ如㤹ᳪ㧊㧢:㧌㨘㨌㧠Ⳛ㥦焚㦂၄㧻䧆㦊㤦㥪㥦ჱᲖヷ怦㥺㥋妝朒䄖㨐®㥽䅎㨗奲㦯奂㘾㤮㧽癞㤶㦝㚟ॡ㥾㥁㤴⛖㥫⚱㦐N㦠㦔㦯ᥚ㦾㤩㦁㦞㤤အ㨐✑㧞㧜㥶㦉㧑㧞ႍ槂㦎㤹᱅㦲㥹㨞✐☵㨒㦴ㅅ㤲璩Å㧠㦨m㦵㥎䃵㦬ᒍ㦕㥕煭㤲瓳᧭㥸㥦ဣ㨍㥡奂㙃㥝㦟ण㨝㦣㨔㤹ᴑ¦㨞㦿樐☫㨁㦜㤫㤲甑⁮椸㧩㤿ȓၻ㦫㥹㥳奂㘧㦋㧻䤧㨙⛇㥩㧺㨓ၒÇ㦹㥎䃧㨐⚗㨌₶㥗煏㤪倾予Ó㥉㨅⇿㧃㧀愒䀴7ၵòᦔuºu<䁜䂬\\䂀惄刟㦳㦜㥙ạ⺑Ď໑ª䂾໎㥍㦈禩8祸礯㥭ႋ奦d䁭d䀠B≠Ԇ歠嗙ဠ沠≠ᒡ≠䲠≠ ⥂⁩⁂⁑沰#B⁤ދ″B⁲⁂†eᅀ㋀㗀Ŝ睼嵠ᅀ ᪱ီᦱ၇ඨOඨ 6剦ᆥ᜾㼾⸎㡮䭾㌾か壻嚇嬾⢎㫄ჾ㒼Ζ⻯䗄ᣐᎴࢰ᪍䷺ゟ傔ᤐࢰቌ␠᩽嗤ᶃ䋩䴐ఓࢰ०㠨ᣙ䔤஽單ⱙ䢰ေ喁庯䏄ᆥ೾❾╃䒋堇仒⎐ኰể䪐ᮨ㬎Ⳏ⌍䅞⥞㮨ゾ㻴־㜐ࢰṀภ୞⇤ၸᕀᮦ㫰Ǥᖁ䖾㛘␠૞㗤ᕀం❠ޝ徾⢺ᝀ۸⊾㉐;Ⳓ⍞㉔୞㽎✜♤੨ᅞ⟞㈧䍞⡿啞◎₞⪰Ν媍䋾⛞㜐ցᖁ䃞⁪↞⢰ᣞ⨐␠ᓞ⊴ᗤ˞㖾℘᪍回㖁廞㩄Í䐠ᇞⰠ᎐ᡈࢰӠځ勸㞾⛸㾐᜞㫰Ჾ㉐Ȟ⭋䡠㒞㲺⤾㮒㊞ㅞ⑦፴⋖⋼ᡆ⣍嬴⃝妍壝咺㊳䒦▃嗖ㅇᷘ࿞㹍偋䦈㾗冦⤡⠡㱨ᔇ剜ԁ䗙媴͜ⷓ乵刖ᪧ嚟哙ࠆ⛰ԁ䯰୰ᷰতܘ۰நઊ⮖≯嗰ʡ㏩庌ڡ⬐ມ㫰ᝀᅰӠžㆡ☓妡㪡ゃ吨Ǹᝀ׀㞡㊡□ち㴽刺㪳喃廴ᔡⴎ✜㔡△婀┡㩀㭪ⶭ䌡㕢㬡㔀㲒⼡㶲妎Ⴁ㶃嶢ҡ㔡㱡㾡〴ôᶡ⛰ơ㋤ྡ⪡㋡㚡⒱塡⮡➡⻡≡⁡▹崽䎡㑡㲡㻡㉡⯡Ⱂⓒ㙡☡ㇳ嵡㸡㏑坌か厡㮡‡♁ⅾⱛ崃䭡㭢❡⫭佡⚠ἡメ⾼ᨈᎲᓡⲡ㳡⇡ⴌৡ⡡㩘ᛡガϡ㇡ⶡ㧡⎡㗡⿡⋁Ⲡ੡ㇶ②㳠ແ⋡⇁ぁ◦㹪⑃乡Ⅴṁ㩞⮮俁㟖㟡㿦㌖㢁⍡㵃䊜㌡Ⲣ㹺㝡㺋十ₖ࣡㞐ᝁ㑖❸ὁ㷡ⷁ⒴ᣁ㯡⛡⌈Á□⫡㫁␠࿁⾁㏡㍬㡡㟡━〴ᇁ㏁♺㘩呁⧄ᧁ⮾≁₁㟡㹃䕼ҁ㺄ᄼᅁ㧊㜫᥁⬡⚁ⵁ⺁㐦㾬匁㷁ⴁㅔླ຺ྀ㞑丒Ⱓ䍄᱘ᇁዠޖℊ㶐Ỡ厹䴑䌑䂆㨴΁䵨᳇ҠḴ฽嗰߰ܘቄᑀᗈ઄㞩䒠ᘐᣈ፠ɀᆠຠᚘັ囼ᘟ䤐¬ටᕽ༱⪨װᐠࢱ㻝䰓३䆟失⛯帠ࡨ᪱㚱㺱⇸ခ䧄ֱ✁⨡㻳䟁⯂ᅡ⦴╼ɽ᳔Ё⁦ࢡⴃ䠁㴡⪣䪁㲯䜡⽼⌠㼡⒡⑼ᶁチ㦨ᬁ∱∦㨱Ⱊ㼙䎣値ᖱ嶱失㈤઩䨉崱㫙奈଱⊰ᦁ嶱⇪⸍傱㢱㑀ᒱ㗨ࡱ㊱㵠⤠ڱ⺱↱㠊ᦱ㛄ⶱ㜱㟱₱㮱✘ἀቓ幈ぱ⊱⑱㱑ⱱ⩑㉱㻴ᩱ♡㯁㼁⛓䢡㨁㑟䟔উ叱㯣丈ᆦ㋑㦁封⌊㭱⭣坱㕁㜡⍁㠱㼻ᓱ⁁㰱⾼਱㕊✙堪㛱✘ựㄱㇱ㬉姱㤪㱈෱⳿匱㩴ᬱ☿α⿱⥑㶟偑ⲱ⑑㍑㐸᭑≱⟜ّ㖱⃧߱㼱⮱℁契♨Ჩ䁱㬉䶑⪱⭑㉑⮑⦱⩱㕼ª㹱㛑㎁忁⋁䨑⸢ˑ⃧൱◺㐑㲁㚩噥ခ㪁㽱㵁⸿᷑♣Ꮡ㔁㉢⇸᳔៑⪉رⳣ尣帱ㅢऱⲑ㔱ℊ⪑➐ϱ㚑⯱㨑㾑㎱⯰ޱ㭈░㡑⍑㌑⎑㬑ㆱ⑴ޑ⇸๑㖄Ƒㅑ⤑㞱㕑ⴑ⨉岱⣄ᑑ㑱㲩㩑⼑⇙䨦⨇刑⠑㓑㩘▷ڬㄔᡒ㉘⓾ㄠᕌᗒ㟑嫥劁㭡‱㗑␩㮤㸠᪞⅔፠ቆ∑⣑⫚ᒼၩ㑥੩か䣺ۑ⠚፱㒚園 ⽱㚁え⣱▁㕂ᜩ㆑↩⍘ޠΰ䂊ᝑ➙垑㑸Ⰱ䑈ṑℑ㼩⁑⡑⦩₹庮娨ᵢম⥑庑⅑ㄑ₩⎑⒤೯堔ᢶᗩ➐ᷩ⑒໩㺩⩉♨৩⹉⒖ŉ㩱㡉㇒䤠䕉㉉⢑║⍉⊑㷉䫁⯈୉㮑㮩㪩㝻໿᱉⟩㿱⒐ᙪ♉㧩㹉⫉⽑㙑㩴ᬔࠃ䯈ᯩ⼩㇉㭈◉㍉≞ᭉ㏉⑌㘖㓸࿉㻩⩉⮸ӉⲠඟඑㇶ㒉㷩‪É㟩⎄ࢉ⊑✑㊩㫉㝉⟥䶉₉㤑嚉㙉⮉⊩⭔઩㝉㇁⺶⼉჆Ქ厠੡㎠ɠĘჰବᚴҠᘥ䊘ᮉ㴉㫉⃑㨡▮堫ᓚᝩ⿙䅃៤⑉⮮✌⣩㫔ᑉ✌㠑㎙䜪⹩╁Ⅹ⃱㽡㿪㝒ĉ⦑㇩┉◩㷉ⷩ⛉⏩⚁䯩㚩≉㶉ォ㿩㔑ぉチᝉ⪮ⱉ㴹⇩㩉㒀ᗉ㋉㜑⏉⥉⬮ᚹⵉ㎉㬹㦹㜹㝉㊰嶹⣉㵉⬹㤱◤ઊⷉ㮹ㅉ⼹⬦㾹⧉≚↹㢉╱ᦉ⼹㯉⒱婹ら⹹㔉⮩▹⼹Ⱆス⾠ຩド㍄Ꮉ㦨Ɖ⍑⦉✹≹⪹⅚ᕹ㋇ࣹ⦹➉⭹⾉㇕嫹㦖⺉ⱹ㻹➹㦤偁㬉ヅᜉ㈶㼉⯡㈉㨉⣸ฉ㊠䣹吉ⴉ⋐઩㠉⹱⭩☢ᨹ㳳䰞✜┴ṙ▛吹㋅䨨ሹ⑒ố㚩䳩❱㹩⠩⠱㔹⮂᫹㱨ᗹ⻹㰉⇹⠴ᐺ㍈᫹⒱㗈Ჹ⫚䪹╙㻉㿉⌹㺹ⳙ⒉㳹❉♛δ⽹㢹ㄉべㆹ㏙㱹㯙㹪嬈᫹⫀ᣉ⡹㬉䑹╹㳙㉙㞉㡒້㫹㧉㵹⮹㷹⋹⠴᥹㟉⢹⇉ⷙ⊄ϙⅹ⯙ⲉ❹◙㪉✘ᤉ㗉‴喩㡱⳹⒙ⲉ㖉⪉㕉㥑㗈ᄙ㪉ᅹㇹ⾘᧹㌙㹹㸙㤙㷩⬉㍶ⶕ培㶶㿹いす㢲㡙⮐ḉⱙ㦣ᅹ㩙⼁䀉⧄᪯রㅙ㡮䔥㩒൙⴦㈹⪦ⓩ❙㸹㳩◑㤹ⷑ⣙➼ә㛹㢙⎙㒙㩴᫙㝹㉙⾙⺹⻙⾱ⵑ㤲䧙㰹㊉㞙㗙⺹⚱⊥⤙㼙㖹㧎᫹゙㠙Ⰹ↙㋙ⲙ⚨ਙ⃹㱘ઙ⢙⤉塌ᑹ㺙⭍䏹㶌ᦙ⩥Ⓓ㐸ᙹ⸙㑥㥥㎙㨴ᮙㄑ⿙↥⩉ℙ㪙㊥⋙╥㩴ᔙ㫹⠙㮐ӹⶩ㡫䉙㝥㪥♗ങ㨙⎉⶙ⷹ⋥⽥㩴ᾉ㵥ㄉ◹⳥⾥⪥ⲉ〥≖㠥㿶༉㭀䉄∥☉⬠љ␉⸥䀙♱⨄♙⤥㻴ɥ⋩䠹⤘⽪䩿Б☴້Ⱁㄠᕥ┞⼥⸹⨸Ⴅ⤹㠩㫩㼊ⴹ㿥ⷙ㓙⡅〙㾥⼹㚥ⷥ㩥∄⢩⁉㇙⹙㶥⺥㽹⍥➥㏥⥥⌉⟙㷅⍥㡥⍹␙㜪岙㻅⺹㊙㊅㎹䅥⺙㳥ⱥ㋥⃅⭨຅⩉㖙㭥⧥㒅㽥㈤չ⮅㢱㞥㧅⑅㷩㫥㤅ヹ㏥㬙ㆉ❥㾅㸧ಈଅ⳦ᔅ㼅㆙⛅䧹㨅⤉㘅⾅㸅㩴౅‶⿵䇈ቅ⿹㩅⬠ᙅ⨥㷨ᑙ㭟᱙㍹㜹℥⾩㙙Ⓟ⸡◚媦㤵⃩⯉ㄅⵆ∆⾎⣤ą⟉㍆㜱哩₥⽙ㄹ⃙⫩㐩⤴ಥⰅ㇅⹥ⴅ㯥◥ⷅ㛙⯅⇙ⶦඥの㿅㿙ⷙ⢅㞅⸵⟥㵙㲅ₙ⠅⾵◥⾹Ⰵↅ㔅ⳉ⍧䋉㖅㧥ⲉ⩹Ⰵ➅⧅⸅㱥㌵₵ふ㾙㡵㪅㨴ጅ㎥㴙㬅㗹㜅㓹╵㶅㈙⽵㷥★㢅㙵∅⶝吅㳵⏅ぅ⺵⓵㾵‵⾛ቖ㺉Х☔థ♅␠ਉ㈥㘉㨥㨵≠ᘵ㸥㍩㵅ⲝ䵵㕖ⴥ㏑張㧡㽅㔙⣅❵✖⅙ⳅ⑆⒵⧑㽙㋩⛫䛅㪺⻅㻵⍥㚵⑥㠅㕵㼹☌ᦵⲹ㾱⊹␌༹㪹㭠▙ㆅ⯥ⶅ㾵㥉Ⰵ⇕⒅々⽉㚅㽕ㄉ≵⫵㹥㚙♵㡅↵㹵ⵥ㯕㮵⭥㥵㣕㶅⃥⍵ㆥ⭵㥅㝉㝵⣥⮥⚉⣹⣵⇥⼙㴅⛕⫹⚵㘙㊕⑵ⲉ⿥ⲕ⺹ㇵ⣕ℕ‥⯹
... [45408 more characters cut, run the example to see the whole response]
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
{"type":"hello","clientName":"client-0","versions":{"flowr":"2.17.21","r":"4.5.0","engine":"r-shell"}}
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
{"type":"response-file-analysis","format":"json","id":"1","results":{"parse":{"files":[{"parsed":"[1,1,1,6,7,0,\"expr\",false,\"x <- 1\"],[1,1,1,1,1,3,\"SYMBOL\",true,\"x\"],[1,1,1,1,3,7,\"expr\",false,\"x\"],[1,3,1,4,2,7,\"LEFT_ASSIGN\",true,\"<-\"],[1,6,1,6,4,5,\"NUM_CONST\",true,\"1\"],[1,6,1,6,5,7,\"expr\",false,\"1\"],[2,1,2,5,16,0,\"expr\",false,\"x + 1\"],[2,1,2,1,10,12,\"SYMBOL\",true,\"x\"],[2,1,2,1,12,16,\"expr\",false,\"x\"],[2,3,2,3,11,16,\"'+'\",true,\"+\"],[2,5,2,5,13,14,\"NUM_CONST\",true,\"1\"],[2,5,2,5,14,16,\"expr\",false,\"1\"]","filePath":"/tmp/tmp-5748-W917at1w7N7R-.R"}],".meta":{}},"normalize":{"ast":{"type":"RProject","files":[{"root":{"type":"RExpressionList","children":[{"type":"RBinaryOp","location":[1,3,1,4],"lhs":{"type":"RSymbol","location":[1,1,1,1],"content":"x","lexeme":"x","info":{"fullRange":[1,1,1,1],"adToks":[],"id":0,"parent":2,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-5748-W917at1w7N7R-.R"}},"rhs":{"location":[1,6,1,6],"lexeme":"1","info":{"fullRange":[1,6,1,6],"adToks":[],"id":1,"parent":2,"role":"bin-r","index":1,"nest":0,"file":"/tmp/tmp-5748-W917at1w7N7R-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,1,1,6],"adToks":[],"id":2,"parent":6,"nest":0,"file":"/tmp/tmp-5748-W917at1w7N7R-.R","index":0,"role":"el-c"}},{"type":"RBinaryOp","location":[2,3,2,3],"lhs":{"type":"RSymbol","location":[2,1,2,1],"content":"x","lexeme":"x","info":{"fullRange":[2,1,2,1],"adToks":[],"id":3,"parent":5,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-5748-W917at1w7N7R-.R"}},"rhs":{"location":[2,5,2,5],"lexeme":"1","info":{"fullRange":[2,5,2,5],"adToks":[],"id":4,"parent":5,"role":"bin-r","index":1,"nest":0,"file":"/tmp/tmp-5748-W917at1w7N7R-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"operator":"+","lexeme":"+","info":{"fullRange":[2,1,2,5],"adToks":[],"id":5,"parent":6,"nest":0,"file":"/tmp/tmp-5748-W917at1w7N7R-.R","index":1,"role":"el-c"}}],"info":{"adToks":[],"id":6,"nest":0,"file":"/tmp/tmp-5748-W917at1w7N7R-.R","role":"root","index":0}},"filePath":"/tmp/tmp-5748-W917at1w7N7R-.R"}],"info":{"id":7}},".meta":{}},"dataflow":{"unknownReferences":[],"in":[{"nodeId":2,"name":"<-","type":2},{"nodeId":5,"name":"+","type":2}],"out":[{"nodeId":0,"name":"x","type":4,"definedAt":2,"value":[1]}],"environment":{"level":0,"current":{"id":1208,"parent":"<BuiltInEnvironment>","memory":[["x",[{"nodeId":0,"name":"x","type":4,"definedAt":2,"value":[1]}]],["#sink:output",[{"nodeId":5,"name":"#sink:output","type":4,"definedAt":5,"cds":[]}]]],"globalEnv":true}},"graph":{"rootVertices":[1,0,2,3,4,5],"vertexInformation":[[1,{"tag":"value","id":1}],[0,{"tag":"vdef","id":0,"source":[1]}],[2,{"tag":"fcall","id":2,"name":"<-","onlyBuiltin":true,"args":[{"nodeId":0,"type":32},{"nodeId":1,"type":32}],"origin":["builtin:assign"]}],[3,{"tag":"use","id":3}],[4,{"tag":"value","id":4}],[5,{"tag":"fcall","id":5,"name":"+","onlyBuiltin":true,"args":[{"nodeId":3,"type":32},{"nodeId":4,"type":32}],"origin":["builtin:d"]}]],"edgeInformation":[[2,[[1,{"types":65}],[0,{"types":72}],["built-in:<-",{"types":5}],[3,{"types":4096}]]],[1,[[0,{"types":4096}]]],[0,[[2,{"types":4098}],[1,{"types":2}]]],[5,[[3,{"types":65}],[4,{"types":65}],["built-in:+",{"types":5}]]],[3,[[0,{"types":1}],[4,{"types":4096}]]],[4,[[5,{"types":4096}]]]],"_unknownSideEffects":[],"_ambientAccess":[[5,{"reads":["#options","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}]]},"entryPoint":2,"cfgEntry":1,"exitPoints":[{"type":0,"nodeId":5}],"hooks":[],".meta":{}}}}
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
{"type":"response-slice","id":"2","results":{"slice":{"timesHitThreshold":0,"result":[3,0,2,1],"slicedFor":[3,3],"freeNames":[],".meta":{}},"reconstruct":{"code":"x <- 1\nx","files":[{"path":"/tmp/tmp-5748-W917at1w7N7R-.R","code":"x <- 1\nx"}],"linesWithAutoSelected":0,".meta":{}}}}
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
{"type":"hello","clientName":"client-0","versions":{"flowr":"2.17.21","r":"4.5.0","engine":"r-shell"}}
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
{"type":"hello","clientName":"client-0","versions":{"flowr":"2.17.21","r":"4.5.0","engine":"r-shell"}}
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
{"type":"response-file-analysis","format":"json","id":"1","results":{"parse":{"files":[{"parsed":"[1,1,1,15,10,0,\"expr\",false,\"library(ggplot)\"],[1,1,1,7,1,3,\"SYMBOL_FUNCTION_CALL\",true,\"library\"],[1,1,1,7,3,10,\"expr\",false,\"library\"],[1,8,1,8,2,10,\"'('\",true,\"(\"],[1,9,1,14,4,6,\"SYMBOL\",true,\"ggplot\"],[1,9,1,14,6,10,\"expr\",false,\"ggplot\"],[1,15,1,15,5,10,\"')'\",true,\")\"],[2,1,2,14,23,0,\"expr\",false,\"library(dplyr)\"],[2,1,2,7,14,16,\"SYMBOL_FUNCTION_CALL\",true,\"library\"],[2,1,2,7,16,23,\"expr\",false,\"library\"],[2,8,2,8,15,23,\"'('\",true,\"(\"],[2,9,2,13,17,19,\"SYMBOL\",true,\"dplyr\"],[2,9,2,13,19,23,\"expr\",false,\"dplyr\"],[2,14,2,14,18,23,\"')'\",true,\")\"],[3,1,3,14,36,0,\"expr\",false,\"library(readr)\"],[3,1,3,7,27,29,\"SYMBOL_FUNCTION_CALL\",true,\"library\"],[3,1,3,7,29,36,\"expr\",false,\"library\"],[3,8,3,8,28,36,\"'('\",true,\"(\"],[3,9,3,13,30,32,\"SYMBOL\",true,\"readr\"],[3,9,3,13,32,36,\"expr\",false,\"readr\"],[3,14,3,14,31,36,\"')'\",true,\")\"],[5,1,5,25,42,-59,\"COMMENT\",true,\"# read data with read_csv\"],[6,1,6,28,59,0,\"expr\",false,\"data <- read_csv('data.csv')\"],[6,1,6,4,45,47,\"SYMBOL\",true,\"data\"],[6,1,6,4,47,59,\"expr\",false,\"data\"],[6,6,6,7,46,59,\"LEFT_ASSIGN\",true,\"<-\"],[6,9,6,28,57,59,\"expr\",false,\"read_csv('data.csv')\"],[6,9,6,16,48,50,\"SYMBOL_FUNCTION_CALL\",true,\"read_csv\"],[6,9,6,16,50,57,\"expr\",false,\"read_csv\"],[6,17,6,17,49,57,\"'('\",true,\"(\"],[6,18,6,27,51,53,\"STR_CONST\",true,\"'data.csv'\"],[6,18,6,27,53,57,\"expr\",false,\"'data.csv'\"],[6,28,6,28,52,57,\"')'\",true,\")\"],[7,1,7,30,76,0,\"expr\",false,\"data2 <- read_csv('data2.csv')\"],[7,1,7,5,62,64,\"SYMBOL\",true,\"data2\"],[7,1,7,5,64,76,\"expr\",false,\"data2\"],[7,7,7,8,63,76,\"LEFT_ASSIGN\",true,\"<-\"],[7,10,7,30,74,76,\"expr\",false,\"read_csv('data2.csv')\"],[7,10,7,17,65,67,\"SYMBOL_FUNCTION_CALL\",true,\"read_csv\"],[7,10,7,17,67,74,\"expr\",false,\"read_csv\"],[7,18,7,18,66,74,\"'('\",true,\"(\"],[7,19,7,29,68,70,\"STR_CONST\",true,\"'data2.csv'\"],[7,19,7,29,70,74,\"expr\",false,\"'data2.csv'\"],[7,30,7,30,69,74,\"')'\",true,\")\"],[9,1,9,17,98,0,\"expr\",false,\"m <- mean(data$x)\"],[9,1,9,1,81,83,\"SYMBOL\",true,\"m\"],[9,1,9,1,83,98,\"expr\",false,\"m\"],[9,3,9,4,82,98,\"LEFT_ASSIGN\",true,\"<-\"],[9,6,9,17,96,98,\"expr\",false,\"mean(data$x)\"],[9,6,9,9,84,86,\"SYMBOL_FUNCTION_CALL\",true,\"mean\"],[9,6,9,9,86,96,\"expr\",false,\"mean\"],[9,10,9,10,85,96,\"'('\",true,\"(\"],[9,11,9,16,91,96,\"expr\",false,\"data$x\"],[9,11,9,14,87,89,\"SYMBOL\",true,\"data\"],[9,11,9,14,89,91,\"expr\",false,\"data\"],[9,15,9,15,88,91,\"'$'\",true,\"$\"],[9,16,9,16,90,91,\"SYMBOL\",true,\"x\"],[9,17,9,17,92,96,\"')'\",true,\")\"],[10,1,10,8,110,0,\"expr\",false,\"print(m)\"],[10,1,10,5,101,103,\"SYMBOL_FUNCTION_CALL\",true,\"print\"],[10,1,10,5,103,110,\"expr\",false,\"print\"],[10,6,10,6,102,110,\"'('\",true,\"(\"],[10,7,10,7,104,106,\"SYMBOL\",true,\"m\"],[10,7,10,7,106,110,\"expr\",false,\"m\"],[10,8,10,8,105,110,\"')'\",true,\")\"],[12,1,14,20,158,0,\"expr\",false,\"data %>%\\n\\tggplot(aes(x = x, y = y)) +\\n\\tgeom_point()\"],[12,1,13,33,149,158,\"expr\",false,\"data %>%\\n\\tggplot(aes(x = x, y = y))\"],[12,1,12,4,116,118,\"SYMBOL\",true,\"data\"],[12,1,12,4,118,149,\"expr\",false,\"data\"],[12,6,12,8,117,149,\"SPECIAL\",true,\"%>%\"],[13,9,13,33,147,149,\"expr\",false,\"ggplot(aes(x = x, y = y))\"],[13,9,13,14,120,122,\"SYMBOL_FUNCTION_CALL\",true,\"ggplot\"],[13,9,13,14,122,147,\"expr\",false,\"ggplot\"],[13,15,13,15,121,147,\"'('\",true,\"(\"],[13,16,13,32,142,147,\"expr\",false,\"aes(x = x, y = y)\"],[13,16,13,18,123,125,\"SYMBOL_FUNCTION_CALL\",true,\"aes\"],[13,16,13,18,125,142,\"expr\",false,\"aes\"],[13,19,13,19,124,142,\"'('\",true,\"(\"],[13,20,13,20,126,142,\"SYMBOL_SUB\",true,\"x\"],[13,22,13,22,127,142,\"EQ_SUB\",true,\"=\"],[13,24,13,24,128,130,\"SYMBOL\",true,\"x\"],[13,24,13,24,130,142,\"expr\",false,\"x\"],[13,25,13,25,129,142,\"','\",true,\",\"],[13,27,13,27,134,142,\"SYMBOL_SUB\",true,\"y\"],[13,29,13,29,135,142,\"EQ_SUB\",true,\"=\"],[13,31,13,31,136,138,\"SYMBOL\",true,\"y\"],[13,31,13,31,138,142,\"expr\",false,\"y\"],[13,32,13,32,137,142,\"')'\",true,\")\"],[13,33,13,33,143,147,\"')'\",true,\")\"],[13,35,13,35,148,158,\"'+'\",true,\"+\"],[14,9,14,20,156,158,\"expr\",false,\"geom_point()\"],[14,9,14,18,151,153,\"SYMBOL_FUNCTION_CALL\",true,\"geom_point\"],[14,9,14,18,153,156,\"expr\",false,\"geom_point\"],[14,19,14,19,152,156,\"'('\",true,\"(\"],[14,20,14,20,154,156,\"')'\",true,\")\"],[16,1,16,22,184,0,\"expr\",false,\"plot(data2$x, data2$y)\"],[16,1,16,4,163,165,\"SYMBOL_FUNCTION_CALL\",true,\"plot\"],[16,1,16,4,165,184,\"expr\",false,\"plot\"],[16,5,16,5,164,184,\"'('\",true,\"(\"],[16,6,16,12,170,184,\"expr\",false,\"data2$x\"],[16,6,16,10,166,168,\"SYMBOL\",true,\"data2\"],[16,6,16,10,168,170,\"expr\",false,\"data2\"],[16,11,16,11,167,170,\"'$'\",true,\"$\"],[16,12,16,12,169,170,\"SYMBOL\",true,\"x\"],[16,13,16,13,171,184,\"','\",true,\",\"],[16,15,16,21,179,184,\"expr\",false,\"data2$y\"],[16,15,16,19,175,177,\"SYMBOL\",true,\"data2\"],[16,15,16,19,177,179,\"expr\",false,\"data2\"],[16,20,16,20,176,179,\"'$'\",true,\"$\"],[16,21,16,21,178,179,\"SYMBOL\",true,\"y\"],[16,22,16,22,180,184,\"')'\",true,\")\"],[17,1,17,24,209,0,\"expr\",false,\"points(data2$x, data2$y)\"],[17,1,17,6,188,190,\"SYMBOL_FUNCTION_CALL\",true,\"points\"],[17,1,17,6,190,209,\"expr\",false,\"points\"],[17,7,17,7,189,209,\"'('\",true,\"(\"],[17,8,17,14,195,209,\"expr\",false,\"data2$x\"],[17,8,17,12,191,193,\"SYMBOL\",true,\"data2\"],[17,8,17,12,193,195,\"expr\",false,\"data2\"],[17,13,17,13,192,195,\"'$'\",true,\"$\"],[17,14,17,14,194,195,\"SYMBOL\",true,\"x\"],[17,15,17,15,196,209,\"','\",true,\",\"],[17,17,17,23,204,209,\"expr\",false,\"data2$y\"],[17,17,17,21,200,202,\"SYMBOL\",true,\"data2\"],[17,17,17,21,202,204,\"expr\",false,\"data2\"],[17,22,17,22,201,204,\"'$'\",true,\"$\"],[17,23,17,23,203,204,\"SYMBOL\",true,\"y\"],[17,24,17,24,205,209,\"')'\",true,\")\"],[19,1,19,20,235,0,\"expr\",false,\"print(mean(data2$k))\"],[19,1,19,5,215,217,\"SYMBOL_FUNCTION_CALL\",true,\"print\"],[19,1,19,5,217,235,\"expr\",false,\"print\"],[19,6,19,6,216,235,\"'('\",true,\"(\"],[19,7,19,19,230,235,\"expr\",false,\"mean(data2$k)\"],[19,7,19,10,218,220,\"SYMBOL_FUNCTION_CALL\",true,\"mean\"],[19,7,19,10,220,230,\"expr\",false,\"mean\"],[19,11,19,11,219,230,\"'('\",true,\"(\"],[19,12,19,18,225,230,\"expr\",false,\"data2$k\"],[19,12,19,16,221,223,\"SYMBOL\",true,\"data2\"],[19,12,19,16,223,225,\"expr\",false,\"data2\"],[19,17,19,17,222,225,\"'$'\",true,\"$\"],[19,18,19,18,224,225,\"SYMBOL\",true,\"k\"],[19,19,19,19,226,230,\"')'\",true,\")\"],[19,20,19,20,231,235,\"')'\",true,\")\"]","filePath":"/tmp/tmp-5748-rpN9yZqYUSAN-.R"}],".meta":{}},"normalize":{"ast":{"type":"RProject","files":[{"root":{"type":"RExpressionList","children":[{"type":"RFunctionCall","named":true,"location":[1,1,1,7],"lexeme":"library","functionName":{"type":"RSymbol","location":[1,1,1,7],"content":"library","lexeme":"library","info":{"fullRange":[1,1,1,15],"adToks":[],"id":0,"parent":3,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-5748-rpN9yZqYUSAN-.R"}},"arguments":[{"type":"RArgument","location":[1,9,1,14],"lexeme":"ggplot","value":{"type":"RSymbol","location":[1,9,1,14],"content":"ggplot","lexeme":"ggplot","info":{"fullRange":[1,9,1,14],"adToks":[],"id":1,"parent":2,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-5748-rpN9yZqYUSAN-.R"}},"info":{"fullRange":[1,9,1,14],"adToks":[],"id":2,"parent":3,"nest":0,"file":"/tmp/tmp-5748-rpN9yZqYUSAN-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[1,1,1,15],"adToks":[],"id":3,"parent":90,"nest":0,"file":"/tmp/tmp-5748-rpN9yZqYUSAN-.R","index":0,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[2,1,2,7],"lexeme":"library","functionName":{"type":"RSymbol","location":[2,1,2,7],"content":"library","lexeme":"library","info":{"fullRange":[2,1,2,14],"adToks":[],"id":4,"parent":7,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-5748-rpN9yZqYUSAN-.R"}},"arguments":[{"type":"RArgument","location":[2,9,2,13],"lexeme":"dplyr","value":{"type":"RSymbol","location":[2,9,2,13],"content":"dplyr","lexeme":"dplyr","info":{"fullRange":[2,9,2,13],"adToks":[],"id":5,"parent":6,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-5748-rpN9yZqYUSAN-.R"}},"info":{"fullRange":[2,9,2,13],"adToks":[],"id":6,"parent":7,"nest":0,"file":"/tmp/tmp-5748-rpN9yZqYUSAN-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[2,1,2,14],"adToks":[],"id":7,"parent":90,"nest":0,"file":"/tmp/tmp-5748-rpN9yZqYUSAN-.R","index":1,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[3,1,3,7],"lexeme":"library","functionName":{"type":"RSymbol","location":[3,1,3,7],"content":"library","lexeme":"library","info":{"fullRange":[3,1,3,14],"adToks":[],"id":8,"parent":11,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-5748-rpN9yZqYUSAN-.R"}},"arguments":[{"type":"RArgument","location":[3,9,3,13],"lexeme":"readr","value":{"type":"RSymbol","location":[3,9,3,13],"content":"readr","lexeme":"readr","info":{"fullRange":[3,9,3,13],"adToks":[],"id":9,"parent":10,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-5748-rpN9yZqYUSAN-.R"}},"info":{"fullRange":[3,9,3,13],"adToks":[],"id":10,"parent":11,"nest":0,"file":"/tmp/tmp-5748-rpN9yZqYUSAN-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[3,1,3,14],"adToks":[],"id":11,"parent":90,"nest":0,"file":"/tmp/tmp-5748-rpN9yZqYUSAN-.R","index":2,"role":"el-c"}},{"type":"RBinaryOp","location":[6,6,6,7],"lhs":{"type":"RSymbol","location":[6,1,6,4],"content":"data","lexeme":"data","info":{"fullRange":[6,1,6,4],"adToks":[],"id":12,"parent":17,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-5748-rpN9yZqYUSAN-.R"}},"rhs":{"type":"RFunctionCall","named":true,"location":[6,9,6,16],"lexeme":"read_csv","functionName":{"type":"RSymbol","location":[6,9,6,16],"content":"read_csv","lexeme":"read_csv","info":{"fullRange":[6,9,6,28],"adToks":[],"id":13,"parent":16,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-5748-rpN9yZqYUSAN-.R"}},"arguments":[{"type":"RArgument","location":[6,18,6,27],"lexeme":"'data.csv'","value":{"type":"RString","location":[6,18,6,27],"content":{"str":"data.csv","quotes":"'"},"lexeme":"'data.csv'","info":{"fullRange":[6,18,6,27],"adToks":[],"id":14,"parent":15,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-5748-rpN9yZqYUSAN-.R"}},"info":{"fullRange":[6,18,6,27],"adToks":[],"id":15,"parent":16,"nest":0,"file":"/tmp/tmp-5748-rpN9yZqYUSAN-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[6,9,6,28],"adToks":[],"id":16,"parent":17,"nest":0,"file":"/tmp/tmp-5748-rpN9yZqYUSAN-.R","index":1,"role":"bin-r"}},"operator":"<-","lexeme":"<-","info":{"fullRange":[6,1,6,28],"adToks":[{"type":"RComment","location":[5,1,5,25],"lexeme":"# read data with read_csv","info":{"fullRange":[6,1,6,28],"adToks":[]}}],"id":17,"parent":90,"nest":0,"file":"/tmp/tmp-5748-rpN9yZqYUSAN-.R","index":3,"role":"el-c"}},{"type":"RBinaryOp","location":[7,7,7,8],"lhs":{"type":"RSymbol","location":[7,1,7,5],"content":"data2","lexeme":"data2","info":{"fullRange":[7,1,7,5],"adToks":[],"id":18,"parent":23,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-5748-rpN9yZqYUSAN-.R"}},"rhs":{"type":"RFunctionCall","named":true,"location":[7,10,7,17],"lexeme":"read_csv","functionName":{"type":"RSymbol","location":[7,10,7,17],"content":"read_csv","lexeme":"read_csv","info":{"fullRange":[7,10,7,30],"adToks":[],"id":19,"parent":22,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-5748-rpN9yZqYUSAN-.R"}},"arguments":[{"type":"RArgument","location":[7,19,7,29],"lexeme":"'data2.csv'","value":{"type":"RString","location":[7,19,7,29],"content":{"str":"data2.csv","quotes":"'"},"lexeme":"'data2.csv'","info":{"fullRange":[7,19,7,29],"adToks":[],"id":20,"parent":21,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-5748-rpN9yZqYUSAN-.R"}},"info":{"fullRange":[7,19,7,29],"adToks":[],"id":21,"parent":22,"nest":0,"file":"/tmp/tmp-5748-rpN9yZqYUSAN-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[7,10,7,30],"adToks":[],"id":22,"parent":23,"nest":0,"file":"/tmp/tmp-5748-rpN9yZqYUSAN-.R","index":1,"role":"bin-r"}},"operator":"<-","lexeme":"<-","info":{"fullRange":[7,1,7,30],"adToks":[],"id":23,"parent":90,"nest":0,"file":"/tmp/tmp-5748-rpN9yZqYUSAN-.R","index":4,"role":"el-c"}},{"type":"RBinaryOp","location":[9,3,9,4],"lhs":{"type":"RSymbol","location":[9,1,9,1],"content":"m","lexeme":"m","info":{"fullRange":[9,1,9,1],"adToks":[],"id":24,"parent":32,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-5748-rpN9yZqYUSAN-.R"}},"rhs":{"type":"RFunctionCall","named":true,"location":[9,6,9,9],"lexeme":"mean","functionName":{"type":"RSymbol","location":[9,6,9,9],"content":"mean","lexeme":"mean","info":{"fullRange":[9,6,9,17],"adToks":[],"id":25,"parent":31,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-5748-rpN9yZqYUSAN-.R"}},"arguments":[{"type":"RArgument","location":[9,11,9,16],"lexeme":"data$x","value":{"type":"RAccess","location":[9,15,9,15],"lexeme":"$","accessed":{"type":"RSymbol","location":[9,11,9,14],"content":"data","lexeme":"data","info":{"fullRange":[9,11,9,14],"adToks":[],"id":26,"parent":29,"role":"acc","index":0,"nest":0,"file":"/tmp/tmp-5748-rpN9yZqYUSAN-.R"}},"operator":"$","access":[{"type":"RArgument","location":[9,16,9,16],"lexeme":"x","value":{"type":"RSymbol","location":[9,16,9,16],"content":"x","lexeme":"x","info":{"fullRange":[9,16,9,16],"adToks":[],"id":27,"parent":28,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-5748-rpN9yZqYUSAN-.R"}},"info":{"fullRange":[9,16,9,16],"adToks":[],"id":28,"parent":29,"nest":0,"file":"/tmp/tmp-5748-rpN9yZqYUSAN-.R","index":1,"role":"idx-acc"}}],"info":{"fullRange":[9,11,9,16],"adToks":[],"id":29,"parent":30,"nest":0,"file":"/tmp/tmp-5748-rpN9yZqYUSAN-.R","index":0,"role":"arg-v"}},"info":{"fullRange":[9,11,9,16],"adToks":[],"id":30,"parent":31,"nest":0,"file":"/tmp/tmp-5748-rpN9yZqYUSAN-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[9,6,9,17],"adToks":[],"id":31,"parent":32,"nest":0,"file":"/tmp/tmp-5748-rpN9yZqYUSAN-.R","index":1,"role":"bin-r"}},"operator":"<-","lexeme":"<-","info":{"fullRange":[9,1,9,17],"adToks":[],"id":32,"parent":90,"nest":0,"file":"/tmp/tmp-5748-rpN9yZqYUSAN-.R","index":5,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[10,1,10,5],"lexeme":"print","functionName":{"type":"RSymbol","location":[10,1,10,5],"content":"print","lexeme":"print","info":{"fullRange":[10,1,10,8],"adToks":[],"id":33,"parent":36,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-5748-rpN9yZqYUSAN-.R"}},"arguments":[{"type":"RArgument","location":[10,7,10,7],"lexeme":"m","value":{"type":"RSymbol","location":[10,7,10,7],"content":"m","lexeme":"m","info":{"fullRange":[10,7,10,7],"adToks":[],"id":34,"parent":35,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-5748-rpN9yZqYUSAN-.R"}},"info":{"fullRange":[10,7,10,7],"adToks":[],"id":35,"parent":36,"nest":0,"file":"/tmp/tmp-5748-rpN9yZqYUSAN-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[10,1,10,8],"adToks":[],"id":36,"parent":90,"nest":0,"file":"/tmp/tmp-5748-rpN9yZqYUSAN-.R","index":6,"role":"el-c"}},{"type":"RBinaryOp","location":[13,35,13,35],"lhs":{"type":"RFunctionCall","named":true,"infixSpecial":true,"lexeme":"data %>%\n\tggplot(aes(x = x, y = y))","location":[12,6,12,8],"functionName":{"type":"RSymbol","location":[12,6,12,8],"lexeme":"%>%","content":"%>%","info":{"id":37,"parent":52,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-5748-rpN9yZqYUSAN-.R"}},"arguments":[{"type":"RArgument","location":[12,1,12,4],"value":{"type":"RSymbol","location":[12,1,12,4],"content":"data","lexeme":"data","info":{"fullRange":[12,1,12,4],"adToks":[],"id":38,"parent":39,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-5748-rpN9yZqYUSAN-.R"}},"lexeme":"data","info":{"id":39,"parent":52,"nest":0,"file":"/tmp/tmp-5748-rpN9yZqYUSAN-.R","index":1,"role":"call-arg"}},{"type":"RArgument","location":[13,9,13,14],"value":{"type":"RFunctionCall","named":true,"location":[13,9,13,14],"lexeme":"ggplot","functionName":{"type":"RSymbol","location":[13,9,13,14],"content":"ggplot","lexeme":"ggplot","info":{"fullRange":[13,9,13,33],"adToks":[],"id":40,"parent":50,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-5748-rpN9yZqYUSAN-.R"}},"arguments":[{"type":"RArgument","location":[13,16,13,32],"lexeme":"aes(x = x, y = y)","value":{"type":"RFunctionCall","named":true,"location":[13,16,13,18],"lexeme":"aes","functionName":{"type":"RSymbol","location":[13,16,13,18],"content":"aes","lexeme":"aes","info":{"fullRange":[13,16,13,32],"adToks":[],"id":41,"parent":48,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-5748-rpN9yZqYUSAN-.R"}},"arguments":[{"type":"RArgument","location":[13,20,13,20],"lexeme":"x","name":{"type":"RSymbol","location":[13,20,13,20],"content":"x","lexeme":"x","info":{"fullRange":[13,20,13,20],"adToks":[],"id":42,"parent":44,"role":"arg-n","index":0,"nest":0,"file":"/tmp/tmp-5748-rpN9yZqYUSAN-.R"}},"value":{"type":"RSymbol","location":[13,24,13,24],"content":"x","lexeme":"x","info":{"fullRange":[13,24,13,24],"adToks":[],"id":43,"parent":44,"role":"arg-v","index":1,"nest":0,"file":"/tmp/tmp-5748-rpN9yZqYUSAN-.R"}},"info":{"fullRange":[13,20,13,20],"adToks":[],"id":44,"parent":48,"nest":0,"file":"/tmp/tmp-5748-rpN9yZqYUSAN-.R","index":1,"role":"call-arg"}},{"type":"RArgument","location":[13,27,13,27],"lexeme":"y","name":{"type":"RSymbol","location":[13,27,13,27],"content":"y","lexeme":"y","info":{"fullRange":[13,27,13,27],"adToks":[],"id":45,"parent":47,"role":"arg-n","index":0,"nest":0,"file":"/tmp/tmp-5748-rpN9yZqYUSAN-.R"}},"value":{"type":"RSymbol","location":[13,31,13,31],"content":"y","lexeme":"y","info":{"fullRange":[13,31,13,31],"adToks":[],"id":46,"parent":47,"role":"arg-v","index":1,"nest":0,"file":"/tmp/tmp-5748-rpN9yZqYUSAN-.R"}},"info":{"fullRange":[13,27,13,27],"adToks":[],"id":47,"parent":48,"nest":0,"file":"/tmp/tmp-5748-rpN9yZqYUSAN-.R","index":2,"role":"call-arg"}}],"info":{"fullRange":[13,16,13,32],"adToks":[],"id":48,"parent":49,"nest":0,"file":"/tmp/tmp-5748-rpN9yZqYUSAN-.R","index":0,"role":"arg-v"}},"info":{"fullRange":[13,16,13,32],"adToks":[],"id":49,"parent":50,"nest":0,"file":"/tmp/tmp-5748-rpN9yZqYUSAN-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[13,9,13,33],"adToks":[],"id":50,"parent":51,"nest":0,"file":"/tmp/tmp-5748-rpN9yZqYUSAN-.R","index":0,"role":"arg-v"}},"lexeme":"ggplot","info":{"id":51,"parent":52,"nest":0,"file":"/tmp/tmp-5748-rpN9yZqYUSAN-.R","index":2,"role":"call-arg"}}],"info":{"adToks":[],"id":52,"parent":55,"nest":0,"file":"/tmp/tmp-5748-rpN9yZqYUSAN-.R","role":"bin-l"}},"rhs":{"type":"RFunctionCall","named":true,"location":[14,9,14,18],"lexeme":"geom_point","functionName":{"type":"RSymbol","location":[14,9,14,18],"content":"geom_point","lexeme":"geom_point","info":{"fullRange":[14,9,14,20],"adToks":[],"id":53,"parent":54,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-5748-rpN9yZqYUSAN-.R"}},"arguments":[],"info":{"fullRange":[14,9,14,20],"adToks":[],"id":54,"parent":55,"nest":0,"file":"/tmp/tmp-5748-rpN9yZqYUSAN-.R","index":1,"role":"bin-r"}},"operator":"+","lexeme":"+","info":{"fullRange":[12,1,14,20],"adToks":[],"id":55,"parent":90,"nest":0,"file":"/tmp/tmp-5748-rpN9yZqYUSAN-.R","index":7,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[16,1,16,4],"lexeme":"plot","functionName":{"type":"RSymbol","location":[16,1,16,4],"content":"plot","lexeme":"plot","info":{"fullRange":[16,1,16,22],"adToks":[],"id":56,"parent":67,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-5748-rpN9yZqYUSAN-.R"}},"arguments":[{"type":"RArgument","location":[16,6,16,12],"lexeme":"data2$x","value":{"type":"RAccess","location":[16,11,16,11],"lexeme":"$","accessed":{"type":"RSymbol","location":[16,6,16,10],"content":"data2","lexeme":"data2","info":{"fullRange":[16,6,16,10],"adToks":[],"id":57,"parent":60,"role":"acc","index":0,"nest":0,"fi
... [1030370 more characters cut, run the example to see the whole response]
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
                            - **argIdx** [optional] _The index of the argument that contains the library name._ (number)
                            - **argName** [optional] _The name of the argument that contains the library name._ (string)
                    - **remoteFunctions** [optional] _The set of remote functions to search for._ (array)
                    Valid item types:
                        - (object)
                            - **name** [required] _The name of the library function._ (string)
                            - **package** [optional] _The package name of the library function_ (string)
                            - **argIdx** [optional] _The index of the argument that contains the library name._ (number)
                            - **argName** [optional] _The name of the argument that contains the library name._ (string)
                    - **sourceFunctions** [optional] _The set of source functions to search for._ (array)
                    Valid item types:
                        - (object)
                            - **name** [required] _The name of the library function._ (string)
                            - **package** [optional] _The package name of the library function_ (string)
                            - **argIdx** [optional] _The index of the argument that contains the library name._ (number)
                            - **argName** [optional] _The name of the argument that contains the library name._ (string)
                    - **readFunctions** [optional] _The set of read functions to search for._ (array)
                    Valid item types:
                        - (object)
                            - **name** [required] _The name of the library function._ (string)
                            - **package** [optional] _The package name of the library function_ (string)
                            - **argIdx** [optional] _The index of the argument that contains the library name._ (number)
                            - **argName** [optional] _The name of the argument that contains the library name._ (string)
                    - **writeFunctions** [optional] _The set of write functions to search for._ (array)
                    Valid item types:
                        - (object)
                            - **name** [required] _The name of the library function._ (string)
                            - **package** [optional] _The package name of the library function_ (string)
                            - **argIdx** [optional] _The index of the argument that contains the library name._ (number)
                            - **argName** [optional] _The name of the argument that contains the library name._ (string)
                    - **visualizeFunctions** [optional] _The set of visualize functions to search for._ (array)
                    Valid item types:
                        - (object)
                            - **name** [required] _The name of the library function._ (string)
                            - **package** [optional] _The package name of the library function_ (string)
                            - **argIdx** [optional] _The index of the argument that contains the library name._ (number)
                            - **argName** [optional] _The name of the argument that contains the library name._ (string)
                    - **transformFunctions** [optional] _The set of transform functions to search for._ (array)
                    Valid item types:
                        - (object)
                            - **name** [required] _The name of the library function._ (string)
                            - **package** [optional] _The package name of the library function_ (string)
                            - **argIdx** [optional] _The index of the argument that contains the library name._ (number)
                            - **argName** [optional] _The name of the argument that contains the library name._ (string)
                    - **testFunctions** [optional] _The set of test functions to search for._ (array)
                    Valid item types:
                        - (object)
                            - **name** [required] _The name of the library function._ (string)
                            - **package** [optional] _The package name of the library function_ (string)
                            - **argIdx** [optional] _The index of the argument that contains the library name._ (number)
                            - **argName** [optional] _The name of the argument that contains the library name._ (string)
                    - **statisticsFunctions** [optional] _The set of statistics functions to search for._ (array)
                    Valid item types:
                        - (object)
                            - **name** [required] _The name of the library function._ (string)
                            - **package** [optional] _The package name of the library function_ (string)
                            - **argIdx** [optional] _The index of the argument that contains the library name._ (number)
                            - **argName** [optional] _The name of the argument that contains the library name._ (string)
                    - **interactiveFunctions** [optional] _The set of interactive functions to search for._ (array)
                    Valid item types:
                        - (object)
                            - **name** [required] _The name of the library function._ (string)
                            - **package** [optional] _The package name of the library function_ (string)
                            - **argIdx** [optional] _The index of the argument that contains the library name._ (number)
                            - **argName** [optional] _The name of the argument that contains the library name._ (string)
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
                    - **search** [required] _The search query to execute._ (object)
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
                            Only allows: 'Forced', 'NoDefault', 'Alias', 'Value', 'Shape', 'Flag', 'Resource', 'Written', 'Nse', 'Callee', 'Presence', 'Bounds', 'Atomic', 'Handle', 'Lazy', 'Injectable', 'Deparsed', 'Optional', 'Required', 'Guarded', 'Pure', 'MayPure', 'Throws', 'Invisible', 'Generic', 'Method', 'Scope', 'NonDet', 'Ambient', 'Configures', 'Ffi', 'Lang', 'Strict', 'Concurrent', 'Primitive', 'Random', 'File', 'TempFile', 'Network', 'Process', 'User', 'Interactive', 'CommandLine', 'Glob', 'Graphics', 'Console', 'Database', 'Opens', 'Closes', 'Reads', 'Writes', 'Prints', 'Narrows', 'Edits', 'Statistics', 'Transforms', 'Deprecated', 'Eval', 'Html', 'JavaScript', 'LoadsPackage', 'AttachesPackage', 'ChecksPackage', 'DetachesPackage', 'Declares', 'Frames', 'AsksExistence', 'GetsIfPresent', 'ListsNames', 'ShowsValue', 'SetDifference', 'EndsDocument', 'RecordsPlot', 'SetsParentEnv'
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
                - _The resolve value query used to get definitions of an identifier_ (object)
                    - **type** [required] _The type of the query._ (string)
                        Only allows: 'origin'
                    - **criterion** [required] _The slicing criteria to use_ (string)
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
