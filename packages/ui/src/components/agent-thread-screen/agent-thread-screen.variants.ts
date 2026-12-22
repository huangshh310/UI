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
        false: "h-[740px] min-h-[600px] rounded-2xl border border-border shadow-xs",
        true: "h-full min-h-[600px]",
      },
    },
    defaultVariants: { embedded: false },
  },
);

export const agentThreadConnectionBarVariants = cva(
  "flex shrink-0 flex-wrap items-center justify-between gap-2 border-b px-4 py-2 text-xs transition-colors duration-(--ui-duration-fast) motion-reduce:transition-none",
  {
    variants: {
      connectionStatus: {
        connected: "border-border bg-background text-foreground",
        disconnected: "border-warning bg-warning/14 text-warning",
        reconnecting: "border-info/30 bg-info/12 text-info",
      },
    },
    defaultVariants: { connectionStatus: "connected" },
  },
);

export const agentThreadStatusBadgeVariants = cva(
  "box-border inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-medium leading-none",
  {
    variants: {
      status: {
        running: "bg-info/12 text-info",
        completed: "bg-success/12 text-success",
        waiting: "bg-muted text-muted-foreground",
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
  "box-border flex max-w-[85%] flex-col gap-1 rounded-2xl border px-3.5 py-2.5 text-xs leading-relaxed",
  {
    variants: {
      role: {
        user: "ml-auto border-border bg-secondary/75 ring-1 ring-ring/45 text-foreground",
        agent: "mr-auto border-border bg-card text-foreground",
      },
    },
    defaultVariants: { role: "agent" },
  },
);

export const agentThreadDecisionOptionVariants = cva(
  "box-border flex w-full cursor-pointer appearance-none items-start justify-between gap-2 rounded-xl border px-3 py-2 text-left text-xs transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
  {
    variants: {
      selected: {
        false: "border-border bg-card text-foreground hover:bg-accent/40",
        true: "border-border bg-secondary/75 ring-1 ring-ring/45 text-foreground ring-1 ring-ring",
      },
      tone: {
        primary: "",
        neutral: "",
        destructive: "border-destructive",
      },
    },
    defaultVariants: { selected: false, tone: "neutral" },
  },
);

export const threadPrimaryButtonClass =
  "box-border inline-flex h-8 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-lg border-0 bg-primary px-3 text-xs font-medium text-primary-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground motion-reduce:transition-none";

export const threadSecondaryButtonClass =
  "box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-lg border border-border bg-card px-2.5 text-[11px] font-medium text-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-accent focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground motion-reduce:transition-none";

export const threadComposerInputClass =
  "box-border h-9 min-w-0 flex-1 rounded-xl border border-border shadow-xs bg-background px-3 text-xs text-foreground outline-none placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring";

export const threadScrollAreaClass =
  "min-h-0 flex-1 overflow-auto outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring";
