import { createStore } from "zustand/vanilla";
import { immer } from "zustand/middleware/immer";
import { defaultSketch, type Sketch } from "#/constants/sketch.tsx";
import { createJSONStorage, persist } from "zustand/middleware";

interface sketchStore {
	sketchs: Record<string, Sketch>;
	createSketch: (sketch: Partial<Sketch>) => string;
	updateSketch: (sketchId: string, sketch: Partial<Sketch>) => string;
}

export const useSketchStore = createStore<sketchStore>()(
	persist(
		immer((set) => ({
			sketchs: {},
			createSketch: (sketch) => {
				let id = crypto.randomUUID();
				set((state) => {
					if (state.sketchs[id]) {
						id = crypto.randomUUID();
					}

					state.sketchs[id] = {
						...defaultSketch,
						...sketch,
					};
				});

				return id;
			},
			updateSketch: (sketchId, sketch) => {
				set((state) => {
					if (state.sketchs[sketchId]) {
						state.sketchs[sketchId] = {
							...state.sketchs[sketchId],
							...sketch,
						};
					}
				});

				return sketchId;
			},
		})),
		{
			name: "wraw-sketch",
			storage: createJSONStorage(() => localStorage),
			partialize: (state) => ({ sketchs: state.sketchs }),
			skipHydration: true,
			version: 2,
			migrate: (persistedState) => {
				const state = persistedState as {
					sketchs?: Record<string, Sketch>;
					sketch?: Record<string, Sketch>;
				};
				const sketchs = state.sketchs ?? state.sketch ?? {};

				return { sketchs };
			},
		},
	),
);
