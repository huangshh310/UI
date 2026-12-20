import { DEFAULT_DATA_STATE_LABELS } from "../data-state/index.js";
import type { AgentBranchesLabels } from "./agent-branches.types.js";

export const DEFAULT_AGENT_BRANCHES_LABELS: AgentBranchesLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  empty: "暂无运行记录",
  defaultTitle: "智能体分支",
  play: "播放",
  pause: "暂停",
  completed: "已完成",
  working: "工作中",
  mainAgentWorking: "主智能体工作中",
  subAgentsWorking: (count) => `${count} 个子智能体工作中`,
  contextHeading: "上下文",
  windowLimit: (formattedLimit) => `每个窗口 ${formattedLimit}`,
  now: "现在",
  notStarted: "未开始",
  failed: "失败",
  overLimit: "超出上限",
  tokenUsage: (used, limit, over) => `${used} / ${limit} token${over ? "，超出上限" : ""}`,
  agentButtonLabel: (name, done) => `${name}，${done ? "已完成" : "工作中"}`,
  runCompleted: "本次运行已完成",
  joinCompleted: (count) => `已完成第 ${count} 次汇合`,
};
