import type { ComponentType, ReactNode } from "react";
import { BsCursorText } from "react-icons/bs";
import { CgQuote } from "react-icons/cg";
import { HiUnderline } from "react-icons/hi2";
import { RiSketching } from "react-icons/ri";
import { CiImageOn } from "react-icons/ci";
import { RxCodesandboxLogo } from "react-icons/rx";
import type { BlockIconValue } from "#/components/BlockIcon.tsx";
import { SketchBlock } from "#/components/blocks/SketchBlock";
import { IoLinkOutline } from "react-icons/io5";

export type BlockMetadata = Record<string, string | object | number | boolean>;

export interface BlockComponentProps {
	children: ReactNode;
	content: string;
	metadata: BlockMetadata;
	isFocused: boolean;
	onContentChange: (content: string) => void;
	onMetadataChange: (patch: Partial<BlockMetadata>) => void;
}

export interface BlockDefinition {
	icon: BlockIconValue;
	css: string;
	render?: (
		children: ReactNode,
		metadata?: BlockMetadata,
		isFocused?: boolean,
	) => ReactNode;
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
		css: "text-5xl font-black",
		render: (children) => <>{children}</>,
	},
	h2: {
		icon: <h1>H2</h1>,
		css: "text-4xl font-bold",
		render: (children) => <>{children}</>,
	},
	h3: {
		icon: <h1>H3</h1>,
		css: "text-3xl font-semibold",
		render: (children) => <>{children}</>,
	},
	code: {
		icon: <code>&lt;&gt;</code>,
		css: "font-mono",
		render: (children) => <>{children}</>,
	},
	blockquote: {
		icon: < CgQuote />,
		css: "",
		component: function Blockquote({
			children,
			content,
			isFocused,
		}: BlockComponentProps) {
			if (isFocused) {
				return <>{children}</>;
			}

			return (
				<blockquote className="italic border-l-4 pl-4 h-10 flex items-center">
					{String(content || "Empty quote")}
				</blockquote>
			);
		},
	},
	anchor: {
		icon: <IoLinkOutline />,
		css: "",
		component: function Anchor({
			children,
			content,
			metadata,
			isFocused,
			onMetadataChange,
		}: BlockComponentProps) {
			if (isFocused) {
				return (
					<>
						{children}
						<input
							type="text"
							placeholder="Label (optional)"
							value={String(metadata.label ?? "")}
							onChange={(e) => onMetadataChange({ label: e.target.value })}
							className="text-xs text-gray-500 px-2 py-1 focus:outline-0 focus:ring-0 border-b border-dashed border-gray-300 focus:border-black"
						/>
					</>
				);
			}

			return (
				<a
					href={content || undefined}
					target="_blank"
					rel="noreferrer"
					className="text-blue-600 underline h-10 flex items-center w-fit"
				>
					{String(metadata.label || content || "Empty link")}
				</a>
			);
		},
	},
	underline: {
		icon: <HiUnderline />,
		css: "underline",
		render: (children) => <>{children}</>,
	},
	image: {
		icon: <CiImageOn />,
		css: "",
		component: function Image({
			children,
			content,
			metadata,
			isFocused,
			onMetadataChange,
		}: BlockComponentProps) {
			if (isFocused) {
				return (
					<>
						{children}
						<input
							type="text"
							placeholder="Width (optional)"
							value={String(metadata.width ?? "")}
							onChange={(e) => onMetadataChange({ width: e.target.value })}
							className="text-xs text-gray-500 px-2 py-1 focus:outline-0 focus:ring-0 border-b border-dashed border-gray-300 focus:border-black"
						/>
						<input
							type="text"
							placeholder="Height (optional)"
							value={String(metadata.height ?? "")}
							onChange={(e) => onMetadataChange({ height: e.target.value })}
							className="text-xs text-gray-500 px-2 py-1 focus:outline-0 focus:ring-0 border-b border-dashed border-gray-300 focus:border-black"
						/>
					</>
				);
			}

			return (
				<img
					src={content || undefined}
					alt={String(content || "Empty URL")}
					width={Number(metadata.width ?? 0) || "full"}
					height={Number(metadata.height ?? 0) || "full"}
					className="flex items-center"
				/>
			);
		}
	},
	iframe: {
		icon: <RxCodesandboxLogo />,
		css: "",
		component: function Iframe({
			children,
			content,
			metadata,
			isFocused,
			onMetadataChange,
		}: BlockComponentProps) {
			if (isFocused) {
				return (
					<>
						{children}
						<input
							type="text"
							placeholder="Width (optional)"
							value={String(metadata.width ?? "")}
							onChange={(e) => onMetadataChange({ width: e.target.value })}
							className="text-xs text-gray-500 px-2 py-1 focus:outline-0 focus:ring-0 border-b border-dashed border-gray-300 focus:border-black"
						/>
						<input
							type="text"
							placeholder="Height (optional)"
							value={String(metadata.height ?? "")}
							onChange={(e) => onMetadataChange({ height: e.target.value })}
							className="text-xs text-gray-500 px-2 py-1 focus:outline-0 focus:ring-0 border-b border-dashed border-gray-300 focus:border-black"
						/>
					</>
				);
			}

			return (
				<iframe
					src={content || undefined}

					title={String(content || "Empty URL")}
					width={Number(metadata.width ?? 0) || "full"}
					height={Number(metadata.height ?? 0) || "full"}
					className="flex items-center"
				/>
			);
		}
	}
} satisfies Record<string, BlockDefinition>;
