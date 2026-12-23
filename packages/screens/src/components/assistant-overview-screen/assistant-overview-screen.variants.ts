import { cva } from "class-variance-authority";

export const assistantOverviewRootVariants = cva(
  "@container relative box-border flex w-full min-w-0 flex-col bg-background text-sm text-foreground antialiased",
  {
    variants: {
      inShell: {
        true: "min-h-full bg-card",
        false: "min-h-[640px] overflow-hidden rounded-2xl border border-solid border-border/80",
      },
    },
    defaultVariants: { inShell: false },
  },
);

export const assistantOverviewScrollClass =
  "flex min-h-0 flex-1 flex-col items-center overflow-y-auto px-5 py-8 outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring @[640px]:px-8 @[640px]:py-10";

export const assistantOverviewCardClass =
  "box-border flex h-full min-w-0 flex-col gap-2 rounded-xl border border-solid border-border/80 bg-card px-3.5 py-2.5";

export const assistantOverviewComposerTrayClass =
  "box-border flex w-full max-w-[672px] flex-col rounded-[16px] bg-secondary/75 shadow-[0_0_0_0.5px_var(--ui-border)]";

export const assistantOverviewQuickBarClass =
  "box-border flex flex-col rounded-[16px] bg-card shadow-[0_0_0_0.5px_var(--ui-border),0_1px_1px_-1px_rgba(0,0,0,0.08),0_1px_2px_0_rgba(0,0,0,0.04)] transition-shadow duration-(--ui-duration-fast) focus-within:shadow-[0_0_0_0.5px_var(--ui-input),0_2px_6px_rgba(0,0,0,0.06)]";

export const assistantOverviewModeButtonVariants = cva(
  "box-border inline-flex h-7 cursor-pointer appearance-none items-center rounded-lg border-0 px-2 text-xs font-medium transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
  {
    variants: {
      active: {
        true: "bg-foreground/[0.055] text-foreground dark:bg-white/10",
        false:
          "bg-transparent text-muted-foreground hover:bg-foreground/[0.04] hover:text-foreground dark:hover:bg-white/[0.07]",
      },
    },
    defaultVariants: { active: false },
  },
);

export const assistantOverviewBarToneVariants = cva(
  "block aspect-square w-full rounded-[2px] transition-colors duration-(--ui-duration-fast)",
  {
    variants: {
      intensity: {
        0: "bg-foreground/[0.05] dark:bg-white/[0.07]",
        1: "bg-palette-blue/25",
        2: "bg-palette-blue/55",
        3: "bg-palette-blue",
      },
      selected: {
        true: "ring-1 ring-foreground/60 ring-offset-1 ring-offset-card",
        false: "",
      },
    },
    defaultVariants: { intensity: 1, selected: false },
  },
);

export const assistantOverviewQuotaToneVariants = cva(
  "inline-flex shrink-0 items-center rounded-full px-1.5 py-0.5 text-[10px] font-medium",
  {
    variants: {
      level: {
        normal: "bg-info/10 text-info",
        warning: "bg-warning/14 text-warning",
        critical: "bg-destructive/12 text-destructive",
      },
    },
    defaultVariants: { level: "normal" },
  },
);

export const assistantOverviewQuotaFillVariants = cva(
  "h-full rounded-full transition-[width] duration-(--ui-duration-normal)",
  {
    variants: {
      level: {
        normal: "bg-palette-blue",
        warning: "bg-warning",
        critical: "bg-destructive",
      },
    },
    defaultVariants: { level: "normal" },
  },
);

export const assistantOverviewDeltaBadgeVariants = cva(
  "font-mono text-[11px] font-medium tabular-nums",
  {
    variants: {
      tone: {
        positive: "text-success",
        negative: "text-destructive",
        neutral: "text-muted-foreground",
      },
    },
    defaultVariants: { tone: "neutral" },
  },
);

export const assistantOverviewRowButtonClass =
  "box-border flex h-8 w-full cursor-pointer appearance-none items-center justify-between gap-2 rounded-lg border-0 bg-transparent px-1.5 text-left transition-colors duration-(--ui-duration-fast) outline-none hover:bg-foreground/[0.035] dark:hover:bg-white/[0.06] focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring";
