/** Autocomplete 的样式定义。 */
import { cva } from "class-variance-authority";

export const autocompleteGroupVariants = cva(
  "flex h-10 w-full items-center gap-2 rounded-lg border border-solid border-border bg-background px-3 text-sm shadow-xs transition-colors focus-within:border-ring focus-within:ring-2 focus-within:ring-ring/20 data-disabled:opacity-50",
);

export const autocompletePopupVariants = cva(
  "w-(--anchor-width) min-w-40 overflow-hidden rounded-xl border border-solid border-border/80 bg-popover text-popover-foreground shadow-lg backdrop-blur-xl dark:border-white/10",
);

export const autocompleteItemVariants = cva(
  "flex cursor-default select-none flex-col gap-0.5 rounded-lg px-2.5 py-2 text-sm text-foreground outline-none data-disabled:pointer-events-none data-disabled:opacity-50 data-highlighted:bg-accent",
);
