"use client";

/**
 * RunWindow：在时间标尺上展示并调整任务允许运行的时段。窗口起止支持受控（value）与非受控（defaultValue），
 * 拖拽、缩放与键盘微调经 onValueChange 回调；文案与时间格式均可覆盖。
 */
import { cn } from "@matt-ui/utils";
import { ArrowRight, Calendar } from "lucide-react";
import { useId, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { WindowBlock } from "./run-window.block.js";
import {
  clampWindow,
  DEFAULT_RUN_WINDOW_LABELS,
  formatMinutes,
  formatSpan,
  resolvePhase,
  type WindowPhase,
  type WindowView,
} from "./run-window.model.js";
import { NowMarker, RulerLabels, RulerTicks, WindowFooter } from "./run-window.ruler.js";
import type { RunWindowProps, RunWindowValue } from "./run-window.types.js";
import {
  rwActionBtn,
  rwBody,
  rwFrame,
  rwHeader,
  rwIconBadge,
  rwRoot,
} from "./run-window.variants.js";

function subscribeMotion(listener: () => void) {
  if (typeof window === "undefined") return () => {};
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", listener);
  return () => mq.removeEventListener("change", listener);
}

function getMotionSnapshot() {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function useReducedMotionPref() {
  return useSyncExternalStore(subscribeMotion, getMotionSnapshot, () => false);
}

function stripWindowProps(raw: RunWindowProps) {
  const {
    range: _r,
    value: _v,
    defaultValue: _dv,
    onValueChange: _ovc,
    now: _n,
    step: _st,
    disabled: _d,
    readOnly: _ro,
    error: _er,
    agent: _a,
    label: _l,
    title: _t,
    icon: _i,
    onAction: _oa,
    surface: _sf,
    formatTime: _ft,
    formatSpan: _fs,
    labels: _lb,
    className: _cn,
    ...rest
  } = raw;
  return rest;
}

/** 窗口起止：value 受控，否则使用内部状态（初始为 defaultValue 或整个 range） */
function useWindowValue(raw: RunWindowProps) {
  const [inner, setInner] = useState<RunWindowValue>(raw.defaultValue ?? raw.range);
  const current = raw.value ?? inner;
  const change = (start: number, end: number) => {
    if (raw.value === undefined) setInner([start, end]);
    raw.onValueChange?.([start, end]);
  };
  return { current, change };
}

interface WindowRulerProps {
  raw: RunWindowProps;
  start: number;
  end: number;
  step: number;
  phase: WindowPhase;
  reduced: boolean;
  view: WindowView;
  errorId: string;
  onChange?: (start: number, end: number) => void;
}

function WindowTrack(props: WindowRulerProps & { span: number; nowPct: number }) {
  const { raw, start, end, step, phase, reduced, view, errorId, span, nowPct } = props;
  const trackRef = useRef<HTMLDivElement>(null);
  return (
    <div
      ref={trackRef}
      data-slot="run-window-track"
      aria-describedby={raw.error ? errorId : undefined}
      className="relative h-[42px] overflow-hidden rounded-lg bg-muted/55 dark:bg-background/60"
    >
      <RulerTicks range={raw.range} span={span} />
      <WindowBlock
        trackRef={trackRef}
        range={raw.range}
        start={start}
        end={end}
        now={raw.now}
        step={step}
        phase={phase}
        agent={raw.agent}
        reduced={reduced}
        view={view}
        invalid={Boolean(raw.error)}
        onChange={props.onChange}
      />
      <NowMarker nowPct={nowPct} phase={phase} />
    </div>
  );
}

function WindowRuler(props: WindowRulerProps) {
  const { raw, start, end, phase, view, errorId } = props;
  const span = Math.max(1, raw.range[1] - raw.range[0]);
  const startPct = ((start - raw.range[0]) / span) * 100;
  const endPct = ((end - raw.range[0]) / span) * 100;
  const nowPct = ((raw.now - raw.range[0]) / span) * 100;

  return (
    <div data-slot="run-window-body" className={rwBody}>
      <RulerLabels
        range={raw.range}
        start={start}
        end={end}
        startPct={startPct}
        endPct={endPct}
        view={view}
      />
      <WindowTrack {...props} span={span} nowPct={nowPct} />
      <WindowFooter
        label={raw.label ?? view.labels.task}
        start={start}
        end={end}
        now={raw.now}
        phase={phase}
        view={view}
      />
      {raw.error && (
        <p id={errorId} role="alert" className="m-0 text-xs leading-4 text-destructive">
          {raw.error}
        </p>
      )}
    </div>
  );
}

function WindowHeader({
  icon,
  title,
  actionLabel,
  onAction,
}: {
  icon: RunWindowProps["icon"];
  title: RunWindowProps["title"];
  actionLabel: string;
  onAction?: () => void;
}) {
  return (
    <div data-slot="run-window-header" className={rwHeader}>
      <div className="flex min-w-0 items-center gap-2.5">
        <span aria-hidden="true" className={rwIconBadge}>
          {icon ?? <Calendar size={13} />}
        </span>
        <span className="truncate text-[0.875rem] leading-5 font-semibold text-card-foreground">
          {title}
        </span>
      </div>
      {onAction && (
        <button type="button" onClick={onAction} className={rwActionBtn}>
          <span>{actionLabel}</span>
          <ArrowRight size={12} aria-hidden="true" />
        </button>
      )}
    </div>
  );
}

function resolveWindowView(raw: RunWindowProps, labels: WindowView["labels"]): WindowView {
  return {
    labels,
    formatTime: raw.formatTime ?? formatMinutes,
    formatSpan: raw.formatSpan ?? formatSpan,
  };
}

export function RunWindow(raw: RunWindowProps) {
  const reduced = useReducedMotionPref();
  const errorId = useId();
  const step = raw.step ?? 5;
  const { current, change } = useWindowValue(raw);
  const [start, end] = clampWindow(raw.range, current[0], current[1], step);
  const phase = resolvePhase(raw.now, start, end);
  const labels = useMemo(() => ({ ...DEFAULT_RUN_WINDOW_LABELS, ...raw.labels }), [raw.labels]);
  const view = resolveWindowView(raw, labels);
  const editable = !raw.disabled && !raw.readOnly;

  return (
    <div
      {...stripWindowProps(raw)}
      data-slot="run-window"
      data-surface={raw.surface ?? "clean"}
      data-disabled={raw.disabled || undefined}
      data-readonly={raw.readOnly || undefined}
      className={cn(rwRoot, raw.disabled && "opacity-60", raw.className)}
    >
      <div className={rwFrame}>
        <WindowHeader
          icon={raw.icon}
          title={raw.title ?? labels.title}
          actionLabel={labels.action}
          onAction={raw.onAction}
        />
        <WindowRuler
          raw={raw}
          start={start}
          end={end}
          step={step}
          phase={phase}
          reduced={reduced}
          view={view}
          errorId={errorId}
          onChange={editable ? change : undefined}
        />
      </div>
    </div>
  );
}
