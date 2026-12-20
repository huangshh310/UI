/**
 * ExtractionReview 的文档数据：示例清单、API 表格、可访问性说明。
 */
import type { ComponentDoc } from "./registry.types";

export const EXTRACTION_REVIEW_DOC: ComponentDoc = {
  slug: "extraction-review",
  name: "Extraction Review",
  description:
    "核对智能体从邮件、发票与合同中抽取的字段。文档、模型与失败案例由使用者提供并可经 adapter 转换，展示原文高亮与来源连线，支持核对与纠错回调及加载 / 空 / 错误状态。",
  category: "ai",
  registryName: "extraction-review",
  usage: `import {
  ExtractionReview,
  type ExtractionReviewData,
  type FailureCase,
  type ReviewDoc,
  type ReviewField,
} from "@/components/ui/extraction-review";

interface AuditBatchResponse {
  agent: { id: string; name: string };
  documents: ReviewDoc[];
  memories: FailureCase[];
}

const toReviewData = (res: AuditBatchResponse): ExtractionReviewData => ({
  model: res.agent,
  docs: res.documents,
  cases: res.memories,
});

export function ReviewWorkbench({ response, isLoading, error, refetch, onCheck, onSave }: {
  response?: AuditBatchResponse;
  isLoading: boolean;
  error?: string;
  refetch: () => void;
  onCheck: (field: ReviewField, doc: ReviewDoc) => void;
  onSave: (failureCase: FailureCase, doc: ReviewDoc) => void;
}) {
  return (
    <ExtractionReview
      title="字段抽取核对"
      data={response}
      adapter={toReviewData}
      status={isLoading ? "loading" : error ? "error" : undefined}
      error={error}
      onRetry={refetch}
      onCheckField={onCheck}
      onSaveCase={onSave}
    />
  );
}`,
  createdAt: "2026-12-14",
  specimens: [
    {
      slug: "basic",
      name: "核对提取结果与纠错记忆",
      description:
        "三份文档按顺序填充字段并显示原文高亮、来源调用与右侧详情；确认正确或标记错误时通过回调更新数据与失败案例列表。",
      file: "extraction-review/basic.tsx",
    },
    {
      slug: "states",
      name: "数据状态 · 加载、空、错误与成功",
      description: "status 驱动加载骨架、空态与带重试的错误态，顶部标题框架在非成功态保持可见。",
      file: "extraction-review/states.tsx",
      directory: false,
    },
    {
      slug: "adapter",
      name: "Adapter · 接入自有接口结构",
      description: "data 直接传入后端审计响应并经 adapter 转换，同时演示英文 labels 覆盖。",
      file: "extraction-review/adapter.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "data",
      type: "ExtractionReviewData | TSource",
      defaultValue: "—",
      description: "核对数据：{ docs, model, cases? }；缺省或 docs 为空时进入空态。",
    },
    {
      name: "adapter",
      type: "(source: TSource) => ExtractionReviewData",
      defaultValue: "—",
      description: "将自有接口结构转换为 ExtractionReviewData；提供时 data 可为任意类型。",
    },
    {
      name: "status",
      type: '"loading" | "empty" | "error" | "success"',
      defaultValue: "按 data 推导",
      description: "数据状态；省略时按 data 是否为空自动推导。",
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
      description: "工作台标题；提供时在顶部显示，非成功态默认显示 labels.title。",
    },
    {
      name: "reasons",
      type: "readonly ReviewReason[]",
      defaultValue: "EXR_DEFAULT_REASONS",
      description: "纠错表单中的原因单选与教训生成函数 lesson(field, source)。",
    },
    {
      name: "activeDocId",
      type: "string",
      defaultValue: "—",
      description: "受控的当前文档 ID。",
    },
    {
      name: "defaultDocId",
      type: "string",
      defaultValue: "第一份文档",
      description: "非受控时的初始文档 ID。",
    },
    {
      name: "activeFieldId",
      type: "string | null",
      defaultValue: "—",
      description: "受控的当前选中字段 ID，null 表示未选中。",
    },
    {
      name: "defaultFieldId",
      type: "string",
      defaultValue: "跟随字段填充",
      description: "非受控时的初始选中字段 ID。",
    },
    {
      name: "formatValue",
      type: "(value: number) => string",
      defaultValue: "Intl.NumberFormat",
      description: "覆盖案例总数与避免次数的数值格式。",
    },
    {
      name: "labels",
      type: "Partial<ExtractionReviewLabels>",
      defaultValue: "中文默认文案",
      description: "覆盖组件内部全部可见文案及数据状态文案。",
    },
    {
      name: "onRetry",
      type: "() => void",
      defaultValue: "—",
      description: "提供时错误态渲染重试按钮。",
    },
    {
      name: "onActiveDocIdChange",
      type: "(docId: string) => void",
      defaultValue: "—",
      description: "切换当前文档时触发。",
    },
    {
      name: "onActiveFieldIdChange",
      type: "(fieldId: string | null) => void",
      defaultValue: "—",
      description: "选中或取消选中字段时触发。",
    },
    {
      name: "onCheckField",
      type: "(field: ReviewField, doc: ReviewDoc) => void",
      defaultValue: "—",
      description: "点击确认正确时触发；未提供时不渲染确认正确按钮。",
    },
    {
      name: "onSaveCase",
      type: "(failureCase: FailureCase, doc: ReviewDoc) => void",
      defaultValue: "—",
      description: "保存失败案例时触发；未提供时不渲染标记错误按钮与纠错表单。",
    },
    {
      name: "className",
      type: "string",
      defaultValue: "—",
      description: "根容器附加样式。",
    },
  ],
  accessibility: [
    "文档位于带唯一无障碍名称的导航列表中，以按钮呈现并用 aria-current 标出当前文档。",
    "字段是带 aria-pressed 的按钮，阅读中的字段禁用并显示骨架，右侧详情卡片通过 aria-live 播报变化。",
    "纠错表单支持 Escape 取消并归还焦点至标记错误按钮，保存后焦点回到对应字段。",
    "失败案例列表与原文卡片支持键盘聚焦滚动，加载态标记 aria-busy，错误态以 role=alert 播报并支持重试。",
    "支持 prefers-reduced-motion 与浅色/深色双主题。",
  ],
};
