/**
 * AgentWorkbench 的默认文案。
 */
import { DEFAULT_DATA_STATE_LABELS } from "../data-state/index.js";
import type { AgentWorkbenchLabels } from "./agent-workbench.types.js";

export const DEFAULT_AGENT_WORKBENCH_LABELS: AgentWorkbenchLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  empty: "暂无工作记录",
  progress: "工作进度",
  waiting: "等待接收请求",
  processing: "处理中…",
  completed: "已完成",
  idle: "空闲",
  working: "工作中",
  current: "当前",
  progressFact: "进度",
  completedSteps: (count) => `已完成 ${count} 步`,
  toolsUsed: "已用工具",
  toolsUsedValue: (used, total) => `${used} / ${total}`,
  reading: "读取中",
  uploadedFiles: "已上传文件",
  fileCount: (count) => `${count} 个文件`,
  notCalled: "尚未调用",
  noRecord: "暂无记录",
  calling: "调用中",
  used: "已使用",
  ready: "就绪",
  thisRequest: "本次请求",
  details: (name) => `${name}详情`,
  moreFiles: (count) => `另有 ${count} 个文件`,
  moreTools: (count) => `另有 ${count} 个工具`,
  moreFilesShort: (count) => `+${count} 个文件`,
  moreToolsShort: (count) => `+${count} 个工具`,
  openFile: "打开文件",
  openTool: "打开工具",
};
