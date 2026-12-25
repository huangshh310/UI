import type { DataSourceProps, DataStateLabels, DataStatusProps } from "@matt-ui/ui/data-state";
import type { ComponentProps, ReactNode } from "react";

export type ContextRelaySurface = "clean" | "classic";

export type RelayInstanceStatus = "working" | "handing-off" | "done" | "retired" | "idle";

export type RelayTaskStatus = "queued" | "working" | "done";

export type RelaySourceKind = "web" | "file" | "reviews" | "table";

export type RelayContextLevel = "normal" | "warn" | "critical" | "retired";

export interface RelayTaskTag {
  label: string;
  color?: string;
  bg?: string;
}

export interface RelayInstance {
  id: string;
  name: string;
  model?: string;
  color?: string;
  logo?: ReactNode;
  status: RelayInstanceStatus;
  activity?: string;
  contextUsed: number;
  contextLimit: number;
  lastNote?: string;
}

export interface RelayHandoff {
  id: string;
  from: string;
  to: string;
  summary: string;
  tokens: number;
}

export interface RelayTask {
  id: string;
  title: string;
  source?: string;
  sourceKind?: RelaySourceKind;
  status: RelayTaskStatus;
  assignee: string;
  tags?: readonly RelayTaskTag[];
  tokens?: number;
}

export interface ContextRelayData {
  instances: readonly RelayInstance[];
  tasks: readonly RelayTask[];
  handoffs?: readonly RelayHandoff[];
}

export interface ContextRelayLabels extends DataStateLabels {
  regionLabel: string;
  standbyText: string;
  handoffPill: string;
  handoffSummaryTitle: string;
  handoffFrom: (fromName: string) => string;
  queueTitle: string;
  emptyQueue: string;
  statusWorking: string;
  statusHandingOff: string;
  statusDone: string;
  statusRetired: string;
  statusIdle: string;
  taskWorking: string;
  taskDone: string;
  taskQueued: string;
  warnThresholdAria: (pct: number) => string;
}

export interface ContextRelayBaseProps
  extends Omit<ComponentProps<"div">, "children">, DataStatusProps {
  instances?: readonly RelayInstance[];
  tasks?: readonly RelayTask[];
  handoffs?: readonly RelayHandoff[];
  slots?: number;
  warnAt?: number;
  surface?: ContextRelaySurface;
  labels?: Partial<ContextRelayLabels>;
}

export type ContextRelayProps<TSource = ContextRelayData> = ContextRelayBaseProps &
  DataSourceProps<ContextRelayData, TSource>;

export interface RelayViewContext {
  idPrefix: string;
  surface: ContextRelaySurface;
  warnAt: number;
  labels: ContextRelayLabels;
  reducedMotion: boolean;
}

export interface RelayBridgeState {
  active: boolean;
  pulsing: boolean;
}

export interface RelayLaneModel {
  index: number;
  instance?: RelayInstance;
  tasks: readonly RelayTask[];
  handoff?: RelayHandoff;
  handoffFromName?: string;
  bridge?: RelayBridgeState;
}
