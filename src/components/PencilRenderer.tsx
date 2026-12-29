import { adjustScreen, pointsToPath, type Point } from "#/lib/canvas.ts";
import React from "react";

function PencilRenderer({ node, camera }: { node: unknown; camera: unknown }) {
	const pencil = node.propeties.pencil as unknown as {
		points: Point[];
		startX: number;
		startY: number;
		endX: number;
		endY: number;
	};

	const pathString = pointsToPath(pencil.points, camera);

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
			<path
				d={pathString}
				stroke={node.propeties.css.strokeColor}
				strokeWidth={node.propeties.css.strokeWidth * camera.zoom}
				strokeDasharray={node.propeties.css.strokeDasharray}
				opacity={node.propeties.css.opacity / 100}
				fill="transparent"
			></path>
		</svg>
	);
}

export default PencilRenderer;
