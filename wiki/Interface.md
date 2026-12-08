_<span title="an overview of flowR's interface">Generated</span> from '[wiki-interface.ts](https://github.com/flowr-analysis/flowr/tree/main/src/documentation/wiki-interface.ts "src/documentation/wiki-interface.ts")' on 2026-12-08, 12:57:55 UTC (v2.17.21, R v4.6.2), do not edit directly._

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
Query: linter (5 ms)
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
{"type":"response-file-analysis","format":"json","id":"1","results":{"parse":{"files":[{"parsed":"[1,1,1,6,7,0,\"expr\",false,\"x <- 1\"],[1,1,1,1,1,3,\"SYMBOL\",true,\"x\"],[1,1,1,1,3,7,\"expr\",false,\"x\"],[1,3,1,4,2,7,\"LEFT_ASSIGN\",true,\"<-\"],[1,6,1,6,4,5,\"NUM_CONST\",true,\"1\"],[1,6,1,6,5,7,\"expr\",false,\"1\"],[2,1,2,5,16,0,\"expr\",false,\"x + 1\"],[2,1,2,1,10,12,\"SYMBOL\",true,\"x\"],[2,1,2,1,12,16,\"expr\",false,\"x\"],[2,3,2,3,11,16,\"'+'\",true,\"+\"],[2,5,2,5,13,14,\"NUM_CONST\",true,\"1\"],[2,5,2,5,14,16,\"expr\",false,\"1\"]","filePath":"/tmp/tmp-1413368-A7ub1UyYzzpZ-.R"}],".meta":{}},"normalize":{"ast":{"type":"RProject","files":[{"root":{"type":"RExpressionList","children":[{"type":"RBinaryOp","location":[1,3,1,4],"lhs":{"type":"RSymbol","location":[1,1,1,1],"content":"x","lexeme":"x","info":{"fullRange":[1,1,1,1],"adToks":[],"id":0,"parent":2,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-1413368-A7ub1UyYzzpZ-.R"}},"rhs":{"location":[1,6,1,6],"lexeme":"1","info":{"fullRange":[1,6,1,6],"adToks":[],"id":1,"parent":2,"role":"bin-r","index":1,"nest":0,"file":"/tmp/tmp-1413368-A7ub1UyYzzpZ-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,1,1,6],"adToks":[],"id":2,"parent":6,"nest":0,"file":"/tmp/tmp-1413368-A7ub1UyYzzpZ-.R","index":0,"role":"el-c"}},{"type":"RBinaryOp","location":[2,3,2,3],"lhs":{"type":"RSymbol","location":[2,1,2,1],"content":"x","lexeme":"x","info":{"fullRange":[2,1,2,1],"adToks":[],"id":3,"parent":5,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-1413368-A7ub1UyYzzpZ-.R"}},"rhs":{"location":[2,5,2,5],"lexeme":"1","info":{"fullRange":[2,5,2,5],"adToks":[],"id":4,"parent":5,"role":"bin-r","index":1,"nest":0,"file":"/tmp/tmp-1413368-A7ub1UyYzzpZ-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"operator":"+","lexeme":"+","info":{"fullRange":[2,1,2,5],"adToks":[],"id":5,"parent":6,"nest":0,"file":"/tmp/tmp-1413368-A7ub1UyYzzpZ-.R","index":1,"role":"el-c"}}],"info":{"adToks":[],"id":6,"nest":0,"file":"/tmp/tmp-1413368-A7ub1UyYzzpZ-.R","role":"root","index":0}},"filePath":"/tmp/tmp-1413368-A7ub1UyYzzpZ-.R"}],"info":{"id":7}},".meta":{}},"dataflow":{"unknownReferences":[],"in":[{"nodeId":2,"name":"<-","type":2},{"nodeId":5,"name":"+","type":2}],"out":[{"nodeId":0,"name":"x","type":4,"definedAt":2,"value":[1]}],"environment":{"level":0,"current":{"id":2543,"parent":"<BuiltInEnvironment>","memory":[["x",[{"nodeId":0,"name":"x","type":4,"definedAt":2,"value":[1]}]],["#sink:output",[{"nodeId":5,"name":"#sink:output","type":4,"definedAt":5,"cds":[]}]]],"globalEnv":true}},"graph":{"rootVertices":[1,0,2,3,4,5],"vertexInformation":[[1,{"tag":"value","id":1}],[0,{"tag":"vdef","id":0,"source":[1]}],[2,{"tag":"fcall","id":2,"name":"<-","onlyBuiltin":true,"args":[{"nodeId":0,"type":32},{"nodeId":1,"type":32}],"origin":["builtin:assign"]}],[3,{"tag":"use","id":3}],[4,{"tag":"value","id":4}],[5,{"tag":"fcall","id":5,"name":"+","onlyBuiltin":true,"args":[{"nodeId":3,"type":32},{"nodeId":4,"type":32}],"origin":["builtin:d"]}]],"edgeInformation":[[2,[[1,{"types":65}],[0,{"types":72}],["built-in:<-",{"types":5}],[3,{"types":4096}]]],[1,[[0,{"types":4096}]]],[0,[[2,{"types":4098}],[1,{"types":2}]]],[5,[[3,{"types":65}],[4,{"types":65}],["built-in:+",{"types":5}]]],[3,[[0,{"types":1}],[4,{"types":4096}]]],[4,[[5,{"types":4096}]]]],"_unknownSideEffects":[],"_ambientAccess":[[5,{"reads":["#options","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}]]},"entryPoint":2,"cfgEntry":1,"exitPoints":[{"type":0,"nodeId":5}],"hooks":[],".meta":{}}}}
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
{"type":"response-file-analysis","format":"json","id":"1","cfg":{"graph":{"roots":[0,1,2,6,5,7,8,12,11,13,14,15,16,17,18,19,23,25,27,29,30,31],"vtxInfos":[[0,[2,0]],[1,[2,1]],[2,[2,2]],[6,[2,6]],[5,[2,5]],[7,[1,7]],[8,[2,8]],[12,[2,12]],[11,[2,11]],[13,[1,13]],[14,[2,14]],[15,[1,15]],[16,[2,16]],[17,[2,17]],[18,[2,18]],[19,[2,19]],[23,[2,23]],[25,[1,25]],[27,[2,27]],[29,[1,29]],[30,[2,30]],[31,[1,31]]],"bbChildren":[],"edgeInfos":[[2,[[6,{"id":15,"when":true}],[12,{"id":15,"when":false}]]],[0,[[1,0]]],[1,[[2,0]]],[7,[[8,0]]],[6,[[5,0]]],[5,[[7,0]]],[8,[[15,0]]],[15,[[17,0]]],[13,[[14,0]]],[12,[[11,0]]],[11,[[13,0]]],[14,[[15,0]]],[19,[[16,0]]],[18,[[19,0]]],[17,[[18,0]]],[25,[[27,0]]],[23,[[25,0]]],[29,[[30,0]]],[27,[[29,0]]],[30,[[16,0]]],[16,[[23,{"id":31,"when":true}],[31,{"id":31,"when":false}]]]],"mayHaveBasicBlocks":false},"entryPoints":[0],"exitPoints":[31],"returns":[],"breaks":[],"nexts":[]},"results":{"parse":{"files":[{"parsed":"[1,1,1,42,38,0,\"expr\",false,\"if(unknown > 0) { x <- 2 } else { x <- 5 }\"],[1,1,1,2,1,38,\"IF\",true,\"if\"],[1,3,1,3,2,38,\"'('\",true,\"(\"],[1,4,1,14,9,38,\"expr\",false,\"unknown > 0\"],[1,4,1,10,3,5,\"SYMBOL\",true,\"unknown\"],[1,4,1,10,5,9,\"expr\",false,\"unknown\"],[1,12,1,12,4,9,\"GT\",true,\">\"],[1,14,1,14,6,7,\"NUM_CONST\",true,\"0\"],[1,14,1,14,7,9,\"expr\",false,\"0\"],[1,15,1,15,8,38,\"')'\",true,\")\"],[1,17,1,26,22,38,\"expr\",false,\"{ x <- 2 }\"],[1,17,1,17,12,22,\"'{'\",true,\"{\"],[1,19,1,24,19,22,\"expr\",false,\"x <- 2\"],[1,19,1,19,13,15,\"SYMBOL\",true,\"x\"],[1,19,1,19,15,19,\"expr\",false,\"x\"],[1,21,1,22,14,19,\"LEFT_ASSIGN\",true,\"<-\"],[1,24,1,24,16,17,\"NUM_CONST\",true,\"2\"],[1,24,1,24,17,19,\"expr\",false,\"2\"],[1,26,1,26,18,22,\"'}'\",true,\"}\"],[1,28,1,31,23,38,\"ELSE\",true,\"else\"],[1,33,1,42,35,38,\"expr\",false,\"{ x <- 5 }\"],[1,33,1,33,25,35,\"'{'\",true,\"{\"],[1,35,1,40,32,35,\"expr\",false,\"x <- 5\"],[1,35,1,35,26,28,\"SYMBOL\",true,\"x\"],[1,35,1,35,28,32,\"expr\",false,\"x\"],[1,37,1,38,27,32,\"LEFT_ASSIGN\",true,\"<-\"],[1,40,1,40,29,30,\"NUM_CONST\",true,\"5\"],[1,40,1,40,30,32,\"expr\",false,\"5\"],[1,42,1,42,31,35,\"'}'\",true,\"}\"],[2,1,2,36,84,0,\"expr\",false,\"for(i in 1:x) { print(x); print(i) }\"],[2,1,2,3,41,84,\"FOR\",true,\"for\"],[2,4,2,13,53,84,\"forcond\",false,\"(i in 1:x)\"],[2,4,2,4,42,53,\"'('\",true,\"(\"],[2,5,2,5,43,53,\"SYMBOL\",true,\"i\"],[2,7,2,8,44,53,\"IN\",true,\"in\"],[2,10,2,12,51,53,\"expr\",false,\"1:x\"],[2,10,2,10,45,46,\"NUM_CONST\",true,\"1\"],[2,10,2,10,46,51,\"expr\",false,\"1\"],[2,11,2,11,47,51,\"':'\",true,\":\"],[2,12,2,12,48,50,\"SYMBOL\",true,\"x\"],[2,12,2,12,50,51,\"expr\",false,\"x\"],[2,13,2,13,49,53,\"')'\",true,\")\"],[2,15,2,36,81,84,\"expr\",false,\"{ print(x); print(i) }\"],[2,15,2,15,54,81,\"'{'\",true,\"{\"],[2,17,2,24,64,81,\"expr\",false,\"print(x)\"],[2,17,2,21,55,57,\"SYMBOL_FUNCTION_CALL\",true,\"print\"],[2,17,2,21,57,64,\"expr\",false,\"print\"],[2,22,2,22,56,64,\"'('\",true,\"(\"],[2,23,2,23,58,60,\"SYMBOL\",true,\"x\"],[2,23,2,23,60,64,\"expr\",false,\"x\"],[2,24,2,24,59,64,\"')'\",true,\")\"],[2,25,2,25,65,81,\"';'\",true,\";\"],[2,27,2,34,77,81,\"expr\",false,\"print(i)\"],[2,27,2,31,68,70,\"SYMBOL_FUNCTION_CALL\",true,\"print\"],[2,27,2,31,70,77,\"expr\",false,\"print\"],[2,32,2,32,69,77,\"'('\",true,\"(\"],[2,33,2,33,71,73,\"SYMBOL\",true,\"i\"],[2,33,2,33,73,77,\"expr\",false,\"i\"],[2,34,2,34,72,77,\"')'\",true,\")\"],[2,36,2,36,78,81,\"'}'\",true,\"}\"]","filePath":"/tmp/tmp-1413368-HIQOaTwTgytY-.R"}],".meta":{}},"normalize":{"ast":{"type":"RProject","files":[{"root":{"type":"RExpressionList","children":[{"type":"RIfThenElse","condition":{"type":"RBinaryOp","location":[1,12,1,12],"lhs":{"type":"RSymbol","location":[1,4,1,10],"content":"unknown","lexeme":"unknown","info":{"fullRange":[1,4,1,10],"adToks":[],"id":0,"parent":2,"role":"bin-l","index":0,"nest":1,"file":"/tmp/tmp-1413368-HIQOaTwTgytY-.R"}},"rhs":{"location":[1,14,1,14],"lexeme":"0","info":{"fullRange":[1,14,1,14],"adToks":[],"id":1,"parent":2,"role":"bin-r","index":1,"nest":1,"file":"/tmp/tmp-1413368-HIQOaTwTgytY-.R"},"type":"RNumber","content":{"num":0,"complexNumber":false,"markedAsInt":false}},"operator":">","lexeme":">","info":{"fullRange":[1,4,1,14],"adToks":[],"id":2,"parent":15,"nest":1,"file":"/tmp/tmp-1413368-HIQOaTwTgytY-.R","role":"if-c"}},"then":{"type":"RExpressionList","children":[{"type":"RBinaryOp","location":[1,21,1,22],"lhs":{"type":"RSymbol","location":[1,19,1,19],"content":"x","lexeme":"x","info":{"fullRange":[1,19,1,19],"adToks":[],"id":5,"parent":7,"role":"bin-l","index":0,"nest":1,"file":"/tmp/tmp-1413368-HIQOaTwTgytY-.R"}},"rhs":{"location":[1,24,1,24],"lexeme":"2","info":{"fullRange":[1,24,1,24],"adToks":[],"id":6,"parent":7,"role":"bin-r","index":1,"nest":1,"file":"/tmp/tmp-1413368-HIQOaTwTgytY-.R"},"type":"RNumber","content":{"num":2,"complexNumber":false,"markedAsInt":false}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,19,1,24],"adToks":[],"id":7,"parent":8,"nest":1,"file":"/tmp/tmp-1413368-HIQOaTwTgytY-.R","index":0,"role":"el-c"}}],"grouping":[{"type":"RSymbol","location":[1,17,1,17],"content":"{","lexeme":"{","info":{"fullRange":[1,17,1,26],"adToks":[],"id":3,"parent":8,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-1413368-HIQOaTwTgytY-.R"}},{"type":"RSymbol","location":[1,26,1,26],"content":"}","lexeme":"}","info":{"fullRange":[1,17,1,26],"adToks":[],"id":4,"parent":8,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-1413368-HIQOaTwTgytY-.R"}}],"info":{"adToks":[],"id":8,"parent":15,"nest":1,"file":"/tmp/tmp-1413368-HIQOaTwTgytY-.R","index":1,"role":"if-then"}},"location":[1,1,1,2],"lexeme":"if","info":{"fullRange":[1,1,1,42],"adToks":[],"id":15,"parent":32,"nest":1,"file":"/tmp/tmp-1413368-HIQOaTwTgytY-.R","index":0,"role":"el-c"},"otherwise":{"type":"RExpressionList","children":[{"type":"RBinaryOp","location":[1,37,1,38],"lhs":{"type":"RSymbol","location":[1,35,1,35],"content":"x","lexeme":"x","info":{"fullRange":[1,35,1,35],"adToks":[],"id":11,"parent":13,"role":"bin-l","index":0,"nest":1,"file":"/tmp/tmp-1413368-HIQOaTwTgytY-.R"}},"rhs":{"location":[1,40,1,40],"lexeme":"5","info":{"fullRange":[1,40,1,40],"adToks":[],"id":12,"parent":13,"role":"bin-r","index":1,"nest":1,"file":"/tmp/tmp-1413368-HIQOaTwTgytY-.R"},"type":"RNumber","content":{"num":5,"complexNumber":false,"markedAsInt":false}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,35,1,40],"adToks":[],"id":13,"parent":14,"nest":1,"file":"/tmp/tmp-1413368-HIQOaTwTgytY-.R","index":0,"role":"el-c"}}],"grouping":[{"type":"RSymbol","location":[1,33,1,33],"content":"{","lexeme":"{","info":{"fullRange":[1,33,1,42],"adToks":[],"id":9,"parent":14,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-1413368-HIQOaTwTgytY-.R"}},{"type":"RSymbol","location":[1,42,1,42],"content":"}","lexeme":"}","info":{"fullRange":[1,33,1,42],"adToks":[],"id":10,"parent":14,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-1413368-HIQOaTwTgytY-.R"}}],"info":{"adToks":[],"id":14,"parent":15,"nest":1,"file":"/tmp/tmp-1413368-HIQOaTwTgytY-.R","index":2,"role":"if-other"}}},{"type":"RForLoop","variable":{"type":"RSymbol","location":[2,5,2,5],"content":"i","lexeme":"i","info":{"adToks":[],"id":16,"parent":31,"role":"for-var","index":0,"nest":1,"file":"/tmp/tmp-1413368-HIQOaTwTgytY-.R"}},"vector":{"type":"RBinaryOp","location":[2,11,2,11],"lhs":{"location":[2,10,2,10],"lexeme":"1","info":{"fullRange":[2,10,2,10],"adToks":[],"id":17,"parent":19,"role":"bin-l","index":0,"nest":1,"file":"/tmp/tmp-1413368-HIQOaTwTgytY-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"rhs":{"type":"RSymbol","location":[2,12,2,12],"content":"x","lexeme":"x","info":{"fullRange":[2,12,2,12],"adToks":[],"id":18,"parent":19,"role":"bin-r","index":1,"nest":1,"file":"/tmp/tmp-1413368-HIQOaTwTgytY-.R"}},"operator":":","lexeme":":","info":{"fullRange":[2,10,2,12],"adToks":[],"id":19,"parent":31,"nest":1,"file":"/tmp/tmp-1413368-HIQOaTwTgytY-.R","index":1,"role":"for-vec"}},"body":{"type":"RExpressionList","children":[{"type":"RFunctionCall","named":true,"location":[2,17,2,21],"lexeme":"print","functionName":{"type":"RSymbol","location":[2,17,2,21],"content":"print","lexeme":"print","info":{"fullRange":[2,17,2,24],"adToks":[],"id":22,"parent":25,"role":"call-name","index":0,"nest":1,"file":"/tmp/tmp-1413368-HIQOaTwTgytY-.R"}},"arguments":[{"type":"RArgument","location":[2,23,2,23],"lexeme":"x","value":{"type":"RSymbol","location":[2,23,2,23],"content":"x","lexeme":"x","info":{"fullRange":[2,23,2,23],"adToks":[],"id":23,"parent":24,"role":"arg-v","index":0,"nest":1,"file":"/tmp/tmp-1413368-HIQOaTwTgytY-.R"}},"info":{"fullRange":[2,23,2,23],"adToks":[],"id":24,"parent":25,"nest":1,"file":"/tmp/tmp-1413368-HIQOaTwTgytY-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[2,17,2,24],"adToks":[],"id":25,"parent":30,"nest":1,"file":"/tmp/tmp-1413368-HIQOaTwTgytY-.R","index":0,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[2,27,2,31],"lexeme":"print","functionName":{"type":"RSymbol","location":[2,27,2,31],"content":"print","lexeme":"print","info":{"fullRange":[2,27,2,34],"adToks":[],"id":26,"parent":29,"role":"call-name","index":0,"nest":1,"file":"/tmp/tmp-1413368-HIQOaTwTgytY-.R"}},"arguments":[{"type":"RArgument","location":[2,33,2,33],"lexeme":"i","value":{"type":"RSymbol","location":[2,33,2,33],"content":"i","lexeme":"i","info":{"fullRange":[2,33,2,33],"adToks":[],"id":27,"parent":28,"role":"arg-v","index":0,"nest":1,"file":"/tmp/tmp-1413368-HIQOaTwTgytY-.R"}},"info":{"fullRange":[2,33,2,33],"adToks":[],"id":28,"parent":29,"nest":1,"file":"/tmp/tmp-1413368-HIQOaTwTgytY-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[2,27,2,34],"adToks":[],"id":29,"parent":30,"nest":1,"file":"/tmp/tmp-1413368-HIQOaTwTgytY-.R","index":1,"role":"el-c"}}],"grouping":[{"type":"RSymbol","location":[2,15,2,15],"content":"{","lexeme":"{","info":{"fullRange":[2,15,2,36],"adToks":[],"id":20,"parent":30,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-1413368-HIQOaTwTgytY-.R"}},{"type":"RSymbol","location":[2,36,2,36],"content":"}","lexeme":"}","info":{"fullRange":[2,15,2,36],"adToks":[],"id":21,"parent":30,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-1413368-HIQOaTwTgytY-.R"}}],"info":{"adToks":[],"id":30,"parent":31,"nest":1,"file":"/tmp/tmp-1413368-HIQOaTwTgytY-.R","index":2,"role":"for-b"}},"lexeme":"for","info":{"fullRange":[2,1,2,36],"adToks":[],"id":31,"parent":32,"nest":1,"file":"/tmp/tmp-1413368-HIQOaTwTgytY-.R","index":1,"role":"el-c"},"location":[2,1,2,3]}],"info":{"adToks":[],"id":32,"nest":0,"file":"/tmp/tmp-1413368-HIQOaTwTgytY-.R","role":"root","index":0}},"filePath":"/tmp/tmp-1413368-HIQOaTwTgytY-.R"}],"info":{"id":33}},".meta":{}},"dataflow":{"unknownReferences":[],"in":[{"nodeId":15,"name":"if","type":2},{"nodeId":0,"name":"unknown","type":1024},{"nodeId":2,"name":">","type":2},{"nodeId":7,"name":"<-","cds":[{"id":15,"when":true}],"type":2},{"nodeId":13,"name":"<-","cds":[{"id":15,"when":false}],"type":2},{"nodeId":8,"name":"{","cds":[{"id":15,"when":true}],"type":2},{"nodeId":14,"name":"{","cds":[{"id":15,"when":false}],"type":2},{"nodeId":31,"name":"for","type":2},{"nodeId":19,"name":":","type":2},{"nodeId":25,"name":"print","type":2},{"nodeId":29,"name":"print","type":2}],"out":[{"nodeId":5,"name":"x","type":4,"definedAt":7,"cds":[{"id":15,"when":true}],"value":[6]},{"nodeId":11,"name":"x","type":4,"definedAt":13,"cds":[{"id":15,"when":false}],"value":[12]},{"nodeId":16,"name":"i","type":1}],"environment":{"level":0,"current":{"id":2571,"parent":"<BuiltInEnvironment>","memory":[["x",[{"nodeId":5,"name":"x","type":4,"definedAt":7,"cds":[{"id":15,"when":true}],"value":[6]},{"nodeId":11,"name":"x","type":4,"definedAt":13,"cds":[{"id":15,"when":false}],"value":[12]}]],["#sink:output",[{"nodeId":15,"name":"#sink:output","type":4,"definedAt":15,"cds":[]},{"nodeId":25,"name":"#sink:output","type":4,"definedAt":25,"cds":[]},{"nodeId":29,"name":"#sink:output","type":4,"definedAt":29,"cds":[]}]],["i",[{"nodeId":16,"name":"i","type":1,"definedAt":31,"value":[19],"iterated":true}]]],"globalEnv":true}},"graph":{"rootVertices":[0,1,2,6,5,7,8,12,11,13,14,15,16,17,18,19,23,25,27,29,30,31],"vertexInformation":[[0,{"tag":"use","id":0}],[1,{"tag":"value","id":1}],[2,{"tag":"fcall","id":2,"name":">","onlyBuiltin":true,"args":[{"nodeId":0,"type":32},{"nodeId":1,"type":32}],"origin":["builtin:d"]}],[6,{"tag":"value","id":6}],[5,{"tag":"vdef","id":5,"cds":[{"id":15,"when":true}],"source":[6]}],[7,{"tag":"fcall","id":7,"name":"<-","onlyBuiltin":true,"cds":[{"id":15,"when":true}],"args":[{"nodeId":5,"type":32},{"nodeId":6,"type":32}],"origin":["builtin:assign"]}],[8,{"tag":"fcall","id":8,"name":"{","onlyBuiltin":true,"cds":[{"id":15,"when":true}],"args":[{"nodeId":7,"type":32}],"origin":["builtin:el"]}],[12,{"tag":"value","id":12}],[11,{"tag":"vdef","id":11,"cds":[{"id":15,"when":false}],"source":[12]}],[13,{"tag":"fcall","id":13,"name":"<-","onlyBuiltin":true,"cds":[{"id":15,"when":false}],"args":[{"nodeId":11,"type":32},{"nodeId":12,"type":32}],"origin":["builtin:assign"]}],[14,{"tag":"fcall","id":14,"name":"{","onlyBuiltin":true,"cds":[{"id":15,"when":false}],"args":[{"nodeId":13,"type":32}],"origin":["builtin:el"]}],[15,{"tag":"fcall","id":15,"name":"if","onlyBuiltin":true,"args":[{"nodeId":2,"type":32},{"nodeId":8,"type":32},{"nodeId":14,"type":32}],"origin":["builtin:ite"]}],[16,{"tag":"vdef","id":16,"source":[19]}],[17,{"tag":"value","id":17}],[18,{"tag":"use","id":18}],[19,{"tag":"fcall","id":19,"name":":","onlyBuiltin":true,"args":[{"nodeId":17,"type":32},{"nodeId":18,"type":32}],"origin":["builtin:d"]}],[23,{"tag":"use","id":23,"cds":[{"id":31,"when":true}]}],[25,{"tag":"fcall","id":25,"name":"print","onlyBuiltin":true,"cds":[{"id":31,"when":true}],"args":[{"nodeId":23,"type":32}],"origin":["builtin:d"]}],[27,{"tag":"use","id":27,"cds":[{"id":31,"when":true}]}],[29,{"tag":"fcall","id":29,"name":"print","onlyBuiltin":true,"cds":[{"id":31,"when":true}],"args":[{"nodeId":27,"type":32}],"origin":["builtin:d"]}],[30,{"tag":"fcall","id":30,"name":"{","onlyBuiltin":true,"cds":[{"id":31,"when":true}],"args":[{"nodeId":25,"type":32},{"nodeId":29,"type":32}],"origin":["builtin:el"]}],[31,{"tag":"fcall","id":31,"name":"for","onlyBuiltin":true,"args":[{"nodeId":16,"type":32},{"nodeId":19,"type":32},{"nodeId":30,"type":32}],"origin":["builtin:fl"]}]],"edgeInformation":[[2,[[0,{"types":65}],[1,{"types":65}],[6,{"types":8192,"cd":{"id":15,"when":true}}],[12,{"types":8192,"cd":{"id":15,"when":false}}],["built-in:>",{"types":5}]]],[0,[[1,{"types":4096}]]],[1,[[2,{"types":4096}]]],[7,[[6,{"types":65}],[5,{"types":72}],["built-in:<-",{"types":5}],[8,{"types":4096}]]],[6,[[5,{"types":4096}]]],[5,[[7,{"types":4098}],[6,{"types":2}]]],[8,[[7,{"types":72}],["built-in:{",{"types":5}],[15,{"types":4096}]]],[15,[[8,{"types":72}],[14,{"types":72}],[2,{"types":65}],["built-in:if",{"types":5}],[17,{"types":4096}]]],[13,[[12,{"types":65}],[11,{"types":72}],["built-in:<-",{"types":5}],[14,{"types":4096}]]],[12,[[11,{"types":4096}]]],[11,[[13,{"types":4098}],[12,{"types":2}]]],[14,[[13,{"types":72}],["built-in:{",{"types":5}],[15,{"types":4096}]]],[19,[[17,{"types":65}],[18,{"types":65}],[16,{"types":4096}],["built-in::",{"types":5}]]],[18,[[5,{"types":1}],[11,{"types":1}],[19,{"types":4096}]]],[17,[[18,{"types":4096}]]],[25,[[23,{"types":73}],["built-in:print",{"types":5}],[27,{"types":4096}]]],[23,[[5,{"types":1}],[11,{"types":1}],[25,{"types":4096}]]],[29,[[27,{"types":73}],["built-in:print",{"types":5}],[30,{"types":4096}]]],[27,[[16,{"types":1}],[29,{"types":4096}]]],[30,[[25,{"types":64}],[29,{"types":72}],["built-in:{",{"types":5}],[16,{"types":4096}]]],[16,[[19,{"types":2}],[23,{"types":8192,"cd":{"id":31,"when":true}}],[31,{"types":8192,"cd":{"id":31,"when":false}}]]],[31,[[16,{"types":64}],[19,{"types":65}],[30,{"types":320}],["built-in:for",{"types":5}]]]],"_unknownSideEffects":[],"_ambientAccess":[[15,{"reads":["#options","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}],[25,{"reads":["#option:digits","#option:width","#option:max.print","#option:digits.secs","#option:useFancyQuotes","#option:scipen","#option:OutDec","#option:*","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}],[29,{"reads":["#options","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}]]},"entryPoint":15,"cfgEntry":0,"exitPoints":[{"type":0,"nodeId":31}],"hooks":[],".meta":{}}}}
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
{"type":"response-file-analysis","format":"compact","id":"1","cfg":"ᯡ࡙䂼ࢀܠ墠⹰ₛ⨢灓䤦栱䀭&℡ᤨ೨‶™堥樲Wؠ㰤䠧〬檧ᅎŢ尵礻ᬅᜲ╌⋈夥峴獊嗳䧊彬⢳ʰfጡ䊐Ōlဢ䲙獑җ㘱瞠傱▊祵ᄨ咸䕍ᖳ䮦嗵㢔ᤉ㛎άᜀג䀢㰠ተ噧0䨫րٔᓺ僪ö⅞ᐭ䬱怫熆㢀⃒*呋བ༲⻱拐挗笧䉬ᙇؠᗢϧ玑ᥙℋ⹌ṧܴ眱䋴  ","results":"ᯡࠣ䄬Ԁ朥ᢠ⹰ڀ■㚑䤦檲ⲐŒ≎ĸó⻀ᬵǸ吠拀ຨ㠠禥Ꮚᐰᨀ㢦瀠‣怫₱⧠ᝪ劭᫺⨡䲂ƴŔƄ¤ȄȠ峀˙憮牲凃㮓✾㸢䉧溔㤦⫋㗈L⨠ጳ౬怪ဣࠠ吡稠䄽ຠበเβ嫹籡㉮唦㴵᱀૦ᗨˈ඲â፼仂⃎晀吮㥳䰚呕睎⽟аⱊᔁ甥⏈兕ਦᬧ䲛敔Ⲱͳ敫玱畖Դ㎿Ⲏ㔊瀍吮❔ٕ垤柺㹃㻲䒦椾†犍倅㦩嬻䛈声←厯⩔ⵖ䏁᭸崹䰸㥍憅䱩玭፿ᯄ偬ₔଠH₶\"晠ȉᘠ᛬φᥒԴჂ㒺ᴠā䠠㜠૧⍑ᨠួ⏄椀䒠҃ဠ琠ከ%筈ₙ㺷ɸ၄ᐩ㇁瓔'〣䲰ࢪ勊偠捠྅ϳ䉔ᑰ䍀 ة㈊⁫)猡嵀⋔䪡洢尠ٖ窍ኖޥã㮗式笣㉂嬳ැᠺގ᫬㐷呬䝉䱑ԣ䆭ԏ债ܵ〈崣穬〱ᆣ孃੾㵼↢㕈⻈慉᱊㝸暔㾝ፋ婐眇㷿朐ᜭ໌䠓䬵㊿৻Ḽ׋ᇘ≩劣媝ᐭ䆠愵࠹圍⡼畤౤┍U咛䏊桲ᄦ採倶烔㚸㋠搬兔㈼燔⛑Ȁ䡟癕堪㠜燍ႄ䲦අ泇ህ粰儵拄嚴犲啵嚨ʠ⎯儌嶡剼綥⟀䎾灝ࠨÁ䟑啝柅盝㟉埜䲟⊜⿛甝忏盀㙔⦴Ⓝ㎰ィ䚬䊠屼੝ࡔ䩣䖿疭ᠰ㚅ᡫᎄᲷᘅː匴ኴ喴૒僂槝㗨㙔玡橭坼牰ྕ䚻䩡劚璄塗֓溚䱡⽝䄠亴Μ⑊↡᤼䩡兵凔盀㊠ᒣ十㉎省箰お゗ଢ଼溥狜㞽白樨䧕俋焜硄丢㊏䢁㛒ࡢٸྃ䚑代晾૓ҍ䥂๦侣窂倊尦Ʊᇙુ竘瞂ඳ㊠ⶻ㇕㒂瘍㠷摙ᨰ盂揚・Ꮤ疽玽਌砡枸殦瘒㮾涂䆱獊㲅Ⰲ㖀䲛㝊璊扫Ⰼ涂۰ᶊⱠ㔼湳႔डぬ汢㶌止ͦ਺暎೒ѭ乃癹࣫ᒙ洡箝ౚჂ憂䕻ं岏浡罠保㓰攳䵤䦣㿘↦⧜ᴣऊ䴒⤑哳ŭ嗲⡿⩒㣶௦᚞໒䑽䵃๭嚒᧘⦴ṩ㖛ㄈࠓ瓔夡䅸Ԫ竡媫ᬭ厪঑ɪ⥪㝪ᑶ⤓㦄⤡孁⹊搿娚ᖋị泰ᡸ崈ᨇ⵿ᩡ焁Ԋ㋦ᵣښಅ㣮ॶ捱᣶卹⪷婨ੲ搼ѻ䭵圝敯劋抌㥧㾷⶷㶑፯壦㩶娈汇欄歃䘜橬ㆤ屎ⰹᮭ撵ᝮ♸ػ礊弻䔆嵴嗫ᢎ䡃͇᫖嗵⧁兕暿獇䐥Ⴀ⠧〡湞䛦᪏廰忦关䁈Ϫ嚱幐䎅⛗媐㍅縪㣰⁃᪵ⶄ嵫╺孧㓟氙烰̹䡚䁻剺㫃娻Ŭ簩ǰዼ灋璩ݺဠ姡㨢ↇ㞲᭧擢ށ䮱⃵۱⬿ᇀᢆᩍ♖ဥ䂜䙼ⷲᢌਢ撪㊠က婊䜄梈仌ᡃ㍦⢌ጢⰪ⫤㇃牄٤ᣅ唔䄈纯ƐР?䊀ゞҼ㝁婂॔䓍屲ፂ㈤椰ᝥ㳞㏀∕g㕨⠪㑐Ҵس梽䲣ђᬆ∕恍ࣱ嘤࣑┣᱒ᄴᵱ砶⪮㋤梎‶卣ヰౡ⎴Ɣ㷲⭅䄐燇ⓤ഼傢怠১⁶䙬ㅝ粀ؠᵎ℠状䢬T捨䃤ۅ㪦⸊⼠瑱ც⟀ₕ∞㠧缀⣳ᘪ扺㝥啈┧㺯ⵣ๑栊㇄ᩓᙚ戰㯨ᱯ僤堣䓚ɉ楏熺ᗡᱲ偈֡⩈◠Ѡ䲖⃙⢳㓩᪳祏淽௧牼ʑᾄ♘ 䞉ೌ粻㰺Ḓ⣴㣡㹲䶧䧀֐䃂捀⋯ᐽ䪈ヘⅵื䆂ᙻ⡷⊡೥ᠩ֜⋜ᑫ⧊∢Ǜ௺⪲䋈ƥभéዣᘢ⅌໰␪䭖Ҥ笼喅熌⁥䤡ᘴ塟奧⴯栜挨罰إ᫯،⢫繪碩໰倹В姓ર⸣㥖䥩㎭ኝ๴ↂ坃ો⫣ⅺ倩㚠♠7䞋䫕⬛ඥ⭉兯㫅㊿⛵殴痽ᖠ暣歋䒴獙ᔦᕊ⶛࢔❣ᑸཫ㱂ĝܣౠ呲ネ๱⢡䫡ᖠ卽䚤੐㻳硸ᑂ䅍᫟⾂畵㕅彊Ӌ墵㍴綎咠㻈恣⾔捰啤妵仄Ë⍊䀳㔲⮏㛪㎕⨎扲ऋ嫢呈ⶽ剒ⷌ伉櫵杵儡弋咳橣䭶笮呶䜏།渭ފഴ埻ڦDᢡ奱㑨Ꮒ૪ↅ䩧2৚咫䩰ழ攤㍦ᅇ犸е瓴冥ୢߔ௓‵╧吆泏拢⫴婻֘婺䣎桱㻖煭㑢癏䅭ⴍ㋴▊䈺擂穃⚵楣ᗙᜁ㋖⤅淅旹⸌ᪿ⑵䃶㘜琺˘ᴥ䉘╪叺ᛃ⩀⟶乫㐺繨਒渳䫹㘓压ᖾ歷㳴嵧瞎䴎笝洙䏺疡劚⒌竨籗獄㞵⏀䁸殝栣䩩嫦䂍᭿⍖㤘唑庈ᚳ㙬⍰䏒㛚⊚娤绕权㔉䒹༉ḓ滿琒㇋↔巢橬棑砅⬊笍ᑳ䗸仉㟆᪗冝ភ䔎ⳅ䴪᧸坝⃮嗷定ሾ笿㓐彻璉堉统渾䁜Ϯ㨦瘬坍䴤㣯⳺ಡ圸ܦ倫厰㷧዗䝜札㭲ೢ瘸਄ⵥბ䖈㞦䞠䛂懔梑䳠ᢋဪᧃ摟ඬ孧ⳝ䫖俱᣷嬒䎼疡宠䵵ϳ㈇炍ܜ浮⾈丮亾㚨娓保௿㿻᫉⚣Ƿૡ倅穻緲皍㕔㵐究箜噬植䴆杦喻䛻ᱭ擹㶮㻦⺐㛼渍广ึ瞸皽孕延ࠋ㭻犸័梕畲⻳灚স娛櫾枲㛻祏ᙷ⼦枆ⵎ犽௙ṧⷻޥ䀗儎⽱璬໥畵下弄悝❘氏岚ⶎ榟⩓嫻ಡ戥କ☕䧓䵐㍋粊ᘶ攭曡ᓍ嘾涭嫫ᱱ矬繺斔䫵瓯⥩浱殩凙Ꮓ⯘Ƭ㷪ⲅᮩ糾㎙ἆ敝䶹ᤧڐ厂㘷䏓佰矼㏠Ⱬ癿ㅈ㦷絜坺㼈䖜弒敿省湲噚䛫ồ磷㎤燶争百檌吔啳垾᜔稇傐卞箧㹍亓掽װ᰷検柘廯ӛ侓缈⌘僲籿䇶⽎圚⮯⫏碞拚㭾▔篱灜䔕ⶋ獏嘇櫄⛐㝊嫶✁矛璿Ỻḕ朂羪ဠᔨ泦抒᫥㷟㶀暾䞖䋓嶶憦嗒ⶢൖ梡溑ֺᰣ棾䠶޳峮渾晴嶣ಎ款篗䟃渟旦宑䶧氷潮⌑⿉簡枾ប্΂浺࢑⧁絔恶浐⎷̢ঞయᇓ㱌挺㲐⛝䵨᨞滖㶥ϼ檾瀁叞㱭⡾㘯亰ⳇ漶ث⿈疸ᘖ☗珂嶇毁丒亸崢䱾縓ᢙ籱沞㷳灭䎵桁૑忆嶊淎ࠓ毓⵿撎㛐義ᲄḦ殐惘̍桞㴩ߌȰ朎㑰侶ᓝ澦⚑⢎浵榡揑悕ಹ⤾䈭嶯ᔒ䕁¨寋䵈䟾オ䂊ɋ⟮ⴭ䍂慱㥒咎絅椮啗⺥㲯握欑侬ⶅ携羑㡳㵴䶮圗ࡧ㸜ᢾ抭ѵ͡⑺稖⒋̺ᒱⱴ條ʊᡎ崩ྡྷ挹択㖬Φ籲济享亳≫悞䜨瑼Ḍ᪞॒⏛⌬溡Ʃ緍緼ᾞ嶒㿞尬梎掗纡≆᏶‒旟ⷨሠᩦg擞∱劮䱦׳攎ᐮ㎬⋶況碩Ղ⎱ᑦᒨ㟐䏐ጡ尪摡ώ殱㤒Ꮉ̢ᝁઐ࿙⊈ᥱ绵ⲏ喊ᝑ⻴⾱㱮῞㌑瑽搅毡洯Ო捲ᶩ獕Ḩ抌慁伓᮷Ⲫ᙮ኬ傛沆ᓁࢮ㉺䌂᝺ᖩ沝᏶᝱橨㒖拎ႚٯ汬ᴮẶ推䂧̮ᮑ㬓塠屍ᆞ纨揌ⶾ᝶㞭㺧拗☑㼭籤卍杢᮱寜䍉ᵡᔫ䊒台榦墪ⱽ㐲ᗖࣩゑᓑᐾᤤ凄ㄑᆖ穔ኑВቩ椬䪌䎳晱䃪㉶拓曉䓗⿚ᎃ᷉爕᩾糅戠癩媍䍚ቹ縯垵糲ቁⅫࡨ勦ᨉ἗ቤЍ浮戓厭ዋṹ嚖呹籕ᣩ౪ᚒ綻Έㇴ᩹抮ᦁ嫮塧ፍᓹ嵪乣㊼ញ氐㩻䊽ᔚ⼩㿗疜἞廯羠ጹЩ㉩ Ĕ悳琩婢♲ਰ瞀㬦♓ࢿӼᥦ䀓ַೖ搪⥒⦱༢❧䢣䲂⃌昴⥝势瓨ж㚓⎻笽晐ⳒષᴖӶ◂ⶵ㓃ڎ㛲༿㓌ت✼渏䝩ߡ〃㦴䊪Ⓛ⹳䎿⣾㤊⍢෇Ⓦᒌ⒓ᖿᳬᔈ㡼ܲ崃◎Ⓣⴿ甲失⇢⑲䞇ޱ⍼㖂㲦寜㯢ួ磳㡇䯲悅㝿⟞㤫ξⳄ攡㗽瀾眸杀⑒缆⋣摱㰫᤺䳈窒䍒糎ᓞ昆㨳䙺僊䗲㓓㱶拑砩Ⳳ疹ጕ᭩㮒㘇ጝ曹㷒䌲潎柗䂽挳勉╬㙲䎳Ც柑ⲓ䰱᳟ᔩ⭋稲撢噎㎲䚳徊杔❍㲵擎䛏囋ⶴც奾夒Ḽ甇窜⟣ᩲ䪾竾Ⱑ瞳䲪ဠᒸ㕏侔ᰆ㳃ᗾ⨜禅罄᥶⦬䶷祁᤮⬯㹅博դ䮢垘გㅰ人丷僚㻒⯸瞶ᕑㇶ埢朦᫆╜亪彦拀⧣౪䴵䕛┾Ⲃ䄇䉖ㅼ狴乴ӓ䕨䰲奶㙘瘓倷᧷䫔▵⫚畷䵍养䳘痆ᇔ䕋ⶐ犷嫔禊⽜尘繎䗉⼟࿅䁀疿䦤琧ჴ旁䡠䋶Ú旤㊚櫶≂ؘ೺䮶惓᧛⿂澘㽀᥿倚側仚熥Ⱊ糧䇕䧕俌橖᭙෽௼揷凐ㆴ⸴剶棋䶤樆憴绞⦀瀂恹ၕ⥛倒曅䗏ⴰ漈呖䱛㸶ࢶ䒶࣒ᖒ溶䱶ᗉ熍⶘癔嵝▘櫲楅۟喣Ⳮࠣۆ䢃⮙⣻䅄䷜溂祗㽆Ŵ澺斵槉㔬榖穦煑新⮆䲘㧍政⽀哵䧜痘Ⲽ伴䷘ֆ淖䷴ớ䇒液糕神ᦸ瞪梦燻姩⻜奄௏䶹ⴶ禔ǟⴻ㑖摕ᡗ⸝潖槵ᡊ渆࣫▔ᇊ╒桷ᶕ᷁ⶭ橜晗巕▾淦昇燝⶝⹆必ᣈ攱ය猤Ꮬ㥩橎䠷᫉嶩了䚖姙旹毛❗峟ᵿ⿬罖䷌㷅⺼澕僂嵵ⵘ哗柒帮梊疔р禑⹶毶䕗嘏潪憖⁵䔢桐窤෋䔫䰞嘖ζ椲䜅䓖㵋俎嵷れ䍭Ⲙ劵濧⸾洊寇㫃椤氊䔲翧帵ጬᕨ橪ᒆ֩᩺抍ᇪᅀ灻刨ᐉ㰣狨㉃គ¯䙽㉋攩ヸ吭㒷⁹ᾉᙤ䋉ݑᣨ♱J᡽㜱倱挀̬⻪ʿ㉌љয๬纗ᓙડ畁振ᄠᏩ‷⇏ᚵ㢖彂ॽ溮䳵揄ᨇ毪昕໚΀⿞竵᳇ᇎ⡡枔㿋敧⭖眴䗗΃楁䠯䋁㷼䯴搭⢜䔱冚殖嗝痞汢刯㯈㹥⨒䜶゘෣滢椖ל㸗⡁猅࢖ഫ垦椯ំ嶫濚攬ᓎ敔ᦘ崮㟁䎿劁嘄墆礧桒列䉖ॡḜ禷䍂緈京嘔⊉䴹ຩ暕ῆՏ淮祯益ᷧ溉種翊භ᥊屗ᗝဉ湮睏印ᲆ渗ચ䘐ᤎ僷筓絝潩䭬ᛈ㴶椾弴㊚玳汁痔柈Ͷಙ杄睥獗ங䅬䚕嘋漹搙㟋唺⺁弔潍䎠䰟Ї۬ᵀ಺扮໙㎴温嫯ǈᚁᬦ仮濍㘇す汬珞᎟‑䗬ↅ叉ᴦ䃏傓Ꭸ婦䃭犈㏌婶埮䙝巓ᡩ敬ʅ͕ᣚ嵮ߋ̀槡牮↍⧅湫ݮ憄樗ᡥ緖毐㎈帹昦䚅╘岹琋⚗㶏氨庶⏋⵴䨬䫭曁䭴決盬㺉⸌寠癧卛䯟ᣉ楕⪗⮢忡硎˔Ⱀ岶磌⋂残ີ悌⣎⮍歶䯎禚䯨Ḛ偎᎜㧀墡䷬䖎獦歩瑖㪆浩寖混䂘ⶭ⻕竚㆖䎾০幏㷇䮶癅帆䦏獀Ƞ䕌⏐緿ⴕ系㶌緞巆曭⧙㗋濒呬㦑絼幙徍亃毈⻪沏㖂嬩嫍䡵㊉琄ỵ䚎參奴⾵溍珉⭱奵册掄宙⭍孯掍͵岉䦤憚㵆弉槤㝒䎗⪵嗌斕浸嬍湎ᢟ୓᱅每暏䭫ᣆ拻榌᦬婠獌䝂މ浛Ж䎋㖑᢭眎ᚊ㬠᨞岍᪒孪䢍喔䄙尉弣暍ઁᕅᮚ圍勑篧溝淮椔孺媪戍㾟䟵孊唕⯠݁⸣婎䄕珀᥾栴嫞䢮䫦䓮嵊㎐㺕縍緀㬣⨽悖䅌㯞ᾕ夾瞄昈㧆抔ឞ䶸䩳孎垄᭰⾆朌䤋䠇ᥣ刍呈⭚尃时č䥉姩絶ⶁ✭濓泍夛獝䱵纏ᖇ䝚槃羽ǈ⶙ḳ砗Ƈ栍᮷շ殔氋䨫堭厝⦷幽淍唞欺㲕嚼緛᧾䢣ˮ➜枱ྮ崏ⴊ沈伩䬽䳸ᬻⱙ盶忇➱夓礽瞊獴㠪䢿約箥㣘擏攛Ꮾ湽欼寚ᜪ塣屿㤛ⷈᣫ氌匒㧦歵熔༆嬲㵼䤬攌᠇媪楼⌒޽夊啿嵞ޙ怍嶪ޏ奯伺磹粀寱巅娾嚃ޞ廣䕦焇垮㰋䜍牄玕㵃卽㿏帛娝妔⤓᠙㡂厏଑໬㫝玖㭝䝟ᶫ烼瞅䕧㼶斷徍ឿ巻砏ࣛᜳ冦幼̀堆徻九⼝ୖ复壯℁毯㻳槯繉ޟ㥵䁝≍ف᪅䶿Ꮞ杗樭摜抌ᯎ㹇籜Ƙ宔ࢻ橝䜘篷ⵏ⳿Ẅᝬ㴇完፛ᯅᴃ䌷挛㠄篡導Ԍ௴㬓羽Ԛ୦思碴櫟᎒㵥䧜ℜ圻泋埔矖垛〘庼ϓ䙡洮瞮⦗矶紻䖽Ȋ朻ᤋ园㬏ྗ毹嬎अ材糗曕䴑ྈ缻䈌樉࿏妻孜広侫㱳糝㎊ៗ孉屟崔侠妝喏看᠅祏嵜⟛և㹁崽柎徦翵䮆七യ㿁叽ᶔῼ殕䔏嘄絓宠灟枍ᾫ奮狼∛Ὦ㫮凯琍杶竻択檘如㸓剼畊彸羻濝䠝玹罗䜼倐弨礏徼㖙伙⫷淝疅㾣Ỵ䌅末ٜ弐ㇸ坧糯㌇巖ᕙ巍䖹牝墧恿㿔ڒ䟸ᴸ籝ȑ䊊礙倌毉笋磇樳೜ǔ柷坅㲨眭啾㜙ఃິ滔䡯汋㏝㠓毴ᖊ粭煋圾帛爃㶮㙍禧檟ࣽ਱淢彎縊㕫嵲瓙䐺ᎪẦ夅擯ᠢⴔ㛻潦᳘గ卖Ěွ淌ໝ察擟⍼Ⱇ௵圭緺眗ᙾ㐫䠸埇ᛪ笿捠傣渐毻枟縟凷呮㰚吵缀笐ውᰝ瘨翥㽾᲏痪寞ᜥᰲ矃廟寛楇⟝␑䁇澏͔ਇ件␦琲䂞䄱節᏶✭ᶡ昶剎䤄㌹ࡦ皲䒈⡶䒦ᩨ恒೑慅䣤ด㘻᪄✹J凂ҡ⁤҂⚭䑃ᢵ㉆䨔㖈⣦ⶳ崣夾搧ჺҒᾀ婇壼牧ෆ෵צ畣岉燗滀୏撳ㆣᚐ奵ᾓ˨਀⭞甋皎巍䇤䢍扯ᴢᄬが彇㰸෪䏡䠧娄䡫繭簐ၿ㿬䥖х䃰䉄ॎ䛖瀚狇ၡ刪׶擀璼ܖ巸䕻尻狰⾾㨘權䁨帩砰ᛟ㑤涑汓圶ⷚ燤弮⎦琌纽䆇׋懐䡢ᡵ㯦烺㷼஀㔖⑺ሺ涯䇐ᨳ挷⅃㐬翺卷Ϊ唳䱁…簆炄∅姛氨燌焭瓳佺␒㊿䶚ᨛ唌ྯ⪹ߝ濇⟽擕䟼㭣Ωථ亶攛㘲⁶绖㩸ῐ䔢㘪偅⾆∼ࣘ㏞朧⸹ᮥᇳ㥲Ḩ牍ᰭ埦©⌻畻姞㞧ᄋᭇ懗أ␐依撩䡏䢯洧琝噁௙洷Ꮓ全孚ጨ揼㊨ድ睽ᔱ࿠㣞䑐儹ឺᇺ䜌ᆿ㻃嘮᱈梢∳঄⣡ቦ␸㯛ᄷ笥⮈䜢ᑖ灎眵尩獻伖↚䴺撊圅䟊渐曌൒䑛⼮⌣෸䁱䚘䄵ᎻƷ㥟澈䶂ᨩ㭦᣹紃ছ䢎嵉㈹篈盪䒹滐䵍⢐䯡ब揅燴⋡氊ṇ䏈㱙筙澨槣֩㙘壏䍩࿇䞱㻦堳槕ᄲ壷攐绣〒Ꮴ棠䉞౫嬑Ȋ者➴䆗䑶ᢁĝ儬੃潐揋ࣝ囑桤刱⮺↺㨈ူ䆢Ắ≃⢿⵬ཤ㵞䱥ⰿ徴ṇԍ↘堂ᮭ繄瞆ϝ௢刑烥吽t㈔䟞ᓨ儳漬ᵫ椋⊟璿Ǿ繧紷濌䅝䟨ᑘ僃ၯ忥୷挎熼㩱渊攼䉲燠䤹櫘渣⚕㙓ロ⏶㓬⌱᱙㄰㡮ᅇ䘿恗ⱝȮᅙΟ䊏ഢ㟑恇Դ粊㚯ײᧄ䌳殒ㅕӒ㷻๛劾久̵㑠ㅚ䨢ᓙ㠳↩࿤⤑扃ല㘩砥ℋ಄䨑䑎ᱏͽ๯偋殔ᎇ㓢⵩汄㒻䊁慚⠕汧c䱪᥄壒Ꮟ畂ⱶ⡄漃ʁ燷娘መ䎳⌐◴₾Ꮂ瘔㱁獧笵᳐ž笯渠籢㒩兘ᔊഀ䰯䄩櫙Ⴙ籺ƿ㭞ⲇʳ殭敝⣠㱐乀㞑ⳤ炳䱾঴؇溘味ឫ⩂䓿䏨䮂⼁⫧Ұ瑯⦥᮵ᜣ⌳歬ᥚ᭶፜䴌䀑㝇⨍抏ᅾ⛾᰸䱣林祌㢤䋴ಬ⻜棥窽偬ຨ⒄Ფ劃䈩♉ό動ྺ㵩゚㒰㑾㇋☱Ẕ乳羓敊ଧ吏௺⪩拆᷅ᱻ煏ѻ漟㉒俑繋㒰ⴎ䦊⠩໤ӆ⑸ढ②ἔ甲帩奚㣟厁஼ま圛㿣ባ狃⫌ᕫቂ惩㗫ヵ዁䥪☹㓇㒰㿆⧴ڞᑬ罍⑫穃據刿࢙嬹☊熷Ⱪ榬䟹ᒬ汲沬屆璮Ꮫ൒‡璚ⴼዋ樍❈ᄠ沼彪ᵃ୰勅ਯ䉉秧᬴ࣞ䪚曏悴儣ც懴䄌捕令㤑⦇∆婻妒暙旔婒䫬㵓೵㈮䲼㲑杧欷恡᧹⚛ᖔ狓ۮⱼ䳒戭仆⾩⁥榷牧⤡⚝ᓬ磃缕㍜ᔄ˄为㮹懺〷晾ǀ日ᵛ㟓⢪╔ⴍ紅獊⡙擨ऊ㱱纁暓ᆔ壝⣪぀哲㐜䳒㡎䨅ℷ湣ᆭ䐨ᷭғẩፗ㒿⋛ರ⃶杄⨉ẋ⧀ҮᏳ߲嵮揾洎㴽万䛙璥殴≪৵♧ἴ䳳५䵏泝挖మ⭩愇炿䱨礦●᳷ᕓ▫籏ᓂ刳䫟䆙揆簺㩮威撇ᇜ痲寭嵘沶泇䳾␩㐶ྸ傑祠㩓ᄟؒ瀭⧿咽̡䯞㴉ᇇ翫䢗إࠐ汰䭩䉐璶梒䉧㘉ῄ椺樻籝↚᭸䐡㍢婅ɭ傣ग़౹߁ᖱਸ਼夫⒢ᔬᮃࣣ晓ౚ挩䎄Ⱙۂ᜹᲏Ⓜ憯Ⴤ䈃௩䷬⥊碢礨എ⸙侓綸婷禐昂ᱜ打灌㽜羀௖佡⤥䩇掹炕䦵曹ᾬ羣㋨⃖哸现⩖➙倶સ噥姞◝᩼樓侬ᵙ䳒巋䶼◹ຄರ繠妍攱䒂窂巯㽁㓴劶佪⑙Ɇ܋ㆊ☙撠叔玪ᙯ惄⓸䫟䯒⧑分t犉┸ᮏᾴ璢姨ᝋ䓺㉠ৡ㡱⢵ⲽ⥧䕌敿᪰椫ͪ͞崙⍃琻Р╧〷࿞䖻❟ᗘ䑈化據ഊ☉೑⢙㵇崷ㅰץ檤媌斝筫㣅確䨻煮⋉㏇੼䱷纀ᛙ᪢緲㇨捓北ዢ⹎≅殆㪽জ秅♉⼲䒳㗬䕍沴䬎Ⱙ䏙䲴䱻翈ẻᛣ᮸喫㭌ፓ洃ዪ⪑⏅᜶̆噺հᗹ▒氫畈×挃䯤ඉ㩙㍄ᱶ榀煝ᜮ៲啫ᰭ兇瓊牦⾢ⲅƘ᠁囅ԯ䣎ὒ䫂⣌湄愈⨠卑㝅଴ᅳ奶⥞᠌塌䎪䝋潎澛䎍佞⌅䘅橲幦媭៼刲䂼佌ŝഓጼ⻡㚵ⅅ乳॰斑ᓒ剢䁓捏ეર㌼ଖ☙ᾄ䖾奸妐呫ᐜ䫲枩壁匞⨵䲊㔵䪷ㅼ㞲㨔▘奴滓勊櫚㲽⫱⾉㿥䰴ܲ窘╶斢᰺䋼亮㋘䌟吙瞿唡܆ഇ冄楈杭ዒ扈歍ᣃ粠獎⯿彅怄ᆴ⦏啱坔坊獫恍᫏犭㊋⦡㭹䉶垼▜喠֒Ḅ卲佩ᭈ岺⬤䢆㵕濅凁㖖㖌晄凪缔ㅮ㛑櫒櫬勩㋕Ჷ䖷䦄娕垚壺兊毌ۜ䪲⭉૦∥ዅ㭺喘㕗ᕖ割宂淌㳎᫪㉼䲊⢞⺹卵㵮ᧁ坄ᦊ亊炪൞粢櫃猺㹩Ὶᙲ⊁䖉䞎ᗚ䱊⋍滌⬅匭ࢍ㽩维佱ẙ娇哺ᦚ䞋偩廚˅狽๥ⶕ䴄፲楪ա឴冪歭佈糒㬚㍂⿅㏕㿷ٰ嵭禄ᒢ婜塋ⷨ䋉欃஝份⎅ㆉ㙾ᖎ䦲啵ᤚ樊ǈ㳔峹犪灁╵≕啷妃瘄㛜堘恪哏櫒䫓橇⮊Ⱅ凤壹Ɵ攮撑傲灋⻩燔ڹ䮙伺㈭拷䞺ⶀ啢㑁啺禫巎罀㳼≅⦶⩭灶䝹㾨疡埖儐秫曍哎竘ਿⰫ⍭ʹ彸㕻瘛极傆划瓉仐䌅᱌樥㜙湗ቿ㕹凪④ጊ為滍৞઴ᰁ䱝㴭൵絵ຌ䷺垜廠倊ၕ拆͵᭨潳ㄥ婕䦻啾㥡㗜咺睫ڎ㏻笜ᯏ⮃㺕Ц᝵㍲▫竹孁႔⇲ᛕ⤈᮶ⶓ㓍睔睾畾疾囁卶媻Ɖ䧕ᜇ氄楓┺䉕煵嚒祧㘑唚惺媉杗⫽狮浛㛖⧷᣹䮒丆㓭姦䷋禌⿰囅ሥ⸶㌮㋔箷咒ඕ喚嶂刊ᢎ䧋ں㉉⾝㧍Օ月ᦛⷯ⭥基嵺撉痂䛞孿ⷳ㔽撗碸捩㧭㠔坜榺垌彇ᜇ㌆湽⢶⦷㈼筕ؙܐ桰眪㉁ᑄ⍮䣸䀱ⶥ⤺٩慿Kᥨ哃Ꭽ侲ࣞ㈱௚๹ݦ熗璃ᝬ䗆᪬ᦃ㣢․䱅⊹䐎❱ↁ妦岌墎䔮㗌ᛖ哲れ䋎ہ⩱ᄓ㑵⽗㙱᎟䶱噃怊篻↉佂盨⋬椋✽當㻍歿䖺㙱巆残ྋ减⪱寲楕㱍㍵ㇽ䭿涶㘅嶆䅻⯋㯊溡᫁⮓㡵箕ჸ瞘䷲机ံ緺➋Ꮠ㫓㌵ⴴ㯉῕緺璋慽㗥偮䢚䔉槅犤婟⤬Ⰵ燕揸了㘟呓偔筋种㏑⣵尊棻ⰽႚ჻宔ḛ団咪窓ᢏ㯄ᛙ᫱漗㵹⧕⋿⽺㥲唧厦笳侎凝ૢ㯣洝ⲍ捗㻹୨⦣痒垺纣䄈ᣒ㺵Ꮱ滻⑭恉䓵⮂ᖲ㛛岖剛׫㷊廠劋滟㜕ḗ㱲⽣嘑㘉嬺定⤉◜庿፞⵭㌝囔煻睱թ眅嗦檚஍࿘ा⯾⍼⋽ዶ㏱嶕ᩙ痻取䕺ỉ秃ᓰ犝⹝⍝వዲ❪ⵠྷἂ䊛ὗ篎盈޻椏㻾ៗɳඛ渇皢᪡䓺㼋叓ǐ厳槠纍乶ῴ妛㥹瓻奡撄㐉傏㛚تⰞㆣҕ翲彠̱疥哊劻‹⧗䇦簎溠甽懴䱙瞇㶶改劜䜛根䢑ộߐᠧ㜣乶ᛱ∼䧜地ㅞ檧搸囍缒婟泋☽ϕ懻⮀㵦ౕ刎嬚᰻Ὃ䆬ۭ盐榝縔⯷宣⥉ൕ剚碧㡋᫭ǐᵜế嬙礮籘僪痡ત㺲氻⭉湕櫨㨯੃⧽⌔଻羉㸟疔弡䋋❍矖仍竜洋❃✗ϸუ䌣ి倨䦦┸旜冬欈䠿⬣䚔号⣫ᶠ㭬哖砻䄸䵄䈇᫨᳻㘝崗⡝ऍ͌殟匎淪紾ᢜ㫠ަὐ才渮⌎ä㘗တ㵑䰦䈾῞᪶端欏┣㜭⿾礝滵ഘ㱞䐛樊⒙纲寮ᫀ縝㑊㿻क⸑ฐ㑶罦塎◈㇜ᩦ᲻㿝枦㹟㵳ͳ࿬〲刚瀼劑᪪㎳⹠痣㰷卸敼疂☢姑䊧䴍㫠ᆻ∌梣㳽䚮匽㝫␐㑼㊩沄梿俎ᇥ笗澤担焕ᱞ徘Ꮉഐ㩩䱻撽墀⇟䞆ᾙ㚳䤖廱筳൴矘ㅱ壧㵨ǖ㛍䟙ᰖ奣痕䉖㤔継盯偾堚纎ៗ冧⫫沐畃ឯ⯱⹤ᐘ圖倾戬ᒻ撔䫊᪉Ἤ瞩㦭勻榌㷏౒営啧⍎嫆ਉᐐᨆ▍㎗禿ᓳ⍂侶嫱䑛㪨璚眞犎ᾔ柃澯ㅘ磾叱企嬂慇刿᪊戕➑汨歳徯汐⤊絥ཝᴾ粇叉Ⲗ㬙ᓓ⣸條簗Ʒӣ揇൯姟◧⢹䒚⦬➅Რ曓撮ၚヷ嵌但㈑䎂⒌䲓娝❻濳⸍䷭ᙐ䴟匶ౢ㹄杇㔹媍睽䛹潉۰䪲㧷憣ⓜ瑐婰䃛瞢緦桊䉘⫡ɥ级ⱬ糟ױ稈䛃ᯀᩑᢻ⍽ൄⱠឹ㬳ಎ垜䖺癈巎犫匭Ჭ⌙䎎≗⦁洴嘳䳫㥾亣匞叆஼䪉㨝婷᨟㫓႖歟⎑珻伮㯙䯃箸㟐禿䝸嶠煳㘗੒ӳᎅ൨㧞煇厎碎稔枦䯔狽Ѯ徱僫᳐垈㝞崷㜸窑䗇稵᲋㑣㒮繺ᣤ䯻疑㯞嬇ⶫ墅᛽➦永瀡珯ӑ㽸ፋ໒㩙竦剸亞ࣙ⊿ᬿ㒫⡗擐瓼玆Ѫ㓛᪷㨸ồ঻ߨ庂橝᭎⯷甐Ϫ噸㙹焻屻䪈稚术楴岹䍭ᕔያ䌮⽒㻥涛㈺㭝昀ᩈ⮲璣Տᵴ䔆䏮仉㬉穆᩺嚖ᚹ晸ᵜ殓珔睔⫶⎍䲦ㄛ᩶澊妞䨖笞ᯒ潋म᳖ዧ䍍伝圅帚Ṹ暋斢ߧ湿㚓䩏杔૮繁ⱶ㴎暶⵼䖃㨞暂奙₳䓮壴㌘揹໅㯥穷姬斘↺᭯桞㪵凔⛐⫴殆䱽ㆉ渚榼亖☉昮嫊灭⷗䕕ं珷ฯᯕ獷᪼·☎⋸ῤ燓㏎ೖ壩ፆⱠ㨉姂ᙻ寨㖡媒屸绫㟎䓔泻ⷊ乪ᔩ璶罹Ǔᨁ沢ᩀ椃Ⅿ䆸勨ᯨ䶣㍥䑗㺊䎟糣ݺ宦矓㵍拙惻掄溑㪼䙖婾繋姫᚛ᩚ澫ㄮ৚⤋ấ⹅㽮礇獻ᖎ檠㟷ᨦ筝ᚎ櫝⌐⬭⽎㓵睖礎わ䶿⚺濲悅⓯㫖唚᭿ဍ㖭盇嶻዗▶ۃ᩠抽漖⑒✔歿Ⱒ妉翺㉾厉㖧搮ῆ燭掯斶嬂፴⺍㯼杧؈ゞ໓㜓ᣃ⁫⮎מ䤐宵ฎ㙍揖ヾ㮊ⶼ㚅媘揋福䛘囪䆞溝㪭撶╿⮂㌛牊奘杻甭痜勶䍷ഈ㏕睧⛸皖෺᯺婴竻᪕य़⼑䬥液㏭䷷ͻភত㞌塆櫛斬㻚壳ᗎ⹗㰕䋷ፋޑ峌̓尴疋眎䕛㞞嬩浣咍窷ᖸྔ᧾㞧庚榛壎仕㴎㭓ⷷ儍䴖槸ං巁埒尲登㣯൴ᴚ筃䵍滩傖㔹ޜ嗍㚸嶮离ᫍ㯗⫯㯻⹣㿽䆦㿺ྃḗ㙊⭐減完嗝䞏⭸侹㌍瓖滿䎄㗲㩷奭⑫▏埜狤ݗ痋㏝䛖㚉厐ᵆ犜媓♛后ୖᔋᰍ൪㎝块ᡜྛⶫ㟫崾筛͎⻱缑ݿ沊㭝熖狿羄↯㞡ᵾ猓磌㉗伄Ꮙ伆寝䮖灞榟᧕ۯ婲翶櫶឵棪㬩࿿㶣䢚⏽窕緽ད椶桓寔⋚刍歴俽㱮甮࠽儑䨜垩幦抛丏壺懱䠌ὄ倱䝛啅僓秡ෟ 㦥䆖ׂ̛⃐眡㏮栶ⵅ獂׆玅潱幽㡎稲ˤ嵨ⳍ劥烢Ч↛⑋ಌ〩ܫɏ痿䋹攗ᄱ㴒࿀幔ᲊᷦ㚥佺灋㚎ෛ㈒㮥ᑘ翵厯晬枀⷗ລ徯㏧ᯔཝ㬏䠓湰翭暮俸ຄϏ宵姜掳勏ᯛǣ⍇瀙㉓嘳䉝冔ᖥ稸媖縧㛎炛死஬Ბ㘃嫮智ќ䏲盖㳖瑣㇍梖ৣߕ沏㛩䬮獻ㄔ珰⮙ᶹ▋玏䲞ࣱ㎱೼燭紦卝ᄌ掼༪᡹椻ȿ仙ἅ歄ᴘ癣䦖䏈⾅䗟༉᱔挓倽䆞ȝ㻿ⳤ琦䱎㲍㞏䏫伃壺沇⷏⿗㧬匯ᴷ㔓咯௺ԑ෌⪼夙疇ᓏ㺙᛺䞴弭㲕羜拘㇕瘊皍䡅攻⢼ᯑ⛩柖咐翝悕й恐㎫亱㲔枷㑾篞䈝䝸峈㤝湎㭞⪐玵些⼑枫ල翘嗠ޝ侷㝫䇮恘熖稝⼡橰瓧ݿՑ㇠䠇潀炍彎፛㪌⏴癄㤵燷䷬撘姮㮤Ḧ㍋榷᣻ጁⰟ侃᭜摇澎䅞竸ᝬᵒ砽俷ㅛ㌞Ꮾໃ珆瓷搎ᆕฒអ᱿㯫抖䥻夓௲⿑㺑瞇敼⽿䘛䟫 稓泎י紜䯓㏴㲚栳ᇿ䧾嗺第弦粓厖ۛ⟜琖溹廊繛ỽ⿘七⯗澨礃撯様̙毑眴椑檗㳿䗘秼睥幦㌃忏⫝⼆Ἒ⹂㸝⁛姏㟟ⷮ瞘ഺ瘦䉏槸Ἐහ࿌㴓㔗掏侒丅瞉崂緓帮潘漎渜矎⹱欧⽽ᕘ巩緫幷㰫兗⃛缜◂⾹㪥砯ヿ橑皙圽幺穓痎桜玃τẆ㫝甯᯿儙櫴坸㺫㎧箇䢝㼚䯰築ᤝ瀷㋽垓凲枝畱筻䭏注㺑㣆漌汞痗峬῔揠⯷Ჶ㉃䃏瑻岅篨澧㪕澯᝽Θᐔ砙屫㋤濮ᓞᜎ姲瀝㡶綗ਫ਼䌀凷䍠㻒爧碎篜䈘㐎⹸硓眇㼍涘᷹侓᳜甕喾嗞䬝每侇㾵籯Ꮾ挜⏰េᶱ獽枾⇈ȕⶺἜ篃枃瘻ō懠叺㻬熲䞖゙⦕О⹂砽珷ᑟ䴖䐋栜㽹瑣佶䩙਋䟢滲籫㺇松狚⏦坟ᓻ㡫仏ၛ團域ࠈ縒狋⹾႔㸋ྭ㻺糷端⶙䘊䏱渻Ჵ縇᭝ᾘ⻪䜣㺌缛䙿Ⱥ昜尚ྒ竵片ࡿ⤛珪佃疡现䔰澺┋仚૟ᶉࠓಽ罒⨝⅙᳴ឳ䍣噂㝂֠պஹೇ⺤⪞ᆞ⟵ὣ碌⨷孄㔂䂆Ð嶉略⎔෾樅撈犝珣ࠇ挋珉䋑౽Ⅷ筇ᆖ䈜ᤷ؀糔䊯䐶昅䐆ؒ仔㓉椿紻奉奌䔭Ụ䆥䭮癕憏࿮佔⮑墫粱⇣戔㭪兔峡؁䚦䘡璙槨濁ᆤ糡᥮≆㙪ㄶྸҠ 做䀠┤䁥䁨ؠ᷁啃‭府恐Ǜࡲ穲奤㐠禲揞䑸㸤疣疓㜽Ỻ稡稃⳽撜泡⾪Ὧ㮧檎抟Ḍẵ漦綯毻奞羟㯨㾪㸡矋眎▜⇢ᮺ爅纭∴▜嘔尺弤璋瓢㛟享氆劃₭絗糿毱⸓㟽忦䁛煀Ꮯ㥥㰞䪗㹐ԗ斴澟涟㔕睅屷㞛䙚㧛㬙ᗛὬ碓纗粯ᴝ㋼寷㹇砻䉿ʙ܃’彪祅后\"ऽ▷澶崟疸埭碥罶౿徫☚氈Ъ纋៷竟䎞砖㟥弭缆ӿ䮞渙㰊䙎纛纒߿玧㜛ᕾῐ罹ຳ㰨殙矖渿俏⿞㨍廙栖䖀忠ᾱ卪㩝甒篈ᜠṭ僧᳾涬娚᳨̗㿡皠䰢维懋⏋灱৏妤㘞࡙ᘘฐ䀇㔩翝㾋㻏紃⏻璗愈᧿⌈〝䐠㸒稫濰ᠿ罂∣粘礯瓭湛幯㛎䟝ⶺ笗瀴Ⱶ។㽩ặ㵦壩爝泟唠疎烙მἒ⻊篬垣爠࡜砥朠Ⰸ⁄翑ē繹⥏硰൪Ο剼Ḟ⎝㨧栬專恖濓Ć绌ˀϐए殘஠瞞ḣ䀚⸁娣㸠栱䂰ÁȅƤঀඦṎ㸡牔䐦嘔檪⁁䈹㽪İᇨ棠ʼ͘ьɡʔᎱ⠭怅⿾悃䂷繎˿⃐ඏ曠㷟✡渢弙砨е䋹⾰ぐ䄱˂ԥ琠ᆇ䏏㱾吣೛含ၟ忁㙧ḫ岝㢈瓓橗孏㣾㌅姙✐䠶俳k潸⛘̬僤ࡇ✰⣟㙡జ搧ሮ堷䡖恡⃣㸮̋祘ಏ欀㸟ա倜漘簩耇濤罀⃙ႸèŔྴरⲙᔘ挢ࢂ嘫‎塂悆惋绻Ͳг坨᎔ୀ翡㼵㤦瘗搳⁀炓羇Ə緼ژૈᰀ⛀粀ᮣ甧徠㰾ࡉ火⃟㹛㱓㫘田ᕐ㱠䮶㒍ဧ␨浍῭箬㽽帨ʧ砦煔旵寏આ噵僛紕ヮ叩㛎䃝纵㳨夿♸᠂䐀䤡ጜ㼥Ⱞ稣ぐ䀽䄝䆔̮ܴඤṰ⏠敡ண唦砮∿ぶ炐℔⇭ɾܒ૪俨㳠殢䬣昙㸭㡈ѓၠ僰↺࢖֪௸ᇨ⣀䱁Ꭲ炧攬砉㡏悕悵⇈䌺҂ຘ᧊䗕အᄢޚㄐ㈽䏠䫉Ⴗ䅖礃簜㖀湋妛ᮾ洼䨘➖䰴⑗⮼惍īȸ筤੐ឿ儴ແ䍣斳甬倾їやჩ⇰䎮ڴஐᭈ㸰䋁䑢䪦䤭⨿㡝䑃惯℧緳Կ煐᳏䳠皁昩㦥縩㘰䌸梍桽⇐్ݠܴᶈ⩰淁勣✥支᰸瑑⢟䂴⇙䀺ߊ೤ሸ㻥⇪ԣ⤈䠗࿨⑙䏏₲∝͎䨬඿憗䪰墁䘝䨥椨਀ీ掳ჺḻ粙᧒ࣂՀà勡曢Ч席ᠿࡄࢗ惄䇟ɥԮළߐ⩠ශዢ峁䬨老恒塵惺䅈䊢׶നለ⬰䰁ᄥ媤㼫ⰵ籏⡰傣∈⏫ሖฤᏸ㗅䀁煢䁥䜩Ķ⡜ѷ䄏绮䏀䛚ࡼᚨ㻐䈱ᗢ݋䇆ฉ㏳㡤ᅪỳ㶩㨔ફ湨ⱐ愾䁬垚ိ刲䁙ᾧࢹ䆥㵔Փ偤⶿丄ᛁ圤妧ガ瘹䉏ᡫ媊ȗ綨䜶઀ᅘ㻰甁漣㎤崩ᩋⱄၣヤᅜ䍿ۤൢᨐㅨ䂸⻢羧ⲭ瘱䡟塧ㄝ岤⌠䜡૲ᨤ㊐䖁᧢喥朩儲㐮䒜ࢭⅾ䉃楩痝戠㲛䀎唝Ό眩焰ᡆ㾤㍪⇘䍟㯯瘡樖䌐懾⯢氛᤬栋厡硭偓ԛ緊䧩ཌ䃄㼨獘孂㬚咨䈾剈塣òᆀ⋮ѡ਒ᔤ㥰憱အでನㄷᙤ咑罖憿䏪䑢䓊ၘ㦢⸱卢奱䄮唰ⱖ咛䢲䆾⊔䝕௲ᰄ⃨䘂┵஧梮Դ᧭傛⽘庌≇ঠയ揷噈䭾⤝〧༩洹䯨⒛余Ḥ䐄㨽಄ᖊ圐瘡孬㉧╥町汔翘梬ᅟ䎥յ๽䛄⣿ᔈ姂㊧䢨∺橆塧⣛䅽⍖䜵དྷዐ㋨埱᳣䩧㬫㸶䌬㑨梷ሙ䍍Ӱਦቤ⏨失⛂ᑥᴪ∱ٖ䒛傸㈛岑ܑ焈។ⱱ⺎ⓜ㏛洗䔱⑞⁩烷ṿ峲䜺ㄲ᜸㮐䶎妢㞥〭⨎ྡ碂✲㻼瘄㎳獈⦳嶲‶岽甛ᗶ墥ܢ׎罈ᜍה䂓猱Ⓨ䫇㺬ᖂ畛稓ᣨ៩厶崽㪍᳚㧬ᚑ䡥䭥⽮睠㌙㤬⸁琽璛焞冈⌦䙂䘺ᬄ⚠涞䵂獤প丸婒䑩ᤝ憍浥㥲琯澨㡟ᢱӢ叻Ԗزਜ਼ඳ侓冨Б学଻戇周垾篂ᠤ֯䰵ᳱべ䤄ሒ∱䒃ࡣ༌⬸焁㶢廧檯挸橏汱ᤝᇴ⋖礮狆᱀⼰忁唣ঘ⠖㼌ᗴ瑡ཥ⺘洠㣲໚ᬸⱠ䏾⤂ᨧ向攷㱏ᑻ潅婊抪䗆ࡎᩴ⣘玱ጃ䣥缫ᜰɆ䂃罜ㅞ抋䞙੺Ḭ⡘李䈜⺛*ࠊN璔⣐繑抯䚦ரဳ䉐廾ㇵ⟧ҭ箅桓㮴ވ♴泮㫆༃䤌⴬ᥱ咂ᕥ垫紷㮠಍Ā㆖䏫њ࡞ᕤⷈ峎䄣缘宪枎㹒ᒉ᭧測捇算ධᚔ⥈畑㣜枦ݑ⠾也឵碿ḳ抾䔫ଆ⾴␠㺡稂翥憫爼幞摺౲煳⏑䟿犤ᕼ㞘垱ᠲǧ⬫吹橉㢃ヸㆫ挚䚝๎᫢␤撩暑棤垨ᄱ幄㢄ԍᇰ᎔䠐䰒ỴⲸ炩卂%圯㐻婂ᒝ睩漈ʤ礦ෞỜ䅈杂憢䯚ҩ✾ᡍᱯᣫ熼⊾硰䰶ᵄ⽘䄄考䴂l␾⁀梂䓋⇪ᐆ䛈倖ᱬ⁤䰱⢃婆㔬ゲ䉙汵䣷ㄤ函䓐䶱ᤄ⼨倩浔Ủ㡪һ癟㲚䒵刋⓶䘥॒ᣤ♵ẩ擂磙宩Ⴞ׬㲎炻熑∯ٸ俊✠㿘䩱╽忙ࡨ攲快ᑶ睩燯⌿ᤈ฽䇨㨐纑㞢GᡨⒿᐭ䊟梺刖̊䔼໎ᯢⵤ塩ള⭦↫⨱婙㡯⢸䦥挂♃ੲᐔ⬨䓩㤳䥄㉨Ҹⱛቾ磞৫ᐒ❖ᑉṬ㎄囱㊲䧦宮⛢哣ʇ㢳庘㳮笀䶆ᆔ㛤䰑∃䑆ᱩ⠌煉➱⼼爟ⱜ◻䌑᾿岄穩㞃剆㉭䲱㥑㊈┚爐ሪ◌䮢ᱲ⮄墩࿃涤乨⊰㥅ၱ擴䦛ፑ䟐低Ẓ➘䡑䊂惥恭ጰਫ਼牨䓪ㇻ␐✱痆ሡ庸䟩瀍መ灭眼楄で⃢ਛᵚ⟗ൿ揲㊤皡⸝䂱Ἧ傸くੳ墩਒Ꭰ✲仸ᚒ㵨䩉ׂ痧ᚨ㜺奈≦撶⤬ጵ▬䷹ፂ⢈扉䉲Ӄ๨䲹ᩚ㊔棠ㅺ剢┊䱞὘⦴呩Ⴣ庻⒑㲹䞫埗ᒩ䚭搙●堂ឩ䩐䁉ᣢ䃄䞩ʾቘ嗋䒨⥆᳁┢䆥ᦸ⸴澩ⶣ毦⥬漹商䩴Ӱㆰ∹☨䲩ᢊ❤瑉液䯥䵩⪱㕍⩽䣲⥠䏩├ብᢏ䍨眩婳㗧楬ܶ畝㑰⢧䦬㲰⒓ମᥲ㠴稩ጳ㚙㮭ḃ湘᩿㣁⤤ኴҔ伆ᔺ㢔暑毣ཥ屬禀ᥐᵁ⣛㇜ᶳ␲䈑ᡈ㫔栩ܙ恆熮笺浗ን擝⦸刭➖䩕჊㒄瞩哳篅籩኿՚橹ᔓ⧴䴻Ⓘ䦍ᮺ⺴纉໳繥㭩抸祙䑯傿⨔㧿䔽瓡ᙚⰄ䔉⛔⇇῕㻦ᡆ瞨᝛幣剓䖰䢚ᠦ幔們箃⼤㌭溸絃ち瓱ⅴ劆䔆䥱ឺ◈䆉ࢳ歄潩ᚴ䵌媘䒢⤳ኲ⛶䥔ሚ∘堉㦳劦罫㚿絜ኀೂ䧽≠擄杼ỡ僤椞՝⃅ዐڰ䅙䱿ࣉ楖ጴدࢭᙊ⫄媡栙ধ㎮☸嫽㩸౱㇩ᳩ秄烇拢坸灞媝ᡃ斮欽ㄥⱤ஝ǅ᷹篣甇梯冿∠ݒ欋刔ᬼ堸沖୼㸽ᱍ䞔狖Ꮒ䟰ⷑƼ淛൯庻Ղ婵哩䦨剕⓷爃Ṙ㡄唹堲ͬ₼湔粏僷䧎巾◩䥫毤㼘䭘E㻛┓墲䍇ំ垔ᦕ沄摩஭ᯆ㈴瀑㯲҇攣溼⍙窚哬樂䍋䟬䨁᷊㷔悹೒繸侭┰ᵗᚆ⤟⥷⸄摔䦆ᄜⱈ棡姳⋇杭崵੎嚌㓄慲⋷⓪䢜䝜⮔峞♓磄ڭ㺷ୄ䚃㔍燇匘枾佥ᬼ㑬攼紲᳆⓪渴煆ᩱ棚䥇⊣⟡仑ᑧ怄梑␢㻺⛗稴㧳粅ᮃ໘㏗☽䩵ዦ┌哩〲㍄⁨冲䭏窕ഔ奓㎣䚭䮉ᘸ㎴䂆爜օ᦭䶸卐⪒䲺໊㍳䓽ࢮ‍匬嚑ᗲ㢆憑傷⅟㙳コ⤯劂曑侫᷶い扙Ჲ坄滬ᚷ⍘ڈ䓈奉卹擣䳕Ủ⧨汹㭲焄ᵯ水畕ᙾ⓫槗ዽҚ䯛Ჯᨄ䨩焂៧⍩咹ၘ璐沢㧥㌟灝丛ἠ㎸爡㠂啇㨪榳᯹⟃Ⲥ槭㊰䔫䱃቎ⵔ瀁䏳༳䁪炷歌穯᳽⤸劵松䠷ნ⧼孹≓徦㫩嚲㭆橩泉㥧吁斛七ᥦ㤼婹⇓⭅㑮ᚲ⥍ኰ䄞榇捕旀䳇Ỗ⸌妩窳䓪ᩨ斂⭗᳔瓫凄琌➳䫷ᣚ⪼猉汒眄⡳䌄ᥞ⪃島娍㏣柆侗ṥᏼ剹ۃ⣄嵩冺瑐Ṩ䳡㥽狣枝ࢯὺⴸ簉䫳ῄየ䨷᝙Ṣ崟㦼攎Ⓥ不ᖶ「乹彲䄆燮䶸⭁⚁峲奵牭曲琥Ệ⛌娡◳奥╩☷䍇㪈㲷㥯厛暱䫭Ც⮼早△㴆森抱὘Ṵ糗礽㉟晏䮝᝺㎬䖙ⲣ䰆䜬嶴佟䙪᳴禸右柱䳯Ḉⶸ溙䇲௄௭㶱]皞峲禓㊀ᘤ犞ბ䛜敹ণ唉౮䦿䃚亓㳍妚㊖朮掵ᣮ㊜䓩漒㐇䁎⾼浛湵泿㧎勧收你宪⑜圥⒂枆拮䞾⍶ṧ崘㦜ଳ敃䩠劾▄樥睲ᨆ㵩抇彜ڞ幗䥃厮笒䴳樖㑣ȹ䣢曫ც〃㽗ƍⴚխ狍ᦒ㞑ᄎ⒄䠥敳ㆆ懫䞳ᝑ→ⴎ㦟猝摣༿ᅬ㉌殥梓⼆纮䁳Ⴧ႙僾׋牴៏䲅ᐦ⠢歡➳䡄⩨䶵楊㙩ᜯ奥㊞⟭伳តѴ穱ᗒᔆ䡬឵䍁憝玉⤿㦅⚒༫ᕷ䗢朥樓ሶ柬羴≐㹢撡夢㋴ᐧ䤰吾㡂捥倪㸅巨䑰归⺔⊮㥘揺᠕井ᡖ㯂朙斓ᨶ嗭៧祏燖᳝ฦீ暜䰅Ꮁ⁴抑潳ⵅ⿫⦼⣞幦೒䔬੊ᓠ瓶梺❟⑙卲渵姫ᶻ惊ㅯ峟բ௺䘤⨍ᰡ₂緥冒刷䗫Ⓕნ㆝咮ঠ掾ᐨ⶘婞㍤䚥優䬶㘂恿彂٦䲮熘狇窿䷨婡㏻֖䊪峤ⷭ徹卖Ùӭ姶䳊ᑊ዁∗䮦㰆熃瑉缗┉⟫∧䳹㆔紊৙俰ᾆ㪔᭞ລ了㖨ↀ⧽暊瑞㺈ⷜ杔牱⎯佽㧑വᛦ☖嬺,ᙱ箚䖾ᎎᓓ䨘嘱㿤䓥簝㶅ᑍ硶䕟憙䓆ᆂ㎭曌⪛Ụ㔂嶥凲嬷౉汹ᵎyⲱ幷⊮ᜂ⧐垞㇜䐙嗳㧧᱈⩼杚ᚒ北秣଻⒊⨐尞㭲寥㒓䟧㏫ල䃝ᆘ哋憆䪬᠕玣᪁⥬俹ᕒ㨆徬ε೘ຌ潺㦦帔擬叻᝱㮰䟅焪䴷癩㑾㭌ং̋奚䩫暦ⰍᏁ⍼严嗓ᇤ眭殸⃄᥽礔╦牶ᒳ伭᙮㢘掅፪㬇禩厲潊熛勲榾䮥枚⬠尉㦜䗹ῲᖶь䉶法㢈ഘ◚੺橭䩟ᖱ⢢䵲ራᶷ奩᮰᭵ᦅ㞔敂汽ᖆⲍ捜⊨͙糫倆ᕊ空ࣇ榘⋦椩爣ᜯ䶸厒㺂䟥寳ḇ㹌㹽᳙禔䋱䗖务ᝫ䤤孎⠜簅⺫ᾶв澸壇㹻ᔝ䖉ਯ晡京墁≟ׅ㑫㬵灪ⅻ㓂噵䌃䘙玌ᘮ⿋ᑩ㇢吙࢒Ꮇᷪ乴ᣙ祼˸䖵䮣ᕾ丈咱◌怅插⪴彫␼ˆẈ૯؀⭿ᔯ䴈岡⺂氵֪ゴ჉⑳佁ॾ䋫憹௘䞄⫢喉⾂璵Ȃ⦷⿬ᅻ⃗䱯⃐⦲⎩ឍ仈埀㛂峅˫掵ୌ౽惆㥺匏礨ழᙑ⩼峥㾼欵忪➄⑉ᙾÈմʨԸ䩿ា⯒壙㔼窥䒪䄷ㄬⅽ䭝㦚ᶇ姺玻ᛩ也ᾮ㢢慙ᕊ疷䫩登⽏奩⋇▇ఌᜧ㜞ᩙ⼒唵堒㑶ⳋ兽㋅㺄ଁᗊ઀埱≒ᷞⰂ段拪㙥䗪䞳拐ॣ㑿ᔬ⨢哀⩷ᚡ⿂桵⥋憴擈湱䣋㥢䪽昍䯐圜䡜岹㱒爅炼䢴╩κ෪㲟ⒶԻ厦☶⤨凥⨒櫅恪撆ᵯᕳᣚւ峏敌⩢哙⣒ᆅ㧂䞵羪理⍒纱櫂ঀ⬎嗰䮚囬猪岵㱈権ⵊ⾄䣎弼⽑╡岮昇玩朤矢庘㍪咹σ亶╭㩴歟ᖙ䫂啷⫌圍⬟ᓺ∊傅݊㴵᳋ᵰ棞喅欗ᗞ䭜咑伒坁㿜䊥璊␅ỏ䱳櫙斗ེ斸珦擁⾺嚥㎂沅栣碛ᓉ慺動剱犭ᔮ䰛ᚴ⯐庙⒒皅嗊划㝭幹⋁ඟ狺ᕛ⫠嘍⪍᠅⭲敕⻊❷㇌籿棏ං᪢㖠⪎坠ⵆ垅ᤔ動䃪⫶䓎啾ዕ畽᫽秆猹噂⷟ᖎ₲䄥翊捴Ⱬ湼ۉᦗ㋟姓⯨穻䤞ᦹ⑺漎㇫಄ો㥸櫑熉⬏樜਷ᙝ⵶噅㰒䌹᮪⇴ᫍ⼷磙啷䫑䖍⪾ᑳ⤜岕ⱪ䵕᲋㩆坏ᒹ竏ẗ櫕姆䯰啠ဟ漹㧷⹖ఓ却᧏綱ⷮ㕾ዟ㗖犸ᘏ㇬廮岲幢⿝┙⪔䬻系到撺㻵ӌ杒⨁⋲ࢄ䐶⟣ຆ㥍ࣈ坧䦕❹疾㌄⤪⸓ᩉ㑿y४䆅╉ֳ㙘敶佳ᗡ毅喍⠢坍㾪䋕罪䉶້ॵ⫖ڔ⾗啖橃ᕓ⿖岩⹊橅䂊፵版᩹盙綗嫔᦮䨽圝ᑺ廟俄抂埂໧潌乳ᛘ啥笙Ւ珏咔ⷞ奵㝚礉䠋絶ᯌ൹૘榀嫿啥玣ᬊ⤯ᱧ仚䡕ʪ䮅੏獱䫟२ܟ㔽正妗⣂޹⓪籕䷊⻦繍ᙻ᳘浴૛疈ᨿ嚅䪞厉㖨凅緂㽴拉䔺泄繷竮㖳⮐噍䬦坚⪦䧥手扔㛩榿⇜๡泄瘘櫣嚐浊坙⩚羵ᤊ曷碉බೋͤ⫳⛵፴㐰椕挍⃊䤭䓪ɤᯍ獿㓍ᦓ᪬昍气坐ⱒ塒㶊妵㘻煄㢉灺⫐▒ܙ㤷剗旧ⵚ凍ⶪ囕堺䣶痋❼⛃ᶌ˰䷹檮啤潖徽㙆寵䰺䉔榩ࣴ੪ٯᒬᖑ䩬ᛷ⼛ᴃ〚懥廫ᇄ׌整ᛆ൥狀㪰ᰐ柑⾁姥⯌䩕┲ݴ⊏羼ოⵯ狼㔷⯕圈滚岳≼䠵䴋楕窋⾹ুᆐ䲢畭抿哔乢垍ㇲ䴭ヵ宷ᝈ㣳ᣩ授㒫Դ᪑៘涎僕⺦瞭伊拴晷㞾惎喈暤䵚氀㖳⦷ἡ㺒冭ಊ哷⊊೰他⒔܊ᖯ᯦㘳⯶剭⾪䈭ŋ屔⫏䑷⡇᎐曢瘚䫛ᑩ䬚夭ⱦ彑ऻ件皎ჿ姚榝㪺䷇㤙嚼模国㰴䂕嚻圵纎棶ᧅᵾ䚾䵶䍁㓀溥倡㨸湭ᆻ烤璎勱᧛䖚㬉䶉ᮉ㝲䷒峍❚噭䊈灴Ⓧ㊹䇍㍩㪦旴᯿唌檱債ⴜ料㈺懄曈ዲ㳃捹猆䷄尜ᣰ䮀奍⭦樕亻孴咫狽䵀⭩嫁ⴡં㗢栩凳⡆坭䤒峔劉狷潐涙᫙䶑ਸ਼㓢榚孭㸶緹䑺ዚ⍍筲⧅খӫ╿㊑㝊橙僃㦌劭≋ൗ炏ᑳ䫌๾⫉㖡ᮎ啶䧅彍㔺瞥ᰋ絕⭌೸Ù㍩笔淰૸晬栤唱⚆槍緋曔碍⃼ᗉ癈囫㖞嫵曄⪵吻ⴆ䭕劺嗴Ъ⥱෉ᕥ䚾㘘嫼㟊欍娃Ⓐ䚭㪒垴બὰ奭᭽嚬浤勓㙿⧭彫㽖匵Ⲋ䗔妈浸巌孳⫇⵳ᮘ坶滭囱⍆漭䛺怃ᮍ竲姟ᎎᛄⷅ橱㝥⭥堕ウ疅燊㉔翈۲嗟絺嚶畤寮㖘潂圉㖦弍潊ḷ䆈⭹໓⥥囬䵶媞㝤䳅堫⎶灍ૺ䯕㣪東痞敷朌䵞宫㐨梵徛ざ氕䶻㋖䛌拺歑捱Ჯ㗀毴嚮瀝僳⮆圖ے取䗍磺ᔰ暗漴仭ႉᚹ䳩拝ㆲ礕ڝ᏶ဢ㸳ờ䦔ங甪瘀塋উǙr垹ସ䛦パᬿ獜⦁嵽畆畢旮氅⇡㹆娕妊⛖侈圾州㍠望ළካ埋佹孅⿴䣵㶒ᒔ♪凸᷀卬璸涴ᬩ㑔渡噙劖旭箓ₗ甊᫾㻈枊皾姆㭝㞹沓娴㽂怢㖪࿘㙉盻㭟ູ㳛嘸䨶未乙庎㏮䳍䁛㺗Ċ峾揊ὓۃ甡㨾㐹殡刷㈮橕̺゗殌㋰۝ນ䛷ᶯ㎱㕥⪌匛㛦牾磋㮶ዊ獱竞⎊⫊Ԯሠ瞔䴡寲⪤篒勚法⦊䢾ໆ孢᳚浰嫝㟞楼傫⪊䜁⊺峇洌䣽毃筠盞嵣婲囊濃名㲖曍㇛င粍ቷ偟捩㛐Ḏ௹柭欩嵑⎖晕㖋寔涋巸௞殑嚴ㆧ孋㖺ढ़娷㎼拽ٻ䮕Ӯ㊻秉㞦ᴆ嶢ം眸䩽ጹⳆ筕澳念匋ư㣄㭽✋վ㮩㘉⿫怇↖矽瑛➄垊嗻槔ྋ溼ᵂ嫑❒洛墽ヶ俽惚羔ĩ㕵⷗䮑仨∇娻㙌沧冡㩎嬅竫ᷖ䤉۱绌ᮟ㚤旴㯊㛱湛嶯∺孽㰫ৗ乎⛷৴߃ڻ⃗ᰕ㕓䲇副∮䯭ࡻ崗欏㱽㗊ུۄḅ㬲㘼䭣忍ⰶ绝֊潖ಌ૷ϛ殐⪽淗嫌痨汉嫷㜦䊍ᬺ仵很㗳毑⭣欺Ḅ᯼璼欽剗⊖繝䪪ᑴඍ᛾ϑ瞇Ữਁ㯐盧⽖弽ㄮ仝緻⧷缉Ᏸ㛓Ġ糣㸀竁ᛛ濇嚃㺺操愻弖䒏᝴埔扠㺫ᶴ㯑㘮櫏冷㊢䄵㣺旴ᯪ敼ᛕ䞅猕㷥Ǝ瑓桯儗⺎犝嫻潕Ḉ廿σ瞉弖䷤窓皶⩆咛㗊䝝悚㣧ఌ䗴ૉ㍻庬ാ篢唫楃宯㑾峍巛⻶笍䣸㿈瞏皳嶠ᩯ皭棙偯㍦盝刚༵䨋寳䷋㽡㜃㴨㫤ᗟ温媧⽞䷝ₛ攕岪懹櫄捳㚫㕗尗痍澍嵿㈖䋝㰺编̬㟵௞ᱰ惉㶧᪰暅栧᤿ㆮ幝ᙚ纖寭櫳叄ᆾ仒嵡㬬瞔梿壍㰞服矚甗栉㾺໅ݲ✀π孠ຟ歝儠磦縕栧プ栊㽂๙綖ۋ෾㭜⦿洞僋⠺噶≚㿖檋╿⧃ᖄ䈈亙㮃璡橇啠榾䴣ೳ玗ℋ㹴寛㽶眆͹稠ౚ楇失〾笝〧ጴᠻ㷷仏ݾ红ᴧ稦噸濄ὅ⇮糍ℚ爯竰⡝෎䝼廎絯媛畔棛嬭↦痭漋⾸⥋睵ⓗ矃Չ㆟䱗ሩ榱䱇ㄫᦤ押1䛃佾噋䦂竹ᵨⲒໃ矉悌⥮侹ᕚ纇㺦ᒪसቍ↾伛歠̭ⅈ㚎䭨㒖ᄦᛙ甖╊ⳳĴ扺墱ࢉʍ䏁䭪ᮠീั冠⨪᱄䯗ᇙ㉧棃ܳ⬤䇵书庁娠ⷐ䇋䯦Ⰻ㨶役E䏗ভƦ˞ऍⴡ矬㗹䆧唥䶩♆埅䝮癶⥓㐔ᩬ䑐橒ࣣ㖧挬䷢䱖㢕矈≿恺ᇞ䂠ñ̔჎篾墧㷵䖩縊䧷䞒∎䡍ޒ౹䬾庰棁䱃⦔婃ہᨫ䢃䦞↥畒㪌昴獤㩰罸䛚⌁夛๡呚ध⡕䰩䀭ޢ月╤㲈ଡផ၁媢牧撯灑 ҄惙ŲȤ↜悌⚥᜽捓Ⴍ߉㪫⒖ࣺ⇑㩘䚰娂ᢢ滤ཁ氶ᝒ嫧㨖墣ᒕ㵠弪䎔2⏣ճ加౐᧐㎂播伣橘梗⅛ࡓ㫺䜷⏻೿ɝ㖒㌌ə〃᫧៽ߗ➵朾䌫⥉͠ സøࢄᐤ႒㤹刧⤷ါᨵ灵熮᩺ᨴ⎈眱᷃ΐຮᬊ䈋囮埗㭚梎䚒䊚ὲจ柊⿃咡纬․ِ纤ԣᆲ䑙ჀȄ䈔૨攀㥨Ἂ粯篊␈Ề࿗⒅⎂䛡碩澂ೌ㕸炪ʧ墮ᔹ㒭忿ऀ動⌻橩ళ癗╏䟰ྃ㚦碇䉁噼௥㞵地摙⃏䄹䁯殇㵌ᤐ䳸⚠⡦砅恐㳘瀣ᗷ㪓ቒᩌ㉸挈ࠐ㨠嵢ঁᠯ崽ㄇ༊挲扬敢ᦕϸ璚倶歒嶮အ癑ˠ_ෑ峚໦崙峪繗噔捊仓砱Êǰ˙ொᐩ砳⊜焭䄾燻Ⲏ䥨 ጽ⎢Ԁζᅝㄫ᠃ᨊ⩐ㄻ䩝擈僨ХḎ䃛̺ɐܠਘᗐཧ䕢憦⢢ҟ壸঱▣䝂⅘惼㕢ঠᑨ䫧ᒷ䄹燹琿払ぁ⏥Ĭあᢴぴֿ㠃㢜墭缹৿擞扞墲ᎄ♈䲀˂㷏徑祣ㆤ౯ऺ䱎稢၈⑶ጨǸ䳡ᴤ㒆ₚ䭨幆♓碻噚⼴⍘凷掮傇嚵ע㇌チ䢳䉇㉭¹堭䨩ᐿ঵Ꮤ♍䋾r㜠ኩ簐὇ԡ梿⥕樵➗栽ፌ❈␉ᲀǤ搱喃ҦႭ䲽ᨡ㊒俑‰࣢❿൨Բㄒˁι䝇㾮峩৳ဣ晱ৰPO䁠̠πᔤᐠ码⤢▤␠攻⠬䉏ᄞ⟨严ᩲ㰴矨⾳䉧ఠᒥ⧷劂ぜ⧇౱☲伒ᬂ㼤瓩䷞㓇瞮晰禽䪍晹⨄⎫✪乩泤㵇⩩戶㋇敭岹稣#擧䡏ᐆ♢䶔۷⵴盉絳䛇䵮媹☫犞⓷⧀叴☾亥᭲㇜ࢉ徹ᇇ汯䚸䰣劐擲⨎᏶ᅲ俅ἇ⟔竩厃巇㨦奏敒 9ḹ碳❓ቬ䪼ↈ䚗壭ࠨÂ䁡⌙ᮠǘ煰ऀ!櫏军Еᣧ滈箰⛃檧㝀䩥呔熸ሱ⒂䣼䆧ཪ⡦㒬緰́占堡ᾢᵔ椽唁㈆⏅䜛秒ᢸ⽺ᨠЄ␍洭Ր䒏懻宵ᨿ⎋䘴⍚̀᠐ᮠῠ╣望Ⱃ⭑ေ೤䁟₟ŭ界㙽䠐᧌᷈嫐᫬䴠䠮尣摄〾悱煭䱒摗慠ӿ⇓毻ᨣᜨ屑Ე㝌娅廽旳ธ₣付敹䒠㾠ۮ㖺孓嚏ⳡ姂‷慩侚䘍ࠐ緅≠䕠產戧ᄦṸ泽湳㌦燭伺Ӗ㵿䛹䍳箇គᶸ懬皕泱်㔾杂Ӻή㕸ř戀ⅲ⧭厸杚⬺礒⦾ᵐî׺঄此ٓ⟧桬㈽牱䚂֠?㤓撆劔ሐ⩖獒㴆᦭磸枑保ῦ㱀Ⴙ䰠ኆ෭涧戡窉厦処፺⟞䅓ῆ㐲ᚹ獓嚆䴬䀠⽙暀簯ᨌ·䃾䱽ứь礑椀⇇拮⊤ݥ᚛洎癿㍽ݢ磦⑶㌍ᡙ會儇櫬⎾歙ဲ㴞姣㎹柼碻᭖ㆌ歹痓㭡㛬䮻㊦⺕㘥㧗㍐ڋ伦‘㰜救䀓❧窙x晔嚃㣯灰琁枼䃀姶㌢晙嶓礇嘂Ꮊિ࠵္䀽ĉ晿ᰘ拮ヿݙ柤㴆׮偿⃐㟴崂ሼ୵暝㠀庁㷜炔ᬫᩔᱍ㡹烜ധ䤑ᾃፕ䙺⎗Ḏ㾘此̓∆䲴䞾唀庂ֲ᧹⍮❛ෙ佑㋈涤㌓㓁盡瞼呜៫⓾嵑吂緮⏥ᩔ㾲ι巭⃝圬排夏⯠䩜燕庯নᄖ۝ࠤᇾ弑ⓨ吣彠㋥攣悐懈θ⬽࿳⶧墉⛞煭滻⇗傏۹ៅ杠⇼Ё竒琰ᵰ㑠沪暣㢋㱚㨽დᲐ̙㉰䮁㱽偤忬Բ狐౫⽂煌ቸ懤䦕̆暔緆᯲⽻⮏傂㭅国糒挗牸䯹⧛Ăವ⻒箴ഃ槫够⠮畫⢦䂭ᛲ佑潊浠◭櫑嶀硁䚉㿘䈮᭫㲱燁彥嗷ч匂ኞ䭉ᘤහ嶬㶍㍅䛽শॹ㰹淳႗惺Ἕ斾竼瘭洏嶷㥦濝໚䧗ₕ敾旭卽◘揕㵶秮ᢠØ甅暌玶ᵍ⹺ᡞⱖ猂◖į᜘㞌⣏婒磅滜瞷垻㜈拳炏㞁▣嶃់攤ṹ㽏⟾匽甦㈖⹋ㇷ岃䞇ਘ䏠柔ⴗ᫪߂愹烚硦㙯ⱻⵕẂ挑⧙獂㫥⻸婲㎬懥漓䉧乎྽毅廝挀ⳏ௴䚜⼯桅㿒抣ⷣ悷犠乼罀澵ଅ旎䭗ᝂᏤ寙㎪稁橫犻ⸯ怾忱淘罥◳縄㩉Ɀ港倩䜡拫尛䄯ſ䛶傛⚐猞綄媣嚅䷵㉢椅娸⍶㙛䣅᫝চ猆ᗫ⯝᝶揼巕㤒绵䅋喺䓍䞖䫲։䫾ᦉЂ範㠍櫟开碖碼㿻➔䘋ⳑ傕䫠缈䌴ₖ⸘廤᤺攷⡖⪉㇍愗䛛ʲዹ嗄歮糑⸔姕㡒滵䩝瞛໏笊篴䂇潰㘈爄埯瘌槴敳⟵䲆䁷惴䈾⁚և╰狦Մݳ㒔Ὗ仺毗᲎७巌᷷ӗ涝勠疬⭣噳⽺幩ㆺ漵叫⧦㧍⎉ᶋᶇ㄂廴̭笌㒀ᱜᢴ㳕懽㱊瓍܋垿ැ嫭崚殰圻ⶌ影㬤獥渃䐠㩍祺੟冐⬓熬Ꮬ䫇伴珔ຨ玉帳杇⾯ۇ懘底⣼⒅⭺ဠ⤽ҧ倮䜀ᨉ匢䚲࿁娮䙦烥傽䑦撏ખ瀠⎍ⱱ෋ୂ㮦刑彃㔂檭䠠婖吢侹 掚✄榭జ䙬个‎㐽ᑭ朻旇䊎䓸䆄㪆⡜8恥❱乪屢毆罭墻朱⹃屡䀩焴㘩?ࡷ䂛䷀䆰ຠᘠㄐ䕶夘産㢭椺恍瀸½䧛䲿Ǵྶ቉䓠ᚆ乓攠䗚஁✂ළ᭺᝺␒嵓㛴捭烋ᅛঌ䔫䍓玏ቇ㊉獻➇䵏⿱䦶濭璈獗倡弡㢦焣户䑛ᰌ↜≙弹̆磐ᡳ䃀ẏ䥤縫琧ᐶ⸈校㝯䌥尓Ჰ၍䝨ブ婀⋿䨥உ䛷ᖹ向㛸渵廫㲶樹潅᧗䖌⃒↨ؼ⫱东寶ၶ瀉᷑㨆淍拻䝡嶍˾䒡⚂✗栶نν弫㤶摄㣻㡆ⲏ缔⅕宓ܐ秂䏯㙀宲䕔ॸᓰՀ絇ڏ㚻⍛擓眗淿宂㞖澙夋㑶愍䲠Ǘ禂ᕸ䕓⚄ቕ深寗㝙⿽平㫦畭灛㠠㾎㜢坓吲怺ৃ୥ߑ漃塠φ杰⒀㟠㦎ӹ浛擋栧刊㮠❫໕墧㰆翭䱛ỗ䞍Սᷙ㮔ረ淞㮗㚰潲⳧㢤憽啛≠桂〢Ꮥ掂⤘帊㬰ⲏ䏫姇㦂溽畮▗ᔍ᧹淚枅橞涵᲼皮浕媉毮椽烻ᯗ枍׽䗜䎔⻫ԭ㮬睅滁᫣㲂罦ᷛখ㪍ⶣ†㎐䜊巠㯵Რ掗瘾Ŵ矰໛ⴰ笎໽樭枍⣩巋孺ᅵ⊻對຃྽牛䆖椏׼⑘箅䋟巯㭏㞩淫夗㺶瑄⁈㝧榡囸Ϝ㎗䥱㶺叻㚣澣巷㤮掽汛漷⾲砦砿ᐫ盤䐿䢧䙹ಫ᱑Ϩ畮汛礖ᑃ㚠ἤ例∿ၨ⤕ᆳ⃧帔࢈඙枰樖㾡߽࿐渪㻹ᇹ篋皼ぶͣ㵞羴▀促爍Ⴀ弨㖎栱綼࠻盔⏠׺൞歝䲀஗⨍ⷹ௑侓Ꮕ㶲篺琩泫峳㢥䘝祛㢆ဠ㡡⯑ᖃ㜉䨟篬睳§律㻮母䇛ग᫏᯼䀩ᘭ弍ᑿ悽睿佡㎩ৰ保扛樖̏揿䐧⠷ဪ㷤召㙑浟尜栞箍䍛䊖伌䧿翘垏቞㶠ࠋ㚪ോ墀稡罰㠧ㄗ倿狢槱᪥廢Ж篨༥伶Ἇ㭰㽁昧Ნ㽯⟻䟓徑Ἂ᷂ܳ㘾滲⷗㽡恝些妗⾬塝⢑˳恋㶡ެ໫洠㱠ρ羣刧ゖ᰿毺䂘澖ȏИߤİᲗ娰璘洣杅焯䝀灞俐:⬰ᙀ⥀祠☡樤␯ᐵ၂‴獚Ʒ涚ׅڈ૭籠ཧ㳂埼寓㲑绲䏬仦༌Ḉ㮻㌘淬橧笯␠⃐怫咟盾ⷂ䐙໤湊延ม犣柞ᡰ㌍㔾䚩㰣刮綾少盲潏壞ܠӦ╀⨮ࠌ‧䨫ँ瑜㷍⁴䃀⍏孱ܤᨨ㔛㏖ត揽粯ᾔሷᨚ䝰ȅϞٿ㸄߭埀琖毀倣᧟ྜྷ戔ⷃጯ石潄㰜扱抁㰛樮ኬ䩘䆍暀列巠ݥߎẴ㣧湱毭䯈䪮庣⩝痓䟳奝␅筢­[癿ぞ窝孧ຮ崿⿹堧厉᜔締ࣝဗ潿姴Ԡ᜝嗨ᵠഎᅙಓ〵৲Ꮗొ僖ᵢ㴩૑琨ࣧ炱挾䉤ಟ唴䁜㷩䜬柢᰿x瓑榽甛ɯạ䅟珞㞏ㇰ᧩孖睒㡜㵘煨Н䩻䑌༼⃖㠌䴰刜凣݂伾ᾙ亘盶渃䇀䣠㔽糮粔劐৳␘⟰Ñᶈ䁄箔ṝ炠占ຢ㷼别咚㻯䷔⇭แᾌ㸤绱瓰❧ථソ穚⸠ᤘ䨒緫瀦戃沙Ừೞ瞃䉧伆࡬塴䪛攊䈋涩⎲乀奻ܓ੾棃䓃烯Ȍົ㲭ᰭO䠬࢟ཐ¢䜠Ǹᢘ߃游搢Ŧ樣䀳⨪㎠⠌ℨĲˬ玸ݓ尠柡禼⁤ᚖ䴒6k眺䉦۬绤ዐᖇȷ㘍㑠嘨䖛峷涺厅䀵ᰡ䞼㷼櫿ী⃮✌⠢䲕ᴙἊ灨簏春䆎ԗ㈪ᔠᔳ⨯䑮溧ㄮ尣塘堹₧慻䄓䌠੸ಠఠ挗嘌暢憊琽塟偒ý粰䃨Ƕߔ̘ᜪ㯮瀠搠弣簪㰣堨F䃨:ӐؤʁчᏮႿ罜ƞဩ⓬偣恰⃌恤䠘㤥瞁䰷綁䣣㠦砆㘽䑗Hᄛ惚ῡ㳕໤࿰ᘷ⍠㡼朠磫㘡㨮珜ऋ⇳὆繘২㠧Ữ២䝛娮ᴆ⻡ḱýᄞൌᲜ焥狴ව㽠桿朧ᨭ紗称ை᝖䅰嵹䉄E橫䷀Ɨ檡ࡠ䀨纟ሬ㏺ិ⇠ȻÂ睃߉四叮嘏䶥春㴈䤆௨ូၗᷡŐࣂ搠ࠇ䚘ᩀ⢠ᆚ㌈恵樫៝儌屁忸碱煁罋ᣯᢍ焧䀬ക磯䮨ᚱ䆨ę㲬繉棁䡷ハ㙍`䄤䴕㨟揚朹佫᳖㽌盹笠ẇ汑㖽䠡᚜洕姩∮朥亠⋆㧪籀᭰ᎇཡ⥿⩠嚘⬓樣ற杒țᶠм磉朿㟰᧮朌出亟ᴂ案ₛ箾⹁౲㵳㔵祋揨᳁䵼㹛禗 ᗻ䲱埾ゔ泿ݞʞ揨ᡷㅯ硭旼⶚甊T⮺簍佌Ņިಈী⯡嗯濢Ⱖ␧儝♌ோ怦惱拥㱬第ᥓ煷⋯呾㍚喞Թ硁呙௝䅰ŉῼ稕竔㙷拯⍾⫟斛䴇׭硌õ⽊䈝㨑ౠᝃ具䓏╿䖣᚝܀嘁呤㝅⾫ᶵ㲌緖画硈目᣽櫙㲝洁嗳⮶垿ຸ䲕㣴Ζ篋凛ࢠ絿摟⏗ஈ㗸巭埫⿖岣㽆祕穈೷哗泽婜玟ᬎഖ⡀ᤚໃḥ㤒ٍ涣䟀ӯ煿द㶔䬂ᨈᯔ坅ਔ潶㡪疭晨੷わᖼ㇙嚘圔嗣㎪堘溊崳㦴緲ᆫ徇燎ᓿ唡גس嗤恚㞛昹怕㸔烢寫哗㼇峽ݚ䶗朑׈寖惫㟍礞㲬૕眃匧०橀໡䊣嬎ᨔ呙㞯⽕峝㺪窍絋竗ⳏۿ㇙⎞笌淦宥㝨濑弻㯦箽絋海எ⻁ⷜ㖓㜃燽寤㯴源Ὓ㱄㬍榻媛䇏糏⏝ޝଇ渒㑾㟙睿ທ㶮粵緽榨焎ʌ緿ៗ瞌H箰㝡砎快㨦笕杻櫗炏秾៝斒圍กᯕ睹渠䌷㹾痝潻纇抎涍⯙瞙✈糳寶❽⽼㍗㲆畔慣䙛ӗ叽Ⴆ瞓⼗淿㰕ގ㊠惯㸶稲ሠ⌨兮ᇼౚᑐȖ8丙睩渫嶋㵮穽浻晷䲎⧼▻斒弈縆㯢瞛濪岷㷶繽硝䥗ԗ㶿⯘ປ⼒㨕篋睝⻹࿿㱳さ枮歗ᘴ恞১ᾗ真巻䲦ྋ♀䆯㾌㤽瘑䜯娏燾旛䖕ȝ㷨ᯔ砐ỈṀ篌粣玛䅗㐾ቝේ愐㼆␎ߎ朤Ẹ崰確瑙滛孷Ⰿ㎽ᯜ㔂漁縓ᰋ㰜垘㽋㳀篽玀㿗幫♜௺㣣2ᡅゎ匱件弱弞焃渠Ꭿ壮椛捜ञ䄹ᷲ寗埚湓巨绮磃潛稯ᠾ㣼䷛䄝弓娝⯢ဇ滔㵳㭁睙纻唯ᣖ㑝Ҁ◞爓搞ᷞ❏Ō㳐絫㎳桋屓䍡ރ䋟⶚粜吊涽宛⸮崽㥚烍洋䗷匮坿ლ怮刮瘂㯟࿰ṳ岨管稕炼㶓῏䒢懙嗟ܐฎ篸ཡὒ廼દ羲ᴘ㥈㢎ࣼෘ愑弔␌➰侸ᾑ嶤筎纍漧樗㊏濾㯠㖜࡞ᠲ⟫眮溉峿㣁热溤ᷡᯯᕡ坟播崌䁖珬撛仨²٦ҙ柅ặ堗濡㒤庝安刺㏷枊⽡㽞㷜窂ḓ标橠≿督Ƒ℘؛ࡽᯨ庩ɩ㪢熥椫尷᥏壟總挒䌐◮។ើ眩怩㯢硫沷焷ݠ灠綠紖䲂帉ᯢဇỰ䲗ἅ㕖畭䵯淖䱞㿜翛擇䰛ߛ⃜Ŧ峘稳㢥䚐⣏斏㭾⭟涓0瘑氙㻇⿕˔碱ǚᬋ杯ĩൠ窙嘬ሙ⸈䟁俑晸⼝㹹煓疇羯᳎͞暘䎜濭ᘉ堟垳 ⏏㪱秓癧嫯䢿篼傜ᾜ刞ᏺ䟆࿊Ḣ溛病Ղᢠ旯ᔵ浼力椘㙞珷g佋侺㺅㣼爰ㆷ潨緮㽝ण紒㴌秩〫枦⽡㵜箁ଫ枫䘠桿池↘纜‫稌⠿杨彝澡㷳㈥晰ُॎࡾ䦞嶝ግ尕ឮ濍廉㲹㻢煫撷畏ǿ㵁榛ᆚ丗秘ᑬ᠒仿Ĳ绌碓狻䍷䁑嘢渒䯔尴噋㮣䠍滸浪箞籣搛慯『⊖瞞ྗڌ塃⸑⾊研㎾笑癰爧潯絿Ş傞ԑ瘉Ϯ㮼ယ潍㴷㡱縋楧䇯ᔾ柼亞ຘ∙㯨㟕濵䇣㼜᧱礍畇䯗䗯營伡㴓琭珶珹悿ῳ㺀ؙ粙洷亏⽀秜崠᜞ؘ寮燖ࢅ庫㿾㳍絻槰〇癀⷟㗵⌟␙尝㠍學忀幙㴍畅缫兏䱾䏟箚ᆘḊ䯣䮱漠⳧㱒筣瓫憗斗◿䇞垛ܚᅩ◳␶⏬㾰群䓒瓼癁勨恾 ╝碁䇪ཨ׌㩈無岟䳛䀦吃צ㧗㞼弈㺄燝瑨ྷ戏ſ啙洞֑尾唘宨圲䝶Ῑ禶綀๷䍯╾乾᎟ᶙ㬃⯧⟻圴∏㸊纹綋畻减濏枣䚘稤瘛㏬标澓ὁ䑌籫皋祏䗏㺿቟徝℘⬕簄䟏⿲ῢ㾡䀣粓羗槯䈿⾾嫞┛刖縞䠘‟丳㴨͚笓玓礷瑟彞ㄜ朝䐛⻎ྫㄘ㻏ḍэ焫擗夿૿烝द列⸀תអ〈徴绖紃粇綯缷⻾๼箝熞䌃㠐俼᠛㺤耑紽穥汯䔷涀呾哙欯⌟ϵ㰚彰ᥗ㺄礖盦篯伨筞䂟ᢚἘ䋽矺㇘㌱໰Ȝ磴爇櫇砗ᗿ䄝兝稟⨁Ⰳ⠅⿡㻵㴜ᯑ㸷毇摿嵿⃂ᾛ洛䰘㏩埑余㸡彚禫炋晇䙷孾妜懟搒䰄堒ᯌ㽻Έ羞緹簛拏䨗䗾ढ़㼜ܓာ㧼䠦彷ḻ廳㺋猻痏猇䑟ᶜ唙✞ᐍ᯿⿣枣㸡㾾㸥羻笓儿篮厜彝䌙␁௭㞺ὓ眶絷ᢃ狗板嫿ɾ♾真挘䌓㟾濖ᾧ㽉㼽籂繫洏絏瞾ጝ⼟⦓㰎䘓ឮ㽼纣Გ約炶房榀႞捼欘ᔛ瀪揿巟㿩䞌㶈䐉э毽礗㮮ኯ␛䞝爟⠬ῥ⽭Ṛ绊紫粯泘ᛏ溿㹟⌟ⴛ఍ผ》៘纶㹚篫禯榿窗೟ჿ涛搑《㐚柷⽄羪綞秹紳搗爗瞟Оᢠ欚`᾵૏兡ὡ秙繣浇䏯㛞⌝᎚嵮᠒砝ℬῲ耞㼭稥犙悯拟᡿䬜䤝᜚堂䠌濤⾟佶繑窍睧疯箏摎Ნঙ渙䀗尞濞ᾖ绖縩緗筫紏揟؞栎穝㢭̆㯼矽悢‰ᵗǘǗÐ ʦ嵠ˋᲑ浀ʬ糊紨㴧精紬㳻嶈㱬㷀ė㱔㱌㱣粪㵅㳰ͯ㵢↞↞∍Ľš絼㱤琨ʨΕಂ己精崫綩粍㲗嶻紪粝㵟㸒縄㴹緪縖㷛組籹㸝㲠絀紨ⷎ㴻尥粴琬㷈㷽峙㴰䷨Ϊ洣ᵐМ巐ΙᓄΨˣ᱓ᵁ℀Ï䅊㵨ȣ屴̯汀㷈ϻ糲累屿㸔ɻ糛籂㲰㳪糽㶝㸎緊籐ɏ峟­淙Ì粝糸沃ᵴϴ˼マ縙㰥ᶙᕼʔɀ增㱨ƴ处䂜絏㶝渔〢̌ᴞ綔Г籑粩粿㴬Ȱ㸉緕巋緱尸͝㲟㱘Ͳ̂㷌˹紛籙糹㴌ˀ緎㶢⇉嵥ç絰崘巉巍糧絥Ĥ巎㷸⃫䆳⇉崍㱘⁘巎㴹㸅ȋᲟ㷉峾㷎㵼ɻ㷉嵼ɀª䂺͢′䄝ȅ&˦̀FΦα׉左Ѕh尽緎㵝Ɩ䇉巘Ʀͦȹ䳖˧粴䷖˔℆ȮΩȔ紀Śͦ崙綎㰼ˇ綥綾㵥綳㷿続緸䁓㵿ᢅ絷給紨糗糿ᱵ糞́㳋㱕縆粯簭籯糱㵠嶯緯籖籭緖緘紏絍絮粿粍粉㴩憶ϧ㱅紎粮㵹㴬䇹㲼ɸ渙ⱂʢ͹⁞紣綌Ϟ粼緢͐索˂ɀ姘Ó沰䁨Ʌ㶙ᒉɝ洉ʅ峂綂ΈЂʄ㲬͸͢㱲̉綬Ɍͻ縟㴝㷍岣縘̓㷉᷎㶅糧絝䈘䷉嵋àȄ⃞巉崸峧籱͜䂚ʕᵎɇ紗䴼ξ緤ʌ紟ᢹͿᵞ紛糜І淊㦭ͬ⃶䵼εᱚⅢ͇帔ㆍ̊ᱵᵹ̔ʙʷ崙ͩ糲˿㶉緽㰥ɒ͌ΥʒΘ˥Ʉ沤Ɉ㴕ʰ˗㱰ɼɴ̍ͭɩϭ͒ᱤ疽̽ᶢ岘⁠᰽̬ᷘ⃀`ᴊ㸜綁索粇籢糺㳢粓籂粕㲂ʈʀ㲫籞币岑縄ⰻ籶㲬簽1᷷ᵔ〸⃱ղ縋ɋ᱓帆㸋緫絻̩紸̝˻籝˚ϸʣ˘̀ͣɩə紾縘ʑç糭ඕ෉峝⇎㴅͢‡巎㴿᱖ˤ㇎㵸綪Ȱ帊ɐ懪̊ϕ΀紩೚ࡴ䆔ᇸ峺海΃෬ႅ䅫ᵆ㶽籸糤ニ䅫䃦Ʋขſɐ岯͌䲗H䁑ᴀ²䅣Ȗᰥฏϛ䲷沎ʾ㱵㷷ᴇ紾ΗᲷ糐籷縔崐縅籗緦粵緞ʗ緆糵簯絕簶簻㴕糡ΡɁέ綏縀巶粏紀届Џ籿簤紱̮緵˰䍈屽籓ᵁ㶀ɥː嶔䈒愴嶴峥紒䇔帍洖䆨練岊⅗෻h䐞ʍ傑ʿ峾糓Ι㵜̼緜ϊ㤓Έᴁ䶏₿‣粓ʪด䐝糁糈ʋДЛʋ緤㲲ɖ㲥ʝͪ紣Ќ䏒ɑȷɉ帛紨㵝粧粪ω崼嶮˞浰⁌㇎㵭'淉岑ᷖ᷉嶏Ϧ䶦ʃǉ巕ช⇮Ƀᶜ䉏ϺЀ䄚͌y懲䌦ίᶢ䋓㷎㳞㷺ʽ緉嵭G㶜䋪䍢↸䋧紡ί˯ˊ̊䋃㶤ͧÚࢷᲰ䎢糚縇精ȯᵐ䏓㷐䉦綐䋦糸⁆緄䋁㴗糿᷵紆綋㲡Ɉ䎶糈䏠岈䊁Ј䏏紶䋊䍩㳍粧㱮紿縊।糘䌖䇎巡 嶟紜䐘䉣θ嵸崰ˤό縙ⱬ䉃紳ϼ䎳ϐ淊㢎䉡綶汉Ř㲟ෘ㳼政₳糪ജ籉\"緳糷ᴱ縝⅕㳋Ȥ㰾尿㴂ˑ籫籦㷒紻糧̋̈ϲ糩綧ʲ簩絲籬ʪ籸ɽ㴥ͬ͊簤䈣㰾絬⇜䏾䃊˧簯⃡͢㴖ρ㸊ʀ̚Β䍕π䂚ϒ䍢K䉖Ⱥ䈹䱙䎞೏̊ಙ䊼ㆱ⃧粤ʼㄗω屘⃀Äわ̺㡺䈰紎·編嶖䌷糅粚䊐級䋷糱㴐䊦䈨䌘䊿᳦䌞ˈ糆䎈綯紻㵡ʸ緈䋛㶈䌑㷁ϭ絶䈮縁ʮ糭籘䊖䍰簷縐ⅾ崘䏱͹糴㶷ϝ綑˸淞䋙屔䋐ʞ継ᐣ䌟崌㳴↳ŉĈ䅗Ŝ䂬䌅浃䋉䉉ă䏂Ɂ䈫紱䍙ȧ̲άʸ̟㰼䋸͛糑䌇ȩ䌘ͨ㵅κɴ䃵Ϝц䊪䉐Ȕ緶͢‮೜䋧緒∅ȀÐȗ沒䈱㶹䉅˕᳕˩ౌᵌ憨Ԛύ祌ũS᳔納ƶᶊ䎄帊䐇䍊䌙䊢↷䏤ƖΪϷ䏏σ㲴瓃͎䎼ʹ沀³䏃䎃䋽ᱜ˭͔䉍Дㄯ䊇䎳䉯䐞縐Ξ⇾䉄䱠㱅నʞ䐕䓹΋К㲱䈲ʌ䌓䉇ϑ䏆㳂㷐㱫䉼䋝䍥Όϥ˧籪П屴ϓ洇䏤尷䌰⌺䊼ㅖ₱∑䱂⅕Ϙ䃟糜泅䌭䖗䉒㰭Й⳿䉡巬㶣約ɣ䏊㡨⏣䋃綘ȉˏ㷌₅Ĉ⋽Ɍ䋇ˌ䋤㴫䎙͒ЙˇΠ∠⍫䍮䏴㶍屄泪ϗγ9䍢ℋ䍥䏀Ä⍢ⅰ†巍ˤ⊿⃺摳ഖͲ䏉嵘䌚πƮȲ䋕²䌂䍢∕↉ⅥWñⅶέǂ䌮͂͟䈬⌌㸕Ⅿ浇泧縀ᳫ䃺攠㶌⋔↼≐±↹ᴥ䐙絃δ䉹屬㶸⋯䊳ɏ䉳ͅ㴈≞沲㣣峥㶠㱅峼斘䵛ǿ䍬ㅟ䍌䊟䋙Γ䎘␓䉊綌䌘⋝ˌͼ䉀⎤⍔䱃㳧続ω崼惭᷉岊䏹䌷䍙䌷䐜␕ˎ䋸洲⊂⎵尼綣䋩ɡ䷂⍪㵢ⅯⅯû₿䉱䱿䍿บ⋀Ħ⍢崘㶳緡䈷峁䋝ϙɽ㷒⍘ˬ̼䊇μ䐑䌤⌲㱋䈧䍎糐≰ǰ⍺˧糝I᷊∹Ⅴ届⍀Ê⍩᳆䏎㸉í෴ϊ≰Ǫ⊺䊰(≜岨⋸淦⍆⏰Ў䋢⌾䏢Њ䲞⌐ʼㅼϘƢ″䌢屴ϡ⏳䌆≙̶̝⊠⎶⋒ɑ䎑䍠⍖〉⊤≨㱪⎞ಀ⊼ぉ䍡≄␙䊏ḋ䋵Τ崛䏉䍮⌺䌺⏃ɾ籄Ј㷁⊶ౚ≈⋚≺⃡⌌履屴ɤ䐙䱔ȹϊ㥼ϙ⎏㱟䏽ˋ緘⏝Ͷ⊉縒⌠⎻糱⎸Ȥ⍑〈䈺嵻䋀⎪ϩ䊗෹䍊Ι䍕␙䏴⍉䌭ƕ⃮≎⌆ᶠ尰⏀⋙䎀慌≝f˷ͮД⊼⎏|∺淼∠䂰䃜␖ν⋶Ϫʞ泠ƚᷘȁ↪ϝ⎝␝⋗䍾⌰䏇紅䉰䈵䉽䋚䉾Ϡþ˵䉞͗緫㱦䏻ƨ䐗紴䌯粭䎡ɭ䌸糯籍䌶䍭糘粍䎘絸䍛㶿粱Ѝ統ͽ䏎綘䎎粛粵≸巙縒愿͘巄巘䉸紊Ƚ䌖䅲䋨䎕緤局嶄岶䊩Ȅ帄絤䉦ऋ⏎絔巤䐊࢔峋䲓㲩వ綬屬綼峬糌岌岚⤌帘屷∷⁼嶖ൌ粺␗䌰䰥⎿䀴綧䆹⏆帄Й⋙⍯⌿䲍ʏ⌘丈⋢ό⁯⌿≸≓䏹˓䈱⍒⊶␘≅∹綫䌅⋠⋄綒̀⊖∤Ђ䊏䃧絢䉰≷䏕⏙䌊≷䌰挛⍶ͦ懪΂䋧粮Ϫʇ㲕ΏȢ⎬㴃γȅĀ䃿≢⌞⍚⋔䊽ȿ⏬䳶䵱Რ㴃絞䍲氱ᴩ愇履␆⋥⌱⏧˅⍘≛籠⊠扑⏠⋑⍔㷠拊䂹䌆ḋ∔丅οðQᴖЖ䋴␎䇺⳧簮౯涴找␙䈻䷎㴶Έ䃧緔搄拔抆ЅƘÉ⏦䵷䏊ώ㷯䂡緜⎰嶮̸屛䊑油↮ϗḌ捭ļ拪⎇[䎸揼拽⎩䍐揍≌掍⋢崭⍍⌻㵭⍯ΰ拷縊ʉ䎜䉩≖ˠl拔ℂ䅐揌⎀⎲䏉∼А扥涝緔⌎䊙帞⎽淌℈拶䷷Ʀ⊇䵜絿౪揆⌏㳸搁∶⊟⊱⌟⍱⊼䌑䉹籠拼䏑⎊ᷳͽɵʺᱪ䋰X↭ȅĔ䶮͜⋻䉯沼掇ü䁫೅Ќ⋻渚捔挹䊼⊩⋃緀¶ϩ⊷䎰捭糅ɍ᰼㲡糚ᵂ䋑㴺δ拼䈕䁕̄⋥䊴䲻䍬搀換≣⊉⌗䌝䎦峒䄣䏯䉈捏䏌⅊抈≅䄃䈽ᴦ捪排淪拼旧᳝䅯礍⏿⌁⋟⌊挟䋒⌺排⎅∫䎠折ʪ≚揊೺斂Ḓᅗɳ೮ɚ籨ህϐÍ礒⅄挚⋀搗ϵ⍉䏀ͅ䇩䋑揌捐⌚⋶ഌ波抰⋭⊎拉䍩␉䎛䍊䐂挖ʑ泶揙捭¶΂捊䊐掯ɐ捶М挎扒振⌾挰䶡扳෉䃡拿渒㵩͈揌ↅ掞挍≀夃䉢䆼㴂⌡扤瓕掲⊋䂊捁托搊拘拥⍇ʑ䎺揱⍺抱护扩䍦ᶉ捗涚拎⅖؍⌱ᳰƤĭⷐĤ⇎㶌Ƕ搑≜䁴熮⊩捬拌憮Б㶮ʊ␑ᱜ拕捉⍆ʣ揜搌挖НƳ拂挌ᵅ䌹䏝押批䌩≙捰≜振䋟ᲂ扆ʫ搓扏渀ᱛ䐉ƫ掗˰揎㱀䋱捆ശ᰺˺Ɋ⊯䎹扗Ͳ掽⌕沬掜⋎Ε͒拜巆沣揂峨⎵揾扺‭扡≜⌳Ჿ⌽ɿ⎇握护㷸拽㵘捂㶱⊘⋍揶≺戻⍠揼䉝綇扵⎜䐔揉屨Ĥ䆮ʒ䈙ↄ揺Έ䃿_ᵓ换⁭ŝ涚᳭Ġ屵ˋƓĥ接䍿捣掖⋵ʖ䐊˟挲掎≅掕̰䏺粰簾ʃ⏰䎵䈦糐䌡㲳␐䎞ʞɳ≓∭䋕紈經␕縆䈫⏭粫⏛㴈䎍䈿粐巊Ϋ⊽䋿緀ᏻȄ揫㱉排ᶗ拴㷇尦↝䉴䍴洸᎒戯㳾揢⊜·抔浲☈拘㵦⏟崘ዡ浳紁粢籓糫ϵ㷓粎嵱緋ɟ⋟䈢㷁䌻έ㶻ɧϭ㲻籭捷掋納㷁尽㵧ɑ䉗搝Θ␁掹縈Ꮁ掤抑⍩䏇ḑᴸ⅃Á嶮␞℠䁏扭怤䈌ዅ˜搗Ϳℽķ⇕Å帟揅㸖挿掵磚慶ɲ押ば#拃終ጧ⎰␊⎂Ꭰክ⏎捛捙䊎扃ͅ掉⍞∯䎤ᎩϨ批≵揔ⶤዣ᲻⋚ᵁ⍸㶪ቸ搘㴞䐅㳳縁籄Ꭱ䏺㵋΄ᎆ⎷掊捒ʭ㰬ᎁ戣ϗ抍括ᐍ掠簸Ꮺጪˌኺ紎㲥糺䉄ቚ䌵䋞㶾К絾Ѐጅ緷紦䋉䍰ጨ䍿涗綞̋䌛⏓⊆䍯緡ΐ዁ȸ䉶䍫⍋∱̽䐍䍘䍈ዟˍ㲈帋⏘ɝ紦ሴ嶏⌴緖ⅇ≽緇⊝䆃⅄䊦縔崷≗粇儧揗㵸ጦኒጒ捘ሡ≿⌦ጒᶜ掙∸≺ℾ緁粫ʊᏤኡ䋓紼嶓糱絸⍥⌭㶴ቚᏘ搟⎘挺掍扙紵⌊綜抯揲挀締፫͆ፎኵ䊆Ꮇ続䈰ሦ䍞ɶን䍨紕䍖ጡϖ኶綖Ꮽ䏶絍䎱䈐ጸ䎩㴛㳫⍮የᏮᎽ䊚緥䃽䍽緳ŝ䋺換䶷˧⎾Ꮃ㲇⍞ቅ泄䏗粄䎇Ɲ揨緦䎆縞ዅ扸ጰ丁የ捡ጒቇ挰ľ絕折ƃ簤ᐂ␕挍ቤጱዤ፫ЊቋʄᏕ㶺ፁ䍺ᏑᏅ⏷捚ᎬᏍ搘抩᎛紷ˋ岠ϝǩቦፇ紃㱃⎰䊉Ꮕፅ縉ት䏞ኹጶቹᐕዹ᏶፹ፙጭ䏕粖፭䐓␙ጫ⏍䎖粨ዥሽ䉅ዖ䉎Ꮃቄ巴紨⸐峈ኌ掏ᱛ㰵ግ拃ቻ⊑恘屽⃘屻ኮ扗㱒Ꮊ⍴泛ቡቘፍዘᏊ㣛Ꮄʨ扟ᵅ䅴抁Ꮏ⋹≴Їᎏ⇼΅㸞䎫̡䉺㵱፡䊺፲⋸⏲≶㲘挌䌑䌁扣ሱ戤挵ጚᏥˬ捷䈥䍰拎技緗䎺䈡ᎃ͸፷ᎀ䄷Ꮽቇፏ⍈⋈指Ꮯሷඟ涃ℴ⍪ቤ疑愴⌫˗኱ᏽ጗ቱ緝ጯዑጦ㲑᎒⌬ፍ抠≬ቶ⏏ግ扩Ꮭ䋩ቄ汚⁔⋧緫扠Ĵℝ抑淼掿䃧粢ԃ浠ᎏˉፃ⊳ቇ㴉Ꮪ䌀ጹሶቕ䊶Ꭶ䏕፦䉖፨䋙ጫኙᎫ጖፫ጐᏫጨᎮ᏶䉋⏨ሽ綉ᎅ፾Ꮹ涚ᎵᏚ࣯≚䏵ጇ⋕፶ኣƄ䌕ኆ紴䊭Ꭷኯ≸⣀剹ΟᎄП፹⌰ì功浩᳧ቀ匰始掽ሱᎀ勽ፃ≝ᏄᏱጄቁ揟䏓䏭㵯ፑ䐘扏Ꮪ፣᎚ᐐ叛䳛ᐘ˧ቊ⊟Ɵ搕ኅК惮接䉝⎨%ȍ⋲勪⎓挟扌扗ě掐揅䊸匳ዥ糆ቐ䉘卵䉓Ꮨ勓ፆ粨䉙ጤ别ፐፈ䋭䊐Ꮴ刮Ꮆ䉫⍥ቮᏋᎧ㵅ቈᐋ᎝ƽᏫ㶖經Ā䇷給剛ᐒνᏵŻ⎕汼勐奦劧ሾ扭ቸ⦼厠ϸፌ卣縔ㅶ千絽⃠̇挬᱀͉捼及ᏼ厰䍜勱ዡ䎰剷捰刣᎝̑ኺ换勏ዣኌΪ␍峩䎉䌖剌掆ጶ截䈠ቫ捉⊶拨卼ᐂ匀䄒↥簪䊠ኵ䎞变±⇂捹䉥㲱⅁勅㶴壤捡⍒䋹䐑᷒叠Œ䍂挦͒䏶ᎯȥQᶽ⌝©区汖Ѕƅ揅峊͉劜䆀ƿᎲ緲吗̍ᐅƄ⌣掠ɱ叩䉹卯Ų䄎≜䅶浑拈䲼≎λ䏴拔€≽ǩ䍶緉屭B䍙戲掤卙吗θ続ᵒ厵匶糒䐛䌵劙厽␀ș戣‪吐⊪動⃀ƂƜǚ₶മ卨ǆ區፠ơ㳍卙緍祝渚᲻᎖區̽卟扽勍厏ᶈጐ↴粈ዠȿᶯ籓㵳ፔ崵䋓㱊及即⏼屙᷅扸⧝叧ቖ勏␔㇝单捶紼制涯絗ቮ剫ɜ到区ኰ厭挜労ᎎ刪粣዗挠抾叢叫䍌Ꮓ挌㱭⎊␂Ꭷ␊̴⋢䊲吒匐⊗䎭剆ቪ厉Ꮖᏸ匆ፘ厓㶹Ꮃ⏓ተᏓᐓቐᎭ䊺剫ክ糫ጮቚ剸䋚卨ኚ压ዅ፳㲃厨ᴢ⏆涯籏⍖双⁑㱞洝␘቞䌤ፀ厯剽ዼ厓勮吓勝ጓ縄ዲ␜发縑ዯᏱ≢卋卬ጎᏣ፾匜摦吂剉Ą捻Ꮅ单᎜䍻吟巍礲勳䎒厙吞右搃抇㱆捱厖⍆ʁ⁺䇎㳽೵匦ο¹剪䊊䲣⎮˲ዠᐃᎎΪ勀ᐚ君匃≃右ዘ剡㵧劊勶Ᏻ∭ፓ⋖Ꭴ君⎙ቺ匇剄刷剋Ꮔ名䉷卖䍿縄吚匟勦匑巗0㈧᎛ኇ泉洟絗匿巗勑汏匳叨⋌吒ኌ剏努ሽ稕Ḙ䱓吙⎇ĝǔ㍏劓劗ፓ緫˜华劫匴ቲϺᏰ叫勐协፟吇Ϭᎊ糴㴠䅝¦ዕ匑⏛ᱟ握卂䊟搟拿糹掀㉣⏢ፐ籬ȁ嶂&挭勛厨㏦ᎍ參⏨㋪匧千厧卓ገ㍳⎕䈤厸㊤区历䎺卛⍺匈䊥ኮፚ劄司䎚劤㉗厚ዼ㏑έሴ㎯␔㌬㎴㏧拇ኽ̺㊫硥帔㌥‱㶔㋺㈽秚㊬㈡䎊ቱዬ㉎刯ፌ㏎኿劌㐟䐎叿匘拋募剾剱揔㵵⎞匢㊞厢㌫浏Ȃ匨㌐挊㈨抡ᐚ㉉U紗厳剁ኮ㋇䁀夗渍፯匽ዟ沆㇓劦㎱᎗፦㐗ጫ卑Ꮞ吒巆㊁掆㋚቟劐厾北捆屙粊㉜㋐pi劇ĻᷭදΉ₍ᱩ卹‹卡卟拜㎀懙丂勥取䏶㍉䍁利券匪厂㉀ᐎͰ䌛劲㐃␆፲㋊史㌘勳⌊叒㈺叇匒㎇勸糺勭粘㍪㌘㉖䋋ጋዊ㌶㌨㵡㌶匨≧ጰ䷎㏶剴㐗剺Ⅵ㊔氼拗o县䌎㐉沅㎻⎮劾㐀卾㌰吏厜勌㋺ደ劆㉍捫劫䐆㌼㋫䌒ʩ䊤䏥΋䳊͍㍊䍮⃊΍㊃抰㋕䈡匤̜⏎̩㏉᎛匲㎀Ꮂ㏈㍉㎈㊰፹Ꮷ刬台Ꮸ䉤匓⋤単㍹㎫⏹㊷勪㋮ዷ匚卸匴劎ዽ紙㈨叭㉵ዃ⍳㱄䍕ዧ勈崔叠ȴ䉇↮ᇿዒ㳸洕勼掺㈾䈪揔ⲵ㏤㶟涘⇦搖剩活㊸崦㏗Ꭶ㉾㋄ዦ㏾㈿劯዆㎕㊞㐕㌢叐剱⌡㏺掝岷̨卌ᏘǍ㈹䴇㎞ญ㈹䲷㋯㇬⏱㏼捦劢㊑㍱㌑㉉ጸ叽㎸卝㍸剈㎆Ꮹ㊧劐䋲㈣㌓㈸㌉㉣㏆䋣㏐ሪ㍃㊪㍄劸䎘㋖䐘㏙㏷劽糵䗽䎎ኼ㌤䉎㵓㉔剞ዔ叏㎔厕ጫ㋰በ࡫㐖㋒扺⍻㌸㲣䍇Ꮱ፬䴰狶䰨ɭʷᐇ扺⅐珀匾㉛㎾㍬㏛㋾㍕㉺ፔ኎匢剐刭㈠抭㈡㏋勣͌፱㈦法占綄縚ᴦˣĔ泧綞 ≿፣⏾⎃厶卒㤐珬勧揋㊪൤猌劼を䃝\\䅒½Ŷ涚㏌ↄ猃䈴牊㲀厬㍛㎨犱粛㋨玝ቈ狞㌧㎟⎞㎣ጾ厭㋖⊋却璥㶊䎿䅁㎳}秪́㍚᷀⌱㍐搜㏎㶅拍碴䲻ḑ㐐⍫㍾絴浴琄猴珴䍾扰犋㌰Ƣ狀Ǵ猡䃎㊌Ƥ嶴獅㈲珻㌀匓叵㈫吔獓䎫双㎬爺捬牋匈狧㈸狠抇㋅勉氵糅̂厽㉖㐐τ₲洜犗䈢琉⎿汲狋㐒抪ฝ拶䷲Ჲ猰ǲᵔ獵㏲牨牕㉑ጛ㉰劬犈玲Χ㉿匒⏆玐厩ዌ猜断Õ匀惗㎩⊗㌁叴⡅↱↮έǧᳬƕ␎报㉬叙ᵬ᷺狡ፂ猔᱀壅㶻㈳籥㵲獮刱綏叜劝Ꮢ珕㐝ወ猌㊅∼㐈狳㎼㊦ጃ䲁⃨卹挺狿ጀ犧捴沎珮牂犪ಎ玢巛禖䆚猌ኡ簾珏劾牒猏卦狕㍆㉫卞爪琌㏬玞爠珖⊇㉷㏤-⌊೩猝I犮牞⎥㉸⦱珝嶰獴㋍ጹ狶䷞䎡᎚牙珮䉵㌨狵㎦獒狑珨犒犕㍆獿厢匞㊪狖㷧㐞牜䈦Ꮾ䊃ዯ䵩扫浖㐙䍖牜⎶戵䉽㐛搗㍺䊩㐅䉰糝㍣劝㏅ɏ㋉㋏㐈㐘匓ᐊ勇劓⊇剃㉹㉿㏘㋄剙㉟㋙㋚劙㊟㎳㏦∟㈤䎵⎸ᐊ㉶勾䎡ቌ句㋮㉺⇙玻⍾䈴⊤䏐猬ᴿ⃭ረ狲犏剑牾狎匝ፈ犆珈牧㊞玪猞猚ጅ犵Ꮗ㋾双ᐑ⋩揶犊琟嵕獑㎖㈩㌕牝㋨㎯㋩㋈㍭琚䍏㊽㌣㎊勒㌏㏙ዸ㍤匙Ꮏ㋍䎽狿㍽牨ᏽ猄友⍓ᇝ牝䉴勩ሣ爮㊾汉í፮㈠卖沷玜所夭禎獿೗犅尲䄢䷪洐ၬð‥丁氯䳪狙䂻淽×珧ు䄶栯ൿ䱝®ࡓ䷡猡ቒ䶗獷牺⃗狎㊹ණ෗狼摿䴟犅嵃BᏭ䈗狠į犹↯犿䲂䁀䋀䊂氥ഠੌ䳯狉䱄沞䴩禺猭ɋᴯു䵺㉴玟狯礁䲅ǻᲹ涚玨ୋ᳕沣洀઀ǀ䌙඀䉨੫Š୥䲼ⵉ䷲㴉牮玴䀸௣猰Ǩੀ5洁䲰䃶匃犪തથ⍬だଯ䅤⁉䰲⃸ત猣猹䅤ஐ୰猰Ĵੀ奠Ƥ੅෴஌Ɒ௉䲑碐ᴧᵙ㴀屒䳔ௌ占@壔⁔୿ൌ୔牲䈙⃊₲䁛͂ᴯ䇂䂭沵ⱏ犄沐ᱹ䳏獠Ô↏球瘎痿留㕹瓜呱ⵔ偺愈ⱦ洮؏⃲淩෠尪痹Ⱜ斺狓ᰶ䲌ௌ勔⁌ୌச牴⦮匌ઁ⇐ļ੷㳭ȅⵤõ嶇X∂ĳ᳻Ⅿ牉䰧೎㵜઎淜ௌᶜଜਥᧅ䵈ෆ疰瘇敢୺ⷢ୿慂ੂ淂௕憂୻偩ᔖᤄ㊬㷉ᑲਤ䲒ୟ狔䱀堠i耒⊔䬫㤫ዡ礪嚌个␍⩭Á攪瀡ᔪ旡㾡擭毴唬⭒㊌䞢偭៭㨰䬫縪₅ᫀఔʀ簌㱁㦡㐽ㆄ妤㑁᧐ପ穩ܥ⁍呌咄ጬ焼挫侹琒匪ⶼ୭⬪猪䬪ၸ ˫֨Ⳑ䖋ؖԥՐ{ץ՛׸ԧ׵׊♚Ն眇սႱ♷ؙა䔻伐㙀䗟㳳׀ℨ䖓א䗲䙒䛝㦨ê䙡盒熠ၦˎֶঀ䃢⻱♺့ׁ刑Ⴉჭ㦙ၒÆ渢♬䕪ֱ㤲䘔䔬䗚熀续䘲䕒滌䖈僊⛊㩼䕜䗭愤䔠暎׌ע䗽暂䗀Ⅼ䗪䛶⥦䖋⚈盝㨆䖂㛊㫾‴乇晑熙Ⴓጟ䇬⚧ŭၮ䖜¢癚䕒׭Ո惮倢䳖䔶䙂⡶䚂⠱䙙砶籱䚿࣎䂁䁦昨ᚗ㤏ࣖ䗮椦粎䛷僭ペ̒òᚩ਱Nڞ⃭瓚䂄怭硦䁖粆䀲☲ĕ暽ᙍ曑T䃪᛼ᛕ〾Ẑ⁣⹔橹䕑䛧梁䛳椀ၮ㪙䔰㢥䕼晅䗑⚅䕾এ債䗵䖼ᛕ䕨⁄,燔笈䋭䗤倳רǊ焵⸹♶䗼ն䔳昻☬ㆇ榨ⴃ望♓ᇳ溡䂳慴♃倾⃵䛩Å亓☥䄇‼䕨ֆ·䖮ᛊ㫣䃩偣㜄惩倦՞䗻䕊㼄䗭㦛䗻㘹✏䗼؏䘞Ĩ扶֎㌜䉒滊㨬储䌟♤䘊ᓮ䗀♭ՌՒ׭㥈P癔⤢⛀▓՚䊐朌\"Ý㧸◶䖞㈰▾籰☀♐┾䖤䗾ը╈░盀↘◼֘☞șࣝ㥢䡲亊䚺åၿ☲໨Ẑ▓ຟဳÇ⃄▾⃺䖛樯䈂™䱫皿惺瓜◺ڽԶ穯᩼⩁׮嫧嫖܄⣟ռɢ䢦粆簽䁹′Đğႏ恟瘵䛏祜㬇怫⛬◼׬╟禡䀠᧠╂㨪䆒幌▛ႌ┼▖ᣮ䗇₦ֳ㙰è怹⚖◶▓՞╛⦠禠⻝㦡◵眜ẇ稌┲㘡䖵晷ა◤䕞䁁○С䕮㒍䗑Ӂ䕁夁䗿僭ぱ䖇䄐ᛋ泫夑䘙䄜僴怲é䕯㢉䔲ね䗹䖽䕋ₗ㡝䔧悝䔸#䗏怲ã䕕䗑䔳䖭䕞婓䘜竉▽࠽䕇㊠჎媸क◥䗅䘅䕣䗉晵䔽╽┭䖲癌⪝☍曭㤷恾◼璩◼֩▫Ԯ⚒䖺ǜ䨫׎♓ᆤ溙յ၅Ց⃗䈟䁜ເ§▓ᑟ曲╬ጌ嫽פ檁֍〱֕䀲qԶ籑Զ伅⻃ֹ҄惀晰׼墳偭Т☰䗶⧗▋⚧◛┻䔪姵᱐斦ᡡ癇☋և╛曅ַ╞䕰旗Խ֯╓㩉ቝ׫塁礏□䂿▣׿◣ן▭伟◲⒠昇䗠斻墳僂✀斲䕥ڨ斋⛰䗐攮䦚爐䕧▅و敨䗃䀼䖸既☙ჸ斍ճ㪘敽Ԥ敏◝֏☝Կ╿◷偟▰仴攴䘠斱㼔敻䃍䂬斢♦㸹♔䗶⦼敭Ґ暼敼旗ᥜ旜䪆敨昜Ḣ攻؇┮ŷ╃䜎䄂昁㌍ؗᩒ◴٦䈫狏╆灄斏偪斃ᡃ؊旔斺旾⛺敀方⚀旴䗌攲䛶斋☠&懈桥懈ԅ㡥幪┅ᔅ㔅彞َ䃆㸖忖殉䰥刮㈠䴅唅夅埦包㔅ࡌ窠㌠㌠᳖綰䙑䑌ᬅ㬅爰壆␠印㙖朅㔮歉⼅欅⹦㲦܅䷥幪书≠ᇆ搠ੀ䑆ህಮ攥ህ㼅撠悑䅀⠠句ȅ䈰䮅檼书稅ὀ䘅昅牉㜅爅伅咠丅䷠清漅㔹ฅ؅ཀ句㨅目ఠ昅౦䈅碅紸ฅᰅḅ㈅怠ਅᘴ栅䫮尅吅⭩々愠Ⰵ㢆ฅ䷐㰅䷆ࠅ㘅⠅䐅ဵ刅㸅砅Ѕ撠栵樅䣙怵⣨䀵傰怵擦墮䰅笅嘅祥✅⠵䰵哦堅堵စ䲼వ睦∵怅㰥ᚰ爵㦑氵欅᳦ᰵ䜅戅䘵圅⛅㝠༅啖æ⨵ᨅ䘵ࡌ祠沠໠㺰ఠ礰੉簅尵緅檼ĵℵ愠儵ᠵ瘵㵠刵㿬椵⎐夵԰ḵ䣙ᔵ愵㤵縵⌠纰࿬䪱㠠㤵ᘅ昵⤵㴵砠̵⮱⌵电㘵⨰縅啖祠猵㠠䬵⩆挵㡦玮埦䜵紵䨖⬵ᴵ㢆⼵砠挵焵匵紸µ欵੉帅Ե笵䑆サ㜵䛦樵䐠墵电ࡌ䫥☵∅檼咵嬵㝠彆䑆䲵眵ॹ䐠咵ᒵ㒵䠅欰䒠礵㬵Ჵᘴ犵␵⊦犵ࡌ໅ኵ࠵欰䚵ⲵޅ啖嚵粵渥䚵ڵ⚵㰵幪碠વ㝠๥䑆䆵媵०䆵ࡌᓀ୥〵व㹱紸榵↵眅㹀㙖䖵熵埦䖵ࡌᤠ㖵悵璵䚤㖵䢵㬵丵䑆涵湀വ⊦厵啰ヮ㐠㺵䤵❡᮵㚵⢀祠㍀⪠癅㨠⪠䴠愰抰䘠抰梀揱޵⺵㦥樎㗆㢠Ⴎ墠䕠ギጵ㶵欰偵䒠灵䡵䎵㿬缅ဠ⌠≠⚠≠ ᅂₔ猻⁑䪰䁂⁍ὂ⁬䁂†Iᅀާᅀஒ䠠Ơᅀħවঠᅀ⥀ᅀ ⊱ၒ倭倢ᕭ╨=‱ဠ:䢰ࢹ䢰੭噭䢰 ୺⌥䊶૞૜狂⣺⫂્㓸巼Ϫ૔勎ोϹ⫑૛利䊠㩙㐸戨䠻㛺䓘◥娸砨䠩䵄+⻹ల䁂擠棣◦样爨䠼ⰰ丸㰦怴㳖ᳳ௽婆栬偐㈾ᵝ⫙ࡄྮド⫘練䧣㠲䠷処⠼◷㋕⫑-∮␴᫊映㩌㳋∴䫖砨䠾ီ 㩓戼ⰵာ䓆䫑ᨬ䫄乄4䫒砨䠵ိ坄'‰ᓨ䠤怿ഷီ栢ዃ૊ᠲ⫓Ꭶ᫊䠬ᫀ㩞ዙ⃅嫎᫜᫝佄᫂㻠砥⫙勂὏嫄ё᫐嫖砻⊩ロ᫘䃒㫈䠳᫗ᑄ;᫖䨹ళ戩ヨ嫜效嫀০栴嫙ሱ囼嫐ᓳ㠢ᐪ嫒ヴ癎䫎嫟㠴竆
... [47176 more characters cut, run the example to see the whole response]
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
{"type":"response-file-analysis","format":"json","id":"1","results":{"parse":{"files":[{"parsed":"[1,1,1,6,7,0,\"expr\",false,\"x <- 1\"],[1,1,1,1,1,3,\"SYMBOL\",true,\"x\"],[1,1,1,1,3,7,\"expr\",false,\"x\"],[1,3,1,4,2,7,\"LEFT_ASSIGN\",true,\"<-\"],[1,6,1,6,4,5,\"NUM_CONST\",true,\"1\"],[1,6,1,6,5,7,\"expr\",false,\"1\"],[2,1,2,5,16,0,\"expr\",false,\"x + 1\"],[2,1,2,1,10,12,\"SYMBOL\",true,\"x\"],[2,1,2,1,12,16,\"expr\",false,\"x\"],[2,3,2,3,11,16,\"'+'\",true,\"+\"],[2,5,2,5,13,14,\"NUM_CONST\",true,\"1\"],[2,5,2,5,14,16,\"expr\",false,\"1\"]","filePath":"/tmp/tmp-1413368-RtFtNd2Tesfr-.R"}],".meta":{}},"normalize":{"ast":{"type":"RProject","files":[{"root":{"type":"RExpressionList","children":[{"type":"RBinaryOp","location":[1,3,1,4],"lhs":{"type":"RSymbol","location":[1,1,1,1],"content":"x","lexeme":"x","info":{"fullRange":[1,1,1,1],"adToks":[],"id":0,"parent":2,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-1413368-RtFtNd2Tesfr-.R"}},"rhs":{"location":[1,6,1,6],"lexeme":"1","info":{"fullRange":[1,6,1,6],"adToks":[],"id":1,"parent":2,"role":"bin-r","index":1,"nest":0,"file":"/tmp/tmp-1413368-RtFtNd2Tesfr-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,1,1,6],"adToks":[],"id":2,"parent":6,"nest":0,"file":"/tmp/tmp-1413368-RtFtNd2Tesfr-.R","index":0,"role":"el-c"}},{"type":"RBinaryOp","location":[2,3,2,3],"lhs":{"type":"RSymbol","location":[2,1,2,1],"content":"x","lexeme":"x","info":{"fullRange":[2,1,2,1],"adToks":[],"id":3,"parent":5,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-1413368-RtFtNd2Tesfr-.R"}},"rhs":{"location":[2,5,2,5],"lexeme":"1","info":{"fullRange":[2,5,2,5],"adToks":[],"id":4,"parent":5,"role":"bin-r","index":1,"nest":0,"file":"/tmp/tmp-1413368-RtFtNd2Tesfr-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"operator":"+","lexeme":"+","info":{"fullRange":[2,1,2,5],"adToks":[],"id":5,"parent":6,"nest":0,"file":"/tmp/tmp-1413368-RtFtNd2Tesfr-.R","index":1,"role":"el-c"}}],"info":{"adToks":[],"id":6,"nest":0,"file":"/tmp/tmp-1413368-RtFtNd2Tesfr-.R","role":"root","index":0}},"filePath":"/tmp/tmp-1413368-RtFtNd2Tesfr-.R"}],"info":{"id":7}},".meta":{}},"dataflow":{"unknownReferences":[],"in":[{"nodeId":2,"name":"<-","type":2},{"nodeId":5,"name":"+","type":2}],"out":[{"nodeId":0,"name":"x","type":4,"definedAt":2,"value":[1]}],"environment":{"level":0,"current":{"id":2588,"parent":"<BuiltInEnvironment>","memory":[["x",[{"nodeId":0,"name":"x","type":4,"definedAt":2,"value":[1]}]],["#sink:output",[{"nodeId":5,"name":"#sink:output","type":4,"definedAt":5,"cds":[]}]]],"globalEnv":true}},"graph":{"rootVertices":[1,0,2,3,4,5],"vertexInformation":[[1,{"tag":"value","id":1}],[0,{"tag":"vdef","id":0,"source":[1]}],[2,{"tag":"fcall","id":2,"name":"<-","onlyBuiltin":true,"args":[{"nodeId":0,"type":32},{"nodeId":1,"type":32}],"origin":["builtin:assign"]}],[3,{"tag":"use","id":3}],[4,{"tag":"value","id":4}],[5,{"tag":"fcall","id":5,"name":"+","onlyBuiltin":true,"args":[{"nodeId":3,"type":32},{"nodeId":4,"type":32}],"origin":["builtin:d"]}]],"edgeInformation":[[2,[[1,{"types":65}],[0,{"types":72}],["built-in:<-",{"types":5}],[3,{"types":4096}]]],[1,[[0,{"types":4096}]]],[0,[[2,{"types":4098}],[1,{"types":2}]]],[5,[[3,{"types":65}],[4,{"types":65}],["built-in:+",{"types":5}]]],[3,[[0,{"types":1}],[4,{"types":4096}]]],[4,[[5,{"types":4096}]]]],"_unknownSideEffects":[],"_ambientAccess":[[5,{"reads":["#options","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}]]},"entryPoint":2,"cfgEntry":1,"exitPoints":[{"type":0,"nodeId":5}],"hooks":[],".meta":{}}}}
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
{"type":"response-slice","id":"2","results":{"slice":{"timesHitThreshold":0,"result":[3,0,2,1],"slicedFor":[3,3],"freeNames":[],".meta":{}},"reconstruct":{"code":"x <- 1\nx","files":[{"path":"/tmp/tmp-1413368-RtFtNd2Tesfr-.R","code":"x <- 1\nx"}],"linesWithAutoSelected":0,".meta":{}}}}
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
{"type":"response-file-analysis","format":"json","id":"1","results":{"parse":{"files":[{"parsed":"[1,1,1,15,10,0,\"expr\",false,\"library(ggplot)\"],[1,1,1,7,1,3,\"SYMBOL_FUNCTION_CALL\",true,\"library\"],[1,1,1,7,3,10,\"expr\",false,\"library\"],[1,8,1,8,2,10,\"'('\",true,\"(\"],[1,9,1,14,4,6,\"SYMBOL\",true,\"ggplot\"],[1,9,1,14,6,10,\"expr\",false,\"ggplot\"],[1,15,1,15,5,10,\"')'\",true,\")\"],[2,1,2,14,23,0,\"expr\",false,\"library(dplyr)\"],[2,1,2,7,14,16,\"SYMBOL_FUNCTION_CALL\",true,\"library\"],[2,1,2,7,16,23,\"expr\",false,\"library\"],[2,8,2,8,15,23,\"'('\",true,\"(\"],[2,9,2,13,17,19,\"SYMBOL\",true,\"dplyr\"],[2,9,2,13,19,23,\"expr\",false,\"dplyr\"],[2,14,2,14,18,23,\"')'\",true,\")\"],[3,1,3,14,36,0,\"expr\",false,\"library(readr)\"],[3,1,3,7,27,29,\"SYMBOL_FUNCTION_CALL\",true,\"library\"],[3,1,3,7,29,36,\"expr\",false,\"library\"],[3,8,3,8,28,36,\"'('\",true,\"(\"],[3,9,3,13,30,32,\"SYMBOL\",true,\"readr\"],[3,9,3,13,32,36,\"expr\",false,\"readr\"],[3,14,3,14,31,36,\"')'\",true,\")\"],[5,1,5,25,42,-59,\"COMMENT\",true,\"# read data with read_csv\"],[6,1,6,28,59,0,\"expr\",false,\"data <- read_csv('data.csv')\"],[6,1,6,4,45,47,\"SYMBOL\",true,\"data\"],[6,1,6,4,47,59,\"expr\",false,\"data\"],[6,6,6,7,46,59,\"LEFT_ASSIGN\",true,\"<-\"],[6,9,6,28,57,59,\"expr\",false,\"read_csv('data.csv')\"],[6,9,6,16,48,50,\"SYMBOL_FUNCTION_CALL\",true,\"read_csv\"],[6,9,6,16,50,57,\"expr\",false,\"read_csv\"],[6,17,6,17,49,57,\"'('\",true,\"(\"],[6,18,6,27,51,53,\"STR_CONST\",true,\"'data.csv'\"],[6,18,6,27,53,57,\"expr\",false,\"'data.csv'\"],[6,28,6,28,52,57,\"')'\",true,\")\"],[7,1,7,30,76,0,\"expr\",false,\"data2 <- read_csv('data2.csv')\"],[7,1,7,5,62,64,\"SYMBOL\",true,\"data2\"],[7,1,7,5,64,76,\"expr\",false,\"data2\"],[7,7,7,8,63,76,\"LEFT_ASSIGN\",true,\"<-\"],[7,10,7,30,74,76,\"expr\",false,\"read_csv('data2.csv')\"],[7,10,7,17,65,67,\"SYMBOL_FUNCTION_CALL\",true,\"read_csv\"],[7,10,7,17,67,74,\"expr\",false,\"read_csv\"],[7,18,7,18,66,74,\"'('\",true,\"(\"],[7,19,7,29,68,70,\"STR_CONST\",true,\"'data2.csv'\"],[7,19,7,29,70,74,\"expr\",false,\"'data2.csv'\"],[7,30,7,30,69,74,\"')'\",true,\")\"],[9,1,9,17,98,0,\"expr\",false,\"m <- mean(data$x)\"],[9,1,9,1,81,83,\"SYMBOL\",true,\"m\"],[9,1,9,1,83,98,\"expr\",false,\"m\"],[9,3,9,4,82,98,\"LEFT_ASSIGN\",true,\"<-\"],[9,6,9,17,96,98,\"expr\",false,\"mean(data$x)\"],[9,6,9,9,84,86,\"SYMBOL_FUNCTION_CALL\",true,\"mean\"],[9,6,9,9,86,96,\"expr\",false,\"mean\"],[9,10,9,10,85,96,\"'('\",true,\"(\"],[9,11,9,16,91,96,\"expr\",false,\"data$x\"],[9,11,9,14,87,89,\"SYMBOL\",true,\"data\"],[9,11,9,14,89,91,\"expr\",false,\"data\"],[9,15,9,15,88,91,\"'$'\",true,\"$\"],[9,16,9,16,90,91,\"SYMBOL\",true,\"x\"],[9,17,9,17,92,96,\"')'\",true,\")\"],[10,1,10,8,110,0,\"expr\",false,\"print(m)\"],[10,1,10,5,101,103,\"SYMBOL_FUNCTION_CALL\",true,\"print\"],[10,1,10,5,103,110,\"expr\",false,\"print\"],[10,6,10,6,102,110,\"'('\",true,\"(\"],[10,7,10,7,104,106,\"SYMBOL\",true,\"m\"],[10,7,10,7,106,110,\"expr\",false,\"m\"],[10,8,10,8,105,110,\"')'\",true,\")\"],[12,1,14,20,158,0,\"expr\",false,\"data %>%\\n\\tggplot(aes(x = x, y = y)) +\\n\\tgeom_point()\"],[12,1,13,33,149,158,\"expr\",false,\"data %>%\\n\\tggplot(aes(x = x, y = y))\"],[12,1,12,4,116,118,\"SYMBOL\",true,\"data\"],[12,1,12,4,118,149,\"expr\",false,\"data\"],[12,6,12,8,117,149,\"SPECIAL\",true,\"%>%\"],[13,9,13,33,147,149,\"expr\",false,\"ggplot(aes(x = x, y = y))\"],[13,9,13,14,120,122,\"SYMBOL_FUNCTION_CALL\",true,\"ggplot\"],[13,9,13,14,122,147,\"expr\",false,\"ggplot\"],[13,15,13,15,121,147,\"'('\",true,\"(\"],[13,16,13,32,142,147,\"expr\",false,\"aes(x = x, y = y)\"],[13,16,13,18,123,125,\"SYMBOL_FUNCTION_CALL\",true,\"aes\"],[13,16,13,18,125,142,\"expr\",false,\"aes\"],[13,19,13,19,124,142,\"'('\",true,\"(\"],[13,20,13,20,126,142,\"SYMBOL_SUB\",true,\"x\"],[13,22,13,22,127,142,\"EQ_SUB\",true,\"=\"],[13,24,13,24,128,130,\"SYMBOL\",true,\"x\"],[13,24,13,24,130,142,\"expr\",false,\"x\"],[13,25,13,25,129,142,\"','\",true,\",\"],[13,27,13,27,134,142,\"SYMBOL_SUB\",true,\"y\"],[13,29,13,29,135,142,\"EQ_SUB\",true,\"=\"],[13,31,13,31,136,138,\"SYMBOL\",true,\"y\"],[13,31,13,31,138,142,\"expr\",false,\"y\"],[13,32,13,32,137,142,\"')'\",true,\")\"],[13,33,13,33,143,147,\"')'\",true,\")\"],[13,35,13,35,148,158,\"'+'\",true,\"+\"],[14,9,14,20,156,158,\"expr\",false,\"geom_point()\"],[14,9,14,18,151,153,\"SYMBOL_FUNCTION_CALL\",true,\"geom_point\"],[14,9,14,18,153,156,\"expr\",false,\"geom_point\"],[14,19,14,19,152,156,\"'('\",true,\"(\"],[14,20,14,20,154,156,\"')'\",true,\")\"],[16,1,16,22,184,0,\"expr\",false,\"plot(data2$x, data2$y)\"],[16,1,16,4,163,165,\"SYMBOL_FUNCTION_CALL\",true,\"plot\"],[16,1,16,4,165,184,\"expr\",false,\"plot\"],[16,5,16,5,164,184,\"'('\",true,\"(\"],[16,6,16,12,170,184,\"expr\",false,\"data2$x\"],[16,6,16,10,166,168,\"SYMBOL\",true,\"data2\"],[16,6,16,10,168,170,\"expr\",false,\"data2\"],[16,11,16,11,167,170,\"'$'\",true,\"$\"],[16,12,16,12,169,170,\"SYMBOL\",true,\"x\"],[16,13,16,13,171,184,\"','\",true,\",\"],[16,15,16,21,179,184,\"expr\",false,\"data2$y\"],[16,15,16,19,175,177,\"SYMBOL\",true,\"data2\"],[16,15,16,19,177,179,\"expr\",false,\"data2\"],[16,20,16,20,176,179,\"'$'\",true,\"$\"],[16,21,16,21,178,179,\"SYMBOL\",true,\"y\"],[16,22,16,22,180,184,\"')'\",true,\")\"],[17,1,17,24,209,0,\"expr\",false,\"points(data2$x, data2$y)\"],[17,1,17,6,188,190,\"SYMBOL_FUNCTION_CALL\",true,\"points\"],[17,1,17,6,190,209,\"expr\",false,\"points\"],[17,7,17,7,189,209,\"'('\",true,\"(\"],[17,8,17,14,195,209,\"expr\",false,\"data2$x\"],[17,8,17,12,191,193,\"SYMBOL\",true,\"data2\"],[17,8,17,12,193,195,\"expr\",false,\"data2\"],[17,13,17,13,192,195,\"'$'\",true,\"$\"],[17,14,17,14,194,195,\"SYMBOL\",true,\"x\"],[17,15,17,15,196,209,\"','\",true,\",\"],[17,17,17,23,204,209,\"expr\",false,\"data2$y\"],[17,17,17,21,200,202,\"SYMBOL\",true,\"data2\"],[17,17,17,21,202,204,\"expr\",false,\"data2\"],[17,22,17,22,201,204,\"'$'\",true,\"$\"],[17,23,17,23,203,204,\"SYMBOL\",true,\"y\"],[17,24,17,24,205,209,\"')'\",true,\")\"],[19,1,19,20,235,0,\"expr\",false,\"print(mean(data2$k))\"],[19,1,19,5,215,217,\"SYMBOL_FUNCTION_CALL\",true,\"print\"],[19,1,19,5,217,235,\"expr\",false,\"print\"],[19,6,19,6,216,235,\"'('\",true,\"(\"],[19,7,19,19,230,235,\"expr\",false,\"mean(data2$k)\"],[19,7,19,10,218,220,\"SYMBOL_FUNCTION_CALL\",true,\"mean\"],[19,7,19,10,220,230,\"expr\",false,\"mean\"],[19,11,19,11,219,230,\"'('\",true,\"(\"],[19,12,19,18,225,230,\"expr\",false,\"data2$k\"],[19,12,19,16,221,223,\"SYMBOL\",true,\"data2\"],[19,12,19,16,223,225,\"expr\",false,\"data2\"],[19,17,19,17,222,225,\"'$'\",true,\"$\"],[19,18,19,18,224,225,\"SYMBOL\",true,\"k\"],[19,19,19,19,226,230,\"')'\",true,\")\"],[19,20,19,20,231,235,\"')'\",true,\")\"]","filePath":"/tmp/tmp-1413368-qJszH3jUQxoV-.R"}],".meta":{}},"normalize":{"ast":{"type":"RProject","files":[{"root":{"type":"RExpressionList","children":[{"type":"RFunctionCall","named":true,"location":[1,1,1,7],"lexeme":"library","functionName":{"type":"RSymbol","location":[1,1,1,7],"content":"library","lexeme":"library","info":{"fullRange":[1,1,1,15],"adToks":[],"id":0,"parent":3,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-1413368-qJszH3jUQxoV-.R"}},"arguments":[{"type":"RArgument","location":[1,9,1,14],"lexeme":"ggplot","value":{"type":"RSymbol","location":[1,9,1,14],"content":"ggplot","lexeme":"ggplot","info":{"fullRange":[1,9,1,14],"adToks":[],"id":1,"parent":2,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-1413368-qJszH3jUQxoV-.R"}},"info":{"fullRange":[1,9,1,14],"adToks":[],"id":2,"parent":3,"nest":0,"file":"/tmp/tmp-1413368-qJszH3jUQxoV-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[1,1,1,15],"adToks":[],"id":3,"parent":90,"nest":0,"file":"/tmp/tmp-1413368-qJszH3jUQxoV-.R","index":0,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[2,1,2,7],"lexeme":"library","functionName":{"type":"RSymbol","location":[2,1,2,7],"content":"library","lexeme":"library","info":{"fullRange":[2,1,2,14],"adToks":[],"id":4,"parent":7,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-1413368-qJszH3jUQxoV-.R"}},"arguments":[{"type":"RArgument","location":[2,9,2,13],"lexeme":"dplyr","value":{"type":"RSymbol","location":[2,9,2,13],"content":"dplyr","lexeme":"dplyr","info":{"fullRange":[2,9,2,13],"adToks":[],"id":5,"parent":6,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-1413368-qJszH3jUQxoV-.R"}},"info":{"fullRange":[2,9,2,13],"adToks":[],"id":6,"parent":7,"nest":0,"file":"/tmp/tmp-1413368-qJszH3jUQxoV-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[2,1,2,14],"adToks":[],"id":7,"parent":90,"nest":0,"file":"/tmp/tmp-1413368-qJszH3jUQxoV-.R","index":1,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[3,1,3,7],"lexeme":"library","functionName":{"type":"RSymbol","location":[3,1,3,7],"content":"library","lexeme":"library","info":{"fullRange":[3,1,3,14],"adToks":[],"id":8,"parent":11,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-1413368-qJszH3jUQxoV-.R"}},"arguments":[{"type":"RArgument","location":[3,9,3,13],"lexeme":"readr","value":{"type":"RSymbol","location":[3,9,3,13],"content":"readr","lexeme":"readr","info":{"fullRange":[3,9,3,13],"adToks":[],"id":9,"parent":10,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-1413368-qJszH3jUQxoV-.R"}},"info":{"fullRange":[3,9,3,13],"adToks":[],"id":10,"parent":11,"nest":0,"file":"/tmp/tmp-1413368-qJszH3jUQxoV-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[3,1,3,14],"adToks":[],"id":11,"parent":90,"nest":0,"file":"/tmp/tmp-1413368-qJszH3jUQxoV-.R","index":2,"role":"el-c"}},{"type":"RBinaryOp","location":[6,6,6,7],"lhs":{"type":"RSymbol","location":[6,1,6,4],"content":"data","lexeme":"data","info":{"fullRange":[6,1,6,4],"adToks":[],"id":12,"parent":17,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-1413368-qJszH3jUQxoV-.R"}},"rhs":{"type":"RFunctionCall","named":true,"location":[6,9,6,16],"lexeme":"read_csv","functionName":{"type":"RSymbol","location":[6,9,6,16],"content":"read_csv","lexeme":"read_csv","info":{"fullRange":[6,9,6,28],"adToks":[],"id":13,"parent":16,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-1413368-qJszH3jUQxoV-.R"}},"arguments":[{"type":"RArgument","location":[6,18,6,27],"lexeme":"'data.csv'","value":{"type":"RString","location":[6,18,6,27],"content":{"str":"data.csv","quotes":"'"},"lexeme":"'data.csv'","info":{"fullRange":[6,18,6,27],"adToks":[],"id":14,"parent":15,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-1413368-qJszH3jUQxoV-.R"}},"info":{"fullRange":[6,18,6,27],"adToks":[],"id":15,"parent":16,"nest":0,"file":"/tmp/tmp-1413368-qJszH3jUQxoV-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[6,9,6,28],"adToks":[],"id":16,"parent":17,"nest":0,"file":"/tmp/tmp-1413368-qJszH3jUQxoV-.R","index":1,"role":"bin-r"}},"operator":"<-","lexeme":"<-","info":{"fullRange":[6,1,6,28],"adToks":[{"type":"RComment","location":[5,1,5,25],"lexeme":"# read data with read_csv","info":{"fullRange":[6,1,6,28],"adToks":[]}}],"id":17,"parent":90,"nest":0,"file":"/tmp/tmp-1413368-qJszH3jUQxoV-.R","index":3,"role":"el-c"}},{"type":"RBinaryOp","location":[7,7,7,8],"lhs":{"type":"RSymbol","location":[7,1,7,5],"content":"data2","lexeme":"data2","info":{"fullRange":[7,1,7,5],"adToks":[],"id":18,"parent":23,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-1413368-qJszH3jUQxoV-.R"}},"rhs":{"type":"RFunctionCall","named":true,"location":[7,10,7,17],"lexeme":"read_csv","functionName":{"type":"RSymbol","location":[7,10,7,17],"content":"read_csv","lexeme":"read_csv","info":{"fullRange":[7,10,7,30],"adToks":[],"id":19,"parent":22,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-1413368-qJszH3jUQxoV-.R"}},"arguments":[{"type":"RArgument","location":[7,19,7,29],"lexeme":"'data2.csv'","value":{"type":"RString","location":[7,19,7,29],"content":{"str":"data2.csv","quotes":"'"},"lexeme":"'data2.csv'","info":{"fullRange":[7,19,7,29],"adToks":[],"id":20,"parent":21,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-1413368-qJszH3jUQxoV-.R"}},"info":{"fullRange":[7,19,7,29],"adToks":[],"id":21,"parent":22,"nest":0,"file":"/tmp/tmp-1413368-qJszH3jUQxoV-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[7,10,7,30],"adToks":[],"id":22,"parent":23,"nest":0,"file":"/tmp/tmp-1413368-qJszH3jUQxoV-.R","index":1,"role":"bin-r"}},"operator":"<-","lexeme":"<-","info":{"fullRange":[7,1,7,30],"adToks":[],"id":23,"parent":90,"nest":0,"file":"/tmp/tmp-1413368-qJszH3jUQxoV-.R","index":4,"role":"el-c"}},{"type":"RBinaryOp","location":[9,3,9,4],"lhs":{"type":"RSymbol","location":[9,1,9,1],"content":"m","lexeme":"m","info":{"fullRange":[9,1,9,1],"adToks":[],"id":24,"parent":32,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-1413368-qJszH3jUQxoV-.R"}},"rhs":{"type":"RFunctionCall","named":true,"location":[9,6,9,9],"lexeme":"mean","functionName":{"type":"RSymbol","location":[9,6,9,9],"content":"mean","lexeme":"mean","info":{"fullRange":[9,6,9,17],"adToks":[],"id":25,"parent":31,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-1413368-qJszH3jUQxoV-.R"}},"arguments":[{"type":"RArgument","location":[9,11,9,16],"lexeme":"data$x","value":{"type":"RAccess","location":[9,15,9,15],"lexeme":"$","accessed":{"type":"RSymbol","location":[9,11,9,14],"content":"data","lexeme":"data","info":{"fullRange":[9,11,9,14],"adToks":[],"id":26,"parent":29,"role":"acc","index":0,"nest":0,"file":"/tmp/tmp-1413368-qJszH3jUQxoV-.R"}},"operator":"$","access":[{"type":"RArgument","location":[9,16,9,16],"lexeme":"x","value":{"type":"RSymbol","location":[9,16,9,16],"content":"x","lexeme":"x","info":{"fullRange":[9,16,9,16],"adToks":[],"id":27,"parent":28,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-1413368-qJszH3jUQxoV-.R"}},"info":{"fullRange":[9,16,9,16],"adToks":[],"id":28,"parent":29,"nest":0,"file":"/tmp/tmp-1413368-qJszH3jUQxoV-.R","index":1,"role":"idx-acc"}}],"info":{"fullRange":[9,11,9,16],"adToks":[],"id":29,"parent":30,"nest":0,"file":"/tmp/tmp-1413368-qJszH3jUQxoV-.R","index":0,"role":"arg-v"}},"info":{"fullRange":[9,11,9,16],"adToks":[],"id":30,"parent":31,"nest":0,"file":"/tmp/tmp-1413368-qJszH3jUQxoV-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[9,6,9,17],"adToks":[],"id":31,"parent":32,"nest":0,"file":"/tmp/tmp-1413368-qJszH3jUQxoV-.R","index":1,"role":"bin-r"}},"operator":"<-","lexeme":"<-","info":{"fullRange":[9,1,9,17],"adToks":[],"id":32,"parent":90,"nest":0,"file":"/tmp/tmp-1413368-qJszH3jUQxoV-.R","index":5,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[10,1,10,5],"lexeme":"print","functionName":{"type":"RSymbol","location":[10,1,10,5],"content":"print","lexeme":"print","info":{"fullRange":[10,1,10,8],"adToks":[],"id":33,"parent":36,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-1413368-qJszH3jUQxoV-.R"}},"arguments":[{"type":"RArgument","location":[10,7,10,7],"lexeme":"m","value":{"type":"RSymbol","location":[10,7,10,7],"content":"m","lexeme":"m","info":{"fullRange":[10,7,10,7],"adToks":[],"id":34,"parent":35,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-1413368-qJszH3jUQxoV-.R"}},"info":{"fullRange":[10,7,10,7],"adToks":[],"id":35,"parent":36,"nest":0,"file":"/tmp/tmp-1413368-qJszH3jUQxoV-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[10,1,10,8],"adToks":[],"id":36,"parent":90,"nest":0,"file":"/tmp/tmp-1413368-qJszH3jUQxoV-.R","index":6,"role":"el-c"}},{"type":"RBinaryOp","location":[13,35,13,35],"lhs":{"type":"RFunctionCall","named":true,"infixSpecial":true,"lexeme":"data %>%\n\tggplot(aes(x = x, y = y))","location":[12,6,12,8],"functionName":{"type":"RSymbol","location":[12,6,12,8],"lexeme":"%>%","content":"%>%","info":{"id":37,"parent":52,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-1413368-qJszH3jUQxoV-.R"}},"arguments":[{"type":"RArgument","location":[12,1,12,4],"value":{"type":"RSymbol","location":[12,1,12,4],"content":"data","lexeme":"data","info":{"fullRange":[12,1,12,4],"adToks":[],"id":38,"parent":39,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-1413368-qJszH3jUQxoV-.R"}},"lexeme":"data","info":{"id":39,"parent":52,"nest":0,"file":"/tmp/tmp-1413368-qJszH3jUQxoV-.R","index":1,"role":"call-arg"}},{"type":"RArgument","location":[13,9,13,14],"value":{"type":"RFunctionCall","named":true,"location":[13,9,13,14],"lexeme":"ggplot","functionName":{"type":"RSymbol","location":[13,9,13,14],"content":"ggplot","lexeme":"ggplot","info":{"fullRange":[13,9,13,33],"adToks":[],"id":40,"parent":50,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-1413368-qJszH3jUQxoV-.R"}},"arguments":[{"type":"RArgument","location":[13,16,13,32],"lexeme":"aes(x = x, y = y)","value":{"type":"RFunctionCall","named":true,"location":[13,16,13,18],"lexeme":"aes","functionName":{"type":"RSymbol","location":[13,16,13,18],"content":"aes","lexeme":"aes","info":{"fullRange":[13,16,13,32],"adToks":[],"id":41,"parent":48,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-1413368-qJszH3jUQxoV-.R"}},"arguments":[{"type":"RArgument","location":[13,20,13,20],"lexeme":"x","name":{"type":"RSymbol","location":[13,20,13,20],"content":"x","lexeme":"x","info":{"fullRange":[13,20,13,20],"adToks":[],"id":42,"parent":44,"role":"arg-n","index":0,"nest":0,"file":"/tmp/tmp-1413368-qJszH3jUQxoV-.R"}},"value":{"type":"RSymbol","location":[13,24,13,24],"content":"x","lexeme":"x","info":{"fullRange":[13,24,13,24],"adToks":[],"id":43,"parent":44,"role":"arg-v","index":1,"nest":0,"file":"/tmp/tmp-1413368-qJszH3jUQxoV-.R"}},"info":{"fullRange":[13,20,13,20],"adToks":[],"id":44,"parent":48,"nest":0,"file":"/tmp/tmp-1413368-qJszH3jUQxoV-.R","index":1,"role":"call-arg"}},{"type":"RArgument","location":[13,27,13,27],"lexeme":"y","name":{"type":"RSymbol","location":[13,27,13,27],"content":"y","lexeme":"y","info":{"fullRange":[13,27,13,27],"adToks":[],"id":45,"parent":47,"role":"arg-n","index":0,"nest":0,"file":"/tmp/tmp-1413368-qJszH3jUQxoV-.R"}},"value":{"type":"RSymbol","location":[13,31,13,31],"content":"y","lexeme":"y","info":{"fullRange":[13,31,13,31],"adToks":[],"id":46,"parent":47,"role":"arg-v","index":1,"nest":0,"file":"/tmp/tmp-1413368-qJszH3jUQxoV-.R"}},"info":{"fullRange":[13,27,13,27],"adToks":[],"id":47,"parent":48,"nest":0,"file":"/tmp/tmp-1413368-qJszH3jUQxoV-.R","index":2,"role":"call-arg"}}],"info":{"fullRange":[13,16,13,32],"adToks":[],"id":48,"parent":49,"nest":0,"file":"/tmp/tmp-1413368-qJszH3jUQxoV-.R","index":0,"role":"arg-v"}},"info":{"fullRange":[13,16,13,32],"adToks":[],"id":49,"parent":50,"nest":0,"file":"/tmp/tmp-1413368-qJszH3jUQxoV-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[13,9,13,33],"adToks":[],"id":50,"parent":51,"nest":0,"file":"/tmp/tmp-1413368-qJszH3jUQxoV-.R","index":0,"role":"arg-v"}},"lexeme":"ggplot","info":{"id":51,"parent":52,"nest":0,"file":"/tmp/tmp-1413368-qJszH3jUQxoV-.R","index":2,"role":"call-arg"}}],"info":{"adToks":[],"id":52,"parent":55,"nest":0,"file":"/tmp/tmp-1413368-qJszH3jUQxoV-.R","role":"bin-l"}},"rhs":{"type":"RFunctionCall","named":true,"location":[14,9,14,18],"lexeme":"geom_point","functionName":{"type":"RSymbol","location":[14,9,14,18],"content":"geom_point","lexeme":"geom_point","info":{"fullRange":[14,9,14,20],"adToks":[],"id":53,"parent":54,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-1413368-qJszH3jUQxoV-.R"}},"arguments":[],"info":{"fullRange":[14,9,14,20],"adToks":[],"id":54,"parent":55,"nest":0,"file":"/tmp/tmp-1413368-qJszH3jUQxoV-.R","index":1,"role":"bin-r"}},"operator":"+","lexeme":"+","info":{"fullRange":[12,1,14,20],"adToks":[],"id":55,"parent":90,"nest":0,"file":"/tmp/tmp-1413368-qJszH3jUQxoV-.R","index":7,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[16,1,16,4],"lexeme":"plot","functionName":{"type":"RSymbol","location":[16,1,16,4],"content":"plot","lexeme":"plot","info":{"fullRange":[16,1,16,22],"adToks":[],"id":56,"parent":67,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-1413368-qJszH3jUQxoV-.R"}},"arguments":[{"type":"RArgument","location":[16,6,16,12],"lexeme":"data2$x","value":{"type":"RAccess","location":[16,11,16,11],"lexeme":"$","accessed":{"t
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
