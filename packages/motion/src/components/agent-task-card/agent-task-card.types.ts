import type { DataSourceProps, DataStateLabels, DataStatusProps } from "@matt-ui/ui/data-state";
import type { ComponentProps, KeyboardEvent, ReactNode, RefObject } from "react";

export type AgentTaskCardSurface = "clean" | "classic";

export type AgentTaskPriority = "urgent" | "high" | "medium" | "low";

export type AgentTaskSubtaskState = "todo" | "live" | "done";

export interface AgentTaskAgent {
  id: string;
  name: string;
  color?: string;
  logo?: ReactNode;
}

export interface AgentTaskRetryInfo {
  count?: number;
  reason?: string;
}

export interface AgentTaskSubtask {
  id: string;
  label: string;
  state: AgentTaskSubtaskState;
  agentId?: string;
  agent?: string;
  activity?: string | readonly string[];
  retries?: number;
  retry?: AgentTaskRetryInfo | string;
}

export interface AgentTaskMenuItem {
  id: string;
  label: string;
  danger?: boolean;
  onSelect?: () => void;
}

export interface AgentTaskCardData {
  title: string;
  icon?: ReactNode;
  color?: string;
  priority?: AgentTaskPriority;
  runtime?: string;
  status?: string;
  progress?: number;
  agents: readonly AgentTaskAgent[];
  subtasks: readonly AgentTaskSubtask[];
  menuItems?: readonly AgentTaskMenuItem[];
}

export interface AgentTaskCardLabels extends DataStateLabels {
  priorityLabel: string;
  runtimeLabel: string;
  statusLabel: string;
  priorityUrgent: string;
  priorityHigh: string;
  priorityMedium: string;
  priorityLow: string;
  statusRunning: string;
  statusDone: string;
  statusPending: string;
  expandLabel: string;
  collapseLabel: string;
  menuLabel: string;
  retryBadgeAria: (count: number, reason?: string) => string;
  progressAria: (percent: number) => string;
  foldedAriaSummary: (
    title: string,
    percent: number,
    priorityText: string,
    metaText: string,
  ) => string;
}

export interface AgentTaskCardBaseProps
  extends Omit<ComponentProps<"div">, "title" | "children">, DataStatusProps {
  title?: string;
  icon?: ReactNode;
  color?: string;
  priority?: AgentTaskPriority;
  runtime?: string;
  taskStatus?: string;
  progress?: number;
  agents?: readonly AgentTaskAgent[];
  subtasks?: readonly AgentTaskSubtask[];
  menuItems?: readonly AgentTaskMenuItem[];
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  surface?: AgentTaskCardSurface;
  labels?: Partial<AgentTaskCardLabels>;
}

export type AgentTaskCardProps<TSource = AgentTaskCardData> = AgentTaskCardBaseProps &
  DataSourceProps<AgentTaskCardData, TSource>;

export interface ComputedTaskAgent {
  id: string;
  name: string;
  color: string;
  logo?: ReactNode;
  isLive: boolean;
}

export interface ComputedTaskSegment {
  id: string;
  path: string;
  active: boolean;
}

export interface ComputedTaskStub {
  id: string;
  x: number;
  y1: number;
  y2: number;
}

export interface ComputedTaskNode {
  id: string;
  label: string;
  state: AgentTaskSubtaskState;
  agent?: ComputedTaskAgent;
  activities: readonly string[];
  hasRetry: boolean;
  retryCount: number;
  retryReason?: string;
  cx: number;
  cy: number;
  lane: number;
}

export interface TaskCardComputedModel {
  agents: readonly ComputedTaskAgent[];
  nodes: readonly ComputedTaskNode[];
  segments: readonly ComputedTaskSegment[];
  stubs: readonly ComputedTaskStub[];
  railWidth: number;
  railHeight: number;
  percent: number;
  hasLive: boolean;
  allDone: boolean;
  accentColor: string;
  priority: AgentTaskPriority;
  metaKind: "runtime" | "status";
  metaValue: string;
}

export interface TaskCardViewCtx {
  data: AgentTaskCardData;
  model: TaskCardComputedModel;
  labels: AgentTaskCardLabels;
  surface: AgentTaskCardSurface;
  idPrefix: string;
  reducedMotion: boolean;
}

export interface TaskCardDirectInputs {
  title?: string;
  icon?: ReactNode;
  color?: string;
  priority?: AgentTaskPriority;
  runtime?: string;
  status?: string;
  progress?: number;
  agents?: readonly AgentTaskAgent[];
  subtasks?: readonly AgentTaskSubtask[];
  menuItems?: readonly AgentTaskMenuItem[];
}

export interface TaskHexBadgeProps {
  color: string;
  icon?: ReactNode;
}

export interface TaskProgressBarProps {
  percent: number;
  live: boolean;
  ariaLabel: string;
}

export interface TaskMenuListProps {
  items: readonly AgentTaskMenuItem[];
  label: string;
  onKeyDown: (event: KeyboardEvent<HTMLDivElement>) => void;
  onPick: (item: AgentTaskMenuItem) => void;
  bindRef: (index: number, el: HTMLButtonElement | null) => void;
}

export interface TaskMenuProps {
  items: readonly AgentTaskMenuItem[];
  label: string;
}

export interface TaskFoldedViewProps {
  ctx: TaskCardViewCtx;
  foldedBtnRef: RefObject<HTMLButtonElement | null>;
  onExpand: () => void;
}

export interface TaskExpandedHeaderProps {
  ctx: TaskCardViewCtx;
  onCollapse: () => void;
}
