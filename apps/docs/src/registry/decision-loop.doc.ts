import type { ComponentDoc } from "./registry.types";

export const DECISION_LOOP_DOC: ComponentDoc = {
  slug: "decision-loop",
  name: "Decision Loop",
  category: "ai",
  registryName: "decision-loop",
  createdAt: "2026-12-14",
  description:
    "依次检查置信度和业务规则，比较自动执行与人工复核的分流结果。事件、动作与模型由使用者提供并可经 adapter 转换；阈值与当前事件支持受控，含加载 / 空 / 错误状态。",
  usage: `import { DecisionLoop, type DecisionLoopData } from "@/components/ui/decision-loop";
import { useState } from "react";

// 分类服务返回的原始结构，字段命名由你的后端决定
interface TriageResponse {
  routes: { id: string; name: string }[];
  tickets: { id: string; subject: string; top: string; probs: Record<string, number> }[];
}

const toLoop = (res: TriageResponse): DecisionLoopData => ({
  actions: res.routes.map((r) => ({ id: r.id, label: r.name })),
  events: res.tickets.map((t) => ({
    id: t.id,
    title: t.subject,
    decision: { choice: t.top, scores: t.probs },
  })),
});

export function Triage({ response, isLoading, error, refetch }: {
  response?: TriageResponse;
  isLoading: boolean;
  error?: string;
  refetch: () => void;
}) {
  const [threshold, setThreshold] = useState(0.85);
  return (
    <DecisionLoop
      data={response}
      adapter={toLoop}
      status={isLoading ? "loading" : error ? "error" : undefined}
      error={error}
      onRetry={refetch}
      threshold={threshold}
      onThresholdChange={setThreshold}
      onRoute={(event, to) => dispatchTicket(event.id, to)}
      labels={{ review: "人工复核", actAlone: "自动处理", askPerson: "转人工" }}
    />
  );
}`,
  specimens: [
    {
      slug: "basic",
      name: "工单自动处理",
      description:
        "依次检查置信度和业务规则。受控调整阈值，比较自动执行与人工复核的分流结果，onRoute 回调每次分流。",
      file: "decision-loop/basic.tsx",
    },
    {
      slug: "states",
      name: "数据状态 · 加载、空、错误与成功",
      description: "status 驱动加载骨架、空态与带重试的错误态。",
      file: "decision-loop/states.tsx",
      directory: false,
    },
    {
      slug: "adapter",
      name: "Adapter · 接入分类服务结构",
      description:
        "data 直接传入分类服务原始响应，adapter 转换为事件、动作与模型；演示 formatValue 与 labels 覆盖。",
      file: "decision-loop/adapter.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "data",
      type: "DecisionLoopData | TSource",
      defaultValue: "—",
      description:
        "{ events, actions, model? }：事件的 decision.choice 对应动作 ID，scores 给出置信度；无事件时进入空态。",
    },
    {
      name: "adapter",
      type: "(source: TSource) => DecisionLoopData",
      defaultValue: "—",
      description: "把自有接口数据转换为 DecisionLoopData；提供时 data 可以是任意结构。",
    },
    {
      name: "status",
      type: '"loading" | "empty" | "error" | "success"',
      defaultValue: "按 data 推导",
      description: "数据状态；省略时有事件为 success，否则为 empty。",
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
      name: "rules",
      type: "LoopRule[]",
      defaultValue: "[]",
      description: "按顺序调用 test，遇到第一项失败即转人工。",
    },
    {
      name: "review",
      type: 'Partial<Omit<LoopAction, "id">>',
      defaultValue: "—",
      description: "人工复核节点的 label、via、logo、count；label 省略时使用 labels.review。",
    },
    {
      name: "threshold",
      type: "number",
      defaultValue: "—",
      description: "受控的置信度阈值，范围 0.5 至 0.95。",
    },
    {
      name: "defaultThreshold",
      type: "number",
      defaultValue: "0.85",
      description: "非受控的初始阈值。",
    },
    {
      name: "activeIndex",
      type: "number",
      defaultValue: "—",
      description: "受控的当前事件索引。",
    },
    {
      name: "defaultActiveIndex",
      type: "number",
      defaultValue: "0",
      description: "非受控的初始事件索引。",
    },
    {
      name: "autoPlay",
      type: "boolean",
      defaultValue: "true",
      description: "自动轮播事件；减少动态效果时默认暂停。",
    },
    {
      name: "formatValue",
      type: "(value: number) => string",
      defaultValue: "紧凑计数",
      description: "覆盖动作与复核节点的计数格式。",
    },
    {
      name: "labels",
      type: "Partial<DecisionLoopLabels>",
      defaultValue: "英文默认文案",
      description: "覆盖节点标题、规则说明、播放控制、读屏分流播报与状态文案。",
    },
    {
      name: "onThresholdChange",
      type: "(value: number) => void",
      defaultValue: "—",
      description: "调整阈值时触发。",
    },
    {
      name: "onActiveIndexChange",
      type: "(index: number) => void",
      defaultValue: "—",
      description: "切换当前事件（手动或自动轮播）时触发。",
    },
    {
      name: "onRoute",
      type: "(event: LoopEvent, to: string) => void",
      defaultValue: "—",
      description: '事件分流结果变化时回调事件与目标动作 ID（人工复核为 "review"）。',
    },
    {
      name: "onRetry",
      type: "() => void",
      defaultValue: "—",
      description: "提供时错误态渲染重试按钮。",
    },
  ],
  accessibility: [
    "通过方向按钮调整阈值，暂停后逐项检查。Enter 打开节点详情，Esc 关闭。",
    "分流结果经 sr-only output 播报，规则检查结果附带读屏文字；全部文案可经 labels 本地化。",
    "加载态标记 aria-busy，错误态以 role=alert 播报；减少动态效果时默认不自动轮播。",
  ],
};
