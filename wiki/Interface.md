_<span title="an overview of flowR's interface">Generated</span> from '[wiki-interface.ts](https://github.com/flowr-analysis/flowr/tree/main/src/documentation/wiki-interface.ts "src/documentation/wiki-interface.ts")' on 2026-11-30, 18:25:39 UTC (v2.17.16, R v4.5.0), do not edit directly._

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

To work with the <a href="https://github.com/flowr-analysis/flowr/tree/main/src/config.ts#L132"><code><span title="The configuration file format for flowR.">FlowrConfig</span></code></a> you can use the provided helper objects alongside its methods like
<a href="https://github.com/flowr-analysis/flowr/tree/main/src/config.ts#L983"><code><span title="Creates a new flowr config that has the updated values.">FlowrConfig::<b>amend</b></span></code></a>.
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
{"type":"response-file-analysis","format":"json","id":"1","results":{"parse":{"files":[{"parsed":"[1,1,1,6,7,0,\"expr\",false,\"x <- 1\"],[1,1,1,1,1,3,\"SYMBOL\",true,\"x\"],[1,1,1,1,3,7,\"expr\",false,\"x\"],[1,3,1,4,2,7,\"LEFT_ASSIGN\",true,\"<-\"],[1,6,1,6,4,5,\"NUM_CONST\",true,\"1\"],[1,6,1,6,5,7,\"expr\",false,\"1\"],[2,1,2,5,16,0,\"expr\",false,\"x + 1\"],[2,1,2,1,10,12,\"SYMBOL\",true,\"x\"],[2,1,2,1,12,16,\"expr\",false,\"x\"],[2,3,2,3,11,16,\"'+'\",true,\"+\"],[2,5,2,5,13,14,\"NUM_CONST\",true,\"1\"],[2,5,2,5,14,16,\"expr\",false,\"1\"]","filePath":"/tmp/tmp-5381-kIxA351Dhk4X-.R"}],".meta":{}},"normalize":{"ast":{"type":"RProject","files":[{"root":{"type":"RExpressionList","children":[{"type":"RBinaryOp","location":[1,3,1,4],"lhs":{"type":"RSymbol","location":[1,1,1,1],"content":"x","lexeme":"x","info":{"fullRange":[1,1,1,1],"adToks":[],"id":0,"parent":2,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-5381-kIxA351Dhk4X-.R"}},"rhs":{"location":[1,6,1,6],"lexeme":"1","info":{"fullRange":[1,6,1,6],"adToks":[],"id":1,"parent":2,"role":"bin-r","index":1,"nest":0,"file":"/tmp/tmp-5381-kIxA351Dhk4X-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,1,1,6],"adToks":[],"id":2,"parent":6,"nest":0,"file":"/tmp/tmp-5381-kIxA351Dhk4X-.R","index":0,"role":"el-c"}},{"type":"RBinaryOp","location":[2,3,2,3],"lhs":{"type":"RSymbol","location":[2,1,2,1],"content":"x","lexeme":"x","info":{"fullRange":[2,1,2,1],"adToks":[],"id":3,"parent":5,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-5381-kIxA351Dhk4X-.R"}},"rhs":{"location":[2,5,2,5],"lexeme":"1","info":{"fullRange":[2,5,2,5],"adToks":[],"id":4,"parent":5,"role":"bin-r","index":1,"nest":0,"file":"/tmp/tmp-5381-kIxA351Dhk4X-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"operator":"+","lexeme":"+","info":{"fullRange":[2,1,2,5],"adToks":[],"id":5,"parent":6,"nest":0,"file":"/tmp/tmp-5381-kIxA351Dhk4X-.R","index":1,"role":"el-c"}}],"info":{"adToks":[],"id":6,"nest":0,"file":"/tmp/tmp-5381-kIxA351Dhk4X-.R","role":"root","index":0}},"filePath":"/tmp/tmp-5381-kIxA351Dhk4X-.R"}],"info":{"id":7}},".meta":{}},"dataflow":{"unknownReferences":[],"in":[{"nodeId":2,"name":"<-","type":2},{"nodeId":5,"name":"+","type":2}],"out":[{"nodeId":0,"name":"x","type":4,"definedAt":2,"value":[1]}],"environment":{"level":0,"current":{"id":1161,"parent":"<BuiltInEnvironment>","memory":[["x",[{"nodeId":0,"name":"x","type":4,"definedAt":2,"value":[1]}]],["#sink:output",[{"nodeId":5,"name":"#sink:output","type":4,"definedAt":5,"cds":[]}]]],"globalEnv":true}},"graph":{"rootVertices":[1,0,2,3,4,5],"vertexInformation":[[1,{"tag":"value","id":1}],[0,{"tag":"vdef","id":0,"source":[1]}],[2,{"tag":"fcall","id":2,"name":"<-","onlyBuiltin":true,"args":[{"nodeId":0,"type":32},{"nodeId":1,"type":32}],"origin":["builtin:assign"]}],[3,{"tag":"use","id":3}],[4,{"tag":"value","id":4}],[5,{"tag":"fcall","id":5,"name":"+","onlyBuiltin":true,"args":[{"nodeId":3,"type":32},{"nodeId":4,"type":32}],"origin":["builtin:d"]}]],"edgeInformation":[[2,[[1,{"types":65}],[0,{"types":72}],["built-in:<-",{"types":5}],[3,{"types":4096}]]],[1,[[0,{"types":4096}]]],[0,[[2,{"types":4098}],[1,{"types":2}]]],[5,[[3,{"types":65}],[4,{"types":65}],["built-in:+",{"types":5}]]],[3,[[0,{"types":1}],[4,{"types":4096}]]],[4,[[5,{"types":4096}]]]],"_unknownSideEffects":[],"_ambientAccess":[[5,{"reads":["#options","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}]]},"entryPoint":2,"cfgEntry":1,"exitPoints":[{"type":0,"nodeId":5}],"hooks":[],".meta":{}}}}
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
{"type":"response-file-analysis","format":"json","id":"1","cfg":{"graph":{"roots":[0,1,2,6,5,7,8,12,11,13,14,15,16,17,18,19,23,25,27,29,30,31],"vtxInfos":[[0,[2,0]],[1,[2,1]],[2,[2,2]],[6,[2,6]],[5,[2,5]],[7,[1,7]],[8,[2,8]],[12,[2,12]],[11,[2,11]],[13,[1,13]],[14,[2,14]],[15,[1,15]],[16,[2,16]],[17,[2,17]],[18,[2,18]],[19,[2,19]],[23,[2,23]],[25,[1,25]],[27,[2,27]],[29,[1,29]],[30,[2,30]],[31,[1,31]]],"bbChildren":[],"edgeInfos":[[2,[[6,{"id":15,"when":true}],[12,{"id":15,"when":false}]]],[0,[[1,0]]],[1,[[2,0]]],[7,[[8,0]]],[6,[[5,0]]],[5,[[7,0]]],[8,[[15,0]]],[15,[[17,0]]],[13,[[14,0]]],[12,[[11,0]]],[11,[[13,0]]],[14,[[15,0]]],[19,[[16,0]]],[18,[[19,0]]],[17,[[18,0]]],[25,[[27,0]]],[23,[[25,0]]],[29,[[30,0]]],[27,[[29,0]]],[30,[[16,0]]],[16,[[23,{"id":31,"when":true}],[31,{"id":31,"when":false}]]]],"mayHaveBasicBlocks":false},"entryPoints":[0],"exitPoints":[31],"returns":[],"breaks":[],"nexts":[]},"results":{"parse":{"files":[{"parsed":"[1,1,1,42,38,0,\"expr\",false,\"if(unknown > 0) { x <- 2 } else { x <- 5 }\"],[1,1,1,2,1,38,\"IF\",true,\"if\"],[1,3,1,3,2,38,\"'('\",true,\"(\"],[1,4,1,14,9,38,\"expr\",false,\"unknown > 0\"],[1,4,1,10,3,5,\"SYMBOL\",true,\"unknown\"],[1,4,1,10,5,9,\"expr\",false,\"unknown\"],[1,12,1,12,4,9,\"GT\",true,\">\"],[1,14,1,14,6,7,\"NUM_CONST\",true,\"0\"],[1,14,1,14,7,9,\"expr\",false,\"0\"],[1,15,1,15,8,38,\"')'\",true,\")\"],[1,17,1,26,22,38,\"expr\",false,\"{ x <- 2 }\"],[1,17,1,17,12,22,\"'{'\",true,\"{\"],[1,19,1,24,19,22,\"expr\",false,\"x <- 2\"],[1,19,1,19,13,15,\"SYMBOL\",true,\"x\"],[1,19,1,19,15,19,\"expr\",false,\"x\"],[1,21,1,22,14,19,\"LEFT_ASSIGN\",true,\"<-\"],[1,24,1,24,16,17,\"NUM_CONST\",true,\"2\"],[1,24,1,24,17,19,\"expr\",false,\"2\"],[1,26,1,26,18,22,\"'}'\",true,\"}\"],[1,28,1,31,23,38,\"ELSE\",true,\"else\"],[1,33,1,42,35,38,\"expr\",false,\"{ x <- 5 }\"],[1,33,1,33,25,35,\"'{'\",true,\"{\"],[1,35,1,40,32,35,\"expr\",false,\"x <- 5\"],[1,35,1,35,26,28,\"SYMBOL\",true,\"x\"],[1,35,1,35,28,32,\"expr\",false,\"x\"],[1,37,1,38,27,32,\"LEFT_ASSIGN\",true,\"<-\"],[1,40,1,40,29,30,\"NUM_CONST\",true,\"5\"],[1,40,1,40,30,32,\"expr\",false,\"5\"],[1,42,1,42,31,35,\"'}'\",true,\"}\"],[2,1,2,36,84,0,\"expr\",false,\"for(i in 1:x) { print(x); print(i) }\"],[2,1,2,3,41,84,\"FOR\",true,\"for\"],[2,4,2,13,53,84,\"forcond\",false,\"(i in 1:x)\"],[2,4,2,4,42,53,\"'('\",true,\"(\"],[2,5,2,5,43,53,\"SYMBOL\",true,\"i\"],[2,7,2,8,44,53,\"IN\",true,\"in\"],[2,10,2,12,51,53,\"expr\",false,\"1:x\"],[2,10,2,10,45,46,\"NUM_CONST\",true,\"1\"],[2,10,2,10,46,51,\"expr\",false,\"1\"],[2,11,2,11,47,51,\"':'\",true,\":\"],[2,12,2,12,48,50,\"SYMBOL\",true,\"x\"],[2,12,2,12,50,51,\"expr\",false,\"x\"],[2,13,2,13,49,53,\"')'\",true,\")\"],[2,15,2,36,81,84,\"expr\",false,\"{ print(x); print(i) }\"],[2,15,2,15,54,81,\"'{'\",true,\"{\"],[2,17,2,24,64,81,\"expr\",false,\"print(x)\"],[2,17,2,21,55,57,\"SYMBOL_FUNCTION_CALL\",true,\"print\"],[2,17,2,21,57,64,\"expr\",false,\"print\"],[2,22,2,22,56,64,\"'('\",true,\"(\"],[2,23,2,23,58,60,\"SYMBOL\",true,\"x\"],[2,23,2,23,60,64,\"expr\",false,\"x\"],[2,24,2,24,59,64,\"')'\",true,\")\"],[2,25,2,25,65,81,\"';'\",true,\";\"],[2,27,2,34,77,81,\"expr\",false,\"print(i)\"],[2,27,2,31,68,70,\"SYMBOL_FUNCTION_CALL\",true,\"print\"],[2,27,2,31,70,77,\"expr\",false,\"print\"],[2,32,2,32,69,77,\"'('\",true,\"(\"],[2,33,2,33,71,73,\"SYMBOL\",true,\"i\"],[2,33,2,33,73,77,\"expr\",false,\"i\"],[2,34,2,34,72,77,\"')'\",true,\")\"],[2,36,2,36,78,81,\"'}'\",true,\"}\"]","filePath":"/tmp/tmp-5381-kKXUlu2Jpohw-.R"}],".meta":{}},"normalize":{"ast":{"type":"RProject","files":[{"root":{"type":"RExpressionList","children":[{"type":"RIfThenElse","condition":{"type":"RBinaryOp","location":[1,12,1,12],"lhs":{"type":"RSymbol","location":[1,4,1,10],"content":"unknown","lexeme":"unknown","info":{"fullRange":[1,4,1,10],"adToks":[],"id":0,"parent":2,"role":"bin-l","index":0,"nest":1,"file":"/tmp/tmp-5381-kKXUlu2Jpohw-.R"}},"rhs":{"location":[1,14,1,14],"lexeme":"0","info":{"fullRange":[1,14,1,14],"adToks":[],"id":1,"parent":2,"role":"bin-r","index":1,"nest":1,"file":"/tmp/tmp-5381-kKXUlu2Jpohw-.R"},"type":"RNumber","content":{"num":0,"complexNumber":false,"markedAsInt":false}},"operator":">","lexeme":">","info":{"fullRange":[1,4,1,14],"adToks":[],"id":2,"parent":15,"nest":1,"file":"/tmp/tmp-5381-kKXUlu2Jpohw-.R","role":"if-c"}},"then":{"type":"RExpressionList","children":[{"type":"RBinaryOp","location":[1,21,1,22],"lhs":{"type":"RSymbol","location":[1,19,1,19],"content":"x","lexeme":"x","info":{"fullRange":[1,19,1,19],"adToks":[],"id":5,"parent":7,"role":"bin-l","index":0,"nest":1,"file":"/tmp/tmp-5381-kKXUlu2Jpohw-.R"}},"rhs":{"location":[1,24,1,24],"lexeme":"2","info":{"fullRange":[1,24,1,24],"adToks":[],"id":6,"parent":7,"role":"bin-r","index":1,"nest":1,"file":"/tmp/tmp-5381-kKXUlu2Jpohw-.R"},"type":"RNumber","content":{"num":2,"complexNumber":false,"markedAsInt":false}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,19,1,24],"adToks":[],"id":7,"parent":8,"nest":1,"file":"/tmp/tmp-5381-kKXUlu2Jpohw-.R","index":0,"role":"el-c"}}],"grouping":[{"type":"RSymbol","location":[1,17,1,17],"content":"{","lexeme":"{","info":{"fullRange":[1,17,1,26],"adToks":[],"id":3,"parent":8,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-5381-kKXUlu2Jpohw-.R"}},{"type":"RSymbol","location":[1,26,1,26],"content":"}","lexeme":"}","info":{"fullRange":[1,17,1,26],"adToks":[],"id":4,"parent":8,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-5381-kKXUlu2Jpohw-.R"}}],"info":{"adToks":[],"id":8,"parent":15,"nest":1,"file":"/tmp/tmp-5381-kKXUlu2Jpohw-.R","index":1,"role":"if-then"}},"location":[1,1,1,2],"lexeme":"if","info":{"fullRange":[1,1,1,42],"adToks":[],"id":15,"parent":32,"nest":1,"file":"/tmp/tmp-5381-kKXUlu2Jpohw-.R","index":0,"role":"el-c"},"otherwise":{"type":"RExpressionList","children":[{"type":"RBinaryOp","location":[1,37,1,38],"lhs":{"type":"RSymbol","location":[1,35,1,35],"content":"x","lexeme":"x","info":{"fullRange":[1,35,1,35],"adToks":[],"id":11,"parent":13,"role":"bin-l","index":0,"nest":1,"file":"/tmp/tmp-5381-kKXUlu2Jpohw-.R"}},"rhs":{"location":[1,40,1,40],"lexeme":"5","info":{"fullRange":[1,40,1,40],"adToks":[],"id":12,"parent":13,"role":"bin-r","index":1,"nest":1,"file":"/tmp/tmp-5381-kKXUlu2Jpohw-.R"},"type":"RNumber","content":{"num":5,"complexNumber":false,"markedAsInt":false}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,35,1,40],"adToks":[],"id":13,"parent":14,"nest":1,"file":"/tmp/tmp-5381-kKXUlu2Jpohw-.R","index":0,"role":"el-c"}}],"grouping":[{"type":"RSymbol","location":[1,33,1,33],"content":"{","lexeme":"{","info":{"fullRange":[1,33,1,42],"adToks":[],"id":9,"parent":14,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-5381-kKXUlu2Jpohw-.R"}},{"type":"RSymbol","location":[1,42,1,42],"content":"}","lexeme":"}","info":{"fullRange":[1,33,1,42],"adToks":[],"id":10,"parent":14,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-5381-kKXUlu2Jpohw-.R"}}],"info":{"adToks":[],"id":14,"parent":15,"nest":1,"file":"/tmp/tmp-5381-kKXUlu2Jpohw-.R","index":2,"role":"if-other"}}},{"type":"RForLoop","variable":{"type":"RSymbol","location":[2,5,2,5],"content":"i","lexeme":"i","info":{"adToks":[],"id":16,"parent":31,"role":"for-var","index":0,"nest":1,"file":"/tmp/tmp-5381-kKXUlu2Jpohw-.R"}},"vector":{"type":"RBinaryOp","location":[2,11,2,11],"lhs":{"location":[2,10,2,10],"lexeme":"1","info":{"fullRange":[2,10,2,10],"adToks":[],"id":17,"parent":19,"role":"bin-l","index":0,"nest":1,"file":"/tmp/tmp-5381-kKXUlu2Jpohw-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"rhs":{"type":"RSymbol","location":[2,12,2,12],"content":"x","lexeme":"x","info":{"fullRange":[2,12,2,12],"adToks":[],"id":18,"parent":19,"role":"bin-r","index":1,"nest":1,"file":"/tmp/tmp-5381-kKXUlu2Jpohw-.R"}},"operator":":","lexeme":":","info":{"fullRange":[2,10,2,12],"adToks":[],"id":19,"parent":31,"nest":1,"file":"/tmp/tmp-5381-kKXUlu2Jpohw-.R","index":1,"role":"for-vec"}},"body":{"type":"RExpressionList","children":[{"type":"RFunctionCall","named":true,"location":[2,17,2,21],"lexeme":"print","functionName":{"type":"RSymbol","location":[2,17,2,21],"content":"print","lexeme":"print","info":{"fullRange":[2,17,2,24],"adToks":[],"id":22,"parent":25,"role":"call-name","index":0,"nest":1,"file":"/tmp/tmp-5381-kKXUlu2Jpohw-.R"}},"arguments":[{"type":"RArgument","location":[2,23,2,23],"lexeme":"x","value":{"type":"RSymbol","location":[2,23,2,23],"content":"x","lexeme":"x","info":{"fullRange":[2,23,2,23],"adToks":[],"id":23,"parent":24,"role":"arg-v","index":0,"nest":1,"file":"/tmp/tmp-5381-kKXUlu2Jpohw-.R"}},"info":{"fullRange":[2,23,2,23],"adToks":[],"id":24,"parent":25,"nest":1,"file":"/tmp/tmp-5381-kKXUlu2Jpohw-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[2,17,2,24],"adToks":[],"id":25,"parent":30,"nest":1,"file":"/tmp/tmp-5381-kKXUlu2Jpohw-.R","index":0,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[2,27,2,31],"lexeme":"print","functionName":{"type":"RSymbol","location":[2,27,2,31],"content":"print","lexeme":"print","info":{"fullRange":[2,27,2,34],"adToks":[],"id":26,"parent":29,"role":"call-name","index":0,"nest":1,"file":"/tmp/tmp-5381-kKXUlu2Jpohw-.R"}},"arguments":[{"type":"RArgument","location":[2,33,2,33],"lexeme":"i","value":{"type":"RSymbol","location":[2,33,2,33],"content":"i","lexeme":"i","info":{"fullRange":[2,33,2,33],"adToks":[],"id":27,"parent":28,"role":"arg-v","index":0,"nest":1,"file":"/tmp/tmp-5381-kKXUlu2Jpohw-.R"}},"info":{"fullRange":[2,33,2,33],"adToks":[],"id":28,"parent":29,"nest":1,"file":"/tmp/tmp-5381-kKXUlu2Jpohw-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[2,27,2,34],"adToks":[],"id":29,"parent":30,"nest":1,"file":"/tmp/tmp-5381-kKXUlu2Jpohw-.R","index":1,"role":"el-c"}}],"grouping":[{"type":"RSymbol","location":[2,15,2,15],"content":"{","lexeme":"{","info":{"fullRange":[2,15,2,36],"adToks":[],"id":20,"parent":30,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-5381-kKXUlu2Jpohw-.R"}},{"type":"RSymbol","location":[2,36,2,36],"content":"}","lexeme":"}","info":{"fullRange":[2,15,2,36],"adToks":[],"id":21,"parent":30,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-5381-kKXUlu2Jpohw-.R"}}],"info":{"adToks":[],"id":30,"parent":31,"nest":1,"file":"/tmp/tmp-5381-kKXUlu2Jpohw-.R","index":2,"role":"for-b"}},"lexeme":"for","info":{"fullRange":[2,1,2,36],"adToks":[],"id":31,"parent":32,"nest":1,"file":"/tmp/tmp-5381-kKXUlu2Jpohw-.R","index":1,"role":"el-c"},"location":[2,1,2,3]}],"info":{"adToks":[],"id":32,"nest":0,"file":"/tmp/tmp-5381-kKXUlu2Jpohw-.R","role":"root","index":0}},"filePath":"/tmp/tmp-5381-kKXUlu2Jpohw-.R"}],"info":{"id":33}},".meta":{}},"dataflow":{"unknownReferences":[],"in":[{"nodeId":15,"name":"if","type":2},{"nodeId":0,"name":"unknown","type":1024},{"nodeId":2,"name":">","type":2},{"nodeId":7,"name":"<-","cds":[{"id":15,"when":true}],"type":2},{"nodeId":13,"name":"<-","cds":[{"id":15,"when":false}],"type":2},{"nodeId":8,"name":"{","cds":[{"id":15,"when":true}],"type":2},{"nodeId":14,"name":"{","cds":[{"id":15,"when":false}],"type":2},{"nodeId":31,"name":"for","type":2},{"nodeId":19,"name":":","type":2},{"nodeId":25,"name":"print","type":2},{"nodeId":29,"name":"print","type":2}],"out":[{"nodeId":5,"name":"x","type":4,"definedAt":7,"cds":[{"id":15,"when":true}],"value":[6]},{"nodeId":11,"name":"x","type":4,"definedAt":13,"cds":[{"id":15,"when":false}],"value":[12]},{"nodeId":16,"name":"i","type":1}],"environment":{"level":0,"current":{"id":1189,"parent":"<BuiltInEnvironment>","memory":[["x",[{"nodeId":5,"name":"x","type":4,"definedAt":7,"cds":[{"id":15,"when":true}],"value":[6]},{"nodeId":11,"name":"x","type":4,"definedAt":13,"cds":[{"id":15,"when":false}],"value":[12]}]],["#sink:output",[{"nodeId":15,"name":"#sink:output","type":4,"definedAt":15,"cds":[]},{"nodeId":25,"name":"#sink:output","type":4,"definedAt":25,"cds":[]},{"nodeId":29,"name":"#sink:output","type":4,"definedAt":29,"cds":[]}]],["i",[{"nodeId":16,"name":"i","type":1,"definedAt":31,"value":[19],"iterated":true}]]],"globalEnv":true}},"graph":{"rootVertices":[0,1,2,6,5,7,8,12,11,13,14,15,16,17,18,19,23,25,27,29,30,31],"vertexInformation":[[0,{"tag":"use","id":0}],[1,{"tag":"value","id":1}],[2,{"tag":"fcall","id":2,"name":">","onlyBuiltin":true,"args":[{"nodeId":0,"type":32},{"nodeId":1,"type":32}],"origin":["builtin:d"]}],[6,{"tag":"value","id":6}],[5,{"tag":"vdef","id":5,"cds":[{"id":15,"when":true}],"source":[6]}],[7,{"tag":"fcall","id":7,"name":"<-","onlyBuiltin":true,"cds":[{"id":15,"when":true}],"args":[{"nodeId":5,"type":32},{"nodeId":6,"type":32}],"origin":["builtin:assign"]}],[8,{"tag":"fcall","id":8,"name":"{","onlyBuiltin":true,"cds":[{"id":15,"when":true}],"args":[{"nodeId":7,"type":32}],"origin":["builtin:el"]}],[12,{"tag":"value","id":12}],[11,{"tag":"vdef","id":11,"cds":[{"id":15,"when":false}],"source":[12]}],[13,{"tag":"fcall","id":13,"name":"<-","onlyBuiltin":true,"cds":[{"id":15,"when":false}],"args":[{"nodeId":11,"type":32},{"nodeId":12,"type":32}],"origin":["builtin:assign"]}],[14,{"tag":"fcall","id":14,"name":"{","onlyBuiltin":true,"cds":[{"id":15,"when":false}],"args":[{"nodeId":13,"type":32}],"origin":["builtin:el"]}],[15,{"tag":"fcall","id":15,"name":"if","onlyBuiltin":true,"args":[{"nodeId":2,"type":32},{"nodeId":8,"type":32},{"nodeId":14,"type":32}],"origin":["builtin:ite"]}],[16,{"tag":"vdef","id":16,"source":[19]}],[17,{"tag":"value","id":17}],[18,{"tag":"use","id":18}],[19,{"tag":"fcall","id":19,"name":":","onlyBuiltin":true,"args":[{"nodeId":17,"type":32},{"nodeId":18,"type":32}],"origin":["builtin:d"]}],[23,{"tag":"use","id":23,"cds":[{"id":31,"when":true}]}],[25,{"tag":"fcall","id":25,"name":"print","onlyBuiltin":true,"cds":[{"id":31,"when":true}],"args":[{"nodeId":23,"type":32}],"origin":["builtin:d"]}],[27,{"tag":"use","id":27,"cds":[{"id":31,"when":true}]}],[29,{"tag":"fcall","id":29,"name":"print","onlyBuiltin":true,"cds":[{"id":31,"when":true}],"args":[{"nodeId":27,"type":32}],"origin":["builtin:d"]}],[30,{"tag":"fcall","id":30,"name":"{","onlyBuiltin":true,"cds":[{"id":31,"when":true}],"args":[{"nodeId":25,"type":32},{"nodeId":29,"type":32}],"origin":["builtin:el"]}],[31,{"tag":"fcall","id":31,"name":"for","onlyBuiltin":true,"args":[{"nodeId":16,"type":32},{"nodeId":19,"type":32},{"nodeId":30,"type":32}],"origin":["builtin:fl"]}]],"edgeInformation":[[2,[[0,{"types":65}],[1,{"types":65}],[6,{"types":8192,"cd":{"id":15,"when":true}}],[12,{"types":8192,"cd":{"id":15,"when":false}}],["built-in:>",{"types":5}]]],[0,[[1,{"types":4096}]]],[1,[[2,{"types":4096}]]],[7,[[6,{"types":65}],[5,{"types":72}],["built-in:<-",{"types":5}],[8,{"types":4096}]]],[6,[[5,{"types":4096}]]],[5,[[7,{"types":4098}],[6,{"types":2}]]],[8,[[7,{"types":72}],["built-in:{",{"types":5}],[15,{"types":4096}]]],[15,[[8,{"types":72}],[14,{"types":72}],[2,{"types":65}],["built-in:if",{"types":5}],[17,{"types":4096}]]],[13,[[12,{"types":65}],[11,{"types":72}],["built-in:<-",{"types":5}],[14,{"types":4096}]]],[12,[[11,{"types":4096}]]],[11,[[13,{"types":4098}],[12,{"types":2}]]],[14,[[13,{"types":72}],["built-in:{",{"types":5}],[15,{"types":4096}]]],[19,[[17,{"types":65}],[18,{"types":65}],[16,{"types":4096}],["built-in::",{"types":5}]]],[18,[[5,{"types":1}],[11,{"types":1}],[19,{"types":4096}]]],[17,[[18,{"types":4096}]]],[25,[[23,{"types":73}],["built-in:print",{"types":5}],[27,{"types":4096}]]],[23,[[5,{"types":1}],[11,{"types":1}],[25,{"types":4096}]]],[29,[[27,{"types":73}],["built-in:print",{"types":5}],[30,{"types":4096}]]],[27,[[16,{"types":1}],[29,{"types":4096}]]],[30,[[25,{"types":64}],[29,{"types":72}],["built-in:{",{"types":5}],[16,{"types":4096}]]],[16,[[19,{"types":2}],[23,{"types":8192,"cd":{"id":31,"when":true}}],[31,{"types":8192,"cd":{"id":31,"when":false}}]]],[31,[[16,{"types":64}],[19,{"types":65}],[30,{"types":320}],["built-in:for",{"types":5}]]]],"_unknownSideEffects":[],"_ambientAccess":[[15,{"reads":["#options","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}],[25,{"reads":["#option:digits","#option:width","#option:max.print","#option:digits.secs","#option:useFancyQuotes","#option:scipen","#option:OutDec","#option:*","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}],[29,{"reads":["#options","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}]]},"entryPoint":15,"cfgEntry":0,"exitPoints":[{"type":0,"nodeId":31}],"hooks":[],".meta":{}}}}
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
{"type":"response-file-analysis","format":"compact","id":"1","cfg":"ᯡ࡙䂼ࢀܠ墠⹰ₛ⨢灓䤦栱䀭&℡ᤨ೨‶™堥樲Wؠ㰤䠧〬檧ᅎŢ尵礻ᬅᜲ╌⋈夥峴獊嗳䧊彬⢳ʰfጡ䊐Ōlဢ䲙獑җ㘱瞠傱▊祵ᄨ咸䕍ᖳ䮦嗵㢔ᤉ㛎άᜀג䀢㰠ተ噧0䨫րٔᓺ僪ö⅞ᐭ䬱怫熆㢀⃒*呋བ༲⻱拐挗笧䉬ᙇؠᗢϧ玑ᥙℋ⹌ṧܴ眱䋴  ","results":"ᯡࠣ䄬Ԁ朥ᢠ⹰ڀ■㚑䤦檲ⲐŒ≎ĸó⻀ᬵǸ吠拀ຨ㠠禥Ꮚᐰᨀ㢦瀠‣怫₱⧠ᝪ劭᫺⨡䲂ƴŔƄ¤ȄȠ峀˙憮牲凃㮓✾㸢䉧溔㤦⫋㗈L⨠ጳ౬怪ဣࠠ吡稠䄽ຠበเβ嫹籡㉮唦㴵᱀૦ᗨˈ඲â፼仂⃎晀吮㥳䰚呕睎⽟аⱊᔁ甥⏈兕ਦᬧ䲛敔Ⲱͳ敫玱畖Դ㎿Ⲏ㔊瀍吮❔ٕ垤柺㹃㻲䒦椾†犍倅㦩嬻䛈声←厯⩔ⵖ䏁᭸崹䰸㥍憅䱩玭፿ᯄ偬ₔଠH₶\"晠ȉᘠ᛬φᥒᕳ†㡈ᤠඏ␡癈ᴠΐDᢌ䀬〡⵲ᤠݠň䀠⿒䈣䰉㡅䄢Ⅰ䬺ཫ†㬠ᳩÃᗪ唤ɕ祰㵘⍠~ђȠ䂀䭎判堠佐ᗲKⓈྵᗠዏ㫲➀硰ᑗ斚滟⁖⁋ㅑ嬣ǀ糃⳦䊚䒩㊹䌰偘ࣷഛ绠慴㌻偿ⓦĲᡞ≱┇ᗤᡆ劤檬ኳ䍆㗔杫矲Cὃ֏宽溏Ɛ梊䓗᳐⭩碵威悺夻䉇ൈὛ楠永ء⢢䷎檥捴⃤≯伇ߘᫍՂႌ㠺ӽ၈䈢䍌٢➃⍂枋ⲋ࠾Ң罃ⶡ፿挺椦⓫僶⇩㥾⁋Ց⥈料Ⓤⶋ┡ޏ⛸㮝⣘笪你ݽ濚ူšགྷ⊙伫斘漳➛椞䤛ί漚㾏浡羒撉ፀሦΐᒈ摈໦惣梠ⓤᡸ羈榢Ά↤奖⧨禞⡊䖑ⵊ敥⋋ⴴ歺爻ՙ悅ᶉ垉ဥ嵃⤇䵷៪᥌෠᳇᳆ၷ侀䀧┣㤲ર恬䵅ၐ婤䁞‹‪➉䡹ϛ㡝栻㌈ᇦ佗⺚⾋殙ផࡇⵇ挙彜نċ⡠㲦ΉᄘᏆ䂶ῇ瓌ᲆ烓ၦⴂዅ愍ᰤ杠朠〹ň啋⟊䜶᝸ᭈӸ宋╤ណ殡㹣䧀ܪቚ匵幙✹杛⣎枠ນ䫛圯ᷙ㛆ᠺར姤䬎ṵ磻宐场屇檾棶ႍॄ㲺䥗㪰Æ⃑囄Ⴎ兖傾庥竃Ꭶ䴜ᆅऋᲷ䤁樣㚺ᯔⅥ䣦猆᫧壯媣㻾ល䧁䑅櫱ᴧ㾐䄬ዤԭ擐ᄤ岰̧䚭Წ僽ᚦ᤬㶤䳜Ẇ࣋ቦ洅吹˩洅୧叮䁏Ὠ粰ۛ精໎㗰姓⵨崷ࡸ張ፄ喈勔冴䊰ැ狜噣嶯屷槒壭纥䋮ǖヴ㧄Ԭ媾㛶㔄ᗵ甔㦦㇙㑖燅ガพ㋤曙僖㽂帊檱ᘿ؏挿䘘界೐࿵㈙㱕燅♥⛒¹⎁㒊唘Ჴ排╩⮹しㆥ㉗爜睮䯄ࣣክ◈疄悋൓␛ጂŨ‴۸㟃キ㝋㓗净唀ਬ牋Ӌౡ慵ⶍⰹ䧟ဴ㑀㕐⯋⧱श䷇昏砅޿畖算疔倆咜䎀䦿ǟ堚㪭僟᯲ቛበ⺋̈ࢤ㛦◍ࡳн䅎⊥⪋⃌Ⅶ䃁䒉ᪧⱠଡԬ櫠䓁塈ʲ⓪予ᄥ䁄䩙ᢄ硭━塬Ӑ磋ࡦ䑈䠹ৢ即祚樀⸡ А䱈੡畁ऌ䶉⡘梂䮒碟Ө㇄ₙฒๆ䃫樠囵ჀӰ恌⠸߆孒ذ⡂ù䳝㠦⎝ʀ堰⁥ထ僨䑰㕧惉ⱙ䬣䣙䓰汔̰ᅓ䤏❌䬯Ⅶ䴲癸㥢֠Gຢⵒ⨤昑䀸ϔ岯ƀ⟢ᠿ⢭ᄣ࠲䤊㗀Û憩歩᰾䂠檮紀ț੮䘈粭⩏༖䔼婇ૂ‽⏰㕁㑩♸⺯ᓀஒ琢㈀ਸ怸ገᕄⓓ䝨圣ㅪ䃀ᘥ⡾ᜠᄢㅢޅ発厤摮䔗㎔嬽ঐۤ㶾ᤀ\"ᴘ㳓≭珘䏮஁朙㥧囮⚡獫簫ಠ଼凖ৄ́ǒ昳禀和怠ᒁ㰆䅬Ȝ眱⪜ೖⳡß⋥㚱☞⨢Ť䍠㡯ძ°䬧搲Åජⅲ姨嶱ጰƄ䁫ٌⰆᅿ湸⽄䋏吠㹵ア䬳ˏᓜ≠ᒄ૫竫綈䮢ຕ割ം䔏ℵ徾ᖮᕊⱦ⨶䪢䀢᠞ᤠ~㇌䪴Ϡ䨱ⱆ俼檺䯝Ṵນ噺嘥᩻Ⳕⱱ੘垫忱▆⻰ᵄ熀⥈エؔᰦ册兩᳘㧙㽷Ó曜䃏㩃┙⠻㑼Ị拃்᭷١刊汍⋙ℌॷᗽ䃊䒹⩐ᕵ崶㗂曎㪽⡍削®壊›宋㢻⶟㣑ᒣ᫻ᙊ୥约幸奰㩲䋴笵嗚畃嫿ㅪ૴痙嵚㉕檍㺔㶃媊ṭ拠憵ᠡფͪᧂ‽ζ⤵ᙲᰠ䠭櫄ٲ䀬奙憲᡹⩖⽷ᘴĬ囏丅⓾秉届烁嬼䀵Ɯ㟶硋牨ⵍ摵̨咫䃄߱Ⳗ㶎瓠㼋ဢ⦰≲▄嘧剪䪉⺷嚣᝛㕊୶⦠癳ෂḛ營簙〭危㚪核䫵溵᛿ථ嗓᷅⯂⨮᭷བ泍ໟᆊ፹᷺廛㷞㪧⇷ស໩洌滠䛽汷嵞厧绞桀ࡖ澔υ㢏㺺ậ᯻ബ㤒糍猫䠭㹦㗊䨹৉漃煙͈㩻㎼嫨༅⮀余熍㧜淵围嶞㿦巚ᐏ㪳箄矺窷ב濪ᥖ嶊㮋ઍ椘槕擼璉櫁漏⡝ͤ㵇兀柂箫ᬖ澌⹞琍㼖盃婙㐔㞁֗改ȥ㾛⽺ತ᜸ئ倯玟墻䲞杸攷多ᚊㅈ䇖ḙࡵ՞㨇䗑܀夯˦ᒕ城槠懣㱑ᑁ幫᮸䞉ⶊ絙൒攻ᦶ娋㠣斃㞇坁曀㡬獻䶩牏㚠姍⅒猿㨶ⷂ✹ࣴ壉圅䙸⦿⑽Ὶ᎙㻇硇㙐欯熎㇭⺁ẝ᱓ჲ㌱徻暓竌矌泠౭渔♀庻ოḙ分ஞ਼㰏ᝧ㝥啘櫠㷇ホ珹櫯ƍ概抖႐睅撻Ђ䍫᝿Ꮭ̮䪏晛㕮ײ῁煿㧒嵝䓮㴶㍶矞⠊澰彤ㅕ䠋凤܅㕤痃㮇䧈⫞㸎最១䨺ⷘ᳻槞宧䜎ᴍڪ澏ㄚḽ燼ᇪ⻅珜纄㣫楦睃ゾ䷼㚳磹㷩徛乙箔糯ᆗ矛⪏㷶喓灟䚴庳䢔坹㛻䪄必祾縆ഉ穛槠渭捖ธ糶᚞眾竼壥Ẇ䁝⟀㿇ᴘ枅實ᘉⰙ憼㣾㿙憈䘌犫ਕݢ疶⏐廥粗挅䀅䌋䰙竿䒙叛㭾▞䧵拎㗵⵾啅嗝㠴۔㟗㻿䔁睝ℷ㬓繛\"倭僼泊抃柔ો浇捖灒㯑㑽洪⾗䋄䲰櫖檖涪崝暮䉳Ƽ沣慪㏕ᇅ浃泪ᤓ嶧紸攖ᮖp糇擺甑珅㗧栖皖曟㸓桞⌗τ岇⩾妖斫ḗ漊撕⮪ɑ摴沒㟈㕬澡⠓㖣沨ᗾ犔㧅ᴋ⟾樒緘ⰰ擮⨩⺠䶈ὁⷐぬ緢朮മ柀嵗拞冕Φ籅淡梔◙㸅榁˒ₑ糵沚ඔ勅粕杶㰐ᯃⴿ摮ऩ绅峀‡ሮ➠᰽潖㈮䇌ೀἡ徰篘Ȱᐎⵔ㢟̣恦䰭ߖˎ放䳃࢏䋭涆Ӷ䡲㶠淁䔬傈絓捡洑➹⏙曞㌬ؤḁ擞Ḕ炅⍞悮Ḩ㢊ᶝ⁁Ⲕ㞱䱤᫾᎕㗞≩桱㊖ᒌ䎛橱ਫ周Ϝ憾㸒咟涆ᩆ䨫⡢絔ᏺ糖ᡧͷ悊瘕▽䍺ᎁ斨瑫⌯抮ὴồ䏯欁涖忎崇⿎䎓㻎⌃渚堔䧛紜ᶈᩡ翍明⠱戮瞽嵢ᘡ栫⋄ɶ惑堨涬␈ᐆ溫埊ˢᆡ叐摥泒ឡʐၿ戳校ᓱѺ拳昶ભ玶㵶Ⴑ媨េ戺᱾暯ゕ䌇浡ப⮵挘ᯱܐ᧐䌑搁侯౰⋡Ẻ㤩mᶔᔩድ⡥ዹᛮ⴩剼按᫩甯䩮援柑䓐ᲁ墮᳞癪垹㱵჎瓐犏ΰᝮ㐔嗃抏ⴑ䷵㲗䉞ᩑ玔Ⴡ操楑 ቢˢἱ䗑䇒沝ጡ掄篂Ꮸᚉ播璊≌ⰾⰮ抎σ枩焫಄䌩ᰱኬ⪚揩ᚑ䀑ⱽϨᆹ敮とºΈ渔ᩮⲹᕾ乯᪎䵑怺幬ಟጽᇾ⤯㪑ኛ殹呕劀籴቞⳯禮㈵ᮾ╬࿙㈬ጶ榔橨屡敆㶬⮡剘៹ᕑ᪅㋣Ᏹ宯ᖵ协⼁尒㺷䈿擹ဖ籷ⱗࡡဠ>倳庢ᬰ┴⏲榱枏╪☲ƶ䕘䕪㇕⮺䓼ᧀ㼬冾䢲᫦⊬㤰䳜䟧䊃ਇ㴐⚲ₜ䬷ᓥ磴㢓㐈ⴂ旮㓒ழ㒳䕶㱒㖸Ⴁ䜃䗜ʴ璢䜪♣⊳ᤔ斲㥲㶻Ҭᐮ㱳ᴉᓹ⛊㆜䘱コݮ㱼ς㣒斐⋓尅䋕暵伃ᮽ⭇䒘㞒漼㝸礱㷌ᜊ璻曖㛼澁ә壞㉃纵ᓗ撦㏓ᣃ⼾䐽䠒䞆䣬␡㱜㠴ˊ᢬㧒⦲ᔚᔈ⥢䱵夊䑈ㄫ☳᳂曐㏂嘻ݑ碶ℝ᾿定競⡢ධ⊣搲㰪䒴勽ㆪ≂ኴ僭ᓪ㆒咱洘和㇪⥰ᜩ旑㾂湹拯ᓔ➫洺䌟ᓂ┝ᚱ㾋⓿䘃ḹዢᒗ䤒怫磄晛!ⓍⳜ寃⽆旄⿂搇㓙禺⾤炅泙চ⬜撄仨䙸䭒乇捍廀⹂框竎ᔬ⢒待移㇋⿒穷楝效⹼娴奟ⅅ⬈磶ˏ櫡⯢玚䑄֢乬摶博㇉⭺滴≑ㆊ೺玷⃑䇓矰嫅៲㨆䏪禥㣏䖨牊敇䇌畩ల樛Ӓ啻䬲伇濽熗⦲䰘嵟绫⪸犵㛿啀఺皵㓔㗚ⶦ䓶ೃ৳ⵒ絉捘ԫ⿚枚ᓔ䄨⿬泈㋎䗻⬌制畅䇼⽢椆介㨡〗◶烞娘ⷚ䍔㇉䴰⮌珶݉ৎⱪ澄啉旴䨼孕绗攠涂塖狃䗀桊獄糘喧ⵊ秵᱃㦨洲䷇䓕൲⿤䭶᫙喑儠⭴椣嗷ᐻ၇㇖稒毦埆⅀㖞䶗ㅗۍ┿䭊棗㽝০⻆墚槂昕ⱀ佶燔䵺洚晴㏒䕬ฆ䞷秘痜Ⱂ䱕࿿╡⼶乘滘ㇲ⻒揶泛約⳶準柺䗐⺂囶姅嶚๎滗㋟⵺䤦燧⇛旛玄僗汒涂ナ䏥ᇎ浈毼婗◁啸殔峗⋕㔤梨兕慈ᦱ池唔⍒丑椯ൔ⏹ḁ⦊䮇埅䵎ⳮ䝕䝅畛⾸仄᥏䵃榷ᆕ䷊⼜⤶缤祊嵣८䑴䣝ᶭ檞睗ᑋ晩⭶皕㧙⴯氎滤狐㶦渾䦖䟍切ࢾ疛䧜唨涾淗⫎槕⢔穔᫑沏煜徧㉴ᣙ៩ᐢ੺䳺ᕉẪ⩽ᑤ䗉◉q匐Ʒ⭫婥䑌Ჹẫ嶧削Ġ㽸吩㓇␹᪪侣∸ᄉ⥩♱r᧴冫晰ቫ᝔૫塺椋ሌಫ筘狛៹⋊䲔狶䝙ᐣ㏪犢刖嘇ōᶰⰮ䐇ϐ䷁溨漖ᅡৄ氞刕描祆Ɱ稗⻾䵶⵮綔囋嵐⫮杖抗畣沄䘮㿔浰浩渭䯋礠ᰄ塷䢊Ꮐᶑ䱵ᯉⶹ楶䴷绞֗漎籮Ήᗨᠾ唇橝昚槡摗䟜淅滘縯ⷐ䍷瞾䵴Ⓦ䏫汜欔ᓆ綾侑檵Ὃ捔⡣җ彀綘᦮擷⍆㕩漩斶毐単湉簯濙ᔩᧉ屭傅ᐍᠶ澴炀╙᫚䓗⯘ͷ榑䂔䪂̨ᡸ䰮䝀ඩᲂ凯檝⦝兡獭盟ᖥ潩皆㊆珝ᦐ囙柘䌯啁缄એ慎滁嘖⒓嗣㚑瑭䂞渾Ỿ峭哄丐ᠩ䆵ʊ㗇洩禵㚑玀⩉䯬ປ嵬⬚䛕䪖卍ἷǴ翂භ᷐䠕㊇卑淩桵◒ፀ᯹䍍ᳱ⶙侅䟮嗊厽楙剭檉̺䨥灕亖㥽᳡䛶ダᐋ䦥宧ᇈ㌮淅埧䚙猻毥䳬䏊ሓᬓ⋯㓊ᶧ歅砹⧒䮹ெ盭᷎䬲嫕勎瑑ϵᨚ濮忟㗦澼堗゛⮳楹耕源έ乥召熟㍲姮槯৓獚渭䔶㎏珊尥卬㖃䭦欥夗筒చ娲彮憈䏖䡥热ᆔ㍈峁俥再淿眖瀛㫕ᬬ廕揚暎此岕羯⏅ᇧ温䊖㶂緩帕翗綄ᰋⷂ翮ᦟᮁ崅䒍ໜఊ໙楌⯟列ᨡ昗枙䶳㝭嬏ᖋᰒ帎溏ᯝ㬪屐羔ዸ଻孍罌㪗㭑堵坄ඞ熕堹籍⽱୫欵珔ⶏ宫娮䷎㲘㭣⯾勮ቛጷⶮ富俆᧓⬕姍Տ毗橽祤எ箌彽爵㞇䭱墥式䞛䤩審棌皜⬫嵀䘌纁ᗷ峉于ᖟݏ欙䬷ᾘ⹅夥簎㊓筫伅睮羆宦嫊䎏ĉ寀㢃珕官秭䤠G㮗涋檪帿ℐ㯖売碔ᄉ毫ṣ櫮➂䬸㳹癧㶑ᧇ岹縇उᏬ审欽廔䠅嫡杯䔘ⷴ㧢戎᎟ፍ奭経㟅䜡它峌㤏䯋嶓伾澋㖚榝悽徝̷ᣃ堏㴖ᯆ㺾䄬ě㥆屾揖洜毟傹皽⚛᩻檣༗廔㭄帓䂛䴝㎇滅疿㄁畁㧳縍ᴐ䝼㯭嘍ԑ冄㳫⽏⎓᝟廌䈍歀᠔㨕勵ᤜ篑ⶫ唷₆簍༙硽廗䜩䀃笶䮕៿崳廏⤏筂Ⱓ沿浙宀㽗㊽᫃嬬㝜晍翫❯⮑敿熚垤徣澬䛞坎岋祏ᬊ䮓⢩抽洜圮㦵屯ᴘ珼㡌纕㦍䆱姽燇䜊ୢ巃䣌毎㝘㡻箇▇★ᾃ箔妍獤緵杖ጀ❩㓵乵包࿧㱞槼淜砖汋筿籞▶嬋篼愀䮐㱓俿矉ޢ墽恟罘ླྀ㥝糽侒ྤ窅潿㻟埁従䠎䜒䟿彧粎⯎䟸繋湞昁ⴹ堻篷㎝㝤㪧䧟㜉箭ᩫ䵟眏⨔磍墽ሗ絇㪳耍ඐ㍄ᾳ兾ᛖ◗㶖䏿嫉矝崋䕾䃪埮猛惝恌㰟㭤娽➃殠⧅瓜พ杰⹷猎ᾕ䮶祷䉟܇⭋嫃䊝穚㟚礇瘔∈澷崭宔喂瀒碝籼渍⯥志惾Ḑ砊磫毜ⷎᬶ䷫埝Ē眪㧧晖䬛伱素彞㼀⽞ᮯ忾ࠕ氈ལ䛭䊍堉礋渼栍ᖹ䶡江㐍枥礓忮䰅㽳㤪擕瘟潛篧涟᜛始㪫秤㜎གྷ䴃宝எ濺䱌孬簎䮫幾⦅橏ᄝ㗑࿢眰ᴝ璆唶啘㷅皣䙝宂渿᳝ރ⥦圥䲬瞯匞䔙堌俅亻笂␷㡝⾖ᯰᬪ㲂瓻䘚喘䔋濊Ἕ硩楗ᣕ纔埻㽹㒋獂䲾奺丆宦✏笿朷㑽ד䖽⭮籲眏岎俸ᠲd漁䭓濳㹼㼕᫽䃙ᔝ呗与䤘㼍ྡྷ绕㮀᳟㙽Œ⟢札絺癀㬎ᦚ㐉傓㹝㨿敠䠜㳳㽠嵕㲠ಇ圡猛　秛ǵ禰ḣŝ簑ⷭ㙓㳿犏䁁倛七寍廴稟澽\"刭矸ë䗋㞦䈡ᥙ娇⫊䆡篽滶ⴭ涢映剂䢤スඦ⪲㢈⡬䔊ᬐ泲൨㹄ࣶ఩䥴㠋ᱦᤳ㿭ᇐӌᄬ䉒⚩䩑ࣼ剶䉔㎹ᯰ活ᙪ夡䛦ႌ䊃৩晒Ცビ䡂◑匄儘倻徺Ʀ⢀ጿ⌜繐ᡌõ綟ᅐ◎႘洇㾧Ǟ՟扯஽启䏩惤㶄ະⷡ䌥紁⾶ṵ筯澯㤢ᆕ灕罘ᔚ看呖崚⢫审娮禊漰穼㈪⑝漴䏄玥䨡徘㨆偫渭栮渱㴜ڔ汗眤ᘗ㏠⾁ₘ枆侼皶ڐἐ䄼瘨ࡗ炯䎈ગ叮䫸　硵绷⬾恨䚜䒫硘䢷琻爭䠁䝙縵翘牱؍旿ࡃమ៰⵭㶲া低捻ᐾ柆↽ㇽ櫇㽸᪒㣽⃋̚困∢ඥ琴ែ຃⯘ᛓӜ碪濩䤛籔஄➬䨥䤽摥ᇇ磘ჯ㽌嬑凧⾇䏜඘㈞䮧 ࡿǿՋ湨国⸓牝彿網㈴㜁稧渶b䆲䞛棻ણ䚬珥⢶⎱ླྀ㝡Ⱗ㔼㎨幼䬌ᒅģ☬᱅烨Კ矯䝞幧㠲⎭冔ۘᾈ噂Ḩ㉉ᬲ̩ฐⱎܥ₉瑷憵婺ᑸ忂ᄮ翴₮粂ઐ⹁慥劌矘ㆲ㥢ᨏᩢ௰摎ᣘͯግ䤡䵙䬊㡪䪚㫡暨囂䰔扁垌⏓࿸㉾姻欼撒燭䓣澀悢圯۬缲糥໼⛑⏹欱ぱ焭楖ẘ䟃漆ћ棜粌਄㡡㹛礴Ҁ冔稠ឈ喍Ⴈ䩒Ĕ䉦㒜㊞ª崽゚ţ寎᪸朂⹶噟⢰䴭ཐⰾۥᄾ璛㬊檶኏╃䁩๊壻接㇟彑吥崼汥✘⑼᭤杂㶫橵΀⊠䴤➖䒦䵆ʐ纳䐵浘戂。摕➕᰷๴ㄱᢸ圲䑮䅨⑚激圂昗⅚㭴粭ల━屄伱㒈⇏⣰Ṹ啃ᐭ則ㄚ␏ఫ娩畄囂粏刌䓟源刜噮⩿炦䴣ຨ㡑癅ܺ㣕熈箪ᯤ䱃ၪ巻ӹᑀ盂㸩㖦Ⴖ໚ᇢ笊ᝨ伃滔၌愙哬䨐⍩埧梷㉵兇筼ᑿ㄃咪煅㦒ፑ瓂◱˦ᜊ⧇ㇶ⛖᪴娃癯фშ䎼䠴≡ღી䢈爆䩦ᄤ唂偨Ոⓙ⊣瘋ሎ╥㫌塣繁╧懈䪂牫♇Ĉ印矠⾑䱄ኽ檙䧘威᣿ᝂ敨幓㭋扮凜Ⳟ੅㰷౲⤶╍櫔崲歩穝ᓁИజ㻉F᪶犈ㆀ䛕ὀ䟜枒⡆ᢹ⊇ਪ▁ⴛ⚊岟Ồ◍䝷ʲ窪㗠梵ዐ䢿妉綹丹墣ॉ⛙᎐獳ᖭŏ㒢刮䭲⤉〺ⲹ㪀∏䖚Ỹ皳俰㥄壇ኟ熒㚾䇦ẹ抓榐殡៤瓂ɫᥖ㣟䗽呠㷰䜹ڰ䲑燚㭩Ṕ恓漆͕ӻ抴䥯匮Ϧ኷ɹ刌榉Ổ砃嚬敛㔂甬䳬㣩᧚瀈暶ᦉ墽ᣤ摽㙪啗಺卟ࠤ䀑噆µ⚒᥀Ⓥᛴ毲ⴗ㵎❸拴䡤⦑擅纷暔沸٭ኤ泤桫̓Ҩ㌶䪦⭹绺嚴扷熁٘ᦘ淃⑭⍝愝匹೦⩹噥氁硧ᆪ箧Ꮔ䥓嶨ٜ䲦吟狪⏩入㲳把⇞⚕ 呒⳯⋡Å䏙䶖㞾翆儾੦煻ңፔ棒煫晈唀叅俶⏑禄㊵๥ㅶ服᜼穒৬䭘哗䉳䮚䵙ᗻ箱๯㫟䗵ᮼ巳秪⭚ឋ㉾似⸉⥤㺴晲槮敇ᒸ塳幑㝃ँ㌴䰖㥩熇焸乴租☻ᥴ䌓᧫東ⴈ犒䷆㜆❦સ㩲㥘撍᜘汤ᾬፎ⳥猁䳇倱㎇溱㙩婑斏ᝬ侳痓祜㾝㲚䬭俉ߒ爿↡⇬᬴Ṳ㬭啃䂹䐶䊩ˈ㾦媧㼯⢇⒝ڂ䘂D洪⢮⎁䠴㔹ᲄᨶဠ慠戃ך౐溭〉㢧䋷৓ᓑ媁涱䲇ᡥ擾䏸懬爢痬䥟ඕ≝䳴㤩圆⾺ژ弞替᫄攒㷩佀罧᎛䱦⃙㮥䢶䙯礸月吔圣縭㽕崻Ꮾ䣮㢹⎄㯌扰ᬂߏሜ䆳⏬ᡝ咦㐗䬊㋙濄䚶呼繒❗᫂䘒㻩୚糑㋌璦ⴥ梄䎹劉ᅤ晠歯ቒ灌罌拑牌⢾⦉愆䌃噢ᦇ▧ᡤ倃㕫㣌℞捺ㅑ◉Ჶ类㚂䆛摛ᨔ叓䉭ṱ⣑ዙ䢲▉䔵䉿晤╾旈崲嘓ᩉ彞ዠ猲ⱉパȄ౿璙┪支ῄ枳湨㩑烯В⨮䀙抷⪿ㅥ⦮ᙌ嗸痲⯭癈ᣪ㌊⪚⇅ࣥ᩵ಈ绰ߢᰲ槃᯲⣗椩务侲㵥眆批湴废摟ሴ玫俫ⓝ玛卒⹧帥ἵಲ恳懟柿ែ䀪獋捘ʢ㈨䷑⠵☆⩳乹攴旑ᬢ䑋奍䝑劽猍䦉Ⲟᠤ旅⺇㛕朔匬咳䦨ୖᅁ㍦⣱㣡層κߖ攠唸媘䰒ᣈ擒犱玫佑㖡杧繰䖎敯擖ᾬ它┗⋝ዾ⪎䵾㨥伷ޱⷘᇼ╓殒䝳籬ӑዃ珙⦙₅攷幸ᚇ敌垜幒屪䐪䳘点䬗珑∥Άy๶楾ᗸႢ砓⋋䋊抰䮳䶦㓅甅๵㩤ᙂӑᬛ⫊⭊ᝍ㌏፫乡㳙吷ี╣滂⛨壘爓瓍὞欯䫆仸㕹ᣇ堀㡿昐坸只泒ᝩ㫘抭牒㔕┮礄ἰ⥮旅╂吢焙㋏䍏㋬⮭䭆✵㴆戸ᖚ啿杢慘妓㫈坟⫇䭵੕㇙炵侹঄⦄橺囪硓婈Ⓨ檬橲⻗䧥ն¾֖皰圪宲矋ᙌ㛐櫤⯠⹇䧵㹴睺䦉昁坅椺䤳Ӎ囊消␃⬽ㅕ堤㩺晥犣▂潂彫㳨㋈㊼毝䱴培⭶繱ᚉ疚ᛣᣊ堫່૚嫏ᲃ⿪⽅۵㥱ᖓ㔷嘋ᢒ糋⃌ᣐඊ䭼俥㾕橤㕷䩶啄坔崸歪ߪӊ㽣⩯俳䐭㍶獶溔ᗓ│ዚ擫᳎䳃㪤㋪⿣㲾ぴݼ絴ᘙ嗾Ọ唳●竔瓫檤橑⬕╶筶废㗨㓲ᅆ䷓咋峖ࣧ㎹伝㫙的湮ቫ太ᔡ喺䤍曏ǆየᮓํ㟵枵惾ⶖ痀圱ᇤ愋坌䧞嫳ኀ涳㴕䑔ᓲ玐㕹撼啲徂⒋৛拣殩⿆㒕䚅畴䶄疩䚆勦崋䍊䓆曑䮷⫱㞭⎦㖰ᎇ㖪㠈委禤篏ᇦ䳏᮸ળⶡ煷糹ᖅ㖡图兺䮋嫶杄泻創⽳㷵棶搰瑿䘑㐤幚劋ڋ㭦峟殾獓〭㞇þ䮈ൃᖅ嫪峳泍⻖檢媸洮㡍慔砾玛䧆ᔲ姦侻㎗燌窦孺溵┵盵劸殜ก㞼垪呻⭋痖᫗歹灭⊵ᘊ᣻Ίⶋ䛑哪疺䎰䇇ᚩ䪍Ⰳ㶕ූ㝺♲䶌➵剗੒⿎毸竍䩮櫣⑍囶彂źᗰ甦叺縊Ṏ痍⬑᪂槙❭ᵴዼ᭷痝➄ᖢ提㥇摑䍢䏈ⶁ䂥劤橮⡺亄ᕔ䅢䰨䔨烀আ䌾璁₄ᔳ撆䅗⇜瓈柂؅ل౗䋥䡦࿱健ᜳಅ奈䔲ᣎ䩂撪ମ䣆䫉嬉〉⚕䆵曶捸ච盹尮痋煫ϝ㜏孁湾◍᱖䓱卥ඎ碪嬪䨋ᢏ嗛۠宐淛㗭ᅖࣵ➿㔣䙝叔煚掫䗝笒㭟ⳅ㥍Ẅ曹㎗滆畋␮狺㲍ϟᚹ㘍⵸⌵拔ͳވ㵷ᦉ嶥᫓㖉ᛏ檠尙⨫㧍羔砵嵧ⷪ呦偮咊䘏ߛ⛨竾椝␍䏪䛰箷▉嚹塶䎓滫㳑䫠旸欙㎭༇泽·嶞坙彜䡊⊍淚䳯ᨮ漓㲙౔凵睺ḛᓪ埼匚瘈ⳗ༗ઊⴥ䟍文௸䅼㖽睧巾䩌爏坋℃⭧氛㲝攖䍎㝺㷙㒇卆紛ᮉ埗㻊橏漞唭㞖㙵徘᷈瞍廛ᴓ瘉䂊潈㪨梫⌅ൖ犺瞀縣㕧呖䲚ᑒ叕➙戧樉⽽撴⳶䮖㕆瑍嚎登怉ϊ滬笋嗗ね⷗ㇴ睨͕啿嘊篛䤊䂇㺤ࠋ炑⿽‭烰׊䵽㒧崎儋⿉໛ǚᬲ涠㈝獔᏾⃵䴳瑺啞俪㐋彑曉樷澠疣ᘖⶰ㵸ͧ垐㤡䷚簽ゎǄࠓ槧㑣㲕俼Ꭻ㷀ཝ剼毻盯ዞࣾ簚䵭⓭戭߼羁嵆喯嬙㍋ஊ⻖䇫㫛䯋䀝㮕䋻⽹㈏昳崶䦦㍪᷃Ⳍ窻⸰竝䉖汘彽症癥奁啻寨矃憧䭴౰窍或曱℟涊ྤ㇁嶺䗍俛㻸䞸ᰠ羣▵嵼䣧喼෶姞澺琎㳒庻毌ᾋ⯃掶䍲卣䍥࿐㇏ᮛ┺⃖纼ࠏ橳弣只罽榟痔嚰㳁濻䜏咃纽ᕳ漃⠝稭翴獠ϙ࿩寚憛ᯯ璃ྔ᪦ᮈ撃㏖᷾ᤜ⏹೐㲡緻曯岃䇥䟏澐沵ભ㺵箌䷬㐼㝱簚吹⟋结䜈Ẩ糝⮭扝ᣢ൵痼㚡咧ऋᢅ燾ً澘柽侧ű䓭瘚༜㮪翧墹ᒘহٶ᮰抽䩷㱙Ⴛ᧚琤㭟ၧ「Ზ৬寈᩻ㄳ⢬᳷玛⍥㔜㞱憦奉⒕成ދ࿤拣䉯㷹䓩ፂವ匂峋瘼ᒕș䜛熴猣海籸攎΃ᡢ㩉䵧਍䟮৯窈ᰴ樭洬䕚䓧⌴䱪㟄吋栔㲗নࠅ᳨甍╭䙘ჽ䎊䷕喪䎚戺㟂↽⟰ᠿ噍斯䩗Ҍ儸ᝳ囵⟕沸䏌䈈❴Ṙ秶Ů眲孾⶷༈㶑爚ؽ㪃朒᪑Ე⤽猬絝õ䌡倄ㄎ煇Ȋ䃜᧺䮪὿㷝壮䅟ഘᏐ◆㿑䁒瀍Ҁ༘⚍ᷬ絝ய㮹ӱ㌳ಶ㒱玦掕⒐盡䞮桄渃㽮䅹礚Ꭽ佊ㅩ傚檈䚗凾婁ૃⳃ滯瓸㹫፹ፕݣ㵚䱗䤿ʪ䥹湁⻄榖憥杫⒴ᔔ᫃؄̉ߨ⻹౥榁ⱽ┸◻梂ğ侐嗃㳛籌⯐掁୆୑嵽଺昽㇜憖᫆㓡䄆䷩犘㦦䠙ᢨ盳⴬瑰甁㎈付傱儳▻淌᣺⛘ᬔ疓կ坝磪卢๬㈺䔷↽䲛⧃杏樤朂ͮ۴㓺揮䪺㤉瘷㏉䊏׌晬犈拽㭬䣜᣹୮䳸㮑嬧㱹㢄秳ظ壨熣䬭͑㭻㗄䴎㹩刧箿ࢍ姨晋᫠憳伬ፕ↢冸⽮ゎ䤚惄筞㛞❧᧬癉才坴挒䮂䱖㥥䆝玻㪉盍ᛲ᥼睫嶺ᕒ拶玼⿑㨶瞋᪾ᇇ䖥晰毴晓ᰕ捑㳣ඝ䶁㺉䪦䨊媄熤⟧὘礳ᴬ勾⋶ᴦⵁ喅崶̾㲑䖺栔寨繋嫍牗峫㌯块嘵爇᫏檔代✌妼⬓止ࡗ烮捄ൡ慅凚剹ᚬᆢᜄ岨慫㽎嫖㔅㖌ⷮ㳒罶籺⺃㼆埂岃妫䓏函ᒡ᤺䷵㷕敇䈌妃◠☮崌筋班婼晵␚矆㡙渷୹ບ樏ᜫ⿼㻳╏⫒匌珷ⶂヵ䞆☉䋇▢晹സ玓端ᵖ北⯆曖㺞䏶଺㶉ㆷ垈洺緅ථ妻焇᧳Ⲓイ具ᚼ禟痢៪婤硳ႏ揵ᕭ歎亥㙹瓆ᅾ⺈瘘㜻੄祳磍⻕欑㏗ⰾ㾕穷㪼玂Ỏ树嬤槹࿍癘⫦㏥⽳㩵夆㹹㒘෷䘢庆灓嚎盞替␜ⵕ㕹矆穽䖌痝筎湒硋ྥ凙武᭮ญ㧅惶她ʆⶾ朩屬畮ⶭࡖ✟㎪澝フ煌᲌䧚㺭㜴嫶琻䃌湛嚚䰂泛崹坖⛹㖌淳國ᡙ▻咏מ㋣嬧㠻㘾乖璽潝淼噇⬲筻䂮峝Ҫ䔹㑎媑嵖䊽㒍㦪矮毯⵫䥬ॾ瓱孯ཇ㲕灼浻⦃單櫅⹳⃃哌ỳ└᭥溲剽寷ឺᎈ曇᝖崄櫛畉ݛ笞୾⻳㻍偖ᇾ㞊ᶽ㚢如換㉔㧒盲㮘䳇㌵媖ჽ㆜⧌砍滥㮫਌畐仳ǘ淛㾒䟗潿ក緪瞊ᳬ擋泯㟘ۢ槶璍㹅或⣽䞄綪宬ᳪ挛㢍❞㜚㰛皯㊅䄺晹疟໣查媬縛樌棵缉㭃㑏㙖䪆ᎋ߹族嚐娮榋⸌囔⌘㰋⻇㋽挓᧹䄚䗵篫ᲊ柛䰍篚ₓ熜瀚ㆽ縗ㇾ㚝෾垐㪖爋н◗䜑ޓ清㗯㿗翸媂ᒽ⌷ⲁ懛㗍囱ǻޮ嗗㧣孖㑿䏃槪栘㨆桧෬䓴ἕ渇㟀甝囆⿺掓✎皒灱潭┿畵㴖֗乓屃ॢ᱓㏄䋖☺ℜ曁ẕ᧾˨㺟䳆〥毁䱊瑔؈佴㇎♽Ḵࠣ̚䢚᧌䑂䫚㌪↘挴ᙄ⭢橥㝠摵ᬄ渄溥ᥭ䚯榪䕛⎽盠㢀笛̾珶ᇩ┥矖ギ䖮䡙䒆縖垱帶桻䠍㣜爕Ꮟ潹㡅沦ӹ羟ᘊ༆帨綛愎⟺༆䏬Ḉ竣怗ⷽ殝巎ຬᩇホ積敕㻩歳噃㮃烯惽ഄᦳ篧岹痧簼紊㴔宪῱吃央縊⾒ϕ༊㽞⻛㋏᪑斋⠇ᴌ绣杯᷏喕揗百㻲甇ļ炼㩭䝜Ы㱝䷺㼹枊⏑㚄㣪牻柎㿕燧杩㜟㓭忮䫺厐௕㝠㤥櫧┭ₚ匑䠚溸祶唖❙᥌琞癰㷞滧杴Ნ⭶᝘ᴂ羽殛䝞໘帗倄Ẅ氇细⛚✕⟊᳏〣狖哘·ᣭ俠㻹沷嶽࿑㜐͐屶㇒䉎瓞捘⏄㝤㷵疣ि淝䘆ᰑ潬籕傶獜὞ⷹ嘣巁瀧ᖏ槭់㚊盳硏ٛ洉䮾䜐㱕瓝ㅴ兑㧹坷ᱺ紣坯Ƽ଑懜癹㾡缷ဏ楓䬗䟄ᶛ㪙ॖ牍沍氒⼣崕畷ဿ喛廫ܡ徊焫族㟽䄎ແ⫥㰁翇⣼ᇓช៷ᶜ㟋櫆䧛䲀毾๜㱅攥ᅌ䬀娒笴汲罳瓲㻘圅厳⽞庮熷ӽ換䗻䟭庚㲋爯͜ྋ對暍媸琥㯕⥓Šᏸ淨火暏⽾ጒ仼溟⨙惧㇇ᚓ笊栊࿌糱斎孞圉纽⺃好懗ᅧ监㷬᭕㙦畵潖⣝䂏㮤囍㻮笧擾␺䷯ތ循獝擎䲼緜㯿亵㽱怷䴿毜׿埀嶒綧涏燚䌛又㞚㩕掷䑽Ἴ䗼⯰㺕ㄝ差⥹₅提漧㼠㢗矕㱓ᘋፁ穰籔椿㕚伏ަ仔㾝繫彍㾖׭㝡巶矍梎毝䌔ã垛塽牶໽℗෨杌㽅㉍䖶盙⨁毓枇姝癝剼羙ᷩ㝊态琫濏禾漝叨ಬ䀝愇⥮ෑ巿❻尬紻搾✕猚竬࿡對测㗿ẖ吅眲崲畋带矞坂䐍䘵㡊磗ཽ洑Ꮱྮ㼟崇悎ᵜ⨟㎳࿘㭞犭硾椙叱┡㰨㯇壮㷙嶌ឮṬ笃曫⳼ⴙ䏪䟉㴁耓紋皞匎㯺⾒羳罏牜䟙⏳栁廣㰇宎ႜ㈆埶ᾏ寖燝孾᷒ᘓ寅㻛㖛禾熙矟䠋昶⏨⽄尴Ὗ愰❤ᖐ捚㩯澻烳秈侤㍩敓Ɩ㿪梟⒠⺔᫢磛⥛梩矍ㅔ㈸㭇ਣᠤ坤懊畬Ქ慯❅取秣帹毡┏ᚗʒ紅哿㾤綗摮浂僎矏忟怷⧂៞ኔ̒➃᎞㟂ㆅ㍄攟㞽ಒ㠱㸫ʿ䑷夸ᾔ耘䙳盚溠䎨➠ᬥ₵ک槓伤㑄し⎥䢪儨⑅昢䩜焯匽Ð峠␠%ᓴ\"⡄Lɠ〡礧䤺X猆Ơ◸夅ኺ䩣€唎༔ˠ䏣ⰽཆ䓙笅ܯ溚ᘐ玲幐Ც箻䇟ⲛ᯺߶籱禫簿緟嬙垹侌嶶纇ໝ綅柭䕀ଓ翯持̛ᷘ⿲ࣥ碔㉿粱ഫ២彪紾䫏竟ᬚᨻ⾩ƕ磪ÿ剱ฑ䀩彴冻煷泪撞⼃濵潶籼砯猊✞Ⱃ弬㷵簎炎⯜⸌ᨅ平㹋毯㬜Ә瘌朡翯シ寔$ᆺ仯憎∝㳠侐罩䖿ࡿ愰䘖℠ऑ翏䕏办㌟ထ々㿳绬፟洞琟堞ಥ缷粲ᦞ໎ฏ➰滪歝扻琏唙ㇳ㿆嵵窼琿˿樆ߣᾓ屣柟̍簚䏨䏌⼬Ṇ䳐篏⚿杆壔ᴞƜ忢᠖Ⴋ࿵㾠☤绲糗笺䇿暿䵿㼞惰嬘瘓娧埯搩羂æ絝·瀬ຏ䥅ᆎ忽ᘚ䜔䎎ᯫ䞭ྉ᫯緕䫟疾ⓧ崷㽎䓼弛䌑堎㷽ᯁݽᩃ崘碯炛䀠ྡ箴⨨ƨ嗀٧疠ᴿ䦟ȡӀ氙䱀瀋៤ₚµ㺸ɕ简૯殠⨠㸡紜㞡ࠪ᠂⁜翖纋ₛ戕ˮƂਰ๰ඡᘡ䣀䌄䠶㭺₅え续咃窫瑠Ἲᄵఠৡ厠糥䠼浣甲ĕ纩絴߈௿旀㜔มᴜ砥琔ြ⁔澹Ė岃ԙ稦ǐក⇠拮ٽ㖘盖⨃恞翚潤๳㷠磛熏枝䃏㢮㡝቙֖ᨀ⡕➼䆞Ƅ當ᩜ勓桼ৠ玊ᜢఙ搯䀹灑⁨℅Ɓʅ秈൯懀⍟㚡䐜焧နᰄが翉㽓ŀLڀ̀ư⹰㶡ਢᴤ㭂琶灃大䂵缝Ϝֽ嘐ᆔ@懡₣⨰جဢ偘つ⃭ħ綔ࠈࡨᲀ⥀沀֣妡利ⰻきぶ₩渪㱦碂盏撧䯛㞾آ昊䨮㠊䇪淃䜶ᘽ綿婜甃抧婣౾䄣登宅⧢၂㿒⽊ห奖ۯ現Ŀ嗠恡嶣爥稪稤偊灰悬⇗Ϧݤৰᬰ⽠籡ᦣद䠭㰼㑼悔䢅䇶˞ߌ౉⮨ⱟ㹁稜㬤ਃ氷࿨䡡ẃ䈞Ϛ޼୍ঐ㨠㗡⩣⌦∯尿⑑灳ᄇ䅌䏭竄ೞਐ㍀䔡猜缧】尌旯羰ཞȌ崸ؙ瞍拠㳉ᯞ䡼㐥殐㘏щ埂Ⴡ溻㷰笺ゟ⛰㬄ὁࢩ嬥䔩bᑑຄƻ簵܏珘ᅐ∀捁̝㌤䰯䰶摑で჋ŀŶԒೕ䐈⨬῁㎣䒦稯氶⑟桤∩↷₥܁喴ᱪኰ娡䕢ᆦ椬䰰摚ぬㄆ⇆ȳߜ໴ᗨ㝰皚䠄孹尒堀ϻᓐႠō屪ڱ㋔ᬏ䨰宾⬝イ⚕Ἁỷ厫⾋滻㵻㌍盔Հᱠ䷘ೢ⢁㌩倀ౄ䡾ㄑ㺣硣۫犰൨⬠䶁⣣疦బ㘿౐ⓛძŚ䏞Ҍૐᨿ埰䃁ᠣ妧ԩ渺ᑍ硨ɂ懇˗ӊ㍌ᶐ⤐喁ᩢು椪 ⁍⡼愄䆏έ˖६ᷨ⠀䢾Ⱍ㤧殐稉滼ᖣ羊嬉౏筯ሹ杗䃯ⷮ͝ວ✪䴋矠㿟徏癎峝ړ璜᠘㍐䰁ᤢ徤≄ؿ桘ᢈ₴Š⏣ҡনḤ⃠樞㣣偤ጪⰼ䱕ᢂऐǔ⍀ԓ炂ᡨ⦨吸ᙃ禦撩↣籊⡧㊀䆌⌦ґ๜ᔰ㐨涁啢ට唪㘽㱐⊧惖戗䉛آ喓淸㻰澁䌅⋘ܬ漈濲桬澒䅡㴯棗攫无㇏š䣝ധ簓ᨎ瑔㮠㹅愶े磭㝼ᔠ㩨䪱矣㦦䔯⤱⑃䒅ノᅇ䊔䖾ࢢῄ⨨歁⍃䉥漫☹μᑴ䣞㺢䈫שजᘀ⺨励㼣䖧ન㣀Ɉだ瑍ᇪ䎘䕜࣪ᧈ㣨就兂窦〔夹⡈梞⃀ℸ⊪ٟ疍渨☟⤁⍍⪺ࢪ而≑竝⃳ẏᶠҚ༣䵤㷰㹱徱ᮦ⒭粯቏㢁䄣慒縊䜡๪Ꮴ⪀婱௢٥⼮䅃㱓䢜ख戉䉄䕨ಪቸ㦨楱Σ敧୦⤸穁彍⢤儭⍃ӊຬ᪔◈䩡㛃椤Ⴌ申佻咟悮Ơ䉭׍炗汰㇨瓾㊣Ⴇ䚯฿㑒㡣朲ᆔɽޑ玔ეえ稪݌ 粖䐏㳧僉潒䋁ᶫᎰ凛溯墿㥨࢐̋䠐⢣ᆿྻ漰ᙤ糠嫈抆ᆳ娫ၨ塌祛ᗱ࣊߸变὆㹀㎇䎇斨㡯㢱层ᮤẮ唼⴫㒙კⅣɳ祅໲ᒔ⻐䧱繂⼧䠯ᤶⵧ呯ピᇇ氦䗣਺ᑘㆻቑṽ瀛堬㯍㗩㟍₵弝␟禺ఠ၀㞯╦旂䴃㨓ⴰ噑⑲备则䌂䛋ॠỌ⌠眱ぃ䝥碭䘷噇҇ナŗᴪ笺ௗ毿䷸愁҂⍧ᠫറ䝵ઽ壆晸ᲊс犊⨇䂋⃱棜梙熪࠸♕䲳ᣰ凗⌅䑥ొᬘ㘈瓸斂彦㠖瀀㩓ⱴ㤍ㅑ捏ة౦Ὣ䯐凑歂⛥悖∍⏢ᮯ喁懮⎱䜇૛⟫廸畡᭼仧㰕✺癓Ѧ㞄↾掛ᤧ燤ប㧠翑圃᭥ή洶w㑷㢭ㆭ⏃䝕࠲ᦴ⭘䋖ሃღᷱ头㮾䂔碯㪱洇䓻࿢ᒛ䄗ܶ嫍卥竖礷ᩓ措ბ囡⋤߷௪ᢜ㏀爑ෂ惃宩ܾⱅh愋營⊺䙡࿞᫴㭈榱峃ล恪氰䅎罯慇拡⏝౶ᚣ䏘硡漂㟥箫強ๆѩ䤋円⊊㭁།枰㜟཮猽₥䄕伽㙏ҍ僱焠䈽䚗獾ᰟ䎘槁⸂䴤䛒ဌ凣侪棂ঘ䎻䙑ࣁᚪᤤ䓞癃↤纭ḷ穜碎墭Ⅰ挐◐䡁᰿䕤罁㔲㉤㑫䨮湀Ე汊म዁۰䧘ὢ㌤渑氳䱇ᬭ䄲ن璂圪繩抏礭憼២㐘伦罌⎤岫〿ㇹ㱧䣂燾籂禠䨃旾嫘婁叨ᢦ圯㲪婌ਗ਼棲पΣ䞈䣲ᨸㅈ䒑䏃㷥璨̳䅄扲ゼ冂≄ٸ亜ᶂ⩈省ᣂ敦ၫ⊤煖扺䣂䨑≪☈䥪ႂ❸沑挲ⱇ媭̰㙀旛彑燖絫䓨低ሧ嬨匡ⵝ嚧ᅱ⌷㑌≪磧㇥戾䭨䢘漃䜸休咲廥䀨㒸湀呡Ⴖ䥯⋺⛑ฉᨼ㿄箩紲塇劮咰塔执⣾↭ᐈ䝔䤚ኦỤ涩⺲ᵄ⻐в䅞⢉ⓑ䈅᎔䠝ੑᢄ⌈灑㪲惤Ꭼҿᯩ➯ӊẁሻ硺ਾᩔ㩄怑晜唧扭⼳奔䚤礞戉捽Լ䯟⚲╮⨄ᗢう࡯Ჷ癇犕ӳ煗ጪ⠎ৱᢘ₄囑䪲デ亮畉㩄⑤撦燞排⒰䨈ᙢ㷄価䫃㾥ũ璱敘剷ᓧ䦣Ꮎ╴休ᒄ◐復瘲ńഩ℺䕄኉ऌ㈜ኇ䕻ࢤᰜ⑤怎ৢ孄⑮኷㿡傟ⵟ㻍㰷Ս൙ᛘⰄ糑晳久ၫἲ噕ʆ置ᆅኛ䕢䱑ቒ㘴䃉䓣㞧灯咶畑䩸哯⧖ᐞ┢䰥ᢪ年仱乲筧㥨咽Ք᪟ᒩ籺䋕➸丘᧢㾗㈖爃ෙ厕䢾㑌ࢀ䓓⧢ዧչ೹ᡪ㮄扩倲摧粪场䑆䪋᥎ᔔ剌⛦䭥޲≴䅩琂岲皯洱䅉犇䒷䨊匁⟜丵ᬢ㿔峀䇳渤絩㊹ⅆ⩵擯净匊䞢䩴ሂㆤ垩冲㹆塨粱慂ಁ儃㇓Ᏸ䚏ࡹ὿启৉瀂䉆瞓缱翠䩷ԏ繽糄◬俹ḇ亐图ဣẦ嵮撾畉岅擿䦡拹⒮佔䙚㞔疁ᕲ叅啪ẵ䩖剴㒧憫厷┆ವጔ⥔䜉灒㑇㝮紼啇䪖㒡焯揣⚊䡥ᥒ⽣㔡b濧橲᪾ग़妶均槑浼䖲ㄫ潗堤璮図壥罨Խ╞⢱ᣨ㸧㰸㊳ଢ湬⑇ᵨ溂垛⨶䂫♓䱾䑆ㄢ瓤ф焈⩎兦ݑ保敀哪䆇篯䱵὘᜙Ქ䔴盀䧎妿ⓑ䱣㻸匓皺ᕀ㪘咵榰㎝❼༮ᄪ⡔橱缂杦ެ㼹⁙੡ऄ熝⊁䛨睅ᐇ単䶉ᱳ珧Ũ῎捀ổ哘↸抝笑䲕὘‬䯉縃ੰ牫妿ൈ੶䒥⦝Ꮃ竡䲮᰺㢄椹綂柅⸐㚵َ䙹䜣䧦募䠏㈞᝺㶄杦塜䷄浩㚲癎撐Ⳟ᤽區✨ည❼㩸助ᾂ侧㹫ƶ嵓⊊璢ᦽ截晢侓ᓢ⤬瞹絣䗅䀗檾㦹桴磬⧵卭➥何ὺ㑤呑焲熄暨疳絞撁擪焰ጅ宛࣫ᓚ㻬昹懲亅ت弸ു䊏ᒼ楾㋢晎燨ኪ㿬婉Ⲃᮇ潫喹ु嚓璫⥔㈮昷੅Ỷが漡䫳滧ᨮঀፓ˃墈ণ㋇碡䣙ᑴ⯴䓹䝓⹇偩㶿嵍癩Ⲻ䦱勬❦丣Ầ⼌瑱ⱒ੤ŭ憾᭒ᚃ泔হ努撙䰦ᙒ⃔祙戃১彭ⶾ纠㮣೭夢Ꮦ枇෥ᘮ⽴栞⯌岇֑ᶴ୎๲Ⴋ姛拎攡侈ᆮ⦴壹沒癆⛫岷畎䉤甘ᤧ叇⑍伭᝚㿤䍉孓㞅㋯撺⑓㩥⢳䇖爮⨃䦇᝖ㄔ墉㳳烆僪决᳧皐ⓕ奜㈡敌䪒ዦ▗ᬹ఼ㆆ嫪ᶲŖ⺌᳻榞␆䙽䡓┢㋬啮汣榅嗫䚱坁᪖峼娗፴ӭ䮓ᑒⶼ毩⅂⢅䧫↱㝃ڕᲧ夬玳▽啭ᆜ㵔墁ʓᏆ෬↶睍˞㓪ᦅ㌮㐍䶞ᙺ〯⧹惓㖄≯椅ूᙧ檉䦭叿❫䯈ᴾダ科ଂ䀤Ꮺ儲坛梚㳬妹珒枇䭭ᣊ㢀纙埒⒆㳫ᆾ睔準唓㥃㉝⚏仗ᯘ⼬濨嬓劤䅩殶ՙ溁㴙娍猏犗䴗᷾ⅾ㍹呂埆䶫ᜰ彑㉴⮘焷獸擤䩾ၼ≜唁插ㄇ垓ᶽ歙㺅㦑囥Ò⛋䳇ᖎ⢔䷙⚓组忭⪷敃癩糲秇刷⑷䫇᫲⚼䏙䜳甆㗯垺ᵝ᩠㓷ᤧ牣✳䤇ᗾ❴狹埳㵥绨▰ངƒ擪幙挹景䢧ኤ⚜珑㠫盄廵挴䃌巊粺ᄸ૏斀⧟ᬂㆢ弉ᜒ䔅࿭悼⃞㪙系঵版᝷䳷ᾞ㕨䗡⧒䫇痮ᆲ惋ⅰᢪ᥿牘ើ䨩ᷡ⃴翹౳Ą䟮ㆻⵔ๾沷煰୘暙ઔ‎㳧∥▓ਅ竭㊃浍๸⤕禶犴ᑙ䳀厡ㄐ缙䊓ࠇ姩ឺ❄䅾䋀⤦௎⑄⧏፡㯄妥⠒㯅灈↰⃘繧㲯㦅狝枱㌀妚╘砉㦓㈇ි䀄ཋ憘ʷ標掗᫥䦠唾㉢物ᤫℴ埫▻ᙌ䆆̘䗵珬ᘍ๨凁㕂熙摒ᤶ瑉妶Ó๫㣍秘玬ᐴ⮵ᑱ❜滙榫┶寯ᑺ橎憕⌏称硊昗借ᩪⵘ糙݂壆ᛩᕄჂ㹥拟Յ后㯑琨坞⟨䏉牂仄勩巫寸䲈䲠亯䴨⡳௉φ㪸婞㪥ᤛ㓫僁ᆳኊ䴅ࢌ扔某咷ⷆ㊔ᥞ広ᔛᘦ各㍑םἱㆬ糕桹䭠回ㅢ噙ⴓ㤅♉㦾僀溆䋔䗸勞束ࣝፒ⇂瘉禲䀵潬޴擅㉳抰ક૱䔔⣦ᬡ⾄卥⹪爇䁪౸兝๥ዕ䗷玂䜴⬮ፑ㺲峥᧳ᾅᾩ玶磛䉫䊤↜ઽ秔⧻᣶↘痖ᡣᄇ᭮瀵磀ㆅᒶ䆽匤曷๯Ὃ啜棥ᖫ欆⥏ⱷ䣊㆓泆Չௌᙒ⢘帬㳌澙扬喅ᮓᶼὉ䚗瞖䕁玍䛤䶘啔⁂籹痓䄵ዯ纸婔◜䌅঒䯴⒚Ⲹ哉㪌䇥٫猴͊⊻啇溓䋟㥶䩟䔫䢝ὶ㡜喞儒E዗缾᧤⥿⋑║牅៣侱ᥤ㤢吩㉪ਵ䙋䑿㭛ų峂᥹匝᜶⥗Ꮑ⳼狥紫搶牊ᡷ❞溍紑冃䭌ᑮ⹋ᎁⶢ綥仝㺄园綻哙ᥭ⳦ᧆ泃ᔺ⼐哶㋴僅ㄫশ䕌㑷䗶熙泅秲䬄ᒬ⭙ᑙ㷲䋅⃣禵痮㞺哒㦚勂֫இᐿ໬厂㝒椅䶪⮴᧫偽͑庁㋕◦珽撼⳨嶰▲厥窪Ƅ㭏䁴ὔ禇ᝡ໱䨻ᑠ⸫渾㿢䉩䭪瀷㹎䡳㓑๽匄㧶䅒✖䬢娙㹲犥䕫㬷`๺杍纎㓪䗇猫◇伢啡㖴幥桋ኦ坉᩸䣏㺂ૠᗨ⭊ᛁ⩸呺㇢潙䏫ᖷ穎噾烒᥼侚昖䋱㧦⼈宙⊪垱㨒刵屔౼㥏㱰治奙੪䝲⸜卅㮪䯙⎓瀇滄ા惋ᆝ椑䕃䩴ឩ⫊᭡➂伙㳓๴㝉煺睏䕧糊䖈⮴唦⸐峉呒䖉暪᧧湈橸჌⹯䌐㦑Ꮸ啣䳂厥㪪禵婋仙筏Ѹ瘮䩴⊱⧎䩓斞⾂吙㎪嵱奊宷絎乲ˌ繼猌䔫䬌喩⹼充㘪恵ܓ㰅呋䆵パ啴犴ᗞቜ埁⫴備㟼罙帪渴祉ᙹ⫀࢞䫨֦⯇旾⾌儙㺜抖礼⥅⥩Ჾ糆᪋઼旿䮎◵Ⳳᔅ㘜硵䈫籴杍㕲拉㖌⌊唳ી垕〒塱♰哥䇋և᳋㞱્整⫅ᕨ≴垊Ⱏứ•杹⟪ᆵ佉楴⋏╩૗ᆨවᗖ⼃ᕹㅌ濥擓榵㹁⁹࣊暓劯斯⮌嘜仿῵㡊礉翫䍵௪Ż㫅喀䪷☓䯜啷䶚厦☪䁵俊๷䧉穻ᣎ▋䪬㒿獮ᑘⶪ嫩㚬羙㻢曤益愿惐榈崑礢䫚ᚹ㉒厵⓪䚵璋淆摉ጉ䳘㙣ᬁ敬橴ᖝ⥴奭㞪䷵䣊ɵ㧯ቼ㫂։櫺㥌檚嗓ⲟẕ㿴䇕䷪哷擌䕸勔֐᫁㖸⫹ខ⫺徵㙳⡹ᆒ粷勊幹䫞ᥰҭ嗈櫈坺ⱷᦅ㏻එᛈ䂵༓ጿ߬矛ᵤ╒㏙毩䫳ᢠፄ䃚ᗢ䢵ኗ㸂䧶ং\"痚㌅氉䷤墆へ䅅ㄴ暇䖯↍पⱾ᪹ㄤ毕坝⨒凥⡊溙㦜仵䋉㥿竔㹰漰㗳⩋᛭⹜刨㼪楹彭粶⻗䭱捈䒄㪹㥊殇ۆ〃႕㫪䱥⊊ႆ㵈㥻Ⓢ㖓嫃㔵ଋន俼循㲚玢圪➴歊μỗ▒檤㗱㊯歃⤘咹⡂䇩Ⴊ燵䉈❶῱楡㞈䗢⭄喋俒儍㙿㟅㩫۷⻉ὼݚ枹㋟ᥓ⫏嗭⧞嗅☺䤾罜珶ឭᅲ绝㖑䫯䗋橳ᒃ⭬徬㹑ⳅஊ≷㵭ó滏ㅤۣ産欞圻ⶡ嚝㸦䮅犢ॵທٽỔƍ䒯䙯櫣攀洦幁㶘忕ᤊ⾷㿎ဋ绔⁠狌昄ᮠ㔅仁彈⇊䯕庋瞃峍湶櫋敮嫣׬毅⛓⤚徍Ⅶ敁┻䟷๏ൾ准ᕯ㴋敂櫎ា䲾ὕ⩺潅㓋㋷柈ᥰ囗Ͳ嬜൘⫬囜犴幃♲怭夺ഇ撍፻滟๷᪠ᕃ⯉咻⯚坭㷚筵䚋婖糋㵻ᕅ᩿⬚כ狢㙠橞崣㓦䨉₋᜚ⲋݿ૔ⶍ䣸ㄲ殠ᐺⲑ峧᭯⁾㸺䶴屰䝷䇝絺᫕畤ᩗ圕䲱忴䦪祵别Ӵ㫎፵⇄፾拆稁ᫀ㘯ⲁ埭≔嗱棊䉶ʌ殸䵗⎍嬝൰㏣ግह喳㺦凥嬪晔׋湲懐⦕䜐㗷એ▖⹪嗖㈔展䠋ᴶ岌⽰䳉厝犮▣犿ᖟ⿺喅Ⲧ彭һஶ䝊䱾姎䎏櫍䶏ኂ㖻ⰼ刓⭦埭Ⓔ㛷廎汾曌ͨ⪪㗹᯦㓠油弍㼊柕䊻延ຍ筸秖徾ૻ甾௯ᓫⷻᨽ⌶梥泊ᚷᗋ敺ᇃ汿䛯久⮷ݨ櫶弳ⰶ杵㳫プ㻍䶵㫑஖䋺㗠媄㚢洎寍㲤摍ᒺ瘅劏䅰᫘据✍䶙ᩝ吴樟ᖃ㋌䥭緕窴㔐ࡽ⧕㊙殇䗡䫶問⿙姕㬶搅Ⓤᓆ揍㳼坐略᳙䵴䬗嗒沵嗫Ⓖ瓭粺煖㒈૸䧈⮂曈ⷉ᪁㘸棚娵䀆篹⑻⩖Ǎ䫷䯴㵥竌ᕜલ⚉⡺媵㵶昭卫攧冫㽰秂൹⚢າ䬖固⤉庲㯔耕瓵㵔㯋ㅲ竏ⵧᬞ疞學ោ⢕尻⤊罍䋺巵╪ᰵ壓歡䛁䶠⍫㚒梁倻㨜㽕ᦺ狗乎櫳㵽䎝徒䷼䨼㙍⨁屩䖊瘭睃湗䦌磵嫛捰歕㗏䩕垺潠妋㈪熍㙺淗灏竽旒宊᜚㕬婽㞢殕僻⽦瑍曻楕䧎滶⣗㮔圑䥵嬀㝍䬭名≖䠕⨊磗㓏⃶Ὀ䭴䫴ㅳ猤㝏⶿ᴽⷔ粙旻㟚㪉參㳤⚒㬑ᧉ毡ᙺ䝎唩⹬䱅ڤ穀圯杸ᴯྺ䴀ᛈ䬉䖷ⳤ妮ᲿἪ͒˧ȕର柡嵤夆痙嬧氆橝孻ぶ浵潻ᰘ࿉絾淀ஔ嫭☛䨮㙊槑偞㱲焍⫳䌄⺈幱棜⺊䫗槚婜㝔桁娝㶚佹㍺寵Ӳ⛊箏㫖ᴼ媗㞶櫉嗴⯺禅烺䞷後烹緍΁૑ᵑ䬑⑏⭂堧⽶咕䩻ₖ粍᫳绛ᮚᘡ姍殴矎櫖勓⟂☑᯻ܵ澋⫷叝஄仫痐琤瘺浙垑㴆樕୛䑷⺍⵶燚➌盹ᵾ᫉㑃䩊圙㏮䶍Ꮚ㕵仉ㇾǟ東㋈䵬ᯊᢁ⡓嬛⣮䭭笻ᕕ䞊ʻ懊杭暻᷌᫸稜㕫剃㇮䚍㩊姕㭯⋪䝃枛暢淙㪫㞗⦍咃㌊皽淪ᗕլ㻶巇ច嫜巶毽㒪梟ᐇ⟴᫭孺ᷖ犈㻰㷄ᮞ交ඁ㬍⑭畡健⤷ᱽ碊ক➊⍳᷍嚎⬙渉㪛ᒰ灰涖㮚罭帋Ⳕଋ㢻痃䞀⼉崳⨾唭桻剗㻖玊ጪԑ惍⳰䋂㞍皽ᶐ剱㛤椾志◎塕ⱺ⧔熊䍵懈គ璦崲㭡噭ಉ升㥖燭䢊䛗὎勼珂⎋仗㓽ᨦ琤澻兣✼痍俛㽗夌䷴櫘֞皤㴶尉痨浽᠅▎榥⽺掕偪ᗴ䋅⍷㛀淛㬱璥桛墇㵪婽⣻⏔掌㱲໏筦擲ⷩ㮎瑲濛姷⋪䕝缺ᕶȈ㏲ǉ侐座䧿㫹皭⧆姯㞶捍杻ಖ嶉ϱ沬ྉタ䷂窙唯Ⱝ弯㛾勹僻嚔盲⫿⍅⮋⋽᷸穇㗴歔嬝ⷎ兝嬺擇Ẉ⧾囂ݵầ岅⮉瘻梃屗⻖繽㎚ᘷ憌泻篁ㅭ弒祜筴璌⹩岏∾澽ثᮖ㤈檳姇孾溹㶃欅瑯ⶺᣏ㛎狝ㄛ糺捌◻㧊⹰ຩԪ筵喡槅勛㭎凝庛͗唋汾旀庅庲嶳᭭圷梿婿⯊烍ଚ拖∈䫽߀ឌἒᨕ笽㝫澵味ₖ悝櫒῔伉佻⳷箐䊷䕚宱用欝ႋ㜪粝㚻ઔ崍痶皷൪㳖痵婷矬歳幋㬖䶝̛㏅Ǝ⿱俈ྲྀ㻅嶇媶㑾死堸ج䠣㸚捴斊䯴緔㶏໫䕧ᮃ瞫⭭勱㢈枝ஒ㤔㋈䮵Ꮞ玁Ἕⶈ筂甩漌唋䅤噽䇛ုฎӽ῕宒ǉ嶥窆矀ᮻ怟⫶包瘛䁖Ⰿⷰ惝澄⛷㔠毝療䣒ᒯ☖晍㟻喔傎䛴້捭绍ⶑ⪲瑟栿屃㨞翕䗺␗瘍勹Ϗ㞽ᴲㅀ䬁神で溗䙤㻔摚ɐ㈓⇾⤫䔿獯砽⤫吳癎姆㓚歴圦㾚旲攅⻗Ꮈ慡㈏⃲↘䞑ՠు䥅械㸯೷䬆刦㗞僇滼䴈㡁曃䱉ˌ↴᩠ἂ憆ክ怦䡕Ѩ悑γ煿栾決̔ṣ惬†∽⻨䕢僺o㤚嵴戓瓚ੳ▨ൣ暧↠瞥礰₁䢥ᚒƊ䅆戌湨㜅䛛޶䥝暰㈼ᶭ䢘㕎↦䌥ڭ挴 㑀⡂㠀ᤱ潣⨹䮬らᵬᾃ廬界෇⴩欰玽⩞ᑚฬ㡶᱗糸栻䈌ᷨ䯴旐埣嫵ᬁ徣扛羛ȸ沪ࢋ扖偣ᠳÂྐྵ䦨㴐淰␽㉀媠ቢ⒪⿱3硤惙Ųð懸㙆㩇ҹ䒜លḹ␋፞愃戇䌢瑸䏘ᥤ儐慬票ᱦᗴȹ扷‣䠴ᠺ㻤䅣Ћ҇慃Ỵㅅ羧庠墠䷂䀺䣲䓶ᐹ欧刯杣䞞໌᝝昺⌯⯕᫄㣤嗑よ0Ńʋʴ仯FృᩡՂ爧㫩䔫ᘩ̮⍡䗙రᘄ㟎ᾱ好⻜折笖፩␼⤄刅ჲ䜊勪ᵨ཈戠⋃ᐉோĸ⚯पB⒏ℇ綴ↄ䘳Ꭲ垁䪕Φ࢔杢቗る禡ᇤLℹ䝓ྈ➐眮繃ᴋ␘帾扰坬䝱䚇側㪻垚Ƭㅖ䅁劒ὓ⊚洔包ᒽᐮ砮塉ⶫቅ䆀3ᣰ㘨⌜䐧堅ฯ⋚亨ᇧ⏮䙮䅿π۴ᒆঠ૱യ愿ᡟ墌঄䳫⡑䛱ඇⵣ凢䙑䃚!粁䚸⢘ᾆᚩ㰫ԃẃ庢⤿癡ࠪ倽Qੋ䛷ບ䕐㰩㘿ྃ柭嘬䀧乘塒恮:㇣䟱ᙀ¼㾽⩦ⷣ⌊㎯焋㼥䓛栧ぃ⁦Ā¿ѥň潈ཐㄱ傖䤽Ъ岝焂㈗倱Ü⁶ᷡӠῤ߃缽㮭䩤‡琹扅ぞ搝凴もᨬ㶴ܿ┃憔碬㼕᝸⏗瞰ᆻ悏䙟ಀ̜㙏䥒 ᆥmȖőᠴӤ䚐ጨŀ䶎ᪧ揘澁尳ч䙁Ⴞ≔ⲳ䍀ㆼ疆刓吵ל㵘漮稳䟦䒗晡䀣〭ᑌ⡤ᐄ➟฻ɂ㼘渠⠃䰀੮ਤ兟慺䔅ᆰᎀ⚐⅑ᲀԤ種柃ѧś䩤煒㐻䔙澂䂏惰䴇⪰Ƥ榿բᕒ≬点᝸炍⌮䳇掎䂀Ə ؠݠ㠨⠡២判眨䠬䨶倩ӎ↴䲱ᭂ㈄ᅩ䤽䘠䁢⤼ㅑᠨ擤䙝ፌ⚀疚ᮣ弤絿ᖳ彧ቐ瓯奚⻆‸䂡㬅❼䳓ৣ塯嚑换ᄣ幮Ⓖ⹓ኙ搼䧎ጺ⛚Ř䠒㠴硉桳烇ᅭጤ⥒粘䔊䧲ᐊ☲争ᣇ汘᥉倳愴楮₼敗⊘攞潳ᏽ䙘䰵Ồ㣮䫉弳寝Ṭ皸ீ,䢔欩毾箧㡮㲾ᵛಒ䐤G₿ᄴ䷠Ìト࢐ 画棽䄲倝獄㻨ʱ冹矁⥁剣ёᆢრᨖ₂揈瞚˚㰄榘ᘠᐁ剮䩦䕐璌࣫冨⍉❫⍠ֆ╳䍑拎睌㑚毓ᩝ炬夐䑧⁤̞ΐИ˨⥿ኞ㊆ሣຸ䠫琯灏ᛞ溣礞ǵ䙕Ŷʹ燀ठ殣Რ䨥氬癋᧙䱒籈ϫ璆㷻⹰⚠篣̭ۭ䳋䚉㎨况㙒䟈玶᥆ㅀက͓䪆峬榻卐暈䠶碗匮冉悌ᤌ⢰Űᵠ墠ୡቶ㍘ふ䳾岖㍦䅙䵇爆㈴羹梘䆆盓ֽ୔␱▄娛Ƕ䈕䱶і゘ᴷ⧓率᛭ᇢ癛ʏ∬9ó䅖䍂ᦱ֔炑娃玦ឭ⺸ீ'憼甉歑珆Ṭ㡲杝㪀⹍樛即✾伨ښ㌠ฉ悓玁碣⚽森⒎㔚懃䤉Ⴁ䷘䆎㚲హ瑣潡ׯ↽ᨫڛ%灁即✂⍃᪌㱘ഹ炠ಇ棑ㆹ䭓ᾮⴛ垜㏺⢵丿ⅶ㥸浹祓䶇哮␢束⚑䳵姏㹌曹䲓᫆㷬澰⽓垆㓃嶾ⶩ皌ⴀ᫿㏪䝖ึ疶㙐漹磣ʆခস噕簭⳦姛Ⴧ暉伏᷶䀌惹癸⎇棛戥␦〧‥娋曯᧍䶠ᗖ㌑ỹ揓㐆៯☓㭓Ҷ紗妣累晠⳷ᮍย笍␫样く㝡ᡚ抖ނሒ䡑會会ᦱࡼ祙瑅唇恺஺ᵓ亖唇䈚厚ၮ䱎Ṏ㞔煈א笇⒕ᮾᦱ䪈䦉䙃ᏽ曽½Ẃ則偱嬖៽瑙內晖ⷬ¼㉎恧刟ʬ棉ᢖઠḈ㦸ು琩摞៖ඎ冾Ḟ笲ᤀ᢫巕㼡姭ᅛ㆖঎᩻㿟孿㻘ಯ穫䝟桽凗僊䌣㈛俬ᵰ⣐庚▩⭵௝㴧炈巬ׂ糐ຫ嵂穌౻嫤ㆌ糰㈩З殸㝞泑㕥微壕䀫㐯汽噺⯉挅狕㷟琑矘廰㔟㪡䰝劚⽖㎏䝼俟哖㧙ய嵾⪬Ḵ㯩䵪ᡫ䳝咒≼⒢ശ稦暧䈑ᚁᅄ契㨏₶眽綻᥌䋖壓䦓䥾☈崮ᜪ⼧⺑喣ㄺ䕪䶛ሇ洉毼Έ杽◠纓杶त嶞ヌ珅䐠˧嵎࿅瓝ঀ㋿暵⇣ᜬ⸀ହㅓ㏢禫ᘺ爭礍䳖梓奢新奉⩴໦海匂捡淭ʚ⦔搉壗傇择圝䮴筟瞞䒮㻤穙沓品瑌䀥烙仅ᴞຳ厹晘ⱦᯊ㾧㭙弫技◮ѻ坒⏚嵢ㆤᙀ籸Ψ嵓Ꮢ੥捃ᤶೕሽ㓔ᒄᆦ箃䙽ᚇ㦒⛙㿲癅僫䍉穌䙺㳛ᢔ挗盃綝娵㞀ᵧ屯⨆楝梋➗椗᷵㧗ྒྷ㺻敗㫖ⳏ⨿嫳⦖椝柛᫶她㿆榃䬋瞉壼圓⮺␅㷂炅緫ⅶॏᛥೖᖜ㋹䘆╳⩞⳪塰㈧ぼ昝渻疗䐌㗻濙坸ᗍ㶓宔ౝ激㯹⣡䍫噬䵌窎ౖ斑⌊⇭癊៮ⷈ帅ㅦ፥罋孷㬘Ṽⓚᖅጘ嘓ᶎ噌ⵕ栯嶲簅涫㡽༚喊燺備挚䈁㔺穈ྡྷ嫀㝊灮嶫捺扖ి磘䢐ጂ㘀䮼坢ⷆ弩㢀嫵䱫ᳶ砥獼㫐ⶇ睊◷䭅埾⽬弈昊懮俋攧⊕੿৺₂坠ໍΖ㯕ⲕ淹㗷㍎于涧偭䰺䝓ↅଜ㦣捤坑⽐居㼩♤⭴㹠㜬檿拕憑烻痂獄䞢⊨堠ǋ碋戾䂀᯹⛶䵾娔㲤昕個☶术㽸畧系䁛瘐掗䛤䴇ⶊ䲦砕炫⩶㉁ü䑒Όۥ痖᏾䞛ేᾖ䖦渭楳佇ᢎჾ㥔焦恄炘q䃼万ᬐ㨄穩医⣇䓌⊦䀭搼扅䒋ࣖၨϸ䓜଼戤ಠ琡〣宠勘߻⡅䑫⣶àࠈ䌼涘㛀ᦑ㩬☣͑ᆮ⠾不ᭋ⟗൰归ㅲവ朻晖✯儿煚⻜更⦡㩪㜲␔⏥㚦橑榕ݖ⪌ͦ懖ㄢ戵䐸Vᄦ悩如Ăᱭ擨⥗֡㒿⤧᎗ਜ਼瀿℉ℼ氦䍳㻜፭冹撡檏⩡槓ᄯ⛼倣ᰀ㚀䵂塁⚪緭去⩗嚎㲺ᗙ玀⻌汿僘䛸澐彉ն榩煃ὡ冎ᓻ䗑玞桂ⶭᬡპ亨徚ਂᠹ䞨⼰妎۽旙㶟ᛴฒᬭ㝌洮ᦁ㫃ઍ䃚屰⚣䬡ᨡ␩䔋෨挷♘⩍幻㫖笭粻ᣗ斌㫹䠦䮆⸥ᗖ偺㝸ĭ忳㦖璍䤻㳆撌༾淗%㛦炏㏺䅌ʾᲝ㐸樍䯻Р̊㴠䩝搹月䧷ᬼ㟕jȧ㏦羍死敗⪏໺◝殐ᄏⷡ寚㟎溘䗛㲆琲缃皔Č⇺ሡĳG渘᭡䞑洣堷⟜ᒽ灛睇沌㡰叞ޒ໳⸈㭓儮溿䞧㗶才噀ᩇ䉉竺川䮆眑෬㬶ؾ濓叇㠮缽䨃᧗碖䗻揟箑਺6ᬿ噼溍壜㍦ࣟ㮐὆窠嫾㏖殎໩淤㯄䞱湽墱䆊ࣽ䲨㋡⣎䷿⨦䞐朅׼叴ᙆ氾ᵷ㽎窍噋ኖ猍䤯凖礨椊〺嬻㠓䱾ᬗ〴燍䛛曖એ㗽䏐䮍仮傉௣㆘ȸழӖ斤ᯀ分亯䄾␼䓏㟅ᆳ家矐⏍ɾʮ晤Ⴠ㾱灀⍧痓ᄿ⡆偼笥睫䅷峗㘘ᓝ埣͡⼥䯾ನ夺弋ᒒ悷ፍ湁˾݈ு熛己嘏怤洢澉滴ゔ㬢眍油帷㨳偝俛✱澍৾凑慮㻿渚ᬰǈⅳ巋㾧⎝炛曇䦡㗿៓垒Ỿ巆⯑着ʗo㱪ᰐ⏨ۦ樍⾤಩侏甕㸁家砂Ǵרɖ犝妳Ⲗ嘯姵濖箂䠲緲孻㝗澳屩༎殝忛᪖ឬ⧼䂕ސ缌ⶨ筧㝯湗⽉溞繝抛ᰖ䣮叹⍞侑缒⡴匦⟋治妏㺎撝䷛᳆䀍׾揚৮Ǻ嶷㭿㚓埰㺗ぎ叠☧氖值ॺٞ愒绶ϝ宨๹溕庯㚞璀؛戠堍ᏽ忖ẅ䲐␵࡯眥䛟妏〠᩶၌⁲ₒ䁬ǴѨ݈ᕀ≠历㨡߾堤帷朜 ⎴〻沃媿㰞焁嵨帮ሿ硙ᗗ媃䋝䏩߄%梀Ǆ㻖箣井伯墌⥽夨䄀༞偯₠傩湲 䆘᫄ᤧⓗᜎ泿࿕焫㰼ࢴ䁞潷庞᳣݈䷰䮗᪡⤡缭⾟䡌ࡈ၍皙氭峗㔒ר⤛☀儽‣䨪簺廻䡅ᮾ䀻汨怴ʠ˭旛┯ᐼ⃿ීᾎ刿䎣ಫ睅洦ᰐ灎䓰ç漮忍̿ಓ⒉因⏰筑㞢᲻猨粶灸摧剆␼徤怡ࢆᇦ䷫㭩๲᷄㮨磦揃䮛ಮ夾ᜣ䒝吪\"␕㫺䀡泼㡈玀ȃ淧ᤰ派乚碨椄С⎿ࣥໜ⌄㹵੠ዽ楧眆焿⩝ᅛ⤞刅巏䜾䂮᳗嬈疁窣弃䀗⅘晜䤕滮㫔✢瓓硦䒸羘桑湇缮漬ᙜ媤夔ᇤ傐䝦㏶ὤ㬑඾璝痧垮ᩓⰤ崩㞘 偛ℒ睉òᦏ㓆筰燧⹖䲼๙ᨪ䤅凬䒓䝽登渴㸑˾箘⛐䮖㉭务㿝㞑ਚ槄⌧䚩Ḭ㨠籑杚兇ƕࣂ⧥篓焔嵡吕㰛眥Ⅾ͠ȄਤႠ䍡嬙䠥᪔␢⤝ٶ烸ÕĀ̞உ箃䏇ಆ㕠┡㪒戼堳瀯⠑僝Ὼ㦂ठଠ■埖纼͘⚬഑糳ᷓ㰙䚃䵍堪㉸ኳ櫧ྦጠ⠧ѓ䴗伞㐝㬳杢Ο孴灶稭砠㛡淣䡳戯3৩及柯圭䌰Ҕ璉檃井ॠⶾ᭙燒縼ѕ叴{࿣Ṷ㱔缈ῳ嚀坯䲌䍘ທ㔓牄䡇➃伒⋚㡬稉炓洇䣮媠捝ທഈᨊ吿桩佻澼嵬纴ఠڇ⩮ℯ獝⏗林᧱㏠၅乬丅嵃㚪珓殇熃䞾余㰩堾娇䨇枭严栺ˣ۹悳井翯喎᧺ڙ〶ᑜ⁃⁭䐮㳞ঀ᥀㼧㘨ڀ暢怬刳橏㏋❜悍Ỏ㢔緹殓礇⃗䐢啧惝氵Iਅ焎䆨廯䌬盙缫珇䉎ূ❟揕俰䘙௼⤖ᇈ徥䗂琉桸̷䗯ƽ怦⺚ഗפ㐁;伺瀑㨙ϙ揳巈䐮斢ཙ䠦䴄秪揕‷㞓Ṿ㱌然所ḇ嗆྿滻⋒̑園䰗柕伀ƞ㤁⒅槓甀帡嶿煟⇚⻆旫现篶¤屡㦠ԥ昫坞㡎媢ნ炜䌃ⱅ灭〸⽍‖㹄੅碓箐⥏ᱼ䣙 ຌ䘑ဪᝑ⺈履㦜紵火猷癢堠ӟ㆙⌉硛䎵杓侘忮㻼瑅瞓䢷⋎扽⍜溞䬞ᨎ珙ខ瞳ṉ㥒竅烽䚷䳗垏⽞榛匈朕䏁㮈嚼态㦊禹泫䖷௧;⧧緗帳㰿၄䝰ŻΌ㴧㇢婩䜰㥯獿烙㦞̒ؔ௸᠁　帙㩯㻚ԫ偷瑏໢ホ֓挂᨝஥束ሒ怃䞪皘ो儷ˎᕿ㵚嶒ᴖ嗻撗❌⿒彤䓾ǥ程䩷䫎玾捜㆓ጙ੅毟惵⽄峽㩼罵灃捷Ϯ寡ཟ⚚欋伓㦠〽⻏ᶫृ叅瓓搻⁯撌囙䶗ᬅ稐殨梁⃦御㙆盕燳䃚ዡ憎ᛞ⯞ˡ䷹厢ጶ伛ᾁ㺼眕牋䥷ゎ溽剜ᖓ朐䀿ᮡផ⻇ᾥ㸦给穓䱗勏䮼᫙䗐匙ෲ䯗枈濴尶㥼Ι爱佷宖䢽悼᎐㲕䷱႒㜿侜ų㵱䒍恽⍧惆尿孝᝽㜞䈾淍圾⺖徙㯺簅椫凷䃎桼㓡唪ଋ丄封㟷⼃᷽㯶㨢睋牷湏⥿ϟ玙䬑ᢏ毧圠滈峝㼆瑙摻桗㆏惽כ➞ጆ⸈尉ច⾄屃㱶犹敻橗䳮橿ῼ掕㞛෶寜㠗仦湞㣌焍桸ৗ凎䰿淟⸣㜟⨓䠺ᣖ溠岺㸎缼摝秷ďჽ勝䎑䬛瘖㯕柞丨庇㱎焭畋溗᫏᏿䗜⚟ጔ巩寪砇俋廟嬊籂绛康䜎ټ⭛┧漚捊宱垴湛庙὞狸ው嫞ࠡÀᛜ⯒ޙ䷼淇睏湖徺㾔ဍ爤⪗㩎ώ埚綘᜕痮㯞ᝀἷ峯㨔紭罛屗⌏Ⓖ杢⮒䜅◥㯖场港弃㧶畡泓榻૯粢ユ羒ᴍ巭簂㭙欨㽟㢴ݭ纭柀扰怡䔼㲘́旸Ḛྫྷỹ怘ᶫ㜅箋垷⬢㹼ნ箙ℸ痯宰垼渠㸧㭮猽汻梗剏৽狚熓ȝ痴⯈ྑ漗䁇㥊ԕ祛偗憎現㻞䄞Ȗ㷼ެ眥瀅強㳕ʣ泛娯㏯妽矜疓䜛Ꮁ篾垚滸ㆹ幐烣棱匯埯旼⧜纛㼙㗻䠖཭予悈䖞窦縛翛檎怠䊙羞朏緸䟊愃滄㰷㺂磃搻紗ጿ敾䄑ጞЀ䯳ཨẺ彋㻾熣獫曗滏磾穛᧕਑йᯋ睞ử帘祷㵳沉擷穗ဠ䡣抖缚份ⷤčᾀ΁崾繃煇瀯勎⥜ಞᖜ㈁ϲ築㝋澅怓㿩翙拧煯璏佣嫙垕匐緮޾䝭濨渔翧੣矧礯፯俿窘௎ȴᏴ爎倘㯮㳤紁硓慇璗ᆿㇿ⟟ഖጒϼ寬伲Ἤ㴄粹瞳縻䅯⒏⡟彙澓㈍㐞簛ယ㌼㼋㯡炍綽෯ᇯ䄿檛嚘樜לឯ㭾ႀj݌˳慽塯⮾┍㆛䀣䘀㐟箧佲溲㱮㦙疳渇湯瘏⥟◝⾑稑Ђ柍瞕ồự᷑筽糇䎗㯗眎憝ԉ䘛௫珤⿆澱㴼礃㡫碷姯栠᝟ゾ濔಑剚殱枻⿘㳛㸁皘఑䂯罎廾僞֖㬔䯷撁俪ṣ弱㿚總煋劗糏婞⒚㴐引␋஼圶怄㳇㬙煓絇哯穿㍞榚析圜搋᠏ဌ徤⣾䑘熙欻䛯氾ᕜ皘Ṙ嘖叠㠖砂幘⣦縜罦樄Ꮸ孡皣篙ㄑ慵ᰚ㟹䝃渭㴁㽅箋祇問坾㓞纛匚稊෯栗⾟Ᾱ㺏㺊盫搷抃ࢦ惝沛垕娟◿។⭙彜涊㩘癣禝䘃廾᧟畚嚗礮.碆ཫ⹏຺㢽畛槍緯䍿ཟඞ㴖Ț䯺⟝࿢⹗㱒箹烝憇䎏⊾䷝暺殞搲ᰉ篽倃庛漻㮅缻梗砶㧿埜ױሥ䀢⇫㯬潓忠壞祀ࣕ婨෗Ữל瞘匕Ἕ㯹㟭潰ῗ㶡緽縋稧濏搿绝Ⲝܑ䜍㐋㟏࡮䅣㾨ɏ捨支嘿౞亢焞垕Ω㐤㑕俌⿈₨ã盘ැⵧ桟嗽⤘戗ḟ⡅䁰ჵ漇㱠תɧ毤㑰彠犡ᤙ㈖娛䠆⎮Ἰ㼤置ב佉涇䟀䷀歟㠧㈙搘೼侬ῄ⠄糨䞃笐ⶇ歃砰犢孛㜕昘⋹瞾⾢皛ෂ弝眛毛揗䰎燞ޙ㲔栏砊⢮渥殐ʗ㢤З䠗㴱亝旽㨐Оᐒ矂濋弍㺶缾篃戯柯惞䙞殛北А台៕㝵湰粁禠ฎ榩嫯䙰䡭嚟ᘦ(∩௕佪湐綩綢̄ඇ紿乿懟㊐᨜㼗䰔緔⮾㺫箙笑碧漗䶿灍㖜㑢㚗Ḇ䧻侨俊ᡚ簦䊨牫矯憏ℏ䗞⦝Ȝఝ琜某快湂綎耙狫燗䂏替䉋䆝἞㸛对簑澽㽌繕结紁皗替㻞ᬽ⷟傩徚㰛倒䢔Ⴠʽ笢立珫滷℡签ҝᅝ眏⯿寡彠㹦罝㭕灢槷撗峰倠琤㊕ন毬ရ《ṃ帣㪮獓抏缏⧞㍜朝؟⸑ෲ栃潋ẑ綄㠄̯絃剞ᢝ⶞垔䄺帗N౤羾粁縔ٯ炯䰸౟尠झ樖Ⱏ♥⿇ཐ庿Ჽ繒箛瞏皕箎洝᭙ẩ㴺N៫倒库嘓簩琇欫僯ᗿℝ̞⾓ࠃᏤ尐录徆絃祎烗焯勿摞幃἞ሑ䐉㜘н೵湭·嵫犠᷃眻䥞䚣匚碫ᐛ䀴〭 ⅕Ή缌盓戴┿㡁ⲞⰡᚮ砍㐛䟽㿞翋幮͔ݧ暐๤㖾⚡⤝ࠕ堂῱》㾔耞Ὗ㫗禴犿丿͐ᢜ團䗔栚௡ᯔ⯂繜㿗Y烳慗䘃崞̝᭘庫ᘌ甔ξ倅美㾳疒煨ާ緿䵾ݽ嘺ऒ簔痻澩㾄徦簥線窋汛俿翏仟⶚ě瀔㠞᱕ྌ⾞繣紕睏揷喏婟ᆜ綛᤟Ѝ【ឲ俀件㸳禗砈९圐⁮⼜⬠―焿瀑⿶⟥㿝綘䐯獯祟硣尞䨜୦垑⠑翫怊㿅㿋怃筹絢ਠ㔀㸸敟甛⸖嘐ᄐ別䜑渔ᴗ弓䷑.✐挗爤☤刡栦儠渡㤢㎖瘖䝕䀪删 刢 ฒ砓稑砖䰓ต䰑䈔䈔Ⱃ析圖【̑␔⸐瀔汖垒ᨠ⤧昔ᠲ漢縧眦ࠐ怠㰖䨒碢ᨧ䶓爦ᨢᲐ昒樣䨧䀢怢矑簖ᘣ㰗㴣‒䄢瀖ῗ榧倅㈓Ⰴ堥ሢ嚑ਣ爢䊑䨗怓㢤栬我䀓怕栬敔⨒䀔ᠯ吗耑ᇴ栕愖栐嚑䀧 䀬 䪐㘕ᦔ琗Ṗ厑堬怩䮕ᩑ✒㲠堕杒堗懵✖㦕羒⼒ฑ嬓ထȐⰒုု椑漒笔䐨἖␐∗】ⴔ䠫暕㈗༖㯕ᐕ⠒䀖栯̐䣥䲧ʤ㵕碣‐焤撑秐㐔吇ᠮ洐弐ṗ砯憑଒㘓渗Ɓ吭㔒怕瀢瘑䂕⌕㐯ఐ嶒䰔䐫ഖ䐫倓圖䴑椐␒㌐澗䐫〓䘔ଷ∓倬☧࠮垖〮ဥ〪耖䀠ⰪⰪ碧¦㈓㘑䰬庢⺷┧䴢吒ࠓⴐᘐ䨑‖䀡⨒剒樑樒碦⪦ኢ㨧⸦䊠耔尓搖冐耓尐挖⪥矕咧ᰨ忑䴢⺰甓㰨䣡簨性ʥ䊓⠗㜐栔-ɰඔ琨㠩ⲗ吪琔祔严㐨ⷔḆ儓妒甖కᝰ⅗㘠Э䔒Ш縕Ъ㆑䰖䐖ါ䐖పⰔ␓భⰒ἖倪␬列‐挔䀧犓ⴐ㨦ᨡ怔搩⠔丣ᐮภ吪眒/ᇖ戫∩ᄐ琗.㘕⣤਩儒碡ḧ傡ḡ嚦砬烐ྔ祖䨪䀥䨪皖⬔ЬȒ䈖Ȓሬဩር䐫ሩ枑బ丑Ⱃ笐䰯ℓ别〬䠕搬控搯ሔ☔堦‐䣤䔤䊤⠑䢧ᦦ㈯䠓㈮垗判搒休㈩‡ᘒ愗ᘔ䈯疐嚖⨭⨭,㠭ਨ㐭⣧ة⪤䨬ȯ༖瀠䑑 㐩瘒☩呗朗㸒樬縑樯Ы横〒䐪䈑䐬ᘫ䐮刭䘗ᨭ楕∓剑噓࠮判ሕ瀓〯昔ᰬ粔怐䣠性瀓ȫ樓ᠩخᨐ渔☣䨦☩弒娖䘨∨烃伒ห༐อ₠䀢ན㐩甓休丫个琫ྑ琬ᘫ琮ᘨబ圖䐪ᨭ䐑ᨭ】刯Ⱁ倮嘯៕嘭䠗株栨帬傣䀑㰐ᨤ⪡㈨⠔☔㇗㈪爪搨爪碡帥㨯㨦ਖ垔樔㰒尬ȩ帥簫אȩ䢢ȩȯה䨐徑䨑ⷓ\"਑ʢ䀕䄯䄯ᰯ⠐,ᨓ疓瘬弖中ἥ丨⍖渒䘬᠐䀫梤⸩愫个丬簕䄤⅗丯懱ᄪ儩⸬䰗稐ု昩椒渪析】ᘮⰒ刭ᨬḬ␯⮓ᒐ樓漠或ᰔ愓栮戕䠗㸮͖栭㈪縭墡吗㈕Į縯⨖尗樣揕ᠮد℮㤗ᚒ愨儮怢煖ห,ᄫਮᄯ༔儫椯緖岔甓挔戫ϓᰩ怮琬ㄭ琮ሩㄭሮㄬᨨ刭ఫ溔ἐ嘮夐猐ब熣ⴔ挗ঐ戗┥㊦㲒⨖ᶗᰩጤ棐或瀭䶑䔬ت气ݖ垔਒儡ਓ䀡爖氐刖┯┬ห$㨯ⱓ䠔䤪帬漣‣䄬支ᰪ⮒࠮㷐劧ᰪ划唩ᨡ唯刮Ȩ㲕唩丧ʠ梧ᰫ⨗ᰫ縫䀢㰔᪐㸪稨Ԯ㸨搭㸬爨䠫瀗攬傤㘩䨓攨戔䔦㰬䴨īܓ⤬㐕瘯殕㤕夯愫䈪㠭䷖䝐太㚓⸧䨬绔⨨烄ᴭ堗䲧戩昬ርĕ㤭侕ㄪᘭာ㌖ᨪ焨Ḯ礪∖ሤḖ咥昕䒓ࠓ…傢ᨣ䨤ㅖ簪Į䠪碢瑕㔨怤㤦㩖垒☕䶐⟓紪┪䠨㈓䰪ᰮ䀣䨦怑യᐖ栯᧒挕ᔯ瀨縭吐䔩䔬㤠次䠕㒖耕ᅔ瀨䀓पᔩ匮⴪ح⴨椩㐖㞕┢එਬᤩ䘫梣ᴮ㐨䣣瀪㊠ሳ甬ఓ䬕砪ٓ猫氭ጤଫ夭⸨㤯⸪㤨䄑㤪ఫ㤫ိᘫ丒礬夕焫絒⺷ᢒ娪ῒ繒欪ᑓጩ䢣㲥Ⰴ⒡☒䨬नᐓḯ㘮㷒‖搓氭甬攨搐㑑৔挫㸭ഭप⨖䴬粐㈬ȩ⌮尕䴬ሖ㷗〈㘮嬩ᨧ〉第救⤬䏑䨗䤫搑縩ᠨ㌯ᐫ⴩㤐嚓ନ岐̮଒ಗ䈮㠭⣣✨ନ☯៖㤧礤᪕☩甒‮ᜨ焗ᐄ崩Д㤭樮㤯樭崮攖⬬焬礯఩焬䰨沦䪕̨䣦य⯇䠰㈐ఓ…ࠣ矕椬䴭堡ܬᜨ痔☓ᬪ⠐ᦧᰨ吓伫䴬㸫〭爒ᜨ䴭⼨朑⼫耑瀑爖漪気瀒唪㔩༭唫㘫ī笮娮㔯刣Ⱟ㘫稢ࠪ弯嘨Ԩ忓弮弭⨔ච或㲕用㸔冥娩民䌩堪挪帪⴪ₗ䗗娤ส瘮爪‥爩ᾗ⸗ᇗᜬ朮檖札洯ᒣ䂮䀬Ȫ媖優ْ䔓濓戬権圭䬫圯䬨㜬⬮紖㜬刭㜯ᘯ⬨眭礪氒ጮ垑ဣ焧ᰩԫ‣ԫ划儦爦〫漭猪ᨧ䯔撗睑伫ᯐ嘦映䜭⨓炪㔯易娤ᘔ笩ḭ燔ഩभ⸒㌬堭洗₪洮徕ษ朮ᄯ₯緑䪴太఑଩東縷採⬐㠓⬒㠔㸖欓㠕欐砓䔕怮Эပ匑䤓䖗ᬒန䞗化権崩綒倖㢩倗ㄯ崩ီ丗㤮㴯Ⴎ焫㴨氕ⴑ␮ᘑႠ䨦斔☑㲧縤オᮥ焦䒩䌯洨ᐑ座娣礢樥瞗ࢭ妔☧ᰭ䄵㖠耑㰨樐伭䌡ᒬጯ㬬䤨䤩䢦䤩怒帮䀓匯ⴑ⴪✨⢬唒堮梯椨ᄫ଒ᄩ僗㒯檕瀮䤡梮ମ᪓得璪Ბ帖᢫帓㮐㸐算᢬攩ग欖昫悭喕ޕ倐⬬笕港䰑㴩䘔催嘯䘓䢮猔嘒ᨗ⴫ᾕಯ洗㌪璪᤯ᒥⰃ瀭䦒氐用悭碗岪䏖㮔䲫焗㮒欔ᶐ墩ᶕ箖墯夯怨圑ⲩ碫ⲯㄨ沨笖䘔̑沩礮珗ª㒮ᚖ✪椨ṓ嘕㈰᠐岬猯ᒢ⊭岫剑瀢ବ堖ನ烀渥尒㮕帕㮓㲮䲨粭㠓䲭㸕粮䬯粬䘔ʯ琮ʩ渨ҫ渪沨䊮ⴓ焯匨䌔吂䌐堭㒭䂮抨璮洫⢪₫ᮠયᄫ䨦〬眣䔫ḕ‪岯༔䪩Ạ⼒᢯㦕㲨欓᢬粬努墮圫⸮ⲯ砕ⲪႯⲮ㊬沪ҭ㴬䊯㴭吓咬ᔯ⺡帨縮䄯沫ℬᲨ愮Ხ椨䪩䄦䪭䈭⢨猫ฯ渐ศ⪫䔨ⷒڢ氭ᜩ濔گ嘖⪬㠒䲮㠒㸖ऒ劮檩䬭檨ᨫ崬㊮ᘭʬ఩᪮沯㊪ᦲ紪怐成㼫ŖԮ㷗刭ἧ㼮䤡ᯐ✪犩爯䊯愐ਭگ㐑ส窯⢨奕嚫᠐ኩ抩砫抨幒弨મ㲮ኯ⬑ᔢ䚭䲩䚪檭悩檫⾗劬渮⚬㴫漖᪯ʪ倪ḩⴕ㚬☒縧炬傢氭☖疤ᬯ㨠⤪㸢䨠༮ဥ溫刕Ἡ橦眩䢡Ḡ┧䀔✬嚩㒪䜗㏂皬ኩ⢪⌗ᦑ⌓䷔⺨碑嬬眠㲭ᝲ怣焠纩皨䲩ካ⪩䲨檪ຩ粫䚭动⚬㜯ᜑ⬬䆮圕Ⴈ礭亨␪傮䊪䀒⨗㺬䴩㼓ࢨࠐ䢩ᰩ弮䢨瘬⴯Ἡࢯ಑⺭䄤⒧䯖䢬並ࢭᒮ撯ʤ瘪憮瀧ʢ冩妔ⶁắ$簐挨怖␬Ȭ簔弢熫Ĭ簗憩吒䨦㲐⤭稦ব䄮尓䨣ଫ媮͒䦯㤥䀢匭⨗溮搖抭㪬Ⱛ暪抭少ㆩ⦪榫Ẩ⤪䷐ᐗ嬨㈖㰒瀨┨䣡尮㨦搗䯗爒碦ᨠ璑䴬䴫爕甫᦯៖妭甩溪妮㈖㦪Ẫ㦪⺷⸦伫ܭ㪠䂬•䂪嘒䈨嚖纭嬨㺭଒㺪᠗Ƅ䖨纯姓㦬纫ᗖ▫纩⪨Ư皯⪨助ƭऑ墨ሯ墫檪ʨ᪩ʪ᪫ʩ【暭␔剑咩䌮ന株咮呖株⊨成氩憬犯䢬㪬椮嚨Ṓ㦬બ窭⊮窯ƅ疨ⷖ瀠℮ڮ緕ඬ᢭羗堐斫皯焑㠑㪥斨ⲯ斪崬ᖬ⚫㬑㜭ᖫ䆬Ҩ↫ᨪ䊫㨮⺫搐⤯ᔪ妭⤭帮稑簓Ⰱ㖨溨搗禨㘫憫冩㰐Ἢ䜨䌪Ἡ㶭暨禭㈔綫ࠐՖ℩䊬庬䂪嚯猓咧㈐ℨ窬㺯ᮓ梥ά披ĩ严稠犒⅗ඩ杵Ⰶ氀⎪ኯ纫䶯㲨ⶨ֔墭Ʃຯ䚫ສᖨ㊩ᖪ㊮涩㊯⚫㊪喫沯焫劔ࢯᆫ搕ࢪ憯ਔ溩㦪䴮䢩搭Ậ怠怡ᠦᆕ䐧紮֪֭Ჩ✭洓䎫⎮䖬₩儭஬䠃㔓䎯㊧嘪⎩᪕䮨刧嘯ಭ䶭ᢪƩ斯㠓掬ⲭຩᬗⶪ䆬涭Ꭺ㴯Ꭽ涯㜭沭澐☒㎬䢪㘯嶮Ԩ帡⺭℩瘮庪启㏁⎯稦⮫疨䎮㺮ᄪ⮯眠௄矓㚨⨪朐ߒ⋧ک᢬䚮斬ⶪ殫斫粩Ыⶩ䆯➖䆮Ⴊ㜮ᮩ亨喬厭刭楒怡‥ম並䚒搒ᐖኡકম劤⦩ッᆪ冬⒩⺭㎮ᰬ溭ᒠ㶬䴬㮯⤬疮㌯ᇐެ箩䖬䎯ᒧ㞯緖唬渤ಭ披宐燓瞨ಯ⎫⮨䞨殪䞭掩䞩劫䞨ʪᎨ亩Ꭹ⚫ᖫ⚭ᮩҭ痓筑∔澮尒没∕澮笭ㆯ垨䴯綨嚬ή㮩䂬㯑ྫ಩⊭䖮璬‧䀠㔯瞪㚖ᦥ䶐ྯ㚪ྪ淐ゥ㾫ྨ䚭ከຮƮ䞮ⶭ䞫墯侯殯Ȑ礪涭➯ᖬ倬↯ᮨ籖澮͐⁯ⱗ澮͑⁩D㰮ᆯ刭䄤憩漮ᾨ庭ᾩ֪Ϋ⋑㾮⎐瞨䮮緒羭ၨ௅✖㖩䪫☫梡偪氭⮭羬Ưኪ侮粩侨ㄯƬᎫl➬ᮮ⾫Ꭻ➩䁫涯㴮䢫◓熨Ꭶᢕ炧䠩簕آ㇐戒㲦瀗媪㮩㞬⢮吪㲥偨⿐₩洫砨桫㘗箭䊖㤤搠㨦嗐⮬祗┤稢ᡩᡮ悬焑䶩な斬侩推灪m侩k动⾯ด亯碬࡮䁯专ᮯ涮ଦ塩怕ἥ枬☧氁吒ឭ⒗ᐕឨ㎬恮垓଩⎭淗恨疮㐓⡯㏀塪‮ᡨƗά瞮箮瞬ᡪ䀢摭紧箩堢ࠓᡩ⿕ᑩ羯ޫ羬䞪㡯䲬砖k憕是ຬ硪⾪享ⲫ⾫᪭Ҩ䡩㶮㨡⺮昦恬ሔ㶨ᾨ⡫炧ᰖ⡮㞭⑫犨ṗ༫ၩ桪ٕ䱫ಔ炓偩甔㢖の呭の掩欖㡨㑭㡪㑬ሩ㑨䐪➬᪩硭⾯➫亨欬ଲᨠ䡪ơ宭恪౬䴫ච䊧ᰮ炮䤣ᠡ媩⑪栖䱯㏃Ⱪ循瞬‧炓ᴓ爧㴧ᑯඖɪ呭⪨㡫に呭䚯掮火殨➩ؐ䁪ᮮ亭硫⬬暬ଷ歔ʠ榯⺢冪㞬㌭⡮籭ԁ妓䱮મ崗ɪ宒᠄津ɯƂ䒭ᔨ䉬斯䶮䚬m汪火侯㡭灪≬Ҭ䁭≫ᱮ࡯硯᪫⁯ࠧ帯ђ੭稡੬籭犩庭ԃ副䝓籫摬‥䩫᠑-Ჩ▨烇᠕⩯▯塪㉬ຩ㉮劫㉫㡨䆮➨᮫Ⴉ牨瑯ᱭ䁨Ѩ䡮䢪⡭憫恫嘩恨䱨ቪ䱮䩫咠橩岭ቨ㚩ય㩭ྫྷ嗐删披⩬皯穪㲯ⱬ䉩橨n侩㡨ᩯ汯䞮ᩯn物≯ᩯ牯⾨娬宪瀒嬭扨㞮〈扮ẩᾬ䩬吨徭庮٬椤穨ඬ㚬†庠٨ு䰄ٯƁ噩燖䔥⥐৖ޡᠠ䂤⍓ᷔ㝐娪壣ₑ㐅!噯♐㔡㊇噓བྷ㨦⟤字ᾯ爩套噫䖭⣡噯箭ɒ㩕噭⣡⟖煑ߐ䨡…⼠䤤㙫&㙨劥㙮དྷ畐缭䔡ء敖穑⹪ሠ癩絕࣐ⵐ䐀乯֩煗Ṩ⩯ṫᴒڔ䏑剭⣤严㹮懒ṩ䀡Ṭ穖穔繪ঐ㏗⹮⼢Ĥ幬眖䂬乨Ԃ繨⩬Ũ䀣Ꮧ凔℧庯㹫梢Ⅼ圯䲡Ū‧̧Ūၮ⅗㔧庩乭Ⅻય凕!Ɐ懵ᅫ䲒絔癬剕㿗瘥⪔䇕碡煐八徭 ு䢣ᅪٗㅭ⮯䔥㊥撥䔤Жእᨣዕࠡ懒ѐ娫㝔㒪睕࢑䢠๪し寴柲ㇶ憶ⷰ⁓ဤᗧ喧罒旕ళầ䒖籑㈑痷婴❲嚮㪒ᕒ煫復䢣ㅯㅩⅯᒦࣇ▩煬ʦ性煮ᢒ७坑५㲡並傧䐢媑嚧㙪絓扵澐䥭㿒䥩癮枦ࣅ䥫右灔ࡐӣ⥫徠楫槒楬殡楯噢⎲⚄⋖穖ᥫ慩奬ᅮ奯᥯凐!ᅎ☈䐅⛹⚗Ϲ✙堩⠇塱ᥑ㯙◠ʙ⓭Ξʝᨤᨙ⓸硩⒳碎ᮣᣆ᧚Ѕ▥▵䦟ɒ楡䊗寰䎆Ơ㪋䨚ఀ䍱挅☼ኬ৏᤟᭜䨴ᡸ㭅⒗䋅★ᯅ┑ᤵ▅♀Ѕ␫倠(ે䩠盇૆磄᳄怣䫇᳆ᒹ峄〠㳅㳇櫅⚺⽆纻糅㠥੢∢圻嫇偘䀠盅ĸ捸⡹╇ᛇ絙઻盇囄盇ㄸ焹ⳇ̹स䏹䖧ᾡⰩ䊢䑹䀣㤡Л梻䕚Ệ䂹㗘䉣夠⃅䋤ⰺበ搣⋙烇̺皺ۦ咁燅ǇǄㄥ瑦䯊䇇ヸ⇇Ⅲ⫆⤺懇懄ệ眡籠凇㺻凅ק䩡㇄燄碸⧄ᕄ⧅罘䷸䇅倠䷹᫺⤹岡ŘƸⓅ岢㑩䘣ᚸ⒃Т㸛刘滸㧸姆䑚ׅἂ䗇夻㋂㤸䗠㔸ⴃᘑ㔸幀崢䌡ᦺྺఱṂ䗇旻禹ഹཡ櫠䐫搠灹犈∠砺㲣幐産ኡ䀲ണ嘒䴠␢ᢸ␠θ扺䎺戠椠䡸恸⫡চ悢৚ᓊ᷄画皁唻⨂㾢㗫ᾠ哄墠㷇帨䴣㷄಺緅剦潠υυ⁸䏆Ⴀ䠠嶥⚉թ⏆瓁㻄ୄ䳻旺᫸沺嗄ᕆ嗆㎻⪹ⲥ䧆㲸㎹᪺抙⊘̣ᐥ㼹㭣Რᄻሡᵚ㚹䰣ຣ⇄灙猣߅Ѻ⤺ܠ⍠㋻ ⢢⨠廆筄䀢寇Ἲ㻅ᛇ淸㯇⯆᧳ោᕇះᾚ⊨㣄珉㨨磺⤹䥣ḩ梻ệ嗳◅ễ˄烅潄ⰸ倣໻୥烅࿇囇㘫棻堠Р䇄㿇ヸ俄ⱡ俅ễ场⿅砣俅㮹⭤ῆ偡઻㿄ᕇ㿇ᾘ牀䇅㇣ग़Ⱥ㐡剠効೪毸圸柇怡Ṡ☢ມ岣ᇆ䑘ႄ⛱⯻⾡ᱣṣ䠋ᠺ⠉堋ᓅк㠈穃⛅ࠩ㇠昒ᘑ嬢加␡ゅ氠㸪ૣ䯅礦ὒ㞡સႄᕄႇ杄̠⤢盆ဢ㌙峚ႆ䤻ႆ傆毉⿆ຣ棇䛹•ᱠ沺⒅䒅὆咹⒄ױㅄ夘䇆璄汆帹ႄ傆䑻嗆⨢宻癡⿄ࢇˇ≠ಅ嗆猡嘻恺㗇唺ళ儁病ὡ櫢ෆ传ྸቪࠁ䷄ᲄ⷇☑ⷄ⼂淇磢⏅᷄碊巆࿀叅ឣ叆↦潡緇㏅䶺χφ戢䏆௄⏄ည䯇␸勑㗆 ᧪Ꮔᴰ抅㷄緆ኄ␠珆劇劇䏄壚ᙋ㊄⎹⭥㞢咆᧱沄ᕅ沄ײ狇Һ䧄㭧䃐㪇咀䏸睙泆牣Ӈ䊡䰦缠↺㫇㊣㫇椋擅※䔫槨空Ⓝ哄欠␢㓇ᘓ㓄乘㝙዆㈳ኢⲹ猫ᬠ榀傸沢囇燇䭆窅᭘㪆㪅ᯇ㪆咀⺅窆翘ڄ䫅ڄ峄䚇䬙䚄㫆䀡亅⚆㳉ྪ㺉⃡⡨ᚆ᫡ᚄ̠嚅担嚄ዄ㚇⍙㚅䛐皆㚹睇Ꮓ筠ス烅囅濦溅᭙㛆⺆瑧⺅瑣内溆折Ẇ໇ܠ䟆䚆䑚㺇ጓㆻ㺇恪纅淨竈ƅ෡Ɔ潢嚅ལ嚆՚瓆᫻婰憇撺㜣皅嬂ຆᶠ治绅濤熅円Ჸ漹㪄㿤⼻冄Ⓓ熅䫚څ⾡আ庄䦆⚅䦄⢄暇ซ纅⹺ᚄ拇ᚆᦇ羂ዄ縻㚅仚憅㦇憆油ᨱ烄ֆ⹦ဢ▅ᨳ棸 ൺ僖卺再㏤㐍㌽㎽㈰ᶱ絴䵛浶浨´㍨消ᴣŽ㊽㉮㉥⊣㎽㈥樊ììđⱶ⇌䉘⥃㏃㋐↨ᴰŕ⁋ᰳ㌸᷶右㉃㎁ಱᖃ㎻吃㊓㉠ò䶰ę㏹梁౓㌏揫㏓㎲ę䌘䃀ț厓㉰⇥㏠墁ಋ㏼䄋㈻㊫㎳㎠ū㍢㥻㎋㎼䅛㈣ೱ⌰ț㏻㌧㊻ᵻ㊣᱐;㎎ഓ㋑㏪⃇㊤岇㊩ƫ㊛㋳㍲ƲǇ㊧㉂㥓㍗㏗㍇㍗㉝憇㉟⸇㎻㍴ㅻ㎯㍷㏛㎛㌊⅏㎦傗㍮ോ㊯㈿㌯㎲ĸ㷬᱇㌻㌃㉏൏㉜㵟㐋㏏㐂㎕Ə㍍℟㎭ರ̿㋌汧㏠珥䉇㉃㏍ಃ㊻㉮䎟㌰犳㎠牳㏘䃳㋰爿ⵓ㌰爥椅ǒûĺ⁐¤⁤⇟㐓㉏ന玨玤è犠玐⁫㉋᷈爭憈玤⁋㍍㎸牨猈爨犬º∏᧽̀Ĉ版爷㌰ąƘ琀Ș犹̤狸珰爸珷㏨泤猘牫泄犤玐猏挴牄玴狟ෘ琈汔珄珨猇㎰玣揠夔獴狷㍠犇Ⅼ犄狴牘珤琔犻ᰣ劰犟㏠夼玄獽Ĵ䰯ർ犌牧㌼爥椲¼獈牼琈珼狆䵜珸犜犻ᵲ㈢牤狂狼玦㉋ᶂ珜爩匔⃂爥樂ǂ珯㉲玢琂珨淲犼ᶲ珪⇲爥樂䈙卯㊬獟㵴な珒獐獏K᳊琒珫ዊ獊上猬玼猺ਊ狛㉐獳㏨沄Z玧㈪狴ズ狺㳰R牰爿㱦猂狡䄅HƮ⃊p㌈ùÊǹòℸò⇡䀯ೂ㷢爦獖爥椂Ȕᶂ5Ĭᶤ獒珪№猲.犮獚爸犄Å㊬©º© d䒠᛭嚠禒‡夠䒠⊠䒡ᤠ䒠 剤䃪๤䂩奀&d䂿盶䁆d䃄䁤䀠ª≠✀ဠ䯙罙歠㪠≠ 㕂‷卂ₜᬰpᮋ†M㼬㭚᧼䗼囼禄楜懼厇㑗㽯ㇼ壼檬൜繘ㆌ檿ᤪᆀୈᅀ⍻ე傟➈ሀᅀȈ䠠͛⎨⳧㜳⨀㍰ᅀ㘬夰㟓∨㹛⬌廓ᅀۣൣ㨿୨㭚⍜祜䣈櫜搗㒰╀♧─Ⰰ歼恼栗ᛜ仜氀嗼嵨ῼ一ᅀ㱠ᰠড়䶨ა⩠〬痀ඨൣῼ䗐䠠௜推⩠╤痀ຠ⪳ᅀঠᩔ⹠ὀ㤼䠠⏼䒀ㅜ桮㽀ᇜ䆸ড়罼禄撜啀㇜妟㬀㛜䥟㻜䢼粜䪜援槜旈㧜垰⎀◜痜涠㺜揜琠᳠䠠㷜煈⎨Ꮬ翼弐⍻㯜䵣⟜硨㡻ቜ檳܀ば῜兣⥐硜傜开វ痀⢜窳វ狜䒜犜䄛⍻Ⲝ矄検圬㶻㢬稴庹ๅᑻ≗Ⴇᒛ㧈儻Ḕ片⶧⊻᫜總㩏ҬⱰ唏ࡔ缜璬耋O㢘㡐癔楠睤亇⍋㊌᧛␟㍲㣬滐ᝣ㟀⛀߀㴨ᘐව㜰ቴ彌紿ᯀⰜ璳㏸⠜昀㠜痀⹠ˀঠ㙜怜傷\"䠜檔栰⏐⹠ୠ㒌吢尜怢尢忻ᬔ甛旈ሜ䍼䣈刜乇ॿ∜䥿┴喕㪘娜氘䘜䊻ᘜ䴠ผ偼Ḝ泧㬤␜䷀㐜䨢䰢俨⛈ࠢ䷀〜榨㐢簜䜢堜俣Ȣ砢搢漢樢氢䱓Ώ⠢刢䰜弢娢撢礄慄翌䩇ᵨୣ⎨Ԝ總᪢攌䢢碬堢䐢爜䇐㼇Ԣ狗᥈ᗄ瘜壑㴢窘௰ᨴ㌢刜嬢缢瘸₢簢䵨༢埈㢢䂢瀢傢栢亢綢粢梨䈢䲢澢䒢羢昢䶧ᩋẢ癜帢總Ѣ攌䲢䈔榕∢禠Ƣ窰㤢䤤䲓⦢欜洢䖢堼̢伀ජ篬䬢屰偢䞢珿㎢眢旰ㅢ探枢奢䱢敢䬰㨢凬扢爢墢笢夠͢伬搴塢媌屢剼禄卢畜瓘㱢枳⃘༻᧻ªᆢ婢唢妢噢䲛⁔ୢ䎢絢䊢提⻈ߴ籋ᝳ଄縛㄀䀐㑃ⱃ╴嬀֡≓ᮃރỈ⿨㵣᪰᙮ठᑈ⯻ᯀ⿀ᘐᩔ桠᭰ᑨ䈳ठఀㅰ⚠Ѡ⌠ᴠ㔐ࡃ㗘⮟∀⟈൦᳚◢田⯀⠠ⷢ岧㍰⤳ᭀ廢犿㰠グᯢ䟢埢提⫣◈㿢䝢䙔䜜婋࣢潢竜瓘Ú⻈ტ䜪ł椢考⋚Ӣ攤穢昜孷ผ猢冤㳢徢昤狢䆈⫢䆴姴䌄掃ⲧҐൢ■㦌廢砨ဃᓳᇢ炓㉰ᡈ᧢忾あ滻෢巢桠Ϣ殰ⱂ䯢媠嘴扂矢援ῢ俨恂䗢漴擂塂䐛ᠴ呂䟳ᓳᏢ幨˂䉂柢䫂䩂䴈ᩂ桢䴧ઢ禯㸜䚢傃ᡸ㴻⣂䕀╣⅂䘃ூ熧ۣ࢛ᣢ奂戧ㆢ敂產畂䌔宪㵂灢捂撈㻐ୂ昪㄄渧㤓ᝂ掔⽂烳㽂䈄硰Ⴢ䬰⍣㐰ᩈᣂ偂囂痢仂佀䳂揢糂籂勂姂牂焤᫂䁂耖⺂嗢桂畣⻂摂搀䱂珢概塐㋂䖂濢橂䅸ၘ瘢䴈⟂寂乂總Ă䍣ᎇ൦㯂砶㤂䥂粃⩢䕂哢晢䁞ࢂ厮ᢂ俨㭢撂䬔嫢硰ۢ帧ᘐ㛢佂滢犂䇢整窂眀ࣂ皂毂椂涂䡂矀㡂搨冂峂殂毢如剂俢劈ᖂ提ۂ䋨ӂ纂䎂䑂文㎂烳ং吂箂禂氂罈㰂痂時檐耖ᑢ棐媮㴻ⱸᰘ傘䕼庨∲牢敋ⴂ稜䙢䴢挂䒬ࠐ夜䒈⚠⊬澂淂烂㹘ς澧㲸ౘ曔Ô䳌࿂唴嘄樜擢瘲炂波勔ᘂ盂瀂䇐༠㦧⭒ׂ玓㖂恐拣ࡰ⛂嶂丂瓂泂耂瑂睈ࠂ氄䀌䧃㣂庂綂渂箂愨ⲿᰈ㩌㼲眀₲琄ܲ倂䪲倰༲䚲寔ᚲ婂嚂叵෰Ẳ犲漂締⣠⼲廢䎨ቴ暲斂瞂亲䧞⊲墲哂焀⡨᪲網䦲䮲旂竂婈ਈ⌻㝰⢲瘂垲搨澲熲䏼⦲偲岸䜀ᶌ䞲䑲䆂爨㑲圀㹁ং凬屲悲層ᖲ碲狨㩲弲䁲䂲沲徛᪋㹲摲戠Ẍ冲檂枂専殲奲䍢埬疪㔼䀓✠㨢朠Ҡἐǀ⾬Ոठ⨓र⟈๲穂孔䏛㭚ᭌԲ榕㱆ⶸ岲䐼糇ⴲ䦈㲲瘠棢䌲呐㥂嘲啂檄䵂䅢笲硲朲䪲䒰⵲煲垂恲悲峴晰╲橲䡸縂咲䇂乢㦲䠌䊲嗲圲檲嶲䱲署ࣲ禲溲绲纲嘐↲窲嵲堲禀㰂禲坡௲䪲啠ⶲ燲䎲畢䡼柲䥲皲奲娔䑒嘐ྲ篲偒櫂捲禲䡲俣⩒佀兲玲槲楲禲䄌䢲堂劲䅲婲䙒夠♲殂癲扒妲槫㹒溬⅒羲煒剒禲檫୒畲坐౒筒䍲姲卲䊢䭲䣲᭲独䝲撢坲佲燐㽲儡ᝓჲ絲砲捲搲绗ᾂ䲨㱈㋲綠哲枳⛒糲䞠泲劋㢬䧋᰸⫲刬挲䛲攢䬲盲匂玸ິདྷ凲恒䧲惒䥒濨ײ祒张㠂疲憂撲栃㒲䉋⏲囒䟒䡒枲痲篢孒汲捒籲俲䕒梒毲䁒徲撒䝒卒啵▲濲矒䒐㑒叒汒楢籒歆៲拸㮲佒穒罒劒䯒杒濨⹒塲沒䩲毲僨⦒䉒犒籲奒牲䇲嘐ὒ皒抁ᇂ层䍒厒湲䒔ϒ孰Β纒咒悲睒窒啒潒䒒排禒䪒杩࣒狌䁫℄徬䓒熱ㄸ瓒眨泒最ò䋒挊ࣲ櫒竇Ӳ筋⧒儂尲凒怇ܙ㲠拲䰔紲秒竲翂猲囲窷໲毴廲䶒宒䨜焒勒䡒癒寒炲殒忲俒孰ῒ緲嘪ₒ绒䀪䚒寲堒灒恻⯒䧒畔䔒啲䊒䟲䤒徒奲硒刪痲呒䨪檂䱳᱒珒狒僒矲冒嘪毲䦒皒䃒優簪灲砨Ṓ太䪲綒攪妒甪䖒塈ஒ佒䞒網垒噲砒尪嬪䡫㧢簒怪歒䵒兒洒籲礒炪吪䵲猪䴒欪崒傠䌒喹㥌歲戔㭲嬒嘠ܒ潲嘠᳒惲弒椒棲又戒桮⪒旧⨒瀷☒䃞㏂瑄㮲䔂源涪玜渒䲬䗒䐒崂痒琒淒粤㷒䌪䐛㔒娪䒪秲耒佒緢瀪绂䴬㠪尼炒埒攒碒墪唪倒焪䩣␪攒渪愪扪䴪䖲洰⾪团嚒抒坳㞸Ꮂ䉪缪抪䩒乪嘴婔羪弪桒斒崪疒柒敒啲匪繪䁪䊪玒礌瑪捪痲圪䚲伪絒番瀒䝫ℒ啪氪䵪塈ᒪ䍪岒䪲沪䭪䃪剪攩㊪洓ጒ䡐㪪欒杲䠠㝲朒彲眒糒办⋒棪䫒䤲朜羂措疇⼌帘家㮲䘒峀ᖒ嫻ᣌ絜庨ᡈⷪ稲石㸒扗紂串䰒挔尒擪涒懲䣪噒糪婈㯒䩪卪淲䠪䑪汤႒塊墒婪碪孪亲慌དྷ籊煪壪喪癪璪攒个羪縪溒穪䥪璒椪噊啲䔪泪䇪灊䷪嵪綂忪䠒呲籪䬪䙪䂪䉲䷐杪哪箒慒彪燂箧Պ晪干祪乮⁊䆒磪䕲䃊䳪横峪晪獲挒律㌒槔嫪哒䛪䳒盪箰⻪䒠㻪偊楲䈒簽㐲啊桲礜秪旌只畊夂婈ஒ綪揪姊䝪䯪构旒䦢吒籿㟪玴ྪ䥊痲插祊曊獊桊䡪䑊硪投⑪䀼汊礪橊捊慊削焌੊僊憪塒摱དྷ乊䍊䅪掲幒婊惪槪傊䪲奊䓊潊獊珪䡪咊稪楒痊未杊嵒睊澒恪奲罊毊毲杛ప柊抪䓪䢒翪玃ཪ晒烊紒梨棒䚢㣒灌擒弨皪園櫊纪仸㼒凪憷ᗊ扲盒懊䤌笪痊痪層׊票ݫ᧒䮪寪䱻ߪ䞪揊垪汈ொ浊䢪䩢䊊歪半抪矊
... [44948 more characters cut, run the example to see the whole response]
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
{"type":"response-file-analysis","format":"json","id":"1","results":{"parse":{"files":[{"parsed":"[1,1,1,6,7,0,\"expr\",false,\"x <- 1\"],[1,1,1,1,1,3,\"SYMBOL\",true,\"x\"],[1,1,1,1,3,7,\"expr\",false,\"x\"],[1,3,1,4,2,7,\"LEFT_ASSIGN\",true,\"<-\"],[1,6,1,6,4,5,\"NUM_CONST\",true,\"1\"],[1,6,1,6,5,7,\"expr\",false,\"1\"],[2,1,2,5,16,0,\"expr\",false,\"x + 1\"],[2,1,2,1,10,12,\"SYMBOL\",true,\"x\"],[2,1,2,1,12,16,\"expr\",false,\"x\"],[2,3,2,3,11,16,\"'+'\",true,\"+\"],[2,5,2,5,13,14,\"NUM_CONST\",true,\"1\"],[2,5,2,5,14,16,\"expr\",false,\"1\"]","filePath":"/tmp/tmp-5381-BKAGfQFZ1diU-.R"}],".meta":{}},"normalize":{"ast":{"type":"RProject","files":[{"root":{"type":"RExpressionList","children":[{"type":"RBinaryOp","location":[1,3,1,4],"lhs":{"type":"RSymbol","location":[1,1,1,1],"content":"x","lexeme":"x","info":{"fullRange":[1,1,1,1],"adToks":[],"id":0,"parent":2,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-5381-BKAGfQFZ1diU-.R"}},"rhs":{"location":[1,6,1,6],"lexeme":"1","info":{"fullRange":[1,6,1,6],"adToks":[],"id":1,"parent":2,"role":"bin-r","index":1,"nest":0,"file":"/tmp/tmp-5381-BKAGfQFZ1diU-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,1,1,6],"adToks":[],"id":2,"parent":6,"nest":0,"file":"/tmp/tmp-5381-BKAGfQFZ1diU-.R","index":0,"role":"el-c"}},{"type":"RBinaryOp","location":[2,3,2,3],"lhs":{"type":"RSymbol","location":[2,1,2,1],"content":"x","lexeme":"x","info":{"fullRange":[2,1,2,1],"adToks":[],"id":3,"parent":5,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-5381-BKAGfQFZ1diU-.R"}},"rhs":{"location":[2,5,2,5],"lexeme":"1","info":{"fullRange":[2,5,2,5],"adToks":[],"id":4,"parent":5,"role":"bin-r","index":1,"nest":0,"file":"/tmp/tmp-5381-BKAGfQFZ1diU-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"operator":"+","lexeme":"+","info":{"fullRange":[2,1,2,5],"adToks":[],"id":5,"parent":6,"nest":0,"file":"/tmp/tmp-5381-BKAGfQFZ1diU-.R","index":1,"role":"el-c"}}],"info":{"adToks":[],"id":6,"nest":0,"file":"/tmp/tmp-5381-BKAGfQFZ1diU-.R","role":"root","index":0}},"filePath":"/tmp/tmp-5381-BKAGfQFZ1diU-.R"}],"info":{"id":7}},".meta":{}},"dataflow":{"unknownReferences":[],"in":[{"nodeId":2,"name":"<-","type":2},{"nodeId":5,"name":"+","type":2}],"out":[{"nodeId":0,"name":"x","type":4,"definedAt":2,"value":[1]}],"environment":{"level":0,"current":{"id":1206,"parent":"<BuiltInEnvironment>","memory":[["x",[{"nodeId":0,"name":"x","type":4,"definedAt":2,"value":[1]}]],["#sink:output",[{"nodeId":5,"name":"#sink:output","type":4,"definedAt":5,"cds":[]}]]],"globalEnv":true}},"graph":{"rootVertices":[1,0,2,3,4,5],"vertexInformation":[[1,{"tag":"value","id":1}],[0,{"tag":"vdef","id":0,"source":[1]}],[2,{"tag":"fcall","id":2,"name":"<-","onlyBuiltin":true,"args":[{"nodeId":0,"type":32},{"nodeId":1,"type":32}],"origin":["builtin:assign"]}],[3,{"tag":"use","id":3}],[4,{"tag":"value","id":4}],[5,{"tag":"fcall","id":5,"name":"+","onlyBuiltin":true,"args":[{"nodeId":3,"type":32},{"nodeId":4,"type":32}],"origin":["builtin:d"]}]],"edgeInformation":[[2,[[1,{"types":65}],[0,{"types":72}],["built-in:<-",{"types":5}],[3,{"types":4096}]]],[1,[[0,{"types":4096}]]],[0,[[2,{"types":4098}],[1,{"types":2}]]],[5,[[3,{"types":65}],[4,{"types":65}],["built-in:+",{"types":5}]]],[3,[[0,{"types":1}],[4,{"types":4096}]]],[4,[[5,{"types":4096}]]]],"_unknownSideEffects":[],"_ambientAccess":[[5,{"reads":["#options","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}]]},"entryPoint":2,"cfgEntry":1,"exitPoints":[{"type":0,"nodeId":5}],"hooks":[],".meta":{}}}}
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
{"type":"response-slice","id":"2","results":{"slice":{"timesHitThreshold":0,"result":[3,0,2,1],"slicedFor":[3,3],"freeNames":[],".meta":{}},"reconstruct":{"code":"x <- 1\nx","files":[{"path":"/tmp/tmp-5381-BKAGfQFZ1diU-.R","code":"x <- 1\nx"}],"linesWithAutoSelected":0,".meta":{}}}}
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
{"type":"response-file-analysis","format":"json","id":"1","results":{"parse":{"files":[{"parsed":"[1,1,1,15,10,0,\"expr\",false,\"library(ggplot)\"],[1,1,1,7,1,3,\"SYMBOL_FUNCTION_CALL\",true,\"library\"],[1,1,1,7,3,10,\"expr\",false,\"library\"],[1,8,1,8,2,10,\"'('\",true,\"(\"],[1,9,1,14,4,6,\"SYMBOL\",true,\"ggplot\"],[1,9,1,14,6,10,\"expr\",false,\"ggplot\"],[1,15,1,15,5,10,\"')'\",true,\")\"],[2,1,2,14,23,0,\"expr\",false,\"library(dplyr)\"],[2,1,2,7,14,16,\"SYMBOL_FUNCTION_CALL\",true,\"library\"],[2,1,2,7,16,23,\"expr\",false,\"library\"],[2,8,2,8,15,23,\"'('\",true,\"(\"],[2,9,2,13,17,19,\"SYMBOL\",true,\"dplyr\"],[2,9,2,13,19,23,\"expr\",false,\"dplyr\"],[2,14,2,14,18,23,\"')'\",true,\")\"],[3,1,3,14,36,0,\"expr\",false,\"library(readr)\"],[3,1,3,7,27,29,\"SYMBOL_FUNCTION_CALL\",true,\"library\"],[3,1,3,7,29,36,\"expr\",false,\"library\"],[3,8,3,8,28,36,\"'('\",true,\"(\"],[3,9,3,13,30,32,\"SYMBOL\",true,\"readr\"],[3,9,3,13,32,36,\"expr\",false,\"readr\"],[3,14,3,14,31,36,\"')'\",true,\")\"],[5,1,5,25,42,-59,\"COMMENT\",true,\"# read data with read_csv\"],[6,1,6,28,59,0,\"expr\",false,\"data <- read_csv('data.csv')\"],[6,1,6,4,45,47,\"SYMBOL\",true,\"data\"],[6,1,6,4,47,59,\"expr\",false,\"data\"],[6,6,6,7,46,59,\"LEFT_ASSIGN\",true,\"<-\"],[6,9,6,28,57,59,\"expr\",false,\"read_csv('data.csv')\"],[6,9,6,16,48,50,\"SYMBOL_FUNCTION_CALL\",true,\"read_csv\"],[6,9,6,16,50,57,\"expr\",false,\"read_csv\"],[6,17,6,17,49,57,\"'('\",true,\"(\"],[6,18,6,27,51,53,\"STR_CONST\",true,\"'data.csv'\"],[6,18,6,27,53,57,\"expr\",false,\"'data.csv'\"],[6,28,6,28,52,57,\"')'\",true,\")\"],[7,1,7,30,76,0,\"expr\",false,\"data2 <- read_csv('data2.csv')\"],[7,1,7,5,62,64,\"SYMBOL\",true,\"data2\"],[7,1,7,5,64,76,\"expr\",false,\"data2\"],[7,7,7,8,63,76,\"LEFT_ASSIGN\",true,\"<-\"],[7,10,7,30,74,76,\"expr\",false,\"read_csv('data2.csv')\"],[7,10,7,17,65,67,\"SYMBOL_FUNCTION_CALL\",true,\"read_csv\"],[7,10,7,17,67,74,\"expr\",false,\"read_csv\"],[7,18,7,18,66,74,\"'('\",true,\"(\"],[7,19,7,29,68,70,\"STR_CONST\",true,\"'data2.csv'\"],[7,19,7,29,70,74,\"expr\",false,\"'data2.csv'\"],[7,30,7,30,69,74,\"')'\",true,\")\"],[9,1,9,17,98,0,\"expr\",false,\"m <- mean(data$x)\"],[9,1,9,1,81,83,\"SYMBOL\",true,\"m\"],[9,1,9,1,83,98,\"expr\",false,\"m\"],[9,3,9,4,82,98,\"LEFT_ASSIGN\",true,\"<-\"],[9,6,9,17,96,98,\"expr\",false,\"mean(data$x)\"],[9,6,9,9,84,86,\"SYMBOL_FUNCTION_CALL\",true,\"mean\"],[9,6,9,9,86,96,\"expr\",false,\"mean\"],[9,10,9,10,85,96,\"'('\",true,\"(\"],[9,11,9,16,91,96,\"expr\",false,\"data$x\"],[9,11,9,14,87,89,\"SYMBOL\",true,\"data\"],[9,11,9,14,89,91,\"expr\",false,\"data\"],[9,15,9,15,88,91,\"'$'\",true,\"$\"],[9,16,9,16,90,91,\"SYMBOL\",true,\"x\"],[9,17,9,17,92,96,\"')'\",true,\")\"],[10,1,10,8,110,0,\"expr\",false,\"print(m)\"],[10,1,10,5,101,103,\"SYMBOL_FUNCTION_CALL\",true,\"print\"],[10,1,10,5,103,110,\"expr\",false,\"print\"],[10,6,10,6,102,110,\"'('\",true,\"(\"],[10,7,10,7,104,106,\"SYMBOL\",true,\"m\"],[10,7,10,7,106,110,\"expr\",false,\"m\"],[10,8,10,8,105,110,\"')'\",true,\")\"],[12,1,14,20,158,0,\"expr\",false,\"data %>%\\n\\tggplot(aes(x = x, y = y)) +\\n\\tgeom_point()\"],[12,1,13,33,149,158,\"expr\",false,\"data %>%\\n\\tggplot(aes(x = x, y = y))\"],[12,1,12,4,116,118,\"SYMBOL\",true,\"data\"],[12,1,12,4,118,149,\"expr\",false,\"data\"],[12,6,12,8,117,149,\"SPECIAL\",true,\"%>%\"],[13,9,13,33,147,149,\"expr\",false,\"ggplot(aes(x = x, y = y))\"],[13,9,13,14,120,122,\"SYMBOL_FUNCTION_CALL\",true,\"ggplot\"],[13,9,13,14,122,147,\"expr\",false,\"ggplot\"],[13,15,13,15,121,147,\"'('\",true,\"(\"],[13,16,13,32,142,147,\"expr\",false,\"aes(x = x, y = y)\"],[13,16,13,18,123,125,\"SYMBOL_FUNCTION_CALL\",true,\"aes\"],[13,16,13,18,125,142,\"expr\",false,\"aes\"],[13,19,13,19,124,142,\"'('\",true,\"(\"],[13,20,13,20,126,142,\"SYMBOL_SUB\",true,\"x\"],[13,22,13,22,127,142,\"EQ_SUB\",true,\"=\"],[13,24,13,24,128,130,\"SYMBOL\",true,\"x\"],[13,24,13,24,130,142,\"expr\",false,\"x\"],[13,25,13,25,129,142,\"','\",true,\",\"],[13,27,13,27,134,142,\"SYMBOL_SUB\",true,\"y\"],[13,29,13,29,135,142,\"EQ_SUB\",true,\"=\"],[13,31,13,31,136,138,\"SYMBOL\",true,\"y\"],[13,31,13,31,138,142,\"expr\",false,\"y\"],[13,32,13,32,137,142,\"')'\",true,\")\"],[13,33,13,33,143,147,\"')'\",true,\")\"],[13,35,13,35,148,158,\"'+'\",true,\"+\"],[14,9,14,20,156,158,\"expr\",false,\"geom_point()\"],[14,9,14,18,151,153,\"SYMBOL_FUNCTION_CALL\",true,\"geom_point\"],[14,9,14,18,153,156,\"expr\",false,\"geom_point\"],[14,19,14,19,152,156,\"'('\",true,\"(\"],[14,20,14,20,154,156,\"')'\",true,\")\"],[16,1,16,22,184,0,\"expr\",false,\"plot(data2$x, data2$y)\"],[16,1,16,4,163,165,\"SYMBOL_FUNCTION_CALL\",true,\"plot\"],[16,1,16,4,165,184,\"expr\",false,\"plot\"],[16,5,16,5,164,184,\"'('\",true,\"(\"],[16,6,16,12,170,184,\"expr\",false,\"data2$x\"],[16,6,16,10,166,168,\"SYMBOL\",true,\"data2\"],[16,6,16,10,168,170,\"expr\",false,\"data2\"],[16,11,16,11,167,170,\"'$'\",true,\"$\"],[16,12,16,12,169,170,\"SYMBOL\",true,\"x\"],[16,13,16,13,171,184,\"','\",true,\",\"],[16,15,16,21,179,184,\"expr\",false,\"data2$y\"],[16,15,16,19,175,177,\"SYMBOL\",true,\"data2\"],[16,15,16,19,177,179,\"expr\",false,\"data2\"],[16,20,16,20,176,179,\"'$'\",true,\"$\"],[16,21,16,21,178,179,\"SYMBOL\",true,\"y\"],[16,22,16,22,180,184,\"')'\",true,\")\"],[17,1,17,24,209,0,\"expr\",false,\"points(data2$x, data2$y)\"],[17,1,17,6,188,190,\"SYMBOL_FUNCTION_CALL\",true,\"points\"],[17,1,17,6,190,209,\"expr\",false,\"points\"],[17,7,17,7,189,209,\"'('\",true,\"(\"],[17,8,17,14,195,209,\"expr\",false,\"data2$x\"],[17,8,17,12,191,193,\"SYMBOL\",true,\"data2\"],[17,8,17,12,193,195,\"expr\",false,\"data2\"],[17,13,17,13,192,195,\"'$'\",true,\"$\"],[17,14,17,14,194,195,\"SYMBOL\",true,\"x\"],[17,15,17,15,196,209,\"','\",true,\",\"],[17,17,17,23,204,209,\"expr\",false,\"data2$y\"],[17,17,17,21,200,202,\"SYMBOL\",true,\"data2\"],[17,17,17,21,202,204,\"expr\",false,\"data2\"],[17,22,17,22,201,204,\"'$'\",true,\"$\"],[17,23,17,23,203,204,\"SYMBOL\",true,\"y\"],[17,24,17,24,205,209,\"')'\",true,\")\"],[19,1,19,20,235,0,\"expr\",false,\"print(mean(data2$k))\"],[19,1,19,5,215,217,\"SYMBOL_FUNCTION_CALL\",true,\"print\"],[19,1,19,5,217,235,\"expr\",false,\"print\"],[19,6,19,6,216,235,\"'('\",true,\"(\"],[19,7,19,19,230,235,\"expr\",false,\"mean(data2$k)\"],[19,7,19,10,218,220,\"SYMBOL_FUNCTION_CALL\",true,\"mean\"],[19,7,19,10,220,230,\"expr\",false,\"mean\"],[19,11,19,11,219,230,\"'('\",true,\"(\"],[19,12,19,18,225,230,\"expr\",false,\"data2$k\"],[19,12,19,16,221,223,\"SYMBOL\",true,\"data2\"],[19,12,19,16,223,225,\"expr\",false,\"data2\"],[19,17,19,17,222,225,\"'$'\",true,\"$\"],[19,18,19,18,224,225,\"SYMBOL\",true,\"k\"],[19,19,19,19,226,230,\"')'\",true,\")\"],[19,20,19,20,231,235,\"')'\",true,\")\"]","filePath":"/tmp/tmp-5381-5MUro83DGEEC-.R"}],".meta":{}},"normalize":{"ast":{"type":"RProject","files":[{"root":{"type":"RExpressionList","children":[{"type":"RFunctionCall","named":true,"location":[1,1,1,7],"lexeme":"library","functionName":{"type":"RSymbol","location":[1,1,1,7],"content":"library","lexeme":"library","info":{"fullRange":[1,1,1,15],"adToks":[],"id":0,"parent":3,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-5381-5MUro83DGEEC-.R"}},"arguments":[{"type":"RArgument","location":[1,9,1,14],"lexeme":"ggplot","value":{"type":"RSymbol","location":[1,9,1,14],"content":"ggplot","lexeme":"ggplot","info":{"fullRange":[1,9,1,14],"adToks":[],"id":1,"parent":2,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-5381-5MUro83DGEEC-.R"}},"info":{"fullRange":[1,9,1,14],"adToks":[],"id":2,"parent":3,"nest":0,"file":"/tmp/tmp-5381-5MUro83DGEEC-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[1,1,1,15],"adToks":[],"id":3,"parent":90,"nest":0,"file":"/tmp/tmp-5381-5MUro83DGEEC-.R","index":0,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[2,1,2,7],"lexeme":"library","functionName":{"type":"RSymbol","location":[2,1,2,7],"content":"library","lexeme":"library","info":{"fullRange":[2,1,2,14],"adToks":[],"id":4,"parent":7,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-5381-5MUro83DGEEC-.R"}},"arguments":[{"type":"RArgument","location":[2,9,2,13],"lexeme":"dplyr","value":{"type":"RSymbol","location":[2,9,2,13],"content":"dplyr","lexeme":"dplyr","info":{"fullRange":[2,9,2,13],"adToks":[],"id":5,"parent":6,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-5381-5MUro83DGEEC-.R"}},"info":{"fullRange":[2,9,2,13],"adToks":[],"id":6,"parent":7,"nest":0,"file":"/tmp/tmp-5381-5MUro83DGEEC-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[2,1,2,14],"adToks":[],"id":7,"parent":90,"nest":0,"file":"/tmp/tmp-5381-5MUro83DGEEC-.R","index":1,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[3,1,3,7],"lexeme":"library","functionName":{"type":"RSymbol","location":[3,1,3,7],"content":"library","lexeme":"library","info":{"fullRange":[3,1,3,14],"adToks":[],"id":8,"parent":11,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-5381-5MUro83DGEEC-.R"}},"arguments":[{"type":"RArgument","location":[3,9,3,13],"lexeme":"readr","value":{"type":"RSymbol","location":[3,9,3,13],"content":"readr","lexeme":"readr","info":{"fullRange":[3,9,3,13],"adToks":[],"id":9,"parent":10,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-5381-5MUro83DGEEC-.R"}},"info":{"fullRange":[3,9,3,13],"adToks":[],"id":10,"parent":11,"nest":0,"file":"/tmp/tmp-5381-5MUro83DGEEC-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[3,1,3,14],"adToks":[],"id":11,"parent":90,"nest":0,"file":"/tmp/tmp-5381-5MUro83DGEEC-.R","index":2,"role":"el-c"}},{"type":"RBinaryOp","location":[6,6,6,7],"lhs":{"type":"RSymbol","location":[6,1,6,4],"content":"data","lexeme":"data","info":{"fullRange":[6,1,6,4],"adToks":[],"id":12,"parent":17,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-5381-5MUro83DGEEC-.R"}},"rhs":{"type":"RFunctionCall","named":true,"location":[6,9,6,16],"lexeme":"read_csv","functionName":{"type":"RSymbol","location":[6,9,6,16],"content":"read_csv","lexeme":"read_csv","info":{"fullRange":[6,9,6,28],"adToks":[],"id":13,"parent":16,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-5381-5MUro83DGEEC-.R"}},"arguments":[{"type":"RArgument","location":[6,18,6,27],"lexeme":"'data.csv'","value":{"type":"RString","location":[6,18,6,27],"content":{"str":"data.csv","quotes":"'"},"lexeme":"'data.csv'","info":{"fullRange":[6,18,6,27],"adToks":[],"id":14,"parent":15,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-5381-5MUro83DGEEC-.R"}},"info":{"fullRange":[6,18,6,27],"adToks":[],"id":15,"parent":16,"nest":0,"file":"/tmp/tmp-5381-5MUro83DGEEC-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[6,9,6,28],"adToks":[],"id":16,"parent":17,"nest":0,"file":"/tmp/tmp-5381-5MUro83DGEEC-.R","index":1,"role":"bin-r"}},"operator":"<-","lexeme":"<-","info":{"fullRange":[6,1,6,28],"adToks":[{"type":"RComment","location":[5,1,5,25],"lexeme":"# read data with read_csv","info":{"fullRange":[6,1,6,28],"adToks":[]}}],"id":17,"parent":90,"nest":0,"file":"/tmp/tmp-5381-5MUro83DGEEC-.R","index":3,"role":"el-c"}},{"type":"RBinaryOp","location":[7,7,7,8],"lhs":{"type":"RSymbol","location":[7,1,7,5],"content":"data2","lexeme":"data2","info":{"fullRange":[7,1,7,5],"adToks":[],"id":18,"parent":23,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-5381-5MUro83DGEEC-.R"}},"rhs":{"type":"RFunctionCall","named":true,"location":[7,10,7,17],"lexeme":"read_csv","functionName":{"type":"RSymbol","location":[7,10,7,17],"content":"read_csv","lexeme":"read_csv","info":{"fullRange":[7,10,7,30],"adToks":[],"id":19,"parent":22,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-5381-5MUro83DGEEC-.R"}},"arguments":[{"type":"RArgument","location":[7,19,7,29],"lexeme":"'data2.csv'","value":{"type":"RString","location":[7,19,7,29],"content":{"str":"data2.csv","quotes":"'"},"lexeme":"'data2.csv'","info":{"fullRange":[7,19,7,29],"adToks":[],"id":20,"parent":21,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-5381-5MUro83DGEEC-.R"}},"info":{"fullRange":[7,19,7,29],"adToks":[],"id":21,"parent":22,"nest":0,"file":"/tmp/tmp-5381-5MUro83DGEEC-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[7,10,7,30],"adToks":[],"id":22,"parent":23,"nest":0,"file":"/tmp/tmp-5381-5MUro83DGEEC-.R","index":1,"role":"bin-r"}},"operator":"<-","lexeme":"<-","info":{"fullRange":[7,1,7,30],"adToks":[],"id":23,"parent":90,"nest":0,"file":"/tmp/tmp-5381-5MUro83DGEEC-.R","index":4,"role":"el-c"}},{"type":"RBinaryOp","location":[9,3,9,4],"lhs":{"type":"RSymbol","location":[9,1,9,1],"content":"m","lexeme":"m","info":{"fullRange":[9,1,9,1],"adToks":[],"id":24,"parent":32,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-5381-5MUro83DGEEC-.R"}},"rhs":{"type":"RFunctionCall","named":true,"location":[9,6,9,9],"lexeme":"mean","functionName":{"type":"RSymbol","location":[9,6,9,9],"content":"mean","lexeme":"mean","info":{"fullRange":[9,6,9,17],"adToks":[],"id":25,"parent":31,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-5381-5MUro83DGEEC-.R"}},"arguments":[{"type":"RArgument","location":[9,11,9,16],"lexeme":"data$x","value":{"type":"RAccess","location":[9,15,9,15],"lexeme":"$","accessed":{"type":"RSymbol","location":[9,11,9,14],"content":"data","lexeme":"data","info":{"fullRange":[9,11,9,14],"adToks":[],"id":26,"parent":29,"role":"acc","index":0,"nest":0,"file":"/tmp/tmp-5381-5MUro83DGEEC-.R"}},"operator":"$","access":[{"type":"RArgument","location":[9,16,9,16],"lexeme":"x","value":{"type":"RSymbol","location":[9,16,9,16],"content":"x","lexeme":"x","info":{"fullRange":[9,16,9,16],"adToks":[],"id":27,"parent":28,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-5381-5MUro83DGEEC-.R"}},"info":{"fullRange":[9,16,9,16],"adToks":[],"id":28,"parent":29,"nest":0,"file":"/tmp/tmp-5381-5MUro83DGEEC-.R","index":1,"role":"idx-acc"}}],"info":{"fullRange":[9,11,9,16],"adToks":[],"id":29,"parent":30,"nest":0,"file":"/tmp/tmp-5381-5MUro83DGEEC-.R","index":0,"role":"arg-v"}},"info":{"fullRange":[9,11,9,16],"adToks":[],"id":30,"parent":31,"nest":0,"file":"/tmp/tmp-5381-5MUro83DGEEC-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[9,6,9,17],"adToks":[],"id":31,"parent":32,"nest":0,"file":"/tmp/tmp-5381-5MUro83DGEEC-.R","index":1,"role":"bin-r"}},"operator":"<-","lexeme":"<-","info":{"fullRange":[9,1,9,17],"adToks":[],"id":32,"parent":90,"nest":0,"file":"/tmp/tmp-5381-5MUro83DGEEC-.R","index":5,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[10,1,10,5],"lexeme":"print","functionName":{"type":"RSymbol","location":[10,1,10,5],"content":"print","lexeme":"print","info":{"fullRange":[10,1,10,8],"adToks":[],"id":33,"parent":36,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-5381-5MUro83DGEEC-.R"}},"arguments":[{"type":"RArgument","location":[10,7,10,7],"lexeme":"m","value":{"type":"RSymbol","location":[10,7,10,7],"content":"m","lexeme":"m","info":{"fullRange":[10,7,10,7],"adToks":[],"id":34,"parent":35,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-5381-5MUro83DGEEC-.R"}},"info":{"fullRange":[10,7,10,7],"adToks":[],"id":35,"parent":36,"nest":0,"file":"/tmp/tmp-5381-5MUro83DGEEC-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[10,1,10,8],"adToks":[],"id":36,"parent":90,"nest":0,"file":"/tmp/tmp-5381-5MUro83DGEEC-.R","index":6,"role":"el-c"}},{"type":"RBinaryOp","location":[13,35,13,35],"lhs":{"type":"RFunctionCall","named":true,"infixSpecial":true,"lexeme":"data %>%\n\tggplot(aes(x = x, y = y))","location":[12,6,12,8],"functionName":{"type":"RSymbol","location":[12,6,12,8],"lexeme":"%>%","content":"%>%","info":{"id":37,"parent":52,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-5381-5MUro83DGEEC-.R"}},"arguments":[{"type":"RArgument","location":[12,1,12,4],"value":{"type":"RSymbol","location":[12,1,12,4],"content":"data","lexeme":"data","info":{"fullRange":[12,1,12,4],"adToks":[],"id":38,"parent":39,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-5381-5MUro83DGEEC-.R"}},"lexeme":"data","info":{"id":39,"parent":52,"nest":0,"file":"/tmp/tmp-5381-5MUro83DGEEC-.R","index":1,"role":"call-arg"}},{"type":"RArgument","location":[13,9,13,14],"value":{"type":"RFunctionCall","named":true,"location":[13,9,13,14],"lexeme":"ggplot","functionName":{"type":"RSymbol","location":[13,9,13,14],"content":"ggplot","lexeme":"ggplot","info":{"fullRange":[13,9,13,33],"adToks":[],"id":40,"parent":50,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-5381-5MUro83DGEEC-.R"}},"arguments":[{"type":"RArgument","location":[13,16,13,32],"lexeme":"aes(x = x, y = y)","value":{"type":"RFunctionCall","named":true,"location":[13,16,13,18],"lexeme":"aes","functionName":{"type":"RSymbol","location":[13,16,13,18],"content":"aes","lexeme":"aes","info":{"fullRange":[13,16,13,32],"adToks":[],"id":41,"parent":48,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-5381-5MUro83DGEEC-.R"}},"arguments":[{"type":"RArgument","location":[13,20,13,20],"lexeme":"x","name":{"type":"RSymbol","location":[13,20,13,20],"content":"x","lexeme":"x","info":{"fullRange":[13,20,13,20],"adToks":[],"id":42,"parent":44,"role":"arg-n","index":0,"nest":0,"file":"/tmp/tmp-5381-5MUro83DGEEC-.R"}},"value":{"type":"RSymbol","location":[13,24,13,24],"content":"x","lexeme":"x","info":{"fullRange":[13,24,13,24],"adToks":[],"id":43,"parent":44,"role":"arg-v","index":1,"nest":0,"file":"/tmp/tmp-5381-5MUro83DGEEC-.R"}},"info":{"fullRange":[13,20,13,20],"adToks":[],"id":44,"parent":48,"nest":0,"file":"/tmp/tmp-5381-5MUro83DGEEC-.R","index":1,"role":"call-arg"}},{"type":"RArgument","location":[13,27,13,27],"lexeme":"y","name":{"type":"RSymbol","location":[13,27,13,27],"content":"y","lexeme":"y","info":{"fullRange":[13,27,13,27],"adToks":[],"id":45,"parent":47,"role":"arg-n","index":0,"nest":0,"file":"/tmp/tmp-5381-5MUro83DGEEC-.R"}},"value":{"type":"RSymbol","location":[13,31,13,31],"content":"y","lexeme":"y","info":{"fullRange":[13,31,13,31],"adToks":[],"id":46,"parent":47,"role":"arg-v","index":1,"nest":0,"file":"/tmp/tmp-5381-5MUro83DGEEC-.R"}},"info":{"fullRange":[13,27,13,27],"adToks":[],"id":47,"parent":48,"nest":0,"file":"/tmp/tmp-5381-5MUro83DGEEC-.R","index":2,"role":"call-arg"}}],"info":{"fullRange":[13,16,13,32],"adToks":[],"id":48,"parent":49,"nest":0,"file":"/tmp/tmp-5381-5MUro83DGEEC-.R","index":0,"role":"arg-v"}},"info":{"fullRange":[13,16,13,32],"adToks":[],"id":49,"parent":50,"nest":0,"file":"/tmp/tmp-5381-5MUro83DGEEC-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[13,9,13,33],"adToks":[],"id":50,"parent":51,"nest":0,"file":"/tmp/tmp-5381-5MUro83DGEEC-.R","index":0,"role":"arg-v"}},"lexeme":"ggplot","info":{"id":51,"parent":52,"nest":0,"file":"/tmp/tmp-5381-5MUro83DGEEC-.R","index":2,"role":"call-arg"}}],"info":{"adToks":[],"id":52,"parent":55,"nest":0,"file":"/tmp/tmp-5381-5MUro83DGEEC-.R","role":"bin-l"}},"rhs":{"type":"RFunctionCall","named":true,"location":[14,9,14,18],"lexeme":"geom_point","functionName":{"type":"RSymbol","location":[14,9,14,18],"content":"geom_point","lexeme":"geom_point","info":{"fullRange":[14,9,14,20],"adToks":[],"id":53,"parent":54,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-5381-5MUro83DGEEC-.R"}},"arguments":[],"info":{"fullRange":[14,9,14,20],"adToks":[],"id":54,"parent":55,"nest":0,"file":"/tmp/tmp-5381-5MUro83DGEEC-.R","index":1,"role":"bin-r"}},"operator":"+","lexeme":"+","info":{"fullRange":[12,1,14,20],"adToks":[],"id":55,"parent":90,"nest":0,"file":"/tmp/tmp-5381-5MUro83DGEEC-.R","index":7,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[16,1,16,4],"lexeme":"plot","functionName":{"type":"RSymbol","location":[16,1,16,4],"content":"plot","lexeme":"plot","info":{"fullRange":[16,1,16,22],"adToks":[],"id":56,"parent":67,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-5381-5MUro83DGEEC-.R"}},"arguments":[{"type":"RArgument","location":[16,6,16,12],"lexeme":"data2$x","value":{"type":"RAccess","location":[16,11,16,11],"lexeme":"$","accessed":{"type":"RSymbol","location":[16,6,16,10],"content":"data2","lexeme":"data2","info":{"fullRange":[16,6,16,10],"adToks":[],"id":57,"parent":60,"role":"acc","index":0,"nest":0,"fi
... [1029695 more characters cut, run the example to see the whole response]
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
                    - **graph** [optional] _Whether to return the cell graph: the dataflow graph of what the cells read of each other._ (boolean)
                    - **files** [optional] _Whether the units are the files of the project (each notebook as one) rather than the cells of a notebook; every makes each file a unit, also those another file sources._ (alternatives)
                        - (boolean)
                        - (any)
                            Only allows: 'every'
                    - **names** [optional] _What to call the cells, to have the answer in words as well._ (array)
                    Valid item types:
                        - (string)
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
