import { colors } from "#/constants/colors.ts";

export interface Sketch {
	camera: {
		offsetX: number;
		offsetY: number;
		zoom: number;
	};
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
	camera: {
		offsetX: 0,
		offsetY: 0,
		zoom: 1,
	},
	nodes: {},
};

const thumbnailRectangles = [
	{ startX: 63, startY: 58, endX: 337, endY: 625 },
	{ startX: 232, startY: 100, endX: 721, endY: 396 },
	{ startX: 201, startY: 209, endX: 679, endY: 552 },
	{ startX: 371, startY: 307, endX: 520, endY: 342 },
	{ startX: 175, startY: 405, endX: 388, endY: 651 },
	{ startX: 455, startY: 655, endX: 718, endY: 666 },
];

export const defaultThumbnailSketch: Sketch = {
	camera: {
		offsetX: 0,
		offsetY: 0,
		zoom: 1,
	},
	nodes: Object.fromEntries(
		thumbnailRectangles.map((rectangle, index) => [
			`thumbnail-rectangle-${index + 1}`,
			{
				type: "rectangle",
				worldX: rectangle.startX,
				worldY: rectangle.startY,
				propeties: {
					css: {
						zIndex: index + 1,
						strokeColor: colors.black,
						backgroundColor: colors.transparent,
						strokeWidth: 2,
						strokeDasharray: "none",
						opacity: 100,
					},
					rectangle,
				},
			},
		]),
	),
};
