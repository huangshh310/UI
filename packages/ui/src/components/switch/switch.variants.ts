/**
 * Switch 的轨道与拇指样式。
 */
import { cva } from "class-variance-authority";

export const switchRootVariants = cva(
  "group/switch peer relative inline-flex shrink-0 cursor-pointer items-center rounded-full border border-transparent shadow-xs transition-[background-color,box-shadow] duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-ring data-checked:bg-primary data-unchecked:bg-input data-disabled:pointer-events-none data-disabled:opacity-50 dark:data-unchecked:bg-white/16",
  {
    variants: {
      size: {
        sm: "h-4 w-7",
        md: "h-[22px] w-10",
      },
    },
    defaultVariants: { size: "md" },
  },
);

export const switchThumbVariants = cva(
  "pointer-events-none block rounded-full bg-background shadow-sm ring-0 transition-transform duration-(--ui-duration-fast) data-checked:bg-primary-foreground dark:data-unchecked:bg-foreground",
  {
    variants: {
      size: {
        sm: "size-3 translate-x-0.5 data-checked:translate-x-[14px]",
        md: "size-4 translate-x-[3px] data-checked:translate-x-[21px]",
      },
    },
    defaultVariants: { size: "md" },
  },
);
