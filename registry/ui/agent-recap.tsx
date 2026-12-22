// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * AgentRecap：回放离线期间的智能体活动。事件由使用者提供（data，可经 adapter 转换），
 * 组件按时间绘制活动曲线，分栏展示待处理、失败与已完成事件；处理、查看、撤销与重做经回调交给使用者，
 * 回调成功后卡片才切换为已处理状态。数据区域支持加载 / 空 / 错误状态。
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
import {
  Check,
  CircleCheck,
  CircleDashed,
  LoaderCircle,
  TriangleAlert,
  UserRound,
} from "lucide-react";
import {
  type CSSProperties,
  type ComponentProps,
  type ReactNode,
  useId,
  useMemo,
  useState,
} from "react";

export const recapKinds = {
  needs: { icon: UserRound, dot: "bg-palette-orange" },
  failed: { icon: TriangleAlert, dot: "bg-palette-red" },
  done: { icon: CircleCheck, dot: "bg-palette-green" },
};

export const agentRecapVariants =
  "@container box-border w-full min-w-0 rounded-2xl border border-solid border-border bg-card px-[15px] pt-[15px] pb-[11px] font-sans text-xs leading-4 text-card-foreground shadow-sm [&_*]:box-border";
export const recapButton =
  "h-6 min-w-0 cursor-pointer truncate rounded-md border-0 bg-transparent px-2 py-0 font-sans text-xs leading-4 text-muted-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-accent hover:text-accent-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring active:bg-muted aria-disabled:cursor-wait motion-reduce:transition-none";
export const recapCard =
  "relative flex h-[90px] min-w-0 flex-col justify-between rounded-xl border border-solid border-border bg-card p-2 shadow-xs transition-shadow duration-(--ui-duration-fast) hover:shadow-sm focus-within:shadow-sm motion-reduce:transition-none";
export const recapAnimations = `
@keyframes matt-recap-sweep { from { clip-path: inset(0 100% 0 0) } to { clip-path: inset(0) } }
@keyframes matt-recap-enter { from { transform: translateY(4px) } }
@media (prefers-reduced-motion: no-preference) {
  [data-slot="agent-recap"][data-replay="true"] [data-slot="recap-curve"] {
    animation: matt-recap-sweep var(--recap-replay) cubic-bezier(.333, 1, .667, 1) backwards;
  }
  [data-slot="agent-recap"][data-replay="true"] [data-slot="recap-card"] {
    animation: matt-recap-enter var(--ui-duration-normal) var(--ui-ease-out, ease-out) backwards;
    animation-delay: var(--recap-delay);
  }
  [data-slot="recap-card"]:focus-within { opacity: 1 !important; transform: none !important; filter: none !important }
}`;
export type AgentRecapTime = Date | string | number;

/** 事件分类：待处理、失败、已完成 */
export type AgentRecapKind = "needs" | "failed" | "done";

/** 一条离线期间的智能体事件 */
export interface AgentRecapItem {
  id: string;
  /** 发生时间；落在 since ~ until 之外的事件不展示 */
  at: AgentRecapTime;
  kind: AgentRecapKind;
  title: string;
  detail?: string;
  logo?: ReactNode;
  /** 批量处理的数量 */
  count?: number;
  /** 主操作按钮文字，默认失败为「重试」、待处理为「处理」 */
  action?: string;
  /** 主操作成功后的标签，默认失败为「已修复」、待处理为「已处理」 */
  doneLabel?: string;
}

/** 主操作类型：primary 为处理 / 重试，review 为查看详情 */
export type AgentRecapAction = "primary" | "review";

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface AgentRecapLabels extends DataStateLabels {
  /** 分类名：统计、分栏标题共用 */
  kind: Record<AgentRecapKind, string>;
  /** 分栏为空时的提示 */
  laneEmpty: (kindLabel: string) => string;
  /** 「自 {时间} 起」的前缀与后缀 */
  sincePrefix: string;
  sinceSuffix: string;
  /** 离线时长 */
  duration: (hours: number, minutes: number) => string;
  /** 主操作默认文字 */
  retryItem: string;
  handle: string;
  review: string;
  reviewLoading: string;
  pending: string;
  undo: string;
  redo: string;
  /** 结果标签 */
  fixed: string;
  handled: string;
  completed: string;
  undone: string;
  redone: string;
  actionFailed: string;
  /** 按钮的无障碍名称与操作结果播报 */
  actionName: (action: string, title: string) => string;
}

export interface AgentRecapBaseProps
  extends Omit<ComponentProps<"article">, "children" | "title">, DataStatusProps {
  /** 标题，默认「你离开期间」 */
  title?: ReactNode;
  /** 离线开始时间 */
  since: AgentRecapTime;
  /** 离线结束时间，默认组件挂载时刻 */
  until?: AgentRecapTime;
  /** 每栏最多展示的卡片数，默认 3 */
  limit?: number;
  /** 回放动画时长（毫秒），0 关闭，默认 1800 */
  replay?: number;
  /** 默认时间与数字格式使用的地区，省略时使用运行环境地区 */
  locale?: string;
  /** 覆盖时间格式化 */
  formatDate?: (date: Date) => string;
  /** 覆盖组件内部文案 */
  labels?: Partial<AgentRecapLabels>;
  /** 待处理与失败事件的主操作、待处理事件的查看；返回 Promise 时等待完成，失败时不改变卡片 */
  onAction?: (item: AgentRecapItem, action: AgentRecapAction) => void | Promise<unknown>;
  /** 撤销已处理或已完成的事件；未提供时不渲染撤销按钮 */
  onUndo?: (item: AgentRecapItem) => void | Promise<unknown>;
  /** 重做已撤销的完成事件；未提供时不渲染重做按钮 */
  onRedo?: (item: AgentRecapItem) => void | Promise<unknown>;
}

export type AgentRecapProps<TSource = AgentRecapItem[]> = AgentRecapBaseProps &
  DataSourceProps<AgentRecapItem[], TSource>;
interface RecapActions extends Pick<AgentRecapBaseProps, "onAction" | "onUndo" | "onRedo"> {
  announce: (text: string) => void;
  toggle: (event: AgentRecapItem) => void;
  hover: (id: string | null) => void;
  focus: (id: string | null) => void;
}

interface RecapCardProps {
  item: RecapPoint;
  changed: boolean;
  actions: RecapActions;
  number: Intl.NumberFormat;
  labels: AgentRecapLabels;
}

function recapLabels(event: AgentRecapItem, changed: boolean, text: AgentRecapLabels) {
  if (event.kind === "done") {
    return changed
      ? { label: text.redo, tag: text.undone, result: text.redone }
      : { label: text.undo, tag: text.completed, result: text.undone };
  }
  const failed = event.kind === "failed";
  const result = event.doneLabel ?? (failed ? text.fixed : text.handled);
  if (changed) return { label: text.undo, tag: result, result: text.undone };
  return { label: event.action ?? (failed ? text.retryItem : text.handle), tag: null, result };
}

/** 主按钮对应的业务回调；未提供时主按钮不渲染 */
function primaryHandler(actions: RecapActions, event: AgentRecapItem, changed: boolean) {
  const { onAction, onUndo, onRedo } = actions;
  if (event.kind === "done") return changed ? onRedo : onUndo;
  if (changed) return onUndo;
  return onAction && ((item: AgentRecapItem) => onAction(item, "primary"));
}

function useRecapAction({ item: { event }, actions, changed, labels: text }: RecapCardProps) {
  const [pending, setPending] = useState<"review" | "primary" | null>(null);
  const [error, setError] = useState(false);
  const labels = recapLabels(event, changed, text);
  const primary = primaryHandler(actions, event, changed);
  async function run(action: "review" | "primary") {
    const handler =
      action === "review" ? (item: AgentRecapItem) => actions.onAction?.(item, "review") : primary;
    if (pending || !handler) return;
    setError(false);
    try {
      const work = handler(event);
      if (work) {
        setPending(action);
        await work;
      }
    } catch {
      setError(true);
      actions.announce(text.actionName(text.actionFailed, event.title));
      return;
    } finally {
      setPending(null);
    }
    if (action === "primary") {
      actions.toggle(event);
      actions.announce(text.actionName(labels.result, event.title));
    }
  }
  return { pending, error, run, hasPrimary: Boolean(primary), ...labels };
}

interface RecapTagProps {
  error: boolean;
  tag: string | null;
  undone: boolean;
  failedLabel: string;
}

function RecapTag({ error, tag, undone, failedLabel }: RecapTagProps) {
  if (error) return <span className="truncate text-destructive">{failedLabel}</span>;
  if (!tag) return null;
  return (
    <span
      className={cn(
        "truncate rounded-sm px-1.5 py-0.5 text-[11px] font-medium",
        undone ? "bg-muted text-muted-foreground" : "bg-success/10 text-success",
      )}
    >
      {tag}
    </span>
  );
}

function RecapPending({ label }: { label: string }) {
  return (
    <>
      <LoaderCircle
        aria-hidden
        size={12}
        className="mr-1 inline-block align-middle motion-safe:animate-spin"
      />
      {label}
    </>
  );
}

function RecapControls(props: RecapCardProps) {
  const {
    item: { event },
    changed,
  } = props;
  const { labels: text } = props;
  const { pending, error, run, label, tag, hasPrimary } = useRecapAction(props);
  const undone = event.kind === "done" && changed;
  const focusEvents = {
    onFocus: () => props.actions.focus(event.id),
    onBlur: () => props.actions.focus(null),
  };
  return (
    <div className="flex items-center gap-1" aria-busy={!!pending}>
      <RecapTag error={error} tag={tag} undone={undone} failedLabel={text.actionFailed} />
      <span className="ml-auto" />
      {event.kind === "needs" && !changed && props.actions.onAction && (
        <button
          {...focusEvents}
          type="button"
          className={recapButton}
          aria-label={text.actionName(text.review, event.title)}
          aria-disabled={!!pending}
          onClick={() => void run("review")}
        >
          {pending === "review" ? text.reviewLoading : text.review}
        </button>
      )}
      {hasPrimary && (
        <button
          {...focusEvents}
          type="button"
          className={cn(
            recapButton,
            !tag &&
              "border border-solid border-border bg-card font-medium text-card-foreground shadow-sm dark:bg-accent",
          )}
          aria-label={text.actionName(label, event.title)}
          aria-disabled={!!pending}
          onClick={() => void run("primary")}
        >
          {pending === "primary" ? <RecapPending label={text.pending} /> : label}
        </button>
      )}
    </div>
  );
}

function RecapDescription({ item, changed, number }: RecapCardProps) {
  const { event, date, time } = item;
  const resolved = changed && event.kind !== "done";
  const failed = !changed && event.kind === "failed";
  return (
    <div className="flex min-w-0 gap-2">
      <span
        aria-hidden
        className={cn(
          "mt-0.5 grid size-4 shrink-0 place-items-center rounded-sm",
          resolved && "bg-success/10 text-success",
        )}
      >
        {resolved ? <Check size={12} /> : (event.logo ?? <CircleDashed size={13} />)}
      </span>
      <div className="min-w-0 flex-1">
        <div
          className={cn(
            "truncate text-[13px] leading-5 font-medium",
            changed && "text-muted-foreground",
          )}
          title={event.title}
        >
          {event.title}
        </div>
        <div className="mt-0.5 flex items-center gap-2 text-muted-foreground">
          <span
            className={cn("flex-1 truncate", failed && "text-destructive")}
            title={event.detail}
          >
            {event.detail}
          </span>
          {event.count != null && (
            <span className="rounded-sm bg-muted px-1 text-[11px] tabular-nums">
              {number.format(event.count)}
            </span>
          )}
          <time className="shrink-0 text-[11px] tabular-nums" dateTime={date.toISOString()}>
            {time}
          </time>
        </div>
      </div>
    </div>
  );
}

function RecapCard(props: RecapCardProps) {
  const { item, actions, changed } = props;
  const { id } = item.event;
  return (
    <li
      className={cn(recapCard, changed && "bg-card/60")}
      data-slot="recap-card"
      style={{ "--recap-delay": `${item.delay}ms` } as CSSProperties}
      onPointerEnter={() => actions.hover(id)}
      onPointerLeave={() => actions.hover(null)}
    >
      <RecapDescription {...props} />
      <RecapControls {...props} />
    </li>
  );
}
const samples = 400;
const baseline = 92;

function buildRecapCurve(items: readonly RecapPoint[]) {
  const heights = new Float64Array(samples + 1);
  for (const { position, event } of items) {
    const peak = Math.round(position * samples);
    const amplitude = 58 + Math.min(22, (event.count ?? 1) * 0.75);
    for (let i = Math.max(0, peak - 36); i <= Math.min(samples, peak + 36); i++) {
      const distance = (i - peak) / 9;
      heights[i] = heights[i]! + amplitude * Math.exp(-0.5 * distance * distance);
    }
  }
  const scale = 84 / Math.max(84, ...heights);
  let line = "";
  for (let i = 0; i <= samples; i++) {
    heights[i] = baseline - heights[i]! * scale;
    line += `${i ? "L" : "M"}${i} ${heights[i]!.toFixed(2)}`;
  }
  const dots = items.map((item) => {
    const x = Math.round(item.position * samples);
    return { item, left: `${(x / samples) * 100}%`, top: heights[x]! };
  });
  return { line, dots };
}

type RecapDot = ReturnType<typeof buildRecapCurve>["dots"][number];

function RecapGrid({ period }: { period: RecapPeriod }) {
  const grid = useId();
  const span = period.end - period.start;
  const hour = 3600000;
  const interval = span >= 6 * hour ? Math.ceil(span / (16 * hour)) * hour : Math.max(1, span / 12);
  const width = (interval / Math.max(1, span)) * samples;
  return (
    <svg
      viewBox={`0 0 ${samples} 96`}
      preserveAspectRatio="none"
      className="absolute inset-0 size-full text-border"
    >
      <defs>
        <pattern
          id={grid}
          patternUnits="userSpaceOnUse"
          x={(-(period.start % interval) / interval) * width}
          width={width}
          height="24"
        >
          <path
            d={`M0 24V0H${width}`}
            fill="none"
            stroke="currentColor"
            vectorEffect="non-scaling-stroke"
          />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${grid})`} />
    </svg>
  );
}

function RecapWave({ line }: { line: string }) {
  const fill = useId();
  return (
    <svg
      className="block size-full overflow-visible text-foreground"
      viewBox={`0 0 ${samples} 96`}
      preserveAspectRatio="none"
    >
      <defs>
        <linearGradient id={fill} x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="currentColor" stopOpacity="0.075" />
          <stop offset="1" stopColor="currentColor" stopOpacity="0.005" />
        </linearGradient>
      </defs>
      <path d={`${line}V96H0Z`} fill={`url(#${fill})`} />
      <path
        d={line}
        stroke="currentColor"
        strokeOpacity="0.55"
        vectorEffect="non-scaling-stroke"
        fill="none"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function RecapHint({ dot }: { dot: RecapDot }) {
  return (
    <span
      data-slot="recap-hint"
      className="absolute max-w-[min(90%,15rem)] -translate-x-1/2 -translate-y-full truncate rounded-md bg-foreground px-2 py-1 text-[11px] leading-[14px] text-background shadow-sm"
      style={{
        left: `clamp(min(45%, 7.5rem), ${dot.left}, max(55%, 100% - 7.5rem))`,
        top: dot.top - 12,
      }}
    >
      {dot.item.time} · {dot.item.event.title}
    </span>
  );
}

interface RecapChartProps {
  items: readonly RecapPoint[];
  period: RecapPeriod;
  active: string | null;
  changed: ReadonlyMap<string, RecapKind>;
}

function RecapChart({ items, period, active, changed }: RecapChartProps) {
  const { line, dots } = useMemo(() => buildRecapCurve(items), [items]);
  const selected = active === null ? undefined : dots.find(({ item }) => item.event.id === active);
  return (
    <div aria-hidden="true" className="relative my-3">
      <div className="relative h-24">
        <RecapGrid period={period} />
        <div data-slot="recap-curve" className="absolute inset-0">
          <RecapWave line={line} />
          {dots.map(({ item: { event }, left, top }) => (
            <span
              key={event.id}
              className={cn(
                "absolute size-[5px] -translate-x-1/2 -translate-y-1/2 rounded-full ring-1 ring-card transition-transform duration-(--ui-duration-fast) motion-reduce:transition-none",
                recapKinds[changed.get(event.id) === event.kind ? "done" : event.kind].dot,
                active === event.id && "scale-150",
              )}
              style={{ left, top }}
            />
          ))}
        </div>
        {selected && <RecapHint dot={selected} />}
      </div>
      <div className="mt-1 flex justify-between text-[11px] text-muted-foreground tabular-nums">
        <time dateTime={new Date(period.start).toISOString()}>
          {period.clock.format(period.start)}
        </time>
        <time dateTime={new Date(period.end).toISOString()}>{period.clock.format(period.end)}</time>
      </div>
    </div>
  );
}
export const DEFAULT_AGENT_RECAP_LABELS: AgentRecapLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  empty: "离开期间没有智能体活动",
  kind: { needs: "待处理", failed: "失败", done: "已完成" },
  laneEmpty: (kindLabel) => `暂无${kindLabel}任务`,
  sincePrefix: "自",
  sinceSuffix: "起",
  duration: (hours, minutes) =>
    [hours && `${hours} 小时`, (!hours || minutes) && `${minutes} 分钟`].filter(Boolean).join(" "),
  retryItem: "重试",
  handle: "处理",
  review: "查看",
  reviewLoading: "加载中",
  pending: "处理中",
  undo: "撤销",
  redo: "重做",
  fixed: "已修复",
  handled: "已处理",
  completed: "已完成",
  undone: "已撤销",
  redone: "已重做",
  actionFailed: "操作失败",
  actionName: (action, title) => `${action}：${title}`,
};
type RecapKind = AgentRecapItem["kind"];
interface RecapPoint {
  event: AgentRecapItem;
  date: Date;
  time: string;
  position: number;
  delay: number;
}

interface RecapFormat {
  locale?: string;
  formatDate?: (date: Date) => string;
  labels: AgentRecapLabels;
}

/** 离线区间：时间与数字格式化、时长文案 */
function recapPeriod(start: number, end: number, { locale, formatDate, labels }: RecapFormat) {
  const time = new Intl.DateTimeFormat(locale, { hour: "2-digit", minute: "2-digit" });
  const clock = {
    format: (value: Date | number) =>
      formatDate ? formatDate(new Date(value)) : time.format(value),
  };
  const number = new Intl.NumberFormat(locale);
  const minutes = Math.floor((end - start) / 60000);
  const duration = labels.duration(Math.floor(minutes / 60), minutes % 60);
  return { start, end, clock, number, duration };
}

type RecapPeriod = ReturnType<typeof recapPeriod>;

function recapItems(events: readonly AgentRecapItem[], period: RecapPeriod, replay: number) {
  const items: RecapPoint[] = [];
  const { start, end, clock } = period;
  for (const event of events) {
    const date = new Date(event.at);
    const ms = date.getTime();
    if (!(ms >= start && ms <= end)) continue;
    const position = (ms - start) / Math.max(1, end - start);
    // 回放曲线使用 ease-out cubic，反解每个峰值出现的时间。
    const delay = replay * (1 - Math.cbrt(1 - position));
    items.push({ event, date, time: clock.format(date), position, delay });
  }
  // oxlint-disable-next-line unicorn/no-array-sort -- ES2022 不提供 toSorted，items 为本地新数组。
  return items.sort((a, b) => a.position - b.position);
}

function recapBoard(
  items: readonly RecapPoint[],
  changed: ReadonlyMap<string, RecapKind>,
  limit: number,
) {
  const lanes: Record<RecapKind, RecapPoint[]> = { needs: [], failed: [], done: [] };
  const counts = { needs: 0, failed: 0, done: 0 };
  let completed = 0;
  for (const item of items) {
    const { id, kind } = item.event;
    if (lanes[kind].length < limit) lanes[kind].push(item);
    if (changed.get(id) === kind) {
      if (kind !== "done") completed++;
    } else {
      counts[kind]++;
    }
  }
  return { lanes, counts, completed: completed + counts.done };
}
type Board = ReturnType<typeof recapBoard>;

const KINDS = ["needs", "failed", "done"] as const;
const NO_ITEMS: AgentRecapItem[] = [];

interface RecapHeaderProps {
  heading: string;
  title: ReactNode;
  period: RecapPeriod;
  board?: Board;
  labels: AgentRecapLabels;
}

function RecapCounts({
  period,
  board,
  labels,
}: Required<Omit<RecapHeaderProps, "heading" | "title">>) {
  return (
    <div className="flex flex-wrap gap-x-3 gap-y-1 pt-1">
      {(["done", "needs", "failed"] as const).map((kind) => {
        const Icon = recapKinds[kind].icon;
        return (
          <span key={kind} className="inline-flex items-center gap-1 whitespace-nowrap">
            <Icon size={13} aria-hidden />
            <span className="font-medium text-card-foreground tabular-nums">
              {period.number.format(kind === "done" ? board.completed : board.counts[kind])}
            </span>
            {labels.kind[kind]}
          </span>
        );
      })}
    </div>
  );
}

function RecapHeader({ heading, title, period, board, labels }: RecapHeaderProps) {
  return (
    <div
      data-slot="recap-header"
      className="flex flex-wrap items-start justify-between gap-2 text-muted-foreground"
    >
      <div className="min-w-0">
        <h2
          className="m-0 text-[15px] leading-6 font-medium wrap-anywhere text-card-foreground"
          id={heading}
        >
          {title}
        </h2>
        <div className="mt-0.5 flex flex-wrap items-center gap-1.5">
          <span>
            {labels.sincePrefix}{" "}
            <time dateTime={new Date(period.start).toISOString()}>
              {period.clock.format(period.start)}
            </time>{" "}
            {labels.sinceSuffix}
          </span>
          <span className="rounded-sm bg-muted px-1.5 py-0.5 text-[11px] font-medium tabular-nums">
            {period.duration}
          </span>
        </div>
      </div>
      {board && <RecapCounts period={period} board={board} labels={labels} />}
    </div>
  );
}

interface RecapLaneProps {
  kind: RecapKind;
  board: Board;
  actions: RecapActions;
  changed: ReadonlyMap<string, RecapKind>;
  number: Intl.NumberFormat;
  labels: AgentRecapLabels;
}

function RecapLane({ kind, board, actions, changed, number, labels }: RecapLaneProps) {
  const Icon = recapKinds[kind].icon;
  const label = labels.kind[kind];
  const items = board.lanes[kind];
  return (
    <div
      data-slot="recap-lane"
      data-kind={kind}
      className="min-w-0 rounded-2xl bg-muted/80 p-1 text-muted-foreground ring-1 ring-border/60 dark:bg-background/70"
    >
      <h3 className="m-0 flex h-8 items-center gap-2 px-2.5 text-xs font-medium">
        <Icon aria-hidden size={13} />
        {label}{" "}
        <span className="ml-auto rounded-md bg-foreground/5 px-1.5 py-0.5 text-[11px] tabular-nums">
          {number.format(board.counts[kind])}
        </span>
      </h3>
      {items.length ? (
        <ul className="m-0 grid list-none gap-1 p-0 text-card-foreground">
          {items.map((item) => (
            <RecapCard
              key={item.event.id}
              item={item}
              actions={actions}
              changed={changed.get(item.event.id) === kind}
              number={number}
              labels={labels}
            />
          ))}
        </ul>
      ) : (
        <p className="m-0 py-6 text-center">{labels.laneEmpty(label)}</p>
      )}
    </div>
  );
}

/** 回调成功后的已处理 / 已撤销标记、联动高亮与读屏播报 */
function useRecapState() {
  const [changed, setChanged] = useState(() => new Map<string, RecapKind>());
  const [hovered, hover] = useState<string | null>(null);
  const [focused, focus] = useState<string | null>(null);
  const [message, announce] = useState("");
  function toggle({ id, kind }: AgentRecapItem) {
    setChanged((previous) => {
      const next = new Map(previous);
      if (next.get(id) === kind) next.delete(id);
      else next.set(id, kind);
      return next;
    });
  }
  return {
    changed,
    active: hovered ?? focused,
    message,
    actions: { hover, focus, announce, toggle },
  };
}

function useRecapPeriod<TSource>(props: AgentRecapProps<TSource>, labels: AgentRecapLabels) {
  const [opened] = useState(Date.now);
  const start = new Date(props.since).getTime();
  const end = Math.max(start, new Date(props.until ?? opened).getTime());
  const locale = props.locale ?? "zh-CN";
  const { formatDate } = props;
  return useMemo(
    () => recapPeriod(start, end, { locale, formatDate, labels }),
    [start, end, locale, formatDate, labels],
  );
}

function useRecapData<TSource>(props: AgentRecapProps<TSource>) {
  const events = useAdaptedData(props) ?? NO_ITEMS;
  const labels = useMemo(
    () => ({ ...DEFAULT_AGENT_RECAP_LABELS, ...props.labels }),
    [props.labels],
  );
  const replay = props.replay ?? 1800;
  const period = useRecapPeriod(props, labels);
  const items = useMemo(() => recapItems(events, period, replay), [events, period, replay]);
  const { changed, active, message, actions } = useRecapState();
  const slots = Math.max(1, Math.floor(props.limit ?? 3));
  const board = useMemo(() => recapBoard(items, changed, slots), [items, changed, slots]);
  const { onAction, onUndo, onRedo } = props;
  return {
    events,
    labels,
    items,
    board,
    changed,
    period,
    active,
    message,
    replay,
    actions: { ...actions, onAction, onUndo, onRedo },
    style: {
      "--recap-replay": `${replay}ms`,
      "--recap-height": `${36 + slots * 94}px`,
      ...props.style,
    } as CSSProperties,
  };
}

/** 去掉组件自身的属性，剩余原生属性透传到根节点 */
function nativeArticleProps<TSource>(props: AgentRecapProps<TSource>) {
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
    since: _since,
    until: _until,
    limit: _limit,
    replay: _replay,
    locale: _locale,
    formatDate: _formatDate,
    labels: _labels,
    onAction: _onAction,
    onUndo: _onUndo,
    onRedo: _onRedo,
    className: _className,
    style: _style,
    ...rest
  } = props;
  return rest;
}

function RecapLanes({ board, actions, changed, number, labels }: Omit<RecapLaneProps, "kind">) {
  return (
    <div className="grid grid-cols-1 gap-2 @min-[608px]:min-h-(--recap-height) @min-[608px]:grid-cols-3">
      {KINDS.map((kind) => (
        <RecapLane
          key={kind}
          kind={kind}
          board={board}
          actions={actions}
          changed={changed}
          number={number}
          labels={labels}
        />
      ))}
    </div>
  );
}

export function AgentRecap<TSource = AgentRecapItem[]>(props: AgentRecapProps<TSource>) {
  const heading = useId();
  const data = useRecapData(props);
  const { period, board, items, changed, active, actions, labels } = data;
  const status = resolveDataStatus(props.status, data.events.length === 0);
  const success = status === "success";
  return (
    <article
      data-slot="agent-recap"
      data-status={status}
      aria-labelledby={props["aria-label"] ? undefined : heading}
      aria-busy={status === "loading" || undefined}
      data-replay={success && data.replay > 0}
      className={cn(agentRecapVariants, props.className)}
      style={data.style}
      {...nativeArticleProps(props)}
    >
      {success && data.replay > 0 && <style>{recapAnimations}</style>}
      <RecapHeader
        heading={heading}
        title={props.title ?? "你离开期间"}
        period={period}
        board={success ? board : undefined}
        labels={labels}
      />
      <DataState
        status={status}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={labels}
      >
        <RecapChart items={items} period={period} active={active} changed={changed} />
        <RecapLanes
          board={board}
          actions={actions}
          changed={changed}
          number={period.number}
          labels={labels}
        />
      </DataState>
      <output aria-live="polite" className="sr-only">
        {data.message}
      </output>
    </article>
  );
}
