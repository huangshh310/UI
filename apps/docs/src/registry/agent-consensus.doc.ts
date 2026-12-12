/**
 * AgentConsensus 的文档数据：示例清单、API 表格、可访问性说明。
 */
import { AgentConsensusBasic } from "@/demos/agent-consensus/basic";
import { QuorumDemo } from "@/demos/agent-consensus/quorum";
import type { ComponentDoc } from "./registry.types";

export const AGENT_CONSENSUS_DOC: ComponentDoc = {
  slug: "agent-consensus",
  name: "Agent Consensus",
  description:
    "查看多个智能体对同一问题的选择。改票时连线转向新方案，达成共识后列出其他智能体的异议理由。",
  category: "ai",
  registryName: "agent-consensus",
  dependencies: ["lucide-react", "clsx", "tailwind-merge"],
  usage: `import { AgentConsensus } from "@/components/ui/agent-consensus";

export function Demo() {
  return <AgentConsensus
    question="如何部署？"
    agents={[{id: "dev", name: "研发"}, {id: "ops", name: "运维"}]}
    options={[{id: "local", label: "自行部署"}, {id: "cloud", label: "托管服务"}]}
    votes={[{agent: "dev", option: "local"}, {agent: "ops"}]}
    round={1}
  />;
}`,
  createdAt: "2026-12-13",
  specimens: [
    {
      slug: "basic",
      name: "多轮投票与异议",
      description: "第一轮得票为 2:2:1。运维和成本助手依次改票，安全助手保留异议。示例自动循环。",
      file: "agent-consensus/basic.tsx",
      Demo: AgentConsensusBasic,
    },
    {
      slug: "quorum",
      name: "自定义共识门槛",
      description: "要求超过 75% 的智能体赞同。四人中有三人赞同，恰好达到门槛，仍未达成共识。",
      file: "agent-consensus/quorum.tsx",
      Demo: QuorumDemo,
      directory: false,
    },
  ],
  api: [
    {
      name: "agents",
      type: "readonly ConsensusAgent[]",
      defaultValue: "必填",
      description: "智能体列表。每项含唯一 id、name，可用 color 指定 CSS 颜色。",
    },
    {
      name: "options",
      type: "readonly ConsensusOption[]",
      defaultValue: "必填",
      description: "方案列表。每项含唯一 id、label，可提供 detail 和图标节点 icon。",
    },
    {
      name: "votes",
      type: "readonly ConsensusVote[]",
      defaultValue: "必填",
      description:
        "agent 对应智能体 id，option 对应方案 id。省略 option 表示思考中。每人只计最后一票，reason 用于说明异议。",
    },
    {
      name: "quorum",
      type: "number",
      defaultValue: "0.5",
      description: "得票最多且不并列的方案，票数占全部智能体的比例严格超过该值时达成共识。",
    },
    { name: "round", type: "number", defaultValue: "省略", description: "投票进行中显示的轮次。" },
    { name: "question", type: "string", defaultValue: "省略", description: "智能体讨论的问题。" },
    { name: "title", type: "string", defaultValue: "共识", description: "卡片标题。" },
    { name: "className", type: "string", defaultValue: "省略", description: "根容器附加样式。" },
  ],
  accessibility: [
    "组件只读，不占用 Tab 焦点。智能体的选择、票数和异议可通过读屏软件读取。",
    "投票进度和共识变化自动播报。宽度小于 540px 时隐藏连线，在每行显示选择。",
    "开启减弱动态效果后关闭连线动画，示例停在最终结果。",
  ],
};
