import type { ComponentDoc } from "./registry.types";

export const PLAN_VS_ACTUAL_DOC: ComponentDoc = {
  slug: "plan-vs-actual",
  name: "Plan vs Actual",
  category: "ai",
  registryName: "plan-vs-actual",
  createdAt: "2026-12-18",
  description:
    "在同一条时间轴上对照计划工期与实际耗时。步骤数据由使用者提供并可经 adapter 从自有接口转换；虚线框标出原计划，琥珀色标出超时部分，下游步骤根据依赖项的进度重新估算开始与完工时间；支持加载 / 空 / 错误状态与 labels 文案覆盖。",
  usage: `import { PlanVsActual, type PlanVsActualItem } from "@/components/ui/plan-vs-actual";

// 任务调度接口返回的原始结构，字段命名由你的后端决定
interface JobResponse {
  elapsedSec: number;
  stages: { key: string; name: string; budgetSec: number; after?: string[]; startedSec?: number; finishedSec?: number }[];
}

const toSteps = (res: JobResponse): PlanVsActualItem[] =>
  res.stages.map((stage) => ({
    id: stage.key,
    title: stage.name,
    plan: stage.budgetSec * 1000,
    deps: stage.after,
    start: stage.startedSec === undefined ? undefined : stage.startedSec * 1000,
    end: stage.finishedSec === undefined ? undefined : stage.finishedSec * 1000,
  }));

export function JobTimeline({ response, isLoading, error, refetch }: {
  response?: JobResponse;
  isLoading: boolean;
  error?: string;
  refetch: () => void;
}) {
  return (
    <PlanVsActual
      task="发布说明"
      data={response}
      adapter={toSteps}
      now={(response?.elapsedSec ?? 0) * 1000}
      status={isLoading ? "loading" : error ? "error" : undefined}
      error={error}
      onRetry={refetch}
      labels={{ empty: "这个任务还没有拆分步骤" }}
    />
  );
}`,
  specimens: [
    {
      slug: "basic",
      name: "上线定价页",
      description:
        "回放七个步骤的耗时和费用。悬停或聚焦「搭建页面布局」，查看它依赖的需求和受它影响的支付接入步骤。",
      file: "plan-vs-actual/basic.tsx",
    },
    {
      slug: "states",
      name: "数据状态 · 加载、空、错误与成功",
      description:
        "status 驱动时间轴区域的加载骨架、空态与带重试的错误态；标题与任务名在各状态下保持可见，汇总只在成功态出现。",
      file: "plan-vs-actual/states.tsx",
      directory: false,
    },
    {
      slug: "adapter",
      name: "Adapter · 接入自有接口结构",
      description:
        "data 直接传入调度后端的原始响应，adapter 转换为 PlanVsActualItem[]；同时演示 formatTime 与英文 labels 覆盖。",
      file: "plan-vs-actual/adapter.tsx",
      directory: false,
    },
    {
      slug: "classic",
      name: "提前完成的发布流程",
      description:
        "撰写摘要和核对版本号并行执行。核对步骤超时 4 秒，仍早于摘要完成，整项任务比计划提前 22 秒。",
      file: "plan-vs-actual/classic.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "data",
      type: "readonly PlanVsActualItem[] | TSource",
      defaultValue: "—",
      description:
        "按依赖顺序列出的步骤：id、title、计划耗时 plan，可选 deps、start、end、icon、cost、planCost（时间以毫秒计）；缺省或为空时进入空态。",
    },
    {
      name: "adapter",
      type: "(source: TSource) => readonly PlanVsActualItem[]",
      defaultValue: "—",
      description: "把自有接口数据转换为步骤列表；提供时 data 可以是任意结构。",
    },
    {
      name: "status",
      type: '"loading" | "empty" | "error" | "success"',
      defaultValue: "按 data 推导",
      description: "数据状态；省略时有数据为 success，无数据为 empty。",
    },
    {
      name: "error",
      type: "ReactNode",
      defaultValue: "—",
      description: "错误态展示的错误信息。",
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
      name: "now",
      type: "number",
      defaultValue: "必填",
      description: "从任务开始到当前经过的毫秒数。更新该值可推进运行中的进度条和预计完成时间。",
    },
    {
      name: "title",
      type: "ReactNode",
      defaultValue: "labels.title",
      description: "图表标题，非成功态保持可见。",
    },
    {
      name: "task",
      type: "string",
      defaultValue: "—",
      description: "标题旁的任务名称，窄屏时隐藏。",
    },
    {
      name: "surface",
      type: '"clean" | "classic"',
      defaultValue: '"clean"',
      description: "选择图表外观。",
    },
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
      name: "labels",
      type: "Partial<PlanVsActualLabels>",
      defaultValue: "中文默认文案",
      description:
        "覆盖内部文案：标题、汇总、偏差徽章、图例、页脚、步骤读屏描述与加载/空/错误状态文案。",
    },
    {
      name: "className",
      type: "string",
      defaultValue: "—",
      description: "合并到根节点的类名。",
    },
    {
      name: "onRetry",
      type: "() => void",
      defaultValue: "—",
      description: "提供时错误态渲染重试按钮。",
    },
  ],
  accessibility: [
    "图表以标题作为可访问名称（aria-labelledby），加载态标记 aria-busy，错误态以 role=alert 播报并可重试。",
    "Tab 可逐行聚焦步骤，显示与鼠标悬停相同的上下游关系。",
    "步骤列表提供计划时长、实际耗时或预计开始时间，读屏描述可经 labels 本地化。提前和延误同时通过文字和颜色表达。",
    "窄屏下保留步骤和时间信息，减少刻度标签并隐藏图例。启用减少动态效果后，示例停留在支付接入阶段。",
  ],
};
