import type { DataSourceProps, DataStateLabels, DataStatusProps } from "@matt-ui/ui/data-state";
import type { ComponentProps, ReactNode } from "react";

export type WorkflowTimelineSurface = "clean" | "classic";
export type WorkflowTimelineShiftDirection = -1 | 1;
export type WorkflowPhaseKind =
  "trigger" | "lookup" | "agent" | "approval" | "action" | "wait" | "record";

export interface WorkflowPhase {
  id: string;
  kind: WorkflowPhaseKind;
  label: string;
  start: number;
  end: number;
  status?: "done" | "running" | "waiting" | "failed";
}

export interface WorkflowRun {
  id: string;
  label: string;
  subject?: string;
  phases: readonly WorkflowPhase[];
  needsYou?: boolean;
  upcoming?: boolean;
  failed?: boolean;
  until?: number;
}

export interface WorkflowRunTimelineData {
  runs: readonly WorkflowRun[];
  from: number;
  to: number;
  now?: number;
}

export interface WorkflowRunTimelineLabels extends DataStateLabels {
  title: string;
  summary: (activeCount: number, upcomingCount: number) => string;
  previousWindow: string;
  nextWindow: string;
  needsYou: string;
  failed: string;
  trigger: string;
  lookup: string;
  agent: string;
  approval: string;
  action: string;
  wait: string;
  record: string;
}

export interface WorkflowRunTimelineBaseProps
  extends Omit<ComponentProps<"article">, "children" | "title">, DataStatusProps {
  title?: ReactNode;
  selectedRunId?: string | null;
  defaultSelectedRunId?: string | null;
  onSelectedRunIdChange?: (id: string | null) => void;
  onShift?: (dir: WorkflowTimelineShiftDirection) => void;
  onOpen?: (run: WorkflowRun) => void;
  formatDate?: (timestamp: number) => string;
  formatTime?: (timestamp: number) => string;
  labels?: Partial<WorkflowRunTimelineLabels>;
  surface?: WorkflowTimelineSurface;
}

export type WorkflowRunTimelineProps<TSource = WorkflowRunTimelineData> =
  WorkflowRunTimelineBaseProps & DataSourceProps<WorkflowRunTimelineData, TSource>;
