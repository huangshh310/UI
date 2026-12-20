import { DEFAULT_DATA_STATE_LABELS } from "../data-state/index.js";
import type { AgentActivityLogLabels } from "./agent-activity-log.types.js";

export const DEFAULT_AGENT_ACTIVITY_LOG_LABELS: AgentActivityLogLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  empty: "暂无活动",
  defaultTitle: "活动日志",
  running: "运行中",
  recordCount: (count) => `${count} 条记录`,
  kinds: {
    read: "读取",
    edit: "编辑",
    tool: "工具调用",
    message: "消息",
    test: "测试",
    ask: "提问",
    done: "完成",
    error: "错误",
  },
  approve: "批准",
  deny: "暂缓",
  approved: "已批准",
  denied: "已暂缓",
  waitingAnswer: "等待答复",
  failed: "失败",
  failedPrefix: "失败，",
  runningPrefix: "运行中，",
};
