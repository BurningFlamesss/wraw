import type { BlockIconValue } from "#/components/BlockIcon.tsx";
import { BsCursorText } from "react-icons/bs";
import { CgQuote } from "react-icons/cg";
import { HiUnderline } from "react-icons/hi2";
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
		css: "text-8xl font-black",
	},
	h2: {
		icon: <h1>H2</h1>,
		css: "text-lg font-bold",
	},
	h3: {
		icon: <h1>H3</h1>,
		css: "text-md font-semibold",
	},
	code: {
		icon: <code>&lt;&gt;</code>,
		css: "font-mono",
	},
	blockquote: {
		icon: <CgQuote />,
		css: "italic ml-4",
	},
	underline: {
		icon: <HiUnderline />,
		css: "underline",
	}
} satisfies Record<string, { icon: BlockIconValue; css: string }>;
