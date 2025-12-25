import type { AudioNodeEvent } from "./events";

export type DAWNode = {
      trigger(e: AudioNodeEvent): void;
      connect(fn: (event: AudioNodeEvent) => void): () => void;

};