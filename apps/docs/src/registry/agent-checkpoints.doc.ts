/**
 * AgentCheckpoints 的文档数据：示例清单、API 表格、可访问性说明。
 */
import { AgentCheckpointsBasic } from "@/demos/agent-checkpoints/basic";
import { CheckpointHistoryDemo } from "@/demos/agent-checkpoints/history";
import type { ComponentDoc } from "./registry.types";

export const AGENT_CHECKPOINTS_DOC: ComponentDoc = {
  slug: "agent-checkpoints",
  name: "Agent Checkpoints",
  description:
    "沿时间线查看智能体的执行记录。回退后从选中的检查点开始新尝试，历史分支仍可查看和恢复。",
  category: "ai",
  registryName: "agent-checkpoints",
  dependencies: ["lucide-react", "clsx", "tailwind-merge"],
  usage: `import { AgentCheckpoints } from "@/components/ui/agent-checkpoints";

export function Demo() {
  return <AgentCheckpoints task="生成报告" checkpoints={[
    { id: "a", title: "读取日志", at: 5000 },
    { id: "b", parent: "a", title: "解析失败", status: "failed" },
    { id: "c", parent: "a", title: "分段解析", status: "running" },
  ]} />;
}`,
  createdAt: "2026-12-12",
  specimens: [
    {
      slug: "basic",
      name: "回退并重新尝试",
      description:
        "支付测试失败后，主路径从价格表处分叉。悬停历史记录并点击「回退」，可从任意旧节点重新执行。演示仅更新本地数据。",
      file: "agent-checkpoints/basic.tsx",
      Demo: AgentCheckpointsBasic,
    },
    {
      slug: "history",
      name: "只读运行记录",
      description: "省略回退操作，自定义时间和费用格式。",
      file: "agent-checkpoints/history.tsx",
      Demo: CheckpointHistoryDemo,
      directory: false,
    },
  ],
  api: [
    {
      name: "checkpoints",
      type: "readonly Checkpoint[]",
      defaultValue: "必填",
      description:
        "按创建顺序传入，每项包含唯一 id 和 title。parent 指向前序节点；同一节点的第二个及后续子节点开启新尝试。可提供 icon、时间 at（毫秒）、文件数 files 和本步费用 cost。",
    },
    {
      name: "status",
      type: '"done" | "running" | "failed" | "stopped"',
      defaultValue: "done",
      description: "检查点字段，表示完成、执行中、失败或停止。",
    },
    {
      name: "head",
      type: "string",
      defaultValue: "最后一个检查点",
      description: "当前位置的 id，高亮该节点及其祖先。",
    },
    {
      name: "onRewind",
      type: "(point: Checkpoint) => void",
      defaultValue: "只读",
      description:
        "回退时传回所选检查点。由调用方恢复状态、追加以该点为 parent 的新记录并更新 head。",
    },
    { name: "title", type: "string", defaultValue: "检查点", description: "卡片标题。" },
    { name: "task", type: "string", defaultValue: "省略", description: "任务名称，窄屏隐藏。" },
    {
      name: "formatTime",
      type: "(ms: number) => string",
      defaultValue: "分:秒",
      description: "格式化单步时间。",
    },
    {
      name: "formatCost",
      type: "(amount: number) => string",
      defaultValue: "美元",
      description: "格式化全部尝试的累计费用。",
    },
    { name: "className", type: "string", defaultValue: "省略", description: "根容器附加样式。" },
  ],
  accessibility: [
    "Tab 进入列表，方向键逐项移动，Home 和 End 跳转首尾，Enter 或空格回退。",
    '当前位置带有 aria-current="step"。读屏软件可获取尝试次数、状态和路径，检查点数量变化时自动播报。',
    "超过 14 条时在卡片内滚动。启用减弱动态效果后关闭扫光与入场动画。",
  ],
};
