import type { ComponentDoc } from "./registry.types";

export const EXPERIMENT_CARD_DOC: ComponentDoc = {
  slug: "experiment-card",
  name: "Experiment Card",
  description:
    "两行静息态悬停或点击展开的 A/B 实验对比卡片：内置与方案行双向联动的迷你竖柱图、多指标分段切换与平滑滚动数值、反向指标增幅语义以及一键点选胜出方案与全量发布动作。",
  category: "display",
  registryName: "experiment-card",
  usage: `import { ExperimentCard, type ExperimentCardData } from "@/components/ui/experiment-card";

const experiment: ExperimentCardData = {
  title: "注册主按钮文案实验",
  status: { label: "运行中", tone: "green" },
  note: "第 9 / 14 天",
  metrics: [
    { id: "conversion", label: "转化率", format: (v) => \`\${v.toFixed(1)}%\` },
    { id: "bounce", label: "跳出率", lowerIsBetter: true, format: (v) => \`\${v.toFixed(1)}%\` },
  ],
  variants: [
    { id: "a", key: "A", name: "免费试用 14 天", control: true, visitors: 4790, values: { conversion: 4.2, bounce: 41.3 } },
    { id: "b", key: "B", name: "立即免费体验", visitors: 4812, values: { conversion: 4.7, bounce: 38.2 }, confidence: { conversion: 96, bounce: 93 } },
  ],
};

export function ExperimentSummary({ onShip }: { onShip: (variantId: string) => void }) {
  return (
    <ExperimentCard
      data={experiment}
      action={{
        label: (v) => \`全量发布 \${v.key} →\`,
        onClick: (v) => onShip(v.id),
      }}
    />
  );
}`,
  createdAt: "2026-12-25",
  specimens: [
    {
      slug: "basic",
      name: "Clean · 静息折叠、悬停展开与胜出点选",
      description:
        "默认 64px 紧凑头部展示迷你竖柱图、运行状态与领先方案增幅；悬停或点击平滑展开完整方案对比与指标切换。",
      file: "experiment-card/basic.tsx",
    },
    {
      slug: "classic",
      name: "Classic · 双层托盘表面与已选胜出态",
      description:
        'surface="classic" 配合 defaultOpen 与 defaultWinner，直接呈现完整对比视图与底部全量发布动作条。',
      file: "experiment-card/classic.tsx",
      directory: false,
    },
    {
      slug: "states",
      name: "数据状态 · 加载、空、错误与成功",
      description: "通过 status 切换加载骨架、空态与带重试的错误态，卡片标题框架保持可见。",
      file: "experiment-card/states.tsx",
      directory: false,
    },
    {
      slug: "adapter",
      name: "Adapter · 接入外部实验平台结构",
      description: "直接传入后端实验接口载荷并通过 adapter 映射为 ExperimentCardData。",
      file: "experiment-card/adapter.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "data",
      type: "ExperimentCardData | TSource",
      defaultValue: "—",
      description: "实验数据，包含 title、variants、metrics 及可选 status、note；缺省时进入空态。",
    },
    {
      name: "adapter",
      type: "(source: TSource) => ExperimentCardData",
      defaultValue: "—",
      description: "把自有接口数据转换为 ExperimentCardData；提供时 data 可为任意结构。",
    },
    {
      name: "status",
      type: '"loading" | "empty" | "error" | "success"',
      defaultValue: "按 data 推导",
      description: "数据状态；省略时按数据完整性自动推导。",
    },
    {
      name: "error",
      type: "ReactNode",
      defaultValue: "—",
      description: "错误态展示的错误信息。",
    },
    {
      name: "title",
      type: "ReactNode",
      defaultValue: "data.title",
      description: "覆盖卡片标题，同时作为非成功态的标题展示。",
    },
    {
      name: "metric",
      type: "string",
      defaultValue: "—",
      description: "受控的当前激活指标 ID。",
    },
    {
      name: "defaultMetric",
      type: "string",
      defaultValue: "metrics[0].id",
      description: "非受控的初始激活指标 ID。",
    },
    {
      name: "onMetricChange",
      type: "(metricId: string) => void",
      defaultValue: "—",
      description: "切换对比指标时触发。",
    },
    {
      name: "winner",
      type: "string | null",
      defaultValue: "—",
      description: "受控的当前胜出方案 ID。",
    },
    {
      name: "defaultWinner",
      type: "string | null",
      defaultValue: "null",
      description: "非受控的初始胜出方案 ID。",
    },
    {
      name: "onWinnerChange",
      type: "(variantId: string | null) => void",
      defaultValue: "—",
      description: "点选或取消胜出方案时触发。",
    },
    {
      name: "action",
      type: "ExperimentAction",
      defaultValue: "—",
      description: "选中胜出方案后在底部栏展示的主动作配置（label 支持字符串或函数）。",
    },
    {
      name: "hint",
      type: "ReactNode",
      defaultValue: "自动提示",
      description: "覆盖未悬停且未选中胜出方案时的底部提示文案。",
    },
    {
      name: "trigger",
      type: '"hover" | "click"',
      defaultValue: '"hover"',
      description: "卡片展开触发方式；hover 模式下同时支持点击头部切换。",
    },
    {
      name: "open",
      type: "boolean",
      defaultValue: "—",
      description: "受控展开状态。",
    },
    {
      name: "defaultOpen",
      type: "boolean",
      defaultValue: "false",
      description: "非受控初始展开状态。",
    },
    {
      name: "onOpenChange",
      type: "(open: boolean) => void",
      defaultValue: "—",
      description: "卡片展开或收起时触发。",
    },
    {
      name: "surface",
      type: '"clean" | "classic"',
      defaultValue: '"clean"',
      description: "视觉表面风格。",
    },
    {
      name: "labels",
      type: "Partial<ExperimentCardLabels>",
      defaultValue: "中文默认文案",
      description: "覆盖基准标记、访客与置信度文案、无障碍分组名称及状态文案。",
    },
    {
      name: "onRetry",
      type: "() => void",
      defaultValue: "—",
      description: "提供时错误态渲染重试按钮。",
    },
  ],
  accessibility: [
    "卡片头部使用整行原生按钮管理 aria-expanded 与 aria-controls，收起态内容通过 inert 隔离焦点，按 Escape 可收起并将焦点交回头部按钮。",
    "多指标切换与方案选择均采用原生 fieldset、legend 与 button aria-pressed 语义，指标条支持 ArrowLeft / ArrowRight 循环切换，底部实时说明使用原生 output。",
    "滚动数值、迷你柱图与折叠过渡均遵循 prefers-reduced-motion。",
  ],
};
