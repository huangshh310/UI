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
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { formatVoiceDuration } from "./format-duration.js";
import { useVoiceLevels } from "./use-voice-levels.js";
import type { VoiceRecorderProps } from "./voice-recorder.types.js";
import {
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

/** 状态行：录音中以 output（role=status）播报「正在录音 m:ss」，错误态以 role=alert 播报 */
const StatusLine = ({
  state,
  errorMessage,
  elapsed,
}: {
  state: VoiceRecorderProps["state"];
  errorMessage?: string;
  elapsed: number;
}) =>
  state === "error" ? (
    <span role="alert" data-slot="voice-recorder-error" className={voiceRecorderErrorVariants()}>
      {errorMessage ?? "录音失败，请重试"}
    </span>
  ) : (
    <output data-slot="voice-recorder-status" className={voiceRecorderStatusVariants()}>
      {state === "recording" && <span aria-hidden="true" className={voiceRecorderDotVariants()} />}
      {state === "recording" ? `正在录音 ${formatVoiceDuration(elapsed)}` : "待录音"}
    </output>
  );

/** 操作按钮组：idle 态双双禁用，error 态确认禁用、取消可用 */
const ActionButtons = ({
  state,
  onCancel,
  onConfirm,
  cancelLabel,
  confirmLabel,
}: {
  state: VoiceRecorderProps["state"];
  onCancel?: () => void;
  onConfirm?: () => void;
  cancelLabel: string;
  confirmLabel: string;
}) => (
  <>
    <button
      type="button"
      aria-label={cancelLabel}
      disabled={state === "idle"}
      onClick={onCancel}
      className={voiceRecorderButtonVariants({ tone: "cancel" })}
    >
      <X aria-hidden="true" className="size-3.5" />
    </button>
    <button
      type="button"
      aria-label={confirmLabel}
      disabled={state !== "recording"}
      onClick={onConfirm}
      className={voiceRecorderButtonVariants({ tone: "confirm" })}
    >
      <Check aria-hidden="true" className="size-3.5" />
    </button>
  </>
);

export const VoiceRecorder = ({
  state,
  stream,
  levels,
  elapsedMs,
  errorMessage,
  onCancel,
  onConfirm,
  barCount = 40,
  cancelLabel = "取消录音",
  confirmLabel = "确认录音",
  className,
  ...props
}: VoiceRecorderProps) => {
  const reduced = useReducedMotion();
  const internalElapsed = useElapsedTimer(state === "recording");
  const elapsed = elapsedMs ?? internalElapsed;
  const mergedLevelsRef = useMergedLevels(levels, stream);

  return (
    <div
      data-slot="voice-recorder"
      data-state={state}
      className={cn(voiceRecorderRootVariants({ state }), className)}
      {...props}
    >
      <VoiceWaveform
        state={state}
        levelsRef={mergedLevelsRef}
        barCount={barCount}
        reduced={reduced}
      />
      {/* 录音状态由文本承载，波形 aria-hidden 不重复播报 */}
      <StatusLine state={state} errorMessage={errorMessage} elapsed={elapsed} />
      <ActionButtons
        state={state}
        onCancel={onCancel}
        onConfirm={onConfirm}
        cancelLabel={cancelLabel}
        confirmLabel={confirmLabel}
      />
    </div>
  );
};
