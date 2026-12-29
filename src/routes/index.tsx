import VectorRenderer from "#/components/VectorRenderer.tsx";
import { tools, type Modes } from "#/constants/tools.ts";
import { adjustScreen } from "#/lib/canvas.ts";
import { cn } from "#/lib/utils.ts";
import { createFileRoute } from "@tanstack/react-router";
import { useRef, useState } from "react";
import { BsThreeDotsVertical } from "react-icons/bs";
import { IoLockClosedOutline, IoLockOpenOutline } from "react-icons/io5";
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

	const [mode, setMode] = useState<Modes>("move");

	const panRef = useRef<{
		active: boolean;
		cameraX: number;
		cameraY: number;
		startX: number;
		startY: number;
	} | null>(null);

	const targetRef = useRef<{
		id: string;
		startX: number;
		startY: number;
	} | null>(null);

	const [nodes, setNodes] = useState<
		Record<
			string,
			{
				type: string;
				propeties: Record<string, string | object | number | boolean>;
				worldX: number;
				worldY: number;
			}
		>
	>({
		"1": {
			type: "rectangle",
			propeties: {
				css: {
					height: 30,
					width: 40,
				},
			},
			worldX: 4,
			worldY: 8,
		},
	});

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
			startX: event.clientX,
			startY: event.clientY,
			cameraX: camera.offsetX,
			cameraY: camera.offsetY,
		};

		if (!["lock", "move"].includes(mode)) {
			const rect = viewportRef.current!.getBoundingClientRect();
			targetRef.current = {
				id: crypto.randomUUID(),
				startX: (event.clientX - rect.left - camera.offsetX) / camera.zoom,
				startY: (event.clientY - rect.top - camera.offsetY) / camera.zoom,
			};
		}
	};

	const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
		switch (mode) {
			case "move":
				setCamera((current) => {
					if (!panRef.current) {
						return current;
					}

					return {
						...current,
						offsetX:
							panRef.current.cameraX + event.clientX - panRef.current.startX,
						offsetY:
							panRef.current.cameraY + event.clientY - panRef.current.startY,
					};
				});
				break;

			case "line": {
				const target = targetRef.current;

				if (!target) {
					return;
				}

				const rect = viewportRef.current!.getBoundingClientRect();
				const endX = (event.clientX - rect.left - camera.offsetX) / camera.zoom;
				const endY = (event.clientY - rect.top - camera.offsetY) / camera.zoom;
				const node = nodes[target.id];

				if (!node) {
					setNodes((current) => ({
						...current,
						[target.id]: {
							type: "line",
							propeties: {
								css: {
									width: 50,
									height: 50,
								},
								line: {
									startX: target.startX,
									startY: target.startY,
									endX,
									endY,
								},
							},
							worldX: target.startX,
							worldY: target.startY,
						},
					}));

					return;
				}

				setNodes((current) => {
					const currentLine = current[target.id];

					if (!currentLine) {
						return current;
					}

					return {
						...current,
						[target.id]: {
							...currentLine,
							propeties: {
								...currentLine.propeties,
								line: {
									startX: target.startX,
									startY: target.startY,
									endX,
									endY,
								},
							},
						},
					};
				});
				break;
			}

			case "lock":
				break;

			default:
				break;
		}
	};

	// Make the panRef deactive
	const handlePointerUp = (event: React.PointerEvent<HTMLDivElement>) => {
		panRef.current = null;
		targetRef.current = null;
	};

	// From AI: handleWheel function
	function handleWheel(e: React.WheelEvent<HTMLDivElement>) {
		const rect = viewportRef.current!.getBoundingClientRect();

		const mouseX = e.clientX - rect.left;
		const mouseY = e.clientY - rect.top;

		const factor = Math.exp(-e.deltaY * 0.0005);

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
			className={cn(
				"relative h-screen w-screen overflow-hidden",
				tools[mode].containerCss,
			)}
		>
			{Object.entries(nodes).map(([id, node], index) => {
				const { worldX, worldY, propeties, type } = node;

				let screenX = camera.zoom * worldX + camera.offsetX;
				let screenY = camera.zoom * worldY + camera.offsetY;

				switch (type) {
					case "line": {
						const line = node.propeties.line as unknown as {
							startX: number;
							startY: number;
							endX: number;
							endY: number;
						};
						const startScreenX = adjustScreen(
							camera.zoom,
							line.startX,
							camera.offsetX,
						);
						const startScreenY = adjustScreen(
							camera.zoom,
							line.startY,
							camera.offsetY,
						);
						const endScreenX = adjustScreen(
							camera.zoom,
							line.endX,
							camera.offsetX,
						);
						const endScreenY = adjustScreen(
							camera.zoom,
							line.endY,
							camera.offsetY,
						);

						return (
							<svg
								key={`nodes-${index}`}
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

					default:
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
				}
			})}

			<header className="h-108 w-14 absolute right-6 top-1/2 -translate-y-1/2 rounded-2xl border-2 flex flex-col justify-between items-center py-2 z-100 bg-white">
				<button
					type="button"
					onClick={() => setMode((current) => "lock")}
					className={cn(
						"cursor-pointer hover:bg-gray-50 p-2 rounded-2xl",
						mode === "lock" ? "bg-gray-100" : "",
					)}
				>
					{mode === "lock" ? (
						<IoLockClosedOutline size={24} />
					) : (
						<IoLockOpenOutline size={24} />
					)}
				</button>

				{Object.entries(tools).map(([name, tool], index) => {
					if (!tool.pinned) {
						return;
					}

					const isActive = mode === name;

					return (
						<button
							key={`tool-${name}`}
							name={name}
							type="button"
							onClick={() => setMode((current) => name)}
							className={cn(
								"cursor-pointer hover:bg-gray-50 p-2 rounded-2xl",
								isActive ? "bg-gray-100" : "",
							)}
						>
							<tool.icon
								size={tool.size}
								className={isActive ? "text-blue-500" : ""}
							/>
						</button>
					);
				})}

				<button
					type="button"
					className="cursor-pointer hover:bg-gray-50 p-2 rounded-2xl"
				>
					<BsThreeDotsVertical size={24} />
				</button>
			</header>

			<nav className="h-10 w-20 absolute bottom-4 right-4 rounded-2xl border-2 flex flex-row justify-center items-center px-2 z-100 bg-white">
				{Math.floor(camera.zoom * 100)}%
			</nav>
		</main>
	);
}
