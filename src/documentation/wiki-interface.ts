import { RString } from '../r-bridge/lang-4.x/ast/model/nodes/r-string';
import { RShell } from '../r-bridge/shell';
import { linkToQueryOfName } from './doc-util/doc-query';
import { FlowrGithubBaseRef, getFileContentFromRoot } from './doc-util/doc-files';
import { getCliLongOptionOf, getReplCommand, multipleCliOptions } from './doc-util/doc-cli-option';
import { printServerMessages } from './doc-util/doc-server-message';
import { documentAllServerMessages } from './data/server/doc-data-server-messages';
import { codeBlock } from './doc-util/doc-code';
import type { FileAnalysisRequestMessage } from '../cli/repl/server/messages/message-analysis';
import { fileProtocol } from '../r-bridge/retriever';
import { watchProtocol } from '../cli/repl/path-input';
import { DockerName } from './doc-util/doc-docker';
import { documentReplSession, printReplHelpAsMarkdownTable } from './doc-util/doc-repl';
import { printDfGraphForCode } from './doc-util/doc-dfg';
import { FlowrConfig, DropPathsOption, InferWorkingDirectory, VariableResolve } from '../config';
import { ProjectKind } from '../project/context/project-kind';
import { describeSchema } from '../util/schema';
import { markdownFormatter } from '../util/text/ansi';
import { defaultConfigFile } from '../cli/flowr-main-options';
import { NewIssueUrl } from './doc-util/doc-issue';
import { block } from './doc-util/doc-structure';
import { type DocMakerArgs, DocMaker } from './wiki-mk/doc-maker';
import type { KnownParser } from '../r-bridge/parser';
import type { GeneralDocContext } from './wiki-mk/doc-context';
import { explainWritingCode } from './data/interface/doc-writing-code';
import { BuiltInProcName } from '../dataflow/environments/built-in-proc-name';
import { FlowrAnalyzer } from '../project/flowr-analyzer';
import { CellMoves, RunsPerCell } from '../notebook/runs-per-cell';

async function explainServer(parser: KnownParser, ctx: GeneralDocContext): Promise<string> {
	documentAllServerMessages(ctx);

	return `
As explained in the ${ctx.linkPage('wiki/Overview', 'Overview')}, you can run the [TCP](https://de.wikipedia.org/wiki/Transmission_Control_Protocol)&nbsp;server by adding the ${getCliLongOptionOf('flowr', 'server', true)} flag (and, due to the interactive mode, exit with the conventional <kbd>CTRL</kbd>+<kbd>C</kbd>).
Currently, every connection is handled by the same underlying \`${RShell.name}\` - so the server is not designed to handle many clients at a time.
Additionally, the server is not well guarded against attacks (e.g., you can theoretically spawn an arbitrary number of&nbsp;${RShell.name} sessions on the target machine).
However, matching the regular expressions of a request is limited in time, so a request fails if they take too long (see \`server.regexTimeout\` in the configuration, \`0\` disables this).

Every message has to be given in a single line (i.e., without a newline in-between) and end with a newline character (which is optional for a message of a WebSocket). Nevertheless, we will pretty-print example given in the following segments for the ease of reading.

${
	block('NOTE', `
The default ${getCliLongOptionOf('flowr', 'server', false)} uses a simple [TCP](https://de.wikipedia.org/wiki/Transmission_Control_Protocol)
connection. If you want _flowR_ to expose a [WebSocket](https://de.wikipedia.org/wiki/WebSocket) server instead, add the ${getCliLongOptionOf('flowr', 'ws', false)} flag (i.e., ${multipleCliOptions('flowr', 'server', 'ws')}) when starting _flowR_ from the command line.`)
}

${await printServerMessages(parser)}

### 📡 Ways of Connecting

If you are interested in clients that communicate with _flowR_, please check out the [R adapter](${FlowrGithubBaseRef}/flowr-r-adapter)
as well as the [Visual Studio Code extension](${FlowrGithubBaseRef}/vscode-flowr).

<ol>

<li>
<a id="using-netcat-without-websocket"></a>Using Netcat

<details>

<summary>Without Websocket</summary>

Suppose, you want to launch the server using a docker container. Then, start the server by (forwarding the internal default port):

${codeBlock('shell', `docker run -p1042:1042 -it --rm ${DockerName} --server`)}

Now, using a tool like [_netcat_](https://linux.die.net/man/1/nc) to connect:

${codeBlock('shell', 'nc 127.0.0.1 1042')}

Within the started session, type the following message (as a single line) and press enter to see the response:

${codeBlock('json', RString.unquote(JSON.stringify({ type: 'request-file-analysis', content: 'x <- 1', id: '1' } satisfies FileAnalysisRequestMessage)))}

</details>
</li>

<li> Using Python
<details>
<summary>Without Websocket</summary>

In Python, a similar process would look like this. After starting the server as with using [netcat](#using-netcat-without-websocket), you can use the following script to connect:

${codeBlock('python', `
import socket

with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
    s.connect(('127.0.0.1', 1042))
    print(s.recv(4096))  # for the hello message

    s.send(b'${RString.unquote(JSON.stringify({ type: 'request-file-analysis', content: 'x <- 1', id: '1' } satisfies FileAnalysisRequestMessage))}\\n')

    print(s.recv(65536))  # for the response (please use a more sophisticated mechanism)
`)}

</details>
</li>

</ol>

`;
}

async function explainRepl(parser: KnownParser, ctx: GeneralDocContext): Promise<string> {
	return `
> [!NOTE]
> To execute arbitrary R commands with a repl request, _flowR_ has to be started explicitly with ${ctx.cliOption('flowr', 'r-session-access')}.
> Please be aware that this introduces a security risk and note that this relies on the ${ctx.linkPage('wiki/Engines', '`r-shell` engine')} .

Although primarily meant for users to explore,
there is nothing which forbids calling _flowR_ as a subprocess to use standard-in, -output, and -error
for communication (although you can access the REPL using the server as well,
with the [REPL Request](#message-request-repl-execution) message).

The read-eval-print loop&nbsp;(REPL) works relatively simple.
You can submit an expression (using <kbd>Enter</kbd>),
which is interpreted as an R&nbsp;expression by default but interpreted as a *command* if it starts with a colon (\`:\`).
The best command to get started with the REPL is ${ctx.replCmd('help')}.
Besides, you can leave the REPL either with the command ${ctx.replCmd('quit')} or by pressing <kbd>Ctrl</kbd>+<kbd>C</kbd> twice.
When writing a *command*, you may press <kbd>Tab</kbd> to get a list of completions, if available.
Multiple commands can be entered in a single line by separating them with a semicolon (\`;\`), e.g. \`:parse "x<-2"; :df*\`.
If a command is given without R code, the REPL will re-use R code given in a previous command.
The prior example will hence return first the parsed AST of the program and then the dataflow graph for \`"x <- 2"\`.

> [!NOTE]
> If you develop flowR, you may want to launch the repl using the \`npm run main-dev\` command, this way, you get a non-minified version of flowR with debug information and hot-reloading of source files.

<details>
<summary>Available Commands</summary>

We currently offer the following commands (this with a \`[*]\` suffix are available with and without the star):

${printReplHelpAsMarkdownTable()}

</details>

${
	block('TIP', `
As indicated by the examples before, all REPL commands that operate on code keep track of the state.
Hence, if you run a command like ${getReplCommand('dataflow*')} without providing R code,
the REPL will re-use the R code provided in a previous command.
Likewise, doing this will benefit from incrementality!
If you request the dataflow graph with \`:df* x <- 2 * y\` and then want to see the parsed AST with \`:parse\`,
the REPL will re-use previously obtained information and not re-parse the code again.
		`)
}

Generally, many commands offer shortcut versions in the REPL. Many queries, for example, offer a shortened format (see the example below).
Of special note, the ${linkToQueryOfName('config', 'Config Query')}
can be used to also modify the currently active configuration of _flowR_ within the REPL (see the ${linkToQueryOfName('config', 'wiki page')} for more information).

### Example: Retrieving the Dataflow Graph

To retrieve a URL to the [mermaid](https://mermaid.js.org/) diagram of the dataflow of a given expression,
use ${ctx.replCmd('dataflow*')} (or ${ctx.replCmd('dataflow')} to get the mermaid code in the cli):

${await documentReplSession(parser, [{
	command:     ':dataflow* y <- 1 + x',
	description: `Retrieve the dataflow graph of the expression \`y <- 1 + x\`. It looks like this:\n${await printDfGraphForCode(parser, 'y <- 1 + x')}`
}])}

For small graphs like this, ${ctx.replCmd('dataflowascii')} also provides an ASCII representation directly in the REPL:

${await documentReplSession(parser, [{
	command:     ':df! y <- 1 + x',
	description: 'Retrieve the dataflow graph of the expression `y <- 1 + x` as ASCII art.'
}], { openOutput: true })}

For the slicing with ${ctx.replCmd('slicer')}, you have access to the same [magic comments](#slice-magic-comments) as with the [slice request](#message-request-slice).
Pass \`--inline\` to splice resolvable \`source()\` calls into the reconstruction so the slice is a single self-contained R text (the same as the static slice query's \`inlineSources\` flag).
See \`--help\` for more flags!

### Example: Interfacing with the File System

Many commands that allow for an R-expression (like ${ctx.replCmd('dataflow*')}) allow for a file as well
if the argument starts with \`${fileProtocol}\`.
If you are working from the root directory of the _flowR_ repository, the following gives you the parsed AST of the example file using the ${ctx.replCmd('parse')} command:

> **Watch mode**: Replace \`${fileProtocol}\` with \`${watchProtocol}\` to enter watch mode.
> flowR runs the command immediately and then re-runs it every time the file (or any file inside the folder) changes.
> Enter any other command to leave watch mode.
> For example: \`:df ${watchProtocol}analysis.R\`. A path with spaces can be quoted as in a shell, as in \`:df ${watchProtocol}"my project"/analysis.R\`.

${await documentReplSession(parser, [{
	command:     `:parse ${fileProtocol}test/testfiles/example.R`,
	description: `Retrieve the parsed AST of the example file.

<details>

<summary>File Content</summary>

${codeBlock('r', getFileContentFromRoot('test/testfiles/example.R'))}

</details>

As _flowR_ directly transforms this AST the output focuses on being human-readable instead of being machine-readable.
		`
}])}

### Example: Run a Query

You can run any query supported by _flowR_ using the ${ctx.replCmd('query')} command.
For example, to obtain the shapes of all data frames in a given piece of code, you can run:
${await documentReplSession(parser, [{
	command:     ':query @absint df-shape "x <- data.frame(a = 1:10, b = 1:10)\\ny <- x$a"',
	description: 'Retrieve the shapes of all data frames in the given code.'
}], { openOutput: true })}
To run the linter on a file, you can use (in this example, we just issue the \`dead-code\` linter on a small piece of code):
${await documentReplSession(parser, [{
	command:     ':query @linter rules:dead-code "if(FALSE) x <- 2"',
	description: 'Run the linter on the given code, with only the `dead-code` rule enabled.'
}], { openOutput: true })}

For more information on the available queries, please check out the ${ctx.linkPage('wiki/Query API', 'Query API')}.
`;
}

function explainConfigFile(ctx: GeneralDocContext): string {
	return `

When running _flowR_, you may want to specify some behaviors with a dedicated configuration file.
By default, flowR looks for a file named \`${defaultConfigFile}\` in the current working directory (or any higher directory).
You can also specify a different file with ${getCliLongOptionOf('flowr', 'config-file')} or pass the configuration inline using ${getCliLongOptionOf('flowr', 'config-json')}.
A \`${defaultConfigFile}\` found this way belongs to the analyzed project, so flowR ignores its options that decide what flowR executes or loads
(${FlowrConfig.securitySensitivePaths().filter(p => p[0] !== 'specializeConfig').map(p => `\`${p.join('.')}\``).join(', ')}),
unless you pass ${getCliLongOptionOf('flowr', 'trust-config')}.
To analyze code you do not trust, use the secure mode (${getCliLongOptionOf('flowr', 'secure')}, see the [security policy](https://github.com/flowr-analysis/flowr/blob/main/.github/SECURITY.md)).
To inspect the current configuration, you can run flowr with the ${getCliLongOptionOf('flowr', 'verbose')} flag, or use the \`config\` ${ctx.linkPage('wiki/Query API', 'Query')}.
Within the REPL this works by running the following:

${codeBlock('shell', ':query @config')}

To work with the ${ctx.link(FlowrConfig)} you can use the provided helper objects alongside its methods like
${ctx.linkO(FlowrConfig, 'amend')}.
The schema below documents every option; the ones you most likely want are:

- ${ctx.linkConfig('ignoreSourceCalls')}: ignore source calls when analyzing the code, i.e., ignore the inclusion of other files.
- ${ctx.linkConfig('ignoreLoadCalls')}: ignore load calls when analyzing the code, i.e., ignore the loading of r-data files.
- ${ctx.linkConfig('semantics.environment.overwriteBuiltIns')}: overwrite _flowR_'s handling of built-in functions, or clear the preset definitions entirely.
  See [Configure BuiltIn Semantics](#configure-builtin-semantics) for more information.
- ${ctx.linkConfig('semantics.ambient.drawingWritesDevice')}: whether calls drawing on a graphics device (e.g., \`plot\`) count as writing the device in the ambient state queries.
- ${ctx.linkConfig('solver.resolveSource.unseenMethods')}: whether a sourced file _flowR_ cannot read may bind S3/S4 methods that later calls dispatch to (sound, but chains every such call, off by default).
- ${ctx.linkConfig('solver.variables')}: how to resolve variables and their values (${Object.values(VariableResolve).map(v => `\`${v}\``).join(', ')}).
- ${ctx.linkConfig('engines')} and ${ctx.linkConfig('defaultEngine')}: the engines used to interact with R code, see the ${ctx.linkPage('wiki/Engines', 'Engines wiki page')}.
- ${ctx.linkConfig('project.implicitSources')}: the files a framework loads without any \`source()\` call, in the order in which they are
  loaded. Entries are globs (e.g. \`R/*.R\`) matched against the file path ignoring capitalization; one matching no file is reported.
- ${ctx.linkConfig('specializeConfig')}: overwrite (parts of) the configuration depending on the kind of project _flowR_ detects
  (e.g. \`shiny-app\`), which is how a shiny app gets its implicit sources by default. What you configure directly wins.
- ${ctx.linkConfig('project.useProjectType')}: skip that detection and force a project kind yourself, when auto-detection guesses wrong.
- ${ctx.linkConfig('defaultPlugins')} and ${ctx.linkConfig('repl.plugins')}: the plugins to load for a new ${ctx.link(FlowrAnalyzer)} and in the REPL
  (use \`flowr:default\` to reference the former).

So you can configure _flowR_ by adding a file like the following:

<details>

<summary>Example Configuration File</summary>

${codeBlock('json', JSON.stringify(
		{
			ignoreSourceCalls: true,
			ignoreLoadCalls:   true,
			semantics:         {
				environment: {
					overwriteBuiltIns: {
						definitions: [{ type: 'function', names: ['foo'], processor: BuiltInProcName.Assignment, config: {} }]
					}
				}
			},
			defaultPlugins:   ['file:description', 'versions:description'],
			repl:             { quickStats: false, dfProcessorHeat: false, hints: true, plugins: ['flowr:default'] },
			project:          { resolveUnknownPathsOnDisk: true, implicitSources: ['global.R', 'app.R'] },
			notebook:         { inlineCells: 'block', runsPerCell: { code: RunsPerCell.Once, inline: RunsPerCell.Once }, moves: CellMoves.Any, countedOrders: 256, countedStates: 200_000, shownOrders: 4, downloadedOrders: 100_000, orderSearchSeconds: 5, estimateProbes: 1000 },
			linter:           { disabledRules: [] },
			optimize:         { simplifySearches: true, filterEarly: true, shareQueries: true },
			specializeConfig: { [ProjectKind.ShinyApp]: { project: { implicitSources: ['global.R', 'ui.R', 'server.R', 'app.R'] } } },
			engines:          [{ type: 'r-shell' }],
			solver:           {
				variables:         VariableResolve.Alias,
				evalStrings:       true,
				trackEnvironments: true,
				sigdb:             { enabled: true, loadProjectDependencies: true, eagerlyLoad: false, eagerlyLoadExports: false, linkBaseR: false, linkDescriptionDependencies: false },
				resolveSource:     {
					dropPaths:             DropPathsOption.No,
					ignoreCapitalization:  true,
					inferWorkingDirectory: InferWorkingDirectory.ActiveScript,
					searchPath:            []
				},
				instrument: {},
				slicer:     { threshold: 50 }
			},
			abstractInterpretation: {
				wideningThreshold: 4,
				followCalls:       true,
				dataFrame:         { maxColNames: 20, readLoadedData: { readExternalFiles: true, maxReadLines: 1_000_000 } }
			},
			incremental: {
				alwaysIncremental: false,
				parsing:           {
					activated:  false,
					heuristics: { activated: true, mtime: true, linesFrom: 500, bytesFrom: 50_000, alwaysWithEdits: false, minFiles: 1 },
				},
				dataflow: FlowrConfig.default().incremental.dataflow,
			},
			gas: {
				thresholds: { memory: { problematic: 0.7,     critical: 0.9 }, timeMs: { problematic: 100_000, critical: 120_000 } },
				features:   {}
			}
		} satisfies FlowrConfig,
		null, 2))
}

</details>

<details>
<a id='configure-builtin-semantics'></a>
<summary>Configure Built-In Semantics</summary>


\`semantics/environment/overwriteBuiltins\` accepts two keys:

- \`loadDefaults\` (boolean, initially \`true\`): If set to \`true\`, the default built-in definitions are loaded before applying the custom definitions. Setting this flag to \`false\` explicitly disables the loading of the default definitions.
- \`definitions\` (array, initially empty): Allows to overwrite or define new built-in elements. Each object within must have a \`type\` which is one of the below. Furthermore, they may define a string array of \`names\` which specifies the identifiers to bind the definitions to. You may use \`assumePrimitive\` to specify whether _flowR_ should assume that this is a primitive non-library definition (so you probably just do not want to specify the key).

  | Type            | Description                                                                                                                                                                                                                                                                                              | Example                                                                                                    |
  | --------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
  | \`constant\`    | Additionally allows for a \`value\` this should resolve to.                                                                                                                                                                                                                                                | \`{ type: 'constant', names: ['NULL', 'NA'],  value: null }\`                                                |
  | \`function\`    | Is a rather flexible way to define and bind built-in functions. For the time, we do not have extensive documentation to cover all the cases, so please either consult the sources with the \`default-builtin-config/\` folder or open a [new issue](${NewIssueUrl}). | \`{ type: 'function', names: ['next'], processor: '${BuiltInProcName.Default}', config: { cfg: ExitPointType.Next } }\` |
  | \`replacement\` | A comfortable way to specify replacement functions like \`$<-\` or \`names<-\`. They are named by the getter, so \`names\` registers \`names<-\`, which R runs for \`names(x) <<- v\` as well. | \`{ type: 'replacement', names: ['[', '[['] }\` |


</details>

<details>

<summary style='color:gray'>Full Configuration-File Schema</summary>

${describeSchema(FlowrConfig.Schema, markdownFormatter)}

</details>

	`;
}

/** https://github.com/flowr-analysis/flowr/wiki/Interface */
export class WikiInterface extends DocMaker<'wiki/Interface.md'> {
	constructor() {
		super('wiki/Interface.md', module.filename, 'interface');
	}

	protected async text({ shell, ctx, treeSitter }: DocMakerArgs): Promise<string> {
		return `
Although far from being as detailed as the in-depth explanation of ${ctx.linkPage('wiki/Core', '_flowR_')},
this wiki page explains how to interface with _flowR_ in more detail.
In general, command line arguments and other options provide short descriptions on hover over.

* [💻 Using the REPL](#using-the-repl)
* [⚙️ Configuring FlowR](#configuring-flowr)
* [⚒️ Writing Code](#writing-code)
* [💬 Communicating with the Server](#communicating-with-the-server)

<a id='using-the-repl'></a>
## 💻 Using the REPL

${await explainRepl(treeSitter, ctx)}


<a id='configuring-flowr'></a>
## ⚙️ Configuring FlowR

${explainConfigFile(ctx)}

<a id='writing-code'></a>
## ⚒️ Writing Code

${explainWritingCode(shell, ctx)}

<a id='communicating-with-the-server'></a>
## 💬 Communicating with the Server

${await explainServer(shell, ctx)}
`;
	}
}
