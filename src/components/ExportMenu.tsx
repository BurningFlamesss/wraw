import { useState } from "react";
import { FaCaretDown } from "react-icons/fa6";
import type { ExportFormat } from "#/lib/export.ts";

export function ExportMenu({
	onExport,
}: {
	onExport: (format: ExportFormat) => void;
}) {
	const [isOpen, setIsOpen] = useState(false);

	return (
		<div className="relative">
			<button
				type="button"
				onClick={() => setIsOpen((current) => !current)}
				className="flex items-center gap-x-1 rounded-xl border bg-white px-3 py-2 text-sm cursor-pointer hover:bg-gray-50 select-none"
			>
				Export as <FaCaretDown />
			</button>
			{isOpen && (
				<div className="absolute right-0 top-full z-10 mt-1 min-w-full overflow-hidden rounded-xl border bg-white shadow-sm">
					{(["svg", "png"] as const).map((format) => (
						<button
							key={format}
							type="button"
							onClick={() => {
								setIsOpen(false);
								onExport(format);
							}}
							className="block w-full px-3 py-2 text-left text-sm uppercase cursor-pointer hover:bg-gray-100"
						>
							{format}
						</button>
					))}
				</div>
			)}
		</div>
	);
}
