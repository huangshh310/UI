import type { WritingAssistantData, WritingAssistantMessage } from "@matt-ui/motion";

export const BASIC_SUGGESTIONS: readonly string[] = [
  "润色这封邮件",
  "精简内容篇幅",
  "调整专业语气",
  "起草一封回复",
];

export const CLASSIC_SUGGESTIONS: readonly string[] = ["提炼三点摘要", "改写为发布说明"];

export const SAMPLE_DICTATION_TEXT = "请帮我写一封友好且简洁的跟进邮件，确认下周二的产品演示时间。";

export function buildDemoReply(input: string): string {
  if (input.includes("润色") || input.includes("邮件")) {
    return "已修正两处措辞并拆分长段落，开头直奔主题，结尾补充了明确的下一步确认时间。";
  }
  if (input.includes("精简") || input.includes("摘要")) {
    return "已将原文压缩约 40%，保留核心结论与行动项，去除重复铺垫。";
  }
  if (input.includes("语气")) {
    return "已调整为客观平稳的商务沟通语气，既保持礼貌又突出关键截止节点。";
  }
  return `已根据「${input.slice(0, 20)}」完成草稿：您好，感谢您的反馈，我们已同步最新方案，期待您确认后续排期。`;
}

export const INITIAL_HISTORY_MESSAGES: readonly WritingAssistantMessage[] = [
  { id: "h1", role: "user", text: "请把这段更新日志精简为 3 条要点" },
  {
    id: "h2",
    role: "assistant",
    text: "1. 新增自定义数据适配接口\n2. 统一加载、空态与错误重试体验\n3. 优化窄屏键盘浏览焦点环",
  },
];

export const STATES_DEMO_DATA: WritingAssistantData = {
  messages: INITIAL_HISTORY_MESSAGES,
  suggestions: BASIC_SUGGESTIONS,
};

export interface EditorThreadResponse {
  threadId: string;
  history: { id: string; author: "member" | "copilot"; content: string }[];
  quickPrompts: string[];
}

export const EDITOR_THREAD_RESPONSE: EditorThreadResponse = {
  threadId: "thr-2026-12",
  history: [
    { id: "e1", author: "member", content: "Rewrite this release note in a concise tone." },
    {
      id: "e2",
      author: "copilot",
      content:
        "Added data adapter support and unified loading, empty, and retry states across all data cards.",
    },
  ],
  quickPrompts: ["Shorten paragraph", "Make tone formal"],
};

export const toWritingAssistantData = (res: EditorThreadResponse): WritingAssistantData => ({
  messages: res.history.map((item) => ({
    id: item.id,
    role: item.author === "member" ? "user" : "assistant",
    text: item.content,
  })),
  suggestions: res.quickPrompts,
});
