import { cva } from "class-variance-authority";

export const agentChatRootVariants = cva(
  "@container relative box-border flex w-full min-w-0 flex-col bg-card text-sm text-foreground antialiased",
  {
    variants: {
      inShell: {
        true: "h-full min-h-0",
        false: "h-[740px] min-h-[560px] overflow-hidden rounded-2xl border border-border",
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
        idle: "bg-secondary text-muted-foreground",
        running: "bg-signal/10 text-signal",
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
      running: "bg-signal",
      waiting: "bg-warning",
      done: "bg-success",
      error: "bg-destructive",
    },
  },
  defaultVariants: { status: "idle" },
});

export const agentChatWorkerCardVariants = cva(
  "box-border inline-flex cursor-pointer appearance-none items-center gap-1.5 rounded-lg border-0 px-2.5 py-1 text-[11.5px] transition-all duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
  {
    variants: {
      selected: {
        true: "bg-card font-medium text-foreground shadow-[0_0_0_0.5px_var(--ui-border),0_1px_2px_rgba(0,0,0,0.05)]",
        false:
          "bg-secondary/65 font-normal text-muted-foreground shadow-[0_0_0_0.5px_transparent] hover:bg-secondary hover:text-foreground",
      },
    },
    defaultVariants: { selected: false },
  },
);

export const agentChatMessageBubbleVariants = cva(
  "box-border flex flex-col gap-2 text-[13px] leading-[1.6]",
  {
    variants: {
      role: {
        user: "ml-auto max-w-[78%] rounded-2xl bg-secondary px-3.5 py-2 text-foreground",
        orchestrator: "w-full text-foreground",
        agent: "w-full text-foreground",
      },
    },
    defaultVariants: { role: "orchestrator" },
  },
);

export const agentChatHairlineCardClass =
  "rounded-xl bg-card shadow-[0_0_0_0.5px_var(--ui-border),0_1px_2px_rgba(0,0,0,0.025)]";

export const agentChatComposerCardClass =
  "rounded-2xl bg-card px-3.5 pt-3 pb-2.5 shadow-[0_0_0_0.5px_var(--ui-border),0_1px_3px_rgba(0,0,0,0.03)] transition-shadow duration-(--ui-duration-fast) focus-within:shadow-[0_0_0_1px_var(--ui-ring),0_2px_8px_rgba(0,0,0,0.04)]";

export const agentChatComposerIconBtnClass =
  "box-border inline-flex size-7 cursor-pointer appearance-none items-center justify-center rounded-lg border-0 bg-transparent text-muted-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-secondary hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring";

export const agentChatComposerApprovalVariants = cva(
  "box-border inline-flex h-7 cursor-pointer appearance-none items-center gap-1 rounded-lg border-0 px-2 text-[11.5px] transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring",
  {
    variants: {
      active: {
        true: "bg-secondary font-medium text-foreground",
        false: "bg-transparent text-muted-foreground hover:bg-secondary/70 hover:text-foreground",
      },
    },
    defaultVariants: { active: false },
  },
);

export const agentChatComposerSendBtnClass =
  "box-border inline-flex size-7 cursor-pointer appearance-none items-center justify-center rounded-lg border-0 bg-primary text-primary-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:bg-secondary disabled:text-muted-foreground";

export const agentChatInputClass =
  "box-border w-full rounded-lg border-0 bg-card px-2.5 py-1.5 text-[12px] text-foreground shadow-[0_0_0_0.5px_var(--ui-border)] transition-shadow duration-(--ui-duration-fast) outline-none placeholder:text-muted-foreground focus:shadow-[0_0_0_1px_var(--ui-ring)]";

export const agentChatScrollClass =
  "min-h-0 flex-1 overflow-y-auto outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring";

export const agentChatPrimaryButtonClass =
  "box-border inline-flex cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-lg border-0 bg-primary px-3 py-1.5 text-[12px] font-medium text-primary-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:bg-secondary disabled:text-muted-foreground";

export const agentChatSecondaryButtonClass =
  "box-border inline-flex cursor-pointer appearance-none items-center justify-center gap-1 rounded-lg border-0 bg-card px-2.5 py-1.5 text-[12px] font-medium text-foreground shadow-[0_0_0_0.5px_var(--ui-border)] transition-colors duration-(--ui-duration-fast) outline-none hover:bg-secondary/70 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:text-muted-foreground";
