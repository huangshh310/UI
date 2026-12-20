import type { ComponentDoc } from "./registry.types";

export const AGENT_LOOP_DOC: ComponentDoc = {
  slug: "agent-loop",
  name: "AgentLoop",
  description:
    "按计划、构建、测试、评审、发布推进的智能体运行循环：数据由使用者提供并可经 adapter 转换，步骤状态、回环次数与原因、运行产物同屏展示，支持加载 / 空 / 错误状态与受控详情选中。",
  category: "ai",
  registryName: "agent-loop",
  usage: `import { AgentLoop, type AgentLoopData } from "@/components/ui/agent-loop";

interface PipelineRun {
  stages: { key: string; name: string; state: "queued" | "running" | "done" | "failed" }[];
  rollbacks: { from: string; to: string; count: number; notes: string[] }[];
}

const toLoopData = (run: PipelineRun): AgentLoopData => ({
  steps: run.stages.map((s) => ({ id: s.key, label: s.name, status: s.state })),
  loops: run.rollbacks.map((r) => ({ from: r.from, to: r.to, count: r.count, reasons: r.notes })),
});

export function Run({ response, isLoading, error, refetch }: {
  response?: PipelineRun;
  isLoading: boolean;
  error?: string;
  refetch: () => void;
}) {
  return (
    <AgentLoop
      title="Dev loop"
      subtitle="shop · feat/coupons"
      data={response}
      adapter={toLoopData}
      status={isLoading ? "loading" : error ? "error" : undefined}
      error={error}
      onRetry={refetch}
      onSelectedChange={(selection) => console.log(selection)}
    />
  );
}`,
  createdAt: "2026-12-13",
  specimens: [
    {
      slug: "basic",
      name: "开发循环与回退",
      description:
        "计划已完成、构建运行中、后续步骤排队；回环弧线标出 QA 与 Review 退回 Build 的次数。下方产物网格列出截图与日志，点击步骤、回环或产物打开详情。",
      file: "agent-loop/basic.tsx",
    },
    {
      slug: "states",
      name: "数据状态 · 加载、空、错误与成功",
      description: "status 驱动加载骨架、空态与带重试的错误态；标题栏在非成功态保持可见。",
      file: "agent-loop/states.tsx",
      directory: false,
    },
    {
      slug: "adapter",
      name: "Adapter · 接入自有接口结构",
      description:
        "data 直接传入后端原始结构，经 adapter 转换为 AgentLoopData，并演示 formatTime 与 labels 覆盖。",
      file: "agent-loop/adapter.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "data",
      type: "AgentLoopData | TSource",
      defaultValue: "—",
      description:
        "运行循环数据：steps、可选 loops、artifacts、iteration 与 activeLoop；缺省或 steps 为空时进入空态。",
    },
    {
      name: "adapter",
      type: "(source: TSource) => AgentLoopData",
      defaultValue: "—",
      description: "将自有接口数据转换为 AgentLoopData；提供时 data 可以是任意结构。",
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
      name: "title",
      type: "ReactNode",
      defaultValue: '"Agent loop"',
      description: "标题区域主标题。",
    },
    {
      name: "subtitle",
      type: "ReactNode",
      defaultValue: "—",
      description: "标题旁的仓库或任务副标题。",
    },
    {
      name: "logo",
      type: "ReactNode",
      defaultValue: "—",
      description: "标题旁的仓库或项目标识。",
    },
    {
      name: "selected",
      type: "LoopSelection",
      defaultValue: "—",
      description: "受控的当前选中项（步骤、回环、产物或 null）。",
    },
    {
      name: "defaultSelected",
      type: "LoopSelection",
      defaultValue: "null",
      description: "非受控的初始选中项。",
    },
    {
      name: "onSelectedChange",
      type: "(selection: LoopSelection) => void",
      defaultValue: "—",
      description: "选中项变化时触发，关闭时为 null。",
    },
    {
      name: "onSelect",
      type: "(selection: LoopSelection) => void",
      defaultValue: "—",
      description: "步骤、回环或产物打开与关闭时回调，关闭时为 null。",
    },
    {
      name: "formatTime",
      type: "(ms: number) => string",
      defaultValue: "12s / 2m 05s",
      description: "格式化步骤耗时与标题栏总耗时。",
    },
    {
      name: "formatValue",
      type: "(value: number) => string",
      defaultValue: "按当前语言环境分组",
      description: "格式化 Token 等数值展示。",
    },
    {
      name: "labels",
      type: "Partial<AgentLoopLabels>",
      defaultValue: "中文默认文案",
      description: "覆盖组件内部全部用户可见文案与状态文案。",
    },
    {
      name: "children",
      type: "ReactNode",
      defaultValue: "—",
      description: "产物下方的自定义区域。",
    },
  ],
  accessibility: [
    "卡片以标题作为可访问名称（aria-labelledby），加载态标记 aria-busy，错误态以 role=alert 播报。",
    "每个步骤、回环计数与产物都是带 aria-expanded 的按钮，详情面板为 dialog 并在打开时获得焦点。",
    "步骤的读屏名称包含位置、状态、模型、摘要、耗时、Token 与执行次数。",
    "方向键在步骤间移动焦点，Home / End 跳到首尾；Escape 关闭详情并把焦点还给触发按钮。",
    "运行状态通过 aria-live 播报，回环弧线与状态点为装饰元素。",
  ],
};
