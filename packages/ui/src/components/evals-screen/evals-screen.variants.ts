import { cva } from "class-variance-authority";

export const evalsRootVariants = cva(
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

export const evalsDeltaBadgeVariants = cva(
  "inline-flex shrink-0 items-center gap-0.5 rounded-full px-2 py-0.5 font-mono text-[11px] font-medium tabular-nums",
  {
    variants: {
      direction: {
        up: "bg-success/12 text-success",
        down: "bg-destructive/12 text-destructive",
        flat: "bg-muted text-muted-foreground",
      },
    },
    defaultVariants: { direction: "flat" },
  },
);

export const evalsVersionBarCardVariants = cva(
  "box-border flex min-w-0 flex-1 cursor-pointer appearance-none flex-col justify-between gap-2 rounded-xl border p-3 text-left transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
  {
    variants: {
      selected: {
        true: "border-border bg-secondary text-foreground shadow-xs",
        false: "border-border bg-background text-foreground hover:bg-accent",
      },
    },
    defaultVariants: { selected: false },
  },
);

export const evalsDiffLineVariants = cva(
  "grid grid-cols-[2.25rem_2.25rem_1.25rem_minmax(0,1fr)] items-start gap-2 px-3 py-1 font-mono text-xs leading-relaxed",
  {
    variants: {
      type: {
        context: "bg-transparent text-muted-foreground",
        added: "bg-success/12 text-success",
        removed: "bg-destructive/12 text-destructive",
      },
    },
    defaultVariants: { type: "context" },
  },
);

export const evalsReviewBadgeVariants = cva(
  "inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium",
  {
    variants: {
      status: {
        pending: "bg-warning/14 text-warning",
        accepted: "bg-success/12 text-success",
        reverted: "bg-destructive/12 text-destructive",
      },
    },
    defaultVariants: { status: "pending" },
  },
);

export const evalsCaseStatusBadgeVariants = cva(
  "inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium",
  {
    variants: {
      status: {
        passed: "bg-success/12 text-success",
        failed: "bg-destructive/12 text-destructive",
        pending: "bg-warning/14 text-warning",
      },
    },
    defaultVariants: { status: "pending" },
  },
);

export const evalsFilterTabVariants = cva(
  "box-border inline-flex cursor-pointer appearance-none items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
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

export const evalsReviewBtnVariants = cva(
  "box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1 rounded-md border px-2.5 text-[11px] font-medium transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
  {
    variants: {
      intent: {
        accept: "border-border bg-card text-foreground hover:bg-accent",
        acceptActive: "border-success bg-success/12 text-success",
        revert: "border-border bg-card text-foreground hover:bg-accent",
        revertActive: "border-destructive bg-destructive/12 text-destructive",
      },
    },
    defaultVariants: { intent: "accept" },
  },
);

export const evalsHeaderClass =
  "box-border flex flex-col gap-4 border-b border-border bg-card px-4 py-4 @[640px]:px-6 @[640px]:py-5";

export const evalsScrollClass =
  "flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto p-4 outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring @[640px]:p-6";

export const evalsCardClass =
  "box-border flex min-w-0 flex-col gap-4 rounded-2xl border border-border bg-card p-4 @[640px]:p-5";

export const evalsSelectClass =
  "box-border h-9 min-w-[144px] cursor-pointer rounded-lg border border-border shadow-xs bg-background px-2.5 text-xs font-medium text-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-accent focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";

export const evalsPrimaryBtnClass =
  "box-border inline-flex h-9 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-lg border-0 bg-primary px-3.5 text-xs font-medium text-primary-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";

export const evalsActionBtnClass =
  "box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1 rounded-md border border-border bg-card px-2.5 text-[11px] font-medium text-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-accent focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";
