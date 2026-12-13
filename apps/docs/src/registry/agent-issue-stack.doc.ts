import { AgentIssueStackBasic } from "@/demos/agent-issue-stack/basic";
import type { ComponentDoc } from "./registry.types";
export const AGENT_ISSUE_STACK_DOC: ComponentDoc = {
  slug: "agent-issue-stack",
  name: "Agent Issue Stack",
  category: "ai",
  registryName: "agent-issue-stack",
  description:
    "在有限空间中逐项查看智能体发现的问题、相关分支、优先级和处理进度。支持堆叠翻页与上下循环。",
  createdAt: "2026-12-13",
  dependencies: ["lucide-react", "motion", "clsx", "tailwind-merge"],
  usage: `import { AgentIssueStack, type AgentIssue } from "@/components/ui/agent-issue-stack";

const issues: AgentIssue[] = [
  { id: "login", title: "修复登录会话失效", ref: { kind: "pr", label: "#412" },
    priority: "high", users: 78, owner: { id: "auth", name: "排查助手", working: true } },
  { id: "export", title: "批量导出发票", ref: { kind: "branch", label: "feat/export" },
    text: "按日期筛选并导出发票明细。", diff: { add: 214, del: 12 } },
];

export function Demo() {
  return <AgentIssueStack issues={issues} label="智能体发现的问题" />;
}`,
  specimens: [
    {
      slug: "basic",
      name: "问题轮播",
      description: "在堆叠和循环模式之间切换。将指针移入卡片暂停播放，聚焦后可用方向键翻页。",
      file: "agent-issue-stack/basic.tsx",
      Demo: AgentIssueStackBasic,
    },
  ],
  api: [
    {
      name: "issues",
      type: "readonly AgentIssue[]",
      defaultValue: "必填",
      description:
        "按展示顺序传入问题，每项需提供唯一 id 和 title。text 显示两行，time 显示在右上角。",
    },
    {
      name: "variant",
      type: "'stack' | 'cycle'",
      defaultValue: "stack",
      description: "堆叠模式显示翻页按钮，循环模式在上下显示相邻问题。",
    },
    {
      name: "autoPlay",
      type: "boolean",
      defaultValue: "true",
      description: "自动轮播。悬停、聚焦、切到其他标签页或启用减弱动效时暂停。",
    },
    {
      name: "interval",
      type: "number",
      defaultValue: "3200",
      description: "自动切换的间隔毫秒数，最小值为 1200。",
    },
    {
      name: "label",
      type: "string",
      defaultValue: "智能体问题",
      description: "轮播区域的无障碍名称。",
    },
    {
      name: "onChange",
      type: "(issue: AgentIssue, index: number) => void",
      defaultValue: "省略",
      description: "手动或自动翻页后返回当前问题和从零开始的索引。",
    },
    {
      name: "icon / color",
      type: "ReactNode / string",
      defaultValue: "省略",
      description: "问题图标及图标底色的色调。",
    },
    {
      name: "ref",
      type: "{ kind: 'pr' | 'merged' | 'branch'; label: string }",
      defaultValue: "省略",
      description: "关联的拉取请求、合并记录或分支。",
    },
    {
      name: "priority",
      type: "'urgent' | 'high' | 'medium' | 'low'",
      defaultValue: "medium",
      description: "优先级以文字和信号条标明。",
    },
    {
      name: "users / diff",
      type: "number / { add: number; del: number }",
      defaultValue: "省略",
      description: "受影响的用户数或增删行数，优先展示用户数。",
    },
    {
      name: "owner",
      type: "{ id: string; name: string; color?: string; working?: boolean }",
      defaultValue: "省略",
      description: "负责的智能体。根据 id 生成像素标识，working 表示正在处理。",
    },
    { name: "className", type: "string", defaultValue: "省略", description: "根元素附加样式。" },
  ],
  accessibility: [
    "聚焦轮播区域后使用方向键切换问题，Home 和 End 分别跳至第一项和最后一项。",
    "仅当前卡片对读屏工具可见，暂停自动播放后播报切换结果。",
  ],
};
