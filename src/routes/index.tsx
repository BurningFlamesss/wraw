import { Separator } from "#/components/ui/separator.tsx";
import { createFileRoute, Link } from "@tanstack/react-router";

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
			<section className="min-h-[80vh] w-3/4 grid grid-cols-3 mt-8">
				<div className="border px-2 py-2 rounded-2xl h-fit">
					<img src="/public/thumbnail.png" alt="" />
					<h2 className="text-2xl line-clamp-2">
						Why light travels at speed of light?
					</h2>
					<p className="line-clamp-3">
						According to Einstein's special theory of relativity, no information can travel faster than the speed of light in vacuum.
					</p>
					<Link to={"/"} className="block my-2 py-4 px-6 border cursor-pointer" type="button">
						Go to Project &rarr;
					</Link>
				</div>
			</section>
		</main>
	);
}
