_<span title="an overview of flowR's interface">Generated</span> from '[wiki-interface.ts](https://github.com/flowr-analysis/flowr/tree/main/src/documentation/wiki-interface.ts "src/documentation/wiki-interface.ts")' on 2026-12-01, 10:21:21 UTC (v2.17.16, R v4.5.0), do not edit directly._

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
flowR repl v2.17.16, R grammar v14 (tree-sitter engine)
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
flowR repl v2.17.16, R grammar v14 (tree-sitter engine)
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
flowR repl v2.17.16, R grammar v14 (tree-sitter engine)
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
flowR repl v2.17.16, R grammar v14 (tree-sitter engine)
R> :query @absint df-shape "x <- data.frame(a = 1:10, b = 1:10)\ny <- x$a"
```

<details open>
<summary style='color:gray'>Output</summary>

```text
Query: absint (4 ms)
   ╰ $12: (colnames: [{"a", "b"}, {}], cols: [2, 2], rows: [10, 10])
   ╰ $0: (colnames: [{"a", "b"}, {}], cols: [2, 2], rows: [10, 10])
```

Retrieve the shapes of all data frames in the given code.

</details>

To run the linter on a file, you can use (in this example, we just issue the `dead-code` linter on a small piece of code):

```shell
$ docker run -it --rm eagleoutice/flowr # or npm run flowr 
flowR repl v2.17.16, R grammar v14 (tree-sitter engine)
R> :query @linter rules:dead-code "if(FALSE) x <- 2"
```

<details open>
<summary style='color:gray'>Output</summary>

```text
Query: linter (4 ms)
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

To work with the <a href="https://github.com/flowr-analysis/flowr/tree/main/src/config.ts#L154"><code>FlowrConfig</code></a> you can use the provided helper objects alongside its methods like
<a href="https://github.com/flowr-analysis/flowr/tree/main/src/config.ts#L1019"><code><span title="Creates a new flowr config that has the updated values.">FlowrConfig::<b>amend</b></span></code></a>.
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
    "shownOrders": 4,
    "downloadedOrders": 100000,
    "orderSearchSeconds": 5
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
        - **shownOrders** [optional] _How many of the orders that run all cells the playground shows._ (number)
        - **downloadedOrders** [optional] _How many orders that run all cells the playground saves at most when downloading them._ (number)
        - **orderSearchSeconds** [optional] _How many seconds the playground at most searches for the orders that run all cells before it saves those it found as a file._ (number)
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
    "flowr": "2.17.16",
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
{"type":"hello","clientName":"client-0","versions":{"flowr":"2.17.16","r":"4.5.0","engine":"r-shell"}}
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
{"type":"response-file-analysis","format":"json","id":"1","results":{"parse":{"files":[{"parsed":"[1,1,1,6,7,0,\"expr\",false,\"x <- 1\"],[1,1,1,1,1,3,\"SYMBOL\",true,\"x\"],[1,1,1,1,3,7,\"expr\",false,\"x\"],[1,3,1,4,2,7,\"LEFT_ASSIGN\",true,\"<-\"],[1,6,1,6,4,5,\"NUM_CONST\",true,\"1\"],[1,6,1,6,5,7,\"expr\",false,\"1\"],[2,1,2,5,16,0,\"expr\",false,\"x + 1\"],[2,1,2,1,10,12,\"SYMBOL\",true,\"x\"],[2,1,2,1,12,16,\"expr\",false,\"x\"],[2,3,2,3,11,16,\"'+'\",true,\"+\"],[2,5,2,5,13,14,\"NUM_CONST\",true,\"1\"],[2,5,2,5,14,16,\"expr\",false,\"1\"]","filePath":"/tmp/tmp-5584-aJqA3Nlw2Qfq-.R"}],".meta":{}},"normalize":{"ast":{"type":"RProject","files":[{"root":{"type":"RExpressionList","children":[{"type":"RBinaryOp","location":[1,3,1,4],"lhs":{"type":"RSymbol","location":[1,1,1,1],"content":"x","lexeme":"x","info":{"fullRange":[1,1,1,1],"adToks":[],"id":0,"parent":2,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-5584-aJqA3Nlw2Qfq-.R"}},"rhs":{"location":[1,6,1,6],"lexeme":"1","info":{"fullRange":[1,6,1,6],"adToks":[],"id":1,"parent":2,"role":"bin-r","index":1,"nest":0,"file":"/tmp/tmp-5584-aJqA3Nlw2Qfq-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,1,1,6],"adToks":[],"id":2,"parent":6,"nest":0,"file":"/tmp/tmp-5584-aJqA3Nlw2Qfq-.R","index":0,"role":"el-c"}},{"type":"RBinaryOp","location":[2,3,2,3],"lhs":{"type":"RSymbol","location":[2,1,2,1],"content":"x","lexeme":"x","info":{"fullRange":[2,1,2,1],"adToks":[],"id":3,"parent":5,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-5584-aJqA3Nlw2Qfq-.R"}},"rhs":{"location":[2,5,2,5],"lexeme":"1","info":{"fullRange":[2,5,2,5],"adToks":[],"id":4,"parent":5,"role":"bin-r","index":1,"nest":0,"file":"/tmp/tmp-5584-aJqA3Nlw2Qfq-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"operator":"+","lexeme":"+","info":{"fullRange":[2,1,2,5],"adToks":[],"id":5,"parent":6,"nest":0,"file":"/tmp/tmp-5584-aJqA3Nlw2Qfq-.R","index":1,"role":"el-c"}}],"info":{"adToks":[],"id":6,"nest":0,"file":"/tmp/tmp-5584-aJqA3Nlw2Qfq-.R","role":"root","index":0}},"filePath":"/tmp/tmp-5584-aJqA3Nlw2Qfq-.R"}],"info":{"id":7}},".meta":{}},"dataflow":{"unknownReferences":[],"in":[{"nodeId":2,"name":"<-","type":2},{"nodeId":5,"name":"+","type":2}],"out":[{"nodeId":0,"name":"x","type":4,"definedAt":2,"value":[1]}],"environment":{"level":0,"current":{"id":1162,"parent":"<BuiltInEnvironment>","memory":[["x",[{"nodeId":0,"name":"x","type":4,"definedAt":2,"value":[1]}]],["#sink:output",[{"nodeId":5,"name":"#sink:output","type":4,"definedAt":5,"cds":[]}]]],"globalEnv":true}},"graph":{"rootVertices":[1,0,2,3,4,5],"vertexInformation":[[1,{"tag":"value","id":1}],[0,{"tag":"vdef","id":0,"source":[1]}],[2,{"tag":"fcall","id":2,"name":"<-","onlyBuiltin":true,"args":[{"nodeId":0,"type":32},{"nodeId":1,"type":32}],"origin":["builtin:assign"]}],[3,{"tag":"use","id":3}],[4,{"tag":"value","id":4}],[5,{"tag":"fcall","id":5,"name":"+","onlyBuiltin":true,"args":[{"nodeId":3,"type":32},{"nodeId":4,"type":32}],"origin":["builtin:d"]}]],"edgeInformation":[[2,[[1,{"types":65}],[0,{"types":72}],["built-in:<-",{"types":5}],[3,{"types":4096}]]],[1,[[0,{"types":4096}]]],[0,[[2,{"types":4098}],[1,{"types":2}]]],[5,[[3,{"types":65}],[4,{"types":65}],["built-in:+",{"types":5}]]],[3,[[0,{"types":1}],[4,{"types":4096}]]],[4,[[5,{"types":4096}]]]],"_unknownSideEffects":[],"_ambientAccess":[[5,{"reads":["#options","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}]]},"entryPoint":2,"cfgEntry":1,"exitPoints":[{"type":0,"nodeId":5}],"hooks":[],".meta":{}}}}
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
{"type":"hello","clientName":"client-0","versions":{"flowr":"2.17.16","r":"4.5.0","engine":"r-shell"}}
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
{"id":"1","type":"error","fatal":false,"reason":"Error while analyzing file sample.R: GuardError: unable to parse R code (see the log for more information) for request {\"request\":\"text\",\"content\":\"x <-\"}}\n Report a Bug: https://github.com/flowr-analysis/flowr/issues/new?body=%3C!%2D%2D%20Please%20describe%20your%20issue%20in%20more%20detail%20below!%20%2D%2D%3E%0A%0A%0A%3C!%2D%2D%20Automatically%20generated%20issue%20metadata%2C%20please%20do%20not%20edit%20or%20delete%20content%20below%20this%20line%20%2D%2D%3E%0A%2D%2D%2D%0A%0AflowR%20version%3A%202.17.16%0Anode%20version%3A%20v25.6.1%0Anode%20arch%3A%20x64%0Anode%20platform%3A%20linux%0Amessage%3A%20%60unable%20to%20parse%20R%20code%20%28see%20the%20log%20for%20more%20information%29%20for%20request%20%7B%22request%22%3A%22text%22%2C%22content%22%3A%22x%20%3C%2D%22%7D%7D%60%0Astack%20trace%3A%0A%60%60%60%0A%20%20%20%20at%20guard%20%28%3C%3E%2Fsrc%2Futil%2Fassert.ts%3A125%3A9%29%0A%20%20%20%20at%20guardRetrievedOutput%20%28%3C%3E%2Fsrc%2Fr%2Dbridge%2Fretriever.ts%3A137%3A7%29%0A%20%20%20%20at%20%2Fhome%2Frunner%2Fwork%2Fflowr%2Fflowr%2Fsrc%2Fr%2Dbridge%2Fretriever.ts%3A106%3A4%0A%20%20%20%20at%20processTicksAndRejections%20%28node%3Ainternal%2Fprocess%2Ftask_queues%3A104%3A5%29%0A%20%20%20%20at%20async%20Object.parseRequests%20%5Bas%20processor%5D%20%28%3C%3E%2Fsrc%2Fr%2Dbridge%2Fparser.ts%3A110%3A19%29%0A%20%20%20%20at%20async%20PipelineExecutor.nextStep%20%28%3C%3E%2Fsrc%2Fcore%2Fpipeline%2Dexecutor.ts%3A189%3A25%29%0A%20%20%20%20at%20async%20FlowrAnalyzerCache.stepTapeUntil%20%28%3C%3E%2Fsrc%2Fproject%2Fcache%2Fflowr%2Danalyzer%2Dcache.ts%3A124%3A4%29%0A%60%60%60%0A%0A%2D%2D%2D%0A%09"}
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
{"type":"hello","clientName":"client-0","versions":{"flowr":"2.17.16","r":"4.5.0","engine":"r-shell"}}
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
{"type":"response-file-analysis","format":"json","id":"1","cfg":{"graph":{"roots":[0,1,2,6,5,7,8,12,11,13,14,15,16,17,18,19,23,25,27,29,30,31],"vtxInfos":[[0,[2,0]],[1,[2,1]],[2,[2,2]],[6,[2,6]],[5,[2,5]],[7,[1,7]],[8,[2,8]],[12,[2,12]],[11,[2,11]],[13,[1,13]],[14,[2,14]],[15,[1,15]],[16,[2,16]],[17,[2,17]],[18,[2,18]],[19,[2,19]],[23,[2,23]],[25,[1,25]],[27,[2,27]],[29,[1,29]],[30,[2,30]],[31,[1,31]]],"bbChildren":[],"edgeInfos":[[2,[[6,{"id":15,"when":true}],[12,{"id":15,"when":false}]]],[0,[[1,0]]],[1,[[2,0]]],[7,[[8,0]]],[6,[[5,0]]],[5,[[7,0]]],[8,[[15,0]]],[15,[[17,0]]],[13,[[14,0]]],[12,[[11,0]]],[11,[[13,0]]],[14,[[15,0]]],[19,[[16,0]]],[18,[[19,0]]],[17,[[18,0]]],[25,[[27,0]]],[23,[[25,0]]],[29,[[30,0]]],[27,[[29,0]]],[30,[[16,0]]],[16,[[23,{"id":31,"when":true}],[31,{"id":31,"when":false}]]]],"mayHaveBasicBlocks":false},"entryPoints":[0],"exitPoints":[31],"returns":[],"breaks":[],"nexts":[]},"results":{"parse":{"files":[{"parsed":"[1,1,1,42,38,0,\"expr\",false,\"if(unknown > 0) { x <- 2 } else { x <- 5 }\"],[1,1,1,2,1,38,\"IF\",true,\"if\"],[1,3,1,3,2,38,\"'('\",true,\"(\"],[1,4,1,14,9,38,\"expr\",false,\"unknown > 0\"],[1,4,1,10,3,5,\"SYMBOL\",true,\"unknown\"],[1,4,1,10,5,9,\"expr\",false,\"unknown\"],[1,12,1,12,4,9,\"GT\",true,\">\"],[1,14,1,14,6,7,\"NUM_CONST\",true,\"0\"],[1,14,1,14,7,9,\"expr\",false,\"0\"],[1,15,1,15,8,38,\"')'\",true,\")\"],[1,17,1,26,22,38,\"expr\",false,\"{ x <- 2 }\"],[1,17,1,17,12,22,\"'{'\",true,\"{\"],[1,19,1,24,19,22,\"expr\",false,\"x <- 2\"],[1,19,1,19,13,15,\"SYMBOL\",true,\"x\"],[1,19,1,19,15,19,\"expr\",false,\"x\"],[1,21,1,22,14,19,\"LEFT_ASSIGN\",true,\"<-\"],[1,24,1,24,16,17,\"NUM_CONST\",true,\"2\"],[1,24,1,24,17,19,\"expr\",false,\"2\"],[1,26,1,26,18,22,\"'}'\",true,\"}\"],[1,28,1,31,23,38,\"ELSE\",true,\"else\"],[1,33,1,42,35,38,\"expr\",false,\"{ x <- 5 }\"],[1,33,1,33,25,35,\"'{'\",true,\"{\"],[1,35,1,40,32,35,\"expr\",false,\"x <- 5\"],[1,35,1,35,26,28,\"SYMBOL\",true,\"x\"],[1,35,1,35,28,32,\"expr\",false,\"x\"],[1,37,1,38,27,32,\"LEFT_ASSIGN\",true,\"<-\"],[1,40,1,40,29,30,\"NUM_CONST\",true,\"5\"],[1,40,1,40,30,32,\"expr\",false,\"5\"],[1,42,1,42,31,35,\"'}'\",true,\"}\"],[2,1,2,36,84,0,\"expr\",false,\"for(i in 1:x) { print(x); print(i) }\"],[2,1,2,3,41,84,\"FOR\",true,\"for\"],[2,4,2,13,53,84,\"forcond\",false,\"(i in 1:x)\"],[2,4,2,4,42,53,\"'('\",true,\"(\"],[2,5,2,5,43,53,\"SYMBOL\",true,\"i\"],[2,7,2,8,44,53,\"IN\",true,\"in\"],[2,10,2,12,51,53,\"expr\",false,\"1:x\"],[2,10,2,10,45,46,\"NUM_CONST\",true,\"1\"],[2,10,2,10,46,51,\"expr\",false,\"1\"],[2,11,2,11,47,51,\"':'\",true,\":\"],[2,12,2,12,48,50,\"SYMBOL\",true,\"x\"],[2,12,2,12,50,51,\"expr\",false,\"x\"],[2,13,2,13,49,53,\"')'\",true,\")\"],[2,15,2,36,81,84,\"expr\",false,\"{ print(x); print(i) }\"],[2,15,2,15,54,81,\"'{'\",true,\"{\"],[2,17,2,24,64,81,\"expr\",false,\"print(x)\"],[2,17,2,21,55,57,\"SYMBOL_FUNCTION_CALL\",true,\"print\"],[2,17,2,21,57,64,\"expr\",false,\"print\"],[2,22,2,22,56,64,\"'('\",true,\"(\"],[2,23,2,23,58,60,\"SYMBOL\",true,\"x\"],[2,23,2,23,60,64,\"expr\",false,\"x\"],[2,24,2,24,59,64,\"')'\",true,\")\"],[2,25,2,25,65,81,\"';'\",true,\";\"],[2,27,2,34,77,81,\"expr\",false,\"print(i)\"],[2,27,2,31,68,70,\"SYMBOL_FUNCTION_CALL\",true,\"print\"],[2,27,2,31,70,77,\"expr\",false,\"print\"],[2,32,2,32,69,77,\"'('\",true,\"(\"],[2,33,2,33,71,73,\"SYMBOL\",true,\"i\"],[2,33,2,33,73,77,\"expr\",false,\"i\"],[2,34,2,34,72,77,\"')'\",true,\")\"],[2,36,2,36,78,81,\"'}'\",true,\"}\"]","filePath":"/tmp/tmp-5584-eCfEBrwmvXY3-.R"}],".meta":{}},"normalize":{"ast":{"type":"RProject","files":[{"root":{"type":"RExpressionList","children":[{"type":"RIfThenElse","condition":{"type":"RBinaryOp","location":[1,12,1,12],"lhs":{"type":"RSymbol","location":[1,4,1,10],"content":"unknown","lexeme":"unknown","info":{"fullRange":[1,4,1,10],"adToks":[],"id":0,"parent":2,"role":"bin-l","index":0,"nest":1,"file":"/tmp/tmp-5584-eCfEBrwmvXY3-.R"}},"rhs":{"location":[1,14,1,14],"lexeme":"0","info":{"fullRange":[1,14,1,14],"adToks":[],"id":1,"parent":2,"role":"bin-r","index":1,"nest":1,"file":"/tmp/tmp-5584-eCfEBrwmvXY3-.R"},"type":"RNumber","content":{"num":0,"complexNumber":false,"markedAsInt":false}},"operator":">","lexeme":">","info":{"fullRange":[1,4,1,14],"adToks":[],"id":2,"parent":15,"nest":1,"file":"/tmp/tmp-5584-eCfEBrwmvXY3-.R","role":"if-c"}},"then":{"type":"RExpressionList","children":[{"type":"RBinaryOp","location":[1,21,1,22],"lhs":{"type":"RSymbol","location":[1,19,1,19],"content":"x","lexeme":"x","info":{"fullRange":[1,19,1,19],"adToks":[],"id":5,"parent":7,"role":"bin-l","index":0,"nest":1,"file":"/tmp/tmp-5584-eCfEBrwmvXY3-.R"}},"rhs":{"location":[1,24,1,24],"lexeme":"2","info":{"fullRange":[1,24,1,24],"adToks":[],"id":6,"parent":7,"role":"bin-r","index":1,"nest":1,"file":"/tmp/tmp-5584-eCfEBrwmvXY3-.R"},"type":"RNumber","content":{"num":2,"complexNumber":false,"markedAsInt":false}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,19,1,24],"adToks":[],"id":7,"parent":8,"nest":1,"file":"/tmp/tmp-5584-eCfEBrwmvXY3-.R","index":0,"role":"el-c"}}],"grouping":[{"type":"RSymbol","location":[1,17,1,17],"content":"{","lexeme":"{","info":{"fullRange":[1,17,1,26],"adToks":[],"id":3,"parent":8,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-5584-eCfEBrwmvXY3-.R"}},{"type":"RSymbol","location":[1,26,1,26],"content":"}","lexeme":"}","info":{"fullRange":[1,17,1,26],"adToks":[],"id":4,"parent":8,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-5584-eCfEBrwmvXY3-.R"}}],"info":{"adToks":[],"id":8,"parent":15,"nest":1,"file":"/tmp/tmp-5584-eCfEBrwmvXY3-.R","index":1,"role":"if-then"}},"location":[1,1,1,2],"lexeme":"if","info":{"fullRange":[1,1,1,42],"adToks":[],"id":15,"parent":32,"nest":1,"file":"/tmp/tmp-5584-eCfEBrwmvXY3-.R","index":0,"role":"el-c"},"otherwise":{"type":"RExpressionList","children":[{"type":"RBinaryOp","location":[1,37,1,38],"lhs":{"type":"RSymbol","location":[1,35,1,35],"content":"x","lexeme":"x","info":{"fullRange":[1,35,1,35],"adToks":[],"id":11,"parent":13,"role":"bin-l","index":0,"nest":1,"file":"/tmp/tmp-5584-eCfEBrwmvXY3-.R"}},"rhs":{"location":[1,40,1,40],"lexeme":"5","info":{"fullRange":[1,40,1,40],"adToks":[],"id":12,"parent":13,"role":"bin-r","index":1,"nest":1,"file":"/tmp/tmp-5584-eCfEBrwmvXY3-.R"},"type":"RNumber","content":{"num":5,"complexNumber":false,"markedAsInt":false}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,35,1,40],"adToks":[],"id":13,"parent":14,"nest":1,"file":"/tmp/tmp-5584-eCfEBrwmvXY3-.R","index":0,"role":"el-c"}}],"grouping":[{"type":"RSymbol","location":[1,33,1,33],"content":"{","lexeme":"{","info":{"fullRange":[1,33,1,42],"adToks":[],"id":9,"parent":14,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-5584-eCfEBrwmvXY3-.R"}},{"type":"RSymbol","location":[1,42,1,42],"content":"}","lexeme":"}","info":{"fullRange":[1,33,1,42],"adToks":[],"id":10,"parent":14,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-5584-eCfEBrwmvXY3-.R"}}],"info":{"adToks":[],"id":14,"parent":15,"nest":1,"file":"/tmp/tmp-5584-eCfEBrwmvXY3-.R","index":2,"role":"if-other"}}},{"type":"RForLoop","variable":{"type":"RSymbol","location":[2,5,2,5],"content":"i","lexeme":"i","info":{"adToks":[],"id":16,"parent":31,"role":"for-var","index":0,"nest":1,"file":"/tmp/tmp-5584-eCfEBrwmvXY3-.R"}},"vector":{"type":"RBinaryOp","location":[2,11,2,11],"lhs":{"location":[2,10,2,10],"lexeme":"1","info":{"fullRange":[2,10,2,10],"adToks":[],"id":17,"parent":19,"role":"bin-l","index":0,"nest":1,"file":"/tmp/tmp-5584-eCfEBrwmvXY3-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"rhs":{"type":"RSymbol","location":[2,12,2,12],"content":"x","lexeme":"x","info":{"fullRange":[2,12,2,12],"adToks":[],"id":18,"parent":19,"role":"bin-r","index":1,"nest":1,"file":"/tmp/tmp-5584-eCfEBrwmvXY3-.R"}},"operator":":","lexeme":":","info":{"fullRange":[2,10,2,12],"adToks":[],"id":19,"parent":31,"nest":1,"file":"/tmp/tmp-5584-eCfEBrwmvXY3-.R","index":1,"role":"for-vec"}},"body":{"type":"RExpressionList","children":[{"type":"RFunctionCall","named":true,"location":[2,17,2,21],"lexeme":"print","functionName":{"type":"RSymbol","location":[2,17,2,21],"content":"print","lexeme":"print","info":{"fullRange":[2,17,2,24],"adToks":[],"id":22,"parent":25,"role":"call-name","index":0,"nest":1,"file":"/tmp/tmp-5584-eCfEBrwmvXY3-.R"}},"arguments":[{"type":"RArgument","location":[2,23,2,23],"lexeme":"x","value":{"type":"RSymbol","location":[2,23,2,23],"content":"x","lexeme":"x","info":{"fullRange":[2,23,2,23],"adToks":[],"id":23,"parent":24,"role":"arg-v","index":0,"nest":1,"file":"/tmp/tmp-5584-eCfEBrwmvXY3-.R"}},"info":{"fullRange":[2,23,2,23],"adToks":[],"id":24,"parent":25,"nest":1,"file":"/tmp/tmp-5584-eCfEBrwmvXY3-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[2,17,2,24],"adToks":[],"id":25,"parent":30,"nest":1,"file":"/tmp/tmp-5584-eCfEBrwmvXY3-.R","index":0,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[2,27,2,31],"lexeme":"print","functionName":{"type":"RSymbol","location":[2,27,2,31],"content":"print","lexeme":"print","info":{"fullRange":[2,27,2,34],"adToks":[],"id":26,"parent":29,"role":"call-name","index":0,"nest":1,"file":"/tmp/tmp-5584-eCfEBrwmvXY3-.R"}},"arguments":[{"type":"RArgument","location":[2,33,2,33],"lexeme":"i","value":{"type":"RSymbol","location":[2,33,2,33],"content":"i","lexeme":"i","info":{"fullRange":[2,33,2,33],"adToks":[],"id":27,"parent":28,"role":"arg-v","index":0,"nest":1,"file":"/tmp/tmp-5584-eCfEBrwmvXY3-.R"}},"info":{"fullRange":[2,33,2,33],"adToks":[],"id":28,"parent":29,"nest":1,"file":"/tmp/tmp-5584-eCfEBrwmvXY3-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[2,27,2,34],"adToks":[],"id":29,"parent":30,"nest":1,"file":"/tmp/tmp-5584-eCfEBrwmvXY3-.R","index":1,"role":"el-c"}}],"grouping":[{"type":"RSymbol","location":[2,15,2,15],"content":"{","lexeme":"{","info":{"fullRange":[2,15,2,36],"adToks":[],"id":20,"parent":30,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-5584-eCfEBrwmvXY3-.R"}},{"type":"RSymbol","location":[2,36,2,36],"content":"}","lexeme":"}","info":{"fullRange":[2,15,2,36],"adToks":[],"id":21,"parent":30,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-5584-eCfEBrwmvXY3-.R"}}],"info":{"adToks":[],"id":30,"parent":31,"nest":1,"file":"/tmp/tmp-5584-eCfEBrwmvXY3-.R","index":2,"role":"for-b"}},"lexeme":"for","info":{"fullRange":[2,1,2,36],"adToks":[],"id":31,"parent":32,"nest":1,"file":"/tmp/tmp-5584-eCfEBrwmvXY3-.R","index":1,"role":"el-c"},"location":[2,1,2,3]}],"info":{"adToks":[],"id":32,"nest":0,"file":"/tmp/tmp-5584-eCfEBrwmvXY3-.R","role":"root","index":0}},"filePath":"/tmp/tmp-5584-eCfEBrwmvXY3-.R"}],"info":{"id":33}},".meta":{}},"dataflow":{"unknownReferences":[],"in":[{"nodeId":15,"name":"if","type":2},{"nodeId":0,"name":"unknown","type":1024},{"nodeId":2,"name":">","type":2},{"nodeId":7,"name":"<-","cds":[{"id":15,"when":true}],"type":2},{"nodeId":13,"name":"<-","cds":[{"id":15,"when":false}],"type":2},{"nodeId":8,"name":"{","cds":[{"id":15,"when":true}],"type":2},{"nodeId":14,"name":"{","cds":[{"id":15,"when":false}],"type":2},{"nodeId":31,"name":"for","type":2},{"nodeId":19,"name":":","type":2},{"nodeId":25,"name":"print","type":2},{"nodeId":29,"name":"print","type":2}],"out":[{"nodeId":5,"name":"x","type":4,"definedAt":7,"cds":[{"id":15,"when":true}],"value":[6]},{"nodeId":11,"name":"x","type":4,"definedAt":13,"cds":[{"id":15,"when":false}],"value":[12]},{"nodeId":16,"name":"i","type":1}],"environment":{"level":0,"current":{"id":1190,"parent":"<BuiltInEnvironment>","memory":[["x",[{"nodeId":5,"name":"x","type":4,"definedAt":7,"cds":[{"id":15,"when":true}],"value":[6]},{"nodeId":11,"name":"x","type":4,"definedAt":13,"cds":[{"id":15,"when":false}],"value":[12]}]],["#sink:output",[{"nodeId":15,"name":"#sink:output","type":4,"definedAt":15,"cds":[]},{"nodeId":25,"name":"#sink:output","type":4,"definedAt":25,"cds":[]},{"nodeId":29,"name":"#sink:output","type":4,"definedAt":29,"cds":[]}]],["i",[{"nodeId":16,"name":"i","type":1,"definedAt":31,"value":[19],"iterated":true}]]],"globalEnv":true}},"graph":{"rootVertices":[0,1,2,6,5,7,8,12,11,13,14,15,16,17,18,19,23,25,27,29,30,31],"vertexInformation":[[0,{"tag":"use","id":0}],[1,{"tag":"value","id":1}],[2,{"tag":"fcall","id":2,"name":">","onlyBuiltin":true,"args":[{"nodeId":0,"type":32},{"nodeId":1,"type":32}],"origin":["builtin:d"]}],[6,{"tag":"value","id":6}],[5,{"tag":"vdef","id":5,"cds":[{"id":15,"when":true}],"source":[6]}],[7,{"tag":"fcall","id":7,"name":"<-","onlyBuiltin":true,"cds":[{"id":15,"when":true}],"args":[{"nodeId":5,"type":32},{"nodeId":6,"type":32}],"origin":["builtin:assign"]}],[8,{"tag":"fcall","id":8,"name":"{","onlyBuiltin":true,"cds":[{"id":15,"when":true}],"args":[{"nodeId":7,"type":32}],"origin":["builtin:el"]}],[12,{"tag":"value","id":12}],[11,{"tag":"vdef","id":11,"cds":[{"id":15,"when":false}],"source":[12]}],[13,{"tag":"fcall","id":13,"name":"<-","onlyBuiltin":true,"cds":[{"id":15,"when":false}],"args":[{"nodeId":11,"type":32},{"nodeId":12,"type":32}],"origin":["builtin:assign"]}],[14,{"tag":"fcall","id":14,"name":"{","onlyBuiltin":true,"cds":[{"id":15,"when":false}],"args":[{"nodeId":13,"type":32}],"origin":["builtin:el"]}],[15,{"tag":"fcall","id":15,"name":"if","onlyBuiltin":true,"args":[{"nodeId":2,"type":32},{"nodeId":8,"type":32},{"nodeId":14,"type":32}],"origin":["builtin:ite"]}],[16,{"tag":"vdef","id":16,"source":[19]}],[17,{"tag":"value","id":17}],[18,{"tag":"use","id":18}],[19,{"tag":"fcall","id":19,"name":":","onlyBuiltin":true,"args":[{"nodeId":17,"type":32},{"nodeId":18,"type":32}],"origin":["builtin:d"]}],[23,{"tag":"use","id":23,"cds":[{"id":31,"when":true}]}],[25,{"tag":"fcall","id":25,"name":"print","onlyBuiltin":true,"cds":[{"id":31,"when":true}],"args":[{"nodeId":23,"type":32}],"origin":["builtin:d"]}],[27,{"tag":"use","id":27,"cds":[{"id":31,"when":true}]}],[29,{"tag":"fcall","id":29,"name":"print","onlyBuiltin":true,"cds":[{"id":31,"when":true}],"args":[{"nodeId":27,"type":32}],"origin":["builtin:d"]}],[30,{"tag":"fcall","id":30,"name":"{","onlyBuiltin":true,"cds":[{"id":31,"when":true}],"args":[{"nodeId":25,"type":32},{"nodeId":29,"type":32}],"origin":["builtin:el"]}],[31,{"tag":"fcall","id":31,"name":"for","onlyBuiltin":true,"args":[{"nodeId":16,"type":32},{"nodeId":19,"type":32},{"nodeId":30,"type":32}],"origin":["builtin:fl"]}]],"edgeInformation":[[2,[[0,{"types":65}],[1,{"types":65}],[6,{"types":8192,"cd":{"id":15,"when":true}}],[12,{"types":8192,"cd":{"id":15,"when":false}}],["built-in:>",{"types":5}]]],[0,[[1,{"types":4096}]]],[1,[[2,{"types":4096}]]],[7,[[6,{"types":65}],[5,{"types":72}],["built-in:<-",{"types":5}],[8,{"types":4096}]]],[6,[[5,{"types":4096}]]],[5,[[7,{"types":4098}],[6,{"types":2}]]],[8,[[7,{"types":72}],["built-in:{",{"types":5}],[15,{"types":4096}]]],[15,[[8,{"types":72}],[14,{"types":72}],[2,{"types":65}],["built-in:if",{"types":5}],[17,{"types":4096}]]],[13,[[12,{"types":65}],[11,{"types":72}],["built-in:<-",{"types":5}],[14,{"types":4096}]]],[12,[[11,{"types":4096}]]],[11,[[13,{"types":4098}],[12,{"types":2}]]],[14,[[13,{"types":72}],["built-in:{",{"types":5}],[15,{"types":4096}]]],[19,[[17,{"types":65}],[18,{"types":65}],[16,{"types":4096}],["built-in::",{"types":5}]]],[18,[[5,{"types":1}],[11,{"types":1}],[19,{"types":4096}]]],[17,[[18,{"types":4096}]]],[25,[[23,{"types":73}],["built-in:print",{"types":5}],[27,{"types":4096}]]],[23,[[5,{"types":1}],[11,{"types":1}],[25,{"types":4096}]]],[29,[[27,{"types":73}],["built-in:print",{"types":5}],[30,{"types":4096}]]],[27,[[16,{"types":1}],[29,{"types":4096}]]],[30,[[25,{"types":64}],[29,{"types":72}],["built-in:{",{"types":5}],[16,{"types":4096}]]],[16,[[19,{"types":2}],[23,{"types":8192,"cd":{"id":31,"when":true}}],[31,{"types":8192,"cd":{"id":31,"when":false}}]]],[31,[[16,{"types":64}],[19,{"types":65}],[30,{"types":320}],["built-in:for",{"types":5}]]]],"_unknownSideEffects":[],"_ambientAccess":[[15,{"reads":["#options","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}],[25,{"reads":["#option:digits","#option:width","#option:max.print","#option:digits.secs","#option:useFancyQuotes","#option:scipen","#option:OutDec","#option:*","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}],[29,{"reads":["#options","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}]]},"entryPoint":15,"cfgEntry":0,"exitPoints":[{"type":0,"nodeId":31}],"hooks":[],".meta":{}}}}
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
{"type":"hello","clientName":"client-0","versions":{"flowr":"2.17.16","r":"4.5.0","engine":"r-shell"}}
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
{"type":"hello","clientName":"client-0","versions":{"flowr":"2.17.16","r":"4.5.0","engine":"r-shell"}}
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
{"type":"response-file-analysis","format":"compact","id":"1","cfg":"ᯡ࡙䂼ࢀܠ墠⹰ₛ⨢灓䤦栱䀭&℡ᤨ೨‶™堥樲Wؠ㰤䠧〬檧ᅎŢ尵礻ᬅᜲ╌⋈夥峴獊嗳䧊彬⢳ʰfጡ䊐Ōlဢ䲙獑җ㘱瞠傱▊祵ᄨ咸䕍ᖳ䮦嗵㢔ᤉ㛎άᜀג䀢㰠ተ噧0䨫րٔᓺ僪ö⅞ᐭ䬱怫熆㢀⃒*呋བ༲⻱拐挗笧䉬ᙇؠᗢϧ玑ᥙℋ⹌ṧܴ眱䋴  ","results":"ᯡࠣ䄬Ԁ朥ᢠ⹰ڀ■㚑䤦檲ⲐŒ≎ĸó⻀ᬵǸ吠拀ຨ㠠禥Ꮚᐰᨀ㢦瀠‣怫₱⧠ᝪ劭᫺⨡䲂ƴŔƄ¤ȄȠ峀˙憮牲凃㮓✾㸢䉧溔㤦⫋㗈L⨠ጳ౬怪ဣࠠ吡稠䄽ຠበเβ嫹籡㉮唦㴵᱀૦ᗨˈ඲â፼仂⃎晀吮㥳䰚呕睎⽟аⱊᔁ甥⏈兕ਦᬧ䲛敔Ⲱͳ敫玱畖Դ㎿Ⲏ㔊瀍吮❔ٕ垤柺㹃㻲䒦椾†犍倅㦩嬻䛈声←厯⩔ⵖ䏁᭸崹䰸㥍憅䱩玭፿ᯄ偬ₔଠH₶\"晠ȉᘠ᛬φᥒᕪ倠㥢ᤱ䦲ᣬU䀭ᘷ㊬ѱ䆰2䐠̛ᑀⓞ䮢ⰰሴӑ儔娠ϐǬ䠪๷ᕰ⁽ ㊣槢ᨠ̐↰ဤ̤塕၅䀤禡ະ᩺╠ᚠ૮#೽㍩ᶣ慠䃥圊㫝ό്䓦氬ڠ宕㌺ଊ፣䪆ౢ䄀嵬㈎箝楱䟎䅝ጸѨ恍僥ᖿᜰ悺䨴⩐䩮ࢺ噳ᵇ彨¬ᚬ᧚濗姜ף≋∌狦ⱇ抆枧Ê撎ࢷ哀᜗┣むᢉ∠㙛⨷ᅱ̱फ㾸ἁ૔ᒨ䇑悈ᶔ䅤⁀㋠摘珴㉔獔竑Ȁ䡗痵堢㜜凍ႄ䳊඄Ჷሄ粰儴护况狉吢ϛ册涶垼嶥⟀緖痽ࠨÀߎ剜➹烜埞凜㒟⟝࿓疝濇盀㿉㗴ঠਣ㻈෴㈴ƃ傞瑡⊜࿬忄㓡㻓።ⲻᔅ峏ဵ䋀唵抴喵䑲㛍㤭䂼瀢䭔⮤䰜从叒䚳䣕ಶ܁㚝䡳ࡋ某‭务粩ըう₲䡐⥔暥刔倥ዔ摌䋽尮瘔ᦄඃ䞳啝柅盜௚䐂暣犜⾾س羹呁⹣ݔࢌೳ䂃৲㩦ࡓ墑䯣暁௪䩻Ⱒ叏厠ᠬ䔬䑵ӵ䏃ৌ疴䶹坂珇㗠彁擰緉਽䧂洼Ꮄ熼ᑧ㏠ݜ晽⯋䳽殝ต箾⮃էो屵淘䯅⠲㕷㏋ࡖ䌳⹭⌺ᵨֳ悂䦢ᩫ⽲䡶䥣೗⿲塱䷣⚞࣓㍩ఽ…泂孤ᑸ瑶⢂䱫஛⠧欂㟉ᨹ粕⨳ႇ眩ℌⱡ愔䤢悃䤠偼ᵳ⶜ṣᶊ୧ᢁ䧢♹䡃ᙹ囒⧟似๡㏚崈ޓ瓇䤠⮯䨁⬚娫ᬹ匪ᆑʪㅢ㞫䑲⢓⦀⤡孆⻪摋嶚֍ṋ甗桸䳿榇㕻ᩡ愃⬇䵺䱣涖䲷梚ᦷ綖᰻㋐渶曏ᲃ᎔橃濞⾔喀䤯̇犯⋲Ღ嵢㺶絶ᾷ㤆㼺搼キ̎儺徢⹄媙ዄ⤎䬠㵦ᶶ͢徵秭ᵎ䡃܏䫊坵৖叵ڪ伏䐥Ⴀ⠫〡漎䛥欜勱濚婳䁈ǫᛁ婔Ι⋔嫰㍄縠㝰䂴睌噧≅᫺拴㾿尺必᪛⠔㪏瑴ୣ〩価暯紀ਚ䚰ݝᅆ⭤Ć桎䄐▍ቬ栠෸ℌƒᐢ冺ᦅ惔Ь嵢呺戠堷͆咊䌭䅠㢰♰Ĝ⍡ࡌ$ᇭ䏇帻䜭䊀□䕸䗴尴䃨䈴⪾䣍Ᏹ灎 #硬భ₳䞄㍡䆚䤴᮰⎤♡畂È垵ㅔվ倡㛉ԡ窦Â䃠嵅妰゠䄰Ӭ嘋䂪ὃⰨᅢ两₤≈⋃灄吼斩傼䚉窦懀ᢠ৒䟚⦄墆෴碽㊣䨰ⰠŘ琤槛䑇⾬àᗅ摗熲ℱ䁺䯉࠸䈄嵱䴲؀ɫ᪑憔Ш启漣ᾪొ㋢ಕⓈ䋅磯㍱ׁ兺ẜ㩛ɠ埇窂 玷‫༠䃦ᝡᥔ◼Ⅵ㡓ੴԡお䘑㠡࠳ਰ݈猵ᩆ抜⛛Ꮔ㤘䮠晅泑䜠1摃▾ዏṤ庀娮㿬䨽を㐣᩟瀒搯᥅ד畈ᜨ㳃䴨Ⲃ⡰㚀ఄࣝ䈡⨷峙灯ㄱ⩂䢠⿈抶䝅䃊š≣⁔❰斠䡫Ôफጕ䅀໥ᐹ⁻࠾㉠▤ᘻ犱灺ⰿᅢ㟴⋑獄ᓠ၈煂⃔ᐦ⁼寍惊䓘ᔅ䵅ᅮᱯ㩩⹥楳䗎Ὃ૛⦆吢冏熰%牺峈⫎旁㋯唝棈ೝ極┆浳▀ǆ㪳♁玁䱤尉ⓚ㗓ओⴤήᘢ劶ࢠ佣䁺ᷪᒯ䬧vᅰ嚜棎㩽☙ᠹ㒜ᯋÀ歝ㆩᖉ啂恋㙼⥵仦啤䧊ᠻ⪽თㆌ噅᷉R桪倮瘊删෉嬩凷篃२්⬢噔灾㗅亵揄­㻷㵳坲௎笥淍ཾ浾屛⯏民しই㞊ఠ䢂҅糱ၖ䯫ᒾ䭉ภ⑒畲⭉⁶⼼ხ౤䗪〧䩳㉦਩׶忨暱⼙ᳱᕸ忊癤ૡㄴ宔哢屎亐⾣䥪䘈劧ႆ⯋㿶䋁眦皁䢒ⳅ橽̲⽫೙䩶喷ኳ妞劉弞⠣瓾禹嘧㧓ૅ㬮൧㖖扏㫝倍⵿ৈ㱻寔婭㯗痗䩕ᗏ以汱⟺崳國ᯐ☴懴絾瑊Ȍዃ椭䖵㑖䔺࿚r幗棯睆縍✆ᶙ慵禥渦罟᪕⬭䓢眑撼懎ᫍ摟掊㽻䊍曘揮ទ睊䶋၇䨫䛿४㝚⡒㫄暔狜䷺抽滾䄔痰ፅ妶媐ሗ⁕甏兊樏ẩӝ毸ⲗ儚䪅竿␕寗眞䶿绛ǳ⽈摰ᓧᶌ梄ი怠᪠౾Ƕᴣ❑挵嫺⪢䮀玭疔ᑺⱊ嚬⦻楾䍐␆䮘嫚漮䫹¦焽ظ槅痡⍬峕Ầ䜽䎶⳻⸕尤઩岓箼獐ᩆ淓枭㥴̔⸖䄉ਗἛ烕淳卆ᛑ䗍㽎㓪瞅毊㩾涧Ӝ∛な〨᪮炮೤㒹䲏ᦤ湝⭘揖㿷皍䛆缛挨⼍桚秨宣ⱗ琋㲮᫘ុ␾熘䱥禋㏁᮫㉅䯃彛ऊ㬱㕎ጘ䰵籛⻵ᠧᒕ䮈箦ᤋไ纰⫥矦ᘎ姚岝巸欶会憥嘸瀖ဠ噊ߏට᫭煷祿㝗⃝㝰焭囮湶䲸懆㴫奾䠘㶮據ࠆ洍䣽ᑒ嗽㾊ᮅ㩘䵄纎槂但縏⛷澓俿⯶㰫皘ូ簏樌࿜找∌督穹滢宷⒝伹獏㻟漮撴燸㔹撎䛓ᮭ⊚毶㔖⾖濸窼୷ᴑ濿ᛴᦇ⣝亢㐯㔈尉璝⓾ⴇ愋䎱湈农䬰磨儝㼵狜唕㽥窸旵绳ᖐည秎喛⺊眕⥝ⰻ糊㖳㢛἖⟯㮧⣗埿碨5ࢌ䛷㈵䄣᯹䕣皫㎿Ꮨᛣ㛫㕻㱈㷥੾盻࿙槧ۚ㓧㺺ࣤ盁病◹⣦癑矛Ლủ繌㠏ᕘ᷸㹅嘇┙歹㻠矯च㏥ᙅ瘔౛◴縨痫✉筣⛈癋Ǹ぀䚒◧ㆻ寶ᨶ㙀尘㫹的ೇચ߶㻍偏͙䟹乎ዯ˛桉ⅰㅰ䌚桋㨢煿ɸ䗩ᙦ䆀眚䯷㸼൧Ș筧䆛疷¦嗨笅㍝ᛙ楶纚炋ᐙ෹囏畇ದú湐ᄠ巛䁆Ň㆗ᘹ巾ňഗ⇓眡ǚ๣㨚᯶ɡ犠两⻢Ἐෛ㭉努↡ࣗᶺµ省൯ᔤ积䜖੟ⱸ埭Ṭী圚擬庮ຕᶤ㝮兖੷㎤⿣ᇁ埪ṛ䑐両࡯⥥䉀㹎㇇ẚ偉刀瞨䩈㑀懳焇Чᑞㅥ痈唛橞ᛢ盐乻䱅兛猽㭧ᓰ熧燸佦⯯刉ஐ敻⫷⼗矷ᚺ෸溿剈磦㫳繒㜟ၥ䴦䠠ಙ㏪䉜关ഛ࡙⁚ᅼ㖨羻噓㙨੨拤剏੅㈰悙ࣸṄ㇑ᢙ灚眙දㅘ䡟煩甠皊⩑䇴ৈ坧㎰຋ನ紛ᡘ煶ྀ涚㡊廻ீ孇硁弈䪏ࢤ寸㇆グ垙䷽噅ཇᥧ䡁⇳ਿ╇⩋ㅐࢿ㿺楗ㅚ༃ᕆᕟ乓犔ত์⸶ඈ䇥硉⺽ဇৄ湗䦊炫ᘚṆ竾ಟⰉ籅线༴旚䡴牖瞰堤⥎买乨氥ჺ५㋻ቇ慃⥶䳠晤惻ሄ㗨繆ࡐ兤亰䓆摔䤵ࢣ㳄㏦䅊䨠皦晎㺚઄熚ⱍ䈅牽⧄⹓䥑㛘厦⍘↣༭ᢧՔ㇎丏ᲧᏧ榪ࡌ䛦㕑企乴疆噗ἁ䬫⪦៦幚䨽ⅺ䱀缂獕⬥◻䦵䱧ᄅ么圕丛ⷄ濩爗冘䬉幟憍䨟࿤竭㣄ठ!璡Ἀ㇕ʔ勛ᥡ得窒ጣἎ埭ڐ㌫᪱琮媑泑᪖剕悜㋃恡婒႒㎪ᢾ⥮窙ፓᝑ㻬梊吓ᩙ䙮㑩㊭᫩୭䮹刼᭹笓⑿ሦᩁ㜑㚇㳦ᜉফɥ̓⍑告ᚚਧ᳑峬ᡴ爹ქ֮噽ቧ᧡姨岜珄橹◮慧⋋፩⹩ॹ綟ᬁ᏷㢕絜ᯙࠕ㲏䏾᪎礔冗扝ᰡ橉䩤Ꮏጦ⿪䋌ጬ傩䒩ᥤ㌨堙Ⱘƌ㏣楦ӯŲ㏛攥⩈㹼િႥի綺牰廥䶯皀䭐幹㬗ᲊ珤卹旬媅䫃᣹圗控㵄ᤥ⾫♬୛ἅ婋䪇䯓᧥╮ㅯ䪬სⳌហ⪷恵↑亞南憥Ꭾ֛᎐己䣋嚔⫪歅ީ溝厾ᐁ❭⥥஛檙〣粊㎨䀠劁哾⧰瞾䴐⛁☓憼㊠暞⁒箌檬➀⠪㤿㋰ᐲ∫乼䫞竡㻼穴⬑擑㮪വ⤌噊㉼洿䋰垐⭣൰⌉ᑖ⒫煲ᓾ嚰⪊㑻繬垞ㄪ劎὜垥ⴋշ竏ᘓ伪敻唝䚼⺓ڳ⬕撒㠻ࣻ㣂៼⏢㬁櫝斕㨜ἴ䪭ᒟ䭪庶䫣哭⃪ƿ᪯時㳫䭼竵哹㶊熹媶⩆㎴抾泏圉㺫繴䋜散㮻罼擒晃㻊圸竉ᗂ⫪ʴᤆ搳岫䞲⓴喲㒻か竾枣※樽ⴶᜮ㴊妼⪨㑕ⶪ窻ܞ៣⫣⛹ዎ߫䱺囼坚㙿乪皻⭮噚㜺橼Ⓛ堕り槂哲ಋ睌ᮀ➉ⷪ⫸瞒㛞㊺ν⛅嘛䖋粹䓌䙓⻫ሂ曧ᗓ㵪᳴嚬撙ⰻ᝽猄㜙㇃˽⪶⛵㛢找㒳礒⅛䑸ᓹ㑅㑲姹窼睭㕻檶ᴝҞ⠻媿⒲璋⃢⃾⬘㨑⃲䋼ኺ瓎㼋䡾ᚭ旷㴻特䚷㞃ⷻ亷䛽吳㡃ế㲣呤≛玎㌈畊㙛⾻⛩㓥ⶊ㢼̆㝧䍚ὸ囩䞝⿫罳囕┖┳϶⼁㛽㫻᜷曛㛃⩻ㅴᓙ㙅㎛姴绎㒗␚᪵细ឋ㽊汰Ả瘻ⱻ䛳ڭ礼㰛Ᏹ⼼ᕷ⛝Y峧㗕Ⅺ壴劣擉⤓磷欂ᆟ崒䄿䥠戴壄倪⥪㐈勄䙋⤴儲ᇅ盂Ŷ䯠᭍ᵀ䅦ነ濄䙊癁䣈С΂備儽ᲅ᷉᥌ૄཥ㍄㆙ཀྵ䳥䭂ॕ䤺΄Ⱕ妓ऌ䛓杈㦃䯊䋧ᝅस䥠֜睆ᖀ盾␳᳸糃噠㉚獲孀摍㔚˼↡䕿㴌䳶仛痽䧫泺滈ಘ恺᫺㬗矤甧曳给畃㫚硔窫瓝⇛⑶Ȇ皛㨫ㅞ䪿嚗⴪㥸ۤഷ㾺⿿ƺ䲀拋⛾Ẽฑ⻻⋱ዉ略⇺㚴眖哏⊧俅↷⓰攒䓻庲㠏㈳幓ă瞯䁆⿴ਟ杇㬚᭾৐ᙤ獚䕚狝眚㽚۲壄䷴敆Ᏻ㬔䲔扊䑗⺣ᨄ渋ⶺ᧧甉⹆ぜ䦣䱍㟛Ꮏ溫嗜減㹲㛌ාᔇ䚵樜ඥ㓊坓槥睛⼝⯼匎坰戦➷⇿䑐梊Ύ᫱姘淛俰㼇㡳㟧澳໓ᗧⴢ㥟⚵交畚示暧痂緧╜㦣乄磛彞᳀ⶁ␷≶ר㑢沷৺窱䟫∆瓝䘈໙嘦巼Ⲥ෢⇆彟囖⽒盇罖ム⻔砶套㪻㚔捷珹׶咃⯣⻷ؗ㛲緲䂁ᨅ㕬罫߿䗘Ӫ纇䓖㼘甔禆ㆲ仜▍⚶૲ᖲ侧㖶ఋ秺䳀栆ழዓ俔悦ൻ旡ܠ恶摾Ȉ乜汚ᄾᗷ䱊穷㳱଄ယ橷慻囝䕔怶ɽ㬕ⱶ㾝ᇛ㛮Ⱬ♖㉱坞䶰悇箴ᨘⲬ然䄽直⼛䀜䇸é嚪稇㣝÷㠲湂䓖䖄ؤ笇噱◼⒡㵛᭚㖽乬澇櫲䧥⾆繷巺ව咫⋗嫖ⷆ哚秜㋿䧆癎牳㻒䷚ᙒ絗㥽⧞甑㡗㟐縃ڀ敷䗘峖䵶瀚屲䛀䵢翆ヘ᧻欬掛৕眑俲濷囗䗈璮绷䴀妲界窖滚姐佲缛廜⧇䱒樖ǔ䇙⼽⮗ų弮ⴊ捇ѝ縛㘒绚⟗㧁ⷖ柷㢒围泾撮啓ᗲ咎碯㧝搚❊渺䃙㜊ᱼ礜ᒔǺ澎⇖䂔涰᳖氮ⷾ渄ⶾ㷒 Ҿ沧㢻ᛒ巈᫭㚇炞㋥啚璶㗐沰仮眚᭐⣍䳆✯䧛变෎砖ⳙ巼沶粮ߕ方砎摋㫛⎻俱灶৔吆᱙篒槑揍㖑爺㲟娇滥恮濔Ꮥⲩ抮᝛愊ṩ旊痚∅盩朻毱盛ᰡ䫼㯵ϋ⸚⚇䏗㗃ᵁ檢⢝ರ篚準ᅓ㐓泅㌗ນᖼ昱爖㧘拲ᾷ㞗峕෌幕搧෾笌ᵎ杮ᆞ揼溑獗秞⦮ᖊ㐆㱸Ꮣ㜩招叵嗫侭憛竔廣⻢犦જ⮷វ╮͹渆᥾⌶䀽叼皘皍喓ࣣ‘燷Ꮤ㷆徂㊶ởḖ峭挖ⲙⰘ就癷綖珡岙瞏旚᯹睦旣㥔ఘ渴擏℞௹⛍枻᫻猯䱝⹏⯒෈㻞烗濚䧼඙獷翸㄄䀔‮㊐甃ⴵ描寺໽信⯦㛗Ϻ嶝粖憸姉渝瀫梕▧ᑎ搿ᶖࠎ屴牭ǜ⟯璼海ẗ珪ᶭ扮᎗ජ俓插玓䞩⿫恊䮘㧷ἑ炏粙射徍畏焚ֿ᰽歾䞛䮣⹉⹯޺渐ṻ䜎㻿㯱噝濖嶝柗弓柧紕✏弫砎䧶䎠㻕端Ҵ搛ᶓ潚┒㪷ᴦ悎㥷ޱ幛獏伓྽㶾穿筼帙态熏写丁画涎╸䰋㱳敏寐䛿璋椿ޗ嗷㲽緿֓櫲綵玿昖保῝昳ᾙ࿡㳳㧶ƚ䐆徫瀾涔倏㻭昏ᆜ惥㴱房溙綰ǋ滊篔瞺䀙泮ᢼ〉弪敞␑䫼㺷⍖朕侸㴅⫿攚Ừ垀痞᛿㠏‍籮⠓⎹繄᧛湣ߝₔ巯㔮泴砖做机箅䗐㻃磪俇ർ繒俻渿崇男囪☚ᐃ嫊繸竇欗㋜䳔柩⽇ᵩ痯州೙羂ោ滇婿沿ᬝ淳ㇲ彡嵭睽实甘䤂綡㜏答敵᠜榃柿㜢簠໫䮒竻猂柙湆娯椧㾌碖䳬ἣ᱃猽䌡椙〻ྡྷ缑祹淕ᑭ↖忠澂Ɉ࣯佖⎹堳侾縧穷⢯,帒桂羛䲸ీ✞㊹氇䟛朗墍柍ל】硏䃕砤ട䢎愧⠴㿟缊硨ᰠ澝 矡ଢɟ昗伎仑ᢊ氦ぅᆴ䍒ォ屓咯䍌䐍⛱䡦皰ᩧĸ䙝း䗃ԑ㹇羡⍰क़⓱զ䰲瑭䢅⒓ዴᏃዩ溧棽㉭䣭۹ௐ䔳䲁㤵䚇Ⴌᖒ㶭๔ߡù㱣猿䕡否ং㺴㻨㧰ᆇต歗桖杋岅盧䓡ớ⥋恽缕ᥰẓሜ截䑛⽻䶢烧䞁㌛ా灦缌ݷ摝֣娗ⷨ佄嶻痗䡡檛嘃ₛ㻱ܔ枷⧽䂔篱➍䵔坕䋎㦘倱箺䇫ݯ扫င娯ⱍ㍬᳅狟妡ᱻ常⻋绀殐ᯟᢍ簑翶侜吹睨偎⛨ᠼ炂∗ߏ挓˽伨ᏻ惃㓘ीⅎ㙥ᰏ恱㙴禞溷ѣ㐮矺➉ʭ㖰ⶾ䈛ሶ叀沺㫘江Ϣಳ䉂㼤∽㉤⓮ᑥ<ণ᪫硇旐廜カ䱔惨㲮ऐ㼞傥擢ၽḷߒ␨啂煱屟⣥͸盝勡䕨㠶ₛᅦ䘑棿ᰜ䄭片㝫⍓烄ⴺ換Ↄ႓㚒ւᔨ䡤ڪ⁊ᅻ⳰཰⊖䴦㔺疮䆶㪌ᘋᒃ㬪၉烣䈢๘╾徧䎊Ꮐ冠䕼ᚯ⻝☗毡䣶Α୰䖱ᣙ㤻灮纶砶ᴭ㟢ⵖᙔ実䋫ཀྵ䠱⚚䔶㮤ㄲ䞆ῖ㴬檖目Íᱍやゖ␊⠄䱰廋ӧ暨䘽጖Ϭ㢺揻喔⼱ὤऱ摩໇Ѧ枀絜อ♘箊∸焫刱᳥尸撎焭䒦⡯ⴕ搨᱃烷拞਄㊾ç䈺㲕凕欪ᕀ桂怨巽佁綾燼㥡塛䐈䲂ᄺӎ᪨盃㨬晋ݍ掃࿸㣾旙帼羵櫶ڲᐛ㦣斫偉惦ᴉ໼㨚㫦炲㞫慻筣栀䠂糴㓻碶緭င‡ㅙԻ⏀煀⟤ᘏ↣▒䩂礭᷇ழ㈩ᱤ愄ᷜᆐ⛊Ⴄ䍼欮⅃᢬⍗ঐ⼑զἺ碙廍䕸ᱨ䶢箒婋䒫揅勜⇱櫤ジ硳ᆵ᫱ለ紳婬ㅕ䕏挝ਜ⻾䃤檌ಕ剜☗曝Ĝ推䅖㣈ፄ䡼╱䑘嘿ኊ熪⒌᳄䬜ɭ㡝┚挿玜⬩㹤䤺犘ᜇ䓃溟㗣椔㩑û絭࿉己≅ 扣㻭䘤ᵨᤕȫㅇ壣絯ನ⛱翺䌸Ϙ㈒㩦᫄礂⣓⧺祹≆冸⾁㊈ᘽቲ懒❆ᢤ决娯緩⒭揂䷜㺱Ä䪳⾮फ❅ោ䉝稔᥃ᔞⳒ䫌㴩❥⾆囁煵穖ᣔ嚳ҫ㙓焎⊼䶂ⓖ㓘㢾㡦榬祕ᳯᣂ⎩祝哟Ꮼ䱴㲞◑暂੺冸ޭᛘ䓝ồ⅝咪Ꮐヲ⺩ᛥ亳剮皟䙛潴怳ฮ浄彽厒䣒⍩⼥ᬾ䇇刏䚵Ꭼ旲ᕨ翵⮎掎丌⻉߅湄穰熀䞠Ḥ傳缳筶ć⁼㘊㹱㧧₵ኒ兒☝ᝄ敄᎒͗Ý⋬䯺⹾笘亼⩽䤡⬾᩸考ᓪᅮ棰൱䬦㐉⩇ᚵ䙤妩➫ᅙ׳㺪ፘႲ㏊䭆㛉症ࢴɨᅾ⛓朔嵂Ὥ୐椘挙爆㟬竛禰剬皱❭ᾠ䱲橨獚䔌፮䱚㘾籆劵⏁㻨晶᳌礳⫩㩞ᒭ㈲䷦⥉礆঴岷ㅦ搱ᇿ㶢懬橓擘䏜䡨㯹ໆ唁㲬ǳߓὔ作ね⡉沰摽䡢䁹ࣇ儹癡䇓➣ၛ㱳ᰭ奆೜᎔佮‱绤⬲㊖⥂柃ᄘ沒㷵㉓磮猣倐㝹狄厵⩭槝柽ᚌ眳哭煏ᴞᎆ䷖⒙秤ጼ᪏ᧃ▥ᒤ篓෩͓ࢵ㌍䮬⥉⢄༵瑰㥝撧᧏㢢ϯ婈㳔㎆౗佑㝧Ⲵ⩶妾ӿቝᗲ㼫❑糪泓䳺㠱ဦᮇ扤ᆸ祄ⷽ᷶㸃⑅䍬䉘㘉ᝁ常᩠⢂䐽ܴቃᥣ嵀䣽儊䎄㐤仁田∨梖䒊ᢈ楰畨摌瑔捇ₚ౑俁㜱᡹焾㉖᪬ῒ▬ጩ岽桇౹侠ⳙॅ⬈᪗ᨛ杛ᨴ毓慩Ὕ㣓牴䪮㌙䱇㖱溔᧳林ᜬ姢狩⽜㓲኏஡⺉䩄掷皞ữ䑯ᗩ‒暩ᩚ㤶ᎠⱾ㐥彘᪲瞨刋敻ᾼ園਩潓䳀友䡨怉ᓤ⁶䲄椾晈協冫ⷪ⡌抠ఒ䩌㫉嗄ḇ翜姑壃ᣠ犪⏫⭊ⳇ捋↜⦩ԇ㖴乾娓撤ᤂ籓䥋棂ʼ珀⣾㘥㮥‱㲬凂◓Ṅ䑓㹋潔㮘ጯ䶱㤙㤙⚾ॷ奍暝᤬䶲ᩋ彖೒Ჷ䷱㿙ቅ剻②㥱᝚႔磫忮ᵓⓩ㋛俦⫥䝇疿瑫䨅ᐹᥲ揲㸓م瓶卧ྚ㯥ဆゴ呯榫䖔峘刓è㝁⋀㱂⯘ㆅ炚㙿癦斺ᝫ᰼䇫撯╟入㋆瞹⢅ᔴㆶṣ绑ᖟᗒ嚌㭉ᓐ泒䪔⡦╅⥛¹㚘凶搷ჲ捒厮ࣆ㤁䯺Ⲗ⩥ᬄ摷⹻妝ᖤ園惫ᅎ዆ዱ䮏䯦㳔ᦄԽᦛ䥑⠸宐廵὎䶫ጏ䯬ⷩ㋥݅➲妜ᗕ秸吢檒⣉Ṕ油䯭䪡⃎媴‵廖秷ᐭ᥼拣ᵉ൑犾䮾⾱㠹婷ᮿ▄ᖶ⑋柷ᣪⳉⵊ㋔⪮Ⳅ㌑堄皱㺆◆់Ṝ癓祋૚櫂䬇䳊㓅㸛රぽ唪囏ኒ獲杏ɕ⫺రⰗ忌畚䮺楻㦡⒔傧㒫ŋ൘ጙ絢ⵞ㣵润祰斒樊ᝒ墼櫝㛍࡝૴㴧井⍅൶䞶ㅼ㧥嘶ᩯⶫ㱶ፃ箂⊣⿲⡑恵⦾ඓ槣䞼厪垫傫᫗㳲⪕⡞⽵䩵摽▎㗫秲划憋奍站嫻泹⯚⊹筴ᖸ畲娉ᑌ崼狪㻈竇猋ఊ㟤〥嶷Ჺ⚙㖔穃ᯱ⍳緉協Ӗ劍䢆ⴶߘ窹䗈䖍ᓆ党媋擈曉狌毐ঋ佡ⳤ嵷⵨斄碶塲妊之Ṝʰ⮗⬥ⲩϵ䵰ᕿ教ᕌ≊擋曈䫈獍岅Ⱝ㜕ỵჷ浻䕸囝ᨂ冫櫏畋璩଎⸪㵕㺄杻榚ㅔ呎劊匊描㝒櫸ᰟ伌ㅅ怙潹ⶆ⤱栎優毊䟍ᛆଞ᫷⨀㷑⥵⽽㩩ന㟾巳ᢋᒍ权拭玈澝㟺ę㽴篟䦂ᑷᗬ医繌⁢䫟嘋䱕⡹ࡖ歿⎔෍嚃ἦ恊湭盇㬃ኽⲮ㴭楔ᓴ㩥䖾嚪喊沺れ廉મ檭ግⶉ૷㝱牺祴㔮卦絪坎㧄䫸ዩ⠩㖭孕⥱掜疘ޑ偺漻್罀勡ᨲⵃ⣉乵⭻玄䷆吥圲楝ը廙囮∩义㿵摵哱獺⨄㒦ᔚ箫壍◒£ᰝ瀮兕卖罾ᅶ啣♮勦睪沈ᫎ㫷䫘濭⮚㹷涽㹳ᖡ㟿᷂峋熍۟⋙䫰檳⻕䱗䕽䎆沙ᚥ偆䶫箬䗛圈嫻略⤍嫖␱㙮䵃㘉嚶椊㹋绋ᚥ嬠淫㟒㭖围㖚浙╡埦祻廏׃㬒㉣⤛⮉ॗ䅸步涎哎壺粻涌⧌哇寻⹪㙍Ⓐ䓰䭦ᕿ㓴密嵪掍䛅ᄇ妰⣨ⶦʤ⨵懕⑜᯴予㘪৉㒭劜ట䖈㉦稴䡸兕猄ᖬ䥢䓩䴮䲼⍭්⌷ㆥ㴺噫梑䜝Ґ呐廩屍䣫㪎ఘ⢑圄⧗᝺ྼ液ᜣ厶勺禍什囕媪棻㈦ᢕ䫺玔ᕵ㑁値䐋㍋⏌皬㰈泛㤕㥔⋷䞗凓昳傌䯻怕㯌⚸䍮ⰽ⩕灇勻䱣െ癹嶶疺䂏櫄ک勥煢⩉䗴䫰ݱ㗘痢嫪䁊澋Ꮨ皬篙⺧⟽Ⲗճ䝼ᶁ㗡塾宋∎Ꮪ圞宿䶑㌵濗⣻箍ᶡ⧦孁Ჭ܍ᗖ㚫ᬡ☚ㆍ槶ⷾ据㕖眫Ἔ䙻༌㷐Ἕ孆⢯㲽㫕睾䝯൭㔷告为↋懍曽婛࿑㢭仵寳斷䶩㔭岶沛爯緁滱笜⥯㓪㔗ᛱ侀姚䙙怆吚⯍䋟܂稿䰋㑙༕ఊ㮁䕛皃卆掚矑ׅ㜵窇䴋⿵⊖缺⽰ᔣ㓿巆啚㾉反⬑尃⡅∄ㅇ⛼䶓緉嗵掆塛禍俒໻㫋桯◭昕矾旅累⣃坧㖊纏ᷚ庸݊涋㦣䀬疹ṷⷈဌ庡枻ᠸ叉⪶吏渒㹝篧䝴ݠฆ畯嵡嗛㐸㧔ೇᬸᶧⷍᘯ峱ᄛ㶷қ嗡䍺倽炏㛋ዶ⠠礝笔偒潺Χ㖷凡畫䫎叚᫄ⴉ歳䑩䉴䡔㞜慩瞯徒滊㐕᧳纷䬈᾿㈭䘔௰ཡ䍢㗐㧿ᒧᰍ⇒ǜ節᫐疅惖㖱⭣淡皿嵊䌓㶊ᢊ纴䝞榰牕㪄ῳ౨縆㓟嚎檛℉≼་㫂᨟➣崭៰➂ͺᗏ刡吒☿演䝖汝⭃ᩄ汔潽䐚བྷ埒下檌䟒˸䊐ᨏ⼣᣷篿➑ࣽ❔帚劋兏႟竪߿溿▍㚭㑞㹮䎪จ㡁嶧उ᭝看站⢠枵ㆬン⽶ป瓽宦勳夊㛐况ᨼ⥈秣㉕䁕卷㷋೅対嫊਻䕐໊獿正ᛙ厬≟㎗緺༟嬱耛匾㯞爀橊⽏㤭ὕ㟵睥䌩眛帶䂦㴸⒞憰簆ᤡ₃〵䅝乲ⷽ畢㻑垧ᬾ䁙䴂ٺⵀ愃窬⡐៓⌶⢈㖾罪秈゚爎䙤Ί━ጔ䅙ᄓጵ瓜㕉䋂ᒽ䂊䧹♆᭡宅攇Ỻ澚綤䱱儩箧㠼碝學➝䱘祣掬䕞㺹掺࿂㦑晆崻䒖㇛䘵ᶶ㤽➮剓⒉ጹ๸㯱擦㤽⻘᧽☱⿴汣֮ᥙ互叧ក㚉嫦ᚺ筠䇡穫乓⡞䀗෶ά䩁൮嘱䛃⢸䏂燅୽Ẵ緳宮煕甛ᘒ咐㨪翇⌿寈ᦺ⛕᯴懝䫖孴⎑⌷町㬁歇Ⴛ䢒狧竑᧬懃ᔭᩑ㞚䍓瞪㧦紧䏮暓燻ߋḠ瓃䆬屼᣹䏻瘦㹩䟦垊粍ٻ娰ᧄ皃滬ͻ洌㏧礬㸩敚䦿㊅ᦿ㷜᨟ᆽ⊲偾⤮∌瘄ᖢ䌱⌊ሯʮ䠨ⰷ⺄毨撈儠㼂畈楎卢升⣨׃ৠ屷㯁斖塺垛Ծႋ噐断嬎壼ホత⪔ࡥ幭癟攔๖䱂㣱尛皽俱槹未溨欃㡮⭐⣭᎘侖哉瘆➉ಕ爆林ᰀ泱㛭滳唐䐍䱘㽩泋庼㲜凈穃⦯㫃礬䝖甀卧༪㕙䭦㐽冎㺮䟝汲灵旬᭸㄂另ಎ㸼圆ƻ㲗㻁܋椔秽召渎㽬⵩෦㇥啪λ庈㧗檿ᲆ⧅㼭祐ऒǿ✤㳦䡛⩽આ㦼νᭌ珃૯ㅟअ䬦Ⱪ㢒燇序做礎ᚂ㓨籓Ϯ݋૬探඾㏶䘆殾⒞ᦳ➏ᶰ湫懮機佲䯖䳉㛁媶抿֜ڬ⛂岂晋歏瓘䤂挻瞩媅厇楹㚎ᘟ㩚徕⧝糍䏶ࡱ⭮⼹㋩渚沿㦗૔期昿㫋㇭՞䁨⬮伶㺑䑷潉溚ᗽᙯ概曓䷵歛甏Ⱅ㞎㺅䙷ⶹ罉滮垂强烳䯭巹厌殩侵㘤䵧斓咍㘅ᙖ忊瑋ᩍ᫚䉫反⽺㻵劺䍹㯒禭ᬯㅒ猋㍌磟㱦吜෽㔭湷咻䲚窦⛆嫜暋ᝍ曘᳥⬾ⶒ㱄䫷ி禑䛠囌泂王橏㛔甓⮀澉ゕ匆䝾䎕䗘嬲忌攭䛭勔䷏ୢ⵹㕹䏶嶻妇妧᜛὚穫Ƕ榵笜䭵⹳ㄌ浶üᚕঀ㛠洦牋嚍嫘㬍Ꮉ⻐㷵剷⥊熍⧺挗ᰗ⸣叵牞㵴᭯ⵘサ䘦╼ස痊䘵徚⦋㍠癓猑ஞⳋ㹥䔆瓼΋㗂❓椦杝拗⻚ᴛ᭙Ⳏゖ受汸ᎌᷪ稷᰺滣ō࿳㋾⬲澾㕍䯶䬻㢓痷殑⫔糙㿎嗔岚寍൓㷍廷凹榖ᶱ圞ᬊ瘻▬᭚䬙孌ٻ㥩穖壼掙ǚ⚑弲盓ɯ答⛻䭄湍㨅䠊䚍沄期㘠圼滳窏䉖໷緬洋㙩字箿粘痵本孈旻厍竐ᛸ⹢渻㊚竪柏䓜ⷮ捅嶛ㄛ瘬旜夔㸒沷㉚勖ㇺ厈ᇜ暢嵰竛界⏔湽崣⹗㯝乆ེ玔伇㞼奮畳㔌⿛㫴挦沾㾍準տ枏ෘ㟒㞚瓳挌⹺⛤燥晭妹彳恘ޛ⫀皱ᫀ懋ネ㗙༈ޢ洏㶊弗᳹ᶉ໩ឯ庘泻䐼凓漆厝澊㦝䝖໿ࢉ縂圀㵊狃奌㷓㙹㮆㑷㠽䬖⇸㎝㷨䝫῎礻㶍ᯑ䜜㰝ྀ绽彗᷻焝⦡໱奡秛嬔Vᇬ㎦ᴕ㭍琊え㺐Ⓓ瘥↜疦瘻彖杭⑿䶓吙卒羻珀֡㮅毁ㄠĚ䃗盄洰⹚ೃ㔪⴫ԍ儘ᚂ㱢禥摌咤ㆩ䜈ⶐ剐瘷᡽壤䨕氱⊻瀎⢟ᮕߦ㠣ᣭ䚷洹㖗ⶨ㠕忚璋ᢍ燚笜ᮼ⺿㗽䦪籸ᕈ⎱ឥ宁盧岌⒜煲ᦘᶵ㼍䠗㒈⤆㚺垴㯊瀧䛌ᢒǯ⠓ὔ矃吮᱘㲅憷癛嵒↝␿⇐጑珰滹㾝店࿼➈斩伩宖癧ᦿ橵盰綄ᴞ噡䋮呙⤙㐚ຕ೾歧〼墓孼㯻᰿㎓刖剞▕᷃倘㰉繅䴎繝㈈䜸ᱭ㠐滯₼䌋Ȝ࿆㱁瓛Սƛ㥭ᮨ佴琲窮梿紗Ầ皡㭱㈧嚿ₒᎌߩ汚屩婦柺ᡂ淘⹺根牓໯牘Ỡ፱㝝㾃䧗刹Ⲓ㷙࿇孆缵㊼⢔弚歵潂ᇍ浯䁘ೊḍ຺㷱禫瘽䆚ữᰛἸ碓䱧䝘枛䯌盥姮猇䰿⺛嗦ᝬ廛㶫揯㣜羇痵圢ᷬ愬糮⟳稆実᷷㥫竏旼欟䰝瘳姕曍絼妟朚柯᫃㿥睎杘ྋ櫱ܼἱ簷痭源䳣堏浚翆宯瞕碈䖥瞞宕禛▾ᖓ⻽➺‚砫亮ၙ̎䮽們᯵橫丮ᇟ欓ކẒ箛Ɏǯ溚緤⨭Ზ汗䲻㢓䮣柹弮孓繏㗘唔滊侱Ẽ柷洕嚚㇦垕嵸稑凖淸㤕宲⟻㽞瘷↿ە娋✷ᶿ儝碛寙ଌ㯌湿⧭稇㳿捳省㝹侴睋翶૟⩉⯒⹫᷺竗໽垚懧ᮾ䴊窕圯ᣙ焛叵濛嬍橎䬾䗚㷥堇嵼禛筯׽㦀䏩漞欞癷䉽翛⛭݇๎糋櫯⫚㄀箹澡㣽濗磏ޚäྞ䲸猫枎䟞完᧔໑夹撛そ皒深㭘嶁矾焯೫侗淂潽㨞緷㟨⣘⏵஋潒總椿ኾ䈑⏀漦㤱淇ㆾჺᷥ殛巒綨壍晛䜞ߍ⼳㰲恷䇾厗␓箜㲁灇棺ゾ伐ࠗ潋墙㯷቞綘戔㜢二翽纯䎒弗䷨溸穕焗൞亘䘆睖᳂瑋嚾㡞图珻澼㿆㈗瓮䢟Ἃ矘㰥㾧煎௛儉㮩⛁楳掇㕟䴒෡䝺㲔箣䫇㱞㈃䯶ẛ㸙⚯摾⶚䘛়ὖ珇掯䎎⚎ệἣ㲳瓗㖏䮔ǲ佥㷵灗倿⡞欔ᮾἹ㣭慯桾䌒搘】幥糷瓾岞ʍᯆ☸磈汷䱜ᴑ夐佣⢘眙惚ᡌ珟䍐ᝲ䀜瓁傾姴ᝤ➳㕤簞ⵣ⍄䆊䋵ല㲛緁຦ᙤ慡9ᱰೠᨶ晔每Ꮑ䊐封㢨ʱ᧵燥澿亀怃一‣㸈ᐁౢ㬉ห檳刕ਛȿ㷤甥䉮㌍縈扶␡穷㑄ᑏ㊞ߡ❜ᜋ垥䥮亡䎭琝䙔ᔞ☢叢甮౅桲㉽噢ԩ妥劯᰾䲇⏬᭐ठ!⛕ 䨩ē°ఠୡ੦䁞᳹䂀Ζ㢈哀㊧⡠ᑛ䒝ཐ焑⬯同⧮㳲罻䮗᪙渜㐗㭗ᮍ瓿ᾄ愐氉堋㵻㞝爾囝−堔ṇ屛稳㻉暖ᕎᒼ绁䷯潟玧琏㧡㽈ℷ栱熟੫呔徒籋窚㋟⬟Ⱇ⡭㹄۷畈㶝⥠㟦f翲䊏瞿⑼䎏柰⾆礋纏㮜ᇗ叹䀛ⓛ犇炏束ℕ埸庍翦憏筽⚘瘀倘໅籤!і凓牥䢞祯ټ ㇫‷籤↝⡧籜㽅火璿哟␟䰑〔罓ӯ筟崞瘒⍁㿥翄䣿壒礓㄄ࠊ翱㩮柟ᐌḖ㿥㻮癕玝䮊䢚ᒅߩ嚝秽羯缝༖᧟⽢炳糁⦑䆿柯尴㴞爱㈛᠒Ӡ俲⾦罫⡻糳磋痿洺Ϳᛞ⭠㬛㲢‌‰濋倲繞䄽笸克滛䔗ᗞ穼撫䎑㜀㧭糒澚廋㱻祆玴殝巟⟞㛜㕩ᮕ堆竱ឿ㼩漟綴焯獔 ྦ⮩᪀ȕ咶憠ಯ愠㩟̞栣ㅠ堔塦忺⾰䃄Ū籰׋獠ᖿ䌠吠Ⱓ稙⼥怴⿿羉㲆䀯䆊ڼࣤᑀⓀ欢Ⱓ囥竮ၒ皴䄒恱綶⣧瘷挠ㄴ◺ᠠ探✦↣ၙ㊤籸ǋ紳磈୰Ꮯ占䐈琢㨚〫栃䁏形Ľ㣵椓瘔඀㛠綡斌咘ᄗး淭䖨睝廈瓀硭瘉泿呓☞洌嫙㜔ᖍ翺篞潗皗尧稧琠ᾒᇠ弆朢琚搪䀱灁ₐ⃅ǁ˅竈൯滀⍟ᚡ縝ㄦဗ氈い翉㽳ŀǬڀ̀ະ㉰ᶡ戣䈚Ⱚ倅柠簤㼷ġϵᏘ੿毰⯠弆ἣ❣簮᰸࡙ㄿ⃢ê̦ޤࣰ៟䝠庡碢䘦ሮ䘧ᡓᡊ⃅䅖ɶڄ஝憏媯ᗖਣѪ溓堅槡翑⼸湦㸚㩐ਅ泠⸟✾ᣜ䏙朒倵毵綬䭞ġ絙ᢽ瘖䑀ⲟپ爼戤㘩9ၛれ罷ț̄Ԕஔࣀ✀䃡㱣眦䘪䐽偆ႎ䃘䅳Ȳа྘ᶸ䳠䒰䖢嘤縭ⰸ奭傒攮䄴䎀〼ய某㘦⧡㼣ᴦ⸮嚭㡚M悦⇣ɂٜ඄ᴐ⎰毡⹣༘刮弭硃ၺ悿ễ㳭㡖産捿土ᡁ᫝䔥栮㰀恜傐ཪ䇢ᶴ横癤ᦈ⃀巎ⱽ㰦ᨯ瀱Υ傚惇绀˩ޠࣘᥨ㯀懡ᩢ䪤⥧券䁍⡣惑䅯Ϲз皸ᲀ㚀佁禢粦Ⱙ,塈⡴ั∊䣥ݪ༬䥈㏠䥁䁱㊥产ਰ羺ᡪ僘懻簳ݒ༸ᛨ㊀䪁乢☤㌬簰㑀⡱働婷搡ְ੥涏嫯⻾⽣႘℩ᐸ㏶ްⶁ⬐೽箥卝戟䯿᠞⼝熚倁瀳ᇳࡧጡŲ屟⥨԰᳍Ð氬⋢憤┪刹౔⿍๘ȋ糄ɒൠᓸ⥐殁̣涧匭⥋摂悁僿䇦䉙窌ଯ戸㩠樁ዣ枥┬ĳ²墙愒愧畏ڊᛜᵏ圐粁♣Ⳁ夨‍䁛⡬惄䄿̕Ζ৬ᡈ　泎ǣ⚛紓⓫⡈ឪ⭣⸬⸈݀璔ᦏ䢐䟞◣氤䧰㌅㑛䂆㜿⇩㷞寜皔Ҙ㪟䀁嶣⁦僥ᘻ桎嵌ࣉ㼐∻فຨኤ㽠爞㓢ᡤ㌨ⰽ䱗᡾ࣂⅡ䍩ԓ睄ᱸ☢₱⣣籥ョĿᑝ⤰℁ᅁЀ֩๠ᅄ㤨䓡呂涤用瘶籝䊷悾慿䌛ۈ僟歫址䗁ᰝ₤墬⸀䇲㡴ᄉ懬䗈䘢ࡼ᫠㺨枞ᇣ卹瀕଀桝䒏䤷仇১簆ไᅀ〴ਁ䡃勃㒮䄱Ť⑸瑛憱ʰ䝖૴ᎄ㴨睁筂੦㼫昴瑻䑶愕ᇁ䉒䙪˪ᵸⰨ澡⫣ᩦ丅嘰ᡏᑢछ憥⌿ݹຜᮄ㘐扢絢椦炮縵祴梜烸۠䉓䮉瑈ᯛ喷␞儝倚帕眎矽翀᎛ᛶ山ښສ᎛䶨䫊㻜㢘咩ⴼ౎呠ࢦ六⍚䚹࿌Ẅ㟈撱⭃剦匫㰷呓ᡧ烇ᅵ∼Ӆઐᯤ⃨威࣢⁤᪯椼橃咑䤞䇗␒䒊લጐ㓈寱⻢捦第⾀≕徵缪廋䊬㬥睂ṹ䖏ᔱ姢㛻懵䂈屋㑥眵憱⏛筺ං᧘㟰噁ᷢ㢤ãḌ杭ʧ獿໨緎磅ᘇ⦯式㙞Ⓖ侘懢䔊῵≂䙂㹿㷅櫡㘆ᝒၸ榨⺥楛⨔攆慠デց䉸ⳁ篳珷⋞ᖿŁ乂㾤᪯┺䩊੕椐㆔䐀Ӈ眲ᄔ㋨䮁ǂ㉦庮ⴺ牕紳僊缈揩䕵火漣囏᷁劢ວ熯眈♓姆棗ⅶ㶖䑢猼႔㪸山䫌⻘夁唷籂瑿࣋几⊀Ի๴ၐ㓸緱˃སⶮ㴲籎⑧墲ų㱢䓭௨ᷭ䮠杮᭢Ꭶ玨Զ⡛汾䭤Ẩ䉛篚଒ὧ䑘絡ౢ㓧㜭⚈၄@壄凵⊞䟔చᨬ⬬⇑㆜♧堔瀃橝ᱥ夂冣⌁䛻௿ⅰㇸ䁾㑜㯘栩囃䙒䑩杕六㱖䕴੤ᠼ⏰炑緂ⷥ旓㜲燺ᣄ㣐瓱拐戋ಠᣟ䩰劑ᣣ瀧䞫ᬹṈ咒ス燒⋪䑱಻涰㋟㧁氝ᰦ儨ⴺ幛䇃➛↘拀䟑玏杼ⶠ䑱℃槚⦮䤀㯾柍᢮燛䎑оௗ֜㴈仡翂䁦Ƭ✲Ṃಚ罁䅏揁䕝ඦ᨜⸈䕱促䩦༫眺ᑀ㲛⣁焩抮ܣඊᄤ㽸矦缢࿤唪䌸䱓⢛礋㇚䎲љ໢ᓄ⊈稞箂㑥⌕㞌幎偱ℒ燿捝䑠企᮱埸彎畝⺦ⴓ夂≅総罍憇挩倦ଂტバ匩嵂岃ު帺Ṍၤ礒হ捈⓻ஸ።✨剑弃⩥动墿เ䉻ӎল䁡䝐䭹⎔⒤缩ߣɅἮࢷ㉄㑸䓤㇮⎱䗙ົ暬⦘屾䲂摦栮⢵᱊岄Һ煶綩䐧෱ᆬ⠟ᶾ䀝⡆ὗ₿㮯ࢆԏ䣸ዴ䜀䰾ᖂ㖤咁帳ㆥ䉫由ॊ汫梱ॎዓٵுᖢⳤ爁漳繇⺬墴嬰ቸ攏ㅁቴ׽सẌ⸘摩⺳兇㶵ഷ楒⊖洴ㅺኆ祛ྡ᥃姘抩ܝႤᦅ䜃јᑮ⃺ሞ抔⚬猏挌㶐啑搳╇宫᫢㩞䊇䓈⡗拚׿ుᎂ㢤䳩㚲᧧➪䒼ᩅ㊛椞↎ᐂ⒘䭚ᝲ⍨擩΂䵅灩㔶㡁੸ᣂ০扨⛬佴၂☸娱⨳≄ᆫⲲ牞㲛䣁懓⍘䣏ࡕ憲㶘砩七イ᎖㨴恈㷊䴺䅥ሴ⟂फ़Ḽ⢧❲௩箤箮紶祚⨧擗Ȑ厉݇൒‒⪘傩△䃆漷㸶Ղ⊐僡䥜⎃䝂䦁ᰂ❨笩⑲െ䍖䲺ቜ⩢擮䧹拟䒢俥᭢㶄羁䒲ⵘ㲨¿䡐粂ӈ⺞≋䜼交Ἣ䮘氞໔孇⨪愇兖枿弴९፪焧畑Ὺ㉰⃉烢彅ҭ⊺ᕆ硾唞兹抦䔇঩ᬂ㹴牱想⇄Ưھ啟扤撦兦⍃♟ອᾂ⬴䔩ᱳ乆㬪愷ो瑶⃭䦐䍸窲䰌⩤⦏♩䬂廤牮ኻᅓ㞾磢䨄拷ؠჼᄒヤ䩾ળ燊ኪ款柶剷䔅⥺匡⍸䦢ᮂ㑨䙉䛣浇ㅩᔻ䕇剧椐⦵协䙊䷊ὲ⡄勸冲᫅攪亹Ň⪗⣒॥匼Ⓐ伉ᙺ㇨䜉纲㿧⭫ᨵ㕇㉡碻Ẉ䉠➸㟺殬⚴姩䉃曚瞯圿幑屻璥儦፯䜽ࣞ႕Ე篩憳㟧搮㒷䵖灹瓔焮ጡ╪䡭ሪ⥔磱ճ⧆惬粿ͅ⩷ಌ樞᎓├䭥ᜤ↔䖱絲燆枬愻㵙᪑㝲Ɵ掿Ⓞ䦅ჺ⇴厉❳ŧⱕ纺䙞䩭㒫ự䷎➖丗湛尬擂∝೤ሕ猹㯿Ⴀ❉ㅰ憢㮓཈③䣤⃑⢼∦抐㑅ᝦ׍ք仵ᅔ旄爧杌㦀ˑ疕㥘喫偨柨叄憘䢺拤窅畚ᰘ㬘帹ⅲ櫇㊯瑢ቕᱼ擷燑劼❾䲕ṿ埯ு涳ⲇᶫⒸ浊䩪䒿槵戽䛷फᨊ➈氉㶲䟧㬓必ỹ毖夈ᤢ卼斦䡃ቊ㽔犞䩓獅糪庼奜ඣ璫⦣䏻◶䫽⫪␔嗶ý冄䶕劽ᩏ汬Ԑ儭挠➙ൎᾒ㙈凱॒䏆߶眺ᵂ㿖璸燛厁⚅ีᏊ㨘䨹௲梆൪း╈↢礟煏厠擅䯕ᾟ億羱⹓奅呩笻旮涠೸ॽ㊍⒡俹ᛪ⧧ù䖍ႅ᳭欻䭝᪞⳹姥㎜撔䧃᫚⾌偹勜瓆ឮᄶ捂ᯚⓕ焵㎺曍උỔ㑈䝹ኃ’冖疴湕ᚕ沾弗䴧⟳ྭ≀㞴咑燒⺆❫溽ᵆ㙫┘Ǆᐆ枤乽ሜ㓔祱庳⛄烪䊱ᵒ㙯䒬榤㏦⒐䪇ᕒゼ桩䋳┇୩⺱❆ቩ哛榆匍䑄掫ዦ‼硹牲壦⥭ε䥅媁法妙ፎ┩伃沶㛿ྱ弜懦滨䜵䭛๮Ҹ⤬牾染䯑ẚ⮼昉ẒƆ፪厰ᝆ亓䳽㨕≦⓭䪻ဲ▼爉䏒㫇৩禺䍒⩲泜⨅利⑄亱ၼ㋍⵹Ὥ吤⥩ζŌ๣欨庰犩䖥ধ᳘⸼䗹凣अ䃨犹ᗭ຀絊䦸狗✁䷧ᤎ⚔乱㧳⪧෪⺽杜亙峬ᦶ爸昒䷇ጦ⽜给橣ⴅⅦᆹ㭴䚌瓿䦣˾暛䱹Ḏ⺬碩汓缇ש䢱寸ẘཋ夭㊱壶烾ዶ㞬囩㍜碊ዮ簃㥔♲⽭㨒ᱬ┋ထᚺ㼤捙˒疤捨綿獜噼չ⦪∧晢䧗ᴪ⻼尹䜒⼅ᷬ檷䝄突峮礧狩攢䣣ፊ㙄忙䙓秧⫩ྴ⹆ΰԑ禁獠➏㜝፞㙌剩繒杚៫ጻ奊ᒖ沸凍拳斏ၪᵲ⠠仙Ⱃᝧ淯㦷彋咋糒稏犭⚟䫣ἂ⛜昙㪒笄灍澸罚⨫㳝暍猫撗䭒ሎ↌埙磳䐴俪羽❐㺓亁祠䈠ᕑ௺ᢡㆯ㙑榓䷆呬ẃ磦ẛⲤ妽厤柠⾺ᖖ㕜嬙㱼⽄٭枿❚䅡峤ᨘ୙暷䵗Ṿ㤜仢吓怇䡌㶿⽛↍糺ؗ犯⓸Ⲁ娆⺔䬥䱲✆ᛨ灿ٗ湯ʿ租挘栝䣔⠷䠼摹焫箆旪䡷᱆ↆ䒡᧺ኵ枍焳ᱲ㟴揩⌳תၶ犿䑁暁ჷ䧕犒晸⧟ᆘ⼢摑紪Ç塍冿ቊ庙紓ջ犾攏䦛ᤎ㺢䋁ḳ㨴੉឴⣇庛䊿㨔㏪ᕶ䫋᠚㶌塹䔫㝆筫㬻㑓䙲攣妁௴✽䦀᪖㏌倹碓ង叩ᒰᵃ䑸瓬ִ௏栁仐崞㤬欥圫䔵㻬厾嵚并᳭մஒᔣ૭ᴎ㻢嗡ⶪ帅塍㑲⣞撟᳃䘟Ϛ᜘⸈噎ㅢ侉孤‶㽪匎Üຌ糈䗰፻章Ɐᱼ⠢䋥Ҫ䬷抬䦻߹䍜ἶ㨲ᦄ枞㕧梆⼏Ⱘߝ⪄೩ூ*剶䲵ფ緞窳狤墠༲冹ᖰ⚅㊓⯃䧹ⱱ撜仜ᔪ㬴烶ᚱ☗٥പ头䍪呵剀亃⌕绾㉼ᐸ⮐儑⒂擱♒ↇቨ籲坉ↂᲩ稛巹㭲䢠嫺㾢呙㤫㭯瑲彐瑧䌨᧺牮៌⮓፡㨜罅䗲ⴴ൫㑴㥇癸劦⤺㵧朑瞝ᐑ㇌唙ժ¶⁌޹ࣆƜ䌅㦻㈰ᗋ伔ᇎ㭲惹ഒ␘奍㍇盢繥䋍և௞⟗佃Ⴀ₢憥∫䮆硍၌哐岇䣙䕻㎝ឮ෻ᠶ⧟⡥泍ᛄ⹮䱿ཁ䒃䮉╂ய䓽䠬垖㝲䝅渓岶灍㶿ೈ⦞抱╲ኧ旚⾴溹⥜俅廓㹧嶫㙼ൊ淔㴍煊䯍ᝤ⥭滉⩲埥䟴抄偍朄᭘䐦ᳱ奉匋ᖒ⠲ᏩⲬ咉⎒┆Ջ汻杒庁拮䕙狷ᔄ⣸垱⛢嵥䍃圶祉湳壏㦝拶旦卜ᕻ乬嚀僒䵹䄫ᐧъ智჊⹤㲹㦲ਫូ侍ᝤⓒ尩⥪̴ܴⱾፆ奪拝◸ૃᑦ䫼塶⼀慥ॳྴཉၶ⣌䆑拳斱䯯ូ⼐ᦑㇼ䎥璨≧巨੺㓓癶૎կய᠁඘幙㑌擅潪ᓦ罍樄婂楾㋀ᕧ䳺柚ⱃ⨉㙂查䵫纷䵕⎵救䲶㲵昁䭊ᖾ⡔叁┪缙瑋咅࿮䪵惔䅤ᒪ䗟␄嘅仐孱⒪争ᯪ䩶婩⥺⭌溑䌄哋ዜᑩ瘟Ᏹ㑼羥礳沄݊䖸ˆᙲ劯攻㳠吴䡰夥㑪羉塊嬇惏慺㣐䖔㋆ב䮫朎⻂囅␜䚵᱊婵烈偷⽀䕢䬝ᖧ勺䚱⹒匹㮒䰙㍋ࠅ䫯⥲ホ䆋猏׵匞柜Ⲓ媲≼灙倪忇⟩㩱狏繮碰╢⮹◤ⶅ዁㫒柖伂㳄擎楿湗▓泭䗗䮕⠅⮟Ầ㎢煵䵋ᯅ⃭Ⱳ䫔ᕺ⪫攦⨿斅ⱴᗑ㧒缅ଓ 棍慲磀Ṩଟ秽䯡ᔞⰌ徊◪灥冫禶滲㺴ⳕ⥹泹䕝䯫ᒑ⭫ὕ䍌唎甪㕇曎摺䫏╥犭嘃⬨᙭⻁Ⴕ㚊䏹㥋㽷ێ⵱䫓䊋㴌唱⮒坘⥔冥Ⳳ烅柪ᴵ盌ㅰ㫙䙩ᓏ敀䈱摶⡙ᗥ㰌伵睊猅孪祷ཇ敷劬旝䯊稕习嫁㔢潵ც≋ˎ╳竑㕿欛燃⯖ᕱ⥦卥㮊籵⏫᣷䇉楹ۚ冚⪫䗋⪬埍⸆宑㞂昵↋䕶盌╿嫃妁檡ק⬠ᚽ⿆忹㢂段प擷䙊ᶿѝ橹⾌㙬勝❏侨坙⦺䟵篓ᤴ㧌牴᫒⶟欙㖻⪵噹⡆䪁⛪創࣪峵⇊ᅲ㡐敩ഘ㖮ஸᑋ⢜媭⨒仵៫伵㇈歳䛓禖嫁Ԥ橾噍ભ淥㾵㏉⹼ᄆ䝍䞽ݚ䶐䬉昞Ⱊ枕ⴅᑼ冦᱅璥⾹᦮礅⤵䱵澎㪄䯱ᚨ摁❎咲䷈⢽箧煏䔄ⓜⱹᾊ䣝毩ᓐ垶᪥典䘶٪ച烑妿䋴]䳶◕䮽埶⣼壹⣲咕ᣋյ拋~㟩䕥媩╵⪍埵䢔奞 ㏅⤓⻆淒䱿㫆ㅴ狖ᕰ⮇ᛏ䣎囁ㇺ筅ᘋ殶啬᩺᫘極ഓᕦપ埵ⳋᶭ⸂䎵ዤᵷ᳈᭹㫔䶂匒㕰ట⛕⭴尅ⶪ䴅伔媷䓌ٹዃ窨洔䗫樣堊⼆帵≚沅㧓瞵㟈奸Ǐ煾窰ඓ犨䔿⼷ኝ㉼碙帊៶媑䀍㻁ࢍ笐ᘇ㉮固䣮嗵⌦尵㇒ࡵ措塾盄敳磭產殂啭⨡嫇䫲偅䐋恔䓉啴ࣀձ嫸െ殒◽⺂娩㷏ਭ㌋೴忎㍸峘ₚ˶䇿⩽呫⢌帝≦䝙暫剗㟍䣳盔੹糱㕮氐㙁⬪堂㢪䳕ㄊ狵沋广曕╳䚯Ը櫵噇Ⰰ娅⭺痉帻猶ৌ杲௰㥧ጁ敷橔Ⓗ䬁屽㷊䛅宋俶Ҋռᇄᕡۀ畤ᯨ唷䴖匽㚪瓵傋矄ぉࣴ潚㚃㊵喖૶呔Ⱙ嚥⇦䡭਺㯵ⳉᕰ仚䯞窪喀ᩙ䜪璡哂ヺ䡥幊⋉ډ棴ӏ⍧Ç嗈ᬵ⠥⾼儛哦湅嚊䓊擏୸ໍ浯ᬖ䵱⫨㙘漉崃⨌⿕勊Ͷᡭ㭳㇆公᪦䵆櫽敨欉倣⟆䮭喊惶⤔㺿拋妌⚽㖜᫮唍乆容❚眹沭⺶㗋๱㛞㎃ए星ᬕ埋䥹徍㬯ᰕ⿋畕濨ូ⇗ᖁ最丟欳ᚨ䦺孳⋦婍ᬪ߇◉㓻ᛍ卮⫴ᗸ宱坜毥埾⋔慍྽䆇ᣊ⣲᧚喃ۺ嗟઺旙⳱尥㥚敕⌊坄槌⳸㇝䩲ᛁṸᮝ刕ⷡ廭㏦梭⑊ࢇ媊⍷绀啩暰㕂橂㖫ⰺ嶃⶚䴥暻ᥴ⦈禶⧙䅥⛡㗾櫮㘔梂偓⚦䈕㨻䩕糍⣱捂㍵櫉䶧痞㓿⤕ᛵ㫺䌭爌盷ಈ㭷䇂ඎ暻䵃⮵㖺榱凋⹴痍༻䇗ઋ泶ⱌ䮁土ප娱囁⥵剶⵶䯭去瀃Ⳉ峵棖歬暴痟᫳呀䣮孉⥒篦偺↻䆈૲櫗⎗囄夦ᮒ㟀渋榣⫚弁䶻縻㚉櫲ා⮂䫊⵨㊾㜂渦徫⛆码泒噕箊罻㧉ᮌ᪦؁橭㛦Ⰶ孫⒖澙᯳縇岎僴仜⦝圖ⷧ櫦㔆⹩崍㕆汁寋⁶ᗬ乼䇖䶓檠⵨௥㐦湥吻➆粍僻扖ފ甼᷋ᮝᛲ䖺婞㟟⾵従㒶澭牺⧗ඊᅫ䩋筤欕涯ః哦滽唳㧊䉚㲊獥ᚏ堄ט筣⣳涠䪫㘪污儕㼚不㑛ፙ䓋㛳ӑ㥴䳤☈ᒱ筗⠩扝ⷚ怶ং䙃眩睾ᴰ俖䴈ᙔᒑ穀Ֆ䥯䤫╅㍒㒴∔妳坶㵳ዛ᥽宜外櫙寋⚖墍࿺⛥ℊͳϓފ沱㧘歳团澩幻㔚峅͜ᩖ᫋䃽৒ୢ糦浫玝㠈䦢嫓㈡₉丒⿕㲊⵿姁❿ዅᴩ䭧㞇⣹ᡓ⏶攢ᑚ擆㦋⣲懒ṻە帱੒㑖橡剋⹆犙Һɕ䤉畾姇Ͳ站ⶑ娼瘰湢崇㩿⤭ᱻ志崉፾泑ޝ䪭ᵅ嫔皆⯝堙㦦岭幻ڕ㒏⧱㷘奶⚿ⵙ᭚啹梵备吊嵭⊻⦔䪏◶䷖灶⻵浙㩴瓚洴垅㐦兽ි䒔⋮㫽Ǆ୸挞ⶃ㬊码毞嶛㑶䮍剚⤇安⑵ዜ掀ヮ崪寜㕊棫凳㩊燭泺凕岊櫻ෞ枞滧ᶩ婠睆殦倳⤎攵Ǜ傗䵈滸旐⹱ᓴ敡玜睏᠓嵗㵦擭掋玖梈⃵痂ᝩ㪧疂嫋᠄潿ỷ⢶廽⁛᮷Ἀ䛺ৌ㭿盆ⵡ励矂梗ន⼜夵࡛敖ǋ㧴ᯎᶘ✟淠᪗㛒毽屆䓎嵕垃竷䚉䷴᳗州㫗⨘璶瞐沚唷↾巩␳旵戏➵ᗒ劄仐斷ᯬ❼瀍彇㟎榵人毗弈ᱽ෋㮊ᚼ㵄嬑痮濙塯㫲Ե坚ⶵ⪍瓾秋྅勱嶀筊呚溧唋⌊偝坺℔滎秾㛔构Ἄ䶮宺畢Ⱚ弯┶䝽ည匕攏㻻ៈ乾廍唶宓㛘歐怍╎䷽㓛ᧇ漏仿⣜ݮ廂祡竝噰法咏Ⰾ媽砻朗瞈䃸ྀ࣐⻊嶷毹璐潖刉㧾捽匊殖ᆌ㻹ᗃ宔嚽巸窝盩沉ờ㞺婝畺ᤗᘌ巰ϒᾒỆ丘竎ᕝ栯偺㹾惽䖚紅愉⯿ᇔ潽囟Զ窏㙟ⵐ泯⛾䰭櫛№栏䖱߀䝪滾㷗封㘚⻏呏㍌牽毚縖沊ᷱ䷝登滔㗸⭑瑮泑嫝⿾炕斴垶悆毴㴷ᒛ㻓帍ୗ㞗櫇偷↎凵招磵䮋ᗹ拋ᵾ⻶㶢ᶫ矄洕坓ⳮ尥䬚漗綊῰峈᥹倱槒嬪㕗溽勿㴞焝੒怔羊⯱㯒侗廠ᷘ簛皋桇壛⢾撕∧㦖愈叼㟄㝯䋓㷣ᬉ璠ᵋ忟㭒䘽懛㎗⻎䡰⻖ⅶ缅嶱㬞㞉欠㬕㢻ӎ搛堬⠿⯺濙⮒㻪䷪殚㐲濟屫㽜䛝多嬖格⟿₄侞廕Ώᭇ瘟溿因煦浝㋫䒕䮪ỿ悊å䜼ᴮ筙瞥滿幀瓖瑽縺ⶔ氌ခ⏆嵪֚疨粻嗩䵧檍Ʈ晅伋✱⊖൫缬㔿㫢▂挔敝疨㼰璚灞⩪愚ذ㴥䤷扗䑼䐊搂⋄Მ䳄ҫ⬣㱜ớ翔亄䢮嵄扊堠⢉ʦⓦ䅪ᮠീ稱憢戯௩ⷂ旊ಋ桍ޕᮘ䗉䦖俁娠⒨㛊懡理㨣᳀憭ᣚ䄣ȏи哯⾕╌∣ણ⛥奲珱㏐潺䎀䨊ൠ⒈㢩ᧁ棣㚦✂㨹ⱘᵌᅇ灥ࡏ⁠Ϩ䗚ݿ↸䁣ѫ䳤粐珊ࢉ剑⇮ㅅёᔓਾ儳乁久懈窣房ㇰⓔⲎ䴎ᵠ䞕Ǆᰃ孌⃦ર橪㭀庥摛ᆭ⠩䰩䀥ڹ磏䊤㳬䍜暐啠⥁剥᠈䀥籜ぼ䃉ǋ啜ᯎ嵆㈏㉅ᒜἯĸ損碝嶄ᇦ⍱ᴸ䁄ἤ㗧⦮畨๧椮⥈䒮ز㶑ၠ惚懇囂Ṝ൝チ節䙁䚈倥ਖ਼扏⤹ኣⓔ㧽ㅟ䂋٠潘曣⾼旘㽄刭\"Xゕ〡䣹焤杄㍨ᓄ⹠孈Ꮰ࿧犄咗䣊凥紊䘭把ẅ剻幷ᮾ׉窬劢ᩐ判棯⩓⏉Mౠ˔㊽ͻṃ㊩䥁‥⒮琴羡ዜ䡴䝜㥱榆ᜐ攲卨㹦ᄮ縹ቸ戠Ɒ多䊀䚔枒ᰘ㱟䍸⺬繛炮䳨佾㍅瑕䴑Ḏ䁫༹啈㨔䓾盃䪽彘́┧師噔⋶⒨灸Ĥ援ྡྷࣟ⸡ᛙ䎢㜈࿏䒊ᣬ㇣偗愈͕ѥ䊀ᛔᣣ䩚⼮ᯍ♟⒞権㇏䐜瓓ທ⥌㔳䀠㼾ㆪ੼䚞碲⩜㵌〿ᙣ▂筀∢吧‧䊽熧揘㄁筲Ṭ㬐濧㭑௧猤Ⱙ急䟥⚇㫃捝氄㊢‎咰箮䠐塦曁⼢ᠧ,簺ᑣ⏹⃙䅨䂊ư瑀㸃䑧夬庤ҫᆨ㤁цaᄳ྽熳ᵲװ㮨狠榮䝦棢撇䣯໡夘綯౫啜㱩㏚紈⡇章悻䅗!ԕ砱㻉䥰䰩棢㶘笁䓠᱇ੁ炸†⊅礜዗揋䚬↱ὑŤ掑缜㸹ಕ績睴श⌴䁼僀✲ౢ᷂㷄筦㬳ᠠ㘣ኢ䔮⊏䓪মᏚ䆀信ᣠࢤ狩慠ņᖬ㙢ड़ᒛԏ䐩ጳĸȱᠲ㠰暱剅則⬛產⥟憸倧砺᎟ܬ䴂⦰৆㝩猳䈊Ⓐ抽ᙓᙔ,=瀰àĈҡԠᬘ⩠༁ण⥥⨣Ⴉ摇৛ጮ❼䅹ᬾ噈ጩ未⽆Ѯ撀祝ኖ嵲㇙፡⟨俜ᲂ಴祬䞕炽䥭⊕䕗ઘⱧາ㺩❛嘭ᥪ㖘擩妳惆ឧ碻㢡䪋ᓮ⧜匥⚪䱆˒㛸۩圳Ṇ䡯嚺㥑ⓞ࣭⨁ፀȊ䴙ᲊ㩄矩䕅罇澮ᯈ⥒ઓ哼䙁Ʀ㍂䵅᪚㎩†ᥛ槦Ꮏ㴫඾ᴎ娔犉狨筆皢繢套(㤔倡怠ǵ矂㬢啑䢐⤍⦱Ꮅǒ⃂ᬑڒ᭄㭀䵆珷ᨕ ډ桇愝⁸ï䂹᳉ɴ牑慃壧䒬¡䀥ⴺCᥢ湭䜸摯卂樱忱群ǧ扂津怷砻䀿恎K粳笓ᢰਔ扠⟀㾠夕ổ凧砡噅告夜朕hżĄᑐހ䯐㋯愂䰁‶⾤姜淶͔ƞ୸㷌㑲䭓侼ֻ妹㾩暈㣧瀩ǥ䰫ᱶ㱌瑹磓≠㯢憻㪡洦烲幤䃲䄊ˤɂಈ⩹曂ᦆ܁施樠嚉ῒ姼厊晃悋ᯕ䗌杹兀穊ۭ氫ᨦ皌堧姝悱㲝丛ᠮ㚮֑䎕⌰〠搤並娣㤂䐠㏻䠟༕ῳᢠ9呮 㸭柞䲫บ㋤籇᎓䂆摠‡͞⚜ഐ䁨㍐䲇ᵖྨĉ竨䒇䝬欽⍗䢃೶⑌㏲䚽ʗᡆ㋜ᢹ瘠㏠筭㨠卝ಈ䣲₲␝ԉ严ؖ䣬磹掼历䩙妽㹪㒎嵀爎㏖朙䱛ᨶ㥀৙壓ইǬ挖䭛᚞ⴀ姅㌶䁵䳧ᲅܼ椬ʓ嶆囔厹婛㢔紁冓琎䞦祿ᠬ㎜殹焃宇盯ⲡ罜ᚅ糫委琎暱抛Ძ漰ᕀᦠᴡ续牢䓄ຂʨ㧷䒁晃伟„㥏噙汄ံ䧭意Ý䆄㳯㑜ଡ搨ⴰ奁㿚ᒥ嗳枧ׯ⩦᝚⺓唂䑮獵暚侑洎㔳䰉权㜆捯䊓䣞ⓘഏ撀僮♵櫳盨㳌ⴉ櫑帴㹮ុ捐濅壥∉ἓ嶈㩪Ԍ㼇忂ℤ໡⟂缢᳴⩄瘵g椐㥹⌈ઈ㈿㴚䖣⾻↗扵婻㗦⦎伎䍗ⴍ用ᤇ吾卆烍⢚ఔ戎⎰嫮ℂ筳୐ង碥㋑㉗䟆ⶫ泡癎䬤㣔硙挋䗛ⴎស乄⅐㏫ⷱ䊭屚ㅔ✍ⷰߚ潡㺣ᵥ箼ธ崁圀污䱫媶绕犋䗹⻋㝧疆珹狒筳㇫捇䒷⨸璶忙ʂ據䤦ᨣ璌巺簪⻢♉㨂畞叅ἷ篷侊S⦗㾂缛㼖ٹ瓄殇堩㎅綍⡺࠭䅈䡝悑佢ᛡ㵝᝿啠嫞Ⲳ珷ぶ䂌ፌ檑壞ʮ挌旜䮺䌶ⷘ峠ዒ瘆祫፣ᕌ尺ቌݴ漚䮵㬺⼥榠㥑㗅簣猚䷖✊埻㦃㞙ເ攥枢ನ婪ق搠㊫䳦mᑹ扼溞⌇ໟ匽曛伊∎㛂泸㤓᪜䣬Ⳮ棕㍀爡䗌␑პ丬塅涷勁䄾ㆶ墁幽ጎ䢺㋮◙䯏㭐؜婉〪焁垫ੜ࢔华᧶䳂૿㥣涜خⲾ橙㭻㞖硝㎷䣏䴊㗵榕学ᖢ䵩យⶸ後㬙ࡵ暊ྶ瞁㹸㣟ᦒ⫠਷୫ᚅ⺴宵㽉㶅憍ぷⰉ穊⁖喂ĐᛧϦ㶺⼨ᠲ堓ᴅ纭呷䠯㩹᫛榀㻑ࠡ䰝⫒՜嫈㰽峪㗋恕㛏奧嫛䦑欎䃉⭨ㆶ⻪嵹㸂歱澫ヶ㽗㙼峚坊ℂ⛑Ջ稤ේ梸嚍㗡廋眦ᵌ登䓞䭖℀㜖㼅߭Ⳅ堵㗦ፕ窚泷᭡䕹糐妙欁◂殎圥熴孹㹺毮䭫痴羕櫨۔䧁愁昈ρ噂⾽ጇ僷┵杫䭛漗ⴋ硕䖈䓰↲ᎨƑ⶷ᾆᙪ煬坑ᾧ䓎殾㝓ࢂ栨ሁ匥䙉⿗᷎㱕ᐕ畋捒ᖭ᥸!僤㰂འл曇坭媹љ⊌׀෩୏嚋䳄ᰣ㌰箠᠋糦息璻籜᪳۰ඦ⬨䞮価嫀ڬ搠ᐻ㉗ᝮ弽㕔ᆞܙ㧟㐤㞰泝ᴎ徦沊ᑮፇ掣怠䘯ઁ⌒⇙䢼㟘渱嫑΂໤ఠܱ䎀䠦㢮㰤峴йĈƀǗ̾刯䥸ᅈ埠Ạ劥⒤沸峦硕⃹ㇼ䱬˦㭃ተ঻䍗和撽凜࢔䀢෗ࡖØ漵ẃ㛄撲悻拆兛Ⱒ帣)夫㦱匣氘洸䞓㗆棬セ校粣ⱥ墯ㄱ戴䷦၎ᆄ渔䁳㾸ͥ净傜檢汢㒠ஓ曱䰽ᮻ戔澹乨ெ组ᆻ䔰⚎┣᧓ΐ⋵东Ⰹ㛜湙岨㸳䫍偻⢼玁㺧ዚ᪏朕⑆宲⟩ᓅ彳㽶竰ᙻ㵗䅀㈺㋒稥䁌禿ࣦ㝬洘䍋㭄溭笃皂ᶍ᤹湚綉瞢淈乤刕ʶߴŨቩ漻忷੎殿ⷙ宛㜁ฎ安㝔沅尋㍀Ὅ癸敗䵠೿ු⮒㜈渉家㚏ⷭ弇⢖渠᛻㗠䧭唤堧粊⌍৯寿㘰孴ਸᾰ㞻ῷⶏ㤍㨨㒒༅爅䣇㠍⌕壷֖筍惻䩫䎌☥ෑᮄ围淋次⟈矱徆ᜮ戽兀⠱ᠠǹ⇛ޜ༄᷈丧惩汃巻㌮皩捛㪖➍哻᷑玛✚ᶡ宩㝒㮃墛㓈਍离ᛇ䑮椹凿䖝伜ᶪ㯟䚶滁容͎粽䜻㑰栠磾结䎈夓䷕㮍懸佃山મ翍竀䲖⹭׽揘儡⩐嶲悘垥漵姧㙎瘭泻俧崈罢᠆渨䬂巂珚皑ᖜ䟴㲸׍澻湚缎㊼痟型仪ḓ寜矎游崸ठϘⓀූ᱁ᴢ⒩⚆㣸⑪ଜឥཽ帷㾢ֈଐޗ㡭ţᒠ䴢滧傍ℝ朼䆷夜޾烝抨࿡☎籢樠┮弇㑵䣍盙⊶סᱎ縨༐䬶ᚡ篺₨澖⍜U傅盽濋増㌖扽恳ኗ崈䏸ߖ焯眕ᶶᰁ᰷溣峲㣂Ƞ㴨⢖嬎⥸ᷓ徑༌ㆨ箦盃溅將㊎掵渄帠ئᏸ助簵爴燽獗恔ↇ廌㫾绽烛碠產爢俘➆瓽ሖㇻ睚淣怛ノ箮瀧ᱫഌ緼ߞʍ伊␸ݽ㙯沉娇㺞晝嘛ৈ㠌ᏺ⟐羛㴔爁ㄹ矹ǟ姩潴泝嗛㌖㜍䟼㯞⮍盫嶠仰࿽湍廎㷧↣攛⢽Ḣ濹悛徏┖差甼࿐῿崇㪶牝樧䯗格熹⾯愘䀽縄箯盳氰㢈ⱡ构⠛㌗ʢ戥䐪␲⠩䁚䂩Ņ˄ѨЌ杠⮛坠ᓀണয়࠰棧ᑦ篳矏⹫宿〳䩣䲧歖俏᤺㧗愋Ȕ䏎ݱ᱐ƪᦇ㐾皩侧䉗䪎哾࢘儴Ǳ彰⣴瞥ൖ⍜ིʣ登憖⺌⌣៓帮Y䑪₀ປ池Ҵঁ猈ホᕠ咡羥㟛ᄺФࡒ筃㛦涷宙վ矤⅓墮倢┦㸪澙摛䷷⃣眴⏪䅠ц滽棛ᬮ䔌医傚䟰ሟↅ簀ยὊ䓿㑳境徧㠮缭঻੟撄ۧ傄ࠁཽɤ㧫㎳䙃綳圖䈠甤氁澁ᇪ⏔䠚䁒῔㷓㾆祃澨堀㤿㯿࿖吪E損㪊䄁汜㹈玀؃揧ຮ⠡㩘㧖⾅凰ࢂ䠞ᆪỊӵආ糃殛漱搌垧咘椁໿揵恉⃺Ჟ师耞渭篻½猾绸刢徍战❬❱᳓硆䆸箦撲慇₯䄘䉟⧚夋⡈え䠆㋖ᷤ㸑ξ漃琠侮㩓Ⱓᴬម⁞偋ℊ睉ƪ᭏㼆惰执㭗崽๟⒙䤌引揼䠓䈒ᴢ㸷㯜ᵸホ升䥣ᅟ揜箕ਓ巖ㇼ瓩Წ㻤癑瀁奇⢼检槥䂒┓嵩叝㮁像ෟԢ଄ؤ⻧䰡㽃䀡㘦渰棫ض烸ŵĀܥउ羃挰䈠䒣嵘昩甁砯古⢞侽Ṡˠঀࠍ数僠Ếᢥᘦംˡ巖笰䌷᣻㦴棐ⵇථ䢬☠倦ᮈ姾ᷢ柸曧呤Ԩ৉拍䶻䭯஍焧䀬愖䓽㏈仁䆨Ƕ㭔篡籇ᮇ໯撶浛 㔕;硇➄ƛἦ㩉ਉ箭碇⇮笽⍟卟഑᧹∴柞侧‚㨜̹湓珀Ӯ↽፛䀬崅橒β怹仓᳅̠ஹ溳乮ៀ▾ỿ揔ⴔ漀灪柵仾瀂娌笉械㚇㏯欼᭛䀤洏焋玺㡱ᷕƃ䔌翞樏့曖嶏፜堥ਾ၎偆䀼粧὿Ӑರண匈䣱፡〠⤫䌿娀琂⃋仃ᷞ㡼珙称ㄠ浰汎㬥 ㊕㰩௲rㅃẮ㱂痙熓埨潮ᔍ㐑溙⌈䩓䑲᠅刈尦㾼瓥碫犇浰⮾杝ຜဵ⡆琑朠冤崚㡜稱絓暇ᤠ᾿佟暕䊌娉㏅愗借Ŷ㰒㍡滣玧皃恾㫹⦕紘ᑏ玲◦⺑᙮؀ࡥ碳垇嬆㙾筟毕̆׼தម⺰峁㰰皥浸㨀疁塼✠ຕ昡樞஦ំ伤屮㺫㩥梼㪓੏䒡⣞熛⌔◨玠枬⿄幮㶂篨⬠ᑷ乏呼ἦ░ഌᘟ஡〹⾗὎㩊癅羫䜇他敽᝙টጝ⛱珅ំ⼓Ṋߛ㶙摽渇狮ᥚὛ榓ᮆ姣෇ឬ⽺屆䝒砮瀁烷Oጼ䲽ㄨ唊'㐛ៀ⸤氿۾^懨㎷歮䤎峙䀫̞ר㽤៊䇜彇屳ລ翫嘷所㡼䋙亚䬅槤⯚圥⾂崀寪璵瞫煷㯎溿㝚䖖⢪㧻஼堑ᇗ䆑㺪硵朋嬇䃮䑿㻝䦞嬯䘚珩៕⻞峩㯼烵犳卨曎➼獟Ⲟ欝缏栻枅俔岲ᷲ灂悋琇᭗㍽囝⒐嬄㘉珵៿乌店⭆罕旓擧⋠঍ᛛ绔篥䷵叒搗Ⴂ弁㦦癙愻晷〮⥽䇘গ⬊෨寙杕⺣ḫ㽊粭禃䊷㒏䩿⧜掔ន嘇緛朢眚崳㶛ゅ缵杗矮⫽獝厑ᬄ䥡寶柋䂒侐㡪㛶焠୧⮎䠎ጡ涗嬃旰䁏ៈ⽮帙㳢瑶ወ⽗毎硽⫘經ᜑ㨃毷㏯⸲崣㧂眕灛䃗晎庾㉜昿笄硂Ⰰ㟱澎徣㲪碭拋桗⦎烿Ϛঔ䜎◪ᰛ⡪潦巉㴁▙矤ۗỎ狧㗙凓ᾘ企䰎㬖澸∻㣦粍粋䵛婆ⷽ紼䲜䨧穕寞᯼㰛嶷ᾂ㖕稤ທ烏ώ揝継᜜☉⯹㠕⿇ᰧ㽮煅癓籗㤏箿௜⢪⼈淥玢杘滚布㫶硭绛涧娖䷼ʑྖ漓秧㯭䂔濢㭿㲋㋏䈠⡈䗏ᬌ硞ⶔㄶ≆᱗瞬⻧帛㢾狝氻穷䘎Ɀל喚弁㸆箱ឰὥ彫㢦疽繻媇帏淿矟⦘㼚帞ᯚ眶㘻峆ῥ㐝瘛梀廮旼䷚瞗碐䏿簉埕࿌ǀ̠ࡸᖳ愗㷗㛼䱛儐戕爃寭⃮濼尽㴒璕揻洨㏏廾˛媟真丈ް睑⻣忐墮羵枫崷矏ㇼ௝綝䬃䘌䟷圪ẃ嶫㬡硽稻抯㘎剼璚澐圉嘇㈔㟗濰㱷㣲箭歫䨗⟮竾䧝償∛棻㡲྽潷滷ᶁ紃熧櫛ᴱ濿ー羞最⛸_ဟ滖帷С煸ᱧ緷ᴿ㏽悛亝Ȁ帖㰀࿙濷怇㲦篃瀬ਯ㌿䫽傟វ䚝⸄淭㝤㚐㾫彞磽缵倈傾ᅽ岟徚㜞䷨⠘ၬ澜≠Áѩ搛䷗戏⿾怤ᇞἊᐂ䞩࿪ὸ巯㥊纳椧猗纎ٜ㟚├䈐秮⟒睸潏ὸ穞箃擇樗尿敟炝嚝樈乍⟿/澋仔稉申吨㾯Ꮶ䏾梽ᴖਛ䷸周侟ᇂ㽯㨹焣犛棯䐿↾悙㴛܍ᏻ柙㝥湬㻃㾹矝罇䏰䊿嵿ゟⴖ⨟刋戜⭷Ṃ庠㬺睳粧䥅塾㒤曝تⰻ䓽䮮伷἞໳ᣥ秕朇珀㮿ⅼ揜഑䨎ᐇ枬砂潒㿤缲炣獛篯㾿奟ཝ攑㈘అ㯭៥ṋᱢ窗㡕璽穏㠡ᣝ憝ಖ∃揳潜⾢徺㻨斉७瓳字緖侘斘ጚ䪃⛾琈៛⺘㹸ౚ粥恧綳⾎ž⻞ጙ☌䯠ᑰ砄⾳幧㡊皽搧䱯ᨎ奾Ꮫ⤘܎⏨᮴倓滦㹒篱痃纷畏挿䳜嫚̘娇㉝琩⟫Ố㷸耊篍挛䱏栠⑝Ɲଛ䔑旬㟗東᳾⇜䓔ඈধ歛㾧⧟厘ⲐȔ⏰ާ倎得ᱲ綕笓憷濯使⯿㶚ᤛᨑ⸀ៜ価忒྘䔥粝涇綯⣾㚌玚ח唓ማ䞤潯㷛㲆織笉栴ᰠ㸀⁽ʚᢩ㔌㯤矞杦廫㴧㨙琕碇浏狾㻜㺜⼝ഏḒ瞩㞭⸡㳒硹筴缻儧ࣾ硟↝嚚ḗ廭箺㠝徊渼竝繛朲䥀Ⱑ刼篜期焏烫瞲h䱄䁛㾽灻翇楏孾作⚟椘䨃ᐒ⟩何庀㵒箹碛恗嫗拯㹁洦ⴝ怨徸凮垾䁐罌篔Χ焛崨䧀ূ㫟㆟ℤ⁒枵恍䀺ᾎ缙秵犯狯᧾媢ⰦĨ㼆㯤L僤㾜⁥Ԕैয䬿仏岜牘爜娐⠄瀧౪佚峚ͺ৵箠㬿也㉒㴣䨜娞攜俍篢㼯忪ᭉैϓ殏喾揶侙殞㸍㤞ᘏ澏彍廗㪩ܻ漗漃炽⚞羘㊪漊Ꮧ)簐 㻬㥄崇浽殿举䓞ğ崐ᨄ࠙៵澴忔㻡竍缣林䖏☏⦿感笘渉ߢ倅佐ȝ湩ᴊ焌ʩ杷勠怡䑣ᆙ欙嘒柑῰ℼ䇱約篇殷䙮͞柽↞ᨓ㎓柱㾏ὥ᳌繂笵睒໏亨ᱪ㏜ᥛ㨞㔑縈矎彞㼚䀙縣礓桏珯ⷿ↜暛ȕ瘒៦矘―帰翥繚㘻梭敿඿喟㢇拙氈晌⎻澆⾺簮箹ח竰໿囯䱂࿿䬛㜉䈴c箰⻵㷙㿺痋澧仏὏Ỽヘᬛ眏柩᠔睆庲嵝㦱甋捧扰⠠㨣湛ⴼഈᑰ㮋康㵥缡瑮Ęኗ䋀⧽⏜椕Ș尔⾱使Ἤ㶥竩笷糧檷⛾䫥䘦ⴟᒛ摒柷⢧湒缘䋕碝祸∗渡ൃ樛欜娛ࠄ㒅Ὃヰ老筋獽縱櫿䡾?姱㺖㰄旳〝倕ΊἫ秤庚ܔ⌯䧾૝晦䰞戋䷪埡彿㺍㲭籦穻犇䐿熿憞办搙ᰆ᠜濘後弩簴縑ߋ梯狯෗၀಄ᾟ吧Ỻ』䟽ང缊ˇ磴綯䒀仏᪜唦樘⌓嗬ᐪὐⅸ繸ͣి珋环殟ሞ࿟ศ㐰縅࿢䒽〕G繋熏敟束፱߼洣権栍倁篶䀃䅣㴴稇硘྿潏኎ಎᘙ㤛導緸忄⾽櫋紘粸続ഇ匳᱾⒴尞崒嘚怽澭⼯㹯Ɂẛ犕灧经௎ᾟ˜ᜐః』瀉ထ⸡织㵧经紿屟㿏ໟሚ嬘态ᐒ羺⽁㺀縻緧粏缿櫗⨆ⴟ䨛๐ဋ桒侽烶㘣綶ǟ狳烐Կ募㹃⾠猘儶‎㿢耙羹絓糯疧殿䗟ݟ☯㆟Ⲭൟ❷㴨ᐠ─ガếտޏկර➟൯⣟⎇㣟ⶓ∠橏ⵧⲨ㲀╀ຠ԰ᬀ⎰׿ⱛᘠ啀⸠䕀㸠潯̏ᆏ⼏㲗ᓿ᩟㔠吿㺯἟␿ᶏ⦯˿⧟ɿ㩓╟Ⲱſơ༐ࠀ㾐㲟ᔀੰ⍀㋯᳣㋞Ề♧♿⫀i⓰৘ṧҟ␟㲟㢟ట㐟⩃ᨛ҈ⴞ⬿૞■⥀⯇ ҥ倳⎳ι㿟義䂏䑚྿羾↠g忓侫ᾲ俐xហ嶹㿞䯇㞣ඬQn~r參⾾⟜㟝矘垧䂉篏㯏䑊㟋㾯槓ߗຸ⁷㾭叅t翖羶忘࿖羣濗柌ῆ⟞瞩㮣㟛i翞㾣࿈矄緑䁷翉䂑⁵㮨䑂摔ᑘᦣр䂋࠮⏈䶻㟞侼v枣ුₐ埞县䁭俍㦻⁦埏W⾣䯂域⁠澼ₐ澢ₐ⿘澮徧埆ᾭྡ忓|濋i御ᾳᗊ࿅῜あ䂇⮿ 䂘6恮悏䑄ѓ࿛⾺恭琨㒯凛ᾼ㿇⯁⾤侫⟔J侨冶侮俏䑆吥ᐽ偊灜ᑁ箵灛徶綯ஷ恷忍⏆呀綩㶣ྵ灄栨㒻➠ႌ䙜㷘ၪ侴ၭ䟙⾼壓䂑ᮣ䞰毐息䁻ះₒ涼摘灟⁺淋獑޶ហ⟇➰ᶡ႒埌₇濑埀⿆徤悖忒₆矔ྫྷ濍㞢恡瞲悑羧⮪䁤ࡇ⮵䱐叇⯖㾯悘䀯義₃₌y矆枥瞣ඹোが㟏䂕俖ႜ䦹႒㟄掱灓б灃㑘₋㧄₍প側:傛㎬ₒ摊徵႔義㟍ၲ₝cႃsၮῆ⁮篖ₒ悎⁩⾵ླ羽₁ྷၭߝ翌䘸⡌ᐠ偯ႊ⿏䑟႒柝၉ᾤ瞿ၪ]ྫྷr႓⁤傛᢮偾偬傆ၼ偷巕␼ぶ吴埂䐬矗W䑁㏈瞶づၶ瞯濉偸澽ၥ傍d⾺₌澱忂恱羻⯐涫㞳㷙羣翕အ࿅翀䂛傔垵恫習䂌䘦U羱㿃䁪濔ね⾣ෆむ憾枪㿏⿜い偞と矌灦Ф&禠恷篕␬瞲灪灨悁ふ₂⁶䞴悅㞬恴柝ၫၶ⁻c偧ႂ⿍ΐゃ⧕䁷䑝炍а`㿖做吿ႋ篏偽䷇羫ᾰ傕Ά忒柛࿛惗忐䁼?忉厤㾸ၦ$ႂ䷈ႜ࠴ࡼၠࡠ篝ᾶ涸0俄呞㾪ࡺࡣ悒澳⁸傚激必矂炙硒灹ᧅ俌傞濟䂁濈矆灹ᦢ炈㿔ࠧ⦼忍宦炖B䦡つ羰࿗濕ၰ宥ぶ翙ま徽៕傞翍傂䮽ゅ䟙忕炗御硒柃徹ₗ⮢促炚ྐྵ䁢䢒䢂䑀ぷ悐氺࿇徠࢚侬侭Ꭲ᷂ႏᾨ灦濁࢝ࢋ࢝榹ࢂづࡷ⁳漫ࡧ⦸ᷝ悊灴矐䗝掱ᱞ㞧ࡰ澷ࡩ偪矉゙傚⁪ₕ㞰䢜恭るၸ䢛ឩΆ㑗ၵ㑟傌䘪⠷ᑛ插侹殣恱ᠽ䗈䂜懈䁤ろ羠傀俙ࠨ侼/࿅忙࿁節俏G傕懃炖࿅䂌䙖砽ߔᐲ⡬䢇ㆬ䂞偍ᐣ悅ླ⡫⡳羴࡫揋⡴灔ᐮ䐣悀ࡣ息忈࢓恷偧灲⾷灱⁯炊䢞塏も䰠灻ゃゃ⦸9⢈⡜珄便恤㿟徼䡨側まࡠ徭⑅⟋䡭㾢ួ㾫⾱㧑桥宦偯䷛俇㪪灙ႁ傈恷䢘悏䡡炉灠䢕⮰⢎御翍るៅ炝Ꮦ濖揁篌䢌䙌ᑝю偄値䦣恬ႇも䑜憯⡦=䠬㇁篒⾠緂㶺Xᢇ⡣ྦ悏䐬埄倧羴梗羬梀䷚ួ߄䂕ᾲ䡿䮣恮堺塊㿌䘥値䧔俙䁥⢃灮࢈傁俘傈炛ᣝ桵ᯙࡹ桡澱䑏ᢕߌ䘤䂃堮悸ࡦ巑ႛ㿇㪸塯凑ᡄ墛ࡿᯜₕ災䢅傊⁼悗桨䢊ޮₛ䦨㓅䏂㾳㶯凈ࡻ宱ȴ䁯瑖▬⢅巔䡭灠㷍翗ࠧ㡙Έ塽⡿䮩Ὲ憴䷁ᢐ傗羵⢂䱛び傖ᢋぬ侪梒侷淞ᢗみ゘㢘瀠㢙䂞䡶䢗\\႓偎䡮梄ぱ䢞桺Ꮮᖼ塬厤ᢏ㏜ឫ恕䢜傕⑖㡤墚で倣䠯䠼埖ា偿懞㢒徥ၧ䡺御ௗࡩわࡻ域࢑灳n墖篈䡿梛႙䲩⎭⁾⾢⏇⮬㽈ၣ掺P䁅䗋ࢊ梍䁄㢁嶥㡣悔l侾垣恡㾣悚䡳傏ྥ㡵翔䎽㢇⡬䂒侷倱硡࿕翉碖碃䰲䁻翘.ᢌ䘻⢛䁡恿ど碃碐㢍⏜㶠ⓝဳ硶緆䢁篛掹塱塣⎻傒硧䁯灿塲矇⯊ᶼ炀炎梚㢇ᢞࢁ桭䶽㡾㡨垲゗໒Ѳ偫➠玳䢜忔矖Җ灳㢑偫梛㢚矓ၧ桶῔某⡯梈⢟㢝ゃ健忝⢁箩Wࠣ恼⡺\"⢜㿙࡟ဿj碏䐾做嶮⎡偟ླᎹうが㢈p䑭墔䱌ᡴᠵ倱⿑硲桺䢘档䂌҉㿑䡡ࡸ炞Ѧႍ矁㢒も(➦緍⎧ӛ⟔塭㢓䷑䑩淗ߟ㿁⡀翑段憨羻澸翏俁ѱる㡭ி澼翚翜䞬悑は䢜Ί௎⯚䞢翑炁灦῔ῌ悅ѯ㢟柙灻ၽѵ炇}ྥш〮⮲⾧摏灋ѩ尷ࠪ⑪ᢑ梍῝瑕偗䡊倣䠣恴毙ᢈ塯Ὓⰷ悆梏䐪\"硴ᠽ⒅ᢔ梉⁸桮㿏翆ྵ䂘қ᡾梜ѡ梅篊὘࣎柒o珊垥䒑厥値䁩䒙枹䑥厤摤䠻䢘➳寏㾫寏޻察ޫ澣䒙殯寓䒒塸悒矈㮨⒛桷㡷梔悎墝偠硲枪䑺㡣环ឫ䂜x灼摢㯄炐撔炁柃摼䮥忟⡮ҍ寝⿗Ⴋ䯒撆垠翛宦撁⢐䟁垮灪塴⾡撘⑤澵Ѭᒗ㢉撏㡾墟梅撗Ῐ៚䒂ѣා撀撟ᡴ炙梕⑖ᑮኺ灂㢗撚ѯ#㢖殠ᒕ䒖垽䑷吰䟛澮摸䟄ᑣ殴䟁撇㢜ᑩ摱灹摥灥摡箺ᒘ㞯⒆㡲ҙᑩ桡㡠墅࢟䶨命ࢄ倿g㠠緉ᒎれ炌咙琼矟摥ၝ濋寍䒎埝ᑳ䑱傋䒗䢔ᑨ⿈⑤宧ᑵべҕѬ⑸⡹忀傘҅⢛⑿ん炕ᾲ࢟ᒐ灦㢌淆濈矒咜咅䡮䒘呭䡵ࡲ呴࡜呺涴㐩恮み憻㰩悍濚呿㿆咐ᒐ翈ᑣᑾ咎火ᒆ墚墕ゑ摹呭偲ᒙ摼⒙䳝⑕悒枻碎৒柆涳翙硒柙䂵嶫咎ࢀ咛呭䷄㑣⿓摡枳潃㒁䑷傑ᑴ墔摶㞧㿇㒅䑵ᑼ㒚摢㑮咖撒㒓ᒂ篁咄恱撉咖墂ᒔ⑽偯ᑾ㑮✿㑪ᡧ瀴䒏撒枱悍悈r㡣瀰え႑^璕硶ᡦ俊瀬ҕ摲Rႄ㟝撜涪璖䑾澿呱㢂7硴咄掶3墕䷘㑩ዛ瑽翟㑬㑪撃澺摰翝䒂㒎味桲翞撋ᑬᒑ呮翘澢ᑷᑮ㒂璘䡨្ྴ㡧瑧増᱀㡬㾼䒖璟墂䒍Т桢䂑㑶緄䑬䢈䒚州౬㢅౽⑭䯔ᑁಎᡥ偗Tᑘ䒛翃౲ጬ䑸H㾡᡽ྼ梘H㿋羣࿈㿟り梗0せ掲㢇倸䱢ⶬ俄值墓呾⇌䱫䡌Sᢈ璙Ῑᑬ咟ಙ㢂㢛ಚ䲎䱱灌⠶㾣䡓ⷄ҉增ₘࡵ揆⡫悏Ꮚ悄Қ巐䒙⑫忙䂈㢍ᾣ䲈࢕䲊ᇛ䱮⎺䱻䲓ྦྷ䲏౿ྐྵ塹瑪ᢘ㢗告䒅瑦ᑿ⑮瑚౯呣瑾ᒀ塡ᑷ淏瑻䷛䱢咍㡺Ɐ侯㿟璀ᑭ䒜㑨౨瑨䞫䑪㑤瑴౱咔璎翇ᑦῗᒌ⒒౶碍⏄梊硬桡㿒侩恺⿏ⰽᡢၩ㿄ⱻ呿ៗᴰⲈ呶ၾ䑠決淗Zࡷ璇㫛࿚࢔㒚垠౰ᑰ瑡Ⲉ翈璘౫㡡呹ⱴ璛ᒅⱶ㒐䢂಍Ⲑំごࠠࡲ㢁⡣悜㡡ྻⱫ➪彆瑧Ⱪᾨⱥ翞ಐ䱾碏࿈ᐭ⠧め碞䡣悞减䱤ࢗ沏䑆ࡴ沖࢑㾩瞴Ⲟᖠᲀ決Ѱᶸ汧撔ၴ灇倯Ꭵত沃篌Ნ᱿璌沎Ɑᒖ呲汱Ⲏ撓梄౺㒈宬ౠ⢅れ瑢ಜ瑿㡱矝҄䡨䒊␥ౠࢉಖಘ俇Ⲕ䑢䒙璗忆&)䁉ௌ⁆ᡥ璂5瑱侩䡣撆弪ᱼⲍ㾢Ɽ咚炒ᲄ㼿㯌ᱯᑋもᱻ撆弼岊ᱦ咊摶周ᒁⲘᒑⲘ璄䟞᱿ࡦ塩ѥѱ摭Ⱶ呧֣Ნ䑻沂梉㑹瀴䑷⑼ѵ⿏⒆濌履။ゝ瑸屫撞ᒞ䑫岟㠴✷㶷㑻㾬摺綨昺呺Ვᑳ濍ᒏ䯃䒒汤ᑾ摴ᒚ汹ち岙Ѥ⒑岎沉屴禶*$䲄灌㎹῝ᾥᐩ掤䱣ᐪ䱮篙౫ಖ㐱ᦴ䒇䲋ಃᱫᱹ碊條屺䒏ⱥ㿛ᣟ岘᲎䒐㷅妬殷涧⡳ࢌᶯ㲚瀢撁៖ⱸ㲀璐౽ᑶᱶ屮ᱤಜ㱾屧㡲㲆㑩Ვⱺ㲍ҒಗJ㦶ྦ粙䁾搶ྮ粇ၽ㱠㿝ಇៗⱿᱨᲉᮠ粜撛㲃瑾䒜S⢀籮ኹ䰠綴撀㱯㒄汫г籪岌㑺岞Ɽ粔㲖ᱳᑼ㲊㒁屵៙呬璄⑼瑿埚㲛䦶籢侬ʕ憾籢侢ɿ丷悝ᱩ⿁汵岝汾碋ᱩ粟ᱷᢀ屰ϛ粆㎵粘岟咜䧁ʔᲂ䑊㞦瑿㲍঵ɴ㒈㲊岀ಚ岐璄粘翔粊沚ῄ璂㱦㑸ʊ㱹Გᒏᒓ㞬䢆砭碗瑍߀䑆䁤㿀〷ි枻搽ᾭ㑧ᢃ屰咋⁻摕ɲ綧⁤Ზ㟊䊛⾿屫偞‭偓ⶢ屳潂Ꮮ䊁䉸㷂摷ޠ璗籢沏籶撟粄翀ʉⱼ粉Ѯ῏ʇ㡩岊粐឵䮳Ῑ硖㲜ぎ强ྡ㱦⎫ῑ㱽ᲅ㲒枼墒彝䦼㎢䊗⑲䊝㑣෉䉣䠡䊐௛岉桩ɳ璒≴J≷栿屭䀼㿑䉼摜碇籼汾ⲍ䉴㲝䉴籠ʎ᲌粐ʌᒗ梛䉢粇䉥Ნ⒙㶤᷆〣倲⾺瑶ɦʈ⁰䐣䶼≣屺澳屭䶩⊈屦⊇岂Ⲃ)≴✷έɼ揀䎶Ⱶ䑸粄㲋澵≻ɭ≬籰ʒ㱣⊔恳≦㑫⊂࿑槎倭碘ి⊓硣汱籰慐听ᑕᡤ䁹䁃咐Დ㲊ႛᣜ抚≸咆≾䑷䏄掭䯚Ⲓៃಉ⊚ᱤ㲆᱿粕⊃䊍≮扻ᑢ籡抙呱抂濐冻姈ᑖ䲅⑞ಃ㱯ⱽ㑿Ⱡ✿扤抇扴扤岂?抋㎱㼺栱≰塩ተኘ㱰౺抆摸ᒆ扤ኖ抓䊝⊁ᱫ䉱屧䉪粋⊕ㆲʘ䀻灾⇗ኇ偏ና抆ቫ㲓㮥኎ተ沗໒⑽ޮካ㿛撟抇㫌劄撅ኊ抈ቦ抃ᑣቧɾᲓብⱼ౵Ȿ瞧ኑ扻⊞ಜ䉥忙㲃沋྽硥₊䁷Ɒ剢≶ኊὂ劅粘劆䉧㾥ၘ䂅粃ⶥ၁ᑢ抋劑恺䡒剭䊘粅≽ኚ劇ࢃ኎岖劆沎劖汵Ҝኞ墖᮶ྐྵ羣墉創把梔㾶౰扳㲐劋抗ᵕ瑗剧扤劍া㉷摴✴彜劘✹㉯侤⡗সⶸ㰩䀴љ᧍淄秝淃ው䳛倹㊃㇍⠺㍄熺㷓偘帠㦫抋䁸⧅㊋摳漹㉿屡ᇔ㇙㊍㧊㶴牯俈き⑾塕㉸M㊍ᑝ㊆禨⡟硴⠠〹⟐⇌牲䦳㊛ူ凙䳝⧅搹粒䧞犊䦡ኅ物柒㏓ᷕ㢋粘❘瀽犁බ牬.犀⇐⇓牾玢ᷞ塂犞禱ෘ⑇ၙ牸⧗牤O牷屸ઝ᷄揜ࠩᑯ劇㫌੥ᒛ倢犊砨ᡁ犍摪ၰ牫ᵂੵ犉ʕ␮ੴ❈\\ઘ✱ં掤禱牳ᗇ総〿⎡桭ₒ䧉੷岈4❂䑑ઍ㦫੬汬⠷ᑁ␴⠨Έ䏊硚䗀આ⇝淙෇綢禦ψB䑇㉩经㛋盔廔᫕ƴ旊䩃ⰺבⷐ情琲⎺ᆫ࿆ᖨ廊Ωᒛ厣槛੷岂䑓੫੹ን⑇Ւ扺埇઄Ᾰ䷏੡㷈秈䀯殴灝ќ†珃㑃㉺঵㇅摨䪄涸䩤䏜⑇Դ䪜䇏㺽糀Ⓗ㨱⹒䩵〤䁊䪂彚䪈叄䯉ਤ䪣懎䪀犑ᷞ䪅৙A䪔抇Դ✠)᪒⨏Ὂ㋪⊰᫪㮪☠໪⃰Ჹ䰄᧪⸠ᗪ㊈ᐐḹ䁮䯪ℛ岭冿䨑嬹仑䧰Ὂ⡊㿼尴᎜岅䱐ᦤፐޝ䛢䣐墤໚ᝊ⮁ᢀ圙夥妔巁䫣䥊⿅巧ཪ⅓䈉䣊㒒⺄Ὂ⩇ `啎㈷㕘啄∣尦敇䕖䏲啞㓺啃%敍敁啟㓰祘祛敊燫Ⴒှ磣啍奉样㕉栲竵ᕅ䱽ᕙⓠ畃㕈户㕝䣣䣬救<൐䛮ⱕ簲恠╘⣬?䠮Ῥ⓾䣲ဤ繈Ճ՚穅䱵ሦ‣ᗣᕂൄ㉎㈢ൄൔു祓篻ᣯ൜䥪൞ਾ㓮ുൂ瓶⌭啕ൎ䀢ሽീ⹟՘峧൙⓼൏䣫湋䵇७*滬ൟ䵐䛸⣹携曳ራሼ䛹搳ᑸ俥ൔR刱呦ⵙ盠⻭൜═Ⱞ樾㶴ⵑ⣿ㄹ⣹ᘱ棠༱⾹棵無栰ᠲⳣ糳⢹焴ⵝ⻭⳿⣴稡嘨⁾‹䋣兢ြ惭搲涽⠻尢ʧ⠵⾠栢•ⓢ‽᳷ዧᳶဦ䠻䋸䋪嘰⯺й懾䕹浕棡䬾棥⬻簱湵簡Ὠ稫浐䳷浀䈡稠ᵁ稨ᵄᵐ䋬ᵞФ䀫汌ὠ⡦ᵏਿ䋮楆竽⻳囬ᓨⵟൈ戨ⵑ峨㓴扑祍竰晽䓤Ꮷ样⁑Ӡ㨡搦䣹ဨ᧶㓬怠琠╟㥘㵐㠶൜晿堡ᨰ囿బ爭畞㵤!峹㥿惧畇掳嵆嵅亹㵗Չ穛㵊Ꭳ偵䕉瞠絜䥸⣺䨵灴⓵畛⺦ⵎ磯敝Ճ੅*盢婃ᕘ絋湌⡲ㇽ䀠‬ൃ絘ⵟᩆ戼絅畁磪絏䀢絁㳾絑絊滹⓻絞嵚刻絟㵐儬൜ᨼ䧠⣫ሦ䳤神㧦絖函爢〯㐨͑搰ሶự͘暶延簭戫͚╆❷ÿ㩧⃤ᵯ捱睵᭿儦㕆泼ᨪ⾾⾥堩ᐢ‾#爪簣㻡ᣭ㵑嵻㰡瓱͚͈ᐭᐢ㥇栢䠯㕈戫៭⯩ͅ擳‥͉䫧࠻͚䇳՘仪5戬ᓺ⍂⍘⍋⍗偑∩ॅ䟬ീ捂慐䯩奁⍘瓳ⵅೢⵘ爺絁㵗೤8捑眳ⵟㆾᵎയⵗठ浕稡嘸浘砽糣徶䜢浛ᠫ䨸䰢…浃漾浐☺ᵅ测ݽ浇匭ᵅ㰣ᵑోᵟቇᵗ泸ᵔᵖြᵈ嵊ᵎݬ嵃ή捂焱ᵆፅᵗ栾ፇ浏浛ᵂ‷ᵃፋፒᵍ䗨祯᳣፟ੇ㰣⍅亱捘⍑捏ᕇⓤ䵖瑜ᎷᕒӲ慞嗴商簠╟⟻砳啔?卛斤糼䍒⽹役乡繼ᕉ╉縥╄曭╛⸣║ᕒ⢻尮瓲ᡱ堡㬪䓡ਹ⓽㕋湊㍇ॿ卛卅嵔䵓嵢獈擰㍘◸㍂㵞䫬㍕ⵌ獇啚❮㍒䍂塲煩㍙嘲ᕇ栺ᕍ㍖ᕃ㍞ᕖ᧫㍞ᑧ㍖㓭㥞紴㨣ᐸ䐬ᓤ獚ㅖ獇ॻ㕒獛婚獜Ꮅ୎獐䯡獘畐刮ᐹ獂埼㍝畒㍃ᐽ獂⽨㉷潨䙧獓ዹ㍕稵㍒⠽㍎䨳㍝ࣻ㍒痪ଢ଼㠿㍝地獞୅亠ോ湋୅୚ᓰ絟㕘⭜䥷ୋ䕄㍐䭉ࡘ䭑㵍獞㶩䳢䭉⩾㍛獑㍖䭏獅㍊ᕆᕔ種ᕂ燳╓図液ୂ擳䭆ଡ଼ᓾ䓣ᕟ䭚ㅕ୎୒㇠ 汕෕᱕஋᥃ᵲྋᤋᴋᖶᢙ淤旾淖橠ͥᚩ桑晠܋ᔋᏝែ᰻ᴋᔳ佰ڀڀԮ懒͌ḳ䔻ጻអঽᒠΆ梻ᓡ汃ᆻ᤻ᅨ澩✻ᐾ᭼湨摨؄沠௫ဳ䑻፶枥ᢠѻᎻᲰٌᷤԠ]ុẢƫ᡻᪰ݻጄûᓻኔ抻᩻ẻỻύᄄ෻ᨎ淧⹨懻ᛘ׻Ꭹ♛Ჹ憠ӻᨨ澻᫽ᔗ䵛៙歛ᱻ᯻ᰠٻ᪯䳛᱀౛ᓆ⠭ᵲෛ᫛᭻ᨹݛḚ惛᫻ᓛỻኛᛛᒳᇈ৛ᓲٛᶛ᥻ᔚᤛᢩ]ᲛḈ榁摛ᬻዻ᯳᛻Ჰ໣昛᣻᎛ᡢ߻ღ椛ᨛᰈ毛ᴚ明ᄧႈ攧ᕛሸ搛Ἳ᡻ᒧ᲻ᮛᢠڻḧᚧጁ悉扩⦈掩⥈ධ˸૲Ơقł೻ኧᔗ䑧ቧ᱀๧ሧᤈǛᎆ捧ᒎݧṂ঻Ίᢠ˧ᩧὧᔳ䥈Ҁ۲؃䠈ὧᥧၻᵧ၇ἠчᤠගɇᏻᆧᓧღ濧ᡇቾ浇ᜠେቛ᭤擇᥇዇ᢤ毧ᥑ旇ᛇủᩇᣛᝒᭇቻჇỬ⚇ᒇᮧዺ᪇ᅇᢇᅂԳ䐽Ყᙇᝒ̇ầᨧᖄ滬∇ᮇ᱃ጇᴇᬇኇᒂࢰçṬ搇ᇧᘎᨷᔳ䆳ᐷᆛᝒଷᨇᤈEỬ⢷᠇᧧ᬷጷ᜷᠛ᔗ估طᄅሴષᤷᵑិᔳ䌴M᚛ᰛ᏷歼湷ᾷᖧỬ⭷ᴛែ᭷ၔ棷Ὓᕷᡐᝒ̀ࣷᝇᨧίᷮ䷷᫤౷ၩᡗ჊ಉ暠භᵷᮄᅗᒷᒠ慠ຒհʣᝠհীǨֲֲ࣠Ȭ໬∳汗ᕻᯗᔳ䜰欰ൈҁ沇ἷᒂҗᢰʗᚗ᯷᪯䮻ሠҀѨӰѨ Ʉ␯皆㐧䮶㐭䠤␧倴␩䠤␠%ቄдɄɭ䤠PɄ؟㍔ŐɄՄɄ Ѳሣ✡%巭׫ᨣ吢ሠ#⤲ţᤲʱ塱夲 ƈ䒃㧱⼄漅眅ὤ⨆伄煈櫘窛伄猅晣樅ৠ䮅㟹罐ଡ㽡ढ㫸₅搛筠༡डཤ䀢罆屠ᙙᒺ┻䀡ड幡ठ֡ৡ宠氣ஆ嶹ठ渺غ儘㩣㧰娅⨅瑦㘇Ῐ⒢⤠牛䜡䀛嬅⤅晢摡瘄ฅ䀙漅ᩡȅ⼡ण戡怢⸄ᱠ֢刣䴠ᱢعȅ涤䀢㸆屢删੅ठ琣㢹ठ䰡燂爠ᦥ弅䌡䨄ʑ丅⤠⸅㘇㤈搇瘆⍢చ瘆搆ᨛฅ崇㿚圣瘆ᨙ⸇浠渇岣次渄Ḇ氡అ帇•ᐤ䀠帄⥢屣帇Ȅྡྷ㫸縆ع縇≠ዹ切㢹圠ʣЄ㨺榧∄ᦤ眢簅䴢弅䌠ࠄ˘ဧ㐇௺眡ᬄᐄ⠆ᩡ峸嶄ⷢ撅䉣ዻၙ෸⿻䊥⣻綅㕚椊刐㷹瞅㷥璇䴣劤䖅ౡ昻㵥䣅疡卙⏣憧㇄ᨧⵥ⽛奻ր矚㐚က⚅ဇ敥ᴠ唠崣ᡠ澣䴠㢢዇憇椚䀅睘䲹廡耇传5䴢爣┠䰣爇7䀅䀶঻£ࢢ爠娠掇怶䀶者ံ䇻ㅺ桛㕘ʑ倅枘㔆൛劤क़⌥䇆☺屠㯄⥙䧧々ῦ瀆勻瀆୚ ᤃ ᙚ⯁怆࠷崡䀆〴Šൢ‷䴡6Ⱡ䀴者砷耇儸倴怵怷дဵ〶垹∘䀢倷䰣㠴䐶့搴݇㍄⿚·浢⠷搆梺琶⎅␴᠇‶怵᠆〇ၙ栵ᓛ⥡埧ᠷㆺ堶秢ả䮂㠷劤〶䐵໣䐷ဴᩡе烢搵䐴‴␵‵శ尵吶䣤倵倴吶簵䠣〴㐶⯄೛㐶ᑠ䰷爇⠆梺ስ➇䈴倄྇刴〇ࣹ〆ῥⰵ瀅嗘堷䄁堵㜡ᰴ䦇怅瞣ȶ耇破ȶе亡⨵簵疚㰶ᐵȴ搶砵∷吵䈷ᐴᨴ㨶䈶瀵户瀵㞅㈷࠷焇䈷㱙㋠㈶ဠዠ級滹塲爷䡄ᠴ水栢 怄䱁娵尶ᢣ∷ࢡ䭡㻄瓄䊣睇Ὼܢa䤸⤻暸圣䰫䦸᜹᜹熡Ⅰ䘻ᒡȐ䠡慠绹ᴢ㴠澢㤢䈣᪣ብ䢸䠡ἠઢ㐣䔡栢枣焺淣汧眢烡䝓劒Ḵ⢢ᤆ游忸硣沸琙临唛怠ҡ縴ĵĴ珂䄴㝁⋧戶㡃ስ縸ዡ⊑䭢☷ष㈶⬺䒣昴瀇ⰴ㠄䈑沅㫳嘴䈴≇㘴䵢瘷዇瘶❇灚䁡ึ䨲Ⱑஅ丶⁣Ⴛ皹⸵㎻㮢渴⤣稺ℵ㣇໸帵帶䈠㸵Უᄴ縶థ朇儷ࢢ⸹ᩡ䄷ࢠℴḵ┷Ḷ䀢帴㏸᪠ᄵ憻皹㸵੡ᔵ儶ᠢĵ唷䩁ㄷ玹碆[㧲䤴䘴ᰚⓢ♙䔶梘庢ׇ╡渵䰷䟈⤴ⰵ爷姄ਸ਼ᴤ嘷䨵嘴簷娶㘶㨶።疢夵ᛇ皸ี⦹瞻ึ礶临㚸Դ㝇ག᜸䔵㔴紷䔶䘹ბℷ┷甶攷攷疢ᔶ儴唵ⴴㄷ唷浢㔶₠䮒┵Ḵ愴ശ㡡ഷ䚥ᄷ㸵⬷Ƣ唷Ķ㍡洴⯄䙄Άص᩠㴷稻然ⳛ猶㴵秄䮒☵䝐昶㳄̴ᓚⰷ̶ᠶਵ椵絰ᤵ搶䈶挷Ⴥ瘴筄瞻ጴ澢匵礴㌴⸷暻Զᢡ䘺ᬷᔠଷ渴噣ଵ甶愶䰙收㸶⬶縷⬷ⴷ笴䕢ܶ漵≃ᬷℷ崡嬴ै㬶ᄴ㚸㼷ᔶ笴欴洴䄴㔷ㄴᴵ◸泸᜷包㷥囑彦督ῤ∧̅ዥ㓡ߤ喚昶僒⤷样⤵ᠷᘶ籣羦⠇帪㐡皡㠅⳺焵ᓡৠ崷䊒ᢶ朵悃㴵ᴃ⠴Ը⣆栵̶ᘴ椵䌶ំ筂´䬴張疠砢ⱚᦱ欴䒻䄷╣曅加䒷ἴ䂷帷᪠Ⴛ䂴ᦪ漶Ć紹ଶ甶嬴澣縶䡢攚㽠㽳Ⓐ㜢撴⵺ᒵ璴὚ಶ⒴䲶洷悷䲴㨪ⲷ´伷渢䘢沴㚸屢ዅ沵悷欷㙥ುฐ璴嬴岶ܣᧄ沷ಶ緂䲴ᬶţ佡泸㪠男ʴ收䰛䊴㝆悴ܴᲵ猶ᓤ➄䶠ኵµኵဠ㦠Ⓑಶ㌩䴴儵຅⊷粷卻Ჷ状׻岴⊷漀⪷䲵ⱻ⪶䬶ܣ玅શ労缶䬡缴⬫吷䦇⹱毁偺㠣〶㠠␠ྣ㔣䞂楠䠠羺Ⲣ烢᪵ܷ稘䜴砅䜷ᘃᢶ殻⡑硦㛢ℇ䠧朵㚷愄皵䤵ᧄ碷ࢷ爷圶䌶㜵峠㕀媵䒷ࣸ㪵Ⓑ沵粷䲷撶ʢ状䒷ᒵ張䂴䴶刲㒷㚴状ἶ璴䊴唴劷溶粴撶㊷ೃ⺴䂴¡溴粷劶Ặ㊵Ჶ庵ᒶ岷↵ವ㌴㢻簴㪢⊴ẵ䆶漷俆↷璶≡檶㪶ㄴ㊶漶抷儸ষ኷঴䆵憶熶Ţބ康纶኶媴ષƶᢣ㘪⬷䪴熵䲶㊶㽁⦶ಃ妷ㆶ䆶禶漷᪵ᆵⲵဣ媵冶榶缵䦶窶䣧窵瘲ڵ⋇ڷ搶䚷䚶ඡ⚶瀪ᖺ暵劵斷憷稵㐶䜷浠兢纴֡嚵䃙皷斧഻崵祹团皴⵺᜷㢷䆠亵圵ᘶ椶揻Ҵ▶ƶ溴斶憴භ榵Ⅳẵʵ状妵秤㺴嵚㬷岐纷皵纵砡ἶ▶笵ִ᪴禷⊴䙺ἘᎴƴ檶冴㲶厴䖷厶㧊⺠ַ㦡岴憶㲶ㆶᴣֵ榶䖷䟲ʴ䮵䊴榴η㪷斵Ⅰ⦷抷ᦵ䎴溶ᨳ䮷玴殶வ㊷ዥᦵ㎴妴溶ષ綴䪵㦷疴宷憶㒷⧀䮵ㄡ᮷⮶ζ段Ⅳ䖶㮵庶朻䞵玷捳暶漷∵ᖵ࠰喴ƅ営⑤㖶甠⚵〣㖴暴㗓暵බᯚ焴㎵琵縹ᾶÙஶ敘㢷࿅㢵撇ຶ̴ᘶ䢴㜵㶴兀឴厶瞵厶⪶↦主޷㪶䞷康䬵咵㺴᧲掴涷⁶Ꮆ綴ವ឵箴垴޴↴綴玶䁶߱瞵噉⢡灷䎵⨡䮷綴⮵ᨵ⮵ぴ枵δუ殶䡴溶᮶箵䁴ழ⁷宴愴䞵㮷ᒴࡷ➵⋻桶޴ᮆ䎶㞴㉣妶➷㬷㦷塷䲷禵ᡴ䂶ា塶ࡷ䁵᪴㍘䑷ᆵ媷㞷檵塷箴⁴ྴᖄṹ张突ڴᲪ⯧侶⾶皻⚶疶澷ᑴᚷ䰘طᚶ䶷徵ᒺⶵ晠ᛉ稑涵窦姘窅✆屴ᡵ將㾷䣆嶵羵⤴䌴㫚ҷ沇㶴㞷呷䒶⡶桴Ѷ垵撵⁵呵Ꮄ咶㺶ᢃၵćቷ偶玵㑵ᑷ⑷䆶ഀ䮴牴䦵ࡵ屴䡵≵Ꮇ䡷੷䦹糣㲷឵桴ቶ㱵硣㡶䑵朅শᑷ硴窵家⁢⦵摵帵硵㪷扴޶ᦵ㉴檶㑴㜢㦶⑶㩶宵⪵穷噠ٶ䦶架ţ垴婷≶ဣ▴瞵牴瑷䲵瑵䔒ᖄڵ౶喴䱵〡䱵㖷圢Ⱶᐑ疶ٶܷ澴٘䶷毹籵砄愇♄ʷ猡徶┢㡴᠇㩵抴䲄ࢴᆺ羴圵碴w亵u⺵晴扶㙷♵ᙷεቴ䮶創⎷咷㺶⭣䶶䙷䎴ぴ㩷⹴晴ⲷ䅴ÄㅶᙶѶᆴ⩶綵⩴ࡶ䪺⮶斴ᩴ灶ᡵॴ檴塶扷㑷ぴ㡴穴㮶噴剴ᙶ䩷╠䙴䮷䙵䠢♷䴶棚ㅷⅶ晴楷䎴ᑷ極㙶ᥴ呶⨴煴㙶牵ⅶѶ癴暅䨺獣ྴὢ侶䱴䀡䚴⾵乴岠疶⹷ⱷ牶湴㼻湴抷᥶㫸屴ᯇ╢㹷年䙶ᶶ浶ຶ➹嶷碵䢶㶶嗆≶奶綶䒡煴㥶⁴㨺偷㎷䎷慴ၷ剷ᅵ掷絶恷璷⩷᮵ٴ⁶灴䕴溵⍷橴捶Ჵ纨䮴䥶ふ㞺橶⦵፵㩶Ṷ具ᡷ婷䕷敶᩶㹵慷奴汶漵㥴煴祴㦴稑➶նѶ摷捷摷᪣㵴⭷ᙶ呴䮶整䩷孷ᯩ窷瑷筸啶๴侷๵怢乶⚷乵畴␡⹷煶禵൵场ᾶ㥶㮇㰤⵷஥᝷㊴䈦䖧卺ᶶ㽃ᶴ羵ɶŷ羶䉴ፇ䉷仁䅷᭴
... [44951 more characters cut, run the example to see the whole response]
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
{"type":"hello","clientName":"client-0","versions":{"flowr":"2.17.16","r":"4.5.0","engine":"r-shell"}}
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
{"type":"response-file-analysis","format":"json","id":"1","results":{"parse":{"files":[{"parsed":"[1,1,1,6,7,0,\"expr\",false,\"x <- 1\"],[1,1,1,1,1,3,\"SYMBOL\",true,\"x\"],[1,1,1,1,3,7,\"expr\",false,\"x\"],[1,3,1,4,2,7,\"LEFT_ASSIGN\",true,\"<-\"],[1,6,1,6,4,5,\"NUM_CONST\",true,\"1\"],[1,6,1,6,5,7,\"expr\",false,\"1\"],[2,1,2,5,16,0,\"expr\",false,\"x + 1\"],[2,1,2,1,10,12,\"SYMBOL\",true,\"x\"],[2,1,2,1,12,16,\"expr\",false,\"x\"],[2,3,2,3,11,16,\"'+'\",true,\"+\"],[2,5,2,5,13,14,\"NUM_CONST\",true,\"1\"],[2,5,2,5,14,16,\"expr\",false,\"1\"]","filePath":"/tmp/tmp-5584-4ecZDHJx42ml-.R"}],".meta":{}},"normalize":{"ast":{"type":"RProject","files":[{"root":{"type":"RExpressionList","children":[{"type":"RBinaryOp","location":[1,3,1,4],"lhs":{"type":"RSymbol","location":[1,1,1,1],"content":"x","lexeme":"x","info":{"fullRange":[1,1,1,1],"adToks":[],"id":0,"parent":2,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-5584-4ecZDHJx42ml-.R"}},"rhs":{"location":[1,6,1,6],"lexeme":"1","info":{"fullRange":[1,6,1,6],"adToks":[],"id":1,"parent":2,"role":"bin-r","index":1,"nest":0,"file":"/tmp/tmp-5584-4ecZDHJx42ml-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,1,1,6],"adToks":[],"id":2,"parent":6,"nest":0,"file":"/tmp/tmp-5584-4ecZDHJx42ml-.R","index":0,"role":"el-c"}},{"type":"RBinaryOp","location":[2,3,2,3],"lhs":{"type":"RSymbol","location":[2,1,2,1],"content":"x","lexeme":"x","info":{"fullRange":[2,1,2,1],"adToks":[],"id":3,"parent":5,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-5584-4ecZDHJx42ml-.R"}},"rhs":{"location":[2,5,2,5],"lexeme":"1","info":{"fullRange":[2,5,2,5],"adToks":[],"id":4,"parent":5,"role":"bin-r","index":1,"nest":0,"file":"/tmp/tmp-5584-4ecZDHJx42ml-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"operator":"+","lexeme":"+","info":{"fullRange":[2,1,2,5],"adToks":[],"id":5,"parent":6,"nest":0,"file":"/tmp/tmp-5584-4ecZDHJx42ml-.R","index":1,"role":"el-c"}}],"info":{"adToks":[],"id":6,"nest":0,"file":"/tmp/tmp-5584-4ecZDHJx42ml-.R","role":"root","index":0}},"filePath":"/tmp/tmp-5584-4ecZDHJx42ml-.R"}],"info":{"id":7}},".meta":{}},"dataflow":{"unknownReferences":[],"in":[{"nodeId":2,"name":"<-","type":2},{"nodeId":5,"name":"+","type":2}],"out":[{"nodeId":0,"name":"x","type":4,"definedAt":2,"value":[1]}],"environment":{"level":0,"current":{"id":1207,"parent":"<BuiltInEnvironment>","memory":[["x",[{"nodeId":0,"name":"x","type":4,"definedAt":2,"value":[1]}]],["#sink:output",[{"nodeId":5,"name":"#sink:output","type":4,"definedAt":5,"cds":[]}]]],"globalEnv":true}},"graph":{"rootVertices":[1,0,2,3,4,5],"vertexInformation":[[1,{"tag":"value","id":1}],[0,{"tag":"vdef","id":0,"source":[1]}],[2,{"tag":"fcall","id":2,"name":"<-","onlyBuiltin":true,"args":[{"nodeId":0,"type":32},{"nodeId":1,"type":32}],"origin":["builtin:assign"]}],[3,{"tag":"use","id":3}],[4,{"tag":"value","id":4}],[5,{"tag":"fcall","id":5,"name":"+","onlyBuiltin":true,"args":[{"nodeId":3,"type":32},{"nodeId":4,"type":32}],"origin":["builtin:d"]}]],"edgeInformation":[[2,[[1,{"types":65}],[0,{"types":72}],["built-in:<-",{"types":5}],[3,{"types":4096}]]],[1,[[0,{"types":4096}]]],[0,[[2,{"types":4098}],[1,{"types":2}]]],[5,[[3,{"types":65}],[4,{"types":65}],["built-in:+",{"types":5}]]],[3,[[0,{"types":1}],[4,{"types":4096}]]],[4,[[5,{"types":4096}]]]],"_unknownSideEffects":[],"_ambientAccess":[[5,{"reads":["#options","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}]]},"entryPoint":2,"cfgEntry":1,"exitPoints":[{"type":0,"nodeId":5}],"hooks":[],".meta":{}}}}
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
{"type":"response-slice","id":"2","results":{"slice":{"timesHitThreshold":0,"result":[3,0,2,1],"slicedFor":[3,3],"freeNames":[],".meta":{}},"reconstruct":{"code":"x <- 1\nx","files":[{"path":"/tmp/tmp-5584-4ecZDHJx42ml-.R","code":"x <- 1\nx"}],"linesWithAutoSelected":0,".meta":{}}}}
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
{"type":"hello","clientName":"client-0","versions":{"flowr":"2.17.16","r":"4.5.0","engine":"r-shell"}}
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

You are running flowR v2.17.16 (use :version for details). Check for newer releases and per-install upgrade steps (Docker, npm, source) at:
  https://github.com/flowr-analysis/flowr/releases
```

</details>
				
```json
{"type":"response-repl-execution","id":"1","result":"\nIf enabled ('--r-session-access' and if using the 'r-shell' engine), you can just enter R expressions which get evaluated right away:\nR> 1 + 1\n[1] 2\n\nBesides that, you can use the following commands. The scripts can accept further arguments. In general, those ending with [*] may be called with and without the star. \nThere are the following basic commands:\n  :controlflow[*]     Get mermaid code for the control-flow graph of R code (star: Returns the URL to mermaid.live) (aliases: :cfg, :cf)\n     variants: :controlflowbb[*] (:cfgb, :cfb)\n  :dataflow[*]        Get mermaid code for the dataflow graph (star: Returns the URL to mermaid.live) (aliases: :d, :df)\n     variants: :dataflowascii (:df!), :dataflowsilent (:d#, :df#), :dataflowsimple[*] (:ds, :dfs)\n  :execute            Execute the given code as R code. This requires the `--r-session-access` flag to be set and requires the r-shell engine. (aliases: :e, :r)\n  :help               Show help information (aliases: :h, :?)\n  :normalize[*]       Get mermaid code for the normalized AST of R code (star: Returns the URL to mermaid.live) (alias: :n)\n     variants: :normalize# (:n#)\n  :parse              Prints ASCII Art of the parsed, unmodified AST (alias: :p)\n  :query[*]           Query the given R code (use 'help' for more information) (star: Similar to query, but returns the output in json format.)\n  :quit               End the repl (aliases: :q, :exit)\n  :signature          Inspect and extend the signature database: `query` (identical to :query @signature), `info <name>` for where a function comes from (identical to :query @function-info), `add <path>` to mount another database/source, `download` to fetch the full-history database. (alias: :sig)\n  :version            Prints the version of flowR as well as the current version of R\n\nFurthermore, you can directly call the following scripts which accept arguments. If you are unsure, try to add --help after the command.\n  :benchmark          Benchmark the static backwards slicer\n  :slicer             Static backwards executable slicer for R\n  :summarizer         Summarize the results of the benchmark\n\nYou can combine commands by separating them with a semicolon ;.\n\nCommands that accept a file path support two path prefixes:\n  file://<path>   run the command once on the given file or folder\n  watch://<path>  re-run the command whenever the file (or any file in the folder) changes\n                     Press Ctrl+C or enter any other command to leave watch mode.\n\nYou are running flowR v2.17.16 (use :version for details). Check for newer releases and per-install upgrade steps (Docker, npm, source) at:\n  https://github.com/flowr-analysis/flowr/releases\n","stream":"stdout"}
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
{"type":"hello","clientName":"client-0","versions":{"flowr":"2.17.16","r":"4.5.0","engine":"r-shell"}}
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
{"type":"response-file-analysis","format":"json","id":"1","results":{"parse":{"files":[{"parsed":"[1,1,1,15,10,0,\"expr\",false,\"library(ggplot)\"],[1,1,1,7,1,3,\"SYMBOL_FUNCTION_CALL\",true,\"library\"],[1,1,1,7,3,10,\"expr\",false,\"library\"],[1,8,1,8,2,10,\"'('\",true,\"(\"],[1,9,1,14,4,6,\"SYMBOL\",true,\"ggplot\"],[1,9,1,14,6,10,\"expr\",false,\"ggplot\"],[1,15,1,15,5,10,\"')'\",true,\")\"],[2,1,2,14,23,0,\"expr\",false,\"library(dplyr)\"],[2,1,2,7,14,16,\"SYMBOL_FUNCTION_CALL\",true,\"library\"],[2,1,2,7,16,23,\"expr\",false,\"library\"],[2,8,2,8,15,23,\"'('\",true,\"(\"],[2,9,2,13,17,19,\"SYMBOL\",true,\"dplyr\"],[2,9,2,13,19,23,\"expr\",false,\"dplyr\"],[2,14,2,14,18,23,\"')'\",true,\")\"],[3,1,3,14,36,0,\"expr\",false,\"library(readr)\"],[3,1,3,7,27,29,\"SYMBOL_FUNCTION_CALL\",true,\"library\"],[3,1,3,7,29,36,\"expr\",false,\"library\"],[3,8,3,8,28,36,\"'('\",true,\"(\"],[3,9,3,13,30,32,\"SYMBOL\",true,\"readr\"],[3,9,3,13,32,36,\"expr\",false,\"readr\"],[3,14,3,14,31,36,\"')'\",true,\")\"],[5,1,5,25,42,-59,\"COMMENT\",true,\"# read data with read_csv\"],[6,1,6,28,59,0,\"expr\",false,\"data <- read_csv('data.csv')\"],[6,1,6,4,45,47,\"SYMBOL\",true,\"data\"],[6,1,6,4,47,59,\"expr\",false,\"data\"],[6,6,6,7,46,59,\"LEFT_ASSIGN\",true,\"<-\"],[6,9,6,28,57,59,\"expr\",false,\"read_csv('data.csv')\"],[6,9,6,16,48,50,\"SYMBOL_FUNCTION_CALL\",true,\"read_csv\"],[6,9,6,16,50,57,\"expr\",false,\"read_csv\"],[6,17,6,17,49,57,\"'('\",true,\"(\"],[6,18,6,27,51,53,\"STR_CONST\",true,\"'data.csv'\"],[6,18,6,27,53,57,\"expr\",false,\"'data.csv'\"],[6,28,6,28,52,57,\"')'\",true,\")\"],[7,1,7,30,76,0,\"expr\",false,\"data2 <- read_csv('data2.csv')\"],[7,1,7,5,62,64,\"SYMBOL\",true,\"data2\"],[7,1,7,5,64,76,\"expr\",false,\"data2\"],[7,7,7,8,63,76,\"LEFT_ASSIGN\",true,\"<-\"],[7,10,7,30,74,76,\"expr\",false,\"read_csv('data2.csv')\"],[7,10,7,17,65,67,\"SYMBOL_FUNCTION_CALL\",true,\"read_csv\"],[7,10,7,17,67,74,\"expr\",false,\"read_csv\"],[7,18,7,18,66,74,\"'('\",true,\"(\"],[7,19,7,29,68,70,\"STR_CONST\",true,\"'data2.csv'\"],[7,19,7,29,70,74,\"expr\",false,\"'data2.csv'\"],[7,30,7,30,69,74,\"')'\",true,\")\"],[9,1,9,17,98,0,\"expr\",false,\"m <- mean(data$x)\"],[9,1,9,1,81,83,\"SYMBOL\",true,\"m\"],[9,1,9,1,83,98,\"expr\",false,\"m\"],[9,3,9,4,82,98,\"LEFT_ASSIGN\",true,\"<-\"],[9,6,9,17,96,98,\"expr\",false,\"mean(data$x)\"],[9,6,9,9,84,86,\"SYMBOL_FUNCTION_CALL\",true,\"mean\"],[9,6,9,9,86,96,\"expr\",false,\"mean\"],[9,10,9,10,85,96,\"'('\",true,\"(\"],[9,11,9,16,91,96,\"expr\",false,\"data$x\"],[9,11,9,14,87,89,\"SYMBOL\",true,\"data\"],[9,11,9,14,89,91,\"expr\",false,\"data\"],[9,15,9,15,88,91,\"'$'\",true,\"$\"],[9,16,9,16,90,91,\"SYMBOL\",true,\"x\"],[9,17,9,17,92,96,\"')'\",true,\")\"],[10,1,10,8,110,0,\"expr\",false,\"print(m)\"],[10,1,10,5,101,103,\"SYMBOL_FUNCTION_CALL\",true,\"print\"],[10,1,10,5,103,110,\"expr\",false,\"print\"],[10,6,10,6,102,110,\"'('\",true,\"(\"],[10,7,10,7,104,106,\"SYMBOL\",true,\"m\"],[10,7,10,7,106,110,\"expr\",false,\"m\"],[10,8,10,8,105,110,\"')'\",true,\")\"],[12,1,14,20,158,0,\"expr\",false,\"data %>%\\n\\tggplot(aes(x = x, y = y)) +\\n\\tgeom_point()\"],[12,1,13,33,149,158,\"expr\",false,\"data %>%\\n\\tggplot(aes(x = x, y = y))\"],[12,1,12,4,116,118,\"SYMBOL\",true,\"data\"],[12,1,12,4,118,149,\"expr\",false,\"data\"],[12,6,12,8,117,149,\"SPECIAL\",true,\"%>%\"],[13,9,13,33,147,149,\"expr\",false,\"ggplot(aes(x = x, y = y))\"],[13,9,13,14,120,122,\"SYMBOL_FUNCTION_CALL\",true,\"ggplot\"],[13,9,13,14,122,147,\"expr\",false,\"ggplot\"],[13,15,13,15,121,147,\"'('\",true,\"(\"],[13,16,13,32,142,147,\"expr\",false,\"aes(x = x, y = y)\"],[13,16,13,18,123,125,\"SYMBOL_FUNCTION_CALL\",true,\"aes\"],[13,16,13,18,125,142,\"expr\",false,\"aes\"],[13,19,13,19,124,142,\"'('\",true,\"(\"],[13,20,13,20,126,142,\"SYMBOL_SUB\",true,\"x\"],[13,22,13,22,127,142,\"EQ_SUB\",true,\"=\"],[13,24,13,24,128,130,\"SYMBOL\",true,\"x\"],[13,24,13,24,130,142,\"expr\",false,\"x\"],[13,25,13,25,129,142,\"','\",true,\",\"],[13,27,13,27,134,142,\"SYMBOL_SUB\",true,\"y\"],[13,29,13,29,135,142,\"EQ_SUB\",true,\"=\"],[13,31,13,31,136,138,\"SYMBOL\",true,\"y\"],[13,31,13,31,138,142,\"expr\",false,\"y\"],[13,32,13,32,137,142,\"')'\",true,\")\"],[13,33,13,33,143,147,\"')'\",true,\")\"],[13,35,13,35,148,158,\"'+'\",true,\"+\"],[14,9,14,20,156,158,\"expr\",false,\"geom_point()\"],[14,9,14,18,151,153,\"SYMBOL_FUNCTION_CALL\",true,\"geom_point\"],[14,9,14,18,153,156,\"expr\",false,\"geom_point\"],[14,19,14,19,152,156,\"'('\",true,\"(\"],[14,20,14,20,154,156,\"')'\",true,\")\"],[16,1,16,22,184,0,\"expr\",false,\"plot(data2$x, data2$y)\"],[16,1,16,4,163,165,\"SYMBOL_FUNCTION_CALL\",true,\"plot\"],[16,1,16,4,165,184,\"expr\",false,\"plot\"],[16,5,16,5,164,184,\"'('\",true,\"(\"],[16,6,16,12,170,184,\"expr\",false,\"data2$x\"],[16,6,16,10,166,168,\"SYMBOL\",true,\"data2\"],[16,6,16,10,168,170,\"expr\",false,\"data2\"],[16,11,16,11,167,170,\"'$'\",true,\"$\"],[16,12,16,12,169,170,\"SYMBOL\",true,\"x\"],[16,13,16,13,171,184,\"','\",true,\",\"],[16,15,16,21,179,184,\"expr\",false,\"data2$y\"],[16,15,16,19,175,177,\"SYMBOL\",true,\"data2\"],[16,15,16,19,177,179,\"expr\",false,\"data2\"],[16,20,16,20,176,179,\"'$'\",true,\"$\"],[16,21,16,21,178,179,\"SYMBOL\",true,\"y\"],[16,22,16,22,180,184,\"')'\",true,\")\"],[17,1,17,24,209,0,\"expr\",false,\"points(data2$x, data2$y)\"],[17,1,17,6,188,190,\"SYMBOL_FUNCTION_CALL\",true,\"points\"],[17,1,17,6,190,209,\"expr\",false,\"points\"],[17,7,17,7,189,209,\"'('\",true,\"(\"],[17,8,17,14,195,209,\"expr\",false,\"data2$x\"],[17,8,17,12,191,193,\"SYMBOL\",true,\"data2\"],[17,8,17,12,193,195,\"expr\",false,\"data2\"],[17,13,17,13,192,195,\"'$'\",true,\"$\"],[17,14,17,14,194,195,\"SYMBOL\",true,\"x\"],[17,15,17,15,196,209,\"','\",true,\",\"],[17,17,17,23,204,209,\"expr\",false,\"data2$y\"],[17,17,17,21,200,202,\"SYMBOL\",true,\"data2\"],[17,17,17,21,202,204,\"expr\",false,\"data2\"],[17,22,17,22,201,204,\"'$'\",true,\"$\"],[17,23,17,23,203,204,\"SYMBOL\",true,\"y\"],[17,24,17,24,205,209,\"')'\",true,\")\"],[19,1,19,20,235,0,\"expr\",false,\"print(mean(data2$k))\"],[19,1,19,5,215,217,\"SYMBOL_FUNCTION_CALL\",true,\"print\"],[19,1,19,5,217,235,\"expr\",false,\"print\"],[19,6,19,6,216,235,\"'('\",true,\"(\"],[19,7,19,19,230,235,\"expr\",false,\"mean(data2$k)\"],[19,7,19,10,218,220,\"SYMBOL_FUNCTION_CALL\",true,\"mean\"],[19,7,19,10,220,230,\"expr\",false,\"mean\"],[19,11,19,11,219,230,\"'('\",true,\"(\"],[19,12,19,18,225,230,\"expr\",false,\"data2$k\"],[19,12,19,16,221,223,\"SYMBOL\",true,\"data2\"],[19,12,19,16,223,225,\"expr\",false,\"data2\"],[19,17,19,17,222,225,\"'$'\",true,\"$\"],[19,18,19,18,224,225,\"SYMBOL\",true,\"k\"],[19,19,19,19,226,230,\"')'\",true,\")\"],[19,20,19,20,231,235,\"')'\",true,\")\"]","filePath":"/tmp/tmp-5584-U3eOhgqec1Kp-.R"}],".meta":{}},"normalize":{"ast":{"type":"RProject","files":[{"root":{"type":"RExpressionList","children":[{"type":"RFunctionCall","named":true,"location":[1,1,1,7],"lexeme":"library","functionName":{"type":"RSymbol","location":[1,1,1,7],"content":"library","lexeme":"library","info":{"fullRange":[1,1,1,15],"adToks":[],"id":0,"parent":3,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-5584-U3eOhgqec1Kp-.R"}},"arguments":[{"type":"RArgument","location":[1,9,1,14],"lexeme":"ggplot","value":{"type":"RSymbol","location":[1,9,1,14],"content":"ggplot","lexeme":"ggplot","info":{"fullRange":[1,9,1,14],"adToks":[],"id":1,"parent":2,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-5584-U3eOhgqec1Kp-.R"}},"info":{"fullRange":[1,9,1,14],"adToks":[],"id":2,"parent":3,"nest":0,"file":"/tmp/tmp-5584-U3eOhgqec1Kp-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[1,1,1,15],"adToks":[],"id":3,"parent":90,"nest":0,"file":"/tmp/tmp-5584-U3eOhgqec1Kp-.R","index":0,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[2,1,2,7],"lexeme":"library","functionName":{"type":"RSymbol","location":[2,1,2,7],"content":"library","lexeme":"library","info":{"fullRange":[2,1,2,14],"adToks":[],"id":4,"parent":7,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-5584-U3eOhgqec1Kp-.R"}},"arguments":[{"type":"RArgument","location":[2,9,2,13],"lexeme":"dplyr","value":{"type":"RSymbol","location":[2,9,2,13],"content":"dplyr","lexeme":"dplyr","info":{"fullRange":[2,9,2,13],"adToks":[],"id":5,"parent":6,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-5584-U3eOhgqec1Kp-.R"}},"info":{"fullRange":[2,9,2,13],"adToks":[],"id":6,"parent":7,"nest":0,"file":"/tmp/tmp-5584-U3eOhgqec1Kp-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[2,1,2,14],"adToks":[],"id":7,"parent":90,"nest":0,"file":"/tmp/tmp-5584-U3eOhgqec1Kp-.R","index":1,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[3,1,3,7],"lexeme":"library","functionName":{"type":"RSymbol","location":[3,1,3,7],"content":"library","lexeme":"library","info":{"fullRange":[3,1,3,14],"adToks":[],"id":8,"parent":11,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-5584-U3eOhgqec1Kp-.R"}},"arguments":[{"type":"RArgument","location":[3,9,3,13],"lexeme":"readr","value":{"type":"RSymbol","location":[3,9,3,13],"content":"readr","lexeme":"readr","info":{"fullRange":[3,9,3,13],"adToks":[],"id":9,"parent":10,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-5584-U3eOhgqec1Kp-.R"}},"info":{"fullRange":[3,9,3,13],"adToks":[],"id":10,"parent":11,"nest":0,"file":"/tmp/tmp-5584-U3eOhgqec1Kp-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[3,1,3,14],"adToks":[],"id":11,"parent":90,"nest":0,"file":"/tmp/tmp-5584-U3eOhgqec1Kp-.R","index":2,"role":"el-c"}},{"type":"RBinaryOp","location":[6,6,6,7],"lhs":{"type":"RSymbol","location":[6,1,6,4],"content":"data","lexeme":"data","info":{"fullRange":[6,1,6,4],"adToks":[],"id":12,"parent":17,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-5584-U3eOhgqec1Kp-.R"}},"rhs":{"type":"RFunctionCall","named":true,"location":[6,9,6,16],"lexeme":"read_csv","functionName":{"type":"RSymbol","location":[6,9,6,16],"content":"read_csv","lexeme":"read_csv","info":{"fullRange":[6,9,6,28],"adToks":[],"id":13,"parent":16,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-5584-U3eOhgqec1Kp-.R"}},"arguments":[{"type":"RArgument","location":[6,18,6,27],"lexeme":"'data.csv'","value":{"type":"RString","location":[6,18,6,27],"content":{"str":"data.csv","quotes":"'"},"lexeme":"'data.csv'","info":{"fullRange":[6,18,6,27],"adToks":[],"id":14,"parent":15,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-5584-U3eOhgqec1Kp-.R"}},"info":{"fullRange":[6,18,6,27],"adToks":[],"id":15,"parent":16,"nest":0,"file":"/tmp/tmp-5584-U3eOhgqec1Kp-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[6,9,6,28],"adToks":[],"id":16,"parent":17,"nest":0,"file":"/tmp/tmp-5584-U3eOhgqec1Kp-.R","index":1,"role":"bin-r"}},"operator":"<-","lexeme":"<-","info":{"fullRange":[6,1,6,28],"adToks":[{"type":"RComment","location":[5,1,5,25],"lexeme":"# read data with read_csv","info":{"fullRange":[6,1,6,28],"adToks":[]}}],"id":17,"parent":90,"nest":0,"file":"/tmp/tmp-5584-U3eOhgqec1Kp-.R","index":3,"role":"el-c"}},{"type":"RBinaryOp","location":[7,7,7,8],"lhs":{"type":"RSymbol","location":[7,1,7,5],"content":"data2","lexeme":"data2","info":{"fullRange":[7,1,7,5],"adToks":[],"id":18,"parent":23,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-5584-U3eOhgqec1Kp-.R"}},"rhs":{"type":"RFunctionCall","named":true,"location":[7,10,7,17],"lexeme":"read_csv","functionName":{"type":"RSymbol","location":[7,10,7,17],"content":"read_csv","lexeme":"read_csv","info":{"fullRange":[7,10,7,30],"adToks":[],"id":19,"parent":22,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-5584-U3eOhgqec1Kp-.R"}},"arguments":[{"type":"RArgument","location":[7,19,7,29],"lexeme":"'data2.csv'","value":{"type":"RString","location":[7,19,7,29],"content":{"str":"data2.csv","quotes":"'"},"lexeme":"'data2.csv'","info":{"fullRange":[7,19,7,29],"adToks":[],"id":20,"parent":21,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-5584-U3eOhgqec1Kp-.R"}},"info":{"fullRange":[7,19,7,29],"adToks":[],"id":21,"parent":22,"nest":0,"file":"/tmp/tmp-5584-U3eOhgqec1Kp-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[7,10,7,30],"adToks":[],"id":22,"parent":23,"nest":0,"file":"/tmp/tmp-5584-U3eOhgqec1Kp-.R","index":1,"role":"bin-r"}},"operator":"<-","lexeme":"<-","info":{"fullRange":[7,1,7,30],"adToks":[],"id":23,"parent":90,"nest":0,"file":"/tmp/tmp-5584-U3eOhgqec1Kp-.R","index":4,"role":"el-c"}},{"type":"RBinaryOp","location":[9,3,9,4],"lhs":{"type":"RSymbol","location":[9,1,9,1],"content":"m","lexeme":"m","info":{"fullRange":[9,1,9,1],"adToks":[],"id":24,"parent":32,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-5584-U3eOhgqec1Kp-.R"}},"rhs":{"type":"RFunctionCall","named":true,"location":[9,6,9,9],"lexeme":"mean","functionName":{"type":"RSymbol","location":[9,6,9,9],"content":"mean","lexeme":"mean","info":{"fullRange":[9,6,9,17],"adToks":[],"id":25,"parent":31,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-5584-U3eOhgqec1Kp-.R"}},"arguments":[{"type":"RArgument","location":[9,11,9,16],"lexeme":"data$x","value":{"type":"RAccess","location":[9,15,9,15],"lexeme":"$","accessed":{"type":"RSymbol","location":[9,11,9,14],"content":"data","lexeme":"data","info":{"fullRange":[9,11,9,14],"adToks":[],"id":26,"parent":29,"role":"acc","index":0,"nest":0,"file":"/tmp/tmp-5584-U3eOhgqec1Kp-.R"}},"operator":"$","access":[{"type":"RArgument","location":[9,16,9,16],"lexeme":"x","value":{"type":"RSymbol","location":[9,16,9,16],"content":"x","lexeme":"x","info":{"fullRange":[9,16,9,16],"adToks":[],"id":27,"parent":28,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-5584-U3eOhgqec1Kp-.R"}},"info":{"fullRange":[9,16,9,16],"adToks":[],"id":28,"parent":29,"nest":0,"file":"/tmp/tmp-5584-U3eOhgqec1Kp-.R","index":1,"role":"idx-acc"}}],"info":{"fullRange":[9,11,9,16],"adToks":[],"id":29,"parent":30,"nest":0,"file":"/tmp/tmp-5584-U3eOhgqec1Kp-.R","index":0,"role":"arg-v"}},"info":{"fullRange":[9,11,9,16],"adToks":[],"id":30,"parent":31,"nest":0,"file":"/tmp/tmp-5584-U3eOhgqec1Kp-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[9,6,9,17],"adToks":[],"id":31,"parent":32,"nest":0,"file":"/tmp/tmp-5584-U3eOhgqec1Kp-.R","index":1,"role":"bin-r"}},"operator":"<-","lexeme":"<-","info":{"fullRange":[9,1,9,17],"adToks":[],"id":32,"parent":90,"nest":0,"file":"/tmp/tmp-5584-U3eOhgqec1Kp-.R","index":5,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[10,1,10,5],"lexeme":"print","functionName":{"type":"RSymbol","location":[10,1,10,5],"content":"print","lexeme":"print","info":{"fullRange":[10,1,10,8],"adToks":[],"id":33,"parent":36,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-5584-U3eOhgqec1Kp-.R"}},"arguments":[{"type":"RArgument","location":[10,7,10,7],"lexeme":"m","value":{"type":"RSymbol","location":[10,7,10,7],"content":"m","lexeme":"m","info":{"fullRange":[10,7,10,7],"adToks":[],"id":34,"parent":35,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-5584-U3eOhgqec1Kp-.R"}},"info":{"fullRange":[10,7,10,7],"adToks":[],"id":35,"parent":36,"nest":0,"file":"/tmp/tmp-5584-U3eOhgqec1Kp-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[10,1,10,8],"adToks":[],"id":36,"parent":90,"nest":0,"file":"/tmp/tmp-5584-U3eOhgqec1Kp-.R","index":6,"role":"el-c"}},{"type":"RBinaryOp","location":[13,35,13,35],"lhs":{"type":"RFunctionCall","named":true,"infixSpecial":true,"lexeme":"data %>%\n\tggplot(aes(x = x, y = y))","location":[12,6,12,8],"functionName":{"type":"RSymbol","location":[12,6,12,8],"lexeme":"%>%","content":"%>%","info":{"id":37,"parent":52,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-5584-U3eOhgqec1Kp-.R"}},"arguments":[{"type":"RArgument","location":[12,1,12,4],"value":{"type":"RSymbol","location":[12,1,12,4],"content":"data","lexeme":"data","info":{"fullRange":[12,1,12,4],"adToks":[],"id":38,"parent":39,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-5584-U3eOhgqec1Kp-.R"}},"lexeme":"data","info":{"id":39,"parent":52,"nest":0,"file":"/tmp/tmp-5584-U3eOhgqec1Kp-.R","index":1,"role":"call-arg"}},{"type":"RArgument","location":[13,9,13,14],"value":{"type":"RFunctionCall","named":true,"location":[13,9,13,14],"lexeme":"ggplot","functionName":{"type":"RSymbol","location":[13,9,13,14],"content":"ggplot","lexeme":"ggplot","info":{"fullRange":[13,9,13,33],"adToks":[],"id":40,"parent":50,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-5584-U3eOhgqec1Kp-.R"}},"arguments":[{"type":"RArgument","location":[13,16,13,32],"lexeme":"aes(x = x, y = y)","value":{"type":"RFunctionCall","named":true,"location":[13,16,13,18],"lexeme":"aes","functionName":{"type":"RSymbol","location":[13,16,13,18],"content":"aes","lexeme":"aes","info":{"fullRange":[13,16,13,32],"adToks":[],"id":41,"parent":48,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-5584-U3eOhgqec1Kp-.R"}},"arguments":[{"type":"RArgument","location":[13,20,13,20],"lexeme":"x","name":{"type":"RSymbol","location":[13,20,13,20],"content":"x","lexeme":"x","info":{"fullRange":[13,20,13,20],"adToks":[],"id":42,"parent":44,"role":"arg-n","index":0,"nest":0,"file":"/tmp/tmp-5584-U3eOhgqec1Kp-.R"}},"value":{"type":"RSymbol","location":[13,24,13,24],"content":"x","lexeme":"x","info":{"fullRange":[13,24,13,24],"adToks":[],"id":43,"parent":44,"role":"arg-v","index":1,"nest":0,"file":"/tmp/tmp-5584-U3eOhgqec1Kp-.R"}},"info":{"fullRange":[13,20,13,20],"adToks":[],"id":44,"parent":48,"nest":0,"file":"/tmp/tmp-5584-U3eOhgqec1Kp-.R","index":1,"role":"call-arg"}},{"type":"RArgument","location":[13,27,13,27],"lexeme":"y","name":{"type":"RSymbol","location":[13,27,13,27],"content":"y","lexeme":"y","info":{"fullRange":[13,27,13,27],"adToks":[],"id":45,"parent":47,"role":"arg-n","index":0,"nest":0,"file":"/tmp/tmp-5584-U3eOhgqec1Kp-.R"}},"value":{"type":"RSymbol","location":[13,31,13,31],"content":"y","lexeme":"y","info":{"fullRange":[13,31,13,31],"adToks":[],"id":46,"parent":47,"role":"arg-v","index":1,"nest":0,"file":"/tmp/tmp-5584-U3eOhgqec1Kp-.R"}},"info":{"fullRange":[13,27,13,27],"adToks":[],"id":47,"parent":48,"nest":0,"file":"/tmp/tmp-5584-U3eOhgqec1Kp-.R","index":2,"role":"call-arg"}}],"info":{"fullRange":[13,16,13,32],"adToks":[],"id":48,"parent":49,"nest":0,"file":"/tmp/tmp-5584-U3eOhgqec1Kp-.R","index":0,"role":"arg-v"}},"info":{"fullRange":[13,16,13,32],"adToks":[],"id":49,"parent":50,"nest":0,"file":"/tmp/tmp-5584-U3eOhgqec1Kp-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[13,9,13,33],"adToks":[],"id":50,"parent":51,"nest":0,"file":"/tmp/tmp-5584-U3eOhgqec1Kp-.R","index":0,"role":"arg-v"}},"lexeme":"ggplot","info":{"id":51,"parent":52,"nest":0,"file":"/tmp/tmp-5584-U3eOhgqec1Kp-.R","index":2,"role":"call-arg"}}],"info":{"adToks":[],"id":52,"parent":55,"nest":0,"file":"/tmp/tmp-5584-U3eOhgqec1Kp-.R","role":"bin-l"}},"rhs":{"type":"RFunctionCall","named":true,"location":[14,9,14,18],"lexeme":"geom_point","functionName":{"type":"RSymbol","location":[14,9,14,18],"content":"geom_point","lexeme":"geom_point","info":{"fullRange":[14,9,14,20],"adToks":[],"id":53,"parent":54,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-5584-U3eOhgqec1Kp-.R"}},"arguments":[],"info":{"fullRange":[14,9,14,20],"adToks":[],"id":54,"parent":55,"nest":0,"file":"/tmp/tmp-5584-U3eOhgqec1Kp-.R","index":1,"role":"bin-r"}},"operator":"+","lexeme":"+","info":{"fullRange":[12,1,14,20],"adToks":[],"id":55,"parent":90,"nest":0,"file":"/tmp/tmp-5584-U3eOhgqec1Kp-.R","index":7,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[16,1,16,4],"lexeme":"plot","functionName":{"type":"RSymbol","location":[16,1,16,4],"content":"plot","lexeme":"plot","info":{"fullRange":[16,1,16,22],"adToks":[],"id":56,"parent":67,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-5584-U3eOhgqec1Kp-.R"}},"arguments":[{"type":"RArgument","location":[16,6,16,12],"lexeme":"data2$x","value":{"type":"RAccess","location":[16,11,16,11],"lexeme":"$","accessed":{"type":"RSymbol","location":[16,6,16,10],"content":"data2","lexeme":"data2","info":{"fullRange":[16,6,16,10],"adToks":[],"id":57,"parent":60,"role":"acc","index":0,"nest":0,"fi
... [1030451 more characters cut, run the example to see the whole response]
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
                            Only allows: 'Forced', 'NoDefault', 'Alias', 'Value', 'Shape', 'Flag', 'Resource', 'Written', 'Nse', 'Callee', 'Presence', 'Bounds', 'Atomic', 'Handle', 'Lazy', 'Injectable', 'Deparsed', 'Optional', 'Required', 'Guarded', 'Pure', 'MayPure', 'Throws', 'Invisible', 'Generic', 'Method', 'Scope', 'NonDet', 'Ambient', 'Configures', 'Ffi', 'Lang', 'Strict', 'Concurrent', 'Primitive', 'Random', 'File', 'TempFile', 'Network', 'Process', 'User', 'Interactive', 'CommandLine', 'Glob', 'Graphics', 'Console', 'Database', 'Opens', 'Closes', 'Reads', 'Writes', 'Prints', 'Narrows', 'Edits', 'Statistics', 'Transforms', 'Deprecated', 'Eval', 'Html', 'JavaScript', 'LoadsPackage', 'AttachesPackage', 'ChecksPackage', 'DetachesPackage', 'Declares', 'Frames'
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
