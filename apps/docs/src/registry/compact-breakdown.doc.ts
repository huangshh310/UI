/**
 * CompactBreakdown 的文档数据。
 */
import type { ComponentDoc } from "./registry.types";

export const COMPACT_BREAKDOWN_DOC: ComponentDoc = {
  slug: "compact-breakdown",
  name: "Compact Breakdown",
  description:
    "紧凑构成拆解卡片：分项数据由使用者提供并可经 adapter 从自有接口转换，单张小卡片内展示总计、环比徽标、保序伸缩的横向堆叠条与按数值降序排名的明细列表，支持多周期平滑滚动重排、双向悬停/键盘聚焦联动、加载 / 空 / 错误状态与分项选择回调。",
  category: "charts",
  registryName: "compact-breakdown",
  usage: `import { CompactBreakdown, type CompactBreakdownData } from "@/components/ui/compact-breakdown";

// 业务接口返回的原始结构，字段命名由你的后端决定
interface RevenueResponse {
  channels: { code: string; name: string; cents: number }[];
}

const toItems = (res: RevenueResponse): CompactBreakdownData =>
  res.channels.map((row) => ({ id: row.code, label: row.name, value: row.cents / 100 }));

export function RevenueCard({ response, isLoading, error, refetch, period, setPeriod }: {
  response?: RevenueResponse;
  isLoading: boolean;
  error?: string;
  refetch: () => void;
  period: string;
  setPeriod: (id: string) => void;
}) {
  return (
    <CompactBreakdown
      title="渠道收入分布"
      data={response}
      adapter={toItems}
      status={isLoading ? "loading" : error ? "error" : undefined}
      error={error}
      onRetry={refetch}
      periods={[
        { id: "7d", label: "7天" },
        { id: "30d", label: "30天" },
      ]}
      period={period}
      onPeriodChange={setPeriod}
      onItemSelect={(item) => openChannelDetail(item.id)}
      labels={{ total: "总收入" }}
    />
  );
}`,
  createdAt: "2026-12-20",
  specimens: [
    {
      slug: "clean-periods",
      name: "Clean · 周期切换、滚动数字与双向联动",
      description:
        "点击 7天 / 30天 / 90天 观察总计平滑滚动、堆叠条保序伸缩与明细行按新排名滑移换位；悬停或聚焦任意分项即可就地预览其数值与占比。",
      file: "compact-breakdown/basic.tsx",
    },
    {
      slug: "states",
      name: "数据状态 · 加载、空、错误与成功",
      description:
        "status 驱动数据区域的加载骨架、空态与带重试的错误态；标题与周期切换在各状态下保持可见。",
      file: "compact-breakdown/states.tsx",
      directory: false,
    },
    {
      slug: "adapter",
      name: "Adapter · 接入自有接口结构与分项选择",
      description:
        "data 直接传入后端原始响应，adapter 转换为分项数组；点击明细行触发 onItemSelect，并演示 labels 覆盖。",
      file: "compact-breakdown/adapter.tsx",
      directory: false,
    },
    {
      slug: "classic-surface",
      name: "Classic · 外层灰托盘、凹槽滑块与胶囊徽标",
      description:
        'surface="classic" 采用外层浅灰托盘包裹白底内卡、凹槽式周期滑块、8px 堆叠条与胶囊环比徽标，并将底部汇总置于外托盘上。',
      file: "compact-breakdown/classic.tsx",
      directory: false,
    },
    {
      slug: "custom-colors",
      name: "无周期开关、自定义色板与页脚插槽",
      description: "省略 periods 隐藏周期切换器，通过 item.color 指定语义色并自定义底部配额信息。",
      file: "compact-breakdown/custom-colors.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "data",
      type: "CompactBreakdownData | TSource",
      defaultValue: "—",
      description:
        "分项数组（{ id?, label, value, color? }）；堆叠条保留原始顺序，列表按 value 降序排名；缺省或为空时进入空态。",
    },
    {
      name: "adapter",
      type: "(source: TSource) => CompactBreakdownData",
      defaultValue: "—",
      description: "把自有接口数据转换为分项数组；提供时 data 可以是任意结构。",
    },
    {
      name: "status",
      type: '"loading" | "empty" | "error" | "success"',
      defaultValue: "按 data 推导",
      description: "数据状态；省略时有分项为 success，无分项为 empty。",
    },
    { name: "error", type: "ReactNode", defaultValue: "—", description: "错误态展示的错误信息。" },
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
    { name: "title", type: "ReactNode", defaultValue: '"占比分布"', description: "卡片标题。" },
    {
      name: "periods",
      type: "readonly CompactBreakdownPeriod[]",
      defaultValue: "—",
      description: "周期切换选项；省略时不渲染切换器。",
    },
    { name: "period", type: "string", defaultValue: "—", description: "受控的当前周期 ID。" },
    {
      name: "defaultPeriod",
      type: "string",
      defaultValue: "periods[0].id",
      description: "非受控的初始周期 ID。",
    },
    {
      name: "delta",
      type: "number",
      defaultValue: "—",
      description: "较上期变化百分比，在总计右侧展示增减徽标。",
    },
    {
      name: "formatValue",
      type: "(value: number) => string",
      defaultValue: "千分位整数",
      description: "统一作用于大数字、分项值与读屏摘要的数值格式化。",
    },
    {
      name: "footer",
      type: "ReactNode | null",
      defaultValue: '"最大占比：<首项>"',
      description: "底部汇总行内容；传 null 隐藏，仅在成功态渲染。",
    },
    {
      name: "surface",
      type: '"clean" | "classic"',
      defaultValue: '"clean"',
      description: "Clean 单层卡或 Classic 外层托盘嵌卡。",
    },
    {
      name: "labels",
      type: "Partial<CompactBreakdownLabels>",
      defaultValue: "中文默认文案",
      description: "覆盖总计说明、周期组名称、最大占比前缀、读屏摘要与状态文案。",
    },
    {
      name: "onPeriodChange",
      type: "(periodId: string) => void",
      defaultValue: "—",
      description: "切换统计周期时触发。",
    },
    {
      name: "onRetry",
      type: "() => void",
      defaultValue: "—",
      description: "提供时错误态渲染重试按钮。",
    },
    {
      name: "onItemSelect",
      type: "(item: CompactBreakdownItem) => void",
      defaultValue: "—",
      description: "点击明细行时回调原始分项数据。",
    },
  ],
  accessibility: [
    '周期切换器使用原生 <fieldset> + <legend class="sr-only"> 与 aria-pressed，支持左右方向键及 Home/End 键切换；标题与周期切换在加载、空、错误态保持可见。',
    '滚动大数字标记 aria-hidden="true"，通过隐藏摘要节点向读屏器一次性播报精确总计、环比与当前聚焦分项占比；摘要文案可经 labels 覆盖。',
    "所有明细行均为可键盘聚焦按钮，聚焦时触发与鼠标悬停一致的双向高亮联动；加载态标记 aria-busy，错误态以 role=alert 播报，并完整遵循 prefers-reduced-motion。",
  ],
};
