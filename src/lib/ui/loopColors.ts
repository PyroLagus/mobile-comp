const COLORS = [
	'#05f18f',
	'#ff7a18',
	'#5f87ff',
	'#e056fd',
	'#feca57',
	'#48dbfb'
];

const colorMap = new Map<string, string>();

export function getLoopColor(loopId: string) {
	if (!colorMap.has(loopId)) {
		colorMap.set(loopId, COLORS[colorMap.size % COLORS.length]);
	}
	return colorMap.get(loopId)!;
}
