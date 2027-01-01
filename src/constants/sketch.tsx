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
