import type { ComponentDoc } from "./registry.types";

export const AI_CHAT_THREAD_DOC: ComponentDoc = {
  slug: "ai-chat-thread",
  name: "AI Chat Thread",
  description:
    "去 AI 味的 C 端编辑式对话消息流：消息由使用者经 data 提供并可经 adapter 转换，采用柔和右对齐用户胶囊、无框画布直排正文、默认收起的合并式过程披露、可点开核验的参考来源、交付物手账卡与清爽追问输入栏。",
  category: "ai",
  registryName: "ai-chat-thread",
  createdAt: "2026-11-23",
  usage: `import { AiChatThread, type AiChatMessage } from "@/components/ui/ai-chat-thread";

interface ApiTurn {
  id: string;
  sender: "user" | "assistant";
  body: string;
}

const toMessages = (turns: ApiTurn[]): AiChatMessage[] =>
  turns.map((turn) => ({ id: turn.id, role: turn.sender, content: turn.body }));

export function Thread({ turns, isLoading, error, refetch, send }: {
  turns?: ApiTurn[];
  isLoading: boolean;
  error?: string;
  refetch: () => void;
  send: (prompt: string) => void;
}) {
  return (
    <AiChatThread
      data={turns}
      adapter={toMessages}
      status={isLoading ? "loading" : error ? "error" : undefined}
      error={error}
      onRetry={refetch}
      onSend={send}
    />
  );
}`,
  specimens: [
    {
      slug: "basic",
      name: "C 端编辑式对话流与来源核验",
      description:
        "默认收起过程披露让正文直达视线，支持展开思考与检索步骤、点击来源胶囊核验摘录、切换 1 / 2 候选方案以及点击情境追问继续对话。",
      file: "ai-chat-thread/basic.tsx",
    },
    {
      slug: "states",
      name: "数据状态 · 加载、空、错误与成功",
      description:
        "status 驱动消息区的加载骨架、空态与带重试的错误态；底部输入区在各状态下保持可见。",
      file: "ai-chat-thread/states.tsx",
      directory: false,
    },
    {
      slug: "adapter",
      name: "Adapter · 接入自有接口结构",
      description:
        "data 直接传入后端对话响应，adapter 转换为 AiChatMessage[]；同时演示 labels 覆盖。",
      file: "ai-chat-thread/adapter.tsx",
      directory: false,
    },
    {
      slug: "custom",
      name: "紧凑侧栏与可中止流式生成态（compact）",
      description:
        '使用 variant="compact" 与 streaming 呈现克制的光标流式输出，支持点击底部停止按钮即时中止。',
      file: "ai-chat-thread/streaming.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "data",
      type: "AiChatMessage[] | TSource",
      defaultValue: "—",
      description:
        "消息列表，支持 thinking / webSearch / table / attachment / citations / variants / streaming；缺省或为空时进入空态。",
    },
    {
      name: "adapter",
      type: "(source: TSource) => AiChatMessage[]",
      defaultValue: "—",
      description: "把自有接口数据转换为 AiChatMessage[]；提供时 data 可以是任意结构。",
    },
    {
      name: "status",
      type: '"loading" | "empty" | "error" | "success"',
      defaultValue: "按 data 推导",
      description: "数据状态；省略时有消息为 success，无消息为 empty。",
    },
    {
      name: "error",
      type: "ReactNode",
      defaultValue: "—",
      description: "错误态展示的错误信息。",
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
      name: "variant",
      type: '"card" | "seamless" | "compact"',
      defaultValue: '"card"',
      description: "容器视觉变体（柔和编辑卡片、无框画布或紧凑侧栏）。",
    },
    {
      name: "showTimestamps",
      type: "boolean",
      defaultValue: "false",
      description: "是否显示消息时间戳。",
    },
    {
      name: "showCheckpoints",
      type: "boolean",
      defaultValue: "false",
      description: "是否在右侧边缘显示多轮对话检查点刻度。",
    },
    {
      name: "showComposer",
      type: "boolean",
      defaultValue: "true",
      description: "是否显示底部追问输入条（需提供 onSend 或流式态下提供 onStop）。",
    },
    {
      name: "followUps",
      type: "string[]",
      defaultValue: "—",
      description: "底部情境追问建议词；提供 onSend 或 onFollowUp 时渲染。",
    },
    {
      name: "modelName",
      type: "string",
      defaultValue: "—",
      description: "可选在输入框右侧展示的模型名称。",
    },
    {
      name: "effortLabel",
      type: "string",
      defaultValue: "—",
      description: "可选在输入框右侧展示的推理深度标签。",
    },
    {
      name: "footerNote",
      type: "string",
      defaultValue: "—",
      description: "可选底部单行轻提示文案。",
    },
    {
      name: "feedback",
      type: "AiChatFeedback",
      defaultValue: "—",
      description: "受控的消息反馈映射。",
    },
    {
      name: "defaultFeedback",
      type: "AiChatFeedback",
      defaultValue: "{}",
      description: "非受控的初始消息反馈。",
    },
    {
      name: "activeVariants",
      type: "AiChatActiveVariants",
      defaultValue: "—",
      description: "受控的各消息当前版本下标。",
    },
    {
      name: "defaultActiveVariants",
      type: "AiChatActiveVariants",
      defaultValue: "{}",
      description: "非受控的初始版本下标。",
    },
    {
      name: "labels",
      type: "Partial<AiChatThreadLabels>",
      defaultValue: "中文默认文案",
      description: "覆盖组件内部全部文案（占位、操作按钮、过程披露、来源与数据状态文案）。",
    },
    {
      name: "onSend",
      type: "(prompt: string) => void",
      defaultValue: "—",
      description: "提交追问输入或点击追问建议时触发；组件不会自行追加消息，由使用者更新 data。",
    },
    {
      name: "onFollowUp",
      type: "(prompt: string) => void",
      defaultValue: "—",
      description: "点击底部追问建议胶囊时触发。",
    },
    {
      name: "onRegenerate",
      type: "(messageId: string) => void",
      defaultValue: "—",
      description: "提供时在助手消息操作栏渲染重新生成按钮，点击回调消息 id。",
    },
    {
      name: "onCopy",
      type: "(content: string) => void",
      defaultValue: "—",
      description: "复制回复后回调；组件同时写入剪贴板。",
    },
    {
      name: "onFeedback",
      type: "(messageId: string, vote: AiChatVote) => void",
      defaultValue: "—",
      description: "点击赞同或改进按钮时触发。",
    },
    {
      name: "onFeedbackChange",
      type: "(feedback: AiChatFeedback) => void",
      defaultValue: "—",
      description: "消息反馈集合变化时触发。",
    },
    {
      name: "onActiveVariantsChange",
      type: "(activeVariants: AiChatActiveVariants) => void",
      defaultValue: "—",
      description: "切换助手消息版本时触发。",
    },
    {
      name: "onStop",
      type: "() => void",
      defaultValue: "—",
      description: "流式态点击停止生成按钮时触发；未提供时停止按钮禁用。",
    },
    {
      name: "onRetry",
      type: "() => void",
      defaultValue: "—",
      description: "提供时错误态渲染重试按钮。",
    },
  ],
  accessibility: [
    '消息列表暴露 aria-live="polite"，过程披露按钮暴露 aria-expanded，来源核验与反馈按钮暴露 aria-pressed。',
    "加载态标记 aria-busy，错误态以 role=alert 播报；所有图标操作按钮具备明确可访问名称并采用统一单层内嵌焦点环。",
  ],
};
