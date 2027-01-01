import { cn } from "#/lib/utils.ts";

const isImageThumbnail = (thumbnail: string) =>
	thumbnail.startsWith("/") || thumbnail.startsWith("http");

export function ProjectThumbnail({
	thumbnail,
	className,
}: {
	thumbnail: string;
	className?: string;
}) {
	if (!thumbnail || isImageThumbnail(thumbnail)) {
		return (
			<img
				src={thumbnail || "/public/thumbnail.png"}
				alt=""
				className={cn("h-full w-full object-contain", className)}
			/>
		);
	}

	return (
		<iframe
			src={`/preview/${thumbnail}?thumbnail=1`}
			title="Project thumbnail"
			className={cn("pointer-events-none h-full w-full border-0", className)}
		/>
	);
}

export { isImageThumbnail };
