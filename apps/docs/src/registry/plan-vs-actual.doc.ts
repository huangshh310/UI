import { PlanVsActualBasic } from "@/demos/plan-vs-actual/basic";
import { PlanVsActualClassic } from "@/demos/plan-vs-actual/classic";
import type { ComponentDoc } from "./registry.types";

export const PLAN_VS_ACTUAL_DOC: ComponentDoc = {
  slug: "plan-vs-actual",
  name: "Plan vs Actual",
  category: "ai",
  registryName: "plan-vs-actual",
  createdAt: "2026-12-18",
  dependencies: ["class-variance-authority", "lucide-react", "clsx", "tailwind-merge"],
  description:
    "在同一条时间轴上对照计划工期与实际耗时。虚线框标出原计划，琥珀色标出超时部分。下游步骤根据依赖项的进度重新估算开始时间和完工时间。",
  usage: `import { PlanVsActual, type PlanStep } from "@/components/ui/plan-vs-actual";

const steps: PlanStep[] = [
  { id: "merge", title: "整理变更", plan: 30000, start: 0, end: 24000 },
  { id: "draft", title: "撰写摘要", plan: 60000, deps: ["merge"], start: 24000 },
  { id: "publish", title: "发送公告", plan: 30000, deps: ["draft"] },
];

export function Demo() {
  return <PlanVsActual task="发布说明" steps={steps} now={95000} />;
}`,
  specimens: [
    {
      slug: "basic",
      name: "上线定价页",
      description:
        "回放七个步骤的耗时和费用。悬停或聚焦「搭建页面布局」，查看它依赖的需求和受它影响的支付接入步骤。",
      file: "plan-vs-actual/basic.tsx",
      Demo: PlanVsActualBasic,
    },
    {
      slug: "classic",
      name: "提前完成的发布流程",
      description:
        "撰写摘要和核对版本号并行执行。核对步骤超时 4 秒，仍早于摘要完成，整项任务比计划提前 22 秒。",
      file: "plan-vs-actual/classic.tsx",
      Demo: PlanVsActualClassic,
      directory: false,
    },
  ],
  api: [
    {
      name: "steps",
      type: "readonly PlanStep[]",
      defaultValue: "必填",
      description:
        "按依赖顺序列出步骤。每项提供 id、title 和计划耗时 plan，可附加 icon。所有时间值均以毫秒计。",
    },
    {
      name: "steps[].deps",
      type: "readonly string[]",
      defaultValue: "无",
      description: "前置步骤的 ID 列表。计划开始时间取所有前置步骤中最晚的计划完成时间。",
    },
    {
      name: "steps[].start / end",
      type: "number",
      defaultValue: "无",
      description: "相对任务起点的实际开始与结束时刻。省略 end 表示执行中，两者均省略表示等待。",
    },
    {
      name: "steps[].planCost / cost",
      type: "number",
      defaultValue: "无",
      description: "步骤预算和截至当前的实际费用。提供费用时在顶部汇总。",
    },
    {
      name: "now",
      type: "number",
      defaultValue: "必填",
      description: "从任务开始到当前经过的毫秒数。更新该值可推进运行中的进度条和预计完成时间。",
    },
    {
      name: "task",
      type: "string",
      defaultValue: "无",
      description: "标题旁的任务名称，窄屏时隐藏。",
    },
    { name: "title", type: "string", defaultValue: "计划与实际", description: "图表标题。" },
    {
      name: "formatTime",
      type: "(ms: number) => string",
      defaultValue: "分:秒",
      description: "格式化时间刻度、步骤耗时和完成时刻。",
    },
    {
      name: "formatCost",
      type: "(cost: number) => string",
      defaultValue: "美元",
      description: "格式化步骤和汇总费用。",
    },
    {
      name: "surface",
      type: '"clean" | "classic"',
      defaultValue: '"clean"',
      description: "选择图表外观。",
    },
  ],
  accessibility: [
    "Tab 可逐行聚焦步骤，显示与鼠标悬停相同的上下游关系。",
    "步骤列表提供计划时长、实际耗时或预计开始时间。提前和延误同时通过文字和颜色表达。",
    "窄屏下保留步骤和时间信息，减少刻度标签并隐藏图例。启用减少动态效果后，示例停留在支付接入阶段。",
  ],
};
