/**
 * AgentsRoadmapScreen 视觉变体与静态 Tailwind 类名常量。
 * 全部样式基于 --ui-* 语义 Token，无硬编码色值，无动态类名拼接。
 */
import { cva } from "class-variance-authority";

export const agentsRoadmapRootVariants = cva(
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

export const agentsRoadmapFilterPillVariants = cva(
  "box-border inline-flex h-6 shrink-0 cursor-pointer appearance-none items-center gap-1 rounded-md border-0 px-2 text-[11.5px] font-medium transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring motion-reduce:transition-none",
  {
    variants: {
      active: {
        false: "bg-transparent text-muted-foreground hover:text-foreground",
        true: "bg-card text-foreground shadow-[0_0_0_0.5px_var(--ui-border)]",
      },
    },
    defaultVariants: { active: false },
  },
);

export const agentsRoadmapStatusBadgeVariants = cva(
  "box-border inline-flex shrink-0 items-center gap-1 rounded-[5px] px-1.5 py-0.5 text-[10.5px] font-medium leading-none",
  {
    variants: {
      status: {
        on_track: "bg-success/12 text-success",
        delayed: "bg-destructive/12 text-destructive",
        awaiting_approval: "bg-warning/14 text-warning",
        blocked: "bg-secondary/80 text-foreground",
      },
    },
    defaultVariants: { status: "on_track" },
  },
);

export const agentsRoadmapTaskBarVariants = cva(
  "box-border absolute top-2 bottom-2 flex cursor-pointer appearance-none items-center justify-between gap-2 overflow-hidden rounded-lg border-0 border-l-2 bg-card px-2.5 text-left transition-all duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring motion-reduce:transition-none",
  {
    variants: {
      selected: {
        false:
          "shadow-[0_0_0_0.5px_var(--ui-border)] hover:bg-secondary/35 hover:shadow-[0_0_0_0.5px_var(--ui-border-strong)]",
        true: "bg-signal/[0.04] shadow-[0_0_0_1.5px_var(--ui-signal)]",
      },
      status: {
        on_track: "border-l-success text-foreground",
        delayed: "border-l-destructive text-foreground",
        awaiting_approval: "border-l-warning text-foreground",
        blocked: "border-l-muted-foreground text-foreground",
      },
    },
    defaultVariants: { selected: false, status: "on_track" },
  },
);

export const agentsRoadmapProgressBarVariants = cva(
  "h-full rounded-full transition-all duration-(--ui-duration-fast) motion-reduce:transition-none",
  {
    variants: {
      status: {
        on_track: "bg-success",
        delayed: "bg-destructive",
        awaiting_approval: "bg-warning",
        blocked: "bg-muted-foreground",
      },
    },
    defaultVariants: { status: "on_track" },
  },
);

export const roadmapHeaderClass =
  "box-border flex min-h-10 shrink-0 flex-wrap items-center justify-between gap-2 border-b border-border/60 bg-card px-4 py-1.5";

export const roadmapPrimaryButtonClass =
  "box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-lg border-0 bg-primary px-2.5 text-[11.5px] font-medium text-primary-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:bg-secondary disabled:text-muted-foreground motion-reduce:transition-none";

export const roadmapSecondaryButtonClass =
  "box-border inline-flex size-7 shrink-0 cursor-pointer appearance-none items-center justify-center rounded-lg border-0 bg-card text-muted-foreground shadow-[0_0_0_0.5px_var(--ui-border)] transition-colors duration-(--ui-duration-fast) outline-none hover:bg-secondary/60 hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none";

export const roadmapSelectClass =
  "box-border h-7 cursor-pointer rounded-lg border-0 bg-card px-2.5 text-xs text-foreground shadow-[0_0_0_0.5px_var(--ui-border)] outline-none focus-visible:shadow-[0_0_0_1px_var(--ui-ring)]";

export const roadmapScrollAreaClass =
  "min-h-0 flex-1 overflow-auto bg-card outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring";
