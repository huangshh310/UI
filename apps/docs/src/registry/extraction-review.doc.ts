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
      slug: "document-extract",
      name: "DocumentExtractionReview · 源文档画布与风险队列审批",
      description:
        "左侧按原始比例渲染源文档与百分比定位框，右侧顺序核对高风险项（支持局部放大裁剪与邮件正文引用），悬停字段实时绘制折线连线并在全部通过后解锁入账。",
      file: "extraction-review/document-extract.tsx",
      directory: false,
    },
    {
      slug: "document-extract-hold",
      name: "DocumentExtractionReview · 风险挂起与阻断入账",
      description:
        "当任一待核对项选择挂起时，队列收敛为红色挂起横幅并禁用批准按钮，已确认字段继续带“人工已核对”徽标并支持悬停连线。",
      file: "extraction-review/document-extract-hold.tsx",
      directory: false,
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
    {
      name: "handleRef",
      type: "Ref<DocumentExtractHandle | null>",
      defaultValue: "—",
      description: "DocumentExtractionReview 命令式审阅句柄（point / choose / approve / reset）。",
    },
    {
      name: "choices",
      type: "Record<string, string>",
      defaultValue: "—",
      description: "DocumentExtractionReview 受控待核对项选择映射（fieldId -> choiceId）。",
    },
    {
      name: "defaultChoices",
      type: "Record<string, string>",
      defaultValue: "{}",
      description: "DocumentExtractionReview 非受控初始待核对项选择映射。",
    },
    {
      name: "onChoose",
      type: "(fieldId: string, choice: DocumentExtractChoice, next: Record<string, string>) => void",
      defaultValue: "—",
      description: "DocumentExtractionReview 在待核对队列做出决策选择时触发。",
    },
    {
      name: "pointedId",
      type: "string | null",
      defaultValue: "—",
      description: "DocumentExtractionReview 受控当前高亮连线指向的字段 ID。",
    },
    {
      name: "onPointChange",
      type: "(fieldId: string | null) => void",
      defaultValue: "—",
      description: "DocumentExtractionReview 悬停或聚焦字段行切换连线目标时触发。",
    },
    {
      name: "decision",
      type: '"pending" | "approved" | "rejected"',
      defaultValue: "—",
      description: "DocumentExtractionReview 受控单据最终审批状态。",
    },
    {
      name: "onApprove",
      type: "(choices: Record<string, string>) => void",
      defaultValue: "—",
      description: "DocumentExtractionReview 点击“批准并入账”时触发；未提供时不渲染批准按钮。",
    },
    {
      name: "onReject",
      type: "(choices: Record<string, string>) => void",
      defaultValue: "—",
      description: "DocumentExtractionReview 点击“驳回”时触发；未提供时不渲染驳回按钮。",
    },
  ],
  accessibility: [
    "文档位于带唯一无障碍名称的导航列表中，以按钮呈现并用 aria-current 标出当前文档。",
    "字段是带 aria-pressed 的按钮，阅读中的字段禁用并显示骨架，右侧详情卡片通过 aria-live 播报变化。",
    "纠错表单支持 Escape 取消并归还焦点至标记错误按钮，保存后焦点回到对应字段。",
    "DocumentExtractionReview 的源文档定位框与局部裁剪预览标记 aria-hidden，已提取字段行均可通过键盘聚焦触发连线高亮，队列结果以 output 播报。",
    "失败案例列表与原文卡片支持键盘聚焦滚动，加载态标记 aria-busy，错误态以 role=alert 播报并支持重试。",
    "支持 prefers-reduced-motion 与浅色/深色双主题。",
  ],
};
