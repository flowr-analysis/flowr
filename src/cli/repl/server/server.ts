import { FlowRServerConnection } from './connection';
import { getUnnamedSocketName, sendMessage } from './send';
import type { FlowrHelloResponseMessage } from './messages/message-hello';
import type { FlowrErrorMessage } from './messages/message-error';
import { timedRegex } from './timed-regex';
import { ForeignRegex } from '../../../util/text/regex';
import { type Server, type Socket, NetServer } from './net';
import { FlowrLogger } from '../../../util/log';
import type { FlowrConfig, KnownEngines } from '../../../config';
import type { KnownParser } from '../../../r-bridge/parser';
import { type VersionInformation, retrieveVersionInformation } from '../../../util/version';

/** in milliseconds; not part of the default config, as another key there changes the short paths of shared links */
const DefaultRegexTimeout = 1000;

// we detach from the main logger so that it can have its own switch
export const serverLog = new FlowrLogger({ name: 'server' });

/**
 * This class controls the TCP server, which can be started by calling {@link start}.
 * Afterward, each incoming connection will be greeted with {@link helloClient} and from
 * thereon be handled by a {@link FlowRServerConnection}.
 */
export class FlowRServer {
	private readonly server:              Server;
	private readonly engines:             KnownEngines;
	private readonly defaultEngine:       keyof KnownEngines;
	private versionInformation:           VersionInformation | undefined;
	private readonly allowRSessionAccess: boolean;
	private readonly config:              FlowrConfig;

	/** maps names to the respective connection */
	private readonly connections = new Map<string, FlowRServerConnection>();
	private nameCounter = 0;

	constructor(engines: KnownEngines, defaultEngine: keyof KnownEngines, allowRSessionAccess: boolean, config: FlowrConfig, server: Server = new NetServer()) {
		const limit = config.server?.regexTimeout ?? DefaultRegexTimeout;
		ForeignRegex.compileWith(limit > 0 ? timedRegex(limit) : undefined);
		this.server = server;
		this.server.onConnect(c => this.onConnect(c));
		this.engines = engines;
		this.defaultEngine = defaultEngine;
		this.allowRSessionAccess = allowRSessionAccess;
		this.config = config;
	}

	public async start(port: number) {
		this.versionInformation = await retrieveVersionInformation(this.engines[this.defaultEngine] as KnownParser);
		this.server.start(port);
		serverLog.info(`Server listening on port ${port}`);
	}

	private onConnect(c: Socket) {
		if(!this.versionInformation) {
			notYetInitialized(c, undefined);
			return;
		}
		const name = `client-${this.nameCounter++}`;
		serverLog.info(`Client connected: ${getUnnamedSocketName(c)} as "${name}"`);

		this.connections.set(name, new FlowRServerConnection(c, name, this.engines[this.defaultEngine] as KnownParser, this.allowRSessionAccess, this.config));
		helloClient(c, name, this.versionInformation);
		c.on('close', () => {
			this.connections.delete(name);
			serverLog.info(`Client "${name}" disconnected (${getUnnamedSocketName(c)})`);
		});
	}
}

function notYetInitialized(c: Socket, id: string | undefined) {
	sendMessage<FlowrErrorMessage>(c, {
		id,
		type:   'error',
		fatal:  true,
		reason: 'Server not initialized yet (or failed to), please try again later.'
	});
	c.end();
}

function helloClient(c: Socket, name: string, versionInformation: VersionInformation) {
	sendMessage<FlowrHelloResponseMessage>(c, { id: undefined, type: 'hello', clientName: name, versions: versionInformation });
}
