import { cva } from "class-variance-authority";

export const accountsRootVariants = cva(
  "@container relative box-border flex w-full min-w-0 flex-col overflow-hidden bg-card text-sm text-foreground antialiased",
  {
    variants: {
      inShell: {
        true: "h-full min-h-0 bg-card",
        false: "min-h-[680px] rounded-2xl shadow-[0_0_0_0.5px_var(--ui-border)]",
      },
    },
    defaultVariants: { inShell: false },
  },
);

export const accountsScrollAreaClass =
  "flex min-h-0 flex-1 flex-col overflow-hidden bg-card outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring";

export const accountsTableScrollClass =
  "min-h-0 w-full flex-1 overflow-auto bg-card outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring";

export const accountsMonogramVariants = cva(
  "inline-flex shrink-0 items-center justify-center rounded-[6px] font-mono font-semibold leading-none",
  {
    variants: {
      tone: {
        neutral: "bg-secondary text-foreground",
        primary: "bg-info/14 text-info",
        success: "bg-success/14 text-success",
        warning: "bg-warning/16 text-warning",
        destructive: "bg-destructive/12 text-destructive",
      },
      size: {
        sm: "size-7 text-[11px]",
        md: "size-8 text-xs",
      },
    },
    defaultVariants: { tone: "neutral", size: "sm" },
  },
);

export const accountsFitFilterButtonVariants = cva(
  "box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center gap-1 rounded-md border-0 px-2 text-xs font-medium transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring motion-reduce:transition-none",
  {
    variants: {
      active: {
        true: "bg-secondary/85 text-foreground shadow-[0_0_0_0.5px_var(--ui-border)]",
        false: "bg-transparent text-muted-foreground hover:bg-secondary/50 hover:text-foreground",
      },
    },
    defaultVariants: { active: false },
  },
);

export const accountsSignalBadgeVariants = cva(
  "box-border inline-flex max-w-full items-center gap-1 rounded-[5px] px-1.5 py-0.5 text-[11px] font-medium leading-tight",
  {
    variants: {
      tone: {
        primary: "bg-info/12 text-info",
        success: "bg-success/12 text-success",
        warning: "bg-warning/15 text-warning",
        muted: "bg-secondary text-muted-foreground",
      },
    },
    defaultVariants: { tone: "primary" },
  },
);

export const accountsGrowthToneVariants = cva(
  "inline-flex items-center gap-0.5 rounded-[5px] px-1.5 py-0.5 font-mono text-[11px] font-medium tabular-nums",
  {
    variants: {
      trend: {
        up: "bg-success/10 text-success",
        down: "bg-destructive/10 text-destructive",
        flat: "bg-secondary text-muted-foreground",
      },
    },
    defaultVariants: { trend: "flat" },
  },
);

export const accountsFitFillVariants = cva(
  "h-full rounded-full transition-[width] duration-(--ui-duration-normal) motion-reduce:transition-none",
  {
    variants: {
      tier: {
        high: "bg-success",
        medium: "bg-primary",
        low: "bg-warning",
      },
    },
    defaultVariants: { tier: "medium" },
  },
);

export const accountsFitTierBadgeVariants = cva(
  "inline-flex shrink-0 items-center rounded-[5px] px-1.5 py-0.5 text-[11px] font-medium leading-tight",
  {
    variants: {
      tier: {
        high: "bg-success/12 text-success",
        medium: "bg-info/12 text-info",
        low: "bg-warning/15 text-warning",
      },
    },
    defaultVariants: { tier: "medium" },
  },
);

export const accountsSaveButtonVariants = cva(
  "box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1 rounded-md border-0 px-2 text-xs font-medium no-underline transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring motion-reduce:transition-none",
  {
    variants: {
      saved: {
        true: "bg-info/12 text-info shadow-[0_0_0_0.5px_var(--ui-info)] hover:bg-info/18",
        false:
          "bg-card text-muted-foreground shadow-[0_0_0_0.5px_var(--ui-border)] hover:bg-secondary/60 hover:text-foreground",
      },
    },
    defaultVariants: { saved: false },
  },
);

export const accountsRowVariants = cva(
  "border-b border-border/50 transition-colors duration-(--ui-duration-fast) motion-reduce:transition-none",
  {
    variants: {
      selected: {
        true: "bg-secondary/45",
        false: "bg-card hover:bg-secondary/25",
      },
    },
    defaultVariants: { selected: false },
  },
);

export const accountsSearchInputClass =
  "box-border flex h-7 min-w-44 items-center gap-1.5 rounded-md bg-secondary/45 px-2 shadow-[0_0_0_0.5px_var(--ui-border)] transition-colors duration-(--ui-duration-fast) focus-within:bg-card focus-within:ring-2 focus-within:ring-ring/25 motion-reduce:transition-none @[640px]:w-56";

export const accountsSelectClass =
  "box-border h-7 cursor-pointer rounded-md border-0 bg-card px-2 text-xs font-medium text-foreground shadow-[0_0_0_0.5px_var(--ui-border)] outline-none transition-colors duration-(--ui-duration-fast) hover:bg-secondary/45 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring motion-reduce:transition-none";

export const accountsPrimaryButtonClass =
  "box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1 rounded-md border-0 bg-primary px-2.5 text-xs font-medium text-primary-foreground no-underline transition-colors duration-(--ui-duration-fast) outline-none hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring motion-reduce:transition-none";

export const accountsDetailPanelClass =
  "box-border flex min-h-0 w-full flex-col overflow-y-auto border-t border-border/60 bg-card outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring @[980px]:w-88 @[980px]:shrink-0 @[980px]:border-t-0 @[980px]:border-l @[980px]:border-border/60";
