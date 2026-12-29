import { adjustScreen } from "#/lib/canvas.ts";
import React from "react";

function LineRenderer({
    node,
    camera
}) {
	const line = node.propeties.line as unknown as {
		startX: number;
		startY: number;
		endX: number;
		endY: number;
	};

	const startScreenX = adjustScreen(camera.zoom, line.startX, camera.offsetX);
	const startScreenY = adjustScreen(camera.zoom, line.startY, camera.offsetY);
	const endScreenX = adjustScreen(camera.zoom, line.endX, camera.offsetX);
	const endScreenY = adjustScreen(camera.zoom, line.endY, camera.offsetY);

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
				stroke="black"
				strokeWidth={2 * camera.zoom}
			/>
		</svg>
	);
}

export default LineRenderer;
