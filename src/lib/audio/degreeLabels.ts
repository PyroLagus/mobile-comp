// src/lib/audio/degreeLabels.ts
export function degreeToLabel(degree: number, octave?: number) {
    const o = (octave ?? 0);
	return `${degree + 1}${o > 0 ? '↑'.repeat(o) : o < 0 ? '↓'.repeat(-o) : ''}`;
}

export function formatDegreeLabel(degree: number, scaleSize?: number) {
	if (!scaleSize) {
		// chromatic fallback
		return degree.toString();
	}

	const wrapped = ((degree % scaleSize) + scaleSize) % scaleSize;
	return `${wrapped + 1}`;
}

export function octaveLabel(oct: number) {
	if (oct === 0) return '';
	if (oct > 0) return `${oct}`;
    if (oct < 0) return `-${oct}`;
	return `${oct}`;
}
