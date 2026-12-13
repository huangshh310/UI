import { AgentGraphBasic } from "@/demos/agent-graph/basic";
import type { ComponentDoc } from "./registry.types";
export const AGENT_GRAPH_DOC: ComponentDoc = {
  slug: "agent-graph",
  name: "Agent Graph",
  registryName: "agent-graph",
  category: "ai",
  description: "查看智能体之间的协作和工具调用。沿连线追踪请求与响应，选择节点查看近期记录和费用。",
  createdAt: "2026-12-13",
  dependencies: ["motion", "lucide-react", "clsx", "tailwind-merge"],
  usage: `import { AgentGraph, type GraphNode, type GraphCall } from "@/components/ui/agent-graph";

const nodes: GraphNode[] = [
  { id: "lead", kind: "agent", name: "调度助手", lead: true, status: "working" },
  { id: "research", kind: "agent", name: "调研助手", status: "working", cost: 0.12 },
  { id: "search", kind: "tool", name: "网页搜索", short: "搜索" },
];

export function Demo({ calls }: { calls: GraphCall[] }) {
  return <AgentGraph nodes={nodes} edges={[["lead", "research"], ["research", "search"]]} calls={calls} />;
}`,
  specimens: [
    {
      slug: "basic",
      name: "定价页上线协作",
      description:
        "悬停或聚焦节点高亮直接连接，点击查看最近四次调用。示例用本地数据模拟调用、响应、失败与等待确认。",
      file: "agent-graph/basic.tsx",
      Demo: AgentGraphBasic,
    },
  ],
  api: [
    {
      name: "nodes",
      type: "readonly GraphNode[]",
      defaultValue: "必填",
      description:
        "节点需要唯一 id、name 和 kind（agent、tool 或 user）。首个智能体或指定 lead 的节点居中。",
    },
    {
      name: "short / icon",
      type: "string / ReactNode",
      defaultValue: "省略",
      description: "窄屏短名称及节点图标。",
    },
    {
      name: "status",
      type: "'idle' | 'working' | 'waiting' | 'error' | 'done'",
      defaultValue: "空闲",
      description: "节点状态。待确认和失败状态可从顶部进入。",
    },
    {
      name: "detail / doing / cost",
      type: "string / string / number",
      defaultValue: "省略",
      description: "模型信息、当前任务以及节点自身费用。",
    },
    {
      name: "calls",
      type: "readonly GraphCall[]",
      defaultValue: "[]",
      description:
        "按时间升序传入 id、from、to、at，支持 label、ms 和 status。新请求发出脉冲，同一 id 从 pending 更新为 ok 或 error 时显示反向响应。",
    },
    {
      name: "edges",
      type: "[string, string][]",
      defaultValue: "[]",
      description: "预设连接，调用也会自动添加连接。",
    },
    {
      name: "now / heatWindow",
      type: "number",
      defaultValue: "系统时间 / 20000",
      description: "时间戳和连线热度统计窗口，单位毫秒。顶部调用次数固定按最近一分钟统计。",
    },
    {
      name: "onSelect",
      type: "(node: GraphNode | null) => void",
      defaultValue: "省略",
      description: "选中时返回节点，关闭时返回 null。",
    },
    {
      name: "height",
      type: "number",
      defaultValue: "自适应",
      description: "绘图区高度，单位像素。宽度小于 520px 时使用纵向布局。",
    },
    {
      name: "formatCost",
      type: "(value: number) => string",
      defaultValue: "美元",
      description: "格式化总费用与节点费用。",
    },
    {
      name: "title / className",
      type: "string",
      defaultValue: "智能体关系图 / 省略",
      description: "标题及根元素附加样式。",
    },
  ],
  accessibility: [
    "Tab 聚焦节点，回车或空格查看详情，Esc 关闭并返回对应节点。",
    "读屏列表提供每个节点的状态、调用对象、次数与费用。减弱动态效果时隐藏脉冲。",
  ],
};
