/**
 * DecisionInbox 的默认文案。
 */
import type { DecisionInboxLabels } from "./decision-inbox.types.js";

export const DEFAULT_DECISION_INBOX_LABELS: DecisionInboxLabels = {
  loading: "加载中",
  empty: "全部处理完",
  error: "加载失败",
  retry: "重试",
  title: "待你决定",
  waiting: (count) => `${count} 条等待你的输入`,
  none: "没有待处理的决策",
  emptyHint: "新的决策会出现在这里。",
  selected: (label) => `已选择：${label}`,
  undo: "撤回",
  customEntry: "自定义回答…",
  customInput: "自定义回答",
  customPlaceholder: "输入你的回答…",
  customSubmit: "确定",
  customCancel: "取消",
  customAnswer: (text) => `自定义：${text}`,
};
