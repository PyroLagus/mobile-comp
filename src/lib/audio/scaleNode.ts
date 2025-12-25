// src/lib/audio/scaleNode.ts
import * as Tone from 'tone';
import type { AudioNodeEvent } from './events';
import { ROOTS } from './scales';

export type ScaleNode = {
	setRoot(note: string): void;
	setScale(intervals: number[]): void;
	connect(fn: (e: AudioNodeEvent) => void): () => void;
	trigger(e: AudioNodeEvent): void;

	getScaleLength(): number;
	getDegreeLabel(degree: number): string;
};

export function createScaleNode(
	root = 'C',
	scale: number[] = [0, 2, 4, 5, 7, 9, 11] // major
): ScaleNode {
	//let rootMidi = Tone.Frequency(root).toMidi();
	let rootIndex = ROOTS.indexOf(root);
	console.assert(rootIndex >= 0 && rootIndex < 12);

	const outputs = new Set<(e: AudioNodeEvent) => void>();

	function setRoot(note: string) {
		rootIndex = ROOTS.indexOf(note);
		console.assert(rootIndex >= 0 && rootIndex < 12);
		root = note;
	}

	function mapDegree(degree: number, octave: number) {
		const len = scale.length;

		const scaleIndex = ((degree % len) + len) % len;
		const octaveOffset = Math.floor(degree / len);

		return {
			semitone: scale[scaleIndex],
			octave: octave + octaveOffset
		};
	}

	function setMode(newScale: number[]) {
		scale = newScale;
	}

	function trigger(e: AudioNodeEvent) {
		/*
		const mapped = e.degrees!.map(d =>
			mapDegree(d, e.octave!)
		);

		for (const out of outputs) {
			out({
				...e,
				degrees: mapped.map(m => m.semitone),
				octave: mapped[0].octave // shared octave base
			});
		}
			*/
	}

	function connect(fn: (e: AudioNodeEvent) => void) {
		outputs.add(fn);
		return () => outputs.delete(fn);
	}

	function getDegreeLabel(degree: number) {
		const wrapped = ((degree % scale.length) + scale.length) % scale.length;
		return `${wrapped + 1}`;
	}

	function getScaleLength() {
		return scale.length;
	}

	return {
		setRoot,
		setScale: setMode,
		connect,
		trigger,
		getScaleLength, getDegreeLabel
	}

}
