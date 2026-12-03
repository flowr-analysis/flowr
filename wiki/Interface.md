_<span title="an overview of flowR's interface">Generated</span> from '[wiki-interface.ts](https://github.com/flowr-analysis/flowr/tree/main/src/documentation/wiki-interface.ts "src/documentation/wiki-interface.ts")' on 2026-12-03, 12:40:33 UTC (v2.17.18, R v4.6.2), do not edit directly._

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
flowR repl v2.17.18, R grammar v14 (tree-sitter engine)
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
flowR repl v2.17.18, R grammar v14 (tree-sitter engine)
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
flowR repl v2.17.18, R grammar v14 (tree-sitter engine)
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
flowR repl v2.17.18, R grammar v14 (tree-sitter engine)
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
flowR repl v2.17.18, R grammar v14 (tree-sitter engine)
R> :query @linter rules:dead-code "if(FALSE) x <- 2"
```

<details open>
<summary style='color:gray'>Output</summary>

```text
Query: linter (10 ms)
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
    "flowr": "2.17.18",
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
{"type":"hello","clientName":"client-0","versions":{"flowr":"2.17.18","r":"4.6.2","engine":"r-shell"}}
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
{"type":"response-file-analysis","format":"json","id":"1","results":{"parse":{"files":[{"parsed":"[1,1,1,6,7,0,\"expr\",false,\"x <- 1\"],[1,1,1,1,1,3,\"SYMBOL\",true,\"x\"],[1,1,1,1,3,7,\"expr\",false,\"x\"],[1,3,1,4,2,7,\"LEFT_ASSIGN\",true,\"<-\"],[1,6,1,6,4,5,\"NUM_CONST\",true,\"1\"],[1,6,1,6,5,7,\"expr\",false,\"1\"],[2,1,2,5,16,0,\"expr\",false,\"x + 1\"],[2,1,2,1,10,12,\"SYMBOL\",true,\"x\"],[2,1,2,1,12,16,\"expr\",false,\"x\"],[2,3,2,3,11,16,\"'+'\",true,\"+\"],[2,5,2,5,13,14,\"NUM_CONST\",true,\"1\"],[2,5,2,5,14,16,\"expr\",false,\"1\"]","filePath":"/tmp/tmp-818801-H8LtoMQWcdre-.R"}],".meta":{}},"normalize":{"ast":{"type":"RProject","files":[{"root":{"type":"RExpressionList","children":[{"type":"RBinaryOp","location":[1,3,1,4],"lhs":{"type":"RSymbol","location":[1,1,1,1],"content":"x","lexeme":"x","info":{"fullRange":[1,1,1,1],"adToks":[],"id":0,"parent":2,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-818801-H8LtoMQWcdre-.R"}},"rhs":{"location":[1,6,1,6],"lexeme":"1","info":{"fullRange":[1,6,1,6],"adToks":[],"id":1,"parent":2,"role":"bin-r","index":1,"nest":0,"file":"/tmp/tmp-818801-H8LtoMQWcdre-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,1,1,6],"adToks":[],"id":2,"parent":6,"nest":0,"file":"/tmp/tmp-818801-H8LtoMQWcdre-.R","index":0,"role":"el-c"}},{"type":"RBinaryOp","location":[2,3,2,3],"lhs":{"type":"RSymbol","location":[2,1,2,1],"content":"x","lexeme":"x","info":{"fullRange":[2,1,2,1],"adToks":[],"id":3,"parent":5,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-818801-H8LtoMQWcdre-.R"}},"rhs":{"location":[2,5,2,5],"lexeme":"1","info":{"fullRange":[2,5,2,5],"adToks":[],"id":4,"parent":5,"role":"bin-r","index":1,"nest":0,"file":"/tmp/tmp-818801-H8LtoMQWcdre-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"operator":"+","lexeme":"+","info":{"fullRange":[2,1,2,5],"adToks":[],"id":5,"parent":6,"nest":0,"file":"/tmp/tmp-818801-H8LtoMQWcdre-.R","index":1,"role":"el-c"}}],"info":{"adToks":[],"id":6,"nest":0,"file":"/tmp/tmp-818801-H8LtoMQWcdre-.R","role":"root","index":0}},"filePath":"/tmp/tmp-818801-H8LtoMQWcdre-.R"}],"info":{"id":7}},".meta":{}},"dataflow":{"unknownReferences":[],"in":[{"nodeId":2,"name":"<-","type":2},{"nodeId":5,"name":"+","type":2}],"out":[{"nodeId":0,"name":"x","type":4,"definedAt":2,"value":[1]}],"environment":{"level":0,"current":{"id":1133,"parent":"<BuiltInEnvironment>","memory":[["x",[{"nodeId":0,"name":"x","type":4,"definedAt":2,"value":[1]}]],["#sink:output",[{"nodeId":5,"name":"#sink:output","type":4,"definedAt":5,"cds":[]}]]],"globalEnv":true}},"graph":{"rootVertices":[1,0,2,3,4,5],"vertexInformation":[[1,{"tag":"value","id":1}],[0,{"tag":"vdef","id":0,"source":[1]}],[2,{"tag":"fcall","id":2,"name":"<-","onlyBuiltin":true,"args":[{"nodeId":0,"type":32},{"nodeId":1,"type":32}],"origin":["builtin:assign"]}],[3,{"tag":"use","id":3}],[4,{"tag":"value","id":4}],[5,{"tag":"fcall","id":5,"name":"+","onlyBuiltin":true,"args":[{"nodeId":3,"type":32},{"nodeId":4,"type":32}],"origin":["builtin:d"]}]],"edgeInformation":[[2,[[1,{"types":65}],[0,{"types":72}],["built-in:<-",{"types":5}],[3,{"types":4096}]]],[1,[[0,{"types":4096}]]],[0,[[2,{"types":4098}],[1,{"types":2}]]],[5,[[3,{"types":65}],[4,{"types":65}],["built-in:+",{"types":5}]]],[3,[[0,{"types":1}],[4,{"types":4096}]]],[4,[[5,{"types":4096}]]]],"_unknownSideEffects":[],"_ambientAccess":[[5,{"reads":["#options","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}]]},"entryPoint":2,"cfgEntry":1,"exitPoints":[{"type":0,"nodeId":5}],"hooks":[],".meta":{}}}}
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
{"type":"hello","clientName":"client-0","versions":{"flowr":"2.17.18","r":"4.6.2","engine":"r-shell"}}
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
{"id":"1","type":"error","fatal":false,"reason":"Error while analyzing file sample.R: GuardError: unable to parse R code (see the log for more information) for request {\"request\":\"text\",\"content\":\"x <-\"}}\n Report a Bug: https://github.com/flowr-analysis/flowr/issues/new?body=%3C!%2D%2D%20Please%20describe%20your%20issue%20in%20more%20detail%20below!%20%2D%2D%3E%0A%0A%0A%3C!%2D%2D%20Automatically%20generated%20issue%20metadata%2C%20please%20do%20not%20edit%20or%20delete%20content%20below%20this%20line%20%2D%2D%3E%0A%2D%2D%2D%0A%0AflowR%20version%3A%202.17.18%0Anode%20version%3A%20v26.13.1%0Anode%20arch%3A%20x64%0Anode%20platform%3A%20linux%0Amessage%3A%20%60unable%20to%20parse%20R%20code%20%28see%20the%20log%20for%20more%20information%29%20for%20request%20%7B%22request%22%3A%22text%22%2C%22content%22%3A%22x%20%3C%2D%22%7D%7D%60%0Astack%20trace%3A%0A%60%60%60%0A%20%20%20%20at%20guard%20%28%3C%3E%2Fsrc%2Futil%2Fassert.ts%3A125%3A9%29%0A%20%20%20%20at%20guardRetrievedOutput%20%28%3C%3E%2Fsrc%2Fr%2Dbridge%2Fretriever.ts%3A137%3A7%29%0A%20%20%20%20at%20%2Fhome%2Fostwind%2Fgit%2Fphd%2Fflowr%2Dfield%2Fflowr%2Fsrc%2Fr%2Dbridge%2Fretriever.ts%3A106%3A4%0A%20%20%20%20at%20processTicksAndRejections%20%28node%3Ainternal%2Fprocess%2Ftask_queues%3A104%3A5%29%0A%20%20%20%20at%20async%20Object.parseRequests%20%5Bas%20processor%5D%20%28%3C%3E%2Fsrc%2Fr%2Dbridge%2Fparser.ts%3A110%3A19%29%0A%20%20%20%20at%20async%20PipelineExecutor.nextStep%20%28%3C%3E%2Fsrc%2Fcore%2Fpipeline%2Dexecutor.ts%3A189%3A25%29%0A%20%20%20%20at%20async%20FlowrAnalyzerCache.stepTapeUntil%20%28%3C%3E%2Fsrc%2Fproject%2Fcache%2Fflowr%2Danalyzer%2Dcache.ts%3A124%3A4%29%0A%60%60%60%0A%0A%2D%2D%2D%0A%09"}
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
{"type":"hello","clientName":"client-0","versions":{"flowr":"2.17.18","r":"4.6.2","engine":"r-shell"}}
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
{"type":"response-file-analysis","format":"json","id":"1","cfg":{"graph":{"roots":[0,1,2,6,5,7,8,12,11,13,14,15,16,17,18,19,23,25,27,29,30,31],"vtxInfos":[[0,[2,0]],[1,[2,1]],[2,[2,2]],[6,[2,6]],[5,[2,5]],[7,[1,7]],[8,[2,8]],[12,[2,12]],[11,[2,11]],[13,[1,13]],[14,[2,14]],[15,[1,15]],[16,[2,16]],[17,[2,17]],[18,[2,18]],[19,[2,19]],[23,[2,23]],[25,[1,25]],[27,[2,27]],[29,[1,29]],[30,[2,30]],[31,[1,31]]],"bbChildren":[],"edgeInfos":[[2,[[6,{"id":15,"when":true}],[12,{"id":15,"when":false}]]],[0,[[1,0]]],[1,[[2,0]]],[7,[[8,0]]],[6,[[5,0]]],[5,[[7,0]]],[8,[[15,0]]],[15,[[17,0]]],[13,[[14,0]]],[12,[[11,0]]],[11,[[13,0]]],[14,[[15,0]]],[19,[[16,0]]],[18,[[19,0]]],[17,[[18,0]]],[25,[[27,0]]],[23,[[25,0]]],[29,[[30,0]]],[27,[[29,0]]],[30,[[16,0]]],[16,[[23,{"id":31,"when":true}],[31,{"id":31,"when":false}]]]],"mayHaveBasicBlocks":false},"entryPoints":[0],"exitPoints":[31],"returns":[],"breaks":[],"nexts":[]},"results":{"parse":{"files":[{"parsed":"[1,1,1,42,38,0,\"expr\",false,\"if(unknown > 0) { x <- 2 } else { x <- 5 }\"],[1,1,1,2,1,38,\"IF\",true,\"if\"],[1,3,1,3,2,38,\"'('\",true,\"(\"],[1,4,1,14,9,38,\"expr\",false,\"unknown > 0\"],[1,4,1,10,3,5,\"SYMBOL\",true,\"unknown\"],[1,4,1,10,5,9,\"expr\",false,\"unknown\"],[1,12,1,12,4,9,\"GT\",true,\">\"],[1,14,1,14,6,7,\"NUM_CONST\",true,\"0\"],[1,14,1,14,7,9,\"expr\",false,\"0\"],[1,15,1,15,8,38,\"')'\",true,\")\"],[1,17,1,26,22,38,\"expr\",false,\"{ x <- 2 }\"],[1,17,1,17,12,22,\"'{'\",true,\"{\"],[1,19,1,24,19,22,\"expr\",false,\"x <- 2\"],[1,19,1,19,13,15,\"SYMBOL\",true,\"x\"],[1,19,1,19,15,19,\"expr\",false,\"x\"],[1,21,1,22,14,19,\"LEFT_ASSIGN\",true,\"<-\"],[1,24,1,24,16,17,\"NUM_CONST\",true,\"2\"],[1,24,1,24,17,19,\"expr\",false,\"2\"],[1,26,1,26,18,22,\"'}'\",true,\"}\"],[1,28,1,31,23,38,\"ELSE\",true,\"else\"],[1,33,1,42,35,38,\"expr\",false,\"{ x <- 5 }\"],[1,33,1,33,25,35,\"'{'\",true,\"{\"],[1,35,1,40,32,35,\"expr\",false,\"x <- 5\"],[1,35,1,35,26,28,\"SYMBOL\",true,\"x\"],[1,35,1,35,28,32,\"expr\",false,\"x\"],[1,37,1,38,27,32,\"LEFT_ASSIGN\",true,\"<-\"],[1,40,1,40,29,30,\"NUM_CONST\",true,\"5\"],[1,40,1,40,30,32,\"expr\",false,\"5\"],[1,42,1,42,31,35,\"'}'\",true,\"}\"],[2,1,2,36,84,0,\"expr\",false,\"for(i in 1:x) { print(x); print(i) }\"],[2,1,2,3,41,84,\"FOR\",true,\"for\"],[2,4,2,13,53,84,\"forcond\",false,\"(i in 1:x)\"],[2,4,2,4,42,53,\"'('\",true,\"(\"],[2,5,2,5,43,53,\"SYMBOL\",true,\"i\"],[2,7,2,8,44,53,\"IN\",true,\"in\"],[2,10,2,12,51,53,\"expr\",false,\"1:x\"],[2,10,2,10,45,46,\"NUM_CONST\",true,\"1\"],[2,10,2,10,46,51,\"expr\",false,\"1\"],[2,11,2,11,47,51,\"':'\",true,\":\"],[2,12,2,12,48,50,\"SYMBOL\",true,\"x\"],[2,12,2,12,50,51,\"expr\",false,\"x\"],[2,13,2,13,49,53,\"')'\",true,\")\"],[2,15,2,36,81,84,\"expr\",false,\"{ print(x); print(i) }\"],[2,15,2,15,54,81,\"'{'\",true,\"{\"],[2,17,2,24,64,81,\"expr\",false,\"print(x)\"],[2,17,2,21,55,57,\"SYMBOL_FUNCTION_CALL\",true,\"print\"],[2,17,2,21,57,64,\"expr\",false,\"print\"],[2,22,2,22,56,64,\"'('\",true,\"(\"],[2,23,2,23,58,60,\"SYMBOL\",true,\"x\"],[2,23,2,23,60,64,\"expr\",false,\"x\"],[2,24,2,24,59,64,\"')'\",true,\")\"],[2,25,2,25,65,81,\"';'\",true,\";\"],[2,27,2,34,77,81,\"expr\",false,\"print(i)\"],[2,27,2,31,68,70,\"SYMBOL_FUNCTION_CALL\",true,\"print\"],[2,27,2,31,70,77,\"expr\",false,\"print\"],[2,32,2,32,69,77,\"'('\",true,\"(\"],[2,33,2,33,71,73,\"SYMBOL\",true,\"i\"],[2,33,2,33,73,77,\"expr\",false,\"i\"],[2,34,2,34,72,77,\"')'\",true,\")\"],[2,36,2,36,78,81,\"'}'\",true,\"}\"]","filePath":"/tmp/tmp-818801-m9FDUtTyR9xV-.R"}],".meta":{}},"normalize":{"ast":{"type":"RProject","files":[{"root":{"type":"RExpressionList","children":[{"type":"RIfThenElse","condition":{"type":"RBinaryOp","location":[1,12,1,12],"lhs":{"type":"RSymbol","location":[1,4,1,10],"content":"unknown","lexeme":"unknown","info":{"fullRange":[1,4,1,10],"adToks":[],"id":0,"parent":2,"role":"bin-l","index":0,"nest":1,"file":"/tmp/tmp-818801-m9FDUtTyR9xV-.R"}},"rhs":{"location":[1,14,1,14],"lexeme":"0","info":{"fullRange":[1,14,1,14],"adToks":[],"id":1,"parent":2,"role":"bin-r","index":1,"nest":1,"file":"/tmp/tmp-818801-m9FDUtTyR9xV-.R"},"type":"RNumber","content":{"num":0,"complexNumber":false,"markedAsInt":false}},"operator":">","lexeme":">","info":{"fullRange":[1,4,1,14],"adToks":[],"id":2,"parent":15,"nest":1,"file":"/tmp/tmp-818801-m9FDUtTyR9xV-.R","role":"if-c"}},"then":{"type":"RExpressionList","children":[{"type":"RBinaryOp","location":[1,21,1,22],"lhs":{"type":"RSymbol","location":[1,19,1,19],"content":"x","lexeme":"x","info":{"fullRange":[1,19,1,19],"adToks":[],"id":5,"parent":7,"role":"bin-l","index":0,"nest":1,"file":"/tmp/tmp-818801-m9FDUtTyR9xV-.R"}},"rhs":{"location":[1,24,1,24],"lexeme":"2","info":{"fullRange":[1,24,1,24],"adToks":[],"id":6,"parent":7,"role":"bin-r","index":1,"nest":1,"file":"/tmp/tmp-818801-m9FDUtTyR9xV-.R"},"type":"RNumber","content":{"num":2,"complexNumber":false,"markedAsInt":false}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,19,1,24],"adToks":[],"id":7,"parent":8,"nest":1,"file":"/tmp/tmp-818801-m9FDUtTyR9xV-.R","index":0,"role":"el-c"}}],"grouping":[{"type":"RSymbol","location":[1,17,1,17],"content":"{","lexeme":"{","info":{"fullRange":[1,17,1,26],"adToks":[],"id":3,"parent":8,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-818801-m9FDUtTyR9xV-.R"}},{"type":"RSymbol","location":[1,26,1,26],"content":"}","lexeme":"}","info":{"fullRange":[1,17,1,26],"adToks":[],"id":4,"parent":8,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-818801-m9FDUtTyR9xV-.R"}}],"info":{"adToks":[],"id":8,"parent":15,"nest":1,"file":"/tmp/tmp-818801-m9FDUtTyR9xV-.R","index":1,"role":"if-then"}},"location":[1,1,1,2],"lexeme":"if","info":{"fullRange":[1,1,1,42],"adToks":[],"id":15,"parent":32,"nest":1,"file":"/tmp/tmp-818801-m9FDUtTyR9xV-.R","index":0,"role":"el-c"},"otherwise":{"type":"RExpressionList","children":[{"type":"RBinaryOp","location":[1,37,1,38],"lhs":{"type":"RSymbol","location":[1,35,1,35],"content":"x","lexeme":"x","info":{"fullRange":[1,35,1,35],"adToks":[],"id":11,"parent":13,"role":"bin-l","index":0,"nest":1,"file":"/tmp/tmp-818801-m9FDUtTyR9xV-.R"}},"rhs":{"location":[1,40,1,40],"lexeme":"5","info":{"fullRange":[1,40,1,40],"adToks":[],"id":12,"parent":13,"role":"bin-r","index":1,"nest":1,"file":"/tmp/tmp-818801-m9FDUtTyR9xV-.R"},"type":"RNumber","content":{"num":5,"complexNumber":false,"markedAsInt":false}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,35,1,40],"adToks":[],"id":13,"parent":14,"nest":1,"file":"/tmp/tmp-818801-m9FDUtTyR9xV-.R","index":0,"role":"el-c"}}],"grouping":[{"type":"RSymbol","location":[1,33,1,33],"content":"{","lexeme":"{","info":{"fullRange":[1,33,1,42],"adToks":[],"id":9,"parent":14,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-818801-m9FDUtTyR9xV-.R"}},{"type":"RSymbol","location":[1,42,1,42],"content":"}","lexeme":"}","info":{"fullRange":[1,33,1,42],"adToks":[],"id":10,"parent":14,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-818801-m9FDUtTyR9xV-.R"}}],"info":{"adToks":[],"id":14,"parent":15,"nest":1,"file":"/tmp/tmp-818801-m9FDUtTyR9xV-.R","index":2,"role":"if-other"}}},{"type":"RForLoop","variable":{"type":"RSymbol","location":[2,5,2,5],"content":"i","lexeme":"i","info":{"adToks":[],"id":16,"parent":31,"role":"for-var","index":0,"nest":1,"file":"/tmp/tmp-818801-m9FDUtTyR9xV-.R"}},"vector":{"type":"RBinaryOp","location":[2,11,2,11],"lhs":{"location":[2,10,2,10],"lexeme":"1","info":{"fullRange":[2,10,2,10],"adToks":[],"id":17,"parent":19,"role":"bin-l","index":0,"nest":1,"file":"/tmp/tmp-818801-m9FDUtTyR9xV-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"rhs":{"type":"RSymbol","location":[2,12,2,12],"content":"x","lexeme":"x","info":{"fullRange":[2,12,2,12],"adToks":[],"id":18,"parent":19,"role":"bin-r","index":1,"nest":1,"file":"/tmp/tmp-818801-m9FDUtTyR9xV-.R"}},"operator":":","lexeme":":","info":{"fullRange":[2,10,2,12],"adToks":[],"id":19,"parent":31,"nest":1,"file":"/tmp/tmp-818801-m9FDUtTyR9xV-.R","index":1,"role":"for-vec"}},"body":{"type":"RExpressionList","children":[{"type":"RFunctionCall","named":true,"location":[2,17,2,21],"lexeme":"print","functionName":{"type":"RSymbol","location":[2,17,2,21],"content":"print","lexeme":"print","info":{"fullRange":[2,17,2,24],"adToks":[],"id":22,"parent":25,"role":"call-name","index":0,"nest":1,"file":"/tmp/tmp-818801-m9FDUtTyR9xV-.R"}},"arguments":[{"type":"RArgument","location":[2,23,2,23],"lexeme":"x","value":{"type":"RSymbol","location":[2,23,2,23],"content":"x","lexeme":"x","info":{"fullRange":[2,23,2,23],"adToks":[],"id":23,"parent":24,"role":"arg-v","index":0,"nest":1,"file":"/tmp/tmp-818801-m9FDUtTyR9xV-.R"}},"info":{"fullRange":[2,23,2,23],"adToks":[],"id":24,"parent":25,"nest":1,"file":"/tmp/tmp-818801-m9FDUtTyR9xV-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[2,17,2,24],"adToks":[],"id":25,"parent":30,"nest":1,"file":"/tmp/tmp-818801-m9FDUtTyR9xV-.R","index":0,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[2,27,2,31],"lexeme":"print","functionName":{"type":"RSymbol","location":[2,27,2,31],"content":"print","lexeme":"print","info":{"fullRange":[2,27,2,34],"adToks":[],"id":26,"parent":29,"role":"call-name","index":0,"nest":1,"file":"/tmp/tmp-818801-m9FDUtTyR9xV-.R"}},"arguments":[{"type":"RArgument","location":[2,33,2,33],"lexeme":"i","value":{"type":"RSymbol","location":[2,33,2,33],"content":"i","lexeme":"i","info":{"fullRange":[2,33,2,33],"adToks":[],"id":27,"parent":28,"role":"arg-v","index":0,"nest":1,"file":"/tmp/tmp-818801-m9FDUtTyR9xV-.R"}},"info":{"fullRange":[2,33,2,33],"adToks":[],"id":28,"parent":29,"nest":1,"file":"/tmp/tmp-818801-m9FDUtTyR9xV-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[2,27,2,34],"adToks":[],"id":29,"parent":30,"nest":1,"file":"/tmp/tmp-818801-m9FDUtTyR9xV-.R","index":1,"role":"el-c"}}],"grouping":[{"type":"RSymbol","location":[2,15,2,15],"content":"{","lexeme":"{","info":{"fullRange":[2,15,2,36],"adToks":[],"id":20,"parent":30,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-818801-m9FDUtTyR9xV-.R"}},{"type":"RSymbol","location":[2,36,2,36],"content":"}","lexeme":"}","info":{"fullRange":[2,15,2,36],"adToks":[],"id":21,"parent":30,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-818801-m9FDUtTyR9xV-.R"}}],"info":{"adToks":[],"id":30,"parent":31,"nest":1,"file":"/tmp/tmp-818801-m9FDUtTyR9xV-.R","index":2,"role":"for-b"}},"lexeme":"for","info":{"fullRange":[2,1,2,36],"adToks":[],"id":31,"parent":32,"nest":1,"file":"/tmp/tmp-818801-m9FDUtTyR9xV-.R","index":1,"role":"el-c"},"location":[2,1,2,3]}],"info":{"adToks":[],"id":32,"nest":0,"file":"/tmp/tmp-818801-m9FDUtTyR9xV-.R","role":"root","index":0}},"filePath":"/tmp/tmp-818801-m9FDUtTyR9xV-.R"}],"info":{"id":33}},".meta":{}},"dataflow":{"unknownReferences":[],"in":[{"nodeId":15,"name":"if","type":2},{"nodeId":0,"name":"unknown","type":1024},{"nodeId":2,"name":">","type":2},{"nodeId":7,"name":"<-","cds":[{"id":15,"when":true}],"type":2},{"nodeId":13,"name":"<-","cds":[{"id":15,"when":false}],"type":2},{"nodeId":8,"name":"{","cds":[{"id":15,"when":true}],"type":2},{"nodeId":14,"name":"{","cds":[{"id":15,"when":false}],"type":2},{"nodeId":31,"name":"for","type":2},{"nodeId":19,"name":":","type":2},{"nodeId":25,"name":"print","type":2},{"nodeId":29,"name":"print","type":2}],"out":[{"nodeId":5,"name":"x","type":4,"definedAt":7,"cds":[{"id":15,"when":true}],"value":[6]},{"nodeId":11,"name":"x","type":4,"definedAt":13,"cds":[{"id":15,"when":false}],"value":[12]},{"nodeId":16,"name":"i","type":1}],"environment":{"level":0,"current":{"id":1161,"parent":"<BuiltInEnvironment>","memory":[["x",[{"nodeId":5,"name":"x","type":4,"definedAt":7,"cds":[{"id":15,"when":true}],"value":[6]},{"nodeId":11,"name":"x","type":4,"definedAt":13,"cds":[{"id":15,"when":false}],"value":[12]}]],["#sink:output",[{"nodeId":15,"name":"#sink:output","type":4,"definedAt":15,"cds":[]},{"nodeId":25,"name":"#sink:output","type":4,"definedAt":25,"cds":[]},{"nodeId":29,"name":"#sink:output","type":4,"definedAt":29,"cds":[]}]],["i",[{"nodeId":16,"name":"i","type":1,"definedAt":31,"value":[19],"iterated":true}]]],"globalEnv":true}},"graph":{"rootVertices":[0,1,2,6,5,7,8,12,11,13,14,15,16,17,18,19,23,25,27,29,30,31],"vertexInformation":[[0,{"tag":"use","id":0}],[1,{"tag":"value","id":1}],[2,{"tag":"fcall","id":2,"name":">","onlyBuiltin":true,"args":[{"nodeId":0,"type":32},{"nodeId":1,"type":32}],"origin":["builtin:d"]}],[6,{"tag":"value","id":6}],[5,{"tag":"vdef","id":5,"cds":[{"id":15,"when":true}],"source":[6]}],[7,{"tag":"fcall","id":7,"name":"<-","onlyBuiltin":true,"cds":[{"id":15,"when":true}],"args":[{"nodeId":5,"type":32},{"nodeId":6,"type":32}],"origin":["builtin:assign"]}],[8,{"tag":"fcall","id":8,"name":"{","onlyBuiltin":true,"cds":[{"id":15,"when":true}],"args":[{"nodeId":7,"type":32}],"origin":["builtin:el"]}],[12,{"tag":"value","id":12}],[11,{"tag":"vdef","id":11,"cds":[{"id":15,"when":false}],"source":[12]}],[13,{"tag":"fcall","id":13,"name":"<-","onlyBuiltin":true,"cds":[{"id":15,"when":false}],"args":[{"nodeId":11,"type":32},{"nodeId":12,"type":32}],"origin":["builtin:assign"]}],[14,{"tag":"fcall","id":14,"name":"{","onlyBuiltin":true,"cds":[{"id":15,"when":false}],"args":[{"nodeId":13,"type":32}],"origin":["builtin:el"]}],[15,{"tag":"fcall","id":15,"name":"if","onlyBuiltin":true,"args":[{"nodeId":2,"type":32},{"nodeId":8,"type":32},{"nodeId":14,"type":32}],"origin":["builtin:ite"]}],[16,{"tag":"vdef","id":16,"source":[19]}],[17,{"tag":"value","id":17}],[18,{"tag":"use","id":18}],[19,{"tag":"fcall","id":19,"name":":","onlyBuiltin":true,"args":[{"nodeId":17,"type":32},{"nodeId":18,"type":32}],"origin":["builtin:d"]}],[23,{"tag":"use","id":23,"cds":[{"id":31,"when":true}]}],[25,{"tag":"fcall","id":25,"name":"print","onlyBuiltin":true,"cds":[{"id":31,"when":true}],"args":[{"nodeId":23,"type":32}],"origin":["builtin:d"]}],[27,{"tag":"use","id":27,"cds":[{"id":31,"when":true}]}],[29,{"tag":"fcall","id":29,"name":"print","onlyBuiltin":true,"cds":[{"id":31,"when":true}],"args":[{"nodeId":27,"type":32}],"origin":["builtin:d"]}],[30,{"tag":"fcall","id":30,"name":"{","onlyBuiltin":true,"cds":[{"id":31,"when":true}],"args":[{"nodeId":25,"type":32},{"nodeId":29,"type":32}],"origin":["builtin:el"]}],[31,{"tag":"fcall","id":31,"name":"for","onlyBuiltin":true,"args":[{"nodeId":16,"type":32},{"nodeId":19,"type":32},{"nodeId":30,"type":32}],"origin":["builtin:fl"]}]],"edgeInformation":[[2,[[0,{"types":65}],[1,{"types":65}],[6,{"types":8192,"cd":{"id":15,"when":true}}],[12,{"types":8192,"cd":{"id":15,"when":false}}],["built-in:>",{"types":5}]]],[0,[[1,{"types":4096}]]],[1,[[2,{"types":4096}]]],[7,[[6,{"types":65}],[5,{"types":72}],["built-in:<-",{"types":5}],[8,{"types":4096}]]],[6,[[5,{"types":4096}]]],[5,[[7,{"types":4098}],[6,{"types":2}]]],[8,[[7,{"types":72}],["built-in:{",{"types":5}],[15,{"types":4096}]]],[15,[[8,{"types":72}],[14,{"types":72}],[2,{"types":65}],["built-in:if",{"types":5}],[17,{"types":4096}]]],[13,[[12,{"types":65}],[11,{"types":72}],["built-in:<-",{"types":5}],[14,{"types":4096}]]],[12,[[11,{"types":4096}]]],[11,[[13,{"types":4098}],[12,{"types":2}]]],[14,[[13,{"types":72}],["built-in:{",{"types":5}],[15,{"types":4096}]]],[19,[[17,{"types":65}],[18,{"types":65}],[16,{"types":4096}],["built-in::",{"types":5}]]],[18,[[5,{"types":1}],[11,{"types":1}],[19,{"types":4096}]]],[17,[[18,{"types":4096}]]],[25,[[23,{"types":73}],["built-in:print",{"types":5}],[27,{"types":4096}]]],[23,[[5,{"types":1}],[11,{"types":1}],[25,{"types":4096}]]],[29,[[27,{"types":73}],["built-in:print",{"types":5}],[30,{"types":4096}]]],[27,[[16,{"types":1}],[29,{"types":4096}]]],[30,[[25,{"types":64}],[29,{"types":72}],["built-in:{",{"types":5}],[16,{"types":4096}]]],[16,[[19,{"types":2}],[23,{"types":8192,"cd":{"id":31,"when":true}}],[31,{"types":8192,"cd":{"id":31,"when":false}}]]],[31,[[16,{"types":64}],[19,{"types":65}],[30,{"types":320}],["built-in:for",{"types":5}]]]],"_unknownSideEffects":[],"_ambientAccess":[[15,{"reads":["#options","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}],[25,{"reads":["#option:digits","#option:width","#option:max.print","#option:digits.secs","#option:useFancyQuotes","#option:scipen","#option:OutDec","#option:*","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}],[29,{"reads":["#options","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}]]},"entryPoint":15,"cfgEntry":0,"exitPoints":[{"type":0,"nodeId":31}],"hooks":[],".meta":{}}}}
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
{"type":"hello","clientName":"client-0","versions":{"flowr":"2.17.18","r":"4.6.2","engine":"r-shell"}}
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
{"type":"hello","clientName":"client-0","versions":{"flowr":"2.17.18","r":"4.6.2","engine":"r-shell"}}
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
{"type":"response-file-analysis","format":"compact","id":"1","cfg":"ᯡ࡙䂼ࢀܠ墠⹰ₛ⨢灓䤦栱䀭&℡ᤨ೨‶™堥樲Wؠ㰤䠧〬檧ᅎŢ尵礻ᬅᜲ╌⋈夥峴獊嗳䧊彬⢳ʰfጡ䊐Ōlဢ䲙獑җ㘱瞠傱▊祵ᄨ咸䕍ᖳ䮦嗵㢔ᤉ㛎άᜀג䀢㰠ተ噧0䨫րٔᓺ僪ö⅞ᐭ䬱怫熆㢀⃒*呋བ༲⻱拐挗笧䉬ᙇؠᗢϧ玑ᥙℋ⹌ṧܴ眱䋴  ","results":"ᯡࠣ䄬Ԁ朥ᢠ⹰ڀ■㚑䤦檲ⲐŒ≎ĸó⻀ᬵǸ吠拀ຨ㠠禥Ꮚᐰᨀ㢦瀠‣怫₱⧠ᝪ劭᫺⨡䲂ƴŔƄ¤ȄȠ峀˙憮牲凃㮓✾㸢䉧溔㤦⫋㗈L⨠ጳ౬怪ဣࠠ吡稠䄽ຠበเβ嫹籡㉮唦㴵᱀૦ᗨˈ඲â፼仂⃎晀吮㥳䰚呕睎⽟аⱊᔁ甥⏈兕ਦᬧ䲛敔Ⲱͳ敫玱畖Դ㎿Ⲏ㔊瀍吮❔ٕ垤柺㹃㻲䒦椾†犍倅㦩嬻䛈声←厯⩔ⵖ䏁᭸崹䰸㥍憅䱩玭፿ᯄ偬ₔଠH₶\"晠ȉᘠ᛬φᥒ#䅥㍹ᘥ̓䅩ᘠ܀ͺ删ڠྂ㇡ᩔ٠ǰjဠఌ傠猚⸩だ䡰ዦ䏲栠໠ݒ⅔斒啡­煴཮ࣰ7䄬䂠းያ咡ᘠᏬ֔䀪楊ܴv㠠ಅ睺┌༪ʧ拏ⷷ琦搥㙆ᮀごᱴ㖸桯⢹๳ᢂਧĺি㿸ొ䚃㨫璸恂⌮ᙦᓜ竘䌤橰䵱䉲㡴滑䴉㼚․㜴ㄍ枛忭灎ഭⲯ玶ᖅἳ孜ᰳ⭃㡤燅ܷ㵈ඣàᔰ⧕浰岊䐸䑫䕢椗͵僄∭䜣₍撡∰ਹげ൛ഹཛⶃⱠ硄မඌʻ罘歨᥆⦥央◨神⡈䔩╈料Ⓤⶋ┠䞏⇹㮝ⳙ笪佡ޝ梚ူŠ佃⚘⽋掙漳ℙᤞ䴚得樛㽿浠ê撈匰ᘦͨᒈ摈ק愃梣┄ᱹ罸榢Ά▤妖⧫㥾⿫Ց⥋╹⣈喋⚻歼䎀杘ۇⴭ杅×⒊峄ൄ㝦▣㠷ᜅ哤ଓ氰ĉ⁁≢券঱擄Դ⢰่͈ũ浒ୁ瞎Μ嬧㤓朊⾋殛漵滀䔋⌙弯枢─ᶊ࠿რ洴ᢧ甐ụೃᎥ䴜ᦅࢻᩧ泲准竰᝚͘Ơ摨拉ⵝ⹛墦擹‶曻⵺ᓚ筼ؒ๭ћ⣑溺㛩捙朥杤筜暕様糽濖壠沚䪾ᅵ礊塅ỻ䛘᫑ᳵ筶墣㐹ᐄ橙忴䂅ᴧ咤ះ㫽ᚤಬᣩ۳ឤⳢᶄ䣛ṥ⵰ᆖ䀣彥ຨ⣐壢囤㣎᠖倠い὚㑒䓆兆惿渲憴墣懥ᄥ₯ሡ惔㷄笔㺤۬ឮ焓ၥⴂᮅ䢧᭹⻀昷➗ቹ弁㨡級‶㴑ⰴ碝㢎⋭䶊挘屢ጄ効匒㦷岼儴䂍䁵૒ဎ缒园⪮㰬ᚎ㘮禶忭႘ㇷ׎叆僞墅ᘌᾮ嗑屮㗉啍ഹ嗆⤙噢ᜅ嫗㽒帊ᬑ᜽◿抽旌㢮ی狎䛂㇎⛅⩾ᇄ挺ం狣勘湩⤼㲅䂁偭嘑剭㗵∿㴿撢ᢔ凉㔽⪸ඃ⚉羔屠⤨ʠ㬠།璌ᇄᖍ㨔㐵ᰢ䇼喉ฃ⑚⪋⷏͒。ʭТ㌲凶坡ࢋ⎉抧綟Ḹsᬧ࠮ƅ烪ᬢ䴘Ģ偖㖀㰉ळ䥀⃗䆔٢តዶ䁉䈮恷ᅡၵ〪ᨥك⓴ᎂxI୶㕃ۡ⁌䣆⠣⽍Ⴠ䘣٩揣෶㗇ۢぅ䍅Ɫᨡ≠摭઺佨皷椐ᜠ䀠Ș☺܀嚰䑶⛔ȼ㐩⏙扒⊄ᣲံ䙻㜳‣甠➊䡰ʈ〱ᐬϳᶹ̨ఱ|恞尮凊᫠䄦ᕀⶦ≂䇊ἤ敱晸䴪撢抈㘺ƨᒒ䀶䗚▄塮੔㒲ǃ䨰ⰠŘ琲槲婅徬à᷅摠ੲऱ䄚䒉࠸䅴䝳ⴶ؀⚪኉愔Ц哿朡㿢к㋠ⲓ█櫁Ԁ燱ෂ㠦ሠ䙈䍲ᓦ䚘晀㰪禔ߑ瀪ಀଲ琰叄俥呷ʑ╠倶ˈႷ1őℲ珎⵱ቪ☄翓㨯௩㠩抝䢸瀠ļቒ夒⼒咏敫⤀䋙⍖睆䁋⸢䖬䂫๰㬩凢炠㥾ಥ摴઀ȵᣂ઱☣ⅿ࣊ᔬ㬼悠₎拖䋄ナā≣′♐斠䡫ܴब勭䅀廻ᑙ㉻࠱㉠▥ᚗ灱瀹Ⲡ坣濴š⛒ᆛୂ徶幂✴ᐦ⁢庍恁䓘༇ⵅᇮ⩭⾌⹅ᕳ爊姊ڵ㓈ᐢ熀র%牚嫈櫞暁⫢㒳曈᳛榕㜆嵷▀⧆竫❅ᣉ◴儢⩫㌍ǳ✶Œ在䁿⇠䌼ᔴ䙋⎢⮍㐨Űᛪ篂ᩐ⭡孢ᆪ唫曐᯸䭴浶ᔲ峂癵⧵廧啤䢊ᠸ櫽˗ᖉ᝺◉國⣂倯瘚删᷋嫉叶⟛२ௌ㦒僀懲Ė奸祾㩒䷷咐㖚畁竰烪困ฝ嗚Ễᬗⱗ䧆兴啌ٍ⦠ब₼噺ሡ楥㊳妅ᇠҡ滊★ᐫ旳䄹冨䢥☠䕶㟨慦僛伥⥰ⵀ屺૔橩㍰ᦜᜆ侎ዴ⽥秠䕈㮫磟ػ⫖唵癦悅効߅䙼旎ⷙ泓䯙➊祶⤛⠸朗漵桛丐㍋ࢄ尋⥵䵿㚎嗎櫼瀕玾ᵦ垲墄䭵┗䓽㓎嗐畇⣽ǽ巳埚௏檯㩭㓹眎恤庪⧝⣵⏑很အᯟ㨣㋊㒑砼曏滭ṗ秲尫㗩ߡⳔ䵩ຩ䄌ⳁ湃慘淾ၪ劝宄恏䋵㕉愎檶潎楑ᶙᰛ咶㩗㟵㓒盎煴槳泫庣琧崷ছ⟯㓭䤙䳠⸏ধ檝ढ綏婹Ί筒耖Đയᠸ䇗᪣㬫⯊㣨⡛䞦竰摍㣠ѕ䧌㹝猿ᰆ桞⚈挭Ӵᔁ厈ጙ᱃цவ婪⎚簊狯獕࿱稺⚶⢃๵旻Ⰹⲛ氥㧬ۤ淠Ⓩ朞ᨓ䅘☑㐶滄ᙄ撕ླྀ矅屾ᷥᬳⓒ匥㇇嗊噬羗甙㦮冹ᗊ൛੖⁶㾸枦朌楖ᳺ㒥䮺爗᲻佐䎟㘝䦪ྛ☿̍㝎综䖴徂揳Ꮍ坆⢁ខ搼唈瓥潙儽ώ᰸帙㛆໛ᚱ磯㵾䷚ࣜ嗥㣝Ბ㎗傈䶙箳ᘖ峧ⴞ亾瘑∣⣧殼㤧ࠢ⫵U惯潍峍ⷍ帍㑗֛㊦㮃મ朵哱ກ罙Ḑ歛ۓ▷㇗㞞䜄冮Ỡӑ彏㈔棇殓䵔簖⮟矶栿ᔇᶼ棜亠㺧୼ߌ縢झ䖽ⅽ㈒嶣橾垩㻧ᄛ䠁猺Ԏᮌ煔ᳪ㖳罽㧯弛⽘⸒堆ഛ媣禾䰈⸧䎊㛜Ჳ͐⾜砷ᐗἓ憌ඌⷚॿ䰅㩽猛ឋ察ㄙີ泍凷ḹ煼㟓᢭⶘殯城泍噟⪲㫩忊佸尗怏⪕簁宪燓翙ᠠգ᭙將䇼䐀ᎄᨥ巽ᮄ⾄⮛庝⼌┣嬾៼⊌涆篿嗜垏È竒噝䲌筤秝奜ᾌþᩛ墜⼈䃌ҷ坜ఎ䝅穓䆣嗄᜹㩒๼‥⽕㣷崜⬎ܦ筵䧝撋䄈歍ᷜ䔅澄楙䊣䀄᭏孰㨢甊ᾒ桯冢焆朢ᢓ妢崁ݍ竀Ⅼ娹愕稸ⱽ封ឃ笅徝㧁⾂䄵䡕ซ⽣棐㾢㠉垓宋庱㬂殝㣟䣼嶉罓㬕䠝ᔄ傸ᩍ䚢〾֌篠㏼෌䃤䞥崢⤼⽒⮨㯢礁ྋ嫱姥分攧墰☍糋䨥Ѥ⛼ẇ䵵ڇ嘣Ċ徍ࠈ㽝ᰉ㄃Ы䖽吇㕣稦ྡྷ⠎坲嬅仝᠂Ⴔ㫿呜ឆ潒僨㻬爻潋㨭䫃唃⣺㧴㵢氲ギַ䚝⤷儁䓔➽؍佦䖸㧂ᰈ㢬學㇢匀੎߉夝ᤂ烡ࠌ㴃༺ᄑ䓗䐼縺正㧟壽柊㞓㢡䋃⨍̠׉䠣ᄽ㐺⎠Ⰴ㽆䅅嫰⭜䈀䣬ӂ屰棋孔◄ⴳ⒃䄌䘀㉜璄ℂ䕝哂䨎❪բ㵜伄ⶄⓏ哣ⴆ㢫Լ㍢嬵棱导㞢举甡Ԭⷢغᣰ榘ⱝሽ㎘櫨㒽愺ԅ䙂㙃◆ᾖ䔇季墷墡◖嗃Ⲱ攖❅妳ⰵㄊ壸㩼ࠍ惃筼⏣∺烵㰔⬼ἱᄛ機忣個磏氜㞕¶ࢰ♌㛽嚯㜤ⓤⵢ殂䓸⡀㹭䤽䔟㨽䞂ᤲᓩ䠀⑓п㭆ᦲⲣ改ⓥՌ㥢㒴䔚䒄ㅍᰶ㣔夸㺣ᬿ䴍䞔㓳㴳擳笉娃檺礋篜㙓ᒉ㮑⚗嚂劵璡磈㖃伏箟ᮯ孲斱攖㭖僓窴咳䞶㻒䖶梡䔺㜂⚵擙椪㛓粱⬻⚘㼳⊰甆夜㸔䄱缠᪤㰜嶼Đ▭䮐吲 Ȋ慛栫㊠澅楗ᦎ焬穥၃৘ㄜ娦⍃Ǳ䪇ḻ㝎ᥤ䡈䥇፞Ễஃ㤧卒冉煸䚙筕稌฼桛歅䧫炈捄㥁憝஘䩙ⵘℶ䬸玄牊ㆤ炴䞄篺⧾仈峆͔沪䥌䝥⟷⧦ிᑹࣂ焻ং嬙畓⦷౔秆ю愵乼疄ٕ๢ྐ朅᭘՞༘䁤嵝縠䤨偆ⷥỔ⸻ᷚ惿槕੢屧ٟ͝佤晄締ן他䀆❈չഴ唺䃎癑畄搷䥆֝玢崴͍ㅡ䨼惙᥅燓䫴嘴畞๝౧ㄵ俽㦫璪䛛擌䕲ຸ攴䧺䖇仄䈶楄㸪䣰徶㩍䕅䤂笙˓֙倒䝄㝒ฦ䥓̅狩㥜ॼ汶ٜ噑ⶲ䤷拉ᚪ⺔䈅繘ᇧ佲䴴ߢ禀Ҥ暇䦠Ä㇏幻儿ៅ柪敲危ᆅ华繤㋌劅㱫奨଒ᤸ䓮㥤ઙ⪹䅰ⲗ㏓Ὁ᭍֙䉇᳥敭ᱸ䪘ឥ䛨ᅽ㏍ᾥ慯㕸叄Ჵ漗䢌અᖹ೉暚挧ስ呉⧈牰ấ⯎Ზఒ嶉䫊亰䨺剅㮯啤䬙ᳵ᥍㵼⭖僅䝯溛Ⲛ咙〖ʏ櫔怞彭榉樸嶕䗎ᢘ㊶厩◈浽⸌宱Ȯቲ㌃悕桋♧䬞塞㧋傔ᩎ幙ŉ煭毇ᮥ㒊㲔Ⰻ棵ㄩ㍼㋻ᱮ濏䲆䩮倭㏈䂮⩡噵糏·ଅ工悍ᕾ⮥拵碏亐䮌ክ㍪⍶᪺冞Ψ㭢嬏恩⾫捲䯚嬉廎፦䫉ᩕ⇉൮㑠ٕᩤ䵧斆朩梯楫猬圡矫⊝᯸堙痎ޮᨲ夅䊮ၪ㊙咕疊偵᪜底傌嵸婭堥ோ啹刾崁䭮㵷੽垉瞏掲⯻ኵΉ獹ᨥ墥㤎斘嫇቙崫๫扐偝ᢏ᭬䭍叞殎᪝䏢儑䟊䕦ᬥὍ有湮嵝嗵ʉ筱ᩯቭ⼌൥᪃塍穬ύᩫᲽˍ➎Ᏻ壍᛫勖殖呱緈➾㨦塽䶎厐孫婍掉᝾嫢她࣍㖒窽價㬋㕦㬐᳍䥭▉ᩕ彥挎殘立僭㕨喑㊟堣旴惼犇咭ᮎ垁⵷ᤍ楉౺筨凵⸈ᯗ婴弉㕌穢߯Ṭ䀪庄⏪⨸䪶咴Ɗ⓬㌴㓅䕺ⶴ≤瓛嘀⯲砥ᗀ斦⻤Ļ೅䘝䕒ᔡT汴໔⯇䳁䒿䲂戱೙䕌⛃啕墮旂⿒Ä᳗ᇍʒ㻧⢦簾▒᮷檣䚾ⶈឲ䁁㷾❊⤈㺜ካ傅彏ᾂ㪶喝緑彳ᬏ圍嚌㾛᫠姭ኬᵧ篲咣¸ù嫫思毌ྞ⫅婣⥍ཾ⟷响俏㞊媲㩕ử瞜橰ㅽᑉ愊剧夭猋┋େ嫝䲸ხⴇ垕㮎䮝㮅廳✊僧嬗ᘍḏ僿甸㪙昼䑮䩯啳↊ᥧ岳嘙ⱨ㎘⟮屓݊㽧ᬖ嗭㠍㷏ᮮ娝ᒻ睫⚸ᠵ⢋㊉㮨㈣ឌᅱ媦㼕圈冉✆ṳ硍ᴕ☧ẓᕯ℃✐㰵厍㔎ٍ屹亹岍Ⰷ尣䘌䃸ߨ㴍☎掝稿橓渍㿎筴埵☼Ὣݍ䦙滭⣴氆栃『ℜ⎢㝭喿ᥪ㫶宝氮䄄䋓帥綺䆁栓倽侾禊⛒ㅝ಼宖߲㮓䬓瓳樦㇉倾⋴➪㛽ᖏ㳺⩊䀃㎹唏枎偵఺煠城㽳繈瓵挨㷳乭⍾☾㡓⑹嗛殗ᔞ娿೻卆㶫榽挌枯唙ֻᾑ汏嘹橸䍸✉ㄳٹ⌁ኖ㜳㶸┛稵㗫夎唀噡㠝⵽敨ឥ㷩፸㞃柭㬍ন㾂⭾㝋仩䴂囩㏫᾽狺߸凋⎏䜎媥㜻灿櫷✷ᴫ煉✘噀㯩ⷬ㋵嚽ᎋ౸䳧瓆ゝ掽䴋فợહ8̓儡᧊⬔㚶㨹⾖竩䬹姓枻㍢㎖㌝噻㥱昫岳湾⫬㙎㓳䲼ỿ暚㕹曹⽤嚾㣫ី矎㠀㔋˺糽Ϋ㪛㕸ᮟᛐ㷋櫸ᔓ⛍傋ۿἄ帅媋毿⛱➑嚫滼Ṷ᜝刓ど㬌櫽㲥呔包笷㫕㱲䙪瞏㛛ᯐ滮㭼墳ࣺ祴㜶セ⏼˩⭋厓䛿嶈堁㦓䨽⼙ఏ㜣伌༓砗㸓♏㼔獟㍻㧯爙⫡㾣㫼䌈䪭㯳䯿õ紁㕋䳽⌕圢ᡭ㡟澟婓ᮎ懸ጕ犁ᥛ植㬆⩈琳捉⳹䪝てඹᛶ栐羱❌滸㟹ェ奩燩価㕧䵾缅໯㵇௽Ȋ㛭デ୻懻ຆᇽ㖌狹཯彮ᶈ稏伤砛ᏹ缂㞕㵝ज़濍婨〷ᛸ掤ྦ㧻粉盽圛ㄋǽ漀㪰獛睛㹹乢㦧疻笎༣㓫惸㧱࿙崇剝㨙࿽㭧᰺ৰ᠚簛㽛崚㛠竻᫩׫⼏㸷㊾瘟橿㿹㹙◿૫〫ㅚ෽♦絧熔⎝㛁㰧塻㜟⛏㥗䥌䈒仛㫇䱸ヹ⽔稅浉樐歧㈽㯨ᨏ䠆㲇㻙ে嘷ㆇ◾娐完猳痹܃侓嗷糼䛬〃啻壺★㠂盋岹旹漒簷೼粌滞彋梞䗪ມ嫋Şཤᬁ帇碛⸑矲翗䥚旨ཅ㙣ⓙ廫⼪癓拝筦乼繭㛲ᨀᬢ㈋瑚章Ố瀾曞䫶㞹㼳䢛ᑧᛔ灯濝∏઺᳧擙秪ḷ岻㒛䨁♡綻癚冇๊猯䊟瞍❫Ꮛ痛ᐆ溈緗哝⯭Ὴ孝⁝ฑ滆羳᧭氅块崧ᯝ盧匽㗧浟拫漩ㅕ扼䂒༵眯䆛嗵ᙥ磷汞奭佸缹ɟϧ⸮㭏溙瞔㸥籗Ҟ句ᾱ祍䶝坩滥㺯⾝؞弆瞯⟹᯾㼸圷̚吂⺫籇嗝稙ῤ筯䳚✝實砷灜搅濈㰏敉ᗠ㿪男浊嘁㘯㝛ፍӵ人犿ᬚ䰈㚅煩ܘⰟᾩ瑚䇝寥幦窯䚘篦特煏Ӎ䄁彂罏ờ䏹帯翍劜᭥۵祯漙対溽砧䏝㯸▛䶧睛囲˘縂叄纼簕⃗ࣸ汓߼ᴨ緇み嚖ԉ搁䎢㻔奇暽堒۶᎖屼唋孞堦⪄澩㛟橃汿⮝㺓Ὸü巋熻嗒ኸᾄ㟌纫㧙泗ஜ眓㟭罏浛睷媒Ἒ௡ן㼔㣩淏ɍ崂忩➑絀ு䪞绸Ἇ暼暜禋Ⅻ㨣䌑⵱ὑ㷷犀㐾甚࠺纻ᙄࠃ椟⧜〗㿠煄㲈ࣷ䘶⶛倁ᯜ丵秝⍿⸜ᆑ柬䄝籵ダ㋾畸㜁ⷕŜޟ栰澜耐ᷪ✧ԧ瓧䧡䘥瀲᧜䇖孠Ꭻႜ悶㷸ᶈᥘ㔌ݐ᪱橯净䛭ጨ滲ව礯㪨捩บ℉ౄ夹ᆦ奁䚄傤䘡㪬ࡃ梡㉅䡬⟨Ⅶ暱ᨼ㇖擾䆸悒ᇩ噓墴犛ാ⊑弄熧Ṭ䤧䚏ᅀᩫዼ䬖浹㼦峐෰㠾唚㠁ߑ༁妸ᇠ潼䬮擪愎㢌ศ⻡⹫䰎瞤游磘ᣇ㙝䰭䫣䞛紾矸⨞朚傇⎵廧֯⺏㋜櫖ࡐ▐䌉瀿冮㗩Ⰲ控㘰ݽ攠弔〫汊ᅕϟ剿峮津嘳䎾䈑ތ恠皔䐪柧㽴䏬ཀ⑮㑊看硤婘⦷樨卝ἐ䉟⃺綑班垞䉧㰶綷㸿娐ᒟߢ縭ቁീ⋤ਜ਼䠡∘完炛広硄ᴨ䊣䤬߸潔䉣烨㊌≸㼍᪢憼Ռ᠗ብ⬮彭㼭䉗王䜱挧㞇ឫ懙箘ᱨ矢坔ࡂ䤛͎ಲ嬁㢦搱竃憗窘ᵷᜢ岩෽张⏽࿗䏞ᄤ㌌䚨ᇒ㥨᎐棃怭硦䍟㴴࿛䝞唥␊㒒ሕ㪀ᗈ瘣瓕奮䣍䍓煐㼱ᥧ᤾偻ᄡ⣲᨟জ嚨届䢫籺冰㼁ヘᤸ綡ᇏѸ᐀姂㨵侼嬯絮य़䟱Ṥā࢝Ẏ竺ሠ䣂នٓ唸᳴珛帮堥ϊ箯ഃ寬ᘗ㲂栮⳱ᣴ⎳ླྀⶲ㶘㌻䑶㈎⧶ኈ広ᚩቋ朡˟睘↮⃧ᨏ䯊㼎߭漨垢嫵㉀磐㑙ી㤑拦懄㱿冝砦Ṁ白ษDᣁ揝眬⊞䥦愲䡮ㅜ稚⬈嫂䌗緥㣿ⱳပ䵑䱥洃嫁๻䘺ገ䨢㖓᱀壎抻੭䛱璈瘋⑪৵䗜棨漂瞮卡碳扩熌⁁㛥ȱ汵ṽ䚨Ḙ䃃儭屚䣫絏ತ㠩䒤㨆ʔ刌נቛ⅍窖磪㬵∮য囎◧搏ʊ纨➫愈噂愒ᡋ㬲ᶏຢ⹩屆ဂ籶湌⛰ᥨ稃䟔噂ℼ㱈䷌∩㷤梲寃燭䜌⣤䓍涫籈₯挡ঽ᧾%∶ⱽ凄⑚ᛯ㩍゗๋佩搇瑸⽩㑚㐷ɺ暈䝇揈窂窩㋩杳ʹ࿌⢱糤ಸⱻ䨄䔄檄撣⬐奅崧䊓㊘⬩⣇​灧凯䜅᳤箳⊕ѓ磞≘䰠⮩⮤ܿ㒇拡⚮ᮗ㷌Ꭿ䉊㣢ⷾ犲ヮ㣧眺㎢䤸Չ᭞ၝ殬汅ᔉ㲖ધ䍉㭇䦍䪁煳桕ᾴ倭▫᥅畞ጉໜ㻞⩆璽⩡ਟ᭻淔氃㘨祆璶叜借剁䶘㪿汣ơ┕ᔨ兽Ⅸ൜ᓁ卂䵴㩉ැ嘴䱢ঋ䞊⇘勲少ⵝᓓ叐䨛壩˨ḃ婱懝䑘ὠ姽ΫJ碶Ɋ䵀㴉瞥䤶䙣⛷║ᮔ纳澮㕋擌墜䦚㻡㟇ࢵ႖ᨍ嫓渔筝㽭ᗰ㓕厦仜属╤䦏ᲄ槑筭ᗀ米⮯≉ᓒዳ矓影ⵆ瘶媕ऻ♙ᚷ⩒糔ᅟ攟揚䳒ⳉΘ㰰♢᧑㮚ᯠ䌲擭㥍Ⳳ涝৆↾∸缰柆ᨀᠡᎬ缲⎬䙊⢹簿璢㊺䎇Ƽ塪ሂ枣᥌䋳㪮払ᔍ粗ි⥹ṹᬹ撑ᨊ旻ቋǲᖪᵚⲳ午䲮ス䛦㚴粉姧ܵⲌ䡣擬㵖䴇叱䲆♺ⲇ㖾盏⦎朩ሌ燃㳪䉴ᵤȥ䲯卙ദ䖷੭ᘲ晅᰼牳⇮ⵘ䄌捤䪮㆞ᖆ಼㿃⤥❺᧌䟳栓੊擶ξဆ咙幛㠴䚝৮▻ነ䗓Ἢ字罇力బ⣉獄厴છ᥁▮᠔层㳬͖├綞疢⍱ょᒱ٨⩰搯ጬ儒ᇩཝ崌犪僔⺩ዥ伲㺏ৃ程暼䶳㿩筂生獩䯮〥㟥媍ろ㙿䛻᧤洓ᗬ絞椫猚倗䥡ᣧ刽Ა汹ސ殰缭⍂࣭剱൪ཱ߁ધ⒍⢏烕и淰䍢⩑䉹僽ࣔ㑹ݦ斲噪憂¼᜔ቐ寀̨壨ヿ।⠩ׂ᜸☱㥃䛳ۜ丈ឭ溡磹⣁㊱౼㺖栆暺䣜榰晍᨜監忩滺ˊ卌က⣩⨅皲ſ熓撵ᴳ㵃噫こ洕劫を⠥堚玵ㆄ秛⚢愔痒㕷卉孰଻卞Ⰹń┴䡽㧪ޗ⬸怓婍͏⋈⦷ヤ⵩呇Έ䲆द摸却憝硫䃁Წ㊥ૡ㺙࠵熼璎╠曠处簪O绲璴㋢౞㠱抷䮺㮩ਅᔡᬌ䱃檑彗㣦狧㚻ᗙ搥牱湮䘁ハ杔盂緮䭓㢣⏔䱶ㅅ⼷䴸楱┢䔱ᅼ插嗪㣒˷஭ൾ㘖伵ၴ犊◍䞻ᅬ䜒䵯㓱潶䰙ྊ㌥ᶷぽ⺎ו栔帤梲ॉ䃁㕇狆⳴す弆౲๦䦒旅ᱜ宪䝌⍆抦䪫௚㠥ᬉṼ暎敒宵ᕲ亲㽊李勋到⽹㬵暷ள㚁嚞╇ᚻ㠪㵈䙏勐刦ⷒ⢅ᄈ➆᪇溨䝋ᕔ擫宀˕糀玡『㐵ㄆ憱ց敋ᚼ嫌嗪ト歔䫀巘䫧䝹牅ឹ⩭╤晸彲䣋噏磗抣牫䩞㷅⑴⼾╫妴嚡ሒ䢲湎糜㊤挴䠮㎵⁷徴㆏ᖣ昂ᐜ摊䋏䋋㓂猜⥆㣅ⶶ㩼䕫斛ᙴ忌䙊祍兔猅⨩⾕㹙ヴ㕴╫幄喤噪哊抩坊䬋獞⥕⢥ॅ朼斔㨆哭ᦊ䳪⩯Ⓤ墹㋰䣯䌩▷憶㖘稛旧ᦌ崣╎㳛勗Н⧜㦅䱷Ͳ畮㥻旌圪敓䡉潅勭⫺⣡≵መ፼ᱡ啑ᔺ彼䪢矫㱆䵟䯹⦞㽕㠄捋㖁䆀垧ᚂ友ᣉ䝒᪺欗䯍♁⻆絺䕾奍呶僊噋⭋᳇ਫ䯮Ꮺ⏵㷶礿㥻⧑埸噲措凂⛐權⭳⢎㵕毪䚶冔䦺ᓒ剌孋ᾲ⻟⋹䯙⾹㨹ጴᵵ嶀啛堟ዊ碋㗌ᕝ窦歟⫭待昇㯅ձ娛嘘ᨈ枲ׯ籌䛊呿⽡㈅ᇷ␱८ձᔝᖜ坓罭彗伩勔ⶅ㥅㳷⃰⵴夹ᐸᭌ彋♊ᩅ㴇⮛ⶥ∕ࣶ5疅㹽ᔁ原㎋❨杍媳䩛⧝ⴢ㯷玼⍮湟祱塚䏪濈㭇櫦櫹䪃⎹ᙗ⠇ঀ樠㕗Ῥ捊ᩊ曌㴎ᰝ伎〵ᰧႸ᎑㕹ᖶ僌䘋矬壍ܒ᭫熾⺭➆妺互三枸妚箋ኍۚ嫅⮢桓㩕彆庳喉禚垹寲倊⧎᫁峹樻ࢹ➭睕⵹玆≜城剆戺抈ᇂ✋䭽⥡㑵㕶㵹䭸փ圃ᔈ䂋ⷊ۝⚤媑⪳㞙湧瓼綁䷏咅坦䭒牷櫄ө殟⡋╡㭕䞆຤㪮㘫ᴆ樣⺎⹗䛴䨬⧕␵櫗浽屲ข㓁啺埃㪉穐竉⨢䭓⩍滗佺卿⸋斪塖䩻䦈佊ᬀ䫫例㱅泗戽綜渙㝮弲兺奪Ⓧ曫ᶷ⬅ℍ⫗Ӽ㭮□噾寚絲ⶌ㻖⛟尃⴬⯍㑴竰୼瘑㙕姺秪⹯廘㛝ᯉ伛⺹忕⛲䕴ຢ⚓ᶆ愪犮჋癲઒ก品ᘴਲ楕Խደ删オై಩䋮䏶↤奦由潅慼攚ᎈ桢ݢ牓呙刹㩤ⵑ侄䆥ⲅᆟ䒖ᮼ䝂䪭䟃䣉⋹䉴Ⳮ㎭し撱Ζ఼哣嶊欋ވ⏋糺尅Ⱛ㽅佚ɲୢᘞ㦁尸絚䪌㷅⛸嫽橇⸍⾧啵㮋঴㖭嚶䡫䛓䛒⪼㮆沇⫭ȴ⊱捣ⵀ散堯఺焋䇘挌䯫⺛┽呕὾睩䦁㑇墫[庋懕滢㰚湇㍭࣑䧳厇消瘲吖爓㼎ᕁ䛷䩌泞㿉噔極禒流梬廖宓枎淂櫒嬍棋␙㭷ᷲ㭽ⶨᢷ冖璛昍ṑଐ尝榡婍⠷㝲筷巾ᖖ儾箛ញ䟋弍⮗楝↽梵ҵᵭ万䮣僘䴛㧋俏䚵歋呿⤍昕ᇻ殚緷囧Ỿ䷻ᵮ੏㻧⌑檛㡝ܖ建殘㵀ඏ徔寋唍᝛庳ᮛ槏㉅峗Ǽ὿畫㛓填͋䂏൓ở㊖洟⾍崔᷿ݩ㖺➢夊爻ᗎ盨穋濺⫝穗こᖓ䖒坴刾掚戏硛㲿䉏泿㶩ᩗ೿⵿嶗畽泦儛䴏⟊ԉ篠测㨽〖懻℞㵫瑁勞綛䖍ៃ弔ᨯⳣ㌣䋦ᓿ往㵑㔿圶傦࠹ࢗા檻樻ₕ外槵愔浰ᤅ党搚஍ϖ曂ܔ睗㲣畧繵ΕМ㗬帆䋫狭ⵀ代ٗ洗㶣渔緾㄁楜ີᭊ繓䤌࢞Ƭ㭨湨籣⊯㬴ᶍർ౥卖侦王碄༇箽ワ㕣⮗呓佴⏐㓤㼦憛纎៍滴㬪⿥㌽㪕摕ㄔ͡相㞱䨚┍廕廤੔涐珝᪔こჶν㝇儞博樊ൌ㺹抠洙঵஗㍹ޅ̺๤㸞笥䀊㯏↠زᢧ㖣ⓗၝ睸湧员埾忋嘼Ῑ䇛ࠒᦳッ宴⧹汤䐞䕨㥖䕧်ϖ刜ܶ欧㇃ᘭ呝侈幺ട囚旦崿䒇凙欚ᴻ∃樆㡓潥䏏຾坿ටἸ䲅ᇭ獩滾ⷝ汭筵┄䏤咢㞩䝺䨎咅ụݖᨆ㮃դᳺ℞揁౎夦䩪缁傉১㰈᣽㾵☭任Ӧ䴿㝲㺬岺䲒旕㈃刯桙⩳⾮♜澁⫒䵔徑嵆㇈㊝ሟ宵ᰧ⸅擶⅐࣫結䴠㜩燧ⴻᲓㄫ䛥᧋㽣Ĭㅔㄟ⏷垪威搧௩撐ǲ⟻渘种啴ㇶ扰ᐔ䱓ᖮ䠝ᘿੁ∜௃಼㎳攫᮶孯፮㐼㌆淇㐉ᲈ⧖䜓椈惝㽕兛Ă⎗๿坉矇ಾ᪙䦧学Ṅ絳䃮⭞筻ϥผ㜁瘛䏍ʘ㇘杌殄煓ⵛ森㖂数㞹䏇䳱梏绋䚫浌眃慵䯻哸Џ⒞偩渻⪿懍㻆枕Ḭ粽璔擾೺ֱ交嵹癛kⲞᧈ揙䰹㥓㊳媥懇ᶜ᯴䥂ᔪ≐்䒉㪚␉ᆥళᗸᅽ牲皧⥕ⳛᩗ䯗䋥㬔㐜燄疳䐃ㄿↂᚋ兂盚㙑䣌ョഭ溑䪁㜸昹熨⍭๟᬴溫㮏ຑਓ䞱Ẕ焽姯䙞瓲␍亦㍆猆䳭櫄槺穗ᡐ粡儔ᱛ峸䏭他㩱冻ھⲉ⧺柯䠿⼥⯭壸ᦋ緢杔㼩亣⑼㪜䗿ᬶ⼈溓㠔᝜ㄆ卵䴺㚙珒⪿㲍⨚嫴漘狹巭⥛唁珍✢㔹僧瞍গƨ⚴᫸桃✄⟾䳦涹䶍嶹䠛㦼奿ᨍܫᷰ申㢇兖⳦䬵䵎㚁傶᤹ㆈ嫚竽ᢌ㎫ʭ檱૦斚䱦ら䶷嶻妇ǿٖᠼ維ᔯ═⌇㥤ⶮ㠅䔇ᅔ֚㨀嘥Ⲍ暫狭ㅙଅ㷇䳦㛙䂛疸粞嗤堌Ṫ查␬ⳕ䔞吉㖅㫵疛ㅼ㇁昜埏᷅㜓歠䡗壦㎜丱㸱惆ᕸ⦒㨊噱Ṍ摋㕌擙፮厉⹑㷒沦㥽炞ᗼ䜀᫲旓箮ے⤐殑瑨ᙕ眦፿矊㗴稪媲梓ۏ㳚ᴏ䮭名倵冋ㄼゔ盃ឪ媏₋⏍⋜礊玹ො㧵憶宺嶌䧁瘚屼测䭏⣼㴜㷯⶘㬀䭇欸綆㗱穼嬽剩睍⟱۶㶖䱂㾎䣆琾⦎ᇽ埈嬪晳㹏᫛䓮䮩瞾㿅扗᮹᳣⧴㝯棄篕楖ⶱⳣ款ཝ㥱瞧⚻ঝ猟ࠊ᳋尋㚌䫝㞒櫤⿍㽭夷⊺㎔෵笥帼皫წ䱗炑毾哌㉅屶汸▃䗾嚞ᥪ構䲍ۑ䫨歇侓㹕痗፻斘䷩ឆ孆渎㱏⧑⃮㐖䲍㕵灗ᴹ涎嘐㚍ᾆ看梌嫙盫毾涄㟡翆㜹㉁淳ᚽ奈漋㩍ɸ壭緹⻦㸩瓷绺糚◎ᮞ嬎䀋㒴ӵ໱㍊Ⲷ㫭紆ৼ窄᫖完嶬濳瑴͒䛰㎙滀㱍䵆坲䮉ㇸ㘴澊湡⊏筒⛺㖡泮ᷩ拶Ṿⶔ嗵囕堦硳嶎᧞䉫㭌沲㐕䞗ᰌ玎抴瞅塆滓㏵䙔㻯⭆⸏ᷥ泦΋熂㶲皅嬤泳㳔ⵜ囯勊濗㻍䭦瓸⿉☝瞹嶮礻㖎⇑䛠挶濩媆澗㫪ኋ嗘矗᭪泫栌屔䃻筽七㨝䋗暺㦃䧅盙ᦎ㊝ㆷ揘Ǽ䬩⒠矍堮ۿ㆝△砓婮殻棌歛朕篨ᵃ㒍愗㱼㢜缞ཅ宖爋忤⿟䈛氓湷㊊疗ᜊ儖丙ᚕ屲溧勴࿑ȏݰ᳢唭氮ヽ巘竓埳壚悛簏⻘䃬ݾ侀牃瓖⧿掎炿㚊ᣎ撝䘎㥏ᒛḄ恴䤙睛牕㺘僑෴▢椸濮䗻糯ᵽـ฿‷⮎梣⍷ₘ⾈㈫傼惘䁼ூᐰࢥ嚱ᙖᲺ⋝㭆ར滦䱎ᑽ䌒䖎䋈嫝啗ᑙ䕃㷥櫶廾翫ڍ❝嫺䞲什粝䇶᳽ㄜ縖ད冾樣ᰌ᭒槩䟃涊㞚伶׼峁㈔߿弱染猍緔爁⸟浐罃増䁝♒嚦么怟⪫㰌Ȇ䭣ᾉ㗳孷烼ኆ墾༗㍡悃ఽ煱ㇹ㵘ᾴ㞣䳮忻悈䎻晨㥬淫㊼⢜㜛綟⾧㓃曶䷺ֆḆ佀㷹歧皼璜仱柃嗇キ彮⡛̛ᶧ癨渾粇㎎⧸⻺ͺ圀絓䆮ᯰᄛ緷侉ⶱ焃徽毟稍ޛ滈縣桎᩟̟挍ྎ㰸柳ử篟䞈Ⱆ泂筴穗筛㚔渌⻪Ằ檛м窛᧴䠓Ḱ㌃孛‶ނ厺㙶㱱檷඿痙嶁嬷Ổ矓橶僛㄄Ⰶᜁ㵙日ƌ㖘᧰篜徊糫炮䞼斃涸⽳崁绫後▐℔፥⿪稽侷ᓛⴉ槵⹅ᬦ椷緍㖜目垽Ḋ義䧯殸ᦘ氎ᵎ㺅笇术ѕ䜘淶⻺瘻卆ໝ斁揙乽㰨穷೶䙳ኆ圪庚竓刳歚涓㎹杴宎榇⃼墒෮緅洔绫䰦㗟幇ᷧ盱䀍㺫঎ŝ㘛寘渂白珯๿㊋痗⺞㷎泋笎ǟ⧥㟞庩壣悎მ猟䏘༵Ὥ潫⸽亝ฃ㻨庸灃华巻崊揩眔㢠樇䉼庖ᷠ㮙帡坋攏㉸⤆䐏⽠㧅憧㮎殒工埧峒爝孎䡙漉㰛Ꮩ㨔⨛ᮾ羕㗵䭘浝㑛壎⏜㤇ᯋ♇㩍揷㾾䮚剰᝕Ⲣ耋絎応㌜揿濷㬤㪛ࣼ㫐䘙村帐珙垏晹㮊仴孛ᢙ曧ऽᶐ䳢簟埜繕᪆彜ᜓ⏔ṉ㣣烕帬䇖嘐ྒ᷶疫䇯巺㜌䞱䙈緽澞盾䄒㙹綧Ⱜ㔧癖㛜༎毫県㮚涯ॎ▚瘗奁涤㵳圖෾䒋ߦ侉㷣擷ٽ冴㷼捒㹜羫懏簼嶔氞ဃ㼶澙⓿屖㸘ΐ滝に撯沞䤓䟛瀌歁犻澾儞㏠厶㻮篝䫏瑛ਓ簅渨籮懗㒮甛甀ས復爂䪾঒眔㐚Ễ竟㣛屿猙㸘⽦㵁烱䨿粜☆溨䙨堥牛ᅟ⏔樝佴䀑甇愾⺜泚᧏㙓㽚盻⽝㦐㸏借൧僧畿፝嘍ᰄ猄縌炝ࣟഛ东Ǡ࢓啲㤫侽珈傺੟ᵬ氓⤻ʔᥓؒ᥄祕‶′㑖㉰᛺ఁ⥽䒾ⱨ篱塆ᰔẳ䂩䌭毖⌑䉐巩樄眼ὐ㯷ᴴᓞ㡰罚┫ḋ砋⁥櫈⑇寞㼖Àஜଢ଼笳堷煙Ⲽ⻫चዹᕇ嶰扤䋶➠緁㶒࡞੍㣤ഫ拏×偕敪唱ṅ䩾҈㒁ས⺨人ई⟬ᖴ⬂ᦊ崱ㄙ䁨 Փ吠ɰ␤Ⱔ䂀Ϊղᨡ䔇昣天抅δ䍡傴ⸯ瑥䄴❸⊿㦩垙䏊廷㷱硏汗ᮘⰇ俦᳭絇妮㦜嬏專῔綣滏睟濹㴛姟湁棓䡈洝哜᙮㿙繼ឿ䜗稟ℰ徂䚫絲ᇁጙ䰎⾧椵繷畿⍣嘑၆彙ℋ瓪Ởᠠᰝ䩃㾪竬泿žḗ緫༠㾄㿽嚗䪝世䟬༳㶖翗儿涷㘍䟳㯫ヷ濞ⴎ䘌㬠Ĩ⻆㐓㛀缵⤇笘ㄟ⬡ယ祱縫琤ⲟࠃఁᾩ㺧綷繿唞献倆㿹羋筦㺟ؚ㤸濬吐稻秿≞⸒崕怋㳖箝睶༛ᬍ⟨⹽翚甗⦾㸜᷵矃庝㉫䂟㗣ည窴ᑰ織恴戓疱O䆤̞憸爛䘕〈甽㾪㽅㹻紳⇋烷枈୿ᗐ縝䐣瘔稤⿠ᡑ羗ૅ糺㫎獞棻䷯∮ᬜ᳙监Ȁ濼毐㜷繃沶礂皃懿喯ᚎ杼傸眗्㲠?ȗ᳴\"䔋)琎Ĭ҈繰Ͼ僠ॿ揠℠䋞␢⬘倨栆䁊&ü纗䇐з痠ᒟ宾㗀氁窣朧ㄪ࠮⡑䂶$僞㈨ಏⱀ㱟⢡䤝怤␩┣ΰㄬI惓䄐拸ཾ⡵ᨠ匞礝ጚ搮⠏၍ᾲ䂽缈ʓ禀ৠᢏ张溡⤴崚̦ᠺぜ悛坓繟屦穷焟掏加殎ᶽ篘ⰗȀ䷡懆侄湐㳤㯄ཻ湋䮏፾ᖌ⶚㋄堾幺悔缯Ļइ穠ಐḀ㓲㌞㼢爦㠔⠽紵v㽰䆛綕窈౟汿䆎ạ㥁ᠡ䠧䐷ᐬ悁è夌縄援ഠក㱠紞嚣㧁ৱ㠻㨽恦惦穾˄Ԙච ⎟ʡ渜⨥启е偒ႜけ䅑˿䅬ॐፐㅀ搎戣᷺刮ሃ扭㟈⼯ẹ浙㤄ಟ橍広َm஛磐䷊᫪德徙ڝ䱊ڐ௥俿䑚༡戝摙礑吸じᾰé繀ʼ޻暈ጿ䷀愠ຢጙᄪ琺㡘႙惐䅣ɂ؀৘័岀䆡ޢथ昭吱墩のᄃҘ䋀܌ཾ◐ⷠ狡伢ᴀम䀤⑄䡠ℎ䆇Кۈೄឿ墀皡冢璥渫䐸硖めൿ㋩ͯ墔獀ᜧ䜟ⷞ徣吧ႂ█目䂝㜦Ȉ崥㠩イᩰ㰀矞ᡣ඙愮㘊㏧䜫ᄓ㲌䌺܂࿐ᛐ⯰⌞皣㸧य䀶ᑌ䢏℅Ʋ䉎ղ૘፨㤟㵁䦢䘧ᔮ㰰ၝ࢘罥䅸䉤ޒઈለ◀埁㝣䘲礫崮摀⎰傦⣞䍥Ҽਨᐸ⑀品䆢㊧⤩栻㡗ᡌ⃦Ⅿ̆ԁᒳ湿吣☞♍懛⴯ል懠䂊催⇉̆簎㘍樨㼇ノ珼↘එ娹寮梅十汼㷍Ũࠀᕳ᧰熤坣⦧崭ⰱ䱘⾫⺉Ʋ糄ʲൌᯪᡐ漞䰢憤䘪䐻㡟ₔグóɵӮ慼ᅟ䮿㙁Ⳣ▲㤯ⰸ䱅خソ䄿䊜⠶੄Ῐ⁐戁㺢➧吨 ᑂ硢僚戗ʃՒఌᐶ娟؞桽⮛㪑樹䡎羠朧繞㷪祗灈ᬏ䭯Ďྜྷ䡤秒漈痽䂌ჹ慵̽զ悜ᒸ⨐䪁ΰ憁弬昰㡇梌 ᅅ䎰ֶࣄ᥸⍠疁祢ᥩ⌬ᠳ㱖ᢓႤ憠α⇎ࢂᔪন罁朣⸦猩㸹綯碏儖ᆨʠ䜾࠸᪘⫐碁᫣ၧദ䄼ቖҙΕ⇀䍨؅牂ṗ䒨䷖⣼☙垵倴翤䂅⽶憀䉳㤉烒ᨠ前⤱噭摥縒㷯ᱚ焨罯ᙔ≰扩༲ᱪ٨矁䉢⩧紨焳案碙ヰ懺⏯۲࠲ሠଐ傱寢熧ᜫऴၙᡭ䄕愼䏳ࠂࡊቹఐ沱玙笤䘔ᰲ忮㨡烮ሑ⏘䖉ขᏄ㾨嶂憥疤悬㘷Ɏ⧚來⸿ϫࣁଌ὇䟐涱掵▛夶ᨾ㟬㏗㝂盫㱸ߙ௳旿䯨崖ὂㆪ䦗㨬ੁ婈⣑İБӑપᛤ♈媱竃䁦㒭Ļᑚ炄ピ儳ɒ䒩ൾ⧔⑟ṱڢ╧擠䔸剓碜䤏憁≻毘࿺᱈㩈嵱㣃❤⬪㔶ɒ璔⃈ᅪ䊬䠁ㆌ៙䟗⦦⑃掦䤒഻槤㒆⼺Ǚ̻硡畨့䦯ᤁ⮝⋙䨨∍䷾梀㩻望㲘ㅞ㔈␃唏Ѐܥ䤛偦帀⟹刵㱠ᙣ緂㣔Ꭹ朗䅇ᩞ暱泤劐毆⟣Ꮔ䔴ᙙᶉ篨噗⑳哽ᯀ⚜⢤娐洳䩊恳椒冥⍗؍૊᫤▟ኞ壂ኤ䂬尼䩗墑䣞ⳝ⌰䜊牦᪕䊠䚖嬜缧气挹ᩌ桥㽢䆡㷿硍஀Ḅ⚐澱⾅狧是瘼┻㑪惽冲ɕ䐽૶ᒔ぀䧱ൂ⃧享焱ɞ濉羃㇣㱿姄ྒ᧿婵↮⧜燦涨Ƚᣲ䦮࣐晍糽砱ैኼⷸ䫱ྂ縚眒㝎晐ᒝ烥㆕ε䘆කᑴ⡘企櫃ጙ堔ıแᒔ儆儦捦䝢囫抰⥘罱㯕ᛥಓ堁䙛ᱶ䵒㨵㱔稁ੈἏ壘科絼᎘ഓᄾ⹙↵घ慤㕷їྚჺจ忱䋣〤㮩款⑄ᡯ㣐ㄱ䐛䘼ၮᤄ㝏Ꮶ昃ᶦ✮瘴Ͻౡ傮滈帍䗣ฤთ冠䮱抣渘䮯嘈㏷徲㎟ᆜʋ䓀ႚᦨ⺨繱⥃䣂ྮܿ穈炀᣽ㆇ␕䞡४ᛴ㬈䍁仂瞧⁫场摏㱫梴ᢏ⍨⑖䍊᣼⾡㊱吳ᷥƬ䜸䩗屶Ӌ冰戻а䤮抄⪈曁獂俤拑㼼ᩍ粔澟䅸⏟䛯ൔፔ㳰硁哼籄㢒夿ㇽ汸ӡ曵Χ惠䢲ቢℤ硱會ⴥྩਸ਼䅜籾壓慌Ꮒ߅ཱྀᖴⴰ休䟢吘喭㸽兓ᡥԐ塴ᐗ䖿嗁ፀ㽤圱ం㱥⾭椺䩍䊞ԓ਑扥則ૡ橗䟛١⮂吥宔伺ᅁ摻惄燘把篭නᯅ叨暎䔳ㅈ⮮瀴湩ࡲ炫फɢ䒈会ᒢ㗘曑㼢懧䔨ᢱ䅈折ᣫ慗⋬⚩೑᭤㫤甩Ђ癄汯䦤煁技ჷঅᏼ⑕഑ᨬ⌈瘑嫣穥↪甴㙈ኙ羗䈍䉮壏ྱẼ⛨簑ዝ癦ĩᬳ䙞㲓墵廩Ꭸ䛄䡱ᙼ⥤慶⸃奦ᩨᒷř璆䓙⃥ᐂ଎ఔ៲㠸匩漳ⵤ₴ि⥞瑱ҷ↥ኖ䑘࿑ᆒ㏄䗩䫂╄䎭璿⅝ɴ㣬ॕጔ䒕౒Ṓ☸砎稣⛦䎖油㉗㉢攞㙗搒╼狦ᾰ㽘䤁㠜孄প宊幌ៈҬ䨀ሱӮᑼᔢ⋠篩市杇婫Ⴖ楒ᑪҺ冗ጸ♿ਹᐂ✤榩缲ൄㅬ㴷╅劃ࣦ⧮዁∜会ဪ㬄宑ঝ⩧䎨ソ湋执ᓇ䨌׺䐹೪ᓸₘ圩ނ润ᆨኼየ䩯愋㈚䎶◻ඩᇈ⺘氞圝噙⴨ࢱ导□攑湧ጒ✛ழဌ㚟ド崲⩦奯䪸᥆Ზԇ䧘Ꮟ׊䮙ኒ⮈柩ă彇楬傹穒ᩫ䒯⦌⋝♕ຮዴ㙘丩㼳僄㡪␷㹎ቨ┄煨剜䕴㛽摷䦄狌䍣㧻㾫刎㕟粈烡ᛠ዁ۯ㈗橪㧫㥉դ⮱⥪㨳╊抓烎䦨ᏽ❀乞፴㳄悁纳مኮᢻ⥏ʚ㒠䦡籛╔䬍ᆒ㲤濩棳ˇ㩫䚰ᵁ᩠擄榝扦╢䨭ᅒ㊡ᓩ戂㍆ⷓ檿ᥞ஺ᤁॹ抂⛌䡢Ồ⋴憑㜜綨㬯炿啊㡽哦榧Ꮭ䗈䰖ᘺⷴ嫑ᜃ዆䩮䪸ᵝ⒗哭榃刵ޒ䲽ᯪ㧴毉㓢翇弮紶ᕈ交咧≗ᎊ䒢䳉ᘪ㫄烩䡳⫅溫溰᮸ነ䌱爚᳧䒇ࢾሜ㲈祆ᴂ丹紑෋䕒橰⽋纤扱䞴ࣾᓺ㋘棴ઃޛ⦭䐆糾྽ᤞㆡᵎ磃犆ᔥ䱇㭑䁌簤䃑搊篢מᾑᨋᇄ柋嘛摌㦀࣑沼䄙犐橩ᙞ侮ଡ଼䣒挂竂൱ፚ㔄獩ᅲ㷇惮ㄷ浈䢖夃冒匳➢䧣ᦼ㓿⯡㍲絥཯䄇᥅੹瓁ॎ㍈擌䧃ᡃ媈伶櫳ᚦ嶩¾幞檏缵৳剣⠒体᷺⭤喹淢Ū䰌͋岃䴌ᦼ劍䛙䶦ᅺ⏬仉晓ӆ佨᪹ज़ႅ璺ἅ匓䐾ぎᾤ∔惂嫳‘簗㺶秹婪㎊熒捧窹䴭၊⋬特䄂㩄泭稺㹞暈ᒧ䦪剳★䢳未⓰䉉ⵣ囄彭㼴ⵂ窔┊姆吆曾佗昶♤滉柲斆彬⮇⣭㑿缯䡿剽┞䮣ᑖ㫬恉晳淦㋨㦱嵉暎ⳃ⥤Ȫ曵䣣ⱶ⨔埡᭳㠛窐܎孝ζᓚᦸ嶼䜍䮒ឺ㕘把抂ᰤ⢮ߡ歜䱄Ԏ奡⎚摅䮽ᑲ㟔巹绳ᴤヨ碲ᵙ䉤ᓴ冰㎗☰侫ᬢㅌ紉慲䦅攢↷塐⢊瓼㦇搑整䴽ᑮ㕔棩垲҇劃Ⲹ㵛皌撳楞㏪斄࿟扂⎌瘉ϲ㧅ᶫ挳ⵏ᪂棔燤勂旕䦫ᤊ⓬祙申綄槪岺䍊⪑愑妸㍆朚䫚ቮ㼬奙㹲ᔄ㇪粹瑆᪈哅椣㊞䛅䧷ᠦ⽼泉৓泅෨䌹杇䪗⣬⛆⊘♟࿻ᰖ㦌悩嗓纇൪估睈ࡡ眤䦓␑䒵亞᰾㛴燹‍᥆甆撼䑈暇瓔㤶琈䚃䥫ᓪ✼淩㲓䏆姬Ꮌ獋䩽┏㧕揵枞䳷ᕮ㽜緙㪒ʧ᭡璴⽙乩㳌ᦌ珫栚䭭ᩮ㎤嚉睒ஆ硬޸ᩏ皎僣⥱ሢ撺䢷ᑜ⩼䛩ᦓ憅旭ᜰ浉绉泸娟緓撋䳇ើ✌揙侨㝇ଯ殲杓幹㳷妾摾╷䭗ጦ⬌䜁帓䯇ᅢ㞱墥ڞ糽㦯㋽摊䤗ᷚ⼬瑑缓ፇ㍮ᆹ獃㮰㳣奋㌍硱伯ᖚ⡌玾碳疄ឪ᜴Ŋຒ系⇱㍩婃䡼᮲⵼秙⸓ᜇ䍮宰⽟碚璢㦯Ꮖ杊䠭ᮔ⠜箉ᬓច毩澱൞纑ᑧ礵∹播侭᱾㼄篙擲细䡍瞺㝗纞瓹礠ఙ朾䡛ᑎ㉗ᩉ拲癧⟪䁳㵆Ž璦奶剂时䩯ᡣ䜗ᖖ㏓ⴚ㟭垽彊湶焜־勸ᗒ䤟᧡㣼料⡓䇅お桳䃗穽糦禖犉束䢰䚦ア榙截尷俬⨵杖઀礘⧳ኤᖙ䡯ሡ⑜堥᧒့䗮䡿㹂⊍፜⥩ቧ朼疃ᬮ㖈奉乒⇲孩⎽⽂憕̍טஔᛗ佣Ỿ㶢冥ⷲႆ䱋瞹⃃ᆌ೻禔஌ឌৗᐶ㝂尙Βᰵ੍碵睌憗Ტ䪣玜ᖻඨ嬫兜翹䑼碙⫮ζᅓ皟侙禩ጃ攝䴿ᢾⶬ䨥᤽樴ᖪ偱⣕Ɑ䋦㥠㎼ᒿ䶐劁⊔楥橃ᨶ㉊塽㭊六᳦؁瘊ᒌⱗᲁ㏼伉師ᧅ翩硷杛农㳭滂ୠᘊಿᨱ㢂曹考卥≌ㆲ癑Ƅⴔ䧋犲ᖄ䬃ḯ孁⑞⪃抄榯㺇♙♣ᢹ౗㱵橀Ѐᕆ㺔㙞Á㤛㦨⦱篹刮⒡㇊㏬㌫๢槆⪿ӑⱌ窇ક(㍗䞶㳅䕗牶ᕴ⭸垆㗼捥䊫悅䏯㶷᭛䉣磤狒㱱䠔ⳃ柛䢂晉ᆫ壦摉涽࣒ㅠ岱ԥ厶䓏䩶曞㕼屹犫ಶ汨㞲擁冑糫䗭௠ធ⼐堎⾲䥪曓慇䞩Ѳⵓ籯ត䗮⎞ឯ㚴孎⟂纉㦌ષ၎⮺䃙ᅬ煎妹犚摒⧀叁㵸癙≢掅奉橴棓䦞勏ᚅ組⑷煃጑唨䑩ᆒᡥ䗪米ὓ冄勍⤠ጷ䑀⪔彎☼堞䑝ⓥ翗⾾㭟㆒抭○੸ᓏ焬兲ⱒ䝅皒ᚵ⍋㦴㓈噳拉䖑૧旁ࠧᡑ⠼壅᭪㿧⏭䁹奆ᆓ挀׏ఋ◚⤤処ⰲ扁ఫ⪷⿯穽䣐᥺ⴛ姤䉎ឦ⢌婡⓼䔥㶪纵㉎塼㣑㩭⌚ֱ獻擛䷌凾㝲䒅ἓⴶ癍∉商ᦖ哖旒䬄➮ⵦ᠆㉒壱䃓另䑕౿⍊⦟挜⧃䯆ᘤ⹰呫啢糥ዪᨵ睌ᱹ⣏Ź猕昕䯛斎⥈宑㞒嫅䗪޷惉ᱷミ犓ˀ敥䌰唚䫘嘞Ⲅ䚉អᾄ╉暷ೂ㡿⌑礵㍥暪⮭戮㺏→炒ຶ៪㩽ݜ㪲峉旤ᳰᒠǩ᛺㴪䌅緪䜷惋ⱸ㽔ᦅ犭旨⯼ណ⦥ᵪ☪溙ê岥ཋ爲㳁憛娣秺䪄啁⭟ጐ䕴夵⧳禄祌晶㉀Ẑઽ䨒䯌䞨⭻ᕞ≜盆ᤪ琅摋䁸歃募䋙╎䫲⠌侔夥╲䜙敋灆案䥵Ⳙઞ⋣פ⬕᠚䡲幥㮘䘵ㅊ灴牉慼㳞湶䫱⑚⪨喡䳼弁➢伅篪Є孊ྐྵ㋝妒ᒻᖳ㴶⟹ⴘ培ⵒ兵淓汶É๺⫙極筷◳䌆ᕥ甔勺⺒恵Ӌふ᥍հ⋕䅤⫰᥏㊵⟩ⵢ徵㤄彵ᕊ䮵哌↻䋜⪞વ斥犅⑾⡈唵㬒眥寪桴૏屵孑熂ᓼ攥㳛ᐬ⢓抹⛊硥ī㡦峎๳ᓘ↋猒喋採ᕊ⳾Ὡ⚊灵啋䎅ۉ㊰ピ㕮ⴑ喦⫨ᚘ⩲刕㴄䡵擋橴ᒯ塼嫉溚ⳕ啣剖垅⮲吭⽊抵㮫簴Ṏ典Ä䞫೮斩䯰䘣䢒夡⠒洹噊ᒈᣯ庰僐ॲ䋹䖞⭚哮⣅ᆾ⺲濅る㔶ۮ㉶૝ㅿ欌好爬嘝⃟ᛱ⬜䗩狪䷤ᯩ╱勍ᖌ᪷禠㌒ᔿ䯲姕❊橕᷊卶ᴔᕻ擕奱櫋ᗝୠ唪ⱖᲅ尒撙庒⹴Ê却捙啾㊾ᕏ⩮旝ⶆ婅㿊䖅亊㽵眭楴䛌㕩ʩ啛஖坭⿖孕⬪摕׋⥴應㞶壎ⶔ䫗㔠橝坋⧘嫍い晕㫋ݶ᛭ᩰ䳜楻泩֮⯔樞⬧ၙㆯӥ䝫嫴嫏樈坚浪㳰▉珡៾㒤奬⯧┪㹓㹚װቼፒ僃ᢺ䋜捱ᓚ䐢棘♬噅㥓㩒煋㝵滅♢୕ᦹᰡ窬៷Ⱟ彇⡞䢰勦ᨖ㍾六㷐嬏凂樹⚊⬆嫩㶊摵撋糷ፊ昀糜⊑⬞☟岴ᘋ⽥ᴊ㡣ṡ傒₦䷏䡾㛅票૗斔欘呚侚對㐊峵濊⭶泭㭵廝浻䋪姆⬭ᔜ〗ᒝ㈰夹䫊岷叉፴㛈䙭櫊椼⬖搷⼂兪垪毵槫旴䏆穲曕๰⬐㕿⮎斟ⴻᐝ䀊录䂋౶潵仚皮᫯䄯檾圙䴯ᨙⷱᒥ劋䆅Წ㹵䳞ƃ甛痶⯜嘌䱴厍㥤䁵勫㡗姌岵䝐䍩礂ො歯新淾兣㵺淅်⚴槏÷㋒ͷ状൐ᩂᙡ爼僞ㄦ獵携ឺ❋⃿拋啪㎄㥞䪐㗓⥜巎♺穹珫ࣶ翌䝿绀ⶐ᫫秀櫿嘀椞吒ず擕愋㽥㧌㣲͆⍶挋䗿珱呱⭒凣⋪栭◓㫷棊♴⛚喓଑◸匊曽⿱央㤊偅彋俴嗭㽲ᛝ⥸嫪旮櫷ᔓ⺛ጃ㮂悉澊仅ઌ慾ዀᶆ惥嗨㏅噘ⷷᖵ〚欩ᖋᅕ盏䝼ǘ楢卼㗅㋿ᚿ⢰姃⍚䳦⩋业⧍彰Ӌ䕲̖嘔櫅㮸橧Ὕ␭ᷕ窻ॴۉ摹ዚ⎅⛲൱櫼㛥⥒剃⛦緙ײ繗⇋慲່᎞曂ճ㍼㖳≒刭⌺愹䦓ȷὈ㵷⇏䎊ᒥẇ橎⑿⻢ᵓ⸦暅࢓ѥ៭擰ᇔ嵰䛢䷫殪㛏ⵉ奃♠緭ᜫབྷ⪏ၻ槇浶暧㕅ᬯᕼ欚᫳㜆奭⥋᯴䢍䣴㧙獧䊯ඏ᪙曠棧⍥㤸繕唊ἶⵊ冶䛿妁⳽ී᫼坳⡹唫ⓦ悭㌻೷㫎ॿો捸䛛ญᮅ嚔櫉劂㊊噍㪻烔᪊╼⩊ඁ᜚㧤宱㘎ඵ墓⨆柸ឺ㓕⊊þ㋙⍰曺ො᭺囹〙幓㦦擭忪⃔煩彻旎綗曫ⵥ櫟⡄⾃ሚ㎆狍涻໶ێ櫽ᕗ⭥᜝⶟焥嗾⻥堋㜶才类䵕ω峸ৌ卢᪰䴧᭣㞔榮壋⹚篭耒ฺᦋ捷⋔疐勅ờ䭲㚒櫁堜⇊姕禺䡖ᚋ㺿䧃楨嚴曉ૌ㟄⢵它≦展嗪懵䦍Ӿ䗞⭷嫸瘓䪑㘛ⲉ囋₶墭瓊凁僭⋹壟安૷䷦孈㙚梂捣₈篍◃囗佨棷㗚ͳ䪯䷀婘㞢橾Ꮃ㚺埍໊㏈ᙉ笲ᷝ綟嬅敽孶囮櫜响㤆䋍㣊凖犩⫳姜㮜㜟ඩ嬗杪澦唛㙪伕ͻ哕׋灳䷋ඇ曍㖦ᩮ吳⼌底⦪瀎䇣烧罊囷ᧈռມ⵫ᨻ㝘畹左⨿ᇾ⚰紋磫礌⠢矓㫄◬挰Ɏഎ冩♇ྕ֔練Ѷ䆉ㄩ൑ὡ㇤䯴暲ⳇ慝㭬凚䩪ഘ೯⳶⃩㶇真⶘嬣㑞漞刻ⱆ淍尃筴㗌ὲ凔筺䚻⵵⫹㘻⿽嶕⧶塍л奔ௌ孲䇄嶑᝕հ⬶ូ櫷᧻㻦欅ช乗䦏䧹叉妅ଔ䵿㋞㚙⬼彣㡼慕ừ䓵䉍ヽÄ浦ືⵕ寐疾桌剬㸼泂Ŋ塔៏ᔂ዆算䛛渟劄田殳彛㧮玁梺ߵ㩍䇳懇ⶈ曤䷞㪰皶楣尫ⷮ壥䲺秶㣊᧷ⷙṹ伟ᖐ婄瓦涉ᛝⳆ䶅ݚ緖㿪旱啑⍮㫇昙㫽㖵⸙僣㡂媕঺篖㏉⻼ᱞ΃⬛喾㩲➙橛዁⠟⎍఺㎪Ⲏ惶淉ង嚻ᶠ㭷ᜤ櫫ᚻ⧮煙㟻❗⃊姿⽆慤嬋䵫⫕㗅毁ቕ㯎䤵屓䙷啬⧿槔殀曑弖尲㔶濶岞䭦亽瓫䆕ྈ᧱׍➜ཨ嶐獝䑂ᛑ廻⌆绽浊ᵔ⪈㳳毌瞀盌淣寃㚮浵录㠖巽≺䧕Ίᷴ筝ྋ溶䖹寿㗋⩳哃⠎塩ᔋ撆ᭌ䷰௛⎎㛝ᴣ㭘㟙⸛咃セ㑍䛚೴㜈⩄ውᆘ仅ㅿ娣㜌毙冷⌾䖙Ⲛ㔖が⏽㏜⶚囩涍ᩱ睛丣必⹦堽㒋କ矏痻䯑ᶐ糚巵簰疽⠻榤ⶾ䡝ϊ愖䋨䏲㷌潤⻶妘㨶㡹滝宯㜖复哛㚖௭ድ毄瞆⻬㵕ᪧ㜕⹷嶗⹖掚厫禥皍䯹⟃井ẫ崦䨿ᖒ毫咽㕦姅暚᎖瞉寽ᯒ垚໎㷧媓ᛶ槣彻㓦筹喻栵䖈绱្➌㜉ᶞ稨ᗃ步坏♊秽桓㮔㮍⯱ᷓ╦庬啲剳㜽棇崵㮊劝࿚檥จ囱惨㞂溭洪犜癁櫗冕Ⳗ浵敛畷䈏䷿仂涝⻵崼㵏㒛棛ዝⷎ前䟛㽷Ἂ߶濅բ弄綾空瘃漝偯㩞䭭䵺┕倉櫲濎㭵综啝ᨭ瑈毇嗯㙆檽匚⟷ଊ⿲ᓌ坠炶ᕣ䋊痭滍喧⃎憕䷻籖։䋼ᗘ⾓㛱ᷜ䷥矷ಷ啇㩾犍涛૴凍㻳㿓彷弄嵞稰昳棵峾⸞厝‗ᾉၕ◟⾍缌嵆媂㖺減岇⧕Э☺吵Ƌ⓵㻒宆缘ͭ⬰༐ 媠灾䈝愻ប␈䍿㷁䄁椘緃筝嚧滧帿⯞剝Ἒ㐯嘈㷲傍㩳ưᷚ篣㞡沭孯Ⰾ怣渧ഖՋY㟂ğ仴敷⯀瘾氘幀憎倥◛⎖㶉䏸䣝Έ㹝帰䫨⤱渃ᩧ㻚姾⒉ࢵ䗴⦾揃嵬笟เঠ媂ⶈ⳧㾥ഽ㇉䤯㼗䆆䧤㵦䳠㹟₪₤䈩౰擽↘Ⲧ㲛挌椩狣䃻⽭㜅ⶊ㤱䞚䝉׌㛴ᩡ栲梀㊭怦䡋҈惁ϡ爣樶沁ด㝣搴䅂㊂Ꮚᢍ&ʙ☲⣙秽ݽ删ʁ冸⍡↢⾠⿶჆綣丢Ɗ䈞憹砄滷䛇ไᚦㄱ娿䁡梏礷↹䏝ٍ怬᧸㟿儲　田㽣ᘽᖠ⏄ᄇ䞈㻧㴁箱泈㥧⠓ᢹ㱫慛㈼䔌㐥ᄃ໔䐀ⱸ的ἤ㎰撿㢪ጀ㬊乢ᑒऻ⠽䰩䂅އ嘄䌺䜨淰㦭䩀媠牣撣偑_碄惙Ų摃崩㑇ⱅŒ嵂焺ᨬ˩嶀ᇶ畈䪹࿽瑨㙠ᯚ呃㲝ⲕ䊗ㄨⓘ㶗໚đሁ䊫ไਸ᳸㣑ᔹ㻃䖯ᑗ䤽䑋㤴ò䠅䓯⒎厍׎ℼ倐嶁耍䶰ᏺ㮷圦㒴䇀`ڬࢌല᝜憹ᒬ椥咫䠹紹ᒅ㢹䱕ഖᛴㆿ᝱䧘給擙➔澈梊柌米⏹⁍෉˔㿵۱橠㭦ဠᴸ滮姠䣾㒌䡰ƒ⎚Մ㊐ೄ⟣⡪㗴成䑛♋到凶⍷㷹ศ垂۬⎸眪汫犄ԿⲠ῾ࣷໍ㨴籱཯ⱴ㸈ۑ殒ᪧ᧨崎ᜎ䏩⮺ኌ傷憊捵琈䮶ᒘ㯴捠摀ఖ怾䉼㠹㫀䍪ऩๆṬ㦔Ḙᴠ⻁㣐䰥㚫ᢆ䣶ㆿ䎄㬥棶ᩧ搳呬冃㙚糧塷⢠?䙸湽⾕ದ焯ᩤ幜ᒔD冭砱Êǰޱ⬘縑碈༽᦯㸹ᇲ㯮ॷ␧掉∬Ԁь㲩づ☃伊橒刺猹Ⲇ䞐Ѯ᷾䃛ĺɐܠመṈ獦䕣֠⢩⻔⤈⁗掃殌ゝ¨ȲᲑ䔨☡ᅀ㌾坷粒戧偟ࣵ䄠仮䉑䵧⼑洽槑ᤙ⼹㸎䢝瞻㪭桨⠑෾͢ㆤ挠ᘳ↝ᦱ炼ై⊙ऑি僄♴㎱ᡠ।簑䑞ᩇ䒕梾Ⰲ㐱䓣ᇪ磂ᦂ༢ᡨ㈲੠॰塆ᖬ愻ㅜ㊈挠䧇捖Ò䉅㹄眩䬈ⅇ桭怤慖縱攁⁩ጲᗄ乪᮲㙤粤ኳ䘠呮⯍ћ⒛揓⒚᎖ᇔ䶨晈ఢᖩ灃䭆枮咆䦺㊆礏঴╒ƴ杹ḑຜȠᠠᴡ抢㡣㼪䠨层₆⡺䄇ཙᵢ㬄緩瘳ᓠ乮ᄼ〢Ȳ⤂䦩䃡♴㐙ᥲ㕽➬䱅䣇ᩬ抾珅䪏┊Ὤ厈䯙අᵪ㤨温禳恧፮款稣6攛䢛Ᏹ❜䶔ת㾴烉煳㠡╮张啐檋攕⨁ᎎ❤䲙ᨒࣴ絇㍳≆㉉媼兙檂ぉ਎厁⟗ಱ檪㗄睑笰秆䞬₹Ṙ䀾㔀ଠ䂆屮擩煓晅ঐᦥ叻灀Ś̥Ԅ渠㤃ՠ⎠'⦞䘌ঔ撚磃ᯆ⼯湦ᒬ⢅⌰③䡥ᅹï⫄嵌㐠ᑓ㝠疤䴢怨縩㔃⑊卹ᆩೆṏ晨竦ᎈ栠䷩䪗㙓ٚ㋙យ突䛢ጬ挼㤈ᬠ忠渠缠椫䰀俢ⳤ䂀㌲ƝȜٯ啍䗎ῠ⻑ເ嫢䭜㐢…炗Ⴑ䂛˧䝶㸋ɿԠ榝䫮ඎह倱塾戏㇭䐙会ᵘ情嫱椃夰括␣簤嚚ⳮ姙㌪暵䴲ݞຬ濴じ垧✪ሠ⨧⠶၊桢Ǌ栂ோᥗৌ棰㛓Ԝ竭†᭞១癑妫᳆柭䴲Ȁ嶌泠痀䄆喣κḬ综ᴄ㨈珸烗໱ẉ̠٠ⴀ㷀㩯呢䍐㲄♫㫿厁᳁両〠Ѓ溔ೳ༈⏗䞡ทẦ㕬ᘹ籓⏇࣯Ц⍓-೩㨛ㄘ䅩窪Ủ㍄晥࿰抆Ӯɣ捒⚌䴐伏⃃柉倏φ㶠ଐ⇳෇䳭ጹቖ暅唇ᦨ偁梙䷻ᱦℌ樗ఎ◈⻮ᦅ୑ᲃ洄娏㏒杄ȗᱶ㳌晙單㖆᫭㖹䭛嚜⡞姣㎹枰ᄇᣖㆀ湰Ɠ❦漮㛷孛㝠ⴆ䍅฿智熟᨜Ȍ毹厰䠶狮答⺈ᳪ尰珯渂˄͐πਖ਼帆╹㇬ᴷ䝐ұᴒ㧈୐ᙓ互䋮㮦ĥ库᷊⡌⡸⽒ᴺ䋤勺ఔ᜸⹾䏜橯䘉涓䐡痮ᮼ絞儴㳻㧊Ḛ⛻嚯ᨦぜ澱久⫧ᙀ䆼㹜愢㴊⠧ル栋ഃ᫳ᇴ檚䊪惇䶭崡͓⿁䯝↷珺汬刖ṵ愈䲢ྀ߱c䏌ケ嬪䀯璏Ⳝ兴ڔᴣ堇⟱璅掛壵籎硟῁㲣䈂浆綼๽Ⱛ崅⚆珍㯋尖␽濾ˍ㝳⼔ଣ捼⺀媖㓃句氎䙸㹏猣磙Ⱐዢ⣀䭁ᙌ熤媡㖅֡牭ᔛ綕吉᯲⫑ÿỢ樃㭹㕠毯啓⃞皕༧ᢔ␾෴䂓ㄔჼᴵ箏㥷椠࿼秥績劶ᶛ屽癑?壹㞁䱕ធⅆ䜝௻⑐卫搩ⵌ≻ᡚ⯀椒眑䯴ᰂ⼬氷᳗⸂䔙:楎堍㡗㟋ጞ仍緕㪗疷梋儥㷾粣ͪ᭏ู☇ᐲ勾昗吧ᜊ⼼尯姏䴅桫琣ᝎ⦌瓙沓䃯◘䬾㨲ⲭ櫕兵㵦䂣ಪ䈯䮉䷻ᝮ◟䰝᠒⽾瑉㑏㚑䖕㤶弯咻坐溓ᐪ䖰fᘫഝᧃ刬矙溫ᧇ䏭㑻དྷㆎ೹䗅玨䚘瑖Ṃ㚥䛥亹䮱癏ㄾ稤熌⽡憵嘶㸝ౢ媥㦧䉢ⱋ⎶൏个⋒榅૵懨䯷ែ⽖⽿寲湆报畛寕ॿή拢坨䇖ᖂۆ⶘Კ㘅㼵珵㲻୏䴉ˑ䖌଒⼽皰嚖⶘崘䟊翥䧫䑷孳ɿ᳒㖝勹嘅綦稠ං妣冿㾶栣×㺩ዖ忞侄⌛◟ᘬ㝲堥㟟㉏૭⛻擢噽⫞痨ᬆ喰毺垤篛⒭㽲穕稡⍷㢀⹽᫕㦙ᬟ缋ϑ៳⺻瀙㖺拾䩫ᐝ䢕‾࡞⛅Ư旯ϙᚆ⵨Ἇ扪ⷾ岣⠆に啺☀涎发ᑆ殭涕⽡☑㿊緕檡件䷃㭼⛛涉惥嗷ᵎ坲ᨔ妹げ疫㼣᚛㨔尸擓凃㾄旰崨ܿⳲ弟濟㹅㥑橇㵭椽㋜冉䔊䖠␀⚈砗Ჩ湈ȱ村㍆䋌㤸⇒ᖒ⫵䗱₸䙢∈ۣ㴔禵硣G䷮䏃⇞再䤇㦸ᚈ㝂㮐ѣ㹸絉䑓䄴捰棿⇗篳ܖඵ೘㛈ƴᤣ㘰濉亃䡗⇳᣻ᇓ΍䓳෎⍁Ⴖ佮ޠ̸൉硓缊⢶⓾䧒ᖑ打䑷ࡐǼ⋭䅀؂ᬐΓᐰ㈣倥䀤Ḳ⬓?⁴兟Ě۪லʪ㶓搁媢䫣祑ᠴ䳪䙙⁎㜼沥᪅㰘斵䭨๷઎⪾৓斍䔏䷏⇼䟌ǾƠťu爻ೇɊ䋺姗ഹ✔1⃊㛼ₘ䋳㻤ᯤ⺻ㆰڏଦ祕判朖倷ࡽᆂ澥宭Ά攘㶻䵓䤢泿㒤玝∫䷙₎㠐溙屃㇪磍䑻罖ᷬ椋㗟ஐֺీボ䜥⽥尚㟶楩儕㵠暍ૼ姒⮞根ⷛ᭱ᄞ禕㰲Ⴙ䓠ᘠ⅃櫽ⷞ率磺䧢ᯟܥ梭庣〶砱䇻䁌哀䴤嘢㐢䠲䧹᭣暦涤獛㆖欍䣋˗暏㫹䷓်圉Ⱪ⮫㝔攝ͻ㴆痭灨⛖㮍磺ᇞ⏁盼k孻䄓侊Ӑؤ植宕࢖儌ဤƉ琼棰偨尔㠄渨卧㤸̽熫ៗᎍ䋾姑箜圜涱當᜞濍尧㛖砽栻ࣇ粏ࣽ揟䞄Ԇ㮽㜢澊ϧ㲴笘㍛䲖犌౾㒫枋仫ᶼ厤矽⇝帐䩮溍湻Ⱡ毮熾⷗⮆件淵ᐔ瞋噓彃屎紽兀ᐰ洏䣹凵垛伊ᷜ⢈潭᪫ユ瀉砸̜䏡䗸䷑ដ㛩ᷯ射睥๳峻㋃ʹ⋛䖰筃巺⯐殈໯ฐ吊盡渫囗㪎焍䝛恦戏˹ҬԴ椚〡嬶矑渝ᮯ㾴璍巛䋖༏৽ᗝជ⠣䘙壜Tתݛ㟢င̃氆儦娵䣙ᒓ盷巒࡛∗䌛夠Hᨴᵨ㓱羏呧権吾廳㶿恝盝洞ޏ㚨惰෡༗式奺篔ᔲ塕䓏㯨⇯䉢弴ཞ欤ᄛᔹ瀡皣࿝ྒྷ㛽᷾ᮀ㙕渫啯ゾ矤ⱛ皖७寈ῒ䞛䣤vज瞎湻忛㶞悽緛众༌現㯔喚㕁㷂烥瘹⌞͏㋬榑汨紱嘎绺㟑宋漜⁚䃙×渧嶚㽨簽䐛␖ᒠ俼棒䓊绥綰䣜癭涻婣㖮災戠䰮㜏Ỻ㿑㎛Ἓ淗簄末折ɏ㉾砝䊃耖ㅚ]㈬Đ྽槑箾盧汶¿㭮昣䊫ᄖ枘࡟ߑ殔绪ኡݑ眭檟幀พ涘⊛尮㒕⡚翓℈䈆㸇範໅澰㿾㈞爠ʧ‗庢⾼⹐愇嶓ϳ䢀໧氠ڵ䐫࠴䠼倳ĲǪըࢰ᱙亠✗Ạᥥᨦ厞ၙ冡⡣矗洧廬㟡溸粧䤯਽љₘᅨᇴ䏲 ⱐê᧛㿨暮䱧ᙖ檆Ღ႖䞟⡇偘⤌睅౱⋜໲Σ祻⾖䆍᯿ἧ.扅ၘ㭭瘠⇪̐礔௽曀⩡၁᯾⢯Ȧи緊㭋㛝瀜䄒Ǟ羘⹧⠠犣弢㟕爴ᜇ倵簊ᇵ⃀ɳ㘎擣䫛Ệ㰌᧸Ҕദ⤂Ϊ䝂㞡ไ㰢歬癃秛央汭㙚⒝揅ሒ䎵䜦絒ᱵ尧掱瑩厛℡ڣ嘒㟛⾌㻩⏒䜵༪᳸ʳ㠆沝啧᪯䮢ਫ਼樥&ᠸ縍炈砞ᵔ㧐఩怳䡨ম匽䟾ಖȩ凸⑶䝁ሊḺ䕀؎緃眓䊯㴾䒿璘ᤋ漌Ꭿ⁏໧泬㸐笡滚䝋綯噓࿿毗夃㈗ᆬ纉儂 姃彩愃汨⎯暍剝Კఫሆ䳫䞙๢⁜㢳㠑戳䪬塮睡㷾ࠢ㐮桉巪⁒䛧溥忘ᬑ縃䣇田似䴧ᒖᤄ僕⎹箃瞺ᾤ䌿㆜ჸ៛孆奢䁞⯒┗䇾淓幌佉ᵀ㻄簨斳怶㱰ഀ摘௓⏙樍嶢㡄素≡Ȓڢ܃映ぱ怠㬢༮㒛䌹⡺䂐Π䀬瞑綨℠≠憼猠䚗%硔㏼棑亣Ṡˠঀᨽ䍰䣡憿墤嘦䴕̘帕࠵䂖⿷Ὓ㾴泐㝇环ථ䆠抑›伟帆李睧dԨϡ毭橇扖ẼĻ戯-ㇻ㬞枠ⵃ̰ࠌ笉眝犛ソ掾❛ෞ琦㠺_⟈Ġ∦㭀ཙ楓啨ᓯ劏卝⺛㤋᧷᨜枥伓₶㦬盙湓䀰ᳮ禿崠᚜䴈娊㐃⡨ძᾛ峌獀᫓堠嫮㲾ਸ䰬洀་㏒㎨䝛ᾖ㦋う溓䢇≠᾽㽙㰩堸㧪ጐᜬ焠堺ՙ繃嬳摏綌᝞堪䴒恂⢘䁦䂺Ϭർ眜ዠ㉠䔯㲲泤ⴥ䀭⑘㐿⟫侥䐚㣜疹戫爇篯溣ࠦ᪢ᆗ塊qጧ懸嵤㽜炙掓䬷寮➾⍙㲝㩋V玪僜⻜ₑ㥳হ掓切兎汿୚㺑䴉䗲䰋柃㛗Ṣ䍲紹柴ㄧ૯柡⭞攩紌燺偅実伝漞㰢纳堫桳ɗℌ㥸憚ᮊ׹握析Ā帨喒粴皐⼠ᙏಿ悻ㅟ猞㧸市柘⺀Ё㱂盯墫囀㉎㨼⣘ᬭ㰰汍௅杋侩ʉ㾬牅睫岷乎‣ா熜␶☚⸙៫儴待㦔狅穫庈差㬌㐗库挊䨾⮥᝹⺄䉆㯜獵罫䅈૎垽㔡庛䬁秹珣៧ྫྷ庹㧌熅淽掇畡č孝旐猃曨᷽篝俨皥㤲缅滓枷潎罭囜↝撉㔗ࡣ❰Ňᴥ㶺㛽ℋ娐䘗湡䋚窓夻ץၜᜤ⺨庅㥂炵澤㜈䩎⥼棟ጧ⌃ᘏ⯭枽⽁⃞ߪ硵挐ॷ繏⵽Ӝ喚ഐ෮珈栕⻄帄䍞೵瓋䂷ൎ僿嫝㆕欑秾珬圸濓―㧲笭梋吇ᇏ暍䛟㺖㌚؅䮰߳⻠ᷭ㣑㰤௓掷曗乼Ӹ嶔㬞㧦比桱⇖嶤焆疕礋䐷䁌斠狽ᶒ䎐⋈寯❟㱞⏅㢂翙經瑗໎承〧䎘጑⸆ᰊ垚⺑崕㮊灭睓兗ᖏ䍿奚璡✛丝㏹Ꮦ〟ỹ㾌瓭搫字扖勾⃚厑猗䷢ᶴ╮滧ẎɊ㈄ᱻ巻疱䌼緞㷑଑痬⯣Ƒ⽨徱㤚粵窫榸ۀ狾偠⮙㴀෩琀㞄煡峩㥦焭糋廗᳏䓾櫟䎞ᡑ෸ᯌ矠潁岋㡬疭筻娇璎ᗿФ᎜圕◮將杦⼛ྭ㽒睹暻倇㪏㍽泚ର嬛㛺帟ܼ圣庐䚖煕王寗䤖淶䟝ٝ撋ᑘ఻箈⾡౏㪎㎴砋糗㲎ᗽ珙⮗⬝⸒㰅ឣ⽯Έ㩮碙筫掗沏䛾䳽ඖ漒䷤簏札俌峭㠢箍沱獗䗎䏿༐狚弜㷧㮾㟐⿽帨刞篶楿Р㡰❼癛㪖抙≝Ⲑག⿷屇㧌ပ枛厗㸏㗼࿜䬤㼛嘞篓眭滋峆㫞猙泻䯗伎卽῟厗漘䥠篵㰓ྣ沒妡瘣牐᝗ሿ翾簣玞夡䏼ߝ坢丹↠Ռഠᬣ崻⠾刏Ⱓ‧戈ᤔ导䌶㚐座㺚瑀ᘋ咗ጶㇾ務綘䈜੒ߊ坧滳尧᳁㓵澫妗ᴏ磼傞掗⬈布Ⰲ埅滪崀穲禣罛瘯琿㡜ෘ徝⼔䷩尗⣤‏屻㽾㖍曫嬀堏呝晛碕缝丈䠑༢ᾟ彡㫺砣櫽桯績₿෾ᢡȇȐ䠓垀Ĳ㿠線筼൧挷⌿ᩝ沝⮑⤚搜㏣砙ẋ庿㫲瞣死䄯圿埿䧝從㜋布箶杖瀆忟㰾筣碛筗㒿䡣ᢜ礕ਚ㷢与俇⟘㳈撠ݢƳ搯槮砽䚝䀢ᖃ㸂㯍矩澬㾋㭡繳磇涯⎎⟾᚜㤐ᬔ叭⟂ပṸ㶘硷㹣矛羯㚾㑝ʟ繝缌Ќ柗౧‚㼨㨡箓惫䡨䡀䥝Қ䴓⏝珦➹㞒凒㷌縬瞳瞛嫗ܾ㙟Პ唛䜟瘝㯇ဘṩ尹㮑繹焇枯䚿᛼篙㾚樞渒殮⭟Ị巄㶁瑙穇塮屾房呡䀩ల塐柡࿷䙲㱉壅眠ષ峯孟Ӟ̚䈔ఀ៪睵 㼋㿦猫瞇曯ѿ㕞䷞⌗缘珧桳伸弹巟㫥烑柭絏䙿㚼幚侔稊滢埱柼䞚Å㦔砍漝竨⵾㝽纞䤐笊ᗳ毸坏。幈紲㳃簋粗彯᯼㒙䎚伃䘚㯽༶—㵸笥瓍渷䆗ॏ埣௜枑瘍งឲ侢徙㷷㽞琋笧套ᅾ澼᪚壕紹燯䠇睍῅㰤羱㏹朷琠庾拞ẛғ嬛ᰐ導␟ሞ⋺ߔӝ榳嬳ዾ旟ᙘ℟㘁㐃垨⼯佶㳒罹瓻礛呏㶏糞ේ㞘∕巼㟃俈庄⤤䒵窻栫䗯䂿Ⓙ㳸ঢ়⸞ᛲ垢⽾⺩㿌䖽繻槳䢇桰瀢⾥↙⸅㸚矙筬怋㵀緮盫擧䝏囿᫽ゞ㞕瘏嘌᠎⼽彫‖祒瞝汷儏堎䰼姚⶗ᘀ⛧厭潻怉硜祵羻汇ဏ緿x䤢怩ᄖ㷥㠀埠䟠粰&杄࡛熫禾䟞犚㬞昐吕矎⾷廪㾾翶灋矗绯䟿淿⧛ᄒ⢙᯳傄濼+磪᪞簈گ䔿ٟ卼塤⴦䴩緣⯶ࡂƳ㲎Č࿱缯劳⠎㲟᎙缟吲恘ࢉ坟幀ȵ΃爲Ṉ⿀㥡⊟䔚㾗ᐚ刔倄潊㾇扔甝揰Ự⠏尡┙䨘⚐栒㟱፦㿴Ⅹ秘ᔝ畱嵨㥡Ꮎ䞛礛䮝篧箮信ᾨ淡粣縍沛緯㺿䚼ࣁ琁ߧᑑ瞠ⷘƧ幢ധ洋䩅マ✌⌞∜昑寴㞢侽弙㲌籃犷扗敯ᱞ䒜濘༒䘌䟧⏇睐ȃ氩粤瀸ᆩ吗䫠怠摤熔缘昒㟭‐⁜䈩缴焇憻扃束浝⺚࣡斆១㽘怟徜簠砹硂俏熨擆㿝祜䘑ᜏ甄濘棙ฯ㿱㢍粛累樏䱞⇝匜徕娚ఄ㟛濱弱㻞㪝缻繽䪏䝟勞㬜崕ḅ㘀嵙怖䀶紙緭砇栱䤇痾厝䝜炠羗⯬玠眿㿳溄絬Ƚ瓷増௠塮⏜▝༊䗪䟛⽫㽰羏㥝琭旷亯儷滜嫜笥'⁐叨⤐ↈ⏼੉琫疏䫯䌏ቿ䲞⎔ผ左ࠖ瀖ṣ㼍绫瑋愇广៾噌焦✚咊汒㠙␌㾳㶷㺺箢᪋眠亰紟⶞✟␖晉侬⑴㺸緕糁穘̏攏帮⏾缘䔚眘㠊培枪缠奞䞝ำ算䰿㜋ᬝ抜䤝甁៪濪㿩㿣㱳穫箧枏噿㶾生ञ㼚␄矯桇矶彸罆罛㑴糦㓷፡㘍Ὶ䊗率⟱倪彁ာ羐Ƭඇ筈⛀㭞ⱼ帟ఝᬍ籓徰䢀Ōɖ䁢Ň瓐㯟焾ඝ䴧䠗᰼儳箳⁜䀓粤䃠ѿ秏䢟䦞䢽䂞࠙檈〔殱㿳䆳㱰箝筋溧䂻綞ቝᘜ侒堈ࠚ搮老ᾚ汲ę獫氇琯∟㽝⒟嶙ଚᗼ䟰㾏⾾ൈ粧箋熓戏甾✜綞椕挄巹ΰྐ縩緣㰕烵穫庯咞礟ㄝ尞㠇㏯㟍徖羒紽簽灷槓婃槦⼝紥᨞㸵৫忊悿纳粇緯猤ၯ䵟䨛媐ݟ彯仟亯尠⋟嫴ở募䕦ᔴয়埛䕦ᮿ䨛喤ਠᚐ੦ഏ䏏嗟叇墭且ݗ則䨏夑䱇༠⣗䉭奤ᥐኰݠຨஐ៻劇妛崋岠⪰ઠ⊰ڠ㆏個嶟侏䳿䴟呗嵏匟䋇圗嚿䈗伟䒯劋䧿塿套䣰ᥨǏ䍠崘ࠐኘ‟剟佯䑄ඁ兿ᣰ؃勏䭰ᚼ冈˼ᛃ䨛䭟幟䠠⑄࡯䞿䘝䛬Р䉯䥿ዠᒰѓ䀠ɼ⠷৬T⿦I恌ZBM恄ῤ柾快恊⿥忣篳緺珽䷱䁒䁚䁈槰㟱矧忿柪滸ၙ䁀淮㷤ሤ寸㿻䓴㿸ࣱ၂㿨濵㿧Ꮿ㿴濥寺௳㟥揣០緦俢翥巸⁁濴⁊旼䟢⟽㯰⇱恑忹恞偊⿴⧠严਱೼ሥ埻䐺凵⛬㯽Ꮆ⿣᯴׸䛭၏௪䧯ᯪ၌Ꭸご䯩ష䀺㟿淲戺㠺ぞ៳ၓ䯹㏠翰偐秿ၒ௯䁘司偌᯴偎叡俱濲⣲䟺㗬娯翩緶⁘䀾⁅Z\"灊灒৥ȿ埴埥⌴灒䠥橸ᣬ⿴M珮栩埸⟺<柪⣶柾柤ሰ模䨩栳㠣਺㗮砦忢柾◲࡜ῢ⛰権㻭廷灙У%橼㏾ࡔ㏮砱㐥ਠ䧡J⯫_恕柰ၘ䛾ぉ峼淴す知६䡙ᓾ䓳堩၌೥ၑ໠瞩䏽၇㈥߭㿭ߧ၌篯ၔ濪濫寧し䁏ざ᯾翿៬ 翹ᯥ昱⧩緡核栢⿥恄僲O恅査埰傣䫮䡕䡊嗢䡐䁂䛣⓺刳⡒が砳䈬砳娡䡐㳾䁅२桊$桂㧭䡋Ꮹくߥす寧䡋寣ぇ䯻䁐⡆翨 ご⡑俼⡅執䟻䟥偅䟠H⧧翥⌶ᐭ਺ࡗ戲:⡊忮⡚㗾䠵俫㯦⡅8恝執偛M柼䝪框桟Y⿭䏩㯲户ᡈ樣⯩´㯻䀨ራ矺㏢塂ヮ實࿳䡛၉៷ၕ桏䡛㟠⡆濷う᯽援⯰灗盤㯹翡ữ⁌灄忭翢⡚㗤[䟰恎C翿ࡇ偈Ɐ偉旻௻篶塋忡㯽䏲戧篲塂㟽㯠䈢,糦く⯳㡗㡉簿㡑䳱ぁ塋၉㏾࿵かあ篤偋߻寭塖翧桄⁔䏿桊偉緷俵恖䟱⡃恎Nῥ濠栿⨦⡚忲⡍燾⡑偑⡁⡉HΎ俭⟺㗦柪Ῠࡋࡕ࡝ࡐ曥ࡇࡌ柳ࡂ柱㷯俲盬5⟱ਾ忠䑈䑟灙忩柫ᡄ䡜䝧篯㡀硁矠䁒၊䡈Ϥ硈†硍㯹ᠮ⠾С䓰硛矸硓䑛䑚ᓭ䁁毣䁒篥塕៹硎硟䟲⑘⡇塀灂偖䷮䟥俺簹᯷濹另_硅烲P䳻⑝∶⡚ᡃ截䟪⟧ѝ校џ⟿⠻仳Sᡈ䡕⡚㯯姤硇䑁䑀塐䯤㟶㟡摈⑕໯燢㏹Ꮹ䡁⛫摘⑙㟫䡙塅桂⑒濽塏䯳桀偛桄⡍硁緭௺柯娨埩娩灝∻ᐨ⨬৴柳痿灚䰷拢⁝モ⁝ᡄ忤峺㗥⟶䐽⟮>⟵濫䟤呂呎⠷䀼ᡋ⑓⑙ヶ]∬簬⏷࡙ᗿ灘旫⁄栵䨿灇䟧呏呈ᡍࡘ৿呎㠥ਸ房灒柿灉ю:ῥ槴сᡈ埢ѐ⿦ѐሷ⑅㨺㡛㨶㡙䟬㡟⟬!呆ᐨ秧⟶ࡏ⁆´⑃ᡁ㡊䑇埤Ꮿ灍㡆װ塕摟䷿摋淬桏⋷⿾׳ᐮ桖ⷡ桑៳䁜⑎巭桞篣桓塈⡛塉௾⑝硛ᇾ㟪燺㗭⑅⌭ਵ䈨栮⠱⓿灋⇽偖ự㻬㑃5搹᣺㗸埱㻸廭)ౘ㑘⟤㡅⌫⯮⠲㡕㑊ч⑍㑗戭燼䯷䏽⁄ሪ⟪呟灌氠氼忥⌼⠵Tⓩ⁖忩呞䟩呂䑜矺瑍⡌׫瑋⡀ߩ䑈䁀ᷪⱒき⁛氪㾾㑚䯹၂桇旻搸ᣦ䰵ⱀᑖ࿺硟㿹桝㟯ߧ䁋桄ీ⁄停౐矶ᑜ⯻䀥橫懸忮⣸ᣮ㑞⏼䄣⁜ض勥ᑘ䠥⑇俥翨呐␨尽俹汃呃ృ滦ル⛦䱘⿣㑘ⱗ硎O㑈恕執翺䠯俠瑔柲໪䱓灎]ᱚ㠾᱓哢摟໿⟸摞ъ柢瑚⿩1㡕䷹㡘䛩ⱛⱇ堷ⱞ㯡瑅摕⿽㈦屛燹ౌ塎⣽搸ᐧ⯮䁇㯭嵦䁛屐濽䡘濨ᑟ瑄ᑐె⑑硒ᑓざ⑂౗桏塐ྯ⧴ᡅ⌾౎挾恷灟燭8′ૻ:⇲埦怳᱓廫屟灃N偟灁忿灟⑘㑁⟫屝翲⇠㱚籔籔㡞⟩籆㡒⇵籝∠㑛映恑ῴ㏼䱓籜㑆>䠮灎᱅籘ə᱈埫⇶乼ɋ俶㘹ᯬ৥汁江凤ᡄ籘၊᱉呅х⇮᛾栮呎㡊摊瑆摊矵囫属㧿௱屑㯩瑝㈠㱃屝∭ᏺ盷屃瑈Ϲ㧯ⱑ塀汛䡘汗䡌ᑍた䁀䟬汊汃揯桒偎Kᑙᯤ䀰␿灍ᑍ#ᑞῶ䐨⠶⁃籐尴滺凴栩⟠⧪堷ᠷ᱂查≋汐呂䱛灛⟹籙ᯪ籝௾㡘䥢屓篭忯姹䉉摛忱瑙屓㡙䉕໳瑻摓珣ⱊ滹托ᷦ⏨࿶㿡⏼࿱㿫痮ᷥ㿲硙う硕෵毹࿴俴翫ߩ桗毬丿毤俼෠揻䁈ొ俤汚㱝桟䉗塁⑛巩⑞΅䈲ᠪ◲⡐ਰТ≂渠␰剟౟摇俫稾株氫⠽搿灗㗥䱅⌿⑰㘲ࡔ瑄ሥ0籉఻剚䟾䱁忨扌ѐ⿨ⱅ呔矲瑌扜ⱎ摜䝫硬主⡖ⱗ⡎峣扉槼⠭⁅扄㿭托ߥ㉎␬丼ᗫ扆㿼毾⏲毯扊呖ᷭᗷ瑔⑟᷻⏹ቒ㱚俴౏䉀矠≁㱉叺淿Ɋ䏢㯿偁淦䑋㉂◮㉎扗忳㡛牕珮R㑗䑏Ǳ灇㉟矯⠰࿿㉜ᷢ毬࿽痿扔牕⏼牔㱋⏱࿺牋䉊⑉硓੖㱚汜偊౑⑔屜珲㉚矬瞼ਫ਼瑒䡎ⱒ戼䩐֫㠬ῴੋ囧䀨㱅᣺ੌ毶੐牞ੁ㿤牊࿨ቝ䁕੒牝ੑ硅ቊ篶牂汋塁牋ቀ䩇ቈ䩓௰䉞⿠⛮䩈㰷牉屟牙刱⩇㡓䑖⁈就㻡䩍䓧篫⩉稯篷㉄毦੄࿷扁ਜ਼䩙㿣䡊硙䗴቟䗻䉍寧੊㱎牊ᑗੑ牛ቅࣴ㉆᱃灖ɀⱗ揼㉆⿤䩛緽㯠橇⩆扝㡈塙刿⩎Ч⩔盡ᨼ㟧⿪៰⊳帡ᩋ׵䩘࿢吮㿪毳痩ਗ਼࿯䩉塎篪版⩆牍ቅ橆㱓ቒ౎ᑆ⊽券YᯢɌ䓹ᯢ盨ᡉ簾Ɏ␳滷恒䑎⩓ᯠ⛥ᩀ㟹⩂䉞扒ᓾᩂ៷国⩑ᩆ㟸䁌㩍ᩏ㉍䩌橈牂橇ᩇ䩚橄ቐ汞橋੘⩟䡂ᑌ婃ቂ⩒婜⯬㩈埧砫汑灙ᯨ哵䁎ࡋ俸䀬ᠷ灊穊㡗籀ə㱕呓㠯ɀᩜ屈ᩀ⛸ɉ䩂䩇⡆䝳穞䩚ᇲ໻翷⩝ㇰِ᱀份ᩇ扞㩋䩑㩊橄㱀婍ੜᑂ㱉橔⩗䉕橂婞㱃橞ᑓ硟汈ّѓ1穕☠䙑埠扔Ɏ籌䱞婖і䳫汞зሴ滠㡂䱓≇剁埼⠮汃'㑘E䙅਱䙟无ච䙙ΰᱎ穘⟥ῡῨ♅਽䙄Ῥᠬ৤摗栲♇᛿⟮⠦屏ю䟡♋ⱉ♕䱖穇俩䩎⠶灂䙈籌ῷ䙝俫♌砥ᐱᡝ搿囫硙汘⟼瑙灗≝∤࡙栽俴滵≅剗ሠῤ῵᱇俩晎㑖晇栫晚凣♋硏晄♓晌⟥汙穟ౝ᱘ᨴ扐ᩋ婀ぜ䝫 ᱗姿婃㡙刡ᙈٖ䩋晘ٟ屓ᙜن㩃ᩂ᷾㿨ᨦِ቙㩑桎橈婃㟤婚濬⩌౗㩃ي⩔爸扙㑖䱋⑟剃㑄穚㗬穄䙟橌屑<所၆瑘䛱⟭旦ⱏ牌お䉓ᙔ盻䀸䑚塆䝪⟸䑚㩄橖㩓ᩜ橚ن毤噎ٍ䉃㿰⩒噙ٔ婆噞牘⯮⑞噊婌䯨穋俤摝䱑晒摈ю៯⁉⾴穜㘻䱉穄晕翾䙛㑐瑍䙞籎ਹ吼㡀ᡁ⟧癟灔棠ᙉῥ砺穛濿ᓬ䑅穗噟噘䡐㙜໺㙖㉔㙅⩜㙎䓱โ㟮㠷株⧱䓶㙏⩓๛๓扉㙟ᙎ੐噉ᗩ㿣㙅ਫ਼ـ⩑ق濳䁓㩓០癍َ噆汈㯤珻م㱝≎䙋俻≙䙋⟹癐䙔柱䙂䏬ᱚ砤怣䗶ဤ䱕牆ᙅ⡈䉛篿็燼ၑ䑌㙙䑖㟾⹚㾾㷳ไ⨹᱗ๅ㷳⹂䠹᱑㙚㿹㙀噛ᩝ㙌牘ቌ噕㩂噄汃㩆乊翦⑝م乑翭烢㡟≟乇晑刽癔Ъ砫汔ⱐ䡆⹞⩏姯⹞⁑⹙摀㩕⩑1⾽⾫⹙ᓺ㻭ⱑ䡃㉝㈮Ṑ么湘乃䩔乂࿠ቜ湟ᩋ㙐婇㙆湊噃塑乜婙也੔癜‫%:♖㠷᧭俯信䨽⧺♃䨯橗䊶䙑䙜則≑ᱏ≏乐⹋湋癚๙⡋埶⹘䛹Ṝᩜ䉅ᙑ9ṕ໲໨㑜㩖ぎ峦㹛㠢ੈ毪㿶⏠牋ᩘ牘噛Ṅ⑟䩙毮湜௯㙚噕ل幈癎㱉湉濰峮䟲繄ῼ爮䟶繁᱀䙓湌䙄扊⹍穖ᙓ牔ự㹛㉛穞㉆䝾7呉㹖䡋䈫ోᙕǸń日ṍ㹝䩃㹁㩌湙ੂ湏瑁ف橞硗す橘幇㩔繏੘矯擺繐䳷Ņ烾繐䳰䅊㜲ࡇ乗῾д䱗㑏幜♅牕穏噝穘䛡昤Ō㹒䩁㉑)䅂Ő֤寣噇⹍嵻䅕ᩘ橕Ṓٓ䩈噎ŏᩇ㹊乏㹙Ŝ翵Ņٚ翩乓ŝ橁噘䓫湚图穜临⏼∼恏⁔ᠪ⛹᯿爻硆⩌ⱝ繊屜䝿䅀㟬䉕䅆䝼慝ǥ⌻ᐳ栽搳အ栿囷䅅ॾ慆䁉慅װ湊Ŏ㩄⅌之ṞŇṖ橊湟ṓ䉎也㹛せ㩘౑湌幜⯷旰⿩簺幙ᠻ⾪䟡幜凸⿹幛乊䙙᯦届ṉ盥繎䅖๖摔䩎䱽慑慙慄㙈㟹⹊䩙刬兊3慈రֶ性῵慐⊹兒ś扝㹕㙔⅜乛㹐ᑒ⅍䗺湌ᅐ⁜汘繃Ş俤癖汚癃砹栫汗ᠢ䅙䟦䅁穟⅂∭晖䅆แ䅜䝽充䅇積䓽兓㇧⇮㹈硙判ᇻ慓党ś兟慗ᩗ䩂⅗ṉŝ㩐幋㩝Śᅔ幛œ♨栽ⅉد癐扑ㅐ瑇瘵ਣ䱍⁌怰уㅄ態篸䛴煙ᙒᩑ1⇰ֿ旴Ő⊾ॗᙈ乘⅃ṑ੉㩓㙘ᅝ寨ㅕ塐繈幌ㅅ煑⅒⩜幐ᳮ਷♙䈨⹌珳婀ṛ婔䡅䙇繚免䅞ौ㧠徯㐵兏瓠剌⏣兔橅㙊ه兀ᅜ⅟兎煚乚⅔汕橍ŀ䥟㟨䥏㩕乜‸䅜․ф僾⥗栱⥐㹒矰Ṝ䝳䥜䡙๜ṕ๙别⥙ᓯPੁक़㛨㿸楙ै⅋兏䥊煃॒乘⥊⅁煏ॉ煒⥙左ᅍ煚⩐埰㡘穑䙟幝ῼ䥇晏湚摆䥎ᙟ㛬楕㉁䥅ๅ⹘䁌ᥛ繐㿬⟤ੈ煏䑙刭稼䩂楇慗䥏慓Ṛ煔噑ń⥑楜ᅔ⥝ቐ䥂ㅜ繈≉翮⣯汔䙗煜䙒䅃婘慘᥃繌瞥᥁ᥔṖ扒᥆兑9奇␹ᓢ⾤楌Ꮇ奘拾ᐭ擩戡朤急Ȫ哻盵㳩㛮侣⇴7奍壥吹ᦾ㣿绽格༺ᳬ॒扖ᓠ㥒䉒户奉先䣩ᣯ奉Ṁ祛ⓧᓲᠫ剂氤(㥌$㥐儬㥜糺ᐡɑᐤᠮㇼჯ⇨䠲㥕䠢⣳♮瓬ྣ㥇Vᓽ祚ढ़祎क़姿໽䥘䯬Մ⫩祆%祔ჼჺ㠪Փ搢祝䳺⯮ሡሳㅋ掩Շ㥙刱Օ᧣໰ֹо䩑᥏Ǩ䕙䩟ࣥՈ∡㛾ሽ牉㡜ॖᓬ䕄㓪ᥝ㈱䕐ִ$䕆䝽䕁㧳祛祐ྫྷǰ㠢槫曼ሧⓤ+䕐㩍栰ֽ∣䕍䓪═湙ᐨ⨲刱ᐣ࿭懠簪ᐶ⻴㵼⡋㳴矴䳿Ỽ䀢ἷ䳳捧⃥⽦睭⽬⢣✻嘸䋾因ၥ稨᛽ࣼ⟰ჵ掶⋨㹁⋬᧳瓯╚ढ़∲╊╂՝㈦⊢楞╎਻)╔⏴格⫴‶嗮㠵䈾္㧳娢㥁㛠僡姫╌ǧ╝维&⊡㥗歾罻潼漩扦૽┢敎堢‪敞⾦救䱟嗽夵ṡ䫢⨦峫曵敉䓼䀶╜╆⊰֠$䒙ᦂ۵ ᑼ࠵ᛆ泅᣾慄愵ᆠԵጵᰘব澤毧⢵᳀ឰ䤰ܘ柜濆⸈۵ᆵ᭰柷⁪ਏ⽆൞槢ஸඞ澎⬈╢༕˵ᢈ䀰⾢涠≚⟰渁極ᤅ፵Ḱ杵ቅ᧵Ꭵᢠ۵ᠥ䀠N檼椢窵檰労ળ'檺ર᪼ԩષ-સ娪᪴㪃抵ᬅ劰᠉粇᪽Ⓜ\"窿䒅ⶅ㪷掃㪻઎窿㪲窸˨䀤ᒃ犹ㄩ䚲ᖃ⸰Ĩう劲㰆$ᐣ倏኎儩ڻ款䊻⊹⸰枋䤣ါ䬏⪻䚽һ䚱䚼暽䚼椩䚿䲃䪏䚱䔠᪹ᒂ⚶⚵᪸㰡प缍⚹᤿⚸暲ኵ暴抱河ᚴ䌉瞁暸䀦䀩瞀崉ᒅ爪䔉庀主䤩㥆ᠨ窊昸椫嚷急徎劳⊺䪵ᘦ甩ὡ嚾咅㢩咍ᜮ璎殯៩璀Ң琪ఢ嚊Əࡧ碡嚺㞈㚊㒀紥欣恏ဨᆃ㣁ࠥ傋爤უ吮䨠瑨㐬埪㐡ဨ劁ာ⺏⦁⺋ࠣ␩ᆀ憂欠昏ȫ洃惊ຽ璌喪璉֦ģ❀Ġώ皣ຳ⚏ຸઈ亳⤽索亶亷ↁ亼䈢‡฾燌ቇ亹䢤犾咵玊㞊ᮋં嚻ᚶ悰ẻ溅᪃爸伹ㄣ溍䪉Ծ&ሇ搦㪇!ᴮ爫⒌䠨䴀᪆〡㨤⚷儎庺ᰤ⚹ᒌᰦ䴫⮁☦䴠ኾ㚹Ẽ䊀䚹ᤶ䨈㾋આ㺽Ҷ㺶Ќ噍ኻЈ纶嚹卌攥㡈窋᪾ᄌ㚳᪲䪶䊶ᒁ䊿粻杢䀡箂洿⪴塍Ҷ摍撎怠ဤ嚳Ʋᖉᒎ纰㟩纾粍纱爪粃効ᤲưΩ犿ƽҿƶЎ⢤嚸✪攁ㆩ値⤢檃粴㴁䆱ᎀԡᠦ㨦䆿嚻劲↺湣澁縫焧↹䪷⿊毄ᕇ傌翀䷏㯏₁Ⴌ㪹ᑁ៫១氩䨡ု(Ԫ縡㾎䲄Ʋ⏆㸦犲↹ƻ䨯岰డ␪窹ἶ犃䌊↱䧮↹↹⟧嚵倫ᤁ礻待#焨ʳ冹冼ʽㆹᠺⒾᐄ嚰熷簄㘉Ჱ↵ㆍ㚹⠯䚃㤬ㆴ窎㚼熱ྭ㚼獨⺹䮠皽交皰̥欪皾㰢Ɖ㕂殥皿䰤ᔣ☡ဧ皵ᾨຽጫ亶ຸ׉ຸ斡⺿帥⺳䘽紤亷⺱ຊ亾亻ࠩ亲溳亳嫁溱ῆ䄢সႬ⺽䦶⺺ᒧ䦷ະ亼⦱ု⺾⦹⦽亿⬅盋⦽⺉᤾㸩ㆽ杠ঽҰ঺檲㊀愴䴷窂檸䊍Ặ匀હ⤦ઽਡ氏簫Ჲ/ᦹ秭⢌母憰翊⩇㝇䪻欠⪰త⪲玍㊿圫㊱⪴䳮䨮突䱊氬玬抍嘫ઇ㪾ኽ妼䪏ᦽᦶặ渲䓅禵㊈妸紌妾縤⚾妾㚱禴媳寁₆ᇋ䪽⦏䪹缩㊱㦲⪵㦶⪻䴃㦵壧㦰᪊攨禽侫ᴯ䨮☪禸ẳ⏏禼䪄窽禺焻禸ᅦ▰ִ㘄妽檲妸庎શֱℇ䤡ֹὠ㊶⣈傏傆㊿ְ̨䖷ᐩ㦶攭㦱䒋㦳笅䖽尣䖾挬禰▽杪䚾ኽ►▴䪄纶滆▰妻▴ֿ▲־ㆌ方妶方⛡斸䯍ֲ㳋ֲ殮㊰䖸⪼⪰紪⪼唇㊺ᮁ擩䖰犁ᖾ级䖱抏⪷ᖱ༺喱抍撀 ㌺䊚䬺䜕䫱丕倕䰭䲟㔺玒㚿㋛㕀в䷻㗼㊆ح䠭䩅䮂ね䰭䰢柈͐͐ױ㑙ׅ琱❭䳭䵁Ъ㉠ݕ3㏭䢯㜲䵍䭭䫄㘄㛭丒෭䫍亏㑍习Ƶ䭛擄㍍䢯ඍ䳍乨ɶలʠž仍信Ӆ䰚㓄㌍伒ȍ䰍䢍䱉䷴ڍ䯆ᘽ伍侒ܽ䦨㏴䱠ֽ䴽侽乪㘽乌烠Ѝ䵨㇍伾争ý䵬狽䩄Ί㊍䥍䵨٨ӽ䡽䱜㟚䡝丰ž䴍你䛽䲤㗽䰽䬩昽䲝九䲍丠ڽ䬉ޝ䰜䋝侎㝍佝䤝䢝䨬㌐獽倍䧭䨽丣䬣䤬㜽䥝伝䭝乨Ω眣不䮍䩽依䶣䧀࿝伄㟔㋭䠽䲁਽京㔝䲽䱠ٍ乃㏣䴨烣乃䰢掴ۨČ؉àƱαң䷍䰚㏃䢃丰ڃ䥃䣁՝乃㄃䭗̃䶱ݣ亂䳑3䲃伃䷃䩐Љʜ抴஠܃䶃䯽䱠δڳ侠ֳ䶬ླ丳䡍䵃䱣倃䵳䮠ݳ䫢び伅㟚䥳䦳䮏ン䲳伄㍓侠s䧽䡃䶹䬩懓䳳䦃䢽七䷳佃嚓乓䱽䴳争̓丳䰢慮俣䪣䬩戫仳七䪒㝃匫䥓伲䨫䰫丫䮃䴫䨃䶔ҫ䰷⑨ĳ䤌佫䰢杉䡫䩳䧫伫䶔Ɇ佃埫䦫䢯৫仫䷫䶝佹ި٫䵹䠳㇋䫃专䱠ǋ䰢晪Ѷ亝䢓䢽ཹ΋䷋䭃䰂3㈋䲋䤌䨋䰢憰л俓䤫佹̻伂؋佃佃嚻䵶䨓䤌䡻䢻獠Ӌ䱃丣獻䡋佔δÀˈÁ䯀ˈӰˈքɉҀɉƦǂૻ䵋䩽䭩癪㎨Ґ疨tڐ瑳䫋䳑қ䱨ڛ䶛䮓䯆៍䩐ɄʈɄ Ĳሢ䝖娠㗩&搢ሡ堪ሤ搢ሠ\"䤲ʸ㤲І撠8ĲŠ㭺¸ĲʲĲ ɉड箠䀠缇匇ⴡ模ठ!咩q䲩Ð淍Ř池 Õ剑̉ᾓ徒ᦒ氳洒⾓䥭婼睜᎓ও歀紒攀⟒᚜㵀□₀䒡⎍⫲㨝揀➠䒡愂垳涠䒡䬽婭枡浠䒡罀䒡ዠ攀䏠㘡䟒Ǭ䒡⼬ጭᒜ́̉䌓ᴒऽӽ㍜⁜牡⼣㚁產̒䪓䩀眓唽厡産㾒嵀ऒ瞠䒡焠瀠ἓ湁ዡ⤠㿳椒⧁ऒ㻢†ऒ垠䒡⤠ߢ䒠㨠湬䒠☠⓱㤡㳢ℒ冡ⴒ䶳ᮡ眓漓ᜓ偝娒漓ฝ㜒咡⸌⋲伓澓䦲̝ؒἓ滁弒繡䶡㼓缓㘠ณ嚡Ȓ耜‡䈒ೀ㹁湀ጬ划Μ划眽嚡㈒䥀㦌┒湬审慠䨓紬峣ᤓ㳢ޠ㐓嚡䄒冡琓⥼ῂ嘓即㞒䶒⼒☓ᵁ㓂婓摲礭岕禍䐽ግ㎌稍想♒瑳䈌嚼瓤䏠䮒氳ጢ欬懂䫲倒䛃史ᢍᠳ爁欭痭䳁昃伝્科施倣綩᭓〓庡᪠ạ᱁濠㚠籠ᕲӒ䊜溠ဪ䭭䮀〫垠瀫嚡㤠ઠ☡㔓ࠫ⦽䠫倪㓭恡擡㤠ⴡ᧓㠫ဪ⠫Ъ⤍ࣳ䭼㠒嵀怪䎒氲怫ѳ䘢〓䘣屳ⲍ‒ᰲ䀓崣㊳耒擬俐䀫䬼ȱ‫祣搫砫Ⴡ曁株㚠ࠪเ砪倫ራ〪᢭䐪堪㠪爪ᐪЫ䟬⤌ᠫ␫怫爫ᐪ娫殲ඳ㐪燒瓤ବ㹁砓䲼䊜槓⨪婓ᠫ堪穓剠⾼怒壢ೳ㰪摜+Ȫ䌁ὡ痱∪㫃截ਪ礀䨪䐪ᵁ㈪ᇀᨫਪ栫䨪ᠫ㘪Īت㴃䐫㨪焫ᨪप㐪଼琫滁瘫㔓ప㒔夫毓㨫䫒⢴␫昡สޜ⸪保䀒匲㐡Ḫ岐䈪管㸫獳㹠戫横ሪ䄪優K㈪睡䤫ᄫ囜ᴪ礫崪搠含嫡䔪搪⴫ī池䌪已猜㶼ᤫ橀〉稓䂭猪喁ԫɈ▁䙍徍቉丫尪渫֌簫㾼+᭒㰀挫焫夳擡㗁烲ᠭ䮲埭Ⳮᘌ぀ᒬ咬Ͳᮡ稤啬殬ᮬ㛀僁匭᩠楘␡棁儌溡㺡濠ु℠嵠Ճ瑬␠澡敡ᨠᄡఠ琠ᯡҬ䐀ఝ䞡懁䴸ࡹ㼪瑡⺡‡«=浡≬犢伪暝瀠扠傪オ炫擠伬嵁䢪匪晓椫☫䆐㤪汬▀ᬝ倢䫳㗀ᬫ煳嬉嬫怲㰪笪ḫ僲ᓭ现✪⤪末槁曡ᜪ啲䝬稼ᘍ濡眫ᘡⷒ伪䕬㡬䝬漪旭楡䣀弫㾙梪侌ª䂫℠₫ṡҪႫ瘣暡⒫炪ð䢫Ń⢪㼪ੳ媪墫濡眡䆼恢ҫ悫䒪⚫オ暪ᒫ滀咪椫堒璫湝䀫ᘪ汭ⴁ岭檪ᒠ挭⬪罭↫≝⼬㥭ᬫᲫ䐽攪㲪耒ܫ粫Ḉ䊫Ⴡጫ⊫柲圪琼㜪<ৠ唨犫༪乭伪䪪᭬⪫污㌭ち䓀᪪梪㚫缪皪㌜窫₫ګ⺫僡⚫撪㐰ᚪ⢫X疪缫᢫䬭皪⁡ᡭ碪▫ⶫႪ溪撪ࢪׁ嶫咪堓總㌫Ἢ憪㌬ପ淴冪挬䡽Xᆪ慙䴹沫礭熫䜽ফ㬫䦫唫⦪䅉榫̫ث末囁披⹙圫稽祀֫嫱犪▫પྲ枱殭⪫擡殪⮪綪᢫庡墫旣䶪ڪ⺪Ꭻ涫溫ᶫࢫᒫᚫ㶫嚫綪j䎫㢪亪掫⁫䚫恪厫暫偫嗬੒瀽̉㮫ᰒᶳ㉹岭ᦀ歃櫢ᘓࠠ⑫สᩲ岫怓䞪唪ɀᠽ瀡☒㜥ᨠ杠㇓ℍ஫ᑪಪ₃柀䃃橁㒐䫳綑ㆫ呲徲攪㬫ᔫ笫➫㩳ᗰ羫㚫Ϊ沽⌠帼䷩ẫ㣬㶪⣢眬ᅠ火羪㪪䶫窫ຫ⎫ᤩ喫ව墒盠婪牫k涫㺰ڜ₀提⩫㮠橫䤱㉪ණ牪浡੪㙪⇰癪咪䙪䬤乪Ϊᙪ唠ສ㰠䩪伫幀ᕳ㙪嶪填徫墁䡓㹪࡫⎠曲湪ླၪ㎫ᅪ䙪俀漽絠晫乪ᙪୀ䅫湪㎩Ṫな⪂宠㷓᪫疪繫濡ˠ祪㮡ᐙⶫ嫡ժ橪椱ㅪ㩪ᙐ噫䅪Ṫᅪ庪䕫ṍ䵫ඪ䠠㗓啫䩫ᵫ⩪八㔅ثგぉ潱䑍ᰠ含ᰠሡ埠ڡ墑Ⳁ␡၍摡懀൪玫㓳㺫ᄬ瓥綑ƫ䂬䢸⅀㣀♫㐢㽒ᮒⷢ栰❪呫⯬㑫⸪ቪ粫剫氱㵪⹪䢭ͫ慪偪嵪橪杳㥡佪㥫䁫穪ᣭ٫⥈坫㽫濡傪浫祪ન᭪䙫๪奪ᕪᶼც䥫厪㋁㎫幫䫥⃫⎠Ū⁠潪▫Ⅺ᢭潪⥫Ὣ⍪ῲᣫ暠ु࣪䍪Ὢ⍪楪䕭磪烪煫既ᓪӪ⣫⥪僀珓ᩫ㭀媫奫ᕪ䳫坤悪啀媍䥪⳪䓪䙪䵫瓪⵪ᥘ䳪ᵪ哫癫⍪㵫拪絫ࠠͫ噪䣫ᡪ⋫⋅捫泓母ს೑卪ㄤ咂獪୫囡䭫堤㫬歪䋫ᖡ㎪㺪ப纫籫ᝪ暬↭⮪⢵䝪໫Ⱓ᮪ബちɪ䜭㮀箪⯭≪尫岪瑫ቪ౫ཫᬱ⓫⽪⫫ᓫӫ哪僁彪ᳪ簠峫烪䁪穪⎫ê⑉⋪⃪૪⽫惫४凫䋪㇪寍ヂ৫敪೫⡲㣪ի䍫㋪棪瓅懪壪勪䝬琀慫勫凪嗫宀ㅪ姪ᙪ५旪僫ᗪ幪僁楪瓫ᳪ◪ያ㥫ᇫ䳫᛫Ⳬ䣁泪敫灪ዪ啪揪糪番ᛪ榌׫湍懪猍巪⦹僪僁狪䏫㏫૫䫫浪ᗪ㋪緪စ᫫竓嫪御㫫ղ㍪娫۪䚡୪堠⛫⭫歘᭫囪㮬㭪嵁ת仪㹽廪㼀↫ᘵ㔼廪ܵ㔼ᰪ壭绫㝪ᔫ渫纣ܫപ壀懪ᷫ皫痪㷪⟪䕪燪㏫婫૫䂪嵡⧪᱐᧫⻫♪篫ᡋ姫壪揫䷫秫ⷫ快懫⑊䟪⡊ⷫ⟫JౡࡋᣫŪ摊෪磫絡摊Ꮻ櫪䠱淪䑋晪惫擫㧫揪⯫ᑋ䓀ϫᥫ籋峪㌝䡊寫㷪䕫叫懫珫䅫௪⺫畫牋൫⧱毪嵡ᯫ䯫⣪㯪懍懫߫ც牋⡊橪䌪፪啨卪㟫竪堡矫࿫畬⭪曫⿪ᩋ᭪ᙂ㛫Ύ滁堵⁋筪殫ో欂䝫兪拼㍒嶓ᙁ㱋␓䉫恋烡၊䦫瑫おヲ㉫䱋ឳ㩋䣫屋⯫橫紭燫᛫篪⽫塊䡪٫槫䃪ъ奋৫◪㧪⥊櫫楋リ削䧪旪汊瑊ᑊొ⁊䱊㕋◪痫䉋㣫洪⦓䟫瑊䕪⓪䥋僠䉊ᕋ寫䣀ቊΫ䗪㥊㥫㉊穋Ꮻ䓁੊͋䩊㙫⩊˪儽⥋≊䵊拫ⵊዪᯫ畋♋㵊橫㯪ፋ䑊ᙫ䙋⫪⍊వ柫࿭䕍ள煒㙋㍪‡獪࿫䛫宠乊ਙ曪歊囪Ⓝ஫慊砓埓扲㽋䥭⍋㓫๒⅋球䫳手䃊⹒剜惲ǫ㑫睪お枪⛀ࡊ孋૫剡䍋⹊䙫桋懪祊ê硊䕋嫣ъ䝊ɋ煪㑊♊㍊㱊翪䗫奋䝋濡Ⓤ杊ᣊ㨄ⵊ䓋削ৡⱋ㑋兡෫磪屋歊絊籋䳋㕊巫㭋擋楊捊ᡋ䓋೪ᵊ㵋ൊੋ⯒╋䏫૫୊㕪崘䯪Ὃ㍊䴬棠͊㭋泋䋊手⇍០䙋૊秪楋㫊ᙊ嫫坊㫫㝊杓㟫婃癋佋幡⛪潊⹊晊湊΂撼ʌ䃊ᥫ⎍㹋仪჋ịÊ獋㋊婒叫ǋ㻪݀㝪ফ扫偊噽煊ʫॊ⣊⽪棊䋋⫊ᓊ᥊澁壋罫㡊岅硊ӊ狋ፊ惪瓊䛊㳊๫௑呋卋䧋楊㹪͋测ᯫṠ᱋嵊ോ䛊䵋絋燋ᷪ䍊䧋ᕋ㫋⋋壊旊᷊䵋獊ⷊ㳫䉋䭊䒫橋介⋪婋᫊㩋淋杊竊拊Ⳋ䫫ۊ≋穊柪㴃ᙊ㕉噊囋㙊瀡㛊䭪⽊໊ሡ潋㷊㖀彋㛪泪⇊Ѫ䏲
... [45328 more characters cut, run the example to see the whole response]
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
{"type":"hello","clientName":"client-0","versions":{"flowr":"2.17.18","r":"4.6.2","engine":"r-shell"}}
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
{"type":"response-file-analysis","format":"json","id":"1","results":{"parse":{"files":[{"parsed":"[1,1,1,6,7,0,\"expr\",false,\"x <- 1\"],[1,1,1,1,1,3,\"SYMBOL\",true,\"x\"],[1,1,1,1,3,7,\"expr\",false,\"x\"],[1,3,1,4,2,7,\"LEFT_ASSIGN\",true,\"<-\"],[1,6,1,6,4,5,\"NUM_CONST\",true,\"1\"],[1,6,1,6,5,7,\"expr\",false,\"1\"],[2,1,2,5,16,0,\"expr\",false,\"x + 1\"],[2,1,2,1,10,12,\"SYMBOL\",true,\"x\"],[2,1,2,1,12,16,\"expr\",false,\"x\"],[2,3,2,3,11,16,\"'+'\",true,\"+\"],[2,5,2,5,13,14,\"NUM_CONST\",true,\"1\"],[2,5,2,5,14,16,\"expr\",false,\"1\"]","filePath":"/tmp/tmp-818801-SwMBCH7NnVG7-.R"}],".meta":{}},"normalize":{"ast":{"type":"RProject","files":[{"root":{"type":"RExpressionList","children":[{"type":"RBinaryOp","location":[1,3,1,4],"lhs":{"type":"RSymbol","location":[1,1,1,1],"content":"x","lexeme":"x","info":{"fullRange":[1,1,1,1],"adToks":[],"id":0,"parent":2,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-818801-SwMBCH7NnVG7-.R"}},"rhs":{"location":[1,6,1,6],"lexeme":"1","info":{"fullRange":[1,6,1,6],"adToks":[],"id":1,"parent":2,"role":"bin-r","index":1,"nest":0,"file":"/tmp/tmp-818801-SwMBCH7NnVG7-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,1,1,6],"adToks":[],"id":2,"parent":6,"nest":0,"file":"/tmp/tmp-818801-SwMBCH7NnVG7-.R","index":0,"role":"el-c"}},{"type":"RBinaryOp","location":[2,3,2,3],"lhs":{"type":"RSymbol","location":[2,1,2,1],"content":"x","lexeme":"x","info":{"fullRange":[2,1,2,1],"adToks":[],"id":3,"parent":5,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-818801-SwMBCH7NnVG7-.R"}},"rhs":{"location":[2,5,2,5],"lexeme":"1","info":{"fullRange":[2,5,2,5],"adToks":[],"id":4,"parent":5,"role":"bin-r","index":1,"nest":0,"file":"/tmp/tmp-818801-SwMBCH7NnVG7-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"operator":"+","lexeme":"+","info":{"fullRange":[2,1,2,5],"adToks":[],"id":5,"parent":6,"nest":0,"file":"/tmp/tmp-818801-SwMBCH7NnVG7-.R","index":1,"role":"el-c"}}],"info":{"adToks":[],"id":6,"nest":0,"file":"/tmp/tmp-818801-SwMBCH7NnVG7-.R","role":"root","index":0}},"filePath":"/tmp/tmp-818801-SwMBCH7NnVG7-.R"}],"info":{"id":7}},".meta":{}},"dataflow":{"unknownReferences":[],"in":[{"nodeId":2,"name":"<-","type":2},{"nodeId":5,"name":"+","type":2}],"out":[{"nodeId":0,"name":"x","type":4,"definedAt":2,"value":[1]}],"environment":{"level":0,"current":{"id":1178,"parent":"<BuiltInEnvironment>","memory":[["x",[{"nodeId":0,"name":"x","type":4,"definedAt":2,"value":[1]}]],["#sink:output",[{"nodeId":5,"name":"#sink:output","type":4,"definedAt":5,"cds":[]}]]],"globalEnv":true}},"graph":{"rootVertices":[1,0,2,3,4,5],"vertexInformation":[[1,{"tag":"value","id":1}],[0,{"tag":"vdef","id":0,"source":[1]}],[2,{"tag":"fcall","id":2,"name":"<-","onlyBuiltin":true,"args":[{"nodeId":0,"type":32},{"nodeId":1,"type":32}],"origin":["builtin:assign"]}],[3,{"tag":"use","id":3}],[4,{"tag":"value","id":4}],[5,{"tag":"fcall","id":5,"name":"+","onlyBuiltin":true,"args":[{"nodeId":3,"type":32},{"nodeId":4,"type":32}],"origin":["builtin:d"]}]],"edgeInformation":[[2,[[1,{"types":65}],[0,{"types":72}],["built-in:<-",{"types":5}],[3,{"types":4096}]]],[1,[[0,{"types":4096}]]],[0,[[2,{"types":4098}],[1,{"types":2}]]],[5,[[3,{"types":65}],[4,{"types":65}],["built-in:+",{"types":5}]]],[3,[[0,{"types":1}],[4,{"types":4096}]]],[4,[[5,{"types":4096}]]]],"_unknownSideEffects":[],"_ambientAccess":[[5,{"reads":["#options","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}]]},"entryPoint":2,"cfgEntry":1,"exitPoints":[{"type":0,"nodeId":5}],"hooks":[],".meta":{}}}}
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
{"type":"response-slice","id":"2","results":{"slice":{"timesHitThreshold":0,"result":[3,0,2,1],"slicedFor":[3,3],"freeNames":[],".meta":{}},"reconstruct":{"code":"x <- 1\nx","files":[{"path":"/tmp/tmp-818801-SwMBCH7NnVG7-.R","code":"x <- 1\nx"}],"linesWithAutoSelected":0,".meta":{}}}}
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
{"type":"hello","clientName":"client-0","versions":{"flowr":"2.17.18","r":"4.6.2","engine":"r-shell"}}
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

You are running flowR v2.17.18 (use :version for details). Check for newer releases and per-install upgrade steps (Docker, npm, source) at:
  https://github.com/flowr-analysis/flowr/releases
```

</details>
				
```json
{"type":"response-repl-execution","id":"1","result":"\nIf enabled ('--r-session-access' and if using the 'r-shell' engine), you can just enter R expressions which get evaluated right away:\nR> 1 + 1\n[1] 2\n\nBesides that, you can use the following commands. The scripts can accept further arguments. In general, those ending with [*] may be called with and without the star. \nThere are the following basic commands:\n  :controlflow[*]     Get mermaid code for the control-flow graph of R code (star: Returns the URL to mermaid.live) (aliases: :cfg, :cf)\n     variants: :controlflowbb[*] (:cfgb, :cfb)\n  :dataflow[*]        Get mermaid code for the dataflow graph (star: Returns the URL to mermaid.live) (aliases: :d, :df)\n     variants: :dataflowascii (:df!), :dataflowsilent (:d#, :df#), :dataflowsimple[*] (:ds, :dfs)\n  :execute            Execute the given code as R code. This requires the `--r-session-access` flag to be set and requires the r-shell engine. (aliases: :e, :r)\n  :help               Show help information (aliases: :h, :?)\n  :normalize[*]       Get mermaid code for the normalized AST of R code (star: Returns the URL to mermaid.live) (alias: :n)\n     variants: :normalize# (:n#)\n  :parse              Prints ASCII Art of the parsed, unmodified AST (alias: :p)\n  :query[*]           Query the given R code (use 'help' for more information) (star: Similar to query, but returns the output in json format.)\n  :quit               End the repl (aliases: :q, :exit)\n  :signature          Inspect and extend the signature database: `query` (identical to :query @signature), `info <name>` for where a function comes from (identical to :query @function-info), `add <path>` to mount another database/source, `download` to fetch the full-history database. (alias: :sig)\n  :version            Prints the version of flowR as well as the current version of R\n\nFurthermore, you can directly call the following scripts which accept arguments. If you are unsure, try to add --help after the command.\n  :benchmark          Benchmark the static backwards slicer\n  :slicer             Static backwards executable slicer for R\n  :summarizer         Summarize the results of the benchmark\n\nYou can combine commands by separating them with a semicolon ;.\n\nCommands that accept a file path support two path prefixes:\n  file://<path>   run the command once on the given file or folder\n  watch://<path>  re-run the command whenever the file (or any file in the folder) changes\n                     Press Ctrl+C or enter any other command to leave watch mode.\n\nYou are running flowR v2.17.18 (use :version for details). Check for newer releases and per-install upgrade steps (Docker, npm, source) at:\n  https://github.com/flowr-analysis/flowr/releases\n","stream":"stdout"}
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
{"type":"hello","clientName":"client-0","versions":{"flowr":"2.17.18","r":"4.6.2","engine":"r-shell"}}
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
{"type":"response-file-analysis","format":"json","id":"1","results":{"parse":{"files":[{"parsed":"[1,1,1,15,10,0,\"expr\",false,\"library(ggplot)\"],[1,1,1,7,1,3,\"SYMBOL_FUNCTION_CALL\",true,\"library\"],[1,1,1,7,3,10,\"expr\",false,\"library\"],[1,8,1,8,2,10,\"'('\",true,\"(\"],[1,9,1,14,4,6,\"SYMBOL\",true,\"ggplot\"],[1,9,1,14,6,10,\"expr\",false,\"ggplot\"],[1,15,1,15,5,10,\"')'\",true,\")\"],[2,1,2,14,23,0,\"expr\",false,\"library(dplyr)\"],[2,1,2,7,14,16,\"SYMBOL_FUNCTION_CALL\",true,\"library\"],[2,1,2,7,16,23,\"expr\",false,\"library\"],[2,8,2,8,15,23,\"'('\",true,\"(\"],[2,9,2,13,17,19,\"SYMBOL\",true,\"dplyr\"],[2,9,2,13,19,23,\"expr\",false,\"dplyr\"],[2,14,2,14,18,23,\"')'\",true,\")\"],[3,1,3,14,36,0,\"expr\",false,\"library(readr)\"],[3,1,3,7,27,29,\"SYMBOL_FUNCTION_CALL\",true,\"library\"],[3,1,3,7,29,36,\"expr\",false,\"library\"],[3,8,3,8,28,36,\"'('\",true,\"(\"],[3,9,3,13,30,32,\"SYMBOL\",true,\"readr\"],[3,9,3,13,32,36,\"expr\",false,\"readr\"],[3,14,3,14,31,36,\"')'\",true,\")\"],[5,1,5,25,42,-59,\"COMMENT\",true,\"# read data with read_csv\"],[6,1,6,28,59,0,\"expr\",false,\"data <- read_csv('data.csv')\"],[6,1,6,4,45,47,\"SYMBOL\",true,\"data\"],[6,1,6,4,47,59,\"expr\",false,\"data\"],[6,6,6,7,46,59,\"LEFT_ASSIGN\",true,\"<-\"],[6,9,6,28,57,59,\"expr\",false,\"read_csv('data.csv')\"],[6,9,6,16,48,50,\"SYMBOL_FUNCTION_CALL\",true,\"read_csv\"],[6,9,6,16,50,57,\"expr\",false,\"read_csv\"],[6,17,6,17,49,57,\"'('\",true,\"(\"],[6,18,6,27,51,53,\"STR_CONST\",true,\"'data.csv'\"],[6,18,6,27,53,57,\"expr\",false,\"'data.csv'\"],[6,28,6,28,52,57,\"')'\",true,\")\"],[7,1,7,30,76,0,\"expr\",false,\"data2 <- read_csv('data2.csv')\"],[7,1,7,5,62,64,\"SYMBOL\",true,\"data2\"],[7,1,7,5,64,76,\"expr\",false,\"data2\"],[7,7,7,8,63,76,\"LEFT_ASSIGN\",true,\"<-\"],[7,10,7,30,74,76,\"expr\",false,\"read_csv('data2.csv')\"],[7,10,7,17,65,67,\"SYMBOL_FUNCTION_CALL\",true,\"read_csv\"],[7,10,7,17,67,74,\"expr\",false,\"read_csv\"],[7,18,7,18,66,74,\"'('\",true,\"(\"],[7,19,7,29,68,70,\"STR_CONST\",true,\"'data2.csv'\"],[7,19,7,29,70,74,\"expr\",false,\"'data2.csv'\"],[7,30,7,30,69,74,\"')'\",true,\")\"],[9,1,9,17,98,0,\"expr\",false,\"m <- mean(data$x)\"],[9,1,9,1,81,83,\"SYMBOL\",true,\"m\"],[9,1,9,1,83,98,\"expr\",false,\"m\"],[9,3,9,4,82,98,\"LEFT_ASSIGN\",true,\"<-\"],[9,6,9,17,96,98,\"expr\",false,\"mean(data$x)\"],[9,6,9,9,84,86,\"SYMBOL_FUNCTION_CALL\",true,\"mean\"],[9,6,9,9,86,96,\"expr\",false,\"mean\"],[9,10,9,10,85,96,\"'('\",true,\"(\"],[9,11,9,16,91,96,\"expr\",false,\"data$x\"],[9,11,9,14,87,89,\"SYMBOL\",true,\"data\"],[9,11,9,14,89,91,\"expr\",false,\"data\"],[9,15,9,15,88,91,\"'$'\",true,\"$\"],[9,16,9,16,90,91,\"SYMBOL\",true,\"x\"],[9,17,9,17,92,96,\"')'\",true,\")\"],[10,1,10,8,110,0,\"expr\",false,\"print(m)\"],[10,1,10,5,101,103,\"SYMBOL_FUNCTION_CALL\",true,\"print\"],[10,1,10,5,103,110,\"expr\",false,\"print\"],[10,6,10,6,102,110,\"'('\",true,\"(\"],[10,7,10,7,104,106,\"SYMBOL\",true,\"m\"],[10,7,10,7,106,110,\"expr\",false,\"m\"],[10,8,10,8,105,110,\"')'\",true,\")\"],[12,1,14,20,158,0,\"expr\",false,\"data %>%\\n\\tggplot(aes(x = x, y = y)) +\\n\\tgeom_point()\"],[12,1,13,33,149,158,\"expr\",false,\"data %>%\\n\\tggplot(aes(x = x, y = y))\"],[12,1,12,4,116,118,\"SYMBOL\",true,\"data\"],[12,1,12,4,118,149,\"expr\",false,\"data\"],[12,6,12,8,117,149,\"SPECIAL\",true,\"%>%\"],[13,9,13,33,147,149,\"expr\",false,\"ggplot(aes(x = x, y = y))\"],[13,9,13,14,120,122,\"SYMBOL_FUNCTION_CALL\",true,\"ggplot\"],[13,9,13,14,122,147,\"expr\",false,\"ggplot\"],[13,15,13,15,121,147,\"'('\",true,\"(\"],[13,16,13,32,142,147,\"expr\",false,\"aes(x = x, y = y)\"],[13,16,13,18,123,125,\"SYMBOL_FUNCTION_CALL\",true,\"aes\"],[13,16,13,18,125,142,\"expr\",false,\"aes\"],[13,19,13,19,124,142,\"'('\",true,\"(\"],[13,20,13,20,126,142,\"SYMBOL_SUB\",true,\"x\"],[13,22,13,22,127,142,\"EQ_SUB\",true,\"=\"],[13,24,13,24,128,130,\"SYMBOL\",true,\"x\"],[13,24,13,24,130,142,\"expr\",false,\"x\"],[13,25,13,25,129,142,\"','\",true,\",\"],[13,27,13,27,134,142,\"SYMBOL_SUB\",true,\"y\"],[13,29,13,29,135,142,\"EQ_SUB\",true,\"=\"],[13,31,13,31,136,138,\"SYMBOL\",true,\"y\"],[13,31,13,31,138,142,\"expr\",false,\"y\"],[13,32,13,32,137,142,\"')'\",true,\")\"],[13,33,13,33,143,147,\"')'\",true,\")\"],[13,35,13,35,148,158,\"'+'\",true,\"+\"],[14,9,14,20,156,158,\"expr\",false,\"geom_point()\"],[14,9,14,18,151,153,\"SYMBOL_FUNCTION_CALL\",true,\"geom_point\"],[14,9,14,18,153,156,\"expr\",false,\"geom_point\"],[14,19,14,19,152,156,\"'('\",true,\"(\"],[14,20,14,20,154,156,\"')'\",true,\")\"],[16,1,16,22,184,0,\"expr\",false,\"plot(data2$x, data2$y)\"],[16,1,16,4,163,165,\"SYMBOL_FUNCTION_CALL\",true,\"plot\"],[16,1,16,4,165,184,\"expr\",false,\"plot\"],[16,5,16,5,164,184,\"'('\",true,\"(\"],[16,6,16,12,170,184,\"expr\",false,\"data2$x\"],[16,6,16,10,166,168,\"SYMBOL\",true,\"data2\"],[16,6,16,10,168,170,\"expr\",false,\"data2\"],[16,11,16,11,167,170,\"'$'\",true,\"$\"],[16,12,16,12,169,170,\"SYMBOL\",true,\"x\"],[16,13,16,13,171,184,\"','\",true,\",\"],[16,15,16,21,179,184,\"expr\",false,\"data2$y\"],[16,15,16,19,175,177,\"SYMBOL\",true,\"data2\"],[16,15,16,19,177,179,\"expr\",false,\"data2\"],[16,20,16,20,176,179,\"'$'\",true,\"$\"],[16,21,16,21,178,179,\"SYMBOL\",true,\"y\"],[16,22,16,22,180,184,\"')'\",true,\")\"],[17,1,17,24,209,0,\"expr\",false,\"points(data2$x, data2$y)\"],[17,1,17,6,188,190,\"SYMBOL_FUNCTION_CALL\",true,\"points\"],[17,1,17,6,190,209,\"expr\",false,\"points\"],[17,7,17,7,189,209,\"'('\",true,\"(\"],[17,8,17,14,195,209,\"expr\",false,\"data2$x\"],[17,8,17,12,191,193,\"SYMBOL\",true,\"data2\"],[17,8,17,12,193,195,\"expr\",false,\"data2\"],[17,13,17,13,192,195,\"'$'\",true,\"$\"],[17,14,17,14,194,195,\"SYMBOL\",true,\"x\"],[17,15,17,15,196,209,\"','\",true,\",\"],[17,17,17,23,204,209,\"expr\",false,\"data2$y\"],[17,17,17,21,200,202,\"SYMBOL\",true,\"data2\"],[17,17,17,21,202,204,\"expr\",false,\"data2\"],[17,22,17,22,201,204,\"'$'\",true,\"$\"],[17,23,17,23,203,204,\"SYMBOL\",true,\"y\"],[17,24,17,24,205,209,\"')'\",true,\")\"],[19,1,19,20,235,0,\"expr\",false,\"print(mean(data2$k))\"],[19,1,19,5,215,217,\"SYMBOL_FUNCTION_CALL\",true,\"print\"],[19,1,19,5,217,235,\"expr\",false,\"print\"],[19,6,19,6,216,235,\"'('\",true,\"(\"],[19,7,19,19,230,235,\"expr\",false,\"mean(data2$k)\"],[19,7,19,10,218,220,\"SYMBOL_FUNCTION_CALL\",true,\"mean\"],[19,7,19,10,220,230,\"expr\",false,\"mean\"],[19,11,19,11,219,230,\"'('\",true,\"(\"],[19,12,19,18,225,230,\"expr\",false,\"data2$k\"],[19,12,19,16,221,223,\"SYMBOL\",true,\"data2\"],[19,12,19,16,223,225,\"expr\",false,\"data2\"],[19,17,19,17,222,225,\"'$'\",true,\"$\"],[19,18,19,18,224,225,\"SYMBOL\",true,\"k\"],[19,19,19,19,226,230,\"')'\",true,\")\"],[19,20,19,20,231,235,\"')'\",true,\")\"]","filePath":"/tmp/tmp-818801-mtIOa6k07ZMt-.R"}],".meta":{}},"normalize":{"ast":{"type":"RProject","files":[{"root":{"type":"RExpressionList","children":[{"type":"RFunctionCall","named":true,"location":[1,1,1,7],"lexeme":"library","functionName":{"type":"RSymbol","location":[1,1,1,7],"content":"library","lexeme":"library","info":{"fullRange":[1,1,1,15],"adToks":[],"id":0,"parent":3,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-818801-mtIOa6k07ZMt-.R"}},"arguments":[{"type":"RArgument","location":[1,9,1,14],"lexeme":"ggplot","value":{"type":"RSymbol","location":[1,9,1,14],"content":"ggplot","lexeme":"ggplot","info":{"fullRange":[1,9,1,14],"adToks":[],"id":1,"parent":2,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-818801-mtIOa6k07ZMt-.R"}},"info":{"fullRange":[1,9,1,14],"adToks":[],"id":2,"parent":3,"nest":0,"file":"/tmp/tmp-818801-mtIOa6k07ZMt-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[1,1,1,15],"adToks":[],"id":3,"parent":90,"nest":0,"file":"/tmp/tmp-818801-mtIOa6k07ZMt-.R","index":0,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[2,1,2,7],"lexeme":"library","functionName":{"type":"RSymbol","location":[2,1,2,7],"content":"library","lexeme":"library","info":{"fullRange":[2,1,2,14],"adToks":[],"id":4,"parent":7,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-818801-mtIOa6k07ZMt-.R"}},"arguments":[{"type":"RArgument","location":[2,9,2,13],"lexeme":"dplyr","value":{"type":"RSymbol","location":[2,9,2,13],"content":"dplyr","lexeme":"dplyr","info":{"fullRange":[2,9,2,13],"adToks":[],"id":5,"parent":6,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-818801-mtIOa6k07ZMt-.R"}},"info":{"fullRange":[2,9,2,13],"adToks":[],"id":6,"parent":7,"nest":0,"file":"/tmp/tmp-818801-mtIOa6k07ZMt-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[2,1,2,14],"adToks":[],"id":7,"parent":90,"nest":0,"file":"/tmp/tmp-818801-mtIOa6k07ZMt-.R","index":1,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[3,1,3,7],"lexeme":"library","functionName":{"type":"RSymbol","location":[3,1,3,7],"content":"library","lexeme":"library","info":{"fullRange":[3,1,3,14],"adToks":[],"id":8,"parent":11,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-818801-mtIOa6k07ZMt-.R"}},"arguments":[{"type":"RArgument","location":[3,9,3,13],"lexeme":"readr","value":{"type":"RSymbol","location":[3,9,3,13],"content":"readr","lexeme":"readr","info":{"fullRange":[3,9,3,13],"adToks":[],"id":9,"parent":10,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-818801-mtIOa6k07ZMt-.R"}},"info":{"fullRange":[3,9,3,13],"adToks":[],"id":10,"parent":11,"nest":0,"file":"/tmp/tmp-818801-mtIOa6k07ZMt-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[3,1,3,14],"adToks":[],"id":11,"parent":90,"nest":0,"file":"/tmp/tmp-818801-mtIOa6k07ZMt-.R","index":2,"role":"el-c"}},{"type":"RBinaryOp","location":[6,6,6,7],"lhs":{"type":"RSymbol","location":[6,1,6,4],"content":"data","lexeme":"data","info":{"fullRange":[6,1,6,4],"adToks":[],"id":12,"parent":17,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-818801-mtIOa6k07ZMt-.R"}},"rhs":{"type":"RFunctionCall","named":true,"location":[6,9,6,16],"lexeme":"read_csv","functionName":{"type":"RSymbol","location":[6,9,6,16],"content":"read_csv","lexeme":"read_csv","info":{"fullRange":[6,9,6,28],"adToks":[],"id":13,"parent":16,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-818801-mtIOa6k07ZMt-.R"}},"arguments":[{"type":"RArgument","location":[6,18,6,27],"lexeme":"'data.csv'","value":{"type":"RString","location":[6,18,6,27],"content":{"str":"data.csv","quotes":"'"},"lexeme":"'data.csv'","info":{"fullRange":[6,18,6,27],"adToks":[],"id":14,"parent":15,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-818801-mtIOa6k07ZMt-.R"}},"info":{"fullRange":[6,18,6,27],"adToks":[],"id":15,"parent":16,"nest":0,"file":"/tmp/tmp-818801-mtIOa6k07ZMt-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[6,9,6,28],"adToks":[],"id":16,"parent":17,"nest":0,"file":"/tmp/tmp-818801-mtIOa6k07ZMt-.R","index":1,"role":"bin-r"}},"operator":"<-","lexeme":"<-","info":{"fullRange":[6,1,6,28],"adToks":[{"type":"RComment","location":[5,1,5,25],"lexeme":"# read data with read_csv","info":{"fullRange":[6,1,6,28],"adToks":[]}}],"id":17,"parent":90,"nest":0,"file":"/tmp/tmp-818801-mtIOa6k07ZMt-.R","index":3,"role":"el-c"}},{"type":"RBinaryOp","location":[7,7,7,8],"lhs":{"type":"RSymbol","location":[7,1,7,5],"content":"data2","lexeme":"data2","info":{"fullRange":[7,1,7,5],"adToks":[],"id":18,"parent":23,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-818801-mtIOa6k07ZMt-.R"}},"rhs":{"type":"RFunctionCall","named":true,"location":[7,10,7,17],"lexeme":"read_csv","functionName":{"type":"RSymbol","location":[7,10,7,17],"content":"read_csv","lexeme":"read_csv","info":{"fullRange":[7,10,7,30],"adToks":[],"id":19,"parent":22,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-818801-mtIOa6k07ZMt-.R"}},"arguments":[{"type":"RArgument","location":[7,19,7,29],"lexeme":"'data2.csv'","value":{"type":"RString","location":[7,19,7,29],"content":{"str":"data2.csv","quotes":"'"},"lexeme":"'data2.csv'","info":{"fullRange":[7,19,7,29],"adToks":[],"id":20,"parent":21,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-818801-mtIOa6k07ZMt-.R"}},"info":{"fullRange":[7,19,7,29],"adToks":[],"id":21,"parent":22,"nest":0,"file":"/tmp/tmp-818801-mtIOa6k07ZMt-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[7,10,7,30],"adToks":[],"id":22,"parent":23,"nest":0,"file":"/tmp/tmp-818801-mtIOa6k07ZMt-.R","index":1,"role":"bin-r"}},"operator":"<-","lexeme":"<-","info":{"fullRange":[7,1,7,30],"adToks":[],"id":23,"parent":90,"nest":0,"file":"/tmp/tmp-818801-mtIOa6k07ZMt-.R","index":4,"role":"el-c"}},{"type":"RBinaryOp","location":[9,3,9,4],"lhs":{"type":"RSymbol","location":[9,1,9,1],"content":"m","lexeme":"m","info":{"fullRange":[9,1,9,1],"adToks":[],"id":24,"parent":32,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-818801-mtIOa6k07ZMt-.R"}},"rhs":{"type":"RFunctionCall","named":true,"location":[9,6,9,9],"lexeme":"mean","functionName":{"type":"RSymbol","location":[9,6,9,9],"content":"mean","lexeme":"mean","info":{"fullRange":[9,6,9,17],"adToks":[],"id":25,"parent":31,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-818801-mtIOa6k07ZMt-.R"}},"arguments":[{"type":"RArgument","location":[9,11,9,16],"lexeme":"data$x","value":{"type":"RAccess","location":[9,15,9,15],"lexeme":"$","accessed":{"type":"RSymbol","location":[9,11,9,14],"content":"data","lexeme":"data","info":{"fullRange":[9,11,9,14],"adToks":[],"id":26,"parent":29,"role":"acc","index":0,"nest":0,"file":"/tmp/tmp-818801-mtIOa6k07ZMt-.R"}},"operator":"$","access":[{"type":"RArgument","location":[9,16,9,16],"lexeme":"x","value":{"type":"RSymbol","location":[9,16,9,16],"content":"x","lexeme":"x","info":{"fullRange":[9,16,9,16],"adToks":[],"id":27,"parent":28,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-818801-mtIOa6k07ZMt-.R"}},"info":{"fullRange":[9,16,9,16],"adToks":[],"id":28,"parent":29,"nest":0,"file":"/tmp/tmp-818801-mtIOa6k07ZMt-.R","index":1,"role":"idx-acc"}}],"info":{"fullRange":[9,11,9,16],"adToks":[],"id":29,"parent":30,"nest":0,"file":"/tmp/tmp-818801-mtIOa6k07ZMt-.R","index":0,"role":"arg-v"}},"info":{"fullRange":[9,11,9,16],"adToks":[],"id":30,"parent":31,"nest":0,"file":"/tmp/tmp-818801-mtIOa6k07ZMt-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[9,6,9,17],"adToks":[],"id":31,"parent":32,"nest":0,"file":"/tmp/tmp-818801-mtIOa6k07ZMt-.R","index":1,"role":"bin-r"}},"operator":"<-","lexeme":"<-","info":{"fullRange":[9,1,9,17],"adToks":[],"id":32,"parent":90,"nest":0,"file":"/tmp/tmp-818801-mtIOa6k07ZMt-.R","index":5,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[10,1,10,5],"lexeme":"print","functionName":{"type":"RSymbol","location":[10,1,10,5],"content":"print","lexeme":"print","info":{"fullRange":[10,1,10,8],"adToks":[],"id":33,"parent":36,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-818801-mtIOa6k07ZMt-.R"}},"arguments":[{"type":"RArgument","location":[10,7,10,7],"lexeme":"m","value":{"type":"RSymbol","location":[10,7,10,7],"content":"m","lexeme":"m","info":{"fullRange":[10,7,10,7],"adToks":[],"id":34,"parent":35,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-818801-mtIOa6k07ZMt-.R"}},"info":{"fullRange":[10,7,10,7],"adToks":[],"id":35,"parent":36,"nest":0,"file":"/tmp/tmp-818801-mtIOa6k07ZMt-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[10,1,10,8],"adToks":[],"id":36,"parent":90,"nest":0,"file":"/tmp/tmp-818801-mtIOa6k07ZMt-.R","index":6,"role":"el-c"}},{"type":"RBinaryOp","location":[13,35,13,35],"lhs":{"type":"RFunctionCall","named":true,"infixSpecial":true,"lexeme":"data %>%\n\tggplot(aes(x = x, y = y))","location":[12,6,12,8],"functionName":{"type":"RSymbol","location":[12,6,12,8],"lexeme":"%>%","content":"%>%","info":{"id":37,"parent":52,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-818801-mtIOa6k07ZMt-.R"}},"arguments":[{"type":"RArgument","location":[12,1,12,4],"value":{"type":"RSymbol","location":[12,1,12,4],"content":"data","lexeme":"data","info":{"fullRange":[12,1,12,4],"adToks":[],"id":38,"parent":39,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-818801-mtIOa6k07ZMt-.R"}},"lexeme":"data","info":{"id":39,"parent":52,"nest":0,"file":"/tmp/tmp-818801-mtIOa6k07ZMt-.R","index":1,"role":"call-arg"}},{"type":"RArgument","location":[13,9,13,14],"value":{"type":"RFunctionCall","named":true,"location":[13,9,13,14],"lexeme":"ggplot","functionName":{"type":"RSymbol","location":[13,9,13,14],"content":"ggplot","lexeme":"ggplot","info":{"fullRange":[13,9,13,33],"adToks":[],"id":40,"parent":50,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-818801-mtIOa6k07ZMt-.R"}},"arguments":[{"type":"RArgument","location":[13,16,13,32],"lexeme":"aes(x = x, y = y)","value":{"type":"RFunctionCall","named":true,"location":[13,16,13,18],"lexeme":"aes","functionName":{"type":"RSymbol","location":[13,16,13,18],"content":"aes","lexeme":"aes","info":{"fullRange":[13,16,13,32],"adToks":[],"id":41,"parent":48,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-818801-mtIOa6k07ZMt-.R"}},"arguments":[{"type":"RArgument","location":[13,20,13,20],"lexeme":"x","name":{"type":"RSymbol","location":[13,20,13,20],"content":"x","lexeme":"x","info":{"fullRange":[13,20,13,20],"adToks":[],"id":42,"parent":44,"role":"arg-n","index":0,"nest":0,"file":"/tmp/tmp-818801-mtIOa6k07ZMt-.R"}},"value":{"type":"RSymbol","location":[13,24,13,24],"content":"x","lexeme":"x","info":{"fullRange":[13,24,13,24],"adToks":[],"id":43,"parent":44,"role":"arg-v","index":1,"nest":0,"file":"/tmp/tmp-818801-mtIOa6k07ZMt-.R"}},"info":{"fullRange":[13,20,13,20],"adToks":[],"id":44,"parent":48,"nest":0,"file":"/tmp/tmp-818801-mtIOa6k07ZMt-.R","index":1,"role":"call-arg"}},{"type":"RArgument","location":[13,27,13,27],"lexeme":"y","name":{"type":"RSymbol","location":[13,27,13,27],"content":"y","lexeme":"y","info":{"fullRange":[13,27,13,27],"adToks":[],"id":45,"parent":47,"role":"arg-n","index":0,"nest":0,"file":"/tmp/tmp-818801-mtIOa6k07ZMt-.R"}},"value":{"type":"RSymbol","location":[13,31,13,31],"content":"y","lexeme":"y","info":{"fullRange":[13,31,13,31],"adToks":[],"id":46,"parent":47,"role":"arg-v","index":1,"nest":0,"file":"/tmp/tmp-818801-mtIOa6k07ZMt-.R"}},"info":{"fullRange":[13,27,13,27],"adToks":[],"id":47,"parent":48,"nest":0,"file":"/tmp/tmp-818801-mtIOa6k07ZMt-.R","index":2,"role":"call-arg"}}],"info":{"fullRange":[13,16,13,32],"adToks":[],"id":48,"parent":49,"nest":0,"file":"/tmp/tmp-818801-mtIOa6k07ZMt-.R","index":0,"role":"arg-v"}},"info":{"fullRange":[13,16,13,32],"adToks":[],"id":49,"parent":50,"nest":0,"file":"/tmp/tmp-818801-mtIOa6k07ZMt-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[13,9,13,33],"adToks":[],"id":50,"parent":51,"nest":0,"file":"/tmp/tmp-818801-mtIOa6k07ZMt-.R","index":0,"role":"arg-v"}},"lexeme":"ggplot","info":{"id":51,"parent":52,"nest":0,"file":"/tmp/tmp-818801-mtIOa6k07ZMt-.R","index":2,"role":"call-arg"}}],"info":{"adToks":[],"id":52,"parent":55,"nest":0,"file":"/tmp/tmp-818801-mtIOa6k07ZMt-.R","role":"bin-l"}},"rhs":{"type":"RFunctionCall","named":true,"location":[14,9,14,18],"lexeme":"geom_point","functionName":{"type":"RSymbol","location":[14,9,14,18],"content":"geom_point","lexeme":"geom_point","info":{"fullRange":[14,9,14,20],"adToks":[],"id":53,"parent":54,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-818801-mtIOa6k07ZMt-.R"}},"arguments":[],"info":{"fullRange":[14,9,14,20],"adToks":[],"id":54,"parent":55,"nest":0,"file":"/tmp/tmp-818801-mtIOa6k07ZMt-.R","index":1,"role":"bin-r"}},"operator":"+","lexeme":"+","info":{"fullRange":[12,1,14,20],"adToks":[],"id":55,"parent":90,"nest":0,"file":"/tmp/tmp-818801-mtIOa6k07ZMt-.R","index":7,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[16,1,16,4],"lexeme":"plot","functionName":{"type":"RSymbol","location":[16,1,16,4],"content":"plot","lexeme":"plot","info":{"fullRange":[16,1,16,22],"adToks":[],"id":56,"parent":67,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-818801-mtIOa6k07ZMt-.R"}},"arguments":[{"type":"RArgument","location":[16,6,16,12],"lexeme":"data2$x","value":{"type":"RAccess","location":[16,11,16,11],"lexeme":"$","accessed":{"type":"RSymbol","location":[16,6,16,10],"content":"data2","
... [1030637 more characters cut, run the example to see the whole response]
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
