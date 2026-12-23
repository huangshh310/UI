/**
 * AgentStepInspectorScreen 视觉变体与静态 Tailwind 类名常量。
 * 全部样式基于 --ui-* 语义 Token，无硬编码色值，无动态类名拼接。
 */
import { cva } from "class-variance-authority";

export const agentStepInspectorRootVariants = cva(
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

export const agentStepStatusBadgeVariants = cva(
  "inline-flex shrink-0 items-center gap-1 rounded-[5px] px-1.5 py-0.5 text-[10.5px] font-medium leading-none",
  {
    variants: {
      status: {
        running: "bg-info/12 text-info",
        completed: "bg-success/12 text-success",
        partial_failed: "bg-warning/15 text-warning",
        failed: "bg-destructive/12 text-destructive",
      },
    },
    defaultVariants: { status: "completed" },
  },
);

export const agentStepItemStatusBadgeVariants = cva(
  "inline-flex shrink-0 items-center gap-1 rounded-[5px] px-1.5 py-0.5 text-[10px] font-medium leading-none",
  {
    variants: {
      status: {
        passed: "bg-success/12 text-success",
        failed: "bg-destructive/12 text-destructive",
        retried: "bg-info/12 text-info",
      },
    },
    defaultVariants: { status: "passed" },
  },
);

export const agentStepItemCardVariants = cva(
  "relative box-border flex w-full flex-col gap-1.5 border-0 border-b border-border/50 px-3.5 py-2.5 text-left transition-colors duration-(--ui-duration-fast) last:border-b-0 motion-reduce:transition-none",
  {
    variants: {
      status: {
        passed: "bg-card hover:bg-secondary/35",
        failed: "bg-card hover:bg-destructive/[0.04]",
        retried: "bg-card hover:bg-secondary/35",
      },
      selected: {
        false: "",
        true: "bg-signal/[0.04] hover:bg-signal/[0.06]",
      },
    },
    defaultVariants: { status: "passed", selected: false },
  },
);

export const agentStepFilterChipVariants = cva(
  "box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center gap-1 rounded-lg border-0 px-2.5 text-[11.5px] font-medium transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
  {
    variants: {
      active: {
        false:
          "bg-card text-foreground shadow-[0_0_0_0.5px_var(--ui-border)] hover:bg-secondary/60",
        true: "bg-primary text-primary-foreground",
      },
    },
    defaultVariants: { active: false },
  },
);

export const agentStepSuccessRateVariants = cva(
  "font-mono text-[11.5px] font-semibold leading-none tabular-nums",
  {
    variants: {
      tone: {
        high: "text-success",
        medium: "text-warning",
        low: "text-destructive",
      },
    },
    defaultVariants: { tone: "high" },
  },
);

export const agentStepPrimaryButtonClass =
  "box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-lg border-0 bg-primary px-2.5 text-[11.5px] font-medium text-primary-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground motion-reduce:transition-none";

export const agentStepSecondaryButtonClass =
  "box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-lg border-0 bg-card px-2.5 text-[11.5px] font-medium text-foreground shadow-[0_0_0_0.5px_var(--ui-border)] transition-colors duration-(--ui-duration-fast) outline-none hover:bg-secondary/60 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground motion-reduce:transition-none";

export const agentStepCodeBlockClass =
  "m-0 overflow-x-auto whitespace-pre-wrap break-words rounded-lg bg-secondary/45 p-2.5 font-mono text-[11px] leading-relaxed text-foreground shadow-[0_0_0_0.5px_var(--ui-border)]";

export const agentStepScrollAreaClass =
  "min-h-0 flex-1 overflow-auto outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring";
