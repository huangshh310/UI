// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * DecisionPipeline：逐步展示结构化模型调用的决策流水线。步骤与请求运行结果由使用者提供
 * （data，可经 adapter 转换），组件负责逐步播放、阶段详情展开、请求切换回调与加载 / 空 / 错误状态。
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
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  FileSearch,
  GitFork,
  LucideSparkles,
  MessageSquare,
  Pause,
  Play,
  UserRound,
} from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import {
  type ComponentProps,
  type ReactNode,
  useEffect,
  useId,
  useMemo,
  useState,
  useSyncExternalStore,
} from "react";

export const decisionPipelineVariants =
  "@container/pipeline mx-auto box-border w-full min-w-0 max-w-[756px] font-sans text-xs leading-4 text-card-foreground [&_*]:box-border";
export const pipeCard =
  "relative flex min-h-[158px] w-full min-w-0 flex-col items-stretch justify-start gap-0.5 rounded-lg bg-card p-1.5 text-left shadow-sm ring-1 ring-border/40";
export const pipeButton =
  "m-0 cursor-pointer appearance-none rounded-md border-0 bg-transparent p-1 font-[inherit] text-inherit outline-none hover:bg-muted focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";
export const pipeTrack =
  "relative grid grid-cols-1 gap-12 @min-[720px]/pipeline:grid-cols-3 @min-[720px]/pipeline:gap-x-[84px] @min-[720px]/pipeline:gap-y-[76px]";
export type PipeStepKind = string;
export type PipeStepStatus = "waiting" | "working" | "done" | "skipped";
export interface PipeStep {
  id: string;
  kind: PipeStepKind;
  label: string;
  ask?: string;
}
export interface PipeResult {
  value: string;
  score?: number;
  wire?: string;
  ask?: string;
  missing?: boolean;
  ms: number;
  cost: number;
}
export interface PipeSource {
  name: string;
  logo?: ReactNode;
}
export interface PipeAction {
  label: string;
  via?: string;
  logo?: ReactNode;
  status: string;
  person?: string | boolean;
}
export interface PipeRun {
  id: string;
  title: string;
  source?: PipeSource;
  text?: string;
  results: Record<string, PipeResult>;
  action: PipeAction;
}

/** 组件数据模型：流水线步骤与逐条请求的运行结果 */
export interface DecisionPipelineData {
  steps: readonly PipeStep[];
  runs: readonly PipeRun[];
}

/** 最终动作节点在 expandedStage 中使用的标识 */
export type PipeActionStageId = "action";

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface DecisionPipelineLabels extends DataStateLabels {
  /** 步骤类型的副标题，未登记的类型直接显示 kind */
  kinds: Readonly<Record<string, string>>;
  statuses: Readonly<Record<PipeStepStatus, string>>;
  request: string;
  input: string;
  inputWire: string;
  received: string;
  passedOn: string;
  skipped: string;
  notInInput: string;
  result: string;
  asks: string;
  calls: string;
  answer: string;
  working: string;
  play: string;
  pause: string;
  previous: string;
  next: string;
  position: (index: number, total: number) => string;
  summary: (calls: number, duration: string, cost: string) => string;
  outcome: (title: string, action: string, status: string) => string;
}

export interface DecisionPipelineBaseProps
  extends Omit<ComponentProps<"div">, "children">, DataStatusProps {
  /** 是否自动逐步播放；减少动态效果时直接展示完成状态 */
  autoPlay?: boolean;
  /** 受控的当前请求索引 */
  activeIndex?: number;
  /** 非受控的初始请求索引 */
  defaultActiveIndex?: number;
  /** 切换请求（手动或自动轮播）时触发 */
  onActiveIndexChange?: (index: number, run: PipeRun) => void;
  /** 受控的展开阶段：步骤 id 或 "action"，null 表示全部收起 */
  expandedStage?: string | null;
  /** 非受控的初始展开阶段 */
  defaultExpandedStage?: string | null;
  /** 展开或收起阶段详情时触发 */
  onExpandedStageChange?: (stage: string | null) => void;
  /** 覆盖耗时格式 */
  formatDuration?: (ms: number) => string;
  /** 覆盖费用格式 */
  formatValue?: (cost: number) => string;
  /** 覆盖组件内部文案 */
  labels?: Partial<DecisionPipelineLabels>;
}

export type DecisionPipelineProps<TSource = DecisionPipelineData> = DecisionPipelineBaseProps &
  DataSourceProps<DecisionPipelineData, TSource>;
export const DEFAULT_DECISION_PIPELINE_LABELS: DecisionPipelineLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  loading: "Loading requests",
  empty: "No requests",
  error: "Could not load requests",
  retry: "Retry",
  kinds: { extract: "Extraction", check: "Fact check", infer: "Inference", route: "Decision" },
  statuses: { waiting: "waiting", working: "working", done: "done", skipped: "skipped" },
  request: "Request",
  input: "Input",
  inputWire: "text",
  received: "Received",
  passedOn: "Passed on",
  skipped: "Skipped",
  notInInput: "Not in input",
  result: "Result",
  asks: "Asks",
  calls: "Calls",
  answer: "Answer",
  working: "Working…",
  play: "Play",
  pause: "Pause",
  previous: "Previous",
  next: "Next",
  position: (index, total) => `${index} / ${total}`,
  summary: (calls, duration, cost) =>
    `${calls} ${calls === 1 ? "call" : "calls"} in ${duration} for ${cost}`,
  outcome: (title, action, status) => `${title}: ${action}, ${status} · `,
};

const ACTION_STAGE: PipeActionStageId = "action";

function pipeDuration(ms: number) {
  if (ms >= 60000) return (ms / 60000).toFixed(1) + " min";
  if (ms >= 1000) return (ms / 1000).toFixed(1) + " s";
  return ms.toFixed(2) + " ms";
}
function pipeCost(value: number) {
  return (
    "$" +
    value.toLocaleString("en-US", {
      minimumFractionDigits: value >= 1 ? 2 : 5,
      maximumFractionDigits: value >= 1 ? 2 : 5,
    })
  );
}

/** 各部件共享的展示配置：文案与格式化 */
interface PipeView {
  labels: DecisionPipelineLabels;
  formatDuration: (ms: number) => string;
  formatCost: (cost: number) => string;
}

interface Stage {
  /** 步骤 id；最终动作节点为 "action" */
  id: string;
  label: string;
  kind: string;
  question?: string;
  value: string;
  wire: string;
  result?: PipeResult;
  status: PipeStepStatus;
  logo?: PipeRun["action"]["logo"];
}

function stageValues(
  result: PipeResult | undefined,
  progress: number,
  i: number,
  labels: DecisionPipelineLabels,
): Pick<Stage, "status" | "value" | "wire"> {
  if (!result) return { status: "skipped", value: labels.skipped, wire: labels.skipped };
  const status = progress > i ? "done" : progress === i ? "working" : "waiting";
  const value = result.missing ? labels.notInInput : result.value;
  return { status, value, wire: result.missing ? value : (result.wire ?? value) };
}

function pipelineStages(
  run: PipeRun,
  steps: readonly PipeStep[],
  progress: number,
  labels: DecisionPipelineLabels,
) {
  const stages: Stage[] = steps.map((step, i) => {
    const result = Object.hasOwn(run.results, step.id) ? run.results[step.id] : undefined;
    return {
      id: step.id,
      label: step.label,
      kind: step.kind,
      question: result?.ask ?? step.ask,
      result,
      ...stageValues(result, progress, i, labels),
    };
  });
  const { action } = run;
  stages.push({
    id: ACTION_STAGE,
    label: action.label,
    kind: action.person ? "review" : "action",
    logo: action.logo,
    question: action.via,
    value: action.status,
    status: progress >= steps.length ? "done" : "waiting",
    wire: String(stages.filter((stage) => stage.result).length),
  });
  return stages;
}
interface StageProps {
  node: Stage;
  incoming: string;
  open: boolean;
  toggle: () => void;
  view: PipeView;
}
function StageButton({ node, incoming, open, toggle, view }: StageProps) {
  const { labels } = view;
  const id = useId();
  const complete = node.status === "done";
  return (
    <>
      <button
        type="button"
        className={cn(
          pipeButton,
          pipeCard,
          "focus-visible:ring-ring",
          node.status === "working" && "bg-linear-to-l from-trail/10 to-card ring-trail/30",
          open && "ring-info",
        )}
        data-slot="decision-pipeline-stage"
        data-status={node.status}
        aria-expanded={open}
        aria-controls={open ? id : undefined}
        onClick={toggle}
        onBlur={() => {
          if (open) toggle();
        }}
      >
        <StageText node={node} view={view} />
      </button>
      {open && (
        <div
          id={id}
          className="relative z-(--ui-z-popover) mt-2 grid gap-1 rounded-lg bg-popover p-3 break-words text-popover-foreground shadow-lg ring-1 ring-border @min-[720px]/pipeline:absolute @min-[720px]/pipeline:inset-x-0"
        >
          <span className="text-muted-foreground">{labels.received}</span>
          {node.status === "waiting" ? labels.statuses.waiting : incoming}
          <span className="mt-1 text-muted-foreground">{labels.passedOn}</span>
          {complete ? node.wire : labels.statuses[node.status]}
        </div>
      )}
    </>
  );
}
function PipeWire({ turn, label }: { turn: boolean; label?: string }) {
  const reduce = useReducedMotion();
  return (
    <div
      aria-hidden
      className={cn(
        "pointer-events-none absolute top-full left-1/2 flex h-12 w-px items-center justify-center bg-trail/30",
        turn
          ? "@min-[720px]/pipeline:right-1/2 @min-[720px]/pipeline:left-auto @min-[720px]/pipeline:h-[76px] @min-[720px]/pipeline:w-[calc(200%+168px)] @min-[720px]/pipeline:bg-transparent"
          : "@min-[720px]/pipeline:top-1/2 @min-[720px]/pipeline:left-full @min-[720px]/pipeline:h-px @min-[720px]/pipeline:w-[84px]",
      )}
    >
      {turn && (
        <svg
          viewBox="0 0 600 76"
          preserveAspectRatio="none"
          className="absolute inset-0 hidden size-full overflow-visible text-trail/35 @min-[720px]/pipeline:block"
        >
          <path
            vectorEffect="non-scaling-stroke"
            d="M600 0 V26 Q600 38 588 38 H12 Q0 38 0 50 V76"
            fill="none"
            stroke="currentColor"
          />
          <circle cy="76" r="3" fill="var(--ui-card)" stroke="currentColor" />
          <circle cx="600" r="3" fill="var(--ui-card)" stroke="currentColor" />
        </svg>
      )}
      {!turn && (
        <span className="absolute inset-x-0 hidden justify-between @min-[720px]/pipeline:flex">
          <i className="-ml-0.5 size-1.5 rounded-full bg-card ring-1 ring-trail/50" />
          <i className="-mr-0.5 size-1.5 rounded-full bg-card ring-1 ring-trail/50" />
        </span>
      )}
      {label && (
        <motion.span
          key={label}
          initial={false}
          animate={{ x: reduce ? 0 : [turn ? 32 : -22, 0] }}
          className="absolute max-w-[84px] -translate-y-3 truncate rounded-sm bg-card px-1.5 py-0.5 font-mono text-[11px] text-trail-strong shadow-sm"
        >
          {label}
        </motion.span>
      )}
    </div>
  );
}
function PipeRequest({ run, labels }: { run: PipeRun; labels: DecisionPipelineLabels }) {
  return (
    <div className={pipeCard} data-slot="decision-pipeline-request">
      <div className="flex items-center gap-2 p-2">
        <span className="grid size-6 place-items-center rounded-md bg-trail/10 text-trail-strong">
          {run.source?.logo ?? <MessageSquare size={14} aria-hidden />}
        </span>
        <span>
          <strong className="block font-medium">{run.source?.name ?? labels.request}</strong>
          <span className="block text-muted-foreground">{labels.input}</span>
        </span>
      </div>
      <div className="flex-1 rounded-md bg-muted/40 p-2.5">
        <strong className="mb-1 block truncate text-[13px] font-medium" title={run.title}>
          {run.title}
        </strong>
        <span className="line-clamp-3 text-muted-foreground">{run.text}</span>
      </div>
    </div>
  );
}
const subscribeMotion = () => () => {};

interface Progress {
  /** 当前请求索引 */
  index: number;
  /** 已完成的步骤数 */
  progress: number;
  playing: boolean;
  change: (by: number) => void;
  toggle: () => void;
  /** 当前展开的阶段 id */
  expanded: string | null;
  expand: (stage: string | null) => void;
}

function useReduced() {
  const motionPreference = useReducedMotion();
  return useSyncExternalStore(
    subscribeMotion,
    () => motionPreference,
    () => false,
  );
}

/** 展开阶段：支持受控与非受控 */
function useExpanded(props: DecisionPipelineBaseProps) {
  const [inner, setInner] = useState(props.defaultExpandedStage ?? null);
  const expanded = props.expandedStage === undefined ? inner : props.expandedStage;
  const expand = (stage: string | null) => {
    if (props.expandedStage === undefined) setInner(stage);
    props.onExpandedStageChange?.(stage);
  };
  return { expanded, expand };
}

/** 请求轮播与逐步推进：当前请求索引支持受控与非受控，切换请求时步骤进度归零 */
function useProgress(
  runs: readonly PipeRun[],
  count: number,
  props: DecisionPipelineBaseProps,
): Progress {
  const reduced = useReduced();
  const size = runs.length;
  const [manual, setManual] = useState<boolean>();
  const [innerIndex, setInnerIndex] = useState(props.defaultActiveIndex ?? 0);
  const [tick, setTick] = useState({ index: -1, steps: 0 });
  const { expanded, expand } = useExpanded(props);
  const index = (props.activeIndex ?? innerIndex) % Math.max(1, size);
  const playing = manual ?? ((props.autoPlay ?? true) && !reduced);
  const steps = tick.index === index ? tick.steps : 0;
  const progress = playing && !reduced ? Math.min(steps, count) : count;
  const { activeIndex, onActiveIndexChange } = props;
  useEffect(() => {
    if (!playing || expanded !== null || !size) return;
    const id = setTimeout(
      () => {
        if (progress < count) {
          setTick({ index, steps: progress + 1 });
          return;
        }
        const next = (index + 1) % size;
        if (activeIndex === undefined) setInnerIndex(next);
        onActiveIndexChange?.(next, runs[next]!);
      },
      progress < count ? 850 : 3200,
    );
    return () => clearTimeout(id);
  }, [size, count, playing, expanded, progress, index, runs, activeIndex, onActiveIndexChange]);
  function change(by: number) {
    const next = (index + size + by) % size;
    if (activeIndex === undefined) setInnerIndex(next);
    onActiveIndexChange?.(next, runs[next]!);
    if (expanded !== null) expand(null);
  }
  return {
    index,
    progress,
    playing,
    change,
    toggle: () => setManual(!playing),
    expanded,
    expand,
  };
}

interface PlaybackProps {
  progress: Progress;
  size: number;
  labels: DecisionPipelineLabels;
}

function Playback({ progress, size, labels }: PlaybackProps) {
  const { playing, toggle, change, index } = progress;
  const Icon = playing ? Pause : Play;
  return (
    <>
      {" "}
      <button
        type="button"
        className={cn(pipeButton, "inline-flex items-center gap-1")}
        onClick={toggle}
      >
        <Icon aria-hidden size={13} />
        {playing ? labels.pause : labels.play}
      </button>
      {!playing && (
        <>
          <button
            type="button"
            className={pipeButton}
            aria-label={labels.previous}
            onClick={() => change(-1)}
          >
            <ChevronLeft size={14} />
          </button>
          {labels.position(index + 1, size)}
          <button
            type="button"
            className={pipeButton}
            aria-label={labels.next}
            onClick={() => change(1)}
          >
            <ChevronRight size={14} />
          </button>
        </>
      )}
    </>
  );
}
const icons = new Map([
  [
    "extract",
    <FileSearch key="extract" className="shrink-0 text-muted-foreground" size={15} aria-hidden />,
  ],
  [
    "check",
    <CheckCircle2 key="check" className="shrink-0 text-muted-foreground" size={15} aria-hidden />,
  ],
  [
    "route",
    <GitFork key="route" className="shrink-0 text-muted-foreground" size={15} aria-hidden />,
  ],
  [
    "review",
    <UserRound key="review" className="shrink-0 text-muted-foreground" size={15} aria-hidden />,
  ],
]);

function StageText({ node, view }: { node: Stage; view: PipeView }) {
  const outcome = node.kind === "review" || node.kind === "action";
  const ready = node.status === "done";
  return (
    <>
      <StageHead node={node} ready={ready} outcome={outcome} view={view} />
      <StageBody node={node} ready={ready} outcome={outcome} view={view} />
      <span className="flex h-6 items-center gap-2 px-2 text-[11px] text-muted-foreground tabular-nums">
        {ready && node.result ? (
          <>
            {view.formatDuration(node.result.ms)} · {view.formatCost(node.result.cost)}
            <span className="ml-auto">{node.result.score?.toFixed(2)}</span>
          </>
        ) : (
          "–"
        )}
      </span>
    </>
  );
}
interface StageLabelProps {
  node: Stage;
  ready: boolean;
  outcome: boolean;
  view: PipeView;
}
function StageHead({ node, outcome, ready, view }: StageLabelProps) {
  const { labels } = view;
  const icon = icons.get(node.kind) ?? (
    <LucideSparkles className="shrink-0" size={15} aria-hidden />
  );
  return (
    <span className="flex items-center gap-2 p-2">
      <span className="grid size-6 shrink-0 place-items-center rounded-md bg-card shadow-sm ring-1 ring-border/50">
        {node.logo ?? icon}
      </span>
      <span className="min-w-0 flex-1">
        <strong className="block truncate text-[13px] font-medium">{node.label}</strong>
        <span className="block truncate text-[11px] text-muted-foreground">
          {outcome
            ? node.question
            : Object.hasOwn(labels.kinds, node.kind)
              ? labels.kinds[node.kind]
              : node.kind}
        </span>
      </span>
      <span
        className={cn(
          "size-2 rounded-full",
          ready
            ? "bg-success/70"
            : node.status === "working"
              ? "bg-trail motion-safe:animate-pulse"
              : "bg-border",
        )}
      />
      <span className="sr-only">{labels.statuses[node.status]}</span>
    </span>
  );
}
function StageBody({ node, outcome, ready, view }: StageLabelProps) {
  const { labels } = view;
  return (
    <span className="grid gap-1.5 rounded-md bg-muted/40 p-2.5">
      <span className="grid grid-cols-[48px_1fr] gap-1">
        <span className="text-muted-foreground">{outcome ? labels.result : labels.asks}</span>
        <span className="truncate" title={node.question}>
          {outcome ? (ready ? node.value : "–") : node.question}
        </span>
      </span>
      <span className="grid grid-cols-[48px_1fr] gap-1">
        <span className="text-muted-foreground">{outcome ? labels.calls : labels.answer}</span>
        <strong className="truncate font-medium" title={ready ? node.value : undefined}>
          {ready
            ? outcome
              ? node.wire
              : node.value
            : node.status === "working"
              ? labels.working
              : "–"}{" "}
        </strong>
      </span>
    </span>
  );
}
/** 去掉组件自身的属性，剩余原生属性透传到根节点 */
function nativeDivProps<TSource>(props: DecisionPipelineProps<TSource>) {
  const {
    data: _data,
    adapter: _adapter,
    status: _status,
    error: _error,
    onRetry: _onRetry,
    loadingState: _loadingState,
    emptyState: _emptyState,
    errorState: _errorState,
    autoPlay: _autoPlay,
    activeIndex: _activeIndex,
    defaultActiveIndex: _defaultActiveIndex,
    onActiveIndexChange: _onActiveIndexChange,
    expandedStage: _expandedStage,
    defaultExpandedStage: _defaultExpandedStage,
    onExpandedStageChange: _onExpandedStageChange,
    formatDuration: _formatDuration,
    formatValue: _formatValue,
    labels: _labels,
    className: _className,
    ...rest
  } = props;
  return rest;
}

function PipelineSummary({ nodes, run, view }: { nodes: Stage[]; run: PipeRun; view: PipeView }) {
  const done = nodes.filter((n) => n.result && n.status === "done");
  const ms = done.reduce((a, n) => a + n.result!.ms, 0);
  const cost = done.reduce((a, n) => a + n.result!.cost, 0);
  return (
    <output className="flex-1 tabular-nums" data-slot="decision-pipeline-summary">
      {nodes.at(-1)?.status === "done" && (
        <span className="sr-only">
          {view.labels.outcome(run.title, run.action.label, run.action.status)}
        </span>
      )}
      {view.labels.summary(done.length, view.formatDuration(ms), view.formatCost(cost))}
    </output>
  );
}

interface TrackProps {
  nodes: Stage[];
  run: PipeRun;
  progress: Progress;
  view: PipeView;
}

function Track({ nodes, run, progress, view }: TrackProps) {
  const input = run.text ?? run.title;
  const { expanded, expand } = progress;
  return (
    <div className={pipeTrack}>
      {[null, ...nodes].map((node, i) => {
        const incoming = nodes[i - 2]?.wire ?? input;
        const open = node !== null && expanded === node.id;
        return (
          <div key={node?.id ?? "request"} className="relative min-w-0">
            {node ? (
              <StageButton
                node={node}
                incoming={incoming}
                open={open}
                toggle={() => expand(open ? null : node.id)}
                view={view}
              />
            ) : (
              <PipeRequest run={run} labels={view.labels} />
            )}
            {i < nodes.length && (
              <PipeWire
                turn={i % 3 === 2}
                label={
                  !node ? view.labels.inputWire : node.status === "done" ? node.wire : undefined
                }
              />
            )}
          </div>
        );
      })}
    </div>
  );
}

function PipelineStage({
  data,
  props,
  view,
}: {
  data: DecisionPipelineData;
  props: DecisionPipelineBaseProps;
  view: PipeView;
}) {
  const { steps, runs } = data;
  const progress = useProgress(runs, steps.length, props);
  const run = runs[progress.index]!;
  const nodes = pipelineStages(run, steps, progress.progress, view.labels);
  return (
    <fieldset
      className="m-0 min-w-0 border-0 p-0"
      onKeyDownCapture={(e) => {
        if (e.key === "Escape" && progress.expanded !== null) progress.expand(null);
      }}
    >
      <Track nodes={nodes} run={run} progress={progress} view={view} />
      <div className="mt-4 flex flex-wrap items-center gap-1 text-muted-foreground">
        <PipelineSummary nodes={nodes} run={run} view={view} />
        <div className="flex items-center gap-1 rounded-md bg-card shadow-sm">
          <Playback progress={progress} size={runs.length} labels={view.labels} />
        </div>
      </div>
    </fieldset>
  );
}

export function DecisionPipeline<TSource = DecisionPipelineData>(
  props: DecisionPipelineProps<TSource>,
) {
  const data = useAdaptedData(props);
  const status: DataStatus = resolveDataStatus(props.status, !data || data.runs.length === 0);
  const labels = useMemo(
    () => ({ ...DEFAULT_DECISION_PIPELINE_LABELS, ...props.labels }),
    [props.labels],
  );
  const view: PipeView = {
    labels,
    formatDuration: props.formatDuration ?? pipeDuration,
    formatCost: props.formatValue ?? pipeCost,
  };
  return (
    <div
      {...nativeDivProps(props)}
      aria-busy={status === "loading" || undefined}
      className={cn(decisionPipelineVariants, props.className)}
      data-slot="decision-pipeline"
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
        {data && <PipelineStage data={data} props={props} view={view} />}
      </DataState>
    </div>
  );
}
