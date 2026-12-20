import type { ComponentDoc } from "./registry.types";

export const AI_AGENT_COCKPIT_BLOCK_DOC: ComponentDoc = {
  slug: "ai-agent-cockpit-block",
  name: "AI Agent Cockpit Block",
  description:
    "由 AiOrb、AudioWaves、AiReasoning、SegmentedControl 与 NumberFlow 组合的多模态智能体驾驶舱区块。数据由使用者提供并可经 adapter 转换，支持模式/语音受控切换、指令回调与加载 / 空 / 错误状态。",
  category: "blocks",
  registryName: "ai-agent-cockpit-block",
  createdAt: "2026-11-22",
  usage: `import { AiAgentCockpitBlock, type AiAgentCockpitData } from "@/components/ui/ai-agent-cockpit-block";

interface SessionResponse {
  usedTokens: number;
  prompts: string[];
  steps: { id: string; title: string; duration?: string }[];
  latest?: string;
}

const toCockpitData = (res: SessionResponse): AiAgentCockpitData => ({
  tokens: res.usedTokens,
  quickPrompts: res.prompts,
  reasoningSteps: res.steps,
  lastPrompt: res.latest,
});

export function CockpitSection({ response, isLoading, error, refetch, send }: {
  response?: SessionResponse;
  isLoading: boolean;
  error?: string;
  refetch: () => void;
  send: (prompt: string, mode: "chat" | "voice" | "research") => void;
}) {
  return (
    <AiAgentCockpitBlock
      title="多模态智能体驾驶舱"
      data={response}
      adapter={toCockpitData}
      status={isLoading ? "loading" : error ? "error" : undefined}
      error={error}
      onRetry={refetch}
      onRefresh={refetch}
      onRunPrompt={send}
    />
  );
}`,
  specimens: [
    {
      slug: "basic",
      name: "多模态智能体驾驶舱（对话 / 语音 / 研究）",
      description:
        "切换顶部分段控制器时，状态球、模式状态徽章、思维链推理面板、实时语音声波与 Token 计数器联动更新。",
      file: "ai-agent-cockpit-block/basic.tsx",
    },
    {
      slug: "voice-mode",
      name: "Studio 光影实时语音交互模式",
      description: '通过 defaultMode="voice" 与 variant="studio" 启动即进入实时语音声波聆听态。',
      file: "ai-agent-cockpit-block/voice-mode.tsx",
      directory: false,
    },
    {
      slug: "states",
      name: "数据状态 · 加载、空、错误与成功",
      description: "status 驱动加载骨架、空态与带重试的错误态，标题栏与模式切换保持可见。",
      file: "ai-agent-cockpit-block/states.tsx",
      directory: false,
    },
    {
      slug: "adapter",
      name: "Adapter · 接入自有接口结构",
      description: "通过 adapter 转换后端会话数据，并覆盖 formatValue 与 labels。",
      file: "ai-agent-cockpit-block/adapter.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "data",
      type: "AiAgentCockpitData | TSource",
      defaultValue: "—",
      description:
        "驾驶舱会话数据（tokens、reasoningSteps、quickPrompts、语音字段等）；缺省时进入空态。",
    },
    {
      name: "adapter",
      type: "(source: TSource) => AiAgentCockpitData",
      defaultValue: "—",
      description: "将自有接口结构转换为 AiAgentCockpitData。",
    },
    {
      name: "status",
      type: '"loading" | "empty" | "error" | "success"',
      defaultValue: "按 data 推导",
      description: "数据状态；省略时按 data 是否存在自动推导。",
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
      defaultValue: "空态视图",
      description: "替换默认空态。",
    },
    {
      name: "errorState",
      type: "ReactNode",
      defaultValue: "错误提示",
      description: "替换默认错误态。",
    },
    {
      name: "mode",
      type: '"chat" | "voice" | "research"',
      defaultValue: "—",
      description: "受控的工作台模式。",
    },
    {
      name: "defaultMode",
      type: '"chat" | "voice" | "research"',
      defaultValue: '"chat"',
      description: "非受控初始工作台模式。",
    },
    {
      name: "voiceActive",
      type: "boolean",
      defaultValue: "—",
      description: "受控实时语音通道激活态。",
    },
    {
      name: "defaultVoiceActive",
      type: "boolean",
      defaultValue: 'defaultMode === "voice"',
      description: "非受控初始语音通道激活态。",
    },
    {
      name: "draft",
      type: "string",
      defaultValue: "—",
      description: "受控指令输入草稿。",
    },
    {
      name: "defaultDraft",
      type: "string",
      defaultValue: '""',
      description: "非受控初始指令草稿。",
    },
    {
      name: "variant",
      type: '"default" | "elevated" | "studio"',
      defaultValue: '"default"',
      description: "容器表面与光影变体。",
    },
    {
      name: "title",
      type: "ReactNode",
      defaultValue: '"多模态智能体驾驶舱"',
      description: "驾驶舱主标题。",
    },
    {
      name: "subtitle",
      type: "ReactNode",
      defaultValue: "—",
      description: "驾驶舱副标题。",
    },
    {
      name: "compact",
      type: "boolean",
      defaultValue: "false",
      description: "是否启用紧凑内边距布局。",
    },
    {
      name: "placeholder",
      type: "string",
      defaultValue: '"输入指令…"',
      description: "指令输入框占位文案。",
    },
    {
      name: "formatValue",
      type: "(tokens: number) => string",
      defaultValue: "NumberFlow 计数",
      description: "覆盖 Token 数值展示格式。",
    },
    {
      name: "labels",
      type: "Partial<AiAgentCockpitLabels>",
      defaultValue: "中文默认文案",
      description: "覆盖模式文案、状态徽章、语音通道文案与数据状态提示。",
    },
    {
      name: "onRetry",
      type: "() => void",
      defaultValue: "—",
      description: "提供时错误态渲染重试按钮。",
    },
    {
      name: "onRefresh",
      type: "() => void",
      defaultValue: "—",
      description: "提供时标题栏渲染刷新按钮，加载态自动禁用。",
    },
    {
      name: "onModeChange",
      type: "(mode: AiCockpitMode) => void",
      defaultValue: "—",
      description: "切换模式时触发。",
    },
    {
      name: "onVoiceActiveChange",
      type: "(active: boolean) => void",
      defaultValue: "—",
      description: "语音通道开关切换时触发。",
    },
    {
      name: "onDraftChange",
      type: "(draft: string) => void",
      defaultValue: "—",
      description: "指令输入草稿变更时触发。",
    },
    {
      name: "onRunPrompt",
      type: "(prompt: string, mode: AiCockpitMode) => void",
      defaultValue: "—",
      description: "点击快捷指令或提交输入框时触发；未提供时不渲染指令输入栏。",
    },
  ],
  accessibility: [
    "内嵌子组件（AiOrb、AudioWaves、AiReasoning、SegmentedControl）均保持独立键盘可达与读屏标签。",
    "加载态标记 aria-busy，错误态通过 role=alert 播报并提供可选重试按钮。",
    "指令输入框与快捷提示词按钮均具备清晰焦点环。",
  ],
};
