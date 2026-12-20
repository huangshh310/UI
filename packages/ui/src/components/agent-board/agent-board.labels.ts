import { DEFAULT_DATA_STATE_LABELS } from "../data-state/index.js";
import type { AgentBoardLabels } from "./agent-board.types.js";

export const DEFAULT_AGENT_BOARD_LABELS: AgentBoardLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  empty: "暂无看板数据",
  defaultTitle: "智能体看板",
  rows: {
    agents: "智能体",
    projects: "项目",
    outputs: "产出",
  },
  working: "工作中",
  idle: "空闲",
  updateCount: (count) => `${count} 次更新`,
  outputCount: (count) => `${count} 项`,
  noUpdates: "暂无更新",
  pendingReview: "待审核",
  review: "审核",
  reviewAction: (projectName) => `审核${projectName}`,
  requestedConfirm: "请求确认",
  agentCardLabel: (name, statusText, countText) => `${name}，${statusText}，${countText}`,
  projectCardLabel: (name, detail, pending) => `${name}，${pending ? `待审核，${detail}` : detail}`,
  outputCardLabel: (name, countText, ref) => `${name}，${countText}${ref ? `，最新 ${ref}` : ""}`,
  announcement: (agentName, projectName, text) =>
    `${agentName} 在${projectName}更新了进度，${text}`,
};
