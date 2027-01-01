import { useState, type ComponentType, type ReactNode } from "react";
import { BsCursorText } from "react-icons/bs";
import { CgQuote } from "react-icons/cg";
import { HiUnderline } from "react-icons/hi2";
import { RiSketching } from "react-icons/ri";
import type { BlockIconValue } from "#/components/BlockIcon.tsx";
import { SketchBlock } from "#/components/blocks/SketchBlock";
import { cn } from "#/lib/utils";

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
		css: "",
		component: function Blockquote({ children, metadata, onMetadataChange, content }: BlockComponentProps) {
			const [isFocused, setIsFocused] = useState(false);

			return (
				<div
					onFocus={() => setIsFocused(true)}
					onBlur={(e) => {
						if (!e.currentTarget.contains(e.relatedTarget)) {
							setIsFocused(false);
						}
					}}
				>
					{isFocused ? (
						<>
							{children}
						</>
					) : (
						<blockquote
							tabIndex={0}
							className="italic border-l-4 pl-4 h-10 flex items-center"
						>
							{String(content || "Empty quote")}
						</blockquote>
					)}
				</div>)
		}
	},
	link: {
		icon: <HiUnderline />,
		css: "",
		component: function Anchor({ children, content, metadata, onContentChange, onMetadataChange }: BlockComponentProps) {
			const [isFocused, setIsFocused] = useState(false);

			return (
				<div
					onFocus={() => setIsFocused(true)}
					onBlur={(e) => {
						if (!e.currentTarget.contains(e.relatedTarget)) {
							setIsFocused(false);
						}
					}}
				>
					{isFocused ? (
						<>
							{children}
							<input
								type="text"
								placeholder="Label (optional)"
								value={String(metadata.label ?? "")}
								onChange={(e) => onMetadataChange({ label: e.target.value })}
								className="text-xs text-gray-500 px-2 py-1"
							/>
						</>
					) : (
						<a
							href={content || undefined}
							target="_blank"
							rel="noreferrer"
							tabIndex={0}
							className="text-blue-600 underline h-10 flex items-center"
						>
							{String(metadata.label || content || "Empty link")}
						</a>
					)}
				</div>
				)
		}
	},
	underline: {
		icon: <HiUnderline />,
		css: "underline",
		render: (children) => <>{children}</>,
	},
} satisfies Record<string, BlockDefinition>;
