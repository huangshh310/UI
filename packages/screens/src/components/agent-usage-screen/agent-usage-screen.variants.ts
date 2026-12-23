import { cva } from "class-variance-authority";

export const agentUsageRootVariants = cva(
  "@container relative box-border flex w-full min-w-0 flex-col overflow-hidden bg-card text-sm text-foreground antialiased",
  {
    variants: {
      inShell: {
        true: "h-full min-h-0 bg-card",
        false: "min-h-[680px] rounded-2xl bg-card shadow-[0_0_0_0.5px_var(--ui-border)]",
      },
    },
    defaultVariants: { inShell: false },
  },
);

export const agentUsageForecastBannerVariants = cva(
  "box-border flex flex-col justify-between gap-2.5 rounded-xl border-0 px-3.5 py-2.5 @[720px]:flex-row @[720px]:items-center",
  {
    variants: {
      health: {
        healthy: "bg-success/8 text-foreground shadow-[0_0_0_0.5px_var(--ui-border)]",
        tight: "bg-warning/10 text-foreground shadow-[0_0_0_0.5px_var(--ui-border)]",
        over: "bg-destructive/8 text-foreground shadow-[0_0_0_0.5px_var(--ui-border)]",
      },
    },
    defaultVariants: { health: "healthy" },
  },
);

export const agentUsageForecastBadgeVariants = cva(
  "inline-flex shrink-0 items-center rounded-[5px] px-1.5 py-0.5 text-[10.5px] font-semibold leading-none",
  {
    variants: {
      health: {
        healthy: "bg-success/14 text-success",
        tight: "bg-warning/18 text-warning",
        over: "bg-destructive/14 text-destructive",
      },
    },
    defaultVariants: { health: "healthy" },
  },
);

export const agentUsageTabBtnVariants = cva(
  "box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-md border-0 px-2.5 text-xs font-medium transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
  {
    variants: {
      active: {
        true: "bg-primary text-primary-foreground",
        false:
          "bg-card text-muted-foreground shadow-[0_0_0_0.5px_var(--ui-border)] hover:bg-secondary/60 hover:text-foreground",
      },
    },
    defaultVariants: { active: false },
  },
);

export const agentUsageToneDotVariants = cva("inline-block size-2 shrink-0 rounded-full", {
  variants: {
    tone: {
      primary: "bg-primary",
      success: "bg-success",
      warning: "bg-warning",
      destructive: "bg-destructive",
      info: "bg-info",
    },
  },
  defaultVariants: { tone: "primary" },
});

export const agentUsageBarFillVariants = cva(
  "h-full rounded-full transition-[width] duration-(--ui-duration-fast) motion-reduce:transition-none",
  {
    variants: {
      tone: {
        primary: "bg-primary",
        success: "bg-success",
        warning: "bg-warning",
        destructive: "bg-destructive",
        info: "bg-info",
      },
    },
    defaultVariants: { tone: "primary" },
  },
);

export const agentUsageRowVariants = cva(
  "border-b border-border/50 transition-colors duration-(--ui-duration-fast) last:border-b-0",
  {
    variants: {
      selected: {
        true: "bg-secondary/60",
        false: "bg-transparent hover:bg-secondary/35",
      },
    },
    defaultVariants: { selected: false },
  },
);

export const agentUsageDayPillVariants = cva(
  "box-border cursor-pointer appearance-none rounded-[5px] border-0 px-2 py-0.5 font-mono text-[11px] font-medium tabular-nums transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring motion-reduce:transition-none",
  {
    variants: {
      active: {
        true: "bg-primary text-primary-foreground",
        false:
          "bg-card text-muted-foreground shadow-[0_0_0_0.5px_var(--ui-border)] hover:bg-secondary/60 hover:text-foreground",
      },
    },
    defaultVariants: { active: false },
  },
);

export const agentUsageHeaderClass =
  "box-border flex min-h-10 shrink-0 flex-wrap items-center justify-between gap-2 border-b border-border/60 bg-card px-4 py-1.5";

export const agentUsageScrollClass =
  "flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto bg-card p-4 outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring @[640px]:px-5 @[640px]:py-4";

export const agentUsageCardClass =
  "box-border flex min-w-0 flex-col gap-3.5 rounded-xl bg-card p-4 shadow-[0_0_0_0.5px_var(--ui-border)]";

export const agentUsagePrimaryBtnClass =
  "box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-lg border-0 bg-primary px-2.5 text-xs font-medium text-primary-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:bg-secondary disabled:text-muted-foreground motion-reduce:transition-none";

export const agentUsageSecondaryBtnClass =
  "box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-lg border-0 bg-card px-2.5 text-xs font-medium text-foreground shadow-[0_0_0_0.5px_var(--ui-border)] transition-colors duration-(--ui-duration-fast) outline-none hover:bg-secondary/60 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none";

export const agentUsageInputClass =
  "box-border h-8 w-full rounded-lg border-0 bg-card px-2.5 font-mono text-xs text-foreground tabular-nums shadow-[0_0_0_0.5px_var(--ui-border)] outline-none placeholder:text-muted-foreground focus-visible:shadow-[0_0_0_1px_var(--ui-ring)]";

export const agentUsageDialogBackdropClass =
  "absolute inset-0 z-(--ui-z-modal) flex items-center justify-center bg-foreground/30 p-4";

export const agentUsageDialogClass =
  "relative m-0 box-border flex w-full max-w-md flex-col gap-4 rounded-2xl border-0 bg-card p-5 text-foreground shadow-lg ring-1 ring-border/60";
