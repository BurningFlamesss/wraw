import type { BlockMetadata, blocks } from "#/constants/blocks.tsx";
import { createJSONStorage, persist } from "zustand/middleware";
import { immer } from "zustand/middleware/immer";
import { createStore } from "zustand/vanilla";

export type BlockType = keyof typeof blocks;

interface Block {
	order: number;
	type: BlockType;
	content: string;
	metadata: BlockMetadata;
}

interface Project {
	title: string;
	description: string;
	thumbnail: string;
	blocks: Block[];
}

interface projectStore {
	projects: Record<string, Project>;
	createProject: (project: Project) => string;
	updateProject: (id: string, updates: Partial<Project>) => string;
	createBlock: (projectId: string, block: Partial<Block>) => string;
	updateBlock: (
		projectId: string,
		order: number,
		updates: Partial<Block>,
	) => void;
	moveBlock: (projectId: string, order: number, direction: -1 | 1) => void;
	deleteBlock: (projectId: string, order: number) => void;
}

export const useProjectStore = createStore<projectStore>()(
	persist(
		immer((set) => ({
			projects: {},
			createProject: (project) => {
				let id = crypto.randomUUID();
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
							...project,
						};
					}
				});

				return id;
			},
			createBlock: (projectId, block) => {
				let id = "";

				set((state) => {
					const project = state.projects[projectId];

					if (!project) {
						return;
					}

					id = crypto.randomUUID();

					const nextOrder =
						project.blocks.reduce(
							(maxOrder, existingBlock) =>
								Math.max(maxOrder, existingBlock.order),
							0,
						) + 1;

					project.blocks.push({
						order: block.order ?? nextOrder,
						content: block.content ?? "",
						metadata: block.metadata ?? {},
						type: block.type ?? "normal_text",
					});
				});

				return id;
			},
			updateBlock: (projectId, order, updates) => {
				set((state) => {
					const block = state.projects[projectId]?.blocks.find(
						(block) => block.order === order,
					);

					if (block) {
						Object.assign(block, updates);
					}
				});
			},
			moveBlock: (projectId, order, direction) => {
				set((state) => {
					const blocks = state.projects[projectId]?.blocks;
					if (!blocks) return;

					const index = blocks.findIndex((block) => block.order === order);
					const targetIndex = index + direction;

					if (index === -1 || targetIndex < 0 || targetIndex >= blocks.length) {
						return;
					}

					const current = blocks[index];
					const target = blocks[targetIndex];
					blocks[index] = target;
					blocks[targetIndex] = current;
				});
			},
			deleteBlock: (projectId, order) => {
				set((state) => {
					const blocks = state.projects[projectId]?.blocks;
					if (!blocks) return;

					const index = blocks.findIndex((block) => block.order === order);
					if (index === -1) return;

					blocks.splice(index, 1);
				});
			},
		})),
		{
			name: "wraw-projects",
			storage: createJSONStorage(() => localStorage),
			partialize: (state) => ({ projects: state.projects }),
			skipHydration: true,
			version: 2,
			migrate: (persistedState) => {
				const state = persistedState as {
					projects?: Record<string, Project>;
				};
				const projects = state.projects ?? {};

				for (const project of Object.values(projects)) {
					project.blocks = (project.blocks ?? []).map((block, index) => ({
						...block,
						type:
							(block.type as string) === "link" ? "anchor" : block.type,
						order: index + 1,
					}));
				}

				return { projects };
			},
		},
	),
);
