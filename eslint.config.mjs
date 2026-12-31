import flowr from '@eagleoutice/eslint-config-flowr';

/**
 * Rules that are about this repository rather than about TypeScript, so they live with it.
 */
const local = {
	rules: {
		/**
		 * Two doc comments in a row mean the first one documents nothing: it happens when a declaration is
		 * inserted between an existing comment and what it described, which silently re-labels both.
		 */
		'no-orphaned-doc-comment': {
			meta: {
				type:     'problem',
				docs:     { description: 'disallow a doc comment that is immediately followed by another one' },
				messages: { orphaned: 'this doc comment is followed by another one, so it describes nothing' },
				schema:   []
			},
			create(context) {
				const source = context.sourceCode ?? context.getSourceCode();
				return {
					Program() {
						const docs = source.getAllComments().filter(c => c.type === 'Block' && c.value.startsWith('*'));
						for(let at = 1; at < docs.length; at++) {
							const before = docs[at - 1];
							/*
							 * Directly one under the other, no blank line between: a file header standing above
							 * the first declaration of a file is a paragraph of its own and says something.
							 */
							if(/^[^\S\n]*\n[^\S\n]*$/.test(source.text.slice(before.range[1], docs[at].range[0]))) {
								context.report({ loc: before.loc, messageId: 'orphaned' });
							}
						}
					}
				};
			}
		}
	}
};

export default [...flowr, {
	/* the browser build's stand-ins for node's built-ins, the playground's service worker, and the install guard are plain JS, outside the TypeScript project, and the generated data files are not hand-formatted */
	ignores: ['scripts/playground/empty.js', 'scripts/playground/path-shim.js', 'scripts/playground/webr-guard.js', 'scripts/prepare.js', 'scripts/test-docker.js', 'scripts/test-changed.mjs', 'scripts/merge-test-parts.mjs', 'scripts/test-select.mjs', 'src/data/*.generated.ts']
}, {
	plugins: { local },
	rules:   {
		'local/no-orphaned-doc-comment': 'error',
		/* one statement per module, with inline `type` specifiers instead of a separate `import type` */
		'import-x/no-duplicates':        ['error', { considerQueryString: true, 'prefer-inline': true }]
	},
}, {
	/* a semantic type must not silently turn into a plain string or number */
	files: ['src/**/*.ts', 'test/**/*.ts'],
	rules: { 'flowr/no-semantic-widening': 'error', 'flowr/no-node-id-parsing': 'error' },
}, {
	files:   ['src/**/*.ts', 'scripts/**/*.ts'],
	ignores: ['src/abstract-interpretation/**'],
	rules:   {
		'no-restricted-syntax': ['error',
			{ selector: "CallExpression[callee.property.name='forEach']", message: 'Use `for ... of` instead of `forEach`, it reads better and can be left early.' },
			{ selector: "CallExpression[callee.property.name=/^(outgoing|ingoing)Edges$/]:matches([callee.object.name='graph'], [callee.object.property.name='graph']):not([callee.object.object.name='cfg'])", message: 'Use `edgesFrom` or `edgesTo` to read the edges of a dataflow graph, `outgoingEdges` drops what the graph keeps by edge type.' },
			{ selector: "ForOfStatement[right.callee.property.name=/^edges(From|To)$/] > BlockStatement.body[body.length=1] > IfStatement > :matches(CallExpression.test[callee.property.name='includesType'], LogicalExpression.test[operator='&&'] CallExpression.left[callee.property.name='includesType'])", message: 'Use `edgesWith` or `edgesToWith` to look at the edges of some types only (and keep the check, they may hand back others as well).' }
		]
	}
}];
