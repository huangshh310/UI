import type { ComponentDoc } from "./registry.types";

export const AI_VOICE_STAGE_DOC: ComponentDoc = {
  slug: "ai-voice-stage",
  name: "AI Voice Stage",
  description:
    "C 端全模态实时语音交互舞台，集成流体极光状态球、动态声压均衡条、实时字幕与圆形通话控制栏。语音状态、静音、字幕与会话结束均可受控，字幕与通话信息由使用者提供，结束与重连只在提供回调时渲染入口。",
  category: "ai",
  registryName: "ai-voice-stage",
  createdAt: "2026-11-23",
  usage: `import { AiVoiceStage, type AiOrbState } from "@/components/ui/ai-voice-stage";

export function VoiceCall({ session }: { session: RealtimeSession }) {
  // state 由实时语音通道驱动：用户说话为 listening，模型推理为 thinking，播放回复为 speaking
  const state: AiOrbState = session.status;
  return (
    <AiVoiceStage
      state={state}
      onStateChange={(next) => (next === "idle" ? session.pause() : session.resume())}
      muted={session.muted}
      onMutedChange={session.setMuted}
      assistantName="实时语音助手"
      model="Realtime · 24kHz"
      duration={session.elapsed}
      caption={session.caption?.text}
      speaker={session.caption?.speaker}
      onEndSession={session.hangUp}
      onReconnect={session.reconnect}
      labels={{ endedDescription: "通话记录已同步到会话历史。" }}
    />
  );
}`,
  specimens: [
    {
      slug: "basic",
      name: "受控语音状态、静音与结束 / 重连回调",
      description:
        "外部分段控件驱动受控 state，字幕随状态切换；静音、结束会话与重新连线只触发回调，由使用者接入真实语音通道。",
      file: "ai-voice-stage/basic.tsx",
    },
    {
      slug: "speaking",
      name: "曜石暗色沉浸播报舞台（obsidian）",
      description:
        '以 variant="obsidian" 与 defaultState="speaking" 呈现暗色语音演播舞台，并经 labels 覆盖徽标文案。',
      file: "ai-voice-stage/speaking.tsx",
      directory: false,
    },
    {
      slug: "compact-dock",
      name: "紧凑悬浮语音停靠条（compact）",
      description: "以 variant='compact' 与双轨声纹环适配工作台边栏或常驻语音笔记条。",
      file: "ai-voice-stage/compact-dock.tsx",
      directory: false,
    },
  ],
  api: [
    { name: "state", type: "AiOrbState", defaultValue: "—", description: "受控语音交互状态" },
    {
      name: "defaultState",
      type: "AiOrbState",
      defaultValue: '"listening"',
      description: "非受控初始语音状态",
    },
    { name: "muted", type: "boolean", defaultValue: "—", description: "受控静音状态" },
    {
      name: "defaultMuted",
      type: "boolean",
      defaultValue: "false",
      description: "非受控初始静音状态",
    },
    {
      name: "captionVisible",
      type: "boolean",
      defaultValue: "—",
      description: "受控字幕显示状态",
    },
    {
      name: "defaultCaptionVisible",
      type: "boolean",
      defaultValue: "true",
      description: "非受控初始字幕显示状态",
    },
    { name: "ended", type: "boolean", defaultValue: "—", description: "受控会话结束状态" },
    {
      name: "defaultEnded",
      type: "boolean",
      defaultValue: "false",
      description: "非受控初始会话结束状态",
    },
    {
      name: "variant",
      type: '"card" | "obsidian" | "compact"',
      defaultValue: '"card"',
      description: "舞台表面风格（标准卡片、曜石暗色或紧凑横排）",
    },
    {
      name: "orbVariant",
      type: '"aurora" | "lattice" | "ring"',
      defaultValue: '"aurora"',
      description: "中央状态球视觉形态",
    },
    {
      name: "assistantName",
      type: "string",
      defaultValue: "labels.assistant",
      description: "语音助手名称",
    },
    { name: "model", type: "string", defaultValue: "—", description: "模型或通道副标题" },
    {
      name: "duration",
      type: "string",
      defaultValue: "—",
      description: "等宽通话时长读数，未提供时不展示",
    },
    {
      name: "caption",
      type: "string",
      defaultValue: "—",
      description: "实时字幕文本，未提供时不渲染字幕区与字幕开关",
    },
    {
      name: "speaker",
      type: '"assistant" | "user"',
      defaultValue: '"assistant"',
      description: "字幕发言者标识",
    },
    {
      name: "labels",
      type: "Partial<AiVoiceStageLabels>",
      defaultValue: "中文默认文案",
      description: "覆盖状态文字、控制按钮无障碍名称、LIVE / PAUSED 徽标、结束卡与发言者徽标文案",
    },
    {
      name: "className",
      type: "string",
      defaultValue: "—",
      description: "根节点类名，与内置类名合并",
    },
    { name: "style", type: "CSSProperties", defaultValue: "—", description: "根节点内联样式" },
    {
      name: "onStateChange",
      type: "(state: AiOrbState) => void",
      defaultValue: "—",
      description: "语音状态变化回调（静音、取消静音与重连时触发）",
    },
    {
      name: "onMutedChange",
      type: "(muted: boolean) => void",
      defaultValue: "—",
      description: "静音状态变化回调",
    },
    {
      name: "onCaptionVisibleChange",
      type: "(visible: boolean) => void",
      defaultValue: "—",
      description: "字幕显示状态变化回调",
    },
    {
      name: "onEndedChange",
      type: "(ended: boolean) => void",
      defaultValue: "—",
      description: "会话结束状态变化回调",
    },
    {
      name: "onEndSession",
      type: "() => void",
      defaultValue: "—",
      description: "结束语音会话；未提供时不渲染结束按钮",
    },
    {
      name: "onReconnect",
      type: "() => void",
      defaultValue: "—",
      description: "重新连线；未提供时结束卡不渲染重连按钮",
    },
  ],
  accessibility: [
    "圆形控制按钮全部提供可经 labels 覆盖的 aria-label，静音与字幕开关声明 aria-pressed 状态。",
    "中央状态球以当前状态文案作为无障碍名称，状态文字同时可见，不依赖颜色传达。",
    "曜石暗色模式声明 [color-scheme:dark] 并确保正文与元信息满足 WCAG AA 对比度；动效遵循 prefers-reduced-motion。",
  ],
};
