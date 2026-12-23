// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

import {
  AppShell,
  type AppShellData,
  type AppShellFrameVariant,
} from "@/components/ui/app-shell-inset";
import {
  DEFAULT_DATA_STATE_LABELS,
  DataState,
  resolveDataStatus,
  type DataSourceProps,
  type DataStateLabels,
  type DataStatusProps,
  useAdaptedData,
} from "@/components/ui/data-state";
import { cn } from "@/lib/utils";
import { cva } from "class-variance-authority";
import {
  Check,
  CheckCircle2,
  CircleSlash,
  Clock,
  GitBranch,
  Globe,
  Loader2,
  LocateFixed,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Terminal,
  X,
} from "lucide-react";
import { type ComponentProps, useCallback, useId, useMemo, useState } from "react";

export const agentInvestigationRootVariants = cva(
  "@container relative box-border flex w-full min-w-0 flex-col bg-card text-sm text-foreground antialiased",
  {
    variants: {
      inShell: {
        true: "h-full min-h-0 bg-card",
        false:
          "min-h-[680px] overflow-hidden rounded-2xl bg-card shadow-[0_0_0_0.5px_var(--ui-border)]",
      },
    },
    defaultVariants: { inShell: false },
  },
);

export const agentInvestigationSeverityVariants = cva(
  "inline-flex shrink-0 items-center rounded-[5px] px-1.5 py-0.5 font-mono text-[10.5px] font-semibold uppercase leading-none",
  {
    variants: {
      severity: {
        p0: "bg-destructive/15 text-destructive",
        p1: "bg-destructive/12 text-destructive",
        p2: "bg-warning/14 text-warning",
        p3: "bg-secondary text-foreground",
      },
    },
    defaultVariants: { severity: "p1" },
  },
);

export const agentInvestigationIncidentStatusVariants = cva(
  "inline-flex shrink-0 items-center gap-1 rounded-[5px] px-1.5 py-0.5 text-[10.5px] font-medium leading-none",
  {
    variants: {
      status: {
        investigating: "bg-secondary text-foreground",
        "root-cause-found": "bg-warning/14 text-warning",
        "awaiting-approval": "bg-warning/14 text-warning",
        mitigated: "bg-success/12 text-success",
        reopened: "bg-destructive/12 text-destructive",
      },
    },
    defaultVariants: { status: "investigating" },
  },
);

export const agentInvestigationStepStatusVariants = cva(
  "inline-flex shrink-0 items-center gap-1 rounded-[5px] px-1.5 py-0.5 text-[10px] font-medium leading-none",
  {
    variants: {
      status: {
        confirmed: "bg-success/12 text-success",
        "ruled-out": "bg-secondary text-muted-foreground",
        running: "bg-warning/14 text-warning",
        pending: "bg-secondary text-muted-foreground",
      },
    },
    defaultVariants: { status: "pending" },
  },
);

export const agentInvestigationNodeVariants = cva(
  "box-border flex h-[104px] w-[216px] cursor-pointer appearance-none flex-col justify-between rounded-xl border-0 bg-card p-2.5 text-left shadow-[0_0_0_0.5px_var(--ui-border),0_1px_2px_rgba(0,0,0,0.025)] transition-shadow duration-(--ui-duration-fast) outline-none hover:shadow-[0_0_0_0.5px_var(--ui-ring),0_2px_6px_rgba(0,0,0,0.04)] focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
  {
    variants: {
      selected: {
        true: "bg-secondary/45 ring-1 ring-ring",
        false: "",
      },
      status: {
        confirmed: "",
        "ruled-out": "opacity-75",
        running: "ring-1 ring-warning/50",
        pending: "",
      },
    },
    defaultVariants: { selected: false, status: "pending" },
  },
);

export const agentInvestigationRiskVariants = cva(
  "inline-flex shrink-0 items-center rounded-[5px] px-1.5 py-0.5 text-[10.5px] font-medium leading-none",
  {
    variants: {
      risk: {
        low: "bg-success/12 text-success",
        medium: "bg-warning/14 text-warning",
        high: "bg-destructive/12 text-destructive",
      },
    },
    defaultVariants: { risk: "medium" },
  },
);

export const agentInvestigationFixStatusVariants = cva(
  "inline-flex shrink-0 items-center rounded-[5px] px-1.5 py-0.5 text-[10.5px] font-medium leading-none",
  {
    variants: {
      status: {
        pending: "bg-warning/14 text-warning",
        approved: "bg-success/12 text-success",
        rejected: "bg-destructive/12 text-destructive",
      },
    },
    defaultVariants: { status: "pending" },
  },
);

export const agentInvestigationHeaderClass =
  "box-border flex min-h-10 shrink-0 flex-wrap items-center justify-between gap-2 border-b border-border/60 bg-card px-4 py-1.5";

export const agentInvestigationScrollClass =
  "flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto bg-card p-4 outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring";

export const agentInvestigationCardClass =
  "box-border flex min-w-0 flex-col gap-3 rounded-xl bg-card p-3.5 shadow-[0_0_0_0.5px_var(--ui-border)]";

export const agentInvestigationPrimaryBtnClass =
  "box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-lg border-0 bg-primary px-2.5 text-xs font-medium text-primary-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none";

export const agentInvestigationDangerBtnClass =
  "box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-lg border-0 bg-card px-2.5 text-xs font-medium text-destructive shadow-[0_0_0_0.5px_var(--ui-border)] transition-colors duration-(--ui-duration-fast) outline-none hover:bg-destructive/12 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none";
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
const INVESTIGATION_NODE_W = 216;
const INVESTIGATION_NODE_H = 104;
const INVESTIGATION_COL_GAP = 56;
const INVESTIGATION_ROW_GAP = 22;
const INVESTIGATION_PAD_X = 24;
const INVESTIGATION_PAD_Y = 24;

const DEFAULT_AGENT_INVESTIGATION_LABELS: AgentInvestigationScreenLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  impactScopePrefix: "影响范围",
  startedAtPrefix: "触发时间",
  statusInvestigating: "并行排查中",
  statusRootCauseFound: "已定位根因",
  statusAwaitingApproval: "待批准修复",
  statusMitigated: "已批准并执行修复",
  statusReopened: "已退回补充排查",
  stepConfirmed: "已证实",
  stepRuledOut: "已排除",
  stepRunning: "排查中",
  stepPending: "待执行",
  phaseFork: "任务分叉",
  phaseBranch: "假设分支",
  phaseJoin: "根因汇合",
  graphHeading: "分叉汇合根因排查图",
  graphSubtitle: "多路智能体并行验证假设并汇合收敛根因，点击任意步骤节点展开排查证据",
  graphRegionLabel: "分叉汇合排查拓扑画布",
  stepDetailHeading: "步骤排查详情",
  stepDetailEmptyHint: "点击拓扑图中的任意步骤节点查看排查证据与查询语句。",
  evidenceHeading: "关键证据",
  queryHeading: "执行语句与诊断查询",
  confidencePrefix: (percent) => `置信度 ${percent}%`,
  durationMsLabel: (ms) => `${ms} ms`,
  findingsHeading: "最终发现结论",
  rootCauseTag: "根因结论",
  locateStepAction: "定位节点",
  fixHeading: "待批准修复方案",
  fixRiskLow: "低风险",
  fixRiskMedium: "中风险",
  fixRiskHigh: "高风险",
  fixStatusPending: "待人工审批",
  fixStatusApproved: "已批准执行",
  fixStatusRejected: "已退回排查",
  fixChangesHeading: "拟执行变更清单",
  fixRollbackPrefix: "回滚预案",
  fixNoteLabel: "审批备注",
  fixNotePlaceholder: "填写审批说明或补充排查指令（可选）",
  approveFixAction: "批准并执行修复",
  rejectFixAction: "拒绝并补充排查",
  recordedNotePrefix: "审批意见",
};

const isAgentInvestigationDataEmpty = (data?: AgentInvestigationScreenData): boolean => {
  if (!data) return true;
  return data.steps.length === 0 && data.findings.length === 0 && !data.incident.title;
};

const formatInvestigationNumber = (value: number, formatter?: (val: number) => string): string =>
  formatter ? formatter(value) : new Intl.NumberFormat().format(Math.round(value));

const getInvestigationStatusLabel = (
  status: AgentInvestigationStatus,
  labels: AgentInvestigationScreenLabels,
): string => {
  const map: Record<AgentInvestigationStatus, string> = {
    investigating: labels.statusInvestigating,
    "root-cause-found": labels.statusRootCauseFound,
    "awaiting-approval": labels.statusAwaitingApproval,
    mitigated: labels.statusMitigated,
    reopened: labels.statusReopened,
  };
  return map[status];
};

const getInvestigationStepStatusLabel = (
  status: AgentInvestigationStepStatus,
  labels: AgentInvestigationScreenLabels,
): string => {
  const map: Record<AgentInvestigationStepStatus, string> = {
    confirmed: labels.stepConfirmed,
    "ruled-out": labels.stepRuledOut,
    running: labels.stepRunning,
    pending: labels.stepPending,
  };
  return map[status];
};

const getInvestigationPhaseLabel = (
  phase: AgentInvestigationStepPhase,
  labels: AgentInvestigationScreenLabels,
): string => {
  const map: Record<AgentInvestigationStepPhase, string> = {
    fork: labels.phaseFork,
    branch: labels.phaseBranch,
    join: labels.phaseJoin,
  };
  return map[phase];
};

const getInvestigationRiskLabel = (
  risk: AgentInvestigationRiskLevel,
  labels: AgentInvestigationScreenLabels,
): string => {
  const map: Record<AgentInvestigationRiskLevel, string> = {
    low: labels.fixRiskLow,
    medium: labels.fixRiskMedium,
    high: labels.fixRiskHigh,
  };
  return map[risk];
};

const getInvestigationFixStatusLabel = (
  status: AgentInvestigationFixStatus,
  labels: AgentInvestigationScreenLabels,
): string => {
  const map: Record<AgentInvestigationFixStatus, string> = {
    pending: labels.fixStatusPending,
    approved: labels.fixStatusApproved,
    rejected: labels.fixStatusRejected,
  };
  return map[status];
};

interface PositionedInvestigationStep {
  step: AgentInvestigationStep;
  x: number;
  y: number;
}

interface InvestigationEdge {
  id: string;
  sourceId: string;
  targetId: string;
}

const groupInvestigationBranches = (
  branchSteps: readonly AgentInvestigationStep[],
): AgentInvestigationStep[][] => {
  const lanes = new Map<string, AgentInvestigationStep[]>();
  for (const step of branchSteps) {
    const key = step.branchId ?? step.id;
    const lane = lanes.get(key) ?? [];
    lane.push(step);
    lanes.set(key, lane);
  }
  return [...lanes.values()];
};

const centerColumnY = (count: number, totalHeight: number, index: number): number => {
  const colHeight = count * INVESTIGATION_NODE_H + Math.max(0, count - 1) * INVESTIGATION_ROW_GAP;
  const startY = Math.max(INVESTIGATION_PAD_Y, Math.round((totalHeight - colHeight) / 2));
  return startY + index * (INVESTIGATION_NODE_H + INVESTIGATION_ROW_GAP);
};

const layoutInvestigationSteps = (steps: readonly AgentInvestigationStep[]) => {
  const forks = steps.filter((step) => step.phase === "fork");
  const branches = groupInvestigationBranches(steps.filter((step) => step.phase === "branch"));
  const joins = steps.filter((step) => step.phase === "join");
  const maxBranchLen = branches.reduce((acc, lane) => Math.max(acc, lane.length), 0);
  const totalRows = Math.max(1, branches.length, forks.length, joins.length);
  const totalH =
    INVESTIGATION_PAD_Y * 2 +
    totalRows * INVESTIGATION_NODE_H +
    (totalRows - 1) * INVESTIGATION_ROW_GAP;
  const colStep = INVESTIGATION_NODE_W + INVESTIGATION_COL_GAP;
  const branchColOffset = forks.length > 0 ? 1 : 0;
  const joinColIdx = branchColOffset + maxBranchLen;

  const positioned: PositionedInvestigationStep[] = [];
  forks.forEach((step, idx) => {
    positioned.push({ step, x: INVESTIGATION_PAD_X, y: centerColumnY(forks.length, totalH, idx) });
  });
  branches.forEach((lane, laneIdx) => {
    const laneY = INVESTIGATION_PAD_Y + laneIdx * (INVESTIGATION_NODE_H + INVESTIGATION_ROW_GAP);
    lane.forEach((step, stepIdx) => {
      positioned.push({
        step,
        x: INVESTIGATION_PAD_X + (branchColOffset + stepIdx) * colStep,
        y: laneY,
      });
    });
  });
  joins.forEach((step, idx) => {
    positioned.push({
      step,
      x: INVESTIGATION_PAD_X + joinColIdx * colStep,
      y: centerColumnY(joins.length, totalH, idx),
    });
  });

  const colCount = Math.max(1, joinColIdx + (joins.length > 0 ? 1 : 0));
  const width = Math.max(
    680,
    INVESTIGATION_PAD_X * 2 +
      colCount * INVESTIGATION_NODE_W +
      (colCount - 1) * INVESTIGATION_COL_GAP,
  );
  return { positioned, width, height: Math.max(240, totalH) };
};

const buildAutoInvestigationEdges = (
  steps: readonly AgentInvestigationStep[],
): InvestigationEdge[] => {
  const forks = steps.filter((step) => step.phase === "fork");
  const branches = groupInvestigationBranches(steps.filter((step) => step.phase === "branch"));
  const joins = steps.filter((step) => step.phase === "join");
  const edges: InvestigationEdge[] = [];
  const lastFork = forks[forks.length - 1];

  for (const lane of branches) {
    const head = lane[0];
    if (lastFork && head) {
      edges.push({ id: `${lastFork.id}->${head.id}`, sourceId: lastFork.id, targetId: head.id });
    }
    for (let i = 1; i < lane.length; i += 1) {
      const prev = lane[i - 1];
      const curr = lane[i];
      if (prev && curr)
        edges.push({ id: `${prev.id}->${curr.id}`, sourceId: prev.id, targetId: curr.id });
    }
    const tail = lane[lane.length - 1];
    for (const join of joins) {
      if (tail) edges.push({ id: `${tail.id}->${join.id}`, sourceId: tail.id, targetId: join.id });
    }
  }
  return edges;
};

const resolveInvestigationEdges = (
  steps: readonly AgentInvestigationStep[],
): readonly InvestigationEdge[] => {
  const hasExplicit = steps.some((step) => step.parentIds && step.parentIds.length > 0);
  if (!hasExplicit) return buildAutoInvestigationEdges(steps);
  const edges: InvestigationEdge[] = [];
  for (const step of steps) {
    for (const parentId of step.parentIds ?? []) {
      edges.push({ id: `${parentId}->${step.id}`, sourceId: parentId, targetId: step.id });
    }
  }
  return edges;
};

const computeInvestigationCurve = (
  source: PositionedInvestigationStep,
  target: PositionedInvestigationStep,
) => {
  const startX = source.x + INVESTIGATION_NODE_W;
  const startY = source.y + INVESTIGATION_NODE_H / 2;
  const endX = target.x;
  const endY = target.y + INVESTIGATION_NODE_H / 2;
  const dx = Math.max(24, Math.abs(endX - startX) * 0.5);
  const path = `M ${startX} ${startY} C ${startX + dx} ${startY}, ${endX - dx} ${endY}, ${endX - 6} ${endY}`;
  const arrowPoints = `${endX},${endY} ${endX - 8},${endY - 4.5} ${endX - 8},${endY + 4.5}`;
  return { path, startX, startY, arrowPoints };
};

const useAgentInvestigationControlledState = <T,>(
  controlled: T | undefined,
  defaultValue: T,
  onChange?: (next: T) => void,
): readonly [T, (next: T) => void] => {
  const [internal, setInternal] = useState<T>(defaultValue);
  const value = controlled !== undefined ? controlled : internal;
  const setValue = useCallback(
    (next: T) => {
      if (controlled === undefined) setInternal(next);
      onChange?.(next);
    },
    [controlled, onChange],
  );
  return [value, setValue] as const;
};

const stripAgentInvestigationProps = (
  props: AgentInvestigationScreenBaseProps & { data?: unknown; adapter?: unknown },
) => {
  const {
    data: _dt,
    adapter: _ad,
    status: _st,
    error: _err,
    onRetry: _or,
    loadingState: _ls,
    emptyState: _es,
    errorState: _ers,
    shell: _sh,
    shellData: _sd,
    selectedStepId: _ssi,
    defaultSelectedStepId: _dssi,
    onSelectStep: _oss,
    onApproveFix: _oaf,
    onRejectFix: _orf,
    formatValue: _fv,
    labels: _lb,
    className: _cn,
    style: _sy,
    ...domProps
  } = props;
  return domProps;
};
interface AgentInvestigationHeaderProps {
  incident: AgentInvestigationIncident;
  effectiveStatus: AgentInvestigationStatus;
  labels: AgentInvestigationScreenLabels;
}

const AgentInvestigationHeader = ({
  incident,
  effectiveStatus,
  labels,
}: AgentInvestigationHeaderProps) => (
  <header data-slot="agent-investigation-header" className={agentInvestigationHeaderClass}>
    <div className="flex min-w-0 flex-wrap items-center gap-2">
      <span className={agentInvestigationSeverityVariants({ severity: incident.severity })}>
        {incident.severity.toUpperCase()}
      </span>
      <span className="rounded-[5px] bg-secondary/80 px-1.5 py-0.5 font-mono text-[10.5px] text-muted-foreground tabular-nums">
        {incident.id}
      </span>
      <h2 className="m-0 truncate text-[13px] font-semibold text-foreground">{incident.title}</h2>
      <span
        data-slot="agent-investigation-status"
        data-status={effectiveStatus}
        className={agentInvestigationIncidentStatusVariants({ status: effectiveStatus })}
      >
        <ShieldAlert className="size-3 shrink-0" aria-hidden="true" />
        <span>{getInvestigationStatusLabel(effectiveStatus, labels)}</span>
      </span>
    </div>
    <div className="flex shrink-0 flex-wrap items-center gap-2 text-[11px] text-muted-foreground">
      {incident.impactScope && (
        <span className="inline-flex min-w-0 items-center gap-1">
          <Globe className="size-3 shrink-0 text-info" aria-hidden="true" />
          <span className="truncate">
            {labels.impactScopePrefix}：
            <strong className="font-medium text-foreground">{incident.impactScope}</strong>
          </span>
        </span>
      )}
      {incident.startedAt && (
        <span className="font-mono tabular-nums">
          {labels.startedAtPrefix}：{incident.startedAt}
        </span>
      )}
      {incident.durationLabel && (
        <span className="inline-flex h-7 shrink-0 items-center gap-1.5 rounded-lg bg-card px-2 font-mono text-[11px] text-foreground shadow-[0_0_0_0.5px_var(--ui-border)] tabular-nums">
          <Clock className="size-3 text-muted-foreground" aria-hidden="true" />
          <span>{incident.durationLabel}</span>
        </span>
      )}
    </div>
  </header>
);
const resolveInvestigationEdgeStyle = (
  sourceStatus: AgentInvestigationStepStatus,
  targetStatus: AgentInvestigationStepStatus,
): { stroke: string; strokeWidth: number; dashed: boolean } => {
  if (sourceStatus === "ruled-out" || targetStatus === "ruled-out") {
    return { stroke: "var(--ui-input)", strokeWidth: 1.5, dashed: true };
  }
  if (targetStatus === "confirmed") {
    return { stroke: "var(--ui-primary)", strokeWidth: 2, dashed: false };
  }
  if (targetStatus === "running") {
    return { stroke: "var(--ui-warning)", strokeWidth: 1.75, dashed: false };
  }
  return { stroke: "var(--ui-border)", strokeWidth: 1.5, dashed: false };
};

const InvestigationStepStatusIcon = ({ status }: { status: AgentInvestigationStepStatus }) => {
  if (status === "confirmed")
    return <CheckCircle2 className="size-3 shrink-0" aria-hidden="true" />;
  if (status === "ruled-out") return <CircleSlash className="size-3 shrink-0" aria-hidden="true" />;
  if (status === "running") {
    return (
      <Loader2
        className="size-3 shrink-0 animate-spin motion-reduce:animate-none"
        aria-hidden="true"
      />
    );
  }
  return <Clock className="size-3 shrink-0" aria-hidden="true" />;
};

const InvestigationEdgesSvg = (p: {
  positioned: readonly PositionedInvestigationStep[];
  edges: readonly InvestigationEdge[];
  width: number;
  height: number;
}) => {
  const byId = new Map(p.positioned.map((item) => [item.step.id, item]));
  return (
    <svg
      width={p.width}
      height={p.height}
      aria-hidden="true"
      data-slot="agent-investigation-edges"
      className="pointer-events-none absolute inset-0 overflow-visible"
    >
      {p.edges.map((edge) => {
        const source = byId.get(edge.sourceId);
        const target = byId.get(edge.targetId);
        if (!source || !target) return null;
        const curve = computeInvestigationCurve(source, target);
        const style = resolveInvestigationEdgeStyle(source.step.status, target.step.status);
        return (
          <g key={edge.id}>
            <path
              d={curve.path}
              fill="none"
              stroke={style.stroke}
              strokeWidth={style.strokeWidth}
              strokeLinecap="round"
              strokeDasharray={style.dashed ? "5 4" : undefined}
            />
            <circle cx={curve.startX} cy={curve.startY} r={3} fill={style.stroke} />
            <polygon points={curve.arrowPoints} fill={style.stroke} />
          </g>
        );
      })}
    </svg>
  );
};

const InvestigationStepNodeTop = (p: {
  step: AgentInvestigationStep;
  labels: AgentInvestigationScreenLabels;
}) => (
  <div className="flex w-full items-center justify-between gap-1.5">
    <span className="inline-flex min-w-0 items-center gap-1 text-[10px] font-medium text-muted-foreground">
      <GitBranch className="size-3 shrink-0 text-info" aria-hidden="true" />
      <span className="truncate">
        {p.step.branchLabel ?? getInvestigationPhaseLabel(p.step.phase, p.labels)}
      </span>
    </span>
    <span className={agentInvestigationStepStatusVariants({ status: p.step.status })}>
      <InvestigationStepStatusIcon status={p.step.status} />
      <span>{getInvestigationStepStatusLabel(p.step.status, p.labels)}</span>
    </span>
  </div>
);

const InvestigationStepNodeCard = (p: {
  item: PositionedInvestigationStep;
  selected: boolean;
  labels: AgentInvestigationScreenLabels;
  formatValue?: (val: number) => string;
  onSelectStep: (step: AgentInvestigationStep) => void;
}) => {
  const { step } = p.item;
  return (
    <button
      type="button"
      data-slot="agent-investigation-step-node"
      data-step-id={step.id}
      data-phase={step.phase}
      data-status={step.status}
      aria-pressed={p.selected}
      onClick={() => p.onSelectStep(step)}
      style={{ left: p.item.x, top: p.item.y }}
      className={cn(
        "absolute",
        agentInvestigationNodeVariants({ selected: p.selected, status: step.status }),
      )}
    >
      <InvestigationStepNodeTop step={step} labels={p.labels} />
      <div className="min-w-0">
        <span className="block truncate text-xs font-semibold text-foreground">{step.title}</span>
        <span className="mt-0.5 block truncate text-[11px] text-muted-foreground">
          {step.summary}
        </span>
      </div>
      <div className="flex w-full items-center justify-between gap-2 text-[10px] text-muted-foreground">
        <span className="truncate font-mono">{step.agentName}</span>
        {step.durationMs !== undefined && (
          <span className="shrink-0 font-mono tabular-nums">
            {p.labels.durationMsLabel(formatInvestigationNumber(step.durationMs, p.formatValue))}
          </span>
        )}
      </div>
    </button>
  );
};

const InvestigationStepExtras = ({
  step,
  labels,
}: {
  step: AgentInvestigationStep;
  labels: AgentInvestigationScreenLabels;
}) => (
  <>
    {step.evidence && step.evidence.length > 0 && (
      <div className="flex flex-col gap-1">
        <span className="text-[11px] font-medium text-muted-foreground">
          {labels.evidenceHeading}
        </span>
        <ul className="m-0 list-none divide-y divide-border/50 rounded-lg bg-secondary/45 px-3 py-1 pl-3 text-xs text-foreground shadow-[0_0_0_0.5px_var(--ui-border)]">
          {step.evidence.map((line) => (
            <li key={line} className="py-1.5 font-mono text-[11px] leading-relaxed">
              {line}
            </li>
          ))}
        </ul>
      </div>
    )}
    {step.queryPreview && (
      <div className="flex flex-col gap-1">
        <span className="inline-flex items-center gap-1 text-[11px] font-medium text-muted-foreground">
          <Terminal className="size-3" aria-hidden="true" />
          <span>{labels.queryHeading}</span>
        </span>
        <pre className="m-0 overflow-x-auto rounded-lg bg-secondary/45 px-3 py-2 font-mono text-[11px] leading-relaxed text-foreground shadow-[0_0_0_0.5px_var(--ui-border)]">
          {step.queryPreview}
        </pre>
      </div>
    )}
  </>
);

const InvestigationStepDetailCard = ({
  step,
  labels,
  formatValue,
}: {
  step: AgentInvestigationStep | null;
  labels: AgentInvestigationScreenLabels;
  formatValue?: (val: number) => string;
}) => {
  if (!step) {
    return (
      <p className="m-0 rounded-xl bg-card p-3.5 text-xs text-muted-foreground shadow-[0_0_0_0.5px_var(--ui-border)]">
        {labels.stepDetailEmptyHint}
      </p>
    );
  }
  return (
    <div
      data-slot="agent-investigation-step-detail"
      className="flex flex-col gap-2.5 rounded-xl bg-card p-3.5 shadow-[0_0_0_0.5px_var(--ui-border)]"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/50 pb-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-foreground">{labels.stepDetailHeading}</span>
          <span className="rounded-[5px] bg-secondary px-1.5 py-0.5 text-[11px] font-medium text-foreground">
            {step.title}
          </span>
          <span className={agentInvestigationStepStatusVariants({ status: step.status })}>
            {getInvestigationStepStatusLabel(step.status, labels)}
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] text-muted-foreground tabular-nums">
          <span>{step.model ? `${step.agentName} · ${step.model}` : step.agentName}</span>
          {step.confidencePercent !== undefined && (
            <span>{labels.confidencePrefix(String(Math.round(step.confidencePercent)))}</span>
          )}
          {step.durationMs !== undefined && (
            <span>
              {labels.durationMsLabel(formatInvestigationNumber(step.durationMs, formatValue))}
            </span>
          )}
        </div>
      </div>
      <p className="m-0 text-xs leading-relaxed text-foreground">{step.summary}</p>
      <InvestigationStepExtras step={step} labels={labels} />
    </div>
  );
};

interface AgentInvestigationGraphProps {
  regionLabel: string;
  positioned: readonly PositionedInvestigationStep[];
  edges: readonly InvestigationEdge[];
  width: number;
  height: number;
  selectedStep: AgentInvestigationStep | null;
  labels: AgentInvestigationScreenLabels;
  formatValue?: (val: number) => string;
  onSelectStep: (step: AgentInvestigationStep) => void;
}

const AgentInvestigationGraph = (props: AgentInvestigationGraphProps) => (
  <section
    aria-label={props.regionLabel}
    data-slot="agent-investigation-graph"
    className={agentInvestigationCardClass}
  >
    <div className="flex flex-col gap-0.5 border-b border-border/50 pb-2.5">
      <h2 className="m-0 text-[13px] font-semibold text-foreground">{props.labels.graphHeading}</h2>
      <p className="m-0 text-[11px] text-muted-foreground">{props.labels.graphSubtitle}</p>
    </div>
    <div
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
      tabIndex={0}
      className="overflow-x-auto rounded-xl bg-card shadow-[0_0_0_0.5px_var(--ui-border)] outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
    >
      <div
        className="relative"
        style={{
          width: props.width,
          height: props.height,
          backgroundImage: "radial-gradient(circle, var(--ui-border) 1px, transparent 1px)",
          backgroundSize: "18px 18px",
        }}
      >
        <InvestigationEdgesSvg
          positioned={props.positioned}
          edges={props.edges}
          width={props.width}
          height={props.height}
        />
        {props.positioned.map((item) => (
          <InvestigationStepNodeCard
            key={item.step.id}
            item={item}
            selected={item.step.id === props.selectedStep?.id}
            labels={props.labels}
            formatValue={props.formatValue}
            onSelectStep={props.onSelectStep}
          />
        ))}
      </div>
    </div>
    <InvestigationStepDetailCard
      step={props.selectedStep}
      labels={props.labels}
      formatValue={props.formatValue}
    />
  </section>
);
interface InvestigationFixOverride {
  status: AgentInvestigationFixStatus;
  note: string;
}

const InvestigationFindingItem = ({
  finding,
  labels,
  onLocateStep,
}: {
  finding: AgentInvestigationFinding;
  labels: AgentInvestigationScreenLabels;
  onLocateStep: (stepId: string) => void;
}) => (
  <article
    data-slot="agent-investigation-finding"
    className="flex flex-col gap-1.5 border-b border-border/50 py-2.5 last:border-b-0 last:pb-0 first:pt-0"
  >
    <div className="flex flex-wrap items-center justify-between gap-2">
      <div className="flex flex-wrap items-center gap-1.5">
        {finding.isRootCause && (
          <span className="rounded-[5px] bg-destructive/12 px-1.5 py-0.5 text-[10px] font-semibold leading-none text-destructive">
            {labels.rootCauseTag}
          </span>
        )}
        <h3 className="m-0 text-xs font-semibold text-foreground">{finding.title}</h3>
      </div>
      {finding.confidencePercent !== undefined && (
        <span className="font-mono text-[11px] text-muted-foreground tabular-nums">
          {labels.confidencePrefix(String(Math.round(finding.confidencePercent)))}
        </span>
      )}
    </div>
    <p className="m-0 text-xs leading-relaxed text-muted-foreground">{finding.detail}</p>
    {finding.relatedStepId && (
      <div className="pt-0.5">
        <button
          type="button"
          onClick={() => onLocateStep(finding.relatedStepId!)}
          className="box-border inline-flex cursor-pointer appearance-none items-center gap-1 rounded border-0 bg-transparent p-0 text-[11px] font-medium text-info outline-none hover:underline focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          <LocateFixed className="size-3" aria-hidden="true" />
          <span>{labels.locateStepAction}</span>
        </button>
      </div>
    )}
  </article>
);

const InvestigationFindingsList = ({
  findings,
  labels,
  onLocateStep,
}: {
  findings: readonly AgentInvestigationFinding[];
  labels: AgentInvestigationScreenLabels;
  onLocateStep: (stepId: string) => void;
}) => (
  <section data-slot="agent-investigation-findings" className={agentInvestigationCardClass}>
    <div className="flex items-center gap-1.5 border-b border-border/50 pb-2.5">
      <Sparkles className="size-3.5 shrink-0 text-info" aria-hidden="true" />
      <h2 className="m-0 text-[13px] font-semibold text-foreground">{labels.findingsHeading}</h2>
    </div>
    <div className="flex flex-col">
      {findings.map((finding) => (
        <InvestigationFindingItem
          key={finding.id}
          finding={finding}
          labels={labels}
          onLocateStep={onLocateStep}
        />
      ))}
    </div>
  </section>
);

const InvestigationFixDecisionBar = ({
  isPending,
  note,
  finalNote,
  labels,
  onNoteChange,
  onApprove,
  onReject,
}: {
  isPending: boolean;
  note: string;
  finalNote?: string;
  labels: AgentInvestigationScreenLabels;
  onNoteChange: (val: string) => void;
  onApprove: () => void;
  onReject: () => void;
}) => {
  if (!isPending) {
    if (!finalNote) return null;
    return (
      <p className="m-0 rounded-lg bg-secondary/45 px-2.5 py-2 text-xs text-muted-foreground">
        {labels.recordedNotePrefix}：{finalNote}
      </p>
    );
  }
  return (
    <div className="flex flex-col gap-2 border-t border-border/50 pt-2.5">
      <input
        type="text"
        value={note}
        onChange={(event) => onNoteChange(event.target.value)}
        placeholder={labels.fixNotePlaceholder}
        aria-label={labels.fixNoteLabel}
        className="box-border h-7 w-full rounded-lg border-0 bg-card px-2.5 text-xs text-foreground shadow-[0_0_0_0.5px_var(--ui-border)] outline-none placeholder:text-muted-foreground transition-colors duration-(--ui-duration-fast) focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring"
      />
      <div className="flex flex-wrap items-center justify-end gap-2">
        <button type="button" onClick={onReject} className={agentInvestigationDangerBtnClass}>
          <X className="size-3.5" aria-hidden="true" />
          <span>{labels.rejectFixAction}</span>
        </button>
        <button type="button" onClick={onApprove} className={agentInvestigationPrimaryBtnClass}>
          <Check className="size-3.5" aria-hidden="true" />
          <span>{labels.approveFixAction}</span>
        </button>
      </div>
    </div>
  );
};

const InvestigationFixDetails = ({
  proposal,
  labels,
}: {
  proposal: AgentInvestigationFixProposal;
  labels: AgentInvestigationScreenLabels;
}) => (
  <>
    <div className="flex flex-col gap-1">
      <h3 className="m-0 text-xs font-semibold text-foreground">{proposal.title}</h3>
      <p className="m-0 text-xs leading-relaxed text-muted-foreground">{proposal.summary}</p>
    </div>
    {proposal.targetScope && (
      <span className="self-start rounded-[5px] bg-secondary/70 px-1.5 py-0.5 font-mono text-[10.5px] text-foreground">
        {proposal.targetScope}
      </span>
    )}
    {proposal.changes.length > 0 && (
      <div className="flex flex-col gap-1 pt-0.5">
        <span className="text-[11px] font-medium text-muted-foreground">
          {labels.fixChangesHeading}
        </span>
        <ul className="m-0 list-none divide-y divide-border/50 rounded-lg bg-secondary/45 px-2.5 py-1 pl-2.5 font-mono text-[11px] text-foreground shadow-[0_0_0_0.5px_var(--ui-border)]">
          {proposal.changes.map((item) => (
            <li key={item} className="py-1.5 leading-relaxed">
              {item}
            </li>
          ))}
        </ul>
      </div>
    )}
    {proposal.rollbackPlan && (
      <p className="m-0 inline-flex items-start gap-1.5 rounded-lg bg-secondary/45 px-2.5 py-2 text-[11px] text-muted-foreground">
        <RotateCcw className="mt-0.5 size-3 shrink-0 text-info" aria-hidden="true" />
        <span>
          {labels.fixRollbackPrefix}：{proposal.rollbackPlan}
        </span>
      </p>
    )}
  </>
);

const InvestigationFixHeader = ({
  risk,
  status,
  labels,
}: {
  risk: AgentInvestigationFixProposal["risk"];
  status: AgentInvestigationFixStatus;
  labels: AgentInvestigationScreenLabels;
}) => (
  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/50 pb-2.5">
    <div className="flex items-center gap-1.5">
      <ShieldCheck className="size-3.5 shrink-0 text-info" aria-hidden="true" />
      <h2 className="m-0 text-[13px] font-semibold text-foreground">{labels.fixHeading}</h2>
    </div>
    <div className="flex shrink-0 items-center gap-1.5">
      <span className={agentInvestigationRiskVariants({ risk })}>
        {getInvestigationRiskLabel(risk, labels)}
      </span>
      <span className={agentInvestigationFixStatusVariants({ status })}>
        {getInvestigationFixStatusLabel(status, labels)}
      </span>
    </div>
  </div>
);

const InvestigationFixProposalCard = (p: {
  proposal: AgentInvestigationFixProposal;
  override?: InvestigationFixOverride;
  labels: AgentInvestigationScreenLabels;
  onApproveFix: (decision: AgentInvestigationFixDecision) => void;
  onRejectFix: (decision: AgentInvestigationFixDecision) => void;
}) => {
  const [note, setNote] = useState(p.proposal.decisionNote ?? "");
  const effectiveStatus = p.override?.status ?? p.proposal.status;
  const finalNote = p.override?.note ?? p.proposal.decisionNote;

  return (
    <section
      data-slot="agent-investigation-fix"
      data-status={effectiveStatus}
      className={agentInvestigationCardClass}
    >
      <InvestigationFixHeader risk={p.proposal.risk} status={effectiveStatus} labels={p.labels} />
      <div className="flex flex-col gap-2.5">
        <InvestigationFixDetails proposal={p.proposal} labels={p.labels} />
        <InvestigationFixDecisionBar
          isPending={effectiveStatus === "pending"}
          note={note}
          finalNote={finalNote}
          labels={p.labels}
          onNoteChange={setNote}
          onApprove={() =>
            p.onApproveFix({ fixId: p.proposal.id, title: p.proposal.title, note: note.trim() })
          }
          onReject={() =>
            p.onRejectFix({ fixId: p.proposal.id, title: p.proposal.title, note: note.trim() })
          }
        />
      </div>
    </section>
  );
};

interface AgentInvestigationSidePanelProps {
  findings: readonly AgentInvestigationFinding[];
  fixProposal?: AgentInvestigationFixProposal;
  fixOverride?: InvestigationFixOverride;
  labels: AgentInvestigationScreenLabels;
  onLocateStep: (stepId: string) => void;
  onApproveFix: (decision: AgentInvestigationFixDecision) => void;
  onRejectFix: (decision: AgentInvestigationFixDecision) => void;
}

const AgentInvestigationSidePanel = (props: AgentInvestigationSidePanelProps) => (
  <div className="flex min-w-0 flex-col gap-4">
    {props.findings.length > 0 && (
      <InvestigationFindingsList
        findings={props.findings}
        labels={props.labels}
        onLocateStep={props.onLocateStep}
      />
    )}
    {props.fixProposal && (
      <InvestigationFixProposalCard
        proposal={props.fixProposal}
        override={props.fixOverride}
        labels={props.labels}
        onApproveFix={props.onApproveFix}
        onRejectFix={props.onRejectFix}
      />
    )}
  </div>
);
const EMPTY_AGENT_INVESTIGATION_DATA: AgentInvestigationScreenData = {
  incident: {
    id: "",
    title: "",
    severity: "p2",
    impactScope: "",
    status: "investigating",
  },
  steps: [],
  findings: [],
};

const resolveDefaultStepId = (steps: readonly AgentInvestigationStep[]): string => {
  const joinStep = steps.find((step) => step.phase === "join");
  return joinStep?.id ?? steps[0]?.id ?? "";
};

const resolveEffectiveIncidentStatus = (
  baseStatus: AgentInvestigationStatus,
  fixOverride?: InvestigationFixOverride,
): AgentInvestigationStatus => {
  if (fixOverride?.status === "approved") return "mitigated";
  if (fixOverride?.status === "rejected") return "reopened";
  return baseStatus;
};

const useAgentInvestigationActions = <TSource,>(
  props: AgentInvestigationScreenProps<TSource>,
  steps: readonly AgentInvestigationStep[],
  setSelectedStepId: (next: string) => void,
  setFixOverride: (next: InvestigationFixOverride) => void,
) => {
  const handleSelectStep = useCallback(
    (step: AgentInvestigationStep) => {
      setSelectedStepId(step.id);
      props.onSelectStep?.(step);
    },
    [props, setSelectedStepId],
  );
  const handleLocateStep = useCallback(
    (stepId: string) => {
      const target = steps.find((item) => item.id === stepId);
      if (target) handleSelectStep(target);
    },
    [handleSelectStep, steps],
  );
  const handleApproveFix = useCallback(
    (decision: AgentInvestigationFixDecision) => {
      setFixOverride({ status: "approved", note: decision.note });
      props.onApproveFix?.(decision);
    },
    [props, setFixOverride],
  );
  const handleRejectFix = useCallback(
    (decision: AgentInvestigationFixDecision) => {
      setFixOverride({ status: "rejected", note: decision.note });
      props.onRejectFix?.(decision);
    },
    [props, setFixOverride],
  );
  return { handleSelectStep, handleLocateStep, handleApproveFix, handleRejectFix };
};

const useAgentInvestigationState = <TSource,>(props: AgentInvestigationScreenProps<TSource>) => {
  const adapted = useAdaptedData<AgentInvestigationScreenData, TSource>(props);
  const model = useMemo<AgentInvestigationScreenData>(
    () => adapted ?? EMPTY_AGENT_INVESTIGATION_DATA,
    [adapted],
  );
  const labels = useMemo<AgentInvestigationScreenLabels>(
    () => ({ ...DEFAULT_AGENT_INVESTIGATION_LABELS, ...props.labels }),
    [props.labels],
  );
  const [selectedStepId, setSelectedStepId] = useAgentInvestigationControlledState<string>(
    props.selectedStepId,
    props.defaultSelectedStepId ?? resolveDefaultStepId(model.steps),
  );
  const [fixOverride, setFixOverride] = useState<InvestigationFixOverride | undefined>(undefined);
  const layout = useMemo(() => layoutInvestigationSteps(model.steps), [model.steps]);
  const edges = useMemo(() => resolveInvestigationEdges(model.steps), [model.steps]);
  const selectedStep = useMemo(
    () => model.steps.find((item) => item.id === selectedStepId) ?? model.steps[0] ?? null,
    [model.steps, selectedStepId],
  );
  const actions = useAgentInvestigationActions(
    props,
    model.steps,
    setSelectedStepId,
    setFixOverride,
  );

  return {
    model,
    labels,
    layout,
    edges,
    selectedStep,
    fixOverride,
    effectiveStatus: resolveEffectiveIncidentStatus(model.incident.status, fixOverride),
    ...actions,
    resolvedStatus: resolveDataStatus(props.status, isAgentInvestigationDataEmpty(adapted)),
  };
};

const AgentInvestigationBody = <TSource,>({
  uid,
  state,
  formatValue,
}: {
  uid: string;
  state: ReturnType<typeof useAgentInvestigationState<TSource>>;
  formatValue?: (val: number) => string;
}) => (
  <div className="flex min-h-0 flex-1 flex-col">
    <AgentInvestigationHeader
      incident={state.model.incident}
      effectiveStatus={state.effectiveStatus}
      labels={state.labels}
    />
    <div
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
      tabIndex={0}
      className={agentInvestigationScrollClass}
    >
      <div className="grid grid-cols-1 gap-4 @[1060px]:grid-cols-[minmax(0,1fr)_356px]">
        <AgentInvestigationGraph
          regionLabel={`${state.labels.graphRegionLabel} (${uid})`}
          positioned={state.layout.positioned}
          edges={state.edges}
          width={state.layout.width}
          height={state.layout.height}
          selectedStep={state.selectedStep}
          labels={state.labels}
          formatValue={formatValue}
          onSelectStep={state.handleSelectStep}
        />
        <AgentInvestigationSidePanel
          findings={state.model.findings}
          fixProposal={state.model.fixProposal}
          fixOverride={state.fixOverride}
          labels={state.labels}
          onLocateStep={state.handleLocateStep}
          onApproveFix={state.handleApproveFix}
          onRejectFix={state.handleRejectFix}
        />
      </div>
    </div>
  </div>
);

export const AgentInvestigationScreen = <TSource = AgentInvestigationScreenData,>(
  props: AgentInvestigationScreenProps<TSource>,
) => {
  const uid = useId();
  const state = useAgentInvestigationState(props);
  const inShell = Boolean(props.shell);
  const domProps = stripAgentInvestigationProps(props);

  const screenNode = (
    <div
      {...(inShell ? {} : domProps)}
      data-slot="agent-investigation-screen"
      data-status={state.effectiveStatus}
      className={cn(agentInvestigationRootVariants({ inShell }), !inShell && props.className)}
      style={inShell ? undefined : props.style}
    >
      <DataState
        status={state.resolvedStatus}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={state.labels}
        className="flex min-h-0 flex-1 flex-col"
      >
        <AgentInvestigationBody uid={uid} state={state} formatValue={props.formatValue} />
      </DataState>
    </div>
  );

  if (!props.shell) return screenNode;
  return (
    <AppShell
      {...domProps}
      frame={props.shell}
      data={props.shellData}
      header={false}
      showWorkspace={false}
      className={props.className}
      style={props.style}
    >
      {screenNode}
    </AppShell>
  );
};
