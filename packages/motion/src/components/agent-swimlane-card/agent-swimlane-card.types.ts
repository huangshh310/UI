import type { DataSourceProps, DataStateLabels, DataStatusProps } from "@matt-ui/ui/data-state";
import type { ComponentProps, KeyboardEvent, ReactNode, RefObject } from "react";

export type AgentSwimlaneCardSurface = "clean" | "classic";

export type SwimlanePriority = "urgent" | "high" | "medium" | "low";

export interface SwimlaneAgent {
  id: string;
  name: string;
  color?: string;
}

export interface SwimlaneStep {
  id: string;
  agent: string;
  label: string;
  start: number;
  end?: number;
  icon?: ReactNode;
  from?: string | readonly string[];
}

export interface SwimlaneMenuItem {
  id: string;
  label: string;
  danger?: boolean;
  onSelect?: () => void;
}

export interface AgentSwimlaneCardData {
  title: string;
  priority?: SwimlanePriority;
  agents: readonly SwimlaneAgent[];
  steps: readonly SwimlaneStep[];
  duration?: number;
  icon?: ReactNode;
  accentColor?: string;
  menuItems?: readonly SwimlaneMenuItem[];
}

export interface AgentSwimlaneCardLabels extends DataStateLabels {
  priorityLabel: string;
  runtimeLabel: string;
  handoffsLabel: string;
  stepsLabel: string;
  priorityUrgent: string;
  priorityHigh: string;
  priorityMedium: string;
  priorityLow: string;
  expandLabel: string;
  collapseLabel: string;
  menuLabel: string;
  idleAgent: string;
  completedSummary: string;
  progressAria: (percent: number) => string;
  foldedAriaSummary: (
    title: string,
    percent: number,
    activeSummary: string,
    runtime: string,
  ) => string;
}

export interface AgentSwimlaneCardBaseProps
  extends Omit<ComponentProps<"div">, "title" | "children">, DataStatusProps {
  title?: string;
  priority?: SwimlanePriority;
  agents?: readonly SwimlaneAgent[];
  steps?: readonly SwimlaneStep[];
  menuItems?: readonly SwimlaneMenuItem[];
  time?: number;
  defaultTime?: number;
  running?: boolean;
  loop?: boolean;
  speed?: number;
  windowSpan?: number;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  onTimeChange?: (time: number) => void;
  surface?: AgentSwimlaneCardSurface;
  labels?: Partial<AgentSwimlaneCardLabels>;
}

export type AgentSwimlaneCardProps<TSource = AgentSwimlaneCardData> = AgentSwimlaneCardBaseProps &
  DataSourceProps<AgentSwimlaneCardData, TSource>;

export type SwimlaneAgentStatus = "idle" | "working" | "done";

export interface ComputedSwimlaneAgent {
  id: string;
  name: string;
  color: string;
  laneIndex: number;
  status: SwimlaneAgentStatus;
}

export interface ComputedSwimlaneStep {
  id: string;
  agent: string;
  label: string;
  icon?: ReactNode;
  start: number;
  end: number;
  laneIndex: number;
  color: string;
  fromIds: readonly string[];
  x: number;
  planWidth: number;
  liveWidth: number;
  state: "pending" | "active" | "done";
}

export interface ComputedSwimlaneHandoff {
  id: string;
  path: string;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  triggered: boolean;
}

export interface SwimlaneComputedModel {
  agents: readonly ComputedSwimlaneAgent[];
  steps: readonly ComputedSwimlaneStep[];
  handoffs: readonly ComputedSwimlaneHandoff[];
  ticks: readonly number[];
  rowHeight: number;
  totalDuration: number;
  clampedTime: number;
  progress: number;
  percent: number;
  stepsDone: number;
  stepsTotal: number;
  handoffsDone: number;
  handoffsTotal: number;
  activeAgent?: ComputedSwimlaneAgent;
  allDone: boolean;
  scrollX: number;
  nowX: number;
  trackWidth: number;
}

export interface SwimlaneViewCtx {
  data: AgentSwimlaneCardData;
  model: SwimlaneComputedModel;
  labels: AgentSwimlaneCardLabels;
  surface: AgentSwimlaneCardSurface;
  idPrefix: string;
  reducedMotion: boolean;
}

export interface SwimlaneClockOptions {
  controlledTime?: number;
  defaultTime?: number;
  running: boolean;
  loop: boolean;
  speed: number;
  totalDuration: number;
  reducedMotion: boolean;
  active: boolean;
  onTimeChange?: (time: number) => void;
}

export interface SwimlaneDirectInputs {
  title?: string;
  priority?: SwimlanePriority;
  agents?: readonly SwimlaneAgent[];
  steps?: readonly SwimlaneStep[];
  menuItems?: readonly SwimlaneMenuItem[];
}

export type SwimlaneFactKind = "priority" | "runtime" | "handoffs" | "steps";

export interface SwimlaneFactItem {
  kind: SwimlaneFactKind;
  label: string;
  value: string;
}

export interface SwimlaneHexBadgeProps {
  color: string;
  icon?: ReactNode;
}

export interface SwimlaneProgressBarProps {
  percent: number;
  ariaLabel: string;
}

export interface SwimlaneFactIconProps {
  kind: SwimlaneFactKind;
  priority: SwimlanePriority;
}

export interface SwimlaneFoldedInfo {
  accent: string;
  runtime: string;
  badge?: ComputedSwimlaneAgent;
  isLive: boolean;
  activeText: string;
  ariaLabel: string;
}

export interface SwimlaneMenuListProps {
  items: readonly SwimlaneMenuItem[];
  label: string;
  onKeyDown: (e: KeyboardEvent<HTMLDivElement>) => void;
  onPick: (item: SwimlaneMenuItem) => void;
  bindRef: (idx: number, el: HTMLButtonElement | null) => void;
}

export interface SwimlaneMenuProps {
  items: readonly SwimlaneMenuItem[];
  label: string;
}

export interface SwimlaneHeaderProps {
  ctx: SwimlaneViewCtx;
  onCollapse: () => void;
}

export interface SwimlaneFactsGridProps {
  ctx: SwimlaneViewCtx;
}

export interface SwimlaneFoldedFooterProps {
  ctx: SwimlaneViewCtx;
  info: SwimlaneFoldedInfo;
}

export interface SwimlaneFoldedViewProps {
  ctx: SwimlaneViewCtx;
  foldedBtnRef: RefObject<HTMLButtonElement | null>;
  onExpand: () => void;
}
