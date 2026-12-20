import { DescriptionFile, descriptionFileLog } from '../file-plugins/flowr-analyzer-description-file-plugin';
import { SemVer } from 'semver';
import { FlowrAnalyzerLoadingOrderPlugin } from './flowr-analyzer-loading-order-plugin';
import type { FlowrAnalyzerContext } from '../../context/flowr-analyzer-context';
import type { RParseRequest } from '../../../r-bridge/retriever';
import { RPath } from '../../../util/files';
import { isNotUndefined } from '../../../util/assert';

/** The rank of the longest entry `path` ends with, comparing whole path segments: `R/unix/a.R` is `unix/a.R` or `a.R`, but `ba.R` is not `a.R`. */
function collateRank(path: string, ranks: ReadonlyMap<string, number>): number | undefined {
	const segments = RPath.normalize(path).split('/');
	return segments.map((_, i) => ranks.get(segments.slice(i).join('/'))).find(isNotUndefined);
}

/**
 * This plugin extracts loading order information from R `DESCRIPTION` files.
 * It looks at the `Collate` field to determine the order in which files should be loaded.
 * If no `Collate` field is present, it does nothing.
 */
export class FlowrAnalyzerLoadingOrderDescriptionFilePlugin extends FlowrAnalyzerLoadingOrderPlugin {
	public readonly name = 'flowr-analyzer-package-version-description-file-plugin';
	public readonly description = 'Orders the files by the Collate field of a DESCRIPTION file.';
	public readonly version = new SemVer('0.1.0');

	process(ctx: FlowrAnalyzerContext): void {
		const deps = DescriptionFile.single(ctx, 'No description file found, cannot determine loading order from Collate field.');
		if(deps === undefined) {
			return;
		}
		const collate = deps.collate();
		if(collate) {
			/* we probably have to do some more guesswork here */
			const unordered = ctx.files.loadingOrder.getUnorderedRequests();
			const ranks = new Map(collate.map((c, i) => [RPath.normalize(c), i]));
			const rankOf = (r: RParseRequest) => (r.request === 'file' ? collateRank(r.content, ranks) : undefined) ?? collate.length;
			const sorted = unordered.slice().sort((a, b) => rankOf(a) - rankOf(b));
			ctx.files.loadingOrder.addGuess(sorted, true);
		} else {
			descriptionFileLog.info(`No Collate field in DESCRIPTION file ${deps.path().toString()}`);
		}
	}
}