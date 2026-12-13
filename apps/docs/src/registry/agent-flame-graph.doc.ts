import { AgentFlameGraphBasic } from "@/demos/agent-flame-graph/basic";
import type { ComponentDoc } from "./registry.types";

export const AGENT_FLAME_GRAPH_DOC: ComponentDoc = {
  slug: "agent-flame-graph",
  name: "Agent Flame Graph",
  category: "ai",
  registryName: "agent-flame-graph",
  description:
    "用火焰图查看多智能体调用栈。块宽表示耗时、Token 用量或费用，点击任一调用可放大该分支。",
  dependencies: ["lucide-react", "motion", "clsx", "tailwind-merge"],
  createdAt: "2026-12-13",
  usage: `import { AgentFlameGraph, type FlameNode } from "@/components/ui/agent-flame-graph";

const run: FlameNode = {
  id: "root", name: "调度助手", kind: "agent", start: 0, end: 8000,
  children: [
    { id: "model", name: "生成摘要", kind: "llm", model: "GPT-5", start: 200, end: 5400, tokens: 4200, cost: 0.06 },
    { id: "write", name: "docs.update", kind: "tool", start: 5600, end: 7700 },
  ],
};

export function Demo() {
  return <AgentFlameGraph title="更新文档" root={run} />;
}`,
  specimens: [
    {
      slug: "basic",
      name: "版本发布调用栈",
      description:
        "切换指标查看各环节的占比，搜索 github 定位相关调用。点击开发助手放大分支。悬停红色调用块可查看错误并模拟重试。",
      file: "agent-flame-graph/basic.tsx",
      Demo: AgentFlameGraphBasic,
    },
  ],
  api: [
    {
      name: "root",
      type: "FlameNode",
      defaultValue: "必填",
      description:
        "根节点与 children 组成调用树，每项需要唯一 id、name、kind 和相对毫秒数 start。kind 可为 agent、llm 或 tool。",
    },
    {
      name: "end / status",
      type: "number / 'running' | 'done' | 'failed'",
      defaultValue: "按结束时间推断",
      description: "节点结束时间。运行中可省略 end 或明确标记 running 并传入当前进度。",
    },
    {
      name: "tokens / cost",
      type: "number",
      defaultValue: "0",
      description: "节点自身消耗，子节点用量自动累加。负数与非有限值按零处理。",
    },
    {
      name: "model / tool / detail / error",
      type: "string",
      defaultValue: "省略",
      description: "节点的模型、工具、调用说明与失败原因。",
    },
    {
      name: "icon / color",
      type: "ReactNode / string",
      defaultValue: "按类型显示",
      description: "自定义节点图标和 CSS 颜色。",
    },
    {
      name: "now / startedAt",
      type: "number",
      defaultValue: "自动计时",
      description: "传入相对毫秒数 now 控制进度，或用开始时间戳 startedAt 驱动内部时钟。",
    },
    {
      name: "metric / defaultMetric / onMetricChange",
      type: "FlameMetric / (value: FlameMetric) => void",
      defaultValue: "time",
      description: "按 time、tokens 或 cost 决定块宽，支持受控与非受控模式。",
    },
    {
      name: "zoomId / defaultZoomId / onZoomChange",
      type: "string | null / (id: string | null) => void",
      defaultValue: "null",
      description: "放大的节点标识。null 显示整次运行。",
    },
    {
      name: "query / defaultQuery / onQueryChange",
      type: "string / (query: string) => void",
      defaultValue: "空字符串",
      description: "匹配名称、模型、工具和详情，智能体仅匹配名称。占比基于整次运行。",
    },
    {
      name: "onRetry",
      type: "(node: FlameNode) => void",
      defaultValue: "省略",
      description: "为失败调用提供重试操作，由调用方更新数据。",
    },
    {
      name: "title / rootLabel",
      type: "string",
      defaultValue: "调用分析 / 运行",
      description: "卡片标题与路径起点。",
    },
    {
      name: "formatCost",
      type: "(amount: number) => string",
      defaultValue: "美元",
      description: "格式化费用刻度、汇总、调用块和详情。",
    },
    { name: "className", type: "string", defaultValue: "省略", description: "根元素附加样式。" },
  ],
  accessibility: [
    "左右方向键在同一行移动，上下方向键前往父级和首个子级，Home 回到当前分支。",
    "回车或空格放大或返回，Esc 和退格键返回上一级。失败调用按 R 重试，Tab 进入详情中的重试按钮。",
    "用方向键切换指标。搜索匹配数量和占比通过实时区域播报。开启减弱动态效果后示例展示完整运行。",
  ],
};
