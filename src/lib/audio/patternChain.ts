import type { PatternNode, PatternEvent } from "./types";

// Chains patterns together
export type PatternChainNode = PatternNode & {
  basePatterns: PatternNode[];
  getEvents(step: number): PatternEvent[];
};

export function createPatternChain(patterns: PatternNode[]): PatternChainNode {
  return {
    length: patterns.reduce((max, p) => Math.max(max, p.length), 0), // Use the max length of all patterns
    basePatterns: patterns,
    getEvents(step: number): PatternEvent[] {
      const patternIndex = step % this.basePatterns.length;
      return this.basePatterns[patternIndex].getEvents(step);
    }
  };
}

