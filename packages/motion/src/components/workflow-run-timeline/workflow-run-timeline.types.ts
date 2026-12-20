import type { ComponentProps } from "react";

export type WorkflowTimelineSurface = "clean" | "classic";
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

export interface WorkflowRunTimelineProps extends Omit<ComponentProps<"div">, "children"> {
  runs: readonly WorkflowRun[];
  from: number;
  to: number;
  now?: number;
  title?: string;
  labels?: Partial<Record<WorkflowPhaseKind, string>>;
  onShift?: (dir: -1 | 1) => void;
  onOpen?: (id: string) => void;
  surface?: WorkflowTimelineSurface;
}
