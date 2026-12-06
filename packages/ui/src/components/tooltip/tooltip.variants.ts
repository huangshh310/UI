/**
 * Tooltip 的样式定义。
 */
import { cva } from "class-variance-authority";

export const tooltipPopupVariants = cva(
  "z-(--ui-z-tooltip) max-w-64 rounded-lg border border-solid border-border/70 bg-popover px-2.5 py-1.5 text-xs leading-relaxed text-popover-foreground shadow-lg outline-none backdrop-blur-md",
);

export const tooltipArrowVariants = cva("fill-popover stroke-border/70");
