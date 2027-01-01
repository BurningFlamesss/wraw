export function parseCssDimension(value: unknown): string | undefined {
	if (typeof value === "number" && Number.isFinite(value) && value > 0) {
		return `${value}px`;
	}

	if (typeof value !== "string") {
		return undefined;
	}

	const trimmed = value.trim();
	if (!trimmed) {
		return undefined;
	}

	if (trimmed === "full") {
		return "100%";
	}

	if (/^\d+(\.\d+)?$/.test(trimmed)) {
		const num = Number(trimmed);
		return num > 0 ? `${num}px` : undefined;
	}

	if (/^\d+(\.\d+)?(px|%|rem|em|vw|vh)$/.test(trimmed)) {
		return trimmed;
	}

	return undefined;
}

export function resolvePixelDimension(
	value: unknown,
	containerSize: number,
): number | undefined {
	const cssValue = parseCssDimension(value);
	if (!cssValue) {
		return undefined;
	}

	const match = /^(\d+(?:\.\d+)?)(px|%|rem|em)$/.exec(cssValue);
	if (!match) {
		return undefined;
	}

	const amount = Number(match[1]);
	const unit = match[2];

	if (amount <= 0) {
		return undefined;
	}

	if (unit === "px") {
		return amount;
	}

	if (unit === "%") {
		return (amount / 100) * containerSize;
	}

	// Approximate rem/em as 16px for SVG layout.
	return amount * 16;
}
