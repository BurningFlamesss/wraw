import { createStore } from "zustand/vanilla";
import { immer } from "zustand/middleware/immer";
import type { Modes } from "#/constants/tools.ts";
import type { Point } from "#/lib/canvas.ts";
import type { ResizeHandle } from "#/lib/resize.ts";

interface Project {
	name: string;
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

interface projectStore {
	projects: Record<string, Project>;
}

export const useProjectStore = createStore<projectStore>()(
	immer((set) => ({
		projects: {},
	})),
);
