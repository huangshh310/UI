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
        false: "h-[780px] min-h-[640px] rounded-2xl border border-border shadow-xs",
        true: "h-full min-h-[640px]",
      },
    },
    defaultVariants: { inShell: false },
  },
);

export const agentGuardrailsSeverityBadgeVariants = cva(
  "inline-flex shrink-0 items-center gap-1 rounded-md px-1.5 py-0.5 text-[10px] font-medium leading-none",
  {
    variants: {
      severity: {
        critical: "bg-destructive/12 text-destructive",
        high: "bg-warning/14 text-warning",
        medium: "bg-info/12 text-info",
        low: "bg-muted text-muted-foreground",
      },
    },
    defaultVariants: { severity: "medium" },
  },
);

export const agentGuardrailsEventStatusVariants = cva(
  "inline-flex shrink-0 items-center rounded-full px-2 py-0.5 text-[10px] font-medium leading-none",
  {
    variants: {
      status: {
        needs_review: "bg-warning/14 text-warning",
        auto_blocked: "bg-destructive/12 text-destructive",
        approved: "bg-success/12 text-success",
        blocked: "bg-destructive/12 text-destructive",
      },
    },
    defaultVariants: { status: "needs_review" },
  },
);

export const agentGuardrailsLaneMarkerVariants = cva(
  "absolute top-1/2 box-border flex h-6 -translate-x-1/2 -translate-y-1/2 cursor-pointer appearance-none items-center gap-1 rounded-full border px-2 text-[10px] font-medium shadow-xs transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
  {
    variants: {
      severity: {
        critical: "border-destructive bg-destructive/12 text-destructive",
        high: "border-warning bg-warning/14 text-warning",
        medium: "border-info/30 bg-info/12 text-info",
        low: "border-border bg-secondary text-foreground",
      },
      selected: {
        false: "",
        true: "z-10 ring-2 ring-ring",
      },
    },
    defaultVariants: { severity: "medium", selected: false },
  },
);

export const agentGuardrailsEventRowVariants = cva(
  "box-border flex w-full cursor-pointer appearance-none items-center justify-between gap-2 rounded-xl border px-3 py-2 text-left text-xs transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring motion-reduce:transition-none",
  {
    variants: {
      selected: {
        false: "border-border bg-card hover:bg-accent/40",
        true: "border-border bg-secondary/75 ring-1 ring-ring/45 ring-1 ring-ring",
      },
    },
    defaultVariants: { selected: false },
  },
);

export const agentGuardrailsSwitchTrackVariants = cva(
  "relative box-border inline-flex h-5 w-9 shrink-0 cursor-pointer appearance-none items-center rounded-full border p-0.5 transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
  {
    variants: {
      checked: {
        true: "border-transparent bg-primary",
        false: "border-border bg-muted",
      },
    },
    defaultVariants: { checked: false },
  },
);

export const agentGuardrailsSwitchThumbVariants = cva(
  "pointer-events-none block size-3.5 rounded-full bg-background transition-transform duration-(--ui-duration-fast) motion-reduce:transition-none",
  {
    variants: {
      checked: {
        true: "translate-x-4",
        false: "translate-x-0",
      },
    },
    defaultVariants: { checked: false },
  },
);

export const agentGuardrailsFilterChipVariants = cva(
  "box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center gap-1 rounded-lg border px-2.5 text-xs font-medium transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
  {
    variants: {
      active: {
        false: "border-border bg-card text-muted-foreground hover:bg-accent hover:text-foreground",
        true: "border-info/30 bg-info/12 text-info",
      },
    },
    defaultVariants: { active: false },
  },
);

export const agentGuardrailsApproveButtonClass =
  "box-border inline-flex h-8 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-lg border-0 bg-primary px-3 text-xs font-medium text-primary-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground motion-reduce:transition-none";

export const agentGuardrailsBlockButtonClass =
  "box-border inline-flex h-8 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-lg border border-destructive bg-destructive/12 px-3 text-xs font-medium text-destructive transition-colors duration-(--ui-duration-fast) outline-none hover:bg-destructive/20 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground motion-reduce:transition-none";

export const agentGuardrailsScrollAreaClass =
  "min-h-0 flex-1 overflow-auto outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring";
