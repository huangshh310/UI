/**
 * AgentInboxBoardScreen 视觉变体与静态 Tailwind 类名常量。
 * 全部样式基于 --ui-* 语义 Token，无硬编码色值，无动态类名拼接。
 */
import { cva } from "class-variance-authority";

export const agentInboxBoardRootVariants = cva(
  "@container relative box-border flex w-full min-w-0 flex-col overflow-hidden bg-card text-sm text-foreground antialiased",
  {
    variants: {
      inShell: {
        false: "h-[760px] min-h-[620px] rounded-2xl shadow-[0_0_0_0.5px_var(--ui-border)]",
        true: "h-full min-h-0 bg-card",
      },
    },
    defaultVariants: { inShell: false },
  },
);

export const agentInboxColumnDotVariants = cva("inline-block size-1.5 shrink-0 rounded-full", {
  variants: {
    column: {
      needs_you: "bg-warning",
      running: "bg-signal",
      done: "bg-success",
    },
  },
  defaultVariants: { column: "needs_you" },
});

export const agentInboxColumnBadgeVariants = cva(
  "inline-flex shrink-0 items-center rounded-[5px] px-1.5 py-0.5 text-[10.5px] font-medium leading-none tabular-nums",
  {
    variants: {
      column: {
        needs_you: "bg-warning/14 text-warning",
        running: "bg-info/12 text-info",
        done: "bg-success/12 text-success",
      },
    },
    defaultVariants: { column: "needs_you" },
  },
);

export const agentInboxRiskBadgeVariants = cva(
  "inline-flex shrink-0 items-center gap-1 rounded-[5px] px-1.5 py-0.5 text-[10.5px] font-medium leading-none",
  {
    variants: {
      risk: {
        low: "bg-success/12 text-success",
        medium: "bg-warning/14 text-warning",
        high: "bg-destructive/12 text-destructive",
      },
    },
    defaultVariants: { risk: "low" },
  },
);

export const agentInboxLogLevelVariants = cva(
  "inline-flex shrink-0 items-center rounded-[5px] px-1.5 py-0.5 font-mono text-[10px] font-medium uppercase leading-none",
  {
    variants: {
      level: {
        info: "bg-secondary text-muted-foreground",
        warn: "bg-warning/14 text-warning",
        error: "bg-destructive/12 text-destructive",
      },
    },
    defaultVariants: { level: "info" },
  },
);

export const agentInboxTaskCardVariants = cva(
  "box-border flex w-full cursor-pointer appearance-none flex-col gap-2 rounded-lg border-0 bg-card p-3 text-left transition-shadow duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
  {
    variants: {
      selected: {
        false: "shadow-[0_0_0_0.5px_var(--ui-border)] hover:shadow-xs",
        true: "shadow-[0_0_0_0.5px_var(--ui-border)] ring-1 ring-signal",
      },
    },
    defaultVariants: { selected: false },
  },
);

export const agentInboxFilterChipVariants = cva(
  "box-border inline-flex h-6 shrink-0 cursor-pointer appearance-none items-center gap-1 rounded-full border-0 px-2.5 text-[11.5px] font-medium transition-all duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring motion-reduce:transition-none",
  {
    variants: {
      active: {
        false: "bg-transparent text-muted-foreground hover:bg-secondary/70 hover:text-foreground",
        true: "bg-secondary text-foreground shadow-[0_0_0_0.5px_var(--ui-border)]",
      },
    },
    defaultVariants: { active: false },
  },
);

export const agentInboxInputClass =
  "box-border h-7 rounded-md border-0 bg-secondary/45 px-2.5 text-xs text-foreground shadow-[0_0_0_0.5px_var(--ui-border)] outline-none transition-colors duration-(--ui-duration-fast) placeholder:text-muted-foreground focus-visible:bg-card focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring motion-reduce:transition-none";

export const agentInboxPrimaryButtonClass =
  "box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-md border-0 bg-primary px-2.5 text-xs font-medium text-primary-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground motion-reduce:transition-none";

export const agentInboxSecondaryButtonClass =
  "box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1 rounded-md border-0 bg-card px-2.5 text-xs font-medium text-foreground shadow-[0_0_0_0.5px_var(--ui-border)] transition-colors duration-(--ui-duration-fast) outline-none hover:bg-secondary/60 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground motion-reduce:transition-none";

export const agentInboxIconButtonClass =
  "box-border inline-flex size-6 shrink-0 cursor-pointer appearance-none items-center justify-center rounded-md border-0 bg-transparent p-0 text-muted-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-secondary/80 hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring motion-reduce:transition-none";

export const agentInboxScrollAreaClass =
  "min-h-0 flex-1 overflow-auto outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring";
