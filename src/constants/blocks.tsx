import type { BlockIconValue } from "#/components/BlockIcon.tsx";
import { BsCursorText } from "react-icons/bs";
import { RiSketching } from "react-icons/ri";

export const blocks = {
    normal_text: {
        icon: BsCursorText
    },
    sketch: {
        icon: RiSketching
    }, 
    h1: {
        icon: <h1 className='text-2xl'>A</h1>
    },
    h2: {
        icon: BsCursorText
    },
    h3: {
        icon: BsCursorText
    },
} satisfies Record<string, { icon: BlockIconValue }>;