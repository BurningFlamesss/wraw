import { adjustScreen } from "#/lib/canvas.ts";

type Camera = { zoom: number; offsetX: number; offsetY: number };
type RendererNode = { propeties: Record<string, unknown> };

function DiamondRenderer({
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
	const diamond = node.propeties.diamond as {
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

	const x = Math.min(diamond.startX, diamond.endX);
	const y = Math.min(diamond.startY, diamond.endY);
	const width = Math.abs(diamond.endX - diamond.startX);
	const height = Math.abs(diamond.endY - diamond.startY);

	const left = adjustScreen(camera.zoom, x, camera.offsetX);
	const top = adjustScreen(camera.zoom, y, camera.offsetY);
	const right = adjustScreen(camera.zoom, x + width, camera.offsetX);
	const bottom = adjustScreen(camera.zoom, y + height, camera.offsetY);
	const centerX = (left + right) / 2;
	const centerY = (top + bottom) / 2;

	const points = [
		`${centerX},${top}`,
		`${right},${centerY}`,
		`${centerX},${bottom}`,
		`${left},${centerY}`,
	].join(" ");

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
			<polygon
				points={points}
				fill={css.backgroundColor}
				stroke={css.strokeColor}
				strokeWidth={css.strokeWidth * camera.zoom}
				strokeDasharray={css.strokeDasharray}
				opacity={css.opacity / 100}
				style={{
					filter: isSelected ? "drop-shadow(0 0 3px #60a5fa)" : undefined,
				}}
			/>
			<polygon
				points={points}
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

export default DiamondRenderer;
