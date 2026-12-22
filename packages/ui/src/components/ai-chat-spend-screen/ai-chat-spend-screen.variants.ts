/**
 * AiChatSpendScreen 视觉变体与静态类名常量。
 */
import { cva } from "class-variance-authority";

export const spendScreenRootVariants = cva(
  "@container box-border flex w-full min-w-0 flex-col overflow-hidden text-sm text-foreground antialiased",
  {
    variants: {
      inShell: {
        true: "h-full min-h-[600px] bg-card",
        false: "h-[680px] min-h-[560px] rounded-2xl border border-border bg-card shadow-xs",
      },
    },
    defaultVariants: { inShell: false },
  },
);

export const spendBudgetToneVariants = cva(
  "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-medium tabular-nums",
  {
    variants: {
      tone: {
        healthy: "bg-success/12 text-success",
        caution: "bg-warning/14 text-warning",
        over: "bg-destructive/12 text-destructive",
      },
    },
    defaultVariants: { tone: "healthy" },
  },
);

export const spendSwitchTrackVariants = cva(
  "box-border relative inline-flex h-5 w-9 shrink-0 cursor-pointer appearance-none items-center rounded-full border-0 p-0.5 transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
  {
    variants: {
      checked: {
        true: "bg-primary",
        false: "bg-muted",
      },
    },
    defaultVariants: { checked: false },
  },
);

export const spendScrollAreaClass =
  "min-h-0 flex-1 overflow-y-auto px-4 py-4 outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring @[720px]:px-5";

export const spendTabButtonClass =
  "box-border inline-flex cursor-pointer appearance-none items-center rounded-lg border-0 bg-transparent px-2.5 py-1 text-xs font-medium text-muted-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring aria-selected:bg-card aria-selected:text-foreground aria-selected:shadow-2xs";

export const spendSliderClass =
  "h-1.5 w-full cursor-pointer appearance-none rounded-full bg-muted accent-primary outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";

export const spendPrimaryButtonClass =
  "box-border inline-flex h-9 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-xl border-0 bg-primary px-3.5 text-xs font-medium text-primary-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";

export const spendSecondaryButtonClass =
  "box-border inline-flex h-9 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-xl border border-border bg-card px-3 text-xs font-medium text-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-accent focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";

export const spendChipButtonClass =
  "box-border inline-flex cursor-pointer appearance-none items-center gap-1 rounded-full border border-border bg-background px-2.5 py-1 text-xs text-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-accent focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";

export const spendInputClass =
  "box-border h-9 min-w-0 flex-1 rounded-xl border border-border shadow-xs bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground outline-none transition-colors duration-(--ui-duration-fast) focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";
