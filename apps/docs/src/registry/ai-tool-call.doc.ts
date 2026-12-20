import type { ComponentDoc } from "./registry.types";

export const AI_TOOL_CALL_DOC: ComponentDoc = {
  slug: "ai-tool-call",
  name: "AI Tool Call",
  description:
    "智能体工具调用与流水线步骤检查器卡片，支持暗色 JSON 载荷抽屉、多状态胶囊、紧凑与曜石外观以及失败重试。",
  category: "ai",
  registryName: "ai-tool-call",
  createdAt: "2026-11-22",
  usage: `import { useState } from "react";
import { AiToolCall, type AiToolCallStatus } from "@/components/ui/ai-tool-call";

// 业务侧的工具调用记录，结构由你的 Agent 运行时决定
interface ToolCallRecord {
  id: string;
  name: string;
  status: AiToolCallStatus;
  durationMs: number;
  input: unknown;
  output?: unknown;
}

export function ToolStep({ call, retry }: { call: ToolCallRecord; retry: (id: string) => void }) {
  const [expanded, setExpanded] = useState(call.status === "error");
  return (
    <AiToolCall
      toolName={call.name}
      status={call.status}
      durationLabel={\`\${call.durationMs}ms\`}
      inputJson={JSON.stringify(call.input, null, 2)}
      outputJson={call.output && JSON.stringify(call.output, null, 2)}
      expanded={expanded}
      onExpandedChange={setExpanded}
      onRetry={() => retry(call.id)}
      labels={{ retry: "重新执行" }}
    />
  );
}`,
  specimens: [
    {
      slug: "basic",
      name: "工具调用摘要与暗色 JSON 载荷抽屉",
      description:
        "展开后以暗色曜石面板呈现结构化 Parameters 入参与 Result 返回结果，并支持一键复制。",
      file: "ai-tool-call/basic.tsx",
    },
    {
      slug: "states",
      name: "多状态流水线与曜石暗色形态",
      description: "并排展示 running / pending / error 状态以及 compact 与 obsidian 变体。",
      file: "ai-tool-call/states.tsx",
      directory: false,
    },
    {
      slug: "pipeline",
      name: "多步旅行助手串联工具流",
      description:
        "连续呈现航班检索（已完成）、酒店核对（执行中）与行程卡生成（排队中）的串联体验。",
      file: "ai-tool-call/pipeline.tsx",
      directory: false,
    },
    {
      slug: "live-run",
      name: "实时耗时、载荷复制与失败重试",
      description:
        "运行中的调用每 100ms 走秒并在完成后冻结时长；错误回执保留载荷，重试后重新计时并恢复到成功结果。",
      file: "ai-tool-call/live-run.tsx",
      directory: false,
    },
  ],
  api: [
    { name: "toolName", type: "string", defaultValue: "必填", description: "工具或函数名" },
    {
      name: "status",
      type: '"running" | "completed" | "error" | "pending"',
      defaultValue: '"completed"',
      description: "执行状态",
    },
    {
      name: "variant",
      type: '"card" | "compact" | "obsidian"',
      defaultValue: '"card"',
      description: "卡片视觉风格",
    },
    {
      name: "provider",
      type: "string",
      defaultValue: '"MCP"',
      description: "工具提供方或 MCP 服务标识",
    },
    { name: "durationLabel", type: "string", defaultValue: '"142ms"', description: "耗时标签" },
    {
      name: "tokensLabel",
      type: "string",
      defaultValue: "—",
      description: "可选 Token 或载荷读数",
    },
    {
      name: "summary",
      type: "string",
      defaultValue: "—",
      description: "折叠顶栏下方展示的简短结果摘要",
    },
    {
      name: "inputJson",
      type: "string",
      defaultValue: "内置示例",
      description: "入参 JSON 字符串",
    },
    {
      name: "outputJson",
      type: "string",
      defaultValue: "内置示例",
      description: "返回结果 JSON 字符串",
    },
    { name: "expanded", type: "boolean", defaultValue: "—", description: "受控展开状态" },
    {
      name: "defaultExpanded",
      type: "boolean",
      defaultValue: "false",
      description: "初始是否展开载荷明细",
    },
    {
      name: "onExpandedChange",
      type: "(expanded: boolean) => void",
      defaultValue: "—",
      description: "展开状态变化回调",
    },
    {
      name: "onRetry",
      type: "() => void",
      defaultValue: "—",
      description: "失败态点击重试按钮回调；未提供时不渲染重试按钮",
    },
    {
      name: "labels",
      type: "Partial<AiToolCallLabels>",
      defaultValue: "中文默认文案",
      description: "覆盖状态读屏文案、载荷标题、复制与重试按钮文案",
    },
    {
      name: "className",
      type: "string",
      defaultValue: "—",
      description: "根节点类名，其余原生 div 属性同样透传",
    },
  ],
  accessibility: [
    "顶栏按钮通过 aria-expanded 声明展开状态，执行状态同时具备图标与读屏文字（可经 labels 本地化）。",
    "载荷复制按钮的无障碍名称包含载荷标题与复制结果，重试按钮仅在提供 onRetry 时出现。",
  ],
};
