import type { ComponentDoc } from "./registry.types";

export const PARALLEL_ATTEMPTS_DOC: ComponentDoc = {
  slug: "parallel-attempts",
  name: "Parallel Attempts",
  category: "ai",
  registryName: "parallel-attempts",
  createdAt: "2026-12-18",
  description:
    "多路并行尝试与评分优胜面板：尝试数据由使用者提供并可经 adapter 从自有评测接口转换，实时呈现蓝/绿/红流光进度条与费用统计，完成后自动高亮最高分方案并支持受控 / 非受控切换采用，具备加载 / 空 / 错误状态。",
  usage: `import { ParallelAttempts, type ParallelAttemptsItem } from "@/components/ui/parallel-attempts";

// 评测接口返回的原始结构，字段命名由你的后端决定
interface EvalRunsResponse {
  runs: { id: string; model: string; state: "running" | "ok" | "error"; pct: number; score?: number; usd: number }[];
}

const toAttempts = (res: EvalRunsResponse): ParallelAttemptsItem[] =>
  res.runs.map((run) => ({
    id: run.id,
    name: run.model,
    status: run.state === "running" ? "running" : run.state === "ok" ? "done" : "failed",
    progress: run.pct / 100,
    score: run.score,
    cost: run.usd,
  }));

export function AttemptsPanel({ response, isLoading, error, refetch, pickedId, adopt }: {
  response?: EvalRunsResponse;
  isLoading: boolean;
  error?: string;
  refetch: () => void;
  pickedId: string | null;
  adopt: (id: string) => void;
}) {
  return (
    <ParallelAttempts
      task="修复不稳定的结账测试"
      data={response}
      adapter={toAttempts}
      status={isLoading ? "loading" : error ? "error" : undefined}
      error={error}
      onRetry={refetch}
      picked={pickedId}
      onPick={(attempt) => adopt(attempt.id)}
    />
  );
}`,
  specimens: [
    {
      slug: "basic",
      name: "Clean 风格与重放竞速",
      description:
        "默认 Clean 悬浮卡片风格，支持实时流光进度推进、自动选中最高分最优方案，以及悬停/键盘切换采用其他已完成方案。",
      file: "parallel-attempts/basic.tsx",
    },
    {
      slug: "classic",
      name: "Classic 托盘风格与运行中态",
      description:
        '使用 surface="classic" 浅灰外托盘与胶囊圆角徽标，同时展示运行中蓝条流光扫描与尾缘脉冲效果。',
      file: "parallel-attempts/classic.tsx",
      directory: false,
    },
    {
      slug: "states",
      name: "数据状态 · 加载、空、错误与成功",
      description: "status 驱动尝试列表区域的加载骨架、空态与带重试的错误态；标题栏保持可见。",
      file: "parallel-attempts/states.tsx",
      directory: false,
    },
    {
      slug: "adapter",
      name: "Adapter · 接入评测接口结构",
      description:
        "data 直接传入评测后端原始响应，adapter 转换为 ParallelAttemptsItem[]；同时演示 formatCost 与 labels 覆盖。",
      file: "parallel-attempts/adapter.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "data",
      type: "readonly ParallelAttemptsItem[] | TSource",
      defaultValue: "—",
      description:
        "并行尝试列表，含 id、name、approach、model、icon、status（running | done | failed）、progress（0~1）、step、score、note、took 与 cost；缺省或为空时进入空态。",
    },
    {
      name: "adapter",
      type: "(source: TSource) => readonly ParallelAttemptsItem[]",
      defaultValue: "—",
      description: "把自有评测接口数据转换为尝试列表；提供时 data 可以是任意结构。",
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
      name: "task",
      type: "string",
      defaultValue: "—",
      description: "显示在头部的任务摘要。",
    },
    {
      name: "title",
      type: "ReactNode",
      defaultValue: "labels.title(条数)",
      description: "面板标题，默认「Best of N」。",
    },
    {
      name: "picked",
      type: "string | null",
      defaultValue: "—",
      description: "受控的采用方案 id。",
    },
    {
      name: "defaultPicked",
      type: "string | null",
      defaultValue: "最高分已完成项",
      description: "非受控的初始采用方案 id；省略时自动采用最高分已完成方案。",
    },
    {
      name: "formatCost",
      type: "(amount: number) => string",
      defaultValue: "`$${amount.toFixed(2)}`",
      description: "费用格式化函数。",
    },
    {
      name: "surface",
      type: '"clean" | "classic"',
      defaultValue: '"clean"',
      description: "Clean / Classic 视觉预设。",
    },
    {
      name: "labels",
      type: "Partial<ParallelAttemptsLabels>",
      defaultValue: "中文默认文案",
      description:
        "覆盖默认标题、已完成后缀、最优 / 失败 / 执行中、采用按钮文字与无障碍名称，以及加载 / 空 / 错误 / 重试文案。",
    },
    {
      name: "onPick",
      type: "(attempt: ParallelAttemptsItem) => void",
      defaultValue: "—",
      description: "切换采用方案时回调该尝试数据。",
    },
    {
      name: "onRetry",
      type: "() => void",
      defaultValue: "—",
      description: "提供时错误态渲染重试按钮。",
    },
  ],
  accessibility: [
    '列表容器声明 role="radiogroup" 并通过 aria-labelledby 关联标题；每条已完成方案渲染带模型名与得分描述的 role="radio" 按钮。',
    "支持 Tab 聚焦、Enter/Space 确认及方向键在已完成方案间移动焦点并切换采用。",
    "加载态标记 aria-busy，错误态以 role=alert 播报。",
    '进度条标记 aria-hidden="true" 仅作视觉呈现，具体进度百分比、状态与结果均由可读文本承载；所有动画遵循 prefers-reduced-motion。',
  ],
};
