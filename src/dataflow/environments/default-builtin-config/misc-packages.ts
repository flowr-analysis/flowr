import { sig, Forced } from './shared-signatures';
import { fn, pkg } from './define-helpers';
import { PkgName } from '../identifier';
import { BuiltInProcName } from '../built-in-proc-name';
import { ArgProp, CallProp } from '../built-in-props';
import { CopiesFiles } from './shared-configs';
import type { AnyBuiltInDefinition } from '../built-in-config';

/** The built-in definitions of other packages. */
export const MiscDefinitions = [
	fn(pkg(PkgName.Rutils, 'gstring'), BuiltInProcName.StringTemplate, { open: '${', props: CallProp.MayPure }),
	fn(pkg(PkgName.Whisker, 'whisker.render'), BuiltInProcName.StringTemplate, { open: '{{', close: '}}', props: CallProp.MayPure }),
	fn(pkg(PkgName.Brew, 'brew'), BuiltInProcName.StringTemplate, { open: '<%=', close: '%>', props: CallProp.MayPure }),
	fn(pkg(PkgName.Rprintf, 'rprintf'), BuiltInProcName.StringTemplate, { open: '$', close: '', props: CallProp.MayPure }),
	/* `destname` defaults to the name with the extension added or dropped */
	fn(pkg(PkgName.Rutils, 'gzip', 'gunzip', 'bzip2', 'bunzip2', 'compressFile', 'decompressFile'), BuiltInProcName.Default,
		{ props: CallProp.Invisible, libFn: true, tags: CopiesFiles, sig: sig({ filename: Forced.Resource, destname: Forced.Resource | ArgProp.Written, '...': ArgProp.Value }) }),
	/* what only a solved model has fails before `solve` (checked with lpSolveAPI 5.5.2.0-17.15), unlike `get.objective` */
	fn(pkg(PkgName.LpSolveApi, 'get.variables', 'get.constraints', 'get.primal.solution', 'get.dual.solution'), BuiltInProcName.Default, { libFn: true, objectState: { needs: 'solved' } }),
	/* the arguments these calls always evaluate, checked in R with haven 2.5.5, jsonlite 2.0.0, openssl 2.4.2, and xml2 1.5.2 */
	fn(pkg(PkgName.Haven, 'is_tagged_na'), BuiltInProcName.Default, { libFn: true, sig: sig({ x: Forced.Value, tag: Forced.Value }) }),
	fn(pkg(PkgName.Haven, 'na_tag', 'zap_missing'), BuiltInProcName.Default, { libFn: true, sig: sig({ x: Forced.Value }) }),
	fn(pkg(PkgName.Haven, 'as_factor'), BuiltInProcName.Default, { libFn: true, sig: sig({ x: Forced.Value, '...': Forced.Value }) }),
	fn(pkg(PkgName.Haven, 'labelled'), BuiltInProcName.Default, { libFn: true, sig: sig({ x: Forced.Value, labels: Forced.Value, label: Forced.Value }) }),
	fn(pkg(PkgName.Jsonlite, 'prettify'), BuiltInProcName.Default, { libFn: true, sig: sig({ txt: Forced.Value, indent: Forced.Value }) }),
	fn(pkg(PkgName.Jsonlite, 'minify', 'unserializeJSON'), BuiltInProcName.Default, { libFn: true, sig: sig({ txt: Forced.Value }) }),
	fn(pkg(PkgName.Jsonlite, 'serializeJSON'), BuiltInProcName.Default, { libFn: true, sig: sig({ x: Forced.Value, digits: Forced.Value, pretty: Forced.Value }) }),
	/* the arguments these calls always evaluate, the others stay promises as R hands them to a function; checked in R with broom 1.0.13, jsonlite 2.0.0, glue 1.8.1, tibble 3.3.1, knitr 1.52, forcats 1.0.1, and scales 1.4.0 */
	fn(pkg(PkgName.Broom, 'tidy', 'augment', 'glance'), BuiltInProcName.Default, { libFn: true, promises: true, sig: sig({ x: Forced.Value }) }),
	fn(pkg(PkgName.Jsonlite, 'toJSON'), BuiltInProcName.Default, { libFn: true, promises: true, sig: sig({ x: Forced.Value }) }),
	fn(pkg(PkgName.Glue, 'glue_data', 'glue_col', 'glue_data_col'), BuiltInProcName.StringTemplate, { libFn: true, sig: sig({ '.x': Forced.Value }) }),
	fn(pkg(PkgName.Tibble, 'as_tibble', 'num', 'glimpse'), BuiltInProcName.Default, { libFn: true, promises: true, sig: sig({ x: Forced.Value }) }),
	fn(pkg(PkgName.Knitr, 'kable'), BuiltInProcName.Default, { libFn: true, promises: true, sig: sig({ x: Forced.Value }) }),
	fn(pkg(PkgName.Forecats, 'fct_relevel'), BuiltInProcName.Default, { libFn: true, promises: true, sig: sig({ '.f': Forced.Value }) }),
	fn(pkg(PkgName.Scales, 'percent'), BuiltInProcName.Default, { libFn: true, promises: true, sig: sig({ x: Forced.Value }) }),
	fn(pkg(PkgName.Openssl, 'base64_encode'), BuiltInProcName.Default, { libFn: true, sig: sig({ bin: Forced.Value, linebreaks: Forced.Value }) }),
	fn(pkg(PkgName.Openssl, 'base64_decode'), BuiltInProcName.Default, { libFn: true, sig: sig({ text: Forced.Value }) }),
	fn(pkg(PkgName.Openssl, 'sha256', 'md5'), BuiltInProcName.Default, { libFn: true, sig: sig({ x: Forced.Value, key: Forced.Value }) }),
	fn(pkg(PkgName.Openssl, 'rsa_encrypt'), BuiltInProcName.Default, { libFn: true, sig: sig({ data: Forced.Value, pubkey: Forced.Value, oaep: Forced.Value }) }),
	fn(pkg(PkgName.Openssl, 'bignum'), BuiltInProcName.Default, { libFn: true, sig: sig({ x: Forced.Value, hex: Forced.Value }) }),
	fn(pkg(PkgName.Openssl, 'bignum_mod_exp'), BuiltInProcName.Default, { libFn: true, sig: sig({ a: Forced.Value, b: Forced.Value, m: Forced.Value }) }),
	fn(pkg(PkgName.Xml2, 'xml_children', 'xml_contents'), BuiltInProcName.Default, { libFn: true, sig: sig({ x: Forced.Value }) }),
	fn(pkg(PkgName.Xml2, 'xml_find_first'), BuiltInProcName.Default, { libFn: true, sig: sig({ x: Forced.Value, xpath: Forced.Value, ns: Forced.Value }) }),
	fn(pkg(PkgName.Xml2, 'xml_text'), BuiltInProcName.Default, { libFn: true, sig: sig({ x: Forced.Value, trim: Forced.Value }) }),
	fn(pkg(PkgName.Xml2, 'xml_attr'), BuiltInProcName.Default, { libFn: true, sig: sig({ x: Forced.Value, attr: Forced.Value, ns: Forced.Value, default: Forced.Value }) }),
	fn(pkg(PkgName.Xml2, 'xml_name', 'xml_attrs'), BuiltInProcName.Default, { libFn: true, sig: sig({ x: Forced.Value, ns: Forced.Value }) }),
] as const satisfies AnyBuiltInDefinition[];
