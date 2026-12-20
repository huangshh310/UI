import type { ComponentDoc } from "./registry.types";

export const AGENT_LANES_DOC: ComponentDoc = {
  slug: "agent-lanes",
  name: "Agent Lanes",
  category: "ai",
  registryName: "agent-lanes",
  description:
    "在共享时间轴上查看多个智能体的并行任务、交接和审批。通过 data 与 adapter 接入外部任务流，支持加载/空/错误态，审批与打开动作完全交由使用者回调处理。",
  createdAt: "2026-12-13",
  usage: `import { AgentLanes, type AgentLanesData } from "@/components/ui/agent-lanes";

interface ScheduleResponse {
  runners: { id: string; name: string }[];
  jobs: { id: string; runnerId: string; title: string; status: "done" | "running" | "waiting" | "failed"; start: number; end?: number }[];
}

const toLanesData = (res: ScheduleResponse): AgentLanesData => ({
  agents: res.runners,
  tasks: res.jobs.map((job) => ({
    id: job.id,
    agentId: job.runnerId,
    title: job.title,
    status: job.status,
    start: job.start,
    end: job.end,
  })),
});

export function LanesPanel({ response, isLoading, error, refetch }: {
  response?: ScheduleResponse;
  isLoading: boolean;
  error?: string;
  refetch: () => void;
}) {
  return (
    <AgentLanes
      title="智能体时间轴"
      data={response}
      adapter={toLanesData}
      status={isLoading ? "loading" : error ? "error" : undefined}
      error={error}
      onRetry={refetch}
      onApprove={(task) => approveTask(task.id)}
      onReject={(task) => rejectTask(task.id)}
      onOpen={(task) => openTaskDetail(task.id)}
    />
  );
}`,
  specimens: [
    {
      slug: "basic",
      name: "定价页上线协作",
      description:
        "加速回放最近 30 分钟的任务。悬停查看摘要，点击运维助手的待确认任务经回调批准或拒绝，虚线表示跨泳道交接。",
      file: "agent-lanes/basic.tsx",
    },
    {
      slug: "states",
      name: "数据状态 · 加载、空、错误与成功",
      description: "status 驱动加载骨架、空态与错误态，顶部标题栏与时间窗口标签始终可见。",
      file: "agent-lanes/states.tsx",
      directory: false,
    },
    {
      slug: "adapter",
      name: "Adapter · 接入自有调度接口",
      description:
        "data 接收原始调度响应并经 adapter 转换，演示 formatValue、labels 覆盖与审批/打开事件回调。",
      file: "agent-lanes/adapter.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "data",
      type: "AgentLanesData | TSource",
      defaultValue: "—",
      description: "泳道数据（包含 agents 与 tasks）或原始数据源；缺省或无智能体时进入空态。",
    },
    {
      name: "adapter",
      type: "(source: TSource) => AgentLanesData",
      defaultValue: "—",
      description: "将自有接口结构转换为 AgentLanesData。",
    },
    {
      name: "status",
      type: '"loading" | "empty" | "error" | "success"',
      defaultValue: "按 data 推导",
      description: "数据状态；省略时按数据是否为空推导。",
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
      defaultValue: '"智能体"',
      description: "顶部栏标题，在非成功态保持可见。",
    },
    {
      name: "span",
      type: "number",
      defaultValue: "1800000",
      description: "可见时间窗口范围（毫秒）。",
    },
    {
      name: "now",
      type: "number",
      defaultValue: "系统时间",
      description: "当前时间参照（毫秒）；省略时每秒刷新。",
    },
    {
      name: "openTaskId",
      type: "string | null",
      defaultValue: "—",
      description: "受控的当前展开任务浮层 id。",
    },
    {
      name: "defaultOpenTaskId",
      type: "string | null",
      defaultValue: "null",
      description: "非受控的初始展开任务浮层 id。",
    },
    {
      name: "formatValue",
      type: "(ms: number) => string",
      defaultValue: "按秒/分钟格式",
      description: "覆盖任务耗时与时间窗口时长格式化。",
    },
    {
      name: "labels",
      type: "Partial<AgentLanesLabels>",
      defaultValue: "中文默认文案",
      description: "覆盖状态、按钮、时间轴刻度与无障碍文案。",
    },
    {
      name: "onRetry",
      type: "() => void",
      defaultValue: "—",
      description: "提供时错误态渲染重试按钮。",
    },
    {
      name: "onOpenTaskIdChange",
      type: "(taskId: string | null) => void",
      defaultValue: "—",
      description: "任务浮层打开或关闭时触发。",
    },
    {
      name: "onApprove",
      type: "(task: LaneTask) => void",
      defaultValue: "—",
      description: "批准待确认任务时触发；未提供时不渲染批准按钮。",
    },
    {
      name: "onReject",
      type: "(task: LaneTask) => void",
      defaultValue: "—",
      description: "拒绝待确认任务时触发；未提供时不渲染拒绝按钮。",
    },
    {
      name: "onOpen",
      type: "(task: LaneTask) => void",
      defaultValue: "—",
      description: "点击非审批任务浮层的打开按钮时触发；未提供时不渲染打开按钮。",
    },
  ],
  accessibility: [
    "使用 Tab 依次访问各泳道的任务，回车打开摘要或审批窗口。",
    "存在审批操作时默认聚焦主操作按钮，Esc 关闭并返回原任务；加载态标记 aria-busy，错误态以 role=alert 播报。",
  ],
};
