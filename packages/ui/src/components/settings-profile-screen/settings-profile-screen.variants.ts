import { cva } from "class-variance-authority";

export const settingsProfileRootVariants = cva(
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

export const settingsProfileNavItemVariants = cva(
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

export const settingsProfileSegmentBtnVariants = cva(
  "box-border inline-flex flex-1 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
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

export const settingsProfileBadgeVariants = cva(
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

export const settingsProfileScrollClass =
  "flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto p-4 outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring @[640px]:p-6";

export const settingsProfileCardClass =
  "box-border flex min-w-0 flex-col gap-4 rounded-2xl border border-border bg-card p-4 @[640px]:p-5";

export const settingsProfileRowClass =
  "grid grid-cols-1 items-start gap-2 border-t border-border pt-4 first:border-t-0 first:pt-0 @[600px]:grid-cols-[200px_minmax(0,1fr)] @[600px]:gap-4";

export const settingsProfileInputClass =
  "box-border h-9 w-full rounded-lg border border-border shadow-xs bg-background px-3 text-xs text-foreground outline-none placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";

export const settingsProfileSelectClass =
  "box-border h-9 w-full rounded-lg border border-border shadow-xs bg-background px-3 text-xs text-foreground outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";

export const settingsProfileTextareaClass =
  "box-border min-h-28 w-full resize-y rounded-xl border border-border shadow-xs bg-background p-3 text-xs leading-relaxed text-foreground outline-none placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";

export const settingsProfilePrimaryBtnClass =
  "box-border inline-flex h-9 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-lg border-0 bg-primary px-3.5 text-xs font-medium text-primary-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50";
