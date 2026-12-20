import type { ComponentDoc } from "./registry.types";

export const AGENT_QUEUE_DOC: ComponentDoc = {
  slug: "agent-queue",
  name: "AgentQueue",
  description:
    "智能体实时任务队列监控面板：数据由使用者提供并可经 adapter 转换，展示排队积压、工作槽并发进度、限流暂停、背压告警、吞吐 P95 指标、队列深度趋势图与加载 / 空 / 错误状态。",
  category: "ai",
  registryName: "agent-queue",
  usage: `import { AgentQueue, type AgentQueueData } from "@/components/ui/agent-queue";

interface BrokerResponse {
  now: number;
  slots: { id: string; name: string }[];
  tasks: { id: string; title: string; kind: "llm" | "tool" | "agent" | "human"; status: "queued" | "running" | "done" | "failed"; createdAt: number }[];
}

const toQueueData = (res: BrokerResponse): AgentQueueData => ({
  now: res.now,
  workers: res.slots,
  jobs: res.tasks.map((t) => ({
    id: t.id,
    name: t.title,
    kind: t.kind,
    status: t.status,
    enqueuedAt: t.createdAt,
  })),
});

export function Jobs({ response, isLoading, error, refetch }: {
  response?: BrokerResponse;
  isLoading: boolean;
  error?: string;
  refetch: () => void;
}) {
  return (
    <AgentQueue
      title="任务队列"
      name="agent-jobs"
      data={response}
      adapter={toQueueData}
      backpressure={12}
      status={isLoading ? "loading" : error ? "error" : undefined}
      error={error}
      onRetry={refetch}
      onPromote={(job) => console.log("promote", job.id)}
      onCancel={(job) => console.log("cancel", job.id)}
    />
  );
}`,
  createdAt: "2026-12-13",
  specimens: [
    {
      slug: "basic",
      name: "实时并发队列与深度趋势",
      description:
        "支持暂停/继续队列、调节工作槽并发数（1–6）、点击任意任务打开详情卡执行「移至队首」或「取消任务」，下方实时绘制含限流窗口与背压线的深度曲线。",
      file: "agent-queue/basic.tsx",
    },
    {
      slug: "states",
      name: "数据状态 · 加载、空、错误与成功",
      description: "status 驱动数据区域的加载骨架、空态与带重试的错误态；标题栏始终保持可见。",
      file: "agent-queue/states.tsx",
      directory: false,
    },
    {
      slug: "adapter",
      name: "Adapter · 接入自有接口结构",
      description: "data 直接传入调度中心响应，经 adapter 转换为 AgentQueueData 并覆盖指标文案。",
      file: "agent-queue/adapter.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "data",
      type: "AgentQueueData | TSource",
      defaultValue: "—",
      description:
        "队列数据：包含 jobs、workers，以及可选 now、rateLimits 与 totals；缺省或 jobs 与 workers 均为空时进入空态。",
    },
    {
      name: "adapter",
      type: "(source: TSource) => AgentQueueData",
      defaultValue: "—",
      description: "将自有接口数据转换为 AgentQueueData；提供时 data 可以是任意结构。",
    },
    {
      name: "status",
      type: '"loading" | "empty" | "error" | "success"',
      defaultValue: "按 data 推导",
      description: "数据状态；省略时按 data 是否为空自动推导。",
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
      description: "提供时错误态渲染重试按钮并触发回调。",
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
      name: "paused",
      type: "boolean",
      defaultValue: "—",
      description: "受控的队列暂停状态。",
    },
    {
      name: "defaultPaused",
      type: "boolean",
      defaultValue: "false",
      description: "非受控时的初始暂停状态。",
    },
    {
      name: "onPausedChange",
      type: "(paused: boolean) => void",
      defaultValue: "—",
      description: "提供时标题栏渲染暂停/继续按钮并在切换时回调。",
    },
    {
      name: "onConcurrencyChange",
      type: "(workers: number) => void",
      defaultValue: "—",
      description: "提供时标题栏渲染工作槽并发数步进器并在增减时回调。",
    },
    {
      name: "minConcurrency",
      type: "number",
      defaultValue: "1",
      description: "并发度步进器的最小工作槽数。",
    },
    {
      name: "maxConcurrency",
      type: "number",
      defaultValue: "8",
      description: "并发度步进器的最大工作槽数。",
    },
    {
      name: "backpressure",
      type: "number",
      defaultValue: "—",
      description: "背压告警阈值，排队数达到该值时高亮指标并在深度图绘制虚线。",
    },
    {
      name: "window",
      type: "number",
      defaultValue: "120000",
      description: "吞吐量统计与深度趋势图的回看时间窗（毫秒）。",
    },
    {
      name: "openId",
      type: "string | null",
      defaultValue: "—",
      description: "受控模式下当前固定打开详情的任务 ID。",
    },
    {
      name: "defaultOpenId",
      type: "string | null",
      defaultValue: "null",
      description: "非受控模式下初始打开详情的任务 ID。",
    },
    {
      name: "onOpenChange",
      type: "(id: string | null, job?: QueueJob) => void",
      defaultValue: "—",
      description: "任务详情弹窗打开或关闭时触发。",
    },
    {
      name: "onPromote",
      type: "(job: QueueJob) => void",
      defaultValue: "—",
      description: "提供时排队任务详情卡显示「移至队首」按钮并触发回调。",
    },
    {
      name: "onCancel",
      type: "(job: QueueJob) => void",
      defaultValue: "—",
      description: "提供时排队或运行中任务详情卡显示「取消任务」按钮并触发回调。",
    },
    {
      name: "title",
      type: "ReactNode",
      defaultValue: '"任务队列"',
      description: "面板标题与区域可访问名称。",
    },
    {
      name: "name",
      type: "ReactNode",
      defaultValue: "—",
      description: "标题旁显示的队列标识名称。",
    },
    {
      name: "formatValue",
      type: "(value: number) => string",
      defaultValue: "按当前语言环境分组",
      description: "格式化指标、并发数与任务计数展示。",
    },
    {
      name: "formatDuration",
      type: "(ms: number) => string",
      defaultValue: "1.2s / 2m 05s",
      description: "覆盖等待时长、运行耗时与 P95 时长格式化。",
    },
    {
      name: "labels",
      type: "Partial<AgentQueueLabels>",
      defaultValue: "中文默认文案",
      description: "覆盖面板内全部指标、按钮、图表摘要、读屏播报与状态文案。",
    },
  ],
  accessibility: [
    "卡片以标题作为可访问名称（aria-labelledby），加载态标记 aria-busy，错误态以 role=alert 播报。",
    "所有运行中与排队任务采用单 Tab 漫游焦点（方向键与 Home/End 切换），Enter/Space 固定或关闭详情卡。",
    "详情卡为原生 dialog，按 Escape 或点击外部关闭并还原焦点至触发任务。",
    "限流触发/恢复、失败新增、重试入队与突破背压阈值均在 aria-live=polite 区域播报。",
    "深度图标记 role=img 并提供含当前等待数、峰值、均值与限流窗口数的文本摘要。",
  ],
};
