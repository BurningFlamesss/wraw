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
        cursor: {
            default: "grab",
            click: "grabbing"
        },
        icon: PiHandPalm,
        size: 24,
        fn: () => {}
    },
    cursor: {
        name: "Cursor",
        icon: BsCursor,
        size: 24,
        fn: () => {}
    },
    rectangle: {
        name: "Rectangle",
        icon: LuRectangleHorizontal,
        size: 24,
        fn: () => {}
    },
    circle: {
        name: "Circle",
        icon: FaRegCircle,
        size: 22,
        fn: () => {}
    },
    line: {
        name: "Line",
        icon: TfiLayoutLineSolid,
        size: 24,
        fn: () => {}
    },
    pencil: {
        name: "Pencil",
        icon: GoPencil,
        size: 24,
        fn: () => {}
    },
    text: {
        name: "Text",
        icon: IoTextOutline,
        size: 24,
        fn: () => {}
    },
    eraser: {
        name: "Eraser",
        icon: VscEraser,
        size: 24,
        fn: () => {}
    }
}