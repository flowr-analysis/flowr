_<span title="an overview of flowR's interface">Generated</span> from '[wiki-interface.ts](https://github.com/flowr-analysis/flowr/tree/main/src/documentation/wiki-interface.ts "src/documentation/wiki-interface.ts")' on 2026-12-08, 19:36:47 UTC (v2.17.22, R v4.5.0), do not edit directly._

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
Query: absint (2 ms)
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
{"type":"response-file-analysis","format":"json","id":"1","results":{"parse":{"files":[{"parsed":"[1,1,1,6,7,0,\"expr\",false,\"x <- 1\"],[1,1,1,1,1,3,\"SYMBOL\",true,\"x\"],[1,1,1,1,3,7,\"expr\",false,\"x\"],[1,3,1,4,2,7,\"LEFT_ASSIGN\",true,\"<-\"],[1,6,1,6,4,5,\"NUM_CONST\",true,\"1\"],[1,6,1,6,5,7,\"expr\",false,\"1\"],[2,1,2,5,16,0,\"expr\",false,\"x + 1\"],[2,1,2,1,10,12,\"SYMBOL\",true,\"x\"],[2,1,2,1,12,16,\"expr\",false,\"x\"],[2,3,2,3,11,16,\"'+'\",true,\"+\"],[2,5,2,5,13,14,\"NUM_CONST\",true,\"1\"],[2,5,2,5,14,16,\"expr\",false,\"1\"]","filePath":"/tmp/tmp-5537-4Ik5wZUc12U9-.R"}],".meta":{}},"normalize":{"ast":{"type":"RProject","files":[{"root":{"type":"RExpressionList","children":[{"type":"RBinaryOp","location":[1,3,1,4],"lhs":{"type":"RSymbol","location":[1,1,1,1],"content":"x","lexeme":"x","info":{"fullRange":[1,1,1,1],"adToks":[],"id":0,"parent":2,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-5537-4Ik5wZUc12U9-.R"}},"rhs":{"location":[1,6,1,6],"lexeme":"1","info":{"fullRange":[1,6,1,6],"adToks":[],"id":1,"parent":2,"role":"bin-r","index":1,"nest":0,"file":"/tmp/tmp-5537-4Ik5wZUc12U9-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,1,1,6],"adToks":[],"id":2,"parent":6,"nest":0,"file":"/tmp/tmp-5537-4Ik5wZUc12U9-.R","index":0,"role":"el-c"}},{"type":"RBinaryOp","location":[2,3,2,3],"lhs":{"type":"RSymbol","location":[2,1,2,1],"content":"x","lexeme":"x","info":{"fullRange":[2,1,2,1],"adToks":[],"id":3,"parent":5,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-5537-4Ik5wZUc12U9-.R"}},"rhs":{"location":[2,5,2,5],"lexeme":"1","info":{"fullRange":[2,5,2,5],"adToks":[],"id":4,"parent":5,"role":"bin-r","index":1,"nest":0,"file":"/tmp/tmp-5537-4Ik5wZUc12U9-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"operator":"+","lexeme":"+","info":{"fullRange":[2,1,2,5],"adToks":[],"id":5,"parent":6,"nest":0,"file":"/tmp/tmp-5537-4Ik5wZUc12U9-.R","index":1,"role":"el-c"}}],"info":{"adToks":[],"id":6,"nest":0,"file":"/tmp/tmp-5537-4Ik5wZUc12U9-.R","role":"root","index":0}},"filePath":"/tmp/tmp-5537-4Ik5wZUc12U9-.R"}],"info":{"id":7}},".meta":{}},"dataflow":{"unknownReferences":[],"in":[{"nodeId":2,"name":"<-","type":2},{"nodeId":5,"name":"+","type":2}],"out":[{"nodeId":0,"name":"x","type":4,"definedAt":2,"value":[1]}],"environment":{"level":0,"current":{"id":1512,"parent":"<BuiltInEnvironment>","memory":[["x",[{"nodeId":0,"name":"x","type":4,"definedAt":2,"value":[1]}]],["#sink:output",[{"nodeId":5,"name":"#sink:output","type":4,"definedAt":5,"cds":[]}]]],"globalEnv":true}},"graph":{"rootVertices":[1,0,2,3,4,5],"vertexInformation":[[1,{"tag":"value","id":1}],[0,{"tag":"vdef","id":0,"source":[1]}],[2,{"tag":"fcall","id":2,"name":"<-","onlyBuiltin":true,"args":[{"nodeId":0,"type":32},{"nodeId":1,"type":32}],"origin":["builtin:assign"]}],[3,{"tag":"use","id":3}],[4,{"tag":"value","id":4}],[5,{"tag":"fcall","id":5,"name":"+","onlyBuiltin":true,"args":[{"nodeId":3,"type":32},{"nodeId":4,"type":32}],"origin":["builtin:d"]}]],"edgeInformation":[[2,[[1,{"types":65}],[0,{"types":72}],["built-in:<-",{"types":5}],[3,{"types":4096}]]],[1,[[0,{"types":4096}]]],[0,[[2,{"types":4098}],[1,{"types":2}]]],[5,[[3,{"types":65}],[4,{"types":65}],["built-in:+",{"types":5}]]],[3,[[0,{"types":1}],[4,{"types":4096}]]],[4,[[5,{"types":4096}]]]],"_unknownSideEffects":[],"_ambientAccess":[[5,{"reads":["#options","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}]]},"entryPoint":2,"cfgEntry":1,"exitPoints":[{"type":0,"nodeId":5}],"hooks":[],".meta":{}}}}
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
{"type":"response-file-analysis","format":"json","id":"1","cfg":{"graph":{"roots":[0,1,2,6,5,7,8,12,11,13,14,15,16,17,18,19,23,25,27,29,30,31],"vtxInfos":[[0,[2,0]],[1,[2,1]],[2,[2,2]],[6,[2,6]],[5,[2,5]],[7,[1,7]],[8,[2,8]],[12,[2,12]],[11,[2,11]],[13,[1,13]],[14,[2,14]],[15,[1,15]],[16,[2,16]],[17,[2,17]],[18,[2,18]],[19,[2,19]],[23,[2,23]],[25,[1,25]],[27,[2,27]],[29,[1,29]],[30,[2,30]],[31,[1,31]]],"bbChildren":[],"edgeInfos":[[2,[[6,{"id":15,"when":true}],[12,{"id":15,"when":false}]]],[0,[[1,0]]],[1,[[2,0]]],[7,[[8,0]]],[6,[[5,0]]],[5,[[7,0]]],[8,[[15,0]]],[15,[[17,0]]],[13,[[14,0]]],[12,[[11,0]]],[11,[[13,0]]],[14,[[15,0]]],[19,[[16,0]]],[18,[[19,0]]],[17,[[18,0]]],[25,[[27,0]]],[23,[[25,0]]],[29,[[30,0]]],[27,[[29,0]]],[30,[[16,0]]],[16,[[23,{"id":31,"when":true}],[31,{"id":31,"when":false}]]]],"mayHaveBasicBlocks":false},"entryPoints":[0],"exitPoints":[31],"returns":[],"breaks":[],"nexts":[]},"results":{"parse":{"files":[{"parsed":"[1,1,1,42,38,0,\"expr\",false,\"if(unknown > 0) { x <- 2 } else { x <- 5 }\"],[1,1,1,2,1,38,\"IF\",true,\"if\"],[1,3,1,3,2,38,\"'('\",true,\"(\"],[1,4,1,14,9,38,\"expr\",false,\"unknown > 0\"],[1,4,1,10,3,5,\"SYMBOL\",true,\"unknown\"],[1,4,1,10,5,9,\"expr\",false,\"unknown\"],[1,12,1,12,4,9,\"GT\",true,\">\"],[1,14,1,14,6,7,\"NUM_CONST\",true,\"0\"],[1,14,1,14,7,9,\"expr\",false,\"0\"],[1,15,1,15,8,38,\"')'\",true,\")\"],[1,17,1,26,22,38,\"expr\",false,\"{ x <- 2 }\"],[1,17,1,17,12,22,\"'{'\",true,\"{\"],[1,19,1,24,19,22,\"expr\",false,\"x <- 2\"],[1,19,1,19,13,15,\"SYMBOL\",true,\"x\"],[1,19,1,19,15,19,\"expr\",false,\"x\"],[1,21,1,22,14,19,\"LEFT_ASSIGN\",true,\"<-\"],[1,24,1,24,16,17,\"NUM_CONST\",true,\"2\"],[1,24,1,24,17,19,\"expr\",false,\"2\"],[1,26,1,26,18,22,\"'}'\",true,\"}\"],[1,28,1,31,23,38,\"ELSE\",true,\"else\"],[1,33,1,42,35,38,\"expr\",false,\"{ x <- 5 }\"],[1,33,1,33,25,35,\"'{'\",true,\"{\"],[1,35,1,40,32,35,\"expr\",false,\"x <- 5\"],[1,35,1,35,26,28,\"SYMBOL\",true,\"x\"],[1,35,1,35,28,32,\"expr\",false,\"x\"],[1,37,1,38,27,32,\"LEFT_ASSIGN\",true,\"<-\"],[1,40,1,40,29,30,\"NUM_CONST\",true,\"5\"],[1,40,1,40,30,32,\"expr\",false,\"5\"],[1,42,1,42,31,35,\"'}'\",true,\"}\"],[2,1,2,36,84,0,\"expr\",false,\"for(i in 1:x) { print(x); print(i) }\"],[2,1,2,3,41,84,\"FOR\",true,\"for\"],[2,4,2,13,53,84,\"forcond\",false,\"(i in 1:x)\"],[2,4,2,4,42,53,\"'('\",true,\"(\"],[2,5,2,5,43,53,\"SYMBOL\",true,\"i\"],[2,7,2,8,44,53,\"IN\",true,\"in\"],[2,10,2,12,51,53,\"expr\",false,\"1:x\"],[2,10,2,10,45,46,\"NUM_CONST\",true,\"1\"],[2,10,2,10,46,51,\"expr\",false,\"1\"],[2,11,2,11,47,51,\"':'\",true,\":\"],[2,12,2,12,48,50,\"SYMBOL\",true,\"x\"],[2,12,2,12,50,51,\"expr\",false,\"x\"],[2,13,2,13,49,53,\"')'\",true,\")\"],[2,15,2,36,81,84,\"expr\",false,\"{ print(x); print(i) }\"],[2,15,2,15,54,81,\"'{'\",true,\"{\"],[2,17,2,24,64,81,\"expr\",false,\"print(x)\"],[2,17,2,21,55,57,\"SYMBOL_FUNCTION_CALL\",true,\"print\"],[2,17,2,21,57,64,\"expr\",false,\"print\"],[2,22,2,22,56,64,\"'('\",true,\"(\"],[2,23,2,23,58,60,\"SYMBOL\",true,\"x\"],[2,23,2,23,60,64,\"expr\",false,\"x\"],[2,24,2,24,59,64,\"')'\",true,\")\"],[2,25,2,25,65,81,\"';'\",true,\";\"],[2,27,2,34,77,81,\"expr\",false,\"print(i)\"],[2,27,2,31,68,70,\"SYMBOL_FUNCTION_CALL\",true,\"print\"],[2,27,2,31,70,77,\"expr\",false,\"print\"],[2,32,2,32,69,77,\"'('\",true,\"(\"],[2,33,2,33,71,73,\"SYMBOL\",true,\"i\"],[2,33,2,33,73,77,\"expr\",false,\"i\"],[2,34,2,34,72,77,\"')'\",true,\")\"],[2,36,2,36,78,81,\"'}'\",true,\"}\"]","filePath":"/tmp/tmp-5537-fjZS0LCDOXSX-.R"}],".meta":{}},"normalize":{"ast":{"type":"RProject","files":[{"root":{"type":"RExpressionList","children":[{"type":"RIfThenElse","condition":{"type":"RBinaryOp","location":[1,12,1,12],"lhs":{"type":"RSymbol","location":[1,4,1,10],"content":"unknown","lexeme":"unknown","info":{"fullRange":[1,4,1,10],"adToks":[],"id":0,"parent":2,"role":"bin-l","index":0,"nest":1,"file":"/tmp/tmp-5537-fjZS0LCDOXSX-.R"}},"rhs":{"location":[1,14,1,14],"lexeme":"0","info":{"fullRange":[1,14,1,14],"adToks":[],"id":1,"parent":2,"role":"bin-r","index":1,"nest":1,"file":"/tmp/tmp-5537-fjZS0LCDOXSX-.R"},"type":"RNumber","content":{"num":0,"complexNumber":false,"markedAsInt":false}},"operator":">","lexeme":">","info":{"fullRange":[1,4,1,14],"adToks":[],"id":2,"parent":15,"nest":1,"file":"/tmp/tmp-5537-fjZS0LCDOXSX-.R","role":"if-c"}},"then":{"type":"RExpressionList","children":[{"type":"RBinaryOp","location":[1,21,1,22],"lhs":{"type":"RSymbol","location":[1,19,1,19],"content":"x","lexeme":"x","info":{"fullRange":[1,19,1,19],"adToks":[],"id":5,"parent":7,"role":"bin-l","index":0,"nest":1,"file":"/tmp/tmp-5537-fjZS0LCDOXSX-.R"}},"rhs":{"location":[1,24,1,24],"lexeme":"2","info":{"fullRange":[1,24,1,24],"adToks":[],"id":6,"parent":7,"role":"bin-r","index":1,"nest":1,"file":"/tmp/tmp-5537-fjZS0LCDOXSX-.R"},"type":"RNumber","content":{"num":2,"complexNumber":false,"markedAsInt":false}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,19,1,24],"adToks":[],"id":7,"parent":8,"nest":1,"file":"/tmp/tmp-5537-fjZS0LCDOXSX-.R","index":0,"role":"el-c"}}],"grouping":[{"type":"RSymbol","location":[1,17,1,17],"content":"{","lexeme":"{","info":{"fullRange":[1,17,1,26],"adToks":[],"id":3,"parent":8,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-5537-fjZS0LCDOXSX-.R"}},{"type":"RSymbol","location":[1,26,1,26],"content":"}","lexeme":"}","info":{"fullRange":[1,17,1,26],"adToks":[],"id":4,"parent":8,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-5537-fjZS0LCDOXSX-.R"}}],"info":{"adToks":[],"id":8,"parent":15,"nest":1,"file":"/tmp/tmp-5537-fjZS0LCDOXSX-.R","index":1,"role":"if-then"}},"location":[1,1,1,2],"lexeme":"if","info":{"fullRange":[1,1,1,42],"adToks":[],"id":15,"parent":32,"nest":1,"file":"/tmp/tmp-5537-fjZS0LCDOXSX-.R","index":0,"role":"el-c"},"otherwise":{"type":"RExpressionList","children":[{"type":"RBinaryOp","location":[1,37,1,38],"lhs":{"type":"RSymbol","location":[1,35,1,35],"content":"x","lexeme":"x","info":{"fullRange":[1,35,1,35],"adToks":[],"id":11,"parent":13,"role":"bin-l","index":0,"nest":1,"file":"/tmp/tmp-5537-fjZS0LCDOXSX-.R"}},"rhs":{"location":[1,40,1,40],"lexeme":"5","info":{"fullRange":[1,40,1,40],"adToks":[],"id":12,"parent":13,"role":"bin-r","index":1,"nest":1,"file":"/tmp/tmp-5537-fjZS0LCDOXSX-.R"},"type":"RNumber","content":{"num":5,"complexNumber":false,"markedAsInt":false}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,35,1,40],"adToks":[],"id":13,"parent":14,"nest":1,"file":"/tmp/tmp-5537-fjZS0LCDOXSX-.R","index":0,"role":"el-c"}}],"grouping":[{"type":"RSymbol","location":[1,33,1,33],"content":"{","lexeme":"{","info":{"fullRange":[1,33,1,42],"adToks":[],"id":9,"parent":14,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-5537-fjZS0LCDOXSX-.R"}},{"type":"RSymbol","location":[1,42,1,42],"content":"}","lexeme":"}","info":{"fullRange":[1,33,1,42],"adToks":[],"id":10,"parent":14,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-5537-fjZS0LCDOXSX-.R"}}],"info":{"adToks":[],"id":14,"parent":15,"nest":1,"file":"/tmp/tmp-5537-fjZS0LCDOXSX-.R","index":2,"role":"if-other"}}},{"type":"RForLoop","variable":{"type":"RSymbol","location":[2,5,2,5],"content":"i","lexeme":"i","info":{"adToks":[],"id":16,"parent":31,"role":"for-var","index":0,"nest":1,"file":"/tmp/tmp-5537-fjZS0LCDOXSX-.R"}},"vector":{"type":"RBinaryOp","location":[2,11,2,11],"lhs":{"location":[2,10,2,10],"lexeme":"1","info":{"fullRange":[2,10,2,10],"adToks":[],"id":17,"parent":19,"role":"bin-l","index":0,"nest":1,"file":"/tmp/tmp-5537-fjZS0LCDOXSX-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"rhs":{"type":"RSymbol","location":[2,12,2,12],"content":"x","lexeme":"x","info":{"fullRange":[2,12,2,12],"adToks":[],"id":18,"parent":19,"role":"bin-r","index":1,"nest":1,"file":"/tmp/tmp-5537-fjZS0LCDOXSX-.R"}},"operator":":","lexeme":":","info":{"fullRange":[2,10,2,12],"adToks":[],"id":19,"parent":31,"nest":1,"file":"/tmp/tmp-5537-fjZS0LCDOXSX-.R","index":1,"role":"for-vec"}},"body":{"type":"RExpressionList","children":[{"type":"RFunctionCall","named":true,"location":[2,17,2,21],"lexeme":"print","functionName":{"type":"RSymbol","location":[2,17,2,21],"content":"print","lexeme":"print","info":{"fullRange":[2,17,2,24],"adToks":[],"id":22,"parent":25,"role":"call-name","index":0,"nest":1,"file":"/tmp/tmp-5537-fjZS0LCDOXSX-.R"}},"arguments":[{"type":"RArgument","location":[2,23,2,23],"lexeme":"x","value":{"type":"RSymbol","location":[2,23,2,23],"content":"x","lexeme":"x","info":{"fullRange":[2,23,2,23],"adToks":[],"id":23,"parent":24,"role":"arg-v","index":0,"nest":1,"file":"/tmp/tmp-5537-fjZS0LCDOXSX-.R"}},"info":{"fullRange":[2,23,2,23],"adToks":[],"id":24,"parent":25,"nest":1,"file":"/tmp/tmp-5537-fjZS0LCDOXSX-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[2,17,2,24],"adToks":[],"id":25,"parent":30,"nest":1,"file":"/tmp/tmp-5537-fjZS0LCDOXSX-.R","index":0,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[2,27,2,31],"lexeme":"print","functionName":{"type":"RSymbol","location":[2,27,2,31],"content":"print","lexeme":"print","info":{"fullRange":[2,27,2,34],"adToks":[],"id":26,"parent":29,"role":"call-name","index":0,"nest":1,"file":"/tmp/tmp-5537-fjZS0LCDOXSX-.R"}},"arguments":[{"type":"RArgument","location":[2,33,2,33],"lexeme":"i","value":{"type":"RSymbol","location":[2,33,2,33],"content":"i","lexeme":"i","info":{"fullRange":[2,33,2,33],"adToks":[],"id":27,"parent":28,"role":"arg-v","index":0,"nest":1,"file":"/tmp/tmp-5537-fjZS0LCDOXSX-.R"}},"info":{"fullRange":[2,33,2,33],"adToks":[],"id":28,"parent":29,"nest":1,"file":"/tmp/tmp-5537-fjZS0LCDOXSX-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[2,27,2,34],"adToks":[],"id":29,"parent":30,"nest":1,"file":"/tmp/tmp-5537-fjZS0LCDOXSX-.R","index":1,"role":"el-c"}}],"grouping":[{"type":"RSymbol","location":[2,15,2,15],"content":"{","lexeme":"{","info":{"fullRange":[2,15,2,36],"adToks":[],"id":20,"parent":30,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-5537-fjZS0LCDOXSX-.R"}},{"type":"RSymbol","location":[2,36,2,36],"content":"}","lexeme":"}","info":{"fullRange":[2,15,2,36],"adToks":[],"id":21,"parent":30,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-5537-fjZS0LCDOXSX-.R"}}],"info":{"adToks":[],"id":30,"parent":31,"nest":1,"file":"/tmp/tmp-5537-fjZS0LCDOXSX-.R","index":2,"role":"for-b"}},"lexeme":"for","info":{"fullRange":[2,1,2,36],"adToks":[],"id":31,"parent":32,"nest":1,"file":"/tmp/tmp-5537-fjZS0LCDOXSX-.R","index":1,"role":"el-c"},"location":[2,1,2,3]}],"info":{"adToks":[],"id":32,"nest":0,"file":"/tmp/tmp-5537-fjZS0LCDOXSX-.R","role":"root","index":0}},"filePath":"/tmp/tmp-5537-fjZS0LCDOXSX-.R"}],"info":{"id":33}},".meta":{}},"dataflow":{"unknownReferences":[],"in":[{"nodeId":15,"name":"if","type":2},{"nodeId":0,"name":"unknown","type":1024},{"nodeId":2,"name":">","type":2},{"nodeId":7,"name":"<-","cds":[{"id":15,"when":true}],"type":2},{"nodeId":13,"name":"<-","cds":[{"id":15,"when":false}],"type":2},{"nodeId":8,"name":"{","cds":[{"id":15,"when":true}],"type":2},{"nodeId":14,"name":"{","cds":[{"id":15,"when":false}],"type":2},{"nodeId":31,"name":"for","type":2},{"nodeId":19,"name":":","type":2},{"nodeId":25,"name":"print","type":2},{"nodeId":29,"name":"print","type":2}],"out":[{"nodeId":5,"name":"x","type":4,"definedAt":7,"cds":[{"id":15,"when":true}],"value":[6]},{"nodeId":11,"name":"x","type":4,"definedAt":13,"cds":[{"id":15,"when":false}],"value":[12]},{"nodeId":16,"name":"i","type":1}],"environment":{"level":0,"current":{"id":1540,"parent":"<BuiltInEnvironment>","memory":[["x",[{"nodeId":5,"name":"x","type":4,"definedAt":7,"cds":[{"id":15,"when":true}],"value":[6]},{"nodeId":11,"name":"x","type":4,"definedAt":13,"cds":[{"id":15,"when":false}],"value":[12]}]],["#sink:output",[{"nodeId":15,"name":"#sink:output","type":4,"definedAt":15,"cds":[]},{"nodeId":25,"name":"#sink:output","type":4,"definedAt":25,"cds":[]},{"nodeId":29,"name":"#sink:output","type":4,"definedAt":29,"cds":[]}]],["i",[{"nodeId":16,"name":"i","type":1,"definedAt":31,"value":[19],"iterated":true}]]],"globalEnv":true}},"graph":{"rootVertices":[0,1,2,6,5,7,8,12,11,13,14,15,16,17,18,19,23,25,27,29,30,31],"vertexInformation":[[0,{"tag":"use","id":0}],[1,{"tag":"value","id":1}],[2,{"tag":"fcall","id":2,"name":">","onlyBuiltin":true,"args":[{"nodeId":0,"type":32},{"nodeId":1,"type":32}],"origin":["builtin:d"]}],[6,{"tag":"value","id":6}],[5,{"tag":"vdef","id":5,"cds":[{"id":15,"when":true}],"source":[6]}],[7,{"tag":"fcall","id":7,"name":"<-","onlyBuiltin":true,"cds":[{"id":15,"when":true}],"args":[{"nodeId":5,"type":32},{"nodeId":6,"type":32}],"origin":["builtin:assign"]}],[8,{"tag":"fcall","id":8,"name":"{","onlyBuiltin":true,"cds":[{"id":15,"when":true}],"args":[{"nodeId":7,"type":32}],"origin":["builtin:el"]}],[12,{"tag":"value","id":12}],[11,{"tag":"vdef","id":11,"cds":[{"id":15,"when":false}],"source":[12]}],[13,{"tag":"fcall","id":13,"name":"<-","onlyBuiltin":true,"cds":[{"id":15,"when":false}],"args":[{"nodeId":11,"type":32},{"nodeId":12,"type":32}],"origin":["builtin:assign"]}],[14,{"tag":"fcall","id":14,"name":"{","onlyBuiltin":true,"cds":[{"id":15,"when":false}],"args":[{"nodeId":13,"type":32}],"origin":["builtin:el"]}],[15,{"tag":"fcall","id":15,"name":"if","onlyBuiltin":true,"args":[{"nodeId":2,"type":32},{"nodeId":8,"type":32},{"nodeId":14,"type":32}],"origin":["builtin:ite"]}],[16,{"tag":"vdef","id":16,"source":[19]}],[17,{"tag":"value","id":17}],[18,{"tag":"use","id":18}],[19,{"tag":"fcall","id":19,"name":":","onlyBuiltin":true,"args":[{"nodeId":17,"type":32},{"nodeId":18,"type":32}],"origin":["builtin:d"]}],[23,{"tag":"use","id":23,"cds":[{"id":31,"when":true}]}],[25,{"tag":"fcall","id":25,"name":"print","onlyBuiltin":true,"cds":[{"id":31,"when":true}],"args":[{"nodeId":23,"type":32}],"origin":["builtin:d"]}],[27,{"tag":"use","id":27,"cds":[{"id":31,"when":true}]}],[29,{"tag":"fcall","id":29,"name":"print","onlyBuiltin":true,"cds":[{"id":31,"when":true}],"args":[{"nodeId":27,"type":32}],"origin":["builtin:d"]}],[30,{"tag":"fcall","id":30,"name":"{","onlyBuiltin":true,"cds":[{"id":31,"when":true}],"args":[{"nodeId":25,"type":32},{"nodeId":29,"type":32}],"origin":["builtin:el"]}],[31,{"tag":"fcall","id":31,"name":"for","onlyBuiltin":true,"args":[{"nodeId":16,"type":32},{"nodeId":19,"type":32},{"nodeId":30,"type":32}],"origin":["builtin:fl"]}]],"edgeInformation":[[2,[[0,{"types":65}],[1,{"types":65}],[6,{"types":8192,"cd":{"id":15,"when":true}}],[12,{"types":8192,"cd":{"id":15,"when":false}}],["built-in:>",{"types":5}]]],[0,[[1,{"types":4096}]]],[1,[[2,{"types":4096}]]],[7,[[6,{"types":65}],[5,{"types":72}],["built-in:<-",{"types":5}],[8,{"types":4096}]]],[6,[[5,{"types":4096}]]],[5,[[7,{"types":4098}],[6,{"types":2}]]],[8,[[7,{"types":72}],["built-in:{",{"types":5}],[15,{"types":4096}]]],[15,[[8,{"types":72}],[14,{"types":72}],[2,{"types":65}],["built-in:if",{"types":5}],[17,{"types":4096}]]],[13,[[12,{"types":65}],[11,{"types":72}],["built-in:<-",{"types":5}],[14,{"types":4096}]]],[12,[[11,{"types":4096}]]],[11,[[13,{"types":4098}],[12,{"types":2}]]],[14,[[13,{"types":72}],["built-in:{",{"types":5}],[15,{"types":4096}]]],[19,[[17,{"types":65}],[18,{"types":65}],[16,{"types":4096}],["built-in::",{"types":5}]]],[18,[[5,{"types":1}],[11,{"types":1}],[19,{"types":4096}]]],[17,[[18,{"types":4096}]]],[25,[[23,{"types":73}],["built-in:print",{"types":5}],[27,{"types":4096}]]],[23,[[5,{"types":1}],[11,{"types":1}],[25,{"types":4096}]]],[29,[[27,{"types":73}],["built-in:print",{"types":5}],[30,{"types":4096}]]],[27,[[16,{"types":1}],[29,{"types":4096}]]],[30,[[25,{"types":64}],[29,{"types":72}],["built-in:{",{"types":5}],[16,{"types":4096}]]],[16,[[19,{"types":2}],[23,{"types":8192,"cd":{"id":31,"when":true}}],[31,{"types":8192,"cd":{"id":31,"when":false}}]]],[31,[[16,{"types":64}],[19,{"types":65}],[30,{"types":320}],["built-in:for",{"types":5}]]]],"_unknownSideEffects":[],"_ambientAccess":[[15,{"reads":["#options","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}],[25,{"reads":["#option:digits","#option:width","#option:max.print","#option:digits.secs","#option:useFancyQuotes","#option:scipen","#option:OutDec","#option:*","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}],[29,{"reads":["#options","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}]]},"entryPoint":15,"cfgEntry":0,"exitPoints":[{"type":0,"nodeId":31}],"hooks":[],".meta":{}}}}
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
{"type":"response-file-analysis","format":"compact","id":"1","cfg":"ᯡ࡙䂼ࢀܠ墠⹰ₛ⨢灓䤦栱䀭&℡ᤨ೨‶™堥樲Wؠ㰤䠧〬檧ᅎŢ尵礻ᬅᜲ╌⋈夥峴獊嗳䧊彬⢳ʰfጡ䊐Ōlဢ䲙獑җ㘱瞠傱▊祵ᄨ咸䕍ᖳ䮦嗵㢔ᤉ㛎άᜀג䀢㰠ተ噧0䨫րٔᓺ僪ö⅞ᐭ䬱怫熆㢀⃒*呋བ༲⻱拐挗笧䉬ᙇؠᗢϧ玑ᥙℋ⹌ṧܴ眱䋴  ","results":"ᯡࠣ䄬Ԁ朥ᢠ⹰ڀ■㚑䤦檲ⲐŒ≎ĸó⻀ᬵǸ吠拀ຨ㠠禥Ꮚᐰᨀ㢦瀠‣怫₱⧠ᝪ劭᫺⨡䲂ƴŔƄ¤ȄȠ峀˙憮牲凃㮓✾㸢䉧溔㤦⫋㗈L⨠ጳ౬怪ဣࠠ吡稠䄽ຠበเβ嫹籡㉮唦㴵᱀૦ᗨˈ඲â፼仂⃎晀吮㥳䰚呕睎⽟аⱊᔁ甥⏈兕ਦᬧ䲛敔Ⲱͳ敫玱畖Դ㎿Ⲏ㔊瀍吮❔ٕ垤柺㹃㻲䒦椾†犍倅㦩嬻䛈声←厯⩔ⵖ䏁᭸崹䰸㥍憅䱩玭፿ᯄ偬ₔଠH₶\"晠ȉᘠ᛬φᥒᕪ哲ᡒ3䄰ôぃ)炨j咷ᕲ㒄=Ѳ!㻪࠺⿅悶ЩԢⲈ㵍!氠獄ʯ៪吰཰Ϲ℔炭!㰰搨ġ䅌䵨঄ૠ❨ɍዀ䭠և!䜎秄仡烀ₒ澗ᵾ俌䄶抃㘦͢⶚妭Εু敓فₐỆᴗ㷞䣈柷₢䦬Ʉザ梂䫯䮨ね┩ᔸ╇ѭ⭉亰⿄f䭦೽㟻泾́債儖㦃ᘳ煓㏣䅵㉗ѯ橰䭧务塐న儤᪽唫䓈䆨䓅倦娯㡅⴪≀沐ᨮ嵀儨Ь堹ܽ窬䚽曞噀㰲Ȝ竖l㾴㗄ಳ፣ⳛᔄ㳟ስ⋘咴㊼啕暴<ẫ㎍嫜猌ᕝЍ寎瑠‥\\窱煜枥狜ڭ珃絝璜⾻焜忕؝▾偭ด恾冰倻ণ篂ܲ࢞㜝ᇆؕ䳚঄沧ᜄ粠嘴护劵㊢坔䧕㗨㘤玠䪙兼功皔窣乔⺅咄塗ߓ๲䱡⽝䄡㚴ڜ⑊↡ᤴ䩡Ⅹडᚯ加ᓕ十㈶眀㯏勪傛๝仉睝៕災樠佔ླ疜硈䠣曁ޒథ呢炖䤣䱾䯳ᡱ䧣⚞࣒䒒䶢婰ઽ㺼à㉈ぴ暶嘽䱭㏌倣㊍曅஽᷎̙݆䐍摰癭䮈炼厬狂ᶾY獒畽溆瓻ಏ埼է๊屹⸂㞍扽啰䯊嶣ⱡ娤侒㔤權⁜䢣⎊侣涘楣嵺ซږ॒碙䱂噲⭃ψ˻呮梥ଣ৪䱫ஂᾊ̚㱭獆䍀䷊≴ଝ慘ᾫࡄᶳₘຒ⁔଻橲Ṣ㪊ಅ棶๓㡹䡃ᚑ৒䭿含掳䡌ྗᴡẝᜒ‪琒㰺壶ↆ杔ᅴ⹀ㅼ⡭ॹ噫⦚⸪⁖曫㥹Η潱⯇╣Ḛ୓ᠧⴝ⾆䡄ẋ崋⣲䢇ⷲ棦ࣧ㌀槧ଜῶ紓ົ㎜椝է凋䊈㨶忔㬶爄忲怿⳦狰淦狉಺搼ガ䋾兲灲⪭撵ᓏ匟⫧猐毦稍᥎䡃ɪ⪺僵ম埴䛗牫䐥Ⴀ⠫〡渾䛣櫯䫴澚䑳䁈৫ᛁ婖̥⋒婐㍂纠⽰䁴罌噇≀ⴶ勳彿刺㽴毹徳傟ዄ娻l簥繟懴ᚹ絾䢲沲ʓష․ᛖ楎㐠܌႖Ù਱⧭೒ぺȦễ⪍ㄠⰩ䇳⌣↦惀ቨፈʞ㇃㉠ᒮ☱ἃ⹘㘳Ō๊戾劀刦≐啴穭㒢䞡㠤 ࿢ㅀㄥ咤†ݙ僀细䔭戁㸳ᄚ䢡片旸䴡ៈɻ⩢䀣↠ᣀノ䖌搸⅀䐢㌲笀ಪ䣶Ȩ烍織ᤱ਩⤘Պݒ抈બ猣⇐栬₤杂Ẵ奌ấ甬⛹℅ж̄㨪㑩⠲៦᫲爼ڡ⼨悍⏴䐬₪⇉暿粏ᙇ䵘狚Ȣ⩻玠簌⧚ῃ牑⣜⯺ᑲ梼᪩-ୡ咭充ᦀ穜匠㗫偉䞠₃䯀㒾቎ᵂ尵䕊ʠ堵↘尠䐩䔨ᶷ奪䄲兆ዽ姱汬◠⬲癸掠(瘁勣ॷ䕂཈ⴧᰇ╎奙ᨣ䵯珬㈧䳲䋸ڰத᫫ᡯ斢懓ᆥ澺Րࠒ屡⨐⋸㌤ĝ㌲娥᠙⠨Բഠᅜ䍌ɢⱅ偨㲷嘩Ū❌癤䱠禲Ōგ⿈䚟⦁㲲ೞ倡礵䈫䱬ଡ଼崑ॅ僀ᤥ㋝㔞ᩅ悧ẉᒪ㧂⏰䖏枪厪䪹⧴秅⃀ª羬䀠ឤ歅㩵㭅ֶǃ睅⛅འ唧ᆊ砺欭໶䴶ឥ๋拏灲妽㓖乘場䨸∢Ԯψ孈剮ⰼ湰㕠ⴓ⽀⩽ི㺄պ✨櫑⣥獣嗬⭋竖ୱ㩱嬤埪构⫂ⅵద嗮䶺棋⩽⃕畩ઠᏊ⪰Ǎ㫴♖埽䱪⇭⛩઩功ᇍᙬ刽擉㕒ᖡ滚䨍⟻ዅ㝚庉仗ⷕ׹甮櫈祗஝ᙴ怤䌰ൌ暩ה๹⑴奨瀢ℇ㎔ᥪR礁ڐ憅棹㵼塰ъ嫞㞷᎛旆烋䋦梒tԩ僻惒楁ⳗᅴూ剎ʰὥ狵痛匡篌䀩♡३ᖲ堺䥊⧅㩶娬唍哐⵹☣妌㒨砈✟瀅䁞䷥婋₂⫷㝵敢㕚囪盵⦩⡔浼㋺狌㮜姊䵴砆洋皥渽䝲帜㭆ᯃ欵ޔ綏儁䂉娨ح寽℻濆䚃✕捣๜彋㲢爣⾹上劦⊚㯘棔军ຶ掮⋞ọ䅔獅匇秘㍻⋕䠽昙涉䔛瀍报ᴮ囄淀浄磴ݬ俎䱸⧯≽彚᎒㽛Ļ㯑⾖綁眾樏䚓潓毻㶹㤛俕竻媮棥俱嶠榿ᒄ瀵縍㺈㈠岀࠺䀤⸞劎㇛ᶃཙ喀㱪ႍ䞞∵↔獁䦌⇸ᅻ佔洽㸊▛⟓ᜬ朞๸愼匊ⷅ嗈ᔄ㓫ᒔ智柍怯ᖭ涾崛Ს慛䷎㙆㺅㭛㯕ԓ䲝灼ᛄ弽彦㗭德ᯗ凒楯䌇㛉晼ᘍ壣ⱟ䘛㯆䇄᪬籖⍨ⶹ栌姾廓Q᭗漸Ɠ㜡狴䌘乡䨻ᜅ布Ῑଢ଼啖㧓䝞暿峧㓓瑿䧩桡ᇲ݉ㅚ概໴歌ጛ㝓幸䯄㽣ⵝ捧劚ሬ穏バ櫽矩絼娷欬⛑綔㢡峉⦽㒌泪㔪埯㷵▻硒䎫㜦ᮗ狶羓ḛὍ䋝渌Ώ㱚ು幫殸䟮標䤃ᗅ෺䜜㩗磼⠃㌗᎝癙栾孳ᾥ缻綪㺻攝⟠煇ವᙠ᰾昂Ṏ汚朵ᣫ纟䇨磎椟毓ऑ瓡亦熽搆当篘笶狦攋ᨡ杝峲ⱁ瞻֪縇ⴑ短嗮䦗ᘤ橌⣟ᶫ押☜窳昙箰瞊Ⱊ⿳籾䯱ⴍ昽ᖽ♷૙☊疚咶埕橴ᬞ廽果Ꭷ嬕ѽ毯焌*䁖䎓㉋যỰ⫏㞻ຊ淰ଖ煍⏛ⅽ溈喗Ц⧭ں㜗㶘໬Ȟ灃Ջϴ䚷㜯㍉⏮瘿璃ᏺⷸƌ焃㛊珵ớ狮⿻糾娣烀儙埰廥瓿᳙䯹桜煏㖚࿥ໞ凳⎚Ϳ♸猭঻灉纍゛ᄤ篴丮㝇㴦˪乬ே⫺䟭Ṕࢿʤၑ䅿㖿೛柵亨烿ɺ䝡ᫀ瀷㜤ૣ䇴્▥⇦幾癟Ȋ俼囊瓋☚㗮嚗痷⍺ῠ亲ਝ᧚⁠ń౯Y偞īㆣዺ≞લ㉣ધ㑓੨ઐ俚॰眈๛☥任ŷクٳ䑟懦狓⊈摁Ỡ㑰愚瑝↟癵ᴤ䁜䇳珯ᦤ䗬༉㖕⦘矹㪛珐窺᱕ພ喺₧ᯤ↍琐䲘䩄ᇝ现羚⩇⅓熠垻䭦儱㏈䌙㑛ἓຈ䶦噀憜灋ㆥ׹䇂玫㼛⯫冓灧༦毹Ŕ獟ᮤ⿺囷狷㴈痯⺏呈䓧嫵纲㞟g䴦䡟痙㷫ɘ䇳஛㡧䃶ᆈ加捘ᩔ嬑ཻ≦㙙ᇥ㕨䨥締ṇ㋠䗹牏Ƙ灀翥揰ǉ匨峥ᩊ䇽ࣰ嫦姩ṻഫ୤௤燌૘喤⹟⇌俐漥毰ㄸ瘰憺䑝度疋ㅥ৴兄睈䳦⟱凂へ片慭⅛ව竧慈ᚴ෇዆㑗娧൘䬚䱐櫍࣐嬦㩆ຼऄ喙ⱛ䧗ୋ૙嗩煗冘䐋㱝焦皯ࣄ䷰䊧᝗ӅL䦴炨拦慚न䩖ᯛ救兗ཤ惦ㅃš燨湆灒Ḥ䢰棅⑘䧁ࣈ剦敘๋࣯㵥䡕ܔ䣴特᥍冇஄槄癒帽໘罧硝໣೧Å䙓爎䲸塆摃ᬒ൴劦瑑ㄬ眛ཥ癚⦥䣄熅柳Ữ䉐滆䵟⥅使ആ㥛㺵䫄浧ൖ奉࠸䷇俪嚷唐渙ὧ愯疌垘繋嚋䑀䠠/␩ཡ෈ዪᰉ䳮䶠㏣ᴦ塖䁻猀ᣑⷓ噾淲ᚡⱮ摩ళᅦʮ♱⎃湉礒㺕尸ᙙ䇮劐牖ᕞ注㉡卫ᵆ狯墛ጁ涥㺬溝㈻桴ᆮ㙮ᷦ᛹ㅪ䲇㊕䷹˫⪒䐁ၙ㈕墒છᕱ㥬橭ᐖᔮ䎮ᩐ嵐凞◬䮮ⷭ፹䭬䙶牼ᮉ眯婭絾ᴉ弩ṧ絭昉ߩ窉Ꮏᨡ⡬ڔ⊽昙䑫ڛଢ଼桥翭ₘಠ圹၍ޮˠ啦慪矔䉔喎࡯ቺઘ敹ⵯ冏㍘彙ᘯ㑵呭ᕎ嗭沐䰅檅㒪౩઻᫾牎⥱Ꮐ剩ᝍ册拓᧮涨ᚓஓᘅ㩨ⅾ䊧ᥙ浭煬牬၅׬ໞ੤幾㗫գ䉂噆箫婾玾ᘁ䏩㩥୯ᄌ㠐废扠 剞图㧱瞾䴐┖㘓炴ഞ昹㡓㾿⬈撄㋪䒏಻ᘂ⥒ḉ̖晞㍪灶猔噲⮢汽犮ᒅ㳣䱢撫━▓ݻ⫋╦⁣兿擸喨∪弶䳤咆⩲⡳ᔝ圶⒝䬵拃圅㷫崏僢嗫侫Ⰸ攒吥⮜啶㓜᜔⮕ቲ㾚≕㙫䵰瓶埿䐃⽹⊷窚䀜ᶹᓷ᠚❪澵᪣ᚦ㚊ᣂ䛓ᓦ⭂噲ྚ⩆㰪᭶笎筙㒣䃻竤ᗎ㰺㳲侂施⣝ヾ惼ឯ䤻慶䒡䑝⧜ㅽ䜷埓㼻ᳳʽ喖㕊⢲܁篳兲ⅷ䲵✽⣓⃰⬜杮⋊窶⫢硻㶒ᖼ૫䙽₪㋺䜔㙜㌻牴瓖啉⼻ᵹ歐Ȝ㕒໧檺∭㬅Όӂ㞍㥋幱᪢晳⦪㍳糺㘞㉊೸྅坹►癱櫢ڭ⚪䛷䪵䝊㚳災圃䖶⩻嘲ଘ㩛㤺⧲䃞ⓗ兺䊶瓧ᘇⒺ⥲ᲦᘖⰒ竸㪡㚷㞻祴䌐㞻㹌䜽܋㖫⡋≸䛻㖒⺺䬊烆咋䗊޳䛷☲せ⩹໎㘚☓擹᫝᚞⅛哴令ݛ㺻୻ಬ睓ⱝ姿ૠ留⵻凸᜕☓㞂Ϸ嫁㟙䑺᝾ዋ埻㥭ᕽᛃ竫⇓ུ满┇⅋呱滏犋㔪䏿泞眠箪巳犬呮⳺䰂⪩璁☺⁕⺧㐠槺恒眅璃㖚壾廃會㥻㻿Რ瞒孅ƫ䦜䥠Ⴤ哣兲䰈勄楤⑺䫚倥൏㫔巅䱣懩䰈䷸㵂倰Е䕡ୢ㩡䯈䔙ᩎ䄮䪴䪅ࠤ刄嬸庅ń妃⃌䖠歂ㄭ䫌㤅㭏奅⣸甅暮㥈˓䬅ˎ໛撢㷛ぺ⚣痻坪ᾷӬ噇⸒獹㻴睿ㆻ㟻䣶㟹㗛㧱竑吷㭺䗳䫡生⫻䲽ἓ䝽Ⱬű崐䱗㇒佼溸ൟ㯧櫹漏嚮ⳛ㷰܊痄簛濼Ỷᚯ㜦㛺⬒町㛊ዺ拻噏⇋ᑖ眊ಛ⪰漽皦೉セ庲缎㙢㿦ᓼ㻀䱁䑇䙺䔒ൿ〪㟺㭬矿㬌泰犤䷠柦歒䧯ៀ竇巻狟瞄滻㏹᜙疰澢晸滱䗥⟺䝜⚳䱀挦❾䋬囀瓻۶绦᠋⯪揸ឞᖔ桫㗽݀മ㿇痷㣁伎⒇ຶ᧥᜾␆Ķ㴟㔕⨛੔ᬁ妘煇秳㝣痧⦇䆽糰佇㺊㢆伌Ⓧ⭛筗্畡㤇ᕜ䧁盄指❜䇩疄梧㵚嵧䷷㺶ၟᚲ你爚᳕秎⹙匇ᡟ稟唤翛禲־瘣ⷆ㪱樜น│㛳槼䷯ㄷ獽岧䛂欜㑐勏㖂犆㣝ᨕ᛬羛婰姃瘤窷⭐⺡䱍⮆兓姛盹㖶敗ᗈ痬槆䐍䫞⾒捇僚ᜁⲺ戆曘⧾✴樦ⶽ䘒亲縧૟旘淴浶桔ܔ佔斫ῳ䇽⾯⨷˗䩻丠缆㕻ך囆拶⯽㗱䵾匷瑘㦼ⶕ㠃磟രΟ䱛䀂᪼澜粷滙◯⽭ⴛ㓑㺭䱤翷槸ම䱟⭖懗廍ᔝ⍇㳒ⷨ涊惶ᗶᗘ⹖瑶⧔巂习渆䫻渌溒穚秛ි渶搛䗿筣漙㵷۱׫㟦棷䷒ᖺ皰籷ⷝኽ撘⶛㛑廰澞䞚㍔䪨涳㪖傏ༀ修涇㻐旨从朳⭻৘ᵱ㹷⿺ⷈ澼愖楰ⶢမㅗ烜丆淽㰧䑵ᖬ濜懶࿒⏲ݞ獷㹺喯琻ⓚ忕䈂洊磊竓ⶺḺ绗䮿⏆溡琧佔庹ᜬ揗棕淛ⴖ繆緗眆౑䐡ºᶨ癁琋㹖瘐Ф時珘䕄▁椶㢒巆⼌硗礶斴斎时㯓⦾⾊捶撔㶻䷱紖₟䦩៹牶䈶換澉环懙ᬾ’澯㫿⦿洩檯⿛珿濔竖僵Ꮪ津竊៘揿ⷖ檦檝䛚ຏ㷯炔疪亱煣ㇶ䏊⽹慂皑ᖠᑹ㮇碒旷ᴱ縋࿜䏍㔙氶㇛揳嘺㴊㊟ڪṾ楯埚揻泗㶶孽巏堆捎Ò䯱ḙ硯罝䇌嵶爷㦜㸎䴡楗犚஥畂瓏⪟岸ṵ濏宍櫧᝾⢶耂㏄䵮拯୛᷊㓹棪㻞ம廭䦊毚ʰ滪斏ẛ嬔徱懇⎘䰑帩⅗ᗼς൑梪兰寒ᝥ福䒗௞笜磺㫺働巯Ⱋㄔ㷴崑㙌ኜ㮱㘡慯䑗䧘㙉枲㞕㗛庛㘯ᄝ磺屮殶得ᬹ浹瀏⶘ࠖ徹␾嶜旝伕瞿綕揷⼎秇凙⏁影攏᎐⮤㑑榾ᤒ稔湍爏俴䐘己Ⲏ⫝̸䯂洢济ᬑ尝常㭎䞗Ღ㵭洗֝Ⳬ嵜綾႙㗈ᳺ箾ྐ埇尮明Ͷ簑氭祿棈殧㭕汿㚑៴汙珎ǝ毙䀂⎮ẖ㟏ᵼ杓ᦗ㟄຋灏⤞㯂怋笮ᆚ⌇啍竏礚宭㔳潊⡖➱甍犿忖۪澩杏⼑ᯥ施湮ᘝ矐ᵾ礶⪙栈ᴧ緊∐䐇⼇显繝箯⺫甛羓⛥淭濶樗䏹㳙歟矓俳῍渿༙緮絃憓翺ᾯ㼋挏ⴒ渑緫㉏䜒࿳㲿栆䫗租坻息൙㾾滻㠽毿௝ᥗ旬征糝璟䃾敚ℇዚ伃᯺撟㰽緗Ṽἰ畃煅婞㴘㉌೚๋᪁沿㐝㼅懩杀泶偙䙎搚㼈䞡櫽笢杠烔Б忱罔㵋喠㺎堘爇⿆樭筣擿㠝䔕㟦澖紸෻岒إḈ㯟盕媽擯㬣⟒㿻㼮㰣甍䤡ⵙ爀⛏琫窟摏㸢ਗ⿼⽼哋瘧䤌㸛ᴉ⁻亜ً息ጝ䘕⯢䜪㸍甥哞┤䖍ʼ׆掛༢✓嗻䜫㲸ྒྷᾮ狺ԁ㾫䅴笠ᵀ栣㈫旾⃻綹灥壎毙縎涷Ḹ媉敷ඣ∗⁃繶ൻìÄ⊱⒁᤿ٵረ扰䲩穕ࣹ刺䢜⒱䘸ল璏歜䙒᎟䳃ဩ䚥⢽⍴ࣔ⛱䙦犰㨰ㆼ搾䌸泒⫩暧ⲫ堹ৌㅙ໦⎳昶㥄⑎᩼䖠演ȯൢ䭆嶞牐⥞ጥȅ៙䈄ߎ愯✌儔⿬朵㳯犰≁ܦ尲悛幩Ձ⭗ང】埴厗簢བྷ儦殥ྊ࢞目߼ᔰ祜㸕可徐Ȳ஀㳞ი怲⮺ↅ㢄ᇇཝ末珧ℏ䎐ய刢䌤㄁忙穆⣇橠掽䁰偐䝏䈥矋倡཈䜎埐ᇷᩜᏏ೼⤬䯵獟ϩৠⶎ៺䆀ѳ䄽穤ᗿⷜ㔖刲ඞ綱璇允༧刏Ѻᩈ姈ᢠ瞍夨獷ଢ଼ᶚ摅䣮伸㘹㡶懈㯧毐湃䘯䅴惃䍒ა㒱෻㐁㡾䇡޶戛㎝㕗䑛⽨΢犴㄁噦氏灥ᆡܜḇ⛜㲯䏶䣟䈥ର♁灥䀰γ憪ۜᶉɃ㞖俳Ⴔ≍୤⡂౧氺̶ᆾ〰Ὦ㟌ܬ䯱䬲⍮ྷ唱嬦ᰊ㿕⋜䞨ᕨ瀔ಪ㩓漷≹੗䶱⋦嗅呷绅䕅橯⢣糳牎䢱ᴥ౿١姪ℳ֢䈅窘႞㓃⻲俰ᾘ掣犌㥱䇻甂ᷛ䚃宀ᓏ♃嬭橍㾝␖౔㄁㳥ᧀⲁ维ٺ᭠䒣濐_䣋綈燌㼞ሙ愺瑣㈎䟒ᛘ权᜕翣夓戱獜◆兹䔊౼ⅺ稯托焝オ硂㣹∰࣋嚞㧧稁摵懑碎ᶨ廃Ы扁㬢≨୐⓱Ꭷ䈈Ⲃ㇥䚌ᗨ如㒪ɐᣋ报㇜⦱䬘Ἳ灳煭䒟撳ɽ復࡟罏捋ਜ㱁绦戸Იㆬ䓲ᔸ咅⨬䅖䎈ጐ䷨⼶៚ഌ岑仚ھኧଜ⌗楯゠㲓ౄ㌩傘㐀㿚橈ࠐዸ尃ᾨه梭峼๕䐩㫦咵䟗ǔ⚩ὤ纕౫ㅙ䒻≏਌⠡偤䀿粗঒ܮᅈ䱂景࿰┗㘅૨㈎稘匿ɿ尦݁ᖸ儢⩨慘椕ᐗ狐⏱㡅嬰⿑৽䚱–ㆲ䐗Ử㢢䶂䮔㐁㩆䊵⦪⥶碞ᘰ厲ᥬ䡏壉施瀢ⷾ幄䢈䢗䈞◂攤䓭婩㾭đፏᇜ嵱懊圷へ⦘ٹ棄眃䩭湗ᣒГৢ⤑ⴧᬵ㒗熠䟅ᢄ䏣䤕ぜⴿቘ੔⃉᥹હ瑯憖䐪擥⁍䆫届咳㓮䴂㷩人㲴ʗ䧆➍᪰䳃ᐓ䩝唄ί੬⵪拄揈䉦ㅘ䓁ႈ祄䚯湚፹勔䴚㼩嵇ⴶ垩ো␥浸箣⎭祛㾗䈵叺㫩῅油㱹⦾ㆅ⹸农ᝯㅜ୚剜䢔㼉桥′䚏幏⟠ဴ篳ᨯ埫哽᰷൴≞织উ咂榒✫提圃é湘ೝ揆䡜㰹⨧暳㊜ښ♙᫤乓䰯ⵂᣍ労༐ⴹ楺㎉䙡榤礨ዿᰌ㋨ᥟἷዎ䷊ₑ寇䦾ᒅ᧮䕝ẋಂ厯⡁⤀厀䦜㢉瓥≉ઊ泹䙭Ẅ桒愐ᇼ森制䶲⹹ᙇ疼嗜姷穋ᕬ嗓晭浝ⴟ㍅伙嬹杇強䚉楽䑶ᐼ煒㇓绬䳠Ꮽ䳺㉙文䂺穰䨗㢩‌紂ᠭݪ⒭≞獅庆祅禶᩠夳┫ᕔ煃⋭筌炭㎲䱂⚜旇厴乵ㄪ晕ዯᠳ呮揪擘狑䨨⦩嶇箸⚜ᥡ䛔昨烂硔䧷Შ獍䱎㨉䧥庼ቧ⦰昤⸔曓⦨ⅇ⣄ᐙ䪪㔩㛙㶲ᙸᦽ朁ᕜ䨓䍩翸᳘㈭䬮㬑⒄ி抓ึ⒜ᆬ吒㷬❈䲧ᎁ䥺␙䯅厲ಊ禔窪ᡣԲ籮㉜ݺ㐝煎⚞Ї暱⺞℮愄䑰本┪㑏䊒䈤㇉ુ懹फ⢘䘭֞Ѣ亭穆羭傣ᰴⅱ䧰㔻١凈攃ኔ乲⁄䙅ౙ梑䍬㒸㧤䬸昻⢣䘫ތ䮃㋢ᝀ稭挷⁜〺⮹䄇䴋暆煭敿ᐬ剤⃫彇沾崆䪆⁙㬅ᚸ⿙榫斱ኛল寭罓༸珸爡⧹዆箱䪿凴礽᧏㮫䛪煔沭牧䵕夥㽄涷庉㦸ᔸ刴琓媨㝃⊳痦䳿崩咅ऻ忖य昸厰粓̑䍀䴓ୀ⨼┾瀄犽⚍拊敥毠䝔᥊㻦㴛ጇ仩⏥ޛ∴ᑱ勞ᑕᢢ即瞮孕̔䌃๤㚑兇ほ櫟ⰼ柝捄䦪㳨䕒紗㏂䴖㙉澄㒸䪓煣⚵ᵨ垪䭊ཛྷᴟ੾఩ㅅᙚⲸ⪗㥮ᛖጂ湒⼅❗碨ୣ䪡ⴅ㝆恱ѯ্ᚯṘ伒ၯ卟㲯勐Ⲗㆅ忇便穻妘撛᫼渓淯彀抨㉅䨚㩹瀴޺Ž椻⓯⭸咓祬㹏㋧୞⤡⋥掴ᕆ濔ՙᑼ妼凵姮㓀㽜猁ⷜ㝉ヘ㩻庚Փ䖷ᢜ罪Ӓ⹑⊵扴ⴹ㦞甴⾹冄旷朰᷒屲㌔塌䤝力䢥⳥㪵嚾妝攡ᕱὸ䴳䣌ὂ勏⍥〘〞㶇徻䕪啋敔忋୪Ռᗴӧ䩉⺙ⷉ垶ᦳ䡤╢執ᛪ俪ፋ糊㊠⪆⯱⺅ŷ癹禐喉╢庪栓摩櫔䫂䰎囏崹夅敽ẗ凙ᖠ孲盓皫㫆˭⯷仵㫥硷㞰㖑㥏ᚤ園硫嵩⩊ↆદ⪯䄅紦䚻ও㨑៌揪泪४㫅લ抮⹹㜁䕷椼Ṥ喻ᕪ崼剋Jےዣ䯅䬭㿱啶徳粍凾ᓽᗊ克ᯭ櫗櫉ᕚⱤ㯅ദᔲ嚹喙呺幒䝊㛊狆ᓲ樽⽍⿹盷䵺ㅴ㕘嘖弻ⱊ㥑罋㋗䐝⭶⇥淴๶䖈㕕ᘎ坺澂ན繆狐挎久㤕䊴ᅲ傐╴唔卪嘪᧍㍋᫞友乱㛙⦆ᝰⶒ智ᘫᏂ烒䃏棓ὰ⪬⾵♞岷枿嶐䅐嚮官廊祩狞拼㱰渭∕౶恊㥠痋᠖剬䧓䏋ੇ۠㖌⺐劕壧✷絸◆咜啺纊㾖嫅溟䬀殎㥅ᧆ剼䎚☀善徚䒋䝬ň竛䰳⪃㉊䉕䩲囊ൺ敱巺稝⒎啉窭⩥௩㸕祔絵絭ᦴ哆冢媋⛌ǜὊ猹⺲≭ۙ纺癿එૺ塆恋䊈睄଑㎨植㗵ᖷ⭶奷稑圁幚嶫ⷌیમ檏⭵⼕Õ㭱䎕楏埵ቚ䛪絕Ớᢶᮍ䰪⅑猅㣰≯෋筎忦宺⢵棁ۧ⫗⪫➕㙆ⅰ庍瘄早僻ʺᦋ竇㊠ୂ渓㠥⪴㎹卣◺㙼凤愋䦉李ᬌ剺溍⡅Ⳕ䉱㍩啪䝹妙ゕ㚉岦岱䩀沓㰅杗ૺ玊痳៎其朊巬囀囩ᰂ滔ㄕٗ紸卷Ľ㙾嵶瘊㶌ང伴狑⫙㻍壔䕼᭬㘔竅壺穻ᎎ绚㛿檇⢖㴱㽖⃻掖淐ࠩ噶簻Ẏˉڿᯤ漧㞕ⵗ⓲⿂᥁㙱᳴仲ᆋ巋嚧婣⤛㎎令⮎畣⵲㔵⑚沋㾎竛༖䩰⭓⣵哵曷ᵢ洡࠴ợㅣ屓ᑜ办්□নᤱ硳س⓴ᝠ䩰伫ࠤɩ䊻敚ੱᶥᆳ稹ឝ؅ᇫ剐墪ФⲢㄓೆ଱ⷤष昰凊璲ᛨ嫐粫欯ǒ㬨㪪汍☭ᜇ峿㕡渜啵偮䯋➍囝ໃፑ漻㑍ፗ੾㶉╩☳偖珺❍㷒䛠寈櫮㒹䉷棶䭽熃敆坬獛㎍仔禜寁䣻㩅癵淹斖䗐甩嵏㪝ތ㽊笗㭱瀋⯽ㅷ˻瞝ᵩ瓖半宋瞍⋑眈⩮䶛⢍ൕ櫸榞䶗ᗳ咢䁛⚌᫜垃⯳楲嶽ɺٺ·᥶的嶾旊宋柅㪢竇杋㸽䑖㒴䞙┮㛵娖瞛ඌ巆當嬟乳㡝圕ৰ㵼ⶾ琿叺庺毩緞ở嬳濵ㆽሕᄲݼ纹瞓᫪匋䰉ᗗ㛛Ⱆ棿㋍⏗䯽捧嵕⛿喴瀳ῌ⛑庩玅⦏⫕ᣕ⿱澉ᵽ畧兴䲛㒉叉纡竺⢏⪍⚖䟲枘絚㥐搦堙ᜋⷚ溥笟溣㽝塖௱玑㷆䘾ᙆ会⤋濎缒㮩榠戉᬴俾୳㶽㝃巶昚墏₟⓾櫄Ḁ穕㼕彴㽣昘㜯岺檛哈燉⤏筴⭬⧭ひ㌴惣嵌൛刡榚楊炆嚬犛洯⌍ԕ䥵㯔喨བྷ圎䨦済竄ᄅ⪌ỏ␱嵗⹽箜ճ毸㘶猺␸翞泙絇樽剩㭖囻徏絰㖚橶嬚焋ゅጏᯌ೐憕䬖岾筺ϒ㝈㥊乛揭泅我٣樐緑៖䧹ར⸛瑣℞恧劐⟏ܒ⫿潰璣㔖䇼䲗̩๣怞任Ⰸ䙵ሃ䉤棨紝ࠬ牗烾⎒నㆌ䓻䔺㢔凑ےᣟ㛣氕⁕䄗䍴璭圾䈪о᛺皩米洈獣䭗曲晫湀㛤㘦洧琋೑ᆶ嶸ᥨ棝冭㳸䞆⏊㟤㔖扻ᔼ壋և筺Ა愣斯燾⣺掟න哑൧ᕨ碚Ἔ⮃毃㾃ⲕ⻼ᄈ␏睮儱䰲愊墍⊦ڲᰠ燽怭剖ᣧ挳ಽ啑癋欼Ῐሟ㫺瀞⁕の噖焄䍚杨㶡䢓礻⏇ㆠ䘬汈潾䖯婒㤘⍡♤㦑拻䮊⣖㻛䝉ఈ盽䘬埼礐描ඁᩩ圛Ἳ㝷冿䠊ᯈ惃ᚬ䉔卾ᵤ㞢㋩畆┉䢜狎⚏梈渥㹯畗ⓤ疁ຂ㩉癆㴽抏⇭娬ᠦ㻽拷埲┛搊侲㖾伧岺沆䨇稼ᨗ䁝盖ᥜ㔓ጤ⛀㝁宪嘍忔ᦢ⪱ᨨ打ͮځ棨叙㛲唱纼䮉傛熯⚓櫕⨽ც॒ㄑᎏృ堹䋫ጹښ槽✆΅⡣∗⍐擥疑䶜㴶箦ᔎ⚗ᇬ᫹ᾰ矝䚭浘Ԗ㏧ව庆姧ⴈ柇਌䘾 慳-ٚᲿ厕亏归惋䮾墜ᬈڝ涠憃ږᅺჳ᎝䱨㚉儇匹ຒ᫔朱ᯠ礳㬖߸ᔑ̸䷑娞崃ֿ㖳伜૘㎲ួર⨶ⅰ巏㡔䙎䭨㑈౗⌻撸⢯幽ư稱慿ⅺᣋ塐戡ࡸ毈掍㮤ⷷ㑥圲昵奄䗦矸擐厬⬭㣤姍⛫᱿⯳德坔唆獃໊〹漇今㚀科曭ᮌ撵䙕兘㓥珝亊㶙摇䧯߆৹㊾潵㿣䔭䶿攟渏丣唉堆墻瓇↶⬑Ი煞挬幚愖珀භ岡䕇䶼沕娃朤ᵜ梣ɕ൒厈䬵໿宙啇扼ෆ䚿੓Ẉ歓ݬ⢋䴓吙䰡幉䃪㑿㪌紒暷歼炃晍䊊ㄟ吕䲑㲖炇屻ᷖ㴐昮ᩈ洓孏ӟ㌇昰䵙㘁仇枍粇䨙᜜⪼柫瑭糖勫区ⵎㅾ䬇犸ኃ㦸型ᮂ繋૷䁚㌒⭉䶦㟉瞷瀿ẙ憵䛏Გ矋杍䧳ᤈ环伀㤞䰆➾ᧀ㖵᝟ᯖ⛋猆罕䵣ᕋ㛼㩹塷瑹䉻槃ޝᶂ繉ផ䁒㋲⯺䴑㬅幪䶍䧣娅ᛯ⦬染᳎悊ᬎ吃⻴㑵絧榾㺓ᨔ嚻⢚獍啌囐ଘ►⿍僵䊲̾䏙ህ☬宊枓໏仓羅毁䱹ヺ翶ထ妑瘎暣沌慓ǯ৾ᬆϚ佭㈅濶幼掔ᕡᚓḴ翫庵囔ૡᙑඍ㵉价慩榉Ⓝ噵ᥚ泱㏎展權᭍䶝㟵啖䂺䚞䧓簑妌ㅓ凬㻛ӥᴡ㔝㭕忶⢾ΐ妡ኟ⮼維玭松۽ΰ湗ᴭ喇䵻勾෾㙘ỿ⒋竏㫞㋨宜Ⲟ嶅氛ͽʄ◼坭Ớ濍㮎務❭受ᕈ㭩拶樻厚嗰㛌檆梖殮姜ᦛᭃ⛎㓵瑶曽䖐易ݘỖ殫↏ݛ挅䰓ป吽垆勻溏ᗑ嘪嫚畓歯ᗔ棤Ƃ潮㫴槦㫸⺊㍚噓寂缳➭瓗ܒ㬨洹ㆁ窗˺፛ㇾ嘽婓㻝枍㋔ᬅ献⼷㼕榖棹஌上㩵峆浻䎬槓᳷◁汓べ䒖䖼䪉䫙箅Ỳ繛眏㧞㛿ᖜ漹き䗶ϼᖇ渁瞺毮椃ኵ怄⻧尙⾵ᱵ潶䫺㺉㸊癷壪笻₏ᛓ䭶簏᝗㿽滶淽榔緎癍嬶⍳瞌₞䎁獣洇㻹受⨸ណ旀束疶牕抌ᗜ❢篛ນ㠝氇л྘᷹晔ᢎ粣渋囔ໆř嘭ዽ搯᳻䓟ࢲ檑孍㔋䰌䵔䈎ᖿ濃㹊䶖ᕺং㷗㝾庾摻福ⓞ潹㮞滞僅緇秼殈།㟟᷊淳緭࿘櫩箼ᶎ㷽檖固侕䐄ྜྷ帱盝秎䟙䈄寸Ὣ㮣慗礸ᄎ⏘♙ẝ㞳缗翐ᔆ⭴᲏㈭栯槉澏秼૸〢炥椸䡰ᝰ䙶厁㕢琶ጋ僓֨簰峠⤫唸僔垚୩Ἀ汹缫ᬈⲨኜᙌ㉂烽嬹䣘塬䖴ⷨ崈ʫ函曆淽ແ岪昻櫯瓛ș箶汀畃妯ɝ徚勔埜㩲矧ⰿ㋓䇣८ᵆ㭝烖㻾羆㗊盁ཡ爛㘍毗䴀➼㞠綝嬯䟾䄀搃坚㾡粇ⵌ濑㈝守‑㜙䣮癛ഁ掩佹ῡ窇澌ڛ眅㮳䵳㤹夜䭺喀ᐟ檢㳀明樔湖服௻Ḉ篓娲屚皇䎫瞛嵑恧㻵Җ㧦᭣᳟它樛癝㾀丛亄涱玳㤭暞✏箫ᱼ绍恖橞΄Ͽ乖㻱燇圏墔⵾杜氼穆䦯࡚洜揙眏彙燻׍Ῐཫ箼ⶂ玙揮瞻᪘䏯ร怊椃喿槕◥搟Ṿ⧕哆ㇹ̃䶽仙岅洛጖碛׻ᝈ沼犵珯矻嶌㫑ຎ涬昋壙忒⻧簝ἕ娝毮幟ᄅ⇖䙟Ἑ犷ⴭ痙娞埀彔炽䞖ⱺ㌛⮸⻳宥綷㺾井昒៮彄ᇍ穎㝜挆ⷩ伅夵旫猎㙘瘄堏ỷ㗍䴯ᩜ㎁⯾呹幵懇庼嶰拫䷍ẻ㗟㜮ᯉ欔ᯝ⾔ᮤ焷⣼䒒䘘宿ᴃ㡽惎䧞挗棴滾濜晭ɾ័姷䧙氩㜻澶⇹紓毥暉㭍罣緎ᣕૠ㝍⻶紎䢏ⳙ甞ం㴧峑毵ᑼ㺖柈朲Ṻ獠涳䧘㴖毨澾㼵瓋㇗ⲙ㨀ࠄ张烬崮✀ㄜ案癫㦁恧狿យⷩ宩泶甫嶎寞甊毽漫叕晫汔咗旳殘湆礃徎ᮕ挖⇉噋娞沗અᚙ᷹ឮ䷞癞睧䟭֍⯐⹕㢥烧㠼妙ϥ眰滻㩋柗炚䬍㸇眻਍甯慼澙旽睝⺆糃嬾叜喆㮯⾕岁娎६䋓函᠊岐絧绯䇚甈珦ὓ婖⤓棽ᾚ◵树嶾竇䊒埙挀㯯垆㻣纇㞿宓业䞙忉㞶矎䷘刏氝༴稭綣䎾溜㨓㝈᰾疂䲎㹙㼏⟷㟯㥜㌗㑟㤰ᷩᰓ氩玧斿纚排䏀࿽㾝硉⿿竄懬絊徱眽放ઙ彃吅Ṝ祣燯ࣾඟ㘀树㻂笋礗䆘ᨁ⭃‛㸃暇繝㏕筣矔畹皋笖双澎⯏⸷䀝榗矩ē◞⿍⻱繑枾檘ᬇ嗿ḡử每๞➹欏㝜㽴㜜旇磙䘂柇⿔絾摯㠧⢟⼞㟻渶砽䀆祆珈؂ଙ洢災㪱犚᝸䘩ᷔ䭢璭㥜恉䋯硚ဉ͇↱㊖᥌ବᜬ᭒Ů䉋⤹䁢ᛌㅂ棽妧䣓ᆈ➥ٽ灢佚㞙Ɣ䌛彽✛犥⡏樸䨛濠纂䘂㆙㾛ビᏮவ槩罤嘪䈛䋱➊↸扳瑟ᕛ沢吉଼ㄠ᧦嚓䇬戓ᗷၪ䬘䨹➣樼ᢋ傲捥⢤ሳ㌡╎㤓⮮䞸㚀ሠ\"䚊!ᐲȆŀᠡᚣ播6秓àጌ✒䥭╎儈ࢗޚẁ➂嘤ួኝ㤅秏狞䗙氊䝡㻽奃吿⮙㈝䦶湺磳照ᓗ灒研埙弽瞇测竹㨠⿡Ёᘷ瑿秣䘞焄忄ძ縀糟祃樹⿕㹕穝᭿嶟瘗呁弲̻纴᧟Ⓚ尃K㻉⇗滏䐌朔秳忦彭洛承坟樊㟣ῢ穵⧏ܝ愒䈀侅ⱍ笏甎䞛ⴏ埩ợ瓜䀠䊓⦙硞穟朵⃧࿩ᤎに瑂ᓞ摇縭ᾱ㠵糯楿᨟嘙埾㾹䀷瑿䦟✟憢忊繲●炎畟ិ愞⍭緿恧溾∿㠘埐延粲拳䠝㜚毩⬩曛㳌孌灛歭咟Ⳏ㧼䷸ܒ╠忳媰彽焑緫ɇ眔ⲿ婿᜞役樚ᘗ瀂㔰翎㼽㹇籣※牗消ӿ⾰䰝䐢⸓㨭⿧桍彈㌖絪竭牥曻勏㈎攤巘㆒爇㧻翆ᔬڤ᳍ᢆ疫氠⊗ஞ㑼␛粗ਈ滢䆴佾吠Ę㊙⏃䀶䕹㾸彯炋綨⃇烠ᒫଠ弞夢砥㘐့埨䂁㼲Űèַ狜ॠ㋟㔡ᰜଓ䴥漭吺㡓ࡰ䃲䁼Ӑ٥छॠ箦ᔢਙ吪⠎忳ₜ⠴Ń䢀ƮҼೖ࿠矂晉ᠤ砐栌埯⁮㼣ș綬ֿ畀᩿䊠唡殝㐥笃毂៷栫䃗ľ΄箙灱杗凱⢮戝ܐ᎒瀵翻濙卹ᚳⰿ᮹瑅殧僭Ж堝ƛ䐩瘋ᷢ⟔ÒṄ㣜ޚሐᲠ㉀䤄㐣ᰙȩ䐴撷㿜ℝǧ粬۾䙀᱿䵀䘞玜嘧】堇い#䃬*ݪސᲂ徿Ꭱᤜֳح』灃ₚé䄩僱⪤ཚİ㜀箦梣娦戮怰䡈翁䃳细Ϭ҄໐ᖰ㩐ᛡ䳠礥瘭㠰㡈傍ᜲ䆜㴻箒焾橀㫏ܡ檣ॻ㤓吲燯ஶཡś㳓㤾盓慫䕏ᣆ㏜䏒搭倉䯴宫穡䅃䧮ܤ້乐㕟ᓡ䈠㌥ᘖሷᡋ灪₿䈉˶ڄীᠨ⣑㶡⥁㬧ᰫȸ㡂劥ᄊ䱴䍦Ӳࠨᶐ㷰㕁硩眧䈨尵ࡔ㹝ᄈ¬䎹لྸḐ㦀妡๣昛嘩堹塗䢈䔰↢䌪Լࡖ擧䈟⍡ᥕ倛Ḷഉ桊偧缺䇙堺篁煓濠䀟㿞ȝ࿘䀨琺濨䟒⼲ṿ琼砷Դᬿ儠䬞奢ֲ椪样៭炎䃼ĺ䍹ٌॐ᷈㠀杁羣岥栫爸灔ࡹ傱ⅇ̷础ष椸≰籄ᣢ㜥଩ᚯᑂ琴ヰ䉊䎩⇤઄ᢸ㐀牡ᓣ⤤甭ⰷ呋䢍䃃⇠䉏䈆༤Ẉ㼃◁ৌ䏘ㇲ樋瑞࢐ጷ㜎紈ܮ೉◿䫃သ眽ᮘㄮ㈈V槐䄜ỳ䉅堦ଳ澨⠓の⳴删ᐮ㥦ౌ灤ヵůͰժࢸፈ⇐捁⤠ⲥ嬨㊪䱜翙¬愻ϒ֌৸ᔀ␠㻡慢疐⼪々㱗恭烑䆗䌉ѡ້䍸㈀喁痝尛☪㘼籉ᢋ烅䄿䉌տ灔ᐘ⿐绀ǣ⚥ܫ⧊㹡澠ôຳ䉤ԉ炔ṃ囏ޞ竜䮦屷㨺燱ⷓ⃱溑㴖砠研ᗰ㖭ཡ⤣寲␖禨៤婘傸ህ䋀䛦൭䏀㥿⨱団Ч嬯㈵汒息ャ↘⒓Ъࠢᑈ∰稁䋣瀧ҫĲᡔ⒔ㄑᆵ䎔䚙䎢ᣈ⒒௡㣣䡧〩䤿䁝қ炵䆿䏛چฌ᫄㣰䄱ൃ禦提⌃珹䁵䝉愴᳤ٚෂ᨟䗰䌱⡭磪澒㰏㷨ჶǘ䎨禰㕫沘⇸մ㨜㊸䂮ᘴ䁂撄僋䈗䎅穩ྫྷᵄ◐綱㥂澤㬯☲牛硯ᄗᆟ䌧ԡࣄ▴⽨䦁毢ࡦ繠嘰籐摴ಓᆕ䎵⩞ॢᩴ⥀祱ూ乥ク樰ћᡧ䤜䆺∷׿矏瀏䳀繪愝沛禔爌䑛䂊჆ለ䊺ֱ༔ᇷ勏ގᏽ⿚̮┼ె岆冾つ䟕ଥ৴ト礜⥂䬚ݡ㸲ᩑ撇ㄇᅪ⍼䓉ഊ⛄䀐怱ⵃ撤璮⠿剗ᑸ䤜凰⎎䗂䘊ᙸ㻀䃱孂䍦㔫㈶䱗⡷梺关␛ӭ༒᫋冠澞礽㚦┴⸆婙㟒᭭刏洰䠎皫榨◀笱䃃箚ख焽䭰硿┦ื㱘㈡〸┳勁㠶嘩煙爕㸄߼剘᱆੓籸⦔ᙱဗ䊿㙮ʝ敂䖯攇⟤挣ἱ૳Э槬ᝉ术䖿㾨檽朋ᴡ琊⑏篌Āㇾ͡䘕्ྔ⤨䍁⛣娚撨ⰱ⩁⒇椌ᆳ⎏私嗦ᣔ㿨戎䏃厹ᜒ₅㻥࢙ᢵ懞粂䛑ु慭䲧ܱ瀚䔐䀻毪嘰懧ϴ橾ඊḤ⨸瓀玃烥砖嬶⩖沈梯刃⎴䜁ດᆈ㼟ᤁ洌ᑤ眪԰䑔篈⣂爔⊘ޱ唏∈㶐媎ĝ⎈ຯܰ䯸ᒁ漩Ǭ戫㣨ࡅ䩌⍈瀱⎂䌤䶭䌵̽᲋悻ᆛ簯私சᥴ㔸揑ⳣ仦瀵示⡝汿伮煵㲇ӵ玼ዜ⡨珮౜殦皪稴ၞᑶ磃刌ʲ砾ਬᬉ忀抡ሃᒥ䞮甲䌲㲕䣫ㇸ·䓻૴ᦤ　穑縂⿩瞓示淠ᒅचㆱ抈䘏ூᣘ㻘瑆ො耛ᮭ᜶毮ᑰ佁繁粌禧畺檗忘允㏢䃦Ꭽļ乀撊㣗煥⏇䛬ாᎼ㸈啱㒂㡦檭紽塟䢟棹儥䈨➅ൌጜ⳸熱⻃⧤憬炸䉃ᱥԏ燨掟䖞ுᆬ㼨噑≂㹥o⼲Ń汥磏㇤抝䠐猗瀌㞠瀞正ṋΨ䬊䅅㑸Ď幜⍄Ҟ燋似ぴᗱ徰㝦䲨甽慁璖繇儿ϓ䔟଺᠜㱤乡䘳㦦ࢬ㔹灑籸儇煄ᎌ⚻୒ᘰ㛐礑绂古㾭栺穊䉢磥ᅫ拼䑐䳦ჴ〸碎㘃傥簖㰀䩈䱲༡⸻⎊߈䢎០㦨儮淜㓧㜩ጎŚ䒘¾燗批䛅པ౨⼤懑㘲ⵤ犪ҳㅂ౤䣧凥⎻ݤ云ូ㗤发忢䱇ቨ⸱ㅌਵ䔕Ļ絁䝸䬥ߢ㕘喱㈳ᅇ戬⌼䱎汪ᣘ䤳⎷䔢ಱᩒ㢨怩ᡜ牅ඕ䈾桕ড䔏ㆅฃᧈ䧕慬㘯㲮ᇼ⇥গ༁⹅殮磟໽ά⚱琇溂㟤碁∲惥ಬ璹ᡂኊ僆戊䎤⟩ࣹᄌ⮄䉩䢄罥癮༲楚璟䓹䦈凳䠐丙དྷ㔴尩ஃ⃇席Ⲱ牖ኔᒢ爔ጁ❭ࡥᎬⵄ匡礳ᯥ榭䜀晄ᑴӐ冽綀╥ཀྵᾒ㓄嬱犲㳘沒圲㩆籹棃憤䐔犾ਾᓴ㠄劑㚲慅㡪ʰ籄ઃ・ᆝቤⓘ䬱ᑒ⣰統⼲⥆⺨䪸⅊⩦ᓛ冡Ꮕ✤䢘ဪ㻐糉⟢䫆Ⅽࢽ⩍扮撳ⅾ⏄♲䶱ᙷ䍄䅑▅࢚燕撲寯汭撠熗ዼ㡚獞ែ㏸坾᥼㇦稫䜱㩝牘擔⢳ፎݬ䬉ᾂ⟄嶱懂ㅇ涯朽穐屣ҭ⤮叜␬৵Ợⷈ癉瑳㱄䉯䄽䕑㊗┒৯⍍⟌仕᭢⵴箱⒳᫅暩㬵╏ౠ㒪幻拸Ӌᙱᦒ⿛㗩ᨌ㸘㜪羉救犋⃥ᛴ氬▦丂ኂ㰂᩾瓃竧㹪䠀ⵕ剧Ҡ䧒匌┒⊚ጔ㊤罩ᨳ煄纫ኳ䵀౸擵槨吞⟔䡕᧚⬔瑑㋳⛇䉯㼷䕏㿎璨⦕創⓺䲍ᢲ㞄䮉網咊έ㪲㥄毈¦⦰ቍ㠠䵮ᡙ守显ᐂ嚧䝒渾㹎䩤㣊䦦ኹ䛴俓攺㑐稉䬲⣅♬зᕉ穢咷椤吇䟆䰹᷒㵴䣩忳ࣄྩ憹㵈橧⒤楆⌎߾䷝Ꭺつ珱ቒ槅Ⅸ暿繎檇䣳榟勃橳৅ὗ䜰癩佳歧㵫ጻ畃⊊炤৐㊰⚎ဖ氺㯔扱参崸ऩ悽紭䱵潮㇗㱑磤熱݌⨏ᵢ⠰ˤフ棪ᙉ䋜䄔亄絅䗁㐧榆㽤ⶹ᱌挩烒⬰⋥ⲑ୭ㆌ絭残༇扨⠷ᙾ糲䣅棫檱嵉䙡೅䧯勓禑俽ᣜ☴刉劂庚䢫㬺፜傞䓰ᨆ嶾塡以ᔦ㢔尹ㅼ㩇嬒ࠂ൒傗㢯䧝扃禸䥽ᘶ⊄渹磳碅㝭層穋ᲊ㒤妻ቩ⟮ਲ਼ 媴燩猂ᕇ楨䂳䭙ߍ㢸ॻ〉敉䴽ᵬ⮴戹〳䎄僩亹祋⚄罾咣抷⟯監ჶ㺬绉㑳ۇ䵪㘵繉抒咡䧊剈枭侺ᔨㇿ‹䇒㳅乮斳灩桾┐凌剈楗౳᤾很她䔳⇆䐓ဋ๟䒍ⳡᇇΕ⟎乍႖ガ捁插ᶆ仨Ẵ䭋᪔䳴姎扻䕍ේ泿勘審欂䳆⻬ᵉ᭖犔⢬䧑∰曉䩣᧼⾴缁椃㏄劮઺呾⁸咿ਕ㎃♕䷜᎚⎬掩墒囄㽨㚱㭛᩵೼楺參➍亇ᯖ㉌獹㙒壅兴嚴䵚婧᳄ㅼ狮暞万ᙪ㧔䃙図⯧ᵩ嶿䙈٦᳷䦛䏿磷ছዪ㼼忉⎲䇥皪ڸΎᙨ泴ᥓ㘇᧮仰⦦⅘洹᷒ᆄ⇫㎸㭝炍㓼爐珚柘䥝ዢ⚬桙䋲⧧巪䖰絚墋ದᦒ㏹枛仁ᢶ⿼缹⤲秆Å►䝃㱸䳌䤵㍦斚䥫ᬖ⓼岹ᅒ缘宮綷᫬乴瓧姫㏊春㗇ᖺ凄䍙僒⼄䗫㮷䍚⡫Ⳉ搮ᐂ旣䡯ᦺ㒴嚢硳咇䕪㎽ᐮ᪋ᴐ礲狃昍侃ᨎ⅐岙≳㲆浫愿㕐♬䓣䥎叕旽䮤ᕤ⮨捉灓偄ᕰី⥓⊘焚䨶狑ڳ䡻Ღ➜敹⌳嘅䇖γൄ㹫᳨ᄾ狁斢䬏჎㟼澙⧂ȇㆬ㎴潉纈峐稂珃旾䥕ᛦ㩼眉ẳ惄们羳潏䙲粡ᦡ犽●個ጨ㎜槩䲓笆短斿彏๡Ⓖ⥥班撮䵏ᫍ䭜稩㱣梇にⶰ▴⪆泬凢猠ᓗ䪋᛾㜴儹楂琅䣯ᶻ՟幧䔕ᅋ犧搠ⴿጞ㲜栥楡ጇḮ⨳ὃ䅾甎祽㏟柘䵷၁㭏㮉瓒΄堭綽佉皁峄㨙爨ᗒ䫷᧺Ⅷ⤥昍斄⡊┹华粒環㧉掤ᘅര嵁⛔沥㠫爴။唿杙Ↄ㴀禋劫⛗䡊ᅞ㰢墥䠫ⶇ፬灳捜䙯ˆ㋙ʰᘟ么ᚾ㪌婙䧲㷆燲∻僘溞䋳䩱㳬竭伽᭬㌜祙ⲓ糅⧩ⶴᕛ⚊入槡㋩ݔ䨰崞㻢䠥䜫⿆恏㺸均亄⊻ȣ狵曐䧈吡⿢䳩ᙓĵ⟮ѱ潙ᩧ紆䕿狼ឞ乿Ს╢曙㉃ऴᄕⴳ䥊♾㴔䗒㊯摔य़ᨫȄ溩⮒昴嚗綹Bᩰ᳇㥟Ꭷ旸⼦ᄁ⸜䉑カ痆ཬ⎻惗纃唟秾੏❐⬿ሡ⪜䒥╣旀㣬㑹杌㆜˥祭功⚔⵿ᚓႼ䜙ഫ昇቉ᒃ䝈湽㣣禤஠✷亻ኁⱘ瑅畒ˆⱋ咻⽋ሳ⡐仨籙䒁㌆ᘥ仄⮹㺃暆ᨱ䬸䀾⁭䳁棄線࡙䳱䔆⪿㥨䚳狧峯同堹Ⲟ崿ᨌ糄Ⱉ䴇敥䙄ố䪪ۧ㕫ᱻ⣂熝⋋䖹捦ᔛ䰤嘚ⵂ䤁ጃ⚛呍²祓䑷㢼秫஝䓩䨽ၮ㶜冥涫▅䯯摽幛ŭ糔ᦢ勔㯿໲᥉⟂䬥缪ᲇ嫯䮰ӕ慰ጘ▕緎撖䣇✊┕㧩㻳䍹䎑窰㓔溛ᔃ▃劖ᔚཔ匩㥝ㅥ㰓懺煏ᨡ孌⦕䋧稇ଡ♼⦫ỡ✠䷥溒眵篫橼䝕ⅱⳚ䈞䰎壻䣙᰹㇗㹩㖪䢵䷪Ꮂ⭅ʎ拭؆੔査䬙ᗖ⇲寥ᄪ㊴獎䎿ᓞṧ勅╋ੵᑍ཯ᆶ㦈礥䖫ኄ䦮ᙷ僞奡䋿╅ኒᝦ⾎ᆩ「䘩䜶㾗咲>亝ˀ秖ૅᖆ「啺㦄十糪ⴶ୉羱烚ㅷ䊳斮䯾ᛐ⬰嘑㋨咥奪䉅ᩈ⩲᳙⺏˅ԯ䭳擃䰽晼⨲秅䰃㷅ᙏ乺兔ᥬ䞈᧧控㭖⥇᫹㳜搵⌄墶㭏ᴷ㓟ʗ⋾斕୿ᙘ⮷ᛒ㠒煉ԫ䍆㱭ɸჅ熘ⴐ㧝੐ڜⲿგ㐒䄅び垷䙌穲坄ই䌀ᗅ䨲ᒇ䳫ፙげ琵ᔲ坅惉箆䑆ٲ૕旆䫨ᗉ䫼奡⛲徑ᨪ䒥˯唎ᓈ⹯㋚ᕮ䬉Ա⨼彞≂特⢪簷ᡭ䑰繋▏䊽ᔬ⭫␬⺂向⽪笵䕫羷ೌŶ㋗县૕☈௠嚊⫟᷉㭢居敪ᎄ㉈䟁筚▉礓秈⩀嚂⡬啡Ⱗ৥㫒硷㓉㹼瓁斓䌗▄⩆᜾俜圅㜪䴵垒䥵筍㹸拖敥㒶ᔷ䮂朔䭪婥↜椅ᝋ屵Ï㥻ᣄ㪜持ắ㏋ᙯ㗌壙ⱒ憙摫䐴䯬害ೇ敡⋫◵ዊ曥Ⱉ晱┐卩५ॶⳎ╻勋祳䋗槵⬬埼⹒夑╜緅始∇棎ㆾ烽禕♁䔣ࢗ♙Ⱌ囱⸊㑥攓̄䭊㕶ⳓ⟗䫁姞⩉搻䠪噙⡊包矓䕄Яն⥞㙰檫▽巏䓥⩲卶㹊䶥汳ᦴ➬䎺拑⩵⬁改⭘呜⻪唑㈒䑕只僵姮ᕰ呂Ź⪹㦷䩳◚⥺巡⣪筥牳Є晍⁲峉羮岷绛䌡嗗燰圕ℜ灵⊲㭥䋏畱ૐ㖃欁嘔歉擴䤦卾㊊婱㕋㿛卌べە粔ᬒ嗙䬞ᘳ⾦卵㧪楕෋坷ᷫ敼潀啡ଇ╸止☬ⷦ唡㫔法ቋ狶囊ᙺ⛕敪᫾ᗗ⭠垶⧆垈›燱㞜簇ᥨ≲曘纑ⳓ租⩏栝⽢唒䏒洮⻪ఴⳉ浵㋘ં櫣㖤勘ᕋ佚徭ς伵ⷊ櫵ᡈ歽ᓈ啭䬌㕡କ咤⡖必㉚步ኊ᝵䧊共⛜।㋟◖欩䖈⾊刏䆯⫥滋欵ࡊ㙳ዅ奷ᬛ奸ங噓ௗ‍㖌幢ຕङ㧱␍㯷䌡䴈伄ᗹᚹ伷ↆ㖲䵅獰䱊伫妸擗僓ጎ૊田˯⮓ᡂ䏬睅⽓㲵䪕㐁噟䥹嵠姳⭔垍⹁ᰡオ拵坪䛴೎፶嫖թ⼯ᗁ⩇ѝ⦎城ⷚ严㇒康ᧈ絲ો疇僛嗍挖᧩⭢崵㾺癅౒㡷⩈❱ᛆ⪖㌉㖬䍏呧⼨厝㓺墵簊囵㉏⩰兓㥥㫀攽⪗㨮侢啖⌦彵呪ʹ㝍䙲ǌ㕠媩啊Ⱄ狆⽲噍⡚樕巋内悊ᶽ仉ʹ㫜産券џ⸞婙䋒槎᰺≷筩ٿ哐䎁勣Ռ≝嗭䬖巭㻺嘑⊫⁕ナ塽泄絤㳯ᣄዸ㚟ँ宑ℼ䨭Ḻ桖⧎㕰ዚ㦜䬁ඓ䭤嘸毌孽⇒䦕嗪␵䢉綽䇝妆૮病ஈ㗳䩞喦⦦䚭䙓枵燈啼⋑;䛤禴㍈嗧ⷪ唙㼪犕ⶋ⧴痋奱ࡈ䖉檤㗕⫭埵⧪媲⫺枵寓俵㟭㽰盅畳嫼㧣爪晨殸啬⠊沭䣋延⢍徾᫚䮤ڹ啰ᯱ噫⶟ጭ⩄展氊屖濏杼囌窏䛖᥅发␽⾄款⯆井寫਴㊈學櫘掄独ු剈㑩伍樝㼢砕嚊剷㑬㝲䋙嶞⛥姷獦埴滁咹⡺䍩ᆋ篺Ϗ⣴᧊ⶀ⛼敐ఞᔳ⨉傃㼌ⲕۊ兕凎㹸⫎፨曆ᗅⰌ噍⢙坍㯆溕庺ㇴௌ䓵䧞㎕嬛唺䰄㔛⩸欕→䶕ऻ憵⒈㣿绍঑᜷畺䮾啧๱弃㛲挭殺戵㒋島呗⍡㌝඗䩂㟜没崳⥚娅ᔋ㽔䫊䮱付ㆌ峪ⵗ䯉㝬檸妳㞦稭䠋弈ぎƻ敐冃嫼׮毾囸湼劃㭂掭事摗绋䙴ᓸ൸܊׽殈ម浶僫⺊短׊ᵔ摎⵼㛙ͭ᜞֔宺㜊渮录㫪䭍㔋㫴ƌ᫴嫇祩圇䴲ጙ㛬溣汽㴶畕ᅻ㬆熏૴⧒⭩⚠օ᫱㑴澵妫⧦姅媺ੴⱉ⣴◍⍫⛏䶺樭㞈榝ኳⅺ璕垺♴⥮㱵㗙䍨㪾খ娲㠜橩嘽㍖䧕睺ㄶ㶊䋽痊䶌捒痨摶㚐୹婳⢻⑾ⅺ嬵⍍䥺ボ掋䛕⴩宴嚊樽䅱↦劍˺繗⽭䃾◐㒅㛳⸞玱嚍⤙刬╖汭㺫筵纋㋸痝᭩⤙涎宙㓶湽坻㢎ᇅ匊绖槎澷狒嵯Ⲳ᪨䮅㠟ⵆ沥╬䵭硺畗ⵏ⫷ૉ厑笄浑᪹㓅⬮嗫⎪婭㺺䯔嗍ᱲ◊㺐朞䘖嬲㟗乚剑㾖桍ុ倂⻋曷ࣄ֑ۼ䶐媑㐥瑙怅㣆宍僺ᷕࢊ盻烣䶇嫷淘㪙嘴濥啣㐖䴭ᇺ㪆篏Ԋ䟰㶚ᾁ瘀⵷呲⢱䜗姁㺨叢㏷楍ハổׂ竡ㅋ櫇⋳甄壌㎚卞焴櫦矍塨ᓋ侨劫世㗈噮槙廳㞖䫞⁚乷㎌畼⹂㥬ᜒᆙ᭐ᐴ汱克␚恵《㋖㻋㍽姊厎⌎⨛᪾嘦毃岓↮捭扻㿖ᦈ捳ᷟⶅ犤හ㍘㝁淝务㻖峍䖻ᨇ箍乺姖枚望ᶭ搘㙉䳠斫㨄粭ᕺ滙岉Ḉᛓ捶㖚ෂ橇㚜氝倷⁆偽૊ㄇƌ䳳族Ŧ崈ⵙᭁᔁ殓很㼮不㳒硛ഒ䶴毒ᥬ䚷ᶟ⫿㗦氖垷㼜塕೫ⵔ悈嗹仒禕⻋痕㫢㒦桙ᔷↆ垵ᛚᚔຎ廻䇊嶈⽎嗈媚呢Ⰻ僋㊮廭ේ碕糊垰槞⮹暣旺婀瘙毵媻ㅔ敽箺䢕⚈兾㗟䭯盍᷄嬭➋⽍ᷛ㳖反悻↖䊏ᅸ䃊疚岲ᅀ⮚瞾潓婋∌喅淚ᆕ䓕㭱壝涓伕旮᫂圭淫帿䰖澽Ὶ傖溉㷶呍睽⼐䶿㮋㙺测怇ⷆ梥翚受噏೼㗄஛溨㸈㭍坢櫣峷⬦狭଺ক᧊◿寎嶏⪦痧㯊㚽桧嫽㚮嗅་⎖予ᗰ瘾幱狭ᷔ笾矎溛南⡆纽㏋屔玏瓵棁瞕圝ⷖ媀皶氧弧㟴➙犛஖♊ỾϜ㥯動֋㬙盦样嫻ㅎ箍朼ࡴᓯ㍺㏃᝾ཁ嵺୎璼滰愞㱺擽䴺┗㘏峻埕ᎂ嫰ᷔ嫞甘沣噎㦶秝ሴ瞍仿䕖澘ἀ┾宯㐪漇噧㻕㱝罻枕熋Ƽ෈䝢㫐洧㰌㞝⣃奏⥶噽矻猗爌ㇳ橷唽˔故㭷㖵濇嵗⎶繕紛᥵ᇎ⟽⟛瞚庳㵯㬖垚ᔹ圬⇂礝䒊畵ఌ㯽瓞ᆌ἞٭嬾䢛浨呏㯾哮Ớ昖ὲ䛸嗛ྛ庡洤娵瞧漻夿ⶖ耍㓻㨔㎈䳶௝供䋉緥窇瘯毇啗⍞服噻娕ȍ槰⛞㝧纪㶥稽畣湻媛ⴢ瘽㞛渔完ῼ䗅浦朘ॺ፯摫栻坃㪮䖙ᮓ∗㴎巴埜核眂嵷ᮭ瘶槕娽⧶碕傚哕渊敽翓㽤滇縅㬠๏櫽删櫾激ᷳ爕㎏毺䏂୥囃ോ㭬瓕⣈ሊま娣楺⌕沉竷绀ᾔ㛀൘穣琼⼭៤⏲ҝ䆻㾔甍㿷川罸ẩ縋⫠琬歯嚝⠆暝⚛吆č⿲Ϝங媿絗⭫盅槔៟⸣㒣侚䠗उ篺⏍想亶緘ۈ盕桀㓖⍡留⼊㸗休ㇸⓂᏐஞ㫼挊⃻∃匥姬票ૈࡺ㿤൧ỂⱢ竎ਲ㬚厄ᳶࢃٮ仚祚܉庢爥焣払↣畑Ⴊฏㆩૄٳᗹ❜䛸媖Ȇ眩଴扵㠹ࢉ˛䗼䱪ᮠീ樱憡刨ۢ䟍疪ఫ棣ۀ⢘䉚䚪嚁娠㞐㝹䗁ఁ㨮桢懵ᢚ䄣Ώ˓吻⨦⬌秢䪢⛦昀ϸ㟅㎏摝ۡሔ᭠䁐烪უᖧ⌯痠䱜㢆乨≏恒ჾ䂠ʱྔম䡮籪䤛妯䑖䟱ᄉዷ⢭ڑ筝砆ᕩ㾮票⡦ࡻ甡摐擏ჸ亢䐉ې孂᥈あ䭽ᝅ㶕╙⨺碮吠昤恚䌡㈺ྂẔॕ㒨ᫀ䒱䥀气 績ᡎ⁴䁝殂ಢᮃ噲ή剣䡧墮⃑䉙Ⓩ䝴嵞哸䚸⭑ר㣎䩸䭅橪ክ埋扛Ꮞ䁈⑨ヾ㎩Ȧ϶࿩Ⅶψ縊ᒬ㴦ㄤᥥZ刅槳䥧嚵╭䗷༜ᵸ朧厚綐瑟痺䭅ႈ0ǣѸ䄗៶⭃ᩡՂ爥ϩ䔥㸽挳⌰䗭࿇擔㷎᫱熽学ㅊ㨽ฉ䪱棺⠷⍪⃽࿕℔㪰௱䐠ὧ孓嚁剘䴡ሴD䠾䂏筈䋩Ǩ潬煅∋㲭ⵣ䩚䢟࿜ᇤì⁥䖫ࡷ⹯凬匕䱌吘焻Ё廑価ᆭ䢏⁴眪⤔໸梅ୣῄ尔猖㨎׾ऺ⢍瀽ㄠې⁫ˠ៶㻀氱ᘚ⠩䯬ᰪᄆ㕺⏙䠓༽Ӟݠᗈ⓬ጡᗂ嘽榿滟♯ᆨ⍶击ప᭓ᯧ≮箃☴#礻ཁ㊄冨犚䰃๫亢唽ⱡࠪ倽Iଟ䜠䶚䏡✰殱䥅䲜囁㼾永灇+潘⍲瑿೯⩱䪨橱䮃ज़⿣┎剕㰨怼炨冽༅܆ੂ࠱拃傠l笿ࣆ稢့䐵揘ႸИ䅌㺘泑戠坠⹃䬢幜⠿⍝燬⍹₸⬩漶Ấ籮晃⥛฀ઓ㘧启ӡবd⚅竆⍂ㅐ助呞橆ጢ梸⣯⊁Cৰጤ䭙య⼄㻤擤✳⡆䘂҃⑙Ớ㵶墹ࡲȒ䇁Ẍ㉄犚䶳紹塮䀡䀣〵ᐬ⠮ᐒ❨䰻ע㾤渠ℳఁ幮ਤ⥜ᅹ┊冺᎔⚐↉ᲀӤ栱徕≪䥛瑤ᥐ㐸擬➂䃏憘乙 㖄煦ⶹ㭇澮⨖剳ဵ晫䨇ࢻ恀Ơǰآਠؐ咠ᷢሣኦ吲Å䡟ፒ✄俙Ȓ㸯冠‰啧ᩬ☥䕐冲ᓮ䨀⏅䚲侴䅪㚴炥ॳ㍆㖭◱䵔慤唞⦱ᶈ䘡竖ᦈ⭀㓉碳禰湬㲽氊䪘ᓷₒ厵⟊俰䏊ヴ槉䊀὇ቯⒸ՛ኈᔇ⦰厥ᴵ䔕᫂ゎ忉挳⇆橭押ᔀ䪔छ໩匵䜒仙䫪㱴玉兞Ը!䥁仞ᰛ澰棉涃梆ᶯ晥䥟㐳爯䧘K䙥. ໃ㴳堷⧎揪䛾侜ᩙາ᫁䊬༰楁㤡⢥噈⥭❰h暟๏ˠಜ෩楨ᛆ㦯椸ᙘ撗哹㒈Ý⧃墮ᤥ梁僻࿆ⓧ㸱᜺ࢧ㐲䁿悎Ǚҋ瓯杌扠㑓डʡ縤㯺秵ᬿ恚塆兵恋ῴŀ֐Ꮀ僠ᶣϥ歔妩⾥u㺺曰瘪೰ј㔁疥⯓⋭敓昀ⲽ棲ᚅ捒晄Ȝö㣌棹䫓㖆᫭त漯䚑橕᰿䍄┲ªψରẈ㄁涇搒疾殯嚏⡁姬繆枊侻᭛ঌ灆㗓宆䒢Ì㭞灜桘㧒悱朗ɵᖮ㼼煙䶘㏧८⊗ᒣ&⁄瀭偰⚄⅃ᷜ㹝ㄩ猕⒆䱈!稯ᶦ㾆㸹瓑嫧䏯ᆸ儡-ഇ᧬㏢Ǒ䳠Ϧ㥼泸㹀柇䭃হ⥙⢌䳷ဪ㐎ᆗ仳Ὲ㈈ઙ獓䍡⳯〣ḥ㪉甜⒎㎛䜧ȓḰL悶დឆ㈑嶺㔀旭礷娙呞杷ปᾶ㠼祹撠戇櫮㖺❛௧⳾妣㍪枭乺Ֆ㮼暴㺓◑׭涹࡚⺏椏懗獾㡟䷩狃漩࠙檌䀇ᾡ綸ݛ㈶˪姰ு柫䱧ᴀ䔼狉㱠咠映琠❗䓂卒㨍糉松Ꮗᳮ㜢愥拞㴇ゲ偾᝟⫃˭׵琍刈ⷨ璁㳢疥眈㱫㽮夏楟儵崛㦪捒Ⴧ䴗ᡢ㱈禚唓☴ヮ┿契粚䥡䘙⎴ᆇ亜䔪਴珬䕣㹪㙒ڻ潿ㆎ䴊亯⁐昻朡⣘㮢毁炄槦せ㠄♡氨稿灧䷴ጝ慰ϝӓƴᦡ䆧ڗ炉៾ႇ㾏嚪綷孌畡ⳑ婃⣮稣據剺ᴎ恑㿄睻㼜̨孵㛿欏吇ℛ᭣燦皬崒乑&㤋佴氡៓Ĥ嵌Ȳ狈填ࢷő≻䃚ಱᾕ䚻␑ઙ甸ⰱ寫幎瞣夦皗搸㻿拒ᮉ۫絑宰࿈Ỽ墑⭡樢緪⏯屼⼉瓰޵憸㪀农⺊眿䓲楄⢈寰㖕匨瓛һ勬◁Αᛤ࿠᢭匷な宅ㆷ⠭濉壵ᦁ杶曜䯪ࠆ⻈ở忑㦅暣ޒ䟫ま䏹熀痂匠渧ᘺⴼ壃࠲甅孫ᾣᝎ≽ဳ㦌୸䚷Ђڦⷣ潻嵏㋄筽撛ᶖ崨䘏炗጗㚽䵏嫅癷槃傐珮䠍⇺᫗∹レ抉崐୵୉⇴ⲠՑ㵸抚䦫ࢆᩎ䞽৶媂❨稏捤恌ⱅݖǜ磇॓㊼๏ᔉ沫ઘ紓偗ொ篮ഭ猑㌸樬ో㇜㲳๹㓖㦂đ弴⭽ᛱ⹜ᶩ㨏幅䏫ល࠭ᚈ˜ዝይ㋛䬿ᙄ圛櫠ㅪ猾澍瑪樬瀏凸斀佥▷㄰噷㥶皂毊箵㻋硷䵎ᅿ᳒㖃ᅘ○䰆垚⹺廎唏ゅ娝䳄Ḭゖ埳哆֊۷⮧捛㐤ᨙ㺷╡徍᜻Îᓎၖ杽㋽演歵ᛃ࿺ᱸ䄺涕ᒋ毐࣏ɻ䛚⁔櫲沋䬶垎⵺忙㟛ῴ湋␦䕍ᑩࣼ疈㬁㗇㹧挝瘤ḙひ欞炝㽶应ͻ෽緙๨㖱庛ᛱ⋖寻⻺扜➋嚷巍䰭盖ⴿ嫪㗡殉囧ฑ⧥㯟⌖巕泛㯦ऊ篻炄羙✈嵄᫫⸜壍㿯ⶕ䍋䉻䏗᥾ㇿઉ⋥熮⬽暬撠̵㙝㭥棋ŷ絲ⴡ≒媘┑䗺掝⡰潯὾徨箙䲨 ᪄䛜∈ك㉔瀉䐳狦垬摢懓䢞܌ᆽ௩᷐汁㜀દ桩冫҆⊮壹懐咘ሼ嗂᭴ȗ䲠Ճ㡆栉堳㵆ឯ䄼睟檻䛶䖦ᮥߘ浐厒㹘ḠҀˇ揬攽噜厕⛯ฐ僰ƿx䋑΂໤ठܱ枡宿£ွLV焀籈ɣ睴ւᗴ㖠⯠〣旅㝚帽⡔ᰨ匳Ɖ䱈暴6短墻嵆捯᮸咥斛✓⧙᭢䙄癥妴᮴旭剨禈䋎嚾䩞媟≂⷗ᮡ冔澸䓑ංؠⶨ䇑⚏ᢤ㢡㎒㉕东惶᠌泹ץܘᏰᩰⓗǀ㳻⼭玛㶒⁯᯵ᄜ注䀫㵈ࡍ礻ࡗⱮ䠦凟⮕朒⸈寀枋຅幫㓢囼࿰䌷լ➺䯋ᮋ⓹䗧ᮕ㛆浕妰Ƕ稼ᶻ囀㺎㱤卑ᠥ䀷䐾孧㞢溭ᦂ㹔猑璻旗傭漿ᥝⓖ盳ռ⠦䅫:Äׄ絭穃乗䯴廻㷑算⛺渇ᬭ㛒泺ڋ㘆恄ឃ㥶潣໿秘ஓ扟⸐Ꮺᛈ潩尛㜠ḍ嬀指檢Ⱗ䅟᎓ࣺᶬ㬨´濊ԬഘՍ稻ῗ᡹崦㩖➜⬇偺寠睦溍廻㤮殲廻渊ㄌ仿䏜㮑໤䷡宗㲀潳嵇㑨ᰤ☠岖ㆎㄺ௖➉䋎硉㰄癘湍幾孎撽浛嗖഍ⵠ淖ދ㛫ⷶ㮪䟁涽宧㯶愽歋翇岭⓹䇜垆仨巘Ꮭ朸漈擗㱎業扈㐠檍僸⯙厊⺭౪纍惪䴣壷㈮緭盛࢖喏姼ቐ㞆≔吣孒ၫʒ媯㳈ᮽ移੗䤏⻼௜瞍屏ᗞ獴盳流宙ई祐㳻ൗ榏䩥柙⪅㜏帕㭒ᅕ淃∯㇈յ烸帡ᘧ┥㷒愹桍秜挬䟒ѫࡱ㫈箍岛氰止ឧߒ3ȿ摘ࢱ冁湷姴Ü秨ԛጁ縍߼縮ᾘ䣴緅笪ᢃ沍ֿ㫪ᓐ๱㤖ࡢ㞦䨧墔㼎瑁簐W涘䌗㌎洍潛僖ब׿Ⴢ⾟ἓ䒌㰂癆浫傟㑮睉䐠樱猌ᛸ篛箛绽ᷟ㮵瘣潓姷㯈碊Λༀ丏ॢ縨礧㣧㷫炣ᇛ沓娿㪖湝籠㪡㤡⿹ᯙ⎅ἙՏ筋㟉洃巗ㅇ₣刻妗娌௾緘垓֥Џ㮠癋沭岋㗎施砧笗အ⁞㟛ċ䴛㶾㎽皰ᵅЊ㴴條撛丗ୃたǔ䞒⛽縐ᚔཏ澭墛㭸湣类綱ဿࠦ䂒愪䇨嗬⎾Ļ涐㢀甆翽卛ᘮ怿榹款意⇬Ϙ䢔䞘῿ᲄ岡瓇ᨧ娖#▂ˤՄൈӠᵠ䒡劢判␫ງ 縋«戒濤ڔ㥦ঝ瘛䯖憏䷿჋儓䇵䎥ޓ➷埤㽰翁榥ؠ൦徏㑜佹䤗⛽䶺宦ຄℰ㫗株ᱽ櫃禈枣⩤濒殎Ỽⷁ箻愀¸䓄ౡ瞝䐠楡愿⺣䟚吪䡗硁笲ႀ䉡ֿ㧮焍岛➰㐏俼⼥⤊T倷恣睼䃙宔૞晤ᓈᐠ㪍揺㢘侀㛵淸䠀ⴒᵬ᚟㉡猱幧☴ڣ癞撖䮂❹掭⎆ᘪῳ婈甞緐ᯀ㊯ⶎ䪔咛ኄ∓硬>ႊᶙ宯㣱秃歧娗甽婘璓徘ਚ偈1䆇滯ۇ㔩翃䶠㡯傽㱥Ⲟ外㻢搀ᄝຜℬ㬑ϱ整჻憮䐌繜䲘㐺㈌揺㰈佷ǅɸ窡慝呧㙶悬摛咭㤋໥့箪໅棒㪁⡿剔קే᢬祟撑廐函ⶲ䟯ལδ㻾弑竃垨弖Ⴟ…⊐冣৥桘篢-ͺƗ㥨ͱ洛᝖Υ橙堢厊ᜌ綠✦䁺Ὄ㶡ة斟㝧汮䐍㞠欧ྜྷ攊⡺❦皙洀㹯㯑滄⃇ή沽๜佸ᔉ䋂ᒒ㡺ཎẂᰬ琎箉䆐ৠ栣岤䂤့⡁归亩͚ᾁ䋼ᬠᫀᰡῡ捞粘䴀ⴕ⡰惉侸䊶হ慔㚇ӯ䱢•怩〳༞㏢枩偫Ẁ娠籒᪑殓埗ᕭଠ䪒攵姬䂍㼚䆨ᵊ߻ㅠہ䓠懯܎䝛卞ߢ၇ᢕ恎睞⋀ɂ㱡窱䗰晀⮠嬤ମᰩ㱑ၬnრȶ̠̀ཝ妛㇁≊ᴦ㘥琬䁅㼤ၒİ⊍Ӿୢ䬓尠ᤡᯢ㼣眡㘢^偒ú䅌¡ʸ₉愓䇇濯㾿䐥䥞ᰯ㠤࢝ᣞᆞມ㭀ࡈȫ竐✱尢Ⱃ欬戻䀤ࠥ烍࿀帊䚂ܥ礫䯛岑Ꭰ岅ᬬ䬽㧢еめ亏Ἦ೹擐ᵫ圆綽⒧௕ᖤ⁋吿䌫ޏᲡ㯵ຈၰ㈷᧠䚣彜纗紌ؙ偄᠚ォđ㬲纈ᔍ勀ᐰအ⾹䒡⌉≘mツ⻄㏽ᵷ㢙瓝绐䳠枽咡ট̆䉒玸၆ÄⲠƜ笶੤ϐ屏ၽᰨᩬ㌚久䮥ం㚏涢ᬅ㒹柙幀砠ࢎ䍙㘢儉⨑វ丼佲⴬5矫溻栀恠捘⺟ഓ牘垕乓ǆ㵳㩹晋亇䫮禼崠ᚔ䬈姼f杹仞ᱶ㸜൹盓噷端䖽啡纣⌇娛㏐½佅ᶧ怚෶總焇嶖࿮䈣㪙ᎋ䬈Ⱇូ糲䇵㦘稅渠㞷䨊㵿䋚⧛帣㱅偦䝰Ģ巛帟㑾焠᮳癀皾曘▚官娅䀸儑ĕŔвკ挘■撡稾ˁ妕䀩␷周埱俙䋦㱊眵矋䪇᳎⺣ࠣ⪮ᆓ塊y፻丿ʰɫ๹缋竷䟎祃ዘ暒ថ微⮯埘值⃝㾓ࠕ睓惐䂎㽀⫝▜␮瘎㎲坋㘱巆㿪羊ᆣ洷一涿竟喚礗壤琑杫䃺尡Ċ祁澽仧ࣗ፾囝疛⬈䷰殱埴䮶嵭㦺璹恓厰ᩐ䀎௸䧺䨷䷽᷋埱⹱廥㱬瀭筋偗峎⥿ᅥ䎑䬞෴寤㞙⽊嶶㵦熵紻犇▎壾⫙掐礏෡ᮮ杏༧᳀㪊缾棽歷欷厾㫜ූ猇䷧㧆㞣⽢䋓㷌㡍槐೻ᶜι䌣䶞掁㗤亩ࢸㄡ⌕㭊㉍朋婷⋎ཿ㗙䮒܀嘘宥㝺濪峋㹦罍磋嫀勏᣾狞排ᔕ模容®滛᲻㲊癙秋䗗䧮ẇⷞ厒猝䝰涻宾溣忍㿮示᧻幛䨊ǽ㷚玛䪆䙆䐿㝭䜝幫嬠෽綋䢗⣯⋼叜䞘伖⸌㰔圲″嵝㩦睍絻檗᫮᣽⏘㚛圛᷵呼瞭澩廉᭖皡狻䳋♦哾ᑺ䢛㜘㛷㮤Ⴌ漩嵛㳸̍珽䄗䰏捾犼䀢ℷ䨜氞㟁也Ỡª牝汛壗樏揽柟⚜ℊ㷤㯬圹滷彇㱾畹浛䬗䔎姿湛嗕弚緡㰝㮛湺嶷㿇慽攛䵗᢮湽㿝掭弅䷫㰊╏濟嵐匢Ͻ渑䠗䨋ᑝߘ䚝㤷緤Ґ砟⺣ᶵ㨡祝浻岗ᨏॿ◜䄐弛䏬ࠅ矓漘㿯㫊箭曋䨯ێ⓿傝ទ✈緭寺㟣㜈㷐穀瓽眛䤯嫦⩝糞ᒚఴ堽槀条⹐溛寱眠ç碇劧ౝ⋛羖ἒⷤ箸睼Ḡ㾠絾癃燧堯䶏㱟ᗘℝ⬎䗾㯉ཛ溗仨碼罃笧玷梮ब⋽ᤞ㈕䨋␆眲睇哠ʩ燽毤ເⱑ䆿祜佺䨎㛦毜坻⺀č㯺灏䄋嫀揎嘾付↞㬐噕⡆༵䆌㷐碡縕眼֓矏䒢㻚䎓笔Ћߖ瀰Ỿ₣㰄ᖠ᩻䑗⿏僾绞䄜爞Њ家ྈ澀㲨笑绝焧亗䤾䛽㭟⢣洑悔ぢ睒ᾫ徻㸩疍暓罁௯䕢᝙䒦崌䀺琐ᒻ仨²׼翙禨⚷䠖២咥Ẓ宔刼⯧枴⼿沀ߜ禙獤㐇埯咠Ӝ嚤̐䈟珛侠⹽漡㴲瘥甫䆷✰ቿ↝籛؈䠲ఌ᠂ǰ弊Ӣ珥男渷౎ѿⴡ䄢瘼琂ㆭ矱盶㴉ޢ㣼瓽弬⹶奜固ᄗਕ缒竺⽨㝇̐j璃犽溬噿䇼ᢚ権嬛㘎氝坈漮庴福㭚ഋ䛐䯎㕝㹣唝樕㸃⟐珔ᚦ㿔禦紣滧䜯㺿ౄڙ䒡帲෩ⶱ侽ἁ廬秶産灧炠ᦿṜ䶚㚑ሗ揱޶柞Ὲ挤㨁˟厇漗涿篾゜⬽ᴐ䈡栙柢幡彎䀜ᑫ犥ᜇ殾䒡睝⽏㨘秳枽ᝏἮ㹰䘙燥氇䐇徾⾿ࠣ㺗厓稓ࢀ⿥条㽘䜥琙斍呏灏⁽⃟䌛̉௨䯾ᝐ弐庂绍碫盗幏≏ӝ✧ū⤧爺఍⃄瞁㺶㡹秝染描扱仟⺡垩⼜ᐋ䰅ྶ䃹㷐翅燃繇畅湾俽㱢ᘩ⮃䯭Ͻో幌㼂ᦔോ看悯畿≟ᬔ爑ⷤ栃瀎ṍ㿐籝縃曷繗㼿䭟寠༕㟨㰈帙惎弢㿚磡爳羇砇㽾䈢໙ᴒ崄䗥柰潛俣㻼纑ҙ惐ਇ壿枽府✑岒䉗栆ᄏỳ㲆緔ֻ珰яၾࣟᓹ朕⸌◭㞻᠂⺀崁㳍秥攫婏䛾⒟㆟⌟䌒䋞᠂១忈廾礓㴛潿Ⰿ狠㉼侣䦚⤹ቖྯ⁋䈌彷ῤ凃ਇ䀠ो㹐ヲ䏲ߋ඄ય焿⍎瀠䳞坜Ⲍ㯣ᐊ睼块㴲ֽ簀༛猕浞䱈ᙙ啗朚䇿緬ᛦ䀈∣怅羳灷兯罾䝼仟଑⨒⯣塰矬‟屧㡝琒ŷ寷Ꮰ浟疘甖爋向堈瞸⾗䎊耓矋程偿⦿燾⶜枙ᨓ栝氓⿢Ḳ耐缱翍榇䃷ᖿ盝澜㺝ል毷ᷙྛẝ㼞祜ಓ灯倿惾ൂ䄘玡฀秴ྷၐ㸽Ǧ羣継楗爿ӿ垽儘̙丈௠俁ᜠ⿧Ё礢硧慯䈷቟掟Ⳝ丕⸕௺ఊῼ》㴂磥瓻悷姯囿ˡᓜ⦕⌄䯾⿶猥㺱揉竅矮寋欀፞乓粞ᄟḖ夅俤掽澢ᱦ硴窇权字䟟֣Ἔ㐀台堟潅Ẽ羸妓熕淯漏㣟煿檟䬒笉史埶俱㿞廊翽焯继硿わ͞戞ഛఙ៱堔忎ỡ紨置猃楛痏ⳟ㛝⼟減洒桟㏢弿循缌籞縋殠⿏૞⬚ܙ射᯵某Ὥ⁀給纣猻痏尿ιᶞᄞ✔᠉稏⿂‸㸦縶緭箧惗摏剞᎝䮜Ⱃᰊת៪Ἣ㾑㳱糃狗纯䍨䙞ⷞ䣞⬢㨼င摤ࡌ㹩緾碂灙犷渧ᬏ̏弛䙖渷⟷䯭྾眽罝磁素ધ屓㍟୾ᩣⶖ戗漗濛ῖ⸼纪笘㠯窈╯⥿噜㴝䬚ఆ᠔ᾩఈ繵㺬籧睋礿湘ࣟ惾吜ؐ䠄簂㿼㽸繕幾稉瑯獏刯泟䳿䨘ࠝ⠆∭瑠⟄湫巳窼琛溓獟þڱ娚ᰓخ埭柨潭㸭䃕筜秔ṗ篯仞⧜笟紙᠃稔怀៪㞦纭繍瑧皏琷槟撟嘙᜕堉㠍࿥彐怭粍縏绻揃斨灎巟ἡ眕尷䐴ϕ惼Wƀǟ獽爟妀߯椎怟䨓爎篽㿃彘ị嶻嬅〯狞炝熘ν璅瓢戠੽灱䊙ʙ˔ǔƛ焬璾冠஠৘瘾环痉獵牧烵無瘫盧狝玹睝煫焑矠૕瓏瑹畇焠ྜྷ灞㈩睆珹瑱珡瘻㙠໫㜔疩猠ऄ百劀ྠࠬ瘒琙Π۾ݩ瘪疖爀௿㈞睠঵瓠೯盠ీ௠ཏ矪痠൏獫煀౫瓬珶狏烀৫盇瞱煱߀ࢩ瘻㌬瘀ကఊ焠໛眠෱䟰रઁ⛙煀d䊲Û獽睓痱䋐཰珛田໚瞯炰੏牝瀱瑏燧烏瞰੾灇獝癇獰௝珕痮睹矏犚۹焑۹矔ڏ烃瞨૥烴㖨ข獖狁ںҭ۹猦盁Ƃ獖牅皴ߧ狲㛹留獖矰࿣盹矰ࢠǪӨ଑ʪдڴ݈෈஠߈ૈత᛹珈ິт睻獖疔ú۹眀ˈৈೆ㐸ྨ඲㈸঱ֈ༸୴㎡Hࡪ甝煋瑞爹ּ瑙癉牼眏牟焣甇矋爇爿璙灜瀷猿瞋犜璿猷琙睭琋犷猜琻短玷焻盘ॿ牷玥煷瓿矍瓷畻盷烍矿猈ઃ瞇烗焨ඎエฟ猩烳瀠฻㊐৐໅˓瓛癐ࢅ瞀ೢ朤ঐઁ✀ßぢ`ࣩ盄噤ທ㕤ึ甧煏畗甐ഁ珧眹爡现੄เධྐྵ猟瑖烰ࠩ畆㍖熨ཟ㊋盹璅Ԃ㛹界̠б֚盹珦瞨༘ຒوॴ瞸ඏ焓ᛰ๛珗猅㓤ಜ燳狛疤๨瓢撴ೱɣ㟰ິ獤రષ♴భˈ疐ാ焐ฐౄ௤ీԐൄࡔ൫琨ॄೄඃ矝燄ી৹痀౸ৰࢽ皳ヴ৔˴຤ৄॐத୐਀ॴ੓矁 矐౺珁ʠ 燩烄5瑉猯琛璓獉皓皯疓盉猰௽瀡眓瞉癯熉痵烧瞳盔ǰҤ牼焁♁<ᑕ瓌煬ଫ盯畧燵瀫熫灏猡畝睔ະࡰ୔ໝ烔೗盄৏痮瑛燔৤ި౔㘒ި໴㋨ྨྦྷ獖痜砈਱䍖癍矄ঢ獨ণި૿燀࡞眧戹޲ևڂ珋㌌ಬɔ㑳ǉ٬皦癗牍爱䏮ܫ̸ɨ㞨ɔ㕢猼॒㌬䛸ហƪ,Ûボ㙼ඎ㞿㍋焏牙熇琭烸ࣼ砏眣琿狲皋砇甿瓁ܿ灣甙猋畣熿琥狘ষ爻猥珘ຢ଻灥灻癃牻烿畍瑢疘௃珍珿燿灟皍甜ୂ煗燻癬Иཀ࿫瓱ܷ㖲瞲疇烪Ͳ狗㓺Ģดߩռ㚌խ熿畿ೳ瘻㈬बগ瘺玗百圂ट㖴瞬ě瞤瀰๑百兝ӝԛ獑㞓烠࣯灄࢑牄෌ઌ࿌ࠨ஡珌ศൂඌ఺睇盗璨ச۹獢સඛ㌡ő䍖灔؏㚄ॠ͸犫㛹狜ք଑8࿟県঳玠ָਬ牒়௨ජՈ೐Սؒࣈ࿼烒ࢋ獖瓙珨྇烒ো牒ສ઒൨໹瓘༼઼ຨ๪෇珔౼জॸ࢓琣爏瓸ຂ̭眇瘜࢙焿王畘क़ॣ疂མ඿瓣画瑿疢๿瑷牢୿睍獃獢๥烢࿿牨ഘৢఄ࿢೺ǒ爙΢烟狟煂ဍ瘑矲ਤफ㜽甂ຳ㊲ലທ熴஀ழ෱䎺ગ牣ポȗ猾㐗砖烄ȅ瓑琅痩眬ป瑼炯焈䂵瘧灬ஐྲ๬ૠఁ瘓獒熧烬୯牌࿤௴೵燯獧犚࿯睯爐ੰ࣫砐ై੔ຌဘ૔஌਌焌ୡ皨ఌࣼ㉒ࣜ獨༙獨ट畈ส࠴ಢوప଑ܪဈ൪ೆ㇦༘㞪ৈうࡱ䂥ިक灱䈼໹盁ʠҼ̱䝪ऴ೪ఝ瓋焜ർ璪ఏ狸࠿璋琜฿瀢ൊ࣊ื產િ眷炢ဋ犢ࡿ班珣矘ಊགྷ熊ࢍ癢ࡨ্燢ଊඊਊ౟熆ฏ盻瘒焙片㏻瞌ག಺ࣛㄤ໅瘻ヺࢎ瑺௳砂ೢ慖ཇɳケެӄǰ˂ͼڒ,ණ㗖ૄࣄʖ໴৑痴చฉ燠๲ਦ୲దฐঢ়熌ദ๖璦़獖珴޲؄೐Ⴗ炪࣠Ƴ琈଑׸ズୖ瞩ܰ嚺߷̈爪ࠥ睦౒଑ň໹狏㛺ި௯擐Մؒ眳瓔θ牪ಲ煪ಎபଂ煪ඎ઒स࿄എ਴ெ࿇攴ట皺തຳㆠΖ࿖ಖ࿔牐ྔපఅ㋳㔾ख๾矛猑Ơ೺ี㑠ໄ噾࿁矺৽瑬௧煌౭ߴା癄൲༐ࣝ瑰ࣄ॰৶໏璮࿣㊨ຮࣈ਀ྰ盦ຎ෦ພএ炪ྂܥӦ㘑4ञ୅ǈ૰ंਾণヾ൱瑘焔๺࿱ġৱ熦؀մࢲࢠඡ৤৾ࡔ௾ဖฮਫ਼ࡀफ़ੀ୏瑇献द໾燔நমलࡎ଑Ѯೆຠ݁।眡ʴแೝĿឬ㔸༒໹瘊ൈຠʸ౔ㆸྒ盹煵مߔռڥȈ௴Ғཆ෼࿒ࢬ۹瑜皺牟㎈଑Ā皺Ŀᖞ炱ற૜qସ๱୆灼ऴడ੖ຳ㜼ѡಾຆ皾೯㌅疡ປ㓛朖瞅瞞盺࿧パ௺໽玲༰ࡲச࠮॔ॲೡচमఖ࣏異໲ࢮൡ燞੎ੴ琴ཟ㒠ϴ灪ி疼௦ཿ瘲狱ఎৱ൛瘻㞂㖌ؠા੺াષ♩೑໖෪㉜߁ɜ׍ž൫㝤෌㏩ઠIପ爯瘅盾૚ઑ৚ರౝ灞ହ瞑ീࠦൔࣲ๞ୀ଺നထ燔਩঱֪ษञཨ୦ཟ㓐Ȼォ೑в璱଩ੈ෤璩ୖ矄ȌကࡪॠŎക琼ࠎฤज़眫㌤৊ド൩ੑཀྵ॑࿱͉࡙ઠ঱߰ༀđƖ਒瞬ڴۙ༖ྐຑ༑ઉ୕熉๰ૡູ獞෡ฦ఑ࡁວや૴ㆦற०଑֙瞨ཹࡱ䋦๎ࣦๆࡦ਎ன౶ዹ઺ౖ౩ઔ਀ಙஔਖ਼བ৛睴೥೒皞爀ೂआ㜲അ矱߰ॅ૽灉撑੬ଓ痚๶玙บཞଙࢌउऑฑ༉৲෫痮為ఉ౨຦࿯㛦ྎ෦वලځ༥৴ɵ©ູཟ㠜炎ඩెඞ൭ıࢸ່ඒଁஸॱࡢàѱ৓ノ൱෵఼ཱਸ਼砈ྛ㌠Ĉ眀ĥ߄ཕೕ໕౥ࣹ੠ɸઇ玜ଏ煂琊ஆ࿪ଇ眠Ǹଆ௸௙灘ਢ੘૶ຌ̢ೊལ璩໭盘ொ৘ࢊ༻犊๷畢ஶ૿灶྘෿燷瓢୻爘ྲྀག瓶བྷ瓞༺ೇ璂皧ռං眲灂੍畨ૢ燘煆ಢ਻灃瘲熩੄ڲ瘈☃獸ൗ焭ೌ煲燂দݲ癎㊣珲皙矶mଯ爳癳畒睒畾ⓒ眂牥牳煳燢瑮ど෹ࣥ࿙ૅິত๙ௗヅๅਃ狞㉴৽ं㎡ཅཉӅ໠ɒ㊙໚࿅ࢉಅੲ஑ਮඅི࿝ଉ൅睰੆砅࿄༌෾ި૒୪எ๨ப๵ཌྷ瑹ࡹ࿒఻ּૈࣱ୵න਺ミ瘴ྩ଴ྔ玒灝ཝ໥৞痥൐໽ൽଢ଼൪㉣㎤玞瘖燁玛瞁ࣝ௉૝౲එ౞ङယୄৡਨຝཇ瀥఩ഝഃұ୍ιࡱ䍪օѤ甸࠺ઁ૚ډ㞨෸㚺琳થ࿫ިईೂܳຈ༥؃ୖ焈฀¹঎ဝവ๳ࢯ㓏惕๒༝ຼ㛮ࡔÅʸ୼燳௳ಥ઼ܰ咤石॓౛爈ཱུୖ甁൴Ēಣशୖ瑿灵౨ຩ௸ྦ౳ๆ஦ဈଠԓ঱ªм଱ற૵ೱಕౠťࡖ৹࿗睁⏣ཽ୩ལഔॱ㍓੣ㅼɉࣇ㝽矱ի೾࢑෤࡯熑ཡૃ๏瑞ངนࣞ఍熝ਉೀவㅴୖ爝ࡱ䒥ہϴڴӲ㊸ྱഹः຺睓࣠߬㊓ॵ߿る೎㉮࣎ଥລຠԈဂ犞౵ঞົ่灔瑩癅̠ֈ矒થ烨ళ࢒ݶࠄ।狆඲㕮਺㉆ྑ[ු੥೹੽ຫ༢拫ঽ獖඗珥࠲४Ùྎʖഈ盬ߓ੝࣫ཉࠌ犅ɠᖛ੡෉௅फ矫࢝౔മ੫癋සೲ࿃๡狋఩िᜨ灈䕎ྫྷ㞒ဝ璯΄໠۷扩ރࢯ㌝฼थๆྟ焎Ќ౧঳ර盹睠ǪГࡢඓణਜ਼ࢥ฻๦ു਺㘓സཧセງࡔԈ༓઒ඣ༼ࢣ఼໓࢕ࠡࡣଊ瘻㔛ྫྷㅆțಘ疀࡫ࢡछஒ̷ऌ֛ઁ⊖ఒё监ඛ璻㊒ŷ໅ྐྵׅ෾ࢅฦ烃ຉઝஉो௃അ࣋༅ನ࠸眞ප痈盹癯恕ત獠ذ_㍝ࣇැһไ㓷સෆ઻સྥ犸౪൦࢈೷സ࿜焯ྠ੮໮സଔگओயฯීȒဉਕࢇ࠹॓ाஜ疦࿈೯୯ຑĀ眰埄˯଑ϑި౤牧஧স焹ਗാඓଵකࡧ๐矄െଝ监カ੯㘷ຳ㙷ช獱甠ືࣩ๾刏࢛࠾甛㍷୾ඖ皬煃ရࢶ矷ൌਧ࣡ඉৃਙୗࡍೋྔ௲િྜྷ੒ඳ࿗เ؂ʸഃୠ܃௨ೂڜƜ瘗३珴Ɨㄈ睞㓧ँ≩ď爱୘矟ള෢༈໯ྨਯฝଫຕཋ疕ྍ൙獶௪໼相੊ອ矸ఢࢥఆ๘ष猭຿狊ಢભྡྷভࢶྡྷ࢘ऽ઻灥畷睢ྻ瓭घ๶୭ྟ໭༢䓳ॣ矧ਚ獿࿂狿෗瑣௰િൣॹ癑૽ढ़િੳ㍍៣ฎ瑃૳㄀仓瑚ී炬ഏ皬ଵ犯睜ެ৉৴ঙࢉ犧瑵煯猚ૌਚୃధဉ痯瞰侧瑰䥫瑋ఐ๿ಌअી們ࡒ࠵௨ुԬ9瞨ঠƙМџ࿷Ȃ͐䪓๫฼ঢ়ǔؒʹȆ瘄ઽ猬犸࿢ᖋȈਫࡱ䅠ԗລన俦໇๵༟࿻࿏ଊྼฟ୛ࢫ㘀䲀佱瀿ख़঎㘀䠬牍ඈ痙ಾ僮ബ௩爛矓犬൚ཉ玬ࣚࢰ䨖ર䲧甧੗धཡൗࢧབྷࢃେ瘅ཨ䱐亨伝炆ਰ䧪क೙猕ଠ䴆๊ਆష熠䤭௜琶୘ࢭ৊ອ༶ྷ瓍ྭຶຘஊ஻烷矠佭༊ੀ上ภ䫻痭ྫྷĭഺࣗࣇ狇皧˅ࡲ班ག眍খحςಣ狲琽ඣ瞂਷୞犔ຈ䮫৥৛ࣣढ़ઘ䣨珶୅ྛౠӓ২䩚࿨䥚ࠧ獢য焧癡௫చࡵ甑౿ങ຤䷈䴉࿈䪧ࣿ෶ࣲׄෞഫஈ䲇砟൸ഈ䣸䤇爈䤆௙痸ॊస伋疠䠶൘౮श๠䬶ෘ஭ౢஸ䩭୿煭ૃ瑶๻癸乀䱗眢䃶໸俭ཋཇ炦ൢ掍৪਍ࣘ丷㟂ဆಂ઼Ӱ獄䬸临┽֨主㐘丂࿳瓢摛牷਀֗ぃ৑ಾ叟盷ࡌㄯ琰䠠䱈䶬ର䥈䷷ॡி੯灿૰乔ଧॿை俰䬨୹瓴䭤䥯क瓤乸ಆྜླྀ௤䷋瞆ਜఈ䢠䠭ઠ丢಴䴭സ䫄䳘ৄ䧣牿璶ම䡸䪍ඊ๭ऊ஄仢୸䵶ร琶ʙ玂疢皌؃ॣ癃痸佇珴䥍ਰ䆂狕׬倊ࡢ烅瑴伏ඔ䡨倏඘䱫ཉՌ伀࿙জ焎س༘䢐ೣဒഌ䥝ѐฯ砀䯨䲬ਤ䦬ര䴤䳚ರ俉౯犤䮉ු䳈䭕瞤䯰倄䩤䮝ວ㉛ન䬒ศ䱱⏻ஞज़કௌ䦣㟰࠼伌䱑ୣຌ䦷ౠ՜亢سປ㘭Ѵ਌䱺瘰䊜倘䠰乚व瘤佚ૉ畈亙඼佫瞼䰮່䡿ॼ䵀౤䫞ਅ༦௶৔້Ɓྨ௯ัӮཧ㙓फ़͏લү〷ྏྈ䠠䷤䫬俤䴠䱄䫘倈䲠丆ප佊ප䪬䲭ૣ煠䪸䮢ࡷ灬䮶শৠ侊௠䴊྄䬘೬䧋眶ᄍఄ䫄ར畤伃爰˂భ甴䰍ࢴ佄䪴亂ࢲ䮴䪥䙜俠璜令ࣜ䪀䳽ീ瑲䨲ࡱ䉏ࢌ䳨䲛㕌䬛焼䴯爰䥔䲼估䣔䢤亰䩼亅ോഢ伧ࡤ䪔䲈䦔䦒৔௲䲱ജߟශຄ་˻ཆ࢓࢜ȬUเࠒ乯๓ྋࢯ㕼֏ࡸ࣪૤䶜৤䶇猈伜ొਬ䰇畂䵄䢿玠䲬丶ຬ䧂䷄䮬你䪶౬亂䦘ஂ䭬䣭ം䯢ఔ䴔֔䱌䭿瓬Ƣ߸ொ乌伨ඔ䩴Սࣷれ䴱⏊䴽瀾୥๽ণ㋲䦒ಌ伡ిೖ஌䷪㆟灇ຜ䢳场䧎瘼䬬ज䰤䬜䢼䤤䵒䷫ถ࣒䡋๗ৰ侅༢俒产਼珞༥ࣀ伌ଇ畦ྐ䯢୨ഇྥࣇപ࿒௟༝ୌӬӚ䦱Ļ爥ບ䷼䶅眥e೦ઽ眥ʚ䡟眀d䔪传ࠒথੴ玥೙ဒྒྷࣈဒഷ眼ਬѤ炓ఴަ䳋㠈ິԷൕৈ㍦䮷ࣦ䴱ਪ䵎೴亴ˁ૴う䮟௴䤿ᜪ䱹઒λ㒏༩หഒ୮டก࢔Ќ఻盹矴ݸ爓ࣇล琦䦆䱍焈琪丆䫠*९༆䩜ުʓই஽Σ๥ৢ侍ʠ֨ؐ֕x㚺䥍આഠʙ皺䣇璚䬈狡㝀䪟狶䦗ㇶ䥶䯶䩦໪且Ӷ䴻猭灄䥲焕ࢋ牄䬆ຠ佂䫂痀䬏ণㅶ䰺亀䪺䩚䩷఻燲䲻㛘ය䷨䱒乔伜䨧瘜䭒䭺䣈䣺䤢䮤䷒䵼倂䲃൴㜨䮻රೇ಼๵ऒ仁ଖඈ仢亪䫪બ௢伂伈䱂䰬俖䥂䤬䭂䭪䣄䨸䫂䢸䷂䯄侬䢄䡊侸䥬乊䩀䩶ࢍ煶ཊ俢䪒略ફଅ㔻煴䣖෱䇭皛㋕ഀ仁燴仄勈໕ྜ䴼䩒䴮么伮䵺佈俌爢䯝ম䥗ம䧺䭼䲢䲨්俟ࣄȃৌ䦆伴䩒જ䣈৷枨ଡۮ䵇ࣆ䴟ओଯ཰烟猋प䢈థϊ͖璔〶䮁ਞ仹痕া䪸औ䷮䬔䤈䮪䣊乎䡊൯੪倜४䱘୊ཪ䳄䳪仂䷊ூ俄䥍犂䦎亄䵬侎䤂䬎佻烊䡞俊䣦烼ƞ俬䥞䪭།瓳ฎ䲫༴੩༾亘䳜䰂ෛೢ搡䩴઼дݴ甂㐖佴ँ䬁䰀䮺侾䤮䩺䨜䶯琛௷ໝ൬৔䳺䥔ଢ䶤䢢䶝ෲ෮琜֔Δ䩐伄࢚䪟ේ䦟୚䤟๎ऩଓක乛଑ۙ煐ƚ疨ҋຶ䳹බ仪༡俢倔他䱪䭎丬䨽ྡ䨸䣂伢ౠ仄䭖䶷痪䢂䪎䳡䪄䭷燡䯷盍൸䴩佸䨎俰䥱䷌俘䩱璘䱗栁䤖䵲䴬琁䡯暞焁侅%爁乾囷摗择䠱䨮䩔䵸๒乺佔䥾䠢䲤䦰交䱼䧈仾侱䷺仔મസ熁౟珇࢞䮄ଡ଼ߟม俔ன䢀ࡩ伔ÄЋ爾䦁䭐೩䨹䧯㙜䇩䳢替㟴䱬є䴜倛焱䬮䬱䦼䩰䫉䳒䧌঱俔䷰䧾䡮䢒丑熩䮔䫠ŠѦ䲼ǌ瘌༼ๅՔ瑦仅߼䢟ಚ䩑䷐䶟ࡑ亚䮉䤉伥ଚ䣤䤡䦕ඪ了࿑䴕ॎ䪑乂䦑䶣玑䪖从䳂乡䯎䧪俊ಎ䣡亊ૡ丩䮎䴩䤎䷷瓢璩亃皩乌疩伊倎主㖹䲁䥲䩨䦀䱠х䩳㝧㉓಺䲷㓅佼קЮ䠤䬼䱺䤰䭉乾伤䲮䭾仉䡼仹䬹玱䣫灱使ଦฑ琴䢪㍎㚨ଵ䪒ૹڨવ俱䨦䷇੒ଙ䡜丟৑䡎䯑䩎䡪亡云乪䣎䵪䢂ࢬ䩡䬑䫪䵡䢎䯪䲂䱥䨩䷠䩸侂佬䢩䬂䶆਄䭗痻痾丵䦢䶍ल伏猲䳘䫎䪲䦴䴑倍t䰉䷰฾ළ乍๩䥅䶫ㄭ䤡生めԋ஛ฌ䢺ㆭ俦瑉䲅䡾乹䩾䵹䭈䳉佺亱䳾䫺䪝࠵䳗༌熕䰲产サ䳆㍍优ㆵ䳆㋍䶇䚟ผ瀴ொ侉伥చ䶦䫢䱸ॵ䭶侕ࢡ䣵䯖䤥仵䶑䨭ࡡ䲥䰕䣘ॡ䲸䥕們䡥䱭໠䩊䫕䥊伩䣥䯕䧭ూक़乂࿰䰴䩘仂མ伲䢥䨕亟眭ྴ䧁䴏࢘䦣㉓֭䬭䫜为䷱䍝䩭䪁↠ශູ䷱䟝䮜䢅侺䪅䩹䦅䴱䬤伱䳔䲱䰫皮休௔丅俉倅䲉䣼䧞ੑ䤋ㅯఽ焃狔烈బų㞨ઙļਟష௥䯁亳㚝䩲䰏਺乨䱠ˣ䣲䦱ۄ犖೨הλ㒝俱ك䪒Ճ䭩玾丮䥉䱾䭔䮅䨝佒䪮䧭䰣䳹仡࢔䯒井䰵仞൴㚅牪फ़͙侬՗於໙䦈瑨௙䰼௚䭖男௩䠧㇮三佣䯀亳㋃䪠ǃ仩焹䮘䭅䶔Ń䭃䱃䨢ǐࠂ烃乏㙓乭䮝䵭䴝䥹伝䭹䠧ࣹ䠣䦅ථ伃侮䳔౮䵖畎ञ䬥䶒䲍䡵䣇டఅϒൣ侏ྲ伢愗੅䱨䳝䯣伫䵘瑨畓䱠߰矲䰱促伯璃䪼䰜䳝࿓仭䧉䨅乼䤣䬱灍䡐䭤䯴ůਣʍ䱑䪞侨଻¥ʸໟલ͐µୣ仹ࣣ䦣㑫乲䲫亁䧳佨痪㖅玭倗犽烓䨱䢃䭭䪃䣭倜佹仫伅䷭䶱俫䨑ଣ倃仾圮㐥ϯྵ丫乳事䵳䦣㘋䣝䴋䦌䱠؋䩓睳ఋ䢳啐䭠Ď㖝䨻䵫䤻佫䢮䵾䪚睾䳃෫䪑琅䡋侻䠩ࢪ㇍估ڵৈ㔛临ˑ䩜䰭䲔ণ㕛䢖盛෻仜䤧佺෺ઘ仅䶎皧䡘䩫䩉䱹丰䲯疅䬻䳫䶿ఝ仔䧫亻䧹仺䢉七䱍䵹瑍ࡘ仿࡚严ਵຍ䩑䶍䴥௯டਉ䪪䴡䷢䭵䶆ಡ伕ญ万疡䧵伥伕俵䧎亥便疬䮥䵕䠩何䦽䱬䦄䮘൥䯡䣬伎伂䢕䧸俰䰅খ䥝佁⃺ধ例䪌伧䫝俱ݷ䡘䦻ツӓྫ䣝И䣛䥫䡈䭫䥺侅䯛䯚ଅ丢䤃䯉䦓䯹䮓䡙䭂्䪃झ১ೇ䣋䲞俇प䢪倛伫ऍ䨔䬍䠥䮇丈䫵䬇䠽䲖万䤸䡕伸䰷丑丷䲽䵿皽䴘ඎ䮽䷡䧕䱽䮷俕䫸䲕䭽䱇䠲䣹煷侩䰊䱗䬘䳷䷣䵅䥗䯶ઁ≷晛䳤わ䯇㊪*㑓ㅛŐܡԆ㗻㋾㟻ㄇ憑㚔丼㟊ݺ曼㏞㆔-䑮㐧䦺ཪ㚏䴹俱䪁⎏㜁伿ॉட㇐癒㍊㔬(俶֏䬠ޏ䣅ԏ仞㉚㝏ො઺ࣜ㙿伭牆ㅱŴ㛾儚㕙ԫ且ӟ举䳃䣿䦅癌症㞫似ğ䷳㕟䦠Ϝఎ傜ਟ䦒ǿ䪄ㄯ㔩ٞ烻䶖䢩映⾿佉ܟ䯪皷㗪ぢ:侫䥠⮹䱕Ԡ⬦ȏ䬩ҟ代ފ䧳你⩣㔠֧仄兀ⷘ盟䷟䲐瞧㘌߄燹ઢ睪㝀⧳䴠ʁ↱Հⷌ㎀⧨䮪օשƪǬๅєʵ㝾㗻㈄咊爳㍠牞㎀着Λ䘶㟭喿囀㕗偿儨ኯብ䓋䟋݁㈋㑨፝Ϋㅄ㘢燤制問䬫ㅬ爦㔀⧳䦱ր⮀⾫䡗⑧伀Ⱕ۠Ѐ⸨琰⭾㔰߾઼ہިڬ痍܏䬌㔰⦱眰⾧㒰⭐疇W☿䠿噖កㅣƦᕰ⦔䝰⫌°Ӱ⳷曰⾻୮砄䇇ၐ⩽๐⬂㛐⮠⼱⊁†ń㟬佰ᑉ塈眣塏旗灌࿐⥕㡈性㡌硊縤ፓ㏕硍澒৓ฮŖ㣐๖㨠ᑍэ㑓㚲ӧͱ櫓ا傤昦翓ࡷ਷悢⋣摊塄␶ე倶媳౐䒓⑊⯴ᡎƄ摉ᥖᑉ摈ᑊダ ਴ᝲ⤌ᒴᔐ៸ᓠtᕘᔙ᧜䇘ᗠ᝭ϴᕝᤀᕰᘘᗇԴ䉤!ᯔᑓᢠČᝎ㠢ᡝ䍌ᗃ狌ៅᰌᔄᔌឪᡪᯥ时ᬉ媫䕟Řॸ壿֠͞Б㯉ᣨ䋔ᖥ䒤䌀ᝯ枒᥄䃨ʃ㦑ᦢᓟ枴䆢ᜢᒢᛏ旊ݏ⧶᧪ᦵᡢᝢ䅴ᛊ᫢២ᙜᜎȘ䏨磂ᙠᘗ✀㢂ᖂᒹ᪲᛭ᤋ昂᠂ᜅᧀɧ寥栒ᜉ嫊᫙ĭ孳ᤩ嫙ǂ䬾ؘ䎳ڴ䇇୪ᔓ宠ᖤ䅨ᔪᔬ努᜺ᬀ抺ᤫ䌦ᨁ抋犦᫜≚ȦƋ᩠宯捜⊪ᘻ♋牚᤾䇵䋨௨¨奬⡤ͯ梚þ傊ŅΏ挊̋爺hʉᡨw᫔嫷᫤òè壐嫋䆸磡÷㨡⩚ឦᦒ戦᤽悟ů䥟̐ᦰᜢ࠺Κᝥᬚᕘ⛾䀦ᔦᕐ墦ᑁ°ʹ姜楦ᝄℾ枌㦥壛壍寅ᤪᜂᙀĪᔯ᭍ᮊ⟋䕫刯ᦍᦏЯ㤚ͷԱᮖ䅙Ʌ᭄͆㰍ᤆĽ͢ᝏ斸̮ᝪ嫊ᰖɦ䆕夡αɴ˜ី㫡娾⬂⤜៑梖ᕶᘰ勖ᖒᘁ斎ᙸڣௐᕫ厼৳嫊ᦲ䐜৉ᣜ᜻卪᠞ᨤᔀᝒᛰ杇壀ƍ姁░᤾ᔄᕲଅᯐ(ϥ暞ᜪត⪾ᕻ玾ᘡ᩾ᘐξᔿ᥎䙞ᓀ䄣ᤞᛶᔞᙸд⏥敗䄪㧓媈ĒǪ孞ݾឿ孜䁬=̡᝙˱᧷嬲ñڅ珯奿͘䆁ᖤᚯࡤᐠ᥸ᤠ᫡榶楆ᚪ䍫ᰟᥗ䅋珋烖ÅhϠÜ䎿姉磉摾ᢏģᩁᛶᙁᕏ搥ᬄ笌ᛶᯒѩᗳ夗曁ᓿߎнǰᜀ㥠Ř䏅᭩ᔿ⛶ᒉᝠ䕍朞㯥有ᖷ孴䗩᜕ᮏ⯊ᙴγ᫈㢡ᑒᕨᐹᗝ揊ᗯ勦ᙻℊគ∊ᕞ䇵䈺᜾`塹狆憺ឆ˒䂳hźᙀዺ᠑䉦ᕚᒙ.㋚៭⃆ᙏφផ䛾䈚ឆᗧᨦᜦᛤʦᘶᑦ៵⢶ᛠᨠঊᐡƨ⩆មქᖚᔚᙅᑨĆᛅៅឦᚣ㫲殅ᑗ᥎䚏ǉᘰ勹ᛶ᛹᠄᛹ᤲ០䜈戄ᖁ᭴䑵㫸ᜄ䄨ᓘᙎԞ/暠ĕᘢ狟ᡱᕟॱ᜺䧇⭤ᙕ䋤ᔚϤᐥ妈ᙵ䄈ᛄᙤㅅɭᨿ枇‮䋔ᆑᯌᔉ摭ᕁ夕ᒕᕖᑯ䕫冽᝙ᨕᓋ㠭ᙿ͢ᒭᕨᒽប᜾⯨ᓸᥤ៭⇈ᗿ䂈ᛍᙄ៍ᝄᓶ㪍ᔞ㎍ᘮᜍᒦ怮䐑ᨽណᚲ杽ᕁ妌ួᖐ╯⛶ᡃᓽᖏࠕᚴᘭ᝘ᖥŝᔤᓤ䃝ᚅ狨ᛃ⨟梋栶⊝ᙔ壤ᔝᗤᑄᔾ䅄ᘺ㤣ᚲᦍᗙ禣៎ɖcទᯩ簜ᓣᑩ櫃៣ᕙᩩᕫ偃᜕ៃᗽᚃᑝᝪ嬃ᖭᒠ3ᜥ䤳ឹ⡸᭸ᮘ᎝ᕞ䌝ᝪǍᙲ䂍ᙓᒣᝓᖙ᫓ᘍᒅᠽᒹᠢᔉ攫ᛔጅᠠ9竁㘵竃䶴ַ៊⶷ⶶ涶Z燘ʻ㟸㻺䠣ᒷ嵙ᥙ䠠ᶴ涷㦶ㄺ綶涵ᡳ模䰡䰠勸噣㡅◰䎵䎵っњအ㕣ۻ⎵滺絛⥉Ꮇε夺爸⎷ᆵ⎴㎷߹掷 ᶠ惺夻Ꮆ商璃ஷ厷ሢ㻦碡‣笶㎷ၢ⺷៊夺⮵岣⮶段玷抶㔢ஷ䡱᮵⮵Ს宴㏺䦄箴宵箵ჹ᮷୘〢殶儹㎷ᬶ᮶刣ሣ䞵宷窻အ㮷䃑䞵狘➴䮶欵垷У笴⮶巢➴嚻➴᮶パ᮷瞵ड឴ஶᎵ枵侵ቛ㤶ဢ侶ೂ瞶犺侵挻䉘䞵殶⎶枷ሢ䒥徴殷侷玴垵橠徵ᴸጻ箶爐爷u䗤䞷η医䎷段堆᮶恶掴㮷掵㢢Ꮅၷ棸⁶恵ᡳ┣㈠嬢᩠〢ѡჅ➷恷शヒ灷灷Сࡷ羴偶⾷⓸⡶痡⡵Ѣ㞴爴ᡴࡷ⡴灵డᩢÑ䳠⾣⡴㾷㎷់┡㡷怠硶晧硷家灣ិۻѷ㡵䟻䑷ᡶ澵焆摶䑷摵ࢸ㡶犸呵怣硴䡶㾷䡴䑷㑶ᑶ⑵ᴡ桴惹㑴⑴޴┋䱷ᡵᡰ̵恵瑶璁汷ၵ⑴粸惹ᱶぴ甅汶汷汶Ѷヒሠ桴屵ẹ屴塶㱵ჺ労籴架ビ䉷ᱵᴣℴ惻≴㱵眇䉵ᡳ戠≷ྶ璂剴扵ڵ䊣扴䉵ትჹ抠Զྶ䡵㪷瑢ੴɵᴠᎷ⓻䩵ᑶ䦇䩶ᚸ橶瑶籴娰橷౵အ⩴惸搢婶ⱶㄹ㩷墡ᔥ倡剴ၶバߘ⩵ဢᶸ⠣๡⨠礡栣夡⨠呡㤢ᠡ㤡䆠但ٶ橴ךٵᡱ戣籚戠䔢ɘѶ≶璃㙶ሢ癷癵婵ⵢ玵డडᨡठ 䒩3䷭Œ⩠ǒ©Ǥ粩Œ© Ä䒡丼䒠㇪†ؠ䒠堽暠☠䒡⒠䒠!੤䂭恀ᘞᘆ䂕d䃜䁤䁘晤䀢㛢㙤䀠z焸爴掵厵㲵毩籵㶵⑖璎瀎ε璵細㉵岐★ড䨴ˠᙰ≠ᗖ䤖亜櫰Ϡ≠⃉ဠ喖✰ᮮ捆揠⛀≠➰≠䆀岐㜀ᬠ琅ㄆ摾狱獠㢡ᚰ爴橵䉵㰅յྎ⥀䩠ຮ燠慎⚵䎵嶙嗠㕵結䛱婵ဠ⾵⯠≠碠㠠䛱嬰䆀咠⭅䁵烰澵沑⍵㏠≠咠獙獠ᴠÆ≠ጠ岈岠䭠⑉ဠ宵ム屵灌र啵畵䛱ẵ圎嵵ヵ痁⣵㇡⵵䩵犰ჵ⩠ᤱㆵ⭰捵佀章卵獵嬠䳵獠䭵惁ဠ歵扰✰嬰֦⾵帀ᗖ狵Ӯ獠᝵ࢰ䫖㡵Æ㗠⃀併熦䷑恵彵ᷠ㛵獠õ⃆㛵㥵惵壵➥䒵毩⓵㕵ℸ░㮅䱌థ䐎櫖繩⬖炖嬖㐾㪦㏑澅ඖ䕵㱙栱⅑縡㐥㶦⑅奚㷞儐㶦圆䀁㔹ᨠ敶䠈椖⹎䷄
... [47098 more characters cut, run the example to see the whole response]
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
{"type":"response-file-analysis","format":"json","id":"1","results":{"parse":{"files":[{"parsed":"[1,1,1,6,7,0,\"expr\",false,\"x <- 1\"],[1,1,1,1,1,3,\"SYMBOL\",true,\"x\"],[1,1,1,1,3,7,\"expr\",false,\"x\"],[1,3,1,4,2,7,\"LEFT_ASSIGN\",true,\"<-\"],[1,6,1,6,4,5,\"NUM_CONST\",true,\"1\"],[1,6,1,6,5,7,\"expr\",false,\"1\"],[2,1,2,5,16,0,\"expr\",false,\"x + 1\"],[2,1,2,1,10,12,\"SYMBOL\",true,\"x\"],[2,1,2,1,12,16,\"expr\",false,\"x\"],[2,3,2,3,11,16,\"'+'\",true,\"+\"],[2,5,2,5,13,14,\"NUM_CONST\",true,\"1\"],[2,5,2,5,14,16,\"expr\",false,\"1\"]","filePath":"/tmp/tmp-5537-wsvoAswHtNTE-.R"}],".meta":{}},"normalize":{"ast":{"type":"RProject","files":[{"root":{"type":"RExpressionList","children":[{"type":"RBinaryOp","location":[1,3,1,4],"lhs":{"type":"RSymbol","location":[1,1,1,1],"content":"x","lexeme":"x","info":{"fullRange":[1,1,1,1],"adToks":[],"id":0,"parent":2,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-5537-wsvoAswHtNTE-.R"}},"rhs":{"location":[1,6,1,6],"lexeme":"1","info":{"fullRange":[1,6,1,6],"adToks":[],"id":1,"parent":2,"role":"bin-r","index":1,"nest":0,"file":"/tmp/tmp-5537-wsvoAswHtNTE-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,1,1,6],"adToks":[],"id":2,"parent":6,"nest":0,"file":"/tmp/tmp-5537-wsvoAswHtNTE-.R","index":0,"role":"el-c"}},{"type":"RBinaryOp","location":[2,3,2,3],"lhs":{"type":"RSymbol","location":[2,1,2,1],"content":"x","lexeme":"x","info":{"fullRange":[2,1,2,1],"adToks":[],"id":3,"parent":5,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-5537-wsvoAswHtNTE-.R"}},"rhs":{"location":[2,5,2,5],"lexeme":"1","info":{"fullRange":[2,5,2,5],"adToks":[],"id":4,"parent":5,"role":"bin-r","index":1,"nest":0,"file":"/tmp/tmp-5537-wsvoAswHtNTE-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"operator":"+","lexeme":"+","info":{"fullRange":[2,1,2,5],"adToks":[],"id":5,"parent":6,"nest":0,"file":"/tmp/tmp-5537-wsvoAswHtNTE-.R","index":1,"role":"el-c"}}],"info":{"adToks":[],"id":6,"nest":0,"file":"/tmp/tmp-5537-wsvoAswHtNTE-.R","role":"root","index":0}},"filePath":"/tmp/tmp-5537-wsvoAswHtNTE-.R"}],"info":{"id":7}},".meta":{}},"dataflow":{"unknownReferences":[],"in":[{"nodeId":2,"name":"<-","type":2},{"nodeId":5,"name":"+","type":2}],"out":[{"nodeId":0,"name":"x","type":4,"definedAt":2,"value":[1]}],"environment":{"level":0,"current":{"id":1557,"parent":"<BuiltInEnvironment>","memory":[["x",[{"nodeId":0,"name":"x","type":4,"definedAt":2,"value":[1]}]],["#sink:output",[{"nodeId":5,"name":"#sink:output","type":4,"definedAt":5,"cds":[]}]]],"globalEnv":true}},"graph":{"rootVertices":[1,0,2,3,4,5],"vertexInformation":[[1,{"tag":"value","id":1}],[0,{"tag":"vdef","id":0,"source":[1]}],[2,{"tag":"fcall","id":2,"name":"<-","onlyBuiltin":true,"args":[{"nodeId":0,"type":32},{"nodeId":1,"type":32}],"origin":["builtin:assign"]}],[3,{"tag":"use","id":3}],[4,{"tag":"value","id":4}],[5,{"tag":"fcall","id":5,"name":"+","onlyBuiltin":true,"args":[{"nodeId":3,"type":32},{"nodeId":4,"type":32}],"origin":["builtin:d"]}]],"edgeInformation":[[2,[[1,{"types":65}],[0,{"types":72}],["built-in:<-",{"types":5}],[3,{"types":4096}]]],[1,[[0,{"types":4096}]]],[0,[[2,{"types":4098}],[1,{"types":2}]]],[5,[[3,{"types":65}],[4,{"types":65}],["built-in:+",{"types":5}]]],[3,[[0,{"types":1}],[4,{"types":4096}]]],[4,[[5,{"types":4096}]]]],"_unknownSideEffects":[],"_ambientAccess":[[5,{"reads":["#options","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}]]},"entryPoint":2,"cfgEntry":1,"exitPoints":[{"type":0,"nodeId":5}],"hooks":[],".meta":{}}}}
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
{"type":"response-slice","id":"2","results":{"slice":{"timesHitThreshold":0,"result":[3,0,2,1],"slicedFor":[3,3],"freeNames":[],".meta":{}},"reconstruct":{"code":"x <- 1\nx","files":[{"path":"/tmp/tmp-5537-wsvoAswHtNTE-.R","code":"x <- 1\nx"}],"linesWithAutoSelected":0,".meta":{}}}}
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
{"type":"response-file-analysis","format":"json","id":"1","results":{"parse":{"files":[{"parsed":"[1,1,1,15,10,0,\"expr\",false,\"library(ggplot)\"],[1,1,1,7,1,3,\"SYMBOL_FUNCTION_CALL\",true,\"library\"],[1,1,1,7,3,10,\"expr\",false,\"library\"],[1,8,1,8,2,10,\"'('\",true,\"(\"],[1,9,1,14,4,6,\"SYMBOL\",true,\"ggplot\"],[1,9,1,14,6,10,\"expr\",false,\"ggplot\"],[1,15,1,15,5,10,\"')'\",true,\")\"],[2,1,2,14,23,0,\"expr\",false,\"library(dplyr)\"],[2,1,2,7,14,16,\"SYMBOL_FUNCTION_CALL\",true,\"library\"],[2,1,2,7,16,23,\"expr\",false,\"library\"],[2,8,2,8,15,23,\"'('\",true,\"(\"],[2,9,2,13,17,19,\"SYMBOL\",true,\"dplyr\"],[2,9,2,13,19,23,\"expr\",false,\"dplyr\"],[2,14,2,14,18,23,\"')'\",true,\")\"],[3,1,3,14,36,0,\"expr\",false,\"library(readr)\"],[3,1,3,7,27,29,\"SYMBOL_FUNCTION_CALL\",true,\"library\"],[3,1,3,7,29,36,\"expr\",false,\"library\"],[3,8,3,8,28,36,\"'('\",true,\"(\"],[3,9,3,13,30,32,\"SYMBOL\",true,\"readr\"],[3,9,3,13,32,36,\"expr\",false,\"readr\"],[3,14,3,14,31,36,\"')'\",true,\")\"],[5,1,5,25,42,-59,\"COMMENT\",true,\"# read data with read_csv\"],[6,1,6,28,59,0,\"expr\",false,\"data <- read_csv('data.csv')\"],[6,1,6,4,45,47,\"SYMBOL\",true,\"data\"],[6,1,6,4,47,59,\"expr\",false,\"data\"],[6,6,6,7,46,59,\"LEFT_ASSIGN\",true,\"<-\"],[6,9,6,28,57,59,\"expr\",false,\"read_csv('data.csv')\"],[6,9,6,16,48,50,\"SYMBOL_FUNCTION_CALL\",true,\"read_csv\"],[6,9,6,16,50,57,\"expr\",false,\"read_csv\"],[6,17,6,17,49,57,\"'('\",true,\"(\"],[6,18,6,27,51,53,\"STR_CONST\",true,\"'data.csv'\"],[6,18,6,27,53,57,\"expr\",false,\"'data.csv'\"],[6,28,6,28,52,57,\"')'\",true,\")\"],[7,1,7,30,76,0,\"expr\",false,\"data2 <- read_csv('data2.csv')\"],[7,1,7,5,62,64,\"SYMBOL\",true,\"data2\"],[7,1,7,5,64,76,\"expr\",false,\"data2\"],[7,7,7,8,63,76,\"LEFT_ASSIGN\",true,\"<-\"],[7,10,7,30,74,76,\"expr\",false,\"read_csv('data2.csv')\"],[7,10,7,17,65,67,\"SYMBOL_FUNCTION_CALL\",true,\"read_csv\"],[7,10,7,17,67,74,\"expr\",false,\"read_csv\"],[7,18,7,18,66,74,\"'('\",true,\"(\"],[7,19,7,29,68,70,\"STR_CONST\",true,\"'data2.csv'\"],[7,19,7,29,70,74,\"expr\",false,\"'data2.csv'\"],[7,30,7,30,69,74,\"')'\",true,\")\"],[9,1,9,17,98,0,\"expr\",false,\"m <- mean(data$x)\"],[9,1,9,1,81,83,\"SYMBOL\",true,\"m\"],[9,1,9,1,83,98,\"expr\",false,\"m\"],[9,3,9,4,82,98,\"LEFT_ASSIGN\",true,\"<-\"],[9,6,9,17,96,98,\"expr\",false,\"mean(data$x)\"],[9,6,9,9,84,86,\"SYMBOL_FUNCTION_CALL\",true,\"mean\"],[9,6,9,9,86,96,\"expr\",false,\"mean\"],[9,10,9,10,85,96,\"'('\",true,\"(\"],[9,11,9,16,91,96,\"expr\",false,\"data$x\"],[9,11,9,14,87,89,\"SYMBOL\",true,\"data\"],[9,11,9,14,89,91,\"expr\",false,\"data\"],[9,15,9,15,88,91,\"'$'\",true,\"$\"],[9,16,9,16,90,91,\"SYMBOL\",true,\"x\"],[9,17,9,17,92,96,\"')'\",true,\")\"],[10,1,10,8,110,0,\"expr\",false,\"print(m)\"],[10,1,10,5,101,103,\"SYMBOL_FUNCTION_CALL\",true,\"print\"],[10,1,10,5,103,110,\"expr\",false,\"print\"],[10,6,10,6,102,110,\"'('\",true,\"(\"],[10,7,10,7,104,106,\"SYMBOL\",true,\"m\"],[10,7,10,7,106,110,\"expr\",false,\"m\"],[10,8,10,8,105,110,\"')'\",true,\")\"],[12,1,14,20,158,0,\"expr\",false,\"data %>%\\n\\tggplot(aes(x = x, y = y)) +\\n\\tgeom_point()\"],[12,1,13,33,149,158,\"expr\",false,\"data %>%\\n\\tggplot(aes(x = x, y = y))\"],[12,1,12,4,116,118,\"SYMBOL\",true,\"data\"],[12,1,12,4,118,149,\"expr\",false,\"data\"],[12,6,12,8,117,149,\"SPECIAL\",true,\"%>%\"],[13,9,13,33,147,149,\"expr\",false,\"ggplot(aes(x = x, y = y))\"],[13,9,13,14,120,122,\"SYMBOL_FUNCTION_CALL\",true,\"ggplot\"],[13,9,13,14,122,147,\"expr\",false,\"ggplot\"],[13,15,13,15,121,147,\"'('\",true,\"(\"],[13,16,13,32,142,147,\"expr\",false,\"aes(x = x, y = y)\"],[13,16,13,18,123,125,\"SYMBOL_FUNCTION_CALL\",true,\"aes\"],[13,16,13,18,125,142,\"expr\",false,\"aes\"],[13,19,13,19,124,142,\"'('\",true,\"(\"],[13,20,13,20,126,142,\"SYMBOL_SUB\",true,\"x\"],[13,22,13,22,127,142,\"EQ_SUB\",true,\"=\"],[13,24,13,24,128,130,\"SYMBOL\",true,\"x\"],[13,24,13,24,130,142,\"expr\",false,\"x\"],[13,25,13,25,129,142,\"','\",true,\",\"],[13,27,13,27,134,142,\"SYMBOL_SUB\",true,\"y\"],[13,29,13,29,135,142,\"EQ_SUB\",true,\"=\"],[13,31,13,31,136,138,\"SYMBOL\",true,\"y\"],[13,31,13,31,138,142,\"expr\",false,\"y\"],[13,32,13,32,137,142,\"')'\",true,\")\"],[13,33,13,33,143,147,\"')'\",true,\")\"],[13,35,13,35,148,158,\"'+'\",true,\"+\"],[14,9,14,20,156,158,\"expr\",false,\"geom_point()\"],[14,9,14,18,151,153,\"SYMBOL_FUNCTION_CALL\",true,\"geom_point\"],[14,9,14,18,153,156,\"expr\",false,\"geom_point\"],[14,19,14,19,152,156,\"'('\",true,\"(\"],[14,20,14,20,154,156,\"')'\",true,\")\"],[16,1,16,22,184,0,\"expr\",false,\"plot(data2$x, data2$y)\"],[16,1,16,4,163,165,\"SYMBOL_FUNCTION_CALL\",true,\"plot\"],[16,1,16,4,165,184,\"expr\",false,\"plot\"],[16,5,16,5,164,184,\"'('\",true,\"(\"],[16,6,16,12,170,184,\"expr\",false,\"data2$x\"],[16,6,16,10,166,168,\"SYMBOL\",true,\"data2\"],[16,6,16,10,168,170,\"expr\",false,\"data2\"],[16,11,16,11,167,170,\"'$'\",true,\"$\"],[16,12,16,12,169,170,\"SYMBOL\",true,\"x\"],[16,13,16,13,171,184,\"','\",true,\",\"],[16,15,16,21,179,184,\"expr\",false,\"data2$y\"],[16,15,16,19,175,177,\"SYMBOL\",true,\"data2\"],[16,15,16,19,177,179,\"expr\",false,\"data2\"],[16,20,16,20,176,179,\"'$'\",true,\"$\"],[16,21,16,21,178,179,\"SYMBOL\",true,\"y\"],[16,22,16,22,180,184,\"')'\",true,\")\"],[17,1,17,24,209,0,\"expr\",false,\"points(data2$x, data2$y)\"],[17,1,17,6,188,190,\"SYMBOL_FUNCTION_CALL\",true,\"points\"],[17,1,17,6,190,209,\"expr\",false,\"points\"],[17,7,17,7,189,209,\"'('\",true,\"(\"],[17,8,17,14,195,209,\"expr\",false,\"data2$x\"],[17,8,17,12,191,193,\"SYMBOL\",true,\"data2\"],[17,8,17,12,193,195,\"expr\",false,\"data2\"],[17,13,17,13,192,195,\"'$'\",true,\"$\"],[17,14,17,14,194,195,\"SYMBOL\",true,\"x\"],[17,15,17,15,196,209,\"','\",true,\",\"],[17,17,17,23,204,209,\"expr\",false,\"data2$y\"],[17,17,17,21,200,202,\"SYMBOL\",true,\"data2\"],[17,17,17,21,202,204,\"expr\",false,\"data2\"],[17,22,17,22,201,204,\"'$'\",true,\"$\"],[17,23,17,23,203,204,\"SYMBOL\",true,\"y\"],[17,24,17,24,205,209,\"')'\",true,\")\"],[19,1,19,20,235,0,\"expr\",false,\"print(mean(data2$k))\"],[19,1,19,5,215,217,\"SYMBOL_FUNCTION_CALL\",true,\"print\"],[19,1,19,5,217,235,\"expr\",false,\"print\"],[19,6,19,6,216,235,\"'('\",true,\"(\"],[19,7,19,19,230,235,\"expr\",false,\"mean(data2$k)\"],[19,7,19,10,218,220,\"SYMBOL_FUNCTION_CALL\",true,\"mean\"],[19,7,19,10,220,230,\"expr\",false,\"mean\"],[19,11,19,11,219,230,\"'('\",true,\"(\"],[19,12,19,18,225,230,\"expr\",false,\"data2$k\"],[19,12,19,16,221,223,\"SYMBOL\",true,\"data2\"],[19,12,19,16,223,225,\"expr\",false,\"data2\"],[19,17,19,17,222,225,\"'$'\",true,\"$\"],[19,18,19,18,224,225,\"SYMBOL\",true,\"k\"],[19,19,19,19,226,230,\"')'\",true,\")\"],[19,20,19,20,231,235,\"')'\",true,\")\"]","filePath":"/tmp/tmp-5537-D3jeoCnPVueP-.R"}],".meta":{}},"normalize":{"ast":{"type":"RProject","files":[{"root":{"type":"RExpressionList","children":[{"type":"RFunctionCall","named":true,"location":[1,1,1,7],"lexeme":"library","functionName":{"type":"RSymbol","location":[1,1,1,7],"content":"library","lexeme":"library","info":{"fullRange":[1,1,1,15],"adToks":[],"id":0,"parent":3,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-5537-D3jeoCnPVueP-.R"}},"arguments":[{"type":"RArgument","location":[1,9,1,14],"lexeme":"ggplot","value":{"type":"RSymbol","location":[1,9,1,14],"content":"ggplot","lexeme":"ggplot","info":{"fullRange":[1,9,1,14],"adToks":[],"id":1,"parent":2,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-5537-D3jeoCnPVueP-.R"}},"info":{"fullRange":[1,9,1,14],"adToks":[],"id":2,"parent":3,"nest":0,"file":"/tmp/tmp-5537-D3jeoCnPVueP-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[1,1,1,15],"adToks":[],"id":3,"parent":90,"nest":0,"file":"/tmp/tmp-5537-D3jeoCnPVueP-.R","index":0,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[2,1,2,7],"lexeme":"library","functionName":{"type":"RSymbol","location":[2,1,2,7],"content":"library","lexeme":"library","info":{"fullRange":[2,1,2,14],"adToks":[],"id":4,"parent":7,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-5537-D3jeoCnPVueP-.R"}},"arguments":[{"type":"RArgument","location":[2,9,2,13],"lexeme":"dplyr","value":{"type":"RSymbol","location":[2,9,2,13],"content":"dplyr","lexeme":"dplyr","info":{"fullRange":[2,9,2,13],"adToks":[],"id":5,"parent":6,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-5537-D3jeoCnPVueP-.R"}},"info":{"fullRange":[2,9,2,13],"adToks":[],"id":6,"parent":7,"nest":0,"file":"/tmp/tmp-5537-D3jeoCnPVueP-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[2,1,2,14],"adToks":[],"id":7,"parent":90,"nest":0,"file":"/tmp/tmp-5537-D3jeoCnPVueP-.R","index":1,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[3,1,3,7],"lexeme":"library","functionName":{"type":"RSymbol","location":[3,1,3,7],"content":"library","lexeme":"library","info":{"fullRange":[3,1,3,14],"adToks":[],"id":8,"parent":11,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-5537-D3jeoCnPVueP-.R"}},"arguments":[{"type":"RArgument","location":[3,9,3,13],"lexeme":"readr","value":{"type":"RSymbol","location":[3,9,3,13],"content":"readr","lexeme":"readr","info":{"fullRange":[3,9,3,13],"adToks":[],"id":9,"parent":10,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-5537-D3jeoCnPVueP-.R"}},"info":{"fullRange":[3,9,3,13],"adToks":[],"id":10,"parent":11,"nest":0,"file":"/tmp/tmp-5537-D3jeoCnPVueP-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[3,1,3,14],"adToks":[],"id":11,"parent":90,"nest":0,"file":"/tmp/tmp-5537-D3jeoCnPVueP-.R","index":2,"role":"el-c"}},{"type":"RBinaryOp","location":[6,6,6,7],"lhs":{"type":"RSymbol","location":[6,1,6,4],"content":"data","lexeme":"data","info":{"fullRange":[6,1,6,4],"adToks":[],"id":12,"parent":17,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-5537-D3jeoCnPVueP-.R"}},"rhs":{"type":"RFunctionCall","named":true,"location":[6,9,6,16],"lexeme":"read_csv","functionName":{"type":"RSymbol","location":[6,9,6,16],"content":"read_csv","lexeme":"read_csv","info":{"fullRange":[6,9,6,28],"adToks":[],"id":13,"parent":16,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-5537-D3jeoCnPVueP-.R"}},"arguments":[{"type":"RArgument","location":[6,18,6,27],"lexeme":"'data.csv'","value":{"type":"RString","location":[6,18,6,27],"content":{"str":"data.csv","quotes":"'"},"lexeme":"'data.csv'","info":{"fullRange":[6,18,6,27],"adToks":[],"id":14,"parent":15,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-5537-D3jeoCnPVueP-.R"}},"info":{"fullRange":[6,18,6,27],"adToks":[],"id":15,"parent":16,"nest":0,"file":"/tmp/tmp-5537-D3jeoCnPVueP-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[6,9,6,28],"adToks":[],"id":16,"parent":17,"nest":0,"file":"/tmp/tmp-5537-D3jeoCnPVueP-.R","index":1,"role":"bin-r"}},"operator":"<-","lexeme":"<-","info":{"fullRange":[6,1,6,28],"adToks":[{"type":"RComment","location":[5,1,5,25],"lexeme":"# read data with read_csv","info":{"fullRange":[6,1,6,28],"adToks":[]}}],"id":17,"parent":90,"nest":0,"file":"/tmp/tmp-5537-D3jeoCnPVueP-.R","index":3,"role":"el-c"}},{"type":"RBinaryOp","location":[7,7,7,8],"lhs":{"type":"RSymbol","location":[7,1,7,5],"content":"data2","lexeme":"data2","info":{"fullRange":[7,1,7,5],"adToks":[],"id":18,"parent":23,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-5537-D3jeoCnPVueP-.R"}},"rhs":{"type":"RFunctionCall","named":true,"location":[7,10,7,17],"lexeme":"read_csv","functionName":{"type":"RSymbol","location":[7,10,7,17],"content":"read_csv","lexeme":"read_csv","info":{"fullRange":[7,10,7,30],"adToks":[],"id":19,"parent":22,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-5537-D3jeoCnPVueP-.R"}},"arguments":[{"type":"RArgument","location":[7,19,7,29],"lexeme":"'data2.csv'","value":{"type":"RString","location":[7,19,7,29],"content":{"str":"data2.csv","quotes":"'"},"lexeme":"'data2.csv'","info":{"fullRange":[7,19,7,29],"adToks":[],"id":20,"parent":21,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-5537-D3jeoCnPVueP-.R"}},"info":{"fullRange":[7,19,7,29],"adToks":[],"id":21,"parent":22,"nest":0,"file":"/tmp/tmp-5537-D3jeoCnPVueP-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[7,10,7,30],"adToks":[],"id":22,"parent":23,"nest":0,"file":"/tmp/tmp-5537-D3jeoCnPVueP-.R","index":1,"role":"bin-r"}},"operator":"<-","lexeme":"<-","info":{"fullRange":[7,1,7,30],"adToks":[],"id":23,"parent":90,"nest":0,"file":"/tmp/tmp-5537-D3jeoCnPVueP-.R","index":4,"role":"el-c"}},{"type":"RBinaryOp","location":[9,3,9,4],"lhs":{"type":"RSymbol","location":[9,1,9,1],"content":"m","lexeme":"m","info":{"fullRange":[9,1,9,1],"adToks":[],"id":24,"parent":32,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-5537-D3jeoCnPVueP-.R"}},"rhs":{"type":"RFunctionCall","named":true,"location":[9,6,9,9],"lexeme":"mean","functionName":{"type":"RSymbol","location":[9,6,9,9],"content":"mean","lexeme":"mean","info":{"fullRange":[9,6,9,17],"adToks":[],"id":25,"parent":31,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-5537-D3jeoCnPVueP-.R"}},"arguments":[{"type":"RArgument","location":[9,11,9,16],"lexeme":"data$x","value":{"type":"RAccess","location":[9,15,9,15],"lexeme":"$","accessed":{"type":"RSymbol","location":[9,11,9,14],"content":"data","lexeme":"data","info":{"fullRange":[9,11,9,14],"adToks":[],"id":26,"parent":29,"role":"acc","index":0,"nest":0,"file":"/tmp/tmp-5537-D3jeoCnPVueP-.R"}},"operator":"$","access":[{"type":"RArgument","location":[9,16,9,16],"lexeme":"x","value":{"type":"RSymbol","location":[9,16,9,16],"content":"x","lexeme":"x","info":{"fullRange":[9,16,9,16],"adToks":[],"id":27,"parent":28,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-5537-D3jeoCnPVueP-.R"}},"info":{"fullRange":[9,16,9,16],"adToks":[],"id":28,"parent":29,"nest":0,"file":"/tmp/tmp-5537-D3jeoCnPVueP-.R","index":1,"role":"idx-acc"}}],"info":{"fullRange":[9,11,9,16],"adToks":[],"id":29,"parent":30,"nest":0,"file":"/tmp/tmp-5537-D3jeoCnPVueP-.R","index":0,"role":"arg-v"}},"info":{"fullRange":[9,11,9,16],"adToks":[],"id":30,"parent":31,"nest":0,"file":"/tmp/tmp-5537-D3jeoCnPVueP-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[9,6,9,17],"adToks":[],"id":31,"parent":32,"nest":0,"file":"/tmp/tmp-5537-D3jeoCnPVueP-.R","index":1,"role":"bin-r"}},"operator":"<-","lexeme":"<-","info":{"fullRange":[9,1,9,17],"adToks":[],"id":32,"parent":90,"nest":0,"file":"/tmp/tmp-5537-D3jeoCnPVueP-.R","index":5,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[10,1,10,5],"lexeme":"print","functionName":{"type":"RSymbol","location":[10,1,10,5],"content":"print","lexeme":"print","info":{"fullRange":[10,1,10,8],"adToks":[],"id":33,"parent":36,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-5537-D3jeoCnPVueP-.R"}},"arguments":[{"type":"RArgument","location":[10,7,10,7],"lexeme":"m","value":{"type":"RSymbol","location":[10,7,10,7],"content":"m","lexeme":"m","info":{"fullRange":[10,7,10,7],"adToks":[],"id":34,"parent":35,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-5537-D3jeoCnPVueP-.R"}},"info":{"fullRange":[10,7,10,7],"adToks":[],"id":35,"parent":36,"nest":0,"file":"/tmp/tmp-5537-D3jeoCnPVueP-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[10,1,10,8],"adToks":[],"id":36,"parent":90,"nest":0,"file":"/tmp/tmp-5537-D3jeoCnPVueP-.R","index":6,"role":"el-c"}},{"type":"RBinaryOp","location":[13,35,13,35],"lhs":{"type":"RFunctionCall","named":true,"infixSpecial":true,"lexeme":"data %>%\n\tggplot(aes(x = x, y = y))","location":[12,6,12,8],"functionName":{"type":"RSymbol","location":[12,6,12,8],"lexeme":"%>%","content":"%>%","info":{"id":37,"parent":52,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-5537-D3jeoCnPVueP-.R"}},"arguments":[{"type":"RArgument","location":[12,1,12,4],"value":{"type":"RSymbol","location":[12,1,12,4],"content":"data","lexeme":"data","info":{"fullRange":[12,1,12,4],"adToks":[],"id":38,"parent":39,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-5537-D3jeoCnPVueP-.R"}},"lexeme":"data","info":{"id":39,"parent":52,"nest":0,"file":"/tmp/tmp-5537-D3jeoCnPVueP-.R","index":1,"role":"call-arg"}},{"type":"RArgument","location":[13,9,13,14],"value":{"type":"RFunctionCall","named":true,"location":[13,9,13,14],"lexeme":"ggplot","functionName":{"type":"RSymbol","location":[13,9,13,14],"content":"ggplot","lexeme":"ggplot","info":{"fullRange":[13,9,13,33],"adToks":[],"id":40,"parent":50,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-5537-D3jeoCnPVueP-.R"}},"arguments":[{"type":"RArgument","location":[13,16,13,32],"lexeme":"aes(x = x, y = y)","value":{"type":"RFunctionCall","named":true,"location":[13,16,13,18],"lexeme":"aes","functionName":{"type":"RSymbol","location":[13,16,13,18],"content":"aes","lexeme":"aes","info":{"fullRange":[13,16,13,32],"adToks":[],"id":41,"parent":48,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-5537-D3jeoCnPVueP-.R"}},"arguments":[{"type":"RArgument","location":[13,20,13,20],"lexeme":"x","name":{"type":"RSymbol","location":[13,20,13,20],"content":"x","lexeme":"x","info":{"fullRange":[13,20,13,20],"adToks":[],"id":42,"parent":44,"role":"arg-n","index":0,"nest":0,"file":"/tmp/tmp-5537-D3jeoCnPVueP-.R"}},"value":{"type":"RSymbol","location":[13,24,13,24],"content":"x","lexeme":"x","info":{"fullRange":[13,24,13,24],"adToks":[],"id":43,"parent":44,"role":"arg-v","index":1,"nest":0,"file":"/tmp/tmp-5537-D3jeoCnPVueP-.R"}},"info":{"fullRange":[13,20,13,20],"adToks":[],"id":44,"parent":48,"nest":0,"file":"/tmp/tmp-5537-D3jeoCnPVueP-.R","index":1,"role":"call-arg"}},{"type":"RArgument","location":[13,27,13,27],"lexeme":"y","name":{"type":"RSymbol","location":[13,27,13,27],"content":"y","lexeme":"y","info":{"fullRange":[13,27,13,27],"adToks":[],"id":45,"parent":47,"role":"arg-n","index":0,"nest":0,"file":"/tmp/tmp-5537-D3jeoCnPVueP-.R"}},"value":{"type":"RSymbol","location":[13,31,13,31],"content":"y","lexeme":"y","info":{"fullRange":[13,31,13,31],"adToks":[],"id":46,"parent":47,"role":"arg-v","index":1,"nest":0,"file":"/tmp/tmp-5537-D3jeoCnPVueP-.R"}},"info":{"fullRange":[13,27,13,27],"adToks":[],"id":47,"parent":48,"nest":0,"file":"/tmp/tmp-5537-D3jeoCnPVueP-.R","index":2,"role":"call-arg"}}],"info":{"fullRange":[13,16,13,32],"adToks":[],"id":48,"parent":49,"nest":0,"file":"/tmp/tmp-5537-D3jeoCnPVueP-.R","index":0,"role":"arg-v"}},"info":{"fullRange":[13,16,13,32],"adToks":[],"id":49,"parent":50,"nest":0,"file":"/tmp/tmp-5537-D3jeoCnPVueP-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[13,9,13,33],"adToks":[],"id":50,"parent":51,"nest":0,"file":"/tmp/tmp-5537-D3jeoCnPVueP-.R","index":0,"role":"arg-v"}},"lexeme":"ggplot","info":{"id":51,"parent":52,"nest":0,"file":"/tmp/tmp-5537-D3jeoCnPVueP-.R","index":2,"role":"call-arg"}}],"info":{"adToks":[],"id":52,"parent":55,"nest":0,"file":"/tmp/tmp-5537-D3jeoCnPVueP-.R","role":"bin-l"}},"rhs":{"type":"RFunctionCall","named":true,"location":[14,9,14,18],"lexeme":"geom_point","functionName":{"type":"RSymbol","location":[14,9,14,18],"content":"geom_point","lexeme":"geom_point","info":{"fullRange":[14,9,14,20],"adToks":[],"id":53,"parent":54,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-5537-D3jeoCnPVueP-.R"}},"arguments":[],"info":{"fullRange":[14,9,14,20],"adToks":[],"id":54,"parent":55,"nest":0,"file":"/tmp/tmp-5537-D3jeoCnPVueP-.R","index":1,"role":"bin-r"}},"operator":"+","lexeme":"+","info":{"fullRange":[12,1,14,20],"adToks":[],"id":55,"parent":90,"nest":0,"file":"/tmp/tmp-5537-D3jeoCnPVueP-.R","index":7,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[16,1,16,4],"lexeme":"plot","functionName":{"type":"RSymbol","location":[16,1,16,4],"content":"plot","lexeme":"plot","info":{"fullRange":[16,1,16,22],"adToks":[],"id":56,"parent":67,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-5537-D3jeoCnPVueP-.R"}},"arguments":[{"type":"RArgument","location":[16,6,16,12],"lexeme":"data2$x","value":{"type":"RAccess","location":[16,11,16,11],"lexeme":"$","accessed":{"type":"RSymbol","location":[16,6,16,10],"content":"data2","lexeme":"data2","info":{"fullRange":[16,6,16,10],"adToks":[],"id":57,"parent":60,"role":"acc","index":0,"nest":0,"fi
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
