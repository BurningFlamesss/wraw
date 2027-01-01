import { adjustScreen, type Point } from "#/lib/canvas.ts";
import type { ResizeHandle } from "#/lib/resize.ts";

type Camera = { zoom: number; offsetX: number; offsetY: number };
type RendererNode = {
	type: string;
	propeties: Record<string, unknown>;
	worldX: number;
	worldY: number;
};

type Box = {
	minX: number;
	minY: number;
	maxX: number;
	maxY: number;
};

const StrokeColor = "#2563eb";

const boxHandles: {
	id: ResizeHandle;
	fx: number;
	fy: number;
	cursor: string;
}[] = [
	{ id: "nw", fx: 0, fy: 0, cursor: "nwse-resize" },
	{ id: "n", fx: 0.5, fy: 0, cursor: "ns-resize" },
	{ id: "ne", fx: 1, fy: 0, cursor: "nesw-resize" },
	{ id: "e", fx: 1, fy: 0.5, cursor: "ew-resize" },
	{ id: "se", fx: 1, fy: 1, cursor: "nwse-resize" },
	{ id: "s", fx: 0.5, fy: 1, cursor: "ns-resize" },
	{ id: "sw", fx: 0, fy: 1, cursor: "nesw-resize" },
	{ id: "w", fx: 0, fy: 0.5, cursor: "ew-resize" },
];

function getBox(node: RendererNode): Box | null {
	if (!["rectangle", "diamond", "circle"].includes(node.type)) {
		return null;
	}

	const shape = node.propeties[node.type] as
		| { startX: number; startY: number; endX: number; endY: number }
		| undefined;

	if (!shape) return null;

	return {
		minX: Math.min(shape.startX, shape.endX),
		minY: Math.min(shape.startY, shape.endY),
		maxX: Math.max(shape.startX, shape.endX),
		maxY: Math.max(shape.startY, shape.endY),
	};
}

function getEndpoints(node: RendererNode): { start: Point; end: Point } | null {
	if (node.type === "line") {
		const line = node.propeties.line as
			| { startX: number; startY: number; endX: number; endY: number }
			| undefined;

		if (!line) return null;

		return {
			start: { x: line.startX, y: line.startY },
			end: { x: line.endX, y: line.endY },
		};
	}

	if (node.type === "pencil" || node.type === "pen") {
		const stroke = node.propeties[node.type] as { points: Point[] } | undefined;
		const points = stroke?.points;

		if (!points?.length) return null;

		return {
			start: points[0],
			end: points[points.length - 1],
		};
	}

	return null;
}

function SelectionOverlay({
	node,
	camera,
	onResizeStart,
}: {
	node: RendererNode;
	camera: Camera;
	onResizeStart: (
		event: { clientX: number; clientY: number },
		handle: ResizeHandle,
	) => void;
}) {
	const box = getBox(node);
	const endpoints = getEndpoints(node);

	const handlePointerDown = (
		event: React.PointerEvent<SVGCircleElement>,
		handle: ResizeHandle,
	) => {
		event.stopPropagation();
		event.currentTarget.setPointerCapture(event.pointerId);
		onResizeStart(event, handle);
	};

	const handleDot = (
		x: number,
		y: number,
		handle: ResizeHandle,
		cursor: string,
	) => (
		<circle
			key={handle}
			cx={x}
			cy={y}
			r={5}
			fill="white"
			stroke={StrokeColor}
			strokeWidth={2}
			style={{ pointerEvents: "all", cursor }}
			onPointerDown={(event) => handlePointerDown(event, handle)}
		/>
	);

	return (
		<svg
			style={{
				position: "absolute",
				inset: 0,
				width: "100%",
				height: "100%",
				overflow: "visible",
				zIndex: 1000000,
				pointerEvents: "none",
			}}
		>
			{box && (
				<>
					<rect
						x={adjustScreen(camera.zoom, box.minX, camera.offsetX)}
						y={adjustScreen(camera.zoom, box.minY, camera.offsetY)}
						width={(box.maxX - box.minX) * camera.zoom}
						height={(box.maxY - box.minY) * camera.zoom}
						fill="none"
						stroke={StrokeColor}
						strokeWidth={1.5}
					/>
					{boxHandles.map((handle) =>
						handleDot(
							adjustScreen(
								camera.zoom,
								box.minX + (box.maxX - box.minX) * handle.fx,
								camera.offsetX,
							),
							adjustScreen(
								camera.zoom,
								box.minY + (box.maxY - box.minY) * handle.fy,
								camera.offsetY,
							),
							handle.id,
							handle.cursor,
						),
					)}
				</>
			)}

			{endpoints && (
				<>
					{handleDot(
						adjustScreen(camera.zoom, endpoints.start.x, camera.offsetX),
						adjustScreen(camera.zoom, endpoints.start.y, camera.offsetY),
						"start",
						"move",
					)}
					{handleDot(
						adjustScreen(camera.zoom, endpoints.end.x, camera.offsetX),
						adjustScreen(camera.zoom, endpoints.end.y, camera.offsetY),
						"end",
						"move",
					)}
				</>
			)}
		</svg>
	);
}

export default SelectionOverlay;
