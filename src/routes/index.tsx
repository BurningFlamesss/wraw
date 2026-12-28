import { createFileRoute } from "@tanstack/react-router";
import { useRef, useState } from "react";

export const Route = createFileRoute("/")({ component: Home });

const ScreenWidth = 1536;
const ScreenHeight = 751;

function Home() {
	const viewportRef = useRef<HTMLDivElement>(null);

	const [camera, setCamera] = useState({
		offsetX: 0,
		offsetY: 0,
		zoom: 1,
	});

	const panRef = useRef<{
		active: boolean;
		cameraX: number;
		cameraY: number;
		startX: number;
		startY: number;
	} | null>(null);

	const [objects, setObjects] = useState([
		{
			vector: [40, 50],
			worldX: 4,
			worldY: 8,
		},
	]);

	// Make the panRef active
	const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
		panRef.current = {
			active: true,
			startX: event.clientX,
			startY: event.clientY,
			cameraX: camera.offsetX,
			cameraY: camera.offsetY,
		};
	};

	const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
		setCamera((current) => {
			if (!panRef.current) {
				return current
			}

			return {
				...current,
				offsetX: panRef.current.cameraX + event.clientX - panRef.current.startX,
				offsetY: panRef.current.cameraY + event.clientY - panRef.current.startY,
			};
		});
	};

	// Make the panRef deactive
	const handlePointerUp = (event: React.PointerEvent<HTMLDivElement>) => {
		panRef.current = null;

		console.log("Camera: ", camera, " Pan: ", panRef.current);
	};

	// From AI: handleWheel function
	function handleWheel(e: React.WheelEvent<HTMLDivElement>) {
		e.preventDefault();

		const rect = viewportRef.current!.getBoundingClientRect();

		const mouseX = e.clientX - rect.left;
		const mouseY = e.clientY - rect.top;

		const factor = Math.exp(-e.deltaY * 0.001);

		setCamera((current) => {
			const zoom = Math.min(3, Math.max(0.2, current.zoom * factor));

			const ratio = zoom / current.zoom;

			return {
				zoom,
				offsetX: mouseX - (mouseX - current.offsetX) * ratio,
				offsetY: mouseY - (mouseY - current.offsetY) * ratio,
			};
		});
	}

	return (
		<main
			ref={viewportRef}
			onPointerUp={handlePointerUp}
			onPointerMove={handlePointerMove}
			onPointerDown={handlePointerDown}
			onScroll={handleWheel}
			className="relative h-screen w-screen"
		>
			{objects.map((object, index) => {
				const { vector, worldX, worldY } = object;

				let screenX = camera.zoom * worldX + camera.offsetX;
				let screenY = camera.zoom * worldY + camera.offsetY;

				return (
					<div
						key={`objects-${index}`}
						style={{
							position: "absolute",
							top: screenY,
							left: screenX,
							width: vector[0],
							height: vector[1],
							background: "black",
						}}
					/>
				);
			})}
		</main>
	);
}
