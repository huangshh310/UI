import type { ComponentProps } from "react";
import type { AppShellData, AppShellFrameVariant } from "../app-shell-inset/index.js";
import type { DataSourceProps, DataStateLabels, DataStatusProps } from "../data-state/index.js";

export type AgentInvestigationSeverity = "p0" | "p1" | "p2" | "p3";
export type AgentInvestigationStatus =
  "investigating" | "root-cause-found" | "awaiting-approval" | "mitigated" | "reopened";
export type AgentInvestigationStepPhase = "fork" | "branch" | "join";
export type AgentInvestigationStepStatus = "confirmed" | "ruled-out" | "running" | "pending";
export type AgentInvestigationFixStatus = "pending" | "approved" | "rejected";
export type AgentInvestigationRiskLevel = "low" | "medium" | "high";

export interface AgentInvestigationIncident {
  id: string;
  title: string;
  severity: AgentInvestigationSeverity;
  impactScope: string;
  status: AgentInvestigationStatus;
  startedAt?: string;
  durationLabel?: string;
}

export interface AgentInvestigationStep {
  id: string;
  phase: AgentInvestigationStepPhase;
  branchId?: string;
  branchLabel?: string;
  title: string;
  agentName: string;
  model?: string;
  status: AgentInvestigationStepStatus;
  summary: string;
  durationMs?: number;
  confidencePercent?: number;
  evidence?: readonly string[];
  queryPreview?: string;
  parentIds?: readonly string[];
}

export interface AgentInvestigationFinding {
  id: string;
  title: string;
  detail: string;
  isRootCause?: boolean;
  confidencePercent?: number;
  relatedStepId?: string;
}

export interface AgentInvestigationFixProposal {
  id: string;
  title: string;
  summary: string;
  risk: AgentInvestigationRiskLevel;
  status: AgentInvestigationFixStatus;
  targetScope?: string;
  changes: readonly string[];
  rollbackPlan?: string;
  decisionNote?: string;
}

export interface AgentInvestigationFixDecision {
  fixId: string;
  title: string;
  note: string;
}

export interface AgentInvestigationScreenData {
  incident: AgentInvestigationIncident;
  steps: readonly AgentInvestigationStep[];
  findings: readonly AgentInvestigationFinding[];
  fixProposal?: AgentInvestigationFixProposal;
}

export interface AgentInvestigationScreenLabels extends DataStateLabels {
  impactScopePrefix: string;
  startedAtPrefix: string;
  statusInvestigating: string;
  statusRootCauseFound: string;
  statusAwaitingApproval: string;
  statusMitigated: string;
  statusReopened: string;
  stepConfirmed: string;
  stepRuledOut: string;
  stepRunning: string;
  stepPending: string;
  phaseFork: string;
  phaseBranch: string;
  phaseJoin: string;
  graphHeading: string;
  graphSubtitle: string;
  graphRegionLabel: string;
  stepDetailHeading: string;
  stepDetailEmptyHint: string;
  evidenceHeading: string;
  queryHeading: string;
  confidencePrefix: (percent: string) => string;
  durationMsLabel: (ms: string) => string;
  findingsHeading: string;
  rootCauseTag: string;
  locateStepAction: string;
  fixHeading: string;
  fixRiskLow: string;
  fixRiskMedium: string;
  fixRiskHigh: string;
  fixStatusPending: string;
  fixStatusApproved: string;
  fixStatusRejected: string;
  fixChangesHeading: string;
  fixRollbackPrefix: string;
  fixNoteLabel: string;
  fixNotePlaceholder: string;
  approveFixAction: string;
  rejectFixAction: string;
  recordedNotePrefix: string;
}

export interface AgentInvestigationScreenBaseProps
  extends Omit<ComponentProps<"div">, "children">, DataStatusProps {
  shell?: AppShellFrameVariant | false;
  shellData?: AppShellData;
  selectedStepId?: string;
  defaultSelectedStepId?: string;
  onSelectStep?: (step: AgentInvestigationStep) => void;
  onApproveFix?: (decision: AgentInvestigationFixDecision) => void;
  onRejectFix?: (decision: AgentInvestigationFixDecision) => void;
  formatValue?: (value: number) => string;
  labels?: Partial<AgentInvestigationScreenLabels>;
}

export type AgentInvestigationScreenProps<TSource = AgentInvestigationScreenData> =
  AgentInvestigationScreenBaseProps & DataSourceProps<AgentInvestigationScreenData, TSource>;
