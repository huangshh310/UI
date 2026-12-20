import type { AiCockpitMode, AiCockpitVariant } from "./ai-agent-cockpit-block.types.js";

export const COCKPIT_FOCUS_RING =
  "outline-none focus-visible:border-ring focus-visible:ring-1 focus-visible:ring-ring focus-visible:ring-inset";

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
