import type { Step } from "./sequencerNode";

export type ChordQuality =
    | 'none'
    | 'major'
    | 'minor'
    | 'diminished'
    | 'augmented'
    | 'sus2'
    | 'sus4'
    | 'maj7'
    | 'min7'
    | 'dom7';

export const CHORD_INTERVALS: Record<ChordQuality, number[] | undefined> = {
    none: undefined,

    major: [0, 4, 7],
    minor: [0, 3, 7],
    diminished: [0, 3, 6],
    augmented: [0, 4, 8],

    sus2: [0, 2, 7],
    sus4: [0, 5, 7],

    maj7: [0, 4, 7, 11],
    min7: [0, 3, 7, 10],
    dom7: [0, 4, 7, 10]
};

export const INTERVALS_CHORDS: Record<string, ChordQuality> = {
    '0,4,7': 'major',
    '0,3,7': 'minor',
    '0,3,6': 'diminished',
    '0,4,8': 'augmented',

    '0,2,7': 'sus2',
    '0,5,7': 'sus4',

    '0,4,7,11': 'maj7',
    '0,3,7,10': 'min7',
    '0,4,7,10': 'dom7'
};

export function applyInversion(intervals: number[], inversion = 0) {
    if (inversion <= 0) return intervals;

    const rotated = [...intervals];
    for (let i = 0; i < inversion; i++) {
        const first = rotated.shift()!;
        rotated.push(first + 12);
    }
    return rotated;
}

export function applySlashBass(
    intervals: number[],
    bassOffset?: number
): number[] {
    if (bassOffset == null) return intervals;

    const withoutBass = intervals.filter(i => i !== bassOffset);
    return [bassOffset, ...withoutBass];
}

export function stepToNotes(step: Step): number[] {
    const {
        root,
        octave,
        intervals = [0],
        inversion = 0,
        bassOffset
    } = step;

    let voiced = applyInversion(intervals, inversion);
    voiced = applySlashBass(voiced, bassOffset);

    const baseMidi = 12 * (octave + 1) + root;

    return voiced.map(i => baseMidi + i);
}


export function voiceLead(
    prev: number[] | null,
    next: number[]
): number[] {
    if (!prev || prev.length === 0) return next;

    return next.map((note, i) => {
        const target = prev[Math.min(i, prev.length - 1)];

        let best = note;
        let minDist = Math.abs(note - target);

        for (const shift of [-24, -12, 0, 12, 24]) {
            const candidate = note + shift;
            const dist = Math.abs(candidate - target);
            if (dist < minDist) {
                minDist = dist;
                best = candidate;
            }
        }

        return best;
    });
}



/*
export function applyInversion(intervals: number[], inversion = 0): number[] {
    if (intervals.length === 0 || inversion === 0) return intervals;

    const result = [...intervals];

    for (let i = 0; i < inversion; i++) {
        const first = result.shift()!;
        result.push(first + 12);
    }

    return result;
}
    */

export function resolveChord(step: Step) {
    if (!step.intervals || step.intervals.length === 0) {
        return [{
            note: step.root,
            octave: step.octave
        }];
    }

    const inverted = applyInversion(step.intervals, step.inversion ?? 0);

    const notes = inverted.map(semi => ({
        note: (step.root + semi) % 12,
        octave: step.octave + Math.floor((step.root + semi) / 12)
    }));

    // Slash chord bass override
    if (step.bassOffset !== undefined) {
        notes.unshift({
            note: (step.root + step.bassOffset) % 12,
            octave: step.octave - 1
        });
    }

    return notes;
}

function diatonicInterval(
    scale: number[],
    rootDegree: number,
    diatonicStepsFromRoot: number
) {
    const scaleLength = scale.length;

    const targetDegree = rootDegree + diatonicStepsFromRoot;

    const octaveOffset = Math.floor(targetDegree / scaleLength);
    const targetIndex = targetDegree % scaleLength;

    const rootSemitone = scale[rootDegree];
    const targetSemitone = scale[targetIndex] + octaveOffset * 12;

    return targetSemitone - rootSemitone;
}

export function diatonicTriad(scale: number[], degree: number) {
    return [
        0,
        diatonicInterval(scale, degree, 2),
        diatonicInterval(scale, degree, 4)
    ];
}

export function diatonicSeventh(scale: number[], degree: number) {
    return [
        0,
        diatonicInterval(scale, degree, 2),
        diatonicInterval(scale, degree, 4),
        diatonicInterval(scale, degree, 6)
    ];
}


