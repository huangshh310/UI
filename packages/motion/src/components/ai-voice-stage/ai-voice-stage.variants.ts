/**
 * AiVoiceStage 视觉变体、声场氛围光与状态映射表。
 */
import type { AiOrbState } from "../ai-orb/index.js";
import type { AiVoiceStageLabels, AiVoiceStageVariant } from "./ai-voice-stage.types.js";

export const VOICE_FOCUS_RING =
  "outline-none focus-visible:border-ring focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring";

export const DEFAULT_AI_VOICE_STAGE_LABELS: AiVoiceStageLabels = {
  assistant: "实时语音助手",
  idle: "语音通话已暂停",
  listening: "正在聆听你的声音…",
  thinking: "正在组织回应思路…",
  speaking: "语音回复播放中…",
  live: "LIVE",
  paused: "PAUSED",
  mute: "静音麦克风",
  unmute: "取消静音",
  showCaption: "显示实时字幕",
  hideCaption: "隐藏实时字幕",
  end: "结束语音会话",
  ended: "语音会话已结束",
  endedDescription: "可随时重新连线继续对话。",
  reconnect: "重新连线",
  speakerUser: "你",
  speakerAssistant: "AI",
};

export const VOICE_STAGE_SURFACE: Record<AiVoiceStageVariant, string> = {
  card: "rounded-[28px] border-border/85 bg-card text-card-foreground shadow-[0_18px_46px_-22px_rgba(15,23,42,0.18),0_1px_3px_rgba(15,23,42,0.05)] dark:border-white/10 dark:shadow-[0_22px_52px_-20px_rgba(0,0,0,0.72)]",
  obsidian:
    "[color-scheme:dark] rounded-[28px] border-white/10 bg-neutral-950 text-neutral-50 shadow-[0_28px_68px_-24px_rgba(0,0,0,0.88),inset_0_1px_0_rgba(255,255,255,0.08)]",
  compact:
    "rounded-2xl border-border/85 bg-card text-card-foreground shadow-[0_8px_24px_-14px_rgba(15,23,42,0.14)] dark:border-white/10",
};

/** 浅色/瓷白画布顶部极克制环境漫射光：低饱和灰阶呼吸层次 */
export const VOICE_AMBIENT_CARD: Record<AiOrbState, string> = {
  idle: "radial-gradient(ellipse 68% 54% at 50% 0%, rgba(148,163,184,0.06), transparent 72%)",
  listening: "radial-gradient(ellipse 68% 54% at 50% 0%, rgba(37,99,235,0.07), transparent 72%)",
  thinking: "radial-gradient(ellipse 68% 54% at 50% 0%, rgba(24,24,27,0.05), transparent 72%)",
  speaking: "radial-gradient(ellipse 68% 54% at 50% 0%, rgba(22,163,74,0.07), transparent 72%)",
};

/** 黑曜石剧院舞台中心低饱和环境径向微光 */
export const VOICE_AMBIENT_OBSIDIAN: Record<AiOrbState, string> = {
  idle: "radial-gradient(circle at 50% 42%, rgba(255,255,255,0.045), transparent 62%)",
  listening: "radial-gradient(circle at 50% 42%, rgba(59,130,246,0.1), transparent 62%)",
  thinking: "radial-gradient(circle at 50% 42%, rgba(255,255,255,0.08), transparent 62%)",
  speaking: "radial-gradient(circle at 50% 42%, rgba(52,211,153,0.1), transparent 62%)",
};

/** 1px 发丝同心声纹涟漪环的色调 */
export const VOICE_RIPPLE_BORDER: Record<AiOrbState, string> = {
  idle: "border-foreground/15 dark:border-white/15",
  listening: "border-sky-500/30 dark:border-sky-400/30",
  thinking: "border-foreground/25 dark:border-white/25",
  speaking: "border-emerald-600/30 dark:border-emerald-400/30",
};

export const VOICE_LIVE_DOT: Record<AiOrbState, string> = {
  idle: "bg-muted-foreground/50",
  listening: "bg-sky-500 dark:bg-sky-400",
  thinking: "bg-foreground/80",
  speaking: "bg-emerald-600 dark:bg-emerald-400",
};

export const VOICE_DOCK_BTN =
  "inline-flex size-10 cursor-pointer items-center justify-center rounded-full border border-solid transition-all active:scale-95 outline-none focus-visible:border-ring focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring";
