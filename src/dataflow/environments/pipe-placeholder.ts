import type { BrandedIdentifier } from './identifier';

/** The name that stands for the value piped in on the right-hand side of a pipe. */
export const PipePlaceholder = {
	/** the placeholder of R's native pipe, as in `x |> f(y = _)` */
	Native:   '_' as BrandedIdentifier,
	/** the placeholder of magrittr's pipes, as in `x %>% f(y, .)` */
	Magrittr: '.' as BrandedIdentifier
} as const;
