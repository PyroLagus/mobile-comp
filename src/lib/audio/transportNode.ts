import * as Tone from "tone";
import { writable, type Writable } from 'svelte/store';

export type TransportNode = {
  bpm: number;

  start(): void;
  stop(): void;
};

export function createTransportNode(): TransportNode {
  Tone.start();
  const transport = Tone.getTransport();

  transport.bpm.value = 60;
  transport.loop = true;
  transport.loopEnd = "1m";


  return {
    get bpm() {
      if (!transport) return 0;
      return transport.bpm.value;
    },

    set bpm(value: number) {
      if (!transport) return;
      transport.bpm.value = value;
    },

    start() {
      transport.start();
    },

    stop() {
      transport.stop();
    },

  };
}
