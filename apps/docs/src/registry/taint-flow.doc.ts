import type { ComponentDoc } from "./registry.types";

export const TAINT_FLOW_DOC: ComponentDoc = {
  slug: "taint-flow",
  name: "Taint Flow",
  category: "ai",
  registryName: "taint-flow",
  createdAt: "2026-12-20",
  description:
    "智能体安全污点传播时序图：数据由使用者提供并可经 adapter 从追踪接口转换，自动推导不可信来源的污染传播与护栏拦截点，支持受控选中、步骤详情与加载 / 空 / 错误状态。",
  usage: `import { TaintFlow, type TaintFlowData } from "@/components/ui/taint-flow";

// 追踪接口返回的原始结构，字段命名由你的后端决定
interface TraceResponse {
  policy: string;
  actors: { key: string; name: string; trusted: boolean }[];
  hops: { id: string; src: string; dst: string; op: string; denied?: string }[];
}

const toTaintFlow = (res: TraceResponse): TaintFlowData => ({
  guard: res.policy,
  participants: res.actors.map((a) => ({ id: a.key, name: a.name, untrusted: !a.trusted })),
  messages: res.hops.map((h) => ({ id: h.id, from: h.src, to: h.dst, label: h.op, blocked: h.denied })),
});

export function TraceView({ response, isLoading, error, refetch }: {
  response?: TraceResponse;
  isLoading: boolean;
  error?: string;
  refetch: () => void;
}) {
  return (
    <TaintFlow
      title="提示词注入污点传播链"
      data={response}
      adapter={toTaintFlow}
      status={isLoading ? "loading" : error ? "error" : undefined}
      error={error}
      onRetry={refetch}
      onSelectedIdChange={(id, message) => openSpan(id, message)}
    />
  );
}`,
  specimens: [
    {
      slug: "basic",
      name: "Clean · 不可信输入传播与拦截",
      description:
        "外部网页不可信数据进入代理上下文并在调用外发工具时被策略拦截；消息逐步追加，选中消息经 onSelectedIdChange 回调。",
      file: "taint-flow/basic.tsx",
    },
    {
      slug: "states",
      name: "数据状态 · 加载、空、错误与成功",
      description: "status 驱动泳道区域的加载骨架、空态与带重试的错误态；标题在各状态下保持可见。",
      file: "taint-flow/states.tsx",
      directory: false,
    },
    {
      slug: "adapter",
      name: "Adapter · 接入追踪接口结构",
      description:
        "data 直接传入追踪接口原始响应，adapter 转换为 TaintFlowData；同时演示 labels 英文化。",
      file: "taint-flow/adapter.tsx",
      directory: false,
    },
    {
      slug: "classic",
      name: "Classic · 沙箱拦截详情",
      description: 'surface="classic" 外托盘样式，defaultSelectedId 默认展开被拦截步骤的详情。',
      file: "taint-flow/classic.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "data",
      type: "TaintFlowData | TSource",
      defaultValue: "—",
      description: "链路数据：participants、messages，可选 guard 护栏名称；缺省或为空时进入空态。",
    },
    {
      name: "adapter",
      type: "(source: TSource) => TaintFlowData",
      defaultValue: "—",
      description: "把自有接口数据转换为 TaintFlowData；提供时 data 可以是任意结构。",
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
      defaultValue: "空态提示",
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
      defaultValue: "labels.title",
      description: "卡片标题，各状态下保持可见。",
    },
    {
      name: "surface",
      type: '"clean" | "classic"',
      defaultValue: '"clean"',
      description: "视觉表面。",
    },
    {
      name: "selectedId",
      type: "string | null",
      defaultValue: "—",
      description: "受控的选中消息 id，null 表示未选中。",
    },
    {
      name: "defaultSelectedId",
      type: "string | null",
      defaultValue: "null",
      description: "非受控的初始选中消息 id。",
    },
    {
      name: "labels",
      type: "Partial<TaintFlowLabels>",
      defaultValue: "中文默认文案",
      description: "覆盖标题、污染提示、状态徽章、读屏后缀、详情与状态文案。",
    },
    {
      name: "onRetry",
      type: "() => void",
      defaultValue: "—",
      description: "提供时错误态渲染重试按钮。",
    },
    {
      name: "onSelectedIdChange",
      type: "(id: string | null, message: TaintMessage | null) => void",
      defaultValue: "—",
      description: "选中消息变化时触发；再次点击同一消息或关闭详情时传 null。",
    },
  ],
  accessibility: [
    "时序泳道为可键盘聚焦并带名称的滚动区域（role=region），窄屏可用方向键横向浏览。",
    "消息按钮以 aria-pressed 表达选中，读屏后缀包含步骤序号与受污染 / 已拦截状态，不依赖颜色单独传达。",
    "加载态标记 aria-busy，错误态以 role=alert 播报并可重试；状态文案经 labels 覆盖。",
  ],
};
