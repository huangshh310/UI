/**
 * AgentRecap 的默认文案，可经 labels 覆盖。
 */
import { DEFAULT_DATA_STATE_LABELS } from "../data-state/index.js";
import type { AgentRecapLabels } from "./agent-recap.types.js";

export const DEFAULT_AGENT_RECAP_LABELS: AgentRecapLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  empty: "离开期间没有智能体活动",
  kind: { needs: "待处理", failed: "失败", done: "已完成" },
  laneEmpty: (kindLabel) => `暂无${kindLabel}任务`,
  sincePrefix: "自",
  sinceSuffix: "起",
  duration: (hours, minutes) =>
    [hours && `${hours} 小时`, (!hours || minutes) && `${minutes} 分钟`].filter(Boolean).join(" "),
  retryItem: "重试",
  handle: "处理",
  review: "查看",
  reviewLoading: "加载中",
  pending: "处理中",
  undo: "撤销",
  redo: "重做",
  fixed: "已修复",
  handled: "已处理",
  completed: "已完成",
  undone: "已撤销",
  redone: "已重做",
  actionFailed: "操作失败",
  actionName: (action, title) => `${action}：${title}`,
};
