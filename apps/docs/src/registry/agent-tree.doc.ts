import type { ComponentDoc } from "./registry.types";

export const AGENT_TREE_DOC: ComponentDoc = {
  slug: "agent-tree",
  name: "Agent Tree",
  description:
    "编排者与子代理的实时层级树。数据由使用者提供并可经 adapter 从自有编排接口转换，顶部汇总状态计数与总成本，支持加载 / 空 / 错误状态、分支折叠、受控日志展开与实时耗时递增。",
  category: "ai",
  registryName: "agent-tree",
  createdAt: "2026-12-12",
  usage: `import { AgentTree, type AgentTreeData } from "@/components/ui/agent-tree";

interface WorkflowNodeResponse {
  nodeId: string;
  agentName: string;
  objective: string;
  state: "running" | "done" | "failed" | "queued";
  usdCost?: number;
  subtasks?: WorkflowNodeResponse[];
}

const toAgentTree = (node: WorkflowNodeResponse): AgentTreeData => ({
  id: node.nodeId,
  name: node.agentName,
  task: node.objective,
  status: node.state,
  cost: node.usdCost,
  children: node.subtasks?.map(toAgentTree),
});

export function TreePanel({ graph, isLoading, error, refetch }: {
  graph?: WorkflowNodeResponse;
  isLoading: boolean;
  error?: string;
  refetch: () => void;
}) {
  return (
    <AgentTree
      title="发布编排树"
      data={graph}
      adapter={toAgentTree}
      status={isLoading ? "loading" : error ? "error" : undefined}
      error={error}
      onRetry={refetch}
      onSelect={(id, node) => openNodeInspector(id, node)}
    />
  );
}`,
  specimens: [
    {
      slug: "basic",
      name: "定价页改版实时代理树",
      description:
        "Orchestrator 下分 Researcher、Writer 与 Coder，Researcher 再展开两级子代理；运行中卡片成本与耗时每秒递增，头部计数实时汇总，点「+N 个子代理」折叠分支。",
      file: "agent-tree/basic.tsx",
    },
    {
      slug: "states",
      name: "数据状态 · 加载、空、错误与成功",
      description:
        "status 驱动画布区域的加载骨架、空态与带重试的错误态；面包屑与标题栏在各状态下保持可见。",
      file: "agent-tree/states.tsx",
      directory: false,
    },
    {
      slug: "adapter",
      name: "Adapter · 接入编排接口与节点回调",
      description:
        "data 直接传入后端工作流节点树，经 adapter 转为 AgentTreeData；同时演示 formatValue、labels 覆盖与 onSelect。",
      file: "agent-tree/adapter.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "data",
      type: "AgentTreeData | TSource",
      defaultValue: "—",
      description: "根节点及递归 children 子代理树；缺省时进入空态。",
    },
    {
      name: "adapter",
      type: "(source: TSource) => AgentTreeData",
      defaultValue: "—",
      description: "把自有接口数据转换为 AgentTreeData；提供时 data 可以是任意结构。",
    },
    {
      name: "status",
      type: '"loading" | "empty" | "error" | "success"',
      defaultValue: "按 data 推导",
      description: "数据状态；省略时有根节点数据为 success，否则为 empty。",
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
      type: "Partial<AgentTreeLabels>",
      defaultValue: "中文默认文案",
      description: "覆盖组件内部文案（状态标签、折叠按钮、日志读屏名称与数据状态文案等）。",
    },
    {
      name: "title",
      type: "ReactNode",
      defaultValue: '"智能体树"',
      description: "面板标题。",
    },
    {
      name: "crumb",
      type: "ReactNode",
      defaultValue: '"Agents"',
      description: "面包屑前缀。",
    },
    {
      name: "collapsed",
      type: "string[]",
      defaultValue: "—",
      description: "受控的折叠节点 id 列表。",
    },
    {
      name: "defaultCollapsed",
      type: "string[]",
      defaultValue: "[]",
      description: "非受控的初始折叠节点列表。",
    },
    {
      name: "expandedLogs",
      type: "string[]",
      defaultValue: "—",
      description: "受控的已展开日志节点 id 列表。",
    },
    {
      name: "defaultExpandedLogs",
      type: "string[]",
      defaultValue: "[]",
      description: "非受控的初始展开日志节点列表。",
    },
    {
      name: "now",
      type: "number",
      defaultValue: "—",
      description: "计算运行中耗时的当前时间；未提供时组件内部每秒自动递增。",
    },
    {
      name: "formatValue",
      type: "(cost: number) => string",
      defaultValue: "本地化两位小数金额",
      description: "成本格式化函数。",
    },
    {
      name: "formatDuration",
      type: "(ms: number) => string",
      defaultValue: "自动时长格式",
      description: "覆盖节点耗时格式化。",
    },
    {
      name: "onCollapsedChange",
      type: "(ids: string[]) => void",
      defaultValue: "—",
      description: "折叠状态变化时触发。",
    },
    {
      name: "onExpandedLogsChange",
      type: "(ids: string[]) => void",
      defaultValue: "—",
      description: "节点日志展开状态变化时触发。",
    },
    {
      name: "onSelect",
      type: "(id: string, node: AgentTreeNode) => void",
      defaultValue: "—",
      description: "点击节点名称时触发，返回节点 ID 与完整节点数据。",
    },
    {
      name: "onRetry",
      type: "() => void",
      defaultValue: "—",
      description: "提供时错误态渲染重试按钮。",
    },
  ],
  accessibility: [
    "面板以标题作为可访问名称（aria-labelledby），加载态标记 aria-busy，错误态以 role=alert 播报。",
    "节点名称在提供 onSelect 时变为按钮，可用 Tab 与 Enter 操作；折叠与日志按钮均暴露 aria-expanded。",
    "横向滚动容器支持键盘聚焦；连接线为 aria-hidden 的装饰性 SVG；reduced-motion 下关闭脉冲与位移过渡。",
  ],
};
