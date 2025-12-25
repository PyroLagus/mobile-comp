// src/lib/audio/scales.ts

import { CHORD_INTERVALS } from "./chordUtils";

export type ScaleMode = 'chromatic' | 'ionian' | 'aeolian' | 'dorian' | 'phrygian' | 'lydian'
	| 'mixolydian' | 'locrian' | 'majorPentatonic' | 'minorPentatonic' | 'japanese';


export const MODES: Record<ScaleMode, number[]> = {
	chromatic: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11],
	ionian: [0, 2, 4, 5, 7, 9, 11],
	aeolian: [0, 2, 3, 5, 7, 8, 10],
	dorian: [0, 2, 3, 5, 7, 9, 10],
	phrygian: [0, 1, 3, 5, 7, 8, 10],
	lydian: [0, 2, 4, 6, 7, 9, 11],
	mixolydian: [0, 2, 4, 5, 7, 9, 10],
	locrian: [0, 1, 3, 5, 6, 8, 10],
	majorPentatonic: [0, 2, 4, 7, 9],
	minorPentatonic: [0, 2, 5, 7, 9],
	japanese: [0, 2, 3, 7, 8]
} as const;

export const ROOTS = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];


export const NOTE_NAMES_SHARP = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
export const NOTE_NAMES_FLAT = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B'];

export function prefersFlats(scaleRoot: number) {
	return [1, 3, 6, 8, 10].includes(scaleRoot); // Db, Eb, Gb, Ab, Bb
}

export const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'];

/*
export function romanForDegree(
	degree: number,
	mode: 'major' | 'minor'
) {
	const isMinor =
		mode === 'minor' && [1, 4].includes(degree) ||
		mode === 'major' && [1, 2, 5].includes(degree);

	return isMinor
		? ROMAN[degree].toLowerCase()
		: ROMAN[degree];
}
*/

export function romanLabelForStep(
	root: number,
	intervals: number[] | undefined,
	scaleRoot: number,
	scaleMode: ScaleMode
) {
	const scale = MODES[scaleMode];
	const rel = (root - scaleRoot + 12) % 12;
	const degree = scale.indexOf(rel);

	if (degree === -1) return '×';

	let numeral = ROMAN[degree];
	const quality = detectChordQuality(intervals);

	if (quality === 'min') numeral = numeral.toLowerCase();
	if (quality === 'min7') numeral = numeral.toLocaleLowerCase() + '7';
	if (quality === 'maj7') numeral = numeral + 7;
	if (quality === 'dom7') numeral = numeral + '^' + 7;
	if (quality === 'dim') numeral = numeral.toLowerCase() + '°';
	if (quality === 'aug') numeral = numeral + '+';

	return numeral;
}


export function detectChordQuality(intervals?: number[]): string {
	if (!intervals || intervals.length === 0) return '';

	const sorted = [...intervals].sort((a, b) => a - b);

	CHORD_INTERVALS

	const triads: Record<string, string> = {
		'0,4,7': 'maj',
		'0,3,7': 'min',
		'0,3,6': 'dim',
		'0,4,8': 'aug'
	};

	return triads[sorted.join(',')] ?? '';
}