// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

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
import {
  ArrowUp,
  Check,
  CircleCheck,
  Command,
  CornerDownLeft,
  CornerDownRight,
  Pause,
  Play,
  Sparkles,
  X,
  Zap,
} from "lucide-react";
import { LayoutGroup, MotionConfig, motion } from "motion/react";
import {
  type ComponentProps,
  type KeyboardEvent,
  type ReactNode,
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";

export const agentSteeringVariants =
  "@container relative box-border w-full max-w-[460px] rounded-xl bg-card font-sans text-[13px] leading-5 text-card-foreground shadow-sm ring-1 ring-border [--steer-blue:var(--ui-palette-blue)] [--steer-pad:14px] [&_*]:box-border";
export const steerButton =
  "inline-flex shrink-0 cursor-pointer appearance-none items-center justify-center gap-1 rounded-md border-0 bg-transparent p-0 font-sans text-xs text-muted-foreground outline-none hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring active:scale-95 disabled:cursor-default disabled:opacity-35 motion-safe:transition-colors motion-safe:duration-(--ui-duration-fast) pointer-coarse:min-h-9 pointer-coarse:min-w-9";
export const steerKey =
  "inline-flex h-4 min-w-4 items-center justify-center rounded-sm bg-card px-0.5 font-sans text-[10px] leading-4 text-muted-foreground shadow-2xs ring-1 ring-border";
export const steerSpring = { type: "spring", stiffness: 360, damping: 32, mass: 1 } as const;
export const steerMotion = `@media (prefers-reduced-motion:no-preference){
@keyframes matt-steer-spin{to{transform:rotate(360deg)}}
@keyframes matt-steer-pulse{from{opacity:.45;transform:scale(1)}to{opacity:0;transform:scale(2.6)}}
@keyframes matt-steer-scan{from{background-position:120% 0}to{background-position:-20% 0}}
@keyframes matt-steer-pick{from{background-color:color-mix(in oklch,var(--steer-blue) 12%,transparent)}}
[data-slot=steer-spinner]{animation:matt-steer-spin calc(var(--ui-duration-slow)*2.5) linear infinite}
[data-slot=steer-pulse]{animation:matt-steer-pulse calc(var(--ui-duration-slow)*4) ease-out infinite}
[data-slot=steer-current]{background-image:linear-gradient(105deg, currentColor 42%, var(--steer-blue) 50%, currentColor 58%);background-size:260% 100%;background-clip:text;-webkit-text-fill-color:transparent;animation:matt-steer-scan calc(var(--ui-duration-slow)*6) linear infinite}
[data-slot=steer-picked]{animation:matt-steer-pick calc(var(--ui-duration-slow)*3) ease-out}
}`;
export type AgentSteeringRunState = "running" | "paused" | "done";

export interface SteerNote {
  id: string;
  text: string;
  picked?: "next" | "now";
}

export interface SteerStep {
  id: string;
  title: string;
  status?: "done" | "active" | "pending";
  duration?: number | string;
  startedAt?: number | Date;
  notes?: readonly SteerNote[];
  dimmed?: boolean;
}

export interface AgentSteeringData {
  steps: readonly SteerStep[];
  queue?: readonly SteerNote[];
  runState?: AgentSteeringRunState;
  startedAt?: number | Date;
  agent?: string;
}

export interface AgentSteeringLabels extends DataStateLabels {
  defaultTitle: string;
  defaultAgent: string;
  defaultPlaceholder: string;
  running: string;
  paused: string;
  done: string;
  stepProgress: (current: number, total: number) => string;
  stepTotal: (total: number) => string;
  pause: string;
  resume: string;
  planList: string;
  pickedNow: string;
  pickedNext: string;
  queueTitle: string;
  queueDoneTitle: string;
  interrupt: string;
  interruptItem: (text: string) => string;
  removeItem: (text: string) => string;
  inputLabel: string;
  submitQueue: string;
  submitInterrupt: string;
  hintQueue: string;
  hintInterrupt: string;
  hintEnterKey: string;
  hintModifierKey: string;
  announcePicked: (agent: string, detail: string) => string;
  announceInterrupt: (text: string) => string;
  announceQueue: (text: string) => string;
}

export interface AgentSteeringBaseProps
  extends Omit<ComponentProps<"div">, "title" | "children" | "onPause">, DataStatusProps {
  title?: ReactNode;
  agent?: string;
  runState?: AgentSteeringRunState;
  startedAt?: number | Date;
  onQueue?: (text: string) => void;
  onInterrupt?: (text: string, queuedId?: string) => void;
  onRemove?: (id: string) => void;
  onPause?: () => void;
  onResume?: () => void;
  draft?: string;
  defaultDraft?: string;
  onDraftChange?: (text: string) => void;
  placeholder?: string;
  formatValue?: (ms: number, detail: boolean) => string;
  labels?: Partial<AgentSteeringLabels>;
}

export type AgentSteeringProps<TSource = AgentSteeringData> = AgentSteeringBaseProps &
  DataSourceProps<AgentSteeringData, TSource>;
type SteerComposeProps = Pick<
  AgentSteeringBaseProps,
  "draft" | "defaultDraft" | "onDraftChange" | "onInterrupt" | "onQueue" | "placeholder"
> & { labels: AgentSteeringLabels };

function SteerHint({
  id,
  queue,
  interrupt,
  labels,
}: {
  id: string;
  queue: boolean;
  interrupt: boolean;
  labels: AgentSteeringLabels;
}) {
  return (
    <div
      id={id}
      className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs leading-4 text-muted-foreground"
    >
      {queue && (
        <span className="inline-flex items-center gap-1.5">
          <kbd className={steerKey}>
            <CornerDownLeft size={10} aria-hidden />
            <span className="sr-only">{labels.hintEnterKey}</span>
          </kbd>
          {labels.hintQueue}
        </span>
      )}
      {interrupt && (
        <span className="inline-flex items-center gap-1">
          <kbd className={steerKey}>
            <Command size={10} aria-hidden />
            <span className="sr-only">{labels.hintModifierKey}</span>
          </kbd>
          <kbd className={steerKey}>
            <CornerDownLeft size={10} aria-hidden />
            <span className="sr-only">{labels.hintEnterKey}</span>
          </kbd>
          {labels.hintInterrupt}
        </span>
      )}
    </div>
  );
}

function useSteerDraft({
  draft,
  defaultDraft = "",
  onDraftChange,
  onQueue,
  onInterrupt,
}: SteerComposeProps) {
  const [local, setLocal] = useState(defaultDraft);
  const field = useRef<HTMLTextAreaElement>(null);
  const text = draft ?? local;
  function change(value: string) {
    if (draft === undefined) setLocal(value);
    onDraftChange?.(value);
  }
  function submit(interrupt: boolean) {
    const send = interrupt ? onInterrupt : onQueue;
    if (!send || !text.trim()) return;
    send(text.trim());
    change("");
    field.current?.focus({ preventScroll: true });
  }
  function keyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.nativeEvent.isComposing) return;
    if (event.key === "Escape" && text) {
      event.preventDefault();
      event.stopPropagation();
      change("");
      return;
    }
    if (event.key !== "Enter" || event.shiftKey) return;
    const immediate = event.metaKey || event.ctrlKey;
    if (immediate && !onInterrupt) return;
    event.preventDefault();
    submit(immediate || !onQueue);
  }
  return { text, field, change, keyDown, submit };
}

function SteerCompose(props: SteerComposeProps) {
  const { text, field, change, keyDown, submit } = useSteerDraft(props);
  const hint = useId();
  const immediate = !props.onQueue;
  return (
    <div data-slot="steer-compose" className="px-(--steer-pad) py-3">
      <div className="flex items-end gap-1 rounded-lg bg-foreground/[.035] p-1.5 pl-2.5 ring-1 ring-border/60 focus-within:ring-ring">
        <textarea
          ref={field}
          aria-label={props.labels.inputLabel}
          aria-describedby={hint}
          rows={1}
          value={text}
          onChange={(e) => change(e.currentTarget.value)}
          onKeyDown={keyDown}
          placeholder={props.placeholder ?? props.labels.defaultPlaceholder}
          className="my-1 max-h-28 min-h-5 min-w-0 flex-1 resize-none appearance-none border-0 bg-transparent p-0 font-sans text-[13px] leading-5 text-foreground outline-none placeholder:text-muted-foreground [field-sizing:content]"
        />
        <button
          type="button"
          disabled={!text.trim()}
          aria-label={immediate ? props.labels.submitInterrupt : props.labels.submitQueue}
          onClick={() => submit(immediate)}
          className={cn(
            steerButton,
            "size-7 bg-foreground text-background hover:bg-foreground/85 hover:text-background disabled:opacity-20",
          )}
        >
          <ArrowUp size={15} strokeWidth={2.5} aria-hidden />
        </button>
      </div>
      <SteerHint
        id={hint}
        queue={!!props.onQueue}
        interrupt={!!props.onInterrupt}
        labels={props.labels}
      />
    </div>
  );
}

interface SteerQueueProps {
  queue?: readonly SteerNote[];
  runState: AgentSteeringRunState;
  labels: AgentSteeringLabels;
  onInterrupt?: (text: string, queuedId?: string) => void;
  onRemove?: (id: string) => void;
}

function SteerQueue({ queue, ...actions }: SteerQueueProps) {
  if (!queue?.length) return null;
  const done = actions.runState === "done";
  return (
    <div
      data-slot="steer-queue"
      className="grid grid-rows-[1fr] motion-safe:transition-[grid-template-rows] motion-safe:duration-(--ui-duration-normal) motion-safe:starting:grid-rows-[0fr]"
    >
      <div className="min-h-0 overflow-clip">
        <div
          className={cn(
            "border-0 border-t border-solid border-border px-(--steer-pad) pt-2.5",
            done ? "pb-3" : "pb-1",
          )}
        >
          <div className="mb-1.5 flex items-center gap-1.5 text-[11px] leading-4 font-medium text-muted-foreground">
            {done ? actions.labels.queueDoneTitle : actions.labels.queueTitle}
            <span className="rounded-sm bg-muted px-1 tabular-nums">{queue.length}</span>
          </div>
          <SteerNotes queue={queue} {...actions} />
        </div>
      </div>
    </div>
  );
}

function SteerNotes({
  queue,
  onInterrupt,
  onRemove,
  runState,
  labels,
}: SteerQueueProps & { queue: readonly SteerNote[] }) {
  const done = runState === "done";
  return (
    <div className="grid gap-1.5">
      {queue.map((note) => (
        <motion.div
          key={note.id}
          layoutId={note.id}
          transition={steerSpring}
          className="relative flex min-w-0 items-center gap-1 rounded-lg bg-card py-1 pr-1 pl-2.5 shadow-xs ring-1 ring-border before:absolute before:top-2 before:left-0 before:h-4 before:w-0.5 before:rounded-full before:bg-(--steer-blue)"
        >
          <span className="min-w-0 flex-1 whitespace-pre-wrap wrap-anywhere">{note.text}</span>
          {!done && onInterrupt && (
            <button
              type="button"
              onClick={() => onInterrupt(note.text, note.id)}
              className={cn(steerButton, "h-6 px-1.5")}
            >
              <span className="sr-only">{labels.interruptItem(note.text)}</span>
              <Zap size={11} aria-hidden fill="currentColor" />
              <span aria-hidden="true">{labels.interrupt}</span>
            </button>
          )}
          {!done && onRemove && (
            <button
              aria-label={labels.removeItem(note.text)}
              type="button"
              onClick={() => onRemove(note.id)}
              className={cn(steerButton, "size-6")}
            >
              <X size={12} aria-hidden />
            </button>
          )}
        </motion.div>
      ))}
    </div>
  );
}
const DEFAULT_AGENT_STEERING_LABELS: AgentSteeringLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  empty: "暂无执行计划",
  defaultTitle: "智能体引导",
  defaultAgent: "智能体",
  defaultPlaceholder: "补充执行指令…",
  running: "运行中",
  paused: "已暂停",
  done: "已完成",
  stepProgress: (current, total) => `第 ${current}/${total} 步`,
  stepTotal: (total) => `共 ${total} 步`,
  pause: "暂停运行",
  resume: "继续运行",
  planList: "执行计划",
  pickedNow: "已立即执行",
  pickedNext: "已采纳",
  queueTitle: "下一步执行",
  queueDoneTitle: "未采纳的指令",
  interrupt: "立即执行",
  interruptItem: (text) => `立即执行“${text}”`,
  removeItem: (text) => `移除“${text}”`,
  inputLabel: "引导智能体",
  submitQueue: "加入下一步",
  submitInterrupt: "立即执行",
  hintQueue: "下一步",
  hintInterrupt: "立即执行",
  hintEnterKey: "Enter",
  hintModifierKey: "Command 或 Ctrl 加",
  announcePicked: (agent, detail) => `${agent}已采纳，${detail}`,
  announceInterrupt: (text) => `立即执行：${text}`,
  announceQueue: (text) => `已加入下一步：${text}`,
};

function formatSteerDuration(ms: number, detail: boolean): string {
  const sec = Math.floor(ms / 1000);
  if (sec < 60) return `${detail ? (ms / 1000).toFixed(1) : sec}s`;
  return `${Math.floor(sec / 60)}m ${String(sec % 60).padStart(2, "0")}s`;
}
function SteerClock({
  startedAt,
  runState,
  detail = false,
  formatValue,
}: {
  startedAt?: number | Date;
  runState: AgentSteeringRunState;
  detail?: boolean;
  formatValue: (ms: number, detail: boolean) => string;
}) {
  const start = Number(startedAt);
  const [text, setText] = useState("");
  useEffect(() => {
    if (!Number.isFinite(start)) return;
    const update = () => setText(formatValue(Math.max(0, Date.now() - start), detail));
    update();
    if (runState !== "running") return;
    const timer = setInterval(update, detail ? 100 : 1000);
    return () => clearInterval(timer);
  }, [start, runState, detail, formatValue]);
  if (!Number.isFinite(start) || !text) return null;
  return (
    <>
      {!detail && " · "}
      {text}
    </>
  );
}

function SteerRun({
  runState,
  startedAt,
  labels,
  formatValue,
}: {
  runState: AgentSteeringRunState;
  startedAt?: number | Date;
  labels: AgentSteeringLabels;
  formatValue: (ms: number, detail: boolean) => string;
}) {
  const statusText = { running: labels.running, paused: labels.paused, done: labels.done }[
    runState
  ];
  return (
    <span className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap text-xs text-muted-foreground tabular-nums">
      <span
        aria-hidden
        className={cn(
          "relative size-1.5 rounded-full",
          { paused: "bg-warning", done: "bg-success", running: "bg-(--steer-blue)" }[runState],
        )}
      >
        {runState === "running" && (
          <span data-slot="steer-pulse" className="absolute inset-0 rounded-full bg-inherit" />
        )}
      </span>
      <span>
        {statusText}
        {runState !== "paused" && (
          <SteerClock runState={runState} startedAt={startedAt} formatValue={formatValue} />
        )}
      </span>
    </span>
  );
}

interface SteerHeaderProps {
  title: ReactNode;
  agent?: string;
  steps?: readonly SteerStep[];
  runState: AgentSteeringRunState;
  startedAt?: number | Date;
  showRunMeta: boolean;
  labels: AgentSteeringLabels;
  formatValue: (ms: number, detail: boolean) => string;
  onPause?: () => void;
  onResume?: () => void;
}

function formatStepProgress(
  steps: readonly SteerStep[],
  runState: AgentSteeringRunState,
  labels: AgentSteeringLabels,
): string {
  const active = steps.findIndex((s) => s.status === "active");
  return active >= 0 && runState !== "done"
    ? labels.stepProgress(active + 1, steps.length)
    : labels.stepTotal(steps.length);
}

function SteerHeaderMeta({
  agent,
  steps,
  runState,
  showRunMeta,
  labels,
}: Pick<SteerHeaderProps, "agent" | "steps" | "runState" | "showRunMeta" | "labels">) {
  const hasSteps = Boolean(showRunMeta && steps?.length);
  if (!agent && !hasSteps) return null;
  return (
    <div className="flex flex-wrap gap-x-1.5 text-xs leading-5 text-muted-foreground">
      {agent && <bdi className="truncate">{agent}</bdi>}
      {agent && hasSteps && <span>·</span>}
      {hasSteps && steps && (
        <span className="tabular-nums">{formatStepProgress(steps, runState, labels)}</span>
      )}
    </div>
  );
}

function SteerHeader(props: SteerHeaderProps) {
  const { title, agent, runState, steps, startedAt, showRunMeta, labels, formatValue } = props;
  const paused = runState === "paused";
  const change = paused ? props.onResume : props.onPause;
  const Icon = paused ? Play : Pause;
  return (
    <div
      data-slot="steer-header"
      className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5 border-0 border-b border-solid border-border px-(--steer-pad) py-[12px]"
    >
      <Sparkles
        aria-hidden
        size={16}
        className={cn("shrink-0", showRunMeta && paused ? "text-warning" : "text-(--steer-blue)")}
        fill="currentColor"
        strokeWidth={1}
      />
      <div className="min-w-0 flex-1 basis-24">
        <h2 className="m-0 text-[13px] leading-5 font-medium wrap-anywhere">{title}</h2>
        <SteerHeaderMeta
          agent={agent}
          steps={steps}
          runState={runState}
          showRunMeta={showRunMeta}
          labels={labels}
        />
      </div>
      {showRunMeta && (
        <SteerRun
          runState={runState}
          startedAt={startedAt}
          labels={labels}
          formatValue={formatValue}
        />
      )}
      {showRunMeta && change && runState !== "done" && (
        <button
          type="button"
          aria-label={paused ? labels.resume : labels.pause}
          className={cn(steerButton, "size-7 shadow-xs ring-1 ring-border")}
          onClick={change}
        >
          <Icon aria-hidden size={12} fill="currentColor" />
        </button>
      )}
    </div>
  );
}

function SteerMarker({ status, running }: { status: SteerStep["status"]; running: boolean }) {
  if (status === "done")
    return (
      <CircleCheck
        aria-hidden
        size={14}
        className="fill-(--steer-blue) text-card"
        strokeWidth={2.5}
      />
    );
  if (status === "active")
    return (
      <span
        aria-hidden
        data-slot={running ? "steer-spinner" : undefined}
        className="size-[13px] rounded-full border-[1.5px] border-solid border-border border-t-(--steer-blue) border-r-(--steer-blue)"
      />
    );
  return <span aria-hidden className="size-3 rounded-full border border-dashed border-input" />;
}

function SteerPicked({ note, labels }: { note: SteerNote; labels: AgentSteeringLabels }) {
  return (
    <motion.div
      data-slot="steer-picked"
      layoutId={note.id}
      transition={steerSpring}
      className="relative mt-1 flex min-w-0 flex-wrap items-start gap-x-1.5 gap-y-1 rounded-md bg-card px-2 py-1 text-xs leading-4 shadow-xs ring-1 ring-border"
    >
      <CornerDownRight size={12} className="mt-0.5 shrink-0 text-muted-foreground" aria-hidden />
      <span className="min-w-0 flex-1 basis-20 whitespace-pre-wrap wrap-anywhere">{note.text}</span>
      <span className="ml-auto inline-flex items-center gap-0.5 text-(--steer-blue)">
        <Check size={11} aria-hidden strokeWidth={2.5} />
        {note.picked === "now" ? labels.pickedNow : labels.pickedNext}
      </span>
    </motion.div>
  );
}

function SteerDuration({
  step,
  runState,
  formatValue,
}: {
  step: SteerStep;
  runState: AgentSteeringRunState;
  formatValue: (ms: number, detail: boolean) => string;
}) {
  if (step.status === "active")
    return runState === "running" ? (
      <SteerClock startedAt={step.startedAt} runState={runState} detail formatValue={formatValue} />
    ) : null;
  if (typeof step.duration === "string") return step.duration;
  return step.duration !== undefined && Number.isFinite(step.duration)
    ? formatValue(Math.max(0, step.duration), true)
    : null;
}

function SteerPlanRow({
  step,
  runState,
  labels,
  formatValue,
}: {
  step: SteerStep;
  runState: AgentSteeringRunState;
  labels: AgentSteeringLabels;
  formatValue: (ms: number, detail: boolean) => string;
}) {
  const active = step.status === "active";
  const running = runState === "running";
  return (
    <motion.li
      layout="position"
      transition={steerSpring}
      aria-current={active ? "step" : undefined}
      className={cn(
        "relative grid grid-cols-[16px_minmax(0,1fr)] items-start gap-x-2.5 py-1.5 transition-opacity duration-(--ui-duration-normal) before:absolute before:top-[25px] before:bottom-0 before:left-[7.5px] before:w-px before:bg-border last:before:hidden",
        step.dimmed && "opacity-35",
      )}
    >
      <span className="grid h-5 place-items-center">
        <SteerMarker status={step.status} running={running} />
      </span>
      <div className="min-w-0">
        <div className="flex items-start justify-between gap-2">
          <bdi
            data-slot={active && running ? "steer-current" : undefined}
            className={active ? "font-medium wrap-anywhere" : "wrap-anywhere text-muted-foreground"}
          >
            {step.title}
          </bdi>
          <span className="shrink-0 text-xs leading-5 text-muted-foreground tabular-nums">
            <SteerDuration step={step} runState={runState} formatValue={formatValue} />
          </span>
        </div>
        {step.notes?.map((note) => (
          <SteerPicked key={note.id} note={note} labels={labels} />
        ))}
      </div>
    </motion.li>
  );
}

function SteerPlan({
  steps,
  runState,
  labels,
  formatValue,
}: {
  steps: readonly SteerStep[];
  runState: AgentSteeringRunState;
  labels: AgentSteeringLabels;
  formatValue: (ms: number, detail: boolean) => string;
}) {
  return (
    <ol
      data-slot="steer-plan"
      aria-label={labels.planList}
      className="m-0 list-none px-(--steer-pad) pt-2.5 pb-3"
    >
      {steps.map((step) => (
        <SteerPlanRow
          key={step.id}
          step={step}
          runState={runState}
          labels={labels}
          formatValue={formatValue}
        />
      ))}
    </ol>
  );
}
function nativeDivProps<TSource>(props: AgentSteeringProps<TSource>) {
  const {
    data: _data,
    adapter: _adapter,
    status: _status,
    error: _error,
    onRetry: _onRetry,
    loadingState: _loadingState,
    emptyState: _emptyState,
    errorState: _errorState,
    title: _title,
    agent: _agent,
    runState: _runState,
    startedAt: _startedAt,
    onQueue: _onQueue,
    onInterrupt: _onInterrupt,
    onRemove: _onRemove,
    onPause: _onPause,
    onResume: _onResume,
    draft: _draft,
    defaultDraft: _defaultDraft,
    onDraftChange: _onDraftChange,
    placeholder: _placeholder,
    formatValue: _formatValue,
    labels: _labels,
    className: _className,
    ...rest
  } = props;
  return rest;
}

function useSteerAnnouncements(
  liveRef: React.RefObject<HTMLOutputElement | null>,
  steps: readonly SteerStep[],
  agent: string | undefined,
  labels: AgentSteeringLabels,
) {
  const announce = useCallback(
    (message: string) => {
      if (liveRef.current) liveRef.current.textContent = message;
    },
    [liveRef],
  );
  const previous = useRef<Set<string>>(null);
  useEffect(() => {
    const picked = new Set<string>();
    const added: string[] = [];
    for (const step of steps) {
      if (!step.notes) continue;
      for (const note of step.notes) {
        picked.add(note.id);
        if (previous.current && !previous.current.has(note.id))
          added.push(`${step.title}：${note.text}`);
      }
    }
    previous.current = picked;
    if (added.length) {
      announce(labels.announcePicked(agent ?? labels.defaultAgent, added.join("；")));
    }
  }, [steps, agent, labels, announce]);
  return announce;
}

function buildSteerCallbacks(
  props: AgentSteeringBaseProps,
  labels: AgentSteeringLabels,
  announce: (message: string) => void,
) {
  const interrupt =
    props.onInterrupt &&
    ((text: string, id?: string) => {
      announce(labels.announceInterrupt(text));
      if (id === undefined) props.onInterrupt?.(text);
      else props.onInterrupt?.(text, id);
    });
  const enqueue =
    props.onQueue &&
    ((text: string) => {
      announce(labels.announceQueue(text));
      props.onQueue?.(text);
    });
  return { interrupt, enqueue };
}

function resolveSteerMeta(props: AgentSteeringBaseProps, data: AgentSteeringData | undefined) {
  const source: AgentSteeringData = data ?? { steps: [] };
  return {
    steps: source.steps,
    queue: source.queue,
    agent: props.agent ?? source.agent,
    runState: props.runState ?? source.runState ?? "running",
    startedAt: props.startedAt ?? source.startedAt,
    formatValue: props.formatValue ?? formatSteerDuration,
  };
}

function useSteerModel<TSource>(
  props: AgentSteeringProps<TSource>,
  liveRef: React.RefObject<HTMLOutputElement | null>,
) {
  const data = useAdaptedData(props);
  const meta = resolveSteerMeta(props, data);
  const dataStatus = resolveDataStatus(props.status, meta.steps.length === 0);
  const labels = useMemo(
    () => ({ ...DEFAULT_AGENT_STEERING_LABELS, ...props.labels }),
    [props.labels],
  );
  const announce = useSteerAnnouncements(liveRef, meta.steps, meta.agent, labels);
  const callbacks = buildSteerCallbacks(props, labels, announce);
  return { ...meta, ...callbacks, dataStatus, labels };
}

interface SteerBodyModel {
  steps: readonly SteerStep[];
  queue?: readonly SteerNote[];
  dataStatus: ReturnType<typeof resolveDataStatus>;
  runState: AgentSteeringRunState;
  labels: AgentSteeringLabels;
  formatValue: (ms: number, detail: boolean) => string;
  enqueue?: (text: string) => void;
  interrupt?: (text: string, queuedId?: string) => void;
}

interface SteerBodyProps {
  group: string;
  model: SteerBodyModel;
  props: AgentSteeringBaseProps;
}

function SteerBody({ group, model, props }: SteerBodyProps) {
  const showCompose = model.runState !== "done" && Boolean(model.enqueue || model.interrupt);
  return (
    <DataState
      status={model.dataStatus}
      error={props.error}
      onRetry={props.onRetry}
      loadingState={props.loadingState}
      emptyState={props.emptyState}
      errorState={props.errorState}
      labels={model.labels}
      skeletonRows={3}
    >
      <MotionConfig reducedMotion="user">
        <LayoutGroup id={group}>
          <SteerPlan
            steps={model.steps}
            runState={model.runState}
            labels={model.labels}
            formatValue={model.formatValue}
          />
          <SteerQueue
            queue={model.queue}
            runState={model.runState}
            labels={model.labels}
            onInterrupt={model.interrupt}
            onRemove={props.onRemove}
          />
          {showCompose && (
            <SteerCompose
              draft={props.draft}
              defaultDraft={props.defaultDraft}
              onDraftChange={props.onDraftChange}
              onQueue={model.enqueue}
              onInterrupt={model.interrupt}
              placeholder={props.placeholder}
              labels={model.labels}
            />
          )}
        </LayoutGroup>
      </MotionConfig>
    </DataState>
  );
}

export function AgentSteering<TSource = AgentSteeringData>(props: AgentSteeringProps<TSource>) {
  const group = useId();
  const liveRef = useRef<HTMLOutputElement>(null);
  const model = useSteerModel(props, liveRef);

  return (
    <div
      {...nativeDivProps(props)}
      aria-busy={model.dataStatus === "loading" || undefined}
      data-slot="agent-steering"
      data-status={model.dataStatus}
      className={cn(agentSteeringVariants, props.className)}
    >
      <style>{steerMotion}</style>
      <div className="@max-[380px]:[--steer-pad:10px]">
        <SteerHeader
          title={props.title ?? model.labels.defaultTitle}
          agent={model.agent}
          steps={model.steps}
          runState={model.runState}
          startedAt={model.startedAt}
          showRunMeta={model.dataStatus === "success"}
          labels={model.labels}
          formatValue={model.formatValue}
          onPause={props.onPause}
          onResume={props.onResume}
        />
        <SteerBody group={group} model={model} props={props} />
      </div>
      <output ref={liveRef} aria-live="polite" className="sr-only" />
    </div>
  );
}
