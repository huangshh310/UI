import type { DataSourceProps, DataStateLabels, DataStatusProps } from "@matt-ui/ui/data-state";
import type { ComponentProps, ReactNode, RefObject } from "react";

export type AgentMonitorSurface = "clean" | "classic";

export type MonitorRunState =
  "idle" | "running" | "waiting" | "paused" | "finished" | "failed" | "cancelled";

export type MonitorStepKind = "read" | "search" | "edit" | "run" | "think" | "web";

export interface AgentRunStep {
  id: string;
  label: string;
  state: "queued" | "running" | "done" | "failed";
  kind?: MonitorStepKind;
  icon?: ReactNode;
  since?: number;
  took?: number;
  tool?: string;
  detail?: string;
  output?: string;
}

export interface MonitorAgentInfo {
  name: string;
  role?: string;
  avatar?: ReactNode;
  color?: string;
}

export interface MonitorAsk {
  title: string;
  command?: string;
  detail?: string;
  allowLabel?: string;
  declineLabel?: string;
}

export interface MonitorOutcome {
  added?: number;
  removed?: number;
  summary?: string;
  error?: string;
}

export interface AgentMonitorData {
  agent: MonitorAgentInfo;
  state: MonitorRunState;
  steps: readonly AgentRunStep[];
  elapsed?: number;
  cost?: number;
  costPerSec?: number;
  ask?: MonitorAsk;
  outcome?: MonitorOutcome;
  live?: boolean;
}

export interface AgentMonitorLabels extends DataStateLabels {
  stateIdle: string;
  stateRunning: string;
  stateWaiting: string;
  statePaused: string;
  stateFinished: string;
  stateFailed: string;
  stateCancelled: string;
  stepQueued: string;
  stepRunning: string;
  stepDone: string;
  stepFailed: string;
  pause: string;
  resume: string;
  cancel: string;
  allow: string;
  decline: string;
  logs: string;
  collapse: string;
  expand: string;
  closeDetail: string;
  pausedPrefix: string;
  idleHint: string;
  failedFallback: string;
  colStart: string;
  colDuration: string;
  colShare: string;
  colState: string;
  outputHeading: string;
  finishedIn: (duration: string) => string;
  cancelledAfter: (duration: string) => string;
  timeStripSummary: (total: string, count: number, stateLabel: string) => string;
  foldedAria: (name: string, stateLabel: string, duration: string) => string;
}

export interface MonitorActionCallbacks {
  onPause?: () => void;
  onResume?: () => void;
  onCancel?: () => void;
  onAllow?: () => void;
  onDecline?: () => void;
  onRestart?: () => void;
  onOpenLogs?: () => void;
}

export interface AgentMonitorBaseProps
  extends
    Omit<ComponentProps<"div">, "children" | "onPause">,
    DataStatusProps,
    MonitorActionCallbacks {
  surface?: AgentMonitorSurface;
  folded?: boolean;
  defaultFolded?: boolean;
  onFoldedChange?: (folded: boolean) => void;
  selectedStepId?: string | null;
  defaultSelectedStepId?: string | null;
  onSelectStep?: (stepId: string | null) => void;
  labels?: Partial<AgentMonitorLabels>;
}

export type AgentMonitorProps<TSource = AgentMonitorData> = AgentMonitorBaseProps &
  DataSourceProps<AgentMonitorData, TSource>;

export interface MonitorTimeSegment {
  step: AgentRunStep;
  duration: number;
  share: number;
  startSec: number;
}

export interface MonitorTimeStripModel {
  segments: readonly MonitorTimeSegment[];
  totalDuration: number;
  ariaLabel: string;
}

export interface MonitorProgressSummary {
  done: number;
  total: number;
  activeStep: AgentRunStep | undefined;
  executedSteps: readonly AgentRunStep[];
  elapsedSec: number;
  liveCost: number;
}

export interface FooterButtonSpec {
  id: string;
  label: string;
  kbd?: string;
  primary?: boolean;
  icon?: "pause" | "play" | "retry";
  onClick?: () => void;
}

export interface CardShortcutContext {
  hasSelectedStep: boolean;
  isWaiting: boolean;
  onCloseStep: () => void;
  onAllow?: () => void;
  onDecline?: () => void;
}

export interface StepKindGlyphProps {
  kind?: MonitorStepKind;
  icon?: AgentRunStep["icon"];
  size?: number;
}

export interface MonitorAvatarProps {
  agent: MonitorAgentInfo;
  compact?: boolean;
}

export interface MonitorHeaderProps {
  agent: MonitorAgentInfo;
  state: MonitorRunState;
  cost: number;
  labels: AgentMonitorLabels;
  collapseBtnRef: RefObject<HTMLButtonElement | null>;
  onFold: () => void;
}

export interface MonitorWellProps {
  data: AgentMonitorData;
  activeStep?: AgentRunStep;
  elapsedSec: number;
  labels: AgentMonitorLabels;
}

export interface MonitorFooterProps {
  data: AgentMonitorData;
  done: number;
  total: number;
  labels: AgentMonitorLabels;
  actions: MonitorActionCallbacks;
}

export interface StepInteractiveProps {
  hoveredStepId: string | null;
  selectedStepId: string | null;
  onHoverStep: (stepId: string | null) => void;
  onToggleStep: (stepId: string) => void;
}

export interface MonitorTimeStripProps extends StepInteractiveProps {
  strip: MonitorTimeStripModel;
  runState: MonitorRunState;
}

export interface MonitorStepsListProps extends StepInteractiveProps {
  steps: readonly AgentRunStep[];
  liveTick: number;
}

export interface MonitorStepDetailProps {
  step: AgentRunStep;
  segment?: MonitorTimeSegment;
  liveTick: number;
  labels: AgentMonitorLabels;
  onClose: () => void;
}

export interface MonitorStepsSectionProps {
  data: AgentMonitorData;
  strip: MonitorTimeStripModel;
  liveTick: number;
  labels: AgentMonitorLabels;
  selectedStepId: string | null;
  onSelectStep: (id: string | null) => void;
}
