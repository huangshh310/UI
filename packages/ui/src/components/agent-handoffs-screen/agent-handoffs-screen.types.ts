/**
 * AgentHandoffsScreen 的公开类型定义。
 */
import type { ComponentProps } from "react";
import type { AppShellData, AppShellFrameVariant } from "../app-shell-inset/index.js";
import type { DataSourceProps, DataStateLabels, DataStatusProps } from "../data-state/index.js";

/** 泳道参与者角色类型 */
export type AgentHandoffParticipantRole = "human" | "agent" | "tool";

/** 单次交接节点状态 */
export type AgentHandoffScreenStatus =
  "completed" | "active" | "pending_approval" | "approved" | "rejected";

/** 单次运行整体状态 */
export type AgentHandoffRunStatus = "running" | "awaiting_approval" | "completed" | "rejected";

/** 泳道交接视图筛选模式 */
export type AgentHandoffFilter = "all" | "pending_approval" | AgentHandoffParticipantRole;

/** 水平泳道参与者定义 */
export interface AgentHandoffParticipant {
  id: string;
  name: string;
  role: AgentHandoffParticipantRole;
  subtitle?: string;
}

/** 单次控制权交接记录 */
export interface AgentHandoffRecord {
  id: string;
  sequence: number;
  fromId: string;
  toId: string;
  title: string;
  payloadSummary: string;
  contextPayload: string;
  durationMs: number;
  timestamp: string;
  status: AgentHandoffScreenStatus;
  approvalReason?: string;
  decisionNote?: string;
}

/** AgentHandoffsScreen 数据模型 */
export interface AgentHandoffsData {
  title: string;
  subtitle?: string;
  runId: string;
  runStatus?: AgentHandoffRunStatus;
  totalDurationMs?: number;
  participants: readonly AgentHandoffParticipant[];
  handoffs: readonly AgentHandoffRecord[];
}

/** 组件全部内部文案与无障碍标签 */
export interface AgentHandoffsLabels extends DataStateLabels {
  approvalRegionLabel: string;
  swimlanesRegionLabel: string;
  detailRegionLabel: string;
  swimlanesHeading: string;
  detailHeading: string;
  runIdPrefix: string;
  participantsSummary: (count: string) => string;
  handoffsSummary: (count: string) => string;
  pendingSummary: (count: string) => string;
  roleHuman: string;
  roleAgent: string;
  roleTool: string;
  statusCompleted: string;
  statusActive: string;
  statusPendingApproval: string;
  statusApproved: string;
  statusRejected: string;
  runStatusRunning: string;
  runStatusAwaitingApproval: string;
  runStatusCompleted: string;
  runStatusRejected: string;
  filterLegend: string;
  filterAll: string;
  filterPending: string;
  pendingBarTitle: string;
  pendingQueueCount: (count: string) => string;
  approvalNoteLabel: string;
  approvalNotePlaceholder: string;
  approveHandoff: string;
  rejectHandoff: string;
  allApprovedHint: string;
  handoffFromTag: (seq: string) => string;
  stepColumnLabel: (seq: string) => string;
  fromLabel: string;
  toLabel: string;
  durationLabel: string;
  timestampLabel: string;
  payloadSummaryHeading: string;
  approvalReasonHeading: string;
  contextPayloadHeading: string;
  decisionRecordedHeading: string;
  emptyHandoffsHint: string;
  emptyDetailHint: string;
}

export interface AgentHandoffsScreenBaseProps
  extends Omit<ComponentProps<"div">, "children">, DataStatusProps {
  /** 可选应用外壳形态；传 false 或省略时独立渲染 */
  shell?: AppShellFrameVariant | false;
  /** 启用 shell 时的应用外壳数据 */
  shellData?: AppShellData;
  /** 受控当前选中的交接节点 ID */
  selectedHandoffId?: string;
  /** 非受控初始选中的交接节点 ID */
  defaultSelectedHandoffId?: string;
  /** 点击任意交接节点查看上下文载荷时触发 */
  onSelectHandoff?: (handoffId: string) => void;
  /** 在泳道内嵌审批条点击「批准继续」时触发 */
  onApproveHandoff?: (handoff: AgentHandoffRecord, note: string) => void;
  /** 在泳道内嵌审批条点击「退回修改」时触发 */
  onRejectHandoff?: (handoff: AgentHandoffRecord, note: string) => void;
  /** 自定义数值格式化 */
  formatValue?: (value: number) => string;
  /** 覆盖组件内部文案与无障碍标签 */
  labels?: Partial<AgentHandoffsLabels>;
}

export type AgentHandoffsScreenProps<TSource = AgentHandoffsData> = AgentHandoffsScreenBaseProps &
  DataSourceProps<AgentHandoffsData, TSource>;
