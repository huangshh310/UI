/**
 * AgentChatProgressScreen 视觉变体与静态 Tailwind 类名常量。
 * 全部样式基于 --ui-* 语义 Token，无硬编码色值，无动态类名拼接。
 */
import { cva } from "class-variance-authority";

export const agentChatProgressRootVariants = cva(
  "@container relative box-border flex w-full min-w-0 overflow-hidden bg-card text-sm text-foreground antialiased",
  {
    variants: {
      inShell: {
        false: "h-[740px] min-h-[560px] rounded-2xl border border-border shadow-xs",
        true: "h-full min-h-0",
      },
    },
    defaultVariants: { inShell: false },
  },
);

export const agentChatProgressStepStatusVariants = cva(
  "box-border inline-flex shrink-0 items-center gap-1 rounded-full px-1.5 py-0.5 text-[10px] font-medium leading-none",
  {
    variants: {
      status: {
        pending: "bg-secondary text-muted-foreground",
        running: "bg-signal/10 text-signal",
        completed: "bg-success/12 text-success",
        failed: "bg-destructive/12 text-destructive",
      },
    },
    defaultVariants: { status: "pending" },
  },
);

export const agentChatProgressRunBadgeVariants = cva(
  "box-border inline-flex shrink-0 items-center gap-1.5 rounded-full px-2 py-0.5 text-[11px] font-medium leading-none",
  {
    variants: {
      status: {
        idle: "bg-secondary text-muted-foreground",
        running: "bg-signal/10 text-signal",
        paused: "bg-warning/14 text-warning",
        completed: "bg-success/12 text-success",
        failed: "bg-destructive/12 text-destructive",
      },
    },
    defaultVariants: { status: "idle" },
  },
);

export const agentChatProgressContextChipVariants = cva(
  "box-border inline-flex max-w-full cursor-pointer appearance-none items-center gap-1 rounded-md border-0 px-1.5 py-0.5 text-left text-[11px] transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring",
  {
    variants: {
      selected: {
        false: "bg-secondary/60 text-foreground/85 hover:bg-secondary hover:text-foreground",
        true: "bg-signal/12 font-medium text-signal shadow-[0_0_0_0.5px_var(--ui-signal)]",
      },
    },
    defaultVariants: { selected: false },
  },
);

export const progressComposerCardClass =
  "rounded-2xl bg-card px-3.5 pt-2.5 pb-2 shadow-[0_0_0_0.5px_var(--ui-border),0_1px_3px_rgba(0,0,0,0.03)] transition-shadow duration-(--ui-duration-fast) focus-within:shadow-[0_0_0_1px_var(--ui-ring),0_2px_8px_rgba(0,0,0,0.04)]";

export const progressScrollAreaClass =
  "min-h-0 flex-1 overflow-y-auto outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring";

export const progressIconButtonClass =
  "box-border inline-flex size-7 shrink-0 cursor-pointer appearance-none items-center justify-center rounded-lg border-0 bg-transparent p-0 text-muted-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-foreground/[0.05] hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";

export const progressTextareaClass =
  "box-border max-h-28 min-h-[42px] w-full resize-none border-0 bg-transparent text-[13px] leading-relaxed text-foreground outline-none placeholder:text-muted-foreground";

export const progressPrimaryButtonClass =
  "box-border inline-flex size-7 shrink-0 cursor-pointer appearance-none items-center justify-center rounded-lg border-0 bg-primary text-primary-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:bg-secondary disabled:text-muted-foreground";

export const progressSecondaryButtonClass =
  "box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center gap-1 rounded-lg border-0 bg-secondary/75 px-2 text-[11.5px] font-medium text-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-secondary focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";
