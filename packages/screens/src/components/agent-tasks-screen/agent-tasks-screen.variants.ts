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
        false: "h-[760px] min-h-[620px] rounded-2xl shadow-[0_0_0_0.5px_var(--ui-border)]",
        true: "h-full min-h-0 bg-card",
      },
    },
    defaultVariants: { inShell: false },
  },
);

export const agentTasksFilterPillVariants = cva(
  "box-border inline-flex h-6 shrink-0 cursor-pointer appearance-none items-center gap-1.5 rounded-full border-0 px-2.5 text-[11.5px] font-medium transition-all duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring motion-reduce:transition-none",
  {
    variants: {
      active: {
        false: "bg-transparent text-muted-foreground hover:bg-secondary/70 hover:text-foreground",
        true: "bg-secondary text-foreground shadow-[0_0_0_0.5px_var(--ui-border)]",
      },
    },
    defaultVariants: { active: false },
  },
);

export const agentTasksStatusBadgeVariants = cva(
  "box-border inline-flex shrink-0 items-center gap-1 rounded-[5px] px-1.5 py-0.5 text-[10.5px] font-medium leading-none",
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
  "box-border flex w-full cursor-pointer appearance-none items-center justify-between gap-3 border-0 border-b border-border/50 px-4 py-2.5 text-left transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
  {
    variants: {
      selected: {
        false: "bg-card hover:bg-secondary/35",
        true: "bg-signal/[0.04] shadow-[inset_2px_0_0_0_var(--ui-signal)]",
      },
    },
    defaultVariants: { selected: false },
  },
);

export const agentTasksStepDotVariants = cva("mt-1.5 size-1.5 shrink-0 rounded-full", {
  variants: {
    status: {
      done: "bg-success",
      active: "bg-signal",
      waiting: "bg-warning",
      failed: "bg-destructive",
    },
  },
  defaultVariants: { status: "done" },
});

export const tasksInputClass =
  "box-border h-7 w-full rounded-md border-0 bg-secondary/45 py-1 pr-3 pl-7 text-xs text-foreground shadow-[0_0_0_0.5px_var(--ui-border)] outline-none transition-colors duration-(--ui-duration-fast) placeholder:text-muted-foreground focus-visible:bg-card focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring motion-reduce:transition-none";

export const tasksSecondaryButtonClass =
  "box-border inline-flex size-6 shrink-0 cursor-pointer appearance-none items-center justify-center rounded-md border-0 bg-transparent p-0 text-muted-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-secondary/80 hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring motion-reduce:transition-none";

export const tasksArtifactRowClass =
  "box-border flex w-full cursor-pointer appearance-none items-center justify-between gap-3 rounded-lg border-0 bg-card px-3 py-2 text-left shadow-[0_0_0_0.5px_var(--ui-border)] transition-colors duration-(--ui-duration-fast) outline-none hover:bg-secondary/45 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none";

export const tasksScrollAreaClass =
  "min-h-0 flex-1 overflow-auto bg-card outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring";
