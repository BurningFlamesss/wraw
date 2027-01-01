import CircleRenderer from "#/components/renders/CircleRenderer";
import DiamondRenderer from "#/components/renders/DiamondRenderer";
import { ExportMenu } from "#/components/ExportMenu.tsx";
import LineRenderer from "#/components/renders/LineRenderer";
import PeerCursors from "#/components/PeerCursors.tsx";
import PencilRenderer from "#/components/renders/PencilRenderer";
import PenRenderer from "#/components/renders/PenRenderer";
import RectangleRenderer from "#/components/renders/RectangleRenderer";
import SelectionOverlay from "#/components/SelectionOverlay.tsx";
import TextRenderer from "#/components/renders/TextRenderer";
import { colors } from "#/constants/colors.ts";
import { strokeDasharray, strokeWidth } from "#/constants/renders.ts";
import { tools, type Modes } from "#/constants/tools.ts";
import { useSketchCollab } from "#/hooks/useSketchCollab.ts";
import type { Point } from "#/lib/canvas.ts";
import { getMaxZIndex } from "#/lib/collab.ts";
import { exportSketchAs } from "#/lib/export.ts";
import { nodeIntersectsSegment } from "#/lib/intersection.ts";
import { resizeNodeProperties, type ResizeHandle } from "#/lib/resize.ts";
import { getNearestNodeCenter } from "#/lib/sketch.ts";
import { cn } from "#/lib/utils.ts";
import { useSketchStore } from "#/store/sketch.tsx";
import { createFileRoute, useParams } from "@tanstack/react-router";
import { useCallback, useEffect, useRef, useState } from "react";
import { AiOutlineDelete } from "react-icons/ai";
import { GoCopy } from "react-icons/go";
import { IoLockClosedOutline, IoLockOpenOutline } from "react-icons/io5";
import { LuUsers } from "react-icons/lu";
import { useStore } from "zustand";

export const Route = createFileRoute("/sketch/$sketchId")({
	validateSearch: (
		search: Record<string, unknown>,
	): { collab?: boolean; room?: string } => ({
		collab:
			search.collab === true ||
			search.collab === 1 ||
			search.collab === "1" ||
			search.collab === "true"
				? true
				: undefined,
		room:
			typeof search.room === "string" && search.room ? search.room : undefined,
	}),
	component: Sketch,
});

const ScreenWidth = 1536;
const ScreenHeight = 751;
const MaxZoom = 30;
const MinZoom = 0.03;
const CopyOffset = 100;

function Sketch() {
	const { sketchId } = useParams({ from: "/sketch/$sketchId" });
	const search = Route.useSearch();
	const navigate = Route.useNavigate();
	const updateSketch = useStore(useSketchStore, (state) => state.updateSketch);
	const storedSketch = useStore(
		useSketchStore,
		(state) => state.sketchs[sketchId],
	);
	const [loadedSketchId, setLoadedSketchId] = useState<string | null>(null);
	const [copiedLink, setCopiedLink] = useState(false);
	const collabEnabled = Boolean(search.collab);
	const roomId = search.room ?? sketchId;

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

	const eraserRef = useRef<Point | null>(null);

	const penRef = useRef<{
		id: string;
		points: Point[];
	} | null>(null);

	const [penPreview, setPenPreview] = useState<{
		start: Point;
		end: Point;
		css: {
			zIndex: number;
			strokeColor: string;
			strokeWidth: number;
			strokeDasharray: string;
			opacity: number;
		};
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

	const zIndexRef = useRef<number>(1);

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

	const handleRemoteMaxZIndex = useCallback((maxZ: number) => {
		if (maxZ >= zIndexRef.current) {
			zIndexRef.current = maxZ + 1;
		}
	}, []);

	const {
		status: collabStatus,
		peers,
		peerCount,
		identity: collabIdentity,
		updateCursor: broadcastCursor,
	} = useSketchCollab({
		enabled: collabEnabled,
		roomId,
		nodes,
		setNodes,
		mode,
		penPreview: mode === "pen" ? penPreview : null,
		onRemoteMaxZIndex: handleRemoteMaxZIndex,
	});

	const handleToggleCollab = () => {
		if (collabEnabled) {
			void navigate({
				search: { collab: undefined, room: undefined },
				replace: true,
			});
			return;
		}

		void navigate({
			search: { collab: true, room: roomId },
			replace: true,
		});
	};

	const handleCopyCollabLink = () => {
		if (typeof window === "undefined") {
			return;
		}

		const url = new URL(window.location.href);
		url.searchParams.set("collab", "1");
		url.searchParams.set("room", roomId);

		void navigator.clipboard?.writeText(url.toString()).then(() => {
			setCopiedLink(true);
			setTimeout(() => setCopiedLink(false), 1500);
		});
	};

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

	const eraseAlongSegment = (from: Point, to: Point) => {
		const tolerance = 8 / camera.zoom;

		setNodes((current) => {
			let changed = false;
			const next = { ...current };

			for (const [id, node] of Object.entries(current)) {
				if (nodeIntersectsSegment(node, from, to, tolerance)) {
					delete next[id];
					changed = true;
				}
			}

			return changed ? next : current;
		});
	};

	// Make the panRef active
	const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
		panRef.current = {
			active: true,
			startX: event.clientX,
			startY: event.clientY,
			cameraX: camera.offsetX,
			cameraY: camera.offsetY,
		};

		if (!["lock", "move", "cursor", "eraser", "pen"].includes(mode)) {
			const rect = viewportRef.current!.getBoundingClientRect();

			targetRef.current = {
				id: crypto.randomUUID(),
				startX: (event.clientX - rect.left - camera.offsetX) / camera.zoom,
				startY: (event.clientY - rect.top - camera.offsetY) / camera.zoom,
			};
		}

		setUserState((current) => ({
			...current,
			selectedNode: null,
		}));

		switch (mode) {
			case "text":
				setNodes((current) => {
					const id = crypto.randomUUID();

					const rect = viewportRef.current!.getBoundingClientRect();

					return {
						...current,
						[id]: {
							type: "text",
							worldX:
								(event.clientX - rect.left - camera.offsetX) / camera.zoom,
							worldY: (event.clientY - rect.top - camera.offsetY) / camera.zoom,
							propeties: {
								css: {
									width: 200,
									height: 50,
									zIndex: zIndexRef.current++,
									strokeColor: userState.panelSettings.strokeColor,
									backgroundColor: userState.panelSettings.backgroundColor,
									// strokeWidth:
									// 	userState.panelSettings.strokeWidth / camera.zoom,
									// strokeDasharray: userState.panelSettings.strokeDasharray,
									opacity: userState.panelSettings.opacity,
								},
								text: {
									textSize: userState.panelSettings.textSize,
									content: "",
								},
							},
						},
					};
				});
				break;

			case "pen": {
				if (event.button !== 0) {
					break;
				}

				const rect = viewportRef.current!.getBoundingClientRect();
				const point = {
					x: (event.clientX - rect.left - camera.offsetX) / camera.zoom,
					y: (event.clientY - rect.top - camera.offsetY) / camera.zoom,
				};
				const activePen = penRef.current;

				if (!activePen) {
					const id = crypto.randomUUID();
					const css = {
						zIndex: zIndexRef.current++,
						strokeColor: userState.panelSettings.strokeColor,
						backgroundColor: userState.panelSettings.backgroundColor,
						strokeWidth: userState.panelSettings.strokeWidth / camera.zoom,
						strokeDasharray: userState.panelSettings.strokeDasharray,
						opacity: userState.panelSettings.opacity,
					};

					penRef.current = {
						id,
						points: [point],
					};

					setNodes((current) => ({
						...current,
						[id]: {
							type: "pen",
							propeties: {
								css,
								pen: {
									points: [point],
								},
							},
							worldX: point.x,
							worldY: point.y,
						},
					}));

					setPenPreview({
						start: point,
						end: point,
						css,
					});
					break;
				}

				const nextPoints = [...activePen.points, point];
				activePen.points = nextPoints;

				setNodes((current) => {
					const currentPen = current[activePen.id];

					if (!currentPen) {
						return current;
					}

					return {
						...current,
						[activePen.id]: {
							...currentPen,
							propeties: {
								...currentPen.propeties,
								pen: {
									points: nextPoints,
								},
							},
						},
					};
				});

				setPenPreview((current) =>
					current
						? {
								...current,
								start: point,
								end: point,
							}
						: current,
				);
				break;
			}

			case "eraser": {
				const rect = viewportRef.current!.getBoundingClientRect();
				const point = {
					x: (event.clientX - rect.left - camera.offsetX) / camera.zoom,
					y: (event.clientY - rect.top - camera.offsetY) / camera.zoom,
				};

				eraserRef.current = point;
				eraseAlongSegment(point, point);
				break;
			}

			default:
				break;
		}
	};

	const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
		if (collabEnabled && viewportRef.current) {
			const rect = viewportRef.current.getBoundingClientRect();
			broadcastCursor({
				x: (event.clientX - rect.left - camera.offsetX) / camera.zoom,
				y: (event.clientY - rect.top - camera.offsetY) / camera.zoom,
			});
		}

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

			case "cursor":
				break;

			case "circle": {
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
							type: "circle",
							propeties: {
								css: {
									zIndex: zIndexRef.current++,
									strokeColor: userState.panelSettings.strokeColor,
									backgroundColor: userState.panelSettings.backgroundColor,
									strokeWidth:
										userState.panelSettings.strokeWidth / camera.zoom,
									strokeDasharray: userState.panelSettings.strokeDasharray,
									opacity: userState.panelSettings.opacity,
								},
								circle: {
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
								circle: {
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

			case "rectangle": {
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
							type: "rectangle",
							propeties: {
								css: {
									zIndex: zIndexRef.current++,
									strokeColor: userState.panelSettings.strokeColor,
									backgroundColor: userState.panelSettings.backgroundColor,
									strokeWidth:
										userState.panelSettings.strokeWidth / camera.zoom,
									strokeDasharray: userState.panelSettings.strokeDasharray,
									opacity: userState.panelSettings.opacity,
								},
								rectangle: {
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
								rectangle: {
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

			case "diamond": {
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
							type: "diamond",
							propeties: {
								css: {
									zIndex: zIndexRef.current++,
									strokeColor: userState.panelSettings.strokeColor,
									backgroundColor: userState.panelSettings.backgroundColor,
									strokeWidth:
										userState.panelSettings.strokeWidth / camera.zoom,
									strokeDasharray: userState.panelSettings.strokeDasharray,
									opacity: userState.panelSettings.opacity,
								},
								diamond: {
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
								diamond: {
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

			case "pencil": {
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
							type: "pencil",
							propeties: {
								css: {
									zIndex: zIndexRef.current++,
									strokeColor: userState.panelSettings.strokeColor,
									backgroundColor: userState.panelSettings.backgroundColor,
									strokeWidth:
										userState.panelSettings.strokeWidth / camera.zoom,
									strokeDasharray: userState.panelSettings.strokeDasharray,
									opacity: userState.panelSettings.opacity,
								},
								pencil: {
									points: [
										{
											x: target.startX,
											y: target.startY,
										},
									],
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
								pencil: {
									points: [
										...currentLine.propeties.pencil.points,
										{
											x: endX,
											y: endY,
										},
									],
								},
							},
						},
					};
				});
				break;
			}

			case "pen": {
				if (!penRef.current) {
					return;
				}

				const rect = viewportRef.current!.getBoundingClientRect();
				const end = {
					x: (event.clientX - rect.left - camera.offsetX) / camera.zoom,
					y: (event.clientY - rect.top - camera.offsetY) / camera.zoom,
				};

				setPenPreview((current) =>
					current
						? {
								...current,
								end,
							}
						: current,
				);
				break;
			}

			case "eraser": {
				const rect = viewportRef.current!.getBoundingClientRect();
				const point = {
					x: (event.clientX - rect.left - camera.offsetX) / camera.zoom,
					y: (event.clientY - rect.top - camera.offsetY) / camera.zoom,
				};
				const previous = eraserRef.current ?? point;

				eraseAlongSegment(previous, point);
				eraserRef.current = point;
				break;
			}

			case "lock":
				break;

			default:
				break;
		}
	};

	// Make the panRef deactive
	const handlePointerUp = () => {
		panRef.current = null;
		targetRef.current = null;
		dragRef.current = null;
		resizeRef.current = null;
		eraserRef.current = null;
	};

	// From AI: handleWheel function
	function handleWheel(e: React.WheelEvent<HTMLDivElement>) {
		if (mode === "lock") {
			return;
		}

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

	const handleBackToContent = () => {
		const viewport = viewportRef.current;
		if (!viewport) return;

		const rect = viewport.getBoundingClientRect();

		setCamera((current) => {
			const worldX = (rect.width / 2 - current.offsetX) / current.zoom;
			const worldY = (rect.height / 2 - current.offsetY) / current.zoom;
			const nearest = getNearestNodeCenter(nodes, worldX, worldY);

			if (!nearest) {
				return current;
			}

			return {
				...current,
				offsetX: rect.width / 2 - nearest.x * current.zoom,
				offsetY: rect.height / 2 - nearest.y * current.zoom,
			};
		});
	};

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

	useEffect(() => {
		if (mode === "pen") {
			return;
		}

		const activePen = penRef.current;
		penRef.current = null;
		setPenPreview(null);

		if (activePen && activePen.points.length < 2) {
			setNodes((current) => {
				if (!(activePen.id in current)) {
					return current;
				}

				const next = { ...current };
				delete next[activePen.id];
				return next;
			});
		}
	}, [mode]);

	useEffect(() => {
		if (!storedSketch || loadedSketchId === sketchId) {
			return;
		}

		setCamera(structuredClone(storedSketch.camera));
		setNodes(structuredClone(storedSketch.nodes));
		zIndexRef.current = Math.max(
			zIndexRef.current,
			getMaxZIndex(storedSketch.nodes) + 1,
		);
		setLoadedSketchId(sketchId);
	}, [storedSketch, sketchId, loadedSketchId]);

	useEffect(() => {
		if (loadedSketchId !== sketchId) {
			return;
		}

		updateSketch(sketchId, {
			camera,
			nodes,
		});
	}, [loadedSketchId, sketchId, nodes, camera, updateSketch]);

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

		if (type === "pencil" || type === "pen") {
			const stroke = clone[type] as
				| { points: { x: number; y: number }[] }
				| undefined;

			if (stroke) {
				stroke.points = stroke.points.map((point) => ({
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
			onPointerLeave={() => {
				if (collabEnabled) {
					broadcastCursor(null);
				}
			}}
			onWheel={handleWheel}
			className={cn(
				"relative h-screen w-screen overflow-hidden",
				tools[mode].containerCss,
			)}
		>
			{Object.entries(nodes).map(([id, node]) => {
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
							key={id}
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
							key={id}
							node={node}
							camera={camera}
							isSelected={isSelected}
							selectable={selectable}
							onSelect={selectNode}
						/>
					);
				}

				if (type === "pen") {
					return (
						<PenRenderer
							key={id}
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
							key={id}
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
							key={id}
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
							key={id}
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
							key={id}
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
						key={id}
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

			{mode === "pen" && penPreview && (
				<LineRenderer
					node={{
						propeties: {
							css: penPreview.css,
							line: {
								startX: penPreview.start.x,
								startY: penPreview.start.y,
								endX: penPreview.end.x,
								endY: penPreview.end.y,
							},
						},
					}}
					camera={camera}
					isSelected={false}
					selectable={false}
					onSelect={() => {}}
				/>
			)}

			{collabEnabled && <PeerCursors peers={peers} camera={camera} />}

			{mode === "cursor" && selectedNode && (
				<SelectionOverlay
					node={selectedNode}
					camera={camera}
					onResizeStart={startResize}
				/>
			)}

			<div
				onPointerUp={(e) => e.stopPropagation()}
				onPointerMove={(e) => e.stopPropagation()}
				onPointerDown={(e) => e.stopPropagation()}
				className="absolute right-4 top-4 z-100000000000 flex items-center gap-x-2"
			>
				{collabEnabled ? (
					<div className="flex items-center gap-x-2 rounded-xl border bg-white px-2.5 py-1.5 text-sm select-none">
						<div
							className="flex items-center -space-x-1.5"
							title={
								collabStatus === "connected"
									? `${peerCount} online`
									: "Connecting..."
							}
						>
							{[
								{
									key: "self",
									name: `${collabIdentity.name} (you)`,
									color: collabIdentity.color,
									connecting: collabStatus !== "connected",
								},
								...peers.map((peer) => ({
									key: `peer-${peer.clientId}`,
									name: peer.name,
									color: peer.color,
									connecting: false,
								})),
							]
								.slice(0, 4)
								.map((participant, index, visible) => (
									<span
										key={participant.key}
										className={cn(
											"h-5 w-5 rounded-full ring-2 ring-white shrink-0",
											participant.connecting && "animate-pulse opacity-70",
										)}
										style={{
											backgroundColor: participant.color,
											zIndex: visible.length - index,
										}}
										title={participant.name}
									/>
								))}
							{peerCount > 4 && (
								<span className="flex h-5 w-5 items-center justify-center rounded-full bg-gray-100 text-[10px] font-medium text-gray-700 ring-2 ring-white shrink-0">
									+{peerCount - 4}
								</span>
							)}
						</div>
						<button
							type="button"
							onClick={handleCopyCollabLink}
							className="rounded-lg border px-2 py-0.5 text-xs cursor-pointer hover:bg-gray-50"
						>
							{copiedLink ? "Copied!" : "Copy link"}
						</button>
						<button
							type="button"
							onClick={handleToggleCollab}
							className="rounded-lg px-2 py-0.5 text-xs text-red-600 cursor-pointer"
						>
							Leave
						</button>
					</div>
				) : (
					<button
						type="button"
						onClick={handleToggleCollab}
						className="flex items-center gap-x-1.5 rounded-xl border bg-white px-3 py-2 text-sm cursor-pointer hover:bg-gray-50 select-none"
					>
						<LuUsers size={16} />
						Collaborate
					</button>
				)}
				<button
					type="button"
					onClick={handleBackToContent}
					className="rounded-xl border bg-white px-3 py-2 text-sm cursor-pointer hover:bg-gray-50 select-none"
				>
					Back to content
				</button>
				<ExportMenu
					onExport={(format) => {
						void exportSketchAs(nodes, format, `sketch-${sketchId}`).catch(
							(error) => console.error(error),
						);
					}}
				/>
			</div>

			<header
				onPointerUp={(e) => e.stopPropagation()}
				onPointerMove={(e) => e.stopPropagation()}
				onPointerDown={(e) => e.stopPropagation()}
				className="h-108 w-14 absolute right-6 top-1/2 -translate-y-1/2 rounded-2xl border-2 flex flex-col justify-between items-center py-2 z-100000000000 bg-white select-none"
			>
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
						return null;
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

				{/* <button
					type="button"
					className="cursor-pointer hover:bg-gray-50 p-2 rounded-2xl"
				>
					<BsThreeDotsVertical size={24} />
				</button> */}
			</header>

			<footer
				onPointerUp={(e) => e.stopPropagation()}
				onPointerMove={(e) => e.stopPropagation()}
				onPointerDown={(e) => e.stopPropagation()}
				className="h-10 w-20 absolute bottom-4 right-4 rounded-2xl border-2 flex flex-row justify-center items-center px-2 z-100000000000 bg-white select-none"
			>
				{Math.floor(camera.zoom * 100)}%
			</footer>

			<aside
				onPointerUp={(e) => e.stopPropagation()}
				onPointerMove={(e) => e.stopPropagation()}
				onPointerDown={(e) => e.stopPropagation()}
				className="h-148 w-52 absolute left-4 top-1/2 -translate-y-1/2 rounded-2xl border-2 flex flex-col justify-start items-center py-2 px-2 gap-y-2 z-100000000000 bg-white select-none"
			>
				<section className="w-full flex flex-col">
					<span>Stroke</span>

					<div className="flex flex-row justify-between items-center">
						{Object.entries(colors).map(([colorName, color]) => {
							return (
								<button
									type="button"
									key={colorName}
									className="h-6 w-6 rounded-sm cursor-pointer"
									style={{
										backgroundColor: color,
									}}
									onClick={() =>
										setUserState((current) => ({
											...current,
											panelSettings: {
												...current.panelSettings,
												strokeColor: color,
											},
										}))
									}
								></button>
							);
						})}
						<div className="h-6 w-0.5 rounded-sm bg-gray-100"></div>
						<div
							className="h-8 w-8 rounded-sm"
							style={{
								backgroundColor: userState.panelSettings.strokeColor,
							}}
						></div>
					</div>
				</section>
				<section className="w-full flex flex-col">
					<span>Background</span>

					<div className="flex flex-row justify-between items-center">
						{Object.entries(colors).map(([colorName, color]) => {
							return (
								<button
									type="button"
									key={colorName}
									className="h-6 w-6 rounded-sm cursor-pointer"
									style={{
										backgroundColor: color,
									}}
									onClick={() =>
										setUserState((current) => ({
											...current,
											panelSettings: {
												...current.panelSettings,
												backgroundColor: color,
											},
										}))
									}
								></button>
							);
						})}
						<div className="h-6 w-0.5 rounded-sm bg-gray-100"></div>
						<div
							className="h-8 w-8 rounded-sm"
							style={{
								backgroundColor: userState.panelSettings.backgroundColor,
							}}
						></div>
					</div>
				</section>

				<section className="w-full flex flex-col">
					<span>Stroke Width</span>

					<div className="flex flex-row justify-start items-center gap-x-2">
						{Object.entries(strokeWidth).map(([tier, stroke], index) => {
							return (
								<button
									onClick={() =>
										setUserState((current) => ({
											...current,
											panelSettings: {
												...current.panelSettings,
												strokeWidth: stroke.width,
											},
										}))
									}
									key={`stroke-width-${index}`}
									type="button"
									className={cn(
										"h-8 w-8 rounded-sm border flex items-center justify-center cursor-pointer hover:bg-gray-100",
									)}
								>
									<span className={cn("w-4 bg-black", stroke.className)} />
								</button>
							);
						})}

						<button
							type="button"
							className={cn(
								"h-10 w-10 ml-auto rounded-sm border flex items-center justify-center cursor-pointer hover:bg-gray-100",
							)}
						>
							<span
								className={cn("w-4 bg-black")}
								style={{
									height: userState.panelSettings.strokeWidth,
								}}
							/>
						</button>
					</div>
				</section>

				<section className="w-full flex flex-col">
					<span>Stroke Style</span>

					<div className="flex flex-row justify-start items-center gap-x-2">
						{Object.entries(strokeDasharray).map(([tier, dasharray], index) => {
							return (
								<button
									onClick={() =>
										setUserState((current) => ({
											...current,
											panelSettings: {
												...current.panelSettings,
												strokeDasharray: dasharray.dash,
											},
										}))
									}
									key={`stroke-style-${index}`}
									type="button"
									className={cn(
										"h-8 w-8 rounded-sm border flex items-center justify-center cursor-pointer hover:bg-gray-100",
										dasharray.gap,
									)}
								>
									{Array.from({ length: dasharray.number }).map(() => {
										return (
											<span
												key={`stroke-style-${tier}-${index}`}
												className={cn("h-px bg-black", dasharray.className)}
											/>
										);
									})}
								</button>
							);
						})}
						<button
							type="button"
							className={cn(
								"h-10 w-10 ml-auto rounded-sm border flex items-center justify-center cursor-pointer hover:bg-gray-100",
							)}
						>
							<span className="inline-flex">
								<svg width="40" height="40">
									<line
										x1="5"
										y1="20"
										x2="35"
										y2="20"
										stroke="black"
										strokeWidth="1"
										strokeDasharray={userState.panelSettings.strokeDasharray}
									/>
								</svg>
							</span>
						</button>
					</div>
				</section>

				<section className="w-full flex flex-col">
					<span>Opacity</span>

					<div className="flex flex-col justify-start items-center gap-x-2">
						<input
							onChange={(e) =>
								setUserState((current) => ({
									...current,
									panelSettings: {
										...current.panelSettings,
										opacity: +e.target.value,
									},
								}))
							}
							value={userState.panelSettings.opacity}
							className="cursor-pointer w-full"
							type="range"
						/>
						<div className="w-full flex flex-row items-center justify-between">
							<span>0%</span>
							<span></span>
							<span>100%</span>
						</div>
					</div>
				</section>

				<section className="w-full flex flex-col">
					<span>Text Size</span>

					<div className="flex flex-col justify-start items-center gap-x-2">
						<input
							onChange={(e) =>
								setUserState((current) => ({
									...current,
									panelSettings: {
										...current.panelSettings,
										textSize: +e.target.value,
									},
								}))
							}
							value={userState.panelSettings.textSize}
							className="cursor-pointer w-full"
							type="range"
						/>
						<div className="w-full flex flex-row items-center justify-between">
							<span>1px</span>
							<span></span>
							<span>96px</span>
						</div>
					</div>
				</section>

				<section className="w-full flex flex-col">
					<span>Actions</span>

					<div className="flex flex-row justify-start items-center gap-x-2">
						<button
							onClick={() => {
								const selectedId = userState.selectedNode;

								if (!selectedId) {
									return;
								}

								const target = nodes[selectedId];

								if (!target) {
									return;
								}

								const newId = crypto.randomUUID();
								const properties = clonePropertiesWithOffset(
									target.type,
									target.propeties,
									CopyOffset,
									CopyOffset,
								);
								(properties.css as { zIndex: number }).zIndex =
									zIndexRef.current++;

								setNodes((current) => ({
									...current,
									[newId]: {
										...target,
										propeties: properties,
										worldX: target.worldX + CopyOffset,
										worldY: target.worldY + CopyOffset,
									},
								}));
								setUserState((current) => ({
									...current,
									selectedNode: newId,
								}));
							}}
							type="button"
							className="h-8 w-8 rounded-sm border flex items-center justify-center cursor-pointer hover:bg-gray-100"
						>
							<GoCopy />
						</button>
						<button
							onClick={() => {
								const selectedId = userState.selectedNode;

								if (!selectedId) {
									return;
								}

								setNodes((current) => {
									const nodeElements = Object.entries(current).filter(
										([id]) => id !== selectedId,
									);

									return Object.fromEntries(nodeElements);
								});
								setUserState((current) => ({
									...current,
									selectedNode: null,
								}));
							}}
							type="button"
							className="h-8 w-8 rounded-sm border flex items-center justify-center cursor-pointer hover:bg-gray-100"
						>
							<AiOutlineDelete />
						</button>
					</div>
				</section>
			</aside>
		</main>
	);
}
