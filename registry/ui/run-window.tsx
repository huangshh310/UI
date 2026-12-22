// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * RunWindow：在时间标尺上展示并调整任务允许运行的时段。窗口起止支持受控（value）与非受控（defaultValue），
 * 拖拽、缩放与键盘微调经 onValueChange 回调；文案与时间格式均可覆盖。
 */

import { cn } from "@/lib/utils";
import { ArrowRight, Calendar } from "lucide-react";
import { motion } from "motion/react";
import {
  type ComponentProps,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
  useId,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";

export const rwRoot =
  "@container/rw group/rw mx-auto box-border w-full max-w-[31.25rem] min-w-0 font-sans text-xs leading-4 text-card-foreground tabular-nums [&_*]:box-border";

export const rwFrame =
  "flex flex-col overflow-hidden rounded-[20px] bg-muted/55 p-1.5 pt-0 shadow-[var(--ui-shadow-sm)] ring-1 ring-border/75 group-data-[surface=classic]/rw:bg-muted group-data-[surface=classic]/rw:shadow-[var(--ui-shadow-md)] dark:bg-card/85";

export const rwHeader =
  "flex min-h-12 items-center justify-between gap-2.5 px-3 py-2.5 group-data-[surface=classic]/rw:px-2.5 group-data-[surface=classic]/rw:py-2";

export const rwBody =
  "flex flex-col gap-3 rounded-[14px] bg-card px-5 pt-4 pb-4 shadow-2xs ring-1 ring-border/75 dark:bg-card/95";

export const rwIconBadge =
  "inline-flex size-7 shrink-0 items-center justify-center rounded-lg bg-card text-destructive ring-1 ring-border/80 shadow-2xs";

export const rwActionBtn =
  "m-0 inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center gap-1 rounded-lg border-0 bg-card px-2.5 font-sans text-xs font-medium text-card-foreground ring-1 ring-border/85 shadow-2xs transition-colors duration-(--ui-duration-fast) hover:bg-muted focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring group-data-[surface=classic]/rw:rounded-full motion-reduce:transition-none";
export type RunWindowSurface = "clean" | "classic";

export interface RunWindowAgent {
  id: string;
  name: string;
}

/** 运行窗口的起止分钟数（自当日 00:00 起） */
export type RunWindowValue = readonly [start: number, end: number];

/** 组件内部生成的全部文案；含变量的文案为函数，时间与时长参数已按 formatTime / formatSpan 格式化 */
export interface RunWindowLabels {
  /** 未传 title 时的默认标题 */
  title: string;
  /** 未传 label 时底部的任务名称 */
  task: string;
  /** 右上角动作按钮文字 */
  action: string;
  startsIn: (span: string) => string;
  remaining: (span: string) => string;
  done: string;
  adjustStart: (time: string) => string;
  adjustEnd: (time: string) => string;
  /** 窗口主体的读屏补充说明 */
  windowRange: (start: string, end: string) => string;
}

export interface RunWindowProps extends Omit<
  ComponentProps<"div">,
  "children" | "onChange" | "title" | "defaultValue"
> {
  /** 标尺可视起止分钟数 */
  range: RunWindowValue;
  /** 受控的窗口起止分钟数 */
  value?: RunWindowValue;
  /** 非受控的初始窗口；缺省为整个 range */
  defaultValue?: RunWindowValue;
  /** 拖拽、缩放或键盘微调后回调新的起止分钟数 */
  onValueChange?: (value: [number, number]) => void;
  /** 当前时刻分钟数，决定现在标线与阶段 */
  now: number;
  /** 拖拽与方向键的分钟步长，同时是最短窗口时长 */
  step?: number;
  /** 禁用调整，窗口降低不透明度 */
  disabled?: boolean;
  /** 只读：展示窗口但不可调整 */
  readOnly?: boolean;
  /** 错误提示，提供时窗口标记 data-invalid 并在底部以 role=alert 展示 */
  error?: ReactNode;
  agent: RunWindowAgent;
  /** 底部任务名称，默认 labels.task */
  label?: ReactNode;
  /** 顶栏标题，默认 labels.title */
  title?: ReactNode;
  icon?: ReactNode;
  /** 提供时右上角渲染动作按钮 */
  onAction?: () => void;
  surface?: RunWindowSurface;
  /** 覆盖时刻格式化，默认 "HH:mm" */
  formatTime?: (minutes: number) => string;
  /** 覆盖时长格式化，默认 "1 小时 30 分" */
  formatSpan?: (minutes: number) => string;
  /** 覆盖组件内部文案 */
  labels?: Partial<RunWindowLabels>;
}
function WindowPixelMark({
  agentId,
  busy,
  reduced,
}: {
  agentId: string;
  busy: boolean;
  reduced: boolean;
}) {
  const seed = markSeed(agentId);
  const animate = busy && !reduced;
  return (
    <span
      aria-hidden="true"
      className="inline-flex size-3.5 shrink-0 items-center justify-center text-white"
    >
      <svg width="11" height="11" viewBox="0 0 12 12" fill="currentColor">
        {Array.from({ length: 9 }, (_, i) => {
          if (((seed >>> i) & 1) === 0 && i !== 4) return null;
          const r = Math.floor(i / 3);
          const c = i % 3;
          return (
            <motion.rect
              key={i}
              x={c * 4.5}
              y={r * 4.5}
              width="3"
              height="3"
              rx="0.6"
              initial={false}
              animate={animate ? { opacity: [0.45, 1, 0.45] } : { opacity: 1 }}
              transition={
                animate
                  ? { duration: 1.0, repeat: Infinity, delay: (r + c) * 0.12 }
                  : { duration: 0.15 }
              }
            />
          );
        })}
      </svg>
    </span>
  );
}

interface WindowBlockProps {
  trackRef: React.RefObject<HTMLDivElement | null>;
  range: readonly [number, number];
  start: number;
  end: number;
  now: number;
  step: number;
  phase: WindowPhase;
  agent: RunWindowAgent;
  reduced: boolean;
  view: WindowView;
  invalid: boolean;
  /** 未提供时窗口不可调整（禁用或只读） */
  onChange?: (start: number, end: number) => void;
}

function startPointerDrag(
  e: PointerEvent<HTMLButtonElement>,
  mode: "move" | "start" | "end",
  props: WindowBlockProps,
) {
  const track = props.trackRef.current;
  if (!props.onChange || !track) return;
  e.preventDefault();
  e.stopPropagation();
  const rect = track.getBoundingClientRect();
  const span = Math.max(1, props.range[1] - props.range[0]);
  const originX = e.clientX;
  const origStart = props.start;
  const origEnd = props.end;

  const onMove = (ev: globalThis.PointerEvent) => {
    const delta = ((ev.clientX - originX) / Math.max(1, rect.width)) * span;
    const [ns, ne] =
      mode === "move"
        ? shiftWindow(props.range, origStart, origEnd, delta, props.step)
        : mode === "start"
          ? clampWindow(props.range, origStart + delta, origEnd, props.step)
          : clampWindow(props.range, origStart, origEnd + delta, props.step);
    props.onChange?.(ns, ne);
  };
  const onUp = () => {
    window.removeEventListener("pointermove", onMove);
    window.removeEventListener("pointerup", onUp);
  };
  window.addEventListener("pointermove", onMove);
  window.addEventListener("pointerup", onUp);
}

function handleBlockKey(
  e: KeyboardEvent<HTMLButtonElement>,
  mode: "move" | "start" | "end",
  props: WindowBlockProps,
) {
  if (!props.onChange || (e.key !== "ArrowLeft" && e.key !== "ArrowRight")) return;
  e.preventDefault();
  const delta = (e.key === "ArrowRight" ? 1 : -1) * (e.shiftKey ? 30 : props.step);
  const [ns, ne] =
    mode === "move"
      ? shiftWindow(props.range, props.start, props.end, delta, props.step)
      : mode === "start"
        ? clampWindow(props.range, props.start + delta, props.end, props.step)
        : clampWindow(props.range, props.start, props.end + delta, props.step);
  props.onChange(ns, ne);
}

function ResizeGrip({
  edge,
  time,
  props,
}: {
  edge: "start" | "end";
  time: number;
  props: WindowBlockProps;
}) {
  const { labels, formatTime } = props.view;
  const label =
    edge === "start" ? labels.adjustStart(formatTime(time)) : labels.adjustEnd(formatTime(time));
  return (
    <button
      type="button"
      aria-label={label}
      onPointerDown={(e) => startPointerDrag(e, edge, props)}
      onKeyDown={(e) => handleBlockKey(e, edge, props)}
      className="m-0 relative z-[4] inline-flex h-full w-3 shrink-0 cursor-ew-resize appearance-none items-center justify-center border-0 bg-transparent p-0 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-white"
    >
      <span aria-hidden="true" className="h-3.5 w-[2px] rounded-full bg-white/80" />
    </button>
  );
}

function BlockOverlays({
  phase,
  elapsedPct,
  reduced,
}: {
  phase: WindowPhase;
  elapsedPct: number;
  reduced: boolean;
}) {
  if (phase !== "active") return null;
  return (
    <>
      {elapsedPct < 100 && (
        <span
          aria-hidden="true"
          style={{ width: `${100 - elapsedPct}%` }}
          className="pointer-events-none absolute inset-y-0 right-0 bg-card/55"
        />
      )}
      {!reduced && (
        <motion.span
          aria-hidden="true"
          initial={{ x: "-100%" }}
          animate={{ x: "200%" }}
          transition={{ duration: 1.8, repeat: Infinity, ease: "linear" }}
          className="pointer-events-none absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-transparent via-white/25 to-transparent"
        />
      )}
    </>
  );
}

function WindowBlock(props: WindowBlockProps) {
  const { range, start, end, now, phase, agent, reduced, view } = props;
  const span = Math.max(1, range[1] - range[0]);
  const leftPct = ((start - range[0]) / span) * 100;
  const widthPct = ((end - start) / span) * 100;
  const elapsedPct = Math.max(0, Math.min(100, ((now - start) / Math.max(1, end - start)) * 100));
  const interactive = Boolean(props.onChange);

  return (
    <div
      data-slot="run-window-block"
      style={{ left: `${leftPct}%`, width: `${widthPct}%` }}
      className={cn(
        "absolute top-1 flex h-[34px] items-center rounded-[9px] transition-[left,width] duration-(--ui-duration-fast) motion-reduce:transition-none",
        phase === "done" && "opacity-75",
      )}
    >
      <div
        aria-hidden="true"
        style={{
          backgroundImage:
            "linear-gradient(90deg, var(--ui-commit-release), var(--ui-destructive))",
          boxShadow: "0 4px 12px -2px color-mix(in oklab, var(--ui-destructive) 32%, transparent)",
        }}
        className="pointer-events-none absolute inset-0 z-[1] overflow-hidden rounded-[9px]"
      >
        <BlockOverlays phase={phase} elapsedPct={elapsedPct} reduced={reduced} />
      </div>
      {interactive && <ResizeGrip edge="start" time={start} props={props} />}
      <button
        type="button"
        disabled={!interactive}
        data-invalid={props.invalid || undefined}
        onPointerDown={(e) => startPointerDrag(e, "move", props)}
        onKeyDown={(e) => handleBlockKey(e, "move", props)}
        className={cn(
          "m-0 relative z-[4] flex h-full min-w-0 flex-1 appearance-none items-center gap-1.5 border-0 bg-transparent px-2 text-start font-sans text-xs font-semibold text-white focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-white",
          interactive ? "cursor-grab active:cursor-grabbing" : "cursor-default",
        )}
      >
        <WindowPixelMark agentId={agent.id} busy={phase === "active"} reduced={reduced} />
        <span className="hidden truncate @min-[24rem]/rw:inline">{agent.name}</span>
        <span className="sr-only">
          {view.labels.windowRange(view.formatTime(start), view.formatTime(end))}
        </span>
      </button>
      {interactive && <ResizeGrip edge="end" time={end} props={props} />}
    </div>
  );
}
type WindowPhase = "upcoming" | "active" | "done";

export const DEFAULT_RUN_WINDOW_LABELS: RunWindowLabels = {
  title: "运行窗口",
  task: "任务窗口",
  action: "查看",
  startsIn: (span) => `距开始 ${span}`,
  remaining: (span) => `运行中 · 剩余 ${span}`,
  done: "已完成",
  adjustStart: (time) => `调整开始时间，当前 ${time}`,
  adjustEnd: (time) => `调整结束时间，当前 ${time}`,
  windowRange: (start, end) => `，运行窗口 ${start} 至 ${end}`,
};

/** 各部件共享的展示配置 */
interface WindowView {
  labels: RunWindowLabels;
  formatTime: (minutes: number) => string;
  formatSpan: (minutes: number) => string;
}

function formatMinutes(totalMin: number): string {
  const wrapped = ((Math.round(totalMin) % 1440) + 1440) % 1440;
  const h = Math.floor(wrapped / 60);
  const m = wrapped % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

function formatSpan(minutes: number): string {
  const safe = Math.max(0, Math.round(minutes));
  const h = Math.floor(safe / 60);
  const m = safe % 60;
  if (h === 0) return `${m} 分钟`;
  if (m === 0) return `${h} 小时`;
  return `${h} 小时 ${String(m).padStart(2, "0")} 分`;
}

function snapMinutes(value: number, step: number): number {
  const s = Math.max(1, step);
  return Math.round(value / s) * s;
}

function clampWindow(
  range: readonly [number, number],
  rawStart: number,
  rawEnd: number,
  step: number,
): [number, number] {
  const [min, max] = range;
  const minLen = Math.min(max - min, Math.max(1, step) * 2);
  let s = Math.max(min, Math.min(max - minLen, snapMinutes(rawStart, step)));
  let e = Math.max(s + minLen, Math.min(max, snapMinutes(rawEnd, step)));
  if (e - s < minLen) s = Math.max(min, e - minLen);
  return [s, e];
}

function shiftWindow(
  range: readonly [number, number],
  start: number,
  end: number,
  delta: number,
  step: number,
): [number, number] {
  const [min, max] = range;
  const len = end - start;
  const nextStart = Math.max(min, Math.min(max - len, snapMinutes(start + delta, step)));
  return [nextStart, nextStart + len];
}

function buildRulerTicks(range: readonly [number, number]): number[] {
  const [min, max] = range;
  const span = Math.max(1, max - min);
  const cadence = span <= 240 ? 15 : span <= 720 ? 60 : 180;
  const first = Math.ceil(min / cadence) * cadence;
  const out: number[] = [];
  for (let t = first; t <= max; t += cadence) out.push(t);
  return out;
}

function resolvePhase(now: number, start: number, end: number): WindowPhase {
  if (now < start) return "upcoming";
  if (now <= end) return "active";
  return "done";
}

function markSeed(id: string): number {
  let seed = 0;
  for (let i = 0; i < id.length; i++) seed = Math.imul(31, seed) + id.charCodeAt(i);
  return seed;
}
function ActiveWindowTick({ leftPct, label }: { leftPct: number; label: string }) {
  return (
    <span
      style={{ left: `${leftPct}%` }}
      className="absolute flex -translate-x-1/2 flex-col items-center gap-0.5 font-semibold text-card-foreground"
    >
      <span>{label}</span>
      <span className="h-1.5 w-px bg-foreground/60" />
    </span>
  );
}

interface RulerLabelsProps {
  range: readonly [number, number];
  start: number;
  end: number;
  startPct: number;
  endPct: number;
  view: WindowView;
}

function RulerLabels({ range, start, end, startPct, endPct, view }: RulerLabelsProps) {
  const fmt = view.formatTime;
  const merged = endPct - startPct < 18;
  return (
    <div aria-hidden="true" className="relative h-6 text-[11px] leading-4 tabular-nums">
      {startPct >= 14 && (
        <span className="absolute left-0 flex flex-col items-start gap-0.5 text-muted-foreground">
          <span>{fmt(range[0])}</span>
          <span className="ml-0.5 h-1.5 w-px bg-border" />
        </span>
      )}
      {endPct <= 86 && (
        <span className="absolute right-0 flex flex-col items-end gap-0.5 text-muted-foreground">
          <span>{fmt(range[1])}</span>
          <span className="mr-0.5 h-1.5 w-px bg-border" />
        </span>
      )}
      {merged ? (
        <ActiveWindowTick
          label={`${fmt(start)}–${fmt(end)}`}
          leftPct={Math.min(84, Math.max(16, (startPct + endPct) / 2))}
        />
      ) : (
        <>
          <ActiveWindowTick label={fmt(start)} leftPct={Math.max(5, startPct)} />
          <ActiveWindowTick label={fmt(end)} leftPct={Math.min(95, endPct)} />
        </>
      )}
    </div>
  );
}

interface WindowFooterProps {
  label: ReactNode;
  start: number;
  end: number;
  now: number;
  phase: WindowPhase;
  view: WindowView;
}

function WindowFooter({ label, start, end, now, phase, view }: WindowFooterProps) {
  const { labels, formatSpan: renderSpan } = view;
  const rightText =
    phase === "upcoming"
      ? labels.startsIn(renderSpan(start - now))
      : phase === "active"
        ? labels.remaining(renderSpan(end - now))
        : labels.done;
  return (
    <div
      data-slot="run-window-footer"
      className="flex items-center justify-between gap-2 text-xs leading-4"
    >
      <span className="truncate">
        <span className="font-medium text-card-foreground">{label}</span>
        <span className="text-muted-foreground"> · {renderSpan(end - start)}</span>
      </span>
      <span
        className={cn(
          "shrink-0 tabular-nums",
          phase === "active" ? "font-medium text-commit-release" : "text-muted-foreground",
        )}
      >
        {rightText}
      </span>
    </div>
  );
}

function RulerTicks({ range, span }: { range: readonly [number, number]; span: number }) {
  const ticks = buildRulerTicks(range);
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0">
      {ticks.map((t) => (
        <span
          key={t}
          style={{ left: `${((t - range[0]) / span) * 100}%` }}
          className="absolute top-3 bottom-3 w-px bg-border"
        />
      ))}
    </div>
  );
}

function NowMarker({ nowPct, phase }: { nowPct: number; phase: WindowPhase }) {
  if (nowPct < 0 || nowPct > 100) return null;
  if (phase !== "active") {
    return (
      <span
        aria-hidden="true"
        style={{ left: `${nowPct}%` }}
        className="pointer-events-none absolute inset-y-0 z-[2] w-[1.5px] bg-foreground"
      />
    );
  }
  return (
    <>
      <span
        aria-hidden="true"
        style={{ left: `${nowPct}%` }}
        className="pointer-events-none absolute top-0 z-[5] h-1.5 w-[2px] -translate-x-1/2 rounded-b-full bg-foreground"
      />
      <span
        aria-hidden="true"
        style={{ left: `${nowPct}%` }}
        className="pointer-events-none absolute bottom-0 z-[5] h-1.5 w-[2px] -translate-x-1/2 rounded-t-full bg-foreground"
      />
    </>
  );
}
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
