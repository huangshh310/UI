import AgentHandoffBasicDemo from "@/demos/agent-handoff/basic";
import type { ComponentDoc } from "./registry.types";

export const AGENT_HANDOFF_DOC: ComponentDoc = {
  slug: "agent-handoff",
  name: "Agent Handoff",
  description:
    "任务像接力一样在多个代理之间传递：代理卡片排成接力链，之间用平滑曲线连接并有流动光点表示任务传递；每个交接点用绿色「随交接传递」与红色「途中丢失」区块列出上下文，丢失项可单独恢复。",
  category: "ai",
  registryName: "agent-handoff",
  dependencies: ["lucide-react"],
  createdAt: "2026-12-12",
  usage: `import { AgentHandoff } from "@/components/ui/agent-handoff";

export function Example() {
  return (
    <AgentHandoff
      agents={[
        { id: "researcher", name: "Researcher", status: "idle", description: "找来源" },
        { id: "writer", name: "Writer", status: "working", description: "写初稿", task: "发布文章" },
      ]}
      handoffs={[
        {
          id: "r-w",
          from: "researcher",
          to: "writer",
          items: [{ id: "brief", label: "发布简报", kind: "file" }],
        },
      ]}
    />
  );
}`,
  specimens: [
    {
      slug: "basic",
      name: "发布文章的三段接力",
      description:
        "Researcher → Writer → Reviewer：曲线连接 + 流动光点，两次交接共 7 个条目；hover 交接腿高亮两端代理，明细可折叠，2 项丢失条目提供恢复入口。",
      file: "agent-handoff/basic.tsx",
      Demo: AgentHandoffBasicDemo,
    },
  ],
  api: [
    {
      name: "agents",
      type: "AgentHandoffAgent[]",
      defaultValue: "必填",
      description:
        "按接力顺序排列的代理，含 name、model、cost、duration、tone、status、description 与 task",
    },
    {
      name: "handoffs",
      type: "AgentHandoffGroup[]",
      defaultValue: "必填",
      description: "交接记录，通过 from/to 关联代理，items 支持 kind 与 lost",
    },
    {
      name: "onAssign",
      type: "(agentId: string) => void",
      defaultValue: "—",
      description: "给空闲且无任务的代理分配任务时触发",
    },
    {
      name: "onRestore",
      type: "(itemId: string) => void",
      defaultValue: "—",
      description: "恢复丢失条目时触发",
    },
    { name: "title", type: "string", defaultValue: '"代理接力"', description: "面板标题" },
    { name: "className", type: "string", defaultValue: "—", description: "根节点附加类名" },
  ],
  accessibility: [
    "根节点是带名称的 section；代理与交接卡分别使用 article，交接明细由带 aria-expanded 的按钮折叠展开。",
    "丢失条目除删除线外归入红色「途中丢失」区块并附数量标注，恢复按钮带完整文案。",
    "连接曲线与流动光点为装饰性元素并标记 aria-hidden；光点动画在 prefers-reduced-motion 下静止，工作中状态圆点停止脉冲。",
    "窄容器下代理卡与交接卡均堆叠为单列，阅读顺序与接力顺序一致。",
  ],
};
