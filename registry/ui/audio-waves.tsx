// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * AudioWaves：极简实时语音声波听写条与悬浮胶囊。
 * 声波律动全部采用 GPU 合成 transform（scaleY / scale），零 layout 重排。
 */

import { cn } from "@/lib/utils";
import { Mic, Pause } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { type CSSProperties, useMemo, useState } from "react";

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
export type AudioWavesVariant = "bars" | "mirror" | "dots";
export type AudioWavesSize = "sm" | "md" | "lg";
export type AudioWavesTone = "default" | "signal" | "emerald" | "obsidian";

/** 组件内部生成的文案；含变量的文案为函数 */
export interface AudioWavesLabels {
  /** 激活态的状态文字 */
  listening: string;
  /** 暂停态的状态文字 */
  paused: string;
  /** 暂停态麦克风按钮的无障碍名称 */
  start: string;
  /** 激活态麦克风按钮的无障碍名称 */
  pause: string;
  /** 转写字幕的包裹格式，例如加引号 */
  transcript: (text: string) => string;
}

export interface AudioWavesProps {
  /** 受控激活态 */
  active?: boolean;
  /** 非受控初始激活态 */
  defaultActive?: boolean;
  /** 状态切换回调 */
  onActiveChange?: (active: boolean) => void;
  /** 波形样式：对称镜像（mirror）、底边对齐音柱（bars）或律动点阵（dots） */
  variant?: AudioWavesVariant;
  /** 尺寸规格 */
  size?: AudioWavesSize;
  /** 色彩风格 */
  tone?: AudioWavesTone;
  /** 紧凑胶囊模式（隐藏多余装饰边距，适合嵌入输入框） */
  compact?: boolean;
  /** 音柱数量 */
  bars?: number;
  /** 当前状态的显式文案，优先于 labels 中的 listening / paused */
  label?: string;
  /** 覆盖组件内部文案 */
  labels?: Partial<AudioWavesLabels>;
  /** 时长读数（如 "00:14"），未提供时不展示 */
  duration?: string;
  /** 可选实时语音转写字幕预览 */
  transcript?: string;
  /** 可选识别语种徽章 */
  locale?: string;
  /** 自定义类名 */
  className?: string;
  /** 根节点内联样式 */
  style?: CSSProperties;
}
interface WaveBarsProps {
  count: number;
  isActive: boolean;
  variant: AudioWavesVariant;
  size: AudioWavesSize;
  tone: AudioWavesTone;
  reduced: boolean | null;
}

const barAnimation = (isDots: boolean, peak: number, active: boolean) => {
  if (!active) return isDots ? { scale: 0.72, opacity: 0.35 } : { scaleY: 0.18, opacity: 0.35 };
  if (isDots) {
    return { scale: [0.7, 1.24, 0.8, 1.08, 0.7], opacity: [0.45, 0.95, 0.6, 0.9, 0.45] };
  }
  const midLow = Math.max(0.24, Number((peak * 0.42).toFixed(2)));
  const midHigh = Math.max(0.32, Number((peak * 0.78).toFixed(2)));
  return { scaleY: [0.18, peak, midLow, midHigh, 0.18], opacity: [0.55, 1, 0.72, 0.92, 0.55] };
};

const WaveBars = ({ count, isActive, variant, size, tone, reduced }: WaveBarsProps) => {
  const cfg = WAVE_SIZE_CLASS[size];
  const color = isActive ? WAVE_BAR_ACTIVE_COLOR[tone] : WAVE_BAR_IDLE_COLOR[tone];
  const isDots = variant === "dots";
  const animateNow = isActive && !reduced;
  const originClass = variant === "bars" ? "origin-bottom" : "origin-center";

  return (
    <div
      aria-hidden="true"
      data-slot="audio-waves-bars"
      className={cn(
        "flex shrink-0 px-0.5",
        cfg.box,
        variant === "bars" ? "items-end" : "items-center",
      )}
    >
      {Array.from({ length: count }, (_, idx) => {
        const peak = WAVE_BAR_ENVELOPE[idx % WAVE_BAR_ENVELOPE.length] ?? 0.6;
        return (
          <motion.span
            key={idx}
            animate={barAnimation(isDots, peak, animateNow)}
            transition={
              animateNow
                ? {
                    duration: 0.88 + (idx % 3) * 0.12,
                    repeat: Number.POSITIVE_INFINITY,
                    delay: idx * 0.045,
                    ease: "easeInOut",
                  }
                : { duration: reduced ? 0 : 0.2 }
            }
            className={cn(
              "rounded-full will-change-transform",
              isDots ? "size-1.5" : cn("w-[2.5px]", cfg.barHeight, originClass),
              color,
            )}
          />
        );
      })}
    </div>
  );
};

interface MicTriggerProps {
  isActive: boolean;
  obsidian: boolean;
  compact: boolean;
  labels: AudioWavesLabels;
  onToggle: () => void;
}

const MicTrigger = ({ isActive, obsidian, compact, labels, onToggle }: MicTriggerProps) => {
  const activeStyle = obsidian
    ? "border-white/20 bg-white text-neutral-950 hover:bg-neutral-200"
    : "border-foreground bg-foreground text-background hover:opacity-90";
  const idleStyle = obsidian
    ? "border-white/12 bg-white/[0.06] text-neutral-200 hover:bg-white/[0.12]"
    : "border-border bg-muted/70 text-foreground hover:bg-accent/70 dark:border-white/12 dark:bg-white/[0.05]";

  return (
    <button
      type="button"
      aria-label={isActive ? labels.pause : labels.start}
      aria-pressed={isActive}
      data-slot="audio-waves-trigger"
      onClick={onToggle}
      className={cn(
        "inline-flex shrink-0 cursor-pointer items-center justify-center rounded-full border border-solid transition-colors active:scale-95",
        compact ? "size-7" : "size-8",
        isActive ? activeStyle : idleStyle,
        WAVE_FOCUS_RING,
      )}
    >
      {isActive ? (
        <Pause aria-hidden="true" className="size-3.5" />
      ) : (
        <Mic aria-hidden="true" className="size-3.5" />
      )}
    </button>
  );
};

interface MetaProps {
  isActive: boolean;
  tone: AudioWavesTone;
  label: string;
  locale?: string;
  duration?: string;
}

const WaveStatusMeta = ({ isActive, tone, label, locale, duration }: MetaProps) => {
  const obsidian = tone === "obsidian";
  const sub = obsidian ? "text-neutral-400" : "text-muted-foreground";
  return (
    <div
      data-slot="audio-waves-meta"
      className="flex min-w-0 flex-1 flex-wrap items-center justify-between gap-x-3 gap-y-1 text-xs"
    >
      <span className="inline-flex min-w-0 items-center gap-1.5 font-medium">
        <span
          aria-hidden="true"
          className={cn(
            "size-1.5 shrink-0 rounded-full transition-colors",
            isActive ? WAVE_DOT_INDICATOR[tone] : "bg-muted-foreground/40",
          )}
        />
        <span
          className={cn("whitespace-nowrap", obsidian ? "text-neutral-100" : "text-foreground")}
        >
          {label}
        </span>
      </span>
      <span
        className={cn("flex shrink-0 items-center gap-1.5 font-mono text-[11px] tabular-nums", sub)}
      >
        {locale && <span>{locale}</span>}
        {locale && duration && (
          <span aria-hidden="true" className="opacity-45">
            ·
          </span>
        )}
        {duration && <span>{duration}</span>}
      </span>
    </div>
  );
};

const TranscriptBox = ({ text, obsidian }: { text: string; obsidian: boolean }) => (
  <p
    data-slot="audio-waves-transcript"
    className={cn(
      "m-0 rounded-xl border border-solid px-3.5 py-2.5 text-[12.5px] leading-relaxed",
      obsidian
        ? "border-white/[0.08] bg-white/[0.04] text-neutral-300"
        : "border-border/70 bg-muted/35 text-foreground/85 dark:border-white/[0.08] dark:bg-white/[0.04]",
    )}
  >
    {text}
  </p>
);

const resolveWaveConfig = (props: AudioWavesProps) => ({
  variant: props.variant ?? "mirror",
  size: props.size ?? "md",
  tone: props.tone ?? "default",
  compact: props.compact ?? false,
  bars: props.bars ?? 14,
});

interface WaveShellProps {
  cfg: ReturnType<typeof resolveWaveConfig>;
  isActive: boolean;
  reduced: boolean | null;
  labels: AudioWavesLabels;
  label: string;
  locale?: string;
  duration?: string;
  transcript?: string;
  className?: string;
  style?: CSSProperties;
  onToggle: () => void;
}

const WaveShell = (p: WaveShellProps) => {
  const obsidian = p.cfg.tone === "obsidian";
  return (
    <div
      data-slot="audio-waves"
      data-active={p.isActive ? "true" : "false"}
      data-variant={p.cfg.variant}
      data-tone={p.cfg.tone}
      style={p.style}
      className={cn(
        "inline-flex flex-col border border-solid",
        p.cfg.compact ? "gap-1.5 rounded-full px-3 py-1.5" : "gap-3 rounded-2xl px-4 py-3.5",
        WAVE_SHELL_TONE[p.cfg.tone],
        p.className,
      )}
    >
      <div className="flex w-full items-center gap-3">
        <MicTrigger
          isActive={p.isActive}
          obsidian={obsidian}
          compact={p.cfg.compact}
          labels={p.labels}
          onToggle={p.onToggle}
        />
        <WaveBars
          count={p.cfg.bars}
          isActive={p.isActive}
          variant={p.cfg.variant}
          size={p.cfg.compact ? "sm" : p.cfg.size}
          tone={p.cfg.tone}
          reduced={p.reduced}
        />
        <WaveStatusMeta
          isActive={p.isActive}
          tone={p.cfg.tone}
          label={p.label}
          locale={p.locale}
          duration={p.duration}
        />
      </div>
      {p.transcript && !p.cfg.compact && (
        <TranscriptBox text={p.labels.transcript(p.transcript)} obsidian={obsidian} />
      )}
    </div>
  );
};

export const AudioWaves = (props: AudioWavesProps) => {
  const cfg = resolveWaveConfig(props);
  const reduced = useReducedMotion();
  const labels = useMemo(
    () => ({ ...DEFAULT_AUDIO_WAVES_LABELS, ...props.labels }),
    [props.labels],
  );
  const [internalActive, setInternalActive] = useState(props.defaultActive ?? true);
  const isActive = props.active ?? internalActive;

  const toggle = () => {
    const next = !isActive;
    if (props.active === undefined) setInternalActive(next);
    props.onActiveChange?.(next);
  };

  return (
    <WaveShell
      cfg={cfg}
      isActive={isActive}
      reduced={reduced}
      labels={labels}
      label={props.label ?? (isActive ? labels.listening : labels.paused)}
      locale={props.locale}
      duration={props.duration}
      transcript={props.transcript}
      className={props.className}
      style={props.style}
      onToggle={toggle}
    />
  );
};
