import { cva } from "class-variance-authority";

export const accountsRootVariants = cva(
  "@container relative box-border flex w-full min-w-0 flex-col bg-background text-sm text-foreground antialiased",
  {
    variants: {
      inShell: {
        true: "min-h-full bg-card",
        false: "min-h-[680px] overflow-hidden rounded-2xl border border-border",
      },
    },
    defaultVariants: { inShell: false },
  },
);

export const accountsScrollAreaClass =
  "flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto p-4 outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring @[640px]:p-6";

export const accountsTableScrollClass =
  "w-full overflow-x-auto rounded-2xl border border-border bg-card outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring";

export const accountsFitFilterButtonVariants = cva(
  "box-border cursor-pointer appearance-none rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
  {
    variants: {
      active: {
        true: "border-border bg-secondary shadow-xs text-foreground",
        false:
          "border-transparent bg-transparent text-muted-foreground hover:bg-accent hover:text-foreground",
      },
    },
    defaultVariants: { active: false },
  },
);

export const accountsSignalBadgeVariants = cva(
  "inline-flex max-w-full items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium",
  {
    variants: {
      tone: {
        primary: "bg-info/12 text-info",
        success: "bg-success/12 text-success",
        warning: "bg-warning/14 text-warning",
        muted: "bg-muted text-muted-foreground",
      },
    },
    defaultVariants: { tone: "primary" },
  },
);

export const accountsGrowthToneVariants = cva(
  "inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 font-mono text-[11px] font-medium",
  {
    variants: {
      trend: {
        up: "bg-success/12 text-success",
        down: "bg-destructive/12 text-destructive",
        flat: "bg-muted text-muted-foreground",
      },
    },
    defaultVariants: { trend: "flat" },
  },
);

export const accountsFitFillVariants = cva(
  "h-full rounded-full transition-[width] duration-(--ui-duration-normal)",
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
  "inline-flex shrink-0 items-center rounded-full px-2 py-0.5 text-[11px] font-medium",
  {
    variants: {
      tier: {
        high: "bg-success/12 text-success",
        medium: "bg-info/12 text-info",
        low: "bg-warning/14 text-warning",
      },
    },
    defaultVariants: { tier: "medium" },
  },
);

export const accountsSaveButtonVariants = cva(
  "box-border inline-flex h-8 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
  {
    variants: {
      saved: {
        true: "border-info/25 bg-info/12 text-info hover:bg-info/18",
        false: "border-border bg-card text-foreground hover:bg-accent",
      },
    },
    defaultVariants: { saved: false },
  },
);

export const accountsRowVariants = cva(
  "border-b border-border transition-colors duration-(--ui-duration-fast) last:border-b-0",
  {
    variants: {
      selected: {
        true: "bg-accent/70",
        false: "hover:bg-accent/40",
      },
    },
    defaultVariants: { selected: false },
  },
);

export const accountsSelectClass =
  "box-border h-9 cursor-pointer rounded-xl border border-border shadow-xs bg-card px-3 text-xs font-medium text-foreground outline-none transition-colors duration-(--ui-duration-fast) focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";

export const accountsPrimaryButtonClass =
  "box-border inline-flex h-8 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-lg border-0 bg-primary px-3 text-xs font-medium text-primary-foreground no-underline transition-colors duration-(--ui-duration-fast) outline-none hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";

export const accountsDetailPanelClass =
  "box-border flex w-full flex-col gap-4 rounded-2xl border border-border bg-card p-4 @[980px]:w-92 @[980px]:shrink-0";
