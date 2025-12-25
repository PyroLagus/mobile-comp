export function polarToCartesian(
	cx: number,
	cy: number,
	r: number,
	angle: number
) {
	return {
		x: cx + r * Math.cos(angle),
		y: cy + r * Math.sin(angle)
	};
}

export function describeArc(
	cx: number,
	cy: number,
	r: number,
	startAngle: number,
	endAngle: number
) {
	const start = polarToCartesian(cx, cy, r, endAngle);
	const end = polarToCartesian(cx, cy, r, startAngle);

	const largeArcFlag = endAngle - startAngle <= Math.PI ? '0' : '1';

	return [
		'M',
		start.x,
		start.y,
		'A',
		r,
		r,
		0,
		largeArcFlag,
		0,
		end.x,
		end.y
	].join(' ');
}
