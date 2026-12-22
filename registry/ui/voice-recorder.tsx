// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * VoiceRecorder：composer 内嵌的语音波形录制条。
 *
 * 设计灵感来自 synara（MIT License）ComposerVoiceRecorderBar 的录音条形态与
 * t3code（MIT License）VoiceInputPill 的直写 DOM 波形，按 matt-ui 约定重写：
 * 电平注入优先（levels 数组）——UI 库不强行接管麦克风流；无注入时可用
 * stream 内部分析（AnalyserNode），两者皆无则波形停留在静默基线。
 *
 * 职责边界（与 audio-waves 的分工）：
 * audio-waves 是装饰性波形展示组件（演示、引导页的视觉氛围）；
 * VoiceRecorder 是录音输入流程组件——状态机、计时、取消/确认操作与实时电平。
 *
 * 安全红线：组件从不调用 getUserMedia，麦克风权限请求始终是使用方的事。
 */

import { cn } from "@/lib/utils";
import { cva } from "class-variance-authority";
import { Check, ChevronDown, Pause, Play, X } from "lucide-react";
import {
  type ComponentProps,
  type KeyboardEvent,
  type ReactNode,
  type Ref,
  type RefObject,
  useCallback,
  useEffect,
  useId,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";

/** VoiceRecorder 默认文案 */
export const DEFAULT_VOICE_RECORDER_LABELS: VoiceRecorderLabels = {
  idle: "待录音",
  recording: (duration) => `正在录音 ${duration}`,
  error: "录音失败，请重试",
  cancel: "取消录音",
  confirm: "确认录音",
};

/** 静默基线：无电平输入时竖条的 scaleY 高度 */
export const VOICE_BAR_REST_SCALE = 0.14;
/** 竖条基准不透明度与电平增益幅度 */
export const VOICE_BAR_BASE_OPACITY = 0.35;
export const VOICE_BAR_OPACITY_GAIN = 0.55;

/** 电平 → scaleY：静音也有可见的基线细条，最大电平拉满整高 */
export const levelToScale = (level: number, reduced: boolean): number => {
  if (reduced) return Math.max(0.3, Math.min(1, level));
  return Math.max(VOICE_BAR_REST_SCALE, Math.min(1, level));
};

/** 电平 → 不透明度：响亮的电平更实，安静的电平更虚 */
export const levelToOpacity = (level: number): number =>
  Math.min(1, VOICE_BAR_BASE_OPACITY + level * VOICE_BAR_OPACITY_GAIN);

/** 根容器：composer 内嵌的胶囊条 */
export const voiceRecorderRootVariants = cva(
  "flex h-9 w-full min-w-0 items-center gap-2 rounded-full px-2 font-sans ring-1 ring-border ring-inset data-disabled:opacity-50",
  {
    variants: {
      state: {
        idle: "bg-muted/50",
        recording: "bg-muted/50",
        error: "bg-destructive/6 text-destructive ring-destructive/25",
      } satisfies Record<VoiceRecorderState, string>,
    },
    defaultVariants: { state: "idle" },
  },
);

/** 波形容器：右对齐的流动窗口，溢出裁切 */
export const voiceRecorderWaveformVariants = cva(
  "flex h-6 min-w-0 flex-1 items-center justify-end gap-[3px] overflow-hidden",
);

/** 单根竖条：变换原点居中，scaleY 由 rAF 直写；reduced-motion 下取消过渡 */
export const voiceRecorderBarVariants = cva(
  "h-full w-0.5 shrink-0 origin-center rounded-full transition-[transform,opacity] duration-(--ui-duration-instant) ease-out motion-reduce:transition-none",
  {
    variants: {
      state: {
        idle: "bg-muted-foreground/50",
        recording: "bg-foreground",
        error: "bg-destructive",
      } satisfies Record<VoiceRecorderState, string>,
    },
    defaultVariants: { state: "idle" },
  },
);

/** 状态行（role=status）：录音文案 + tabular-nums 等宽计时 */
export const voiceRecorderStatusVariants = cva(
  "flex shrink-0 items-center gap-1.5 text-sm leading-none font-medium text-muted-foreground tabular-nums",
);

/** 录音中的红色指示点（静态圆点，动画闪烁由波形本身承担） */
export const voiceRecorderDotVariants = cva(
  "inline-block size-1.5 shrink-0 rounded-full bg-destructive",
);

/** 错误文案（role=alert） */
export const voiceRecorderErrorVariants = cva(
  "shrink-0 text-sm leading-none font-medium text-destructive",
);

/** 圆形操作按钮：取消为次级，确认为主色 */
export const voiceRecorderButtonVariants = cva(
  "inline-flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-full outline-none transition-colors disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:ring-offset-1",
  {
    variants: {
      tone: {
        cancel: "bg-secondary text-secondary-foreground hover:bg-accent",
        confirm: "bg-primary text-primary-foreground hover:bg-primary/90",
      },
    },
    defaultVariants: { tone: "cancel" },
  },
);
/** 录音流程的三态 */
export type VoiceRecorderState = "idle" | "recording" | "error";

/**
 * 电平缓冲：按时间先后追加的归一化电平（0~1），最新值在数组末尾。
 * 波形从末尾取最近 N 个值绘制右对齐流动窗口。
 */
export type VoiceLevels = readonly number[];

/** useVoiceLevels 返回的电平环形缓冲引用（可变引用，绕过 React 渲染直通 DOM） */
export interface VoiceLevelsRef {
  /** 环形缓冲数组引用，最新电平在末尾；rAF 循环读取，不走 React state */
  levelsRef: RefObject<number[]>;
}

/** VoiceRecorder 内部生成的全部文案 */
export interface VoiceRecorderLabels {
  /** 待录音状态文案 */
  idle: string;
  /** 录音中状态文案；参数为已格式化的时长文本 */
  recording: (duration: string) => string;
  /** error 态未提供 error / errorMessage 时的默认错误文案 */
  error: string;
  /** 取消按钮的无障碍标签 */
  cancel: string;
  /** 确认按钮的无障碍标签 */
  confirm: string;
}

export interface VoiceRecorderProps extends Omit<ComponentProps<"div">, "children"> {
  /** 受控录音流程状态：idle 待录音、recording 录音中、error 出错 */
  state?: VoiceRecorderState;
  /** 非受控初始录音状态，默认 idle */
  defaultState?: VoiceRecorderState;
  /** 录音状态变化时触发 */
  onStateChange?: (state: VoiceRecorderState) => void;
  /**
   * 外部持有的麦克风流。提供时组件内部用 AnalyserNode 分析实时电平；
   * 组件永不自行调用 getUserMedia——权限请求是使用方的事。
   */
  stream?: MediaStream | null;
  /**
   * 注入的电平数组（0~1，按时间先后追加，最新在末尾）。
   * 注入优先于 stream 内部分析：UI 库不该强行接管麦克风流，
   * 宿主有自己的采样管线时（降噪、转写）直接喂电平即可。
   */
  levels?: VoiceLevels;
  /**
   * 受控的已录音时长（毫秒）。缺省时组件在 recording 期间内部走字计时。
   */
  elapsedMs?: number;
  /** 表单禁用态：禁用全部操作按钮 */
  disabled?: boolean;
  /** 表单必填态：向辅助技术标记 aria-required */
  required?: boolean;
  /** 表单只读态：阻止取消与确认操作并标记 aria-readonly */
  readOnly?: boolean;
  /** 错误提示内容；提供时进入错误态，以 role="alert" 播报并标记 aria-invalid */
  error?: ReactNode;
  /** 错误文案（兼容属性，优先读取 error）；缺省为 labels.error */
  errorMessage?: string;
  /** 取消按钮回调；未提供时不渲染取消按钮 */
  onCancel?: () => void;
  /** 确认按钮回调；未提供时不渲染确认按钮 */
  onConfirm?: () => void;
  /** 波形竖条数量，默认 40 */
  barCount?: number;
  /** 覆盖时长格式化，默认 formatVoiceDuration */
  formatDuration?: (ms: number) => string;
  /** 覆盖组件内部文案 */
  labels?: Partial<VoiceRecorderLabels>;
  /** 取消按钮的无障碍标签（兼容属性，优先于 labels.cancel） */
  cancelLabel?: string;
  /** 确认按钮的无障碍标签（兼容属性，优先于 labels.confirm） */
  confirmLabel?: string;
}
export const formatVoiceDuration = (ms: number): string => {
  const totalSeconds = Math.max(0, Math.floor(ms / 1000));
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${String(seconds).padStart(2, "0")}`;
};
/** 环形缓冲容量：约 2.6 秒的电平历史（60fps 下 160 帧） */
const LEVEL_BUFFER_SIZE = 160;
/** 归一化增益：日常说话的 RMS 远低于 1，放大 3.2 倍后截断到 0~1 */
const RMS_GAIN = 3.2;

/** 从 AnalyserNode 读取当前帧的归一化 RMS 电平（0~1） */
const readLevel = (analyser: AnalyserNode, samples: Uint8Array<ArrayBuffer>): number => {
  analyser.getByteTimeDomainData(samples);
  let sumOfSquares = 0;
  for (const sample of samples) {
    // 时域字节以 128 为零点，偏差归一化到 ±1
    const centered = (sample - 128) / 128;
    sumOfSquares += centered * centered;
  }
  const rms = Math.sqrt(sumOfSquares / Math.max(1, samples.length));
  return Math.min(1, rms * RMS_GAIN);
};

/**
 * 分析外部传入的麦克风流，把实时电平写入环形缓冲。
 * 返回 { levelsRef }：数组最新值在末尾，消费者以 rAF 节奏读取。
 * stream 为 null 时缓冲保持静默；卸载或换流时完整释放音频图。
 */
export function useVoiceLevels(stream: MediaStream | null | undefined): VoiceLevelsRef {
  const levelsRef = useRef<number[]>([]);

  useEffect(() => {
    // 环境或输入不支持时静默退出：组件降级为基线波形
    if (!stream || typeof AudioContext !== "function") return;
    const context = new AudioContext();
    const source = context.createMediaStreamSource(stream);
    const analyser = context.createAnalyser();
    analyser.fftSize = 512;
    analyser.smoothingTimeConstant = 0.55;
    source.connect(analyser);
    // 分析图不接入 destination：纯旁听，不回放麦克风声音

    const samples = new Uint8Array(analyser.fftSize);
    levelsRef.current = [];
    let raf = 0;
    const pump = () => {
      const buffer = levelsRef.current;
      buffer.push(readLevel(analyser, samples));
      if (buffer.length > LEVEL_BUFFER_SIZE) buffer.splice(0, buffer.length - LEVEL_BUFFER_SIZE);
      raf = window.requestAnimationFrame(pump);
    };
    raf = window.requestAnimationFrame(pump);

    return () => {
      window.cancelAnimationFrame(raf);
      source.disconnect();
      analyser.disconnect();
      void context.close().catch(() => undefined);
    };
  }, [stream]);

  return { levelsRef };
}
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

interface VoiceNoteController {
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

function useVoiceNoteState(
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

function useVoiceNoteHandle(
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
const VN_COLS = 38;
const VN_ROWS = 7;
const VN_CENTER_ROW = 3;
export const VN_DEFAULT_RATES: readonly number[] = [1, 1.5, 2];

export const DEFAULT_VOICE_NOTE_LABELS: VoiceNoteLabels = {
  play: "播放",
  pause: "暂停",
  position: "播放进度",
  speedAria: (rate) => `倍速 ${rate}×`,
  transcript: "逐字稿",
  transcriptRegion: "语音逐字稿内容",
};

function vnClamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

function vnFormatTime(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${mins}:${secs < 10 ? "0" : ""}${secs}`;
}

/** 将 0~1 幅度映射为中心行上下点亮半径（0 -> 1点，1 -> 3点，2 -> 5点，3 -> 7点） */
function vnPeakReach(peak: number): number {
  if (peak < 0.08) return 0;
  if (peak < 0.35) return 1;
  if (peak < 0.65) return 2;
  return 3;
}

function vnNormalizePeaks(peaks: readonly number[], cols: number): number[] {
  if (peaks.length === 0) return Array.from({ length: cols }, () => 0.25);
  return Array.from({ length: cols }, (_, index) => {
    const pos = (index / Math.max(1, cols - 1)) * (peaks.length - 1);
    const low = Math.floor(pos);
    const high = Math.min(peaks.length - 1, low + 1);
    const frac = pos - low;
    const raw = (peaks[low] ?? 0) * (1 - frac) + (peaks[high] ?? 0) * frac;
    return vnClamp(raw, 0, 1);
  });
}

/** 无外部 peaks 时，依据词元时间分布确定性生成自然的语流波形幅度 */
function vnSynthesizePeaks(
  words: readonly VoiceNoteWord[],
  duration: number,
  cols: number,
): number[] {
  const safeDuration = Math.max(0.5, duration);
  return Array.from({ length: cols }, (_, col) => {
    const t = ((col + 0.5) / cols) * safeDuration;
    let energy = 0.06;
    for (let i = 0; i < words.length; i += 1) {
      const w = words[i];
      if (!w) continue;
      const dist = Math.abs(t - (w.at + 0.14));
      if (dist < 0.55) {
        const weight = 0.35 + ((w.word.length * 17 + i * 13) % 7) * 0.09;
        energy = Math.max(energy, weight * (1 - dist / 0.55));
      }
    }
    const ripple = 0.08 * Math.sin(col * 1.7) + 0.05 * Math.cos(col * 0.9);
    return vnClamp(energy + ripple, 0.04, 1);
  });
}

function vnResolvePeaks(
  peaks: readonly number[] | undefined,
  words: readonly VoiceNoteWord[],
  duration: number,
): number[] {
  if (peaks && peaks.length > 0) return vnNormalizePeaks(peaks, VN_COLS);
  return vnSynthesizePeaks(words, duration, VN_COLS);
}

function vnNeedsWordSpace(prev: string, next: string): boolean {
  if (prev.endsWith(" ") || next.startsWith(" ")) return false;
  return /[A-Za-z0-9,.;:!?)'"’”]$/.test(prev) || /^[A-Za-z0-9("'‘“]/.test(next);
}
const DIGITS = ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9"];

function DigitReel({ digit }: { digit: number }) {
  return (
    <span className="relative inline-block h-[1.2em] w-[0.62em] overflow-hidden leading-[1.2em]">
      <span
        className="flex flex-col transition-transform duration-(--ui-duration-normal) ease-out motion-reduce:transition-none"
        style={{ transform: `translateY(${-digit * 1.2}em)` }}
      >
        {DIGITS.map((d) => (
          <span key={d} className="block h-[1.2em] leading-[1.2em] text-center">
            {d}
          </span>
        ))}
      </span>
    </span>
  );
}

/** 纯 CSS GPU 滚动数字文本（数字字符按纵列平滑滚动，非数字字符静态渲染） */
function VoiceNoteRollingText({ text, className }: { text: string; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center whitespace-nowrap leading-[1.2em] tabular-nums",
        className,
      )}
    >
      <span className="sr-only">{text}</span>
      <span aria-hidden="true" className="inline-flex items-center leading-[1.2em]">
        {Array.from(text).map((char, idx) =>
          char >= "0" && char <= "9" ? (
            <DigitReel key={idx} digit={Number(char)} />
          ) : (
            <span key={idx} className="inline-flex h-[1.2em] items-center leading-[1.2em]">
              {char}
            </span>
          ),
        )}
      </span>
    </span>
  );
}

interface WaveformSliderProps {
  peaks: readonly number[];
  time: number;
  duration: number;
  disabled: boolean;
  ariaLabel: string;
  onSeek: (seconds: number) => void;
}

function handleSliderKey(
  event: KeyboardEvent<HTMLInputElement>,
  time: number,
  duration: number,
  onSeek: (seconds: number) => void,
) {
  if (event.key === "ArrowRight") {
    event.preventDefault();
    onSeek(time + 2);
  } else if (event.key === "ArrowLeft") {
    event.preventDefault();
    onSeek(time - 2);
  } else if (event.key === "Home") {
    event.preventDefault();
    onSeek(0);
  } else if (event.key === "End") {
    event.preventDefault();
    onSeek(duration);
  }
}

function WaveformDotGrid({ peaks, progress }: { peaks: readonly number[]; progress: number }) {
  return (
    <>
      {peaks.map((peak, col) => {
        const reach = vnPeakReach(peak);
        const played = (col + 0.5) / VN_COLS <= progress;
        return Array.from({ length: VN_ROWS }, (_, row) => {
          const lit = Math.abs(row - VN_CENTER_ROW) <= reach;
          const opacity = !lit ? 0.07 : played ? 1 : 0.28;
          return (
            <span
              key={`${col}-${row}`}
              aria-hidden="true"
              className="h-[3px] w-[3px] rounded-full bg-foreground transition-opacity duration-(--ui-duration-fast) motion-reduce:transition-none"
              style={{ opacity }}
            />
          );
        });
      })}
    </>
  );
}

function VoiceNoteWaveform({
  peaks,
  time,
  duration,
  disabled,
  ariaLabel,
  onSeek,
}: WaveformSliderProps) {
  const progress = duration > 0 ? Math.min(1, Math.max(0, time / duration)) : 0;

  return (
    <div
      data-slot="voice-note-waveform"
      className={cn(
        vnSlider,
        "has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ring",
      )}
      style={{
        gridTemplateColumns: `repeat(${VN_COLS}, 3px)`,
        gridTemplateRows: `repeat(${VN_ROWS}, 3px)`,
        gridAutoFlow: "column",
        rowGap: "1.5px",
      }}
    >
      <WaveformDotGrid peaks={peaks} progress={progress} />
      <input
        type="range"
        min={0}
        max={Math.max(0.1, duration)}
        step={0.1}
        value={time}
        disabled={disabled}
        aria-label={ariaLabel}
        aria-valuemin={0}
        aria-valuemax={Math.round(duration)}
        aria-valuenow={Math.round(time)}
        aria-valuetext={`${vnFormatTime(time)} / ${vnFormatTime(duration)}`}
        className="absolute inset-0 m-0 h-full w-full cursor-pointer opacity-0 disabled:cursor-not-allowed"
        onChange={(e) => onSeek(Number(e.currentTarget.value))}
        onKeyDown={(e) => {
          if (!disabled) handleSliderKey(e, time, duration, onSeek);
        }}
      />
    </div>
  );
}

function VoiceNoteTranscript({
  id,
  open,
  words,
  time,
  ariaLabel,
}: {
  id: string;
  open: boolean;
  words: readonly VoiceNoteWord[];
  time: number;
  ariaLabel: string;
}) {
  return (
    <div
      id={id}
      data-slot="voice-note-transcript"
      aria-hidden={!open}
      className={cn(
        vnTranscriptWrap,
        open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0",
      )}
    >
      <div className="min-h-0 overflow-hidden">
        <p aria-label={ariaLabel} className={cn("m-0", vnTranscriptBody)}>
          {words.map((item, index) => {
            const prev = index > 0 ? words[index - 1]?.word : undefined;
            const spoken = time > 0 && item.at <= time + 0.05;
            return (
              <span
                key={`${index}-${item.at}`}
                data-spoken={spoken ? "true" : undefined}
                className={cn(
                  "transition-colors duration-(--ui-duration-normal) motion-reduce:transition-none",
                  spoken ? "text-foreground" : "text-muted-foreground",
                )}
              >
                {prev && vnNeedsWordSpace(prev, item.word) ? " " : ""}
                {item.word}
              </span>
            );
          })}
        </p>
      </div>
    </div>
  );
}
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
/** 带出现时间戳的单个逐字稿词元 */
interface VoiceNoteWord {
  word: string;
  /** 该词被说出时的时间（秒） */
  at: number;
}

/** 语音笔记统一数据结构 */
interface VoiceNoteData {
  words: readonly VoiceNoteWord[];
  duration: number;
  src?: string;
  peaks?: readonly number[];
}

/** 命令式播放控制句柄 */
interface VoiceNoteHandle {
  play: () => void;
  pause: () => void;
  seek: (seconds: number) => void;
  speed: (rate: number) => void;
  transcript: (open: boolean) => void;
}

/** 组件内部可见文案（支持国际化覆盖） */
interface VoiceNoteLabels {
  play: string;
  pause: string;
  position: string;
  speedAria: (rate: number) => string;
  transcript: string;
  transcriptRegion: string;
}

interface VoiceNoteProps extends Omit<
  ComponentProps<"div">,
  "children" | "onRateChange" | "onEnded"
> {
  /** 逐词时间戳列表（也可经 data.words 传入） */
  words?: readonly VoiceNoteWord[];
  /** 音频总时长（秒，也可经 data.duration 传入） */
  duration?: number;
  /** 可选音频地址；省略时由内部时钟驱动演示播放 */
  src?: string;
  /** 可选 0~1 幅度数组；省略时按 words 时间分布自动推导 */
  peaks?: readonly number[];
  /** 统一数据对象传入方式（便于接入外部接口或 adapter） */
  data?: VoiceNoteData;
  /** 倍速循环档位，默认 [1, 1.5, 2] */
  rates?: readonly number[];
  /** 初始是否展开逐字稿，默认 true */
  defaultTranscript?: boolean;
  /** 受控逐字稿展开态 */
  transcriptOpen?: boolean;
  onTranscriptOpenChange?: (open: boolean) => void;
  /** 受控当前播放时间（秒） */
  currentTime?: number;
  defaultTime?: number;
  onTimeChange?: (seconds: number) => void;
  /** 受控播放状态 */
  playing?: boolean;
  onPlayingChange?: (playing: boolean) => void;
  /** 受控播放倍速 */
  rate?: number;
  defaultRate?: number;
  onRateChange?: (rate: number) => void;
  /** 播放到末尾时触发 */
  onEnded?: () => void;
  /** 命令式句柄 */
  handleRef?: Ref<VoiceNoteHandle | null>;
  disabled?: boolean;
  labels?: Partial<VoiceNoteLabels>;
}
const vnCard =
  "w-full max-w-[384px] rounded-[22px] border border-border/80 bg-card p-3 text-foreground shadow-sm";

const vnTopRow = "flex items-center gap-3";

const vnPlayBtn =
  "inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-foreground text-background transition-transform duration-(--ui-duration-fast) hover:bg-foreground/90 active:scale-95 disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none";

const vnSlider =
  "relative grid h-9 min-w-0 flex-1 cursor-pointer touch-pan-y content-center justify-between rounded-[6px] select-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";

const vnTimestamp =
  "flex shrink-0 items-center justify-end whitespace-nowrap font-mono text-xs leading-[1.2em] tabular-nums";

const vnSubRow = "mt-2 flex items-center gap-1.5 pl-[52px]";

const vnSpeedBtn =
  "inline-flex h-6 items-center justify-center rounded-full bg-muted px-2 text-xs font-medium text-foreground transition-colors hover:bg-muted/80 disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";

const vnTranscriptBtn =
  "inline-flex h-6 items-center gap-1 rounded-full px-2 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";

const vnTranscriptWrap =
  "grid transition-[grid-template-rows,opacity] duration-(--ui-duration-normal) ease-out motion-reduce:transition-none";

const vnTranscriptBody =
  "pt-2.5 pr-3 pb-1.5 pl-[52px] text-[14px] leading-[22px] tracking-[-0.005em]";
interface VoiceWaveformProps {
  /** 录音流程状态：只有 recording 期间 rAF 循环运转，其余状态波形定格 */
  state: VoiceRecorderState;
  /** 电平缓冲引用：rAF 每帧读取，最新值在数组末尾 */
  levelsRef: RefObject<number[]>;
  /** 竖条数量 */
  barCount: number;
  /** 减弱动效：滚动波形降级为静态电平柱 */
  reduced: boolean;
}

/** 把一帧电平写进所有竖条：绘制完全在 React 之外进行 */
const paintFrame = (
  bars: (HTMLSpanElement | null)[],
  levels: readonly number[],
  reduced: boolean,
) => {
  const count = bars.length;
  for (let i = 0; i < count; i += 1) {
    const bar = bars[i];
    if (!bar) continue;
    // 最右侧竖条（i = count-1）读取最新电平（数组末尾），向左依次取历史
    const newest = levels.at(-1) ?? 0;
    const level = reduced ? newest : (levels.at(-(count - i)) ?? 0);
    bar.style.transform = `scaleY(${levelToScale(level, reduced).toFixed(3)})`;
    bar.style.opacity = levelToOpacity(level).toFixed(3);
  }
};

const VoiceWaveform = ({ state, levelsRef, barCount, reduced }: VoiceWaveformProps) => {
  const barsRef = useRef<(HTMLSpanElement | null)[]>([]);
  // 绘制参数经 ref 进入循环，rAF 回调闭包无需随渲染重建；提交后同步保持渲染纯净
  const paramsRef = useRef({ levelsRef, reduced });
  useEffect(() => {
    paramsRef.current = { levelsRef, reduced };
  });

  useEffect(() => {
    if (state !== "recording" || typeof requestAnimationFrame !== "function") return;
    let raf = 0;
    const tick = () => {
      paintFrame(
        barsRef.current,
        paramsRef.current.levelsRef.current ?? [],
        paramsRef.current.reduced,
      );
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [state]);

  return (
    <div
      data-slot="voice-recorder-waveform"
      aria-hidden="true"
      className={voiceRecorderWaveformVariants()}
    >
      {Array.from({ length: barCount }, (_, i) => (
        <span
          key={i}
          data-slot="voice-recorder-bar"
          ref={(el) => {
            barsRef.current[i] = el;
          }}
          className={voiceRecorderBarVariants({ state })}
          style={{ transform: `scaleY(${VOICE_BAR_REST_SCALE})` }}
        />
      ))}
    </div>
  );
};
/** 内部走字计时的步进间隔（毫秒）：秒级读数无需更高频率 */
const TIMER_TICK_MS = 250;

const subscribeReducedMotion = (onChange: () => void): (() => void) => {
  const query = window.matchMedia("(prefers-reduced-motion: reduce)");
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
};
const readReducedMotion = (): boolean =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const canMatchMedia = (): boolean =>
  typeof window !== "undefined" && typeof window.matchMedia === "function";

/** 订阅 prefers-reduced-motion；环境不支持时视为 false（SSR/jsdom 保守降级） */
const useReducedMotion = (): boolean =>
  useSyncExternalStore(
    canMatchMedia() ? subscribeReducedMotion : () => () => {},
    canMatchMedia() ? readReducedMotion : () => false,
    () => false,
  );

/** 未提供 elapsedMs 时的内部计时：进入 recording 起走字，离开即重置 */
const useElapsedTimer = (active: boolean): number => {
  const [elapsed, setElapsed] = useState(0);
  useEffect(() => {
    if (!active) return;
    // oxlint-disable-next-line react/set-state-in-effect -- 会话起点无法在渲染期纯派生：进入录音即清零是计时器语义本身
    setElapsed(0);
    const startedAt = Date.now();
    const timer = window.setInterval(() => {
      setElapsed(Math.max(0, Date.now() - startedAt));
    }, TIMER_TICK_MS);
    return () => window.clearInterval(timer);
  }, [active]);
  return active ? elapsed : 0;
};

/** 受控与非受控状态管理 */
const useRecorderState = (
  state: VoiceRecorderState | undefined,
  defaultState: VoiceRecorderState,
  onStateChange: ((next: VoiceRecorderState) => void) | undefined,
) => {
  const [innerState, setInnerState] = useState<VoiceRecorderState>(defaultState);
  const current = state ?? innerState;
  const setState = (next: VoiceRecorderState) => {
    if (state === undefined) setInnerState(next);
    onStateChange?.(next);
  };
  return { current, setState };
};

/**
 * 电平来源汇入单一 ref：注入 levels 优先于 stream 内部分析，
 * 波形的 rAF 循环只认这一个入口。hook 始终调用，有注入时不读流。
 */
const useMergedLevels = (
  levels: readonly number[] | undefined,
  stream: MediaStream | null | undefined,
) => {
  const streamLevels = useVoiceLevels(levels ? null : stream);
  const mergedLevelsRef = useRef<number[]>([]);
  useEffect(() => {
    mergedLevelsRef.current = levels ? [...levels] : (streamLevels.levelsRef.current ?? []);
  });
  return mergedLevelsRef;
};

interface StatusLineProps {
  state: VoiceRecorderState;
  errorContent?: ReactNode;
  elapsedText: string;
  labels: VoiceRecorderLabels;
}

/** 状态行：录音中以 output（role=status）播报，错误态以 role=alert 播报 */
const StatusLine = ({ state, errorContent, elapsedText, labels }: StatusLineProps) =>
  state === "error" ? (
    <span role="alert" data-slot="voice-recorder-error" className={voiceRecorderErrorVariants()}>
      {errorContent ?? labels.error}
    </span>
  ) : (
    <output data-slot="voice-recorder-status" className={voiceRecorderStatusVariants()}>
      {state === "recording" && (
        <span
          aria-hidden="true"
          data-slot="voice-recorder-dot"
          className={voiceRecorderDotVariants()}
        />
      )}
      {state === "recording" ? labels.recording(elapsedText) : labels.idle}
    </output>
  );

interface ActionButtonsProps {
  state: VoiceRecorderState;
  locked: boolean;
  onCancel?: () => void;
  onConfirm?: () => void;
  cancelLabel: string;
  confirmLabel: string;
}

/** 操作按钮组：未提供回调时不渲染对应入口；idle 态双双禁用，error 态确认禁用、取消可用 */
const ActionButtons = ({
  state,
  locked,
  onCancel,
  onConfirm,
  cancelLabel,
  confirmLabel,
}: ActionButtonsProps) => (
  <>
    {onCancel && (
      <button
        type="button"
        data-slot="voice-recorder-cancel"
        aria-label={cancelLabel}
        disabled={locked || state === "idle"}
        onClick={onCancel}
        className={voiceRecorderButtonVariants({ tone: "cancel" })}
      >
        <X aria-hidden="true" className="size-3.5" />
      </button>
    )}
    {onConfirm && (
      <button
        type="button"
        data-slot="voice-recorder-confirm"
        aria-label={confirmLabel}
        disabled={locked || state !== "recording"}
        onClick={onConfirm}
        className={voiceRecorderButtonVariants({ tone: "confirm" })}
      >
        <Check aria-hidden="true" className="size-3.5" />
      </button>
    )}
  </>
);

/** 判定是否存在显式错误值 */
const hasExplicitError = (error: ReactNode): boolean =>
  error !== undefined && error !== null && error !== false && error !== "";

/** 将状态标志映射为根节点 data-* 与 aria-* 属性 */
const rootStateAttrs = (
  state: VoiceRecorderState,
  flags: { disabled: boolean; readOnly: boolean; required: boolean; invalid: boolean },
) => ({
  "data-slot": "voice-recorder",
  "data-state": state,
  "data-disabled": flags.disabled ? "" : undefined,
  "data-readonly": flags.readOnly ? "" : undefined,
  "data-required": flags.required ? "" : undefined,
  "data-invalid": flags.invalid ? "" : undefined,
  "aria-disabled": flags.disabled || undefined,
  "aria-readonly": flags.readOnly || undefined,
  "aria-required": flags.required || undefined,
  "aria-invalid": flags.invalid || undefined,
});

const wrapAction = (
  handler: (() => void) | undefined,
  setState: (next: VoiceRecorderState) => void,
): (() => void) | undefined =>
  handler
    ? () => {
        setState("idle");
        handler();
      }
    : undefined;

const nativeDivProps = (props: VoiceRecorderProps) => {
  const {
    state: _state,
    defaultState: _defaultState,
    onStateChange: _onStateChange,
    stream: _stream,
    levels: _levels,
    elapsedMs: _elapsedMs,
    disabled: _disabled,
    required: _required,
    readOnly: _readOnly,
    error: _error,
    errorMessage: _errorMessage,
    onCancel: _onCancel,
    onConfirm: _onConfirm,
    barCount: _barCount,
    formatDuration: _formatDuration,
    labels: _labels,
    cancelLabel: _cancelLabel,
    confirmLabel: _confirmLabel,
    className: _className,
    ...rest
  } = props;
  return rest;
};

const useVoiceRecorderModel = (props: VoiceRecorderProps) => {
  const { current, setState } = useRecorderState(
    props.state,
    props.defaultState ?? "idle",
    props.onStateChange,
  );
  const explicitError = hasExplicitError(props.error);
  const invalid = current === "error" || explicitError;
  const effectiveState: VoiceRecorderState = invalid ? "error" : current;
  const internalElapsed = useElapsedTimer(effectiveState === "recording");
  const format = props.formatDuration ?? formatVoiceDuration;
  const mergedLabels = useMemo(
    () => ({ ...DEFAULT_VOICE_RECORDER_LABELS, ...props.labels }),
    [props.labels],
  );
  return {
    effectiveState,
    invalid,
    errorContent: explicitError ? props.error : props.errorMessage,
    elapsedText: format(props.elapsedMs ?? internalElapsed),
    labels: mergedLabels,
    setState,
  };
};

export const VoiceRecorder = (props: VoiceRecorderProps) => {
  const reduced = useReducedMotion();
  const model = useVoiceRecorderModel(props);
  const mergedLevelsRef = useMergedLevels(props.levels, props.stream);
  const disabled = Boolean(props.disabled);
  const readOnly = Boolean(props.readOnly);
  const required = Boolean(props.required);

  return (
    <div
      {...rootStateAttrs(model.effectiveState, {
        disabled,
        readOnly,
        required,
        invalid: model.invalid,
      })}
      className={cn(voiceRecorderRootVariants({ state: model.effectiveState }), props.className)}
      {...nativeDivProps(props)}
    >
      <VoiceWaveform
        state={model.effectiveState}
        levelsRef={mergedLevelsRef}
        barCount={props.barCount ?? 40}
        reduced={reduced}
      />
      <StatusLine
        state={model.effectiveState}
        errorContent={model.errorContent}
        elapsedText={model.elapsedText}
        labels={model.labels}
      />
      <ActionButtons
        state={model.effectiveState}
        locked={disabled || readOnly}
        onCancel={wrapAction(props.onCancel, model.setState)}
        onConfirm={wrapAction(props.onConfirm, model.setState)}
        cancelLabel={props.cancelLabel ?? model.labels.cancel}
        confirmLabel={props.confirmLabel ?? model.labels.confirm}
      />
    </div>
  );
};
