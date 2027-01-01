import { BsCursor, BsPen } from "react-icons/bs";
import { FaRegCircle } from "react-icons/fa6";
import { GoPencil } from "react-icons/go";
import { IoLockOpenOutline, IoTextOutline } from "react-icons/io5";
import { LuDiamond, LuRectangleHorizontal } from "react-icons/lu";
import { PiHandPalm } from "react-icons/pi";
import { TfiLayoutLineSolid } from "react-icons/tfi";
import { VscEraser } from "react-icons/vsc";

export const tools = {
    lock: {
        containerCss: "cursor-disable",
        icon: IoLockOpenOutline,
        size: 24,
        pinned: false,
        fn: () => {}
    },
    move: {
        containerCss: "cursor-grab active:cursor-grabbing",
        icon: PiHandPalm,
        size: 24,
        pinned: true,
        fn: () => {}
    },
    cursor: {
        containerCss: "cursor-default",
        icon: BsCursor,
        size: 24,
        pinned: true,
        fn: () => {}
    },
    rectangle: {
        containerCss: "cursor-crosshair",
        icon: LuRectangleHorizontal,
        size: 24,
        pinned: true,
        fn: () => {}
    },
    circle: {
        containerCss: "cursor-crosshair",
        icon: FaRegCircle,
        size: 22,
        pinned: true,
        fn: () => {}
    },
    diamond: {
        containerCss: "cursor-crosshair",
        icon: LuDiamond,
        size: 24,
        pinned: true,
        fn: () => {}
    },
    line: {
        containerCss: "cursor-crosshair",
        icon: TfiLayoutLineSolid,
        size: 24,
        pinned: true,
        fn: () => {}
    },
    pencil: {
        containerCss: "cursor-crosshair",
        icon: GoPencil,
        size: 24,
        pinned: true,
        fn: () => {}
    },
    pen: {
        containerCss: "pen-cursor",
        icon: BsPen,
        size: 24,
        pinned: true,
        fn: () => {}
    },
    text: {
        containerCss: "cursor-text",
        icon: IoTextOutline,
        size: 24,
        pinned: true,
        fn: () => {}
    },
    eraser: {
        containerCss: "eraser-cursor",
        icon: VscEraser,
        size: 24,
        pinned: true,
        fn: () => {}
    }
}

export type Modes = keyof typeof tools