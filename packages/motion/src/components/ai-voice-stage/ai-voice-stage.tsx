"use client";

/**
 * AiVoiceStage：全模态实时语音交互舞台，
 * 融合光学流体状态球、1px 发丝声纹涟漪、微声波指示条、居中实时字幕流与悬浮通话控制岛。
 * 语音状态、静音、字幕显隐与会话结束均支持受控与非受控；结束与重连只在提供回调时渲染入口。
 */
import { cn } from "@matt-ui/utils";
import { useMemo, useState, type CSSProperties, type ReactNode } from "react";
import type { AiOrbState, AiOrbVariant } from "../ai-orb/index.js";
import { EndedCard, StageCaption, StageHeader, VoiceControls } from "./ai-voice-stage.parts.js";
import { OrbStageCenter } from "./ai-voice-stage.stage.js";
import type {
  AiVoiceSpeaker,
  AiVoiceStageLabels,
  AiVoiceStageProps,
  AiVoiceStageVariant,
} from "./ai-voice-stage.types.js";
import {
  DEFAULT_AI_VOICE_STAGE_LABELS,
  VOICE_AMBIENT_CARD,
  VOICE_AMBIENT_OBSIDIAN,
  VOICE_STAGE_SURFACE,
} from "./ai-voice-stage.variants.js";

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
