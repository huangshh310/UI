import type { ComponentDoc } from "./registry.types";

export const AI_SUBAGENTS_DOC: ComponentDoc = {
  slug: "ai-subagents",
  name: "AI Subagents",
  description:
    "并行子代理执行面板。数据由使用者经 data 提供并可经 adapter 转换，展示运行微球、排队态、工具调用次数、模型标签、受控展开与可选停止回调，内置加载 / 空 / 错误状态。",
  category: "ai",
  registryName: "ai-subagents",
  createdAt: "2026-11-24",
  usage: `import { AiSubagents, type AiSubagentItem } from "@/components/ui/ai-subagents";

interface WorkerRow {
  id: string;
  kind: string;
  title: string;
  detail: string;
  state: AiSubagentItem["status"];
  llm: string;
}

const toSubagents = (rows: WorkerRow[]): AiSubagentItem[] =>
  rows.map((row) => ({
    id: row.id,
    role: row.kind,
    task: row.title,
    activity: row.detail,
    status: row.state,
    model: row.llm,
  }));

export function WorkerPanel({ workers, isLoading, error, refetch, stopOne, stopAll }: {
  workers?: WorkerRow[];
  isLoading: boolean;
  error?: string;
  refetch: () => void;
  stopOne: (id: string) => void;
  stopAll: () => void;
}) {
  return (
    <AiSubagents
      data={workers}
      adapter={toSubagents}
      status={isLoading ? "loading" : error ? "error" : undefined}
      error={error}
      onRetry={refetch}
      onStopAgent={(id) => stopOne(id)}
      onStopAll={stopAll}
    />
  );
}`,
  specimens: [
    {
      slug: "basic",
      name: "并行子代理执行与中止控制",
      description:
        "实时呈现并行运行与排队中的子代理、工具调用次数与模型标识，支持展开轨迹详情、单条停止与全部停止。",
      file: "ai-subagents/basic.tsx",
    },
    {
      slug: "states",
      name: "数据状态 · 加载、空、错误与成功",
      description: "切换加载骨架、空态与带重试按钮的错误态；顶部汇总框架在非成功态保持可见。",
      file: "ai-subagents/states.tsx",
      directory: false,
    },
    {
      slug: "adapter",
      name: "Adapter · 接入自有调度结构",
      description: "传入原始调度器对象列表并经 adapter 转换，同时演示 labels 英文文案覆盖。",
      file: "ai-subagents/adapter.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "data",
      type: "readonly AiSubagentItem[] | TSource",
      defaultValue: "—",
      description: "子代理列表数据；缺省或为空数组时进入空态。",
    },
    {
      name: "adapter",
      type: "(source: TSource) => readonly AiSubagentItem[]",
      defaultValue: "—",
      description: "将自有调度接口结构转换为 AiSubagentItem[]。",
    },
    {
      name: "status",
      type: '"loading" | "empty" | "error" | "success"',
      defaultValue: "按 data 推导",
      description: "数据状态；省略时按数据是否为空自动推导。",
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
      defaultValue: "按运行态生成",
      description: "可选自定义标题，在非成功态保持可见。",
    },
    {
      name: "elapsed",
      type: "string",
      defaultValue: "—",
      description: "顶部总运行耗时文本，省略时不展示。",
    },
    {
      name: "open",
      type: "boolean",
      defaultValue: "—",
      description: "受控的列表展开状态。",
    },
    {
      name: "defaultOpen",
      type: "boolean",
      defaultValue: "true",
      description: "非受控的初始展开状态。",
    },
    {
      name: "expandedIds",
      type: "readonly string[]",
      defaultValue: "—",
      description: "受控的已展开详情行 ID 列表。",
    },
    {
      name: "defaultExpandedIds",
      type: "readonly string[]",
      defaultValue: "[]",
      description: "非受控的初始已展开详情行 ID 列表。",
    },
    {
      name: "variant",
      type: '"card" | "seamless"',
      defaultValue: '"card"',
      description: "带卡片外框或无缝嵌入对话流的视觉变体。",
    },
    {
      name: "formatValue",
      type: "(value: number) => string",
      defaultValue: "String",
      description: "覆盖数量与工具调用次数的格式化。",
    },
    {
      name: "labels",
      type: "Partial<AiSubagentsLabels>",
      defaultValue: "中文默认文案",
      description: "覆盖标题、进度徽章、按钮与数据状态文案。",
    },
    {
      name: "onRetry",
      type: "() => void",
      defaultValue: "—",
      description: "提供时错误态渲染重试按钮。",
    },
    {
      name: "onOpenChange",
      type: "(open: boolean) => void",
      defaultValue: "—",
      description: "折叠或展开列表时触发。",
    },
    {
      name: "onExpandedIdsChange",
      type: "(ids: string[]) => void",
      defaultValue: "—",
      description: "展开或收起单行子代理详情时触发。",
    },
    {
      name: "onStopAgent",
      type: "(agentId: string, agent: AiSubagentItem) => void",
      defaultValue: "—",
      description: "点击单条停止按钮时触发；未提供时不渲染该按钮。",
    },
    {
      name: "onStopAll",
      type: "() => void",
      defaultValue: "—",
      description: "点击全部停止按钮时触发；未提供时不渲染该按钮。",
    },
  ],
  accessibility: [
    "折叠控制与逐条展开按钮均暴露 aria-expanded，每条停止按钮提供包含任务名的可访问名称。",
    "加载态标记 aria-busy，错误态通过 role=alert 播报并支持重试。",
  ],
};
