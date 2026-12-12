import AgentHandoffBasicDemo from "@/demos/agent-handoff/basic";
import type { ComponentDoc } from "./registry.types";

export const AGENT_HANDOFF_DOC: ComponentDoc = {
  slug: "agent-handoff",
  name: "Agent Handoff",
  description:
    "沿箭头查看任务从哪个代理交给了谁。展开交接记录，核对传递的上下文，逐项恢复丢失的信息。",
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
      name: "文章发布流程",
      description: "从调研、撰稿到审校共两次交接。将鼠标移到交接记录上或用键盘聚焦，查看交接双方。",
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
    "开启减弱动态效果时，连线和箭头保持静态。交接记录中保留双方名称。",
    "窄容器下按交出方、交接记录、接收方的顺序阅读。",
  ],
};
