import type { Sketch } from "#/constants/sketch.tsx";

export type SketchNode = Sketch["nodes"][string];

export type NodeBounds = {
	minX: number;
	minY: number;
	maxX: number;
	maxY: number;
};

export function getNodeBounds(node: SketchNode): NodeBounds | null {
	let minX = Infinity;
	let minY = Infinity;
	let maxX = -Infinity;
	let maxY = -Infinity;

	const include = (x: number, y: number) => {
		minX = Math.min(minX, x);
		minY = Math.min(minY, y);
		maxX = Math.max(maxX, x);
		maxY = Math.max(maxY, y);
	};

	if (["line", "circle", "rectangle", "diamond"].includes(node.type)) {
		const shape = node.propeties[node.type] as
			| { startX: number; startY: number; endX: number; endY: number }
			| undefined;

		if (shape) {
			include(shape.startX, shape.startY);
			include(shape.endX, shape.endY);
		} else {
			include(node.worldX, node.worldY);
		}
	} else if (node.type === "pencil" || node.type === "pen") {
		const stroke = node.propeties[node.type] as
			| { points: { x: number; y: number }[] }
			| undefined;

		if (stroke?.points?.length) {
			for (const point of stroke.points) {
				include(point.x, point.y);
			}
		} else {
			include(node.worldX, node.worldY);
		}
	} else if (node.type === "text") {
		const css = node.propeties.css as
			| { width?: number; height?: number }
			| undefined;

		include(node.worldX, node.worldY);
		include(
			node.worldX + (css?.width ?? 200),
			node.worldY + (css?.height ?? 50),
		);
	} else {
		const css = node.propeties.css as
			| { width?: number; height?: number }
			| undefined;

		include(node.worldX, node.worldY);
		include(
			node.worldX + (css?.width ?? 0),
			node.worldY + (css?.height ?? 0),
		);
	}

	if (!Number.isFinite(minX)) {
		return null;
	}

	return { minX, minY, maxX, maxY };
}

export function getNodesBounds(nodes: Record<string, SketchNode>) {
	let minX = Infinity;
	let minY = Infinity;
	let maxX = -Infinity;
	let maxY = -Infinity;

	for (const node of Object.values(nodes)) {
		const bounds = getNodeBounds(node);

		if (!bounds) {
			continue;
		}

		minX = Math.min(minX, bounds.minX);
		minY = Math.min(minY, bounds.minY);
		maxX = Math.max(maxX, bounds.maxX);
		maxY = Math.max(maxY, bounds.maxY);
	}

	if (!Number.isFinite(minX)) {
		return null;
	}

	return { minX, minY, maxX, maxY };
}

export function getFitCamera(
	nodes: Record<string, SketchNode>,
	viewportWidth: number,
	viewportHeight: number,
	padding = 10,
) {
	const bounds = getNodesBounds(nodes);

	if (!bounds) {
		return { offsetX: 0, offsetY: 0, zoom: 1 };
	}

	const width = Math.max(bounds.maxX - bounds.minX, 1);
	const height = Math.max(bounds.maxY - bounds.minY, 1);
	const availableWidth = Math.max(viewportWidth - padding * 2, 1);
	const availableHeight = Math.max(viewportHeight - padding * 2, 1);
	const zoom = Math.min(availableWidth / width, availableHeight / height);

	return {
		zoom,
		offsetX: (viewportWidth - width * zoom) / 2 - bounds.minX * zoom,
		offsetY: (viewportHeight - height * zoom) / 2 - bounds.minY * zoom,
	};
}

export function getNearestNodeCenter(
	nodes: Record<string, SketchNode>,
	worldX: number,
	worldY: number,
) {
	let nearest: { x: number; y: number } | null = null;
	let nearestDistance = Infinity;

	for (const node of Object.values(nodes)) {
		const bounds = getNodeBounds(node);

		if (!bounds) {
			continue;
		}

		const x = (bounds.minX + bounds.maxX) / 2;
		const y = (bounds.minY + bounds.maxY) / 2;
		const distance = (x - worldX) ** 2 + (y - worldY) ** 2;

		if (distance < nearestDistance) {
			nearestDistance = distance;
			nearest = { x, y };
		}
	}

	return nearest;
}
