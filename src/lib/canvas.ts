export const adjustScreen = (
	zoom: number,
	coordinate: number,
	offset: number,
) => {
	return zoom * coordinate + offset;
};

export interface Point {
	x: number;
	y: number;
}

// From AI
export function pointsToPath(
	points: Point[],
	camera: { zoom: number; offsetX: number; offsetY: number },
) {
	if (!points.length) return "";

	return points
		.map(
			(point, index) =>
				`${index === 0 ? "M" : "L"} ${adjustScreen(camera.zoom, point.x, camera.offsetX)} ${adjustScreen(camera.zoom, point.y, camera.offsetY)}`,
		)
		.join(" ");
}
