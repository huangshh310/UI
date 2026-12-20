import type { ComponentDoc } from "./registry.types";

export const AI_REASONING_DOC: ComponentDoc = {
  slug: "ai-reasoning",
  name: "AI Reasoning",
  description:
    "AI 深度思考与思维链（Chain-of-Thought）可折叠推理轨迹卡片。步骤数据由使用者提供并可经 adapter 从模型轨迹转换，支持推理阶段、加载 / 空 / 错误状态、受控展开与标准卡片、内嵌柔光、极简行内三种风格。",
  category: "ai",
  registryName: "ai-reasoning",
  createdAt: "2026-11-22",
  usage: `import { AiReasoning, type AiReasoningStep } from "@/components/ui/ai-reasoning";
import { useState } from "react";

// 模型推理接口返回的原始轨迹，字段命名由你的后端决定
interface TraceEvent {
  seq: number;
  summary: string;
  output?: string;
  elapsedMs: number;
}

const toSteps = (events: TraceEvent[]): AiReasoningStep[] =>
  events.map((event) => ({
    id: String(event.seq),
    title: event.summary,
    detail: event.output,
    duration: \`\${(event.elapsedMs / 1000).toFixed(1)}s\`,
  }));

export function ReasoningPanel({ trace, streaming, isLoading, error, refetch }: {
  trace?: TraceEvent[];
  streaming: boolean;
  isLoading: boolean;
  error?: string;
  refetch: () => void;
}) {
  const [open, setOpen] = useState(true);
  return (
    <AiReasoning
      data={trace}
      adapter={toSteps}
      phase={streaming ? "thinking" : "completed"}
      status={isLoading ? "loading" : error ? "error" : undefined}
      error={error}
      onRetry={refetch}
      expanded={open}
      onExpandedChange={setOpen}
      tokens="486 tok"
    />
  );
}`,
  specimens: [
    {
      slug: "basic",
      name: "可折叠思维链推理步骤",
      description: "展示总推理耗时、思考 Token 读数与分步时间轴，点击顶栏可随时折叠或展开。",
      file: "ai-reasoning/basic.tsx",
    },
    {
      slug: "streaming",
      name: "内嵌柔光风格与推理阶段切换（ghost）",
      description: '对比 phase="thinking" 与 phase="completed" 在 ghost 内嵌形态下的状态反馈。',
      file: "ai-reasoning/streaming.tsx",
      directory: false,
    },
    {
      slug: "states",
      name: "数据状态 · 加载、空、错误与成功",
      description:
        "status 驱动时间线区域的加载骨架、空态与带重试的错误态；顶栏在各状态下保持可见。",
      file: "ai-reasoning/states.tsx",
      directory: false,
    },
    {
      slug: "adapter",
      name: "Adapter · 接入模型推理轨迹",
      description:
        "data 直接传入推理接口的原始轨迹，adapter 转换为 AiReasoningStep[]；同时演示 labels 覆盖标题与步骤计数。",
      file: "ai-reasoning/adapter.tsx",
      directory: false,
    },
    {
      slug: "inline",
      name: "无框行内思维链披露（inline）",
      description: "以极轻无框样式直接嵌于 C 端回复正文上方，默认收起或按需展开思考细节。",
      file: "ai-reasoning/inline.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "data",
      type: "AiReasoningStep[] | TSource",
      defaultValue: "—",
      description: "思维链步骤；缺省或为空数组时进入空态。",
    },
    {
      name: "adapter",
      type: "(source: TSource) => AiReasoningStep[]",
      defaultValue: "—",
      description: "把自有推理轨迹转换为步骤列表；提供时 data 可以是任意结构。",
    },
    {
      name: "status",
      type: '"loading" | "empty" | "error" | "success"',
      defaultValue: "按 data 推导",
      description: "数据状态；省略时有步骤为 success，无步骤为 empty。",
    },
    { name: "error", type: "ReactNode", defaultValue: "—", description: "错误态展示的错误信息。" },
    {
      name: "loadingState",
      type: "ReactNode",
      defaultValue: "骨架",
      description: "替换默认加载态。",
    },
    { name: "emptyState", type: "ReactNode", defaultValue: "空态", description: "替换默认空态。" },
    {
      name: "errorState",
      type: "ReactNode",
      defaultValue: "错误提示",
      description: "替换默认错误态。",
    },
    {
      name: "phase",
      type: '"thinking" | "completed"',
      defaultValue: '"completed"',
      description: "推理阶段：进行中时末步高亮并显示旋转图标。",
    },
    {
      name: "variant",
      type: '"card" | "ghost" | "inline"',
      defaultValue: '"card"',
      description: "外壳风格（标准卡片、柔光内嵌或极简行内）。",
    },
    {
      name: "title",
      type: "ReactNode",
      defaultValue: "按 phase 取 labels",
      description: "自定义标题。",
    },
    {
      name: "duration",
      type: "string",
      defaultValue: "—",
      description: "推理总耗时读数，未提供时不展示。",
    },
    {
      name: "tokens",
      type: "string",
      defaultValue: "—",
      description: "思考 Token 计数读数，未提供时不展示。",
    },
    { name: "expanded", type: "boolean", defaultValue: "—", description: "受控展开状态。" },
    {
      name: "defaultExpanded",
      type: "boolean",
      defaultValue: "true",
      description: "非受控初始展开状态。",
    },
    {
      name: "labels",
      type: "Partial<AiReasoningLabels>",
      defaultValue: "中文默认文案",
      description: "覆盖阶段标题、步骤计数（函数）与加载 / 空 / 错误 / 重试文案。",
    },
    {
      name: "className",
      type: "string",
      defaultValue: "—",
      description: "根节点类名，与内置类名合并。",
    },
    { name: "style", type: "CSSProperties", defaultValue: "—", description: "根节点内联样式。" },
    {
      name: "onExpandedChange",
      type: "(expanded: boolean) => void",
      defaultValue: "—",
      description: "折叠 / 展开状态变化回调。",
    },
    {
      name: "onRetry",
      type: "() => void",
      defaultValue: "—",
      description: "提供时错误态渲染重试按钮。",
    },
  ],
  accessibility: [
    "折叠触发按钮绑定 aria-expanded 与 aria-controls，步骤列表采用语义化 <ol> 有序列表。",
    "加载态在根节点标记 aria-busy 并提供读屏文案，错误态以 role=alert 播报，可选重试按钮。",
    "推理中的旋转图标遵循 prefers-reduced-motion，阶段同时以标题文字表达。",
  ],
};
