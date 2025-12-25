import * as Tone from 'tone';
import type { AudioNodeEvent, Chromatic, PlayheadEvent, SequencerEvent } from "./events";
import { CHORD_INTERVALS, stepToNotes, voiceLead, type ChordQuality } from './chordUtils';

export type Step = {
  active: boolean;

  root: Chromatic; // chromatic root (0-11)
  octave: number;
  intervals?: number[]; // semitone offsets, sorted ascending

  inversion?: number; // 0 = root position, 1 = 1st inv, ...
  bassOffset?: number; // optional semitone offset for slash chords

  duration?: Tone.Unit.Time;
};

type PlayheadListener = (e: PlayheadEvent) => void;

export type SequencerNode = {
  steps: Step[];
  length: number;

  trigger(e: AudioNodeEvent): void;
  connect(fn: (event: SequencerEvent) => void): () => void;
  connectPlayhead(fn: PlayheadListener): () => void;

  toggleStep(index: number): void;
  setRoot(index: number, degree: number, octave?: number): void;

  setChordQuality(index: number, quality: ChordQuality): void;
  setChordIntervals(index: number, intervals?: number[]): void;
  clearChord(index: number): void;
};

let id: string;

export function createSequencerNode(
  id: string,
  length: number,
): SequencerNode {
  const PLAYHEAD_LIFETIME_MS = 100;
  const outputs = new Set<(event: SequencerEvent) => void>();
  const playheadListeners = new Set<PlayheadListener>();

  const steps: Step[] = Array.from({ length }, () => ({
    active: false,
    root: 0, // C
    octave: 4
  }));

  const setChordQuality = (index: number, quality: ChordQuality) => {
    steps[index].intervals = CHORD_INTERVALS[quality];
  };

  const setChordIntervals = (index: number, intervals?: number[]) => {
    steps[index].intervals = intervals;
  };

  const clearChord = (index: number) => {
    steps[index].intervals = undefined;
  }

  let lastVoicing: number[] | null = null;

  const trigger = ({ sourceId, time, step, duration }: AudioNodeEvent) => {
    const index = step % length;
    const currentStep = steps[index];
    const currentDuration = currentStep.duration ?? duration;
    const durationSeconds = Tone.Time(currentDuration).toSeconds();

    for (const fn of playheadListeners) {
      fn({
        step: index,
        time,
        sourceId,
        durationSeconds
      });
    }


    if (!currentStep.active) return;

    for (const fn of outputs) {
      fn({
        sourceId: id,
        time,
        step: index,
        root: currentStep.root,
        octave: currentStep.octave,
        intervals: currentStep.intervals,
        inversion: currentStep.inversion,
        bassOffset: currentStep.bassOffset,
        duration: currentDuration
      });

    }
  };

  const connect = (fn: (event: SequencerEvent) => void) => {
    outputs.add(fn);
    return () => outputs.delete(fn);
  };

  const connectPlayhead = (fn: PlayheadListener) => {
    playheadListeners.add(fn);
    return () => playheadListeners.delete(fn);
  }

  const sequencer: SequencerNode = {
    length,
    steps,
    trigger,
    connect,
    connectPlayhead,

    toggleStep(i) {
      steps[i].active = !steps[i].active;
    },

    setRoot(index: number, root: number, octave?: number, duration?: Tone.Unit.Time) {
      steps[index].root = root;
      if (octave) {
        steps[index].octave = octave;
      }
      if (duration) {
        steps[index].duration = duration;
      }
    },

    setChordQuality,
    setChordIntervals,
    clearChord
  };

  return sequencer;
}
