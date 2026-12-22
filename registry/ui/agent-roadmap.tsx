// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * AgentRoadmap：智能体任务排期。泳道由使用者提供（data，可经 adapter 转换），组件按日或周绘制进度、
 * 里程碑与依赖，详情中展示待办；待办操作经 onAction 交给使用者。数据区域支持加载 / 空 / 错误状态。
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
import { Activity, Check, Pause } from "lucide-react";
import {
  type CSSProperties,
  type ComponentProps,
  type KeyboardEvent,
  type ReactNode,
  type Ref,
  type RefObject,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";

export const roadStates = {
  "on-track": { tone: "text-success", icon: Activity },
  "at-risk": { tone: "text-warning", icon: Activity },
  "off-track": { tone: "text-destructive", icon: Activity },
  waiting: { tone: "text-info", icon: Pause },
  done: { tone: "text-info", icon: Check },
};

export const agentRoadmapVariants =
  "box-border w-full min-w-0 rounded-2xl bg-muted px-4 font-sans text-xs leading-4 text-foreground [&_*]:box-border";
export const roadSurface =
  "relative isolate min-w-0 overflow-hidden rounded-2xl bg-card text-card-foreground shadow-sm ring-1 ring-border/65 [--road-ink:oklch(from_var(--ui-palette-blue,var(--ui-info))_0.55_0.13_h)] dark:[--road-ink:oklch(from_var(--ui-palette-blue,var(--ui-info))_0.74_0.12_h)] [--road-late:var(--ui-palette-pink)]";
export const roadButton =
  "group absolute m-0 h-[54px] cursor-pointer appearance-none rounded-sm border-0 bg-transparent p-0 text-start font-sans text-xs leading-4 text-card-foreground transition-opacity duration-(--ui-duration-normal) outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring motion-reduce:transition-none";
export const roadPanel =
  "absolute z-(--ui-z-popover) m-0 max-h-[calc(100%-12px)] w-[272px] max-w-[calc(100%-16px)] min-w-0 overflow-auto rounded-xl border border-solid border-current/10 bg-foreground p-3 text-xs leading-4 text-background shadow-md";
export const roadStripes =
  "[background-image:repeating-linear-gradient(135deg,currentColor_0_1px,transparent_1px_5px,currentColor_5px_6px,transparent_6px_13px,currentColor_13px_14px,transparent_14px_17px,currentColor_17px_18px,transparent_18px_30px,currentColor_30px_31px,transparent_31px_43px)]";
export const roadMotion = `
@keyframes matt-road-grow {from{transform:scaleX(0)}}
@keyframes matt-road-show {from{opacity:0;transform:translateY(3px)}}
@keyframes matt-road-trace {from{stroke-dashoffset:1}}
@keyframes matt-road-shine {from{transform:translateX(-110%)}to{transform:translateX(110%)}}
@keyframes matt-road-spark {0%,100%{opacity:.4}50%{opacity:1}}
@media (prefers-reduced-motion:no-preference){
  [data-slot=road-bar] {transform-origin:left;animation:matt-road-grow var(--ui-duration-slow) var(--ui-ease-out,ease-out) var(--road-delay) backwards}
  [data-slot=road-name],[data-slot=road-pins] {animation:matt-road-show var(--ui-duration-normal) ease-out calc(var(--road-delay) + var(--ui-duration-normal)) backwards}
  [data-slot=road-link] {stroke-dasharray:1;animation:matt-road-trace var(--ui-duration-slow) ease-out var(--road-links-delay) backwards}
  [data-slot=road-shine] {animation:matt-road-shine calc(var(--ui-duration-slow)*6) ease-in-out infinite}
  [data-slot=road-working] rect {animation:matt-road-spark calc(var(--ui-duration-slow)*4) ease-in-out infinite alternate}
  [data-slot=road-working] rect:nth-child(2n) {animation-delay:calc(-2 * var(--ui-duration-slow))}
  [data-slot=road-working] rect:nth-child(3n) {animation-delay:calc(-1 * var(--ui-duration-slow))}
  [data-slot=road-detail] {animation:matt-road-show var(--ui-duration-fast) ease-out}
}`;
export type AgentRoadmapHealth = "on-track" | "at-risk" | "off-track" | "waiting" | "done";

/** 一条排期泳道 */
export interface AgentRoadmapItem {
  id: string;
  name: string;
  agent: { id: string; name: string; color?: string };
  /** 开始日期（YYYY-MM-DD） */
  start: string;
  /** 目标日期 */
  target: string;
  /** 预计或实际完成日期 */
  projected?: string;
  /** 进度 0~1 */
  progress: number;
  progressLabel?: string;
  /** 每周进度快照，用于详情中的进度曲线 */
  history?: readonly number[];
  /** 健康度；省略时按进度、待办与延期推导 */
  health?: AgentRoadmapHealth;
  /** 当前状态说明 */
  status?: string;
  working?: boolean;
  /** 待办：提供 onAction 时渲染操作按钮 */
  needs?: { text: string; action: string };
  /** 前置泳道 id */
  after?: string | readonly string[];
  milestones?: readonly { date: string; label: string }[];
  icon?: ReactNode;
}

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface AgentRoadmapLabels extends DataStateLabels {
  /** 标题栏的延期与待处理统计 */
  lateCount: (count: number) => string;
  waitingCount: (count: number) => string;
  /** 健康度徽章 */
  health: Record<AgentRoadmapHealth, string>;
  /** 详情中百分比后的「已完成」 */
  completed: string;
  /** 泳道无障碍名称里的完成度 */
  completedPercent: (percent: string) => string;
  /** 泳道无障碍名称里的目标日期 */
  targetOn: (date: string) => string;
  /** 延期时长 */
  delay: (days: number) => string;
  /** 延期描述 */
  lateBy: (delay: string) => string;
  current: string;
  targetDate: string;
  projectedDone: string;
  actualDone: string;
  /** 时间轴的月份标签；跨年的 1 月 showYear 为 true */
  month: (year: number, month: number, showYear: boolean) => string;
}

export interface AgentRoadmapBaseProps
  extends Omit<ComponentProps<"div">, "children" | "title">, DataStatusProps {
  /** 标题，默认「路线图」；传 null 隐藏标题栏 */
  title?: ReactNode;
  /** 时间轴起止日期；省略时按数据前后各留 7 天 */
  from?: string;
  to?: string;
  /** 今天的日期，默认本地今天 */
  today?: string;
  /** 覆盖日期格式化，默认「5月15日」 */
  formatDate?: (date: Date) => string;
  /** 覆盖组件内部文案 */
  labels?: Partial<AgentRoadmapLabels>;
  /** 点击待办操作按钮；未提供时不渲染按钮 */
  onAction?: (lane: AgentRoadmapItem) => void;
  /** 打开泳道详情 */
  onOpen?: (lane: AgentRoadmapItem) => void;
}

export type AgentRoadmapProps<TSource = AgentRoadmapItem[]> = AgentRoadmapBaseProps &
  DataSourceProps<AgentRoadmapItem[], TSource>;
function roadPace(row: RoadRow, history: readonly number[], today: number) {
  const elapsed = Math.max(1, today - row.start);
  const full = Math.max(1, row.end - row.start, elapsed);
  const currentX = (244 * elapsed) / full;
  const targetX = (244 * (row.target - row.start)) / full;
  const currentY = 58 - row.progress * 54;
  let path = "M0 58";
  for (const [i, value] of history.entries()) {
    const week = (i + 1) * 7;
    if (week >= elapsed) break;
    path += ` L${((244 * week) / full).toFixed(2)} ${(58 - roadRatio(value) * 54).toFixed(2)}`;
  }
  path += ` L${currentX} ${currentY}`;
  return { path, currentX, currentY, targetX, finishX: (244 * (row.projected - row.start)) / full };
}

const lateTone =
  "text-[color:oklch(from_var(--road-late)_0.82_c_h)] dark:text-[color:oklch(from_var(--road-late)_0.45_c_h)]";

function RoadPace({ row, today }: { row: RoadRow; today: number }) {
  const id = useId();
  const stripeId = useId();
  const { history } = row.lane;
  if (!history || history.length < 2) return null;
  const { path, currentX, currentY, targetX, finishX } = roadPace(row, history, today);
  return (
    <svg
      viewBox="0 0 244 62"
      className="mt-2 block h-[68px] w-full overflow-visible border-0 border-t border-solid border-current/10 pt-2"
      aria-hidden
    >
      <defs>
        <linearGradient id={id} x2="0" y2="1" className="text-palette-blue">
          <stop stopColor="currentColor" stopOpacity="0.48" />
          <stop offset="1" stopColor="currentColor" stopOpacity="0.04" />
        </linearGradient>
        <pattern id={stripeId} width="7" height="7" patternUnits="userSpaceOnUse">
          <path d="M0 0L7 7" stroke="currentColor" opacity="0.09" />
        </pattern>
      </defs>
      <path d="M0 4H244 M0 58H244" stroke="currentColor" opacity="0.13" />
      <path d={`M${targetX} 4V58`} stroke="currentColor" strokeDasharray="2 3" opacity="0.5" />
      <path d={`${path} V58H0Z`} fill={`url(#${id})`} />
      <path d={`${path} V58H0Z`} fill={`url(#${stripeId})`} />
      <path
        d={path}
        fill="none"
        stroke="currentColor"
        opacity="0.8"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <g className={row.late > 0 ? lateTone : undefined}>
        {finishX > currentX && (
          <path
            d={`M${currentX} ${currentY} L${finishX} 4`}
            stroke="currentColor"
            strokeDasharray="4 3"
          />
        )}
        <circle cx={currentX} cy={currentY} r="2.6" fill="currentColor" />
      </g>
    </svg>
  );
}

function RoadSummary({ row, text: { labels } }: { row: RoadRow; text: RoadText }) {
  const { lane, health, percent } = row;
  const { icon: Icon, tone } = roadStates[health];
  return (
    <>
      <div className="flex items-center gap-2">
        <RoadMark agent={lane.agent} />
        <bdi className="min-w-0 flex-1 truncate text-[13px] font-medium">{lane.agent.name}</bdi>
        <span className="flex shrink-0 items-center gap-1 rounded-full bg-current/5 px-1.5 py-0.5 text-[11px]">
          <Icon size={11} aria-hidden className={cn(tone, "brightness-150 dark:brightness-75")} />
          {labels.health[health]}
        </span>
      </div>
      <p className="m-0 mt-1.5 wrap-anywhere text-background/75">
        <strong className="font-medium text-background tabular-nums">{percent}</strong>{" "}
        {labels.completed}
        {lane.progressLabel && ` · ${lane.progressLabel}`}
      </p>
    </>
  );
}

function RoadDates({ row, text: { labels, date } }: { row: RoadRow; text: RoadText }) {
  const { lane, projected, target, health } = row;
  return (
    <dl className="m-0 mt-2 grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 gap-y-1 border-0 border-t border-solid border-current/15 pt-2 text-end [&_dd]:m-0 [&_dd]:wrap-anywhere [&_dt]:text-start [&_dt]:text-background/75">
      {lane.status && (
        <>
          <dt>{labels.current}</dt>
          <dd>{lane.status}</dd>
        </>
      )}
      <dt>{labels.targetDate}</dt>
      <dd>
        <time dateTime={lane.target}>{date(target)}</time>
      </dd>
      {lane.projected && projected !== target && (
        <>
          <dt>{health === "done" ? labels.actualDone : labels.projectedDone}</dt>
          <dd>
            <time dateTime={lane.projected}>{date(projected)}</time>
            {row.late > 0 && (
              <span className={lateTone}> · {labels.lateBy(labels.delay(row.late))}</span>
            )}
          </dd>
        </>
      )}
    </dl>
  );
}

interface DetailProps extends Pick<AgentRoadmapBaseProps, "onAction"> {
  id: string;
  row: RoadRow;
  text: RoadText;
  today: number;
  anchor: number;
  areaHeight: number;
  ref: Ref<HTMLFieldSetElement>;
}

function useRoadCardPosition(y: number, areaHeight: number) {
  const content = useRef<HTMLDivElement>(null);
  const [height, setHeight] = useState(0);
  useLayoutEffect(() => {
    const el = content.current!;
    const update = () => setHeight(el.offsetHeight + 26);
    update();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  const above = y - 34 - height;
  const below = y + 32;
  const target = below + height > areaHeight - 6 && above >= 6 ? above : below;
  const top = Math.max(6, Math.min(target, areaHeight - height - 6));
  return { content, top };
}

function RoadDetail({ id, row, text, today, onAction, anchor, areaHeight, ref }: DetailProps) {
  const { lane } = row;
  const { content, top } = useRoadCardPosition(row.y, areaHeight);
  return (
    <fieldset
      id={id}
      ref={ref}
      data-slot="road-detail"
      className={roadPanel}
      style={{
        top,
        left: `clamp(8px, ${anchor + Math.max(0, row.span - 332) / 2}px, 100% - 280px)`,
      }}
    >
      <legend className="sr-only">{lane.name}</legend>
      <div ref={content}>
        <RoadSummary row={row} text={text} />
        <RoadPace row={row} today={today} />
        <RoadDates row={row} text={text} />
        {lane.needs && (
          <div className="mt-2 flex items-center gap-2 rounded-lg bg-palette-blue/20 p-2">
            <span className="min-w-0 flex-1 wrap-anywhere">{lane.needs.text}</span>
            {onAction && (
              <button
                type="button"
                className="min-h-6 max-w-1/2 cursor-pointer rounded-md border-0 bg-background/15 px-2 py-1 font-sans text-xs font-medium wrap-anywhere text-inherit outline-none hover:bg-background/25 focus-visible:ring-2 focus-visible:ring-current"
                onClick={() => onAction(lane)}
              >
                {lane.needs.action}
              </button>
            )}
          </div>
        )}
      </div>
    </fieldset>
  );
}
export const DEFAULT_AGENT_ROADMAP_LABELS: AgentRoadmapLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  empty: "暂无排期",
  lateCount: (count) => `${count} 项延期`,
  waitingCount: (count) => `${count} 项待处理`,
  health: {
    "on-track": "按计划",
    "at-risk": "有风险",
    "off-track": "已偏离计划",
    waiting: "待处理",
    done: "已完成",
  },
  completed: "已完成",
  completedPercent: (percent) => `已完成 ${percent}`,
  targetOn: (date) => `目标 ${date}`,
  delay: (days) => (days >= 14 && days % 7 === 0 ? `${days / 7} 周` : `${days} 天`),
  lateBy: (delay) => `延期 ${delay}`,
  current: "当前",
  targetDate: "目标日期",
  projectedDone: "预计完成",
  actualDone: "实际完成",
  month: (year, month, showYear) => `${showYear ? `${year}年` : ""}${month}月`,
};

/** 组件内部共享的文案与日期格式化（参数为自 1970-01-01 起的天数） */
interface RoadText {
  labels: AgentRoadmapLabels;
  date: (day: number) => string;
}
const dayMs = 86400000;
const roadDay = (date: string) => Date.parse(date) / dayMs;
const localToday = () => {
  const now = new Date();
  return Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / dayMs;
};
/** 默认日期格式：按 UTC 日历取月日 */
const formatRoadDate = (date: Date) => `${date.getUTCMonth() + 1}月${date.getUTCDate()}日`;
const roadDayDate = (day: number) => new Date(day * dayMs);
const roadRatio = (value: number) => Math.max(0, Math.min(1, value));
const roadRow = 62;
const roadTop = 104;

function roadHealth(lane: AgentRoadmapItem, late: number): AgentRoadmapHealth {
  if (lane.health) return lane.health;
  if (lane.progress >= 1) return "done";
  if (lane.needs) return "waiting";
  if (late > 7) return "off-track";
  return late > 0 ? "at-risk" : "on-track";
}

function roadTask(lane: AgentRoadmapItem) {
  const start = roadDay(lane.start);
  const target = roadDay(lane.target);
  const projected = lane.projected ? roadDay(lane.projected) : target;
  const late = Math.max(0, projected - target);
  const progress = roadRatio(lane.progress);
  const health = roadHealth(lane, late);
  return {
    lane,
    start,
    target,
    projected,
    late,
    progress,
    health,
    end: Math.max(target, projected),
    percent: `${Math.round(progress * 100)}%`,
  };
}

function roadTicks(first: number, last: number, daily: boolean) {
  const ticks = [];
  const months = [];
  const step = daily ? 1 : 7;
  const offset = daily ? 0 : (8 - new Date(first * dayMs).getUTCDay()) % 7;
  for (let day = first + offset; day <= last; day += step) {
    ticks.push({ day, label: new Date(day * dayMs).getUTCDate() });
  }
  for (let day = first; day <= last;) {
    const date = new Date(day * dayMs);
    const month = date.getUTCMonth() + 1;
    const year = date.getUTCFullYear();
    const next = Date.UTC(year, month, 1) / dayMs;
    months.push({
      day,
      year,
      month,
      days: Math.min(next, last + 1) - day,
    });
    day = next;
  }
  return { ticks, months };
}

function roadCalendar(
  lanes: readonly AgentRoadmapItem[],
  from: string | undefined,
  to: string | undefined,
  today: number,
) {
  const tasks = lanes
    .map(roadTask)
    .filter((task) => task.start <= task.target && Number.isFinite(task.end));
  const first = from
    ? roadDay(from)
    : tasks.reduce((day, task) => Math.min(day, task.start), tasks[0]?.start ?? today) - 7;
  const last = to
    ? roadDay(to)
    : tasks.reduce((day, task) => Math.max(day, task.end), tasks[0]?.end ?? today) + 7;
  const days = last - first + 1;
  const daily = days <= 56;
  const visible = days > 0 ? tasks.filter((task) => task.end >= first && task.start <= last) : [];
  return { first, last, days, today, daily, tasks: visible, ...roadTicks(first, last, daily) };
}

type RoadCalendar = ReturnType<typeof roadCalendar>;

function roadLayout(calendar: RoadCalendar, width: number) {
  const { first, days, daily, tasks, today } = calendar;
  const unit = Math.max(daily ? 28 : 36 / 7, width / days);
  const x = (day: number) => (day - first) * unit;
  const rows = tasks.map((task, index) => {
    const left = x(task.start);
    const endOffset = daily || task.target === task.start || task.end === first ? 1 : 0;
    const targetX = x(task.target + endOffset);
    const right = x(task.end + endOffset);
    return {
      ...task,
      index,
      left,
      right,
      endOffset,
      targetX,
      y: roadTop + index * roadRow,
      span: right - left,
      startX: Math.max(0, left),
      endX: Math.min(unit * days, right),
    };
  });
  return {
    rows,
    x,
    unit,
    todayX: x(today) + (daily ? unit / 2 : 0),
    width: days * unit,
    height: roadTop + rows.length * roadRow - 12,
  };
}

type RoadLayout = ReturnType<typeof roadLayout>;
type RoadRow = RoadLayout["rows"][number];

function roadLinks(rows: readonly RoadRow[]) {
  const lookup = new Map(rows.map((row) => [row.lane.id, row]));
  return rows.flatMap((child) => {
    const after = child.lane.after;
    const ids = typeof after === "string" ? [after] : (after ?? []);
    return ids.flatMap((id) => {
      const parent = lookup.get(id);
      if (!parent || parent === child) return [];
      const x = child.left;
      const y = child.y + 12;
      const overlap = parent.right >= x;
      const startY = parent.y + 12;
      const sign = Math.sign(y - startY);
      const bend = overlap ? x - 24 : x - Math.min(20, (x - parent.right) / 2);
      const radius = overlap ? 6 : Math.min(6, x - bend);
      const turn = sign * radius;
      const start =
        overlap && parent.left <= bend
          ? `M${bend} ${startY + sign * 12}`
          : `M${parent.right} ${startY} H${bend - radius} q${radius} 0 ${radius} ${turn}`;
      const path = `${start} V${y - turn} q0 ${turn} ${radius} ${turn} H${x}`;
      return [{ parent, child, path, overlap }];
    });
  });
}
function useRoadViewport({
  lanes,
  from,
  to,
  today,
}: Pick<AgentRoadmapBaseProps, "from" | "to" | "today"> & { lanes: readonly AgentRoadmapItem[] }) {
  const day = today ? roadDay(today) : localToday();
  const calendar = useMemo(() => roadCalendar(lanes, from, to, day), [lanes, from, to, day]);
  const viewport = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  const [scroll, setScroll] = useState(0);
  const layout = useMemo(() => roadLayout(calendar, width), [calendar, width]);
  const hasRows = layout.rows.length > 0;
  useLayoutEffect(() => {
    const node = viewport.current;
    if (!hasRows || !node) return;
    const measure = () => setWidth(node.clientWidth);
    measure();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, [hasRows]);
  useLayoutEffect(() => {
    const node = viewport.current;
    if (!hasRows || !node || !width) return;
    const showToday = day >= calendar.first && day <= calendar.last;
    node.scrollLeft = showToday ? layout.todayX - width * 0.55 : 0;
    setScroll(node.scrollLeft);
  }, [hasRows, width, day, calendar.first, calendar.last, layout.todayX]);
  return { calendar, layout, viewport, width, scroll, setScroll };
}

function roadDestination(key: string, index: number, last: number) {
  switch (key) {
    case "ArrowUp":
      return Math.max(0, index - 1);
    case "ArrowDown":
      return Math.min(last, index + 1);
    case "Home":
      return 0;
    case "End":
      return last;
    default:
      return null;
  }
}

function focusRoadRow(node: HTMLDivElement, row: RoadRow) {
  const button = node.querySelectorAll<HTMLButtonElement>("[data-slot=road-lane]")[row.index];
  button?.focus({ preventScroll: true });
}

function showRoadStart(node: HTMLDivElement, row: RoadRow) {
  const offset = row.startX - node.scrollLeft;
  if (offset < 8 || offset + Math.min(154, row.span) > node.clientWidth - 8) {
    const inset = Math.min(72, Math.max(16, (node.clientWidth - 192) / 2));
    node.scrollLeft = Math.max(0, row.startX - inset);
  }
}

function useRoadDismiss(
  viewport: RefObject<HTMLDivElement | null>,
  open: boolean,
  close: (value: undefined) => void,
) {
  const detail = useRef<HTMLFieldSetElement>(null);
  useEffect(() => {
    if (!open) return;
    function outside(event: Event) {
      const target = event.target;
      if (!(target instanceof Element) || detail.current?.contains(target)) return;
      if (viewport.current?.contains(target) && target.closest("[data-slot=road-lane]")) return;
      close(undefined);
    }
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
    };
  }, [open, close, viewport]);
  return detail;
}

function useRoadNavigation(
  layout: RoadLayout,
  viewport: RefObject<HTMLDivElement | null>,
  onOpen: AgentRoadmapBaseProps["onOpen"],
) {
  const [focusId, setFocusId] = useState<string>();
  const [openId, setOpenId] = useState<string>();
  const active = layout.rows.find((row) => row.lane.id === focusId) ?? layout.rows[0];
  const selected = layout.rows.find((row) => row.lane.id === openId);
  const detailRef = useRoadDismiss(viewport, !!selected, setOpenId);
  function toggle(row: RoadRow) {
    setFocusId(row.lane.id);
    if (selected === row) return setOpenId(undefined);
    setOpenId(row.lane.id);
    onOpen?.(row.lane);
  }
  function focus(row: RoadRow) {
    setFocusId(row.lane.id);
    showRoadStart(viewport.current!, row);
  }
  function keyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "Escape" && selected) {
      event.preventDefault();
      event.stopPropagation();
      setOpenId(undefined);
      focusRoadRow(viewport.current!, selected);
      return;
    }
    if (!active) return;
    const next = roadDestination(event.key, active.index, layout.rows.length - 1);
    if (next === null) return;
    event.preventDefault();
    const row = layout.rows[next]!;
    focusRoadRow(viewport.current!, row);
    if (selected) setOpenId(row.lane.id);
  }
  function returnFocus() {
    if (selected) focusRoadRow(viewport.current!, selected);
  }
  return { active, selected, detailRef, toggle, focus, keyDown, returnFocus };
}
interface RoadAxisProps {
  calendar: RoadCalendar;
  layout: RoadLayout;
  text: RoadText;
}

function RoadAxis({ calendar, layout, text }: RoadAxisProps) {
  const { x, unit, todayX, width } = layout;
  const tickOffset = calendar.daily ? unit / 2 : 0;
  const dateX = Math.min(width - 30, Math.max(30, todayX));
  const showToday = calendar.today >= calendar.first && calendar.today <= calendar.last;
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-0 text-[11px] text-muted-foreground tabular-nums select-none"
    >
      {calendar.months.map(({ day, year, month, days }) => (
        <span
          key={day}
          className="absolute inset-y-4 bottom-0 border-0 border-l border-dashed border-border pl-1.5 font-medium whitespace-nowrap"
          style={{ left: x(day) }}
        >
          {days * unit >= 32 && text.labels.month(year, month, month === 1)}
        </span>
      ))}
      {calendar.ticks.map(({ day, label }) => (
        <span
          key={day}
          className="absolute top-5 flex -translate-x-1/2 flex-col items-center gap-2.5"
          style={{ left: x(day) + tickOffset }}
        >
          <span className="h-1.5 w-px bg-foreground/10" />
          {(!showToday || Math.abs(x(day) + tickOffset - dateX) > 34) && label}
        </span>
      ))}
      {showToday && (
        <>
          <span
            className="absolute top-[54px] bottom-0 w-px bg-palette-blue/45"
            style={{ left: todayX }}
          />
          <span
            className="absolute top-[37px] -translate-x-1/2 rounded-sm bg-foreground px-1.5 py-px font-medium whitespace-nowrap text-background"
            style={{ left: dateX }}
          >
            {text.date(calendar.today)}
          </span>
        </>
      )}
    </div>
  );
}

function RoadConnections({
  rows,
  selected,
}: {
  rows: RoadLayout["rows"];
  selected: string | undefined;
}) {
  const links = useMemo(() => roadLinks(rows), [rows]);
  return (
    <svg aria-hidden className="pointer-events-none absolute inset-0 size-full" fill="none">
      {links.map(({ parent, child, path, overlap }) => {
        const involved = selected === parent.lane.id || selected === child.lane.id;
        return (
          <path
            key={`${parent.index}-${child.index}`}
            data-slot="road-link"
            d={path}
            pathLength="1"
            stroke="currentColor"
            opacity={involved ? 0.95 : 0.34}
            className={overlap ? "text-(--road-late)" : "text-(--road-ink)"}
          />
        );
      })}
    </svg>
  );
}

function RoadMark({ agent, working }: { agent: AgentRoadmapItem["agent"]; working?: boolean }) {
  let seed = 0;
  for (const char of agent.id) seed = (Math.imul(31, seed) + char.charCodeAt(0)) | 0;
  const pattern = [0b101010101, 0b111101111, 0b101111101, 0b111010111, 0b010010111, 0b111111111][
    Math.abs(seed) % 6
  ]!;
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 14 14"
      aria-hidden
      fill="currentColor"
      data-slot={working ? "road-working" : "road-agent"}
      className="shrink-0 text-palette-blue"
      style={{ color: agent.color }}
    >
      {Array.from({ length: 9 }, (_, i) =>
        pattern & (1 << i) ? (
          <rect
            key={i}
            x={1 + (i % 3) * 4.5}
            y={1 + Math.floor(i / 3) * 4.5}
            width="3"
            height="3"
            rx="0.4"
          />
        ) : null,
      )}
    </svg>
  );
}

function RoadName({ row }: { row: RoadRow }) {
  const { lane, health } = row;
  const { icon: Icon, tone } = roadStates[health];
  return (
    <span
      data-slot="road-name"
      className="sticky left-4 flex h-6 w-fit max-w-full items-center gap-2 whitespace-nowrap"
    >
      {lane.icon && (
        <span className="shrink-0 text-muted-foreground [&_svg]:size-3">{lane.icon}</span>
      )}
      <bdi className="min-w-0 truncate font-medium">{lane.name}</bdi>
      <span
        className={cn("grid size-4 shrink-0 place-items-center rounded-full bg-current/10", tone)}
      >
        <Icon size={10} strokeWidth={2.5} />
      </span>
      <RoadMark agent={lane.agent} working={lane.working} />
    </span>
  );
}

function RoadProgress({ row }: { row: RoadRow }) {
  const { lane, progress, late, span, targetX, left } = row;
  return (
    <span
      data-slot="road-bar"
      className="relative block h-6 w-full rounded-sm text-(--road-ink) group-hover:brightness-95 dark:group-hover:brightness-125"
    >
      <span
        className="absolute inset-y-0 left-0 rounded-sm border border-solid border-border bg-muted/55"
        style={{ width: targetX - left }}
      />
      {late > 0 && (
        <span
          className="absolute inset-y-0 right-0 rounded-r-sm border border-l-0 border-dashed border-(--road-late) bg-(--road-late)/4"
          style={{ width: Math.min(span - (targetX - left), span * (1 - progress)) }}
        />
      )}
      {progress > 0 && (
        <span
          className="absolute inset-y-0 left-0 rounded-l-sm border border-solid border-current/30 bg-palette-blue/8 dark:bg-palette-blue/16"
          style={{ width: `${progress * 100}%` }}
        >
          <span className="absolute inset-0 overflow-hidden">
            <span
              className={cn(
                "absolute inset-0 text-(--road-ink) opacity-20 dark:opacity-30",
                roadStripes,
              )}
            />
            {lane.working && (
              <span
                data-slot="road-shine"
                className="absolute inset-0 bg-linear-to-r from-transparent via-card/70 to-transparent"
              />
            )}
          </span>
          {progress < 1 && (
            <span
              className={cn(
                "absolute inset-y-0 -right-px w-0.5 bg-current",
                lane.working && "text-(--road-late) shadow-[0_0_6px_currentColor]",
              )}
            />
          )}
        </span>
      )}
    </span>
  );
}

function RoadPins({ row }: { row: RoadRow }) {
  if (!row.lane.milestones?.length) return null;
  return (
    <span data-slot="road-pins" className="absolute inset-x-0 bottom-0 h-6">
      {row.lane.milestones.map(({ date, label }) => {
        const fraction =
          (roadDay(date) - row.start + row.endOffset / 2) / (row.end - row.start + row.endOffset);
        if (fraction < 0 || fraction > 1) return null;
        return (
          <span
            key={`${date}-${label}`}
            title={`${date} · ${label}`}
            className={cn(
              "absolute top-1/2 size-2 -translate-x-1/2 -translate-y-1/2 rotate-45 rounded-[20%] border border-solid border-(--road-ink) ring-1 ring-card",
              fraction <= row.progress ? "bg-(--road-ink)" : "bg-card",
            )}
            style={{ left: `${fraction * 100}%` }}
          />
        );
      })}
    </span>
  );
}

interface RoadTrackProps extends ComponentProps<"button"> {
  row: RoadRow;
  dimmed: boolean;
  width: number;
  text: RoadText;
}

/** 泳道按钮的无障碍名称：名称、健康度、完成度、负责人、目标日期、延期与里程碑 */
function roadSummary(row: RoadRow, { labels, date }: RoadText) {
  const { lane, health, percent, target, late } = row;
  const summary = [
    lane.name,
    labels.health[health],
    labels.completedPercent(percent),
    lane.agent.name,
    labels.targetOn(date(target)),
  ];
  if (late) summary.push(labels.lateBy(labels.delay(late)));
  for (const milestone of lane.milestones ?? [])
    summary.push(`${milestone.label} ${date(roadDay(milestone.date))}`);
  return summary.join("，");
}

function RoadTrack({ row, dimmed, width, text, ...props }: RoadTrackProps) {
  return (
    <button
      type="button"
      {...props}
      aria-label={roadSummary(row, text)}
      data-slot="road-lane"
      className={cn(roadButton, dimmed && "opacity-45 hover:opacity-85")}
      style={
        {
          left: row.startX,
          top: row.y - 27,
          width: Math.min(width - row.startX, Math.max(24, row.endX - row.startX)),
          "--road-delay": `calc(${Math.min(row.index, 12)} * var(--ui-duration-instant))`,
        } as CSSProperties
      }
    >
      <span
        aria-hidden
        className="absolute top-px left-0 block"
        style={{ width: Math.min(width - row.startX, Math.max(192, row.endX - row.startX)) }}
      >
        <RoadName row={row} />
      </span>
      <span
        aria-hidden
        className="absolute top-[27px] h-6"
        style={{ left: row.left - row.startX, width: row.span }}
      >
        <RoadProgress row={row} />
        <RoadPins row={row} />
      </span>
    </button>
  );
}
interface RoadHeaderProps {
  titleId: string;
  title: ReactNode;
  rows: RoadLayout["rows"];
  text: RoadText;
}

function RoadHeader({ titleId, title, rows, text: { labels } }: RoadHeaderProps) {
  const late = rows.filter((row) => row.late > 0 && row.health !== "done").length;
  const waiting = rows.filter((row) => row.health === "waiting" || row.lane.needs).length;
  return (
    <div data-slot="road-header" className="flex flex-wrap items-center gap-x-3 gap-y-1 px-4 py-3">
      <h2 id={titleId} className="m-0 mr-auto text-sm font-medium wrap-anywhere">
        {title}
      </h2>
      {late > 0 && <span className="text-destructive">{labels.lateCount(late)}</span>}
      {waiting > 0 && <span className="text-muted-foreground">{labels.waitingCount(waiting)}</span>}
    </div>
  );
}

type RoadView = ReturnType<typeof useRoadViewport>;
type RoadNavigation = ReturnType<typeof useRoadNavigation>;
interface RoadBodyProps {
  view: RoadView;
  nav: RoadNavigation;
  cardId: string;
  text: RoadText;
}

function RoadBody({ view, nav, cardId, text }: RoadBodyProps) {
  const { viewport, calendar, layout, setScroll } = view;
  const { rows, width, height } = layout;
  return (
    <div
      ref={viewport}
      data-slot="road-scroll"
      data-scale={calendar.daily ? "day" : "week"}
      className="relative overflow-x-auto overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      onScroll={(event) => setScroll(event.currentTarget.scrollLeft)}
    >
      <div
        className="relative min-w-full overflow-clip"
        style={
          {
            width,
            height,
            "--road-links-delay": `calc(${Math.min(rows.length, 12)} * var(--ui-duration-instant) + var(--ui-duration-normal))`,
          } as CSSProperties
        }
      >
        <RoadAxis calendar={calendar} layout={layout} text={text} />
        <RoadConnections rows={rows} selected={nav.selected?.lane.id} />
        {rows.map((row) => (
          <RoadTrack
            key={row.lane.id}
            row={row}
            width={width}
            text={text}
            dimmed={!!nav.selected && nav.selected !== row}
            tabIndex={nav.active === row ? 0 : -1}
            aria-expanded={nav.selected === row}
            aria-controls={nav.selected === row ? cardId : undefined}
            onFocus={() => nav.focus(row)}
            onClick={() => nav.toggle(row)}
          />
        ))}
      </div>
    </div>
  );
}

function RoadOverlay({
  view,
  nav,
  cardId,
  text,
  onAction,
}: RoadBodyProps & Pick<AgentRoadmapBaseProps, "onAction">) {
  const { width, scroll, layout, calendar } = view;
  const { selected, detailRef } = nav;
  return (
    <>
      {scroll > 1 && (
        <div
          aria-hidden
          className="pointer-events-none absolute inset-y-0 left-0 w-12 bg-linear-to-r from-card from-30% to-transparent"
        />
      )}
      {scroll + width < layout.width - 1 && (
        <div
          aria-hidden
          className="pointer-events-none absolute inset-y-0 right-0 w-12 bg-linear-to-l from-card from-30% to-transparent"
        />
      )}
      {selected && (
        <RoadDetail
          key={selected.lane.id}
          id={cardId}
          row={selected}
          text={text}
          today={calendar.today}
          ref={detailRef}
          areaHeight={layout.height}
          onAction={
            onAction &&
            ((lane) => {
              nav.returnFocus();
              onAction(lane);
            })
          }
          anchor={selected.startX - scroll}
        />
      )}
    </>
  );
}

const NO_LANES: AgentRoadmapItem[] = [];

/** 去掉组件自身的属性，剩余原生属性透传到根节点 */
function nativeDivProps<TSource>(props: AgentRoadmapProps<TSource>) {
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
    from: _from,
    to: _to,
    today: _today,
    formatDate: _formatDate,
    labels: _labels,
    onOpen: _onOpen,
    onAction: _onAction,
    className: _className,
    ...rest
  } = props;
  return rest;
}

function useRoadText({ labels, formatDate }: AgentRoadmapBaseProps): RoadText {
  return useMemo(() => {
    const format = formatDate ?? formatRoadDate;
    return {
      labels: { ...DEFAULT_AGENT_ROADMAP_LABELS, ...labels },
      date: (day: number) => format(roadDayDate(day)),
    };
  }, [labels, formatDate]);
}

export function AgentRoadmap<TSource = AgentRoadmapItem[]>(props: AgentRoadmapProps<TSource>) {
  const cardId = useId();
  const titleId = useId();
  const lanes = useAdaptedData(props) ?? NO_LANES;
  const text = useRoadText(props);
  const view = useRoadViewport({ lanes, from: props.from, to: props.to, today: props.today });
  const nav = useRoadNavigation(view.layout, view.viewport, props.onOpen);
  const { rows } = view.layout;
  const status = resolveDataStatus(props.status, rows.length === 0);
  const title = props.title === undefined ? "路线图" : props.title;
  return (
    <div
      aria-busy={status === "loading" || undefined}
      data-slot="agent-roadmap"
      data-status={status}
      className={cn(agentRoadmapVariants, props.className)}
      {...nativeDivProps(props)}
    >
      <style>{roadMotion}</style>
      {title && (
        <RoadHeader
          titleId={titleId}
          title={title}
          rows={status === "success" ? rows : []}
          text={text}
        />
      )}
      <div className={roadSurface} dir="ltr" onKeyDownCapture={nav.keyDown}>
        <DataState
          status={status}
          error={props.error}
          onRetry={props.onRetry}
          loadingState={props.loadingState}
          emptyState={props.emptyState}
          errorState={props.errorState}
          labels={text.labels}
        >
          <RoadBody view={view} nav={nav} cardId={cardId} text={text} />
          <RoadOverlay
            view={view}
            nav={nav}
            cardId={cardId}
            text={text}
            onAction={props.onAction}
          />
        </DataState>
      </div>
    </div>
  );
}
