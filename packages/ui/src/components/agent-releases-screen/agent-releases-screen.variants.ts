/**
 * AgentReleasesScreen 视觉变体与静态 Tailwind 类名常量。
 * 全部样式基于 --ui-* 语义 Token，无硬编码色值，无动态类名拼接。
 */
import { cva } from "class-variance-authority";

export const agentReleasesRootVariants = cva(
  "@container relative box-border flex w-full min-w-0 flex-col overflow-hidden bg-card text-sm text-foreground antialiased",
  {
    variants: {
      inShell: {
        false: "h-[820px] min-h-[680px] rounded-2xl border border-border shadow-xs",
        true: "h-full min-h-[680px]",
      },
    },
    defaultVariants: { inShell: false },
  },
);

export const agentReleasesStatusBadgeVariants = cva(
  "inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium leading-none",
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
  "box-border inline-flex h-8 shrink-0 cursor-pointer appearance-none items-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
  {
    variants: {
      selected: {
        false: "border-border bg-card text-muted-foreground hover:bg-accent hover:text-foreground",
        true: "border-info/30 bg-info/12 text-info ring-1 ring-ring",
      },
    },
    defaultVariants: { selected: false },
  },
);

export const agentReleasesStageNodeVariants = cva(
  "inline-flex size-7 shrink-0 items-center justify-center rounded-full border text-[11px] font-semibold transition-colors duration-(--ui-duration-fast) motion-reduce:transition-none",
  {
    variants: {
      state: {
        completed: "border-success bg-success/12 text-success",
        active: "border-transparent bg-primary text-primary-foreground shadow-xs",
        pending: "border-border bg-muted text-muted-foreground",
        rolled_back: "border-destructive bg-destructive/12 text-destructive",
      },
    },
    defaultVariants: { state: "pending" },
  },
);

export const agentReleasesDeltaBadgeVariants = cva(
  "inline-flex shrink-0 items-center gap-0.5 rounded-md px-1.5 py-0.5 font-mono text-[10px] font-medium leading-none",
  {
    variants: {
      tone: {
        improved: "bg-success/12 text-success",
        regressed: "bg-destructive/12 text-destructive",
        neutral: "bg-muted text-muted-foreground",
      },
    },
    defaultVariants: { tone: "neutral" },
  },
);

export const agentReleasesGateStatusVariants = cva(
  "inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-medium leading-none",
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
  "box-border flex flex-col gap-2 rounded-xl border p-3 transition-colors duration-(--ui-duration-fast) motion-reduce:transition-none",
  {
    variants: {
      status: {
        passed: "border-border bg-card",
        blocked: "border-destructive bg-destructive/12",
        overridden: "border-warning bg-warning/14",
        rechecking: "border-border bg-secondary/75 ring-1 ring-ring/45",
      },
    },
    defaultVariants: { status: "passed" },
  },
);

export const agentReleasesDiffRowVariants = cva(
  "grid grid-cols-[40px_40px_20px_minmax(0,1fr)] items-start gap-2 border-b border-border px-3 py-1 font-mono text-[11px] leading-relaxed last:border-b-0",
  {
    variants: {
      type: {
        unchanged: "bg-card text-foreground",
        added: "bg-success/12 text-success",
        removed: "bg-destructive/12 text-destructive",
      },
    },
    defaultVariants: { type: "unchanged" },
  },
);

export const agentReleasesFilterChipVariants = cva(
  "box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center gap-1 rounded-lg border px-2.5 text-xs font-medium transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
  {
    variants: {
      active: {
        false: "border-border bg-card text-muted-foreground hover:bg-accent hover:text-foreground",
        true: "border-info/30 bg-info/12 text-info",
      },
    },
    defaultVariants: { active: false },
  },
);

export const agentReleasesPrimaryButtonClass =
  "box-border inline-flex h-8 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-lg border-0 bg-primary px-3 text-xs font-medium text-primary-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground motion-reduce:transition-none";

export const agentReleasesDangerButtonClass =
  "box-border inline-flex h-8 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-lg border border-destructive bg-destructive/12 px-3 text-xs font-medium text-destructive transition-colors duration-(--ui-duration-fast) outline-none hover:bg-destructive/20 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:border-border disabled:bg-muted disabled:text-muted-foreground motion-reduce:transition-none";

export const agentReleasesSubtleButtonClass =
  "box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1 rounded-lg border border-border bg-card px-2.5 text-[11px] font-medium text-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-accent focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground motion-reduce:transition-none";

export const agentReleasesScrollAreaClass =
  "min-h-0 flex-1 overflow-auto outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring";
