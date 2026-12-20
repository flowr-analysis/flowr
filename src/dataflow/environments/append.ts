import type { REnvironmentInformation } from './environment';
import type { IdentifierDefinition } from './identifier';
import { padToCommonScope } from './scoping';

/** Merges two arrays of identifier definitions, unique by `nodeId` and `definedAt`. Returns `old` itself if `value` adds nothing. */
export function uniqueMergeValuesInDefinitions(old: IdentifierDefinition[], value: readonly IdentifierDefinition[]): IdentifierDefinition[] {
	let result = old;
	for(let i = 0; i < value.length; i++) {
		const v = value[i];
		/* states forked from one another hold the same definitions at the same places */
		if(v === old[i] || result.some(o => o.nodeId === v.nodeId && o.definedAt === v.definedAt)) {
			continue;
		} else if(result === old) {
			result = old.slice();
		}
		result.push(v);
	}
	return result;
}

/**
 * Adds all writes of `next` to `base` (i.e., the operations of `next` *might* happen).
 * @useInstead {@link REnvironment.append}
 */
export function appendEnvironment(base: REnvironmentInformation, next: REnvironmentInformation | undefined): REnvironmentInformation;
export function appendEnvironment(base: REnvironmentInformation | undefined, next: REnvironmentInformation): REnvironmentInformation;
export function appendEnvironment(base: undefined, next: undefined): undefined;
export function appendEnvironment(base: REnvironmentInformation | undefined, next: REnvironmentInformation | undefined): REnvironmentInformation | undefined;
export function appendEnvironment(base: REnvironmentInformation | undefined, next: REnvironmentInformation | undefined): REnvironmentInformation | undefined {
	if(base === undefined) {
		return next;
	} else if(next === undefined) {
		return base;
	}

	({ base, next } = padToCommonScope(base, next));
	// packages attached below the global env are unified branch-wise by Environment#append
	return { current: base.current.append(next.current), level: base.level };
}
