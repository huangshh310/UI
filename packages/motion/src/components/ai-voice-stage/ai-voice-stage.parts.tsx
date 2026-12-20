"use client";

/**
 * AiVoiceStage 内部展示与控制子部件：顶栏、居中实时字幕流、悬浮通话控制岛与结束卡。
 */
import { cn } from "@matt-ui/utils";
import { Captions, Mic, MicOff, PhoneOff, RotateCcw } from "lucide-react";
import type { CSSProperties, ReactNode } from "react";
import type { AiOrbState } from "../ai-orb/index.js";
import type { AiVoiceSpeaker, AiVoiceStageLabels } from "./ai-voice-stage.types.js";
import {
  VOICE_DOCK_BTN,
  VOICE_FOCUS_RING,
  VOICE_LIVE_DOT,
  VOICE_STAGE_SURFACE,
} from "./ai-voice-stage.variants.js";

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

export interface VoiceControlsProps {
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

export const VoiceControls = (p: VoiceControlsProps) => {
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

export interface StageHeaderProps {
  assistantName: string;
  model?: string;
  duration?: string;
  state: AiOrbState;
  obsidian: boolean;
  labels: AiVoiceStageLabels;
}

export const StageHeader = ({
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

export const EndedCard = ({ obsidian, labels, onReconnect, className, style }: EndedCardProps) => (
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

export const StageCaption = ({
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
