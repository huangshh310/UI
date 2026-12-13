import { AgentFleetBasic } from "@/demos/agent-fleet/basic";
import type { ComponentDoc } from "./registry.types";
export const AGENT_FLEET_DOC: ComponentDoc = {
  slug: "agent-fleet",
  name: "Agent Fleet",
  category: "ai",
  registryName: "agent-fleet",
  description:
    "按主智能体查看任务树、实时费用和待处理事项。展开一组即可查看子任务、答复请求或重试失败步骤。",
  dependencies: ["@base-ui/react", "lucide-react", "motion", "clsx", "tailwind-merge"],
  createdAt: "2026-12-13",
  usage: `import { AgentFleet, type FleetAgent } from "@/components/ui/agent-fleet";

const agents: FleetAgent[] = [
  { id: "launch", name: "上线负责人", task: "更新定价页", status: "running", cost: 0.42,
    children: [
      { id: "copy", name: "文案助手", task: "撰写方案介绍", status: "waiting", cost: 0.18,
        ask: "使用新方案名称？", steps: [{ title: "起草文案", status: "done", took: 25000 }] },
    ] },
  { id: "support", name: "客服负责人", task: "处理工单", status: "running", cost: 0.12 },
];

export function Demo() {
  return <AgentFleet agents={agents} />;
}`,
  specimens: [
    {
      slug: "basic",
      name: "多组智能体协作",
      description:
        "选择主卡片切换分支，再次点击可收起。打开文案助手答复命名请求，或前往发布负责人重试 iOS 构建。示例在本地模拟费用和任务进度。",
      file: "agent-fleet/basic.tsx",
      Demo: AgentFleetBasic,
    },
  ],
  api: [
    {
      name: "agents",
      type: "readonly FleetAgent[]",
      defaultValue: "必填",
      description:
        "主智能体列表。每项包含唯一 id、name、task、status，可用 children 嵌套子智能体。",
    },
    {
      name: "status",
      type: "'queued' | 'running' | 'waiting' | 'done' | 'failed' | 'stopped'",
      defaultValue: "必填",
      description: "排队、运行、待确认、完成、失败或停止。待确认和失败分支优先显示处理提示。",
    },
    {
      name: "model / avatar / tools",
      type: "string / ReactNode / ReactNode[]",
      defaultValue: "省略",
      description: "模型名称、头像及任务前的工具图标，最多展示三个工具。",
    },
    {
      name: "steps",
      type: "FleetStep[]",
      defaultValue: "省略",
      description:
        "子智能体任务列表，每步包含 title，可指定 status、tool、took（毫秒数或格式化文本）。",
    },
    {
      name: "cost / started / ended",
      type: "number",
      defaultValue: "省略",
      description: "自身费用与起止时间戳（毫秒）。主卡汇总整个分支，顶部汇总所有分支。",
    },
    {
      name: "open / defaultOpen",
      type: "string | null",
      defaultValue: "首个主智能体",
      description: "受控展开项或初始展开项。传入 null 收起全部。",
    },
    {
      name: "onOpenChange",
      type: "(id: string | null) => void",
      defaultValue: "省略",
      description: "切换或收起主卡片时触发。",
    },
    {
      name: "ask / error",
      type: "string",
      defaultValue: "任务说明",
      description: "待确认的问题或失败原因，显示在步骤列表上方。",
    },
    {
      name: "onResolve",
      type: "(agent: FleetAgent, action: FleetAction) => void",
      defaultValue: "只读",
      description: "返回子智能体和 approve、reject、retry 或 dismiss，由调用方更新数据。",
    },
    {
      name: "onSelect",
      type: "(agent: FleetAgent) => void",
      defaultValue: "省略",
      description: "点击子卡片时触发。存在步骤时同时显示任务列表。",
    },
    {
      name: "now",
      type: "number",
      defaultValue: "系统时间",
      description: "当前毫秒时间戳。省略时在运行或等待期间每秒刷新。",
    },
    {
      name: "formatCost",
      type: "(amount: number) => string",
      defaultValue: "美元",
      description: "统一格式化卡片及总费用。",
    },
    { name: "title", type: "string", defaultValue: "智能体分组", description: "汇总栏标题。" },
    { name: "className", type: "string", defaultValue: "省略", description: "根元素附加样式。" },
  ],
  accessibility: [
    "上下方向键移动主卡片焦点，Home 和 End 前往首尾。回车或空格展开或折叠。",
    "Tab 进入可操作的子卡片，回车打开任务窗口。Esc 关闭并把焦点还给子卡片。",
    "状态同时使用图标和文字，汇总栏通过实时区域播报变化。支持减弱动态效果。",
  ],
};
