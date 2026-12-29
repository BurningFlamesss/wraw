import React from "react";

function VectorRenderer({ node }: { node: unknown }) {
	return (
		<svg viewBox="0 0 100 100" width="100" height="100">
			<div
				style={{
					position: "absolute",
					top: node.propeties.line.startX,
					left: node.propeties.line.startYnX,
					width: node.propeties.css.width,
					height: node.propeties.css.height,
					background: "black",
					zIndex: 1,
				}}
			></div>
		</svg>
	);
}

export default VectorRenderer;
