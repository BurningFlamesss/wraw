import { adjustScreen } from "#/lib/canvas.ts";

type Camera = { zoom: number; offsetX: number; offsetY: number };
type RendererNode = { propeties: Record<string, unknown> };

function CircleRenderer({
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
	const circle = node.propeties.circle as {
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

	const centerX = (circle.startX + circle.endX) / 2;
	const centerY = (circle.startY + circle.endY) / 2;
	const radiusX = Math.abs(circle.endX - circle.startX) / 2;
	const radiusY = Math.abs(circle.endY - circle.startY) / 2;
	const screenCenterX = adjustScreen(camera.zoom, centerX, camera.offsetX);
	const screenCenterY = adjustScreen(camera.zoom, centerY, camera.offsetY);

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
			<ellipse
				cx={screenCenterX}
				cy={screenCenterY}
				rx={radiusX * camera.zoom}
				ry={radiusY * camera.zoom}
				fill={css.backgroundColor}
				stroke={css.strokeColor}
				strokeWidth={css.strokeWidth * camera.zoom}
				strokeDasharray={css.strokeDasharray}
				opacity={css.opacity / 100}
				style={{
					filter: isSelected ? "drop-shadow(0 0 3px #60a5fa)" : undefined,
				}}
			/>
			<ellipse
				cx={screenCenterX}
				cy={screenCenterY}
				rx={radiusX * camera.zoom}
				ry={radiusY * camera.zoom}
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

export default CircleRenderer;
