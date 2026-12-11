_<span title="an overview of flowR's interface">Generated</span> from '[wiki-interface.ts](https://github.com/flowr-analysis/flowr/tree/main/src/documentation/wiki-interface.ts "src/documentation/wiki-interface.ts")' on 2026-12-11, 10:47:48 UTC (v2.17.22, R v4.5.0), do not edit directly._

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
Query: absint (3 ms)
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
{"type":"response-file-analysis","format":"json","id":"1","results":{"parse":{"files":[{"parsed":"[1,1,1,6,7,0,\"expr\",false,\"x <- 1\"],[1,1,1,1,1,3,\"SYMBOL\",true,\"x\"],[1,1,1,1,3,7,\"expr\",false,\"x\"],[1,3,1,4,2,7,\"LEFT_ASSIGN\",true,\"<-\"],[1,6,1,6,4,5,\"NUM_CONST\",true,\"1\"],[1,6,1,6,5,7,\"expr\",false,\"1\"],[2,1,2,5,16,0,\"expr\",false,\"x + 1\"],[2,1,2,1,10,12,\"SYMBOL\",true,\"x\"],[2,1,2,1,12,16,\"expr\",false,\"x\"],[2,3,2,3,11,16,\"'+'\",true,\"+\"],[2,5,2,5,13,14,\"NUM_CONST\",true,\"1\"],[2,5,2,5,14,16,\"expr\",false,\"1\"]","filePath":"/tmp/tmp-5551-oeinEP8XBr4s-.R"}],".meta":{}},"normalize":{"ast":{"type":"RProject","files":[{"root":{"type":"RExpressionList","children":[{"type":"RBinaryOp","location":[1,3,1,4],"lhs":{"type":"RSymbol","location":[1,1,1,1],"content":"x","lexeme":"x","info":{"fullRange":[1,1,1,1],"adToks":[],"id":0,"parent":2,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-5551-oeinEP8XBr4s-.R"}},"rhs":{"location":[1,6,1,6],"lexeme":"1","info":{"fullRange":[1,6,1,6],"adToks":[],"id":1,"parent":2,"role":"bin-r","index":1,"nest":0,"file":"/tmp/tmp-5551-oeinEP8XBr4s-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,1,1,6],"adToks":[],"id":2,"parent":6,"nest":0,"file":"/tmp/tmp-5551-oeinEP8XBr4s-.R","index":0,"role":"el-c"}},{"type":"RBinaryOp","location":[2,3,2,3],"lhs":{"type":"RSymbol","location":[2,1,2,1],"content":"x","lexeme":"x","info":{"fullRange":[2,1,2,1],"adToks":[],"id":3,"parent":5,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-5551-oeinEP8XBr4s-.R"}},"rhs":{"location":[2,5,2,5],"lexeme":"1","info":{"fullRange":[2,5,2,5],"adToks":[],"id":4,"parent":5,"role":"bin-r","index":1,"nest":0,"file":"/tmp/tmp-5551-oeinEP8XBr4s-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"operator":"+","lexeme":"+","info":{"fullRange":[2,1,2,5],"adToks":[],"id":5,"parent":6,"nest":0,"file":"/tmp/tmp-5551-oeinEP8XBr4s-.R","index":1,"role":"el-c"}}],"info":{"adToks":[],"id":6,"nest":0,"file":"/tmp/tmp-5551-oeinEP8XBr4s-.R","role":"root","index":0}},"filePath":"/tmp/tmp-5551-oeinEP8XBr4s-.R"}],"info":{"id":7}},".meta":{}},"dataflow":{"unknownReferences":[],"in":[{"nodeId":2,"name":"<-","type":2},{"nodeId":5,"name":"+","type":2}],"out":[{"nodeId":0,"name":"x","type":4,"definedAt":2,"value":[1]}],"environment":{"level":0,"current":{"id":1512,"parent":"<BuiltInEnvironment>","memory":[["x",[{"nodeId":0,"name":"x","type":4,"definedAt":2,"value":[1]}]],["#sink:output",[{"nodeId":5,"name":"#sink:output","type":4,"definedAt":5,"cds":[]}]]],"globalEnv":true}},"graph":{"rootVertices":[1,0,2,3,4,5],"vertexInformation":[[1,{"tag":"value","id":1}],[0,{"tag":"vdef","id":0,"source":[1]}],[2,{"tag":"fcall","id":2,"name":"<-","onlyBuiltin":true,"args":[{"nodeId":0,"type":32},{"nodeId":1,"type":32}],"origin":["builtin:assign"]}],[3,{"tag":"use","id":3}],[4,{"tag":"value","id":4}],[5,{"tag":"fcall","id":5,"name":"+","onlyBuiltin":true,"args":[{"nodeId":3,"type":32},{"nodeId":4,"type":32}],"origin":["builtin:d"]}]],"edgeInformation":[[2,[[1,{"types":65}],[0,{"types":72}],["built-in:<-",{"types":5}],[3,{"types":4096}]]],[1,[[0,{"types":4096}]]],[0,[[2,{"types":4098}],[1,{"types":2}]]],[5,[[3,{"types":65}],[4,{"types":65}],["built-in:+",{"types":5}]]],[3,[[0,{"types":1}],[4,{"types":4096}]]],[4,[[5,{"types":4096}]]]],"_unknownSideEffects":[],"_ambientAccess":[[5,{"reads":["#options","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}]]},"entryPoint":2,"cfgEntry":1,"exitPoints":[{"type":0,"nodeId":5}],"hooks":[],".meta":{}}}}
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
{"type":"response-file-analysis","format":"json","id":"1","cfg":{"graph":{"roots":[0,1,2,6,5,7,8,12,11,13,14,15,16,17,18,19,23,25,27,29,30,31],"vtxInfos":[[0,[2,0]],[1,[2,1]],[2,[2,2]],[6,[2,6]],[5,[2,5]],[7,[1,7]],[8,[2,8]],[12,[2,12]],[11,[2,11]],[13,[1,13]],[14,[2,14]],[15,[1,15]],[16,[2,16]],[17,[2,17]],[18,[2,18]],[19,[2,19]],[23,[2,23]],[25,[1,25]],[27,[2,27]],[29,[1,29]],[30,[2,30]],[31,[1,31]]],"bbChildren":[],"edgeInfos":[[2,[[6,{"id":15,"when":true}],[12,{"id":15,"when":false}]]],[0,[[1,0]]],[1,[[2,0]]],[7,[[8,0]]],[6,[[5,0]]],[5,[[7,0]]],[8,[[15,0]]],[15,[[17,0]]],[13,[[14,0]]],[12,[[11,0]]],[11,[[13,0]]],[14,[[15,0]]],[19,[[16,0]]],[18,[[19,0]]],[17,[[18,0]]],[25,[[27,0]]],[23,[[25,0]]],[29,[[30,0]]],[27,[[29,0]]],[30,[[16,0]]],[16,[[23,{"id":31,"when":true}],[31,{"id":31,"when":false}]]]],"mayHaveBasicBlocks":false},"entryPoints":[0],"exitPoints":[31],"returns":[],"breaks":[],"nexts":[]},"results":{"parse":{"files":[{"parsed":"[1,1,1,42,38,0,\"expr\",false,\"if(unknown > 0) { x <- 2 } else { x <- 5 }\"],[1,1,1,2,1,38,\"IF\",true,\"if\"],[1,3,1,3,2,38,\"'('\",true,\"(\"],[1,4,1,14,9,38,\"expr\",false,\"unknown > 0\"],[1,4,1,10,3,5,\"SYMBOL\",true,\"unknown\"],[1,4,1,10,5,9,\"expr\",false,\"unknown\"],[1,12,1,12,4,9,\"GT\",true,\">\"],[1,14,1,14,6,7,\"NUM_CONST\",true,\"0\"],[1,14,1,14,7,9,\"expr\",false,\"0\"],[1,15,1,15,8,38,\"')'\",true,\")\"],[1,17,1,26,22,38,\"expr\",false,\"{ x <- 2 }\"],[1,17,1,17,12,22,\"'{'\",true,\"{\"],[1,19,1,24,19,22,\"expr\",false,\"x <- 2\"],[1,19,1,19,13,15,\"SYMBOL\",true,\"x\"],[1,19,1,19,15,19,\"expr\",false,\"x\"],[1,21,1,22,14,19,\"LEFT_ASSIGN\",true,\"<-\"],[1,24,1,24,16,17,\"NUM_CONST\",true,\"2\"],[1,24,1,24,17,19,\"expr\",false,\"2\"],[1,26,1,26,18,22,\"'}'\",true,\"}\"],[1,28,1,31,23,38,\"ELSE\",true,\"else\"],[1,33,1,42,35,38,\"expr\",false,\"{ x <- 5 }\"],[1,33,1,33,25,35,\"'{'\",true,\"{\"],[1,35,1,40,32,35,\"expr\",false,\"x <- 5\"],[1,35,1,35,26,28,\"SYMBOL\",true,\"x\"],[1,35,1,35,28,32,\"expr\",false,\"x\"],[1,37,1,38,27,32,\"LEFT_ASSIGN\",true,\"<-\"],[1,40,1,40,29,30,\"NUM_CONST\",true,\"5\"],[1,40,1,40,30,32,\"expr\",false,\"5\"],[1,42,1,42,31,35,\"'}'\",true,\"}\"],[2,1,2,36,84,0,\"expr\",false,\"for(i in 1:x) { print(x); print(i) }\"],[2,1,2,3,41,84,\"FOR\",true,\"for\"],[2,4,2,13,53,84,\"forcond\",false,\"(i in 1:x)\"],[2,4,2,4,42,53,\"'('\",true,\"(\"],[2,5,2,5,43,53,\"SYMBOL\",true,\"i\"],[2,7,2,8,44,53,\"IN\",true,\"in\"],[2,10,2,12,51,53,\"expr\",false,\"1:x\"],[2,10,2,10,45,46,\"NUM_CONST\",true,\"1\"],[2,10,2,10,46,51,\"expr\",false,\"1\"],[2,11,2,11,47,51,\"':'\",true,\":\"],[2,12,2,12,48,50,\"SYMBOL\",true,\"x\"],[2,12,2,12,50,51,\"expr\",false,\"x\"],[2,13,2,13,49,53,\"')'\",true,\")\"],[2,15,2,36,81,84,\"expr\",false,\"{ print(x); print(i) }\"],[2,15,2,15,54,81,\"'{'\",true,\"{\"],[2,17,2,24,64,81,\"expr\",false,\"print(x)\"],[2,17,2,21,55,57,\"SYMBOL_FUNCTION_CALL\",true,\"print\"],[2,17,2,21,57,64,\"expr\",false,\"print\"],[2,22,2,22,56,64,\"'('\",true,\"(\"],[2,23,2,23,58,60,\"SYMBOL\",true,\"x\"],[2,23,2,23,60,64,\"expr\",false,\"x\"],[2,24,2,24,59,64,\"')'\",true,\")\"],[2,25,2,25,65,81,\"';'\",true,\";\"],[2,27,2,34,77,81,\"expr\",false,\"print(i)\"],[2,27,2,31,68,70,\"SYMBOL_FUNCTION_CALL\",true,\"print\"],[2,27,2,31,70,77,\"expr\",false,\"print\"],[2,32,2,32,69,77,\"'('\",true,\"(\"],[2,33,2,33,71,73,\"SYMBOL\",true,\"i\"],[2,33,2,33,73,77,\"expr\",false,\"i\"],[2,34,2,34,72,77,\"')'\",true,\")\"],[2,36,2,36,78,81,\"'}'\",true,\"}\"]","filePath":"/tmp/tmp-5551-PfT8Qj3Ef1BH-.R"}],".meta":{}},"normalize":{"ast":{"type":"RProject","files":[{"root":{"type":"RExpressionList","children":[{"type":"RIfThenElse","condition":{"type":"RBinaryOp","location":[1,12,1,12],"lhs":{"type":"RSymbol","location":[1,4,1,10],"content":"unknown","lexeme":"unknown","info":{"fullRange":[1,4,1,10],"adToks":[],"id":0,"parent":2,"role":"bin-l","index":0,"nest":1,"file":"/tmp/tmp-5551-PfT8Qj3Ef1BH-.R"}},"rhs":{"location":[1,14,1,14],"lexeme":"0","info":{"fullRange":[1,14,1,14],"adToks":[],"id":1,"parent":2,"role":"bin-r","index":1,"nest":1,"file":"/tmp/tmp-5551-PfT8Qj3Ef1BH-.R"},"type":"RNumber","content":{"num":0,"complexNumber":false,"markedAsInt":false}},"operator":">","lexeme":">","info":{"fullRange":[1,4,1,14],"adToks":[],"id":2,"parent":15,"nest":1,"file":"/tmp/tmp-5551-PfT8Qj3Ef1BH-.R","role":"if-c"}},"then":{"type":"RExpressionList","children":[{"type":"RBinaryOp","location":[1,21,1,22],"lhs":{"type":"RSymbol","location":[1,19,1,19],"content":"x","lexeme":"x","info":{"fullRange":[1,19,1,19],"adToks":[],"id":5,"parent":7,"role":"bin-l","index":0,"nest":1,"file":"/tmp/tmp-5551-PfT8Qj3Ef1BH-.R"}},"rhs":{"location":[1,24,1,24],"lexeme":"2","info":{"fullRange":[1,24,1,24],"adToks":[],"id":6,"parent":7,"role":"bin-r","index":1,"nest":1,"file":"/tmp/tmp-5551-PfT8Qj3Ef1BH-.R"},"type":"RNumber","content":{"num":2,"complexNumber":false,"markedAsInt":false}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,19,1,24],"adToks":[],"id":7,"parent":8,"nest":1,"file":"/tmp/tmp-5551-PfT8Qj3Ef1BH-.R","index":0,"role":"el-c"}}],"grouping":[{"type":"RSymbol","location":[1,17,1,17],"content":"{","lexeme":"{","info":{"fullRange":[1,17,1,26],"adToks":[],"id":3,"parent":8,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-5551-PfT8Qj3Ef1BH-.R"}},{"type":"RSymbol","location":[1,26,1,26],"content":"}","lexeme":"}","info":{"fullRange":[1,17,1,26],"adToks":[],"id":4,"parent":8,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-5551-PfT8Qj3Ef1BH-.R"}}],"info":{"adToks":[],"id":8,"parent":15,"nest":1,"file":"/tmp/tmp-5551-PfT8Qj3Ef1BH-.R","index":1,"role":"if-then"}},"location":[1,1,1,2],"lexeme":"if","info":{"fullRange":[1,1,1,42],"adToks":[],"id":15,"parent":32,"nest":1,"file":"/tmp/tmp-5551-PfT8Qj3Ef1BH-.R","index":0,"role":"el-c"},"otherwise":{"type":"RExpressionList","children":[{"type":"RBinaryOp","location":[1,37,1,38],"lhs":{"type":"RSymbol","location":[1,35,1,35],"content":"x","lexeme":"x","info":{"fullRange":[1,35,1,35],"adToks":[],"id":11,"parent":13,"role":"bin-l","index":0,"nest":1,"file":"/tmp/tmp-5551-PfT8Qj3Ef1BH-.R"}},"rhs":{"location":[1,40,1,40],"lexeme":"5","info":{"fullRange":[1,40,1,40],"adToks":[],"id":12,"parent":13,"role":"bin-r","index":1,"nest":1,"file":"/tmp/tmp-5551-PfT8Qj3Ef1BH-.R"},"type":"RNumber","content":{"num":5,"complexNumber":false,"markedAsInt":false}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,35,1,40],"adToks":[],"id":13,"parent":14,"nest":1,"file":"/tmp/tmp-5551-PfT8Qj3Ef1BH-.R","index":0,"role":"el-c"}}],"grouping":[{"type":"RSymbol","location":[1,33,1,33],"content":"{","lexeme":"{","info":{"fullRange":[1,33,1,42],"adToks":[],"id":9,"parent":14,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-5551-PfT8Qj3Ef1BH-.R"}},{"type":"RSymbol","location":[1,42,1,42],"content":"}","lexeme":"}","info":{"fullRange":[1,33,1,42],"adToks":[],"id":10,"parent":14,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-5551-PfT8Qj3Ef1BH-.R"}}],"info":{"adToks":[],"id":14,"parent":15,"nest":1,"file":"/tmp/tmp-5551-PfT8Qj3Ef1BH-.R","index":2,"role":"if-other"}}},{"type":"RForLoop","variable":{"type":"RSymbol","location":[2,5,2,5],"content":"i","lexeme":"i","info":{"adToks":[],"id":16,"parent":31,"role":"for-var","index":0,"nest":1,"file":"/tmp/tmp-5551-PfT8Qj3Ef1BH-.R"}},"vector":{"type":"RBinaryOp","location":[2,11,2,11],"lhs":{"location":[2,10,2,10],"lexeme":"1","info":{"fullRange":[2,10,2,10],"adToks":[],"id":17,"parent":19,"role":"bin-l","index":0,"nest":1,"file":"/tmp/tmp-5551-PfT8Qj3Ef1BH-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"rhs":{"type":"RSymbol","location":[2,12,2,12],"content":"x","lexeme":"x","info":{"fullRange":[2,12,2,12],"adToks":[],"id":18,"parent":19,"role":"bin-r","index":1,"nest":1,"file":"/tmp/tmp-5551-PfT8Qj3Ef1BH-.R"}},"operator":":","lexeme":":","info":{"fullRange":[2,10,2,12],"adToks":[],"id":19,"parent":31,"nest":1,"file":"/tmp/tmp-5551-PfT8Qj3Ef1BH-.R","index":1,"role":"for-vec"}},"body":{"type":"RExpressionList","children":[{"type":"RFunctionCall","named":true,"location":[2,17,2,21],"lexeme":"print","functionName":{"type":"RSymbol","location":[2,17,2,21],"content":"print","lexeme":"print","info":{"fullRange":[2,17,2,24],"adToks":[],"id":22,"parent":25,"role":"call-name","index":0,"nest":1,"file":"/tmp/tmp-5551-PfT8Qj3Ef1BH-.R"}},"arguments":[{"type":"RArgument","location":[2,23,2,23],"lexeme":"x","value":{"type":"RSymbol","location":[2,23,2,23],"content":"x","lexeme":"x","info":{"fullRange":[2,23,2,23],"adToks":[],"id":23,"parent":24,"role":"arg-v","index":0,"nest":1,"file":"/tmp/tmp-5551-PfT8Qj3Ef1BH-.R"}},"info":{"fullRange":[2,23,2,23],"adToks":[],"id":24,"parent":25,"nest":1,"file":"/tmp/tmp-5551-PfT8Qj3Ef1BH-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[2,17,2,24],"adToks":[],"id":25,"parent":30,"nest":1,"file":"/tmp/tmp-5551-PfT8Qj3Ef1BH-.R","index":0,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[2,27,2,31],"lexeme":"print","functionName":{"type":"RSymbol","location":[2,27,2,31],"content":"print","lexeme":"print","info":{"fullRange":[2,27,2,34],"adToks":[],"id":26,"parent":29,"role":"call-name","index":0,"nest":1,"file":"/tmp/tmp-5551-PfT8Qj3Ef1BH-.R"}},"arguments":[{"type":"RArgument","location":[2,33,2,33],"lexeme":"i","value":{"type":"RSymbol","location":[2,33,2,33],"content":"i","lexeme":"i","info":{"fullRange":[2,33,2,33],"adToks":[],"id":27,"parent":28,"role":"arg-v","index":0,"nest":1,"file":"/tmp/tmp-5551-PfT8Qj3Ef1BH-.R"}},"info":{"fullRange":[2,33,2,33],"adToks":[],"id":28,"parent":29,"nest":1,"file":"/tmp/tmp-5551-PfT8Qj3Ef1BH-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[2,27,2,34],"adToks":[],"id":29,"parent":30,"nest":1,"file":"/tmp/tmp-5551-PfT8Qj3Ef1BH-.R","index":1,"role":"el-c"}}],"grouping":[{"type":"RSymbol","location":[2,15,2,15],"content":"{","lexeme":"{","info":{"fullRange":[2,15,2,36],"adToks":[],"id":20,"parent":30,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-5551-PfT8Qj3Ef1BH-.R"}},{"type":"RSymbol","location":[2,36,2,36],"content":"}","lexeme":"}","info":{"fullRange":[2,15,2,36],"adToks":[],"id":21,"parent":30,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-5551-PfT8Qj3Ef1BH-.R"}}],"info":{"adToks":[],"id":30,"parent":31,"nest":1,"file":"/tmp/tmp-5551-PfT8Qj3Ef1BH-.R","index":2,"role":"for-b"}},"lexeme":"for","info":{"fullRange":[2,1,2,36],"adToks":[],"id":31,"parent":32,"nest":1,"file":"/tmp/tmp-5551-PfT8Qj3Ef1BH-.R","index":1,"role":"el-c"},"location":[2,1,2,3]}],"info":{"adToks":[],"id":32,"nest":0,"file":"/tmp/tmp-5551-PfT8Qj3Ef1BH-.R","role":"root","index":0}},"filePath":"/tmp/tmp-5551-PfT8Qj3Ef1BH-.R"}],"info":{"id":33}},".meta":{}},"dataflow":{"unknownReferences":[],"in":[{"nodeId":15,"name":"if","type":2},{"nodeId":0,"name":"unknown","type":1024},{"nodeId":2,"name":">","type":2},{"nodeId":7,"name":"<-","cds":[{"id":15,"when":true}],"type":2},{"nodeId":13,"name":"<-","cds":[{"id":15,"when":false}],"type":2},{"nodeId":8,"name":"{","cds":[{"id":15,"when":true}],"type":2},{"nodeId":14,"name":"{","cds":[{"id":15,"when":false}],"type":2},{"nodeId":31,"name":"for","type":2},{"nodeId":19,"name":":","type":2},{"nodeId":25,"name":"print","type":2},{"nodeId":29,"name":"print","type":2}],"out":[{"nodeId":5,"name":"x","type":4,"definedAt":7,"cds":[{"id":15,"when":true}],"value":[6]},{"nodeId":11,"name":"x","type":4,"definedAt":13,"cds":[{"id":15,"when":false}],"value":[12]},{"nodeId":16,"name":"i","type":1}],"environment":{"level":0,"current":{"id":1540,"parent":"<BuiltInEnvironment>","memory":[["x",[{"nodeId":5,"name":"x","type":4,"definedAt":7,"cds":[{"id":15,"when":true}],"value":[6]},{"nodeId":11,"name":"x","type":4,"definedAt":13,"cds":[{"id":15,"when":false}],"value":[12]}]],["#sink:output",[{"nodeId":15,"name":"#sink:output","type":4,"definedAt":15,"cds":[]},{"nodeId":25,"name":"#sink:output","type":4,"definedAt":25,"cds":[]},{"nodeId":29,"name":"#sink:output","type":4,"definedAt":29,"cds":[]}]],["i",[{"nodeId":16,"name":"i","type":1,"definedAt":31,"value":[19],"iterated":true}]]],"globalEnv":true}},"graph":{"rootVertices":[0,1,2,6,5,7,8,12,11,13,14,15,16,17,18,19,23,25,27,29,30,31],"vertexInformation":[[0,{"tag":"use","id":0}],[1,{"tag":"value","id":1}],[2,{"tag":"fcall","id":2,"name":">","onlyBuiltin":true,"args":[{"nodeId":0,"type":32},{"nodeId":1,"type":32}],"origin":["builtin:d"]}],[6,{"tag":"value","id":6}],[5,{"tag":"vdef","id":5,"cds":[{"id":15,"when":true}],"source":[6]}],[7,{"tag":"fcall","id":7,"name":"<-","onlyBuiltin":true,"cds":[{"id":15,"when":true}],"args":[{"nodeId":5,"type":32},{"nodeId":6,"type":32}],"origin":["builtin:assign"]}],[8,{"tag":"fcall","id":8,"name":"{","onlyBuiltin":true,"cds":[{"id":15,"when":true}],"args":[{"nodeId":7,"type":32}],"origin":["builtin:el"]}],[12,{"tag":"value","id":12}],[11,{"tag":"vdef","id":11,"cds":[{"id":15,"when":false}],"source":[12]}],[13,{"tag":"fcall","id":13,"name":"<-","onlyBuiltin":true,"cds":[{"id":15,"when":false}],"args":[{"nodeId":11,"type":32},{"nodeId":12,"type":32}],"origin":["builtin:assign"]}],[14,{"tag":"fcall","id":14,"name":"{","onlyBuiltin":true,"cds":[{"id":15,"when":false}],"args":[{"nodeId":13,"type":32}],"origin":["builtin:el"]}],[15,{"tag":"fcall","id":15,"name":"if","onlyBuiltin":true,"args":[{"nodeId":2,"type":32},{"nodeId":8,"type":32},{"nodeId":14,"type":32}],"origin":["builtin:ite"]}],[16,{"tag":"vdef","id":16,"source":[19]}],[17,{"tag":"value","id":17}],[18,{"tag":"use","id":18}],[19,{"tag":"fcall","id":19,"name":":","onlyBuiltin":true,"args":[{"nodeId":17,"type":32},{"nodeId":18,"type":32}],"origin":["builtin:d"]}],[23,{"tag":"use","id":23,"cds":[{"id":31,"when":true}]}],[25,{"tag":"fcall","id":25,"name":"print","onlyBuiltin":true,"cds":[{"id":31,"when":true}],"args":[{"nodeId":23,"type":32}],"origin":["builtin:d"]}],[27,{"tag":"use","id":27,"cds":[{"id":31,"when":true}]}],[29,{"tag":"fcall","id":29,"name":"print","onlyBuiltin":true,"cds":[{"id":31,"when":true}],"args":[{"nodeId":27,"type":32}],"origin":["builtin:d"]}],[30,{"tag":"fcall","id":30,"name":"{","onlyBuiltin":true,"cds":[{"id":31,"when":true}],"args":[{"nodeId":25,"type":32},{"nodeId":29,"type":32}],"origin":["builtin:el"]}],[31,{"tag":"fcall","id":31,"name":"for","onlyBuiltin":true,"args":[{"nodeId":16,"type":32},{"nodeId":19,"type":32},{"nodeId":30,"type":32}],"origin":["builtin:fl"]}]],"edgeInformation":[[2,[[0,{"types":65}],[1,{"types":65}],[6,{"types":8192,"cd":{"id":15,"when":true}}],[12,{"types":8192,"cd":{"id":15,"when":false}}],["built-in:>",{"types":5}]]],[0,[[1,{"types":4096}]]],[1,[[2,{"types":4096}]]],[7,[[6,{"types":65}],[5,{"types":72}],["built-in:<-",{"types":5}],[8,{"types":4096}]]],[6,[[5,{"types":4096}]]],[5,[[7,{"types":4098}],[6,{"types":2}]]],[8,[[7,{"types":72}],["built-in:{",{"types":5}],[15,{"types":4096}]]],[15,[[8,{"types":72}],[14,{"types":72}],[2,{"types":65}],["built-in:if",{"types":5}],[17,{"types":4096}]]],[13,[[12,{"types":65}],[11,{"types":72}],["built-in:<-",{"types":5}],[14,{"types":4096}]]],[12,[[11,{"types":4096}]]],[11,[[13,{"types":4098}],[12,{"types":2}]]],[14,[[13,{"types":72}],["built-in:{",{"types":5}],[15,{"types":4096}]]],[19,[[17,{"types":65}],[18,{"types":65}],[16,{"types":4096}],["built-in::",{"types":5}]]],[18,[[5,{"types":1}],[11,{"types":1}],[19,{"types":4096}]]],[17,[[18,{"types":4096}]]],[25,[[23,{"types":73}],["built-in:print",{"types":5}],[27,{"types":4096}]]],[23,[[5,{"types":1}],[11,{"types":1}],[25,{"types":4096}]]],[29,[[27,{"types":73}],["built-in:print",{"types":5}],[30,{"types":4096}]]],[27,[[16,{"types":1}],[29,{"types":4096}]]],[30,[[25,{"types":64}],[29,{"types":72}],["built-in:{",{"types":5}],[16,{"types":4096}]]],[16,[[19,{"types":2}],[23,{"types":8192,"cd":{"id":31,"when":true}}],[31,{"types":8192,"cd":{"id":31,"when":false}}]]],[31,[[16,{"types":64}],[19,{"types":65}],[30,{"types":320}],["built-in:for",{"types":5}]]]],"_unknownSideEffects":[],"_ambientAccess":[[15,{"reads":["#options","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}],[25,{"reads":["#option:digits","#option:width","#option:max.print","#option:digits.secs","#option:useFancyQuotes","#option:scipen","#option:OutDec","#option:*","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}],[29,{"reads":["#options","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}]]},"entryPoint":15,"cfgEntry":0,"exitPoints":[{"type":0,"nodeId":31}],"hooks":[],".meta":{}}}}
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
{"type":"response-file-analysis","format":"compact","id":"1","cfg":"ᯡ࡙䂼ࢀܠ墠⹰ₛ⨢灓䤦栱䀭&℡ᤨ೨‶™堥樲Wؠ㰤䠧〬檧ᅎŢ尵礻ᬅᜲ╌⋈夥峴獊嗳䧊彬⢳ʰfጡ䊐Ōlဢ䲙獑җ㘱瞠傱▊祵ᄨ咸䕍ᖳ䮦嗵㢔ᤉ㛎άᜀג䀢㰠ተ噧0䨫րٔᓺ僪ö⅞ᐭ䬱怫熆㢀⃒*呋བ༲⻱拐挗笧䉬ᙇؠᗢϧ玑ᥙℋ⹌ṧܴ眱䋴  ","results":"ᯡࠣ䄬Ԁ朥ᢠ⹰ڀ■㚑䤦檲ⲐŒ≎ĸó⻀ᬵǸ吠拀ຨ㠠禥Ꮚᐰᨀ㢦瀠‣怫₱⧠ᝪ劭᫺⨡䲂ƴŔƄ¤ȄȠ峀˙憮牲凃㮓✾㸢䉧溔㤦⫋㗈L⨠ጳ౬怪ဣࠠ吡稠䄽ຠበเβ嫹籡㉮唦㴵᱀૦ᗨˈ඲â፼仂⃎晀吮㥳䰚呕睎⽟аⱊᔁ甥⏈兕ਦᬧ䲛敔Ⲱͳ敫玱畖Դ㎿Ⲏ㔊瀍吮❔ٕ垤柺㹃㻲䒦椾†犍倅㦩嬻䛈声←厯⩔ⵖ䏁᭸崹䰸㥍憅䱩玭፿ᯄ偬ₔଠH₶\"晠ȉᘠ᛬φᥒᕭ䣀搠⟃ˠe夠ᷪS࢔㜷ᆰ2䐠̛ᑀⓞ䮢ⰰሴӑ儔娠ϐǬ䠪๷ᕰ⁽ ㊣槢ᨠ̐↰ဤ̤塕၅䧫Ľၔ婪䁍5丠̹嶆䥛Ϣ䀡䗍檖㷾夺ⶩ䛸భÖ疆ᨵ橄䎴昸䊡惚璃欔緲冯⺢㥆ᠨ䣠ⵁ䕓᭎ს᪴ᑴゴ両᳏ፚ❞䠡్ళ㋻㛓㰫䍤⩣ⴅ䩿䟤⛯ܡ⫨渱៉⁍睪΀恐楤㭴ᝂ儦ᄲୠ඀ἁ૔ᒨ䇑悈ඔ䅤†㋠搸珴㈴獔竑Ȁ䡗痵塜㜝ᇍႄ䳊අ沷ህ粰儴护况狉吣緛嚍ⶶ厽ᶥ⟁㶶燽ࠨÁ篎呝䟉睝៞囜㒟⏜࿓疝濇盀㾩㗵熠ਢ㻈෴㈴ƃ偾瑡⊜௬徤㓠㻓።ⲻወ᳗ᐅː唵抴喵䒂㋍㤭䜼瀢䭕䮤䰜从叒䚳䣕ಶܴ癸炒䡋某‭加侩ըう₲䆆慔暥圔倥ዔ摌䓽屖爔ᦄං䞳兜枥狝珚䐂曝璜⾾س羹呁⹣ݔࢌೳ䂃৲㩦ࡒ墑䷢晡ප祲䮋爔瀦ư↱ુ᪰璃嗍㊡痃㍕撌焍㠷摙ᩏ㕃β㉺⏘璽厥ྌ砡枸䮪疒ᮦ濂㺾珪沁⤂▗໛㝂瓊ɭⴌ疂۰抋䧉捧⤡㊘౲て䦋橲૲⢃ᜋ突仢♾ནѢ⥂ψӻᒖ梥ଽ૪౳ঃ澊Ԛ岕獆䍟໊䊄ഝ愸ᶫࠤẲ⁸ಒ‴ྦྷ⪋⡧䢇ⵣ椆੒㢉俢᚜单嚒㗓皀库⯗ᴡ溝ᔒ⁒爒㰺堪ંت暸⢫䐴⦫燐⿦䥣䵪曨۹ᦖ⭁滻桊甑⢆㽢暇羋᷋泲§඗Ẋ檂ྋ婴形᣿⮶㣰殧䪈䰇౴榺䒛矫溵ⰲ懰崜ㇸ幦僷⩮㋶ᠺଁ୕娘殬ᨌ࿧ᇙዅ⤎䬠㶆​猎᳒؍᭎䡃ߧ䫊坴৖叵ڷ矧䐥Ⴀ⡓〵溭䗴俅倵㫔厠⠣䵌↴㈦禙㓕傆├傠唎⣍䝤╔㫥嗟ᾤᲞ唗嶞䝮纪䆈㘾ᨐᳱ㾼ǿᣳ缷剄ᖈ䂼津栾ҍ剩䴠Ǜн䏮⊠⩓╌䰶䀡䯈⪻Ⱡଢぴ榭ࢁ塈ܲ磪?䒈沠Ӄ䦤➢᦮ඤ恫ƪ墫咸ᒡ䢤ᑵằⵇሀ⸡ А䰨ౡᎠ<㍢䆚䤵殧䌘♡畂Ϩ垵ㅔɾ倥㛉ԡ窦Â䃠嵕妰゠䄰ì☋䁒ᕃⰨᅢ䨤₤≈⋃灄值斩僪᧭窦懀ᢢ়䟚঄墚෴梽㈣䨰ⰠŘ琤樑䁇侬àᗅ摇熲帱䁺䯉࠸䈄嵱䴼؀౫ᩑ憔Ш呗洣Ὰ౪㋢璙⟨䋄礏㑱䗂冊Ნᩝɠ叇㪂 玷″༠æaᝡ⥔▼㩥㡓ੴԡお䔑㠡࠳ਰ㭏㌵᱆⊔⟛Ꮕ夈䮠晉汑䜠1毢►ፏ੤Ṱ堮㟬䩽を㐫ᨿ渒搷᥅᧓畀ᜨዖタ䬥䎆Þ〉⃑䓡㷩作吀旗☨ܚ䙉㒒〒倰੄ᨣ䊙ٸҤ堫₰奇ⰲԌ⥺䬥墢獄ɸƀ影ลዢ祄ᆝ‣珫ᝒ䅬Ȝ䜲ራⅠ㈪斚氪呫䄮Ⳳ⥄煤篁૴⬵瑸煲卋媮㕠Ķ缹 ⼩噪瓌癪ൌ絣溪䵫溡⨮⋵橶:᷉ᩌ⴪ᱷ䖰ᝅ㍊梍಑ぉᑐ䐤爼ͱ㙱Ⓖ偙峞㔠娆幠坚⻄粨೔丱嗟᷊⻑䖅⃴冏曖ُ䪮摵≢唸ۊ亻᫱≶ዅ咠ƈ╰ʕ╲u卺䓦檛冩⑙坋Ŷ᪀⩕ዮ䪣刡㫊櫽㛷⥝圛ᔏᜇⲍ坻渓娋䑥⤒㜴経哠Ҧ်Ⳮण㐼奨哒䤀ɢ杵ၒ䨠㋑昬ヤⓌ匡泖ᩤダࡥ㖜潎✗䭭慷պ垄Èਲ਼⻕䕤ᕢ唆ˈᲴѴ䘐㈧拔嫝㮔恎疰ŉ䡂⥅㉶̲╪㓎䭶䆷ካ嫞璏Ỏ⼝ӿ縜堧槖୥⴬畳㓖䊊㫍䴍啽न㮻⯟ᰕ㗔෗䩕⧌伉榱寿ᵣ夋䯗䚄竷嵦瑊ᜉ窿◣ý㐰఻埚r䉗⤛瓦嘋䜚Კ㹶祥搦当᯵㔭Ӵ皑梹⇖᥍㡝捪㥻粉書旯➓㟙侻ၛ䰓櫽঒ㅚࡘ㫤沔狔乺沿⻾䄔䗳掙媶檐ᅗ㬴瞏堎戎Ộ敝獙㷷均矑箿㱐䋹仱斻堭ᬒ䙦Ɣ㋶暦₫䘢ǈe怊⛆ᯓᙔ⸕勉䓂ݸ獷䅥剢䦎⊤ᩣᡁ珓㮻⶛欪筭㌾ඡ哽ܒ⭼ቛ╋⧨ᒙ涹㓬㽥䶞坾妠ᴻ恘ଭ嬆竎⫢杘㭷㐩玽㸀妍凱Ꮶ壤曛᝴溗勣啚㮏θ忡䷙䏸㾫㮗⚣⑕ഘ㙦䍹差宠Ṽᯖ㶓皃᫻囕绦ᜩ䡻䫕幍ܼ䗐糋纜乾犽廨䳳柸囆㪫㉆䰝奛億㨳ㅎ挐䴅摘⻥Ἣ໲吐羶宋ڪ筰ཱ瑨਋Ả擋᯾嵕ㆈ俔ᨊ渖爓〃拆㫁姓ᓴᕿᡇ箐શ甬愂滳籈䨄Უગ̸㗆㢗㠐摒໱๲畍ᷧ睃䙵⍱壷ῑȃ∌䜑ᶭ巛㎠㴳⺑ଡ଼緻掔ݳ淮㨁圣礍Є孽峕ᝐ簇挂๝ㄾ緪‚嚄ṝᡓ僼㏸粏暏ษ櫿ᤕ禳䳹期忯䋼尔登憗䚞恏圐翝憊旌纫纜⢢缶䄑䡡疝懺ⱷ宊堖㢷嬓矻㼗⬔坉㍼⽵ᅵ滚䫺屗毕濆秖ࣃ噿泰5៏笆架⌺Ꮐ呩桞ৗǃ峸洎桵㮸呶柘栯㇆ᕔ檞ܓ淄氨憂愑ᶹ෮椾⯖䞩崎澮ٔᏕ嶠ᎾЪ厷ท捎䣖枪㱘潞Ӓឯ僡浾碐⧅㲈ᛡ帐⮲ᶝ⏆✔۞䱑昺ፗ悓紨᏾䟒⟟㳓☎㳶又絰昆ږ⻗涹戡崐で᰷曁娮⿎Ⱕ朶⍢ゆ綫淞港ឧψᘖḗ៏Ћ浮琗⮹ⳏ淎櫗忞崊攞⛔䢙崮⦎椪㴞暡槗ႄϜ槁䑗㯊浝櫮澒⁲岖桪箔߁౉□㏐嶳ᓲ乁弫䞵䴳⯾⟕寜䍈Ếᬫ羲粇摞㴔て組找㬬䯕䊷⥞ᚮᾲ⎱栊ᧄ࡫㱤ỾἭ䟜㶪ᐱ哳ස䱹歞窩桸䳧橺ഒ侦䏨ᐶሓূ紘毮❡䖱䉘ᱎ䌓ᡲⵚ὆ೖ䮮㦴抶ᬗ⦩網᚞ዑ㢅籊掞ᶓ⦾尭挚粩ಗ瓝✞嗠羨О宷岤РᩡႩ㶸⏠᭖䢩䊑㖂ᜡ碩䲂∪枑ᐨް㵒ᨾ氩摴㲑慁䊯嶸挳氱柑≢䋈ự嬩咔挊᷁䔭ᡳ≠ૡ䐖屴ᵒ柁䬬䮣䎰ᯱ㒖ࢁ䵤ᇾᩖ粑Ꮱ៾ݐ࿊指村砩⡤粉ᗑ㨯ᒛᴹᣉ準⩡䍁柑㎩⤳዗恚Ꭸ犙捕ᝎḫ垿Ꭺ曎ඖ㱵畾᝚瞮硷掎摩㎔Ⴀ⋡ቡ䥨䂽巁ἡ㡯䪂ᐁὺ瑖璟Н暱ⱮᶮᏒᮡ㲨ቡ⍦ᅉ劭窊勳或⪬架厊ᨹ٬Ψ嶸ᕆ捫濕Ꮚᛩ禔媚ᐙ῱璒ੰ扽᷾戩ᑬ䋅ᝁҬ劈ⷂ჉▯梎㋔᧹̓ᚖ㏇揑ᘒ᪞戭ẁ২嚎糺᧑獯塵㊚ᶉగᗙ痼ឞ߲碃紻ጞ徨䧛組ᚈ#欢㷱΅璶斲Ⳃ傶 柭嘬↳Ā柠⎍㜳棼᪂⍂ㆺ⍘晱伣শᓂч倢ጾ┚☮㕢尳䳚☆⨪厲惲磮互窵䳹㥼㋒ᾱ೦簅疵䞁䛚㥓庺䳯珖⊲ᔴᲥ䕤㢓樽夈䗌⇂ᨏ⌌笌⋢窰㤑᤼ⱽ㎵ピᗱⓓ㲽⳵晜㶒嬂碯ގ␂䜊ᔂᔜ⏳耊⋶旆⼒厌糙塍䨣䢰䓃ㅂㆪዌ岼ᛀ㰭冼⍸枧䜢p䳮祆⣂⦲劣᛬ㆳ㶻Ⓡ᠆⯓屼擶♎㗂ɰ峬ᑺ㬪⤷棜ᗶⷝѷ崃暡∳㈿沪׊⃓嶾ίᛡ㷪ࡱ咱擌㶪㎴ᝤᜑ㟪盏Უ稵✃憷崵㡜㛲᮹ው摟吂䁿኶堾㷍缼㲰 ᒣ嘇䪔☄拇椦〔亵䅰᧣⦜庴㓝稅Ⱇ⩥䉌敁琜斵煐ז⸢咦䥜ח䳂扶⩐▎⦴玵ዋ敻爒恷磚༈⨲冴䋀⧍瓧ᢦ᫉娝⭂搨⣒մ⩰枸勒瘛⿀䙴壏妃䱐䜵狑冦乢刚乂疛Ⰲ佇⻞煖䶐巆濭熾ল儷㯿慪⻜曶哖㹣⺨棷㭕禃⡠籔ㅊᥟ佒拷楾᥌厲叴䥌Ֆ珦篴盓᧣乸䌴ໃ散䴷㍧㥈嘞⥊姵懘ᕓ⴪玛䋞畂䦯፴䃉䷑⮌籵ᣎ⧄樌嚅㧅⤽䤚䛤࿴㥝嘦湷埰奜ⷴ楴䵓䄷૚磔㧹懵⢲緅ⓞ嗒⮶晗ࢯ煭䴊䵃㫚犝ㄤ癗䙅䶣⿜楕ড়䇐಺憶淗凿䣠癄槂Ỷ⿆寔㿹疮⨆䈴Ǘ瘉佸塗䱔疅琒瑖᧶ൽ୤栆凶妢䢪䏶回⸋⺆夥♝ᗚ澴矴懀涹殎皕勝䧚䴦槗᥆㤶浌榖䟘╋䳊払Ṇ啮毊伄᫞嶸汲恤㛘ᵒ䡆䑦ὅ漊楆穷䧖ᶴ澮瀅䏶䷩棦媖ᗀ㗽澆琷⷇ᵚ毞繴׌嵰洄䝦׌唵湒淶ْᖯ⫞䎴潔亏⾢侗ዑㆺ氦殗ΐᕺ滴很䇄涧฾䑗奌㵂橎禖ᗪ㸔䟖剕柅ථ䭦珆愾汜孵嵋ር‬⹫牪¥዆㚪䩯⊵ᅪᅂ橪樠ᒉ㰣勵剐ᒂ⬭㩯⌎搉ઠ䀧噊zㇳٹ嫃፡⩡㑲㊚ᚱ碹౾㈡ቹᇀ噥䂋ᙑ۪㏸狛៹ወ䲔犆䝙ᐣ㏪犢堖䘆䅝ᵀ᤮窴Ὃ◔⹻㼖㏐絿乞击⧌絩泛පᧈϪ⦑渔㍞綺䬎忴ₘ甥潡笧׆Գ渑喕䋆嵒泞瑷⿅畍檩店嗃巅殩溗ᣇ疝槪嬘䱟ᷧଞ旕⪝ፑ洲䏗⿾㷈溲夯៟㧋櫜傕䡏槁汆众㓘䴳⮜璗⛂䶓⫆䋵ʊ敁᥮䄤梙妣Ფ盷⊞͐ᩉ敮኉Յ乊栕忏ᘹᷢ哗㊘⧙᭹玮燜䕊涴竄䪊μ淹籭悕ᕽ槉熧畞匥ⴶ僔䯋͈⩼歯⟍㦎්坬巆珼冊堡ཌྷ㍲ᨊ䃹Ჟጹ渹宭䏌㎾Ṱ瞭络獆⡛㳭㉉㖔殥綴⊞玛᮸澗䪉緻’氖䟘獪䦉䳬歋᎗⻙呶溃ற᱉䟭ᦅ珔⭉䫧֘卵Ἑ礆檏獣漦凮劝䮠弞港ᗿ͵ⱁ揗ࢎ竄᷼礬梋උ檎曭߫㴨㜮垮⚔䵳⨞䡵揀ጫᷤ䕍禄䕘棾擎ᡋ猲壉嫖傄痩ᵢ灌亃䰖墶怔࣎嶁ᯩ瀬榈⮞庙搭䖟ⷞ岅响废㕟᲼獌㣕䯪彌墏喂喺妾碴㪗⬷埵匔授殴ᶊ埗㿯淟琊䃌榋ମ瞑吅͆欧榮徭暄綡ᦕ䘕嶊䬾娹抍⥜⯼欕翌ຘ妭᳡婮喌琝峩旬禁妦徕䛭拎ԣ䡩䴴抅㪝殽劎㯛ᗒ帙圷秏ᯋ幽䫏ろ⮜्䄮柇⬮䯵睬඗厞ဉ差㶔ᅃỾ䞬㓒ᵳᬬ碎暔旄壒稗ᚒ䰂仅倿厛毰Პ囬㎎箥津熔㿁緇ᡧ㬌⺈ⅻ堡怏禎ᬻ桭娿枘筛᳣孔䖃ߵờ二ᖚ㥡彚䄾஁箳棵簏䮓㥐屾毖嚞క履甯捰ৈ尟্ᗕ䷀໥棭䄇宨厨徎㦀㯐㨽珏网ރ幣䔍䶜ϯ濅媍ㄟ㍘㼃績䵔筥嶝䒏⯜䟱嵮沌儙已佝凴ᤒ染媽枴枍䘌㴂䰗澙筭ᦦ厾ᱍ叺壍堍⮇筕夓凌č寈㿦䠾⶗ఀ㡅粥঑殸ྣ灮牅㎤䷽笖➎䝎ⶃ䍏ⴞ㯖㩵䢎खវ䠰睏翝朲㼽式ᗀ笩⦃䒖䪕ᮡ㷋凶㙆⭦段渍ଡ଼洯宅弽⌘䞼徫䠎ጙ涂㩣姙┉௒㭜玌ϑ❗植硦猝➛渍侬䤘䰈ક奌ᄜ坛㲎劾悛㌡㻶捼⾙坫婻掿礈䮱巎泖笄栝㴡揮໓昞㺵喿ᤃᭁ㱡畀߅̫塻䫿缃Ջ㠳對㖃㝂㥁䩿䔒圪⸝ï⬌柀フ叙猃✾盳琽࿐㬯㵋勯Ἐ未滃䵿㼚㮃㬛䉜洞㝌䯓偎礛ᨍ㻌松㞛埀絇硞⨟㰏㣭汞㎌筡㨼哽⾆㝗墫䤖ᜀ嬲簧硎䮒௨橫叆羖宲㮋㒽㷋嘒㶍睝⨜⩔碠嵝⼓⠚⧛亾⍅佅㱮筟煒䝵㵕䐷䴃瞐缻潞㳗睤㫧䷖縔䠘⤧䯿嚑⼣㹷绮嘉཰縆溤惚㝚乡嵮㤁向籗癝焇Ϯ㯖繟Ԛ୤綥杜罢渴笯囷䶇។糛䓭㸊ᵰ㹍䓗ଁᶫṺ桭匔ᾏ㷅嵽嘁垢窋烞焒෱㠪九ȕ柒筯怿㴌Χ崙犌侁Ι耚絿㘘忦浏䂍㤅堂糘笜丈❰崉原㜅弨忻紻㷗渖ᦍ穏Ḝᾊ㷛瞗埞ईଁ沱⼞ᠧ晟⯌㯓痣ᾅḗ璯化椘᠃箲绂篟ℇᖜⰕⷩ侉㳨狿䗞甘㰉߀滊桾掿ᝅ欐䷸ដʫ牡匞祻『⿞㛍㦺ⲏ᫼დॹ罪浍畫䰾睫䨃徫帡炉▋㹍垔ዶ眱絯儽䣮㠤ᘊ⁶㺔妿檠䒝墐恖缧ḏ盏䘖䜨࠲侮⛤Ҩᓏജ纖⡴㜳万烰㾆⶛㧍䷘⻙尋榯⇝㨭恗༤㓭牁䋾櫸䨇㋓⪛㣩渚㙩瑗☠剂䡆␁ᶦ⪱㢉ࡵ唊ᨐ泲൨偂ࣣ刽ࣴ㓥Ꮴ瀐撈ı倱ˈ䃃⨩ᩂ䑔剉䢒ࣱ亄督㒌奊撆䏌䧸಩䙑Წ捃䡺୙Ʉᬺ⹨矟繾㪨ᚱ㢢ἓ矡伿㸐గ佮嚚Ўᾥ⸡֓柰怢䎗ⱳ睿妈ఆ䭡㿚Ⰸ侸懩筫⯫⊢猭᧬惿ᲁ瓐㘆崛䠴秄演޿棠泼笔恕㾊ͅ珡䨞玙㜎䛛縹㠠᧿ઽ᷑拴ċ⸛璣唲∘愂◞亯㦵氿㗝瀮⡜惽嘌࠷囡䘙䷂៖䅶歍柀嬌䨔䭰䃈洅疸㘎ᰊ椃࿕ેӆ涀籝䢨廱ऄ㶘吾䖡z尾恱帯禐᪏༢漨⽣焝䍿拁䯺ố༈燀㨨ۘ栐媽巔篤ㄉʑධ㢖䍘㨋摩ǳ笼ᇭ㧢⨯⁕अ籐は䦖伤偌ߑ䅪䚸ᦿ㱂撪絬焋䏴੠ㄾ⭦䌃垧ຬ䒃斨搌ᰫ㉉侕尻熟尖朚礼㗛㹊䜡櫇⠽ኮో❱䍡ງ䊁栧搸周㻐䘦᫐初潐毰婘糸௟䮁䣦఻墖眑䕈ᵟू栨塂梪⌨燐⛱㬧稇⒊ṷ篃椷௃羗㡃Ν⊼៏垡弧ਂ箧绡֕䈠ᎍ䀖ᷠᣳ岣༴⑑帉䌽瞬击׽溱т洖䱛㽬岙癌ℱ㭤嘺⑺㈋ѷ拨丢ⶨ濫垜⊷༘ⲡ൤䬻ᬦ婈Ղ᥸納檯睤徆Ћঐ㇑䶥甸㻇儽䟜Ᏻృ䵲籞タ䊠ฬ⌎僥䀵ႁ⹒ՠ᩟ⲃ催信ᢱ抳ಃ䚡䷤⌍呪♌䝖ᖥใګ江ᢣ䉁炙䌁梛䴱㱵䈅䕲᎘䵃喫玡棇˫犄☑瑅㌻⾻ㆅ媞ᷨ砃ぬі潯紛ਤ䡱廊稸㡠ৎ笠ᬩუ⁪ɖ殉䲇ழ⃮牺䞌㒒爝Աኛ⬴ᮭ⹍ネ∾ඔ‾睧㌱嶾ᇉ碸ᓄ凣⦯䱼䣵ታࡢ㍊㕇⢱㾽懮މᯈ儽ⶨ繋䣱Კ෢㗞佨䴸䁨䥠┗戤恃劯Ŗ⣨ጄࡴ☩䄥ल竊凩䕑浨凵榨ᯱ䓗掎盢⽑ῥ為ᒋ橇社憄戲ᖬⱊ壪∼ଫ䆱⟥Ჶ灳঑㮐ỳ⅜㺫㿯检䋝呛傑慤伋ઈ爇㨥ᅘ䒲Ⅸ䁂ԟ㳀䲪▊Ⳅ抹䖹䧫؅႟㶃⡮ۼ⽝捐䦼⍉ਜ਼䚼咑ᅞ㦹ỽ◃ؗᅘ哻揷௒㜁嶚Ჾ䒓⚼Қ᝴䉼൮◷棏ᐝฒⱱỄ䀴઄䆲♓濄泵冩൞⒥˜䣺⯉ф綍㑡榺䞙╴橲⹨Ṇ⽃掬䥜₩㏤为Ⲝ⥨⒉ၿᤲ敩兂哛涿෠⧑᫅ⵍ㩡ậ穕ᨄ磲㶯寧羇‼〲⑱㡥伈ᡠሏ␭ᅩ␣䍨䕏瓘揶䪚⳱䭄኱≲⧻䒆ᶠ慒匐᥈悼ኙ䥒㓱㣇䲲䙭䥶❁ᣌ嚍敫⏷೨㌶䬶☁盧岺翙ᦼ┨᛿⽓೪盯唀口ຼⰉ姧曉Ѱ㺃☻ᅔ摬狩͚磐㊥䫲㴉㖛ḻ细纐晉Ⴌ湳ѯ柾Ⲳ᎖䳦ⷹਥ⸺⪝刖⚽ᝤ珃磮啍ᔖ⍾ਐⰑ⮚ᶹ♠ሽ⤛⏰絓ম无ᓷ叭䦆㋹僄撾જ兼敥὏㙲೪䵊Ὠ獎ද塹ᓅ㖲乪榞改ြ考➫獔᳚㧣䶩徉⤅样婶ᦑ晚ᥴ埓援嵒ᣗᏳ侂㍙棆ẳᙿ䦂ֻṓ㽳旬ൌᒮ㏋䪛囙䉦ƹ᪐ᦊݗዄ䨳᫩桛⳿㌯਎‹庅ସ䪒ᦁ斶ṹᅲ揬毪䓀㓇䷂⧱ۥᎵٯ妘竑៌奒ᱭ⽅咷祢ঌ᱁☻戾䡻܅႐浲㧁焩䢢僄䈤㕨㷄ᄻ䨵䢄䙠䬄ᓂŢ⍆ᑜ㊁൴㝉ҥ䪦಄琭⇚᧴ᔂ̫⹆呢捶䏖║䏁ள崧ㆭᦟ砷ἤ冒掮Ŕ峯᧠ஆ⢉ῆ㦴㹣姱⚿ᴌ排垯⥕糭ቁ䶾⨁稇ᢳ䱵暹♛ᓂ粌孮奔⮞㋱佱⌹ሆ➲㪔示斈勛ẳ䱬⽓第爤௎㯩愵ƺᅫ概❓᥂堲篬址糙ᐄ⢿入ᎄ呻⑬槣㭅᳨暃ᷮ孕㒾屜⩑⚮ጷᖶㆁ⧃擗ᐜ䲒㖨㹎㝴⌑䧴㥙梆​噲社╠刂皓浴੝哚㍚䭞⟥⚅庰१椱䜈幐硃ጩ䁁Ⓡ珷䩦⵱⏇κ㾼楗撂ᯄ䯃ⶫ棍朢⋶卩㞞ᢴ嘀⪔榃ᑄ枘探㣮௤勔ቛ佉㕙䪶屼庛䖤䗏ᠼ槓缯㓂磉ୀ垆㙥䐅ℰ冊▱ឿ᝟๪埭曾㒾ᶏ䱩㯅ᶧ瑶媁䗯撄庬愓烅ᅓ糯䩣仩⛥ᒚ੿㡣䖍㤈孴䝃畭ፎ瓆刾䦡㷊ǦѴᱻ旍ᖏឫݫ⳯峆⋾䪃ഺ㱅垵ٰẚ旣ᖎᨌ䛣㮫彆疎犭హす᠆ֶ繰礿暾昜湪噊૆炤⪸੉⴦摵崳ᦛ燤斚០徣嶫繈⒭爦ॅ㽎䂷⑿広旁᝜孪䨒䓏˕法ଙ⣱ざ᥶夷ᖚ⦼啫ሪ絋㳏㭟䫨⮧䫪吹瀆䕼㾿秖ᐠ卜歊ौ᳊甔⪎䳥㾡缥囇⦒᚜♔嚫ឪⵊ矸峟઎ⷲ叅⮄ų㙼๳۠ᷪ徒䳉⭂挓⮹⳱⁕冇繰つ姙䜢儲揊惌壂સӁ⬵⏵ᅵ痁Ẍ㧞唌屲擪ᝪ㣍૔牮⻉▙媶啿䊆竂✜䅀奋㯩櫘ዝ⬍䱼㸹㳴ᥱ㹹嗮呺咳ᗊᡪիӛ⨬⧍➵㫵୰涂౭垚徺届᷈䫁撤犠ⵉ␥呵ল൩᧾䖂傌琫屭癈䄰ú䡅⏉懧㱸䵸䗝➏ᆌ唂ᗮ孖⒥檓⺶㌅⢶䙱㶍畟៹敒勲㯊睁糎⮀湽⧵佴佹㱽熒搶僠瘋燬Ï㊥勫⨭↙յ墴ᵹ斱嚮厴嗪ከ䣖猍⩉ⷵ⪵必䉳ᢂ旦埶媊䫪䌑㋇㣠歠⦓匭筴ཱི䍱瘋嚝⼜橓䋊糈⚿⭨毑㞅ỷ㶸絨䫔㑠圚䵫杍拙ଧ㸘䮭㧅攵哌ͩ㧀㖷Ḧ偫ႊ坟⬛㌭〃㺵ច᮶嵾෿ᖉ坜徊ᶔ囈઴䪭ⷍ⾞祗烴涍䤻᛭ᗒ嫒疯壔嫴᯹⬐㎱⪷疸㎃෢ߙ巴孪沍⛜䬘ᐾ⼃⹥͵磰溲旪⒧᫆戻N⇌⽟䯈棭㥅ַ䫺ոⷾ㖄嵶䄓ៈᓒ⫄⬲涃䉭㬛䁶䮄ף唹娚緜秫ᧁ✠ᨳ⸘㟥䧷䒶͠繀䒆唦䌂よ㫎ܗ䬨滺⤭彗㑿玘妠埬岘治涍㛇㓡⫂構㕥揇哷畢ⶂ㕱呖䬳帬ໝᜑ孒湖㭍⭖ᛲ᫒涖㛍墡ᴋ䖊㳅曒嬹击㤩⻕ࣰ㭶痩㐺៚疊瓌Ồ皵ᬯ爋㡭䏇牰箝ሊ暉墮禊俈໓㝳䩃⢎䩕湱恰憤⅌᪔䌰本㕄惎✦䢺◡㰘劦䒋ⅱՒᆾ⩢僩摊ᑌ㊅ෙ檹}稵㒈奍√᯴ᛢ卢孄烒⌵楘⸁⯁縷玱㎛㙙㚊彯ഋ᲋Ϟ瞊⪋䦙⑍ᢔ䵹獮Ḁ智偖䱼㪌坴盂Λ䭵ㄹ滖㫵㞔ⷣ㫥嶬慛巊嫍ېⲮ⤻㐍㇔ᣵ❳ഭ栝家涻叏姖㫧ᩢ⺣₅汖已嵧敍嚃兒煛ඈ囉漟㎓⭯㜭⯔㷱侅秐喕巒忛勋寍㼻⮣椛㲽穖⧾盄洠䡔堚卪玌姘䬋䬒殗έ䋖⥼㝯ළ㞽嚾䞻瞊篓⃱ᩥ䩫ⒽᏖ焹᚞疈瑽嶎稂ˏᣙ⚪筝汖怙⻴毲箜緙皳岒厚徏߅㵌婍桻♝剷壶䵤ซ㕙岾翳⨋໒㼈䯇椳ⓕ␖۰瞝秐晟἞乳䘊柊䃜㯟淧≙廔潾⎁淁堠㘢掛㝯ۛ夃ᮄ知✄翴Ӹʕ䷩堗幕␚ຎ㿉ử婳滻㦕倔ჾ瞍⴨൞潾䘺䀺懒䇂笄椋⬽䙶桕὾綽坷壋⶚䞌ゆ䜇欵ⴌ㼉આ⏸⹰ഠ睡䐮岚ℊᗄ㺲孁漿␝硖⁗㭼┬➩咡撻䰾䧕㻖ّ槿⒎㝷佽惷緜๝傞䂦耎様皽㉣潟ⱝ᜗睁䃷繑嚗庆瞚㬎䟏⻉∭樿⮭攬⇸嵫帊།卡籚琸߉໎Ⱜ᥿㳽㘕⁙⁺旛癸㍡喛熊Ꮠ⇧தẑ⽭凔೽筤㷷異㯎徛㈈㿀嚡撴ᮼ⿅桅䷶獭緧嗣忖汦礹⋑懠ܬ䦀晭振埲疃㘆ോḪ癚檈Ꮗሟ㫚᳤⏡祶䑗⍥綎౰曾筵㿎悋廼ࠜ俠榍缴橔ࣽ⏣瑔㊎漺樾㇃⇅◗漹㭣怴๶筼旮瘷噚堧☸䂊熸⯦⨗㾝縬瀋ᤔ易౴崁樧䫌籜冩筊ᶃ㫃糖๖⛑揖枰㜞欧ᄽ䏕㫁䙗ⱙ怃淵ϴ惿⎦ང㡑橦ᰍ㫐⪫ڂ᭏㘣㉗絿ヽ㶠䱗媶梚┼忝懕䙬滆㎃Ἧ㙙幵␗瓢㼾懛ਏ仑਎㎱ᣘ橃盵㳲⾇⍔䴨㝩湇䰍⏀䦷䟸᪴泣ᯕ䙟ⶑข啬㤘珺琍盀刞櫯椤毑の绺森插ຉ⊺䄛䐸⟔䇁⟓⣀悃ᑮⷱ┚Ꮵ囻卉戦㴸狊⛄䙺ᥨ漍瞯ⅹ侉䍶࿾៶姲墿䒅抷ڹ᥸滖噮攋些Ꮤ暒㠖澚傽犖槺䜁ᤨ攃刖呔嵤ᐂ䲜㘹䷦淯䓕盝ޱ瀔煳䃮ड़ച⍜ຄㅉ繛㖭檗ሏ☸᮴摣㊔䵑ჶ㥲ನ十帚嫋媀⦧⟡溓㱃枭䕚䔛卤仗᭞箒ඈ㲐ᛓ婫Ṵ擣熴䍞疙㵿༟ᶁ仆勋墟⦧ܭᵟ㠳ヶ䅜檒㍁ܱβȫ䱖ᒺჴஂই↨纕ण䅫⒘ឫ埂ᨄቑ䢡潡㬄㘷㵤┸咁䢙⒀⵫嵰䳛䱋䯕䊷व殈㓦ᖗ䲎桵䚽۸旎澦妓຀ᇩ挴ᾤ歕纵ᅒ瓢玎不媂瓆ុ秊秥箺潘渱垭睒泽ஹᒄ㶱垆㌹皖⫞未ᱸ罭㐭䵓犆㏤ⴒㅙ庆盔આ㧷穥Ể橝䗬⍞┍搗圈㰉约碸ڕ困婝᢫㒃Ƈ䋱ᣩ玽䶾㠑悷囎ঈ榻板⼲缓⽈碽絧㴼仭嗩䛊㉿毟䨀䚭汌散㧬䁚匍௱ಔ㶾翧ȋ୷㬚枢沌枓⍏⻵徇掻ᖄ㜶缷ࠌ㆖⨝抡ᥠ眓卭紲ᴀ෗璱㏜徶䜸ᚁে⛈婐痳䅕兜峦Ꭻ壹㶩䱷犺回ᖣ៱橪瓝界⋑೿୶⻐ᛙ哪浹埾昜圼寜朵߭笵䄚㎾⵩㩵侷ĸ喟ᦠ埊峂祫㫌棐欋㌺⵶㏁䶆㩻嚑ᆦ柚娬箣緮滶洙㍷嚾㿶䶷典䶚秉嚵ⱊ戉拏曷䃵即吼㻕粷厽Җ㧍婴庰羋经棙ଋⰑ๜ま䡷֩⪜ǎឯᯚ瑓ߎⳔ笖⭞佑㔁篷戾拂䲯ޘ䡂毫㞘࡝Ԏ㏐䴣㞾暋玩喇㗅✖守捃䏎坝ⴑ紻倇尡棇汾⎍燴㟻᪊瑵寍۝䜈欦䷹㜕䍇熺㦋瘐⠊帚粓彍䣕⫥୭໙妕榆橻⎝䷿窑弈漻庬ᕕ欔ᵷ⾲㿙奆ͻ⎜⸈极塿㼻妎ݔ⛶㥄澞凑拶伐咟懵坨帤㐽Ռ䇔匑礩ⳓ㸶圧竺窐淁ធ嶪紋㎏䊄洕止濽㥉嚛弻炚㇌坅志㔋矗᷐⫰珋枝㏾璷妽䦆三ኣ尪汃ゎ盚଄ᮚ汥㧅绫殽嚁ᇝᙎ彖祛䮎发䜚㰁任ㆵ烷瑫岝帜眃ᦖ縕媷巜≉䷑啍ㆉ睆ᗽ⮀Ḛ䛖島樽┍ᗑ໻᭍洽㹝坖᷿䎗丐㝖䷼罉ֆ⏓㜐嬶⹂徍䲖»䞘᪡暫嶖擛䖏䏒弘煴洰㝅疗䃽垔ง☻墦疻◭㑘㻶䬳漻㠉䊖ⶉ瞑ᖱ㞬嵄捳揷䳙೼ϴ䵟㹕红㋸拚㗯垩宺簕哭䧜嬒宅ⳍ廝礶೾涔ḍ㞗寣✛梎寙⎑簙溿㿱堮៽疓䈝矁峮曣徬䛙更孏瀖㲉簖㏿᳔巟ۓḞ杓耍⯘ᾰ޻泲川枼㫻֓∎߸㸙ⲋ㢎㝔礂ᮜ᳀粵是撼඄㶩㟤㳜穻嵖䓜⤜孄᳙㘚洬େ䃏ኚ㫿ᥡ⋄俬ぽ紇⫽⯓忣䀆崎僖פ=焢簞Բ撈瑜䙰Ⲵᔳ奢穇ᄐ扊䌸⩢敨㴸ಆ䋧Սցㆥ斬…壿ֹ寝姱斋嘍囖圆欺溈盥砮篸ᶀ綮㞮崁渧嵎䷘䇮節ఫ㧥瘗ə熕姛㞏⣃ョिᚵᇣ䬿⼷㉚堗෺儏渒嘺㧎捧厕㗔䈗篍埔㛣琮淺ᤑ涳㝚怉筧搿᭒ᨄࠈ氾㥩䚺ɽ愖ᧂ䜹ᶑ添刿ࢮ狷客❐縅嵯绺䥍⏚㙖沆熧嶼嚖樗ఃృ唵熮㳹焙丞㝏嶺✋琽䳕惤栐෤㪓爧׺ᄑ㏙ྶ㶉栛焵翓ࣀ綵⹔罣圖ⵝຉ川ໃ峽♓屾窞㧽ᜥ᤬疝抺噝徆Ʈ昿岹纣㦮⒒ዻ笤岟㭝柮怀儙㸟亴㳎瀻䀼䆒羐吀尬礫䬯⍙䌁䗼皸岑燽☗妝崀杈弭暫榶᰿ഖ揧眕㧪皇ㅿ⒑ᘌ䝟㙩㝋䕖笹媅⏅⾡㠫㰉䕍喜棳ޛᵿ႓壮ٙ⇟绎๬㡦澻⒍䶚奭杰涬玃濛姿Ẏ毼㘭㰳䧷־░ᮛ䝾榘㈅畮罘笐༝䜙᣹絧⚿㚕凵๞漋㞝纮䝘焆㐔᪲⥧ㅛ䮾䶟懺卉ⱶ㚵玎壙愓᯾来㲺缷㳼嶖⤙厭德ニ嬖䃛ⷅ⯒ۡ㨭户ቿ皘櫴޽ᴿ㔻佮杺瞛宦澛墪櫻瑽⶚䷯搉役㴓歏䎈ᎍ拤暍瑍怲侍ѽ坱௕Ṏ罳洯櫹匙厳⽕㻽緇䎽瞓ȗ⟹忠粛䗯⟚崅᷄濢娱絋㓾㋑丝䠚屮灣梋付旖㯗〇㨝沷攼⦙ᴟ䮻Ỷ皑瀾寝܇㮶湀繙愗桝妔୼ཱི箸經低懙欖玱漕ᬽ摷ݾ➘∔砘㻗圛筴௾碉㷂ὶ㠥綇翿⦘棰༱ದ當盏᪽䌙瘘⺭㮃掷ഈ㣝昆絺丮猶樾㟟∎篡᾿帳术៵䔚⣵經峴罇瀏Ü絆寠Ἃ㡓泛ٿ禑㈖倗岿勥垏沛䅓䮤濓砎缇㻿⾕仵侂ᶔ糧瘾也଑栆❶Ჳ擭槖៚ⷾ栅巨㥻畖㻙⼏氚㙴稓暯穼₝׶俚庁羋䞎䶋ؗ栃ૂ翃䙏寏ⲑ㏢⿃湇ᤧ箎㢻䴉箪㩵⹅曏䭬嗗縒瞡涙祷甾檙Ȏ䟻亹㳤懻პක挕⾱㸖熛族⪿䘄⏻溲翽懧哝ᷚᐁ᭓屩稍Ⱚ侻ч揤ਹ澜恇暕ʝ㱜➁ὄᤢ⑯䡉珆Ꮬ猂㴟݁䆰⃘⡪❴᠝繰䕣㍀ダ䁼么ڀᔫ⌹ᗼ⧳⇸ⴐ儗瞯ౕ㺛仆㯰⼁䬥水㧱৻⒠⾴䈯彚梯ƉᏨ᜴㕩稿㴲奇ࠔ嶡ፁび機╚烍⻼᜘⪔఼⪾纞度ᓒ曁䊘⻀憢崬♇⪨⅁୐ੳ玩斸瓙䆆ŀ ᒆ倠ॡ၎〲ƠƈṨ栥㞫ᠬǮ暏ᒴ橰甮䣎僤þ䮸࢙ᖧ؀壩廕㬣籗囿⚗企瞽渔盷穪ᶛ⒉ࠆ溚總曷ⅼ熙寮㠓ώ繇彬᎚᜴〞爰悷橿㧠昗፼忄ቋ竸䫟祅樣」㾕硝ÿ⎜丛吹弲{窴㗟Ⓟ尞濷⃉⊗翿ᗧ紐ỿ㜱念劓咞゛簇㟣ộ㵥晏殌儗刟࿽伥眖唖㉛䠋៛忺倠Ⴜ橁䀃ⰵय़㞔吓帺㾅䂇瘶嚞ଛ縷ῂ祵硏絿☜瘗堉㼹䎷祿疞團ᆾ徬=窏篰枟殻⏦倎缑秿嘢傘希琝Ἕ紥㈯睕旷北⇾廝䞚ጓྈ᯻澫ཧ湳嶃祙瞯指䡚㬞℅儲向ጨⴶ⾰䒙㺄ᄯ稿⏯曏䴟ৈజ☚ถ怂ഴ濙彋₶緜䁟珗攟凟㉨᜝ᖉ㏇分寥嗄缳癑峯嬐痻样䁧⫾㹽渚♒掋㗱垶㞟纘峎筞睠测䐠 㹹⹈㧰՚勠ᵏ場⸡戱娚ࠩ䝬⁔羲䄒Ț絈ܻ盀ᅿ嚠吠稣㘚⼢〼翵䂇ṓ⁛惕Ů҂ਰተޡᘡ䣃⤇⠷፳ₚ㾍ƹ紐؈ඪ௟幊ఠ几Ꭱ惢жୡ⤱ă缙籕笸๏檀ⳟ֡尜琤气〰濱濋缽崒畅礚Đᘀ⟠岾⡽䢘㸔㈆淮l䃶ṻ䲶篦珻映ℏږ䠣ེ␮☋⡎枺⽼湨͒篅息涒࿠塺¢㰚戯䕯忠䁸₤䆆࡯筄ॐᖟ峠瘈ᨢ嘙㈯怃㟾恫Ć繮ɠØೠ٠Ӏ擀漢仫ᴡిબのĀ䇚ȯ磬࡭Ԋ剀姰ᢣ眥擷䐰けၩ´䆷糬ӿ狐ᎀ❀猡㲢冢瘨昤⡐炇䄃䆅ͼ硴ಅ懳䃻඾㰽墨㫔8桓䟂ྎẼͤۥ眰ᡋ嬷୎Ἔ⦉搫ฎ羮㶹偅ǫ紒笫皆亐ゎ◡炣Α☩栋ᡐ䁜愕㼄䌶Ԝࣨ᠐㭀曡岢〛į汌灂␡愗İ䉮ׄ凄ᦠ⮟㘡穣儲᤬ဲ硌ᛃ愈䅷̂ޯ䚄ᴠᖰ筁咢䬦縫ⰽぇ䡽㽍䅠䋿稴ཞศ㓀槡濽㖚⨮耉矲ᯗ℆应淖竂రᗧ䓯⬮ᓽ洤␨䠇ס管㭂⇭痦竀ष最㥟㣞楢娦ᔬ䰲ࡖ灻偃纓ʲגୀᏈ㎰䫡䬣窧縭爸џ䢉僝䇢䋼ҠɘṈ〮Ⓛ爨璤☨㈻ౚ゜リ懱঵޽ִΏ䅐䭁ⓣ媧㸯␾䱓ၡ傭䅦䌙٘ఴ᫢䰰棁䭢ᖈᘳ㰌䷮梕⃏㻔䴊Ծ琏欈₟₞扬⌹傕㐴Ử㿘㽜℻㳇竜玶捕䷧㴞摸刢吨竦ⱓ㿄弹↕䏨Ꮺসἐㅐ䤡⤠Ღ㬨㊡䱎羣Č愮ʖخ࿸ᡸ㣐呁㐢憤㠐䘹㱊ᢐࣖᣗ䎋ݦ఻䃸㨀砱Ṽᪧॢ☴籕ᡫ烵䈏䎌ٟ猜ᾰ␰廀獢⎦K娺濦桨㽘⇱沌磝㟡樷之ᰞ≃ጰ䀬✁䑋翝⾋⺈㸚秾劃椈㢏⏎ᤝ爤ⓕ〆㡈ѦĒ憱䌢ݡழᵸ⦰縁団ྦྷἪ倵汛䢏ホȝ䏟܁ሴᬀ⋰愱ॢ䉤㐭ाᡜ⑭烩ᄪ䐀䜜䖢᫈㹊ᯡ斜ἦ們ℱ汞⒋焎慹䌛Ԇ࠼ᛄ⢐縱⋢护¯⨁恄ₘ྘ⅲʭ寠ท沋冐瀡旣䌺佱ᦈⵣ௝ྑ繯ᰱӜ皑朓䄐䟮泝㊑ു々緼硨ऍ缆⋋Ӽৌᓏ䦾↡ගρ撮ⰰ牑⑧焇ᇸ∥יผᧄⓐ晼᳂沀⬨ᤰ䌲Ҟ⤚慱̻ݾࢃ䢤㖰祱呃癧傯ⰳ⩙⑫䣵ᅹ⓭ܴ଒ᝤ㲐栾㫜ᡙ̐儻句梜玄⻭Σ秇㎫済㜰椎䃃ㇸ稬帋䏣ឫ睒㱁䏉ԉတោ㯈憱䋂剥Ⲩ㸳㉅᡽䣪冃⊛ѭૢ᷐✨倁ˢ䵧㲮崺㉭命棆憽⊬䗼॒ᘪ೨硑˅ͧႫ㴱⁍ѻ焑冸⎭܆ࡈἄ⺈椁⽌⮚✩ㄳ翱烔䂳儠Ⱥڍઈᑀ㧐伾ᙂ䞘㨭稳屃巔罜Ứ̇簒៛杣ܿ⾮粜Ά弒ᐃ⟺౉ἴ䊟㰨⭓睕ܳ䦟ɮ㲤⩣樔僆᝭ᎠὩㅹḁ禘燱䞳䖥͢瘵䴪バ損柽⻖㱡㺴䈤䟳䌷樬㐨墱梂拁㪩㘹呉ᡱ㾗冚䉐䐢ொ᭤Ⲑ炲ৣ㚦য娵濨㟛⭮湔⋸ңହ憋䙈嘎緂冸ᦪ㾉≉ࡨ潤Ɯ⊪夬୿掔㒀塑练⢃ⶨ⌲⁞沒ᣱ凈拞䟃ॲ᠔⊸毞◃䷻粯ᄴ㩖於炰先䎫䗚ཤለ㌰椞Ý矸⎮渳恒㶾焉盓粳ᯅଟ䥌⭈愶囃㎃媬嬹ᐣᲔ䣻ㅄϯ碭चូ⧨擱ឃǧ嶭᜺≜岓᜽἞䏘㰂㌮旔⪸䢑殬䏚皩戶湐瑷⃌Ễ掄ֽဈᆔ㠑⊑䅂䇦繥༼ቂಃ椝ǯ⊄䚿熾ᄌ⮰暁䍣௦纯唶㇤喩ࢶ焬㰢䞿थ䰴㮘纶䷼梥篑洶၎皽ᢿ∍挲䠚ຆẔⅠ徑㻤⨦ޭᘼ乂炊㢮刉捁䛶ಾᒤ㐀䕱䞂棧ᶬ·䱑呡आ凞̨⛲แᙜ⍘䤩㙑ュ厨⭉么悕ӿ煮损߰䫦ᨨ⏨老ׂ⯧熬笲婁埄Ԝ䛰ጘق痾ᥬ㷰䥆ǽ޹ྮ壉䛠瑠佪燱挐૧బ᳑塐愾㏣ⱅ┯ᬿ剃䉹Ԃ冱䕪䗒ఱჄ〘励ῂ⚥ㆬス牗౫⣫ू⏌⟽ඞᾠ⦰圩姐㱆䉩ᨏ慁れ確ਙ挈⒘䷢᱘㯤嚱㲃‘ফ䢳ۣ屯弸৽汕㧈䢎ᇂ㞷㎑␲塙⥗械先ᒕ㣬ॗ提┾ඳ乨㔐怱䠂惃ᾩ格ढ़籩⤋ᇩʱ䗄෮ᤄ䀘箩䲃㬥㱬䢽剙剸呶䧷Ϻ╣ঞ᪦᱄夑䭃ᵄ庮璼煊咋䔏儸捼䓭໦ᠬ⩤竊ᤲ毥⨨䂶㯢米儒帻⎠╎໺ᓤ㦈汱噃᚛墪䴀瑔犗ࢱỷ搃䑋㋚ᶎᢘ向瘳㍄₫墳㙒䉱䂾䧚䊤⛰䤱Ⴒ䀈䚱☲䃧㹫碱㱏ᑼᢠ⦏抆⑜ชᜤ䀄䈱ਲ媦䅫☶奘⊍⣱঩ቄ⟭஖ῒⵄ妑⎲ᗤ⩪ਆ㥚䑢ޅ爁䏁對甮ᄠ㎐嬱㬽㓅⮬弸⑝犑ᄇᚕዟ炾࿡ᰂ㲄擀䦲簚Ū䒾埶摮㣙爝ዼ⚌人ᢌ嵨䣁撳䱅吨⊻䩊硤ⓐ⢼ዧ䟬䫥ᤲ✴爱喳ὤឬವ奕⩮擸⦛ᐓ⪚઼Გ㘠䯩㾂⶘Ϊ>毺犃㤆ᄹᎤ㯳ୡႂ⥈穾᪳籧㊮檶㙉એӹ堳扟䕯৒Ẋ㺘䃩敲䗧㙩ಶ╀䊘哩⥑䍱╡ౕᆪい籑即㉤扯ʷ॒ੰ擡戂ኑ䓄䳁挨Ⱔ圡ᙹ桄य为੎屵攝燣締הअᄒ⮴䧩⠲啅㮩倊晗屰哞抹⊭䞦䫭᠒ⷄ桡爲燇ūᔷ䕅ಂ咭䦥抠⓺佭ᐂ▤䴉³䣄据䪷啌⨱哇⪫ሼ▔䶵ዚ⿄畱̂卦卩媽ⵗ㊙ᒧ⦺㱒┳৲⢂㚅㊩ḃ䇙瞯⢺屓⊀筃暁絙⚔࠽ᣂ⢔牱緣䑛ݗ弲㙙䩨磹楳ᐇ⟸亂⤂㢈們ᜳӄj䊰橀౽哑䧆抰栎亭ᰒô燉ᢂׄཀྵ᪸嵈㒕璥⧗吂♶䮒ᔚガ橩彃楅湨纰♫㱯瓸ঙ᐀➾猍Ộ␬堩磂㧺⮬∴ㅇ䒈潀慄䍞㫳农撢䑦Ş㢥䅙ᖬା৸ⲙἥㅳᅅ䗤煰᭯彁ўڜ儚䖯ᒤ㍁֮➖㼊扰媋ར淢侄८❒繁稐毀២䡬侜廠推朜䵃Ლ㲘瓉拳⠛㎭璸捝㉽瓅熾反߶䧱ᰦⅆ༹埤ⷄ殯ጹ㥜ᒗ哢䦮厉䞧໡湲∬礎干ࠤ䱭㢆ㅘ汯撶䧨㋅✆䭣ᤁᇤ塹び墄Ⅺ኷䍝ᙢ䝽อ勨䒏૩ᓂℷ〉㠳痤ၩ岵╗䞪ӝळ綻✎ຣ᷼㒔氎燳忈ު亴Ṃᩩೈ榡㎃╌䴞ᇏ尘糉墳ᛄ卬溾㻤ɼⴆ橺ᎆ䥅䮅⟦⿌䂹ỽ翄੬ƺ㏬皗嵼妅ቆ攦䣡ᱚ▸䃡硹牘ძ༽䵀咔撥榻㐃➍䢃៖㥔䜉垂ᲆ痁匾絛沏缴幥㍲暸玭摆▴䢹㙲㷇䓪渶㹀噽ᓷ䨖㳤ᢜ䱜Ử㷊ḩ◓ᧅ糬喰ୖ扭Ⳁ⥺䌳◎䪫ᱪ㨴竉冲唆ჯ禶孎买᳢槼Ꮘ斱䱉ፊⰀ滹㋳箅⇫ࢷ䉆媆唈ℾ挮╚䧅ᾮ㛯㵉ⷝ⶘拮ⳉ浑ʉ沤娆㵠昖伣ጊ⧏⅙庣㱤լ精ㅉ劕Ჩ䥵㊓☓䢇ᛸ⦼匹૳囆г⪷籃᩸唋㤲厍昣䵣፦⪬叡纓壅棬㮺ⵉ嚙㒶奌㏖◑䣵ᜪⓘ䇩仓毧圑疽⹇ቩ眮ả㎤枋䤿昈㟔彾绲䜄䦭⮽࿮⚉䒥ᥘᏟ⡔䴵ᯚ㯼䁙ृ甄䗯ξᝒຝ瓣妕旽杞䴇‖㟼䎙箒䌄佬ஸଡ଼窚೫樍䋥摧䢷᛾⽐沙ຒ症旮Ἳ巹檇ࣷ⧏ⰹ⛡犅ᙜ⫷ȑ哌笆៭ᒸ秲⚗ᓏ椫ౣ⒳䮣ᘒ㸄չᮓ㔆⣪嬼୔ẇ愆禳獻来䮇ሎ➔囉㷲㴅濪ָ潐ᚉ瓷䈊䉢擌伯ၪ㧌渹椓࿇◪瞿ὕ㱲㴊⧽㍆朐໛᮲㜌繩⇒㻅㣫ܿ佊攁⹜剫敿࢓樺ぴ奙揣െ䌮羻啗亟岹⦒叢摣䩵᥎㢄䄹㤒嚧⿩箻㽎㩼㄀秆⊧摌丠夞⅔堥୳〆姭ㆳÝ䙼ˤ稑㉛硃乆ᡶ⢢絡咒䞄㭨Ƶ੝⧈䴍ग़爥㪿࿫ᑾ⥢䧙参␷俬羉㽑ᾪ洎㥔ட撍䣝᳒㙴叙䣓䲆巨瞿䱆છ˂᥼犉攟䨀呴⁜愙ℒĶ㑍喷撣ٳ䊼᥶創◛䷕ᨁ☼䖼✃࠴叮⁽෵Ŧ㲨弊ఎ撤⩉ើ✼堹䤂⤴縖咶ナ⯅㴂Ⴓ叜敲ྥᵡⰨ涥ࠒ℅ᝪ庱ࣂŴ⊧楑ௗ⛶䷏ḁ✜澥ᑓ㰷Ɍv呔婝̇稀ୃ晠ⶐ子嚈氥㥽㈶瑊匱㭞熪˝ẉ㋱文䣧᷎㯏ᙁㆍ㤄౉⾼㝍橻擳؆獄ᯡ䴀彾∈羙ဪ䴶䑊⚼惚㺇䓖֓狚ᔗ伀埱㿢䄙䥡̴Ⲫࡰ棞䚓⌑䗍௻敬ⶨ崑㳀䌙ኳහ֭➼䝝Ẕ᳣ᙺ玦曢้ᶨ㗘幹㟓峇⓭㥉筋ɥ㴙妾ᶿᥝ珧惌⵬堆俜嚅网榶䡢暂5Ʀ㌧↣珇檆⹸䰶璽ᚆ❥㐈䋶暒怭ㄪ璪㤋༇௯峇Ḷ梱ۦ⩏ᖵデ慭䋟կ⌞ᗻസ噁㼂尙盲纚䁫䡰壁ↇ甕刊狢䖚䱤喡㙤巩罳⡅燬᡼㩙↑ⴞ⨒㈳䑸⸸᥉⟂瓅瞫㊷汊涹埡⥽挕椯੕某ටᢱㅼ別⥓媴㵭橰࿳ᙣ泘㥦䮧射Ⱝᦩ㡔彡ኪכ煋ᨨ孜⦔瓚秝獎ᗰ⻘取ㆢ䮙╪ስ嫭䖱Ӟㅲ糅㦆䩵朸⭆᫁⁠晥䰪妅彬䙿址庁崝䖰㎱朴⥘冞㋼唥瓪漷⫪屼჌๠ዉ秪䬫ᜱज़ᮾ㿲牥䃪垄噎噴䗣Ɩ㳄┨୦敦⡗ၱ⚒䩹໫嚶曓ᑶ⑒䆏䴎䕼ச᠖⫬塙⧤淥暒⸷≋㡱棖⹵峃攷ઢ◰⠠偁㠜䤙㫒搇ݏࡺ歚Ųⓐ▒琀៊ⵌ倹㤜傅䙳康䕮澲桋๦焝礲㉐禡⤛ᵖ⒔矹䯃嶶ཌྷ㱲㳎湹狙╴ፏ᝛䪯ᥑ㠪➙椪⼶翪㹺⅟纞㓀䖿੟ᖤ⬜健㧢䯙ᯪ₶柬箻ᣒ䪒ዄ䗼᜕̪䮼嬻䵢䙹絫疵粭摲⥁֕佭敳㋯暖⤝⟙㥠垹ዼ唵⿯婼㳑榉猞䕭珟᠆⸜廱⨂䜵〓㶷ニ箵動禍ଁ租੽ᚣ乬Ꮕ㏲椅㿫Ⓠ㿬ŷᣋ㆒㳾ᘏ㉲既⳿ᰞ㨪曥滲灷Èᾴ筣঒岳禙ⴃ䗩⩹殉⥘䵥ஂ甶ᯮ屾ὗᥫ糽ᕰఔ咘⠢儙⬪䚵᱊晴棉⨼ࣞ䖕㉧৩⬺斬⤼偹㇪䳙礓䞇ୌ乵癚㢓擡槐䰘旀⾣毻䑪碅㽪㦆灈ں㓕妅┖敘䭨ᜎ⩬屰Ē略捋㥶䳈籽㣁䆙⫥☖⫊咅⾇ᢅ⋤屵ᬲॷ篯᥸⫎䕵䫱礮ਸ਼堂䩺勮⽪宥癋乵纕㥰૒妳⪿ㅼ⌮ូ䧴勉⽲䚥ɕڴ灏䅻壔ᖙ㌐嘔䱪摆㍋ᚹ㈒䚅柪婷曋奶㫝ᖍ犣ᕷ⪛ᚣⰌ垵␂滵㻃ᙷٌ䍴拒ᅡ油祲ଂᓨ⬂務㇊猙᪣㎦嫋⑿Ӈ喷⬌䔱䫞呩⨚傴㩪卑ᇊশ⍵ሽ弦幱䫤㕆⬛朁⻒壱㌬䔙૊㾴應ɷ㳖啽勭喜క┾䡊嚭ぢ䙕珫˴勎୶䫘䖜媉䖄⯡ᔡ⥌帢Ⳓ惵獫ᖶ簓㚶᳞䑤⤂ሦ䨵朕⼚崹₊楕Ϊ氄䱎Ꮅૈ䮬⪧燳⮊ᓪ⤉῭䀂噕ᚪ㣶Ṍ敾嫛ᕥૐ㕴⪖嗫⳥ᚚℊ栅⏋溵⽉ㅶ棂畾ᫌ啞⎝ᖩ⪼刅㙒洅ல欶歊⹹㛈䵿哕旭䩗ជ⫼勭◺孕䕓夙槶㸇燬刻潢㻌琺➝甇⯆⦿㭅檜➧೩䬼擔⻋አ㹝毌摃眄徳幽Ⅾ涃了疭㦿噔⥲䪿串䫅圤⯐墕㗲䍹Ꮚặ⇏⭰ᭇ疩泗ᕜ⪻⚙⼆恅㾠䌅璓䇤惌ἷ彈ᖄ䫳废⬃ᖻ䧼媑ⷺ忹儊䣶曎㩶廆敦竵榤⩆ᛑ⵱Ⴞズ摅⻓厷䯉ύ仈╻櫌䔿⯘囎Ⰺ劉⾂緕挒䛵祮ᱼ绍ᒘ檴旪⪷咛⾪嘍⼐稅ᳫ୵㟎年仜絽⪽㔧歓唿⩢嘅ⷊ穥ឝ欶⿏祽僆綎嫛畐ȭ呶⪚媎Ⳝ楹ン䮇៌籺廖ᶋ劲ර樳唱Ⱑ堚␟✹ᇓ䓷痉⃴᫂楪᳡ᕕ䮤埝⭝⮕❢䖦⸺Θ碊扺㽞᥵㫊㬌橉曆⸱徣⮊愭悒㻵䏪憺囙㖙櫑㖐歚ᖓ⧪娍⧲熱怓弶܆ᕳ梴啴ᬒ෠䩨嚢⸮嚽⅂濉湓᪷Ჴ䃲竔浴૵♛独筝䪌垡ボ伭翋⿺䲌惾ッմ欎㕓⮙呣⽜婎╺槵傺ే岏幰䛋捡ڿඈ匄氘櫧≎⑆投ズ᫴⊏䍼寤Ίዝ㗀⮵朸淕ⰹ㘊梅檊灕ௌ㙷䣝㥬㌁䶯樤㔣⯤幡㻄䌕俽噗઎磹勎㖙✘瘟檡ᓴ樮寳⣆䍭嬺䵕獫磶糚ᶂ嫜ᕀ剚㓨棁帳㌊䞭ᝋ絔梊⣴ᧁ絮㫤䶙櫔㛠沫⯃⎦以宋䡔木㭵≉浲捡ൖ䬪㛉⤱廖㻂䎭⠒པ㳽槜ⵧ˕ᖴ⩱⑧⫙内ⅺ䱡Ⓥ筗ᣌ㳵槏ๆ嬜㖼⨴㟠洙帣ↆ俭ㆺ䥗㷫祼峔ͪጝബ檯摒棎劥Ⰼ渑巙ਤ䕬厵睋㎃⚽䵿毤㓹⹚堝㒶婍牻✂䣊勹燝絯᫬昙Ⱁ㘍⽦呫⥺橍䎺匇罌䓷槆䮞糈▕㔱晝Ⲗ啹⍦攭紊ᬵ妍歺࿦浼曛㘀嫻ᗈ滼幾㘶席ㅻ杔▎筽绀⵾嚠痌ம㛜椮寄␚業ᒋᇷ◈㶿⃘᭫ˊ楉檭㟨潮嶡㕳⋥堽籵₌棳ǎ妗⪬痶氉嚢渚咃ㆆ摵粻┷䛈呻䇄൹曘涟爧ᗼ湽ᢻ⯲簙ᦪ⫖⎋⫾ۆᮆ圙㘏䪃呑⮮囻⇪䱥ឺ畗ඏ⛹竓᭼✄天᪹㘜濭偽㑪淩㪋᱕㦌ⅶૂ宀ᬗ严᪝㑖楾咫ざ濕✺啖㪊ᳶ嫄玜ᚻත婈柂䡅塛㜆牍埃⏔囎❸㗚筵ۙ䔭Ⰱ柽⣕噭ⵦ瞵䡊Ⳕ劌掽㻝ᎌ曲瘓ᯫᒬ栦喉⯶壵喻ྺ㦫坼ⓟ矉ኯ底ᆧ噲⸛懽⚲䨁㢼Ꮂ᥉ᦱⅠ㵥ὤS䥙ᓹ䭶Ꮹ㻬彅⨊㴘烖੿柴8勚涻ᬯ㚨湝啋㇂瀕᯲狗疉Ǳ╄歰⫓ⴤ઒㠛ࢢ刹㍼皭㝴ὗை擿櫌ஓ⬗ⶈ᭍ᒀ汣匝⸶斥ѻ㐵䪉㛶瓍箋䛀෿尚㜞涩怛ㅢ䅙㸺欆ណ䃱᧎❺烸ᖂ㉫㓚楳儕〮窽â࢔憊⇰涠मۥ瘕孵㒴潵寓ヮ播奻壵ᎏ೾᳘奢仫ᵄ櫽㔸ⷓ嶋ⴚ榽㭻ⱔᶌ◾巄஛仒浊ᬭ嗅湀崍⫖毕ᵛዶ澊Ỹ䫘䍩ᚸ帍嬂甚⺩冻⭝ᚍ漜ௗ┊㗼䧅ථ㳀ⶰ㫼睡涕嫇㕦瞽佺纖䧨׾❒㕭盿⶗媘眮涔关㒦璭祻។㿯ۿ⧔ព朄㕁ᎃ㔵⨽創ㆪ娍㈺។ඊ㥹寊㭫⺹涍㬇㙽䢁六⟪冾∜汔崉桿䯈㝧亠ᴰ媃䛩䳍嗇⯒䈍淛拖眈ۻ揑乿嫠╁婛㖋⣺嵷㮮电绺凵N㻲㷑捰嬓涄宑嚞泛嚻㬎浍㿻䦔䜉姵㗘涍㤆ⵧ䭹㘷⾅幅₆䆭โ䖖ࡋ෹⻜垕㪥ᗵ牥㞱⼍嘷㟖操䗚㙵䫊䣰㧚ྞ೐涳孮㜣氕娯㧆勁殺⤔疌᧸៚ស嫸嵑牳㖞毾傷㿎䴚⊛Ẕ缉䦼瑗獣仹ᴠ射瞋楊ⴋ㐎慽ᓛ䖖䨏⃶⯀ྞ皰巼窖皟⬧忯㇂勝Śඕ䞍䍶ែⶌ⬘㶨嬱瑞櫵填㑂函ܪ弔⋩篾緍䖚廼㷠᭤琬漳厾収䜙慚尅䄋痾懀㝽ử浲⩀㝓Ⰵ宩Ⲣ哽ਫᳵ戋䷳⯙孫盒処㭥垤泥嘁⮮炝㱻∔މ峰城徃䋨㶵⩬瞔梽倿㷌实䝺恕㏎滸旋坥Ọ緝㪒瞻溠殝⃞縕沺㯖紎⳽痙澍棈渁㬙癧涔卋㯾䫝䛚槆檎࿶绅潨ỗ㵒穂׫樸巿ⴾ䦉Ꮫ⮕Ԏ⛳䟜⽲㼉洤窲睈槗哯Ⓨ䪥᭻ᦗ纈ᛳ⛇喂仈ᶹ᩻ᙓ殣害⨚揝櫻䢔❯⳸╴⮋㼝ᴱ㪛睋⥻屏㕾圉㐚壕甎浲糟㞞櫴㸀笱䑗槾壋⟆抝㍛䨖猍仵㏋⥴纬絒㫭喦⬠㌳⽎滬窚佅瘋⧰❣庩嶠竗瓇৿寯㷾缝楻疗ဍ篶營澁ǀ紸ܖ畃沍堳㟴ع㤦儕瀿໰促羝Ǐ緳ᫍ㯕橧ᐧㆦ敕஌⯖஍㗸૟ᾉ㛦㕥筛䒷洺套⻾ݑ⼼梔哬㏋晙嶐✹擘㬤㐀凁⥧㱸容偍 䊑ᇷ滌䞔ପᴽ⣂ဆʏˌ⦥ᶹ亝പả⒩焽扖⇙瘎䄲ෆ㘟ೄႫ㱽祼⒚ᖓ丈炢⥚屔䑔䆀Ꮞ♅෠ڰ㔨ム大甂塖㷭䘹瑆䍶ᗼ∗⊕⏰洠ᰤ氅愂☗ᴪ瑿僪䱽‡䃗䀻溚商䧶ⴱ䕠掃嶐仁ⷫ殹྄ᡑ梊ధ䟈㢩ᇁ烣ᚧ܃娺ⱝ䅜े瀹࣏⁠Ũ䏚๿⚽ⶕ敒⾛粓⃎卓矁⇿晢挐睲⴨㈐湇ݴ㵡儮ንᇲ᝾ჾ䲬亠䞲ຈ挄孧⊚䛨埁央⒃⨠㌢〾∗᧹瀡༊ۆ⽖㧘⫀Ұ䥃ᰔ†縮ᡎ⁴䂲ࠩᙝ痧搀瘏⯣㉪畂ㄽԅ升矐↤䎰䜂㩑؎岳䳬糑伋ࠠ㤹ེ噙㈨␨〮㎩&϶ଆ⤱刀娋梯≤ㄣ᭥X冡ሌ⥻垥抇䩫Ἔ㕸䌧ᬗ䨹Ǌ⏢ݚ婪⃰@ƦЪ༡ᮎ∔剦㒢੥搯᪳ਧɿي䜎ொᢤ⧈睼㛃啪厛⢖Ϗᒨ棪⡳〉⇭࿃ⓔ㪰᫱䐠孧獒ϑ托䴾ሴd䤎䅸ӫ૩ऐ梲畃ឧś禯牔ࢀטሒ䢬⁅䕫ୁ⿽ⰱ潃؜傯㊕ཻ⏜㵪Ὤ䏏₥ᑴ皩ٸ暍ॣ庄䖶甹姏咎犸ᐴ偻慺揿㖄䴮֠∔㵡塁–將Ψ㠪望䎥Ƒ໦ᾬ㒔̘ᴠ曁㵐䰧ᚢᢉ⚊㈇䎭殉ඁ櫕ٸ淚奞ᾧ兙䬻䔀?䡸桽ㆃ䚜㒷伾⬿ᤴ⤆㰨䁵ĈƐ劜㌘毴ⅅ⩦宮ㄏ猻㲏る䂼§䙢ཤ睜㑧㩦ౣ⹦Ⲵ⤉㼭⏐橅灃¯䉂䅔㶴᮸⢨亂單䈦㹗Җ壤恿ࢲᥧༀ䊀ࠂՑ堃܊穀崦㢦Ⱞ䤟㒕ౌ䞓๱樋ܳ䆲灃墧₯⼽ё擅ᄜ摶惚䀰䵁ᣠʤ煿ᯄే㔫ス噞慵瑞হࢤ☰̱ᤜ㥨箸䥅犱ᑯ౦兛岅䤷ؼ揜䟢ຘ䊰ழȩ泑牚౯璿⣫ʉ戭䂄偱⃈伩ὢれḩ戳㠡䡯侥奓Ა⤓֑Ꮒ䛄亘䖲ㅐᆠळ呚伯䢹⥔㟿⡚䨎೥䏱Ḅ㪄窿ಠ⍓٭⼿ᦺ࢞ᔙㆵㅐ%`̠πᐤᐠ琁⤢渔␦┵⡁ɇီ☤䴩ᶒބ流挠A⊮精ᅙᆻ擢䧎㈕檙䙀ղ㘴渁夠哆咷»㉸䀵ᓼ➘匩❸乡Ṓ㯨撉婳篧ᙬᲦ奖劕擷⁇ࢹ⟒伅Ὺ㡴磉粀㭇㱯確㥘ኅ擵⧗ፕ✊丒⢊䀄槉帳Æ席ʿ㕙檜ᓲՉ厝♈畭ᮩ怠ವ瓥爐㺑٘佤瞚㵔沨Р㭡ὁ治䀪Ლ⡟〠Ċ⯰ᶣ⪼␇‸⣮৩፧ᇲ≂ᮑಬ浄㊨㝒Ⲕ㳭'窉案ᄝ⁸¯䃠՜ה淩屨籦মऻ啒ⴺ[⨯ᙍ䜋⠝ぽ捣咺׃ᤈ⎮洣將砻䀿悞⇚簫礓ᢰ༔扠❀㾡䐗䗒㏧砺嘩咕㢜朕hټĄѐ㮀Ꮡ勮熇Ⰱ‫⿘姪ⴾ͔ȱॸ㲌㲒獓扜㺭妾ّ暈∷ᦩå倓ᡶ㑌摹壓≠ʣ↼㪤洺烥ㅤ䃲䄊ˤɂઐ㉹撂榇㬂施樯 徲姜及杣揋ᤑ䧌筹兀癋端㰫ᨪ皔塛姽愈ᷝ伛‖ギΑ夳盆〠搠丮娷㣬䑟匧䚾䱑ᰚ㜳䀠࿍㧯卬䯞佅ẩ潼耉令䂇䃭岽͜ြ೬H㐉柭䊌Բ㯃Ĺ䒳⮧森冹属䚓ഞ⇇₍树乏Ɇ㶠ᒹ楳ᣧᓬ᜸ร⚘‽ᨄⰬ暭䳛慖㜇喹瑤皇᳒㦻๓㚗䴝姡㎲ȋ享ἶ〼盧ᓓᦆ独ּ⭑㐹ⴔ㦺⣑枀揧᧶ㄳ㥙緃樆忛඿䢈凤紙ɓ獬硏䲞ǖ㞌竨㰓ↇ矯ᶽ❖皆ว娔༑ŲƸǰࠌ皦ᷬ䄇䱫λ㱪ຜ᳧秏玊粃乤⠞㢼敖倫㐷ϭ孤惐ᙻ̎؜஻偉໕ὣ嫆㳄ᆓጇ嵭ⵣ㝙⺛焟⦠㺍曾乗ᤤ㤯䞱䵅࿆瞬ƺ͗ਿ࡛䨔䎨朼撸杚㍝㍥噓ۧ溠㺼埶ⷽヱ⽭䌦䟂ᄖọ椁ᜢ㮀ϱ㾢⪏估༪䀭瑼Ⱜ凌єỀ㺡㐞繝卻搕梌俰篔絪䓙ഷ殘竄檛ᮈ䥮刭殛䔖碋导ႚ୦纫㤧朶䘵盔桡䮁汆ଶ䪚⌶壕䰶择゛ம⌼⽘夑䬂搙庴䜛䅍ా磓⟖䎔ዞᖉ獌൝梂ᴷ䝞寽฻᳖᰾狻ύ㾆仱В⯦呗᱑ぷ壥婫牼晏䡂擛ᯰ絎◤䣁减℀ᳬᱲ牂ᥫ眷㉖矌穕埗Ὦ廿絑ᝄ矚亿哛㇮槝⴫浍琈緵嶟䖹ᖙᨰ౵湩㋜㕅刓ಷ歹♼稅ㆀԭ䘙䮥᜞݌妑㝠ⶅ積බ␕啉⟻熞勳᫴䖡᠚昩䦁娲簮漙㴛ᵌଊ㡓旆猜Ȟ䮨߇ೕ䟮㓄挮弫挆䥢ѿ᝙碛⚈䖪ᴿ✋䵨宂㍂炚哨܆ੌ㮺⣔ẅ⋺⇚ᴹە䗃熀ׂ灲仨罆珮熹䷵⇉猘׊漐ࣾⶔ儙㦖అ嶫䖶᜙繽ᓐր烧䖮啷㮰ৎ檀㯏㰎患㢷橔㌊哕䯞ଋ溨ᴱᝍ發妣嫟㤪沵嚚Ҙṿ⫂ᖘ埗圭ᐲ埳⥪媅͊情峋㨢૎惥Ⳝ喝㌌ᖽ⍟娷瓻匙幻㖡䌁滛ₕ栎叶փ䮏ȅ緼᪀༔夰㢲緡殶所䍎㨎歰疔拷㇑⡎嚿槚嫺ྲ憅僝▶椱ᱹⳔ喂勪嗬祡埾㒦外◊竮汫䡻榕ɾ˜㦔ô曑᷻ਲ਼ⶔ嫽帓㞶痋㮷⻙浾㵍ᯣ柄斨Ý䟆⳧▹㩺栅䖋エ嗏繻㣟疈଀㗭䭚橌皸ᯛ巅孄卫䴛㹷㐈㫷嶝䪄ȅᷱᘤອ樰㐇⿅媋ⰺ䠯燥拖檙│୤嚈䳨䂅㓨線刃ǆ෯縸娤ҚⲘ榲捔䩚务徎㥸桄㪫ဠ 㕱ຘ䏰ʦ旉瞣濦縯ॼ畣΄⌔⧈᭐㠞ྐ̣㑸秙沫徦⒎惽⣑斆≒්s曰汑嫚㨘漵漫✊㢌㫂凟䎛⓴්ᮑᱩ䶮ޠุᅉ礻㩶穂Ӿঢ়⎌戥䑋ࡐ∕䅀ྂഐ㆓〰㈣倥䀯⬭䬒ὕ₶ᄊ⍸Ӝ̠੺ᆓ嘀檣勢祑ᠳഄ䙩⁖㝌泑屲㼚缵䕨᱗ኌ䪹燒ᙔᄋ丘愱ٝÅѩՍ᪵䐻ῆͬ೿秘ഺ✔G愆ᅌ⍸䗑ӆ熨Ψ啖嵀㓻昢ẅ␮䷼⣏䆜渹幓㍀ᓭ竀䕡⊯ሧ旗㎚服䷊Ó杨䷑帐㴆栕登プ嚢䥾㉛掔ᄈⷃᰁ㜂㩭䜚২棩搻傦嶍撸ਜ਼压᛻ⷼ孅㠜⇣ᡣ㬔֠๣ঠ㎍䫼䨧ᮞ朗ה揻䙓໓倻㓶怭墫⦱ᮍ投抯吤塞倪ₒ❤濑ᦎご愍击Ꮧ咏ۿ槗玝圕倳ᮋ懲懒床Ɔ揤˻◖ᢌ溸结岟䱵淘ç㝷ɇ᭴ঀဩ喓幧ďǸ†ᎍ⠨ぇ悡㞚漥堧欈ӱ扛䙷᪢㋿巓䮐ᩓ淓ᬳ㛧啭婻㘖揤࿻䷧䅬㣻嗖䞁໱ၐࢸA澲墂㍮焽屮Ḁⴍᇺ║⎚ᏛḘ㬸皦澃嫕੖漽幻ៗԍ⬾Ꮩ箆∭䷥宄益湙徃䀖疽⽛璖甌¾淑⏅⼍ᶡᮨ僰©嬺㲮挍橛嶗疃䲻巔ខ相淑㮉㛑ίᲚབ晤㓈⦗䷂ᙡᏝវ囬渒㬥朞濍帩漚ਟ㵸泦ẏ⊗篗垚侻摃⍩䂚涓弳㹲ɝ噳䇖朎׹䢬ញ眈嶢㯒䙏ጐϐ᥈ᄍ䬨❠ᓭ挸቟䡏嶇䝱⍅㞽澀䕺ࣜ෽䠠䰰罁੤䚠瞃桖倾玮↻沞ˏ㭾搐᎛估媣㝥埜ⰻ笓㷶⡅䄒䝛徢HተⳣܖЏ᷿䀮娹弈㸐悾砅洐始㓎硇㲛⤖乁䇼㏐⎔ᄖ緸㭞㙀Ͱ䔇㙆抮樛䔗屬ጾ⟟⮑眞ڔ笥㝓漕⛯㮏坝煈信ཁ朾៑㸥∹㷞◳㝜⃫巏㼰ເ⹠濖氎囹繚杪缈ᶪℛ発潤玠目煄৛琗枏㧸൞枝Ȇᶯₗ睳湟弻㌞悌ᰛ戠‏現翑庑Ꮀ␢䈠༪㡕ẏ㔎撝毛㦗Ŭ⧿㕙従瞮Π筻㚠事孠篡湇➠ᴖ税䠦䟑㾁䓨䐗箂ྎ氰㳗㉎碣癓洑刿䡝䢐⾏ࣱ㷊㍅砟瀃Դ㈡秽䀠楸䃑ũɪŐݰᅀⓀ咡ण㶹栫⾕桑ᐣₒ㠂ºẅ௾毽畻ᩧ㼎㼕⢑ℜ∟瘞ݲ໨‘㻇憠ɱ姻婶ᒗ䉞凖料ⰽ緔㭺䅽Ȣ䒇㩈橺⨀檰␌廿俓〨⛻丆笢䄀̸䓄ฮ盝搐䥠渽⺦㯒吪䠷硺笲ᇀ䁡ڏ㐡牦㮨朖佃导碠⚃ᇴi⃯䆋溋Ūଈ៝撬⥰⠡⓾㯐ㄕ㼛Џ㭮㛘Ớ䂴㯞愣䛛نㄽ抔ፑऀ滬㶪ᴻྂṃ瞨矆櫴≧ޜ⤿䳻牾䤐┍㷁Z䃭稯廨灱棃绀ኮ⌼摢秖⤂%␑筫盵Šſ㿒൰ᩛ徯甼氤ʗ礔㇪䠙ཛྷ∬㽚൱篤㵧啠⫃䑞㒛⾍凷⏥灝༚ᲃ序㡑旰⥧䦮Ἇ᛼懙➞ㇵ命䠕ԗ泌㸄㯑湇֞䣱ᄿ㤽䟘䀮䧾搎┧໒漼㹨爸ᕃ秧䃰᤽湛᧟ᾇ燸Ꮉࡐ人ẘ䘰࿈૰ớ䩠ኯ᯸᧞㑇ᇾ⎱❀Īἴ㿤糾糃敧㧠炾ᩝ埙帰ᑓ巫Ꮹ↋浬㩄簖溃侧㪰Ⲽ⥞Ⲕग䣫Ꮨ亨僻䁨㳠瓩秳槛ᰗ坃䜣‪爢ɕ揬¿ᇠ͖ߋʈ憦ᤠ㞱⪠瀦ʠഖ爃ࡢd䃣ῆ¬眠ἐ㒇ӱㆽ͜䀥䀲怨ᷪ偁䇣ṑŌڹ砥秛ᤱ䖢杺᝘㮋ᔁゎ⟏傛ഷᡗ柈ᓃ慻䀮ጠ⠥䷗稽漌嶮栂盗亓ͼߎ琄⨠ᑇ┽ᴦ⸨ⱂ㧢㉑恫憩ʀґؠÐᤠᠡሎ᏿䌪慡栳は₄¿篡ưˌΈÀ皱㮽怡䠠ᐣ砯㡫〰ĕư˴ঀᠨ㵢岯䮾牛庐紜⁀䧑惛䇠䐉䇁ڈᎰࠇ㈡Უ㽘Ԩ焻䀳罝ガ⇘Ρ~ྩ朁砷䁏偼甥䆑ᰦ捀⡦ၳ伥䉀䘬眸ᾓ儀⭀砌⭘ਨ洂桓㏦㮷ᡤǴ䛘㿰愓簇絰羿惘洯ᬨ䠭倻枯佟ᶺ̢翆ࢰ䀇⹎暠䁜⨢䄢Iᨈ䠾侐弽ܠರ秐⯐惱⬏樵⺟嘣ᡆ玵ြ⾠峰䜼產Ӡଫ啮㊾Ú⬣㢕◻䃢磰⅔弉㹬㍑毣䯣᱖ẽ㛻戯>槭ጋទᱣ̰ے笉橃䌳杏⹼Ժ㼪ȯ槨玻䝹乣Ṇ㡌粹棓瘠⣯䣂㍛ဠ䴟ᨁ㏤桅亃ᵟЬ紵硠⫀㳯亠䋛撢䴁ᘝ吢ᜭ亄Ͷ㬠୹枳慮埀ᶾ䧽皖䮂၈⁈ݸ㞊涷ᡖ̅桋喬ᓀ䕾九妗>昈⇯ᝡ⸤洏þƈჃ吠坎ಽ₾㏟欀樐氆坣㞫Ṹʪ༰ᝰ፠ᎂ⎿侤堬䠽∌䰿枇䄢䆚䈒簉箸㿇Ⓨ熿ポڙ䬇牝灕⢬ᙛˀв㭙挋憈⣏熿⛚⚕䬌ᘐ丌㡛惐˝㧚箪Ụㄠ删抂ớब଎ᘑ㏕⢩⸢峅㧬纵昋俨わ冾狜ᲞⴟᘁⰂ垇ཪ忖㸠繶狋檫櫏㕼䥙㧑ᬐ㗣䡏ៈ濺弥̊爾梻僷䝎㺏ኧ㺡䄝昏ሚ㟅柬不㰒籨ऋ恷ᝮ᥾䇟֚⤂ฒⰘ枔枂庥㾪縭捓块⢎楾۽䎝䬜ขᯌ室⻋ổ㭦竹挻垇╡壽ㆻ⑗䜜既嶭筶⸼䁓㦊獹粻曠䪎ͬ姞吁ᄫـᐱ坻ངἒᷖ継摐ិ㚎㺼㧚Ε猎ⷻ殨垢澮峥㸆癍縻摷⦏䋿⇝䮖㬞ⷢᰖ➕ᆵ尵㵶窑絻籃䲎ᕼ痝攇圚瓧ϟ存㙽忻㺺癭滓䝷䮎ě珛㮛欇望琭࠮濠渻嫠粎曛瓷ྏ㹼ໟ禔ᜄ痨᮰砜濳ῗ㰮牍硛毷熏㷾㧜䎑༆ⷷ㯁矁溟↶㦗㥹煛姗㫮⧾炼殐ㄇฎ宺堚濷泲ᦓ㘠৛佗⌏ᇀ⧜䏓ⓚ帜ࡺ㞾ᅀ°䟄礍淳䔽Ⰿ〣⣿㎖演㷧㮿㟱漝尫㲶癝砻棗⨏⦼◛瞕䴕ᘎ㏈瞜溒巧㫕½焛穗唏⯿㗛皟簳㸖㯹䞪盌彾㲞窍淋熗搎䴏᧘愐䜓扈ࡺ瞄㜏屑ṁ糽毳惈侎⿿㷞㶑缑ᩛ毐睟溣弛㸾糣減䠯ᢎ౟⟜⮟༅ෲ㯅瞲矪徖㳦碣梱爯噖ۼ矛嗑∇丂⏃眶湯庤᮱縆毃䢀ዠ筬嵝එ᪔緦䟘zὝὢἔ竽簤ု棏瑝秚ㄐ༘Ѐ塖࿳濟庐粮祝渻䀯夏砽ᇛ侔⌁㸖޲垐Ṥ㶋㨌熽盬嚗⤿対Ⳟ叟刐搜М⟘ḯ沧媩熝牦㛀汐湾ᥘ凲䨛囬毴枓⺀M㩺穏䖋櫀痏‎嵢涕䀡⑎殺྆὿帧㳑癍挋癘㔇坿थ嶗笀෭䞫ཛྷ瀌㴗㯇ㅿ呋俷㯏罼ởޛ缐㸋䞤垮‛彘簞煓慻搯撏珼悛⢯䬕恴ゅ睨栀㴤缱絵炤チ淯բ䝞䒡ᴌ䀦௿曓乩N㩼磤֓䊛糡殾ᓜේ⤨᧩珑ᝯắᴎ㣱ڙ挓畀⯮㞾ᢥ㺘ᮐ✓珑悠庩ʑ㴜礥惫眷OౡØ纛紖䗤఑¨⼕澃䠜翊ื橏摎嚣₥㬦㨟؇䞤瞋ἠ䷞弩緘札景䇗䭝抚ₐ᪊䰕Ἡ惜ƺ崈簋㴳䦷篗⨿㺌犟䶘嬙㘇᯵坅–溍㤢煳潌╰檿斡梞甐我叫娔ணῺ㲬禁罳耛匯Ⅲ彿≠漫笁ᜐ柠㟃ὸ㴐箑燣窇䔗妾ㇾ䭛斔娐⏧㲜垏凌̻矇㝘·䔓ⶾ扝⫘ຟ娘㧠垨堊⽇Ṯڼ熓纓兀䗮࣊溙濞㸹␦珇伧Ὀ↜秂熠Ї挰垿枿ࠤ庚਺稙㑐⾌⹡㾆羜痥樷䉏䜰㱾↟榔⸜జ௢潐⿱㹶筍絻砓⹏㑏抁ⓛ㱓礪׶値㬦⿳Ი究瞋懿ㅈḱ堤ᇢ澝ĕʮථ⾥溍㳜ɱ瞣暲䔏㜀煚ଥ◚昅໴摅潦ṋཚҵ瘒᩷槷⬿绽⚝夒爂氇⠑矀ᾯ㶥㢡珻羧痏䘏㛟柟嬐ḉ毹〷⾯•㷏㸩盌㞇圠⽿䞡ຟ㨢㨝נ㟡こ仨ɼ礭經槤㲷❀ཟ洡䜒稞ᰄ燪ࡩ弃㸎㵭纻斫嚏㶖澿ƙ崒紛ࠀ涨⽿俫㿱㡍登残䖏䱾⣟䃛⌓؊䠜᠚漭ᄻ䀂縣矅皛䊗䟿ໝޘ僄ጔ刲␢ἠ㹔嶉㰀੒੗䀠ध㼓ひ䏲ǋ߅樫福畏䙾ほᦒ䈂日៚尋庩ò禽缳悉暿❎⮢犼㎞䨃昁倚ࣗ㞆弒硉碅柷嫷ාᑃ䪙涜∹緭⟽漷徽Н㪉烋症仏ཞᵞྚ甗帛帚堜憺徯ǔ緵耇糧烗㬾䛞⚞䘓簦㐘枳澜Ề㰨篝罹纛䨇㼾⯿徘ℑ瘏㏽琏⽢Ŷ弼罚Ч旗䍨⃾洂䎞⺝Ѐ汌࿭朻Ↄ㻜硭犧敗俯晏᧞潘ਓ丏ࠈ៾怙彫㿩磃穧瓗籏凞䣟ज㈗̞䠖᠌㡈⼑㺼綃糌ᆈ৷㞾沝⶞礝䰌猨矚圡မ䚋ɓ疣活䦗政兙༟ᨗޘ䩈㠈Ě看後㺇ㄋ眏假㰯嘠禛攗昐名俁⾷ؼ纪窓煋瓧哏Ϳ⫟仜稟ᘉ䋯俁佱㾊㾓㨫盋手䛏ƿ儝ᖟ欒戀㷯⠘徐翅徾罕禛纇瘏㓟㟞粜昝爉姤䠼徻ἒ羌硋琛棏怏募ʟ綜嘝غ埵某瀕㽃㽎㮣痙愯弇㛟䞽㺟∛稃ᰟ架簗亡㵞䀋瞻梯憏䧞◜კሕᰊ寲஺澓㺈紂絢狧疿嘷兎⫢ঝ真ἂ俫㏒⿃怊怓ಐ皠؏絸浟㸢䯚䲥㠆瀃᠈D὏൛㮽笏犧熯䵡᚞㼞娘栘吝係澂廊㼣秽稯晷屷㥾坿䌝稟㬝࿻篐㽉乢纝㥧緋昿狏丿㆟䂜ē䠌簗߼耎Ὸ翅絇狓纛捨䠏⿝⽧⪖伔␂瀽侾帹縼窇砋福歟偟ౣ䄘㔩М᯺珈澯Ἑ纜砷璧煗僟㑟ᶝ纚戙᠑ᴔ徫ጣ㺇粑㶥絧慿猟৞⁾⤞⌟ᐆ㟦᠄⼬㻵籖绷绿慒ᰨㅰ擁㽘眔簫将炎ᄏ睷ΐݼ֠ᜟ䁧⠟▣ཚϖ耓㟱᠜垵罩䀃㴀繛昏悝敛暗歛拃搠ᛃ楃ԒԒঈࣶ暳晕毨洠ᬠᣑ拽濕欇椿悯欃涃怷挷漇愃悷涹暋沷息汿旗拍憷欛漂ͯ漋殭楃愆湫滣Φ撠Ḷ殉欳揇杫怯䳠᣶攉戹栒ܠל༠ᯃ樰戉柠၀ḅ淛梕拋政氷悛恠᦯朷枿渍旣昣淽斛承扯曍梬湃泂ဟ殽杶所ᥞ旇戠᭫氾斍毠ᢀᜳ䦓扠̱ńಗ招撎敒րṡ榗懌׫指戯敀ᦠ኿歀᾿晓斯检ႋ泀ហ᲋捝晠ᐃ檗昃摼扫欣殷槹怳枈ݿ敗槍毟械ឈå怳敢Քऺ3濳浢ť槍憥楈ࡠឯ怳抓槍所ᶻ怳所ᄠִධᨂĴ২ै॰ὰᜠࣰ፰ᰨ″惰᥈ࣗ梉怳挈໔3淠Ͱᝰ᫱汐ᢰᡄ扐ፂ໰ᥐᙈ摲Ѱᳵ浠ჿ暶桰䡙悓摳晙桾˯栻昧氻揿槯枓挧恟毯泷濯檙桏江檙扏旷湏枻殧潟歏泟扗懟晗擏楗春敧淟悟潥懏捗揰Ꮟ暴࢏掛渃洰ᱛ櫇浃愳惵攀ᎀᵪງ抗溍澏溗恔攨ጀᵯ䷠ਾ漤ಇ悠፩⚨ᯎ憨ឡ漀ᄿ樀ᰰᶠᝀᎿ櫀ူᆯ撷瀀᩠ḟ懀Ჽ汃朰ᗱ洧怳攌൤怳扸ؠࡂক怳桥械᠐ᢰᙰᣐờ殳䏀ៗ恭杶推ኙ撀ᆷ樠ᯇ怯䥈ᇂ൯䉀ᆑ浲ྀჽ敒ೈ៩榑澨ᅀၠᲿ樝扝擀ᙨ”涯擀ᕨჀ፨ᒏ渃挣欛戛淀ᯀᝑ斅毠ወᵈᙿ技ᾧⱀᴈᗈỈԅ潢ڞ桀᛫恔杢Ԡဈᶳ慨և濫扷搿橳捚इ楳洇毈ᰀἝ洿愯欿桴ķ标柅斈π౉搒തౢຈ⪛槽澯棣撯樷溿憸Ⴟ摸ᢋ摿抋氣溈᭸ᨰ᭨ᶈሠᤰᴥ曄̰ᗌ♐ࢰᣈ渄ࢰᄊ্曨ᅉ汓槍悙桐্᭲摧沰ဥ槍愪ࢰἐᅈ摈ᨛ恘ࡰ䭄඾๥斶推Ѩ௸ᣑ恘Ẉࢹ托ឰ䇥歲|ึ෸ᙩ⼰ӈ椥慘ᇄ撩ߐ⼠Դဈ૴滴曘ᑼ旾桷摙栿懐᳻沟戧滯愧濐ᄻ棷漧憐ᇗ梙湟榐ᥟ晏浟控束框愐ᙧ攐᢫棏斫泏惘ᵗ昐᭗柟潗梟擗慷悹ߏ戹懗栨ᱯ淗懂࣮桅汅泯暴ృ࿔濮櫷曗澲٘擸౏槷栓Ĉᚣ杶永ᨸត枅梨ု䷤Პ樂Қບޗ榨ᑀᴳ䉄ၸلᏈḿ楀ᒿ浀᢯昝橨ᰰ᪈ᠰჸṨᦈᐨṠᙿ書኏敯欋憰ᗕ捐ᢖ樢σ্濈ž拨ᄩ慑柰ᯈјᓴ捰Ḹ3棈材ᬅ憰ᓥ恰ጤ๰ᦀࢦคᕰᓙ憄᭷槍樧恰዗怳濈ړ歘ᔴᡐẰᨂধ潘ፘဳ棏朋擐᫂拐ᰛ拿氋槐ᰘẓ提፷毿旯氤ᑟ治梧揞晟樤ᖐᕟ揷棟潟殻桗杏拟洐ᜥ晧滟梫溤᫏歧渐ᶤ᧏惗泧殴ᇔ಄Ⴅ榟涟扤ᣓ湯扥楯毗昨რᙛ杶敄᠈殏沀Ỡ᪀ု䃔ᙄ᧶慨܏昔晣洍旔ḏ槛漗游‏椸ᩙ気晳怯漸ᐯ暠ሀჄᘀᤷ昇支憿暯浸Ὲ᩸ᬥ暿渕檯椷斿濽沈ᝓ梈Ễᑠᵨᦋ泸ᏄᄰႽ揗欛晵棨ᒨ楘憰ᷙ歘ሓ歘᨟湰ᠴᩰᬩ橰 ᑣ梈क़ᒴᎰ澬ᓴ朴᫱汬ᭆ਄ᓘ᥃ྕ槍浢ԠŘ࿣ڴᚰ憴᳿滐ᙷ旐᠘ᾴᇯ杷悐ჷ撐ᓷ楢˷晴ἓ愤ḓ暻橏悴ါ桗析ἤჴᤐᴫ挐᪤ᜐ᭻樐ᗴᖤᓏ氐ῴᾤᦥ曗濏枥惓書ᔬᚏ濗枽濔ᰠፈἈᠦ晽抌ᤠᬑ慂ܸ२πŤ૘ऄۈᓩ挠஌ᕨČᅨԌᔝ梸ᜇ扸᤹泄ᒸὀ᣸Ꭰᢷ氬ᆈᨬᖈḬὨណ挬᫱械ᯈୄߨក╴ᆬᆠേ恐ᨂ͐濄ᢰᜲؑ╔ࢎձ怴ᰓ斬᜼ᩉ榬៾惁柆ච⹰ᢏ䦀੨ȹ晇憈࿱枬ᯥ沴ᡬᖐ橬ᫌᥘᙐᲰ᯼ᓘᾈᙈဠᵮ漌ᾌᤌᢉ湳䳔Ⴈᘠሾ橜ᨌᨣ核搆洠ᷔᓼ比፩Ⳝ႔ዌ⁨ὄᝳ棄ᖠ᐀ᒈ᫄ᅨᔃ渼᣸᪷湔ᴼᑃ欼ᢰᕠᦝ毠ᘾ櫼ụ滼᛼ᖭ搳楃୒สਬ氙憬᫤ű歆捠ᣬᇤᢍ杶懜ὃ楩歈ᇠᕒਢᶌᴬ௠ไᠸု䙘ܢ᭄᎔ᡨបᱨႜᠰ—ኛ樼ᱰ᡿槄᤼᷄Ḱጼᩈ悰ᡘ᜸ຬᨂ઼ᐄ洠ൢᩑ昢ՈṢẚŊ〈湐Ṭᑣ濴Ṱᴠ͐ᬄወཐጉ怳拊౪ވ˘പ্榘Ąᕐቘ៰ᴄᓨᡕ歞懰ᦝ榘ՔŊ⶝歂᥃ठ༤Ơสީ械ឈ᳐ᐢፃ惵撢᩼毤᧵濤ᕒʂᵯ䥤拸˜ᵂ抇攮搃䅽揭檠ᘍ憠ᆢᠼᢜ‌ሰᮢᐰḂᛀᘰᎈშἜᅼ᥃چࣉ怳悴ᤜ᎜ᾬᡜፔẏ悗次攂ᩭ敜៤፜ᦖ沲᥽樂࢘ར࢘ൺނ፪愂፩⎲ᔠ޲ᓵ挂ᜀᰌἂḂቨᐼᶢበ᝸ᮯ澢ኈᡯ滀ዸᅠᰲṼ᥷搜አਜឰᢰᬈแ椲ᙪ૥怳渲ᝄ汒ᩒἴ᯸၀ᤲአࡈ᳘ᒠੈἲᒌ᝶扲ᙲኲᚌዔለᴳ仒᫊ҳ捂ɀᷠ༂̌ᾝ毠ᲒᐌᝄៈៜḀᨂᖢᒜᠬᥨ᪜ၢᓸᔼᱢᖜᘄ殜ᜬᔾ汼Ṑ᢬ᚼ៨ᮬ᩼ṐᲬၜႂᑜៀჵ撒῰暂ᄏ柂പᓈᯠᥤᩲ༢᫛漪ᒪᲜ௧懛旜ᕲᑨ፲ᦢᆯ潲ợ浸᠂ᱠᱪẜᛸ᳓柄ᥔዹ槲ᵜ橘Ἤᨂ຤ᵘᝥ戄ᐪᨂล擊॒᥂᝴ᴲᵘጜᥬᾄᢰᵐᏸᵇ朠࿢Ểᢒ᳂᷂኶楊ᐘׂᏂ᪶柰ኍ桐Ზ映ű淠ɊರᛊᇊᗊᘪẴመᛐᮇ櫬ၔᛯ懬ဤᗬᐤᯬሤᩴ቟湴ỷ櫤ᩌᶐጤᕏ橻浌᭴ᣴᒤᱻ曟杌ዏ浧揟死濟拌Ῠ᧌Ⴂ෌ᑤႏ柌Ⴝ掼ᣈǘᥥ淥昺Ꮮ泪᷼ᥢ਄ᴤ᭟滥摗挫毥栳溶ಪḘᏌṅ櫭櫧此ᭅ攧枓泅活濌؊ᡇ擇榼檼揅末柅更ᎇ泘ݺᓺ዇昳悲ᔈ᜸ैྺᬈ᪗溌Ꮦ溪᯺ῺᏠᩚᶠۄ檪ᄀቚᰄᴤդ榒᪢ᏜἯ戂ᤒᶿ愒ᣲၿ拀ዲᗄᩤᦜႄ᜛欬ᤎ揜ࢰᖄᬜጲ᫪ᓪᇼዴᔜἴ᷷湂៶མᔄ᱊᭰὘ᦟ怢ቈᢂᄨῬ≀὚ᕚᜨᎣ淒ᆌᇈᆪლᜮ淢ᵚỈᅆ搑涮ଂ᭣浲ᙪြᛚ᠔ᇚቪᇄᏚᡢ៚ἒႚᙼᱨúْቺŒᨂʴ૪ȩ湐ᑔ᭘ፘɬ͐ፐ桕悼გ᥃܊ࢰᗰṤ೦᫰Ꮒሥ捐ᗰᯠђᖚᦚቬῦᤎ攟今ᑻ捐ᡥ澼ῈŪ͐ᅙ慆ᕆ၈ᥘؑ⌦὆᷂Ꮧ湂ᬚ᧍毢Ṋἄរᕒᘲᔙ柪ᴜᮚἜᶬᣦᨪᇪ‒ᓪᘠ௦᥃شొᵂវ၂ẚწᨚᄪᤈᵮ擆ဦᣃ浜ᝈᤏ擆ႇ恲ᐶ捚Ṳ೘৫搏旛斒ᒸ᜔ᒦ᧚᠀ᄼᚦᴒᆦᬒᑢᐲណ挈᧍暚᥃पൢைैୄ捐ᧂḜᱦᡕ浆ᥘބ༸槍拙潂ᖶẼ昴ᄤఒሴᴠ෰Ừᑬ၊ᜂක᥆懃涏澩柰ᄫ新Ⴜ ௰ᨂƈͬᡄ榼ᑬᡆ᷼Ὴᠢᬆ᧤ჵ戶ᥛ旒Ḇᤢែབმ搆泹洌ෟ䅊ᤦᓩ懖 扬ූኢᜂឪᢦ᯳扪ᑪᾠᐼẦာᦦᆜᶦ᧸ᖐ慊✁枱3惉湊ቷ枡໨ᶠ䢲Ѧ᥃ŏ俸ᣪᣦሟ殏俸 湊ቧ挄᱐擆悆ၬ᫶ᥖẆᘒᗲᢰᰴᡐᖆṐᐮ擶ᆮῈ෰ᆆᓴ漚ᏼᄟ挚ᣂẽ朲ᗺ᫒ჵ柖᷉掶ᘅ惃浛擖᫔ᕒծᗖ႒ለĄЄස殝擭捩┌ᇮᶪὒොᶒᾔἔᲦᒛ瀂Ნ᪋枯檖ဲᘬᾖᬛ惱桶᥃ƶᓰ䈰⊮ភ暠ీ൞楚ᶆፂ஀೶ኾ滮ፐὬ᬴ῆ͐ቻ捐ᔲᚼᓰỮሪṡ毮᳆ᾼ᠒ᣰ᲎ᇪᒙ椎᭶ᗎᵆኆᢒᥢሲ᷂ᜌᦙ悬ᴎὨ࠾ᗱ槂ᘑ∾ቼᅉ椚᧍戩漖ᴖᯱ榰ᾰᙒᩜᆚᣘᄆᝊᡡ楈஦ῂẴᘚệ惵毮᭮Ḣᑚᅧ⑾ᖲᇂᰉ揖ᾝ敾ᒖἦኖᏳ歲ᘂᵎᅎὸႶ᎖ᒶᖦᕪᴺᕾᴬṦ᧦ᢰበ෤͐ቦᚠ٦ၰṤԘນ挎Ჳ毈ߎ慱悈ę揨᩸Ƹޮᕐᣞ᠖Ხሴ᧢ᐾᢰᦎᔆ᱈ᮆ⓬ᨘᖴḘᠧ泻淐ᗿ毐Ḡࡴᷬᷯ掓沐Ῥ᪐ᘤᲧ汌ᕴẺᅌ᭴ᕌᾧ戊ᭌ᳏护ṧ泴ᇴ ᦤኰ᪤Ọᒟ樺ᡔၞ᲻戮ိ攺᾵柝泲ࢌṈᔪ᭾ᥜᣖᚲᐆἪᕾ၆憪⎝愗戏樆澡ᆇ戗澳檔ᡋ氿朸ṋ渶ᓚᑎἇ挿櫉渇洔ᐔᢿ毜ᱎᴶᲯ昔ዡᦸᛡᙎዾᩎᓲᷚᇾᅪᴣ敛柾Ჰ၈ቢȸؕ恒ጒఘɞᢎפୁᅶሆᬖᖚඈคૈ಍柨ᆈ೫朸͐ឤ⮖โᾆ‖῎ᚊᬮቬἮ῞ṖẾ၆ខ὿梞ᛌⳒṮ᪡ᦏ扡ᨆὮᖡ᳖២扡ᔉ捪ၡᩣ淮᱀ေᩡᲔṡḗ攸ជ挸ቋ敔ਿ悸ᄶ᠌ᙪᝋ準᪦ᰂᶖ኷悡ᝨᱽ浪ᩥ愖ᢚᩮᝯ櫐ᱷ瀛替攡ᚊᖞၴᠤ῿揯柬ᴓ樤Ẑᮊᤤᔊᵴ᨞ᬤᜊᐞ᜙樊ᰊအዺ᧟憤ዌᘡ᝻榤ሺᆞᗌᑺᄺᯌᑯ枖ጺᏧ敤ᣢ䥑ᑺ᥅捤ᴬݤᢼ潅楺ᡟ滤ፖᰢᔪᨱᨁᄢᣮἪᨱᜳ䫆᪒᫑湤ᘱ᮳愱ᎇ攱Ẕᬸᦔ፡ᡎᤶ᎒ᄔጶ፸ጒằỾᦱᵑᥪ᫸᤬ᦑᅁᕖᦽ擿択ዬᳯ檊᧿杙敱ᦊ፱ᄞ᝱၌ដᑌᥴᔤṌᅏ滱ὴᰞᢤᏱᐊᚤᓌᎤᷴᛌቑᇌᙑᢺᐈࡺᬮ斱ᙤᇸ၅榪ὑ᧐ዑፅ歮懔ࡌ᳙楘ˢ˩ᅟ攊᷑ዒᜁ᫮䫆ᆡᜈᐦᱚṲϗ朳侟澗搱ᑲ᫶揠࿮Ⴘ栏掑ᘘᾑᬱᷕ斔᭡ᲖẢቸ኱ᰂᆖᐂᝀᆱჲ᧾ព᷾᫓歉ᾱᎾᾷ歠ᢊቱ᫿掴ṱᔩ᷿掞ᵱᾓ涊ቴᪧ暐᩟愊ᗩᆧ混曱ᬊᦩᗱ᠞᫟櫴ᰊᰡ᳌ᬥ摑ᐺᗏ枤ᩩᇥ潺ሢ潪‗柶᲻慧晔ᛸᅉẶܺᖊե擸єᨨᬁᱜ᡾ᚉ႑᩾ფ憹Ṛᰄẙ殏䝦းᚪṲɀᕹᒚـᚎ惉ᘗ殑ᚔᕡᤑᘿ条጑ᱎ᷉ዄṎᡁᗚ᪦ᩁ᩿槀ᬼᗼኰᥦẁ῰ែᦉᵖᯩ᡹ᐚᯠ᣹፹ᡉᡚ᱉ᚒ᯺᫙᯸択氺ࣈ᭹ᐶᇴ濙ឨᘸᶑ᛹ᓉ᧹ᜱᠯ滉὾ᧉᲱᄯ檱ᡙἑᩪሬᒉ᠑ፈῌᠩႦ浲3撆ፂԾၤ殼ᐮ潆Ნࢰጀ┎氩ᒞᶉᘘኊᾉ‘័ᬩጉ᭱ᎊἉጞᅴᓱቌᐉ᎐᥌ᜤ᧱ᡧ搹᳴ᯱᨹᾩ᯴ᝧ援ᄡጹᔴᵌ⻗椺ᰑဩ፩ᝑ៧浤ᵅ曑᧩ሉṅ擤ᇩᚥᖐᏩၹᤪီ抙ᵫ檲ẂẲု䱁ࣈ᧶憹ᢙᔦṲȾᱹᚙᄸᤱᇹጱᒹ᫉ᔑ᮪ᾙᛣ濹ᝲᚱΈḑᢉᩙᶱᾛ氨ᚉᬛ浅ᙒመ৞ἉᢰᨢฌṂᝊᾘ࠸ێᱠഅᘄᮦღᤎ拘ݙ᭯悊Ὧ昩ᲊᄩἥẊᢥ᎓摴ᬉነჱᨉ᜞᪩ᰉẩ ፏ捌ᶩ„ᮩᣌሐၩᫌḡᱩᤡᬹᛮᑮኹ᳴ᆸതϯ汵ᚹᱫ暅ᄸсť摎情ᑵᲡιᣠ᝶潅ᑮቹ᧙ფ泵ጢᬟ樮ፅᓩ旵ေ拹ᙡᆙ᪞᳉ᛅἱᶔᇉỡსᤙᏉៅᖖႅṪᕩῚẉ᎜ᶮ᪬ᔮ᥮*ᷞᒟ歘ᛞᬞኮᰎỞᡬ涅ᴤࢲਘሴᯕᨴ᠙េḪچ᥃ӫ渪ƕᶕᨅḠఄᦕᴩ渎ጕ᠄ᮦᘠఄᅴᥘᠸȩ杊᧨-ᓊᓪ᥈ߖዊᎰ渭ጄଠٖᕂᜅᬖᭉ᥈ݢႎᄟ挱ݶ៾播ᢘ଴্槖橘Ḯኮაᖼᴕᑂᾈ࿸᯷怳柈஄ᦆᏎἵậṭ᥏慱欅ჭᖠؕይ἖ḅᅶ᦮ᓦᴆᴥ ᒊᖈରఀݲ࿰柵ᦹᩱᨠԻ柵ፀ੿䟎敱悹ᵍ᭍፼ᶊട揙朡ႢG次ᴟ濙桗渧楱ᤂພᵥ᭷昵ᷬάᦥႏ抡ᓙῩọ᫵ხᏒၔ晍ṉ᯷溑ᯨ枻恕ḱᑕỐቕሿ掙ᴑᒱ᷅ᵕၙ၁ጙႉვὥᙙቢ៩⎁ᬑ濆኎’᎚Ṑ႙የᇶऄԥᴁጥ᪞ᜥ᮵ᄉᶞ᲍Ṻᖊእᜉფᾊጵዱሞἵᆺ္ၥᲵ᰹ṗ扥ẵᙥᡩᖵ᰺ቩၫ榍၅᫮䞻欪ᆂែث濖槊ᠱἏ曜ᨰ捰ᗊᣅኔ᳅ᥡ᫅ᐍᛉ᠍Ⴆွ᫾ኵ毉ᛄᔒᕎ᜙ᒅỲᩯ欛杵᱊ᝊᩆṭᳩᆰᒽᦝ梏䮅ኽᏸ᧭ᯞᒬ᭭ᙟ擰ᠪʹ୶ᄎᦟ捐ᒈ泭ᗢ᜝ᄴᖴ毊ፐᮾᣬᆽḩᙱᶽႥᔉᒥᢐ᡽ᤵẍᴵኩᙽᚩᮐឥჟ根፽ᑥ᪵ᐡᩥ်ᐐᶵᕥ዗櫢䱵ᄞᱵᥴ໘ഝ᮹ጡዾ槻濝ᗢ汩斍ᰳ䩝ᶮ෽ᙅᕒͣᓈᥘ২Չ浤挍ᄅ泣᫣ᖑᓅỹᕝ᱋橕ᰍᧅᥕᗉᠽᯅᴙἶᛝ᜶ᇝᓕṿ渃氘̈ೕ᥁Ặዞᚕងᒕᯁᷕ᧕ᖝᅬᤎ潙技ပ欰බሚ៭ᱱᬥᐵᐣስሣኍၽἩ᪥ᱽᲩᦥ἞ᬣᮥᇱႣᵽ᱗掩ሹឩჽảᅥᦣᓻ恫棕ፀགྷ᠟揑ᒂᐚ᧣Ꮙ滙ἨḁᒑόᤳᏟ䝭泣Ừఓ滣ሱᚏ䊳ᷣᅝᯣᴸΰ፝ᇅᢱὝᭋ橃᳾᜙ᘑ᥃᚜ᐳ኶ሖ沴ᇃᓗ椝Ꮥᒮᠤઘඅᰝጆᣙᇽᰳ䂏䆳ᅨ੏杣ᶡἳᏳᏼܳ䙞楉ᑝᰱᴳ䩓ᖳᣉ᱕ᖙễ᷹ᅕዚቃᣝᮠṃṳᳲቁᕳ‑᾵戳ẉᖠʠЭᅘஹ柸ᥘᱪԑ搭ᵪܭჃકᯕ᳁ᶅᴕῨᣳᮎᐅᲃẽ῭ᎉᶴᐘᰵ῍ᆊᶃᜩᕺᄣᚥᣱᏥᬵᎥᘞἣႤሃኵᘃᚵᗟ憵᤹ᆵᩑᠳḽὝ毓Ᾱὠ᷺᝶敓ᮍᬳᾍု䕓၆搮杆Ᏽᅧ⼠ॆᛘଦᗫ撔ẙဿ歓ᵝᵡდយ᱃ᄙዓᬶሼ῅ᅳጒᵃᾖᭃᑼ攬ᕖ押沴ᡋᓪᗒ಴ᩋᴩ樲ᭆ௕᠕ᚽዘ”ᠵᠣᵥᎽጩ᠓Ქᮃᑽ᫩Ḥᴣᶥጊ᥽ᢵᖩᔫ᭽ᬐ᪣ᐃᨡᠺ᢫᫽ᶣᡤᎥ来ᛲ៫ḙᑰ䖪᫬ᣩᛥᐫᣤứጟ椊៺ɚõ᝔ჵ晫ᱫᴳᠦឍᰦᅆ摫ᅫᶂტ౶ᵾფ撆഻᜗櫹᭫ᘍᝓᙕᮙẠჾᱳ᫫ሑᢶồ᱁ᐑឋᏫᘙᣥᬼ᱋᫱橻ᖐ湋᫱楻ዟโᇞ὆ᾣᗃ᢮ᴓ᪴ᔁᝋἓᚃᣋᶣ᳋᧬᫋ᘣịᠫᾃᓸ؉ᳱᏋ፴ᆩΉᢣᢋᲣጫኋᜫ᣽ᦵ᱑ዽᎵᵥᶋᗲ஋ᘰΎᤋὩᩩ᩺ᳩᜋ᧥ላዤḉኯЋᘳḚᬡ攻ᑥ恚ጳᩅၓᇴ榛ᡣ攠ᔒ࣢ᚳᴳ䴠ᣢṝፓ᲻ὫᗹႱᏹ‍ᦻᑙ᛫ᨑᇫᇓΆᠲṁႦ擳ᾶ殦᧧桛摼ᦝ怸ц械ᔒ٘႞ᣒᢠ́ᆫᅮῬ⼛႙ᓑ曠ሻ቉ᢠާᆨቓឩ愄রΈ෶欛ၔ摑攌ᕧ᪳樛ᨍᐗ抻ᡃᡳᆻኸᖻ᰼ሧ᝕᧫ᢶᷫᵳ៩⃫枬Ნ࢓᜸֏佘ᚓቱ掜ᦓ᱊᝻᧍柖ᷳ᎖拻ᆧᖧዖ控᫮佧ᥧᵧ᱅ᦡᮛᐁᢠ෇ᔠࣧḔɓᎀ஬᭧ᾫᆇᵓዧទᛧ᭝ᑃᓓያᐧᶻᇾᮻ቙ᗓᇲᶜᩘᾝᡟ慶ᖅ᳻᣻ᔠᯢ܆歋ᓒᰋᆏ旇ᎇᎫႇᜳᒇᎇố橳扫ფ歁悻ᡕᒻ᫧ᐛᶙᤇᇧᗅᠧጙ᳝ᷧᨽᯣ昇ᗝႦ毈஦ᐦó᷃ᬎ᭭᱖Īͦ᳹暀໢᙮ᶧ៩ᰳ䚷ᐻᘆ᮫ᨻṲୁ朳䓫挻ᯨ摗ặልᦷᾇᶷὓ᠛ᣓᠷ敕ᷧᑷᬇᬙᕃᙷṙᩈ欌株ࠥᕋᓳᛳᒞᤷᢲᰳ䩗᷷ᘁ᜷ឫᦂេᵯ䍁ᶏ汗፩▗ᱺᘶᵫᏣᦙᕗ᪻᝝᧧ჳ扳ᾒᛓᨧុᢅ᫗᤽᩵浻ṀתᎰ搯᧨ȯᛷᇇᇷᨗ䞗ᶛ᰻᯷ᱧᬯ᧔ᦀμ኷។ኯῑ᳧ᅗዅឳძፗᓫᴇოᓗᣗሽὕ᩷ካ᧝ᄬᢡᨱᐩᒚᒘ᭷᪆᭭᪮ᅋᆭᡱ᠅᪃ᦽẃᓋᰣួ៿曋ါᔞᔵች᷋ᙌ᜵ᜣᬃᤫᱧ撋჌᭛ၑᄹẋὛᒫᖋḺᎋᕑၻጺỽᜆჵ暚યᲗᢑᚗែϏኑᐆ暚ڑᗮᵉᴳ䪏ᦑᙗ፫ᅡ᮳᠗澳ᣫẻᾷᗧᱯ᭕ᚈᙯሰᡇᷓᖷ愋፳ᝯᚧᣦᵋᮕᐎᗗᐘ᫇᷀Ὃᔱᖽᷯᦃᯯḵḣᡏᤣᱏᤃᨫᯋ៷澐ᒵᕛᲤኣỴᚣᚋᆣᓛᖣᯏ拏ᛛᛏᇛᠩ᧏᭖Ῥ▏ᇸᬷᜪᝅᅨىᐆ滏䎗ᨰ櫿ឡ愴Ԅ洶氾ʀآۜ朖晜或晳䟂攈૿᳸歴།䭘懜洈࿇ဌ暛ၾᄴ懿ὣែ૿ቓᧁ曣ẏᖨᢞ懟ᵦ戸ʠӜ੄׿ᘠϿᅪ߿ᙬ擔朾ᤘᄆ滴桾滄桟᳂Ɉ檔探݄檒࿗ᡂ滜朸旄漷សᣫ汹憮文ᦂ‟ᵦ斟ጠԘ᝽⌘ᰠ唄ὴͦ漬樲༟፤洬Ԡ募Ṳ٘ఠ孩汹ᠠ埂༤˵၈濟ᓜਬğᝠᔯᕣ᷆Åលᮠ匢ᨠگ፩⍠偈感ᔟᡳ䂁揸ਁ渨᣽⢫愴潠垛ᨠܳ䍂ୠ娰濠嚙ጴ૪லԴθᔁ擜ƌܠ審⇍敜悁歜扡湠ཇ࣬旯⷟⏻⸽≠滀櫸䙇Ͷࢢ捎檰⊚؆沨朙瀇∀湨椷ᘹ戟ᑀ垛ፂߠ忠嶠干໢䎏ቀ堪චเ儋悈ೂ橀ࣣ楘ൢ༰ఉ浺_ᜬ歀圣潀并检峁洲໢䅟Ṁ摢⥀杒⡎⃚捅߀奸ŀ埏䒀宱汆技塖暀冺敿፶斀咠崀媠妰朳䀠ɦ澽৥⡲灻㟦灷ᎁၳ⾂ኋ灱䀯灸ࡹ簫چỊࡲ弅ẁᰶ粋冂ᓎ琥⡻ࡺ⢎恌Ԧ绀䌦ᾏ℡䰦㾉磁ⱏ䄣ມ⡽ᡪ䡋Ƈ㟨╊梎焋⥂綁↱㔎掌⡱劋⡶⡵⡷ৠ ᛈ⠺㝘⯈ⴰ⾐⦠ʈ⬐⦈⮙А⮠(⪺Ԉ⩚㎦㈿䮌皃㒱䠈⺜㐸ⶃ儠ݘ⽲盥㖝㓐⡌焟䫘⭈⽘⾄㄄㒐Ⰴ㠄㝒㏻ಞΐᚰⴴ㌠ʜצາ㋣咨ã丩`⡿䧠⩎㎶牠Ⰴ㜟䡗䯬㟬㈓つ⣘⠧懄⯠癤⺥ƈ⽤ⳤⳚ㘘Ⲩ◤⼱矤⥀ⳁ䤝㑩ة亮畄⭄⨎䳄⫄ⴑ͠ʗ㞤⢴⻃㔴㚒ܰ畩ͩʾ㚒˖᝜໤⸰ؒૼେ㇗㞠⬩ȸⷍӕѾ掴⹴ㅿմ㏪䆔゛䏷掔㎘䂔,¶㚞㒬↘䎴⮶䭷扔そۋɰឰρ㑕储π㎒ހ戔അ䇴ɗ恔°ֲグͮぉ㛮㖨Ǆ΁㏡㝷Q皢(瞂刔⤔㇅䊔㘙䞞Ыᒞ¯刈䈬⡆㔬⦟伬⣰仝ʬ⦬⧡㎬⾢ŀƧྐ卺公Ⱡ䗸⧮犓㏷㐻オ㚴⤴Ⱡڴ⯎㔺㑀举䶎㋓ᝒ㏾眔ॢ㌍ݣ器Ѭ甪㛬њڰ⯟䭐Ƽ⸾㏗㐌ҭ˓㗷ൂӈ$⧦ㄠ׎㓑埤呈⶛搼⦌⩡⇼⽄Ⰻ䱠ŜⳐ௚ူⷹ૜⠴㔴㍅ФᏢ㠘⥷╴⫈Ҩ⹀ⲫ䥠ϫ㌢䩠Ⳙឌ⯄ሓ㞀0ޤ⨢⦴Ⰴ傜⢗抜⦜㆜Ⰰʜⳋ㑄⽉̜⥡ğ䴢⾌ⴢⳐ௨䞤⺏ք狌㓰ͩŚむ然犜㕼⪑ڙ¸ߺƢⲒؑ5㙄ǂ౾挏㓞Ղ⪙ȧ哟劷囟哙儏噧域凬⸕͸⿴᝷懷暌ɪ°ޠƙٟ͞㔍ྋ侊ヾğ仢〜⠤ਓ㄄৩痄⪹ɲ⣄Ǣ⨴㟢⡣㓴⿺΀ⶺ੓䲑ª㍲⿋ϝ乒⻇惻䢜瞤⣒⻟㌫ి䫲⯗㉔ⳈŦ㟹մ⳼⻯ے⾳䉔⻷❬Ⲽ䝔Ⳡ䓔⢝ۋǔ⩜ʞ㔅ኇ䒔⫬օņ°֔⣗䄔⸃٬⸔⫿ာ⪇䏬ⱾL⣠ϐɌⵞ°Ռⶬⶨެ⫌⩬⥭双⿕ៜ╔⡊Ӭ⹪⨂⨔ͪ⤬⬬⢬⥌⨖㚬⿪ⱊⱬⰉ爮啊⯮㒫䠴ђ⩡ℒ⾌⤒Ⳉ⡒㋿䢲࠺ト⦢㌅猦疐ⷩܐ⤪҆༜Կ䴠º⼙晈ㆂ⽰⨇周ⷂ器⯋ը⼔ݨ⧓㑐⭋ِⰴ䝠柦Ϛ㍟䣞䗂㏲炪㉘⯝䥺⻇悺⤺⨌⢹伺ⶪ㏠皺⿈ⶺ⦅㈐⡺⩰⢚ⴸ⼏ᒷ咍刁ᇺⱗϺ⻝è⡝˨⹴痨⭚⺓犼ⳚⱣ䠍êقךⵜ⹃䪚⪂㈓㕘⺚⪴仿亩旦⭒㊺⠡熺⣞ڰⰚ⪨⸸⣪Ц⭠㘦⠸剨ⴅ䗰⿟߰ⱚ⳨⹚⻨⭪畚⥄᝚ⱦ⭼٦⹈ʂ㉠⪤⯝䩆⻇旦⯦⼹䣗䳘⾚⠴㔚⧘⠼Æ⤴౺⯴⹺⧆Ȿ数⬍僺⶗刊᛺⪆⥨⦆⭨⪦⬲䅚⥤㈆⡦⧒㠆⫚Ⲫ㘶⣲㔶ⱓ䲶⻦ⴑ P略᱈畡㭉⥋梣㭈筊筋㸐ᆒ㥓࿑ᷕဣ楈⒪媔ㄥ筌筈捈凲䝊筋䔇吣ᠣᠦ勑Ⲣၮ䔄❎❊悡㿪…檣嗐杋炗㙏杈❋ቕ睵❍癈ൕቒሥ祖‣⍍㏄坏㧐剌․坎ᝎ␠涮焢䀠乍ᝎ₡䭈Ѕቕ㝉㤧㝌睋埖杉坋杍␧睍⸤཈ᝋᑋ睋㝈㤠义㝎ᚐ怤睉䑓ᝍ㵍睏ཊ⽊ཎ坎%坎ԃ睊潎佋廨Ὅ⚖⽎吃睍䁡⽍ㅓ⽉睊䲠彌≦潉ཌྷ潋ཎ␤彊Ὄ᧯彋楠⽉秐彋穓㢗佉❎睈ፈ坏ཎ䤯涨Ê杌敌㨦㽈㖕罎ᩐْཊߔ㝋䃏È睏὏ٔË❈坈惌䃍悦㊐焣杉惌Ҕᝈ惋䔄䨦搦㘤㒠怤ࢦࢢ睊惈Ї჌僎ࠡ僊坊㽋潌縄ハ殦ナࢧ㽏䗬烊僉ニ჊ᠢ㒥㺇಩ニ像ᝈノ࣏䀥࣌䀧ἧ࣎ཊ䃈樧ニ咤䨦䣋䀥䣉⅐⣊⃋ṋ⣉࣌㟓䣋䀤ࣉ秓棏䀧࣍⽊Ëൊ䣊㒠⣉潉⣊媥ᣊᣉ烈㝍棏⣎ᣌ碢䙌惌䣊䲤磍惌㨣套猵磎჋ᑌ磋䔄␢磏⽉磍ナ⣉㑌Ӎ烌㝏Ӌ䔇效䓍彋梦Ⓥ磋䵋嗗ⓎӋ廮ⓊⓉⓎÈЇ䐦䓋惎䡏猶ᓉ㣎ᇮᓋ䔁䔤䩎彌壈₪䲥哉ᓌ㨥杈㖖㓌哈凶㓎൐瓈壏僊䲡䠠瓌⣋惋㓏猴್ㄧ䓋ṏ೎䪢㪓†ᓊ壈樫䳈擉̤䨠倦Ტ吧態倢吤栣㹋⒤〣⒥̡纪ⳉ擌᧫澖吃䐥墕䐦䨧墐䣌䓋梠峌␢峉峎ೌ縁ᝉ\"ᠢሢ㐢ሥ爢ሣ筓ᨠ哉&搢ሣ਒ሤ搢ሠ\"䤲ȸ㤲ʇᒠ8Ĳ`㦺¸ĲʲĲ ɉणڠ䀣ṷ䉵䴡模ठ!咩A䲩Ȉ池¸池 Ôɑⴈཊ佋ፋ䒒瓋坊愼㋽ᡜ絋幊穁ᇽᡜ⽊畁桉ᧃ㍠橀䒡Ό伍教ᗁ箠䒠湲‡瑣䱼屑ዀ⇜䒡䱫䷡৬ࡀ甌嗪⻭惜ূ暠ढⵁ囲௢ஜ弬矒峋࿒㉀ቀቡᒠᔼ採汽泊睊牲⮡曋突ᧃ嗪㉁惋ហ䒡焠瀡ᧂ㙁ˡ⤡な暠㙁紭惊⟂暡ǋแ⤠㆓壊乬䒠☠൱㤡䎃彋↠㓋䅙⛊咠ᛋᧂ㩋䒓䧋盋ᛊ㛼益੃獋ോܓ㧊㞢今†⻋湠疠滊ị㘠ᗊ绋倡Ţ†㻋䓁แ绊჊㯡Ό⇋紬懋慁⦌ᇊ㽳审⛠凊洬ϊ暡㇋呁櫡燊⹬ϊ㫊䧊䗊Ც❋熓᧊秋抳廫敀犲㒔䅀ᦍṝн礍倌㺒礭箒ᇪ⨌ೊ昃唙㒂ȣ炪柊ᩫ竡
... [47090 more characters cut, run the example to see the whole response]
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
{"type":"response-file-analysis","format":"json","id":"1","results":{"parse":{"files":[{"parsed":"[1,1,1,6,7,0,\"expr\",false,\"x <- 1\"],[1,1,1,1,1,3,\"SYMBOL\",true,\"x\"],[1,1,1,1,3,7,\"expr\",false,\"x\"],[1,3,1,4,2,7,\"LEFT_ASSIGN\",true,\"<-\"],[1,6,1,6,4,5,\"NUM_CONST\",true,\"1\"],[1,6,1,6,5,7,\"expr\",false,\"1\"],[2,1,2,5,16,0,\"expr\",false,\"x + 1\"],[2,1,2,1,10,12,\"SYMBOL\",true,\"x\"],[2,1,2,1,12,16,\"expr\",false,\"x\"],[2,3,2,3,11,16,\"'+'\",true,\"+\"],[2,5,2,5,13,14,\"NUM_CONST\",true,\"1\"],[2,5,2,5,14,16,\"expr\",false,\"1\"]","filePath":"/tmp/tmp-5551-kSas8Isw7J5m-.R"}],".meta":{}},"normalize":{"ast":{"type":"RProject","files":[{"root":{"type":"RExpressionList","children":[{"type":"RBinaryOp","location":[1,3,1,4],"lhs":{"type":"RSymbol","location":[1,1,1,1],"content":"x","lexeme":"x","info":{"fullRange":[1,1,1,1],"adToks":[],"id":0,"parent":2,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-5551-kSas8Isw7J5m-.R"}},"rhs":{"location":[1,6,1,6],"lexeme":"1","info":{"fullRange":[1,6,1,6],"adToks":[],"id":1,"parent":2,"role":"bin-r","index":1,"nest":0,"file":"/tmp/tmp-5551-kSas8Isw7J5m-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,1,1,6],"adToks":[],"id":2,"parent":6,"nest":0,"file":"/tmp/tmp-5551-kSas8Isw7J5m-.R","index":0,"role":"el-c"}},{"type":"RBinaryOp","location":[2,3,2,3],"lhs":{"type":"RSymbol","location":[2,1,2,1],"content":"x","lexeme":"x","info":{"fullRange":[2,1,2,1],"adToks":[],"id":3,"parent":5,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-5551-kSas8Isw7J5m-.R"}},"rhs":{"location":[2,5,2,5],"lexeme":"1","info":{"fullRange":[2,5,2,5],"adToks":[],"id":4,"parent":5,"role":"bin-r","index":1,"nest":0,"file":"/tmp/tmp-5551-kSas8Isw7J5m-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"operator":"+","lexeme":"+","info":{"fullRange":[2,1,2,5],"adToks":[],"id":5,"parent":6,"nest":0,"file":"/tmp/tmp-5551-kSas8Isw7J5m-.R","index":1,"role":"el-c"}}],"info":{"adToks":[],"id":6,"nest":0,"file":"/tmp/tmp-5551-kSas8Isw7J5m-.R","role":"root","index":0}},"filePath":"/tmp/tmp-5551-kSas8Isw7J5m-.R"}],"info":{"id":7}},".meta":{}},"dataflow":{"unknownReferences":[],"in":[{"nodeId":2,"name":"<-","type":2},{"nodeId":5,"name":"+","type":2}],"out":[{"nodeId":0,"name":"x","type":4,"definedAt":2,"value":[1]}],"environment":{"level":0,"current":{"id":1557,"parent":"<BuiltInEnvironment>","memory":[["x",[{"nodeId":0,"name":"x","type":4,"definedAt":2,"value":[1]}]],["#sink:output",[{"nodeId":5,"name":"#sink:output","type":4,"definedAt":5,"cds":[]}]]],"globalEnv":true}},"graph":{"rootVertices":[1,0,2,3,4,5],"vertexInformation":[[1,{"tag":"value","id":1}],[0,{"tag":"vdef","id":0,"source":[1]}],[2,{"tag":"fcall","id":2,"name":"<-","onlyBuiltin":true,"args":[{"nodeId":0,"type":32},{"nodeId":1,"type":32}],"origin":["builtin:assign"]}],[3,{"tag":"use","id":3}],[4,{"tag":"value","id":4}],[5,{"tag":"fcall","id":5,"name":"+","onlyBuiltin":true,"args":[{"nodeId":3,"type":32},{"nodeId":4,"type":32}],"origin":["builtin:d"]}]],"edgeInformation":[[2,[[1,{"types":65}],[0,{"types":72}],["built-in:<-",{"types":5}],[3,{"types":4096}]]],[1,[[0,{"types":4096}]]],[0,[[2,{"types":4098}],[1,{"types":2}]]],[5,[[3,{"types":65}],[4,{"types":65}],["built-in:+",{"types":5}]]],[3,[[0,{"types":1}],[4,{"types":4096}]]],[4,[[5,{"types":4096}]]]],"_unknownSideEffects":[],"_ambientAccess":[[5,{"reads":["#options","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}]]},"entryPoint":2,"cfgEntry":1,"exitPoints":[{"type":0,"nodeId":5}],"hooks":[],".meta":{}}}}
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
{"type":"response-slice","id":"2","results":{"slice":{"timesHitThreshold":0,"result":[3,0,2,1],"slicedFor":[3,3],"freeNames":[],".meta":{}},"reconstruct":{"code":"x <- 1\nx","files":[{"path":"/tmp/tmp-5551-kSas8Isw7J5m-.R","code":"x <- 1\nx"}],"linesWithAutoSelected":0,".meta":{}}}}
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
{"type":"response-file-analysis","format":"json","id":"1","results":{"parse":{"files":[{"parsed":"[1,1,1,15,10,0,\"expr\",false,\"library(ggplot)\"],[1,1,1,7,1,3,\"SYMBOL_FUNCTION_CALL\",true,\"library\"],[1,1,1,7,3,10,\"expr\",false,\"library\"],[1,8,1,8,2,10,\"'('\",true,\"(\"],[1,9,1,14,4,6,\"SYMBOL\",true,\"ggplot\"],[1,9,1,14,6,10,\"expr\",false,\"ggplot\"],[1,15,1,15,5,10,\"')'\",true,\")\"],[2,1,2,14,23,0,\"expr\",false,\"library(dplyr)\"],[2,1,2,7,14,16,\"SYMBOL_FUNCTION_CALL\",true,\"library\"],[2,1,2,7,16,23,\"expr\",false,\"library\"],[2,8,2,8,15,23,\"'('\",true,\"(\"],[2,9,2,13,17,19,\"SYMBOL\",true,\"dplyr\"],[2,9,2,13,19,23,\"expr\",false,\"dplyr\"],[2,14,2,14,18,23,\"')'\",true,\")\"],[3,1,3,14,36,0,\"expr\",false,\"library(readr)\"],[3,1,3,7,27,29,\"SYMBOL_FUNCTION_CALL\",true,\"library\"],[3,1,3,7,29,36,\"expr\",false,\"library\"],[3,8,3,8,28,36,\"'('\",true,\"(\"],[3,9,3,13,30,32,\"SYMBOL\",true,\"readr\"],[3,9,3,13,32,36,\"expr\",false,\"readr\"],[3,14,3,14,31,36,\"')'\",true,\")\"],[5,1,5,25,42,-59,\"COMMENT\",true,\"# read data with read_csv\"],[6,1,6,28,59,0,\"expr\",false,\"data <- read_csv('data.csv')\"],[6,1,6,4,45,47,\"SYMBOL\",true,\"data\"],[6,1,6,4,47,59,\"expr\",false,\"data\"],[6,6,6,7,46,59,\"LEFT_ASSIGN\",true,\"<-\"],[6,9,6,28,57,59,\"expr\",false,\"read_csv('data.csv')\"],[6,9,6,16,48,50,\"SYMBOL_FUNCTION_CALL\",true,\"read_csv\"],[6,9,6,16,50,57,\"expr\",false,\"read_csv\"],[6,17,6,17,49,57,\"'('\",true,\"(\"],[6,18,6,27,51,53,\"STR_CONST\",true,\"'data.csv'\"],[6,18,6,27,53,57,\"expr\",false,\"'data.csv'\"],[6,28,6,28,52,57,\"')'\",true,\")\"],[7,1,7,30,76,0,\"expr\",false,\"data2 <- read_csv('data2.csv')\"],[7,1,7,5,62,64,\"SYMBOL\",true,\"data2\"],[7,1,7,5,64,76,\"expr\",false,\"data2\"],[7,7,7,8,63,76,\"LEFT_ASSIGN\",true,\"<-\"],[7,10,7,30,74,76,\"expr\",false,\"read_csv('data2.csv')\"],[7,10,7,17,65,67,\"SYMBOL_FUNCTION_CALL\",true,\"read_csv\"],[7,10,7,17,67,74,\"expr\",false,\"read_csv\"],[7,18,7,18,66,74,\"'('\",true,\"(\"],[7,19,7,29,68,70,\"STR_CONST\",true,\"'data2.csv'\"],[7,19,7,29,70,74,\"expr\",false,\"'data2.csv'\"],[7,30,7,30,69,74,\"')'\",true,\")\"],[9,1,9,17,98,0,\"expr\",false,\"m <- mean(data$x)\"],[9,1,9,1,81,83,\"SYMBOL\",true,\"m\"],[9,1,9,1,83,98,\"expr\",false,\"m\"],[9,3,9,4,82,98,\"LEFT_ASSIGN\",true,\"<-\"],[9,6,9,17,96,98,\"expr\",false,\"mean(data$x)\"],[9,6,9,9,84,86,\"SYMBOL_FUNCTION_CALL\",true,\"mean\"],[9,6,9,9,86,96,\"expr\",false,\"mean\"],[9,10,9,10,85,96,\"'('\",true,\"(\"],[9,11,9,16,91,96,\"expr\",false,\"data$x\"],[9,11,9,14,87,89,\"SYMBOL\",true,\"data\"],[9,11,9,14,89,91,\"expr\",false,\"data\"],[9,15,9,15,88,91,\"'$'\",true,\"$\"],[9,16,9,16,90,91,\"SYMBOL\",true,\"x\"],[9,17,9,17,92,96,\"')'\",true,\")\"],[10,1,10,8,110,0,\"expr\",false,\"print(m)\"],[10,1,10,5,101,103,\"SYMBOL_FUNCTION_CALL\",true,\"print\"],[10,1,10,5,103,110,\"expr\",false,\"print\"],[10,6,10,6,102,110,\"'('\",true,\"(\"],[10,7,10,7,104,106,\"SYMBOL\",true,\"m\"],[10,7,10,7,106,110,\"expr\",false,\"m\"],[10,8,10,8,105,110,\"')'\",true,\")\"],[12,1,14,20,158,0,\"expr\",false,\"data %>%\\n\\tggplot(aes(x = x, y = y)) +\\n\\tgeom_point()\"],[12,1,13,33,149,158,\"expr\",false,\"data %>%\\n\\tggplot(aes(x = x, y = y))\"],[12,1,12,4,116,118,\"SYMBOL\",true,\"data\"],[12,1,12,4,118,149,\"expr\",false,\"data\"],[12,6,12,8,117,149,\"SPECIAL\",true,\"%>%\"],[13,9,13,33,147,149,\"expr\",false,\"ggplot(aes(x = x, y = y))\"],[13,9,13,14,120,122,\"SYMBOL_FUNCTION_CALL\",true,\"ggplot\"],[13,9,13,14,122,147,\"expr\",false,\"ggplot\"],[13,15,13,15,121,147,\"'('\",true,\"(\"],[13,16,13,32,142,147,\"expr\",false,\"aes(x = x, y = y)\"],[13,16,13,18,123,125,\"SYMBOL_FUNCTION_CALL\",true,\"aes\"],[13,16,13,18,125,142,\"expr\",false,\"aes\"],[13,19,13,19,124,142,\"'('\",true,\"(\"],[13,20,13,20,126,142,\"SYMBOL_SUB\",true,\"x\"],[13,22,13,22,127,142,\"EQ_SUB\",true,\"=\"],[13,24,13,24,128,130,\"SYMBOL\",true,\"x\"],[13,24,13,24,130,142,\"expr\",false,\"x\"],[13,25,13,25,129,142,\"','\",true,\",\"],[13,27,13,27,134,142,\"SYMBOL_SUB\",true,\"y\"],[13,29,13,29,135,142,\"EQ_SUB\",true,\"=\"],[13,31,13,31,136,138,\"SYMBOL\",true,\"y\"],[13,31,13,31,138,142,\"expr\",false,\"y\"],[13,32,13,32,137,142,\"')'\",true,\")\"],[13,33,13,33,143,147,\"')'\",true,\")\"],[13,35,13,35,148,158,\"'+'\",true,\"+\"],[14,9,14,20,156,158,\"expr\",false,\"geom_point()\"],[14,9,14,18,151,153,\"SYMBOL_FUNCTION_CALL\",true,\"geom_point\"],[14,9,14,18,153,156,\"expr\",false,\"geom_point\"],[14,19,14,19,152,156,\"'('\",true,\"(\"],[14,20,14,20,154,156,\"')'\",true,\")\"],[16,1,16,22,184,0,\"expr\",false,\"plot(data2$x, data2$y)\"],[16,1,16,4,163,165,\"SYMBOL_FUNCTION_CALL\",true,\"plot\"],[16,1,16,4,165,184,\"expr\",false,\"plot\"],[16,5,16,5,164,184,\"'('\",true,\"(\"],[16,6,16,12,170,184,\"expr\",false,\"data2$x\"],[16,6,16,10,166,168,\"SYMBOL\",true,\"data2\"],[16,6,16,10,168,170,\"expr\",false,\"data2\"],[16,11,16,11,167,170,\"'$'\",true,\"$\"],[16,12,16,12,169,170,\"SYMBOL\",true,\"x\"],[16,13,16,13,171,184,\"','\",true,\",\"],[16,15,16,21,179,184,\"expr\",false,\"data2$y\"],[16,15,16,19,175,177,\"SYMBOL\",true,\"data2\"],[16,15,16,19,177,179,\"expr\",false,\"data2\"],[16,20,16,20,176,179,\"'$'\",true,\"$\"],[16,21,16,21,178,179,\"SYMBOL\",true,\"y\"],[16,22,16,22,180,184,\"')'\",true,\")\"],[17,1,17,24,209,0,\"expr\",false,\"points(data2$x, data2$y)\"],[17,1,17,6,188,190,\"SYMBOL_FUNCTION_CALL\",true,\"points\"],[17,1,17,6,190,209,\"expr\",false,\"points\"],[17,7,17,7,189,209,\"'('\",true,\"(\"],[17,8,17,14,195,209,\"expr\",false,\"data2$x\"],[17,8,17,12,191,193,\"SYMBOL\",true,\"data2\"],[17,8,17,12,193,195,\"expr\",false,\"data2\"],[17,13,17,13,192,195,\"'$'\",true,\"$\"],[17,14,17,14,194,195,\"SYMBOL\",true,\"x\"],[17,15,17,15,196,209,\"','\",true,\",\"],[17,17,17,23,204,209,\"expr\",false,\"data2$y\"],[17,17,17,21,200,202,\"SYMBOL\",true,\"data2\"],[17,17,17,21,202,204,\"expr\",false,\"data2\"],[17,22,17,22,201,204,\"'$'\",true,\"$\"],[17,23,17,23,203,204,\"SYMBOL\",true,\"y\"],[17,24,17,24,205,209,\"')'\",true,\")\"],[19,1,19,20,235,0,\"expr\",false,\"print(mean(data2$k))\"],[19,1,19,5,215,217,\"SYMBOL_FUNCTION_CALL\",true,\"print\"],[19,1,19,5,217,235,\"expr\",false,\"print\"],[19,6,19,6,216,235,\"'('\",true,\"(\"],[19,7,19,19,230,235,\"expr\",false,\"mean(data2$k)\"],[19,7,19,10,218,220,\"SYMBOL_FUNCTION_CALL\",true,\"mean\"],[19,7,19,10,220,230,\"expr\",false,\"mean\"],[19,11,19,11,219,230,\"'('\",true,\"(\"],[19,12,19,18,225,230,\"expr\",false,\"data2$k\"],[19,12,19,16,221,223,\"SYMBOL\",true,\"data2\"],[19,12,19,16,223,225,\"expr\",false,\"data2\"],[19,17,19,17,222,225,\"'$'\",true,\"$\"],[19,18,19,18,224,225,\"SYMBOL\",true,\"k\"],[19,19,19,19,226,230,\"')'\",true,\")\"],[19,20,19,20,231,235,\"')'\",true,\")\"]","filePath":"/tmp/tmp-5551-hllQno8ptN64-.R"}],".meta":{}},"normalize":{"ast":{"type":"RProject","files":[{"root":{"type":"RExpressionList","children":[{"type":"RFunctionCall","named":true,"location":[1,1,1,7],"lexeme":"library","functionName":{"type":"RSymbol","location":[1,1,1,7],"content":"library","lexeme":"library","info":{"fullRange":[1,1,1,15],"adToks":[],"id":0,"parent":3,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-5551-hllQno8ptN64-.R"}},"arguments":[{"type":"RArgument","location":[1,9,1,14],"lexeme":"ggplot","value":{"type":"RSymbol","location":[1,9,1,14],"content":"ggplot","lexeme":"ggplot","info":{"fullRange":[1,9,1,14],"adToks":[],"id":1,"parent":2,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-5551-hllQno8ptN64-.R"}},"info":{"fullRange":[1,9,1,14],"adToks":[],"id":2,"parent":3,"nest":0,"file":"/tmp/tmp-5551-hllQno8ptN64-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[1,1,1,15],"adToks":[],"id":3,"parent":90,"nest":0,"file":"/tmp/tmp-5551-hllQno8ptN64-.R","index":0,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[2,1,2,7],"lexeme":"library","functionName":{"type":"RSymbol","location":[2,1,2,7],"content":"library","lexeme":"library","info":{"fullRange":[2,1,2,14],"adToks":[],"id":4,"parent":7,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-5551-hllQno8ptN64-.R"}},"arguments":[{"type":"RArgument","location":[2,9,2,13],"lexeme":"dplyr","value":{"type":"RSymbol","location":[2,9,2,13],"content":"dplyr","lexeme":"dplyr","info":{"fullRange":[2,9,2,13],"adToks":[],"id":5,"parent":6,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-5551-hllQno8ptN64-.R"}},"info":{"fullRange":[2,9,2,13],"adToks":[],"id":6,"parent":7,"nest":0,"file":"/tmp/tmp-5551-hllQno8ptN64-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[2,1,2,14],"adToks":[],"id":7,"parent":90,"nest":0,"file":"/tmp/tmp-5551-hllQno8ptN64-.R","index":1,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[3,1,3,7],"lexeme":"library","functionName":{"type":"RSymbol","location":[3,1,3,7],"content":"library","lexeme":"library","info":{"fullRange":[3,1,3,14],"adToks":[],"id":8,"parent":11,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-5551-hllQno8ptN64-.R"}},"arguments":[{"type":"RArgument","location":[3,9,3,13],"lexeme":"readr","value":{"type":"RSymbol","location":[3,9,3,13],"content":"readr","lexeme":"readr","info":{"fullRange":[3,9,3,13],"adToks":[],"id":9,"parent":10,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-5551-hllQno8ptN64-.R"}},"info":{"fullRange":[3,9,3,13],"adToks":[],"id":10,"parent":11,"nest":0,"file":"/tmp/tmp-5551-hllQno8ptN64-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[3,1,3,14],"adToks":[],"id":11,"parent":90,"nest":0,"file":"/tmp/tmp-5551-hllQno8ptN64-.R","index":2,"role":"el-c"}},{"type":"RBinaryOp","location":[6,6,6,7],"lhs":{"type":"RSymbol","location":[6,1,6,4],"content":"data","lexeme":"data","info":{"fullRange":[6,1,6,4],"adToks":[],"id":12,"parent":17,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-5551-hllQno8ptN64-.R"}},"rhs":{"type":"RFunctionCall","named":true,"location":[6,9,6,16],"lexeme":"read_csv","functionName":{"type":"RSymbol","location":[6,9,6,16],"content":"read_csv","lexeme":"read_csv","info":{"fullRange":[6,9,6,28],"adToks":[],"id":13,"parent":16,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-5551-hllQno8ptN64-.R"}},"arguments":[{"type":"RArgument","location":[6,18,6,27],"lexeme":"'data.csv'","value":{"type":"RString","location":[6,18,6,27],"content":{"str":"data.csv","quotes":"'"},"lexeme":"'data.csv'","info":{"fullRange":[6,18,6,27],"adToks":[],"id":14,"parent":15,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-5551-hllQno8ptN64-.R"}},"info":{"fullRange":[6,18,6,27],"adToks":[],"id":15,"parent":16,"nest":0,"file":"/tmp/tmp-5551-hllQno8ptN64-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[6,9,6,28],"adToks":[],"id":16,"parent":17,"nest":0,"file":"/tmp/tmp-5551-hllQno8ptN64-.R","index":1,"role":"bin-r"}},"operator":"<-","lexeme":"<-","info":{"fullRange":[6,1,6,28],"adToks":[{"type":"RComment","location":[5,1,5,25],"lexeme":"# read data with read_csv","info":{"fullRange":[6,1,6,28],"adToks":[]}}],"id":17,"parent":90,"nest":0,"file":"/tmp/tmp-5551-hllQno8ptN64-.R","index":3,"role":"el-c"}},{"type":"RBinaryOp","location":[7,7,7,8],"lhs":{"type":"RSymbol","location":[7,1,7,5],"content":"data2","lexeme":"data2","info":{"fullRange":[7,1,7,5],"adToks":[],"id":18,"parent":23,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-5551-hllQno8ptN64-.R"}},"rhs":{"type":"RFunctionCall","named":true,"location":[7,10,7,17],"lexeme":"read_csv","functionName":{"type":"RSymbol","location":[7,10,7,17],"content":"read_csv","lexeme":"read_csv","info":{"fullRange":[7,10,7,30],"adToks":[],"id":19,"parent":22,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-5551-hllQno8ptN64-.R"}},"arguments":[{"type":"RArgument","location":[7,19,7,29],"lexeme":"'data2.csv'","value":{"type":"RString","location":[7,19,7,29],"content":{"str":"data2.csv","quotes":"'"},"lexeme":"'data2.csv'","info":{"fullRange":[7,19,7,29],"adToks":[],"id":20,"parent":21,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-5551-hllQno8ptN64-.R"}},"info":{"fullRange":[7,19,7,29],"adToks":[],"id":21,"parent":22,"nest":0,"file":"/tmp/tmp-5551-hllQno8ptN64-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[7,10,7,30],"adToks":[],"id":22,"parent":23,"nest":0,"file":"/tmp/tmp-5551-hllQno8ptN64-.R","index":1,"role":"bin-r"}},"operator":"<-","lexeme":"<-","info":{"fullRange":[7,1,7,30],"adToks":[],"id":23,"parent":90,"nest":0,"file":"/tmp/tmp-5551-hllQno8ptN64-.R","index":4,"role":"el-c"}},{"type":"RBinaryOp","location":[9,3,9,4],"lhs":{"type":"RSymbol","location":[9,1,9,1],"content":"m","lexeme":"m","info":{"fullRange":[9,1,9,1],"adToks":[],"id":24,"parent":32,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-5551-hllQno8ptN64-.R"}},"rhs":{"type":"RFunctionCall","named":true,"location":[9,6,9,9],"lexeme":"mean","functionName":{"type":"RSymbol","location":[9,6,9,9],"content":"mean","lexeme":"mean","info":{"fullRange":[9,6,9,17],"adToks":[],"id":25,"parent":31,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-5551-hllQno8ptN64-.R"}},"arguments":[{"type":"RArgument","location":[9,11,9,16],"lexeme":"data$x","value":{"type":"RAccess","location":[9,15,9,15],"lexeme":"$","accessed":{"type":"RSymbol","location":[9,11,9,14],"content":"data","lexeme":"data","info":{"fullRange":[9,11,9,14],"adToks":[],"id":26,"parent":29,"role":"acc","index":0,"nest":0,"file":"/tmp/tmp-5551-hllQno8ptN64-.R"}},"operator":"$","access":[{"type":"RArgument","location":[9,16,9,16],"lexeme":"x","value":{"type":"RSymbol","location":[9,16,9,16],"content":"x","lexeme":"x","info":{"fullRange":[9,16,9,16],"adToks":[],"id":27,"parent":28,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-5551-hllQno8ptN64-.R"}},"info":{"fullRange":[9,16,9,16],"adToks":[],"id":28,"parent":29,"nest":0,"file":"/tmp/tmp-5551-hllQno8ptN64-.R","index":1,"role":"idx-acc"}}],"info":{"fullRange":[9,11,9,16],"adToks":[],"id":29,"parent":30,"nest":0,"file":"/tmp/tmp-5551-hllQno8ptN64-.R","index":0,"role":"arg-v"}},"info":{"fullRange":[9,11,9,16],"adToks":[],"id":30,"parent":31,"nest":0,"file":"/tmp/tmp-5551-hllQno8ptN64-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[9,6,9,17],"adToks":[],"id":31,"parent":32,"nest":0,"file":"/tmp/tmp-5551-hllQno8ptN64-.R","index":1,"role":"bin-r"}},"operator":"<-","lexeme":"<-","info":{"fullRange":[9,1,9,17],"adToks":[],"id":32,"parent":90,"nest":0,"file":"/tmp/tmp-5551-hllQno8ptN64-.R","index":5,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[10,1,10,5],"lexeme":"print","functionName":{"type":"RSymbol","location":[10,1,10,5],"content":"print","lexeme":"print","info":{"fullRange":[10,1,10,8],"adToks":[],"id":33,"parent":36,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-5551-hllQno8ptN64-.R"}},"arguments":[{"type":"RArgument","location":[10,7,10,7],"lexeme":"m","value":{"type":"RSymbol","location":[10,7,10,7],"content":"m","lexeme":"m","info":{"fullRange":[10,7,10,7],"adToks":[],"id":34,"parent":35,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-5551-hllQno8ptN64-.R"}},"info":{"fullRange":[10,7,10,7],"adToks":[],"id":35,"parent":36,"nest":0,"file":"/tmp/tmp-5551-hllQno8ptN64-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[10,1,10,8],"adToks":[],"id":36,"parent":90,"nest":0,"file":"/tmp/tmp-5551-hllQno8ptN64-.R","index":6,"role":"el-c"}},{"type":"RBinaryOp","location":[13,35,13,35],"lhs":{"type":"RFunctionCall","named":true,"infixSpecial":true,"lexeme":"data %>%\n\tggplot(aes(x = x, y = y))","location":[12,6,12,8],"functionName":{"type":"RSymbol","location":[12,6,12,8],"lexeme":"%>%","content":"%>%","info":{"id":37,"parent":52,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-5551-hllQno8ptN64-.R"}},"arguments":[{"type":"RArgument","location":[12,1,12,4],"value":{"type":"RSymbol","location":[12,1,12,4],"content":"data","lexeme":"data","info":{"fullRange":[12,1,12,4],"adToks":[],"id":38,"parent":39,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-5551-hllQno8ptN64-.R"}},"lexeme":"data","info":{"id":39,"parent":52,"nest":0,"file":"/tmp/tmp-5551-hllQno8ptN64-.R","index":1,"role":"call-arg"}},{"type":"RArgument","location":[13,9,13,14],"value":{"type":"RFunctionCall","named":true,"location":[13,9,13,14],"lexeme":"ggplot","functionName":{"type":"RSymbol","location":[13,9,13,14],"content":"ggplot","lexeme":"ggplot","info":{"fullRange":[13,9,13,33],"adToks":[],"id":40,"parent":50,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-5551-hllQno8ptN64-.R"}},"arguments":[{"type":"RArgument","location":[13,16,13,32],"lexeme":"aes(x = x, y = y)","value":{"type":"RFunctionCall","named":true,"location":[13,16,13,18],"lexeme":"aes","functionName":{"type":"RSymbol","location":[13,16,13,18],"content":"aes","lexeme":"aes","info":{"fullRange":[13,16,13,32],"adToks":[],"id":41,"parent":48,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-5551-hllQno8ptN64-.R"}},"arguments":[{"type":"RArgument","location":[13,20,13,20],"lexeme":"x","name":{"type":"RSymbol","location":[13,20,13,20],"content":"x","lexeme":"x","info":{"fullRange":[13,20,13,20],"adToks":[],"id":42,"parent":44,"role":"arg-n","index":0,"nest":0,"file":"/tmp/tmp-5551-hllQno8ptN64-.R"}},"value":{"type":"RSymbol","location":[13,24,13,24],"content":"x","lexeme":"x","info":{"fullRange":[13,24,13,24],"adToks":[],"id":43,"parent":44,"role":"arg-v","index":1,"nest":0,"file":"/tmp/tmp-5551-hllQno8ptN64-.R"}},"info":{"fullRange":[13,20,13,20],"adToks":[],"id":44,"parent":48,"nest":0,"file":"/tmp/tmp-5551-hllQno8ptN64-.R","index":1,"role":"call-arg"}},{"type":"RArgument","location":[13,27,13,27],"lexeme":"y","name":{"type":"RSymbol","location":[13,27,13,27],"content":"y","lexeme":"y","info":{"fullRange":[13,27,13,27],"adToks":[],"id":45,"parent":47,"role":"arg-n","index":0,"nest":0,"file":"/tmp/tmp-5551-hllQno8ptN64-.R"}},"value":{"type":"RSymbol","location":[13,31,13,31],"content":"y","lexeme":"y","info":{"fullRange":[13,31,13,31],"adToks":[],"id":46,"parent":47,"role":"arg-v","index":1,"nest":0,"file":"/tmp/tmp-5551-hllQno8ptN64-.R"}},"info":{"fullRange":[13,27,13,27],"adToks":[],"id":47,"parent":48,"nest":0,"file":"/tmp/tmp-5551-hllQno8ptN64-.R","index":2,"role":"call-arg"}}],"info":{"fullRange":[13,16,13,32],"adToks":[],"id":48,"parent":49,"nest":0,"file":"/tmp/tmp-5551-hllQno8ptN64-.R","index":0,"role":"arg-v"}},"info":{"fullRange":[13,16,13,32],"adToks":[],"id":49,"parent":50,"nest":0,"file":"/tmp/tmp-5551-hllQno8ptN64-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[13,9,13,33],"adToks":[],"id":50,"parent":51,"nest":0,"file":"/tmp/tmp-5551-hllQno8ptN64-.R","index":0,"role":"arg-v"}},"lexeme":"ggplot","info":{"id":51,"parent":52,"nest":0,"file":"/tmp/tmp-5551-hllQno8ptN64-.R","index":2,"role":"call-arg"}}],"info":{"adToks":[],"id":52,"parent":55,"nest":0,"file":"/tmp/tmp-5551-hllQno8ptN64-.R","role":"bin-l"}},"rhs":{"type":"RFunctionCall","named":true,"location":[14,9,14,18],"lexeme":"geom_point","functionName":{"type":"RSymbol","location":[14,9,14,18],"content":"geom_point","lexeme":"geom_point","info":{"fullRange":[14,9,14,20],"adToks":[],"id":53,"parent":54,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-5551-hllQno8ptN64-.R"}},"arguments":[],"info":{"fullRange":[14,9,14,20],"adToks":[],"id":54,"parent":55,"nest":0,"file":"/tmp/tmp-5551-hllQno8ptN64-.R","index":1,"role":"bin-r"}},"operator":"+","lexeme":"+","info":{"fullRange":[12,1,14,20],"adToks":[],"id":55,"parent":90,"nest":0,"file":"/tmp/tmp-5551-hllQno8ptN64-.R","index":7,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[16,1,16,4],"lexeme":"plot","functionName":{"type":"RSymbol","location":[16,1,16,4],"content":"plot","lexeme":"plot","info":{"fullRange":[16,1,16,22],"adToks":[],"id":56,"parent":67,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-5551-hllQno8ptN64-.R"}},"arguments":[{"type":"RArgument","location":[16,6,16,12],"lexeme":"data2$x","value":{"type":"RAccess","location":[16,11,16,11],"lexeme":"$","accessed":{"type":"RSymbol","location":[16,6,16,10],"content":"data2","lexeme":"data2","info":{"fullRange":[16,6,16,10],"adToks":[],"id":57,"parent":60,"role":"acc","index":0,"nest":0,"fi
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
