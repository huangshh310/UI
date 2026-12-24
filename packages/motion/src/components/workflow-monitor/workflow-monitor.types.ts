import type { DataSourceProps, DataStateLabels, DataStatusProps } from "@matt-ui/ui/data-state";
import type { ComponentProps, ReactNode } from "react";

export type WorkflowMonitorSurface = "clean" | "classic";

export type MonitorControlMode = "working" | "you" | "done";

export type MonitorPhaseKind = "open" | "agent" | "click" | "type" | "lookup" | "wait" | "you";

export interface MonitorPhaseItem {
  id: string;
  kind: MonitorPhaseKind;
  label: string;
  detail?: string;
  start: number;
  end: number;
}

export interface MonitorPageRun {
  id: string;
  title: string;
  path: string;
  status: "working" | "done" | "needs-you";
  start: number;
  end: number;
  phases: readonly MonitorPhaseItem[];
}

export interface MonitorPageField {
  label: string;
  value: string;
  badge?: boolean;
}

export interface MonitorBrowserPage {
  heading: string;
  subtitle?: string;
  fields?: readonly MonitorPageField[];
  activeField?: string;
  primaryCta?: string;
  draftName?: string;
  draftBadge?: string;
  draftGreeting?: string;
  draftAliasLabel?: string;
  draftAliasValue?: string;
}

export interface MonitorCursorState {
  x: number;
  y: number;
  clicking?: boolean;
}

export interface MonitorStageFrame {
  at: number;
  url?: string;
  cursor?: MonitorCursorState;
  page?: MonitorBrowserPage;
}

export interface MonitorAgentConfig {
  name: string;
  model: string;
  url: string;
  cursor?: MonitorCursorState;
  control?: MonitorControlMode;
  page?: MonitorBrowserPage;
  children?: ReactNode;
}

export interface WorkflowMonitorData {
  title?: string;
  agent: MonitorAgentConfig;
  runs: readonly MonitorPageRun[];
  frames?: readonly MonitorStageFrame[];
  from: number;
  to: number;
  now?: number;
}

export interface WorkflowMonitorLabels extends DataStateLabels {
  regionLabel: string;
  statusWorking: string;
  statusYou: string;
  statusDone: string;
  takeOver: string;
  handBack: string;
  needsYou: string;
  agentSpanLabel: string;
  youSpanLabel: string;
  prevRangeLabel: string;
  nextRangeLabel: string;
  phaseLabels: Record<MonitorPhaseKind, string>;
}

export interface WorkflowMonitorBaseProps
  extends Omit<ComponentProps<"section">, "title">, DataStatusProps {
  surface?: WorkflowMonitorSurface;
  title?: string;
  agent?: MonitorAgentConfig;
  runs?: readonly MonitorPageRun[];
  frames?: readonly MonitorStageFrame[];
  from?: number;
  to?: number;
  now?: number;
  live?: boolean;
  loop?: boolean;
  speed?: number;
  control?: MonitorControlMode;
  defaultControl?: MonitorControlMode;
  onControlChange?: (next: MonitorControlMode) => void;
  selectedRunId?: string | null;
  defaultSelectedRunId?: string | null;
  onOpen?: (id: string) => void;
  onShift?: (dir: -1 | 1) => void;
  label?: string;
  labels?: Partial<WorkflowMonitorLabels>;
}

export type WorkflowMonitorProps<TSource = WorkflowMonitorData> = WorkflowMonitorBaseProps &
  DataSourceProps<WorkflowMonitorData, TSource>;
