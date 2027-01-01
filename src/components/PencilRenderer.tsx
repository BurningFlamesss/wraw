import { pointsToPath, type Point } from "#/lib/canvas.ts";

type Camera = { zoom: number; offsetX: number; offsetY: number };
type RendererNode = { propeties: Record<string, unknown> };

function PencilRenderer({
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
	const pencil = node.propeties.pencil as { points: Point[] };
	const css = node.propeties.css as {
		zIndex: number;
		strokeColor: string;
		strokeWidth: number;
		strokeDasharray: string;
		opacity: number;
	};

	const pathString = pointsToPath(pencil.points, camera);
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
			<path
				d={pathString}
				stroke={css.strokeColor}
				strokeWidth={strokeWidth}
				strokeDasharray={css.strokeDasharray}
				opacity={css.opacity / 100}
				fill="transparent"
				style={{
					filter: isSelected ? "drop-shadow(0 0 3px #60a5fa)" : undefined,
				}}
			/>
			<path
				d={pathString}
				stroke="rgba(0, 0, 0, 0.001)"
				strokeWidth={Math.max(12, strokeWidth + 8)}
				strokeLinecap="round"
				strokeLinejoin="round"
				fill="none"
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

export default PencilRenderer;
