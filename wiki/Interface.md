_<span title="an overview of flowR's interface">Generated</span> from '[wiki-interface.ts](https://github.com/flowr-analysis/flowr/tree/main/src/documentation/wiki-interface.ts "src/documentation/wiki-interface.ts")' on 2026-12-01, 11:06:59 UTC (v2.17.17, R v4.5.0), do not edit directly._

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
flowR repl v2.17.17, R grammar v14 (tree-sitter engine)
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
flowR repl v2.17.17, R grammar v14 (tree-sitter engine)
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
flowR repl v2.17.17, R grammar v14 (tree-sitter engine)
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
flowR repl v2.17.17, R grammar v14 (tree-sitter engine)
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
flowR repl v2.17.17, R grammar v14 (tree-sitter engine)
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
    "flowr": "2.17.17",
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
{"type":"hello","clientName":"client-0","versions":{"flowr":"2.17.17","r":"4.5.0","engine":"r-shell"}}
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
{"type":"response-file-analysis","format":"json","id":"1","results":{"parse":{"files":[{"parsed":"[1,1,1,6,7,0,\"expr\",false,\"x <- 1\"],[1,1,1,1,1,3,\"SYMBOL\",true,\"x\"],[1,1,1,1,3,7,\"expr\",false,\"x\"],[1,3,1,4,2,7,\"LEFT_ASSIGN\",true,\"<-\"],[1,6,1,6,4,5,\"NUM_CONST\",true,\"1\"],[1,6,1,6,5,7,\"expr\",false,\"1\"],[2,1,2,5,16,0,\"expr\",false,\"x + 1\"],[2,1,2,1,10,12,\"SYMBOL\",true,\"x\"],[2,1,2,1,12,16,\"expr\",false,\"x\"],[2,3,2,3,11,16,\"'+'\",true,\"+\"],[2,5,2,5,13,14,\"NUM_CONST\",true,\"1\"],[2,5,2,5,14,16,\"expr\",false,\"1\"]","filePath":"/tmp/tmp-5394-XXYK73k5f1VG-.R"}],".meta":{}},"normalize":{"ast":{"type":"RProject","files":[{"root":{"type":"RExpressionList","children":[{"type":"RBinaryOp","location":[1,3,1,4],"lhs":{"type":"RSymbol","location":[1,1,1,1],"content":"x","lexeme":"x","info":{"fullRange":[1,1,1,1],"adToks":[],"id":0,"parent":2,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-5394-XXYK73k5f1VG-.R"}},"rhs":{"location":[1,6,1,6],"lexeme":"1","info":{"fullRange":[1,6,1,6],"adToks":[],"id":1,"parent":2,"role":"bin-r","index":1,"nest":0,"file":"/tmp/tmp-5394-XXYK73k5f1VG-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,1,1,6],"adToks":[],"id":2,"parent":6,"nest":0,"file":"/tmp/tmp-5394-XXYK73k5f1VG-.R","index":0,"role":"el-c"}},{"type":"RBinaryOp","location":[2,3,2,3],"lhs":{"type":"RSymbol","location":[2,1,2,1],"content":"x","lexeme":"x","info":{"fullRange":[2,1,2,1],"adToks":[],"id":3,"parent":5,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-5394-XXYK73k5f1VG-.R"}},"rhs":{"location":[2,5,2,5],"lexeme":"1","info":{"fullRange":[2,5,2,5],"adToks":[],"id":4,"parent":5,"role":"bin-r","index":1,"nest":0,"file":"/tmp/tmp-5394-XXYK73k5f1VG-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"operator":"+","lexeme":"+","info":{"fullRange":[2,1,2,5],"adToks":[],"id":5,"parent":6,"nest":0,"file":"/tmp/tmp-5394-XXYK73k5f1VG-.R","index":1,"role":"el-c"}}],"info":{"adToks":[],"id":6,"nest":0,"file":"/tmp/tmp-5394-XXYK73k5f1VG-.R","role":"root","index":0}},"filePath":"/tmp/tmp-5394-XXYK73k5f1VG-.R"}],"info":{"id":7}},".meta":{}},"dataflow":{"unknownReferences":[],"in":[{"nodeId":2,"name":"<-","type":2},{"nodeId":5,"name":"+","type":2}],"out":[{"nodeId":0,"name":"x","type":4,"definedAt":2,"value":[1]}],"environment":{"level":0,"current":{"id":1162,"parent":"<BuiltInEnvironment>","memory":[["x",[{"nodeId":0,"name":"x","type":4,"definedAt":2,"value":[1]}]],["#sink:output",[{"nodeId":5,"name":"#sink:output","type":4,"definedAt":5,"cds":[]}]]],"globalEnv":true}},"graph":{"rootVertices":[1,0,2,3,4,5],"vertexInformation":[[1,{"tag":"value","id":1}],[0,{"tag":"vdef","id":0,"source":[1]}],[2,{"tag":"fcall","id":2,"name":"<-","onlyBuiltin":true,"args":[{"nodeId":0,"type":32},{"nodeId":1,"type":32}],"origin":["builtin:assign"]}],[3,{"tag":"use","id":3}],[4,{"tag":"value","id":4}],[5,{"tag":"fcall","id":5,"name":"+","onlyBuiltin":true,"args":[{"nodeId":3,"type":32},{"nodeId":4,"type":32}],"origin":["builtin:d"]}]],"edgeInformation":[[2,[[1,{"types":65}],[0,{"types":72}],["built-in:<-",{"types":5}],[3,{"types":4096}]]],[1,[[0,{"types":4096}]]],[0,[[2,{"types":4098}],[1,{"types":2}]]],[5,[[3,{"types":65}],[4,{"types":65}],["built-in:+",{"types":5}]]],[3,[[0,{"types":1}],[4,{"types":4096}]]],[4,[[5,{"types":4096}]]]],"_unknownSideEffects":[],"_ambientAccess":[[5,{"reads":["#options","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}]]},"entryPoint":2,"cfgEntry":1,"exitPoints":[{"type":0,"nodeId":5}],"hooks":[],".meta":{}}}}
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
{"type":"hello","clientName":"client-0","versions":{"flowr":"2.17.17","r":"4.5.0","engine":"r-shell"}}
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
{"id":"1","type":"error","fatal":false,"reason":"Error while analyzing file sample.R: GuardError: unable to parse R code (see the log for more information) for request {\"request\":\"text\",\"content\":\"x <-\"}}\n Report a Bug: https://github.com/flowr-analysis/flowr/issues/new?body=%3C!%2D%2D%20Please%20describe%20your%20issue%20in%20more%20detail%20below!%20%2D%2D%3E%0A%0A%0A%3C!%2D%2D%20Automatically%20generated%20issue%20metadata%2C%20please%20do%20not%20edit%20or%20delete%20content%20below%20this%20line%20%2D%2D%3E%0A%2D%2D%2D%0A%0AflowR%20version%3A%202.17.17%0Anode%20version%3A%20v25.6.1%0Anode%20arch%3A%20x64%0Anode%20platform%3A%20linux%0Amessage%3A%20%60unable%20to%20parse%20R%20code%20%28see%20the%20log%20for%20more%20information%29%20for%20request%20%7B%22request%22%3A%22text%22%2C%22content%22%3A%22x%20%3C%2D%22%7D%7D%60%0Astack%20trace%3A%0A%60%60%60%0A%20%20%20%20at%20guard%20%28%3C%3E%2Fsrc%2Futil%2Fassert.ts%3A125%3A9%29%0A%20%20%20%20at%20guardRetrievedOutput%20%28%3C%3E%2Fsrc%2Fr%2Dbridge%2Fretriever.ts%3A137%3A7%29%0A%20%20%20%20at%20%2Fhome%2Frunner%2Fwork%2Fflowr%2Fflowr%2Fsrc%2Fr%2Dbridge%2Fretriever.ts%3A106%3A4%0A%20%20%20%20at%20processTicksAndRejections%20%28node%3Ainternal%2Fprocess%2Ftask_queues%3A104%3A5%29%0A%20%20%20%20at%20async%20Object.parseRequests%20%5Bas%20processor%5D%20%28%3C%3E%2Fsrc%2Fr%2Dbridge%2Fparser.ts%3A110%3A19%29%0A%20%20%20%20at%20async%20PipelineExecutor.nextStep%20%28%3C%3E%2Fsrc%2Fcore%2Fpipeline%2Dexecutor.ts%3A189%3A25%29%0A%20%20%20%20at%20async%20FlowrAnalyzerCache.stepTapeUntil%20%28%3C%3E%2Fsrc%2Fproject%2Fcache%2Fflowr%2Danalyzer%2Dcache.ts%3A124%3A4%29%0A%60%60%60%0A%0A%2D%2D%2D%0A%09"}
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
{"type":"hello","clientName":"client-0","versions":{"flowr":"2.17.17","r":"4.5.0","engine":"r-shell"}}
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
{"type":"response-file-analysis","format":"json","id":"1","cfg":{"graph":{"roots":[0,1,2,6,5,7,8,12,11,13,14,15,16,17,18,19,23,25,27,29,30,31],"vtxInfos":[[0,[2,0]],[1,[2,1]],[2,[2,2]],[6,[2,6]],[5,[2,5]],[7,[1,7]],[8,[2,8]],[12,[2,12]],[11,[2,11]],[13,[1,13]],[14,[2,14]],[15,[1,15]],[16,[2,16]],[17,[2,17]],[18,[2,18]],[19,[2,19]],[23,[2,23]],[25,[1,25]],[27,[2,27]],[29,[1,29]],[30,[2,30]],[31,[1,31]]],"bbChildren":[],"edgeInfos":[[2,[[6,{"id":15,"when":true}],[12,{"id":15,"when":false}]]],[0,[[1,0]]],[1,[[2,0]]],[7,[[8,0]]],[6,[[5,0]]],[5,[[7,0]]],[8,[[15,0]]],[15,[[17,0]]],[13,[[14,0]]],[12,[[11,0]]],[11,[[13,0]]],[14,[[15,0]]],[19,[[16,0]]],[18,[[19,0]]],[17,[[18,0]]],[25,[[27,0]]],[23,[[25,0]]],[29,[[30,0]]],[27,[[29,0]]],[30,[[16,0]]],[16,[[23,{"id":31,"when":true}],[31,{"id":31,"when":false}]]]],"mayHaveBasicBlocks":false},"entryPoints":[0],"exitPoints":[31],"returns":[],"breaks":[],"nexts":[]},"results":{"parse":{"files":[{"parsed":"[1,1,1,42,38,0,\"expr\",false,\"if(unknown > 0) { x <- 2 } else { x <- 5 }\"],[1,1,1,2,1,38,\"IF\",true,\"if\"],[1,3,1,3,2,38,\"'('\",true,\"(\"],[1,4,1,14,9,38,\"expr\",false,\"unknown > 0\"],[1,4,1,10,3,5,\"SYMBOL\",true,\"unknown\"],[1,4,1,10,5,9,\"expr\",false,\"unknown\"],[1,12,1,12,4,9,\"GT\",true,\">\"],[1,14,1,14,6,7,\"NUM_CONST\",true,\"0\"],[1,14,1,14,7,9,\"expr\",false,\"0\"],[1,15,1,15,8,38,\"')'\",true,\")\"],[1,17,1,26,22,38,\"expr\",false,\"{ x <- 2 }\"],[1,17,1,17,12,22,\"'{'\",true,\"{\"],[1,19,1,24,19,22,\"expr\",false,\"x <- 2\"],[1,19,1,19,13,15,\"SYMBOL\",true,\"x\"],[1,19,1,19,15,19,\"expr\",false,\"x\"],[1,21,1,22,14,19,\"LEFT_ASSIGN\",true,\"<-\"],[1,24,1,24,16,17,\"NUM_CONST\",true,\"2\"],[1,24,1,24,17,19,\"expr\",false,\"2\"],[1,26,1,26,18,22,\"'}'\",true,\"}\"],[1,28,1,31,23,38,\"ELSE\",true,\"else\"],[1,33,1,42,35,38,\"expr\",false,\"{ x <- 5 }\"],[1,33,1,33,25,35,\"'{'\",true,\"{\"],[1,35,1,40,32,35,\"expr\",false,\"x <- 5\"],[1,35,1,35,26,28,\"SYMBOL\",true,\"x\"],[1,35,1,35,28,32,\"expr\",false,\"x\"],[1,37,1,38,27,32,\"LEFT_ASSIGN\",true,\"<-\"],[1,40,1,40,29,30,\"NUM_CONST\",true,\"5\"],[1,40,1,40,30,32,\"expr\",false,\"5\"],[1,42,1,42,31,35,\"'}'\",true,\"}\"],[2,1,2,36,84,0,\"expr\",false,\"for(i in 1:x) { print(x); print(i) }\"],[2,1,2,3,41,84,\"FOR\",true,\"for\"],[2,4,2,13,53,84,\"forcond\",false,\"(i in 1:x)\"],[2,4,2,4,42,53,\"'('\",true,\"(\"],[2,5,2,5,43,53,\"SYMBOL\",true,\"i\"],[2,7,2,8,44,53,\"IN\",true,\"in\"],[2,10,2,12,51,53,\"expr\",false,\"1:x\"],[2,10,2,10,45,46,\"NUM_CONST\",true,\"1\"],[2,10,2,10,46,51,\"expr\",false,\"1\"],[2,11,2,11,47,51,\"':'\",true,\":\"],[2,12,2,12,48,50,\"SYMBOL\",true,\"x\"],[2,12,2,12,50,51,\"expr\",false,\"x\"],[2,13,2,13,49,53,\"')'\",true,\")\"],[2,15,2,36,81,84,\"expr\",false,\"{ print(x); print(i) }\"],[2,15,2,15,54,81,\"'{'\",true,\"{\"],[2,17,2,24,64,81,\"expr\",false,\"print(x)\"],[2,17,2,21,55,57,\"SYMBOL_FUNCTION_CALL\",true,\"print\"],[2,17,2,21,57,64,\"expr\",false,\"print\"],[2,22,2,22,56,64,\"'('\",true,\"(\"],[2,23,2,23,58,60,\"SYMBOL\",true,\"x\"],[2,23,2,23,60,64,\"expr\",false,\"x\"],[2,24,2,24,59,64,\"')'\",true,\")\"],[2,25,2,25,65,81,\"';'\",true,\";\"],[2,27,2,34,77,81,\"expr\",false,\"print(i)\"],[2,27,2,31,68,70,\"SYMBOL_FUNCTION_CALL\",true,\"print\"],[2,27,2,31,70,77,\"expr\",false,\"print\"],[2,32,2,32,69,77,\"'('\",true,\"(\"],[2,33,2,33,71,73,\"SYMBOL\",true,\"i\"],[2,33,2,33,73,77,\"expr\",false,\"i\"],[2,34,2,34,72,77,\"')'\",true,\")\"],[2,36,2,36,78,81,\"'}'\",true,\"}\"]","filePath":"/tmp/tmp-5394-qGYAcTHd964s-.R"}],".meta":{}},"normalize":{"ast":{"type":"RProject","files":[{"root":{"type":"RExpressionList","children":[{"type":"RIfThenElse","condition":{"type":"RBinaryOp","location":[1,12,1,12],"lhs":{"type":"RSymbol","location":[1,4,1,10],"content":"unknown","lexeme":"unknown","info":{"fullRange":[1,4,1,10],"adToks":[],"id":0,"parent":2,"role":"bin-l","index":0,"nest":1,"file":"/tmp/tmp-5394-qGYAcTHd964s-.R"}},"rhs":{"location":[1,14,1,14],"lexeme":"0","info":{"fullRange":[1,14,1,14],"adToks":[],"id":1,"parent":2,"role":"bin-r","index":1,"nest":1,"file":"/tmp/tmp-5394-qGYAcTHd964s-.R"},"type":"RNumber","content":{"num":0,"complexNumber":false,"markedAsInt":false}},"operator":">","lexeme":">","info":{"fullRange":[1,4,1,14],"adToks":[],"id":2,"parent":15,"nest":1,"file":"/tmp/tmp-5394-qGYAcTHd964s-.R","role":"if-c"}},"then":{"type":"RExpressionList","children":[{"type":"RBinaryOp","location":[1,21,1,22],"lhs":{"type":"RSymbol","location":[1,19,1,19],"content":"x","lexeme":"x","info":{"fullRange":[1,19,1,19],"adToks":[],"id":5,"parent":7,"role":"bin-l","index":0,"nest":1,"file":"/tmp/tmp-5394-qGYAcTHd964s-.R"}},"rhs":{"location":[1,24,1,24],"lexeme":"2","info":{"fullRange":[1,24,1,24],"adToks":[],"id":6,"parent":7,"role":"bin-r","index":1,"nest":1,"file":"/tmp/tmp-5394-qGYAcTHd964s-.R"},"type":"RNumber","content":{"num":2,"complexNumber":false,"markedAsInt":false}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,19,1,24],"adToks":[],"id":7,"parent":8,"nest":1,"file":"/tmp/tmp-5394-qGYAcTHd964s-.R","index":0,"role":"el-c"}}],"grouping":[{"type":"RSymbol","location":[1,17,1,17],"content":"{","lexeme":"{","info":{"fullRange":[1,17,1,26],"adToks":[],"id":3,"parent":8,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-5394-qGYAcTHd964s-.R"}},{"type":"RSymbol","location":[1,26,1,26],"content":"}","lexeme":"}","info":{"fullRange":[1,17,1,26],"adToks":[],"id":4,"parent":8,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-5394-qGYAcTHd964s-.R"}}],"info":{"adToks":[],"id":8,"parent":15,"nest":1,"file":"/tmp/tmp-5394-qGYAcTHd964s-.R","index":1,"role":"if-then"}},"location":[1,1,1,2],"lexeme":"if","info":{"fullRange":[1,1,1,42],"adToks":[],"id":15,"parent":32,"nest":1,"file":"/tmp/tmp-5394-qGYAcTHd964s-.R","index":0,"role":"el-c"},"otherwise":{"type":"RExpressionList","children":[{"type":"RBinaryOp","location":[1,37,1,38],"lhs":{"type":"RSymbol","location":[1,35,1,35],"content":"x","lexeme":"x","info":{"fullRange":[1,35,1,35],"adToks":[],"id":11,"parent":13,"role":"bin-l","index":0,"nest":1,"file":"/tmp/tmp-5394-qGYAcTHd964s-.R"}},"rhs":{"location":[1,40,1,40],"lexeme":"5","info":{"fullRange":[1,40,1,40],"adToks":[],"id":12,"parent":13,"role":"bin-r","index":1,"nest":1,"file":"/tmp/tmp-5394-qGYAcTHd964s-.R"},"type":"RNumber","content":{"num":5,"complexNumber":false,"markedAsInt":false}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,35,1,40],"adToks":[],"id":13,"parent":14,"nest":1,"file":"/tmp/tmp-5394-qGYAcTHd964s-.R","index":0,"role":"el-c"}}],"grouping":[{"type":"RSymbol","location":[1,33,1,33],"content":"{","lexeme":"{","info":{"fullRange":[1,33,1,42],"adToks":[],"id":9,"parent":14,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-5394-qGYAcTHd964s-.R"}},{"type":"RSymbol","location":[1,42,1,42],"content":"}","lexeme":"}","info":{"fullRange":[1,33,1,42],"adToks":[],"id":10,"parent":14,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-5394-qGYAcTHd964s-.R"}}],"info":{"adToks":[],"id":14,"parent":15,"nest":1,"file":"/tmp/tmp-5394-qGYAcTHd964s-.R","index":2,"role":"if-other"}}},{"type":"RForLoop","variable":{"type":"RSymbol","location":[2,5,2,5],"content":"i","lexeme":"i","info":{"adToks":[],"id":16,"parent":31,"role":"for-var","index":0,"nest":1,"file":"/tmp/tmp-5394-qGYAcTHd964s-.R"}},"vector":{"type":"RBinaryOp","location":[2,11,2,11],"lhs":{"location":[2,10,2,10],"lexeme":"1","info":{"fullRange":[2,10,2,10],"adToks":[],"id":17,"parent":19,"role":"bin-l","index":0,"nest":1,"file":"/tmp/tmp-5394-qGYAcTHd964s-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"rhs":{"type":"RSymbol","location":[2,12,2,12],"content":"x","lexeme":"x","info":{"fullRange":[2,12,2,12],"adToks":[],"id":18,"parent":19,"role":"bin-r","index":1,"nest":1,"file":"/tmp/tmp-5394-qGYAcTHd964s-.R"}},"operator":":","lexeme":":","info":{"fullRange":[2,10,2,12],"adToks":[],"id":19,"parent":31,"nest":1,"file":"/tmp/tmp-5394-qGYAcTHd964s-.R","index":1,"role":"for-vec"}},"body":{"type":"RExpressionList","children":[{"type":"RFunctionCall","named":true,"location":[2,17,2,21],"lexeme":"print","functionName":{"type":"RSymbol","location":[2,17,2,21],"content":"print","lexeme":"print","info":{"fullRange":[2,17,2,24],"adToks":[],"id":22,"parent":25,"role":"call-name","index":0,"nest":1,"file":"/tmp/tmp-5394-qGYAcTHd964s-.R"}},"arguments":[{"type":"RArgument","location":[2,23,2,23],"lexeme":"x","value":{"type":"RSymbol","location":[2,23,2,23],"content":"x","lexeme":"x","info":{"fullRange":[2,23,2,23],"adToks":[],"id":23,"parent":24,"role":"arg-v","index":0,"nest":1,"file":"/tmp/tmp-5394-qGYAcTHd964s-.R"}},"info":{"fullRange":[2,23,2,23],"adToks":[],"id":24,"parent":25,"nest":1,"file":"/tmp/tmp-5394-qGYAcTHd964s-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[2,17,2,24],"adToks":[],"id":25,"parent":30,"nest":1,"file":"/tmp/tmp-5394-qGYAcTHd964s-.R","index":0,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[2,27,2,31],"lexeme":"print","functionName":{"type":"RSymbol","location":[2,27,2,31],"content":"print","lexeme":"print","info":{"fullRange":[2,27,2,34],"adToks":[],"id":26,"parent":29,"role":"call-name","index":0,"nest":1,"file":"/tmp/tmp-5394-qGYAcTHd964s-.R"}},"arguments":[{"type":"RArgument","location":[2,33,2,33],"lexeme":"i","value":{"type":"RSymbol","location":[2,33,2,33],"content":"i","lexeme":"i","info":{"fullRange":[2,33,2,33],"adToks":[],"id":27,"parent":28,"role":"arg-v","index":0,"nest":1,"file":"/tmp/tmp-5394-qGYAcTHd964s-.R"}},"info":{"fullRange":[2,33,2,33],"adToks":[],"id":28,"parent":29,"nest":1,"file":"/tmp/tmp-5394-qGYAcTHd964s-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[2,27,2,34],"adToks":[],"id":29,"parent":30,"nest":1,"file":"/tmp/tmp-5394-qGYAcTHd964s-.R","index":1,"role":"el-c"}}],"grouping":[{"type":"RSymbol","location":[2,15,2,15],"content":"{","lexeme":"{","info":{"fullRange":[2,15,2,36],"adToks":[],"id":20,"parent":30,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-5394-qGYAcTHd964s-.R"}},{"type":"RSymbol","location":[2,36,2,36],"content":"}","lexeme":"}","info":{"fullRange":[2,15,2,36],"adToks":[],"id":21,"parent":30,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-5394-qGYAcTHd964s-.R"}}],"info":{"adToks":[],"id":30,"parent":31,"nest":1,"file":"/tmp/tmp-5394-qGYAcTHd964s-.R","index":2,"role":"for-b"}},"lexeme":"for","info":{"fullRange":[2,1,2,36],"adToks":[],"id":31,"parent":32,"nest":1,"file":"/tmp/tmp-5394-qGYAcTHd964s-.R","index":1,"role":"el-c"},"location":[2,1,2,3]}],"info":{"adToks":[],"id":32,"nest":0,"file":"/tmp/tmp-5394-qGYAcTHd964s-.R","role":"root","index":0}},"filePath":"/tmp/tmp-5394-qGYAcTHd964s-.R"}],"info":{"id":33}},".meta":{}},"dataflow":{"unknownReferences":[],"in":[{"nodeId":15,"name":"if","type":2},{"nodeId":0,"name":"unknown","type":1024},{"nodeId":2,"name":">","type":2},{"nodeId":7,"name":"<-","cds":[{"id":15,"when":true}],"type":2},{"nodeId":13,"name":"<-","cds":[{"id":15,"when":false}],"type":2},{"nodeId":8,"name":"{","cds":[{"id":15,"when":true}],"type":2},{"nodeId":14,"name":"{","cds":[{"id":15,"when":false}],"type":2},{"nodeId":31,"name":"for","type":2},{"nodeId":19,"name":":","type":2},{"nodeId":25,"name":"print","type":2},{"nodeId":29,"name":"print","type":2}],"out":[{"nodeId":5,"name":"x","type":4,"definedAt":7,"cds":[{"id":15,"when":true}],"value":[6]},{"nodeId":11,"name":"x","type":4,"definedAt":13,"cds":[{"id":15,"when":false}],"value":[12]},{"nodeId":16,"name":"i","type":1}],"environment":{"level":0,"current":{"id":1190,"parent":"<BuiltInEnvironment>","memory":[["x",[{"nodeId":5,"name":"x","type":4,"definedAt":7,"cds":[{"id":15,"when":true}],"value":[6]},{"nodeId":11,"name":"x","type":4,"definedAt":13,"cds":[{"id":15,"when":false}],"value":[12]}]],["#sink:output",[{"nodeId":15,"name":"#sink:output","type":4,"definedAt":15,"cds":[]},{"nodeId":25,"name":"#sink:output","type":4,"definedAt":25,"cds":[]},{"nodeId":29,"name":"#sink:output","type":4,"definedAt":29,"cds":[]}]],["i",[{"nodeId":16,"name":"i","type":1,"definedAt":31,"value":[19],"iterated":true}]]],"globalEnv":true}},"graph":{"rootVertices":[0,1,2,6,5,7,8,12,11,13,14,15,16,17,18,19,23,25,27,29,30,31],"vertexInformation":[[0,{"tag":"use","id":0}],[1,{"tag":"value","id":1}],[2,{"tag":"fcall","id":2,"name":">","onlyBuiltin":true,"args":[{"nodeId":0,"type":32},{"nodeId":1,"type":32}],"origin":["builtin:d"]}],[6,{"tag":"value","id":6}],[5,{"tag":"vdef","id":5,"cds":[{"id":15,"when":true}],"source":[6]}],[7,{"tag":"fcall","id":7,"name":"<-","onlyBuiltin":true,"cds":[{"id":15,"when":true}],"args":[{"nodeId":5,"type":32},{"nodeId":6,"type":32}],"origin":["builtin:assign"]}],[8,{"tag":"fcall","id":8,"name":"{","onlyBuiltin":true,"cds":[{"id":15,"when":true}],"args":[{"nodeId":7,"type":32}],"origin":["builtin:el"]}],[12,{"tag":"value","id":12}],[11,{"tag":"vdef","id":11,"cds":[{"id":15,"when":false}],"source":[12]}],[13,{"tag":"fcall","id":13,"name":"<-","onlyBuiltin":true,"cds":[{"id":15,"when":false}],"args":[{"nodeId":11,"type":32},{"nodeId":12,"type":32}],"origin":["builtin:assign"]}],[14,{"tag":"fcall","id":14,"name":"{","onlyBuiltin":true,"cds":[{"id":15,"when":false}],"args":[{"nodeId":13,"type":32}],"origin":["builtin:el"]}],[15,{"tag":"fcall","id":15,"name":"if","onlyBuiltin":true,"args":[{"nodeId":2,"type":32},{"nodeId":8,"type":32},{"nodeId":14,"type":32}],"origin":["builtin:ite"]}],[16,{"tag":"vdef","id":16,"source":[19]}],[17,{"tag":"value","id":17}],[18,{"tag":"use","id":18}],[19,{"tag":"fcall","id":19,"name":":","onlyBuiltin":true,"args":[{"nodeId":17,"type":32},{"nodeId":18,"type":32}],"origin":["builtin:d"]}],[23,{"tag":"use","id":23,"cds":[{"id":31,"when":true}]}],[25,{"tag":"fcall","id":25,"name":"print","onlyBuiltin":true,"cds":[{"id":31,"when":true}],"args":[{"nodeId":23,"type":32}],"origin":["builtin:d"]}],[27,{"tag":"use","id":27,"cds":[{"id":31,"when":true}]}],[29,{"tag":"fcall","id":29,"name":"print","onlyBuiltin":true,"cds":[{"id":31,"when":true}],"args":[{"nodeId":27,"type":32}],"origin":["builtin:d"]}],[30,{"tag":"fcall","id":30,"name":"{","onlyBuiltin":true,"cds":[{"id":31,"when":true}],"args":[{"nodeId":25,"type":32},{"nodeId":29,"type":32}],"origin":["builtin:el"]}],[31,{"tag":"fcall","id":31,"name":"for","onlyBuiltin":true,"args":[{"nodeId":16,"type":32},{"nodeId":19,"type":32},{"nodeId":30,"type":32}],"origin":["builtin:fl"]}]],"edgeInformation":[[2,[[0,{"types":65}],[1,{"types":65}],[6,{"types":8192,"cd":{"id":15,"when":true}}],[12,{"types":8192,"cd":{"id":15,"when":false}}],["built-in:>",{"types":5}]]],[0,[[1,{"types":4096}]]],[1,[[2,{"types":4096}]]],[7,[[6,{"types":65}],[5,{"types":72}],["built-in:<-",{"types":5}],[8,{"types":4096}]]],[6,[[5,{"types":4096}]]],[5,[[7,{"types":4098}],[6,{"types":2}]]],[8,[[7,{"types":72}],["built-in:{",{"types":5}],[15,{"types":4096}]]],[15,[[8,{"types":72}],[14,{"types":72}],[2,{"types":65}],["built-in:if",{"types":5}],[17,{"types":4096}]]],[13,[[12,{"types":65}],[11,{"types":72}],["built-in:<-",{"types":5}],[14,{"types":4096}]]],[12,[[11,{"types":4096}]]],[11,[[13,{"types":4098}],[12,{"types":2}]]],[14,[[13,{"types":72}],["built-in:{",{"types":5}],[15,{"types":4096}]]],[19,[[17,{"types":65}],[18,{"types":65}],[16,{"types":4096}],["built-in::",{"types":5}]]],[18,[[5,{"types":1}],[11,{"types":1}],[19,{"types":4096}]]],[17,[[18,{"types":4096}]]],[25,[[23,{"types":73}],["built-in:print",{"types":5}],[27,{"types":4096}]]],[23,[[5,{"types":1}],[11,{"types":1}],[25,{"types":4096}]]],[29,[[27,{"types":73}],["built-in:print",{"types":5}],[30,{"types":4096}]]],[27,[[16,{"types":1}],[29,{"types":4096}]]],[30,[[25,{"types":64}],[29,{"types":72}],["built-in:{",{"types":5}],[16,{"types":4096}]]],[16,[[19,{"types":2}],[23,{"types":8192,"cd":{"id":31,"when":true}}],[31,{"types":8192,"cd":{"id":31,"when":false}}]]],[31,[[16,{"types":64}],[19,{"types":65}],[30,{"types":320}],["built-in:for",{"types":5}]]]],"_unknownSideEffects":[],"_ambientAccess":[[15,{"reads":["#options","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}],[25,{"reads":["#option:digits","#option:width","#option:max.print","#option:digits.secs","#option:useFancyQuotes","#option:scipen","#option:OutDec","#option:*","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}],[29,{"reads":["#options","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}]]},"entryPoint":15,"cfgEntry":0,"exitPoints":[{"type":0,"nodeId":31}],"hooks":[],".meta":{}}}}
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
{"type":"hello","clientName":"client-0","versions":{"flowr":"2.17.17","r":"4.5.0","engine":"r-shell"}}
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
{"type":"hello","clientName":"client-0","versions":{"flowr":"2.17.17","r":"4.5.0","engine":"r-shell"}}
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
{"type":"response-file-analysis","format":"compact","id":"1","cfg":"ᯡ࡙䂼ࢀܠ墠⹰ₛ⨢灓䤦栱䀭&℡ᤨ೨‶™堥樲Wؠ㰤䠧〬檧ᅎŢ尵礻ᬅᜲ╌⋈夥峴獊嗳䧊彬⢳ʰfጡ䊐Ōlဢ䲙獑җ㘱瞠傱▊祵ᄨ咸䕍ᖳ䮦嗵㢔ᤉ㛎άᜀג䀢㰠ተ噧0䨫րٔᓺ僪ö⅞ᐭ䬱怫熆㢀⃒*呋བ༲⻱拐挗笧䉬ᙇؠᗢϧ玑ᥙℋ⹌ṧܴ眱䋴  ","results":"ᯡࠣ䄬Ԁ朥ᢠ⹰ڀ■㚑䤦檲ⲐŒ≎ĸó⻀ᬵǸ吠拀ຨ㠠禥Ꮚᐰᨀ㢦瀠‣怫₱⧠ᝪ劭᫺⨡䲂ƴŔƄ¤ȄȠ峀˙憮牲凃㮓✾㸢䉧溔㤦⫋㗈L⨠ጳ౬怪ဣࠠ吡稠䄽ຠበเβ嫹籡㉮唦㴵᱀૦ᗨˈ඲â፼仂⃎晀吮㥳䰚呕睎⽟аⱊᔁ甥⏈兕ਦᬧ䲛敔Ⲱͳ敫玱畖Դ㎿Ⲏ㔊瀍吮❔ٕ垤柺㹃㻲䒦椾†犍倅㦩嬻䛈声←厯⩔ⵖ䏁᭸崹䰸㥍憅䱩玭፿ᯄ偬ₔଠH₶\"晠ȉᘠ᛬φᥒᕳ•㥢ᤠҀr㠠܄檤へ䀥倡浲ᤠݠň䀠⿒䈣䰉㡅䄢Ⅰ䬺ཫ⃅Y䤡⍋䫊Хᐡ癰㵘⍠~ђȠ䂀䭎判堠佐ᗲKⓈ۰Ź怠ㆷ喉Ꮠ㱈ਹ嫝㝿倻ဵ墸涡䃰᭴嚃⅝⊄㥬憨⠼Ո⚝羀ナ᢭桏劃©భ夸匓欂ళ⥢㕦३慳㫦㏅簉湭冧㝛漞㞡㢈㖄㾼壋ᔘ仹焀䵹෢ክᐭ帉₌దÈ䁭垊䌃⩀扂⎈Ǎ⏼൶䊱ࡖᰭ×ሥࡠ⢅䃨㝄㒄ᴅ㒭ㄣ悰䀅ᗐએ紃ⵀ撹☺摙ᝇ攥ࣆᕅ೏ᒵׅ㓀ऍ瑛ត咷ᾁ⨈ᄇ尯∢H㈅ᕯ㨉㷏⸌㘏⌿梿ఎ絟㠋緈9ⳅંˠ悉˅ಥŘ簴㴰ᒼ䎫​൐₌擐䭆教ཀᖥ⣎ᗅⳈ呵ᗆ下⹣㇇ᰪ勍㬋አ寅ᖼ姎犍⍅䇘Ꮂ獴截稌ࠠ瓀ᰂⅲ఩䦄刡௨䠣㐣ᐡ┍ᤫᆗ㜯崣⹻˘娆瑏ᘃ㴏㌎冤嗌絿ࠇ䁄瀵㔨ឰ懍ਸ䌔砶挬憳䍬縱㊨疺⋴䈻占洈ഀأᅃૉ㔕㤆戻ᎅ{ᮅ㒈挋涐៨㥔ᄅ⋧㪆孇㔋ḇⴳ洐ǯ᣷܅犗໲挣ሌ⯘奻捊䂿㮎⬇⭤捷涺戭凄垳⧆潲´琱ᩔ刵櫆稷歐䃲㌐禸⋌䤻㍲攺ᵠ⻷␖䑈妸繺揸朽筰⿿搏╔ᡤ䍾ᎀ瀎ࣁ剸䂁䊱ˀ宲Ā擵危娿剐捅䞐妰⍌焳㋨綺媣ࡽ敼䦌笙栣琉ᾲǷ⁳慕盞ୖᗍஂ焯ଲ䪂䭍ᩱ䫒塲ǖṰ⫨⟕筪捑⮹䁐壹灑暺坔䂁孷晚皺䊚䆹䟐癐噦繒嚱凘ᛸ峰媶砂⯝㵶ቃ棛紃擘亅冶Ħ乘坦䅔呈䳶₳ಊᛅ㪸䍲岎Ⓣ඗ᚦ湔囦慘⸹禔䄸⩱哕໊䰭ᇊ㔟⩼⁉Т䁛.眔㘴厝㚮窴઼š⹵㒭熸Ṋ㗍垣᥏焢劤׆䖍㝚ᅒ滔㛃縜ヵ綉基㿋原᫁娻Ŭ簫缟淵嚭籞䢰Ჲē㰷₄Ꮦ㥅㑢䱀瘹㤴ᕱⴵㄪᨥى⓴㶂xш獾̓ۡ‬䣆⠡繓₨ᘢɑ拣只㗙ۢぅ䉅Ɫ䩁≠摩઺佨皷椐ᜠ䀠Ș☬Ӏ暰䐠Ă媔੔㣍崜ᡂ㈨椰१粷ী⬕;㕨⠬㑐༴أ榍䲣Ьࢠ⺅⽼ޱ夺恡Դ翮䍂ᅡ唿υ⤆ⱭݱẌ㑖ഡ䐤䴴㯲⭅䉐哇䒧ᔼ傢愌䝠ᚵᑢ㬘怬Ǻ⹤₨ေయ呲䢡䐥⒕૱灄嗆爯⁠㕠纐Ԝ敀抬⥦問䜛ભⴳ䓱ိ冸᪰穜卌ქ⩨ҙ㨠夐Ԭ〦ঔল剽挄⮠㣅⁰ଢ呿஠ࢡᣁ࿓ݍ⧂㙇抇姚⎯䓘Ă㻨䲐!ย᥹煖禄㨆䗈爜峀᭷፠䗃繥䙠䖮⡛ᣰ䆐䇹⬯糨⥖〤ଐ堒჆ġ㞨啁ݻ຀䂟厂孬剠唠⃂⇀ᩆ⢅䁨□娩ɲ曡ᄉ⬄滨䦨࣒⁅䊶ฐ䢿瓌瞶⅗模彆姡ⶪⅯ䥾ᅁ娴̀๸㙟潤尤狍ኲ朼➚㣈ˉⶑ奿ᔦ䓔吴Ʊ〩䠠̓䵬嗪徆僊晔䈆咔帉䫘珍⼡浩剚䗅拈埥䉻绪⃒皡槙ଠ⥳Ѡ⿁恍അ੣旃䟫䛔Ӿ␇֛兪࿩䃻∁浹ᗸ喉竍䐵⣴ᅦᗪឆ䫅⸌ᕴ┊冡ᫍ椓㌶疛圶懏ᅰ֕啲ĕ壻⓾欧䶩␵培⥷ᨿ畕䫣䫃嚴㛞⋐௷⤳堛ᩱ囗ⱍ秹甮峚㻙浕Ⴤঀお䰠䢂߅ᳱီ䷫ᒶ䭉ภ⑂甎獉₆⼄࣭ഌ场㟗䬪ࢦ殏搪媊糬欵䑲淮Ⱛ⃙ᮻ⨴洬ᙶ婍䈄ⵥま͸啻㻀窀क䡑ᓨ⥏ዪⲣ奋☔士᭹䭽亴䖧ᓠᝈ✑ఝ擴͢刦姌婅∯▆琺拎⛷ⷹ廱嘑ᬧ⷗䟻ㅶ❠⧕׍仂桽䇼嶃匋毈☴算㶊后翌ڜḭ筡儛倳ᗃⰗ検㟾抎ㆷ䰵侼⻀㰒㧋⯰籭板ຶ穊熪榑㑸᎕則⺜导棕䙧㝶夤㳠墍碴絣山㏙歔受ඬ䶺焏䧍澫敓瓋倶ኑ⚷ぁ睾ᘾ䂉ồ棝擥㵶㞚࿇ᙿ⸔㾇㧱䌾姆ᯐ浟犬䔣㿋囍٣஬ʣ⠦䗠ᵭ㙘猼㸆㫒۩㨮㣠ᝢ汋乔Ὅᑐ䌋㐇ⷛ圝㳍甞〱糺ᆻृ᩷┬凕㺪䝹⚬ⴛ〕尧狩墓㮴獐ᙆ׃杄翯坯㘖梻㨏嬫ዺ䭳堹ᛍ媪枖稾⻉呹皭᧫዗寸㮦䓈瘬瑗䎉䵦䲏׫᨝᭐ᮖ㰧厞綳ᡌ盨ᳺ硺䦸ὣ䫶嬢䀖㆟宆罔磯濳垾眖㮫╓ᷨṛ愝ះ㍏∆伅牺盖㱋榚䝸㯆粔篯≢⾕皶㵼㻅᪋᭮統䫷忑䜰ྵ唻呭綿⛱⸙⿙含㒧梅㜰箌Ɔ派ᯚ珕幷ϗ䍧㡧ᆢ᫉⮑䣵滟┹㋬埛壴⟆璺攊㟾暍㼗ả䞍㏈娳䂝➓㚾甌࿄熰㋨ţ䋙⎵桧崎叹㑏э๵猽Ξ㊾↾ᦨ歓ʖ歶㔖⾚濸犾玐 枽☄ᰓ䣝⼢箿弍宙界ଐ以甲௩㥳ᓔ⿒㛞㾆༽㶝时㵫䖝ᘝ姣ૐ㒊絶㓋⾏⪰᫾廪獺ᮧ娏ኜ篞岪綍羽䀡⦦璌癦壌㎛ࣈ㻩㜙傗ࡉ᷼婎玥៚ㅣ滰ে☸瓯湭癛␥ϸ䛴匯Ը滪Ẍ喯⏻㿥䛏㇗ᠦ㧻䚚偏ژ࿷ᰠ爫ᎋߺ䇃瓿ঙ䯧㺪瓏ᯃ秼底煟㩘Ϳ♍焭ᆺ燲ᬆ㉀氚㫹盄ဏ՛ᳪ乬फⵚ塑主タ⚛桚㻪๠䬦绡㼒牿ݘ击㻩ソ㊈⇸⺜๋㜥桖婖ට㶚緬继僟ᕸ㗦噗燷⍺ῠ湍㆟ㅘ摟窶熡〧䡅Ỡ瓠刧᛾ۋㆨ剈擵܊௰乊偕戞煅৹が癘೛Ḧ滺ỹ⊰健䷶晉垰犙䃥⅃灐嚦M⪬༠唥柰庶༷⑙㋣樵矿ᬊ࿱慺㆐䙚͡㑂ஏ㢦㯰ሑ睈硤߱Ⅳ燈级柾Ǟ㋍㵧⋱凫痰庙ᙍ刖ࣸ熦׸嚆ഷᬤ◱ᙧ珏⽦៹༜࢏ᨧ槲纾ໟᵹ濷⹫執⇚㽤凳ଋ࠘擫绡૔ൃ翡牯ጨ夥晓癱ણɦㅶŌ皈䖉ቋ㙉৸婥䫣ለయ゛价Ƿ㑈愦৸䅠䱯ࠤ㍲ᆫඈ津穛↻इ⪚療ᜍ๏㧤㡖燖໘冤㥉愢ಏࣧ㇬ⅆグ垘䷣嚅േէ䧪刓ি୤⓹ㆈ䩥⚧癁䅻੤桸桁今䧰䄋โ爋烐䧈㩚憼ਈ籘硛䧕痐彄Ṓ圊瓷⯧潽燯吐埧෮ἂ佗ㄨ乪滲䴠敄槺ᅋࡤ屇ᅔ沾牴䭧湋ृ৤瘦䏿ᄤ䡀䲛ग़Ⅎ䶰奄≚凉ࡴ塛噛ṭೀ䘹ᥛ⦉㖄杦⹓䤶俸䶛㩎煣ਰ噙䙇໢䲸俥㵆ㆰ䡰皉ᑃ⧊ࡐ䫧᧯眝ౘ峄䭚䦅䱿ນ崴愦䣔凇䭋㼓䨄弘歖䤭୔䎇剘㈖䫟⵸潧愯疝㾧ΰ姝砘潺㜤䅀 ỈᏝ๖࡬呠㊓᝖惪䙼ర朡俬⁪掖棹䏒撆Αឱ牖⚕ඪᚹ动➴劳欙㮖や牧ᝩ㇮沌紓ᳩ捨噼䳋ᔁ⹬⎾ଦᏙ⛮㞩⧦᛹粒䲇㍅᭑ữ欿㎫ᧉ㔪⊐獇愁㑏皍⌵Ꮙ穪᲌ᱮᚈ㆑憖絷ፎ糒媝㊍ጹ巯㡣勜ᔉ簐类刢ẙ瀐寏县 ੫㹤΁ሹ㢭㯏牱᤹⹉箩ઠ冡⡕Ƃ㏠儾簬䆍೥᯾㤮榍巁ᕩ䱏燍㎕ᓥǩ煲珸ᗱ孷᪌屗႑ㅊ⮥䭒ᩑ牍㙧㳈囅剫䆙ᏼ僥֭景ᴖᱹ㙈ᚏ䬹Ქ䌭๬猕၅积ᢐ䮷ቚ≏ॵ㵗ᤵ朮䖄䲾ᤉ䏫㲏䉯Ἁ橈库奟涙⁩ ũͰ糗⅞⭒傿沯敂㑒䎲㋐搡⧊熽䢻ᚱ䥓癸⓴林䘪嶲粽ᙁ㏪女⓾ڑ⿫屽䫋בᶳ嚿䌕撽⇋㚻ഁץ⡲ॹᄈ᜜㍒⥽䳹⟁㹲䝶ⴑ秌㞫❰⫏ᘓ䣢╸坡ᒏ䖲啼૽竵㋳Ѱ᣽棩㴝璢檥ᗕ㧲ᵴ羏䒝⚫瀃瓀ޖ♲Ṵഝ᚞㚋䙱ಥ垂崻ᙿ೼䛹㱜䳂䳈ឍ㐊縆犪֣›⡹峈㠓㵜方㫲硃⮢ѵὴ㕥㌳䌼競篥⼽潵曂㔓㸫筻沬埂㰺搄朵➥ビ檶㫲摣㣊䖷ᴊ嘺㋊☍㛍杶ⱊ㜳㬂៫⌺売碼㕉㗳ᵺ勢㔕⟌怨Ҭ杛ႊ㒢᫛䢭䰳⓷嫔嘙㪋䖳⛶៭䀒೸ʸ坓⑜歷㌖㙙㯊␱ᬚᚻニ欶咦╁⽺朹⳹㗸㱊䤂盔㟇㴣ʾ漵㚪㏲⹸⼒㟅㲓䱸᳿昻┋䋱⺡㔵㔪僵㛄媼⸺盹ᛰ呩┺໻擦㛋䏣⵽垖圾㼺Ẳ⒰璉♛㳸ഗ敳⚋ٳ約痳㕚⠶盆㓍⅓姶曨稇⥊⇺狭㗧⑺媸ᚣ䜯ㄋ⋵玑㝽⩫㝴盕ᣵ⹻⠀圆擝㗚⊿伄嗱㯛㿣嚬ᚯ⢓϶Ǟ᜗㿫好ᳫ㛏峋叽䌘㞠盛仼Ƿ㙠緺毽䚭眃⮛➰⛕㐧⦓䇷敜䪦Ä䕅2䫳ὤᕄㄺ䪅ࢰു田ࣔ帠焁楎䧑ᾦ㍄ㅯ㐔䕠․ᬵÍᴈ⍅冓焈䬥嵁⥹䩀ᕦ榆ㅅ䢤善暮夶ʌ峥孁壓䠼䤅⫏ㆫ䥺଄倡杻䢪䩛྾ӎ瑁⊻䟸眣ឞㄲ㥲仯晍✚᧷㺶㑟⃂᳴犮琷㰋፼⻝㚷㽊⏿绻㗒⺚圷㫩ᒥ㮒兜溶曝ⷛ灚统උ⟚罱ᳪ琯㠺痹䧟疟ⲚᱱẢ࿻⋊嗺㒦坫⎪ི弆哰珺瑝益⊜⿻䱞劲㘚㸚糳Ӏ佳ⴛ⅜䎐䶹⌲呛㺰៿⌌㧴绛媓㧫䥘䈟ຌ絆㹵䇚丗⁋W䧧㑏♺䯹⇡ٹ◚ጸ䬟㚼治杜䈌྽⬪㥱䆫㒻㐚ⱴ㛿ᙯ⑼䉻槱ᑗ⸽⁚᳁䵗㈃⍐㴑䳚㊆⩶㴏伤㌒䇿櫷瓈璊掋熴䴷㻼⟸仵䶦〒ᅖ仅堁博碾嫼甼煇㯻˓䳴浇⏱䨋䱼洦㏻䧲బ掔⽘滆⽠楻敗Ʒ瞒砇㳒猻䴀栶䃺ু甶㰷緲ۮ倊㯆䑘ଓ䟻㿆՘庴ⵍ⾓伱䗻篰祫㻻䖹倂溆婰姃瘉㦇⟲৚Ⲍ磛䍜嫽令羇࿰犮⹴煷ㇸ姶亯佋˗昌䷢扺拞㘇乺擆ʶ⧸࿖⼶啑◄ೊ桷৘槭⺀琺奖樖ᔟ㼦ەỸⲪ烈དྷǇ俵ℷ൱下⿏⻶፛㴼ⵐ攇磛檠┲楔‧罨琠㲋秗秊⶚暶㻗᫫瑒笛孝ী涇⑗煜综湦焛㩿笌䰪糖㇛嘃⽷㉷࣒涩⿆疗╓ǯ介ₖ秓旘瘶慗ᗒ⸏疷⠼⟐્ⲻ㨶㛴䷳ⷖ籷痱⇉Ⲗ湫箽热瑚箚ᇗ綝矬畋凙⛙满䥚慔巭䰦禶ㅑ帜⒍ⅇ࢛⋅ⲟ⋗㇕㨃溅㣗䑔઴浂浖淘竈න㙷姕稇⽞粮ᐶ綽Ⱕ⍷忼㜒眞眦旟嗒嘺绗璒㗆淎⦯ⷑΨො疛牶ᨎ涂矗ໟ淄丮灚汜挰¢⊗凲䎿吤珶值ਘ䙎攵⢻䏴、綗Ⳑ㧐洴㎷榻帗『织糗嘍⹱甗睘揋澡棇剴玹⺨㎯࿗厾ᵦ暍粔௡᰻⧇翚ᏺᲞ恎槚滣㙯ේ௚坾斮Ǚ淺ຉ漻౓廏ᵁ痷啑⎵ч㌯㓗㐄䙙穷䁽㋝䴱綶ẚ⏏哞洯㫿珨⿦恮ᝲ㓋埩椻咓㷵᷾掮࿞滎⼍⾗㽴⸌弢絎ኘ௑ᴢ漧㦛ⶸⰵ洖絚ϴ浉扏䯺䖪岉椓炓⯡帍俊⹷㳲⸠㳯⥛ḋ᳌憗㓿㏳᠚橏嶐孵嚎戫懐嘕崙愊妕␆䱭敎厒ጄ泷Ⱟ⑚揲ᛥ㦏ᑷ௕嶱煏Ѐד㠋⍣㮘廿瑃甖ᦟ护孩洏拲Ѕᶰ烇ࣲ吞⟽盷ྒྷ皤᳣瀂ඝ᷾⼝熍珛㏠㲕搾嶕㌐㼕涷ݐᮡ㴭瞮Ố㷖䷦暯⎗␓峭磏䣼揶㾃縆姒宷巟㔮䦘择忊浏◚׬律箎䞒ボ庽熓䴛ᯫ沵滒㞚秎㽡曷ゟ㗞㽝祿⾜ḗ弭㐎叜ᯕ㶂䗏伆毩㱙穾᧜玾弦濏ଔ┎ᾙ狿㺛㨜攅燿⡓垰岃欏▔㟜ὥ抪潺寚崳掏嫺⟢埀犿揿宺㸞爺㗕ᐜ岛窎⮹㯥ί濿ႛ㷔⿉枾炚࿎垧礮滐〘㸤瀏廑ឫ産纺⯘寠溇炮ଞ珼絞罞ᚕ寤㳛栖㸚䠅攠抟弐㠋岓緖吘嚸嶻籞᜞䀟今瀷÷㟐乍᣿梗ỽ䞐࿽漼䲪瓏䲞徘怌㞺乐㩉◇ᓬ仕Ῡ݁泏ኯ屚ᤛ䦇࿁㻹দ▧㫬㢓⟭缠砨疓呖䷋ຏஹ繟㣃沕ᾜ惔がⶁ縏熟匾ᬈဴ宧缘穗揕㎜焕㟯罒㱛矗䯞ᘤ༅᳓ǎ碽搧Όផ㏫䂫浿珿宾愘箊䂎交笳…㌜䀕௨䄄糗犷䃊嬙䈊㭁纎㣰ᨇ₢⬖Ᏽ㽒籕盃媾➘ↁ⿊䈂姠ᗡ༣᧗廿䄓㴺球嫾嘥㳤Ꮅ㙂㭿漀浜怫䡂¥̪牰∞㚛ᆆ⮽溡禖毯㙌㪕嗾您糐༟Φ仠猬⥉ⓒ᭬䡃⵨≗ᑞ≃ౄ㎉Ễ缰撏ٔ搦᤭䓃㲨考⣴ʖ०✹ᝤ㴻撅⥗⇦ᩌ丈᦬歀沪桍䤛ޱ໦玲ᲊ㥂憷ფ伃෩㠨ὸ⃉嗉㖋䀾匦后よỒ祸ᕠ圍儑滶༵経睷匞大∼灧䈌֛檰樴஗牽羚籊㌟塁⮘傋㢉瘱Ծ最揣ㄪ叿弦㴧犠㥁严Ⰾ௜ȅ㪄᥷㙣媗珲烡㸔ธ₡䔘恂ゖ໻祿⺅㪜ᐩ㧬֊ɨ爘㡾⛘䀽狘湺窢ន㏣笗䷽Ⴙ㱞㐨㊱簦㜎綤ᙠ䛘᷿ౣ㸐㯾侊₁刿䴾ᚘ刽灶Ẩ䚃⺫⚢⠫盯ᄎ㐩㑓䂌ቺ䴃熶懷Ԍᆧኝ笯扌惄ᑌक़❂欧䤽嶾㹷ظᘰ喍忓㟡卄䌕熠ⱎᥧ฾摣㹡ղሰ翢纑毯䣄㸉ࠤ⡱䤧戹҄Ǡ㣜ዀ篢皲≁睙粒୤⫱౦䉅䑳䄰㄂ᐆㄢ䴃竨点㱹㍄㴁▛儰火㸷秴⿨咢㒨é䢷⊝玔ⶱ厘㤲ⱦ婚䜟湸橼ᔐ䡈ⴡ∹༳塱ᘓ搰峔ሐ孈ᕿྣ䠅䩃浹籣瑬ⱞᛦ唲ᶱ伃妘楛ḣ⬖扗ㄝ⍗瑔㄁捧ะⲋᩥ䒿杠痂మ䡋简̥ෟ䆮㫥‎ᾢሎ䕖ᨈ杂ᮮ牆漠˛೜㤾௧媁ᗄ企䙄ᯏज掫࿾ࣿˇྴ㤡櫘᠀屰幼䓼Ⴟᜃ㢨ᩄ䂢⎷㉄㲡䬥䴶㡴ụ䝆᩸盢㲨噎䢰⎣ড়㑶㯤夳⾳無Ӟዸ砝⥖◷礑ʠਜ㫑㿥∸ᱢ⇣䙦᳨嵂ㆭ䙣℈ሸ㖢₩ʦ঎箩介䖹悀稃梗⿼⽃ᐮว佑执ケߖ㻧禍⺠傢涨繛磀挝໻叡㍹䂰沚䧘稐ὤ碳౪᝹䒮፸䯔⬑㻦䀾ҘƠ✑ᣀ椂劫䉂擉綤䬖共岤弄徺ㆨ☧䲀樲㦭၍Ⓦ፭ೲ⤞嬥㴰䉧㇥窱᯸礲䃕ᥔ㽋汇้幉ཧ㸰折⧕ᧅᮏ᠃ᄩ㥋ᒹȧ඼䷾⁆㸏抙ىؘᠴ晌の䳷┗祐ಲ✒篪㔶᫚熮ѥᡠ䶽䩭湕┝搓ೀパ㱄伻傋ㅖ䜞ᰨ晳䙪㱍༮˅吒㮡፥િᖩ⧾䘜ᄈ烍ⱱ˴ᢧ䊊佖䌉湆㲳槗䥀✙Ẅ滲ᤫ䩆㼥⍚䭠㔑ᓦ㓊⪜㫨▆ឨ娲䚪剤棣挂㞺❩濆ࢿ劍冺禱Ổ災㖪硜㤟጗甘㥺φ沷穣䧷䑵ᐆ⹵ᖭ៪瓮዁り⯩❦ẻҌƈ搧朔刢䅬絇⃆粚䡓䦑畧␈᩹᛺䝍Ⴤ壜笩湘ೝ捡䡜㚉⏦↻₂榖╀悄玳汫捍䃭勃৺㕡㼤ㆷᖮ㛸攽ቯ⢣渔绮ⳃካ玒✉竅ܿ㪅ᦲ䝳ᬈ䯲囓䙆㣍ʵപ㸩㟦䚹䲌⋱⒍䮸瓳ᙯ͒ྂᵍ༊⦉祄ᖶ抁妊婋ស㋒㓩孒攝单䰮㩹㾺熺犇焤枽ᏸ喂⇭፞᭠᱉丢㋹淇⎺嚄ਏ⒩ᔗᢳǬ⹛¨璄䫴㰎䩹ᚈ剠夳┫ᕔ䣒㍭ቜⴟ㉎૶㕉扇柪媆㥉擶ᓌ獳洐䅖䓜㲌䡮✹傤墿嚀秤晃ሸ䝬Ⴍ੐䌹ḓ䪮㫹挆庽ᱧ槂▕ᴬ䡥㽮歝ᣄጕॢべᣇ傹殯如摣᷼縲㏫ὔ㔟絣䡦⣹आ漲䙱㦢◑斄埢壩㽏崄物䪒㸹㗅㾽㩦㦁䟏ᣯ㣂⑒兀⓶⋀矆⡞㌇栄㺂極攴ᴌ㹩┩烼僶䌤⋈㡦窲樶ᶱိը泰瀀⑏棨扟祚๓奤町崩冸擺ᡬ䕒ཨ啁ɴ抑䋽Ҹ⋦榥屣ㆼ愭୘擐廨๕ⱚ犏⅜㞔᯦⇄禼๵伜枎ዼ丒⃭⑬ಧ猝個䆉ᚅΰ湪楅穽᳜䔳染᥇㴟犑玮⮮ဴ嶶⪟㧹⠦ᝯ৲㬔磔沾Ꮽ䫾ⲙ୺偰੽大枷ᶢ䦪慭㽗⣆狔⽞劉Ḛゾ䙩ᄧ笁ᔜ熫礬❄⽘㊩䳑㨥ᇧ刋繾⧔摜⻌汼Ȯ獫ዷ洇䲒↙岵㱼瞼⅂䚺。即䡉㕑磻㏰⫨⅑呧朾኎ԣ⤭䗬埼牫ᣏ䳈叏䴖㙉澇抻癶䧩⛞ቔ祳㒩磅㊱獃䰩⸁悷ቾ揕䧥✗ጂ箂湏捝溔琟ડ㱙ᠴ⹱犜հ䘑Ỳ礓Ꭻ潊Ӧ㌯䬚✥枇ᙿ窅禠撛ၬ埓淯当峧犬⪦⩹㿆方Ű稀ᑝᗔ紕疩䝐唇戮⺑㰅〵ⱺ㦒劽章垲嗫姭ᵷᳶ䮧灎ℵ篧犹ஷ☛暀坘䖓䟬೘䬵掴⭼ⵥ熵堉兵秺ᝬ宜夣㭈╞⼻ɉౚ⿙⡴Ɒ楦榻ᙜ吲䴳ණ兕ଃ狊⨔㱵䁦0㚇稘嗊囜䭪䛓㓈劲巠亙⪵垴㪾禓ᨙդ削排᳋糊㊠⪆⨥⺅̴ᙴᖁ旿ᚪ冴䱋ᣎ罒䓝⯩⥉⨊㬚ㆿ๢嗓朚ᾲ䐫畍歑梯⬀⻵㎙嵶汸䖎祦嚷ᜒ硪Ὄ䓗哕⎄ᖁ⒅夙๴゘樑ᛗᢲ囬糏䳉ᒷ⫱⭌┅喷渼喃ᇃ敪巒䳋㇩⋘ʰ毂⹙㙹ࣶ̾喛禟䟺ᰂ已㫉ዛ㴝Ⱍⶲ寅摦穽傒刊桺偺嗋ፊ狎檾⬂位⧵䫴ι涅嘆ᓦ垪䄊䧗䋟፟犖⤘さඅᱻ嵱攸垦坲䈊ා癙猠ጎ⢬∉剶佼⥲ᘊڤ卪彪瓉惋ᬖ㊓⠺㛙唷殳ᚒ略嗌揂烒積ୄૣઓ眥ⓥ䕷搏䦂禧喨ᜪ礋瞨ᫀ哞⬼⡇䴭僵ή䕢̇ᔮ廒愊擫᭔㪩⌐椦廥㜫❿ಌ焠㑤床埪㗌ᛟ睻⯽搥ℭ༆剷᪚◈㚄太乫࿊䛔甀ቯⲙ䥕ᙔ拌⍥☊毁双䴻㷊忼䛺剿⫵ⱱʶ㽸卿啟嗳ᵪ媊塈曜欀᫃燎㦵奅⓼殠ᨎ搩墱㷋䊎˔⛎狡Ⲷ㒭⻷嵶妍㔻ᔟᢺ縻Ꮘ㣝嬀橁⬍⼕൴ὴ୯㕸㛽᜚捲揊泐㎓殃ஃ㻹情ጹ⹯൤☑凟⬋ʈ秝ঝર溕➕ᣕ睱抔ᕫ柾奬䊻䷒⧋ᚠ欖⨡㩍罖䁳⥶㧺㕔密痪屮໕ᛜ爳ⷪⷍ围䉳䭸╶㖺勈涺㞳ݾ望䤋䬹⨭杖繺玉⸎㟎孒朊喎滇崊檪溳ㅍ孧ུ掀㇪㜐ᗶ瘋㖍廏圁珩獮✵᮶᫿୸嗃㗦哯㩻䷌旚㛿殆瀝⺕➆㄰ஔผ㜍傡Ⴚᖌ⇛曰⩰氓㉭䢗睳厌丅筃ᘶ申⵫浊ᚧ媚檛ⱕ⿔眍沕㚾啕卆楴⏏䛟盿⮑洉ⴥ୔䵾䵢洫啍就ㅢ屓ᑏ䍪䋊∱仄в墯ᄠ䘐拔䭢尨ᔫ烑0⑸⿜䟁唲㡰ᢎ䛲癐啲˚挨䣀䀵䣆૑䚁श㱥ᆂ懪ᢎ䵂粫欬⣓ヨ᪇㊧Ⓧ拵惶溇䶮唽塊䵺䔋㫜眚歑楒㬽䧗䋶㎉▷垴労煚䎍㷌猗寈渫㚭ᴇ䦼▃ഹ㑞ᅜ䪊೭㏞㜙橏ᑋ㘹ⷖ批散巼圈弮䢺猒柸眇犏ⴗ㴽䇔緱ᖈ⸞癓劾宊狈监眔⮾涥ⴉ矔䛵卣ⷭᘹ儒䍚⡊Ϝ會⫊畕㍝畊㧼◐昀㞓ᎎ癫㨎嫇㚢竷⩏㚜䫖ᇼ䎖䥈癴唆絻徍矙國導型‥啖䏾潩ᵧ呅帎刚緈ᧃ㳟嬳栧㥝䍷᧶Ὢᆀ癏涾潓泉⻕㻒尖梕ㄍ⸗⫲㮅㷜㖛坴縚㥭ś笄殻檾㹵㜔歷୭絽瞳叾䲚啫䟞䛚㩿樿⏅✔曲枘綌癯忇⬬₍羺溭宍橿‣塖௿Α㵾㚷庈爂ኋ濍ຣ稿泇㒽㠭ặㅹ綱㓗巶橛㶎忇۬ܬ倍♣縮捰ὧ畇畜塦椛⧏⟖䫎᩵ฟ㵥೤峹Ֆㅌ൛囡䯚怿ៃኾ܊櫮⿝焕⻴佥ᗗ㫪岡殚Ἃ₃廏⯢൵⻣嬕䄿厍旟㙀孝⎦ᆍ㇌䇏笽䱿媝击⒰玚減砟匦濍斈濁ຮ۲⸓⻡欭᝽⾛䦿㒀㽆檧勋插㴝䫼Ჰ汝㼮㬶箙ᷱ畅增瑔倎Ҏ❄稨泅␝䴯䡑侘᷉䜐㒱瑛;淝㼈旲ᵘⱭⲮ⿵þ⌡ఴチ傦囪䷔冷ߪᢰ权Ⱇ汛㽬༘͘㍮壺ਊ⃈䇒涎溿䵝溯㑝㎂涌柝昦籦ႏ傑㺩䮲ᾋ喣㒬䯾ᣯ䷨瞄㻆扦⾎◚刋ஐ喟㷃札ၚ夁ᶵಌ〩䔻⬳咚哏ރ汅㹝ٖ๓䝭淂ྤ㨞洊儻䅂ົٔ⪀敃怯᷺æ⌳ග㕑姺㌽拓㈃筢ᰯ⏍䀵ͱԚ挾ཨ㟌沧㠻ݐ冬㬖ᨨ棭抮ฌ备⎇๤㈴瑧圾ⷕ㚵ఇ梘窱Ư淼惺総ຬ㼑丳撹濛燮瘚ᰘ燃ڭ੖棸⍊㐳剦摆沽劌仙ݎ⨄漝⚬ၰᔁ匬䵮儱癇抽抏刜☬ỻ⣣₆᷺ⶆ綄亜㧉敆㨋炗䦽䜉ᶟ⧣羙Ϲ殓Ꮖ仒㑤稦ਸ磆弛篣ᩅ┳Ⴍ⍔㓨晽ඪ㾶絊ㄺ᧥㛚ޞᬔ潝᭴懾೑ᎆາ㈑剛䆺Ⳛ㇐枍ῴ憃䌄䑒ᾌ㍬䵾傹俧ㆌ碊仴栒ợ⎳䔯篼棣叠伆㪑䘫ᚈ岝仌笑ᷨ樃䆭ᕔè挳䠦ヹ眛୎૕㧻݃ⶠ濽砭ᙔ枒ᘂ೒す咦ᚹຖ㇑柃⣬礳Ȯ児澐緢亰㖩䜻怈⹘姎姙汁㞦䕃秽⥕ℴᒫ列㍨ጏ㒮䋁䈬㟜䖥椚ᗼᤦ䑺ᢀ䡐嫛䌬‹׍㭬㗷㑥綗䑱煜懛፨媎厬⬭㣭ク೫᧴拓昔絟禆獊侎㙑竆䆿溕檶暯ᢼ拳໭䥼捦Ꮶ䵾㿹盇㞾䊕᳨笁ᾶ☍䵶ɜ僥妢丣娙灚⺹纇ড䬔ᮅ₳枬吊・搌༎㸡䖛⠺劕娍䟻ᵜ硣珬䡔⍩厊㞩㕱縛瞹劒☁嬈民⭓嚬獔甕ܙ仚㡹倻ኺ೎䗯♏䳌斝෯ٚ挄✆ฦ㣹圷➍ڗ䖫將䲬椃ኬ⽟㌈䮮ⴜ攩䮶㸻檒真䜙ᱲ恅᧭糙䓠⬺ⷚ㗅䬆嘋⺑⧂⛗᮪结๎ዕⶄІ⻅㚹䒆ڽ禑ǫ杼᭸朓杏竚狥ᶓྮ㴙縧個㺌秳᪦孲簓ޅ櫙⺟獙啒囖緧斸䖑䘘▝ᥐ翳癎኶睤Άⳅ㯉強湸ᓅ嚥᳛ᵲ挕㣭筗䫢܃《㥕給╼㒓᧷染ᳪ旕⟏㋾勺歡⹤巅曺䵺⥈ㇸ㭲ᵴ棫ໍ睕欅殟睽㸹営䷌Ι罛ើ希摝曭ፔᴉᶳ⾀㿉泶广綇昌㙂嘲潓兮˟楦歁⼲朱价㊻涒ᓝᙴ䥚浳㏌ⴱ㬛䍝⿃㛹俶͹厄স朹ᣟセ㛧፞᳷氐䵳吶忷獸΍৳篛ᨲ〕׮㣹㣢疰汐㴭玓ヹ嚕嗦ⴱ怆殣帕䛘欏⮶ⶫぅ堋㙿㿘㘐⛤忪糳富۰眚⯴痺㾒䪧璾ⶃ↦㞊弦曭ᚎ䞋㤛ᯃᚓ㙔笆⵽䖂渘垬峐箣完磒ᜈ琜⽹㣑䂚⇹皆ⶣ昪墺棋ᯏ卛㔊孍འᅍ洇浯᲏ⷅ枆り歛َ॒磡䬨滇㒭䦶嘼枘ⶲ㎖ 槻ፖ᯺目⭃⽾㔅榗὿ឃෑ㙉巇⵻檌㗜㣽ᮓ䴔帽卖䖺䞄娉♹⡿㹳嵎Ꮩ漏᮶氪偍榶䋺嶈㸂圝崾痍̌乖⦇繅涛㡵敳╿疅⶷晷巎涛Ⳏ燒܊殙㔏㨒殗Ͽ涃帝៯娎櫻অ㕙直޸㜾㉝店ᶹ㮝⇂瘼夬栞福⍺⛲寄畏㿑瞶_㺘䆩督徼正✎⡗廆毁椀ឺ烲淾䄛䶤䬩୍⼻૷仝㻹午 帝晗ዋ垊喱ᛇ外縋娍䗘圌䮽瑷〽簊䩼㪐帍㙡淶砓竌㵘㳩篭⶿㷣伇㷿➆涹矸㵡翻儿毸嬘篸Ὣ㮣泗硞᎐凂ิ㡤殳執祘ᾀݢ侅㍣圖惿ē᫝瘠忡㎦⁏ࡷᆹբ皨殊⸶㑍䆊⺦ௐ庯䤫ᰤ僑冺୼ᒁ㫎䩮ٕᚐ⌍㮶┩Ⴋ欸䣜㝣䘴⽌ᝂ甶ੋ㨩⋸砓⯖罧ᢏ⋗܍㎦⿠禝痖䡙䤂搁ဏ巉⍋弼哟燮ߙ⸀瓤䮮⦿侔⷟㞟宺曛ᡦ゜绦笭氶㰳眻ၝ徃䏳瞀㩑甋Ế႕᧮䮗浸礍䘯ɸ纜㎧ཆ㪑窇癮ࢗᨏ寣‛㵽甆㓾䚒㼵嚊娩瀭Ⴟ⡞篌綗ಓ㽥廮٘ᴃҾປᰁ欛缏䲔ᇠ畂Ṽ疭森瀏夜继࿿婆樇㥗撝擢䎫ṳ䀝䫯坜殘තཡ嬡怷涾璒樛㮼Ჶ墓彗䝟ৌ搄ྖ㳑憛ࠍ⺜盲歏漧圝眷㣛庅玧晍ᵁ篧ℎے㣦枬滲疑偎㞶涆⧘矡㬆羇Ẍ妑㻹㸜᱂秫婗杛▍珧瘾墽≧㯗捖竢⸿涷㘝僯綎羃玿཈㭰揃⿭纓◮䌦洌璋䑎浚➋巖᝹㯵縷എᆕ昀朷ἒ皫寎椪残ఛ云㮶暇֏䖖猅㯻೚獋埯痹殎䐍ྐྵ幵悊㚍喜槠枎救㜆䝯曽濷䏍氕㢭烷紬ᅒ䘌㞂ῂ祍修磾ង⯴漑䀔⍗࿖ὗ᎑៫潌琄纖䉼✟旐砞㨕禓穾⮘㄁毬⳥㰻孶ෝ㯜ᮮ〚㩥沾戏ⲓ疚៿ẓ慓咮㛟偞擔澾㢕晗㞽▞⫤淖᳼簣問⁚㍁䐓㢸㫔ٛ狽墔ᇵ㞋島皍犗痝䌑寽漚㷕愗ጊᶗጎඊḪ猕䅖⧞㤐㰍尩㾰暋⬍翙᷵᧋ᳮ祫珇Ῐ俗凳珢峵爷浿↜㇢ࠌ峡綛呗相䬛淄ᾅ㣾瘛曧箑䏸堗崒礛彶㧝⤓䟹濊徽篷綌墆箴厁⸈磫囎屛刈珐澚㵙斯洌䶲㳼㟏屲箓劏៘樉᳻瀑㸽簋ֽ焔娇杽怆秃憏᩸ᗏ毶濈簭烧ᕞ䎙惩术ᶼ盻娯䟙壞ᯟ࿿㱓緻⯽伳㸆࿜䜮癭挗䊟戆柀庑廁搧⽽㾚એ督⣐睞竎咘➆䠅Ἇ伉浯潟儒琔㝆嵚牓剾ᣘ笒㷐徬繵哯⇼ԟ᧰余洝崛絛㚜嬓㶹毗屵矷旽Ě巷狀㿲摷筶ಜ䲇柭ᾭ㰊恏⁭玛気࿳枕せ缿㔸罚槂。结痷㵟埞ᐂǔṗ㑻漖◙ݰע䦙椢璥Ɨ䃜ឃ⒥ᾫ奃ቯᵇ僎⌢亐ঁ⠜溥٥䨟⇼ᚁ㾳匫⌨Ⲹ厱୔䚀᢫嬹䣒㞜憴ⷨ帳䥢㞚჏伛廠彁⨏ཱ缝Ⅼ୭݄瘗塞㣅碬帠㹘⻩敽䦳惔ㄧȰ老㩳暱ᙗᔎྺ伮⛉癥᜸䀦熧ᱰ狐竪巩勇㹝ث情ڬ༈哐ㅲℹԙ䍲䁼ዴ参ᘿᠩ Ä媠jҠ䖠䠬;K⍠ᷜ糠〣㭋㰴凲䢈ᘥ巤㺨堫夋ܫ潩罿㦖毵。洕练桿瞎䤖ޭ忸約緗盟㔜出ⶤ࿛睋䆎果㨞䫣㟽ط摡⑩䘑៲灲纘㍏礩猛硉⿂䣅ͷ獿涞佧埡彦絪ʏ䒠朚攲澪⧍磠᛿婳渘民簓㻜笏姎玓㼅៛京綻擯⣜啺氓㾨㷀片䕷䮘簎㯳彖㰻景䤘潀A૴Ɲ࿗ဋ䗐㉇繬ឹ匝ࢶ⾪ࢠ䓯籼斜琚堜罺紋硿溁䘝᠜徫㺨曏盟環ᰒ᮶俋搨㡱殟ဖሀ柑ۛ筋牏䷟ⓕ㓫罽帽㳪奮せ掅䶇ㇾ窌ᐘᖔ⼂滸㟊⪅绽啥砿ɯ浸՟⿂㔜猚砐ۥ俥⾱羓⡇簫簋睟渺᣿⧞㭡朘ʡ怌…濇做縡䀽磣ኗ慷䆏⩎仼㖙侓⡋添௏ཧ亟緑⦀㙁掉字ɾ〣叛尔挎῰Ꮄ來癴඄砭†߯᏶ᵂ¬⪋絅礟ӿ橢ᵟ㘡呹㠦တ⠸⁗⿑ã㻄ɫ箰ઠॠ㋟⸀ᨢ㘙栯怌垪校碝ₓ䃸䊤δༀ■ᩈ៹⨦㱗⠼俳₊㽍繚ʲ䏀༼䌠ઐഀ㗑Ħ紳ㅣ䁟㿖㽕㺦Г笸੏暀㌟ԡଝ否栫尀恐㜡嶑㺡䇼ژ༐Ⴧ俯ኮ䗝享䒓ဂ㞹ᯏÿ纞絍ᯩ㚺攙䫯ॎɝ䚉ῐ耂௪₟⼥滲㴀ٱ睃䰀㟱㾡㐢ㄧ䝄怳忴ႜ⃶␧粲Ըୟ檀∔ᤡ㌝ᤧ〒尋ぎ翝㽧ŀƼڀ̀౰⹰ឡ匴䌚尯䠌Ⲭて罀䇺ːӬ๭ƪ䉀嗰梢༦㱓䐷偁ၾĄ䇇籬ѿ烐ᖀ㭀嶡岣熢瘭昨⡐灧䄃䇅ȹ㮴ళ拿侷ᤖढ疛㠫吼䫯䟃⃗຤嶐碨࿻殻唗ᶾ橽榘╔帊ᶡ⁢缼帵巿催༼䖐ⱀ嵬⦢ᨚ昬ုᡕ⾹ქ䇟ϲࠜ૨᧐❀紡ၢ▩ᰭ䤠㡍悄Ⴓ䅵ᗉ״旄ᅐ㺰灡㮢庡椪≤硊႕惸䄳点ݠƄᛨ╀勡㾢欦Ⱞ爵⿫ゝ䂽䄢䏤⮢ऴተ㔀凖噝倘娫䧆翵炸朾䇕ϟ篴ࡍ䳷䬯㦾™䀥Жဂ緼₮组㳲箱爟ⴇ壘ӁԜ⠧堐⨼ⲡ䢎䃥㺿Ȭа໴ᇨ▀禡㵢¤礪ȷ摑䂀傷İ䍍ުམዟ夠磞ᣣ劥ᅇ䘿㡔墙㑅⇷ↃѤ᝴ᙪᅀ歁ᓢ㼥刯☱䡟⡦惣⇜䈼ںତᶜა呁⭣༸洪䶊ᷫ໎传慨䍡᧛㌗棠Ⲑ番弜㔻耔礃寻ࡻ༰Ȗ䳤Ա玼ᕍ塐撾≢羺䊑曅္⁻䩨憷σ҈඘ᆠ㙰瓡祣䶤太䠮摓墓ᐬ慷糈ކ໸ឰ㞀绡圢‡หਸ殺碊罻愡Џ٬ಜᣨ㨨嵬竢⼦欪渇忮るプ應䉟ی༜ᶀ㜟㇁翣Υദั㑔㡦䶓狮綠߀熼Ṁ㽯㏁䤼ඛ㰒㘊屝抷儗໪泺Ѯ瑫梗䠧ႁ庣沋稭䠷度᾿䰱㼅僅ߡૌᬤ⅐䚌索欘エ瘲⁋塷ჾ慖ЛҺࡂ⾸㡰瀱兣傥⼩ᘴ䁌⒄ऑ䄲⌃թৌႄ⟬∱ᕣ掳帬☶䉏䣂Ÿ⋟ߌਜ៸❐䄁ൂ暧ࢮ椴ⱞ᷒សẌʌ㫮ુ楀◰䌱”溧ᢩ䊈♡篋彇滀̑Ґࡄᙧ䊣پ㏣代⫄〇ᓼѹヴǶ⊅ۼજ჏䙨劁㥃涥Წ⤹籛塶ㄗᆟ䐙֙ఢቘ㐨啂峃٧䬫帼䉀੕ㄇ慆⎀慹ಌ᫊䘐稱ૃ⤥⪮愺牗ѱ儀↙䏜䔴৲᳘㈟᎞ℝᔦੳࠅ揨⮯པ↜ɑۑ૤᫰㊨忁滜㖛㮗ἁ緤᡺⣐成ʍ懕ਓไ⯈摈Ể╥⠅䤺埤㩛焑兎⊛י൲ሄ㵨睲䵂䁤䂭椵⑟⑺䃃ᄥ⍄䔵஢ᄔ㌴ñ䫢䴧ڨ㤺ᩇ⢇წ愦䎞䟵යᑘ㺈徱ർⰤࠔ⤀瑚⢪潭冋㵱复ഞ护⤗᱾ᱣ津㢩Դ㯤䞿ࣼ婇䈦⥐盛淣ᠫტᢼ㔪⃐灨䧰侧潺㹵Ⴡ惐垿曢埁᪨₝㥘樒憀ㆢⱱ❦㼆ᦹ禨喸⒎䆁ᕮ䒝洙ɣ唉㝭桟Ἢ↠㰰֣ఐᄬよ禈⟃⡧᤭㘷信⒒愊凪⊞䘁঺ᄟ䌭őᗂ䅤侑ᴻᳵ㞪̻眈䋉䟎࠯漴⎨央⪌ᑛ㢪Ή翢⟔¡廐ɽ㎦୘ᧆ䜐䝱⡃ュ攢嬴䙐羽壪儮扆䞝઺ᛄ₨寁止倚✭枍≟㢈⤄ℷ层䚷ંῠ㊭㞚潢宦㎖ࠎ᭸瑴㤄庁≮筨ஆᱻ幠煌ঃ奥䂭ᬺᡜ汢᣸᡹扞߹౟沟匨柱᫂ᣤ嶭昶癀䂠⢪䅾挢算෋潘㻏⌁瘃≥庖戉局璏僱ũ⎗䚽଀᪷夐梁睬䌤启༳⑒㱿⤔ᡓ挌䓻௠ნ㻸滁᱃¥ㆪἶ繰節⢮满⊈䕓মὤㄘ挱ᗢ䷦慖済M履㣮庩⍤窯眯澇剟㫶௜䏦䤬帺مᱤࣔ燦≓䚟ൊ᝜ↀ挑紂彦檬挿䉁呠ᣝ䅢䊡䑍์ᱢ⽈䖁砃ᛥ䲭由乞౯Ҵᇹ揈☟୦ဢ㠐挩沂䑦熭ᄿ牔ɶ礐৾描䜛୆‌で⿞ℂȤ+娽煬Ე圬਋⍀ؕ砂ፀ㰗㵼│⋂溨ʯ㩂撗⣞৯⌗狝༘ូ䀘擱䀲則爩グⱄ䑫⢿ŏ捅ןཁᄂ⋸斱䢢ඥ➪഻ṛ籡䂯凔Ꮇ䓉ൾᨄ㦤乑曂⃥⎔漷ѐ㾻径凄捰笪盺ჰ⭤玑䄢汤䢓渏♏㢙ᝈঔ⋀ࠗ࢞Ử⍈嗀㉣ф䶬炾機ᒈ┛ৰ揄䓝୊ᛸ⹄宩䌂Ṇ嶨ĺ慍ኒ焋র册█໿挬⻤摈䄲᧦沬傳ॉၪᣔ憮揱䙄人ᛜ㐰䲩ল摤䁯䈈兔殢჎䈈䶬☛ࣈ梹卤緎檂࢚ᒗ༎๔䮴瞊爎帗䐤琈ᚂ⊯⃞⬲Ņ⌭Ⴙٔ摯Ⓓ䇱ቕۖ૴ᙂ⥨盩枃㭇ቮ䍈ِ牸礖䦗⊢⑌䳥ּ⡤䁈▲ᣆၮ嬱Ջ灦攇ᄩጁ✷ઁᢪ⺈牉粃᥆堪⢳幑䱢㞆㈁⎀♥ਏ悢㙈噩➲ᕆ㢪咿旮揍㤓列捎䚾ॄᒇ̐椑囂Æ厬璹ॗ䊈ᔇ戀剻љహṂ㷤撩决⚥᪭碾䥆璔咲৒发♝ऩᝊⱄ珡恲䶥ᕭ㸺商੤䓚冾ᐖ➺ฒᝂ⚴䊩䫝奇঩⭂䏿ඡ┕庡搎✧ಙሃ姷☑䌲㻦笗䬏เも㤋兿჆⚂䆹᎐⺄潩✳絆Ძിॉ汱㣟充掸➊井᠂㢀绉⸳ᵥ煪抰ᅜቲࣜ⥋ጚ╰䮚ᎊ⮄巉س᫅㲭⒳啑㒛壺⦤掣❵痾᧠⵹᪩᮲Ϲ湫侏濻㡯笾⥏ቚ݉㗆沂㉔䂱猲缲㌒攴㙏犌㾂椽Ꮨ✤䡵ᤂ㾲⯱矂㑅ٯ傴䥟璅ᔜ槠捆⒎䭥ᐪ⯄燉ᷳ㟅憬嚱㕊ቷ磢⦧簯❢䲍Ị㻴䮉ᒲ݇孪Ჳ⍤ᱧ唓䨆局ݒ䦡ᶋ堤䚑懬筤焗Ἳ㑒㧎烋熬參䛴䥑᫬⇄厾売ᆥ⽩墾䕖㉨⃥⧏厵⟞久ᓜ⭔䣩㶲嫇䙨Ʋ䕘粞಻槆叚❆佒ᤐ⨔䐉籲≅庯ᆹ䵖ખ㓀ম劜䑾䰣ጾ䚸絉◝碥物窵婏檅ᢠ槺቗݀䡣᪢➐悖ヲ緄动崳棸䢞ӟ梼掎礓࢛涯乇㲨䖃⾚ᨵ䂬ᙞⱱ䐩ㅌᒴڄ瓇捌❦᳑傜啀ᳫ憁ᡠ䗊壂ᜊ捨夋ഇ溎佸彞牣⃚猒ᚺ䕑䚁唍槌㎨曌䮝ᮿ垬刉ᘃ烆佨医珢䒇墩᥵ʬ②䫕欕娬幉塒揆წ䬏克埈㾐楕̛䞜䠾ᴿ勤笉䣓卄࣪⚴⍗㩣扷凙打❅䧹Ṫ⦐梹䃔瓅乪圽⥉䪔Ԝ妈㰻䟠䷺ቶ㕬䔉㪃㳄僬䂶᭝ڜ璿䧚㊇砭ℾ᫚⦟ḹ曒䲅൬抲㕊檋ヿ燎ድ✬䣵ᵦ⪌勱塢⼘䃩඿敒牾ⴟˎ䌪╥अᕦ嗘䪹椔䝦⫩⢱ൂῄ缤煢∺撩ࣘႊ⮔妉插⒄夫ᶽ歂皑瓴姙匄撅䤖Ỽ㖈緶㜜㗦㹫场敆皑椹夯ጂ䞄䡪Ღ⍬樹ἃ˅༫䜰嵝ᑸ唕≪ͅ⠘䪋Ⴚ◌䐁篳岄屨⎻㕛窓㔋妙厈搶䷵᜺⾌孙ϒㆅ嫬熻䕃ભ㓴榕叙曃งᦖ⠔䃙䩲淇ר皱幍檝泂㇀㏑撜䱜ᘟ廘篹癲䔆ͭᲺ๐璈㒱给㏦撁䮻⣙冔庢᱓䧤ᣯ涽୚ງᲳ奿Ȼ␷੧៶⯤稉瘳璄⇩ᚾ之溌ⴇ榕䉘村䱳ᗮ⿼崩ᓓȅӭ䢸ⵆࢆⲬ㧻捄朄介ᅖ㟴穹࿓朆ᓯস࿽屿沥嚴率ⓝ䭻᝶㡋͙᳴ⵇ᧨䖾睜⺇峢ᦒ䏺曦⚑ᒶㄼ犙ᳲᓆ琲⊷⍊⪋᳙₩剙敧亷ᬾㄌ圹ᾓ䦦Ꮽኰፁ檁ࣇ⥂㐄Ⓖ侕៎㈌扁婃㱤奪䆷ŉ⫑㲲䥚዇ٔ囗ᮨ⊼狹㑓簄櫭ᢷ⽂මᴘ樃珹擡༗ᬮ㈴澙斒Ȅ߭䴼ཏ౫ᳶ秏牅晧䪷᜾㈔秉乒猅睯璵՜癯紞禢㍷朩䤯ᬊ㎜價硢㰄⹩掴㝀繡ⳃ禤玪⠂䵏ᖎ㲔䖙疍㨅ぬስ䍏ʆ洂ⰲ劖攅ଷሡ㷜歹伒ӆ䣫䤸归䙵沤⥣珜▉ཿᩞ㠢䔙砒各⁋䨣ᝍ灺儙秼ଯ☗下᠞⯤䛙愪禙㭪於᭝䁠᳜秏㉭曃䩏ᱡ㎴滙Ỳ䩘⡍⾅⭚䆊⢽᦯拷➣䣮ᙁト䒥㤫痄ᑌ⁴僙ƃ⣁㦊੻斧䳽᩺⏜煱樒倶⑉䁱歍ᩯ̞ᥴ㐘ᓓ၈᪡〢奡䴒玆㇩亿浟໊Ⴃֆ犬ូ喫榇䆌唉ڂ㠅⧭掴ᕖ亚泱⦚㏵࣎䬫ᥨⷄ梥㠒丷䁉㡱絁ŷ璵㨜犂៸ᘿ᧎⎤絥倫ķ景ㆲࣖ㹸⌎禉叟旔⸟ᨁ〔嬙㐫樴痬儲䣙ަ検䧒㌫斄⡳᪞㧀稙ࡹ佄౭容ポ㎰ᲸǱ卡曛候ᙞ㇢呑末 ᆬ䑴浄穪ᲡԠ੽┠Ⱀ嶚ⶢ攙瀫㐇⑍⨵ⴻ䙫⊾㦳રᓏ䶍‚⟂䜙䮸┇㟮桵⽍ᅹ⎜㧆猻䒿䥀嘢Ⳝ峹猫ᇥ慊榼ᕆ憃⒦秙ᅺ䁤獧淬⬫⽑ࡍീ㳬ଵ㍅僑ᾗᧄ綴ピ䲓៰崫ஹ帵權ဢ㉹獘⋗䴅䂊挭氙䬇捂䡌佞ᩍ煂ඩ呼㙏⪅抦䗷઺᛼⧮ᅑ㿼䡅忳ᤷ䜯ᜱ㏫Ⅴԗ䥜⎛䠇䭸值㹬椉抒将䱋汱⭒幱⋝熘ఏ暁䤵Ꮓ䨘庱ᥫ紷塊ѽ捋噲崀┾ୡᕂⲏ枖㯔啚佲柉⹬຺᫲ᯟ唃┶狙►ⲽῑ㿰嗅硫⨉䩌㾹໠䥵傍妲䬌ᓟ䫘刪✂籹⸫砧湋玸磐㺁勔㤺୪晔ਬ夕廼痩リⷙ੬決䓒溉ᴒ娈ሮᔈ⫐巆⧼濩巓亶㹏ࡿᓟ᥼᳅╩珝ᛊ⽸廉㦈嚙泒步⡉ⱳ፜䱹㋣խ䮬ᐦ⽉ᾱ⹒垑汫ćのκ㣇箳⒰l犸ᚧ䢐孉㝒儅嫲歆太ᙾ棄妟紏֓ஜើ⦔嘑⎢撥循㙦摈⩺ᅕ冒匑斊爤ᛈ⺜冾㴼䤎䬃サⵉ弰ᵕㅲ犭ऱ䬄㧡䭞ᙛ䷒祙໪嘄惉ᝋ䓇奵棧╤ጚᐮⲈ则◢拙䶲u䥮⡶᥇扤኱؏ૂ散䠸嶠⠂䴙斲㾷݌䊷㳊ㅯ匕㨀䪜ᖡ⣌岱㭜乹秪↵惏⢻㥑տ孬∐㍰嚎⣔奡㍬漅ᨫ皶ޯ偺⑔ᙳ❉◂琛ᙑⶔ壨㒪椅☓儵勭䑸Ⴭ䉢⌇燚⨢᠉⺂兺㢂嬵羫ٵ㣉⩴ˌ敨૫ᔣᴤ嚊⫠唥❲渙㵪稶ᅋ⩽᭛ᅴ㶏妒⩏䕿䣢崥✲犅娪ၛ乌㖸⋏▛狗◮⫼ᖚⳂ嵑ⴔ吅佊ѷ棈箺䫐㥧状ᔮ⯋⟑⻜傶₄晵ੋ䰄❏㥷拔շ䪥䘃劶ᖩ熛᝹㪛΅ᗫᆴ䯫≶⃜幭崘昞⮪ᓺ⯉᭶⅊恎䪫枦婮䩲䫆敺⪣ᗟ䭼᚞䯊劅⨂妵ឫ樅ᵈ⵱ཉ䕻೯ٿ䬊㊬⸸俚◪怵享ά手➲᝜妋⫪敚㴜嚭䠪嵮㣼灵䧫ⅶ坊綶⥘⁴⫪䥫㍦坺⨍果㹊檵竒䥷汋抳䳚㱬Ხᕊ厊單⻪句㨂幵垪⾷⇈幻ۓ乹⬅⇰୊埫䧜庺㏲竵㸫♵㩊劲὞ㅦ̕族縕柟灜ር㏟㺥俋䠅䋍ᒿ婒ᕰ欈啃⩾喭⪆卮㻄硕笒㍶㊬楰ϫᥫʸ㔿持啵⡌堩Ⓔ剕竊湴⧎海㫍溁⫖秥⮨嗚ⷦ儲⒂䅕堪痄ᗏᅴ囃㖉㊪㔾⯱吩⢚儥⫒絕䝣䃵京簈㽍䪒጖㖇狪晿䠦嶞⠺嘵឵嶷梕發惚斞櫻ᖀ剶咻⥅ᯡ㕼嗵⊉崷磍浹囕䆖嫙◅Ⰼ嘃⴨墍㱂燕⍊ㇴ㩏፽㫒䶍ଊ㕰䯃ᘦ⢖剬㝢坵澝䲘㙋畵壔䆋㌙ᘍ䮙啝䷠偍▸揙ℊᮆਲ珂䟧仚Ὓ帢᦬曤瓁◩㪲璬俜洩ౡ㒲慢碓ጉ㇌䪘⢫ౠÝ㮲仚⚜粶糨੹⧣俖壁┶瑢旭⧲埕Ⲥ堥ቊ⭴㵍᭼㋌䶆檤ᘅ㷜呥⺼ᴕ㷚懙伋砶⛭究曛疘⫿啞䌾咗ࡘ棅㌪屵↊碷ワ慷⣙ᶔ嬙⦙䬅哒ໞ崽⩂帕஋ቶ῍孻䣋⦒䒽旵正ផ⿽扚⤪泹ⰻʹㅎൽ峁᥸۩嗢毆埉⩓䆹⭪擕儋柴໋䖰䇔百㪴ෑ欫圮亀ᔝ䀚礆櫪ᛙ炏ॴᵜᥱ匂െ䩬៑༖壖㟺录➋㟦䩏û䋖慿㋓痱犜恰䤁吜⮦䏥撒桕碈想⛍喐䫙敪⭤㙎⢲岃㇒䎕曫旴㝏ၱ⇟皎ێ敘⪛呴⿁壮┚渹ᘺ婔壪幸⛚啹଄ദᩳ擱䧂墽⃊氅≊槶痈板囑斔⃲ᔷ⮱呕Ⳗ哵㽊䙩宊㹴ử㽻彝經嬗嗎権斯之ᵃㆂ浑翋牔拋筽⇁繴櫚⹰ᰆ哠櫦卍␜籕墳ࣶ濉烿㻈嵺嫫樞᭘架䯥Ვ㎳ʙẻ秴Ὁ⡵䧚浫⫳൓䯐㑒䫁嵆⿗㠕∫㿴㧍䥷充嶚૖疥᩶旿䢺壳㚦檅冋䵇䗌ᾂ໓⍨曹㗡ᨫ០⨤婭⿆冭⟐৷᫉䓹䛍祩⪤䶃᭸呵⪒動⨆拕庺׷窏䝼⻚፮⛥䶖檾垊ⱱ怍▃ߵ旫痵⒊䙳ᇉ掀۬▄峿圊⮚嬼㕦枭ݫ䱖溌䡳凁玆儝෥䬬㙞⪩娓㨦汭唋ិ叏糾⫖⺖㫑䔪珉㟾ⷅ孓㚂癭縻ᡗ῍篍䃌٠咲䕎樨ᗛ⬚徃ⶒ妭㲫乔秌僴ۑᥨ卐㔰ᬈᘗ⢀尃⍺卍䗋㽗ᛊ瓿Ⴭ㕹嫴ඔ媤ᑒ涉忋ⱚ勵㭊泖㏈᭴ט殊欟斆孾㝨䠵当ⸯᦕ䱺瓵䖈ᮿ䗒⭩✉ⶅᮠᑴ棥啳ㅶ癍᜻ᚷ檎⥽ネ⍩ᚭඍ᪞㔋⩕寃㸔婭斊燷序᥽╍煭囶ก氘⑚橩堫╆撕泻曶㶏䑽痆ஏ固㘓ോ囃፹叠⎆祭ኌ㆘䖍汻ು╥䋫ฎᩕ㕆歲巋㒖㕥☺⧕ஈӷ㵞΅ᚱ凵寭㔧䭦叕Ⰶ硑㓻煖يᵰ׃䮓囬清⌷㒚瀅坻㖖䎍㇙⚴⯈۰曏㺀⪺瘝㋨棂⾵堣㲻ᨵ畒畖ᆈ㓷㓓⮂⪶䷇歳㗤榅庵㉚位湊ᥔډ⻾囂煹᛹秃᪦ᙚ湩嗾ⴊ磥䏻惕庋㾣㫀宂⌐ᗄᰒ㑂毥尷夆偵劺ᷗ䎊盲⇇実䎎㕞毿㠁瀆屳ザ䴭濺瑕䞏榰ỒᎦἱ畸糧噡㝾奝⸫ඹ⪰ឧ柍ມ⟥䥮❖○氍偓猓ᗝ▿ǚઽ᫧矈㡢ᓗ俘勋䶮㔈坮毙姳㾖竞ၛ⹶玉當⹚㥼ᛊᄥ᪐ᔴ湱啋Ⱊ䡵 狔绌獻姆卡⋞⦧᭾圦梃媓⦮獭剻翗ᦎ捷᷈浭狄ഴ㏘㛁濝庡㇖䋍斺㨆ވ⹾姖枆望ᵍ挤㓉仠掫⸄抭㕻Ộ㲏Ḃᛛ据㕦ല櫇㞜栣倷⡆偽櫋焆䆎䳷旐䆖峸⶙᪁ᘁ殓唈ギ帍䋒љ䴕䶴毆᥼䚷ᶠ機㑆氮垷⨜摕泫浕悈嗳仆禕⺻痕㩂㖦湙ᔷ⦆澵ᛚᚕຍ廿䇖嵤⽾嘈尚坢Ⰻ哋㪮䇭ේҖˍ垴槉⮥會旚嫀瘙桕庻╔敽䞺⢔暎兹㗐⭿盍Ḅ婭☋⫍ᯛ㋖䯍傻↗䊊兲䃖當崒ሀ⮚百潓幋㨌涅淚ᆔⓐ筽壋涓仍旎ᮂ圭淫唿䠖澽Ὶ゗溉㷹呍睽⻨䶿㰋㝺测怇⏆䒥翚㏕㙌䳺㗌஛溨㶸㪍团槣峷✦櫭⬺খ姊◿寑嵠欆痧㮊㚽桧函㺮淅漋⎗予ᗼ瘩庉狭ᷔ笾皎溛南⑆纽䯋㱕玌೻棁瞍団⸖嬀瞶氧墧⁔ྙ犛ஔ晉ỹϊ㦟勭֋㬙矦样廻ㅎ枍圽䡷ᓪ獺㏃ខཁ巚୎疼淰洞⩺擽洺┗㘌㳻埝፪嬐Ḕ嫞瘘溣奎㖶秝㈵瞏仴╖澘Ố╾孯㔪漇內㇕㱝䃻枔ঌ䆺හ䞒㪨洧㬼㘝⫃奏╶噽俻猗爎ㇷ橠㕃ˬ故㯷㖵濇嵗⮶兕級㥶凎⟽⟛瞚庳㵯㬮圚᜹墬㧂礝ᒋ൵ఌ㯷瓉ᆌỡٍ宾䢛棨呏㯾泮Ớ昗ά䛼嗛ྛ廁浤娵瞧漻夿⎖怽೻㨕㎊䳶௝佷䋉緥窇瘯毇啗⍞眍登娕ȍ槼⛞㝧纪㶥稽畣湻庛㌢渽㞛渕完Ὼ䗝浶曄৚቏摫栻僃㚮疙箓∗㴎巴埊栤眂嵗ᮭ眶毕儽◶咕傚㓕渍敽翓㽤滇縅㬠๏槽删櫾悀緳爔玏毾䏊୵嚳ോ㭬矕⻈Ḋま娣奺⌔᲋竰ǀᾌ㚰൘穣眼⪭ᡄ㯲ҝ憻㾔甍㿰㷝罸ẩ絻⩀甬歯冝〆暝⚚琇č⿶ϒ୵媿縗⭫盅濔៟℣㒣侚䠖䤉篾⏍想亶緘ڈ盕桀㫖⍡嵙弊㸕⼓ㇲⓊᏈୡ㪜挺⏻␃呯䚚悽⭰䡸翡൨廙⻐὜五䪐宄᧶ʃٮ䫑渋ⴚ⑴紮搷扗䐺䍧氂∭♈㉒䍨᳆寓⺘䷗㔆ϳ湊ᙹ䐺燒ჲė಴㜠ᩡ㑃⌤搼ඥཧ殔᣷偦ೠ圑ક̵᳣㐡ἁ滔䭮៺瑃僥䌺ヅʦϾև⑖氬෸䮥唡䶧䯸޸澊暟䦚๢⠈㦡ႁ䦴憧⬭䘺ᮩᢄ焝ᴐ䓟䈄⊝Ġୂਈଽゼ䒶划猿࢓࿂↪┾傺ഄᣓ᥎嫬容⊦⍱გᨣ䢔❲笑ᵋ樤甁ㅤ㉰桥✕犧犗㙦呛焻⡑䰩䄕ޢ晔᧤㜈ڊ䔰ⵠ⥁剧堈䀥籒ぼ䃉ț囤ᴤ㇧㋄᜽⒦催焾䆆篨ⲍጔ䏸䛅ł᷶ὂඨ⹣⪝礮峬ᑝᒃ㵩➒䎔B⃣Гᱨᑐ⇐Ⅻ䩓ᵤό⒛栻࠱䩈Õ෎䮼䗩⋊ڌ廙ဂ᫦㡗ᯠᯇ⇀溔奉͠ സ᭸૤柘Ǒ夹刢⤷ဤḼ⤋瀾ᮺ᪤█歞ස㶐皯ഈ㩗५僤漼呎䝒䏚ᵲਈ毊㟃咡㺬‧穗妫㍍ᆴ棩Ⴠ˄䜔ྟ䵤⹨乧څ䥍ཷ撖橂凴䐐䘵౒⭓᥌⥽ⳃ妃沷フ個䒒࿏ዙ᷐糊ഋ࢈㸈Ꮡ䭣㬪ᐱ㠏昆珪லቬ傛懚悠ऀ䲶֠⍡㡀民倿ូ㠴∌檔䘫ശ᭚Μຠݰᦸ☠正ⱐ㍈㵱䳾⎰䞍⊖ᰴ㦆⪚欕仦ⱈ'獖ᵢ洆㌱䉃埦䫧㴠橑墢ဵ⁚Rᐠ䴡ḕb乁睃牪㤚浦繗塅恮幂䚅櫞ι嫃റ幣㛧ንಆ䧳⒖砱䁘恱⇚ᡊ߬ɤぃᕧ™¼቟沐ቒ䙵搘ႸĤ䝌㆘狑戠ཡ湃⬦幜⠨挣燌⏙⁸⢩澁♇㪿㮃̹㏀点ᪧ䊀䓼B᏷戅碆❂㕐䪩徃⎕ὠ∥碯⊁C৐Ꮴ䫙༯⨄㻤糤✳桇☀䒇燰䒓ᄄ刂䁥⇰他ᢳ埤搘ҳ㜰㘠㊧䔡択⓹ਃひ✨䲀ق㈄烀⊳儵䩬㔻⥑劏ȶ䧦l➡ฯⵄ劳䣤↳捡䙭抖奓抜攁⇉Ĝ⛌䳨ᮄ搑䡞䊧奭㬺ⲣ'㰤PZŀⅠ۞રᯘ≠䩰媠摇㤭犆┏䧙፾⅜䵣璀Ȥͱ暳ডᅯᒅՓ劄ࣥ㇘卵ဲ䵅ṁ⡴硱甕ᦕլ塶敓䪈┚ᆱᏋ樶䴵Ḝ㌄痨᮳⍇繭㨣㢪⪜唅⨊叕⠊䳆Ԓ㗸ੰ㸳὆繯媸՜咔㠷⨊፦疚乑ᠺㅐᵩ僳ᣆ悮㤏൝ⲅ⌢䂯᧜☱෍ᦁ†಴೻燠㻫氒亪ἦ㻔皒Р❠㽂㲾ਬအ⠨瀠Ċ篱㶠㪹癖咉瓯懳䡹ႊ཈朑লᶰ㪨嶃⊷檕'ڍ核ᄃ⁸ï䃠Ӝڔ漉剨٧䖭᤾留ⴺ 橸盍ܖ嬸㙖栉啑䁤旧≂ᴡ倷砻䀿恞⇺粓磫ᢰฬ扠⿀㾡༔㺐曧砱噙吭㢒暭hݼ଄ቐྀㄑ嫮嚅Ⰱ‣⿚妬ᵂ䍔ʮ୘㩘繞ビխ֛ୂ穚䖥㣴妩õ俫ᡖ㓌敹嫓≠㯣ㆹ㪧✷烹।䀪䄊ˤɺ٘㍹唜涆笂疺䨯嚇ᾱ姊叆李掻ᤩ䦌竹兀။盭㰪娪ຊ塘㧣惵◃仧ᾮ㽾ᴑ汳梼啀怡爮䨺夜䑘㎗䜁ുᤄ圬斥 ὞现暼杣ᡈ㩈悙籓劁࣯ᆻ嵚䚚硆᧐玶我Ͻᣑ侬敩慓䪡䓮樺ፑ⚊䴊伏℃栉䳏ʆ㶠ᖹ捳糧ᳯ眽ร暘‿ᨂⰢ暽伙憖㫳妷⠄྆䭱㶻⹓皖ⴟ姥㎲'介ὶゼ慏ᛓᶆ竬ᖼ᭓㐸洖㨚⣙杶搇᧖㉀磙悃㾦࿯侲㽘叶䞲቗猹塟䴞Ȗ㠌懨㠫▇翯νᝐ庋娤㨊匑ŲƸǰܼ炲畬䔆簓Ꮈ籪亝᳤׈୊粓䱂➡㡼槊别㈷旬硄僐出䌍ؚ஛儩ᒴ猚㤤槙䮓淁偯摧ཙ溑Ӭ榮☃曡䴯Ḳ㝈瑩冨ࢆ㾬ᆺ⍜䨪汒禿ᦵٕ䟣熀࿴愚綬䣇έ崠䍜潌օ戔௽ۣხᮡ柟Ւྀ叱cẋ傸༪䁃瑵䳬兌Ԭ᱓塣ⓞ碣ḛ绔Ⰾ廹㏖֕䜑൦㯰ཅ榲椇㬡䘝Ꮪ渗瀺⋾嗖罷㺿ᵧ淺౮Ე㼇媑䐠姦ẘ㎆磟䰷挅ゟ୕⌢⼤天䨲戥䒄䔛㙗洺⑳柔憐䚡⼑㯜໨ᯓ彀樖債棻摖》䛼䂝⃾犳䕺ِाⰾ㔂斗㟆ၝ圭懴䊡熇⮴繺䯉၃⁞䇋妸㧅䉄㚷慍м䓖႞ô㚸嵂⭛ᘬ嵠ㄝ⻦棫ݚ㭖㉾⡕ᦕℕ练䖓᝔ཛ䥞⪢痹⣾圷熮惦泝⦗㌕ిଧ᜺〜ख़㈲抠秫ࡺቔ尿࡛榎ྚ漉㵕ᏺ睃洋刈㩏㾣ಷ㷕皋㻵្彽໣䎾㫟㒮櫵崰綦㌳܇⁻᮹丠冔晨ௐ䝴⻏⢦㿼步狳ᴷ⯶޸ᣙẈ挂秱Æᙊళ᳉涂祮绨㬶ڬᱻ巴矃儌㇇⍋ৡ⹭砄䟒绅懫ࠦ望慽㓘䖉烤▿㹱៎ⳛ池㋓㰅墵Ⓑ疶⹾㳝዗潶Ȃ⮸簛㖂⭰㎟ㆮ䵋ʛ䕏嶩㣔㫹⧐㜭⯜哕ⵢ寉㌪椅绋沨䅎乺᫑榄櫽㬅⯸㫯瞅ᄐ㖣嫞绅硋桔ᵹἽ淀ᄛ昔嵊ا㗘標㋅㢡䝚▶䫏䜿竞巶寋஀欻啣ⷽ䚥㠂牕䔡ͷ⮁乾᫑㦔櫵旣污剑ⵀᷩ㫂ⱦ巋延㧎帕ἷ矐ყ昌䭷箣皚嬓帊沎瀍㒒㗏䜔泙䔡嫡浆毱灻ⱔ宍㦀⏕斈⻷燌筼⛞Ა▚ᗽ絷嬽垅桞ᱧ⯾澣ᐛᕗ⌋ჸⶓ猑㘞㶫埉⼲洽坪疮瑳癛穭౦㋚溚磲䘜㹢䚉ᗈ廢桜椫ව呦䭬タ奐䒐㕂ඩ猲囅⼒݄㰂འ⸻俇䂎⼸䉘冈㔦ඵ௳❷埁墴㰂ႊ㜠⑖勤僼繘⢎䛬ᇇ፰緬⿨䇣㕠ҹ粨籖㲍⊾䣔⎕䓩ූ⯌㛀濾᭪㩈籭䬪ᚇ岣怡䘫䪄㴜凱⎒㘴溁嫑΂໤ఠܰ⎀䠦㢥㰧䠴йĈƀʗă㌯孰ⶨཱ嘢漡䀤嚹峦碍ₐ灢䱬ӆ㳃๰➻㝗ʏ䂻楜⎍崓䨙ᬭ♈泡嵾囆應䬪字⥁ᗃ狔掆೬嵈尖㙣₉庠ܘ᫤ⶨ笱ใ瓻ㄢ焨曬摳ᯥ䄢佣矒jᐐ࿀䳁册䍤㧙帥朎笄䁮㜊⏙徱ਆ湰㞻䉖ၬ䃸ீ஑᛬ⶰ孠未ക幫㋢䇼㿰ᥦ祮䞹䯂ᮋ⓲凋ᮅ㜦濺ۋ㴆硄ྃ⥷ὠ堢潓焣曷䶿ऍ㜜沩岛曪檍䒻⼇れಂ᷒慠䩑偪惦䁉Ɖᩳㆨ繍䝅䯗垎滼懛ᮆ曥ⷄ嬫㚄U宧Ǧ揈⮻䷗䶏㛿ⷛ宄㔃㧋揄㞾淠Ǜ㧘კ盀䬠࡮⣺扝ޖ໢y᯺䅃Ǟ֫㞄禭檻䲗夏չ稪⮃盽䶧᭟㚊潍嶳嫖技㫻⷗ⶌ相㋝窇䤈䷪ા䃽ำ客㦠ऽ桻Ⱨ洍ㇼ㙒慟企ḛ孋⛑ిط㜖撽淈秗ᣰ⧺ⷔ⮋࠺秷傔瞡汓崧㓮癥摛㙶ጌ৺ሥĻ仩淵痚癙渫心Ϳ六爻岗ྏプᯖ䀳尳䨗孒睞澳帛㕮敱䵛ₗ䒢槽碡ⰼ܊帕⁀皜漉ἧグ愍孛ᑱ眏໺狗枒Ἔ僋Ꮏၽ࿆̻㳆睥啨䔖敯⛼㯝ឞ≌工孚䈌ⶭ䘀΀⹰ᗻ㘰溠㦼ᙘ撏႔壉଺䞞涛巡৔֘࿛㩇Âၡ䚠ྟ⡆偆篍砄℞؏㘎栐➛ቦڠ䄨ߗ瞛㐤緁⤙⋝潁Ǿ݈ᾁ箛ϰ縍屡䥚徎滬〭㭠㙚漱弯㤥䍝犛㜰ऌ秿痚ᒐ缚᷋ጰƈ℃弻㋆晽㘛ⴖ⸃઒㯛侅滵⸙㬥瘵ⴷ岠෼ᓝ奈忠⽂眾埓㸤㈽㷽疋㞜⃕嵿㼰ເ⹠ᾖ愌墽൝垒䋃縘㬴䅯浩墟㎞斥ӛ㤗㠎叾ᯚ䤿Ǳ᷷簅㛩沟宗㸞璀〛戡耏䯺㺝䊸␭ऀ๊㣝ᠯ㝊௽攛Яᬎ㫹ₙ˯ǥ师篨瘱ന㪯㋢叠ছ㌗␠司㷑ᮃ䥴䏟筒໅潹店ㅡ簍唧檇竤翾䢐đቝᇊ筼暋涠㵪ǈ稣埛!勑Ƃʲδʀເ≠㥡⤢ሦ䝓倣㼕䀵烺㠂ǚᧃɞ焣捋灧簎ᩢ⢗℅⇿ⷌުྫ潈㿰狢䌠㛃冖ˍㄿ䒙䎃䛩ⷕࠒᇹ瀊ԔȪ޽䛃▉ឡ橠俓⮋漘ⷍ篞႗䇠ݑ२ᄽ欛堀犢籛崥瞓⠵ၟ烋矄⏡Ƣ>爣楓嘗⽁岠ߐ暐凴Yℏ䅷沙ד㨈ҝ犬奰⠣哺篑ㄛ㻰䷽簛㙬晰全獐䔝凛撯ુⲼ㍐䤊滽緔箨ȖỄ㸄庱泍噧宝㤾櫸唀⤗攊緁¦䁭竏墏〾狃畧媯┼氢מ⤙⍝⏦䝫䅪ᾊʠࠑ纁㛀皗₿婙堩Ԍৼ瑙䟡㘣汬㬢໱翤ᝧ弰ⴿ啥䢝椕㼗䑡䝋憦Ậ㱇㒩掐♰⦯Ⰾᙞߜ᪉Ǥ᷶㮰⵮Ẍ㣠緑愱槧ᘴ☘捤⒙䊋छᏓ䝻橎Ლ䋘玱牐ṧ帋眽੝篒⤐㇨Ꮨ⟨俎䆛帰ಈ໰㷛䩡媭㯺♕劐㇯搙䠏໊Ἲǈ絑繤G娖Ȍ㩘Ҡྗ㱖塏㭎♒䁲㨯〱禽吳㙶㲾ᥝ咓ཱྀ࣯Ꮆੈ僉懨㬷エ毳䏛栖䭁徤䄥爦ȳ揬_ᇠԎ܈殦㮐氠媠瀡缮അ燻ࡢd䆃ᴆެ紘॓犈ᓯᆾ•怩〮໽⡨悑仸䉶Ǭ粢沣䖀䪷䷭⻻ᕖⰸ⨍揂⌳H後置淓啓⢜ᄢ䈣炟玂۴㐏⟐䜑ϠΔ硰翳惛䣡䐡❙窔䤁࣬珙杪䞣᷀Ԭ窠ธ҇㈡䮾㍜ᒯഁ✎㎭柯หḓᵌ繹敔ᖇ擯ᮾ単Ĥⴄ娛偒杹之ᷠӜ甊ݝ壨᧧疾㊣$洄⧥❯傽仵澖㾗㖜翓伛㷗䠾摝ᇔ崚᧱ဦ束于ᶮ㮠ř瑱䰷⪐ⱈഥ憯ᴋ䧢ᇬៃ㚆湶㳐༴Ṁᓀ⚠≤㝞弩〹ဪ䎰呦ㄆ䆀ղఊᖓ笇扡垼ଢ଼䆖㴉稛傂º儤⼖ՠఄ疘㜷刡⦃獞溑持稙珯䢩倕沷犜灅悴㎨Ṏ庁䓛⚚㴒◷௪枺像Ἶ㻼籀୰㸇巯罁㓚⚖紃ᇧ珚杒Ȁ弞㦌獤瀫悛ڗ涼䃞Ħ̙㇤௺✡㜐彭廒碥扈਷ᦔ幾׹丫怣䘇Ᏼᮥޢ彎㲗㡥碫椷牏Ȿ⣞冟儖䗶塋惺悸彮ͼ矬౓嬷煎⎽೚⦛挄9㨞៤䄤帵㥲箵浓䒷ˏ侼ཝ䦕䀯㧹⢒坙㞴庩㫊組͓搇⛎ឿ㓛暑欐姡䰉寕⾚庹䀄箊ᛓ伐⿯඼湛⨨ޞ日䏇ᝥ㜛ᰮ㤳〶牋䒷὏䶽ჟ禑擃㘚ோፌ曘䁺㪠ݙ汋幛ᦔ䝿㞡娩⤔痤䰈坏亨峠ł癥硿Էⵠ䥿䯸⺧⌍ᘃఇレ⿒崾㫼絵罋睷羱価૙ᖞ㰥嘐䯪埚⹡峦㬦翙晫惁䛏煃㞤⦚欄◮䰀㞽⽘崕㥒皪ᕫ渇⇎嵽ⓙ㺝匌旹ⷩ埳⸰彖㮺無篓垇嗡乿᤽㦛玔Ἐᆠ孷⹮彎㫺猺࿫梧䊦㳼滝㤥ᴅ䊹ぢ將⺍永撶瀹瓁巨䳎Ɀ৙溔䜎嗬䮼㝗俳 㹒煭焓欷碎⓿୞ඖ圔㘕㐗杔滌從㧒热耓南⁎⳿ᛟ㎒྆䧢↠宒漀彻㸒秐ឋ瘶ྎⱈ♜啐℞∝綮□漸⇝妪紕湋寷ӎὼ棞続䬁䗩ⱚ偪漡尻㷦竍紓䑗ʐ僿᫜掛ܝ嘁富瞺⸳ᶜ㦁ᚭ稻䆗ࢎ烾㏟⦒ᬐ丆害林乭徳㶜繕繤◗纏㙾咿宐猘׳寵垰⸢澧㤶෽枋僗呎ᮡϜ窚爾䙐㯿➳伇屈媒〭稤ၗⶎ㕾䷞䦛⤉巾䮱〭漕崳㠺翅磻套匏淿৿ᦕ漋渝ᯯ㬫⿖浍㵑㋕簫杗乚偽奸支ἕ捍管㝞潇峫匞相ᢍ绞ࠠ⃁仜Იℋऔ䐼ᤀ‎带㹎ڽ綛䚗丏⃿䧟喗弍◡簍睧潐㴻㱒玣猛䶇修囼曛徜垀״ϧ睝俜擟㮒眝施䁻ᠾ恞⌣玛缅灟篾㬨䞸㷠硚簂Ᏸ᥈〡▣․寘掚滢䏻㮾຤㹆ᾶ瞨糍揷壏⽾尯㶕⌁ḕп埩湒岦㽮狍殛皗ṏ㧿䡻ᖝ⼍嗾޲眤滫尳䁞ॽ罛傷ᬎ䗽毞愖漏嗦簆矄溕徆㳆燽拫哷刾瓽罝㚔ء淳篾柮濉Ḥ㾞緭橧炯⡮㿽䢛羛瀷淡䘡ྈǄ㲨筗㘠ݤЯㄾ䜽䋼攜䈪ᗢߥ㟺ᾰ㼈筡穽挧罷挏痾࢙㤒䈍揹箯࿯亨㱻㥁緽盻息ࠏ๼梚㐇∃下寎㝣倈憄糺绣抛圯憏祜媻焜冲9Ю➰ṣ弼㮹笠ጭ嬗᫠敞ᇟℑ圊吃䠓眶὏Ἄ競窝悧环㇎埿⧛㔞戃叽䯊࿽ό帔禖焳熧儇ᖾԃ䟜஑ᨔ⣻柀埉ὢ幌籾穈爨Ⅿ֎⋁႘洐ᬏ⏥➽俎‗怌緶碓瘷媷ᜏ烞㲟ᴜ−昛⠛瞗ḧ彟㬩獂羣䠗䨵䃜ⓚ撐䨜㧠ߝ垟Ẇ㺄㲬ॸ᪇梯ᛧ㥝移北!䯺栐⿟ᅖ㻂罶篝椇䨇✾៽檙⮒㨕巰堔⿍ὑ㽼绥糭摇洯籿䊏ߚച昝䯫吒⿨⽉㻻奵繍櫩䭨㯏庿◘䤐ㆯ⯨៙࿶4㽧㩱纘ᢩ檯擏৿棟▟笓䯮Ⰲ睰庚崇㤮㒃挻嶯匿糝狚洝؜帕䠙៦ẝ㾃㰕疣枷姗㌿⋝⎜㞕✃樭簘佝瀄⏾䔘矽熋佯ᖃཟ䊘㪕殈㧩埱俩忦㶿妷⡻暷䠠垱⽂洧娠弁㨁⇊潕忕೎㺕璫碓䂏ିᕝ实殑匀琐垳睈庺㽦硭煕欇犏ᮾ䜋㱢甛䘔Ᏸ箯ᝣ伻㽅孵燣煇曏̹௞殜窝ഐ਼]烸⿢徜绽罞掷䥯ࡿ⻟䪜眓؞叼េ澭湃䀀笵矻扷瘗ㇿ繜篝㎞儮㯻寷佧得㺛㹍稓瓗䝅置㯞机奒␫=ϱ瞕庐帴ᢣ牠ᤲⲰℎ䔏嚚猙؂簎寎濷彃㻾緡羛炋捯廾ࣝ㲘崘丕篭容⽾ᄛ嵚Ў締۟㛃筏㺣椞刜搈ᏽ呺ࡂě巩㤃猺ừ笀໠⌼ङᚗ搎⨝䮰‚䅌Ρ΃爧戠㹰幟㹂报稧ᐢ⟴倛ឪ㸺ᷩ簎织暐㮬䭯發㴦洯㌛䁌候ῄ晬縗㸒㪇繤ⲿၣ發䴼₧ᐮ㨔矧㟆᝟㻟㠹礳梓簿⡟叼⏛䔖縄射␌᛾㼰緲䂮狢宠ᷛ摀゜ྙ䯉ఒἔ⾴῍忐翖箭禃礛畯䅾俜㌛垘Ḉ䟺᠓㝏廅㾮糃犢涯䰠┖婯泙㊩択昅ぐBᆘ忹㲺矽杯簰㝀⊜悦㨗ᘉ侻倚༾㹾㺱徫獿兏佞ㆿ̘ᣬᰇ≀嶰ᾂ亂籽㸣緛纏剿叾梟侘眙䐊篨埌忤䀕岪篫碝旇兿弾壟ᗼ朑縋簀柲ᮓ㹣∴䀝瀷抏婣䀿䮝漘㲐༑䈭縝澫㿐塐䊠ؗ悫䗏៏煽Ф▖列擲㯧⿉滶糚糮看簻䆯佾䉌ᓛܗ㈭ᐴ=ò倞⏡Ձౘ⳧籟撎䇝據㖒䠂嗣䠃俛㸪糦籛筳稗旯拞濜➟䱆ᠯ巩冠傝漕࿹㷋簂ۛ嬿ᐰ沟㠥࣠᠂࿿㯆ὦが翡䗃竧篏嚏几綟窞㴘ᆤ㸇瀏᠃㽘㴡縛狏災稈ᯱ楟㼙䮘ᆹᠬ⟹࿥ᵰ绣絡秗炿绿ᐏᔟ᪟眝⨆俹柢怔置罪磁熇栋喿㇟၃䲃㈜㐡引⾴(亃Љ窴෯悉沿ᄟ㹃洜樨球䘝䰈⢝濏䉰綹禀˔Ȱ楟□篞ᨭሕ堉偖“㾪ᏹ㹔ࡿ描澨డ☝☜᪦搁栱偉䀂绸綫缄ƻ窧旿睟ଟ玝ᇓ堘濣澻ឡ㾾粒⼏獃災瘈沾䳝₞焑␴毫緈矠羃庣羮瞋絧摟㿏儝㋝ᔞ䐒濶ᯣ࿨罣㶳翧熧櫿䍷ჿ廟砟戓⨉瀕‗မ㼍緳筃烯抯篟䜞ᴞ㜸⠗琢柮硹ܩ绋Ɵ縑ி惟梿⾨㊟ẟ㶟㎟⎟ࣟミ㖟⌿㓟㦟ⓟᬿ⚏㊬⽟㶷⴨ᐠഀ⒬ிᑞ㳟Ꮿẏ㕨ጯᔟᆏ⏿㫟⓿ᆨ⤟ⰷⲻ㒨㊀╀ຠⴰ✀᮰⇏⢗ⷛԠ啀㔠䕀ⴠ䨏㬟ᨏᱟ∟⽏㗟♿᩿≏੿Ⴟ␏ỿ㏟㸟⯟ॿᐟ⌿᜿ኰ⭿ඡ༐ကℐ 䘠♰⍀᜿⧷වᇀ៧ᵿᛀᒥᳰᇘ፧ᢿ᚟Ɵڟ❿ݟ㰛↸㬞㒿㻞■⥀㒇 ҭ倸提徣㿔k䂏䐽ྴ↬d㿄⿈忙俜㾱ⶶ㞶嶱ោବ3um厸澠ྱ`翃䂓⁪ㆵ䦵㞸翛熤羣㟋摔羰㏒⿗៎ྶྮ濟忎⿕羱澩ྦ៘䂃Έ⾴瞿翖瞴㷓䁸䂓⁮ហw࠴ᑐ倠␨侧₅ᑜ侻㿟⾧㿎b瞮₉ា揟㿝㇈凚⁹埏\"澡徵⑗ြ悊澧澷v羪㐱⁭復₏y₁ྥ⁽翈瞣翌殴喭ྻྮ㐱䂝䯜䂑B䂒U悍悏䑄ф侬濙恱必ၘ粲ㆤ忞㿝䮻⾾便翔7徬㾼<㿗叝䯚吹ᐳ倦瀼ᐻ࿍灘㿕俒䯌ၴ㿒䘥⾭毒緍侠႒ࠦX糜柒ႜ䑏綼栴ᐧ倾႟㮦䳐⁡ៀ珉඲恢䖧柜₄恹㞼恥涭潋ߟ枮➶₈凛েぎ₂ެῗ㞡ᾯn⾥ᾮ恰偣⟉柘埈䁱悕₃翜殰jႄP炭㾸ߜ႘䀤k⁬矙ၵ濇侴ᶫၻ޼₊瞷枣綾偬悔㿅⧉瀣㐦⁴ᦲ柊竉灃Х傌珜߈៛偞₆羺⾶恿ྠ䁡濙₍ῄ傇㯙ྩ悄䁼偠侲㾫㱇⁧྿㯇偏習䙔⠬ᑊ傅䰲傝䯍㿊傝ျι矒な_࿆傏⿖傀澻ᖽ側#傞傁偦御䙁ゑら傌柖矗W䑝柍も懊篋偦濛傖濖恷傉ₑ柃徤傟琵₍ᮬ偤ν₎凋羿翅悙㿛羲䁨䁪㾢瑇羫㿝枰⁾ひ徯矒〼倽わ㿗容ゑu␨࿆灶矚炚ФI秞徱垱䐨࿑炉火㞿ႀ䁠傆恧ょ偭翔㟙翏ゖ⿟や埔偰れ傏⎿Ᾰ灠槗䁷䑀࢕мb㾡偊呒な側は揈忚偯Ᾰ㾿㮭侰ၪ䁨ၳ俆ႁၡⶩၡ႖ႅ侩ၡ俍ྭ涸&俘ᑃ㾱ࡩࡷ徥濒炛㾮x₃⑅炙砩灥␶炖殳澣ၲ澱炃ࢉ私灺㿜ࠧড়悙灾炖瞿ࡱ䧛宻傁₃灾枷ゎ息わ傅羨瞠ゑ悙ޯ灵ྻྸ弿㮠㾻ₔ䁠ࡻ䂉᧜ࢌぴࢌၨ汍࿄㾲ࢆ侠忞倠嶹ႎね࢈⁠ⶣ࢟࢟便㾻ࢗ㧖ଳ䢈䡦᷀ၠ䡣➨Ꭱᰫろ灡ₓ灮篌䡠垨偵翞恿偧灩激炗炃ᯚ䡡㑝䮬E㐵⿏䑆⠧ᐬᎧ忊⮷徹ᠯ䖺䁭殷࿖ほ࿂琶侼2侭࡙⢅⢇忕⡦灸,は懐ࡳ࿎䢜䑖硊➱ႎ⢆䡬燎䂑偕ᐷ忟࿏⢟⡸ゖႄᎠ梌瀴ᐮ䐷忒ࢋῊ࢈ၩၪゔࢋ⁾䢒桰࢞䢜䑐⡢炉⡴灱侣⡿㯔⠲ࢂၸ俜㿖䢌徲%ႂ埜矉ම桫࢚垲⟈ච⢔珚⠻႘羭偶ᇚ瀯႑⟊悙忛ௗc灿ៗ㞥羿る炜䡿も䡯䟜⡪䢈去澽⑓⾩⏑㾺Mд值偆䦷微ࡿ㯞懘桦S䠱㇙⿚吢綬ᑒᡨ桿㯟翏悔<偗ု悛䂁䡺梊梀ⷊ⢀䞶䁯᾽࿍⢙悓䠶堹㾬措䧁侭ᢋ⡿懐ࡵࢋ侪炇㾻ᗇ桡䢝ႛ䡡䘤塥㟆䂋ᑊÜ梏䢑探塲㇙ᡒ塪悘䡻や䢀ᢀ䂐ᢛ炈ᢔ⡢䢗䞲㞭⁥ߘ糏䎱㾩ᇚ叅塤憷ᢜ䑇搾彊⑚⢒䘦䡿炒㷗羠䡗㠹䂑ে⢗ₔ㿊懞䶳⁼࢚梀塠塥␨灦梜傞ၤ灠槞梉⡬᷅ᢕᢒ䘶Q偅ᢎ梛䂕䢁ᶱ俙䢌ႅ䡬徠恢忍ࢇ䯇䡚塯う墑綳Ꭴ恬塱䐺墀Ꭺᡮ垩ᇋ䡀⠡垠៝㟈凍㡩徾ₐ⡤䢈⢚⾬㟍徫灰᡻灨䂌⡫徴ᡠ⟄䕉厷⾤叓䶻ྺ㽉ᡨ䞺P䁂緖;л࿍䀪㢎㶫㡷忚q侤ᾷ徳㾷忂桲䂒侫㡧羽η㡨梎䁥便倽硶桽Ρ硨゚硠桩䂘炕ၙ硤₃悊㡣硯硷硪⢏綴䋝၏碕俉䡻ྫྷᎨႈᾭతぼ桞碄⁼ࡠ墚ࢎ凙䂝ဦ炂灮な壅桪掲埉භ㢒玹ឪ瞥ឱ偧ኡҕゞၺ玪墊竆➳緓偹忟႟桸⢈偭瞠碗偠瞸ᢛ灤᡹塰災寉⡻ᢝ䮩 䠷忆⡺V⡡㾭࠻灜䁫碒䘱偝嶣⎩偊俏嶵ぎう㢂䒋墔㡼碒䘿恣墕к䒜䐹碁㢕ࢀ恩㢋枵ѫ䢖灩ҙづ灵Ҍ䷅㒢柛ႛ桢ᇂࣀ⡱➾偌羬㯒䞼㯍垷毒羣埊羫偿㡮墓灧垿வ㯊Ῑ᾿桦悓Ҋᮩ羬ᯝ䞰碄⡱墘偷҉墀ゔ᡿Ѵ䁡㾹фぃ⮴゛摀ࠨ䑱屟࡞⒙⾳桿῝瑝倠⠶值篋⾭倨⯒〷徱ࢧⱌ႑梔㾮碜ᡇ⒋ᢝᡳ㾡梑䢁硠填⡣ྐྵ桱㢖c䡰枣䑽梑Ѧ埉ҍ嶴撇厦䂌䡃䑻梀ៀ޲撙㮣殥၂䞨ᾭ埇毗懟䒏殪㮰⑯梃Ѧ恧垲⑬䡫ҒះҘ碗Ѧ⒔碏㮠⁲灾ៈ墐恭澦撛枺微灢⁡䘾彆䂉䯙㾴梕Ғ⏐ᒉχ䑵垹⠾撘ᾦ䞴ᾩ撖墚恴㞥撙翐硽矈碍摵῝撒䢃撚科䒋撝䢁ហⶨ濟Ⴝၯ撛࢖୑ᒀᒎ冯Cំₓ䑠涭ᒄ㮰ᾷ䒕垸ᾲ群ᾠ⒑摣ѽ炟梒ᑰᢊᑾ࿚ᒑ墘ᢚ⒖ᑪ㟋栾ᒌ瞡ᑵၻᗆ灗G㡉ᒕ䒎灹屃ᑯࡼ停䂗㠱⡹灿䡥炖瞦咙琾矀ῖ撅城摻ᑿ䑧ᑱ摶䟉摯ᒙ撂῅摻җへ傐䂆ᒈ呷炆⑱ᇓ⢐ࢂ㾩䡿ᢌ埙梂.қ䯗瞭澾呼࠶和₉ひ咏撎咚炞呱⡥涸㑋恣り窸䉋恱味殼翗䑢翏䑡摥咆䞳埐⒂ᑰ瞿ᒞ塠咛ѣ徦ᒍ翟傄᡿䟏Җ搼ᢏ䑝ᢀѦ䧆ᡬᶸ゙砿㯓䂷τ呶傔呺殰珊㒈濂和摭䑸槂㒔⿐涼咍ᒕ偺摧ወ҃ᒘᒓᒄᑪ䟞撗≌ᒀ⒗ᑨ⡨殩㒑⁵摴⢊⑽撋呴碘呴瑴は灆䒕ы悕⾿ⰾ䑥ေ桸げ碑#璌灩ᢚ䡦灆ҍ䢖ѻ摽ࡧ呜璜咔摭㢉涩瑼⎬ᶯ羨ᑢᆺ㢘ಂ璑咆㒋ᒂ翙咚瑷ᒋぱ㒈⑽呪ᒒ⑰呡瑫咉ྴ傑瑳ᾤ呧㏙㾸౯墚䢆V䑶䒝⒎侾䒄㡵碉᡼㢕侦䒆䡪䒝嶴㢜ᠡ䑷⒝⒗4ᑖ梏恣⑴ᐧಐ⯒ሥಘ:㾵ᡲ㾧碊㿚㾼炈䱯ಃ⢘䀸〬Ꭹႏ偂䲁ⶱ侼债増篃ྦ䱹㡶䱯ᾳ瑧ᾭᒚ呢䂓㒕ᒜ咐䲁䲙䲉瀲⠭㿋䡈淝䯍䶲ゝ⁸ႏ䑆憨䱤႓倧῝嶲䒌䑫塩ႏ\\䱪侨ၩ⡣䲗䱨႓灓璈Ⲅ俐Ⲅ䲎㶸Ⲙ糛璙⾲㡹⢇瑼志瑱ᑩ౴ௐ瑣桵␴౯墄ⶸⱤౠ淁ⱬ౦㑫ᑴᑹ咎㑲౵呢ᑥ徲ᒚಟᒆಞ塸确ౠ炍㑢⡥✱䒟ެࡨ㢘x㢑ᑿ㯓悟恿呸摨₁ᑰ现Ⱡ౻䡰౵⑄汥淗I࢒㑪ᶢ汻䒓備埌ಙⱪ瑬ᑪ習ಁ㑽ⲑ㑣ⲉ㑳Ɐ傐呺⒎౲䡻呮ᒘ䕜࠲ࡩၥ呷忖㡥侵瑿翞彀汭璋ῂⱻ羻౦Oಙ㿇習侨ᑃ⡔炙碖㡷徫冡䲔侤Ⲗ㾹⦥ࡧ瑯⾷瑿㑾ѻᗌ俉ࡤ㑴塹ᒍ㡸榪沌濌灏偂叇ল汿収Პᱳᑦ沒瑯䒊瑪⯇ᑭⱮ䟟㢖璁沎瑣咘⡾䮫Ⱶ㑤硸䂞಍ₓಊ⑋౲ࡳ౻࿎䒋瑷汼ᲀ㡵瀩䀯ௌ⁑ᢊⱥ梚ⲋ柑ᱰᎺᱵ䑨璒呾弩弩ᲂ摩強ᐷ碁ᲄ珎ᱶ岉ᱹⲙᲖ㒅Ო埅呡㒕呶璉宮璇びᲕ摣矄⡶ᒅ沘呬䱻ಀ岐Ა屶碅瀥璐墆屧撆履့碂岋࢔塬沂J岟偀㲀巅し戮岙緎ᘶ撁岉呢౵Ɱ汭ᱦ羨⒝ᲃ咋ѡ恽屰䁣山璛ⲛ呵↶*R䱬灑㏛ᾠ徹ᐾ叒䱽ᑏ咇㮫౧ಉ⑥瑨ⲃ㑽偛⿝碗沏汨汩䒑㡤撉ඬ㱢咗摴㒙ᑡ䘰籹嶬᷐梖咑揜?⡶灊汹垤ᒒ㱮㑺瑺㲙岍Ⲕ⒝Ⲗ㱮࿍岞璓呻ᲃ岇ᱥީ㧃࿉粛䂎摃࿅籨ぷ㱽ಓ摶ѺⲂᲕ桻ᖼ粔粐㲝桺矈ප籢粀巉䰭殪摽ᒌ璖ି籴殡屮撜翔ᒛᒕⱦ粍ᲆ㱵屣ᱭ岎㲞籡㲙汭㑹澨⧙粉ᧆɯ懕粉᧎ɧṌ႟ᱨ侭沛岄炗㲜䱯岏㒉䑠粒ᱳџ籴沈㱪㑽ʈɫԵ㞠汬粊窻ɺ㒂㲘ɶ㒄ʂಚ籺翆粟埖粓᲎籲ɪ②粐矁㲚ʎ窻ౣⶬ䱽ే䏟х䁸俈ぜ䶿㯋摟ᾯ㑽䢕ʘ沉භʈ澱Ҁಇʋ搠汫ԹᏍ‣偈涼㱬嵅䊋䡕䉶௚㒏ʜಊ籵ᱹ屰䊌ʊ౶㱸䉾ᮾ粄䉪ɻⲌ䉥❀⯐忙硙㲒〥彍ྭ㱭⏈忝㱿ᲃᦥ瑺墊岋淝粔屠㑿屻ᖣ䉴3䊞௖ⲇ粚㷑ႃ䉭䊅綦⡭䁞㾽䉧ዖ硸ɩ呤ʅⱺ粕ᱬɦ㱯䊜ɮ粟䉤䉶౴䊜㞬䉻忊䡯偀᲎〫倹瑩ɢ㾯㲅౻࿀呐ⶮ䉢᱾䉬咅ԭ⊅䑨㱦ᱸ㱭≫՘⎵⊖୘⎫䉽≿ɣ≧䊞㑷䉫⊞決ಛ≯㟇⊓ⲅ㒔䊊ɯѧⲖ搴倬䲈౉ɿ碙ɿ㯄汔ᐷ徴偆䁹䁈࢟咀㑣ߊ炉ූ扡≼摡䘪䎫Ր⮱Ɒឣ⒍≼౥ⱪ㲃⊇䊜ᒗ䉩抏䉾㱡墘碀≾瑱籱㱵沈㦨ᑉ䱢琧ಅʎ䊟㲞䉻ᗄቲ执粈ቱ䑄በ㮭㽖框抌塣ኌኆ汥Ზ汳≱抇ቻ≿䊙扬⡶ቾ籮ቨ≱ᇞʘ䀤ࢍ↸劏値劈沅႟㒔஫ትቬ摮Ⲃ>⒊➨羴翇摴ኄ淆剠ᒋቱ岟ʊ㲇ኒኑ扶籡汹扦ት῀割ʐ剿⊂⢖④䲟灱ኋ抆㿁ቺⰨ䱩ኌ批ኜ抄ୈ羶割剩䊔ߎ劒摦剫悖䡖剼瑥၅ᒞ剪籩岁撁扩劗ቹ劉承ኅ剻Ვ剬⢍剤䂟≻ಖ䉹ɽ粁䁻剻㲏㱨塳粐㒁涴㉸ᒛ粒劁⊂U瑔㉫Պ弤㊖ଳ㉱᷌⠬䧚ⷙ氩䀴й租淊秀ᷗἾ离倳㉨熸ᡆ欮熥秛偐㙜㦹㊕濒⧋㉭ት␳㉥䊁䎡Მ㢌࿜㲎燆හ〪J破䡛㉸G㊕ᑗ㉻ᦾ榴Ҝ⠨さᏅ燅㷑䦿㊚䑚凎窫榥搶⊑ԭ特䧔㒚㷊牰⯅㎨巚犌⾾殯犆ෙ牬E犀竅燗၀છ䡎牫⠤嗊凄␫牿لં犂$੫珖ᶻᎢ瑳ቱ䑒࡟瑱ᶮ犊硄ᠽ牢城ғ粑Ԯઇ㡈璂Y઀巈'ɶᇍੲ冽牣牥✥䏀灝厶嶠␩䦣અઈ+՜䐽੢ᇟચ㒂⠧ᐡ⑜⡆Ᾱᐩ偑䖲租淟኿ҏ෉ႅᧁ㷙G湀妺庿约廓纹庰ǆ㫊ᘭ⸳ⱁ֫ⶪ⃅琹⏉ᆴ侷䛀ᇓ汝㦮㎿榰䪅જ䐿ટ੶ੵ␱嵉ⱨ䩨ᑖX䪇䎴䩸嗄⡇摌灍ќ›玣㑏㉯ㆼ䪀➢䩥䎲䪕α嵈犅ƱỂ⛈Ʒ䗛刡䩽〤䀱䩮弩䩶厡䮰剝᳈嫕䩶巍䩷঻䪒ੱ崫Ԡ)᧒⃦૊㷪㯘Ꮺ㭭䉪◝䅩厀お⸠ᡊ⺈᠐᜹噮䉊⚩䅪⡿䐩垙䱲寰૊㹊⎜䠘਺䰵䩐ᆤᝐܣ嚜䩰傤ᔶˊ㛡Հ圥䚠仴岁俣彊⥾僊㾣壊ⓩ囊㤪⫊▥ z啈戬畎啔╋敆)啗敓擠ᕃ(ᕄᕋ啎瓩䕓滿啔刲ူӨ㕆䳤,畆䣧㕍牟㕙ᓲ留Ռ畅䊱:⣥敊൑⣩擭ⱕ簵恢ᐪ⫬-砿´⓿燫畃瓱⻮՘䕈ᩓྵሦ†嗫䓪൝祌㹈戴䵒ൔ䵀╁⣺䵉⣡ൎਥ啃⣵൝ൕ晋ൟ橜ሾՖ㥓䝰䵘䵄擶ൌ䵓๖്䐣׫䇦്+䇩⣣⣣搶⇼䳡╃搳੥俶䓺柢刳ᱩⵔ໧ൂሪሸ㕉娦樧ឦⵌ棠䌢棴⸬ᣰ䜧⾢ᣣ焥栴ᠣ⳸˪㼭焦ⵞ滴泥棴稱嘡⁾ 䋶ㅢ်㽻栮窧⠵ᐯ㼰栠澤栢″ⓢ‬峡勺島ဦ䠬⋮䋣⸭䯾Ъפի浊᣷䬤ᣴ眻簶㹵簷䃬䀰ᵁ䳤ᵜᓬᵊ剁稲ᵚᵆ䋶ᵙФ䀸ᱟ᭤⡹ᵍᄪ⋻楕䓾滺㛹ᓢⵐⵌṕ嵟峱㓩扈ŀ振峣晽䛵Ꮾ6恘䓯娵搶ᓹဣ᧠澱ᓬ怴琹൜糰壦㵔㠮㵃⣸㠦ᨩ围Ъ䐲倷畇⇤/嵛栠啍牓Ꮸ绹ᓯ㵖奏㵅䊪灦䵔⣲絊ⵗ㵲䨨ࡽ瓧畔溩ⵀӦᕖՋⵍ牅'監婋䓦絒䕖䡪擽䀠…ൈ͓ۣ⣾絖澱絈ӹ絏䀱絉╓絛絒ⵙᓴ͖奔͂絘儦ൕ帷䧥⣣䠻哱祔秵絟䏭爢〸琦͍搻൛⇣丫̈́㊷延簭㻵爰佶㽺䃴潡㽼ၻ䃯煹ᕟ䤭㕏⡵⾫⾣堽ᐢ‾=爪簲绬壻䵇䣻㰯瓫͖奋ͅ㥀ᠮ穊絞慆⓱痻͍㈷͊⫧ࠤ䍊䧮⥙Ǫ5戹ᓾ埥⍖奐捎穅䊿ॊ⟦൜捎䉎⏯奝䠯͂厠浃㳽䠡╓⍐ሹ╊捓眠流㺭ᵆ洴浏़浕稱嘪浌砨˺枣ᬾ浟ᠣ䨼䰢‹浅­浈☩ᵛ浛搨㦯浉㔷ᵅ㰿ᵇు稼ᵘ嵆ᳪᵆᵖီᵒ嵑ᵉ啶嵖äx浘вⅫᵏ悽ፘᵔᵇፂ․嵀午十ᵖ◾䭬华峭片㰿⍘䊣捖奃捒商擯祇矦啑擽扗嗣敀刺╜⫳_砨㥔\"啗ᐬ㕝╌汽䃽ؾ౯╕ᕑ縰敓書敆嘴敏ᕚᆵᐼ㓸祏ᴸ㨣傫䓰畒䕉㍃傪擩㍘㍛嵃屆⺡獛Ӣ㍋◪㍆簮㵎㍚䇶獕║䍃╎㽱⡶ṫ㍅嘭ᕀᠣᕏ㍋ᕀ獇ᕘ姨獏禤獊㵉硵堼ᬸ㨿䓪獍嵕㵵獐⻤畑獕㉙獃䥷୍獙桃獞啚㍏效ၞ㍇ⵑ㍙㍇ឭ═孩䍆想㍉㔿╇㍝ᕓᕔ稻ᕗ燬敚㛽䱱ଢ଼擫㠥ୀ㜢獍࿴൓ୋࣨ䭇ୃᓭӤ㍁け7ଡ଼㍄䭂䷳獉㵄拧獒䍞ሯ獅㍁䭐୙䍁Ѥ୅䭛㍕稷㍎⠿㍆䨰獌䣸獟痩ୌ獕୅ᓴ⭘䊬൒䕁⭎獗戠 桕ʕᡕ܋ẕᕲȋᘋᐋᩡ憍捄挾ᮖ橠໥ᡫ氱晠ဋḋṋႨ挻ᐋዢ佰ڀڀߪ滒Ǩፎ䲻᪻Ꭲิ撠ொљ斻ቁ沥᡻ᒻỨ棝⺻Ὢᩈ曨摨௴沠ഌ۪浻ᄱ戙ᢠൻ᩻ᲰÌ၄Ԡŝṻᚢkᶥ䛨滻ᨄ৻᷻ሠ୻ᰠཻᥢ䁛ᇻᬄɛ᝸摍ᕛᑛ፛ᡎ恛᥹憠෻ᚨ慻ᏽᒂ˛ጙ曛፻ᮻ᝻ၻ᪰ರ૛᭛ၯ䱻Მ᪛᳛Მሎ໛ᓔ槛៻ႃ[ᮛΊᖳᯈśᤥ䴛ኅڛᴦ楥ᘛᄹŝ᛻ጳ氁擛ᏻᆻᇩⴛᢸ戧ᗻᬛᾢ࢛ᩦ椧ᬈ沸搛᥆泻ᢧỌᓛᒻᖸ暻᯻ᇙᦻᶧᎻ᜛ᕥᯤ{ၧ᧪歹᠈桎杈ධǸ˲Ơɂقا᥻ፎ䵧᭧᱀çᬧᬈ๛ᑙ櫧ႎ໧ᩂѻᥥᯧᝧᇧዢ䝈Ҁ૲థ䢸ᜠǧᓧᗛᕲ็᥇ᇾ棈ፇ၇ᡧᜧᷧᩦ棇ἠՇ዇ᭇṧᲥ᷇ᜠேᱤ橇ᖄ撇ᭇᇛᮧ’ᶥ䆇ᛇᩛႛᧇᛪ枇ᣧႇᑇᅇἠڇᰂऽᎧḧᶥ䐇ệᬈ਄曪怷ᜇ᳊ᐇዢ䢰ఇ᳧ᇩ┷ᠷ᚜户ᡇḷᡎ恳ᴷ὇ᢠષἷᅫᩦ榷ᘷ᳻᪷ዢ估ڷᤛᒂѷᖷ᝝ᛪ晷ិṭᕲѷዢ䢴ٍᾛᶇᩓᒂ÷᧧ុቧᩦ曷ᓻ፷ᢠ۷ὔ混ᖇ᠇Ự䷷ᄇᑧΆᩦ捀੗᝛ᘾᕗᗤୗ暠౷ឧᰧ棗ᖷᾌ慠ڒհރᝠۨհໂ໨࣠໨बਝ櫗ᵷᑍᦳ桎朰ଁ欰È༁杇ቷᕲ֗ᢰΗភᙗᜧὂٻሠҀѨӰѨ Ʉ␧຅㐥⮽䠤␧〴␩䠤␯搤␩㄄␭䶲 〤␯ą㐢〤␪␤␠(剄ƎĠ֛䮫䤠ψɄ Ͳሠ捒ሦ燑'燑 䨢䣤僂㷩㷪◮㛯叭巬௑㞕ⴗ差ⷨ努඗㏫㷬㒢௃.ᬧ㊢ሦ䷔䭯栕皦Ḣሦ㺩$珕㢦㜖ᥓḥ㔢ሠヨ儤᝖₧毑囩ݒሥ籔ⱑ列㒧Ⲗ珨Ꭱ䷭⽳㏪劬ᢨ渠簪ᦣ*෩䗮憆䢥䤠寮爠௭囯䢧爥帢ሧ䐣䀠௨㢡ଥ␥䃪娠㢤ⱗ爠ἢ䏬帢ሥ␠呪ሡ栧⿑⏨፥搡娥㧫緪䘥叭穯ᯨ㒔㯬㏭痫寪刣⟮㠑ė寯∪ⷩ姫ᷕ⟪క珨窥㯩礦㘧㯬篭堢埯篮䀢ᠩ%篫እ㢠ߩ߭ฒߩ㲒娧߮䒤ᗕ揩䥔渥Ԣሡᠠ䱔猪⏯䟯渣࿪娤⟫䥓࿫毩⟯柭៪ᯮ䄑៭ᒤ䗕竫ᮥ⣫ᨤ姗㺓柔翖㮨ᇖ纪䛩䯐柪୯䟕㦯汐濫汗گ㇗Ვ⁨䞢挪፪槐Ῡ倧䫕曤瞖堖浀ⳮ娤快㨤樠稤ァ弦娥焣敯囮昫翩㺑㍓㶦J帥J娥搠⨡ᠣᏨ䁈N䁈㍗Ħ㬥搡㐥⛩⁊䁊O⁏⏕浫濓Ⲕ䆆忬᪮⿯㪔快㊑ᔩ䍫㦪濬椦礐㿯羪㿮姐ᆨƓ㿮燠翮㜗ᩦ翫၎稧翫恏粥檣䁎娧L墤䁌JࡉKቔ恌⁎⁏ࡍ⁏恊ὗ⏗䁎恏灈䡋⁎⡉乫䱭Ⲗ燴㒣偉痪୫偊⛫䡈濨⁊⁏偊䤣႒き礓琩㿨倠灊㻢灍渦噥灍翨⡌ࡋ憦䡈恏咣ࡋ窤⡊䡍䁉䡏䁍ᡍ恌䡋ဠ။␒恏ᠧ⡈ш䑊桏坯ಬ䛩၌㒧ᡋᏬᡋޫ⑎⻫⡌⣨䇩摌ㅫ忮塉n㝓塋か㚔㡏䗦㡋㴥㡎勩翪ᔫю䁎ࡎэࡎ崠㑊J㑉硉\"摋㑏粤䑌恋⡉瑏䑊ㆬ⑋ථ။案窦䑏䏨偌ᑔ䱍㏪஥摊珮ᖢᏕ䥪ᆂᑎどᑎ㿫ᑍ㿮潪⢀硏ыㄣ瑍䚤ᬤͬ奨乪ᢔ归䜢㑄堦囩㕯⸦㠳ὖṕṒ᪠ʡⱐ椡毁ဥ䊣䏓㨥稡弤䒥Р産撯ㅑဥ㸥ᔤ栠䐤〣倥伣剖宠Ცḥ窠ኁ牰籍儢燫籕炥祓堕屌娗䀥थɏɌ䉎㬢籐窣䉉౉棭劖Ῠၫᷫީ⎡チᚠⱈᣣ剈ᑉ畭ⱏ㺑塈汍く従㿮翭ᡣ汌桎ొᱏ潨ᗳ᱋湖ゔ屎⃡屏ᵔ䂥ᅓ嵔㱌坕┤䊥㱊禲≍㷖籍籍Ч籏㤦扎Ɍ㠪‣Ɉ䉊䉎絥䉎Შ≏㱍३⩍!籉ゕ㔠扉捓嵔Ɍᒦ橋扏橌ቋၢᩋ块࣬㪔僄㉎䱍੓΢奐⩈刧䱗剋圬护⩎ⱏթ㉏ᦓ㉉お嶯ぉ汏矅牊⡏牍玡᱈Ǔ浑幩ฤ¥㉗㉕届䩍Ṭ䔥䩋ㄣⱕ䄥ٌٍⱒ⩋ᩊ籈婋⩈橎ᬢ橍才橏扈ᩊቍ媡ቍᙎ䄄≊噉≌婏ウ婊䄪扊Ɍ㙈䌦㙉㩉䉎ቍ⎢Ῡ⑈窠ٌ碕籑穈֓ᙋ乌ௐኆي咥⹊㉈兔䙋ᗖ䙍ᑌ牏䙉◅䑌硈᱈⑈੍♎湗佩੍¢晊屈䩋婏晈㱉᳡ṓ䩎㬥乏䱒癌籉癍噈Ɉ㙉Ɋ㙎㩎䉋⚣㩍㹏㞀繎≎稥癋⢧癌扏ᵕ繉橉่Ōᩈ乏㩉桌䆐剏翀摍⽵概契斠i亨㷬‥慌塍癓ⱌ㿫湌䠩䫒䂯∩䚤栦ᴠ䛫ై斪⺤ᯯỬ兪ᅈ憗䩧୯絥忭䧵⽕ᅎくᅏ䶒牍呍侣ŏᩍ≋ҦႦᨔ约ዥ㙌ፗ䉌护浮攥ॎ噏ै崯⩈產ᅑ䅏榰癎Ǯ♔噌繈䅉弣Ɍ䥍碐൥䥉渧䥊屔㍭ᩈ᥍⩊彑᥎䥍໧᥏㙈ㅳ崦⥊繊晏尥థ᥍屉㢣敩䥍㩎ⅉŌ䴩椡奏ŋ奍橌䒠㥈ᙋ๊ŊՈ癏ạ粕産Ջौ䅍ಡ瀡祊㥌Ջ㙎ᩌ抦仫ԡ╉⥌䅉猠敎䥉シ婉手␖㥍敋㣗㥌᥋Ⲧ䕋᥎敋䥎Ո磓啈䕌†园ᕉ䕌Ŋદň癌䑎櫩㭅⋤ე瀠၌瀠䠠ἠᨧ姦务ဧÓᄥ窦啉ⅈ㝫ⅎ乍媥⃠⹈牳⒅碢⊢䇫楋⹌‥浊⇫〯ى煏幬ぎᑉ䙏塊ो絩ौᕈ祊ᬦ畊㕏้敌奌⥈ᕎⲦ⩊ᕎ繎䅍婈Ɓ楋测〯㕉噍ฦ᥎祌㥊᧢ⵎՍ٦͍⥎㉔㕈Չ㵉㕈癊尵䍌䅊吢祊㵍祊э產敊⍈奎䍌䃫⍊᥊䕏͉畊⅍㵎Ռ╋ቖፋ䰐⍋捋䕌午癏敏楏Չ͍₠⍏ᕈ㙊啎㕈ፉ楏䵥午壧卌䍍獉㥊泔哕㍍╈ṑᕊ䥏ፊ䍈ൊ桊൉ു൏╫ൎ⡈䵊䵍ᬥ䵉倰᭐ⵍ䕋畊Պ၍桌禐⁤͉䐬济憂ᵈ懭␩浏ⳑ䈬煊奍㢦煉惯ᵏ忬嵈ॏ婩嵉潫嵌絎癏啌㵍䭎㵌㍎⍈ʧ㵌䭎絋䰗⥍絊珀͎ᵈ嬧嵏等๎୏⩇䭊䖇݈㵏䍋ፊ݈ᭊ㍍㥏儠❈畈捉Ģ捏ᵓ祉午㍉杉݊ᢂፈᝏ㍈䌥ፉᝉ୏捋ୌ抦华╍筍奋坏╌݌⍎݋獈ʡ㍌ୌ‡䭉祊獊้獎㝉啌⁢ཊ⯔㝉❍୉啋㕍坋䍊畉睈坌嘧畉抴⭋勬ˑ⭈䋫⭈梨歊籪歊渣䵍歊波䍊᭍ⵏ౏ⵋ孍㢠孈ᣦ圅㮧穊歲㒐㭉彮㭋⣭㭋煍塌汏湎⥩筋瀢絈杊䤣佉曅❌䊣݊ཋ籈楉婉䝏㮣ᭈ絊Ë筈畋͋Ï歈潏䕋❊ཎᝋ⽊㝋睉㝉❳㥎⽏⍌捋惋浖㎧祏⽎旒坏䉡坈睋㍋䍊歮❏È⽌奋㝉≎⃌睋䍎睌敏惌坏睌䊤ཉ჉弡ཋᕉ‶獈惉僌࣋囓㱈ナ䭈㕊杍睈࣌჊⽏䣈䝊‥⽋烏佌佌奌൉潍竒㔢ⵥോᨲ⑪὎䵊怦歏䵈彋ネቊ崫ߓⵏ矕㽈⮨㽉ي჎⠁㽉Վ亮ད寬㽋僋矬罉⽖罍㉏㭋罈先Ṋだ乡佉ナ䣌潌䃋㱒⃈潎烋╊䝊䚐๏ュ䝎孏❌❋⃏Ⴭネ棎䍍勡惉䓍界惍杊ᕶ჏⣈杊ᝉナ㕑捊ׯ烋ᓍ僊磎操⃈㝋操䓊惌䊠烍㓊睉ᓈ华㓎࣊哌❋࣎渠䣏ཌ瓏ᓍ䣍瓋䍍佈瓍ᓎ䣍⣈䭊ཊ棈䍉棈჉問棋ַ勮ൎᣍ⭍ᣊ性ᣉὌ礡歉栃歈ⳎŊ彏ቌ㣎ⶤ䃬慊扖坎ᘧㅋ䨡瓈ᵎ瓌䂤嫬湊罉䌡罏㉍䙏ᑈ䓈⊢䓉ࣈ䥊⣎僋䓈⥈Ⓣ䳉Ⓥ噌楋絊奬擎䇮䋊᥍惎棏擈泌奉䍉ˉ䅯⃈峊瓎㣍ᖒ烌ネჍ⋋Ⳍ䔤像ᝌ㓌ⳉ啈㽪ཎニˊ勈䋉㳈糏㝊ወ⣈崯瓈䃋敌⻬ⓎÉೌ獏ೈ㩉ও拊䳍啎拎㐄狍壈癋⣋㋈棌畍೎杊㓉䣊䡶潎泍潋泏潈᳋䀢᳉䵍Ὅ᳈䠧᳈ೈፊ峈㣉彊㣎㋊╎䷕㣏⹍㝉㋋ᑭ䢮狌渤盨濪ࣉ狎ᅍ煉ӏⱊ嵊汈㡌ˏ≦䓈㋏ⳉ⣉啊䃏ૉ䃎䝊帄⋋楋勍ዋ䭊䫎惏્䛌⫎勌奍⍏ૉ哌ۏዋᝍ捌㋏拉㓋勏㓋⋌䳎㓉瓎䃌䫈ᓎ㍋㫊཈⫋ㄤૌ啎ᛎ⫎住ો䳊ᛉ૎㓉䫊Ⓨዎ䭏ᛈ拎Պ泏彔ᣋ๯ӯ泏൉$䵎Ὅ櫉᳎壋涤彊之᫈ཋ㫏峍憔㫋Ʃ孈㫋㣓㳎䳍ᵉ㭉糌立ᅋӌो竌Ì盏㋈が曈㛌
... [45044 more characters cut, run the example to see the whole response]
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
{"type":"hello","clientName":"client-0","versions":{"flowr":"2.17.17","r":"4.5.0","engine":"r-shell"}}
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
{"type":"response-file-analysis","format":"json","id":"1","results":{"parse":{"files":[{"parsed":"[1,1,1,6,7,0,\"expr\",false,\"x <- 1\"],[1,1,1,1,1,3,\"SYMBOL\",true,\"x\"],[1,1,1,1,3,7,\"expr\",false,\"x\"],[1,3,1,4,2,7,\"LEFT_ASSIGN\",true,\"<-\"],[1,6,1,6,4,5,\"NUM_CONST\",true,\"1\"],[1,6,1,6,5,7,\"expr\",false,\"1\"],[2,1,2,5,16,0,\"expr\",false,\"x + 1\"],[2,1,2,1,10,12,\"SYMBOL\",true,\"x\"],[2,1,2,1,12,16,\"expr\",false,\"x\"],[2,3,2,3,11,16,\"'+'\",true,\"+\"],[2,5,2,5,13,14,\"NUM_CONST\",true,\"1\"],[2,5,2,5,14,16,\"expr\",false,\"1\"]","filePath":"/tmp/tmp-5394-kNo7U3o6FRIA-.R"}],".meta":{}},"normalize":{"ast":{"type":"RProject","files":[{"root":{"type":"RExpressionList","children":[{"type":"RBinaryOp","location":[1,3,1,4],"lhs":{"type":"RSymbol","location":[1,1,1,1],"content":"x","lexeme":"x","info":{"fullRange":[1,1,1,1],"adToks":[],"id":0,"parent":2,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-5394-kNo7U3o6FRIA-.R"}},"rhs":{"location":[1,6,1,6],"lexeme":"1","info":{"fullRange":[1,6,1,6],"adToks":[],"id":1,"parent":2,"role":"bin-r","index":1,"nest":0,"file":"/tmp/tmp-5394-kNo7U3o6FRIA-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,1,1,6],"adToks":[],"id":2,"parent":6,"nest":0,"file":"/tmp/tmp-5394-kNo7U3o6FRIA-.R","index":0,"role":"el-c"}},{"type":"RBinaryOp","location":[2,3,2,3],"lhs":{"type":"RSymbol","location":[2,1,2,1],"content":"x","lexeme":"x","info":{"fullRange":[2,1,2,1],"adToks":[],"id":3,"parent":5,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-5394-kNo7U3o6FRIA-.R"}},"rhs":{"location":[2,5,2,5],"lexeme":"1","info":{"fullRange":[2,5,2,5],"adToks":[],"id":4,"parent":5,"role":"bin-r","index":1,"nest":0,"file":"/tmp/tmp-5394-kNo7U3o6FRIA-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"operator":"+","lexeme":"+","info":{"fullRange":[2,1,2,5],"adToks":[],"id":5,"parent":6,"nest":0,"file":"/tmp/tmp-5394-kNo7U3o6FRIA-.R","index":1,"role":"el-c"}}],"info":{"adToks":[],"id":6,"nest":0,"file":"/tmp/tmp-5394-kNo7U3o6FRIA-.R","role":"root","index":0}},"filePath":"/tmp/tmp-5394-kNo7U3o6FRIA-.R"}],"info":{"id":7}},".meta":{}},"dataflow":{"unknownReferences":[],"in":[{"nodeId":2,"name":"<-","type":2},{"nodeId":5,"name":"+","type":2}],"out":[{"nodeId":0,"name":"x","type":4,"definedAt":2,"value":[1]}],"environment":{"level":0,"current":{"id":1207,"parent":"<BuiltInEnvironment>","memory":[["x",[{"nodeId":0,"name":"x","type":4,"definedAt":2,"value":[1]}]],["#sink:output",[{"nodeId":5,"name":"#sink:output","type":4,"definedAt":5,"cds":[]}]]],"globalEnv":true}},"graph":{"rootVertices":[1,0,2,3,4,5],"vertexInformation":[[1,{"tag":"value","id":1}],[0,{"tag":"vdef","id":0,"source":[1]}],[2,{"tag":"fcall","id":2,"name":"<-","onlyBuiltin":true,"args":[{"nodeId":0,"type":32},{"nodeId":1,"type":32}],"origin":["builtin:assign"]}],[3,{"tag":"use","id":3}],[4,{"tag":"value","id":4}],[5,{"tag":"fcall","id":5,"name":"+","onlyBuiltin":true,"args":[{"nodeId":3,"type":32},{"nodeId":4,"type":32}],"origin":["builtin:d"]}]],"edgeInformation":[[2,[[1,{"types":65}],[0,{"types":72}],["built-in:<-",{"types":5}],[3,{"types":4096}]]],[1,[[0,{"types":4096}]]],[0,[[2,{"types":4098}],[1,{"types":2}]]],[5,[[3,{"types":65}],[4,{"types":65}],["built-in:+",{"types":5}]]],[3,[[0,{"types":1}],[4,{"types":4096}]]],[4,[[5,{"types":4096}]]]],"_unknownSideEffects":[],"_ambientAccess":[[5,{"reads":["#options","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}]]},"entryPoint":2,"cfgEntry":1,"exitPoints":[{"type":0,"nodeId":5}],"hooks":[],".meta":{}}}}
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
{"type":"response-slice","id":"2","results":{"slice":{"timesHitThreshold":0,"result":[3,0,2,1],"slicedFor":[3,3],"freeNames":[],".meta":{}},"reconstruct":{"code":"x <- 1\nx","files":[{"path":"/tmp/tmp-5394-kNo7U3o6FRIA-.R","code":"x <- 1\nx"}],"linesWithAutoSelected":0,".meta":{}}}}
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
{"type":"hello","clientName":"client-0","versions":{"flowr":"2.17.17","r":"4.5.0","engine":"r-shell"}}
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

You are running flowR v2.17.17 (use :version for details). Check for newer releases and per-install upgrade steps (Docker, npm, source) at:
  https://github.com/flowr-analysis/flowr/releases
```

</details>
				
```json
{"type":"response-repl-execution","id":"1","result":"\nIf enabled ('--r-session-access' and if using the 'r-shell' engine), you can just enter R expressions which get evaluated right away:\nR> 1 + 1\n[1] 2\n\nBesides that, you can use the following commands. The scripts can accept further arguments. In general, those ending with [*] may be called with and without the star. \nThere are the following basic commands:\n  :controlflow[*]     Get mermaid code for the control-flow graph of R code (star: Returns the URL to mermaid.live) (aliases: :cfg, :cf)\n     variants: :controlflowbb[*] (:cfgb, :cfb)\n  :dataflow[*]        Get mermaid code for the dataflow graph (star: Returns the URL to mermaid.live) (aliases: :d, :df)\n     variants: :dataflowascii (:df!), :dataflowsilent (:d#, :df#), :dataflowsimple[*] (:ds, :dfs)\n  :execute            Execute the given code as R code. This requires the `--r-session-access` flag to be set and requires the r-shell engine. (aliases: :e, :r)\n  :help               Show help information (aliases: :h, :?)\n  :normalize[*]       Get mermaid code for the normalized AST of R code (star: Returns the URL to mermaid.live) (alias: :n)\n     variants: :normalize# (:n#)\n  :parse              Prints ASCII Art of the parsed, unmodified AST (alias: :p)\n  :query[*]           Query the given R code (use 'help' for more information) (star: Similar to query, but returns the output in json format.)\n  :quit               End the repl (aliases: :q, :exit)\n  :signature          Inspect and extend the signature database: `query` (identical to :query @signature), `info <name>` for where a function comes from (identical to :query @function-info), `add <path>` to mount another database/source, `download` to fetch the full-history database. (alias: :sig)\n  :version            Prints the version of flowR as well as the current version of R\n\nFurthermore, you can directly call the following scripts which accept arguments. If you are unsure, try to add --help after the command.\n  :benchmark          Benchmark the static backwards slicer\n  :slicer             Static backwards executable slicer for R\n  :summarizer         Summarize the results of the benchmark\n\nYou can combine commands by separating them with a semicolon ;.\n\nCommands that accept a file path support two path prefixes:\n  file://<path>   run the command once on the given file or folder\n  watch://<path>  re-run the command whenever the file (or any file in the folder) changes\n                     Press Ctrl+C or enter any other command to leave watch mode.\n\nYou are running flowR v2.17.17 (use :version for details). Check for newer releases and per-install upgrade steps (Docker, npm, source) at:\n  https://github.com/flowr-analysis/flowr/releases\n","stream":"stdout"}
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
{"type":"hello","clientName":"client-0","versions":{"flowr":"2.17.17","r":"4.5.0","engine":"r-shell"}}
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
{"type":"response-file-analysis","format":"json","id":"1","results":{"parse":{"files":[{"parsed":"[1,1,1,15,10,0,\"expr\",false,\"library(ggplot)\"],[1,1,1,7,1,3,\"SYMBOL_FUNCTION_CALL\",true,\"library\"],[1,1,1,7,3,10,\"expr\",false,\"library\"],[1,8,1,8,2,10,\"'('\",true,\"(\"],[1,9,1,14,4,6,\"SYMBOL\",true,\"ggplot\"],[1,9,1,14,6,10,\"expr\",false,\"ggplot\"],[1,15,1,15,5,10,\"')'\",true,\")\"],[2,1,2,14,23,0,\"expr\",false,\"library(dplyr)\"],[2,1,2,7,14,16,\"SYMBOL_FUNCTION_CALL\",true,\"library\"],[2,1,2,7,16,23,\"expr\",false,\"library\"],[2,8,2,8,15,23,\"'('\",true,\"(\"],[2,9,2,13,17,19,\"SYMBOL\",true,\"dplyr\"],[2,9,2,13,19,23,\"expr\",false,\"dplyr\"],[2,14,2,14,18,23,\"')'\",true,\")\"],[3,1,3,14,36,0,\"expr\",false,\"library(readr)\"],[3,1,3,7,27,29,\"SYMBOL_FUNCTION_CALL\",true,\"library\"],[3,1,3,7,29,36,\"expr\",false,\"library\"],[3,8,3,8,28,36,\"'('\",true,\"(\"],[3,9,3,13,30,32,\"SYMBOL\",true,\"readr\"],[3,9,3,13,32,36,\"expr\",false,\"readr\"],[3,14,3,14,31,36,\"')'\",true,\")\"],[5,1,5,25,42,-59,\"COMMENT\",true,\"# read data with read_csv\"],[6,1,6,28,59,0,\"expr\",false,\"data <- read_csv('data.csv')\"],[6,1,6,4,45,47,\"SYMBOL\",true,\"data\"],[6,1,6,4,47,59,\"expr\",false,\"data\"],[6,6,6,7,46,59,\"LEFT_ASSIGN\",true,\"<-\"],[6,9,6,28,57,59,\"expr\",false,\"read_csv('data.csv')\"],[6,9,6,16,48,50,\"SYMBOL_FUNCTION_CALL\",true,\"read_csv\"],[6,9,6,16,50,57,\"expr\",false,\"read_csv\"],[6,17,6,17,49,57,\"'('\",true,\"(\"],[6,18,6,27,51,53,\"STR_CONST\",true,\"'data.csv'\"],[6,18,6,27,53,57,\"expr\",false,\"'data.csv'\"],[6,28,6,28,52,57,\"')'\",true,\")\"],[7,1,7,30,76,0,\"expr\",false,\"data2 <- read_csv('data2.csv')\"],[7,1,7,5,62,64,\"SYMBOL\",true,\"data2\"],[7,1,7,5,64,76,\"expr\",false,\"data2\"],[7,7,7,8,63,76,\"LEFT_ASSIGN\",true,\"<-\"],[7,10,7,30,74,76,\"expr\",false,\"read_csv('data2.csv')\"],[7,10,7,17,65,67,\"SYMBOL_FUNCTION_CALL\",true,\"read_csv\"],[7,10,7,17,67,74,\"expr\",false,\"read_csv\"],[7,18,7,18,66,74,\"'('\",true,\"(\"],[7,19,7,29,68,70,\"STR_CONST\",true,\"'data2.csv'\"],[7,19,7,29,70,74,\"expr\",false,\"'data2.csv'\"],[7,30,7,30,69,74,\"')'\",true,\")\"],[9,1,9,17,98,0,\"expr\",false,\"m <- mean(data$x)\"],[9,1,9,1,81,83,\"SYMBOL\",true,\"m\"],[9,1,9,1,83,98,\"expr\",false,\"m\"],[9,3,9,4,82,98,\"LEFT_ASSIGN\",true,\"<-\"],[9,6,9,17,96,98,\"expr\",false,\"mean(data$x)\"],[9,6,9,9,84,86,\"SYMBOL_FUNCTION_CALL\",true,\"mean\"],[9,6,9,9,86,96,\"expr\",false,\"mean\"],[9,10,9,10,85,96,\"'('\",true,\"(\"],[9,11,9,16,91,96,\"expr\",false,\"data$x\"],[9,11,9,14,87,89,\"SYMBOL\",true,\"data\"],[9,11,9,14,89,91,\"expr\",false,\"data\"],[9,15,9,15,88,91,\"'$'\",true,\"$\"],[9,16,9,16,90,91,\"SYMBOL\",true,\"x\"],[9,17,9,17,92,96,\"')'\",true,\")\"],[10,1,10,8,110,0,\"expr\",false,\"print(m)\"],[10,1,10,5,101,103,\"SYMBOL_FUNCTION_CALL\",true,\"print\"],[10,1,10,5,103,110,\"expr\",false,\"print\"],[10,6,10,6,102,110,\"'('\",true,\"(\"],[10,7,10,7,104,106,\"SYMBOL\",true,\"m\"],[10,7,10,7,106,110,\"expr\",false,\"m\"],[10,8,10,8,105,110,\"')'\",true,\")\"],[12,1,14,20,158,0,\"expr\",false,\"data %>%\\n\\tggplot(aes(x = x, y = y)) +\\n\\tgeom_point()\"],[12,1,13,33,149,158,\"expr\",false,\"data %>%\\n\\tggplot(aes(x = x, y = y))\"],[12,1,12,4,116,118,\"SYMBOL\",true,\"data\"],[12,1,12,4,118,149,\"expr\",false,\"data\"],[12,6,12,8,117,149,\"SPECIAL\",true,\"%>%\"],[13,9,13,33,147,149,\"expr\",false,\"ggplot(aes(x = x, y = y))\"],[13,9,13,14,120,122,\"SYMBOL_FUNCTION_CALL\",true,\"ggplot\"],[13,9,13,14,122,147,\"expr\",false,\"ggplot\"],[13,15,13,15,121,147,\"'('\",true,\"(\"],[13,16,13,32,142,147,\"expr\",false,\"aes(x = x, y = y)\"],[13,16,13,18,123,125,\"SYMBOL_FUNCTION_CALL\",true,\"aes\"],[13,16,13,18,125,142,\"expr\",false,\"aes\"],[13,19,13,19,124,142,\"'('\",true,\"(\"],[13,20,13,20,126,142,\"SYMBOL_SUB\",true,\"x\"],[13,22,13,22,127,142,\"EQ_SUB\",true,\"=\"],[13,24,13,24,128,130,\"SYMBOL\",true,\"x\"],[13,24,13,24,130,142,\"expr\",false,\"x\"],[13,25,13,25,129,142,\"','\",true,\",\"],[13,27,13,27,134,142,\"SYMBOL_SUB\",true,\"y\"],[13,29,13,29,135,142,\"EQ_SUB\",true,\"=\"],[13,31,13,31,136,138,\"SYMBOL\",true,\"y\"],[13,31,13,31,138,142,\"expr\",false,\"y\"],[13,32,13,32,137,142,\"')'\",true,\")\"],[13,33,13,33,143,147,\"')'\",true,\")\"],[13,35,13,35,148,158,\"'+'\",true,\"+\"],[14,9,14,20,156,158,\"expr\",false,\"geom_point()\"],[14,9,14,18,151,153,\"SYMBOL_FUNCTION_CALL\",true,\"geom_point\"],[14,9,14,18,153,156,\"expr\",false,\"geom_point\"],[14,19,14,19,152,156,\"'('\",true,\"(\"],[14,20,14,20,154,156,\"')'\",true,\")\"],[16,1,16,22,184,0,\"expr\",false,\"plot(data2$x, data2$y)\"],[16,1,16,4,163,165,\"SYMBOL_FUNCTION_CALL\",true,\"plot\"],[16,1,16,4,165,184,\"expr\",false,\"plot\"],[16,5,16,5,164,184,\"'('\",true,\"(\"],[16,6,16,12,170,184,\"expr\",false,\"data2$x\"],[16,6,16,10,166,168,\"SYMBOL\",true,\"data2\"],[16,6,16,10,168,170,\"expr\",false,\"data2\"],[16,11,16,11,167,170,\"'$'\",true,\"$\"],[16,12,16,12,169,170,\"SYMBOL\",true,\"x\"],[16,13,16,13,171,184,\"','\",true,\",\"],[16,15,16,21,179,184,\"expr\",false,\"data2$y\"],[16,15,16,19,175,177,\"SYMBOL\",true,\"data2\"],[16,15,16,19,177,179,\"expr\",false,\"data2\"],[16,20,16,20,176,179,\"'$'\",true,\"$\"],[16,21,16,21,178,179,\"SYMBOL\",true,\"y\"],[16,22,16,22,180,184,\"')'\",true,\")\"],[17,1,17,24,209,0,\"expr\",false,\"points(data2$x, data2$y)\"],[17,1,17,6,188,190,\"SYMBOL_FUNCTION_CALL\",true,\"points\"],[17,1,17,6,190,209,\"expr\",false,\"points\"],[17,7,17,7,189,209,\"'('\",true,\"(\"],[17,8,17,14,195,209,\"expr\",false,\"data2$x\"],[17,8,17,12,191,193,\"SYMBOL\",true,\"data2\"],[17,8,17,12,193,195,\"expr\",false,\"data2\"],[17,13,17,13,192,195,\"'$'\",true,\"$\"],[17,14,17,14,194,195,\"SYMBOL\",true,\"x\"],[17,15,17,15,196,209,\"','\",true,\",\"],[17,17,17,23,204,209,\"expr\",false,\"data2$y\"],[17,17,17,21,200,202,\"SYMBOL\",true,\"data2\"],[17,17,17,21,202,204,\"expr\",false,\"data2\"],[17,22,17,22,201,204,\"'$'\",true,\"$\"],[17,23,17,23,203,204,\"SYMBOL\",true,\"y\"],[17,24,17,24,205,209,\"')'\",true,\")\"],[19,1,19,20,235,0,\"expr\",false,\"print(mean(data2$k))\"],[19,1,19,5,215,217,\"SYMBOL_FUNCTION_CALL\",true,\"print\"],[19,1,19,5,217,235,\"expr\",false,\"print\"],[19,6,19,6,216,235,\"'('\",true,\"(\"],[19,7,19,19,230,235,\"expr\",false,\"mean(data2$k)\"],[19,7,19,10,218,220,\"SYMBOL_FUNCTION_CALL\",true,\"mean\"],[19,7,19,10,220,230,\"expr\",false,\"mean\"],[19,11,19,11,219,230,\"'('\",true,\"(\"],[19,12,19,18,225,230,\"expr\",false,\"data2$k\"],[19,12,19,16,221,223,\"SYMBOL\",true,\"data2\"],[19,12,19,16,223,225,\"expr\",false,\"data2\"],[19,17,19,17,222,225,\"'$'\",true,\"$\"],[19,18,19,18,224,225,\"SYMBOL\",true,\"k\"],[19,19,19,19,226,230,\"')'\",true,\")\"],[19,20,19,20,231,235,\"')'\",true,\")\"]","filePath":"/tmp/tmp-5394-VSCGGzHh4s3O-.R"}],".meta":{}},"normalize":{"ast":{"type":"RProject","files":[{"root":{"type":"RExpressionList","children":[{"type":"RFunctionCall","named":true,"location":[1,1,1,7],"lexeme":"library","functionName":{"type":"RSymbol","location":[1,1,1,7],"content":"library","lexeme":"library","info":{"fullRange":[1,1,1,15],"adToks":[],"id":0,"parent":3,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-5394-VSCGGzHh4s3O-.R"}},"arguments":[{"type":"RArgument","location":[1,9,1,14],"lexeme":"ggplot","value":{"type":"RSymbol","location":[1,9,1,14],"content":"ggplot","lexeme":"ggplot","info":{"fullRange":[1,9,1,14],"adToks":[],"id":1,"parent":2,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-5394-VSCGGzHh4s3O-.R"}},"info":{"fullRange":[1,9,1,14],"adToks":[],"id":2,"parent":3,"nest":0,"file":"/tmp/tmp-5394-VSCGGzHh4s3O-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[1,1,1,15],"adToks":[],"id":3,"parent":90,"nest":0,"file":"/tmp/tmp-5394-VSCGGzHh4s3O-.R","index":0,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[2,1,2,7],"lexeme":"library","functionName":{"type":"RSymbol","location":[2,1,2,7],"content":"library","lexeme":"library","info":{"fullRange":[2,1,2,14],"adToks":[],"id":4,"parent":7,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-5394-VSCGGzHh4s3O-.R"}},"arguments":[{"type":"RArgument","location":[2,9,2,13],"lexeme":"dplyr","value":{"type":"RSymbol","location":[2,9,2,13],"content":"dplyr","lexeme":"dplyr","info":{"fullRange":[2,9,2,13],"adToks":[],"id":5,"parent":6,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-5394-VSCGGzHh4s3O-.R"}},"info":{"fullRange":[2,9,2,13],"adToks":[],"id":6,"parent":7,"nest":0,"file":"/tmp/tmp-5394-VSCGGzHh4s3O-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[2,1,2,14],"adToks":[],"id":7,"parent":90,"nest":0,"file":"/tmp/tmp-5394-VSCGGzHh4s3O-.R","index":1,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[3,1,3,7],"lexeme":"library","functionName":{"type":"RSymbol","location":[3,1,3,7],"content":"library","lexeme":"library","info":{"fullRange":[3,1,3,14],"adToks":[],"id":8,"parent":11,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-5394-VSCGGzHh4s3O-.R"}},"arguments":[{"type":"RArgument","location":[3,9,3,13],"lexeme":"readr","value":{"type":"RSymbol","location":[3,9,3,13],"content":"readr","lexeme":"readr","info":{"fullRange":[3,9,3,13],"adToks":[],"id":9,"parent":10,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-5394-VSCGGzHh4s3O-.R"}},"info":{"fullRange":[3,9,3,13],"adToks":[],"id":10,"parent":11,"nest":0,"file":"/tmp/tmp-5394-VSCGGzHh4s3O-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[3,1,3,14],"adToks":[],"id":11,"parent":90,"nest":0,"file":"/tmp/tmp-5394-VSCGGzHh4s3O-.R","index":2,"role":"el-c"}},{"type":"RBinaryOp","location":[6,6,6,7],"lhs":{"type":"RSymbol","location":[6,1,6,4],"content":"data","lexeme":"data","info":{"fullRange":[6,1,6,4],"adToks":[],"id":12,"parent":17,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-5394-VSCGGzHh4s3O-.R"}},"rhs":{"type":"RFunctionCall","named":true,"location":[6,9,6,16],"lexeme":"read_csv","functionName":{"type":"RSymbol","location":[6,9,6,16],"content":"read_csv","lexeme":"read_csv","info":{"fullRange":[6,9,6,28],"adToks":[],"id":13,"parent":16,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-5394-VSCGGzHh4s3O-.R"}},"arguments":[{"type":"RArgument","location":[6,18,6,27],"lexeme":"'data.csv'","value":{"type":"RString","location":[6,18,6,27],"content":{"str":"data.csv","quotes":"'"},"lexeme":"'data.csv'","info":{"fullRange":[6,18,6,27],"adToks":[],"id":14,"parent":15,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-5394-VSCGGzHh4s3O-.R"}},"info":{"fullRange":[6,18,6,27],"adToks":[],"id":15,"parent":16,"nest":0,"file":"/tmp/tmp-5394-VSCGGzHh4s3O-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[6,9,6,28],"adToks":[],"id":16,"parent":17,"nest":0,"file":"/tmp/tmp-5394-VSCGGzHh4s3O-.R","index":1,"role":"bin-r"}},"operator":"<-","lexeme":"<-","info":{"fullRange":[6,1,6,28],"adToks":[{"type":"RComment","location":[5,1,5,25],"lexeme":"# read data with read_csv","info":{"fullRange":[6,1,6,28],"adToks":[]}}],"id":17,"parent":90,"nest":0,"file":"/tmp/tmp-5394-VSCGGzHh4s3O-.R","index":3,"role":"el-c"}},{"type":"RBinaryOp","location":[7,7,7,8],"lhs":{"type":"RSymbol","location":[7,1,7,5],"content":"data2","lexeme":"data2","info":{"fullRange":[7,1,7,5],"adToks":[],"id":18,"parent":23,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-5394-VSCGGzHh4s3O-.R"}},"rhs":{"type":"RFunctionCall","named":true,"location":[7,10,7,17],"lexeme":"read_csv","functionName":{"type":"RSymbol","location":[7,10,7,17],"content":"read_csv","lexeme":"read_csv","info":{"fullRange":[7,10,7,30],"adToks":[],"id":19,"parent":22,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-5394-VSCGGzHh4s3O-.R"}},"arguments":[{"type":"RArgument","location":[7,19,7,29],"lexeme":"'data2.csv'","value":{"type":"RString","location":[7,19,7,29],"content":{"str":"data2.csv","quotes":"'"},"lexeme":"'data2.csv'","info":{"fullRange":[7,19,7,29],"adToks":[],"id":20,"parent":21,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-5394-VSCGGzHh4s3O-.R"}},"info":{"fullRange":[7,19,7,29],"adToks":[],"id":21,"parent":22,"nest":0,"file":"/tmp/tmp-5394-VSCGGzHh4s3O-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[7,10,7,30],"adToks":[],"id":22,"parent":23,"nest":0,"file":"/tmp/tmp-5394-VSCGGzHh4s3O-.R","index":1,"role":"bin-r"}},"operator":"<-","lexeme":"<-","info":{"fullRange":[7,1,7,30],"adToks":[],"id":23,"parent":90,"nest":0,"file":"/tmp/tmp-5394-VSCGGzHh4s3O-.R","index":4,"role":"el-c"}},{"type":"RBinaryOp","location":[9,3,9,4],"lhs":{"type":"RSymbol","location":[9,1,9,1],"content":"m","lexeme":"m","info":{"fullRange":[9,1,9,1],"adToks":[],"id":24,"parent":32,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-5394-VSCGGzHh4s3O-.R"}},"rhs":{"type":"RFunctionCall","named":true,"location":[9,6,9,9],"lexeme":"mean","functionName":{"type":"RSymbol","location":[9,6,9,9],"content":"mean","lexeme":"mean","info":{"fullRange":[9,6,9,17],"adToks":[],"id":25,"parent":31,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-5394-VSCGGzHh4s3O-.R"}},"arguments":[{"type":"RArgument","location":[9,11,9,16],"lexeme":"data$x","value":{"type":"RAccess","location":[9,15,9,15],"lexeme":"$","accessed":{"type":"RSymbol","location":[9,11,9,14],"content":"data","lexeme":"data","info":{"fullRange":[9,11,9,14],"adToks":[],"id":26,"parent":29,"role":"acc","index":0,"nest":0,"file":"/tmp/tmp-5394-VSCGGzHh4s3O-.R"}},"operator":"$","access":[{"type":"RArgument","location":[9,16,9,16],"lexeme":"x","value":{"type":"RSymbol","location":[9,16,9,16],"content":"x","lexeme":"x","info":{"fullRange":[9,16,9,16],"adToks":[],"id":27,"parent":28,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-5394-VSCGGzHh4s3O-.R"}},"info":{"fullRange":[9,16,9,16],"adToks":[],"id":28,"parent":29,"nest":0,"file":"/tmp/tmp-5394-VSCGGzHh4s3O-.R","index":1,"role":"idx-acc"}}],"info":{"fullRange":[9,11,9,16],"adToks":[],"id":29,"parent":30,"nest":0,"file":"/tmp/tmp-5394-VSCGGzHh4s3O-.R","index":0,"role":"arg-v"}},"info":{"fullRange":[9,11,9,16],"adToks":[],"id":30,"parent":31,"nest":0,"file":"/tmp/tmp-5394-VSCGGzHh4s3O-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[9,6,9,17],"adToks":[],"id":31,"parent":32,"nest":0,"file":"/tmp/tmp-5394-VSCGGzHh4s3O-.R","index":1,"role":"bin-r"}},"operator":"<-","lexeme":"<-","info":{"fullRange":[9,1,9,17],"adToks":[],"id":32,"parent":90,"nest":0,"file":"/tmp/tmp-5394-VSCGGzHh4s3O-.R","index":5,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[10,1,10,5],"lexeme":"print","functionName":{"type":"RSymbol","location":[10,1,10,5],"content":"print","lexeme":"print","info":{"fullRange":[10,1,10,8],"adToks":[],"id":33,"parent":36,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-5394-VSCGGzHh4s3O-.R"}},"arguments":[{"type":"RArgument","location":[10,7,10,7],"lexeme":"m","value":{"type":"RSymbol","location":[10,7,10,7],"content":"m","lexeme":"m","info":{"fullRange":[10,7,10,7],"adToks":[],"id":34,"parent":35,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-5394-VSCGGzHh4s3O-.R"}},"info":{"fullRange":[10,7,10,7],"adToks":[],"id":35,"parent":36,"nest":0,"file":"/tmp/tmp-5394-VSCGGzHh4s3O-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[10,1,10,8],"adToks":[],"id":36,"parent":90,"nest":0,"file":"/tmp/tmp-5394-VSCGGzHh4s3O-.R","index":6,"role":"el-c"}},{"type":"RBinaryOp","location":[13,35,13,35],"lhs":{"type":"RFunctionCall","named":true,"infixSpecial":true,"lexeme":"data %>%\n\tggplot(aes(x = x, y = y))","location":[12,6,12,8],"functionName":{"type":"RSymbol","location":[12,6,12,8],"lexeme":"%>%","content":"%>%","info":{"id":37,"parent":52,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-5394-VSCGGzHh4s3O-.R"}},"arguments":[{"type":"RArgument","location":[12,1,12,4],"value":{"type":"RSymbol","location":[12,1,12,4],"content":"data","lexeme":"data","info":{"fullRange":[12,1,12,4],"adToks":[],"id":38,"parent":39,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-5394-VSCGGzHh4s3O-.R"}},"lexeme":"data","info":{"id":39,"parent":52,"nest":0,"file":"/tmp/tmp-5394-VSCGGzHh4s3O-.R","index":1,"role":"call-arg"}},{"type":"RArgument","location":[13,9,13,14],"value":{"type":"RFunctionCall","named":true,"location":[13,9,13,14],"lexeme":"ggplot","functionName":{"type":"RSymbol","location":[13,9,13,14],"content":"ggplot","lexeme":"ggplot","info":{"fullRange":[13,9,13,33],"adToks":[],"id":40,"parent":50,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-5394-VSCGGzHh4s3O-.R"}},"arguments":[{"type":"RArgument","location":[13,16,13,32],"lexeme":"aes(x = x, y = y)","value":{"type":"RFunctionCall","named":true,"location":[13,16,13,18],"lexeme":"aes","functionName":{"type":"RSymbol","location":[13,16,13,18],"content":"aes","lexeme":"aes","info":{"fullRange":[13,16,13,32],"adToks":[],"id":41,"parent":48,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-5394-VSCGGzHh4s3O-.R"}},"arguments":[{"type":"RArgument","location":[13,20,13,20],"lexeme":"x","name":{"type":"RSymbol","location":[13,20,13,20],"content":"x","lexeme":"x","info":{"fullRange":[13,20,13,20],"adToks":[],"id":42,"parent":44,"role":"arg-n","index":0,"nest":0,"file":"/tmp/tmp-5394-VSCGGzHh4s3O-.R"}},"value":{"type":"RSymbol","location":[13,24,13,24],"content":"x","lexeme":"x","info":{"fullRange":[13,24,13,24],"adToks":[],"id":43,"parent":44,"role":"arg-v","index":1,"nest":0,"file":"/tmp/tmp-5394-VSCGGzHh4s3O-.R"}},"info":{"fullRange":[13,20,13,20],"adToks":[],"id":44,"parent":48,"nest":0,"file":"/tmp/tmp-5394-VSCGGzHh4s3O-.R","index":1,"role":"call-arg"}},{"type":"RArgument","location":[13,27,13,27],"lexeme":"y","name":{"type":"RSymbol","location":[13,27,13,27],"content":"y","lexeme":"y","info":{"fullRange":[13,27,13,27],"adToks":[],"id":45,"parent":47,"role":"arg-n","index":0,"nest":0,"file":"/tmp/tmp-5394-VSCGGzHh4s3O-.R"}},"value":{"type":"RSymbol","location":[13,31,13,31],"content":"y","lexeme":"y","info":{"fullRange":[13,31,13,31],"adToks":[],"id":46,"parent":47,"role":"arg-v","index":1,"nest":0,"file":"/tmp/tmp-5394-VSCGGzHh4s3O-.R"}},"info":{"fullRange":[13,27,13,27],"adToks":[],"id":47,"parent":48,"nest":0,"file":"/tmp/tmp-5394-VSCGGzHh4s3O-.R","index":2,"role":"call-arg"}}],"info":{"fullRange":[13,16,13,32],"adToks":[],"id":48,"parent":49,"nest":0,"file":"/tmp/tmp-5394-VSCGGzHh4s3O-.R","index":0,"role":"arg-v"}},"info":{"fullRange":[13,16,13,32],"adToks":[],"id":49,"parent":50,"nest":0,"file":"/tmp/tmp-5394-VSCGGzHh4s3O-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[13,9,13,33],"adToks":[],"id":50,"parent":51,"nest":0,"file":"/tmp/tmp-5394-VSCGGzHh4s3O-.R","index":0,"role":"arg-v"}},"lexeme":"ggplot","info":{"id":51,"parent":52,"nest":0,"file":"/tmp/tmp-5394-VSCGGzHh4s3O-.R","index":2,"role":"call-arg"}}],"info":{"adToks":[],"id":52,"parent":55,"nest":0,"file":"/tmp/tmp-5394-VSCGGzHh4s3O-.R","role":"bin-l"}},"rhs":{"type":"RFunctionCall","named":true,"location":[14,9,14,18],"lexeme":"geom_point","functionName":{"type":"RSymbol","location":[14,9,14,18],"content":"geom_point","lexeme":"geom_point","info":{"fullRange":[14,9,14,20],"adToks":[],"id":53,"parent":54,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-5394-VSCGGzHh4s3O-.R"}},"arguments":[],"info":{"fullRange":[14,9,14,20],"adToks":[],"id":54,"parent":55,"nest":0,"file":"/tmp/tmp-5394-VSCGGzHh4s3O-.R","index":1,"role":"bin-r"}},"operator":"+","lexeme":"+","info":{"fullRange":[12,1,14,20],"adToks":[],"id":55,"parent":90,"nest":0,"file":"/tmp/tmp-5394-VSCGGzHh4s3O-.R","index":7,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[16,1,16,4],"lexeme":"plot","functionName":{"type":"RSymbol","location":[16,1,16,4],"content":"plot","lexeme":"plot","info":{"fullRange":[16,1,16,22],"adToks":[],"id":56,"parent":67,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-5394-VSCGGzHh4s3O-.R"}},"arguments":[{"type":"RArgument","location":[16,6,16,12],"lexeme":"data2$x","value":{"type":"RAccess","location":[16,11,16,11],"lexeme":"$","accessed":{"type":"RSymbol","location":[16,6,16,10],"content":"data2","lexeme":"data2","info":{"fullRange":[16,6,16,10],"adToks":[],"id":57,"parent":60,"role":"acc","index":0,"nest":0,"fi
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
