import type { Sketch } from "#/constants/sketch.tsx";
import {
	getNodesBounds,
	type SketchNode,
} from "#/lib/sketch.ts";

export type ExportFormat = "svg" | "png";

export interface ProjectExportData {
	title: string;
	description: string;
	thumbnail: string;
	blocks: {
		type: string;
		content: string;
		metadata?: Record<string, string | object | number | boolean>;
	}[];
}

type CssProperties = {
	zIndex?: number;
	strokeColor?: string;
	backgroundColor?: string;
	strokeWidth?: number;
	strokeDasharray?: string;
	opacity?: number;
};

const escapeXml = (value: string) =>
	value
		.replaceAll("&", "&amp;")
		.replaceAll("<", "&lt;")
		.replaceAll(">", "&gt;")
		.replaceAll('"', "&quot;")
		.replaceAll("'", "&apos;");

const getCss = (node: SketchNode) =>
	(node.propeties.css ?? {}) as CssProperties;

const getCssAttributes = (css: CssProperties) => {
	const strokeColor = escapeXml(css.strokeColor ?? "#000000");
	const backgroundColor = escapeXml(css.backgroundColor ?? "transparent");
	const strokeWidth = css.strokeWidth ?? 2;
	const opacity = (css.opacity ?? 100) / 100;
	const dash =
		css.strokeDasharray && css.strokeDasharray !== "none"
			? ` stroke-dasharray="${escapeXml(css.strokeDasharray)}"`
			: "";

	return { strokeColor, backgroundColor, strokeWidth, opacity, dash };
};

function renderNode(node: SketchNode) {
	const css = getCss(node);
	const { strokeColor, backgroundColor, strokeWidth, opacity, dash } =
		getCssAttributes(css);

	if (node.type === "line") {
		const line = node.propeties.line as
			| { startX: number; startY: number; endX: number; endY: number }
			| undefined;

		if (!line) return "";

		return `<line x1="${line.startX}" y1="${line.startY}" x2="${line.endX}" y2="${line.endY}" stroke="${strokeColor}" stroke-width="${strokeWidth}" opacity="${opacity}"${dash} />`;
	}

	if (node.type === "rectangle") {
		const rectangle = node.propeties.rectangle as
			| { startX: number; startY: number; endX: number; endY: number }
			| undefined;

		if (!rectangle) return "";

		const x = Math.min(rectangle.startX, rectangle.endX);
		const y = Math.min(rectangle.startY, rectangle.endY);
		const width = Math.abs(rectangle.endX - rectangle.startX);
		const height = Math.abs(rectangle.endY - rectangle.startY);

		return `<rect x="${x}" y="${y}" width="${width}" height="${height}" fill="${backgroundColor}" stroke="${strokeColor}" stroke-width="${strokeWidth}" opacity="${opacity}"${dash} />`;
	}

	if (node.type === "circle") {
		const circle = node.propeties.circle as
			| { startX: number; startY: number; endX: number; endY: number }
			| undefined;

		if (!circle) return "";

		const cx = (circle.startX + circle.endX) / 2;
		const cy = (circle.startY + circle.endY) / 2;
		const rx = Math.abs(circle.endX - circle.startX) / 2;
		const ry = Math.abs(circle.endY - circle.startY) / 2;

		return `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${backgroundColor}" stroke="${strokeColor}" stroke-width="${strokeWidth}" opacity="${opacity}"${dash} />`;
	}

	if (node.type === "diamond") {
		const diamond = node.propeties.diamond as
			| { startX: number; startY: number; endX: number; endY: number }
			| undefined;

		if (!diamond) return "";

		const x = Math.min(diamond.startX, diamond.endX);
		const y = Math.min(diamond.startY, diamond.endY);
		const width = Math.abs(diamond.endX - diamond.startX);
		const height = Math.abs(diamond.endY - diamond.startY);
		const centerX = x + width / 2;
		const centerY = y + height / 2;
		const points = [
			`${centerX},${y}`,
			`${x + width},${centerY}`,
			`${centerX},${y + height}`,
			`${x},${centerY}`,
		].join(" ");

		return `<polygon points="${points}" fill="${backgroundColor}" stroke="${strokeColor}" stroke-width="${strokeWidth}" opacity="${opacity}"${dash} />`;
	}

	if (node.type === "pencil" || node.type === "pen") {
		const stroke = node.propeties[node.type] as
			| { points: { x: number; y: number }[] }
			| undefined;

		if (!stroke?.points?.length) return "";

		const path = stroke.points
			.map(
				(point, index) =>
					`${index === 0 ? "M" : "L"} ${point.x} ${point.y}`,
			)
			.join(" ");

		return `<path d="${path}" fill="transparent" stroke="${strokeColor}" stroke-width="${strokeWidth}" opacity="${opacity}"${dash} />`;
	}

	if (node.type === "text") {
		const text = node.propeties.text as
			| { content?: string; textSize?: number }
			| undefined;
		const content = text?.content ?? "";
		const fontSize = text?.textSize ?? 18;
		const lineHeight = fontSize * 1.2;
		const x = node.worldX + 4;
		const y = node.worldY + 4 + fontSize;
		const lines = content.split("\n");
		const tspans = lines
			.map(
				(line, index) =>
					`<tspan x="${x}" dy="${index === 0 ? 0 : lineHeight}">${escapeXml(line || " ")}</tspan>`,
			)
			.join("");

		return `<text x="${x}" y="${y}" font-family="sans-serif" font-size="${fontSize}" fill="${strokeColor}" opacity="${opacity}">${tspans}</text>`;
	}

	const cssSize = css as CssProperties & { width?: number; height?: number };

	return `<rect x="${node.worldX}" y="${node.worldY}" width="${cssSize.width ?? 0}" height="${cssSize.height ?? 0}" fill="${backgroundColor}" />`;
}

function renderSketchNodes(nodes: Record<string, SketchNode>) {
	return Object.entries(nodes)
		.map(([id, node]) => ({
			id,
			node,
			zIndex: getCss(node).zIndex ?? 0,
		}))
		.sort((a, b) => a.zIndex - b.zIndex)
		.map(({ node }) => renderNode(node))
		.join("\n");
}

function getSketchViewport(
	nodes: Record<string, SketchNode>,
	padding: number,
) {
	const bounds = getNodesBounds(nodes);

	if (!bounds) {
		return { x: 0, y: 0, width: 400, height: 300 };
	}

	const x = Math.floor(bounds.minX - padding);
	const y = Math.floor(bounds.minY - padding);

	return {
		x,
		y,
		width: Math.max(1, Math.ceil(bounds.maxX - bounds.minX + padding * 2)),
		height: Math.max(1, Math.ceil(bounds.maxY - bounds.minY + padding * 2)),
	};
}

export function buildSketchSvg(
	nodes: Record<string, SketchNode>,
	options: { padding?: number; background?: string } = {},
) {
	const padding = options.padding ?? 24;
	const background = options.background ?? "#ffffff";
	const viewport = getSketchViewport(nodes, padding);
	const backgroundRect =
		background === "transparent"
			? ""
			: `<rect x="${viewport.x}" y="${viewport.y}" width="${viewport.width}" height="${viewport.height}" fill="${background}" />`;

	const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${viewport.width}" height="${viewport.height}" viewBox="${viewport.x} ${viewport.y} ${viewport.width} ${viewport.height}">${backgroundRect}${renderSketchNodes(nodes)}</svg>`;

	return { svg, width: viewport.width, height: viewport.height };
}

function wrapText(
	text: string,
	maxWidth: number,
	fontSize: number,
	fontWeight: number,
) {
	const charWidth = fontSize * (fontWeight >= 700 ? 0.58 : 0.52);
	const maxChars = Math.max(1, Math.floor(maxWidth / charWidth));
	const lines: string[] = [];

	for (const paragraph of text.split("\n")) {
		if (!paragraph) {
			lines.push("");
			continue;
		}

		let line = "";

		for (const word of paragraph.split(/\s+/)) {
			if (!word) continue;

			const candidate = line ? `${line} ${word}` : word;

			if (candidate.length <= maxChars) {
				line = candidate;
				continue;
			}

			if (line) {
				lines.push(line);
				line = "";
			}

			if (word.length <= maxChars) {
				line = word;
			} else {
				for (let i = 0; i < word.length; i += maxChars) {
					const chunk = word.slice(i, i + maxChars);

					if (i + maxChars < word.length) {
						lines.push(chunk);
					} else {
						line = chunk;
					}
				}
			}
		}

		lines.push(line);
	}

	return lines;
}

function renderTextBlock(
	text: string,
	x: number,
	y: number,
	fontSize: number,
	fontWeight: number,
	fill: string,
	maxWidth: number,
	lineHeightFactor = 1.3,
	options: {
		fontFamily?: string;
		fontStyle?: "normal" | "italic";
		textDecoration?: "none" | "underline";
	} = {},
) {
	const lines = wrapText(text, maxWidth, fontSize, fontWeight);
	const lineHeight = fontSize * lineHeightFactor;
	const fontFamily = options.fontFamily ?? "sans-serif";
	const fontStyleAttr =
		options.fontStyle && options.fontStyle !== "normal"
			? ` font-style="${options.fontStyle}"`
			: "";
	const textDecorationAttr =
		options.textDecoration && options.textDecoration !== "none"
			? ` text-decoration="${options.textDecoration}"`
			: "";
	const tspans = lines
		.map(
			(line, index) =>
				`<tspan x="${x}" dy="${index === 0 ? 0 : lineHeight}">${escapeXml(line || " ")}</tspan>`,
		)
		.join("");
	const svg = `<text x="${x}" y="${y + fontSize}" font-family="${fontFamily}" font-size="${fontSize}" font-weight="${fontWeight}"${fontStyleAttr}${textDecorationAttr} fill="${fill}">${tspans}</text>`;

	return { svg, height: lines.length * lineHeight };
}

function isSafeLinkHref(value: string) {
	return /^(https?:\/\/|mailto:|\/|#)/i.test(value.trim());
}

async function imageSourceToDataUrl(src: string) {
	try {
		const response = await fetch(src);

		if (!response.ok) {
			return null;
		}

		const blob = await response.blob();

		return await new Promise<string>((resolve, reject) => {
			const reader = new FileReader();
			reader.onload = () => resolve(String(reader.result));
			reader.onerror = () => reject(new Error("Could not read image"));
			reader.readAsDataURL(blob);
		});
	} catch {
		return null;
	}
}

export async function buildProjectSvg(
	project: ProjectExportData,
	sketches: Record<string, Sketch>,
) {
	const pageWidth = 1000;
	const margin = 56;
	const contentWidth = pageWidth - margin * 2;
	const parts: string[] = [];
	let cursorY = margin;

	const thumbnailSketch = sketches[project.thumbnail];

	if (
		project.thumbnail &&
		thumbnailSketch &&
		Object.keys(thumbnailSketch.nodes).length > 0
	) {
		const viewport = getSketchViewport(thumbnailSketch.nodes, 12);
		const scale = Math.min(200 / viewport.width, 200 / viewport.height);
		const width = viewport.width * scale;
		const height = viewport.height * scale;

		parts.push(
			`<svg x="${margin}" y="${cursorY}" width="${width}" height="${height}" viewBox="${viewport.x} ${viewport.y} ${viewport.width} ${viewport.height}">${renderSketchNodes(thumbnailSketch.nodes)}</svg>`,
		);
		cursorY += height + 24;
	} else if (project.thumbnail) {
		const dataUrl = await imageSourceToDataUrl(project.thumbnail);

		if (dataUrl) {
			parts.push(
				`<image href="${dataUrl}" x="${margin}" y="${cursorY}" width="200" height="188" preserveAspectRatio="xMinYMin meet" />`,
			);
			cursorY += 188 + 24;
		}
	}

	if (project.title) {
		const title = renderTextBlock(
			project.title,
			margin,
			cursorY,
			40,
			800,
			"#111827",
			contentWidth,
			1.25,
		);
		parts.push(title.svg);
		cursorY += title.height + 8;
	}

	if (project.description) {
		const description = renderTextBlock(
			project.description,
			margin,
			cursorY,
			20,
			400,
			"#4b5563",
			contentWidth,
			1.35,
		);
		parts.push(description.svg);
		cursorY += description.height + 24;
	}

	for (const block of project.blocks) {
		if (block.type === "sketch") {
			const sketch = sketches[block.content];

			if (!sketch || Object.keys(sketch.nodes).length === 0) continue;

			const viewport = getSketchViewport(sketch.nodes, 16);
			const scale = Math.min(
				contentWidth / viewport.width,
				600 / viewport.height,
			);
			const width = viewport.width * scale;
			const height = viewport.height * scale;
			const x = margin + (contentWidth - width) / 2;

			parts.push(
				`<svg x="${x}" y="${cursorY}" width="${width}" height="${height}" viewBox="${viewport.x} ${viewport.y} ${viewport.width} ${viewport.height}">${renderSketchNodes(sketch.nodes)}</svg>`,
			);
			cursorY += height + 32;
			continue;
		}

		if (block.type === "blockquote") {
			if (!block.content.trim()) {
				continue;
			}

			const borderWidth = 4;
			const paddingLeft = 16;
			const text = renderTextBlock(
				block.content,
				margin + borderWidth + paddingLeft,
				cursorY,
				18,
				400,
				"#111827",
				contentWidth - borderWidth - paddingLeft,
				1.3,
				{ fontStyle: "italic" },
			);
			parts.push(
				`<rect x="${margin}" y="${cursorY}" width="${borderWidth}" height="${text.height}" fill="#111827" />${text.svg}`,
			);
			cursorY += text.height + 16;
			continue;
		}

		if (block.type === "link") {
			const label =
				typeof block.metadata?.label === "string" ? block.metadata.label : "";
			const displayText = label || block.content;

			if (!displayText.trim()) {
				continue;
			}

			const text = renderTextBlock(
				displayText,
				margin,
				cursorY,
				18,
				400,
				"#2563eb",
				contentWidth,
				1.3,
				{ textDecoration: "underline" },
			);
			const href = block.content.trim();
			parts.push(
				isSafeLinkHref(href)
					? `<a href="${escapeXml(href)}" target="_blank">${text.svg}</a>`
					: text.svg,
			);
			cursorY += text.height + 16;
			continue;
		}

		if (!block.content.trim()) {
			continue;
		}

		const style =
			block.type === "h1"
				? { size: 36, weight: 800 }
				: block.type === "h2"
					? { size: 30, weight: 700 }
					: block.type === "h3"
						? { size: 24, weight: 600 }
						: { size: 18, weight: 400 };
		const text = renderTextBlock(
			block.content,
			margin,
			cursorY,
			style.size,
			style.weight,
			"#111827",
			contentWidth,
			1.3,
			{
				fontFamily: block.type === "code" ? "monospace" : "sans-serif",
				textDecoration: block.type === "underline" ? "underline" : "none",
			},
		);
		parts.push(text.svg);
		cursorY += text.height + 16;
	}

	const height = Math.ceil(cursorY + margin);
	const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${pageWidth}" height="${height}" viewBox="0 0 ${pageWidth} ${height}"><rect width="${pageWidth}" height="${height}" fill="#ffffff" />${parts.join("\n")}</svg>`;

	return { svg, width: pageWidth, height };
}

function downloadBlob(filename: string, blob: Blob) {
	const url = URL.createObjectURL(blob);
	const link = document.createElement("a");
	link.href = url;
	link.download = filename;
	document.body.appendChild(link);
	link.click();
	link.remove();
	setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function svgToPngBlob(svg: string, width: number, height: number) {
	return new Promise<Blob>((resolve, reject) => {
		const blob = new Blob([svg], { type: "image/svg+xml;charset=utf-8" });
		const url = URL.createObjectURL(blob);
		const image = new Image();

		image.onload = () => {
			const scale = Math.max(
				0.1,
				Math.min(2, 4096 / Math.max(width, height)),
			);
			const canvas = document.createElement("canvas");
			canvas.width = Math.max(1, Math.round(width * scale));
			canvas.height = Math.max(1, Math.round(height * scale));
			const context = canvas.getContext("2d");

			if (!context) {
				URL.revokeObjectURL(url);
				reject(new Error("Could not create canvas context"));
				return;
			}

			context.fillStyle = "#ffffff";
			context.fillRect(0, 0, canvas.width, canvas.height);
			context.drawImage(image, 0, 0, canvas.width, canvas.height);
			URL.revokeObjectURL(url);
			canvas.toBlob((pngBlob) => {
				if (pngBlob) {
					resolve(pngBlob);
				} else {
					reject(new Error("Could not create PNG"));
				}
			}, "image/png");
		};

		image.onerror = () => {
			URL.revokeObjectURL(url);
			reject(new Error("Could not load SVG for PNG export"));
		};

		image.src = url;
	});
}

export async function exportSketchAs(
	nodes: Record<string, SketchNode>,
	format: ExportFormat,
	baseName: string,
) {
	const { svg, width, height } = buildSketchSvg(nodes);

	if (format === "svg") {
		downloadBlob(
			`${baseName}.svg`,
			new Blob([svg], { type: "image/svg+xml;charset=utf-8" }),
		);
		return;
	}

	const pngBlob = await svgToPngBlob(svg, width, height);
	downloadBlob(`${baseName}.png`, pngBlob);
}

export async function exportProjectAs(
	project: ProjectExportData,
	sketches: Record<string, Sketch>,
	format: ExportFormat,
	baseName: string,
) {
	const { svg, width, height } = await buildProjectSvg(project, sketches);

	if (format === "svg") {
		downloadBlob(
			`${baseName}.svg`,
			new Blob([svg], { type: "image/svg+xml;charset=utf-8" }),
		);
		return;
	}

	const pngBlob = await svgToPngBlob(svg, width, height);
	downloadBlob(`${baseName}.png`, pngBlob);
}

export function sanitizeFileName(value: string) {
	return (
		value
			.trim()
			.toLowerCase()
			.replace(/[^a-z0-9]+/g, "-")
			.replace(/^-+|-+$/g, "") || "project"
	);
}
