/**
 * AgentChatProgressScreen 视觉变体与静态 Tailwind 类名常量。
 * 全部样式基于 --ui-* 语义 Token，无硬编码色值，无动态类名拼接。
 */
import { cva } from "class-variance-authority";

export const agentChatProgressRootVariants = cva(
  "@container relative box-border flex w-full min-w-0 overflow-hidden text-sm text-foreground antialiased",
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

export const agentChatProgressStepStatusVariants = cva(
  "box-border inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium leading-none",
  {
    variants: {
      status: {
        pending: "bg-muted text-muted-foreground",
        running: "bg-info/12 text-info",
        completed: "bg-success/12 text-success",
        failed: "bg-destructive/12 text-destructive",
      },
    },
    defaultVariants: { status: "pending" },
  },
);

export const agentChatProgressRunBadgeVariants = cva(
  "box-border inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium leading-none",
  {
    variants: {
      status: {
        idle: "bg-secondary text-foreground",
        running: "bg-info/12 text-info",
        paused: "bg-warning/14 text-warning",
        completed: "bg-success/12 text-success",
        failed: "bg-destructive/12 text-destructive",
      },
    },
    defaultVariants: { status: "idle" },
  },
);

export const agentChatProgressContextChipVariants = cva(
  "box-border inline-flex max-w-full cursor-pointer appearance-none items-center gap-1.5 rounded-lg border px-2 py-1 text-left text-[11px] font-medium transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring",
  {
    variants: {
      selected: {
        false: "border-border bg-card text-foreground hover:bg-accent",
        true: "border-info/30 bg-info/12 text-info",
      },
    },
    defaultVariants: { selected: false },
  },
);

export const progressScrollAreaClass =
  "min-h-0 flex-1 overflow-y-auto outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring";

export const progressIconButtonClass =
  "box-border inline-flex size-7 shrink-0 cursor-pointer appearance-none items-center justify-center rounded-lg border-0 bg-transparent p-0 text-muted-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";

export const progressTextareaClass =
  "box-border max-h-28 min-h-[44px] w-full resize-none border-0 bg-transparent px-1 py-1 text-[13px] leading-relaxed text-foreground outline-none placeholder:text-muted-foreground";

export const progressPrimaryButtonClass =
  "box-border inline-flex h-8 shrink-0 cursor-pointer appearance-none items-center gap-1.5 rounded-lg border-0 bg-primary px-3 text-xs font-medium text-primary-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50";

export const progressSecondaryButtonClass =
  "box-border inline-flex h-8 shrink-0 cursor-pointer appearance-none items-center gap-1.5 rounded-lg border border-border bg-card px-2.5 text-xs font-medium text-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-accent focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";
