import type { DataSourceProps, DataStateLabels, DataStatusProps } from "@matt-ui/ui/data-state";
import type { ComponentProps, ReactNode } from "react";

export type FleetStatus = "queued" | "running" | "waiting" | "done" | "failed" | "stopped";

export type FleetAction = "approve" | "reject" | "retry" | "dismiss";

export interface FleetStep {
  title: string;
  status?: FleetStatus;
  tool?: ReactNode;
  took?: number | string;
}

export interface FleetAgent {
  id: string;
  name: string;
  task: string;
  model?: string;
  avatar?: ReactNode;
  tools?: readonly ReactNode[];
  status: FleetStatus;
  steps?: readonly FleetStep[];
  cost?: number;
  started?: number;
  ended?: number;
  children?: readonly FleetAgent[];
  ask?: string;
  error?: string;
}

export type AgentFleetItem = FleetAgent;

export type AgentFleetData = readonly FleetAgent[];

export interface AgentFleetLabels extends DataStateLabels {
  title: string;
  statusRunning: string;
  statusDone: string;
  statusWaiting: string;
  statusFailed: string;
  statusQueued: string;
  statusStopped: string;
  summaryCounts: (leads: number, subagents: number) => string;
  summaryRunning: (count: number) => string;
  summaryWaiting: (count: number) => string;
  progressWaiting: (count: number) => string;
  progressFailed: (count: number) => string;
  progressDone: (count: number) => string;
  progressRunning: (running: number, total: number) => string;
  progressQueued: (count: number) => string;
  progressStopped: (count: number) => string;
  stepCount: (count: number) => string;
  stepsHeading: string;
  stepsCompleted: (done: number, total: number) => string;
  shortcutWaiting: string;
  shortcutFailed: string;
  promptWaiting: string;
  promptFailed: string;
  approve: string;
  reject: string;
  retryAction: string;
  dismiss: string;
  subagentsLabel: (name: string) => string;
  tasksDialogLabel: (name: string) => string;
}

export interface AgentFleetBaseProps
  extends Omit<ComponentProps<"article">, "title" | "onSelect" | "children">, DataStatusProps {
  title?: ReactNode;
  open?: string | null;
  defaultOpen?: string | null;
  onOpenChange?: (id: string | null) => void;
  onResolve?: (agent: FleetAgent, action: FleetAction) => void;
  onSelect?: (agent: FleetAgent) => void;
  now?: number;
  formatValue?: (amount: number) => string;
  labels?: Partial<AgentFleetLabels>;
}

export type AgentFleetProps<TSource = AgentFleetData> = AgentFleetBaseProps &
  DataSourceProps<AgentFleetData, TSource>;
