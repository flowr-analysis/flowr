import { type ILogObj, type IMeta, type ISettingsParam, type IStackFrame, Logger, loggerEnvironment } from 'tslog';
import { createWriteStream } from 'fs';
/* type-only, the package itself is optional and resolved at call time (see `logToFile`) */
import type { Options, RotatingFileStream } from 'rotating-file-stream';

/** Logs the supplied message on the given level, only computing it if that level is enabled. */
export function lazyLog(log: Logger<ILogObj> | undefined, level: LogLevelName, supplier: () => string): void {
	if(log !== undefined && log.settings.minLevel <= LogLevelNames[level]) {
		log[level](supplier());
	}
}

/** {@link lazyLog} on trace level. */
export function expensiveTrace(log: Logger<ILogObj> | undefined, supplier: () => string): void {
	lazyLog(log, 'trace', supplier);
}

/** The rotating stream, or `undefined` if the optional dependency is not installed. */
function rotatingStream(filename: string, options: Options): RotatingFileStream | undefined {
	try {
		// eslint-disable-next-line @typescript-eslint/no-require-imports -- optional dependency, absent by design in slim installs
		return (require('rotating-file-stream') as typeof import('rotating-file-stream')).createStream(filename, options);
	} catch{
		return undefined;
	}
}

const LoggingFrame = /[\\/]tslog[\\/]|[\\/]util[\\/]log\.[jt]s/;

/** The place that logs: the first frame that is neither of tslog nor of this file, `undefined` in a bundle, where all is one file. */
function callerOf(error: Error): IStackFrame | undefined {
	const trace = loggerEnvironment.getErrorTrace(error);
	const isLogging = (f: IStackFrame | undefined) => LoggingFrame.test(f?.fullFilePath ?? '');
	return isLogging(trace[0]) ? trace.find(f => !isLogging(f)) : undefined;
}

export class FlowrLogger extends Logger<ILogObj> {
	/** by keeping track of all children we can propagate updates of the settings (e.g., in tests) */
	private readonly childLoggers: Logger<ILogObj>[] = [];

	constructor(settings?: ISettingsParam<ILogObj>, logObj?: ILogObj) {
		super({
			...settings,
			overwrite: {
				...settings?.overwrite,
				includeDefaultMetaInAddMeta: true,
				/* tslog takes everything in a folder `internal` for a part of node, as our `dataflow/internal` */
				addMeta:                     (entry, _id, _name, meta) => ({ ...entry, _meta: { ...meta as IMeta, path: callerOf(new Error('for its stack')) ?? meta?.path } })
			}
		}, logObj);
	}

	public getSubLogger(
		settings?: ISettingsParam<ILogObj>,
		logObj?: ILogObj
	): Logger<ILogObj> {
		const newSubLogger = super.getSubLogger(settings, logObj);
		this.childLoggers.push(newSubLogger);
		return newSubLogger;
	}

	public updateSettings(updater: (logger: Logger<ILogObj>) => void): void {
		updater(this);
		this.childLoggers.forEach((child) => {
			updater(child);
		});
	}

	/**
	 * make the logger and those derived from it log to a file as well
	 *
	 * Rotation needs the optional `rotating-file-stream` dependency. Without it (the slim runtime images install with
	 * `--omit=optional`) the log is appended to a single file instead.
	 */
	public logToFile(
		filename = 'flowr.log',
		options: Options = { size: '10M', interval: '1d', compress: 'gzip' }
	): void {
		const stream = rotatingStream(filename, options) ?? createWriteStream(filename, { flags: 'a' });

		this.updateSettings(l => l.attachTransport(logObj => {
			stream.write(`${JSON.stringify(logObj)}\n`);
		}));
	}
}

// based on https://tslog.js.org/#/?id=minlevel
// noinspection JSUnusedGlobalSymbols
export const enum LogLevel {
	Silly = 0,
	Trace = 1,
	Debug = 2,
	Info = 3,
	Warn = 4,
	Error = 5,
	Fatal = 6
}

export const LogLevelNames = {
	silly: LogLevel.Silly,
	trace: LogLevel.Trace,
	debug: LogLevel.Debug,
	info:  LogLevel.Info,
	warn:  LogLevel.Warn,
	error: LogLevel.Error,
	fatal: LogLevel.Fatal
} as const;
export type LogLevelName = keyof typeof LogLevelNames;

let verbose = false;

/** Set the global minimum log level by name, as a config asks for it. This changes nothing while {@link setVerbose|verbose}. */
export function setLogLevel(level: LogLevelName): void {
	if(!verbose) {
		log.updateSettings(l => {
			l.settings.minLevel = LogLevelNames[level];
		});
	}
}

/** What `--verbose` asks for: log everything, no matter the level of the configs loaded later, or only errors until one is. */
export function setVerbose(on: boolean): void {
	verbose = false;
	setLogLevel(on ? 'trace' : 'error');
	verbose = on;
}

function getActiveLog(): FlowrLogger {
	return new FlowrLogger({
		// set the default minimum level as Warn, and let all apps
		// (like the REPL) update it to whatever they want it to be
		minLevel:        LogLevel.Warn,
		type:            'pretty',
		name:            'main',
		stylePrettyLogs: true,
		prettyLogStyles: { logLevelName: { '*': ['bold', 'black', 'dim'] } }
	});
}

export const log: FlowrLogger = getActiveLog();
