import { getOrSet } from '../util/collections/defaultmap';

/** two layer map abstraction */
export class TwoLayerCollector<Layer1 extends string, Layer2 extends string, Values> {
	readonly store = new Map<Layer1, Map<Layer2, Values[]>>();

	public add(layer1: Layer1, layer2: Layer2, value: Values) {
		const layer2Map = getOrSet(this.store, layer1, () => new Map<Layer2, Values[]>());
		getOrSet(layer2Map, layer2, (): Values[] => []).push(value);
	}

	public get(layer1: Layer1, layer2: Layer2): Values[] | undefined {
		return this.store.get(layer1)?.get(layer2);
	}
}
