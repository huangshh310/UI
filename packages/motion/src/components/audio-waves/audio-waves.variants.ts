/**
 * AudioWaves 视觉变体映射表。
 */
import type { AudioWavesSize, AudioWavesTone } from "./audio-waves.types.js";

export const WAVE_FOCUS_RING =
  "outline-none focus-visible:border-ring focus-visible:ring-1 focus-visible:ring-ring focus-visible:ring-inset";

/** 自然语音包络曲线（用于纯 scaleY GPU 合成动画） */
export const WAVE_BAR_ENVELOPE = [
  0.26, 0.44, 0.68, 0.56, 0.88, 0.74, 1, 0.84, 0.92, 0.66, 0.76, 0.52, 0.38, 0.24,
] as const;

export const WAVE_SHELL_TONE: Record<AudioWavesTone, string> = {
  default:
    "border-border/85 bg-card text-card-foreground shadow-[0_10px_28px_-18px_rgba(15,23,42,0.16)] dark:border-white/10",
  signal:
    "border-sky-500/20 bg-card text-card-foreground shadow-[0_10px_28px_-18px_rgba(14,165,233,0.2)] dark:border-sky-400/20",
  emerald:
    "border-emerald-500/20 bg-card text-card-foreground shadow-[0_10px_28px_-18px_rgba(16,185,129,0.2)] dark:border-emerald-400/20",
  obsidian:
    "[color-scheme:dark] border-white/12 bg-neutral-950 text-neutral-50 shadow-[0_16px_40px_-20px_rgba(0,0,0,0.8)]",
};

export const WAVE_BAR_ACTIVE_COLOR: Record<AudioWavesTone, string> = {
  default: "bg-foreground/85",
  signal: "bg-sky-600 dark:bg-sky-400",
  emerald: "bg-emerald-600 dark:bg-emerald-400",
  obsidian: "bg-white/92",
};

export const WAVE_BAR_IDLE_COLOR: Record<AudioWavesTone, string> = {
  default: "bg-muted-foreground/30",
  signal: "bg-sky-500/25 dark:bg-sky-400/25",
  emerald: "bg-emerald-500/25 dark:bg-emerald-400/25",
  obsidian: "bg-white/20",
};

export const WAVE_DOT_INDICATOR: Record<AudioWavesTone, string> = {
  default: "bg-foreground/80",
  signal: "bg-sky-500 dark:bg-sky-400",
  emerald: "bg-emerald-600 dark:bg-emerald-400",
  obsidian: "bg-white/85",
};

export const WAVE_SIZE_CLASS: Record<AudioWavesSize, { box: string; barHeight: string }> = {
  sm: { box: "h-5 gap-[2.5px]", barHeight: "h-4" },
  md: { box: "h-7 gap-[3px]", barHeight: "h-6" },
  lg: { box: "h-9 gap-1", barHeight: "h-8" },
};
