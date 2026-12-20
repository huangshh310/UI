import type { ComponentDoc } from "./registry.types";

export const HANDOFF_RELAY_DOC: ComponentDoc = {
  slug: "handoff-relay",
  name: "Handoff Relay",
  category: "ai",
  registryName: "handoff-relay",
  createdAt: "2026-12-17",
  description:
    "将多智能体协作呈现为一条接力轨道与固定高度实时日志。数据由使用者提供并可经 adapter 转换，支持加载 / 空 / 错误状态、受控与非受控回放时钟以及交接与终态事件回调。",
  usage: `import { HandoffRelay, type HandoffRelayData } from "@/components/ui/handoff-relay";

interface TraceResponse {
  workers: { key: string; name: string; role?: string }[];
  steps: { offsetMs: number; actor: string; next?: string; msg: string; usd?: number }[];
}

const toRelay = (res: TraceResponse): HandoffRelayData => ({
  agents: res.workers.map((w) => ({ id: w.key, name: w.name, role: w.role })),
  events: res.steps.map((s) => ({
    at: s.offsetMs,
    agent: s.actor,
    to: s.next,
    text: s.msg,
    cost: s.usd,
  })),
});

export function RelayCard({ trace, isLoading, error, refetch }: {
  trace?: TraceResponse;
  isLoading: boolean;
  error?: string;
  refetch: () => void;
}) {
  return (
    <HandoffRelay
      title="接力交接"
      task="总结二季度客户流失原因"
      data={trace}
      adapter={toRelay}
      status={isLoading ? "loading" : error ? "error" : undefined}
      error={error}
      onRetry={refetch}
      onHandoff={(from, to) => console.log(from, to)}
      onFinish={(endStatus) => console.log(endStatus)}
    />
  );
}`,
  specimens: [
    {
      slug: "basic",
      name: "多智能体工单接力",
      description:
        "4 个智能体依次交接任务，连线随接力推进点亮并掠过脉冲光点；点击任意节点在顶层浮层查看实时快照或跳转至接棒时刻。",
      file: "handoff-relay/basic.tsx",
    },
    {
      slug: "states",
      name: "数据状态 · 加载、空、错误与成功",
      description:
        "status 驱动轨道与日志区域的加载骨架、空态与带重试的错误态，标题与任务说明在各状态下保持可见。",
      file: "handoff-relay/states.tsx",
      directory: false,
    },
    {
      slug: "adapter",
      name: "Adapter · 接入自有接口结构",
      description:
        "data 直接传入轨迹接口原始响应，经 adapter 转换为 HandoffRelayData；同时演示 formatCost 与英文 labels。",
      file: "handoff-relay/adapter.tsx",
      directory: false,
    },
    {
      slug: "classic",
      name: "Classic 双层风格与外部受控时钟",
      description:
        '传入 time 交由外部时钟驱动（自动隐藏内置播放栏），并展示 surface="classic" 外框内井布局与 failed 终态徽章。',
      file: "handoff-relay/classic.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "data",
      type: "HandoffRelayData | TSource",
      defaultValue: "—",
      description: "接力数据（agents 智能体数组与 events 事件流）；缺省或无智能体时进入空态。",
    },
    {
      name: "adapter",
      type: "(source: TSource) => HandoffRelayData",
      defaultValue: "—",
      description: "把自有接口数据转换为 HandoffRelayData；提供时 data 可以是任意结构。",
    },
    {
      name: "status",
      type: '"loading" | "empty" | "error" | "success"',
      defaultValue: "按 data 推导",
      description: "数据状态；省略时有智能体为 success，否则为 empty。",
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
      name: "title",
      type: "ReactNode",
      defaultValue: '"接力交接"',
      description: "卡片主标题。",
    },
    {
      name: "task",
      type: "string",
      defaultValue: "—",
      description: "标题下方的任务副标题。",
    },
    {
      name: "surface",
      type: '"clean" | "classic"',
      defaultValue: '"clean"',
      description: "Clean 单层平面卡片或 Classic 外框内井视觉预设。",
    },
    {
      name: "time",
      type: "number",
      defaultValue: "—",
      description: "外部受控当前时刻（毫秒）；传入后隐藏内置回放器与底栏按钮。",
    },
    {
      name: "defaultTime",
      type: "number",
      defaultValue: "0",
      description: "非受控回放模式下的初始播放时刻（毫秒）。",
    },
    {
      name: "onTimeChange",
      type: "(ms: number) => void",
      defaultValue: "—",
      description: "点击时间点跳转或重播导致时钟变化时触发。",
    },
    {
      name: "autoPlay",
      type: "boolean",
      defaultValue: "true",
      description: "非受控模式下是否自动播放。",
    },
    {
      name: "speed",
      type: "number",
      defaultValue: "1",
      description: "非受控模式下的播放倍速。",
    },
    {
      name: "formatCost",
      type: "(amount: number) => string",
      defaultValue: "美元格式（<$0.01 / $0.37）",
      description: "自定义累计与单节点费用格式化函数。",
    },
    {
      name: "formatDuration",
      type: "(ms: number) => string",
      defaultValue: "秒格式（0.0s）",
      description: "自定义时长与时间戳格式化函数（入参为毫秒）。",
    },
    {
      name: "labels",
      type: "Partial<HandoffRelayLabels>",
      defaultValue: "中文默认文案",
      description: "覆盖组件内部文案（状态徽章、指标标题、按钮文字、播报与状态文案等）。",
    },
    {
      name: "onHandoff",
      type: "(fromAgentId: string, toAgentId: string) => void",
      defaultValue: "—",
      description: "跨越智能体交接事件时触发。",
    },
    {
      name: "onFinish",
      type: "(status?: RelayEndStatus) => void",
      defaultValue: "—",
      description: "抵达最终事件时触发。",
    },
  ],
  accessibility: [
    "根节点是以标题命名的 section（aria-labelledby），加载态标记 aria-busy，错误态以 role=alert 播报。",
    "智能体轨道采用 Roving Tabindex 模式作为单个 Tab 停靠点，支持左右方向键、Home 与 End 切换焦点。",
    "每个节点详情浮层由 @base-ui/react Popover 渲染在顶层，按 Enter 或 Space 打开、Esc 关闭并自动归还焦点到原触发按钮。",
    "交接日志区固定 5 行可视高度并支持键盘聚焦滚动；持棒变化与终态由礼貌级 live region 播报。",
  ],
};
