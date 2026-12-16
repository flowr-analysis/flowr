import { type BrandedIdentifier, type BrandedNamespace, Identifier, PkgName } from '../identifier';
import { MeasurementLevel, type ScaleFacts } from '../scale-facts';

export const ScaleFactsOfPackages: Readonly<Record<BrandedNamespace, Readonly<Record<BrandedIdentifier, ScaleFacts>>>> = {
	base: {
		'factor': { yieldsBy: { defaults: { ordered: 'FALSE' }, cases:    [
			{ when: { ordered: 'TRUE' },  yields: MeasurementLevel.Ordinal },
			{ when: { ordered: 'FALSE' }, yields: MeasurementLevel.Nominal }
		] } },
		'as.factor':  { yields: MeasurementLevel.Nominal },
		'ordered':    { yields: MeasurementLevel.Ordinal },
		'as.ordered': { yields: MeasurementLevel.Ordinal },
		'cut':        { yields: MeasurementLevel.Ordinal },
		'as.numeric': { keeps: 'x' },
		'as.integer': { keeps: 'x' }
	}
};

export const scaleFactsOf = (id: Identifier): ScaleFacts | undefined =>
	ScaleFactsOfPackages[Identifier.getNamespace(id) ?? PkgName.Base]?.[Identifier.getName(id)];

export const namesWithScaleFacts = (): readonly Identifier[] =>
	Object.entries(ScaleFactsOfPackages).flatMap(([namespace, names]) => Object.keys(names).map(name => Identifier.make(name, namespace)));
