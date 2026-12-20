import type { ComponentDoc } from "./registry.types";

export const REVIEW_CENTER_DOC: ComponentDoc = {
  slug: "review-center",
  name: "Review Center",
  category: "ai",
  registryName: "review-center",
  createdAt: "2026-12-19",
  description:
    "面向高吞吐人机协同审批的双栏工作台。支持 data / adapter 适配、加载/空/错误状态、按风险排序、筛选检索、代码 Diff、执行计划、结构化字段编辑、存疑批注、自定义拒绝原因与一键撤销。",
  usage: `import { ReviewCenter, type ReviewItem } from "@/components/ui/review-center";

interface ApprovalTicket {
  id: string;
  headline: string;
  bot: string;
  risk: "high" | "medium" | "low";
  confidence: number;
  createdAt: number;
  draft: string;
}

const toItems = (tickets: ApprovalTicket[]): ReviewItem[] =>
  tickets.map((t) => ({
    id: t.id,
    title: t.headline,
    agent: t.bot,
    type: "审批提案",
    risk: t.risk,
    confidence: t.confidence,
    createdAt: t.createdAt,
    body: t.draft,
  }));

export function ApprovalDesk({ tickets, isLoading, error, refetch, onDecide }: {
  tickets?: ApprovalTicket[];
  isLoading: boolean;
  error?: string;
  refetch: () => void;
  onDecide: (item: ReviewItem, result: { decision: "approve" | "reject" }) => void;
}) {
  return (
    <ReviewCenter
      data={tickets}
      adapter={toItems}
      status={isLoading ? "loading" : error ? "error" : undefined}
      error={error}
      onRetry={refetch}
      onDecide={onDecide}
    />
  );
}`,
  specimens: [
    {
      slug: "basic",
      name: "风险优先队列与多类型提案",
      description:
        "覆盖多文件代码 Diff、SQL 迁移、执行步骤、可编辑退款字段、合同条款与消息草稿。支持检索、存疑批注轮询（F）、批准（A）、编辑（E）、拒绝（R）、跳过（S）与撤销（Z）。",
      file: "review-center/basic.tsx",
    },
    {
      slug: "states",
      name: "数据状态 · 加载、空、错误与成功",
      description:
        "status 驱动工作台数据区域的加载骨架、空态与带重试的错误态；顶部工作台标题栏在各状态下保持可见。",
      file: "review-center/states.tsx",
      directory: false,
    },
    {
      slug: "adapter",
      name: "Adapter · 接入自有审批工单结构",
      description: "通过 adapter 将业务审批工单转换为 ReviewItem[]，并演示 labels 英文覆盖。",
      file: "review-center/adapter.tsx",
      directory: false,
    },
    {
      slug: "classic",
      name: "Classic · 存疑筛选与自定义理由",
      description: "采用分层卡片外观，默认过滤存疑项并自定义快捷拒绝理由。",
      file: "review-center/classic.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "data",
      type: "readonly ReviewItem[] | TSource",
      defaultValue: "—",
      description: "待审项数组或源数据；缺省或为空时进入空态。",
    },
    {
      name: "adapter",
      type: "(source: TSource) => readonly ReviewItem[]",
      defaultValue: "—",
      description: "将自有工单结构转换为 ReviewItem[]。",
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
      defaultValue: "labels.title",
      description: "工作台标题。",
    },
    {
      name: "reviewed",
      type: "number",
      defaultValue: "0",
      description: "此前已审数量基数。",
    },
    {
      name: "total",
      type: "number",
      defaultValue: "自动计算",
      description: "总计基数，用于顶部进度条与完成态统计。",
    },
    {
      name: "sla",
      type: "number",
      defaultValue: "1800000",
      description: "等待超时阈值（ms），达到 75% 变琥珀色、超过变红色。",
    },
    {
      name: "now",
      type: "number",
      defaultValue: "实时时间",
      description: "固定当前时间戳（ms），用于稳定计算等待时长。",
    },
    {
      name: "lowConfidence",
      type: "number",
      defaultValue: "0.7",
      description: "置信度低于该阈值的条目计入「存疑」。",
    },
    {
      name: "reasons",
      type: "readonly string[]",
      defaultValue: "labels.defaultReasons",
      description: "快捷拒绝理由列表（对应数字键 1–4）。",
    },
    {
      name: "order",
      type: '"risk" | "oldest" | "given"',
      defaultValue: '"risk"',
      description: "队列排序策略。",
    },
    {
      name: "filter",
      type: '"all" | "high" | "unsure"',
      defaultValue: "—",
      description: "受控筛选态。",
    },
    {
      name: "defaultFilter",
      type: '"all" | "high" | "unsure"',
      defaultValue: '"all"',
      description: "非受控初始筛选态。",
    },
    {
      name: "selectedId",
      type: "string | null",
      defaultValue: "—",
      description: "受控当前选中的待审项 ID。",
    },
    {
      name: "defaultSelectedId",
      type: "string | null",
      defaultValue: "null",
      description: "非受控初始选中的待审项 ID。",
    },
    {
      name: "search",
      type: "string",
      defaultValue: "—",
      description: "受控队列搜索词。",
    },
    {
      name: "defaultSearch",
      type: "string",
      defaultValue: '""',
      description: "非受控初始搜索词。",
    },
    {
      name: "searchable",
      type: "boolean",
      defaultValue: "false",
      description: "开启后在筛选条下提供检索框。",
    },
    {
      name: "surface",
      type: '"clean" | "classic"',
      defaultValue: '"clean"',
      description: "视觉表面风格。",
    },
    {
      name: "formatDate",
      type: "(createdAt: number, now: number) => string",
      defaultValue: "相对等待时长",
      description: "覆盖队列项等待时长与顶部最长等待时间的格式化。",
    },
    {
      name: "labels",
      type: "Partial<ReviewCenterLabels>",
      defaultValue: "中文默认文案",
      description: "覆盖组件内部全部文案与状态文案。",
    },
    {
      name: "ref",
      type: "Ref<ReviewCenterHandle>",
      defaultValue: "—",
      description:
        "暴露 approve、reject、edit、setDraft、save、cancel、skip、next、previous、undo、peek、select 命令式方法。",
    },
    {
      name: "onRetry",
      type: "() => void",
      defaultValue: "—",
      description: "提供时错误态渲染重试按钮。",
    },
    {
      name: "onFilterChange",
      type: "(filter: ReviewFilter) => void",
      defaultValue: "—",
      description: "切换筛选条件时触发。",
    },
    {
      name: "onSelectedIdChange",
      type: "(id: string | null) => void",
      defaultValue: "—",
      description: "选中待审项变更时触发。",
    },
    {
      name: "onSearchChange",
      type: "(search: string) => void",
      defaultValue: "—",
      description: "搜索词变更时触发。",
    },
    {
      name: "onDecide",
      type: "(item: ReviewItem, result: ReviewDecisionResult) => void",
      defaultValue: "—",
      description: "批准、编辑后批准或拒绝时触发；未提供时不渲染审批操作按钮。",
    },
    {
      name: "onUndo",
      type: "(item: ReviewItem, result: ReviewDecisionResult) => void",
      defaultValue: "—",
      description: "撤销最近一次决定时触发；未提供时不渲染撤销按钮。",
    },
    {
      name: "onSkip",
      type: "(item: ReviewItem) => void",
      defaultValue: "—",
      description: "跳过当前待审项时触发；未提供时不渲染跳过按钮。",
    },
  ],
  accessibility: [
    "焦点位于工作台内时支持 J/K 或方向键切换队列、A 批准、E 编辑、R 拒绝、S 跳过、F 轮询存疑批注、Z 撤销与 Esc 退出子模式。",
    "输入框内打字时屏蔽单键审批快捷键，避免误触；编辑态支持 Cmd/Ctrl+Enter 提交。",
    '加载态标记 aria-busy，错误态以 role=alert 播报；队列、详情与代码 Diff 滚动区均支持键盘聚焦滚动，状态变更通过 aria-live="polite" 礼貌播报。',
  ],
};
