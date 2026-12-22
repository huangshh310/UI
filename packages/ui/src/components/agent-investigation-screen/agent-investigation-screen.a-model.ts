import { useCallback, useState } from "react";
import { DEFAULT_DATA_STATE_LABELS } from "../data-state/index.js";
import type {
  AgentInvestigationFixStatus,
  AgentInvestigationRiskLevel,
  AgentInvestigationScreenBaseProps,
  AgentInvestigationScreenData,
  AgentInvestigationScreenLabels,
  AgentInvestigationStatus,
  AgentInvestigationStep,
  AgentInvestigationStepPhase,
  AgentInvestigationStepStatus,
} from "./agent-investigation-screen.types.js";

export const INVESTIGATION_NODE_W = 216;
export const INVESTIGATION_NODE_H = 104;
const INVESTIGATION_COL_GAP = 56;
const INVESTIGATION_ROW_GAP = 22;
const INVESTIGATION_PAD_X = 24;
const INVESTIGATION_PAD_Y = 24;

export const DEFAULT_AGENT_INVESTIGATION_LABELS: AgentInvestigationScreenLabels = {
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

export const isAgentInvestigationDataEmpty = (data?: AgentInvestigationScreenData): boolean => {
  if (!data) return true;
  return data.steps.length === 0 && data.findings.length === 0 && !data.incident.title;
};

export const formatInvestigationNumber = (
  value: number,
  formatter?: (val: number) => string,
): string => (formatter ? formatter(value) : new Intl.NumberFormat().format(Math.round(value)));

export const getInvestigationStatusLabel = (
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

export const getInvestigationStepStatusLabel = (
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

export const getInvestigationPhaseLabel = (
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

export const getInvestigationRiskLabel = (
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

export const getInvestigationFixStatusLabel = (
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

export interface PositionedInvestigationStep {
  step: AgentInvestigationStep;
  x: number;
  y: number;
}

export interface InvestigationEdge {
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

export const layoutInvestigationSteps = (steps: readonly AgentInvestigationStep[]) => {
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

export const resolveInvestigationEdges = (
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

export const computeInvestigationCurve = (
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

export const useAgentInvestigationControlledState = <T>(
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

export const stripAgentInvestigationProps = (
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
