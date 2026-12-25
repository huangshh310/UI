import type { DataSourceProps, DataStateLabels, DataStatusProps } from "@matt-ui/ui/data-state";
import type { ComponentProps } from "react";

export type MultiAgentRunSurface = "clean" | "classic";

export type MultiAgentRunState = "running" | "done" | "stopped";

export type MultiAgentSubagentState = "queued" | "working" | "done" | "stopped";

export type MultiAgentBadgeMark =
  "prism" | "grid" | "orbit" | "spark" | "compass" | "hex" | "layers" | "pulse";

export type MultiAgentStatIcon = "clock" | "check" | "tokens" | "layers" | "activity";

export interface MultiAgentIdentity {
  id?: string;
  name: string;
  mark?: MultiAgentBadgeMark;
  color?: string;
}

export interface MultiAgentSubagent {
  id: string;
  agent: MultiAgentIdentity;
  task: string;
  state: MultiAgentSubagentState;
}

export interface MultiAgentRunGroup {
  id: string;
  title: string;
  lead: MultiAgentIdentity;
  result?: string;
  subagents: readonly MultiAgentSubagent[];
}

export interface MultiAgentRunStat {
  id?: string;
  label: string;
  value: string;
  icon?: MultiAgentStatIcon;
}

export interface MultiAgentRunData {
  goal: string;
  runs: readonly MultiAgentRunGroup[];
  state?: MultiAgentRunState;
  elapsed?: string;
  stats?: readonly MultiAgentRunStat[];
}

export interface MultiAgentRunLabels extends DataStateLabels {
  retry: string;
  emptyAgentsSummary: string;
  agentsSummary: (leadCount: number, subagentCount: number) => string;
  planning: string;
  planningDetail: string;
  runningCount: (count: number) => string;
  done: string;
  stopped: string;
  leadSubagents: (leadName: string, count: number) => string;
  elapsedLabel: string;
  stop: string;
  restart: string;
  jumpToLatest: string;
  regionLabel: (goal: string) => string;
  listLabel: string;
  toggleGroup: (title: string, expanded: boolean) => string;
}

export interface MultiAgentRunBaseProps
  extends Omit<ComponentProps<"div">, "children">, DataStatusProps {
  goal?: string;
  runs?: readonly MultiAgentRunGroup[];
  state?: MultiAgentRunState;
  elapsed?: string;
  stats?: readonly MultiAgentRunStat[];
  surface?: MultiAgentRunSurface;
  height?: number;
  onStop?: () => void;
  onRestart?: () => void;
  labels?: Partial<MultiAgentRunLabels>;
}

export type MultiAgentRunProps<TSource = MultiAgentRunData> = MultiAgentRunBaseProps &
  DataSourceProps<MultiAgentRunData, TSource>;

export interface MultiAgentRunMetrics {
  leadCount: number;
  subagentCount: number;
  workingCount: number;
  runState: MultiAgentRunState;
  pillState: "planning" | "running" | "done" | "stopped";
  pillLabel: string;
}

export interface MultiAgentRunContext {
  surface: MultiAgentRunSurface;
  labels: MultiAgentRunLabels;
  reducedMotion: boolean;
  runState: MultiAgentRunState;
}
