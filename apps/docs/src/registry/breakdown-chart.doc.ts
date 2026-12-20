import { BreakdownChartBasic } from "@/demos/breakdown-chart/basic";
import { BreakdownChartClassic } from "@/demos/breakdown-chart/classic";
import type { ComponentDoc } from "./registry.types";

export const BREAKDOWN_CHART_DOC: ComponentDoc = {
  slug: "breakdown-chart",
  name: "Breakdown Chart",
  category: "charts",
  registryName: "breakdown-chart",
  createdAt: "2026-12-20",
  dependencies: ["lucide-react", "motion", "clsx", "tailwind-merge"],
  description:
    "带指标、分组与堆叠维度选择器的堆叠柱状分布图，支持柱体与数据表双向悬停联动、悬浮明细浮层以及可点击切换的图例过滤。",
  usage: `import { BreakdownChart } from "@/components/ui/breakdown-chart";

export function Demo() {
  return (
    <BreakdownChart
      title="迭代 24"
      records={records}
      dimensions={dimensions}
      measures={measures}
      defaultSlice="status"
      defaultSegment="priority"
    />
  );
}`,
  specimens: [
    {
      slug: "basic",
      name: "Clean · 多维堆叠柱图与联动明细表",
      description:
        "自由切换指标（任务数/故事点）、分组与堆叠维度，悬停或聚焦柱体可查看降序明细浮层，点击底部图例可动态隐藏并重算纵轴刻度。",
      file: "breakdown-chart/basic.tsx",
      Demo: BreakdownChartBasic,
    },
    {
      slug: "classic",
      name: "Classic · 托盘嵌卡、虚线网格与直角柱体",
      description:
        "采用 Classic 灰底外托盘、胶囊选择器、虚线水平网格与直角柱帽配色，明细表支持横向键盘滚动。",
      file: "breakdown-chart/classic.tsx",
      Demo: BreakdownChartClassic,
      directory: false,
    },
  ],
  api: [
    {
      name: "records",
      type: "readonly BreakdownRecord[]",
      defaultValue: "—",
      description: "扁平记录列表，每条记录包含各维度键及可选数值指标字段。",
    },
    {
      name: "dimensions",
      type: "readonly BreakdownDimension[]",
      defaultValue: "—",
      description: "维度定义数组，包含 key、label 以及有序 values（支持可选色值与图标）。",
    },
    {
      name: "measures",
      type: "readonly BreakdownMeasure[]",
      defaultValue: "—",
      description: "度量指标数组（key、label、unit 与求和字段 field；省略 field 时按记录计数）。",
    },
    {
      name: "title",
      type: "string",
      defaultValue: '"工作量分布"',
      description: "卡片或 Classic 外托盘顶部标题。",
    },
    {
      name: "defaultMeasure / defaultSlice / defaultSegment",
      type: "string",
      defaultValue: "首项指标 / 首项维度 / 次项维度",
      description: '初始展示的指标、横轴分组维度与堆叠维度（可设为 "none" 取消堆叠）。',
    },
    {
      name: "surface",
      type: '"clean" | "classic"',
      defaultValue: '"clean"',
      description: "Clean 圆角柱帽简洁卡或 Classic 托盘虚线网格直角柱外观。",
    },
  ],
  accessibility: [
    "每根柱体均为可聚焦按钮并读出分组名称与当前可见总值，键盘聚焦即展开悬浮明细浮层。",
    "下方联动数据表完整呈现全部数值，避免信息仅依赖色彩或鼠标悬停传达。",
    "底部图例按钮暴露 aria-pressed 状态，切换后同步更新总计、柱体堆叠与纵轴刻度。",
  ],
};
