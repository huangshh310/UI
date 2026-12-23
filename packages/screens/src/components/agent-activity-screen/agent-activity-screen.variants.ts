import { cva } from "class-variance-authority";

export const agentActivityRootVariants = cva(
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

export const agentActivityFilterChipVariants = cva(
  "box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center gap-1.5 rounded-lg border-0 px-2.5 text-[11.5px] font-medium transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
  {
    variants: {
      active: {
        true: "bg-primary text-primary-foreground",
        false:
          "bg-card text-foreground shadow-[0_0_0_0.5px_var(--ui-border)] hover:bg-secondary/60",
      },
    },
    defaultVariants: { active: false },
  },
);

export const agentActivityApprovalBadgeVariants = cva(
  "inline-flex shrink-0 items-center gap-1 rounded-[5px] px-1.5 py-0.5 text-[10px] font-medium leading-none",
  {
    variants: {
      mode: {
        auto: "bg-info/12 text-info",
        approved: "bg-success/12 text-success",
        policy: "bg-warning/14 text-warning",
      },
    },
    defaultVariants: { mode: "auto" },
  },
);

export const agentActivityNodeDotVariants = cva(
  "mt-1.5 size-2 shrink-0 rounded-full ring-2 ring-card",
  {
    variants: {
      state: {
        active: "bg-signal",
        undoable: "bg-warning",
        undone: "bg-border-strong",
      },
    },
    defaultVariants: { state: "active" },
  },
);

export const agentActivityHeaderClass = "box-border flex shrink-0 flex-col bg-card";

export const agentActivityScrollClass =
  "flex min-h-0 flex-1 flex-col overflow-y-auto bg-card outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring";

export const agentActivityGroupCardClass = "box-border flex min-w-0 flex-col bg-card";

export const agentActivityInputClass =
  "box-border h-7 w-full rounded-lg border-0 bg-card px-2.5 text-[11.5px] text-foreground shadow-[0_0_0_0.5px_var(--ui-border)] outline-none placeholder:text-muted-foreground transition-colors duration-(--ui-duration-fast) focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring";

export const agentActivityUndoBtnClass =
  "box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1 rounded-lg border-0 bg-card px-2.5 text-[11px] font-medium text-foreground shadow-[0_0_0_0.5px_var(--ui-border)] transition-colors duration-(--ui-duration-fast) outline-none hover:bg-secondary/60 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none";

export const agentActivityUndoneBadgeClass =
  "inline-flex h-6 shrink-0 items-center gap-1 rounded-[5px] bg-secondary/80 px-2 text-[10.5px] font-medium text-muted-foreground";
