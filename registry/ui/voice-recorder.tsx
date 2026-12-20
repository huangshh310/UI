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
import { Check, X } from "lucide-react";
import {
  type ComponentProps,
  type ReactNode,
  type RefObject,
  useEffect,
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
  "h-full w-0.5 shrink-0 origin-center rounded-full transition-[transform,opacity] duration-100 ease-out motion-reduce:transition-none",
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
  "inline-flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-full outline-none transition-colors disabled:cursor-not-allowed disabled:opacity-40 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1",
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
