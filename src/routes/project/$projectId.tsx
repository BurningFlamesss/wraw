import { blocks } from "#/constants/blocks.ts";
import { useProjectStore } from "#/store/project.tsx";
import { createFileRoute, Link, useParams } from "@tanstack/react-router";
import { FaCaretDown, FaCaretUp } from "react-icons/fa6";
import { useStore } from "zustand";

export const Route = createFileRoute("/project/$projectId")({
	component: Project,
});

function Project() {
	const { projectId } = useParams({ from: "/project/$projectId" });
	const projects = useStore(useProjectStore, (state) => state.projects);

	const project = projects[projectId];

	if (!project) {
		return (
			<main className="h-screen w-screen flex flex-col items-center justify-center gap-4">
				<h1 className="text-2xl font-bold">Project not found</h1>
				<Link to="/" className="py-2 px-4 border">
					Back to Home
				</Link>
			</main>
		);
	}

	return (
		<main className="w-screen h-screen overflow-y-auto px-6 py-4">
			<section className="w-full flex flex-col mb-8">
				<img src={project.thumbnail} className="max-h-48 w-fit" alt="" />
				<input value={project.title} className="text-4xl font-bold px-2 py-4 focus:border-0 focus:outline-0 focus:ring-0 border-b-2 border-dashed border-transparent focus:border-black" />
				<input value={project.description} className="text-xl px-2 py-2 focus:border-0 focus:outline-0 focus:ring-0 border-b-2 border-dashed border-transparent focus:border-black" />
			</section>
			<section className="w-full flex flex-row items-center justify-start gap-x-2">
				<div className="flex flex-row items-center gap-x-1">
					<select name="" id="">
						{Object.entries(blocks).map(([blockName, block]) => (
							<option key={`block-list-${blockName}`} value={blockName}>
								<block.icon /> {blockName}
							</option>
						))}
					</select>
					<button type="button" className="cursor-pointer">
						<FaCaretUp />
					</button>
					<button type="button" className="cursor-pointer">
						<FaCaretDown />
					</button>
					<div className="h-6 w-0.5 rounded-sm bg-gray-100"></div>
				</div>
				<div>Text</div>
			</section>
		</main>
	);
}
