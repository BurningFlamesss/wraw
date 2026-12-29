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

export const strokeDasharray = {
    normal: {
        gap: "",
        className: "w-4",
        number: 1,
        dash: "none"
    },
    dashed: {
        gap: "gap-x-1",
        className: "w-1.25",
        number: 3,
        dash: "10 5"
    },
    dotted: {
        gap: "gap-x-0.5",
        className: "w-0.75",
        number: 5,
        dash: "2 5"
    },
}