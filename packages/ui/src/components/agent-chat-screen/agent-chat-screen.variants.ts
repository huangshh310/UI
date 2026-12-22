import { cva } from "class-variance-authority";

export const agentChatRootVariants = cva(
  "@container relative box-border flex w-full min-w-0 flex-col bg-card text-sm text-foreground antialiased",
  {
    variants: {
      inShell: {
        true: "min-h-full",
        false: "h-[680px] min-h-[560px] overflow-hidden rounded-2xl border border-border",
      },
    },
    defaultVariants: { inShell: false },
  },
);

export const agentChatStatusBadgeVariants = cva(
  "inline-flex shrink-0 items-center gap-1.5 rounded-full px-2 py-0.5 text-[11px] font-medium",
  {
    variants: {
      status: {
        idle: "bg-muted text-muted-foreground",
        running: "bg-secondary text-foreground",
        waiting: "bg-warning/14 text-warning",
        done: "bg-success/12 text-success",
        error: "bg-destructive/12 text-destructive",
      },
    },
    defaultVariants: { status: "idle" },
  },
);

export const agentChatStatusDotVariants = cva("size-1.5 shrink-0 rounded-full", {
  variants: {
    status: {
      idle: "bg-muted-foreground",
      running: "bg-primary",
      waiting: "bg-warning",
      done: "bg-success",
      error: "bg-destructive",
    },
  },
  defaultVariants: { status: "idle" },
});

export const agentChatWorkerCardVariants = cva(
  "box-border flex w-full cursor-pointer appearance-none flex-col gap-2 rounded-xl border p-3 text-left transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
  {
    variants: {
      selected: {
        true: "border-border bg-secondary shadow-xs/70",
        false: "border-border bg-card hover:bg-accent/50",
      },
    },
    defaultVariants: { selected: false },
  },
);

export const agentChatMessageBubbleVariants = cva(
  "box-border flex max-w-[88%] flex-col gap-1.5 rounded-2xl px-3.5 py-2.5 text-[13px] leading-relaxed",
  {
    variants: {
      role: {
        user: "ml-auto bg-primary text-primary-foreground",
        orchestrator: "mr-auto border border-border bg-background text-foreground",
        agent: "mr-auto border border-border bg-secondary/60 text-foreground",
      },
    },
    defaultVariants: { role: "orchestrator" },
  },
);

export const agentChatInputClass =
  "box-border w-full rounded-lg border border-border bg-card px-2.5 py-1.5 text-xs text-foreground transition-colors duration-(--ui-duration-fast) outline-none placeholder:text-muted-foreground focus:border-ring/50 focus:ring-2 focus:ring-ring/20";

export const agentChatScrollClass =
  "min-h-0 flex-1 overflow-y-auto outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring";

export const agentChatPrimaryButtonClass =
  "box-border inline-flex cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-lg border-0 bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground";

export const agentChatSecondaryButtonClass =
  "box-border inline-flex cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-lg border border-border bg-card px-3 py-1.5 text-xs font-medium text-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-accent focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:text-muted-foreground";
