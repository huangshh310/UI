/**
 * VoiceNote 的受控/非受控播放状态、时钟/音频同步与命令式句柄 Hook。
 */
import {
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
  type Ref,
  type RefObject,
} from "react";
import { VN_DEFAULT_RATES, vnClamp } from "./voice-note.model.js";
import type { VoiceNoteHandle, VoiceNoteProps } from "./voice-note.types.js";

function useVnField<T>(
  controlled: T | undefined,
  initial: T,
  onChange: ((value: T) => void) | undefined,
) {
  const [inner, setInner] = useState<T>(initial);
  const value = controlled !== undefined ? controlled : inner;
  const ref = useRef<T>(value);

  useEffect(() => {
    ref.current = value;
  }, [value]);

  const set = useCallback(
    (next: T) => {
      ref.current = next;
      if (controlled === undefined) setInner(next);
      onChange?.(next);
    },
    [controlled, onChange],
  );

  return { value, ref, set };
}

export interface VoiceNoteController {
  playing: boolean;
  time: number;
  rate: number;
  transcriptOpen: boolean;
  play: () => void;
  pause: () => void;
  togglePlay: () => void;
  seek: (seconds: number) => void;
  setSpeed: (rate: number) => void;
  cycleSpeed: () => void;
  setTranscriptOpen: (open: boolean) => void;
}

function useClockPlayback(
  active: boolean,
  duration: number,
  rateRef: RefObject<number>,
  timeRef: RefObject<number>,
  setTime: (seconds: number) => void,
  onComplete: () => void,
) {
  useEffect(() => {
    if (!active || duration <= 0) return;
    let frameId = 0;
    let lastTs = performance.now();
    let lastCommit = lastTs;
    let localTime = timeRef.current;

    const tick = (now: number) => {
      const dt = Math.min(0.25, (now - lastTs) / 1000);
      lastTs = now;
      localTime = Math.min(duration, localTime + dt * rateRef.current);
      if (localTime >= duration) {
        setTime(duration);
        onComplete();
        return;
      }
      if (now - lastCommit >= 50) {
        lastCommit = now;
        setTime(localTime);
      }
      frameId = requestAnimationFrame(tick);
    };

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [active, duration, onComplete, rateRef, setTime, timeRef]);
}

function useAudioSync(
  audioRef: RefObject<HTMLAudioElement | null>,
  src: string | undefined,
  playing: boolean,
  rate: number,
) {
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !src) return;
    audio.playbackRate = rate;
    if (playing) {
      void audio.play().catch(() => undefined);
    } else {
      audio.pause();
    }
  }, [audioRef, playing, rate, src]);
}

function useVoiceNoteActions(
  props: VoiceNoteProps,
  duration: number,
  src: string | undefined,
  audioRef: RefObject<HTMLAudioElement | null>,
  rates: readonly number[],
  fields: {
    play: ReturnType<typeof useVnField<boolean>>;
    time: ReturnType<typeof useVnField<number>>;
    rate: ReturnType<typeof useVnField<number>>;
  },
) {
  const seek = useCallback(
    (seconds: number) => {
      const clamped = vnClamp(seconds, 0, Math.max(0, duration));
      fields.time.set(clamped);
      if (audioRef.current && src) audioRef.current.currentTime = clamped;
    },
    [audioRef, duration, fields.time, src],
  );

  const play = useCallback(() => {
    if (props.disabled) return;
    if (fields.time.ref.current >= duration - 0.05 && duration > 0) seek(0);
    fields.play.set(true);
  }, [duration, fields.play, fields.time.ref, props.disabled, seek]);

  const pause = useCallback(() => fields.play.set(false), [fields.play]);

  const handleComplete = useCallback(() => {
    fields.play.set(false);
    props.onEnded?.();
  }, [fields.play, props]);

  const cycleSpeed = useCallback(() => {
    const idx = rates.indexOf(fields.rate.ref.current);
    fields.rate.set(rates[(idx + 1) % rates.length] ?? 1);
  }, [fields.rate, rates]);

  return { seek, play, pause, handleComplete, cycleSpeed };
}

export function useVoiceNoteState(
  props: VoiceNoteProps,
  duration: number,
  src: string | undefined,
  audioRef: RefObject<HTMLAudioElement | null>,
): VoiceNoteController {
  const rates = props.rates?.length ? props.rates : VN_DEFAULT_RATES;
  const playField = useVnField(props.playing, false, props.onPlayingChange);
  const timeField = useVnField(props.currentTime, props.defaultTime ?? 0, props.onTimeChange);
  const rateField = useVnField(props.rate, props.defaultRate ?? rates[0] ?? 1, props.onRateChange);
  const openField = useVnField(
    props.transcriptOpen,
    props.defaultTranscript ?? true,
    props.onTranscriptOpenChange,
  );
  const actions = useVoiceNoteActions(props, duration, src, audioRef, rates, {
    play: playField,
    time: timeField,
    rate: rateField,
  });

  useClockPlayback(
    playField.value && !src,
    duration,
    rateField.ref,
    timeField.ref,
    timeField.set,
    actions.handleComplete,
  );
  useAudioSync(audioRef, src, playField.value, rateField.value);

  return {
    playing: playField.value,
    time: timeField.value,
    rate: rateField.value,
    transcriptOpen: openField.value,
    play: actions.play,
    pause: actions.pause,
    togglePlay: () => (playField.ref.current ? actions.pause() : actions.play()),
    seek: actions.seek,
    setSpeed: rateField.set,
    cycleSpeed: actions.cycleSpeed,
    setTranscriptOpen: openField.set,
  };
}

export function useVoiceNoteHandle(
  handleRef: Ref<VoiceNoteHandle | null> | undefined,
  ctrl: VoiceNoteController,
) {
  useImperativeHandle(
    handleRef,
    () => ({
      play: () => ctrl.play(),
      pause: () => ctrl.pause(),
      seek: (seconds) => ctrl.seek(seconds),
      speed: (rate) => ctrl.setSpeed(rate),
      transcript: (open) => ctrl.setTranscriptOpen(open),
    }),
    [ctrl],
  );
}
