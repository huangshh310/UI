/**
 * AgentInboxScreen 视觉变体与静态 Tailwind 类名常量。
 * 全部样式基于 --ui-* 语义 Token，无硬编码色值，无动态类名拼接。
 */
import { cva } from "class-variance-authority";

export const agentInboxScreenRootVariants = cva(
  "@container relative box-border flex w-full min-w-0 flex-col overflow-hidden bg-card text-sm text-foreground antialiased outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring",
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

export const agentInboxKindBadgeVariants = cva(
  "box-border inline-flex shrink-0 items-center gap-1 rounded-[5px] px-1.5 py-0.5 text-[11px] font-medium leading-none",
  {
    variants: {
      kind: {
        choice: "bg-info/12 text-info",
        variants: "bg-secondary text-muted-foreground",
        approval: "bg-warning/15 text-warning",
      },
    },
    defaultVariants: { kind: "choice" },
  },
);

export const agentInboxUrgencyBadgeVariants = cva(
  "box-border inline-flex shrink-0 items-center gap-1 rounded-[5px] px-1.5 py-0.5 text-[11px] font-medium leading-none",
  {
    variants: {
      urgency: {
        low: "bg-secondary text-muted-foreground",
        normal: "bg-info/12 text-info",
        high: "bg-warning/15 text-warning",
        critical: "bg-destructive/12 text-destructive",
      },
    },
    defaultVariants: { urgency: "normal" },
  },
);

export const agentInboxOptionCardVariants = cva(
  "box-border flex w-full cursor-pointer appearance-none items-start gap-3 rounded-xl border-0 p-3.5 text-left transition-all duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
  {
    variants: {
      selected: {
        false:
          "bg-card shadow-[0_0_0_0.5px_var(--ui-border)] hover:bg-secondary/35 hover:shadow-[0_0_0_0.5px_var(--ui-border-strong)]",
        true: "bg-card",
      },
      tone: {
        default: "",
        approve: "",
        reject: "",
      },
    },
    compoundVariants: [
      {
        selected: true,
        tone: "default",
        className: "shadow-[0_0_0_1.5px_var(--ui-signal),0_1px_4px_rgba(0,0,0,0.04)]",
      },
      {
        selected: true,
        tone: "approve",
        className: "shadow-[0_0_0_1.5px_var(--ui-success),0_1px_4px_rgba(0,0,0,0.04)]",
      },
      {
        selected: true,
        tone: "reject",
        className: "shadow-[0_0_0_1.5px_var(--ui-destructive),0_1px_4px_rgba(0,0,0,0.04)]",
      },
    ],
    defaultVariants: { selected: false, tone: "default" },
  },
);

export const agentInboxVariantCardVariants = cva(
  "box-border flex h-full w-full cursor-pointer appearance-none flex-col gap-2.5 rounded-xl border-0 p-3.5 text-left transition-all duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
  {
    variants: {
      selected: {
        false:
          "bg-card shadow-[0_0_0_0.5px_var(--ui-border)] hover:bg-secondary/35 hover:shadow-[0_0_0_0.5px_var(--ui-border-strong)]",
        true: "bg-card shadow-[0_0_0_1.5px_var(--ui-signal),0_1px_4px_rgba(0,0,0,0.04)]",
      },
    },
    defaultVariants: { selected: false },
  },
);

export const agentInboxQueueDotVariants = cva(
  "box-border h-1.5 cursor-pointer appearance-none rounded-full border-0 p-0 transition-all duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
  {
    variants: {
      state: {
        current: "w-5 bg-signal",
        submitted: "w-2 bg-success",
        skipped: "w-2 bg-warning",
        pending: "w-2 bg-muted hover:bg-input",
      },
    },
    defaultVariants: { state: "pending" },
  },
);

export const inboxSegmentTabVariants = cva(
  "box-border inline-flex h-6 cursor-pointer appearance-none items-center justify-center gap-1 rounded-md border-0 px-1.5 text-[11px] font-medium transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring motion-reduce:transition-none",
  {
    variants: {
      active: {
        true: "bg-card text-foreground shadow-[0_0_0_0.5px_var(--ui-border)]",
        false: "bg-transparent text-muted-foreground hover:text-foreground",
      },
    },
    defaultVariants: { active: false },
  },
);

export const inboxPrimaryButtonClass =
  "box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-md border-0 bg-primary px-2.5 text-xs font-medium text-primary-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground motion-reduce:transition-none";

export const inboxSecondaryButtonClass =
  "box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-md border-0 bg-card px-2.5 text-xs font-medium text-foreground shadow-[0_0_0_0.5px_var(--ui-border)] transition-colors duration-(--ui-duration-fast) outline-none hover:bg-secondary/60 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground motion-reduce:transition-none";

export const inboxKeycapClass =
  "box-border inline-flex size-5 shrink-0 items-center justify-center rounded-[5px] bg-secondary/70 font-mono text-[11px] font-semibold text-foreground tabular-nums shadow-[0_0_0_0.5px_var(--ui-border)]";

export const inboxScrollAreaClass =
  "min-h-0 flex-1 overflow-auto outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring";
