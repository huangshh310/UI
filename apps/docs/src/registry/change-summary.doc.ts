import type { ComponentDoc } from "./registry.types";

export const CHANGE_SUMMARY_DOC: ComponentDoc = {
  slug: "change-summary",
  name: "Change Summary",
  description:
    "每行一个指标的变化汇总。指标数据由使用者提供并可经 adapter 从自有接口转换；按好坏（而非涨跌方向）着色趋势，数值变化时滚动 tween，悬停行浮现基期值，支持加载 / 空 / 错误状态与行点击回调。",
  category: "ai",
  registryName: "change-summary",
  createdAt: "2026-12-12",
  usage: `import { ChangeSummary, type ChangeSummaryItem } from "@/components/ui/change-summary";

// 业务接口返回的原始结构，字段命名由你的后端决定
interface KpiResponse {
  kpis: { code: string; title: string; current: number; baseline: number; higherIsBetter: boolean }[];
}

const toItems = (res: KpiResponse): ChangeSummaryItem[] =>
  res.kpis.map((kpi) => ({
    id: kpi.code,
    label: kpi.title,
    value: kpi.current,
    previousValue: kpi.baseline,
    goodWhen: kpi.higherIsBetter ? "up" : "down",
  }));

export function WeeklyDigest({ response, isLoading, error, refetch, openMetric }: {
  response?: KpiResponse;
  isLoading: boolean;
  error?: string;
  refetch: () => void;
  openMetric: (id: string) => void;
}) {
  return (
    <ChangeSummary
      title="本周变化"
      period="近 7 天"
      data={response}
      adapter={toItems}
      status={isLoading ? "loading" : error ? "error" : undefined}
      error={error}
      onRetry={refetch}
      onMetricSelect={(item) => openMetric(item.id)}
    />
  );
}`,
  specimens: [
    {
      slug: "basic",
      name: "周报指标变化面板",
      description:
        "四项指标混合好与坏的趋势语义：活跃用户与激活率上升为绿、流失率下降为绿、工单上升为红；每 6 秒切换快照演示数字滚动动画，悬停行可查看上期基期值。",
      file: "change-summary/basic.tsx",
    },
    {
      slug: "states",
      name: "数据状态 · 加载、空、错误与成功",
      description:
        "status 驱动指标列表的加载骨架、空态与带重试的错误态；标题与周期在各状态下保持可见。",
      file: "change-summary/states.tsx",
      directory: false,
    },
    {
      slug: "adapter",
      name: "Adapter · 接入自有接口结构",
      description:
        "data 直接传入后端原始响应，adapter 转换为 ChangeSummaryItem[]；同时演示 formatValue、labels 与紧凑密度。",
      file: "change-summary/adapter.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "data",
      type: "ChangeSummaryItem[] | TSource",
      defaultValue: "—",
      description:
        "指标行数组：label、value（数值或 ReactNode）、previousValue、unit、format、goodWhen、change / direction / intent 显式覆盖、sparkline；为空时进入空态。",
    },
    {
      name: "adapter",
      type: "(source: TSource) => ChangeSummaryItem[]",
      defaultValue: "—",
      description: "把自有接口数据转换为 ChangeSummaryItem[]；提供时 data 可以是任意结构。",
    },
    {
      name: "status",
      type: '"loading" | "empty" | "error" | "success"',
      defaultValue: "按 data 推导",
      description: "数据状态；省略时有数据为 success，无数据为 empty。",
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
      defaultValue: "labels.title",
      description: "卡片标题，非成功态保持可见。",
    },
    {
      name: "period",
      type: "ReactNode",
      defaultValue: "—",
      description: "标题右侧时间范围小字。",
    },
    {
      name: "footer",
      type: "ReactNode",
      defaultValue: "—",
      description: "卡片底部说明。",
    },
    {
      name: "density",
      type: '"default" | "compact"',
      defaultValue: '"default"',
      description: "行密度；compact 收紧行高。",
    },
    {
      name: "formatValue",
      type: "(value: number, item: ChangeSummaryItem) => string",
      defaultValue: "按运行环境地区的紧凑记数",
      description: "覆盖当前值与基期值格式化；单项 format 优先。",
    },
    {
      name: "labels",
      type: "Partial<ChangeSummaryLabels>",
      defaultValue: "中文默认文案",
      description:
        "覆盖默认标题 title、基期提示 baseline(value) 与 loading / empty / error / retry 状态文案。",
    },
    {
      name: "className",
      type: "string",
      defaultValue: "—",
      description: "根节点附加类名。",
    },
    {
      name: "onRetry",
      type: "() => void",
      defaultValue: "—",
      description: "提供时错误态渲染重试按钮。",
    },
    {
      name: "onMetricSelect",
      type: "(item: ChangeSummaryItem) => void",
      defaultValue: "—",
      description: "提供后每行变为可聚焦按钮，点击回传对应指标。",
    },
  ],
  accessibility: [
    "根节点使用 section 并通过 aria-labelledby 以标题作为可访问名称；加载态标记 aria-busy，错误态以 role=alert 播报。",
    "指标列表使用 ul/li 结构，读屏会逐项播报名称、趋势与数值。",
    "走势图为装饰性内容，已标记 aria-hidden，不重复朗读。",
    "数值滚动动画在 prefers-reduced-motion 下直接跳变，不做补间。",
    "提供 onMetricSelect 时每行是原生 button，可使用 Tab 聚焦并以 Enter/Space 触发，聚焦时同样浮现基期值。",
    "趋势除颜色外同时以箭头方向与带符号百分比传达，颜色只取 success / destructive 语义 Token。",
  ],
};
