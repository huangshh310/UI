/**
 * AgentHandoffsScreen 视觉变体与静态 Tailwind 类名常量。
 * 全部样式基于 --ui-* 语义 Token，无硬编码色值，无动态类名拼接。
 */
import { cva } from "class-variance-authority";

export const agentHandoffsRootVariants = cva(
  "@container relative box-border flex w-full min-w-0 flex-col overflow-hidden bg-card text-sm text-foreground antialiased",
  {
    variants: {
      inShell: {
        false: "h-[800px] min-h-[660px] rounded-2xl shadow-[0_0_0_0.5px_var(--ui-border)]",
        true: "h-full min-h-0 bg-card",
      },
    },
    defaultVariants: { inShell: false },
  },
);

export const agentHandoffsRoleBadgeVariants = cva(
  "inline-flex shrink-0 items-center gap-1 rounded-[5px] px-1.5 py-0.5 text-[10px] font-medium leading-tight",
  {
    variants: {
      role: {
        human: "bg-warning/14 text-warning",
        agent: "bg-info/12 text-info",
        tool: "bg-secondary text-muted-foreground",
      },
    },
    defaultVariants: { role: "agent" },
  },
);

export const agentHandoffsInitialBadgeVariants = cva(
  "inline-flex shrink-0 items-center justify-center rounded-[5px] font-semibold leading-none",
  {
    variants: {
      role: {
        human: "bg-warning/14 text-warning",
        agent: "bg-info/12 text-info",
        tool: "bg-success/12 text-success",
      },
      size: {
        xs: "size-4 text-[9px]",
        sm: "size-5 text-[10px]",
        md: "size-6 text-[11px]",
      },
    },
    defaultVariants: { role: "agent", size: "sm" },
  },
);

export const agentHandoffsStatusBadgeVariants = cva(
  "inline-flex shrink-0 items-center gap-1 rounded-[5px] px-1.5 py-0.5 text-[10px] font-medium leading-tight",
  {
    variants: {
      status: {
        completed: "bg-success/12 text-success",
        active: "bg-info/12 text-info",
        pending_approval: "bg-warning/14 text-warning",
        approved: "bg-success/12 text-success",
        rejected: "bg-destructive/12 text-destructive",
      },
    },
    defaultVariants: { status: "completed" },
  },
);

export const agentHandoffsRunStatusVariants = cva(
  "inline-flex shrink-0 items-center gap-1 rounded-[5px] px-1.5 py-0.5 text-[10.5px] font-medium leading-tight",
  {
    variants: {
      status: {
        running: "bg-info/12 text-info",
        awaiting_approval: "bg-warning/14 text-warning",
        completed: "bg-success/12 text-success",
        rejected: "bg-destructive/12 text-destructive",
      },
    },
    defaultVariants: { status: "running" },
  },
);

export const agentHandoffsNodeCardVariants = cva(
  "box-border flex h-[80px] w-full cursor-pointer appearance-none flex-col justify-between rounded-xl border-0 px-2.5 py-2 text-left text-xs transition-all duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
  {
    variants: {
      status: {
        completed: "bg-card shadow-[0_0_0_0.5px_var(--ui-border)] hover:bg-secondary/45",
        active: "bg-secondary/45 shadow-[0_0_0_0.5px_var(--ui-signal)] hover:bg-secondary/65",
        pending_approval:
          "bg-warning/[0.06] shadow-[0_0_0_0.5px_var(--ui-warning)] hover:bg-warning/10",
        approved: "bg-card shadow-[0_0_0_0.5px_var(--ui-success)] hover:bg-success/[0.06]",
        rejected:
          "bg-destructive/[0.05] shadow-[0_0_0_0.5px_var(--ui-destructive)] hover:bg-destructive/10",
      },
      selected: {
        false: "",
        true: "bg-card shadow-[0_0_0_1.5px_var(--ui-ring)]",
      },
    },
    defaultVariants: { status: "completed", selected: false },
  },
);

export const agentHandoffsFilterChipVariants = cva(
  "box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center gap-1 rounded-md border-0 px-2 text-[11.5px] font-medium transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
  {
    variants: {
      active: {
        false:
          "bg-card text-muted-foreground shadow-[0_0_0_0.5px_var(--ui-border)] hover:bg-secondary/60 hover:text-foreground",
        true: "bg-info/12 text-info shadow-[0_0_0_0.5px_var(--ui-signal)]",
      },
    },
    defaultVariants: { active: false },
  },
);

export const agentHandoffsListRowVariants = cva(
  "relative box-border flex w-full cursor-pointer appearance-none flex-wrap items-center justify-between gap-2 border-0 border-b border-border/50 px-4 py-2.5 text-left transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
  {
    variants: {
      selected: {
        true: "bg-secondary/55 before:absolute before:inset-y-0 before:left-0 before:w-0.5 before:bg-signal",
        false: "bg-card hover:bg-secondary/35",
      },
    },
    defaultVariants: { selected: false },
  },
);

export const agentHandoffsApproveButtonClass =
  "box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-lg border-0 bg-primary px-2.5 text-[11.5px] font-medium text-primary-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:bg-secondary disabled:text-muted-foreground motion-reduce:transition-none";

export const agentHandoffsRejectButtonClass =
  "box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-lg border-0 bg-card px-2.5 text-[11.5px] font-medium text-destructive shadow-[0_0_0_0.5px_var(--ui-border)] transition-colors duration-(--ui-duration-fast) outline-none hover:bg-destructive/10 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground motion-reduce:transition-none";

export const agentHandoffsScrollAreaClass =
  "min-h-0 flex-1 overflow-auto outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring";
