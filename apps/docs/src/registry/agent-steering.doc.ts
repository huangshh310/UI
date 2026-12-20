import type { ComponentDoc } from "./registry.types";

export const AGENT_STEERING_DOC: ComponentDoc = {
  slug: "agent-steering",
  name: "AgentSteering",
  category: "ai",
  registryName: "agent-steering",
  createdAt: "2026-12-13",
  description:
    "在智能体执行计划时追加指令。数据由使用者提供并可经 adapter 从自有接口转换，支持排队、立即执行、暂停恢复与加载 / 空 / 错误状态。",
  usage: `import { AgentSteering, type AgentSteeringData } from "@/components/ui/agent-steering";

interface RunResponse {
  worker: string;
  phase: "running" | "paused" | "done";
  tasks: { id: string; title: string; state?: "done" | "active" | "pending"; ms?: number }[];
  directives: { id: string; text: string }[];
}

const toSteeringData = (res: RunResponse): AgentSteeringData => ({
  agent: res.worker,
  runState: res.phase,
  steps: res.tasks.map((t) => ({ id: t.id, title: t.title, status: t.state, duration: t.ms })),
  queue: res.directives,
});

export function SteeringCard({ response, isLoading, error, refetch, send }: {
  response?: RunResponse;
  isLoading: boolean;
  error?: string;
  refetch: () => void;
  send: (mode: "next" | "now", text: string, id?: string) => void;
}) {
  return (
    <AgentSteering
      title="准备周报"
      data={response}
      adapter={toSteeringData}
      status={isLoading ? "loading" : error ? "error" : undefined}
      error={error}
      onRetry={refetch}
      onQueue={(text) => send("next", text)}
      onInterrupt={(text, id) => send("now", text, id)}
    />
  );
}`,
  specimens: [
    {
      slug: "basic",
      name: "运行中调整迁移计划",
      description:
        "回放依次展示下一步采纳、立即执行。手动输入后停止自动添加指令，暂停时仍可编辑队列。",
      file: "agent-steering/basic.tsx",
    },
    {
      slug: "manual",
      name: "手动推进与预填指令",
      description: "编辑预填的草稿并发送，点击进入下一步，观察队列中的指令移入计划。",
      file: "agent-steering/manual.tsx",
      directory: false,
    },
    {
      slug: "states",
      name: "数据状态 · 加载、空、错误与成功",
      description: "status 驱动加载骨架、空态与带重试按钮的错误态；标题栏在所有状态下保持可见。",
      file: "agent-steering/states.tsx",
      directory: false,
    },
    {
      slug: "adapter",
      name: "Adapter · 接入自有接口结构",
      description:
        "data 直接传入后端原始响应，经 adapter 转换为 AgentSteeringData，并演示 formatValue 与 labels 覆盖。",
      file: "agent-steering/adapter.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "data",
      type: "AgentSteeringData | TSource",
      defaultValue: "—",
      description: "执行计划与队列数据；缺省或 steps 为空时进入空态。",
    },
    {
      name: "adapter",
      type: "(source: TSource) => AgentSteeringData",
      defaultValue: "—",
      description: "将自有接口结构转换为 AgentSteeringData。",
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
      name: "loadingState",
      type: "ReactNode",
      defaultValue: "骨架",
      description: "替换默认加载态。",
    },
    {
      name: "emptyState",
      type: "ReactNode",
      defaultValue: "空态视图",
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
      defaultValue: '"智能体引导"',
      description: "当前任务标题。",
    },
    {
      name: "agent",
      type: "string",
      defaultValue: "data.agent",
      description: "执行任务的智能体名称。",
    },
    {
      name: "runState",
      type: '"running" | "paused" | "done"',
      defaultValue: '"running"',
      description: "智能体运行态；暂停时停止计时，完成后收起输入框并保留未采纳指令。",
    },
    {
      name: "startedAt",
      type: "number | Date",
      defaultValue: "data.startedAt",
      description: "任务开始时间，数字使用毫秒时间戳。",
    },
    {
      name: "draft",
      type: "string",
      defaultValue: "—",
      description: "受控草稿内容。",
    },
    {
      name: "defaultDraft",
      type: "string",
      defaultValue: '""',
      description: "非受控模式的初始草稿内容。",
    },
    {
      name: "placeholder",
      type: "string",
      defaultValue: '"补充执行指令…"',
      description: "输入框为空时的提示文案。",
    },
    {
      name: "formatValue",
      type: "(ms: number, detail: boolean) => string",
      defaultValue: "秒/分格式化",
      description: "覆盖运行耗时与步骤时长的格式化函数。",
    },
    {
      name: "labels",
      type: "Partial<AgentSteeringLabels>",
      defaultValue: "中文默认文案",
      description: "覆盖组件内部状态文案、按钮标签、快捷键提示与读屏播报。",
    },
    {
      name: "onRetry",
      type: "() => void",
      defaultValue: "—",
      description: "提供时错误态渲染重试按钮。",
    },
    {
      name: "onQueue",
      type: "(text: string) => void",
      defaultValue: "—",
      description: "将指令加入下一步队列。",
    },
    {
      name: "onInterrupt",
      type: "(text: string, queuedId?: string) => void",
      defaultValue: "—",
      description: "立即应用到当前步骤；来自队列时携带原指令 ID。",
    },
    {
      name: "onRemove",
      type: "(id: string) => void",
      defaultValue: "—",
      description: "移除等待中的指令。",
    },
    {
      name: "onPause",
      type: "() => void",
      defaultValue: "—",
      description: "请求暂停任务；未提供时不渲染暂停按钮。",
    },
    {
      name: "onResume",
      type: "() => void",
      defaultValue: "—",
      description: "请求恢复任务；未提供时不渲染继续按钮。",
    },
    {
      name: "onDraftChange",
      type: "(text: string) => void",
      defaultValue: "—",
      description: "草稿文本变化时触发。",
    },
  ],
  accessibility: [
    "Enter 排队，Ctrl 或 Command 加 Enter 立即执行，Shift 加 Enter 换行，Escape 清空草稿。",
    "当前步骤通过 aria-current 标识，加载态标记 aria-busy，错误态通过 role=alert 播报。",
    "指令排队和采纳后通过实时区域播报；开启减少动态效果时关闭旋转、扫光和跨步骤位移动画。",
  ],
};
