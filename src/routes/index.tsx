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
			<section className="min-h-[80vh] w-3/4 flex flex-row items-center justify-center">
				<span className="text-lg">No current projects</span>
			</section>
		</main>
	);
}
