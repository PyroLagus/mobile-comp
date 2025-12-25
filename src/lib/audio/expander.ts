import type { PatternNode, PatternEvent } from "./types";

// Expands a pattern by multiplying its length
export type ExpanderNode = PatternNode & {
  basePattern: PatternNode;
  getEvents(step: number): PatternEvent[];
};

export function createExpander(basePattern: PatternNode): ExpanderNode {
  return {
    ...basePattern, // Spread the basePattern to inherit its properties (including length)
    basePattern,
    getEvents(step: number): PatternEvent[] {
      const i = step % this.length;
      return this.basePattern.getEvents(i);
    }
  };
}
