import { BlockIcon } from "#/components/BlockIcon.tsx";
import { blocks } from "#/constants/blocks.tsx";
import { cn } from "#/lib/utils.ts";
import { useProjectStore } from "#/store/project.tsx";
import { createFileRoute, Link, useParams } from "@tanstack/react-router";
import { useState } from "react";
import { FaCaretDown, FaCaretUp, FaPlus } from "react-icons/fa6";
import { GoPencil } from "react-icons/go";
import { RiSketching } from "react-icons/ri";
import { useStore } from "zustand";

export const Route = createFileRoute("/project/$projectId")({
	component: Project,
});

function Project() {
	const { projectId } = useParams({ from: "/project/$projectId" });
	const projects = useStore(useProjectStore, (state) => state.projects);
		const createBlock = useStore(useProjectStore, (state) => state.createBlock);

	const [selectedBlock, setSelectedBlock] =
		useState<keyof typeof blocks>("normal_text");
	const [isBlockMenuOpen, setIsBlockMenuOpen] = useState(false);

	const updateProject = useStore(
		useProjectStore,
		(state) => state.updateProject,
	);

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
			<section className="w-full flex flex-col mb-4">
				<div className="h-full w-fit relative">
					<img
						src={project.thumbnail}
						className="max-h-48 w-fit peer/image"
						alt=""
					/>
					<button
						onClick={() => {}}
						className="absolute top-4 right-4 h-8 w-8 rounded-2xl flex justify-center items-center cursor-pointer bg-gray-100 opacity-0 peer-hover/image:opacity-100 hover:opacity-100"
						type="button"
					>
						<GoPencil />
					</button>
				</div>
				<input
					onChange={(event) =>
						updateProject(projectId, { title: event.target.value })
					}
					value={project.title}
					className="text-4xl font-bold px-2 py-4 focus:outline-0 focus:ring-0 border-b-2 border-dashed border-transparent focus:border-black"
				/>
				<input
					onChange={(event) =>
						updateProject(projectId, { description: event.target.value })
					}
					value={project.description}
					className="text-xl px-2 py-2 focus:outline-0 focus:ring-0 border-b-2 border-dashed border-transparent focus:border-black"
				/>
			</section>

			{project.blocks.map((block) => {
				return (
					<section
						key={`block-list-${block.order}`}
						className="w-full flex flex-row items-center justify-start gap-x-2 my-4"
					>
						<div className="flex flex-row items-center gap-x-1">
							<div className="relative">
								<button
									type="button"
									onClick={() => setIsBlockMenuOpen((open) => !open)}
									className=" min-h-10 min-w-10 flex items-center gap-x-1 border px-2 py-1 cursor-pointer"
								>
									<BlockIcon icon={blocks[selectedBlock].icon} />
								</button>
								{isBlockMenuOpen && (
									<ul className="absolute left-0 top-full z-10 min-w-full border bg-white">
										{Object.entries(blocks).map(([blockName, block]) => {
											return (
												<li key={`block-list-${blockName}`}>
													<button
														title={blockName}
														type="button"
														onClick={() => {
															setSelectedBlock(
																blockName as keyof typeof blocks,
															);
															setIsBlockMenuOpen(false);
														}}
														className="flex w-full items-center gap-x-1 px-2 py-1 cursor-pointer hover:bg-gray-100"
													>
														<BlockIcon icon={block.icon} />
													</button>
												</li>
											);
										})}
									</ul>
								)}
							</div>
							<button type="button" className="cursor-pointer">
								<FaCaretUp />
							</button>
							<button type="button" className="cursor-pointer">
								<FaCaretDown />
							</button>
							<div className="h-6 w-0.5 rounded-sm bg-gray-100"></div>
						</div>
						<div className="w-full">
							<input
								className={cn(
									"h-10 w-full px-2 py-2 focus:outline-0 focus:ring-0 border-b-2 border-dashed border-transparent focus:border-black",
									blocks[selectedBlock].css,
								)}
								type="text"
								name=""
								id=""
							/>
						</div>
					</section>
				);
			})}

			<section className="border w-fit px-4 py-2 my-4 flex justify-center items-center gap-x-2 rounded-2xl">
				<button onClick={() => {
					createBlock(projectId, {
						type: "normal_text",
						content: "",
						metadata: {}
					})
				}} type="button" className="cursor-pointer">
					<FaPlus />
				</button>
				<div className="h-6 w-0.5 rounded-sm bg-gray-100"></div>
				<button onClick={() => {
					createBlock(projectId, {
						type: "sketch",
						content: "",
						metadata: {}
					})
				}} type="button" className="cursor-pointer">
					<RiSketching />
				</button>
			</section>
		</main>
	);
}
