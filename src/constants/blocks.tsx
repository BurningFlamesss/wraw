import type { ComponentType, ReactNode } from "react";
import { BsCursorText } from "react-icons/bs";
import { CgQuote } from "react-icons/cg";
import { HiUnderline } from "react-icons/hi2";
import { RiSketching } from "react-icons/ri";
import type { BlockIconValue } from "#/components/BlockIcon.tsx";
import { SketchBlock } from "#/components/blocks/SketchBlock";

export type BlockMetadata = Record<string, string | object | number | boolean>;

export interface BlockComponentProps {
	children: ReactNode;
	content: string;
	metadata: BlockMetadata;
	onContentChange: (content: string) => void;
	onMetadataChange: (patch: Partial<BlockMetadata>) => void;
}

export interface BlockDefinition {
	icon: BlockIconValue;
	css: string;
	render?: (children: ReactNode, metadata?: BlockMetadata) => ReactNode;
	component?: ComponentType<BlockComponentProps>;
}

export const blocks = {
	normal_text: {
		icon: BsCursorText,
		css: "",
		render: (children) => <>{children}</>,
	},
	sketch: {
		icon: RiSketching,
		css: "",
		component: SketchBlock,
	},
	h1: {
		icon: <h1>H1</h1>,
		css: "text-8xl font-black",
		render: (children) => <>{children}</>,
	},
	h2: {
		icon: <h1>H2</h1>,
		css: "text-lg font-bold",
		render: (children) => <>{children}</>,
	},
	h3: {
		icon: <h1>H3</h1>,
		css: "text-md font-semibold",
		render: (children) => <>{children}</>,
	},
	code: {
		icon: <code>&lt;&gt;</code>,
		css: "font-mono",
		render: (children) => <>{children}</>,
	},
	blockquote: {
		icon: <CgQuote />,
		css: "italic",
		render: (children) => <blockquote className="border-l-4 pl-4 flex flex-row justify-center items-center">
			"{children}"
			</blockquote>,
	},
	underline: {
		icon: <HiUnderline />,
		css: "underline",
		render: (children) => <>{children}</>,
	},
} satisfies Record<string, BlockDefinition>;
