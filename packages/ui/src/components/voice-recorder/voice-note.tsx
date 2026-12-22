"use client";

/**
 * VoiceNote：带 38×7 点阵波形拖拽进度条、滚动数字时间戳、倍速循环（1× / 1.5× / 2×）
 * 与逐词同步折叠逐字稿的语音笔记播放器。支持真实音频 src 或内部时钟驱动与命令式句柄。
 */
import { cn } from "@matt-ui/utils";
import { ChevronDown, Pause, Play } from "lucide-react";
import { useId, useMemo, useRef, type RefObject } from "react";
import {
  useVoiceNoteHandle,
  useVoiceNoteState,
  type VoiceNoteController,
} from "./voice-note.hooks.js";
import { DEFAULT_VOICE_NOTE_LABELS, vnFormatTime, vnResolvePeaks } from "./voice-note.model.js";
import {
  VoiceNoteRollingText,
  VoiceNoteTranscript,
  VoiceNoteWaveform,
} from "./voice-note.parts.js";
import type { VoiceNoteLabels, VoiceNoteProps, VoiceNoteWord } from "./voice-note.types.js";
import {
  vnCard,
  vnPlayBtn,
  vnSpeedBtn,
  vnSubRow,
  vnTimestamp,
  vnTopRow,
  vnTranscriptBtn,
} from "./voice-note.variants.js";

const EMPTY_WORDS: readonly VoiceNoteWord[] = [];

function nativeVnDivProps(props: VoiceNoteProps) {
  const {
    words: _words,
    duration: _duration,
    src: _src,
    peaks: _peaks,
    data: _data,
    rates: _rates,
    defaultTranscript: _defaultTranscript,
    transcriptOpen: _transcriptOpen,
    onTranscriptOpenChange: _onTranscriptOpenChange,
    currentTime: _currentTime,
    defaultTime: _defaultTime,
    onTimeChange: _onTimeChange,
    playing: _playing,
    onPlayingChange: _onPlayingChange,
    rate: _rate,
    defaultRate: _defaultRate,
    onRateChange: _onRateChange,
    onEnded: _onEnded,
    handleRef: _handleRef,
    disabled: _disabled,
    labels: _labels,
    className: _className,
    ...rest
  } = props;
  return rest;
}

function VoiceNoteTopRow({
  ctrl,
  peaks,
  duration,
  disabled,
  labels,
}: {
  ctrl: VoiceNoteController;
  peaks: readonly number[];
  duration: number;
  disabled: boolean;
  labels: VoiceNoteLabels;
}) {
  return (
    <div className={vnTopRow}>
      <button
        type="button"
        disabled={disabled}
        aria-label={ctrl.playing ? labels.pause : labels.play}
        className={vnPlayBtn}
        onClick={ctrl.togglePlay}
      >
        {ctrl.playing ? (
          <Pause className="h-[15px] w-[15px] fill-current" aria-hidden="true" />
        ) : (
          <Play className="h-[15px] w-[15px] translate-x-[1px] fill-current" aria-hidden="true" />
        )}
      </button>
      <VoiceNoteWaveform
        peaks={peaks}
        time={ctrl.time}
        duration={duration}
        disabled={disabled}
        ariaLabel={labels.position}
        onSeek={ctrl.seek}
      />
      <div data-slot="voice-note-timestamp" className={vnTimestamp}>
        <VoiceNoteRollingText text={vnFormatTime(ctrl.time)} className="text-foreground" />
        <span className="ml-1 inline-flex h-[1.2em] items-center whitespace-nowrap leading-[1.2em] text-muted-foreground">
          / {vnFormatTime(duration)}
        </span>
      </div>
    </div>
  );
}

function VoiceNoteSubRow({
  ctrl,
  hasWords,
  disabled,
  transcriptId,
  labels,
}: {
  ctrl: VoiceNoteController;
  hasWords: boolean;
  disabled: boolean;
  transcriptId: string;
  labels: VoiceNoteLabels;
}) {
  return (
    <div className={vnSubRow}>
      <button
        type="button"
        disabled={disabled}
        aria-label={labels.speedAria(ctrl.rate)}
        className={vnSpeedBtn}
        onClick={ctrl.cycleSpeed}
      >
        <VoiceNoteRollingText text={`${ctrl.rate}×`} />
      </button>
      {hasWords && (
        <button
          type="button"
          disabled={disabled}
          aria-expanded={ctrl.transcriptOpen}
          aria-controls={transcriptId}
          className={vnTranscriptBtn}
          onClick={() => ctrl.setTranscriptOpen(!ctrl.transcriptOpen)}
        >
          <span>{labels.transcript}</span>
          <ChevronDown
            aria-hidden="true"
            className={cn(
              "h-3 w-3 transition-transform duration-(--ui-duration-fast) motion-reduce:transition-none",
              ctrl.transcriptOpen && "rotate-180",
            )}
          />
        </button>
      )}
    </div>
  );
}

function VoiceNoteAudio({
  audioRef,
  src,
  onSeek,
  onEnded,
}: {
  audioRef: RefObject<HTMLAudioElement | null>;
  src?: string;
  onSeek: (t: number) => void;
  onEnded: () => void;
}) {
  if (!src) return null;
  return (
    <audio
      ref={audioRef}
      src={src}
      preload="metadata"
      onTimeUpdate={(e) => onSeek(e.currentTarget.currentTime)}
      onEnded={onEnded}
    >
      <track kind="captions" />
    </audio>
  );
}

const EMPTY_DATA = { words: EMPTY_WORDS, duration: 0, src: undefined, peaks: undefined };

function resolveVoiceNoteInput(props: VoiceNoteProps) {
  const base = props.data ?? EMPTY_DATA;
  return {
    words: props.words ?? base.words,
    duration: Math.max(0, props.duration ?? base.duration),
    src: props.src ?? base.src,
    rawPeaks: props.peaks ?? base.peaks,
    disabled: Boolean(props.disabled),
  };
}

export function VoiceNote(props: VoiceNoteProps) {
  const { words, duration, src, rawPeaks, disabled } = resolveVoiceNoteInput(props);
  const labels = useMemo(() => ({ ...DEFAULT_VOICE_NOTE_LABELS, ...props.labels }), [props.labels]);
  const peaks = useMemo(
    () => vnResolvePeaks(rawPeaks, words, duration),
    [duration, rawPeaks, words],
  );
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const transcriptId = useId();
  const ctrl = useVoiceNoteState(props, duration, src, audioRef);
  useVoiceNoteHandle(props.handleRef, ctrl);

  const onAudioEnd = () => {
    ctrl.pause();
    props.onEnded?.();
  };

  return (
    <div
      data-slot="voice-note"
      data-playing={ctrl.playing ? "true" : undefined}
      className={cn(vnCard, props.className)}
      {...nativeVnDivProps(props)}
    >
      <VoiceNoteAudio audioRef={audioRef} src={src} onSeek={ctrl.seek} onEnded={onAudioEnd} />
      <VoiceNoteTopRow
        ctrl={ctrl}
        peaks={peaks}
        duration={duration}
        disabled={disabled}
        labels={labels}
      />
      <VoiceNoteSubRow
        ctrl={ctrl}
        hasWords={words.length > 0}
        disabled={disabled}
        transcriptId={transcriptId}
        labels={labels}
      />
      {words.length > 0 && (
        <VoiceNoteTranscript
          id={transcriptId}
          open={ctrl.transcriptOpen}
          words={words}
          time={ctrl.time}
          ariaLabel={labels.transcriptRegion}
        />
      )}
    </div>
  );
}
