import type { DataSourceProps, DataStateLabels, DataStatusProps } from "@matt-ui/ui/data-state";
import type { ComponentProps, ReactNode } from "react";

export type LoopStatus = "queued" | "running" | "done" | "failed";

export interface LoopTool {
  name: string;
  description?: string;
  logo?: ReactNode;
}

export interface LoopAgent {
  id?: string;
  name?: string;
  color?: string;
}

export interface LoopStep {
  id: string;
  label: string;
  status: LoopStatus;
  agent?: LoopAgent;
  model?: string;
  logo?: ReactNode;
  summary?: string;
  time?: number;
  tokens?: number;
  progress?: number;
  tools?: LoopTool[];
}

export interface LoopBack {
  id?: string;
  from: string;
  to: string;
  label?: string;
  count?: number;
  reasons?: string[];
}

export interface LoopArtifact {
  id: string;
  title: string;
  kind: "screenshot" | "log";
  step?: string;
  status?: "pass" | "fail" | "pending";
  src?: string;
  preview?: ReactNode;
  lines?: string[];
  meta?: string;
  detail?: string;
  logo?: ReactNode;
}

export type LoopSelection =
  { step: LoopStep } | { loop: LoopBack } | { artifact: LoopArtifact } | null;

export interface AgentLoopData {
  steps: LoopStep[];
  loops?: LoopBack[];
  artifacts?: LoopArtifact[];
  iteration?: number;
  activeLoop?: string;
}

export interface AgentLoopLabels extends DataStateLabels {
  defaultTitle: string;
  iteration: (count: number) => string;
  tokens: (value: string) => string;
  statusQueued: string;
  statusRunning: string;
  statusDone: string;
  statusFailed: string;
  stepsRegion: string;
  waitingSummary: string;
  stepProgress: (label: string) => string;
  stepPosition: (index: number, total: number) => string;
  stepRuns: (count: number) => string;
  loopRoute: (from: string, to: string) => string;
  loopCount: (count: number) => string;
  loopBadge: string;
  loopFallbackTitle: string;
  artifactsTitle: string;
  artifactScreenshot: string;
  artifactLog: string;
  artifactPending: string;
  artifactPass: string;
  artifactFail: string;
  detailClose: string;
  detailTitle: (name: string) => string;
  metricTime: string;
  metricTokens: string;
  metricRuns: string;
}

export interface AgentLoopBaseProps
  extends Omit<ComponentProps<"article">, "title" | "children" | "onSelect">, DataStatusProps {
  title?: ReactNode;
  subtitle?: ReactNode;
  logo?: ReactNode;
  selected?: LoopSelection;
  defaultSelected?: LoopSelection;
  onSelectedChange?: (selection: LoopSelection) => void;
  onSelect?: (selection: LoopSelection) => void;
  children?: ReactNode;
  formatTime?: (ms: number) => string;
  formatValue?: (value: number) => string;
  labels?: Partial<AgentLoopLabels>;
}

export type AgentLoopProps<TSource = AgentLoopData> = AgentLoopBaseProps &
  DataSourceProps<AgentLoopData, TSource>;
