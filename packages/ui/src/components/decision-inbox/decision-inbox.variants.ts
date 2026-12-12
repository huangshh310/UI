/**
 * DecisionInbox 的卡片、选项与状态样式。
 */
import { cva } from "class-variance-authority";
import type { DecisionInboxOptionTone } from "./decision-inbox.types.js";

export const decisionInboxVariants = cva("w-full font-sans text-foreground");

/** 确认态停留时长：期间可撤回，之后整行折叠收起 */
export const DECISION_CONFIRM_MS = 900;
/** 折叠动画时长，与下方 transition 的 duration 对齐 */
export const DECISION_COLLAPSE_MS = 480;

export const DECISION_OPTION_TONE_CLASS: Record<DecisionInboxOptionTone, string> = {
  primary:
    "border-transparent bg-foreground text-background hover:bg-foreground/85 dark:bg-foreground dark:text-background",
  neutral:
    "border-border/85 bg-card text-foreground hover:bg-accent/70 dark:border-white/12 dark:bg-white/[0.04] dark:hover:bg-white/[0.08]",
  destructive:
    "border-destructive/25 bg-destructive/8 text-destructive hover:bg-destructive/14 dark:border-destructive/35 dark:bg-destructive/12",
};

export const DECISION_INBOX_FOCUS_RING =
  "outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";
