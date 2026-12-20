import type { ComponentDoc } from "./registry.types";

export const AI_CITATION_DOC: ComponentDoc = {
  slug: "ai-citation",
  name: "AI Citation",
  description:
    "行内角标引用胶囊与 RAG 溯源上下文卡片。数据由使用者提供并可经 adapter 从自有检索接口转换，支持加载 / 空 / 错误状态、受控来源切换、匹配度评分与安全外链。",
  category: "ai",
  registryName: "ai-citation",
  createdAt: "2026-11-22",
  usage: `import { AiCitation, type AiCitationData } from "@/components/ui/ai-citation";

interface RagResponse {
  reply: string;
  hits: { id: string; title: string; origin: string; excerpt: string; score: number; url?: string }[];
}

const toCitationData = (res: RagResponse): AiCitationData => ({
  answer: res.reply,
  sources: res.hits.map((hit, idx) => ({
    id: hit.id,
    index: idx + 1,
    title: hit.title,
    domain: hit.origin,
    snippet: hit.excerpt,
    score: Math.round(hit.score * 100),
    url: hit.url,
  })),
});

export function GroundedAnswer({ response, isLoading, error, refetch }: {
  response?: RagResponse;
  isLoading: boolean;
  error?: string;
  refetch: () => void;
}) {
  return (
    <AiCitation
      title="检索溯源"
      data={response}
      adapter={toCitationData}
      status={isLoading ? "loading" : error ? "error" : undefined}
      error={error}
      onRetry={refetch}
      onSelect={(source) => trackCitationClick(source.id)}
    />
  );
}`,
  specimens: [
    {
      slug: "basic",
      name: "角标引用胶囊与磨砂 RAG 片段预览",
      description: "点击 [1] / [2] / [3] 引用胶囊即可切换下方的知识库原文摘录、来源路径与匹配度。",
      file: "ai-citation/basic.tsx",
    },
    {
      slug: "states",
      name: "数据状态 · 加载、空、错误与成功",
      description:
        "status 驱动内容区域的加载骨架、空态与带重试的错误态；标题栏在各状态下保持可见。",
      file: "ai-citation/states.tsx",
      directory: false,
    },
    {
      slug: "adapter",
      name: "Adapter · 接入 RAG 接口与受控来源",
      description:
        "data 直接传入后端检索响应，adapter 转换为 AiCitationData；演示 activeId 受控、labels 覆盖与 onSelect。",
      file: "ai-citation/adapter.tsx",
      directory: false,
    },
    {
      slug: "sources",
      name: "紧凑角标与磨砂浮层模式（popover）",
      description: '使用 variant="popover" 呈现磨砂浮层表面并附带安全外链跳转。',
      file: "ai-citation/api.tsx",
      directory: false,
    },
    {
      slug: "inline",
      name: "无框内联生活指南溯源（inline）",
      description: "直接嵌入无框正文流，呈现轻量引用角标与出处摘录。",
      file: "ai-citation/inline.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "data",
      type: "AiCitationData | TSource",
      defaultValue: "—",
      description: "溯源数据：可选 answer 正文与 sources 列表；缺省或来源为空时进入空态。",
    },
    {
      name: "adapter",
      type: "(source: TSource) => AiCitationData",
      defaultValue: "—",
      description: "把自有接口数据转换为 AiCitationData；提供时 data 可以是任意结构。",
    },
    {
      name: "status",
      type: '"loading" | "empty" | "error" | "success"',
      defaultValue: "按 data 推导",
      description: "数据状态；省略时有来源数据为 success，否则为 empty。",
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
      type: "Partial<AiCitationLabels>",
      defaultValue: "中文默认文案",
      description: "覆盖组件内部文案（来源标题、角标无障碍名、相关度、更新时间与状态文案等）。",
    },
    {
      name: "title",
      type: "ReactNode",
      defaultValue: "—",
      description: "可选顶部标题；非成功态时保持可见。",
    },
    {
      name: "variant",
      type: '"card" | "popover" | "inline"',
      defaultValue: '"card"',
      description: "视觉布局形态（标准溯源卡、磨砂浮层或无框内联条）。",
    },
    {
      name: "activeId",
      type: "string",
      defaultValue: "—",
      description: "受控的当前激活来源 ID。",
    },
    {
      name: "defaultActiveId",
      type: "string",
      defaultValue: "首项 ID",
      description: "非受控的初始激活来源 ID。",
    },
    {
      name: "formatValue",
      type: "(score: number) => string",
      defaultValue: "本地化百分比",
      description: "覆盖数字型匹配度评分的格式化。",
    },
    {
      name: "formatDate",
      type: "(date: Date | string | number) => string",
      defaultValue: "本地化日期格式",
      description: "覆盖文档更新时间的格式化。",
    },
    {
      name: "onActiveIdChange",
      type: "(id: string) => void",
      defaultValue: "—",
      description: "当前激活来源 ID 变化时触发。",
    },
    {
      name: "onSelect",
      type: "(source: AiCitationSource) => void",
      defaultValue: "—",
      description: "点击切换来源时回调对应的来源数据。",
    },
    {
      name: "onRetry",
      type: "() => void",
      defaultValue: "—",
      description: "提供时错误态渲染重试按钮。",
    },
  ],
  accessibility: [
    "提供 title 时容器以标题作为可访问名称（aria-labelledby），加载态标记 aria-busy，错误态以 role=alert 播报。",
    "行内角标按钮与来源卡均暴露 aria-pressed，外链仅允许 http / https 协议并附带明确 aria-label。",
  ],
};
