import type { DataSourceProps, DataStateLabels, DataStatusProps } from "@matt-ui/ui/data-state";
import type { ComponentProps, ReactNode } from "react";

export type PlanStepStatus = "pending" | "running" | "done" | "failed";
export type AgentPlanStatus = "draft" | "running" | "done";

export interface PlanStep {
  id: string;
  title: string;
  detail?: string;
  tool?: string;
  status?: PlanStepStatus;
  duration?: string;
  error?: string;
}

export interface AgentPlanData {
  steps: readonly PlanStep[];
  phase?: AgentPlanStatus;
  estimate?: string;
}

export interface AgentPlanLabels extends DataStateLabels {
  defaultTitle: string;
  stepCount: (count: string) => string;
  keyboardHint: string;
  addStepPlaceholder: string;
  addStepAriaLabel: string;
  draftHint: string;
  cancel: string;
  run: string;
  rerun: string;
  retryFromHere: string;
  runningProgress: (current: number, total: number) => string;
  failedStep: (index: number) => string;
  completedSummary: (total: number) => string;
  removeStep: (title: string) => string;
  renameStep: (title: string) => string;
  statusPending: string;
  statusRunning: string;
  statusDone: string;
  statusFailed: string;
  announcedAdded: (title: string) => string;
  announcedRenamed: (title: string) => string;
  announcedRemoved: (title: string) => string;
  announcedMoved: (title: string, pos: number, total: number) => string;
  announcedDone: (title: string) => string;
  announcedFailed: (title: string) => string;
}

export interface AgentPlanBaseProps
  extends Omit<ComponentProps<"article">, "onChange" | "title" | "children">, DataStatusProps {
  phase?: AgentPlanStatus;
  defaultPhase?: AgentPlanStatus;
  onStepsChange?: (steps: PlanStep[]) => void;
  onRun?: (steps: PlanStep[]) => void;
  onCancel?: () => void;
  onStepRetry?: (stepId: string) => void;
  title?: ReactNode;
  estimate?: ReactNode;
  formatValue?: (value: number) => string;
  formatDuration?: (ms: number) => string;
  labels?: Partial<AgentPlanLabels>;
}

export type AgentPlanProps<TSource = AgentPlanData> = AgentPlanBaseProps &
  DataSourceProps<AgentPlanData, TSource>;
