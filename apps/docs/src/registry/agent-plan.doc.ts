import { AgentPlanBasic } from "@/demos/agent-plan/basic";
import type { ComponentDoc } from "./registry.types";

export const AGENT_PLAN_DOC: ComponentDoc = {
  slug: "agent-plan",
  name: "AgentPlan",
  description:
    "智能体分步执行计划卡片：运行前可审核、双击重命名、拖拽或快捷键重排、增删步骤；运行中展示蓝色进度轴、实时计时与失败处重试。",
  category: "ai",
  registryName: "agent-plan",
  dependencies: ["lucide-react", "motion", "clsx", "tailwind-merge"],
  usage: `import { useState } from "react";
import { AgentPlan, type PlanStep } from "@/components/ui/agent-plan";

export function PlanReview({ initial }: { initial: PlanStep[] }) {
  const [steps, setSteps] = useState(initial);
  const [status, setStatus] = useState<"draft" | "running" | "done">("draft");

  return (
    <AgentPlan
      title="准备 Q3 董事会汇报"
      estimate="~2 分钟"
      steps={steps}
      status={status}
      onChange={setSteps}
      onRun={(final) => {
        setStatus("running");
        console.log("run", final);
      }}
      onRetry={(id) => console.log("retry", id)}
    />
  );
}`,
  createdAt: "2026-12-13",
  specimens: [
    {
      slug: "basic",
      name: "可编辑审核与实时执行计划",
      description:
        "草稿态支持拖拽排序、Alt+方向键调序、Enter/双击重命名、增删步骤；点击「运行计划」流式执行，第 4 步模拟失败以体验「从此处重试」。",
      file: "agent-plan/basic.tsx",
      Demo: AgentPlanBasic,
    },
  ],
  api: [
    {
      name: "steps / defaultSteps",
      type: "PlanStep[]",
      defaultValue: "[]",
      description:
        "受控或非受控步骤列表 { id, title, detail?, tool?, status?, duration?, error? }。",
    },
    {
      name: "status",
      type: '"draft" | "running" | "done"',
      defaultValue: '"draft"',
      description: "当前处于草稿审核、运行中或已完成状态；仅草稿态允许编辑。",
    },
    {
      name: "onChange",
      type: "(steps: PlanStep[]) => void",
      defaultValue: "-",
      description: "草稿态发生重命名、重排、删除或新增步骤时触发。",
    },
    {
      name: "onRun",
      type: "(steps: PlanStep[]) => void",
      defaultValue: "-",
      description: "点击「运行计划」或完成后点击「重新运行」时传回最终步骤顺序。",
    },
    {
      name: "onCancel",
      type: "() => void",
      defaultValue: "-",
      description: "传入后在草稿态底部显示「取消」按钮。",
    },
    {
      name: "onRetry",
      type: "(stepId: string) => void",
      defaultValue: "-",
      description: "传入后在失败步骤下方显示「从此处重试」按钮。",
    },
    {
      name: "title / estimate",
      type: "string",
      defaultValue: '"执行计划"',
      description: "计划目标标题（同时作为步骤列表可访问名称）与草稿态预计耗时。",
    },
  ],
  accessibility: [
    "步骤使用以计划标题命名的有序列表（ol），草稿态每步可聚焦并通过 aria-describedby 说明快捷键。",
    "重排、重命名、增删及运行完成/失败均通过 polite 实时区域向读屏播报。",
    "运行中当前步骤带有 aria-current=step；添加行在非草稿态折叠并标记 inert 移出焦点顺序。",
    "拖拽手柄仅作指针操作，键盘可使用 Alt+上/下方向键完成同等排序。",
  ],
};
