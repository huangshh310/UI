/**
 * AiChatRevenueScreen 视觉变体与静态类名常量。
 */
import { cva } from "class-variance-authority";

export const revenueScreenRootVariants = cva(
  "@container box-border flex w-full min-w-0 flex-col overflow-hidden bg-card text-sm text-foreground antialiased",
  {
    variants: {
      inShell: {
        true: "h-full min-h-0",
        false: "h-[740px] min-h-[580px] rounded-2xl border border-border shadow-xs",
      },
    },
    defaultVariants: { inShell: false },
  },
);

export const revenueDeltaBadgeVariants = cva(
  "inline-flex items-center gap-1 rounded-full px-1.5 py-0.5 text-[10.5px] font-medium tabular-nums",
  {
    variants: {
      trend: {
        up: "bg-success/12 text-success",
        down: "bg-destructive/12 text-destructive",
        flat: "bg-secondary text-muted-foreground",
      },
    },
    defaultVariants: { trend: "flat" },
  },
);

export const revenueHairlineCardClass =
  "rounded-xl bg-card shadow-[0_0_0_0.5px_var(--ui-border),0_1px_2px_rgba(0,0,0,0.025)]";

export const revenueComposerCardClass =
  "rounded-2xl bg-card px-3.5 pt-2.5 pb-2 shadow-[0_0_0_0.5px_var(--ui-border),0_1px_3px_rgba(0,0,0,0.03)] transition-shadow duration-(--ui-duration-fast) focus-within:shadow-[0_0_0_1px_var(--ui-ring),0_2px_8px_rgba(0,0,0,0.04)]";

export const revenueScrollAreaClass =
  "min-h-0 flex-1 overflow-y-auto px-6 py-4 outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring";

export const revenueTabButtonClass =
  "box-border inline-flex cursor-pointer appearance-none items-center gap-1.5 rounded-md border-0 bg-transparent px-2.5 py-1 text-[11.5px] font-medium text-muted-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring aria-selected:bg-card aria-selected:text-foreground aria-selected:shadow-[0_0_0_0.5px_var(--ui-border),0_1px_2px_rgba(0,0,0,0.04)]";

export const revenueRangeButtonClass =
  "box-border inline-flex cursor-pointer appearance-none items-center rounded-md border-0 bg-transparent px-2 py-1 text-[11px] font-medium text-muted-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring aria-pressed:bg-card aria-pressed:text-foreground aria-pressed:shadow-[0_0_0_0.5px_var(--ui-border),0_1px_2px_rgba(0,0,0,0.04)]";

export const revenueActionButtonClass =
  "box-border inline-flex h-7 cursor-pointer appearance-none items-center gap-1.5 rounded-lg border-0 bg-card px-2.5 text-[11.5px] font-medium text-foreground shadow-[0_0_0_0.5px_var(--ui-border)] transition-colors duration-(--ui-duration-fast) outline-none hover:bg-secondary/70 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";

export const revenueChipButtonClass =
  "box-border inline-flex cursor-pointer appearance-none items-center gap-1 rounded-lg border-0 bg-card px-2.5 py-1 text-[11.5px] text-muted-foreground shadow-[0_0_0_0.5px_var(--ui-border)] transition-colors duration-(--ui-duration-fast) outline-none hover:bg-secondary/70 hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";

export const revenueInputClass =
  "box-border w-full min-w-0 border-0 bg-transparent py-1 text-[13px] text-foreground placeholder:text-muted-foreground outline-none";

export const revenuePrimaryButtonClass =
  "box-border inline-flex size-7 shrink-0 cursor-pointer appearance-none items-center justify-center rounded-lg border-0 bg-primary text-primary-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-primary/90 disabled:cursor-not-allowed disabled:bg-secondary disabled:text-muted-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";
