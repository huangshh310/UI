import type { ComponentDoc } from "./registry.types";

export const STATS_OVERVIEW_BLOCK_DOC: ComponentDoc = {
  slug: "stats-overview-block",
  name: "Stats Overview Block",
  description:
    "多维度业务 KPI 指标概览区块。数据由使用者提供并可经 adapter 从自有接口转换，支持 NumberFlow 滚动数字、平滑面积微图、周期切换与加载 / 空 / 错误状态。",
  category: "blocks",
  registryName: "stats-overview-block",
  createdAt: "2026-11-22",
  usage: `import { StatsOverviewBlock, type StatsOverviewData } from "@/components/ui/stats-overview-block";

interface AnalyticsResponse {
  compare: string;
  items: { id: string; name: string; value: number; delta: string; ratio: number; trend: number[] }[];
}

const toStatsData = (res: AnalyticsResponse): StatsOverviewData => ({
  compareLabel: res.compare,
  metrics: res.items.map((row) => ({
    id: row.id,
    label: row.name,
    value: row.value,
    delta: row.delta,
    goalPct: Math.round(row.ratio * 100),
    sparkline: row.trend,
  })),
});

export function Example({ response, isLoading, error, refetch }: {
  response?: AnalyticsResponse;
  isLoading: boolean;
  error?: string;
  refetch: () => void;
}) {
  return (
    <StatsOverviewBlock
      title="核心经营指标"
      periods={[
        { id: "7d", label: "近 7 天" },
        { id: "30d", label: "近 30 天" },
      ]}
      data={response}
      adapter={toStatsData}
      status={isLoading ? "loading" : error ? "error" : undefined}
      error={error}
      onRetry={refetch}
      onPeriodChange={(period) => refetch()}
      onMetricSelect={(item) => console.log(item.id)}
    />
  );
}`,
  specimens: [
    {
      slug: "basic",
      name: "月度指标与周期滚动对比",
      description: "受控周期切换并响应指标点击事件，四组 KPI 数字按位滚轮平滑更新。",
      file: "stats-overview-block/basic.tsx",
    },
    {
      slug: "states",
      name: "数据状态 · 加载、空、错误与成功",
      description: "status 驱动加载骨架、空态与带重试的错误态，标题栏与周期切换器保持可见。",
      file: "stats-overview-block/states.tsx",
      directory: false,
    },
    {
      slug: "adapter",
      name: "Adapter · 接入自有接口结构",
      description: "通过 adapter 将自定义后端响应转换为 StatsOverviewData，并覆盖数值格式与文案。",
      file: "stats-overview-block/adapter.tsx",
      directory: false,
    },
    {
      slug: "quarter",
      name: "季度经营看板 · Minimal 变体",
      description: '使用 variant="minimal" 聚焦季度目标达成进度与环比表现。',
      file: "stats-overview-block/quarter.tsx",
      directory: false,
    },
    {
      slug: "bento",
      name: "一体化 Bento 发丝网格与紧凑密度",
      description: '组合 variant="bento"、columns={2} 与 compact 呈现高密度控制台指标带。',
      file: "stats-overview-block/bento.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "data",
      type: "StatsOverviewData | TSource",
      defaultValue: "—",
      description: "指标列表与周期对比数据；缺省或为空列表时进入空态。",
    },
    {
      name: "adapter",
      type: "(source: TSource) => StatsOverviewData",
      defaultValue: "—",
      description: "将自有接口数据结构转换为 StatsOverviewData。",
    },
    {
      name: "status",
      type: '"loading" | "empty" | "error" | "success"',
      defaultValue: "按 data 推导",
      description: "数据状态；省略时有指标为 success，无指标为 empty。",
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
      description: "自定义加载态视图。",
    },
    {
      name: "emptyState",
      type: "ReactNode",
      defaultValue: "空态卡片",
      description: "自定义空态视图。",
    },
    {
      name: "errorState",
      type: "ReactNode",
      defaultValue: "错误提示",
      description: "自定义错误态视图。",
    },
    {
      name: "title",
      type: "ReactNode",
      defaultValue: '"数据概览"',
      description: "区块主标题。",
    },
    {
      name: "description",
      type: "ReactNode",
      defaultValue: "—",
      description: "区块副标题说明。",
    },
    {
      name: "periods",
      type: "readonly StatsPeriodOption[]",
      defaultValue: "—",
      description: "统计周期选项，提供时在标题栏渲染周期切换组。",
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
      description: "非受控的初始统计周期 ID。",
    },
    {
      name: "variant",
      type: '"cards" | "bento" | "minimal"',
      defaultValue: '"cards"',
      description: "指标容器视觉变体。",
    },
    {
      name: "columns",
      type: "2 | 4",
      defaultValue: "4",
      description: "宽屏下的网格列数。",
    },
    {
      name: "compact",
      type: "boolean",
      defaultValue: "false",
      description: "是否启用紧凑密度并隐藏底部目标进度区。",
    },
    {
      name: "formatValue",
      type: "(value: number, item: StatsOverviewItem) => string",
      defaultValue: "NumberFlow 默认格式",
      description: "覆盖指标主数值的格式化展示。",
    },
    {
      name: "labels",
      type: "Partial<StatsOverviewBlockLabels>",
      defaultValue: "中文默认文案",
      description: "覆盖默认标题、周期分组名称、对比文案及状态文案。",
    },
    {
      name: "onPeriodChange",
      type: "(period: string) => void",
      defaultValue: "—",
      description: "切换统计周期时触发。",
    },
    {
      name: "onMetricSelect",
      type: "(item: StatsOverviewItem) => void",
      defaultValue: "—",
      description: "点击指标卡片时回调条目数据；未提供时卡片不渲染为按钮。",
    },
    {
      name: "onRetry",
      type: "() => void",
      defaultValue: "—",
      description: "错误态点击重试按钮时触发。",
    },
  ],
  accessibility: [
    "区块使用 section + aria-labelledby 关联标题，加载态标记 aria-busy，错误态以 role=alert 播报。",
    "周期切换组使用 fieldset 与 aria-pressed，指标卡片提供 onMetricSelect 时渲染为原生 button 并保留焦点环。",
    "趋势徽章同时以方向图标与数值文案表达增减，遵守 prefers-reduced-motion。",
  ],
};
