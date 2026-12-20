import type { ComponentDoc } from "./registry.types";

export const AGENT_TIMING_DOC: ComponentDoc = {
  slug: "agent-timing",
  name: "AgentTiming",
  registryName: "agent-timing",
  category: "ai",
  createdAt: "2026-12-13",
  description:
    "在同一时间轴上查看多个智能体的执行过程。数据由使用者提供并可经 adapter 从自有轨迹接口转换，支持加载 / 空 / 错误状态、实时游标、受控选中与键盘导航。",
  usage: `import { AgentTiming, type AgentTimingData } from "@/components/ui/agent-timing";

interface TraceResponse {
  actors: { id: string; name: string }[];
  spans: { id: string; actorId: string; phase: "thinking" | "tool" | "waiting"; startMs: number; endMs?: number; label?: string }[];
}

const toTimingData = (res: TraceResponse): AgentTimingData => ({
  participants: res.actors,
  segments: res.spans.map((span) => ({
    id: span.id,
    who: span.actorId,
    state: span.phase,
    start: span.startMs / 1000,
    end: span.endMs !== undefined ? span.endMs / 1000 : undefined,
    label: span.label,
  })),
});

export function TimingPanel({ trace, isLoading, error, refetch, now }: {
  trace?: TraceResponse;
  isLoading: boolean;
  error?: string;
  refetch: () => void;
  now?: number;
}) {
  return (
    <AgentTiming
      title="排查总价错误"
      data={trace}
      adapter={toTimingData}
      status={isLoading ? "loading" : error ? "error" : undefined}
      error={error}
      onRetry={refetch}
      now={now}
      duration={20}
      onEventSelect={(event) => inspectEvent(event)}
    />
  );
}`,
  specimens: [
    {
      slug: "basic",
      name: "修复购物车总价",
      description: "以两倍速度回放开发、测试和审查的交接。暂停后，悬停或点击阶梯和交接线查看详情。",
      file: "agent-timing/basic.tsx",
    },
    {
      slug: "states",
      name: "数据状态 · 加载、空、错误与成功",
      description:
        "status 驱动时间轴区域的加载骨架、空态与带重试的错误态；标题栏在各状态下保持可见。",
      file: "agent-timing/states.tsx",
      directory: false,
    },
    {
      slug: "adapter",
      name: "Adapter · 接入轨迹接口与事件回调",
      description:
        "data 直接传入后端执行轨迹响应，adapter 转换为 AgentTimingData；演示 formatValue、labels 覆盖与 onEventSelect。",
      file: "agent-timing/adapter.tsx",
      directory: false,
    },
    {
      slug: "completed",
      name: "跨小时运行记录",
      description: "已完成任务按实际时长显示。选择交接线查看发送者、接收者和交接时间。",
      file: "agent-timing/completed.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "data",
      type: "AgentTimingData | TSource",
      defaultValue: "—",
      description: "时序数据：participants、segments 与可选 handoffs；缺省或无参与者时进入空态。",
    },
    {
      name: "adapter",
      type: "(source: TSource) => AgentTimingData",
      defaultValue: "—",
      description: "把自有接口数据转换为 AgentTimingData；提供时 data 可以是任意结构。",
    },
    {
      name: "status",
      type: '"loading" | "empty" | "error" | "success"',
      defaultValue: "按 data 推导",
      description: "数据状态；省略时有参与者数据为 success，否则为 empty。",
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
      name: "labels",
      type: "Partial<AgentTimingLabels>",
      defaultValue: "中文默认文案",
      description: "覆盖组件内部文案（状态名、等待提示、时间区间与数据状态文案等）。",
    },
    {
      name: "title",
      type: "ReactNode",
      defaultValue: '"智能体运行时序"',
      description: "任务标题。",
    },
    {
      name: "now",
      type: "number",
      defaultValue: "已结束",
      description: "从运行开始计算的秒数。实时模式下仅绘制已发生的步骤和交接。",
    },
    {
      name: "duration",
      type: "number",
      defaultValue: "自动",
      description: "时间轴覆盖的秒数。可固定范围以便对比不同记录。",
    },
    {
      name: "palette",
      type: "readonly string[]",
      defaultValue: "内置色板",
      description: "参与者未指定 color 时依次使用的颜色。",
    },
    {
      name: "selectedKey",
      type: "string",
      defaultValue: "—",
      description: "受控的当前选中事件 key（step:... 或 link:...）。",
    },
    {
      name: "defaultSelectedKey",
      type: "string",
      defaultValue: "—",
      description: "非受控的初始选中事件 key。",
    },
    {
      name: "formatValue",
      type: "(seconds: number) => string",
      defaultValue: "mm:ss 时钟格式",
      description: "覆盖时间轴、耗时与提示中的时间点格式化。",
    },
    {
      name: "onSelectedKeyChange",
      type: "(key: string | undefined) => void",
      defaultValue: "—",
      description: "悬停、聚焦或点击导致选中事件变化时触发。",
    },
    {
      name: "onEventSelect",
      type: "(event: AgentTimingEvent) => void",
      defaultValue: "—",
      description: "点击步骤或交接事件时回调完整事件载荷。",
    },
    {
      name: "onRetry",
      type: "() => void",
      defaultValue: "—",
      description: "提供时错误态渲染重试按钮。",
    },
  ],
  accessibility: [
    "容器以标题作为可访问名称（aria-labelledby），加载态标记 aria-busy，错误态以 role=alert 播报。",
    "Tab 进入时序图，左右方向键在同一行切换，上下方向键移动到相邻非空行中时间最近的事件；Home 和 End 跳到当前行首尾，Escape 关闭详情。",
    "窄屏用像素标记代替姓名。开启减少动态效果后，回放示例直接显示完整记录。",
  ],
};
