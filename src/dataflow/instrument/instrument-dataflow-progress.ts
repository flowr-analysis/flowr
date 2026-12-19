import type { DataflowProcessors } from '../processor';
import type { ParentInformation } from '../../r-bridge/lang-4.x/ast/model/processing/decorate';
import type { RProjectFile } from '../../r-bridge/lang-4.x/ast/model/nodes/r-project';
import { RType } from '../../r-bridge/lang-4.x/ast/model/type';
import { SourceRange } from '../../util/range';
import { AnalysisPhase, type AnalysisProgressListener } from '../../project/analysis-progress';

/**
 * Decorates the processors so that `report` learns of the file and line of every function call the dataflow analysis reaches,
 * and of how many lines of all `files` that is. A file that is not one of them (e.g., because the code sources it) has no such share.
 */
export function instrumentDataflowProgress<OtherInfo>(processors: DataflowProcessors<ParentInformation>, files: readonly RProjectFile<OtherInfo & ParentInformation>[], report: AnalysisProgressListener): DataflowProcessors<ParentInformation> {
	const processCall = processors[RType.FunctionCall];
	const linesBefore = new Map<string | undefined, number>();
	let total = 0;
	for(const { filePath, root } of files) {
		linesBefore.set(filePath, total);
		total += SourceRange.getEndLine(root.children.at(-1)?.info.fullRange) ?? 0;
	}
	return {
		...processors,
		[RType.FunctionCall]: (call, data) => {
			const file = call.info.file;
			const line = SourceRange.getStartLine(call.location);
			const before = linesBefore.get(file);
			report(AnalysisPhase.Dataflow, { file, line, total, done: before === undefined || line === undefined ? undefined : before + line });
			return processCall(call, data);
		}
	};
}
