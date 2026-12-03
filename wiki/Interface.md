_<span title="an overview of flowR's interface">Generated</span> from '[wiki-interface.ts](https://github.com/flowr-analysis/flowr/tree/main/src/documentation/wiki-interface.ts "src/documentation/wiki-interface.ts")' on 2026-12-02, 15:11:32 UTC (v2.17.17, R v4.6.2), do not edit directly._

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
Query: absint (3 ms)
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

To work with the <a href="https://github.com/flowr-analysis/flowr/tree/main/src/config.ts#L158"><code>FlowrConfig</code></a> you can use the provided helper objects alongside its methods like
<a href="https://github.com/flowr-analysis/flowr/tree/main/src/config.ts#L1025"><code><span title="Creates a new flowr config that has the updated values.">FlowrConfig::<b>amend</b></span></code></a>.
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
    "flowr": "2.17.17",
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
{"type":"hello","clientName":"client-0","versions":{"flowr":"2.17.17","r":"4.6.2","engine":"r-shell"}}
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
{"type":"response-file-analysis","format":"json","id":"1","results":{"parse":{"files":[{"parsed":"[1,1,1,6,7,0,\"expr\",false,\"x <- 1\"],[1,1,1,1,1,3,\"SYMBOL\",true,\"x\"],[1,1,1,1,3,7,\"expr\",false,\"x\"],[1,3,1,4,2,7,\"LEFT_ASSIGN\",true,\"<-\"],[1,6,1,6,4,5,\"NUM_CONST\",true,\"1\"],[1,6,1,6,5,7,\"expr\",false,\"1\"],[2,1,2,5,16,0,\"expr\",false,\"x + 1\"],[2,1,2,1,10,12,\"SYMBOL\",true,\"x\"],[2,1,2,1,12,16,\"expr\",false,\"x\"],[2,3,2,3,11,16,\"'+'\",true,\"+\"],[2,5,2,5,13,14,\"NUM_CONST\",true,\"1\"],[2,5,2,5,14,16,\"expr\",false,\"1\"]","filePath":"/tmp/tmp-3776841-F8nBMxmuMqD4-.R"}],".meta":{}},"normalize":{"ast":{"type":"RProject","files":[{"root":{"type":"RExpressionList","children":[{"type":"RBinaryOp","location":[1,3,1,4],"lhs":{"type":"RSymbol","location":[1,1,1,1],"content":"x","lexeme":"x","info":{"fullRange":[1,1,1,1],"adToks":[],"id":0,"parent":2,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-3776841-F8nBMxmuMqD4-.R"}},"rhs":{"location":[1,6,1,6],"lexeme":"1","info":{"fullRange":[1,6,1,6],"adToks":[],"id":1,"parent":2,"role":"bin-r","index":1,"nest":0,"file":"/tmp/tmp-3776841-F8nBMxmuMqD4-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,1,1,6],"adToks":[],"id":2,"parent":6,"nest":0,"file":"/tmp/tmp-3776841-F8nBMxmuMqD4-.R","index":0,"role":"el-c"}},{"type":"RBinaryOp","location":[2,3,2,3],"lhs":{"type":"RSymbol","location":[2,1,2,1],"content":"x","lexeme":"x","info":{"fullRange":[2,1,2,1],"adToks":[],"id":3,"parent":5,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-3776841-F8nBMxmuMqD4-.R"}},"rhs":{"location":[2,5,2,5],"lexeme":"1","info":{"fullRange":[2,5,2,5],"adToks":[],"id":4,"parent":5,"role":"bin-r","index":1,"nest":0,"file":"/tmp/tmp-3776841-F8nBMxmuMqD4-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"operator":"+","lexeme":"+","info":{"fullRange":[2,1,2,5],"adToks":[],"id":5,"parent":6,"nest":0,"file":"/tmp/tmp-3776841-F8nBMxmuMqD4-.R","index":1,"role":"el-c"}}],"info":{"adToks":[],"id":6,"nest":0,"file":"/tmp/tmp-3776841-F8nBMxmuMqD4-.R","role":"root","index":0}},"filePath":"/tmp/tmp-3776841-F8nBMxmuMqD4-.R"}],"info":{"id":7}},".meta":{}},"dataflow":{"unknownReferences":[],"in":[{"nodeId":2,"name":"<-","type":2},{"nodeId":5,"name":"+","type":2}],"out":[{"nodeId":0,"name":"x","type":4,"definedAt":2,"value":[1]}],"environment":{"level":0,"current":{"id":1132,"parent":"<BuiltInEnvironment>","memory":[["x",[{"nodeId":0,"name":"x","type":4,"definedAt":2,"value":[1]}]],["#sink:output",[{"nodeId":5,"name":"#sink:output","type":4,"definedAt":5,"cds":[]}]]],"globalEnv":true}},"graph":{"rootVertices":[1,0,2,3,4,5],"vertexInformation":[[1,{"tag":"value","id":1}],[0,{"tag":"vdef","id":0,"source":[1]}],[2,{"tag":"fcall","id":2,"name":"<-","onlyBuiltin":true,"args":[{"nodeId":0,"type":32},{"nodeId":1,"type":32}],"origin":["builtin:assign"]}],[3,{"tag":"use","id":3}],[4,{"tag":"value","id":4}],[5,{"tag":"fcall","id":5,"name":"+","onlyBuiltin":true,"args":[{"nodeId":3,"type":32},{"nodeId":4,"type":32}],"origin":["builtin:d"]}]],"edgeInformation":[[2,[[1,{"types":65}],[0,{"types":72}],["built-in:<-",{"types":5}],[3,{"types":4096}]]],[1,[[0,{"types":4096}]]],[0,[[2,{"types":4098}],[1,{"types":2}]]],[5,[[3,{"types":65}],[4,{"types":65}],["built-in:+",{"types":5}]]],[3,[[0,{"types":1}],[4,{"types":4096}]]],[4,[[5,{"types":4096}]]]],"_unknownSideEffects":[],"_ambientAccess":[[5,{"reads":["#options","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}]]},"entryPoint":2,"cfgEntry":1,"exitPoints":[{"type":0,"nodeId":5}],"hooks":[],".meta":{}}}}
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
{"type":"hello","clientName":"client-0","versions":{"flowr":"2.17.17","r":"4.6.2","engine":"r-shell"}}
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
{"id":"1","type":"error","fatal":false,"reason":"Error while analyzing file sample.R: GuardError: unable to parse R code (see the log for more information) for request {\"request\":\"text\",\"content\":\"x <-\"}}\n Report a Bug: https://github.com/flowr-analysis/flowr/issues/new?body=%3C!%2D%2D%20Please%20describe%20your%20issue%20in%20more%20detail%20below!%20%2D%2D%3E%0A%0A%0A%3C!%2D%2D%20Automatically%20generated%20issue%20metadata%2C%20please%20do%20not%20edit%20or%20delete%20content%20below%20this%20line%20%2D%2D%3E%0A%2D%2D%2D%0A%0AflowR%20version%3A%202.17.17%0Anode%20version%3A%20v26.13.1%0Anode%20arch%3A%20x64%0Anode%20platform%3A%20linux%0Amessage%3A%20%60unable%20to%20parse%20R%20code%20%28see%20the%20log%20for%20more%20information%29%20for%20request%20%7B%22request%22%3A%22text%22%2C%22content%22%3A%22x%20%3C%2D%22%7D%7D%60%0Astack%20trace%3A%0A%60%60%60%0A%20%20%20%20at%20guard%20%28%3C%3E%2Fsrc%2Futil%2Fassert.ts%3A125%3A9%29%0A%20%20%20%20at%20guardRetrievedOutput%20%28%3C%3E%2Fsrc%2Fr%2Dbridge%2Fretriever.ts%3A137%3A7%29%0A%20%20%20%20at%20%2Fhome%2Fostwind%2Fgit%2Fphd%2Fflowr%2Dfield%2Fflowr%2Fsrc%2Fr%2Dbridge%2Fretriever.ts%3A106%3A4%0A%20%20%20%20at%20processTicksAndRejections%20%28node%3Ainternal%2Fprocess%2Ftask_queues%3A104%3A5%29%0A%20%20%20%20at%20async%20Object.parseRequests%20%5Bas%20processor%5D%20%28%3C%3E%2Fsrc%2Fr%2Dbridge%2Fparser.ts%3A110%3A19%29%0A%20%20%20%20at%20async%20PipelineExecutor.nextStep%20%28%3C%3E%2Fsrc%2Fcore%2Fpipeline%2Dexecutor.ts%3A189%3A25%29%0A%20%20%20%20at%20async%20FlowrAnalyzerCache.stepTapeUntil%20%28%3C%3E%2Fsrc%2Fproject%2Fcache%2Fflowr%2Danalyzer%2Dcache.ts%3A124%3A4%29%0A%60%60%60%0A%0A%2D%2D%2D%0A%09"}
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
{"type":"hello","clientName":"client-0","versions":{"flowr":"2.17.17","r":"4.6.2","engine":"r-shell"}}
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
{"type":"response-file-analysis","format":"json","id":"1","cfg":{"graph":{"roots":[0,1,2,6,5,7,8,12,11,13,14,15,16,17,18,19,23,25,27,29,30,31],"vtxInfos":[[0,[2,0]],[1,[2,1]],[2,[2,2]],[6,[2,6]],[5,[2,5]],[7,[1,7]],[8,[2,8]],[12,[2,12]],[11,[2,11]],[13,[1,13]],[14,[2,14]],[15,[1,15]],[16,[2,16]],[17,[2,17]],[18,[2,18]],[19,[2,19]],[23,[2,23]],[25,[1,25]],[27,[2,27]],[29,[1,29]],[30,[2,30]],[31,[1,31]]],"bbChildren":[],"edgeInfos":[[2,[[6,{"id":15,"when":true}],[12,{"id":15,"when":false}]]],[0,[[1,0]]],[1,[[2,0]]],[7,[[8,0]]],[6,[[5,0]]],[5,[[7,0]]],[8,[[15,0]]],[15,[[17,0]]],[13,[[14,0]]],[12,[[11,0]]],[11,[[13,0]]],[14,[[15,0]]],[19,[[16,0]]],[18,[[19,0]]],[17,[[18,0]]],[25,[[27,0]]],[23,[[25,0]]],[29,[[30,0]]],[27,[[29,0]]],[30,[[16,0]]],[16,[[23,{"id":31,"when":true}],[31,{"id":31,"when":false}]]]],"mayHaveBasicBlocks":false},"entryPoints":[0],"exitPoints":[31],"returns":[],"breaks":[],"nexts":[]},"results":{"parse":{"files":[{"parsed":"[1,1,1,42,38,0,\"expr\",false,\"if(unknown > 0) { x <- 2 } else { x <- 5 }\"],[1,1,1,2,1,38,\"IF\",true,\"if\"],[1,3,1,3,2,38,\"'('\",true,\"(\"],[1,4,1,14,9,38,\"expr\",false,\"unknown > 0\"],[1,4,1,10,3,5,\"SYMBOL\",true,\"unknown\"],[1,4,1,10,5,9,\"expr\",false,\"unknown\"],[1,12,1,12,4,9,\"GT\",true,\">\"],[1,14,1,14,6,7,\"NUM_CONST\",true,\"0\"],[1,14,1,14,7,9,\"expr\",false,\"0\"],[1,15,1,15,8,38,\"')'\",true,\")\"],[1,17,1,26,22,38,\"expr\",false,\"{ x <- 2 }\"],[1,17,1,17,12,22,\"'{'\",true,\"{\"],[1,19,1,24,19,22,\"expr\",false,\"x <- 2\"],[1,19,1,19,13,15,\"SYMBOL\",true,\"x\"],[1,19,1,19,15,19,\"expr\",false,\"x\"],[1,21,1,22,14,19,\"LEFT_ASSIGN\",true,\"<-\"],[1,24,1,24,16,17,\"NUM_CONST\",true,\"2\"],[1,24,1,24,17,19,\"expr\",false,\"2\"],[1,26,1,26,18,22,\"'}'\",true,\"}\"],[1,28,1,31,23,38,\"ELSE\",true,\"else\"],[1,33,1,42,35,38,\"expr\",false,\"{ x <- 5 }\"],[1,33,1,33,25,35,\"'{'\",true,\"{\"],[1,35,1,40,32,35,\"expr\",false,\"x <- 5\"],[1,35,1,35,26,28,\"SYMBOL\",true,\"x\"],[1,35,1,35,28,32,\"expr\",false,\"x\"],[1,37,1,38,27,32,\"LEFT_ASSIGN\",true,\"<-\"],[1,40,1,40,29,30,\"NUM_CONST\",true,\"5\"],[1,40,1,40,30,32,\"expr\",false,\"5\"],[1,42,1,42,31,35,\"'}'\",true,\"}\"],[2,1,2,36,84,0,\"expr\",false,\"for(i in 1:x) { print(x); print(i) }\"],[2,1,2,3,41,84,\"FOR\",true,\"for\"],[2,4,2,13,53,84,\"forcond\",false,\"(i in 1:x)\"],[2,4,2,4,42,53,\"'('\",true,\"(\"],[2,5,2,5,43,53,\"SYMBOL\",true,\"i\"],[2,7,2,8,44,53,\"IN\",true,\"in\"],[2,10,2,12,51,53,\"expr\",false,\"1:x\"],[2,10,2,10,45,46,\"NUM_CONST\",true,\"1\"],[2,10,2,10,46,51,\"expr\",false,\"1\"],[2,11,2,11,47,51,\"':'\",true,\":\"],[2,12,2,12,48,50,\"SYMBOL\",true,\"x\"],[2,12,2,12,50,51,\"expr\",false,\"x\"],[2,13,2,13,49,53,\"')'\",true,\")\"],[2,15,2,36,81,84,\"expr\",false,\"{ print(x); print(i) }\"],[2,15,2,15,54,81,\"'{'\",true,\"{\"],[2,17,2,24,64,81,\"expr\",false,\"print(x)\"],[2,17,2,21,55,57,\"SYMBOL_FUNCTION_CALL\",true,\"print\"],[2,17,2,21,57,64,\"expr\",false,\"print\"],[2,22,2,22,56,64,\"'('\",true,\"(\"],[2,23,2,23,58,60,\"SYMBOL\",true,\"x\"],[2,23,2,23,60,64,\"expr\",false,\"x\"],[2,24,2,24,59,64,\"')'\",true,\")\"],[2,25,2,25,65,81,\"';'\",true,\";\"],[2,27,2,34,77,81,\"expr\",false,\"print(i)\"],[2,27,2,31,68,70,\"SYMBOL_FUNCTION_CALL\",true,\"print\"],[2,27,2,31,70,77,\"expr\",false,\"print\"],[2,32,2,32,69,77,\"'('\",true,\"(\"],[2,33,2,33,71,73,\"SYMBOL\",true,\"i\"],[2,33,2,33,73,77,\"expr\",false,\"i\"],[2,34,2,34,72,77,\"')'\",true,\")\"],[2,36,2,36,78,81,\"'}'\",true,\"}\"]","filePath":"/tmp/tmp-3776841-iSn2et0JpYFL-.R"}],".meta":{}},"normalize":{"ast":{"type":"RProject","files":[{"root":{"type":"RExpressionList","children":[{"type":"RIfThenElse","condition":{"type":"RBinaryOp","location":[1,12,1,12],"lhs":{"type":"RSymbol","location":[1,4,1,10],"content":"unknown","lexeme":"unknown","info":{"fullRange":[1,4,1,10],"adToks":[],"id":0,"parent":2,"role":"bin-l","index":0,"nest":1,"file":"/tmp/tmp-3776841-iSn2et0JpYFL-.R"}},"rhs":{"location":[1,14,1,14],"lexeme":"0","info":{"fullRange":[1,14,1,14],"adToks":[],"id":1,"parent":2,"role":"bin-r","index":1,"nest":1,"file":"/tmp/tmp-3776841-iSn2et0JpYFL-.R"},"type":"RNumber","content":{"num":0,"complexNumber":false,"markedAsInt":false}},"operator":">","lexeme":">","info":{"fullRange":[1,4,1,14],"adToks":[],"id":2,"parent":15,"nest":1,"file":"/tmp/tmp-3776841-iSn2et0JpYFL-.R","role":"if-c"}},"then":{"type":"RExpressionList","children":[{"type":"RBinaryOp","location":[1,21,1,22],"lhs":{"type":"RSymbol","location":[1,19,1,19],"content":"x","lexeme":"x","info":{"fullRange":[1,19,1,19],"adToks":[],"id":5,"parent":7,"role":"bin-l","index":0,"nest":1,"file":"/tmp/tmp-3776841-iSn2et0JpYFL-.R"}},"rhs":{"location":[1,24,1,24],"lexeme":"2","info":{"fullRange":[1,24,1,24],"adToks":[],"id":6,"parent":7,"role":"bin-r","index":1,"nest":1,"file":"/tmp/tmp-3776841-iSn2et0JpYFL-.R"},"type":"RNumber","content":{"num":2,"complexNumber":false,"markedAsInt":false}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,19,1,24],"adToks":[],"id":7,"parent":8,"nest":1,"file":"/tmp/tmp-3776841-iSn2et0JpYFL-.R","index":0,"role":"el-c"}}],"grouping":[{"type":"RSymbol","location":[1,17,1,17],"content":"{","lexeme":"{","info":{"fullRange":[1,17,1,26],"adToks":[],"id":3,"parent":8,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-3776841-iSn2et0JpYFL-.R"}},{"type":"RSymbol","location":[1,26,1,26],"content":"}","lexeme":"}","info":{"fullRange":[1,17,1,26],"adToks":[],"id":4,"parent":8,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-3776841-iSn2et0JpYFL-.R"}}],"info":{"adToks":[],"id":8,"parent":15,"nest":1,"file":"/tmp/tmp-3776841-iSn2et0JpYFL-.R","index":1,"role":"if-then"}},"location":[1,1,1,2],"lexeme":"if","info":{"fullRange":[1,1,1,42],"adToks":[],"id":15,"parent":32,"nest":1,"file":"/tmp/tmp-3776841-iSn2et0JpYFL-.R","index":0,"role":"el-c"},"otherwise":{"type":"RExpressionList","children":[{"type":"RBinaryOp","location":[1,37,1,38],"lhs":{"type":"RSymbol","location":[1,35,1,35],"content":"x","lexeme":"x","info":{"fullRange":[1,35,1,35],"adToks":[],"id":11,"parent":13,"role":"bin-l","index":0,"nest":1,"file":"/tmp/tmp-3776841-iSn2et0JpYFL-.R"}},"rhs":{"location":[1,40,1,40],"lexeme":"5","info":{"fullRange":[1,40,1,40],"adToks":[],"id":12,"parent":13,"role":"bin-r","index":1,"nest":1,"file":"/tmp/tmp-3776841-iSn2et0JpYFL-.R"},"type":"RNumber","content":{"num":5,"complexNumber":false,"markedAsInt":false}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,35,1,40],"adToks":[],"id":13,"parent":14,"nest":1,"file":"/tmp/tmp-3776841-iSn2et0JpYFL-.R","index":0,"role":"el-c"}}],"grouping":[{"type":"RSymbol","location":[1,33,1,33],"content":"{","lexeme":"{","info":{"fullRange":[1,33,1,42],"adToks":[],"id":9,"parent":14,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-3776841-iSn2et0JpYFL-.R"}},{"type":"RSymbol","location":[1,42,1,42],"content":"}","lexeme":"}","info":{"fullRange":[1,33,1,42],"adToks":[],"id":10,"parent":14,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-3776841-iSn2et0JpYFL-.R"}}],"info":{"adToks":[],"id":14,"parent":15,"nest":1,"file":"/tmp/tmp-3776841-iSn2et0JpYFL-.R","index":2,"role":"if-other"}}},{"type":"RForLoop","variable":{"type":"RSymbol","location":[2,5,2,5],"content":"i","lexeme":"i","info":{"adToks":[],"id":16,"parent":31,"role":"for-var","index":0,"nest":1,"file":"/tmp/tmp-3776841-iSn2et0JpYFL-.R"}},"vector":{"type":"RBinaryOp","location":[2,11,2,11],"lhs":{"location":[2,10,2,10],"lexeme":"1","info":{"fullRange":[2,10,2,10],"adToks":[],"id":17,"parent":19,"role":"bin-l","index":0,"nest":1,"file":"/tmp/tmp-3776841-iSn2et0JpYFL-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"rhs":{"type":"RSymbol","location":[2,12,2,12],"content":"x","lexeme":"x","info":{"fullRange":[2,12,2,12],"adToks":[],"id":18,"parent":19,"role":"bin-r","index":1,"nest":1,"file":"/tmp/tmp-3776841-iSn2et0JpYFL-.R"}},"operator":":","lexeme":":","info":{"fullRange":[2,10,2,12],"adToks":[],"id":19,"parent":31,"nest":1,"file":"/tmp/tmp-3776841-iSn2et0JpYFL-.R","index":1,"role":"for-vec"}},"body":{"type":"RExpressionList","children":[{"type":"RFunctionCall","named":true,"location":[2,17,2,21],"lexeme":"print","functionName":{"type":"RSymbol","location":[2,17,2,21],"content":"print","lexeme":"print","info":{"fullRange":[2,17,2,24],"adToks":[],"id":22,"parent":25,"role":"call-name","index":0,"nest":1,"file":"/tmp/tmp-3776841-iSn2et0JpYFL-.R"}},"arguments":[{"type":"RArgument","location":[2,23,2,23],"lexeme":"x","value":{"type":"RSymbol","location":[2,23,2,23],"content":"x","lexeme":"x","info":{"fullRange":[2,23,2,23],"adToks":[],"id":23,"parent":24,"role":"arg-v","index":0,"nest":1,"file":"/tmp/tmp-3776841-iSn2et0JpYFL-.R"}},"info":{"fullRange":[2,23,2,23],"adToks":[],"id":24,"parent":25,"nest":1,"file":"/tmp/tmp-3776841-iSn2et0JpYFL-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[2,17,2,24],"adToks":[],"id":25,"parent":30,"nest":1,"file":"/tmp/tmp-3776841-iSn2et0JpYFL-.R","index":0,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[2,27,2,31],"lexeme":"print","functionName":{"type":"RSymbol","location":[2,27,2,31],"content":"print","lexeme":"print","info":{"fullRange":[2,27,2,34],"adToks":[],"id":26,"parent":29,"role":"call-name","index":0,"nest":1,"file":"/tmp/tmp-3776841-iSn2et0JpYFL-.R"}},"arguments":[{"type":"RArgument","location":[2,33,2,33],"lexeme":"i","value":{"type":"RSymbol","location":[2,33,2,33],"content":"i","lexeme":"i","info":{"fullRange":[2,33,2,33],"adToks":[],"id":27,"parent":28,"role":"arg-v","index":0,"nest":1,"file":"/tmp/tmp-3776841-iSn2et0JpYFL-.R"}},"info":{"fullRange":[2,33,2,33],"adToks":[],"id":28,"parent":29,"nest":1,"file":"/tmp/tmp-3776841-iSn2et0JpYFL-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[2,27,2,34],"adToks":[],"id":29,"parent":30,"nest":1,"file":"/tmp/tmp-3776841-iSn2et0JpYFL-.R","index":1,"role":"el-c"}}],"grouping":[{"type":"RSymbol","location":[2,15,2,15],"content":"{","lexeme":"{","info":{"fullRange":[2,15,2,36],"adToks":[],"id":20,"parent":30,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-3776841-iSn2et0JpYFL-.R"}},{"type":"RSymbol","location":[2,36,2,36],"content":"}","lexeme":"}","info":{"fullRange":[2,15,2,36],"adToks":[],"id":21,"parent":30,"role":"el-g","index":0,"nest":1,"file":"/tmp/tmp-3776841-iSn2et0JpYFL-.R"}}],"info":{"adToks":[],"id":30,"parent":31,"nest":1,"file":"/tmp/tmp-3776841-iSn2et0JpYFL-.R","index":2,"role":"for-b"}},"lexeme":"for","info":{"fullRange":[2,1,2,36],"adToks":[],"id":31,"parent":32,"nest":1,"file":"/tmp/tmp-3776841-iSn2et0JpYFL-.R","index":1,"role":"el-c"},"location":[2,1,2,3]}],"info":{"adToks":[],"id":32,"nest":0,"file":"/tmp/tmp-3776841-iSn2et0JpYFL-.R","role":"root","index":0}},"filePath":"/tmp/tmp-3776841-iSn2et0JpYFL-.R"}],"info":{"id":33}},".meta":{}},"dataflow":{"unknownReferences":[],"in":[{"nodeId":15,"name":"if","type":2},{"nodeId":0,"name":"unknown","type":1024},{"nodeId":2,"name":">","type":2},{"nodeId":7,"name":"<-","cds":[{"id":15,"when":true}],"type":2},{"nodeId":13,"name":"<-","cds":[{"id":15,"when":false}],"type":2},{"nodeId":8,"name":"{","cds":[{"id":15,"when":true}],"type":2},{"nodeId":14,"name":"{","cds":[{"id":15,"when":false}],"type":2},{"nodeId":31,"name":"for","type":2},{"nodeId":19,"name":":","type":2},{"nodeId":25,"name":"print","type":2},{"nodeId":29,"name":"print","type":2}],"out":[{"nodeId":5,"name":"x","type":4,"definedAt":7,"cds":[{"id":15,"when":true}],"value":[6]},{"nodeId":11,"name":"x","type":4,"definedAt":13,"cds":[{"id":15,"when":false}],"value":[12]},{"nodeId":16,"name":"i","type":1}],"environment":{"level":0,"current":{"id":1160,"parent":"<BuiltInEnvironment>","memory":[["x",[{"nodeId":5,"name":"x","type":4,"definedAt":7,"cds":[{"id":15,"when":true}],"value":[6]},{"nodeId":11,"name":"x","type":4,"definedAt":13,"cds":[{"id":15,"when":false}],"value":[12]}]],["#sink:output",[{"nodeId":15,"name":"#sink:output","type":4,"definedAt":15,"cds":[]},{"nodeId":25,"name":"#sink:output","type":4,"definedAt":25,"cds":[]},{"nodeId":29,"name":"#sink:output","type":4,"definedAt":29,"cds":[]}]],["i",[{"nodeId":16,"name":"i","type":1,"definedAt":31,"value":[19],"iterated":true}]]],"globalEnv":true}},"graph":{"rootVertices":[0,1,2,6,5,7,8,12,11,13,14,15,16,17,18,19,23,25,27,29,30,31],"vertexInformation":[[0,{"tag":"use","id":0}],[1,{"tag":"value","id":1}],[2,{"tag":"fcall","id":2,"name":">","onlyBuiltin":true,"args":[{"nodeId":0,"type":32},{"nodeId":1,"type":32}],"origin":["builtin:d"]}],[6,{"tag":"value","id":6}],[5,{"tag":"vdef","id":5,"cds":[{"id":15,"when":true}],"source":[6]}],[7,{"tag":"fcall","id":7,"name":"<-","onlyBuiltin":true,"cds":[{"id":15,"when":true}],"args":[{"nodeId":5,"type":32},{"nodeId":6,"type":32}],"origin":["builtin:assign"]}],[8,{"tag":"fcall","id":8,"name":"{","onlyBuiltin":true,"cds":[{"id":15,"when":true}],"args":[{"nodeId":7,"type":32}],"origin":["builtin:el"]}],[12,{"tag":"value","id":12}],[11,{"tag":"vdef","id":11,"cds":[{"id":15,"when":false}],"source":[12]}],[13,{"tag":"fcall","id":13,"name":"<-","onlyBuiltin":true,"cds":[{"id":15,"when":false}],"args":[{"nodeId":11,"type":32},{"nodeId":12,"type":32}],"origin":["builtin:assign"]}],[14,{"tag":"fcall","id":14,"name":"{","onlyBuiltin":true,"cds":[{"id":15,"when":false}],"args":[{"nodeId":13,"type":32}],"origin":["builtin:el"]}],[15,{"tag":"fcall","id":15,"name":"if","onlyBuiltin":true,"args":[{"nodeId":2,"type":32},{"nodeId":8,"type":32},{"nodeId":14,"type":32}],"origin":["builtin:ite"]}],[16,{"tag":"vdef","id":16,"source":[19]}],[17,{"tag":"value","id":17}],[18,{"tag":"use","id":18}],[19,{"tag":"fcall","id":19,"name":":","onlyBuiltin":true,"args":[{"nodeId":17,"type":32},{"nodeId":18,"type":32}],"origin":["builtin:d"]}],[23,{"tag":"use","id":23,"cds":[{"id":31,"when":true}]}],[25,{"tag":"fcall","id":25,"name":"print","onlyBuiltin":true,"cds":[{"id":31,"when":true}],"args":[{"nodeId":23,"type":32}],"origin":["builtin:d"]}],[27,{"tag":"use","id":27,"cds":[{"id":31,"when":true}]}],[29,{"tag":"fcall","id":29,"name":"print","onlyBuiltin":true,"cds":[{"id":31,"when":true}],"args":[{"nodeId":27,"type":32}],"origin":["builtin:d"]}],[30,{"tag":"fcall","id":30,"name":"{","onlyBuiltin":true,"cds":[{"id":31,"when":true}],"args":[{"nodeId":25,"type":32},{"nodeId":29,"type":32}],"origin":["builtin:el"]}],[31,{"tag":"fcall","id":31,"name":"for","onlyBuiltin":true,"args":[{"nodeId":16,"type":32},{"nodeId":19,"type":32},{"nodeId":30,"type":32}],"origin":["builtin:fl"]}]],"edgeInformation":[[2,[[0,{"types":65}],[1,{"types":65}],[6,{"types":8192,"cd":{"id":15,"when":true}}],[12,{"types":8192,"cd":{"id":15,"when":false}}],["built-in:>",{"types":5}]]],[0,[[1,{"types":4096}]]],[1,[[2,{"types":4096}]]],[7,[[6,{"types":65}],[5,{"types":72}],["built-in:<-",{"types":5}],[8,{"types":4096}]]],[6,[[5,{"types":4096}]]],[5,[[7,{"types":4098}],[6,{"types":2}]]],[8,[[7,{"types":72}],["built-in:{",{"types":5}],[15,{"types":4096}]]],[15,[[8,{"types":72}],[14,{"types":72}],[2,{"types":65}],["built-in:if",{"types":5}],[17,{"types":4096}]]],[13,[[12,{"types":65}],[11,{"types":72}],["built-in:<-",{"types":5}],[14,{"types":4096}]]],[12,[[11,{"types":4096}]]],[11,[[13,{"types":4098}],[12,{"types":2}]]],[14,[[13,{"types":72}],["built-in:{",{"types":5}],[15,{"types":4096}]]],[19,[[17,{"types":65}],[18,{"types":65}],[16,{"types":4096}],["built-in::",{"types":5}]]],[18,[[5,{"types":1}],[11,{"types":1}],[19,{"types":4096}]]],[17,[[18,{"types":4096}]]],[25,[[23,{"types":73}],["built-in:print",{"types":5}],[27,{"types":4096}]]],[23,[[5,{"types":1}],[11,{"types":1}],[25,{"types":4096}]]],[29,[[27,{"types":73}],["built-in:print",{"types":5}],[30,{"types":4096}]]],[27,[[16,{"types":1}],[29,{"types":4096}]]],[30,[[25,{"types":64}],[29,{"types":72}],["built-in:{",{"types":5}],[16,{"types":4096}]]],[16,[[19,{"types":2}],[23,{"types":8192,"cd":{"id":31,"when":true}}],[31,{"types":8192,"cd":{"id":31,"when":false}}]]],[31,[[16,{"types":64}],[19,{"types":65}],[30,{"types":320}],["built-in:for",{"types":5}]]]],"_unknownSideEffects":[],"_ambientAccess":[[15,{"reads":["#options","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}],[25,{"reads":["#option:digits","#option:width","#option:max.print","#option:digits.secs","#option:useFancyQuotes","#option:scipen","#option:OutDec","#option:*","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}],[29,{"reads":["#options","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}]]},"entryPoint":15,"cfgEntry":0,"exitPoints":[{"type":0,"nodeId":31}],"hooks":[],".meta":{}}}}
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
{"type":"hello","clientName":"client-0","versions":{"flowr":"2.17.17","r":"4.6.2","engine":"r-shell"}}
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
{"type":"hello","clientName":"client-0","versions":{"flowr":"2.17.17","r":"4.6.2","engine":"r-shell"}}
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
{"type":"response-file-analysis","format":"compact","id":"1","cfg":"ᯡ࡙䂼ࢀܠ墠⹰ₛ⨢灓䤦栱䀭&℡ᤨ೨‶™堥樲Wؠ㰤䠧〬檧ᅎŢ尵礻ᬅᜲ╌⋈夥峴獊嗳䧊彬⢳ʰfጡ䊐Ōlဢ䲙獑җ㘱瞠傱▊祵ᄨ咸䕍ᖳ䮦嗵㢔ᤉ㛎άᜀג䀢㰠ተ噧0䨫րٔᓺ僪ö⅞ᐭ䬱怫熆㢀⃒*呋བ༲⻱拐挗笧䉬ᙇؠᗢϧ玑ᥙℋ⹌ṧܴ眱䋴  ","results":"ᯡࠣ䄬Ԁ朥ᢠ⹰ڀ■㚑䤦檲ⲐŒ≎ĸó⻀ᬵǸ吠拀ຨ㠠禥Ꮚᐰᨀ㢦瀠‣怫₱⧠ᝪ劭᫺⨡䲂ƴŔƄ¤ȄȠ峀˙憮牲凃㮓✾㸢䉧溔㤦⫋㗈L⨠ጳ౬怪ဣࠠ吡稠䄽ຠበเβ嫹籡㉮唦㴵᱀૦ᗨˈ඲â፼仂⃎晀吮㥳䰚呕睎⽟аⱊᔁ甥⏈兕ਦᬧ䲛敔Ⲱͳ敫玱畖Դ㎿Ⲏ㔊瀍吮❔ٕ垤柺㹃㻲䒦椾†犍倅㦩嬻䛈声←厯⩔ⵖ䏁᭸崹䰸㥍憅䱩玭፿ᯄ偬ₔଠH₶\"晠ȉᘠ᛬φᥒ⚱䒁栠݈Ⅱ䠠疚⫀ŋ㡈■˰ƭ䒂ឰǱՀ7況ą穼ঀ䂰偅䚧勰=䀮㉢䉪勊䄢ഠ㶴཮ࣰ7䄬䂠းዣ咡ᘠᏬ֔䁢楊ǔv㡄嘊婩氾ਥڍ⽻堈ۨ↌♖悀㐭墋ᣰ佱᥌卐戴ܤᰃᾟ堺બ⎔ఉᣠ≦Ό䩉峵㢦Ӵ僊冤劐ᔍ㺹榝穠҃㒀涮毗一⸺ᕹᘇᙪ神ᇖ㱘Ͷ⎐䓃┣㞚⠻̡䄪ဳ㗺僙⪨ᢨ䣺गյ僄∭䜣⁍撡∰ਹげՙഹݙⵃⱠ硄ယඌ಻罸歨᥆⦦妖◨禞⡈䕑╈料⣈ⵋ┣ޏ⻺㭝ⓚ笪佢ݝ悚ူţལ⪛佫涚澃⾙ᤞ䔘得樛㽿浠ª梋ጰᘦͨᢈ摈ק惃梣┄ᑹ缸榢Ά▤奖⇫㥾⁋ձ⅋╹⍀ᖅ▊博殰沉朡哋⻙擀ᜊൗᒣ┕棩ゎଇ峕ᢢ庛Ƞᵈܘ䡴䌢㉙ᒣ⊪ሠ洠攠⥛♢摽淣睠恶愎ᚙ崫斘潛泛吱ᖋί戙灩ᰥⵢఄᢋ⊦ᄝḧ壃ᒄ烓ᾦⳂᎆ䤛ᣉ䪭៶䃹根怬͂▅⦊畑滧武攣᭶斊棥揺灏䢒㑡浦䝔淔➉歛杚᷹瀣佑圭氄督嫦̓晴磪埤櫡጖湵棵䒶对嫤ව擿፰ᚡ刣ᔈỄო᏶瓔ႄユⱖ䳜ᆆऋብ沧ᆵ⢱模༚ኔⅥ䋥૖ᇥ㢠㪡ơᾘᧁ䩇᪩ᬦ羐伮勤ࢮᒨᔦ㲰ܤ㈍᯶㈔ᡖア㮧䲢ᖇࣻᙦᲺ掕ΐ啘㴂或䗰ဇ楠嘄洰叢ฃ㔶㙋✴ጂҴ匄溶⵬嶶狨刣㙢屵䡠耔⪮㵵㧰ヒ禨㿮嫡㒢ᇮ婏㪽ᪧ竣ዏモ㻏䛲㷏✔㧇⒩㻧ᛵ廗㾒帉ᬑႼ旿暼ᖼ㲭ڼ盍䚲㗍⚧ᥦᛒࢻ⌹㢉曟憶排╩爃ᘠ䛂㇌⛒㏌啐縈罄࣠㌕⧋㔴濉൳⹟㸂Ũ‴໸㟃ㄭᰋ㕏懄ᔀਡ獋Ⓡශ好ⶍ㰹䦟࠴ᨨƆ勇囎䄰᭺梍ယ罂ᤠ䭕ݐย嘉䩖ಹ砪ʀ㺋悏椲㎳ᩋ➢琬䊎潄嚠ý䈮憷ᅠ傅㎰娥٣⃴㎂x๣䭾㕅ۡ⁌䭆⠠潍Ⴠ䘢ɉ濣෾㓇ۢぅ䃅Ɽ᪒੠摣਺佨皷椐ᜠ䀠Ș☦ࠀ嚰䑮⑁᠄㒩ⷘ剆⊄ࣲ၎䝻㜳⁃甠ដ䡰ಈ〩ᐬϲ嶹̨ఱ<扞尥儺᫠䄶ᗀ㎦≂䋊ἢ攱晸䴭摶䲈㘺ƨ᪸璗偶□烣ⓩ杂᳁ˠ3䝠ᚣᔂ␘怬Ǻ⹦Åᚱధ咦䢡䐵◕૰灾Ƅ嗂丯⁠啫纐လၩ卌᫦媎䓊㡭ޝૺᎬㅀѢ晔䋦⫤沂ޙ㨢㤐Ԭ〠䦔౳剰ፔ⮢㣅⁰ଢ咐䮠ࢡᡜ䶒ㅅዲ⨠㊗刧ᯆ磬䮠之氩䜠1浂ᖳᎏͧ繬墮ᑋ䨫ㄒ㐦媰ᡸ搰夅ᷓഢᜨ⎰ईⵥ惆Áⶪ僅઀ᘵ磒勰珖昨Ħ癋㑊✪倡੄ᨢ剫ٸҤ堻₰敄氲ִṯ沩ᢢୄɸ঄羅ಡ૬֬᨝‼ோᤷ壊᠙ᘂሻⅠ㈢ᖶ椢౫䈎⫲⥌珜密⪸⭵缹嗺忉歪䅠ἶ¹ ⽓咊囍癖ೌ捭Ị䗫庿⬎㷴究º⿈婪ⶪ橻╰ዅ孎栽ઑ〫ᜐ䐥稼с共␲剘勞歠䠴䆜埚⇀䊬ු焾㗊幪嚺毸䝵浮ᒲ峄皕⯵Ỡ㕤䲊ᠴ檻╶䦅圦綍媪ᔠ䃸㕀෻㷋櫣㪳墴䇚厰唪Խဨ电侵௓ᑝ⭦䍯坲῏ݬ儍⃻ⵛ卛篐၃㯸㔭⓲悁檸°戭攵兀ຼ⭉Ꮆ⤼hἊ办⥠繵ᰱ䔹䋋᭟㉶਽߼摉䫂欥勴嗘做湾଱㽕⮉ែ晋乄⥣ᛳ㘤傥碙嬧╰澔㘦㵉䡦⺅噶䎒⧫峗䬖徶綷ᝫࣉ䁑⧭┽Й弦狑۫⿔⵭㞎䷍欜氭ஹᵆ妲墌䯵ⴕ┃㗎儺㬖ᖕ⇻巾尊䯀ᩯ⹭歾仮嘈凊⯝ᣳ␑很ဩᮟ㨠狚㞡伾暿淭Őג娫㗩݁⋗垡ฮ檾໽ⵃ绲涞ᑫ㊋娴硍䣤䷶狩༖歀徿ଢ଼妳翎㮪஗絶䫎笉ᕍ浓௰㍞䒚熌᛬猖梅䵦疸㼝⊝៱ႏ刚▻箟㝎Đມ焖燾ᴓ繗キ㾪桊ߦ櫰摍㣠ᑕl宣䋼ᐞ㩇䓊ᜈ挭䔊ᔁ殊ዅῥ䉹ం㛻ᇖ窀ἕ䠭ྍ䪋㋍暃ṻ嫞仧˓䛼撏⛼ͪ櫻秏䠫ఴ叁㥇憖ᙯ⊕➂䲥牸竴墫糲⭎噷柗រ્೦Ɱ祻⎦壛⩓㮙䫔禴稌燬卫䲆橿㧨ᬓ᧓猨㻖㿩ᤲ殎懺从凹䘔彎䢐䮆匮⪔ခ絯䝶⽮婟亢幽拙医問㪂嘯ロ崸廵勘娜㺋⥖每咹濃暚瀗瓷皊䃼䙁墣㹘䁲嫈䇅㞜磖ᖄᜣ娺㊽峻᡿學媖磈䙮献׾උ嗹姂㯛ٞ敯㫧⾀⪒䐎㍭ύ庈㏕堧ේ睢状෇修㱿⇲ⶇ屙柨੧浒䝁劏椐囧㣮ᘎ὾喽ࠊᩇ㭘䷩崆槊侦揯㼏湛䢾㏪樯⇲ូ灧⷏ڄ滝ඟἍ樺ឮ㷯䳛Ό㍤嘁⹵斖䯼庵続埣泧猂㏈炟ฉ垻板὾岒坺绊☋᎟歖䈦ᜓ瞛溼缄㙭朄耏〠⪙婍作༈枔筁䥌᪮督報导吏ὢ᫻ऑ㼀往穱孼瓎བྷ㯱䷥ಁ敎⭝䠤沇ཁ⩇䰌耈፟奛值࠲ތ碮媜夏佶㦽䫵䘆䭤㬏夽簎㍣立䈼㰿⮓穽嬍ᠷല㡆䇬Ḋ䵷ᦰ␜掃筪Я䦽Ƃ朡㨷䶢䰈྆橯尼䰺徉檇卢愊嵕㯩䶜溩វ娀䙼㰈摍᭸㵽㤂坺簈㐼疎൦墨♕࿍㼮尋伜䜇歓㣟傍瀋✥ӡ嫐䊏笥⣰㏽嗅¤⣠㧔瀲䣈嬽䒭娶枓寀㌜戻⎌٪Ἄ砽༷姝幜祧Ⴈ䓻寬׌儐ӛ䒜憆ὦܿ妣樳䤃֯代ᵭ惇п䗣䟁䬳穷垣䈰✢䗗䩢亃ᄎ祻咍㔿➚䖠⹂ᮄ୮䛐㒜☍䢸⬈㦜犅ܶݶ农☰㢮䓳Νั䝂嬔⇢ைც壷境洰ᤑ䖘㊃焋垟ۿ僼ဌ㝹歟嘜悍⤄筡尜䒅ᬪҠڰ䀳祟䢀䙃吱伸㥄⏼䪆䢴ـ㢭䠻墳䗀⧝∻ൢ䗂Ⓜ刀₸硴㒣唎⃨䕈㖂◂䒭ތ↣⸻末䑄㔢Ⲱ䜧⦐㳝༼圻䗒㏔漴Ⴏ䒀㢳匾❮竨⚳爴壥ۇ噃಴ᾃ䖒◂㬰䄝䗔⑳昸ㄆ䜫卲⼻哃䙸⬂༵役㯸㹽圳䝡䔪㣳⟎炭㨃佂䒻焖媕倂㿀ԝ椢ⱃ₸壻㥺ỽࢵ⃡祔㈣梎䣏㣺̴ޅ䓬䜂㚣擎ᔜ䜲≝㠾Ⓐ᮴⒢ਇᒺ䓇䖂樆墨֔㮲稺磝␷峒᪱惾❺ぐ㪊ᓇ䝵䚝亰潔攲㛬ሶ➉ٳ层悼壄⑦㳔樲䳳䔔⼳Ⓧ唁Ⓩ嫒檼厎䔺⛌ஶ㔓᪏䜃尉惦暎䁳嘆沱䠎㗳ҳ烶娘⯳ῄࣇ碤㠳ᜄ佀枢㯸䀇潋†཮৾䙻ᢄᩔ妱䮇ᩄ捏㚑䷣ဴ束湹ࢼ䅄⿻奸ൄ撚Ợ䧙䤃ᕤୈ㦪乌狇ᷨฦ俀璹杏丶ઢ䖅ⵏ刜䦌惇Ṍ憖侘䢚惜∅␌泤ݐ᧏䩴牆啓㈘䥂抇㧧⥮䵔焵歇䦮䱂䓛䵚⺡╂緤⯳櫮࢔甶俶䖎䭜絃㹒秽㠘灥ôᆏ疂怙淶ٟ䢄瘴卐ո䳤甇ㅀỤ⬌墘ᥨ冄䱢亅ࡖṈ⬃˥壓Լ〜囧Ӓ妙灐䶅糐樕䣳⼇䣃娖䫂箄棌⦔⿒煚ᣝ廬⬏℆὘㨁䥰备߹䨞⼿ລ磎㦧ி❅ᝇ䘜⥊儴㗳㦥㛼䎅䣖楪⿋ღ坎ᖾࡪ䭹哂礡༔搚Ŗ礡䭢䙵㿹禰丟ᵄ䀠Ä⧌繻凟ụ凫ᦔ㉌別Ӫ奲㋠幵㭉㞣䰀喹杌ၿᔓ᪥ἔᙽ≧ᶵ⅍֞୤凩⌨啣⨼᳹⣍炋⨤ᅥ䶑⦎檲婮ᓈ厺Ⱄ坩䗊嵴֒孹ᯏ⦷᳻⿥ㅎ֗ఒ峞㢏⾦珎᝵楉婥卾勵Ո綖ᩚ帕Ⱄ窏⫏ᗅᯩ楽珲埾䍎䑶⬺Ꭵ⣮䂊氃ᐎ෈䆒㋪幦仌Ꮎ毰攅♒↋䫉Ᾱ㏏↟㱬弱ߏ斅Ⰾ宥瘩ॹ㱠̕盌冁狋ው⿍ṯ櫅Ό䂎൷䭎彭率ງ᯹暑්ᖃ勊忉㳌䎉䏻ᡅ᫋⎍䊗ᣵⲈ歿Ϊ岙ন䩧劏悎劉窖䯭戩綈᥸欹ԩ䧊䵭ᆆ嘒ח䊍ᮟዉ彌⑪櫌妅ⵯ㍶櫙塭ʬ晣氥包描㥵ᩈር⎍ᮄ犓欭妍孾௴棍斎㖋㊯毉ྉ箚㊛ᲵᦨΌ卥剕熉ᙪ㪒壙㨯䭴ᩇ榍㌬㭴嬍咭๪塶ᯱ垑䲍䥧䍵国❨睮檩怍䂫፠橉呕Ȏ卨㊬兽㿨㍠௳傡䴋ᖆ櫑ᮽⶉ獩ጙ傥⌊ᶑͫ吭ժྲྀ୅坍ຑ䭰⫧嚍⧪㵭去噑Ᲊ䕱獞劙ᡌ╮孲忽住ភ䪶嘭〾坸⯁弡⮋坤ᨻ徍砻⺅捱峝ឌ䃾簰㼕㈹澗ᯢ滅ኌ楰㯩刽篭剿穁᤽ো羅╣൲媲䁝⑹䦂暱壛⒒䑨溴竂ؚ⼠璖ೈ旸䅃঴沥ᗢ❖ᔤ洭椶⊂户ᣚ斺⥒䐡棦䰼⯒㢰᳀⢮⋠Ꮄ㢹摷椒᮱⠨卼㴒ဥⓚ╒⨒հ❷爱ᦝሎ⵳ᩓ囕嚊杲ʓ媹☸暃䩟御挎羛浮庣悌愈ᬇ剣嬍÷௵Ὕ垎㶚穽ὣ癨ℇ㰈尕䤮䩼拫妳䎊徑寡刵ሽ煬ᨨ呣㚸侉ي㹣➊僴䭷季粌澟˼ᣣ㴊籯⮞ᠽ绋窀欔嘽䢩厈Χ媅厏ᥤ♹偣⏖杳笂㵓寔ⓡ歟奩Ꮘ祣爭坭暺垒獹ᡣ精嶛➪㔣势䥼ߵ勽ϲ唒ޛ―᥯䲕晐㓳傾惡⟪墭஌瓳昦㎳庿Დ朦㥅宫㴈晝平䃋ആ媰㗵ᘻ䳻ض〦▽މ篣嶌㸽㹨Ć漽怨⵶❋嬎涻径✖ㅞκ妓笑㬝̍ᒀ婫嚳⮾烱㋡㧓Ѿ÷➱ㅋ玉償⊑㨍㯌唎竆ါ弊ˣ✟彩඿䑦找㢫ᡸწ筪卋࠺⫠暷媫竏ջ婞㴵㖏㝯枑㸁籽䳠㪩㰉ቾᾒ柩㫓琊❤媹᎝炽㌎曖夝⹺ᳫ簓媓䌎⓷竼呋䵽଍柡㪋ᬊ箔嚠㭋᭹ᔑ狑㽙⦾䜄勵㝳ᙉ⳶噢㧓㵿崃樿嵝މᬖ㛭㫙䞌嫭䎦㺫㷫儎ᨸ㔋䐹㫾窞Ἃ簗ヱ筘㲻⟬勸Ã嗋ဤ}ᜳ廓:ܘ䱹㙵簏泬✮㮱拹ᴞ欃㙱↌崄睒岽煾㛦㟭㭝䯻ճ㬍㜕廿瓱㚙㫋Ἃ᛾宝㥻䙻峭㟳㞣⨍䌑埊怛ᅎȘ䭈㖋ಈ挟㘫㶮绻紋垩填凾ጉ川㙫ಹ焟垷㐅氋⼍穗㛫烼猍䰂㿛砋ᴜ㙎㐝ૹ✙眠㽽庹Ĝតネ㹪⭣瞀ㄋ䋸⇪噫㼛嶋⃨᜺㪻櫹ᮈཇ塵⁜㛨໸穎奘䈅疊嵣峻⾞㚿㶫៼༓۽ゝㇼ⳦໘㽉宐䝬砘㞺ᡫ䵲涢㐛㓽⊁๑ᱧ䓭ል㠘照瞗玕ྰ咻怏刀㛫Ᏻ䥾廳㚸痁㥼䖆᝔緝㹟ላ㵫㑇恹૥櫤篋य़䧡⩒჻㜩廸⺓㸧᳐䥧㛱ㄷ⛉䄋㩆㴛壞䳿宧㿇㑟穯囐簹仵懶޹㤇堮㧻ᯗ㤻巽㻢☯㿫ᒼ✅⎥㊇ᓘ㈊瘱垍ᙝ昑ح㩷栻䦝囗婑ᗞ⥾砂硇吺◤滯〷唭㓬潾㗉泚嚜溢羷䕜ᘄྪ綋䖏㮌࿂绗ฎ㬇掊燅呜笚็㠇⧹嬌睌爙䗺Ӡ㚕㵗呗⻳代㌇廛ሑ最奧䏸ଊ⛦窛ోଃึ簷˙惣柸焵乘槷朽㹷徿㨖漞廋窿緡湁秥絿؝㚄玷僙搕滹絵盼婨柛ニ㡞箟ཞ竣濞ގ䭐片汝㘑䨹窽⢜瘊⏚紳ᱭ䔟⺔硗撞෢㞥庳⦟秼怐犗晜朋༒皋篹Ꮿཾ猉䑝㽪ܛ埗珏只眹筻桻ḋṎ绯⯙㛭湱峇枌眉⺾繯ϫⷰ怂㉏ᑞ庘癅粇枝ඔ皡灆構䝠⠉㮇Ⲝ䏹ᗁ痷墙瘊店㴥඘秮ɱ牗嶟ข䀟垧⚙᡾⛭燯஘爒滾磋䕋ߠ睞᷽檘缐侲猏㬘䌝㻭㾣È९徭糯㲟⺀㺦㉷㕙䇷㼥糋⤟Ẓ๧㬿䍛緽࿡Ꭷ妝㰜従磏⣔滧᠁眇㣝率亲㒛䅿⏽ὑ窷ᴟྎ”礫㠙朅庛㩯幚矽序娗梷ٝ㘒惯第屚㉕䐞刘坃j᜗㭡濯ᑼ耑寳妕線哿廎Ὶᬉៀ繩稣憇⪜ㇷ⟽桠丆勯䘞䃙参නล磋掅ᘝऑ忼徍㲈瘓侞∛嬁䯃㺷㭯渟⮜岐嗪⬥ⴠ࠳堡巚䀽喱练檟渣ᇅ搐⽫ᮓ㴀ଇ䥮樀唌ྲ绨ݝ栟㰼.௣㾝甚几㒶ԙ䗆姁绣碕歠䱝⁳䏨彞屫爏䤾尙⤏㾺Ỵ䦞悏ಣ〬㳵孉紪㕛孡䣚琽㟄㻬Ӵ擥⏜刪园ឃ岢౻䖾栥䢇悂⅓篠Ꮿᜄ䠬湥Đ䋷燋䣡㫘䰾ៅᩯ硭乕ᾙɐ瘻ᡚ䠺⅑䗄㚰㩫ᇝ↾偸棃⃨嵄䒵⌴㇦⍑二ᦳ岈Î䙨ሸ䓒૨⑅␢扞䊌☸㋦ᶳ㴣㇁擧ᅺ઒⾀婁㣪牗ౕౖᏦ啠粆礿䛶㢠▀眣೶⑹䶛̫璀∊䪘堼⢽终窭昀獽᎔ᷨ澔䈻焰ⵁ⡹઄宰䈃ᢨ᷇஢౰䡆ᄒ䏄฿䈡ᔤčᎪ∝ᤜᘟ῜樭巾㽈ᴙ痨ⱁ⸋琱寜⪥ڀᲀ糭☪᧴ë̂ඟ䣂ⷋ倃僋仗ݿ朝ᮢᘑ毤笨⏩ເ㐁嚪丈䒜䆗娨ᖏҜԪ淴ࣺ䱠඄⻮煘ሻ碐↪׭栰哂䤨ћ佂嶙猍匱ᘘ弁࢑㛱福條༝爕ቌ朴粆懅夁ٻ㐎摩绖ࠇ斐䌣ၲえ⢦⍸໬妱婛㰶碁庞۽⭟⟃ෳ牗缾Ბྏ䱡弘䔹ၸ分䔽澯ᶌ㊮籎⣄⍴ࡤ㓊Ⲥ埊呹⻘䜨ẋぃ㻲ᑋ瞍糝㗿䷱燑䤾ᒖḤ㥺ᓏ㴢࿵剄㹛䌽࢘㷡➥Ⰻࡩㄴ䜀昈簣ኑ摘侟∥ര㛑ޘ㖎౵Ʊ䗨ᛸ咼妒篻எ⋧ఉ䪑ⓧᔽ䡦ᆉ䟗恻ᨢ栄ᡀ䤂䊩ൈ┚垥ସ㑱Ǧ䑎憿ግ✮擡枒拯癷䫑䰙椹ࡿᛮ䟐᤟✣倒䷢椘搜௦媑ʚ紴➻㺅᭥核淝綨◬ᢷ拠ദ娱朘ᐸϜᅆ䧦Ꮸ堼徯乎眵≣瀤㱞䫙䨎䱥Ḹв揈䆽禯橜儂扃घ㋱த皃㑭熮у愈䐃ݲ㹅焝㷽ฐ㷾姙㤰䉬煫䠞ᨓ㹢綯剀㣺㷠䲤㰡瓘愲ኬ㆐实᝻⋃樫斡㼧屘甯䜩䱆丅䲚㋺䞀Ꮨ卼Ɐ湙ὣ挴ዓ吾ਧ䈆扭䆴⚦浤圍㑯婀㝒縋઄⦩ᆉ眺粛慞䕈ᓿ⿜䚱翠⽠ፕ࿒⪾僧䄲ቻᅃ䒙ᔠ䔝䣵็磹捇牴㔩䗦匲剪爞☪ၗᚲ┨烸䔐፨丼㲩淑⤽㱭䥗ӶὨ䌳村秹磢拼䤔㶩岺㢷Ꭴ䧟䙕⯤櫼塯翵┎籅ᄬ㩁䇦䊲汻庽䙥ᒫឳ簮≛漤勱ౠ⦑ᓄº䁠⤺窅ᷘ癲攭敀礊ⱡ煜ⰾ㛛伾㢚ዶ䟍⮈䝔瞯兖᭖ˊ亂㼡ࡅᦃ悌ㅭ❡ᯨ怂ᡨ矯ഭᏊ㈲㳖᫄溻緘䦯♩ᬤ味嵗ുᤘ዆䣰⡞䘚ἂ窊縢⠂ᾤ皳⭭湏Ⓩ砯猪⃉䩦⸴㩭৅❒⭸䕳庖ỵ棷ኞ俓姉凄撱瞨⇽䘙ე穳☒Տ唁Ꮮ䴲㈩㿇㲻Ѥ熐⟮⥬忣剩⅚㓔Ꮙ䮺⾩廧庺劢᥹◧曔石㱗᧺䬹啭ೀ⸑搚વ䙴♘旺᪔恳眪秣愇䉼䥦㒹௻䦻恷৑┑ጬ婲烨㩓瓯汩䶆㋚⡄㦰ټᅠ杈—䊼⢨ߢ೥ዛश㷉⁧⬅呮㇂稆ᰗ๳㋫⍐㓵㍑䫂㬹ዅ㖶⪝爇♞ᦔ懓坬㭎獮掅࢚◹ᛅ玃汧⦋䚍揌呣Ö㍁洔㉺㊬⪹⥅撿ڧᇀ攓၌濓梮╊泚㊍䣪㑙ᤚ甴≬奄旫ᒈ冲␪⭌攋ɏ೒⺡歄》㊖夬朋ᤐ斜Ⲩൌ䒯ይ䯮␹⟆媹湠ㆫ⒢Ṽ䵜彪坆᳹ɂ䱕巹㇅᮶૗儨ԫᴬ罂ᵪŝĘ㌔状⽱䈅භ䩪夸昇慸洒㒭幙᳓劦獮⢹ฤ妽⺝⥆簓ᗜ专ԕ潉紕Ꭳ䭎⻹ț看⩻৮枏ᬌ坒ᐖ孱崙≒൨㗙Շ宾䊒֐宫ᒧ⅂ố楏ì੊ૅ倜檧҇⢘䜃ᅨ泰坩⴪梮ギ䎴㜈㠐庤㙪楀ʣֈ䬩࣢ـ᣹㉳ॆຸⱥ䐣⑿ᡳ䚎䅌ឃૢŇ⣘በ啜㞑唔㶤幫熧攃服ᮔ绲䕬噑Ჳ剠⭎₹綅᬴᲏礻柽ᎍ⟒嶫㕑筝ȯ䨊ㆹ଄侴㙶㨀夀傢礂笷ᷬಯఓ䮪㩉਺ִ䪅ե攧ႀ帳濩ⵚⴄ㏎䨞㷩ⶺ個ಭ䖓會ṹ㹓⧬ㅝ᳝㵓亡❙䛄扻䅡㨏ᥰ囵⨫௪Ὗ彇㳥儩≱嬅禿⹧ㆰ܇ὄ罜⦮ⓖ䴞ኈ⨽坑缄⎵繮┻❢⭫㛳♨壛᳉爮䠡⅙抵Ꮇ䚙⨅ᙵᄢ畳⟯⽆̗緝䦪⻖彅爽䑿䕽栤岜緓䅎䃌ጂઓ㠉㴅ఇ屺䑻㥓⒗ᳲ寳ⵈ緷岢ሺ獐㒱椄乱㉦敷䔴吢紓癋㓑拦捷䪡ⴙ㜵恿⦘╾ᘏᙌ恋繎੉䳀䯊⭥⒞厵幸٥ᨆ曩ᦰ䌃⍎େଂ玎⾔堵䒅㉻劜攦❲沘夣ᨐ佌焀淇䯐⮅㡴䩵墹▀ᑴ墒嗲䱎瓔墦䭜丆㡁⮵ㄼ繳ᘟᤍ戴橊❉㳃磜ୂⲼ㹉䱶幱᪔◿ឰ尒士坍⫞䳀⭗ູォ妷㉴憎▕╢嶂怪ᤶ噗㊴牅⡙∞楴氋ᖋ㇑┬呢滋ൊ㙡䪴૲Ⲩ㴥亶߄൰榣᚛淬愫㵎с岿㏭⢞㥩⣷⡷䖆䥌咟ၜ及㘖ཐ攏ㆁᅒ⛮㹵皰ᖔᖥᒚ埑់╋泗櫢㐝⣮♵᪵溲௜צ唙᠈磪㝉嫟ଖ䭥୾㽉ᬄ⹷⹥ᖻ攺帺屫௵動❧牲ⳬ⃕晵浶๬旘޸ᡝோ景ⳝ欁⭝⸡㯵倵㘎Ƈ㕵ព剪浪ᣋۑҨ氅㋕㩕⻇̿㥧◭䞊廬糊⍭۝᪥⊉ⱪ⺵㗷ݸ斈疥垎埼䏊篈ᩓ䬈ⓖ䨅㔑ỵⱾ嚛ᙂ唌嫺俊埌䫆笊糚⭣㏥秵ώ把ㇾទ扚瞒测䛇竉歩⸺㌙յ⥵♽秩䛎宺翫ፔ滂Ⲭ䰈⩦㶵杴ⅰ捻唸㒱溚主៌㉂瓉⫛Ⱝ㢭墶óᵿ᧪埊ᗼ擪䀮՟响⨸槵㨕䳛畺䶐᥸噲帬皊䥏勛䜏䲃⤮☭ၷरⱰ礫ᝧ⩠矨㭫Ṓ挚橯⣶㛥㖛ᰶᵲᕋ朳ᔒ縋㷋彉䜟䏌滢⡑၄㕳厑斚㘞媆猻⒊Ǆ䋤揬椹㎭⊘γ熞祰㖎奌晫῭ᛂ悱᭼⿩㌑䛶佼涄䶂嗖垦忋ḯ䧈䛐孭䯉ⲭ஄⣷䵫◖㗀娤曋ঌ嗟✒ᩳ⡁⓭Ƕ澲΂▀㖑廚彺Ὲ湘嚡᫹ⲁⳕ᝕枆ẕ㕇ى占惋ݭ秛㋛੏⢑㾅໴嫻㵢不㒱嘒空Ȯ㵚ᚸ帚淃ろӖ䋻綄冫吡垖䪺᧎⅋᛭ˁ侻∭咵᛾䥶ǥ噚呆妊ᖋ擌✘犮櫣┍⥕仾浳䕈圭弮硺͏ፒ泇婫䯤㛹㟖⮱筲⵿㐹吖搋瞉᫅峠㭁䩲㝍廖拋掍ջ䛍婶䱚ᘬ淊⩖ஊറ嗁儶⒊楔䚽፺ߢ喼絀ನ⋌ࣴㆸ㗄塪⑲'牒ᑌ䒂↭⭂䱁僓౵歱㫦綳ᘰ燊懚ᒌᆒƪ㬨㲫ハమຽῦᑔ㳷孢廵㜡⬪娋烍᷑ଓ婑椫㢵䡴燱祹ᕍ穝僖䁊⾌὎䚷଒ⴻ㯍燔壿涗涉㗯搒亊䴊㷅紕扁毁Ȿ䅗图⭬庮瑱ჺ䯚䷋箾圎ᗥ⪋⌍΅⻶歿崽㝳堖剢檊畕㣕⯕兇⢵㯶㻳❬঎方僚敛䪈ⓙừᯠ殝㽕ㄗ㌿㎋ᖼ眇傚佛⨒Ⳟ溵䭜歹㴭䒖ヶ瞈嘅癕卆瘋ឌᇁ᪢笷Ɐ㐅檆⣱䲇㼀盦凾揫㼏Ꮗ廮㊬櫞ㅵ恔ϱ捶䆃瓊嘮汻ᨏ㏛ổ尗⭞彝ᯕ䬰㮆敨疏嶦䍻㢋濟ڣ簈泋∕䳶᯼染㷉⒉嫮緝㠈惚眎筰ὅ⿝∖ϼ湺㕩瑹坖檚∋盲㼈᩶栠皝‬⦈⁷ᘆᛏ噬瞻抈㡛㻎⑋殠种欖࿳㦲О皅偞壻栎㏇䛺ٞ䧠繕愭⏼䭴涚嘂䔲懊嶎勝纵歟椧㲝Ⱆ翶纄ᵅ㒶嗮䈊焍㫘竎ߎຠ枝堭ᴿĀ䎨ྃ彾䨦栏₞㒩䫐᫳サ㰕㯰罡΃秮姶搚䡭პ仟㎆䪰曭氕泿℘㨐㒱პ燂嗎Ⳇ嫵䩘ᬠ棝汓઼㮟䴴凸㤄沺Ҋ㢂憷ء漰晝䤭叶澖Б㚳從䣺䨸⟖ỳ穨ẻ⭣偔狻㗕⎥㘑咁䝚☻俘ǰ斯殮⫩嫖䯾瞊ᶾ矃岪俚縹ࢌ凐䙊᳙⢕㴬姳ᄚ喀䟝僱抦ᔈ䢝狩剶ᮃ⚍ሖ⡝椕ϱస㬱缺఼ಉ䇵䲲ᩒ㤭睔基᤟祐咷帥ᦛ㰽濞憡޼ⲽㆃ寕筼㤊䶋ྟ凚曧渋咓廜ࠜ᭟㄃却䉕癸䎆垅叁唧ℊ䊆ᆾ珇檧⅃峇䱔㶚縃๠㝶哦〾䧟燊笡ᷳ㠳╗ɐऀ痡瞂㣖痦΍䊗战✺Ὸ狃⑭槶ԟ淫࿂㐮捚᜻㊃ㇼ⚶䩍㣣梕ٜ惫狰䩋Ꮦ姃⊌境㺩ᭉ᷐窳䊯矸焄㷅ಢㄶ犊唼岆ᜀጤ䮰擃氵ᩘὫ⏟㖿廦皧䄊抝㈉߅ᷕ⹃巵䅲⊑Ꮃ暲㍜䓧弾檗熢䜕䮸爥ⲕ൘擣㶎ౢ㻆枧傽咛㈚䘶᯸攳䍖呐㕹ͮ亼ㅡ坦㉰Ꮖ函Ḛᯘ繳ެ碄礗壻㛄㯖栧箊撍਼䞱毨澣ᩯ㷵೹ᴬ俪嫱摺暼䪃榮❾欄眣嬔ᅖ棪䍓䧈㼲攇⢾⊜䆬❽ᢴ緳⫛ፚ⳶㸑༚㑩䠦瘌炓⨎ڌᬬ睳࣯˵洎捑伖㓩粇ⲽ⺋❏ߤ໳ⵓṬ㍜擳緹伹刌汫縍ઁ伟㋂῜經ᦹ䭕峩ᆩแ失὚㕀烑刹৘⦱垥㙁㑫垀䕣ጨ巎䶨ᾲ⯑⳵㰔㝷㹥⌹噧ធ䕘⸋壐䇚婊ᯇ⋀䥭泗⨄䌶瘵㞞懏ዻ囡篦Վ៘ᨋᒯỺ倃㵬᱗└㍄伺㹱䚦哯㢔ⴋ⪈漯㫳䍮浗攔ㅡຢ㙅当亼璓঵杁῰狳䌮㝓瓸୛䲬ヹ叛怼粋䖨洈䭧㋝仭๽洓䍂Ⲫ㦹繛暼畘㦹ᝧᾰ琶৯筐ᔎ㎓䷥᠅䠛䮺ᚅ既㨩凘搫絍᳽纕㏓㇑㲅憚㺌濂䦾ޘ弬禙ᝧ佞䴅獸嘖㪉䒷ǩ抍旑橃樤瘓䑭ᓒ㓾᷍ഥ㹉䡷λ⺓槉篝ᮣ㮓⤆睞唀㍢垲㥑橷峑䲚旨枌壜硫壮屟猓䬭⸡㓵巪ӌӛ䨑枙᪒畍毬⛜ℍⰟ伶㯱孛盍ˀ旹㎂徽幋㷮㉔䫶厝ⵦ斅缧㒼揎於垴ᦟ㖭灮潕匈㵓⻨㈅䷆傫媀燪坤幺燳簆䟻儋正䴉ㄵ康⵿消㴟⠙ⵚ櫣揅字按玹⼭㶵棶垻䚍㗈孢奌爓Ἥ䝔㽩ᗱ癉㑡櫷綿ඃ㗨䛖庲秋宮䃝૧ᕌར⊱猚椿や洝曩Ṫ矋ṏ竘㹰ⷈ氦壕綶捿綍秤ଫ䪺稍矍㙔糼ፂ淵ቭ洊擾⦀෕㜷᬴王ᝏ叺⹬吘䷪㡩筶䙹ᶑ姓圯ᥧ⪳⯌㭔ᬐ孤溻㮵祗祸⚅庭⏖奬繻׏淝猉叞⹭峱噖哻糗ท㙗‟↻䤇ᳱ˼癏ྰử笷伎撕溴圙峚悋毌泗㛢䐗ⲿ堭羆տ旚䛭ᰑ徺炻洏擞因叓䱳㹍焚ָ榞嗛暅幊溣窍⋙༗秐淶弭䈇嘼宇⨋㠘堤看ᇌ͐狱捊ⵊ匍䘦䦽䮆৴昵弖榋ঌ≱糤浿倞廕䯆畿⧤᷺㝻岪樻䚏ᵸ㫪厕䷊㏹䦶䶾削Ȟ瞯᰾攻杄毴弈宸浵㨂擶䷽殈仮☷嬖糛濌ᓒ圞֑甪㜞婆姊⺇㸅絽帑㑛恎⇗嬑篐璕㦝扶ࣼ歎緔噯ᣪ樛ℭ㳖䈎㭸瀇㵝䞧㣊Ɨ哲睜崳妛૎嗞᫭㮮⺋㠙畖篾យ㒡䙋ᡣ㦻椊揌㬇⭼洦㏵䢆᝿⯠⷏㮍嶋☛ᴌ೷䬕⭘潫㸝硷㿼箌嶢࿪廦祁䟏揿㓦宕浠緍抮磸焜姃㚁嵡瘛Ⰿ䷗滲ᰉⱖᚙ婖⾹䤆㤂٨㦚煓爽柑盡᯴ᾞ澡崮⁝㤔槪㟗屑槛ノ炻匘㰍淬劝璗㴎笪办㫤㖢硽⚤პᝲஉ礲થ坣㌊௃⍶䤵仢澧屎崧ᅤ懦ᬱ㪃ඨ揯墡キੈ嫲Ủ䜸棟兵崬ⷱ㎒㌷♋㨮滷䠃塪浹弎ᇜ⿞⍘Ὸ瑍咮[䎍緺睔㡎檭⥏௙⇣斊ᳰ燃侶罸ߑ䎨ྸ㢨硛⌿悒㇤㯑᳀犍䂮㷾玜痴盤㰫≧ܽ㏞刓䝁啛㽃䄇慛掕㐏欄尡狛涼⟞囨⠊⼥㯝瓖ᅟ㷮䷣皰㤎榻╮⛄彠栕䱛㺣䣯ᡝ夂㏇ፊ⿡掇ូ䣇ᇧ筝㔔㿝䟶翿ⴏ掿㟾㫎翻崽哛ᮁ㎀嶟㲃泇ᱛᤓ嶫ຄ㤘曍愿㣕䈟ᰗỬ㤓瓯佘掑渂྽徑瘧娌寚☊䟞ᴘ᠓䬖妾亇ᦺ⹄ḥ纷܎ᦚ۵搀渂㋵䱎杞珞Ᏼ緙⩥挛䬾冝㧥嬸屟㮣癎彽䴌Ⱇ矟ᩅ杻⾽㽱ᶝᎻἛ〫䌆禸璓⯰⺀㦾棛߬亓৹ⶆಒ穋嗎䉙玄⏻丢涺滑䠌ᶛ秳圯ⴞ㻍拯᠊䪆⯙㚜㲕涹‽穷瘀厳澠睘硦ᑊ姍䐐湹㵑淋⤌碗᷋ᰆ彋ᦋ烯囙夌㐖暧姚纃✾掔⇫垻汈瓫簯彚笈◥⸢㺟㐧䫼㋿痰ᰇ๗㏋䗇⿨䎚Ꮓ瞁㸳♗㈍⺟෭果巇㹃惎卞㾆㐎眆㪁朓␷殑∇垀➚瓍俷粿ᜏ旽俋㸹⭻嘿䆜旡富彖猵䧏䚭䞗䬔䝙婝篋Ӿ禛㘚㭖洪疛䣏ߝ式㐛滅岽撷䋽⢜ⷳ娏庳㠳店䅟䴈ᷫ⩗㺎潷綌඘獾砇᱿⑓壧䟙嬏射㠍㮳┯屼䞛ᇻ枤屮祧䑏嵩✔嗷湋婵檽ؾ䤗㸊眬岦癣携㢙涇㫽溭㾿Ⱟ刅峷༒ិᶻㆣ徺沛夋௮ẑ㣅炧幝璐娉޲ⴟ嵧箶擟䬕䓙潔㻅掛ᓖǞ⏽㝧ᵉ畒䪿ۚ䜘㇦ṱ㼍斯廽᰾᧽垳Ḁ羧嬛揹缉㮧娿㠣檗柽۷㬘倓巏㶻䒾对̚νɜ㱳綧䛾亐ం厵݊㟣櫇ᷜ猃䗄盞ᾣ烯䱽੐䃦㝗彚罓宮䦞戅㏴庖ὦ积⶿梙气伸㻩痋精㚚ᖎ柈⼰㯃浯䃞歵獬ྦྷ㗡熅嶳࢘༓ḁ⿘筣描ᥝ㬕䐀伾巭㛓掾尩ᜟ琁帮紻繏䠽羘㨇柧Ჵ礻榧哶嚊ֱ౲㢈㸫㆕撅儽❈捫嚥繯橓ᣬ㳅㰟昸㺄㱏䘰兵✥ᶸ支䧐噗ᆞበ冸ۂ秦㎔㪑㞅摯ቦ䒳琶̌烎ֱ㪘⳩缐秸Ѽ߾❃Ⴈ嘯波቎㲫⊆撁罉缫䪽ࣘ䟭䑏⮌仂䄠䵞ⰻ⋕䌔⳸㺫㲟౽熫ஹᄉ䵷勾ે⪼ᓒ呏є੐柂坢禝Ҭሆ໪ᖑ南⺰塜恄 ʵ樠ňሤᘢ⁐ǉഠ犑猡䁋泄烒䗪ǀ༭༯穢成ᗌᴏⰵ眕䷡៎尩硷涾寙⤈寖帨絍穱狿⯛㰚䐗㳐礗放䩜䔛㯽堆筋濶Ͻ䅤堙祊绿໏匁ᬚ⢛⿆क笰ヿ媲പ㟥彶絞䮏緟༜ᨹ澩Ž緪Ͽᙱ㸑䀯徼创猷䙧梛帇៰绅㴑惗稍斔`▃綈綷䂏ß洖寏竣碿⯧ㄍ㐐憅㏆㢉縌!Ҏ叫甧䆟又⁵⾲绋͏牱ଞ瘔ɕ㾒焻睿䧞䠜尚瀆纓֏緟伟帟⍏䀝紪⋯玵⿗䲏⇾⚵滘匕ḃ秬喻睸繩ռ筿ይ棛奟Ǯ੝氛㓐䠃⏭巊似绲硎㮾损棦䂬☞㪁檁㘐⢣培䈣羞᱕維竟皕༟䧟ᷞ〝䧁ḑ㰇㐭澭墟绤ǝ窚?怸῿㇒ဢ䈙礑ࠁ秸瞴đ橏嶇㦩ហᳯ࿻ᮾ搣㦙Η昆呢㾱⼦湠㲻㭣㔣櫻勮 㺞຤̇͋牳੠⍿␨ਢూⰑ倿ম䁫缣Ŭʍ磐ࢗ曠⷟ܡ⠠尧㰕師恏忟Àů磍˿ϴ઀␠⡠㥠ᄤ堢ኦᖨ䁫攫ǅ糌޷瓀ᮀ㕈พ䗨〢✡丧䌩ႄ冝䓔ʿ竷畗攀㇟஡᜝渤耔瀵濧䁿ÿ㺢ɑ猻卷核ɀ呡ᢣ㪚䀩⼎R᫑᝾廰ʇ㯅琻氋嬏ᠡ䔝㎺㴓、停ᾦ㵈任粓欏矿䞿囘ᱡ┬ध〕搸岮翕Ô䄥ύ፟癈ᴀ㐟ᮡ忱氤㰒吷翳澿䃠ƣ粢ҠĨᦠಠୡ㥡儧බⰹᑵ゙Ą䅖Џ箌࿭̒區緰Უ㼥ᑗ搿ぐ傝²䄿絼ޟ甐Ḁ⛀羡㪢熠温昤桁炄⃇䆍Ϭ磘猰ṛ䉠䘡糼㎘䔕䦋Cឫ佯溊嵊ᢊ獘杇䃏ⓡผ吚紕䇏班矙⼶ળ⠬ܿ睞捷䬪⯡䗩漧刬䋩塊微惢ɭ篒ࡘᔨ⋀䱁檢ᜦ樨࠸䑅磐⃙ᄗϸ䉜ຘᷲ䞰摌㹣欤ԩ␽硋桟ႤԟϒҜ௨ᷮᡰ琠兣抦䨬᰽є灷䂹⅝絎Ф໘ᣈ❥ੁ啢梧唭ಅ䑒枷⃷檉籮筨୫橝习嗾扜约䘮⻇䯬Ꮐㄇ建ͪ筒෯恠⓪⛁ఝ䘙䠬ᨶ⪰⡽䂣㺀䌼ِ৔᥈㤀䞡筣ウ支䈿ᑟ澲僰䇈䍺Ӝ൐᡿峠䚁䬢䂦瀓樵塀桮僃ⅹȾ䆆౰ↈ⦴ᅡㅣ֦ℯᐲⱒ偣儓䅮䌅ؤஔᲨ␘ᶁ瑣䈧ͷ挍䑝柎ჺ∌䰩۪犯汨む啎㉢䨤ϔ刿⻸ᮭჰ溺ʠ塦痠ᒸ⫓㼞⭠刣భ☸汜羱㽕㺹䏛ކऌᑈ㐰满懢删┯฿攴墏美ĵ䋎ߴ৘ថⱀ嫁ౢ⾥፶㚭呍塦悿慔ɰ䙢晔៸Ⱀ䄁㿢⊤ªĺ恂㢔儉懞·ۚ৊⣰㆐柁竣৊掵稶ᷣ㢎㝠⋳㳐߹熿洿堉㲡䈬ᆦ᢮⠱珴Ꮯ眾幺Έ礏眥⣐Ⰴ᪁矢堚䴭ℵ硓增徂氮ͭ稡ੌᰤ─報ἢ$崪䄶瑆Ѳ焏∂䓄䝖ज᫸⸐劸᳢㼧䲨ᆥ䉐࢕䣞窣䍥ۉ଼ᑤ␨攁狢㎦⬫丹≝梕ऐ䅾䐀䘂皶付㾨朁䯣濋椮碇䏳䒈╢Ỡ᰷㤤瞙檘⃧Ⴑ䤢㺙㠓稍修硾羝ǉ砾Ⴟ焆沄⒠䮁䒢ᡤ၄夵汏҅傠ᇃ䎸߉ഢᚐ㰨枱䡂ત粯椳≙㡦僷懤ʰ䒵୸ᙴ㰐粱Ⅲͥᓥ夻ቒନნ戟䐈ю䑂ᒐⷨ䤱⛂摥㲨儺牪䒓₠克䏿ࡹ琂ွ妨媲噃匧৴綃੎㿆⼵⻼搳祅ୃ桄㕟ṁれ汦朑漄摁⧒ダ庂㢪䜕൒ᩴ㻨呸ૃ੤܆⤲㟶㑺䣷ᄺ⌺䖉ດႨ㫐淡散て㚪甸䉊ᙒࣿ児刞䠖৒᯸⻨佱ွ๤檫䴷㑓⑼Ⴖ児户ҍෂᐈ㘇㣎瞽筦庱傉忤嶹澀ȋं䖶瘸᩟䦟ݑ燝枧启Է⑇㡿⍙庂⏠嬅༻ਗ䘫࿾犜ᥛ缑卋䧳ɝἬᛍ႔態剟柂སݞ㢝ѹ㗶唈⧱J多丢紖⏃皉扏䓽㭮জṑᣑᣈ㡻格彮K緽ʝ๦៴㲈祱㑃嬥⪪฿⁁徫䤙刀拇Ս໲ᴬ㦸盱ق⎘榮娈⫳q棨绱␗֦྿梠㘝㌎├Ⱈ⵲稌ቚ硫潻懏␐ߝॐᒬ☴ੑᲂ棧嶬唵᩟җ壺内ˡ䑕࠮᤬㲨溱ㅝȚ䞕描揬ᑢ伨儢揇税ຎႼ㴈瑸啽䞦榗暂䩎瑶焜↯∯夫ஸᷣ帷ᴌ喂ե⮂㬴⹅汦ᤆ椈挑䟰ட樬⿸嶑གྷ䭤䦩ܿ≊䲎棽໔掁䬔ฬῷ増ȁ眂䧥Ỗઆ᯼とᮛ冭ⵂ䑀皚ᖴ㝘䭼ᓢ᭐垭⊬⹚恵ÿ愵揊䞏໎ᮈ⩰妁䝣ߤ璭㔻ၝ埈䄊㈍扏䗛㝪ᣬ☠徑䯝৥༪′㱔㱣澔ĳ搉䒟ড়ጔ㺀纲冂䙩ప⼴㉛咜⃕煘∨抏ഖᖈ₸琩⊂ၧ恩䌾機摥ᤚথ挠═䤺ዢⳘ毑㋈捧垭挶慘㡤ლ凕揼䛠䨮ᕸ⇀澱犃ᵦ⦫⸹ూᲄ坞ㇱ挕寑ฎᢢ♟㢁ӂ⒛⺬܅⑂㞥烮熧⌬╝මᠡ屨怑湢ౄ嘩ࢺ䙕ੋӐॾ挼Ґ乂ጢ㒨䪩潂武憭嘱橐撌℗এ͜Ⓑ༑Ṃ㩤䱈⤳䱄Ჭ䢾рቢ检䦡拁䛈䩤ᒈ࿨就ⷂ⟧㑪䨋兛垺⣋燂㱬░୑ᖷ先箑擂䑄㎬咲ቇeә焵㳹Ғஆ揇䃘妡拃彧窪確┧扲䤜懥̀✶૩ᗢ㧈伩㔲籅੬⌰᥋瑬䣄䤩ኦ䟁हᝈՄ梩㒳㹅⴪䲿⩉⊐⓼䧁ቱ䯍ࡒᠴ➯ᢑᶼዘ⩫㼹左ᱨ猧ủ抻ԬขḼ㇄䷱ᣣ⥦Ṫ刅Ṉ四┏熴፱䡩౷挲㞰屩怳⤧䮯ಽᩀ墆┟ㄧ扢⛍ࣙḲ╰缩䴳Ʉ噮㬴᥂≥䣤䧉ዂ挌仹ᥔ㸴斑䑳㯦ন䌼♞㊞⒯ⅸ勂⟔๡ᙲ㔤撑䌌垤᦮伃၀ゟ㣲∌手㤢瑁኿墤纩䨃佅㵖ʼᙝ㒣焂䃯䐟䙢䫴ᴪ㐀䠩峢ᓇ䁩䀌牁≾碳䥙ጻ䑀佥ᣒℸ猑╳榧煯Ⲻ᥈䩾撲⥸戩⑲勾ᗊ⤴缑攲杅兯恉㥒ን撶煛⋞➨ୡᜣ䌤佉ტΛ祪ฉ祎犅䔇燗⋥◸䡑ᐝ嬠瑎ၲ⹇玨℻䕕㱥唂⧅捖⒛࡙ၤ㪴朩婳屇ή䄷ي牣チৄ傠⛊䶥ᾊ㧔⥉碲ᝤƨ毤ٛ⩭㣽⦫∻䓍઎ᘲⲸ禉㩂ᣪ湮〉䏢⽀榝㶿ᩋㅄḺ㳤䨩焢䵆䕩㒿祈➸䆒৩剥䟯೓侴㻸樞㍳剦㼩媽䵍⪎㒭⦞ቴ䔼䱱᧺⺴䦉㵂旅㵨嚾䵘⊆㓣椻Ꭿ▖ঝᩪǔ䯪牳ä♮̱㵃媖Ⓨ楧戹☴䥕ᓧ䢔条箲䞛繯⠉װ䡩椘煘ሧ䛮⇱Ḓ⫤威㔣䮩捫㶆⅛ᱧⓟ✀匽䘎䥒ᛒ⭔氉嫳ဘᅯẼ畏⪐ച⧗剂╒伕᾿䒬惩㉒῅攤漹捋窐ᄓ∉ዕ␡䧅ὼ㬔幩秢Մ㑮㊹䑔类㤟⤼劶㦗థᮧ䦸槱碤畅᭬〉凡㩺Å楄᎕㥉乳棨㶔泉樲ᕀ㪢࣬䧰⻚䙿幍Ӓ㰋ਧ擃пˑᶂ晒喪⯄が叀⡮㼐緙穓疉Ȇⲫ⍮掃䌙⣕ఋ⋿࿖慫ㄤ緍䝮䏖᯲⋷⋉䫲犣⭯㘳䵎એ甊ᦆ粤昶䤳ᱺⱬ瘩旜␚厩ຽ桒瓞䇜卣݁䠵ᄺ⒀咉ᗼ⿥嵓䘱䅍㩬唃㛉匲晞䫍ዊ㕌尉曳ἱƩ笳啘♪ᓗ⥝匙╀䶎᎗峄䰹㵓卸㾮ڳ㹊㩽礑ƪА⒯঳棶㍫㌉䁝≦枨溵楁㱯⒮渮抂憕乫᏶⹨役⩓ᓆ丑漻癄㚋咣⥢ȧ⟂卞ᅁ䁔䅺狓埦❮䤍ᵃ犌甗头䊞⛈ඬᬦ㞌瓉緓ٸ㫫㢴䭅ᙵ泪᦮匎枅䰩᭒⸤三˓㆙䗖䶾敏≮ೲ৽揜㧧೧᬴㮨恦䅲忚ᐔփൗ⚘咢㤦㈹љ压ዻ厔檜娲㯆ફㆺ奀窖擑䤹㎎斪සᖚ⽌秩ིᣇ憨ࢽॎ຅泽↉㌋⛺䠤὎↗቙䆒׆凪ᚷ᥃ຏ㒩᨝勔✥ୣᝆ⼼哾磳䩘幨焴䍔抎ӡ⥷⏰杦丙Ṝ⺼簑䊒ᥥ೮㎾旵扳尠৽㎿✓䩅၆㾀嫙ᦲᬇ凯斶क़檄岯兼猑⒑丗ᝎ㋴仩㭳爄罩㚷絞⊛㓧姇Ꮎ旈䰍ᾚ㘌羶ڳ܄ṫ䶺狹溆Ԟ䅵㍍擁䭰楮㻌僉㔂⨋㛮ឲ嵙㛄ᴇध㍹׮构჊㘼秹碓㌇⻩⮽㑁癮⳱她獫║䩹᪊㩼俙䛲岇⵮治捌桻㑡祈犣朅䳷ᨾ㴴亙晓䕆ݩ䦹ൗ๱㳧㥯ሼ⑁䶙᫆▸奙引㖅⃭垶ᡆ乤愃礠卅♘䳪ᜎ❅ព䥂刄㍩䞻὏乪㳬奣玦撯䪛᷺ヴ壙焓壅◭瞳ᝍ汼㴒ᦿ匳摀ⰾᎰ㿼䤁→䂆䓭ஹ䅳橮糜秨඄攂ഛᥟ哜拹忓埚⯩喸ݐ䅦焍᧋絿䕗䢧ᒺ㸜屮卓ྦྷ㯬箽罉窏粸⨚䐚摪▍ᆡⴼ橉燒ဵ潫恵὆Ŭ糾Ԫ␃晏䱼䲾₌怉㛲假嗯⾲ཛƂ㹼ֳ牀栏䯋ᢞ㚌吙㡓䊚眮Ꮃ⥔亚䲴׺᳠㣇࿟ᾎ㙔燙屓☆嫪䎾歔癷岫姲ઋ☐⧛᧊╨傥愒∷䁉恾᝗⹮ᔗ䧼独䘟便᭞㹢䓱繒秄暨Ѿ僈ᆉᢽ㧙猕撑Ꮍᑡ㹬庎窒々俯᮲❌瑵̚䥁∨⚍䢟ს⨜玙䀔乆ᡔ璱潋㪑洍ḩ㊛摤⺯Ꮾ㩂簥㐪⃧߫⡺ὌƏԑ՚ீᒔ⨟ᗱ♢烱ؒ䠶㣬⡰კ↊約⧀੠枩䲅ᩑ▴哹紫؆౏掴睁乴⢵ᤶ玊╻䧟ᱶ⭬䡙欲㳧レ㡰穀兰ᔆ׎௬㢛䶃ᵞ➢瞥太⬅穎pᣅㅣೖ元௠斬⻹៾⸢䄙ṓ㌵䥨⑺㵉摲抷⦹犦ជ佨允㝢楩ᨫⅧࡊ犰孂㪂笪Շો支ཻị䑴亹䠒笷曮㡿䍘晡殝缂扩竄璈⩎囬啞Ò狤咀㐏᝱1䄗ᦫ凹禙䳶᧎䥥൮罒寃稗毌୅发嵖伂終攸勖ᵏ埇⠠㣒➆睫㱹ᣃ熈Ҹ◣䊦柇䤠傩㖂煥ᄢ嬶濨᡺ᵓᲗᒼ☟浰禦䠧ᙱ⃼乁㩼圵ル旀卞扢㓉⦯ૻ杣侐嗡㯼篥廓अ偉橺働㺀抣☆ீ礵䧏᪉㓌変⪲䒦ൌ徹フٻᔙ楄䰈ᕕ䧻Ἰ⾌埅ᩪ水䀤⼱杒↘挎؊䨣ᔘ⥷ᾖ⠂梅㾪嬄⛬ᖱ桜熟僰䌀狄ݴ俌復㓂䚹愜ຶ⹌憶ݘ庑䋵楴䩸ᑑ爔囉⩂哥畳紅籈〼䣌ᦟ抨敦䮝┃䧸嚉㗄后૒⇆澩婸㱂亙ჭۣ叙䝚⠢找ℂ树窫眺ᩏ䭍ҽ亜Ⳏ↼ੇᔝ༈偞ⴢ媙ძ䬷界⹴㕐।㴞䥅䬝ᖶ⡧ᅹ∲拙┓傴杋Ẻ坟六㋏斕䫥枏䣸嵆ⴲ䈙㗫ㆷ䵎扵峉㙿沵奘䈿䔈癄冦Ⲙ䎥⤂丷佉㡻䳙煬᳧敲ఝᜡⴘ圙㺒涅丒戴⟪ɹཉ禐撷斨獠咺༢峞ㆪ悙俫竆ᅍƹፅ䚄沵敧䮻ᓳኛ渖㷒䖙仪㏅浍♻泒冝䋺㨄䫯៼ⰶᘜ㒒燎糪帅桮ɻὔঀ棷斩ૉⓡ⸲彦㸪䡥䠪劅卨Ź烎䖟㲾ᕓૠ址⾸庹࠸倥嵫㼵惉ㅲ࣑֛଄ᘚ犡曌㉗ᩥ⼂標匪䜶ፊ▰໿խ䋮㲖獡昜䰼員⚘攵瞓呶幍兴ˍ敥㋗斐䬈斀⾕ᾅ㠒吥๊ն❈橵奖ᆄዹ秾⪩ጙⵊ屎⎜暥瑉娶䋊眅ዋ䱬䪫穌⏗޾⭀宩㫲畹敋嶷䩈涴㳋㚚睌敍㉧ᕜ⯰᫮㣱ᐁ捊㕷᳋᥸╇内䬟բⰁᒩ⼬吙ⶪ怅❊₶恏᥾狑喇䫙䔰⨠ᐫ䥰嵒⛪祵儫䅷ᅊⅷ櫒ٳ㌈ᨋ䭻៩⡬哙⥒槥樫⡵哋╴瓀㥱䋌喚⩶咟䩃ᚖ㮊嗵巊ᙵ㕊⑸㫌啨岪啺ୢᒄ⼨妕⯢禅侫㱷ク嵰ዟ㖐ᣆᖡ⫚咭∊底⡈噥啊䱦牎൱ᕖᖒ䳌ৠ欲圈獻᲼㕊坑秋嫚ᛎᘀ䱕瞯碠㲋⪬䮎俜幙㛊琅⧪⟆⃍䉽⛘疗狶ᖸ勞嚕书呭㺪瓥寊籵㳈㵴僓ᚗ挟ᗐ⫵嗹ⷦ刵↺䷩㴪⚵僈ذ۞ᦂತ嘇㊲埧灜劑䢪獩㉫㜷癉楸㍉亜ᬝ湏શܚ⦒塵ⰲ悅䪊更㽊ᵻ㋈ᖎᪧᔲ⫟暑⩷ᅦ␪䞵䎋擶偍䝾櫓Ɩᬗ嗶歞圕Ⲇ僴孂䭕⣋᳆ᓬݴ❞ᖗᬗ㗜欐⠓⷇⵮⍪忕棋窅毉㮼໇ᕼᝣ天ᷬ擴ᙇ渗䝸䶹䑌ⲵ㝣㉾䋥晭䑎祪璿ڙ䬸⇎入⋑䐠䯶ˬఁᓔ沔劼㸶挅ᝥ䡴厌ⷰ㋅嚪ྷ狉歺狚ᶑ⫪㗡䩾呇⮚就➒撵Ὴ㜆᷉㙹䫍奰᪮收ୡ哉Ⱅᄭ⇌啥䳪念ᛋ୳乔ੴ≵☒櫘噋⽫ᤕ㚒縕掲ᵴ㑉捼孓ᯑ勚祅㊽噐⼞嬍㇚玵ྋ箷ެᅷ᫄΃㲺䗐歏ᖐ瞏᎙㊊ↅ妊さ⿊䝽㫖続᪷繵䯭囝⩎崝⌦氕箋㽴曯絶ǅ涙紃䖟権ᙽଖ嫅俒焵䵋维俯㩺罕湨㫑旬ᬩ坿⮁僥㊺圭礊壶㫏⃳䋓Ο⬌൶㷋囚⤺叽Ⳝ敹僳፶济䵹⻔ᑽ̔熽檋堓ག峕㿚欥⦋廡潉⩹杝ᶜ㴟祆樥柞⢞傃⴦熕滊磴光᥸慗⵱⪲㗹櫩啢⣆凣⁜疵䠋㱕剏ⱶ⻎浪଍䕙ੌ㘄⠮凭⟘妥怊┵⛊塲䁞㿃匞改⪁垆ⶏჱガ墕㔋ご㏊媷嫃᎔ଊ敜ᬬ㝤毆嬳⭺筥䴻ⱖ凉嵷硉喗甃㔫ଠᛋⱮ孭㰌㵕櫊慵᧏≷婕䵡棋ฅᰋ喓⫉囆䀚掭暋乗卍㣽⣋▍⊹䆏狴㐹⸑喈࣪内ʋ♴凋ࢻ槙⵼䒢痢૦昐椹劽∔䬭㫋䓷痉䳷㫍፾㫞䶞Ⱄ㛀浨咩⽆淕ὲ濴撊侂⧍䵬⬅ඥ஬┼椦啃㫢䉾媔瘷勈㮵勈㥫㳯▍ᯝᒈ殙墳✚亭桺㽖ɋ糼ᣌ疚暫嗔嫔㕬櫮傍㕆獵禺㹶只㋲䣅䭢ᛐᥨ婬㔝⺬初㙪䜅୪塷䡈䵹⃆卪㋍䷓⬥呰桺垣㰦亅⩺禶ẏ䪹嫟祤暰⶚毇ᙀ檢崕┦憕↻罖嚍೿䧆䖐ᚥ㘕⫌䜒滦ᝓ㵆埭ಊ奖⊏䋶ዌᆐ⽳ฏ殪㔿䭅吸Ⅺ嶭敺๖檉登⃎⎏嫋䶪ᮿ栌渎卞䬒筭㳋懵ʎ⁲ু㍳櫅䵯歹㚋ⲕ妝⓶䯍偺൷䆉杹ן䆀図㖥媒㖪漲寞⸌嫍࿒㭕榮睺䷆掖猞෱嬗ᖼ⺵吣⳦僕䧜巴⥌磱ǀ䙩䲣ⵒ樢㜶⽍圣㗶䈭傻㎵揈䓷ה⮘粲洲寓㖔温匱㫖彍佺僗㶌স淖殎✑⸌寫因傪幅取昑߬捵ⵍ渋峞粇嫲෠犝噎䮑妃Ⲫ疭੊竕⣋䭼痙㮅㛅㔶婵嚃⫽噞ㆬ漍寻捖㦌䳱秜४⚯⶜㋝㝡濦ᬧ⛶呭㭻 嚌㥷㷌狔䫟嘈⬅㚁⨛ṕ㸖維䇺惷䤍垾滄䭩ଗඛ᫑㑜⻪刧㖊愕桐璵䟈ᔁỒ侯⑭畓歡窒⪜ᣝ㞲竑繫⯴ሓ禱廔⥩ᱣㆺᑭ䚥䭖ፉ㜄⌶␊㜊昑㑹ϰ፡盼涞猏圪桼喍㿖噙⋒⇕⯋ۼ䷜䭵匢ෘ媙圝㛗᪫⫗㧥ㇻ㙄ᴎ僷㧛掚䛃Ḁ㯚㗯䴙厧⫘昍ɚ⾆㉈坶㧛㎚᛽丌歘皓⽏ᔻ⥪䲍啻⮴䞉ㇵۉ厕曟᷊ᨢ瑜氃岈冦䌍垺ॕ㦋⇳໏卾䛭渘㰝㑨沬壹㛮䙅⟻囩䒊ᑸ⇛㊑ۓ䗍㩊ᙣⲉ婫㟮䭭䩺᧗⦊״巄᝾㜚洢猊睺渙弧ⷺ弙䊺ʹ⤍惵⇟Θ䜅嵝㮻咰橄君㲦䞕⓺Ꮧ㓉盼Ϝ㞞嚲嵔ቘᖶ楣媋⥆曅珻ᥔڎ擵㷁㉵⪲ᷨ㭊盁棾ᒛ⥣ᱥ夕І⌌㗳牆浲༄ⶢᰚ瞿ྋ堺㏎乍䕋ቕ㭍䛱ㅖ源܃巀ᮺ㔊涉妗㐮䵍Ὶྗ榊㷾௟找໥巂⨰瑫䢧垗₾䖍㍺滗ྌ懴彌筩ặ巼᫾略溍堻㎂榭懺皖癎⛳㧘璖漎巓玚癑死峧㩐欽Ի➕؏欃䟖䎌看嶞ᨬ盁僋刂⺶皭抚毕⃉䋿⯜佩檭㕴竞畚檻墛㸢楕⚚਴֍㕴ᗄྖ盕䕗孭癪檧切ⴣⱝ⿓焖⪌⏽⧃ᝬ玗㴢櫜皊渶婃ⷄ壽▚渷爌毵⯏睸⻽㶧ሽ畍欯ᨗ㕚䑉᳻ᲇ㣨懲௅啬㑖啩穉疣济埛⇒歉盻ᔺㅍ坳淕箙ᜥ⸿孶擗Ⲟᨇ❎僽㙚牏᷵燇䝠竆䖙⎎砎渫冏ⴺ珽⪊攗ᦎ⟺㫑ݫ庡縆穬登滯忥▾䊝糳㻕愌៽坑கạ෋㪤㓦⣻帻⮎坽᝚䷵崋痸࿈䮔廼巣㭮癙淙塷㯞梕⳻ᵖࠋ俼῕侈绵紭㬽琢⮅嵟㨞洝䴛羖┴ϰ快煡㻃㴿⭗瘟滓壹⾾孽Ӛ巖➎壳⿚ទ᭶㆑縖盗ⵀ榟㗞泝癚䦖䷨穽揗ྏ໾縋⫵瑛僷嬲⭾睍ٺ␔㞈ⷾ῝㾄纳㶉箨撇涯ầ㷶亝定稖ᙏ^囒ē廖ϭ㫫瞣〇剃⬾矝܋䠕ࢋ淶㿛箁猔㵒簟㚴橱塠敦徕ࠛƖត巷⟑瞙圅絓⏬睑⥹呧⇶䦝甛䚖?俽悑㽽㛛㷆橬ೳ⩑律㰾琣戝〯倉㊏㏎⽤㚿痞箮㠂泳ḛ咖䢝燻砬㰎◴ໝᮄ㺶㥊稤畹䬁╌』Ӛⲉ抗ᳩ琊椡煖ட磓⦷呴爓᷌⭁戠⧈礬刐㔍廖捚件亇ᄞ䂴䜩ਲǁ佮ᐋ‡䨺樌³␧ᮅ敼嵘夒璞伳Ғݸ⊨㒡ፀݤ攻䀭ီࡱ䃊ձ敠䀃䳊ࠈধ玺䉠ೢ祩ヺӸ唵懋炚ࢠ疁祸䍡↣⾡ᡲ䯖ㄼ㙁Ǌ䁖愦済㽷峫Ǭ䆧憳ػ≪ᢝ䵘懭䍳ٍ括ᣘ㷣䤲　ⴰ罠䀠梮稬䃯汤䏄糲㥒Ⲿ史᷁乮媝狤稴⧻қֱ傜䎜䩷吱㐴廝⪊⩃ધ⪕ؒ䩷⢂〣∗౺䄼挲ỗ⍏寰ใ䍡␩◌儩启ሡ②纨Ġⅆרરራ㡃٫䊔斩剟䢁暇ℤ⌼䩨嬂᩷⻤Á瞹ⶂ䊶疨䩕廈沕⇤䢼䄱䆥乄ਸዸѹ炱绂㔹㑝ᴽ䐮洴Ċ䘽䕸⌏ᦉᣖḜ㎐綀㰽ࡒ௶ީ瞐沴䇀`ʬಌଲ㻂繘Წ椧咫䠫朥ᐵ㤌౭ൡ杔㼀勱吘武㴭欖㚌价䶶ܲ恮䙽෉Δ㥭ϱ橠⽦ဠ紺ⓡ௾䣡㑼䡰Ȓ⎚Ƞᢂ˄≮୓⏵ሻᐎ䧵ჶ❙⌹ܱຒ⾂ˌ⵸棢䊧劯埈 䒜⦂凩╸緶ঝʷ柇㯰㮃ᷔ崯ⁱ婜揮椋ཋᑙ⇏䉹䟱椵჌ଠ繘䚢⡣砋恑炸灚ൃ搹༆Ῥ㶔ᐘᴠ滁擐䰠皥墛䤄壪揬䪚⏖᪷⤆⺿ᶃ攵涭ᗰ/抌㭂䩱噃㨋ⵀ弸ᬻ夵⣪簨䁵ĈΉ梸$栩慞勦徛䬼䉑⟦ⲗ燻䇁ʐř俜㱉ㄠః䘊㩓儹㙑粄儈ё◾䅛Ⱥɐܠᨘň杧䕢䖦⢬ị夈⁠Ꭴ䞛ฝ¨า֑用☠ㅀ䬹ཹʂःℯ₡჋͢᾽ƃᶲ笕ˀ䬈攎㙞粍㶇燤ê㭱秚B㑤撩䘠㉆笘ᕂ兜塶䓯㇝ਬ⚸䵰䁠૤簩䜳ঃ揶婡煘焯䓨伍ᣒᦇ咴ᮕࣝ㓈☳ॆખ┍慒受磭䂌偩↘䳉᳂㛚ᜐʳ㠡⑬㾦祘⠭⓶䔭Ꮚ䟔俘暂㟄熠ᬳ戋汋楏Ṛ㊘桙䧙೥Š℩᪲㕀ѩ䭞᩸ẄᲸ੹ኄ僬䀠妘⛽àӞĠఠຠ᭠㱀㾥␪ḱ။ᑭ‪ࣜ䈙Ṃ〴楩偳彀㹭唉ࢧ⊏⋔⦩䃑⟼㎉ᡒゴ灮疹ፇ眘劼幞戤哵䦩ᷪᐶ䵋兊㾴癮䙃⺝䔮ᔋⵑ沛栬ጾ⅜䶹Ḫ㗰D╳櫇㕭‧啘檙唒〿ᐒ♚严ὂ㾔摉䋃ᇡ絮㒺梤᪕䔈榰᎑⚭䑭᪢㷤暉橳䆕㭭漹੒䊗㓲崠墇⾭嗴ᕔ犙⋜᧝厶ࡀŚ¥Є渠ଃⅡ䎡礡纣氷哰彚iၵරచ౲ӄृႰག䩤爩⒑⥨T㐅✯䆀ڞ秄⭳᳦䲬ହ㉒ȦK㒈³⢱㢮ᡪ掝䖏⮆ⓦ愱᜸⢨琷䁿悎ȅջ珏擌扠㱓ड㺡縣け嫸嬿恞壮做惋ᩔŀᶐް䥡嶡Ụ᭖斤澥㻚暚嚈ټᖐ甌䢡䦆窙䌐⁮璞ፒ熥㌲Ğċᵶ㚌捹囓ᶆ䒢⾢ፐമเᇔ䊩¥Ǵ֨໔ᒹ㻓Ǚۭῦ᭘㐴泽㼫㏷⟍䰰◖㯓ỹ揓≠ⅴ嶾䐵㐪ᴅ〸玧䁬桇ᩮ㊼懌ᨃ捇ࠠ怡䠣ᰠ琥䧍࢈暏പᳪ㉰洹勚 㻣朱代瞳将㎲椓璆㓢ㆾ捖窗ഐ䂜㍐ĩ䳷Ზྨḉ嶬犆ͬĿ卓⚑儞秦㏚䝒⃯ᮆ㊈ι瘠䯡⽭亹撧暏㣨灡㏢杂䉹挶㼌杞⟓⬽Ꭼ綾♗皞ⴊ燠珪晣俋Ჰੜ筹滓唇⅘ය᭒㚍ⴙ妻₶昫侒䉎㮦ә叓申⢤⮻穔ҝ糥兯玑尬祹☖㵓Ό䀫℆⫯Უ䃑嚌ˤ㧊珱杵拧ᥓ⼰ᕀᦠᴡ䧭䳩Ӧ亃⼦㧠⑹暓俠屡㲏僙尤㐶旮䯊惗↝㳸瑦எ㶸⻐征㶚೬恓䭒屬汧㝙溎㓶䐹玝暅檄ᱳ卜渹礓ඃᏯ㚼牰䚇磭࢙玉₽䆏ᧈ㯜糸䣳䦜坂抹Ὕ琡ೱ回嗗ۃౕ睻擆᪑䈾侨禳㬢㺨Ƚ供䤍塴ğ⇒栅؀ⲁ妣㩛☕ゎ䏱淁ē盭敔㫿㖹爕惧…碣玻㿖䥉᷹ࢌ厔⇦㧑۹㡃⤉匠悥櫾筦墳籺㘀ᮨዾ〰䬵䃢Ⳣࢩ㔲瞆౫砶䠱Ꮚ姹炌⃳ໝ綿歖瘣⺓堰漶牝䳛䍍协⥲傈匛㼎淅ᛳ㐲ㄣ揿㺦崌㈆Ṏ欔➍熞烯捙‭២簑暉㾲Ք〈塺斦㩻䁣榎ጋ䇅ⷵᚲ⾘᧾⁏✞羣শ榕ሉ⫰࿑℗嫡帒᭴ಂ楉㇀窘展⋛凙⩼೛㒖北秒哧ᝌ墋捙㫲猅䇝丢㝏≼瀿㦘㍾ገ⯜穾⹫㒰㾷ㄞ䉝⾶缔牽᳾⿉⃸↬㶴ᮩ⾃梯兲柦䉣癆䃮命㒮冋ᑆ䖶㎐䞏༪὾催撙冫㥛᢭િ棛ẍ䈵䖭珂ƌⲥ䷈㯸籿⎫⣒⹌括撮熅獭懨搘វⰱ䁥㇗偅䜸悶ᝏ婾峔⢲ግ旌⮏ࠂⶄ嵃嘐廲䒣䩛仴後婻⿉柝㻜ᕿ娮睲幅喟ⷞ媣ᓺ⭌⽏秽傏Ẵᗑ捾៕Ⳗ冥ߊ憙ǋ矐䛎䉺峚矣ଗ◫⮝៍ⷷ滿帵⪵損咷桇␼᳹ᦕ杧睬ͭ穳䓗氥㣒翵糝䓳䐭戽ၙ妒杖断⭜穃Ⳗ㗞旕ٕ䉊㣷爀፻㓔䶝ૹ嗎䯘ㄎ⵺墙ゲ樅炍ɶ⿊䙸῾ᦄ⾌䇽巇穅眏殹〪煖晝㧷⋶疉ၙ⦉羄痖毱䜳㦀猍㈎䟕燰ᑶ⛏፺໑㖖ዸ疼⮯ᜑ⵪溽㷐爗㳍ಷ⻌⼐໹緔嫡ૣ崺安ⶊ欹㷚煾卋෕㒶她⣓撃䫧㧎Ⱌ⛔⼒怎㶄籵瘶᭠梬㚺慖ᖓ䥴橔ᬲ围矪寱†͢䤛䙝4䟦䵡彜㔨篙瓴屖㩍Ⴚ䍛噇܌檌᛼ǰ澩Ṧ㕜撫ᬻ㱖ҭ㺹,⎊䁍ᦰ㚤氣ᩇ槤稭䘃硗印磿凙ڛ࣯ළ㨧⛇Ϡڬt擥䳃㌸⪍哸䫒焭戧䐸~ံ悰ؑ֘ϙ娨ᤡ栢怦༯䎓ྶ傗࡝ᇌ˾Ơࠕᷙ樐ⵡ椀⊸䰨暝挼傟᭞㟤污ᩒ㑇⑽㝋ᵖⵯ擿狕ኂᛡ僼叮㠒∝☵㧔棁嚻ᬰ঎峸⚧厚;灷ऎᅜ⎘䕓㻤࿤ֻ঱嚍ଥՕ刾曭ᑯ恞䂒䉅塭༆洘ុ㎃䤠㳼璫王≟䷙₡㙈涶ᾅ㛲᮵䙻ⓖ册޼⧼ᮋᛲ嵈р慅ຑ嵑㳂媍庳祦ຎ櫸䷟㐩圇䷸䣄栌⸝ƀ࢜汄ΆÖ慁竼䧕⎆Ӥ嵥宨㞔⽁᷶ᦖ楽ൈ捠ᖣഠ刧劃✈喴㍈☾浝妛ㅊ斍去竗ᦏ囹䠮殝๞ฎ僾㘮涕婛㟖攍䡻⧇劌棺緗9眆灒獺䅌Ɂᡳ㕄椽䩛С䪍㔤䨦簹ᜆද寚捝͚ᩇㆂ敐ൻ翖⺍峾Ϝ残㛤劽嬳Ė渽娋㲖爭罻⥗和斯Ꮨ➈䠺Ѭ¸矂沴 㑮楽⸐熗䔎Ჺ燒䊊⻡ᷪ㯫㚉溚䍻㛅ƽ曻䫖墣磽淞ऻ國᷀宦✲仗ḇㅎ䅽䕛䆖࡯⻼㇖ㆼ滠帅ᬤ僰ω壣㭎纍䨳Ṑ縛ޣᕛ吥⻶䑕㬻㟕œ嬌㋮爽煀Η湓䬣䇖枊໧ᶸ㭼睮治彛㖳䏽叛⯖ಏ埉⟗ஜቈᑧ⎉䆆溉彾厾櫉勻澖㺢緻嗗➑囦巠篊囟ጐؐᝈል您p㮯᤿吶ᡩ⌊冰㯁睈∍ў฾簉汈ڰᧃ⏹稯吩㴇䡱筟䆛氯岎ɞ歱礛稖ሏ癥俒ᔢ堬䣰篨⅏䄼委ෞ朤ጛⴱ瀠ລ࿙侀漌ḃ㯁㘱泫੏㞾恄㩛ᆖ掎㥉志䞗ᓤ.ࡒ眆淅奒㼞檽俛䝗⬌ǿ叒ޕ挜檚篃愻浒䘜˾缙竑Ұ䙂㯼卛ᾟ⼈㸘䂕ƒƿ徯㜮祁嘛ঔ瀍᛿Ꮡ䞚漚竜ݺ᧼ㅫ岗㴎掭䆛⥇搾㷽緞⾟漕㸔㠣䝠Ṡܠ瓾樣潓㳦渎㾤Ⲡ䄍厯槱筺兣湧幟㢎涵佛┖唚桝⟚ᮙ܇ኹݹ眬⦠㹀ġ掘㺛矖猎疬砠澃䈝П箞眠ᵷ帠签疣溧䠯奂᤾炟暝廿ά僊䞰ắ堠ോ࠶၉ၙ⁆ĊɄδરᅀʓᴡ㐎㴢㊢㐰朜₇⎼㈇澿岺㶡瓽噮ᴯ氼ⱛ䢔媅Ԝ⏵ޚີ梀ô㜖殉堛䐡᤾磾ִ爼廡ο㸨健滊ᰚ䦘Ꮔ⤛漖⠌氥⧙ஔ㼅硘®ᅉȰ㳿ㄠ๰㡧柁∌㔢刭Ķ㻺䒘ၐⅧ漋徑䨲ᒝ恈䨗慃ᄭ⒤劊<傗惓矜䍙崔箔ਠ嵗∎ᱟ࢙⎑ἔ墩㬙ྲྀ௿婀畄罃勚捠䜿㉝◞廒燦则␘㚪᰸㯟㗸Ᏸᥧᛖ浚⩚⥛ᾈ‡傇㻋瞺溧庈竱緃嵧گ冢䟺¥椃㻩緍⁰AỼ䋴๮縳惧ᬡ䢼ᅟ㣩唳㈃␐䡋໠䈬㲩ɑ籄ὧ捱␢䏻ಗ⚔Ἄ揊䜫ຶầ寤爈ᐳ廛梗㬿㧻᷐㤋Ꮍ揔㬴䀿濨㹱◩楽ᮞೱ圾嬺䥔ᔀ刂凇䟕㙪ᷜ㲴๱泸埧檯慂橙䲗ԃ৶䑜✯Ⅳ漨ٔވ৽敀൧␏᳼⸵┞凶揆䝍ྭǔ㽸甩篃匀庯Ҿ柺弬㘴Ἓ䨌偨๹ᵤ㸦㯨扽㣇掮㲾乙ᑞᔉ⺡ᐶ㠺ຒ῏⴬瘎痩涐槠栢粠悫礓$ᒐč䆧䍚ḱ䡜ᬠ⛀ᰡ၁፟粞戰䀱ာ柹䃓὞׬羺ὓ䪇䠠堢Ⱕ⏘樲⡆㐖ဵ䇫ᾀ尛㨊᳐Р䰁淮Ỻ啚Ⱞ⧧揂␀慉ᱰڄ燮璓傛䠇暣抻沙㾌䧭෈杷㜑Ϡݯ㕄熓勚楡ி䍙岕ና㧺㎩⯠ᅀ䁆㵠ఢᥓ夠ⷯ溢᭝᚜洛ᨁϜ柇丫ᳩٌ疙曄ᦇ瞱瞽繞嚜ဳ⡝㏫杭丫⋖㥡໹此➇滮㈢筛/洞⧻❟僃俹汬¼祶所㔇收沼䷾狗崌ᨗ䘼傰⿾὎㮠૙擁昷┮婃甦嶭崔⧩⇒ᝓ㞶泖㳐ҴṀ⇀⚠构佘缩〹ှ䏙ᐮㆶ䆀Ͳऺᄓ粇冁়὞嚟崁娟琇意ᅄⴖՠӄ椘㯀ᥡ檁⭟ẖጏ稕玢梊㛉拿ˠଙ狈Ჷ弱੾坦⦘ⴄⴘ䰕ᝍ俿Ṷ㤲纙簓嶇◖▾瓘ƞ紏橙㷰᝝亐嵡㰼罤愫备὏Ꮏ¡↑ᎋǥ㈙杒揈嵍墢稅缫愷䕛慾䡚梣᰷䀸䮱⟸✴癅㣜穾章ᰠ੠౽ᣙ㆜␬䔛௮៛凘嵾ٖ࿥湓爇ˏᾼ哚憐猚੄䯊㣵暄弲߲籶烫䠇㏯־哟喕䴓☀巖绷侄峲䁒穠࣫疷ፏ勢站庘̊旭⮳៕侟Ὥ㪒箹旫珧㝏恼㳟㲚吢໼ஸ箞⺰帥㸫㆞總桷ক楾哜䖗䌚ᐬ⯮┷⹹捉州Ɯឝ䞰ⷮ⥽ヾ⣀㪛䑓又9⺃᳆ς箵禫勞噏᪠㣘墕挈氹⯞៾怤嵵㹒窹滋䰇ێ㊡᫟僜ᬞ☄䯅ᜳ⼱忆㹦矵杓䃷ᵏ᥀⾡ඞ欌㘇⯧来们幙㣒煹攓糷A୿泟掓ᬙ旴厾䠻⻎尮㧺碡碓嫀⏗ࡾ汾↙䄄痬␐孯⺞屾㼆熺܋噛㆗ዼ廝綟崉⻉〪小⽩涸捶紹癩䋈䫎䉼᧚疛䜙稟珰⢤潉嶞㪺竭斋先Ҏ㖼罙㎚㜛ᘛᯒ簋⿇࿙㰌緕摝廷Ə掽㲃⧲ᜆ㧺௙柼埕崲ƶ猐ᎀⷷ攴懼㝘渥㪃缕ς᠑溘⌝尦猠ᆫ灗匣⃽૘䎒⬊ฏோ梭∕忀䑖畭柋痗䛏ᇯ凝㖖✁◥ᯙ坦湏Ὅ㭖绱瘸煗珠浿毞掘朚䷺䯺㟮瀉彵㪎箅榋痗㪎涾峟㮙嬓淯ᰏ㟞⽷Й㶄㒕棽瑧჎᡼叞䬡༚ᘜ寥ᵋำ岦㤒Ϧᅛ暧㞗㫧㊦ᾛ羝栩㰊悖湋嵛䀊熍曫嗗➏㍽䯚纜朄渙䯡瞳滽嶖㤖箥溛仛὏灾ៜᶚᜍ㸄ሎ⬷滛侏㮶穎煮䰯磎ᅁ⻠⊦笅漇縕疊ᅰ㹪К篍笛切Ώ䏿䯚⎐缜渃㯊㟆〛形䂾甝憋䏗『ϾÛ⶛⮋䷶毀࿛⸷崫㠮狝扣唻湷塜‣ℙ㬝䐌寈矛潙ᘨ縱焕睉偧㐠怡挹⊑⌕ᘇዙ༪Ἵൈ緂綵纫䚗㳎⃼૛㆞ܐ≞㮾᠅⾁峿㲥ޝ璧窷⬏剾㯛垕䜜㘏㰛矿瀚嵊ऎ矅懧䝷ਿ᛾ᢙ儓缎䏳ᮦཔ瀜㽐礆燹窛䒗庎ぼ䂟涖Ș⸏߹柇⿢潸ޱ磃碘ᰯ焾࡞咝┞刚)஠䢀ì⏀竀窝睃伸抿⩾䯻䎔∊揾ᯒྗ亜㽟㰑眙梛巗刏໿㿛Ԛ眕䐄⟱ཾ⻔令縖炕慇䐯潮憌擸唜䈺⸟➽矹὞崴纹狍睉搠䘱䊼゚➘䈈␌#朶ᾤ彘绑灝爛卯䧎ⵝ姛㔓䜞淽䯓佖溠嵯䀞獝瀧琷⇮㻿ၞ焔槰Ḋத筁溄滌秹犲ᚇ簯䠗䩉纝⶞लЩ⟗掸Ễ䱢竉耕潻愯匏䑞䓜ᴟ爘琛簆佁ὺ㻻㳙燳朇洯ᘿ᳽窝侜稛星ᯗ倞湞㹄縮粳晭汏ⱎн䒝砭༅ԝអ佢晋ʕᬬ燍正皻䥡᳝炜呐∐◲៚倘徏ᱼ縎畣旛䁯Ꮎ䅟⺚挞㨗縏➧佱 庠羙粌㐇偷㆏毾⚟猗+䰐硦⾱澹㱨級炋棷爯纱䫿㦘洖⨝㵭埡⾦拒崅㷱疽紐ⅷ⌿缮╸ព㈘市៻瞷Ṽ㹙㷑爠᧋綯䲏幜㆞疚䘀䷻㰍ᝣ⾋嵦碎猻樓拏宾狝⺛ྚ缅渐అ䣤庾㰬竱Кг僯੾䯿㖞ᶙȑ䦗ᗇ⽂ṩ㺺祼纋疷琠痯㥮Ťʫ㐾栩箨杲❛㾖翘絳澇媏朏揼▙挕ᘅ緷⟫ៃ弑㲆硅縳搫憏住兝乥Ҫ稐⸅៍⿴忞㻲秃せ歍翇皮䃝祙⅘㸇寨㏔某儀Ϳٱ爕攩咇᯾矟改唚ᘘ᯼㞻栈徱㺂绁綫灇皏亾䱝玟崖̍Ⰶ䧅瞼䃦㰭孚疳䨗圛焏Ý㊞̘縚篢࿅㩄䃐ˈ㿾窽缗曗ᬱᢜ䠤ᆧሡ᷵篗潡帮㿴綑繣溗甏恟ዜ䟜羐帀ᐁឨ俊怚㷎筅琍掗硨❠䍟㠣码咛䠀俁佮䁤耓㾁೔͔࿗䇎᱀䐢ഞ尽堢揠Ἢ㻕ᴛ㪝矈ዠ㠰纎俜•ᔭᐜሢ⡿ₒ䅔羉稖璇毃线↾᚜朣㲢甇淧倣偞濘ȉ硓繑痯僯╆溝㑣樘䑇渁冦䢒䃗Ẏ簖礧稯佛湷ҟㄜ澘䐑导枴Ὶ拂缱笅ઽ楽㜠ᔗ䡢箙溒⢝᠃巬径㹧㴞維畧椇䴿⋟槝羚⬐О㰅⿻俌㾷㿑粍秧炇罗ṟ湐急柗劇淠呞፞湋ƠޱՅ査样↿㚟悤礣眑⠙㟍澁㺣帎缶獆睏從糟塽挝Ἔ䤗Ⱳ濓ࣨế㹊㫫祥焧瘏㷞֞Μ夑縄基្怍Ἀ纤綽繷敯猿溿秝墚㘟ㆂ尅ⷈᾓ㾢嵠縙璗慔ᕧ壞䗟挛἞㼏砝倠㼻亘℟娅皝泦㜨⠠䀍㒛㬙伟ᗰ䁣࿥⾝㺸禦瀻摷䔿✎⇜凚䦞ฆ帉᮴濚愍Ĉʹ紪Ḩ̨䗢ਟ䜕匐㘎䮬㟃⺛岯㧛耛歗䵿᥾侞䄘Ě帞拮၁侦䚍䄬维㍇梇噗纏硃秞瀭椮⿲䧉恣ᾝŋ紓眹ᾯ碿პ⍝唌縕稛砍㞹ᰐ缱纄筕罓攩營᠗䪽ጧ┟尅␒䔷梿划㼌絛翓缿栏ൎ垞熜琕Ⱋ俳࿺徫庚㴲粋瑻秏弓य़╿㴞憛⪖损ᰃ⃽矚糀ۤ紸ǯ懀廟慀崞瀢倜ሠ⾭⁡㻤崛㽥Ç愨຿䬠ⷀ䰟⨒Ⱘ㐑傕࿃㽭Г㱳畱߻燀䜞᎟䉠怪瀓」咞㜮䂭ʋ碓ˏ浿祏᧞ᾟ䌟焓᎑瀍徠⾋㾰粣筑䥟捧䅯࿱ოᆼ洙ሂ䡓埽䣎应㳃翱皯氻䙟▞夝௞ଟܜ短某漱彜㶳窑缏挏损⊎䧞䨛㐛䀒䏯忬澓思缓礣砝氯䜿畾⎼媬ᮭ؜纡ẝ០撽؝ᖠဣ慁㘜ผ檝㢼ᘝ惝瘝亜䐝䊜Нଝ帝䊝ᠣ渜ᬝ䐜绽湑匜㻼᱀倠㎠䩑煝㬜搝桼㊍䰜ො䄝殜積氝ᘡ淜㌼橀䦡ᒠ㨠瑡ᮡṠㄝ敝Ⱒ咠ᰢᒠ尢⼝㤜枝ᒝ拝忝垝拜濽瞜㴝揜紝䀜̜廽䁝⶜䍝ڡ䩡⎝㸥០㾡叠瀢ᠠ㥡ಡ⨣㽼㚠䚡洼綝᪠㭅䭠ᜀ㴽ᘝ咠ฝࠣ湐厜㌜䘽皀搤㪜眙ᘡ⒠榼 ቖ䂔么ȈƈǪ縸Ţ㺭ٺ縹績㻍㸱Ǻ缄ŭᲚ繚幕干ᤁ㚜ȌƼŎ介㺔Ǔ縻㻺㛩ĢƖ⺩䘽庠偋縳昮弝庥Ɛ弘ἄ㻂Ɨ缂ž繳干Ɨ㼍ṿ纒ş繊废经㻪Ǽ㹣ṯ廒༞šơǳ㼘ĺ乄炈僘晱Ⴓ㻣ǌ倦㻓㼚绚幟㸧庅Ĭ幇໠繹ŖႽ廬Ȏᡳ䃜縯廚抻Ž曣廎练帬繿廕ļ缕Ĭ㺴ṭǙ廋⹫帥幁红缜㚜㼜渵偵缜湺ǤZŤǰďƿȁვ♺㻻㻯Ŗ纴䃩㉙₋′㻘Ş溃㼖㹐ǰq给纐ę纁乞滦偬偮䀻䁸儜滗䄉縤ƪ⹸䇹缍㻦傛監白Ǘ䃫⃩㊋Ḥ䅺ႌ༄䅾㹴䇣ṑǦ抑ǵ弃ả㚔幻ǳ縹Ɔ縩㺆ᢛǨṜ☽䁥ǦᙅŅآ䇘ἅŢ庵Ǝ繄἗繇ƭỔ㼇Ƴ庬㻡ḡ繌㻗ŏ㻁縠ĺぐ⁞漎う乞滝繘䄠䛈ǁġǻ廵۬䇋滌䇐㹴粂䅓ṓ综䆓繖႖䇫ṙ繷⛇䁝偢䅂嚝幅ۇ䁜ှ䇤»绑产ȗ㻧ƾ缒䅒ȏ绔ẞ繊䇿繗š續㺍ƺ䄽ǘ仓䁭绉䇼⁃ƒ㹣Ế䃰Ȏᢑ‸偦䆥Ẅ♣Ầ䇅䇂纗带䅈®ƺ帶䆴şṔ㚞䅰!䈖䅼䇭弆纩㼎䅆儋Ǵ䇷廼ÁၜƱ亝䇋اłǲ䅈廒䈁䄷Ǟắ㸭ǘ幷œ弑䇯㹋幪ı⚍㺞盠ŐǏŀȋ䇺䆕绥绐⼍缀ģŚ绑ȕ䈛幒扯弝䆠繱⼔ŗ㚆ᡷ䄺ၷ幩䂒䁤ူ÷曻Ș㻍ၯ序䄿䅇㺃䅧ľ绍滳䇟庑䅪䆷Ǒ䇭ū䈜纯ḯƼἃ༂纻䇃⚁ȃ่⇛傰䈍缚䂦倦䅢ṥ䅊㜝纝ǆ䆤ℤƉ繲繶㼜渨䅨䈔䅔䄸4䅖㛄䇨⃔↔䅲纷滮㻯㚀¶㻨働㼌↼ⅱ缏㻖ᚶ䆜Ṵī价廟䇼暼䇗䆹Ĭŀ廂⅏意䇼曯䆅缐⃜⚿䇜幖ၟ䇸⛢Ƈ纂Ǭ㸲Ǿ纪䇵㸫䈔㻪廡繩䆐↜溽Ĵ⇗恣ḩ繼ềǸǨↆ䇈⇮ⅺႅ䅸䄫ㄜ㺚㼔䇞㹱繹縨傴盕䅃䂢Ⅹḫ㹂⅏䇪ⅺℲ⇷⹲∗䈊⇒⅊∘皐䇊⇐纊ᚐ乴烃䅚⇵ƚ⇇Ə约⅑䄪廊䈒ǍƪļẶ⅙繕僚䇍偽㻹盯䂈亾㺱缊繯⁍ᚦǛ益ŕ䈍繕朜渶㻔⃶㺐æ㹧缒㹝℣→䃜䇦䆮⅁ႈ⇍⼒Ẉ偭∜滀⸶Ǧ䄌偱纪㻫⇋⇊㻔⇨事⇓䂈傆ၱ绞⅂缚ƨ䇡㻤付⅙䈕ฤ↣绎↋儖Ǜ僧䄲㻀ƒ纀3⇑⃆⸮㺘䈊㸥编⇳ȑǶ䅉ứ⇱℣仫ǲ∎眉⇨Ἃ䁾䅉㘧㺼䩰愲䆦扲䆠↳䇠∀⅓䅥↓䅲廦⇗㻰Kǐ⇋䄪伟㻿ຫ↠仭纈<Ⴆ䂒䃱♱織Ⅳủۛℸℙ䜜渽㻛皭眄懽∃Ś䅻䇖Ű䇰䁳䃨Ĺ繆䅎⇤↧皆伜弒Ệȁႚ㹣ⅱ縶恦悍纸令Ū♮㻢慳Ⅰ䙓∜ℴſ㻓Ʀ織㜐慸⻆缍䅜䅖Ⴆ愥ṆƢ偷籴ⅉ⇙ຶ憀䆔恖戟䅹⅒䅕ı䆲Ǔ䅀∔ấↀ↗ẘ戀㸱⛩㌁༉䇄䚀䆨䆈縩炆Ŝきᙕ∎ᣊ粨↙皰Ƣ⃃愂纁戓ⅰ湂纻ۆ㚪绗⇊给慓⇭მ䆽∎ᣐǮ㻏↾㻨瘢慢戎ᡸæ䀢懯⇮㺚䀢皒绾ↄ↞㻟⇃绚愩ĳṔ㜖憖亴愷乆廀憑⇍ႝ懶慝䅞䀾⁁ₖ廅Ṟ䈃㙳慡䅿Ⴅ㺂幙∎愦↾憈慖⻸戟引㺗Ȇℤ憍ᱣ຃Ǫ仄懗၉˄䈐予âgᚺ↏⇖õ憞癳慱纄ǝű纙懊㛅䄷⇚ņ㹳憀Ǌ๼ŁĮƛ⅏戍纞䀶Ɵ戀ᇿ憞ゖƧ䅅懻䇉䇻∔䃟ŕ憀ᅐhᇜ慓ຌ๛ገᅌ↡∁ႈ企懡愫າ㻣⇚䇩ƣ縺憇⇁憵眖䂃ⅇ䆬䆕䅽愠慒㘠ᆣ慫Ɨ䅖眉㘫懎䅅我他憱亜ᇮ懕ἇ绋慾愵㻞愥⅙庫䇆↩䇅⇄幍㺥縫⅞湄¢ⁱ繙⁂倭ℭ绔₏䁺ŀሎᡦ䁮白ื曑慀⺵䁙䀭慒懦ᅻ⇃㺖䄃㺾㸶ሙ䅿懱šⅨA⅔庁↷䆢ሉƲ↮䅋ǿ䆜ᇪ㙸挋ồ懹㺪㫖∹∐底㛺Ṡ滈繾座绅⺥渵⹁䅋懕㺷繄繽溮ἔ繠ℳ弎ṯ縹ᇱ庱䈙↿纰⇷Œᄭ㼛憅⅑Ṋĭ纬Ⴒ䁚⹙䇠傠₊ᄶ瀢ℕᅌ愰慒繟儖䁖悺䁧湖ᅩ⹩䁱縥ዃへ䅿⅙縯慈怳ᄢ㼙懗∎ⅈĺ懊縺懺憇䅬ᅐ㼁㙡ᅗ䅑⇞ᆀ憄瘻ᅁ仦ƒ⃡ᅰ庋繀帧ᆍ溹⼉滛绹渦ḧ纙溸绰湇繨懁䄾繵滵㹱䇒廥ᅞ慰ↅᆛ憒ᇥ广⃮ሆ䅳伇䄾ᄲ瓖籆Ŵ烦愤⹍弇溇ᆀ幕愧∜ᆇຨ具滻繑ᆛ纑ᆗᅣ↩ሆứᅂᇉᇈ溻懇ḻ慦ⅅᇲᆞ慅∘憵ᅏḽ懃ịᄱ㹒㛫㸪䉰兌廚扬刐冯慹繨充ڻ䁼凈冷ᆚỷማ给滦἗ᅘ兘繎愳䄷纤冏ᅥᅒǻ慵㻛愺䄶ⅵᆠ况廛带纩Ōᅜ9Ṩ㻻ᅃ慖灚兛㻷幺ǃ愍↘㺊⇿䅆冐℆全繛红冾弈繸儩ሞ廇绢ᇚℤ冸憇ń冲ᅠ㹘慟ᇪ儧憕ٓ↫ᆠለℳᆮ㼔ᅎᆨሓ㺚弁ↅ细兏偏幌児儯䇶円兓䛏癩傠䆣䇸癙克㸷ᇱሎ廑ᅮ凂凸凎兯ᅉᇫ⻏ᇼ缏ᇲƭƄ兆ℴ円↟ᆁ缎䃃㹣Ḹᅱ⚔懨益㹏恣ṁˢຊ冽慓ǽ憌䆨瘥儱⺚兆慮䅆♳凨Ṩᅦ儶凉⇍ၫ农冖刈兢冸刅兎凸纎刏帾兕兒冕冒冭兿ᇅᅍ凒ᅴ划ᆼ刔䅙䄐₾㺠䇽㹳な慞㹞⇤䃄䆿儧䇶ᄴ℻䁱兠凎ᅀ刑兒挋凚儮䇓冞ᆨĀ㇨ổ慰Ǽ冪㬐ㅉ戜凥具ᆮ凗ᇛ冞弛兵刘凧兾写⅞冿ᅲᇭ兪克䇴兼㼛㙩愨ㄴ↸ü慠ሔㄩ⻖ᅐ䅈ᇛ䄸¯⅖Ų繶ᆫↆᅮ盛䅳䀮ᄩ⸳ᆩ⺈值㈀幖䃼傢ㅈ怲ㆤガ㈀红懟凅缅绐ᇴ䆅缌㆏⇼䂈伔䇞䁚ㄵ㛮㺒䄖懌↭ۦㅞ⃐懘䅿兒繚冒䁟ǽ冗冒㈂纖㇇䃉⁝績⁓㙞滦乆ᇦ滯ǥ慅庚乯Ǿㅮ皆㼁ၦ䁻຅憏⇆㺨䄡ㆃ発㺨䇯䁖ㅁㄩ㇊㈂绁㈁愠ㅌ憵懁僇䅬䅀㆓Œ拨㈓仉儽䆆ᣥ㇨ṑㆨㆼ䩵㇈㇨縮况⁛兞帵兘㇫憘ㆵ湇優䅤㈒六刞具刅ᆍ刖ᚓᅓ๷⅙憂憺懗Ⅼ兣἟Ō㆑ự凑冺兝慒拕ㇾᅻᅰㅛᆆᡵ㈗㛼|↙凂䅛ㄱመẈ充儸内凭㆛冯ᆍㅧ儽ㄤ㈈愲ᇤ㆞兛戊䈄㇗党ᒯ刘䆭ⅰ湱繭憘ᄨ则㼊㺖糳㇏兂繹ㅛ䆟愰ᅟㄬ慻ⅆ㸡ⅱ纮䙟党㹩ㇵ繵⛜↠㆟⅌䆋ᅒ㚚㹼⇋ㅀ愼ᇤวㅛ㻓䃞䃚亜⚛ㆨỤ燄熉溈ㄭㅙ滾幁倷ㅩᄠ⇯ᆳ䇕兽ㄸ憂ᄯ㸼無兏㈟ᆊㅘᙜ㈙ႜㅼㆷໞㇰ䆏军䅯⇛䄴庑憔ㅆR䃑4憙ㆬᆃ凬ᄫ亴爖付煬弋ㄦ凖糮籴爛ᇮ粂僖Ȅ熼䪚爞䀴䃖ƻ兇ㇻ冇ㄬ燸ㆷ㆘凷ㄲ⺽ㆥᇽ㈇兄㆝ㆄ㈗š冴ㄨ∜漂熟冀爜滖ㄺ幠ㅑ儥㈚憷䇤燦熻ᆘ燑↼ᇿ䇑熶燨Ἃ皴໧ᅂ䆪㬉燴爕ㄾ庭㆖熰滧繬熲凕⻌燎焾懼燄儷刄凾焵ᇏㄢ㹏悚ㅓ䂕亂纒繬偶亚ㅼ偶㇆ᅢ燲㇍ᇞ㆑ㆡ煲爀熘Ǫ燡ⅱ煺兔㙙燠懺燰内ㅖၙ燪㛨皻⅋刅ṋ煻䂧ㅢ廧㈈ㄥ熸㈇ㄮ煅爎凹↾冼燲廿ᇵ熾煯ㄩ䄣ㅗ农熵曼㸯焹縷ჼ㹏焨ሖᆌㆂ㈁爈煶䆸煔㜐K↻爑熓燌出㘻熧ሜ䇜მ癧ᇋ繹熼䫮ヰ৙爖则熔爑ᆧ燘凬燵兗ㆇ爕凗ㅻ懝ㇷ燫䅞焴ㅺ♯爃ຄठ䚏爃๴এ㡸䇼㈃ȏㅼ愿燃煃儢↳煫㇘๰৽仠७弓燆慆♼़兀½平ㆋ爋橂ঠ䇶燛燈৮刈ल凧燎愹庌熎煵燞冦↕熣㈜㛛䈍㜜燼ドṲ჎Ȋ㻁䀿戜溠僒绌ग़懊熟煒戲ो㹣战燅ųㅪ瑙₾䀾₹.䁓㛆燪ᑎॼȎ਄⹲৔煗ᅂ儧燥焸৅燥㻲冘৤凊य㈊৯㇤৏㆑⺪繭煊繍爎紜㸽熍๊绽煂熁燄⸶㆚煟㚃焬ᄳ爔刃绳熬于ा৳冰㆜ও冨^ॵ৷ヮॖĕ繾ै✗慨ॻ儸㇡ਖ燁਒ধ兇爘ㅘই刓䄤প刑ਕ熜爉ㆤ癙䁎䁙䅟䃞ㆺㅡ爁გ傱㘶ोᅶब凳燍ड़ৣ慩焭৛षຩ།৚抚ຕ㇨৅创熝यᅧ熣পে煤刂ᄷ熊ॄ儺গ爍冦䄜煨ペǬल㹿焻Ӓ儈儒慆Ɔ8⅟煢ℭ䅒指ॺ燜ীॖᄉ໙⚩⻵㇪ᓨ䤷৽ছ燝॥燗ঁपॲ兪व爋慑ढ़ㅕ燄ㆳ঺৊䙱昨傮ㆌჲ㇫ሙㆅৢ⅒抈䧐䨛ম帲ㆰ憝簧⃇ঐ繼䥽ॖ煝ਔ燸䨂儧冘縯ৣ९ঝ漗ㅄ䥷焳ॗ營ᄿज़㙔ਂø↭۪䧞䃊䤰䧁⇀ㄲ璕ሒẛम।⺜䥳㘻纐先䥈⛫纆䨈䤢䦸䥢䥆Ṙ䤣ং䨘䦯৒刎熃ৄ䥾爄䦪䥉䈞燾ㅨ⇛僲㇫ग़㼐ᄬㆈ燃刟⇶ष㛆䤰儦䦩煸ự䤰ॆ䤠䅚℆䧗㘴䄌刜䧲ॡখ䦂况具ㅣ৸ল䨇熷减ॵ爏ड戅⇞䥠Ʃ懀ᆿ熏⇅戏燥ਓ㈌ळ冀㈉䥈凌䦦䦪㨿倹䥪瑆糉䦆ᤝ䥷温‡⚙㚘ࡆၜ暀癛曪ǽ᳆ເĝ䧣䛍⁯೻䜗朎䁴㡉暬䥰䦢瑣䤫燍ᄝ䧮ॶຄ爖库慯癧䤲嚲䁈g惲⁃䦀䨌倳䥗晑․ᅩ⁁䁦眇䚗暙䙤䃳䧪䜖ᙟ⛽ᱍ䥖䅹乛䚫☻ㆫ爇䥪瑳䁍亴癜䥖ၰ⧹⹪盅癏䥐䤩✇䜐⤰¨⥷䨍⃒嚄曼䂠⦓♈惰⧀⤦儸⤲盙⛨ₜ凐⧍Ⴔ⥚湢康䥧悐恟䤺冚慳熉⛔⥄⤧़⥪瓀ॲ⛜⤯ໄ晓䤮๧㘣䁾丣㙱ံ♀\"⨜঎䁪瑺ႜ⥅ت⦖光⁂僵ၩ₴绡๧惱⁺盽䘰盢㛨໧朓䨄çԂ朑ᩑ竟㪟≠عɨ଑ᤑ礝ゴ᛽㛅ʏ僑㚄䛺㻪竀䙪ᘱ䥲㘹交⧪⧒⥺ᄒ⤪⧴⧝䘷৊⤨僸:⧉Ṇ䃶ᚻ曀僓䀼ᄑđ九偳䧄曛橣並⥧㙦⧧櫳傚ᑫ䧱竴ۑ稪犦檖⦗䠮⧕䀲n⧶籎⦆也乓ࣷ䩃摾⤸煞⦭亞⨞⨕চᑪ琠Dǩᬰỉド刀ࣉ䍖䵉编商ൎӉ㠠Ⓣ旀忠ኆḊ൚⪱慖֞偆⚆嚦ဠỉ糉溦嗢䠰⒊Ш瘖Ḱ᳠砖搪浢娰碸⻉⬘劢制ῠ᭺榦ࢮۉ૴ᜆ䰖彉繆㗉义瘊ỉ▔ ž哶䡏咡哕ᓨ咸1咸哑唘咬d唄咹哗匿撪㌥唐䡅哠ጵ唉桏哙ጶ⭍攘㭇哉ᓿ哝擤O唑〈⌰哤Y⍲箛ダࡳĽᔞ᭐W悚罦᎗౅咨磅⌶ᔑ検䠹~垇哢㓷哉᎖㓜㔜㒳擰䤚掖㓋眲㓌⡑哵⍪㔊㓘㔚䊈䡅眦㒶攆㓶㓉ᓢ㓙⍹ᓥ㔄པܰ哕㒩⭵⎏ၒ➊㎁ᮏၱ䥑䂟匢Ć䡎᥃㔃孽ᓄ䢁〶ܡ࠯⡚昽㔃⍋䑳⎌䊀捣沋㹰捠␷⁰恝㍈ଡ岟䐽㓇㮋㍧⍇桞堣ƙQଡ଼䴨䁍絟၆䚍‬倭㰣ₛ㸳 匩獖䬦獸䀺⁙ୖମ塣⾘႙朰啈甐挭塠掂尨࡮᥀̸ࠧ桤瓹䜴瓽ፔ瓎䣿桬甌璶୼甄ဲ炧ⶂ甜䙆哿磉ᭇ㭅孔卭㓔梻࡭㒱玕匰䣸ㄅઁ獲卨䣂传息Òፉ栯ၡᶄ䂂杰㍓K傒㓯攜悍璻୵⍁怬桮孰ႊၪ䁤㓳獛敿ധ唘㬥瓁瓡㩹璮㒲䍧璬ἷㅥᓥᶗ䅋睵⍶⢘ℰጤ㔅ݞ_甌唆ᒶ撴㬡椇哯甌㓞ⅼ厖!0哘್㓓ㄿ璿㹟瓀ጠ೯ဠᎃ獰ഐഁ݉ᓤೱ瓶䡤ಬὊ䐰哲㠩❣䡭2䡡㍓ㄹ筨䁊䀳甘`⠩䀫倬ട匰ݴ\\倽娹筏瀠䡀⡐ᴠͮΉ䴠㵹䵌ᵅ紩⑫哾Ų㠳㹫㺖恌倩F೛4Kᡞ瓨┘㬫灢ᔒೢೈ停偣撠怪₏咦䒠厍༪഍玊ು㾓㒫傑ᓉᭈࡔ厞弳഍ಧಣ೅㩊┍ἰ哗ಲ箙瓁ᔓഞᬧ㓪䁲䢁ᮁ㽉㔃ᓯഃ䈧㔔䙒瓓⌡屛粗㓀ᡞ塏㓓恨ସ憂沟㓜怱⡚〩璼ɐ瓙ᡂ甈璾嵘甉䱺瓣炚瓦ヿ梔甆瓤獌璼瓸䁜瓮瓢瓲甾瓶浇㒇㓢堪瓢䴊瓠怲䴄瓴瓪䲩6瓺䴚䲢璡坖ᖆ䴆猶擫灛ೡ㩐䴍೐䴎唛፾㔉璴ፎ咷᎜༫ថ唊䡸咹⭽㾟总㓕咢倭哽ͺ㴨ᴻᓯᕲ員墒咠恪唟ᮇᔝ㡷ᔚ哤䘬傄卮愶恄氡፽ご厞唌㓵䲡䉼卵䳥䳉甛㼵䴌匫౲笭䳡响䴉⬸偽䴃ᓿ䳳ᒡೝͳ䳬ᅻᔉ䲛ᓓ㡧ᓻ䴊唛䳺哚杧䴕劇䳰㌧擲璙栱ᎇ唏䳹ᒠⳟ䴐䠯哠ⳬ磳攅੺Ⳑ⳨䢨ⴟ咱悒㓸Ⲽ哬䢘ⳃ䳊͈⤺ͬ㆓䳔Ⳓ咬Ⲫ哊哇栺唐❗ᓅ嬣噢ⳏፍ恗䴔㰯䴏ご卌㓹ᓆⴄེⳚ⳸ҦⲴፍⴆⴕ䴇㝭䳯瀮⳸䃝䳊⍗‾Ⳛ晓ᓍ啡೛ͳ䬱Ⳁᡬⳙ⁛䲮⠧䴒⍇䳸㝂ⲥⲲⴔ匡䊇哕ⴚ䔝ⴄ༠#ᓴߴ哴ࢌ憬墌䒌和橈殷s㬛௻⤠㖬筇ᖃ₀ಌ撌吔抽⚌和勚㵠ᦠᦠ㉻ᇨ২䨳ƌ册䔨⺳ሠ◈಻㦌媛㚬嶌續权㌕ঌ尤犪݃ᅀჳ㈠ૌ䓚ތ剧ᠴ歨ތ厌牠◐悰ᐠ㬔䮌烐⻌滑݃ऌ侰ᤌ䔌䠠ឌ瀠ྌ噮ⴌ椌䞰⌌涃Ǥ笌紌朌爯ⴌ䮇ؠԌ穃⮌甌妬∌癷㈌枌喌瞌涌橠㉠ሌ圌籃Ⲵ昌炠㬔焌劄਌䛳ᨌ彔箌䐌堌丌祬什⬌啞ⴌ怼羌䇈砼答ࠌ湳㠼䚯㡧㼌攌榌䴌䀼䈼䊃⌌猌格佨㰼粃ᜠ琌彋Ⰼ娼帼缌續窃ㆌ唌怌妌礼斌瀼戠ඌ䴻㟃㶌癔匼勚᳀㙠㮀㽨ؠ㲨⊨㈼完䨳㬼朼炠༼值用Ḍ䴻₼䰘ゼ䊨㌼沴撼圼䢼嬼冠è੮Ề尠ࢼ弼稌䶨᳀㊼簠⪼搠ࠐڼ匌渌䬌䲻ຼ䪼焛Ƽ窼䲼搼䇤禼庼於夳⊼湳㶼疼漼樌攼独滑⮼冼嘼妼溼宼沼絤侼䲼勚⚔䔼䨼妬㡼洼墼侳೑㑼惃₇⊽㡼塼䑼缼滑≠⢼毀ᱼ䓚♼涼笕♼勚⵬婼嚼歨ㅼ䱼毀㥔䳑㥼扼籄奼宔笫⹳㱠ॼ唼滑㍼䕼盬䱰㕼偼琸獼勚ੰ㫔倌枼灌滑ü噼疌弰಻᣼繼咳᣼櫳㓼䞼摼䶨ಠ㓼熼崼䌼䳑ૼ眰ོ䄌禬᳼䫯ᨠ୼垼䐀懼䝼汐᳀Ԡཀᕠ㔬崠ᕠ⚠̬䥨⌠२᱐➨仼滘懼勚ᱠᾧⱠჀg⚼歼妬៼扠࿼忼嫼墼嚨㎌䠠ᆠᅀ፠ᅀ ࢱၒ㦵偛⹨V‱့䁱၆‱ဠ4䢰ৣ䢰˖␠àࢰᴣ䫰Ӡࢰᒰࢰ ᅨ䠦㐤4ཏᝄ.倨䠠-⑨ߨѨࡆ扆摨่ೃŎ䐯ሯ᜗႑၏ᰗᜦᄍ瀓棗ặṶṏᕮ׻ᐇ掳䱸ొѨӖ枣὿楚ಘѨΆሠӎ瀂ྑ溄暘ǴѨೣᥤټ枢ࡎ槻᤼摨ࠨ櫐柧摒࢑捏ᑏờⳭ揓敖懘Ȩᄆа᥏᩷ጦᜏᗱ敘аᘯᕯ䶯ᮘѨ༰ܠ?ᘂൌરࠣᖈ؂ૐ涯ᎄᖈ¿ ર௑ᖈπ4摨ʀ਽ரΈ௧ሠܯᤸ߯ᖳ䛂݄༏‏ᤏᕄ橿ᕨࠏ᳏欏ᙿᑞ悘ဗᲗᎂൿረ჏栿Ᏺి Ӹਿḿᮀ௿ᬿᴠଐሠിᓪဂܿᎯᮜӖ沿᫐檿᪲Ŷ潯ဴ様Ĵֿፐ棌ቯឿῘǟᖈࡿᐴ懟តቿᰏᇿᷛᖣ沟ὰ䓎䆾ᏋုẶ檃ᕶ殐ᣡ抁泀ᳰ栥ᕁ攆楿ᏪᲣ撐溊ስḟጛ橾椑潉ᑡཬይႆ浑፠ˊ慻ȥ淿怤俓᠟ḈǈȈϢਜඈߤཱུዋᕗ月ࢠ傔瀖ઠ喘ຠ喈ரшʀǯᖠ嶵掠加孑渤ฌர˰ѻᙠ咠宠啠垮掝ጱ期ᨊ༠南ᐹ沐星ᤀᰟᤀᡅᡱ搠傡ᘥ楐Ḡ层؃؛ഠ徑潅ܠ叠僠兠崪ঊ`嶈ঠ崂๠岠哀嚠幨捠屠婠廀壠奠廬枮桠坠傠净哠岀姙ᗑᚻᷪ毐瀂ટᙉ敗澻ៀ境ᑠ剠垟ᵄྻ氠崡ᨠ夆滺ᬥ椠啀剎ดछ݀廴Ⴠ姀厖ව嵠嗲ۀ唺ࢀ嗀徠叀塠嬀夰妀喂፠嚀庰咀妰嫠刵滠嗂ༀ凯ᗠ壇Ɒ傛 弝᧩⭠庀਀宐᐀婀嘠倰傥搰喧ീ寘ذ冋Ẍཀ傀壀崰岰嬰嫀儔ΰ咰哏桐幰剐噠ೠ富Ͱ彠寰唰廤൐嫃᷉ᴤ懩昧ᥰ孷჻ 冱敾հ峂䚮֝昮淂一剀廼晀峰儠冝ᾗ佐冰婎ᯌúʭᨨ櫙ᶁ愜撼װ䦀ǻᙕỘȰ⏬撘折枊̪ǐ槄ࡏ䉠পમ月ఈਜ෨ਰ෴ݲᏤ扠ଘŴীİǨלè椎Ћ撘ऺڍ䣳䨨坤ଈਠन圡懴ӄ柿昐嘇漠لҨ动坠ڨ帅ন円ଟᛐ嘿ੰ姩⚮ӎ䃺ߐ劤槨塀嵤敥䊐塁᠀僾ደ喐姍䎐宰垐劜ஊऐ壺朔毝Ꮱ托ܢ໨槨昐孴慤朔栐坼憴પШ幥䞨吖愨唨娰̨嘄Ũ储尀ᒠನ媨希ࠐ揲֨希Ψ刨囅ႈ塨寡橂੨屬朔木卲ຈ嵨嶈庨呺è峼暭ᛠ峨凹挠夀剰掾ழ揈全೐旨富⬸媳栨怠嚵Ῠ幾惰嚐哰帍椠忓᥎่崪Ӑ妺ঌ͈嗘旡毘次朐嘭ਐ儔曈唙῅ಘ旈儈婪ை宨崈帨嬈尴ᲈ嬨嚈啨妈卨坨守娊ྈ嬤փ䛸嘨偨吨月剨冔Ṩ弨埸嬬X厈啡и峐异ၰ嘸婥拸圸姐戟ᬵ淘岸嫍ᖃ䂸嚃ڍ䢐嚸嘀冸媐呈幀宸嗰卵x啐喀啈剸僵ٸ彈厁樜ӈ刐勈學吐噕ᧈ廤א橘廈Ϙ尨埒࿈凸啘嗸劈囚௸墨忸怈彨垈功椈儤廸奘周嘆⍘器儔漤冈壘咤员埜永厀忑溻Ᏺژ姐嶭ះ䮴殶̡ᱰḏὤ娀巸恈删庐厸徢ἠࣿᢨ⧀փᓨ兤厤䕮स咦኎сႭǍᡳસ光⍙ᛤ尀凤凰ម峬淥๘徨师֤嗄ȹ̇昦ݛ౤变ඨ婪Εᗣᔈ兘廄咈嬤婤殤忧∤壃梧ᤴʄ囄墈剘ನ嗄帱楕߄剘巫䶒០त妤娜ȤϠ܄寄勘劤傄夽ⴔૄ匈崤咼ྐ੐д儔栂ཱུᰴ冨娴峸忔ᯄĄ唴凄喍ᬄ叄妇Ȅ媤婪ཱ̚恔঴唤凄哒࠴垴媿t嘴凛ᾄ庤媄唄偢ܴ叄嬬⸈奨富୴嚴姕ऴ年寡淴մ唙᳘労屘塴咒旹柈冤嚄剘ૻᑔ弄刴噔嘴嵐寫ᙤ伳ॢ槠ೠ姠ŀஜ࿈౦໪ɠܢ湤ऺ෴徰嫐塄嗘尐䉄姩⏞丶ፙວᑀኘ噝ᾔ剧ᵌൄ嗸歄喘塈僄寕擄嫕ዄ噴堄傲ழ屔倸坊૘判咄僴各嵔峴区᷸厤娈噌⎄儔儌ࠬ協忸刬僔婔剤嚴嚱ߴ听厥ὔ岴堸媴判弐⁬冬噌଴屬傴偐嶷፴壔宬判尝ᥬ圬厴嫴娬岤哔嚴屴幨曬姸嬂ᖬ剬帬噬匪ུ啔哴塌墠ౌ౬廴寸嗴哬忄叴嶽L崴峳䱌徴哌娄媪ဂ曌凄坔巄嗬巴判勔嶋ᮢ洬൓ǔ弈⩎ᷔ寔完寠⚌沔剔婬召嚔壩⡰埑બ嵌ඔ峂䞪Ќ咘忒榨᥄尼怂༔奣ᰙ᱀帔嶸壄婈厪๵࿌寡槌壬厬峌夬嘐洬典ବ嵌崨巴঄咬嘨抬嬔奌处嵌匄姬嶬圌峬嘄婼喴怄劼岈䊌兑ℴ庬圬啰ͬ和召楞Ҵ嗌嚼双嶦ણᒼ崄岲ॼ剌嶼噌媪߬婴壴噼廌奴嗼幜呶捼媪Ō屜勴坌屿䃌嬌婌召厄嫌囼嵌巎歬媼嵼庼崺楔廜墠ࢌ弴媜寜勜娚▀嫔徴仔兵᧔岀垌墈ߔ喠ऌ咔儷䪔偄巪柰愀匛άᰢ吼娝ᨼ唣ᄼ巜攼坄声怀姤凣ᗑ֜嵄ʜ哼巌幔唬坼忴匤徼刈夥䱼儌ᚬ孜彼崄倴壜埼嚜停嘼厢塬嫨棼咄䳼婹⫼婢客匴兢宜嚔揼忬啢徜府埖ќ墜廌凬庢哢妢嘴嵜奘匬啌彜壢叜兜埜幌埛ᖼ射啬孌壜彌彘壌忼幔寴层凄岜奢垜壂儜兔嶜֜厜嵴冢寂峔唜庌唧䠮ଜ嶓Ἔ岂᨜帜匔梔崌怜兂囘场Ẕ吢堥⏱浤孅ዢ婿䌸塜廍擓቗᪘夲坥ᾨ捄圢嘔廤嬼尔弼劢傂岼噜埢媂偂墄妼坢啬垼墬塢希剼喜兼噂僂峜垲孢喜姢嶂幂宂嚴公妲壈姼嗢匴Ϣ偔β卲卢嫬囲妈婜啲嘬宲卢啂塲圬僜姲嵲儬峂姘ٛᥒ嵌凂吴嗂合噕橒埲埂傜团形咂卒姒坒富妜塒嶜勒売孒奜夜喂ᴜ尜䴂尚ଂ完删ϔ嘜儌嗘؂坿䌌墒媴刌吉斳䡂壟᠌劤怪册ᑴ孴戋ᨼ兒庘墲墬༢喸墢圼岢倬寒啬嚢岂厂嵢喢偲喜屲媹歘寮䑢垄哒剂僲岌専勬屧ི彂帒哂嘲勵捂坜凄凼婪巼墴寢劂嗒嘴偒努廬屒庪哲妪奂帪卜僪噢呌嶲凪咒婪ۜ媒庒巘ל巂妒孪岚汪墂塔忪哊嚂埌媒喂噪峲媌徂寲⎋ធ喌圜厌喠༂園各Ԍ娒吂峲尒劰栲嬘᱊哖搪墸嘪剴喏濂ᵊ勂境᫜尊崪刔咲崑榸厘冐兀咪嗩ઢ嵪巬嚂嶢厪催垪善岬噲屢嫂厼剪区峢垐汍᪒勪哜啊帴僤઒峪壢围潬啼忢忲呂只幼埪傒嬺孲兒厪喺幪归岮扢婊廢卌屌囒姴姊孲忂孺廌忒冒卪嗊劒屚傌坊奺噒幔嚌咊册嘘ઊ匂床圠ঊ忔弒厊兀ؒ壺很儊厡瀒吊僒嚰ᜊ嬲庆ኚ徰ប
... [45305 more characters cut, run the example to see the whole response]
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
{"type":"hello","clientName":"client-0","versions":{"flowr":"2.17.17","r":"4.6.2","engine":"r-shell"}}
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
{"type":"response-file-analysis","format":"json","id":"1","results":{"parse":{"files":[{"parsed":"[1,1,1,6,7,0,\"expr\",false,\"x <- 1\"],[1,1,1,1,1,3,\"SYMBOL\",true,\"x\"],[1,1,1,1,3,7,\"expr\",false,\"x\"],[1,3,1,4,2,7,\"LEFT_ASSIGN\",true,\"<-\"],[1,6,1,6,4,5,\"NUM_CONST\",true,\"1\"],[1,6,1,6,5,7,\"expr\",false,\"1\"],[2,1,2,5,16,0,\"expr\",false,\"x + 1\"],[2,1,2,1,10,12,\"SYMBOL\",true,\"x\"],[2,1,2,1,12,16,\"expr\",false,\"x\"],[2,3,2,3,11,16,\"'+'\",true,\"+\"],[2,5,2,5,13,14,\"NUM_CONST\",true,\"1\"],[2,5,2,5,14,16,\"expr\",false,\"1\"]","filePath":"/tmp/tmp-3776841-KIs4DTH1gjpt-.R"}],".meta":{}},"normalize":{"ast":{"type":"RProject","files":[{"root":{"type":"RExpressionList","children":[{"type":"RBinaryOp","location":[1,3,1,4],"lhs":{"type":"RSymbol","location":[1,1,1,1],"content":"x","lexeme":"x","info":{"fullRange":[1,1,1,1],"adToks":[],"id":0,"parent":2,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-3776841-KIs4DTH1gjpt-.R"}},"rhs":{"location":[1,6,1,6],"lexeme":"1","info":{"fullRange":[1,6,1,6],"adToks":[],"id":1,"parent":2,"role":"bin-r","index":1,"nest":0,"file":"/tmp/tmp-3776841-KIs4DTH1gjpt-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"operator":"<-","lexeme":"<-","info":{"fullRange":[1,1,1,6],"adToks":[],"id":2,"parent":6,"nest":0,"file":"/tmp/tmp-3776841-KIs4DTH1gjpt-.R","index":0,"role":"el-c"}},{"type":"RBinaryOp","location":[2,3,2,3],"lhs":{"type":"RSymbol","location":[2,1,2,1],"content":"x","lexeme":"x","info":{"fullRange":[2,1,2,1],"adToks":[],"id":3,"parent":5,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-3776841-KIs4DTH1gjpt-.R"}},"rhs":{"location":[2,5,2,5],"lexeme":"1","info":{"fullRange":[2,5,2,5],"adToks":[],"id":4,"parent":5,"role":"bin-r","index":1,"nest":0,"file":"/tmp/tmp-3776841-KIs4DTH1gjpt-.R"},"type":"RNumber","content":{"num":1,"complexNumber":false,"markedAsInt":false}},"operator":"+","lexeme":"+","info":{"fullRange":[2,1,2,5],"adToks":[],"id":5,"parent":6,"nest":0,"file":"/tmp/tmp-3776841-KIs4DTH1gjpt-.R","index":1,"role":"el-c"}}],"info":{"adToks":[],"id":6,"nest":0,"file":"/tmp/tmp-3776841-KIs4DTH1gjpt-.R","role":"root","index":0}},"filePath":"/tmp/tmp-3776841-KIs4DTH1gjpt-.R"}],"info":{"id":7}},".meta":{}},"dataflow":{"unknownReferences":[],"in":[{"nodeId":2,"name":"<-","type":2},{"nodeId":5,"name":"+","type":2}],"out":[{"nodeId":0,"name":"x","type":4,"definedAt":2,"value":[1]}],"environment":{"level":0,"current":{"id":1177,"parent":"<BuiltInEnvironment>","memory":[["x",[{"nodeId":0,"name":"x","type":4,"definedAt":2,"value":[1]}]],["#sink:output",[{"nodeId":5,"name":"#sink:output","type":4,"definedAt":5,"cds":[]}]]],"globalEnv":true}},"graph":{"rootVertices":[1,0,2,3,4,5],"vertexInformation":[[1,{"tag":"value","id":1}],[0,{"tag":"vdef","id":0,"source":[1]}],[2,{"tag":"fcall","id":2,"name":"<-","onlyBuiltin":true,"args":[{"nodeId":0,"type":32},{"nodeId":1,"type":32}],"origin":["builtin:assign"]}],[3,{"tag":"use","id":3}],[4,{"tag":"value","id":4}],[5,{"tag":"fcall","id":5,"name":"+","onlyBuiltin":true,"args":[{"nodeId":3,"type":32},{"nodeId":4,"type":32}],"origin":["builtin:d"]}]],"edgeInformation":[[2,[[1,{"types":65}],[0,{"types":72}],["built-in:<-",{"types":5}],[3,{"types":4096}]]],[1,[[0,{"types":4096}]]],[0,[[2,{"types":4098}],[1,{"types":2}]]],[5,[[3,{"types":65}],[4,{"types":65}],["built-in:+",{"types":5}]]],[3,[[0,{"types":1}],[4,{"types":4096}]]],[4,[[5,{"types":4096}]]]],"_unknownSideEffects":[],"_ambientAccess":[[5,{"reads":["#options","#sink"],"writes":["#sink:output"],"assumed":[],"local":[],"kills":[]}]]},"entryPoint":2,"cfgEntry":1,"exitPoints":[{"type":0,"nodeId":5}],"hooks":[],".meta":{}}}}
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
{"type":"response-slice","id":"2","results":{"slice":{"timesHitThreshold":0,"result":[3,0,2,1],"slicedFor":[3,3],"freeNames":[],".meta":{}},"reconstruct":{"code":"x <- 1\nx","files":[{"path":"/tmp/tmp-3776841-KIs4DTH1gjpt-.R","code":"x <- 1\nx"}],"linesWithAutoSelected":0,".meta":{}}}}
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
{"type":"hello","clientName":"client-0","versions":{"flowr":"2.17.17","r":"4.6.2","engine":"r-shell"}}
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
{"type":"hello","clientName":"client-0","versions":{"flowr":"2.17.17","r":"4.6.2","engine":"r-shell"}}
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
{"type":"response-file-analysis","format":"json","id":"1","results":{"parse":{"files":[{"parsed":"[1,1,1,15,10,0,\"expr\",false,\"library(ggplot)\"],[1,1,1,7,1,3,\"SYMBOL_FUNCTION_CALL\",true,\"library\"],[1,1,1,7,3,10,\"expr\",false,\"library\"],[1,8,1,8,2,10,\"'('\",true,\"(\"],[1,9,1,14,4,6,\"SYMBOL\",true,\"ggplot\"],[1,9,1,14,6,10,\"expr\",false,\"ggplot\"],[1,15,1,15,5,10,\"')'\",true,\")\"],[2,1,2,14,23,0,\"expr\",false,\"library(dplyr)\"],[2,1,2,7,14,16,\"SYMBOL_FUNCTION_CALL\",true,\"library\"],[2,1,2,7,16,23,\"expr\",false,\"library\"],[2,8,2,8,15,23,\"'('\",true,\"(\"],[2,9,2,13,17,19,\"SYMBOL\",true,\"dplyr\"],[2,9,2,13,19,23,\"expr\",false,\"dplyr\"],[2,14,2,14,18,23,\"')'\",true,\")\"],[3,1,3,14,36,0,\"expr\",false,\"library(readr)\"],[3,1,3,7,27,29,\"SYMBOL_FUNCTION_CALL\",true,\"library\"],[3,1,3,7,29,36,\"expr\",false,\"library\"],[3,8,3,8,28,36,\"'('\",true,\"(\"],[3,9,3,13,30,32,\"SYMBOL\",true,\"readr\"],[3,9,3,13,32,36,\"expr\",false,\"readr\"],[3,14,3,14,31,36,\"')'\",true,\")\"],[5,1,5,25,42,-59,\"COMMENT\",true,\"# read data with read_csv\"],[6,1,6,28,59,0,\"expr\",false,\"data <- read_csv('data.csv')\"],[6,1,6,4,45,47,\"SYMBOL\",true,\"data\"],[6,1,6,4,47,59,\"expr\",false,\"data\"],[6,6,6,7,46,59,\"LEFT_ASSIGN\",true,\"<-\"],[6,9,6,28,57,59,\"expr\",false,\"read_csv('data.csv')\"],[6,9,6,16,48,50,\"SYMBOL_FUNCTION_CALL\",true,\"read_csv\"],[6,9,6,16,50,57,\"expr\",false,\"read_csv\"],[6,17,6,17,49,57,\"'('\",true,\"(\"],[6,18,6,27,51,53,\"STR_CONST\",true,\"'data.csv'\"],[6,18,6,27,53,57,\"expr\",false,\"'data.csv'\"],[6,28,6,28,52,57,\"')'\",true,\")\"],[7,1,7,30,76,0,\"expr\",false,\"data2 <- read_csv('data2.csv')\"],[7,1,7,5,62,64,\"SYMBOL\",true,\"data2\"],[7,1,7,5,64,76,\"expr\",false,\"data2\"],[7,7,7,8,63,76,\"LEFT_ASSIGN\",true,\"<-\"],[7,10,7,30,74,76,\"expr\",false,\"read_csv('data2.csv')\"],[7,10,7,17,65,67,\"SYMBOL_FUNCTION_CALL\",true,\"read_csv\"],[7,10,7,17,67,74,\"expr\",false,\"read_csv\"],[7,18,7,18,66,74,\"'('\",true,\"(\"],[7,19,7,29,68,70,\"STR_CONST\",true,\"'data2.csv'\"],[7,19,7,29,70,74,\"expr\",false,\"'data2.csv'\"],[7,30,7,30,69,74,\"')'\",true,\")\"],[9,1,9,17,98,0,\"expr\",false,\"m <- mean(data$x)\"],[9,1,9,1,81,83,\"SYMBOL\",true,\"m\"],[9,1,9,1,83,98,\"expr\",false,\"m\"],[9,3,9,4,82,98,\"LEFT_ASSIGN\",true,\"<-\"],[9,6,9,17,96,98,\"expr\",false,\"mean(data$x)\"],[9,6,9,9,84,86,\"SYMBOL_FUNCTION_CALL\",true,\"mean\"],[9,6,9,9,86,96,\"expr\",false,\"mean\"],[9,10,9,10,85,96,\"'('\",true,\"(\"],[9,11,9,16,91,96,\"expr\",false,\"data$x\"],[9,11,9,14,87,89,\"SYMBOL\",true,\"data\"],[9,11,9,14,89,91,\"expr\",false,\"data\"],[9,15,9,15,88,91,\"'$'\",true,\"$\"],[9,16,9,16,90,91,\"SYMBOL\",true,\"x\"],[9,17,9,17,92,96,\"')'\",true,\")\"],[10,1,10,8,110,0,\"expr\",false,\"print(m)\"],[10,1,10,5,101,103,\"SYMBOL_FUNCTION_CALL\",true,\"print\"],[10,1,10,5,103,110,\"expr\",false,\"print\"],[10,6,10,6,102,110,\"'('\",true,\"(\"],[10,7,10,7,104,106,\"SYMBOL\",true,\"m\"],[10,7,10,7,106,110,\"expr\",false,\"m\"],[10,8,10,8,105,110,\"')'\",true,\")\"],[12,1,14,20,158,0,\"expr\",false,\"data %>%\\n\\tggplot(aes(x = x, y = y)) +\\n\\tgeom_point()\"],[12,1,13,33,149,158,\"expr\",false,\"data %>%\\n\\tggplot(aes(x = x, y = y))\"],[12,1,12,4,116,118,\"SYMBOL\",true,\"data\"],[12,1,12,4,118,149,\"expr\",false,\"data\"],[12,6,12,8,117,149,\"SPECIAL\",true,\"%>%\"],[13,9,13,33,147,149,\"expr\",false,\"ggplot(aes(x = x, y = y))\"],[13,9,13,14,120,122,\"SYMBOL_FUNCTION_CALL\",true,\"ggplot\"],[13,9,13,14,122,147,\"expr\",false,\"ggplot\"],[13,15,13,15,121,147,\"'('\",true,\"(\"],[13,16,13,32,142,147,\"expr\",false,\"aes(x = x, y = y)\"],[13,16,13,18,123,125,\"SYMBOL_FUNCTION_CALL\",true,\"aes\"],[13,16,13,18,125,142,\"expr\",false,\"aes\"],[13,19,13,19,124,142,\"'('\",true,\"(\"],[13,20,13,20,126,142,\"SYMBOL_SUB\",true,\"x\"],[13,22,13,22,127,142,\"EQ_SUB\",true,\"=\"],[13,24,13,24,128,130,\"SYMBOL\",true,\"x\"],[13,24,13,24,130,142,\"expr\",false,\"x\"],[13,25,13,25,129,142,\"','\",true,\",\"],[13,27,13,27,134,142,\"SYMBOL_SUB\",true,\"y\"],[13,29,13,29,135,142,\"EQ_SUB\",true,\"=\"],[13,31,13,31,136,138,\"SYMBOL\",true,\"y\"],[13,31,13,31,138,142,\"expr\",false,\"y\"],[13,32,13,32,137,142,\"')'\",true,\")\"],[13,33,13,33,143,147,\"')'\",true,\")\"],[13,35,13,35,148,158,\"'+'\",true,\"+\"],[14,9,14,20,156,158,\"expr\",false,\"geom_point()\"],[14,9,14,18,151,153,\"SYMBOL_FUNCTION_CALL\",true,\"geom_point\"],[14,9,14,18,153,156,\"expr\",false,\"geom_point\"],[14,19,14,19,152,156,\"'('\",true,\"(\"],[14,20,14,20,154,156,\"')'\",true,\")\"],[16,1,16,22,184,0,\"expr\",false,\"plot(data2$x, data2$y)\"],[16,1,16,4,163,165,\"SYMBOL_FUNCTION_CALL\",true,\"plot\"],[16,1,16,4,165,184,\"expr\",false,\"plot\"],[16,5,16,5,164,184,\"'('\",true,\"(\"],[16,6,16,12,170,184,\"expr\",false,\"data2$x\"],[16,6,16,10,166,168,\"SYMBOL\",true,\"data2\"],[16,6,16,10,168,170,\"expr\",false,\"data2\"],[16,11,16,11,167,170,\"'$'\",true,\"$\"],[16,12,16,12,169,170,\"SYMBOL\",true,\"x\"],[16,13,16,13,171,184,\"','\",true,\",\"],[16,15,16,21,179,184,\"expr\",false,\"data2$y\"],[16,15,16,19,175,177,\"SYMBOL\",true,\"data2\"],[16,15,16,19,177,179,\"expr\",false,\"data2\"],[16,20,16,20,176,179,\"'$'\",true,\"$\"],[16,21,16,21,178,179,\"SYMBOL\",true,\"y\"],[16,22,16,22,180,184,\"')'\",true,\")\"],[17,1,17,24,209,0,\"expr\",false,\"points(data2$x, data2$y)\"],[17,1,17,6,188,190,\"SYMBOL_FUNCTION_CALL\",true,\"points\"],[17,1,17,6,190,209,\"expr\",false,\"points\"],[17,7,17,7,189,209,\"'('\",true,\"(\"],[17,8,17,14,195,209,\"expr\",false,\"data2$x\"],[17,8,17,12,191,193,\"SYMBOL\",true,\"data2\"],[17,8,17,12,193,195,\"expr\",false,\"data2\"],[17,13,17,13,192,195,\"'$'\",true,\"$\"],[17,14,17,14,194,195,\"SYMBOL\",true,\"x\"],[17,15,17,15,196,209,\"','\",true,\",\"],[17,17,17,23,204,209,\"expr\",false,\"data2$y\"],[17,17,17,21,200,202,\"SYMBOL\",true,\"data2\"],[17,17,17,21,202,204,\"expr\",false,\"data2\"],[17,22,17,22,201,204,\"'$'\",true,\"$\"],[17,23,17,23,203,204,\"SYMBOL\",true,\"y\"],[17,24,17,24,205,209,\"')'\",true,\")\"],[19,1,19,20,235,0,\"expr\",false,\"print(mean(data2$k))\"],[19,1,19,5,215,217,\"SYMBOL_FUNCTION_CALL\",true,\"print\"],[19,1,19,5,217,235,\"expr\",false,\"print\"],[19,6,19,6,216,235,\"'('\",true,\"(\"],[19,7,19,19,230,235,\"expr\",false,\"mean(data2$k)\"],[19,7,19,10,218,220,\"SYMBOL_FUNCTION_CALL\",true,\"mean\"],[19,7,19,10,220,230,\"expr\",false,\"mean\"],[19,11,19,11,219,230,\"'('\",true,\"(\"],[19,12,19,18,225,230,\"expr\",false,\"data2$k\"],[19,12,19,16,221,223,\"SYMBOL\",true,\"data2\"],[19,12,19,16,223,225,\"expr\",false,\"data2\"],[19,17,19,17,222,225,\"'$'\",true,\"$\"],[19,18,19,18,224,225,\"SYMBOL\",true,\"k\"],[19,19,19,19,226,230,\"')'\",true,\")\"],[19,20,19,20,231,235,\"')'\",true,\")\"]","filePath":"/tmp/tmp-3776841-LxeSWT59XHRO-.R"}],".meta":{}},"normalize":{"ast":{"type":"RProject","files":[{"root":{"type":"RExpressionList","children":[{"type":"RFunctionCall","named":true,"location":[1,1,1,7],"lexeme":"library","functionName":{"type":"RSymbol","location":[1,1,1,7],"content":"library","lexeme":"library","info":{"fullRange":[1,1,1,15],"adToks":[],"id":0,"parent":3,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-3776841-LxeSWT59XHRO-.R"}},"arguments":[{"type":"RArgument","location":[1,9,1,14],"lexeme":"ggplot","value":{"type":"RSymbol","location":[1,9,1,14],"content":"ggplot","lexeme":"ggplot","info":{"fullRange":[1,9,1,14],"adToks":[],"id":1,"parent":2,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-3776841-LxeSWT59XHRO-.R"}},"info":{"fullRange":[1,9,1,14],"adToks":[],"id":2,"parent":3,"nest":0,"file":"/tmp/tmp-3776841-LxeSWT59XHRO-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[1,1,1,15],"adToks":[],"id":3,"parent":90,"nest":0,"file":"/tmp/tmp-3776841-LxeSWT59XHRO-.R","index":0,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[2,1,2,7],"lexeme":"library","functionName":{"type":"RSymbol","location":[2,1,2,7],"content":"library","lexeme":"library","info":{"fullRange":[2,1,2,14],"adToks":[],"id":4,"parent":7,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-3776841-LxeSWT59XHRO-.R"}},"arguments":[{"type":"RArgument","location":[2,9,2,13],"lexeme":"dplyr","value":{"type":"RSymbol","location":[2,9,2,13],"content":"dplyr","lexeme":"dplyr","info":{"fullRange":[2,9,2,13],"adToks":[],"id":5,"parent":6,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-3776841-LxeSWT59XHRO-.R"}},"info":{"fullRange":[2,9,2,13],"adToks":[],"id":6,"parent":7,"nest":0,"file":"/tmp/tmp-3776841-LxeSWT59XHRO-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[2,1,2,14],"adToks":[],"id":7,"parent":90,"nest":0,"file":"/tmp/tmp-3776841-LxeSWT59XHRO-.R","index":1,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[3,1,3,7],"lexeme":"library","functionName":{"type":"RSymbol","location":[3,1,3,7],"content":"library","lexeme":"library","info":{"fullRange":[3,1,3,14],"adToks":[],"id":8,"parent":11,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-3776841-LxeSWT59XHRO-.R"}},"arguments":[{"type":"RArgument","location":[3,9,3,13],"lexeme":"readr","value":{"type":"RSymbol","location":[3,9,3,13],"content":"readr","lexeme":"readr","info":{"fullRange":[3,9,3,13],"adToks":[],"id":9,"parent":10,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-3776841-LxeSWT59XHRO-.R"}},"info":{"fullRange":[3,9,3,13],"adToks":[],"id":10,"parent":11,"nest":0,"file":"/tmp/tmp-3776841-LxeSWT59XHRO-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[3,1,3,14],"adToks":[],"id":11,"parent":90,"nest":0,"file":"/tmp/tmp-3776841-LxeSWT59XHRO-.R","index":2,"role":"el-c"}},{"type":"RBinaryOp","location":[6,6,6,7],"lhs":{"type":"RSymbol","location":[6,1,6,4],"content":"data","lexeme":"data","info":{"fullRange":[6,1,6,4],"adToks":[],"id":12,"parent":17,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-3776841-LxeSWT59XHRO-.R"}},"rhs":{"type":"RFunctionCall","named":true,"location":[6,9,6,16],"lexeme":"read_csv","functionName":{"type":"RSymbol","location":[6,9,6,16],"content":"read_csv","lexeme":"read_csv","info":{"fullRange":[6,9,6,28],"adToks":[],"id":13,"parent":16,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-3776841-LxeSWT59XHRO-.R"}},"arguments":[{"type":"RArgument","location":[6,18,6,27],"lexeme":"'data.csv'","value":{"type":"RString","location":[6,18,6,27],"content":{"str":"data.csv","quotes":"'"},"lexeme":"'data.csv'","info":{"fullRange":[6,18,6,27],"adToks":[],"id":14,"parent":15,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-3776841-LxeSWT59XHRO-.R"}},"info":{"fullRange":[6,18,6,27],"adToks":[],"id":15,"parent":16,"nest":0,"file":"/tmp/tmp-3776841-LxeSWT59XHRO-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[6,9,6,28],"adToks":[],"id":16,"parent":17,"nest":0,"file":"/tmp/tmp-3776841-LxeSWT59XHRO-.R","index":1,"role":"bin-r"}},"operator":"<-","lexeme":"<-","info":{"fullRange":[6,1,6,28],"adToks":[{"type":"RComment","location":[5,1,5,25],"lexeme":"# read data with read_csv","info":{"fullRange":[6,1,6,28],"adToks":[]}}],"id":17,"parent":90,"nest":0,"file":"/tmp/tmp-3776841-LxeSWT59XHRO-.R","index":3,"role":"el-c"}},{"type":"RBinaryOp","location":[7,7,7,8],"lhs":{"type":"RSymbol","location":[7,1,7,5],"content":"data2","lexeme":"data2","info":{"fullRange":[7,1,7,5],"adToks":[],"id":18,"parent":23,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-3776841-LxeSWT59XHRO-.R"}},"rhs":{"type":"RFunctionCall","named":true,"location":[7,10,7,17],"lexeme":"read_csv","functionName":{"type":"RSymbol","location":[7,10,7,17],"content":"read_csv","lexeme":"read_csv","info":{"fullRange":[7,10,7,30],"adToks":[],"id":19,"parent":22,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-3776841-LxeSWT59XHRO-.R"}},"arguments":[{"type":"RArgument","location":[7,19,7,29],"lexeme":"'data2.csv'","value":{"type":"RString","location":[7,19,7,29],"content":{"str":"data2.csv","quotes":"'"},"lexeme":"'data2.csv'","info":{"fullRange":[7,19,7,29],"adToks":[],"id":20,"parent":21,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-3776841-LxeSWT59XHRO-.R"}},"info":{"fullRange":[7,19,7,29],"adToks":[],"id":21,"parent":22,"nest":0,"file":"/tmp/tmp-3776841-LxeSWT59XHRO-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[7,10,7,30],"adToks":[],"id":22,"parent":23,"nest":0,"file":"/tmp/tmp-3776841-LxeSWT59XHRO-.R","index":1,"role":"bin-r"}},"operator":"<-","lexeme":"<-","info":{"fullRange":[7,1,7,30],"adToks":[],"id":23,"parent":90,"nest":0,"file":"/tmp/tmp-3776841-LxeSWT59XHRO-.R","index":4,"role":"el-c"}},{"type":"RBinaryOp","location":[9,3,9,4],"lhs":{"type":"RSymbol","location":[9,1,9,1],"content":"m","lexeme":"m","info":{"fullRange":[9,1,9,1],"adToks":[],"id":24,"parent":32,"role":"bin-l","index":0,"nest":0,"file":"/tmp/tmp-3776841-LxeSWT59XHRO-.R"}},"rhs":{"type":"RFunctionCall","named":true,"location":[9,6,9,9],"lexeme":"mean","functionName":{"type":"RSymbol","location":[9,6,9,9],"content":"mean","lexeme":"mean","info":{"fullRange":[9,6,9,17],"adToks":[],"id":25,"parent":31,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-3776841-LxeSWT59XHRO-.R"}},"arguments":[{"type":"RArgument","location":[9,11,9,16],"lexeme":"data$x","value":{"type":"RAccess","location":[9,15,9,15],"lexeme":"$","accessed":{"type":"RSymbol","location":[9,11,9,14],"content":"data","lexeme":"data","info":{"fullRange":[9,11,9,14],"adToks":[],"id":26,"parent":29,"role":"acc","index":0,"nest":0,"file":"/tmp/tmp-3776841-LxeSWT59XHRO-.R"}},"operator":"$","access":[{"type":"RArgument","location":[9,16,9,16],"lexeme":"x","value":{"type":"RSymbol","location":[9,16,9,16],"content":"x","lexeme":"x","info":{"fullRange":[9,16,9,16],"adToks":[],"id":27,"parent":28,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-3776841-LxeSWT59XHRO-.R"}},"info":{"fullRange":[9,16,9,16],"adToks":[],"id":28,"parent":29,"nest":0,"file":"/tmp/tmp-3776841-LxeSWT59XHRO-.R","index":1,"role":"idx-acc"}}],"info":{"fullRange":[9,11,9,16],"adToks":[],"id":29,"parent":30,"nest":0,"file":"/tmp/tmp-3776841-LxeSWT59XHRO-.R","index":0,"role":"arg-v"}},"info":{"fullRange":[9,11,9,16],"adToks":[],"id":30,"parent":31,"nest":0,"file":"/tmp/tmp-3776841-LxeSWT59XHRO-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[9,6,9,17],"adToks":[],"id":31,"parent":32,"nest":0,"file":"/tmp/tmp-3776841-LxeSWT59XHRO-.R","index":1,"role":"bin-r"}},"operator":"<-","lexeme":"<-","info":{"fullRange":[9,1,9,17],"adToks":[],"id":32,"parent":90,"nest":0,"file":"/tmp/tmp-3776841-LxeSWT59XHRO-.R","index":5,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[10,1,10,5],"lexeme":"print","functionName":{"type":"RSymbol","location":[10,1,10,5],"content":"print","lexeme":"print","info":{"fullRange":[10,1,10,8],"adToks":[],"id":33,"parent":36,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-3776841-LxeSWT59XHRO-.R"}},"arguments":[{"type":"RArgument","location":[10,7,10,7],"lexeme":"m","value":{"type":"RSymbol","location":[10,7,10,7],"content":"m","lexeme":"m","info":{"fullRange":[10,7,10,7],"adToks":[],"id":34,"parent":35,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-3776841-LxeSWT59XHRO-.R"}},"info":{"fullRange":[10,7,10,7],"adToks":[],"id":35,"parent":36,"nest":0,"file":"/tmp/tmp-3776841-LxeSWT59XHRO-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[10,1,10,8],"adToks":[],"id":36,"parent":90,"nest":0,"file":"/tmp/tmp-3776841-LxeSWT59XHRO-.R","index":6,"role":"el-c"}},{"type":"RBinaryOp","location":[13,35,13,35],"lhs":{"type":"RFunctionCall","named":true,"infixSpecial":true,"lexeme":"data %>%\n\tggplot(aes(x = x, y = y))","location":[12,6,12,8],"functionName":{"type":"RSymbol","location":[12,6,12,8],"lexeme":"%>%","content":"%>%","info":{"id":37,"parent":52,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-3776841-LxeSWT59XHRO-.R"}},"arguments":[{"type":"RArgument","location":[12,1,12,4],"value":{"type":"RSymbol","location":[12,1,12,4],"content":"data","lexeme":"data","info":{"fullRange":[12,1,12,4],"adToks":[],"id":38,"parent":39,"role":"arg-v","index":0,"nest":0,"file":"/tmp/tmp-3776841-LxeSWT59XHRO-.R"}},"lexeme":"data","info":{"id":39,"parent":52,"nest":0,"file":"/tmp/tmp-3776841-LxeSWT59XHRO-.R","index":1,"role":"call-arg"}},{"type":"RArgument","location":[13,9,13,14],"value":{"type":"RFunctionCall","named":true,"location":[13,9,13,14],"lexeme":"ggplot","functionName":{"type":"RSymbol","location":[13,9,13,14],"content":"ggplot","lexeme":"ggplot","info":{"fullRange":[13,9,13,33],"adToks":[],"id":40,"parent":50,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-3776841-LxeSWT59XHRO-.R"}},"arguments":[{"type":"RArgument","location":[13,16,13,32],"lexeme":"aes(x = x, y = y)","value":{"type":"RFunctionCall","named":true,"location":[13,16,13,18],"lexeme":"aes","functionName":{"type":"RSymbol","location":[13,16,13,18],"content":"aes","lexeme":"aes","info":{"fullRange":[13,16,13,32],"adToks":[],"id":41,"parent":48,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-3776841-LxeSWT59XHRO-.R"}},"arguments":[{"type":"RArgument","location":[13,20,13,20],"lexeme":"x","name":{"type":"RSymbol","location":[13,20,13,20],"content":"x","lexeme":"x","info":{"fullRange":[13,20,13,20],"adToks":[],"id":42,"parent":44,"role":"arg-n","index":0,"nest":0,"file":"/tmp/tmp-3776841-LxeSWT59XHRO-.R"}},"value":{"type":"RSymbol","location":[13,24,13,24],"content":"x","lexeme":"x","info":{"fullRange":[13,24,13,24],"adToks":[],"id":43,"parent":44,"role":"arg-v","index":1,"nest":0,"file":"/tmp/tmp-3776841-LxeSWT59XHRO-.R"}},"info":{"fullRange":[13,20,13,20],"adToks":[],"id":44,"parent":48,"nest":0,"file":"/tmp/tmp-3776841-LxeSWT59XHRO-.R","index":1,"role":"call-arg"}},{"type":"RArgument","location":[13,27,13,27],"lexeme":"y","name":{"type":"RSymbol","location":[13,27,13,27],"content":"y","lexeme":"y","info":{"fullRange":[13,27,13,27],"adToks":[],"id":45,"parent":47,"role":"arg-n","index":0,"nest":0,"file":"/tmp/tmp-3776841-LxeSWT59XHRO-.R"}},"value":{"type":"RSymbol","location":[13,31,13,31],"content":"y","lexeme":"y","info":{"fullRange":[13,31,13,31],"adToks":[],"id":46,"parent":47,"role":"arg-v","index":1,"nest":0,"file":"/tmp/tmp-3776841-LxeSWT59XHRO-.R"}},"info":{"fullRange":[13,27,13,27],"adToks":[],"id":47,"parent":48,"nest":0,"file":"/tmp/tmp-3776841-LxeSWT59XHRO-.R","index":2,"role":"call-arg"}}],"info":{"fullRange":[13,16,13,32],"adToks":[],"id":48,"parent":49,"nest":0,"file":"/tmp/tmp-3776841-LxeSWT59XHRO-.R","index":0,"role":"arg-v"}},"info":{"fullRange":[13,16,13,32],"adToks":[],"id":49,"parent":50,"nest":0,"file":"/tmp/tmp-3776841-LxeSWT59XHRO-.R","index":1,"role":"call-arg"}}],"info":{"fullRange":[13,9,13,33],"adToks":[],"id":50,"parent":51,"nest":0,"file":"/tmp/tmp-3776841-LxeSWT59XHRO-.R","index":0,"role":"arg-v"}},"lexeme":"ggplot","info":{"id":51,"parent":52,"nest":0,"file":"/tmp/tmp-3776841-LxeSWT59XHRO-.R","index":2,"role":"call-arg"}}],"info":{"adToks":[],"id":52,"parent":55,"nest":0,"file":"/tmp/tmp-3776841-LxeSWT59XHRO-.R","role":"bin-l"}},"rhs":{"type":"RFunctionCall","named":true,"location":[14,9,14,18],"lexeme":"geom_point","functionName":{"type":"RSymbol","location":[14,9,14,18],"content":"geom_point","lexeme":"geom_point","info":{"fullRange":[14,9,14,20],"adToks":[],"id":53,"parent":54,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-3776841-LxeSWT59XHRO-.R"}},"arguments":[],"info":{"fullRange":[14,9,14,20],"adToks":[],"id":54,"parent":55,"nest":0,"file":"/tmp/tmp-3776841-LxeSWT59XHRO-.R","index":1,"role":"bin-r"}},"operator":"+","lexeme":"+","info":{"fullRange":[12,1,14,20],"adToks":[],"id":55,"parent":90,"nest":0,"file":"/tmp/tmp-3776841-LxeSWT59XHRO-.R","index":7,"role":"el-c"}},{"type":"RFunctionCall","named":true,"location":[16,1,16,4],"lexeme":"plot","functionName":{"type":"RSymbol","location":[16,1,16,4],"content":"plot","lexeme":"plot","info":{"fullRange":[16,1,16,22],"adToks":[],"id":56,"parent":67,"role":"call-name","index":0,"nest":0,"file":"/tmp/tmp-3776841-LxeSWT59XHRO-.R"}},"arguments":[{"type":"RArgument","location":[16,6,16,12],"lexeme":"data2$x","value":{"type":"RAccess","location":[16,11,16,11],"lexeme":"$","accessed":{"t
... [1030730 more characters cut, run the example to see the whole response]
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
