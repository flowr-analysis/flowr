import type { DataflowProcessors } from '../processor';
import type { ParentInformation } from '../../r-bridge/lang-4.x/ast/model/processing/decorate';
import { RType } from '../../r-bridge/lang-4.x/ast/model/type';
import { SourceRange } from '../../util/range';
import { AnalysisPhase, type AnalysisProgressListener } from '../../project/analysis-progress';

/** Decorates the processors so that `report` learns of the file and line of every function call the dataflow analysis reaches. */
export function instrumentDataflowProgress(processors: DataflowProcessors<ParentInformation>, report: AnalysisProgressListener): DataflowProcessors<ParentInformation> {
	const processCall = processors[RType.FunctionCall];
	return {
		...processors,
		[RType.FunctionCall]: (call, data) => {
			report(AnalysisPhase.Dataflow, call.info.file, SourceRange.getStartLine(call.location));
			return processCall(call, data);
		}
	};
}
