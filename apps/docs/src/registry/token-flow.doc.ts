import type { ComponentDoc } from "./registry.types";

export const TOKEN_FLOW_DOC: ComponentDoc = {
  slug: "token-flow",
  name: "Token Flow",
  category: "ai",
  registryName: "token-flow",
  createdAt: "2026-12-20",
  description:
    "三列桑基流向图，以渐变贝塞尔彩带与流光动效串联上下文来源、路由模型与交付/重试/浪费结果。数据由使用者提供并可经 adapter 转换，支持受控口径切换、节点高亮与加载 / 空 / 错误状态。",
  usage: `import { TokenFlow, type TokenFlowData } from "@/components/ui/token-flow";

interface FlowApiResponse {
  sources: { id: string; name: string }[];
  models: { id: string; name: string }[];
  outcomes: { id: string; name: string }[];
  edges: { from: string; to: string; tokens: number; cost: number }[];
}

const toFlowData = (res: FlowApiResponse): TokenFlowData => ({
  sources: res.sources.map((s) => ({ id: s.id, label: s.name, kind: "user" })),
  models: res.models.map((m) => ({ id: m.id, label: m.name })),
  outcomes: res.outcomes.map((o) => ({ id: o.id, label: o.name, tone: "delivered" })),
  links: res.edges,
});

export function Demo({ response, isLoading, error, refetch }: {
  response?: FlowApiResponse;
  isLoading: boolean;
  error?: string;
  refetch: () => void;
}) {
  return (
    <TokenFlow
      title="上下文 Token 流向分析"
      data={response}
      adapter={toFlowData}
      status={isLoading ? "loading" : error ? "error" : undefined}
      error={error}
      onRetry={refetch}
      onUnitChange={(unit) => console.log(unit)}
      onSelectedNodeIdChange={(id) => console.log(id)}
    />
  );
}`,
  specimens: [
    {
      slug: "basic",
      name: "Clean · 来源 → 模型 → 产出桑基流向图",
      description: "展示实时流向、上期对比增幅与节点联动高亮，支持在 Tokens 与费用视图之间切换。",
      file: "token-flow/basic.tsx",
    },
    {
      slug: "states",
      name: "数据状态 · 加载、空、错误与成功",
      description: "展示加载骨架、空态与带重试的错误态，标题栏与口径切换组保持可见。",
      file: "token-flow/states.tsx",
      directory: false,
    },
    {
      slug: "adapter",
      name: "Adapter · 接入自有计费流向接口",
      description: "经 adapter 将自定义后端计费流向数据转为 TokenFlowData，并覆盖数值格式与文案。",
      file: "token-flow/adapter.tsx",
      directory: false,
    },
    {
      slug: "classic",
      name: "Classic · 费用优先托盘视图",
      description: "默认按费用口径展示 Classic 风格的流向分解与列标题。",
      file: "token-flow/classic.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "data",
      type: "TokenFlowData | TSource",
      defaultValue: "—",
      description:
        "包含 sources、models、outcomes、links 及可选 previous 的流向数据；缺省时进入空态。",
    },
    {
      name: "adapter",
      type: "(source: TSource) => TokenFlowData",
      defaultValue: "—",
      description: "将自有接口数据结构转换为 TokenFlowData。",
    },
    {
      name: "status",
      type: '"loading" | "empty" | "error" | "success"',
      defaultValue: "按 data 推导",
      description: "数据状态；省略时按三列节点是否全为空推导。",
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
      defaultValue: '"Token 流向"',
      description: "面板标题，同时作为 section 的可访问名称。",
    },
    {
      name: "unit",
      type: '"tokens" | "cost"',
      defaultValue: "—",
      description: "受控统计口径。",
    },
    {
      name: "defaultUnit",
      type: '"tokens" | "cost"',
      defaultValue: '"tokens"',
      description: "非受控初始统计口径。",
    },
    {
      name: "selectedNodeId",
      type: "string | null",
      defaultValue: "—",
      description: "受控的当前选中节点 ID。",
    },
    {
      name: "defaultSelectedNodeId",
      type: "string | null",
      defaultValue: "null",
      description: "非受控的初始选中节点 ID。",
    },
    {
      name: "streaming",
      type: "boolean",
      defaultValue: "false",
      description: "是否在彩带上展示流式光带动效。",
    },
    {
      name: "surface",
      type: '"clean" | "classic"',
      defaultValue: '"clean"',
      description: "视觉外观风格。",
    },
    {
      name: "formatValue",
      type: "(value: number, unit: TokenFlowUnit) => string",
      defaultValue: "默认紧凑/货币格式",
      description: "覆盖 Token 数量与费用的格式化展示。",
    },
    {
      name: "labels",
      type: "Partial<TokenFlowLabels>",
      defaultValue: "中文默认文案",
      description: "覆盖列标题、单位切换标签、节点详情文案与数据状态文案。",
    },
    {
      name: "onUnitChange",
      type: "(unit: TokenFlowUnit) => void",
      defaultValue: "—",
      description: "切换统计口径时触发。",
    },
    {
      name: "onSelectedNodeIdChange",
      type: "(nodeId: string | null) => void",
      defaultValue: "—",
      description: "点击节点选中或取消选中时触发。",
    },
    {
      name: "onRetry",
      type: "() => void",
      defaultValue: "—",
      description: "错误态点击重试按钮时触发。",
    },
  ],
  accessibility: [
    "面板使用 section + aria-labelledby 关联标题，加载态标记 aria-busy，错误态以 role=alert 播报。",
    "口径切换采用原生 fieldset/radio 组合，所有节点按钮均带 aria-pressed 与键盘焦点环。",
    "动效遵循 prefers-reduced-motion，减弱动态偏好下停用彩带流光动画。",
  ],
};
