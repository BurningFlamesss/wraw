import { BsCursor } from "react-icons/bs";
import { FaRegCircle } from "react-icons/fa6";
import { GoPencil } from "react-icons/go";
import { IoTextOutline } from "react-icons/io5";
import { LuRectangleHorizontal } from "react-icons/lu";
import { PiHandPalm } from "react-icons/pi";
import { TfiLayoutLineSolid } from "react-icons/tfi";
import { VscEraser } from "react-icons/vsc";

export const tools = {
    move: {
        cursorStyle: "cursor-grab active:cursor-grabbing",
        icon: PiHandPalm,
        size: 24,
        fn: () => {}
    },
    cursor: {
        cursorStyle: "cursor-grab active:cursor-grabbing",
        icon: BsCursor,
        size: 24,
        fn: () => {}
    },
    rectangle: {
        cursorStyle: "cursor-grab active:cursor-grabbing",
        icon: LuRectangleHorizontal,
        size: 24,
        fn: () => {}
    },
    circle: {
        cursorStyle: "cursor-grab active:cursor-grabbing",
        icon: FaRegCircle,
        size: 22,
        fn: () => {}
    },
    line: {
        cursorStyle: "cursor-grab active:cursor-grabbing",
        icon: TfiLayoutLineSolid,
        size: 24,
        fn: () => {}
    },
    pencil: {
        cursorStyle: "cursor-grab active:cursor-grabbing",
        icon: GoPencil,
        size: 24,
        fn: () => {}
    },
    text: {
        cursorStyle: "cursor-grab active:cursor-grabbing",
        icon: IoTextOutline,
        size: 24,
        fn: () => {}
    },
    eraser: {
        cursorStyle: "cursor-grab active:cursor-grabbing",
        icon: VscEraser,
        size: 24,
        fn: () => {}
    }
}

export type Modes = keyof typeof tools