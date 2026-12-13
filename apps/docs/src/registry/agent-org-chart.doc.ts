import { AgentOrgChartBasic } from "@/demos/agent-org-chart/basic";
import type { ComponentDoc } from "./registry.types";

export const AGENT_ORG_CHART_DOC: ComponentDoc = {
  slug: "agent-org-chart",
  name: "AgentOrgChart",
  description:
    "以双层卡片与汇报连线展示人类负责人与 AI 智能体的组织架构，升级请求沿汇报链向上传递并在负责人卡片中直接批准或回复。",
  category: "ai",
  registryName: "agent-org-chart",
  dependencies: ["lucide-react", "motion", "clsx", "tailwind-merge"],
  usage: `import { AgentOrgChart, type OrgEscalation, type OrgNode } from "@/components/ui/agent-org-chart";

const nodes: OrgNode[] = [
  { id: "lena", kind: "person", name: "林娜", role: "运营负责人" },
  { id: "noah", kind: "person", name: "周诺", role: "支持主管", parent: "lena" },
  { id: "refunds", kind: "agent", name: "退款助手", model: "Sonnet 5.5", status: "working", parent: "noah" },
];

const escalations: OrgEscalation[] = [
  { id: "e1", from: "refunds", label: "是否为订单 #48213 退还 ¥4,600？" },
];

export function Team() {
  return <AgentOrgChart title="运营团队" nodes={nodes} escalations={escalations} onApprove={(e) => console.log(e.id)} />;
}`,
  createdAt: "2026-12-13",
  specimens: [
    {
      slug: "basic",
      name: "人与智能体混合组织架构",
      description:
        "展示三级汇报关系与子智能体结构；退款助手发起升级时，琥珀连线沿汇报链向上亮起并提示负责人周诺审批。",
      file: "agent-org-chart/basic.tsx",
      Demo: AgentOrgChartBasic,
    },
  ],
  api: [
    {
      name: "nodes",
      type: "OrgNode[]",
      defaultValue: "必填",
      description:
        "组织节点列表 { id, kind, name, parent?, role?, avatar?, model?, logo?, tools?, status?, task?, color? }，支持人物、智能体与子智能体层级。",
    },
    {
      name: "escalations",
      type: "OrgEscalation[]",
      defaultValue: "[]",
      description:
        "待确认升级请求 { id, from, to?, label? }；未指定 to 时自动路由到发起智能体上方最近的人类负责人。",
    },
    {
      name: "onApprove / onReply",
      type: "(escalation: OrgEscalation) => void",
      defaultValue: "—",
      description: "在负责人详情浮层的升级条中显示「批准」与「回复」按钮，点击后回调对应升级项。",
    },
    {
      name: "title",
      type: "string",
      defaultValue: '"组织架构"',
      description: "顶部统计栏标题。",
    },
  ],
  accessibility: [
    "基于 WAI-ARIA Tree 模式，整个架构图仅占一个 Tab 停靠点，方向键与 Home/End 在层级与同级卡片间移动。",
    "点击或按 Enter/Space 打开卡片详情；包含升级请求且提供 onApprove 时，焦点自动移至「批准」按钮。",
    "新增升级请求通过 aria-live='polite' 区域播报；宽容器展示树图，窄容器自动切换为带汇报线的缩进列表。",
  ],
};
