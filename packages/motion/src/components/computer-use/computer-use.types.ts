import type { DataSourceProps, DataStateLabels, DataStatusProps } from "@matt-ui/ui/data-state";
import type { ComponentProps } from "react";

export type ComputerUseSurface = "clean" | "classic";

export type ComputerUseControl = "agent" | "you";

export type ComputerUseSessionStatus = "running" | "done" | "failed";

export type ComputerUseStatusTone = "running" | "you" | "done" | "failed";

export type ComputerUseStepKind =
  "open" | "type" | "click" | "select" | "scroll" | "wait" | "check";

export interface ComputerUseAgent {
  id?: string;
  name: string;
  model?: string;
  color?: string;
}

export interface ComputerUseCursor {
  x: number;
  y: number;
  click?: number;
}

export interface ComputerUseStep {
  kind?: ComputerUseStepKind;
  label: string;
  detail?: string;
}

export interface ComputerUseProgress {
  current: number;
  total: number;
}

export interface ComputerUseData {
  agent?: ComputerUseAgent;
  url?: string;
  status?: ComputerUseSessionStatus;
  control?: ComputerUseControl;
  cursor?: ComputerUseCursor;
  step?: ComputerUseStep;
  progress?: ComputerUseProgress;
}

export interface ComputerUseLabels extends DataStateLabels {
  retry: string;
  defaultAgentName: string;
  defaultUrl: string;
  statusRunning: string;
  statusYou: string;
  statusDone: string;
  statusFailed: string;
  takeOver: string;
  handBack: string;
  paused: string;
  allStepsDone: string;
  regionAria: (agentName: string) => string;
  addressBarAria: string;
  viewportAria: (url: string) => string;
  stepProgressAria: (current: number, total: number) => string;
}

export interface ComputerUseBaseProps extends ComponentProps<"div">, DataStatusProps {
  agent?: ComputerUseAgent;
  url?: string;
  sessionStatus?: ComputerUseSessionStatus;
  control?: ComputerUseControl;
  defaultControl?: ComputerUseControl;
  cursor?: ComputerUseCursor;
  step?: ComputerUseStep;
  progress?: ComputerUseProgress;
  surface?: ComputerUseSurface;
  onTakeOver?: () => void;
  onHandBack?: () => void;
  labels?: Partial<ComputerUseLabels>;
}

export type ComputerUseProps<TSource = ComputerUseData> = ComputerUseBaseProps &
  DataSourceProps<ComputerUseData, TSource>;

export interface ComputerUseRenderContext {
  surface: ComputerUseSurface;
  labels: ComputerUseLabels;
  reducedMotion: boolean;
}
