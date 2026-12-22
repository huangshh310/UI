/**
 * CommentsPanel 的卡片、页签、图标按钮与焦点环。
 */
import { cva } from "class-variance-authority";

export const commentsPanelVariants = cva(
  "flex h-[min(396px,85dvh)] min-h-64 w-full min-w-0 max-w-[400px] flex-col overflow-hidden rounded-xl bg-card font-sans text-[13px] leading-5 text-card-foreground shadow-xs ring-1 ring-border",
);

export const COMMENTS_PANEL_FOCUS =
  "outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";

export const COMMENTS_PANEL_ICON_BUTTON =
  "grid size-7 shrink-0 cursor-pointer place-items-center rounded-md text-muted-foreground transition-colors duration-(--ui-duration-fast) hover:bg-secondary hover:text-foreground";

export const commentsPanelTabVariants = cva(
  "inline-flex h-7 shrink-0 cursor-pointer items-center gap-1 rounded-md px-2.5 text-[13px] font-medium transition-colors duration-(--ui-duration-fast)",
  {
    variants: {
      active: {
        true: "bg-secondary text-foreground",
        false: "text-muted-foreground hover:bg-secondary/60 hover:text-foreground",
      },
    },
    defaultVariants: { active: false },
  },
);
