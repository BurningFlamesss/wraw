import { adjustScreen } from "#/lib/canvas.ts";
import React from "react";

function CircleRenderer({ node, camera }: { node: unknown; camera: unknown }) {
	const circle = node.propeties.circle as unknown as {
		startX: number;
		startY: number;
		endX: number;
		endY: number;
	};

	const startScreenX = adjustScreen(camera.zoom, circle.startX, camera.offsetX);
	const startScreenY = adjustScreen(camera.zoom, circle.startY, camera.offsetY);
	const endScreenX = adjustScreen(camera.zoom, circle.endX, camera.offsetX);
	const endScreenY = adjustScreen(camera.zoom, circle.endY, camera.offsetY);

	const centerX = (circle.startX + circle.endX) / 2;
	const centerY = (circle.startX + circle.startY) / 2;
	const radius = (Math.abs(
		((circle.endX - circle.startX) ^ 2) + ((circle.startY - circle.startX) ^ 2),
	) ^ 1/2) / 2;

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
			{/* <circle
				cx={centerX}
				cy={centerY}
				r={radius}
				stroke={node.propeties.css.strokeColor}
				strokeWidth={node.propeties.css.strokeWidth * camera.zoom}
				strokeDasharray={node.propeties.css.strokeDasharray}
				opacity={node.propeties.css.opacity / 100}
			/> */}

			  <circle cx={adjustScreen(camera.zoom, centerX, camera.offsetX)} cy={adjustScreen(camera.zoom, centerY, camera.offsetY)} r={radius * camera.zoom} fill="white" stroke="black" stroke-width="3" />

		</svg>
	);
}

export default CircleRenderer;
