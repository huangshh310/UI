/**
 * AgentExecutionsScreen 视觉变体与静态 Tailwind 类名常量。
 * 全部样式基于 --ui-* 语义 Token，无硬编码色值，无动态类名拼接。
 */
import { cva } from "class-variance-authority";

export const agentExecutionsRootVariants = cva(
  "@container relative box-border flex w-full min-w-0 flex-col overflow-hidden bg-card text-sm text-foreground antialiased",
  {
    variants: {
      embedded: {
        false: "h-[740px] min-h-[600px] rounded-2xl shadow-[0_0_0_0.5px_var(--ui-border)]",
        true: "h-full min-h-0 bg-card",
      },
    },
    defaultVariants: { embedded: false },
  },
);

export const agentExecutionsFilterPillVariants = cva(
  "box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center gap-1.5 rounded-md border-0 px-2 text-[11.5px] font-medium transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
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

export const agentExecutionsStatusBadgeVariants = cva(
  "box-border inline-flex shrink-0 items-center gap-1 rounded-[5px] px-1.5 py-0.5 text-[10.5px] font-medium leading-none",
  {
    variants: {
      status: {
        running: "bg-info/12 text-info",
        succeeded: "bg-success/12 text-success",
        awaiting_approval: "bg-warning/15 text-warning",
        failed: "bg-destructive/12 text-destructive",
        queued: "bg-secondary text-muted-foreground",
      },
    },
    defaultVariants: { status: "running" },
  },
);

export const agentExecutionsRowVariants = cva(
  "box-border grid w-full cursor-pointer appearance-none grid-cols-[minmax(188px,244px)_minmax(170px,1fr)_80px_96px] items-center gap-3 border-0 border-b border-border/50 px-4 py-2.5 text-left transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
  {
    variants: {
      selected: {
        false: "bg-card hover:bg-secondary/35",
        true: "bg-signal/[0.04] ring-1 ring-inset ring-signal/35",
      },
    },
    defaultVariants: { selected: false },
  },
);

export const agentExecutionsBarShellVariants = cva(
  "box-border absolute top-1.5 bottom-1.5 flex items-center overflow-hidden rounded-md transition-colors duration-(--ui-duration-fast) motion-reduce:transition-none",
  {
    variants: {
      status: {
        running: "bg-info/12 shadow-[0_0_0_0.5px_var(--ui-info)]",
        succeeded: "bg-success/12 shadow-[0_0_0_0.5px_var(--ui-success)]",
        awaiting_approval: "bg-warning/15 shadow-[0_0_0_0.5px_var(--ui-warning)]",
        failed: "bg-destructive/12 shadow-[0_0_0_0.5px_var(--ui-destructive)]",
        queued: "bg-secondary/80 shadow-[0_0_0_0.5px_var(--ui-border)]",
      },
      selected: {
        false: "",
        true: "ring-1 ring-signal",
      },
    },
    defaultVariants: { status: "running", selected: false },
  },
);

export const agentExecutionsStageSegmentVariants = cva(
  "box-border absolute top-1 bottom-1 rounded-[3px]",
  {
    variants: {
      kind: {
        plan: "bg-secondary shadow-[0_0_0_0.5px_var(--ui-border)]",
        model: "bg-primary",
        tool: "bg-info/80",
        approval: "bg-warning",
        verify: "bg-success",
      },
      failed: {
        false: "",
        true: "bg-destructive",
      },
    },
    defaultVariants: { kind: "model", failed: false },
  },
);

export const executionsPrimaryButtonClass =
  "box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-md border-0 bg-primary px-2.5 text-[11.5px] font-medium text-primary-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:bg-secondary disabled:text-muted-foreground motion-reduce:transition-none";

export const executionsSecondaryButtonClass =
  "box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-md border-0 bg-card px-2.5 text-[11.5px] font-medium text-foreground shadow-[0_0_0_0.5px_var(--ui-border)] transition-colors duration-(--ui-duration-fast) outline-none hover:bg-secondary/60 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:bg-secondary disabled:text-muted-foreground motion-reduce:transition-none";

export const executionsFollowedButtonClass =
  "box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-md border-0 bg-info/12 px-2.5 text-[11.5px] font-medium text-info shadow-[0_0_0_0.5px_var(--ui-info)] transition-colors duration-(--ui-duration-fast) outline-none hover:bg-info/18 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none";

export const executionsScrollAreaClass =
  "min-h-0 flex-1 overflow-auto bg-card outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring";
