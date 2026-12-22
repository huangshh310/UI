import type { AiAgentPlanVariant, AiPlanStepStatus } from "./ai-agent-plan.types.js";

export const PLAN_FOCUS_RING =
  "outline-none focus-visible:border-ring focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring";

export const PLAN_SHELL_CLASS: Record<AiAgentPlanVariant, string> = {
  card: "rounded-2xl border border-solid border-border/85 bg-card shadow-sm",
  timeline: "border-0 bg-transparent",
  compact: "rounded-2xl border border-solid border-border/85 bg-card shadow-xs",
};

export const PLAN_HEADER_PADDING: Record<AiAgentPlanVariant, string> = {
  card: "px-5 pt-4 pb-3.5",
  timeline: "pb-3",
  compact: "px-4 pt-3.5 pb-2.5",
};

export const PLAN_FOOTER_PADDING: Record<AiAgentPlanVariant, string> = {
  card: "px-5 py-3.5",
  timeline: "mt-3 pt-3",
  compact: "px-4 py-3",
};

export const PLAN_RESET_BTN = `inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full border border-solid border-border/85 bg-card px-3.5 font-sans text-xs font-medium text-foreground shadow-xs transition-colors hover:bg-secondary/70 ${PLAN_FOCUS_RING}`;

export const PLAN_ADVANCE_BTN = `inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full border border-solid border-foreground bg-foreground px-3.5 font-sans text-xs font-medium text-background shadow-xs transition-opacity hover:opacity-90 active:scale-[0.98] ${PLAN_FOCUS_RING}`;

export const PLAN_ROW_TONE: Record<AiPlanStepStatus, string> = {
  completed: "hover:bg-muted/40",
  running: "bg-secondary/65 hover:bg-secondary/85",
  pending: "hover:bg-muted/40",
  failed: "bg-destructive/[0.04] hover:bg-destructive/[0.06]",
  skipped: "opacity-75 hover:bg-muted/30",
};

export const PLAN_GLYPH_TONE: Record<AiPlanStepStatus, string> = {
  completed: "border border-solid border-success/25 bg-success/10 text-success",
  running: "border border-solid border-foreground/20 bg-foreground/8 text-foreground",
  pending: "border border-solid border-border bg-card text-muted-foreground",
  failed: "border border-solid border-destructive/35 bg-destructive/10 text-destructive",
  skipped: "border border-solid border-border/70 bg-muted/60 text-muted-foreground",
};
