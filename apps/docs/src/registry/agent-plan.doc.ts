import type { ComponentDoc } from "./registry.types";

export const AGENT_PLAN_DOC: ComponentDoc = {
  slug: "agent-plan",
  name: "AgentPlan",
  description:
    "智能体分步执行计划卡片：数据由使用者提供并可经 adapter 转换，运行前可重命名、拖拽或快捷键重排、增删步骤；运行中展示蓝色进度轴、实时计时与失败处重试，并支持加载 / 空 / 错误状态。",
  category: "ai",
  registryName: "agent-plan",
  usage: `import { useState } from "react";
import { AgentPlan, type AgentPlanData, type AgentPlanStatus } from "@/components/ui/agent-plan";

interface PlanResponse {
  eta: string;
  tasks: { id: string; name: string; command?: string }[];
}

const toPlanData = (res: PlanResponse): AgentPlanData => ({
  estimate: res.eta,
  steps: res.tasks.map((t) => ({ id: t.id, title: t.name, tool: t.command })),
});

export function PlanReview({ response, isLoading, error, refetch }: {
  response?: PlanResponse;
  isLoading: boolean;
  error?: string;
  refetch: () => void;
}) {
  const [phase, setPhase] = useState<AgentPlanStatus>("draft");

  return (
    <AgentPlan
      title="准备 Q3 董事会汇报"
      data={response}
      adapter={toPlanData}
      phase={phase}
      status={isLoading ? "loading" : error ? "error" : undefined}
      error={error}
      onRetry={refetch}
      onStepsChange={(steps) => console.log("edited", steps)}
      onRun={(final) => {
        setPhase("running");
        console.log("run", final);
      }}
      onStepRetry={(stepId) => console.log("retry step", stepId)}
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
    },
    {
      slug: "states",
      name: "数据状态 · 加载、空、错误与成功",
      description: "status 驱动数据区域的加载骨架、空态与带重试的错误态；标题栏始终保持可见。",
      file: "agent-plan/states.tsx",
      directory: false,
    },
    {
      slug: "adapter",
      name: "Adapter · 接入自有接口结构",
      description:
        "data 直接传入后端计划响应，经 adapter 转换为 AgentPlanData 并覆盖底部按钮文案。",
      file: "agent-plan/adapter.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "data",
      type: "AgentPlanData | TSource",
      defaultValue: "—",
      description: "计划数据：包含 steps、可选 phase 与 estimate；缺省或 steps 为空时进入空态。",
    },
    {
      name: "adapter",
      type: "(source: TSource) => AgentPlanData",
      defaultValue: "—",
      description: "将自有接口数据转换为 AgentPlanData；提供时 data 可以是任意结构。",
    },
    {
      name: "status",
      type: '"loading" | "empty" | "error" | "success"',
      defaultValue: "按 data 推导",
      description: "数据状态；省略时按 data 是否为空自动推导。",
    },
    {
      name: "error",
      type: "ReactNode",
      defaultValue: "—",
      description: "错误态展示的错误信息。",
    },
    {
      name: "onRetry",
      type: "() => void",
      defaultValue: "—",
      description: "提供时错误态渲染重试按钮并触发回调。",
    },
    {
      name: "loadingState",
      type: "ReactNode",
      defaultValue: "骨架",
      description: "替换默认加载态。",
    },
    {
      name: "emptyState",
      type: "ReactNode",
      defaultValue: "空态卡片",
      description: "替换默认空态。",
    },
    {
      name: "errorState",
      type: "ReactNode",
      defaultValue: "错误提示",
      description: "替换默认错误态。",
    },
    {
      name: "phase",
      type: '"draft" | "running" | "done"',
      defaultValue: "—",
      description: "受控的计划执行阶段；仅 draft 阶段允许编辑步骤。",
    },
    {
      name: "defaultPhase",
      type: '"draft" | "running" | "done"',
      defaultValue: '"draft"',
      description: "非受控时的初始执行阶段。",
    },
    {
      name: "onStepsChange",
      type: "(steps: PlanStep[]) => void",
      defaultValue: "—",
      description: "草稿态发生重命名、重排、删除或新增步骤时触发。",
    },
    {
      name: "onRun",
      type: "(steps: PlanStep[]) => void",
      defaultValue: "—",
      description:
        "点击「运行计划」或完成后点击「重新运行」时传回最终步骤顺序；未提供时不渲染入口。",
    },
    {
      name: "onCancel",
      type: "() => void",
      defaultValue: "—",
      description: "传入后在草稿态底部显示「取消」按钮。",
    },
    {
      name: "onStepRetry",
      type: "(stepId: string) => void",
      defaultValue: "—",
      description: "传入后在失败步骤下方显示「从此处重试」按钮。",
    },
    {
      name: "title",
      type: "ReactNode",
      defaultValue: '"执行计划"',
      description: "计划目标标题与卡片可访问名称。",
    },
    {
      name: "estimate",
      type: "ReactNode",
      defaultValue: "—",
      description: "草稿态预计耗时展示，覆盖 data.estimate。",
    },
    {
      name: "formatValue",
      type: "(value: number) => string",
      defaultValue: "按当前语言环境分组",
      description: "格式化标题栏步骤数量。",
    },
    {
      name: "formatDuration",
      type: "(ms: number) => string",
      defaultValue: "1.2s / 1m 05s",
      description: "覆盖运行中的实时耗时格式化。",
    },
    {
      name: "labels",
      type: "Partial<AgentPlanLabels>",
      defaultValue: "中文默认文案",
      description: "覆盖组件内部全部按钮、提示、读屏播报与状态文案。",
    },
  ],
  accessibility: [
    "卡片以标题作为可访问名称（aria-labelledby），加载态标记 aria-busy，错误态以 role=alert 播报。",
    "步骤使用以计划标题命名的有序列表（ol），草稿态每步可聚焦并通过 aria-describedby 说明快捷键。",
    "重排、重命名、增删及运行完成/失败均通过 polite 实时区域向读屏播报。",
    "运行中当前步骤带有 aria-current=step；添加行在非草稿态折叠并标记 inert 移出焦点顺序。",
    "拖拽手柄仅作指针操作，键盘可使用 Alt+上/下方向键完成同等排序。",
  ],
};
