import type { Point } from "#/lib/canvas.ts";
import type { ResizeHandle } from "#/lib/resize.ts";
import { colors } from "./colors";
import type { Modes } from "./tools";

export interface Sketch {
	name: string;
	viewportRef: HTMLDivElement | null;
	camera: {
		offsetX: number;
		offsetY: number;
		zoom: number;
	};
	userState: {
		selectedNode: string | null;
		panelSettings: {
			strokeColor: string;
			backgroundColor: string;
			strokeWidth: number;
			strokeDasharray: string;
			opacity: number;
			textSize: number;
		};
	};
	mode: Modes;
	panRef: {
		active: boolean;
		cameraX: number;
		cameraY: number;
		startX: number;
		startY: number;
	} | null;
	targetRef: {
		id: string;
		startX: number;
		startY: number;
	} | null;
	eraserRef: Point | null;
	dragRef: {
		id: string;
		startClientX: number;
		startClientY: number;
		properties: Record<string, string | object | number | boolean>;
		worldX: number;
		worldY: number;
	} | null;
	resizeRef: {
		id: string;
		handle: ResizeHandle;
		startClientX: number;
		startClientY: number;
		properties: Record<string, string | object | number | boolean>;
	} | null;
	zIndexRef: number;
	nodes: Record<
		string,
		{
			type: string;
			propeties: Record<string, string | object | number | boolean>;
			worldX: number;
			worldY: number;
		}
	>;
}

export const defaultSketch: Sketch = {
	name: "",
	viewportRef: null,
	camera: {
		offsetX: 0,
		offsetY: 0,
		zoom: 1,
	},
	userState: {
		selectedNode: null,
		panelSettings: {
			strokeColor: colors.black,
			backgroundColor: colors.transparent,
			strokeWidth: 2,
			strokeDasharray: "none",
			opacity: 100,
			textSize: 18,
		},
	},
	mode: "move",
	panRef: null,
	targetRef: null,
	eraserRef: null,
	dragRef: null,
	resizeRef: null,
	zIndexRef: 1,
	nodes: {},
};
