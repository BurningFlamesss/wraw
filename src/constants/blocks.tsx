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
        icon: <h1>H1</h1>
    },
    h2: {
        icon: <h1>H2</h1>
    },
    h3: {
        icon: <h1>H3</h1>
    },
} satisfies Record<string, { icon: BlockIconValue }>;