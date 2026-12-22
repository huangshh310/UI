import { cva } from "class-variance-authority";

export const integrationsRootVariants = cva(
  "@container relative box-border flex w-full min-w-0 flex-col bg-background text-sm text-foreground antialiased",
  {
    variants: {
      inShell: {
        true: "min-h-full bg-card",
        false: "min-h-[640px] overflow-hidden rounded-2xl border border-border",
      },
    },
    defaultVariants: { inShell: false },
  },
);

export const integrationsScrollClass =
  "flex min-h-0 flex-1 flex-col overflow-y-auto outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring";

export const integrationsStickyBarClass =
  "sticky top-0 z-(--ui-z-sticky) flex flex-col gap-3 border-b border-border bg-card px-4 py-4 @[640px]:px-6";

export const integrationsCategoryPillVariants = cva(
  "box-border inline-flex cursor-pointer appearance-none items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
  {
    variants: {
      active: {
        true: "border-border bg-secondary shadow-xs text-foreground",
        false: "border-border bg-card text-muted-foreground hover:bg-accent hover:text-foreground",
      },
    },
    defaultVariants: { active: false },
  },
);

export const integrationsStatusBadgeVariants = cva(
  "inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium",
  {
    variants: {
      status: {
        connected: "bg-success/12 text-success",
        disconnected: "bg-muted text-muted-foreground",
        attention: "bg-warning/14 text-warning",
      },
    },
    defaultVariants: { status: "disconnected" },
  },
);

export const integrationsToneVariants = cva(
  "inline-flex size-10 shrink-0 items-center justify-center rounded-xl font-mono text-xs font-semibold",
  {
    variants: {
      tone: {
        primary: "bg-info/12 text-info",
        info: "bg-info/12 text-info",
        success: "bg-success/12 text-success",
        warning: "bg-warning/14 text-warning",
        signal: "bg-info/12 text-info",
        neutral: "bg-muted text-muted-foreground",
      },
    },
    defaultVariants: { tone: "primary" },
  },
);

export const integrationsCardClass =
  "box-border flex min-w-0 flex-col gap-3 rounded-2xl border border-border bg-card p-4 transition-colors duration-(--ui-duration-fast) hover:shadow-xs";

export const integrationsPrimaryBtnClass =
  "box-border inline-flex h-8 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-lg border-0 bg-primary px-3 text-xs font-medium text-primary-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";

export const integrationsSecondaryBtnClass =
  "box-border inline-flex h-8 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-lg border border-border bg-card px-2.5 text-xs font-medium text-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-accent focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";

export const integrationsDangerBtnClass =
  "box-border inline-flex h-8 cursor-pointer appearance-none items-center justify-center gap-1 rounded-lg border border-border bg-card px-2.5 text-xs font-medium text-destructive transition-colors duration-(--ui-duration-fast) outline-none hover:border-destructive/40 hover:bg-destructive/12 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";
