import { BlockIcon } from "#/components/BlockIcon.tsx";
import { BlockRenderer } from "#/components/renders/BlockRenderer";
import { ExportMenu } from "#/components/ExportMenu.tsx";
import {
	isImageThumbnail,
	ProjectThumbnail,
} from "#/components/ProjectThumbnail.tsx";
import { blocks } from "#/constants/blocks.tsx";
import { defaultThumbnailSketch } from "#/constants/sketch.tsx";
import { exportProjectAs, sanitizeFileName } from "#/lib/export.ts";
import { cn } from "#/lib/utils.ts";
import { useProjectStore } from "#/store/project.tsx";
import { useSketchStore } from "#/store/sketch.tsx";
import {
	createFileRoute,
	Link,
	useNavigate,
	useParams,
} from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { BiLogoVk } from "react-icons/bi";
import { FaCaretDown, FaCaretUp, FaPlus, FaXmark } from "react-icons/fa6";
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
	const updateBlock = useStore(useProjectStore, (state) => state.updateBlock);
	const moveBlock = useStore(useProjectStore, (state) => state.moveBlock);
	const deleteBlock = useStore(useProjectStore, (state) => state.deleteBlock);

	const createSketch = useStore(useSketchStore, (state) => state.createSketch);

	const [openBlockOrder, setOpenBlockOrder] = useState<number | null>(null);
	const [focusedBlockOrder, setFocusedBlockOrder] = useState<number | null>(
		null,
	);

	useEffect(() => {
		if (focusedBlockOrder === null) {
			return;
		}

		const handlePointerDown = (event: PointerEvent) => {
			const target = event.target;
			if (!(target instanceof Element)) {
				return;
			}

			if (!target.closest(`[data-block-order="${focusedBlockOrder}"]`)) {
				setFocusedBlockOrder(null);
			}
		};

		document.addEventListener("pointerdown", handlePointerDown);
		return () => document.removeEventListener("pointerdown", handlePointerDown);
	}, [focusedBlockOrder]);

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

	const handleBlockTypeSelect = (
		block: (typeof project.blocks)[number],
		blockName: keyof typeof blocks,
	) => {
		if (blockName === "sketch") {
			const sketchId =
				block.type === "sketch" && block.content
					? block.content
					: createSketch({});

			updateBlock(projectId, block.order, {
				type: "sketch",
				content: sketchId,
			});
		} else {
			updateBlock(projectId, block.order, {
				type: blockName,
			});
		}

		setOpenBlockOrder(null);
	};

	const handleCreateThumbnailSketch = () => {
		const sketchId = createSketch(structuredClone(defaultThumbnailSketch));
		updateProject(projectId, { thumbnail: sketchId });
		window.open(`/sketch/${sketchId}`, "_blank");
	};

	const handleExportProject = (format: "svg" | "png") => {
		void exportProjectAs(
			project,
			useSketchStore.getState().sketchs,
			format,
			sanitizeFileName(project.title),
		).catch((error) => console.error(error));
	};

	const thumbnailIsImage =
		!project.thumbnail || isImageThumbnail(project.thumbnail);

	return (
		<main className="w-screen h-screen overflow-y-auto px-6 py-4">
			<div className="fixed right-4 top-4 z-50">
				<ExportMenu onExport={handleExportProject} />
			</div>
			<section className="w-full flex flex-col mb-4">
				<div className="relative h-48 aspect-[780/733] self-start group overflow-hidden rounded-lg border bg-white">
					<ProjectThumbnail thumbnail={project.thumbnail} />
					{thumbnailIsImage ? (
						<button
							onClick={handleCreateThumbnailSketch}
							className="absolute top-4 right-4 z-10 h-8 w-8 rounded-2xl flex justify-center items-center cursor-pointer bg-gray-100 opacity-0 group-hover:opacity-100 focus:opacity-100"
							title="Edit thumbnail"
							type="button"
						>
							<GoPencil />
						</button>
					) : (
						<Link
							target="_blank"
							to="/sketch/$sketchId"
							params={{ sketchId: project.thumbnail }}
							className="absolute top-4 right-4 z-10 h-8 w-8 rounded-2xl flex justify-center items-center cursor-pointer bg-gray-100 opacity-0 group-hover:opacity-100 focus:opacity-100"
							title="Edit thumbnail"
						>
							<GoPencil />
						</Link>
					)}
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

			{project.blocks.map((block, blockIndex) => {
				const isBlockMenuOpen = openBlockOrder === block.order;
				const isBlockFocused = focusedBlockOrder === block.order;

				return (
					<section
						key={`block-list-${block.order}`}
						data-block-order={block.order}
						className="w-full flex flex-row items-start justify-start gap-x-2 my-4"
					>
						<div className="flex flex-row items-center gap-x-1">
							<div className="relative">
								<button
									type="button"
									onClick={() =>
										setOpenBlockOrder((current) =>
											current === block.order ? null : block.order,
										)
									}
									className=" min-h-10 min-w-10 flex items-center gap-x-1 border px-2 py-1 cursor-pointer"
								>
									<BlockIcon
										icon={(blocks[block.type] ?? blocks.normal_text).icon}
									/>
								</button>
								{isBlockMenuOpen && (
									<ul className="absolute left-0 top-full z-10 min-w-full border bg-white">
										{Object.entries(blocks).map(([blockName, blockOption]) => {
											return (
												<li key={`block-list-${blockName}`}>
													<button
														title={blockName}
														type="button"
														onClick={() =>
															handleBlockTypeSelect(
																block,
																blockName as keyof typeof blocks,
															)
														}
														className="flex w-full items-center gap-x-1 px-2 py-1 cursor-pointer hover:bg-gray-100"
													>
														<BlockIcon icon={blockOption.icon} />
													</button>
												</li>
											);
										})}
									</ul>
								)}
							</div>
							<button
								type="button"
								disabled={blockIndex === 0}
								onClick={() => {
									moveBlock(projectId, block.order, -1);
									setOpenBlockOrder(null);
								}}
								className="cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed"
							>
								<FaCaretUp />
							</button>
							<button
								type="button"
								disabled={blockIndex === project.blocks.length - 1}
								onClick={() => {
									moveBlock(projectId, block.order, 1);
									setOpenBlockOrder(null);
								}}
								className="cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed"
							>
								<FaCaretDown />
							</button>
							<div className="h-6 w-0.5 rounded-sm bg-gray-100"></div>
						</div>
						<div className="w-full">
							<BlockRenderer
								type={block.type}
								content={block.content}
								metadata={block.metadata}
								isFocused={isBlockFocused}
								onInputFocus={() => setFocusedBlockOrder(block.order)}
								onContentChange={(content) =>
									updateBlock(projectId, block.order, { content })
								}
								onMetadataChange={(patch) => {
									const nextMetadata = { ...(block.metadata ?? {}) };
									for (const [key, value] of Object.entries(patch)) {
										if (value === undefined) {
											delete nextMetadata[key];
										} else {
											nextMetadata[key] = value;
										}
									}
									updateBlock(projectId, block.order, {
										metadata: nextMetadata,
									});
								}}
							/>
						</div>
						<div className="flex flex-row items-center gap-x-1">
							<button
								type="button"
								title={isBlockFocused ? "Done editing" : "Edit block"}
								onClick={() => {
									setFocusedBlockOrder((current) => {
										if (current === block.order) {
											if (document.activeElement instanceof HTMLElement) {
												document.activeElement.blur();
											}
											return null;
										}
										return block.order;
									});
								}}
								className={cn(
									"cursor-pointer p-1",
									isBlockFocused && "text-blue-600",
								)}
							>
								<GoPencil />
							</button>
							<button
								type="button"
								title="Delete block"
								onClick={() => {
									deleteBlock(projectId, block.order);
									setOpenBlockOrder(null);
									setFocusedBlockOrder((current) =>
										current === block.order ? null : current,
									);
								}}
								className="cursor-pointer p-1 text-red-500"
							>
								<FaXmark />
							</button>
						</div>
					</section>
				);
			})}

			<section className="border w-fit px-4 py-2 mt-4 mb-24 flex justify-center items-center gap-x-2 rounded-2xl">
				<button
					onClick={() => {
						createBlock(projectId, {
							type: "normal_text",
							content: "",
							metadata: {},
						});
					}}
					type="button"
					className="cursor-pointer"
				>
					<FaPlus />
				</button>
				<div className="h-6 w-0.5 rounded-sm bg-gray-100"></div>
				<button
					onClick={() => {
						const sketchId = createSketch({});

						createBlock(projectId, {
							type: "sketch",
							content: sketchId,
							metadata: {},
						});
					}}
					type="button"
					className="cursor-pointer"
				>
					<RiSketching />
				</button>
			</section>
		</main>
	);
}
