_<span title="an overview of flowR's interface">Generated</span> from '[wiki-interface.ts](https://github.com/flowr-analysis/flowr/tree/main/src/documentation/wiki-interface.ts "src/documentation/wiki-interface.ts")' on 2026-12-01, 08:56:21 UTC (v2.17.16, R v4.6.2), do not edit directly._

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
Query: absint (6 ms)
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
Query: linter (13 ms)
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
{"type":"hello","clientName":"client-0","versions":{"flowr":"2.17.16","r":"4.6.2","engine":"r-shell"}}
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
{"type":"response-file-analysis","format":"json","id":"1","results":{"parse":{"files":[{"parsed":"[1,1,1,6,7,0,\"expr\",false,\"x <- 1\"],[1,1,1,1,1,3,\"SYMBOL\",true,\"x\"],[1,1,1,1,3,7,\"expr\",false,\"x\"],[1,3,1,4,2,7,\"LEFT_ASSIGN\",true,\"<-\"],[1,6,1,6,4,5,\"NUM_CONST\",true,\"1\"],[1,6,1,6,5,7,\"expr\",false,\"1\"],[2,1,2,5,16,0,\"expr\",false,\"x + 1\"],[2,1,2,1,10,12,\"SYMBOL\",true,\"x\"],[2,1,2,1,12,16,\"expr\",false,\"x\"],[2,3,2,3,11,16,\"'+'\",true,\"+\"],[2,5,2,5,13,14,\"NUM_CONST\",true,\"1\"],[2,5,2,5,14,16,\"expr\",false,\"1\"]","filePath":"/tmp/tmp-3650137-P7V9dH9wrOAD-.R"}],".meta":{}},"normalize":{"ast":{"type":"RProject","files":[{"root":{"type":"RExpressionList","children":[{"type":"RBinaryOp","location":[1,3,1,4],"lhs":{"type":"RSymbol","location":[1,1,1,1],"content":"x","lexeme":"x","info":{"fullRange":[1,1,1,1],"adToks":[],"id":0,"parent":2,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-3650137-P7V9dH9wrOAD-.R"}},"rhs":{"location":[1,6,1,6],"lexeme":"1","info":{"fullRange":[1,6,1,6],"adToks":[],"id":1,"parent":2,"role":"bin-r","index":1,"nest":0,"file":"/tmp/tmp-3650137-P7V9dH9wrOAD-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,1,1,6],"adToks":[],"id":2,"parent":6,"nest":0,"file":"/tmp/tmp-3650137-P7V9dH9wrOAD-.R","index":0,"role":"el-c"}},{"type":"RBinaryOp","location":[2,3,2,3],"lhs":{"type":"RSymbol","location":[2,1,2,1],"content":"x","lexeme":"x","info":{"fullRange":[2,1,2,1],"adToks":[],"id":3,"parent":5,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-3650137-P7V9dH9wrOAD-.R"}},"rhs":{"location":[2,5,2,5],"lexeme":"1","info":{"fullRange":[2,5,2,5],"adToks":[],"id":4,"parent":5,"role":"bin-r","index":1,"nest":0,"file":"/tmp/tmp-3650137-P7V9dH9wrOAD-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"operator":"+","lexeme":"+","info":{"fullRange":[2,1,2,5],"adToks":[],"id":5,"parent":6,"nest":0,"file":"/tmp/tmp-3650137-P7V9dH9wrOAD-.R","index":1,"role":"el-c"}}],"info":{"adToks":[],"id":6,"nest":0,"file":"/tmp/tmp-3650137-P7V9dH9wrOAD-.R","role":"root","index":0}},"filePath":"/tmp/tmp-3650137-P7V9dH9wrOAD-.R"}],"info":{"id":7}},".meta":{}},"dataflow":{"unknownReferences":[],"in":[{"nodeId":2,"name":"<-","type":2},{"nodeId":5,"name":"+","type":2}],"out":[{"nodeId":0,"name":"x","type":4,"definedAt":2,"value":[1]}],"environment":{"level":0,"current":{"id":25,"parent":"<BuiltInEnvironment>","memory":[["x",[{"nodeId":0,"name":"x","type":4,"definedAt":2,"value":[1]}]],["#sink:output",[{"nodeId":5,"name":"#sink:output","type":4,"definedAt":5,"cds":[]}]]],"globalEnv":true}},"graph":{"rootVertices":[1,0,2,3,4,5],"vertexInformation":[[1,{"tag":"value","id":1}],[0,{"tag":"vdef","id":0,"source":[1]}],[2,{"tag":"fcall","id":2,"name":"<-","onlyBuiltin":true,"args":[{"nodeId":0,"type":32},{"nodeId":1,"type":32}],"origin":["builtin:assign"]}],[3,{"tag":"use","id":3}],[4,{"tag":"value","id":4}],[5,{"tag":"fcall","id":5,"name":"+","onlyBuiltin":true,"args":[{"nodeId":3,"type":32},{"nodeId":4,"type":32}],"origin":["builtin:d"]}]],"edgeInformation":[[2,[[1,{"types":65}],[0,{"types":72}],["built-in:<-",{"types":5}],[3,{"types":4096}]]],[1,[[0,{"types":4096}]]],[0,[[2,{"types":4098}],[1,{"types":2}]]],[5,[[3,{"types":65}],[4,{"types":65}],["built-in:+",{"types":5}]]],[3,[[0,{"types":1}],[4,{"types":4096}]]],[4,[[5,{"types":4096}]]]],"_unknownSideEffects":[],"_ambientAccess":[[5,{"reads":["#options","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}]]},"entryPoint":2,"cfgEntry":1,"exitPoints":[{"type":0,"nodeId":5}],"hooks":[],".meta":{}}}}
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
{"type":"hello","clientName":"client-0","versions":{"flowr":"2.17.16","r":"4.6.2","engine":"r-shell"}}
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
{"id":"1","type":"error","fatal":false,"reason":"Error while analyzing file sample.R: GuardError: unable to parse R code (see the log for more information) for request {\"request\":\"text\",\"content\":\"x <-\"}}\n Report a Bug: https://github.com/flowr-analysis/flowr/issues/new?body=%3C!%2D%2D%20Please%20describe%20your%20issue%20in%20more%20detail%20below!%20%2D%2D%3E%0A%0A%0A%3C!%2D%2D%20Automatically%20generated%20issue%20metadata%2C%20please%20do%20not%20edit%20or%20delete%20content%20below%20this%20line%20%2D%2D%3E%0A%2D%2D%2D%0A%0AflowR%20version%3A%202.17.16%0Anode%20version%3A%20v26.13.1%0Anode%20arch%3A%20x64%0Anode%20platform%3A%20linux%0Amessage%3A%20%60unable%20to%20parse%20R%20code%20%28see%20the%20log%20for%20more%20information%29%20for%20request%20%7B%22request%22%3A%22text%22%2C%22content%22%3A%22x%20%3C%2D%22%7D%7D%60%0Astack%20trace%3A%0A%60%60%60%0A%20%20%20%20at%20guard%20%28%3C%3E%2Fsrc%2Futil%2Fassert.ts%3A125%3A9%29%0A%20%20%20%20at%20guardRetrievedOutput%20%28%3C%3E%2Fsrc%2Fr%2Dbridge%2Fretriever.ts%3A137%3A7%29%0A%20%20%20%20at%20%2Fhome%2Fostwind%2Fgit%2Fphd%2Fflowr%2Dfield%2Fflowr%2Fsrc%2Fr%2Dbridge%2Fretriever.ts%3A106%3A4%0A%20%20%20%20at%20processTicksAndRejections%20%28node%3Ainternal%2Fprocess%2Ftask_queues%3A104%3A5%29%0A%20%20%20%20at%20async%20Object.parseRequests%20%5Bas%20processor%5D%20%28%3C%3E%2Fsrc%2Fr%2Dbridge%2Fparser.ts%3A110%3A19%29%0A%20%20%20%20at%20async%20PipelineExecutor.nextStep%20%28%3C%3E%2Fsrc%2Fcore%2Fpipeline%2Dexecutor.ts%3A189%3A25%29%0A%20%20%20%20at%20async%20FlowrAnalyzerCache.stepTapeUntil%20%28%3C%3E%2Fsrc%2Fproject%2Fcache%2Fflowr%2Danalyzer%2Dcache.ts%3A124%3A4%29%0A%60%60%60%0A%0A%2D%2D%2D%0A%09"}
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
{"type":"hello","clientName":"client-0","versions":{"flowr":"2.17.16","r":"4.6.2","engine":"r-shell"}}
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
{"type":"response-file-analysis","format":"json","id":"1","cfg":{"graph":{"roots":[0,1,2,6,5,7,8,12,11,13,14,15,16,17,18,19,23,25,27,29,30,31],"vtxInfos":[[0,[2,0]],[1,[2,1]],[2,[2,2]],[6,[2,6]],[5,[2,5]],[7,[1,7]],[8,[2,8]],[12,[2,12]],[11,[2,11]],[13,[1,13]],[14,[2,14]],[15,[1,15]],[16,[2,16]],[17,[2,17]],[18,[2,18]],[19,[2,19]],[23,[2,23]],[25,[1,25]],[27,[2,27]],[29,[1,29]],[30,[2,30]],[31,[1,31]]],"bbChildren":[],"edgeInfos":[[2,[[6,{"id":15,"when":true}],[12,{"id":15,"when":false}]]],[0,[[1,0]]],[1,[[2,0]]],[7,[[8,0]]],[6,[[5,0]]],[5,[[7,0]]],[8,[[15,0]]],[15,[[17,0]]],[13,[[14,0]]],[12,[[11,0]]],[11,[[13,0]]],[14,[[15,0]]],[19,[[16,0]]],[18,[[19,0]]],[17,[[18,0]]],[25,[[27,0]]],[23,[[25,0]]],[29,[[30,0]]],[27,[[29,0]]],[30,[[16,0]]],[16,[[23,{"id":31,"when":true}],[31,{"id":31,"when":false}]]]],"mayHaveBasicBlocks":false},"entryPoints":[0],"exitPoints":[31],"returns":[],"breaks":[],"nexts":[]},"results":{"parse":{"files":[{"parsed":"[1,1,1,42,38,0,\"expr\",false,\"if(unknown > 0) { x <- 2 } else { x <- 5 }\"],[1,1,1,2,1,38,\"IF\",true,\"if\"],[1,3,1,3,2,38,\"'('\",true,\"(\"],[1,4,1,14,9,38,\"expr\",false,\"unknown > 0\"],[1,4,1,10,3,5,\"SYMBOL\",true,\"unknown\"],[1,4,1,10,5,9,\"expr\",false,\"unknown\"],[1,12,1,12,4,9,\"GT\",true,\">\"],[1,14,1,14,6,7,\"NUM_CONST\",true,\"0\"],[1,14,1,14,7,9,\"expr\",false,\"0\"],[1,15,1,15,8,38,\"')'\",true,\")\"],[1,17,1,26,22,38,\"expr\",false,\"{ x <- 2 }\"],[1,17,1,17,12,22,\"'{'\",true,\"{\"],[1,19,1,24,19,22,\"expr\",false,\"x <- 2\"],[1,19,1,19,13,15,\"SYMBOL\",true,\"x\"],[1,19,1,19,15,19,\"expr\",false,\"x\"],[1,21,1,22,14,19,\"LEFT_ASSIGN\",true,\"<-\"],[1,24,1,24,16,17,\"NUM_CONST\",true,\"2\"],[1,24,1,24,17,19,\"expr\",false,\"2\"],[1,26,1,26,18,22,\"'}'\",true,\"}\"],[1,28,1,31,23,38,\"ELSE\",true,\"else\"],[1,33,1,42,35,38,\"expr\",false,\"{ x <- 5 }\"],[1,33,1,33,25,35,\"'{'\",true,\"{\"],[1,35,1,40,32,35,\"expr\",false,\"x <- 5\"],[1,35,1,35,26,28,\"SYMBOL\",true,\"x\"],[1,35,1,35,28,32,\"expr\",false,\"x\"],[1,37,1,38,27,32,\"LEFT_ASSIGN\",true,\"<-\"],[1,40,1,40,29,30,\"NUM_CONST\",true,\"5\"],[1,40,1,40,30,32,\"expr\",false,\"5\"],[1,42,1,42,31,35,\"'}'\",true,\"}\"],[2,1,2,36,84,0,\"expr\",false,\"for(i in 1:x) { print(x); print(i) }\"],[2,1,2,3,41,84,\"FOR\",true,\"for\"],[2,4,2,13,53,84,\"forcond\",false,\"(i in 1:x)\"],[2,4,2,4,42,53,\"'('\",true,\"(\"],[2,5,2,5,43,53,\"SYMBOL\",true,\"i\"],[2,7,2,8,44,53,\"IN\",true,\"in\"],[2,10,2,12,51,53,\"expr\",false,\"1:x\"],[2,10,2,10,45,46,\"NUM_CONST\",true,\"1\"],[2,10,2,10,46,51,\"expr\",false,\"1\"],[2,11,2,11,47,51,\"':'\",true,\":\"],[2,12,2,12,48,50,\"SYMBOL\",true,\"x\"],[2,12,2,12,50,51,\"expr\",false,\"x\"],[2,13,2,13,49,53,\"')'\",true,\")\"],[2,15,2,36,81,84,\"expr\",false,\"{ print(x); print(i) }\"],[2,15,2,15,54,81,\"'{'\",true,\"{\"],[2,17,2,24,64,81,\"expr\",false,\"print(x)\"],[2,17,2,21,55,57,\"SYMBOL_FUNCTION_CALL\",true,\"print\"],[2,17,2,21,57,64,\"expr\",false,\"print\"],[2,22,2,22,56,64,\"'('\",true,\"(\"],[2,23,2,23,58,60,\"SYMBOL\",true,\"x\"],[2,23,2,23,60,64,\"expr\",false,\"x\"],[2,24,2,24,59,64,\"')'\",true,\")\"],[2,25,2,25,65,81,\"';'\",true,\";\"],[2,27,2,34,77,81,\"expr\",false,\"print(i)\"],[2,27,2,31,68,70,\"SYMBOL_FUNCTION_CALL\",true,\"print\"],[2,27,2,31,70,77,\"expr\",false,\"print\"],[2,32,2,32,69,77,\"'('\",true,\"(\"],[2,33,2,33,71,73,\"SYMBOL\",true,\"i\"],[2,33,2,33,73,77,\"expr\",false,\"i\"],[2,34,2,34,72,77,\"')'\",true,\")\"],[2,36,2,36,78,81,\"'}'\",true,\"}\"]","filePath":"/tmp/tmp-3650137-Mrq2iUOdxCoz-.R"}],".meta":{}},"normalize":{"ast":{"type":"RProject","files":[{"root":{"type":"RExpressionList","children":[{"type":"RIfThenElse","condition":{"type":"RBinaryOp","location":[1,12,1,12],"lhs":{"type":"RSymbol","location":[1,4,1,10],"content":"unknown","lexeme":"unknown","info":{"fullRange":[1,4,1,10],"adToks":[],"id":0,"parent":2,"role":"bin-l","index":0,"nest":1,"file":"/tmp/tmp-3650137-Mrq2iUOdxCoz-.R"}},"rhs":{"location":[1,14,1,14],"lexeme":"0","info":{"fullRange":[1,14,1,14],"adToks":[],"id":1,"parent":2,"role":"bin-r","index":1,"nest":1,"file":"/tmp/tmp-3650137-Mrq2iUOdxCoz-.R"},"type":"RNumber","content":{"num":0,"complexNumber":false,"markedAsInt":false}},"operator":">","lexeme":">","info":{"fullRange":[1,4,1,14],"adToks":[],"id":2,"parent":15,"nest":1,"file":"/tmp/tmp-3650137-Mrq2iUOdxCoz-.R","role":"if-c"}},"then":{"type":"RExpressionList","children":[{"type":"RBinaryOp","location":[1,21,1,22],"lhs":{"type":"RSymbol","location":[1,19,1,19],"content":"x","lexeme":"x","info":{"fullRange":[1,19,1,19],"adToks":[],"id":5,"parent":7,"role":"bin-l","index":0,"nest":1,"file":"/tmp/tmp-3650137-Mrq2iUOdxCoz-.R"}},"rhs":{"location":[1,24,1,24],"lexeme":"2","info":{"fullRange":[1,24,1,24],"adToks":[],"id":6,"parent":7,"role":"bin-r","index":1,"nest":1,"file":"/tmp/tmp-3650137-Mrq2iUOdxCoz-.R"},"type":"RNumber","content":{"num":2,"complexNumber":false,"markedAsInt":false}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,19,1,24],"adToks":[],"id":7,"parent":8,"nest":1,"file":"/tmp/tmp-3650137-Mrq2iUOdxCoz-.R","index":0,"role":"el-c"}}],"grouping":[{"type":"RSymbol","location":[1,17,1,17],"content":"{","lexeme":"{","info":{"fullRange":[1,17,1,26],"adToks":[],"id":3,"parent":8,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-3650137-Mrq2iUOdxCoz-.R"}},{"type":"RSymbol","location":[1,26,1,26],"content":"}","lexeme":"}","info":{"fullRange":[1,17,1,26],"adToks":[],"id":4,"parent":8,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-3650137-Mrq2iUOdxCoz-.R"}}],"info":{"adToks":[],"id":8,"parent":15,"nest":1,"file":"/tmp/tmp-3650137-Mrq2iUOdxCoz-.R","index":1,"role":"if-then"}},"location":[1,1,1,2],"lexeme":"if","info":{"fullRange":[1,1,1,42],"adToks":[],"id":15,"parent":32,"nest":1,"file":"/tmp/tmp-3650137-Mrq2iUOdxCoz-.R","index":0,"role":"el-c"},"otherwise":{"type":"RExpressionList","children":[{"type":"RBinaryOp","location":[1,37,1,38],"lhs":{"type":"RSymbol","location":[1,35,1,35],"content":"x","lexeme":"x","info":{"fullRange":[1,35,1,35],"adToks":[],"id":11,"parent":13,"role":"bin-l","index":0,"nest":1,"file":"/tmp/tmp-3650137-Mrq2iUOdxCoz-.R"}},"rhs":{"location":[1,40,1,40],"lexeme":"5","info":{"fullRange":[1,40,1,40],"adToks":[],"id":12,"parent":13,"role":"bin-r","index":1,"nest":1,"file":"/tmp/tmp-3650137-Mrq2iUOdxCoz-.R"},"type":"RNumber","content":{"num":5,"complexNumber":false,"markedAsInt":false}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,35,1,40],"adToks":[],"id":13,"parent":14,"nest":1,"file":"/tmp/tmp-3650137-Mrq2iUOdxCoz-.R","index":0,"role":"el-c"}}],"grouping":[{"type":"RSymbol","location":[1,33,1,33],"content":"{","lexeme":"{","info":{"fullRange":[1,33,1,42],"adToks":[],"id":9,"parent":14,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-3650137-Mrq2iUOdxCoz-.R"}},{"type":"RSymbol","location":[1,42,1,42],"content":"}","lexeme":"}","info":{"fullRange":[1,33,1,42],"adToks":[],"id":10,"parent":14,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-3650137-Mrq2iUOdxCoz-.R"}}],"info":{"adToks":[],"id":14,"parent":15,"nest":1,"file":"/tmp/tmp-3650137-Mrq2iUOdxCoz-.R","index":2,"role":"if-other"}}},{"type":"RForLoop","variable":{"type":"RSymbol","location":[2,5,2,5],"content":"i","lexeme":"i","info":{"adToks":[],"id":16,"parent":31,"role":"for-var","index":0,"nest":1,"file":"/tmp/tmp-3650137-Mrq2iUOdxCoz-.R"}},"vector":{"type":"RBinaryOp","location":[2,11,2,11],"lhs":{"location":[2,10,2,10],"lexeme":"1","info":{"fullRange":[2,10,2,10],"adToks":[],"id":17,"parent":19,"role":"bin-l","index":0,"nest":1,"file":"/tmp/tmp-3650137-Mrq2iUOdxCoz-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"rhs":{"type":"RSymbol","location":[2,12,2,12],"content":"x","lexeme":"x","info":{"fullRange":[2,12,2,12],"adToks":[],"id":18,"parent":19,"role":"bin-r","index":1,"nest":1,"file":"/tmp/tmp-3650137-Mrq2iUOdxCoz-.R"}},"operator":":","lexeme":":","info":{"fullRange":[2,10,2,12],"adToks":[],"id":19,"parent":31,"nest":1,"file":"/tmp/tmp-3650137-Mrq2iUOdxCoz-.R","index":1,"role":"for-vec"}},"body":{"type":"RExpressionList","children":[{"type":"RFunctionCall","named":true,"location":[2,17,2,21],"lexeme":"print","functionName":{"type":"RSymbol","location":[2,17,2,21],"content":"print","lexeme":"print","info":{"fullRange":[2,17,2,24],"adToks":[],"id":22,"parent":25,"role":"call-name","index":0,"nest":1,"file":"/tmp/tmp-3650137-Mrq2iUOdxCoz-.R"}},"arguments":[{"type":"RArgument","location":[2,23,2,23],"lexeme":"x","value":{"type":"RSymbol","location":[2,23,2,23],"content":"x","lexeme":"x","info":{"fullRange":[2,23,2,23],"adToks":[],"id":23,"parent":24,"role":"arg-v","index":0,"nest":1,"file":"/tmp/tmp-3650137-Mrq2iUOdxCoz-.R"}},"info":{"fullRange":[2,23,2,23],"adToks":[],"id":24,"parent":25,"nest":1,"file":"/tmp/tmp-3650137-Mrq2iUOdxCoz-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[2,17,2,24],"adToks":[],"id":25,"parent":30,"nest":1,"file":"/tmp/tmp-3650137-Mrq2iUOdxCoz-.R","index":0,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[2,27,2,31],"lexeme":"print","functionName":{"type":"RSymbol","location":[2,27,2,31],"content":"print","lexeme":"print","info":{"fullRange":[2,27,2,34],"adToks":[],"id":26,"parent":29,"role":"call-name","index":0,"nest":1,"file":"/tmp/tmp-3650137-Mrq2iUOdxCoz-.R"}},"arguments":[{"type":"RArgument","location":[2,33,2,33],"lexeme":"i","value":{"type":"RSymbol","location":[2,33,2,33],"content":"i","lexeme":"i","info":{"fullRange":[2,33,2,33],"adToks":[],"id":27,"parent":28,"role":"arg-v","index":0,"nest":1,"file":"/tmp/tmp-3650137-Mrq2iUOdxCoz-.R"}},"info":{"fullRange":[2,33,2,33],"adToks":[],"id":28,"parent":29,"nest":1,"file":"/tmp/tmp-3650137-Mrq2iUOdxCoz-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[2,27,2,34],"adToks":[],"id":29,"parent":30,"nest":1,"file":"/tmp/tmp-3650137-Mrq2iUOdxCoz-.R","index":1,"role":"el-c"}}],"grouping":[{"type":"RSymbol","location":[2,15,2,15],"content":"{","lexeme":"{","info":{"fullRange":[2,15,2,36],"adToks":[],"id":20,"parent":30,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-3650137-Mrq2iUOdxCoz-.R"}},{"type":"RSymbol","location":[2,36,2,36],"content":"}","lexeme":"}","info":{"fullRange":[2,15,2,36],"adToks":[],"id":21,"parent":30,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-3650137-Mrq2iUOdxCoz-.R"}}],"info":{"adToks":[],"id":30,"parent":31,"nest":1,"file":"/tmp/tmp-3650137-Mrq2iUOdxCoz-.R","index":2,"role":"for-b"}},"lexeme":"for","info":{"fullRange":[2,1,2,36],"adToks":[],"id":31,"parent":32,"nest":1,"file":"/tmp/tmp-3650137-Mrq2iUOdxCoz-.R","index":1,"role":"el-c"},"location":[2,1,2,3]}],"info":{"adToks":[],"id":32,"nest":0,"file":"/tmp/tmp-3650137-Mrq2iUOdxCoz-.R","role":"root","index":0}},"filePath":"/tmp/tmp-3650137-Mrq2iUOdxCoz-.R"}],"info":{"id":33}},".meta":{}},"dataflow":{"unknownReferences":[],"in":[{"nodeId":15,"name":"if","type":2},{"nodeId":0,"name":"unknown","type":1024},{"nodeId":2,"name":">","type":2},{"nodeId":7,"name":"<-","cds":[{"id":15,"when":true}],"type":2},{"nodeId":13,"name":"<-","cds":[{"id":15,"when":false}],"type":2},{"nodeId":8,"name":"{","cds":[{"id":15,"when":true}],"type":2},{"nodeId":14,"name":"{","cds":[{"id":15,"when":false}],"type":2},{"nodeId":31,"name":"for","type":2},{"nodeId":19,"name":":","type":2},{"nodeId":25,"name":"print","type":2},{"nodeId":29,"name":"print","type":2}],"out":[{"nodeId":5,"name":"x","type":4,"definedAt":7,"cds":[{"id":15,"when":true}],"value":[6]},{"nodeId":11,"name":"x","type":4,"definedAt":13,"cds":[{"id":15,"when":false}],"value":[12]},{"nodeId":16,"name":"i","type":1}],"environment":{"level":0,"current":{"id":53,"parent":"<BuiltInEnvironment>","memory":[["x",[{"nodeId":5,"name":"x","type":4,"definedAt":7,"cds":[{"id":15,"when":true}],"value":[6]},{"nodeId":11,"name":"x","type":4,"definedAt":13,"cds":[{"id":15,"when":false}],"value":[12]}]],["#sink:output",[{"nodeId":15,"name":"#sink:output","type":4,"definedAt":15,"cds":[]},{"nodeId":25,"name":"#sink:output","type":4,"definedAt":25,"cds":[]},{"nodeId":29,"name":"#sink:output","type":4,"definedAt":29,"cds":[]}]],["i",[{"nodeId":16,"name":"i","type":1,"definedAt":31,"value":[19],"iterated":true}]]],"globalEnv":true}},"graph":{"rootVertices":[0,1,2,6,5,7,8,12,11,13,14,15,16,17,18,19,23,25,27,29,30,31],"vertexInformation":[[0,{"tag":"use","id":0}],[1,{"tag":"value","id":1}],[2,{"tag":"fcall","id":2,"name":">","onlyBuiltin":true,"args":[{"nodeId":0,"type":32},{"nodeId":1,"type":32}],"origin":["builtin:d"]}],[6,{"tag":"value","id":6}],[5,{"tag":"vdef","id":5,"cds":[{"id":15,"when":true}],"source":[6]}],[7,{"tag":"fcall","id":7,"name":"<-","onlyBuiltin":true,"cds":[{"id":15,"when":true}],"args":[{"nodeId":5,"type":32},{"nodeId":6,"type":32}],"origin":["builtin:assign"]}],[8,{"tag":"fcall","id":8,"name":"{","onlyBuiltin":true,"cds":[{"id":15,"when":true}],"args":[{"nodeId":7,"type":32}],"origin":["builtin:el"]}],[12,{"tag":"value","id":12}],[11,{"tag":"vdef","id":11,"cds":[{"id":15,"when":false}],"source":[12]}],[13,{"tag":"fcall","id":13,"name":"<-","onlyBuiltin":true,"cds":[{"id":15,"when":false}],"args":[{"nodeId":11,"type":32},{"nodeId":12,"type":32}],"origin":["builtin:assign"]}],[14,{"tag":"fcall","id":14,"name":"{","onlyBuiltin":true,"cds":[{"id":15,"when":false}],"args":[{"nodeId":13,"type":32}],"origin":["builtin:el"]}],[15,{"tag":"fcall","id":15,"name":"if","onlyBuiltin":true,"args":[{"nodeId":2,"type":32},{"nodeId":8,"type":32},{"nodeId":14,"type":32}],"origin":["builtin:ite"]}],[16,{"tag":"vdef","id":16,"source":[19]}],[17,{"tag":"value","id":17}],[18,{"tag":"use","id":18}],[19,{"tag":"fcall","id":19,"name":":","onlyBuiltin":true,"args":[{"nodeId":17,"type":32},{"nodeId":18,"type":32}],"origin":["builtin:d"]}],[23,{"tag":"use","id":23,"cds":[{"id":31,"when":true}]}],[25,{"tag":"fcall","id":25,"name":"print","onlyBuiltin":true,"cds":[{"id":31,"when":true}],"args":[{"nodeId":23,"type":32}],"origin":["builtin:d"]}],[27,{"tag":"use","id":27,"cds":[{"id":31,"when":true}]}],[29,{"tag":"fcall","id":29,"name":"print","onlyBuiltin":true,"cds":[{"id":31,"when":true}],"args":[{"nodeId":27,"type":32}],"origin":["builtin:d"]}],[30,{"tag":"fcall","id":30,"name":"{","onlyBuiltin":true,"cds":[{"id":31,"when":true}],"args":[{"nodeId":25,"type":32},{"nodeId":29,"type":32}],"origin":["builtin:el"]}],[31,{"tag":"fcall","id":31,"name":"for","onlyBuiltin":true,"args":[{"nodeId":16,"type":32},{"nodeId":19,"type":32},{"nodeId":30,"type":32}],"origin":["builtin:fl"]}]],"edgeInformation":[[2,[[0,{"types":65}],[1,{"types":65}],[6,{"types":8192,"cd":{"id":15,"when":true}}],[12,{"types":8192,"cd":{"id":15,"when":false}}],["built-in:>",{"types":5}]]],[0,[[1,{"types":4096}]]],[1,[[2,{"types":4096}]]],[7,[[6,{"types":65}],[5,{"types":72}],["built-in:<-",{"types":5}],[8,{"types":4096}]]],[6,[[5,{"types":4096}]]],[5,[[7,{"types":4098}],[6,{"types":2}]]],[8,[[7,{"types":72}],["built-in:{",{"types":5}],[15,{"types":4096}]]],[15,[[8,{"types":72}],[14,{"types":72}],[2,{"types":65}],["built-in:if",{"types":5}],[17,{"types":4096}]]],[13,[[12,{"types":65}],[11,{"types":72}],["built-in:<-",{"types":5}],[14,{"types":4096}]]],[12,[[11,{"types":4096}]]],[11,[[13,{"types":4098}],[12,{"types":2}]]],[14,[[13,{"types":72}],["built-in:{",{"types":5}],[15,{"types":4096}]]],[19,[[17,{"types":65}],[18,{"types":65}],[16,{"types":4096}],["built-in::",{"types":5}]]],[18,[[5,{"types":1}],[11,{"types":1}],[19,{"types":4096}]]],[17,[[18,{"types":4096}]]],[25,[[23,{"types":73}],["built-in:print",{"types":5}],[27,{"types":4096}]]],[23,[[5,{"types":1}],[11,{"types":1}],[25,{"types":4096}]]],[29,[[27,{"types":73}],["built-in:print",{"types":5}],[30,{"types":4096}]]],[27,[[16,{"types":1}],[29,{"types":4096}]]],[30,[[25,{"types":64}],[29,{"types":72}],["built-in:{",{"types":5}],[16,{"types":4096}]]],[16,[[19,{"types":2}],[23,{"types":8192,"cd":{"id":31,"when":true}}],[31,{"types":8192,"cd":{"id":31,"when":false}}]]],[31,[[16,{"types":64}],[19,{"types":65}],[30,{"types":320}],["built-in:for",{"types":5}]]]],"_unknownSideEffects":[],"_ambientAccess":[[15,{"reads":["#options","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}],[25,{"reads":["#option:digits","#option:width","#option:max.print","#option:digits.secs","#option:useFancyQuotes","#option:scipen","#option:OutDec","#option:*","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}],[29,{"reads":["#options","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}]]},"entryPoint":15,"cfgEntry":0,"exitPoints":[{"type":0,"nodeId":31}],"hooks":[],".meta":{}}}}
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
{"type":"hello","clientName":"client-0","versions":{"flowr":"2.17.16","r":"4.6.2","engine":"r-shell"}}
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
{"type":"hello","clientName":"client-0","versions":{"flowr":"2.17.16","r":"4.6.2","engine":"r-shell"}}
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
{"type":"response-file-analysis","format":"compact","id":"1","cfg":"ᯡ࡙䂼ࢀܠ墠⹰ₛ⨢灓䤦栱䀭&℡ᤨ೨‶™堥樲Wؠ㰤䠧〬檧ᅎŢ尵礻ᬅᜲ╌⋈夥峴獊嗳䧊彬⢳ʰfጡ䊐Ōlဢ䲙獑җ㘱瞠傱▊祵ᄨ咸䕍ᖳ䮦嗵㢔ᤉ㛎άᜀג䀢㰠ተ噧0䨫րٔᓺ僪ö⅞ᐭ䬱怫熆㢀⃒*呋བ༲⻱拐挗笧䉬ᙇؠᗢϧ玑ᥙℋ⹌ṧܴ眱䋴  ","results":"ᯡࠣ䄬Ԁ朥ᢠ⹰ڀ■㚑䤦檲ⲐŒ≎ĸó⻀ᬵǸ吠拀ຨ㠠禥Ꮚᐰᨀ㢦瀠‣怫₱⧠ᝪ劭᫺⨡䲂ƴŔƄ¤ȄȠ峀˙憮牲凃㮓✾㸢䉧溔㤦⫋㗈L⨠ጳ౬怪ဣࠠ吡稠䄽ຠበเβ嫹籡㉮唦㴵᱀૦ᗨˈ඲â፼仂⃎晀吮㥳䰚呕睎⽟аⱊᔁ甥⏈兕ਦᬧ䲛敔Ⲱͳ敫玱畖Դ㎿Ⲏ㔊瀍吮❔ٕ垤柺㹃㻲䒦椾†犍倅㦩嬻䛈声←厯⩔ⵖ䏁᭸崹䰸㥍憅䱩玭፿ᯄ偬ₔଠH₶\"晠ȉᘠ᛬φᥒ⚮䋈場⚱䆰¾B䧋䣁ㄴ.瀠㒌⪸區ĈEࠠؖ⡠㦝ᜤ塀⑈ঃ∉㐠ހιဴᕹ⹵⡀ᇀߒ䈉愺\"硁䠰ȣɹ㪰ያ斡溰ź╠皠૮#ಝ᭩ᶣ慠ヽ合簝䃹Í䓦氬ڣ媭㌺ชዃ䪆ౢ䄀⎂㠈ڣձ䲎䆙ጸѨ愍⣥Ᾱ地悺䨳⩐䩮ڿ坓ᵏὨ¬皬ϕ洖לף⇊冢狭⻇戮枧ʊ撎ࢼ㓀盿┣むᠥ∪㟛⨷൱̱ज़‭㌾炊娴䑡墐ഠ睄԰䁐斡䠹沈搥掋ංϡၠᒋぴ栧捺⃩ᦌ᫫奮ⷩ祡ⱊ䕩ⵊ敥⋋ⶐᩚ絮添电濸⪚ౘགྷ梠䀪ઙඓ榛⽻澘䵧拧稷朚㾏氛羊Х⭃⪹䂨ᐻ⃃⍁‾ᢤ佤୆傲急捬л᤼ዩ央◨礡⑈䖑╈料Ⓥ⤔惺爻୙怭ᎊ㜥ሤ㵃⼇䶏ដ᥌෡岯ᇆၷ侀䁇┠㼲ર恬䃅း喈浛⠹‪℉䡹࿛㡣携ଘᯤ⼯▘潛愚垕ل海漙㽜െ䂻⡡粦உ億ᢆ⃮ኄ䳜ᆆऋብ洒ᤆ㓄ႇ䄙搹怬́⍊ᕡ甩槦ᮆ攢宖掋椅柺灏䢒㒁歧䜬淕❹潚ᜦ᯹瀣佐㝍栅督廥̳湵磊偆欁጖溕擴⓶忻嫤ශ擟፰ᛡ刢哸᭗㒴៷曬ᑗケ庄࣋ᱦ泒ᄆ⣬卥䝰Җᢳ優ᙖᱴ㣎ᏤǴЭӧ潭ڑድ┘‛䊘㚶ၤ㳅₸ᘄ䀤᝖瓌ㆥೌᣫ爜ᦅࢻᩧ沪ᔄ洷ᦸ⊹樆䬯剎䀠彩ʰ৚䊾จ姐涘墷ࢄ媶匬嵧㋯឵⊰ෑલ噠П奷妺姮䆥䏬⇞㛴ׄࢭ㪱㏵甔ၗ೜㮤৕ㅔ䧍㍗䫍ᦏ䗮᳖囊ᰘ⫿⳶┘絏罴罌㏅㪅䁱塯嗩婯㗂⩼ᚴ溯Ⴊ㼻䥊⫼嗑呬㗉噭᳊盬ᯄ࣠⦭◈畔悋൓․⨂Ũ‴৹䕿⎁യ澉䕃⃉怴ਇ⭈悻−孻浤ᦳ罐ᒈ₆㙵欻儱嚬洍ḛ罂ᮟ㍑ޟ瞔䀶咖䎁⦿ƍХ性簕ⷁ罿剄㶈䁢梥栵ս全洠Ǜн䋎⊥⨻⛌ሶ䂁䒉᪴池ଠ䢒毀咁塈޲哪䒡河喠妧碜森ඤ恫ժ墤㑄ᒡ䢶ᕕẰᵏሀ⸡ А䱄ৡᎠ<᭯䇦䒵㮼⍄♣ൂƈ灵煔Ǿ倬盉Ԡ⚦Ʋ䃡㴫妰ィ䄰Ϭḋ䄊᫃Ⱘᄂ䔥悤≈᫃炌匼斩傚ᑌ⚦懀ᢡ⧆䜚ᖄ塎੔㒲犃䨰ⰠŘ琪桉婆ᾬàυ摬ઢऱ䄚䒉࠸䇴䝰洤ٞ㩩娹挔Ц咏檣羥ช㋠ⱳ█櫁Ұ燱⷏冦ᮝ䙈䌊㳦ⱴԙ㨧夐̬〫ঔs㉯拴⮣㣅⁰ଢ吰䮠ࢡᣁڒᝍ⢲╅剠㢚ޫⓘ܂绤䲐!าᕸ楞祴Ⰷ▸犢峇᭯፠㗄ǀ噡䖮⥛ӳ←䃊۳䋮ၥ殆⚪籌਱⁈漪兰叕昨Ħ乏㒊⤪债੄ᨡታٸҤ塛₰啂氲ญ㥭䫅墣ୄɸᦂ㼥ඥ⫧稔ᔝ ஋ᣓ慬b䂲ቛⅠ㈠ᔶ欪䱫䇎⛲⥜狄濇䫬Ⱶ≳燊廊ڽ㕠ᬷ¹ ⽝哊嫏瘶໌፮Ẋ䛫㺻⫎㧵瀻嚺⟊婲⮪特◨ᛅ歁梽ڑ〣ថ䐥爼ё䅱⑂噘拝੅䀇▇儺おℛ☁౾ֆ怋ᱣ⯍㓕㆗䘂䠥竽⤠統䂦刉䛌宵⭈嵨Ŷ晵f橄ᛶ淴漋揳䓄৶病⡰㾊嬰匊˅ᴭ匋橋£㪱㵸㡖征檪歽ㇹ嵁嵥᪲剉⡐㕬hㄧ㌂械❬ᖴ䫫ᒮDᶔ㵳益睉乨憬≠ᕐъ᧞〉᪥睨ᔆ哌ʢ段ɺ㘎┪ポਜ਼ℵᅪᑎⱉ⇥⻥屹䎐㓋䓕⡯㱕͕ᓨⵏ勦⡣Պ昌姪筻䪒埻罺㙞棍Ȍ渙峽Υ循ી䟭⟕箚᜚䧮㚣⭩ⱐጵ寺囎㮍⫐ᶒ瑺每㻯⺽ύ崿Ίǃ笢ᤕ䥹瑦夾䛧₠㣺緰வ䧅䜠絔徆㒑矬䪠⧎ᡒץ咋碜寛㋶㕾ထ瞄ᆱ᫳ㅜᶲ㸆巅㬜竖䓰瑩崴ễ满᧿ጫ垊Ꮩ❷㝯哿厎屽秵ᩫ⨴⎦㌡柏曏✔␽瑞妆㻷歳俲䃿尛ㆶ✌涮᳽䊵紌㈤ྃồ㑒ͼ〪ൠ᭬⃷ൡ宽熺澣䵧╨㟦⛑଍ᤵ̝㕩为℠嵻狻毇幷䚀姨愭ᛢ㕒伅冮ⷺ幨捞柫㚈ؼ搭ܓ侑泽䈞ᨓ棙ⶒ㈶搯欕⅏宄⼲慽䨟ὥՔಮ叆䶗儒獭ǳ㓉䈈漝ᱛቖ⁆べ枬晌慗⳪㒕䯼ෘܵ槚珏ἆ䗐㳡栍⋪䵣疎淚櫵ⵔ渁㘆䴂༞疽枀璣残ⓤ㳫ᓞ㒉㣨ᦘ僒恖ᇶ瓃妓␌屷͖൦㆚ڪ垏╓澝䱕尌Ἆ⦋㭣緱件俚犽唿啭䮻曹⤥⥑⏫㽖殃㝱⾏䅮沾⿜ጅ⻧⶛䟇㼏រ䙹ⶶ漗硑低ㇴ洋恘䁹刖㎖伆淿᧰䰣䄍ؘ崷废孙猷匑㭘帾૦ḉ勘稢尛ᬜു粗⒔睬癗捵䵆楞尛ᣇ⪔睜㬜അ㝛㾼姿㘧瘸珠㭎ペރ琾ᐗ῁罝Ǣ紷䟇௙㲷ᵎ⿒祚घ噔络క㴅刉㞪怛穫坕㿎疉竉ᇌ䷷瞻孾㸞緗廝䔣㐞㚠J⣻䛸狕䒣൘敮乫灻∹㛿ڈ㓻㔙政漐ఇغ䍨癗璭᧺ᛲ䛮ኯ෻棾瘩犛ኘ淭皴甃ᄙ㻵漀琳ᦙ柯㩂焽⟚绲㺒㖥ⱙᓸ纸珏㬘嗷䇕烷ᘤ仪ᬘ熭㦹㯱ᩖ㝀砚⡐㺿㓯घ䭻ṋ獏㈥ˣ٬ว㢹㟦ǲ㒧ᔘ瑛享瓟㉺俶㩼ཫ⊸◢纪畟§ᡑ弆ो☤燶缗痋⇘忸渻啗⭺ⷫ繽ば緛⹱湪ઠ嚚⋯ľ犳∤緹ܘ㕠爤໽懁狅㢛仿ŷ㇃ಛࡁ盜埪Ფ䉕Ṯ㜢㕛᷺ƌ൏⸛歡幜璇ছ呎儧痐䠡⯥愮๧ᨘ㟨⇭睨殙䏼ℵ⑇㒤䧸ᅉ獯դ桙ℾ㔿൤婐⺺඿Ꭷ㓥䄱㝠䲻్ㆻ疀伙࿲憍ൊ㳙૯䆮৽ὧ汘噂ऐ呙㱑繞ঝᾤ㽠ᄿ爨䥥♔ہ吟㜀DT䄠篪㹩Ȱૈ瑥᧶ᆈൻɧ㑀慉੨囧⿬⇘ౣ⒛ᥨ䆗㑈抙䧾ↅྛ೦≟ᨰ予䌦婄憥疀媥䥙ㅐ燐屚义庻僘烙㩆燨䮏ࣤ৳庶ㆰ澚士焤䬤焛晕∔໸朦ᅕ㙺࿈坚⥓㇄䢴嬚⹐℻౫♙汇其௄䳛婐熌佘佥噕⸪瞄惧げ竷号୉Ῠ湭㎘䗙罳燏㟤巘桼ᇀ䳈䣅ၻṰ习汇⅏渫嗣ᓇ䟣Ǥヨ两⏪䘸俨噆䡘凘䵈瓧Ֆ䅞伴冥珥⦀୴卥䍉⧵圀斚ᥕ慌佟Ǉу䧣ൺҥ䙗䤳ດ䄛⡈䥎矇ᣅ㙓᧪侇ぺ癞⧥矬枆拼妭ഽۆ矨燶෴䧧穙䥦们竤⭀ㄱ䨸枥ⵁ繖䪘氛籝纮䫗Ä嵌⩟ࡽ䀘ᑆ栠ϲʏ兆樉妪䒗汫栉僭⇚淰根ⱶڎ沿ἦ䉗ᩪᏃၡ士凜㊸晡⓬ੵϳ椡扯幠爥汆捫百㎷捩ᶫ疥㱚ቹ溮竏⍵ᣙⰕ纇ኋᩑṮᎯ㵆႙犭♼拻Ό摈ᙼ痛ᜩ秭ᢞ䌶እ䥨↎㍧ំ䵮憖劍⽩ଫ慲᷐姥態㢒牍Ꮞ㗮碃甍᜞㎕溙ਧ昱瀪空㈬Ἆ㟬⪠㍔ሙĒ纔䳋ᦱ᩶摴ㇱᶖ㣫䞩ɠ墹㼖⚅௴嵥䵍咀岔៑խ䅧εᑹ౉乨䰒湹璕㢍捃ឮ扊䢝㋨壹,䆘ቴ᭥濯ㅷ㎲᫑秨禂⬬ᜥ๏▂௘幚燪檑护尵ⱌյ揤娵ᗯ屬䬾ᝅ弯婮獟挵傮兏抻ሠ%ን㌒ậ㳘垚◫ྰヽᘹℲ⹳糩ᘞ⳪ᙷ䣀᝹㬳ⁿ㌐ᙈ⍜瞷₮枅㍴ᒵ拖៱㊓桹棲咿亓Ⲽ㫞յ㬣慽擨嚱㙢恱⋁╙㶊㑴䋄堍Ⲋ楺撱昍を䌇ᓽ吼㦔籼⫭➽㛜斺䞟ᑩⳌ剷㽺咎㻋伸櫥᝕∊⩾瓕᛾㨪᭰糘ࠚ☒䠶ᬝញ⣪ѽⴟ朄㩝獵攤栒徒䶰᪭᜝⮋㊱⪿坲␊ɵᲾݼン≻䫞㙶㲺♴⊻唳寝睼嫧呡ゲ歳䛷呭㥊洊䪾昫⽢咱䳶㠝㶺昴۝簑⴫ࠉ䊳含⇝惴峸㑦勳喋ጚ塕ⅫĴ甔㔟䤓綇磳斕⚰㵺祑嬢⬺ⶽ⣿⠃ル⍿Ҳ㛄㡜⋵ಹ哦㋪㓿ཻ៳㥜㋺嫈ᛖ⥻瑳媭㚙⺪罰㫹㤽⵽⛾⫼ᑻ㼪卸⊮竽㉻粲仦㗫㵛唹獗喅㯪⫸୏吣❛᥾惵礮⨻ô䭾ᛅ䃚窲㜞㚷㧣旵䞈瓻㫲܄䛍曜⧊ἲ盰䚃≃狱人䜭㏼懹瞑嘍㣪ㇻࣹ坳㙝㓴伅ᛥ㇛煻䛏᠗㎽㫺拮㠇❳ݱẨ㚽⡋䗱㪳睽㉢ዷ撻皾⦻乼䆖晊㸛炵溷皋㎋淳圙稅㳢⏵ᝑ睮⡻㦆㛿皺䀚珽ዻ㗵㻻䣸眗䝛㩺⩶欃撛㗳╉橐恴䫄倣⦆ㆸ䇅ᙂ楼儲τǅľ䯠़͆䅮႐璅⭂┰䢭䕡᭣㩙䬖䆅ъ䡳ࢬ䲅ࠣሙ櫸厅元妓∌厰㚨㦞揈嶃㝎㥫䬊峧睃㑧䥠ᖢ⽃ᕟ㕾␳恒竁咧⒋Ӹ䤐瓻ë᧰ǌ䖿⹚獹㻤癝仪೻㻊៘斺䡝亮㖋⤧ᡛ朑ᙣⳚ翼ᛪ睶㫛䁐洕矰秓导溥䗟㭺⬶圏喸ⳇ䥐䧝㜯ナ⃲䧐㚄朦叻傹瓣㍽啿ἕ晏㒧䯵␧◃⪧⻹庻昧⒳᷇弘䞘榫宁໣ᗄ㭇⋹⛢չ⬚ᅜ亪ش淦ૹ仟埙㔦㕔缆丙㬧㎻䆪嚔猊⢻䨑䝥⃆⦼笝习矛⹺䋦ᗓ┧㭲㦭Լ梚掿哆䲟㣻僾䦼晵┛㵗㜇禰箓⣶廱仕㡉滱檱嬛㐣絷㻡圏㏧篷᧲㔿㎻Ś㌀䰡㹚慓㋍亠瞆㣜曟侲Ⱬक़䇳亢緂䗿䈏畼捆峙㜎䵽㷝㖲⋺盲稇壳庶琼糇ό⨎瓒稦㋜昚䴢砻⏾旌හ栛ϵע࿣㢧ࣰᦷ䔬疛ᑕভ瞡䊇䕕ᧀ磬愣ӗ募ຳ㦆囸⋕両⪷୹ਚ睤昆㯸旗᜖㠆䥖明㚟㰷嫓秽Ⳍ朣睕ૉ㞺溶ㅚ秉ⷤ瑗߷ǈ汊爛罔඾瞏䇇䃞嗐涢挆ż坨⳼稶䑐廻⑛ℶ价岿Ⳃ洪➸⦰̠㌷绵廆瓺瘢䮊⚣瑌槷ᇹ᫷ⱳ㙚ᓚঢ䗳ⱷ๱ᗀ璦熣䫚绅滔ⴇ᳖㤎⿔擲察旱շ㡶㗲ƶ商濶╕Ƽ濎癶䱵⧵滒睗䱺䈝㑮⍶╺槫䴎稻㝝垝⻶玓䛜武淮柍⩳減矆㈳磛ᨏ㯬祃୐ਈ疱巷ᓓḋ皾籷ፓ˜瞋‷秝ᗺ䲶掶忶榪汎⫖䢔ᖨ嘄爇䣖㶥淭啖Ǚ秵㛾碓啖巺☆栊⿔⫓倊㏆პ⎯滯♖ヒ⇘⸬栮ᑔ涽举⚦棟磠▖旦ǽ㘌‖稵ϐ瘂㒮榆凳คṮ檻ᢰ嫹沁纖墐纼ῤ斖ࡘ嗢ᴻ㢮ᇓ昉璩毆ߓ䧃泱慗䷟⏋ṋⵗ࿕稇省㭖㚞䷛瀌ブ櫑䇗泔澷ῖ⏽浒㑯揚岣〔牯ᧄ⹆焓捗娟ⳤ㨯盛ςⱁ礛ᒖ◔⒤挚梓▫ᵝ↮᪖滇瘁籏潳Ǉ᱒◯浖ጪḹ檯拰秿ᷩ狯檚ᔗ䵌▯᷷ᘘ༇⯎䫞嚾᳥惻⃸⫡Ṧ狗溓緪塃⭏牰涹Ს滼ખV涆䐠ឲ叞囘纶ၜມ氳㳏໓䕯晁梎㖑㭚庹玆䔽姜⚁犏႐琖巹熎涘緿ᚎ畏簴緒沙漃Wⳛ嗷㲏䶐ఀ੾扏䆚搏佘㏎儝㶨㿊➫൜ⶾ忞煏旓䋗ᳳ椿ᆾᏣ⾅攻䂔毗♺棏௕Ї座❯㹞簟൵氏⢳築濵砫ඔ禩弖痎緼嶵岑或┕⠂昕沮Λ寲ⶫ⠧⎞䟀㻫戯夝ᰅ㑑㼿↙ׂ㱋畾ല嘒㴶湎䒙嗍廙确ഗ宬怞榚㦚㗹ḻ琯枙㮮ᦕ⟺乕䘛彆磏㴕厷廞⸎↹簔庿㛎጗簐䰣甎槼㟀嵒愿碛俎᷋紆嫖瞴岥❾燖䟌紴湾厚溻㴷摎畟㷐㹞橎挆寷潛窾篔䯚㲔签竐碶㴽斛ࣖ㗟ᰵ殾ྛে廧羿⾛叁㽚惯䨔㐒ⲹ掆ᨓ䓚ἣ滟ℕ㷠测痞䠚䊸㲱翞秘ᰕ缭潿燐㞧ᚃ搾✐澯䴅㧟岜埖绻綯ⱻ掰ⲛ火俞媛〄Ᾰ乕娔杻㱍搗㏦⽠統ホ亦⯚㫍盏⨳㉧溛ᾌ䫃嫿䙁渀珳䥞Ż⛉忚昩歲榿ݝ娕拹䝌摛畗䮺挚戊Ⳗ溣碛楿㞽笑埻佦ᵪ㔃嚎楪㎈⟗纇礅⽠䆍⫗ⷿ䝫絠࿯䜞戦羂῁漕嫠ኗᔢ悒嫠缯ങ猑䦞䆚ᐂ៍绿㤄♠柍暗䁖ⵈ粙爟夞㮚個䟊帷碋恟ᛝ氮嗷⽴㵥㋀㛞ᴙᤏ恧縶碕所䎢䘓塚ᝩϛ癏䁮睙Ԋ灨Ƭ礔椠汌搑᫢㾟㲿獛儡愘竦⤳ۙ䍴䭲᢬⍂烵剾പཱ፦䄹穮椪ӂᬬ䋒፨⎄䲥‮淔⎱巰Թ౬凊䘭ـడඨᭅ稷⍽䨖≑令⎱䲇㥅䙗ᅬᄒ㉩癖㲽Ðנ燀Ⓨᴤই傁窵㢲漀䨽叒䯲䂫ψࢅ忡淊䨆羬湙⥘᢯Ⴝ昗⮣䄊᳘༐➡ӈ⸶㞥⚌㤊涏㰝䪷࡟ᖊ⇰㟿ᩡ朥䓏ႇ乾祠ဧ᭜横᱃₷䏌瓳乂㋛搌御䅛ګ某擜暗⇨炿Ͷॷ囡䀛洊ၯ䪢⯋掐欢焫䏳潸浘࢟审娘厇恡ᄢ؛䑀䌅弬屗烂⍛炨⾮磚㜃ࢅᇿ孶栛⑂㼖䉉▕ʣ癠⑞౻䐍淆䅙篯撨帢̒汐䃣ȴࢽ咡ླྀᬈ㡾繦簂ᎀ簵稔牝炡⎸୊奎ᅧ尵⾷䇘䟢ᠷⴢ⥳䷳烐嶢੻凮㾥傁➳幱ӨἯ᧵怮⟹侅ʀ൨⸡䍦䄈⯃ᇱ稃⻐䰼⢯桃睍⏡९屾⸛䠵痀ḹܼᤗ⧢Ԑ牓椂㲫盘㓞绚洺៝兇婚᜸䘌మ痳缳綩न㔪ウ礰矌⹠䐪ᴰ䍝ㄪ噔ᣄ䉄煨㩮⥦愳ᑧ⪽塊᫇ૢ✩䟵⢸◵฽䖞击䍄へ幆؊႐漝禒ᩞ㢳⌈ྵ䓑䜛倆⑩㻎禞梯ൂ⤑૶夈捌ૠ㘁ɛ厌汯兎䐯∈耜帗版á␛඀⼁㍨‶ᒒ⅊٦ጨ䐂悀㮩⤃⏆㕋䵱䶤圶䒘剚窂ếԣ㮪俿㢢批ੜ↎䛧ᜎⲅ熺種᷈棔㖯擪Ӝ⎹吐⼩坦п᮶㙇䔜ᨘ嗝眐ᕱ漾挟ఌ㹁ǧ⼺ᑲ䇰թ殷├ᤔ摕孹⊦怤䦁汹ⰽ䁶䪑礳⊸烝梨湝ԍ結䩺侑栙㐸⿉刏䘶ᇗᗂ◱婀ⓛ⌉໏威竦砳䞷减䘤Ẑ䰃渖ṛ磞⌠ࠬ␱㤤䌾≭⪹㬩ᰏᩢ娓䉆攙㳬図䤩Ȧ圿厸盞⒏檿ᚂ昩扚䓇⎼䯯䏑䉆ᴌ≰冎祲ᅿֳ༯剚攙Ꮏ࿲⁁㝥଱䪻憬҅ᅀ垂刭癐ᤞᏃ㈼㐩ᇧ䂶ᱨ晚⑩ỵ㿤㞑乎睕ᴔ䥴≉擤㔽ੱȉ䟥ᦸ榣窪慜├指牒◞囧沽ߙ煆♯⚄䭲煫忳愛揚䱺⦱㭆䬺撍㑬✨ᾀ嫳䀒籃䒠⌝༂㏩੥䰆⊚ㆁ䐥᥈坳塩䙆㼲刱ৠ℩◦⊸ୖ懈✌ᲇⳲ㮮楛瓧扺砚㔑籇ᢵ㪉楷ҍᓴ烃普噒撧≲䴪㻞㓅ᰈ牫ㆰ硃ᷨ䄲畬煛壣㖜嘂⸾曅䄷㣛楰䞰湘吲滲⁃喎善䳠⸹䐚消ژᔘңᧈ媳㭮ᡜ敿嵔䧬↱㿅禽㪁ᇗ❃ᩬ憄棪祘ᣗˑ䱊⫩㫦斺羡ᦇ⓯䆔溥暩啕攐䐊䲨⚹璄庹䚋⥢❓Თ⭓ݩ՗Ⳝⴳ๤㥩燄傴䓘᧚䛁攬矌୩兗ӣ拮ๆ㍉瓻㊰ʎ⧏❃柔市呬ᵘ᳸䴈䴮⏚䙇崾扲姌❀於秓ᓨ㕇䔋㍋ූ㟩⚄┲晷椫⟓ᶰ唤廳߳梇ദ䮼⑙硇嶸䉸槨⛆ᩌ哲䅐╒ഌ⏅痦㗹࿦⸌㙫ॼ䓋Ꮽ㥂ᖮ流䳐嘃九兙ᢅູᗓᆉ枻慴夒Ⱶⵅ೒㋟࿮㼉⹇⦾㲍᥌ӻᏔ寳䎭࿣哱Ᏺॺ䗹⟧憾ੲ䥞ᦛ᷼塒ᢨ䍛㣡爭੮㕉㋅䎻⪞姈杯ᆘ乲◬彎᳎☏盶㢙⠇ᴴ㉧憵✼撢偢湨字磇厇䦐㙙⚛⾾౨䦞笥ᥘ候㤪瘿ჶപ࿈㎦⚳㢆椦м⏈俰䩑㵆ࣶ僁䧤㝱堢暧周ӌ䛰ᎺİƩ੐Ⴄ抅䠺❱徥ⴺر瑐戚᪬ᰂ㣢♑智掉䍮⃑亁➲紨燃㤱礭᳈嫢క桓峈叝䱴䴩瀇綻纜椡竣ᖯ‪䖩潄䲼牗㙎⺙὆箳ƞ槫攧ဢ檒⒯❍䣃㎼⢮◩䖆ྴኧ䥶旋᷽㴓फ㕆粨捚䯫䖙䠆禽傑䔻ڸ屌䓲榮䃓㢩㋳状㳡破㉸煸祵⒠婨堫᭮滴䓲狜⤐⅙婛羷䚂ؔ┤应暓䖮杒㳼玚ⲩ〱ᐅ䁶㺕凘ᙔ壬䄪Ὤ坕ጊ獨ⴖ幱㴶ᔰŨ槏旡殲禫禴壏洝䊌⺦⿥皷⩴熊ֽ᜹ἂ䄜䁨ჳⲱ岪䧶℥㶄⩼䆖秇ᒏጒ恍ᡎ䓔粫䭡഑⪅䒶ࡸੴ㇮曦ቜ冫஬୙㣓੟䨖Ⱉ嶵ㄿ篍䖙䝇ᬓ⤓桍潙ⴓ䮂⻙倅؇㱲楸準ᛏჸ畲䶪ፘˇ䯱ⴌ⃙䮇㹽䕴㜑ᗣ⾌䖓໪坈䪺狄䯎㪑斶朻ɡ熍斄咸柒巭⥓紕ዌ⯹ㄵεॲ䖜ㆡៜ偿⤒湏勞侘䊏౾⟮䠘囋ᕩᗧᚏᆼ䧫䇓᳁⫵巼䳇䙅柅⼵ƞԠ哬嫪峫泍ˁ狗㌥⤖⸙ᅶ堋ੳ┺➆ᩲ孪惋᳊䫐䬼൶㋵ڷ⵽⫍煫曔勜介㙮ې䳍犣ⵅ㦎ੴ>㕽ᖁ呬儺半ޓ嫕⃇㋲⡹㷖敘ڱ䁡䖐⠓Ỽ偒㥎䩴೸⯥⾥〈榇઼畺ᕮ♲堘嵫⒔峏˨橕⪘㼅犴ɶ沙⤦咺兜䗂᷏⛟梫⪐⸙⍹㮅獰癡㖌嘆Ẳ䎪歌⿶嫀摥䬵ⱹ䊷俌浿嗑囌峔堜絊仉䂿䯵咅⼆沄຺㵱斏ᣆ备ᰂ㲨⛝墯橉䩞⪹ෙ䙺㊖㖗噈᳚䭋⯈㫝㬂櫎砊➵朅祺湵㗎咗᱊瑋⋈㛀窿⪲䨾㿵㛷佶㒄疬է៤怲緌૿ଈ欩⹥㿥瘇敼祪楎᠔党䘪㓊惎㪲᎛ⲹ⛵晵ඉ穤യ敚干圊♉⇓㊸⩌⸖㿙 ╸๬喇嘦冚䙋⹌婆笓㖑」㲭䵴於畨瘒搻ኡ㭂啌盜Ჿ櫂⣭㒅ᕕ炆喀䧀㔑孒墳泊䇄὎㎎睍◙◄᜺ᩨ䶕嘎度矊ወ⋇㾉⫈溝㷕籖⽸⎈㘓垙ᣚ䈋ᑩ䛐狷㊔毾⯅䎄空ঋ疱㦻ᵪ瀋׮惝䚥櫌渿䛭嚙泿㺊㨻哟挊䑋侶͛曜䪛䡉㌭㧅˽啼䴻杆埊狊始Fᛆ䬂泃㗍柵ዹ䕽പ㑑喚媊㾪糜暵⯽瑋␩湔䫿㖝䶰㖄᧪由⠨㝍牾⫺栵㫍ᵉⅺ፺ข㗢奆疫劍晐㚠毺植⥵敖曵㥶☻䠕嗊檔燍ᕎ相ౢ⶙㚭穕䨂掔済⠡嗔䜺㧎孺㊵橀䱍㫙Ŗ㝾և与囁娊笂ᢏ秘笄劐氳⼭੶㻽㶌涙⟼ၴ淪灌揁持媴欛⟅䍖燹᭹嗓嚆唶檻㶏糑㛱挏䥁ⶍȓ䡼憡∌᬴ᝢ楣浇ᑆ┎䣸〉Υऴ⒄楀ዜ᝽曰悪㩦ࣞ㉑શ≈㟁௨ؼ兡ûႬᢃካ繅ᣤ牕੺ว൥ⴴᘳ冗ᤵ堒墦绺弁滝礿ᩮ沍ⴍ䥶˳᎐ⷷ㟪堖䙻歭哂暽ⶠ欓䭹ᲆ䧹⮙ᶬ㓾梊拊桎今㛓᪡栯㞶秕᝿犄ᵉᓍ忦濳㢈秝㊪岽滹≭ᧅ⓾瞅涏㜍婚倫忌痞眎宏⭳ⲭ暴⣺筣㪩㓱奾䩻窊᭚仸箬瀘㓭窔曷⽳ᵉ疷ᄮ堺儋⻁糧ᯄ䩹㮍㡔⯸䑢ᴻᗵ嗒崴㭍㯀ᛍቝ櫛❝ᯕ䋸厄㵽啇嫊畂༮Ꮤệ櫻楚⒍⤕᣸㽤浹㠝厶浊䐌㏎ኦ篡淕㵝皗吻ޅⵢ㞄嘆漋疏滏曆橪⣧⬝㸗㷶ᮇ痀ឦ汞斺栊Ꮦ˫稲滳㷝嵕䝼ॵᵟ㒗偒憺㏌㵍䚨௣⨯∱ぇቻ罤熼砜ⷪ紛⺏䇝暤抰槍㠣䞖䁛玃ⶈ癠㶦琦夏䧀缑婂瀗∍剗潲ྃ甸༮喡牻竍悚ẳ㏚爔㢣ᆶ᏾ᄇഩᛓ宜焪耎某⇶܍樶㖝ㅖ௺㮑㸇㚷嗆憧〻矈曂ᬉ䣦ⰽ䏹⑛熌䵣㗨㮞敚⡊ᫍ犮宝๞䀕ᐕ曲䃢淥㗓埁洧ቨ畴嫸᪸᱿‹櫶ⅻ⭨΋矝⇞斦漎濌延窀ᡀ柽ᬗ࿹僫䏡瑿嵁䞧堏䂁䓥ࠏ椰散⠔䳼ᦐ⍅౰㠄矝㚎ⷌ嚬㐬ᮧ㝝淴㡝䍝㗮盃儡濊倹䢏初窑渏㇣理⁶棴㖺㛖孁业ᔈ曻弜ߐ῾⽙泔߲⃣ḙ㟷峮场ᄽ梈ᔉ⌈ᴖ䘭䘯ᘼ愊ᘐ瘇傿ᦧ氊់㣋ڒ᧐檃㬮಼㖍㸏瘧娞殧政㢓滬۶᩟⎃㓕㙟ჽ⏯砌㻁榌¾⟌ᇴ穚᩻㰭䴗䫿羐榯బ㢮击䤉ኢ戗䟒ᦍ⢕澬੗ď嵁喨㒡乊✿⧉弅䙉Ἧ⯣疯彾♱␖෈㋱絆ೊʟ㝔穇棯㯃垈柷⺓䶅嗼㢱抳碹⿍ᆷ䙒ᮘ棅䓇᫳徙㵁㞃壱睆猿ೀ围➂條㐳帖噝⤇㵒䧢㍩桢㪼ҏ笀␙ᵟ㽉炯ՙ椆ᎂ䱺挤泆⿯䪟Ỏ٦ἠ玝璗硙ᣠϺ䶒㄁摺䜹࿐槞宭ᾫ㋃灯䵐儗◞೧堑畇縎㒁樄⚖璄睕坬ㅙ὿ฅ㑪㇖娢⺉䪋⨞䞤桄瓣揗䱒睶⍻瞲㙲敇嬺⢀䜎崕ᰣ⃳杯ỿೠ涺䵴㶉庻ᚼᒈ曵ࠃ氿⍣䝭堺ή秿璪㍡孒㢼ᣆ姀܋ᱴ懓垬䥚哠礷㖜㘹傦㌸暏໙昩渢ₓ㜬ፖӹ參䴀㪹敪ゾ碇䨉昮ᮟ㩓搯策ὲ玎伶㖩甬圿僻仪૸ㅲ᾽暲׸憇␺盐呃㣛⁄䯝⌫斅欆⁥崱ᗺᆂ摊ᭁ㦂㨶㉊毋㈸䠴⯷㣦²呵ᡩ嵶᫬ᮃ㳢๒寍暧䙗ᨵ⮓丯剖⚾獧嘐㠜䂧涿䢂㧼㪛ᤧ⿓䊔湶䃥⎗䶳廩摇Ჸ὞凴殍Ḅ杓⿮ş䳷絚཰㔱欇㴾Ẉ戅笝ᤂ时冭͓拲ᗆ們㦪䁦䉺䚌䇀ᬥᣂん᜖綏㴗᎒⼌㲹理ὈρỄ❴場絫ၖ୙ࣥ揱༕ᣒ挷眻䫖溣ើ᧼祳⹎▾ᣨ㎩仸㕩炧ṿ粟旇⛤廜搳寬Ⳗ擤፷埙㹜硺സ䓏㈌机䶈懫皯䔿紈叡◎㥺匚伽≉⧮ᚻᵄ旓᏶䍛䓩珵癦㝩溇ℹ纎ᦻ暧ᯨ痫⍖䫓潹珔皜尅礕礈䢈ᘔ♢帥⣕恍⼀想㤩ྲྀ㿅筶⩪ናᆾ垣Ḃ翋痯♛㓭䭃⾅㽙沆Չ㷈秝ቃ楊粵寎篵᳽ᴿ仮㩕揻篑㏌燍ᝢ姲毳䏍盻૧Ⱁⶕ㊅玆᝿ᦘ㨜䙛ᬒ絓缯ੑ㳺殅౩㊉牖㍽揎㖷柶ᱺ柫᧭糗㋯⴫伣㰵秦孿䳇㖰紂ᷘ湩ᒍቖ惪⌮甬ま漇嵿溄廯䙶᳒杙䅎晛㌔㥶噌ず巪涺ᖓᖿۍἄ栋●䧒嫼玠汷⚩䍶䖺㖟↨㛝榪礋砆懜㌀㌨涹㋶繗䋿瓚旑㠎峆礃檍煼攀痒淝㍅䟶䧌暒㧁垴姊欻⴬୑嫽᮰❛ᙹ稅ᅾ窗Ė۸弆翳䛯懞㫥嬺佭㶍姝⋻ẘ☚䭡檶捭垍䏾眑⮬ڵ㺶勖䩿㺑৕㘡廦犣盆䇟✃嗚Ⱝ㒕濆煽ᶅ⨎ឲ峚畋㔍㏍盽殨ອ㦙痪祽掀嗋㜅墜曃⟮淐嬏嬵渒㑝䶗畺傈䋐㛣岆穩⥯払ⳡ宍⻗㌭算ॾᓋ巄㝳寲栃⿎㏞ᜑഷ朇㌍䳖׽硃渂睞峊繻್ᩐ窅㭎硛㻌受娹΍㶦矷⦊曽縎歐唛஽⺻㏡壦墎瞊▫矲嵜挻班៘༄䐙⵭㌅璶䗻ዋ減ډ澾砋‎簄烬㦸῍㷍曷⇾涆ሟ䕖沮爻䎌࿒㫺燤专㧽䈮柽愙ϴ㙓孡歛Ỷ䓕㳱厳⽙㘣➧硞ⷤ市㝁Ṷ治㿌⧑ᛧ䖡⴪㰽綖瑙䏉帋囁婖揵฽仟曧揍䵟㫵䂷緻宐㶧垧媛㱧氾⒟珄箎⷟㒬䐛⛨䚏淂獶嫁捧ᨼ䏝ݣ䶻湳䨥敩㴈䆒∲䊘㈷⦥儙थ⢛ըⷋ奂縶㵳↍¬ឆ⋢毁焴劕គlẋ參໛⑸Ჹ⊪ᝆ࣑媫ᦦ㑷⌖䔾䌈勭体䋾䞓䷡䙰ᘸ慛㎍Ꮪ㼅將潗㦝簖叺但揟癟潱燫ा廜绬䞏嗘禔䞮ᕿ䦞ਊ嚜㽶禛猆᫒峨ᗚᱸ睉搯ٹ䄍㽤癬㭄濋Ἇ碙ㇱ߶ḷ∱嶮䃾㮅痁㙼㶺憇䆴ᓝ瑩݊潈畽涯᭟࿛㐍ᙗ墁手䫮姖䫤޻䵠眽冶❙甌現噆᳙炇ᐽ⿔ᇭ笴ṫ㝵勧移熕珢㟾㵎査憽㍝缂笯ⲋ㚷〇᩾ě⏦砕宆愇桽ຒ㜜ថẹ㟳䪖籝⌀⏋࿏忖畧筎⚛⒔杏ḷ㈝兖總緛渏༒漹憳=ϐ৶䝡ọ娫箌筿棉䘈囁㶂昷亼秐䫷ݩⴐ翳低穛⌔䰁囦㨵瑧ሌᲖỮݲᲮ㬃愯㼻ℑ⎷筸汘慷ᑯ䛓✆䞔巊疾捏ჟ㎘懣尋ᩞ擷ᐍ䶝旫坬岫㿫䙏˝征ㆼ⿅奇㼷ॼ䚒䴊ⶉ佈㣅垮௹⦏毜暵㣲栧⁷榞嘘⭅坐矝䒏僿ㄆᒴ㨱㼁絳岬⶟娒㞿漊㦫糦橜團ে⺼㿿嚇䥽টሃ緶巪穡巏冉༟揵皋㤭笳㶿䂜淡䝨甸燽槎巙䴗宻㙳㦵紧羽粕ᨃ䝧廱ጝ䄯揍侓氏亴㭁砡Ɀ䡗⫶杚洌罣綏傌㜉ᯖ亊欆烷礎秚㨇㜡枖碻碎噽巖琇᱖㳝瑷毿䖙᷾㟃㠖牫䫮忺Ҍ寥瀟媚甃媎喕ὦ瞁廔灌瀾ᵞዬƮ⿭嬅稯朾禝㨊އ弨疟⏖䒚㊙珶➓㮕戗叼ࡖ䜉啟Ở耘窎Ῑଋ篺࿷㨢捷ᐥ㛿嬎箠㵱炖橧偛㌋欚ᾚ㾭榯৿ྞ伜༢建祇亗᧛枑綼濰砳盃䄽侕痢ጴ徶礕䂏䒚܍㯒ẚᣃ欇晿疚旬㜰㰾甧与ࢋ猆玳Ἆ㸑瓃⯽䞚௪㦗廨缓糶俙᜔䐇Ḩ缜睋᩿⮛掀ం䲤繹势嫚䖚愝໸㹖灏໿̟奢㟬㹺縷䟏沜༟⧅濘粏㞯㞌洖稛堈屙繽穿碛᨞氛༷᷅珯ዯ㴑璴㮊㿻卧坯悞嘎ᯣ滰籓濛ࣞ厚㐛矢彎笷侫揸ഛ埢⾚碬碧㓝䔑䰐潼㷙砣䤿䇚稀垥ὠ挩斦灎◽ৣ֜᫚䑳簷售₹Ꮊਪ㪁白䀫稳ᥜ䙙ᵈ枳恟屉ポ㉂᠄⧲ᦠ綔☴㝵ெᣱ㧂由敃ƚ䌑౞筈⹇傜ኖ᝭℠綐如ㅟ㌊垼ྮ䍁祷㜫粿咉棜ὅᲱ㏄ƭ敘ᯒ䘊乑緉曦အ沊惜ᴀ峔緝ㅉ磬箪硃₃ښດⓖ桯℡レ剷̻ʹ䖠ᘢ†Iເ2䅀ㆀሣ.桪䣰ɇÐణ滠✣ᒌ刺Ō凁䐣㺸墈程ܽ朩ᘭړ䏠瞉徍牗揮㲚㦞᠃勇㥛毿汞ᚕ⬙ᝣ㼛盷䷿䫝⼏ឯ⠈ニ㵚জ㩺孔忒糎ཏ岧ଘゥ⾺⏵竉ࣰ涝瘐㟵瓦纻纏凁᜘䠺濜儍碅ǿ➟㴪敋彡缊竧僶Ϻ䘀ᶸ幰箫疏寽暐犈㼾ⲁ瀱紏㻜昑Ⱆ廋㯛抏糜宇編㸠ȱᵪ᠕巏ᇇ礒咹᨝区娥㾄≷熤၂ఓウ彅綋统统ܜ堏ᢊ羋翏盿䩓ᰑ䁓徍縦܏溲ක砚殾缰筷㙣殫䫯ᗶ屹潺忓ဆ⫩㏑㝐繳絟ᣙ狅悰幟ᶖ篝᎙䚄漍忡㡄彝纇惓磶ǯ抔佟㋞㐜⟱ఔ氍㿾橍缪繆簿篦䃗斏䇰ෞჁ〚ḗ䀊濯ሧ㽒并巼㪜璮⋷埓㗾泜፺儓爄㯷庴垔㜝㷮磞瓛挿䙓Პ稜ẚᐐ珄篺⒠^>ॸ㰘彰ᡯ忮⿌ᑃ纔ሓ窰ຮ习⬟㪡樢䜚栫ᰏ⁆心Èì̻篾΀ሟ厠䝜᭠柣甦怲4ြ偟ŌȋⅧ懰ᒶ彠皞䌣㨛ထᠶ䨰䂆⨸ó䄇䂨ኔ勳ᤡఝ䘛㘔堾⿺恵㽛ů粸ї疀ዿ䗿᠞变挨昒ا灀ၰ⃄湇峐砠ซ䒧忟ࠡ泼性ࠑࠈ᏾傗次帷㷃礮睓浇倷㠎恼楉䂒怱筿ظ₢ǩ͒匰ൟ挰ⵀ滄䰝ᤥⰯ怋さ稣Ú縥ɿ篻疐ᇠ㷟ޡဠ带〣ဥ⡎⡀⃵牁̄ᥬ౟椰㣠䤡֣棁ዷ䐿㨩ၳ惙ۉˬ߄ࣀᖰ⼟ඡ䠜ลᰪᐾ恄偢っ䆙䁊ڼတẐ⛀氾㻼沛Ԓ斂珡珆孧⼛㶽㯵眠ᢷ庇ᐡᓝ刦砭ⴅ࿿润ޞ繒㴢㡝癿正ϊ㪡ฝ劸↑㙥㡄璭惸䇍椆з瑸ᡠᦀ回ᩣ⬧縫搸ѐ傎愂䆿糡ѸᔐჄԀ朰㎢ᜦ整㈹䪹䡬惶ⅱȾԚƄႁ؀扡客⤤㧠爽+䡯ᄌ䆋ȡ֌ಐᡈ⧟ỡ偣怚抠䈸縪࢕ℂ⨪☁ؕ瑤᦭䠠獡⳽核冗࠶㳮⏔圷ⅸ㸀ࠝ㓅怫倓メ瘍⌦〩䪧ᑕ崢儗䅤ε߬൴ᯈ⺴١湢否ഫ爱塞恩僀Ⅲ䉡Ҫ૔Ṉ㯠巁ᡣᜧ〯⠎Զᢎ羜ᢌ䍨צநႰ∈᫁⡭⬛ᐇᠹ䡝᡿惼䅹䐒ں৸Ẉ㡰管ㅢ䩊K䨽ц⢗博䄨䍱妕兄ᾝ叏㦮皢ᐘᗔ㼏䑜㾹᝜Ụ䉏㪲ਸᭇ䊰犞焍䔡㐨㈾ⱚ墟ొ懚͝拶ࡸᘐ⦀檁⤡㲧㬮犭䱙羫Ü憎Ȯܮ๘᐀㩰汁Ꮲጧ伫怰㿹塴䲋慩䐋ۗ⃴ᓸㅰ䋖擢岤Ἠ昴籓る焇Ə籟ڴ༤ᲈᛰ夁筣澋ᾲ丼瑆㡲Ⴙ缞嶤ݝ㐯摟䈦С篼皛ക☇T家烤Ł䏦磈௶浗乑㒁㴢䁤న䄰ガҋヿግ䋕硁ଌᝠ⟐䃁绢⸦ܬ縰籨墄僿ȃ䌟ޫ畜ᦘ㜠䳞恂づ⼨☾摏䒇屈ᆏ˯ޮ厢ᾘ㈐碱柣㶦猨฿䱈㡼䢱懸⌴䜁಼ᒇ䎏㍾ᾝ紥⧓倊᷽ࡵ傧℠⋰㩨੍易䙠矎䂔⩙⼐⠶≝枪坔ū簯ص燔Ҟ᎟໎⹂匘碯з剔Ѯ䣳Ɗ緞տ璽ڄ㶀䖱䥂澧ⲯ℺ᑎ撗炲愳䍘䛉നẴ㪀晱᫣奦Ḫ᤾Ԡ摶僬咿Β䗾ࣀၴㄨ禱摃嬦䪮䤳㉖⒗⦒䄮⎟ؙ࿢ጄ⧏㿁๝㈪औ⠽牀䫏䣜ᄵ䐝ܚર ㇯᫮祼⑤狓आ᯷៉ⶆ嚱䍝˅ིᾠ㏈勁箣দү♌቟呸䣂兣⌛ҭୢῐ⌨堁ॢ㾥ᒫᘿ牒塣⣻刜≺䞡ஊႪψ䠱஘♥窬瘳⁉ѫ焁凈≍жୈᾄ㋀䁑ෂ竊在ⴰ၄▰䄃刄⋥㦨૤቟伾⹁᧽Ṙभ戏㓩䒁棑噱⎎筈୚ᦑ䵠桮沜礫䊒僇杪Ꭰ崸乐Ⱓ⊔⑩梥傄Ḷ⚱焂旷』ᝳ֨䕼今璁穸䆶ᱳ䢁⥮ຝੋ䣔ᯏ柽⊹嶚丶瑝«珄ᙏ啟ᵱ殢⃤憯熠ቜ翏⣋纅絾䜺ॢᰨ㳈竱权殛暪ᄺ瑘ᢐ¯↲⴪少爋槰⏸汆৭Ƨ䊯䠱᧷㞪筴ƫ粳筯戓檌⠸䉈௢䘤倗㈻㱓䢊ㄛㆨ挦䝃च᪬♨俱⻜殚ຂਉ癜篒ᄅ癍͝Հ瀮Თ䡘瞞溢Ⅵᴓ琺毲ᒑᤈ儩糹䖥㋄‑ٸ牱⣌坦☨嬵剋ᒝ椔煝⍓䑰য়恔⸈庑⭃⍤嶪瀸瑀䒟缤ậ˽߮ࣂᙬ⦐涾ᨌ瑥圮䀹࿳㢚杭熿嶗޲འᨉ䎨灡㎂䲤䞪㔵㙜ಃ棛䓢⊇䑛ငᎸ⳰挑濂ᕦᜫ؇翶䲗彍帾⊩䑚焰ᡟ䞘唱汣␘ᮭḄ湈ɽ卼娫层䖅焎ዬ♈沑唢Ⱈ㐮Ḳ剉ᲂ吴熗˳䔅஌឴▀洑䞂⣧ᶭ缸ⱈ灿椊凪⌳䔀฾ᇄ㞨摑䕱囦䞯憭ٛ䉶祘ㄶ̪䕰修።㋰䙑᭢壥Ჩㄈ毰䑨㣏㇬⊝䙹疈ᘈ㲸䝡婂崥染伈扔粗墽懁䌗տ๯晐⩐帑祢࿤㡫䨥慃᱾僴懟ʓ䗯೒ḜⰈ墩䎢啤炭ᘻᑔ扬ㄓঊ⎺䞯ௌᆂ㞤搑捃噄匩簴ᅓ米夗懔Ꮴ▁ಱሂⷸ榑坃磧岫㜶䅜ɩᣱǥ掗䘧ཱᵘ⹤将䇜೦偭倂婅㮬㣖ᅝ挴犛⇄អ㦤曱䈲㹆厮䐴䱔ኞ傤ㅙΓ䙘䪲ᴂ㴸殩س湄檭弰ⅎ⠱Ԙ戞፺䜘倃в⋤睱㈳㛤㬨䒱ቋ籯ⓔ㇖≆䚃ಁፔ⹹ जῺᚪى๋摮ᬿᇫ扦⛞㛺ᐴ㍍ᚩ⊲㩄ᑫ梺扛岘ᬻ熞墧䘡஁ᆴ⋤喩䨂㙄縨璴㑒ንԈ䥎᎞䜶హᓢ㧼ᯩജ䵇ࡩ㒺ٟ⒃ャᅳቢ├䬩ᆀ䀄暁拂⭆㺫Ⲿᩆೄ椘䥣ᎊ׭ಎᤷ倠省⸃ⓧ㉮䂱♕⽀⣎曐ϷՀ䶟␸㋘爾㉣⒚౯䧠䩈硠磂屰厡䒜䲊ᘒ㨘䷑⨃祥ᙪ抵ौ呬┞䦀匼䑄䷊ቒⲄ泡兲籆囡䲼䕖冠䔍㻂␌✨䡾᯲㶄繉䶳惇㙭挰㹅ቨӔ䦊ⳃ䝷ఖᅝ付䒡槼级䮫洴⑎犃ᣄŔ䑙⛥மḑᣤ旱⼳履կ䊶Ṅ䉭烴⨐⍅⟝᮪ౕ⣘䛩㜲ૅ८格്ᒈ㓫㇋ヘ✤侊ᢪⱔ汑㚳♦⡬ʲᅘ੿━愲ዖ┃ࣉ➬㳘䇩窄ᚘῖ⢻⹛桠⤄廴掶㥒䬮᠓䶴䏩参崻ね眹皩ᒑ壍繆Ꮅⓢ伹ᄺ㗄咉篢ᣅᆮ璳䕐屿碳⥩叆䚘䢽ᆺ㵴硈泳Ņ獬暽啐媜ᢸ樓押⟦䥽Ṅ䂴喉䒳㢒⵫嚰♛ᶿ彴ℰ፮♱࡫歪ㅕᰩㄜ枘᢭岰㩄劉औैʲ⨚佚Ⴜ㈴媉毃ᩤ獨⊭神㊘哽⨓勚⒵ࡎᙔ⅔欉Ƴ䧄Ⅼʠᕙᲄ瓵⤳ቁ䖊䪦Ὶ㮔吆ᵲ≥შ㢲䍔⊙㓛ᆵ勭❶䴫⾲㘓㶉札ᓅ㉯缾絍⊞礄䦎县㪥๺氝冸䩁橼❤᠔咶晬妫漨伏㰥䚝瘷⋌㠏ቮ熂䴛ᖪ㪫ᝳ⁶✨㼒拁穋ࣇ擲୬愶㚜穐㖫ᆁ⧻ⱦ䔫䡕᳌晤䟶ᱏ嚰伖穣硄塯㲳㩀窌ೕ⥧匍䕱䡕ᚚ㦔毑椳㭅ྯ沰組⏌㾆ㄽ㷗䝲伃᳘◐拖焜ↅ榮₽ῠٱ梬䦽扊╜䷹渦✬搹嘳溅䣬炵獖㩥Č熽Ꮘ枂䵣ᓜ⸔猶ᯍ灅䥨漱║婢焋Ịጂ柲佊棪␇⅁ᐃ翄⎭ᒹ୉₆ө᥀岐◷᠎ᩚ╈繹㝓傄䕬ᆲ繒᤻磿᥅匃␥䭙᭔㷸沩噒憆㤖ⴴ᭕㒓㴭夭ሪ♼䢅ᰴ㠔潡抲Άè斱䅋屠甖ᆃ劣⚎䱋ጦ㣌䋹ㅳ㽅〗㼿啕㚟䳔ᤷ剴▎玣柦⃄嬹䨽溥ᑩ圿癕婹睮奐Ɏ斖仱ῶ㐤箑㯓䂆ŵර編㪛㙭Ɯ劵⛙亥ᗚ㸌斩ዓ炇㻨傱繙㊔咿煀半䚁佽Ὺ⚌煙㟓率❯暽ᥔ䚉᳙䥢⏨➒ढ़ᣚ㫌泉૲煇⽪ֺݘᱮ泴䦢Ж攡䫡椢♌炞໒⻄皯熳㥊皇哔姎㰮枴䤣ᖢ⨌瓹埒率ࣨ綱杋発ᓊ㦟㊉攢䦵Ὦㅔ捙沃䴇෯ズ㝌亇泂妒䅕╅嘇ᔔ㾼嶩૒纆噯ⶹ䉔㡶ഓ⥕勫䞣䷻ᓔ㵄棾䲳ଅ㣮⮷幀宨侓姷ጰ➖丳᷎㑬爡懒྇嵔ຽ⥏຃䴆仯㌋ℳ䰵ᛮⷼ尹㺒୅匬ள⍌媑哫樔ᐅ╓䱇ኖ╴己玓ἇ㷨簳呛暂攂楖獫◻䯃ᇒ↬碙♓憻㽯⼺䦷≧೤禍㊒⟷௩ᷖⒻཡ夣ⷦ旪Ჶ⥖州崌㥚ᶒ擷ףᣲⒼ筙㡲ᜇ婬㞵⭖䙫㳛଒␞䕨丹᥾⼬䘙ᬒ櫆䧯瞽呐䘥ಣ⇴狅⛻䯇ᅞ⓴唙༒䷚◭ኹ寷徼炶姱㊳族ᄝᙙ䃭މ滒䐸凩₳㭂寑撣祸珒攃乏ᖗ੠ᵩࡒ⼆㹬羱睈㹨䣻秔犭☂䶏ᛚ⧼枙ଳ帅䆨箽罛二擡秅㉅⒯䨠噞␢䐙ತ埆ᣩ庻㎣≬̒⨗኷曞䪡ᬶ╜垚桭⻄੯㪷歋ź᳝秚猐᠆倢瀊⠉ਙ熢瀇修垼楅⢂洊哯⎈ᜠ⿀度ㆢ揙᠓⽄姪垲㝌慣梯ᦪ傟斕਀兮㋼䴥縫㇄ǩ喺ᝌṤ̂⥻㈺敨⪋᯺㙢嫱插ᙄ⹯㚲僕秉᭡᧊淓枀⪆὎㪧ƙ㴪䘄㦷籢ᵉ晩壒צ୦⠁䨏ᖞ⊬䯱殒ȵ囬ηⅉ䆃䋴樄஥♰⸏᧡㘀杙ᑳ㸷悩ⶺ὞冐⌚ᦂ狤ᑫ䪔ᛜ㇌䌙ᤫ瀵⥬⁻啷኏೉㦻牕枏仛ᧁ㛴渥椃ࠄࡎᾲ祅兹⋖׺⋈ᜐⱣᶁぢ涥ₒ∵寨⤶ࣟㅷ㲪䘌ਗ਼ᘎ䬈刁⥢䖥氩佧穋呴ࣄ⺐拰䗬ୀឬⱡჰ⪂䢹⬃㻥燔Ḏ歑↘獈祉ਤ擗୸厊⁋ᒑ彲܅⩨ᑰ傦⚏ᣨ仔ᓀ娫ଛ滂࣬棑㊝⪅ᖬᦵᆥ働┍ᦔ綔摓爈⪳僬猈嚜櫧娖Ⱙ噂景ᾋᦜ綌枻傓ᩡ⽌步溪㯇䧫垰䍇⾷拠䗡爺៤ⲯ᥁ⷨ痉帒ᬷ矨ဇ჉⹲ʾᧉ琌笍૿ᚱ㠇٥疫㞇揬施壑皌ᅠ椵琎ᒟ䮐兜㟂嚑䥫⟇╊౷ᣅ㱩ᓨ䔪䮀᝕䤵澊㈲侎嘓仅⦮⑼壓Ẇ˴妹ஓ攚䣞᧪⹈睉຃呢⛮ᑾ⽌纙⌋◐召᝿䵬ᰖぜ翹❫㼴嵋Պ幎㺄抹犫犆ᚑ䥿፪㍲寥Ӓ㿅癮▲敜ᲁ匔姦䰎斅䭔崒⥒玥砓☵协㡱⍋ᥠᒡ䕟఍摶⤗揠⦴䡅ዪㄵ䭎⾶桒奪峠斊獴ᑂ⿺ᇁ㤲严ᕪ梵࿮ԇೆ桞᳉妣招ᒸⶐ对㛲壅䪒̄Ɍ㩴嵆⥼咻䔠䪼ᔪ⶘寚ⷼ垥圉㼆徯箶㣐ㅾ㋐Ճே枨⼧佉⫴柅榫庴ⅈḇ瓞㥬጖⋤嶋ᕅ䣼Ὤ⭼晥潳嚈ⓩ汰旯㆟炣䔯મ᜗什倾を知峪⎷汏㞰糎熋˼ᘁ勊ᚔ⳴ᬑ␒勹⿪垵ׯ徰惑纉咠ᖃଫᑮ⾿ᕙⰲ抩⛲ㄆᵫ䎵婉ᅲ猘◭捷ᖦ⪌喱⌼纙㛫؇妯ල∶剡᳷祶䪛ᕮ䫈健⇲欵朓汵⹊㑸啃╵૴旺⯳ᘗ䬀圎ㆪ斥羒穵ᯯྼნՈ䋎ᖠ䪘呁⧕樥⯴硅梒໅⅏穳瑕⹵攐䪷㍶ᝁⶲ媥⣍㨵盪㦅ド㦹勄祥䫞旚⯟ᜮⴠ噥㼒獥汋ॶ巩婰ॕ禕䪿㥞௯ᘘ⠠孱⩲丅杪羷繎敻珨এଂ昀ᐤ啣䨲怅⨪䊥֪媵慎ټ䝏空狅╈䭖ᖎ⣢坻圼焥ū⠅ཉ♵勀䚞ળ䘞ଠᙵ⸷ᩥ⎪熵ᓲ㥵䳍䵹⣒敽ଈᅜ牪嘛俏៊㭒儅ቊᥴ㣏q⋗嶲Ⓟ䖰䱁枂眢堅㟲䰾㰼営慎ž坌ᕾ匑Ỡ甿⑥仨城㼢汵ࣣط䝩慾㋎㕮䪥啇⪨坍⮂垁ⶊ䎥ፋྴ⇎浸磖䖓挚ᖾ玌咜〇ᬭ㌴籕͋ࣵ⹊嵷⫅䞴̗╀⯄ᓕⶨ咖㛌䛅ת忆᫏儷櫓⺊ᴕ斒⩻ᚃ䷰寍䌲涒橀䔵䯪᮶䛉ᕴ᫫ᗴઊᚽ⹂啵㠒晵栒⣶⣋㮸㣆䖎櫌㘛⯘ᘟ䲶儅⼜煕䮪⹶㣍屳㫖窇欈祒猩䗫侲墖△㫅禪氆ᙈ澰凷⦂ከ喼櫂哚㖆ር㞂枅⟫ἆ毪ᵾᓊ⵼ᬋ敋⩎唹⹦凕⅊囵ㆊ㭵筋浴䕘啶媸㕚欈ើ䯁᙭ㅺ燕पⲇ噐㵵Ꮾ橤બΩ㴢嗖䱼刵✉ࢅ绊㉶㧈䙶䋓浲䬞㘋㗑ᗝ矩息噇❨橫䪅䖫呀㍑M⓹㩄ઉᔨ叄厥䆲䅮䈋䚆奍ᦾ擜暗Ὂ仼䮸ላష潥䵄ᇑ䓪⋶狈偿䫒᩽勒奉檌ᗇⶴ峦ㇺ嘊㴊̤௎㵹˕畡ᜠ旬歜埡⹅斾㲧⑵ᙃ緄ᯈ癱廚ᵾ⫳旄፪喒ཋ᰽㽪厵䍋㄄䮩᭳仞畬㳣䦣㌡嘍玨僭⻺渕瘒哵㻋㍾ૃ䶀檭旺૖ᜣ⾞噖㲊嬞匓䪛ᳯ咵绋㵯窽疟歓᠏⽘墝Ω毅ࢪ䖵≍ɽ坝消筕☙䫪ᙄ⪠ᜥℤ嶅䑊⦄ဩ祾敊ᦈೣ㦧䮝嚳倖娙㻜䄅䊊⇴ᇏ歲ዌΖ㬈Ծ䪉唇丒囵☊晁ጋ焇䓏ᝳ㓪╧咬ശ欃栛爆吞䒀䍖巪‣睏⽱ᇔ⶗笄喇䨣呾ⱂ彃⠦傥်㋱`஺㋙ⶕ૟९ପ哜⧦墕♦磅༺ெ᳎磲⛀浦㫨甴樺埿Ⰲ峵㖦嚭囒玶㫏孽櫔涄䬏啎歬㠝Ⳗ巭Ⅺ槅㰻⃷拍ჸ৒ඌ㫷න᯼㗅⽚崅㟦痥֊䥖䩌潶棛㵱ഇ䅥⨧敇ⷾ塂▪汭஫槷罊᭿⫃敾ᄊ㗱உ哮⤁婙㥜坵櫫㗇ᝎ᣾僚嶆ێ㔶ᯪ㜀毨峅₦䚡∺▛ᷪ㣾⇅掏竗අ⪈㔞⵺帽㲪祕⺺摔窈僷槎↻狸ᇉ⭦㜋⸡弳ⷆ扭汒℄劍烴櫛媾泍א᭵០澰勓㝆嫭㯲᭖઎䥴ᇃ፨䜝ষ抃ᐦ䣚ᦉ㘆烅体䜷ڎྴ嫁⍾嫦䔱殡㔸⼉偫⳼晕傻壴໊೵⇏犓⛹㔯ᨲ㙬滚嵓ⷲ灅㒺ზ揩䃵㛄犌᛻㘑咹址氅姂㋚筕Ǌ晕֋ᓳ䣑▁曦甽⡨៉ⵦ卫㨒棅ᮻ准纍❲པ੶⫬畱殊㟃⯢彫㿆塭♺䤦○㋺໕卥ᱷᕳ᮲㒙⬥峣㾪積囊套Ǯ䅺姃畽櫹湈婬㗪楉唫㡶亥⬻憧㷌罶㗆ᵦ᪩㕐氍㙈棅唓⓶䵭竂畔ᎋ䝾囁ᶀ曻⵩尕㐿ⱕ堑⪈睍坻㳔姏⣿᧓⎀䪿ⵍ叁᠚浠吹⧺曭⑋䕗䋯⎸嗈ඏᪿ湖ᩴ噅൙勒䖢岍朻拴勎❼䷜䭦ᤕ啴寡喊氖嘞㝖浍櫫唵溏╸痖湓園淟絉啐滍勣┪晭Ы䭖ᧉ䅽筥孰㜞෬劝㧂橝冫㈄埕䱊㻴⺋㳵㧒䎎囙楳尞㕈檕廳㿦曍类嫔㡎⻰拂፳ଃ嘋婺㔘氝含≜爕ᐺ曶ᕏ䫴᫅⥯勋痚ᬝ㑂栭囃❲宍䄻Ⳅᚌహ䗚ᦞ䊾勧᭙䙐惁⏬◚恞㜊䋦嵠佲ⓟ瞹ዾ畄ਧ啮䗇汝㥽⤕ঃࠣ畁㉷ᅽⱬ竎㻈粕䓹䩾呏喚儍ᷔ⏖㎏᫺囂㮑ᚩ◿嬂㜞椊坶㏿㘍䧫楗澎竲㷛᎜ᛄമ橆ᛓⴒ唝⸗కߺ濴喈罸燁㭴䚽ⶭᬜᐠ洑噓⺦屍伜篕⮋䳸㷖▍㫴٫ᬬ疾檍姑化䵑㐺㽵搯秺细ᖅ✞洴㰃ᓩ桿❇㳸嚍୻ৗᔋ䣳৏獺仠娎⭋㛄漥刱䶦婁养᱔仮烷㻝殁磧痁䬏㕹氍᜷㛮屵៺ຖ⿬旲旇癴༖ⶁ歠㒢榹嚡⭉ᐭ۲佷㒈懼⻋ޑ仜䴰᫏㔕俌宛ギ涍⛛痴嬌ၹ䓏ຄ權ⵠ㬷㔲欋喎㩺兕Ώ⧗ඌ瓸ᓕ筪皷敶嬹㚋⡍峇㩆爹峛捖扭啾䷗㮈ᛁ帜ϭ喦湴嶣㴮冕瞜䚕ˉ烹篔ᖕ皫ᴲ㴔痔ㄺ唛㐧⹍擪⫷ʎ䍿㯕➓滛攽ᬇ㓝䣛尧⑆痽ඊ㙷䄋奿⽁瞅ⲣ⷗䩢ᖶ溙勃⠪泽儭䢔缍⇷篐嶞⻄昲婬番歓冡⫚䍽ᬋ㆖國獵ፇ䩺䪣昇᯺矔⹧志⇜再娺◔ᷫ⛶㯊㖄䚮嵙娹㠃汮垗㉾祵䏚擗༉㷹⟍瞕ụ㲡嬉瞙⬕坭⛺䕽Ҫ᲻ˏ➶ߜ枝⻅嵰篯䒱欱庉㸾瓵䒚俥県绺旚⾝曞嶍ᮇ㘣໧寗㜾柭ƻ䀄㘉篾䕕ཧ仲涤卑疙楩孓㼔矽任晗Ὠ➴ௗ歮✉嶨嫡搴沫味㑖窝պ筕ᖈ哶寁᝱ʰ紊婥盅濞ặㅮ䍭࡛Ƕ損䯱䍞⾂㺤㵡᫝疧楚☓㹌略眛攗搈Ƿэ殈Ỻ✔筫町⽏剋㺺枽䐻䄗⬊俴㇘᭶暾㵛᭪瞩倇埻㨖沍祛燔㌊⧹ៀ䵮⻒㷵Ⰵ垯泺婛㌆礍嵃ₗ䊎㋽࿗⩨绋綷⫙㕳栻塷╞刽厛憷ྍ䱺㷙㾉㫛疟笫短栱價⟔儽呫≗兌௻㇈ⶑڲ䘇㫥眔澘儺ᐂ簝㦊䣵㰎߱䂝獪盡絁㣷㜀ᤅ堫Ⱎ䇝‛౗㔏狲⯈ę㌀巀ࠔ㒣漫姺㻾睝䞛඗∈⁝峎ླྀᫌ㵤߿㓮乳吽ⷮ叽㤚猖伎矱矗彶㓅淊笓㙧櫠㐸ܡ忝෺ゕ㞌᭳巐澚⥼᷉窇癢歏妿⨇ƽᴚ䄕䀼䫳珕ʹƻ涁⎀ཌྷ氀㌏ㄡ縭ᬚ㤩㦮出篯࿄சત絚␊⚃剃Ꭵ᪬䬰䠁僔c檨㶂崱痽Ԙ皕⊨㲌᭦ᔕ嶕⊔味紨⤤ሰ⑌䎜䫲≄ṋ暲᭨⥾䝢䂛唑Ȃ䢺ᵐ刺墆⢉Л䑾䝪ᮠീ㘰ㆠਨ䯢柀䷞ధ梭۸䤤䁏䒶寁娠Đ壈⿡䰀稺·࡞䏡⢭ƦŞ޾㫺璤⪉㹥唣䶨ӌ僼潸盀㶐慴ᬔ䍰療ᵣ絈ഭؾ㑙㜭僲懵ƀ䨟ψ䐚Ƞᕤ㯰༧ᒗ࣑珃䓎⚞እᦑᰪಳ灢橩⟚塣⚱Ἥ僖ᨭࢋ䞌↾ḑ۴栜ᨤ㲰癥㛚㙪挫㨔摒ऻ⠥䰩䃙ࠌ栄᪤㈈᲌䷀䲱奂牧㠈䀫簪ぼ䃉Ñ᝗⸐㿬⸁䁣ñᵱℽ்碅䞏懾䋔䚭τ珓ỂᎨౣ交窆ᨗቸ䀳䤄竁ᶌ䬈Ϥ䑦׌㢰ᢀ஁㚄娶窫擝ए偮Ⴕ䱰ɪẛᏞᏚ䡔攙㾑㽧婠埀ɿ佗⨦嶈稥䓄ഠȠಀ⎁䠰企ὢ⒆䠭⑼䄇桩⊿䟘曈瀕⛃㔙媬䷥橖᳏⮡冠庺࡭༅ݔ㇄ዱ労歧⤢洸䀯㒎均ܮㅘ䛕ȂḔৠㅽ⥨⼧伮椏搏ፚ䤋吡⏡م桢 㥩㵤⬞妃奙戾䐋滘夊壁⏳歙篢ᩙࠔቮ䬕彡䖮⭖ᑐũᾚ憳ۻ䵩包Ş੶ಷ❤汈Ⱐ俆ᨦℽ翃彩㈳䂮㑜ᮬ㖲ਠ๨䓦ҭ校甪ᦤ恎璁䐄䜙䘂【㻽⁔▃⼊㼮䈽瑌Ⲗ⺠ঃᵒ悯䬻籘䀼磵ㇰĂ䟶ၤˈݠᵥ㐃埧⇀爑凱⒛㤔ୢ╀ď഼༐Ꭰᯚ刃䙫㞮ାᐣᆤगሚ▜㬟䈩槕྘࣠ᰠᰀ㣁䴹ᔢᘡ∵຺揁෶ᣨㅐɄୢ㇦ᑁᠤ䒪䲗ྶ燦䢨ÝȘ䇌௘抔⚬Ⴇ灭ᨷ㉑梢礍ዋ搚㊏དྷ⿧ѥ寐ᇀᑆ桬〠慒埵椮঱䌘♱稱ᲨȲᒩ䈠片ᾯ㦩硝⊒戽৛ࠬ☸璑ᱜ㟧⍬笳⤠敠悿吋揟ᤁ䧭ನ➜⃸Ǫ಴ẩ碳汆団Ⴝ⅗=ԃ碛Ꭵń䱈嚲㹈瀈ㄳ田੬☤〡⊊䝺ㆿ捔♔䲺˲㘗壀‐ᙆ普થ䯃ါ⚑䧒捜➚ॅẤ㑥䘠ᣀࠠ怠琧䂥1籊‧㺩Ĺ↊Ӏ丄৩䢳ㅆ繠᲼␈怬ј冠各♺ଙḪ㔐檩湅烇✚⊺晒#ᔎ䨜挹✲俈๪㻰宮瘶灦粭ኺᦹ㊆U䧯ზ❔俙ᬈం݉平ˆ䕬䪻ᕚ䰡攀䨁ፎ❤䷙᷊㈄碫⦹ۆѬ⣖㕔ક哱ਖ卿䝴䶕ὲ㏴橉甪ᧇ㱑猾䵚᪒ӠR࿳乆፬ᖭ牛滏甆⧭䣂♽̢䂒㜠಑䋀几#呿∖ϊ㱇⑱庨ㅧᲴᬺᒥ䢅傰␢䢥ᄔ⇹乾僳吠⡓འႤ䴢怣㸾㓣␪匵इ౎ỚԜᇉ偸校Ỳ湓㙔ୋ夋ݶ渦࣍ཧ┼㴈ᇿῠ渠缠䔨ᰂ⿤ⳤ䁟匲ƙȜӧ審奞ῠ筩盀櫣ଡ଼㐢⁆灯ၱ䆛ý䙶㝓୿Ԡ嶝狯㞌株ⱅㄙ㴎ȅٚ㰊᱄戸琜ः夰䋬␣簧᚜⳦姉㍒朅䴲̴Ҭ柴ྈᮧᶒሠ⨧⠶ဵࡃ努果䭋ᥗૌ棰㫓ጜ嫮ઽ歓༿ⴌ๣㏦暩Ž⭖㠰⛰⿓櫡绯༢沌ດᴘ㦲墻䚾䵔䆠̀ຐǰٛ橂䆿剗篮ᓿᇰ㏒琠ę宸͚Ғ㔕燾䈽曡䷱ ब溹䱓愠烬怤⍟亁汞ၓ叛ᅥ๽Ộ㎒ᬹ癣☆ӭ঺䧻琿崙ᨍ灴某;׺㪔眱紃籧┦ऺᣪ暊ᐵ渮㎶某ஓᨔ㞌烪㽓᣹˯䜹㭚᚝洄姩=枅俫᢮ポ䥹䫓㖆ዮ㖻娭嚙ᴛᑴ琈ㇳ䲻ᷰ㶼燱淣ᰇⶑ澾漈㻾泰≧㎃䜟Ûᮖ㌄ᠥ哓瀇廮玻筟⼠ᳶ掘䃉ìĈ̮ャ྆⒓瓥凯籅䝟ຄ˸׭㹉极፠峮㗫⸥儫⨆ς䡽㪾→䌕؃栬ᡚ侞᭲㥼站癰⳧橃箼㝒卉䤘ਞ珒瘞䶒ᥒ㕔搹䄓渐䏯š䔩犌暚⇪予籸ýᨄ広ࡉ幣彡罬㖋䈹沊ᯗ㈄ӝ䛊秼╀䯸ଔ〰涛ᙧ巢倦紮㍗ᑧȕݗ㝿⣍坠棎䟍嵛㰮ᚏᗲ⮙眅Բ⮚喐ᶵ巓┮玅稛ᇗ᝖声㿄僸⦛଺㶁㪕㚑㟛䙖᮫ˠṍ⬢磘ч拿䗸ᰡᙠ⸘怯倵⽱犝㘚枩吉ᡘ柚ட溮䎏⫹瓭汐㲫⣞橍ḧ㴗ⴎ㗰៝惦滋岽枌⹱癨浧厁凃嗑䕍宑䙞䱬勮␤棏儠㝴孒䰂瘲㵫₷娬䉿㷹ῃ䃱ऱ嵄㔋㑸ᢍ埃ⱪ笣䒷ⷔ㠏㛲⿓匚◓ύ䭋癬嫉墢稙㹫દசᕥⳙ᩵拨ગ௻ᛊⴆ৉㢒榠燫{䵏㴾ֱᵵ旨㨆笑㣐ᮩ㨷⼣׫⒓瘬∋絻ΉΔᚸ㸑㪗ᓉ⽎㬐櫙䶓夶‡呸Ṙ撌ӡ➟名曛仡ᵒ㟨珙縃ᘱ㩏劤㬫Ẍ厢禾㺆᜷喼䓑㽈揰ණ笚欮朖⃜妜ਨᘜ䪱䥖ⱴ姹㥀竿ో缶烎฾ә䏉ଗ伐䬧孝㕛欻彻㿎哽ᘚ㘭ൻ懲禀䞃㋗㖜穦暭ⴭ浳㸎䁋秜䛙攢⫐步⬘ᘒ䮰垖⽢忹㭲紬ᇫ嵶❏畼槾᳞惮亡ⴳ٩ⱦ榥壟ⱶ秩殚时済坼ᦄᮊ▦㶩埛㚄娥活⊵扽᭡㍌敽⨀妚泲旀⯾噀Ȗ᭹㊝ᕵ悋൶䰥㕻哓喑勾嗩崦噞瘂嬛岀灶崝侶冇:拖䶖▭廎娘圊瞐ᢕ㷟⧵湥ᾶ㇖牿糗ᖁ挆伾搕噼⸚岛Ī珥傋䵶⇎慼ӑඁ૦仄綣㰛⸛吽ズ瞆䤋֓娕湼嫝ゝ侍䇁䬤嘽矮孩㾚汬悎杷ㄗ⟴ᘅ▕嵴䗺⮬✄⶜᪎㨔矚枓㑌皣Ŀ൝溈೸笕ಽ⠰澈嶤㵝㡵䓀呦⅁琣懜力愌䳰᭴䙀涕⃣ヂ琩䉣ౖ桻㠤⇐坣䬆䖻掽⨈溁尵㏄ܭ帻ᚤҍ⠥摙⊂⋥㧒ᮕ曚凑嫃㡔澱欻㙦⅃暹丯6ᠪ⨎Ꮰ暏໩徳㻦燤㎨地〣屣ජ‫戭炊猨ႄπ֠໶ᄿԠ撝媠屠ڭ〾砬⑵栗䎊ɧЄ技⅓ᚤ犢㳻㧟㪅ⓩේᶔᔉ⻉彊㹆榵弽⃗⪧墽姓䤻䥛ᖭ௝柠䵥忓㌺ᵭ琠࿠乀屣㢡焯✇࢏ࢦ㝦₹奌拭滐ੱ御紥攭ஆᩃ䶣灎㝙ᝄʓ㛲ᷭ窨佖犣㳺ᇚ઒⌓⑚⮩㚂沥庎㯽⟍牻妕஀䆧⣚䪙✏ℱ宪✥ชՋ㎆拍剻䝡喏ᳺ䒪䚘⫿栶K枢ₙ嬓㰲᷍杳垦㮬䓺䷕Α⌓ᘕే㞅桲䅔ոӰՀ䕇ઌ箻╞ʚ眍減尌㛌涵尻㓖晠ͻ⒑暌窥㧝宙圎淭尛㜤渽尜㱎嘍尠㯗客㎾権〤Ӥ䷾畐省汀ַ⸈ೱ䠀壗掎僼墥䞊ᠮᶾ⮿㠆淹墓㰖曍櫻慧殌☤淓宕图涡ᮯ❁氲⸷⡮碽倳䰡䤎䋿晑枒ӹ碞㮃㚴瀃媉ࡎ筰ᅛ࿖玎嵦緗㼲仪淂宠睑䷳天˶敽硛ᚗ⒍໿繞ល໱ဤࣼ目渑混㥎猽么㐠ઍჺ㇟஀叀ಗ缍ㅌ亳妷ブ抽忻檖㖮槾Ϝ␥⻫Ⅺ恒ᛝ淋媇㈴愍四⢖煙淸寚㮚䛿ḓ㬱㙢•䅔ㆸ᡽叻ৗ恬ᏽ敝ᮑ演帕࣒瞶洊ˑ㟵ហ஡㥠㞎䑦粠暄糳碝ࢂ៥ฝ嬗㙢ྈ㜐ᾗ繬Ⅴ悢䴾仮㶣⃃曜䂗墎þ秝䎐眖䢭㯺࿛瞛㈠綡⡵䂎䖛嵢و᯵巀㨖ᵂ䟿⢯ 瑏㶨篑䃡潓尓ㆸ硭考甖䨎籤⏓枟园熣笸矸䱠΁ம摽弽Ⱇᨏ碼沤瞇ừ巊尒砓湪墻Ѿ懿ছ㩱羣䯸♔暖ቐ䔺篪瘣溣天༰ເ⹠疗尌帽ߖ枎Ꮭ綤㬴䁯泡姜㲡白⃛外㠌叽௘䀻ȝ巉㯶㞽澳実㜎琝棠䠠䀎䯿翟⚐țↀޚᅠᾓ皊㯾浴៛㾖氌糾ᇟğ曾縁㪤གྷ渕彠篰䡣岛᎕怏ࠥ翟愹Ừෞᶾƫ滰㹀瘖瘝俻ਯ䓬ඪ翝ℚ−䎯⁧朹乐㸾勡椄ₛ弖#▂ˤՄ݈Ӡᵠ䒠犢判␬ງ†縏ₔ六Ɖ徨ڈ澴ᄛඖ㰍簻ߙ椱⇭ϟ筱癱泾ᤨ篁汃泚ఠ劮ỿ䢟䲎ማณᭅ㙨᳏屧㴏娴ཛ照岳⼣㒫澎弚綻㞢漗嬴ܠ໤╀⒖Џ㾣䨣焙琷巭⁴䁠 幱ࢤศ⾛ූ宎篹粣澆✖碜䝰ąʞ?㐄᛭矀昖⯀倣⧞đ件縀笰瘰῜ᴉಱ棦㈛⎖䤾㕧ㅙ⚞ᇵ巘寯㘪㬌㥨籇ⵃ奻ⲗ窣㴦撛⮛侾⏱ጣ皤Ⱥӗ慞曍埛મ唼橚篞஖凤䟳矷澊ʠ৞猄㛀Ⲗ䂽婙堦Ԙ৫ⅵ⡓໪Ფ䜸焤ස塨㚮媣略ဥ瞛刎᧗ޣཤ伬㴸瘎焳埀侯㸍䱙炑殈✖币㫧࿶Ề㳸矨礃泚ᬜ⧀቙牟䄙䧩揘⎞䇓洿娌֑橐๧乪眼ਖ਼Ҥ⤆✀ᐈ⠊ᄱᱝ̗㱀Ӱπ஗ᒡ┽矛㎖桷掲䟓࿪Ṵ㥔൱檃嵧ڮ⮡ᩙ⊕瞘簱塏㯶⚒䀯孄老澣漛⩮煘㥝劓⤚ỿᆮ⟒璑∯ΰ盩澮䟇ޗဌ殥並䀯搲ѧ䞸ơ⎠Ԍ໶ೱ猬㈠Á㔡怫Դᨓ揮Ⴄ©ͦ㷬ହ渠Ⰰӯ棁፟ڙ+E䂘㭭⃃æ㴂ո᭓簫栗㷂笺坓㮗ᔙ〡❗ဋ౬Àז淓䍛囮䓮ሐ䐪࠮Ț㇟Δ垝ẽ寤༠׳澕懯㌉⌦ာᴋ槼ਜ揳侇᳭崔࠹硓樠 憽䠢⺞䴒剆㐙᭙俷ᵜ㿬盬擓妇઩ᖾፘ溜䴈с㐂枾䅫ᲆ㽌疹烴ᠸ櫯ᖣ死嚛䨬C㏡✨䛛ẖ㽼༎沐⾇绮慭㢃勘崒᧱ႚ柿俎Ắ㮠๙朑搷䈁㌈ഠ喧ᴓ䬏㫔ៃ㞷ὸˬ禀᥈㱠⍠䴠⯯⺘縲恒⁝ދ凬捍ˠǄᑔတ桀殿ढ废䴊؉珧枾䆨Ⱥ䘁㟸ᔠ⢳Ḁ屾䠣产䴋㨛ఛ枇伃ẜ㿁ᖠន啰Ŏ幃㣞嚪ጅ᧩玩ូ⹋᳞㷬童殓炠ⵠ瞼睛ʩ匁᧷吾⠏以ʞ㢌綑浰ၛ໮ℎ᧻㚔̔п㏥䞺砘ᲂ㤳㶥窍䰷΅⼢㘤↛桫昄৙惜Ǹ廒㾼矨摋匇䞖ᖼࣙ䀤⌄䗤归᝺䅈嶤㵳ͥ朐ᇐُ⮼䖡ړ包ᨘ䯣ឪ⺘岠Ϯ㟥碰ʷ᳖䩼䓟斑ഓ樚䯙᜵ਗ​姏椙羫䕈拏䩾櫝⚑挑嘑䰚桊⺏ 㺻㑵樓䘇协椼歘纓ဧ昕䯯㮖⿵̍岒炂搫殷¯ᒬ㳟繕ଜ☌毆栐⸢御Ỻ犥綩糳幁⚽‥亞ଓת䷓灧怷溙ڪ耉浐ⱷ䉏䑾䣙㆞⌕ᘈ䒊ឦ慒忱㻂ࣥ桓湷䏯ᮼ૟喚ᬈ☉᱒垷䅊崩㬊璙汫硗߮絿〧䚒欖◺⑃瀽⻊弩㳜炭畫哐࢏絽燝Δᬈ姨氄㝦⾿Ჹ㭘瀺ᳫ斷塎䶼泛嬐ἒ殮ᯋ⿤ⷙ㯔砶看秷◯㭼卡䔠㬖滿ᰛ圷⻀廫坌ࡶ欋猻庥勽絙⑚礧ᘂа㟷俗ṳ㯼皭撻竗㕎䓿⧘ඝ欏☙ᯔ枺滦峞㢺癶纻䳷⿯㹿᧛纞ؾ旷㏇ឤ䙼嶓㽺緘溵䋗桏㛽惞஑ञ⸓彨ᐃส伀㱨矨摛在࿖⽿招㶔䬃痪⯊ៜ垞己㿳Ӵջ涀䇎᫽佝㸢⬚ผ䰌㞐溊怃㯊甹泻卷㒏护㇙䎘⼗Ḝ᯲㝝⸺嵳㣜緅擛䆇懏⛾ⓘᮚ紌昍㎻㝶⺹忭㵷㓕篓竑于ཬ㷙兙嬘⻄㯉ア漜弘Ķ练᚛搳᳁䏞窟䲍㸍㧫Ꭰ澸嶇㱊繽橫䈇ᙎ淽痚ᾝ漕巣㰃㜦⹏徭㷆笊᫻紗箎ⶾᷜⶐ猔㸛ᾑ矞㞍Ḯ㽃㷝査䄗↏繼ϟŐȘ㛩弨ð兎怌㯧㟧㥤㥸栿找矘枒Ԡ緲ᯎ短⺕弾㱆瞝歫嫗揯㞼⧚瞟㼛䨄毇矞漧峩ᣂ栔ᖻ䤗ត忾硘ຑ嬎䫢߈ཱ䀥幰縡磝琧䅮㘾䡟ໟગ┬9よ¶眸氼㵯㮎章ᨠᄾƮᗙ䉞⮟؋毤埸β山㩮穄敛噷⡝狛㞘㼇ḗை㟤៺帩㯎籽懛憯൏⣿ⓛἭ⼀帙䠊埸ᾔ开祁羣甛瘗∿᷼沝ᄖ紏帓篁眠⿹崖㮖煝砛䬯牗渾撝ञԖ挷ޥ瞃侘㿈暩睃汧搳䁑䙀悘䤗ȆỶ⠄཯⺅∈硁碭泛是涎埾痛㤛爃揶㮻矤Ẋ㳳㭁疍恇䉯᠏㉭梘羐戌Ꮿ簆྾滂㶠ߩ罵纛绷撾Ԏڝ℩ᴝ䔄ࡌ侀㻿嫾産瘠㬻㸏䃾㲟⮝㈅෶ߪ佘ẜ㳃㦎牳畫瞯廏䷼ⷘ㾞儢䏰ࠆ朽ᾧ嶔祺珳榧堷×翽᚝Ꭲ᨟渏ᷞ⍓ᾶ㻫嚢ඳ湸䋯䣏㉜ચ⮔⨉䗺栔྅Ẍ㾌籙睄྇槯ᐎ畟ບ㞙䴏搏㰉垡Ὲ㹏ᮞ盭琛榹䘾ᒾ໻勗稜◥搎ཀྵ὞㼗⥅硃旁ఠ⣠喢ຼ窛ᜆ滪⠚⾐Ĺ㱈穂櫓畻端㙎ᡟ↘唛ؑ帞宣俜徔彂礵皓秇嵗嚾坟媙償紉渀ఛ俀⽚潯㼯㛫掷䨧侮὞俽瑇☁䯴枰䡝၅嵒羹瞡澮䧏䟏⃝ᒘ刢初痰䁯垺Ṓ廇㻪縫枷摏硿䕼䲛烑⬖帓䞽俅ờ㵞㺊畽淋忏✿㣾Θ᎜ผ稍⟃㜲弐㵔耑熫淇烋៰Ἶᖟ㾜眅⯺殨倝Ṥ浺秺炳璇敏᯦䗜榟⢣礧牝偧※湂弗⻍筻橱猇湿᧿㫜洕✆௸垸潇ά㿦筞碻緧犏瑾ᙿ篜㎛紈爰⑮余幙屜籅痎溵厏擖亿䦘↖ᨉ剒矚瀎佃ᱢ䎠ʜ̫峗〿㯞柹ⴜ⨇尉㯸濧漭嶿㻉翓悗垯༎緟䷙༞∖⯤砋佟䀬⽐㯭石檛儇᏿篞缚⸏Ⱁ瞴悛弛࿑᥄֠ᩣ䬗䏾Ⳟⱡ䈒″厢䡰睜囻㷀礍翫殇惏௿䋝᎙弘縄渓矘濏幺㻆箵琳灄ᚏᝠ姟㠧䀅ᒁ㘏ၦ῔㽸緟㶁೔Ք˷囎汀䐢朙尳塐搖睄㸶帩竭簉湰㻀䬡ၡ応䨑8呗ྰ䢩↙ũ磗㭇憋䪿窯ઝ㎚樗᰾挹厥坾䀮䁍㼀Ç楯湓獞姞䒸娞儡⟸Ⴅ埪䝐⇪ּ獛祷䜻῿滿玟缞⎙߼࿍愈㼥碶緵穁簩徿呞況⏝䯍怢Ἂ࢚濷⾚ࣥ罗㜷振稏使⒟⾙㤛清௫矂Ὶ溧㹔竌穛憻巗橞ࡍ忙䀨侑ⓢ氏〬☶嵶̠͂ޫ䋷獎姟甜℥爬⟬受ὁ῵䚙缩砛簫礻ⓟ瀘匚ؕ㨔ࠈ⾢乃㾬⋏㷽籉繏刏ʽኜ᜝☞瘝寡䞼ώ弐練篝炫潏愯⟾㦝䤚ᘖ縒䟧砙⽪徚翓砋篳樇坻耏玜捧撜З昄瀒㹗䙶罝翘留殤㘛џܿ៛縐羆毾௛⿑潴㹾â㇃测俷婎㩟叟⸕䐓㟴៦埙溝㾵㫦礻洴Έ⠠㨠╛ʨ䈮䉍僌德幒绸絇ྃ籗噟仏ᙝ⪚弙㼈Ⱍ➦㾈廮綮糥礘沀ᚏ敦Ⅱ㎝䩓搋᯽㯗瞚惿徐Ё䩏歧嚏ᙟ暃ⴟ⶯␝䟯⿜⾃䆎繜筵焥砿毿㾎⁝䮝瑉愪U緹㩗儿⏄砧畃給ᇟ墿᳞㙤戟刊揶濍㝕ཀྵ簱總炗籷凿䥿撜斟ḚⰋ௷栥坺Ộ綆秛㼢སᰗ፠瘌欙‧Ԗᠱ促ₕ㹢↹缀̿摄Ꮏ䵠⺟壟簗᠍縃硺ཁრɸŠ䒤๯妀℞牝嬛ᨭ倞㡑∥坆䄤罷礩Ơໟ板Ԟଜ䉢㨬㐾⿬志矲纇Ɔ緥猍敿䌏睎瓌⸟䤙堏㗨⾯忝է翄縻ㅨ 榃䁿㷴ὦ嬘刌࿼⮤圮忁綝㫘㲽縿翷䒞䃼㶞戚䠌ਗ਼᾿㏆ṃ㻳窗移懿敟囎牽䲞思ฎఙ῱⽨忽縱税盯擏峷徟㨟ㅛؙ✻縛紣ⴙ䔠ㅛ縛⬠‥琘䰚Ⱉ悡䔙ఘᛘ朠Ⱊ䴚☛㰙倦倥ⵣ倥〦㐘倦溚ؙᓙ忙塡‡朡҃崚ሒ࠘䏻ࠛ䣸堛஘✚⠚夈漺栦⮚籣ᑠ匢⤠琠ᢣ㜡㲣ᦚȘ৹堥⤢㠤⤣㠥侙ሚ渘㚛渘䎘眙ෙ眛箚ᆘ᎚䀘帛䀘⤛娙厛耙☙㎙ഢ咡嬘尩䔡缣䞡怦犢ᤢ㐤⻙洣ഢ㹛欙㔡㷫ᚢⷢᩘᛙ䰛㐚ဤᅛ㬙ᄹ员ὡ氥琘丒Ⱒ䤢⍘ ┍)ᵰ˛綸籐ɻ粐ϒൻ絺䳌緛緂̵簧絵㵉ᴢ氤ɘ˘˭ᷦ籠簸ʴⶍ液ʤϩ嶣෸䷋㰷絏్㸓പɡ㴴㲍粥㶏糄̽籿綽紪粽綹糿糅㱳㵴ˈ練ϛ籄綗㶤ᲢΛ緰΢А͋綘䄱₁䷸₦ɰȊᵔ涇㱈Ȳʩ㷨泪Њ峩㴲㷷㲕締䰶Ʉᷴ₇ƘĶ細粺⃖ʗ崪㱷᳤ˊ̈́ɋ嶊ʹ綄Β紺Ȫ縏㵝紿巿㲝緥ഈ糿嶫ↀȶ崔Ψ,ȶ尻汞˞ɢ∀₄綆籾ɳëŦ┣අ紐ɺ৺紬紓緀ƌ籅඼絼籢∕℉⁽×ű⃿帏ȃ籺ࢥ粬綳綉㸕ℷ泻汄縏ƶ䅦▆㸑ϴ⇈ᳩʌ絉ϓ㷨̚綆̷㷨渖ϧ糷㲷嵌ⅹˎ淢㡘㳢巭㷣嵱沙ͷ糙㳲籯簹緛㶖籹簿㸒紴Ⱥ͍峝糺Ɏ糪緤籊絀õᰶ巻緑ώൢΑ䵢ЂΟ㸎緵㵚℈䳛Ř㸈ϕ糠簪㡭ΙɸϯØ⇯Ż₪˘䱪̙഍ˀ=ʇᷪɥήА緊ˮЄΏ㳅ȣΨ綏岴ЅЎϝ紟綌嶼ʤ簤縑恦̘糓㷝ǀɺਂ䆱⃕Μ⃵ϊ系糀㱓Љ簯㱕ɰuώ絬效ʶ᷈ɤ泽ɝ˭ɒɍˆ練㇋ȭ₭㱺ॄ緘¢↘˭経⃻̚౰㲝ϲ綮絒紊ϯ岴ΧʎЖ綴ȵΟ糈㲜䷇㲱චʀωX絠̀ϫ簤粼ɺࡐǠ̛縈㷟㲹͋Пಛ˹ζəʺ₯ʗ㱀縐⁀ȗ䲖̘˯Η㳏ʏ˶粯籖納絯紏絽緒籝絟˩嵣̅Ϯ㳆崵̾ɹ巻ḇʳ浐ʸ籂Ϣ͗˓縝簭ƕ⁕Γʳɪᵛ級ɢȦʑ̃紥粔糿嵳紀ǳ絝Ḍͩɐǩͬ汩Ͱ䁨䎉̥緷嵥紎泠ǔ縅⇛紈䈸䐁Л紗ȭ˵紾絏Ώ䇏Ή丂㷭ʘ㵶ζ簿ʘ䊏ɏȫ細䈈䶏˛ЏϘ䋄䎿З峥ϩ籅ʄʣʟɤ紟Ύͮ籴χ͇㲎㴠̼糯䃓㱃紦ɢπ䏕ɐ䌢ₕϴ⅕ψ䎩浬簴紉Ќ縁ʳ緁∌䊵粰ǫϙ崟層浄組䍔䶯Ͼ紸Κज䏐\"䍑洡ᴆ㲒㲷籴浂䍤ɿα糿ϥτ̣κΣʅɨ紧ϛ巣Ɏ㰾˃ɠ䉺৊䈀ʄ沢懓ɺ঒䀥⅁᷌籒币ʉ䇼ⱬȷ浔ɫȻ縓䳿峔縈䆔紀Ŵ簣縘糺䋚䌅ƘsϕϬ䎎ൂϴ₯䆄㴱₊䎬䎛෌ɭƹ∁̤紆䈶䌃ɨ䋡ᴶ䐇ı↬∁μ䏙粬А䊱ͳʰ䉊籰䉅経䍦䏮䊓糠ʦ䉸⁷ͬ糠䐂䀨ʎ䌮䋎籜䌰Ü䍇岦籤淶䌢䍒Ϯ氩洂䋇᷒䄙ς䉽Λ啗ƥύ絥ɱ網䏮А籧Ⱥ˧΅˔䍇Ƀʠ䐒䎎ᷞ糺⁺絾᲋糰ø₭ą4丁ωΪ䏪䈷汖䉐Ǽ䀷ొ紩ɫ氩䍺䋚緩䋉˾έ㷀ąưͰ䋅緌䋌䴄渉㶄㱌ɢ‴粚䐁ϭ䄭䆻粁ᶨͤ䱬糢̀䎕ɦ䋸䉜縗ʙ巨流䌈̤̋䍍η屡䉸Ϭʝ䈐Ш䏤㰡㷡䊏ต䌣ඉ䂭䐂䌴䎁䎴䉲䏏嵎ɮ緎ɱ䉇ʒ䌠䎔䍟㷎൦⒜ḋ粅ണฐ䌽㳨ᅌ̠懪⳪䏦䊬䊠Ϡ䉺䎤䀽礙縝䋆䎞巙粦ഔ泮䋰䉂Ϯ䉸籦䈺ℇɺ঺䍻˹䍺䰾䏌綁浙䍁ȯ⁭ř䌎䈳縕Ņ浥紼䏐䈼絬䏾䍞䏜緞䐟෭䈭Ჩ䊷Ჶʢ䋒ϴせ䌭䉻ʓ浜䅢䃭㳡䈥ʏෘͧ䋍簣ḛʴ䋒䉴䍲䋒䏿簴͒䏟˱䎒䍃ʇ͙ᗺ᳦Α䎼泿崓硩ʡᳰƤǝⳢ䊎䎌ë䌝g䐁˨ΚЁʛ縁Ό䌀˄籧䏎䋿䌋㵿䐏䈻縝ǌɟ䊟䎓䍖䍼愼Ƞ͹䊷ι䋝昉Ğ̟͗䊀ǀ≀⊄淈᳀⊀⌌糦惓㵁ᰣ䊝䎦ᵘ続䈶帀∢Ͱ⍦䉦䍾䏪注ᴽ&䊗̎㶵䉘䌲Ϩ泇䏛䉖ᶛ䈡䊺‸⍅巆㲣᷄䐐ᴦ㱡籊ʁ䊲䌍䐁䍅˲䏴䊺η䉺Ϊ緧㶠䈽帝緆䌯䎨Ƥ䈁Ɋ䋰Ê䏓縈䁟Ĕ̠⏴↭M渊ᵭT絥᷋ēË䍐䍉䳣䐇⁹䉱䀽Z緌籬⊌䎮䌂ϸ䋜紦綾㶜䍘␘䍕䉉㷕䏛͘⍑洱Ⓜ䉭䉇䐕㸜⏃嶴㱁糗粽㶁紗紞峳岮Ȳ䏤̙㷿ʑ屑粋巑紉紲⌁䐏簼㲿粑帋帉籤⎽䋷䋟糽䍎㲵ɚθ簤縈⃃Ƅ岳̞↠䂴⍍悤䂊≊紂䎥籿ℽb䃕Ŝ䈁ʮ岥䉺࣐䕾慑̨̼総䋙䍳䊙䏮䉿䉀䊙䌵䎗ʈ⎼⌭̢汢≜⋾縞䋢汢⏽ᳬȴ䀢⌷絭䉢䋖⏄岂峢⍗縃崽㴳峂⊚䍽㶔㴇䎍䎮緯紺̽䎩嶱䊪⋣Ƞ䍪⏄⍿崼⌇㱵䊜䌯Ȯ⋾㶢縋ˇ糠㸞⍀䵦糡՛Аᷡ⍩悮⏡籮⋴㰳岁緞巂⋎⌯粍䈤⌎⎬㵤⌾⌹簱䏧̄ϔ䋇˄⍑䍞⊻䏚㲞⍂㱤淁⌞䊡⎢䏠䷉⎅槗³糘⌘璹⊇䎾嶮⌃就⋮⊱⎗絎∱紂⏱≄ʲ⍁巑⋴䌪⍔䍽䋾⌒䏗䊄⋩⎓㰶⍘䉤泹⊉⋕䈻͌⁵⏤䌅ĔȽ示䍭緘⎗㲕⊏ 㶐岃币⋁終⎱␙∯紥≁㸇䉁帎⎧ʑ≷䌧㱽䈩≗䏽䎩⎅␋೦䎨␅䋷ↀ䎥䊈䋞⊆Έ⌆Μ䌭∰䄕⏲Ͷ⎉⌛䏛̓⎕⋀綥䌃₡́⌏浳⋦綁≗糙≍⏮⋍≽㰥⍊Νͮ̽≎ϥ⎾⍅⏽≪⊅⌔䉈墑䎭㳓㴰≨䳓㶎洃Ώ䁐∴䁘ᱣ⌹ˣ⎹ɤ泄Ⴁʃ⋕糵⎡⋍͓≏泻籵␕␀㷇⍭⍙⍁糊䇗綽㷔㲍⎫∧Ƚ⋑∾≋⊹縑⋎ʋ⋗䌋⎧䎹≊紟Ǭ⏡⋓㰡ʁʑʼ䎨ǣȉ⏷ˠ≌⏙糗È⏆Λ⌵⌈⎮洇⏾㴃≸⌰ǀ⊘V˽₃䉑ᷳ⊲ᶁ泀͢⌁⎓⊷⍍⌙⌫⋷␘⎥⎃㳫∱䎽⏅̮籾␟υ㷱䉝䍎紝絠䍗ˀ掃䎐䍐Ō⌓䍖ό⏏⋷ℌ≸⇗Ϋ綻⌌縔⏬⌰䂒⁍沓䍖Ј拦⊰̍ǘıℸ挘戤揓䋺縘捚㥌␓絫䊿≄簫糎䌄簫糗ʎ䏘ǣŁᴉΙŴ挪浬紅ǭ䎣⏒ಔ掜䆀ƅ䊑̿⎥綠揕␔θ抏䊳籄挙緬揯ò䃿屮涥縝䋚̨䉢⃦ൌ≱ͽę練緬⎭ƆḎ䊎䏄糐ƌ接紜搊ᵬ戶屢搐䐄揂扂戼按ЀK䏷 ⊎籉∫㸟೐à捵⋜⏵⊺⇒揀挹⌜批␓ಂ技抓⌷⏴㲗簵悰掂⏷␍⏫巰掤⏤⏲䏐拋␗⏅⌯⍝䌂䀼⊄浮䎚Ɇ⋳䍗ʡʊ簦慅䋾䐕˟⏣␟෪扶≧⌒拧⏴㇪拎淘ĸ䉀挙ఴ紸䐇⎀拊挱⊊揲嵷␊扰扒⍨綺捴䈪⍋∺㵱䈯≑䏝≴⤓İ䄥紉ͥ䎜掋䌀䉲縌ɭ祏⏦捿⌼扠˘戸抎䊴拴粩泉䍶䍡捺䃿屭ೂ掁΁扺স䋖捸䌆⍣⏆搛␟ಱ排扶Ϝ⊺⅑捖⍍稅᰸䱖扇ḇƙĩ扊損㵮⎷≎⌊拽㸂≮ɥ⏮抷䏷䋎揥⎎戨拪紡揸掬⌡抺⏬⏁Ɇ承⎷̡掑㴪䉈扬ǘ嶂ĩ䋲拫ɒ抜綜䍩揩搆扇縟⊝ᴵ揓秆㵩报₷Ω捞糕扉·ʖ捊扂␓⌰抮按报⍮捑⋐捼㲗⌑⋽⍚挐捗䌎抯⊨戬䎭㲈挥拈掎䌡掌,⎢㶻䌅拻䎥榭祍秕拑捯̰ţ戣-捀䳇涭䎖⊢⋳泷凓⍉揙⏉戫⏭揎␉扫⌹拗⊽⌍扟粐抎拚扽抚戸綏䇴指«ᶙ絥紉ₕᷴ拹↬扎㲬⍘挥絸捶䋤戬紥捤托粤搅␆∦紶⏨渃扃扗㴰ŧ捑涁汶䊇⌙淇抗⌮Ϸ糳挓⎙⎊拓拱⌍⎎⍗⊍拟˟絹截⏹拝⍽揘䶸糯戳籮↸糏抃Ό⌡抴揿∹ϲ挛∯Ϲ渇揖⋧护䉲㷿挽絏淘ⅉ䍪捖搟扌屉揢⋉戰揷搗綮抎≑⊗拺掍捎掗∽抽䊯扙絑䱏掑䱐Ꮞಏ掑䲐፲煑ɛ捋精捷Υ揎䌿捫ε粣捼≑掠ሡ∤䌶按⋍Έፀ䷋㱏⎇挙൸ኧ⍳拠Ᏻ所ጮ拀ቍ拗掀ኺ搓揫⌰ᐍ掫担⊽捝⋰Ꮩ磙戯䆿∠悄㷤 礄糣Ą泓㲞⁥粛⎿拱捿挂㥘ዦ粛䋶⍪ʞ⁏⎅榒䇝Ŝ䅒½Ŧ涕掚ौᏘʌᏰ岭扷搀捭捀ኂ⌤Ꭿ緗扤᎗捿絺捤⌗≰፫扙掝粢居絋担緋掍稈縋揊᳅粻揻括⋓㷭䍣揾沑㱱损⊧抵␗涩᷌ᎌᏜ崡⍧⌸Ᏼㄼሪቊ恌ኌK縌ዳ淊፠Ꮽ⏼ዷ搘ዜᏓ捍抣㳮捤ቐ挫捷䉚扢Ꮔ᏾≩␔䍛泡捽Ǭ⌾揯␛抠⍌⍅↢沔ᎅ承捵䉤泏䍟抑扇搊ᎅ榴᷸᎛哖፼ኘ፷戮持絺ፗ抜Ꭴኬ㸜ᐊͱ䈯挢ቝ⌦ᐎ扈墭ƿ⊀恨ሡ拨ጯ䍅₱⃥䏬ˬģ⋆抒Ꮯ␟ඖጟ≪ᐃ⊺↴ᶞ㸘挠ዉ㵁ቩ泭⌀揊扷∤ዺኤ፰捚቎ጱ䋎ኰፄᏋ⍢Ꭿ抚掝䷁⃌掛搆ፈጶ᎞⎥桢嵶ᐒ挰ŉ዇᷿砮䆊ሪ㧊⎄㰺ᐁᐖ挱Ꭾᎍ⍮፱Ꮝ搀጗捧ˑጚᎩ嵰ዴʜ䴐Ꮴ0䏒෥᎙Ņጞጎ綒ኇ帉ዉ኶捌↹ᏻć経ƭ秬ʖ⎪ʳ挘㸇絡⎁ሷ≭掺ኮ፱⋙፿ʙጀዥ⏤ካ报Ꮢ䎑ᎄ፩⏽抅ష΀␏拆Ꮰ⍛捒Ꮘ⍱搞ኆ接桷紭Ꭷ≵扡ሠ抣Ꮥፀ䰿⇉⏖ኸɉ጖ጺሱ኉扗才ጲ䋍ጜጙሢቹ挥Ꮞ拄፺ˢᏃɽና泽ገ扝ቾ䈫䋅ᱼȣ挅፵簡ጣᐃᏖ䎵፪ፌ⇃ኻᎅ棕磁኏൛ኙⴲ䁼䷲泃恬0℉䰡渇䱚ȥ硗䱝ś፻೺䁅ᦇഠᵝE燣䳩ፉ⏂䲛ዟ捌⅛ቌᐃง೛ሼኗዔ䵌䳃p䆄䄛ዠ'Ꮉ₧ሯ䵶䵐⎲䅣ƘᵾబᲩŧᏱ䶥ⶺ与⃈ሾ緔䶿Ꮷ掿᎞㱋ᶩ洹ᏴょĠ司洏ኀ?Ꮎൾൠ勓ᵙ涯ኗ䃠䅿ᐇ㳈ʶᏂ䶀剀ř泶ቐ劑油ᶠ挗Ꮰ䵰䁯⎷ᰰ劰ā䆰募ክΑ成叧抨剠捠ƃ᎚࠸厷ᵿቑ䷙礣沧ᱼ⌰æϔ䶸勶፠ƅ槴ℸ叠䶤劭捲䀥⁊↲䈑籜Თ䈔ⱘ汤畝沑䲵㴩䰫浠Yළᥙ䰢㒯瓧㘊㐪唑瓃畼⶗ဢᆐⱺ淒ԏ⇢涱඄絵㓨⣟Ꮓᴚ䳤勶Ᏼ₤厤厠卌⁈墭቉D叁⇐Ǆ劄㵭șⲇ䰡∇ø∂£ᵻ⁧፱䱙ᐽ嶴吉ʹ午᱈墇ጯ瓲琴璘╨旃傄灬吋Dì匭硌剕Ḕ嵂划ᐥ呠渘Ḍ匸䷨ļ叉ቈ妅栠hѲՙ畳Ṳ剀༘㹲媌㉲丌ቬ䵼ⅲ瀠慳䭡羠⣭䊭关⿽ㅳ挝澭毬䶬ạ畲䥳⯌㭄ށ检磕ἀ同局禠ܝ┄ત呁凱㕲㦩夤⿬塍勄ⴭ㸽䕲䷴癳▼絬䵲᮲䵁畳㌈ ȭ⨊ᢗ⧭⧾⥲⥐=⤡⥽⧡⤸Á⨁⤣⧇⛌⥪⤾㇕ႱO䘳⥄晀⥸䚩㫅⧛眅⧺⚯⦷⦨⧒琥䙂⤥᱈槫伆懿惸̒⨂䚀?䀵纞♢抒♎溑ဩၿ䥙ၒe⸵⨈榋थ䛨楈榎⥭ᄜ䘢䚶⚸槈偽⧘樘榗♍҃⨏⇄楈⤵䇛瘴楴槺⛬椿♊䥬榔樌⚈<ຬ榨R樌㜂䙞‸优曑⥞₼ቼ纒♘䄭Ⴖኺ榀皪眑ႩႳ⦜၎僲䳪槊䘭ᤊ䛉ゎ䙆㢦簾䜞ࢎ䂁䀪期曞ⓞ࣪椶盚晆䙷儖䤊̒|ᜟ਱Tܞ⁾ౚ䀴愉䒦䃆糆䀲*☲暵ᛥ曑T䁢ᙴᙕㄌ庨‾⹷⪡楾䛏ᡎ䚛炠Ⴤ狿悊ڄ1椴曱樄჏傑槏倩楩椴ᙉ槈⁄I戟媃䉹槤䲂᜞䧄㘶盳㛱☪樃焪樍暃✃憻湼囓⚧ƣạ䁞ĸ⛣傾⃔㫩乏⚆wℒ⤦ห榃䁘榼䩃䁉偭㚴恗Ⴠ楺เ朖᪴噿䦃楽槴ᐧ樂楍䥭ᄇ槒瑗ˈ榭䅀扜圂䚬偀䉤♀榲ຜÏ樑⤪⦈昢槾↴䙈ß㘽儵⧗椨槬䌌✌\"椰ᦪ榼䫯楡滠槏䜏楾⃯䛊⥿䤠ᨘႝ⛰ᨃ燰ᥗ槥࢒椤炼乕䚺¥Ⴍ⚼䬝盠楻樐_ဳ7⁨ᦗ⚊⧤䄙₵䴝盯惞ჟႍ㩛㪮㩀㫪ً嫘樱傛⦮簤灺級粽䃹′tᦖ°䉤ろ樒䥢㙧悝☤ᨃ焤᧻䦡䀴䄗⦶ိ㼘⺤ᦓ晄᧢噘䁔ᨄ仈⦰Ɒ^ჱ⚺ᦊᦟ䥎♺᧒琤䧒㺒槖᧜ᄨ糈曤ᧄ᧼紆榵ë暔᧤榴ฮᥫԆ楬ⳙ楧ࡖ榤࢖楍ㄖ䢮椷䂟有㳩碎椥䀢僔怲~楙㣞概ス楡椩ુ楑塅槻悅槴愵樍ᅵ楁暩槩槑É椭椹楼婍椱犡ᥝङ椹ᥥ榼⃹ᥱ楑榵椲õ楅ᦅᨉ楍⼄⩵ᦅ晿䦂䃆᧴ᓞᨃ燞ᦕ⥦✜䅣槝櫕⤨⚧ƺ⻯⥯愒⤴Ơ₳䧀óᦓ瓪㱺⦠㪗窏娭䊁ᨹ⧦⥿僆⦾㜆⨚炶⥥⧲䐴怱⚩䊍䁔塬♘绱☷⦋ঋᦰ⛳ᨃᦣ椭幗䛏ᤶ⛓᧯伓᧋椢噫ᦴ໯ᥓ⧂窼᥯笛ᦍべ⦡䁙⧧ᦙ⧇ᤥ⥥伇ᤳ䒷᥏♷䧷栳倩☵⦯᧴䥿ᦰ♗⦏ᦡᆳᥗ䜘姿ᥖ库᧍⤵Ⴁ⧂>㻫᧦楀à妺⤼᧻᥄܉⧅ᘧ᥍でᦒ䁇᥌傇᥈䘷ᤠ滈奛䁗ᦹ碗᧴⃱✐榋ॄ妘娆✊ᥭᄘ奓ᦄ姟ᤴ夫ᤠ妝㻔妀椬奛治ᥪ橚⨗窰⋌姩碹⦧᧹⧙⥷儙⧅ຨ妜姨夢妖♢娈契♭е⤲姴䨒妌♁ဠ&仈ᯉ仈睹她䐠佹潹役ኖ㍎ᝆ⨖篖删⹉䍡₮㈠ùόఉ偩罹⽹㣹妔窠㌠㌠⼆㶰ᣁ庤哹瓹到猉␠㍰牖᳹炮҉拹ᓹ剦ᢦ䳹㶱灆ቦ≠Æ搠ㅹ憔嫹ᄮউ䐠嫹狹撠綁慀⠠娉䫹㰰≹泹咠仹彀滹廹ဠ竹怠䛹㢼ቦ懹淠凹ዹ㖩᧹⻹佀娉໹૮ఠ廹ၦ⫹㵩甸᧹痹ㇹ৹⧹亰㷹ⳮ෹׹橩ᏹ愠嗹癆᧹羐䷹⑖淹ǹ᫹⇹㯹㫹糹۹⋹៹絈ㇹ峦囹对濹䡆对æἮᗹ೹绹ྐྵ䇹撠墾ၙỹ㟹㲹嵠⏹ð⁙卦⃦Ό劜勹៹恙呙䁙䣦す⳹᫹屙㳹硙䐠䋹ᅖ㭦珹㿹屙妔㥠沠仠Ằఠᤰ㤰㻹籙ʼᩙ㩙愠䙙㡙ਰ࿹ᅖ㙙玐๙夰ਖ਼䰉䐠㹙穙乙橙⌠庰灌㭐䠀乙晙櫹噙䥙砠楙ⳡ㥙燹矹䧹牖㥠╙㠠ᕙె㕙忹慙浙⥙㜖啙䅙ख़庰㥙ⷹ灙Ӟ灆捙砠㕙䏹ⵙᵙ͙瑙㖩筙㠠煙癆ԉ㱙ՙ甸Ὑ≙湙݆翦Ù䙶㖩Ὑ妔䒠彙᷹䬰⣙䃙睠惙憔㣙ベ橩⣙妔ኹ棙⟹ʼ೙磙⩹壀翦᳙ᓙ囹೙瓙䳙࡙灆碠⹙睠祉˙⅙ӹ䫙妔哀妉߹᭙◞甸⛙⫙˹ŀ牖໙᛹慙໙䓆廙歙ᙙ甸ᤠ廙留扙剙翦㇙幀㫙Q᧙㕰睮㐠㋙孙旞旙峙墀㥠ਠ宰⪠ሹ癠䴠⪠㴰䊰䘠䊰㢀䏡痙⋙慙䆾䡆㢠朮墠ՠ圮祙ᣙ⚰寙䒠篙䟙৙湙田ૹဠ⌠≠⚠≠ ᅂ⁐猻⁪岻₌䁂ⁿÂ⁬䁂†Iᅀ㦧ᅀ⺌䠠Ơᅀధවঠᅀ⥀ᅀ㽀ᅀዀව߼牼嵠ᅀ ᪱ၜᦱ၎ත偏ඨ 6塦᡽ᘎ㸎⺎⾮妾∎ⰴ㢋妇䨎⭎㵦ࢧ宾㐎㣰ⅇᓐ—ࢰ᪍䎣偿࢔ᔐࢰἔ⛰Ꮍ䟤ח䭩䌐Ꮘࢰ᪦✱卙嬤ώ他⟹䢰܁俁亯忄᡽ι㒼ხ⅖㣾⩒⮐ኰể䚐࿀㢎⿮㗒㋾㫾⿀ま⁔฾㼐ࢰṀภ᧾㷤੸ᕀК⛰ᷤ࿁举≘␠ᡞ⟤ᕀỂゾ◩䢰Ӡ᧺ᝀ໰ম␠ှ㩐ᆾ⹇ᥤŨ૾㳬᧾㓾㱒ㇾ⭞⋾⍞㗝䤐޾㳎⾧凾㱿䗾㗴෾⁈אϾ⯾㛠ᛞ⁞㨠ᘠ␠࿾⺴ߤၞ㸾ⴘ᪍䱞⿁䉞⥄Ⴭ䐠ݠש宐ቈٞ㗁䉸㴾⅞ㄐኞ⛰ᥞⷩ办ヾⵞ㳞⠺㌎⅖㵞⪰ࣞ㊔♱俶㶴⬭噄ይ䞳坝帝峜キ努㩖♽喾Ⳍ㈩䚁佴⹺㜞⓴㋩啃婢⹜ᚁ䫙冴Ԝ㗓䉵䃆̇䬠□ֆ㛰ᚁ埰፰௰தਘᛰh࣊ⱶ㱯䏰С㺉䚼ȡ✐ਡ⛰ᝀŰӠኾ㘡⭓帡㰡⊹刨᪨ᝀ׀ᵖ㌡㐡℡㜡⌽娺ぃ儣叄Ȟ⬞㗳䠡⦳䕰㼞╰▪㔃䘞⫬ኸ㊺⪀ガ㚧尞⺮᠞◗寂!⚡㢡㬡ⰴ೴ᤡ㛰ء⇤ଡⰡⱡ㈡┱弡ⴡ⌡㩡⒡✡➙䌽䔡ァ㠡♡㒡㵡㦒⽢⻳䌞㵤Ꮼ㚡㟚䓡╖⥡⿶㔡㴡㭦㋸᫓嘞⎡␞㔞⚠ឡㅖᾡ㾐ჲࡡ⠡②㙡㜼ṡ⼡㷄੡ⱔᕡ⹡⤡Ⅱ┡㋡⟡㝡⏜㼡⭡⩁ⵡ♁⊡⎋䣡␠᫡㊾⿎⅖ⵁ〮⭡⼚㋤¡㳠ᛡ㎭䶡㚢㎡㫭审Ⱎ⢹価㖼ᰈᏡ⺶㡡╡㑡⿡ⱁ⁁㉡∈ṁ㑁⭧䗁⭁㷁Ⲡಡ✿彁⢡⇁㟡㎨࿁♦⻒㖽䖃䤮❁⶞‬₁㎾㌼ᝁ⃌⥌޵䀽入ỡ㶡ⲗ䧡㳁◡㞚⢅ࢁ㩁╂㪨૔ሺ⚑庣夙冑唙尤ᢱ咱䯊㎐௠亹喑嶑嶈ᰴႁ孨᭽ҠԴḽ䏰ឰਘńᑀ߈᫄⺩䒠Ḑወ፠ɀᆠຠ֘๑䧼ស䔐ᑔً࡮䐁↨ᷰᐠࠁ㠣又ᑩ䏟圁⛯帠ɨᐱ㰱㈱㪨ጁ䁔ัⲁ⢟僡⪡⚾́‬ㄼჿ䬠⹺⫔ց⩊⽽ᶁⓁ⮁㺋尞‡㱼ᾁ⅁㄁㕔˸ԁ㪅儙䄒㋝䲐ଁ㋠ᛖ㜁㸤଩唉刁ベ䊸Ĵᘁ⵸䤱㸍封㠁㑀 㯨ܱ㠱⁀Ⲫ₱⨱⼚ᘱ㙄ℱ㸁㉪㕱㔱⫝䤪㌱㤹唉倱㋄ݱ㼱∱⃱㢱㗴ᒱ⥁㠑励㈛倞❞⾮俔᩺ㅴॱㆁ㹺⁑⊰߁䦱⢊▱➳䇡㎁⮡⎱㞁⫋ޱⰴᒁ㾱㟰ᬱ䴁ャ娤౱⛁ɱ✁⾉婱✒㙈๱㎨ᢁ帨ё♧丁⮄ձⰁ⋱㥿䍱‱㭱⼱⽱⧱⢱㋂ࣱ㸱⦝ᄱ⳱㫑㜁勱⌱⤨㬱⠱㇑㘸ά◑☱⒱⬼ᴞ㏱㭤ⳑⱑ⚁⾮共㑑⢁利䙋ࡑ░□≑㙨ᖱ⸞㓁㐞➁↦㮱㡁㇁⒁⽡⤁⫴ၱ㛙Ẓ㴁⠣兘᭑㉱⽑㼁⯊⣑⾐ű⚑⦑㏑㐁┱⟑㛑㍱⫸Ǒ␱⧑ケ㨱㝔ෑ㪨ӱ㋑⯑㐑ⴱ⡥࿑⬱⾉們㝱㢑㧑⠩⩴Щ㷱⪛䕁ⶑ⟱㽑僻ᶩ䧌ݲ㧰㨎ㄠ༩チㅪ㣁㮑㶱㳄㑵匤⮞╔፠̈ቖ⵷䕁㢩㪱⾮墩㔫䯎๺✮ਞ㧦⸒ⲩ㇡㙑㊩㹑⯬ᩬḑ㤱㟰਩⣁➠ߣ叺ױ㆙巑㢸㔁䩈ᓱ␑㱩㵱⠑㴩嘩㨏ᓑ┢ମ①㑩㳱Ⱁ⽱⚤೯倔ᷖᙩ⾐ṩ⁒Ὡ㯑≩Ⱘ੩㓩⬎ᳩ㒱㭩✀嫩㈩⨘ીἀᒀᩩ㜁㯤࣊⳩㗑㲑㋩⡛䷩㕩Ⲑჺ㣩⟩㇩ぉ㗱㣱ㅴܔӃ傈ᥩⱩ⵱㥿剉⇩⑞৩⹉⃬⺖㻸᥉⃩≩⡸ứ㞐༠䇑✿䭉㹩㔢ᑉ㕉㽦ᵉ⃑㒑㠩⡉㐩㠵宕嫉⛑⁤ࣉⓩ㻉㤩⫐Щ㭩⿁␶㷅ᩚᜥ厠ಡ㎠ɠഘðḎᦴҠᠥ庘ǉ┩⧉⴩㺮巘⦎଩⾱嘃ф଴ᝩⳳ厩㬬މ⩸ᮩ㡱䲒⮑㾩ⳁ⹑↦⺪෉ラ㉩⯉♩♉⹩㧉Ⅹ㗁䥩㰩╩⛉␈⻑☩⛱❁᭩㨮⡑奱∩ⱉ⣩㯩⍉㩩ˉ⨉⫩㽉⛩㦹仉㼉ⲑ㙉㹩㗩㨹㷩ⱱ⯩㣉⺹䭢Ῡ㩉ℹ㈉㭩☚㬉≩≉㐹㯉ヱ⧉㭩ⅉ┱傹㠁⸹⁉㜹⋩⨉㦖㘉⾠૑㔹⤠Ꮙ⟩㺤仱㜱㳉∉↹〉Ⓔ᪹㞄ᚹ✹㇉ㄹ⨉㧥䡹⏉⑹㍉⾹㧩㷈佡ら㙹ᢉ㭊㒉㵡㲉㊉⛸ډㇿ͹庉⟉㭍刉㦉㍑岭安┮①▩㬩㾉⳹⋱忱⎁丨ྉ⻹⒩ⴹ儸ᔉ♑㴉ど㌉㸊੹㜉⩉㙹㺹㹹ℴᄊ⦦┹㠹㐉㵩㫱⬲倉℉〹㸉㷉㢑♹㰹⹹㭉⨹⸉╉⹙⻩⼉⺹ⱹ⼹◢娈᯹㏩⍙㟹㖉䬹⪹㑹ㆉ㱹㼹⑉⑙␉㢹⌹⭙㳙❙ℴኹ⥉㕙⃉⚹Ⓓ㸹㭙㾹㰴হ♙ⵙ✉⎹㓩⮹ⳉ↉㟉㲹㯑对⬰ϙ㻙ⲙ⋙ㅵ嗉㫙⹙⫖⻙ⳙ㚙㇙㏢兹ㆶ❷ຼչ㨶⵹㖬⍹⣰ઉ⬠᭹⺉♑䈹⣹⁣乇ᆅ䟤ᶉ⬫嫕䌢உ㤒凃䇹␦⤉⢦㞩㗹㸞⁩㛫厱⺶⬉㆙✉㙨֙⿹⯙⁙ㅴ࡙㦹㟉㙙✉、⟈ͩ⠉㑇ਖ਼㫹⨥㖹㑙ⰱ⅙⻙ȹ㼹ザ᯹ベⰹ⬥⥙⤹␸彙㴹㍙⾉俩㓙㐥⇙㯙㔬૙㗙☹㱉⅄ጥ㒙⃹㚥㹉㸤હ〥≩⑥Хㅙ㿹㭉㟙㯹゙Ⓣ♿ҙ㽹⿉⊙㮥⫝䟈ྥゥ⁥㹩㉹㩥Ⲑᦙ㲥㪥⶙㶥⯼厙⭶々䠐ٖ҉⒐䳤ㄙ㤙㌩宐ݹⓟཹⲹ㱹㌙㻳叄ᯒ啢⺑㋹⚊堨囹☚㖑❪Ḧ㶑␙◹⩑⎁㰙㷹㠙⡩ⰼѩ㥥㋸๥㖥㉥すㅩ⿙ⷙ㰑㸥≙␫ᤥ⋸⽉↥ⶹ㹙㪙㖙ⶥ㰥ㇹ⼥▥≥㲙㻥⽙㑅㑸ಥ⣙㙈әよፅ㉅⏥㽨ᣅ㛙ⵥ㾥Ⱕ㭉㧙㐑▹⠹␉㞥⇅㹥⧅㹩⡥㣅⑥Ⲡᓉゑ㞹Ⅵ⨉⫉㣅⪙㱅㽅⺙ℴ॥㕅㑙㕥ⳅ≅⃅⎙⏜⥹℥យ㘔ᾙ⣥␠ʉ⤙⭹➐ᚉ㝹㴙⢥ⲱ⣦㥁⪑べᏥ⼙⳸⛅␬⧙㎥⻦⊆㓞㿘⎥ㅉ㇦⓬亙吙㟥ⶱ⠙▻候ⰺ‥㺅␉㠥⯅㦅⚅∥㩅㯹⸥㰉㉙⿼ᩙ㯹⌥⍅㵥⭅㥙㜥㣅㼥㒹㬥㝙⦨ᣅ⃙㌥㋉姁ⅎ┵㫅⮈㛅㠵⹙㻅⦅㪅㶙⹰ׅ♅ㆥ㏨⽅⫥㚵⿅⊵ₙ㚹㢙㢅㰵㚵㲅㶵≩㊅ⰵ⚵㍥⺅ⷅ☥≩ㆅ₥➵㍥₉⮙㚊㎅≠ᮅ⬠ᣥ℅㟨᳥≠ዥ⌙㊑㊁㗴ȅ㸅㓡㜅⺵㈅㮞㪑❉⨬➠㨅㖎㘅⳵㯖⧹┉⠅㲩々♤‵⾚⠵Ⱶ㿙⁵㦵㬵⩅☉↵ⵅ☵≓忑ⱴಅℵ⻅㌵㏙⚥㭅╙㷵㙅⏈ᤵ㇅㉕㭉㤹㾵⏩㓅₥サ㏁㢵⅕⍥⩕㺥♕ㆵ㘸ᦥ㹕㯅ㅕ㹩㺵㨵⯵㔅㭩ⶵ㽕ⵅ₅㎨ࢅ㻱㡫塵㭅⾵㛕㑙ふ㪵▵⑵↙╕╥㻕⫅▅⭥ⶅ⹵⧱ŵ⥵⸠յ㪉ㄅ㵵㍵㔅⛥〈ㅴ៙⋹⎉⦕⒖⛹⨙⮁䣟䇹㔢᱑㯥 㩑㿥㞑⋭䡅㼴х⿕ⱅ⡵
... [44950 more characters cut, run the example to see the whole response]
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
{"type":"hello","clientName":"client-0","versions":{"flowr":"2.17.16","r":"4.6.2","engine":"r-shell"}}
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
{"type":"response-file-analysis","format":"json","id":"1","results":{"parse":{"files":[{"parsed":"[1,1,1,6,7,0,\"expr\",false,\"x <- 1\"],[1,1,1,1,1,3,\"SYMBOL\",true,\"x\"],[1,1,1,1,3,7,\"expr\",false,\"x\"],[1,3,1,4,2,7,\"LEFT_ASSIGN\",true,\"<-\"],[1,6,1,6,4,5,\"NUM_CONST\",true,\"1\"],[1,6,1,6,5,7,\"expr\",false,\"1\"],[2,1,2,5,16,0,\"expr\",false,\"x + 1\"],[2,1,2,1,10,12,\"SYMBOL\",true,\"x\"],[2,1,2,1,12,16,\"expr\",false,\"x\"],[2,3,2,3,11,16,\"'+'\",true,\"+\"],[2,5,2,5,13,14,\"NUM_CONST\",true,\"1\"],[2,5,2,5,14,16,\"expr\",false,\"1\"]","filePath":"/tmp/tmp-3650137-CdIIRIPmYtha-.R"}],".meta":{}},"normalize":{"ast":{"type":"RProject","files":[{"root":{"type":"RExpressionList","children":[{"type":"RBinaryOp","location":[1,3,1,4],"lhs":{"type":"RSymbol","location":[1,1,1,1],"content":"x","lexeme":"x","info":{"fullRange":[1,1,1,1],"adToks":[],"id":0,"parent":2,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-3650137-CdIIRIPmYtha-.R"}},"rhs":{"location":[1,6,1,6],"lexeme":"1","info":{"fullRange":[1,6,1,6],"adToks":[],"id":1,"parent":2,"role":"bin-r","index":1,"nest":0,"file":"/tmp/tmp-3650137-CdIIRIPmYtha-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,1,1,6],"adToks":[],"id":2,"parent":6,"nest":0,"file":"/tmp/tmp-3650137-CdIIRIPmYtha-.R","index":0,"role":"el-c"}},{"type":"RBinaryOp","location":[2,3,2,3],"lhs":{"type":"RSymbol","location":[2,1,2,1],"content":"x","lexeme":"x","info":{"fullRange":[2,1,2,1],"adToks":[],"id":3,"parent":5,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-3650137-CdIIRIPmYtha-.R"}},"rhs":{"location":[2,5,2,5],"lexeme":"1","info":{"fullRange":[2,5,2,5],"adToks":[],"id":4,"parent":5,"role":"bin-r","index":1,"nest":0,"file":"/tmp/tmp-3650137-CdIIRIPmYtha-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"operator":"+","lexeme":"+","info":{"fullRange":[2,1,2,5],"adToks":[],"id":5,"parent":6,"nest":0,"file":"/tmp/tmp-3650137-CdIIRIPmYtha-.R","index":1,"role":"el-c"}}],"info":{"adToks":[],"id":6,"nest":0,"file":"/tmp/tmp-3650137-CdIIRIPmYtha-.R","role":"root","index":0}},"filePath":"/tmp/tmp-3650137-CdIIRIPmYtha-.R"}],"info":{"id":7}},".meta":{}},"dataflow":{"unknownReferences":[],"in":[{"nodeId":2,"name":"<-","type":2},{"nodeId":5,"name":"+","type":2}],"out":[{"nodeId":0,"name":"x","type":4,"definedAt":2,"value":[1]}],"environment":{"level":0,"current":{"id":70,"parent":"<BuiltInEnvironment>","memory":[["x",[{"nodeId":0,"name":"x","type":4,"definedAt":2,"value":[1]}]],["#sink:output",[{"nodeId":5,"name":"#sink:output","type":4,"definedAt":5,"cds":[]}]]],"globalEnv":true}},"graph":{"rootVertices":[1,0,2,3,4,5],"vertexInformation":[[1,{"tag":"value","id":1}],[0,{"tag":"vdef","id":0,"source":[1]}],[2,{"tag":"fcall","id":2,"name":"<-","onlyBuiltin":true,"args":[{"nodeId":0,"type":32},{"nodeId":1,"type":32}],"origin":["builtin:assign"]}],[3,{"tag":"use","id":3}],[4,{"tag":"value","id":4}],[5,{"tag":"fcall","id":5,"name":"+","onlyBuiltin":true,"args":[{"nodeId":3,"type":32},{"nodeId":4,"type":32}],"origin":["builtin:d"]}]],"edgeInformation":[[2,[[1,{"types":65}],[0,{"types":72}],["built-in:<-",{"types":5}],[3,{"types":4096}]]],[1,[[0,{"types":4096}]]],[0,[[2,{"types":4098}],[1,{"types":2}]]],[5,[[3,{"types":65}],[4,{"types":65}],["built-in:+",{"types":5}]]],[3,[[0,{"types":1}],[4,{"types":4096}]]],[4,[[5,{"types":4096}]]]],"_unknownSideEffects":[],"_ambientAccess":[[5,{"reads":["#options","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}]]},"entryPoint":2,"cfgEntry":1,"exitPoints":[{"type":0,"nodeId":5}],"hooks":[],".meta":{}}}}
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
{"type":"response-slice","id":"2","results":{"slice":{"timesHitThreshold":0,"result":[3,0,2,1],"slicedFor":[3,3],"freeNames":[],".meta":{}},"reconstruct":{"code":"x <- 1\nx","files":[{"path":"/tmp/tmp-3650137-CdIIRIPmYtha-.R","code":"x <- 1\nx"}],"linesWithAutoSelected":0,".meta":{}}}}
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
{"type":"hello","clientName":"client-0","versions":{"flowr":"2.17.16","r":"4.6.2","engine":"r-shell"}}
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
{"type":"hello","clientName":"client-0","versions":{"flowr":"2.17.16","r":"4.6.2","engine":"r-shell"}}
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
{"type":"response-file-analysis","format":"json","id":"1","results":{"parse":{"files":[{"parsed":"[1,1,1,15,10,0,\"expr\",false,\"library(ggplot)\"],[1,1,1,7,1,3,\"SYMBOL_FUNCTION_CALL\",true,\"library\"],[1,1,1,7,3,10,\"expr\",false,\"library\"],[1,8,1,8,2,10,\"'('\",true,\"(\"],[1,9,1,14,4,6,\"SYMBOL\",true,\"ggplot\"],[1,9,1,14,6,10,\"expr\",false,\"ggplot\"],[1,15,1,15,5,10,\"')'\",true,\")\"],[2,1,2,14,23,0,\"expr\",false,\"library(dplyr)\"],[2,1,2,7,14,16,\"SYMBOL_FUNCTION_CALL\",true,\"library\"],[2,1,2,7,16,23,\"expr\",false,\"library\"],[2,8,2,8,15,23,\"'('\",true,\"(\"],[2,9,2,13,17,19,\"SYMBOL\",true,\"dplyr\"],[2,9,2,13,19,23,\"expr\",false,\"dplyr\"],[2,14,2,14,18,23,\"')'\",true,\")\"],[3,1,3,14,36,0,\"expr\",false,\"library(readr)\"],[3,1,3,7,27,29,\"SYMBOL_FUNCTION_CALL\",true,\"library\"],[3,1,3,7,29,36,\"expr\",false,\"library\"],[3,8,3,8,28,36,\"'('\",true,\"(\"],[3,9,3,13,30,32,\"SYMBOL\",true,\"readr\"],[3,9,3,13,32,36,\"expr\",false,\"readr\"],[3,14,3,14,31,36,\"')'\",true,\")\"],[5,1,5,25,42,-59,\"COMMENT\",true,\"# read data with read_csv\"],[6,1,6,28,59,0,\"expr\",false,\"data <- read_csv('data.csv')\"],[6,1,6,4,45,47,\"SYMBOL\",true,\"data\"],[6,1,6,4,47,59,\"expr\",false,\"data\"],[6,6,6,7,46,59,\"LEFT_ASSIGN\",true,\"<-\"],[6,9,6,28,57,59,\"expr\",false,\"read_csv('data.csv')\"],[6,9,6,16,48,50,\"SYMBOL_FUNCTION_CALL\",true,\"read_csv\"],[6,9,6,16,50,57,\"expr\",false,\"read_csv\"],[6,17,6,17,49,57,\"'('\",true,\"(\"],[6,18,6,27,51,53,\"STR_CONST\",true,\"'data.csv'\"],[6,18,6,27,53,57,\"expr\",false,\"'data.csv'\"],[6,28,6,28,52,57,\"')'\",true,\")\"],[7,1,7,30,76,0,\"expr\",false,\"data2 <- read_csv('data2.csv')\"],[7,1,7,5,62,64,\"SYMBOL\",true,\"data2\"],[7,1,7,5,64,76,\"expr\",false,\"data2\"],[7,7,7,8,63,76,\"LEFT_ASSIGN\",true,\"<-\"],[7,10,7,30,74,76,\"expr\",false,\"read_csv('data2.csv')\"],[7,10,7,17,65,67,\"SYMBOL_FUNCTION_CALL\",true,\"read_csv\"],[7,10,7,17,67,74,\"expr\",false,\"read_csv\"],[7,18,7,18,66,74,\"'('\",true,\"(\"],[7,19,7,29,68,70,\"STR_CONST\",true,\"'data2.csv'\"],[7,19,7,29,70,74,\"expr\",false,\"'data2.csv'\"],[7,30,7,30,69,74,\"')'\",true,\")\"],[9,1,9,17,98,0,\"expr\",false,\"m <- mean(data$x)\"],[9,1,9,1,81,83,\"SYMBOL\",true,\"m\"],[9,1,9,1,83,98,\"expr\",false,\"m\"],[9,3,9,4,82,98,\"LEFT_ASSIGN\",true,\"<-\"],[9,6,9,17,96,98,\"expr\",false,\"mean(data$x)\"],[9,6,9,9,84,86,\"SYMBOL_FUNCTION_CALL\",true,\"mean\"],[9,6,9,9,86,96,\"expr\",false,\"mean\"],[9,10,9,10,85,96,\"'('\",true,\"(\"],[9,11,9,16,91,96,\"expr\",false,\"data$x\"],[9,11,9,14,87,89,\"SYMBOL\",true,\"data\"],[9,11,9,14,89,91,\"expr\",false,\"data\"],[9,15,9,15,88,91,\"'$'\",true,\"$\"],[9,16,9,16,90,91,\"SYMBOL\",true,\"x\"],[9,17,9,17,92,96,\"')'\",true,\")\"],[10,1,10,8,110,0,\"expr\",false,\"print(m)\"],[10,1,10,5,101,103,\"SYMBOL_FUNCTION_CALL\",true,\"print\"],[10,1,10,5,103,110,\"expr\",false,\"print\"],[10,6,10,6,102,110,\"'('\",true,\"(\"],[10,7,10,7,104,106,\"SYMBOL\",true,\"m\"],[10,7,10,7,106,110,\"expr\",false,\"m\"],[10,8,10,8,105,110,\"')'\",true,\")\"],[12,1,14,20,158,0,\"expr\",false,\"data %>%\\n\\tggplot(aes(x = x, y = y)) +\\n\\tgeom_point()\"],[12,1,13,33,149,158,\"expr\",false,\"data %>%\\n\\tggplot(aes(x = x, y = y))\"],[12,1,12,4,116,118,\"SYMBOL\",true,\"data\"],[12,1,12,4,118,149,\"expr\",false,\"data\"],[12,6,12,8,117,149,\"SPECIAL\",true,\"%>%\"],[13,9,13,33,147,149,\"expr\",false,\"ggplot(aes(x = x, y = y))\"],[13,9,13,14,120,122,\"SYMBOL_FUNCTION_CALL\",true,\"ggplot\"],[13,9,13,14,122,147,\"expr\",false,\"ggplot\"],[13,15,13,15,121,147,\"'('\",true,\"(\"],[13,16,13,32,142,147,\"expr\",false,\"aes(x = x, y = y)\"],[13,16,13,18,123,125,\"SYMBOL_FUNCTION_CALL\",true,\"aes\"],[13,16,13,18,125,142,\"expr\",false,\"aes\"],[13,19,13,19,124,142,\"'('\",true,\"(\"],[13,20,13,20,126,142,\"SYMBOL_SUB\",true,\"x\"],[13,22,13,22,127,142,\"EQ_SUB\",true,\"=\"],[13,24,13,24,128,130,\"SYMBOL\",true,\"x\"],[13,24,13,24,130,142,\"expr\",false,\"x\"],[13,25,13,25,129,142,\"','\",true,\",\"],[13,27,13,27,134,142,\"SYMBOL_SUB\",true,\"y\"],[13,29,13,29,135,142,\"EQ_SUB\",true,\"=\"],[13,31,13,31,136,138,\"SYMBOL\",true,\"y\"],[13,31,13,31,138,142,\"expr\",false,\"y\"],[13,32,13,32,137,142,\"')'\",true,\")\"],[13,33,13,33,143,147,\"')'\",true,\")\"],[13,35,13,35,148,158,\"'+'\",true,\"+\"],[14,9,14,20,156,158,\"expr\",false,\"geom_point()\"],[14,9,14,18,151,153,\"SYMBOL_FUNCTION_CALL\",true,\"geom_point\"],[14,9,14,18,153,156,\"expr\",false,\"geom_point\"],[14,19,14,19,152,156,\"'('\",true,\"(\"],[14,20,14,20,154,156,\"')'\",true,\")\"],[16,1,16,22,184,0,\"expr\",false,\"plot(data2$x, data2$y)\"],[16,1,16,4,163,165,\"SYMBOL_FUNCTION_CALL\",true,\"plot\"],[16,1,16,4,165,184,\"expr\",false,\"plot\"],[16,5,16,5,164,184,\"'('\",true,\"(\"],[16,6,16,12,170,184,\"expr\",false,\"data2$x\"],[16,6,16,10,166,168,\"SYMBOL\",true,\"data2\"],[16,6,16,10,168,170,\"expr\",false,\"data2\"],[16,11,16,11,167,170,\"'$'\",true,\"$\"],[16,12,16,12,169,170,\"SYMBOL\",true,\"x\"],[16,13,16,13,171,184,\"','\",true,\",\"],[16,15,16,21,179,184,\"expr\",false,\"data2$y\"],[16,15,16,19,175,177,\"SYMBOL\",true,\"data2\"],[16,15,16,19,177,179,\"expr\",false,\"data2\"],[16,20,16,20,176,179,\"'$'\",true,\"$\"],[16,21,16,21,178,179,\"SYMBOL\",true,\"y\"],[16,22,16,22,180,184,\"')'\",true,\")\"],[17,1,17,24,209,0,\"expr\",false,\"points(data2$x, data2$y)\"],[17,1,17,6,188,190,\"SYMBOL_FUNCTION_CALL\",true,\"points\"],[17,1,17,6,190,209,\"expr\",false,\"points\"],[17,7,17,7,189,209,\"'('\",true,\"(\"],[17,8,17,14,195,209,\"expr\",false,\"data2$x\"],[17,8,17,12,191,193,\"SYMBOL\",true,\"data2\"],[17,8,17,12,193,195,\"expr\",false,\"data2\"],[17,13,17,13,192,195,\"'$'\",true,\"$\"],[17,14,17,14,194,195,\"SYMBOL\",true,\"x\"],[17,15,17,15,196,209,\"','\",true,\",\"],[17,17,17,23,204,209,\"expr\",false,\"data2$y\"],[17,17,17,21,200,202,\"SYMBOL\",true,\"data2\"],[17,17,17,21,202,204,\"expr\",false,\"data2\"],[17,22,17,22,201,204,\"'$'\",true,\"$\"],[17,23,17,23,203,204,\"SYMBOL\",true,\"y\"],[17,24,17,24,205,209,\"')'\",true,\")\"],[19,1,19,20,235,0,\"expr\",false,\"print(mean(data2$k))\"],[19,1,19,5,215,217,\"SYMBOL_FUNCTION_CALL\",true,\"print\"],[19,1,19,5,217,235,\"expr\",false,\"print\"],[19,6,19,6,216,235,\"'('\",true,\"(\"],[19,7,19,19,230,235,\"expr\",false,\"mean(data2$k)\"],[19,7,19,10,218,220,\"SYMBOL_FUNCTION_CALL\",true,\"mean\"],[19,7,19,10,220,230,\"expr\",false,\"mean\"],[19,11,19,11,219,230,\"'('\",true,\"(\"],[19,12,19,18,225,230,\"expr\",false,\"data2$k\"],[19,12,19,16,221,223,\"SYMBOL\",true,\"data2\"],[19,12,19,16,223,225,\"expr\",false,\"data2\"],[19,17,19,17,222,225,\"'$'\",true,\"$\"],[19,18,19,18,224,225,\"SYMBOL\",true,\"k\"],[19,19,19,19,226,230,\"')'\",true,\")\"],[19,20,19,20,231,235,\"')'\",true,\")\"]","filePath":"/tmp/tmp-3650137-5fTU4ezlHECj-.R"}],".meta":{}},"normalize":{"ast":{"type":"RProject","files":[{"root":{"type":"RExpressionList","children":[{"type":"RFunctionCall","named":true,"location":[1,1,1,7],"lexeme":"library","functionName":{"type":"RSymbol","location":[1,1,1,7],"content":"library","lexeme":"library","info":{"fullRange":[1,1,1,15],"adToks":[],"id":0,"parent":3,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-3650137-5fTU4ezlHECj-.R"}},"arguments":[{"type":"RArgument","location":[1,9,1,14],"lexeme":"ggplot","value":{"type":"RSymbol","location":[1,9,1,14],"content":"ggplot","lexeme":"ggplot","info":{"fullRange":[1,9,1,14],"adToks":[],"id":1,"parent":2,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-3650137-5fTU4ezlHECj-.R"}},"info":{"fullRange":[1,9,1,14],"adToks":[],"id":2,"parent":3,"nest":0,"file":"/tmp/tmp-3650137-5fTU4ezlHECj-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[1,1,1,15],"adToks":[],"id":3,"parent":90,"nest":0,"file":"/tmp/tmp-3650137-5fTU4ezlHECj-.R","index":0,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[2,1,2,7],"lexeme":"library","functionName":{"type":"RSymbol","location":[2,1,2,7],"content":"library","lexeme":"library","info":{"fullRange":[2,1,2,14],"adToks":[],"id":4,"parent":7,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-3650137-5fTU4ezlHECj-.R"}},"arguments":[{"type":"RArgument","location":[2,9,2,13],"lexeme":"dplyr","value":{"type":"RSymbol","location":[2,9,2,13],"content":"dplyr","lexeme":"dplyr","info":{"fullRange":[2,9,2,13],"adToks":[],"id":5,"parent":6,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-3650137-5fTU4ezlHECj-.R"}},"info":{"fullRange":[2,9,2,13],"adToks":[],"id":6,"parent":7,"nest":0,"file":"/tmp/tmp-3650137-5fTU4ezlHECj-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[2,1,2,14],"adToks":[],"id":7,"parent":90,"nest":0,"file":"/tmp/tmp-3650137-5fTU4ezlHECj-.R","index":1,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[3,1,3,7],"lexeme":"library","functionName":{"type":"RSymbol","location":[3,1,3,7],"content":"library","lexeme":"library","info":{"fullRange":[3,1,3,14],"adToks":[],"id":8,"parent":11,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-3650137-5fTU4ezlHECj-.R"}},"arguments":[{"type":"RArgument","location":[3,9,3,13],"lexeme":"readr","value":{"type":"RSymbol","location":[3,9,3,13],"content":"readr","lexeme":"readr","info":{"fullRange":[3,9,3,13],"adToks":[],"id":9,"parent":10,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-3650137-5fTU4ezlHECj-.R"}},"info":{"fullRange":[3,9,3,13],"adToks":[],"id":10,"parent":11,"nest":0,"file":"/tmp/tmp-3650137-5fTU4ezlHECj-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[3,1,3,14],"adToks":[],"id":11,"parent":90,"nest":0,"file":"/tmp/tmp-3650137-5fTU4ezlHECj-.R","index":2,"role":"el-c"}},{"type":"RBinaryOp","location":[6,6,6,7],"lhs":{"type":"RSymbol","location":[6,1,6,4],"content":"data","lexeme":"data","info":{"fullRange":[6,1,6,4],"adToks":[],"id":12,"parent":17,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-3650137-5fTU4ezlHECj-.R"}},"rhs":{"type":"RFunctionCall","named":true,"location":[6,9,6,16],"lexeme":"read_csv","functionName":{"type":"RSymbol","location":[6,9,6,16],"content":"read_csv","lexeme":"read_csv","info":{"fullRange":[6,9,6,28],"adToks":[],"id":13,"parent":16,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-3650137-5fTU4ezlHECj-.R"}},"arguments":[{"type":"RArgument","location":[6,18,6,27],"lexeme":"'data.csv'","value":{"type":"RString","location":[6,18,6,27],"content":{"str":"data.csv","quotes":"'"},"lexeme":"'data.csv'","info":{"fullRange":[6,18,6,27],"adToks":[],"id":14,"parent":15,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-3650137-5fTU4ezlHECj-.R"}},"info":{"fullRange":[6,18,6,27],"adToks":[],"id":15,"parent":16,"nest":0,"file":"/tmp/tmp-3650137-5fTU4ezlHECj-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[6,9,6,28],"adToks":[],"id":16,"parent":17,"nest":0,"file":"/tmp/tmp-3650137-5fTU4ezlHECj-.R","index":1,"role":"bin-r"}},"operator":"<-","lexeme":"<-","info":{"fullRange":[6,1,6,28],"adToks":[{"type":"RComment","location":[5,1,5,25],"lexeme":"# read data with read_csv","info":{"fullRange":[6,1,6,28],"adToks":[]}}],"id":17,"parent":90,"nest":0,"file":"/tmp/tmp-3650137-5fTU4ezlHECj-.R","index":3,"role":"el-c"}},{"type":"RBinaryOp","location":[7,7,7,8],"lhs":{"type":"RSymbol","location":[7,1,7,5],"content":"data2","lexeme":"data2","info":{"fullRange":[7,1,7,5],"adToks":[],"id":18,"parent":23,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-3650137-5fTU4ezlHECj-.R"}},"rhs":{"type":"RFunctionCall","named":true,"location":[7,10,7,17],"lexeme":"read_csv","functionName":{"type":"RSymbol","location":[7,10,7,17],"content":"read_csv","lexeme":"read_csv","info":{"fullRange":[7,10,7,30],"adToks":[],"id":19,"parent":22,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-3650137-5fTU4ezlHECj-.R"}},"arguments":[{"type":"RArgument","location":[7,19,7,29],"lexeme":"'data2.csv'","value":{"type":"RString","location":[7,19,7,29],"content":{"str":"data2.csv","quotes":"'"},"lexeme":"'data2.csv'","info":{"fullRange":[7,19,7,29],"adToks":[],"id":20,"parent":21,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-3650137-5fTU4ezlHECj-.R"}},"info":{"fullRange":[7,19,7,29],"adToks":[],"id":21,"parent":22,"nest":0,"file":"/tmp/tmp-3650137-5fTU4ezlHECj-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[7,10,7,30],"adToks":[],"id":22,"parent":23,"nest":0,"file":"/tmp/tmp-3650137-5fTU4ezlHECj-.R","index":1,"role":"bin-r"}},"operator":"<-","lexeme":"<-","info":{"fullRange":[7,1,7,30],"adToks":[],"id":23,"parent":90,"nest":0,"file":"/tmp/tmp-3650137-5fTU4ezlHECj-.R","index":4,"role":"el-c"}},{"type":"RBinaryOp","location":[9,3,9,4],"lhs":{"type":"RSymbol","location":[9,1,9,1],"content":"m","lexeme":"m","info":{"fullRange":[9,1,9,1],"adToks":[],"id":24,"parent":32,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-3650137-5fTU4ezlHECj-.R"}},"rhs":{"type":"RFunctionCall","named":true,"location":[9,6,9,9],"lexeme":"mean","functionName":{"type":"RSymbol","location":[9,6,9,9],"content":"mean","lexeme":"mean","info":{"fullRange":[9,6,9,17],"adToks":[],"id":25,"parent":31,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-3650137-5fTU4ezlHECj-.R"}},"arguments":[{"type":"RArgument","location":[9,11,9,16],"lexeme":"data$x","value":{"type":"RAccess","location":[9,15,9,15],"lexeme":"$","accessed":{"type":"RSymbol","location":[9,11,9,14],"content":"data","lexeme":"data","info":{"fullRange":[9,11,9,14],"adToks":[],"id":26,"parent":29,"role":"acc","index":0,"nest":0,"file":"/tmp/tmp-3650137-5fTU4ezlHECj-.R"}},"operator":"$","access":[{"type":"RArgument","location":[9,16,9,16],"lexeme":"x","value":{"type":"RSymbol","location":[9,16,9,16],"content":"x","lexeme":"x","info":{"fullRange":[9,16,9,16],"adToks":[],"id":27,"parent":28,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-3650137-5fTU4ezlHECj-.R"}},"info":{"fullRange":[9,16,9,16],"adToks":[],"id":28,"parent":29,"nest":0,"file":"/tmp/tmp-3650137-5fTU4ezlHECj-.R","index":1,"role":"idx-acc"}}],"info":{"fullRange":[9,11,9,16],"adToks":[],"id":29,"parent":30,"nest":0,"file":"/tmp/tmp-3650137-5fTU4ezlHECj-.R","index":0,"role":"arg-v"}},"info":{"fullRange":[9,11,9,16],"adToks":[],"id":30,"parent":31,"nest":0,"file":"/tmp/tmp-3650137-5fTU4ezlHECj-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[9,6,9,17],"adToks":[],"id":31,"parent":32,"nest":0,"file":"/tmp/tmp-3650137-5fTU4ezlHECj-.R","index":1,"role":"bin-r"}},"operator":"<-","lexeme":"<-","info":{"fullRange":[9,1,9,17],"adToks":[],"id":32,"parent":90,"nest":0,"file":"/tmp/tmp-3650137-5fTU4ezlHECj-.R","index":5,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[10,1,10,5],"lexeme":"print","functionName":{"type":"RSymbol","location":[10,1,10,5],"content":"print","lexeme":"print","info":{"fullRange":[10,1,10,8],"adToks":[],"id":33,"parent":36,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-3650137-5fTU4ezlHECj-.R"}},"arguments":[{"type":"RArgument","location":[10,7,10,7],"lexeme":"m","value":{"type":"RSymbol","location":[10,7,10,7],"content":"m","lexeme":"m","info":{"fullRange":[10,7,10,7],"adToks":[],"id":34,"parent":35,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-3650137-5fTU4ezlHECj-.R"}},"info":{"fullRange":[10,7,10,7],"adToks":[],"id":35,"parent":36,"nest":0,"file":"/tmp/tmp-3650137-5fTU4ezlHECj-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[10,1,10,8],"adToks":[],"id":36,"parent":90,"nest":0,"file":"/tmp/tmp-3650137-5fTU4ezlHECj-.R","index":6,"role":"el-c"}},{"type":"RBinaryOp","location":[13,35,13,35],"lhs":{"type":"RFunctionCall","named":true,"infixSpecial":true,"lexeme":"data %>%\n\tggplot(aes(x = x, y = y))","location":[12,6,12,8],"functionName":{"type":"RSymbol","location":[12,6,12,8],"lexeme":"%>%","content":"%>%","info":{"id":37,"parent":52,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-3650137-5fTU4ezlHECj-.R"}},"arguments":[{"type":"RArgument","location":[12,1,12,4],"value":{"type":"RSymbol","location":[12,1,12,4],"content":"data","lexeme":"data","info":{"fullRange":[12,1,12,4],"adToks":[],"id":38,"parent":39,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-3650137-5fTU4ezlHECj-.R"}},"lexeme":"data","info":{"id":39,"parent":52,"nest":0,"file":"/tmp/tmp-3650137-5fTU4ezlHECj-.R","index":1,"role":"call-arg"}},{"type":"RArgument","location":[13,9,13,14],"value":{"type":"RFunctionCall","named":true,"location":[13,9,13,14],"lexeme":"ggplot","functionName":{"type":"RSymbol","location":[13,9,13,14],"content":"ggplot","lexeme":"ggplot","info":{"fullRange":[13,9,13,33],"adToks":[],"id":40,"parent":50,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-3650137-5fTU4ezlHECj-.R"}},"arguments":[{"type":"RArgument","location":[13,16,13,32],"lexeme":"aes(x = x, y = y)","value":{"type":"RFunctionCall","named":true,"location":[13,16,13,18],"lexeme":"aes","functionName":{"type":"RSymbol","location":[13,16,13,18],"content":"aes","lexeme":"aes","info":{"fullRange":[13,16,13,32],"adToks":[],"id":41,"parent":48,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-3650137-5fTU4ezlHECj-.R"}},"arguments":[{"type":"RArgument","location":[13,20,13,20],"lexeme":"x","name":{"type":"RSymbol","location":[13,20,13,20],"content":"x","lexeme":"x","info":{"fullRange":[13,20,13,20],"adToks":[],"id":42,"parent":44,"role":"arg-n","index":0,"nest":0,"file":"/tmp/tmp-3650137-5fTU4ezlHECj-.R"}},"value":{"type":"RSymbol","location":[13,24,13,24],"content":"x","lexeme":"x","info":{"fullRange":[13,24,13,24],"adToks":[],"id":43,"parent":44,"role":"arg-v","index":1,"nest":0,"file":"/tmp/tmp-3650137-5fTU4ezlHECj-.R"}},"info":{"fullRange":[13,20,13,20],"adToks":[],"id":44,"parent":48,"nest":0,"file":"/tmp/tmp-3650137-5fTU4ezlHECj-.R","index":1,"role":"call-arg"}},{"type":"RArgument","location":[13,27,13,27],"lexeme":"y","name":{"type":"RSymbol","location":[13,27,13,27],"content":"y","lexeme":"y","info":{"fullRange":[13,27,13,27],"adToks":[],"id":45,"parent":47,"role":"arg-n","index":0,"nest":0,"file":"/tmp/tmp-3650137-5fTU4ezlHECj-.R"}},"value":{"type":"RSymbol","location":[13,31,13,31],"content":"y","lexeme":"y","info":{"fullRange":[13,31,13,31],"adToks":[],"id":46,"parent":47,"role":"arg-v","index":1,"nest":0,"file":"/tmp/tmp-3650137-5fTU4ezlHECj-.R"}},"info":{"fullRange":[13,27,13,27],"adToks":[],"id":47,"parent":48,"nest":0,"file":"/tmp/tmp-3650137-5fTU4ezlHECj-.R","index":2,"role":"call-arg"}}],"info":{"fullRange":[13,16,13,32],"adToks":[],"id":48,"parent":49,"nest":0,"file":"/tmp/tmp-3650137-5fTU4ezlHECj-.R","index":0,"role":"arg-v"}},"info":{"fullRange":[13,16,13,32],"adToks":[],"id":49,"parent":50,"nest":0,"file":"/tmp/tmp-3650137-5fTU4ezlHECj-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[13,9,13,33],"adToks":[],"id":50,"parent":51,"nest":0,"file":"/tmp/tmp-3650137-5fTU4ezlHECj-.R","index":0,"role":"arg-v"}},"lexeme":"ggplot","info":{"id":51,"parent":52,"nest":0,"file":"/tmp/tmp-3650137-5fTU4ezlHECj-.R","index":2,"role":"call-arg"}}],"info":{"adToks":[],"id":52,"parent":55,"nest":0,"file":"/tmp/tmp-3650137-5fTU4ezlHECj-.R","role":"bin-l"}},"rhs":{"type":"RFunctionCall","named":true,"location":[14,9,14,18],"lexeme":"geom_point","functionName":{"type":"RSymbol","location":[14,9,14,18],"content":"geom_point","lexeme":"geom_point","info":{"fullRange":[14,9,14,20],"adToks":[],"id":53,"parent":54,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-3650137-5fTU4ezlHECj-.R"}},"arguments":[],"info":{"fullRange":[14,9,14,20],"adToks":[],"id":54,"parent":55,"nest":0,"file":"/tmp/tmp-3650137-5fTU4ezlHECj-.R","index":1,"role":"bin-r"}},"operator":"+","lexeme":"+","info":{"fullRange":[12,1,14,20],"adToks":[],"id":55,"parent":90,"nest":0,"file":"/tmp/tmp-3650137-5fTU4ezlHECj-.R","index":7,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[16,1,16,4],"lexeme":"plot","functionName":{"type":"RSymbol","location":[16,1,16,4],"content":"plot","lexeme":"plot","info":{"fullRange":[16,1,16,22],"adToks":[],"id":56,"parent":67,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-3650137-5fTU4ezlHECj-.R"}},"arguments":[{"type":"RArgument","location":[16,6,16,12],"lexeme":"data2$x","value":{"type":"RAccess","location":[16,11,16,11],"lexeme":"$","accessed":{"t
... [1030626 more characters cut, run the example to see the whole response]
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
