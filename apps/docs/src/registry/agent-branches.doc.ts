/**
 * AgentBranches 的文档数据：示例清单、API 表格、可访问性说明。
 */
import { AgentBranchesBasic } from "@/demos/agent-branches/basic";
import { BranchLimits } from "@/demos/agent-branches/limits";
import type { ComponentDoc } from "./registry.types";

export const AGENT_BRANCHES_DOC: ComponentDoc = {
  slug: "agent-branches",
  name: "Agent Branches",
  description: "回放一次智能体运行。沿彩色分支查看并行任务、主线等待时间和每个智能体的上下文用量。",
  category: "ai",
  registryName: "agent-branches",
  dependencies: ["lucide-react", "clsx", "tailwind-merge"],
  usage: `import { AgentBranches } from "@/components/ui/agent-branches";

export function Demo() {
  return <AgentBranches
    title="资料整理"
    agents={[{ id: "lead", name: "主笔" }, { id: "read", name: "调研", parent: "lead", start: 3, summary: 500 }]}
    tasks={[
      { id: "a", agent: "lead", label: "规划", start: 0, end: 3, tokens: 1500 },
      { id: "b", agent: "read", label: "阅读", start: 4, end: 10, tokens: 32000 },
      { id: "c", agent: "lead", label: "撰写", start: 11, end: 15, tokens: 4000 },
    ]}
  />;
}`,
  createdAt: "2026-12-12",
  specimens: [
    {
      slug: "basic",
      name: "并行调研与汇合",
      description:
        "右侧竖线表示当前时刻。暂停后悬停或聚焦名称，查看对应分支与用量。点击可保持高亮。",
      file: "agent-branches/basic.tsx",
      Demo: AgentBranchesBasic,
    },
    {
      slug: "limits",
      name: "失败重试与上下文超限",
      description: "暂停在运行结束时。虚线边框表示失败，用量条填满后仍显示实际消耗。",
      file: "agent-branches/limits.tsx",
      Demo: BranchLimits,
      directory: false,
    },
  ],
  api: [
    { name: "title", type: "string", defaultValue: "智能体分支", description: "运行名称。" },
    {
      name: "agents",
      type: "readonly BranchAgent[]",
      defaultValue: "必填",
      description:
        "每项包含 id、name。省略 parent 的为主智能体。同一父级下 start 相同的分支一起汇合。可设置 end、tone、初始用量 base 和回传摘要用量 summary。",
    },
    {
      name: "tasks",
      type: "readonly BranchTask[]",
      defaultValue: "必填",
      description:
        "每项包含 id、agent、label、start、end。时间单位为秒。可设置 failed、tool 和 tokens，消耗按任务进度累计。",
    },
    {
      name: "duration",
      type: "number",
      defaultValue: "最后结束时间",
      description: "单轮时长（秒）。",
    },
    {
      name: "window",
      type: "number",
      defaultValue: "单轮的 75%",
      description: "可见时间范围（秒），最多显示一轮。",
    },
    {
      name: "startAt",
      type: "number",
      defaultValue: "首次分叉中点",
      description: "初始播放位置（秒）。",
    },
    {
      name: "contextLimit",
      type: "number",
      defaultValue: "200000",
      description: "每个智能体的上下文上限（token）。",
    },
    { name: "speed", type: "number", defaultValue: "4", description: "回放倍速。" },
    {
      name: "autoPlay",
      type: "boolean",
      defaultValue: "true",
      description: "自动循环回放。关闭后仍可手动播放。",
    },
    {
      name: "onTime",
      type: "(seconds: number) => void",
      defaultValue: "省略",
      description: "播放位置变化时同步当前秒数。",
    },
    { name: "className", type: "string", defaultValue: "省略", description: "根容器附加样式。" },
  ],
  accessibility: [
    "使用 Tab 聚焦分支，回车或空格固定高亮。上一轮的分支不参与键盘导航。",
    "读屏软件可获取各分支的状态、用量和超限信息，汇合与完成时有播报。",
    "开启减弱动态效果时默认暂停。宽度小于 560px 时保留分支标记，用量按单列排列。",
  ],
};
