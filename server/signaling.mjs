import http from "node:http";
import { WebSocketServer } from "ws";

const WS_CONNECTING = 0;
const WS_OPEN = 1;
const PING_TIMEOUT_MS = 30_000;

const port = Number(process.env.PORT ?? 4444);
const host = process.env.HOST ?? "0.0.0.0";

const server = http.createServer((request, response) => {
	if (request.url === "/health") {
		response.writeHead(200, { "Content-Type": "application/json" });
		response.end(JSON.stringify({ ok: true, topics: topics.size }));
		return;
	}

	response.writeHead(200, { "Content-Type": "text/plain" });
	response.end("wraw y-webrtc signaling server");
});

const wss = new WebSocketServer({ noServer: true });

/** @type {Map<string, Set<import("ws").WebSocket>>} */
const topics = new Map();

/**
 * @param {import("ws").WebSocket} conn
 * @param {unknown} message
 */
function send(conn, message) {
	if (conn.readyState !== WS_CONNECTING && conn.readyState !== WS_OPEN) {
		conn.close();
		return;
	}

	try {
		conn.send(JSON.stringify(message));
	} catch {
		conn.close();
	}
}

wss.on("connection", (conn) => {
	/** @type {Set<string>} */
	const subscribedTopics = new Set();
	let closed = false;
	let pongReceived = true;

	const pingInterval = setInterval(() => {
		if (!pongReceived) {
			conn.close();
			clearInterval(pingInterval);
			return;
		}

		pongReceived = false;
		try {
			conn.ping();
		} catch {
			conn.close();
		}
	}, PING_TIMEOUT_MS);

	conn.on("pong", () => {
		pongReceived = true;
	});

	conn.on("close", () => {
		closed = true;
		clearInterval(pingInterval);

		for (const topicName of subscribedTopics) {
			const subs = topics.get(topicName);
			if (!subs) continue;
			subs.delete(conn);
			if (subs.size === 0) {
				topics.delete(topicName);
			}
		}

		subscribedTopics.clear();
	});

	conn.on("message", (rawMessage) => {
		if (closed) return;

		let message;
		try {
			const text =
				typeof rawMessage === "string"
					? rawMessage
					: rawMessage.toString("utf8");
			message = JSON.parse(text);
		} catch {
			return;
		}

		if (!message || typeof message.type !== "string") {
			return;
		}

		switch (message.type) {
			case "subscribe": {
				if (!Array.isArray(message.topics)) break;
				for (const topicName of message.topics) {
					if (typeof topicName !== "string") continue;
					let subs = topics.get(topicName);
					if (!subs) {
						subs = new Set();
						topics.set(topicName, subs);
					}
					subs.add(conn);
					subscribedTopics.add(topicName);
				}
				break;
			}
			case "unsubscribe": {
				if (!Array.isArray(message.topics)) break;
				for (const topicName of message.topics) {
					const subs = topics.get(topicName);
					if (subs) {
						subs.delete(conn);
						if (subs.size === 0) {
							topics.delete(topicName);
						}
					}
					subscribedTopics.delete(topicName);
				}
				break;
			}
			case "publish": {
				if (typeof message.topic !== "string") break;
				const receivers = topics.get(message.topic);
				if (!receivers) break;
				message.clients = receivers.size;
				for (const receiver of receivers) {
					send(receiver, message);
				}
				break;
			}
			case "ping": {
				send(conn, { type: "pong" });
				break;
			}
			default:
				break;
		}
	});
});

server.on("upgrade", (request, socket, head) => {
	wss.handleUpgrade(request, socket, head, (ws) => {
		wss.emit("connection", ws, request);
	});
});

server.listen(port, host, () => {
	console.log(`wraw signaling server listening on ws://${host}:${port}`);
});
