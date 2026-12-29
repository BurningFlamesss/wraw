import React from "react";

function VectorRenderer({ vector }: { vector: unknown }) {
	return <path d="M 10 10 L 90 10 L 50 90 Z" fill="blue" />;
}

export default VectorRenderer;
