// graphAudio.ts
import { createContext } from 'svelte';
import type { TransportNode } from './transportNode';
import type { DAWNode } from './types';

export const audioNodes = new Map<string, [DAWNode, string]>();
export const [getTransportNodeContext, setTransportNodeContext] = createContext<TransportNode>();