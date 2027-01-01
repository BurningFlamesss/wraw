import { adjustScreen } from "#/lib/canvas.ts";
import { useLayoutEffect, useRef, useState } from "react";

type Camera = { zoom: number; offsetX: number; offsetY: number };
type RendererNode = {
	propeties: Record<string, unknown>;
	worldX: number;
	worldY: number;
};

const MinWidth = 200;
const MinHeight = 50;
const FontFamily = "sans-serif";
const LineHeight = 1.2;
const Padding = 2;
const Border = 2;

function TextRenderer({
	node,
	camera,
	isSelected,
	selectable,
	readOnly = false,
	onSelect,
	onContentChange,
	onSizeChange,
}: {
	node: RendererNode;
	camera: Camera;
	isSelected: boolean;
	selectable: boolean;
	readOnly?: boolean;
	onSelect: (event: { clientX: number; clientY: number }) => void;
	onContentChange: (content: string) => void;
	onSizeChange: (width: number, height: number) => void;
}) {
	const css = node.propeties.css as {
		zIndex: number;
		strokeColor: string;
		backgroundColor: string;
		opacity: number;
	};
	const text = node.propeties.text as {
		content: string;
		textSize: number;
	};

	const mirrorRef = useRef<HTMLSpanElement>(null);
	const [size, setSize] = useState({ width: MinWidth, height: MinHeight });

	useLayoutEffect(() => {
		const mirror = mirrorRef.current;

		if (!mirror) {
			return;
		}

		const rect = mirror.getBoundingClientRect();
		const width = Math.ceil(Math.max(MinWidth * camera.zoom, rect.width + 1));
		const height = Math.ceil(
			Math.max(MinHeight * camera.zoom, rect.height + 1),
		);

		setSize((current) =>
			current.width === width && current.height === height
				? current
				: { width, height },
		);
		onSizeChange(width / camera.zoom, height / camera.zoom);
	}, [text.content, text.textSize, camera.zoom]);

	const screenX = adjustScreen(camera.zoom, node.worldX, camera.offsetX);
	const screenY = adjustScreen(camera.zoom, node.worldY, camera.offsetY);
	const fontSize = text.textSize * camera.zoom;

	return (
		<>
			<span
				ref={mirrorRef}
				aria-hidden="true"
				style={{
					position: "absolute",
					top: 0,
					left: 0,
					visibility: "hidden",
					pointerEvents: "none",
					display: "inline-block",
					whiteSpace: "pre",
					fontFamily: FontFamily,
					fontSize,
					lineHeight: LineHeight,
					padding: Padding,
					border: `${Border}px solid transparent`,
					boxSizing: "border-box",
				}}
				className="select-none"
			>
				{`${text.content} `}
			</span>
			<textarea
				autoFocus={!readOnly}
				readOnly={readOnly}
				tabIndex={readOnly ? -1 : undefined}
				wrap="off"
				value={text.content}
				onPointerDown={(event) => {
					if (!selectable) return;
					event.stopPropagation();
					onSelect(event);
				}}
				onChange={(event) => onContentChange(event.target.value)}
				style={{
					position: "absolute",
					top: screenY,
					left: screenX,
					width: size.width,
					height: size.height,
					resize: "none",
					overflow: "hidden",
					border: text.content
						? `${Border}px solid transparent`
						: `${Border}px dotted blue`,
					outline: isSelected ? "2px solid #60a5fa" : "none",
					outlineOffset: 2,
					zIndex: css.zIndex,
					cursor: selectable ? "pointer" : undefined,
					pointerEvents: selectable ? "auto" : "none",
					fontFamily: FontFamily,
					fontSize,
					lineHeight: LineHeight,
					color: css.strokeColor,
					backgroundColor: css.backgroundColor,
					opacity: css.opacity / 100,
					padding: Padding,
					boxSizing: "border-box",
				}}
				className="select-none"
			/>
		</>
	);
}

export default TextRenderer;
