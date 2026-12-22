/**
 * RadioGroup 的布局与控制件样式。
 */
import { cva } from "class-variance-authority";

export const radioGroupVariants = cva("w-full", {
  variants: {
    orientation: {
      vertical: "flex flex-col gap-2",
      horizontal: "flex flex-row flex-wrap gap-x-5 gap-y-2",
    },
  },
  defaultVariants: { orientation: "vertical" },
});

export const radioItemVariants = cva(
  "group/radio-item flex cursor-pointer items-start gap-3 rounded-lg font-sans select-none transition-colors duration-(--ui-duration-fast) data-disabled:pointer-events-none data-disabled:opacity-50",
  {
    variants: {
      variant: {
        default: "px-1 py-0.5",
        card: "border border-solid border-input bg-card p-3.5 shadow-2xs hover:border-foreground/22 hover:bg-accent/35 has-data-checked:border-signal/60 has-data-checked:bg-signal/8 dark:hover:border-white/22",
        minimal: "px-2 py-1.5 hover:bg-accent/45 has-data-checked:bg-accent/55",
      },
    },
    defaultVariants: { variant: "default" },
  },
);

export const radioControlVariants = cva(
  "mt-0.5 inline-flex size-[17px] shrink-0 items-center justify-center rounded-full border border-solid border-input bg-card transition-colors duration-(--ui-duration-fast) outline-none focus-visible:border-ring focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring data-checked:border-signal data-checked:bg-signal data-disabled:pointer-events-none data-disabled:opacity-50",
);
