import type { DataSourceProps, DataStateLabels, DataStatusProps } from "@matt-ui/ui/data-state";
import type { ComponentProps } from "react";

export type AgentIslandSurface = "clean" | "classic";

export type IslandStepKind = "think" | "search" | "read" | "edit" | "run" | "write" | "tool";

export interface IslandStep {
  id: string;
  kind?: IslandStepKind;
  label: string;
  detail?: string;
}

export type IslandStatus = "idle" | "working" | "paused" | "done";

export interface IslandAgent {
  id?: string;
  name: string;
  color?: string;
}

export interface AgentIslandData {
  steps: readonly IslandStep[];
  agent?: IslandAgent;
  runStatus?: IslandStatus;
  progress?: number;
  elapsed?: number;
  summary?: string;
}

export interface AgentIslandAriaParams {
  agentName: string;
  statusText: string;
  stepLabel: string;
  elapsedText: string;
  expandAction: string;
}

export interface AgentIslandLabels extends DataStateLabels {
  retry: string;
  ready: string;
  working: string;
  paused: string;
  done: string;
  noSteps: string;
  pause: string;
  resume: string;
  stop: string;
  expandAction: string;
  collapseAction: string;
  defaultAgentName: string;
  stepsListLabel: string;
  collapsedAriaSummary: (params: AgentIslandAriaParams) => string;
}

export interface AgentIslandBaseProps
  extends Omit<ComponentProps<"div">, "children">, DataStatusProps {
  steps?: readonly IslandStep[];
  agent?: IslandAgent;
  runStatus?: IslandStatus;
  progress?: number;
  elapsed?: number;
  summary?: string;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  onPauseChange?: (paused: boolean) => void;
  onStop?: () => void;
  label?: string;
  surface?: AgentIslandSurface;
  labels?: Partial<AgentIslandLabels>;
}

export type AgentIslandProps<TSource = AgentIslandData> = AgentIslandBaseProps &
  DataSourceProps<AgentIslandData, TSource>;

export interface IslandPanelContext {
  idPrefix: string;
  labels: AgentIslandLabels;
  reducedMotion: boolean;
}
