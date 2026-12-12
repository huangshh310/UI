import ChangeSummaryBasicDemo from "@/demos/change-summary/basic";
import type { ComponentDoc } from "./registry.types";

export const CHANGE_SUMMARY_DOC: ComponentDoc = {
  slug: "change-summary",
  name: "Change Summary",
  description:
    "每行一个指标的变化汇总：大号 tabular-nums 数值、按好坏（而非涨跌方向）着色的趋势箭头与百分比；数值变化时滚动 tween，悬停行浮现上期基期值，可挂迷你走势。",
  category: "ai",
  registryName: "change-summary",
  dependencies: ["class-variance-authority", "lucide-react"],
  createdAt: "2026-12-12",
  usage: `import { ChangeSummary } from "@/components/ui/change-summary";

const metrics = [
  {
    id: "active-users",
    label: "活跃用户",
    value: 18200,
    previousValue: 17150,
    goodWhen: "up",
    sparkline: [12, 13, 14, 15, 17, 18],
  },
  { id: "churn", label: "流失率", value: 2.1, previousValue: 2.6, unit: "%", goodWhen: "down" },
];

export function Example() {
  return <ChangeSummary title="本周变化" period="近 7 天" metrics={metrics} />;
}`,
  specimens: [
    {
      slug: "basic",
      name: "周报指标变化面板",
      description:
        "四项指标混合好与坏的趋势语义：活跃用户与激活率上升为绿、流失率下降为绿、工单上升为红；每 6 秒切换快照演示数字滚动动画，悬停行可查看上期基期值。",
      file: "change-summary/basic.tsx",
      Demo: ChangeSummaryBasicDemo,
    },
  ],
  api: [
    {
      name: "metrics",
      type: "ChangeSummaryMetric[]",
      defaultValue: "必填",
      description:
        "指标行数组：label、value（数值或 ReactNode）、previousValue、unit、format、goodWhen、change/direction/intent 显式覆盖、sparkline",
    },
    { name: "title", type: "ReactNode", defaultValue: '"自上次查看以来"', description: "卡片标题" },
    { name: "period", type: "ReactNode", defaultValue: "—", description: "标题右侧时间范围小字" },
    {
      name: "density",
      type: '"default" | "compact"',
      defaultValue: '"default"',
      description: "密度",
    },
    { name: "footer", type: "ReactNode", defaultValue: "—", description: "卡片底部说明" },
    {
      name: "onMetricSelect",
      type: "(metric: ChangeSummaryMetric) => void",
      defaultValue: "—",
      description: "提供后每行变为可聚焦按钮，点击回传对应指标",
    },
    { name: "className", type: "string", defaultValue: "—", description: "根节点附加类名" },
  ],
  accessibility: [
    "根节点使用 section 并以标题作为可访问名称。",
    "指标列表使用 ul/li 结构，读屏会逐项播报名称、趋势与数值。",
    "走势图为装饰性内容，已标记 aria-hidden，不重复朗读。",
    "数值滚动动画在 prefers-reduced-motion 下直接跳变，不做补间。",
    "提供 onMetricSelect 时每行是原生 button，可使用 Tab 聚焦并以 Enter/Space 触发。",
  ],
};
