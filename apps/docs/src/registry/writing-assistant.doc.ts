import type { ComponentDoc } from "./registry.types";

export const WRITING_ASSISTANT_DOC: ComponentDoc = {
  slug: "writing-assistant",
  name: "Writing Assistant",
  category: "ai",
  registryName: "writing-assistant",
  createdAt: "2026-12-20",
  description:
    "紧凑嵌入式写作辅助对话卡片。对话历史与快捷建议由使用者提供并可经 adapter 转换，支持加载 / 空 / 错误状态、发送消息、重置会话及语音听写回调。",
  usage: `import {
  WritingAssistant,
  type WritingAssistantData,
} from "@/components/ui/writing-assistant";

interface ThreadResponse {
  turns: { id: string; sender: "user" | "ai"; text: string }[];
  prompts: string[];
}

const toAssistantData = (res: ThreadResponse): WritingAssistantData => ({
  messages: res.turns.map((t) => ({
    id: t.id,
    role: t.sender === "user" ? "user" : "assistant",
    text: t.text,
  })),
  suggestions: res.prompts,
});

export function DraftAssistant({
  thread,
  isLoading,
  error,
  refetch,
  sendMessage,
  resetThread,
}: {
  thread?: ThreadResponse;
  isLoading: boolean;
  error?: string;
  refetch: () => void;
  sendMessage: (message: string) => void;
  resetThread: () => void;
}) {
  return (
    <WritingAssistant
      name="墨羽助手"
      tagline="嵌入式写作搭档"
      data={thread}
      adapter={toAssistantData}
      status={isLoading ? "loading" : error ? "error" : undefined}
      error={error}
      onRetry={refetch}
      onSend={sendMessage}
      onReset={resetThread}
    />
  );
}`,
  specimens: [
    {
      slug: "basic",
      name: "Clean · 快捷建议与语音听写",
      description:
        "点击建议胶囊或输入指令后通过 onSend 交给业务层生成回复，支持受控草稿、语音听写切换与重置对话。",
      file: "writing-assistant/basic.tsx",
    },
    {
      slug: "states",
      name: "数据状态 · 加载、空、错误与成功",
      description:
        "status 驱动内容区域的加载骨架、空态与带重试的错误态；头部助手信息在各状态下保持可见。",
      file: "writing-assistant/states.tsx",
      directory: false,
    },
    {
      slug: "adapter",
      name: "Adapter · 接入自有会话接口结构",
      description: "data 直接传入后端会话响应并经 adapter 转换，同时演示 labels 覆盖。",
      file: "writing-assistant/adapter.tsx",
      directory: false,
    },
    {
      slug: "classic",
      name: "Classic · 胶囊输入栏外观",
      description: "采用 Classic 外托盘与悬浮圆角输入栏，适合嵌入侧边栏或富文本编辑器旁侧。",
      file: "writing-assistant/classic.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "data",
      type: "WritingAssistantData | TSource",
      defaultValue: "—",
      description: "对话数据：包含消息列表 messages 与可选快捷建议 suggestions；均为空时进入空态。",
    },
    {
      name: "adapter",
      type: "(source: TSource) => WritingAssistantData",
      defaultValue: "—",
      description: "将自有接口会话结构转换为 WritingAssistantData。",
    },
    {
      name: "status",
      type: '"loading" | "empty" | "error" | "success"',
      defaultValue: "按 data 推导",
      description: "数据状态；省略时按数据是否为空自动推导。",
    },
    {
      name: "error",
      type: "ReactNode",
      defaultValue: "—",
      description: "错误态展示的错误信息。",
    },
    {
      name: "onRetry",
      type: "() => void",
      defaultValue: "—",
      description: "提供时错误态渲染重试按钮。",
    },
    {
      name: "loadingState",
      type: "ReactNode",
      defaultValue: "骨架",
      description: "替换默认加载态。",
    },
    {
      name: "emptyState",
      type: "ReactNode",
      defaultValue: "空态卡片",
      description: "替换默认空态。",
    },
    {
      name: "errorState",
      type: "ReactNode",
      defaultValue: "错误提示",
      description: "替换默认错误态。",
    },
    {
      name: "labels",
      type: "Partial<WritingAssistantLabels>",
      defaultValue: "中文默认文案",
      description: "覆盖助手名称、欢迎语、输入占位、按钮无障碍标签、撰写提示及数据状态文案。",
    },
    {
      name: "name",
      type: "ReactNode",
      defaultValue: '"写作助手"',
      description: "头部显示的助手名称。",
    },
    {
      name: "tagline",
      type: "ReactNode",
      defaultValue: "—",
      description: "助手名称下方的副标题说明。",
    },
    {
      name: "greeting",
      type: "ReactNode",
      defaultValue: '"今天想写点什么？"',
      description: "无对话消息但存在快捷建议时显示的引导语。",
    },
    {
      name: "placeholder",
      type: "string",
      defaultValue: '"输入任何写作需求…"',
      description: "输入框占位提示文本。",
    },
    {
      name: "writing",
      type: "boolean",
      defaultValue: "false",
      description: "标记回复是否正在生成中，显示撰写提示并禁用重复发送。",
    },
    {
      name: "value",
      type: "string",
      defaultValue: "—",
      description: "受控的输入框草稿文本。",
    },
    {
      name: "defaultValue",
      type: "string",
      defaultValue: '""',
      description: "非受控模式下的初始草稿文本。",
    },
    {
      name: "dictating",
      type: "boolean",
      defaultValue: "—",
      description: "受控的语音听写状态。",
    },
    {
      name: "defaultDictating",
      type: "boolean",
      defaultValue: "false",
      description: "非受控模式下的初始语音听写状态。",
    },
    {
      name: "surface",
      type: '"clean" | "classic"',
      defaultValue: '"clean"',
      description: "Clean 卡片或 Classic 胶囊输入栏外观。",
    },
    {
      name: "onValueChange",
      type: "(value: string) => void",
      defaultValue: "—",
      description: "输入框草稿变化时触发。",
    },
    {
      name: "onDictatingChange",
      type: "(dictating: boolean) => void",
      defaultValue: "—",
      description: "提供时渲染语音听写按钮，切换状态时回调布尔值。",
    },
    {
      name: "onSend",
      type: "(message: string) => void",
      defaultValue: "—",
      description: "提供时渲染发送按钮并启用建议芯片点击，提交时回调消息文本。",
    },
    {
      name: "onReset",
      type: "() => void",
      defaultValue: "—",
      description: "提供且存在对话消息时在头部渲染新建对话按钮，点击时触发。",
    },
  ],
  accessibility: [
    "卡片以助手名称作为可访问名称（aria-labelledby），加载态标记 aria-busy，错误态以 role=alert 播报。",
    '对话记录区域声明 aria-live="polite" 与 tabIndex={0}，新回复生成时自动向辅助技术播报且支持键盘滚动。',
    "语音听写按钮暴露 aria-pressed 状态，输入框支持 Enter 发送与 Shift+Enter 换行。",
  ],
};
