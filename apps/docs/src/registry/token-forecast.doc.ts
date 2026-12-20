import type { ComponentDoc } from "./registry.types";

export const TOKEN_FORECAST_DOC: ComponentDoc = {
  slug: "token-forecast",
  name: "Token Forecast",
  description:
    "历史用量与未来预测趋势图，数据由使用者提供并可经 adapter 转换，支持历史实线、中位数预测虚线、大概率/可能双层置信扇形带、里程碑事件标记及加载 / 空 / 错误状态。",
  category: "charts",
  registryName: "token-forecast",
  usage: `import { TokenForecast, type TokenForecastData } from "@/components/ui/token-forecast";

interface BillingForecastResponse {
  series: { month: string; actual?: number; projected?: number; low?: number; high?: number }[];
  rollouts: { idx: number; title: string }[];
}

const toForecastData = (res: BillingForecastResponse): TokenForecastData => ({
  points: res.series.map((row) => ({
    label: row.month,
    tick: row.month,
    value: row.actual,
    forecast: row.projected,
    low: row.low,
    high: row.high,
  })),
  events: res.rollouts.map((item) => ({ at: item.idx, label: item.title })),
});

export function ForecastCard({
  response,
  isLoading,
  error,
  refetch,
  period,
  setPeriod,
}: {
  response?: BillingForecastResponse;
  isLoading: boolean;
  error?: string;
  refetch: () => void;
  period: string;
  setPeriod: (id: string) => void;
}) {
  return (
    <TokenForecast
      title="月度 Token 消耗预测"
      data={response}
      adapter={toForecastData}
      status={isLoading ? "loading" : error ? "error" : undefined}
      error={error}
      onRetry={refetch}
      periods={[
        { id: "6m", label: "6 个月" },
        { id: "12m", label: "12 个月" },
      ]}
      period={period}
      onPeriodChange={setPeriod}
      onEventSelect={(ev) => console.log("milestone:", ev.label)}
      unit="M tokens"
    />
  );
}`,
  createdAt: "2026-12-20",
  specimens: [
    {
      slug: "basic",
      name: "Clean · 双层置信扇形与周期切换",
      description:
        'surface="clean" 风格：支持 6 个月 / 12 个月窗口切换，沿图表移动鼠标或切换焦点可实时查看历史实测值与预测上下界区间。',
      file: "token-forecast/basic.tsx",
    },
    {
      slug: "states",
      name: "数据状态 · 加载、空、错误与成功",
      description:
        "status 驱动数据区域的加载骨架、空态与带重试的错误态；标题与周期切换栏在各状态下保持可见。",
      file: "token-forecast/states.tsx",
      directory: false,
    },
    {
      slug: "adapter",
      name: "Adapter · 接入自有接口结构",
      description:
        "data 直接传入后端原始预测响应，adapter 转换为 TokenForecastData；同时演示 formatValue 与 labels 覆盖。",
      file: "token-forecast/adapter.tsx",
      directory: false,
    },
    {
      slug: "classic",
      name: "Classic · 柔和托盘与里程碑事件锚点",
      description:
        'surface="classic" 风格：外层柔和托盘包裹内层图表画布，顶部展示模型切换与任务批处理等关键事件标记。',
      file: "token-forecast/classic.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "data",
      type: "TokenForecastData | TSource",
      defaultValue: "—",
      description: "预测数据：包含时间序列点 points 及可选里程碑 events；缺省或空序列时进入空态。",
    },
    {
      name: "adapter",
      type: "(source: TSource) => TokenForecastData",
      defaultValue: "—",
      description: "将自有接口响应转换为 TokenForecastData；提供时 data 可为任意结构。",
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
      description: "错误态展示的错误信息。",
    },
    {
      name: "onRetry",
      type: "() => void",
      defaultValue: "—",
      description: "提供时错误态渲染重试按钮。",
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
      name: "labels",
      type: "Partial<TokenForecastLabels>",
      defaultValue: "中文默认文案",
      description: "覆盖标题、周期组、指标卡标签、置信区间说明及状态提示文案。",
    },
    {
      name: "title",
      type: "ReactNode",
      defaultValue: '"Token 趋势预测"',
      description: "卡片标题。",
    },
    {
      name: "periods",
      type: "readonly ForecastPeriodOption[]",
      defaultValue: "—",
      description: "时间跨度切换选项，数量大于 1 时渲染切换按钮组。",
    },
    {
      name: "period",
      type: "string",
      defaultValue: "—",
      description: "受控的当前统计周期 ID。",
    },
    {
      name: "defaultPeriod",
      type: "string",
      defaultValue: "periods[0].id",
      description: "非受控模式下的初始统计周期 ID。",
    },
    {
      name: "unit",
      type: "string",
      defaultValue: '"tokens"',
      description: "数值单位。",
    },
    {
      name: "formatValue",
      type: "(value: number) => string",
      defaultValue: "千/百万紧凑格式",
      description: "覆盖 Y 轴、悬浮提示与指标卡的数值格式化函数。",
    },
    {
      name: "surface",
      type: '"clean" | "classic"',
      defaultValue: '"clean"',
      description: "视觉表面风格。",
    },
    {
      name: "onPeriodChange",
      type: "(id: string) => void",
      defaultValue: "—",
      description: "切换统计周期时触发。",
    },
    {
      name: "onEventSelect",
      type: "(event: ForecastEvent) => void",
      defaultValue: "—",
      description: "点击里程碑事件锚点时触发，返回对应事件对象。",
    },
  ],
  accessibility: [
    "卡片以标题作为可访问名称（aria-labelledby），加载态标记 aria-busy，错误态以 role=alert 播报。",
    "时间周期切换采用 fieldset 与 aria-pressed 按钮组，里程碑事件锚点支持键盘聚焦与回车触发。",
    "SVG 绘图使用等比例 viewBox，并在窄屏下自动维持完整可视区域不产生横向溢出。",
  ],
};
