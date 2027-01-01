import CircleRenderer from "#/components/renders/CircleRenderer";
import DiamondRenderer from "#/components/renders/DiamondRenderer";
import LineRenderer from "#/components/renders/LineRenderer";
import PencilRenderer from "#/components/renders/PencilRenderer";
import PenRenderer from "#/components/renders/PenRenderer";
import RectangleRenderer from "#/components/renders/RectangleRenderer";
import TextRenderer from "#/components/renders/TextRenderer";
import {
	getFitCamera,
	getNearestNodeCenter,
	type SketchNode,
} from "#/lib/sketch.ts";
import { useSketchStore } from "#/store/sketch.tsx";
import { createFileRoute, useParams } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { useStore } from "zustand";

export const Route = createFileRoute("/preview/$sketchId")({
	validateSearch: (search: Record<string, unknown>) => ({
		thumbnail:
			search.thumbnail === true ||
			search.thumbnail === 1 ||
			search.thumbnail === "1" ||
			search.thumbnail === "true",
	}),
	component: Preview,
});

const MaxZoom = 30;
const MinZoom = 0.03;

type Node = SketchNode;

const noop = () => {};

function Preview() {
	const { sketchId } = useParams({ from: "/preview/$sketchId" });
	const { thumbnail = false } = Route.useSearch();
	const sketchs = useStore(useSketchStore, (state) => state.sketchs);

	const preview = sketchs[sketchId];

	const viewportRef = useRef<HTMLDivElement | null>(null);

	const [camera, setCamera] = useState(
		preview?.camera ?? {
			offsetX: 0,
			offsetY: 0,
			zoom: 1,
		},
	);

	const [selectedNode, setSelectedNode] = useState<string | null>(null);
	const [nodes, setNodes] = useState<Record<string, Node>>(preview?.nodes ?? {});
	const [viewportSize, setViewportSize] = useState({ width: 0, height: 0 });

	useEffect(() => {
		if (!preview) {
			return;
		}

		setNodes(structuredClone(preview.nodes));

		if (!thumbnail) {
			setCamera(structuredClone(preview.camera));
		}
	}, [preview, thumbnail]);

	useEffect(() => {
		if (!thumbnail) {
			return;
		}

		const viewport = viewportRef.current;
		if (!viewport) {
			return;
		}

		const updateSize = () => {
			const rect = viewport.getBoundingClientRect();
			setViewportSize({ width: rect.width, height: rect.height });
		};

		updateSize();

		const observer = new ResizeObserver(updateSize);
		observer.observe(viewport);

		return () => observer.disconnect();
	}, [thumbnail]);

	useEffect(() => {
		if (
			!thumbnail ||
			viewportSize.width === 0 ||
			viewportSize.height === 0
		) {
			return;
		}

		setCamera(
			getFitCamera(nodes, viewportSize.width, viewportSize.height),
		);
	}, [thumbnail, nodes, viewportSize]);

	useEffect(() => {
		const handleStorage = (event: StorageEvent) => {
			if (event.key === "wraw-sketch" || event.key === null) {
				void useSketchStore.persist.rehydrate();
			}
		};

		window.addEventListener("storage", handleStorage);

		return () => window.removeEventListener("storage", handleStorage);
	}, []);

	const panRef = useRef<{
		startX: number;
		startY: number;
		cameraX: number;
		cameraY: number;
	} | null>(null);

	const dragRef = useRef<{
		id: string;
		startClientX: number;
		startClientY: number;
		properties: Record<string, string | object | number | boolean>;
		worldX: number;
		worldY: number;
	} | null>(null);

	const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
		if (thumbnail) return;

		panRef.current = {
			startX: event.clientX,
			startY: event.clientY,
			cameraX: camera.offsetX,
			cameraY: camera.offsetY,
		};
		setSelectedNode(null);
	};

	const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
		if (thumbnail) return;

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

		const pan = panRef.current;
		if (!pan) return;

		setCamera((current) => ({
			...current,
			offsetX: pan.cameraX + event.clientX - pan.startX,
			offsetY: pan.cameraY + event.clientY - pan.startY,
		}));
	};

	const handlePointerUp = () => {
		panRef.current = null;
		dragRef.current = null;
	};

	const handleWheel = (event: React.WheelEvent<HTMLDivElement>) => {
		if (thumbnail) return;

		const rect = viewportRef.current!.getBoundingClientRect();
		const mouseX = event.clientX - rect.left;
		const mouseY = event.clientY - rect.top;
		const factor = Math.exp(-event.deltaY * 0.0005);

		setCamera((current) => {
			const zoom = Math.min(MaxZoom, Math.max(MinZoom, current.zoom * factor));
			const ratio = zoom / current.zoom;

			return {
				zoom,
				offsetX: mouseX - (mouseX - current.offsetX) * ratio,
				offsetY: mouseY - (mouseY - current.offsetY) * ratio,
			};
		});
	};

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

	const startDrag = (
		id: string,
		node: Node,
		event: { clientX: number; clientY: number },
	) => {
		setSelectedNode(id);
		dragRef.current = {
			id,
			startClientX: event.clientX,
			startClientY: event.clientY,
			properties: structuredClone(node.propeties),
			worldX: node.worldX,
			worldY: node.worldY,
		};
	};

	const renderNode = (id: string, node: Node) => {
		const isSelected = selectedNode === id;
		const onSelect = (event: { clientX: number; clientY: number }) =>
			startDrag(id, node, event);

		if (node.type === "line") {
			return (
				<LineRenderer
					key={id}
					node={node}
					camera={camera}
					isSelected={isSelected}
					selectable={!thumbnail}
					onSelect={onSelect}
				/>
			);
		}

		if (node.type === "pencil") {
			return (
				<PencilRenderer
					key={id}
					node={node}
					camera={camera}
					isSelected={isSelected}
					selectable={!thumbnail}
					onSelect={onSelect}
				/>
			);
		}

		if (node.type === "pen") {
			return (
				<PenRenderer
					key={id}
					node={node}
					camera={camera}
					isSelected={isSelected}
					selectable={!thumbnail}
					onSelect={onSelect}
				/>
			);
		}

		if (node.type === "circle") {
			return (
				<CircleRenderer
					key={id}
					node={node}
					camera={camera}
					isSelected={isSelected}
					selectable={!thumbnail}
					onSelect={onSelect}
				/>
			);
		}

		if (node.type === "rectangle") {
			return (
				<RectangleRenderer
					key={id}
					node={node}
					camera={camera}
					isSelected={isSelected}
					selectable={!thumbnail}
					onSelect={onSelect}
				/>
			);
		}

		if (node.type === "diamond") {
			return (
				<DiamondRenderer
					key={id}
					node={node}
					camera={camera}
					isSelected={isSelected}
					selectable={!thumbnail}
					onSelect={onSelect}
				/>
			);
		}

		const css = node.propeties.css as {
			width: number;
			height: number;
			zIndex: number;
		};

		if (node.type === "text") {
			return (
				<TextRenderer
					key={id}
					node={node}
					camera={camera}
					isSelected={isSelected}
					selectable={!thumbnail}
					readOnly
					onSelect={onSelect}
					onContentChange={noop}
					onSizeChange={noop}
				/>
			);
		}

		const screenX = camera.zoom * node.worldX + camera.offsetX;
		const screenY = camera.zoom * node.worldY + camera.offsetY;

		return (
			<canvas
				key={id}
				onPointerDown={(event) => {
					event.stopPropagation();
					onSelect(event);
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
	};

	return (
		<main
			ref={viewportRef}
			onPointerUp={handlePointerUp}
			onPointerMove={handlePointerMove}
			onPointerDown={handlePointerDown}
			onWheel={handleWheel}
			className="relative h-screen w-screen overflow-hidden cursor-grab active:cursor-grabbing"
		>
			{Object.entries(nodes).map(([id, node]) => renderNode(id, node))}

			{!thumbnail && (
				<>
					<button
						type="button"
						onPointerDown={(event) => event.stopPropagation()}
						onPointerMove={(event) => event.stopPropagation()}
						onPointerUp={(event) => event.stopPropagation()}
						onClick={handleBackToContent}
						className="absolute left-4 top-4 z-100000000000 rounded-2xl border-2 bg-white px-4 py-2 text-sm select-none cursor-pointer hover:bg-gray-50"
					>
						Back to content
					</button>
					<div className="h-10 w-60 absolute top-4 right-4 rounded-2xl border-2 flex flex-row justify-center items-center px-2 z-100000000000 bg-white select-none">
						x: {Math.round(camera.offsetX)} · y: {Math.round(camera.offsetY)} ·
						zoom: {camera.zoom.toFixed(2)}
					</div>
				</>
			)}
		</main>
	);
}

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
