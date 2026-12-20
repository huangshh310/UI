import type { ComponentDoc } from "./registry.types";

export const TOKEN_BUDGET_DOC: ComponentDoc = {
  slug: "token-budget",
  name: "Token Budget",
  category: "ai",
  registryName: "token-budget",
  createdAt: "2026-12-20",
  description:
    "单次运行 Token 消耗与预算红线柱状监控卡片。数据由使用者提供并可经 adapter 转换，按模型着色并高亮超预算峰值，支持受控选中、键盘漫游与加载 / 空 / 错误状态。",
  usage: `import { TokenBudget, type TokenBudgetData } from "@/components/ui/token-budget";

interface BudgetResponse {
  cap: number;
  models: { id: string; title: string }[];
  runs: { id: string; modelId: string; tokens: number }[];
}

const toBudgetData = (res: BudgetResponse): TokenBudgetData => ({
  limit: res.cap,
  models: res.models.map((m) => ({ id: m.id, name: m.title })),
  runs: res.runs.map((r) => ({ id: r.id, model: r.modelId, tokens: r.tokens })),
});

export function Demo({ response, isLoading, error, refetch, openSettings }: {
  response?: BudgetResponse;
  isLoading: boolean;
  error?: string;
  refetch: () => void;
  openSettings: () => void;
}) {
  return (
    <TokenBudget
      title="研究代理 Token 预算"
      data={response}
      adapter={toBudgetData}
      status={isLoading ? "loading" : error ? "error" : undefined}
      error={error}
      onRetry={refetch}
      onAction={openSettings}
    />
  );
}`,
  specimens: [
    {
      slug: "basic",
      name: "Clean · 预算红线与超额高亮",
      description: "自动识别超出预算阈值的运行柱体，支持点击或方向键查看单次消耗与右上角动作回调。",
      file: "token-budget/basic.tsx",
    },
    {
      slug: "states",
      name: "数据状态 · 加载、空、错误与成功",
      description: "展示数据区域的加载骨架、空态与带重试的错误态，标题栏与动作入口保持可见。",
      file: "token-budget/states.tsx",
      directory: false,
    },
    {
      slug: "adapter",
      name: "Adapter · 接入自有消耗统计接口",
      description: "直接传入后端原始响应并经 adapter 转换，同时演示 formatValue 与 labels 覆盖。",
      file: "token-budget/adapter.tsx",
      directory: false,
    },
    {
      slug: "classic",
      name: "Classic · 托盘式消耗概览",
      description: "采用 Classic 托盘外壳包裹柱状预算图，未提供 onAction 时不渲染右上角按钮。",
      file: "token-budget/classic.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "data",
      type: "TokenBudgetData | TSource",
      defaultValue: "—",
      description: "包含 runs、limit 与 models 的预算数据；缺省或无运行记录时进入空态。",
    },
    {
      name: "adapter",
      type: "(source: TSource) => TokenBudgetData",
      defaultValue: "—",
      description: "将自有接口结构转换为 TokenBudgetData。",
    },
    {
      name: "status",
      type: '"loading" | "empty" | "error" | "success"',
      defaultValue: "按 data 推导",
      description: "数据状态；省略时按 runs 是否为空推导。",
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
      defaultValue: '"Token 预算"',
      description: "卡片标题。",
    },
    {
      name: "icon",
      type: "ReactNode",
      defaultValue: "Coins 图标",
      description: "标题左侧自定义图标。",
    },
    {
      name: "surface",
      type: '"clean" | "classic"',
      defaultValue: '"clean"',
      description: "视觉外观风格。",
    },
    {
      name: "palette",
      type: "readonly string[]",
      defaultValue: "内置语义色板",
      description: "模型未指定 color 时依次使用的颜色列表。",
    },
    {
      name: "selectedRunId",
      type: "string | null",
      defaultValue: "—",
      description: "受控的当前选中运行 ID。",
    },
    {
      name: "defaultSelectedRunId",
      type: "string | null",
      defaultValue: "null",
      description: "非受控的初始选中运行 ID。",
    },
    {
      name: "formatValue",
      type: "(value: number) => string",
      defaultValue: "紧凑千/百万格式",
      description: "覆盖全部 Token 数值格式化展示。",
    },
    {
      name: "labels",
      type: "Partial<TokenBudgetLabels>",
      defaultValue: "中文默认文案",
      description: "覆盖均值单位、上限标签、超限文案、操作按钮及数据状态文案。",
    },
    {
      name: "onSelectedRunIdChange",
      type: "(runId: string | null, run: BudgetRun | null) => void",
      defaultValue: "—",
      description: "选中或取消选中某次运行柱条时回调。",
    },
    {
      name: "onAction",
      type: "() => void",
      defaultValue: "—",
      description: "右上角动作按钮回调；未提供时不渲染该按钮。",
    },
    {
      name: "onRetry",
      type: "() => void",
      defaultValue: "—",
      description: "错误态点击重试按钮时触发。",
    },
  ],
  accessibility: [
    "卡片使用 section + aria-labelledby 关联标题，加载态标记 aria-busy，错误态以 role=alert 播报。",
    "柱状条目实现漫游焦点（roving tabIndex），支持 ArrowLeft / ArrowRight / Home / End / Escape 键盘导航。",
    "超预算与均值等核心统计指标具备明确文字标签，避免纯颜色传达语义，动效遵循 prefers-reduced-motion。",
  ],
};
