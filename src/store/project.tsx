import { createStore } from "zustand/vanilla";
import { createJSONStorage, persist } from "zustand/middleware";
import { immer } from "zustand/middleware/immer";

interface Block {
	order: number;
	type: "normal_text" | "sketch" | "h1" | "h2" | "h3";
	content: string;
	metadata: Record<string, string | number | boolean | object>;
}

interface Project {
	title: string;
	description: string;
	thumbnail: string;
	blocks: Block[];
}

interface projectStore {
	projects: Record<string, Project>;
	createProject: (id: string, project: Project) => string;
	updateProject: (id: string, updates: Partial<Project>) => string;
}

export const useProjectStore = createStore<projectStore>()(
	persist(
		immer((set) => ({
			projects: {},
			createProject: (id, project) => {
				set((state) => {
					if (state.projects[id]) {
						id = crypto.randomUUID();
					}
					state.projects[id] = project;
				});

				return id;
			},
			updateProject: (id, project) => {
				set((state) => {
					if (state.projects[id]) {
						state.projects[id] = {
							...state.projects[id],
							...project
						};
					}
				});

				return id;
			},
		})),
		{
			name: "wraw-projects",
			storage: createJSONStorage(() => localStorage),
			partialize: (state) => ({ projects: state.projects }),
			skipHydration: true,
		},
	),
);
