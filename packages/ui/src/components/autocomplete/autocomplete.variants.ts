/** Autocomplete 的样式定义。 */
import { cva } from "class-variance-authority";

export const autocompleteGroupVariants = cva(
  "flex h-10 w-full items-center gap-2 rounded-lg border border-solid border-input bg-background px-3 text-sm shadow-xs transition-colors focus-within:border-ring focus-within:ring-2 focus-within:ring-ring/20 data-disabled:opacity-50",
);

export const autocompletePopupVariants = cva(
  "z-(--ui-z-dropdown) w-(--anchor-width) min-w-40 overflow-hidden rounded-xl border border-solid border-border/80 bg-popover text-popover-foreground shadow-[0_14px_36px_-12px_rgba(0,0,0,0.18)] backdrop-blur-xl dark:border-white/10 dark:shadow-[0_20px_44px_-14px_rgba(0,0,0,0.72)]",
);

export const autocompleteItemVariants = cva(
  "flex cursor-default select-none flex-col gap-0.5 rounded-lg px-2.5 py-2 text-sm text-foreground outline-none data-disabled:pointer-events-none data-disabled:opacity-50 data-highlighted:bg-accent",
);
