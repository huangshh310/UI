import { AgentBoardBasic } from "@/demos/agent-board/basic";
import { ProjectBoardDemo } from "@/demos/agent-board/projects";
import type { ComponentDoc } from "./registry.types";

export const AGENT_BOARD_DOC: ComponentDoc = {
  slug: "agent-board",
  name: "Agent Board",
  category: "ai",
  registryName: "agent-board",
  createdAt: "2026-12-12",
  description:
    "沿连线查看每个智能体参与的项目和产出。项目卡片展示最新进展、参与者和最近 14 次更新，需要确认的事项标为红色。",
  dependencies: ["lucide-react", "clsx", "tailwind-merge"],
  usage: `import { AgentBoard } from "@/components/ui/agent-board";

export function Example() {
  return (
    <AgentBoard
      agents={[{ id: "dev", name: "研发助手", status: "working" }]}
      projects={[{ id: "ui", name: "组件库" }]}
      outputs={[{ id: "pr", name: "合并请求" }]}
      updates={[{
        id: "1", agent: "dev", project: "ui", text: "更新卡片示例",
        output: "pr", ref: "#601"
      }]}
    />
  );
}`,
  specimens: [
    {
      slug: "basic",
      name: "项目动态与审核",
      description:
        "悬停或聚焦卡片查看关联。点击结算服务的「审核」模拟确认合并，观察产出变化。演示仅更新本地数据。",
      file: "agent-board/basic.tsx",
      Demo: AgentBoardBasic,
    },
    {
      slug: "projects",
      name: "仅显示智能体和项目",
      description: "省略产出列表时，保留两排卡片和项目间的工作关系。",
      file: "agent-board/projects.tsx",
      Demo: ProjectBoardDemo,
      directory: false,
    },
  ],
  api: [
    {
      name: "agents",
      type: "readonly BoardAgent[]",
      defaultValue: "必填",
      description:
        "每项包含 id、name，可提供 logo、tone 和 status。status 支持 working 和 idle，省略时显示空闲。",
    },
    {
      name: "projects",
      type: "readonly BoardProject[]",
      defaultValue: "必填",
      description:
        "每项包含 id、name。source 可设置名称和图标，needs 可设置请求方 agent 和待审核说明 text。",
    },
    {
      name: "outputs",
      type: "readonly BoardOutput[]",
      defaultValue: "省略",
      description: "按 id 汇总产出，显示 name、icon、总数和最新编号。省略时隐藏产出行。",
    },
    {
      name: "updates",
      type: "readonly BoardUpdate[]",
      defaultValue: "必填",
      description:
        "按时间从早到晚传入，每次更新包含唯一 id、agent、project 和 text，可附 output 与 ref。相同关系共用一条线。",
    },
    {
      name: "onReview",
      type: "(project: BoardProject) => void",
      defaultValue: "省略",
      description: "点击审核时传回对应项目。由调用方处理请求，移除 needs 并更新记录。省略时只读。",
    },
    {
      name: "title",
      type: "string",
      defaultValue: "智能体看板",
      description: "看板的无障碍名称。",
    },
    { name: "className", type: "string", defaultValue: "省略", description: "根容器附加样式。" },
  ],
  accessibility: [
    "Tab 可依次聚焦三排卡片和审核按钮，使用 Enter 或空格审核。",
    "读屏软件可获取每张卡片的状态、数量及最新进展，并听到新增记录。",
    "窄屏下项目纵向排列，隐藏连线。开启减弱动态效果时停止光迹和数字滚动。",
  ],
};
