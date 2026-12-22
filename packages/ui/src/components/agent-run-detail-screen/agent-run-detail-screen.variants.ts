/**
 * AgentRunDetailScreen 视觉变体与静态 Tailwind 类名常量。
 * 全部样式基于 --ui-* 语义 Token，无硬编码色值，无动态类名拼接。
 */
import { cva } from "class-variance-authority";

export const agentRunDetailRootVariants = cva(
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

export const agentRunDetailStatusBadgeVariants = cva(
  "box-border inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-medium leading-none",
  {
    variants: {
      status: {
        running: "bg-info/12 text-info",
        succeeded: "bg-success/12 text-success",
        partial_failed: "bg-warning/14 text-warning",
        failed: "bg-destructive/12 text-destructive",
      },
    },
    defaultVariants: { status: "succeeded" },
  },
);

export const agentRunSpanFilterChipVariants = cva(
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

export const agentRunSpanKindBadgeVariants = cva(
  "box-border inline-flex shrink-0 items-center gap-1 rounded-md px-1.5 py-0.5 text-[10px] font-medium leading-none",
  {
    variants: {
      kind: {
        thinking: "bg-info/12 text-info",
        tool_call: "bg-success/12 text-success",
        sub_agent: "bg-warning/14 text-warning",
        failure: "bg-destructive/12 text-destructive",
      },
    },
    defaultVariants: { kind: "thinking" },
  },
);

export const agentRunSpanRowVariants = cva(
  "box-border grid w-full cursor-pointer appearance-none grid-cols-[minmax(168px,230px)_minmax(200px,1fr)_68px] items-center gap-3 border-0 border-b border-border px-4 py-2.5 text-left transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
  {
    variants: {
      selected: {
        false: "bg-card hover:bg-accent",
        true: "bg-info/12",
      },
    },
    defaultVariants: { selected: false },
  },
);

export const agentRunSpanBarVariants = cva(
  "box-border absolute top-1.5 bottom-1.5 flex items-center overflow-hidden rounded-md border px-1.5 transition-colors duration-(--ui-duration-fast) motion-reduce:transition-none",
  {
    variants: {
      kind: {
        thinking: "border-info/30 bg-info/12 text-info",
        tool_call: "border-success bg-success/12 text-success",
        sub_agent: "border-warning bg-warning/14 text-warning",
        failure: "border-destructive bg-destructive/12 text-destructive",
      },
      selected: {
        false: "",
        true: "ring-2 ring-ring",
      },
    },
    defaultVariants: { kind: "thinking", selected: false },
  },
);

export const runDetailPrimaryButtonClass =
  "box-border inline-flex h-8 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-lg border-0 bg-primary px-3 text-xs font-medium text-primary-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground motion-reduce:transition-none";

export const runDetailSecondaryButtonClass =
  "box-border inline-flex h-8 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-lg border border-border bg-card px-2.5 text-xs font-medium text-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-accent focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground motion-reduce:transition-none";

export const runDetailScrollAreaClass =
  "min-h-0 flex-1 overflow-auto outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring";
