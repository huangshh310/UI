// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * DecisionLoop：事件分流决策环。事件、动作与模型由使用者提供（data，可经 adapter 转换），
 * 组件负责依次检查置信度阈值与业务规则、展示自动执行或人工复核的分流结果、轮播与状态视图。
 */

import {
  DEFAULT_DATA_STATE_LABELS,
  DataState,
  resolveDataStatus,
  type DataSourceProps,
  type DataStateLabels,
  type DataStatus,
  type DataStatusProps,
  useAdaptedData,
} from "@/components/ui/data-state";
import { cn } from "@/lib/utils";
import {
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Code2,
  CornerLeftUp,
  Cpu,
  Minus,
  Pause,
  Play,
  UserRound,
  X,
} from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import {
  type ComponentProps,
  type ReactNode,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";

export const decisionLoopVariants =
  "@container/loop mx-auto box-border w-full min-w-0 max-w-[760px] font-sans text-xs leading-4 text-card-foreground [&_*]:box-border";
export const loopButton =
  "m-0 inline-flex shrink-0 cursor-pointer appearance-none items-center justify-center gap-1 rounded-md border-0 bg-transparent p-1 font-[inherit] text-inherit outline-none hover:bg-muted focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring aria-disabled:cursor-default aria-disabled:text-muted-foreground";
export const loopPanel =
  "relative z-[1] min-w-0 rounded-lg bg-card p-2.5 shadow-sm ring-1 ring-border/40";
export interface LoopField {
  label: string;
  value: ReactNode;
  icon?: ReactNode;
}
export interface LoopEvent {
  id: string;
  title: string;
  text?: string;
  source?: { name: string; logo?: ReactNode };
  fields?: readonly LoopField[];
  decision: { choice: string; scores: Record<string, number> };
  outcome?: "right" | "wrong";
}
export interface LoopAction {
  id: string;
  label: string;
  via?: string;
  logo?: ReactNode;
  count?: number;
}
export interface LoopRule {
  id: string;
  code: string;
  why?: string;
  test: (event: LoopEvent) => boolean;
}
export interface LoopModel {
  id: string;
  name: string;
  subtitle?: string;
  logo?: ReactNode;
  details?: readonly LoopField[];
}

/** 组件数据模型：待分流事件、可自动执行的动作与做出判断的模型 */
export interface DecisionLoopData {
  events: readonly LoopEvent[];
  actions: readonly LoopAction[];
  /** 打分模型；省略时以 labels.model 作为节点名称 */
  model?: LoopModel;
}

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface DecisionLoopLabels extends DataStateLabels {
  /** 未提供 model 时的模型节点名称 */
  model: string;
  /** 人工复核节点的默认名称 */
  review: string;
  /** 事件未提供 source 时的来源名称 */
  request: string;
  input: string;
  typedOutput: string;
  choice: string;
  rules: string;
  rulesHint: string;
  scoreRule: string;
  scoreWhy: string;
  thenLabel: string;
  actAlone: string;
  elseLabel: string;
  askPerson: string;
  notChecked: string;
  passed: string;
  failed: string;
  lower: string;
  raise: string;
  previous: string;
  next: string;
  play: string;
  pause: string;
  learn: string;
  position: (index: number, total: number) => string;
  eventCount: (count: string) => string;
  routing: (event: string, choice: string, score: string, target: string) => string;
}

export interface DecisionLoopBaseProps
  extends Omit<ComponentProps<"div">, "children">, DataStatusProps {
  rules?: readonly LoopRule[];
  /** 人工复核节点；label 省略时使用 labels.review */
  review?: Partial<Omit<LoopAction, "id">>;
  threshold?: number;
  defaultThreshold?: number;
  onThresholdChange?: (value: number) => void;
  /** 受控的当前事件索引 */
  activeIndex?: number;
  /** 非受控的初始事件索引 */
  defaultActiveIndex?: number;
  onActiveIndexChange?: (index: number) => void;
  /** 是否自动轮播事件；减少动态效果时默认暂停 */
  autoPlay?: boolean;
  onRoute?: (event: LoopEvent, to: string) => void;
  /** 覆盖动作计数格式 */
  formatValue?: (value: number) => string;
  /** 覆盖组件内部文案 */
  labels?: Partial<DecisionLoopLabels>;
}

export type DecisionLoopProps<TSource = DecisionLoopData> = DecisionLoopBaseProps &
  DataSourceProps<DecisionLoopData, TSource>;
interface GuardProps {
  threshold: number;
  change: (delta: number) => void;
  rules: readonly LoopRule[];
  result: Outcome;
  labels: DecisionLoopLabels;
}
function LoopGuards({ threshold, change, rules, result, labels }: GuardProps) {
  const checks = [{ id: "score", code: labels.scoreRule, why: labels.scoreWhy }, ...rules];
  return (
    <section className={loopPanel} data-slot="decision-loop-rules">
      <div className="absolute bottom-full left-1/2 hidden h-7 w-px bg-trail/40 @min-[760px]/loop:block" />
      <div className="flex items-center gap-2 px-1 py-1.5">
        <Code2 size={15} aria-hidden />
        <div>
          <b className="block font-medium">{labels.rules}</b>
          <span className="text-muted-foreground">{labels.rulesHint}</span>
        </div>
      </div>
      {checks.map((rule, i) => {
        const value = result.results[i];

        return (
          <div key={rule.id} title={rule.why} className="bg-muted/40 px-2 py-0.5">
            <div className="flex min-h-7 items-center gap-1.5">
              <span
                className={cn(
                  "rounded-sm px-1 font-mono text-[10px]",
                  i === 0 ? "bg-destructive/10 text-destructive" : "bg-warning/10 text-warning",
                )}
              >
                {i === 0 ? "IF" : "AND"}
              </span>
              <RuleResult value={value} labels={labels} />
              <code className="truncate" title={rule.code}>
                {rule.code}
              </code>
              {i === 0 && <Threshold threshold={threshold} change={change} labels={labels} />}
            </div>
          </div>
        );
      })}
      <div className="flex flex-wrap gap-2 rounded-b-md bg-muted/40 p-2 text-[11px]">
        <span className="text-success">{labels.thenLabel}</span> {labels.actAlone}{" "}
        <span className="text-muted-foreground">{labels.elseLabel}</span> {labels.askPerson}
      </div>
    </section>
  );
}

function RuleResult({
  value,
  labels,
}: {
  value: boolean | null | undefined;
  labels: DecisionLoopLabels;
}) {
  const Icon = value === null ? Minus : value ? Check : X;
  return (
    <>
      {" "}
      <Icon
        aria-hidden
        size={14}
        className={cn(
          "order-last ml-auto shrink-0",
          value === null ? "text-muted-foreground" : value ? "text-success" : "text-destructive",
        )}
      />
      <span className="sr-only">
        {value === null ? labels.notChecked : value ? labels.passed : labels.failed}
      </span>
    </>
  );
}
function Threshold({
  threshold,
  change,
  labels,
}: Pick<GuardProps, "threshold" | "change" | "labels">) {
  return (
    <div className="ml-auto flex shrink-0 items-center rounded-md bg-muted tabular-nums">
      <button
        type="button"
        className={loopButton}
        aria-label={labels.lower}
        aria-disabled={threshold <= 0.5}
        onClick={() => change(-0.05)}
      >
        <ChevronDown size={12} />
      </button>
      {threshold.toFixed(2)}
      <button
        type="button"
        className={loopButton}
        aria-label={labels.raise}
        aria-disabled={threshold >= 0.95}
        onClick={() => change(0.05)}
      >
        <ChevronUp size={12} />
      </button>
    </div>
  );
}
interface Outcome {
  event: LoopEvent;
  score: number;
  choice?: LoopAction;
  results: (boolean | null)[];
  target: string;
}
function evaluateLoop(
  event: LoopEvent,
  actions: readonly LoopAction[],
  rules: readonly LoopRule[],
  threshold: number,
): Outcome {
  const { choice: id, scores } = event.decision;
  const choice = actions.find((action) => action.id === id);
  const score = Object.hasOwn(scores, id) ? scores[id]! : 0;
  let passed = !!choice && score >= threshold;
  const results: (boolean | null)[] = [passed];
  for (const rule of rules) {
    if (!passed) {
      results.push(null);
      continue;
    }
    passed = rule.test(event);
    results.push(passed);
  }
  return { event, score, choice, results, target: passed ? id : "review" };
}
function scoreBound(score: number) {
  return Math.min(0.95, Math.max(0.5, Math.round(score * 100) / 100));
}
const loopCount = new Intl.NumberFormat("en-US", {
  notation: "compact",
  maximumFractionDigits: 1,
});

export const DEFAULT_DECISION_LOOP_LABELS: DecisionLoopLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  loading: "Loading events",
  empty: "Waiting for events",
  error: "Could not load events",
  retry: "Retry",
  model: "Model",
  review: "Human review",
  request: "Request",
  input: "Input",
  typedOutput: "Typed output",
  choice: "Choice",
  rules: "Rules",
  rulesHint: "Code, before anything happens",
  scoreRule: "score ≥",
  scoreWhy: "Below the threshold, ask a person.",
  thenLabel: "THEN",
  actAlone: "Act alone",
  elseLabel: "ELSE",
  askPerson: "Ask a person",
  notChecked: "Not checked",
  passed: "Passed",
  failed: "Failed",
  lower: "Lower",
  raise: "Raise",
  previous: "Previous",
  next: "Next",
  play: "Play",
  pause: "Pause",
  learn: "Learn",
  position: (index, total) => `${index} of ${total}`,
  eventCount: (count) => `${count} events`,
  routing: (event, choice, score, target) => `${event}: ${choice} at ${score} → ${target}`,
};

/** 默认计数格式：一万以上紧凑显示；可经 formatValue 覆盖 */
function formatLoopCount(count: number) {
  return count >= 10000 ? loopCount.format(count) : count.toLocaleString("en-US");
}
/** 节点共享的展示配置：文案与计数格式 */
interface LoopView {
  labels: DecisionLoopLabels;
  format: (value: number) => string;
}
function Info({
  children,
  detail,
  label,
}: {
  children: ReactNode;
  detail: ReactNode;
  label: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const id = useId();
  const [open, set] = useState(false);
  useEffect(() => {
    if (!open) return;
    function outside(e: PointerEvent) {
      if (!ref.current?.contains(e.target as Node)) set(false);
    }
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, [open]);
  return (
    <div ref={ref} className="relative min-w-0">
      <button
        type="button"
        title={label}
        aria-expanded={open}
        aria-controls={open ? id : undefined}
        onClick={() => set(!open)}
        onKeyDown={(e) => {
          if (e.key === "Escape") set(false);
        }}
        onBlur={() => set(false)}
        className={cn(loopButton, "w-full min-w-0 justify-start gap-2 text-left")}
      >
        {children}
      </button>
      {open && (
        <div
          id={id}
          className="absolute top-full right-0 z-(--ui-z-popover) mt-1 w-52 max-w-[90vw] rounded-lg bg-popover p-3 text-popover-foreground shadow-lg ring-1 ring-border"
        >
          <strong>{label}</strong>
          {detail}
        </div>
      )}
    </div>
  );
}
interface LoopInputProps {
  event: Outcome["event"];
  labels: DecisionLoopLabels;
  children: ReactNode;
}
function LoopInput({ event, labels, children }: LoopInputProps) {
  return (
    <section className={cn(loopPanel, "p-1.5")} data-slot="decision-loop-input">
      <div className="flex items-center gap-2 px-2 py-1.5">
        <span className="grid size-6 place-items-center rounded-md bg-trail/10 text-trail-strong">
          {event.source?.logo}
        </span>
        <div className="min-w-0">
          <b className="block truncate font-medium">{event.source?.name ?? labels.request}</b>
          <div className="text-muted-foreground">{labels.input}</div>
        </div>
      </div>
      {children}
      <div className="rounded-md bg-muted/40 p-2.5">
        <div className="truncate font-medium" title={event.title}>
          {event.title}
        </div>
        <p className="my-2 line-clamp-4 text-muted-foreground">{event.text}</p>
        <div className="flex flex-wrap gap-1">
          {event.fields?.map((f, i) => (
            <span
              key={f.label}
              className={cn(
                "rounded-sm px-1 py-0.5 text-[10px]",
                i === 0
                  ? "bg-trail/10 text-trail-strong"
                  : i === 1
                    ? "bg-info/10 text-info"
                    : "bg-success/10 text-success",
              )}
            >
              {f.label} {f.value}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
interface LoopScoringProps {
  result: Outcome;
  actions: readonly LoopAction[];
  model: LoopModel;
  labels: DecisionLoopLabels;
}
function LoopScoring({ result, actions, model, labels }: LoopScoringProps) {
  const scores = result.event.decision.scores;
  return (
    <section className={loopPanel} data-slot="decision-loop-scoring">
      <InputPath />
      <ModelInfo model={model} labels={labels} />
      <div className="my-1 flex items-center gap-2 rounded-md bg-muted/60 p-2 text-muted-foreground">
        {labels.choice} <b className="font-medium text-card-foreground">{result.choice?.label}</b>
        <span className="ml-auto rounded-sm bg-trail/10 px-1 text-trail-strong">
          {result.score.toFixed(2)}
        </span>
      </div>
      {actions.map((a) => {
        const score = Object.hasOwn(scores, a.id) ? scores[a.id]! : 0;
        return (
          <div
            key={a.id}
            className={cn(
              "mt-1 grid grid-cols-[16px_1fr_34%_32px] items-center gap-1 text-muted-foreground",
              result.choice === a && "font-medium text-card-foreground",
            )}
          >
            <span className="[&_svg]:size-3.5">{a.logo}</span>
            <span className="truncate" title={a.label}>
              {a.label}
            </span>
            <span className="order-last text-right tabular-nums">{score.toFixed(2)}</span>
            <span className="h-1 overflow-hidden rounded-full bg-muted">
              <span
                className="block h-full rounded-full bg-trail/75 transition-[width] motion-reduce:transition-none"
                style={{ width: score * 100 + "%" }}
              />
            </span>
          </div>
        );
      })}
    </section>
  );
}
function LoopActions({
  actions,
  result,
  view,
}: {
  actions: readonly LoopAction[];
  result: Outcome;
  view: LoopView;
}) {
  const reduce = useReducedMotion();
  return (
    <div className="relative grid min-w-0 gap-3" data-slot="decision-loop-actions">
      {actions.map((a, i) => {
        const active = a.id === result.target;

        const y = (actions.length - 1) * 32 + 125 - i * 64;
        return (
          <div
            key={a.id}
            className={cn(
              loopPanel,
              "flex h-[52px] items-center p-1.5 [&>div]:w-full",
              active && (a.id === "review" ? "ring-warning/50" : "ring-trail/30"),
            )}
          >
            <svg
              width="40"
              height="52"
              aria-hidden
              className={cn(
                "pointer-events-none absolute top-0 right-full hidden overflow-visible text-trail/25 @min-[760px]/loop:block",
                active && (a.id === "review" ? "text-warning" : "text-trail/65"),
              )}
            >
              <motion.path
                key={result.event.id}
                d={"M0 " + y + " H10 Q20 " + y + " 20 " + (y - 10) + " V36 Q20 26 30 26 H40"}
                fill="none"
                stroke="currentColor"
                strokeWidth={active ? 2 : 1}
                initial={false}
                animate={{ pathLength: reduce || !active ? 1 : [0, 1] }}
              />
            </svg>
            <TargetDetail a={a} active={active} result={result} view={view} />
          </div>
        );
      })}
    </div>
  );
}

function ModelInfo({ model, labels }: { model: LoopModel; labels: DecisionLoopLabels }) {
  return (
    <Info
      label={model.name}
      detail={
        <>
          {model.details?.map((d) => (
            <div key={d.label} className="mt-2 flex justify-between gap-2">
              <span>
                {d.icon}
                {d.label}
              </span>
              <span>{d.value}</span>
            </div>
          ))}
          <div className="mt-1">{model.subtitle}</div>
        </>
      }
    >
      {model.logo ?? <Cpu aria-hidden className="shrink-0 text-trail-strong" size={16} />}
      <span className="min-w-0">
        <span title={model.name} className="block truncate font-medium">
          {model.name}
        </span>
        <span className="block truncate text-muted-foreground">{model.subtitle}</span>
      </span>
      <span className="ml-auto rounded-md bg-muted px-1.5 py-0.5 text-[10px]">
        {labels.typedOutput}
      </span>
    </Info>
  );
}

interface TargetDetailProps {
  a: LoopAction;
  active: boolean;
  result: Outcome;
  view: LoopView;
}
function TargetDetail({ a, active, result, view }: TargetDetailProps) {
  const count = a.count ?? 0;
  return (
    <Info
      label={a.label}
      detail={
        <>
          <div>{a.via}</div>
          <div className="mt-1">{view.labels.eventCount(view.format(count))}</div>
          {active && result.event.title}
        </>
      }
    >
      {a.logo ?? <UserRound size={14} aria-hidden />}
      <span className="min-w-0 flex-1">
        <span title={a.label} className="block truncate font-medium">
          {a.label}
        </span>
        <span className="block truncate text-muted-foreground">{a.via}</span>
      </span>
      {a.count !== undefined && (
        <span className="text-muted-foreground tabular-nums">{view.format(count)}</span>
      )}
    </Info>
  );
}

function InputPath() {
  return (
    <svg
      aria-hidden
      className="pointer-events-none absolute top-1/2 right-full hidden h-[114px] w-10 overflow-visible text-trail/65 @min-[760px]/loop:block"
    >
      <path stroke="currentColor" fill="none" d="M0 114 H10 Q20 114 20 104 V10 Q20 0 30 0 H40" />
      <circle cx="40" cy="0" r="3" fill="var(--ui-card)" stroke="currentColor" />
    </svg>
  );
}
const subscribeMotion = () => () => {};

type PlaybackOptions = Pick<
  DecisionLoopBaseProps,
  "activeIndex" | "defaultActiveIndex" | "onActiveIndexChange"
>;

interface Playback {
  index: number;
  running: boolean;
  toggle: () => void;
  step: (delta: number) => void;
}

/** 事件轮播：当前索引支持受控与非受控，自动播放由内部计时器推进 */
function usePlayback(size: number, auto: boolean, options: PlaybackOptions): Playback {
  const motionPreference = useReducedMotion();
  const reduced = useSyncExternalStore(
    subscribeMotion,
    () => motionPreference,
    () => false,
  );
  const [play, setPlay] = useState<boolean>();
  const [inner, setInner] = useState(options.defaultActiveIndex ?? 0);
  const running = play ?? (auto && !reduced);
  const count = Math.max(1, size);
  const index = (((options.activeIndex ?? inner) % count) + count) % count;
  const { activeIndex, onActiveIndexChange } = options;
  const go = (next: number) => {
    if (activeIndex === undefined) setInner(next);
    onActiveIndexChange?.(next);
  };
  // 每次换页后重新计时：受控模式下索引由外部回写，计时器读取的始终是最新索引
  useEffect(() => {
    if (!running || size < 2) return;
    const timer = setTimeout(() => {
      const next = (index + 1) % size;
      if (activeIndex === undefined) setInner(next);
      onActiveIndexChange?.(next);
    }, 4500);
    return () => clearTimeout(timer);
  }, [running, size, index, activeIndex, onActiveIndexChange]);
  function step(delta: number) {
    setPlay(false);
    go((index + delta + size) % size);
  }
  return { index, running, toggle: () => setPlay(!running), step };
}

interface ControlsProps extends Playback {
  size: number;
  labels: DecisionLoopLabels;
}

function Controls({ step, running, toggle, index, size, labels }: ControlsProps) {
  const Icon = running ? Pause : Play;
  return (
    <div
      className="absolute top-2 right-2 flex items-center gap-1 text-muted-foreground"
      data-slot="decision-loop-controls"
    >
      {!running && (
        <>
          <button
            type="button"
            className={loopButton}
            onClick={() => step(-1)}
            aria-label={labels.previous}
          >
            <ChevronLeft size={12} />
          </button>
          <span className="sr-only">{labels.position(index + 1, size)}</span>
          <button
            type="button"
            className={loopButton}
            onClick={() => step(1)}
            aria-label={labels.next}
          >
            <ChevronRight size={12} />
          </button>
        </>
      )}
      <button
        type="button"
        className={loopButton}
        aria-label={running ? labels.pause : labels.play}
        onClick={toggle}
      >
        <Icon size={11} fill="currentColor" aria-hidden />
      </button>
    </div>
  );
}
const noRules: readonly LoopRule[] = [];

/** 去掉组件自身的属性，剩余原生属性透传到根节点 */
function nativeDivProps<TSource>(props: DecisionLoopProps<TSource>) {
  const {
    data: _data,
    adapter: _adapter,
    status: _status,
    error: _error,
    onRetry: _onRetry,
    loadingState: _loadingState,
    emptyState: _emptyState,
    errorState: _errorState,
    rules: _rules,
    review: _review,
    threshold: _threshold,
    defaultThreshold: _defaultThreshold,
    onThresholdChange: _onThresholdChange,
    activeIndex: _activeIndex,
    defaultActiveIndex: _defaultActiveIndex,
    onActiveIndexChange: _onActiveIndexChange,
    autoPlay: _autoPlay,
    onRoute: _onRoute,
    formatValue: _formatValue,
    labels: _labels,
    className: _className,
    ...rest
  } = props;
  return rest;
}

function useNotify(result: Outcome | undefined, notify: DecisionLoopBaseProps["onRoute"]) {
  const last = useRef<string>("");
  useEffect(() => {
    if (!result) {
      last.current = "";
      return;
    }
    const key = JSON.stringify([result.event.id, result.target]);
    if (last.current === key) return;
    last.current = key;
    notify?.(result.event, result.target);
  }, [notify, result]);
}

function useThreshold({
  threshold,
  defaultThreshold = 0.85,
  onThresholdChange,
}: DecisionLoopBaseProps) {
  const [manual, set] = useState(defaultThreshold);
  const value = scoreBound(threshold ?? manual);
  function change(delta: number) {
    const next = scoreBound(value + delta);
    if (next === value) return;
    if (threshold === undefined) set(next);
    onThresholdChange?.(next);
  }
  return { value, change };
}

function RoutingStatus({
  result,
  target,
  labels,
}: {
  result: Outcome;
  target?: string;
  labels: DecisionLoopLabels;
}) {
  return (
    <output className="sr-only">
      {labels.routing(
        result.event.title,
        result.choice?.label ?? "",
        result.score.toFixed(2),
        target ?? "",
      )}
    </output>
  );
}

function LearnPath({ label }: { label: string }) {
  return (
    <div
      className="pointer-events-none absolute right-[13%] bottom-3 left-[16%] hidden h-[30%] rounded-b-lg border-0 border-x border-b border-dashed border-trail/40 @min-[760px]/loop:block"
      aria-hidden
    >
      <span className="absolute bottom-0 left-1/2 flex -translate-x-1/2 translate-y-1/2 items-center gap-1 rounded-md bg-card px-2 text-[11px] text-trail-strong">
        <CornerLeftUp size={10} />
        {label}
      </span>
    </div>
  );
}

interface LoopStageProps {
  data: DecisionLoopData;
  props: DecisionLoopBaseProps;
  view: LoopView;
}

function LoopStage({ data, props, view }: LoopStageProps) {
  const { events, actions } = data;
  const { labels } = view;
  const rules = props.rules ?? noRules;
  const playback = usePlayback(events.length, props.autoPlay ?? true, props);
  const event = events[playback.index];
  const { value, change } = useThreshold(props);
  const result = useMemo(
    () => event && evaluateLoop(event, actions, rules, value),
    [event, actions, rules, value],
  );
  useNotify(result, props.onRoute);
  const destinations: LoopAction[] = [
    ...actions,
    { ...props.review, label: props.review?.label ?? labels.review, id: "review" },
  ];
  if (!result) return null;
  return (
    <>
      <div className="relative grid items-center gap-4 @min-[760px]/loop:grid-cols-[1.25fr_1.25fr_1fr] @min-[760px]/loop:gap-10 @min-[760px]/loop:pb-10">
        <LoopInput event={result.event} labels={labels}>
          <Controls {...playback} size={events.length} labels={labels} />
        </LoopInput>
        <div className="relative grid min-w-0 gap-7">
          <LoopScoring
            actions={actions}
            model={data.model ?? { id: "model", name: labels.model }}
            result={result}
            labels={labels}
          />
          <LoopGuards
            rules={rules}
            threshold={value}
            change={change}
            result={result}
            labels={labels}
          />
        </div>
        <LoopActions result={result} actions={destinations} view={view} />
        <LearnPath label={labels.learn} />
      </div>
      <RoutingStatus
        result={result}
        target={destinations.find((d) => d.id === result.target)?.label}
        labels={labels}
      />
    </>
  );
}

export function DecisionLoop<TSource = DecisionLoopData>(props: DecisionLoopProps<TSource>) {
  const data = useAdaptedData(props);
  const status: DataStatus = resolveDataStatus(props.status, !data || data.events.length === 0);
  const labels = useMemo(
    () => ({ ...DEFAULT_DECISION_LOOP_LABELS, ...props.labels }),
    [props.labels],
  );
  const view: LoopView = { labels, format: props.formatValue ?? formatLoopCount };
  return (
    <div
      {...nativeDivProps(props)}
      aria-busy={status === "loading" || undefined}
      className={cn(decisionLoopVariants, props.className)}
      data-slot="decision-loop"
      data-status={status}
    >
      <DataState
        status={status}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={labels}
      >
        {data && <LoopStage data={data} props={props} view={view} />}
      </DataState>
    </div>
  );
}
