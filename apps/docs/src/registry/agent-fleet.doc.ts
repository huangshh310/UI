import type { ComponentDoc } from "./registry.types";

export const AGENT_FLEET_DOC: ComponentDoc = {
  slug: "agent-fleet",
  name: "Agent Fleet",
  category: "ai",
  registryName: "agent-fleet",
  description:
    "按主智能体查看任务树、实时费用和待处理事项。数据由使用者提供并支持 adapter 适配，覆盖加载、空与错误态，展开一组即可查看子任务、答复请求或重试失败步骤。",
  createdAt: "2026-12-13",
  usage: `import { AgentFleet, type AgentFleetData } from "@/components/ui/agent-fleet";

interface ClusterResponse {
  groups: { id: string; name: string; goal: string; state: "running" | "done"; spend: number }[];
}

const toFleetData = (res: ClusterResponse): AgentFleetData =>
  res.groups.map((item) => ({
    id: item.id,
    name: item.name,
    task: item.goal,
    status: item.state,
    cost: item.spend,
  }));

export function FleetPanel({ response, isLoading, error, refetch }: {
  response?: ClusterResponse;
  isLoading: boolean;
  error?: string;
  refetch: () => void;
}) {
  return (
    <AgentFleet
      title="智能体分组"
      data={response}
      adapter={toFleetData}
      status={isLoading ? "loading" : error ? "error" : undefined}
      error={error}
      onRetry={refetch}
      onResolve={(agent, action) => submitResolution(agent.id, action)}
    />
  );
}`,
  specimens: [
    {
      slug: "basic",
      name: "多组智能体协作",
      description:
        "选择主卡片切换分支，再次点击可收起。打开文案助手答复命名请求，或前往发布负责人重试 iOS 构建。",
      file: "agent-fleet/basic.tsx",
    },
    {
      slug: "states",
      name: "数据状态 · 加载、空、错误与成功",
      description: "status 驱动加载骨架、空态与带重试的错误态，标题栏在非成功态保持可见。",
      file: "agent-fleet/states.tsx",
      directory: false,
    },
    {
      slug: "adapter",
      name: "Adapter · 接入自有编排接口",
      description:
        "data 传入原始集群响应，经 adapter 转为 AgentFleetData，并演示 formatValue 与 labels 覆盖。",
      file: "agent-fleet/adapter.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "data",
      type: "AgentFleetData | TSource",
      defaultValue: "—",
      description: "主智能体列表或原始数据源；缺省或为空数组时进入空态。",
    },
    {
      name: "adapter",
      type: "(source: TSource) => AgentFleetData",
      defaultValue: "—",
      description: "将自有接口结构转换为 AgentFleetData。",
    },
    {
      name: "status",
      type: '"loading" | "empty" | "error" | "success"',
      defaultValue: "按 data 推导",
      description: "数据状态；省略时有数据为 success，空数据为 empty。",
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
      defaultValue: '"智能体分组"',
      description: "汇总栏标题，在非成功态保持可见。",
    },
    {
      name: "open",
      type: "string | null",
      defaultValue: "—",
      description: "受控的当前展开主智能体 id；传入 null 收起全部。",
    },
    {
      name: "defaultOpen",
      type: "string | null",
      defaultValue: "首个主智能体 id",
      description: "非受控的初始展开项。",
    },
    {
      name: "now",
      type: "number",
      defaultValue: "系统时间",
      description: "当前毫秒时间戳；省略时在运行或等待期间每秒刷新。",
    },
    {
      name: "formatValue",
      type: "(amount: number) => string",
      defaultValue: "两位小数金额",
      description: "覆盖卡片与顶部汇总费用格式化。",
    },
    {
      name: "labels",
      type: "Partial<AgentFleetLabels>",
      defaultValue: "中文默认文案",
      description: "覆盖组件内部全部状态、汇总、操作按钮与无障碍文案。",
    },
    {
      name: "onRetry",
      type: "() => void",
      defaultValue: "—",
      description: "提供时错误态渲染重试按钮。",
    },
    {
      name: "onOpenChange",
      type: "(id: string | null) => void",
      defaultValue: "—",
      description: "切换或收起主卡片时触发。",
    },
    {
      name: "onResolve",
      type: "(agent: FleetAgent, action: FleetAction) => void",
      defaultValue: "—",
      description: "处理审批或失败任务时触发；未提供时不渲染操作按钮。",
    },
    {
      name: "onSelect",
      type: "(agent: FleetAgent) => void",
      defaultValue: "—",
      description: "点击子卡片时触发。",
    },
  ],
  accessibility: [
    "上下方向键移动主卡片焦点，Home 和 End 前往首尾，回车或空格展开或折叠。",
    "Tab 进入可操作的子卡片，回车打开任务窗口，Esc 关闭并把焦点还给子卡片。",
    "状态同时使用图标和文字，加载态标记 aria-busy，错误态以 role=alert 播报，支持减弱动态效果。",
  ],
};
