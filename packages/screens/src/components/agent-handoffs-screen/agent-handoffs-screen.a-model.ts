/**
 * AgentHandoffsScreen 纯函数泳道排列、连线坐标推导、审批覆写与受控状态 Hook。
 */
import { useCallback, useState } from "react";
import { DEFAULT_DATA_STATE_LABELS } from "@matt-ui/ui/data-state";
import type {
  AgentHandoffFilter,
  AgentHandoffParticipant,
  AgentHandoffParticipantRole,
  AgentHandoffRecord,
  AgentHandoffRunStatus,
  AgentHandoffsData,
  AgentHandoffsLabels,
  AgentHandoffsScreenBaseProps,
  AgentHandoffScreenStatus,
} from "./agent-handoffs-screen.types.js";

export const HANDOFF_LANE_HEIGHT = 96;
export const HANDOFF_LANE_GAP = 0;
export const HANDOFF_LANE_STRIDE = HANDOFF_LANE_HEIGHT + HANDOFF_LANE_GAP;
export const HANDOFF_COL_WIDTH = 228;
export const HANDOFF_COL_GAP = 16;
export const HANDOFF_COL_STRIDE = HANDOFF_COL_WIDTH + HANDOFF_COL_GAP;

export const getParticipantInitial = (name: string): string =>
  name.trim().charAt(0).toUpperCase() || "?";

export const HANDOFF_ROLE_ORDER: readonly AgentHandoffParticipantRole[] = [
  "human",
  "agent",
  "tool",
];

export const DEFAULT_AGENT_HANDOFFS_LABELS: AgentHandoffsLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  approvalRegionLabel: "待人工拍板交接审批操作条",
  swimlanesRegionLabel: "参与者水平交接泳道视图",
  detailRegionLabel: "交接节点上下文载荷面板",
  swimlanesHeading: "参与者水平泳道交接图",
  detailHeading: "交接上下文载荷",
  runIdPrefix: "运行实例",
  participantsSummary: (count) => `${count} 个参与者`,
  handoffsSummary: (count) => `${count} 次交接`,
  pendingSummary: (count) => `${count} 项待拍板`,
  roleHuman: "人工成员",
  roleAgent: "智能体",
  roleTool: "外部工具",
  statusCompleted: "已完成",
  statusActive: "执行中",
  statusPendingApproval: "待人工拍板",
  statusApproved: "已批准继续",
  statusRejected: "已退回修改",
  runStatusRunning: "运行中",
  runStatusAwaitingApproval: "等待人工拍板",
  runStatusCompleted: "已完成",
  runStatusRejected: "已退回修改",
  filterLegend: "按参与者角色或审批状态筛选交接节点",
  filterAll: "全部交接",
  filterPending: "仅待拍板",
  pendingBarTitle: "待人工拍板交接审批",
  pendingQueueCount: (count) => `剩余 ${count} 项待审批`,
  approvalNoteLabel: "交接审批意见",
  approvalNotePlaceholder: "可选：填写批准依据或退回修改要求…",
  approveHandoff: "批准继续",
  rejectHandoff: "退回修改",
  allApprovedHint: "当前运行全部关键交接均已完成人工确认",
  handoffFromTag: (seq) => `#${seq} 移交控制权`,
  stepColumnLabel: (seq) => `交接 #${seq}`,
  fromLabel: "交接来源",
  toLabel: "交接目标",
  durationLabel: "交接耗时",
  timestampLabel: "发生时间",
  payloadSummaryHeading: "载荷摘要",
  approvalReasonHeading: "待拍板原因",
  contextPayloadHeading: "完整上下文载荷",
  decisionRecordedHeading: "审批记录",
  emptyHandoffsHint: "当前筛选条件下暂无控制权交接记录",
  emptyDetailHint: "点击泳道中任意交接节点查看完整上下文载荷",
};

export interface HandoffDecisionOverride {
  status: "approved" | "rejected";
  note: string;
}

export const formatHandoffNumber = (value: number, formatter?: (num: number) => string): string =>
  formatter ? formatter(value) : new Intl.NumberFormat().format(value);

export const formatHandoffDuration = (
  durationMs: number,
  formatter?: (num: number) => string,
): string => {
  if (durationMs >= 1000) {
    const seconds = Number((durationMs / 1000).toFixed(1));
    return `${formatHandoffNumber(seconds, formatter)}s`;
  }
  return `${formatHandoffNumber(durationMs, formatter)}ms`;
};

export const isAgentHandoffsDataEmpty = (data?: AgentHandoffsData): boolean =>
  !data || (data.participants.length === 0 && data.handoffs.length === 0);

export const getHandoffRoleLabel = (
  role: AgentHandoffParticipantRole,
  labels: AgentHandoffsLabels,
): string => {
  const map: Record<AgentHandoffParticipantRole, string> = {
    human: labels.roleHuman,
    agent: labels.roleAgent,
    tool: labels.roleTool,
  };
  return map[role];
};

export const getHandoffStatusLabel = (
  status: AgentHandoffScreenStatus,
  labels: AgentHandoffsLabels,
): string => {
  const map: Record<AgentHandoffScreenStatus, string> = {
    completed: labels.statusCompleted,
    active: labels.statusActive,
    pending_approval: labels.statusPendingApproval,
    approved: labels.statusApproved,
    rejected: labels.statusRejected,
  };
  return map[status];
};

export const getHandoffRunStatusLabel = (
  status: AgentHandoffRunStatus,
  labels: AgentHandoffsLabels,
): string => {
  const map: Record<AgentHandoffRunStatus, string> = {
    running: labels.runStatusRunning,
    awaiting_approval: labels.runStatusAwaitingApproval,
    completed: labels.runStatusCompleted,
    rejected: labels.runStatusRejected,
  };
  return map[status];
};

export const getHandoffStrokeColor = (status: AgentHandoffScreenStatus): string => {
  const map: Record<AgentHandoffScreenStatus, string> = {
    completed: "var(--ui-success)",
    active: "var(--ui-primary)",
    pending_approval: "var(--ui-warning)",
    approved: "var(--ui-success)",
    rejected: "var(--ui-destructive)",
  };
  return map[status];
};

export const sortHandoffRecords = (
  handoffs: readonly AgentHandoffRecord[],
): readonly AgentHandoffRecord[] => {
  const copy = [...handoffs];
  // oxlint-disable-next-line unicorn/no-array-sort -- tsconfig 目标库为 ES2022，不含 Array#toSorted；此处已在副本上原地排序
  copy.sort((a, b) => a.sequence - b.sequence);
  return copy;
};

export const applyHandoffDecisionOverrides = (
  handoffs: readonly AgentHandoffRecord[],
  overrides: Readonly<Record<string, HandoffDecisionOverride>>,
): readonly AgentHandoffRecord[] =>
  handoffs.map((handoff) => {
    const override = Object.hasOwn(overrides, handoff.id) ? overrides[handoff.id] : undefined;
    if (!override) return handoff;
    return {
      ...handoff,
      status: override.status,
      decisionNote: override.note || handoff.decisionNote,
    };
  });

export const resolveDerivedRunStatus = (
  handoffs: readonly AgentHandoffRecord[],
  fallback?: AgentHandoffRunStatus,
): AgentHandoffRunStatus => {
  if (handoffs.some((item) => item.status === "pending_approval")) return "awaiting_approval";
  if (handoffs.some((item) => item.status === "rejected")) return "rejected";
  if (handoffs.some((item) => item.status === "active")) return "running";
  return fallback ?? "completed";
};

export const filterHandoffRecords = (
  handoffs: readonly AgentHandoffRecord[],
  participantsById: ReadonlyMap<string, AgentHandoffParticipant>,
  filter: AgentHandoffFilter,
): readonly AgentHandoffRecord[] => {
  if (filter === "all") return handoffs;
  if (filter === "pending_approval") {
    return handoffs.filter((item) => item.status === "pending_approval");
  }
  return handoffs.filter((item) => {
    const fromRole = participantsById.get(item.fromId)?.role;
    const toRole = participantsById.get(item.toId)?.role;
    return fromRole === filter || toRole === filter;
  });
};

export const pickDefaultHandoffId = (handoffs: readonly AgentHandoffRecord[]): string =>
  handoffs.find((item) => item.status === "pending_approval")?.id ?? handoffs[0]?.id ?? "";

export const useHandoffsControlledState = <T>(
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

export const stripAgentHandoffsProps = (
  props: AgentHandoffsScreenBaseProps & { data?: unknown; adapter?: unknown },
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
    selectedHandoffId: _shi,
    defaultSelectedHandoffId: _dshi,
    onSelectHandoff: _osh,
    onApproveHandoff: _oah,
    onRejectHandoff: _orh,
    formatValue: _fv,
    labels: _lb,
    className: _cn,
    style: _sy,
    ...domProps
  } = props;
  return domProps;
};
