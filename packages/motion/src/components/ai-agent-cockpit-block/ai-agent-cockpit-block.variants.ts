import type { AiCockpitMode, AiCockpitVariant } from "./ai-agent-cockpit-block.types.js";

export const COCKPIT_FOCUS_RING =
  "outline-none focus-visible:border-ring focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring";

export const COCKPIT_SURFACE_CLASS: Record<AiCockpitVariant, string> = {
  default: "border-border bg-card shadow-xs",
  elevated: "border-border bg-card shadow-sm",
  studio: "border-border bg-card shadow-sm ring-1 ring-border/50",
};

export const COCKPIT_MODE_DOT_CLASS: Record<AiCockpitMode, string> = {
  chat: "bg-foreground/75",
  voice: "bg-signal",
  research: "bg-signal",
};
