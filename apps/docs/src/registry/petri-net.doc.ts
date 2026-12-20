import type { ComponentDoc } from "./registry.types";

export const PETRI_NET_DOC: ComponentDoc = {
  slug: "petri-net",
  name: "Petri Net",
  category: "ai",
  registryName: "petri-net",
  createdAt: "2026-12-18",
  description:
    "用 Petri 网展示智能体并行任务与汇合条件：拓扑与初始标记由使用者提供并可经 adapter 转换，支持受控暂停/继续、手动触发与审批回调以及加载 / 空 / 错误状态。",
  usage: `import { PetriNet, type PetriNetData } from "@/components/ui/petri-net";

interface WorkflowResponse {
  name: string;
  places: { id: string; label: string; col: number; row: number; tokens?: number; end?: boolean }[];
  transitions: { id: string; label: string; col: number; row: number; inputs: string[]; outputs: string[] }[];
}

const toPetriData = (res: WorkflowResponse): PetriNetData => ({
  name: res.name,
  places: res.places.map((p) => ({ ...p, kind: p.end ? "end" : undefined })),
  transitions: res.transitions,
});

export function WorkflowGraph({
  response,
  isLoading,
  error,
  refetch,
  onFire,
}: {
  response?: WorkflowResponse;
  isLoading: boolean;
  error?: string;
  refetch: () => void;
  onFire: (transitionId: string) => void;
}) {
  return (
    <PetriNet
      title="发布审批"
      data={response}
      adapter={toPetriData}
      status={isLoading ? "loading" : error ? "error" : undefined}
      error={error}
      onRetry={refetch}
      onFire={onFire}
    />
  );
}`,
  specimens: [
    {
      slug: "basic",
      name: "并行开发与发布",
      description:
        "接口、界面和文档同时开始。集成测试等待接口与界面就绪，发布还需文档审阅通过。暂停后打开步骤卡片，可检查各个输入的令牌。",
      file: "petri-net/basic.tsx",
    },
    {
      slug: "states",
      name: "数据状态 · 加载、空、错误与成功",
      description: "通过 status 展示加载骨架、空态与带重试按钮的错误态；标题栏在非成功态保持可见。",
      file: "petri-net/states.tsx",
      directory: false,
    },
    {
      slug: "adapter",
      name: "Adapter · 接入自有流水线拓扑",
      description:
        "将后端工作流 JSON 经 adapter 转换为 PetriNetData，并演示 palette 色板与 labels 文案覆盖。",
      file: "petri-net/adapter.tsx",
      directory: false,
    },
    {
      slug: "classic",
      name: "人工审批",
      description:
        "打开「确认上线」并批准，观察两个输入令牌汇合，终点显示完成标记。点击「重置」可恢复初始状态。",
      file: "petri-net/classic.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "data",
      type: "PetriNetData | TSource",
      defaultValue: "—",
      description:
        "网图拓扑数据（name、places、transitions、可选 run）；缺省或库所/步骤为空时进入空态。",
    },
    {
      name: "adapter",
      type: "(source: TSource) => PetriNetData",
      defaultValue: "—",
      description: "将自有工作流结构转换为 PetriNetData 的适配函数。",
    },
    {
      name: "status",
      type: '"loading" | "empty" | "error" | "success"',
      defaultValue: "按 data 推导",
      description: "数据状态；省略时按数据是否为空自动推导。",
    },
    { name: "error", type: "ReactNode", defaultValue: "—", description: "错误态展示的错误信息。" },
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
      defaultValue: "data.name",
      description: "流程标题，同时作为 section 可访问名称。",
    },
    {
      name: "loop",
      type: "boolean",
      defaultValue: "true",
      description: "自动执行结束后是否从初始令牌分布重新开始。",
    },
    {
      name: "pace",
      type: "number",
      defaultValue: "650",
      description: "令牌传入或传出一次的毫秒数，工作阶段耗时为两倍。",
    },
    { name: "paused", type: "boolean", defaultValue: "—", description: "受控的暂停状态。" },
    {
      name: "defaultPaused",
      type: "boolean",
      defaultValue: "false",
      description: "非受控模式的初始暂停状态。",
    },
    {
      name: "palette",
      type: "readonly string[]",
      defaultValue: "内置主题色",
      description: "智能体未指定 color 时依次使用的颜色列表。",
    },
    {
      name: "surface",
      type: '"clean" | "classic"',
      defaultValue: '"clean"',
      description: "卡片与状态标签的视觉预设。",
    },
    {
      name: "labels",
      type: "Partial<PetriNetLabels>",
      defaultValue: "中文默认文案",
      description: "覆盖组件内所有用户可见文案、状态标签与数据状态文案。",
    },
    {
      name: "onPausedChange",
      type: "(paused: boolean) => void",
      defaultValue: "—",
      description: "点击暂停/继续按钮时触发。",
    },
    {
      name: "onFire",
      type: "(transitionId: string) => void",
      defaultValue: "—",
      description: "变迁触发时回调对应 ID；未提供时详情浮层不渲染手动批准/触发按钮。",
    },
    {
      name: "onReset",
      type: "() => void",
      defaultValue: "—",
      description: "点击重置按钮恢复初始状态时触发。",
    },
  ],
  accessibility: [
    "Tab 可依次访问播放控件和步骤；按 Enter 或空格打开详情，按 Esc 关闭并返回原步骤。",
    "每个步骤提供执行者和状态，库所标题包含令牌数，实时区域播报运行进度；加载态标记 aria-busy，错误态以 role=alert 播报。",
    "网图随容器缩放，窄屏可在图内横向滚动；动效遵循 prefers-reduced-motion。",
  ],
};
