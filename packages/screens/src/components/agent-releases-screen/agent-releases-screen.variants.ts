import { cva } from "class-variance-authority";

export const agentReleasesRootVariants = cva(
  "@container relative box-border flex w-full min-w-0 flex-col overflow-hidden bg-card text-sm text-foreground antialiased",
  {
    variants: {
      inShell: {
        false: "h-[820px] min-h-[680px] rounded-2xl bg-card shadow-[0_0_0_0.5px_var(--ui-border)]",
        true: "h-full min-h-0 bg-card",
      },
    },
    defaultVariants: { inShell: false },
  },
);

export const agentReleasesStatusBadgeVariants = cva(
  "inline-flex shrink-0 items-center gap-1 rounded-[5px] px-1.5 py-0.5 text-[10.5px] font-medium leading-none",
  {
    variants: {
      status: {
        canary: "bg-info/12 text-info",
        rolling: "bg-warning/14 text-warning",
        promoted: "bg-success/12 text-success",
        rolled_back: "bg-destructive/12 text-destructive",
        blocked: "bg-destructive/12 text-destructive",
      },
    },
    defaultVariants: { status: "canary" },
  },
);

export const agentReleasesVersionChipVariants = cva(
  "box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center gap-1.5 rounded-lg border-0 px-2.5 text-[11.5px] font-medium transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
  {
    variants: {
      selected: {
        false:
          "bg-card text-foreground shadow-[0_0_0_0.5px_var(--ui-border)] hover:bg-secondary/60",
        true: "bg-card text-foreground shadow-[0_0_0_1px_var(--ui-signal)]",
      },
    },
    defaultVariants: { selected: false },
  },
);

export const agentReleasesStageNodeVariants = cva(
  "inline-flex size-6 shrink-0 items-center justify-center rounded-full border-0 font-mono text-[10.5px] font-semibold tabular-nums transition-colors duration-(--ui-duration-fast) motion-reduce:transition-none",
  {
    variants: {
      state: {
        completed: "bg-success/12 text-success",
        active: "bg-primary text-primary-foreground",
        pending: "bg-secondary text-muted-foreground shadow-[0_0_0_0.5px_var(--ui-border)]",
        rolled_back: "bg-destructive/12 text-destructive",
      },
    },
    defaultVariants: { state: "pending" },
  },
);

export const agentReleasesDeltaBadgeVariants = cva(
  "inline-flex shrink-0 items-center gap-0.5 rounded-[5px] px-1.5 py-0.5 font-mono text-[10px] font-medium leading-none tabular-nums",
  {
    variants: {
      tone: {
        improved: "bg-success/12 text-success",
        regressed: "bg-destructive/12 text-destructive",
        neutral: "bg-secondary/80 text-muted-foreground",
      },
    },
    defaultVariants: { tone: "neutral" },
  },
);

export const agentReleasesGateStatusVariants = cva(
  "inline-flex shrink-0 items-center gap-1 rounded-[5px] px-1.5 py-0.5 text-[10px] font-medium leading-none",
  {
    variants: {
      status: {
        passed: "bg-success/12 text-success",
        blocked: "bg-destructive/12 text-destructive",
        overridden: "bg-warning/14 text-warning",
        rechecking: "bg-info/12 text-info",
      },
    },
    defaultVariants: { status: "passed" },
  },
);

export const agentReleasesGateCardVariants = cva(
  "box-border flex flex-col gap-2 rounded-xl border-0 bg-card p-3 transition-colors duration-(--ui-duration-fast) motion-reduce:transition-none",
  {
    variants: {
      status: {
        passed: "shadow-[0_0_0_0.5px_var(--ui-border)]",
        blocked: "shadow-[0_0_0_0.5px_var(--ui-border),inset_2px_0_0_0_var(--ui-destructive)]",
        overridden: "shadow-[0_0_0_0.5px_var(--ui-border),inset_2px_0_0_0_var(--ui-warning)]",
        rechecking: "shadow-[0_0_0_0.5px_var(--ui-border),inset_2px_0_0_0_var(--ui-signal)]",
      },
    },
    defaultVariants: { status: "passed" },
  },
);

export const agentReleasesDiffRowVariants = cva(
  "grid grid-cols-[40px_40px_20px_minmax(0,1fr)] items-start gap-2 border-b border-border/50 px-3 py-1 font-mono text-[11px] leading-relaxed tabular-nums last:border-b-0",
  {
    variants: {
      type: {
        unchanged: "bg-card text-foreground",
        added: "bg-success/10 text-success",
        removed: "bg-destructive/10 text-destructive",
      },
    },
    defaultVariants: { type: "unchanged" },
  },
);

export const agentReleasesFilterChipVariants = cva(
  "box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center gap-1 rounded-lg border-0 px-2.5 text-[11.5px] font-medium transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
  {
    variants: {
      active: {
        false:
          "bg-card text-foreground shadow-[0_0_0_0.5px_var(--ui-border)] hover:bg-secondary/60",
        true: "bg-primary text-primary-foreground",
      },
    },
    defaultVariants: { active: false },
  },
);

export const agentReleasesPrimaryButtonClass =
  "box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-lg border-0 bg-primary px-2.5 text-xs font-medium text-primary-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground motion-reduce:transition-none";

export const agentReleasesDangerButtonClass =
  "box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-lg border-0 bg-card px-2.5 text-xs font-medium text-destructive shadow-[0_0_0_0.5px_var(--ui-border)] transition-colors duration-(--ui-duration-fast) outline-none hover:bg-destructive/12 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground disabled:shadow-none motion-reduce:transition-none";

export const agentReleasesSubtleButtonClass =
  "box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1 rounded-lg border-0 bg-card px-2.5 text-[11px] font-medium text-foreground shadow-[0_0_0_0.5px_var(--ui-border)] transition-colors duration-(--ui-duration-fast) outline-none hover:bg-secondary/60 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground motion-reduce:transition-none";

export const agentReleasesScrollAreaClass =
  "min-h-0 flex-1 overflow-auto bg-card outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring";
