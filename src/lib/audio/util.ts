export const CHROMATIC = [
  'C', 'C#', 'D', 'D#', 'E', 'F',
  'F#', 'G', 'G#', 'A', 'A#', 'B'
];

export const SCALES : Record<string, number[]> = {
  major:       [0, 2, 4, 5, 7, 9, 11],
  minor:       [0, 2, 3, 5, 7, 8, 10],
  dorian:      [0, 2, 3, 5, 7, 9, 10],
  phrygian:    [0, 1, 3, 5, 7, 8, 10],
  lydian:      [0, 2, 4, 6, 7, 9, 11],
  mixolydian:  [0, 2, 4, 5, 7, 9, 10],
  locrian:     [0, 1, 3, 5, 6, 8, 10],
  pentatonic:  [0, 3, 5, 7, 10],
  chromatic:   [0,1,2,3,4,5,6,7,8,9,10,11]
};

export type ScaleName = keyof typeof SCALES;

import * as Tone from 'tone';
import { readable } from 'svelte/store';

export const audioNow = readable(Tone.getTransport().seconds, (set) => {
	let raf: number;

	const tick = () => {
		set(Tone.getTransport().seconds);
		raf = requestAnimationFrame(tick);
	};

	tick();
	return () => cancelAnimationFrame(raf);
});
