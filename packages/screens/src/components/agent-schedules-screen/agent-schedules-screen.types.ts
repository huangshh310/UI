import type { ComponentProps } from "react";
import type { AppShellData, AppShellFrameVariant } from "../app-shell-inset/index.js";
import type { DataSourceProps, DataStateLabels, DataStatusProps } from "@matt-ui/ui/data-state";

export type AgentScheduleLastStatus = "succeeded" | "running" | "failed" | "idle";
export type AgentScheduleTimelineRunStatus = "completed" | "running" | "upcoming" | "failed";
export type AgentScheduleStatusFilter = "all" | "enabled" | "paused";

export interface AgentScheduleTimelineRun {
  id: string;
  scheduleId: string;
  scheduleName: string;
  timeLabel: string;
  positionPercent: number;
  status: AgentScheduleTimelineRunStatus;
  progressPercent?: number;
  durationLabel?: string;
}

export interface AgentScheduleTimelineData {
  windowLabel?: string;
  currentTimeLabel: string;
  currentPositionPercent: number;
  hours: readonly string[];
  runs: readonly AgentScheduleTimelineRun[];
}

export interface AgentScheduleItem {
  id: string;
  name: string;
  description?: string;
  agentName: string;
  cadenceLabel: string;
  nextRunCountdown: string;
  lastRunAt?: string;
  lastStatus: AgentScheduleLastStatus;
  runningProgressPercent?: number;
  enabled: boolean;
}

export interface AgentScheduleDraft {
  name: string;
  cadenceLabel: string;
  agentName: string;
  description?: string;
}

export interface AgentSchedulesScreenData {
  title?: string;
  subtitle?: string;
  workspaceName?: string;
  timeline: AgentScheduleTimelineData;
  schedules: readonly AgentScheduleItem[];
}

export interface AgentSchedulesScreenLabels extends DataStateLabels {
  defaultTitle: string;
  defaultSubtitle: string;
  enabledCountBadge: (enabled: string, total: string) => string;
  runningCountBadge: (count: string) => string;
  createScheduleAction: string;
  timelineHeading: string;
  timelineAriaLabel: string;
  nowMarkerPrefix: string;
  legendCompleted: string;
  legendRunning: string;
  legendUpcoming: string;
  legendFailed: string;
  timelineRunAriaLabel: (name: string, time: string, status: string) => string;
  listHeading: string;
  filterLegend: string;
  filterAll: string;
  filterEnabled: string;
  filterPaused: string;
  cadencePrefix: string;
  nextRunPrefix: string;
  pausedCountdownLabel: string;
  lastRunPrefix: string;
  agentPrefix: string;
  statusSucceeded: string;
  statusRunning: string;
  statusFailed: string;
  statusPaused: string;
  statusIdle: string;
  runNowAction: string;
  runningActionLabel: string;
  runNowAriaLabel: (name: string) => string;
  toggleScheduleAriaLabel: (name: string) => string;
  noMatchingSchedules: string;
  justTriggeredLabel: string;
  createdNextRunLabel: string;
  dialogTitle: string;
  dialogSubtitle: string;
  dialogNameLabel: string;
  dialogNamePlaceholder: string;
  dialogCadenceLabel: string;
  dialogCadencePlaceholder: string;
  dialogAgentLabel: string;
  dialogAgentPlaceholder: string;
  dialogDefaultAgent: string;
  dialogDescriptionLabel: string;
  dialogDescriptionPlaceholder: string;
  dialogCancel: string;
  dialogSubmit: string;
}

export interface AgentSchedulesScreenBaseProps
  extends Omit<ComponentProps<"div">, "children">, DataStatusProps {
  shell?: AppShellFrameVariant | false;
  shellData?: AppShellData;
  selectedScheduleId?: string | null;
  defaultSelectedScheduleId?: string | null;
  statusFilter?: AgentScheduleStatusFilter;
  defaultStatusFilter?: AgentScheduleStatusFilter;
  enabledMap?: Readonly<Record<string, boolean>>;
  onSelectSchedule?: (schedule: AgentScheduleItem | null) => void;
  onStatusFilterChange?: (filter: AgentScheduleStatusFilter) => void;
  onToggleSchedule?: (schedule: AgentScheduleItem, enabled: boolean) => void;
  onRunNow?: (schedule: AgentScheduleItem) => void;
  onCreateSchedule?: (draft: AgentScheduleDraft) => void;
  formatValue?: (value: number) => string;
  labels?: Partial<AgentSchedulesScreenLabels>;
}

export type AgentSchedulesScreenProps<TSource = AgentSchedulesScreenData> =
  AgentSchedulesScreenBaseProps & DataSourceProps<AgentSchedulesScreenData, TSource>;
