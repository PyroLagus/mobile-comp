import * as Tone from 'tone';
import type { AudioNodeEvent, LoopEvent } from './events';
import type { DAWNode } from './types';

export type LoopNode = {
	pulse: Tone.Unit.Time,
	duration: Tone.Unit.Time,
	start(): void;
	stop(): void;
	mute(): void;
	unmute(): void;
	setPulse(pulse: Tone.Unit.Time): void;
	setDuration(duration: Tone.Unit.Time): void;
	connect(fn: (event: AudioNodeEvent) => void): () => void;
	trigger(e: LoopEvent): void;

};

export function createLoopNode(
	loopId: string,
	pulse: Tone.Unit.Time = '4n',
	duration: Tone.Unit.Time = '16n'
): LoopNode {
	const outputs = new Set<(event: LoopEvent) => void>();
	let muted = false;
	let step = 0;

	const loop = new Tone.Loop((time) => {
		for (const output of outputs) {
			output({ time, step, sourceId: loopId, pulse, duration});
		}
		step++;
	}, pulse);

	return {
		pulse,
		duration,
		start() {
			loop.start(0);
		},

		stop() {
			loop.stop();
			step = 0;
		},

		mute() {
			muted = true;
		},

		unmute() {
			muted = false;
		},

		setPulse(newPulse) {
			pulse = newPulse;
			loop.interval = newPulse;
		},
		setDuration(newDuration) {
			duration = newDuration;
		},

		connect(fn) {
			outputs.add(fn);
			return () => outputs.delete(fn);
		},
		trigger: () => {}
	};
}
