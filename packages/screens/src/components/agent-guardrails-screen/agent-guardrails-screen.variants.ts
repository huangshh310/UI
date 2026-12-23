/**
 * AgentGuardrailsScreen 视觉变体与静态 Tailwind 类名常量。
 * 全部样式基于 --ui-* 语义 Token，无硬编码色值，无动态类名拼接。
 */
import { cva } from "class-variance-authority";

export const agentGuardrailsRootVariants = cva(
  "@container relative box-border flex w-full min-w-0 flex-col overflow-hidden bg-card text-sm text-foreground antialiased",
  {
    variants: {
      inShell: {
        false: "h-[780px] min-h-[640px] rounded-2xl shadow-[0_0_0_0.5px_var(--ui-border)]",
        true: "h-full min-h-0 bg-card",
      },
    },
    defaultVariants: { inShell: false },
  },
);

export const agentGuardrailsSeverityBadgeVariants = cva(
  "inline-flex shrink-0 items-center gap-1 rounded-[5px] px-1.5 py-0.5 text-[10px] font-medium leading-none",
  {
    variants: {
      severity: {
        critical: "bg-destructive/12 text-destructive",
        high: "bg-warning/15 text-warning",
        medium: "bg-info/12 text-info",
        low: "bg-secondary text-muted-foreground",
      },
    },
    defaultVariants: { severity: "medium" },
  },
);

export const agentGuardrailsEventStatusVariants = cva(
  "inline-flex shrink-0 items-center rounded-[5px] px-1.5 py-0.5 text-[10px] font-medium leading-none",
  {
    variants: {
      status: {
        needs_review: "bg-warning/15 text-warning",
        auto_blocked: "bg-destructive/12 text-destructive",
        approved: "bg-success/12 text-success",
        blocked: "bg-destructive/12 text-destructive",
      },
    },
    defaultVariants: { status: "needs_review" },
  },
);

export const agentGuardrailsLaneMarkerVariants = cva(
  "absolute top-1/2 box-border flex h-5 -translate-x-1/2 -translate-y-1/2 cursor-pointer appearance-none items-center gap-1 rounded-[5px] border-0 px-1.5 text-[10px] font-medium transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
  {
    variants: {
      severity: {
        critical: "bg-destructive/12 text-destructive shadow-[0_0_0_0.5px_var(--ui-destructive)]",
        high: "bg-warning/15 text-warning shadow-[0_0_0_0.5px_var(--ui-warning)]",
        medium: "bg-info/12 text-info shadow-[0_0_0_0.5px_var(--ui-info)]",
        low: "bg-secondary text-muted-foreground shadow-[0_0_0_0.5px_var(--ui-border)]",
      },
      selected: {
        false: "",
        true: "z-10 shadow-[0_0_0_1.5px_var(--ui-ring)]",
      },
    },
    defaultVariants: { severity: "medium", selected: false },
  },
);

export const agentGuardrailsEventRowVariants = cva(
  "relative box-border flex w-full cursor-pointer appearance-none items-center justify-between gap-2 border-0 border-b border-border/50 px-3 py-2 text-left text-xs transition-colors duration-(--ui-duration-fast) outline-none last:border-b-0 focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
  {
    variants: {
      selected: {
        false: "bg-card hover:bg-secondary/35",
        true: "bg-secondary/55 before:absolute before:inset-y-0 before:left-0 before:w-0.5 before:bg-signal",
      },
    },
    defaultVariants: { selected: false },
  },
);

export const agentGuardrailsSwitchTrackVariants = cva(
  "relative box-border inline-flex h-4 w-7 shrink-0 cursor-pointer appearance-none items-center rounded-full border-0 p-0.5 transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
  {
    variants: {
      checked: {
        true: "bg-primary",
        false: "bg-secondary shadow-[0_0_0_0.5px_var(--ui-border)]",
      },
    },
    defaultVariants: { checked: false },
  },
);

export const agentGuardrailsSwitchThumbVariants = cva(
  "pointer-events-none block size-3 rounded-full bg-background shadow-xs transition-transform duration-(--ui-duration-fast) motion-reduce:transition-none",
  {
    variants: {
      checked: {
        true: "translate-x-3",
        false: "translate-x-0",
      },
    },
    defaultVariants: { checked: false },
  },
);

export const agentGuardrailsFilterChipVariants = cva(
  "box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center gap-1 rounded-md border-0 px-2.5 text-xs font-medium transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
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

export const agentGuardrailsApproveButtonClass =
  "box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-md border-0 bg-primary px-2.5 text-xs font-medium text-primary-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground motion-reduce:transition-none";

export const agentGuardrailsBlockButtonClass =
  "box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-md border-0 bg-card px-2.5 text-xs font-medium text-destructive shadow-[0_0_0_0.5px_var(--ui-border)] transition-colors duration-(--ui-duration-fast) outline-none hover:bg-destructive/12 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground motion-reduce:transition-none";

export const agentGuardrailsScrollAreaClass =
  "min-h-0 flex-1 overflow-auto outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring";
