/**
 * AiChatWorkflowScreen 视觉变体与静态类名常量。
 * 全部使用 --ui-* 语义表面、状态色与动效时长 Token。
 */
import { cva } from "class-variance-authority";

export const aiChatWorkflowRootVariants = cva(
  "@container relative box-border flex w-full min-w-0 flex-col overflow-hidden bg-card text-sm text-foreground antialiased",
  {
    variants: {
      embedded: {
        false: "h-[680px] min-h-[540px] rounded-2xl border border-border shadow-xs",
        true: "h-full min-h-[540px]",
      },
    },
    defaultVariants: { embedded: false },
  },
);

export const aiChatWorkflowStatusVariants = cva(
  "inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium",
  {
    variants: {
      tone: {
        idle: "bg-muted text-muted-foreground",
        pending: "bg-muted text-muted-foreground",
        passed: "bg-success/12 text-success",
        warning: "bg-warning/14 text-warning",
        failed: "bg-destructive/12 text-destructive",
        draft: "bg-secondary text-foreground",
        sandbox: "bg-warning/14 text-warning",
        production: "bg-success/12 text-success",
      },
    },
    defaultVariants: { tone: "idle" },
  },
);

export const workflowPrimaryButtonClass =
  "box-border inline-flex h-8 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-lg border-0 bg-primary px-3 text-xs font-medium text-primary-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground";

export const workflowSecondaryButtonClass =
  "box-border inline-flex h-8 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-lg border border-border bg-card px-3 text-xs font-medium text-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-accent focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground";

export const workflowFixButtonClass =
  "box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-lg border border-border bg-secondary px-2.5 text-xs font-medium text-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-accent focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground";

export const workflowChipButtonClass =
  "box-border inline-flex cursor-pointer appearance-none items-center rounded-full border border-border bg-card px-2.5 py-1 text-[11px] font-medium text-muted-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";

export const workflowScrollAreaClass =
  "min-h-0 flex-1 overflow-y-auto outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring";

export const workflowNodeCardClass =
  "box-border flex w-full cursor-pointer appearance-none flex-col gap-2 rounded-xl border border-border bg-card p-3 text-left transition-colors duration-(--ui-duration-fast) outline-none hover:bg-accent/35 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring aria-pressed:border-ring/50 aria-pressed:bg-secondary/60";

export const workflowSampleRowClass =
  "box-border flex w-full cursor-pointer appearance-none flex-col gap-1.5 rounded-xl border border-border bg-card px-3 py-2.5 text-left transition-colors duration-(--ui-duration-fast) outline-none hover:bg-accent/35 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring aria-pressed:border-ring/50 aria-pressed:bg-secondary/60";
