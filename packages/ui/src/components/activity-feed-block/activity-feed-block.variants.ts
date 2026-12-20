import type { ActivityCategory } from "./activity-feed-block.types.js";

/** 分类的徽章变体与头像节点色调 */
export const ACTIVITY_CATEGORY_TONE: Record<
  ActivityCategory,
  { variant: "soft" | "warning" | "outline"; nodeTone: string }
> = {
  deploy: {
    variant: "soft",
    nodeTone: "border-transparent bg-signal/12 text-info dark:bg-signal/20",
  },
  security: {
    variant: "warning",
    nodeTone: "border-amber-600/30 bg-amber-500/12 text-amber-900 dark:text-amber-200",
  },
  team: {
    variant: "outline",
    nodeTone: "border-border/80 bg-secondary text-foreground dark:border-white/12",
  },
};
