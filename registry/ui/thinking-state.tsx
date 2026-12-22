// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * ThinkingState：AI 思考过程面板。思考步骤由使用者提供（data，可经 adapter 转换），组件负责逐条展开动画、
 * 计时标题、来源芯片、时间线展开状态（受控 / 非受控）与加载 / 空 / 错误状态。
 */

import {
  DEFAULT_DATA_STATE_LABELS,
  DataState,
  resolveDataStatus,
  type DataSourceProps,
  type DataStateLabels,
  type DataStatusProps,
  useAdaptedData,
} from "@/components/ui/data-state";
import { cn } from "@/lib/utils";
import { Check, ChevronDown, ChevronRight, Globe } from "lucide-react";
import { motion } from "motion/react";
import {
  type ComponentProps,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";

export const tsRoot = "group/ts w-full font-sans text-card-foreground";

export const tsHeaderBtn = [
  "m-0 inline-flex cursor-pointer appearance-none items-center gap-2 rounded-md border-0 bg-transparent px-1 py-1",
  "text-[13.5px] leading-5 font-medium text-card-foreground transition-colors hover:text-foreground",
  "focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
].join(" ");

export const tsSourceChip = [
  "inline-flex max-w-full items-center gap-1.5 rounded-lg bg-card px-2 py-1 text-xs leading-4 text-card-foreground",
  "no-underline ring-1 ring-border shadow-2xs transition-colors hover:bg-muted/60",
  "focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring",
  "group-data-[surface=classic]/ts:rounded-full group-data-[surface=classic]/ts:bg-muted group-data-[surface=classic]/ts:px-2.5 group-data-[surface=classic]/ts:shadow-none group-data-[surface=classic]/ts:ring-0",
].join(" ");

export const tsMoreBtn = [
  "m-0 inline-flex cursor-pointer appearance-none items-center rounded-lg border-0 bg-card px-2 py-1 text-xs leading-4 font-medium text-muted-foreground",
  "ring-1 ring-border shadow-2xs transition-colors hover:bg-muted hover:text-card-foreground",
  "focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring",
  "group-data-[surface=classic]/ts:bg-transparent group-data-[surface=classic]/ts:px-1.5 group-data-[surface=classic]/ts:ring-0 group-data-[surface=classic]/ts:shadow-none",
].join(" ");
export type ThinkingStateSurface = "clean" | "classic";

export interface ThinkingSource {
  label: string;
  href?: string;
  domain?: string;
  badge?: string;
}

export interface ThinkingStep {
  id: string;
  label: string;
  sources?: readonly ThinkingSource[];
  moreSources?: readonly ThinkingSource[];
}

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface ThinkingStateLabels extends DataStateLabels {
  /** 思考进行中的标题 */
  thinking: (seconds: number) => string;
  /** 思考结束后的标题 */
  thought: (seconds: number) => string;
  /** 时间线末尾的完成行 */
  done: string;
  /** 展开更多来源按钮 */
  moreSources: (count: number) => string;
  /** 收起更多来源按钮 */
  lessSources: string;
}

export interface ThinkingStateBaseProps
  extends Omit<ComponentProps<"div">, "children">, DataStatusProps {
  /** 每条步骤逐条出现的间隔（毫秒）；0 表示一次性展示全部并直接进入完成态 */
  stepMs?: number;
  /** 完成后是否在 2.8 秒后从头重播 */
  loop?: boolean;
  /** 完成时自动收起时间线（经 onExpandedChange 上报） */
  collapseOnDone?: boolean;
  /** 受控的时间线展开状态 */
  expanded?: boolean;
  /** 非受控的初始展开状态 */
  defaultExpanded?: boolean;
  onExpandedChange?: (expanded: boolean) => void;
  /** 全部步骤展示完成时触发，参数为思考耗时（秒） */
  onDone?: (seconds: number) => void;
  surface?: ThinkingStateSurface;
  /** 覆盖组件内部文案 */
  labels?: Partial<ThinkingStateLabels>;
}

/** data 为思考步骤列表，可经 adapter 从自有结构转换 */
export type ThinkingStateProps<TSource = ThinkingStep[]> = ThinkingStateBaseProps &
  DataSourceProps<ThinkingStep[], TSource>;
export const DEFAULT_THINKING_STATE_LABELS: ThinkingStateLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  empty: "暂无思考步骤",
  thinking: (seconds) => `思考中 ${seconds} 秒`,
  thought: (seconds) => `已思考 ${seconds} 秒`,
  done: "思考完成",
  moreSources: (count) => `+${count} 更多`,
  lessSources: "收起",
};
const PIXELS = [0, 1, 2, 3, 4, 5, 6, 7, 8] as const;

function safeExternalHref(raw?: string): string | null {
  if (!raw) return null;
  try {
    const parsed = new URL(raw);
    return parsed.protocol === "http:" || parsed.protocol === "https:" ? parsed.href : null;
  } catch {
    return null;
  }
}

function PixelGridMark({ active, reduced }: { active: boolean; reduced: boolean }) {
  return (
    <span aria-hidden="true" className="grid h-3.5 w-3.5 shrink-0 grid-cols-3 gap-[1.5px] p-[1px]">
      {PIXELS.map((idx) => (
        <motion.span
          key={idx}
          animate={
            active && !reduced ? { opacity: [0.25, 1, 0.25] } : { opacity: active ? 0.85 : 0.45 }
          }
          transition={
            active && !reduced
              ? { duration: 1.1, repeat: Infinity, delay: (idx % 4) * 0.14 }
              : { duration: 0 }
          }
          className="rounded-[1px] bg-trail-strong"
        />
      ))}
    </span>
  );
}

function SourceBadge({ source }: { source: ThinkingSource }) {
  const safeHref = safeExternalHref(source.href);
  const titleText = source.domain ? `${source.label} (${source.domain})` : source.label;
  const content = (
    <>
      <span
        aria-hidden="true"
        className="inline-flex h-4 w-4 shrink-0 items-center justify-center rounded bg-muted text-[10px] font-semibold text-muted-foreground"
      >
        {source.badge ? source.badge.slice(0, 1) : <Globe size={10} />}
      </span>
      <span className="truncate">{source.label}</span>
    </>
  );

  if (safeHref) {
    return (
      <a
        href={safeHref}
        target="_blank"
        rel="noopener noreferrer"
        title={titleText}
        className={tsSourceChip}
      >
        {content}
      </a>
    );
  }
  return (
    <span title={titleText} className={tsSourceChip}>
      {content}
    </span>
  );
}

type SourceLabels = Pick<ThinkingStateLabels, "moreSources" | "lessSources">;

function StepSources({ step, labels }: { step: ThinkingStep; labels: SourceLabels }) {
  const [expanded, setExpanded] = useState(false);
  const base = step.sources ?? [];
  const extra = step.moreSources ?? [];
  if (base.length === 0 && extra.length === 0) return null;
  const shown = expanded ? [...base, ...extra] : base;

  return (
    <div className="mt-2 flex flex-wrap items-center gap-1.5">
      {shown.map((src) => (
        <SourceBadge key={`${src.label}-${src.href ?? ""}`} source={src} />
      ))}
      {extra.length > 0 && (
        <button type="button" onClick={() => setExpanded((v) => !v)} className={tsMoreBtn}>
          {expanded ? labels.lessSources : labels.moreSources(extra.length)}
        </button>
      )}
    </div>
  );
}

function StepAxisDot({
  active,
  hasNext,
  reduced,
}: {
  active: boolean;
  hasNext: boolean;
  reduced: boolean;
}) {
  return (
    <div aria-hidden="true" className="relative flex w-4 shrink-0 flex-col items-center pt-1.5">
      {active ? (
        <motion.span
          animate={reduced ? undefined : { scale: [0.92, 1.15, 0.92], opacity: [0.75, 1, 0.75] }}
          transition={reduced ? { duration: 0 } : { duration: 1.3, repeat: Infinity }}
          className="z-[1] h-2 w-2 rounded-[2px] bg-trail-strong ring-4 ring-trail/20"
        />
      ) : (
        <span className="z-[1] h-1.5 w-1.5 rounded-full bg-muted-foreground/45" />
      )}
      {hasNext && <span className="mt-1.5 w-px flex-1 bg-border/80" />}
    </div>
  );
}

function TimelineStepRow(props: {
  step: ThinkingStep;
  active: boolean;
  hasNext: boolean;
  reduced: boolean;
  labels: SourceLabels;
}) {
  const { step, active, hasNext, reduced, labels } = props;
  return (
    <motion.li
      initial={reduced ? false : { opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={reduced ? { duration: 0 } : { duration: 0.24, ease: "easeOut" }}
      className="relative flex gap-2.5 pb-3.5 last:pb-0"
    >
      <StepAxisDot active={active} hasNext={hasNext} reduced={reduced} />
      <div className="min-w-0 flex-1">
        <p
          className={cn(
            "relative m-0 inline-block overflow-hidden text-[13px] leading-5",
            active ? "font-medium text-card-foreground" : "text-muted-foreground",
          )}
        >
          {step.label}
          {active && !reduced ? (
            <motion.span
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 w-12"
              style={{
                background:
                  "linear-gradient(90deg, transparent, color-mix(in oklab, var(--ui-card) 72%, transparent), transparent)",
              }}
              initial={{ left: "-30%" }}
              animate={{ left: "115%" }}
              transition={{ duration: 1.6, repeat: Infinity, ease: "linear" }}
            />
          ) : null}
        </p>
        <StepSources step={step} labels={labels} />
      </div>
    </motion.li>
  );
}

function TimelineDoneRow({ label, reduced }: { label: string; reduced: boolean }) {
  return (
    <motion.li
      initial={reduced ? false : { opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      transition={reduced ? { duration: 0 } : { duration: 0.2 }}
      className="relative flex items-center gap-2.5 pt-0.5"
    >
      <span
        aria-hidden="true"
        className="inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-trail-strong/15 text-trail-strong"
      >
        <Check size={11} strokeWidth={2.4} />
      </span>
      <span className="text-[13px] leading-5 font-medium text-card-foreground">{label}</span>
    </motion.li>
  );
}
function subscribeMotion(listener: () => void) {
  if (typeof window === "undefined") return () => {};
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", listener);
  return () => mq.removeEventListener("change", listener);
}

function useReducedMotionPref() {
  return useSyncExternalStore(
    subscribeMotion,
    () =>
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => false,
  );
}

const elapsedSince = (started: number) => Math.max(1, Math.round((Date.now() - started) / 1000));

/** 思考计时：未完成时每 500ms 刷新一次秒数 */
function useThinkingClock(finished: boolean, startedRef: { current: number }) {
  const [seconds, setSeconds] = useState(1);
  useEffect(() => {
    if (finished) return;
    if (startedRef.current === 0) startedRef.current = Date.now();
    const timer = window.setInterval(() => setSeconds(elapsedSince(startedRef.current)), 500);
    return () => window.clearInterval(timer);
  }, [finished, startedRef]);
  return { seconds, setSeconds };
}

/**
 * 步骤逐条出现。回调经 ref 读取最新值，避免计时器每次渲染被重置；
 * 新步骤追加到已完成的时间线时继续逐条展开。
 */
function useStepProgression(
  total: number,
  stepMs: number,
  loop: boolean,
  onFinish: (s: number) => void,
) {
  const instant = stepMs <= 0;
  const [visibleCount, setVisibleCount] = useState(instant ? total : Math.min(1, total));
  const [completedTotal, setCompletedTotal] = useState(instant || total === 0 ? total : -1);
  const startedRef = useRef(0);
  const finished = instant || total === 0 || (completedTotal >= total && visibleCount >= total);
  const { seconds, setSeconds } = useThinkingClock(finished, startedRef);
  const finishRef = useRef(onFinish);
  useEffect(() => {
    finishRef.current = onFinish;
  });

  useEffect(() => {
    if (instant || total === 0) return;
    if (finished) {
      if (!loop) return;
      const restart = window.setTimeout(() => {
        startedRef.current = Date.now();
        setSeconds(1);
        setVisibleCount(1);
        setCompletedTotal(-1);
      }, 2800);
      return () => window.clearTimeout(restart);
    }
    const timer = window.setTimeout(
      () => {
        if (visibleCount < total) return setVisibleCount((c) => c + 1);
        const elapsed = elapsedSince(startedRef.current);
        setSeconds(elapsed);
        setCompletedTotal(total);
        finishRef.current(elapsed);
      },
      Math.max(120, stepMs),
    );
    return () => window.clearTimeout(timer);
  }, [visibleCount, finished, total, stepMs, loop, instant, setSeconds]);

  return { visibleCount: instant ? total : Math.min(visibleCount, total), finished, seconds };
}

function StateHeaderButton(props: {
  surface: ThinkingStateSurface;
  collapsed: boolean;
  finished: boolean;
  seconds: number;
  reduced: boolean;
  labels: ThinkingStateLabels;
  controlsId?: string;
  onToggle: () => void;
}) {
  const { surface, collapsed, finished, seconds, reduced, labels, controlsId, onToggle } = props;
  const Chevron = collapsed ? ChevronRight : ChevronDown;
  return (
    <button
      type="button"
      aria-expanded={!collapsed}
      aria-controls={controlsId}
      onClick={onToggle}
      data-slot="thinking-state-header"
      className={tsHeaderBtn}
    >
      {surface === "clean" ? (
        <PixelGridMark active={!finished} reduced={reduced} />
      ) : (
        <Chevron size={14} aria-hidden="true" className="shrink-0 text-muted-foreground" />
      )}
      <span className="tabular-nums">
        {finished ? labels.thought(seconds) : labels.thinking(seconds)}
      </span>
      {surface === "clean" && (
        <Chevron
          size={13}
          aria-hidden="true"
          className={cn(
            "shrink-0 text-muted-foreground transition-opacity",
            collapsed ? "opacity-80" : "opacity-0 group-hover/ts:opacity-80",
          )}
        />
      )}
    </button>
  );
}

/** 去掉组件自身的属性，剩余原生属性透传到根节点 */
function nativeDivProps<TSource>(props: ThinkingStateProps<TSource>) {
  const {
    data: _data,
    adapter: _adapter,
    status: _status,
    error: _error,
    onRetry: _onRetry,
    loadingState: _loadingState,
    emptyState: _emptyState,
    errorState: _errorState,
    stepMs: _stepMs,
    loop: _loop,
    collapseOnDone: _collapseOnDone,
    expanded: _expanded,
    defaultExpanded: _defaultExpanded,
    onExpandedChange: _onExpandedChange,
    onDone: _onDone,
    surface: _surface,
    labels: _labels,
    className: _className,
    ...rest
  } = props;
  return rest;
}

/** 时间线展开状态的受控 / 非受控合一 */
function useExpanded(props: ThinkingStateBaseProps) {
  const [inner, setInner] = useState(props.defaultExpanded ?? true);
  const expanded = props.expanded ?? inner;
  const setExpanded = (next: boolean) => {
    if (props.expanded === undefined) setInner(next);
    props.onExpandedChange?.(next);
  };
  return { expanded, setExpanded };
}

interface TimelineProps {
  listId: string;
  steps: readonly ThinkingStep[];
  finished: boolean;
  reduced: boolean;
  labels: ThinkingStateLabels;
}

const ThinkingTimeline = ({ listId, steps, finished, reduced, labels }: TimelineProps) => (
  <ol
    id={listId}
    aria-live="polite"
    data-slot="thinking-state-timeline"
    className="m-0 mt-2 list-none pl-1"
  >
    {steps.map((step, idx) => (
      <TimelineStepRow
        key={step.id}
        step={step}
        active={!finished && idx === steps.length - 1}
        hasNext={idx < steps.length - 1 || finished}
        reduced={reduced}
        labels={labels}
      />
    ))}
    {finished && <TimelineDoneRow label={labels.done} reduced={reduced} />}
  </ol>
);

function ThinkingStateBody({
  props,
  status,
  labels,
  listId,
  steps,
  finished,
  reduced,
}: {
  props: ThinkingStateBaseProps;
  status: ReturnType<typeof resolveDataStatus>;
  labels: ThinkingStateLabels;
  listId: string;
  steps: readonly ThinkingStep[];
  finished: boolean;
  reduced: boolean;
}) {
  return (
    <DataState
      status={status}
      error={props.error}
      onRetry={props.onRetry}
      loadingState={props.loadingState}
      emptyState={props.emptyState}
      errorState={props.errorState}
      labels={labels}
      skeletonRows={3}
    >
      <ThinkingTimeline
        listId={listId}
        steps={steps}
        finished={finished}
        reduced={reduced}
        labels={labels}
      />
    </DataState>
  );
}

function useThinkingStateModel<TSource>(props: ThinkingStateProps<TSource>) {
  const steps = useAdaptedData(props) ?? [];
  const status = resolveDataStatus(props.status, steps.length === 0);
  const labels = useMemo(
    () => ({ ...DEFAULT_THINKING_STATE_LABELS, ...props.labels }),
    [props.labels],
  );
  const { expanded, setExpanded } = useExpanded(props);
  const progress = useStepProgression(
    status === "success" ? steps.length : 0,
    props.stepMs ?? 1300,
    props.loop ?? false,
    (seconds) => {
      props.onDone?.(seconds);
      if (props.collapseOnDone) setExpanded(false);
    },
  );
  const finished = status === "loading" ? false : progress.finished;
  return { steps, status, labels, expanded, setExpanded, progress, finished };
}

export function ThinkingState<TSource = ThinkingStep[]>(props: ThinkingStateProps<TSource>) {
  const reduced = useReducedMotionPref();
  const listId = useId();
  const surface = props.surface ?? "clean";
  const m = useThinkingStateModel(props);

  return (
    <div
      {...nativeDivProps(props)}
      aria-busy={m.status === "loading" || undefined}
      data-slot="thinking-state"
      data-surface={surface}
      data-status={m.status}
      data-finished={m.finished ? "true" : "false"}
      className={cn(tsRoot, props.className)}
    >
      <StateHeaderButton
        surface={surface}
        collapsed={!m.expanded}
        finished={m.finished}
        seconds={m.progress.seconds}
        reduced={reduced}
        labels={m.labels}
        controlsId={m.expanded && m.status === "success" ? listId : undefined}
        onToggle={() => m.setExpanded(!m.expanded)}
      />
      {m.expanded && (
        <ThinkingStateBody
          props={props}
          status={m.status}
          labels={m.labels}
          listId={listId}
          steps={m.steps.slice(0, m.progress.visibleCount)}
          finished={m.finished}
          reduced={reduced}
        />
      )}
    </div>
  );
}
