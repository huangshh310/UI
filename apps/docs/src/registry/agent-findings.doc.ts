import { AgentFindingsBasic } from "@/demos/agent-findings/basic";
import type { ComponentDoc } from "./registry.types";

export const AGENT_FINDINGS_DOC: ComponentDoc = {
  slug: "agent-findings",
  name: "Agent Findings",
  description:
    "跟踪多个智能体的检查进度，按严重程度统计问题。最新发现从顶部滑入，选择智能体可查看它的检查结果。",
  category: "ai",
  registryName: "agent-findings",
  dependencies: ["lucide-react", "motion", "clsx", "tailwind-merge"],
  usage: `import { AgentFindings, type Finding, type FindingAgent } from "@/components/ui/agent-findings";

export function Review({ agents, findings, onOpen }: {
  agents: FindingAgent[];
  findings: Finding[];
  onOpen: (finding: Finding) => void;
}) {
  return <AgentFindings title="结算检查" agents={agents} findings={findings} onOpen={onOpen} />;
}`,
  createdAt: "2026-12-13",
  specimens: [
    {
      slug: "basic",
      name: "结算流程检查",
      description:
        "四个智能体并行完成 64 项检查。点击智能体筛选发现，再次点击恢复全部。打开问题可查看文件位置和处理建议，关闭后继续回放。",
      file: "agent-findings/basic.tsx",
      Demo: AgentFindingsBasic,
    },
  ],
  api: [
    {
      name: "agents",
      type: "readonly FindingAgent[]",
      defaultValue: "必填",
      description:
        "每项包含 id、name、done 和 total，可提供 model、头像节点 avatar、当前步骤 step 和状态 status。状态可用 running、done、paused、failed，默认按完成数量判断。",
    },
    {
      name: "findings",
      type: "readonly Finding[]",
      defaultValue: "必填",
      description:
        "每项包含唯一 id、agentId、title、severity 和毫秒时间戳 at，可提供文件位置 location。严重程度为 critical、warning 或 note，提示不计入严重和警告数量。",
    },
    { name: "title", type: "string", defaultValue: "并行检查", description: "顶部标题。" },
    {
      name: "rows",
      type: "number",
      defaultValue: "4",
      description: "筛选后按时间从新到旧显示的最大条数，最少一条。",
    },
    {
      name: "now",
      type: "number",
      defaultValue: "系统时间",
      description: "用于计算相对时间的毫秒时间戳。传入后由调用方推进时钟。",
    },
    {
      name: "onOpen",
      type: "(finding: Finding) => void",
      defaultValue: "省略",
      description: "打开条目时收到原始记录。省略时条目只读。",
    },
    { name: "className", type: "string", defaultValue: "省略", description: "根容器附加样式。" },
  ],
  accessibility: [
    "使用 Tab 移动焦点，按回车键或空格键切换筛选、清除筛选或打开问题。",
    "智能体按钮通过 aria-pressed 表示选中状态。新发现通过礼貌实时区域播报，严重程度同时提供文字。",
    "组件宽度不足 480px 时隐藏检查计数与位置。减弱动态效果时关闭位移动画，示例停在完成状态。",
  ],
};
