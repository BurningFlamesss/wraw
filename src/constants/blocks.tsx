import type { ComponentType, ReactNode } from "react";
import { BsCursorText } from "react-icons/bs";
import { CgQuote } from "react-icons/cg";
import { CiImageOn } from "react-icons/ci";
import { HiUnderline } from "react-icons/hi2";
import { IoLinkOutline } from "react-icons/io5";
import { RiSketching } from "react-icons/ri";
import { RxCodesandboxLogo } from "react-icons/rx";
import type { BlockIconValue } from "#/components/BlockIcon.tsx";
import { SketchBlock } from "#/components/blocks/SketchBlock";
import {
	parseCssDimension,
	resolvePixelDimension,
} from "#/lib/dimensions.ts";
import type { BlockExportContext, BlockExportResult } from "#/lib/export.ts";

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
	exportSvg?: (
		ctx: BlockExportContext,
	) => BlockExportResult | null | Promise<BlockExportResult | null>;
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
		exportSvg: ({ content, x, y, maxWidth, sketches, helpers }) => {
			const sketch = sketches[content];
			if (!sketch || Object.keys(sketch.nodes).length === 0) {
				return null;
			}

			const viewport = helpers.getSketchViewport(sketch.nodes, 16);
			const scale = Math.min(
				maxWidth / viewport.width,
				600 / viewport.height,
			);
			const width = viewport.width * scale;
			const height = viewport.height * scale;
			const offsetX = x + (maxWidth - width) / 2;

			return {
				svg: `<svg x="${offsetX}" y="${y}" width="${width}" height="${height}" viewBox="${viewport.x} ${viewport.y} ${viewport.width} ${viewport.height}">${helpers.renderSketchNodes(sketch.nodes)}</svg>`,
				height,
				gap: 32,
			};
		},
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
		icon: <CgQuote />,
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
		exportSvg: ({ content, x, y, maxWidth, helpers }) => {
			if (!content.trim()) {
				return null;
			}

			const borderWidth = 4;
			const paddingLeft = 16;
			const text = helpers.renderTextBlock(
				content,
				x + borderWidth + paddingLeft,
				y,
				18,
				400,
				"#111827",
				maxWidth - borderWidth - paddingLeft,
				1.3,
				{ fontStyle: "italic" },
			);

			return {
				svg: `<rect x="${x}" y="${y}" width="${borderWidth}" height="${text.height}" fill="#111827" />${text.svg}`,
				height: text.height,
			};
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
		exportSvg: ({ content, metadata, x, y, maxWidth, helpers }) => {
			const label = typeof metadata.label === "string" ? metadata.label : "";
			const displayText = label || content;

			if (!displayText.trim()) {
				return null;
			}

			const text = helpers.renderTextBlock(
				displayText,
				x,
				y,
				18,
				400,
				"#2563eb",
				maxWidth,
				1.3,
				{ textDecoration: "underline" },
			);
			const href = content.trim();

			return {
				svg: helpers.isSafeLinkHref(href)
					? `<a href="${helpers.escapeXml(href)}" target="_blank">${text.svg}</a>`
					: text.svg,
				height: text.height,
			};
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
							placeholder="Width (optional, e.g. 400 or 50%)"
							value={String(metadata.width ?? "")}
							onChange={(e) => onMetadataChange({ width: e.target.value })}
							className="text-xs text-gray-500 px-2 py-1 focus:outline-0 focus:ring-0 border-b border-dashed border-gray-300 focus:border-black"
						/>
						<input
							type="text"
							placeholder="Height (optional, e.g. 300)"
							value={String(metadata.height ?? "")}
							onChange={(e) => onMetadataChange({ height: e.target.value })}
							className="text-xs text-gray-500 px-2 py-1 focus:outline-0 focus:ring-0 border-b border-dashed border-gray-300 focus:border-black"
						/>
					</>
				);
			}

			const width = parseCssDimension(metadata.width) ?? "100%";
			const height = parseCssDimension(metadata.height) ?? "auto";

			return (
				<img
					src={content || undefined}
					alt={String(content || "Empty URL")}
					style={{ width, height, maxWidth: "100%" }}
					className="block"
				/>
			);
		},
		exportSvg: async ({ content, metadata, x, y, maxWidth, helpers }) => {
			const src = content.trim();
			if (!src) {
				return null;
			}

			const requestedWidth = resolvePixelDimension(metadata.width, maxWidth);
			const requestedHeight = resolvePixelDimension(metadata.height, maxWidth);
			const dataUrl = await helpers.imageSourceToDataUrl(src);

			if (dataUrl) {
				const natural = await helpers.getImageSize(dataUrl);
				const aspect =
					natural && natural.height > 0 ? natural.width / natural.height : 16 / 9;

				let width = requestedWidth ?? (requestedHeight ? requestedHeight * aspect : maxWidth);
				let height = requestedHeight ?? width / aspect;

				if (width > maxWidth) {
					const scale = maxWidth / width;
					width *= scale;
					height *= scale;
				}

				return {
					svg: `<image href="${dataUrl}" x="${x}" y="${y}" width="${width}" height="${height}" preserveAspectRatio="xMinYMin meet" />`,
					height,
					gap: 24,
				};
			}

			// Fallback when a remote image cannot be fetched due to CORS.
			const width = Math.min(requestedWidth ?? maxWidth, maxWidth);
			const height = requestedHeight ?? 120;
			const label = helpers.renderTextBlock(
				`Image: ${src}`,
				x + 16,
				y + Math.max(12, height / 2 - 10),
				14,
				400,
				"#4b5563",
				Math.max(40, width - 32),
			);
			const linkSvg = helpers.isSafeLinkHref(src)
				? `<a href="${helpers.escapeXml(src)}" target="_blank">${label.svg}</a>`
				: label.svg;

			return {
				svg: `<rect x="${x}" y="${y}" width="${width}" height="${height}" rx="8" fill="#f9fafb" stroke="#d1d5db" stroke-width="1" />${linkSvg}`,
				height,
				gap: 24,
			};
		},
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
							placeholder="Width (optional, e.g. 600 or 100%)"
							value={String(metadata.width ?? "")}
							onChange={(e) => onMetadataChange({ width: e.target.value })}
							className="text-xs text-gray-500 px-2 py-1 focus:outline-0 focus:ring-0 border-b border-dashed border-gray-300 focus:border-black"
						/>
						<input
							type="text"
							placeholder="Height (optional, e.g. 400)"
							value={String(metadata.height ?? "")}
							onChange={(e) => onMetadataChange({ height: e.target.value })}
							className="text-xs text-gray-500 px-2 py-1 focus:outline-0 focus:ring-0 border-b border-dashed border-gray-300 focus:border-black"
						/>
					</>
				);
			}

			const width = parseCssDimension(metadata.width) ?? "100%";
			const height = parseCssDimension(metadata.height) ?? "400px";

			return (
				<iframe
					src={content || undefined}
					title={String(content || "Empty URL")}
					style={{ width, height, maxWidth: "100%" }}
					className="block border"
				/>
			);
		},
		exportSvg: ({ content, metadata, x, y, maxWidth, helpers }) => {
			const src = content.trim();
			if (!src) {
				return null;
			}

			const requestedWidth = resolvePixelDimension(metadata.width, maxWidth);
			const requestedHeight = resolvePixelDimension(metadata.height, maxWidth);
			const width = Math.min(requestedWidth ?? maxWidth, maxWidth);
			const height = Math.max(96, requestedHeight ?? 400);

			const title = helpers.renderTextBlock(
				"Embedded frame",
				x + 20,
				y + height / 2 - 22,
				14,
				600,
				"#374151",
				Math.max(40, width - 40),
			);
			const url = helpers.renderTextBlock(
				src,
				x + 20,
				y + height / 2 + 2,
				13,
				400,
				"#2563eb",
				Math.max(40, width - 40),
				1.3,
				{ textDecoration: "underline" },
			);
			const urlSvg = helpers.isSafeLinkHref(src)
				? `<a href="${helpers.escapeXml(src)}" target="_blank">${url.svg}</a>`
				: url.svg;

			return {
				svg: `<rect x="${x}" y="${y}" width="${width}" height="${height}" rx="8" fill="#f9fafb" stroke="#d1d5db" stroke-width="1.5" />${title.svg}${urlSvg}`,
				height,
				gap: 24,
			};
		},
	},
} satisfies Record<string, BlockDefinition>;
