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
        false: "h-[740px] min-h-[600px] rounded-2xl border border-border shadow-xs",
        true: "h-full min-h-[600px]",
      },
    },
    defaultVariants: { embedded: false },
  },
);

export const agentInboxKindBadgeVariants = cva(
  "box-border inline-flex shrink-0 items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-medium leading-none",
  {
    variants: {
      kind: {
        choice: "bg-info/12 text-info",
        variants: "bg-secondary text-foreground",
        approval: "bg-warning/14 text-warning",
      },
    },
    defaultVariants: { kind: "choice" },
  },
);

export const agentInboxUrgencyBadgeVariants = cva(
  "box-border inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium leading-none",
  {
    variants: {
      urgency: {
        low: "bg-muted text-muted-foreground",
        normal: "bg-secondary text-foreground",
        high: "bg-warning/14 text-warning",
        critical: "bg-destructive/12 text-destructive",
      },
    },
    defaultVariants: { urgency: "normal" },
  },
);

export const agentInboxOptionCardVariants = cva(
  "box-border flex w-full cursor-pointer appearance-none items-start gap-3 rounded-xl border p-3.5 text-left transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
  {
    variants: {
      selected: {
        false: "border-border bg-card hover:bg-accent/40",
        true: "ring-2 ring-ring",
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
        className: "border-border bg-secondary/75 ring-1 ring-ring/45",
      },
      { selected: true, tone: "approve", className: "border-success bg-success/12" },
      { selected: true, tone: "reject", className: "border-destructive bg-destructive/12" },
    ],
    defaultVariants: { selected: false, tone: "default" },
  },
);

export const agentInboxVariantCardVariants = cva(
  "box-border flex h-full w-full cursor-pointer appearance-none flex-col gap-2.5 rounded-xl border p-3.5 text-left transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
  {
    variants: {
      selected: {
        false: "border-border bg-card hover:bg-accent/40",
        true: "border-border bg-secondary/75 ring-1 ring-ring/45 ring-2 ring-ring",
      },
    },
    defaultVariants: { selected: false },
  },
);

export const agentInboxQueueDotVariants = cva(
  "box-border h-2 cursor-pointer appearance-none rounded-full border-0 p-0 transition-all duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
  {
    variants: {
      state: {
        current: "w-6 bg-primary",
        submitted: "w-2.5 bg-success",
        skipped: "w-2.5 bg-warning",
        pending: "w-2.5 bg-muted hover:bg-input",
      },
    },
    defaultVariants: { state: "pending" },
  },
);

export const inboxPrimaryButtonClass =
  "box-border inline-flex h-9 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-lg border-0 bg-primary px-3.5 text-xs font-medium text-primary-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground motion-reduce:transition-none";

export const inboxSecondaryButtonClass =
  "box-border inline-flex h-8 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-lg border border-border bg-card px-2.5 text-xs font-medium text-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-accent focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground motion-reduce:transition-none";

export const inboxKeycapClass =
  "box-border inline-flex size-5 shrink-0 items-center justify-center rounded-md border border-border shadow-xs bg-background font-mono text-[11px] font-semibold text-foreground";

export const inboxScrollAreaClass =
  "min-h-0 flex-1 overflow-auto outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring";
