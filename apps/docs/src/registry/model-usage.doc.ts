import type { ComponentDoc } from "./registry.types";

export const MODEL_USAGE_DOC: ComponentDoc = {
  slug: "model-usage",
  name: "Model Usage",
  description:
    "按厂商与模型层级聚合展示 Token 消耗、调用费用与请求次数；数据由使用者提供并支持 adapter 转换、加载 / 空 / 错误状态、多指标切换与悬停任务分布拆解。",
  category: "ai",
  registryName: "model-usage",
  usage: `import { ModelUsage, type ModelUsageData } from "@/components/ui/model-usage";

interface BillingReport {
  note: string;
  providers: { id: string; name: string; models: { id: string; name: string; tok: number; usd: number }[] }[];
}

const toModelUsage = (report: BillingReport): ModelUsageData => ({
  since: report.note,
  companies: report.providers.map((p) => ({
    id: p.id,
    name: p.name,
    models: p.models.map((m) => ({ id: m.id, name: m.name, usage: { tokens: m.tok, cost: m.usd } })),
  })),
});

export function UsagePanel({ report, isLoading, error, refetch }: {
  report?: BillingReport;
  isLoading: boolean;
  error?: string;
  refetch: () => void;
}) {
  return (
    <ModelUsage
      title="模型用量分布"
      data={report}
      adapter={toModelUsage}
      status={isLoading ? "loading" : error ? "error" : undefined}
      error={error}
      onRetry={refetch}
      onMetricChange={(metric) => console.log(metric)}
      onCompanySelect={(company) => console.log(company.id)}
    />
  );
}`,
  createdAt: "2026-12-20",
  specimens: [
    {
      slug: "basic",
      name: "Clean · 多厂商用量切换与任务拆解",
      description:
        'surface="clean" 风格：支持在 Token / 费用 / 请求三个维度间切换，悬停厂商柱可查看模型明细与任务分布。',
      file: "model-usage/basic.tsx",
    },
    {
      slug: "states",
      name: "数据状态 · 加载、空、错误与成功",
      description: "通过 status 展示加载骨架、空态与带重试的错误态，标题与维度切换器保持可见。",
      file: "model-usage/states.tsx",
      directory: false,
    },
    {
      slug: "adapter",
      name: "Adapter · 接入账单聚合接口",
      description: "直接传入后端原始账单响应并经 adapter 转换，同时演示自定义格式化与文案覆盖。",
      file: "model-usage/adapter.tsx",
      directory: false,
    },
    {
      slug: "classic",
      name: "Classic · 费用视角与柔和分组表面",
      description:
        'surface="classic" 风格：16px 卡片圆角与高对比度分段柱条，默认展示本月费用占比。',
      file: "model-usage/classic.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "data",
      type: "ModelUsageData | TSource",
      defaultValue: "—",
      description: "用量数据，包含 companies 及可选 previous、since；缺省或空列表时进入空态。",
    },
    {
      name: "adapter",
      type: "(source: TSource) => ModelUsageData",
      defaultValue: "—",
      description: "把自有接口数据转换为 ModelUsageData；提供时 data 可为任意结构。",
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
      defaultValue: '"本周"',
      description: "卡片标题。",
    },
    {
      name: "metrics",
      type: "UsageMetric[]",
      defaultValue: '["tokens", "cost", "requests"]',
      description: "可选统计维度集合。",
    },
    {
      name: "metric",
      type: "UsageMetric",
      defaultValue: "—",
      description: "受控的当前统计维度。",
    },
    {
      name: "defaultMetric",
      type: "UsageMetric",
      defaultValue: '"tokens"',
      description: "非受控的初始统计维度。",
    },
    {
      name: "kinds",
      type: "Record<string, UsageTaskKindConfig>",
      defaultValue: "内置任务类型",
      description: "任务类型名称、颜色与图标映射。",
    },
    {
      name: "palette",
      type: "readonly string[]",
      defaultValue: "默认主题色板",
      description: "厂商未指定 color 时依次使用的颜色。",
    },
    {
      name: "formatValue",
      type: "(value: number, metric: UsageMetric) => string",
      defaultValue: "紧凑数值格式",
      description: "覆盖全部数值格式化规则。",
    },
    {
      name: "labels",
      type: "Partial<ModelUsageLabels>",
      defaultValue: "中文默认文案",
      description: "覆盖维度名称、合计、任务分布与状态文案。",
    },
    {
      name: "surface",
      type: '"clean" | "classic"',
      defaultValue: '"clean"',
      description: "视觉表面风格。",
    },
    {
      name: "onMetricChange",
      type: "(metric: UsageMetric) => void",
      defaultValue: "—",
      description: "切换统计维度时触发。",
    },
    {
      name: "onCompanySelect",
      type: "(company: UsageCompany) => void",
      defaultValue: "—",
      description: "点击厂商柱时触发并回传厂商数据。",
    },
    {
      name: "onRetry",
      type: "() => void",
      defaultValue: "—",
      description: "提供时错误态渲染重试按钮。",
    },
  ],
  accessibility: [
    "卡片通过 aria-labelledby 关联标题，加载态标记 aria-busy，错误态以 role=alert 播报。",
    "指标切换采用 fieldset 与 aria-pressed 按钮组，厂商柱支持方向键、Home/End 与 Escape 键盘导航。",
    "柱条动画与数值滚动均遵循 prefers-reduced-motion。",
  ],
};
