/**
 * AgentRunScreen 视觉变体与静态 Tailwind 类名常量。
 * 全部样式基于 --ui-* 语义 Token，无硬编码色值，无动态类名拼接。
 */
import { cva } from "class-variance-authority";

export const agentRunRootVariants = cva(
  "@container relative box-border flex w-full min-w-0 flex-col overflow-hidden text-sm text-foreground antialiased",
  {
    variants: {
      inShell: {
        false: "h-[680px] min-h-[540px] rounded-2xl border border-border bg-card shadow-xs",
        true: "h-[660px] min-h-[520px] bg-card",
      },
    },
    defaultVariants: { inShell: false },
  },
);

export const agentRunStatusVariants = cva(
  "box-border inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium leading-none",
  {
    variants: {
      status: {
        running: "bg-info/12 text-info",
        awaiting_approval: "bg-warning/14 text-warning",
        paused: "bg-secondary text-foreground",
        completed: "bg-success/12 text-success",
        failed: "bg-destructive/12 text-destructive",
        cancelled: "bg-muted text-muted-foreground",
      },
    },
    defaultVariants: { status: "running" },
  },
);

export const agentRunRiskVariants = cva(
  "box-border inline-flex shrink-0 items-center rounded-full px-2 py-0.5 text-[11px] font-medium leading-none",
  {
    variants: {
      risk: {
        low: "bg-success/12 text-success",
        medium: "bg-warning/14 text-warning",
        high: "bg-destructive/12 text-destructive",
      },
    },
    defaultVariants: { risk: "medium" },
  },
);

export const agentRunToolBadgeVariants = cva(
  "box-border inline-flex shrink-0 items-center rounded-full px-2 py-0.5 text-[10px] font-medium leading-none",
  {
    variants: {
      status: {
        pending: "bg-muted text-muted-foreground",
        running: "bg-info/12 text-info",
        success: "bg-success/12 text-success",
        error: "bg-destructive/12 text-destructive",
      },
    },
    defaultVariants: { status: "pending" },
  },
);

export const runScrollAreaClass =
  "min-h-0 flex-1 overflow-y-auto outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring";

export const runPrimaryButtonClass =
  "box-border inline-flex h-8 shrink-0 cursor-pointer appearance-none items-center gap-1.5 rounded-lg border-0 bg-primary px-3 text-xs font-medium text-primary-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50";

export const runSecondaryButtonClass =
  "box-border inline-flex h-8 shrink-0 cursor-pointer appearance-none items-center gap-1.5 rounded-lg border border-border bg-card px-2.5 text-xs font-medium text-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-accent focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50";

export const runDangerButtonClass =
  "box-border inline-flex h-8 shrink-0 cursor-pointer appearance-none items-center gap-1.5 rounded-lg border border-destructive/30 bg-destructive/12 px-2.5 text-xs font-medium text-destructive transition-colors duration-(--ui-duration-fast) outline-none hover:bg-destructive/20 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50";

export const runCodeBlockClass =
  "m-0 max-h-40 overflow-auto rounded-lg bg-muted p-2.5 font-mono text-[11px] leading-relaxed text-foreground";
