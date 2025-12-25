import * as Tone from 'tone';
import type { AudioNodeEvent } from './events';

export type SamplerNode = {
  trigger(event: AudioNodeEvent): void;
  connect(fn: (event: AudioNodeEvent) => void): () => void;


  startRecording(): Promise<void>;
  stopRecording(): Promise<void>;
  clear(): void;

  hasSample(): boolean;
  dispose(): void;
};

export function createSamplerNode(): SamplerNode {
  let player: Tone.Player | null = null;
  let recorder: Tone.Recorder | null = null;
  let mediaStream: MediaStream | null = null;
  let mic: Tone.UserMedia | null = null;

  async function startRecording() {
    if (recorder) return;

    mic = new Tone.UserMedia();
    await mic.open();

    recorder = new Tone.Recorder();
    mic.connect(recorder);

    recorder.start();
  }

  async function stopRecording() {
    if (!recorder) return;

    const recording = await recorder.stop();
    const url = URL.createObjectURL(recording);

    player?.dispose();
    player = new Tone.Player(url).toDestination();

    recorder.dispose();
    mic?.dispose();

    recorder = null;
    mic = null;
  }

  function trigger(event: AudioNodeEvent) {
    if (!player || !event.time) return;
    player.start(event.time);
  }

  function clear() {
    player?.dispose();
    player = null;
  }

  return {
    trigger,
    connect: (fn) => { return () => { } },
    startRecording,
    stopRecording,
    clear,
    hasSample: () => !!player,
    dispose() {
      clear();
      recorder?.dispose();
      mic?.dispose();
    }
  };
}
