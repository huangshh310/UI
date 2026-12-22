/** NavigationMenu 的样式定义。 */
import { cva } from "class-variance-authority";

export const navigationMenuTriggerVariants = cva(
  "inline-flex h-9 cursor-pointer appearance-none items-center gap-1 rounded-lg border-0 bg-transparent px-3 font-sans text-sm font-medium text-foreground outline-none transition-colors duration-(--ui-duration-fast) hover:bg-accent focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring data-popup-open:bg-accent disabled:cursor-not-allowed disabled:opacity-50",
);

export const navigationMenuLinkVariants = cva(
  "inline-flex h-9 items-center rounded-lg px-3 text-sm font-medium text-foreground no-underline outline-none transition-colors duration-(--ui-duration-fast) hover:bg-accent focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring data-active:bg-accent data-active:font-semibold aria-disabled:pointer-events-none aria-disabled:opacity-50",
);
