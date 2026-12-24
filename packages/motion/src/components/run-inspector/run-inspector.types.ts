import type { DataSourceProps, DataStateLabels, DataStatusProps } from "@matt-ui/ui/data-state";
import type { ComponentProps, ReactNode } from "react";

export type RunInspectorSurface = "clean" | "classic";

export type RunSpanKind = "agent" | "llm" | "tool";

export type RunSpanStatus = "running" | "done" | "waiting" | "failed";

export type RunSpanIcon =
  "spark" | "search" | "doc" | "db" | "star" | "code" | "stripe" | "shield" | "terminal";

export interface RunSpan {
  id: string;
  name: string;
  kind: RunSpanKind;
  status: RunSpanStatus;
  start: number;
  end?: number;
  model?: string;
  icon?: RunSpanIcon | ReactNode;
  task?: string;
  tool?: string;
  args?: string;
  result?: string;
  tokensIn?: number;
  tokensOut?: number;
  cost?: number;
  input?: string;
  output?: string;
  error?: string;
  children?: readonly RunSpan[];
}

export interface RunInspectorData {
  title?: string;
  run: RunSpan;
  supervisor?: RunSpan;
  startedAt?: number;
  now?: number;
}

export interface RunInspectorLabels extends DataStateLabels {
  regionLabel: string;
  wholeRunLabel: string;
  agentsCount: (count: number) => string;
  runningCount: (count: number) => string;
  durationLabel: string;
  costLabel: string;
  tokensLabel: string;
  modelCallsLabel: string;
  toolCallsLabel: string;
  errorsLabel: string;
  statusRunning: string;
  statusDone: string;
  statusWaiting: string;
  statusFailed: string;
  promptPrefix: string;
  argsPrefix: string;
  moreCalls: (count: number) => string;
  showLess: string;
  foldBranchLabel: (count: number, expanded: boolean) => string;
}

export interface RunInspectorBaseProps
  extends Omit<ComponentProps<"section">, "title">, DataStatusProps {
  surface?: RunInspectorSurface;
  title?: ReactNode;
  run?: RunSpan;
  supervisor?: RunSpan;
  startedAt?: number;
  now?: number;
  live?: boolean;
  loop?: boolean;
  speed?: number;
  selected?: string | null;
  defaultSelected?: string | null;
  onSelectedChange?: (id: string | null) => void;
  call?: string | null;
  defaultCall?: string | null;
  onCallChange?: (id: string | null) => void;
  formatCost?: (amount: number) => string;
  maxVisibleCalls?: number;
  label?: string;
  labels?: Partial<RunInspectorLabels>;
}

export type RunInspectorProps<TSource = RunInspectorData> = RunInspectorBaseProps &
  DataSourceProps<RunInspectorData, TSource>;
