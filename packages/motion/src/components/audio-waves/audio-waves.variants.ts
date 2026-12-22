/**
 * AudioWaves 视觉变体映射表。
 */
import type { AudioWavesLabels, AudioWavesSize, AudioWavesTone } from "./audio-waves.types.js";

export const DEFAULT_AUDIO_WAVES_LABELS: AudioWavesLabels = {
  listening: "正在聆听语音…",
  paused: "语音已暂停",
  start: "开始语音输入",
  pause: "暂停语音输入",
  transcript: (text) => `“${text}”`,
};

export const WAVE_FOCUS_RING =
  "outline-none focus-visible:border-ring focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring";

/** 自然语音包络曲线（用于纯 scaleY GPU 合成动画） */
export const WAVE_BAR_ENVELOPE = [
  0.26, 0.44, 0.68, 0.56, 0.88, 0.74, 1, 0.84, 0.92, 0.66, 0.76, 0.52, 0.38, 0.24,
] as const;

export const WAVE_SHELL_TONE: Record<AudioWavesTone, string> = {
  default:
    "border-border/85 bg-card text-card-foreground shadow-[0_10px_28px_-18px_rgba(15,23,42,0.16)] dark:border-white/10",
  signal:
    "border-signal/25 bg-card text-card-foreground shadow-[0_10px_28px_-18px_color-mix(in_oklab,var(--color-signal)_28%,transparent)] dark:border-signal/35",
  emerald:
    "border-success/25 bg-card text-card-foreground shadow-[0_10px_28px_-18px_color-mix(in_oklab,var(--color-success)_26%,transparent)] dark:border-success/35",
  obsidian:
    "[color-scheme:dark] border-white/12 bg-neutral-950 text-neutral-50 shadow-[0_16px_40px_-20px_rgba(0,0,0,0.8)]",
};

export const WAVE_BAR_ACTIVE_COLOR: Record<AudioWavesTone, string> = {
  default: "bg-foreground/85",
  signal: "bg-signal",
  emerald: "bg-success",
  obsidian: "bg-white/92",
};

export const WAVE_BAR_IDLE_COLOR: Record<AudioWavesTone, string> = {
  default: "bg-muted-foreground/30",
  signal: "bg-signal/25",
  emerald: "bg-success/25",
  obsidian: "bg-white/20",
};

export const WAVE_DOT_INDICATOR: Record<AudioWavesTone, string> = {
  default: "bg-foreground/80",
  signal: "bg-signal",
  emerald: "bg-success",
  obsidian: "bg-white/85",
};

export const WAVE_SIZE_CLASS: Record<AudioWavesSize, { box: string; barHeight: string }> = {
  sm: { box: "h-5 gap-[2.5px]", barHeight: "h-4" },
  md: { box: "h-7 gap-[3px]", barHeight: "h-6" },
  lg: { box: "h-9 gap-1", barHeight: "h-8" },
};
