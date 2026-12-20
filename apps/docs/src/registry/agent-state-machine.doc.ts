import type { ComponentDoc } from "./registry.types";

export const AGENT_STATE_MACHINE_DOC: ComponentDoc = {
  slug: "agent-state-machine",
  name: "AgentStateMachine",
  category: "ai",
  registryName: "agent-state-machine",
  createdAt: "2026-12-13",
  description:
    "查看智能体当前所处的状态、各阶段停留时间和转换次数。数据由使用者提供并可经 adapter 转换，支持加载 / 空 / 错误状态与等待节点人工审批回调。",
  usage: `import {
  AgentStateMachine,
  type AgentStateMachineData,
  type MachineState,
  type MachineTransition,
} from "@/components/ui/agent-state-machine";

interface WorkflowResponse {
  active: string;
  nodes: MachineState[];
  edges: MachineTransition[];
}

const toMachineData = (res: WorkflowResponse): AgentStateMachineData => ({
  states: res.nodes,
  transitions: res.edges,
  current: res.active,
});

export function Demo({ response, isLoading, error, refetch, onApprove, onReject }: {
  response?: WorkflowResponse;
  isLoading: boolean;
  error?: string;
  refetch: () => void;
  onApprove: (state: MachineState) => void;
  onReject: (state: MachineState) => void;
}) {
  return (
    <AgentStateMachine
      title="发布任务"
      data={response}
      adapter={toMachineData}
      status={isLoading ? "loading" : error ? "error" : undefined}
      error={error}
      onRetry={refetch}
      onApprove={onApprove}
      onReject={onReject}
    />
  );
}`,
  specimens: [
    {
      slug: "basic",
      name: "智能体运行回放",
      description:
        "点击状态查看工具和后续路径，点击连线上的次数查看转出占比。回放模拟审批通过，可暂停查看。",
      file: "agent-state-machine/basic.tsx",
    },
    {
      slug: "approval",
      name: "人工审批",
      description: "打开等待审批节点，选择批准或拒绝。重置后可尝试另一条路径。",
      file: "agent-state-machine/approval.tsx",
      directory: false,
    },
    {
      slug: "states",
      name: "数据状态 · 加载、空、错误与成功",
      description: "status 驱动状态图区域的加载骨架、空态与带重试的错误态；页头保持可见。",
      file: "agent-state-machine/states.tsx",
      directory: false,
    },
    {
      slug: "adapter",
      name: "Adapter · 接入自有工作流引擎",
      description:
        "data 传入原始工作流接口响应，adapter 转换为 AgentStateMachineData 并自定义文案与审批动作。",
      file: "agent-state-machine/adapter.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "data",
      type: "AgentStateMachineData | TSource",
      defaultValue: "—",
      description:
        "状态机数据，包含 states、transitions 与可选 current；缺省或 states 为空时进入空态。",
    },
    {
      name: "adapter",
      type: "(source: TSource) => AgentStateMachineData",
      defaultValue: "—",
      description: "将自有工作流接口响应转换为 AgentStateMachineData；提供时 data 可为任意结构。",
    },
    {
      name: "status",
      type: '"loading" | "empty" | "error" | "success"',
      defaultValue: "按 data 推导",
      description: "数据状态；省略时存在状态节点为 success，缺省或为空为 empty。",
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
      type: "Partial<AgentStateMachineLabels>",
      defaultValue: "中文默认文案",
      description: "覆盖节点状态、详情统计、审批按钮、时长与数据状态文案。",
    },
    {
      name: "title",
      type: "ReactNode",
      defaultValue: "—",
      description: "页头标题，传入时替代 agent.name 展示。",
    },
    {
      name: "agent",
      type: "MachineAgent",
      defaultValue: "—",
      description: "页头展示的智能体名称、模型与图标。",
    },
    {
      name: "current",
      type: "string",
      defaultValue: "data.current",
      description: "当前所处状态 id，提供时优先于 data.current；变更时沿对应路径显示移动光点。",
    },
    {
      name: "selected",
      type: "string | null",
      defaultValue: "—",
      description: "受控的当前展开详情的状态 id 或转换键；传 null 关闭详情。",
    },
    {
      name: "defaultSelected",
      type: "string | null",
      defaultValue: "null",
      description: "非受控的初始选中项。",
    },
    {
      name: "onSelectedChange",
      type: "(key: string | null) => void",
      defaultValue: "—",
      description: "选中项键变化时触发。",
    },
    {
      name: "onApprove",
      type: "(state: MachineState) => void",
      defaultValue: "—",
      description: "当前状态为 waiting 时提供批准按钮并回调该状态；未提供时不渲染按钮。",
    },
    {
      name: "onReject",
      type: "(state: MachineState) => void",
      defaultValue: "—",
      description: "当前状态为 waiting 时提供拒绝按钮并回调该状态；未提供时不渲染按钮。",
    },
    {
      name: "onSelect",
      type: "(value: MachineSelection) => void",
      defaultValue: "—",
      description: "打开状态或转换详情时返回对应数据，关闭时返回 null。",
    },
    {
      name: "formatTime",
      type: "(ms: number) => string",
      defaultValue: "分、秒",
      description: "覆盖状态停留时长格式化。",
    },
    {
      name: "formatValue",
      type: "(value: number, compact?: boolean) => string",
      defaultValue: "本地数字格式",
      description: "覆盖进入次数、经过次数与总转换次数格式化。",
    },
    {
      name: "className",
      type: "string",
      defaultValue: "—",
      description: "根容器附加样式。",
    },
  ],
  accessibility: [
    "Tab 逐个访问状态和转换次数。Enter 或空格打开详情，Escape 关闭并返回触发按钮。",
    "键盘打开等待状态后优先聚焦批准按钮。当前状态变化通过实时区域播报。",
    "加载态标记 aria-busy，错误态以 role=alert 播报；减少动态效果模式下关闭流光和入场动画。",
  ],
};
