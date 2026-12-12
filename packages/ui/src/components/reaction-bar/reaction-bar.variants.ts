/**
 * ReactionBar 的胶囊外观与各反应类型的激活色调。
 */
import { cva } from "class-variance-authority";
import type { ReactionBarKind } from "./reaction-bar.types.js";

export const reactionBarVariants = cva(
  "inline-flex w-fit items-center gap-0.5 rounded-full border border-solid border-border/80 bg-card/95 p-1 font-sans text-foreground shadow-sm backdrop-blur-sm dark:border-white/10 dark:bg-card/90",
);

/** 激活后图标与数字的着色；ghost 按钮本体仍保持灰底 hover */
export const REACTION_ICON_ACTIVE_CLASS: Record<ReactionBarKind, string> = {
  like: "text-rose-500 fill-rose-500 dark:text-rose-400 dark:fill-rose-400",
  comment: "text-sky-600 dark:text-sky-400",
  repost: "text-emerald-600 dark:text-emerald-400",
  share: "text-violet-600 dark:text-violet-400",
};

export const REACTION_COUNT_ACTIVE_CLASS: Record<ReactionBarKind, string> = {
  like: "text-rose-600 dark:text-rose-400",
  comment: "text-sky-600 dark:text-sky-400",
  repost: "text-emerald-600 dark:text-emerald-400",
  share: "text-violet-600 dark:text-violet-400",
};

export const REACTION_BAR_FOCUS_RING =
  "outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";

/**
 * 心形/转发激活时的弹簧感弹跳：scale 1 → 1.3 → 0.92 → 1。
 * 通过 precedence 去重，多实例只注入一份。
 */
export const REACTION_BAR_STYLE_TEXT = `
@keyframes mui-reaction-pop {
  0% { transform: scale(1); }
  45% { transform: scale(1.3); }
  70% { transform: scale(0.92); }
  100% { transform: scale(1); }
}
.mui-reaction-pop {
  animation: mui-reaction-pop 420ms cubic-bezier(0.34, 1.56, 0.64, 1) both;
}
@media (prefers-reduced-motion: reduce) {
  .mui-reaction-pop { animation: none; }
}
`;
