import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

const twMerge = extendTailwindMerge({
  extend: {
    classGroups: {
      "font-size": [
        "text-display-lg",
        "text-display-sm",
        "text-h1",
        "text-h2",
        "text-h3",
        "text-h4",
        "text-h5",
        "text-h6",
        "text-l-lg",
        "text-l-md",
        "text-l-compact",
        "text-l-sm",
        "text-l-xs",
        "text-p-lg",
        "text-p-md",
        "text-p-sm",
        "text-p-xs",
        "text-overline",
        "text-overline-sm",
      ],
    },
  },
});

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
