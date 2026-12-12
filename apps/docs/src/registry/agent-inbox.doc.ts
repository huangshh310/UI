import AgentInboxBasicDemo from "@/demos/agent-inbox/basic";
import type { ComponentDoc } from "./registry.types";

export const AGENT_INBOX_DOC: ComponentDoc = {
  slug: "agent-inbox",
  name: "Agent Inbox",
  description:
    "三列看板式的智能体任务收件箱：列头像素星号与计数，任务卡含实时时长、步骤与工具指标；卡片可展开最近步骤，批准后显示确认对勾并以滑入动画迁移到已完成列，重试回到运行中；支持看板 / 列表双视图。",
  category: "ai",
  registryName: "agent-inbox",
  dependencies: ["class-variance-authority", "lucide-react"],
  createdAt: "2026-12-12",
  usage: `import { AgentInbox } from "@/components/ui/agent-inbox";

export function Example() {
  return (
    <AgentInbox
      tasks={[
        {
          id: "migrate",
          title: "迁移用户表",
          status: "needs-you",
          model: "Opus 5.5",
          tools: 14,
          steps: [{ label: "预发预演通过", time: "2m ago" }],
        },
        { id: "review", title: "审查 PR #482", status: "running", startedAt: Date.now() },
      ]}
    />
  );
}`,
  specimens: [
    {
      slug: "basic",
      name: "三列看板智能体收件箱",
      description:
        "待确认列含失败任务与待批准任务，运行中任务的时长每秒递增；展开卡片可见模型名与最近步骤，批准后卡片滑入已完成列，失败任务重试后回到运行中。",
      file: "agent-inbox/basic.tsx",
      Demo: AgentInboxBasicDemo,
    },
  ],
  api: [
    {
      name: "tasks",
      type: "AgentInboxTask[]",
      defaultValue: "必填",
      description:
        "任务数组，含 title、status、model、steps（字符串或 { label, time }）、tools、failed 与 startedAt",
    },
    { name: "title", type: "string", defaultValue: '"智能体收件箱"', description: "面板标题" },
    { name: "crumb", type: "string", defaultValue: '"Agents"', description: "面包屑前缀" },
    {
      name: "view",
      type: '"board" | "list"',
      defaultValue: "—",
      description: "受控视图形态",
    },
    {
      name: "defaultView",
      type: '"board" | "list"',
      defaultValue: '"board"',
      description: "非受控初始视图",
    },
    {
      name: "onViewChange",
      type: "(view: AgentInboxView) => void",
      defaultValue: "—",
      description: "切换视图时触发",
    },
    {
      name: "onApprove",
      type: "(id: string) => void",
      defaultValue: "—",
      description: "批准待确认任务；卡片显示确认对勾后滑入已完成列",
    },
    {
      name: "onReject",
      type: "(id: string) => void",
      defaultValue: "—",
      description: "拒绝待确认任务；同样迁移到已完成列",
    },
    {
      name: "onRetry",
      type: "(id: string) => void",
      defaultValue: "—",
      description: "重试失败或运行中任务，卡片滑回运行中列",
    },
    {
      name: "onOpen",
      type: "(id: string) => void",
      defaultValue: "—",
      description: "打开任务详情",
    },
  ],
  accessibility: [
    "每个分栏是带名称的 section，任务使用 article；视图切换为 aria-pressed 的分段控件。",
    "展开 / 收起使用带 aria-expanded 的 chevron 按钮，卡片点击展开会忽略内部按钮的冒泡。",
    "展开区收起时高度归零且设置 inert，防止焦点进入隐藏内容。",
    "运行中卡片的脉冲省略号、滑入动画与确认徽标在 prefers-reduced-motion 下关闭。",
    "状态同时使用像素星号颜色与文字徽章表达，数字使用 tabular-nums。",
  ],
};
