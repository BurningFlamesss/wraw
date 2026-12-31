import { Separator } from "#/components/ui/separator.tsx";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/")({
	component: RouteComponent,
});

function RouteComponent() {
	return (
		<main className="h-full w-full flex flex-col items-center justify-center">
			<header className="w-3/4 h-16 flex flex-row items-center justify-end">
				<button className="py-4 px-6 border cursor-pointer" type="button">
					New Project
				</button>
			</header>
			<Separator />
			{/* <span className="text-lg">No current projects</span> */}
			<section className="min-h-[80vh] w-3/4 grid grid-cols-3 mt-8">
				<div className="border px-2 py-2 rounded-2xl h-fit">
					<img src="/public/thumbnail.png" alt="" />
					<h2 className="text-2xl line-clamp-2">
						Test 12344526 7537825 283715 197831 r43erfe
					</h2>
					<p className="line-clamp-3">
						Lorem ipsum dolor sit amet consectetur, adipisicing elit. Doloribus,
						ullam sit eaque iusto aliquid vitae officiis aspernatur repudiandae
						quisquam hic eum, id, quos doloremque impedit fugit! Quas
						voluptatibus quo, corporis totam quos incidunt deleniti deserunt,
						dolores laudantium necessitatibus eaque ad?
					</p>
					<button className="my-2 py-4 px-6 border cursor-pointer" type="button">
						Visit &rarr;
					</button>
				</div>
			</section>
		</main>
	);
}
