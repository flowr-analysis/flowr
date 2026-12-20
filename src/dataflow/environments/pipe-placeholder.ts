import type { BrandedIdentifier } from './identifier';

/** the placeholder of R's native pipe, as in `x |> f(y = _)` */
const NativePlaceholder: BrandedIdentifier = '_';

/** the placeholder of magrittr's pipes, as in `x %>% f(y, .)` */
const MagrittrPlaceholder: BrandedIdentifier = '.';

/** The name that stands for the value piped in on the right-hand side of a pipe. */
export const PipePlaceholder = {
	/** the placeholder of R's native pipe, as in `x |> f(y = _)` */
	Native:   NativePlaceholder,
	/** the placeholder of magrittr's pipes, as in `x %>% f(y, .)` */
	Magrittr: MagrittrPlaceholder
} as const;
