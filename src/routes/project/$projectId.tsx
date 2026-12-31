import { blocks } from "#/constants/blocks.ts";
import { useProjectStore } from "#/store/project.tsx";
import { createFileRoute, useParams } from "@tanstack/react-router";
import { FaCaretDown, FaCaretUp } from "react-icons/fa6";

export const Route = createFileRoute("/project/$projectId")({
	component: Project,
});

function Project() {
	const { projectId } = useParams({ from: "/project/$projectId" })
	const { projects } = useProjectStore.getState()

	const project = projects[projectId]

	if (!project) {
		return
	}


	return (
		<main className="w-screen h-screen overflow-y-auto px-6 py-4">
			<input value={project.title} className="text-4xl font-bold" />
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
