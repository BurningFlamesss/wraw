import { createStore } from "zustand/vanilla";
import { immer } from "zustand/middleware/immer";
import { defaultSketch, type Sketch } from "#/constants/sketch.tsx";

interface sketchStore {
	sketch: Record<string, Sketch>;
	createSketch: (sketch: Partial<Sketch>) => string;
	updateSketch: (sketchId: string, sketch: Partial<Sketch>) => string;
}

export const useSketchStore = createStore<sketchStore>()(
	immer((set) => ({
		sketch: {},
		createSketch: (sketch) => {
			let id = crypto.randomUUID();
			set((state) => {
				if (state.sketch[id]) {
					id = crypto.randomUUID();
				}

				state.sketch[id] = {
					...defaultSketch,
					...sketch,
				};
			});

			return id;
		},
		updateSketch: (sketchId, sketch) => {
			set((state) => {
				if (state.sketch[sketchId]) {
					state.sketch[sketchId] = {
						...state.sketch[sketchId],
						...sketch,
					};
				}
			});

			return sketchId;
		},
	})),
);
