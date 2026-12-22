import { cva } from "class-variance-authority";

export const agentActivityRootVariants = cva(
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

export const agentActivityFilterChipVariants = cva(
  "box-border inline-flex h-8 shrink-0 cursor-pointer appearance-none items-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
  {
    variants: {
      active: {
        true: "border-transparent bg-primary text-primary-foreground shadow-xs",
        false: "border-border bg-background text-foreground hover:bg-accent",
      },
    },
    defaultVariants: { active: false },
  },
);

export const agentActivityApprovalBadgeVariants = cva(
  "inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium leading-none",
  {
    variants: {
      mode: {
        auto: "bg-secondary text-foreground",
        approved: "bg-success/12 text-success",
        policy: "bg-warning/14 text-warning",
      },
    },
    defaultVariants: { mode: "auto" },
  },
);

export const agentActivityNodeDotVariants = cva("mt-1.5 size-2.5 shrink-0 rounded-full border-2", {
  variants: {
    state: {
      active: "border-border bg-card shadow-xs ring-1 ring-ring/40",
      undoable: "border-warning bg-warning/14",
      undone: "border-border bg-muted",
    },
  },
  defaultVariants: { state: "active" },
});

export const agentActivityHeaderClass =
  "box-border flex flex-col gap-3.5 border-b border-border bg-card px-4 py-4 @[640px]:px-6 @[640px]:py-5";

export const agentActivityScrollClass =
  "flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto p-4 outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring @[640px]:p-6";

export const agentActivityGroupCardClass =
  "box-border flex min-w-0 flex-col gap-3 rounded-2xl border border-border bg-card p-4 @[640px]:p-5";

export const agentActivityInputClass =
  "box-border h-9 w-full rounded-lg border border-border shadow-xs bg-background px-3 text-xs text-foreground outline-none placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring";

export const agentActivityUndoBtnClass =
  "box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1 rounded-md border border-warning bg-warning/14 px-2.5 text-[11px] font-medium text-warning transition-colors duration-(--ui-duration-fast) outline-none hover:bg-accent focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none";

export const agentActivityUndoneBadgeClass =
  "inline-flex h-7 shrink-0 items-center gap-1 rounded-md border border-border bg-muted px-2.5 text-[11px] font-medium text-muted-foreground";
