/**
 * AgentInbox 的默认文案与实时时长格式化：文案可经 labels 覆盖，时长可经 formatElapsed 覆盖。
 */
import { DEFAULT_DATA_STATE_LABELS } from "../data-state/index.js";
import type { AgentInboxLabels } from "./agent-inbox.types.js";

export const DEFAULT_AGENT_INBOX_LABELS: AgentInboxLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  empty: "暂无任务",
  viewGroup: "视图",
  view: { board: "看板", list: "列表" },
  status: { "needs-you": "需要你", running: "运行中", done: "已完成" },
  columnEmpty: "暂无任务",
  failed: "失败",
  approve: "批准",
  reject: "拒绝",
  retry: "重试",
  open: "打开",
};

export const formatInboxElapsed = (seconds: number) =>
  `${Math.floor(seconds / 60)}m ${String(seconds % 60).padStart(2, "0")}s`;
