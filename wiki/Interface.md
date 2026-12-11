_<span title="an overview of flowR's interface">Generated</span> from '[wiki-interface.ts](https://github.com/flowr-analysis/flowr/tree/main/src/documentation/wiki-interface.ts "src/documentation/wiki-interface.ts")' on 2026-12-11, 19:55:40 UTC (v2.17.22, R v4.5.0), do not edit directly._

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
flowR repl v2.17.22, R grammar v14 (tree-sitter engine)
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
flowR repl v2.17.22, R grammar v14 (tree-sitter engine)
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
flowR repl v2.17.22, R grammar v14 (tree-sitter engine)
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
flowR repl v2.17.22, R grammar v14 (tree-sitter engine)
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
flowR repl v2.17.22, R grammar v14 (tree-sitter engine)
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
    "flowr": "2.17.22",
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
{"type":"hello","clientName":"client-0","versions":{"flowr":"2.17.22","r":"4.5.0","engine":"r-shell"}}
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
{"type":"response-file-analysis","format":"json","id":"1","results":{"parse":{"files":[{"parsed":"[1,1,1,6,7,0,\"expr\",false,\"x <- 1\"],[1,1,1,1,1,3,\"SYMBOL\",true,\"x\"],[1,1,1,1,3,7,\"expr\",false,\"x\"],[1,3,1,4,2,7,\"LEFT_ASSIGN\",true,\"<-\"],[1,6,1,6,4,5,\"NUM_CONST\",true,\"1\"],[1,6,1,6,5,7,\"expr\",false,\"1\"],[2,1,2,5,16,0,\"expr\",false,\"x + 1\"],[2,1,2,1,10,12,\"SYMBOL\",true,\"x\"],[2,1,2,1,12,16,\"expr\",false,\"x\"],[2,3,2,3,11,16,\"'+'\",true,\"+\"],[2,5,2,5,13,14,\"NUM_CONST\",true,\"1\"],[2,5,2,5,14,16,\"expr\",false,\"1\"]","filePath":"/tmp/tmp-5917-bk8GUBXK52cQ-.R"}],".meta":{}},"normalize":{"ast":{"type":"RProject","files":[{"root":{"type":"RExpressionList","children":[{"type":"RBinaryOp","location":[1,3,1,4],"lhs":{"type":"RSymbol","location":[1,1,1,1],"content":"x","lexeme":"x","info":{"fullRange":[1,1,1,1],"adToks":[],"id":0,"parent":2,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-5917-bk8GUBXK52cQ-.R"}},"rhs":{"location":[1,6,1,6],"lexeme":"1","info":{"fullRange":[1,6,1,6],"adToks":[],"id":1,"parent":2,"role":"bin-r","index":1,"nest":0,"file":"/tmp/tmp-5917-bk8GUBXK52cQ-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,1,1,6],"adToks":[],"id":2,"parent":6,"nest":0,"file":"/tmp/tmp-5917-bk8GUBXK52cQ-.R","index":0,"role":"el-c"}},{"type":"RBinaryOp","location":[2,3,2,3],"lhs":{"type":"RSymbol","location":[2,1,2,1],"content":"x","lexeme":"x","info":{"fullRange":[2,1,2,1],"adToks":[],"id":3,"parent":5,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-5917-bk8GUBXK52cQ-.R"}},"rhs":{"location":[2,5,2,5],"lexeme":"1","info":{"fullRange":[2,5,2,5],"adToks":[],"id":4,"parent":5,"role":"bin-r","index":1,"nest":0,"file":"/tmp/tmp-5917-bk8GUBXK52cQ-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"operator":"+","lexeme":"+","info":{"fullRange":[2,1,2,5],"adToks":[],"id":5,"parent":6,"nest":0,"file":"/tmp/tmp-5917-bk8GUBXK52cQ-.R","index":1,"role":"el-c"}}],"info":{"adToks":[],"id":6,"nest":0,"file":"/tmp/tmp-5917-bk8GUBXK52cQ-.R","role":"root","index":0}},"filePath":"/tmp/tmp-5917-bk8GUBXK52cQ-.R"}],"info":{"id":7}},".meta":{}},"dataflow":{"unknownReferences":[],"in":[{"nodeId":2,"name":"<-","type":2},{"nodeId":5,"name":"+","type":2}],"out":[{"nodeId":0,"name":"x","type":4,"definedAt":2,"value":[1]}],"environment":{"level":0,"current":{"id":1512,"parent":"<BuiltInEnvironment>","memory":[["x",[{"nodeId":0,"name":"x","type":4,"definedAt":2,"value":[1]}]],["#sink:output",[{"nodeId":5,"name":"#sink:output","type":4,"definedAt":5,"cds":[]}]]],"globalEnv":true}},"graph":{"rootVertices":[1,0,2,3,4,5],"vertexInformation":[[1,{"tag":"value","id":1}],[0,{"tag":"vdef","id":0,"source":[1]}],[2,{"tag":"fcall","id":2,"name":"<-","onlyBuiltin":true,"args":[{"nodeId":0,"type":32},{"nodeId":1,"type":32}],"origin":["builtin:assign"]}],[3,{"tag":"use","id":3}],[4,{"tag":"value","id":4}],[5,{"tag":"fcall","id":5,"name":"+","onlyBuiltin":true,"args":[{"nodeId":3,"type":32},{"nodeId":4,"type":32}],"origin":["builtin:d"]}]],"edgeInformation":[[2,[[1,{"types":65}],[0,{"types":72}],["built-in:<-",{"types":5}],[3,{"types":4096}]]],[1,[[0,{"types":4096}]]],[0,[[2,{"types":4098}],[1,{"types":2}]]],[5,[[3,{"types":65}],[4,{"types":65}],["built-in:+",{"types":5}]]],[3,[[0,{"types":1}],[4,{"types":4096}]]],[4,[[5,{"types":4096}]]]],"_unknownSideEffects":[],"_ambientAccess":[[5,{"reads":["#options","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}]]},"entryPoint":2,"cfgEntry":1,"exitPoints":[{"type":0,"nodeId":5}],"hooks":[],".meta":{}}}}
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
{"type":"hello","clientName":"client-0","versions":{"flowr":"2.17.22","r":"4.5.0","engine":"r-shell"}}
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
{"id":"1","type":"error","fatal":false,"reason":"Error while analyzing file sample.R: GuardError: unable to parse R code (see the log for more information) for request {\"request\":\"text\",\"content\":\"x <-\"}}\n Report a Bug: https://github.com/flowr-analysis/flowr/issues/new?body=%3C!%2D%2D%20Please%20describe%20your%20issue%20in%20more%20detail%20below!%20%2D%2D%3E%0A%0A%0A%3C!%2D%2D%20Automatically%20generated%20issue%20metadata%2C%20please%20do%20not%20edit%20or%20delete%20content%20below%20this%20line%20%2D%2D%3E%0A%2D%2D%2D%0A%0AflowR%20version%3A%202.17.22%0Anode%20version%3A%20v25.6.1%0Anode%20arch%3A%20x64%0Anode%20platform%3A%20linux%0Amessage%3A%20%60unable%20to%20parse%20R%20code%20%28see%20the%20log%20for%20more%20information%29%20for%20request%20%7B%22request%22%3A%22text%22%2C%22content%22%3A%22x%20%3C%2D%22%7D%7D%60%0Astack%20trace%3A%0A%60%60%60%0A%20%20%20%20at%20guard%20%28%3C%3E%2Fsrc%2Futil%2Fassert.ts%3A125%3A9%29%0A%20%20%20%20at%20guardRetrievedOutput%20%28%3C%3E%2Fsrc%2Fr%2Dbridge%2Fretriever.ts%3A137%3A7%29%0A%20%20%20%20at%20%2Fhome%2Frunner%2Fwork%2Fflowr%2Fflowr%2Fsrc%2Fr%2Dbridge%2Fretriever.ts%3A106%3A4%0A%20%20%20%20at%20processTicksAndRejections%20%28node%3Ainternal%2Fprocess%2Ftask_queues%3A104%3A5%29%0A%20%20%20%20at%20async%20Object.parseRequests%20%5Bas%20processor%5D%20%28%3C%3E%2Fsrc%2Fr%2Dbridge%2Fparser.ts%3A110%3A19%29%0A%20%20%20%20at%20async%20PipelineExecutor.nextStep%20%28%3C%3E%2Fsrc%2Fcore%2Fpipeline%2Dexecutor.ts%3A189%3A25%29%0A%20%20%20%20at%20async%20FlowrAnalyzerCache.stepTapeUntil%20%28%3C%3E%2Fsrc%2Fproject%2Fcache%2Fflowr%2Danalyzer%2Dcache.ts%3A124%3A4%29%0A%60%60%60%0A%0A%2D%2D%2D%0A%09"}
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
{"type":"hello","clientName":"client-0","versions":{"flowr":"2.17.22","r":"4.5.0","engine":"r-shell"}}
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
{"type":"response-file-analysis","format":"json","id":"1","cfg":{"graph":{"roots":[0,1,2,6,5,7,8,12,11,13,14,15,16,17,18,19,23,25,27,29,30,31],"vtxInfos":[[0,[2,0]],[1,[2,1]],[2,[2,2]],[6,[2,6]],[5,[2,5]],[7,[1,7]],[8,[2,8]],[12,[2,12]],[11,[2,11]],[13,[1,13]],[14,[2,14]],[15,[1,15]],[16,[2,16]],[17,[2,17]],[18,[2,18]],[19,[2,19]],[23,[2,23]],[25,[1,25]],[27,[2,27]],[29,[1,29]],[30,[2,30]],[31,[1,31]]],"bbChildren":[],"edgeInfos":[[2,[[6,{"id":15,"when":true}],[12,{"id":15,"when":false}]]],[0,[[1,0]]],[1,[[2,0]]],[7,[[8,0]]],[6,[[5,0]]],[5,[[7,0]]],[8,[[15,0]]],[15,[[17,0]]],[13,[[14,0]]],[12,[[11,0]]],[11,[[13,0]]],[14,[[15,0]]],[19,[[16,0]]],[18,[[19,0]]],[17,[[18,0]]],[25,[[27,0]]],[23,[[25,0]]],[29,[[30,0]]],[27,[[29,0]]],[30,[[16,0]]],[16,[[23,{"id":31,"when":true}],[31,{"id":31,"when":false}]]]],"mayHaveBasicBlocks":false},"entryPoints":[0],"exitPoints":[31],"returns":[],"breaks":[],"nexts":[]},"results":{"parse":{"files":[{"parsed":"[1,1,1,42,38,0,\"expr\",false,\"if(unknown > 0) { x <- 2 } else { x <- 5 }\"],[1,1,1,2,1,38,\"IF\",true,\"if\"],[1,3,1,3,2,38,\"'('\",true,\"(\"],[1,4,1,14,9,38,\"expr\",false,\"unknown > 0\"],[1,4,1,10,3,5,\"SYMBOL\",true,\"unknown\"],[1,4,1,10,5,9,\"expr\",false,\"unknown\"],[1,12,1,12,4,9,\"GT\",true,\">\"],[1,14,1,14,6,7,\"NUM_CONST\",true,\"0\"],[1,14,1,14,7,9,\"expr\",false,\"0\"],[1,15,1,15,8,38,\"')'\",true,\")\"],[1,17,1,26,22,38,\"expr\",false,\"{ x <- 2 }\"],[1,17,1,17,12,22,\"'{'\",true,\"{\"],[1,19,1,24,19,22,\"expr\",false,\"x <- 2\"],[1,19,1,19,13,15,\"SYMBOL\",true,\"x\"],[1,19,1,19,15,19,\"expr\",false,\"x\"],[1,21,1,22,14,19,\"LEFT_ASSIGN\",true,\"<-\"],[1,24,1,24,16,17,\"NUM_CONST\",true,\"2\"],[1,24,1,24,17,19,\"expr\",false,\"2\"],[1,26,1,26,18,22,\"'}'\",true,\"}\"],[1,28,1,31,23,38,\"ELSE\",true,\"else\"],[1,33,1,42,35,38,\"expr\",false,\"{ x <- 5 }\"],[1,33,1,33,25,35,\"'{'\",true,\"{\"],[1,35,1,40,32,35,\"expr\",false,\"x <- 5\"],[1,35,1,35,26,28,\"SYMBOL\",true,\"x\"],[1,35,1,35,28,32,\"expr\",false,\"x\"],[1,37,1,38,27,32,\"LEFT_ASSIGN\",true,\"<-\"],[1,40,1,40,29,30,\"NUM_CONST\",true,\"5\"],[1,40,1,40,30,32,\"expr\",false,\"5\"],[1,42,1,42,31,35,\"'}'\",true,\"}\"],[2,1,2,36,84,0,\"expr\",false,\"for(i in 1:x) { print(x); print(i) }\"],[2,1,2,3,41,84,\"FOR\",true,\"for\"],[2,4,2,13,53,84,\"forcond\",false,\"(i in 1:x)\"],[2,4,2,4,42,53,\"'('\",true,\"(\"],[2,5,2,5,43,53,\"SYMBOL\",true,\"i\"],[2,7,2,8,44,53,\"IN\",true,\"in\"],[2,10,2,12,51,53,\"expr\",false,\"1:x\"],[2,10,2,10,45,46,\"NUM_CONST\",true,\"1\"],[2,10,2,10,46,51,\"expr\",false,\"1\"],[2,11,2,11,47,51,\"':'\",true,\":\"],[2,12,2,12,48,50,\"SYMBOL\",true,\"x\"],[2,12,2,12,50,51,\"expr\",false,\"x\"],[2,13,2,13,49,53,\"')'\",true,\")\"],[2,15,2,36,81,84,\"expr\",false,\"{ print(x); print(i) }\"],[2,15,2,15,54,81,\"'{'\",true,\"{\"],[2,17,2,24,64,81,\"expr\",false,\"print(x)\"],[2,17,2,21,55,57,\"SYMBOL_FUNCTION_CALL\",true,\"print\"],[2,17,2,21,57,64,\"expr\",false,\"print\"],[2,22,2,22,56,64,\"'('\",true,\"(\"],[2,23,2,23,58,60,\"SYMBOL\",true,\"x\"],[2,23,2,23,60,64,\"expr\",false,\"x\"],[2,24,2,24,59,64,\"')'\",true,\")\"],[2,25,2,25,65,81,\"';'\",true,\";\"],[2,27,2,34,77,81,\"expr\",false,\"print(i)\"],[2,27,2,31,68,70,\"SYMBOL_FUNCTION_CALL\",true,\"print\"],[2,27,2,31,70,77,\"expr\",false,\"print\"],[2,32,2,32,69,77,\"'('\",true,\"(\"],[2,33,2,33,71,73,\"SYMBOL\",true,\"i\"],[2,33,2,33,73,77,\"expr\",false,\"i\"],[2,34,2,34,72,77,\"')'\",true,\")\"],[2,36,2,36,78,81,\"'}'\",true,\"}\"]","filePath":"/tmp/tmp-5917-r0qcrEl5aYfy-.R"}],".meta":{}},"normalize":{"ast":{"type":"RProject","files":[{"root":{"type":"RExpressionList","children":[{"type":"RIfThenElse","condition":{"type":"RBinaryOp","location":[1,12,1,12],"lhs":{"type":"RSymbol","location":[1,4,1,10],"content":"unknown","lexeme":"unknown","info":{"fullRange":[1,4,1,10],"adToks":[],"id":0,"parent":2,"role":"bin-l","index":0,"nest":1,"file":"/tmp/tmp-5917-r0qcrEl5aYfy-.R"}},"rhs":{"location":[1,14,1,14],"lexeme":"0","info":{"fullRange":[1,14,1,14],"adToks":[],"id":1,"parent":2,"role":"bin-r","index":1,"nest":1,"file":"/tmp/tmp-5917-r0qcrEl5aYfy-.R"},"type":"RNumber","content":{"num":0,"complexNumber":false,"markedAsInt":false}},"operator":">","lexeme":">","info":{"fullRange":[1,4,1,14],"adToks":[],"id":2,"parent":15,"nest":1,"file":"/tmp/tmp-5917-r0qcrEl5aYfy-.R","role":"if-c"}},"then":{"type":"RExpressionList","children":[{"type":"RBinaryOp","location":[1,21,1,22],"lhs":{"type":"RSymbol","location":[1,19,1,19],"content":"x","lexeme":"x","info":{"fullRange":[1,19,1,19],"adToks":[],"id":5,"parent":7,"role":"bin-l","index":0,"nest":1,"file":"/tmp/tmp-5917-r0qcrEl5aYfy-.R"}},"rhs":{"location":[1,24,1,24],"lexeme":"2","info":{"fullRange":[1,24,1,24],"adToks":[],"id":6,"parent":7,"role":"bin-r","index":1,"nest":1,"file":"/tmp/tmp-5917-r0qcrEl5aYfy-.R"},"type":"RNumber","content":{"num":2,"complexNumber":false,"markedAsInt":false}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,19,1,24],"adToks":[],"id":7,"parent":8,"nest":1,"file":"/tmp/tmp-5917-r0qcrEl5aYfy-.R","index":0,"role":"el-c"}}],"grouping":[{"type":"RSymbol","location":[1,17,1,17],"content":"{","lexeme":"{","info":{"fullRange":[1,17,1,26],"adToks":[],"id":3,"parent":8,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-5917-r0qcrEl5aYfy-.R"}},{"type":"RSymbol","location":[1,26,1,26],"content":"}","lexeme":"}","info":{"fullRange":[1,17,1,26],"adToks":[],"id":4,"parent":8,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-5917-r0qcrEl5aYfy-.R"}}],"info":{"adToks":[],"id":8,"parent":15,"nest":1,"file":"/tmp/tmp-5917-r0qcrEl5aYfy-.R","index":1,"role":"if-then"}},"location":[1,1,1,2],"lexeme":"if","info":{"fullRange":[1,1,1,42],"adToks":[],"id":15,"parent":32,"nest":1,"file":"/tmp/tmp-5917-r0qcrEl5aYfy-.R","index":0,"role":"el-c"},"otherwise":{"type":"RExpressionList","children":[{"type":"RBinaryOp","location":[1,37,1,38],"lhs":{"type":"RSymbol","location":[1,35,1,35],"content":"x","lexeme":"x","info":{"fullRange":[1,35,1,35],"adToks":[],"id":11,"parent":13,"role":"bin-l","index":0,"nest":1,"file":"/tmp/tmp-5917-r0qcrEl5aYfy-.R"}},"rhs":{"location":[1,40,1,40],"lexeme":"5","info":{"fullRange":[1,40,1,40],"adToks":[],"id":12,"parent":13,"role":"bin-r","index":1,"nest":1,"file":"/tmp/tmp-5917-r0qcrEl5aYfy-.R"},"type":"RNumber","content":{"num":5,"complexNumber":false,"markedAsInt":false}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,35,1,40],"adToks":[],"id":13,"parent":14,"nest":1,"file":"/tmp/tmp-5917-r0qcrEl5aYfy-.R","index":0,"role":"el-c"}}],"grouping":[{"type":"RSymbol","location":[1,33,1,33],"content":"{","lexeme":"{","info":{"fullRange":[1,33,1,42],"adToks":[],"id":9,"parent":14,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-5917-r0qcrEl5aYfy-.R"}},{"type":"RSymbol","location":[1,42,1,42],"content":"}","lexeme":"}","info":{"fullRange":[1,33,1,42],"adToks":[],"id":10,"parent":14,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-5917-r0qcrEl5aYfy-.R"}}],"info":{"adToks":[],"id":14,"parent":15,"nest":1,"file":"/tmp/tmp-5917-r0qcrEl5aYfy-.R","index":2,"role":"if-other"}}},{"type":"RForLoop","variable":{"type":"RSymbol","location":[2,5,2,5],"content":"i","lexeme":"i","info":{"adToks":[],"id":16,"parent":31,"role":"for-var","index":0,"nest":1,"file":"/tmp/tmp-5917-r0qcrEl5aYfy-.R"}},"vector":{"type":"RBinaryOp","location":[2,11,2,11],"lhs":{"location":[2,10,2,10],"lexeme":"1","info":{"fullRange":[2,10,2,10],"adToks":[],"id":17,"parent":19,"role":"bin-l","index":0,"nest":1,"file":"/tmp/tmp-5917-r0qcrEl5aYfy-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"rhs":{"type":"RSymbol","location":[2,12,2,12],"content":"x","lexeme":"x","info":{"fullRange":[2,12,2,12],"adToks":[],"id":18,"parent":19,"role":"bin-r","index":1,"nest":1,"file":"/tmp/tmp-5917-r0qcrEl5aYfy-.R"}},"operator":":","lexeme":":","info":{"fullRange":[2,10,2,12],"adToks":[],"id":19,"parent":31,"nest":1,"file":"/tmp/tmp-5917-r0qcrEl5aYfy-.R","index":1,"role":"for-vec"}},"body":{"type":"RExpressionList","children":[{"type":"RFunctionCall","named":true,"location":[2,17,2,21],"lexeme":"print","functionName":{"type":"RSymbol","location":[2,17,2,21],"content":"print","lexeme":"print","info":{"fullRange":[2,17,2,24],"adToks":[],"id":22,"parent":25,"role":"call-name","index":0,"nest":1,"file":"/tmp/tmp-5917-r0qcrEl5aYfy-.R"}},"arguments":[{"type":"RArgument","location":[2,23,2,23],"lexeme":"x","value":{"type":"RSymbol","location":[2,23,2,23],"content":"x","lexeme":"x","info":{"fullRange":[2,23,2,23],"adToks":[],"id":23,"parent":24,"role":"arg-v","index":0,"nest":1,"file":"/tmp/tmp-5917-r0qcrEl5aYfy-.R"}},"info":{"fullRange":[2,23,2,23],"adToks":[],"id":24,"parent":25,"nest":1,"file":"/tmp/tmp-5917-r0qcrEl5aYfy-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[2,17,2,24],"adToks":[],"id":25,"parent":30,"nest":1,"file":"/tmp/tmp-5917-r0qcrEl5aYfy-.R","index":0,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[2,27,2,31],"lexeme":"print","functionName":{"type":"RSymbol","location":[2,27,2,31],"content":"print","lexeme":"print","info":{"fullRange":[2,27,2,34],"adToks":[],"id":26,"parent":29,"role":"call-name","index":0,"nest":1,"file":"/tmp/tmp-5917-r0qcrEl5aYfy-.R"}},"arguments":[{"type":"RArgument","location":[2,33,2,33],"lexeme":"i","value":{"type":"RSymbol","location":[2,33,2,33],"content":"i","lexeme":"i","info":{"fullRange":[2,33,2,33],"adToks":[],"id":27,"parent":28,"role":"arg-v","index":0,"nest":1,"file":"/tmp/tmp-5917-r0qcrEl5aYfy-.R"}},"info":{"fullRange":[2,33,2,33],"adToks":[],"id":28,"parent":29,"nest":1,"file":"/tmp/tmp-5917-r0qcrEl5aYfy-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[2,27,2,34],"adToks":[],"id":29,"parent":30,"nest":1,"file":"/tmp/tmp-5917-r0qcrEl5aYfy-.R","index":1,"role":"el-c"}}],"grouping":[{"type":"RSymbol","location":[2,15,2,15],"content":"{","lexeme":"{","info":{"fullRange":[2,15,2,36],"adToks":[],"id":20,"parent":30,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-5917-r0qcrEl5aYfy-.R"}},{"type":"RSymbol","location":[2,36,2,36],"content":"}","lexeme":"}","info":{"fullRange":[2,15,2,36],"adToks":[],"id":21,"parent":30,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-5917-r0qcrEl5aYfy-.R"}}],"info":{"adToks":[],"id":30,"parent":31,"nest":1,"file":"/tmp/tmp-5917-r0qcrEl5aYfy-.R","index":2,"role":"for-b"}},"lexeme":"for","info":{"fullRange":[2,1,2,36],"adToks":[],"id":31,"parent":32,"nest":1,"file":"/tmp/tmp-5917-r0qcrEl5aYfy-.R","index":1,"role":"el-c"},"location":[2,1,2,3]}],"info":{"adToks":[],"id":32,"nest":0,"file":"/tmp/tmp-5917-r0qcrEl5aYfy-.R","role":"root","index":0}},"filePath":"/tmp/tmp-5917-r0qcrEl5aYfy-.R"}],"info":{"id":33}},".meta":{}},"dataflow":{"unknownReferences":[],"in":[{"nodeId":15,"name":"if","type":2},{"nodeId":0,"name":"unknown","type":1024},{"nodeId":2,"name":">","type":2},{"nodeId":7,"name":"<-","cds":[{"id":15,"when":true}],"type":2},{"nodeId":13,"name":"<-","cds":[{"id":15,"when":false}],"type":2},{"nodeId":8,"name":"{","cds":[{"id":15,"when":true}],"type":2},{"nodeId":14,"name":"{","cds":[{"id":15,"when":false}],"type":2},{"nodeId":31,"name":"for","type":2},{"nodeId":19,"name":":","type":2},{"nodeId":25,"name":"print","type":2},{"nodeId":29,"name":"print","type":2}],"out":[{"nodeId":5,"name":"x","type":4,"definedAt":7,"cds":[{"id":15,"when":true}],"value":[6]},{"nodeId":11,"name":"x","type":4,"definedAt":13,"cds":[{"id":15,"when":false}],"value":[12]},{"nodeId":16,"name":"i","type":1}],"environment":{"level":0,"current":{"id":1540,"parent":"<BuiltInEnvironment>","memory":[["x",[{"nodeId":5,"name":"x","type":4,"definedAt":7,"cds":[{"id":15,"when":true}],"value":[6]},{"nodeId":11,"name":"x","type":4,"definedAt":13,"cds":[{"id":15,"when":false}],"value":[12]}]],["#sink:output",[{"nodeId":15,"name":"#sink:output","type":4,"definedAt":15,"cds":[]},{"nodeId":25,"name":"#sink:output","type":4,"definedAt":25,"cds":[]},{"nodeId":29,"name":"#sink:output","type":4,"definedAt":29,"cds":[]}]],["i",[{"nodeId":16,"name":"i","type":1,"definedAt":31,"value":[19],"iterated":true}]]],"globalEnv":true}},"graph":{"rootVertices":[0,1,2,6,5,7,8,12,11,13,14,15,16,17,18,19,23,25,27,29,30,31],"vertexInformation":[[0,{"tag":"use","id":0}],[1,{"tag":"value","id":1}],[2,{"tag":"fcall","id":2,"name":">","onlyBuiltin":true,"args":[{"nodeId":0,"type":32},{"nodeId":1,"type":32}],"origin":["builtin:d"]}],[6,{"tag":"value","id":6}],[5,{"tag":"vdef","id":5,"cds":[{"id":15,"when":true}],"source":[6]}],[7,{"tag":"fcall","id":7,"name":"<-","onlyBuiltin":true,"cds":[{"id":15,"when":true}],"args":[{"nodeId":5,"type":32},{"nodeId":6,"type":32}],"origin":["builtin:assign"]}],[8,{"tag":"fcall","id":8,"name":"{","onlyBuiltin":true,"cds":[{"id":15,"when":true}],"args":[{"nodeId":7,"type":32}],"origin":["builtin:el"]}],[12,{"tag":"value","id":12}],[11,{"tag":"vdef","id":11,"cds":[{"id":15,"when":false}],"source":[12]}],[13,{"tag":"fcall","id":13,"name":"<-","onlyBuiltin":true,"cds":[{"id":15,"when":false}],"args":[{"nodeId":11,"type":32},{"nodeId":12,"type":32}],"origin":["builtin:assign"]}],[14,{"tag":"fcall","id":14,"name":"{","onlyBuiltin":true,"cds":[{"id":15,"when":false}],"args":[{"nodeId":13,"type":32}],"origin":["builtin:el"]}],[15,{"tag":"fcall","id":15,"name":"if","onlyBuiltin":true,"args":[{"nodeId":2,"type":32},{"nodeId":8,"type":32},{"nodeId":14,"type":32}],"origin":["builtin:ite"]}],[16,{"tag":"vdef","id":16,"source":[19]}],[17,{"tag":"value","id":17}],[18,{"tag":"use","id":18}],[19,{"tag":"fcall","id":19,"name":":","onlyBuiltin":true,"args":[{"nodeId":17,"type":32},{"nodeId":18,"type":32}],"origin":["builtin:d"]}],[23,{"tag":"use","id":23,"cds":[{"id":31,"when":true}]}],[25,{"tag":"fcall","id":25,"name":"print","onlyBuiltin":true,"cds":[{"id":31,"when":true}],"args":[{"nodeId":23,"type":32}],"origin":["builtin:d"]}],[27,{"tag":"use","id":27,"cds":[{"id":31,"when":true}]}],[29,{"tag":"fcall","id":29,"name":"print","onlyBuiltin":true,"cds":[{"id":31,"when":true}],"args":[{"nodeId":27,"type":32}],"origin":["builtin:d"]}],[30,{"tag":"fcall","id":30,"name":"{","onlyBuiltin":true,"cds":[{"id":31,"when":true}],"args":[{"nodeId":25,"type":32},{"nodeId":29,"type":32}],"origin":["builtin:el"]}],[31,{"tag":"fcall","id":31,"name":"for","onlyBuiltin":true,"args":[{"nodeId":16,"type":32},{"nodeId":19,"type":32},{"nodeId":30,"type":32}],"origin":["builtin:fl"]}]],"edgeInformation":[[2,[[0,{"types":65}],[1,{"types":65}],[6,{"types":8192,"cd":{"id":15,"when":true}}],[12,{"types":8192,"cd":{"id":15,"when":false}}],["built-in:>",{"types":5}]]],[0,[[1,{"types":4096}]]],[1,[[2,{"types":4096}]]],[7,[[6,{"types":65}],[5,{"types":72}],["built-in:<-",{"types":5}],[8,{"types":4096}]]],[6,[[5,{"types":4096}]]],[5,[[7,{"types":4098}],[6,{"types":2}]]],[8,[[7,{"types":72}],["built-in:{",{"types":5}],[15,{"types":4096}]]],[15,[[8,{"types":72}],[14,{"types":72}],[2,{"types":65}],["built-in:if",{"types":5}],[17,{"types":4096}]]],[13,[[12,{"types":65}],[11,{"types":72}],["built-in:<-",{"types":5}],[14,{"types":4096}]]],[12,[[11,{"types":4096}]]],[11,[[13,{"types":4098}],[12,{"types":2}]]],[14,[[13,{"types":72}],["built-in:{",{"types":5}],[15,{"types":4096}]]],[19,[[17,{"types":65}],[18,{"types":65}],[16,{"types":4096}],["built-in::",{"types":5}]]],[18,[[5,{"types":1}],[11,{"types":1}],[19,{"types":4096}]]],[17,[[18,{"types":4096}]]],[25,[[23,{"types":73}],["built-in:print",{"types":5}],[27,{"types":4096}]]],[23,[[5,{"types":1}],[11,{"types":1}],[25,{"types":4096}]]],[29,[[27,{"types":73}],["built-in:print",{"types":5}],[30,{"types":4096}]]],[27,[[16,{"types":1}],[29,{"types":4096}]]],[30,[[25,{"types":64}],[29,{"types":72}],["built-in:{",{"types":5}],[16,{"types":4096}]]],[16,[[19,{"types":2}],[23,{"types":8192,"cd":{"id":31,"when":true}}],[31,{"types":8192,"cd":{"id":31,"when":false}}]]],[31,[[16,{"types":64}],[19,{"types":65}],[30,{"types":320}],["built-in:for",{"types":5}]]]],"_unknownSideEffects":[],"_ambientAccess":[[15,{"reads":["#options","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}],[25,{"reads":["#option:digits","#option:width","#option:max.print","#option:digits.secs","#option:useFancyQuotes","#option:scipen","#option:OutDec","#option:*","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}],[29,{"reads":["#options","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}]]},"entryPoint":15,"cfgEntry":0,"exitPoints":[{"type":0,"nodeId":31}],"hooks":[],".meta":{}}}}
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
{"type":"hello","clientName":"client-0","versions":{"flowr":"2.17.22","r":"4.5.0","engine":"r-shell"}}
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
{"type":"hello","clientName":"client-0","versions":{"flowr":"2.17.22","r":"4.5.0","engine":"r-shell"}}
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
{"type":"response-file-analysis","format":"compact","id":"1","cfg":"ᯡ࡙䂼ࢀܠ墠⹰ₛ⨢灓䤦栱䀭&℡ᤨ೨‶™堥樲Wؠ㰤䠧〬檧ᅎŢ尵礻ᬅᜲ╌⋈夥峴獊嗳䧊彬⢳ʰfጡ䊐Ōlဢ䲙獑җ㘱瞠傱▊祵ᄨ咸䕍ᖳ䮦嗵㢔ᤉ㛎άᜀג䀢㰠ተ噧0䨫րٔᓺ僪ö⅞ᐭ䬱怫熆㢀⃒*呋བ༲⻱拐挗笧䉬ᙇؠᗢϧ玑ᥙℋ⹌ṧܴ眱䋴  ","results":"ᯡࠣ䄬Ԁ朥ᢠ⹰ڀ■㚑䤦檲ⲐŒ≎ĸó⻀ᬵǸ吠拀ຨ㠠禥Ꮚᐰᨀ㢦瀠‣怫₱⧠ᝪ劭᫺⨡䲂ƴŔƄ¤ȄȠ峀˙憮牲凃㮓✾㸢䉧溔㤦⫋㗈L⨠ጳ౬怪ဣࠠ吡稠䄽ຠበเβ嫹籡㉮唦㴵᱀૦ᗨˈ඲â፼仂⃎晀吮㥳䰚呕睎⽟аⱊᔁ甥⏈兕ਦᬧ䲛敔Ⲱͳ敫玱畖Դ㎿Ⲏ㔊瀍吮❔ٕ垤柺㹃㻲䒦椾†犍倅㦩嬻䛈声←厯⩔ⵖ䏁᭸崹䰸㥍憅䱩玭፿ᯄ偬ₔଠH₶\"晠ȉᘠ᛬φᥒᕠԀ儸ᥖ₃ↂ墠Ǎ䠡渰ᭀߐô㈠ຠɱ 待У៲火Ȥ䊡ᙔẶ䀠瘠㦲Ť⬵⨨ી窐䚠ÜࢄСáᚍ␩〡Ẁ㏄ζ䥰㣀˓䀠振㋲➀硰ᡞᒚ⺿⿶⇫ㅑ嬣ǁ抣⳦䏚䔐犹䌰偘÷ඛ㼟⹴㈻傏ⓦĲᢑ㱑┇ᗤᡆ劤⪬ኳ䍆㗔杭矲C㣃֏宽溏Ɛ桊碗᳐⭩碵威愊夻䉆ൈ㣓楠永خ⢣෮檥慴⃤≼⠣⶧尪嚥ᄰ㙘ത湨ੁá䬣Ⴓ僱䣓勴᫤ޢ₟䃶恩們䛔䆲㈸㖰牼䞳犢䑳ੲ噰⬆勲䁣右㘽坴⹝䋇倣垗溨Р偧䃱ẇ䌒幗䣳帬㿄㻯丐繿䠖償峐ᩩ堭Ȟ䈨ᩒਠ熐ㄔ₲⤬ᛟ婔愞妴慌嶴狼垷牢呰䫲干⪶䕕囙ۢ亐լ媋䙬Ŏ䃲㧆䷯બ䬦炮㧩⦨ᘇ塀໲䃏䒥⑐ፁ䥨᱋ᅀᱳ穰ʱ媄ᙡ滼ྗ穙☬燇䗷ặ嬕幫嵢শ䨑㼏伧ॠ㋴Ⴞ↢嫨ℭ榀㖨ᤦ㬩ᦘ㳬ᅶ⒭⨐❩œ忳䀸٧٪䋱櫃喫嘭䨢㙍勶儫寕恿ᄄ栣助້喏๳䚓乔⯓性ẅ⼋叮滻㦯窧䣊燅➨嘜⼍屋囉भ⟒㖨᭢䦾⛂䵝␤⥰㲏⦨㏌䶈㟈戝㣭憆€姤⛩┴㢕[㚫洰冂㆙▫ㄼⰍ ⾫帴梆ਕⱩ䅟屄䎩ㄦ䐒㰬䇎␥䄳㍩⏈⽯↬匹懆㼨奤㫭ᆖ█ۡ㊑㥥䨍珀ᯯ勞␣⸡➠歺汌沶䩉䗤่╩奈嫉㵌旁␦泙㽋ှ琉ᔬ糊㐟ↅ㍠綼㖼椦䏍㞿㕺┮瘚⌺慸繾඘祼⎦恽㇓㺌⵿壌窕㑯݂栕䜲慞䮦Ⱐ෸慹ธ慷ᇳⲠ♱䑸᪊℩║岲勵發൘煽ത惟厅椤ぉ⵰橺奓檦䓵繉㢠到ԣ㛢叱堦嘖嫢䃳䪐ԡ㤵展䛀棊囶丬摟堨ᨰڼᗵ䴈䑫⫷ଗ栖䏯暸緛筚⠑⪑⇐⓯䃿氜嵪桿帉ढ़䥀㝓䆔ɢ宋኶䀠滢ހ䮱↵ደ⬶׀む᪕◶ဥ䁸᭕ぜᢌਣ⒲㊠㠅ᩊ䋈恍໬ᕝ፲㢌ጢⰢ⫤ǂ惄٤࣎唔䎉庯ƐР?䊁⁲҉Ѡ.◅⃣▪ⷧ愢ፁڱĴ⿪㢺Ï⠦孴䊠⍣₀溦注ᡣ₨Άକ恙঱嘤ࢱ␝㑒ᄴձ砺⬮㋤桕༆⍣ヰౡ䓡⍝᳒Ⱓкᱯ妁攨ᘦ撔ຈ⥸ፏ䘠怭匄㰯ƞ࣠嵠㒨ౡ䩫⥍%潜♺┃㨤Ŵ㰇/橳穐挴㥰籯孈䫱ᰭठⴾ䇉ூ敒怬㋅䯀㦯挠傷‹᥄湖⋘ᶪ⨥Ðᕡ磘¨প࢛႒⪪ኂ⹄㶫偘屫䂖ሌ磧 ए戅䜲㞦⊾⑻ݏ擪㻑㥔z　Ⲅx㊭墭ᠷэ䣐忨䌃㌠䃇ןḪ〠ઘ䥰ࡵ妆У絶ᛔ╈հపሺÂ⊦Ⱔ䉸㣀䡥ᒌद䩎⬌䒸䀫ሢⱑㅿ㢪羒掙刵㻀ؒ喬୸䈷㳅焲㣁⁒ޅ΅纔◡䝒楉ڒ抇冪翬䪷঵㥷咫╡ ਠ䲠O೷▌唖ᔨ噃‾ᕫ▾䓊䝊欐ᛷണ垺์䕜⡅瀄匓ᎈ皲㣐ᲶᡤΚฤ梮⣄湼᳜咊⁵現⡶崡厜吮媎૵ॵ䖶䟋Ȿ⬭㸷公傖ᓌ⬎晵≦唸Ǌ⺷ᩑ❵嵱㐺夵7⥵ဧⴭ剬盀㵸䩢⵽䢵ᧂ缳⽌泂᷉ⶊ牋ŝ㪲ᵿ嫅㖍㪢殽ཿ㕫帊份⠪㼷絜哠Ҧၚ⻭ध㑼奨㓒䤀ɠព畒䨢㋩挬䣦旑嶚㳐儨⛔纟ᛆ柨曱⡥更牠刪䧉孁㱳Ⅵ㛂䰺⊴ⴥす䖵吋篆įⲡ६䂲奈动ᦲ᩷┬凔䳅涉㡻奬ʒ粋ࣿ橭䁘ᗠ㦻◜⯠橴㞞告劉㪽䨍畷ॐ㋺㲍娵⊗糋⮺䴌᜙栽◺ᷮ四ʞ⛗⯷ᔾ瘚翃懀淔ࠪท崠ᥪ᭟⺭捽瑆匾㲡⤙⌂͟ᶻᫍۤ皖磩㗂朿ᜇ൥śⷢ㌆旍末㒇孵㖰Ϩؚ殩䟸͚ᷥ仃⑛⣻┉售岼滘婳⽢帞㹆ઑ㬢ព煡砚爍ἓ汬䯹㏗徛妙筿㸔㯍࿱喼㇛˳㽈搰ᐛᶒ梄ࣘ怨᪠ᑸƴ涃ݞ捾㷊႔䫀掯繴ᓢ洅⇒湣硆対㋺嶗櫪睮獞෭愾夂ễ婿☋⸉ᒅ䯈糭嫿ⷠὈ丛ᷙ䝕ǂ㾻溂✜涗㮏㒩殺緰幍ᓙḞ䆋ⷐ埗㟂狪乥瞏⨌幋巕䍘㡫ޟ♣ⱔ䴄㝦塸娏滓绛㍠㕗㟱ᢢ箏ȕ喥撾䇔ᣍ嗟掟㴶緆㜓㮯㻽ẙ型㏸屳槸䆃嘮榊㩒樼㓮ⵅ枍㎢媷ᒙ䍚㯦⟌穄̕⾑ㇵ䐌⧦弴㟱్㘚಑ƙ╲嶘淹媉િ䴛畯ᮨ㚧䮁ۖ耄㜁狛杝ⷅ㿻屘㬤㸹懒䭗ᒮ⼓硱獈敛妭䊒㞩婯ᎍ矆琍㧨ῖ䭜䗡ᠧ⪛ᯉ筯ℊ✹ᵌ䁄Ύ牞⼘㧮㕕䮢灣⤙⹑灖猩瀹冿۳ῧ囙㎯㴖圍䙉杕Ǿ㲙䩺⇿᢫⬟杙瘏⷇乲罍Ӭ⵱⃘䰅ṫ䌓Ꮛ縗儁櫷百㐄德䥻渌Ὃ㵪坵㵫ᬆ竉Ỏ痬啕懟帎繇⟓畨寷〉氠ન㙦箅⬥䛏㘵㯺ᛯᬖ瘥⏙䭹滐唗ً巪Ǵ烣㚺緱幧゠悙࣪䫁睃㗺⏵䩑炛᠛ᣥ盶甠䝙㣷⬙睯㼘玿皡㒍ᄙ⡄㸻癏⦛㟡⸵熔Ὑ䯶廧獧㿉瓹廡呓๘⍬暤টݹỤ䆝睇Ꮊ⧱䇡㇇ତ᧽㜃烯ᴥ⟩Ⅸ຀俻柮⺫瞇㉙㟩ᜃ剭㡙׷䅥㌀洤歺慐珏࿚俨笇瓋㫛⫺绺炋Л痹囯片㒥罢湰ሠ大Ꮸุౠ勹惥㛱౥㒸僭⇚໥ਤ屏滤噛☦任ķ㗠䷹⏫ᒲన様泹᪒੯⠻ᑘ㼚೰䀦啡䆀ೀ洘௢憂炧♻嵼庛畽Ș᱓⛮ཧ暸⇍猰䞘Ɏẅନ羘ᑐ㻵௰崙恇暵又呸ᩉ㹚෯⋦婎戋੐䃙૴慂疀磘ደ绕爈䌙ᇯ䈕畠嵘⿣慷痋⸘痱㪚灗ࠋ੊ㆽ㞟㒺㿨ᆶ䇄‛湱狁ീ泤㻲ᆰ㞨䙈恙乭ཌྷ≦㛹ᇻ൨楻前ġ爯᧸灊瘥ࡀ䅙ࡐऩ瘠窈≁ㅍী潥㑃㈌煯໧䋭入獘笤湆慷౐筆ᱟ䄭瘸噚䑘朂ഏ㇛嫴兄睈奚⩎ㇳ皈碹ᙕন僰廧桓ㆨ䤫㔧槥⧺ဍᇧ乍㼆๕㭥ⱃ䇽஧㜥㥆幖ค緤⫭⸺熘帉幉竞ഘ凚揬⦆牁㇪ⷪ⥀ࣄ留≙㈐䶤剄䶣溪予左ㅘㇸ䫠䢙牟ਘຯᅅ⑜⥒ൄ硥⩅ሒ䴧᫥㏱儴ལ⍅㕕ᙌ䤈䗤㥜榛໏ᝦ湐ㆢ೧⣧㇨⤳༘柇♂਒૭⊧啅√๸博绯儧ප熅⥔夫盯ீ䱟⨆䱔妆㟮㧼䷿㖄楞准俌婥َ榷燋㘋㱞繏吐君孇废਋܃ࡄ ϱʇ僦温ય窖㎆搹䣭䇜඀ሙЮⱮ氻႖䲨恮᎒ᙦ⓪冱⍳ቱ礔䪂㱿ᮎ☨亐玉ᩙⶩ俎㊹ᒉ狭䧅㌼᧩ҕ慠揗᣹✖ᔸ捻ឮ䦨癤劆᷹㶅癱㉕᫁䑪๤縌᪥㻩呢叕ᝩ䎩䏑捭੎汊澪珅架䭫嚕參Ꮩ㜯媇䌽ឞ瞭㪟䋯ᘞ玑穳猝ṩ埯lᎣᬱទ纒ቃ᧥澖ᆀ௰ᤦ၈♸௣枡ࡉ凈力歁ⵉ宴ፉᆥ㹑噮匸忹湌⹻͚ᎊ㍩䯚琖ᩅ䖗ᥦ≦ᙥᛯ㟅୴剩塋ቻ䰈彑ᳮ珎披᫥糩祣ኰ傁ᇮ于吘坙㌪ॲ玧⡥ㅌ垦牂唁⣈䧃戽႙垩碑狽ᕥ珪㬧糏ᠩဠI瞲瑧暆㈲綾糤⒦ん䙺ട晕㙒夽㊲ᩆ⻪Ҳ䳎筡㏓侽劤ᒙ㍋咳悮᜙⮪她ヶᇒ⫲硶崃埵⛲ㆴჸ嘪㹊ስʿ䒆㥊妳ᓔᗪㄋ▶ή䔑┋祹狾㨸㣊଀ጕ筒㋊䅳强呺₫紳嶉ᖿ庱䵿ዶ啚㷋စ礗坱⸝庸Î杪㷫Ʒ劯擭⣫憿ᫌ⧃⋪熳䢻ᖧ况䦹ˍ咝㟝⹾⃰㠝㤪᮹۞㗇哒ᝲ⾘㚐㼫ᐂ䛨咂⢂佲潘圃下᳸✎㗡⾊㶾䫔▣㒝ഌ哐吶⵳❲ⴐ㔵ビ㎵⪣⑵㣜囹峊暥㬃坴⋙㟃㌻伽䛥ᓚ⏊⩰✎垕䰠¾䳇〭⚱䍻㦁媢Ⓕ㭺䫿ᕭ⣓哲拙嘞㺺}૆㜧喋㙶暧ᖕ㢣捷⊳㐵ⶃ⪿ⓤᜋ㔂ᖳ᛻֥ㄽ仺䛔痀⁲渌嚱⒚㧪׶⛔單⦪γ粣㜽⡻旿曢品㈻ᛸ䬳䛣㛺ዲ଑ᝃ㻺㲰暵㯘◊嬆櫃昃㷳䒼༕ᝧ➺ƶ糪㝭⃫徴仺㓇㤣⻸朅埦⭛ོ⳱癅㡚⹱囸眫㍲˿壁琽⑻Ẇᛋ噩✋໺厊囫┝狴洇哗㡲秴䫺ᖗ㰙嫾䊱瘮ₛ⁛抾瘙⭊厱㚵禵⪚塷ې೷⧺䁒皨ෛ㖚壾庼㚏┓磺土㙎⡛㳋䦀搄僄倬⤺㈈峅ٍ⤬儲ễ滄Ɔ䯠ᘽ浉楶ሐ窅ف癞䣈С΂傅冽ᢅᩊ㺍ࢀ䯅敃ᥤÈ畍♈妀䣌哰歂怭䦸䮅欺㦝䨼䕴癞㥫≼䨡洃㦁⩧−悹漘ឳ⤚༏勏摂㭋䧱粥坿㵛㟼望砄㶻๾漜疝⊊䗻嚲瘅㢚翳㛶⛯㌃㝱ጀ喎㉆䷼沷囗⸦⿻燭㞗㠋掱⼞産㛚ᥛ绯皯㶫揿䇛㞵㋚⚿⫉㟑㼋䯴權ಛ㚦廵␯䜛⦦橼⛿◟㞻傸৊㚿⑆䢆৳ែ㊦㟼˛瞽孛࿻㬮㕙⥆ࡗ熭䷄篫ᡛ⧾砙‧㥐眙睫㆚ᑐႫ᝗㲂ॷ皳亳ⴆ䡕䇓嚁㭋桞㜃㒟㦫۳犩眫偪㵒ጚ監䐦⎸᧦瑜⒇箶ᨇ⑬祫➵秀䑾ず絲缅ಭ㒌㹜䧢痻多৲姰朞㱇⧸嫜ᢇ㜲歳代䱄枚ぺ㨊仄撛楕㨓什窚㥒∞俎娆෸旈๋ⳇぜ绎ⴜ枷亍㨌ย瀺⅘Ợ斢濛䃱槝▔炦Ŷ㣛㘔罆௼䗥圎⨃棓㽚൉⟺㣝᧜⻬獫獘㻽ᕌ攛䅛☕䴷⢆䭳妸丌戛百斪䱊晚୒榱笅⁷㳕䧸⾫㑶曔禫⼴羳╓ǖ朂狇擘䈅⸪慖൑喬ಣ㍇ⵖ挏瘀罷Ᏻ؁ⰵἇ䁘秚埢懋槕㗕盺粆㟍䗦༼漶㵿磢⹆䐡䀁༟禭⽗㽙◯⽲篷㍱㼚⵿⮆兘෬眦湆俳䶨氿❪罵䨞ⶶ穖㫔㗊瑪愷䷞ᗔ泎擇偑禵㠖睗峛ຢ濦拗䗕绲瘣夗繹嘃㕢竻৒㗶涪滛摙ᘖ滩⾒帱弛ⶏ㱗㿇廙䳅⩖ᓻᶸᩇ㑇௑娟ⵒ穇毗䔕埤愮㑸嘗瞶晗᝔㶬唶梧ż䷤⻆痖ཹǲᓪ歗ὔ症涱粣⿝嘟៊氚䛶⺿洀瓖竚⪣ⷶ溯䛘淵晑旗悞Ƿ䳏⹫⍕淬ⴖ懶緘䦡氧㖦䲂➮橛䢝笟ಚ爢䅗ࢥ潂䔲㢒䗜᷎斷筚෢䒒浒㯖痝淴澷㫕喪Ჾ漆ಙ㷐Ḵ橫ຝᖱґ戗㪝揨潭侯Ɛᐝ㙔瀖⊓␗瀙耗ᵛⶸ㓩懖↛⫋潑翶ᷓ↭ἃ↧对珤᳚櫇撜儘璁暷㚔䢧ᵪ株噻姢᷒緮⒙笇滁杺纑ט瀑紋䚹㫙ṃ⪯埒叻濑编淹施圎栋ו䯀ⷅ籮ƚᏠ⼀李㗝؜庾矆ₒ䷥ᾥ榚⣞ⰕḾⸯ喐᯽嬕㧫㞲■ֹ敆㏕㐅修暺皒㋟⹥每玂媭澡ⱗ狖小‍㍏ᒔ樑彅犏䉴上皡撦Ⲓ⊸啍披㆚寲᱅悝罚㛝㟈➎௳缘㲾絎籿୉ẽ汻䂔史ఴ愻䪗擛峺戏廿Ј㼜㻎叓斿屍亖㚐ࠖ弣珏ᙶ޾廒愇綟柡崑緷篚槸潱撏㒖㰉崵椺䲒柌㷜獗䮜篷瓁煎౱ᯕ⻅擖⃑䯍㶍焏䘻䮳屎⦾㎑㸂延㬎⽙柈ὺ昮盛柇嵋明䏖篁咝犖䎚埬⭕槽ⶑ᠛ᵫ絖亝毀漕慿ҵ描ᱻ柮㝗䴌屛攧嬜ఔ㹽擏ܛ䏈徱㘊⮛⯢㿍歺┐⫔౳沚箝⟿汣㫗ኗ䰗㵭禒ថ及缛戮㟚䗕ᾓ瘮∙櫐絁痷稗ޠ伝毷挞㻠㷳㦖ஐඬ簱繾溓俧渇糯ᮐ䠇㾞篞⤔峠ྯ毿笕㰖㷖犞૽௳㶧糾栗禵Ⱒ总㜔Ꮣ⛷砽毗ᇽ縓㯻።屋甿䟾栙ช叔ส⪉楓⏌⠔⇰㭫敃献婞㉺搀⾶⋁䪁曓㘽⨕㿿溜ᱼ焭䎊⎹挊㿗滨礽⯿⡌భ୨㽛綿烧嫚砦ᜎ羾ḭ箍⓿ⱜ⸕翴侖納甏妡線❄恫廧㨡潻㧼ⴔ灜笷綗猇䡞滸倳厡Ṥ氞䓟㠜⌔၉Ὥ絅矪䛞傘仠㿋仴ҙ恀狜䔑⿴徕㳈狇凾灻䰂偸囐ڐⷠ䚌矓灌漦嶘狗䖡佒ԉⷐ乷秘፯⠣㈯^₢崴࿟喾⑺䬋㮠㺽夓斫㚼㖓塜Ὤ˟极巐ⳡ੢⤬䙳ဨ捲ガ攫䢰掑ൺ⏉࿤椹憥ᥞ䚣㉈杂〙⩖´梕॔㍡ݤ崹撉⤷Ⅶᡌ䨈⦭⭇Ⲳ桭䢛αᛦ㎰ᲂ㥂愷፤䜃㗨㠯潨⃩哉ㆋ怎ጤ吆とṒ穸ᥠ朌儖滦྅籌獷䌞ᤥ∴炛䆌ڛ抰䨵玓牭罚緪㔟䡁䮛ႋ㡩省ؾ欀揢ㄬ可徚㰧璠⥁ฦⰆ஼ƅ㢄ᅷᙢ媓珲炡㴔ธ㼡ԛ⁌ぶ๻穿⚅᪝搮㧴ՊΨ爘⡾䛛5犸溺窢ᮓ㏢笓䷭ᄉ㷾〨㊱㰤㜆緘ᙠ䓘ᗿ㑢㸗寮侊⇁吿唾暛ስ炆Ẩ䒃⚫ڣ䠭盷჎㘑こ忌扸䴍熶懷Ԍầ⊝笯扔惤ᗬक़㭂⬧䤵巎㹷иᨰ斌忕㟾卤䎕皠㑎ᥧ฾撝㺡ղᰰ翣㺖毯䣤㸉ࠤ⡱थ戹ѤŠ㣜᳀篣㚲≞睹緒୤⫱౤䉅䒃䈀㄂Ḇᄣഅ竨焉㶹㍄㴁䖛儿ん㼇竴⿨撢㒯罩䢷⏝玔ⶱ᎘㤲Ⲛ婚䔟湸䩽攗ࡐⴡ∹ଳ塱昑搿᳔ᆐ奈᥿㞢䠅䩝洹綣瑬㑞ᛦ唼᷁亃媘慛⸢⬖扗ㄝ≗瑔㄁捧ะⱫᩥ䜿歠痃琪䡓筀̥য়庮㫦 ᾢሎ䕖ᨈ杂ᮮ牚澟糛೜⤾௥媎ᖤ企䑄Ꮟㄜ掭࿾ࢿˇྴ⤡⫛栀岀幼䓼Ἷᜃ㢨ᩘ䂢⊷㉄ⲡଥ䴶㢄ụ䝆᩸盢㲨噎䢰⎣ড়⑶㯤夽⾳爞Ӟዸ堜⥒◷磑̠ਜ㫑㿦∸Ნ⇣䙦᳨嵂ㆩ䙽℈ᐈ㖢₩粤আ篑介䚹激稂梓⿬⽣ᐮਧ佑执ゾ޶㹧窍⚠悢涨繛磀挝ૻ䏡卹䂰沚䥘笐ὤ碳౬᝹䒮፸䯔⬑㻤䀾ѸƠ✑Ⴠ椂劫䉂擩綤䴖共ᲧἈ徺ㆨ␧䒀樲㦩၍Ⓦ፭ೲㄞᬥ㴰䉧ㅥ窱᯸礳Õ᥄㽫汇੉幉ཧ㸰折⥕ᧅᎏ᠂ᄩ㥋ᔉȧ়嗾⁄㸏批۩ܘᠴ䙌な䳷ⓗ硐ಲ㬒㯪㔺᫚焮ѥၠ疽䩭湕┝搓ࣀパ㱄伳傋ㅖ䜞ᰨ晳䙪㱕ྖͅ吒⮡፥ષᖩ⧾䘜ᄈ僌ⱶ˴ᢧ䊊䭖䌉湆㲽槗䥀✙Ẅ滳椫䩚㼥⍚䵠㔑ᓤ㓊⩼㫨▆ឨ娲䚬剤棣掂㞺❩濆ࢿ劍儺禱Ổ偽㖬硜㤟᎗甘⥺φ沷穣䧷䑵Ḇ๵ᖩ៪瓮ፁり⯩❦ẻѬƈ栛朔戢䅬絛⃦粚俳䦑略␈᪉᛺䝍Ⴤ棜笩湘ೝ捡䡜㚉⏦↳₂榖♀悄玳汫捕䃭勃৺╡弤ㆻᗖ㛸攽ᱯࢢ渐绮ⳃጫ玒✉竅ܿ㪅ᦲ䝳ᬈ䯳ᛓ䙆㣭ʵപ㸩㟦䚹䱬⋱⟍䮸瓳ᙯ͂གᵍ༊⦉祄ᖶ抁姊婋ᮟ㋒㓩孒攝单䰮㩹徺熺犇焤枽ᏸ喂⇭ፎᬠ᱉丢㋹淇⎺嚄ਏ⒩ᤗᢳǬ⹋Đ璄䫴Ⰾ੺ᚈ剠夳┫ᕔ䣒㍭ቜⴟ㉎૶㕉扅柪媆㥉擶ᓌ獲洐䅖䓼㲌䡮✹Ⴄ墿嚀秤晃ሸ筬Ⴍੀ䎉ḓ䪮㫹挆庽ᱧ槂▕ᴬ灥㽮歝ᣄጕॢべᣇ傱殯如摣᷼縲㏫ὔ㓟絣䡦⣹आ漲䙱㦢⛑斄埢壩㽏崄物䪒㸹㗅㾽㩦㦁䟏ჯ㣃䑒兀⓶⍀矆ぞ㌅栄㺂極昴ᔌṨ┮烬傶䈤Ⓢ⡦㪰樺ᶱᄕ٨擰倀⑋棰承硚੓䥤㔻ᴡ凈摺ᮬ䥒㝩ᕆɤ抑䉽Ҹ㳦榦屭ㆼ戕क़擐滩癕ⱊ牯⁜㖔௦⇄禼຅伜枎ዼ丒⃩⑬ಧ猝䰋䆉ᚅΰ湪槥穽᳜䔲染᥇㴟珑玮㎮ဴ嶶⪟㥹⠦᭯৳嬔磔沾Ꮽ䫾ⲙ獺偰੽大枷ᶢ䦪慭㽗⣆狔⭞劉渚ゾ䙩ማ笁ᔜ熪礬❘⽘㊩䳑㨥ᇥ刋繾⧔柼⻌䱽簪獫኷洇䲒↙岵㱴矌⅂䒺。即䡉㕑磻㏰⳨⅑呧朾኎؝⨭䗬柼牫ᣏ䳈叏䴖㙉澇抻癶䧩⛞ቔ祳㒩磅㊱獃䰩⸁悷ቶ揕䧥✗ጂ箂湏捍溔琟ડ㱙ᠴ⹱犜հ䘑Ỳ礓Ꭻ潊Ӧ㌯䬚✥枇ᙿ窅禠撛ၬ埓淯当峧犬⪦⩹㿆方Ű稀ᑝᗔ崕疩䝐唇戮⺑㰅〵ⱺ㥲刽章垲嗫姩ᵷᳶ䪧灎ℵ篧犱ஷ☛暀坘䖓䟬ೈ䬵掴⭼ⵥ熶堉兵秺ᝬ宜椣㭈╎⾋ɉౚ⿙⡴Ɒ楦榻ᙜ吲䴳ණ兕ଃ狊⨔㱵䁤0㚇稘嗊囜䭫ۓ㓈匂巠亙⪵垴㪾禓ᦙդ削排᳋糊㊠⪆⨥⺅̴ᙴᖁ旿ᚪ冴䱋ᣎ罒䓝⯩⥉㈊嬚ㆿ๢嗓朚ᾲ䐫畍歑梯⬀⻵㎙嵶汸䖎祦嚷ᜒ硪Ὄ䓗哕⊄ᖁ⒅ᤙ๸゘樑ᛗᢲ曬糏䳉ᒷ⫱⭌┅喷渼喃ᇃ敪巒䳋㇩⋘ʰ毂⹙㙹ࣶ̾喛禟䟺ᰂ已㫉ዛ㴝Ⱍ⦲寅摦穵傒冊桺偺嗋ፊ狎檾⬂位⧵䫴ι涅嘆ᓦ垪䄋ৗ䋏፟犖⤘さඅᱻ嵱攸垦坲䈊ා癉猠ጎ⢬∉剶佼⥲ᖊڤ卪彪瓉惋ᬖ㊓⠺㛙唷殳ᚒ略囌揂烒積ୄૣ௓眥ⓥ䕵搏䦂禧嚨ᜪ礋瞨ᫀ哞⬼⿧䴭僵ή䖜̇ᔮ廒愊擫᭔㪩⌐渦廥圫❿ಌ焠㑤床埪㗌ᛏ睻⫽搥ℭ༆剷᪚◈㚄太乫࿊䛔甀ቯ⢙䥕ᙗ⋌⍥▊毁双䴻㷌忼䛺剿⫵ⱱʶ㽸卿啟嗳ᵪ媊塈曜欀ᭃ燎㦵奅⓴殠ᨎ搩傱㷋䊎˔⛎狡Ⲷ㒭⻷嵶妍㔻ᔟᢺ縻Ꮘ㣝嬀橁⬍⼕൴ὴ୯㕸㛽᜚捲揊泀㎓殃ஃ㻹情ጹ⹯൤☑廟⬋ʈ种ঝર溕➕ᣕ睱抔ᕫ柾奬䊺䷒⧋ᚠ欖⨡㩍罖䁳⥶㧺㕔密痪屮໕ᛜ爳ⷪⷍ围䉳䭸╶㖺勈涻垵ݾ曛䤋䬹⨭杖繺玉⸎㟎孒朊喎滇崊檪溳ㅍ孧ུ掀㇪㔐ᗶ瘋㖍廏圁狩獮✵᮶᫿୸嗃㗦壯㩻䷌旚㛿殆瀝⺕➆㄰ஔผ㜍弡Ⴚᖌ⇛曰⩰氓㉭䢗睳厌䶅筃ᘶ申⵫浊ᚧ媚檛ⱕ⿗㜍汵㚾啕卆䥴⏏䛟盿⮑洉ⴥ୔䵾䵢洫啍吱ᅣ᱕ᑗ䌪䍊␱囄㠰墧ᄠ䖐惔䭢䰩攫烑⑸⯜寁ᔲ㡶᥀懲癐奲˚挨䣀䂅䣆೑䚁ऴ㱥ᆂ慪ᯎ䵂粫欬⣓ヨᯇ㊧Ⓧ拵惶溇䶮唽塊䵺䔋㫜眚歑楒㬽䧗䋶㎉▷垴労煚䎍㷌猗寈渫㚭ᴇ䦼▃ഹ㑞ᅜ䪊೭㏞㜙毯ᑋ㘹ⷖ批散巼圈弮䢻㌔柸眇犏ⴗ㴽䇔緱ᖈ⸞癓劾宊狈监眔⮾涥ⴉ矔䛵卣ⷭᘹ儒䍚⡊Ϝ會⭊畕㍝㕊㧴◐昀㞓ᎎ癫㨎嫇㚢竷⩏⚜䫖ᇼ䎖䥈癴唆絻徍矙國嬎型‥啖䏾潩ᵧ呅帎刚緈ᧃ㳟嬳栧㥝䍷᧶Ὢᆀ瑏涾潓泉⻕㻒尖梕ㄍ⸗⫲㮅㷜㖛坴縚㥭ś笄殻檾㹵㜔歷୭絽瞳叾䲚啫䟞䛚㩿樿⏅✔曲枘綌癯埇ବ₉羺溭宍橿‣塖௿Α㵾㚷庈爂ኋ濍ຣ稿泇㒽㠭ặㅹ綱㓗巶橛㶎忇۬ܬ倍♣縮捰ὧ畇畜塦椛⧏⟖䫎᩵ฟ㵥೤峱Ֆㅌ൛囡䯚怿ៃኾ܊櫮⿝焕⻴佥ᕗ㫪岡殚Ἃ₃廏⫢൵⻣嬕䄿厍旟㙀卝⎦ᆍ㇌䇏笽䡿媝ᇻ⒰玚減砟匦俍斈濁ຮ۲⸓㛡欭᝽⾛䦿㒀㽆檧勋插㴝䫼Ჰ汝㼮㬶箙ᷱ畅增呔倎Җ❄稨泅␝䴯䡑侘᷉䜐㒱瑛;淝㻈旲ᵘⱭⲮ⿵þ⌡ఴチ傦囪䷔冷ߪᢰ权Ⱇ汛㽬༘͘㍮壺ਊ⃈䇲涎檿䵝溯㑝㎂涌旝昦籦ႏ傑㺩䮲ᮋ喣㒬䯾ᣯ䷨瞄㻆扦⾎◚刋ઐ喟㷃札ၚ夁ᶵಌ〩䔺⬳咚哏ރ汅㹝ٖ๓䝭淂ྤ㨞洊儻䅂ົٔ⪀敃怯᷺æ⌳ග㕑姺㌽拓㈃筢ᰯ⏍䀵ͱԚ挾ཨ㟌沧㠻ݐ冬㬖ᨨ棭抬ฌ备⎇๤㈴瑧圾ⷕ㚵ఇ梘窱Ư淼惺総ຬ㼑丳撹濛熮瘚ᰘ燃ڭ੖棸⍊㐳剦摆沽劌仙ݎ⨄漝⚬ၰᔁ匬䵮儱癇抽抏刜☬ỻ⣣₆᷺ⶆ綄亜㧉敆㨋炗䦽䜉ᶟ⧣㾙Ϲ殓Ꮖ仒㑤稦ਸ磆弛篣ᩅ┳Ⴍ⍔㔐晽ඪ㾶絊ㄼ᧥㛚ޞᬔ潝᭴懶೑ᎆາ㈑剛䆺Ⳛ㇐枍ῴ憃䌄䑒ᾌ㍬䵾傹俧ㆌ碊仴栒ợ⎳䔯篼棣叠伆㪑䘫ᚈ岝仌笑ᷨ樃䆭ᕔè搃䠦ヹ眛୎૕㧻݃ⶠ濽砭ᙔ枒ᘂ೒す咦ᚹຖ㇑柃⣬礳Ȯ児澐緢亰㖩䜻怈⹘姮姙汁➦Ճ秵⤵ℴᒫ弗፨ጋ㒮䋁䐔㏜䖥⤚ᗴ᤿ⅼᐬᏃ᫛䌬‹׍㩬㗷㑥綗䑾煜慛፨媎掬⬩㣭ㄗ೫᧴拓昔絟禆獊侎㙑竆䆿溕檶暯ᢼ拳໭䥼捦Ꮶ䵾㿹盇㞾䊕᳨笁ᾶ☍䵶ɜ僥妢丣娙灚⺹纇ড䬔ᮅ₳枯ᐊ・搌༎㸡䖛⠺劕娍䟻ᵜ硣珬䡔⍩厊㞩㕱縛瞹劒☁嬈民⭓嚬獔瓵ܙ仚㡹倻ኺ೎䗯♏䳌斝෯ٚ拤✆ฦ㣹圷➍ڗ䖫將䲬椃ኬ⽟㌈䮮⾜攩䮶㸻檒真䜙ᱲ恅᧭糙䓠⬺ⷚ㗅䬆嘋⺑⧂⛗᮪结๎ዕⶄІ⻅㚹䒆ڽ禑ǫ杼᭸朓杏竚狥ᶓྮ㴙縧個㺌秳᪦孲簓ޅ櫙⺟獙啒囖緧斸䖑䗘▝ᥐ翳癎኶睤Άⳅ㯉強湸ᓅ圙᳛ᵲ挕㣭筗䬜܃《㥕給╼㒓᧷染ᳪ旕⟏㋾勺歡⹤巅曺䵺⥈ㇸ㭲ᵴ棫ໍ睕欅殟睽㸹営䷌Ή罛ើ希摝曭ፔᴉᶳ⾀㿉泶广綇昌㟢嘲潓兮˟楦歁ⴲ朱价㊻涒ᓝᙴ䥚浳㏌ⴱ㬛䍝⿃㛹俶͹厄স朹ᣟセ㛧፞᳷氐䵳吶忷獸΍৳篛ᨲ〕׮㣹㣢疰汐㴭玓ヹ嚕喦ⴱ怆殣帕䛘欏⮶ⶫぅ堋㙿㿘㘐⛤忪糳富۰眚⯴痺㾒䪧璾ⶃ↦㞊弦曭ᚌ䞋㤛ᯃᚓ㙔笆⵽䖂渘垬峐箣完磒ᜈ琜⽹㣑䂚⇹皆ⶣ昪墺棋ᯏ卛㔊孍ൠᅍ洇浯᲏ⷅ暆り歛َ॒磡䬨滇㒭䦶嘼枘ⶲ㎖ 槻ፖ᯺目⭃⽾㔅榗὿ឃෑ㙉巇⵻檌㗜㣽ᮓ䴔帽卖䖺䞄娉♹⡿㹳嵎Ꮩ漏᮶氪偍榶䋺嶈㸂圝崾痍̌乖⥧繅涛㡵敳╿疅⶷晷巎涛Ⳏ燒܊殙㔏㨒殗Ͽ涃帝៯娎櫻অ㕙直޸㜾㉝店ᶹ㮝⇂瘼夬簞福⍺⛲寄畏㿑瞶_㺘䆩督徼正✎⡛廆歁殀ឺ烲淾䄛䶤䬩୍⼻૷仝㻹午 帝晗ዋ垊喱ᛇ外縋娍䗘圌䮽瑷〽簊䩼㪐帍㙡淶砓竌㵘㳩篭⶿㷣伇㷿➆涹矸㵡翻儿毸嬘篸Ὣ㮣泗硞᎐凂ิ㡤殳執祘ᾀݢ侅㍣圖惿ē᫝瘠忡⎦⁏ࡻᆹբ璨掊⸶㑍䆊⺦ௐ媯䤫氤僞冺୊皁㊳纭▼ࣛ⻅䡢⑂櫦቏෿ㆥ௫ר嵥䊪⺢⣖Ḝ欍忱昻棍懛ⴁ䰐ṿ㶍刮㉘夘␛瞊⣪矧ᕏ粓䈎⮘ᵑጃ䪇珽ஏ淿眆姎昱䰿ῑ廣㬥伤緦搯㟸焔緸ຬ㵚篇䐾⚓勽筶ṛㆣ悶Άഁ掩亼㪹綳䈾暛盰栞潷㵙䵗冸俥㖺嚢㰣⑇樭弋ώ挼濱㯓䆯筘慇䎾朘㫞翛猽Ґᵨ䜷ᶃ㉓尛癟ῑ搗皩岙湭礿㥐僢枴瀟㳓嗯᫾΃⏰㛠䀙殇崿᪞漇݅吼短凯抋ᤙν佌㡾戛䮿ᷔ嫫篡痟㷥乎瞾㴁禫❨㼑桛䇌乞娃᭔嵼㠫瘅孹䪎᷐⻙对枻晼⿖⾟ࠐ岒皭姮楽㴑綧噇⢱漍磭廟஧箅涟㡓罻忿㴇揪໴ᤈ氓徿⦓僡寻Ḻ縫歮䧺瞍䖶⾕㮥捛Ѿ㦐ᨙ杜廂笋橢嫼挎琌⼅庹慻ㅽ峙⼖揮彪稓綖㫻儛␆㚵䀊䶻啽᪟槻奬ⷙ廳秖㰕焋㫝⿣㡕罣ѯᆓ෸䞈幫㸓幗䗾ଅ᯼〝཭損䟭擴☒筫ᴙ᾽傶য়禌ᷟ保㹼溷૾ౘ㬓୑⴦盵綏⼋ܝ䯞伱㵇墛欼絶䗷朼箬畃痎琯奕ᯇ倍㺭瘇䥿䫑ᮍ䟷ἠ祫栮䳨ㄌ湆ཌྷƮ泗㘽ҙ⸊矵嶻㲽嶎ヘ㜇㯾亍㿽磚ݽ擛䍺䜢峝ね犏乘་㞜〄ᦺ櫛䀌➕♪柳屲紉䠎ᐍ璔紐噕㢥歷⡿ಐ䇻៰㵾甭緗拞箑޹⹗嶞科㻿儚ᗽ矼属矵皏⩘爆㰊圇㬕罻昺弅ᓸ⮚᱒秋圯㒜ᴔᮾ乮㺃筛ᎄ佛෫砄峼碻䘏檚❆篜⺧㼚纇属ᚑ稇㞙庈灻暶֍笅寊ḣ㱑祯ჾ㡜㨝柇Ỗ皣刎㙋䜏揗測羖猗㏧⾑䐏ᅣ嶳㣝傾碞娐ូ㟈㤡珷俾䊳縀橌ᷯ囋放৾刉⟛狚㵳毯㑟ᴕฑ垮弬碷穏滜侔ៃẵㅓ炗繝暘Ꮾ㭟㕞置䶾ᛜ澆㬍瘵㨕榗䁜垙粨ྔ娵绵紿ጾ稃⟃⼚怓栳峼笕搔秽〖矧浦΅媐䯘廌禕睯瘍䔐䂍ޭ渶篝熏䇴ƀ剾㩠嵁⁽灏װ椡⠂瑨撳䝩瑍䣿ᐌɸ⼟ு䆱㊒᤮✳Ꮱ㓢棣獂ᔄ⊭ᆸق曦㉌䷿ᢅஒឤ籰痾䑋珎矐៨ⲛ練忟⡳̃⇩ẝ稯癈㹅ឿ瞮௒㼁㕽㲾౮惘‘Ⲵ燄֬敝䐚厣䣊㶱㧦ဢ岎杄᳌Ồ宒ᓉ澫↼砣⅃ךՌ౷ࡪⅎぴ吇ࣕ┈֥昢†Hᛀ2䅀ƀሣ<⠢䣰Ώᝐణ⻢潙ᓔ吊ডថ࿀ᘼ瘺惢篲⿷⹾嬙Ⱈ寽㿈爷緻剙䈝㟖Ὑᮍ淏ⵟᒖ䮁Ύ绪羻槾ຟ勐混₥縰ㄲ冟䘘屄徾ཫ癢᳟㸬Ⱀ刣ⅵ磷歿Ᏺ瘟堁弦䌻煀⧟ᥠ尜䩋㹐Ǘ暴㮜ᬜ㻼潏᳛窋泽⿞☖珣Ẇ繓牏ᕴ嬔濢ྈἩ煵勿漝伄瞭並纳扞毨(ⓕ᾿␎搚煬఩綳ਆᓞ≁䰜䉠ၓ笷ॿ洜嘗 忺簷綸ᆞ☛᠜濢ᣋ秏浄笟܉吊礢ิ㋿䐜䒟樌⇮罪碫掏楍ⵜ翮澖庅ⳇᰍ燒櫓䤏㵖爝狘ទ㞄ᯥᔲ美橂紗䉇瓌ಿ埱⪞妜㰛綄栌埰羹咃缙紕禿猭ҏ䓿ව㎝繣〖ိ㟽桍㽟№粁䩛睋潗䔷ގ櫝⟚吱眅䗧䞣板绸哐ᬰ燔斻幏⠡⧼渘㆓ဈ৲⟓㭊ْ㸚倠Ѓ䨃ມfᕵ縲糟䂏煁ڿ䬠䩌ᰢࠛ搨ဳ埨䁡弲ǥ糨ՠÀᅿ䜐㔡欝㐥瀒⯩㐯㱎偹惌Ⅲêΐዠᔴ㐌ᔣḹ吪⠁偅ῆ羍Ʃ֮⃰↠Ř᪐⫸£㺪壆怷快Ὴ弣ƙ粬ط畐ᆟ岠禞⨢㐦渗倰ᮠ溸徟₎ɜ֘ླ氇䥧˾来扚䠖ᯤ䷧䁯罿㺶丄孭㊜榇墷㸾捔俻怖؉၏埜睉ỐɈ禱成ᰈ俠模梢掰〮瀂ࡎၫኝ纩̬ڿ煐ᾚᒠ榞ಢ堚⸑堻㿮徣䂰n͐ưɈፈᏠ榪䆜⸥搒ᙪᡝ㿀⃍ƸφՆ䃥⸰㌈ᑡ箣Ḻ戭栿ࡗr₳绦ϯ箸೐ᖰ㛠乡壠㬧㌠ᐰ㡝恱悲䈔峪Щ皏毫䲛㢡嫜尦樮▋握偻䜢⹘㶤؍燭抛囯ᕎ㓜ኸ⼑໯ၞ㿖⾒溏榦֮ⓘᨰ㛆ⓡ甜㌦ࠣ䰲埴䡢悿䆉̞ڄࣸᶰ⺠灁ዥฤ撧氺灂࢑惊䩴䎊ヲ༸ᝨ⡀淡ཡ㒦ᅄ㰹ࡊ灬ℑ碬䏀͒඄Ჰㆀ濡喢ᘥ㤬堉塎悖愞∂ᓡܪ่ነ⣻ା⠝䴥擵䀊硴㏗₺䅿紊ࠆ抋榧䳯₡䀣șࠖ㼆K傛㼲ỉ㳨礟劓摼ᱰ粞搢氛攪ᙯ⑇⁢弯䈚А֊྄᳐Ⳡ滁羣岦ĭ爰恀⢓䄐ℶ䋥ּ๿撠Ɀ㒁⥣ࢱ挫尲ⱌ婂僋偑䏢৊൅°▰犁澣⤥匯␷呝ち傾∖ɭڢೞx㈰旁䞭嚥⛑༅䝧⟟僤⇀䳽媛炀ᩘ㫅ྞ᪬耚㲖清䑕䟐ě⛂̨竮શ搸≯⅁㿭⅘獲䠤偕攤カ䅱䏴Ӝའፈ⪀峁⛣䲥␣㈱汉䩚ル纴˓֌෨Ꮠ⾀䮡အܦ䔨㗥㱅㾭焟Ɨ䉆ўࢄᔤ㛆ᶁ枢㖦㜕瀋ᡅ墋炴戏䉶֞ૐ᎟䣰态ǣڡܯᨲ᱃⛙祇㹠ϰ㭮ରះ䧰撮竜帚ᬑ⸾煳梛䞅㛍ϧ㡅灛搣偐佡癔紤搭潭࿷晐归梲䌀䙶ঢἸ㵖ạ喝桧嬮္汓䡯ㄋƝ䎭бᏬᑈ⠨䣁⡣ឧବ›ቂѸ愑ᇑ䍄䝶࿲ḆĨ狁㇨漤ጭ℻䁎⒁ìᆿ䋶ޞฌᶸ㿐窱卢䑥㒬ᘿ໩ி佶Ŗᲇհ炰ᴈ㺨砞㝢䱤慔ፏ㷥濃眰ǘ䏸ࠂൃ慡嵏⨁➀啰᠓䪆ɔ塪Ëᇲ䊎ٞྷ浄ㅐ沱㛣๤ᒨ縵汓᡻䣿憜䍜䐡฼ሤ⪱๱͂斦漪ℿ礪塳焃ᅐㅌ䑖൵ⴘ⴨祱ᒣᕥォ㤳䉐桰ჼ慾〉މ੼ᄟ凟₞ણՊ䐔爈ᗻ䟊ჾȈ䉸䚂ঈᅤ㟰坾櫜巙侗㼌ౕᒈヘǶ煺䞙䌲᧴∴㝱拃ᐐ撩Ⰼᴭ硸椇ᇽ䍼䓉ྒᛄ㯉ڱ䁃䁤璬刷剕₁䤜儲〉䛡࿚ᆪῈ䖁䚢䍧沩ഽ呃䡦ㄝ⅟⌊䓭఼᝔㟨竎昣縚ᒗ娽ᑹ㞦棵廈淖䚟㙢ᢛ噏㙁㚣ᱧʬḌ⏷䒎ⶃ愣ᒸ㥽猁䰥䢁౮檥ၻ塄─⟽瞨Ὢ䢰灸⧯玁⏰啤⁞⪝㥙ਔ咮ᙐ厣ὓ౬糤⫬቗⃐勇ɞ㚝ł檔寂琯俙Ⴀἐ͡䜘༦ၔⳔ⏱ᑂ䲤嬭栏቉ふ⣅ᇿ⎐䝭࿟憦弸狱䃃䟛ອ亂寥ƭ答↴拷ࠛ玪Ụⲧᕖ਼履ǐ耎Ꮺ⼸Ǯ壣ڼೳ⶘㷈搱ᢂ㊢ⶬ⌰㿶汥⤛㈃⋞䙭൲ᾤ㗰嗁䠜Ꭶ珒儷屄ᑲᄓ漁≫䙑ఀᥦ寝េ䷢᧙Зහ㩒ᱲ⽰凧㳄ۓ੍杀⢶㣑ⳃ⁤䶩శ㙞౬౬爏̌䐿牟憤␈畱璃令猭㬿䁿撙⃯ㄡ㳛䓵玼᝷䆐嬑ᅃ⽙ㄐ渿婇桨䃤兛扮䚐५撘⑐篆䆣䨥䞮刱ṗ呺ಉ燖⏍䜀྾ឌ❰瘱cᣦྫ㽀㷠ᒛ㝀凴⌹䝧ூႜ↨猁䜃ス㜐:湜屧⼤兂㱧禧珓愿嶋㧾䈂⒤⼩̼乜Ҋ㣃ሉ扟䒵඾ὐ↘庑係㕤ㆫ愿⩟璎惡↠搆䔶ੁ᮴㳐少ஃ♤窯✷ٛ䊒࣌煴᎟䛃သᐘ↤噑䉂㣤䢫礲œ㱸ӏㅷ抝䚳ఖᡃ䟿ₑ縣耚洮磊๊⯚ӕ儰Κ稑ະᘛ从⊑慰㝧繣崾㉋咏Ӈ凛硾䖜෮᠜⊈䀩䤲礧ᡯ昼≙咗䄇焲䍿䖰俑Ẍ⋨䑡竣Ꮶک伵繟ₛ梺५掴䓏ऒᓢ㬸危悃ᇘ㞭䈰῵澲⢲ㅈ㲥㦍࿈ᧂ⧘䂡噂⑚眓医屌䯄Ӻᆰ̛䟿ஆẴ㋰⥁ȳ䛤㡫㔷䩄ች䓈ㅲ⎾䚵ඌᬲ㗤䆑眲⻧缩ズ䥉㡵䒨⡖ፔ֏皦ᮂ∴©甂㙤⡮䒸䡙ಊェㆈ戲╭ൾረ㩤磩剃䁅愐⢲㗾ࢇ℔♦᎝䑴㑬懂⻷ᕑ硝ਖ਼䞓ܲ◲㮵㣗⺛戢㬔൑ṧ䁿▩缳ᆤ䡨䌲㉛劔惈䨊䉻ڊറᣄ⮄发ᶲ䥇↰̰㥔㱻⓻冡ᐆ⒂䓮ᡂ䀄⋩瑲ࡅ⶯ʹ硝㉳䤘䧐劫䙐䡥᭔⤴幑ಲⰦᑮ漰晞᮳ᣐ児ቂ䞗瞡ጴ㍄揩犲ᱦ⩫猇㇦屹棛焷≯ܲ౓亘⒘䭱羲⧤㩨䒳慄ੳ烐⧭䐌䐬䬱ᜂ≤䣩፣൤籫Ⓗ㩊⪑ҹ⥸刾䜤䶵ᨲ⨀偉䛣ૄ弩⪽՜⊍⢯ছይԙනᵪ㹤䕾Ⲳ䓤営∏䛿ቺ漠熗ኣ䑜䤑攋䌘䆩澂㶙斓䜿桁ᱵ棯䢳ቑ⍬付᭒⟄掩㺲๦䚫䒸癐岏椂煬ዕ╚丑ᑐ⽴朩ໃ㣆ㅯ炶॑Ҏᔅ䧝ፈ⛝໕᧒㛴紩൳Ṥ剮檰婍汭ᒢㅡ勊礏ऀᛌ啤痩ȍ㝅染砅屇緗ᔇ䨍δ嫳㉑ᄺ㾨妩徨ᦚ㊬ᬻ祆ᾱ㔖䥼ኢ⟪䢑៩؈寱樳ͅ桬Ⓑ穂䩾㓀ㄳ᏷⛂䰥᧲⣴眉᯳ヤ⭯᪹॓籡ᒣ缛勁⑖䭵ដ㧔物網淆๩凌๝橹擓⼀ʹ❠䫕搢㵘焆巃墙侩娹᳧㢅碦⥱把✸䦆ὲ㇯ಉ烣ះⱫ⊳ᥘၢ咷楪勿┲䱾ᦺ㢄滩䵲捇置⊴㹏ڕ璳⥽ኳ▹࢘ᤚ㼔幉愳⽥䣨暳Ջ᪀ҧ⧾⏯␡䦯⵬⺴拾㱣㥇㵬活畂䲟响਋䊰⟡䥡ᷘせ⢉廳䥧亩璄⑏ʏ琮ㅗ㷙䟽狧朳乤ˑៜഫ⁢ଵ䋿⍘墶પ͒㡳皶ᆥ堿㖹䌱皅烐䱀⋥ⱱ୕㇄ⷕ䒓睗⯌㞿᥁ၼ㦚୩⊰捀橶璶ᥤ㉶⛞䧯揦ㄔ猑㡲⟇䦩税≃沘䳪䆦Ꮰ智疚攦㜴䰹凲ࢄ▓梹毤Ᾰ㔊䇝拞⠗ય憂ⶔ䑹⦳碆፬ᆳ嵞焫梼爉劲枌䭅ᣘ⑬恺婳❆⮪咸敊ɾ⳴ἕ挀┍๋዆㲔浑ṳ䢄⁭බ䍎㪗撽᧳縚匯ॽᣟ圬卹䙓ۄㅮ᪹㕅塯碷৊劦⟊䫃ᥖㆈ䱁枝䂇۫犱㥗ᙿ䄷℥ፂ䟒䫃⋼㥬璚䏂ᖇᑯھ࿢㿜㣡ሕ㎤䞼࿵᧚㓔凹打䲦仪疾㭈穪Ⲽ槒㏲柛எዔ㼋⮞欂὆殩㊽㭘瓔洛䧑⋒⟥੣Ệ┬瞑ųަ掯亶䩔⪚入Ĳ匜♕侭ᳶ㼐帉⹓乇懩媵絉婵泼楔㐓┊䶭ᯖ㖼绹棓ⶄ㣩抱䕺婪㓺楼牱䔓䣛Ḛ㾼䕉囲䌇孯⼺畎皁ᢰ᥸現␾ട杼⸌孉䊒Ǆ乩ܰ㩄᪐缼妃㏰旭呼惚㝡㘹┃璅盪䖵݃云泯䈕吓䙃下ᨂⴔ嬩㩓愇୫✹睆ᙳ瓺戌㊸摉䴇ᰎ㚤特ēʄ摨ᚽуᚚ᳍焲㊒╵伻ᐊⵌ篹㎒અ䓨ࠆ湗癢欪㥓厾曍䷋ᰵ庼亊暲䴇䋫㮶ᝃ湡೹↍㊃ᅘ䱫Ⴎ⥜皉牲㨪ᅭ冹ᕅ乬値樌獃敫䦯႖㎬矙ⓢ਄䥯熿㕀䒃唁ᦒᎮ◚䷷ᄖℰ䴱ṃ䳆⃭䂴啨庑┍঳䌺⥻䧤Ṯ⦌樹㸓善䱭垱۴๼㓑禌珀䖛䦧ᄪ⟜務羓縄暪޻䙙乫㲷稂牃晫䶯ᄚ⳴䜹妓㯅穬䊶㭛繿㲡᥋犤朧䦕ᇞれ屁渓杇㇬ᮿ彟ᚁ粢㥥጑Ⓑ䳗ᙚ㳜竖ᴓᡄब憻䅃㙱ᚑ⧻㏒䚫丠图◌䞙籲⒆撨⾱⍒皜ᓡ祾ፔ䗏䤿ᐡ㲜尙䨓怴攦䮺硕⡼糎ԧ厛攕丟ᨂ㵼傥峝᷆㋪බ恟皎㲷姦牱昷䩀凪❼瞉┽搶埔喵⃅ᒖ䲧燋勡柇ര側㱢沥㫳爴၌⡴䃁咀峵׭獣撎䥍Ỿ⣈唙䠪ሷ⁏㖺䵛䅿೪ᦜ੹䰄ॠ倡㓀䚙姒ᤇ❫皿䝥࢞䋳㦦௮⣥烓潖㊔絑氓ᔄ燬ળ❍㙨哽ᨊ䖷⚥䣄᫲③氙䜪怷ᱏ㺿Ó窒峞㧱ଌय䣷Ợ⻂䠥ª獅壮ѳὔᅷ㳴楿獺ᔟ䤐尚㖜樥㔫嬄⢮⑴䏽㑾Ⓓᤥ獒៩䥟ᓰⴜ硌➳穄淨塶姰ດÈ楀牽昜䴿ᄁ㈸厥ဒ䣤≌㚼㵙ຟ̟秮匠᜘⫝᫡⊜堥ᨒ刴唬嚥捙冗Ჩ䖨ஷ擖䰝ᷱ㶜䗬抒尅㑌垺䣌冾Ჳ㤭掯朰ⴡ᩾㚌妥ःザ㓪ઽチ劝㲼䡍⁂㫃猆ᖥ䞸䐶ڱ溄֬妼桮ⲂeƖ㉧⎳瘈┆㭦ஹ᪝ᕃᩬ⬹獑俒恵ㆦ甜暓熱⠶㮿ശ㢰ۧ⩊ᬻ啂熝⋋䖭઎ជ༸堎㠲倉ಪ接䮯ᨉ僜ɻ攎ᅝ挓曌〖ᝆ⒔兙丒☶癏ᖱ⽐冎磼֗牐未䧱検㝨瓅㺪氶Ɋ熹歑⹰጗Հ䬱ᑗ痛ᗺ⪽߉㏵ᝄݭඁ෯橱匓㦼卭ᑮ䯸堈㋲居唕┴Ῥ䞏䓒栶沩◖ி晼⸥ᶑ⹌朥㰢眶秨㱰ὀ榊ᴕՅ㈺ئⲚ枎⬄梅曽Մ㙉≱㝄乹Ⳕਛ௔ᙸ⫳ᤎ⠄仹❪ἵ䑋䩷䳖ຂ勤祾䩵ᗌ⭴哔㍜噹嗃ᐷᙎ䦶♔奡䋦敦ఝᖴ䯨嬹㏘噅塅ǩᱽ緱剨f㦬੣柸⦴厹を䶉喲Ⲧୋ㑼ⳏ繷䋹䕞૯᝚ⴘ廡≢俥歂㈷敉ࢲ棉⥸狵㨜ੴᕞ⽯ᚮ㢗֑ᡫᚷ⾯皲壑㦚䔐斒ᶀ暿ഽ櫹Ⲽ箅䬓側䮱扽泒瑣勢ঢ়ఛᑔ⾜崁ⅼ䛩翫Ⓟᑍಽ煜ঐ䋗䖱㍁栔⫠ḑ㪜勩濪䎴Ⅽ幹ᣛ楺峐◾ୠ垶⩨喾㭌崅惫ふ呩岰䋏润ი᥈⩗ឺ⣀准➒甥㭪ϥ桉ሲ୑叄励㦝䨸哚⢄ብ⒒挙⢫⦄扈ࡺ慞ᅳ碽ᘞଔ啑⽍ᑑ㖪忥͋ᱷᕌź㋘ե䬞丢⩕ Ⲣ巉✜滅崪ࢶ啊䶵䣊ặ泹ᘇ捏柁⪢嶩⥒䴥࠼朴᫨ᅻ勍禋勇ᗎଢ଼ᑱ⪸媚㈒䞵籊瑷巩╰᳝禓ଛᕵ勸啾⾫ῲ⍊礵☓掵峍煲˓斜拑榫୤筝䷌嵝廒猅࣫䘆免ၶ⽚湼㋟ᕥ்ᛴ䧋ἵ‷ե㏢ⵅ╎╽㋕ᖞ䪿敎੟⛵⹒夑㓪珥㔓ື曏޸拕䚇䍯旕ᡦᔬ⏽ᴅ‪䝥࿉ㄶ叮ஶⳅ啥㌍Ở⩦栙⫇ᒎ⡊䔅჊⮶㻭ᒴၒᕥⓥ奃⫍ព痞᜵╪嵹䓊瘶煮晵Ṛປଅ⥕⭧ᖅ⼂唑㝊䯥柪僷佉䍱杔啲僈Ե⬅松⭭ሉⶊ漥ፋᴶ⥮ྷᣝź犷纚狿簎ฦ凿佢䟵␓ⅴ䩫洱ૐ㕴⬁嗯⭦噓⻇ᝲⰺ嶙槊ᥤ㓏缉䳙䆔ᬗ燐歊堆⠤屭ㄺ嵵坋擵㛍嵺着喋㳂啤⭽ᔃ⼩᱑㼺䰥嫳狵䣌⭾嫄妙ᬗᖈ氘埽⼢她⺺䏁₋❤㸐Ὰ敉ॻ᫳秅㉏栝⫟ᠭ㌪䯪⻫瑘筊ふ㋏㕭䫰⧫⮭圲䨀勎㌊慔⺪籴盈歲惋ⶌ劲喖⮑咤⡖嘱⣺憵椋洵䧊嵱⛆䕵᫨╱䨣៻⹆Ꮑ㏊埞♝欶竌汲⃅奼䫖敜款攀〆峬⇼悕痒ԩ㧶␃杭࿍澞౦㎂㩰唄庆㉽ᖹ癪璶ⵡノ㱁暓ጞ䋌䮘⯋呠ཝ⏬炪⽓㲴糯牱⧽侶壡┶疢曭⻲寕㒤栥手䭷嵉᭴㋔䵦欘ᖅ㳜垥⪼ᔕⷚ䇙༊破⛩空曋畸⪿嗾䈾埗ࡘ情〉汵䆋㢵ル慻⣉ᵴ嫙⧙䮅坒ໞ唽㉂帕玊ቶΈ孳䣓⥲䔍敵橣ᖕ⯽汚ㄪ䳹ⰺͷ兊൵峞᥸ک啢櫆嗉ⱓ亹㍪䓕ᄋ柷盍䖰䇄皎㪴൑樫售䪀ᔝ䀚礆⫫曙炋ॸᵌᦁ匂෦䮬ᗑଖ僖⟺潕䞊㟤䩏ó䋆憏㋓畱珜掰䤁帜⮦緥⒒桕碈惽⛕啰䫹斪⭤㑎⼲岃⇒綕⛪旷坋ၱ⇏皎ۮ旸⯛垴⿁僮┚丹ᘺ婗ᣬ幰⛊喉଄ദ᮳東仂傽㽊䰅䉋⧴痏❷囁整₲ᘇ⪱埵⣖壵⽊穩ᮋ幷滭㽳彝絳嫗啎民暯䩋ᵃↂ䵑㿋牗⋍筽⇞纄櫺⹰ᬆ哠泦嵍㸜展ᢲࣶ濉烿㻐嶊媫樞ᩘ斶䷥ᒕ㎳㲙Ẻ秷潎⡵䧊涓⫳ෳ䯐㟲䫁商㟗㠕䈫㿷姉䥻兙嵺૶疥᮶替伺壳㚦䪅ᆊ䵅䗌ᾌ໓⍨暹㗡ᰓᗠⰤ剭⿆冭䟑燵᫉䓱䛕禑⪤䶃᩸垵Ⲓ峕⨆䋕庻秷窋䝴⻚፮⛥䷖款喊ⱱ堍▃㯵◪痵⒌䙳ᇉ掀ڬ◄峿唊⶚匼㕦枭筫䱖溈䡳凁獦儝൥䬬㑞⪩娓㨦汭ᔊ឵叏糶⫆⹶㫱䘒珉㗾ⷅ孓⚂癭縻ᡗ῍篅䃔ڟᔂ䗮氐ᛛⴚ徃㖒妭岫乗㧌僸ہᥨ印㔰ᮈ᜗⿀尃㵺卍׋㽕ᛊ瓷ვ㖉嫴ඔ嬤ᑒ涉忋㑚拵孊泔㏏歴ט歪櫟斆孾㕨䠵当㘯⦕䱻㓵䖏殿䗒⭩✉ⶅ᪠ᑴ棥啳ㅶ癍᜺ᚷ檊⥵ネ⍩ᚭඍ᪞㞋⩕寃⸔婭▋ㇷ庋᥵╕煭囶ඁ欘⑚橩堫╆䒕泺曶㶋䑽痆ஏ嚺㘓ో囃፹巠⎆祭ኍ冘䖉汳ೞ▙䋫ฎᩕ㕆浲巋⒖ᕥ☺⧕ஈӻ㵞΅ᜁ凵寭㘧䵦巕Ⰶ塑㓻煔ٌᵰ׃䮓囬涅⌷㒚瀅坻㖖䎍凘⚷䯈ۿ⛗㹠⬊疝㋨歂⾵堣㲻⨵㕒畖ᆈ㓻㓓⭢⪶䷇歳㗤榅嚵≚位⹊ᥔډ⻶囜煹ᚹ秃ᬦᙚ湩姾㔊壥䏻惕庍㾭㫀孢⋐ᗄᰒ㑂毥吷夆恵劺ᷗ䎊盲⇇実䍎㗾毿㠁氆屳ザ䴭濺瑕䞋榿滒Ꮪᾁ疸絧噡㝾啩⩦߾嚥ك伫佸擝䋂笔᛫殥䗏⦽཯宲狑渊ⴚ⑰欿廞慐劾㺂䫎㙙嗂嵛⼆杭緺欘䄉㥻䷛喉㣉斐孈䐴滠味㥦响》䅴翋䫽竃䶎暺丙ங☼榚尻↮槭♛䵖䦏综旋ർ監㗷䪰㞱企媧㼖娥䛺૗ᚎ枸ᷞ㦚望ᶻᬼ睗ఱ峆㬣ํ垳੕喈笁燌矐嬏൙唸㞫⪽帓‮偽₺↕⫋䎺ך㍿ᚢպ玁㘄溤垧⏮揁䉚矔૨ᄊ㏦㙫⼈斒᫼琣⤝傻⁚䅽䠒ჵ㍏㓷Ǌ垖㬋旕㪏埵梩嘻⤄䱽►㹵嬊姴㧖箞ں瘁㲚埂氊唩₎勍橚ݕ㜈ᇰ૆平⛥⸷᪯ᜊ檣倷⃶窍擳喖ẉ⇳᧊䖅囡⶟媔瞲湕ᯍ㋔漍䫺⻖䊏׾৒䖒ʻ喺狨䖡》妛㋮磍⟒㖶眊䗱ዽ浶拯㗎㭗ᛘ榪婗㽎撞Ώ纕缉䇿㧍睦傯崭㭂㞝濍嶋㳎恽ົ戶ȉ仹壒㎉囐⶿㫁皁滖嬫✮歽᰻⭕Ⲋ◲曅ខ溦瘝⪻嚽淉店⤾箕穚㚵㯏෾㧈坳塦祇䯔石溛姛㘎峽Ⴛڔ⻍烷䷐㍯⋇巖嬭㟺殣幻㠾戽罱帆⨎ⷽᣄ箄໩斞䩔ᒍ样弻⡾箍擛ᷖ岒ⅴ卓䶙仌崤㱦甈⻛嚓㝣ᐙ䦋厗㒋ᏻ埑玞弔䷪毠矲樛堃㨮䓙噻᜕Ȏ䡷州㮁ᔛ㶰筡ᖚ浝呋㞾䔽䛵खΌ巰◂ڈ㚲ᵩ橃㔽沑尕⪮瓝ᕺ㦖㾌⯸⟙䝿⦞听੓ᖵ潽具ㆾ泽⹻Ӷఎ敲䛕ᾍỿ嶺竭瓝桚專岆䉑⚫ᐗᇈ㕲⿙澏勤䘐笤ᣖ溚☏㵂䣝徚㍙笈埼給ᮒ囼㶾窧㔲橷夿㊎璝෻㎏柵䷊㍤⻮㶾ઇ皷殿屟↾䳽ⴛ寗妍柲ߟ❱᫥嵿竉眷檗匯㖎稍ఫ㢔㸌矶淘羊ᛗ㕻ᬰ┈佟ᕏ⢎䊭婚嘅淯߻珖睪廫″孪瓼浗屻⻶碕᝻ᇷ䈉勰矇ᖏ缍絳㩿癵渠㳟➖堣ᮛ纡睬⟳䷐澚່⵶婬㗍潓囵⫀埉憚ᠮ斋௰燏歠ۀ緑婠㘃欯咑㉔䂱⽨列ڏ緷叝罡盯細竇皍⢣呓⍞䘕㾻娔娍侼ϝ㽸໨ⶶ欟痽⽏康⻰䈝Э㈯㸉Ὼ⏏澙ຯ͎㫻砀ᧃ廷⢡䫹ⴧ㔄篋矹㯭䞑ወ什ⴥ欓ࢉލྮ尶坓ᕁ⫂↍缸㔢竉ㅫ檘⥩栺䮰筸ㆬ㥚笊ᔊᯁ稭䠯䑏ࣕگ嗤䅈ゝ乄㪰㥬㞄崑ᮆ槴ާ尴ⱓ৵憄⇄༎ᾒ⥈渠㒠桤䘡䡈ᬺắ嚈ハ⊬ᦡ☂Ԋي禦栠㷣嶁ᚬ⾵栧Ⅻߴ怺جϜۮ䢍ᠹ毒ᜩ⨭ᬷឰཱ廵䶟ሔᢤ䁐挢უ捈⌭嘿ౘ㜪ㄉ懚㦁࢟Ǩ䄚Ƞ٤⏰ᙚ慚ॉ␉晑ღᾄ䐄䯽⍔ᯧ欗偸䵅䅛ᕀ愺ↈ㐯ჳኢ䌲㪪ຄ᧢檨況傪ᶔ㲴෷ᔃ⢇扆偃ᠳ:ഥ䪈㮨旰㓵牀᪣ብ⒧⿱3硤惙Ųȗ⾨㘨掮䕨⹚⤯ℽ扝ˮकኡᵒ琦匂ᦁ⫤ὁ狚ᦂ沶楊䩑廀䤜仚āᇁ䌙乄సø⃅┸仂࿊剙琵䐨攴º䝷⛮✾幵ᵖོࠐං尽丏痫儀㝺Ⲵ䇀`Ҭ׌ᦂᏼ罹沬椦ᒫ䠼བᑕ砯೭ൢᓔ㦿᫱滘孧⚗活䓍梜㟖⪇⌹⃽೉Ĕ㧵௱橠ὦအ紽泩妮䤒㑄䡰r⊚ϟ櫂݄ᝃ͓⒴䟏牓㔡⤚⇢㺨䜰ˑ̶ᅌ⥽╞杒⯷パ倇䒂ྶ笆㹤䛖₝ͳ婉㏰➃ᆴ洭纱濷䯵柄ᝤ␹ₗ䆕䘠ỡौଠ罹ڠ灦堍⁎⽈瀸䏹嘉ဆ᱌㪔ଘᴠ盁卐䰦嚮墟⚀竣ᦜ䛁೺䔌㑈括缽⥛ᶬ塰/暌㪥䖲噃樊澭㥉㨮咝ㄤ⁊䂔⨡Ḣ㐊¥ɣṦ撷㈑媣粗ん䂼㰱೫厜㝝╦㩃ᥦ涭┋㼫Ꮦ䣭灃o䍂䖔㾴ី㢨ၧ䪮䈢ŗ沒⊧栨䁞ჷ฀䊀࠲೑昃૧ࠡ崣㢩Ⱖ礑⁣ಯ䟑അƁ⩇㉸昳䥛墬攎㞤⧣堡倢፤♐±᮷溹ʩ哢橆ㄚ梸䰯⊉⍃তì⟠䴲⼄㑝㞱朳㌱屬悹ឬᆣᄔ竹畚挄ⅨъƤ痑墳樊癮ಅ慚&-䂔傑⃘义ὂ㒌Ἡ愳㠡䑮⾥祘⠹┈䕵ᐊ䜈䱑ᷡτ熠ଳၦϴ䥉┈ㄸ擱偳᎑ᶪǟࠂ㴄灩䶳改的᲼繝⟶䥬䂗ᦎ❼⊪̠πᰤᐠ䰁⤡㮤␡┣⡔䉗အ✄䱉ᴒࠄ爿⌠恁檯㒸䰯ઉ⍔⧝Ꮐ䟫೅᳉ڴ捉焪㋆᙭欹䯋᪅䊹⧢厂㩑ണ瞌㛰幠祳䥇ୀ㲺祟埽ᔈ⧎䂵♀͵᷊㽴燉獳ⓠ繯Ⓗ䥔ઞⓨ⧎厁➪㭋ช㍤棽ó晇䍬㒸╜⧩ᔘᇮᵳ⛋వᾓᎴ瓉図ኜ䩐#ᅣᾜ〯僁䥳竦ロ㬼ⲯኁ桗摟᎐÷෪ȼ ᵮ穗ゎ卝䝵࿝Ḙ㊒ፄⵣ┸幀㉣㈦儧ⱨ勚什Ʊ丞Ṿ֠Ԙ޳犱⵭猼㉔ⲙ䣿⦪棰Ț勧㌼㘫壣㇖㽬⦯籁⹒ᄾ桕ß䃼Ğ̒૷涿幹䒠ᢆሣ㴣簬矝珚㙟䀭ロ⏋䑶㢈ɠᬀᝁ憡㬥ާ嚅㌪弪Ċ糕䲁渴ᧀҐ秣嬪㞅䖸⪀⯨奇冴ⳋ䞅䱨Иৌ楹燓喇櫮㖺ሬᐠ䴓呺㢟ۨ䩄δݰᙀ⋰凢㫮⠃歛圠泡偃㏹絭䷵ᣖ㆖ૹ灬ᮆ盭दŴ皓悅倨猵䃃䰾ۊ✼慙劓㬐ឯኾ䔉⤦,䂉恻₀䷨䙦㾘犚爳嘋䣬塰#爾㜬燬䉓妃疬䞹⍕∢Z᧎㍸枤ăᦠྫྷ櫙䗐籠⽮噡ፖ劚儙᧖₴杜∏ᯆ㣰珰㔓ᚇ䚡妾怡㰺甓槤䡜是༮ࠆ㱀ၹ兌憇⻭搇㭒槩䮧犏㎫⦝俎‖ヌ桙䫓䤠⏬㖺歜亞៎娝㎦枵䲻ἴڌ潙嵈̆⮁ி孖ႌ峠㈟䐏暜犟ᡳ捧儲〓瓹翯㼧筘ພ搼׵㎀ᛣ䱷Ხ㷡ᩙ畲碡⤡䰡栨亀䥵☴珛磳俜⃮㖼縥戫斝积慃⃒⺑喆׺஋杛⁐塱擢斥嬫巰ҵ线ㇸ㊐戻㦮獵䜄⍯Ḏ㒤瑱欕樆ⱊ憾䩘犋礍ዣப䛈⇯Ἑิ᱉瞹⪦ʵ沂൐㻁挝ᨕᶾ䆁䵗䴢喐漥佣僩㎭悕濬䲫堩琠ჯᮈ␧䋀Ěֆፈଣ䌯ഌჶ⿒⃾缟⵵篏㝹榢嶃㱦䦽䰧⦔擖㧻䂊罹溮綤ڱ㟊濟叿⿮刖ວᎬᴻ㨃ᲂ<爗Ἁ夢⼆ة㹸ᑅ畱炷ᅏʆ䓟Ɯᥒ㻻ඖ䜲ᘓ楐屃㾷≽弧爬ᴌ⡔緐▔㜒෷笃㛀ᳰ㯙㤂亣琥޶䞸磜巻槐༻䎐瑁∘廵楟ᧅ䩨烱矁欈昹榞य◸䭂ࠂⱨᱠ㔻⹎炵໫捏倸㽷㇚㋳亽丙᝴ౌ彰㮟㄂䫫洦伄侱惛ߋ拱殅♡崮⹔幙㕦ࡅ姫皶缥⹺䓞⁖狤ᚩඎ݄༬塧姗㙾畩仛⤗㬏㨵௰ჾ◾涛᫿㓫滏坧⤁瞽⿺⏕㖍䑖憵䔓㧰ᚊᛲ䂈夠ڂ监唕匷ხ㑻ཞᏝ㓴仱珟䙩䉸婪ঌ᎙楮劆ᕚᱽ⧷夾ᓩ禷ℎ៵發᤻渂湑䰸塶᎙祁᳚榜狴ǳ㻈埚⿂庘㜲篿ɫ䞶漗္⳸֔╦◚昗᝞⵩〗厠犵癝绻ᢴ㐻忸揉䫱Ừ䮎捁ⷎ燍櫥併潊Ͷ࣌婺⋑㦔櫶∨䯷ᙍ⸔嫕㭽◾僫ఛ奩㰺愋⿏⥼ଔඎ垯䞖樨㰒獎媣Ǻ湕ž⥺₃亦斧崹埊⳦Ე㳑ቕ䜊棷㞂ᅹӟග䁹喵塗ᝍⷼ廕ㄒ愖₉㱶⠯੹⢶ᇅ欐痂歎籯䐧渨㠒烅丝儛绌紌ۑᯗ箊ᳰ殃㸖Ⲃ䎍ゖ䏕咘⻶浌筸堷涂娠痴正埳Ɱᠲ宪羞嘍ދ㦗瞮ᇳ矟惹绪䷑㫨㞶怙㥺灾笋䙷䓖䞉㋚揑ᔒ䗋掼坛䲹䤠๊抚享ㅷˎۇਦ䒕㔈䦳క䘦勁妾㧝ケ伓㤰ʠ⤹碧倸䜈樟印❋೾᮱ඦ潁䈻硧㩎劑懔䋻䀺නᏦᜱ䶪ᶃ㮦楱桨祶䒍⠠ὒ4䜀䷿匰☬䵾Ფ㗼炊㜻洶ಏਾ燒慣攄炘q䂪䱯᮴㽸祭檻ṗᅣ‥㸥ㄦ戽䐧ࡄ¼≾ގㄢ٠㨠堠ᷢ∔爧㈿ਧ灏‹⁲≋⎎㻜፰ⱘ⣆ጡ榺⣣ᐿ曯䷑ᰚ⟦䳗᫉෪筭䭳㥖⊭┈䗗ᑟᔕ䀻恐ĵ匪孺㭈掉憨ӗ⺏ͥ槙ㄺ才䐸Ėᆦ抹嶂ം˭瓨歗֠汿姕琱望呬孩㞣⏙壾؆瞚牠བྷ㕂系䢯玆⡀⸒᮰㟸亰ۃ㴆煍牻⣖惯欿嗜䮅䋝屟偦ឪ乯ᦷ⍖杩禫䵠㙁櫹㧐殖栳ⷯ᭡ႛ࿪多ˠແ䓠䏖續˾碧殒Ӫ䗊᯲㚶滢ᢜ㦄皲添ᘵ磁ധᘤ㐢䠮䨕᮸䝘滏⦛㜖損溻嗖于⛼㗓ွ圌ᱛᰍ⇜澘䕛㏶納孋㲭⓽䇗箎[涭恅杕ɸѢ㽆笱橛璖ࠡᓼ樮వ砪ⶬ᭟㟐寚֔㩮扵䵻㗖㛀䇺淖ޙ圎涾╰瞗吽娑෶礍偻㇆汬⚾幝ᎊ仩᷂‰ᅐă庫㶨硽楛ᘴ篣◻Ꮡ掁㜊站㯤皉泍巋ヮ掍宻暖㮍⫿㏜⒇伌ᶾ㬷㙄氭墛欦敽畛冖࡭箼㇟冲滨巅ᯨ僰ǉ彣㣎獭䳚㩑嘘㮠啔ޝ㛨淰㰀睹潊Ώ㢎湤Ⳉᢖ牁䬢狙ྕ⠹淣孆癢浄ὗ㥢䯽䯛㯗㜌拾㯗இ戧撇⏉䄆沉彫㥲ཝ槳旗㼌㗻䢨枃മ巍⃊坦挐ېፈᘍ欨ᝠ矬଺㉛䡊Ⲃ䘕␀瞃洀䃺೜ౝ䠠ⰰÃ恦䚢㮊廾健珎ⅇ涷?㱞簐ԛ剧吏៺⣭ྋ㐼縖⤅䄒䛧婢ైٰǣ㈗篃߿䀩徇戺㷈怩瘱湱尷㬦瓝䆛地夌◿ීᝡ缁Ḝ匰⁋徻㈎砍砛媖缎㗸ߔ枈἞凱咭盛䍗嵅Иᨄἃ伖埣١矑枘㼗᷸簑Ċ̄ٗ㎞欍帛䨴怏᛺叝䞓Ỿḏ篒癲⎇娟㑾橮峛䨯>⯾෕䮔ǫḐܭ着Š㦏㬡箹䞛庆帍ၙ┯檖ᔐ綨筻瞶⎀㢣㦖牭䪛䡍㐿㷸柘䎛ऌ䐔筌ᕜŗ崀畡簍勛汍⨼㡙䂘ށ䈕㸍宕睸Ậހ籠ᨣ殛㠯矯塵Ү儹ș❔ޓ瘠ͫ礥ሣᐤ怽⁤䁒䅲Ʉή㏀ᔝ疠昁福戥㩝⌹㼂㸞㯁㞱湰凰纁絣壻ߗ疮托墚‥䊦M⍿㝥⾂Ὠ篆滭䎻窖牁࡙尌Ԣ⼚凥㐷䆊↏庋㬾癍焛慠瀡䱤刬ℏ㻤9⃁ྎ䋧彴ը࠘ㄛ⤰灣₣俙枊䴐綷䣓癏潏È甠ٰᰀ戗湠ዿ㨦徎∬吴Z㞃湘㸇ㅦ眣瑧䡌㤼昶㿒ℚ㵮⎶੦䆖Ẅ㭫㕇┃囃猶礽槺㧔⤝栩⎶尅ᷪῩḰ猜ጠឨ⪯Ẏ揿咘椙凼緺䝍໺Ἇ堤秈ਠᘛ䎱᪡⧿ʛ椆恔Ꭸ❪ᦶỌ㮿㝑琨⽧㼰̼籢璖唰㜀搁箿࿦ἺҸ絑暽䩇痠ᥠᙝ₟ྃ㈟ⶡ㯻ฺ≼㳧ㅨ؝执ᦕ಼塶᠍ബ燶਌⎼侒ᶏ⿨瞑欽照烡┾矉㲙⤇房㷰⟰1ᷨ䕤疔ᙝ炠⍠㚠巼別咎㻢ⷁ慕ຌÉ岫㝞砃净⚯ଽ恦ʖ忳処ᐁ篻惕䋧崒㺴ળ屛氖ሾ䷻劝ᄁ刿Ꮭ䟬丮ỲⰄ狢头╘䌗ᨽ翾憏甇滮槂灳䃰ʙʡрὰ㇞㈡↽थ㩙憭屖-⁘ß䋦㤘点灹浰烠⦾墧ᘤ簣᧲㑌树佸䉠ˠঀ̽庇˯䧃୚惔ĊἌ燖珏㝮䲶Դ盪ד䲠嶝ڣ࡙⨭ނ䀱淠ぽ㛮洮㸯㤜箸✀ភ彂倡ᅜ№䣵桶ႋ䃻̫Ҽ˜ᢰ☠ᜰ怣ଣဣ?Ἑ㶩儂ᒽ˖Ȕ٠᫟ሰᤠ䡃㚦ਯⅢ秼9â䇟/˖Ġჰᤠ嵡ᘡ䂡䱋唏㨎可柿俤ϩ᲼ਨ↸缱缯Ûိ琬؆堷ࣼǋ砻ւ෠ਨጐ暯ၼ൥ㄣ̑׫帜㣳䃼㎻ի૙焤᫐僮垾䜢㬤洔㉗㏾杒⁅泪愰༊ခ勣毮䁼൤娭琱׼瀳⃏俿ᴞ㤢禈ī憸≡᱿Ӝ娭枅⡊Ш÷朂↱㥱ภ᭸ㄷᤸ཭嗿準⾐汖〳机ℤ廡㷁ࣙ渨ঠ椶‡Ὗ䖣ᄩ汖ఐᝎʭ္㷇څ煥碻┖Ⴏ㥼⚛溏࡜%߳欳᳐圬ౠ׫睇❇㒴糙㦞ㆅ簤࢈枓伃ᾜ䜠۸Ϙ㊇ⳡ⦾哹ᚑଛ᧥㏼柎䈓ῥ㱌眠Ǔ暇瞯斿缢嚓ⴝᗽ㏂机償ⅱ㭌ི痓䙰〠ᶽ䕘ᯒᴎỼḑ杖ᙂʤǠ祆箵偷ᣎ䒡孝喘礍旼/ឡ⾜崕㩳㟜஘㣀窮倡糛㯛羘异/Ꮌ⇍᳭㨊砡棓斠㣁焠ഢ㐬቎㨅硫éǴἥⓒ疠ը࿈僎冾禡䚗䬊ᘐ⯘圥Ⴜ⌰õł篐⨠祆ᮽἥ⒛䬒ᗢ㏕埥⽒彆䑪穎磟♷矏磁Ở続ⴖ痮㐁〯⼞⊵㩪籨ػ橷䋏䮏懝⚓䬑樣Ϫ埢䇊忖㲘灙攣捷㐮⵾敹㉞欙樃䯮ᶣ㚥汭㥺簵濋嵷ឡᬣۚ槟✊㗫䡏᠙⟲䇱䃰疱珫䮰㺏㔎⻟֜䜗痥㐟圸滒弣㨚犵橨ኇ೏ཽ㋙斝܂ⷡ⮭⁥⿅忶㭊維惃男⫎㈡᧜᎚྄䷸琚㎰糺岕㠻㴅桻枓掏ᶾۛ㎓᝷䷫ら定糿ᾦֺ绦纋咽⤱境Ŧ֑⪔⸕氄堙『嵋㡦皹碣峗焎楿㗜⎚䔬姽氁º濱幧㳦篍灳篈岏磿竜皔✁嗰珃㭋䁇ᴡӆ瓂牣䷗⇗绾㷜㎓⬙䷳导㯳残帧㬺羴溬㚨澎ⶮ線䯖+帟氀瞱以彇㰚瀹总狗₏榽Ꮩ⎐圖娀ᯤ矑湳巃㱶牵筋嚗宮㧿㭘㮟⬟壤悂矃侺屻㬓ᖍ檻摧⒧憏篚ℯ⼀七尐僮潷嚗㻞绽柤␠到岽曞傝䒍縌}ᭁ潀↧㯚畍捛䳗樎䯾懝⾐弝㷲ᯱ矈滳幠精磝潻去崎䛼ᯙᮐ⎅琡篆堛澯幓畞祽旳呧李澾翙㣮䈎縋ᰆ矔䪟岆㿪ㄤᯛ䠃』叴ᢜྞഖ牐篰砂瀅屧㭾筍浻伯礎⁜痙䄛ἒ娜࠙瞨῀㹖㧦緝抧漗畆曽࿛ទ✚淽ᐎ⯌ῧ崰㺭ྜྷ窧綃䴾㨍ᒁ䀮఼塝榠栞⽐溛契眠೧墇犦ᱝ䋚焛Țᘘ箤矱潤㿋㱀£橛櫗䀾㦼埜䤓爃㷥⯙࿗渴㼏ᩱ箣敧䄯ݏ柽᳚ො㈔搐Ⰽཌ澜_㳇㶃盧爻㵠㢂͘஛Ⓡᐌ涵嬻⻖崍㯺粭愋凷㴮❽惛ᶜ⬶呇ޠ࿼ΰ张篌瘕缼▓㟏䒠㻜䎙猹搏߈࿠渥րٶ縭琋珷㺾扝қ⾛爙吒箩༳溢㷰绮玊ᔧ众⻯ۿᰭ䘨⼏㸄⟲矍⻇Ḫଡ଼穴ẓ屨ᗮ搠坜䅮崌䀩ႍ柛佸䇉㲟㦜ᵨ㈇旗敁⋟庞⌑绦{标俔≞㺜絨ឫ疈Oо罘㴟紅漀ுᝀ⾰弉㦑੅瘷翣硾䒠ნ憞ဵ؞傔ូ⿱㾁㭢瞥曰ᰰ㞁᝟ጹⴜ洓㏾䡤፭朱氨朅㡳禍端✏ጏ⟏匜䎚㡏U圶ṉ瀈枅琽綧什ኾ〣㛝涔៿㗦偊俍砇⊽㫶ƕ燇喀线ⵞǟ㔞ຎ䋸柾佉〵㻘縱爒᪛烯わ嵜⇙ᗑᨃ⯴柘㟺忄㾠管絹絛䳯悿㉞ො㌐㜏෸ᶻ㻄儘⇏燹磃笧楗㰿䫥嫚Ⴄ㨖㧥⠉瞫传䒲绁⇙眇兀ᷯ毪ẜẒ稓◻栃佴ሞ㻑㨙瞙耇吇戠⾽瓿㺚戴௩㨐⿎ᅁ㶞㹻㌫琫瀷ࡏ⃙ࣟ⌘ጋ䗼ូ៸怋㽂粍火悫煏᧡ၳ橣粢䌗⠩Ḙ⽅佗廌缌筦၃篏寀瘁俟㋟ਚ✏᠟垬徔㽒緄坛犼ପዡᖍ㦚梟冽㯽䠜⏎䄅㴜䓵笵糷缯㼿⥽䶝嬑爐⏠⟥侹澶㴮罅紋燷樯凾滝䗼⸩瘂ᐗ堓㟱Ἦ㺞㨭瑀ċ姯◮䑽⺜䜕崚ᰝ柷ࠧ享ľ㱭窙搇檏ⷦ呂纝ㄩ程ᯮ㟛ₙ廝Ţ笥璫祭䆏㫿䉼ᮜ妒ጊ׶௺澌⺰岂綍癧眷晏屏告জᆞฒ䘝堇⿏席篞糌ॅ甘㒷犱⥂焜稦尦旭㧢╺᡾㰠±將̣ᑝၦ壖₈纱翲眠ძ䶓勦叜榘்文㰏Ⱉ࿉ῼ师禷⯇篫笀嫇糿乞扗ᤜ栚氌垻⺥㶴紵簻焋燷⥿㕜斚㬯缞⯸䟥⾳澵㻝㭜ϳ棷呗㏾⹟ྛ焛嘙䉨柘䡻愭㻚ٕ禋溛渏ᖎ敼қ䞓㸍揶ᯒ⽮弓幗㧫窥歨Ꮷ嶿忟ᒘᴐฟ篹灳俢㹠羦窉ว殼ಏ㷮ゝ岣䈘琩ᰂ࿫枉彰糆糜熧样溏ၾ䊟磛纙ᰰ䟰ంὪ㼀嶱碻熅檏嶏瑾⡾椘熜渏௶៖潤幎㺖縶ཅ湫䔷泟⡟潚化刘䏰渋Ἤᄔ綤硓瑕棯欕㏟䦬㯜ғถ⧥侾⟳毽ʲ䊛猩盯䕀劾⋝Ⳟ㨑ᘇ烥䘗 ⽜簾秚稃矯忨罟䙾喘ᬞᨄ៼柑码㼦㹥篾ഷ灏屿⿏፞㲞䴕Ȗ㐟⟴矶応㷾禱翍涇线䴰㑿䔣皞਌䳾柒㞶漟㳮㳋琧竏墏ⷞᇜ溘䈒横߼㟸Ἡ建籁簙秷礯窏ᆞ྽笚ሥ䐐㠉㟢瀘㹫㽢罃祗櫗狟姞ၽ冞刘尟௽ညΉ㼸絔䚃燻碫櫐㏀憝㺜Ꮯ尚倍ᾴ㢺㾏滳㶣㼗洠⟿ༀ௝⢚⼕厑砑ょ彌ᖺ⋍㽑稝桓䋷㾞糟沘ଗ㐗砙⟠ 彼缣綺ݳ癷掯⚾䟜䨞ؑ樎ဌ⾤㽘纘㵣硪皯琻棯碟櫞ጚ礘ਔ俩㿂㽺濭㶅碝羷稗瞇㾞甜筠㒔㔊ᠩ⿈侅㻘Ȧ綇爻棲ݟ᎞烣欛崛น埱塶彇俖䍆紙痷捗潿䁿匝彝䰘̙⛨濑怅幨緭粢獗犯曟૾㬟ᜟ刔導ఱ忭弣翛㷔㻑ਥ濗氀Ǿ㮣碢䂑尻䀶灌ė羉峟磌ޙ洽䠟䕞⅞ො㠛㠐䏺䷩໣⏺&緿ᷧ⏽濵绵㵤ῥ緩⌥爥爺栶栥矠ᗾ壾QJ燨㷩Ώ柲࿫⯢៦ᷭ៥ᷢ篿࿵៴៼⏸俬忥៾篷翩篿⟳篰糡俷毲㧸矢編㛭[ᛳ槹凱㯪[֭䁉O槦ᗠਮ'㰯Ᏺ柳无 㻯緼࿴䁗ῴϿT䁏࿪⏠俪㏣៺忮毼俴ᏼH基簼䷭∹䁆㯶۴᧰⁘⁛侲俫䁕䧵㵰恂⁅䊶珤䀩द␦柳㯸᧿⌦恜懮矲⁋P篧柷U࿮⁉࿼篵ῤ⏦㷷࿥⁒篬俥ϣ⁏៵ϫ㏩忣琻ϫ戻ϡ样ϸ㓫䗱嗧௫⣡၅ၛϺ䈶㐺ᨻϴ෦䈱䗱嗤䯦⠬䁆姻ϼ珱嗰恐䟻ϰ恂/ᐷ၇戦ᐻ栦⠺偑偎9偎偘ࡻϩ偆⠿ף㟱嗭栫㐻ϻ䀮偁偊䳴ぉ၊⯬ぎ∳做ぃ⣾Ȥ偍㗽忿㏧⁜埥俤班俴᯴翬߻信埯俴㿹珯㧨⿲㿣埡秦㿢⿠௻᯿埦⿣秨㟸寡⿴㟮灝㿥⿡௭⿧㿹寻⿭㟷⿦寨翯偅䟳俭䟽⁂䯤㏠Vᏺ㯦䷻䫥恎恖䨼矼䏲矩䯻䁙恋㧶恍恅䊻䀭ứйR揵㵽࡙滳ࡄⷪ⁏恌០၇⯷恐俨䁑⁄䁈䡔偆毸䁊䁝䟷៣ϰ㧸㧻Ͽ俱嗹䨻䓻ϼ堬8∥痻Ϸෲじ翽寰⡂偙け俫晷⁎濫ㇻ䫷࡞秢石⁁࡜恛ֶ⡛∹۰恂⧫࡛䯰戽⡘ᨢ函恊痹Ύ恅࿪⏴篺䡁⁉㏨ၚ篡㏳៭⁜၁毶䁞⫧毥⏲⡐NᏢࡈ㛧⡖栯⡎ࡁ⡌恞㓢恀⁃⡛旡䈠Ǳ恁㗾䈪 Ǹ叢ῡ柯矧忥柺叭柾ΰ柡口恂࿧Ώ恏柹痽ῲ⋨忸៱⟦栧‬ৡ㧫䊤䈨㡤忦⁊㷽׽࿿⯳Ὸ忠䁂Ϣ䁐၂忤၎䡌။㷾桞࡟៰矫⁝ⱬ〰⡘棿搰⡗⣯ၐ⡛࿱嗺秸い⌱嗼寵၊ױ嗪ਰ⡗㿡䁙桉制Ц៤ℱ䗦樧ࠨ䠰㡊燷⣪栩᧢㏴濬寤⌠尲ᘿ塜䥾ဤ棹׺㡌擢ᤷま.ᐨᠯ仪磱␶ሦ‡㻭じ珬⯡㧯忻き㧨㿲ߤ㿽◥埰⿢㿪䈪㿩߻珻埽߾㿸௶灎⿸㟢௱灉ќ㟩௱㟴䟹㟻㿲対ף灁䟩寰翿㿨⡃㟹㧳俤硙࿢濧翡䡀埻㏿傿䟯硔߭水ᨪ滻㐺џ栰刽㣵堳᯾㿽㸯⁝桚⛢ᡊᡍ濭Ꮶ矻֨⑃绪⧱ᠻ濫矬ᡊ❬稺稹矠䡍ᡚ⁓ᡊᷴ桜䡄䡂毡塊毪忴ၜ嗦䑞忰淶䗿姴淫ၒ旮さ盼Ȭ挱嗨栯廻ϩ৲᛻Ϧ砳䡇戤ぉ翠㡎⟮1぀᧫၎ؤ⡞в偒怼娰ᑆ偗㧶摑埱嗺珨停䑛Ϩ栶埫၁ᑍ摓။ৱ㿩㡞㡎၃ᑋ仧篦拤㈺㧧硙柸߿忧さ䐪᯷俤щ珼㿽埢灜灍ߧ䑊灁㿻߬㟥㿥э㿹⿳ѓ㿺寢䟷ѕ௿ш翭၇灘䑏灘濲Էя爦׺翶翰ࡎ桙毤摈矪⡓嗨㛡⑆⑕濴恒I⡟⌹㑁ᣰ揮∪稱䏾೨`淢䠴`㯺怦ᡘ⯪῾㧰࿫儺⯴࿵ᡀ桛Cᡘ桚࿻ᡅ⯷ᡎ塟ᡄ毧Y瑏Ὼ塀忦៨៾៱࿳⑉塑㷧⑃ⷼ䁙៹塙ϣ塆䁋塀矻∦ၐ⡞ၔ䣫㣫၌秡㡗珡㡛翲停ᑜ偑⧼偔ᑇ戺ᑘかᑊ䳬䱗烥ᑜ䱝䗯摇䗬⡇戼㡛Ϧ䈪:㠢⌥げྯᑛ忣し忨䗠ы俴呇俼?ごь㿼њ呎呔⿦і㿲⿾р㟱љ㿨寠䟩灝呒䟫呅寫ъ䟯㿫灀翯⿠䑝㟿灀㿧㟦ᗪ䑚㑖్峧塒㯵桜ࡘF巸瑞㯭㑔⑃濱㛮汕㯣巪∱ᠲ䠧…䐣㠵搮⑊⻽汊䠫求䠧江⡄㷨桋⑃⑔毫⑉⁘ၚ桕⁞䡈ࡎ౓⁎䁋ϥ䡇戠栱␰⡙别尪⿦ᑃ.⟨そ᱆㗦修䗰⡑ሲⅶ㐰渣凬ᑈ௰䱖၇戴⡔䣫⻤ℼ槦偏⾲怴䠦ᗲ⟼⠦㇦㡂䱋㿠◴䱆䱎僪䱗烢さၜ㱞䱙桟䑆汈⻠᱓汛汆槤恞ࡏ桟䫫⛾㱈ᱚ毾矧戾_㑜㳰瑛ࣷ㱍䏬῿㯥⑚䡒塔䡊篮ᷢ䡂桅塎ᱟ⑆ౘ㯳塙᱌摍᱉⌰恝ữ屌◳ᑛ籛ᑈ緩⌾㈲ਫ೿房౓䐢翭㛽䱂⡆㱖䯵䁅爹᏿ㇱ⡟桇䁎ɖN∲㠷䀳⡋㯰戽ɓ峳A瑓恛瑂᱌ϼ౔忪ౌ౞⁕塒䡁᱆㑑䡀巾⫱ၑ嗻ᨯే户᱉䱚5䉇戼ȫ秵⡑䉚⑒䠬㹱ᣰ⡑㡊ᑄ翲做.じ棡ぅ旻ϭ⨴䨡栽㠶ਠ぀栵摉⌱䱁䱍忢续⨠绻寰⡝䇶㐬㹽緣≝籆砿≞⓲囪㱗ᑚɛ⟨㛧ɞ⡑巵㱟峻ֶ扙盺瞫淳䯰῿᏾壳䓽堤瑈厫柠䉉瑈䉌䡊᱔౛⑂䉞籍塀摑᱖䉉౏᱐⡂昻⧻Ϧ灋籐㱄㱗籚㱁㑚巺⛻才扜㷤⑐柩汗盵扛䷧戤砡䈤砾娯㱄⫴⁖䥬削\"剔㗼㷯Ɍ᱐䉔ቒ᱗࿦籜忤䉒忶䡊䉝塉籉᱙䷥ᱞ局ɖᑁ屙帨ɀ偞ቒ怰㛩ቂ䨯䗵䡒1ቕᑁ㉋ৰ㡘⁉ቅ1屃ቊ汋⟬ᛨ㛮剁剌^扝㑉ə恖哨牕Ɍ៦⠻䀫戯汌⁑ᠦ牉ヹ剉揼ᱍ剘䉞⁓剒䁒桝២቏削ቆ䉍ϲ矸㉅ే⣭ౕ緹䉉⌽珤⡀䱘䱎䱁屈䱊ੋూ扇⁊扟㉚⛰恖牎所㗡扎滻⡀⁋੟䁑牊◺糳ɉ恟੘䩏䟴䩙⑟ɝᡅ叭⑗瑊籐䁚᱊䡐俲䉖籑籑篦ቃ㏶㑄屔摓Ϥ㉞䁛ϲ㡙ᑘ㱚䱝၇戸≋၏⠥⨮㉕㉈揷秥቙౟居摌㡞偓摊≉さ緤扃 扆曷≇⩒ਭ栨扆じⷸそ盬-击䀬ਵ၂橊橆橅੃䱛础ߪ埫が䑀㿺珠ⱏあ呞ᯨ灂њੂⱌ灌⿶ў呓߭ᑟᯮ灅呞灍呂㟣呕⿧уⱗ㿡寸䑀㑛呈㑄翽橒Ԩ汑ᠤ汊濸摏䩞䗳㡉曹䗤䗱绹㡃ת燸≎ⱘ㟨䟠◠㱈䠢◾䑆◢ジ汇㟱◫ᐹ◵䑚߽◻◵珰氮᩟矤⟵⟨旤旽㲬旣䗥௥⟭⟫ש᳭ੁ濲䊰恄䩓䳧桄牑汑ࡂ䩘ᑉ㩇㑚牎Ы䓬䩁㗱㩛$擴᱕牕剌䉝揧牙䩔ቆ᱊桒ె桚䉌汈੅籀⩙ీ㡏㰰⡞摏籙⩌⩒䱗籜䱏穗㑍ᑀじ㘩㡎偄橕栽⩆㡚翣念੓ቝ⏣桀⁗㩘穅㩇੔牍㱅深و穝ᓹۺৣ緧淹䏶䥷ل穐桌積揽剐⏫牙塛剝䩜忳䩎忡桅穑嗬吺е䡂娧⓫䡉砭.২≂摈≞㠬䰮たリ㗰⡋ュ䙒⩊峱嗧做䐰⡊♗䙒♝偆牌6㉔⩂⩜⩀㡚徲橌㑃穖㣢屈株䨮ぅ㧷♟♆੗⩈䙏᱒਱్⩋偔剋摇摜ٙቕ䡑⩔䱀ٞ婈偑ਫ਼㨹੒⩃ౘぉ♐⡊ᐬ㡘硆偋⩄巼⡑侥桌ࡏ㉞㩒֬晙㱗桍ّ扟⌨䙔柪剕ᛵ矰ᗭᐸ籏㯿扎䩈ϡ䩖⁉䩑塜穆穗牎穞ᱟ剋䩉穈㉞⫣⡑嗳穉⌺ਦ䈠栦⠻⓮く≌♉⌠烠晆㠩搰壱嗿㧪㗹廭1噄晗≒੍ɚ7偞ਖ਼၅晚寯噗⧱ᏹ濹凹摆௧၄♉搳ⰵ搡摙䱞⓰屙၇穂婐⡉桒扎ل矰⑃ᙏቁ汀剝㩒刭㠤剉⌯姥䨥n晟㩊❡癑ᣬ䰹癆䩅剐ቝ牘ቃ剅䩀噗⑗剃䩏ᩐ㉉䡃们㹴ᇨ儸⩑᣻摐ߺḫ䡛7⾥ሽ䙔剝穂㡜੊ੋ翫尸㡖่橎㟻Ͻ/ᐹ♚㙕቟穌乓戴㱒єਫ਼⧶੝籌㙜‷晛ై栲㙈≍໷偛晍摚ن㡌ي晎え癖ٗ㉞濮䯣搽癋堳癉绫槱ɝٕ㵭癝凷ᠹ癅䊧汀ᐠ῿ـ籚㵹⹗扑㈻ᙕ⑇瑟ᙒ穐噞穀湈เ๜噞䙘ਫ਼⫯凤Ɋ⧺击ϵᾠ橜৭8‰绨穄乎∶怪㙊廥搣ാቕ๔乎け௮ぁ晜㉗⩙⹈≖秥偛湄時屈≇栦ṓ౜懭䱟౗⩞昭晐⩈ⱖ屄Ṓⅾ䠥秽ౙ偆'ṓṈ揽䇻ṗṁ䱄ّ嗮৮๊๊ㇻၐ偕䡞㱛穕♎∺≉屄Ǿ䠦牐癇ᑐ⹂ᙘ⹈㛳⹟痥ᏺ⹁ᙃ᛻湎癅幊᧥癛緲㹋癔穇癜穜䙚籔湎籔噁籔๛䩊俸摒㹘㉇䙎׮い䀿䐮ぃᐽ䨻䙈做䐵砩秩ṇ戰栥滭凢糯湊Ợ堻ᠳ乕≞繄㙄≘⡁㡅繐ٞ⩐緦ى橋忢埻䱑䑜珳ᩐїじ㿩埤ⱐ灁珸灚乆员ᩚⱒ灌ᩉ呒ᩑⱑ⿬寥ⱇ呛щ௽⿯с㟯ⱛ灍ᩛⱄ䑀汔㑗䙍߻๕ᇽ㹇姻㹚䯯幃੆㹖ᙕ㩊癃㑛⡒㹉⛢婯ه巠䙋⛫䅐໰⯢瑉柺ῡᡒ⯮ῲ砥ᡔ籖䩗⹀၆࿳右࿫Ύ瑞㹌䙟ΰ࿴吰౛࿩ⅉ㹚穕䩙⁏牄๖忢俢湑䙎၄⡔䈼ᠤࡏ噍爠Ш繐港䐲慕䡌৮ざ縶栿搣⠨ⷫᱜ⠣䯱ᠮぐ䑽嘠ぐᙔ剓湐㿽ᑆ㙟屘ṏ㙙幀癅㡘癈⹚⡁᏿䅅ْ䏭㩍䅕峿䅏槠婊㹓旳ᅛ矾柨⅟矤⅚瑆叹ᡎ瑊⅛癞䩏⹈౐้៨湅㹏⑒቎䙈慁⡟៮㑗塞俱橄緹俠呄ⅈ呏䱎埢ŘъŒ呌ⱘ⿰ᩊ䑆秩ŗᱎⱂᩍъᩉⱍљ灀㩚㟷ŝ灀䅟呅㟰䅐濸⡌Ŕ婟样㟵ᠴ汀㉍峵兗䟨‹婘⊵婔䗽婙䑅◤峦߷婞߯䑄癅䁃ੇᅙ䅕مᅌ牛⡓ᅍᇲ晄⁍ᙞ壧塗ᅒῸ⅊瑖ῷсῬ࿬籅Ῡ塙⯢忲䙜䉌框䙛牀ੑ穈摙毢汕籄ᙑ䁜巹橞ᡗ兇ㅟ克橒Ł珠灊呔ㅇ埨ᩊⱂ灊ㅆ灆ㅁⱁ灆ᩃѕⱍ灛œⱙᩄ䅕ᩅ寽ᩛㅉ䑗ㅒ䑉Ȱ煂噓ढ़֡䑈呃婎శ煍䑒ⱃ䑆㠵䈺⥆ⱁ呉煎ᅑ㑚⛨ढ़煙ᅕ䅋煒刧塉⹇䀵滭⹓扆⺱翷㯨厬瑇矶ᡒ瑒叼ॖ瑞召兎㹂兖⅕瑞ख़㹚䙟⅖䙆䅝्峤楍兕ᱛॗ篯क़ŀ䥏䥈䥓㧻橈ㅗ橖ş橊ц⥕堤ᩎ㿡呁ў䥏ߵ㿹ⱖᩅ䥁ᩓ㿩ᩆ䟥ᩃㅗ灃ᩄᥛ㠹פ◺׵堢䅜⅚䑚ቊ秿⥖ม䗸婄奛㐷䙒汗幞ᅚ⛧楉ᅂS煆⹛֧楈䩘ᑉ秫尸♟煅Cّ牀㥌稸恗滰⅑柠兌॑ᡜ⅒फ़瑜兗ᙒ兎ज़剁ौ቉ढ़楅॑兂ၜ๘䣪乀㑁㡟摘ٗ㙏繒Ɍᙎ㩙无⁜㥈㥃⥓奋⥛奟⌰恖祎㣳维ᨧ䉞牖䥴℧䉚ᡂ楟ᅞᡈ光ᡂ⅔兇⹜籏ᙊ兘湆兌噎兘ใ楐慏㥑添塒晅᱖刻Ϣ乇娰⡔∱嗭盦੔簰⡉恢ợ兌ᙐᥗ硘ᥖ埤ᅘ䥐ㅔ䥚Ŝ䥄灁Ś䥌ㅖ䥜ᩇ߶ㅝŕщ⿽᥍䥍ⱏŗ呍ㅗ᥈䑄䅘㑏兒ⱼ濰⥆䅄⥋㩜⥆煋婚㿭ⰳ䑞⥒䥙Ŕ⢼㨪祈㛧祟࡞祊矽᏿⌣╒⑉⌧Ṇ奘㥛ְ࡛敃摘॒楔ग़楞㥂॒⅌Նॊ్㥓牕楜ቕ㹁兓楒俿៧楅ᱝ奕䡛砡繒䥐⡋䉆槹摜ى砤ᠠ橘䀢ᕍṝ繐九㠫幔埵ぐŝが䕝俤╓橌᥄䥛婘ㅏ橜ⱉ╖呉╙䕕ō䕑䥍ᥙ䥛䕕䥑ᩏ呀╗ⱟᥗ䥂䕇楍ߣⱛᠮШ灕啈⥋敆奅⠮奎囨敜⊵啙奘᛭桖㱖۬敕㑅㱞ᙏ੒刬㕙۽翧๘敋⡇⥊䅀⅜瑆㥐Ն楄࿮楞敍牑教楝㥅敋㥍敟牗㥙籊噄慍籁☵翠㡇俹ṓ慓繏Ṝṍ湃Ṍ㡍繖噉繅俪ᑛ繄ᅄ≛䀲ਲ਼晉⌽䯲ਫ畐൑屝籘ᑄ䱁੝Ṍ8ᑐ灈ᑏ畉畛䀤ᠮৼٛ栩൜才摆⠭癌橎僳ൔ⹛ൕ≊ᕘ㡟⥆⠣䉇⣸䵔ോ湉翬㹾ᕑ嗶盢㡖๗≘ᙎ∴♐⡖≑核㡈㟻ϰ栵㇧晉畔௩ऽ噊㻴寭凰䵂㡗ߤᑝṟ䵄砱ᐯ噝乁㨿繂⡔䕕ᐪ6့怽権ヮ㕔䀻啕橔%珳ⵇ姯⾥滣击˲䅕翠浙繘浓ⵜ秹㕎搨⟴浃翪秮灊ᯪ䕏搸员ⰱ埦䕛珦᥊䥐仾䅕奖۪浃奛╌⑟〉浉⹈㟫祂㛮灊㥕㕎ᡘňՁ㥎敐䡁敛ⷩ敌桃㥘噞㏨畀慚䁛䩅᱂ᅐ凩晙ᑌᅅ晎⡝䡗嘳㙋穂祙ⱳ䱈ŕᕍ橐奃ᕌ呙畓浒᥏婞䕌ㅀ啎ёᥚㅕ䕁䥕᥁ㅋŃⱇ䕕ㅋ⿳ㅀ癘䅀濴䅄㑙ᣯ浕⥖۬㟿ቚ矰則奈⟹盺橛䅉䏽⹛祃㵅㕟祍㕞ᵃ㕄克㕙ᵇ㕕ᵏ㕙敇⅚兆䡙㹄界๎䉓ϥ啀ᕂ䠷㹕㙌ⵄ⻡㡇䉍屎じᕒ嵉⌺ⵜٚੁṑ畅偘ਡ吮ቜ晚翮す棴ⵆ停ᕐ⡎橎偁橊嵔ᙆ嵉ⵇ免ᕐ䥒䕓ᕚ䕛ᕍ嵞ߣ嵟ᕑņ䥖ⱎ䥏嵅ᥕ呌啂寸㵒啋ᥚ啓䥏᥇䥔䑐奉絍啝෫㠪͌奏㹖灟寫♞旨㕚汆ɛ቗㵈ᵘ㹊㕃䓷㵃ᅘ澥⧻䓲ᵅ淦㠻栦⍏㵏ᅀ絗硁ᵖ敔Ք絔䙘⏭ᵄై噗⅖ᱛᵞ՗ᵒ噀㗿០Э样楝Ṇ之䊥ሣ留摕畝Ք≖畋繆捇毿絋㧤怹痶း㙚嵘㠶嵅ᕐ呓͑嵈ќ呂᥀⿷ᕂ䥎║䕐啔䍅䕙呝䕉䥚䍓呖䍃⿾䍊㵋䥟⿽׸╇ㅃ啕Ϣ捞㑅⥋ቀ恁⍉⍔⍗੊❷⾺⍉ᾧ䷡⍓䨨௮⍂恎卂䠿埦ᵟ㵎ᵍ⍈組Մ絚ौ絇⍂絝ᵀ畍䩛㥚ృ敘慙䡘㇣繟偅捁畇Ղ砠ᕀ⹃䱍╕煘澾卛੓⥙㵚癑*南栥卙ۧ㻠楇䅛㵞壠獙⍄ॖ㥚敌⅃⍇博⅜Օ㥀㍏⍖免楈捇㥌㍙兟ፈ姦။%%൚㠺姨㡆㡔䨵忹ౖ䨬祖捙繆捞慀ᕂ䵚㵖Ṇ捜⿦ᅉᕟᑅ橓た硋͉嵐ⱃ浏͂ፊ᥏ᕚፍ現ᥑ⥅ŉ㿢䍚ᩊ䍃㿾ᩅㅍ䥛ᥓ灃ፑ䍈╀奕䟦䅀協ࡀ⍒ᙛ䫴獜卒㕊❴獉⛭໸晁㕋ɕ峿䭓㠿อ卅⍃區࿫卑㥞楄䙙⅟區捂䙈㍏ⅅ獔㍁Ք界捁౐埸㉜峮ၗ⭍摇㈮ၐ歄Ṏ୑畁ᕁⵄ䕙ᕛ兇ⵗ䱝୔ፅ嵛ୌђፐ䍟୎ᥒㅎፘ啟嵒䍐㵋䕆䍓᥍፟䕁䍐╊㵇ፐ奛ᩚ㈼╝⭃ॅՉ婀⟽俢⥅䑃絈䍌濡╍翴ᩅ╟䍏仰⍚扈⻤⭔屋䭋奄㹘⭏♔⭙ۤ昪㗳㵀瑈楗盱䈢孌獒敂獆ῦ敖楑ῶ獅ᵁ⭚絜桋剕敞兘畍獒ၛ姤⥊ᓿ⭊䳤㭗烸歊䳢㭝伩≄燺୏戶ᕋ晞ୟ畜祕͟捝͆歔ńፀㅌፕ嵇ଢ଼嵞œ嵘䍉䕃歄䭞⿠㵓䕜問歊䭊啐᭎䭘᭛ፑ䭜䑔╟ㅒ濪᭜汆᭔⥜煏忡ᭊ⥙᭖⥋䑁⥙╆ହ㍅໶孏෽㍁祓㍕ᅃ䓬ݎ䏧㱅爬嵑卙Ɍ嵏祂⭊楉孊獅孊्孏卍叡獄቟⍓孙्⭄捝㏥᱆捝国ṓ䟼㯱㠲偘ᠥ⛰⡅爤⩟楖ᅅ奞㵒䊾E݈㹂卐籁ݕ⡅䊢䧧汓ီ栶㛩ݟ⌰❅搸❗Ᏽݜ獝㕙孓㕕孙㥙࿩楑⭛⅐䝊Ն絊経湉兌畝⣵䯯屔簷獑ᠼ澩㡈୉凤୆ỡ捖㭐⡍癊區໱୉㍙煟⁒䊢❊*❈叩㵇═戵杝束╝湆性䗬❛杀᝞孀Ր絞❘絑❁楅㥅❓孃ᵕ❋ᵗ孇ᵐ摁䙂㍊㻤仠䍏敕啘͂͛Ϡ⨩摅͇॑<ᙍ䭁䅞绤ᝀ孑祈孑#湙۾ᇨᝒ刾ᇦ❁孎❓݁❛݉❒ⷢ՗⍀䝉獇孎Օ獍答捁絝⣠栽Ṅطᝑ㭌歑嗢㘪ਰ♏姬怤祕㭉$坋᭝䭈㛩坓杄ᵐ戽⇷濫態ᅙ㯿㝂敌ᝓ卂᝛半ᝎ⭑楖य़ݟ癋❖Ֆ絟孟㥋㈢᳸ਨ幞㨫畑㍊ɉ杀⑖۽䯢ݘᵅ㵇䯿㝛旣♀睞壢慙濴᝕⍊⭌睆⭛㕛⍏݁ᝐ湆ՙ獉᝘捅᝜㍃仪㭜‶⩎僻ཛ样ཇ㉍䝘卒䊢ཞ淲癊ݛ⥑,余ۯ㑇ᅁ坑.但濸睚ཐ党⭉ᵗ十ཉ⯦睉⭎睕ཀ㝄䝃ཝ獚濴屇㹕ၘ㡓๝睉㭉畒ᑆ㍐坕㡊歅େ䱓㭂䕃ଡ଼ᥗ㭉歗୊፝䑍歄䍇嵌䍁ፔ啇歒筅፟歟Ō㵝ㅞ筟ⱆ㵟䥋坂᭏㟨㝄煎㵄佒֩佟ᭋ╌⍈瑒怵党㛢䠨ु佊稽⥜⭖❜ᝍ坒ᝃ坚᝙❚睉ཟ恏佟坁睈㝋楖䑖ቔ慃เ延㍋ၙ㭙畒㝅䝉ୋ䱞嵍ୋ㭅流歍䡔ⱙ歀筏筗⽘筟⽞ፍň潂筙ፒ䭇灆筂潆啐㑁䭞啉筜᭗ᩈ㝂汙潞ن盯潏煃潇䝅巨㽐埥䊥⾬ཆ⺪㽖仦ᐨᓰ曬瘤怢ȫ䳲໻㳺໫侵拥株㽔㣱吳㖷㣾糵栨ᬩ᳻睄㕘䊶㽐ཐ截㽀❁䣠壺㽕㵽廴擢哼ᠥ%㰲␾㽌1㽊䨹㽆糸瓪幙硈㕊磱罚᯸䳭∭⣷㵳瓼爤ݘ䊸Û㝄延罕~䏨姦仡佒㠹×⛿罆%础㵭硝Í搵罙吼䷬ሢሺ×䌯Ò罒刭Ûᗦ⻿ᓩм敁低䃔楑㈥罅㰢భ㽄䃔罈⍓ᓱ䃎㓩祐戧䃅䊴0⭜䩒刨⃚燴ÜÁ懬盿堢ᇻ᭑\"׳ᓬ⃋㍔%䊮∸⃁㗭⃕݁ᐽ䨿ሮᐨ塔䨸栺⫣㳲໯䥡嗨⛭Ǹ糤懮∷㽈㽴汳䃴㽻䃬ၦṥ଺圱嘢䋻囹ၢ稶᛬䣰ׯ।⵿彔᛹᧸ೳ⃋㍎∵⃍⃁佈溷ᅛ⃘਻/⃐ᇰ惝㳴 ෦㠦䈾ဪ᧾娵㽇壴惗㏼惌盲惁䳯ⱴ(溦惚䃤佱፼àይ椭惆堢‣惛⾫惞㙓ⷰ⤮乿惍ੈჇ䓪Ⴢ䃒⊥䊠$侟ᶥ俰崰嗼ର徶激呞擄抰冠ڰ冰吘Ѭ曮掰壃摆浘ᨤ挂摘挈࿰婰廞☜भ⯊愸âම١捞⥈⁢ʫ௰厀䲰≢浠⮊⅐昱櫰勏‰娥䇰嚄摐巰忰勢䀠@᡿冥硼ᡳ偷ࡳ.ᡸ䡷犁礪䡷.䡻ᨧ᡼窎恹ၻ䡾串⤩ࠤʆ塸暂%硸崄҄笨硱䟬硹䪋硽桵硹ᒅᒀ枰沋历笼縢灍ㆉ䈆*簣按劌暰䑿⊂刌ⁱ⼌➰គ䤣အ䜃抂⑷p沈沏䪋摽硸ㄠᑻ➆⑻ԩ᡾咍⑻⑿ѿ尠त摲咁恴⦶摶溉摶㊌ᑽ桰ᑲ慦䀡ྀ枵呻厎咎爨ᮃ⚄ᎎ爡䕉㰷⑳࿬ਲ਼尾㮇垎ऩम塲愭㔭䯠㑺㒏䆮㒂ᜪಀ⎭埮ಎ碤琬భ嚅Ɖᾪ碠㑴㚼埬璂㴠欯၏ဪᆃᣁࠫΈ琧㵥吢䨫徯启埬㐡ိ劁ဩ⺆榇⺋ࠣ␫ᆊ憎圣㈇ȫ✌ˋ౹ಃ斬ಂ㮩縣Ὄ縯悆•䱺ф㐮䱻ઉ䱷㴭䱿຋䱿䱻ࠨⱲ‪㎁秆ⱺ䢩䶹夅㲂瞌安䪋味摻呼Ẃ媈㒳⤵ẍ媂㸿漇琩渲⊋洢爬䪌䠤䴀㪇䰢㨩⑸羶〫屳ᖎ咈ᰭഩ殂ȩ∩⠬䑴⡷Ό㳏䓅䑹揄屶ᱼⅤẊڍβ籼䎉㡎偵Ꮙ籾ㆎ咁┨с劄䑺㝦㑵⠠⡾恲摺⮻䄂䀦ޏ䊳抃籵妳⑏䪎怠ဠ枼䉷呻廏米㟨ɼʌɷ怨ɼ㺆䔽ɺ䄬چ䉳摶䉽〴⢠枲漯攆枉倦搧檁{䴈ʆ㱿\"礡ᠤ㨫䉺爨摲ㄍ≲ᥠ徍债扼⟏Ή₎㟄忄灺磉⡷撥㡻呂埩埦氦䨡ဪ扷〦х匤ᱻ┊அ帬ڍ≳摽≳㾷琢纵籽䒍搷㐃≼咇≰找⧥㑴㨫ၷ夵\"焩䪂㉸㉽桴牽崲箽紀枾牾⾏昄⁲咏≿ᖌ瑹⠡⚈㤦㑵㱾朥牱箬瑰彩ⱽ㚡瑻䒥瑲素欫瑺㰩ƅ㏮䶤౻䰮攦☡ဦ౼䁩౸ጪⱷ౵爤᳨䱸媠汼帬汱䀧〪汾㸡ဣ䱷䱼憀ⱴ䈫汲ⱸ櫀᱿F瑴ȡ჋ⱻ灮⩶䱱䱵䱿㴯⩵汳汼Ⱳ܏◎橸溆䔼ᐠ牼Ⅱੳ摱੷桿㊁焷ᱳᝫ桳䊃牺⬃ࡿ䤤ぼ䡱昷簥徺!婼צ纋まṏぽཌࣂ災⡰缮灿玉災⬭灲桽࣢䨥᪍羻交ᴮ档把硵妲㩼䎁婲婻ᱰҾ婲犋厍婲᡻婴䡱ਠ㩲ㄏ穵塱埀埄ⲧك㩼欣⡷琧⡰穰桴穴桽ⴂ穷糦穽山究ඤᴨኃ穻恽⮸پ桯䪁硴ٴ㦽ⶽ䋧♺犅婾弃婵㸩⑻ٸ⡾术ٽ䯢ᚈⷌቷり䙸媪灷㩻⡿⡲㴨桷唏䙾⒊穹琌♹尬氪♻抈吋䑹♾ᆼ晼䎇♿♵庸晳硶ٻ➁ٿ硼ᰩ晱ᐸ㩿㑲+智୏晾䛄䙰忀呌灲ᙻ㩲累㩳ᐨ穽┬穻ᙸ♿ᙳ犈噹穵䪍究㊇䑵妽噳♳焠 〺䄘⠺䜮ⰴⳉҮ⺮ⶮ⿀睇爪ㇿㄛ㋶䮽ஔ獀n⦮⽶⪳凮ⶮ⦁⟈͐͐ū㍹؀䦷♎ⵎ⻡Ȱ瑠ǵȻ㋎⾰爄Ⲏ⩎⤄㟨㝎⹙䳎⮎⤿㗎⸠ʖ֣㞄㊎⼈ⰾⶎ⹨ဂʠӼ⾎⥡ͺ⵾垄㌾⤒¾⪾⨎⫊⺔Ў⢎⵨~⣼ɾ⨾⫹侾⼾⦒Ӽⴾ⩌烠ʾ⽤ㄎ⯶ⱑ޾⥞⹾⠺㙠ࠎⳁ⛞⻪畞ⷾ⺣䪞⸰ɞ⿪㞾⾗͞⵺マⶾ⻢朞⹒䗞⸎⢞Ⲣ戡⼬䙾Ⰵ㛋䢡Ⱗ䔞⨑ܞ⡬㔨瑞⭎⦾⤦⮾⳾⦲๡Ⲿ⩄Ϟ⽾⺳㑡⦔㉬㊡⿧显ⳡ⩡⹁⹣㘔㕡⣎⮾ⳬ㗡ⷎ⿎⡁⿁⡨狇仁⦁↴ۨΌډàرۢ佞⭡⤼䵾唁⼁⸰Ё⢁⵾⻴̡⢉ı⿷̱⤱֞⫇䶱⨁⼱⤁⩐Ɖآ恩஠ܱ⺾ⷁ⻢憴ݱ⾠ӱ⩹໱⡱⧎ⲱ⿞⨻け⣱⼿ㅑ⧱⿃㜈⻑⩑ⷑ⥂㕱⿪㊑ⵑ、Ⱎⰱ⥒俱䄑⿑⯡⺱⾕ࠑ⭑⢑⫹䤩ⴱƁ⇬⧁ⴎ⵾嚩⽑⯡Ҹⶣ㞩⬩⺣亩⪩⦩ⳞⳉѨ±ⱩⰒ㙩ⱱⰀ⻩⹣㌌⳩⠡⿱䕉⡩⺔ӄⶣ㓉⵩⫇䵉⦁➨͉⽡⻢暉⫉⯺⢪׉ⱉ⻋争⦁⁪۴⼑⯱⿱䀹ⷩ⺔ʁⶣ㔹ⶁ⩉ⱠԹ⩺㊹⠱⸹ⱑưʹ⥾Ⱪ⢹ⳁⅹⴂȉ⼱䫹ⶵД獠Ɖ⨱⤬瑙⤉⼦ƴÀՙބ¨πˈӰԢ⮄Ҁ΄¦P൙⿉⦹『癣㎨ؐ疨δࠐ痱ⶩ⻢朙ⱨؙ〙⭹⢉܎⩐ɄʈɄ Ĳሤ❔娧㓉&搢ሤ䨒ሤ搢ሠ\"䤲Ř㤲ͷᒠ8Ĳƀ㩺¸ĲʲĲ ɉणᮠ䀡䅴牶ⴡ模ढ┡ढ熹ठӻӹठ!㕄ㅈ⦡⭡⪖⫄瘙⬞⮆勳峨㴶⬡⭣勥Ⱁ意䪆ψ⢫ù₩ƶ汃淙禋₯©ǂ剠õ汼⃎ᵬ䵯z䂩ø䯨䁫䴰Ⅵ涐⯣䵱㰻በĲ˺ⅈ⣱峨㷾⯊琍⬀爬号Ș⌬怤居⫒⬹狽⫺ᵇċ⎅⩠Ñ⪏©ȂĀċ␌↥䅲Đ䭍Ȍ₶೑⯱抣⩏©ŲJ猉⪢䲩lȑ冒ǥǐ剠Ɓ⩃ƙ⭽玝⩝⬥⯑ೄ₄䇽Ⱍ⮉玝⯇˝⯪⬬⁋⫉Ư涶洣⮣⯜䄻ţ⯣⮌ś⮃⯀Ǣ䉠ǃ⭩⁼℃⯑⬗䆶氳Ⰳᵍų⫂⅊淳⯁北V捓⭆ಷ⭍⪈⁢䄁⩃ķ⪅㲋嶋⨱ଽ⯤㊻Ⱈ≤サ挃䭭
... [47166 more characters cut, run the example to see the whole response]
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
{"type":"hello","clientName":"client-0","versions":{"flowr":"2.17.22","r":"4.5.0","engine":"r-shell"}}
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
{"type":"response-file-analysis","format":"json","id":"1","results":{"parse":{"files":[{"parsed":"[1,1,1,6,7,0,\"expr\",false,\"x <- 1\"],[1,1,1,1,1,3,\"SYMBOL\",true,\"x\"],[1,1,1,1,3,7,\"expr\",false,\"x\"],[1,3,1,4,2,7,\"LEFT_ASSIGN\",true,\"<-\"],[1,6,1,6,4,5,\"NUM_CONST\",true,\"1\"],[1,6,1,6,5,7,\"expr\",false,\"1\"],[2,1,2,5,16,0,\"expr\",false,\"x + 1\"],[2,1,2,1,10,12,\"SYMBOL\",true,\"x\"],[2,1,2,1,12,16,\"expr\",false,\"x\"],[2,3,2,3,11,16,\"'+'\",true,\"+\"],[2,5,2,5,13,14,\"NUM_CONST\",true,\"1\"],[2,5,2,5,14,16,\"expr\",false,\"1\"]","filePath":"/tmp/tmp-5917-B63x5AoeoIZ6-.R"}],".meta":{}},"normalize":{"ast":{"type":"RProject","files":[{"root":{"type":"RExpressionList","children":[{"type":"RBinaryOp","location":[1,3,1,4],"lhs":{"type":"RSymbol","location":[1,1,1,1],"content":"x","lexeme":"x","info":{"fullRange":[1,1,1,1],"adToks":[],"id":0,"parent":2,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-5917-B63x5AoeoIZ6-.R"}},"rhs":{"location":[1,6,1,6],"lexeme":"1","info":{"fullRange":[1,6,1,6],"adToks":[],"id":1,"parent":2,"role":"bin-r","index":1,"nest":0,"file":"/tmp/tmp-5917-B63x5AoeoIZ6-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,1,1,6],"adToks":[],"id":2,"parent":6,"nest":0,"file":"/tmp/tmp-5917-B63x5AoeoIZ6-.R","index":0,"role":"el-c"}},{"type":"RBinaryOp","location":[2,3,2,3],"lhs":{"type":"RSymbol","location":[2,1,2,1],"content":"x","lexeme":"x","info":{"fullRange":[2,1,2,1],"adToks":[],"id":3,"parent":5,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-5917-B63x5AoeoIZ6-.R"}},"rhs":{"location":[2,5,2,5],"lexeme":"1","info":{"fullRange":[2,5,2,5],"adToks":[],"id":4,"parent":5,"role":"bin-r","index":1,"nest":0,"file":"/tmp/tmp-5917-B63x5AoeoIZ6-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"operator":"+","lexeme":"+","info":{"fullRange":[2,1,2,5],"adToks":[],"id":5,"parent":6,"nest":0,"file":"/tmp/tmp-5917-B63x5AoeoIZ6-.R","index":1,"role":"el-c"}}],"info":{"adToks":[],"id":6,"nest":0,"file":"/tmp/tmp-5917-B63x5AoeoIZ6-.R","role":"root","index":0}},"filePath":"/tmp/tmp-5917-B63x5AoeoIZ6-.R"}],"info":{"id":7}},".meta":{}},"dataflow":{"unknownReferences":[],"in":[{"nodeId":2,"name":"<-","type":2},{"nodeId":5,"name":"+","type":2}],"out":[{"nodeId":0,"name":"x","type":4,"definedAt":2,"value":[1]}],"environment":{"level":0,"current":{"id":1557,"parent":"<BuiltInEnvironment>","memory":[["x",[{"nodeId":0,"name":"x","type":4,"definedAt":2,"value":[1]}]],["#sink:output",[{"nodeId":5,"name":"#sink:output","type":4,"definedAt":5,"cds":[]}]]],"globalEnv":true}},"graph":{"rootVertices":[1,0,2,3,4,5],"vertexInformation":[[1,{"tag":"value","id":1}],[0,{"tag":"vdef","id":0,"source":[1]}],[2,{"tag":"fcall","id":2,"name":"<-","onlyBuiltin":true,"args":[{"nodeId":0,"type":32},{"nodeId":1,"type":32}],"origin":["builtin:assign"]}],[3,{"tag":"use","id":3}],[4,{"tag":"value","id":4}],[5,{"tag":"fcall","id":5,"name":"+","onlyBuiltin":true,"args":[{"nodeId":3,"type":32},{"nodeId":4,"type":32}],"origin":["builtin:d"]}]],"edgeInformation":[[2,[[1,{"types":65}],[0,{"types":72}],["built-in:<-",{"types":5}],[3,{"types":4096}]]],[1,[[0,{"types":4096}]]],[0,[[2,{"types":4098}],[1,{"types":2}]]],[5,[[3,{"types":65}],[4,{"types":65}],["built-in:+",{"types":5}]]],[3,[[0,{"types":1}],[4,{"types":4096}]]],[4,[[5,{"types":4096}]]]],"_unknownSideEffects":[],"_ambientAccess":[[5,{"reads":["#options","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}]]},"entryPoint":2,"cfgEntry":1,"exitPoints":[{"type":0,"nodeId":5}],"hooks":[],".meta":{}}}}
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
{"type":"response-slice","id":"2","results":{"slice":{"timesHitThreshold":0,"result":[3,0,2,1],"slicedFor":[3,3],"freeNames":[],".meta":{}},"reconstruct":{"code":"x <- 1\nx","files":[{"path":"/tmp/tmp-5917-B63x5AoeoIZ6-.R","code":"x <- 1\nx"}],"linesWithAutoSelected":0,".meta":{}}}}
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
{"type":"hello","clientName":"client-0","versions":{"flowr":"2.17.22","r":"4.5.0","engine":"r-shell"}}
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

You are running flowR v2.17.22 (use :version for details). Check for newer releases and per-install upgrade steps (Docker, npm, source) at:
  https://github.com/flowr-analysis/flowr/releases
```

</details>
				
```json
{"type":"response-repl-execution","id":"1","result":"\nIf enabled ('--r-session-access' and if using the 'r-shell' engine), you can just enter R expressions which get evaluated right away:\nR> 1 + 1\n[1] 2\n\nBesides that, you can use the following commands. The scripts can accept further arguments. In general, those ending with [*] may be called with and without the star. \nThere are the following basic commands:\n  :controlflow[*]     Get mermaid code for the control-flow graph of R code (star: Returns the URL to mermaid.live) (aliases: :cfg, :cf)\n     variants: :controlflowbb[*] (:cfgb, :cfb)\n  :dataflow[*]        Get mermaid code for the dataflow graph (star: Returns the URL to mermaid.live) (aliases: :d, :df)\n     variants: :dataflowascii (:df!), :dataflowsilent (:d#, :df#), :dataflowsimple[*] (:ds, :dfs)\n  :execute            Execute the given code as R code. This requires the `--r-session-access` flag to be set and requires the r-shell engine. (aliases: :e, :r)\n  :help               Show help information (aliases: :h, :?)\n  :normalize[*]       Get mermaid code for the normalized AST of R code (star: Returns the URL to mermaid.live) (alias: :n)\n     variants: :normalize# (:n#)\n  :parse              Prints ASCII Art of the parsed, unmodified AST (alias: :p)\n  :query[*]           Query the given R code (use 'help' for more information) (star: Similar to query, but returns the output in json format.)\n  :quit               End the repl (aliases: :q, :exit)\n  :signature          Inspect and extend the signature database: `query` (identical to :query @signature), `info <name>` for where a function comes from (identical to :query @function-info), `add <path>` to mount another database/source, `download` to fetch the full-history database. (alias: :sig)\n  :version            Prints the version of flowR as well as the current version of R\n\nFurthermore, you can directly call the following scripts which accept arguments. If you are unsure, try to add --help after the command.\n  :benchmark          Benchmark the static backwards slicer\n  :slicer             Static backwards executable slicer for R\n  :summarizer         Summarize the results of the benchmark\n\nYou can combine commands by separating them with a semicolon ;.\n\nCommands that accept a file path support two path prefixes:\n  file://<path>   run the command once on the given file or folder\n  watch://<path>  re-run the command whenever the file (or any file in the folder) changes\n                     Press Ctrl+C or enter any other command to leave watch mode.\n\nYou are running flowR v2.17.22 (use :version for details). Check for newer releases and per-install upgrade steps (Docker, npm, source) at:\n  https://github.com/flowr-analysis/flowr/releases\n","stream":"stdout"}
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
{"type":"hello","clientName":"client-0","versions":{"flowr":"2.17.22","r":"4.5.0","engine":"r-shell"}}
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
{"type":"response-file-analysis","format":"json","id":"1","results":{"parse":{"files":[{"parsed":"[1,1,1,15,10,0,\"expr\",false,\"library(ggplot)\"],[1,1,1,7,1,3,\"SYMBOL_FUNCTION_CALL\",true,\"library\"],[1,1,1,7,3,10,\"expr\",false,\"library\"],[1,8,1,8,2,10,\"'('\",true,\"(\"],[1,9,1,14,4,6,\"SYMBOL\",true,\"ggplot\"],[1,9,1,14,6,10,\"expr\",false,\"ggplot\"],[1,15,1,15,5,10,\"')'\",true,\")\"],[2,1,2,14,23,0,\"expr\",false,\"library(dplyr)\"],[2,1,2,7,14,16,\"SYMBOL_FUNCTION_CALL\",true,\"library\"],[2,1,2,7,16,23,\"expr\",false,\"library\"],[2,8,2,8,15,23,\"'('\",true,\"(\"],[2,9,2,13,17,19,\"SYMBOL\",true,\"dplyr\"],[2,9,2,13,19,23,\"expr\",false,\"dplyr\"],[2,14,2,14,18,23,\"')'\",true,\")\"],[3,1,3,14,36,0,\"expr\",false,\"library(readr)\"],[3,1,3,7,27,29,\"SYMBOL_FUNCTION_CALL\",true,\"library\"],[3,1,3,7,29,36,\"expr\",false,\"library\"],[3,8,3,8,28,36,\"'('\",true,\"(\"],[3,9,3,13,30,32,\"SYMBOL\",true,\"readr\"],[3,9,3,13,32,36,\"expr\",false,\"readr\"],[3,14,3,14,31,36,\"')'\",true,\")\"],[5,1,5,25,42,-59,\"COMMENT\",true,\"# read data with read_csv\"],[6,1,6,28,59,0,\"expr\",false,\"data <- read_csv('data.csv')\"],[6,1,6,4,45,47,\"SYMBOL\",true,\"data\"],[6,1,6,4,47,59,\"expr\",false,\"data\"],[6,6,6,7,46,59,\"LEFT_ASSIGN\",true,\"<-\"],[6,9,6,28,57,59,\"expr\",false,\"read_csv('data.csv')\"],[6,9,6,16,48,50,\"SYMBOL_FUNCTION_CALL\",true,\"read_csv\"],[6,9,6,16,50,57,\"expr\",false,\"read_csv\"],[6,17,6,17,49,57,\"'('\",true,\"(\"],[6,18,6,27,51,53,\"STR_CONST\",true,\"'data.csv'\"],[6,18,6,27,53,57,\"expr\",false,\"'data.csv'\"],[6,28,6,28,52,57,\"')'\",true,\")\"],[7,1,7,30,76,0,\"expr\",false,\"data2 <- read_csv('data2.csv')\"],[7,1,7,5,62,64,\"SYMBOL\",true,\"data2\"],[7,1,7,5,64,76,\"expr\",false,\"data2\"],[7,7,7,8,63,76,\"LEFT_ASSIGN\",true,\"<-\"],[7,10,7,30,74,76,\"expr\",false,\"read_csv('data2.csv')\"],[7,10,7,17,65,67,\"SYMBOL_FUNCTION_CALL\",true,\"read_csv\"],[7,10,7,17,67,74,\"expr\",false,\"read_csv\"],[7,18,7,18,66,74,\"'('\",true,\"(\"],[7,19,7,29,68,70,\"STR_CONST\",true,\"'data2.csv'\"],[7,19,7,29,70,74,\"expr\",false,\"'data2.csv'\"],[7,30,7,30,69,74,\"')'\",true,\")\"],[9,1,9,17,98,0,\"expr\",false,\"m <- mean(data$x)\"],[9,1,9,1,81,83,\"SYMBOL\",true,\"m\"],[9,1,9,1,83,98,\"expr\",false,\"m\"],[9,3,9,4,82,98,\"LEFT_ASSIGN\",true,\"<-\"],[9,6,9,17,96,98,\"expr\",false,\"mean(data$x)\"],[9,6,9,9,84,86,\"SYMBOL_FUNCTION_CALL\",true,\"mean\"],[9,6,9,9,86,96,\"expr\",false,\"mean\"],[9,10,9,10,85,96,\"'('\",true,\"(\"],[9,11,9,16,91,96,\"expr\",false,\"data$x\"],[9,11,9,14,87,89,\"SYMBOL\",true,\"data\"],[9,11,9,14,89,91,\"expr\",false,\"data\"],[9,15,9,15,88,91,\"'$'\",true,\"$\"],[9,16,9,16,90,91,\"SYMBOL\",true,\"x\"],[9,17,9,17,92,96,\"')'\",true,\")\"],[10,1,10,8,110,0,\"expr\",false,\"print(m)\"],[10,1,10,5,101,103,\"SYMBOL_FUNCTION_CALL\",true,\"print\"],[10,1,10,5,103,110,\"expr\",false,\"print\"],[10,6,10,6,102,110,\"'('\",true,\"(\"],[10,7,10,7,104,106,\"SYMBOL\",true,\"m\"],[10,7,10,7,106,110,\"expr\",false,\"m\"],[10,8,10,8,105,110,\"')'\",true,\")\"],[12,1,14,20,158,0,\"expr\",false,\"data %>%\\n\\tggplot(aes(x = x, y = y)) +\\n\\tgeom_point()\"],[12,1,13,33,149,158,\"expr\",false,\"data %>%\\n\\tggplot(aes(x = x, y = y))\"],[12,1,12,4,116,118,\"SYMBOL\",true,\"data\"],[12,1,12,4,118,149,\"expr\",false,\"data\"],[12,6,12,8,117,149,\"SPECIAL\",true,\"%>%\"],[13,9,13,33,147,149,\"expr\",false,\"ggplot(aes(x = x, y = y))\"],[13,9,13,14,120,122,\"SYMBOL_FUNCTION_CALL\",true,\"ggplot\"],[13,9,13,14,122,147,\"expr\",false,\"ggplot\"],[13,15,13,15,121,147,\"'('\",true,\"(\"],[13,16,13,32,142,147,\"expr\",false,\"aes(x = x, y = y)\"],[13,16,13,18,123,125,\"SYMBOL_FUNCTION_CALL\",true,\"aes\"],[13,16,13,18,125,142,\"expr\",false,\"aes\"],[13,19,13,19,124,142,\"'('\",true,\"(\"],[13,20,13,20,126,142,\"SYMBOL_SUB\",true,\"x\"],[13,22,13,22,127,142,\"EQ_SUB\",true,\"=\"],[13,24,13,24,128,130,\"SYMBOL\",true,\"x\"],[13,24,13,24,130,142,\"expr\",false,\"x\"],[13,25,13,25,129,142,\"','\",true,\",\"],[13,27,13,27,134,142,\"SYMBOL_SUB\",true,\"y\"],[13,29,13,29,135,142,\"EQ_SUB\",true,\"=\"],[13,31,13,31,136,138,\"SYMBOL\",true,\"y\"],[13,31,13,31,138,142,\"expr\",false,\"y\"],[13,32,13,32,137,142,\"')'\",true,\")\"],[13,33,13,33,143,147,\"')'\",true,\")\"],[13,35,13,35,148,158,\"'+'\",true,\"+\"],[14,9,14,20,156,158,\"expr\",false,\"geom_point()\"],[14,9,14,18,151,153,\"SYMBOL_FUNCTION_CALL\",true,\"geom_point\"],[14,9,14,18,153,156,\"expr\",false,\"geom_point\"],[14,19,14,19,152,156,\"'('\",true,\"(\"],[14,20,14,20,154,156,\"')'\",true,\")\"],[16,1,16,22,184,0,\"expr\",false,\"plot(data2$x, data2$y)\"],[16,1,16,4,163,165,\"SYMBOL_FUNCTION_CALL\",true,\"plot\"],[16,1,16,4,165,184,\"expr\",false,\"plot\"],[16,5,16,5,164,184,\"'('\",true,\"(\"],[16,6,16,12,170,184,\"expr\",false,\"data2$x\"],[16,6,16,10,166,168,\"SYMBOL\",true,\"data2\"],[16,6,16,10,168,170,\"expr\",false,\"data2\"],[16,11,16,11,167,170,\"'$'\",true,\"$\"],[16,12,16,12,169,170,\"SYMBOL\",true,\"x\"],[16,13,16,13,171,184,\"','\",true,\",\"],[16,15,16,21,179,184,\"expr\",false,\"data2$y\"],[16,15,16,19,175,177,\"SYMBOL\",true,\"data2\"],[16,15,16,19,177,179,\"expr\",false,\"data2\"],[16,20,16,20,176,179,\"'$'\",true,\"$\"],[16,21,16,21,178,179,\"SYMBOL\",true,\"y\"],[16,22,16,22,180,184,\"')'\",true,\")\"],[17,1,17,24,209,0,\"expr\",false,\"points(data2$x, data2$y)\"],[17,1,17,6,188,190,\"SYMBOL_FUNCTION_CALL\",true,\"points\"],[17,1,17,6,190,209,\"expr\",false,\"points\"],[17,7,17,7,189,209,\"'('\",true,\"(\"],[17,8,17,14,195,209,\"expr\",false,\"data2$x\"],[17,8,17,12,191,193,\"SYMBOL\",true,\"data2\"],[17,8,17,12,193,195,\"expr\",false,\"data2\"],[17,13,17,13,192,195,\"'$'\",true,\"$\"],[17,14,17,14,194,195,\"SYMBOL\",true,\"x\"],[17,15,17,15,196,209,\"','\",true,\",\"],[17,17,17,23,204,209,\"expr\",false,\"data2$y\"],[17,17,17,21,200,202,\"SYMBOL\",true,\"data2\"],[17,17,17,21,202,204,\"expr\",false,\"data2\"],[17,22,17,22,201,204,\"'$'\",true,\"$\"],[17,23,17,23,203,204,\"SYMBOL\",true,\"y\"],[17,24,17,24,205,209,\"')'\",true,\")\"],[19,1,19,20,235,0,\"expr\",false,\"print(mean(data2$k))\"],[19,1,19,5,215,217,\"SYMBOL_FUNCTION_CALL\",true,\"print\"],[19,1,19,5,217,235,\"expr\",false,\"print\"],[19,6,19,6,216,235,\"'('\",true,\"(\"],[19,7,19,19,230,235,\"expr\",false,\"mean(data2$k)\"],[19,7,19,10,218,220,\"SYMBOL_FUNCTION_CALL\",true,\"mean\"],[19,7,19,10,220,230,\"expr\",false,\"mean\"],[19,11,19,11,219,230,\"'('\",true,\"(\"],[19,12,19,18,225,230,\"expr\",false,\"data2$k\"],[19,12,19,16,221,223,\"SYMBOL\",true,\"data2\"],[19,12,19,16,223,225,\"expr\",false,\"data2\"],[19,17,19,17,222,225,\"'$'\",true,\"$\"],[19,18,19,18,224,225,\"SYMBOL\",true,\"k\"],[19,19,19,19,226,230,\"')'\",true,\")\"],[19,20,19,20,231,235,\"')'\",true,\")\"]","filePath":"/tmp/tmp-5917-tcLrBJJlMI20-.R"}],".meta":{}},"normalize":{"ast":{"type":"RProject","files":[{"root":{"type":"RExpressionList","children":[{"type":"RFunctionCall","named":true,"location":[1,1,1,7],"lexeme":"library","functionName":{"type":"RSymbol","location":[1,1,1,7],"content":"library","lexeme":"library","info":{"fullRange":[1,1,1,15],"adToks":[],"id":0,"parent":3,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-5917-tcLrBJJlMI20-.R"}},"arguments":[{"type":"RArgument","location":[1,9,1,14],"lexeme":"ggplot","value":{"type":"RSymbol","location":[1,9,1,14],"content":"ggplot","lexeme":"ggplot","info":{"fullRange":[1,9,1,14],"adToks":[],"id":1,"parent":2,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-5917-tcLrBJJlMI20-.R"}},"info":{"fullRange":[1,9,1,14],"adToks":[],"id":2,"parent":3,"nest":0,"file":"/tmp/tmp-5917-tcLrBJJlMI20-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[1,1,1,15],"adToks":[],"id":3,"parent":90,"nest":0,"file":"/tmp/tmp-5917-tcLrBJJlMI20-.R","index":0,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[2,1,2,7],"lexeme":"library","functionName":{"type":"RSymbol","location":[2,1,2,7],"content":"library","lexeme":"library","info":{"fullRange":[2,1,2,14],"adToks":[],"id":4,"parent":7,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-5917-tcLrBJJlMI20-.R"}},"arguments":[{"type":"RArgument","location":[2,9,2,13],"lexeme":"dplyr","value":{"type":"RSymbol","location":[2,9,2,13],"content":"dplyr","lexeme":"dplyr","info":{"fullRange":[2,9,2,13],"adToks":[],"id":5,"parent":6,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-5917-tcLrBJJlMI20-.R"}},"info":{"fullRange":[2,9,2,13],"adToks":[],"id":6,"parent":7,"nest":0,"file":"/tmp/tmp-5917-tcLrBJJlMI20-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[2,1,2,14],"adToks":[],"id":7,"parent":90,"nest":0,"file":"/tmp/tmp-5917-tcLrBJJlMI20-.R","index":1,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[3,1,3,7],"lexeme":"library","functionName":{"type":"RSymbol","location":[3,1,3,7],"content":"library","lexeme":"library","info":{"fullRange":[3,1,3,14],"adToks":[],"id":8,"parent":11,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-5917-tcLrBJJlMI20-.R"}},"arguments":[{"type":"RArgument","location":[3,9,3,13],"lexeme":"readr","value":{"type":"RSymbol","location":[3,9,3,13],"content":"readr","lexeme":"readr","info":{"fullRange":[3,9,3,13],"adToks":[],"id":9,"parent":10,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-5917-tcLrBJJlMI20-.R"}},"info":{"fullRange":[3,9,3,13],"adToks":[],"id":10,"parent":11,"nest":0,"file":"/tmp/tmp-5917-tcLrBJJlMI20-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[3,1,3,14],"adToks":[],"id":11,"parent":90,"nest":0,"file":"/tmp/tmp-5917-tcLrBJJlMI20-.R","index":2,"role":"el-c"}},{"type":"RBinaryOp","location":[6,6,6,7],"lhs":{"type":"RSymbol","location":[6,1,6,4],"content":"data","lexeme":"data","info":{"fullRange":[6,1,6,4],"adToks":[],"id":12,"parent":17,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-5917-tcLrBJJlMI20-.R"}},"rhs":{"type":"RFunctionCall","named":true,"location":[6,9,6,16],"lexeme":"read_csv","functionName":{"type":"RSymbol","location":[6,9,6,16],"content":"read_csv","lexeme":"read_csv","info":{"fullRange":[6,9,6,28],"adToks":[],"id":13,"parent":16,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-5917-tcLrBJJlMI20-.R"}},"arguments":[{"type":"RArgument","location":[6,18,6,27],"lexeme":"'data.csv'","value":{"type":"RString","location":[6,18,6,27],"content":{"str":"data.csv","quotes":"'"},"lexeme":"'data.csv'","info":{"fullRange":[6,18,6,27],"adToks":[],"id":14,"parent":15,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-5917-tcLrBJJlMI20-.R"}},"info":{"fullRange":[6,18,6,27],"adToks":[],"id":15,"parent":16,"nest":0,"file":"/tmp/tmp-5917-tcLrBJJlMI20-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[6,9,6,28],"adToks":[],"id":16,"parent":17,"nest":0,"file":"/tmp/tmp-5917-tcLrBJJlMI20-.R","index":1,"role":"bin-r"}},"operator":"<-","lexeme":"<-","info":{"fullRange":[6,1,6,28],"adToks":[{"type":"RComment","location":[5,1,5,25],"lexeme":"# read data with read_csv","info":{"fullRange":[6,1,6,28],"adToks":[]}}],"id":17,"parent":90,"nest":0,"file":"/tmp/tmp-5917-tcLrBJJlMI20-.R","index":3,"role":"el-c"}},{"type":"RBinaryOp","location":[7,7,7,8],"lhs":{"type":"RSymbol","location":[7,1,7,5],"content":"data2","lexeme":"data2","info":{"fullRange":[7,1,7,5],"adToks":[],"id":18,"parent":23,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-5917-tcLrBJJlMI20-.R"}},"rhs":{"type":"RFunctionCall","named":true,"location":[7,10,7,17],"lexeme":"read_csv","functionName":{"type":"RSymbol","location":[7,10,7,17],"content":"read_csv","lexeme":"read_csv","info":{"fullRange":[7,10,7,30],"adToks":[],"id":19,"parent":22,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-5917-tcLrBJJlMI20-.R"}},"arguments":[{"type":"RArgument","location":[7,19,7,29],"lexeme":"'data2.csv'","value":{"type":"RString","location":[7,19,7,29],"content":{"str":"data2.csv","quotes":"'"},"lexeme":"'data2.csv'","info":{"fullRange":[7,19,7,29],"adToks":[],"id":20,"parent":21,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-5917-tcLrBJJlMI20-.R"}},"info":{"fullRange":[7,19,7,29],"adToks":[],"id":21,"parent":22,"nest":0,"file":"/tmp/tmp-5917-tcLrBJJlMI20-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[7,10,7,30],"adToks":[],"id":22,"parent":23,"nest":0,"file":"/tmp/tmp-5917-tcLrBJJlMI20-.R","index":1,"role":"bin-r"}},"operator":"<-","lexeme":"<-","info":{"fullRange":[7,1,7,30],"adToks":[],"id":23,"parent":90,"nest":0,"file":"/tmp/tmp-5917-tcLrBJJlMI20-.R","index":4,"role":"el-c"}},{"type":"RBinaryOp","location":[9,3,9,4],"lhs":{"type":"RSymbol","location":[9,1,9,1],"content":"m","lexeme":"m","info":{"fullRange":[9,1,9,1],"adToks":[],"id":24,"parent":32,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-5917-tcLrBJJlMI20-.R"}},"rhs":{"type":"RFunctionCall","named":true,"location":[9,6,9,9],"lexeme":"mean","functionName":{"type":"RSymbol","location":[9,6,9,9],"content":"mean","lexeme":"mean","info":{"fullRange":[9,6,9,17],"adToks":[],"id":25,"parent":31,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-5917-tcLrBJJlMI20-.R"}},"arguments":[{"type":"RArgument","location":[9,11,9,16],"lexeme":"data$x","value":{"type":"RAccess","location":[9,15,9,15],"lexeme":"$","accessed":{"type":"RSymbol","location":[9,11,9,14],"content":"data","lexeme":"data","info":{"fullRange":[9,11,9,14],"adToks":[],"id":26,"parent":29,"role":"acc","index":0,"nest":0,"file":"/tmp/tmp-5917-tcLrBJJlMI20-.R"}},"operator":"$","access":[{"type":"RArgument","location":[9,16,9,16],"lexeme":"x","value":{"type":"RSymbol","location":[9,16,9,16],"content":"x","lexeme":"x","info":{"fullRange":[9,16,9,16],"adToks":[],"id":27,"parent":28,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-5917-tcLrBJJlMI20-.R"}},"info":{"fullRange":[9,16,9,16],"adToks":[],"id":28,"parent":29,"nest":0,"file":"/tmp/tmp-5917-tcLrBJJlMI20-.R","index":1,"role":"idx-acc"}}],"info":{"fullRange":[9,11,9,16],"adToks":[],"id":29,"parent":30,"nest":0,"file":"/tmp/tmp-5917-tcLrBJJlMI20-.R","index":0,"role":"arg-v"}},"info":{"fullRange":[9,11,9,16],"adToks":[],"id":30,"parent":31,"nest":0,"file":"/tmp/tmp-5917-tcLrBJJlMI20-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[9,6,9,17],"adToks":[],"id":31,"parent":32,"nest":0,"file":"/tmp/tmp-5917-tcLrBJJlMI20-.R","index":1,"role":"bin-r"}},"operator":"<-","lexeme":"<-","info":{"fullRange":[9,1,9,17],"adToks":[],"id":32,"parent":90,"nest":0,"file":"/tmp/tmp-5917-tcLrBJJlMI20-.R","index":5,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[10,1,10,5],"lexeme":"print","functionName":{"type":"RSymbol","location":[10,1,10,5],"content":"print","lexeme":"print","info":{"fullRange":[10,1,10,8],"adToks":[],"id":33,"parent":36,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-5917-tcLrBJJlMI20-.R"}},"arguments":[{"type":"RArgument","location":[10,7,10,7],"lexeme":"m","value":{"type":"RSymbol","location":[10,7,10,7],"content":"m","lexeme":"m","info":{"fullRange":[10,7,10,7],"adToks":[],"id":34,"parent":35,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-5917-tcLrBJJlMI20-.R"}},"info":{"fullRange":[10,7,10,7],"adToks":[],"id":35,"parent":36,"nest":0,"file":"/tmp/tmp-5917-tcLrBJJlMI20-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[10,1,10,8],"adToks":[],"id":36,"parent":90,"nest":0,"file":"/tmp/tmp-5917-tcLrBJJlMI20-.R","index":6,"role":"el-c"}},{"type":"RBinaryOp","location":[13,35,13,35],"lhs":{"type":"RFunctionCall","named":true,"infixSpecial":true,"lexeme":"data %>%\n\tggplot(aes(x = x, y = y))","location":[12,6,12,8],"functionName":{"type":"RSymbol","location":[12,6,12,8],"lexeme":"%>%","content":"%>%","info":{"id":37,"parent":52,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-5917-tcLrBJJlMI20-.R"}},"arguments":[{"type":"RArgument","location":[12,1,12,4],"value":{"type":"RSymbol","location":[12,1,12,4],"content":"data","lexeme":"data","info":{"fullRange":[12,1,12,4],"adToks":[],"id":38,"parent":39,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-5917-tcLrBJJlMI20-.R"}},"lexeme":"data","info":{"id":39,"parent":52,"nest":0,"file":"/tmp/tmp-5917-tcLrBJJlMI20-.R","index":1,"role":"call-arg"}},{"type":"RArgument","location":[13,9,13,14],"value":{"type":"RFunctionCall","named":true,"location":[13,9,13,14],"lexeme":"ggplot","functionName":{"type":"RSymbol","location":[13,9,13,14],"content":"ggplot","lexeme":"ggplot","info":{"fullRange":[13,9,13,33],"adToks":[],"id":40,"parent":50,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-5917-tcLrBJJlMI20-.R"}},"arguments":[{"type":"RArgument","location":[13,16,13,32],"lexeme":"aes(x = x, y = y)","value":{"type":"RFunctionCall","named":true,"location":[13,16,13,18],"lexeme":"aes","functionName":{"type":"RSymbol","location":[13,16,13,18],"content":"aes","lexeme":"aes","info":{"fullRange":[13,16,13,32],"adToks":[],"id":41,"parent":48,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-5917-tcLrBJJlMI20-.R"}},"arguments":[{"type":"RArgument","location":[13,20,13,20],"lexeme":"x","name":{"type":"RSymbol","location":[13,20,13,20],"content":"x","lexeme":"x","info":{"fullRange":[13,20,13,20],"adToks":[],"id":42,"parent":44,"role":"arg-n","index":0,"nest":0,"file":"/tmp/tmp-5917-tcLrBJJlMI20-.R"}},"value":{"type":"RSymbol","location":[13,24,13,24],"content":"x","lexeme":"x","info":{"fullRange":[13,24,13,24],"adToks":[],"id":43,"parent":44,"role":"arg-v","index":1,"nest":0,"file":"/tmp/tmp-5917-tcLrBJJlMI20-.R"}},"info":{"fullRange":[13,20,13,20],"adToks":[],"id":44,"parent":48,"nest":0,"file":"/tmp/tmp-5917-tcLrBJJlMI20-.R","index":1,"role":"call-arg"}},{"type":"RArgument","location":[13,27,13,27],"lexeme":"y","name":{"type":"RSymbol","location":[13,27,13,27],"content":"y","lexeme":"y","info":{"fullRange":[13,27,13,27],"adToks":[],"id":45,"parent":47,"role":"arg-n","index":0,"nest":0,"file":"/tmp/tmp-5917-tcLrBJJlMI20-.R"}},"value":{"type":"RSymbol","location":[13,31,13,31],"content":"y","lexeme":"y","info":{"fullRange":[13,31,13,31],"adToks":[],"id":46,"parent":47,"role":"arg-v","index":1,"nest":0,"file":"/tmp/tmp-5917-tcLrBJJlMI20-.R"}},"info":{"fullRange":[13,27,13,27],"adToks":[],"id":47,"parent":48,"nest":0,"file":"/tmp/tmp-5917-tcLrBJJlMI20-.R","index":2,"role":"call-arg"}}],"info":{"fullRange":[13,16,13,32],"adToks":[],"id":48,"parent":49,"nest":0,"file":"/tmp/tmp-5917-tcLrBJJlMI20-.R","index":0,"role":"arg-v"}},"info":{"fullRange":[13,16,13,32],"adToks":[],"id":49,"parent":50,"nest":0,"file":"/tmp/tmp-5917-tcLrBJJlMI20-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[13,9,13,33],"adToks":[],"id":50,"parent":51,"nest":0,"file":"/tmp/tmp-5917-tcLrBJJlMI20-.R","index":0,"role":"arg-v"}},"lexeme":"ggplot","info":{"id":51,"parent":52,"nest":0,"file":"/tmp/tmp-5917-tcLrBJJlMI20-.R","index":2,"role":"call-arg"}}],"info":{"adToks":[],"id":52,"parent":55,"nest":0,"file":"/tmp/tmp-5917-tcLrBJJlMI20-.R","role":"bin-l"}},"rhs":{"type":"RFunctionCall","named":true,"location":[14,9,14,18],"lexeme":"geom_point","functionName":{"type":"RSymbol","location":[14,9,14,18],"content":"geom_point","lexeme":"geom_point","info":{"fullRange":[14,9,14,20],"adToks":[],"id":53,"parent":54,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-5917-tcLrBJJlMI20-.R"}},"arguments":[],"info":{"fullRange":[14,9,14,20],"adToks":[],"id":54,"parent":55,"nest":0,"file":"/tmp/tmp-5917-tcLrBJJlMI20-.R","index":1,"role":"bin-r"}},"operator":"+","lexeme":"+","info":{"fullRange":[12,1,14,20],"adToks":[],"id":55,"parent":90,"nest":0,"file":"/tmp/tmp-5917-tcLrBJJlMI20-.R","index":7,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[16,1,16,4],"lexeme":"plot","functionName":{"type":"RSymbol","location":[16,1,16,4],"content":"plot","lexeme":"plot","info":{"fullRange":[16,1,16,22],"adToks":[],"id":56,"parent":67,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-5917-tcLrBJJlMI20-.R"}},"arguments":[{"type":"RArgument","location":[16,6,16,12],"lexeme":"data2$x","value":{"type":"RAccess","location":[16,11,16,11],"lexeme":"$","accessed":{"type":"RSymbol","location":[16,6,16,10],"content":"data2","lexeme":"data2","info":{"fullRange":[16,6,16,10],"adToks":[],"id":57,"parent":60,"role":"acc","index":0,"nest":0,"fi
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
