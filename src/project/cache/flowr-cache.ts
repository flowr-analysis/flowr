import { assertUnreachable } from '../../util/assert';
import type { StringableContent } from '../context/flowr-file';

/**
 * Invalidation events describe how the cached analyzer state became stale.
 *
 * The current codebase triggers these events in three main ways:
 * - {@link InvalidationEventType.Full}: emitted by explicit reset flows such as
 *   {@link FlowrAnalyzerContext#reset} or {@link FlowrAnalyzerCache#reset}. Use this
 *   when the whole project state should be treated as stale.
 * - {@link InvalidationEventType.SingleFileInvalidate}: emitted by
 *   {@link FlowrFile#invalidate}, including {@link FlowrInlineTextFile#updateInlineContent},
 *   when one known file changed.
 * - {@link InvalidationEventType.ProjectChange}: emitted when files, requests, or dependencies
 *   are added to the {@link FlowrAnalyzerContext}. Plugins that run as part of
 *   an analysis add to {@link FlowrAnalyzerContext#files} directly, which does not restart the analysis.
 */
export const enum InvalidationEventType {
	Full = 'full',
	SingleFileInvalidate = 'single-file-invalidate',
	ProjectChange = 'project-change',
}

/**
 * Invalidation event for a single file identified by {@link filePath}.
 *
 * {@link oldContent} contains the file content from immediately before the
 * change that triggered this event. In other words, it is the pre-change content
 * for this invalidation, not necessarily the content from the last completed
 * analysis run.
 */
export interface SingleFileInvalidationEvent<Content extends StringableContent = StringableContent> {
	readonly type:       InvalidationEventType.SingleFileInvalidate;
	readonly oldContent: Content | undefined;
	readonly filePath:   string;
}

/** Invalidation event for files, requests, or dependencies added to the project. */
export interface ProjectChangeInvalidationEvent {
	readonly type:       InvalidationEventType.ProjectChange;
	/** whether these are only further scripts to analyze, which no analysis so far looked for */
	readonly onlyExtend: boolean;
}

export type InvalidationEvent<Content extends StringableContent = StringableContent> =
	{ type: InvalidationEventType.Full }
 |  ProjectChangeInvalidationEvent
 |  SingleFileInvalidationEvent<Content>;

export type InvalidationEventHandler<Content extends StringableContent = StringableContent> = (event: InvalidationEvent<Content>) => void;

export interface InvalidationEventReceiver<Content extends StringableContent = StringableContent> {
	receive: InvalidationEventHandler<Content>
}

/**
 * The {@link InvalidationEventReceiver.receive} of every context that only caches project-wide state: a full
 * invalidation drops it, a change of the project leaves it valid.
 * @param target - The receiver whose state is dropped.
 */
export function resetOnFullInvalidation(target: { reset(): void }, event: InvalidationEvent): void {
	const type = event.type;
	switch(type) {
		case InvalidationEventType.Full:
			target.reset();
			break;
		case InvalidationEventType.SingleFileInvalidate:
		case InvalidationEventType.ProjectChange:
			break;
		default:
			assertUnreachable(type);
	}
}

/** Central class for caching analysis results in FlowR. */
export abstract class FlowrCache<Cache> implements InvalidationEventReceiver {
	private value: Cache | undefined = undefined;

	receive(event: InvalidationEvent): void {
		const type = event.type;
		/* we will update this as soon as we support incremental update patterns */
		switch(type) {
			case InvalidationEventType.Full:
			case InvalidationEventType.SingleFileInvalidate:
			case InvalidationEventType.ProjectChange:
				this.value = undefined;
				break;
			default:
				assertUnreachable(type);
		}
	}

	/**
	 * Get the cached value or compute it if not present.
	 */
	protected computeIfAbsent(force: boolean | undefined, compute: () => Cache): Cache {
		if(this.value === undefined || force) {
			this.value = compute();
		}
		return this.value;
	}
}
