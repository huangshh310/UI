// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * AiVoiceStage：全模态实时语音交互舞台，
 * 融合光学流体状态球、1px 发丝声纹涟漪、微声波指示条、居中实时字幕流与悬浮通话控制岛。
 * 语音状态、静音、字幕显隐与会话结束均支持受控与非受控；结束与重连只在提供回调时渲染入口。
 */

import { AiOrb, type AiOrbState, type AiOrbVariant } from "@/components/ui/ai-orb";
import { cn } from "@/lib/utils";
import { Captions, Mic, MicOff, PhoneOff, RotateCcw } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { type CSSProperties, type ReactNode, useMemo, useState } from "react";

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
export type AiVoiceStageVariant = "card" | "obsidian" | "compact";

export type AiVoiceSpeaker = "assistant" | "user";

/** 组件内部生成的全部文案 */
export interface AiVoiceStageLabels {
  /** 未提供 assistantName 时的标题 */
  assistant: string;
  /** 四种语音状态下舞台中央的状态文字，同时作为状态球的无障碍名称 */
  idle: string;
  listening: string;
  thinking: string;
  speaking: string;
  /** 顶栏状态徽标：通话中 / 暂停 */
  live: string;
  paused: string;
  /** 静音按钮的无障碍名称 */
  mute: string;
  unmute: string;
  /** 字幕开关的无障碍名称 */
  showCaption: string;
  hideCaption: string;
  /** 结束会话按钮的无障碍名称 */
  end: string;
  /** 结束卡标题与说明 */
  ended: string;
  endedDescription: string;
  /** 结束卡的重新连线按钮 */
  reconnect: string;
  /** 字幕发言者徽标 */
  speakerUser: string;
  speakerAssistant: string;
}

export interface AiVoiceStageProps {
  /** 受控语音交互状态 */
  state?: AiOrbState;
  /** 非受控初始语音交互状态 */
  defaultState?: AiOrbState;
  /** 语音交互状态变化回调（静音 / 取消静音时触发） */
  onStateChange?: (state: AiOrbState) => void;
  /** 受控静音状态 */
  muted?: boolean;
  /** 非受控初始静音状态 */
  defaultMuted?: boolean;
  /** 静音状态变化回调 */
  onMutedChange?: (muted: boolean) => void;
  /** 受控字幕显示状态 */
  captionVisible?: boolean;
  /** 非受控初始字幕显示状态 */
  defaultCaptionVisible?: boolean;
  /** 字幕显示状态变化回调 */
  onCaptionVisibleChange?: (visible: boolean) => void;
  /** 受控会话结束状态 */
  ended?: boolean;
  /** 非受控初始会话结束状态 */
  defaultEnded?: boolean;
  /** 会话结束状态变化回调 */
  onEndedChange?: (ended: boolean) => void;
  /** 结束会话；提供时渲染结束按钮 */
  onEndSession?: () => void;
  /** 重新连线；提供时结束卡渲染重新连线按钮 */
  onReconnect?: () => void;
  /** 舞台表面风格：标准卡片（card）、沉浸曜石暗色（obsidian）或紧凑横排（compact） */
  variant?: AiVoiceStageVariant;
  /** 内部状态球形态 */
  orbVariant?: AiOrbVariant;
  /** 助手名称或场景标题，默认取 labels.assistant */
  assistantName?: string;
  /** 模型或通道标识（如 "Realtime · 16kHz"） */
  model?: string;
  /** 通话时长读数（如 "01:24"），未提供时不展示 */
  duration?: string;
  /** 实时字幕文本，未提供时不渲染字幕区 */
  caption?: string;
  /** 当前字幕发言者 */
  speaker?: AiVoiceSpeaker;
  /** 覆盖组件内部文案 */
  labels?: Partial<AiVoiceStageLabels>;
  /** 自定义类名 */
  className?: string;
  /** 根节点内联样式 */
  style?: CSSProperties;
}
interface CircleActionProps {
  label: string;
  pressed?: boolean;
  toneClass: string;
  onClick: () => void;
  children: ReactNode;
}

const CircleAction = ({ label, pressed, toneClass, onClick, children }: CircleActionProps) => (
  <button
    type="button"
    aria-label={label}
    aria-pressed={pressed}
    onClick={onClick}
    className={cn(VOICE_DOCK_BTN, toneClass)}
  >
    {children}
  </button>
);

const dockTones = (obsidian: boolean) => ({
  wrap: obsidian
    ? "border-white/12 bg-white/[0.06] shadow-[0_12px_28px_-12px_rgba(0,0,0,0.75)]"
    : "border-border/85 bg-background/85 shadow-[0_8px_24px_-12px_rgba(15,23,42,0.18)] dark:border-white/12 dark:bg-neutral-900/80",
  neutral: obsidian
    ? "border-white/12 bg-white/[0.06] text-neutral-100 hover:bg-white/[0.14]"
    : "border-border/85 bg-card text-foreground shadow-2xs hover:bg-accent/70 dark:border-white/12 dark:bg-white/[0.06] dark:hover:bg-white/[0.12]",
  muted: obsidian
    ? "border-white/30 bg-neutral-100 text-neutral-950 hover:bg-white"
    : "border-foreground bg-foreground text-background hover:opacity-90",
  captionOff: obsidian
    ? "border-white/8 bg-transparent text-neutral-400 hover:bg-white/[0.08] hover:text-neutral-100"
    : "border-border/60 bg-transparent text-muted-foreground hover:bg-card hover:text-foreground dark:border-white/10",
  end: obsidian
    ? "border-red-400/25 bg-red-500/18 text-red-400 hover:border-red-500 hover:bg-red-500 hover:text-white"
    : "border-red-500/25 bg-red-500/12 text-red-700 hover:border-red-600 hover:bg-red-600 hover:text-white dark:border-red-400/25 dark:bg-red-500/18 dark:text-red-400 dark:hover:border-red-500 dark:hover:bg-red-500 dark:hover:text-white",
});

interface VoiceControlsProps {
  muted: boolean;
  captionVisible: boolean;
  /** 是否有字幕可切换；无字幕时不渲染字幕开关 */
  hasCaption: boolean;
  obsidian: boolean;
  labels: AiVoiceStageLabels;
  onToggleMute: () => void;
  onToggleCaption: () => void;
  /** 未提供时不渲染结束按钮 */
  onEnd?: () => void;
}

const VoiceControls = (p: VoiceControlsProps) => {
  const t = dockTones(p.obsidian);
  return (
    <div
      data-slot="ai-voice-stage-controls"
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-full border border-solid p-1.5 backdrop-blur-md",
        t.wrap,
      )}
    >
      <CircleAction
        label={p.muted ? p.labels.unmute : p.labels.mute}
        pressed={p.muted}
        toneClass={p.muted ? t.muted : t.neutral}
        onClick={p.onToggleMute}
      >
        {p.muted ? <MicOff className="size-4" /> : <Mic className="size-4" />}
      </CircleAction>
      {p.hasCaption && (
        <CircleAction
          label={p.captionVisible ? p.labels.hideCaption : p.labels.showCaption}
          pressed={p.captionVisible}
          toneClass={p.captionVisible ? t.neutral : t.captionOff}
          onClick={p.onToggleCaption}
        >
          <Captions className="size-4" />
        </CircleAction>
      )}
      {p.onEnd && (
        <CircleAction label={p.labels.end} toneClass={t.end} onClick={p.onEnd}>
          <PhoneOff className="size-4" />
        </CircleAction>
      )}
    </div>
  );
};

interface StageHeaderProps {
  assistantName: string;
  model?: string;
  duration?: string;
  state: AiOrbState;
  obsidian: boolean;
  labels: AiVoiceStageLabels;
}

const StageHeader = ({
  assistantName,
  model,
  duration,
  state,
  obsidian,
  labels,
}: StageHeaderProps) => {
  const sub = obsidian ? "text-neutral-300" : "text-muted-foreground";
  return (
    <div
      data-slot="ai-voice-stage-header"
      className="relative flex w-full items-center justify-between gap-3 text-xs"
    >
      <div className="flex min-w-0 items-center gap-2.5">
        <span
          className={cn(
            "truncate text-[13px] font-semibold tracking-tight",
            obsidian ? "text-neutral-100" : "text-foreground",
          )}
        >
          {assistantName}
        </span>
        {model && (
          <span
            className={cn(
              "truncate rounded-full border border-solid px-2 py-0.5 font-mono text-[10px]",
              obsidian
                ? "border-white/10 bg-white/[0.05] text-neutral-300"
                : "border-border/75 bg-muted/55 text-muted-foreground dark:border-white/10 dark:bg-white/[0.04]",
            )}
          >
            {model}
          </span>
        )}
      </div>
      <div className="flex shrink-0 items-center gap-2.5">
        <span
          className={cn("inline-flex items-center gap-1.5 font-mono text-[11px] font-medium", sub)}
        >
          <span aria-hidden="true" className={cn("size-1.5 rounded-full", VOICE_LIVE_DOT[state])} />
          <span>{state === "idle" ? labels.paused : labels.live}</span>
        </span>
        {duration && (
          <span className={cn("font-mono text-[11px] tabular-nums", sub)}>{duration}</span>
        )}
      </div>
    </div>
  );
};

interface EndedCardProps {
  obsidian: boolean;
  labels: AiVoiceStageLabels;
  /** 未提供时不渲染重新连线按钮 */
  onReconnect?: () => void;
  className?: string;
  style?: CSSProperties;
}

const EndedCard = ({ obsidian, labels, onReconnect, className, style }: EndedCardProps) => (
  <div
    data-slot="ai-voice-stage"
    data-state="ended"
    style={style}
    className={cn(
      "flex w-full max-w-xl flex-col items-center justify-center gap-3 border border-solid px-8 py-12 text-center",
      obsidian ? VOICE_STAGE_SURFACE.obsidian : VOICE_STAGE_SURFACE.card,
      className,
    )}
  >
    <p
      className={cn(
        "m-0 text-sm font-semibold tracking-tight",
        obsidian ? "text-neutral-100" : "text-foreground",
      )}
    >
      {labels.ended}
    </p>
    {labels.endedDescription && (
      <p
        className={cn(
          "m-0 text-xs leading-relaxed",
          obsidian ? "text-neutral-300" : "text-muted-foreground",
        )}
      >
        {labels.endedDescription}
      </p>
    )}
    {onReconnect && (
      <button
        type="button"
        onClick={onReconnect}
        className={cn(
          "mt-1.5 inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border border-solid border-transparent px-4 font-sans text-xs font-medium transition-opacity hover:opacity-90",
          obsidian ? "bg-neutral-100 text-neutral-950" : "bg-foreground text-background",
          VOICE_FOCUS_RING,
        )}
      >
        <RotateCcw aria-hidden="true" className="size-3.5" />
        <span>{labels.reconnect}</span>
      </button>
    )}
  </div>
);

const StageCaption = ({
  caption,
  speaker,
  obsidian,
  labels,
}: {
  caption: string;
  speaker: AiVoiceSpeaker;
  obsidian: boolean;
  labels: AiVoiceStageLabels;
}) => (
  <div
    data-slot="ai-voice-stage-caption"
    className={cn(
      "relative flex w-full max-w-md flex-col items-center gap-2 border-t border-solid px-2 pt-4 pb-1 text-center",
      obsidian ? "border-white/10" : "border-border/65 dark:border-white/10",
    )}
  >
    <span
      className={cn(
        "inline-flex items-center rounded-full border border-solid px-2 py-0.5 font-mono text-[10px] font-semibold tracking-wide",
        obsidian
          ? "border-white/12 bg-white/[0.08] text-neutral-100"
          : "border-border/80 bg-muted/75 text-foreground dark:border-white/12 dark:bg-white/[0.06]",
      )}
    >
      {speaker === "user" ? labels.speakerUser : labels.speakerAssistant}
    </span>
    <p
      className={cn(
        "m-0 text-sm leading-relaxed font-normal",
        obsidian ? "text-neutral-200" : "text-foreground/90",
      )}
    >
      {caption}
    </p>
  </div>
);
const WAVE_BAR_PEAKS = [0.42, 0.95, 0.65, 1, 0.48] as const;

const AcousticRipples = ({ state, reduced }: { state: AiOrbState; reduced: boolean | null }) => {
  const radiating = !reduced && (state === "listening" || state === "speaking");
  const period = state === "speaking" ? 2.1 : 2.8;
  const ringBorder = VOICE_RIPPLE_BORDER[state];

  return (
    <>
      {[0, 1].map((idx) => (
        <motion.span
          key={idx}
          aria-hidden="true"
          animate={
            radiating
              ? { scale: [1, 1.72], opacity: [0.42, 0] }
              : { scale: idx === 0 ? 1.22 : 1.44, opacity: idx === 0 ? 0.24 : 0.12 }
          }
          transition={
            radiating
              ? {
                  duration: period,
                  repeat: Number.POSITIVE_INFINITY,
                  delay: idx * (period / 2),
                  ease: "easeOut",
                }
              : { duration: 0.5 }
          }
          className={cn(
            "pointer-events-none absolute inset-0 rounded-full border border-solid",
            ringBorder,
          )}
        />
      ))}
    </>
  );
};

const MicroWaveBars = ({
  state,
  obsidian,
  reduced,
}: {
  state: AiOrbState;
  obsidian: boolean;
  reduced: boolean | null;
}) => {
  const active = !reduced && (state === "listening" || state === "speaking");
  const thinking = !reduced && state === "thinking";
  const speed = state === "speaking" ? 0.72 : 1.05;

  return (
    <span aria-hidden="true" className="inline-flex h-3 items-center gap-[2.5px]">
      {WAVE_BAR_PEAKS.map((peak, idx) => (
        <motion.span
          key={idx}
          animate={
            active
              ? { scaleY: [0.28, peak, 0.34, Math.max(0.45, peak * 0.75), 0.28] }
              : thinking
                ? { scaleY: [0.3, 0.55, 0.3] }
                : { scaleY: 0.28 }
          }
          transition={
            active || thinking
              ? {
                  duration: active ? speed : 1.8,
                  repeat: Number.POSITIVE_INFINITY,
                  delay: idx * 0.1,
                  ease: "easeInOut",
                }
              : { duration: reduced ? 0 : 0.2 }
          }
          className={cn(
            "h-3 w-[2px] origin-center rounded-full",
            obsidian ? "bg-neutral-300/80" : "bg-foreground/55",
          )}
        />
      ))}
    </span>
  );
};

const OrbStageCenter = ({
  state,
  orbVariant,
  compact,
  obsidian,
  labels,
}: {
  state: AiOrbState;
  orbVariant: AiOrbVariant;
  compact: boolean;
  obsidian: boolean;
  labels: AiVoiceStageLabels;
}) => {
  const reduced = useReducedMotion();

  return (
    <div
      data-slot="ai-voice-stage-center"
      className={cn(
        "relative flex items-center justify-center",
        compact ? "w-full justify-between gap-4 py-1" : "flex-col gap-6 pt-6 pb-2",
      )}
    >
      <div className="relative flex items-center justify-center">
        {!compact && <AcousticRipples state={state} reduced={reduced} />}
        <AiOrb state={state} variant={orbVariant} size={compact ? "md" : "xl"} labels={labels} />
      </div>
      <div className={cn("flex items-center gap-2.5", compact && "flex-1 justify-start")}>
        <MicroWaveBars state={state} obsidian={obsidian} reduced={reduced} />
        <p
          data-slot="ai-voice-stage-status"
          className={cn(
            "m-0 text-[13px] font-medium tracking-tight",
            obsidian ? "text-neutral-100" : "text-foreground",
          )}
        >
          {labels[state]}
        </p>
      </div>
    </div>
  );
};
/** 受控优先、非受控回退的状态：受控时只回调，由使用者决定是否更新 */
function useControlled<T>(value: T | undefined, defaultValue: T, onChange?: (next: T) => void) {
  const [inner, setInner] = useState(defaultValue);
  const set = (next: T) => {
    if (value === undefined) setInner(next);
    onChange?.(next);
  };
  return [value ?? inner, set] as const;
}

const useVoiceStage = (props: AiVoiceStageProps) => {
  const [state, setState] = useControlled(
    props.state,
    props.defaultState ?? "listening",
    props.onStateChange,
  );
  const [muted, setMuted] = useControlled(
    props.muted,
    props.defaultMuted ?? false,
    props.onMutedChange,
  );
  const [captionVisible, setCaptionVisible] = useControlled(
    props.captionVisible,
    props.defaultCaptionVisible ?? true,
    props.onCaptionVisibleChange,
  );
  const [ended, setEnded] = useControlled(
    props.ended,
    props.defaultEnded ?? false,
    props.onEndedChange,
  );

  const toggleMute = () => {
    setMuted(!muted);
    setState(muted ? "listening" : "idle");
  };
  const { onEndSession, onReconnect } = props;
  const end = onEndSession
    ? () => {
        setEnded(true);
        onEndSession();
      }
    : undefined;
  const reconnect = onReconnect
    ? () => {
        setEnded(false);
        setMuted(false);
        setState("listening");
        onReconnect();
      }
    : undefined;

  return { state, muted, captionVisible, ended, setCaptionVisible, toggleMute, end, reconnect };
};

interface StageBodyProps {
  variant: AiVoiceStageVariant;
  orbVariant: AiOrbVariant;
  assistantName: string;
  model?: string;
  duration?: string;
  state: AiOrbState;
  caption?: string;
  speaker: AiVoiceSpeaker;
  captionVisible: boolean;
  labels: AiVoiceStageLabels;
  controls: ReactNode;
  className?: string;
  style?: CSSProperties;
}

const StageAmbient = ({ state, obsidian }: { state: AiOrbState; obsidian: boolean }) => (
  <span
    aria-hidden="true"
    style={{ background: obsidian ? VOICE_AMBIENT_OBSIDIAN[state] : VOICE_AMBIENT_CARD[state] }}
    className="pointer-events-none absolute inset-0"
  />
);

const StageBody = (p: StageBodyProps) => {
  const obsidian = p.variant === "obsidian";
  const compact = p.variant === "compact";

  return (
    <div
      data-slot="ai-voice-stage"
      data-state={p.state}
      data-variant={p.variant}
      style={p.style}
      className={cn(
        "relative flex w-full max-w-xl flex-col items-center overflow-hidden border border-solid text-center",
        compact ? "gap-4 p-5" : "gap-6 px-7 py-6 sm:px-9 sm:py-7",
        VOICE_STAGE_SURFACE[p.variant],
        p.className,
      )}
    >
      {!compact && <StageAmbient state={p.state} obsidian={obsidian} />}
      <StageHeader
        assistantName={p.assistantName}
        model={p.model}
        duration={p.duration}
        state={p.state}
        obsidian={obsidian}
        labels={p.labels}
      />
      <OrbStageCenter
        state={p.state}
        orbVariant={p.orbVariant}
        compact={compact}
        obsidian={obsidian}
        labels={p.labels}
      />
      {p.caption && p.captionVisible && (
        <StageCaption
          caption={p.caption}
          speaker={p.speaker}
          obsidian={obsidian}
          labels={p.labels}
        />
      )}
      <div className="relative pt-1">{p.controls}</div>
    </div>
  );
};

export const AiVoiceStage = (props: AiVoiceStageProps) => {
  const variant = props.variant ?? "card";
  const obsidian = variant === "obsidian";
  const labels = useMemo(
    () => ({ ...DEFAULT_AI_VOICE_STAGE_LABELS, ...props.labels }),
    [props.labels],
  );
  const v = useVoiceStage(props);

  if (v.ended) {
    return (
      <EndedCard
        obsidian={obsidian}
        labels={labels}
        className={props.className}
        style={props.style}
        onReconnect={v.reconnect}
      />
    );
  }
  return (
    <StageBody
      variant={variant}
      orbVariant={props.orbVariant ?? "aurora"}
      assistantName={props.assistantName ?? labels.assistant}
      model={props.model}
      duration={props.duration}
      state={v.state}
      caption={props.caption}
      speaker={props.speaker ?? "assistant"}
      captionVisible={v.captionVisible}
      labels={labels}
      className={props.className}
      style={props.style}
      controls={
        <VoiceControls
          muted={v.muted}
          captionVisible={v.captionVisible}
          hasCaption={Boolean(props.caption)}
          obsidian={obsidian}
          labels={labels}
          onToggleMute={v.toggleMute}
          onToggleCaption={() => v.setCaptionVisible(!v.captionVisible)}
          onEnd={v.end}
        />
      }
    />
  );
};
