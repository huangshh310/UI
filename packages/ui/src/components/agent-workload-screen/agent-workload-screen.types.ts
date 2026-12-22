import type { ComponentProps } from "react";
import type { AppShellData, AppShellFrameVariant } from "../app-shell-inset/index.js";
import type { DataSourceProps, DataStateLabels, DataStatusProps } from "../data-state/index.js";

export type AgentWorkloadHeatLevel = "idle" | "low" | "medium" | "high" | "critical";
export type AgentWorkloadAgentStatus = "active" | "throttled" | "paused";
export type AgentWorkloadLimitAction = "increase" | "decrease" | "pause" | "resume";

export interface AgentWorkloadSummary {
  busiestHour: string;
  busiestUtilizationPercent?: number;
  maxWaitSeconds: number;
  liveUtilizationPercent: number;
  activeWorkers?: number;
  totalCapacity?: number;
}

export interface AgentWorkloadSlot {
  hour: string;
  utilizationPercent: number;
  runsCount: number;
  queuedCount?: number;
  avgWaitSeconds?: number;
  note?: string;
}

export interface AgentWorkloadAgent {
  id: string;
  name: string;
  role: string;
  model?: string;
  status: AgentWorkloadAgentStatus;
  currentConcurrency: number;
  quotaLimit: number;
  minLimit?: number;
  maxLimit?: number;
  slots: readonly AgentWorkloadSlot[];
}

export interface AgentWorkloadSlotSelection {
  agentId: string;
  agentName: string;
  hour: string;
  slot: AgentWorkloadSlot;
  isCurrentHour: boolean;
}

export interface AgentWorkloadLimitAdjustment {
  agentId: string;
  agentName: string;
  action: AgentWorkloadLimitAction;
  previousLimit: number;
  nextLimit: number;
  paused: boolean;
}

export interface AgentWorkloadScreenData {
  title?: string;
  subtitle?: string;
  hours: readonly string[];
  currentHour: string;
  summary: AgentWorkloadSummary;
  agents: readonly AgentWorkloadAgent[];
}

export interface AgentWorkloadScreenLabels extends DataStateLabels {
  defaultTitle: string;
  defaultSubtitle: string;
  kpiSectionLabel: string;
  busiestHourLabel: string;
  maxWaitLabel: string;
  liveLoadLabel: string;
  peakRatioSuffix: (percent: string) => string;
  workersRatioSummary: (active: string, total: string) => string;
  heatmapHeading: string;
  heatmapSubtitle: string;
  agentColumnHeader: string;
  currentHourTag: string;
  legendLowLabel: string;
  legendHighLabel: string;
  slotDetailHeading: string;
  slotDetailEmptyHint: string;
  slotUtilizationLabel: string;
  slotRunsLabel: string;
  slotQueuedLabel: string;
  slotWaitLabel: string;
  slotAriaLabel: (agentName: string, hour: string, percent: string) => string;
  limitsHeading: string;
  limitsSubtitle: string;
  statusActive: string;
  statusThrottled: string;
  statusPaused: string;
  concurrencyUsageLabel: (active: string, limit: string) => string;
  decreaseLimitAriaLabel: (agentName: string) => string;
  increaseLimitAriaLabel: (agentName: string) => string;
  pauseAgentAction: string;
  resumeAgentAction: string;
}

export interface AgentWorkloadScreenBaseProps
  extends Omit<ComponentProps<"div">, "children">, DataStatusProps {
  shell?: AppShellFrameVariant | false;
  shellData?: AppShellData;
  selectedSlotKey?: string;
  defaultSelectedSlotKey?: string;
  onSelectSlot?: (selection: AgentWorkloadSlotSelection) => void;
  onAdjustLimit?: (adjustment: AgentWorkloadLimitAdjustment) => void;
  formatValue?: (value: number) => string;
  labels?: Partial<AgentWorkloadScreenLabels>;
}

export type AgentWorkloadScreenProps<TSource = AgentWorkloadScreenData> =
  AgentWorkloadScreenBaseProps & DataSourceProps<AgentWorkloadScreenData, TSource>;
