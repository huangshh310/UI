// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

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
  needs: { label: "待处理", icon: UserRound, dot: "bg-warning" },
  failed: { label: "失败", icon: TriangleAlert, dot: "bg-destructive" },
  done: { label: "已完成", icon: CircleCheck, dot: "bg-muted-foreground" },
};

export const agentRecapVariants =
  "@container box-border w-full min-w-0 rounded-2xl border border-solid border-border bg-card px-[15px] pt-[15px] pb-[11px] font-sans text-xs leading-4 text-card-foreground shadow-sm [&_*]:box-border";
export const recapButton =
  "h-6 min-w-0 cursor-pointer truncate rounded-md border-0 bg-transparent px-2 py-0 font-sans text-xs leading-4 text-muted-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-accent hover:text-accent-foreground focus-visible:ring-2 focus-visible:ring-ring active:bg-muted aria-disabled:cursor-wait motion-reduce:transition-none";
export const recapCard =
  "relative flex h-[90px] min-w-0 flex-col justify-between rounded-xl border border-solid border-border bg-card p-2 shadow-xs transition-shadow duration-(--ui-duration-fast) hover:shadow-sm focus-within:shadow-sm motion-reduce:transition-none";
export const recapAnimations = `
@keyframes matt-recap-sweep { from { clip-path: inset(0 100% 0 0) } to { clip-path: inset(0) } }
@keyframes matt-recap-enter { from { opacity: 0; transform: translateY(4px); filter: blur(3px) } }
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
type RecapTime = Date | string | number;

export interface RecapEvent {
  id: string;
  at: RecapTime;
  kind: "needs" | "failed" | "done";
  title: string;
  detail?: string;
  logo?: ReactNode;
  count?: number;
  action?: string;
  doneLabel?: string;
}

export interface AgentRecapProps extends Omit<ComponentProps<"section">, "children"> {
  events: readonly RecapEvent[];
  since: RecapTime;
  until?: RecapTime;
  limit?: number;
  replay?: number;
  locale?: string;
  onAction?: (event: RecapEvent, action: "primary" | "review") => void | Promise<unknown>;
  onUndo?: (event: RecapEvent) => void | Promise<unknown>;
  onRedo?: (event: RecapEvent) => void | Promise<unknown>;
}
interface RecapActions extends Pick<AgentRecapProps, "onAction" | "onUndo" | "onRedo"> {
  announce: (text: string) => void;
  toggle: (event: RecapEvent) => void;
  hover: (id: string | null) => void;
  focus: (id: string | null) => void;
}

interface RecapCardProps {
  item: RecapItem;
  changed: boolean;
  actions: RecapActions;
  number: Intl.NumberFormat;
}

function recapLabels(event: RecapEvent, changed: boolean) {
  if (event.kind === "done") {
    return changed
      ? { label: "重做", tag: "已撤销", result: "已重做" }
      : { label: "撤销", tag: "已完成", result: "已撤销" };
  }
  const failed = event.kind === "failed";
  const result = event.doneLabel ?? (failed ? "已修复" : "已处理");
  if (changed) return { label: "撤销", tag: result, result: "已撤销" };
  return { label: event.action ?? (failed ? "重试" : "处理"), tag: null, result };
}

function runRecapAction(
  actions: RecapActions,
  event: RecapEvent,
  changed: boolean,
  review: boolean,
) {
  if (review) return actions.onAction?.(event, "review");
  if (event.kind === "done" && changed) return actions.onRedo?.(event);
  if (changed || event.kind === "done") return actions.onUndo?.(event);
  return actions.onAction?.(event, "primary");
}

function useRecapAction({ item: { event }, actions, changed }: RecapCardProps) {
  const [pending, setPending] = useState<"review" | "primary" | null>(null);
  const [error, setError] = useState(false);
  const labels = recapLabels(event, changed);
  async function run(action: "review" | "primary") {
    if (pending) return;
    setError(false);
    const review = action === "review";
    try {
      const work = runRecapAction(actions, event, changed, review);
      if (work) {
        setPending(action);
        await work;
      }
    } catch {
      setError(true);
      actions.announce(`操作失败：${event.title}`);
      return;
    } finally {
      setPending(null);
    }
    if (!review) {
      actions.toggle(event);
      actions.announce(`${labels.result}：${event.title}`);
    }
  }
  return { pending, error, run, ...labels };
}

function RecapTag({ error, tag, undone }: { error: boolean; tag: string | null; undone: boolean }) {
  if (error) return <span className="truncate text-destructive">操作失败</span>;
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

function RecapPending() {
  return (
    <>
      <LoaderCircle
        aria-hidden
        size={12}
        className="mr-1 inline-block align-middle motion-safe:animate-spin"
      />
      处理中
    </>
  );
}

function RecapControls(props: RecapCardProps) {
  const {
    item: { event },
    changed,
  } = props;
  const { pending, error, run, label, tag } = useRecapAction(props);
  const undone = event.kind === "done" && changed;
  const focusEvents = {
    onFocus: () => props.actions.focus(event.id),
    onBlur: () => props.actions.focus(null),
  };
  return (
    <div className="flex items-center gap-1" aria-busy={!!pending}>
      <RecapTag error={error} tag={tag} undone={undone} />
      <span className="ml-auto" />
      {event.kind === "needs" && !changed && props.actions.onAction && (
        <button
          {...focusEvents}
          type="button"
          className={recapButton}
          aria-label={`查看：${event.title}`}
          aria-disabled={!!pending}
          onClick={() => void run("review")}
        >
          {pending === "review" ? "加载中" : "查看"}
        </button>
      )}
      <button
        {...focusEvents}
        type="button"
        className={cn(
          recapButton,
          !tag &&
            "border border-solid border-border bg-card font-medium text-card-foreground shadow-sm dark:bg-accent",
        )}
        aria-label={`${label}：${event.title}`}
        aria-disabled={!!pending}
        onClick={() => void run("primary")}
      >
        {pending === "primary" ? <RecapPending /> : label}
      </button>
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

function buildRecapCurve(items: readonly RecapItem[]) {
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
  items: readonly RecapItem[];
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
type RecapKind = RecapEvent["kind"];
interface RecapItem {
  event: RecapEvent;
  date: Date;
  time: string;
  position: number;
  delay: number;
}

function recapPeriod(start: number, end: number, locale: string) {
  const clock = new Intl.DateTimeFormat(locale, { hour: "2-digit", minute: "2-digit" });
  const number = new Intl.NumberFormat(locale);
  const minutes = Math.floor((end - start) / 60000);
  const hours = Math.floor(minutes / 60);
  const duration = [
    hours && `${number.format(hours)} 小时`,
    (!hours || minutes % 60) && `${number.format(minutes % 60)} 分钟`,
  ]
    .filter(Boolean)
    .join(" ");
  return { start, end, clock, number, duration };
}

type RecapPeriod = ReturnType<typeof recapPeriod>;

function recapItems(events: readonly RecapEvent[], period: RecapPeriod, replay: number) {
  const items: RecapItem[] = [];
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
  items: readonly RecapItem[],
  changed: ReadonlyMap<string, RecapKind>,
  limit: number,
) {
  const lanes: Record<RecapKind, RecapItem[]> = { needs: [], failed: [], done: [] };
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

interface RecapHeaderProps {
  heading: string;
  title: string;
  period: RecapPeriod;
  board: Board;
}

function RecapHeader({ heading, title, period, board }: RecapHeaderProps) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-2 text-muted-foreground">
      <div className="min-w-0">
        <h2
          className="m-0 text-[15px] leading-6 font-medium wrap-anywhere text-card-foreground"
          id={heading}
        >
          {title}
        </h2>
        <div className="mt-0.5 flex flex-wrap items-center gap-1.5">
          <span>
            自{" "}
            <time dateTime={new Date(period.start).toISOString()}>
              {period.clock.format(period.start)}
            </time>{" "}
            起
          </span>
          <span className="rounded-sm bg-muted px-1.5 py-0.5 text-[11px] font-medium tabular-nums">
            {period.duration}
          </span>
        </div>
      </div>
      <div className="flex flex-wrap gap-x-3 gap-y-1 pt-1">
        {(["done", "needs", "failed"] as const).map((kind) => {
          const { label, icon: Icon } = recapKinds[kind];
          return (
            <span key={kind} className="inline-flex items-center gap-1 whitespace-nowrap">
              <Icon size={13} aria-hidden />
              <span className="font-medium text-card-foreground tabular-nums">
                {period.number.format(kind === "done" ? board.completed : board.counts[kind])}
              </span>
              {label}
            </span>
          );
        })}
      </div>
    </div>
  );
}

interface RecapLaneProps {
  kind: RecapKind;
  board: Board;
  actions: RecapActions;
  changed: ReadonlyMap<string, RecapKind>;
  number: Intl.NumberFormat;
}

function RecapLane({ kind, board, actions, changed, number }: RecapLaneProps) {
  const { label, icon: Icon } = recapKinds[kind];
  const items = board.lanes[kind];
  return (
    <div
      data-slot="recap-lane"
      className="min-w-0 rounded-2xl bg-muted/65 p-1 text-muted-foreground dark:bg-background/70"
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
            />
          ))}
        </ul>
      ) : (
        <p className="m-0 py-6 text-center">暂无{label}任务</p>
      )}
    </div>
  );
}

function useRecapState() {
  const [changed, setChanged] = useState(() => new Map<string, RecapKind>());
  const [hovered, hover] = useState<string | null>(null);
  const [focused, focus] = useState<string | null>(null);
  const [message, announce] = useState("");
  function toggle({ id, kind }: RecapEvent) {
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

function useRecapData(props: AgentRecapProps) {
  const [opened] = useState(Date.now);
  const {
    events,
    since,
    until = opened,
    title = "你离开期间",
    limit = 3,
    replay = 1800,
    locale = "zh-CN",
    onAction,
    onUndo,
    onRedo,
    className,
    style,
    ...rest
  } = props;
  const start = new Date(since).getTime();
  const end = Math.max(start, new Date(until).getTime());
  const period = useMemo(() => recapPeriod(start, end, locale), [start, end, locale]);
  const items = useMemo(() => recapItems(events, period, replay), [events, period, replay]);
  const { changed, active, message, actions } = useRecapState();
  const slots = Math.max(1, Math.floor(limit));
  const board = useMemo(() => recapBoard(items, changed, slots), [items, changed, slots]);
  return {
    items,
    title,
    board,
    changed,
    period,
    active,
    message,
    className,
    rest,
    replay,
    actions: { ...actions, onAction, onUndo, onRedo },
    style: {
      "--recap-replay": `${replay}ms`,
      "--recap-height": `${36 + slots * 94}px`,
      ...style,
    } as CSSProperties,
  };
}

export function AgentRecap(props: AgentRecapProps) {
  const heading = useId();
  const data = useRecapData(props);
  const { period, board, items, changed, active, actions } = data;
  return (
    <section
      data-slot="agent-recap"
      aria-labelledby={props["aria-label"] ? undefined : heading}
      data-replay={data.replay > 0}
      className={cn(agentRecapVariants, data.className)}
      style={data.style}
      {...data.rest}
    >
      {data.replay > 0 && <style>{recapAnimations}</style>}
      <RecapHeader heading={heading} title={data.title} period={period} board={board} />
      <RecapChart items={items} period={period} active={active} changed={changed} />
      <div className="grid grid-cols-1 gap-2 @min-[608px]:min-h-(--recap-height) @min-[608px]:grid-cols-3">
        {(["needs", "failed", "done"] as const).map((kind) => (
          <RecapLane
            key={kind}
            kind={kind}
            board={board}
            actions={actions}
            changed={changed}
            number={period.number}
          />
        ))}
      </div>
      <output aria-live="polite" className="sr-only">
        {data.message}
      </output>
    </section>
  );
}
