import { adjustScreen } from "#/lib/canvas.ts";
import React from "react";

function PencilRenderer({ node, camera }: { node: unknown; camera: unknown }) {
	const pencil = node.propeties.pencil as unknown as {
		startX: number;
		startY: number;
		endX: number;
		endY: number;
	};

	const startScreenX = adjustScreen(camera.zoom, pencil.startX, camera.offsetX);
	const startScreenY = adjustScreen(camera.zoom, pencil.startY, camera.offsetY);
	const endScreenX = adjustScreen(camera.zoom, pencil.endX, camera.offsetX);
	const endScreenY = adjustScreen(camera.zoom, pencil.endY, camera.offsetY);

	return (
		<svg
			style={{
				position: "absolute",
				inset: 0,
				width: "100%",
				height: "100%",
				zIndex: 1,
				pointerEvents: "none",
			}}
		>
			<line
				x1={startScreenX}
				y1={startScreenY}
				x2={endScreenX}
				y2={endScreenY}
				stroke={node.propeties.css.strokeColor}
				strokeWidth={node.propeties.css.strokeWidth * camera.zoom}
                strokeDasharray={node.propeties.css.strokeDasharray}
                opacity={node.propeties.css.opacity / 100}
			/>
			<path fill="">

			</path>
		</svg>
	);
}

export default PencilRenderer;
