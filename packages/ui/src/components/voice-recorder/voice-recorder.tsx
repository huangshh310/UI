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
import { cn } from "@matt-ui/utils";
import { Check, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import type { ReactNode } from "react";
import { formatVoiceDuration } from "./format-duration.js";
import { useVoiceLevels } from "./use-voice-levels.js";
import type {
  VoiceRecorderLabels,
  VoiceRecorderProps,
  VoiceRecorderState,
} from "./voice-recorder.types.js";
import {
  DEFAULT_VOICE_RECORDER_LABELS,
  voiceRecorderButtonVariants,
  voiceRecorderDotVariants,
  voiceRecorderErrorVariants,
  voiceRecorderRootVariants,
  voiceRecorderStatusVariants,
} from "./voice-recorder.variants.js";
import { VoiceWaveform } from "./voice-waveform.js";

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
