import type { ComponentDoc } from "./registry.types";

export const METERING_CHART_DOC: ComponentDoc = {
  slug: "metering-chart",
  name: "Metering Chart",
  description:
    "按日计量的柔和渐变柱状图，支持当日实时增长柱与向上扫光、实时旋转徽章、平滑滚动总计、键盘漫游、兄弟柱柔化以及按最大余数法严格归一化至 100% 的来源占比折叠明细卡片。",
  category: "charts",
  registryName: "metering-chart",
  usage: `import { MeteringChart, type MeteringChartData } from "@/components/ui/metering-chart";

const usageData: MeteringChartData = {
  title: "API 调用量",
  period: "9月1日 – 9月21日",
  totals: [
    { label: "累计交易额", value: 53826, format: (n) => \`¥\${Math.round(n).toLocaleString("en-US")}\` },
    { label: "累计事件数", value: 38000 },
  ],
  days: [
    {
      label: "9月1日",
      value: 1820,
      breakdown: [
        { label: "代码仓库", value: 620 },
        { label: "消息频道", value: 455 },
        { label: "知识文档", value: 345 },
        { label: "任务看板", value: 236 },
        { label: "自动化流水线", value: 164 },
      ],
    },
  ],
};

export function UsageMeterCard() {
  return <MeteringChart data={usageData} live />;
}`,
  createdAt: "2026-12-25",
  specimens: [
    {
      slug: "basic",
      name: "Clean · 实时增长柱、滚动总计与来源构成明细",
      description:
        "实时模式下最后一根柱子高亮并叠加向上扫光，顶部展示旋转实时徽章与平滑滚动总计；悬停或键盘漫游可查看 5 来源自动折叠为「其他」的 100% 占比卡。",
      file: "metering-chart/basic.tsx",
    },
    {
      slug: "classic",
      name: "Classic · 柔和托盘与青蓝自定义色阶",
      description:
        'surface="classic" 配合 live={false} 与自定义青蓝调色板，用于静态历史计量账单回顾。',
      file: "metering-chart/classic.tsx",
      directory: false,
    },
    {
      slug: "states",
      name: "数据状态 · 加载、空、错误与成功",
      description:
        "status 驱动加载骨架、空态与带重试的错误态，卡片头部标题与实时标记在各状态下保持可见。",
      file: "metering-chart/states.tsx",
      directory: false,
    },
    {
      slug: "adapter",
      name: "Adapter · 接入自有接口结构",
      description:
        "直接传入后端计量响应载荷并通过 adapter 转换为 MeteringChartData，同时演示 format 与 labels 覆盖。",
      file: "metering-chart/adapter.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "data",
      type: "MeteringChartData | TSource",
      defaultValue: "—",
      description: "计量数据，包含 title、days 及可选 period、totals；缺省或空序列时进入空态。",
    },
    {
      name: "adapter",
      type: "(source: TSource) => MeteringChartData",
      defaultValue: "—",
      description: "将自有后端结构转换为 MeteringChartData；提供时 data 可为任意结构。",
    },
    {
      name: "status",
      type: '"loading" | "empty" | "error" | "success"',
      defaultValue: "按 data 推导",
      description: "数据状态；省略时按 data 是否有效自动推导。",
    },
    {
      name: "error",
      type: "ReactNode",
      defaultValue: "—",
      description: "错误态展示的错误说明。",
    },
    {
      name: "onRetry",
      type: "() => void",
      defaultValue: "—",
      description: "提供时错误态渲染重试按钮。",
    },
    {
      name: "live",
      type: "boolean",
      defaultValue: "false",
      description: "开启实时模式：头部渲染旋转实时徽章，末柱应用 accent 主色并叠加向上扫光。",
    },
    {
      name: "badge",
      type: "string",
      defaultValue: "labels.live",
      description: "覆盖实时徽章显示文案。",
    },
    {
      name: "format",
      type: "(n: number) => string",
      defaultValue: "千分位整数",
      description: "覆盖悬浮提示卡片中的日计量数值格式。",
    },
    {
      name: "axisFormat",
      type: "(n: number) => string",
      defaultValue: "紧凑 k/M 格式",
      description: "覆盖左侧 Y 轴 4 档刻度标签格式。",
    },
    {
      name: "colors",
      type: "readonly string[]",
      defaultValue: "7 阶蓝紫柔和渐变",
      description: "柱子自左向右插值使用的十六进制色阶数组。",
    },
    {
      name: "accent",
      type: "string",
      defaultValue: '"#5e5cff"',
      description: "live 模式下当日实时柱使用的主色。",
    },
    {
      name: "height",
      type: "number",
      defaultValue: "168",
      description: "柱状图绘图区域像素高度。",
    },
    {
      name: "breakdownLimit",
      type: "number",
      defaultValue: "4",
      description: "来源构成明细保留的前 N 项数量，超出尾部自动折叠为「其他」。",
    },
    {
      name: "activeIndex",
      type: "number | null",
      defaultValue: "—",
      description: "受控的当前激活柱索引。",
    },
    {
      name: "onActiveIndexChange",
      type: "(index: number | null) => void",
      defaultValue: "—",
      description: "悬停或键盘切换激活柱时触发。",
    },
    {
      name: "surface",
      type: '"clean" | "classic"',
      defaultValue: '"clean"',
      description: "卡片表面风格。",
    },
    {
      name: "labels",
      type: "Partial<MeteringChartLabels>",
      defaultValue: "中文默认文案",
      description: "覆盖默认标题、实时标签、「其他」折叠项、绘图无障碍描述与状态提示文案。",
    },
  ],
  accessibility: [
    "卡片根使用原生 section 并通过 aria-labelledby 关联标题，加载态标记 aria-busy，错误态以 role=alert 播报。",
    "绘图区采用可聚焦的原生 figure（tabIndex=0），支持 Home / End / ArrowLeft / ArrowRight / Escape 完整键盘漫游。",
    "浮动明细与数值胶囊采用原生 output aria-live=polite 实时播报，所有入场错峰、扫光与滚动数字均遵循 prefers-reduced-motion。",
  ],
};
