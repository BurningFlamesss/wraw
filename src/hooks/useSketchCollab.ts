import {
	type Dispatch,
	type SetStateAction,
	useCallback,
	useEffect,
	useRef,
	useState,
} from "react";
import type * as Y from "yjs";
import type { Point } from "#/lib/canvas.ts";
import {
	type CollabIdentity,
	type CollabPenPreview,
	getGuestIdentity,
	getMaxZIndex,
	getSignalingUrls,
	type PeerState,
} from "#/lib/collab.ts";
import type { SketchNode } from "#/lib/sketch.ts";

const LOCAL_ORIGIN = "wraw-local";
const CURSOR_THROTTLE_MS = 35;

export type CollabStatus = "idle" | "connecting" | "connected";

type AwarenessState = {
	user?: CollabIdentity;
	cursor?: Point | null;
	mode?: string;
	penPreview?: CollabPenPreview | null;
};

type AwarenessChangeEvent = {
	added: number[];
	updated: number[];
	removed: number[];
};

function arePeersEqual(a: PeerState[], b: PeerState[]): boolean {
	if (a.length !== b.length) return false;

	for (let i = 0; i < a.length; i++) {
		const left = a[i];
		const right = b[i];
		if (
			left.clientId !== right.clientId ||
			left.name !== right.name ||
			left.color !== right.color ||
			left.mode !== right.mode ||
			left.cursor?.x !== right.cursor?.x ||
			left.cursor?.y !== right.cursor?.y ||
			left.penPreview?.start.x !== right.penPreview?.start.x ||
			left.penPreview?.start.y !== right.penPreview?.start.y ||
			left.penPreview?.end.x !== right.penPreview?.end.x ||
			left.penPreview?.end.y !== right.penPreview?.end.y
		) {
			return false;
		}
	}

	return true;
}

export function useSketchCollab({
	enabled,
	roomId,
	nodes,
	setNodes,
	mode,
	penPreview,
	onRemoteMaxZIndex,
}: {
	enabled: boolean;
	roomId: string;
	nodes: Record<string, SketchNode>;
	setNodes: Dispatch<SetStateAction<Record<string, SketchNode>>>;
	mode: string;
	penPreview: CollabPenPreview | null;
	onRemoteMaxZIndex: (maxZ: number) => void;
}) {
	const [status, setStatus] = useState<CollabStatus>("idle");
	const [peers, setPeers] = useState<PeerState[]>([]);
	const [identity, setIdentity] = useState<CollabIdentity>(() =>
		getGuestIdentity(),
	);
	const [readyVersion, setReadyVersion] = useState(0);

	const nodesRef = useRef(nodes);
	const modeRef = useRef(mode);
	const penPreviewRef = useRef(penPreview);
	const onRemoteMaxZIndexRef = useRef(onRemoteMaxZIndex);

	useEffect(() => {
		nodesRef.current = nodes;
	}, [nodes]);

	useEffect(() => {
		modeRef.current = mode;
	}, [mode]);

	useEffect(() => {
		penPreviewRef.current = penPreview;
	}, [penPreview]);

	useEffect(() => {
		onRemoteMaxZIndexRef.current = onRemoteMaxZIndex;
	}, [onRemoteMaxZIndex]);

	const docRef = useRef<Y.Doc | null>(null);
	const nodesMapRef = useRef<Y.Map<SketchNode> | null>(null);
	const awarenessRef = useRef<{
		setLocalStateField: (field: string, value: unknown) => void;
		getStates: () => Map<number, AwarenessState>;
	} | null>(null);
	const lastSyncedRef = useRef<Map<string, SketchNode>>(new Map());
	const lastCursorSentAtRef = useRef(0);
	const pendingCursorRef = useRef<Point | null>(null);
	const cursorTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

	useEffect(() => {
		setIdentity(getGuestIdentity());
	}, []);

	useEffect(() => {
		if (!enabled || !roomId) {
			setStatus("idle");
			setPeers((current) => (current.length === 0 ? current : []));
			return;
		}

		let cancelled = false;
		let cleanup: (() => void) | null = null;

		setStatus("connecting");

		void (async () => {
			const [YModule, { WebrtcProvider }] = await Promise.all([
				import("yjs"),
				import("y-webrtc"),
			]);

			if (cancelled) {
				return;
			}

			const ydoc = new YModule.Doc();
			const ynodes = ydoc.getMap<SketchNode>("nodes");
			const signaling = getSignalingUrls();
			const provider = new WebrtcProvider(
				`wraw-sketch-${roomId}`,
				ydoc,
				signaling ? { signaling } : undefined,
			);

			docRef.current = ydoc;
			nodesMapRef.current = ynodes;
			awarenessRef.current = provider.awareness;

			const syncedMap = new Map<string, SketchNode>();
			lastSyncedRef.current = syncedMap;

			// Seed room with local nodes on initial connect; Yjs merges by UUID/clock.
			const initialNodes = nodesRef.current;
			const initialEntries = Object.entries(initialNodes);
			if (initialEntries.length > 0) {
				ydoc.transact(() => {
					for (const [id, node] of initialEntries) {
						if (!ynodes.has(id)) {
							ynodes.set(id, structuredClone(node));
						}
						syncedMap.set(id, node);
					}
				}, LOCAL_ORIGIN);
			}

			const guest = getGuestIdentity();
			provider.awareness.setLocalState({
				user: guest,
				cursor: null,
				mode: modeRef.current,
				penPreview: penPreviewRef.current,
			});

			const syncPeers = (event?: AwarenessChangeEvent) => {
				if (event) {
					const hasRemoteChange =
						event.added.some((id) => id !== ydoc.clientID) ||
						event.updated.some((id) => id !== ydoc.clientID) ||
						event.removed.some((id) => id !== ydoc.clientID);
					if (!hasRemoteChange) {
						return;
					}
				}

				const states = provider.awareness.getStates() as Map<
					number,
					AwarenessState
				>;
				const nextPeers: PeerState[] = [];

				for (const [clientId, state] of states.entries()) {
					if (clientId === ydoc.clientID || !state?.user) {
						continue;
					}

					nextPeers.push({
						clientId,
						name: state.user.name,
						color: state.user.color,
						cursor: state.cursor ?? null,
						mode: state.mode ?? "move",
						penPreview: state.penPreview ?? null,
					});
				}

				setPeers((current) =>
					arePeersEqual(current, nextPeers) ? current : nextPeers,
				);
			};

			const handleRemoteNodes = (event: Y.YMapEvent<SketchNode>) => {
				if (event.transaction.origin === LOCAL_ORIGIN) {
					return;
				}

				const updates: Record<string, SketchNode> = {};
				const deletes: string[] = [];

				for (const [key, change] of event.changes.keys.entries()) {
					if (change.action === "delete") {
						deletes.push(key);
						syncedMap.delete(key);
						continue;
					}

					const remoteNode = ynodes.get(key);
					if (remoteNode) {
						const cloned = structuredClone(remoteNode);
						updates[key] = cloned;
						syncedMap.set(key, cloned);
					}
				}

				if (Object.keys(updates).length === 0 && deletes.length === 0) {
					return;
				}

				const maxZ = getMaxZIndex(updates);
				if (maxZ > 0) {
					onRemoteMaxZIndexRef.current(maxZ);
				}

				setNodes((current) => {
					const next = { ...current };
					for (const id of deletes) {
						delete next[id];
					}
					for (const [id, node] of Object.entries(updates)) {
						next[id] = node;
					}
					return next;
				});
			};

			const handleStatus = (event: { connected: boolean }) => {
				setStatus(event.connected ? "connected" : "connecting");
			};

			ynodes.observe(handleRemoteNodes);
			provider.awareness.on("change", syncPeers);
			provider.on("status", handleStatus);
			syncPeers();
			setStatus(provider.connected ? "connected" : "connecting");
			setReadyVersion((value) => value + 1);

			cleanup = () => {
				ynodes.unobserve(handleRemoteNodes);
				provider.awareness.off("change", syncPeers);
				provider.off("status", handleStatus);
				provider.awareness.setLocalState(null);
				provider.destroy();
				ydoc.destroy();
				docRef.current = null;
				nodesMapRef.current = null;
				awarenessRef.current = null;
				lastSyncedRef.current = new Map();
			};
		})();

		return () => {
			cancelled = true;
			if (cursorTimerRef.current) {
				clearTimeout(cursorTimerRef.current);
				cursorTimerRef.current = null;
			}
			cleanup?.();
			setPeers((current) => (current.length === 0 ? current : []));
			setStatus("idle");
		};
	}, [enabled, roomId, setNodes]);

	// Push only added/changed/deleted nodes into Yjs.
	useEffect(() => {
		const ydoc = docRef.current;
		const ynodes = nodesMapRef.current;
		if (!enabled || !ydoc || !ynodes || readyVersion === 0) {
			return;
		}

		const syncedMap = lastSyncedRef.current;
		const addedOrChanged: [string, SketchNode][] = [];
		const removed: string[] = [];

		for (const [id, node] of Object.entries(nodes)) {
			if (syncedMap.get(id) !== node) {
				addedOrChanged.push([id, node]);
			}
		}

		for (const id of syncedMap.keys()) {
			if (!(id in nodes)) {
				removed.push(id);
			}
		}

		if (addedOrChanged.length === 0 && removed.length === 0) {
			return;
		}

		ydoc.transact(() => {
			for (const id of removed) {
				ynodes.delete(id);
				syncedMap.delete(id);
			}
			for (const [id, node] of addedOrChanged) {
				ynodes.set(id, structuredClone(node));
				syncedMap.set(id, node);
			}
		}, LOCAL_ORIGIN);
	}, [enabled, nodes, readyVersion]);

	// Sync active tool mode to awareness.
	useEffect(() => {
		if (!enabled || !awarenessRef.current || readyVersion === 0) {
			return;
		}

		awarenessRef.current.setLocalStateField("mode", mode);
	}, [enabled, mode, readyVersion]);

	// Sync active pen preview line to awareness.
	useEffect(() => {
		if (!enabled || !awarenessRef.current || readyVersion === 0) {
			return;
		}

		awarenessRef.current.setLocalStateField("penPreview", penPreview);
	}, [enabled, penPreview, readyVersion]);

	const updateCursor = useCallback((point: Point | null) => {
		const awareness = awarenessRef.current;
		if (!awareness) {
			return;
		}

		if (point === null) {
			if (cursorTimerRef.current) {
				clearTimeout(cursorTimerRef.current);
				cursorTimerRef.current = null;
			}
			pendingCursorRef.current = null;
			awareness.setLocalStateField("cursor", null);
			return;
		}

		const now = Date.now();
		const elapsed = now - lastCursorSentAtRef.current;

		if (elapsed >= CURSOR_THROTTLE_MS) {
			lastCursorSentAtRef.current = now;
			pendingCursorRef.current = null;
			awareness.setLocalStateField("cursor", point);
			return;
		}

		pendingCursorRef.current = point;
		if (!cursorTimerRef.current) {
			cursorTimerRef.current = setTimeout(() => {
				cursorTimerRef.current = null;
				const nextPoint = pendingCursorRef.current;
				pendingCursorRef.current = null;
				if (nextPoint && awarenessRef.current) {
					lastCursorSentAtRef.current = Date.now();
					awarenessRef.current.setLocalStateField("cursor", nextPoint);
				}
			}, CURSOR_THROTTLE_MS - elapsed);
		}
	}, []);

	return {
		status,
		peers,
		peerCount: enabled ? peers.length + 1 : 0,
		identity,
		updateCursor,
	};
}
