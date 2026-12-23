import { cva } from "class-variance-authority";

export const evalsRootVariants = cva(
  "@container relative box-border flex w-full min-w-0 flex-col bg-card text-sm text-foreground antialiased",
  {
    variants: {
      inShell: {
        true: "h-full min-h-0 bg-card",
        false:
          "min-h-[680px] overflow-hidden rounded-2xl bg-card shadow-[0_0_0_0.5px_var(--ui-border)]",
      },
    },
    defaultVariants: { inShell: false },
  },
);

export const evalsDeltaBadgeVariants = cva(
  "inline-flex shrink-0 items-center gap-0.5 rounded-[5px] px-1.5 py-0.5 font-mono text-[10.5px] font-medium leading-none tabular-nums",
  {
    variants: {
      direction: {
        up: "bg-success/12 text-success",
        down: "bg-destructive/12 text-destructive",
        flat: "bg-secondary text-muted-foreground",
      },
    },
    defaultVariants: { direction: "flat" },
  },
);

export const evalsVersionBarCardVariants = cva(
  "box-border flex min-w-0 cursor-pointer appearance-none flex-col justify-between gap-2 rounded-lg border-0 p-2.5 text-left transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
  {
    variants: {
      selected: {
        true: "bg-secondary/75 text-foreground shadow-[0_0_0_1px_var(--ui-ring)]",
        false:
          "bg-card text-foreground shadow-[0_0_0_0.5px_var(--ui-border)] hover:bg-secondary/45",
      },
    },
    defaultVariants: { selected: false },
  },
);

export const evalsDiffLineVariants = cva(
  "grid grid-cols-[2rem_2rem_1rem_minmax(0,1fr)] items-start gap-2 px-3 py-1 font-mono text-[11.5px] leading-relaxed",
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
  "inline-flex shrink-0 items-center gap-1 rounded-[5px] px-1.5 py-0.5 text-[10.5px] font-medium leading-none",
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
  "inline-flex shrink-0 items-center gap-1 rounded-[5px] px-1.5 py-0.5 text-[10.5px] font-medium leading-none",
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
  "box-border inline-flex h-6 cursor-pointer appearance-none items-center gap-1.5 rounded-md border-0 px-2 text-[11.5px] font-medium transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
  {
    variants: {
      active: {
        true: "bg-card text-foreground shadow-[0_0_0_0.5px_var(--ui-border)]",
        false: "bg-transparent text-muted-foreground hover:text-foreground",
      },
    },
    defaultVariants: { active: false },
  },
);

export const evalsReviewBtnVariants = cva(
  "box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1 rounded-md border-0 px-2 text-[11px] font-medium transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
  {
    variants: {
      intent: {
        accept:
          "bg-card text-foreground shadow-[0_0_0_0.5px_var(--ui-border)] hover:bg-secondary/60",
        acceptActive: "bg-success/14 text-success",
        revert:
          "bg-card text-foreground shadow-[0_0_0_0.5px_var(--ui-border)] hover:bg-secondary/60",
        revertActive: "bg-destructive/14 text-destructive",
      },
    },
    defaultVariants: { intent: "accept" },
  },
);

export const evalsHeaderClass =
  "sticky top-0 z-(--ui-z-sticky) box-border flex min-h-10 shrink-0 flex-wrap items-center justify-between gap-2 border-b border-border/60 bg-card px-4 py-1.5";

export const evalsScrollClass =
  "flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto bg-card p-4 outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring @[640px]:p-5";

export const evalsCardClass =
  "box-border flex min-w-0 flex-col gap-3.5 rounded-xl bg-card p-4 shadow-[0_0_0_0.5px_var(--ui-border)]";

export const evalsSelectClass =
  "box-border h-7 min-w-[120px] cursor-pointer rounded-md border-0 bg-card px-2 text-xs font-medium text-foreground shadow-[0_0_0_0.5px_var(--ui-border)] transition-colors duration-(--ui-duration-fast) outline-none hover:bg-secondary/60 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none";

export const evalsPrimaryBtnClass =
  "box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-md border-0 bg-primary px-2.5 text-xs font-medium text-primary-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-primary/90 disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none";

export const evalsActionBtnClass =
  "box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1 rounded-md border-0 bg-card px-2 text-[11px] font-medium text-foreground shadow-[0_0_0_0.5px_var(--ui-border)] transition-colors duration-(--ui-duration-fast) outline-none hover:bg-secondary/60 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none";
