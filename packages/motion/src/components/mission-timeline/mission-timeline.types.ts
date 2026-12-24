import type { DataSourceProps, DataStateLabels, DataStatusProps } from "@matt-ui/ui/data-state";
import type { ComponentProps, ReactNode } from "react";
import type { LaneAgent, LaneTask } from "../agent-lanes/index.js";

export type MissionTimelineSurface = "clean" | "classic";

export type MissionTimelineFilter = "all" | "running" | "waiting" | "failed";

export interface MissionTimelineAgent extends LaneAgent {
  role?: string;
  status?: "running" | "waiting" | "failed" | "done";
  ask?: string;
  detail?: string;
  waitingSince?: number;
}

export interface MissionTimelineEvent {
  id: string;
  at: number;
  kind: "done" | "needs" | "failed";
  title: string;
  agent?: string;
  taskId?: string;
  weight?: number;
}

export interface MissionTimelineData {
  title?: string;
  since: number;
  now?: number;
  span?: number;
  agents: readonly MissionTimelineAgent[];
  tasks: readonly LaneTask[];
  events: readonly MissionTimelineEvent[];
}

export interface MissionTimelineLabels extends DataStateLabels {
  regionLabel: string;
  title: string;
  filterGroupLabel: string;
  filterAll: string;
  filterRunning: string;
  filterWaiting: string;
  filterFailed: string;
  recapTitle: string;
  recapSince: (time: string) => string;
  recapDone: string;
  recapNeeds: string;
  recapFailed: string;
  lanesTitle: string;
  lanesEmpty: string;
  inboxTitle: string;
  inboxEmpty: string;
  waitingFor: (duration: string) => string;
  waitingTag: string;
  failedTag: string;
  approve: string;
  reject: string;
  retryTask: string;
}

export interface MissionTimelineBaseProps
  extends Omit<ComponentProps<"section">, "children" | "title">, DataStatusProps {
  surface?: MissionTimelineSurface;
  title?: ReactNode;
  label?: string;
  span?: number;
  now?: number;
  live?: boolean;
  filter?: MissionTimelineFilter;
  defaultFilter?: MissionTimelineFilter;
  onFilterChange?: (filter: MissionTimelineFilter) => void;
  onApprove?: (task: LaneTask) => void;
  onReject?: (task: LaneTask) => void;
  onRetryTask?: (task: LaneTask) => void;
  onOpenTask?: (task: LaneTask) => void;
  labels?: Partial<MissionTimelineLabels>;
}

export type MissionTimelineProps<TSource = MissionTimelineData> = MissionTimelineBaseProps &
  DataSourceProps<MissionTimelineData, TSource>;
