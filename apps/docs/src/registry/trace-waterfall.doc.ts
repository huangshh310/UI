import TraceWaterfallBasicDemo from "@/demos/trace-waterfall/basic";
import type { ComponentDoc } from "./registry.types";

export const TRACE_WATERFALL_DOC: ComponentDoc = {
  slug: "trace-waterfall",
  name: "Trace Waterfall",
  description:
    "把一次智能体运行拆成时间轴上的甘特条带：时间刻度网格贯穿条形区，LLM、工具与子代理按类型着色，live 模式下运行中条带随内部时钟伸长、now 竖线右移；每行右侧标注费用，子代理子树可折叠，行可展开查看模型、错误与输入输出，最慢调用带徽标。",
  category: "ai",
  registryName: "trace-waterfall",
  dependencies: ["lucide-react"],
  createdAt: "2026-12-12",
  usage: `import { TraceWaterfall } from "@/components/ui/trace-waterfall";

export function Example() {
  return (
    <TraceWaterfall
      root={{
        id: "run",
        name: "agent.run",
        kind: "agent",
        status: "done",
        start: 0,
        end: 1200,
        children: [
          { id: "llm", name: "llm.generate", kind: "llm", status: "done", start: 100, end: 900 },
        ],
      }}
      now={1200}
    />
  );
}`,
  specimens: [
    {
      slug: "basic",
      name: "live 模式下的定价页上线运行",
      description:
        "编排者下嵌套规划、研究子代理（可折叠的三条子调用）与编码子代理；失败工具以红色呈现，运行中的修复条带随内部时钟伸长、now 竖线右移，最慢调用带徽标，费用列按行标注。",
      file: "trace-waterfall/basic.tsx",
      Demo: TraceWaterfallBasicDemo,
    },
  ],
  api: [
    {
      name: "root",
      type: "TraceWaterfallSpan",
      defaultValue: "必填",
      description: "根跨度，children 递归表示嵌套调用",
    },
    {
      name: "now",
      type: "number",
      defaultValue: "—",
      description: "运行中的当前时间；提供后运行中条带延伸到该时刻并绘制 now 竖线",
    },
    {
      name: "live",
      type: "boolean",
      defaultValue: "false",
      description:
        "实时模式：内部以 100ms 步进推进时钟，运行中条带伸长、now 线右移，卸载时自动清理",
    },
    {
      name: "startedAt",
      type: "number",
      defaultValue: "根跨度 start",
      description: "时间轴原点",
    },
    {
      name: "openId",
      type: "string",
      defaultValue: "—",
      description: "受控展开的跨度 id",
    },
    {
      name: "defaultOpenId",
      type: "string",
      defaultValue: "—",
      description: "非受控初始展开的跨度 id",
    },
    {
      name: "onOpenChange",
      type: "(id: string | undefined) => void",
      defaultValue: "—",
      description: "展开状态变化时触发",
    },
    {
      name: "markSlowest",
      type: "boolean",
      defaultValue: "true",
      description: "是否标出耗时最长的跨度",
    },
    {
      name: "minRange",
      type: "number",
      defaultValue: "1000",
      description: "时间轴最小范围（毫秒）",
    },
    {
      name: "formatCost",
      type: "(cost: number) => string",
      defaultValue: "美元两位小数",
      description: "成本格式化函数",
    },
    { name: "title", type: "string", defaultValue: '"运行追踪"', description: "面板标题" },
  ],
  accessibility: [
    "每个跨度是带 aria-expanded 的按钮；展开区在收起时设置 inert，避免焦点进入不可见内容。",
    "子代理子树折叠是独立的 chevron 按钮，aria-expanded 表达展开状态，折叠后以 +N 徽标提示隐藏的调用数。",
    "条带颜色之外，跨度名称、类型（sr-only）与错误文案共同传达语义，不依赖颜色单独区分。",
    "耗时、成本与 Token 使用等宽数字；时间轴刻度以文本给出，便于读屏获取。",
    "运行中条带使用脉冲动画，prefers-reduced-motion 下停止。",
  ],
};
