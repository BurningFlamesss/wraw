import { ProjectThumbnail } from "#/components/ProjectThumbnail.tsx";
import { Separator } from "#/components/ui/separator.tsx";
import { defaultThumbnailSketch } from "#/constants/sketch.tsx";
import { useProjectStore } from "#/store/project.tsx";
import { useSketchStore } from "#/store/sketch.tsx";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { useStore } from "zustand";

export const Route = createFileRoute("/")({
	component: Home,
});

function Home() {
	const navigate = useNavigate();
	const projects = useStore(useProjectStore, (state) => state.projects);
	const { createProject } = useProjectStore.getState();
	const [isCreating, setIsCreating] = useState(false);

	const handleNewProject = () => {
		setIsCreating(true);

		try {
			const thumbnailId = useSketchStore
				.getState()
				.createSketch(structuredClone(defaultThumbnailSketch));

			const projectId = createProject({
				title: "Test Project 1",
				description: "Test project 1",
				thumbnail: thumbnailId,
				blocks: [],
			});

			navigate({
				from: "/",
				to: "/project/$projectId",
				params: { projectId },
			});
		} catch (error) {
			console.error("Error: ", error);
		} finally {
			setIsCreating(false);
		}
	};

	return (
		<main className="h-full w-full flex flex-col items-center justify-center">
			<header className="w-3/4 h-16 flex flex-row items-center justify-end">
				<button
					disabled={isCreating}
					onClick={handleNewProject}
					className="py-4 px-6 border cursor-pointer"
					type="button"
				>
					New Project
				</button>
			</header>

			<Separator />

			<section className="min-h-[80vh] w-3/4 grid grid-cols-3 mt-8">
				{Object.keys(projects).length ? (
					Object.entries(projects).map(([id, project]) => {
						const { title, thumbnail, description } = project;

						return (
							<div
								key={`project-listing-#${id}`}
								className="border px-2 py-2 rounded-2xl h-fit"
							>
								<div className="aspect-[780/733] w-full overflow-hidden rounded-lg border bg-white">
									<ProjectThumbnail
										thumbnail={thumbnail ?? "/public/thumbnail.png"}
									/>
								</div>
								<h2 className="text-2xl line-clamp-2">
									{title ?? "Why light travels at speed of light?"}
								</h2>
								<p className="line-clamp-3">
									{description ??
										`According to Einstein's special theory of relativity, no
								information can travel faster than the speed of light in vacuum.`}
								</p>
								<Link
									to={"/project/$projectId"}
									params={{ projectId: id }}
									className="block my-2 py-4 px-6 border cursor-pointer"
									type="button"
								>
									Go to Project &rarr;
								</Link>
							</div>
						);
					})
				) : (
					<p>No Projects yet</p>
				)}
			</section>
		</main>
	);
}
