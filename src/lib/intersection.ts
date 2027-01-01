import type { Point } from "#/lib/canvas.ts";

type Node = {
	type: string;
	propeties: Record<string, unknown>;
	worldX: number;
	worldY: number;
};

type SegmentShape = {
	startX: number;
	startY: number;
	endX: number;
	endY: number;
};

const Epsilon = 1e-9;

function cross(a: Point, b: Point, c: Point) {
	return (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x);
}

function onSegment(a: Point, b: Point, point: Point) {
	return (
		Math.min(a.x, b.x) - Epsilon <= point.x &&
		point.x <= Math.max(a.x, b.x) + Epsilon &&
		Math.min(a.y, b.y) - Epsilon <= point.y &&
		point.y <= Math.max(a.y, b.y) + Epsilon
	);
}

function segmentsIntersect(a1: Point, a2: Point, b1: Point, b2: Point) {
	const o1 = cross(a1, a2, b1);
	const o2 = cross(a1, a2, b2);
	const o3 = cross(b1, b2, a1);
	const o4 = cross(b1, b2, a2);

	if (
		((o1 > Epsilon && o2 < -Epsilon) || (o1 < -Epsilon && o2 > Epsilon)) &&
		((o3 > Epsilon && o4 < -Epsilon) || (o3 < -Epsilon && o4 > Epsilon))
	) {
		return true;
	}

	if (Math.abs(o1) <= Epsilon && onSegment(a1, a2, b1)) return true;
	if (Math.abs(o2) <= Epsilon && onSegment(a1, a2, b2)) return true;
	if (Math.abs(o3) <= Epsilon && onSegment(b1, b2, a1)) return true;
	if (Math.abs(o4) <= Epsilon && onSegment(b1, b2, a2)) return true;

	return false;
}

function pointToSegmentDistance(point: Point, a: Point, b: Point) {
	const dx = b.x - a.x;
	const dy = b.y - a.y;
	const lengthSquared = dx * dx + dy * dy;

	if (lengthSquared === 0) {
		return Math.hypot(point.x - a.x, point.y - a.y);
	}

	const t = Math.max(
		0,
		Math.min(1, ((point.x - a.x) * dx + (point.y - a.y) * dy) / lengthSquared),
	);

	return Math.hypot(point.x - (a.x + t * dx), point.y - (a.y + t * dy));
}

function segmentsWithinDistance(
	a1: Point,
	a2: Point,
	b1: Point,
	b2: Point,
	tolerance: number,
) {
	if (segmentsIntersect(a1, a2, b1, b2)) {
		return true;
	}

	return (
		pointToSegmentDistance(a1, b1, b2) <= tolerance ||
		pointToSegmentDistance(a2, b1, b2) <= tolerance ||
		pointToSegmentDistance(b1, a1, a2) <= tolerance ||
		pointToSegmentDistance(b2, a1, a2) <= tolerance
	);
}

function pointInRect(
	point: Point,
	minX: number,
	minY: number,
	maxX: number,
	maxY: number,
) {
	return (
		point.x >= minX && point.x <= maxX && point.y >= minY && point.y <= maxY
	);
}

function segmentIntersectsRect(
	from: Point,
	to: Point,
	minX: number,
	minY: number,
	maxX: number,
	maxY: number,
	tolerance: number,
) {
	const left = minX - tolerance;
	const top = minY - tolerance;
	const right = maxX + tolerance;
	const bottom = maxY + tolerance;

	if (
		pointInRect(from, left, top, right, bottom) ||
		pointInRect(to, left, top, right, bottom)
	) {
		return true;
	}

	const corners = [
		{ x: left, y: top },
		{ x: right, y: top },
		{ x: right, y: bottom },
		{ x: left, y: bottom },
	];

	for (let i = 0; i < corners.length; i++) {
		const next = corners[(i + 1) % corners.length];
		if (segmentsIntersect(from, to, corners[i], next)) {
			return true;
		}
	}

	return false;
}

export function nodeIntersectsSegment(
	node: Node,
	from: Point,
	to: Point,
	tolerance: number,
) {
	const properties = node.propeties;

	if (node.type === "line") {
		const line = properties.line as SegmentShape | undefined;
		if (!line) return false;

		return segmentsWithinDistance(
			from,
			to,
			{ x: line.startX, y: line.startY },
			{ x: line.endX, y: line.endY },
			tolerance,
		);
	}

	if (node.type === "pencil" || node.type === "pen") {
		const stroke = properties[node.type] as { points: Point[] } | undefined;
		const points = stroke?.points;

		if (!points?.length) return false;

		if (points.length === 1) {
			return segmentsWithinDistance(from, to, points[0], points[0], tolerance);
		}

		for (let i = 0; i < points.length - 1; i++) {
			if (
				segmentsWithinDistance(from, to, points[i], points[i + 1], tolerance)
			) {
				return true;
			}
		}

		return false;
	}

	if (node.type === "circle") {
		const circle = properties.circle as SegmentShape | undefined;
		if (!circle) return false;

		const center = {
			x: (circle.startX + circle.endX) / 2,
			y: (circle.startY + circle.endY) / 2,
		};
		const radiusX = Math.abs(circle.endX - circle.startX) / 2;
		const radiusY = Math.abs(circle.endY - circle.startY) / 2;

		if (radiusX === 0 || radiusY === 0) {
			return (
				pointToSegmentDistance(center, from, to) <=
				Math.max(radiusX, radiusY) + tolerance
			);
		}

		const scaledFrom = {
			x: (from.x - center.x) / radiusX,
			y: (from.y - center.y) / radiusY,
		};
		const scaledTo = {
			x: (to.x - center.x) / radiusX,
			y: (to.y - center.y) / radiusY,
		};

		return (
			pointToSegmentDistance({ x: 0, y: 0 }, scaledFrom, scaledTo) <=
			1 + tolerance / Math.min(radiusX, radiusY)
		);
	}

	if (node.type === "rectangle") {
		const rectangle = properties.rectangle as SegmentShape | undefined;
		if (!rectangle) return false;

		return segmentIntersectsRect(
			from,
			to,
			Math.min(rectangle.startX, rectangle.endX),
			Math.min(rectangle.startY, rectangle.endY),
			Math.max(rectangle.startX, rectangle.endX),
			Math.max(rectangle.startY, rectangle.endY),
			tolerance,
		);
	}

	if (node.type === "diamond") {
		const diamond = properties.diamond as SegmentShape | undefined;
		if (!diamond) return false;

		const centerX = (diamond.startX + diamond.endX) / 2;
		const centerY = (diamond.startY + diamond.endY) / 2;
		const halfWidth = Math.abs(diamond.endX - diamond.startX) / 2 + tolerance;
		const halfHeight = Math.abs(diamond.endY - diamond.startY) / 2 + tolerance;

		if (halfWidth === 0 && halfHeight === 0) return false;

		const inside = (point: Point) =>
			Math.abs(point.x - centerX) / Math.max(halfWidth, Epsilon) +
				Math.abs(point.y - centerY) / Math.max(halfHeight, Epsilon) <=
			1;

		if (inside(from) || inside(to)) return true;

		const corners = [
			{ x: centerX, y: centerY - halfHeight },
			{ x: centerX + halfWidth, y: centerY },
			{ x: centerX, y: centerY + halfHeight },
			{ x: centerX - halfWidth, y: centerY },
		];

		for (let i = 0; i < corners.length; i++) {
			const next = corners[(i + 1) % corners.length];
			if (segmentsIntersect(from, to, corners[i], next)) return true;
		}

		return false;
	}

	if (node.type === "text") {
		const css = properties.css as
			| { width?: number; height?: number }
			| undefined;
		const width = Number(css?.width ?? 200);
		const height = Number(css?.height ?? 50);

		return segmentIntersectsRect(
			from,
			to,
			node.worldX,
			node.worldY,
			node.worldX + width,
			node.worldY + height,
			tolerance,
		);
	}

	return false;
}
