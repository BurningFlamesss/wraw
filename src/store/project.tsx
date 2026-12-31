import { createStore } from "zustand/vanilla";
import { immer } from "zustand/middleware/immer";

interface Block {
    order: number;
    type: "normal_text" | "sketch" | "h1" | "h2" | "h3" | "link";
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
}

export const useProjectStore = createStore<projectStore>()(
	immer((set) => ({
		projects: {},
	})),
);
