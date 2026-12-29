import { BowArrow } from "lucide-react";

export const strokeWidth = {
    low: {
        width: 1,
        className: "h-px"
    },
    mid: {
        width: 2,
        className: "h-0.5"
    },
    high: {
        width: 4,
        className: "h-1"
    },
}

export const strokeStyle = {
    normal: {
        gap: "",
        className: "w-4",
        number: 1,
        border: ""
    },
    dashed: {
        gap: "gap-x-1",
        className: "w-1.25",
        number: 3,
        border: "border-dashed"
    },
    dotted: {
        gap: "gap-x-0.5",
        className: "w-0.75",
        number: 5,
        border: "border-dotted"
    },
}