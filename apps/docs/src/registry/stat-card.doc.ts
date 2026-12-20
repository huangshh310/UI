import StatCardBasicDemo from "@/demos/stat-card/basic";
import StatCardClassicDemo from "@/demos/stat-card/classic";
import type { ComponentDoc } from "./registry.types";

export const STAT_CARD_DOC: ComponentDoc = {
  slug: "stat-card",
  name: "Stat Card",
  description:
    "指标统计卡片与迷你趋势图（StatSparkline）组合，支持数值平滑滚动、正向/反向增幅语义（lowerIsBetter）、stacked / inline 布局与加载骨架态。",
  category: "charts",
  registryName: "stat-card",
  dependencies: ["motion", "lucide-react", "clsx", "tailwind-merge"],
  usage: `import { StatCard, StatSparkline } from "@/components/ui/stat-card";

<StatCard
  label="P95 首字延迟"
  value={312}
  format={(n) => \`\${Math.round(n)} ms\`}
  change={-9.2}
  lowerIsBetter
  chart={<StatSparkline data={series} variant="area" />}
/>`,
  createdAt: "2026-12-20",
  specimens: [
    {
      slug: "basic",
      name: "Clean · 2×2 指标网格与周期数值滚动",
      description:
        'surface="clean" 风格：在近 7 天与近 30 天间切换，驱动四个指标卡片数值滚动与面积/柱状迷你趋势图更新，延迟指标启用 lowerIsBetter。',
      file: "stat-card/basic.tsx",
      Demo: StatCardBasicDemo,
    },
    {
      slug: "classic",
      name: "Classic · 柔和卡片与行内布局对比",
      description:
        'surface="classic" 风格：对比默认 stacked 纵向布局与 layout="inline" 紧凑横排布局。',
      file: "stat-card/classic.tsx",
      Demo: StatCardClassicDemo,
      directory: false,
    },
  ],
  api: [
    {
      name: "label / value / format",
      type: "string / number | string / (n: number) => string",
      defaultValue: "必填 / —",
      description: "指标标题、数值与格式化函数。",
    },
    {
      name: "change / lowerIsBetter / changeLabel",
      type: "number / boolean / string",
      defaultValue: "— / false / —",
      description: "环比涨跌幅百分比、是否越小越优与对比说明文案。",
    },
    {
      name: "chart / layout",
      type: 'ReactNode / "stacked" | "inline"',
      defaultValue: '— / "stacked"',
      description: "内置迷你趋势图插槽（可搭配 StatSparkline）与排版布局。",
    },
    {
      name: "loading / selected / onClick / href",
      type: "boolean / boolean / () => void / string",
      defaultValue: "false",
      description: "骨架屏态、选中高亮态与可点击跳转交互。",
    },
    {
      name: "surface",
      type: '"clean" | "classic"',
      defaultValue: '"clean"',
      description: "视觉表面风格。",
    },
  ],
  accessibility: [
    "数值滚动过渡遵循 prefers-reduced-motion，开启减弱动效时直接呈现最终值。",
    "迷你趋势图支持鼠标悬停与焦点读数，涨跌幅同时提供正负号与颜色语义。",
  ],
};
