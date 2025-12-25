import * as Tone from 'tone';

export type AudioNodeEvent = {
	sourceId: string,
	time: number;
	step: number;
	duration: Tone.Unit.Time;
}

export type LoopEvent = AudioNodeEvent & {
	pulse: Tone.Unit.Time;
}

export type SequencerEvent = AudioNodeEvent & {
	root: Chromatic,
	octave: number;
	intervals?: number[]; /// semitones
	inversion?: number;
	bassOffset?: number;
}

export type PlayheadEvent = {
	sourceId: string,
	time: number,
	step: number,
	durationSeconds: number
}

// 0 = C, 1 = C#, ..., 11 = B
export type Chromatic = number;