import type { DataSourceProps, DataStateLabels, DataStatusProps } from "@matt-ui/ui/data-state";
import type { ComponentProps, ReactNode } from "react";
import type { FleetAction, FleetAgent } from "../agent-fleet/index.js";

export type MissionControlSurface = "clean" | "classic";

export type MissionFilter = "all" | "running" | "waiting" | "failed";

export type MissionControlEventKind = "done" | "needs" | "failed";

export interface MissionControlAgent extends Omit<FleetAgent, "children"> {
  waitingSince?: number;
  children?: readonly MissionControlAgent[];
}

export interface MissionControlEvent {
  id: string;
  at: number;
  title: string;
  kind: MissionControlEventKind;
  agent: string;
  count?: number;
}

export interface MissionControlData {
  title?: string;
  since: number;
  until?: number;
  agents: readonly MissionControlAgent[];
  events: readonly MissionControlEvent[];
}

export interface MissionControlLabels extends DataStateLabels {
  regionLabel: string;
  title: string;
  filterGroupLabel: string;
  filterAll: string;
  filterRunning: string;
  filterWaiting: string;
  filterFailed: string;
  recapTitle: string;
  recapSince: (time: string) => string;
  recapDuration: (minutes: number) => string;
  recapDone: string;
  recapNeeds: string;
  recapFailed: string;
  recapNow: string;
  fleetTitle: string;
  inboxTitle: string;
  inboxEmpty: string;
  inboxWaiting: (elapsed: string) => string;
  inboxFailed: string;
  approve: string;
  reject: string;
  retryAction: string;
  dismiss: string;
}

export interface MissionControlBaseProps
  extends Omit<ComponentProps<"section">, "title" | "children">, DataStatusProps {
  surface?: MissionControlSurface;
  title?: ReactNode;
  filter?: MissionFilter;
  defaultFilter?: MissionFilter;
  onFilterChange?: (filter: MissionFilter) => void;
  openLeadId?: string | null;
  defaultOpenLeadId?: string | null;
  onOpenLeadChange?: (id: string | null) => void;
  onResolve?: (agent: MissionControlAgent, action: FleetAction) => void;
  onSelectAgent?: (agent: MissionControlAgent) => void;
  now?: number;
  formatValue?: (amount: number) => string;
  label?: string;
  labels?: Partial<MissionControlLabels>;
}

export type MissionControlProps<TSource = MissionControlData> = MissionControlBaseProps &
  DataSourceProps<MissionControlData, TSource>;

export interface MissionCounts {
  all: number;
  running: number;
  waiting: number;
  failed: number;
}

export interface MissionInboxItem {
  agent: MissionControlAgent;
  leadId: string;
  leadName: string;
}

export interface RecapDotPoint {
  event: MissionControlEvent;
  time: string;
  leftPercent: number;
  topPx: number;
}

export interface RecapCurveResult {
  linePath: string;
  dots: RecapDotPoint[];
}

export interface RecapKindTotals {
  done: number;
  needs: number;
  failed: number;
}
