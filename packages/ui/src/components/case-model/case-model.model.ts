/**
 * CaseModel 的默认文案。
 */
import { DEFAULT_DATA_STATE_LABELS } from "../data-state/index.js";
import type { CaseEventType, CaseModelLabels, CaseNodeStatus } from "./case-model.types.js";

const STATUS_TEXT: Record<CaseNodeStatus, string> = {
  waiting: "等待中",
  optional: "可选",
  running: "进行中",
  awaiting: "待审批",
  done: "已完成",
  unreached: "未达成",
  reached: "已达成",
};

const EVENT_TEXT: Record<CaseEventType, string> = {
  arrived: "已到达",
  started: "已开始",
  awaiting: "待审批",
  completed: "已完成",
  reached: "已达成",
  approved: "已批准",
  planned: "已计划",
};

export const DEFAULT_CASE_MODEL_LABELS: CaseModelLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  empty: "暂无案件",
  cases: "案件",
  materials: "案件材料",
  arrived: "已到达",
  notArrived: "未到达",
  pause: "暂停",
  resume: "继续",
  restart: "重新开始",
  status: (status) => STATUS_TEXT[status],
  announce: (event, label) => `${label}${EVENT_TEXT[event]}。`,
  milestone: "里程碑",
  milestoneName: (label, status) => `里程碑 ${label} ${status}`,
  optionalTask: "可选任务",
  unplanned: "未计划",
  milestoneRequirements: "达成条件",
  optionalRequirements: "计划后满足以下条件时开始",
  requirements: "开始条件",
  stage: "阶段",
  startedAt: "开始时间",
  duration: "用时",
  notStarted: "尚未开始",
  formatDuration: (ms) => `${Math.max(0, Math.round(ms / 1000))} 秒`,
  ago: (text) => `${text}前`,
  plan: "计划任务",
  approve: "批准",
};
