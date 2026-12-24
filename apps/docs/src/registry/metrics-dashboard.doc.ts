import type { ComponentDoc } from "./registry.types";

export const METRICS_DASHBOARD_DOC: ComponentDoc = {
  slug: "metrics-dashboard",
  name: "Metrics Dashboard",
  description:
    "业务指标概览仪表盘区块：支持 7/30/90 天周期切换、四列联动 KPI 指标卡、面积折线图与柱状图双模趋势图、上一周期对比叠加、键盘十字准星提示及热销商品与渠道双列占比明细。",
  category: "blocks",
  registryName: "metrics-dashboard",
  createdAt: "2026-12-24",
  usage: `import { MetricsDashboard, type MetricsDashboardData } from "@/components/ui/metrics-dashboard";

const data: MetricsDashboardData = {
  title: "销售概览",
  site: "北风严选商店",
  currency: "USD",
  points: [
    { date: "2026-12-01", revenue: 9420, orders: 142, refunded: 3 },
    { date: "2026-12-02", revenue: 10180, orders: 151, refunded: 3 },
  ],
  products: [{ name: "亚麻廓形衬衫", share: 0.22 }],
  channels: [{ name: "官方商城", share: 0.46 }],
};

export function Example() {
  return <MetricsDashboard data={data} onExport={(range, metric) => console.log(range, metric)} />;
}`,
  specimens: [
    {
      slug: "basic",
      name: "Clean 极简多卡片仪表盘（默认）",
      description:
        "点击四张 KPI 卡片切换主图指标，支持切换 7/30/90 天周期、面积图与柱状图双模式、上一周期对比叠加及导出确认反馈。",
      file: "metrics-dashboard/basic.tsx",
    },
    {
      slug: "classic",
      name: "Classic 外托盘与双柱对比模式",
      description:
        "以 Classic 托盘卡片默认开启柱状图与上一周期配对对比，展示共享主卡分隔布局与悬停柱体高亮聚焦效果。",
      file: "metrics-dashboard/classic.tsx",
      directory: false,
    },
    {
      slug: "states",
      name: "数据状态 · 成功、加载、空态与错误",
      description: "通过 status 切换加载骨架、空指标提示与带重试回调的错误视图。",
      file: "metrics-dashboard/states.tsx",
      directory: false,
    },
    {
      slug: "adapter",
      name: "Adapter · 接入外部接口与人民币口径",
      description:
        "通过 adapter 将外部经营分析接口结构映射为 MetricsDashboardData，默认展示 90 天聚合桶与人民币币种。",
      file: "metrics-dashboard/adapter.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "data / points",
      type: "MetricsDashboardData | TSource",
      defaultValue: "—",
      description:
        "包含按时间升序排列的每日指标序列（date、revenue、orders、refunded）及可选商品/渠道占比数据；传入 180 天可保障全部周期具备上一周期对比。",
    },
    {
      name: "adapter",
      type: "(source: TSource) => MetricsDashboardData",
      defaultValue: "—",
      description: "将外部业务数据结构转换为 MetricsDashboardData。",
    },
    {
      name: "variant",
      type: '"clean" | "classic"',
      defaultValue: '"clean"',
      description:
        "视觉风格变体：clean 为独立微描边多卡片布局，classic 为浅灰外托盘与共享主卡分隔布局。",
    },
    {
      name: "title / site / currency",
      type: "string",
      defaultValue: '"销售概览" / "北风严选商店" / "USD"',
      description: "顶栏标题、站点名及用于营业额/客单价/坐标轴格式化的 ISO 货币代码。",
    },
    {
      name: "defaultRange / range",
      type: '"7d" | "30d" | "90d"',
      defaultValue: '"30d"',
      description: "非受控或受控的统计时间范围；90d 在主图中自动按 3 天聚合为 30 个桶。",
    },
    {
      name: "defaultMetric / metric",
      type: '"revenue" | "orders" | "aov" | "refunds"',
      defaultValue: '"revenue"',
      description: "非受控或受控的当前选中指标；退款率采用反转趋势语义（下降为正向）。",
    },
    {
      name: "defaultChartKind / defaultCompare",
      type: '"area" | "bar" / boolean',
      defaultValue: '"area" / false',
      description: "初始图表类型（面积折线图或柱状图）与是否开启上一周期对比叠加。",
    },
    {
      name: "onExport",
      type: "(range: MetricsRange, metric: MetricsKey) => void",
      defaultValue: "—",
      description: "点击导出按钮时触发，按钮同时展示本地已导出状态确认。",
    },
  ],
  accessibility: [
    "周期选择与图表类型切换采用原生 radio 分组，支持方向键直接切换；对比开关采用带 aria-checked 的原生 switch 语义。",
    "KPI 指标卡采用 tablist 与 roving tabindex 关联图表 tabpanel；趋势图内置全覆层原生 range 滑块，支持 ArrowLeft/ArrowRight/Home/End/Escape 巡检并通过 <output aria-live='polite'> 播报日期与数值。",
    "涨跌幅徽章同时提供方向箭头、语义底纹与读屏方向文字，并完整遵守 prefers-reduced-motion。",
  ],
};
