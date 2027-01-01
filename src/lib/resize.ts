import type { Point } from "#/lib/canvas.ts";

export type ResizeHandle =
	| "nw"
	| "n"
	| "ne"
	| "e"
	| "se"
	| "s"
	| "sw"
	| "w"
	| "start"
	| "end";

type Properties = Record<string, string | object | number | boolean>;

type BoxShape = {
	startX: number;
	startY: number;
	endX: number;
	endY: number;
};

type PencilShape = {
	points: Point[];
};

function resizeBox(
	shape: BoxShape,
	handle: ResizeHandle,
	dx: number,
	dy: number,
) {
	let minX = Math.min(shape.startX, shape.endX);
	let minY = Math.min(shape.startY, shape.endY);
	let maxX = Math.max(shape.startX, shape.endX);
	let maxY = Math.max(shape.startY, shape.endY);

	if (handle.includes("w")) minX += dx;
	if (handle.includes("e")) maxX += dx;
	if (handle.includes("n")) minY += dy;
	if (handle.includes("s")) maxY += dy;

	shape.startX = minX;
	shape.startY = minY;
	shape.endX = maxX;
	shape.endY = maxY;
}

export function resizeNodeProperties(
	type: string,
	properties: Properties,
	handle: ResizeHandle,
	dx: number,
	dy: number,
): Properties {
	const clone = structuredClone(properties);

	if (["rectangle", "diamond", "circle"].includes(type)) {
		const shape = clone[type] as BoxShape | undefined;
		if (shape) resizeBox(shape, handle, dx, dy);
		return clone;
	}

	if (type === "line") {
		const line = clone.line as BoxShape | undefined;
		if (line) {
			if (handle === "start") {
				line.startX += dx;
				line.startY += dy;
			}
			if (handle === "end") {
				line.endX += dx;
				line.endY += dy;
			}
		}
		return clone;
	}

	if (type === "pencil" || type === "pen") {
		const stroke = clone[type] as PencilShape | undefined;
		if (stroke?.points.length) {
			const index = handle === "start" ? 0 : stroke.points.length - 1;
			if (handle === "start" || handle === "end") {
				stroke.points[index] = {
					x: stroke.points[index].x + dx,
					y: stroke.points[index].y + dy,
				};
			}
		}
		return clone;
	}

	return clone;
}
