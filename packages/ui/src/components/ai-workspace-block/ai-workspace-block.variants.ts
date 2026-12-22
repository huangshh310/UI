/**
 * AiWorkspaceBlock 的默认文案与布局类名。
 */
import { DEFAULT_DATA_STATE_LABELS } from "../data-state/index.js";
import type { AiWorkspaceBlockLabels, AiWorkspaceVariant } from "./ai-workspace-block.types.js";

export const DEFAULT_AI_WORKSPACE_BLOCK_LABELS: AiWorkspaceBlockLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  empty: "还没有对话",
  title: "AI 助手",
  newThread: "新建对话",
  threadList: "会话列表",
  messageCount: (count) => `${count} 条消息`,
  user: "你",
  assistant: "助手",
  emptyThread: "这个对话还没有消息",
  placeholder: "输入问题或指令…",
  composer: "向 AI 助手发送消息",
};

export const AI_WORKSPACE_SHELL_CLASS: Record<AiWorkspaceVariant, string> = {
  split: "@2xl:min-h-[450px] @2xl:flex-row",
  compact: "min-h-[400px] flex-col",
};

export const AI_WORKSPACE_FOCUS_RING =
  "outline-none focus-visible:border-ring focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring";
