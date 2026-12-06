_<span title="an overview of flowR's interface">Generated</span> from '[wiki-interface.ts](https://github.com/flowr-analysis/flowr/tree/main/src/documentation/wiki-interface.ts "src/documentation/wiki-interface.ts")' on 2026-12-06, 20:53:41 UTC (v2.17.21, R v4.5.0), do not edit directly._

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
Query: absint (4 ms)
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
{"type":"response-file-analysis","format":"json","id":"1","results":{"parse":{"files":[{"parsed":"[1,1,1,6,7,0,\"expr\",false,\"x <- 1\"],[1,1,1,1,1,3,\"SYMBOL\",true,\"x\"],[1,1,1,1,3,7,\"expr\",false,\"x\"],[1,3,1,4,2,7,\"LEFT_ASSIGN\",true,\"<-\"],[1,6,1,6,4,5,\"NUM_CONST\",true,\"1\"],[1,6,1,6,5,7,\"expr\",false,\"1\"],[2,1,2,5,16,0,\"expr\",false,\"x + 1\"],[2,1,2,1,10,12,\"SYMBOL\",true,\"x\"],[2,1,2,1,12,16,\"expr\",false,\"x\"],[2,3,2,3,11,16,\"'+'\",true,\"+\"],[2,5,2,5,13,14,\"NUM_CONST\",true,\"1\"],[2,5,2,5,14,16,\"expr\",false,\"1\"]","filePath":"/tmp/tmp-5735-xoLgb28hZtiX-.R"}],".meta":{}},"normalize":{"ast":{"type":"RProject","files":[{"root":{"type":"RExpressionList","children":[{"type":"RBinaryOp","location":[1,3,1,4],"lhs":{"type":"RSymbol","location":[1,1,1,1],"content":"x","lexeme":"x","info":{"fullRange":[1,1,1,1],"adToks":[],"id":0,"parent":2,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-5735-xoLgb28hZtiX-.R"}},"rhs":{"location":[1,6,1,6],"lexeme":"1","info":{"fullRange":[1,6,1,6],"adToks":[],"id":1,"parent":2,"role":"bin-r","index":1,"nest":0,"file":"/tmp/tmp-5735-xoLgb28hZtiX-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,1,1,6],"adToks":[],"id":2,"parent":6,"nest":0,"file":"/tmp/tmp-5735-xoLgb28hZtiX-.R","index":0,"role":"el-c"}},{"type":"RBinaryOp","location":[2,3,2,3],"lhs":{"type":"RSymbol","location":[2,1,2,1],"content":"x","lexeme":"x","info":{"fullRange":[2,1,2,1],"adToks":[],"id":3,"parent":5,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-5735-xoLgb28hZtiX-.R"}},"rhs":{"location":[2,5,2,5],"lexeme":"1","info":{"fullRange":[2,5,2,5],"adToks":[],"id":4,"parent":5,"role":"bin-r","index":1,"nest":0,"file":"/tmp/tmp-5735-xoLgb28hZtiX-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"operator":"+","lexeme":"+","info":{"fullRange":[2,1,2,5],"adToks":[],"id":5,"parent":6,"nest":0,"file":"/tmp/tmp-5735-xoLgb28hZtiX-.R","index":1,"role":"el-c"}}],"info":{"adToks":[],"id":6,"nest":0,"file":"/tmp/tmp-5735-xoLgb28hZtiX-.R","role":"root","index":0}},"filePath":"/tmp/tmp-5735-xoLgb28hZtiX-.R"}],"info":{"id":7}},".meta":{}},"dataflow":{"unknownReferences":[],"in":[{"nodeId":2,"name":"<-","type":2},{"nodeId":5,"name":"+","type":2}],"out":[{"nodeId":0,"name":"x","type":4,"definedAt":2,"value":[1]}],"environment":{"level":0,"current":{"id":1163,"parent":"<BuiltInEnvironment>","memory":[["x",[{"nodeId":0,"name":"x","type":4,"definedAt":2,"value":[1]}]],["#sink:output",[{"nodeId":5,"name":"#sink:output","type":4,"definedAt":5,"cds":[]}]]],"globalEnv":true}},"graph":{"rootVertices":[1,0,2,3,4,5],"vertexInformation":[[1,{"tag":"value","id":1}],[0,{"tag":"vdef","id":0,"source":[1]}],[2,{"tag":"fcall","id":2,"name":"<-","onlyBuiltin":true,"args":[{"nodeId":0,"type":32},{"nodeId":1,"type":32}],"origin":["builtin:assign"]}],[3,{"tag":"use","id":3}],[4,{"tag":"value","id":4}],[5,{"tag":"fcall","id":5,"name":"+","onlyBuiltin":true,"args":[{"nodeId":3,"type":32},{"nodeId":4,"type":32}],"origin":["builtin:d"]}]],"edgeInformation":[[2,[[1,{"types":65}],[0,{"types":72}],["built-in:<-",{"types":5}],[3,{"types":4096}]]],[1,[[0,{"types":4096}]]],[0,[[2,{"types":4098}],[1,{"types":2}]]],[5,[[3,{"types":65}],[4,{"types":65}],["built-in:+",{"types":5}]]],[3,[[0,{"types":1}],[4,{"types":4096}]]],[4,[[5,{"types":4096}]]]],"_unknownSideEffects":[],"_ambientAccess":[[5,{"reads":["#options","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}]]},"entryPoint":2,"cfgEntry":1,"exitPoints":[{"type":0,"nodeId":5}],"hooks":[],".meta":{}}}}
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
{"type":"response-file-analysis","format":"json","id":"1","cfg":{"graph":{"roots":[0,1,2,6,5,7,8,12,11,13,14,15,16,17,18,19,23,25,27,29,30,31],"vtxInfos":[[0,[2,0]],[1,[2,1]],[2,[2,2]],[6,[2,6]],[5,[2,5]],[7,[1,7]],[8,[2,8]],[12,[2,12]],[11,[2,11]],[13,[1,13]],[14,[2,14]],[15,[1,15]],[16,[2,16]],[17,[2,17]],[18,[2,18]],[19,[2,19]],[23,[2,23]],[25,[1,25]],[27,[2,27]],[29,[1,29]],[30,[2,30]],[31,[1,31]]],"bbChildren":[],"edgeInfos":[[2,[[6,{"id":15,"when":true}],[12,{"id":15,"when":false}]]],[0,[[1,0]]],[1,[[2,0]]],[7,[[8,0]]],[6,[[5,0]]],[5,[[7,0]]],[8,[[15,0]]],[15,[[17,0]]],[13,[[14,0]]],[12,[[11,0]]],[11,[[13,0]]],[14,[[15,0]]],[19,[[16,0]]],[18,[[19,0]]],[17,[[18,0]]],[25,[[27,0]]],[23,[[25,0]]],[29,[[30,0]]],[27,[[29,0]]],[30,[[16,0]]],[16,[[23,{"id":31,"when":true}],[31,{"id":31,"when":false}]]]],"mayHaveBasicBlocks":false},"entryPoints":[0],"exitPoints":[31],"returns":[],"breaks":[],"nexts":[]},"results":{"parse":{"files":[{"parsed":"[1,1,1,42,38,0,\"expr\",false,\"if(unknown > 0) { x <- 2 } else { x <- 5 }\"],[1,1,1,2,1,38,\"IF\",true,\"if\"],[1,3,1,3,2,38,\"'('\",true,\"(\"],[1,4,1,14,9,38,\"expr\",false,\"unknown > 0\"],[1,4,1,10,3,5,\"SYMBOL\",true,\"unknown\"],[1,4,1,10,5,9,\"expr\",false,\"unknown\"],[1,12,1,12,4,9,\"GT\",true,\">\"],[1,14,1,14,6,7,\"NUM_CONST\",true,\"0\"],[1,14,1,14,7,9,\"expr\",false,\"0\"],[1,15,1,15,8,38,\"')'\",true,\")\"],[1,17,1,26,22,38,\"expr\",false,\"{ x <- 2 }\"],[1,17,1,17,12,22,\"'{'\",true,\"{\"],[1,19,1,24,19,22,\"expr\",false,\"x <- 2\"],[1,19,1,19,13,15,\"SYMBOL\",true,\"x\"],[1,19,1,19,15,19,\"expr\",false,\"x\"],[1,21,1,22,14,19,\"LEFT_ASSIGN\",true,\"<-\"],[1,24,1,24,16,17,\"NUM_CONST\",true,\"2\"],[1,24,1,24,17,19,\"expr\",false,\"2\"],[1,26,1,26,18,22,\"'}'\",true,\"}\"],[1,28,1,31,23,38,\"ELSE\",true,\"else\"],[1,33,1,42,35,38,\"expr\",false,\"{ x <- 5 }\"],[1,33,1,33,25,35,\"'{'\",true,\"{\"],[1,35,1,40,32,35,\"expr\",false,\"x <- 5\"],[1,35,1,35,26,28,\"SYMBOL\",true,\"x\"],[1,35,1,35,28,32,\"expr\",false,\"x\"],[1,37,1,38,27,32,\"LEFT_ASSIGN\",true,\"<-\"],[1,40,1,40,29,30,\"NUM_CONST\",true,\"5\"],[1,40,1,40,30,32,\"expr\",false,\"5\"],[1,42,1,42,31,35,\"'}'\",true,\"}\"],[2,1,2,36,84,0,\"expr\",false,\"for(i in 1:x) { print(x); print(i) }\"],[2,1,2,3,41,84,\"FOR\",true,\"for\"],[2,4,2,13,53,84,\"forcond\",false,\"(i in 1:x)\"],[2,4,2,4,42,53,\"'('\",true,\"(\"],[2,5,2,5,43,53,\"SYMBOL\",true,\"i\"],[2,7,2,8,44,53,\"IN\",true,\"in\"],[2,10,2,12,51,53,\"expr\",false,\"1:x\"],[2,10,2,10,45,46,\"NUM_CONST\",true,\"1\"],[2,10,2,10,46,51,\"expr\",false,\"1\"],[2,11,2,11,47,51,\"':'\",true,\":\"],[2,12,2,12,48,50,\"SYMBOL\",true,\"x\"],[2,12,2,12,50,51,\"expr\",false,\"x\"],[2,13,2,13,49,53,\"')'\",true,\")\"],[2,15,2,36,81,84,\"expr\",false,\"{ print(x); print(i) }\"],[2,15,2,15,54,81,\"'{'\",true,\"{\"],[2,17,2,24,64,81,\"expr\",false,\"print(x)\"],[2,17,2,21,55,57,\"SYMBOL_FUNCTION_CALL\",true,\"print\"],[2,17,2,21,57,64,\"expr\",false,\"print\"],[2,22,2,22,56,64,\"'('\",true,\"(\"],[2,23,2,23,58,60,\"SYMBOL\",true,\"x\"],[2,23,2,23,60,64,\"expr\",false,\"x\"],[2,24,2,24,59,64,\"')'\",true,\")\"],[2,25,2,25,65,81,\"';'\",true,\";\"],[2,27,2,34,77,81,\"expr\",false,\"print(i)\"],[2,27,2,31,68,70,\"SYMBOL_FUNCTION_CALL\",true,\"print\"],[2,27,2,31,70,77,\"expr\",false,\"print\"],[2,32,2,32,69,77,\"'('\",true,\"(\"],[2,33,2,33,71,73,\"SYMBOL\",true,\"i\"],[2,33,2,33,73,77,\"expr\",false,\"i\"],[2,34,2,34,72,77,\"')'\",true,\")\"],[2,36,2,36,78,81,\"'}'\",true,\"}\"]","filePath":"/tmp/tmp-5735-3JHJ67UDncHB-.R"}],".meta":{}},"normalize":{"ast":{"type":"RProject","files":[{"root":{"type":"RExpressionList","children":[{"type":"RIfThenElse","condition":{"type":"RBinaryOp","location":[1,12,1,12],"lhs":{"type":"RSymbol","location":[1,4,1,10],"content":"unknown","lexeme":"unknown","info":{"fullRange":[1,4,1,10],"adToks":[],"id":0,"parent":2,"role":"bin-l","index":0,"nest":1,"file":"/tmp/tmp-5735-3JHJ67UDncHB-.R"}},"rhs":{"location":[1,14,1,14],"lexeme":"0","info":{"fullRange":[1,14,1,14],"adToks":[],"id":1,"parent":2,"role":"bin-r","index":1,"nest":1,"file":"/tmp/tmp-5735-3JHJ67UDncHB-.R"},"type":"RNumber","content":{"num":0,"complexNumber":false,"markedAsInt":false}},"operator":">","lexeme":">","info":{"fullRange":[1,4,1,14],"adToks":[],"id":2,"parent":15,"nest":1,"file":"/tmp/tmp-5735-3JHJ67UDncHB-.R","role":"if-c"}},"then":{"type":"RExpressionList","children":[{"type":"RBinaryOp","location":[1,21,1,22],"lhs":{"type":"RSymbol","location":[1,19,1,19],"content":"x","lexeme":"x","info":{"fullRange":[1,19,1,19],"adToks":[],"id":5,"parent":7,"role":"bin-l","index":0,"nest":1,"file":"/tmp/tmp-5735-3JHJ67UDncHB-.R"}},"rhs":{"location":[1,24,1,24],"lexeme":"2","info":{"fullRange":[1,24,1,24],"adToks":[],"id":6,"parent":7,"role":"bin-r","index":1,"nest":1,"file":"/tmp/tmp-5735-3JHJ67UDncHB-.R"},"type":"RNumber","content":{"num":2,"complexNumber":false,"markedAsInt":false}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,19,1,24],"adToks":[],"id":7,"parent":8,"nest":1,"file":"/tmp/tmp-5735-3JHJ67UDncHB-.R","index":0,"role":"el-c"}}],"grouping":[{"type":"RSymbol","location":[1,17,1,17],"content":"{","lexeme":"{","info":{"fullRange":[1,17,1,26],"adToks":[],"id":3,"parent":8,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-5735-3JHJ67UDncHB-.R"}},{"type":"RSymbol","location":[1,26,1,26],"content":"}","lexeme":"}","info":{"fullRange":[1,17,1,26],"adToks":[],"id":4,"parent":8,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-5735-3JHJ67UDncHB-.R"}}],"info":{"adToks":[],"id":8,"parent":15,"nest":1,"file":"/tmp/tmp-5735-3JHJ67UDncHB-.R","index":1,"role":"if-then"}},"location":[1,1,1,2],"lexeme":"if","info":{"fullRange":[1,1,1,42],"adToks":[],"id":15,"parent":32,"nest":1,"file":"/tmp/tmp-5735-3JHJ67UDncHB-.R","index":0,"role":"el-c"},"otherwise":{"type":"RExpressionList","children":[{"type":"RBinaryOp","location":[1,37,1,38],"lhs":{"type":"RSymbol","location":[1,35,1,35],"content":"x","lexeme":"x","info":{"fullRange":[1,35,1,35],"adToks":[],"id":11,"parent":13,"role":"bin-l","index":0,"nest":1,"file":"/tmp/tmp-5735-3JHJ67UDncHB-.R"}},"rhs":{"location":[1,40,1,40],"lexeme":"5","info":{"fullRange":[1,40,1,40],"adToks":[],"id":12,"parent":13,"role":"bin-r","index":1,"nest":1,"file":"/tmp/tmp-5735-3JHJ67UDncHB-.R"},"type":"RNumber","content":{"num":5,"complexNumber":false,"markedAsInt":false}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,35,1,40],"adToks":[],"id":13,"parent":14,"nest":1,"file":"/tmp/tmp-5735-3JHJ67UDncHB-.R","index":0,"role":"el-c"}}],"grouping":[{"type":"RSymbol","location":[1,33,1,33],"content":"{","lexeme":"{","info":{"fullRange":[1,33,1,42],"adToks":[],"id":9,"parent":14,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-5735-3JHJ67UDncHB-.R"}},{"type":"RSymbol","location":[1,42,1,42],"content":"}","lexeme":"}","info":{"fullRange":[1,33,1,42],"adToks":[],"id":10,"parent":14,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-5735-3JHJ67UDncHB-.R"}}],"info":{"adToks":[],"id":14,"parent":15,"nest":1,"file":"/tmp/tmp-5735-3JHJ67UDncHB-.R","index":2,"role":"if-other"}}},{"type":"RForLoop","variable":{"type":"RSymbol","location":[2,5,2,5],"content":"i","lexeme":"i","info":{"adToks":[],"id":16,"parent":31,"role":"for-var","index":0,"nest":1,"file":"/tmp/tmp-5735-3JHJ67UDncHB-.R"}},"vector":{"type":"RBinaryOp","location":[2,11,2,11],"lhs":{"location":[2,10,2,10],"lexeme":"1","info":{"fullRange":[2,10,2,10],"adToks":[],"id":17,"parent":19,"role":"bin-l","index":0,"nest":1,"file":"/tmp/tmp-5735-3JHJ67UDncHB-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"rhs":{"type":"RSymbol","location":[2,12,2,12],"content":"x","lexeme":"x","info":{"fullRange":[2,12,2,12],"adToks":[],"id":18,"parent":19,"role":"bin-r","index":1,"nest":1,"file":"/tmp/tmp-5735-3JHJ67UDncHB-.R"}},"operator":":","lexeme":":","info":{"fullRange":[2,10,2,12],"adToks":[],"id":19,"parent":31,"nest":1,"file":"/tmp/tmp-5735-3JHJ67UDncHB-.R","index":1,"role":"for-vec"}},"body":{"type":"RExpressionList","children":[{"type":"RFunctionCall","named":true,"location":[2,17,2,21],"lexeme":"print","functionName":{"type":"RSymbol","location":[2,17,2,21],"content":"print","lexeme":"print","info":{"fullRange":[2,17,2,24],"adToks":[],"id":22,"parent":25,"role":"call-name","index":0,"nest":1,"file":"/tmp/tmp-5735-3JHJ67UDncHB-.R"}},"arguments":[{"type":"RArgument","location":[2,23,2,23],"lexeme":"x","value":{"type":"RSymbol","location":[2,23,2,23],"content":"x","lexeme":"x","info":{"fullRange":[2,23,2,23],"adToks":[],"id":23,"parent":24,"role":"arg-v","index":0,"nest":1,"file":"/tmp/tmp-5735-3JHJ67UDncHB-.R"}},"info":{"fullRange":[2,23,2,23],"adToks":[],"id":24,"parent":25,"nest":1,"file":"/tmp/tmp-5735-3JHJ67UDncHB-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[2,17,2,24],"adToks":[],"id":25,"parent":30,"nest":1,"file":"/tmp/tmp-5735-3JHJ67UDncHB-.R","index":0,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[2,27,2,31],"lexeme":"print","functionName":{"type":"RSymbol","location":[2,27,2,31],"content":"print","lexeme":"print","info":{"fullRange":[2,27,2,34],"adToks":[],"id":26,"parent":29,"role":"call-name","index":0,"nest":1,"file":"/tmp/tmp-5735-3JHJ67UDncHB-.R"}},"arguments":[{"type":"RArgument","location":[2,33,2,33],"lexeme":"i","value":{"type":"RSymbol","location":[2,33,2,33],"content":"i","lexeme":"i","info":{"fullRange":[2,33,2,33],"adToks":[],"id":27,"parent":28,"role":"arg-v","index":0,"nest":1,"file":"/tmp/tmp-5735-3JHJ67UDncHB-.R"}},"info":{"fullRange":[2,33,2,33],"adToks":[],"id":28,"parent":29,"nest":1,"file":"/tmp/tmp-5735-3JHJ67UDncHB-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[2,27,2,34],"adToks":[],"id":29,"parent":30,"nest":1,"file":"/tmp/tmp-5735-3JHJ67UDncHB-.R","index":1,"role":"el-c"}}],"grouping":[{"type":"RSymbol","location":[2,15,2,15],"content":"{","lexeme":"{","info":{"fullRange":[2,15,2,36],"adToks":[],"id":20,"parent":30,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-5735-3JHJ67UDncHB-.R"}},{"type":"RSymbol","location":[2,36,2,36],"content":"}","lexeme":"}","info":{"fullRange":[2,15,2,36],"adToks":[],"id":21,"parent":30,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-5735-3JHJ67UDncHB-.R"}}],"info":{"adToks":[],"id":30,"parent":31,"nest":1,"file":"/tmp/tmp-5735-3JHJ67UDncHB-.R","index":2,"role":"for-b"}},"lexeme":"for","info":{"fullRange":[2,1,2,36],"adToks":[],"id":31,"parent":32,"nest":1,"file":"/tmp/tmp-5735-3JHJ67UDncHB-.R","index":1,"role":"el-c"},"location":[2,1,2,3]}],"info":{"adToks":[],"id":32,"nest":0,"file":"/tmp/tmp-5735-3JHJ67UDncHB-.R","role":"root","index":0}},"filePath":"/tmp/tmp-5735-3JHJ67UDncHB-.R"}],"info":{"id":33}},".meta":{}},"dataflow":{"unknownReferences":[],"in":[{"nodeId":15,"name":"if","type":2},{"nodeId":0,"name":"unknown","type":1024},{"nodeId":2,"name":">","type":2},{"nodeId":7,"name":"<-","cds":[{"id":15,"when":true}],"type":2},{"nodeId":13,"name":"<-","cds":[{"id":15,"when":false}],"type":2},{"nodeId":8,"name":"{","cds":[{"id":15,"when":true}],"type":2},{"nodeId":14,"name":"{","cds":[{"id":15,"when":false}],"type":2},{"nodeId":31,"name":"for","type":2},{"nodeId":19,"name":":","type":2},{"nodeId":25,"name":"print","type":2},{"nodeId":29,"name":"print","type":2}],"out":[{"nodeId":5,"name":"x","type":4,"definedAt":7,"cds":[{"id":15,"when":true}],"value":[6]},{"nodeId":11,"name":"x","type":4,"definedAt":13,"cds":[{"id":15,"when":false}],"value":[12]},{"nodeId":16,"name":"i","type":1}],"environment":{"level":0,"current":{"id":1191,"parent":"<BuiltInEnvironment>","memory":[["x",[{"nodeId":5,"name":"x","type":4,"definedAt":7,"cds":[{"id":15,"when":true}],"value":[6]},{"nodeId":11,"name":"x","type":4,"definedAt":13,"cds":[{"id":15,"when":false}],"value":[12]}]],["#sink:output",[{"nodeId":15,"name":"#sink:output","type":4,"definedAt":15,"cds":[]},{"nodeId":25,"name":"#sink:output","type":4,"definedAt":25,"cds":[]},{"nodeId":29,"name":"#sink:output","type":4,"definedAt":29,"cds":[]}]],["i",[{"nodeId":16,"name":"i","type":1,"definedAt":31,"value":[19],"iterated":true}]]],"globalEnv":true}},"graph":{"rootVertices":[0,1,2,6,5,7,8,12,11,13,14,15,16,17,18,19,23,25,27,29,30,31],"vertexInformation":[[0,{"tag":"use","id":0}],[1,{"tag":"value","id":1}],[2,{"tag":"fcall","id":2,"name":">","onlyBuiltin":true,"args":[{"nodeId":0,"type":32},{"nodeId":1,"type":32}],"origin":["builtin:d"]}],[6,{"tag":"value","id":6}],[5,{"tag":"vdef","id":5,"cds":[{"id":15,"when":true}],"source":[6]}],[7,{"tag":"fcall","id":7,"name":"<-","onlyBuiltin":true,"cds":[{"id":15,"when":true}],"args":[{"nodeId":5,"type":32},{"nodeId":6,"type":32}],"origin":["builtin:assign"]}],[8,{"tag":"fcall","id":8,"name":"{","onlyBuiltin":true,"cds":[{"id":15,"when":true}],"args":[{"nodeId":7,"type":32}],"origin":["builtin:el"]}],[12,{"tag":"value","id":12}],[11,{"tag":"vdef","id":11,"cds":[{"id":15,"when":false}],"source":[12]}],[13,{"tag":"fcall","id":13,"name":"<-","onlyBuiltin":true,"cds":[{"id":15,"when":false}],"args":[{"nodeId":11,"type":32},{"nodeId":12,"type":32}],"origin":["builtin:assign"]}],[14,{"tag":"fcall","id":14,"name":"{","onlyBuiltin":true,"cds":[{"id":15,"when":false}],"args":[{"nodeId":13,"type":32}],"origin":["builtin:el"]}],[15,{"tag":"fcall","id":15,"name":"if","onlyBuiltin":true,"args":[{"nodeId":2,"type":32},{"nodeId":8,"type":32},{"nodeId":14,"type":32}],"origin":["builtin:ite"]}],[16,{"tag":"vdef","id":16,"source":[19]}],[17,{"tag":"value","id":17}],[18,{"tag":"use","id":18}],[19,{"tag":"fcall","id":19,"name":":","onlyBuiltin":true,"args":[{"nodeId":17,"type":32},{"nodeId":18,"type":32}],"origin":["builtin:d"]}],[23,{"tag":"use","id":23,"cds":[{"id":31,"when":true}]}],[25,{"tag":"fcall","id":25,"name":"print","onlyBuiltin":true,"cds":[{"id":31,"when":true}],"args":[{"nodeId":23,"type":32}],"origin":["builtin:d"]}],[27,{"tag":"use","id":27,"cds":[{"id":31,"when":true}]}],[29,{"tag":"fcall","id":29,"name":"print","onlyBuiltin":true,"cds":[{"id":31,"when":true}],"args":[{"nodeId":27,"type":32}],"origin":["builtin:d"]}],[30,{"tag":"fcall","id":30,"name":"{","onlyBuiltin":true,"cds":[{"id":31,"when":true}],"args":[{"nodeId":25,"type":32},{"nodeId":29,"type":32}],"origin":["builtin:el"]}],[31,{"tag":"fcall","id":31,"name":"for","onlyBuiltin":true,"args":[{"nodeId":16,"type":32},{"nodeId":19,"type":32},{"nodeId":30,"type":32}],"origin":["builtin:fl"]}]],"edgeInformation":[[2,[[0,{"types":65}],[1,{"types":65}],[6,{"types":8192,"cd":{"id":15,"when":true}}],[12,{"types":8192,"cd":{"id":15,"when":false}}],["built-in:>",{"types":5}]]],[0,[[1,{"types":4096}]]],[1,[[2,{"types":4096}]]],[7,[[6,{"types":65}],[5,{"types":72}],["built-in:<-",{"types":5}],[8,{"types":4096}]]],[6,[[5,{"types":4096}]]],[5,[[7,{"types":4098}],[6,{"types":2}]]],[8,[[7,{"types":72}],["built-in:{",{"types":5}],[15,{"types":4096}]]],[15,[[8,{"types":72}],[14,{"types":72}],[2,{"types":65}],["built-in:if",{"types":5}],[17,{"types":4096}]]],[13,[[12,{"types":65}],[11,{"types":72}],["built-in:<-",{"types":5}],[14,{"types":4096}]]],[12,[[11,{"types":4096}]]],[11,[[13,{"types":4098}],[12,{"types":2}]]],[14,[[13,{"types":72}],["built-in:{",{"types":5}],[15,{"types":4096}]]],[19,[[17,{"types":65}],[18,{"types":65}],[16,{"types":4096}],["built-in::",{"types":5}]]],[18,[[5,{"types":1}],[11,{"types":1}],[19,{"types":4096}]]],[17,[[18,{"types":4096}]]],[25,[[23,{"types":73}],["built-in:print",{"types":5}],[27,{"types":4096}]]],[23,[[5,{"types":1}],[11,{"types":1}],[25,{"types":4096}]]],[29,[[27,{"types":73}],["built-in:print",{"types":5}],[30,{"types":4096}]]],[27,[[16,{"types":1}],[29,{"types":4096}]]],[30,[[25,{"types":64}],[29,{"types":72}],["built-in:{",{"types":5}],[16,{"types":4096}]]],[16,[[19,{"types":2}],[23,{"types":8192,"cd":{"id":31,"when":true}}],[31,{"types":8192,"cd":{"id":31,"when":false}}]]],[31,[[16,{"types":64}],[19,{"types":65}],[30,{"types":320}],["built-in:for",{"types":5}]]]],"_unknownSideEffects":[],"_ambientAccess":[[15,{"reads":["#options","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}],[25,{"reads":["#option:digits","#option:width","#option:max.print","#option:digits.secs","#option:useFancyQuotes","#option:scipen","#option:OutDec","#option:*","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}],[29,{"reads":["#options","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}]]},"entryPoint":15,"cfgEntry":0,"exitPoints":[{"type":0,"nodeId":31}],"hooks":[],".meta":{}}}}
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
{"type":"response-file-analysis","format":"compact","id":"1","cfg":"ᯡ࡙䂼ࢀܠ墠⹰ₛ⨢灓䤦栱䀭&℡ᤨ೨‶™堥樲Wؠ㰤䠧〬檧ᅎŢ尵礻ᬅᜲ╌⋈夥峴獊嗳䧊彬⢳ʰfጡ䊐Ōlဢ䲙獑җ㘱瞠傱▊祵ᄨ咸䕍ᖳ䮦嗵㢔ᤉ㛎άᜀג䀢㰠ተ噧0䨫րٔᓺ僪ö⅞ᐭ䬱怫熆㢀⃒*呋བ༲⻱拐挗笧䉬ᙇؠᗢϧ玑ᥙℋ⹌ṧܴ眱䋴  ","results":"ᯡࠣ䄬Ԁ朥ᢠ⹰ڀ■㚑䤦檲ⲐŒ≎ĸó⻀ᬵǸ吠拀ຨ㠠禥Ꮚᐰᨀ㢦瀠‣怫₱⧠ᝪ劭᫺⨡䲂ƴŔƄ¤ȄȠ峀˙憮牲凃㮓✾㸢䉧溔㤦⫋㗈L⨠ጳ౬怪ဣࠠ吡稠䄽ຠበเβ嫹籡㉮唦㴵᱀૦ᗨˈ඲â፼仂⃎晀吮㥳䰚呕睎⽟аⱊᔁ甥⏈兕ਦᬧ䲛敔Ⲱͳ敫玱畖Դ㎿Ⲏ㔊瀍吮❔ٕ垤柺㹃㻲䒦椾†犍倅㦩嬻䛈声←厯⩔ⵖ䏁᭸崹䰸㥍憅䱩玭፿ᯄ偬ₔଠH₶\"晠ȉᘠ᛬φᥒᕱ䓱⩒╅Ө扏ဧ⧠.⽖ᓰ搠ᴠӂ!㻪ࠪ⿅悶ЩԢⲈ㵍!氠獄ʯ៪吰཰Ϲ℔炭!㰰搨ġ䅌䵨ঀŜ恇␣ᚲ偫‥㎠æ瞙剮愐倰㦏㮽澏噡䮂㇖̣⅍㵹䚣㪩ㄅᦦჀ㠾嬼窝㽬咇毀⽩䘢ቐ䭸ㅮ晋䑐⛅ҵ౅Ꭲ⟋哮䘏删⍫⌢淖ᶼ漢烰䫐杙㎷਑ד懡⫒ᮤ⠊⡫⏲䃸ᠬٱȺ仵פ呡䑤勰͹ߘውՂႌ㠺ý၈䈡͌٠➝⍀枓⿋࠾Ң罝ⶢ፿洺椦⓫僶⻪㦎⟨ց♈▉❊䶓┢ܯ⫻宍⃛㬪佣笽柚ူŢཝⲚ侓榛⼣⮛椞䄙ί漚㾏浡罒柊ፀሥ綐ៈ摈໦患梠ⓤၸ罈榡綆↤奖⇩㤾⿩ձ⹊╹⃋䶄捺爻ख़悅Ẋ垉ဧᵝ⤇൷ᦊ᥌෠᳇᳆ၷ侀䁻┠弲ર恬䵅ၐ婤䁫Ⰹ‪ⶉ䡹ෛ㡽栋㌈ᇤ侇⚘⽋掚ផࡇ䵧洙彜نē⡠㲦ƉᄘᏆ䂶ῇ瓌ᲆ烓ၦⴂዅ愍ᰧ❟✠〹ظᕓ◈䜶᭻歈ࣻᮓ╧李殡㹣䧃笪᱘匵噚➉歛⣮枠ນ䋙圯ᗙ㛆᠈ར姤䬎ṵ磻宓᜺屇欎棶ႍॄ㲺䥗㪰Æ⃑囄Ⴎ兖傾庥竃Ꭶ䴜ᆅऋᲷ䣁樣㚺ᯔⅥ䣦猆᫧壯媣㻾ᮛ䧁䑅櫱ᴧ㾐䄬ዤԭ擐ᄤ岰̧䚭Წ僽ᚦ᤬㶤䳜Ẇ࣋ቦ洅怉ʩ洆୧叮䁏Ὠ粰૛精໎㗰姓䵨崷ࡸ弶ፄ嚈勔冴䊰ැ狜噣嶯屷槒壭纥䋮ǖヴ㧄Ԭ媾㛶㔄ᗵ甔㦦㇙㑖燅ガพ㋤曙僖㽂刊檱ᘿ؏挿䘘界೐࿵㈙㱕燙♥⛒༺⎁㟊唘Ჷ⎒╩⮹しㆥ㉗爜睮䯄ࣣኵ⛈㕄揋畃␛ጂŨ‴૸߃ㄕఅ㓗廃ᔀਬ珫ᢃౡ慹ⳍⰹ䧟့呀㕐⫋⧱श䗉㘏砅޿畖算犔倄咶䎁িǟ堚㪥僟᯲ቛበ⺋̈ࢤ㛦◭!嶤໢ᝂ䉊㧇ᙌୠ⃧哊䏌‫Ð⚊恸ヸᐢ䥤攠⿬㐱ˡ惪ᶸ㊘⚤烸☤墘喨㵥䅨಩慵⨉᫱㴾̀ࠠ_Ӣ䃄ིࢢᔆ䪣窦ᕗྤѬ䐊∤⣿ᄂ㐬廀֍⤪-آ抡䋚㗓ႁʢဥ䳫殠牆⍸ࡀ⊯竰摤⡅␀哄ᳫী⊫䰭ۣ⁑ĳʨ穒擐ط哑ង䎴ၸ\"㤈ᓳኰ♿డ䂋◨砶̜ᆡ媯⤰ᢡᒦ厺-幘佔৪琨ӈ矮?哅瑡䙈拆礏㙱旂㤊ሡᩝͲݥ䪅䐈敪×ᝠ㌾a䘠ⅎ䇲≪岌䖐᬴吪ƀ⪭熐İጴᄖ℅ᕄ❤汯㮇⟑墷ⷸ熮 ᇿ䋫ᙇ⼬䕜烒๿䪴㶌犈པ忿ᣨὑ╋〺ぎ࠻ᆁ㾱զ映Ůஞ㰴怠ទˀძ㓬ࠫ穌▉ੰીᠴ⑔ɤ䔬堩Ӑ䭡ဪ⃸ስᖼ䗹॑І␤塂拞焵纅䜓⑊絠ఆ⬸ᓑъ礫扄䭢䂄໫竫綈䮣ນ割㔁䒯⌵羹ᗮፊ狇⠶䪢䀲᠞ᤠ~᧎䫹⼌⨾Ⱖ俼䪶䩝ॵ๵嘀ⷌᨧⵔᱱઘ偫忱☆㫲洤熀㥌エ̔ᰡ儼兩峈㦙⣷Ë柜僉㩝✙⠵㓼ᗊዋ௭ུ壜嘺籏⋉➌⥸啽䳊䒭⩐ͷᵎ㒂介㫂桕削N勊‮娻㢹涟㣑ᒤ嫻ᙊ፥繆噸奤㩲嫵摶ʚ畄㫿ㅪ櫺甥坚Ở檷㯶᷊倴繋窙⦠बₔ嶺ሶ棙㊰榅ᇠҠ⼍檅ᐤ攳䨸ᆭ䮃㬔禁∰䶉紞⵭侱䷂傫䷑撡␵፳㙢旆䊪浥ᡔ䕈娪悓ୋ⟷睬Ⱦ夢ኹŅ㉱┰㵄㓎䨹㶉ᦓ嫲僗㊸ԅ磶ᇟ咻⮠獖䮘垡哈漝⡵⓲畛ᏻ櫖ኀ旔磻㑊䔋礶坕᧸⸓做䯔㮽ⶖԜ䶎埌⩝氕㽧䍡厈ဴᰏ㨣労㚞崻䛛桭♜礢刓פڞ㭖㕺ඩ洍熲步乞⵮᪪ʖ室旭䭻丶棯㛊歀ްక嬳࿐㮪ڕᶚ䢖懖䧳⨽㥙嶑㓇ấ㰜籬ᔂ瘤⼍抣瀕揺㸇傹្枏㼗㌓盞簏㝺ῃ⭘掖ׇ㹱䡀⠖㬙僨↑䂀㔠⣐͉嫦ຝ䛜筴℉ᕡ䜿糈⦥᧪䎅岦灭㟜旕㬏喵溹暜ᮻ䉕㇤㵫㓞䫶䯲⣫᝱离㗞宠㹱ᰖ㮓ຊͤ罗峤丙嬎盾椳坕篁㱺⦒㬝˶宁⾎潥斵Ძ滾叹㱷㮋ڐ炶༞䲦墉᧨溭パ㏿嶇綖暠檎澢ㄥ盾Ћ⬫䥝Έㅻ⮟䜞積筬渆眾線㴓⻶柑㣇发˧ⰽ勴璅员榼婫仺朥㕎⤓ڔ瞬佹瑨؊廂揋߸厭㦈濜᡺气ᤂ̒勅㬑寓㓲ᕟᨗ⪾㜰洯ᛢඍ翨涣斗亚孪翗㢐瘨汓䎅ᒎ⤼帇烃晾䪗㌻Ԅ漳㒾⛻潭柺现㾍ᚙ஢〮唖㝳皾䇴乒㩹h㾷撜帐綼檋ᜥ悦划岃悉暃恓⍞ෆ㾯ⶒ朾稍ⷻ౳亊Ϝ礓ᓔ䏞ㄶ嘟亓毾孯᳅繺স峂䆑៪㲷؆❷簏⇣嗏泜柩㽏዗寸㹶㪵⻊窶㗭畲㵽殹⪋䎟㯽籮侇檱㟎怃堠ᔰ沭盬嘫ൾ汊矔ⶾ㘍氪䞓ᛓ嶁⨎౷㮴ω憦浕篃㲮愡䄒ᆵᕣ湦比䟋ᒃ愖〖ㆫ淍模ຒ燎嘓溾縖束洢棺−偨籗汾化澢屋洈㺓៍㶯暮罳槓㶣⢆Ა䚹䴨ጞ໒㶩̛湮❔參΢据ᘨ㏚淧憾㨪侲䊰᳡ῗ侼崷滮撒澲ⷧⒺ炒௏ʪ旡娩囕䊁松ᾕᾱ痯楶疖嗕緕惶ࠗ毓⶿摮椫纥峀␡㈮➰᱐ᢡ◓䆪淂ᢪ楑↺䎔ᶪᐩ㡿嶩Ⲗ䰭ᷖɎ殡ᯒ䟆⥄ᠱ厑姒㔄ᒾ偖⢐縔ᧁ-⪣ˠᥡ娐ឥ䋥愮䳗㫙㴗櫚А㢆䶼Ắó䵐䍻晁༐Ѽ㳪ᘱ缐⢀緊េ㨓䁯䵋❱⣐㑲粔ᮾ䖭㑽䏶ᒁƒᗉ䉥櫡熐◁綋揱ؒ⎿Ћ檡㪐徧䋏歶少毂甕悎࿶ᑴ捚漞楔羰⏭ͨ䀗峃敢ᩡ妨緄⍀漱౱䂓ᲺṺ䒬淒⏖᪱勗⑺ȣ搾㏑恵氪ၡʒႀሳ氡瓰䑢扺፡庪桦揹抾ᶯֻ⊫暑瘩屭䋎ᢁ癬㢟Ȼ汑ⲕ࢑䷤᧾掗㗉≩湱㊔呼揇泱煒Ⲋጱ⇁㶯傆挱ሶ樯厪叔Ὼ⎯ᱺ緬ᲊ皪塧Ϛᜮ渪牭㲌ᯩ箨喺展挑㯳㱳疜ᨑ⎕䞸勭摢掴宴剠ᅩ檒䒒搁ᬩ⑮ᬧ崵ᳱ㮬抐揑ᖡᄓ撞ᐐᴾ≪䢘劄ᩩ炪呪␅ᨮ㖪柃≈Ầ䙪檊ⱹᇱந犙化ᵾ⺭岀挤᦮冮掰剆ḑ佮䱤ᐄᖺ䔯⩪䐔᳑⚕綿∮ᭉ拪劉㈷涾条ᢞ叭ᢉ㋬澼珙ᯞ櫩劝⍭ό㒪౽协捶毶碝籿⠁⠗㙯㴞᏶痦ၨ ߂ү↭尲ᔿ甌曭䡓ᆻΘ᫠␒࠼墽塖ℍᤱ䂼✄Ⲭ䦵⍂䛆Ⓝ爉ᓤ磞㛼䰱ᴁ曲㒒嬳ὼ敒⣳斻፪晘㎲ऋ䊡䞎㇒丄⩑䛖⼽ጱ沩⓬㯓㫫泂撊㕣ࢴᲩ篸㔪綳⢥➊⺳ܳރ䜺ᑽ塵張杫位ᚷⴋ❦➒渿㓯ٚ⼝漺生־Ⱍ會瓇昚㲳⾾¸✦㙂⼃約⑦㎫弌⋠ៀ㈬⁰䳐ឧ伢ၳ⍱┗噢婳㝈♲〉粃ⲽ♑㿓屸峖ڔ⛴暳ផ栌㑫଎㊬䒬Ⲫⶾ潪ᛉ⒳ぶⓗ៱㺂㦽杽䔶㖫禳犦╁⃢⎽᳽⠑⺒昴ዅ朮傪批⼭摥⧢共፧䑚ℓ⼳焃旚⪫枸瘯祾〲†r÷潙梯䳬摅筝禨䤬愇೔᨟䲊沅㉚敄㑬嶴ॅ᥽皢枇Ὓ┨⤒晷⥇䄼⸒圵㋒慌⎄嗅烍㧧⿊䷄捈⇑ⰴ籴⑊՟࣬牵㍆⦈⮴懶䭌㻋ਂ䧷狓旜瑐煴ᗠ☋的敵ˇ㹕⣔䄷穇㫲⭟㵃᫞◍⪔筶Ύ爏⻂尛㵐Ž亴箶͏┿䦺冷䍞㕸卦䖵捇ᅖ⬯⍋ፒջ⤚澚峜䇀瀚爴㝒ග歯⦄⻄弐洀縶⟥න⣤僥ễ庑ⷧ᯶㧐䷼殢廴筝ᖈ䬦椚᧹⦁⡌嫆仄娀橊憆杊唦䣊熙ⷓ㥵䴪痧⻈䖒潦晗ṛඪ⦔䝴哀䷽⼋ᠠŝ᦮怺䵃ۖ狣㔤䥖盕ᗞ⪺冇⧅䖓Ⱌ絔Úᕬ港⫶泍䴮⬊焧䛎䕆桊嫦啞䦨ⷶ槤⭆ⷖପ扛ᷕඉ歠䃅对ⵂ䤔玴ௌ䶉⬼匴݇礦湚僗䯟䶥⥢摖ⷑᙇඦ淔◄ᘂ⹦緔祁䵊瞐䭵㗭啧䯦篇क़Ḋ⺮佔͍禴溺䆷㽉ᷔ楮爦巑䷫⾬嚖姂ộ汪炔峃ⷑ渶曄ןㅣ桚䣖㳬⵷Ⲳ䷶ᷕ⛵ⶶ䨛旉姯⦎烅珉ᗔ⬎砓㗝Ճ氼䄖䂗䕝氒噵❂测獊唕ノ඀᧎叕洰ᮖ欕㇝㵘泾䨇燕⸞汼傖祷ቡ䟩Ⅹ‸勴旱㥨౺匉≄㵫嵨˭ហⱛ婳剌␁瓨౽沝ᅰࠢۥ⁫╚ヨ㑴籺სᝫ䩦㊨ű橸䱱㉡ᅹ㇁噥䀻ᕑ᛫噔猛ᑙૉ沜猆䓙ᐣ姦狢咮䐅䅓帐⽆刔᷿╿䡤癷Ꮓ礫⻞窖濙丗濨策᳝帙欚䓵ௗⵅ毪焕翆淌䶾旦滂◡⫼摭ᯙ奏ⶎ尬志掺漎濷䝂帝樦涔㊗綿派笷䟟Ζ潊斔䵞啲澂緷៉嗴ᤖ洭㷊䠿ถ匭哘䷞䮞潗⅐፴浞䡭წᏆ⽤攬濘֗潛㚖ῖ瘼檒剬ႏ挻᭩瞶ゖ叝瀒䀮犁渓溶挔⢀ℶ⺎磤ዏ浇ᵆ姭ႋ·Ⳣ癷傜淦椞猶෇攳渷₴窄☕涧ࠬ䝐㎭梘䣯睌㏮䢹状佋獡ࣜ悕竅緪᤺棸粙Ꭵ毗㈔Ꮕ㏁东确发㖘ヮ湅囇ᶧᡩ伔惔珵ᵩ䤗劊琇ᵡ甔犄䐝ώ㏬ᯑ䭰ᱶ奮悙絼娙住ᳺ珸ᰥ恔䊐㶥䬥得ǃ厚䬉愬ˌ熖氉繬៙஫ⷼ叧円纔ᩲ俔熚㎘嶹暷暐線⩹䨗ʖ䰋ᩎ僭ᛇ㍑᯹䐗泝䬵ᡵ䲔ᚅ千痪䃎禋Ꮠ弶棍䶉猶幉罆䪆΍䷥敯䦑Ϫ尵䊌᪃⬸ᤦ普媍䗿毡绎⟆௢忪㷯玕⾥䍷厊残淕磬潻஬ṙ幌竟熤屭ࠢ翢ḟ猺庎纒䮾廅矎曂縔嫞园⊐᮹渭屭ῇᬱ塞亵绋ᐜ孍璌疈歵梵䉏ᮜ⮉好䥯₃獊瀍溏㦖ᴥ徭䖏஋緅氧㈏糓⯦檥痖ᎄ母嬵嶗䢒Ⰽ嶲弅㱃㸖嫾碎罯㶓ᥪ和⧖㭐㑮桮ឃ㐞媅瑯垏਋⾩䈼棑Ⰿ潍䲎⺈笹⩍儮˙ᮨ嵭殌Ồτ⦵嚎㺉歯孃礦徛Ⱎ⽵堕෌嵟姡榍疔唦寍崿එ寋䲃䮏䄜Ϗ᥾岶䚋宸娍䏍箑ጣ堮欭ᣤà伽咗ᄛ瘞ᤕ搥ʎᄫ幥੄焅஘㭽䭏皔ᮥअ媄瞍殛寉彎疋⬴㥝巬ᤒ简㱉咶ᴚ⭂ः䐎甛䞱庻Ἶ̀⠚沉怌䔆䠏怓耎㪖子榳䎌䌖啷広翌㮆䌺㷦䌯㟓枨㦕啯䤙∑棣䵎洉ᄮ㪵倵ⳗ㎤㮅箼䤓痯嵣仕紂஑怃秷൒疒㱦唿⾅⟗徃縍寓䭛ⷽ俶஋ᝠ孫碼̔➠巡乼殚ఙ㵝潬䄅᮪㼫匔农堊㱜尿⬀㟛㘊玶潄䬠୓䩬枊柫᾽䵕洄斞岫坿曥㔻弢墏斍㟾㿺晾⤉吃㹫擿Ӊ᯵洣䤬处䕑⩻䔶挕㟄㡫䄛纔涚潰仼ះ縐祝穽磞ᙲ㵛壗ĉ⟄ᡉ䉗ᔏ䦗㧕䏿㷞߰縘絽➇䭟㡻ᴌ洀ဍ㸧松Ⳍཝ㶅䇯笟侣㨃篏瞕发廃䣾椌石㩋剕ᤅ佸箙暏᜙矏楣扼ᣂ㞊嵫䦌䆃᝺竻懿౗ᝇ㡼卜朂篥㷌痼库佰㻕䰽涗佯㩷䯽ލ督⤛攍ܕ⾸嚋叚嬂〖㪷窍ᴛ坡帋䋞ो䝾㣗侼溏᧹㢗䨯㘘᠈糛䥾ทݱ㽂毴圖垤罻囔䨀喈ᣇ夕眚俟墦疎┏᠎窻猄⼁❵縗䐼澕ஊ㼇氼䐓喁穣每琎༡ḛ埏䘜綠篆猌ᜀᬹ硃糝崇ᾯ寯禾㜁࿮缝瞜刉㦠Ἷ域瘊砌箍攜ᗚំ笯秝倏獊堥䁖済➆䷏灛垎⏛簆矖⚥㡷機࿝倒᯵➈ᰴ哳劆䝸倈䏀皷䩧昽㒜擕䟠彌䕣ᓣ䶆汚吊翟崘㣙戻۴䝓䗴羏嶱牚埞偸ᠺᚰ纗筟憯㖕瀬ⷽ罜㰻盺䧞墘尋翉Ἅ移槿㌣箔乩䂷㶮琣廖珘娉悙癏笏旯ႝ巑⁇✢㲩堝ঞ瀘䘈⁲㺻穫澵ඝℑᶠ罷᷈ओ䁡料ਂ忉㼊祱敯⏝惗៥⃑ⶀഀ审೹澇恹席㬑斏ଣẄ৲宁᳏玐⚾倦搾䄥㩈ᾟ⭜䣕ᗶ眠絛㈇䬶浘欇゘㺸֟代ᮁᦢᒤ刹ೆ‱䛄愹䨷ᅁ䜂᫔䝲⾩剕䌪㊝ദ摱乤怒和Ļуᆬ䷂⺬牔咫僃శ℔ᓦ喳噮㑆擽䇨䮃᧨๑Სカ䣂⎑嬄ᰧ矄ႄ橴壕瀗ঢ⨓ᡄ༹㵌ೀ㎖⢛㞃ߒ縶㧋憟ಢ優㡝惖͝煨┪秙祆羽㼅᪟搰旝䡑屄箐䌯㖐∁ᢦ⨇濝ḣ穠ᒰ䜣ᘓ׮Ò屒࣋䭁ⵙ稁㡠庚Ԝᾠ䊝倶ᡋݍ絏卒䵞爧ᴊʵǤ㮜ᑏ⍽䀪祬㝭㱡ෙ䨁㶙朆䢔式ᠤᅨ帢ᮓ㻼ୠ≼ଏ婁Ἓ渇⟕ჰ樯檯㍝䤪硓༤≑卥䍡搦箋䡷ᬘ堹濶ㅌ⚖磳ニ䏖ལ兞㶥焺もଆܼᶱᖢ撪滷Ὣ䈬ന㋖⿺小⧂⇚筠ᨷ㓂䜫㉞彠䍉ศ、彛㘋撂Ẕ䠜ᡈ䒢焨䉂Àᶾ๰⸁孪ᄿ㯌绹ۂᦈ穂ℴ扑愐᧑༓ࢡ䚒綈㢔廬媲ᚐ拜梯塙従綊ᐄ㉡橧翈撓凾竚᫨䧝沮ᙝⶍ⊟獌╎犛䐸ᛟሔ䖩摈猘爯乪ࣘⲴ೏寡␐放皬绡硆ᨿ㎂⪮໰村浜ソ圡ᖙㄳ塾儻砺႐凂䜯晅䵢掯痀⫱稥␹綰Ģ䓿潧ⶃဓ࿾ࣗ⌻औ⎱痥㤽㟟纽䑾ᒯ㨂浗ૢ❐戲৷增処䠇ѯ䆳䗪ᒠ啽琗乐⽮⏎ྯ厑ᱧ甼₞ᅫ娲ᙠ䖣⚭᱒ག抳ौ⮁湧䬻⒐ᅡ䝾ቋ⸃䲮埱礟οຌⰞᒹጃ籸䆠ޞᕸ瀃ᄨ๞Ⴡ扃઄㚱棤捎側ਔᣡᾤ繢ӓ㷸朵捬矰ⴑ㑙堆េ䬛ԣ殸兂塯ϫὃ絖占ち囧張粀㇞䖍戀槍⁯噍Ⓖ㶘ூⱩن௄抛ौ⛺ᦘ澂‫Ɍ ኘ䡰⒑䥦愾㊄繢⚛⃈乣侔⿵ᢤሣ扐┩泤䠺劆ॆ䒉ᢟඣắ䅝壂籨䨌ⲩ䁸䲲῅眃䔴朴篂弯兌ᒺ䵲䧗向ࢧᲹ䪔䈝䓮⬏′ἓ煌䎄䎜ࠪ⌶桅⚃剻簸ѩᶙḄ᪭൭㢧Ϣ䡀㫮╄眲剾熙䑰ၸ渳䞩桅夋⊟ਤ⍉⍆Ḻ䟛Ʋ欙ᗠ燃ի䫸哏⎞࿔⡶ᙋƂಝ懵▻⺔圲Ṯ瓫攀ኜ䭒➉璦攽῜儽⛀ኘ犂ᩱᕎᵄፓ෤㔩䍦⥌㑡燑᧭᷄埲ѫ楆梭㵨䭺⡎᫦㰶᱿䧛碜ᓍ㻲㙭絞擋揪伓݊૤䰉㩧র寵ᨄ揂ཀྵ䉆ô㐝疚ㄡ䃄㺽傃㻽⠉棘嫂刐ൔ䭍⊶侲㑾嶧㜴ڎ煀栎ፔ戂ჩ偁㓻ጰ㟲⧩㙆熺恦榱䞍ዀ澣棭䫻ᭌ㌮乇䑡㜘㾋ᚁ䦥站ᶔ嵳Ϋ嵂䲩⋉䦔㨉䭺挽ᲆ䆪䒥ᜤ氂⍨晆ᅈ叶懬⪉୅䆱ޱึ䖕ᣔ岳狭ㅀ泵ⰵ䷟䥹檇ⶱ㉾椺搧ᕌ濬㣩㥃礜㋮伌㋑愄䦷ච༄攡ᆌ囲凩⭂ӗ厤䲛呩Ą᜵䂘㫲⚊ᘗՍ୐⥟䴑匥䲺㡹槄䤶ᙿ娇ڋኴ儲琁ⵃᴄ珋౶⧉㚛䂳⊎Ỷ⟧ᶬ䡣䱫歀㳂㈱丬㷆灤䔰⇔亙晧ᖌ冒⽪九璱ፚ䪦㡂῅㖶䲂৚䝁၌瑲桨痻泱㏡䬎⼩樆侲᩿繁柣ᢌ碒㞮⍐岡፸瓒㐁䲇Ά湲㧤晙ᜬ櫳Ὺ嵝ᳰ拷䢇䱱戺⢿扫ᆰ㧳ᠿ⦒琔ὁ㓪猪ಖངኧ㢆⡫™ቴᑃᵨ㔭໨䢚䍄㊈㰐戵璀ㅏ簽Թ擂᪬亠棴㉍෦Ⓓᯄ䪳Ōㄸ懮䁬ẃᓢ⹆壶ㄚ䒼㑸㞄笸嘵㤧倾ᣚ؃⃳峪ݒ杞㋗ຎ㬙悄削ڝ秞昕潔獓ǯ坙㔂籎䩾㲩㏺䲽广秸竧᧧〫仭ᕏ峌嘝෇変涘㱲㚗আ暏ᩜ秌⡏祖洝狫䫡㣥僄徳咃㦺ᖿ⅔眜ᡫ⍘䤝粐䲞⣥㲤Ꮌ៌ᦤ摸唢焂椑罗ᒺ㐎፶♎縥㧉䥫盓摙὜乫Ṋ㯶ᄁ≭ᐑ㇉␷᪰籭妈ᚄἸ䩂玫े̞唦攆㐎奆䱻暄⥷撛ጴ埒煩筓Ⓞ剿ฺⳉᩧ㱼妐礱搤嬐偪䥋㇪擂力云ⷑ圵熶眺㦟䙠嘼琫杏㥎˨⎘䮉ⲙ০瞹ɣᤧ暝ᶢ叒䭋終粠㏽俦㏹㜅澱湣禦ᙣ᥌濲㋨䃐㳐ఎ䳺⺚㫧⎰⩳爛ᕘ嘒栫ᙉ᳉⤮粀ⷩ㌅ⴄ仃乫╣簇Ἢ市票䗳勝牐ⶼ㳙␄ٴ◒煪ᛎ᫂士Ⱀ棒糍૆⧞㒡ᶷ抷៕䈄䐽᯼摋晏哝㒭䨾Ⱙ㪩ۦ梲䕱禵រᙊ䁂/歃糜⭵⵾㧅䍺婸⦑⺀╜奪䯫浫㳉䳜䍂⸵⇙癶繹ᦟ旳ᘢ孒纫獌ી狏䩥⽪㨵౵㾱⊎善圴夕⶜ᣫ䝞⪹犝௩㰥㪴疰璛嗐ᖊ凜今㙈⋇㳣⩫䶙ⱅ瞴≳檊兒࣐屒䲝݌ᡌ㓘䩻䡩㎆幵晸䪓嗈嚶Გ䫪眪⫁䢱獅⫹㩵ᤇᅴƐ㕱ᔼ卌碊ƫ⫍糿挍਑㜉海ॵ幾喞哩◲剂㵊桉⣕㗭⿭㋵শ㥻㖗ᗑ▶夊䖋绨盂櫓௃ⷥ㿕䓹慷䧏移ៜ်竓้滐猔⫣ⷉ㾕竵笴租燗ឦᾔ䥊⟊ᓑ૕ɢ⻅㟅婷べ䵻᧹堕፼䪪痮䭉㫢歶㛱⡹崴䖼ա䗹禢岂䋊爓擁㲣此ඥⲕ㯧畿䪏ᔮ᠃檦䢋࿌拞œ䬧⭹ₕ劆䶲ᶘ凘㜣➂殤友䙆㤟毢⭕㐅櫴୷箭喎瀢弦箒⥍䵍ኴᩒ⢥㭅߶⍲㩰১呜梺猻兲ᇜ動㓰滶㪭Ỷ〆⍭⧯嚊婈繪Ὲ⧗欏殉䫅㕕䰷卶㕰න筷ᓪ䲳ኊ㗿瓗㐘桨仵⅕Ųᎇ㧀呫ቦ枊滍Ⳇ嬕䯟䡭⼭৷汶浰㘀嚖定立矌כ嫬᪎䶝⇉凶㙰ᦹ畑䛑垌偳ন坛䛢᎘潿䖕ŗ島䒾䖨㕚巚瑻㯏ㅊ૥猏⣆㹭⛺ᓹ䮟嗛ᘠ唶徺⁎哓᳍ᬺ⧳⬅久ݲ䮎㨑唅᫶䮋䅎旔ያ᭭⹴⛭毪䏇㍽擕暬夦厺㽉㧄囗᫷⦹⎕䫕㝽湵㖥㕩傶䷂䟌㇀ᣅ᪘ഋ⬕᫔潻歰禄竇ᶪ痪උ䗔⪱它ⲇ䵍⛴㋵᭯畓㘞孚插᢯秊۞᪖澠偭狔ჵ獨ᗨ㜙兆䑚篎槆⛒粱䴫⪩ᛆ皹஝淽㙝娺査宒癊嬯⬺溳Ⓤ懵捷筯啘璔媢离䛋⛞㜙欶樨䣁为䨻憥↵ረ歲ᰩ䱣䢿䋸ぺ⇁☤犦硸䁐ዬᗾⷰ䪨ᱏ瑇⍉㨸ⳉṽ冧䑰⁒撳ٸ浐碫湄䣁ヅ෷⊱⹥㖤ᑱ塤ෳ婣屶冋ろ㝃暧⬮栵㫍䊖嵶㭽㔸眹ᖮ䓺憍ᧄ劫櫪⹪⢽䇔建㥻浴㔥卦皒擪዁䜔小༾㥕窄姷᭼瘇䠵匬曺ㅈ狞滎⪔⮧㡭妚㐄㭳秷咛嚮䃻式ૄᛟ㨹湯㗕奷孰筺ᕯ㓢媔寻䎌槞囆䨬濙㺽搶Ƕ㍱喵㢺冾媴ᴊየ㋐᫙仗⭅ᴕ⵽实㷋嘷卞պऊ⇋┄㩊ⲓ⻍⿔篴歵涗⧕怜䪺∋㟘代氂欗ㄝ廷瓾序洩砝咾䇊䴍࿙ࣰ㨷狯➹㙷ᝲ徉⶛㟺傖朚喎᷂庾᭝淊⼝泄䂵絲㕭癯ᝊ殛嗍䗚绮竩漏㩝䫆揷⎍ᷯ瘯廲掛厎㏌㻶㩇毳䖦恔翥㞚浖癏怞䰺؋䇈廯ᩫ歔⤑煖矺䞞縗瑳剮氧཭壔纨宻欋┽ổ⿽䍦̦☖嵁弦㇏矝笃笾⡃⒝ᓵ右▇෪䔟囂窃予䊫ᤆܽ涀秽倭䯾䦗ϕ㚇᯾墛ឌ⟜䪻岅⩠旝瞖偞澇喁ӊ宁䶛₫槆犿娰⦾䇣烔壺ℇ紮摏敞䤌副姍㛝笟溣⟶㋗埿ޛωᔙ宀喧ொ埍撯寰᮳╣⥶燱Ṿ旎౨㨾澦ᶭ㷌仈笲桟⨺䠕ɛᏂ㸘㑲弞䚦搿⟌ິ折ᱨ樽.盶彴㊉಼ᩆ晦᠌䂗ሟࠒᾰ灣䮆⛲⤓䎅ྨ㶱昚瘹忚Ȍڜệ㒍礖ၸ℉㙗㕯檾坦娺姁㛶㋾産⹃灕桐徘敩෕拡橧䘋ಛ曄㫒᭳⅃柕ድ⣵䕘⣟囱厧࠹Ⲁ亪䟶‘粭ᖪ橕⪇䍑琲圾紺ܾ揚皱ۢ᤟⚕䢮悾ޕ䐊ᙐ㲱倦伉ሑ䝞Ჸ甍榬煱壱絁ధ延䀫Ǐʍ㈗ۄ᷶♣ᰮ䎰⤚ᷛฤ㢆兦ܒⲃ凳䙂Ḫ⩃⮭ᛲ宒䖓矼㕨罦眊ゕ㺷䙦ᮘ笩㉯㟵磧㪝༜ヱ絧Խ㒔ህᰑ湃∳噬楚➌䌷ធ㮞捧灏犀樚❇⼨欳ㅬ煛棾ᐚඍ墁恒༉ᛃ㻲♞ᣴ抳洖硓攖揔䳟夁忝Ȉ痉䦳♹᱂ⴣ礯屽⽽綁串岩灧ᆼ᪘㍮䝥ᯫ⺵梮ഌ宍͟ບ㮾痋儋٨䧳٩ᾘ焽⃮ᙵᤈ㍖上㽑䆓䈾࿆᧦❏⾬簃ᣔ㱙❪㎙ඁ廩䊦縊㒞槀⚓ᥘ紥ୗ乖枆㷘䴄㤑䃧઼㈑昝ῌ殝ֵղ峭䌱哠㰎尧଼㏉૑޹‌牣獯ݓᤈ獱埆㒩縦⢿埈㻁♨᳤維〗朴ⴇⱼ琰口㲰紊咪儒஥澛䧄熕婫ↀ戚᧾Ⳣ咜ଊಭ≭೰‸㕽↦ဤ䌆嵆ᤋ剂廚手㢮ソ䣄⥗㇦斤岊墛䛅侊㹹匛庻糃㨅⛗ᴸ浳䃭睒疓㎧侮㺉箇Ⓤ㇝ৃ❏ᰌ歳ᯭ⅒乤㷐䷫ᴖ䛊ĺ⢜没☡検栽杯㽝䔟◚໒復叧䨑ᢕ燖ڗᬠ糝ᐮ⥒泶掍䲾㑁娇䐼ᇘ槵᫤峈漝㯯⥑ደ淔㜘妹䭧妼㪊䍜晽ᡌ瀭८ٻ⋧吇摶㳞笆䌹ㆂፓأᢌ玫Ꮤ䍓挙涓摦㢑照枻妄▧៞㒤秫漮畑㭿揜䱉䀂甇㹸抟昕᝽ᳲ禓䬖坐唁Ꮋ以㝹笶ॼ囂Ǔᙲ嵬籓絬糐䃥獎໌㶙厶絹㦜仹䛧᪜漣⠖彚㳩䶣⻉㘙緓㕸坏稌欹⵻⼃㋯䋐拼቞伸㠉嬶७㯜ǳឲ姴瞫㝏牼殜亽䳉㺚沇㶽斞͑圕ᢺ滃拌ᩑ䳫獹䲅㳺揶妋⦕㗠噂⫲掍䛎ᒸᣬᵉೊ㢅筷㮼疂痿竎嬬狫䛴ǔ翍䭯ⴖ㰾厇়ຄ亩囐᯴暋位绝狶ᰁ⤩㮹䣆Ż瓝㘀嚩㖨箋᥮监઎䯪✽㫉槷暯ᶍ戎囱嶌簋经⧜Ԕ㌬便偭殂䦻ຓ痘❉氫㠋㧏绚䓩絽丩ᰚ紆ᲈ岞㪨㠈᪦槙ᢏ⭒櫣ᘨ渓㧡伛⍸㖇喫ᝥ怂琕᭍忴᫸Ꮒ⸅㚉䷷綏宍ᗊ㮍ᯙ㥣㩭ᛞ儝᭕ⶣ㶆獖⏑岍䶱䩙崺ⶓ曌拞㛼⭦ⱸ㗡䷗屾஄㧞ᛌ塸翽意㭝᜞琙⾭㡵痶榹媅⸆䛀༶暓㛅乛圂獓᯵㦽紶Ҿ㲟☘㙳屦磫䬬㏔ᜑᥛต㤍熺ฉ㮛ᘁ囏Გ擛࿍䯞䜈射泳嫍啗櫺Ზ䷹柚⬮熻䋮⏜⳴召埯坉亶৸瞇䶫㠙〆擫䆎⻘ự⯞沯㋶纗䜽ᓃ羂睝塊拉ው竜圓珫泷㫝晶㣾΅㗼寗夙◛ȍ盞滾䮇澗㦍磓᪸箒ά᪯Ḿ睛໯ᷖ儁㰖⼦㸟᳖凉᎑ⶲ㬷寸毫耍彔℘筁淮㧁掖ᐽ潣㖰痐෭⢉圍ₕ朜┤䚶宭禊杺徔樄༑⬞挻ॶ毙⬐䮳濛㜕䴗⋸⮆▮篫怖渕䕌ᵐ⻶寠甋㐙嵷溸ẘ緆坯嬁箓Ἅ叝㜔箌᳀砍䢮瘈ⶌ㷌໅姡晻㰽৐⤁ࠒῢ㧩䰊粸࿀ϡ⛒廁玛傍䂑䶎簟一凣‶䑍䣴䋡㩤㇕ܫ樴惙ឝոⵧ梥瘣䡿⣵׮௰奷㥇紸䭐ᅶ嵫ጤ䁥喭䑺ᯞ排ᚶන⪫礷ᴨ公㮙囻㟃瑖兽䎆妣ᜀ㣞櫻䐿⒞ㇰ䞗泴庵侯䩻礛μ垐㲂㧧擭柒ᜏ孟滭㵽瑂ᡚ㾝㸚砓ᨩ殭࠼濞懩筐Ḹ犕睮࡜䴛◻睌㢖紧ŏ彖᨝䜳Ṙ畓孆ѝ䴇淁伝嫎檓檍⍑ῒ毵⸤瀦灮吻㷦㻻䟹寂瞇紿皞䊗߽伐禝徖晜ट嬁๎㳦撇堕沖㽣䞏渳㤓沺牚犞↥义尞禇⮼㗔ܚ䝀溠耓囮㩞㔍嶮ྫ⡙瞻⎽䓺ㇲݛᱸ罝縗᝚㮑㘇皣涞殫᱾潜稝理䲰瘃悖;Ო㎦㚉㳘瀷毩㛝ᔌ㮀库㟓睗䳟ᾔ廞ခ㤅画㎾勚秣簗⾮幃淺熽㶞ភ睫崞炇㻕㿞稗䜴Ỉ㻱标㽞匛∝㟖㱕簷嚾Ꮩ漋ୌ弊眫窖ࣜ猀㐓亙㵥痷咦㗙䗽柸廫㵓糖拝㦂巍䞽㺵琇㬏㗛⇶䝬浊翵⭗⫚㔟号㌸嶓㷇㎌砃戆疚徦炋座炾⌆ᯱ໱㢶簇岍௜ᗪ㟘帚ẻ篺྽䧈䯅皶㼒⽛䅌᎗猈㮟ᾚ瓙嵎ᗘᢀ痆ែ娭痋竼巶ปឝṂ穯ᄖ噞竍௏乙眹牧歽样㊊㝯Ὼ紻毯ዛᖜ㚻࿎㨡犷ှᦿ⇹岬Ὰഽ妏ⱜऒ寵濋㵖楛㫼憐淮矝ᳺ翛熔ໝ䦇۵ล㺚缻擽Ა᷶漘巨㵕斗㿸伒䲵俇㣅槳࿿䟳棩禁Ⲋ焫囎僚ᤞϖ⿀竝爻㮏䖕眂དྷ忏㌝厂緟∔⯛濙㢝矋泼咑揬睵ⷮ瘋廗䱕㷲⧰垔㢅獷举椘㨈㝝᲼糧嚗䛮ẖ᮷濩㧙煗௿唘乭瞘崮瘕糯㢜ⴃ珮漓㣱惗൏狻痫㝴㰦炃犾⇘炘琛佮㶍甧⏿ⱷฏ䞏尹眍昏➮弃޾⊧㵆憛⅝焝㐀⿸浰簣柏ῙՇ篡喸㶿⵷䩟揝⏲俗斔竇垾梞㨊ᰃ⼽㸹煏瑿嶑Ἀ⽦㵊抇意粛䴐⠌矞檝溽᭜ⶑ弔畻汊琋匏⼓礰Ἁ㑋淋穜♝珦佦引䀇恇㧙瘋䟉狚怍澯᪯徵㔁ទ㵹猋溾毻ਁº฻屍枛拿πˡ⑜眡㉢罚恺ு刢以梱兇ັ桻ᇞ⟸ݐ帞ᝣ̈́攏僎੐審熥ᆧ晤⨐䘊⍐ѥ䶭⑾ᯎオង⬩磁毞ࡻ杽激ⶰ夗築㾚僚צ䊲㴛琿汳㱪⽟瀌ᖄ糎䓨灸ᢽ䆐㼐奉絨ହ䪛ࠕ✧ᅴ獂玬‥㣽乨㡸㦅㜄⥱弶䌹炚䁦Δ੹棎Ⴔ䈼惉⏮ᆊ䧳猣䰤䀠pⵠEɠ糠␦E倥ᇀ۾຀ᠦ嶥庒⦉◴ጢ伀Ὧ䱙泵䆥範忎峝㘒埑㟚筱摏㯕⒓К澌㲒㛻孾媚⤕ᚢ۽綵罗叜ᴗ╡孎䄫籀扅⌟ఁ㡩㹜ặ沤㦞簸堁⒚䋋燏回⟅氟⿣㼕ٗ扠厜㊡㠙ᑶ粀Ώ䵈眘㘈緙幾㦗瓷姚徜䰍枦㳭粇摿䫉㘉徤ὰ㸳糋◟帛ᷩ漻ᰭ絇䒝垰0䦊㽟߽䠅抸ᠳ絆Ꮼ⦜䑣᠙Р₇癎ዟ娙Ⰾ㿭㿕硏歐⌜䰖〙徤ㅷ獿橩瘞ෳ➵琘ᡈ旟࠙ट合䎽纵焷䛾剼媙羽弍㵪婮㟻涅喇ᇾ㪍搛斐⼌滨㞪⩅繽呥稏ѯ慸ᥟ࿂唝㌘砗竩俹⿁罓⣧縓程獟昺ࣿ৞歠朙粦怌›澻偺绞䈍筣ᒗ湷序੎໽喚侕⡃淫ய༧仟糑⪀㉁涉䭗㱾倢叙尐挆ῠᏄ但皴಄簕†ߧᏦᴢĔ⫋籅禟ÿ扢ൟᘡᑸ㠤ဗ䠰⁇⾱£㹄Ϋ禰ઠŠ⋟㘀樣嘚栫怄垼栾碍⁓䁸䊤ʴ܀■⩈柸⨤㱓⠴俣⁪㽭绺Ȳ䇀଼䌠Აᔀ嗐Ĥ紵ㅭ䁏㾶㽵㸦̓礸౏檀⌟㤡猜吤栭小⁀㝞嵑㺞䃼Ҙଐ὇埯⊮ל亩䒕ဌ㞩ᮯ¿绞籍᧩㊺椙勯ㅎ籜䚊ῗ䀌௲ⁿ⾙湲㶀ѱ獃䐀⟱ᾡ吣儥䝀怽忤ၼ₶┛紲ظൟ技㼔⤡匜ᤥ〔尃ざ羽㼧ŀ¼ڀ̀Ѱ⩰➡ጵ̘尫䠄Ⲵ゚罠䅺͐ݬ੭ສ局䗰⢣眤㱕䐻偞ႎÄ䅇綬޿睐ᦀ⭀涡Ტㆠ瘪映⡀炛䃃䅅Љ㦴࠳泿垷⤖焣㖙㠭吴䫷䞣⃷ฤ岐笨௻掻䔗ⶾ⩼榛䕐市ᶾₜ羌弅峿匬଼䦐㑀浬䦣樘昬ဧᡅ⿉Ⴅ䅟˲؜೨ᇐ㭀崡恣䖪ᰮ䤯塕恤ᄃ䆵ᓉ۴懄Ṑ⺰偡宣溢椬≨硒ၵ悸䈃焹ݠڄ᫨㥀拡徣⬤Ⱚ爹⿳ぽ䄍䈜䋤⦢ิᱰ─懖ᙜ倛ᨭ䧊翥烈枎䅕˟秴࿭䓷匯ᦾ䄣&Вဌ緬w№繄㵲禱真┇僘㣁礝䠥堗䨴Ⲿ䡮䂥㸿Дࠀ૴Ứ㦀妡嵣缧㤬Ȼ摁䁠儇Ȁ䉍֪୘᳟䤠壞棢劦ᅃ䘷㡄塹㑥↷₃ޤ፴ᩪŀ䭁擣弦别☾䡏⢚患⅜䐌ҺതᦜÐ摁䭢༻⴬䶂ᷳຮ侟↨䉡᫛㔗惠㒐啪Ἕ唹耐礍寫ࢋྀƖ䵤ر疼᥍䡐䒾䉣㾸䊖曅ဩ₋䨨愷˃߈ঘẠ♰員㥢䶧ᤪ䠦摃塳ᒔ憷絈ֆ૸᮰➀廡ᜢ•อਰ殪硪缻戞̏Ѭ࢜შ⨨浬㫣伤欬渋忶にヷ慉䏿ӌଜᖀ✟ᇁ㿢Χ產฾㑄㢚䵓牮粠׀皼ᙀ⽯Ꮑऽ疙㰔㘂屍拇僗๪浺ޮ火悗倧₁Ả沉稩䠻庺῏䲁㺅充סೌጤ㹐窌㴣⬛傯㘼⁓墇Ⴞ懶̛ܺ࿢➸⡰倱ᅢ傦⼮ᘸ䁔⑤࣑䈂⎃٩໌ῄ㯬ȱ敢掱帨☺䉗|䣢Ƹ⍟׌༜᯸㭐羁畃⚥ࢪ椸ⱎᶲ᝟Ọό㣮ು慀㧰紱瀜溥᢮䊀♾箫彧湀Αߐ࿤ᩧ岣㩾口໡⫀》ᓬ҉ゴŶ⏅Ӽಜ὏婨抁奂润Შ⤱籋墆プᇟ䌙ڙࠢ᱘␨敂᳂٥䬭帴䉟爵デ懦⊀批ࢌዊ娐娱狂⤦⪪愲片ҁ僀⇙䋜䘴໲ᓘ∟⎞䄜ᔤੵࠉ揰⯗ུ⇜ϱӑ೤ደ⊨濁⻝喙㮓Ἆ緸ᢊ⣰憐ύ拕༓ل㏈䑈滃䕦⠁䤲埸㨻烑凮⏛ۙॲἄ⵨坲ൃg©椹⑏⒊䃣ሙ≄䘵ජᾔ⌴㽱ૣഥگ夲ᩛ⡧Ⴌ戚䊞䗵঺ᡘ⺈澱畽䰧簐⤏㑊⣒漭凋㱱宍ञ沤ㄗⱾ汢洦㢮Ը㯸䟏ࢼ嫧䐚⩐狛旣ࠫ⃢梽唨⃗だ䧠俛漺㺵ᅁ捐县櫢䟁⪨䂜㥛⨔憏冼ⲁ✦㺆ᢹ窨冸⢎庁╮Ҝ洘ɥ唁㝹栿ᾒ℠㸀ڣฐḬ₈妈䟂⡥ᤩ㘻俾⑲惊兪⏞䜁຺ᾟ崭㹑旃ŧྖᴳ᳥㟒΋皈䍉䗎ဗ朴㶨椮䪍摙㢬΁翼➴Ğ幐νㆦ൘ᇆ嬐筱䡂ュ┤嬸䙀翍墪刖揦䖝಺᫄㼨毁⭣ဘ✩枅≏㡨⣄∇巢䒷ಂ០⊭រ⽣ᮤ㎒ࠆ᭨璄㣄廁⎮票ආᑻ习兌熂奦䂩ᬲᡌ沜ᢸᢹ揾׹࡟撟䌨䟱櫃棧ᶩ昺癟ß䤒䆾戢禗ো杘⻏́㘂≦庒戁屟㑯傱Ʃ⊗䒽ഀ኷䤐䢁㝭̧ᐫ༽⑂㲏⣔ᣳ掌䝻෠὜⻸仁求¦ㆬἺ繠箠⤖湡⏈䙓ຮᝤ℘䌱旣෤慒渀U岙㢮帩≤碯猯枇䉟᫶珝Ϥ䤨帲ٙᲘࣴ煦⏳䒟ॊ᭜㺀䌑㴃ὤ檨挷䉞咟棽䆢䌡䟭ੌᑢ㝈禁㠂ᛦ䲩甾乎ಗԄᅹ拈✟൦“⠐䌩ⲃѤ熩ᄷ牄ʆ磐ॾ拏䔛െ᠌⁧࿞䄃簧耕娵煴ᱴ垔ঋ≀ܕ琂ᵀⰗᵼ䔃䋀溯粧㩜摷⣾९⎗烝ଘᮼ〘䓱3ቅ爮タ䱘䒓⤏ǯ扅۟ୁᾂ㳸䖱ࢣ疦➬ളṋ粞䄗兔኷䝉ॾሄ⦤癑⛃䃦⎐漻р㿋彄兄扰礪狺ὰ㍤厑ģⱧ࢕渇♗㡹ᝨ৔⍀ؗ࿞᛬㵈秀剢чඨ炶橏ᑨⓛ॰拄䝝ൊ᫸㙄殩̃湄嶯縲慕ቲ烋र傌⚈૿洬㛤䑈ĳ槤沨傽॑႒ᣴ愮拱䑄䪺᫜␰璩熳⑧k䈀兄毜ხ䆈䲬✛཈悹䍤巎⪃炘ᒓ༆ไ䯄睊熎崗䠘瘈᪂㲯Þ䬳繆〈Ⴑل撗┉䅱ᏵӖ೴ᩂㅨ囩➂㭅ቪ䍀ـ犈磖䧗⌢⟬䣥়つ翨䖳棄ၪ嬾Փ炚擇ሑᎁ┷ಁႪ㚈剉㲂᥄堬⢽幁䲜㝆ㆁ⊀⑥༏漢♈晩䞳敄㢬咷时掭㣓冗扎䒾ไᢇᴐ䤑ᛃ罄厨璱े䉨ᓇ憀去߹࠹ᙂⷤ䒩ᆲ⚦᪩碶䥚瑴唂॒勑⑝ษᭊ㑄叡⁳ඦᕩ㸲啚ઘ䓺儾጖►਒ᭂ㪴粩૜奅ম⭌䏯ෞⓕ帡挎┧࢙ἃ䧷̳ؑ廤笓䬇๟偢㣋冿ᅆ⒂䚹ᶐ㚄佩䜲組Ჭഷ॑沁㣿凥抸▊䪕ᰂ⢀廉串ᵦ煬抿慌ኂࣼ⧫᎚♰䶚ᶊ㎄淉稲᫆㲩Ⓗ啁㑻墺⤤抣╵燾ᇠ㕹⪩殳緺湭侇濫㢗箎⧯ᏺՉ㇆撂≔缱㌳㼰㌔攸㙗牬㽂樍ዘ┤侵ᄂ⾲௱㟃呆٫傸䥏瑥ᓜ楠扆⟎䵥ᠪ㏄凉淲㟆憨嚾㕒ኇ碢⤧縗╢䢍ᛊ⻴玉撳筅孬Ჽ⍸Მ哓䦆巠Ւ亡ᖋ䠤窑⇭㭧ㄓἳ㑂㦮烫焬勃䓴乑ዬ㻄掾ᣳ憦⽮墶䕆㊐₥⥏劵◞䩅ᣜ㍔烩嶳᫅䙯纼䕈籾ഋ楆勚╆䭒ᄐ㈔縉㱳䉆庫ᆱ䵆੶㓠म叜䞾䠣ᴾ媸嵉䗜碦牮窹婗橥᤟⥺᏷Հ侣ኢ㮐䂖僳㷇ኯᴽ棨䡾ӿ格抎箓࿛斯噇Შւ⾘ᨶ䂤ᙎⱡ䒑㇬ᔴ҄烇浌㭦ⳑႝᕃ泭憎᡿֪壢ᚊ扨宋इ暎坸潞㉢⃘猔ᚲ䕁䙡响楌㊨擌䶝Ꮏ䞬戉昂烄佯ጳ珼䑧夑ᦵ̬➡䳕挕䨬湉ᡓ⏄შ䬇兓垨㽐槵Λ䖜倎ᔿ䋤嬉࣒升烬⚸⍇㪝户兙揳╅仹ᙪ㆐䢹Õ㓆乬圵⥑䩴Ӝ姈㸋䗠䧺ᱶ╬礉媂㳇შ䂺᭍ټ甏䥚㏇簕☾ዚ㆟⸹⛓ಆ൨押㕒橫タ煎፵┬併ᕦ㊌拱ᡣ伛îභ敂犎ⳟɎ䈪♥྅ᥦ䗘犹⤕ݤ⫮⢾൜ᾤ羘熢␊朩མῊ㎔榉⏓䒇᤭ᶵ歜癱璴奙厄柅侖᛼█巶圝嗤㹭圲敚癱榉娗ᎂ䖄侪ᒦ㵬䨹漂ˆ༭䜿ᵍᒈ哕⊪Ʌ☘䲋Ἲ㧌縁㯲岇ᱯ䎳㕋穳㓋姙劈栆䧵ᬺ㞌歙緓円嫨熳䕝૕㒴槕務擃ਇᆖ㰔罙ੳⷅׯ㚾幕橽波ㅀ㋑柜䡜᨟付对㙳ԄͩᲲเ瑨㔁繙㋦柁䶻⃙䆔溢汒䧧棫涵୊๧ᴃ妿Ћ⠇౧᯶㏤娉㘲璇䇮ᚶ乓湬ⳇ槕䏸救䡳᧮㟼洩擒Ȇө䢰ⵚࡦⴔ㥻扄攄䫋Ṗ⟴婹矒朄ᓫর࿭岏洙嘴犇❝䵻᭶⡋㵙泵䵅᧯ֶ睌⹧岢᧒䋺擦⊑ᢶℼ劙泳擄琴⊻⍒⩫᳉ 叹晧䪷ጾℌ朹澒䦤Ꮹ኿捞橡ࣧ⧢㌄✼䮕ᯎ∌䉁ᩂ㱧ᥬ䆻ő⪱㴂䧺ፇє勗Ꭸ㲼勹呒簇⫩ᢻ⽜෈᳘榃狹条ଗጮ∴侙▓缇篩䴴བྷಓᲶ祏珥摧䲷ᬾ∔姉๓㌆睫璹Ռ皗糞礢㉷攩丯ጊ⎜惹㡣將乮掸㝟㺞ⳣ礤犪☂䥏ᦎⲔ禙㖌㨆とሹ䍗ɦ泂ⴂ取枅ഷᰡⷜ䭹༓磄䣭䤰彂䚅洘⦣狜⚉୿቞⠢礙㠓ᐇ䁊䨭᝕炊僙祼ਯ✗䨋ᰞ㏤站Å㦚㭬斴᭍䂟泼祏㎭擃䱏ᑡ⎴仙滳ਜ਼䡉⾉⭊䅪⤍᤯捷▣佮ᩁ⃈碥太症摈⁸僉ţ⣡㧊஻暧䣽ቺ㷜共⨓ဴ⑎䁾歕᪗˞ᦴ㌘ᝓ៨ኡ•楡ഓ㎄㇮亷浏ສᄝ׆猬ᖼ冫憇庌攉窃堆⧩掸ᕆ乺沱⧚㋵୎䴫ᅨ㗄䢥堓ี䁎㡾絞Ƈ甅㦜珂ᗸሿᇎ㶤嵥ဪĵ晫ㆼࣆ㺈⋎秉募曔⨟ሁ㠔欙吪樷㗨儼䣉ߚ棜䥒㈫暄⾳ኞ⧀娙灸佇瑩宱ネ㏀ᴈű剡擛䰙ᩞ⇢摑✪ ᆨ䑸浘窒ᴞ؟玽☠⸐喚㖢䔙〪㐅⑉⨹⴫䚓⌎㤳ରᝏ䦍᠚㯂笙ஹ䔅㟪桹⽕ᆉ⍜㥆爻䜿乀娢㓜泹㌪ᇦ慌榴ᕚ慣┚祙ᆺ䎤畧旬㌫ད灌ൃ峨ହ㍙傱ὗ᥄粴㍔䢓ᯰ䴫㎹Ḵ權ဤ㉱獈⊷䴅䃊戭標䴇浂偌睞橍ㅀථ呴㙗⩥挚䕷଺ᓼ⻮ṑ⿼灅ῲᤵ䜫᜾㏳↘ӗ䧼⊛䘇䵸怌⹬䤉⊓ᰄ䱍汾⭂庁⋽燘ଏ撁丵᷃刘溱楪紵塌ѵ捓嚂峀☎੡ᙂ⢏殖⯔敚ཱི⟊⹨າ᫢ᮿ哃☆獙⚺⢽៑⿰旅㡪⨊䩈㾱໿ঙ偍夲䮌᝟䳘尪㬂屹个砥湍现磀㹡勴㨊੪摔బ儕仼嗩僫䷚੨汲䓂湩᳒妈ᐖឈⳐ嗆ㇼ俩᷒亴㹋ࡷᓏᦌ᳥▩狝ᓊ⭸囉⦈暙ⳓ⭦⡎ⱽፌ䲉㊣֭䪬᠚⭉ឱ㙒枑ⱪąなβ㣛篃⒰¬猸ᒧ俐卉❒愅᫳⭄夬ᙶ棘奿糏דજᖾ⺔娑㶢䒥ᾫ噤摏䩲ᅅ兲勑旊琘ᓈ⪜庾ⴼ焎ଂザⵎ弿浅ㆂ猕ਁ䮄㫡䵞ᩛ嗒奙盫ᘇ⃎ᝃ䓛妅梧▤᎚᠖⢈弙㧢䋙ඳ羶䥪⡺ᥛ折ጁ֏ୂ晣倈喠㰂甙△徵݈䊻㳒㆗動㦀䯜ᚡ⽌咱⭜癹㧫䆶惋⢳㥁֏嬬←㉰咎⽔兡⍬伅横皴ޫ偲⑄ᚃ❩╂猛ᑑ⦔僨⒪䤅䘒儶勩䑰ვ䊜⋇煚Ⱌᘉ⪂幺⢂欵㾪ٶ㣎⩸˔斐ફᘝᰤ咊Ⳡ夥㭲丙嵫㨴ᅍ⩵ᭋᆄ㵏姒⯯䙿佢唥㬲劅ᨫ恙么㖰⋗╻狷╮⭼ᚚ⣂啑㔔搅ཋ硵棏㮲䫀㦛猆ᘖ⫋◑⫝̸弶㿄䙵牊䰇䝋㥻拄և䬙䖃匶ᚩ皛᭹⪛㶅旪ᆷ௭≺⃌底峘斞⪪᝺ⷉ፶㹊䁎પ枤婪䩼䫚斊⬝ᕟ䩼ᒞ䷊岅㈂榵枪樆ᵏ䵾ད䖋ಯڿ䮊ガ⨸䟚㧪䀵ສὲ才➼ᝌ奫⪪旺㶜咭倒啮⣼偵৪ⅴ坌綺⥈₄⪪䦫㉦啺⼍殜⹊䪵㫓ॵ汍抽䳊㲔ᴖᗪ劊嚮⫪工⨂湵ឫ侵⇏ṳۃ争⫅ⅰ੊嗫仜嚺⏲嫵帪♶㩌劼὎㆚˕敏紕旟矼ᰭ⏟ấ࿊䠆䋉ᒷ婂ᖀ櫈嗣⮾嚭Ⲇ嵮⻄塕㬓却㊨楿緳ᦓ̈㘏掁噵⿬倩㢺払㫋⹷䧊浻㫕湡⫶祥⪨囚⧦帲㢂繕ᠫ㗇旋ᅸ囝㕩㌒㘎⫱堑⿚帥㋒嵕ݢ䃶亨簀㽕䩲ዖ㗇獪摿倚喞〺昵枴嶵梑癴惊敾檻ᗀ厶圻⹅Ꮱ╼旵䊈崵磉浱囅䅶嫹╅⬌圃⤨傍ⱂ凕䍋凷婋፵㫂䵭૊㖰䫃ᐦ⿖屬❢杵⾜䲛噍畹壄䅫㋙ᖍ䪙噝䧠忭㦸䏙䄋殄਴珌䟻人ύ弜᢬擤烁⧩⪲咬࿝⴨౦㒼慼硳ዉㅌ䯘⬫ౠཝ⮲盚䚝㲴糯牱⧽侶壡☆疢曭⻲寕㒤栥手䭷嵉᭴㋔䵦欘ᖅ㳜垥⪼ᔕⷚ䇙༊破⛩空曋畸⪿嗾䈾埗࿸情〉汵䆋㢵ル慻⣉ᵴ嫙⧙䮅坒૞唽㉂渕玊ቴΈ孳䣓⥲䔍敵橣ᖕ⯽汚ㄪ䳹䰺ͷ兊൵峞ᦈک啢櫆嗉ⱓ亹㍪䓕ᄊ柷盍䖿Ǆ皎㬄൑樫售䪀ᤝ〚夆⫫曚炋ॸᵌᦁ勂෦䮬ᗑଖ僖⟺潕䞊㟤䩋ó䋆憏㋳畱珜掰侁帜㎦緥⒓⡖碏⃽⛕啰䫹斪⩤㑎⼲咃⇒綕⛪旷坋ၾ⇏癮ۮ旸⯛垴⯁僮㤚丹昻ᩗᣬ幰⛊喉ૄบ᮳東仂傽㽊䰅䉋⧴痏❷囁整₲ᘇ⪱埵⣖壵⽊穩ᮋ幷滩㽳彍絳嫗啎民暯䩋ᕃↂ䵑㿊牗⋍筵⇞纄櫺⺰ᬆ坠泦嵍㸜展ᢲࣴ濎烷㻐嶊媫榞ᩘ斶䷥ᒕ⎳㲙溺秷潎⡹䧊涓⪳ෳ䫐㟲䳁商㟗᠕䈪㿷姉䥻兙嵺૶甥᮶替伺僳⚦䪅ᆊ䵅䗈ᾌໃ⎐暹㕡ᰓᗠⰤ剭㟆憭䟑燵ᫎ䓱䛕禑⬘䷃᩸垵Ⲓ峕㈆䋕ẻ秵窋䝴⻊᎖⚥䷖款喊⡱堍㦃㯵◪痶⒌䙽ᇑ捠ڬ◄嵿唊⶚匼╦䞭筪䱔溈䡽凞獦僝൥䨬㑞ⲩ刓⨦䱭ᔊ឵友糶⫆⹶㫱䘒狉㗾⧅卓⚂噭㸺ᡕΈ篅䃔ڟᔂ䗮氐ᛛⴚ垃㖒榭岪乗㧈僸ہᦐ印㘀ᮈ᜗⿀吃㵺捍׊㽕ᛌ瓷ვ㖉媴ු嬤៲榉埋㑚拵孋Ⳕ㏏歸׈歪櫟旆婾㕨倅坓㘯⦕౻㓶䖏殷䗂⮑⛉ⷅ᪠឴潥女ⅶ噍机ᚵ檊⥵フ⎑᜕෍ᯞ㞋ⱕ參⸔橭▋ㇵ庋᥵╕熕嚶ඁ欘⟺汩倫㥆䒕⳺更㶋䑵痚୯嚺㖓ో哃ᕹ巠㶆奭抍军։汳ೞ▙䊫ඎ᯵㙆浲嗋⒖ᕥ䘻䧖ஏ磻㵎ͥᜁ兵嫭㘧䵦巕㐆塑哺煔ٌᵿ秝䭳嚬涅∷㟚氅孻▖綍凘⚷䯏竿⛗㹠⬊疝㍨歂⮵倣ⲻ⨵㕓㕔ᆏ哻㓃⭢⬆䵇橳㛤溅嚵≚睍⹋楗窎⻶囜熉ᚹ祃ᬦᑚ橩姾㔊壥Ϻ惖庍㾭㫟᭢⋐ᕄᬒ㟢淥吷䤆恵ኻ淕䎌盼⇛孿䍎㗾櫿㘁氆味₶甭⿻㑖䞋榿滂Ꮪᾁ疸絧呡㍾兝㘫㖹䪱枥柉ຮ⟹䦖❶╋欍右甓᧝㦿㻚犼᫥矏塬ᓇ侸勫䴮㖈啮淙凳⾖嫞恚⹴玎畺⹊㦌ᛪሙᯐᘴ橱奋㐚灵瀋㋗㻈獳姚厞⋾⤧᩾唦濃劓ㆮ卭ቺ翕ᦊ捻᷐涕狤ค㋘㓁毝嚡⇖糍▻娄ޏ乶姆杦曛ᷭ戤㝉䫠涫㘄䊭啺ớ岋Ḍᛋ掖㔦ข歇㖜瀝怇う恽⫊焄䆊䳻旀䅶岸ⷙᯁᜁ涓夈₮渍˓硚䴑䶸毚ᦌ䜇ᴠ毿㟦栮宷㈜䑕⳪浖悏ᗽ仚祵⼋畕㯢㚦橙ᤷㆆ侵曛暖ຉ廷䇆嶘⼾喈嬚啢⸋壋⪮续痛碔ˉ垸槑⯙曃敚孀眙濵嚻㥔䕽޻䢗⚊共㗀⮏盭ᶄ宭✋ⳍᏛ⋖珍Ⴚ↕䊌兼䃆疆峒ᆀ⪚瑾歓噋⨌䶅ⷛ憗䓗㭵壓浳仭敎᪂唭槫夿尖侽濛傕溎㷱呕瞍⺨䴿㬋㕺楋堇㷆碥㿛取㙈䳲㗔୻漐㴸㯍哢滣哷㬦䫭䬻熔姌◷寁嶟⫆畧㪊㒽澧廽⺮䷅⼊⎕亏旸瘱幩犭ᵔ稾璎檛嵗㡆庽ொ㱖玈ೳ棞睭嚣ⶖ宀疶栧傧㿴㞙㊚஗♎ựϒ㥿劭׋㮙痦瀇囻ⅎ䞍᜼䡵ᓬ獲㏝ᝡཡ嵚੎皼槰攞㉺䓽ⴻ䔕㘈㳳埍᎒嫐ᶔ孞眘檣兎▶姝翛制瞋仸╆潸Ự▾婯㘪欇幧⇕ᱝú林熈䆲ෘ䝲㬐減㨼㜝ⳃ兏㥶晽࿺猕爊ㇻ橿唣ʬ日㫷㚵毇啗㎶慕㴛奴凊⟵⟋睺弃㶯㨮唚ጹ催⧂夝撊൶ఈ㯻瓑ᅬạۭ媾䯛潨塏⯾䳮滛☕ὶ䛴嗋ཻ廡涤尅疧欻儿㶖䀽瓺㨖㎌䳺்侇䋩絥篇琯淇套㵞圍㙺娖ȉ槴⛎㞛缒㴥簍癣橻嚛⌢丽垚渖守ῲ䗍涆曤ग़Ꮿ枫瀋彃⚮喙㮒∕㴊巸埜桘盂巷᪭甶淕帽㧶撕ႛ哖渉敵翃㾘滧綅㨠౏滽尠狾忀㷲爗㎋毶䏒அ圃෫㩬痕⫈ᘊ⁾樣᥻䌗沍竿统潬㜀෸箣甼ⲭ၄⯲㢝↺㾗㔉㿿巍羈ἑ綻⯠瘬浯庝㠆䚝䚛㐅ĉ⿺ςஅ嬏綗⩫瓅比ᯟ㸣ᒣྛࠔ䤎篶⏕愃伆絘߈瓕濠㋖㵡浙Ἃ帖⼕ㇼⓒᎨଡ㫜戺⇻☃塯媚䂽䭱ࡻ㿦ൠ廉⺰ὼ仔䯐妄᫶ಃᩮ狑⸊ⴘ⑷㴡䤻扇䒊䎧殂‭≈㱒䵨Ⳇᯒ⺛ී㔊ϣ渪ᘹ䔊烒ჲޗ࿙ᒴ㜠᩠㑀⌠搴ඹྛ歔ᡷ冦འ唑ʕᴵⳣ㐠ἂ滐䭦៲琣傥䐊ㄕĦǾই㡖䰬痹஥ᔦ䶫䯨߈潊曟䢚ౢ␈ㆡ熴↦⬮䘼ᮡᢘ烽᳐䓿䄄⏝Ġ͂Ȉ㌽傽Ҵ刔猷ࢃྡྷ−☎儺྄ὓᅎ䫬殹䊧䍲თ樭䢄➂竑ᷫ氘瞁㙤㱰灥ܕ㊦犕㙢呝焽⠱䰩䂕ڢ摔Ụ㴈᪊夰㕠䥀剣堈䀩簢ぼ䃉ě哤ᤤ㻧⋄✽䒧Ⴏㄺ䆊篰Ɑዔ䍸䜕ɂ᧶ᝂ֨๣䪜礬峨ᑕᒝ㶑❒䎔âⅣؓᱨࡐ㻐䅪䩑ᵠά⒃栫ࢁ䩈ŕ໎䶼䧩㳊㪌Ộက᫢㡛᯿殧⇠滔奉͠ ĸ፸㋤⟙绒夹刬⤷ၘẌ⢋爎ᦺᲤ⦈獞㗃嶑㚭ഏ婛ॳ儘澌哮䟲䇚ṲȈ珊ៃ咠㺬‣穛妳㌭ሄ梩Ⴠ̈́䄔ޟ啤๨๦چ䥉ཻ撆樢冴䎐䠅࿲ⵓᅌㅽೃᦂ沵パ倃䒂ྯዹᵐ絊ྋ࿈㈈ϑ獣嬫搲㠋昊珲ூኔ偛惚挠ྀ䒶֠㿌絠㡃Ⱆ倷ឤ㡄⇌櫔䠓ึᥚ֜ຠ᭰榸☣⭥ⱟ卐㶁䲾⌰䚍ₖᠴㆆ㊚䬕໧䱈'煖ᥢ攆⌱籃៧૤㴧⩞墢ဵ⁚òᘟมᨕྡྷ噁坃㉫夘浢繛塙恮W廢䟅棞ᮾ勃ᔱ湣囦ኖಂ䧽⒚砱䁘G憱⋚ᯪϬᱤ၃敧℠¸቗沟戲䘵掘Ⴘ$䍌㺘拑戠坡⹀⬢幜⠰捝燬⏹↸⬩殁⩇⪿ᮃ紸㏃ゾ᪫䊟ӼbᎷ愅篆⍂㥐助澃䎕潠∦碧⊁#ৰ፤䭙യ⼄㛤瓤ܳ⡆☃҃燿҃ფ刂䀥⃰䳖ἳ寤渘㢳ᜰ㘡劥䔮抎┉ৣゲ☨䲀ɂ㼄烀ʳᄴ䩯唽⥞劗Ɇ䧦¬⚡య⥄岳䃤Ƴ͠䙮抒奝抌擡⇉❌䳨ߓᎄ縑灞ʦ奮㬼ⲣ+㰤PZǠⅠӞરᏘ≠ੰ檣⑅㤥犚⓯䧹ጾ⁜乣璀Фᵱ䚳ঠᅭᒁ՝劘ङㇸ厵ሂ久ᩁ⁴桱唕榔կᡲ敝䪐⓺ሁፋ氆丵᨜㴄秨⮳䍆繭㨡㢢⪌哥⧊单✊乆Ē㻸཰ḳ潇㹭媿祔咈㡇⧊Ꭶ璚䱑 ㅐ൩想棇€㤋ൕⲙ⍜䄗ᥜ⠁ໍẁ†ತഋ熠㹫欒䲪ᬦ㛔暒Р筡彀㲻䀢岆⡀灡ₗ僛ϕἌ㫈爉矣Ꮁ᥃⨺⣩焽ሦ␱⁚扥ᗴ甠ବ称⡁͠堠価䀮㰴甍榤䤔䚫๒ᬊㅺᨠ㽴ᤌ⴮盒ᢄ㛷榪㈟ѫ䙤⇺ۀ᠐ᮠῠ幢嬛㐒䭑ာ೤䁏₟=矜睭䠐ǌᧈ疐㋯甠䠪尹搸の惁煕䳌慷慠ᵿ⫓瑛䊦㐡ฺ㢄㣼㹡㐒䰪礶└㊫ᦑ䓓ठ缠喽䭗嚁Ⳳ妵㍤䃗䊃ẕ୮ࠁ椲䒠㊡樥䐠娴㢚姩粺枕掋᯴ௌ筟Ǔ䫇䛬⻥᭜়洅姂⃠⮍亘པ఼糐⢓締啪⎾䝛ຎ帹熸危ᵊ⃠ư՘ᎈᐳ㤱ヮ漽䉘䊝䦌ᨆਠ㷬↼㦵ڟშ刞玐枩䁃ᩦ㮔改炠㒆〠ㆽ᝞㘿࠽樓೘枴倃᳈࡬曁䅓㊆ᓬ唈稦ẖ䳲砦㏸ƹ䱕ᯬ㻬澑儀⺇䈠禺ዧ暁泯乇㍍Ჹ㢞⎖㣕Ϲ欃⾇勮綿䭙ဿ崒姵㎑栂碋᫶㏌湹结䭡ۮ㎻劭亅㙎㧋㏢ܫ䰦Ḙ㤜洙㐓՜㒚ᅇ㽞䶳糷灏㍞朌䁠塶〢灙熓ᄇ就䎺問࠵္䀽Q昩ᕴ枮㯟ᅙ篤攇⧮⁾䃜埫ᴜሤఙ机址彁㣜珔ᔫ礼㑍桸ホ崠䦑❯匰☻䵗ᵪո湤ᤓ༆࡯⚿㉶Ẕഀ私Ꮢ䙤䰸䜦㸘縹打䓀ᛠ垾禱⢝ⱼἶ⠗嗸悪じ称㡓✓⁴⸸惕梔ᥔ燸໛禳ኖŝဘਆ洩Đ吠ὡⳤ攢悀憣ᴤ᮫疨ỿ堋㳞嘍୚ふⲋࣸ㏍ò⼉ᘮ㫐྿湛嫿⼡才㕺㠖㰎秸㻭儘熧⎎㳇ౠƼ㼇嵖ྫ᳠繍䬠ӝ⩈የ☀䲁ᝀ⾦⁯厃⻱扥溚☵ҏ猇ோ惬䇻ᶒܿ㘩⪭噣⌞沍␦樮睎ᱹ傝Á犡珮ិ㦚㘣斐瘽ш伷嫚⠃哜䤼ᩝ璊崹䉺⿢➉ㄲ灡呫儦瀮⎎䗼ዃ奰斴З殌㖬忓巓⭅劣榶⨭「᱿ᦃ⃳崃犈ᙽ䢭玑㜸昬໫᪶筍⣥磘㦉勿想䯁៨Ѽ弥幃㧡墣㺷ㄕ圊䯽⥍坲Ắ帎䋂稘ᳩ㏻㞆氍䦚ᘖ椈᱑珓箐盭⵱۸ㅑᯎ㈥凙玓┶†౹䉖内㶘᧞珺ᚶ伈奾停烥䔓挶䯮䐣ᣞ⢏೥✻୪㬖⏸忴㤂眎揝皦ㆮᴾⱡւ㞿ኝ䬭ᚮ⾠ᵗ悪淅剋䞧ᅏ㸖䓓㦙潢ȅ䵟ᝤ坄富喒昅咵ᾛᠬ䥸揷淓ঊ䈋紬㮉〃楉㜌㗥懶╬䇘㕹狅喚ଝ◸⯧᠕ⶄ☩㚒棵杫፷㗷ᕺ懺㿋ᓛ䇬๵笕ᗡ⭡儊礘垍缦Ὅ匎⡟淕掏昅ᕤ߹歌婵㙘翵嬎᫼ⱻͿ⻊ඖ瘬ᘟற埨к奻ຒ磵旫卷坌྄ڹ䖑þ▵ূᬍ⼖姭㌏䔘濝§Ὄ牼忴࿓欇伏⯃㪟㛃䧍㙗䮅䙈۷箉᭺䞢涑勻㖫Ľ噋↖徭㏺煕夃Ŋᣌ砌廰盋ឞ磂ᶾ窜༿棉唷㒦憋⾷䗍稌⻓█䭨眚⭌㫂䷑毲もֵ披⯧䩍爔੝ⓝ⋶ଡ玨ⵍÂᱺ㺤滩籃ǉ࢏䞸䫕ᖀ&䲱瞨㴠碌㺾Ǒ㲜ऋ㧡吸㝴⵭᥾度籱瞨ǉ尡ჼ䬲䎃磡√ᯰ䜼乣烑㝂ᜭ唠⊆牀ࣽ燙આ⌑බᏄ㙬昭₃㔦漑橳ᅦ沌ᬺ㥑᰾D〼口朅ಪ᪆㣆绉烋ࣁ倠弤墭ㄶ扝䐲®၏ŗᢡ̀ᴠⰠ省᲏∗⨭ㄽ橕䂋恐ĵ剗᭾່ᘼびড擭ᒂ䨫王曰䷐Ꮪ♨淒壳㓆橭枓塗穒䋿啜慱朒⑥㒜垸潣ặ✶秭炈䱖ᙁⱡ墣.扐沃ᭌ₼↹庹আ惐s⢝㙣照㸩琽ᑜ⸀棎㟷䂙姾岰෭浨潖牂糺䨯玈䜘রᰜ瓹⻅填㥦昭䬕Ǘ榏ᡷ宫稺⤎⦱珲瑆溉ᱴ㞆櫍棻᭡疏峼ҭ沊⬛栶û曜ℙ尓㘂ᯍ偻兖ྛ䓻䷞஋䬆ᇓ寬ᘑ›͌ʰ⚳ᕗ梯ዿ㉳㮎監淬᮫㘼泵孫㋖晠୻墑᲍媤秛宝圞渍宧㞦俷᳜㙦渍尠篗殣玿⨩〾ӵ෬⎐瘱汀ځ✈ᗱ䰀䓗㙬壿⧞听ᠾḍ᭿㚍⍍壦倖懍竻ᥛᮌ☦淗宓囡淦⭿⟙ඩ壁⎮撽兀࠱ᠢ凾ෙ䒋仾Ḇછ悥瀃庻㛆穽⣛抗┌᛼嗝箉曫上㮋㛪涂ݾ㴔ᆽ塛暖ᄎ姻䣓ޜ✔巼㭜眀䱥奾墎箽癛摰栣ᓾ⇐➅盶୚ᣵ緻䉙὇㝂ኽ櫻ൡ㔏ᔿ叚ޘ䠣ḏࣅ䇠溋年ฮ恍亳⢗焬仼珕㞝屍㇎献皃濩夙ഈ敐ᓻ啖穎⩦⟚⪞㛫帙㬴皞测堧㄂璌⼠欢劢滽ガ琭䳡ㆦ⏙˅䝨彴〮矽丨痀䯣緽児Ծɔ㒀篺䅵×徏㝂ఐ㾛徖徣㯾ቓ吸࢐㷠箻⃇渪䏪ᰎ焨ᜐ⥠笮㯿溠ᾅ扔䨕箮矍瀛岧㳤撉绛਴娎叹㢬䞟伀ᦢ䏧监湹ᢠ͢ᱽ窛ᘋ㠌現㞤⧵漕ⷥ㮕㞵溛塵㉾爠➐猗Ⓝ㼦㲣岖廵碁䠭皗喍弑Ƕ綝籠㪡㤢矽毛殐绤େ筨癉ο妳㵎䴣䣛撱਍叾㷓ᮝ䦈帜ޒ砌瀇够㠖棝倛冠耏ࠠ⾘ȅ秖ੁჴ⁠㽉洔硝泈得后ၚǓ殄䛴㶨ᙄຽ澽孧㼨摣伛昵ḡ䯸埚†䈒槬⍒ဟ淨㴛㞾淽䆛倗吾⦻欻羖∀И䢔䚋沓ᯏ㸡祈㫃ᠯ㼌&䫤֨੨ੰঠ㪡ड┥␨䠲ᳮ䁍篶·䎅徨ଈ窬ᤛ㸖䳍䄺࢐椹∝ϵݣ㙏沪ᬨ烡璠㌪ఠ媭Ỽ⢟ҁሆ෮ᬵ㟨ᷨ䇧㷈෰え纗檮ᗇḫ⤪㻣ⷿ㯱㝃̧嫾ܠᓤ╀ᒗ氏ᾢ䨧焆瑏巵⁴䂟䏏媱ତਨ゛⠯䓯培㲢爸ỽᧂ䝰Å˞ݿ㜄ᇭ寀㈖䩐敡…஗漅䎽㰜ຮ氿备ㄥ啃瓢㐗✎ㄽ⒜慾䴂⏻㬲癓湀X皱枲䙧⫗夼渓撘殜叁⎿ᐋ皤̊ٗ滞槝敧檮ڢ橙䲕䤆恆䶪䟾်ᵔ㡼ٱ絰ᐠn✋唡揞ԃ凭䂈✰伄⇬㡸簾犃䠰ຯ㹃㩞碪植⩜䎾䠋睜ℬ㩾ɑ沃楛ᑮ殣劦䲞徉ㇸ㷁君矁濌㢉ڑ殃䘧ᶯ炭乞ヌ⿺ᨲ⎡⮸䝙ᾼ㳾妑練㗧岮憣牙潰礘几㷲䝣໡᱂㩑䶀ገ⿛愠ڣ⴦寙␫⣯㷤掺⚦Ḝ㹤縂ૃ䵧㪮ఌ․㒟ᾘἇ⏟࣡矗䊋ؗ㴄浈ᕇ儗Ľ姼䅞ᎏ䨓Ꮪ䜷㠁ฒ㺁Ⲫኼʧṯ炮絞㯒羑㈫碐ှ⃀⍜㳠ฒᰠ⮀省⺮㢅㜭䀭⠮O灱佾᳑рѨœ暀⓯ྡྷ博⚮䴆ᨄL¶ı泵̬ࢹ斨ᦀ糮⡍忽ᘥ⦑崍淲句䅥᷼㱄ㅐʠ໻⻮䴎㭘卙ߢ၈⁄ߡ㙀滦㰔猨漰㰠佮ԭ͟䧖స䁌琟✸❑࿮㱼磈汓娠࣯⠠徦䚖‭㧮㎢䡩亴氶㻼猑磓体૮喿፥嚖䴇㧦㏟情俫᳚ӌ箹竓尠ᯯໃ呝ಭᲉ娚⡐Í以ᾴ瞚Ϲ歽徇⾗埭ݙⲑྌࣻᗵ枑亩͖䀜箑犓尠槮⊭惜厬慧⠮౅柈㘪ཱྀ㲻ブ曓斠壁無產㐬ቛ㨅硫éŴἥ⑓͔ଠ㊰ὰᮽ㝞ሧ㴘娜௫柏乽̰õт毐⨠὇䯢磛䒛㴌秾珎៯仏Ნ䅬珮磟Ⰷ⅏磂ᱣ熙猨姾玫柲⺘島㣵ๅ瞓暇愠檡὘ẗ礧☊㏯枹࿟Ṗ㦰ࢥ怫箇橆⁼䏾㏕洜؀ࡨ២㘤ẩ宅づ纍涷摎慡僞䯃猞⛴灾|⿙὎㾤㨵涓䯛扏⑿䣜冞挚䘍ணࠔ⹕䁾Ӷ˥犐✇ẁᆼ㣜䦞ᴄ旪䰞ᝀk丩㹄౅磋媷糏ᦽⓚᖖ紘稜䯌§乪䉵㡋㫅敌㪷͎䋣櫞庛匐姭⮧杦〆漕㭒睹氓䎇⸁㾼孝岔吤༃䯫ݎ⻪渮㸼瘅璓瑷⥎繽孙↘ଝ䥦毬ា⚹䲑۔甠ᆓ䑷㱏檍瞤漩㐪刉毉៑⿿Ჱ㦠٥披僞⩎檠勜域ᴡ䗦Ⰶឮ慸弅㵜翅沓粇៮⵾䓟掦⬔砻⯱៵⹄廵㱊瘭瓫犇⍯䱇᫝䒩帹☛⯑ᜣ、幩۬璭潓罷₏瞼䭞ඐ✆☛珽᜶⻊湭㺺璥淓峷䠮綾筞⸪猉䤛䯠寰⹘矨㭃㒕笋混㗮孿⍠֞ᄀ償᮳埓侸⬶Ջ㺕炽瓚ᦏ䆼䨽岭䬍䗷⮰㜴濔峃㥜绥漻嚇湏惽䛛榚✐旹㎱垤滿Პ㰴玊ົ䶷㿮白᧚ƒ朔׻ᰅ垼濣淲㾨㛪煻䈷箏繾㘥涕䋧渓թ䜵⠏渰㲷㻩㑛䌨俖煿Ộ▖笉ᗧ毚៿⿲嵑㹋ʹᕻ恗嶏䃿睘宑܈᳥ׅᝂ⼿ă㥆秥焻敗䛎ʧ凞䎕䜖ง⯡堚滔帻㫆珍絻套㎏᫾寚宙琢㗯珛㝓⼹崛塺翖榋妫ᗎ偾㷙䆚ᴚᷰ墁㝏#嶫㽢盘౛俇杀璃䏞⒓ᴃ㷫㧧ጠ潀⎷㡊稭櫛岷掏枼竟枔㜗ฎ㯳㟦⻏巗㼺禅盻䌗䞎ᶼơ㮞ἀ㨛寺❡ນ巒孪ঢ়旦ῗ淏⋼׼ڛ弞⛴䒌ᣠ僮崼㢟㦖潿Р堿睼䍜ᜥ伐緮㯲㞕⸿幕㽞燅猛敗ᯮ㟼䷜㺞㜈䐕ᰋ㞒ၿ岠簢缝璛玷绮庆⟘禚夞䧻ᘈ࿨ợī㷁磝矠ₗ紹ᱜ傘ᶝ焭桉ᑐe䇀û媃㞎梣䏛⼮ቜጺ⮛䒚圃氘埏⹼ߝ㧂犽檤࿷甎奿䍞枑漇ϵ珲瞰溫屵㿎穽渻溗ጾ嫿⯛⎘匒揩㮮堘Ὶ得㹦籣椛䆷㈾ṝয়ᦕ∊旴毡眬漈㱙㺠癝榧捞ᘾ峿⟟羚ᴌ⏺eིᾝ崯㤶瓝簧磗Կቜ慜寕儮Ϭ䠃䝋欈搄絡糍硴د䫡䙞⯟外㼄䏥篟ྶ澩嶀罜簃惻枯䨾緿Ῐྚ缄㷤⟦ဌ溂㲛㰞绮摍堠势掼៙涜弚⺩⟤ၲ潌习Ձש縧䒗Ꭾ䭞怤懐㼊右㯛࿍漐㿴硁磳濋算✎矿䢚殛漞姯⟾ྏ濢㻓㬞糣栛沫搯㳿䓸洟䜪㏸߈䟲瑞㲥㩩縵疇眗ᅧ恠招ℒ圐搆ࠊ佇澊㷴㮑羭緇羯呰᷿亞ᴔ㜆丛吺ྉ‌峉ẖ甅氫寗嗎欽好̕ጛሚ⠞ན἖尢礱瓃ؠᢀ㋡䵭絛䮟㞊ᛣ៘l徴㴴盹琒ᨷ婏涏䣝亜ᄙ㨙只៖位湚㰤笉筭朇癏㮿㣜㿟挚眂㸓枱ᯤ帲㿒紅纡棳矯Ⱟ沷榜㌐娛打⑛埬庡㰦㡈㊋氷祯唾ᒣ咜▔္ᗮ䞿ᎉ潒思㳉篫瞇䵯炎晞௞ࣜ爊嘃㯝㞛ᾱ屘篾୽痋喯圿ݟ岜⌔樔現寴⾑幮㵟㦵綅矇竛㯱ڽ熜ⶕਙⱰ柿矮会濍㺠ϣ笷瓯䲾⃞䮟䆜慥爫摋⁖䃗屺礴㝻懗囃痮ờ狞ܝ瘔᯽⠏༨幅㵂羥秽缛䔯⥿坟厝崕ᖓ戣ޢ⽊庩㿐紼竻絍篇੾厽⦚憌帑寯变朠儀ďע罍網傇㷾ߜ㮜䌓娛寬᠝依幺㴼繭綝翗䤏ா㷾㪘伜ਃ᯺外㝂䀷㶛㴼犛熝橯傾籟垜圛稗㰀ဆ੄䃐ϰ㮾瓻牋䅣桞␡ᅆ䤦༛⛯៎濖ẛ㴾㷝犫硷氏ӿ㟿䖝඘缏穛砚㜮漚㸔㱵羈༷眠欜媮᳚稠搏ఝ倶ᾪ忈⃭ڭअ慫䴨ᄠ磞圥㘪ᤙ篠俥➮⹯㾊Ӑਤᅷ䨏ࠡ㥣㤞碭ਫ栴偩ῲ㼼嵉粈罇漷䚿⧠湐浜㦚琳㑃䰎㸴缳ᵓ瞫柩妿㤰犟Ĭ㦜㒞ȴ健染徵㹣爝畝撇䂬㙶䢞愝⾓༘Й㟽⿉߅椙祣筪ٛ猪渡導Ⴇ䈑㬚⺴⿋㭑㿰纖窝爻术屏᣾Ϝ䤚礗㸇搙ᮧ濄㹑㳻㶵簧繷䜓♞磜怡⟙劑易ᐮᎮ⻫Ơر࿥燫擷㱿㪞悡㤨猐⟮㟨俿徟㳯㭃シ竟ቿ溝㱜⮙紞擘㟶䒙ᭇ幅ụ穝疥亏炈⊮孜匝昑圀埡柇澺⿒纪筙籧戛嗯缏Ꮭ斚䫛丟埧係潵ဠ㼎羻瀷砯䓿㵾䮝漙⸘礄ᷣћ箧役㰸䟁Ԡఏ儷㔿燼㒝Ḥ⊛␊⯴瞬⻽㺇㣝程欗燯彾ɽ毙㤗ऀ娴=Ò伞⋡Łј㢗婿ێ牼毚㤙䜅࿭䞳㠘㽅㸪籭碗沗檏䱾▞⤟⯓䐯఑凟႘徕഑篥綃煷刨䕿尠䒃琒瘏ఓ࿣ᢶ㼀懱羃猇爇捞ᆰ੣姡䫯搆橓Ὲ恆䞴懴䛬竅數ਛ纞╃玤䖦ᠱᄜ″⍌ₕ縎Ԃㄹក簠壁Ƣ楘幗᠑崟㶡怑Ứ渝砧瘓捇擿ⱍ⼟⿸ߐ䰧ᐔ䠆捥ὑ඾䛝ʳ祏江䱟塟ㄘᐑ䰇㟥῁澹㹤簵繛緳甏楿⩟ᄟ礜⬛㮜ȹ䚌罭瞊糀޸痆惯廀竟幀䴞瀩ా栚⡵⁮㻘幙㪥G渨ಿ䬡旀尟ਔⰯ௡健ဍ㺭Ɋ簳瑱ᇫ䇀䈞嶟㱠怪 ⿡呥⿖䈕k紷磋摿䔀廞͝䫿㨚戛丈柱杁耝紡篒甗硏筅Ḟ䩝ₘ删⨐ῢ࠘⍷凍㳈绐Я昋䏏ゟώ㸽椚瘏痬ᾼ坰廝㽾簙ࢯ瓋䖯ኞ䃾㲞椞擰ヾՎᛎ挎‡䔞州⏞緞檞糞䇾磾㪞拞㔞䚞秎滮扦෦䜞潠䭞⸀礮䜞狠簡漰弞Ȟㅞ漰䰀恎捾缞捞↞䘞娡ᨡ樞♞䦞爞熞䕾峾┸溞䝎ᨰ⠠⧠स坞⽒瘞墾佞拾㉖氞䷎燞⃞㫦ᅦㄡ婾Ⲯ⤰Ӡ䩠ᴠ橀痠ᝀᙾ㤾⣖礡⩠┡੠ᔡ㗞ञ哞အ奎夞ෞ朎㷞䉞刾С㌡搡樾ڞ姎ഞ吶䕾㵠Հ盞欢⸀⿠缀刡ఠ嬞⍞䁮収䭠絠⍮۞㕠䤪ᧀ䎐暮伞橠Ȟ༞爡㈡ᵦ䴮͐㘜ᥞ㶜䬠剠㣮 ५ₑ䝡㼥罆¼䂪羆Ă㌢䄏䌫ὥ缲䃉㽜潁恡ā例彗佮㭭åą»❑彠弯㾇弭ì䃍æ䄄捫ፚ澓罗捫缢䍾䃒伵༬ἣ¿羔従¦侄罘ÂὫøđ漳弯潉澕㭪Ċᾑώ漽箌䄅罚Ü䂧伸䂮ၨ⠴㍟ࢎ徆硦䝌孙潗὇㽍罒ᭁ䄑枒⼰ὴᜭ澝౻䃙Ⅻጩ恾%弿彪䢗䃝瞐⼪依³Ĝ㽰üὁ⾞⼼彑⽙䃺㽒ὥ䂪Ὓĕ㭺ὧß㽨䃧᝗Ă/ÎĈt℔ℏ࢐ࡉἹ彤ℋ桑祤捑㾊ă⾋⁮彜⽢Ἥ⍧ᾇᾏࡕ⡲⢛⁕恸⡥⾋悒缮í㼣ᾊ罱ཕ⡅箚䢊⃟笹偑禅侎⃅ౡ€h⡷ⁱ⃯眪䃄J䃢潝㭺䂨ᘿ䃝羟㝪⽐Ὕ圯䄋宋庎འ⽢伡䂱⍖ፖ总美⾕彞⽍弰⃤澘罄ā潄潤´澈⃴罅䃓張䃱Ὀၧᜫᡁ愹羄ྖℏ䎚º䎟⃫弭罘例䄑ᭃ⃽⃩伩ö䃣罌ᚐ惃⽅ಃ怦ࢃ悚桞䃨㍕伵畤惈悥极䃳₠ℓℛ⃃é䄛潢惲ᾈº㼱⼥䃇⃸℁睷⃯Á羝䂴c䃞Ὢ彫BÅ౨傈⡿₷ࡨO⃧᝹美愚⁶㼣澞悴>從¹㽋䃏ά杬愌惒潧彩Ę箝౹愕⢘惙࠳澎oࡕè眷弤恉⁭惝ï罫潌ᾑ䂸羂惸潲愐₣彨⃪愋À伺惐伵ጹ潬ô笨䃫ἼïÞ羆罵䄙桜µ缫䂡É悱ė佽漣悧徝罥惨嬣࠭悹࠽潝惴ࠨS玏徕Ĉჽ漤Ⴤᄓ潃惘㼳愞⾍弳¸Èℒ悻悢Ὓ惌⾔罚悪弾㽌Ĝ䃦 惺Ⴥె缮Ἵ‵⢞悿⃪彟䞙羍䃼䃎ᄏࡖ⃎㽍ὥ⼧὚罚⃑ℋ恁₲安⃟恤ဩ⃋Ὡუ὚ᾛ子mὐ⡥罥ᄅᄊ₫录罀Ⴛ徟潔ჳ灤ᄒ䡵⃰ྈ惉Đᾘᄝდ獘ზ罸႖፯䂴ც䠳漻უ፣惕㞏罼ძ⃻瞋₧⃂჎瞉䃊惔澇ℒᄔÕ䄏ࡱ㹜⼢羞侁㽂䄑⃢䃽䃙ࠡ惎㾁塚ὙὙႡᄃᾍ₎㬩愅㆙₷伱杒᭧ᄌᄐვ⃰Ὧ㾝ౢ僻ᄌ㭐✵依℔惡㬺傷ჃབྷႫ℃Üὐ₹䂫ÿძ惗漸₰佔Ć㝡ᄜ栯₪栺徏࢔傖⡘❫Ἷ垊₲みଡ଼⽽䌻圥儑悢Ď悭Ὂႍ὘ἷ⽎Ὥ儅὾惟ℚႯ࢈僭灄佩℔垊⃩地䂣⁊⢊⃡Ἳ僛僗⃩զ僯è⡍ࢊ⃻ᾊ⃁ი罟❶კ罥⼭᭮჈儘僣よ䂦ჟ悮Ἧ愃ὐc傽᭑缮℘ケႹ⃀惁º䂰孷儆䂥悳Ⴥ惰᭦傰睴偝₫羚儘⍵怳⃰杓₶僲惜ᄖ僟჊㽹䄎僋ç₠傧悼⽙࢛彶彲䞁罔:࡝⁉‭ጡ⃑ᄗℑ傻垛儉恧ၢ捀ヾℒ签ヲ獯悹὎罥⼳⽉ 恲℞卸傳僐ヰ嬦⽄你䃾ᄚἹ傥僧ိつヤ➎¿ጿ­㄃僿䎈僭დ୼僕⽥漷㽂ヨ悶䄕ℒ僿彷ヷ䄏ࠠ䂶⠴ş傠羞䃲ㄜភၤ捲だ烆像羘㽶儓惌徙䂦ノ僱潻悶ㄚ㽴Ø℀卑祟ܦ惘䃂ፌ焑䍓ヰý㺄䡑傤惝炖㾊Ⴆᄘ㭢Ė㽍✫儃䃰債䎃᭍䃰ゾტ䂻ㄒ䢇情వ儂Åヸㄘヌ#⁵ㄕゥᡁ炩怸オ罬僲㮃ὴ儞მὨ儌僪䄍Ⴥ₦䡟ㄐ烮恨烵漧䂡༣ࡕ焀➞フ惯₇႟ၓ⽚儀⼴它炪ㄔྜ愊ゲὺヰℚ・₪悲ჴ炴à傡儒丫✱ヅన傳㩀䅪⃉པ筂儘・1烃炵孪彲烟⃣ᢊ⃅羊⃤僗債æᾑ罜µᾃ焇僞Čąᾌࣔचݜऎ焉怰छ储ㄕ惞炸䂩₸₌₦ᄏ⁩Ժऄ⃱ཟ符ࣺࢻᾄ僥⽘❿僧⾊ᢆ惽僀ㄚ䃈傻ゴㄗ筺嬻₝感惥烙℅焞孫烒⾍䜣罳ᄖ┴ࣣ焑佧宓⼤ἱ⍕ࣈ焃惈罳愀⃖傧炾僘烄羃ࣲ჻ú愀僬羊₲^ႊ₩僔I傡罊့恗â࣡筝₋㭦䝣⁕ἠ箒恌怩炮¿ࢸࣴ墏烙࠮徝ᾑ罠䢤僖ზÞ彍჋彥₠཭权ვ潧䂭⃅弴䤌㬪楺傲ㄓ焝⼼䣸瞛缤睭ང瞐㽏坷罈㾗缷⁊ジ焛⃟罈㝨潲㽀漼ჸ烆垂㼸㞋༶䤒㼮傳ࣛ℆ヂ弻Ĕ烫࣡僪ᄎ彲ࡐ悆坪彗䢟悛ࣣ㡾၉䣀ヷ僧᝻砻 ၕ‭瞖彫⁐圤悊⃢ᆖ塶⃮⃰储ࣕグソ䃖炸䣠ウôख炻䣴イ䤀愁½პ㝢䢲儃Ⴏブ䃰᭢䢿➟ĉၼ䤀焜䣅彿䣴㜧坛⾀㽧罇⼨㽪䣿圬眺䢻烚䣾坿⽻⃏ყ澜ᄇ烪㽷烁䤗炬烱䢥焉㾜潵⽯ផ⼢儀⣯佈悯䢸悪僲⤙ᬱ往↍悳䝺⤜㡰⣇圧罤睧⾄睈⢽傸⢣ཌშ缪瞝ࣄ⤈´⣒悽徔⣁潡䤛愞傼⣇㝘䣵羙潤䣷佖⭦⣴䤍烇䂣ࢅ⣸嬾@烔惠⤝ಕ恊罂䣐⣶⣲䤖⤒䢷罎⤝ྗ⾘⣶䤚䣞᝞䤁⣋愘Æイ烬⣩⣯潼⣝䃡佢⣖ཟ潒ᮝ⤖炗㼪⣅࣌᚟⣹彽潗î灅億Ⴝ悪儐梸၈棠㽃⢲䣰㽨⢪䢫⤈㽘⣾⣑䂤㽛⣤烉䃓ࣇ焂Ⴌ⢩⣒Ⴏ烢⎈儆Ἦ烶£ὀྒ䃔ㄊ䃄䣽ო您棓桓潠棒僯䢧ი棨梹挻筰梜ℚ⣧箞棱徆⤛⽖⣇羇⽝༬棱䃠₰á⣘罾䣜梭ᝑ⢻₲梫ࣧ悻ᾖ彜⽆ࣺ፜⽛孱έ灜⽇Ǝݚ梧䤔ユ棸㮁棿ធ⢮棪⣘卋棈཰椈梳䜺࣍⣣⢶⤄梲倩森⣉椊䢹梢惤⣼椄⣥棢椇⣈⃕椁䢭棃炣⣀ハ怰䣺⣜⽼⃨䢮Ùᄂ怠ࣔᤏ惗₶㽕恩ज⣅炥⤜僳孇椌エჼトც䡷梣⤘䞊烮灛Ⴘ椕⣺᣾㝱椐⤑棴椓⣿棸⤟棻焜瞙検Ⴇ⣮僶佂椑⣠佲椉⤚༬Ê烞ၚᣡწP䣰䣍䣝ὢ烮烼Ąオࣀ䤚㌰䣸ႄ䢋㭎焐䤈䣸〳䤍䣨⡈ョᝰ坨⠣ᤓᢾ烑⃖罳䣈䂿愐V缪ê⃖缬sᢪ羀恘❩჏⁯ᣲ它Ὁ⁕烺梺䌠壐烀墮℔ᢾ㽍⣉⁌₽棗㭈夋ᣘ壊网祼ᢹ羇ၩ嬵䣍❪₦罠✤壁ᡦ№㾋㭿ࣅಝ‥䞞炢壉὿僼壵὿僧怨墵䣢壪壒࣯…处墤偀ㄘ㭣䄒羚梥⃥⣱条為烗䣔䢽烪䢞壚᣸嬦多ᢳ䞊夗棑梳⤏棔森ᢾ⣷Ⴄ⣾ᣀᣁ⢰ᢿᄄ炷炨ᤌ⢱䣯烸䢯₮Ⴖ焓䣫ᾜ⃺彾塢焛ル䃢ᣕ坟⢩壡壵⢬䣝⢩夋宎5ს椔㭗壆⣟䃻⼯械㽏椖ᣎ䑥壋⣌棹梡⣕墥棧热墷澂棱ᤕ椖パ੸၎㽩჎⤊⃉烳壄徑Ὕ㹤᢫墼ᣖ墼ࣵᣵᢵᾀ⢚倥コ䂩⃉焊ℇ⍬ᢹὺ夎署厕ნ᣹⃤gヂ⤇バ惏墵⣥ࣜヱ卮㢿䤃㸵✮ጯ壠枉恏⁡㢹壶ᣙ壠㣔坊䣎᣺䢻⣠ᣡᢲ愆ㄈ㢰ᢽ壖ヒ徇偑䣟ࢽᢣᢥ䢰䢨䣢烼墵᣹⢶㽙ᢳ^᝸䁞゠ჩ悻夂⤗佱㤑㢧夎㢪ᣤ}㸡㣄繥佱㣮⡨䄁㢹枏㢪⁨䃤棟墨⢮⢥壗罙㤋⣝ࢼ棅㢫悵㣱⤁ᣵ棘㣨ᢤ㢧ᣝ᣸を℄ᣙࢃ㢣᣻B夛䢧スट漠碯òᣲ儔䣯ェႲ礊₆੒恏䑟㢱⍚磎⽥䡛罄椟壍྇罀㢨磅夆債壳༨㤞᢭墤磐ᢴ焕㣉⣝夒棳炏ᣉ恒杖㽞㽲⡏䞏᣺⡋ㄊྟࣽᣎ㾀䤌ᤅレ礅ᢣᣗᤘニ壠მ㤖㣃笼Ⲗ梪磮棤F礙ᮘ{傭悟䢽⤆潹侘㭇僒㭘瞃⢴棐碮ᤎ碰㤅墥㣵壸礘烢ᄁ磍壸㤉⽔烽壈ᤎB獆ἸҪ缽䡆ἤӪग愔礝磆㤎壜僻夑᭻磷磒礗䣻椀棈嬷礛礙ᬳᡑラ壧筦࢒ӗ礂䤖磒䣮碹㤎⣿磾礟礞磠ӳ·⣵㣧烑礗⣀᝘Ԃ㎞ԏ䍄Ԃ㎁Ԗ㱶⃭磲Ä㣒㣈䣴ԗᣯ⣓梦棾壸㭊Ӊ坎㣨ცӝ䎓ត࡚漤ᤇ梵甽Ԝ℀磹壯磓⣎磹㢾礈烶Ҿ᝞ᣚア棎Ң梾ԅ䄕⎔碶嬧᣺ᡏݞࡤ䄑ὀ恥᭜⼷䡾㽳棢礃磿⤑ᬣӱ徛䂷㤝ҷ䠤᣺磉ℇၬ䁻⁩嬦礉㨪✵¤䒼ᝃө㢳ҦӬ罫⢯罟礈礄漻Ӄघ磔⣤碧⃧ҷℕ⎀坡㽉礁㼹礓㹚ἥ磺䞁㾅碭磭ᣜ⽕焗㢯孳㣉ࢶ㣂磒᭴䔘䓤䔋椗アҾ㣋磘䓈䓿偺碻羄䔖▐ࢩ㢯碠㣏磓ӆԜ䒶Ӣ䓻⤖ҢႴ焛ҡ䤄磨Ӵ碢墲㭌恧⁪彘ᣢ㤉Ӆడ⠲罜⤆㣶㢿⣡徑ᮅ䔇㤕Ӭ⎅䔝䜣ݝӬ⌨䝬䓵䒮磩梿磍䓫ҽ䓥㤛⣁磒䒱礍夃䒭㣉⭝‧ᢰ᡻䔙桝磙ә䈡⡈⢊⃯उၓ棇䒡䔑ᬠ┓礁壳䜣ކੰ圪Ӭ⍊ⒺӖ磰磳ӦӜ䓬梢䔞⢸磈Ⓢ㢰Ҹ㢱ᤐӗ炤┕㮀玀⡸壊ࠣᣣ磻㣧䢬ㄕ垍䣕Ԓᢵ畊⒰瞊繭健䓏㽥⒵䓯椀Ⓙ棰Ⓐ┍䓖Ⓜ䒡磻Ӳ䒨⃸ⓐԒᾑ磈ӱԑ6Ⴚ䌫Ⓩ⁋⒬Ӈグ䒪੩䣄伹Ⓚ梩䔇┆悑孓羊⣟䓋羏⒠䄏墻⽶碰磖ᤕ䓆┉椙㢨⒠Үⓛӎⓕ㤘ⓓ⓳䓥缪烷悹һ䓗惴Ⓟ⾜ᤉऀ䓷䒪ઋ缿ⓜӁ壕⣪᤟ⓟ䣳罜⃭ႊⓟ⓪擞ℶᣀ┚Ұ┓ԆԐ⓽⓽䒸擣┋愃Ⓘ⓳⓾ҩᢰ傽⍪烔⓹ӕᤁ⓼壑Ⓖ僂├撪₅⢯䓹⓫嬹撯儙ᬵ㺊撢䌵攍ᮈ傉᎝᭓堳(࢓獀㭕猰㭎㺝率‵攁挰〭嚍捫猷⁀汸獼攇㽄厕擇墣࠵擺磃݁㢭ࣘ彅䔗擬᭐怴瀩ၭ擐擊⡽撶㍽华ऋ㼯㜫掊筃ጣ撱⁕⌽疇厓䡉攊へᓳ፛棬笿擪Ⓔ杲㮅┝఩恼ᓬ᭨ᒸ;㼡畛㽂ᓷ႟擆倩⬵⎐䡴ᔙၪᔇ攏䃂ᒮ❗棿⒢䍤းᣥ⍟攅灮࠼㎚ᔛ擰惂੎ᔖ灪磤qᔙ᭰.ᒱ⎉ᓥ⎘ᓤᔒ乫ݞ恇❝㭟ࢃፙᔑᓰਖ਼࠹ᔉ㩽ᔀ礘傖⢜䡸倬㽲⡣″அ獀㭞┹⣞ᭅ⾒㎂箒/岞㍵㵿綕㵇絳㵠̬甴Ⲋ屦塂ମ宄䄫梒䜲⎉Ὧഠ⍇塺王弤板匣ᔑᓙ࠽ᓽᔜᒣࡣ㩚ⓡ࡮炀⢌sᓏܫᓑ⮐倯䢉怺࢘䁭枚條攎挻ᔗ睛ᓫܧᒺݣ㪓撪͢㴤䴰Ώୗ⑟ᔊ怩 唍㹀哽❃ᝡ⑚㤱㕨哝㮈哮ጴ唆ᒩઆਠ2⬄䣃⓴橴冴䙴登ᦴ宛㲳⠠䅴尠ᅴ䳰㠀㙓ಽ㥴申ᶴ䃟〳ἓ⣅߀⓴嵴笙᠐⑕㡋㢀̨ ḛҥⓁĨੌ㣴䶢㉡ḫ㔡ⷉᣣ㾧ὴ拝ô爧ჴ熳೴棴擴猪 ´檔嵈᪌檚⩩䩬B橮⩧䧞⩦A⪑⪆檍榢䩯嶾橩⑄†ু橵ᦨH᪕ᇗ檖䡿橲⦤᪈檈᪓Ղ4冲⪅⑅᪆ය碓砫䂸⠴喸+灟㾺䦲䙞檓ᲈ⑀䩤剾巒␬䀱⯇্ᩩ㊅ᩫࠥ᪐媕᪈婢凃䧝᪌ᑒ檚冫᩻᪀Ꮖ᪛槊嶽ગ咆羡䑟᪀媑䧈婦ઁɡ䐾婶ௗτ婺Wς凚冻䡜䏉ᦽ䩻䠦ᒡ徭ভ俙␦㢣婤ᶺ婸␤␱檃㑕呖⼵媉凞ٙ冨屈ㆡ๖彘㇛扃倰〺妨ׄ繋戵媕巑姓冩琣ⱜ䃜䁟֬护‴级偍甦偒⡎繎偞彁値䀦䦤䀩㧃◅㧌‭ၘ䗝ך尧៌ࡏᯐદ㪄ㆯᙐㆩ湇砬糓砯ƹ^㩽ᦱ㩸⦩㩽琹㩴㦥㩵㪌‭㩩S㡾㛐僃㪊≔䗙璒ϕ巜液⦹媞婤抒穿㦢榹硳籦䗛䲧඲➼Jⁱ৏㑓䠬⧒⁖㏞弢⦹䁑栳ᩥ禡㇅穰灕窚冠灔㐻ⷐࠥࡅ‮᪎䎨O㧑狞ኯ橥燘枩網⧗穪窋岐ٴ࿘ᢾ䪛ዅ惖䷚冥ᑀႻ槖ᩩ崣媟燕⪍੧媖䡪_淁璇৔ڈ橭Ⴥ䧛 䁄媁چ෌ٵ䑜ٶ᪀লٿ\"٣䩦ٶڙ婲⦩٨婩ٴྱ≄婫㱟Ꮢ准䀦␷⦲੥玪ڈ䟋搤恁桕٫䡊婮䏜忆⡐敟㷕砦綫搡Ậ纵Ʃ廜纸₷Ǐ抳⩿ቋ檎傪彆彋お⠤䁜;搥硕緉ㆰ䩡䑆硏槇٨媇ٻ犏倥း᪗犝䚓㲉⇊搯ٿڜ亣媁桊䪒δS䐲⧃⿃殨٪竀♣䚓Հ劔俄婤⚓維垡犏ٴ喿媆禦␽䪒徤䙩犈T♧渿媜紫㪕婐㪎ቈ㩫琣Ⱔ㩩灐ֵ佚㙌㩮せᑉᠤ䁂㪒Ī㪀䰣㪆㪇䡀献㪂橗㩲硏㩦=䁟㪙砤䁙㪅㪍ו㪂ࡘ窝㪃⫔穬ǐÀ㪀ࠤ䊧㪏䄧⚁㪑㪉㪝琠晨穸穽㪜䮽ᚤ晭㧖䡶硟䙱Ն♨媆♤檕䧇犂濞䙘橣䦯汮䮼檞⑅䪘喻俏灚♨E暐ᜣ租㻉墻ƺ఼᢯䩫⩣籟䪏䷀⪕ⱐ⪏⩴⍒⠸槈઎㨰瑛ⅇঠ᪘䪋暜䷅暉暆窆䒔崲ᙶ৕晵ᯍ晵硕窃晭΢ᚉ檋䪇暀绔㳐⋏暓ⱋ⪏偛⪀ᚇ⪐ᚗ⩹㏈ᚏ獘ᚙ窃炳〸㘰琿ৌᚐ⚆ᇚ᚜䷐᪒ᙾ⑶究ୟᙦ᙭垭晴ᩮᚉ䖾ᚄ䚌␡ᚖ⼫䩡㚲䚕䆯暂橏䪟晻⩧⩩琷⪟推⪜涻ᣓᙻ䦦瀻᚟⹔᙭䡑䧉᪘䩨噿ᚚ⧊হ晷悂_ᙵ晸噶ᙤ嚝穴噠䁳晷媈<嚈Ⲣ嚚᪻䪌红催㳙ᚁ居᚝瑆嚕嘨ᚉᆸ᚟殫ᚄ᚛ᚒ⦹噩᪗᚜ᇃ嚛ⅅ䦠!䂊ᠺ₊͖㇦⬫ୖ❖⽖ⲽ䊋婩仜∍咠ߦっ壬䢥ზ㝖╖⃁他⽖㦥Ềೠೠྵ䶄ð㩽ᗖ㷖㬤౉䤠ݴᒓ䟖Ᵽ咊㢖◖ⶱ䆚取⑘⑱喱䢰߉夠ᇸᱭ嚖㉃匜㚖㲖㥀࿸⾨ਠᔚ㊖┤ࡶ㽦ᖱ䎖㷨஖➖␠ẖ㠠ᆖ⊥ᄖ㎖㧨ᔖ⹝嗼㬖㤖㜖㹭儖⛓䌠ޖ㔱䪖㝴⃤ᘖ㸓帖⺖㿖↖⢖㕀᥀ถ⼖㼿ᒖ␮Ⱞ☖␮㷼Жㆉ䰖㾖⠖㘮㣪ᔖ㴖㌖∫ᄖ⸮⒖㱪⬮㔮☮㥀݇俣娖㞖⯖㶲䬮⅑墮㮖‮㯆⧰̖㠮ギ㊮⥑尮㨭圮㘮⦮╠㔚◖㍑䏖⾖㔶㲮➮⿖㚮ₖ㮨࢖の㎵䑺㟱幭䩰ᭀᗐᧄ̠ᡤᑤᒮ㪖㩽ٮ⹮㡠ᅮ⚮⼤࠮ⲭ䵮㽼ͮ⑤ܮ㌜⽮㹮㍮㦥ੰ࣠ׄࠫᏰ⸠፮㥮㰖㋄ˮ⫮⯝埐㛮ヮ⡮㭮㺮㝮㋮㸠᫮㗮⻮≮㒊⧮㟮◮⢩䳮㋩塎ⷮ⥮㐖⾮Ⱂ⬫቎⁎㴮㒓䅎㷮ぎ㱪╎㑤ᦥ᳚㞮Ⲯ⬫᭎⏮⧰ϩ屭彎ⵎ㌜㭎⭎❎╮㶲兀୮ノ㜉壎⣮㌪ㄠێ㦥Қ㋎⇮ㄠ෎⃎㼆㱈ᱭ䯎㓎⧎ⷎ㗎㷎⤮㋄Ṁᛎ⟎㒓岎▖ゎ㹭幈Ӻ℮㙎㴆⃤Ẏ⊎≪㑮ⲭ喎⚎⃺㋄ᖎ⺉䮎♎㝎ⷁஎⴖ〮ゖⲭ䙠Ԏ㼖▉侎ㆇ䴠Ҏ㾮㍄ⶎ㛹䊠ᔄીឦ⺠ીΰѰ̈́ᆠ̈́᰸ḇ弎㮎⊂㲇幭乀෣噀ٰϣ廮㒎ㄠ᰾ㅀሾ㨾㔎㡮⛴ʖ␠࣠ࢰীࢰ Ѩ䠦᳼栺㝄;ဨ䠭၈䠳ဨ䠠*⑨ց摨௻ሠѨ¡溈ʀѨ੨Ѩ ࣄ␤渢$䞳⮾㐧⠤␫搤␨ᐤ␣掂 ᎂ %咱䃁➧䱧䲋䧻䮧䶨§䪧䧅ฺ瓹熧䲛俱䍁烷乧仳䳽ઉь΅Ʉ޻㝖倏爍ќɄ«ठַ㚑ލ牒ㅜڊɄq䭂߮㑡ȇ㎽䨮㉄Șへ㗃玉Á⇷俧ۛ䷸睷䫰䤌୼ӄ҈炼۸౛䫋䫢抱ڲү䱓۸௷䢉Ç仜ɄިΠů䯑ȶըǁ佔ϑxデ低པŏ云ը޸䩄ǰӿ㚇俦䗨Ӕɳ䤠ۧ伬Ʒ䢢息䫄ʯ䥯丯䫟炯䬏䪡琏䠷疯䤋䤏䲯䠷畯侕ݯ䬒ӯ仯䷐ƿ䱏亠ɶठ߯䵅ڑɏ䳇䯾޻㝏䡸㓏䲩Ջ㈇亲㝼تɄŐܸ㕖ಇ䲏䷼ß佔Ə䶲ミ倗侏䰿䳦䠻䱷䴿䵿㈗燴㟭䯵ଁ䤩ד㌜瞗㌟㉬䯈㙾न炓ぷ䢸䨖आ䯸㜟䫶䦠⻳㝨瘄䮱ܯӰ䠶佘೷ย瞵㇭䛁皿狺⚙䱺৾ڔմ֔˞Ô܂؊䱽䨋牀⾜犆㖛݀⣜Ӏ⽔רƴŐķ䧀⥀⿀⯆㔢Җרƈލ䤀⯀⭀⼀⫧㐞乛㇍䢢恀⢠⶗ર⤄眼ಶ䣸㚑ăヘ牠⮡Ű䲎ヅʠ䴌狠⬃䇠⾍獔䟠⦠ⰰⵀⰙǵʀ⣔ۀ⽑׀⥐ⷣÀⵄ㘀ⶀ⾀⫐ⴀ⸰⹞㋧㚀　⤔ـ⨰Ⱉİ⯜丆䶙猠⧕Ѱ⺰⥾儨⦍䲐ⶠⳉƀ⮀⸟䡖Οㅠ⬶ୠ⿓ム⻰⣆㗰⨇ƚˌ䑐⩺๐⿀⭐⿐⯉Ӑ⸕Ɛⵐ⯐⨀⺀Ⲩ⯨ⶐ⳿฀ⴐ⻈⸐⮐【⮾仍䬃傉ƨ⤷丧䢝䲨⦍䴐ⲡ䫢搀⽐Ψ⽲Щ瑨⸩瓰⩬䣀ǰⲝ䏰⻼ۨ⬕䣔ɐ⺐⨐ⷐⲀⱈ⣐Ⳛ⵸⦕烈⤠Ĉ⬐⻐⬀⪈⯈⨸⫸⦂Аⶾ䱰䶈⮅㐸⯇䨏䡈㗘⭷䩋ࠈ⻷䰷`⭊䱂恨⭀伸⽠⤾狠⺙䥐䙸⧐⽘⹘⦭߶F伪䫜乐狞ギ҈ⓐֽ乺䵼ʐ᝞㉜ㅜ㑕࠙ٸ㍲۷⅀ƥѧ㚔̔˞ܩԨΊҹஂㅀڜيӰ¨Ҁπھׄ㋗Ɵ灜ȕߤ朄凤⻂σ丘㌠爢т㎿瑤⫓瞠زӄ⻄ⷄⲖԘ㞕ʄⳘ⨋໘Ⰻ஘⶟䢸乧ځ♍Ƙ⠱䗠⹰⻺䴘⬜猸⣰⸘⣂ဘ⡸Ⱔ⥈⥸⤤ⷈ⬤⤔׬㖢䴠爼ࠞƄ㎄㑤⼡ł㗚㕤⽎㙪¥Ӥⴓᎄ⤛㟤ⱄ⴨لⶒࠄ⽄⳨੠˄⧄⯄⬚䒄ⶥ঄⻤⹒䴔ⴠDⶀ皊Ȓ㘄⭚㠔ⰴ⨬⸴⴬⬴⧕´⬰⭸爨ⶸ⬈⥾唧Ӓ㖔⣄θ㙴ⳉŌ⬐爘㍴⽂ヴⳒ狴⹨⫰⧀ϴⷦ䡔⼐⸤ⵔᄈ䲖ٍ¤⠣㗺ピ⥐狞۔⾤ⷔ⭚㟔⼢伪ʔ⥗睤Ⳍ⮸㖄⺬⯤ⶬ⼔⸔ⱖŬ⣄⭬⤬ⴴⵀ䜬⺄⮎枼ⷤ⤄⮬⮁l⮂ఄ⭄⵬⬦ݬ⫼⢄⼴⥧Ԡ⢰⵾ࣥΔ⡌ⳤ㖼⥸㞳㟤杌ⱠԜ⾲䤘⢲̘⽰ⲌⲸ⦌ⴞ䮌ⱘ⧈⬌ⵔ⸌⫼㇞䷼ㆀ疤⩡䁤⬼⹤⹺䪼⫼Ɣ⪜ⵌ⾜⿼⾄⤔ɜ⦇ਔ⥄⭼ⰬⳜ⳼⿄⵭ǼⲖҬ⩹Ĕⱼⴄ⾬ⶬ畜⹬⽜⽼ⵂ⤴⽂ⰵӂ⧬⿄珬Ⱏ↜⾤ㇲ擒㛫ਾ㎯䶘ⱽЬ䥱盒䯌⫋れ⢸⵨⺌⼑́ट亭Ӱܑ俜⮈⼣䈯䢣伲串⤜⮴䕖䰚䇌⮑䡢䴸⼘⻴⥨Ⱈ⤞䭎䜼䇢⦬⿂⡖ȀА砊䓬⿦㗼⠶඘ㄪʬ⡜⯢⹼⮊Ȅ⫦㏳ᚢޠ䄃䭖ܒⷢ⬔⨼˄⩁œ焝Ʌ䖒⫼ޒ⤬䏒⯂⿢⨢ʒ⮪⤽䁪⢴⸪⹮凚Ūⱜ⨼⿘ԸڒⱤ⪑؊侪⻼ⷜ⩪⧗枔⡼ⱊ⪪⼩ƪⵊ⫪⫊⫬⢬⣥͝И眊ܪ⿒⿢⤹ê⢼⻜⣂⻊⫂⣥ǝ䬒⧂⿊⸒⭩ڊ⮪⺁ᕄ⡉ٓ㘺ⴂⴺⷪ⡠䁊⦺⽑䎺⨺⤂⭌ӂⷪⴑ㓺Ⲫ⩠ʽ䰺⦒⮊⮒⬺Ⲱ劈ⱅ侢Ⅵ䉁㔀İⴀ°ϾǴϓ䋅ŀ¡ㅂȕ۪⯜⽑䳌㔼煡䟘⤴㕨昖प⦔㉬㊨⼜⢦⼮ઈ๒⵾㕒⵰⮲⧴⾺焢⧒⦍ٚ⩼⤩Ǻ⣚⧜⾊⾒⤚亱上⵪Ⱂ⥜⩬⨪⮗ԪⲺⰀׂ⢊⭬ⷦⳊ⿦⫚ⷪ⹪⥆⿆⪄㒆ⶊ⺆ⱪ⻚Ⳙዦ⢒⸆ي⽚⭊⭸⼊܆⤺⡆⻚⾡䠶⿢⤖䬆ⱓ䐚⾒⬊ⵄ㖶ⱄ⡶⭴≶⻚⢺⯊⨒⥚Ⱡ̆Ķ⡺⥬⭕䫶⽺⮺䍶⵹ö⻭⍖〙ɚ⾆⫺Ⱡ͚ⶪⷺ⬬⭺⻥ᗚ⾵䨥゚⮊䪚⮐⦚⮚⹖Ԛ⻀᏶㈚⥺⿺ⴺ⼂ⲯ゜⾕ѥۆ⴨⶜ⶦ⫃俲Ⳙㆄ౒⵮⩰⨛୦书⽒⨢⡲⪸⻒Ⱗג⢖⿶⢲Ķ⢶⵺⪶ⷪ⩆⧆⿺⯶⻦⮴ూ⽆Ⱚ〜杺⾮Ⳗ⢆⥊⳪ⱶⳚ⸆ⶆ⧅䄎ⴆ⬎ⶖⷖⱊ埪⥎⢎⨶⽪⦖⽞㊇Ê⣎⢮⫎⩻׊ⰾ⾶⸾⯦Ⲷ⦆〙Ŷ⨊⪺⿎ⰶ⠺⦾⪆⳾Ⰾ〙Ƕⰾⱖ⩞⹖⽜ⵖ⸎⧪⺂拤⯾⢪Ⲿ⭷㝎⨎⨆⿞⻹㋉㗶⺞ⰶ⺖⦊⾞⥞ⴞⶦᔖ⸕伖ⱺ䒚ⴌ⫠.ⴑਮ⣼̚⴮⳹䋶⪮⸨熮⧕ˍ恣ࠂ⿢烹㖠䙌⳶嚈睮ⷡ䡦⪇捾〢ⵠ⾲⫒Ⲓ䦿о⭎⩞⡾⿫㋾⢥ǎ⨞Ⰺ⭆Ⲃ⣆ⶎ⫆Ⲧⷰൾ⺾⠡⳶⯞⤊⣮⦁ⵆ⻞㛖⼮⢁ⵞ⬾ⷂ¾ⰶ⫈ض⯁ⷚ㎾⵶⿁⡚⹾⫲ֱ⮶⪊⽾⹞Ⳏⲁⴊ⼡ն⳱⽶⧱⵱⾖⢥ݞ⹑ⶺ⧱⻞⩺ⵧ玖⩾⽽愱⤆⶞ⱱ⠱⤞⨱⿖⪞ⶁ⨼ࠞ⼎⾑⨡⨱Ⱀ⯚⺖∖⫅䰖⸩ড⾚⫠خ⼚⩡ⰱ⧎〦⥠璜⯪⤤玴⶗ັⵠᏡ⾚බ珕俒দ⧩⦑伄决啁⳴ⷮ⣁ⷴⱎ⦓َ⼑ⴱⲒ⮑⧖⡩⻚⺁ⰾ⩄〒ⱬ⦎⢪䮎⼁⬪ⷉ⤆⺪ⵑⰡ⯱⪱⧡ⵉෆ⺺⿶Ⰱ】ⲉ⤑⾒〆⫑⢮q、⼪ٱ⼶⨹Ȿ⿱ⱉ⺑Ⲗ⭾⮞⠩⸹⸡⪴Ǿ⤄⼹⿾《⼱⯺ⲱⱙⳑⰉⲖⳞⵊⷑ⠴ⷞⶹ⻚⣺⡹⪇惙⢑⳹⬑ⵙ⸞⿢Ⱁ⤾⪉ⷪ⸩⬖⸕り¡⸖⪡⮠ʩ⮡⾒Į⻯挮ⳙ⬂⣲⼒玤䗊⫡⴦⭥⡌ˢ灑⼊⽱॥䮫俱䂥ٙ⸸⼆䪦́⩨⣉⭦⫉Ⲁ䇉⸙⨑⿉⹹⢱⭱⪁ⴒ⻹⿶⮉⺎ⴇ✉⮦ⷎ⯆⧹⪹Ⱕ⦙『⼕䐾ⰵ⣾⡙⨱⾹ⷙ⿶⾱⼵ⴶ⧸⯋俹⣹⤹⫹⵾⻱⯹⦹Ⱙ⹶ⱑⷾ⿅⯉⦇ങⴾ⼺⪝䰅⢹Ⲿ⿙⾺⹠ᅖ⺅⽑⯍㒞⿵⦑⮊ӵⷕⲑ⫽㜞ⰾ⠥⢵⥵ⱙ⤥⬡⬥⣜䣉䲥⺚⤠֚ⶡ⤚⾡⾥⢰ѥ⬙⸆⥡⨆瘂⹅ⷵ⾻ㄦ⨪痥⿐⻩⧶⬜⣑ⵕⵅ⯂佅⭉Ⱒ⫅ⴹས⩎⳦⾙ⷁ⪅⩥⯕⤒⡎྅Ⲿⴅ⾁ⴉ⣢⽍ގ⾙⠹⦕⻍⮕⸱⬵⩕⨥⿂圾⦵Ⲿ⮵⻖Ⲋ㌶⩵⫵ⲵ⧊⣱⨽ⰶⷹ⢉ⶕ⳹⥅ⶉⰍ⸵⭞ⷭ⣞Ⲇⲙ⹺⬍⳹⮙ⶽ⿢ⶑ⫍ⶭⱙ⨙⯎Ⱉ⿼㓕⨵
... [45423 more characters cut, run the example to see the whole response]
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
{"type":"response-file-analysis","format":"json","id":"1","results":{"parse":{"files":[{"parsed":"[1,1,1,6,7,0,\"expr\",false,\"x <- 1\"],[1,1,1,1,1,3,\"SYMBOL\",true,\"x\"],[1,1,1,1,3,7,\"expr\",false,\"x\"],[1,3,1,4,2,7,\"LEFT_ASSIGN\",true,\"<-\"],[1,6,1,6,4,5,\"NUM_CONST\",true,\"1\"],[1,6,1,6,5,7,\"expr\",false,\"1\"],[2,1,2,5,16,0,\"expr\",false,\"x + 1\"],[2,1,2,1,10,12,\"SYMBOL\",true,\"x\"],[2,1,2,1,12,16,\"expr\",false,\"x\"],[2,3,2,3,11,16,\"'+'\",true,\"+\"],[2,5,2,5,13,14,\"NUM_CONST\",true,\"1\"],[2,5,2,5,14,16,\"expr\",false,\"1\"]","filePath":"/tmp/tmp-5735-f1nPFJTmNE4O-.R"}],".meta":{}},"normalize":{"ast":{"type":"RProject","files":[{"root":{"type":"RExpressionList","children":[{"type":"RBinaryOp","location":[1,3,1,4],"lhs":{"type":"RSymbol","location":[1,1,1,1],"content":"x","lexeme":"x","info":{"fullRange":[1,1,1,1],"adToks":[],"id":0,"parent":2,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-5735-f1nPFJTmNE4O-.R"}},"rhs":{"location":[1,6,1,6],"lexeme":"1","info":{"fullRange":[1,6,1,6],"adToks":[],"id":1,"parent":2,"role":"bin-r","index":1,"nest":0,"file":"/tmp/tmp-5735-f1nPFJTmNE4O-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,1,1,6],"adToks":[],"id":2,"parent":6,"nest":0,"file":"/tmp/tmp-5735-f1nPFJTmNE4O-.R","index":0,"role":"el-c"}},{"type":"RBinaryOp","location":[2,3,2,3],"lhs":{"type":"RSymbol","location":[2,1,2,1],"content":"x","lexeme":"x","info":{"fullRange":[2,1,2,1],"adToks":[],"id":3,"parent":5,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-5735-f1nPFJTmNE4O-.R"}},"rhs":{"location":[2,5,2,5],"lexeme":"1","info":{"fullRange":[2,5,2,5],"adToks":[],"id":4,"parent":5,"role":"bin-r","index":1,"nest":0,"file":"/tmp/tmp-5735-f1nPFJTmNE4O-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"operator":"+","lexeme":"+","info":{"fullRange":[2,1,2,5],"adToks":[],"id":5,"parent":6,"nest":0,"file":"/tmp/tmp-5735-f1nPFJTmNE4O-.R","index":1,"role":"el-c"}}],"info":{"adToks":[],"id":6,"nest":0,"file":"/tmp/tmp-5735-f1nPFJTmNE4O-.R","role":"root","index":0}},"filePath":"/tmp/tmp-5735-f1nPFJTmNE4O-.R"}],"info":{"id":7}},".meta":{}},"dataflow":{"unknownReferences":[],"in":[{"nodeId":2,"name":"<-","type":2},{"nodeId":5,"name":"+","type":2}],"out":[{"nodeId":0,"name":"x","type":4,"definedAt":2,"value":[1]}],"environment":{"level":0,"current":{"id":1208,"parent":"<BuiltInEnvironment>","memory":[["x",[{"nodeId":0,"name":"x","type":4,"definedAt":2,"value":[1]}]],["#sink:output",[{"nodeId":5,"name":"#sink:output","type":4,"definedAt":5,"cds":[]}]]],"globalEnv":true}},"graph":{"rootVertices":[1,0,2,3,4,5],"vertexInformation":[[1,{"tag":"value","id":1}],[0,{"tag":"vdef","id":0,"source":[1]}],[2,{"tag":"fcall","id":2,"name":"<-","onlyBuiltin":true,"args":[{"nodeId":0,"type":32},{"nodeId":1,"type":32}],"origin":["builtin:assign"]}],[3,{"tag":"use","id":3}],[4,{"tag":"value","id":4}],[5,{"tag":"fcall","id":5,"name":"+","onlyBuiltin":true,"args":[{"nodeId":3,"type":32},{"nodeId":4,"type":32}],"origin":["builtin:d"]}]],"edgeInformation":[[2,[[1,{"types":65}],[0,{"types":72}],["built-in:<-",{"types":5}],[3,{"types":4096}]]],[1,[[0,{"types":4096}]]],[0,[[2,{"types":4098}],[1,{"types":2}]]],[5,[[3,{"types":65}],[4,{"types":65}],["built-in:+",{"types":5}]]],[3,[[0,{"types":1}],[4,{"types":4096}]]],[4,[[5,{"types":4096}]]]],"_unknownSideEffects":[],"_ambientAccess":[[5,{"reads":["#options","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}]]},"entryPoint":2,"cfgEntry":1,"exitPoints":[{"type":0,"nodeId":5}],"hooks":[],".meta":{}}}}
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
{"type":"response-slice","id":"2","results":{"slice":{"timesHitThreshold":0,"result":[3,0,2,1],"slicedFor":[3,3],"freeNames":[],".meta":{}},"reconstruct":{"code":"x <- 1\nx","files":[{"path":"/tmp/tmp-5735-f1nPFJTmNE4O-.R","code":"x <- 1\nx"}],"linesWithAutoSelected":0,".meta":{}}}}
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
{"type":"response-file-analysis","format":"json","id":"1","results":{"parse":{"files":[{"parsed":"[1,1,1,15,10,0,\"expr\",false,\"library(ggplot)\"],[1,1,1,7,1,3,\"SYMBOL_FUNCTION_CALL\",true,\"library\"],[1,1,1,7,3,10,\"expr\",false,\"library\"],[1,8,1,8,2,10,\"'('\",true,\"(\"],[1,9,1,14,4,6,\"SYMBOL\",true,\"ggplot\"],[1,9,1,14,6,10,\"expr\",false,\"ggplot\"],[1,15,1,15,5,10,\"')'\",true,\")\"],[2,1,2,14,23,0,\"expr\",false,\"library(dplyr)\"],[2,1,2,7,14,16,\"SYMBOL_FUNCTION_CALL\",true,\"library\"],[2,1,2,7,16,23,\"expr\",false,\"library\"],[2,8,2,8,15,23,\"'('\",true,\"(\"],[2,9,2,13,17,19,\"SYMBOL\",true,\"dplyr\"],[2,9,2,13,19,23,\"expr\",false,\"dplyr\"],[2,14,2,14,18,23,\"')'\",true,\")\"],[3,1,3,14,36,0,\"expr\",false,\"library(readr)\"],[3,1,3,7,27,29,\"SYMBOL_FUNCTION_CALL\",true,\"library\"],[3,1,3,7,29,36,\"expr\",false,\"library\"],[3,8,3,8,28,36,\"'('\",true,\"(\"],[3,9,3,13,30,32,\"SYMBOL\",true,\"readr\"],[3,9,3,13,32,36,\"expr\",false,\"readr\"],[3,14,3,14,31,36,\"')'\",true,\")\"],[5,1,5,25,42,-59,\"COMMENT\",true,\"# read data with read_csv\"],[6,1,6,28,59,0,\"expr\",false,\"data <- read_csv('data.csv')\"],[6,1,6,4,45,47,\"SYMBOL\",true,\"data\"],[6,1,6,4,47,59,\"expr\",false,\"data\"],[6,6,6,7,46,59,\"LEFT_ASSIGN\",true,\"<-\"],[6,9,6,28,57,59,\"expr\",false,\"read_csv('data.csv')\"],[6,9,6,16,48,50,\"SYMBOL_FUNCTION_CALL\",true,\"read_csv\"],[6,9,6,16,50,57,\"expr\",false,\"read_csv\"],[6,17,6,17,49,57,\"'('\",true,\"(\"],[6,18,6,27,51,53,\"STR_CONST\",true,\"'data.csv'\"],[6,18,6,27,53,57,\"expr\",false,\"'data.csv'\"],[6,28,6,28,52,57,\"')'\",true,\")\"],[7,1,7,30,76,0,\"expr\",false,\"data2 <- read_csv('data2.csv')\"],[7,1,7,5,62,64,\"SYMBOL\",true,\"data2\"],[7,1,7,5,64,76,\"expr\",false,\"data2\"],[7,7,7,8,63,76,\"LEFT_ASSIGN\",true,\"<-\"],[7,10,7,30,74,76,\"expr\",false,\"read_csv('data2.csv')\"],[7,10,7,17,65,67,\"SYMBOL_FUNCTION_CALL\",true,\"read_csv\"],[7,10,7,17,67,74,\"expr\",false,\"read_csv\"],[7,18,7,18,66,74,\"'('\",true,\"(\"],[7,19,7,29,68,70,\"STR_CONST\",true,\"'data2.csv'\"],[7,19,7,29,70,74,\"expr\",false,\"'data2.csv'\"],[7,30,7,30,69,74,\"')'\",true,\")\"],[9,1,9,17,98,0,\"expr\",false,\"m <- mean(data$x)\"],[9,1,9,1,81,83,\"SYMBOL\",true,\"m\"],[9,1,9,1,83,98,\"expr\",false,\"m\"],[9,3,9,4,82,98,\"LEFT_ASSIGN\",true,\"<-\"],[9,6,9,17,96,98,\"expr\",false,\"mean(data$x)\"],[9,6,9,9,84,86,\"SYMBOL_FUNCTION_CALL\",true,\"mean\"],[9,6,9,9,86,96,\"expr\",false,\"mean\"],[9,10,9,10,85,96,\"'('\",true,\"(\"],[9,11,9,16,91,96,\"expr\",false,\"data$x\"],[9,11,9,14,87,89,\"SYMBOL\",true,\"data\"],[9,11,9,14,89,91,\"expr\",false,\"data\"],[9,15,9,15,88,91,\"'$'\",true,\"$\"],[9,16,9,16,90,91,\"SYMBOL\",true,\"x\"],[9,17,9,17,92,96,\"')'\",true,\")\"],[10,1,10,8,110,0,\"expr\",false,\"print(m)\"],[10,1,10,5,101,103,\"SYMBOL_FUNCTION_CALL\",true,\"print\"],[10,1,10,5,103,110,\"expr\",false,\"print\"],[10,6,10,6,102,110,\"'('\",true,\"(\"],[10,7,10,7,104,106,\"SYMBOL\",true,\"m\"],[10,7,10,7,106,110,\"expr\",false,\"m\"],[10,8,10,8,105,110,\"')'\",true,\")\"],[12,1,14,20,158,0,\"expr\",false,\"data %>%\\n\\tggplot(aes(x = x, y = y)) +\\n\\tgeom_point()\"],[12,1,13,33,149,158,\"expr\",false,\"data %>%\\n\\tggplot(aes(x = x, y = y))\"],[12,1,12,4,116,118,\"SYMBOL\",true,\"data\"],[12,1,12,4,118,149,\"expr\",false,\"data\"],[12,6,12,8,117,149,\"SPECIAL\",true,\"%>%\"],[13,9,13,33,147,149,\"expr\",false,\"ggplot(aes(x = x, y = y))\"],[13,9,13,14,120,122,\"SYMBOL_FUNCTION_CALL\",true,\"ggplot\"],[13,9,13,14,122,147,\"expr\",false,\"ggplot\"],[13,15,13,15,121,147,\"'('\",true,\"(\"],[13,16,13,32,142,147,\"expr\",false,\"aes(x = x, y = y)\"],[13,16,13,18,123,125,\"SYMBOL_FUNCTION_CALL\",true,\"aes\"],[13,16,13,18,125,142,\"expr\",false,\"aes\"],[13,19,13,19,124,142,\"'('\",true,\"(\"],[13,20,13,20,126,142,\"SYMBOL_SUB\",true,\"x\"],[13,22,13,22,127,142,\"EQ_SUB\",true,\"=\"],[13,24,13,24,128,130,\"SYMBOL\",true,\"x\"],[13,24,13,24,130,142,\"expr\",false,\"x\"],[13,25,13,25,129,142,\"','\",true,\",\"],[13,27,13,27,134,142,\"SYMBOL_SUB\",true,\"y\"],[13,29,13,29,135,142,\"EQ_SUB\",true,\"=\"],[13,31,13,31,136,138,\"SYMBOL\",true,\"y\"],[13,31,13,31,138,142,\"expr\",false,\"y\"],[13,32,13,32,137,142,\"')'\",true,\")\"],[13,33,13,33,143,147,\"')'\",true,\")\"],[13,35,13,35,148,158,\"'+'\",true,\"+\"],[14,9,14,20,156,158,\"expr\",false,\"geom_point()\"],[14,9,14,18,151,153,\"SYMBOL_FUNCTION_CALL\",true,\"geom_point\"],[14,9,14,18,153,156,\"expr\",false,\"geom_point\"],[14,19,14,19,152,156,\"'('\",true,\"(\"],[14,20,14,20,154,156,\"')'\",true,\")\"],[16,1,16,22,184,0,\"expr\",false,\"plot(data2$x, data2$y)\"],[16,1,16,4,163,165,\"SYMBOL_FUNCTION_CALL\",true,\"plot\"],[16,1,16,4,165,184,\"expr\",false,\"plot\"],[16,5,16,5,164,184,\"'('\",true,\"(\"],[16,6,16,12,170,184,\"expr\",false,\"data2$x\"],[16,6,16,10,166,168,\"SYMBOL\",true,\"data2\"],[16,6,16,10,168,170,\"expr\",false,\"data2\"],[16,11,16,11,167,170,\"'$'\",true,\"$\"],[16,12,16,12,169,170,\"SYMBOL\",true,\"x\"],[16,13,16,13,171,184,\"','\",true,\",\"],[16,15,16,21,179,184,\"expr\",false,\"data2$y\"],[16,15,16,19,175,177,\"SYMBOL\",true,\"data2\"],[16,15,16,19,177,179,\"expr\",false,\"data2\"],[16,20,16,20,176,179,\"'$'\",true,\"$\"],[16,21,16,21,178,179,\"SYMBOL\",true,\"y\"],[16,22,16,22,180,184,\"')'\",true,\")\"],[17,1,17,24,209,0,\"expr\",false,\"points(data2$x, data2$y)\"],[17,1,17,6,188,190,\"SYMBOL_FUNCTION_CALL\",true,\"points\"],[17,1,17,6,190,209,\"expr\",false,\"points\"],[17,7,17,7,189,209,\"'('\",true,\"(\"],[17,8,17,14,195,209,\"expr\",false,\"data2$x\"],[17,8,17,12,191,193,\"SYMBOL\",true,\"data2\"],[17,8,17,12,193,195,\"expr\",false,\"data2\"],[17,13,17,13,192,195,\"'$'\",true,\"$\"],[17,14,17,14,194,195,\"SYMBOL\",true,\"x\"],[17,15,17,15,196,209,\"','\",true,\",\"],[17,17,17,23,204,209,\"expr\",false,\"data2$y\"],[17,17,17,21,200,202,\"SYMBOL\",true,\"data2\"],[17,17,17,21,202,204,\"expr\",false,\"data2\"],[17,22,17,22,201,204,\"'$'\",true,\"$\"],[17,23,17,23,203,204,\"SYMBOL\",true,\"y\"],[17,24,17,24,205,209,\"')'\",true,\")\"],[19,1,19,20,235,0,\"expr\",false,\"print(mean(data2$k))\"],[19,1,19,5,215,217,\"SYMBOL_FUNCTION_CALL\",true,\"print\"],[19,1,19,5,217,235,\"expr\",false,\"print\"],[19,6,19,6,216,235,\"'('\",true,\"(\"],[19,7,19,19,230,235,\"expr\",false,\"mean(data2$k)\"],[19,7,19,10,218,220,\"SYMBOL_FUNCTION_CALL\",true,\"mean\"],[19,7,19,10,220,230,\"expr\",false,\"mean\"],[19,11,19,11,219,230,\"'('\",true,\"(\"],[19,12,19,18,225,230,\"expr\",false,\"data2$k\"],[19,12,19,16,221,223,\"SYMBOL\",true,\"data2\"],[19,12,19,16,223,225,\"expr\",false,\"data2\"],[19,17,19,17,222,225,\"'$'\",true,\"$\"],[19,18,19,18,224,225,\"SYMBOL\",true,\"k\"],[19,19,19,19,226,230,\"')'\",true,\")\"],[19,20,19,20,231,235,\"')'\",true,\")\"]","filePath":"/tmp/tmp-5735-KGO1UnM9aF8u-.R"}],".meta":{}},"normalize":{"ast":{"type":"RProject","files":[{"root":{"type":"RExpressionList","children":[{"type":"RFunctionCall","named":true,"location":[1,1,1,7],"lexeme":"library","functionName":{"type":"RSymbol","location":[1,1,1,7],"content":"library","lexeme":"library","info":{"fullRange":[1,1,1,15],"adToks":[],"id":0,"parent":3,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-5735-KGO1UnM9aF8u-.R"}},"arguments":[{"type":"RArgument","location":[1,9,1,14],"lexeme":"ggplot","value":{"type":"RSymbol","location":[1,9,1,14],"content":"ggplot","lexeme":"ggplot","info":{"fullRange":[1,9,1,14],"adToks":[],"id":1,"parent":2,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-5735-KGO1UnM9aF8u-.R"}},"info":{"fullRange":[1,9,1,14],"adToks":[],"id":2,"parent":3,"nest":0,"file":"/tmp/tmp-5735-KGO1UnM9aF8u-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[1,1,1,15],"adToks":[],"id":3,"parent":90,"nest":0,"file":"/tmp/tmp-5735-KGO1UnM9aF8u-.R","index":0,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[2,1,2,7],"lexeme":"library","functionName":{"type":"RSymbol","location":[2,1,2,7],"content":"library","lexeme":"library","info":{"fullRange":[2,1,2,14],"adToks":[],"id":4,"parent":7,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-5735-KGO1UnM9aF8u-.R"}},"arguments":[{"type":"RArgument","location":[2,9,2,13],"lexeme":"dplyr","value":{"type":"RSymbol","location":[2,9,2,13],"content":"dplyr","lexeme":"dplyr","info":{"fullRange":[2,9,2,13],"adToks":[],"id":5,"parent":6,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-5735-KGO1UnM9aF8u-.R"}},"info":{"fullRange":[2,9,2,13],"adToks":[],"id":6,"parent":7,"nest":0,"file":"/tmp/tmp-5735-KGO1UnM9aF8u-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[2,1,2,14],"adToks":[],"id":7,"parent":90,"nest":0,"file":"/tmp/tmp-5735-KGO1UnM9aF8u-.R","index":1,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[3,1,3,7],"lexeme":"library","functionName":{"type":"RSymbol","location":[3,1,3,7],"content":"library","lexeme":"library","info":{"fullRange":[3,1,3,14],"adToks":[],"id":8,"parent":11,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-5735-KGO1UnM9aF8u-.R"}},"arguments":[{"type":"RArgument","location":[3,9,3,13],"lexeme":"readr","value":{"type":"RSymbol","location":[3,9,3,13],"content":"readr","lexeme":"readr","info":{"fullRange":[3,9,3,13],"adToks":[],"id":9,"parent":10,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-5735-KGO1UnM9aF8u-.R"}},"info":{"fullRange":[3,9,3,13],"adToks":[],"id":10,"parent":11,"nest":0,"file":"/tmp/tmp-5735-KGO1UnM9aF8u-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[3,1,3,14],"adToks":[],"id":11,"parent":90,"nest":0,"file":"/tmp/tmp-5735-KGO1UnM9aF8u-.R","index":2,"role":"el-c"}},{"type":"RBinaryOp","location":[6,6,6,7],"lhs":{"type":"RSymbol","location":[6,1,6,4],"content":"data","lexeme":"data","info":{"fullRange":[6,1,6,4],"adToks":[],"id":12,"parent":17,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-5735-KGO1UnM9aF8u-.R"}},"rhs":{"type":"RFunctionCall","named":true,"location":[6,9,6,16],"lexeme":"read_csv","functionName":{"type":"RSymbol","location":[6,9,6,16],"content":"read_csv","lexeme":"read_csv","info":{"fullRange":[6,9,6,28],"adToks":[],"id":13,"parent":16,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-5735-KGO1UnM9aF8u-.R"}},"arguments":[{"type":"RArgument","location":[6,18,6,27],"lexeme":"'data.csv'","value":{"type":"RString","location":[6,18,6,27],"content":{"str":"data.csv","quotes":"'"},"lexeme":"'data.csv'","info":{"fullRange":[6,18,6,27],"adToks":[],"id":14,"parent":15,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-5735-KGO1UnM9aF8u-.R"}},"info":{"fullRange":[6,18,6,27],"adToks":[],"id":15,"parent":16,"nest":0,"file":"/tmp/tmp-5735-KGO1UnM9aF8u-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[6,9,6,28],"adToks":[],"id":16,"parent":17,"nest":0,"file":"/tmp/tmp-5735-KGO1UnM9aF8u-.R","index":1,"role":"bin-r"}},"operator":"<-","lexeme":"<-","info":{"fullRange":[6,1,6,28],"adToks":[{"type":"RComment","location":[5,1,5,25],"lexeme":"# read data with read_csv","info":{"fullRange":[6,1,6,28],"adToks":[]}}],"id":17,"parent":90,"nest":0,"file":"/tmp/tmp-5735-KGO1UnM9aF8u-.R","index":3,"role":"el-c"}},{"type":"RBinaryOp","location":[7,7,7,8],"lhs":{"type":"RSymbol","location":[7,1,7,5],"content":"data2","lexeme":"data2","info":{"fullRange":[7,1,7,5],"adToks":[],"id":18,"parent":23,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-5735-KGO1UnM9aF8u-.R"}},"rhs":{"type":"RFunctionCall","named":true,"location":[7,10,7,17],"lexeme":"read_csv","functionName":{"type":"RSymbol","location":[7,10,7,17],"content":"read_csv","lexeme":"read_csv","info":{"fullRange":[7,10,7,30],"adToks":[],"id":19,"parent":22,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-5735-KGO1UnM9aF8u-.R"}},"arguments":[{"type":"RArgument","location":[7,19,7,29],"lexeme":"'data2.csv'","value":{"type":"RString","location":[7,19,7,29],"content":{"str":"data2.csv","quotes":"'"},"lexeme":"'data2.csv'","info":{"fullRange":[7,19,7,29],"adToks":[],"id":20,"parent":21,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-5735-KGO1UnM9aF8u-.R"}},"info":{"fullRange":[7,19,7,29],"adToks":[],"id":21,"parent":22,"nest":0,"file":"/tmp/tmp-5735-KGO1UnM9aF8u-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[7,10,7,30],"adToks":[],"id":22,"parent":23,"nest":0,"file":"/tmp/tmp-5735-KGO1UnM9aF8u-.R","index":1,"role":"bin-r"}},"operator":"<-","lexeme":"<-","info":{"fullRange":[7,1,7,30],"adToks":[],"id":23,"parent":90,"nest":0,"file":"/tmp/tmp-5735-KGO1UnM9aF8u-.R","index":4,"role":"el-c"}},{"type":"RBinaryOp","location":[9,3,9,4],"lhs":{"type":"RSymbol","location":[9,1,9,1],"content":"m","lexeme":"m","info":{"fullRange":[9,1,9,1],"adToks":[],"id":24,"parent":32,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-5735-KGO1UnM9aF8u-.R"}},"rhs":{"type":"RFunctionCall","named":true,"location":[9,6,9,9],"lexeme":"mean","functionName":{"type":"RSymbol","location":[9,6,9,9],"content":"mean","lexeme":"mean","info":{"fullRange":[9,6,9,17],"adToks":[],"id":25,"parent":31,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-5735-KGO1UnM9aF8u-.R"}},"arguments":[{"type":"RArgument","location":[9,11,9,16],"lexeme":"data$x","value":{"type":"RAccess","location":[9,15,9,15],"lexeme":"$","accessed":{"type":"RSymbol","location":[9,11,9,14],"content":"data","lexeme":"data","info":{"fullRange":[9,11,9,14],"adToks":[],"id":26,"parent":29,"role":"acc","index":0,"nest":0,"file":"/tmp/tmp-5735-KGO1UnM9aF8u-.R"}},"operator":"$","access":[{"type":"RArgument","location":[9,16,9,16],"lexeme":"x","value":{"type":"RSymbol","location":[9,16,9,16],"content":"x","lexeme":"x","info":{"fullRange":[9,16,9,16],"adToks":[],"id":27,"parent":28,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-5735-KGO1UnM9aF8u-.R"}},"info":{"fullRange":[9,16,9,16],"adToks":[],"id":28,"parent":29,"nest":0,"file":"/tmp/tmp-5735-KGO1UnM9aF8u-.R","index":1,"role":"idx-acc"}}],"info":{"fullRange":[9,11,9,16],"adToks":[],"id":29,"parent":30,"nest":0,"file":"/tmp/tmp-5735-KGO1UnM9aF8u-.R","index":0,"role":"arg-v"}},"info":{"fullRange":[9,11,9,16],"adToks":[],"id":30,"parent":31,"nest":0,"file":"/tmp/tmp-5735-KGO1UnM9aF8u-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[9,6,9,17],"adToks":[],"id":31,"parent":32,"nest":0,"file":"/tmp/tmp-5735-KGO1UnM9aF8u-.R","index":1,"role":"bin-r"}},"operator":"<-","lexeme":"<-","info":{"fullRange":[9,1,9,17],"adToks":[],"id":32,"parent":90,"nest":0,"file":"/tmp/tmp-5735-KGO1UnM9aF8u-.R","index":5,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[10,1,10,5],"lexeme":"print","functionName":{"type":"RSymbol","location":[10,1,10,5],"content":"print","lexeme":"print","info":{"fullRange":[10,1,10,8],"adToks":[],"id":33,"parent":36,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-5735-KGO1UnM9aF8u-.R"}},"arguments":[{"type":"RArgument","location":[10,7,10,7],"lexeme":"m","value":{"type":"RSymbol","location":[10,7,10,7],"content":"m","lexeme":"m","info":{"fullRange":[10,7,10,7],"adToks":[],"id":34,"parent":35,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-5735-KGO1UnM9aF8u-.R"}},"info":{"fullRange":[10,7,10,7],"adToks":[],"id":35,"parent":36,"nest":0,"file":"/tmp/tmp-5735-KGO1UnM9aF8u-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[10,1,10,8],"adToks":[],"id":36,"parent":90,"nest":0,"file":"/tmp/tmp-5735-KGO1UnM9aF8u-.R","index":6,"role":"el-c"}},{"type":"RBinaryOp","location":[13,35,13,35],"lhs":{"type":"RFunctionCall","named":true,"infixSpecial":true,"lexeme":"data %>%\n\tggplot(aes(x = x, y = y))","location":[12,6,12,8],"functionName":{"type":"RSymbol","location":[12,6,12,8],"lexeme":"%>%","content":"%>%","info":{"id":37,"parent":52,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-5735-KGO1UnM9aF8u-.R"}},"arguments":[{"type":"RArgument","location":[12,1,12,4],"value":{"type":"RSymbol","location":[12,1,12,4],"content":"data","lexeme":"data","info":{"fullRange":[12,1,12,4],"adToks":[],"id":38,"parent":39,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-5735-KGO1UnM9aF8u-.R"}},"lexeme":"data","info":{"id":39,"parent":52,"nest":0,"file":"/tmp/tmp-5735-KGO1UnM9aF8u-.R","index":1,"role":"call-arg"}},{"type":"RArgument","location":[13,9,13,14],"value":{"type":"RFunctionCall","named":true,"location":[13,9,13,14],"lexeme":"ggplot","functionName":{"type":"RSymbol","location":[13,9,13,14],"content":"ggplot","lexeme":"ggplot","info":{"fullRange":[13,9,13,33],"adToks":[],"id":40,"parent":50,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-5735-KGO1UnM9aF8u-.R"}},"arguments":[{"type":"RArgument","location":[13,16,13,32],"lexeme":"aes(x = x, y = y)","value":{"type":"RFunctionCall","named":true,"location":[13,16,13,18],"lexeme":"aes","functionName":{"type":"RSymbol","location":[13,16,13,18],"content":"aes","lexeme":"aes","info":{"fullRange":[13,16,13,32],"adToks":[],"id":41,"parent":48,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-5735-KGO1UnM9aF8u-.R"}},"arguments":[{"type":"RArgument","location":[13,20,13,20],"lexeme":"x","name":{"type":"RSymbol","location":[13,20,13,20],"content":"x","lexeme":"x","info":{"fullRange":[13,20,13,20],"adToks":[],"id":42,"parent":44,"role":"arg-n","index":0,"nest":0,"file":"/tmp/tmp-5735-KGO1UnM9aF8u-.R"}},"value":{"type":"RSymbol","location":[13,24,13,24],"content":"x","lexeme":"x","info":{"fullRange":[13,24,13,24],"adToks":[],"id":43,"parent":44,"role":"arg-v","index":1,"nest":0,"file":"/tmp/tmp-5735-KGO1UnM9aF8u-.R"}},"info":{"fullRange":[13,20,13,20],"adToks":[],"id":44,"parent":48,"nest":0,"file":"/tmp/tmp-5735-KGO1UnM9aF8u-.R","index":1,"role":"call-arg"}},{"type":"RArgument","location":[13,27,13,27],"lexeme":"y","name":{"type":"RSymbol","location":[13,27,13,27],"content":"y","lexeme":"y","info":{"fullRange":[13,27,13,27],"adToks":[],"id":45,"parent":47,"role":"arg-n","index":0,"nest":0,"file":"/tmp/tmp-5735-KGO1UnM9aF8u-.R"}},"value":{"type":"RSymbol","location":[13,31,13,31],"content":"y","lexeme":"y","info":{"fullRange":[13,31,13,31],"adToks":[],"id":46,"parent":47,"role":"arg-v","index":1,"nest":0,"file":"/tmp/tmp-5735-KGO1UnM9aF8u-.R"}},"info":{"fullRange":[13,27,13,27],"adToks":[],"id":47,"parent":48,"nest":0,"file":"/tmp/tmp-5735-KGO1UnM9aF8u-.R","index":2,"role":"call-arg"}}],"info":{"fullRange":[13,16,13,32],"adToks":[],"id":48,"parent":49,"nest":0,"file":"/tmp/tmp-5735-KGO1UnM9aF8u-.R","index":0,"role":"arg-v"}},"info":{"fullRange":[13,16,13,32],"adToks":[],"id":49,"parent":50,"nest":0,"file":"/tmp/tmp-5735-KGO1UnM9aF8u-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[13,9,13,33],"adToks":[],"id":50,"parent":51,"nest":0,"file":"/tmp/tmp-5735-KGO1UnM9aF8u-.R","index":0,"role":"arg-v"}},"lexeme":"ggplot","info":{"id":51,"parent":52,"nest":0,"file":"/tmp/tmp-5735-KGO1UnM9aF8u-.R","index":2,"role":"call-arg"}}],"info":{"adToks":[],"id":52,"parent":55,"nest":0,"file":"/tmp/tmp-5735-KGO1UnM9aF8u-.R","role":"bin-l"}},"rhs":{"type":"RFunctionCall","named":true,"location":[14,9,14,18],"lexeme":"geom_point","functionName":{"type":"RSymbol","location":[14,9,14,18],"content":"geom_point","lexeme":"geom_point","info":{"fullRange":[14,9,14,20],"adToks":[],"id":53,"parent":54,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-5735-KGO1UnM9aF8u-.R"}},"arguments":[],"info":{"fullRange":[14,9,14,20],"adToks":[],"id":54,"parent":55,"nest":0,"file":"/tmp/tmp-5735-KGO1UnM9aF8u-.R","index":1,"role":"bin-r"}},"operator":"+","lexeme":"+","info":{"fullRange":[12,1,14,20],"adToks":[],"id":55,"parent":90,"nest":0,"file":"/tmp/tmp-5735-KGO1UnM9aF8u-.R","index":7,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[16,1,16,4],"lexeme":"plot","functionName":{"type":"RSymbol","location":[16,1,16,4],"content":"plot","lexeme":"plot","info":{"fullRange":[16,1,16,22],"adToks":[],"id":56,"parent":67,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-5735-KGO1UnM9aF8u-.R"}},"arguments":[{"type":"RArgument","location":[16,6,16,12],"lexeme":"data2$x","value":{"type":"RAccess","location":[16,11,16,11],"lexeme":"$","accessed":{"type":"RSymbol","location":[16,6,16,10],"content":"data2","lexeme":"data2","info":{"fullRange":[16,6,16,10],"adToks":[],"id":57,"parent":60,"role":"acc","index":0,"nest":0,"fi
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
