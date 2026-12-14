import type { ComponentProps, ReactNode } from "react";
export type PipeStepKind = string;
export type PipeStepStatus = "waiting" | "working" | "done" | "skipped";
export interface PipeStep {
  id: string;
  kind: PipeStepKind;
  label: string;
  ask?: string;
}
export interface PipeResult {
  value: string;
  score?: number;
  wire?: string;
  ask?: string;
  missing?: boolean;
  ms: number;
  cost: number;
}
export interface PipeSource {
  name: string;
  logo?: ReactNode;
}
export interface PipeAction {
  label: string;
  via?: string;
  logo?: ReactNode;
  status: string;
  person?: string | boolean;
}
export interface PipeRun {
  id: string;
  title: string;
  source?: PipeSource;
  text?: string;
  results: Record<string, PipeResult>;
  action: PipeAction;
}
export interface DecisionPipelineProps extends Omit<ComponentProps<"div">, "children"> {
  steps: readonly PipeStep[];
  runs: readonly PipeRun[];
  autoPlay?: boolean;
}
