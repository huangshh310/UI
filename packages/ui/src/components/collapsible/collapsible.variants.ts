/**
 * Collapsible 的样式定义。
 */
import { cva } from "class-variance-authority";

export const collapsibleTriggerVariants = cva(
  "group flex w-full cursor-pointer appearance-none items-center justify-between gap-3 rounded-lg border-0 bg-transparent px-3 py-2 text-left font-sans text-sm font-medium text-foreground outline-none transition-colors duration-(--ui-duration-fast) hover:bg-accent focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-50",
);

export const collapsiblePanelVariants = cva(
  "overflow-hidden text-sm text-muted-foreground data-ending-style:opacity-0 data-starting-style:opacity-0",
);
