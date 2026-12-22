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
import { Popover } from "@base-ui/react/popover";
import { Check } from "lucide-react";
import {
  type CSSProperties,
  type ComponentProps,
  type ReactNode,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";

export const blockedOnYouVariants =
  "@container box-border w-full min-w-0 rounded-xl bg-card font-sans text-[13px] leading-5 text-card-foreground tabular-nums shadow-sm ring-1 ring-border [&_*]:box-border [--blocked-l:.59] dark:[--blocked-l:.76]";
export const blockedPink =
  "[--blocked-pink:oklch(from_var(--ui-destructive,var(--destructive))_l_c_355)]";
export const blockedWait =
  "absolute top-0 flex h-full min-w-px origin-left cursor-pointer appearance-none items-center justify-center overflow-hidden rounded-md border-0 bg-(--blocked-pink)/5 p-0 font-sans text-xs font-medium text-(--blocked-pink) shadow-xs ring-1 ring-(--blocked-pink)/15 ring-inset outline-none hover:ring-(--blocked-pink)/60 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring data-[popup-open]:ring-(--blocked-pink)";
export const blockedHatch =
  "pointer-events-none absolute inset-0 [background-image:repeating-linear-gradient(-45deg,currentColor_0_1.5px,transparent_1.5px_5px)] opacity-[.14]";
export const blockedWork =
  "absolute top-0 flex h-full origin-left items-center overflow-hidden rounded-md bg-(--blocked-color)/10 text-xs shadow-xs ring-1 ring-(--blocked-color)/15 ring-inset";
export const blockedPanel =
  "box-border max-h-(--available-height) max-w-(--available-width) overflow-auto rounded-xl bg-popover p-3 font-sans text-[13px] leading-5 text-popover-foreground tabular-nums shadow-md ring-1 ring-border outline-none [&_*]:box-border";
export const blockedAction =
  "h-8 cursor-pointer appearance-none rounded-lg border-0 px-3 font-sans text-[13px] font-medium shadow-xs outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";
const blockedHues = [255, 302, 181, 60, 250, 145];
export function blockedColor(index: number) {
  const n = index % blockedHues.length;
  return `oklch(var(--blocked-l) ${n === 4 ? 0.04 : 0.15} ${blockedHues[n]})`;
}
export const blockedMotion = `@media (prefers-reduced-motion:no-preference){
@keyframes matt-blocked-enter{from{transform:scaleX(0)}}
@keyframes matt-blocked-light{from{transform:translateX(-100%)}to{transform:translateX(100%)}}
@keyframes matt-blocked-dot{50%{opacity:.2}}
@keyframes matt-blocked-stripes{to{background-position:14.142px 0}}
@keyframes matt-blocked-open{from{opacity:0;translate:0 3px}}
[data-slot=blocked-work],[data-slot=blocked-wait]{animation:matt-blocked-enter var(--ui-duration-slow) var(--ui-ease-out)}
[data-slot=blocked-wait][data-live] [data-slot=blocked-stripes]{animation:matt-blocked-stripes calc(var(--ui-duration-slow)*4) linear infinite}
[data-slot=blocked-sweep]{animation:matt-blocked-light calc(var(--ui-duration-slow)*6) ease-in-out infinite}
[data-slot=blocked-working] rect{animation:matt-blocked-dot calc(var(--ui-duration-slow)*4) ease-in-out infinite}
[data-slot=blocked-working] rect:nth-child(2n){animation-delay:calc(-2*var(--ui-duration-slow))}
[data-slot=blocked-working] rect:nth-child(3n){animation-delay:calc(-1*var(--ui-duration-slow))}
[data-slot=blocked-detail]{animation:matt-blocked-open var(--ui-duration-fast) var(--ui-ease-out)}
}`;
export interface BlockedAgent {
  id: string;
  name: string;
  color?: string;
}

export interface BlockedSpan {
  id: string;
  /** 所属智能体的 id */
  agent: string;
  kind: "work" | "wait";
  title: string;
  start: number | Date;
  /** 省略表示仍在进行 */
  end?: number | Date;
  /** 等待段的问题全文 */
  ask?: string;
}

/** 组件数据模型：智能体泳道与它们的工作 / 等待时间段 */
export interface BlockedOnYouData {
  agents: readonly BlockedAgent[];
  spans: readonly BlockedSpan[];
}

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface BlockedOnYouLabels extends DataStateLabels {
  /** 默认标题 */
  title: string;
  pending: (count: number) => string;
  nonePending: string;
  totalWaited: (duration: string) => string;
  now: string;
  waitColumn: string;
  working: string;
  finished: string;
  waiting: string;
  answered: string;
  requestedAt: string;
  waitedSoFar: string;
  waitDuration: string;
  answeredAt: string;
  later: string;
  approve: string;
  /** 工作段的无障碍描述 */
  workBar: (agent: string, title: string, state: string) => string;
  /** 等待段按钮的无障碍名称 */
  waitBar: (agent: string, state: string, title: string, duration: string) => string;
}

export interface BlockedOnYouBaseProps
  extends Omit<ComponentProps<"article">, "children">, DataStatusProps {
  now?: number | Date;
  from?: number | Date;
  to?: number | Date;
  /** 覆盖刻度与详情中的时间格式 */
  formatTime?: (time: number) => string;
  /** 覆盖时长格式 */
  formatDuration?: (ms: number) => string;
  /** 覆盖组件内部文案 */
  labels?: Partial<BlockedOnYouLabels>;
  /** 点击批准时返回原请求；未提供时详情只读，不渲染批准按钮 */
  onResolve?: (span: BlockedSpan) => void;
}

export type BlockedOnYouProps<TSource = BlockedOnYouData> = BlockedOnYouBaseProps &
  DataSourceProps<BlockedOnYouData, TSource>;
function BlockedMark({ lane, live }: { lane: BlockedLane; live: boolean }) {
  const { agent, index } = lane;
  let pattern = 0;
  for (let i = 0; i < agent.id.length; i++) pattern = (pattern * 31 + agent.id.charCodeAt(i)) & 511;
  return (
    <svg
      aria-hidden
      viewBox="0 0 16 16"
      fill="currentColor"
      className="size-4 shrink-0"
      data-slot={live ? "blocked-working" : "blocked-mark"}
      style={{ color: agent.color ?? blockedColor(index) }}
    >
      {Array.from({ length: 9 }, (_, i) => (
        <rect
          key={i}
          x={2 + (i % 3) * 5}
          y={2 + Math.floor(i / 3) * 5}
          width="3"
          height="3"
          rx=".5"
          opacity={(pattern | 69) & (1 << i) ? 1 : 0.2}
        />
      ))}
    </svg>
  );
}
interface BlockedView {
  width: number;
  compact: boolean;
  track: number;
  formatTime: (t: number) => string;
  formatDuration: (ms: number) => string;
  labels: BlockedOnYouLabels;
  onResolve: BlockedOnYouBaseProps["onResolve"];
}
interface DetailProps {
  lane: BlockedLane;
  item: BlockedItem;
  view: BlockedView;
}
function BlockedFacts({ item, view }: { item: BlockedItem; view: BlockedView }) {
  const { formatTime, formatDuration, labels } = view;
  return (
    <dl
      data-slot="blocked-facts"
      className="m-0 grid grid-cols-3 gap-1 border-0 border-t border-solid border-border pt-2 text-xs leading-[18px] [&_dd]:m-0 [&_dd]:font-medium [&_dt]:text-muted-foreground"
    >
      <div>
        <dt>{labels.requestedAt}</dt>
        <dd>{formatTime(item.start)}</dd>
      </div>
      <div>
        <dt>{item.open ? labels.waitedSoFar : labels.waitDuration}</dt>
        <dd>{formatDuration(item.stop - item.start)}</dd>
      </div>
      {!item.open && (
        <div>
          <dt>{labels.answeredAt}</dt>
          <dd>{formatTime(item.stop)}</dd>
        </div>
      )}
    </dl>
  );
}
function BlockedBody({ lane, item, view }: DetailProps) {
  const { span, open } = item;
  return (
    <>
      <div className="flex items-center gap-2">
        <BlockedMark lane={lane} live={false} />
        <Popover.Title className="m-0 min-w-0 flex-1 text-[13px] leading-5 font-medium wrap-anywhere">
          {lane.agent.name}
          <span className="sr-only">：{span.title}</span>
        </Popover.Title>
        <span
          className={cn(
            "flex shrink-0 items-center gap-1 rounded-md px-1.5 text-xs leading-5 font-medium",
            open ? "bg-(--blocked-pink)/10 text-(--blocked-pink)" : "bg-success/10 text-success",
          )}
        >
          {open ? (
            <span className="size-1.5 rounded-full bg-current" />
          ) : (
            <Check aria-hidden size={12} />
          )}
          {open ? view.labels.waiting : view.labels.answered}
        </span>
      </div>
      <Popover.Description className="m-0 wrap-anywhere">
        {span.ask ?? span.title}
      </Popover.Description>
      <BlockedFacts item={item} view={view} />
    </>
  );
}
function detailPosition(item: BlockedItem, { compact, width, track }: BlockedView) {
  const left = (compact ? 24 : 150) + item.left * track + 1;
  const cardWidth = compact ? width : 280;
  const shift = compact
    ? -left
    : left + cardWidth > width
      ? Math.max(-left, item.width * track - 2 - cardWidth)
      : 0;
  return { cardWidth, shift };
}
const detailClass = cn(
  blockedPanel,
  blockedPink,
  "grid gap-2 wrap-anywhere [--blocked-l:.59] dark:[--blocked-l:.76]",
);
function BlockedDetail({ lane, item, view }: DetailProps) {
  const approve = useRef<HTMLButtonElement>(null);
  const { onResolve } = view;
  const { cardWidth, shift } = detailPosition(item, view);
  return (
    <Popover.Portal>
      <Popover.Positioner
        align="start"
        alignOffset={shift}
        sideOffset={8}
        collisionPadding={8}
        className="z-(--ui-z-popover)"
      >
        <Popover.Popup
          data-slot="blocked-detail"
          className={detailClass}
          style={{ width: cardWidth }}
          initialFocus={item.open && onResolve ? approve : true}
        >
          <BlockedBody lane={lane} item={item} view={view} />
          {item.open && onResolve && (
            <div className="flex flex-wrap justify-end gap-2">
              <Popover.Close
                className={cn(
                  blockedAction,
                  "bg-card text-card-foreground ring-1 ring-border hover:bg-muted",
                )}
              >
                {view.labels.later}
              </Popover.Close>
              <Popover.Close
                ref={approve}
                className={cn(
                  blockedAction,
                  "bg-foreground text-background hover:bg-foreground/90",
                )}
                onClick={() => onResolve(item.span)}
              >
                {view.labels.approve}
              </Popover.Close>
            </div>
          )}
        </Popover.Popup>
      </Popover.Positioner>
    </Popover.Portal>
  );
}
interface BarProps {
  item: BlockedItem;
  lane: BlockedLane;
  view: BlockedView;
  from: number;
}
function barStyle(item: BlockedItem) {
  return {
    left: `calc(${item.left * 100}% + 1px)`,
    width: `max(1px, calc(${item.width * 100}% - 2px))`,
  };
}
function WorkBar({ item, lane, view }: BarProps) {
  const { span, open } = item;
  const { labels } = view;
  const label = labels.workBar(
    lane.agent.name,
    span.title,
    open ? labels.working : labels.finished,
  );
  return (
    <span data-slot="blocked-work" style={barStyle(item)} className={blockedWork} title={label}>
      <span className="sr-only">{label}</span>
      {!view.compact && item.width * view.track >= 32 && (
        <span aria-hidden className="truncate px-2">
          {span.title}
        </span>
      )}
      {open && (
        <>
          <span
            data-slot="blocked-sweep"
            className="pointer-events-none absolute inset-0 bg-linear-to-r from-transparent via-card/70 to-transparent"
          />
          <span className="pointer-events-none absolute inset-y-0 right-0 w-7 bg-linear-to-r from-transparent to-(--blocked-color)/20" />
        </>
      )}
    </span>
  );
}
function WaitBar({ item, lane, view, from }: BarProps) {
  const { span, open } = item;
  const { labels } = view;
  const time = view.formatDuration(item.stop - Math.max(from, item.start));
  const width = item.width * view.track - 2;
  const full = !view.compact && width >= 112;
  const showTime = width >= time.length * 6.5 + 12;
  return (
    <Popover.Root>
      <Popover.Trigger
        data-slot="blocked-wait"
        data-live={open ? "" : undefined}
        aria-label={labels.waitBar(
          lane.agent.name,
          open ? labels.waiting : labels.answered,
          span.title,
          time,
        )}
        style={barStyle(item)}
        className={cn(blockedWait, open && "bg-(--blocked-pink)/10")}
      >
        <span data-slot="blocked-stripes" aria-hidden className={blockedHatch} />
        {full && <span className="min-w-0 flex-1 truncate pl-2 text-left">{span.title}</span>}{" "}
        {showTime && (
          <span className={cn("shrink-0 whitespace-nowrap tabular-nums", full && "px-2")}>
            {time}
          </span>
        )}
        {open && (
          <span
            aria-hidden
            className="absolute inset-y-0 right-0 w-0.5 bg-current/70 shadow-[0_0_6px_currentColor]"
          />
        )}
      </Popover.Trigger>
      <BlockedDetail lane={lane} item={item} view={view} />
    </Popover.Root>
  );
}
function BlockedRow({ lane, view, from }: Omit<BarProps, "item">) {
  const color = lane.agent.color ?? blockedColor(lane.index);
  return (
    <li
      className="grid h-11 grid-cols-[var(--blocked-columns)] items-center border-0 border-b border-solid border-border"
      style={{ "--blocked-color": color } as CSSProperties}
    >
      <div className="flex min-w-0 items-center gap-2 pr-2">
        <BlockedMark lane={lane} live={lane.working} />
        <span className="hidden truncate font-medium @min-[560px]:block" data-slot="blocked-name">
          {lane.agent.name}
        </span>
        <span className="sr-only @min-[560px]:hidden">{lane.agent.name}</span>
      </div>
      <div className="relative h-[26px] min-w-0">
        {lane.items.map((item) => {
          const Bar = item.span.kind === "wait" ? WaitBar : WorkBar;
          return <Bar key={item.span.id} item={item} lane={lane} view={view} from={from} />;
        })}
      </div>
      <span
        className={cn(
          "text-right text-xs whitespace-nowrap text-muted-foreground",
          lane.pending && "font-medium text-(--blocked-pink)",
        )}
      >
        {view.formatDuration(lane.waited)}
      </span>
    </li>
  );
}
export const DEFAULT_BLOCKED_ON_YOU_LABELS: BlockedOnYouLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  empty: "暂无智能体",
  title: "等待你确认",
  pending: (count) => `${count} 项待处理`,
  nonePending: "暂无待处理",
  totalWaited: (duration) => `累计等待 ${duration}`,
  now: "现在",
  waitColumn: "等待",
  working: "工作中",
  finished: "已结束",
  waiting: "等待中",
  answered: "已答复",
  requestedAt: "发起",
  waitedSoFar: "已等待",
  waitDuration: "等待时长",
  answeredAt: "答复",
  later: "稍后",
  approve: "批准",
  workBar: (agent, title, state) => `${agent}：${title}，${state}`,
  waitBar: (agent, state, title, duration) => `${agent}，${state}：${title} ${duration}`,
};

const minute = 60_000;
function blockedTime(ms: number) {
  const t = new Date(ms);
  return `${t.getHours()}:${String(t.getMinutes()).padStart(2, "0")}`;
}
function blockedDuration(ms: number) {
  const minutes = Math.floor(ms / minute);
  if (!minutes) return ms > 0 ? "<1m" : "0m";
  if (minutes < 60) return `${minutes}m`;
  const rest = minutes % 60;
  return `${Math.floor(minutes / 60)}h${rest ? ` ${rest}m` : ""}`;
}
interface BlockedItem {
  span: BlockedSpan;
  start: number;
  stop: number;
  open: boolean;
  left: number;
  width: number;
}
interface BlockedLane {
  agent: BlockedAgent;
  index: number;
  items: BlockedItem[];
  waited: number;
  pending: boolean;
  working: boolean;
}
function collectBlocked(
  agents: readonly BlockedAgent[],
  spans: readonly BlockedSpan[],
  now: number,
) {
  const lanes = agents.map<BlockedLane>((agent, index) => ({
    agent,
    index,
    items: [],
    waited: 0,
    pending: false,
    working: false,
  }));
  const map = new Map(lanes.map((lane) => [lane.agent.id, lane]));
  let earliest = now;
  for (const span of spans) {
    const lane = map.get(span.agent),
      start = +span.start,
      end = span.end === undefined ? Infinity : +span.end;
    if (!lane || !Number.isFinite(start) || start > now || !(end > start)) continue;
    earliest = Math.min(start, earliest);
    lane.items.push({ span, start, stop: Math.min(now, end), open: end > now, left: 0, width: 0 });
  }
  return { lanes, earliest };
}
function layoutBlockedLane(lane: BlockedLane, from: number, to: number, now: number) {
  let count = 0;
  const range = to - from;
  let visible = 0;
  for (const item of lane.items) {
    const start = Math.max(from, item.start),
      stop = Math.min(to, item.stop);
    if (stop <= start && !(start === now && item.open && now < to)) continue;
    item.left = (start - from) / range;
    item.width = (stop - start) / range;
    if (item.span.kind === "wait") {
      lane.waited += stop - start;
      if (item.open) {
        lane.pending = true;
        count++;
      }
    } else if (item.open) lane.working = true;
    lane.items[visible++] = item;
  }
  lane.items.length = visible;
  lane.items.sort((a, b) => a.start - b.start);
  return count;
}
function blockedPlan(
  agents: readonly BlockedAgent[],
  spans: readonly BlockedSpan[],
  now: number,
  begin: number | Date | undefined,
  finish: number | Date | undefined,
) {
  const { lanes, earliest } = collectBlocked(agents, spans, now);
  const from = begin === undefined ? earliest : +begin;
  const to = finish === undefined ? now + Math.max(minute, (now - from) * 0.08) : +finish;
  let pending = 0,
    total = 0;
  for (const lane of lanes) {
    pending += layoutBlockedLane(lane, from, to, now);
    total += lane.waited;
  }
  const cursor = from <= now && now <= to && to > from ? (now - from) / (to - from) : undefined;
  return { lanes, from, to, cursor, pending, total };
}
type BlockedPlan = ReturnType<typeof blockedPlan>;
const steps = [1, 2, 5, 10, 15, 30, 60, 120, 180, 360, 720, 1440, 2880, 7200, 10080];
function blockedInterval(target: number) {
  if (target < minute) return Math.max(1, Math.ceil(target / 1000)) * 1000;
  return (
    (steps.find((n) => n * minute >= target) ?? Math.ceil(target / (1440 * minute)) * 1440) * minute
  );
}
function blockedTicks(
  { from, to }: BlockedPlan,
  width: number,
  nowX: number | undefined,
  formatTime: (t: number) => string,
) {
  const range = to - from;
  if (!Number.isFinite(range) || range <= 0 || !width) return [];
  const target = range / Math.max(1, Math.floor(width / 64));
  const step = blockedInterval(target);
  const ticks = [];
  let last = -Infinity,
    previous = "";
  for (let i = 0; i <= range / step; i++) {
    const time = from + i * step,
      x = (width * i * step) / range;
    const label = formatTime(time),
      half = label.length * 3.5;
    const visible =
      label !== previous &&
      x - half > last + 6 &&
      (nowX === undefined || Math.abs(x - nowX) > half + 26);
    if (visible) {
      last = x + half;
      previous = label;
    }
    ticks.push({ time, x, label: visible ? label : null });
  }
  return ticks;
}
/** 与测量无关的展示配置：文案、格式化与批准回调 */
type BlockedBaseView = Omit<BlockedView, "width" | "compact" | "track">;

function useBlockedClock(now: BlockedOnYouBaseProps["now"]) {
  const [clock, setClock] = useState<number | null>(null);
  const live = now === undefined;
  useEffect(() => {
    if (!live) return;
    function tick() {
      setClock(Date.now());
    }
    tick();
    const timer = window.setInterval(tick, 1000);
    return () => window.clearInterval(timer);
  }, [live]);
  return live ? clock : +now;
}
function useBlockedBoard() {
  const board = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(728);
  useLayoutEffect(() => {
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(([entry]) => {
      if (entry?.contentRect.width) setWidth(entry.contentRect.width);
    });
    observer.observe(board.current!);
    return () => observer.disconnect();
  }, []);
  const compact = width < 528;
  return { board, width, compact, track: Math.max(0, width - (compact ? 82 : 208)) };
}
function BlockedAxis({ plan, view }: { plan: BlockedPlan; view: BlockedView }) {
  const { cursor } = plan;
  const { track, formatTime } = view;
  const nowX = cursor === undefined ? undefined : cursor * track;
  const times = blockedTicks(plan, track, nowX, formatTime);
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-y-0 right-[58px] left-6 text-[11px] leading-4 text-muted-foreground @min-[560px]:left-[150px]"
    >
      {times.map(({ time, x, label }) => {
        return (
          <div key={time} className="absolute inset-y-0 w-px" style={{ left: x }}>
            {label && (
              <span className="absolute top-0.5 left-0 -translate-x-1/2 whitespace-nowrap">
                {label}
              </span>
            )}
            <span className="absolute inset-x-0 top-6 bottom-0 border-0 border-l border-dashed border-border" />
          </div>
        );
      })}
      {nowX !== undefined && (
        <div
          data-slot="blocked-now"
          className="absolute top-0.5 bottom-0 w-px bg-foreground/30"
          style={{ left: nowX }}
        >
          <span className="absolute left-0 -translate-x-1/2 rounded-md bg-foreground px-1.5 whitespace-nowrap text-background">
            {view.labels.now}
          </span>
        </div>
      )}
    </div>
  );
}
function BlockedHead({
  titleId,
  title,
  plan,
  view,
}: {
  titleId: string;
  title: ReactNode;
  plan: BlockedPlan | null;
  view: BlockedBaseView;
}) {
  const { labels } = view;
  return (
    <div className="flex min-h-6 flex-wrap items-center justify-between gap-x-3 gap-y-1">
      <h2 id={titleId} className="m-0 min-w-0 text-[13px] leading-5 font-medium wrap-anywhere">
        {title}
      </h2>
      <output
        aria-live="polite"
        data-slot="blocked-summary"
        className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs leading-5 text-muted-foreground"
      >
        {plan && (
          <>
            <span
              className={cn(
                "inline-flex items-center gap-1.5 rounded-md px-1.5 font-medium",
                plan.pending ? "bg-(--blocked-pink)/10 text-(--blocked-pink)" : "bg-muted",
              )}
            >
              {plan.pending > 0 && (
                <span aria-hidden className="size-1.5 rounded-full bg-current" />
              )}
              {plan.pending ? labels.pending(plan.pending) : labels.nonePending}
            </span>
            <span>{labels.totalWaited(view.formatDuration(plan.total))}</span>
          </>
        )}
      </output>
    </div>
  );
}
function BlockedBoard({
  plan,
  base,
  clock,
}: {
  plan: BlockedPlan;
  base: BlockedBaseView;
  clock: number | null;
}) {
  const { board, ...size } = useBlockedBoard();
  const view: BlockedView = { ...size, ...base };
  return (
    <div
      data-slot="blocked-board"
      className="relative mt-3 [--blocked-columns:24px_minmax(0,1fr)_58px] @min-[560px]:[--blocked-columns:150px_minmax(0,1fr)_58px]"
      ref={board}
    >
      <div
        aria-hidden
        className="h-6 pt-0.5 text-right text-[11px] leading-4 text-muted-foreground"
      >
        {view.labels.waitColumn}
      </div>
      {clock !== null && <BlockedAxis plan={plan} view={view} />}
      <ul className="m-0 list-none p-0 shadow-[inset_0_1px_var(--ui-border,var(--border))]">
        {plan.lanes.map((lane) => (
          <BlockedRow key={lane.agent.id} lane={lane} view={view} from={plan.from} />
        ))}
      </ul>
    </div>
  );
}
/** 去掉组件自身的属性，剩余原生属性透传到根节点 */
function nativeSectionProps<TSource>(props: BlockedOnYouProps<TSource>) {
  const {
    data: _data,
    adapter: _adapter,
    status: _status,
    error: _error,
    onRetry: _onRetry,
    loadingState: _loadingState,
    emptyState: _emptyState,
    errorState: _errorState,
    now: _now,
    from: _from,
    to: _to,
    formatTime: _formatTime,
    formatDuration: _formatDuration,
    labels: _labels,
    onResolve: _onResolve,
    title: _title,
    className: _className,
    ...rest
  } = props;
  return rest;
}
function useBlockedPlan<TSource>(props: BlockedOnYouProps<TSource>, clock: number | null) {
  const data = useAdaptedData(props);
  const { from, to } = props;
  const plan = useMemo(
    () => (data ? blockedPlan(data.agents, data.spans, clock ?? -Infinity, from, to) : null),
    [data, clock, from, to],
  );
  const status = resolveDataStatus(props.status, !data || data.agents.length === 0);
  return { plan: status === "success" ? plan : null, status };
}
export function BlockedOnYou<TSource = BlockedOnYouData>(props: BlockedOnYouProps<TSource>) {
  const titleId = useId();
  const clock = useBlockedClock(props.now);
  const { plan, status } = useBlockedPlan(props, clock);
  const { labels: customLabels } = props;
  const labels = useMemo(
    () => ({ ...DEFAULT_BLOCKED_ON_YOU_LABELS, ...customLabels }),
    [customLabels],
  );
  const base: BlockedBaseView = {
    labels,
    formatTime: props.formatTime ?? blockedTime,
    formatDuration: props.formatDuration ?? blockedDuration,
    onResolve: props.onResolve,
  };
  return (
    <article
      aria-labelledby={titleId}
      aria-busy={status === "loading" || undefined}
      data-slot="blocked-on-you"
      data-status={status}
      className={cn(blockedOnYouVariants, blockedPink, props.className)}
      {...nativeSectionProps(props)}
    >
      <style>{blockedMotion}</style>
      <div className="px-4 pt-3 pb-3.5">
        <BlockedHead
          titleId={titleId}
          title={props.title ?? labels.title}
          plan={plan}
          view={base}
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
          {plan && <BlockedBoard plan={plan} base={base} clock={clock} />}
        </DataState>
      </div>
    </article>
  );
}
