import type { ComponentDoc } from "./registry.types";

export const VOICE_SESSION_DOC: ComponentDoc = {
  slug: "voice-session",
  name: "Voice Session",
  category: "ai",
  registryName: "voice-session",
  createdAt: "2026-12-20",
  description:
    "实时语音智能体会话监控组件：数据由使用者提供并可经 adapter 转换，集成双轨说话人音频波形、五段端到端延迟分解（端点检测/语音转写/模型推理/语音合成/网络传输）、预算达标状态、加载/空/错误态与暂停/插话控制。",
  usage: `import { VoiceSession, type VoiceSessionData } from "@/components/ui/voice-session";

interface CallTelemetry {
  botId: string;
  botName: string;
  phase: "listening" | "thinking" | "speaking";
  turns: { id: string; role: "user" | "bot"; text: string; e2eMs?: number }[];
}

const toSession = (raw: CallTelemetry): VoiceSessionData => ({
  agent: { id: raw.botId, name: raw.botName },
  state: raw.phase,
  turns: raw.turns.map((t) => ({
    id: t.id,
    speaker: t.role === "bot" ? "agent" : "person",
    text: t.text,
    responseMs: t.e2eMs,
  })),
});

export function VoiceMonitor({ snapshot, isLoading, error, reconnect }: {
  snapshot?: CallTelemetry;
  isLoading: boolean;
  error?: string;
  reconnect: () => void;
}) {
  return (
    <VoiceSession
      title="实时语音助手"
      budgetMs={800}
      data={snapshot}
      adapter={toSession}
      status={isLoading ? "loading" : error ? "error" : undefined}
      error={error}
      onRetry={reconnect}
      onPauseChange={(paused) => toggleMute(paused)}
      onBargeIn={() => interruptAgent()}
    />
  );
}`,
  specimens: [
    {
      slug: "basic",
      name: "Clean · 双轨波形、延迟预算与插话控制",
      description:
        "支持打开右上角设置弹层切换预算阈值、点击分段延迟条高亮单个阶段，以及执行暂停与插话（Barge in）。",
      file: "voice-session/basic.tsx",
    },
    {
      slug: "states",
      name: "数据状态 · 加载、空、错误与成功",
      description:
        "status 驱动面板主体区域的加载骨架、空态与带重试的错误态；顶栏在各状态下保持可见。",
      file: "voice-session/states.tsx",
      directory: false,
    },
    {
      slug: "adapter",
      name: "Adapter · 接入自有遥测结构与文案覆盖",
      description:
        "data 直接传入后端遥测对象，adapter 转换为 VoiceSessionData，并演示格式与文案覆盖。",
      file: "voice-session/adapter.tsx",
      directory: false,
    },
    {
      slug: "classic",
      name: "Classic · 超预算延迟告警态",
      description: "Classic 外观下展示端到端延迟超出设定预算时的红标提醒效果。",
      file: "voice-session/classic.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "data",
      type: "VoiceSessionData | TSource",
      defaultValue: "—",
      description: "会话快照数据：agent、state、turns，可选 levels 与 durationMs；缺省时进入空态。",
    },
    {
      name: "adapter",
      type: "(source: TSource) => VoiceSessionData",
      defaultValue: "—",
      description: "把自有接口遥测结构转换为 VoiceSessionData；提供时 data 可为任意结构。",
    },
    {
      name: "status",
      type: '"loading" | "empty" | "error" | "success"',
      defaultValue: "按 data 推导",
      description: "数据状态；省略时有会话数据为 success，无数据为 empty。",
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
      defaultValue: "data.agent.name",
      description: "顶栏标题；省略时使用智能体名称。",
    },
    {
      name: "subtitle",
      type: "ReactNode",
      defaultValue: "—",
      description: "顶栏副标题（如采样率或业务场景）。",
    },
    {
      name: "budgetMs",
      type: "number",
      defaultValue: "800",
      description: "端到端响应延迟预算（ms）。",
    },
    {
      name: "paused",
      type: "boolean",
      defaultValue: "—",
      description: "受控的暂停状态。",
    },
    {
      name: "defaultPaused",
      type: "boolean",
      defaultValue: "false",
      description: "非受控的初始暂停状态。",
    },
    {
      name: "settings",
      type: "readonly VoiceSettingsSection[]",
      defaultValue: "—",
      description: "设置弹层的单选分组；需同时提供 onSettingChange 才渲染设置入口。",
    },
    {
      name: "settingsOpen",
      type: "boolean",
      defaultValue: "—",
      description: "受控的设置弹层开关。",
    },
    {
      name: "defaultSettingsOpen",
      type: "boolean",
      defaultValue: "false",
      description: "非受控的初始设置弹层开关。",
    },
    {
      name: "showTranscript",
      type: "boolean",
      defaultValue: "true",
      description: "是否显示最近三轮字幕。",
    },
    {
      name: "surface",
      type: '"clean" | "classic"',
      defaultValue: '"clean"',
      description: "视觉表面风格。",
    },
    {
      name: "formatLatency",
      type: "(ms: number) => string",
      defaultValue: '"625 ms"',
      description: "覆盖延迟数值格式化。",
    },
    {
      name: "formatDuration",
      type: "(ms: number) => string",
      defaultValue: '"mm:ss"',
      description: "覆盖会话时长格式化。",
    },
    {
      name: "labels",
      type: "Partial<VoiceSessionLabels>",
      defaultValue: "中文默认文案",
      description: "覆盖阶段文案、延迟分段名称、按钮文字与 DataState 文案。",
    },
    {
      name: "onPauseChange",
      type: "(paused: boolean) => void",
      defaultValue: "—",
      description: "提供时渲染暂停/继续按钮并在切换时触发。",
    },
    {
      name: "onBargeIn",
      type: "() => void",
      defaultValue: "—",
      description: "提供时渲染插话按钮，仅在回复或思考阶段可用。",
    },
    {
      name: "onSettingChange",
      type: "(sectionId: string, optionId: string) => void",
      defaultValue: "—",
      description: "选择设置弹层选项时触发。",
    },
    {
      name: "onSettingsOpenChange",
      type: "(open: boolean) => void",
      defaultValue: "—",
      description: "设置弹层开关变化时触发。",
    },
    {
      name: "onRetry",
      type: "() => void",
      defaultValue: "—",
      description: "提供时错误态渲染重试按钮。",
    },
  ],
  accessibility: [
    "会话状态徽章采用原生 <output> 语义标签，设置菜单使用原生 <dialog open> 并支持 Escape 键关闭。",
    "加载态标记 aria-busy，错误态以 role=alert 播报；分段延迟条与图例按钮均暴露 aria-pressed 并遵循 prefers-reduced-motion。",
  ],
};
