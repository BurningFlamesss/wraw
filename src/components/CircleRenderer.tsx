import { adjustScreen } from "#/lib/canvas.ts";
import React from "react";

function CircleRenderer({ node, camera }: { node: unknown; camera: unknown }) {
	const circle = node.propeties.circle as unknown as {
		startX: number;
		startY: number;
		endX: number;
		endY: number;
	};

	const centerX = (circle.startX + circle.endX) / 2;
	const centerY = (circle.startY + circle.endY) / 2;
	const radius =
		Math.hypot(circle.endX - circle.startX, circle.endY - circle.startY) / 2;

	console.log(circle);
	console.log("Center: ", centerX, " ", centerY, " Radius: ", radius);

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
			<circle
				cx={adjustScreen(camera.zoom, centerX, camera.offsetX)}
				cy={adjustScreen(camera.zoom, centerY, camera.offsetY)}
				r={radius * camera.zoom}
				fill={node.propeties.css.backgroundColor}
				stroke={node.propeties.css.strokeColor}
				strokeWidth={node.propeties.css.strokeWidth * camera.zoom}
				strokeDasharray={node.propeties.css.strokeDasharray}
				opacity={node.propeties.css.opacity / 100}
			/>
		</svg>
	);
}

export default CircleRenderer;
