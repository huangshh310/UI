import { DEFAULT_DATA_STATE_LABELS } from "@matt-ui/ui/data-state";
import type { WritingAssistantLabels } from "./writing-assistant.types.js";

export const DEFAULT_WRITING_ASSISTANT_LABELS: WritingAssistantLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  name: "写作助手",
  greeting: "今天想写点什么？",
  placeholder: "输入任何写作需求…",
  inputAria: "输入写作指令",
  send: "发送消息",
  reset: "新建对话",
  startDictate: "语音听写",
  stopDictate: "停止听写",
  writing: "正在撰写…",
};
