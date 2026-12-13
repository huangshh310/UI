import { AgentLanesBasic } from "@/demos/agent-lanes/basic";
import type { ComponentDoc } from "./registry.types";
export const AGENT_LANES_DOC: ComponentDoc = {
  slug: "agent-lanes",
  name: "Agent Lanes",
  category: "ai",
  registryName: "agent-lanes",
  description: "在共享时间轴上查看多个智能体的并行任务、交接和审批。",
  dependencies: ["@base-ui/react", "lucide-react", "motion", "clsx", "tailwind-merge"],
  createdAt: "2026-12-13",
  usage: `import { AgentLanes, type LaneAgent, type LaneTask } from "@/components/ui/agent-lanes";

const agents: LaneAgent[] = [
  { id: "research", name: "调研助手" },
  { id: "writer", name: "文案助手" },
];
const tasks: LaneTask[] = [
  { id: "survey", agentId: "research", title: "竞品调研", start: 0, end: 600000, status: "done", handoffTo: "draft" },
  { id: "draft", agentId: "writer", title: "更新文案", start: 660000, status: "waiting", ask: "发布新文案？" },
];

export function Demo() {
  return <AgentLanes agents={agents} tasks={tasks} now={1800000} />;
}`,
  specimens: [
    {
      slug: "basic",
      name: "定价页上线协作",
      description:
        "示例加速回放最近 30 分钟的任务。悬停查看摘要，点击运维助手的待确认任务模拟批准或拒绝。虚线表示任务交接。",
      file: "agent-lanes/basic.tsx",
      Demo: AgentLanesBasic,
    },
  ],
  api: [
    {
      name: "agents",
      type: "readonly LaneAgent[]",
      defaultValue: "必填",
      description: "每项提供唯一 id、name，model 与 avatar 可选。每个智能体占一行。",
    },
    {
      name: "tasks",
      type: "readonly LaneTask[]",
      defaultValue: "必填",
      description:
        "每项提供唯一 id、agentId、title、status 和开始时间 start。end 省略时延伸至当前时刻。时间单位为毫秒。",
    },
    {
      name: "status",
      type: "'done' | 'running' | 'waiting' | 'failed'",
      defaultValue: "必填",
      description: "任务状态：已完成、运行中、待确认或失败。",
    },
    {
      name: "handoffTo",
      type: "string",
      defaultValue: "省略",
      description: "目标任务 id，也可传目标智能体 id 来连接后续首个任务。",
    },
    {
      name: "ask / summary / tools",
      type: "string / string | string[] / ReactNode[]",
      defaultValue: "省略",
      description: "审批问题、任务摘要和工具图标。",
    },
    {
      name: "now / span",
      type: "number",
      defaultValue: "系统时间 / 1800000",
      description: "当前时间与可见时间范围，单位毫秒。不传 now 时每秒刷新。",
    },
    {
      name: "onApprove / onReject",
      type: "(task: LaneTask) => void",
      defaultValue: "省略",
      description: "处理审批时回传任务。未提供对应回调时，批准后继续运行，拒绝后标为失败。",
    },
    {
      name: "onOpen",
      type: "(task: LaneTask) => void",
      defaultValue: "省略",
      description: "传入后，非审批任务的浮层显示打开按钮。",
    },
    {
      name: "title / className",
      type: "string",
      defaultValue: "智能体 / 省略",
      description: "标题和根元素附加样式。",
    },
  ],
  accessibility: [
    "使用 Tab 依次访问各泳道的任务，回车打开摘要或审批窗口。",
    "审批窗口默认聚焦批准按钮，Esc 关闭并返回原任务。待确认数量变化时礼貌播报。",
  ],
};
