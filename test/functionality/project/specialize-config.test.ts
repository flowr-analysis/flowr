import { assert, describe, test } from 'vitest';
import { FlowrAnalyzerContext } from '../../../src/project/context/flowr-analyzer-context';
import { ProjectKind } from '../../../src/project/context/project-kind';
import { type WritableFlowrConfig, FlowrConfig, VariableResolve } from '../../../src/config';
import { withoutLogs } from '../_helper/log';
import { FlowrAnalyzerBuilder } from '../../../src/project/flowr-analyzer-builder';
import { getPlugin } from '../../../src/project/plugins/plugin-registry';
import { TreeSitterExecutor } from '../../../src/r-bridge/lang-4.x/tree-sitter/tree-sitter-executor';

/** a config specializing `overwrite` for the given `kind` */
function specializing(kind: ProjectKind, overwrite: (c: WritableFlowrConfig) => void): FlowrConfig {
	const spec = FlowrConfig.amend(FlowrConfig.default(), overwrite);
	return FlowrConfig.amend(FlowrConfig.default(), c => {
		c.specializeConfig = { [kind]: spec };
	});
}

/** a context of a shiny app (`app.R` alone suffices), analyzed with the given `config` */
function shinyContext(config: FlowrConfig): FlowrAnalyzerContext {
	const ctx = new FlowrAnalyzerContext(config, new Map());
	ctx.addRequests([{ request: 'file', content: '/app/app.R' }]);
	return ctx;
}

describe('FlowrConfig.forKind', () => {
	test('a kind without an overwrite keeps the config untouched', () => {
		const config = FlowrConfig.amend(FlowrConfig.default(), c => {
			c.specializeConfig = {};
		});
		assert.strictEqual(FlowrConfig.forKind(config, ProjectKind.Script), config);
		assert.isUndefined(FlowrConfig.forKind(config, ProjectKind.Script).project.implicitSources);
	});

	test('a package does not echo its top level, any other kind does', () => {
		const config = FlowrConfig.default();
		assert.isFalse(FlowrConfig.forKind(config, ProjectKind.Package).project.assumeImplicitEcho);
		for(const kind of [ProjectKind.Script, ProjectKind.Notebook, ProjectKind.Project, ProjectKind.ShinyApp]) {
			assert.isTrue(FlowrConfig.forKind(config, kind).project.assumeImplicitEcho, kind);
		}
	});

	test('any kind can be given an overwrite, not just shiny', () => {
		const config = FlowrConfig.amend(FlowrConfig.default(), c => {
			c.specializeConfig = { [ProjectKind.Notebook]: { project: { implicitSources: ['setup.R'] } } };
		});
		assert.deepStrictEqual(FlowrConfig.forKind(config, ProjectKind.Notebook).project.implicitSources, ['setup.R']);
	});

	test('any key can be specialized, not just the ones about the project', () => {
		const config = FlowrConfig.amend(FlowrConfig.default(), c => {
			c.specializeConfig = { [ProjectKind.Package]: { ignoreSourceCalls: true, solver: { variables: VariableResolve.Disabled } } };
		});
		const forPackage = FlowrConfig.forKind(config, ProjectKind.Package);
		assert.isTrue(forPackage.ignoreSourceCalls);
		assert.strictEqual(forPackage.solver.variables, VariableResolve.Disabled);
		assert.strictEqual(forPackage.solver.evalStrings, FlowrConfig.default().solver.evalStrings);
	});

	test('a kind can inherit another kind\'s overwrite via `inherit`', () => {
		const config = FlowrConfig.amend(FlowrConfig.default(), c => {
			c.specializeConfig = {
				[ProjectKind.Package]:  { ignoreSourceCalls: true },
				[ProjectKind.Notebook]: { inherit: ProjectKind.Package }
			};
		});
		assert.isTrue(FlowrConfig.forKind(config, ProjectKind.Notebook).ignoreSourceCalls, 'inherited from Package');
	});

	test('inherit combines with own options: own keys overwrite, other inherited keys remain', () => {
		const config = FlowrConfig.amend(FlowrConfig.default(), c => {
			c.specializeConfig = {
				[ProjectKind.Package]:  { ignoreSourceCalls: true, solver: { variables: VariableResolve.Disabled } },
				[ProjectKind.Notebook]: { inherit: ProjectKind.Package, ignoreLoadCalls: true, solver: { variables: VariableResolve.Builtin } }
			};
		});
		const forNotebook = FlowrConfig.forKind(config, ProjectKind.Notebook);
		assert.strictEqual(forNotebook.solver.variables, VariableResolve.Builtin, 'own value wins over inherited');
		assert.isTrue(forNotebook.ignoreSourceCalls, 'an inherited key with no own value stays');
		assert.isTrue(forNotebook.ignoreLoadCalls, 'an own-only key is applied');
	});

	test('an inherited array field is replaced by the child, not concatenated', () => {
		const config = FlowrConfig.amend(FlowrConfig.default(), c => {
			c.specializeConfig = {
				[ProjectKind.Package]:  { linter: { disabledRules: ['software-has-license'] } },
				[ProjectKind.Notebook]: { inherit: ProjectKind.Package, linter: { disabledRules: ['software-has-tests'] } }
			};
		});
		assert.deepStrictEqual(FlowrConfig.forKind(config, ProjectKind.Notebook).linter.disabledRules, ['software-has-tests'], 'own array replaces the inherited one');
	});

	test('disabling a rule keeps what the kind disables, an empty list does not', () => {
		const disabled = (rules: string[]) => FlowrConfig.forKind(FlowrConfig.setInConfig(FlowrConfig.default(), 'linter.disabledRules', rules), ProjectKind.Script).linter.disabledRules;
		assert.sameMembers(disabled(['nope']), ['nope', 'software-has-license', 'software-has-tests']);
		assert.deepStrictEqual(disabled([]), []);
		const forPackage = FlowrConfig.forKind(FlowrConfig.setInConfig(FlowrConfig.default(), 'linter.disabledRules', ['software-has-tests']), ProjectKind.Package);
		assert.deepStrictEqual(forPackage.linter.disabledRules, ['software-has-tests']);
	});

	test('the shipped default has notebook/unknown inherit the script linter overrides', () => {
		const forScript = FlowrConfig.forKind(FlowrConfig.default(), ProjectKind.Script).linter.disabledRules;
		assert.deepStrictEqual(FlowrConfig.forKind(FlowrConfig.default(), ProjectKind.Notebook).linter.disabledRules, forScript);
		assert.deepStrictEqual(FlowrConfig.forKind(FlowrConfig.default(), ProjectKind.Unknown).linter.disabledRules, forScript);
	});

	test('a value the user set themselves wins over the one of the kind', () => {
		const config = FlowrConfig.amend(specializing(ProjectKind.Package, c => {
			c.ignoreSourceCalls = true;
			c.solver.variables = VariableResolve.Disabled;
		}), c => {
			c.solver.variables = VariableResolve.Builtin;
		});
		const forPackage = FlowrConfig.forKind(config, ProjectKind.Package);
		assert.strictEqual(forPackage.solver.variables, VariableResolve.Builtin, 'the user set this one');
		assert.isTrue(forPackage.ignoreSourceCalls, 'but left this one to the kind');
	});

	test.each([
		['parsed', FlowrConfig.parse('{"project":{"assumeImplicitEcho":true}}')],
		['set on its path', FlowrConfig.setInConfig(FlowrConfig.default(), 'project.assumeImplicitEcho', true)]
	])('a value %s wins even if it is the default', (_, config) => {
		const forPackage = FlowrConfig.forKind(config ?? FlowrConfig.default(), ProjectKind.Package);
		assert.isTrue(forPackage.project.assumeImplicitEcho);
		assert.isTrue(forPackage.solver.resolveSource?.assumeFilesExist, 'the kind still decides what nobody configured');
	});
});

describe('FlowrConfig.Schema validates specializeConfig.inherit', () => {
	const specialize = (entry: object): string => JSON.stringify({ specializeConfig: { [ProjectKind.Notebook]: entry } });

	test('accepts a valid inherit target and keeps it', () => {
		const entry = FlowrConfig.parse(specialize({ inherit: ProjectKind.Script }))?.specializeConfig?.[ProjectKind.Notebook];
		assert.strictEqual(entry?.inherit, ProjectKind.Script);
	});
	test('accepts config-overwrite keys alongside inherit and keeps both', () => {
		const entry = FlowrConfig.parse(specialize({ inherit: ProjectKind.Script, ignoreSourceCalls: true }))?.specializeConfig?.[ProjectKind.Notebook];
		assert.strictEqual(entry?.inherit, ProjectKind.Script);
		assert.isTrue(entry?.ignoreSourceCalls);
	});
	test('rejects an inherit target that is not a project kind', () => {
		assert.isUndefined(withoutLogs(() => FlowrConfig.parse(specialize({ inherit: 'not-a-kind' }))));
	});
});

describe('The config of an analysis', () => {
	test('is specialized for the kind of the project', () => {
		const ctx = shinyContext(specializing(ProjectKind.ShinyApp, c => {
			c.ignoreSourceCalls = true;
		}));
		assert.strictEqual(ctx.projectKind(), ProjectKind.ShinyApp);
		assert.isTrue(ctx.config.ignoreSourceCalls);
		assert.isFalse(ctx.baseConfig.ignoreSourceCalls, 'the config as given stays untouched');
	});

	test('is the one given if nothing is specialized', () => {
		const config = FlowrConfig.amend(FlowrConfig.default(), c => {
			c.specializeConfig = undefined;
		});
		assert.strictEqual(shinyContext(config).config, config);
	});

	test('follows the kind as the files classifying the project arrive', () => {
		const config = specializing(ProjectKind.ShinyApp, c => {
			c.ignoreSourceCalls = true;
		});
		const ctx = new FlowrAnalyzerContext(config, new Map());
		assert.isFalse(ctx.config.ignoreSourceCalls, 'nothing marks this a shiny app yet');
		ctx.addRequests([{ request: 'file', content: '/app/app.R' }]);
		assert.isTrue(ctx.config.ignoreSourceCalls);
	});

	test('is resolved once per kind', () => {
		const ctx = shinyContext(specializing(ProjectKind.ShinyApp, c => {
			c.ignoreSourceCalls = true;
		}));
		assert.strictEqual(ctx.config, ctx.config, 'the same kind resolves to the same config');
	});

	test('resetConfig discards runtime updates, reverting to the base (specialized) config', () => {
		const ctx = shinyContext(specializing(ProjectKind.ShinyApp, c => {
			c.ignoreLoadCalls = true;
		}));
		ctx.updateConfig({ ignoreSourceCalls: true });
		assert.isTrue(ctx.config.ignoreSourceCalls);
		ctx.resetConfig();
		assert.isFalse(ctx.config.ignoreSourceCalls, 'the runtime update is gone');
		assert.isTrue(ctx.config.ignoreLoadCalls, 'the kind specialization still applies');
	});
});

describe('The plugins of a builder', () => {
	const count = (builder: FlowrAnalyzerBuilder) => [...builder.setParser(new TreeSitterExecutor()).buildSync().context().plugins.values()].flat().length;
	const all = FlowrConfig.default().defaultPlugins.length;

	test('are replaced by those of a new config', () => {
		assert.strictEqual(count(new FlowrAnalyzerBuilder().setConfig(FlowrConfig.default())), all);
		assert.strictEqual(count(new FlowrAnalyzerBuilder().registerPlugins('versions:sigdb').setConfig(FlowrConfig.default())), all + 1, 'but what the user registered stays');
	});

	test.each([
		['configure', (b: FlowrAnalyzerBuilder) => b.configure('defaultPlugins', [])],
		['amendConfig', (b: FlowrAnalyzerBuilder) => b.amendConfig(c => {
			c.defaultPlugins = [];
		})]
	])('follow %s', (_name, change) => {
		assert.strictEqual(count(change(new FlowrAnalyzerBuilder())), 0);
		assert.strictEqual(count(new FlowrAnalyzerBuilder().unregisterPlugins('loading-order:description').configure('ignoreLoadCalls', true)), all - 1, 'but unrelated changes keep them');
	});

	test.each(['loading-order:description', getPlugin('loading-order:description', [])?.name ?? ''])('can be removed one by one as %s', name => {
		assert.strictEqual(count(new FlowrAnalyzerBuilder().unregisterPlugins(name)), all - 1);
	});
});
