import type { ComponentDoc } from "./registry.types";

export const SELF_REVIEW_LOOP_DOC: ComponentDoc = {
  slug: "self-review-loop",
  name: "Self Review Loop",
  category: "ai",
  registryName: "self-review-loop",
  createdAt: "2026-12-20",
  description:
    "双智能体起草与评审迭代循环组件。轮次数据由使用者提供并可经 adapter 从自有接口转换，按轮次呈现草稿、评审意见、评分轨迹与通过阈值，支持加载 / 空 / 错误状态与轮次点击回调。",
  usage: `import { SelfReviewLoop, type SelfReviewLoopItem } from "@/components/ui/self-review-loop";

// 评审服务返回的原始结构，字段命名由你的后端决定
interface CriticRun {
  attempts: { id: string; summary: string; feedback?: string; grade?: number; running: boolean }[];
}

const toRounds = (run: CriticRun): SelfReviewLoopItem[] =>
  run.attempts.map((row) => ({
    id: row.id,
    draft: row.summary,
    critique: row.feedback,
    score: row.grade,
    phase: row.running ? "reviewing" : "done",
  }));

export function ReviewPanel({ run, isLoading, error, refetch, openRound }: {
  run?: CriticRun;
  isLoading: boolean;
  error?: string;
  refetch: () => void;
  openRound: (id: string) => void;
}) {
  return (
    <SelfReviewLoop
      task="撰写版本发布说明"
      threshold={8.5}
      data={run}
      adapter={toRounds}
      status={isLoading ? "loading" : error ? "error" : undefined}
      error={error}
      onRetry={refetch}
      onRoundSelect={(round) => openRound(round.id)}
    />
  );
}`,
  specimens: [
    {
      slug: "basic",
      name: "Clean · 多轮迭代与评分收敛",
      description:
        "轮次数据随评审推进更新，起草中与评审中的轮次显示阶段文案；点击轮次经 onRoundSelect 回调该轮数据。",
      file: "self-review-loop/basic.tsx",
    },
    {
      slug: "states",
      name: "数据状态 · 加载、空、错误与成功",
      description:
        "status 驱动轮次区域的加载骨架、空态与带重试的错误态；标题与任务说明在各状态下保持可见。",
      file: "self-review-loop/states.tsx",
      directory: false,
    },
    {
      slug: "adapter",
      name: "Adapter · 接入评审服务原始结构",
      description:
        "data 直接传入后端原始响应，adapter 转换为 SelfReviewLoopItem[]；同时演示 formatValue 与英文 labels。",
      file: "self-review-loop/adapter.tsx",
      directory: false,
    },
    {
      slug: "classic",
      name: "Classic · 评审进行中状态",
      description: "Classic 外托盘样式，展示当前处于评审阶段（reviewing）的迭代状态。",
      file: "self-review-loop/classic.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "data",
      type: "readonly SelfReviewLoopItem[] | TSource",
      defaultValue: "—",
      description: "轮次数组，每轮包含 id、draft，可选 critique、score、phase；为空时进入空态。",
    },
    {
      name: "adapter",
      type: "(source: TSource) => readonly SelfReviewLoopItem[]",
      defaultValue: "—",
      description: "把自有接口数据转换为轮次数组；提供时 data 可以是任意结构。",
    },
    {
      name: "status",
      type: '"loading" | "empty" | "error" | "success"',
      defaultValue: "按 data 推导",
      description: "数据状态；省略时有轮次为 success，无轮次为 empty。",
    },
    { name: "error", type: "ReactNode", defaultValue: "—", description: "错误态展示的错误信息。" },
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
      name: "writer",
      type: "ReviewAgent",
      defaultValue: "labels.writer",
      description: "起草代理的名称与标识色。",
    },
    {
      name: "critic",
      type: "ReviewAgent",
      defaultValue: "labels.critic",
      description: "评审代理的名称与标识色。",
    },
    { name: "threshold", type: "number", defaultValue: "85", description: "通过分数阈值。" },
    {
      name: "maxRounds",
      type: "number",
      defaultValue: "5",
      description: "最大迭代轮数，范围 1~12。",
    },
    { name: "task", type: "ReactNode", defaultValue: "—", description: "任务目标说明。" },
    { name: "title", type: "ReactNode", defaultValue: "labels.title", description: "面板标题。" },
    {
      name: "surface",
      type: '"clean" | "classic"',
      defaultValue: '"clean"',
      description: "Clean 卡片或 Classic 外托盘样式。",
    },
    {
      name: "formatValue",
      type: "(value: number) => string",
      defaultValue: "最多 1 位小数",
      description: "覆盖得分、增量与阈值的数值格式化。",
    },
    {
      name: "labels",
      type: "Partial<SelfReviewLoopLabels>",
      defaultValue: "中文默认文案",
      description: "覆盖标题、代理名称、轮次状态模板、通过与阈值提示以及状态文案。",
    },
    {
      name: "onRetry",
      type: "() => void",
      defaultValue: "—",
      description: "提供时错误态渲染重试按钮。",
    },
    {
      name: "onRoundSelect",
      type: "(round: SelfReviewLoopItem, index: number) => void",
      defaultValue: "—",
      description: "提供时轮次行渲染为按钮，点击回调该轮数据与序号。",
    },
  ],
  accessibility: [
    '轮次列表为带 aria-label 的有序列表；状态汇总以 aria-live="polite" 播报，加载态标记 aria-busy，错误态以 role=alert 播报。',
    "提供 onRoundSelect 时轮次行为原生 button，可键盘聚焦并带焦点环；螺旋图为装饰（aria-hidden），读数同时以文字呈现。",
    "通过与未通过除颜色外同时以文字与正负号区分，动效遵循 prefers-reduced-motion。",
  ],
};
