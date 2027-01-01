import LineRenderer from "#/components/renders/LineRenderer";
import { adjustScreen } from "#/lib/canvas.ts";
import type { PeerState } from "#/lib/collab.ts";

type Camera = { zoom: number; offsetX: number; offsetY: number };

const noop = () => {};

function PeerCursors({
	peers,
	camera,
}: {
	peers: PeerState[];
	camera: Camera;
}) {
	if (!peers.length) {
		return null;
	}

	return (
		<>
			{peers.map((peer) =>
				peer.penPreview ? (
					<LineRenderer
						key={`peer-pen-${peer.clientId}`}
						node={{
							propeties: {
								css: {
									...peer.penPreview.css,
									strokeColor: peer.penPreview.css.strokeColor || peer.color,
								},
								line: {
									startX: peer.penPreview.start.x,
									startY: peer.penPreview.start.y,
									endX: peer.penPreview.end.x,
									endY: peer.penPreview.end.y,
								},
							},
						}}
						camera={camera}
						isSelected={false}
						selectable={false}
						onSelect={noop}
					/>
				) : null,
			)}

			<div
				className="pointer-events-none absolute inset-0 overflow-hidden"
				style={{ zIndex: 99999999999 }}
			>
				{peers.map((peer) => {
					if (!peer.cursor) {
						return null;
					}

					const x = adjustScreen(camera.zoom, peer.cursor.x, camera.offsetX);
					const y = adjustScreen(camera.zoom, peer.cursor.y, camera.offsetY);

					return (
						<div
							key={`peer-cursor-${peer.clientId}`}
							className="absolute left-0 top-0 select-none"
							style={{
								transform: `translate3d(${x}px, ${y}px, 0)`,
							}}
						>
							<svg
								width="18"
								height="18"
								viewBox="0 0 18 18"
								fill="none"
								aria-hidden="true"
								style={{
									filter: "drop-shadow(0 1px 2px rgba(0,0,0,0.25))",
								}}
							>
								<path
									d="M2 2L15 7.2L8.8 9.2L6.8 15.4L2 2Z"
									fill={peer.color}
									stroke="white"
									strokeWidth="1.5"
									strokeLinejoin="round"
								/>
							</svg>
							<div
								className="ml-3 -mt-1 whitespace-nowrap rounded-full px-2 py-0.5 text-[11px] font-medium text-white shadow-sm"
								style={{ backgroundColor: peer.color }}
							>
								{peer.name}
							</div>
						</div>
					);
				})}
			</div>
		</>
	);
}

export default PeerCursors;
