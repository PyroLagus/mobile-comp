import type { PatternNode, PatternEvent } from "./types";

// Transpose the pattern by a given number of semitones (e.g., +2 for two semitones up, -3 for three semitones down)
export type TransposerNode = PatternNode & {
  basePattern: PatternNode;
  transposeBy: number;
  getEvents(step: number): PatternEvent[];
};

export function createTransposer(basePattern: PatternNode, transposeBy: number): TransposerNode {
  return {
    ...basePattern, // Spread the basePattern to inherit its properties (including length)
    basePattern,
    transposeBy,
    getEvents(step: number): PatternEvent[] {
      const i = step % this.length;
      const baseEvents = this.basePattern.getEvents(i);

      // Transpose each note by the specified number of semitones
      const transposedEvents = baseEvents.map(event => {
        const transposedNote = transposeNote(event.note, this.transposeBy);
        return { note: transposedNote };
      });

      return transposedEvents;
    }
  };
}

// Helper function to transpose a note by a given number of semitones
function transposeNote(note: string, semitones: number): string {
  const NOTE_ORDER = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];

  const match = note.match(/^([A-G]#?)(\d)$/);
  if (!match) return note; // If the note format is unexpected, return it as is

  const noteName = match[1];
  const octave = parseInt(match[2], 10);

  const noteIndex = NOTE_ORDER.indexOf(noteName);
  if (noteIndex === -1) return note; // If the note is not found in the order, return the original note

  const transposedIndex = (noteIndex + semitones + 12) % 12; // Ensure we stay within the 12 semitone range
  const transposedNote = NOTE_ORDER[transposedIndex];

  // Return the transposed note with the same octave
  return `${transposedNote}${octave}`;
}
