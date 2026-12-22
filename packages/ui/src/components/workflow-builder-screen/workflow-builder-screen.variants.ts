/**
 * WorkflowBuilderScreen 视觉变体与静态 Tailwind 类名常量。
 * 全部样式基于 --ui-* 语义 Token，无硬编码色值，无动态类名拼接。
 */
import { cva } from "class-variance-authority";

export const workflowBuilderRootVariants = cva(
  "@container relative box-border flex w-full min-w-0 flex-col overflow-hidden bg-card text-sm text-foreground antialiased",
  {
    variants: {
      embedded: {
        false: "h-[720px] min-h-[580px] rounded-2xl border border-border shadow-xs",
        true: "h-full min-h-[580px]",
      },
    },
    defaultVariants: { embedded: false },
  },
);

export const workflowBuilderRunBadgeVariants = cva(
  "box-border inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium leading-none",
  {
    variants: {
      status: {
        idle: "bg-muted text-muted-foreground",
        running: "bg-info/12 text-info",
        completed: "bg-success/12 text-success",
      },
    },
    defaultVariants: { status: "idle" },
  },
);

export const workflowBuilderKindBadgeVariants = cva(
  "box-border inline-flex shrink-0 items-center gap-1 rounded-md px-1.5 py-0.5 text-[10px] font-medium leading-none",
  {
    variants: {
      kind: {
        trigger: "bg-info/12 text-info",
        condition: "bg-warning/14 text-warning",
        transform: "bg-secondary text-foreground",
        ai: "bg-info/12 text-info",
        action: "bg-success/12 text-success",
      },
    },
    defaultVariants: { kind: "action" },
  },
);

export const workflowBuilderCanvasNodeVariants = cva(
  "box-border flex h-[88px] w-[216px] cursor-pointer appearance-none flex-col justify-between rounded-xl border p-2.5 text-left shadow-xs transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
  {
    variants: {
      selected: {
        false: "",
        true: "ring-2 ring-ring",
      },
      stepStatus: {
        idle: "border-border bg-card hover:shadow-xs",
        pending: "border-border bg-card",
        running: "border-border bg-secondary/75 ring-1 ring-ring/45",
        completed: "border-success bg-card",
      },
    },
    defaultVariants: { selected: false, stepStatus: "idle" },
  },
);

export const workflowBuilderTraceChipVariants = cva(
  "box-border inline-flex shrink-0 cursor-pointer appearance-none items-center gap-1.5 rounded-lg border px-2 py-1 text-[11px] font-medium transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring motion-reduce:transition-none",
  {
    variants: {
      status: {
        pending: "border-border bg-card text-muted-foreground",
        running: "border-info/30 bg-info/12 text-info",
        completed: "border-success bg-success/12 text-success",
      },
    },
    defaultVariants: { status: "pending" },
  },
);

export const builderPrimaryButtonClass =
  "box-border inline-flex h-8 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-lg border-0 bg-primary px-3 text-xs font-medium text-primary-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground motion-reduce:transition-none";

export const builderSecondaryButtonClass =
  "box-border inline-flex h-8 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-lg border border-border bg-card px-2.5 text-xs font-medium text-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-accent focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground motion-reduce:transition-none";

export const builderPaletteButtonClass =
  "box-border flex w-full cursor-pointer appearance-none items-start gap-2.5 rounded-xl border border-border bg-card p-2.5 text-left transition-colors duration-(--ui-duration-fast) outline-none hover:bg-accent/40 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none";

export const builderInputClass =
  "box-border h-8 w-full rounded-lg border border-border shadow-xs bg-card px-2.5 text-xs text-foreground outline-none placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring";

export const builderTextareaClass =
  "box-border min-h-[60px] w-full resize-y rounded-lg border border-border shadow-xs bg-card px-2.5 py-1.5 text-xs leading-relaxed text-foreground outline-none placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring";

export const builderScrollAreaClass =
  "min-h-0 flex-1 overflow-auto outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring";
