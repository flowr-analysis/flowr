import fs from 'fs';
import path from 'path';
import { RPath } from '../../util/files';

export const FlowrGithubGroupName = 'flowr-analysis';
export const FlowrGithubBaseRef = `https://github.com/${FlowrGithubGroupName}`;
export const FlowrSiteBaseRef = `https://${FlowrGithubGroupName}.github.io/flowr`;
export const RemoteFlowrFilePathBaseRef = `${FlowrGithubBaseRef}/flowr/tree/main/`;
export const FlowrWikiBaseRef = `${FlowrGithubBaseRef}/flowr/wiki`;
export const FlowrGithubRef = FlowrGithubBaseRef + '/flowr';
export const FlowrNpmRef = 'https://www.npmjs.com/package/@eagleoutice/flowr';
export const FlowrDockerRef = 'https://hub.docker.com/r/eagleoutice/flowr';
export const FlowrCodecovRef = `https://app.codecov.io/gh/${FlowrGithubGroupName}/flowr`;
export const FlowrVsCode = 'https://marketplace.visualstudio.com/items?itemName=code-inspect.vscode-flowr';
export const FlowrPositron = 'https://open-vsx.org/extension/code-inspect/vscode-flowr';
export const FlowrRStudioAddin = `${FlowrGithubBaseRef}/rstudio-addin-flowr`;
export const FlowrRAdapter = `${FlowrGithubBaseRef}/flowr-r-adapter`;
export const MagicRRef = 'https://github.com/EagleoutIce/magic-r';

/** Returns a markdown link to the given file path relative to the project root. */
export function getFilePathMd(filePath: string): string {
	// we go one up as we are in doc-util now :D #convenience
	const fullpath = require.resolve('../' + filePath);
	const relative = RPath.of(path.relative(process.cwd(), fullpath));
	return `[\`./${relative}\`](${flowrSourceFileUrl(relative)})`;
}

/**
 * Returns the content of a file located at the given path relative to the project root.
 * This reads the file synchronously from disk.
 */
export function getFileContentFromRoot(path: string): string {
	const fullpath = require.resolve('../../../' + path);
	return fs.readFileSync(fullpath, 'utf-8');
}

/** Returns a markdown link to the given flowr source file path. */
export function linkFlowRSourceFile(path: string): string {
	return `[${path}](${flowrSourceFileUrl(path)})`;
}

/**
 * Returns the remote url for the given flowr source file path,
 * ensuring exactly one slash between the base ref and the path.
 */
export function flowrSourceFileUrl(path: string): string {
	const base = RemoteFlowrFilePathBaseRef.replace(/\/+$/, '');
	const suffix = path.startsWith('/') ? path : '/' + path;
	return base + suffix;
}
