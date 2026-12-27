import { Dom } from '../page-lib/dom';
import type { Guards } from './database';
import { spokenOf } from './contract-formals';
import { grouped, hasEscapes, linkedGroups, sharedEscapes, withoutEscapes } from '../../src/dataflow/fn/guards/condition-grouping';
import { splitRCode } from '../../src/util/text/args';

/*
 * How a contract reads, shared by the signature browser and the playground: the formals in their hues, the operators set
 * apart, and the conditions broken at their top-level connectives.
 */

export type Part = string | Node;

/** each formal in its own color and the operators set apart, so a long condition reads at a glance */
function marker(search: (q: string) => string, formals: readonly string[], result = false, calls: NonNullable<Guards[10]> = []): (code: string) => (string | HTMLElement)[] {
	return code => parens(grouped(code).split(/(\|\||&&|[<>=!]=|!|%in%|(?:\b[A-Za-z.][A-Za-z0-9._]*::)?\b[A-Za-z.][A-Za-z0-9._]*\b(?:\()?)/).filter(part => part !== '').flatMap(part => {
		if(Operators[part] !== undefined) {
			return [Dom.titled(Dom.element('span', Operators[part][0], part), Operators[part][1])];
		} else if(result && part === 'result') {
			return [Dom.titled(Dom.element('span', 'arg result', part), 'the value a call returns normally')];
		} else if(formals.includes(part)) {
			return [formalMark(Dom.element('span', 'arg ' + hueOf(formals.indexOf(part)), part), part)];
		} else if(/^(?:[A-Za-z.][A-Za-z0-9._]*::)?[A-Za-z.][A-Za-z0-9._]*\($/.test(part)) {
			/* a function called in the condition leads to what is known of it */
			const fn = part.slice(0, -1);
			/* the package shows on hover, also where R attaches it and the condition leaves it out */
			const qualified = calls.find(([shown]) => shown === fn)?.[1] ?? fn;
			return [Dom.link('fn', fn, search(qualified), qualified + ': ' + (FunctionAbout[fn] ?? 'search for it')), '('];
		}
		return [ClaimAbout[part] === undefined ? part : Dom.titled(Dom.element('abbr', undefined, part), ClaimAbout[part])];
	}));
}

/** the parentheses within the plain text of a rendered condition, each pair in the color of its depth so it is easy to see which close which */
function parens(parts: readonly (string | HTMLElement)[]): (string | HTMLElement)[] {
	let depth = 0;
	return parts.flatMap(part => typeof part !== 'string' ? [part] : part.split(/([()])/).filter(p => p !== '').map(p => {
		if(p === '(') {
			return Dom.element('span', `paren p${depth++ % 3}`, p);
		} else if(p === ')') {
			return Dom.element('span', `paren p${--depth % 3}`, p);
		}
		return p;
	}));
}

/** what the functions conditions are usually written with check, so a reader can follow a condition without the manual */
const FunctionAbout: Readonly<Record<string, string>> = {
	'length':         'the number of elements',
	'nchar':          'the number of characters of each string',
	'nrow':           'the number of rows, NULL for what has no dimensions',
	'ncol':           'the number of columns, NULL for what has no dimensions',
	'typeof':         'the internal type of a value',
	'inherits':       'whether the class attribute names one of the given classes',
	'is.numeric':     'TRUE for integer and double values without a class that says otherwise, FALSE for factors',
	'is.function':    'TRUE for closures, builtins, and specials',
	'is.null':        'TRUE only for NULL',
	'is.na':          'which elements are NA',
	'anyNA':          'whether any element is NA',
	'is.object':      'whether the value has a class attribute',
	'is.environment': 'TRUE for environments',
	'is.character':   'TRUE for character vectors',
	'is.logical':     'TRUE for logical vectors',
	'is.list':        'TRUE for lists and pairlists',
	'exists':         'whether a name is bound',
	'missing':        'whether the argument was left out of the call',
	'all':            'whether every element is TRUE',
	'any':            'whether some element is TRUE',
	'trunc':          'the number with its fraction dropped',
	'NROW':           'the number of rows, the length for a vector',
	'NCOL':           'the number of columns, 1 for a vector',
	'pmatch':         'the position of the value among the choices, matching a unique prefix as well, NA if there is none',
	'succeeds':       'flowR notation: evaluating the call does not raise an error',
	'match.arg':      'the choice the argument names, a unique prefix as well, failing for anything else',
	'match.fun':      'the function a value stands for: the function itself, or the one a name or symbol is bound to, failing otherwise'
};

/** the R version a contract was read off and the day, `R 4.5.3 · updated 2026-04-01`, from the `version@date` of {@link Guards}, empty for a stated one */
export function originWords(origin: string): string {
	const [r, date] = origin.split('@');
	return origin === '' ? '' : 'R ' + r + (date === undefined ? '' : ' \u00b7 updated ' + date);
}

/** where a contract comes from: read off the R code of the function, or stated by flowR for one written in C */
export function originTag(origin: string): HTMLElement {
	return origin === ''
		? Dom.titled(Dom.element('span', 'origin stated', 'stated'), 'flowR states this of a function written in C')
		: Dom.titled(
			Dom.element('span', 'origin inferred', 'inferred'),
			'inferred by reading the R code of the function (' + originWords(origin) + '), so another version of R may ask for less or more'
		);
}

/** the formals a relation speaks of, in the order of the signature */
export function related(holds: string, formals: readonly string[]): string[] {
	// eslint-disable-next-line flowr/replacement-pattern -- `escapeRegex` lives beside node built-ins the browser bundle cannot resolve
	return formals.filter(f => new RegExp('\\b' + f.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b').test(holds));
}

/** Regroups a rendered condition into segments starting at its top-level connectives, so a long one breaks there */
export function breakAtTop(code: HTMLElement): void {
	const segments: Node[][] = [[]];
	let depth = 0;
	for(const node of code.childNodes) {
		const cls = node instanceof HTMLElement ? node.classList : undefined;
		const last = segments[segments.length - 1];
		if(depth === 0 && last.length > 0 && cls !== undefined && (cls.contains('and') || cls.contains('or') || cls.contains('unless'))) {
			segments.push([node]);
		} else {
			last.push(node);
		}
		const text = node.textContent ?? '';
		depth += text.split(/[([{]/).length - text.split(/[)\]}]/).length;
	}
	if(segments.length > 1) {
		code.replaceChildren(...segments.flatMap((nodes, at) => {
			const segment = Dom.element('span', 'seg');
			segment.append(...nodes);
			return at > 0 ? [' ', segment] : [segment];
		}));
	}
}

/** one row of a contract table, laid out like the rows of the packages */
export function contractRow(cls: string, ...cells: readonly (string | Node)[][]): HTMLElement {
	const row = Dom.element('div', 'crow ' + cls);
	row.append(...cells.map(cell => (span => (span.append(...cell), span))(Dom.element('span'))));
	return row;
}

/** Where a contract is shown, which decides what its parts lead to. */
export interface ContractPlace {
	/** what goes above the table, given the box to put more below, like where the function is written and how it takes part in S3 dispatch */
	readonly head?:   (box: HTMLElement) => readonly HTMLElement[]
	/** where a function a condition calls is looked up */
	readonly search:  (q: string) => string
	/** a function named as one passing a failure on */
	readonly located: (fn: string) => Part[]
	/** where the failing code of the `at`-th condition is, from the `fn:line:column` of the reason, `raiser` the function raising it */
	readonly failing: (loc: string, raiser: string, at: number) => { readonly parts: readonly Part[], readonly url?: string }
}

/** a formal as a chip in its hue, lit together with every other part speaking of it */
export function formalChip(formals: readonly string[]): (formal: string) => HTMLElement {
	return formal => formalMark(Dom.element('code', 'arg ' + hueOf(formals.indexOf(formal)), formal), formal);
}

/** What a call has to fulfill: per formal what holds, then, opened on demand, each condition with what fails without it and where. A default of a formal has no part in this */
export function contract(name: string, guards: Guards, formals: readonly string[], place: ContractPlace): HTMLElement {
	const [requires, stated, because = [], , relations = [], required = [], returns = [], , , , calls = []] = guards;
	const marked = marker(place.search, formals, false, calls);
	const chip = formalChip(formals);
	const anded = (parts: readonly string[]) => parts.flatMap((part, at) => [
		...at > 0 ? [Dom.element('span', 'and word', ' and ')] : [],
		...marked(part)
	]);
	const box = Dom.element('div', 'contract');
	box.append(...place.head?.(box) ?? []);
	/* a formal may have several claims, each said in a row of its own */
	const parts = new Map<string, string[]>();
	for(const [formal, said] of stated) {
		parts.set(formal, [...parts.get(formal) ?? [], ...said]);
	}
	const rows = Dom.element('div', 'ctable');
	const ownConditions = spokenOf(guards, formals).filter(f => required.includes(f) || (parts.get(f) ?? []).length > 0)
		.map(formal => ({ formal, conditions: [...required.includes(formal) ? ['!missing(' + formal + ')'] : [], ...parts.get(formal) ?? []] }));
	const jointConditions = relations.map(([holds, unless]) => unless === '' ? holds : `${holds} unless ${unless}`);
	/* what lets many conditions through is said once, above them, and each keeps only its own ways through; a formal's other conditions stay in a row of their own */
	const candidate = sharedEscapes([...ownConditions.flatMap(r => r.conditions), ...jointConditions].map(c => [c]));
	/* said apart only when it lets through the claims of more than one formal, a formal's own claims stay in its row */
	const sharers = new Set([...ownConditions.filter(r => r.conditions.some(c => hasEscapes([c], candidate))).map(r => r.formal), ...jointConditions.some(c => hasEscapes([c], candidate)) ? [''] : []]);
	const shared = sharers.size >= 2 ? candidate : [];
	const inside = (condition: string) => hasEscapes([condition], shared);
	const ownRow = (formal: string, conditions: readonly string[], within: boolean) => {
		const said = Dom.element('code', 'cond');
		said.append(...anded(within ? conditions.map(c => withoutEscapes(c, shared)) : conditions));
		/* a row is about its one formal, the others a claim depends on show in their hue within it */
		const others = related(said.textContent ?? '', formals).filter(f => f !== formal);
		return {
			formals: [formal, ...others],
			inside:  within,
			row:     formalMark(
				contractRow(
					'claim',
					[Dom.titled(chip(formal), others.length > 0 ? 'depends on ' + others.join(', ') + ' as well' : undefined)],
					[said]
				),
				formal
			)
		};
	};
	const own = ownConditions.flatMap(({ formal, conditions }) => {
		const shares = conditions.filter(inside), rest = conditions.filter(c => !inside(c));
		return [...rest.length > 0 ? [ownRow(formal, rest, false)] : [], ...shares.length > 0 ? [ownRow(formal, shares, true)] : []];
	});
	const joint = jointConditions.map(condition => {
		const said = Dom.element('code', 'cond');
		const within = inside(condition);
		/* one condition, so the `unless` and what it groups read alike in every row */
		said.append(...marked(within ? withoutEscapes(condition, shared) : condition));
		const between = related(splitRCode(condition, ' unless ')[0], formals);
		return {
			formals: between,
			inside:  within,
			row:     contractRow(
				'claim relation',
				between.flatMap((f, at) => [...at > 0 ? [Dom.element('span', 'and word', ' and ')] : [], chip(f)]),
				[said]
			)
		};
	});
	/* the formals that depend on each other read together, each formal before the relations between them, a line apart from the next group */
	const ordered = [...linkedGroups(formals, [...own, ...joint].map(r => r.formals)).map(group => [...own.filter(r => group.includes(r.formals[0])), ...joint.filter(r => group.includes(r.formals[0]))]), joint.filter(r => r.formals.length === 0)];
	const sharing = ordered.flat().filter(r => r.inside);
	for(const group of ordered.map(g => g.filter(r => !r.inside))) {
		group[0]?.row.classList.toggle('gstart', rows.childElementCount > 0);
		rows.append(...group.map(r => r.row));
	}
	if(sharing.length > 0) {
		const said = Dom.element('code', 'cond');
		said.append(...marked(shared.join(' || ')), Dom.element('span', 'muted', ' lets each of these through'));
		const head = contractRow(
			'claim escapes',
			[Dom.titled(Dom.element('span', 'unless word', 'unless'), 'what follows lets a call through each of the conditions below')],
			[said]
		);
		head.classList.toggle('gstart', rows.childElementCount > 0);
		for(const r of sharing) {
			r.row.classList.add('within');
		}
		rows.append(head, ...sharing.map(r => r.row));
	}
	if(returns.length > 0) {
		const said = Dom.element('code', 'cond');
		const result = marker(place.search, formals, true, calls);
		said.append(...returns.flatMap((part, at) => [...at > 0 ? [Dom.element('span', 'and word', ' and ')] : [], ...result(part)]));
		rows.append(contractRow(
			'claim result',
			[Dom.titled(Dom.element('code', 'arg result', 'result'), 'the value a call returns normally')],
			[said]
		));
	}
	box.append(rows);
	const conditions = because.length > 0 ? because : splitRCode(requires, ' && ').filter(part => part !== '').map(part => [part, '', '', '', ''] as const);
	if(conditions.length > 0) {
		const why = Dom.element('details', 'why');
		why.addEventListener('click', event => event.stopPropagation());
		why.append(Dom.element('summary', undefined, 'detailed conditions and failures'));
		const table = Dom.element('div', 'ctable');
		table.append(...conditions.map(([holds, kind, fails, via, message, reads = '', brief = '', loc = ''], index) => {
			/* what reads better than flowR's notation is shown, the condition as R evaluates it on hover */
			const code = Dom.titled(Dom.element('code', 'cond'), reads === '' ? undefined : holds);
			code.append(...marked(reads === '' ? holds : reads));
			const chain = via === '' ? [] : via.split(', ');
			const from = Dom.element('span', 'from');
			const shown = brief === '' ? fails : brief;
			const where = place.failing(loc, chain.at(-1) ?? name, index);
			if(message !== '') {
				from.append(Dom.element('q', 'message', message));
				if(fails !== '') {
					from.append(Dom.element('span', 'sep', ' \u00b7 '));
				}
			}
			if(fails !== '') {
				const at = where.url === undefined
					? Dom.titled(Dom.element('code', 'at', shown), fails)
					: Dom.link('at', shown, where.url, fails);
				const raised = kind === 'explicit' ? 'raised by ' : 'raised by R in ';
				from.append(Dom.element('span', 'where', raised), at, ' in ', ...where.parts);
			}
			if(chain.length >= 2) {
				const callers = chain.slice(0, -1).flatMap((fn, at) => [...at > 0 ? ['; '] : [], ...place.located(fn)]);
				from.append(Dom.element('span', 'via', ', reached through '), ...callers);
			}
			return contractRow('condition', [code], [from]);
		}));
		why.append(table);
		box.append(why);
	}
	for(const code of box.querySelectorAll<HTMLElement>('code.cond')) {
		breakAtTop(code);
	}
	/* hovering a formal anywhere lights it up everywhere in the contract */
	box.addEventListener('mouseover', event => light(box, (event.target as HTMLElement | null)?.closest<HTMLElement>('[data-formal]')?.dataset.formal));
	box.addEventListener('mouseout', () => light(box, undefined));
	return box;
}

/** marks `node` as speaking of `formal`, see {@link light} */
export function formalMark<T extends HTMLElement>(node: T, formal: string): T {
	node.dataset.formal = formal;
	return node;
}

/** lights up everything in `box` that speaks of `formal`, and nothing if there is none */
export function light(box: HTMLElement, formal: string | undefined): void {
	for(const node of box.querySelectorAll('.lit')) {
		node.classList.remove('lit');
	}
	if(formal !== undefined) {
		for(const node of box.querySelectorAll<HTMLElement>('[data-formal]')) {
			node.classList.toggle('lit', node.dataset.formal === formal);
		}
	}
}

/** the operators a condition is read by, each in a color of its own */
const Operators: Readonly<Record<string, readonly [cls: string, about: string]>> = {
	'!':        ['not', 'not'],
	'&&':       ['and', 'and'],
	'||':       ['or', 'or'],
	'==':       ['cmp', 'equals'],
	'!=':       ['cmp', 'differs from'],
	'<=':       ['cmp', 'at most'],
	'>=':       ['cmp', 'at least'],
	'%in%':     ['cmp', 'is one of'],
	'in':       ['cmp', 'is one of the set that follows'],
	'and':      ['and word', 'and'],
	'unless':   ['unless word', 'unless the following holds, which lets the call through anyway'],
	'if':       ['if word', 'only if the following holds'],
	'pmatches': ['cmp', 'is one of the set that follows, or a prefix that picks out only one of them, as pmatch and match.arg allow'],
	'not':      ['not word', 'not']
};

const Hues = 6;

/** the color class of the formal at the given position of the signature */
export function hueOf(at: number): string {
	return 'hue' + String(Math.max(at, 0) % Hues);
}

/** what the words of a claim mean, so a reader need not know R's internals to read them */
const ClaimAbout: Readonly<Record<string, string>> = {
	NULL:        'NULL itself',
	logical:     'TRUE, FALSE, or NA values',
	integer:     'typeof is "integer", which includes factors',
	double:      'typeof is "double", which includes Dates and times',
	complex:     'complex numbers',
	character:   'strings',
	raw:         'raw bytes',
	list:        'a list, which includes data frames',
	pairlist:    'a pairlist, as formals() gives',
	function:    'a closure, builtin, or special',
	environment: 'an environment',
	symbol:      'a name, like quote(a)',
	language:    'a call, like quote(f(a))',
	expression:  'an expression vector',
	other:       'anything else, like an S4 object or an external pointer',
};
