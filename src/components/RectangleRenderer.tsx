import { adjustScreen } from "#/lib/canvas.ts";

type Camera = { zoom: number; offsetX: number; offsetY: number };
type RendererNode = { propeties: Record<string, unknown> };

function RectangleRenderer({
	node,
	camera,
	isSelected,
	selectable,
	onSelect,
}: {
	node: RendererNode;
	camera: Camera;
	isSelected: boolean;
	selectable: boolean;
	onSelect: (event: { clientX: number; clientY: number }) => void;
}) {
	const rectangle = node.propeties.rectangle as {
		startX: number;
		startY: number;
		endX: number;
		endY: number;
	};
	const css = node.propeties.css as {
		zIndex: number;
		strokeColor: string;
		backgroundColor: string;
		strokeWidth: number;
		strokeDasharray: string;
		opacity: number;
	};

	const x = Math.min(rectangle.startX, rectangle.endX);
	const y = Math.min(rectangle.startY, rectangle.endY);

	const width = Math.abs(rectangle.endX - rectangle.startX);
	const height = Math.abs(rectangle.endY - rectangle.startY);

	const screenX = adjustScreen(camera.zoom, x, camera.offsetX);
	const screenY = adjustScreen(camera.zoom, y, camera.offsetY);

	return (
		<svg
			style={{
				position: "absolute",
				inset: 0,
				width: "100%",
				height: "100%",
				overflow: "visible",
				zIndex: css.zIndex,
				pointerEvents: "none",
			}}
		>
			<rect
				x={screenX}
				y={screenY}
				width={width * camera.zoom}
				height={height * camera.zoom}
				fill={css.backgroundColor}
				stroke={css.strokeColor}
				strokeWidth={css.strokeWidth * camera.zoom}
				strokeDasharray={css.strokeDasharray}
				opacity={css.opacity / 100}
				style={{
					filter: isSelected ? "drop-shadow(0 0 3px #60a5fa)" : undefined,
					// outline: isSelected ? "2px solid #0000ff" : undefined,
					// outlineOffset: "3px"
				}}
			/>
			<rect
				x={screenX}
				y={screenY}
				width={width * camera.zoom}
				height={height * camera.zoom}
				fill="transparent"
				stroke="transparent"
				style={{
					cursor: selectable ? "pointer" : undefined,
					pointerEvents: selectable ? "all" : "none",
				}}
				onPointerDown={(event) => {
					if (!selectable) return;
					event.stopPropagation();
					onSelect(event);
				}}
			/>
		</svg>
	);
}

export default RectangleRenderer;
