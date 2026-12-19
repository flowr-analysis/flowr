/**
 * Loads what an input of the repl names, the single place in which the repl accesses the network.
 * @module
 */
import fs from 'fs';
import path from 'path';
import type { ReadonlyFlowrAnalysisProvider } from '../../project/flowr-analyzer';
import { FlowrInlineTextFile } from '../../project/context/flowr-file';
import { requestFromInput, type RParseRequest } from '../../r-bridge/retriever';
import { gitHubLogin, httpsFetcher } from '../../util/fetch';
import { errorMessage } from '../../queries/query';
import type { ReplCodeCommandInformation } from './commands/repl-main';
import { filePathOf, handlePathLikeInput, pathOfFileProtocol, respectsProtocols, urlOf } from './path-input';

const MaxUrlBytes = 64 * 1024 * 1024;
const GitHubFilePage = /^https:\/\/github\.com\/([^/]+\/[^/]+)\/blob\//;

/**
 * The text at `url`, with a file page of GitHub standing for the file it shows. See {@link httpsFetcher} for what is refused,
 * which includes everything in secure mode. A `remote` client may not make the server access the network.
 */
async function readUrl(url: string, remote: boolean): Promise<string> {
	if(remote) {
		throw new Error(`refusing ${url}: only a local session may load URLs, not a client of the server`);
	}
	const content = await httpsFetcher(undefined, target => gitHubLogin(target))(url.replace(GitHubFilePage, 'https://raw.githubusercontent.com/$1/'), MaxUrlBytes);
	if(content === undefined) {
		throw new Error(`${url} does not exist, or it is private (for GitHub, set GH_TOKEN)`);
	}
	return content.toString('utf8');
}

/** A json file by its name, which a browser may have saved as text */
const JsonFile = /\.json(\.txt)?([?#]|$)/i;

/** The text of the query file `input` names with a path or a URL, `undefined` if it names none. With `orCode`, it may name code as well, so only json counts. */
export async function readQueryFile(input: string, orCode: boolean, { analyzer, remote }: Pick<ReplCodeCommandInformation, 'analyzer' | 'remote'>): Promise<string | undefined> {
	const url = urlOf(input);
	const file = url ?? filePathOf(input);
	if(file === undefined || !respectsProtocols(analyzer.flowrConfig) || (orCode && !JsonFile.test(file))) {
		return undefined;
	}
	if(url !== undefined) {
		return readUrl(url, remote);
	}
	if(!fs.statSync(file).isFile()) {
		/* a pipe would block until someone writes to it */
		throw new Error(`'${file}' is not a regular file`);
	}
	return fs.readFileSync(file, 'utf8');
}

/**
 * Whether the analyzer already holds exactly this as its sole request, so a prior analysis (e.g. a
 * dataflow computed via `:df#`) can be reused instead of being discarded by a reset.
 */
function analyzerHasTarget(analyzer: ReadonlyFlowrAnalysisProvider, { request, content }: RParseRequest): boolean {
	const current = analyzer.inspectContext().files.loadingOrder.getUnorderedRequests();
	return current.length === 1 && current[0].request === request && current[0].content === content;
}

/** Makes `input` (code, a path, or a URL) what the analyzer analyzes, `false` if it can not be loaded, which is then reported. */
export async function analyzeInput({ output, analyzer, remote }: Omit<ReplCodeCommandInformation, 'remainingArgs'>, input: string): Promise<boolean> {
	const asCode = !respectsProtocols(analyzer.flowrConfig);
	const url = asCode ? undefined : urlOf(input);
	const target = asCode || url !== undefined ? input : handlePathLikeInput(output, input, analyzer.flowrConfig);
	const request: RParseRequest = asCode ? { request: 'text', content: input } : url !== undefined ? { request: 'file', content: url } : requestFromInput(target);
	if(analyzerHasTarget(analyzer, request)) {
		return true;
	}
	const root = asCode ? undefined : pathOfFileProtocol(target);
	if(root && path.resolve(root) === path.parse(path.resolve(root)).root) {
		output.stderr(`refusing to analyze all of '${root}', please name a folder or a file in it`);
		return false;
	}
	let file: FlowrInlineTextFile | undefined;
	try {
		file = url === undefined ? undefined : new FlowrInlineTextFile(url, await readUrl(url, remote));
	} catch(e) {
		output.stderr(errorMessage(e));
		return false;
	}
	analyzer.reset();
	if(file !== undefined) {
		analyzer.addFile(file);
	}
	/* as a string, a folder becomes a project */
	analyzer.addRequest(asCode || file !== undefined ? request : target);
	return true;
}
