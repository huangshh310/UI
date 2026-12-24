import type {
  DataSourceProps,
  DataStateLabels,
  DataStatus,
  DataStatusProps,
} from "@matt-ui/ui/data-state";
import type { ComponentProps, ReactNode, RefObject } from "react";

export type AgentTrailSurface = "clean" | "classic";

export type TrailStepState = "done" | "running" | "pending" | "waiting" | "failed" | "declined";

export type TrailSubstepState = "done" | "running" | "pending" | "failed";

export type TrailToolKind =
  "ticket" | "preview" | "repo" | "docs" | "terminal" | "search" | "code" | "check";

export interface AgentTrailAgent {
  name: string;
  icon?: ReactNode;
}

export interface AgentTrailSubstep {
  id: string;
  title: string;
  detail?: string;
  state: TrailSubstepState;
}

export interface AgentTrailStep {
  id: string;
  title: string;
  state: TrailStepState;
  tool?: string;
  toolKind?: TrailToolKind;
  icon?: ReactNode;
  ms?: number;
  duration?: string;
  statusText?: string;
  gate?: boolean;
  ask?: string;
  substeps?: readonly AgentTrailSubstep[];
}

export interface AgentTrailData {
  title?: string;
  agent?: AgentTrailAgent;
  steps: readonly AgentTrailStep[];
  live?: boolean;
}

export interface AgentTrailLabels extends DataStateLabels {
  trailAria: string;
  runningVerb: string;
  gatePending: string;
  gateWaiting: string;
  approve: string;
  decline: string;
  declined: string;
  failed: string;
  collapseSubsteps: string;
  earlierSubsteps: (count: number) => string;
  moreSubsteps: (count: number) => string;
  approvalAria: (title: string) => string;
}

export interface AgentTrailBaseProps
  extends Omit<ComponentProps<"div">, "children" | "title">, DataStatusProps {
  surface?: AgentTrailSurface;
  expanded?: readonly string[];
  defaultExpanded?: readonly string[];
  onExpandedChange?: (expanded: string[]) => void;
  onApprove?: (stepId: string) => void;
  onDecline?: (stepId: string) => void;
  labels?: Partial<AgentTrailLabels>;
}

export type AgentTrailProps<TSource = AgentTrailData> = AgentTrailBaseProps &
  DataSourceProps<AgentTrailData, TSource>;

export interface TrailSubstepWindow {
  visible: readonly AgentTrailSubstep[];
  hiddenBefore: number;
  hiddenAfter: number;
  canFold: boolean;
}

export interface TrailBranchMetrics {
  rowCount: number;
  spineEnd: number;
  totalHeight: number;
  activeRowIdx: number;
  activeY: number;
}

export interface TrailHeaderProps {
  title: string;
  agent?: AgentTrailAgent;
  done: number;
  total: number;
}

export interface TrailStatusMarkProps {
  state: TrailStepState;
  gate?: boolean;
}

export interface TrailToolChipProps {
  tool?: string;
  toolKind?: TrailToolKind;
  icon?: ReactNode;
  pending: boolean;
}

export interface TrailStepMetaProps {
  step: AgentTrailStep;
  liveTick: number;
  drawerOpen: boolean;
  labels: AgentTrailLabels;
  gateBtnRef: RefObject<HTMLButtonElement | null>;
  onToggleDrawer: () => void;
}

export interface TrailBranchProps {
  step: AgentTrailStep;
  isLast: boolean;
  showAll: boolean;
  reducedMotion: boolean;
  labels: AgentTrailLabels;
  onShowAllChange: (showAll: boolean) => void;
}

export interface TrailApprovalDrawerProps {
  step: AgentTrailStep;
  isLast: boolean;
  reducedMotion: boolean;
  labels: AgentTrailLabels;
  gateBtnRef: RefObject<HTMLButtonElement | null>;
  onClose: () => void;
  onApprove?: (stepId: string) => void;
  onDecline?: (stepId: string) => void;
}

export interface BranchRailSvgProps {
  metrics: TrailBranchMetrics;
  isLast: boolean;
  isRunning: boolean;
  parentDone: boolean;
}

export interface SubstepListProps {
  step: AgentTrailStep;
  win: TrailSubstepWindow;
  labels: AgentTrailLabels;
  onShowAllChange: (showAll: boolean) => void;
}

export interface DrawerActionsProps {
  stepId: string;
  hasAsk: boolean;
  labels: AgentTrailLabels;
  approveBtnRef: RefObject<HTMLButtonElement | null>;
  onClose: () => void;
  onApprove?: (stepId: string) => void;
  onDecline?: (stepId: string) => void;
}

export interface TrailController {
  resolved?: AgentTrailData;
  status: DataStatus;
  labels: AgentTrailLabels;
  controlledExpanded?: readonly string[];
  overrides: Record<string, boolean>;
  showAllMap: Record<string, boolean>;
  openGateId: string | null;
  liveTick: number;
  reducedMotion: boolean;
  onToggleExpand: (stepId: string) => void;
  onToggleDrawer: (stepId: string) => void;
  onCloseDrawer: () => void;
  onShowAllSubsteps: (stepId: string, showAll: boolean) => void;
  onApprove?: (stepId: string) => void;
  onDecline?: (stepId: string) => void;
}

export interface StepRowBarProps {
  step: AgentTrailStep;
  isFirst: boolean;
  isLast: boolean;
  prevDone: boolean;
  branchOpen: boolean;
  drawerOpen: boolean;
  gateBtnRef: RefObject<HTMLButtonElement | null>;
  ctrl: TrailController;
}

export interface TrailStepItemProps {
  step: AgentTrailStep;
  isFirst: boolean;
  isLast: boolean;
  prevDone: boolean;
  ctrl: TrailController;
}
