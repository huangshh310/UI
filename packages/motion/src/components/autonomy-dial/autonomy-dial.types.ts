import type { ComponentProps, ReactNode } from "react";

export type AutonomyLevel = 0 | 1 | 2;

export type AgentActionRisk = "safe" | "risky" | "destructive";

export interface AgentAction {
  id: string;
  label: string;
  detail?: string;
  risk: AgentActionRisk;
  icon?: ReactNode;
}

export interface AutonomyDialProps extends Omit<ComponentProps<"div">, "children"> {
  actions: readonly AgentAction[];
  level?: AutonomyLevel;
  defaultLevel?: AutonomyLevel;
  onLevelChange?: (level: AutonomyLevel) => void;
  pinned?: readonly string[];
  defaultPinned?: readonly string[];
  onPinnedChange?: (pinned: string[]) => void;
  title?: string;
  subtitle?: string;
}
