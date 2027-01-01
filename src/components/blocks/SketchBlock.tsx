import { Link } from "@tanstack/react-router";
import type { BlockComponentProps } from "#/constants/blocks.tsx";

export function SketchBlock({ content }: BlockComponentProps) {
	return (
		<div className="h-full w-full flex flex-col items-start justify-start gap-y-2">
			<div className="min-h-10 flex items-center justify-center">
				<Link
					target="_blank"
					to="/sketch/$sketchId"
					params={{ sketchId: content }}
				>
					Edit
				</Link>
			</div>
			<div className="w-full min-h-180 border">
				<iframe
					className="w-full min-h-180"
					src={`/preview/${content}`}
					title="Sketch embedding"
				/>
			</div>
		</div>
	);
}
