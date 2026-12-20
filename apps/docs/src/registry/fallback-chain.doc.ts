import type { ComponentDoc } from "./registry.types";

export const FALLBACK_CHAIN_DOC: ComponentDoc = {
  slug: "fallback-chain",
  name: "Fallback Chain",
  category: "ai",
  registryName: "fallback-chain",
  createdAt: "2026-12-14",
  description:
    "按顺序展示请求在多个模型间的回退链路、失败原因、耗时与费用；数据由使用者提供并支持 adapter 转换、加载 / 空 / 错误状态与全部失败后的重试回调。",
  usage: `import { FallbackChain, type FallbackChainData } from "@/components/ui/fallback-chain";

interface GatewayTrace {
  route: string;
  hops: { id: string; model: string; state: "failed" | "answered"; ms: number; err?: string }[];
}

const toFallbackData = (trace: GatewayTrace): FallbackChainData => ({
  route: trace.route,
  attempts: trace.hops.map((hop) => ({
    id: hop.id,
    model: hop.model,
    status: hop.state,
    duration: hop.ms,
    reason: hop.err,
  })),
});

export function RouteTrace({ trace, isLoading, error, retry }: {
  trace?: GatewayTrace;
  isLoading: boolean;
  error?: string;
  retry: () => void;
}) {
  return (
    <FallbackChain
      title="工单摘要"
      data={trace}
      adapter={toFallbackData}
      status={isLoading ? "loading" : error ? "error" : undefined}
      error={error}
      onRetry={retry}
    />
  );
}`,
  specimens: [
    {
      slug: "basic",
      name: "工单摘要跨模型重试",
      description: "按顺序展示各模型的响应、失败原因、耗时与费用，全部失败时支持重新请求。",
      file: "fallback-chain/basic.tsx",
    },
    {
      slug: "states",
      name: "数据状态 · 加载、空、错误与成功",
      description: "通过 status 控制加载骨架、空态与错误态，标题栏在非成功态下保持可见。",
      file: "fallback-chain/states.tsx",
      directory: false,
    },
    {
      slug: "adapter",
      name: "Adapter · 接入网关原始日志",
      description: "直接传入网关接口响应并经 adapter 转换，同时演示费用格式化与文案覆盖。",
      file: "fallback-chain/adapter.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "data",
      type: "FallbackChainData | TSource",
      defaultValue: "—",
      description:
        "回退链路数据，包含 attempts 与可选 route、request、response；缺省或空列表时进入空态。",
    },
    {
      name: "adapter",
      type: "(source: TSource) => FallbackChainData",
      defaultValue: "—",
      description: "把自有接口结构转换为 FallbackChainData；提供时 data 可为任意类型。",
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
      name: "title",
      type: "ReactNode",
      defaultValue: '"请求"',
      description: "图表左上方的请求标题。",
    },
    {
      name: "now",
      type: "number",
      defaultValue: "实时时钟",
      description: "受控毫秒时间戳，与尝试项的 startedAt 使用同一时钟基准。",
    },
    {
      name: "formatDuration",
      type: "(ms: number) => string",
      defaultValue: "ms / s / m 紧凑格式",
      description: "覆盖耗时格式化规则。",
    },
    {
      name: "formatValue",
      type: "(value: number) => string",
      defaultValue: "美元金额格式",
      description: "覆盖费用格式化规则。",
    },
    {
      name: "labels",
      type: "Partial<FallbackChainLabels>",
      defaultValue: "中文默认文案",
      description: "覆盖组件内部全部用户可见文案及加载/空/错误态文案。",
    },
    {
      name: "onRetry",
      type: "() => void",
      defaultValue: "—",
      description: "数据错误态或所有模型均失败时显示重试按钮，点击时触发。",
    },
  ],
  accessibility: [
    "按 Tab 依次聚焦请求端点、各模型尝试行与响应端点，通过 aria-describedby 关联详情提示卡。",
    "结果摘要使用 output 实时播报状态、总耗时与总费用，加载态标记 aria-busy，错误态以 role=alert 提示。",
    "连接线脉冲动画遵循 prefers-reduced-motion。",
  ],
};
