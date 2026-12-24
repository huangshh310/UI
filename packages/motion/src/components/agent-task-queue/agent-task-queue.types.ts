import type { DataSourceProps, DataStateLabels, DataStatusProps } from "@matt-ui/ui/data-state";
import type { ComponentProps } from "react";

export type AgentTaskQueueSurface = "clean" | "classic";

export type TaskQueueJobIcon =
  | "credit-card"
  | "message"
  | "package"
  | "file"
  | "mail"
  | "shield"
  | "database"
  | "terminal"
  | "wrench";

export interface TaskQueueAgent {
  id?: string;
  name: string;
  color?: string;
}

export interface TaskQueueJob {
  id: string;
  title: string;
  description: string;
  icon?: TaskQueueJobIcon;
  progress?: number;
  durationSec?: number;
  durationLabel?: string;
  toolCount?: number;
}

export interface AgentTaskQueueData {
  agent?: TaskQueueAgent;
  jobs: readonly TaskQueueJob[];
  completedToday?: number;
}

export interface AgentTaskQueueLabels extends DataStateLabels {
  retry: string;
  defaultAgentName: string;
  waitingSuffix: string;
  showAll: string;
  collapseStack: string;
  expandStage: string;
  workingNow: string;
  completed: string;
  upNext: string;
  queuedAt: (rank: number) => string;
  prioritize: string;
  remove: string;
  doneTodaySuffix: string;
  serialExecution: string;
  pausedWhileBrowsing: string;
  queueRegionLabel: (agentName: string) => string;
  taskListLabel: string;
  durationAria: (text: string) => string;
  toolsAria: (count: number) => string;
}

export interface AgentTaskQueueBaseProps
  extends Omit<ComponentProps<"div">, "children">, DataStatusProps {
  agent?: TaskQueueAgent;
  jobs?: readonly TaskQueueJob[];
  completedToday?: number;
  surface?: AgentTaskQueueSurface;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  onJobsChange?: (jobs: TaskQueueJob[]) => void;
  onHoldChange?: (held: boolean) => void;
  labels?: Partial<AgentTaskQueueLabels>;
}

export type AgentTaskQueueProps<TSource = AgentTaskQueueData> = AgentTaskQueueBaseProps &
  DataSourceProps<AgentTaskQueueData, TSource>;

export interface TaskQueueCardMotion {
  y: number;
  scale: number;
  opacity: number;
  zIndex: number;
  hiddenInStack: boolean;
}

export interface TaskQueueRenderContext {
  stageId: string;
  surface: AgentTaskQueueSurface;
  labels: AgentTaskQueueLabels;
  reducedMotion: boolean;
}
