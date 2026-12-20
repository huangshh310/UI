import type { ComponentDoc } from "./registry.types";

export const AI_WORKSPACE_BLOCK_DOC: ComponentDoc = {
  slug: "ai-workspace-block",
  name: "AI Workspace Block",
  description:
    "多会话 AI 助手与提示词工作台区块。会话与消息由使用者提供并可经 adapter 从自有接口转换，组件负责会话切换、模型选择、输入草稿与加载 / 空 / 错误状态；发送与新建只触发回调，回复由使用者写回 data。",
  category: "blocks",
  registryName: "ai-workspace-block",
  createdAt: "2026-11-22",
  usage: `import { useState } from "react";
import { AiWorkspaceBlock, type AiThread } from "@/components/ui/ai-workspace-block";

// 后端会话接口的原始结构，字段命名由你的后端决定
interface Conversation {
  id: string;
  subject: string;
  turns: { id: string; speaker: "human" | "ai"; text: string; at: string }[];
}

const toThreads = (rows: Conversation[]): AiThread[] =>
  rows.map((row) => ({
    id: row.id,
    title: row.subject,
    updatedAt: row.turns.at(-1)?.at ?? "",
    messages: row.turns.map((turn) => ({
      id: turn.id,
      role: turn.speaker === "human" ? "user" : "assistant",
      content: turn.text,
      timestamp: turn.at,
    })),
  }));

export function Workspace({ conversations, isLoading, error, refetch, send, create }: {
  conversations?: Conversation[];
  isLoading: boolean;
  error?: string;
  refetch: () => void;
  send: (threadId: string, text: string, model: string) => Promise<void>;
  create: () => Promise<string>;
}) {
  const [activeId, setActiveId] = useState<string>();
  const [sending, setSending] = useState(false);
  return (
    <AiWorkspaceBlock
      title="AI 工程助手"
      data={conversations}
      adapter={toThreads}
      status={isLoading ? "loading" : error ? "error" : undefined}
      error={error}
      onRetry={refetch}
      activeThreadId={activeId}
      onActiveThreadChange={setActiveId}
      models={[{ id: "pro", label: "Pro" }, { id: "flash", label: "Flash" }]}
      sending={sending}
      onSend={async ({ threadId, text, model }) => {
        setSending(true);
        await send(threadId, text, model);
        setSending(false);
      }}
      onNewThread={async () => setActiveId(await create())}
    />
  );
}`,
  specimens: [
    {
      slug: "basic",
      name: "多会话 AI 工程助手工作台",
      description:
        "受控会话切换、模型胶囊、快捷提示词与 Enter 发送；发送与新建只触发回调，示例在回调里追加消息并模拟业务回复。",
      file: "ai-workspace-block/basic.tsx",
    },
    {
      slug: "states",
      name: "数据状态 · 加载、空、错误与成功",
      description:
        "status 驱动会话区域的加载骨架、空态与带重试的错误态；标题与新建入口在各状态下保持可见。",
      file: "ai-workspace-block/states.tsx",
      directory: false,
    },
    {
      slug: "adapter",
      name: "Adapter · 接入自有会话接口",
      description: "data 直接传入后端原始响应，adapter 转换为 AiThread[]；同时演示 labels 覆盖。",
      file: "ai-workspace-block/adapter.tsx",
      directory: false,
    },
    {
      slug: "review",
      name: "紧凑型 PR 无障碍审查助手",
      description: '通过 variant="compact" 与 defaultModel 构建可嵌入侧栏或抽屉的精简审查会话。',
      file: "ai-workspace-block/review.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "data",
      type: "AiThread[] | TSource",
      defaultValue: "—",
      description: "会话线程列表（含消息）；缺省或为空时进入空态。",
    },
    {
      name: "adapter",
      type: "(source: TSource) => AiThread[]",
      defaultValue: "—",
      description: "把自有会话接口数据转换为 AiThread[]；提供时 data 可以是任意结构。",
    },
    {
      name: "status",
      type: '"loading" | "empty" | "error" | "success"',
      defaultValue: "按 data 推导",
      description: "数据状态；省略时有会话为 success，否则为 empty。",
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
      name: "labels",
      type: "Partial<AiWorkspaceBlockLabels>",
      defaultValue: "中文默认文案",
      description: "覆盖标题、新建按钮、消息计数、角色名、占位提示与状态文案。",
    },
    {
      name: "title",
      type: "ReactNode",
      defaultValue: "labels.title",
      description: "工作台标题。",
    },
    {
      name: "variant",
      type: '"split" | "compact"',
      defaultValue: '"split"',
      description: "布局变体：双栏侧边栏或紧凑顶部会话条。",
    },
    {
      name: "activeThreadId",
      type: "string",
      defaultValue: "—",
      description: "受控的当前激活线程 ID。",
    },
    {
      name: "defaultActiveThreadId",
      type: "string",
      defaultValue: "第一个线程",
      description: "非受控的初始激活线程 ID。",
    },
    {
      name: "models",
      type: "AiWorkspaceModel[]",
      defaultValue: "—",
      description: "输入框可切换的模型；未提供时不渲染模型胶囊。",
    },
    {
      name: "model",
      type: "string",
      defaultValue: "—",
      description: "受控的模型标识。",
    },
    {
      name: "defaultModel",
      type: "string",
      defaultValue: "models[0].id",
      description: "非受控的初始模型标识。",
    },
    {
      name: "suggestions",
      type: "string[]",
      defaultValue: "—",
      description: "输入框下方的快捷提示词，点击后填入草稿。",
    },
    {
      name: "draft",
      type: "string",
      defaultValue: "—",
      description: "受控的输入草稿。",
    },
    {
      name: "defaultDraft",
      type: "string",
      defaultValue: '""',
      description: "非受控的初始输入草稿。",
    },
    {
      name: "sending",
      type: "boolean",
      defaultValue: "false",
      description: "使用者正在处理发送时为 true，输入框进入提交中状态。",
    },
    {
      name: "showTimestamps",
      type: "boolean",
      defaultValue: "true",
      description: "是否在消息下方显示角色与时间戳。",
    },
    {
      name: "onRetry",
      type: "() => void",
      defaultValue: "—",
      description: "提供时错误态渲染重试按钮。",
    },
    {
      name: "onSend",
      type: "(payload: AiWorkspaceSendPayload) => void",
      defaultValue: "—",
      description: "发送消息时回调 { text, model, threadId }；未提供时不渲染输入框。",
    },
    {
      name: "onNewThread",
      type: "() => void",
      defaultValue: "—",
      description: "点击新建对话时回调；未提供时不渲染新建按钮。",
    },
    {
      name: "onActiveThreadChange",
      type: "(threadId: string) => void",
      defaultValue: "—",
      description: "切换激活线程时触发。",
    },
    {
      name: "onModelChange",
      type: "(model: string) => void",
      defaultValue: "—",
      description: "切换模型时触发。",
    },
    {
      name: "onDraftChange",
      type: "(draft: string) => void",
      defaultValue: "—",
      description: "输入草稿变化时触发。",
    },
  ],
  accessibility: [
    "当前激活会话按钮声明 aria-current=true，会话列表为带 aria-label 的分组，键盘聚焦时呈现单层高对比焦点环。",
    "消息流为可键盘聚焦的滚动容器；加载态标记 aria-busy，错误态以 role=alert 播报。",
    "底部 PromptInput 自动处理中文输入法 isComposing，避免选词回车误发送；窄屏与 compact 模式下会话栏切换为顶部横向滚动条。",
  ],
};
