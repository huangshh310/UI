/**
 * AgentThreadScreen 视觉变体与静态 Tailwind 类名常量。
 * 全部样式基于 --ui-* 语义 Token，无硬编码色值，无动态类名拼接。
 */
import { cva } from "class-variance-authority";

export const agentThreadRootVariants = cva(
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

export const agentThreadConnectionBarVariants = cva(
  "transition-colors duration-(--ui-duration-fast) motion-reduce:transition-none",
  {
    variants: {
      connectionStatus: {
        connected:
          "inline-flex shrink-0 items-center gap-1.5 rounded-[5px] bg-success/12 px-2 py-0.5 text-[11px] font-medium text-success",
        disconnected:
          "flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-warning/25 bg-warning/10 px-4 py-1.5 text-xs text-warning",
        reconnecting:
          "flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-info/25 bg-info/10 px-4 py-1.5 text-xs text-info",
      },
    },
    defaultVariants: { connectionStatus: "connected" },
  },
);

export const agentThreadStatusBadgeVariants = cva(
  "box-border inline-flex shrink-0 items-center gap-1 rounded-[5px] px-1.5 py-0.5 text-[10.5px] font-medium leading-tight",
  {
    variants: {
      status: {
        running: "bg-info/12 text-info",
        completed: "bg-success/12 text-success",
        waiting: "bg-secondary text-muted-foreground",
        paused: "bg-warning/14 text-warning",
        failed: "bg-destructive/12 text-destructive",
        pending: "bg-warning/14 text-warning",
        resolved: "bg-success/12 text-success",
      },
    },
    defaultVariants: { status: "running" },
  },
);

export const agentThreadBubbleVariants = cva(
  "box-border flex flex-col gap-1.5 rounded-2xl text-[13px] leading-[1.6]",
  {
    variants: {
      role: {
        user: "ml-auto max-w-[78%] bg-secondary/65 px-3.5 py-2.5 text-foreground",
        agent:
          "mr-auto w-full bg-secondary/45 px-4 py-3 text-foreground shadow-[0_0_0_0.5px_var(--ui-border)]",
      },
    },
    defaultVariants: { role: "agent" },
  },
);

export const agentThreadDecisionOptionVariants = cva(
  "box-border flex w-full cursor-pointer appearance-none items-start justify-between gap-2 rounded-xl border-0 px-3 py-2 text-left text-xs transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
  {
    variants: {
      selected: {
        false:
          "bg-secondary/45 text-foreground shadow-[0_0_0_0.5px_var(--ui-border)] hover:bg-secondary/75",
        true: "bg-card text-foreground shadow-[0_0_0_1px_var(--ui-ring)]",
      },
      tone: {
        primary: "",
        neutral: "",
        destructive: "shadow-[0_0_0_0.5px_var(--ui-destructive)]",
      },
    },
    defaultVariants: { selected: false, tone: "neutral" },
  },
);

export const threadHairlineBlockClass =
  "rounded-xl bg-secondary/45 shadow-[0_0_0_0.5px_var(--ui-border)]";

export const threadPrimaryButtonClass =
  "box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-lg border-0 bg-primary px-2.5 text-[11.5px] font-medium text-primary-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:bg-secondary disabled:text-muted-foreground motion-reduce:transition-none";

export const threadSecondaryButtonClass =
  "box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-lg border-0 bg-card px-2.5 text-[11.5px] font-medium text-foreground shadow-[0_0_0_0.5px_var(--ui-border)] transition-colors duration-(--ui-duration-fast) outline-none hover:bg-secondary/60 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground motion-reduce:transition-none";

export const threadComposerBoxClass =
  "flex items-center gap-2 rounded-2xl bg-card px-3 py-1.5 shadow-[0_0_0_0.5px_var(--ui-border),0_1px_3px_rgba(0,0,0,0.03)] transition-shadow duration-(--ui-duration-fast) focus-within:shadow-[0_0_0_1px_var(--ui-ring)] motion-reduce:transition-none";

export const threadComposerInputClass =
  "box-border h-7 min-w-0 flex-1 border-0 bg-transparent px-1 text-xs text-foreground outline-none placeholder:text-muted-foreground";

export const threadScrollAreaClass =
  "min-h-0 flex-1 overflow-y-auto outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring";
