import { DEFAULT_DATA_STATE_LABELS } from "@matt-ui/ui/data-state";
import type { AiAgentCockpitLabels, AiCockpitMode } from "./ai-agent-cockpit-block.types.js";

export const DEFAULT_AI_AGENT_COCKPIT_LABELS: AiAgentCockpitLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  empty: "暂无智能体会话数据",
  defaultTitle: "多模态智能体驾驶舱",
  modeGroup: "智能体模式切换",
  modeChat: "智能对话",
  modeVoice: "实时语音",
  modeResearch: "深度研究",
  badgeChat: "对话就绪",
  badgeVoice: "语音通道在线",
  badgeResearch: "深度推理中",
  tokensPrefix: "已消耗",
  tokensUnit: " tok",
  voiceChannelTitle: "实时语音通道",
  voiceOnline: "在线",
  voiceStandby: "待命",
  quickPromptsLabel: "快捷指令",
  promptInputLabel: "输入智能体指令",
  promptPlaceholder: "输入指令…",
  runAction: "执行",
  runActionLabel: "执行指令",
  lastPromptPrefix: "最近执行：",
  refresh: "刷新驾驶舱",
};

export function cockpitModeItems(labels: AiAgentCockpitLabels) {
  return [
    { value: "chat", label: labels.modeChat },
    { value: "voice", label: labels.modeVoice },
    { value: "research", label: labels.modeResearch },
  ];
}

export function cockpitModeBadge(mode: AiCockpitMode, labels: AiAgentCockpitLabels): string {
  if (mode === "voice") return labels.badgeVoice;
  if (mode === "research") return labels.badgeResearch;
  return labels.badgeChat;
}
