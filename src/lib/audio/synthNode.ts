import * as Tone from 'tone';
import type { AudioNodeEvent, SequencerEvent } from './events';

export type SynthNode = {
	trigger(e: SequencerEvent): void;
	connect(fn: (event: AudioNodeEvent) => void): () => void;

	setADSR(a: number, d: number, s: number, r: number): void;
	dispose(): void;
};

const CHROMATIC = [
	'C', 'C#', 'D', 'D#', 'E',
	'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'
];

function degreeToChromatic(degree: number, octave: number) {
	const index = ((degree % 12) + 12) % 12;
	const octaveOffset = Math.floor(degree / 12);
	return `${CHROMATIC[index]}${octave}`;
}

export function createSynthNode(): SynthNode {
	const synth = new Tone.PolySynth().toDestination();
	//synth.maxPolyphony = 8;

	return {
		trigger(e) {
			let root: Tone.FrequencyClass<number> = Tone.Frequency(degreeToChromatic(e.root, e.octave));
			let notes: string[];
			if (e.intervals) {
				notes = root.harmonize(e.intervals).map((t) => t.toNote());
				console.log(notes);
			} else {
				notes = [root.toNote()];
			}
			console.log(root);
			synth.triggerAttackRelease(notes, e.duration!, e.time);
			
		},
		connect: (fn) => { return () => { } },
		setADSR(attack, decay, sustain, release) {
			synth.set({
				envelope: { attack, decay, sustain, release }
			});
		},

		dispose() {
			synth.dispose();
		}
	};
}
