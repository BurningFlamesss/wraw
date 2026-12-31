import { adjustScreen } from "#/lib/canvas.ts";

type Camera = { zoom: number; offsetX: number; offsetY: number };
type RendererNode = { propeties: Record<string, unknown> };

function LineRenderer({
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
	const line = node.propeties.line as {
		startX: number;
		startY: number;
		endX: number;
		endY: number;
	};
	const css = node.propeties.css as {
		zIndex: number;
		strokeColor: string;
		strokeWidth: number;
		strokeDasharray: string;
		opacity: number;
	};

	const startScreenX = adjustScreen(camera.zoom, line.startX, camera.offsetX);
	const startScreenY = adjustScreen(camera.zoom, line.startY, camera.offsetY);
	const endScreenX = adjustScreen(camera.zoom, line.endX, camera.offsetX);
	const endScreenY = adjustScreen(camera.zoom, line.endY, camera.offsetY);
	const strokeWidth = css.strokeWidth * camera.zoom;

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
			<line
				x1={startScreenX}
				y1={startScreenY}
				x2={endScreenX}
				y2={endScreenY}
				stroke={css.strokeColor}
				strokeWidth={strokeWidth}
				strokeDasharray={css.strokeDasharray}
				opacity={css.opacity / 100}
				style={{
					filter: isSelected ? "drop-shadow(0 0 3px #60a5fa)" : undefined,
				}}
			/>
			<line
				x1={startScreenX}
				y1={startScreenY}
				x2={endScreenX}
				y2={endScreenY}
				stroke="rgba(0, 0, 0, 0.001)"
				strokeWidth={Math.max(12, strokeWidth + 8)}
				strokeLinecap="round"
				style={{
					cursor: selectable ? "pointer" : undefined,
					pointerEvents: selectable ? "stroke" : "none",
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

export default LineRenderer;
