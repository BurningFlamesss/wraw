import CircleRenderer from "#/components/CircleRenderer.tsx";
import DiamondRenderer from "#/components/DiamondRenderer.tsx";
import LineRenderer from "#/components/LineRenderer.tsx";
import PencilRenderer from "#/components/PencilRenderer.tsx";
import RectangleRenderer from "#/components/RectangleRenderer.tsx";
import SelectionOverlay from "#/components/SelectionOverlay.tsx";
import TextRenderer from "#/components/TextRenderer.tsx";
import { colors } from "#/constants/colors.ts";
import { strokeDasharray, strokeWidth } from "#/constants/renders.ts";
import { tools, type Modes } from "#/constants/tools.ts";
import type { Point } from "#/lib/canvas.ts";
import { nodeIntersectsSegment } from "#/lib/intersection.ts";
import { resizeNodeProperties, type ResizeHandle } from "#/lib/resize.ts";
import { cn } from "#/lib/utils.ts";
import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { AiOutlineDelete } from "react-icons/ai";
import { GoCopy } from "react-icons/go";
import { IoLockClosedOutline, IoLockOpenOutline } from "react-icons/io5";

export const Route = createFileRoute("/preview/$sketchId")({
	component: Sketch,
});

const ScreenWidth = 1536;
const ScreenHeight = 751;
const MaxZoom = 30;
const MinZoom = 0.03;
const CopyOffset = 100;

function Sketch() {
	const viewportRef = useRef<HTMLDivElement | null>(null);

	const [camera, setCamera] = useState({
		offsetX: 0,
		offsetY: 0,
		zoom: 1,
	});

	const [userState, setUserState] = useState<{
		selectedNode: string | null;
		panelSettings: {
			strokeColor: string;
			backgroundColor: string;
			strokeWidth: number;
			strokeDasharray: string;
			opacity: number;
			textSize: number;
		};
	}>({
		selectedNode: null,
		panelSettings: {
			strokeColor: colors.black,
			backgroundColor: colors.transparent,
			strokeWidth: 2,
			strokeDasharray: "none",
			opacity: 100,
			textSize: 18,
		},
	});

	const mode = "move"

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

	const dragRef = useRef<{
		id: string;
		startClientX: number;
		startClientY: number;
		properties: Record<string, string | object | number | boolean>;
		worldX: number;
		worldY: number;
	} | null>(null);

	const resizeRef = useRef<{
		id: string;
		handle: ResizeHandle;
		startClientX: number;
		startClientY: number;
		properties: Record<string, string | object | number | boolean>;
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
	>({});

	// Make the panRef active
	const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
		panRef.current = {
			active: true,
			startX: event.clientX,
			startY: event.clientY,
			cameraX: camera.offsetX,
			cameraY: camera.offsetY,
		};

		setUserState((current) => ({
			...current,
			selectedNode: null,
		}));
	};

	const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
		const resize = resizeRef.current;

		if (resize) {
			const dx = (event.clientX - resize.startClientX) / camera.zoom;
			const dy = (event.clientY - resize.startClientY) / camera.zoom;

			setNodes((current) => {
				const node = current[resize.id];

				if (!node) {
					return current;
				}

				return {
					...current,
					[resize.id]: {
						...node,
						propeties: resizeNodeProperties(
							node.type,
							resize.properties,
							resize.handle,
							dx,
							dy,
						),
					},
				};
			});

			return;
		}

		const drag = dragRef.current;

		if (drag) {
			const dx = (event.clientX - drag.startClientX) / camera.zoom;
			const dy = (event.clientY - drag.startClientY) / camera.zoom;

			setNodes((current) => {
				const node = current[drag.id];

				if (!node) {
					return current;
				}

				return {
					...current,
					[drag.id]: {
						...node,
						propeties: clonePropertiesWithOffset(
							node.type,
							drag.properties,
							dx,
							dy,
						),
						worldX: drag.worldX + dx,
						worldY: drag.worldY + dy,
					},
				};
			});

			return;
		}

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
	};

	// Make the panRef deactive
	const handlePointerUp = () => {
		panRef.current = null;
		targetRef.current = null;
		dragRef.current = null;
		resizeRef.current = null;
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

	useEffect(() => {
		setNodes((current) => {
			if (!userState.selectedNode) {
				return current;
			}

			const node = current[userState.selectedNode];

			if (!node) {
				return current;
			}

			const text = node.propeties.text as
				| { content: string; textSize: number }
				| undefined;

			return {
				...current,
				[userState.selectedNode]: {
					...node,
					propeties: {
						...node.propeties,
						css: {
							...(node.propeties.css as object),
							strokeColor: userState.panelSettings.strokeColor,
							backgroundColor: userState.panelSettings.backgroundColor,
							strokeWidth: userState.panelSettings.strokeWidth / camera.zoom,
							strokeDasharray: userState.panelSettings.strokeDasharray,
							opacity: userState.panelSettings.opacity,
						},
						...(text
							? {
									text: {
										...text,
										textSize: userState.panelSettings.textSize,
									},
								}
							: {}),
					},
				},
			};
		});
	}, [userState]);

	// From AI
	function clonePropertiesWithOffset(
		type: string,
		properties: Record<string, string | object | number | boolean>,
		dx: number,
		dy: number,
	) {
		const clone = structuredClone(properties);

		if (["line", "circle", "rectangle", "diamond"].includes(type)) {
			const shape = clone[type] as
				| { startX: number; startY: number; endX: number; endY: number }
				| undefined;

			if (shape) {
				shape.startX += dx;
				shape.startY += dy;
				shape.endX += dx;
				shape.endY += dy;
			}
		}

		if (type === "pencil") {
			const pencil = clone.pencil as
				| { points: { x: number; y: number }[] }
				| undefined;

			if (pencil) {
				pencil.points = pencil.points.map((point) => ({
					x: point.x + dx,
					y: point.y + dy,
				}));
			}
		}

		return clone;
	}

	const selectedNode = userState.selectedNode
		? nodes[userState.selectedNode]
		: null;

	const startResize = (
		event: { clientX: number; clientY: number },
		handle: ResizeHandle,
	) => {
		if (mode !== "cursor" || !selectedNode) return;

		resizeRef.current = {
			id: userState.selectedNode!,
			handle,
			startClientX: event.clientX,
			startClientY: event.clientY,
			properties: structuredClone(selectedNode.propeties),
		};
	};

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
				const screenX = camera.zoom * worldX + camera.offsetX;
				const screenY = camera.zoom * worldY + camera.offsetY;
				const isSelected = userState.selectedNode === id;
				const selectable = mode === "cursor";
				const selectNode = (event: { clientX: number; clientY: number }) => {
					if (!selectable) return;

					setUserState((current) => ({
						...current,
						selectedNode: id,
					}));

					dragRef.current = {
						id,
						startClientX: event.clientX,
						startClientY: event.clientY,
						properties: structuredClone(node.propeties),
						worldX: node.worldX,
						worldY: node.worldY,
					};
				};

				if (type === "line") {
					return (
						<LineRenderer
							key={`nodes-${index}`}
							node={node}
							camera={camera}
							isSelected={isSelected}
							selectable={selectable}
							onSelect={selectNode}
						/>
					);
				}

				if (type === "pencil") {
					return (
						<PencilRenderer
							key={`nodes-${index}`}
							node={node}
							camera={camera}
							isSelected={isSelected}
							selectable={selectable}
							onSelect={selectNode}
						/>
					);
				}

				if (type === "circle") {
					return (
						<CircleRenderer
							key={`nodes-${index}`}
							node={node}
							camera={camera}
							isSelected={isSelected}
							selectable={selectable}
							onSelect={selectNode}
						/>
					);
				}

				if (type === "rectangle") {
					return (
						<RectangleRenderer
							key={`nodes-${index}`}
							node={node}
							camera={camera}
							isSelected={isSelected}
							selectable={selectable}
							onSelect={selectNode}
						/>
					);
				}

				if (type === "diamond") {
					return (
						<DiamondRenderer
							key={`nodes-${index}`}
							node={node}
							camera={camera}
							isSelected={isSelected}
							selectable={selectable}
							onSelect={selectNode}
						/>
					);
				}

				const css = propeties.css as {
					width: number;
					height: number;
					zIndex: number;
					strokeColor: string;
					backgroundColor: string;
					opacity: number;
				};

				if (type === "text") {
					return (
						<TextRenderer
							key={`nodes-${index}`}
							node={node}
							camera={camera}
							isSelected={isSelected}
							selectable={selectable}
							onSelect={selectNode}
							onContentChange={(content) => {
								setNodes((current) => {
									const currentNode = current[id];

									if (!currentNode) {
										return current;
									}

									const currentText = currentNode.propeties.text as {
										content: string;
										textSize: number;
									};

									return {
										...current,
										[id]: {
											...currentNode,
											propeties: {
												...currentNode.propeties,
												text: {
													...currentText,
													content,
												},
											},
										},
									};
								});
							}}
							onSizeChange={(width, height) => {
								setNodes((current) => {
									const currentNode = current[id];

									if (!currentNode) {
										return current;
									}

									const css = currentNode.propeties.css as {
										width?: number;
										height?: number;
									};

									if (css.width === width && css.height === height) {
										return current;
									}

									return {
										...current,
										[id]: {
											...currentNode,
											propeties: {
												...currentNode.propeties,
												css: {
													...css,
													width,
													height,
												},
											},
										},
									};
								});
							}}
						/>
					);
				}

				return (
					<canvas
						key={`nodes-${index}`}
						onPointerDown={(event) => {
							event.stopPropagation();
							selectNode(event);
						}}
						style={{
							position: "absolute",
							top: screenY,
							left: screenX,
							width: css.width * camera.zoom,
							height: css.height * camera.zoom,
							background: "black",
							zIndex: 1,
							cursor: "pointer",
						}}
					/>
				);
			})}

			{mode === "cursor" && selectedNode && (
				<SelectionOverlay
					node={selectedNode}
					camera={camera}
					onResizeStart={startResize}
				/>
			)}

		</main>
	);
}
