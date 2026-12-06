import AiChatThreadBasicDemo from "@/demos/ai-chat-thread/basic";
import AiChatThreadStreamingDemo from "@/demos/ai-chat-thread/streaming";
import type { ComponentDoc } from "./registry.types";

export const AI_CHAT_THREAD_DOC: ComponentDoc = {
  slug: "ai-chat-thread",
  name: "AI Chat Thread",
  description:
    "去 AI 味的 C 端编辑式对话消息流，采用柔和右对齐用户胶囊、无框画布直排正文、默认收起的合并式过程披露、可点开核验的参考来源、交付物手账卡与清爽追问输入栏。",
  category: "ai",
  registryName: "ai-chat-thread",
  dependencies: ["class-variance-authority", "lucide-react"],
  createdAt: "2026-11-23",
  usage: `import { AiChatThread } from "@/components/ui/ai-chat-thread";

export function Example() {
  return <AiChatThread />;
}`,
  specimens: [
    {
      slug: "basic",
      name: "C 端编辑式对话流与来源核验",
      description:
        "默认收起过程披露让正文直达视线，支持展开思考与检索步骤、点击来源胶囊核验摘录、切换 1 / 2 候选方案以及点击情境追问继续对话。",
      file: "ai-chat-thread/basic.tsx",
      Demo: AiChatThreadBasicDemo,
    },
    {
      slug: "custom",
      name: "紧凑侧栏与可中止流式生成态（compact）",
      description:
        '使用 variant="compact" 与 streaming 呈现克制的光标流式输出，支持点击底部停止按钮即时中止。',
      file: "ai-chat-thread/streaming.tsx",
      Demo: AiChatThreadStreamingDemo,
      directory: false,
    },
  ],
  api: [
    {
      name: "variant",
      type: '"card" | "seamless" | "compact"',
      defaultValue: '"card"',
      description: "容器视觉变体（柔和编辑卡片、无框画布或紧凑侧栏）。",
    },
    {
      name: "initialMessages",
      type: "AiChatMessage[]",
      defaultValue: "内置 C 端旅行规划对话",
      description:
        "初始消息列表，支持 thinking / webSearch / table / attachment / citations / variants / streaming。",
    },
    {
      name: "showTimestamps / showCheckpoints / showComposer",
      type: "boolean / boolean / boolean",
      defaultValue: "false / false / true",
      description: "控制消息时间戳、右侧轮次刻度与底部清爽追问输入栏的显隐。",
    },
    {
      name: "followUps / composerPlaceholder / footerNote",
      type: "string[] / string / string",
      defaultValue: '内置 3 条情境追问 / "继续聊聊，或补充你的偏好…" / —',
      description: "底部情境追问胶囊、输入框占位文案与可选单行轻提示。",
    },
    {
      name: "modelName / effortLabel",
      type: "string / string",
      defaultValue: "—",
      description: "可选在输入框右侧轻声展示的模型与推理深度标签（默认不露出开发态参数）。",
    },
    {
      name: "onCopy / onFeedback / onFollowUp / onStop",
      type: "(content) => void / (id, vote) => void / (prompt) => void / () => void",
      defaultValue: "—",
      description: "复制回复、赞同/改进反馈、点击追问或提交输入、流式态中止生成的回调。",
    },
  ],
  accessibility: [
    '消息列表暴露 aria-live="polite"，过程披露按钮暴露 aria-expanded，来源核验与反馈按钮暴露 aria-pressed。',
    "所有图标操作按钮均具备明确中文 aria-label，并采用统一单层内嵌焦点环。",
  ],
};
