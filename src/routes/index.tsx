import { createFileRoute } from "@tanstack/react-router";
import { useRef, useState } from "react";
import { BsCursor, BsThreeDotsVertical } from "react-icons/bs";
import { FaRegCircle } from "react-icons/fa6";
import { GoPencil } from "react-icons/go";
import { IoLockOpenOutline, IoTextOutline } from "react-icons/io5";
import { LuRectangleHorizontal } from "react-icons/lu";
import { PiHandPalm } from "react-icons/pi";
import { TfiLayoutLineSolid } from "react-icons/tfi";
import { VscEraser } from "react-icons/vsc";

export const Route = createFileRoute("/")({ component: Home });

const ScreenWidth = 1536;
const ScreenHeight = 751;
const MaxZoom = 30;
const MinZoom = 0.03;

function Home() {
	const viewportRef = useRef<HTMLDivElement>(null);

	const [camera, setCamera] = useState({
		offsetX: 0,
		offsetY: 0,
		zoom: 1,
	});

	const panRef = useRef<{
		active: boolean;
    mode: string;
		cameraX: number;
		cameraY: number;
		startX: number;
		startY: number;
	} | null>(null);

	const [nodes, setNodes] = useState([
		{
      id: 1,
			type: "line",
      propeties: {
        css: {
          height: 30,
          width: 40
        }
      },
			worldX: 4,
			worldY: 8,
		},
	]);

  /* 
  Groupping system can be implemented from Properties {
    layer: X,
    groupedWith: ids[]
  }

  Line with height 4px, width 40px as [4, 40] in vector?

  Properties: {
    css: {
      css props like border-t, color, bg, etc
    }
  }
  */

	// Make the panRef active
	const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
		panRef.current = {
			active: true,
      mode: "move",
			startX: event.clientX,
			startY: event.clientY,
			cameraX: camera.offsetX,
			cameraY: camera.offsetY,
		};
	};

	const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
		setCamera((current) => {
			if (!panRef.current) {
				return current;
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
	};

	// From AI: handleWheel function
	function handleWheel(e: React.WheelEvent<HTMLDivElement>) {
		const rect = viewportRef.current!.getBoundingClientRect();

		const mouseX = e.clientX - rect.left;
		const mouseY = e.clientY - rect.top;

		const factor = Math.exp(-e.deltaY * 0.001);

		setCamera((current) => {
			const zoom = Math.min(MaxZoom, Math.max(MinZoom, current.zoom * factor));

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
			onWheel={handleWheel}
			className="relative h-screen w-screen overflow-hidden"
		>
			{nodes.map((object, index) => {
				const { worldX, worldY, id, propeties, type } = object;

				let screenX = camera.zoom * worldX + camera.offsetX;
				let screenY = camera.zoom * worldY + camera.offsetY;

				return (
					<canvas
						key={`nodes-${index}`}
						style={{
							position: "absolute",
							top: screenY,
							left: screenX,
							width: propeties.css.width * camera.zoom,
							height: propeties.css.height * camera.zoom,
							background: "black",
              zIndex: 1,
						}}
					/>
				);
			})}

			<header className="h-14 w-108 absolute bottom-6 left-1/2 -translate-x-1/2 rounded-2xl border-2 flex flex-row justify-between items-center px-2 z-100 bg-white">
				<button type="button" className="cursor-pointer hover:bg-gray-50 p-2 rounded-2xl">
					<IoLockOpenOutline size={24} />
				</button>
				<button type="button" className="cursor-pointer hover:bg-gray-50 p-2 rounded-2xl">
					<PiHandPalm size={24} />
				</button>
				<button type="button" className="cursor-pointer hover:bg-gray-50 p-2 rounded-2xl">
					<BsCursor size={24} />
				</button>
				<button type="button" className="cursor-pointer hover:bg-gray-50 p-2 rounded-2xl">
					<LuRectangleHorizontal size={24} />
				</button>
				<button type="button" className="cursor-pointer hover:bg-gray-50 p-2 rounded-2xl">
					<FaRegCircle size={22} />
				</button>
				<button type="button" className="cursor-pointer hover:bg-gray-50 p-2 rounded-2xl">
					<TfiLayoutLineSolid size={24} />
				</button>
				<button type="button" className="cursor-pointer hover:bg-gray-50 p-2 rounded-2xl">
					<GoPencil size={24} />
				</button>
				<button type="button" className="cursor-pointer hover:bg-gray-50 p-2 rounded-2xl">
					<IoTextOutline size={24} />
				</button>
				<button type="button" className="cursor-pointer hover:bg-gray-50 p-2 rounded-2xl">
					<VscEraser size={24} />
				</button>
				<button type="button" className="cursor-pointer hover:bg-gray-50 p-2 rounded-2xl">
					<BsThreeDotsVertical size={24} />
				</button>
			</header>
		</main>
	);
}
