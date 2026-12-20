import { DEFAULT_DATA_STATE_LABELS } from "../data-state/index.js";
import type { AgentCheckpointsLabels } from "./agent-checkpoints.types.js";

export const DEFAULT_AGENT_CHECKPOINTS_LABELS: AgentCheckpointsLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  empty: "暂无检查点",
  defaultTitle: "检查点",
  checkpointCount: (count) => `${count} 个检查点`,
  attemptCount: (attempts) => `${attempts} 次尝试`,
  attemptBadge: (attempt) => `尝试 ${attempt}`,
  fileCount: (count) => `${count} 个文件`,
  rewind: "回退",
  statuses: {
    done: "已完成",
    running: "运行中",
    failed: "失败",
    stopped: "已停止",
  },
  currentPosition: "当前位置",
  currentPath: "当前路径",
  historyBranch: "历史分支",
  rowAnnouncement: (attempt, statusText, pathText) =>
    `第 ${attempt} 次尝试，${statusText ? `${statusText}，` : ""}${pathText}`,
};
