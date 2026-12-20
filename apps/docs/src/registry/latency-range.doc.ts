/**
 * LatencyRange 的文档数据：示例清单、API 表格、可访问性说明。
 */
import type { ComponentDoc } from "./registry.types";

export const LATENCY_RANGE_DOC: ComponentDoc = {
  slug: "latency-range",
  name: "Latency Range",
  description:
    "按时段查看智能体的响应延迟。数据由使用者提供并可经 adapter 从监控接口转换；每根柱从中位数 p50 延伸到 p95，超过目标线的部分由粉色过渡到橙色，蓝色标出最新时段，支持加载 / 空 / 错误状态与行动按钮回调。",
  category: "ai",
  registryName: "latency-range",
  usage: `import { LatencyRange, type LatencyRangeItem } from "@/components/ui/latency-range";

// 监控接口返回的原始结构，字段命名由你的后端决定
interface LatencyResponse {
  buckets: { hour: string; median_ms: number; p95_ms: number; requests: number }[];
}

const toLatencyItems = (res: LatencyResponse): LatencyRangeItem[] =>
  res.buckets.map((b) => ({ label: b.hour, p50: b.median_ms, p95: b.p95_ms, runs: b.requests }));

export function AgentLatency({ response, isLoading, error, refetch, openRuns }: {
  response?: LatencyResponse;
  isLoading: boolean;
  error?: string;
  refetch: () => void;
  openRuns: () => void;
}) {
  return (
    <LatencyRange
      title="客服智能体延迟"
      target={2500}
      data={response}
      adapter={toLatencyItems}
      status={isLoading ? "loading" : error ? "error" : undefined}
      error={error}
      onRetry={refetch}
      onAction={openRuns}
      labels={{ action: "查看记录" }}
    />
  );
}`,
  createdAt: "2026-12-17",
  specimens: [
    {
      slug: "basic",
      name: "逐小时查看响应延迟",
      description:
        "目标为 2.5 秒。指向 15 时的断柱可查看未截断的 p95，点击「打开」可比较所有时段的响应延迟与运行次数。",
      file: "latency-range/basic.tsx",
    },
    {
      slug: "custom-format",
      name: "自定义时间格式与滚动更新",
      description:
        "用 formatValue 统一显示毫秒，labels.action 随状态切换按钮文字。点击「下一小时」更新最近 12 小时的读数，观察柱子和目标线随量程移动。",
      file: "latency-range/custom-format.tsx",
      directory: false,
    },
    {
      slug: "states",
      name: "数据状态 · 加载、空、错误与成功",
      description:
        "status 驱动图表区域的加载骨架、空态与带重试的错误态；标题与行动按钮在各状态下保持可见。",
      file: "latency-range/states.tsx",
      directory: false,
    },
    {
      slug: "adapter",
      name: "Adapter · 接入监控接口结构",
      description:
        "data 直接传入监控后端的原始分桶，adapter 转换为 LatencyRangeItem[]；同时演示 formatValue 与英文 labels。",
      file: "latency-range/adapter.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "data",
      type: "LatencyRangeItem[] | TSource",
      defaultValue: "—",
      description:
        "按时间从旧到新排列的时段读数（label、p50、p95，可选 runs），最后一个有效时段作为当前读数；缺省或无有效时段时进入空态。",
    },
    {
      name: "adapter",
      type: "(source: TSource) => LatencyRangeItem[]",
      defaultValue: "—",
      description: "把自有监控接口数据转换为 LatencyRangeItem[]；提供时 data 可以是任意结构。",
    },
    {
      name: "status",
      type: '"loading" | "empty" | "error" | "success"',
      defaultValue: "按 data 推导",
      description: "数据状态；省略时有有效时段为 success，否则为 empty。",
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
      name: "target",
      type: "number",
      defaultValue: "—",
      description: "p95 目标上限，单位为毫秒，超出部分以渐变标出。",
    },
    {
      name: "title",
      type: "string",
      defaultValue: '"延迟范围"',
      description: "卡片标题，同时作为图表无障碍名称的前缀。",
    },
    {
      name: "icon",
      type: "ReactNode",
      defaultValue: "Activity 图标",
      description: "标题左侧图标。",
    },
    {
      name: "formatValue",
      type: "(ms: number) => string",
      defaultValue: "ms / s 自动切换",
      description: "统一覆盖摘要、目标与详情提示中的毫秒格式。",
    },
    {
      name: "labels",
      type: "Partial<LatencyRangeLabels>",
      defaultValue: "中文默认文案",
      description:
        "覆盖当前、超过目标、范围稳定、运行次数 runs(n)、图表名称 chart(title, count, target)、行动按钮 action 与状态文案。",
    },
    {
      name: "className",
      type: "string",
      defaultValue: "—",
      description:
        "根容器附加类。可通过 --ui-ltrc-bar、--ui-ltrc-blue、--ui-ltrc-pink、--ui-ltrc-orange 分别调整历史柱、最新柱和超标渐变色。",
    },
    {
      name: "onAction",
      type: "() => void",
      defaultValue: "—",
      description:
        "提供时标题栏渲染行动按钮（文字来自 labels.action），点击时调用；未提供时不渲染按钮。",
    },
    {
      name: "onRetry",
      type: "() => void",
      defaultValue: "—",
      description: "提供时错误态渲染重试按钮。",
    },
  ],
  accessibility: [
    "加载态在根节点标记 aria-busy 并提供读屏文案，错误态以 role=alert 播报；标题与行动按钮在各状态下保持可见。",
    "Tab 进入图表，首次按左右方向键定位到最新时段，继续按键可逐时查看。Home 和 End 跳至最早和最新时段，Esc 关闭提示。再按 Tab 可访问操作按钮。",
    "指针悬停或触摸时段可查看详情。提示与图表关联，包含完整时刻、实际 p95、p50、可选运行次数和超标说明。",
    "容器窄于 400px 时收紧两栏间距，刻度从最新时段向前自动抽稀。减少动态效果时，时段、量程与目标线直接更新。",
  ],
};
