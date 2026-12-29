export const adjustScreen = (
	zoom: number,
	coordinate: number,
	offset: number,
) => {
	return zoom * coordinate + offset;
};

interface Point {
	x: number;
	y: number;
}

// From AI
function pointsToPath(points: Point[]) {
	if (!points.length) return "";

	return points
		.map((point, index) => `${index === 0 ? "M" : "L"} ${point.x} ${point.y}`)
		.join(" ");
}
