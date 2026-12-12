/**
 * TipsPanel 的大卡片与动作按钮样式。
 */
import { cva } from "class-variance-authority";

export const tipsPanelVariants = cva(
  "w-full rounded-2xl border border-solid border-border bg-card p-5 font-sans text-foreground shadow-sm sm:p-6 dark:border-white/10",
);

export const tipsPanelActionVariants = cva(
  "mt-auto inline-flex h-8 cursor-pointer items-center gap-1.5 self-start rounded-lg px-3 text-xs font-medium transition-all duration-(--ui-duration-normal) motion-reduce:transition-none outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
  {
    variants: {
      tone: {
        primary:
          "border border-solid border-primary bg-primary text-primary-foreground hover:bg-primary/90",
        secondary:
          "border border-solid border-border bg-card text-foreground shadow-sm hover:bg-accent",
      },
      done: {
        true: "cursor-default border border-solid border-success/30 bg-success/10 text-success hover:bg-success/10 dark:border-success/25 dark:bg-success/12",
        false: "",
      },
    },
    defaultVariants: { tone: "secondary", done: false },
  },
);

export const TIPS_PANEL_FOCUS_RING =
  "outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";
