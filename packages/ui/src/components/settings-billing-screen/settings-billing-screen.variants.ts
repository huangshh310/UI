import { cva } from "class-variance-authority";

export const settingsBillingRootVariants = cva(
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

export const settingsBillingNavItemVariants = cva(
  "box-border flex w-full cursor-pointer appearance-none items-center justify-between gap-2 rounded-lg border px-2.5 py-2 text-left text-xs font-medium transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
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

export const settingsBillingCycleBtnVariants = cva(
  "box-border inline-flex cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
  {
    variants: {
      active: {
        true: "border-border bg-card text-foreground",
        false:
          "border-transparent bg-transparent text-muted-foreground hover:bg-accent hover:text-foreground",
      },
    },
    defaultVariants: { active: false },
  },
);

export const settingsBillingPlanCardVariants = cva(
  "box-border flex min-w-0 flex-col justify-between gap-4 rounded-xl border p-4 transition-colors duration-(--ui-duration-fast)",
  {
    variants: {
      selected: {
        true: "border-ring/50 bg-secondary",
        false: "border-border bg-background",
      },
    },
    defaultVariants: { selected: false },
  },
);

export const settingsBillingSwitchTrackVariants = cva(
  "relative box-border inline-flex h-5 w-9 shrink-0 cursor-pointer appearance-none items-center rounded-full border p-0.5 transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
  {
    variants: {
      checked: {
        true: "border-transparent bg-primary",
        false: "border-border bg-muted",
      },
    },
    defaultVariants: { checked: false },
  },
);

export const settingsBillingSwitchThumbVariants = cva(
  "pointer-events-none block size-3.5 rounded-full bg-background transition-transform duration-(--ui-duration-fast)",
  {
    variants: {
      checked: {
        true: "translate-x-4",
        false: "translate-x-0",
      },
    },
    defaultVariants: { checked: false },
  },
);

export const settingsBillingBadgeVariants = cva(
  "inline-flex shrink-0 items-center rounded-full px-2 py-0.5 text-[11px] font-medium",
  {
    variants: {
      tone: {
        success: "bg-success/12 text-success",
        warning: "bg-warning/14 text-warning",
        destructive: "bg-destructive/12 text-destructive",
        muted: "bg-muted text-muted-foreground",
      },
    },
    defaultVariants: { tone: "muted" },
  },
);

export const settingsBillingQuotaFillVariants = cva(
  "h-full rounded-full transition-all duration-(--ui-duration-fast)",
  {
    variants: {
      tone: {
        default: "bg-primary",
        warning: "bg-warning",
        destructive: "bg-destructive",
      },
    },
    defaultVariants: { tone: "default" },
  },
);

export const settingsBillingScrollClass =
  "flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto p-4 outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring @[640px]:p-6";

export const settingsBillingCardClass =
  "box-border flex min-w-0 flex-col gap-4 rounded-2xl border border-border bg-card p-4 @[640px]:p-5";

export const settingsBillingDangerCardClass =
  "box-border flex min-w-0 flex-col gap-4 rounded-2xl border border-destructive bg-card p-4 @[640px]:p-5";

export const settingsBillingInputClass =
  "box-border h-9 w-full rounded-lg border border-border shadow-xs bg-background px-3 text-xs text-foreground outline-none placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";

export const settingsBillingPrimaryBtnClass =
  "box-border inline-flex h-8 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-lg border-0 bg-primary px-3 text-xs font-medium text-primary-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50";

export const settingsBillingSecondaryBtnClass =
  "box-border inline-flex h-8 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-lg border border-border bg-card px-3 text-xs font-medium text-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-accent focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50";

export const settingsBillingDangerGhostBtnClass =
  "box-border inline-flex h-8 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-lg border border-border bg-card px-3 text-xs font-medium text-destructive transition-colors duration-(--ui-duration-fast) outline-none hover:bg-destructive/12 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50";

export const settingsBillingDangerSolidBtnClass =
  "box-border inline-flex h-9 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-lg border-0 bg-destructive px-3.5 text-xs font-medium text-destructive-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-destructive/90 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50";
