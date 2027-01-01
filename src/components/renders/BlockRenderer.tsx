import {
	type BlockDefinition,
	type BlockMetadata,
	blocks,
} from "#/constants/blocks.tsx";
import { cn } from "#/lib/utils.ts";

export function BlockRenderer({
	type,
	content,
	metadata,
	isFocused,
	onInputFocus,
	onContentChange,
	onMetadataChange,
}: {
	type: keyof typeof blocks;
	content: string;
	metadata?: BlockMetadata;
	isFocused: boolean;
	onInputFocus?: () => void;
	onContentChange: (content: string) => void;
	onMetadataChange: (patch: Partial<BlockMetadata>) => void;
}) {
	const blockDef: BlockDefinition = blocks[type] ?? blocks.normal_text;
	const resolvedMetadata = metadata ?? {};

	const input = (
		<input
			autoFocus={isFocused}
			onFocus={onInputFocus}
			className={cn(
				"min-h-10 w-full px-2 py-2 focus:outline-0 focus:ring-0 border-b-2 border-dashed border-transparent focus:border-black",
				blockDef.css,
			)}
			type="text"
			value={content}
			onChange={(event) => onContentChange(event.target.value)}
		/>
	);

	if (blockDef.component) {
		const BlockComponent = blockDef.component;
		return (
			<BlockComponent
				content={content}
				metadata={resolvedMetadata}
				isFocused={isFocused}
				onContentChange={onContentChange}
				onMetadataChange={onMetadataChange}
			>
				{input}
			</BlockComponent>
		);
	}

	if (blockDef.render) {
		return <>{blockDef.render(input, resolvedMetadata, isFocused)}</>;
	}

	return input;
}
