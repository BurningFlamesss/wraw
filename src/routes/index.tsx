import { createFileRoute } from "@tanstack/react-router";
import { useRef, useState } from "react";

export const Route = createFileRoute("/")({ component: Home });

const ScreenWidth = 1536;
const ScreenHeight = 751;

function Home() {
	const [camera, setCamera] = useState({
		offsetX: 0,
		offsetY: 0,
		zoom: 1,
	});

	const panRef = useRef({
		active: true,
		clientX: 0,
		clientY: 0,
		startX: 0,
		startY: 0,
	});

	const [objects, setObjects] = useState([
		{
			vector: [40, 50],
			worldX: 4,
			worldY: 8,
		},
	]);

  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
		console.log("Event: ", event);
	};
  
	const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    console.log("Event: ", event);
	};

  const handlePointerUp = (event: React.PointerEvent<HTMLDivElement>) => {
    console.log("Event: ", event);
  };

	return (
		<main
			onPointerUp={handlePointerUp}
			onPointerMove={handlePointerMove}
			onPointerDown={handlePointerDown}
			className="relative h-screen w-screen"
		>
			{objects.map((object, index) => {
				const { vector, worldX, worldY } = object;

				return (
					<div
						key={`objects-${index}`}
						style={{
							position: "absolute",
							top: worldX,
							left: worldY,
							width: vector[0],
							height: vector[1],
							background: "black",
						}}
					></div>
				);
			})}
		</main>
	);
}
