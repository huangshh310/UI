import type { ComponentDoc } from "./registry.types";

export const KPI_CHART_DOC: ComponentDoc = {
  slug: "kpi-chart",
  name: "KPI Chart",
  category: "charts",
  registryName: "kpi-chart",
  createdAt: "2026-12-25",
  description:
    "多序列折线指标卡片，结合主数值与涨跌胶囊、三档水平网格与自适应左右定位的降序提示卡；支持指针悬停与键盘漫游、越低越好语义反转、adapter 数据适配及加载 / 空 / 错误状态。",
  usage: `import { formatCompactNumber, KpiChart, type KpiChartData } from "@/components/ui/kpi-chart";

const revenue: KpiChartData = {
  title: "渠道营收",
  value: "¥96.4k",
  delta: 7900,
  labels: ["3月3日", "3月4日", "3月5日", "3月6日", "3月7日", "3月8日", "3月9日"],
  tooltipLabels: [
    "3月3日 周一",
    "3月4日 周二",
    "3月5日 周三",
    "3月6日 周四",
    "3月7日 周五",
    "3月8日 周六",
    "3月9日 周日",
  ],
  series: [
    { label: "自然搜索", color: "#4fb0fe", values: [4300, 4800, 3900, 4600, 5400, 5100, 5900] },
    { label: "投放广告", color: "#ee3e9e", values: [3700, 3400, 4500, 4900, 4100, 4600, 4200] },
  ],
  footer: "前 5 大获客渠道",
};

export function RevenueKpiCard() {
  return <KpiChart data={revenue} format={(n) => \`¥\${formatCompactNumber(n)}\`} />;
}`,
  specimens: [
    {
      slug: "basic",
      name: "Clean · 多序列渠道营收折线卡",
      description:
        "展示 5 条获客渠道 7 日走势、三档 Y 轴美观刻度与可选底栏；悬停或聚焦图表区按值降序呈现当日明细，靠近右侧时提示卡自动左翻。",
      file: "kpi-chart/basic.tsx",
    },
    {
      slug: "classic",
      name: "Classic · 托盘嵌卡与静息展开提示",
      description:
        'surface="classic" 搭配 defaultIndex={3}，初始即在 3月6日 周四位置显示垂直引导线、高亮圆点与降序提示卡。',
      file: "kpi-chart/classic.tsx",
      directory: false,
    },
    {
      slug: "states",
      name: "数据状态 · 加载、空、错误与成功",
      description:
        "通过 status 驱动加载骨架、空态提示与带重试动作的错误态，卡片标题在各状态下保持可见。",
      file: "kpi-chart/states.tsx",
      directory: false,
    },
    {
      slug: "adapter",
      name: "Adapter · 接入延迟报表与越低越优语义",
      description:
        "直接传入后端网关延迟报表并经 adapter 转换为 KpiChartData，配合 lowerIsBetter 将负向变化渲染为正向绿色胶囊。",
      file: "kpi-chart/adapter.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "data",
      type: "KpiChartData | TSource",
      defaultValue: "—",
      description:
        "包含 title、value、labels、series 及可选 delta、tooltipLabels、footer 的数据模型或源数据。",
    },
    {
      name: "adapter",
      type: "(source: TSource) => KpiChartData",
      defaultValue: "—",
      description: "将自有接口结构转换为 KpiChartData；提供时 data 可为任意结构。",
    },
    {
      name: "status",
      type: '"loading" | "empty" | "error" | "success"',
      defaultValue: "按 data 推导",
      description: "数据状态；省略时在 labels 与 series 非空时为 success，否则为 empty。",
    },
    {
      name: "error",
      type: "ReactNode",
      defaultValue: "—",
      description: "错误态展示的错误信息。",
    },
    {
      name: "onRetry",
      type: "() => void",
      defaultValue: "—",
      description: "提供时错误态渲染重试按钮。",
    },
    {
      name: "title",
      type: "ReactNode",
      defaultValue: "data.title",
      description: "覆盖卡片标题，同时在加载、空、错误态保持可见。",
    },
    {
      name: "format",
      type: "(n: number) => string",
      defaultValue: "紧凑数值格式化",
      description: "格式化 Y 轴刻度、提示卡序列数值及默认涨跌文案。",
    },
    {
      name: "deltaFormat",
      type: "(n: number) => string",
      defaultValue: "按 format 自动加符号",
      description: "覆盖主数值右侧涨跌胶囊的文本格式。",
    },
    {
      name: "lowerIsBetter",
      type: "boolean",
      defaultValue: "false",
      description: "为 true 时负向变化呈现正向绿色语义，适用于延迟、错误率等指标。",
    },
    {
      name: "activeIndex",
      type: "number | null",
      defaultValue: "—",
      description: "受控的当前激活数据点索引；传 null 表示隐藏引导线与提示卡。",
    },
    {
      name: "defaultIndex",
      type: "number",
      defaultValue: "—",
      description: "非受控模式的静息激活索引，初始渲染即展开该时间点提示卡。",
    },
    {
      name: "onActiveIndexChange",
      type: "(index: number | null) => void",
      defaultValue: "—",
      description: "指针移动、离开或键盘漫游改变激活索引时触发。",
    },
    {
      name: "surface",
      type: '"clean" | "classic"',
      defaultValue: '"clean"',
      description: "Clean 简洁白卡或 Classic 托盘虚线网格外观。",
    },
    {
      name: "labels",
      type: "Partial<KpiChartLabels>",
      defaultValue: "中文默认文案",
      description: "覆盖默认标题、绘图区无障碍说明及数据状态文案。",
    },
  ],
  accessibility: [
    "卡片根元素使用原生 section 并关联标题 ID；绘图交互区使用可聚焦的原生 figure（tabIndex=0），支持 ArrowLeft / ArrowRight / Home / End / Escape 键盘漫游与收起。",
    "浮动提示卡使用原生 output（aria-live=polite），切换激活时间点时同步播报最新排序明细，且在索引超过横轴 62% 时自动切换至左侧定位防止溢出。",
    "折线从左到右揭示动效遵循 prefers-reduced-motion。",
  ],
};
