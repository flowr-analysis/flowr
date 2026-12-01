import { error } from 'console';
import { Q } from '../../search/flowr-search-builder';
import { isUndefined } from '../../util/assert';
import { MergeableRecord } from '../../util/objects';
import { LintingResult, LintingResultCertainty, LintingRule, LintingRuleCertainty, prettyPrintAt } from '../linter-format';
import { LintingRuleTag } from '../linter-tags';

export enum Version{
    GreaterEqual = '>=',
    LesserEqual = '<=',
    Equal = '=',
    Greater = '>',
    Lesser = '<'
} 

export interface PackageVersionResult extends LintingResult {
    name: string,
    version: string,
    relation: Version
    
}

export interface PackageVersionConfig extends MergeableRecord {
    excludePackages: {
        name: string,
        version: string,
        relation: Version
    }[]
}

export type PackageVersionMetadata = MergeableRecord;

//todo: argumente sollen readonly sein
function doesRelationApply(sigVersion: string, constraintVersion: string, relation: Version): boolean {
    const sigVersionN = sigVersion.split('.').map(Number).filter(elem => {
        return !isNaN(elem)
    });
    const constraintVersionN = constraintVersion.split('.').map(Number).filter(elem => {
        return !isNaN(elem)
    });
    //Versions not in the right format
    if(sigVersionN.length !== 3 || constraintVersionN.length !== 3){
        throw error('Version does not have the correct format')
    }
    let result;
    switch(relation){
        case Version.Equal:
            result = (sigVersionN[0] === constraintVersionN[0]) && (sigVersionN[1] === constraintVersionN[1]) && (sigVersionN[2] === constraintVersionN[2])
            break;
        case Version.Greater:
            result = (sigVersionN[0] > constraintVersionN[0]) || (sigVersionN[0] === constraintVersionN[0]) && (sigVersionN[1] > constraintVersionN[1]) || (sigVersionN[0] === constraintVersionN[0]) && (sigVersionN[1] === constraintVersionN[1]) && (sigVersionN[2] > constraintVersionN[2]);
            break;
        case Version.GreaterEqual:
            result = (sigVersionN[0] >= constraintVersionN[0]) || (sigVersionN[0] === constraintVersionN[0]) && (sigVersionN[1] >= constraintVersionN[1]) || (sigVersionN[0] === constraintVersionN[0]) && (sigVersionN[1] === constraintVersionN[1]) && (sigVersionN[2] >= constraintVersionN[2])
            break;
        case Version.Lesser:
            result = (sigVersionN[0] < constraintVersionN[0]) || (sigVersionN[0] === constraintVersionN[0]) && (sigVersionN[1] < constraintVersionN[1]) || (sigVersionN[0] === constraintVersionN[0]) && (sigVersionN[1] === constraintVersionN[1]) && (sigVersionN[2] < constraintVersionN[2])
            break;
        default:
            result = (sigVersionN[0] <= constraintVersionN[0]) || (sigVersionN[0] === constraintVersionN[0]) && (sigVersionN[1] <= constraintVersionN[1]) || (sigVersionN[0] === constraintVersionN[0]) && (sigVersionN[1] === constraintVersionN[1]) && (sigVersionN[2] <= constraintVersionN[2])
            break;
    }

    /*for(let i = 0; i < 3; i++){
        switch(relation){
            case Version.Equal:
                result = result || (sigVersionN[i] === constraintVersionN[i]);
                break;
            case Version.Greater:
                result = result || (sigVersionN[i] > constraintVersionN[i]);
                break;
            case Version.GreaterEqual:
                result = result || (sigVersionN[i] >= constraintVersionN[i]);
                break;
            case Version.Lesser:
                result = result || (sigVersionN[i] < constraintVersionN[i]);
                break;
            default:
                result = result || (sigVersionN[i] <= constraintVersionN[i]);
                break;
        }
    }*/
    return result;
}


export const PACKAGE_VERSION = {
    createSearch: () => Q.from([]),
    processSearchResult: async(_elements, config, data) => {
            const results: PackageVersionResult[] = [];
            const sigDb = data.inspectContext().deps.signatures();
            for(const packageConstraint of config.excludePackages){
                //todo: markieren, dass eine library transitiv veraltet ist
                const sigDbVersion = sigDb.versionOf(packageConstraint.name);
                //package not loaded
                if(isUndefined(sigDbVersion)){
                    continue;
                }
                //exclude packages
                if(doesRelationApply(sigDbVersion, packageConstraint.version, packageConstraint.relation)){
                    results.push({...packageConstraint, certainty: LintingResultCertainty.Certain, loc: undefined} as unknown as PackageVersionResult);
                }

            }
            console.log(data.inspectContext().deps.signatures().sources())
            return { results, '.meta': undefined};
    },
    /*processSearchResult: async(_elements, config, data) => {
        const sigDb = data.inspectContext().deps.signatures()
        //package versions that should be excluded
        const badPackages = [];
        for(const dbPackage of config.excludePackages){
            //todo: markieren, dass ein package veraltet depending on constraints
            //todo: markieren, dass eine library transitiv veraltet ist
            //todo: zurückgeben auf welche Version wir das geupdatet haben wollen
            //todo: iwi error in config reinbringen, in dem Fall dass Version String nicht in Version Format vorliegt
            const sigDbVersion = sigDb.versionOf(dbPackage.name);
            //package not loaded
            if(isUndefined(sigDbVersion)){
                continue;
            }
            if(doesRelationApply(sigDbVersion, dbPackage.version, dbPackage.relation)){
                badPackages.push(dbPackage);
            }

        }
        return {
            results: [{name: "lol", version: 'lol', relation: Version.Equal }] as unknown as PackageVersionResult,
            '.meta': undefined
        };
    },*/
    prettyPrint: prettyPrintAt(result => `Package \`${result.name}\` needs to be updated to a version that is not\`${result.relation}\` \`${result.version}\``, () => ''),
    info:        {
        name:          'Package Version',
        description:   'Finds packages that have been loade',
        tags:          [LintingRuleTag.Deprecated],
        certainty:      LintingRuleCertainty.Exact,
        defaultConfig: () => ({
            excludePackages: []
        })
    }
} as const satisfies LintingRule<PackageVersionResult, PackageVersionMetadata, PackageVersionConfig>;
