import { CostWaterfallBasic } from "@/demos/cost-waterfall/basic";
import type { ComponentDoc } from "./registry.types";

export const COST_WATERFALL_DOC: ComponentDoc = {
  slug: "cost-waterfall",
  name: "Cost Waterfall",
  description:
    "沿运行顺序查看每次模型调用、工具调用和子智能体的累计开销。切换费用和 token 视图，定位最贵的步骤并展开输入输出。",
  category: "ai",
  registryName: "cost-waterfall",
  dependencies: ["lucide-react"],
  createdAt: "2026-12-14",
  usage: `import { CostWaterfall, type CostStep } from "@/components/ui/cost-waterfall";

const steps: CostStep[] = [
  { id: "plan", name: "制定提纲", kind: "llm", status: "done",
    model: "Atlas Pro", tokensIn: 4120, tokensOut: 960, cost: 0.044, duration: 3000 },
  { id: "review", name: "审核", kind: "agent", status: "running", children: [
    { id: "links", name: "检查链接", kind: "tool", status: "running", duration: 620 },
  ] },
];

export function RunCost() {
  return <CostWaterfall steps={steps} task="比较模型调用费用" />;
}`,
  specimens: [
    {
      slug: "basic",
      name: "费用与用量回放",
      description:
        "示例从规划、检索一路回放到保存报告。点击最贵步骤查看提示词和回复，展开 Reviewer 查看失败的链接检查。切换 Tokens 可比较输入与输出用量。",
      file: "cost-waterfall/basic.tsx",
      Demo: CostWaterfallBasic,
    },
  ],
  api: [
    {
      name: "steps",
      type: "CostStep[]",
      defaultValue: "必填",
      description:
        "按运行顺序提供步骤。每项含全树唯一的 id、name、kind、status，可通过 children 嵌套子步骤。",
    },
    {
      name: "steps[].kind",
      type: '"agent" | "llm" | "tool"',
      defaultValue: "必填",
      description: "子智能体、模型或工具，决定条带颜色和详情标题。",
    },
    {
      name: "steps[].status",
      type: '"running" | "done" | "failed"',
      defaultValue: "必填",
      description: "运行中显示扫光，失败时标出错误。",
    },
    {
      name: "steps[].model / detail / icon",
      type: "string / string / ReactNode",
      defaultValue: "—",
      description: "步骤名称旁的模型名、补充信息和图标。",
    },
    {
      name: "cost / tokensIn / tokensOut",
      type: "number",
      defaultValue: "0",
      description: "每步自身的费用、输入和输出 token 数。父级自动汇总子级，负费用表示返还。",
    },
    {
      name: "steps[].duration",
      type: "number",
      defaultValue: "—",
      description: "耗时或当前运行时长，单位为毫秒。",
    },
    {
      name: "input / output / error",
      type: "string",
      defaultValue: "—",
      description: "展开步骤后显示的输入、结果与失败原因。",
    },
    {
      name: "title / task",
      type: "string",
      defaultValue: "Run cost / —",
      description: "面板标题与任务说明。",
    },
    {
      name: "status",
      type: '"running" | "done" | "failed"',
      defaultValue: "从步骤推断",
      description: "覆盖整次运行的状态，例如个别工具失败但任务已完成。",
    },
    {
      name: "mode / defaultMode",
      type: '"cost" | "tokens"',
      defaultValue: "cost",
      description: "受控或初始计量方式。切换时保留折叠和详情状态。",
    },
    {
      name: "onModeChange",
      type: '(mode: "cost" | "tokens") => void',
      defaultValue: "—",
      description: "切换计量方式时触发。",
    },
    {
      name: "collapsed / defaultCollapsed",
      type: "string[]",
      defaultValue: "[]",
      description: "受控或初始折叠的子智能体 ID。折叠不改变汇总。",
    },
    {
      name: "onCollapsedChange",
      type: "(ids: string[]) => void",
      defaultValue: "—",
      description: "展开或折叠分支时返回新的折叠列表。",
    },
    {
      name: "openId / defaultOpenId",
      type: "string | null",
      defaultValue: "null",
      description: "受控或初始展开详情的步骤 ID。",
    },
    {
      name: "onOpenChange",
      type: "(id: string | null, step?: CostStep) => void",
      defaultValue: "—",
      description: "打开详情时返回步骤，关闭时 ID 为 null。",
    },
    {
      name: "maxHeight",
      type: "number",
      defaultValue: "—",
      description: "步骤区域的最大高度，以像素计，超过后可滚动。",
    },
    {
      name: "formatCost",
      type: "(amount: number) => string",
      defaultValue: "美元",
      description: "统一格式化费用。",
    },
  ],
  accessibility: [
    "Tab 依次进入计量切换、最贵步骤和步骤树。最贵步骤按钮会展开沿途分支并定位对应行。",
    "上下方向键逐行移动，Home 和 End 跳至两端。右键展开或进入子级，左键折叠或回到父级。",
    "Enter 或空格切换详情，Escape 关闭并返回步骤。读屏软件可获取层级、状态、费用、用量和耗时。",
  ],
};
