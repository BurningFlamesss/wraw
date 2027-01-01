import type { BlockIconValue } from "#/components/BlockIcon.tsx";
import { BsCursorText } from "react-icons/bs";
import { RiSketching } from "react-icons/ri";

export const blocks = {
	normal_text: {
		icon: BsCursorText,
		css: "",
	},
	sketch: {
		icon: RiSketching,
		css: "",
	},
	h1: {
		icon: <h1>H1</h1>,
		css: "text-xl font-black",
	},
	h2: {
		icon: <h1>H2</h1>,
		css: "text-lg font-bold",
	},
	h3: {
		icon: <h1>H3</h1>,
		css: "text-md font-semibold",
	},
} satisfies Record<string, { icon: BlockIconValue; css: string }>;
