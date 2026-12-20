import type { DataSourceProps, DataStateLabels, DataStatusProps } from "@matt-ui/ui/data-state";
import type { ComponentProps, ReactNode } from "react";

export type LaneTaskStatus = "done" | "running" | "waiting" | "failed";

export interface LaneAgent {
  id: string;
  name: string;
  model?: string;
  avatar?: ReactNode;
}

export interface LaneTask {
  id: string;
  agentId: string;
  title: string;
  status: LaneTaskStatus;
  start: number;
  end?: number;
  handoffTo?: string;
  ask?: string;
  summary?: readonly string[] | string;
  tools?: readonly ReactNode[];
}

export interface AgentLanesData {
  agents: readonly LaneAgent[];
  tasks: readonly LaneTask[];
}

export interface AgentLanesLabels extends DataStateLabels {
  title: string;
  statusDone: string;
  statusRunning: string;
  statusWaiting: string;
  statusFailed: string;
  agentIdle: string;
  runningCount: (count: number) => string;
  waitingCount: (count: number) => string;
  noWaiting: string;
  windowSpan: (duration: string) => string;
  nowTick: string;
  durationSeconds: (seconds: number) => string;
  durationMinutes: (minutes: number) => string;
  defaultAsk: string;
  approve: string;
  reject: string;
  openAction: string;
  approvalDialogLabel: (title: string) => string;
  detailDialogLabel: (title: string) => string;
  taskAriaLabel: (title: string, status: string, agent: string, duration: string) => string;
}

export interface AgentLanesBaseProps
  extends Omit<ComponentProps<"article">, "children" | "title">, DataStatusProps {
  title?: ReactNode;
  span?: number;
  now?: number;
  openTaskId?: string | null;
  defaultOpenTaskId?: string | null;
  onOpenTaskIdChange?: (taskId: string | null) => void;
  onApprove?: (task: LaneTask) => void;
  onReject?: (task: LaneTask) => void;
  onOpen?: (task: LaneTask) => void;
  formatValue?: (ms: number) => string;
  labels?: Partial<AgentLanesLabels>;
}

export type AgentLanesProps<TSource = AgentLanesData> = AgentLanesBaseProps &
  DataSourceProps<AgentLanesData, TSource>;
