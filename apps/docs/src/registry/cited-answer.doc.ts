/**
 * CitedAnswer 的文档数据：示例清单、API 表格、可访问性说明。
 */
import type { ComponentDoc } from "./registry.types";

export const CITED_ANSWER_DOC: ComponentDoc = {
  slug: "cited-answer",
  name: "CitedAnswer",
  description:
    "把回答中的句子与来源逐条关联。支持通过 data 与 adapter 接入自有检索结构，内建加载、空与错误态，指向引用编号即可核对出处并展开复制原文。",
  category: "ai",
  registryName: "cited-answer",
  usage: `import { CitedAnswer, type CitedAnswerData } from "@/components/ui/cited-answer";

interface RetrievalResult {
  scannedPages: number;
  claims: { body: string; refIds?: string[] }[];
  references: { refId: string; domain: string; heading: string; href: string; excerpt: string }[];
}

const toCitedAnswer = (res: RetrievalResult): CitedAnswerData => ({
  pagesRead: res.scannedPages,
  segments: res.claims.map((c) => ({ text: c.body, cite: c.refIds })),
  sources: res.references.map((r) => ({
    id: r.refId,
    site: r.domain,
    title: r.heading,
    url: r.href,
    quote: r.excerpt,
  })),
});

export function AnswerPanel({ result, isLoading, error, refetch }: {
  result?: RetrievalResult;
  isLoading: boolean;
  error?: string;
  refetch: () => void;
}) {
  return (
    <CitedAnswer
      title="检索回答"
      data={result}
      adapter={toCitedAnswer}
      status={isLoading ? "loading" : error ? "error" : undefined}
      error={error}
      onRetry={refetch}
      onOpenSource={(source) => openReader(source)}
      onAction={() => askFollowUp()}
      actionLabel="继续追问"
    />
  );
}`,
  createdAt: "2026-12-14",
  specimens: [
    {
      slug: "basic",
      name: "逐句核对来源",
      description:
        "指向编号查看单句出处，指向来源标签查看所有引用它的句子。点击展开引文，或通过底栏回调继续追问。",
      file: "cited-answer/basic.tsx",
    },
    {
      slug: "states",
      name: "数据状态 · 加载、空、错误与成功",
      description: "status 驱动加载骨架、空态与带重试的错误态；标题框架在各状态下保持可见。",
      file: "cited-answer/states.tsx",
      directory: false,
    },
    {
      slug: "adapter",
      name: "Adapter · 接入自有检索结构",
      description:
        "data 直接传入后端检索响应，adapter 转换为 CitedAnswerData；同时演示 labels 与 formatDate 覆盖。",
      file: "cited-answer/adapter.tsx",
      directory: false,
    },
    {
      slug: "preview",
      name: "在当前页阅读",
      description: "窄栏中默认展开来源。点击“打开来源”查看补充说明，收起预览时一并隐藏说明。",
      file: "cited-answer/preview.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "data",
      type: "CitedAnswerData | TSource",
      defaultValue: "—",
      description: "回答与来源数据：segments、sources 与可选 pagesRead；缺省或无段落时进入空态。",
    },
    {
      name: "adapter",
      type: "(source: TSource) => CitedAnswerData",
      defaultValue: "—",
      description: "把自有接口结构转换为 CitedAnswerData。",
    },
    {
      name: "status",
      type: '"loading" | "empty" | "error" | "success"',
      defaultValue: "按 data 推导",
      description: "数据状态；省略时按数据是否为空推导。",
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
      name: "title",
      type: "ReactNode",
      defaultValue: "—",
      description: "可选顶部标题，非成功态时保持可见。",
    },
    {
      name: "open",
      type: "string | null",
      defaultValue: "—",
      description: "受控当前展开预览的来源 id，null 表示收起。",
    },
    {
      name: "defaultOpen",
      type: "string",
      defaultValue: "—",
      description: "非受控初始展开的来源 id。",
    },
    {
      name: "actionLabel",
      type: "ReactNode",
      defaultValue: "labels.action",
      description: "底栏行动按钮文案。",
    },
    {
      name: "formatDate",
      type: "(date: Date | string | number) => string",
      defaultValue: "Intl.DateTimeFormat",
      description: "覆盖来源日期的展示格式。",
    },
    {
      name: "labels",
      type: "Partial<CitedAnswerLabels>",
      defaultValue: "中文默认文案",
      description: "覆盖来源统计、预览、复制、底栏与数据状态文案。",
    },
    {
      name: "onRetry",
      type: "() => void",
      defaultValue: "—",
      description: "提供时错误态渲染重试按钮。",
    },
    {
      name: "onPreviewChange",
      type: "(id: string | null) => void",
      defaultValue: "—",
      description: "展开或切换预览来源时返回来源 id，关闭时返回 null。",
    },
    {
      name: "onOpenSource",
      type: "(source: CitedSource) => void",
      defaultValue: "—",
      description: "接管“打开来源”操作。省略时仅为有效的 HTTP 或 HTTPS 地址提供新标签页链接。",
    },
    {
      name: "onAction",
      type: "() => void",
      defaultValue: "—",
      description: "底栏行动按钮回调；未提供时不渲染该按钮。",
    },
  ],
  accessibility: [
    "Tab 依次聚焦引用编号、来源标签、展开的预览操作与底栏按钮。聚焦和悬停提供相同的联动高亮。",
    "Enter 或空格键切换预览。聚焦来源标签时可用左右方向键移动，Home 和 End 跳至首尾。",
    "Esc 或关闭按钮收起预览，焦点返回对应的来源标签。收起后预览不参与键盘导航。",
    "编号和标签会读出站点、标题及展开状态。加载态标记 aria-busy，错误态以 role=alert 播报，底栏实时播报引用信息和复制结果。",
  ],
};
