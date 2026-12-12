import AgentTreeBasicDemo from "@/demos/agent-tree/basic";
import type { ComponentDoc } from "./registry.types";

export const AGENT_TREE_DOC: ComponentDoc = {
  slug: "agent-tree",
  name: "Agent Tree",
  description:
    "编排者与子代理的实时层级树：顶部汇总运行 / 排队 / 失败 / 完成计数与总成本，节点卡显示模型、任务、成本与耗时；浅蓝圆角正交折线横向连接子代理，分支可折叠为一行汇总，运行中节点的耗时每秒递增。",
  category: "ai",
  registryName: "agent-tree",
  dependencies: ["lucide-react"],
  createdAt: "2026-12-12",
  usage: `import { AgentTree } from "@/components/ui/agent-tree";

export function Example() {
  return (
    <AgentTree
      root={{
        id: "orchestrator",
        name: "Orchestrator",
        task: "周五前上线新的定价页",
        status: "running",
        model: "Opus 5.5",
        cost: 0.69,
        started: Date.now() - 32_000,
        children: [
          { id: "writer", name: "Writer", task: "撰写三档方案文案", status: "running" },
        ],
      }}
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
      Demo: AgentTreeBasicDemo,
    },
  ],
  api: [
    {
      name: "root",
      type: "AgentTreeNode",
      defaultValue: "必填",
      description: "根节点，children 递归表示子代理；log 字段提供可展开的最近一条日志",
    },
    { name: "crumb", type: "string", defaultValue: '"Agents"', description: "面包屑前缀" },
    {
      name: "collapsed",
      type: "string[]",
      defaultValue: "—",
      description: "受控的折叠节点 id 列表",
    },
    {
      name: "defaultCollapsed",
      type: "string[]",
      defaultValue: "[]",
      description: "非受控的初始折叠节点列表",
    },
    {
      name: "onCollapsedChange",
      type: "(ids: string[]) => void",
      defaultValue: "—",
      description: "折叠状态变化时触发",
    },
    {
      name: "onSelect",
      type: "(id: string) => void",
      defaultValue: "—",
      description: "点击节点名称时触发",
    },
    {
      name: "now",
      type: "number",
      defaultValue: "—",
      description: "计算运行中耗时的当前时间；未提供时组件内部每秒自动递增",
    },
    {
      name: "formatCost",
      type: "(cost: number) => string",
      defaultValue: "美元两位小数",
      description: "成本格式化函数",
    },
    { name: "title", type: "string", defaultValue: '"智能体树"', description: "面板标题" },
  ],
  accessibility: [
    "面板是带名称的 section；节点名称在提供 onSelect 时变为按钮，可用 Tab 与 Enter 操作。",
    "折叠按钮使用 aria-expanded；折叠的子树高度归零且 inert，可随过渡动画重新展开。",
    "日志展开按钮独立可聚焦，点击卡片空白处亦可展开，且不会与内部按钮冲突。",
    "连接线为 aria-hidden 的装饰性 SVG；状态同时使用文字徽章与颜色图标，reduced-motion 下停止脉冲。",
    "成本与耗时使用等宽数字；hover 上浮在 reduced-motion 下关闭。",
  ],
};
