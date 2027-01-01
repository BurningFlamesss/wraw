import type { Point } from "#/lib/canvas.ts";
import type { SketchNode } from "#/lib/sketch.ts";

export interface CollabIdentity {
	name: string;
	color: string;
}

export interface CollabPenPreview {
	start: Point;
	end: Point;
	css: {
		zIndex: number;
		strokeColor: string;
		strokeWidth: number;
		strokeDasharray: string;
		opacity: number;
	};
}

export interface PeerState {
	clientId: number;
	name: string;
	color: string;
	cursor: Point | null;
	mode: string;
	penPreview: CollabPenPreview | null;
}

const IDENTITY_KEY = "wraw-collab-identity";

const GUEST_COLORS = [
	"#2563eb",
	"#dc2626",
	"#16a34a",
	"#9333ea",
	"#ea580c",
	"#0891b2",
	"#db2777",
	"#ca8a04",
];

export function getGuestIdentity(): CollabIdentity {
	if (typeof window === "undefined") {
		return { name: "Guest", color: GUEST_COLORS[0] };
	}

	try {
		const raw = window.sessionStorage.getItem(IDENTITY_KEY);
		if (raw) {
			const parsed = JSON.parse(raw) as Partial<CollabIdentity>;
			if (
				typeof parsed.name === "string" &&
				typeof parsed.color === "string"
			) {
				return { name: parsed.name, color: parsed.color };
			}
		}
	} catch {
		// Fall through to generating a fresh guest identity.
	}

	const suffix = Math.floor(100 + Math.random() * 900);
	const color =
		GUEST_COLORS[Math.floor(Math.random() * GUEST_COLORS.length)] ??
		GUEST_COLORS[0];
	const identity: CollabIdentity = {
		name: `Guest ${suffix}`,
		color,
	};

	try {
		window.sessionStorage.setItem(IDENTITY_KEY, JSON.stringify(identity));
	} catch {
		// Ignore storage quota/privacy mode errors.
	}

	return identity;
}

export function getSignalingUrls(): string[] | undefined {
	const raw = import.meta.env.VITE_SIGNALING_URLS as string | undefined;
	if (!raw) {
		return undefined;
	}

	const urls = raw
		.split(",")
		.map((entry) => entry.trim())
		.filter(Boolean);

	return urls.length > 0 ? urls : undefined;
}

export function getMaxZIndex(nodes: Record<string, SketchNode>): number {
	let maxZ = 0;

	for (const node of Object.values(nodes)) {
		const css = node.propeties.css as { zIndex?: number } | undefined;
		if (typeof css?.zIndex === "number" && css.zIndex > maxZ) {
			maxZ = css.zIndex;
		}
	}

	return maxZ;
}
