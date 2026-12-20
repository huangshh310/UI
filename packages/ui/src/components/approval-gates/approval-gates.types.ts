import type { ComponentProps, ReactNode } from "react";
import type { DataSourceProps, DataStateLabels, DataStatusProps } from "../data-state/index.js";

export type GateKind = "tool" | "file" | "agent" | "message";
export type GateStatus = "open" | "approved" | "edited" | "rejected";
export type GateDecision = "approved" | "edited" | "rejected";

export interface GateLine {
  type: "del" | "add" | "ctx";
  text: string;
}
export interface GateDiff {
  file: string;
  lines: readonly GateLine[];
}
export interface GateFile {
  name: string;
  meta?: string;
}

export interface ApprovalGate {
  id: string;
  agent: string;
  avatar?: ReactNode;
  kind: GateKind;
  action: string;
  reason: string;
  status: GateStatus;
  at?: string;
  input?: string;
  diff?: readonly GateDiff[];
  files?: readonly GateFile[];
  context?: readonly string[];
  holds?: readonly string[];
  note?: string;
}

export type ApprovalGatesItem = ApprovalGate;
export type ApprovalGatesData = readonly ApprovalGate[];

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface ApprovalGatesLabels extends DataStateLabels {
  /** 汇总栏默认标题 */
  title: string;
  /** 汇总栏状态胶囊：等待中 */
  pillWaiting: string;
  /** 汇总栏状态胶囊：已结束 */
  pillEnded: string;
  /** 汇总统计标签 */
  statWaiting: string;
  statDecided: string;
  statRun: string;
  /** 运行状态描述 */
  runPaused: (steps: string, openCount: string) => string;
  runLive: string;
  runCompleted: string;
  /** 卡片堆全部处理完毕时的提示 */
  noPendingLive: string;
  noPending: string;
  /** 已决定分组标题 */
  decidedHeading: string;
  /** 阻塞标记文案 */
  blocking: string;
  /** 类型名称（头部元信息） */
  kindName: (kind: GateKind) => string;
  /** 类型内容区块标题 */
  kindSectionLabel: (kind: GateKind) => string;
  /** 状态显示文案 */
  statusName: (status: GateStatus) => string;
  /** 决策动作名称（用于读屏播报） */
  decisionName: (decision: GateDecision) => string;
  /** 决策后的读屏播报文案 */
  announceDecided: (decisionLabel: string, action: string, remaining: string) => string;
  /** 卡片底部按钮与编辑器文案 */
  edit: string;
  requestChange: string;
  reject: string;
  approve: string;
  cancel: string;
  saveAndApprove: string;
  editInputLabel: string;
  /** 前置步骤折叠按钮 */
  fullContext: string;
  /** 备注前缀 */
  notePrefix: (note: string) => string;
  /** 被阻塞后续步骤提示 */
  holdsSingle: (hold: string) => string;
  holdsMultiple: (count: string, holds: readonly string[]) => string;
  /** 分页器无障碍标签 */
  prevRequest: string;
  nextRequest: string;
  /** Diff 增删行读屏前缀 */
  diffRemoved: string;
  diffAdded: string;
}

export interface ApprovalGatesBaseProps
  extends Omit<ComponentProps<"div">, "children" | "title">, DataStatusProps {
  /** 本次运行的目标，显示在标题右侧 */
  task?: string;
  /** 运行仍在进行；没有待审批时汇总栏显示运行中 */
  live?: boolean;
  /** 汇总栏标题 */
  title?: ReactNode;
  /** 受控的当前待审批卡片索引 */
  page?: number;
  /** 非受控的初始卡片索引，默认 0 */
  defaultPage?: number;
  /** 切换当前卡片索引时触发 */
  onPageChange?: (page: number) => void;
  /** 受控的已决定列表展开项 ID */
  expandedIds?: readonly string[];
  /** 非受控的初始已决定列表展开项 ID */
  defaultExpandedIds?: readonly string[];
  /** 展开或收起已决定项时触发 */
  onExpandedIdsChange?: (ids: string[]) => void;
  /** 覆盖计数与分页数字格式化 */
  formatValue?: (value: number) => string;
  /** 覆盖组件内部文案 */
  labels?: Partial<ApprovalGatesLabels>;
  /** 审批决策回调；未提供时不渲染批准、拒绝与编辑操作入口 */
  onDecide?: (id: string, decision: GateDecision, value?: string) => void;
}

export type ApprovalGatesProps<TSource = ApprovalGatesData> = ApprovalGatesBaseProps &
  DataSourceProps<ApprovalGatesData, TSource>;
