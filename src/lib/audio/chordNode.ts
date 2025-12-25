export type ChordType =
	| 'unison'
	| 'major'
	| 'minor'
	| 'dim'
	| 'aug'
	| 'sus2'
	| 'sus4'
	| 'seventh'
	| 'major7';

    const CHORD_INTERVALS: Record<ChordType, number[]> = {
	unison: [0],
	major: [0, 2, 4],
	minor: [0, 2, 3],
	dim: [0, 2, 3],
	aug: [0, 2, 5],
	sus2: [0, 1, 4],
	sus4: [0, 3, 4],
	seventh: [0, 2, 4, 6],
	major7: [0, 2, 4, 6]
};


import type { AudioNodeEvent } from './events';

export type ChordNode = {
	setChord(type: ChordType): void;
	connect(fn: (e: AudioNodeEvent) => void): () => void;
	trigger(e: AudioNodeEvent): void;
};

export function createChordNode(
	initial: ChordType = 'major'
): ChordNode {
	let chord: ChordType = initial;
	const outputs = new Set<(e: AudioNodeEvent) => void>();

	function trigger(e: AudioNodeEvent) {
		const intervals = CHORD_INTERVALS[chord];

		for (const offset of intervals) {
			for (const out of outputs) {
				out({
					...e,
					degree: e.degree! + offset
				});
			}
		}
	}

	return {
		setChord(type) {
			chord = type;
		},

		connect(fn) {
			outputs.add(fn);
			return () => outputs.delete(fn);
		},

		trigger
	};
}
