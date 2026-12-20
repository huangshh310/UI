import type { ComponentDoc } from "./registry.types";

export const MODEL_ROUTER_DOC: ComponentDoc = {
  slug: "model-router",
  name: "Model Router",
  category: "ai",
  registryName: "model-router",
  createdAt: "2026-12-18",
  description:
    "AI 网关多模型流量分流与策略发布面板：模型、策略与线上配置由使用者提供并可经 adapter 转换，支持策略切换、综合成本涨跌对比、故障回退、受控策略草稿、异步部署回调及加载 / 空 / 错误状态。",
  usage: `import { ModelRouter, type ModelRouterData, type RouterPolicy } from "@/components/ui/model-router";

interface GatewayResponse {
  cluster: string;
  revision: number;
  activeStrategy: string;
  fallback: { enabled: boolean; from: string; to: string };
  models: { id: string; name: string; p95: number; cost: number }[];
  strategies: { id: string; label: string; shares: Record<string, number> }[];
}

const toRouterData = (res: GatewayResponse): ModelRouterData => ({
  environment: res.cluster,
  version: res.revision,
  models: res.models,
  strategies: res.strategies,
  live: { strategy: res.activeStrategy, fallback: res.fallback },
});

export function GatewayRouterCard({
  response,
  isLoading,
  error,
  refetch,
  publish,
}: {
  response?: GatewayResponse;
  isLoading: boolean;
  error?: string;
  refetch: () => void;
  publish: (policy: RouterPolicy) => Promise<void>;
}) {
  return (
    <ModelRouter
      title="模型路由器"
      data={response}
      adapter={toRouterData}
      status={isLoading ? "loading" : error ? "error" : undefined}
      error={error}
      onRetry={refetch}
      onDeploy={publish}
    />
  );
}`,
  specimens: [
    {
      slug: "basic",
      name: "Clean 风格与策略成本对比发布",
      description:
        "默认 Clean 视觉预设：上方展示综合成本与策略切换器，中段以贝塞尔流量带与发光光束展示分流比例，下方为包含占比条、p95 延迟与单价的路由表、故障回退栏以及异步部署/撤销页脚。",
      file: "model-router/basic.tsx",
    },
    {
      slug: "states",
      name: "数据状态 · 加载、空、错误与成功",
      description:
        "通过 status 展示加载骨架、空态与带重试按钮的错误态；标题与环境标识在非成功态保持可见。",
      file: "model-router/states.tsx",
      directory: false,
    },
    {
      slug: "adapter",
      name: "Adapter · 接入自有网关配置结构",
      description:
        "直接传入后端原始响应并经 adapter 转换为 ModelRouterData，同时演示 palette、formatValue 与 labels 覆盖。",
      file: "model-router/adapter.tsx",
      directory: false,
    },
    {
      slug: "classic",
      name: "Classic 胶囊风格与紧凑路由表",
      description:
        '使用 surface="classic" 胶囊圆角按钮与堆叠式策略切换器，隐藏 p95 列保留核心占比与价格信息。',
      file: "model-router/classic.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "data",
      type: "ModelRouterData | TSource",
      defaultValue: "—",
      description:
        "路由配置数据（models、strategies、live、可选 version 与 environment）；缺省或模型为空时进入空态。",
    },
    {
      name: "adapter",
      type: "(source: TSource) => ModelRouterData",
      defaultValue: "—",
      description: "将自有接口结构转换为 ModelRouterData 的适配函数。",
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
      description: "提供时错误态渲染重试按钮。",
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
      defaultValue: '"模型路由器"',
      description: "面板标题，同时作为 section 的可访问名称。",
    },
    {
      name: "environment",
      type: "string",
      defaultValue: "data.environment",
      description: "运行环境标识，在加载/空/错误态下也可独立显示。",
    },
    {
      name: "surface",
      type: '"clean" | "classic"',
      defaultValue: '"clean"',
      description: "视觉预设表面。",
    },
    {
      name: "currencySymbol",
      type: "string",
      defaultValue: '"$"',
      description: "默认价格格式化与表头使用的币种符号。",
    },
    {
      name: "palette",
      type: "readonly string[]",
      defaultValue: "内置色板",
      description: "模型未指定 color 时依次使用的颜色列表。",
    },
    {
      name: "formatValue",
      type: "(cost: number, currencySymbol: string) => string",
      defaultValue: "4 位小数分组",
      description: "覆盖每 1K tokens 价格格式化。",
    },
    {
      name: "policy",
      type: "RouterPolicy",
      defaultValue: "—",
      description: "受控的编辑中策略草稿。",
    },
    {
      name: "defaultPolicy",
      type: "RouterPolicy",
      defaultValue: "data.live",
      description: "非受控模式的初始策略草稿。",
    },
    {
      name: "labels",
      type: "Partial<ModelRouterLabels>",
      defaultValue: "中文默认文案",
      description: "覆盖组件内所有用户可见文案与数据状态文案。",
    },
    {
      name: "onPolicyChange",
      type: "(policy: RouterPolicy) => void",
      defaultValue: "—",
      description: "切换策略、修改故障回退或撤销变更时触发。",
    },
    {
      name: "onDeploy",
      type: "(policy: RouterPolicy) => void | Promise<void>",
      defaultValue: "—",
      description: "部署策略回调（返回 Promise 期间进入部署中状态）；未提供时不渲染部署按钮。",
    },
  ],
  accessibility: [
    '策略切换器使用单 Tab 停靠点的 role="radiogroup"，支持方向键切换；故障回退开关使用 role="switch"。',
    "两个回退模型选择器支持 Enter、Space 与方向键展开菜单，菜单内响应 ↑ / ↓ / Home / End / Enter，按 Esc 关闭并归还焦点；自动防止起止模型重复。",
    '上方流向 SVG 标记 aria-hidden="true" 仅作视觉增强，所有分流、延迟与单价数据均由语义化 <table> 承载；加载态标记 aria-busy，错误态以 role="alert" 播报。',
    '点击「撤销」后焦点自动移至「部署策略」按钮避免焦点丢失；状态变更通过 <output aria-live="polite"> 播报，所有光束与滚动动效受 prefers-reduced-motion 保护。',
  ],
};
