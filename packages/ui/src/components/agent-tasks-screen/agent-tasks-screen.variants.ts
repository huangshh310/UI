/**
 * AgentTasksScreen 视觉变体与静态 Tailwind 类名常量。
 * 全部样式基于 --ui-* 语义 Token，无硬编码色值，无动态类名拼接。
 */
import { cva } from "class-variance-authority";

export const agentTasksRootVariants = cva(
  "@container relative box-border flex w-full min-w-0 flex-col overflow-hidden bg-card text-sm text-foreground antialiased",
  {
    variants: {
      inShell: {
        false: "h-[760px] min-h-[620px] rounded-2xl border border-border shadow-xs",
        true: "h-full min-h-[620px]",
      },
    },
    defaultVariants: { inShell: false },
  },
);

export const agentTasksFilterPillVariants = cva(
  "box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center gap-1.5 rounded-full border px-2.5 text-xs font-medium transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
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

export const agentTasksStatusBadgeVariants = cva(
  "box-border inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium leading-none",
  {
    variants: {
      status: {
        in_progress: "bg-info/12 text-info",
        waiting_review: "bg-warning/14 text-warning",
        completed: "bg-success/12 text-success",
        blocked: "bg-destructive/12 text-destructive",
      },
    },
    defaultVariants: { status: "in_progress" },
  },
);

export const agentTasksRowVariants = cva(
  "box-border flex w-full cursor-pointer appearance-none items-center justify-between gap-3 rounded-xl border px-3.5 py-3 text-left transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
  {
    variants: {
      selected: {
        false: "border-border bg-card hover:bg-accent",
        true: "border-border bg-secondary/75 ring-1 ring-ring/45 ring-2 ring-ring",
      },
    },
    defaultVariants: { selected: false },
  },
);

export const agentTasksStepDotVariants = cva("mt-1 size-2 shrink-0 rounded-full", {
  variants: {
    status: {
      done: "bg-success",
      active: "bg-primary",
      waiting: "bg-warning",
      failed: "bg-destructive",
    },
  },
  defaultVariants: { status: "done" },
});

export const tasksSecondaryButtonClass =
  "box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-lg border border-border bg-card px-2.5 text-xs font-medium text-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-accent focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none";

export const tasksArtifactRowClass =
  "box-border flex w-full cursor-pointer appearance-none items-center justify-between gap-3 rounded-xl border border-border bg-background px-3 py-2.5 text-left transition-colors duration-(--ui-duration-fast) outline-none hover:bg-accent focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none";

export const tasksScrollAreaClass =
  "min-h-0 flex-1 overflow-auto outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring";
