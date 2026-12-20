import type { ComponentDoc } from "./registry.types";

export const AI_RESPONSE_DOC: ComponentDoc = {
  slug: "ai-response",
  name: "AiResponse",
  description:
    "流式 AI 回复容器：数据由使用者提供并可经 adapter 转换，内置零 innerHTML 的安全 Markdown 渲染、加载/空/错误状态、卡片/无框/毛玻璃变体、工具摘要、参考来源卡片与反馈操作栏。",
  category: "ai",
  registryName: "ai-response",
  createdAt: "2026-11-23",
  usage: `import { AiResponse, type AiResponseData } from "@/components/ui/ai-response";

interface MessagePayload {
  markdown: string;
  citations: { id: string; title: string; href: string }[];
}

const toResponse = (msg: MessagePayload): AiResponseData => ({
  content: msg.markdown,
  sources: msg.citations.map((c) => ({ id: c.id, title: c.title, url: c.href })),
});

export function AssistantCard({ payload, isLoading, error, retry }: {
  payload?: MessagePayload;
  isLoading: boolean;
  error?: string;
  retry: () => void;
}) {
  return (
    <AiResponse
      model="Matt Pro 4"
      modelBadge="200K"
      data={payload}
      adapter={toResponse}
      status={isLoading ? "loading" : error ? "error" : undefined}
      error={error}
      onRetry={retry}
      onRegenerate={retry}
      onFeedbackChange={(vote) => submitFeedback(vote)}
    />
  );
}`,
  specimens: [
    {
      slug: "basic",
      name: "安全 Markdown 与工具/来源折叠",
      description:
        "内置代码块一键复制、模型等宽徽章、工具摘要胶囊、带摘要预览的参考来源卡片与反馈栏。",
      file: "ai-response/basic.tsx",
    },
    {
      slug: "states",
      name: "数据状态 · 加载、空、错误与成功",
      description: "status 驱动正文区域的加载骨架、空态与带重试的错误态；顶栏在各状态下保持可见。",
      file: "ai-response/states.tsx",
      directory: false,
    },
    {
      slug: "adapter",
      name: "Adapter · 接入自有消息结构与文案覆盖",
      description: "data 直接传入后端原始响应，adapter 转换为 AiResponseData，并覆盖内部文案。",
      file: "ai-response/adapter.tsx",
      directory: false,
    },
    {
      slug: "streaming",
      name: "毛玻璃流式光标与错误重试态",
      description: '通过 variant="glass" 与 streaming 呈现加载骨架、实时流式光标与错误重试态。',
      file: "ai-response/streaming.tsx",
      directory: false,
    },
    {
      slug: "variants",
      name: "无框对话流模式与默认展开来源",
      description: '使用 variant="ghost" 与 defaultSourcesOpen 无缝嵌入对话画布。',
      file: "ai-response/variants.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "data",
      type: "AiResponseData | TSource",
      defaultValue: "—",
      description: "回复数据：content 正文，可选 tools 与 sources；缺省或为空时进入空态。",
    },
    {
      name: "adapter",
      type: "(source: TSource) => AiResponseData",
      defaultValue: "—",
      description: "把自有接口消息转换为 AiResponseData；提供时 data 可为任意结构。",
    },
    {
      name: "status",
      type: '"loading" | "empty" | "error" | "success"',
      defaultValue: "按 data 推导",
      description: "数据状态；省略时有内容为 success，无内容为 empty。",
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
      defaultValue: "生成骨架",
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
      name: "streaming",
      type: "boolean",
      defaultValue: "false",
      description: "正文是否仍在流式输出；开启时显示流式光标并隐藏底部操作栏。",
    },
    {
      name: "variant",
      type: '"card" | "ghost" | "glass"',
      defaultValue: '"card"',
      description: "容器表面材质（发丝卡片、无框对话流或毛玻璃）。",
    },
    {
      name: "size",
      type: '"sm" | "md"',
      defaultValue: '"md"',
      description: "容器内边距密度。",
    },
    {
      name: "model",
      type: "string",
      defaultValue: "labels.assistant",
      description: "顶栏显示的模型或助手名称。",
    },
    {
      name: "modelBadge",
      type: "string",
      defaultValue: "—",
      description: "顶栏模型等宽微徽章。",
    },
    {
      name: "timestamp",
      type: "string",
      defaultValue: "—",
      description: "顶栏右侧耗时或时间戳。",
    },
    {
      name: "toolsOpen",
      type: "boolean",
      defaultValue: "—",
      description: "受控的工具明细展开状态。",
    },
    {
      name: "defaultToolsOpen",
      type: "boolean",
      defaultValue: "false",
      description: "非受控的工具明细初始展开状态。",
    },
    {
      name: "sourcesOpen",
      type: "boolean",
      defaultValue: "—",
      description: "受控的参考来源展开状态。",
    },
    {
      name: "defaultSourcesOpen",
      type: "boolean",
      defaultValue: "false",
      description: "非受控的参考来源初始展开状态。",
    },
    {
      name: "feedback",
      type: "AiResponseFeedback | null",
      defaultValue: "—",
      description: '受控的反馈投票状态（"up" | "down" | null）。',
    },
    {
      name: "defaultFeedback",
      type: "AiResponseFeedback | null",
      defaultValue: "null",
      description: "非受控的初始反馈投票状态。",
    },
    {
      name: "labels",
      type: "Partial<AiResponseLabels>",
      defaultValue: "中文默认文案",
      description: "覆盖组件内部文案（状态提示、工具/来源计数、操作按钮与 DataState 文案）。",
    },
    {
      name: "onRetry",
      type: "() => void",
      defaultValue: "—",
      description: "提供时错误态渲染重试按钮。",
    },
    {
      name: "onToolsOpenChange",
      type: "(open: boolean) => void",
      defaultValue: "—",
      description: "工具明细展开状态变化回调。",
    },
    {
      name: "onSourcesOpenChange",
      type: "(open: boolean) => void",
      defaultValue: "—",
      description: "参考来源展开状态变化回调。",
    },
    {
      name: "onFeedbackChange",
      type: "(feedback: AiResponseFeedback) => void",
      defaultValue: "—",
      description: "提供时渲染赞/踩按钮并在投票变化时回调。",
    },
    {
      name: "onRegenerate",
      type: "() => void",
      defaultValue: "—",
      description: "提供时渲染重新生成按钮。",
    },
    {
      name: "onCopy",
      type: "(content: string) => void",
      defaultValue: "—",
      description: "复制正文成功后的回调。",
    },
  ],
  accessibility: [
    "全量使用 React 节点渲染 Markdown，零 innerHTML；safeHref 白名单自动拦截 javascript:/data: 等危险链接。",
    '加载态标记 aria-busy，正文容器带有 aria-live="polite"，错误态使用 role="alert"，赞踩按钮绑定 aria-pressed。',
  ],
};
