/**
 * ApprovalGates 的默认文案与数值格式化。
 */
import { DEFAULT_DATA_STATE_LABELS } from "../data-state/index.js";
import type {
  ApprovalGatesLabels,
  GateDecision,
  GateKind,
  GateStatus,
} from "./approval-gates.types.js";

const KIND_NAMES: Record<GateKind, string> = {
  tool: "工具调用",
  file: "文件修改",
  agent: "子智能体",
  message: "消息",
};

const KIND_SECTIONS: Record<GateKind, string> = {
  file: "修改",
  message: "消息",
  tool: "参数",
  agent: "提示词",
};

const STATUS_NAMES: Record<GateStatus, string> = {
  open: "待决定",
  approved: "已批准",
  edited: "已修改后批准",
  rejected: "已拒绝",
};

const DECISION_NAMES: Record<GateDecision, string> = {
  approved: "已批准",
  edited: "已修改并批准",
  rejected: "已拒绝",
};

export const DEFAULT_APPROVAL_GATES_LABELS: ApprovalGatesLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  title: "审批",
  pillWaiting: "等待你确认",
  pillEnded: "已结束",
  statWaiting: "等待你确认",
  statDecided: "已决定",
  statRun: "运行",
  runPaused: (steps, openCount) => `暂停 – ${steps} 步等待 ${openCount} 个审批`,
  runLive: "运行中",
  runCompleted: "已完成",
  noPendingLive: "没有待审批的请求，运行继续。",
  noPending: "没有待审批的请求。",
  decidedHeading: "已决定",
  blocking: "Blocking",
  kindName: (kind) => KIND_NAMES[kind],
  kindSectionLabel: (kind) => KIND_SECTIONS[kind],
  statusName: (status) => STATUS_NAMES[status],
  decisionName: (decision) => DECISION_NAMES[decision],
  announceDecided: (decisionLabel, action, remaining) =>
    `${decisionLabel}：${action}，剩余 ${remaining} 个请求`,
  edit: "编辑",
  requestChange: "请求修改",
  reject: "拒绝",
  approve: "批准",
  cancel: "取消",
  saveAndApprove: "保存并批准",
  editInputLabel: "修改内容",
  fullContext: "完整上下文",
  notePrefix: (note) => `备注：${note}`,
  holdsSingle: (hold) => `等待 1 步：${hold}`,
  holdsMultiple: (count, holds) => `等待 ${count} 步：${holds.join("、")}`,
  prevRequest: "上一个请求",
  nextRequest: "下一个请求",
  diffRemoved: "Removed: ",
  diffAdded: "Added: ",
};

export const defaultFormatGateNumber = (value: number): string => String(value);

export function resolveRunText(
  openCount: number,
  live: boolean,
  steps: number,
  labels: ApprovalGatesLabels,
  formatValue: (value: number) => string,
): string {
  if (openCount > 0) return labels.runPaused(formatValue(steps), formatValue(openCount));
  return live ? labels.runLive : labels.runCompleted;
}
