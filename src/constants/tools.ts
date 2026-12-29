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
        cursorStyle: "cursor-default",
        icon: BsCursor,
        size: 24,
        fn: () => {}
    },
    rectangle: {
        cursorStyle: "cursor-crosshair",
        icon: LuRectangleHorizontal,
        size: 24,
        fn: () => {}
    },
    circle: {
        cursorStyle: "cursor-crosshair",
        icon: FaRegCircle,
        size: 22,
        fn: () => {}
    },
    line: {
        cursorStyle: "cursor-crosshair",
        icon: TfiLayoutLineSolid,
        size: 24,
        fn: () => {}
    },
    pencil: {
        cursorStyle: "cursor-crosshair",
        icon: GoPencil,
        size: 24,
        fn: () => {}
    },
    text: {
        cursorStyle: "cursor-text",
        icon: IoTextOutline,
        size: 24,
        fn: () => {}
    },
    eraser: {
        cursorStyle: "eraser-cursor",
        icon: VscEraser,
        size: 24,
        fn: () => {}
    }
}

export type Modes = keyof typeof tools