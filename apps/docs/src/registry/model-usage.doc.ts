import ModelUsageBasicDemo from "@/demos/model-usage/basic";
import ModelUsageClassicDemo from "@/demos/model-usage/classic";
import type { ComponentDoc } from "./registry.types";

export const MODEL_USAGE_DOC: ComponentDoc = {
  slug: "model-usage",
  name: "Model Usage",
  description:
    "按厂商与模型层级聚合展示 Token 消耗、调用费用与请求次数，支持多指标切换、分段占比条、环比增幅及悬停按任务类型拆解浮层。",
  category: "ai",
  registryName: "model-usage",
  dependencies: ["motion", "lucide-react", "clsx", "tailwind-merge"],
  usage: `import { ModelUsage } from "@/components/ui/model-usage";

<ModelUsage
  title="模型用量分布"
  since="近 30 天"
  companies={companies}
  defaultMetric="tokens"
/>`,
  createdAt: "2026-12-20",
  specimens: [
    {
      slug: "basic",
      name: "Clean · 多厂商用量切换与任务拆解",
      description:
        'surface="clean" 风格：支持在 Tokens / 费用 / 请求数三个维度间实时切换，悬停厂商或模型行可查看按任务类型细分的占比浮层。',
      file: "model-usage/basic.tsx",
      Demo: ModelUsageBasicDemo,
    },
    {
      slug: "classic",
      name: "Classic · 费用视角与柔和分组表面",
      description:
        'surface="classic" 风格：16px 卡片圆角、柔和厂商高亮背景与高对比度分段比例条，默认展示本月费用占比。',
      file: "model-usage/classic.tsx",
      Demo: ModelUsageClassicDemo,
      directory: false,
    },
  ],
  api: [
    {
      name: "companies",
      type: "UsageCompany[]",
      defaultValue: "必填",
      description: "厂商与旗下模型用量列表，含颜色 Token、图标与可选任务明细。",
    },
    {
      name: "metrics",
      type: "UsageMetric[]",
      defaultValue: '["tokens", "cost", "requests"]',
      description: "可选指标集合。",
    },
    {
      name: "metric / defaultMetric / onMetricChange",
      type: "UsageMetric / UsageMetric / (m: UsageMetric) => void",
      defaultValue: '"tokens"',
      description: "受控或非受控当前展示指标。",
    },
    {
      name: "previous / since",
      type: "UsageValues / string",
      defaultValue: "—",
      description: "上一周期对比基准值与统计周期说明。",
    },
    {
      name: "kinds",
      type: "Record<string, UsageTaskKindConfig>",
      defaultValue: "—",
      description: "任务类型名称、颜色与图标映射，用于悬停明细浮层。",
    },
    {
      name: "surface",
      type: '"clean" | "classic"',
      defaultValue: '"clean"',
      description: "视觉表面风格。",
    },
  ],
  accessibility: [
    "指标切换采用 fieldset 与 aria-pressed 按钮组，厂商分段与模型明细行均支持键盘聚焦高亮。",
    "所有色块和图标均提供配套文字标签与数值，不单独依赖颜色传递信息。",
  ],
};
