// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * ScheduleCalendar：日 / 周 / 月 / 年四视图交互日程日历。
 * 数据由使用者提供（data，可经 adapter 从自有接口转换），支持加载 / 空 / 错误状态视图。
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
import { ChevronLeft, ChevronRight, Video } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { type CSSProperties, type ComponentProps, type ReactNode, useMemo, useState } from "react";

export const scRoot =
  "group/sc @container/sc w-full font-sans text-card-foreground antialiased select-none";

export const scFrame = [
  "overflow-hidden rounded-2xl border border-border/80 bg-card shadow-[var(--ui-shadow-sm)]",
  "group-data-[surface=classic]/sc:rounded-[20px] group-data-[surface=classic]/sc:border-border/85 group-data-[surface=classic]/sc:bg-muted/55 group-data-[surface=classic]/sc:p-2 group-data-[surface=classic]/sc:shadow-none",
].join(" ");

export const scInner = [
  "overflow-hidden bg-card",
  "group-data-[surface=classic]/sc:rounded-[14px] group-data-[surface=classic]/sc:border group-data-[surface=classic]/sc:border-border/75 group-data-[surface=classic]/sc:shadow-[var(--ui-shadow-xs)]",
].join(" ");

export const scBar = [
  "flex flex-wrap items-center justify-between gap-2.5 border-b border-border/70 px-4 py-3",
  "group-data-[surface=classic]/sc:border-b-0 group-data-[surface=classic]/sc:px-2 group-data-[surface=classic]/sc:pt-1 group-data-[surface=classic]/sc:pb-2.5",
].join(" ");

export const scSegGroup = [
  "inline-flex items-center gap-0.5 rounded-lg bg-muted/75 p-0.5",
  "group-data-[surface=classic]/sc:rounded-full group-data-[surface=classic]/sc:bg-muted",
].join(" ");

export const scSegBtn = [
  "m-0 cursor-pointer appearance-none rounded-[6px] border border-transparent bg-transparent px-2.5 py-1 text-xs font-medium text-muted-foreground transition-colors",
  "hover:text-card-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring",
  "data-[active=true]:border-border/60 data-[active=true]:bg-card data-[active=true]:text-card-foreground data-[active=true]:shadow-2xs",
  "group-data-[surface=classic]/sc:rounded-full group-data-[surface=classic]/sc:data-[active=true]:shadow-xs",
].join(" ");

export const scNavGroup = [
  "inline-flex items-center overflow-hidden rounded-lg border border-border/80 bg-card",
  "group-data-[surface=classic]/sc:gap-1 group-data-[surface=classic]/sc:overflow-visible group-data-[surface=classic]/sc:border-0 group-data-[surface=classic]/sc:bg-transparent",
].join(" ");

export const scNavBtn = [
  "m-0 inline-flex h-7 cursor-pointer appearance-none items-center justify-center border-0 bg-transparent px-2 text-xs font-medium text-card-foreground transition-colors",
  "hover:bg-muted/70 disabled:cursor-default disabled:text-muted-foreground disabled:hover:bg-transparent",
  "focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring",
  "group-data-[surface=classic]/sc:rounded-full group-data-[surface=classic]/sc:border group-data-[surface=classic]/sc:border-border/75 group-data-[surface=classic]/sc:bg-card group-data-[surface=classic]/sc:shadow-2xs group-data-[surface=classic]/sc:hover:bg-muted/40",
].join(" ");
export type ScheduleCalendarView = "day" | "week" | "month" | "year";
export type ScheduleCalendarSurface = "clean" | "classic";
export type ScheduleCalendarTone = "blue" | "orange" | "teal" | "red" | "violet" | "gray";

export interface ScheduleCalendarPerson {
  name: string;
  avatar?: string;
}

export interface ScheduleCalendarLink {
  label?: string;
  href: string;
  icon?: ReactNode;
}

export interface ScheduleCalendarEvent {
  id: string;
  title: string;
  /** YYYY-MM-DDTHH:mm */
  start: string;
  /** YYYY-MM-DDTHH:mm */
  end: string;
  tone?: ScheduleCalendarTone;
  people?: readonly ScheduleCalendarPerson[];
  link?: ScheduleCalendarLink;
}

/** 组件数据模型：日程事件列表 */
export type ScheduleCalendarData = readonly ScheduleCalendarEvent[];

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface ScheduleCalendarLabels extends DataStateLabels {
  views: Record<ScheduleCalendarView, string>;
  viewSwitcher: string;
  dateNavigation: string;
  today: string;
  prevStep: Record<ScheduleCalendarView, string>;
  nextStep: Record<ScheduleCalendarView, string>;
  weekdaysShort: readonly [string, string, string, string, string, string, string];
  weekdaysNarrow: readonly [string, string, string, string, string, string, string];
  miniMonthPrev: string;
  miniMonthNext: string;
  joinMeeting: string;
  joinShort: string;
  noEventsDay: string;
  moreEvents: (count: number) => string;
  moreAttendees: (count: number) => string;
  monthTitle: (year: number, month: number) => string;
  yearTitle: (year: number) => string;
  monthShort: (month: number) => string;
  dayHeader: (year: number, month: number, day: number, weekday: string) => string;
  weekRangeSameMonth: (year: number, month: number, startDay: number, endDay: number) => string;
  weekRangeSameYear: (
    year: number,
    startMonth: number,
    startDay: number,
    endMonth: number,
    endDay: number,
  ) => string;
  weekRangeCrossYear: (
    startYear: number,
    startMonth: number,
    startDay: number,
    endYear: number,
    endMonth: number,
    endDay: number,
  ) => string;
  dayAriaLabel: (year: number, month: number, day: number, count?: number) => string;
  monthOutsideFirstDay: (month: number) => string;
  detailDateLine: (weekday: string, month: number, day: number, timeRange: string) => string;
}

export interface ScheduleCalendarBaseProps
  extends Omit<ComponentProps<"div">, "onChange" | "children">, DataStatusProps {
  /** 受控当前锚点日期（YYYY-MM-DD） */
  date?: string;
  /** 非受控初始日期（YYYY-MM-DD） */
  defaultDate?: string;
  onDateChange?: (date: string) => void;
  /** 受控视图模式 */
  view?: ScheduleCalendarView;
  /** 非受控初始视图模式，默认 week */
  defaultView?: ScheduleCalendarView;
  onViewChange?: (view: ScheduleCalendarView) => void;
  /** 受控当前选中事件 ID（日视图详情侧栏） */
  selectedEventId?: string | null;
  /** 非受控初始选中事件 ID */
  defaultSelectedEventId?: string | null;
  onSelectedEventIdChange?: (id: string | null) => void;
  /** 周视图展示天数：5（工作日）或 7（整周），默认 7 */
  days?: 5 | 7;
  /** 时间轴起始小时，默认 8 */
  startHour?: number;
  /** 时间轴结束小时，默认 18 */
  endHour?: number;
  /** 指定“今天”日期（YYYY-MM-DD），用于高亮今天与渲染当前时间线 */
  today?: string;
  /** 指定当前时间线的时刻（HH:mm），用于 SSR 确定性展示；默认 11:20 */
  currentTime?: string;
  /** 是否显示顶部工具栏，默认 true */
  bar?: boolean;
  /** 视觉表面风格：clean（极简卡片）或 classic（灰底托盘与胶囊控件），默认 clean */
  surface?: ScheduleCalendarSurface;
  /** 按 tone 覆盖事件配色 */
  palette?: Partial<Record<ScheduleCalendarTone, string>>;
  /** 覆盖工具栏日期标题格式化 */
  formatDate?: (isoDate: string, view: ScheduleCalendarView) => string;
  /** 覆盖事件与时间轴时间格式化（输入为自 00:00 起的分钟数） */
  formatTime?: (minutes: number) => string;
  /** 覆盖组件内部文案与状态文案 */
  labels?: Partial<ScheduleCalendarLabels>;
  /** 点击事件标题回调；传入后周视图事件标题也会作为交互按钮渲染 */
  onEventClick?: (event: ScheduleCalendarEvent) => void;
}

export type ScheduleCalendarProps<TSource = ScheduleCalendarData> = ScheduleCalendarBaseProps &
  DataSourceProps<ScheduleCalendarData, TSource>;
interface MonthEventRowProps {
  ev: ParsedEvent;
  outside: boolean;
  toneColors: Record<ScheduleCalendarTone, string>;
  formatTime?: (minutes: number) => string;
}

function MonthEventRow({ ev, outside, toneColors, formatTime }: MonthEventRowProps) {
  return (
    <span className="flex min-w-0 items-center justify-between gap-1 text-[10.5px]">
      <span className="flex min-w-0 items-center gap-1">
        <span
          aria-hidden="true"
          className="h-2.5 w-[2.5px] shrink-0 rounded-full"
          style={{ backgroundColor: toneColors[ev.toneKey] }}
        />
        <span
          className={cn(
            "truncate",
            outside ? "text-muted-foreground" : "font-medium text-card-foreground",
          )}
        >
          <bdi>{ev.title}</bdi>
        </span>
      </span>
      <span className="shrink-0 tabular-nums text-muted-foreground">
        {(formatTime ?? formatMinuteTime)(ev.startMin)}
      </span>
    </span>
  );
}

interface MonthDayEventsProps {
  events: readonly ParsedEvent[];
  outside: boolean;
  toneColors: Record<ScheduleCalendarTone, string>;
  labels: ScheduleCalendarLabels;
  formatTime?: (minutes: number) => string;
}

function MonthDayEvents({ events, outside, toneColors, labels, formatTime }: MonthDayEventsProps) {
  const visible = events.slice(0, 3);
  const extra = events.length - visible.length;
  return (
    <>
      <span className="hidden flex-col gap-0.5 @min-[36rem]/sc:flex">
        {visible.map((ev) => (
          <MonthEventRow
            ev={ev}
            formatTime={formatTime}
            key={ev.id}
            outside={outside}
            toneColors={toneColors}
          />
        ))}
        {extra > 0 ? (
          <span className="pl-2 text-[10px] font-medium text-muted-foreground">
            {labels.moreEvents(extra)}
          </span>
        ) : null}
      </span>
      {events.length > 0 ? (
        <span aria-hidden="true" className="mt-auto flex flex-wrap gap-0.5 @min-[36rem]/sc:hidden">
          {events.slice(0, 4).map((ev) => (
            <span
              className="size-1.5 rounded-full"
              key={ev.id}
              style={{ backgroundColor: toneColors[ev.toneKey] }}
            />
          ))}
        </span>
      ) : null}
    </>
  );
}

interface MonthDayCellProps {
  iso: string;
  currentMonth: number;
  today: string;
  events: readonly ParsedEvent[];
  toneColors: Record<ScheduleCalendarTone, string>;
  labels: ScheduleCalendarLabels;
  formatTime?: (minutes: number) => string;
  onOpenDay: (iso: string) => void;
}

function MonthDayCell(p: MonthDayCellProps) {
  const cell = parseIsoDate(p.iso);
  const outside = cell.m !== p.currentMonth;
  const isToday = p.iso === p.today;

  return (
    <button
      aria-current={isToday ? "date" : undefined}
      aria-label={p.labels.dayAriaLabel(cell.y, cell.m, cell.d, p.events.length)}
      className={cn(
        "m-0 flex min-h-[6.5rem] w-full cursor-pointer appearance-none flex-col items-stretch border-r border-b border-border/60 bg-card p-1.5 text-left transition-colors last:border-r-0 hover:bg-muted/35 focus-visible:z-10 focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring",
        outside && "bg-muted/20",
      )}
      onClick={() => p.onOpenDay(p.iso)}
      type="button"
    >
      <span
        className={cn(
          "mb-1 self-end text-[11px] leading-none tabular-nums",
          isToday
            ? "font-semibold text-commit-release"
            : outside
              ? "text-muted-foreground"
              : "font-medium text-card-foreground",
        )}
      >
        {cell.d === 1 && outside ? p.labels.monthOutsideFirstDay(cell.m) : cell.d}
      </span>
      <MonthDayEvents
        events={p.events}
        formatTime={p.formatTime}
        labels={p.labels}
        outside={outside}
        toneColors={p.toneColors}
      />
    </button>
  );
}

interface MonthCalendarViewProps {
  date: string;
  today: string;
  eventsByDate: ReadonlyMap<string, readonly ParsedEvent[]>;
  toneColors: Record<ScheduleCalendarTone, string>;
  labels: ScheduleCalendarLabels;
  formatTime?: (minutes: number) => string;
  onOpenDay: (iso: string) => void;
}

function MonthCalendarView(p: MonthCalendarViewProps) {
  const { y, m } = parseIsoDate(p.date);
  const cells = getMonthGridDates(y, m);
  const weeks = Array.from({ length: cells.length / 7 }, (_, i) => cells.slice(i * 7, i * 7 + 7));

  return (
    <div data-slot="schedule-calendar-month" className="w-full">
      <div className="grid grid-cols-7 border-b border-border/70 bg-card">
        {p.labels.weekdaysShort.map((wd) => (
          <div
            className="py-2 pr-2 text-right text-[11px] font-medium text-muted-foreground"
            key={wd}
          >
            {wd}
          </div>
        ))}
      </div>
      <div>
        {weeks.map((week) => (
          <div className="grid grid-cols-7" key={week[0]}>
            {week.map((iso) => (
              <MonthDayCell
                currentMonth={m}
                events={p.eventsByDate.get(iso) ?? []}
                formatTime={p.formatTime}
                iso={iso}
                key={iso}
                labels={p.labels}
                onOpenDay={p.onOpenDay}
                today={p.today}
                toneColors={p.toneColors}
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
function AvatarStack({
  people,
  toneColor,
}: {
  people: readonly ScheduleCalendarPerson[];
  toneColor: string;
}) {
  if (people.length === 0) return null;
  const visible = people.slice(0, 4);
  const extra = people.length - visible.length;

  return (
    <div className="mt-1.5 flex items-center -space-x-1.5">
      {visible.map((person) =>
        person.avatar ? (
          <img
            alt={person.name}
            className="size-5 rounded-full object-cover ring-1 ring-card"
            key={person.name}
            src={person.avatar}
          />
        ) : (
          <span
            className="inline-flex size-5 items-center justify-center rounded-full text-[9px] font-semibold ring-1 ring-card"
            key={person.name}
            style={{
              backgroundColor: `color-mix(in oklab, ${toneColor} 22%, var(--ui-card))`,
              color: `color-mix(in oklab, ${toneColor} 58%, var(--ui-card-foreground))`,
            }}
            title={person.name}
          >
            <span aria-hidden="true">{getInitials(person.name)}</span>
            <span className="sr-only">{person.name}</span>
          </span>
        ),
      )}
      {extra > 0 ? (
        <span
          className="inline-flex size-5 items-center justify-center rounded-full text-[9px] font-semibold ring-1 ring-card"
          style={{
            backgroundColor: `color-mix(in oklab, ${toneColor} 20%, var(--ui-card))`,
            color: `color-mix(in oklab, ${toneColor} 58%, var(--ui-card-foreground))`,
          }}
        >
          +{extra}
        </span>
      ) : null}
    </div>
  );
}

function EventTitleControl({
  event,
  interactive,
  selected,
  className,
  onSelect,
}: {
  event: ParsedEvent;
  interactive: boolean;
  selected: boolean;
  className?: string;
  onSelect?: () => void;
}) {
  if (!interactive) {
    return (
      <span className={cn("block font-semibold", className)}>
        <bdi>{event.title}</bdi>
      </span>
    );
  }
  return (
    <button
      aria-pressed={selected}
      className={cn(
        "m-0 block max-w-full cursor-pointer appearance-none border-0 bg-transparent p-0 text-left font-semibold focus-visible:rounded-xs focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring",
        className,
      )}
      onClick={onSelect}
      type="button"
    >
      <bdi>{event.title}</bdi>
    </button>
  );
}

function EventJoinLink({
  event,
  toneColor,
  wide,
  labels,
}: {
  event: ParsedEvent;
  toneColor: string;
  wide: boolean;
  labels: ScheduleCalendarLabels;
}) {
  const safeHref = getSafeHref(event.link?.href);
  if (!safeHref) return null;
  const label = wide ? (event.link?.label ?? labels.joinMeeting) : labels.joinShort;

  return (
    <a
      className="mt-auto inline-flex items-center gap-1 pt-1 text-[11px] font-medium no-underline hover:underline focus-visible:rounded-xs focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring"
      href={safeHref}
      rel="noopener noreferrer"
      style={{ color: `color-mix(in oklab, ${toneColor} 58%, var(--ui-card-foreground))` }}
      target="_blank"
    >
      <span aria-hidden="true" className="inline-flex shrink-0 items-center">
        {event.link?.icon ?? <Video className="size-3" />}
      </span>
      <span className="truncate">{label}</span>
    </a>
  );
}

interface ScheduleEventCardProps {
  event: ParsedEvent;
  index: number;
  topPx: number;
  heightPx: number;
  col: number;
  colCount: number;
  wide: boolean;
  surface: ScheduleCalendarSurface;
  interactive: boolean;
  selected: boolean;
  reduced: boolean;
  toneColors: Record<ScheduleCalendarTone, string>;
  labels: ScheduleCalendarLabels;
  formatTime?: (minutes: number) => string;
  onSelect?: () => void;
}

function buildCardStyle(
  p: ScheduleEventCardProps,
  toneColor: string,
  isShort: boolean,
): CSSProperties {
  const pctW = 100 / p.colCount;
  const left = `calc(${p.col * pctW}% + 4px)`;
  const width = `calc(${pctW}% - 8px)`;
  const bg = `color-mix(in oklab, ${toneColor} 12%, var(--ui-card))`;
  const borderColor = isShort
    ? `color-mix(in oklab, ${toneColor} 58%, var(--ui-border))`
    : p.surface === "classic"
      ? `color-mix(in oklab, ${toneColor} 36%, var(--ui-border))`
      : "transparent";

  return {
    top: `${p.topPx}px`,
    height: `${p.heightPx}px`,
    left,
    width,
    backgroundColor: bg,
    borderColor,
    boxShadow: p.selected
      ? `inset 0 0 0 1.5px color-mix(in oklab, ${toneColor} 58%, var(--ui-border))`
      : undefined,
  };
}

function ShortCardContent({ p, accentText }: { p: ScheduleEventCardProps; accentText: string }) {
  return (
    <div className="flex min-w-0 items-center gap-2 pl-1 text-[11.5px] leading-tight">
      <EventTitleControl
        className="truncate text-[11.5px]"
        event={p.event}
        interactive={p.interactive}
        onSelect={p.onSelect}
        selected={p.selected}
      />
      {p.wide ? (
        <span className="shrink-0 text-[11px] tabular-nums" style={{ color: accentText }}>
          {formatCalendarTimeRange(p.event.startMin, p.event.endMin, p.formatTime)}
        </span>
      ) : null}
    </div>
  );
}

function RoomyCardContent({ p, toneColor }: { p: ScheduleEventCardProps; toneColor: string }) {
  return (
    <div className="flex min-h-0 flex-1 flex-col pl-1">
      <EventTitleControl
        className="line-clamp-2 text-[11.5px] leading-snug text-card-foreground"
        event={p.event}
        interactive={p.interactive}
        onSelect={p.onSelect}
        selected={p.selected}
      />
      <span className="mt-0.5 truncate text-[10.5px] leading-tight whitespace-nowrap tabular-nums text-muted-foreground">
        {formatCalendarTimeRange(p.event.startMin, p.event.endMin, p.formatTime)}
      </span>
      {p.event.people && p.heightPx >= 76 ? (
        <AvatarStack people={p.event.people} toneColor={toneColor} />
      ) : null}
      {p.event.link && p.heightPx >= 64 ? (
        <EventJoinLink event={p.event} labels={p.labels} toneColor={toneColor} wide={p.wide} />
      ) : null}
    </div>
  );
}

function ScheduleEventCard(p: ScheduleEventCardProps) {
  const toneColor = p.toneColors[p.event.toneKey];
  const isShort = p.event.durationMin <= 30;
  const accentText = `color-mix(in oklab, ${toneColor} 58%, var(--ui-card-foreground))`;
  const trans = p.reduced
    ? { duration: 0 }
    : { duration: 0.16, delay: Math.min(p.index * 0.02, 0.14) };

  return (
    <motion.div
      animate={{ opacity: 1, y: 0 }}
      className={cn(
        "group/ev absolute z-[2] flex overflow-hidden rounded-lg transition-shadow hover:z-20 focus-within:z-20",
        isShort
          ? "items-center border border-dashed px-2.5 py-0.5"
          : "flex-col border px-2.5 py-1.5",
        p.surface === "classic" && !isShort && "shadow-[var(--ui-shadow-xs)]",
      )}
      data-short={isShort ? "true" : undefined}
      data-slot="schedule-calendar-event"
      initial={p.reduced ? false : { opacity: 0, y: 3 }}
      style={buildCardStyle(p, toneColor, isShort)}
      transition={trans}
    >
      <span
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute left-1 w-[2.5px] rounded-full",
          isShort ? "inset-y-1" : "inset-y-1.5",
        )}
        style={{ backgroundColor: toneColor }}
      />
      {isShort ? (
        <ShortCardContent accentText={accentText} p={p} />
      ) : (
        <RoomyCardContent p={p} toneColor={toneColor} />
      )}
    </motion.div>
  );
}
interface ParsedIsoDate {
  y: number;
  m: number;
  d: number;
}

interface ParsedEvent extends ScheduleCalendarEvent {
  dateKey: string;
  startMin: number;
  endMin: number;
  durationMin: number;
  toneKey: ScheduleCalendarTone;
}

interface PositionedEvent {
  event: ParsedEvent;
  col: number;
  colCount: number;
}

const TONE_VARS: Record<ScheduleCalendarTone, string> = {
  blue: "var(--ui-trail)",
  orange: "var(--ui-conflict)",
  teal: "var(--ui-context-tool)",
  red: "var(--ui-destructive)",
  violet: "var(--ui-context-file)",
  gray: "var(--ui-commit-docs)",
};

const pad2 = (n: number) => String(n).padStart(2, "0");

function formatIsoDate(y: number, m: number, d: number): string {
  return `${y}-${pad2(m)}-${pad2(d)}`;
}

function getTodayIso(): string {
  const now = new Date();
  return formatIsoDate(now.getFullYear(), now.getMonth() + 1, now.getDate());
}

function parseIsoDate(iso: string): ParsedIsoDate {
  const [yStr, mStr, dStr] = iso.slice(0, 10).split("-");
  const y = Number(yStr) || new Date().getFullYear();
  const m = Math.min(12, Math.max(1, Number(mStr) || 1));
  const d = Math.min(31, Math.max(1, Number(dStr) || 1));
  return { y, m, d };
}

function toUtcDate(iso: string): Date {
  const { y, m, d } = parseIsoDate(iso);
  return new Date(Date.UTC(y, m - 1, d));
}

function fromUtcDate(dt: Date): string {
  return formatIsoDate(dt.getUTCFullYear(), dt.getUTCMonth() + 1, dt.getUTCDate());
}

function addDaysIso(iso: string, delta: number): string {
  const dt = toUtcDate(iso);
  dt.setUTCDate(dt.getUTCDate() + delta);
  return fromUtcDate(dt);
}

function addMonthsIso(iso: string, delta: number): string {
  const { y, m, d } = parseIsoDate(iso);
  const targetFirst = new Date(Date.UTC(y, m - 1 + delta, 1));
  const lastDay = new Date(
    Date.UTC(targetFirst.getUTCFullYear(), targetFirst.getUTCMonth() + 1, 0),
  ).getUTCDate();
  return formatIsoDate(
    targetFirst.getUTCFullYear(),
    targetFirst.getUTCMonth() + 1,
    Math.min(d, lastDay),
  );
}

function addYearsIso(iso: string, delta: number): string {
  return addMonthsIso(iso, delta * 12);
}

/** 返回 0=周一 .. 6=周日 */
function weekdayMon0(iso: string): number {
  const dow = toUtcDate(iso).getUTCDay();
  return (dow + 6) % 7;
}

function startOfWeekIso(iso: string): string {
  return addDaysIso(iso, -weekdayMon0(iso));
}

function getMonthGridDates(y: number, m: number): string[] {
  const first = formatIsoDate(y, m, 1);
  const start = addDaysIso(first, -weekdayMon0(first));
  const daysInMonth = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const totalCells = weekdayMon0(first) + daysInMonth > 35 ? 42 : 35;
  return Array.from({ length: totalCells }, (_, i) => addDaysIso(start, i));
}

function parseTimeMinutes(timePart: string): number {
  const [hStr, mStr] = timePart.split(":");
  const h = Math.min(24, Math.max(0, Number(hStr) || 0));
  const m = Math.min(59, Math.max(0, Number(mStr) || 0));
  return h * 60 + m;
}

function parseEvent(raw: ScheduleCalendarEvent): ParsedEvent {
  const [datePart = "", startTime = "09:00"] = raw.start.split("T");
  const [, endTime = "10:00"] = raw.end.split("T");
  const startMin = parseTimeMinutes(startTime);
  const endMin = Math.max(startMin + 15, parseTimeMinutes(endTime));
  return {
    ...raw,
    dateKey: datePart.slice(0, 10),
    startMin,
    endMin,
    durationMin: endMin - startMin,
    toneKey: raw.tone ?? "blue",
  };
}

function formatHourLabel(hour: number): string {
  return `${pad2(hour)}:00`;
}

function formatMinuteTime(totalMin: number): string {
  const h = Math.floor(totalMin / 60);
  const m = totalMin % 60;
  return `${pad2(h)}:${pad2(m)}`;
}

function isSamePeriod(
  view: "day" | "week" | "month" | "year",
  aIso: string,
  bIso: string,
): boolean {
  const a = parseIsoDate(aIso);
  const b = parseIsoDate(bIso);
  if (view === "year") return a.y === b.y;
  if (view === "month") return a.y === b.y && a.m === b.m;
  if (view === "day") return aIso === bIso;
  return startOfWeekIso(aIso) === startOfWeekIso(bIso);
}

/** 校验外链协议白名单，拦截 javascript:/vbscript:/data: 等危险协议 */
function getSafeHref(raw?: string): string | null {
  if (!raw) return null;
  try {
    const parsed = new URL(raw, "https://example.invalid");
    if (parsed.protocol === "http:" || parsed.protocol === "https:") return raw;
    return null;
  } catch {
    return null;
  }
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  const first = parts[0];
  if (!first) return "?";
  if (parts.length === 1) return first.slice(0, 2).toUpperCase();
  const last = parts[parts.length - 1] ?? "";
  return `${first[0] ?? ""}${last[0] ?? ""}`.toUpperCase();
}

/** 将同一天中时间重叠的事件按簇分列，返回每张卡片的列索引与簇列数 */
function layoutDayEvents(dayEvents: readonly ParsedEvent[]): PositionedEvent[] {
  const sorted = dayEvents
    .slice()
    // oxlint-disable-next-line unicorn/no-array-sort -- ES2022 目标不含 toSorted
    .sort((a, b) => a.startMin - b.startMin || b.durationMin - a.durationMin);

  const clusters: ParsedEvent[][] = [];
  let current: ParsedEvent[] = [];
  let clusterEnd = -1;

  for (const ev of sorted) {
    if (current.length > 0 && ev.startMin >= clusterEnd) {
      clusters.push(current);
      current = [];
      clusterEnd = -1;
    }
    current.push(ev);
    clusterEnd = Math.max(clusterEnd, ev.endMin);
  }
  if (current.length > 0) clusters.push(current);

  return clusters.flatMap(assignClusterCols);
}

function assignClusterCols(cluster: readonly ParsedEvent[]): PositionedEvent[] {
  const colEnds: number[] = [];
  const placed: { event: ParsedEvent; col: number }[] = [];

  for (const ev of cluster) {
    let col = colEnds.findIndex((end) => end <= ev.startMin);
    if (col === -1) {
      col = colEnds.length;
      colEnds.push(ev.endMin);
    } else {
      colEnds[col] = ev.endMin;
    }
    placed.push({ event: ev, col });
  }
  const colCount = Math.max(1, colEnds.length);
  return placed.map((item) => ({ ...item, colCount }));
}
export const DEFAULT_SCHEDULE_CALENDAR_LABELS: ScheduleCalendarLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  views: { day: "日", week: "周", month: "月", year: "年" },
  viewSwitcher: "视图切换",
  dateNavigation: "日期导航",
  today: "今天",
  prevStep: { day: "上一日", week: "上一周", month: "上一月", year: "上一年" },
  nextStep: { day: "下一日", week: "下一周", month: "下一月", year: "下一年" },
  weekdaysShort: ["周一", "周二", "周三", "周四", "周五", "周六", "周日"],
  weekdaysNarrow: ["一", "二", "三", "四", "五", "六", "日"],
  miniMonthPrev: "迷你月历上一月",
  miniMonthNext: "迷你月历下一月",
  joinMeeting: "加入会议",
  joinShort: "加入",
  noEventsDay: "当日暂无日程安排",
  moreEvents: (count) => `+${count} 项`,
  moreAttendees: (count) => `+${count} 位参会人`,
  monthTitle: (year, month) => `${year} 年 ${month} 月`,
  yearTitle: (year) => `${year} 年`,
  monthShort: (month) => `${month} 月`,
  dayHeader: (year, month, day, weekday) => `${year} 年 ${month} 月 ${day} 日 ${weekday}`,
  weekRangeSameMonth: (year, month, startDay, endDay) =>
    `${year} 年 ${month} 月 ${startDay} – ${endDay} 日`,
  weekRangeSameYear: (year, sm, sd, em, ed) => `${year} 年 ${sm} 月 ${sd} 日 – ${em} 月 ${ed} 日`,
  weekRangeCrossYear: (sy, sm, sd, ey, em, ed) => `${sy}/${sm}/${sd} – ${ey}/${em}/${ed}`,
  dayAriaLabel: (year, month, day, count) => {
    const base = `${year}年${month}月${day}日`;
    if (count === undefined) return base;
    return count > 0 ? `${base}，${count} 项日程` : `${base}，无日程`;
  },
  monthOutsideFirstDay: (month) => `${month}月1日`,
  detailDateLine: (weekday, month, day, timeRange) =>
    `${weekday} · ${month} 月 ${day} 日 · ${timeRange}`,
};

function formatCalendarToolbarTitle(
  view: ScheduleCalendarView,
  dateIso: string,
  days: 5 | 7,
  labels: ScheduleCalendarLabels,
  formatDate?: (isoDate: string, view: ScheduleCalendarView) => string,
): string {
  if (formatDate) return formatDate(dateIso, view);
  const { y, m, d } = parseIsoDate(dateIso);
  if (view === "year") return labels.yearTitle(y);
  if (view === "month") return labels.monthTitle(y, m);
  if (view === "day") return labels.dayHeader(y, m, d, labels.weekdaysShort[weekdayMon0(dateIso)]!);
  const start = startOfWeekIso(dateIso);
  const end = addDaysIso(start, days - 1);
  const s = parseIsoDate(start);
  const e = parseIsoDate(end);
  if (s.y === e.y && s.m === e.m) return labels.weekRangeSameMonth(s.y, s.m, s.d, e.d);
  if (s.y === e.y) return labels.weekRangeSameYear(s.y, s.m, s.d, e.m, e.d);
  return labels.weekRangeCrossYear(s.y, s.m, s.d, e.y, e.m, e.d);
}

function formatCalendarTimeRange(
  startMin: number,
  endMin: number,
  formatTime?: (minutes: number) => string,
): string {
  const fmt = formatTime ?? formatMinuteTime;
  return `${fmt(startMin)} – ${fmt(endMin)}`;
}

function resolveToneColors(
  palette?: Partial<Record<ScheduleCalendarTone, string>>,
): Record<ScheduleCalendarTone, string> {
  return palette ? { ...TONE_VARS, ...palette } : TONE_VARS;
}
const MINI_NAV_BTN =
  "m-0 inline-flex size-6 cursor-pointer appearance-none items-center justify-center rounded-md border-0 bg-transparent text-muted-foreground hover:bg-muted hover:text-card-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring";

interface MiniMonthHeaderProps {
  year: number;
  month: number;
  labels: ScheduleCalendarLabels;
  onPrev: () => void;
  onNext: () => void;
}

function MiniMonthHeader({ year, month, labels, onPrev, onNext }: MiniMonthHeaderProps) {
  return (
    <div className="mb-2 flex items-center justify-between">
      <span className="text-xs font-semibold text-card-foreground">
        {labels.monthTitle(year, month)}
      </span>
      <div className="flex items-center gap-0.5">
        <button
          aria-label={labels.miniMonthPrev}
          className={MINI_NAV_BTN}
          onClick={onPrev}
          type="button"
        >
          <ChevronLeft aria-hidden="true" className="size-3.5" />
        </button>
        <button
          aria-label={labels.miniMonthNext}
          className={MINI_NAV_BTN}
          onClick={onNext}
          type="button"
        >
          <ChevronRight aria-hidden="true" className="size-3.5" />
        </button>
      </div>
    </div>
  );
}

interface MiniMonthDayBtnProps {
  iso: string;
  currentMonth: number;
  date: string;
  today: string;
  labels: ScheduleCalendarLabels;
  onPick: (iso: string) => void;
}

function MiniMonthDayBtn({ iso, currentMonth, date, today, labels, onPick }: MiniMonthDayBtnProps) {
  const cell = parseIsoDate(iso);
  const outside = cell.m !== currentMonth;
  const isToday = iso === today;
  const isSelected = iso === date;
  return (
    <button
      aria-current={isToday ? "date" : undefined}
      aria-label={labels.dayAriaLabel(cell.y, cell.m, cell.d)}
      aria-pressed={isSelected}
      className={cn(
        "m-0 mx-auto inline-flex size-6 cursor-pointer appearance-none items-center justify-center rounded-full border-0 text-[11px] tabular-nums transition-colors focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring",
        isToday
          ? "bg-context-user/15 font-semibold text-commit-release"
          : isSelected
            ? "bg-muted font-semibold text-card-foreground ring-1 ring-border"
            : outside
              ? "bg-transparent text-muted-foreground hover:bg-muted/60"
              : "bg-transparent text-card-foreground hover:bg-muted/70",
      )}
      onClick={() => onPick(iso)}
      type="button"
    >
      {cell.d}
    </button>
  );
}

function MiniMonthPicker(p: {
  date: string;
  today: string;
  labels: ScheduleCalendarLabels;
  onSelectDate: (iso: string) => void;
}) {
  const [monthOffset, setMonthOffset] = useState(0);
  const { y, m } = parseIsoDate(addMonthsIso(p.date, monthOffset));
  const cells = getMonthGridDates(y, m);
  const pick = (iso: string) => {
    setMonthOffset(0);
    p.onSelectDate(iso);
  };
  return (
    <div>
      <MiniMonthHeader
        labels={p.labels}
        month={m}
        onNext={() => setMonthOffset((n) => n + 1)}
        onPrev={() => setMonthOffset((n) => n - 1)}
        year={y}
      />
      <div className="grid grid-cols-7 gap-y-0.5 text-center text-[10.5px]">
        {p.labels.weekdaysNarrow.map((wd) => (
          <span className="py-1 font-medium text-muted-foreground" key={wd}>
            {wd}
          </span>
        ))}
        {cells.map((iso) => (
          <MiniMonthDayBtn
            currentMonth={m}
            date={p.date}
            iso={iso}
            key={iso}
            labels={p.labels}
            onPick={pick}
            today={p.today}
          />
        ))}
      </div>
    </div>
  );
}

function AttendeeRow({ person, toneColor }: { person: ScheduleCalendarPerson; toneColor: string }) {
  return (
    <li className="flex items-center gap-2 text-xs text-card-foreground">
      {person.avatar ? (
        <img
          alt=""
          className="size-5 shrink-0 rounded-full object-cover ring-1 ring-card"
          src={person.avatar}
        />
      ) : (
        <span
          aria-hidden="true"
          className="inline-flex size-5 shrink-0 items-center justify-center rounded-full text-[9px] font-semibold ring-1 ring-card"
          style={{
            backgroundColor: `color-mix(in oklab, ${toneColor} 22%, var(--ui-card))`,
            color: `color-mix(in oklab, ${toneColor} 58%, var(--ui-card-foreground))`,
          }}
        >
          {getInitials(person.name)}
        </span>
      )}
      <span className="truncate">
        <bdi>{person.name}</bdi>
      </span>
    </li>
  );
}

function DetailAttendeesList(p: {
  people: readonly ScheduleCalendarPerson[];
  toneColor: string;
  labels: ScheduleCalendarLabels;
}) {
  if (p.people.length === 0) return null;
  const visible = p.people.slice(0, 4);
  const extra = p.people.length - visible.length;
  return (
    <ul className="m-0 mt-3 flex list-none flex-col gap-1.5 p-0">
      {visible.map((person) => (
        <AttendeeRow key={person.name} person={person} toneColor={p.toneColor} />
      ))}
      {extra > 0 ? (
        <li className="pl-7 text-[11px] text-muted-foreground">{p.labels.moreAttendees(extra)}</li>
      ) : null}
    </ul>
  );
}

function DetailJoinLink(p: {
  event: ParsedEvent;
  surface: ScheduleCalendarSurface;
  labels: ScheduleCalendarLabels;
}) {
  const safeHref = getSafeHref(p.event.link?.href);
  if (!safeHref) return null;
  return (
    <a
      className={cn(
        "mt-3 inline-flex w-full items-center justify-center gap-1.5 border border-border/80 bg-card px-3 py-1.5 text-xs font-medium text-card-foreground no-underline transition-colors hover:bg-muted/50 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring",
        p.surface === "classic" ? "rounded-full shadow-2xs" : "rounded-lg",
      )}
      href={safeHref}
      rel="noopener noreferrer"
      target="_blank"
    >
      <span aria-hidden="true" className="inline-flex shrink-0 items-center">
        {p.event.link?.icon ?? <Video className="size-3.5" />}
      </span>
      <span className="truncate">{p.event.link?.label ?? p.labels.joinMeeting}</span>
    </a>
  );
}

interface EventDetailCardProps {
  event: ParsedEvent | null;
  surface: ScheduleCalendarSurface;
  toneColors: Record<ScheduleCalendarTone, string>;
  labels: ScheduleCalendarLabels;
  formatTime?: (minutes: number) => string;
}

function EventDetailCard({ event, surface, toneColors, labels, formatTime }: EventDetailCardProps) {
  if (!event) {
    return (
      <div className="rounded-xl border border-dashed border-border/80 bg-muted/30 p-3.5 text-xs text-muted-foreground">
        {labels.noEventsDay}
      </div>
    );
  }
  const toneColor = toneColors[event.toneKey];
  const dt = parseIsoDate(event.dateKey);
  const timeRange = formatCalendarTimeRange(event.startMin, event.endMin, formatTime);
  return (
    <div
      data-slot="schedule-calendar-detail"
      className="relative overflow-hidden rounded-xl p-3.5 pl-4"
      style={{ backgroundColor: `color-mix(in oklab, ${toneColor} 12%, var(--ui-card))` }}
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-2 left-1.5 w-[2.5px] rounded-full"
        style={{ backgroundColor: toneColor }}
      />
      <p className="m-0 text-xs leading-snug font-semibold text-card-foreground">
        <bdi>{event.title}</bdi>
      </p>
      <p className="m-0 mt-1 text-[11px] tabular-nums text-muted-foreground">
        {labels.detailDateLine(
          labels.weekdaysShort[weekdayMon0(event.dateKey)]!,
          dt.m,
          dt.d,
          timeRange,
        )}
      </p>
      <DetailAttendeesList labels={labels} people={event.people ?? []} toneColor={toneColor} />
      <DetailJoinLink event={event} labels={labels} surface={surface} />
    </div>
  );
}

interface DayDetailsSidebarProps {
  date: string;
  today: string;
  selectedEvent: ParsedEvent | null;
  surface: ScheduleCalendarSurface;
  toneColors: Record<ScheduleCalendarTone, string>;
  labels: ScheduleCalendarLabels;
  formatTime?: (minutes: number) => string;
  onSelectDate: (iso: string) => void;
}

function DayDetailsSidebar(p: DayDetailsSidebarProps) {
  return (
    <div
      data-slot="schedule-calendar-sidebar"
      className="flex w-full shrink-0 flex-col gap-4 border-t border-border/70 bg-card p-3.5 @min-[42rem]/sc:w-[16rem] @min-[42rem]/sc:border-t-0 @min-[42rem]/sc:border-l"
    >
      <MiniMonthPicker
        date={p.date}
        labels={p.labels}
        onSelectDate={p.onSelectDate}
        today={p.today}
      />
      <EventDetailCard
        event={p.selectedEvent}
        formatTime={p.formatTime}
        labels={p.labels}
        surface={p.surface}
        toneColors={p.toneColors}
      />
    </div>
  );
}
interface ViewportConfig {
  days: 5 | 7;
  startHour: number;
  endHour: number;
  currentTime: string;
  bar: boolean;
  surface: ScheduleCalendarSurface;
  reduced: boolean;
  toneColors: Record<ScheduleCalendarTone, string>;
  labels: ScheduleCalendarLabels;
  formatTime?: (minutes: number) => string;
}

function stripCalendarProps<TSource>(raw: ScheduleCalendarProps<TSource>) {
  const {
    data: _data,
    adapter: _adapter,
    status: _status,
    error: _error,
    onRetry: _onRetry,
    loadingState: _loadingState,
    emptyState: _emptyState,
    errorState: _errorState,
    date: _d,
    defaultDate: _dd,
    onDateChange: _od,
    view: _v,
    defaultView: _dv,
    onViewChange: _ov,
    selectedEventId: _sei,
    defaultSelectedEventId: _dsei,
    onSelectedEventIdChange: _osei,
    days: _dy,
    startHour: _sh,
    endHour: _eh,
    today: _t,
    currentTime: _ct,
    bar: _b,
    surface: _sf,
    palette: _pl,
    formatDate: _fd,
    formatTime: _ft,
    labels: _lb,
    onEventClick: _oe,
    className: _cn,
    ...rest
  } = raw;
  return rest;
}

function resolveViewportConfig(
  raw: ScheduleCalendarBaseProps,
  reduced: boolean,
  toneColors: Record<ScheduleCalendarTone, string>,
  labels: ScheduleCalendarLabels,
): ViewportConfig {
  return {
    days: raw.days ?? 7,
    startHour: raw.startHour ?? 8,
    endHour: raw.endHour ?? 18,
    currentTime: raw.currentTime ?? "11:20",
    bar: raw.bar ?? true,
    surface: raw.surface ?? "clean",
    reduced,
    toneColors,
    labels,
    formatTime: raw.formatTime,
  };
}

function resolveDefaultToday(
  raw: ScheduleCalendarBaseProps,
  events: readonly ScheduleCalendarEvent[],
): string {
  if (raw.today) return raw.today;
  if (raw.defaultDate) return raw.defaultDate;
  if (events[0]?.start) return events[0].start.slice(0, 10);
  return getTodayIso();
}

function stepDateByView(view: ScheduleCalendarView, date: string, dir: -1 | 1): string {
  if (view === "day") return addDaysIso(date, dir);
  if (view === "week") return addDaysIso(date, dir * 7);
  if (view === "month") return addMonthsIso(date, dir);
  return addYearsIso(date, dir);
}

function useScheduleCalendarState(
  raw: ScheduleCalendarBaseProps,
  events: readonly ScheduleCalendarEvent[],
) {
  const today = resolveDefaultToday(raw, events);
  const [innerDate, setInnerDate] = useState(raw.defaultDate ?? today);
  const [innerView, setInnerView] = useState<ScheduleCalendarView>(raw.defaultView ?? "week");
  const [slideDir, setSlideDir] = useState<-1 | 0 | 1>(0);
  const [innerPickedId, setInnerPickedId] = useState<string | null>(
    raw.defaultSelectedEventId ?? null,
  );
  const date = raw.date ?? innerDate;
  const view = raw.view ?? innerView;
  const pickedId = raw.selectedEventId !== undefined ? raw.selectedEventId : innerPickedId;

  const commitSelected = (next: string | null) => {
    if (raw.selectedEventId === undefined) setInnerPickedId(next);
    raw.onSelectedEventIdChange?.(next);
  };
  const commitDate = (next: string, dir: -1 | 0 | 1) => {
    setSlideDir(dir);
    commitSelected(null);
    if (raw.date === undefined) setInnerDate(next);
    raw.onDateChange?.(next);
  };
  const commitView = (next: ScheduleCalendarView) => {
    setSlideDir(0);
    if (raw.view === undefined) setInnerView(next);
    raw.onViewChange?.(next);
  };

  return {
    today,
    date,
    view,
    slideDir,
    pickedId,
    setPickedId: commitSelected,
    commitView,
    onPrev: () => commitDate(stepDateByView(view, date, -1), -1),
    onNext: () => commitDate(stepDateByView(view, date, 1), 1),
    onToday: () => commitDate(today, 0),
    onSelectDate: (iso: string) => commitDate(iso, 0),
    openDay: (iso: string) => (commitDate(iso, 0), commitView("day")),
    openMonth: (iso: string) => (commitDate(iso, 0), commitView("month")),
  };
}

function groupEventsByDate(events: readonly ScheduleCalendarEvent[]) {
  const map = new Map<string, ParsedEvent[]>();
  for (const raw of events) {
    const parsed = parseEvent(raw);
    const list = map.get(parsed.dateKey);
    if (list) list.push(parsed);
    else map.set(parsed.dateKey, [parsed]);
  }
  for (const list of map.values()) {
    // oxlint-disable-next-line unicorn/no-array-sort -- ES2022 目标不含 toSorted
    list.sort((a, b) => a.startMin - b.startMin);
  }
  return map;
}
const HOUR_PX = 116;

interface SharedGridConfig {
  startHour: number;
  endHour: number;
  surface: ScheduleCalendarSurface;
  reduced: boolean;
  toneColors: Record<ScheduleCalendarTone, string>;
  labels: ScheduleCalendarLabels;
  formatTime?: (minutes: number) => string;
}

function CurrentTimeLine({ topPx }: { topPx: number }) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 z-10 flex items-center"
      style={{ top: `${topPx}px` }}
    >
      <span className="-ml-1 size-2 shrink-0 rounded-full bg-context-user" />
      <span className="block h-[1.5px] flex-1 bg-context-user" />
    </div>
  );
}

function TimeAxisGutter(p: {
  hours: readonly number[];
  totalHeight: number;
  formatTime?: (minutes: number) => string;
}) {
  return (
    <div
      aria-hidden="true"
      className="sticky left-0 z-[5] w-14 shrink-0 border-r border-border/65 bg-card"
      style={{ height: `${p.totalHeight}px` }}
    >
      {p.hours.map((h, i) => (
        <span
          className="absolute right-2 -translate-y-1/2 text-[10.5px] leading-none tabular-nums text-muted-foreground"
          key={h}
          style={{ top: `${i * HOUR_PX + (i === 0 ? 12 : 0)}px` }}
        >
          {p.formatTime ? p.formatTime(h * 60) : formatHourLabel(h)}
        </span>
      ))}
    </div>
  );
}

interface DayColumnProps extends SharedGridConfig {
  dateIso: string;
  hours: readonly number[];
  events: readonly ParsedEvent[];
  isToday: boolean;
  nowMin: number;
  wide: boolean;
  interactive: boolean;
  selectedId: string | null;
  onSelectEvent?: (ev: ParsedEvent) => void;
}

function computeCardBox(event: ParsedEvent, startBound: number, endBound: number) {
  const clampedStart = Math.max(event.startMin, startBound);
  const clampedEnd = Math.min(event.endMin, endBound);
  const topPx = ((clampedStart - startBound) / 60) * HOUR_PX + 2;
  const rawH = ((clampedEnd - clampedStart) / 60) * HOUR_PX - 4;
  return { topPx, heightPx: Math.max(event.durationMin <= 30 ? 28 : 44, rawH) };
}

function renderPlacedEvent(
  item: PositionedEvent,
  idx: number,
  p: DayColumnProps,
  startBound: number,
  endBound: number,
) {
  const { event, col, colCount } = item;
  const { topPx, heightPx } = computeCardBox(event, startBound, endBound);
  return (
    <ScheduleEventCard
      col={col}
      colCount={colCount}
      event={event}
      formatTime={p.formatTime}
      heightPx={heightPx}
      index={idx}
      interactive={p.interactive}
      key={event.id}
      labels={p.labels}
      onSelect={p.onSelectEvent ? () => p.onSelectEvent?.(event) : undefined}
      reduced={p.reduced}
      selected={p.selectedId === event.id}
      surface={p.surface}
      toneColors={p.toneColors}
      topPx={topPx}
      wide={p.wide}
    />
  );
}

function TimeGridDayColumn(p: DayColumnProps) {
  const startBound = p.startHour * 60;
  const endBound = p.endHour * 60;
  const totalHeight = (p.endHour - p.startHour) * HOUR_PX;
  const visibleEvents = p.events.filter((ev) => ev.endMin > startBound && ev.startMin < endBound);
  const placed = layoutDayEvents(visibleEvents);
  const showNow = p.isToday && p.nowMin >= startBound && p.nowMin <= endBound;
  const nowTop = ((p.nowMin - startBound) / 60) * HOUR_PX;

  return (
    <div
      className="relative min-w-0 flex-1 border-r border-border/55 last:border-r-0"
      data-date={p.dateIso}
      style={{ height: `${totalHeight}px` }}
    >
      {p.hours.map((h, i) => (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 border-t border-border/50"
          key={h}
          style={{ top: `${i * HOUR_PX}px` }}
        />
      ))}
      {showNow ? <CurrentTimeLine topPx={nowTop} /> : null}
      {placed.map((item, idx) => renderPlacedEvent(item, idx, p, startBound, endBound))}
    </div>
  );
}

interface WeekTimeGridProps extends SharedGridConfig {
  date: string;
  today: string;
  currentTime: string;
  days: 5 | 7;
  eventsByDate: ReadonlyMap<string, readonly ParsedEvent[]>;
  bar: boolean;
  interactive: boolean;
  onPrev: () => void;
  onNext: () => void;
  onSelectEvent?: (ev: ParsedEvent) => void;
}

function WeekHeaderRow(p: {
  colDates: readonly string[];
  today: string;
  bar: boolean;
  labels: ScheduleCalendarLabels;
  onPrev: () => void;
  onNext: () => void;
}) {
  return (
    <div className="sticky top-0 z-10 flex border-b border-border/70 bg-card/95 backdrop-blur-xs">
      <div className="sticky left-0 z-[6] flex w-14 shrink-0 items-center justify-center border-r border-border/65 bg-card py-2">
        {!p.bar ? (
          <CornerStepControls labels={p.labels} onNext={p.onNext} onPrev={p.onPrev} view="week" />
        ) : null}
      </div>
      {p.colDates.map((iso) => {
        const { d } = parseIsoDate(iso);
        const isToday = iso === p.today;
        return (
          <div
            className={cn(
              "flex flex-1 items-center justify-center gap-1 py-2 text-xs tabular-nums",
              isToday ? "font-semibold text-card-foreground" : "text-muted-foreground",
            )}
            key={iso}
          >
            <span>{String(d).padStart(2, "0")}</span>
            <span>{p.labels.weekdaysShort[weekdayMon0(iso)]}</span>
          </div>
        );
      })}
    </div>
  );
}

function WeekGridBody(a: {
  p: WeekTimeGridProps;
  colDates: readonly string[];
  hours: readonly number[];
}) {
  const { p, colDates, hours } = a;
  const nowMin = parseTimeMinutes(p.currentTime);
  return (
    <div className="flex">
      <TimeAxisGutter
        formatTime={p.formatTime}
        hours={hours}
        totalHeight={hours.length * HOUR_PX}
      />
      <div className="flex min-w-0 flex-1">
        {colDates.map((iso) => (
          <TimeGridDayColumn
            {...p}
            dateIso={iso}
            events={p.eventsByDate.get(iso) ?? []}
            hours={hours}
            isToday={iso === p.today}
            key={iso}
            nowMin={nowMin}
            selectedId={null}
            wide={false}
          />
        ))}
      </div>
    </div>
  );
}

function WeekTimeGrid(p: WeekTimeGridProps) {
  const weekStart = startOfWeekIso(p.date);
  const colDates = Array.from({ length: p.days }, (_, i) => addDaysIso(weekStart, i));
  const hours = Array.from({ length: p.endHour - p.startHour }, (_, i) => p.startHour + i);
  return (
    <div
      data-slot="schedule-calendar-week"
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- 周时间轴允许键盘滚动浏览完整时段
      tabIndex={0}
      className="max-h-[32rem] overflow-auto focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring"
    >
      <div className={p.days === 5 ? "min-w-[38rem]" : "min-w-[46rem]"}>
        <WeekHeaderRow
          bar={p.bar}
          colDates={colDates}
          labels={p.labels}
          onNext={p.onNext}
          onPrev={p.onPrev}
          today={p.today}
        />
        <WeekGridBody colDates={colDates} hours={hours} p={p} />
      </div>
    </div>
  );
}

interface DayTimeGridProps extends SharedGridConfig {
  date: string;
  today: string;
  currentTime: string;
  events: readonly ParsedEvent[];
  selectedId: string | null;
  onSelectEvent: (ev: ParsedEvent) => void;
}

function DayTimeGrid(p: DayTimeGridProps) {
  const hours = Array.from({ length: p.endHour - p.startHour }, (_, i) => p.startHour + i);
  const nowMin = parseTimeMinutes(p.currentTime);
  return (
    <div
      data-slot="schedule-calendar-day"
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- 日时间轴允许键盘滚动浏览完整时段
      tabIndex={0}
      className="max-h-[32rem] min-w-0 flex-1 overflow-auto focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring"
    >
      <div className="flex">
        <TimeAxisGutter
          formatTime={p.formatTime}
          hours={hours}
          totalHeight={hours.length * HOUR_PX}
        />
        <TimeGridDayColumn
          {...p}
          dateIso={p.date}
          hours={hours}
          interactive
          isToday={p.date === p.today}
          nowMin={nowMin}
          wide
        />
      </div>
    </div>
  );
}
const VIEW_VALUES: readonly ScheduleCalendarView[] = ["day", "week", "month", "year"];

interface ScheduleCalendarToolbarProps {
  view: ScheduleCalendarView;
  date: string;
  today: string;
  days: 5 | 7;
  labels: ScheduleCalendarLabels;
  formatDate?: (isoDate: string, view: ScheduleCalendarView) => string;
  onViewChange: (view: ScheduleCalendarView) => void;
  onPrev: () => void;
  onNext: () => void;
  onToday: () => void;
}

function ViewSwitcher({
  view,
  labels,
  onViewChange,
}: {
  view: ScheduleCalendarView;
  labels: ScheduleCalendarLabels;
  onViewChange: (view: ScheduleCalendarView) => void;
}) {
  return (
    <fieldset className={`m-0 border-0 ${scSegGroup}`}>
      <legend className="sr-only">{labels.viewSwitcher}</legend>
      {VIEW_VALUES.map((value) => {
        const active = view === value;
        return (
          <button
            aria-pressed={active}
            className={scSegBtn}
            data-active={active}
            key={value}
            onClick={() => onViewChange(value)}
            type="button"
          >
            {labels.views[value]}
          </button>
        );
      })}
    </fieldset>
  );
}

function StepNavigator({
  labels,
  view,
  atToday,
  onPrev,
  onToday,
  onNext,
}: {
  labels: ScheduleCalendarLabels;
  view: ScheduleCalendarView;
  atToday: boolean;
  onPrev: () => void;
  onToday: () => void;
  onNext: () => void;
}) {
  return (
    <fieldset className={`m-0 p-0 ${scNavGroup}`}>
      <legend className="sr-only">{labels.dateNavigation}</legend>
      <button
        aria-label={labels.prevStep[view]}
        className={scNavBtn}
        onClick={onPrev}
        type="button"
      >
        <ChevronLeft aria-hidden="true" className="size-3.5" />
      </button>
      <button
        className={`${scNavBtn} border-x border-border/70 px-2.5 group-data-[surface=classic]/sc:border-x`}
        disabled={atToday}
        onClick={onToday}
        type="button"
      >
        {labels.today}
      </button>
      <button
        aria-label={labels.nextStep[view]}
        className={scNavBtn}
        onClick={onNext}
        type="button"
      >
        <ChevronRight aria-hidden="true" className="size-3.5" />
      </button>
    </fieldset>
  );
}

function ScheduleCalendarToolbar(p: ScheduleCalendarToolbarProps) {
  const title = formatCalendarToolbarTitle(p.view, p.date, p.days, p.labels, p.formatDate);
  const atToday = isSamePeriod(p.view, p.date, p.today);

  return (
    <div data-slot="schedule-calendar-toolbar" className={scBar}>
      <p
        aria-live="polite"
        className="m-0 text-sm leading-6 font-semibold tracking-tight text-card-foreground"
      >
        {title}
      </p>
      <div className="flex flex-wrap items-center gap-2">
        <ViewSwitcher labels={p.labels} onViewChange={p.onViewChange} view={p.view} />
        <StepNavigator
          atToday={atToday}
          labels={p.labels}
          onNext={p.onNext}
          onPrev={p.onPrev}
          onToday={p.onToday}
          view={p.view}
        />
      </div>
    </div>
  );
}

function CornerStepControls({
  view,
  labels,
  onPrev,
  onNext,
}: {
  view: ScheduleCalendarView;
  labels: ScheduleCalendarLabels;
  onPrev: () => void;
  onNext: () => void;
}) {
  return (
    <div className="flex items-center justify-center gap-0.5 px-1">
      <button
        aria-label={labels.prevStep[view]}
        className="m-0 inline-flex size-6 cursor-pointer appearance-none items-center justify-center rounded-md border-0 bg-transparent text-muted-foreground hover:bg-muted hover:text-card-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring"
        onClick={onPrev}
        type="button"
      >
        <ChevronLeft aria-hidden="true" className="size-3.5" />
      </button>
      <button
        aria-label={labels.nextStep[view]}
        className="m-0 inline-flex size-6 cursor-pointer appearance-none items-center justify-center rounded-md border-0 bg-transparent text-muted-foreground hover:bg-muted hover:text-card-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring"
        onClick={onNext}
        type="button"
      >
        <ChevronRight aria-hidden="true" className="size-3.5" />
      </button>
    </div>
  );
}
interface YearDayButtonProps {
  iso: string;
  year: number;
  month: number;
  today: string;
  count: number;
  labels: ScheduleCalendarLabels;
  onOpenDay: (iso: string) => void;
}

function YearDayButton({ iso, year, month, today, count, labels, onOpenDay }: YearDayButtonProps) {
  const cell = parseIsoDate(iso);
  if (cell.m !== month) return <span />;
  const isToday = iso === today;

  return (
    <button
      aria-current={isToday ? "date" : undefined}
      aria-label={labels.dayAriaLabel(year, month, cell.d, count > 0 ? count : undefined)}
      className={cn(
        "m-0 relative mx-auto inline-flex size-6 cursor-pointer appearance-none flex-col items-center justify-center rounded-md border-0 bg-transparent text-[11px] tabular-nums transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring",
        isToday ? "font-semibold text-commit-release" : "text-card-foreground",
      )}
      onClick={() => onOpenDay(iso)}
      type="button"
    >
      <span>{cell.d}</span>
      {count > 0 ? (
        <span
          aria-hidden="true"
          className={cn(
            "mt-0.5 size-1 rounded-full",
            isToday ? "bg-context-user" : "bg-muted-foreground",
          )}
        />
      ) : null}
    </button>
  );
}

interface YearMiniMonthProps {
  year: number;
  month: number;
  today: string;
  eventsByDate: ReadonlyMap<string, readonly ParsedEvent[]>;
  labels: ScheduleCalendarLabels;
  onOpenMonth: (iso: string) => void;
  onOpenDay: (iso: string) => void;
}

function YearMiniMonth(p: YearMiniMonthProps) {
  const todayParts = parseIsoDate(p.today);
  const isCur = todayParts.y === p.year && todayParts.m === p.month;
  const cells = getMonthGridDates(p.year, p.month);
  return (
    <div>
      <button
        className={cn(
          "m-0 mb-2 cursor-pointer appearance-none rounded-md border-0 bg-transparent px-1 py-0.5 text-xs font-semibold hover:bg-muted focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring",
          isCur ? "text-commit-release" : "text-card-foreground",
        )}
        onClick={() => p.onOpenMonth(formatIsoDate(p.year, p.month, 1))}
        type="button"
      >
        {p.labels.monthShort(p.month)}
      </button>
      <div className="grid grid-cols-7 gap-y-0.5 text-center text-[10px]">
        {p.labels.weekdaysNarrow.map((wd) => (
          <span className="py-0.5 font-medium text-muted-foreground" key={wd}>
            {wd}
          </span>
        ))}
        {cells.map((iso) => (
          <YearDayButton
            count={p.eventsByDate.get(iso)?.length ?? 0}
            iso={iso}
            key={iso}
            labels={p.labels}
            month={p.month}
            onOpenDay={p.onOpenDay}
            today={p.today}
            year={p.year}
          />
        ))}
      </div>
    </div>
  );
}

interface YearCalendarViewProps {
  date: string;
  today: string;
  eventsByDate: ReadonlyMap<string, readonly ParsedEvent[]>;
  labels: ScheduleCalendarLabels;
  onOpenMonth: (iso: string) => void;
  onOpenDay: (iso: string) => void;
}

function YearCalendarView({
  date,
  today,
  eventsByDate,
  labels,
  onOpenMonth,
  onOpenDay,
}: YearCalendarViewProps) {
  const { y } = parseIsoDate(date);
  const months = Array.from({ length: 12 }, (_, i) => i + 1);

  return (
    <div
      data-slot="schedule-calendar-year"
      className="grid grid-cols-1 gap-6 p-4 @min-[28rem]/sc:grid-cols-2 @min-[48rem]/sc:grid-cols-4"
    >
      {months.map((m) => (
        <YearMiniMonth
          eventsByDate={eventsByDate}
          key={m}
          labels={labels}
          month={m}
          onOpenDay={onOpenDay}
          onOpenMonth={onOpenMonth}
          today={today}
          year={y}
        />
      ))}
    </div>
  );
}
const EMPTY_EVENTS: readonly ScheduleCalendarEvent[] = [];

type CalendarState = ReturnType<typeof useScheduleCalendarState>;

function DayViewPane({
  cfg,
  state,
  dayEvents,
  onSelectEvent,
}: {
  cfg: ViewportConfig;
  state: CalendarState;
  dayEvents: readonly ParsedEvent[];
  onSelectEvent: (ev: ParsedEvent) => void;
}) {
  const selectedEvent = dayEvents.find((ev) => ev.id === state.pickedId) ?? dayEvents[0] ?? null;
  return (
    <div className="flex flex-col @min-[42rem]/sc:flex-row">
      <DayTimeGrid
        currentTime={cfg.currentTime}
        date={state.date}
        endHour={cfg.endHour}
        events={dayEvents}
        formatTime={cfg.formatTime}
        labels={cfg.labels}
        onSelectEvent={onSelectEvent}
        reduced={cfg.reduced}
        selectedId={selectedEvent?.id ?? null}
        startHour={cfg.startHour}
        surface={cfg.surface}
        today={state.today}
        toneColors={cfg.toneColors}
      />
      <DayDetailsSidebar
        date={state.date}
        formatTime={cfg.formatTime}
        labels={cfg.labels}
        onSelectDate={state.onSelectDate}
        selectedEvent={selectedEvent}
        surface={cfg.surface}
        today={state.today}
        toneColors={cfg.toneColors}
      />
    </div>
  );
}

interface CalendarViewportProps {
  cfg: ViewportConfig;
  state: CalendarState;
  eventsByDate: ReadonlyMap<string, readonly ParsedEvent[]>;
  onEventClick?: ScheduleCalendarBaseProps["onEventClick"];
}

function CalendarViewport({ cfg, state, eventsByDate, onEventClick }: CalendarViewportProps) {
  const handleSelect = (ev: ParsedEvent) => {
    state.setPickedId(ev.id);
    onEventClick?.(ev);
  };
  if (state.view === "day") {
    const dayEvents = eventsByDate.get(state.date) ?? [];
    return (
      <DayViewPane cfg={cfg} dayEvents={dayEvents} onSelectEvent={handleSelect} state={state} />
    );
  }
  if (state.view === "month") {
    return (
      <MonthCalendarView
        date={state.date}
        eventsByDate={eventsByDate}
        formatTime={cfg.formatTime}
        labels={cfg.labels}
        onOpenDay={state.openDay}
        today={state.today}
        toneColors={cfg.toneColors}
      />
    );
  }
  if (state.view === "year") {
    return (
      <YearCalendarView
        date={state.date}
        eventsByDate={eventsByDate}
        labels={cfg.labels}
        onOpenDay={state.openDay}
        onOpenMonth={state.openMonth}
        today={state.today}
      />
    );
  }
  return (
    <WeekTimeGrid
      {...cfg}
      date={state.date}
      eventsByDate={eventsByDate}
      interactive={Boolean(onEventClick)}
      onNext={state.onNext}
      onPrev={state.onPrev}
      onSelectEvent={onEventClick ? handleSelect : undefined}
      today={state.today}
    />
  );
}

function CalendarBody({
  raw,
  status,
  cfg,
  state,
  eventsByDate,
}: {
  raw: ScheduleCalendarBaseProps;
  status: DataStatus;
  cfg: ViewportConfig;
  state: CalendarState;
  eventsByDate: ReadonlyMap<string, readonly ParsedEvent[]>;
}) {
  const enterX = cfg.reduced || state.slideDir === 0 ? 0 : state.slideDir * 16;
  return (
    <DataState
      emptyState={raw.emptyState}
      error={raw.error}
      errorState={raw.errorState}
      labels={cfg.labels}
      loadingState={raw.loadingState}
      onRetry={raw.onRetry}
      skeletonRows={5}
      status={status}
    >
      <motion.div
        animate={{ opacity: 1, x: 0 }}
        data-slot="schedule-calendar-viewport"
        initial={cfg.reduced ? false : { opacity: 0, x: enterX }}
        key={`${state.view}-${state.date}`}
        transition={cfg.reduced ? { duration: 0 } : { duration: 0.16, ease: "easeOut" }}
      >
        <CalendarViewport
          cfg={cfg}
          eventsByDate={eventsByDate}
          onEventClick={raw.onEventClick}
          state={state}
        />
      </motion.div>
    </DataState>
  );
}

function renderCalendarToolbar(
  cfg: ViewportConfig,
  state: CalendarState,
  formatDate?: ScheduleCalendarBaseProps["formatDate"],
) {
  if (!cfg.bar) return null;
  return (
    <ScheduleCalendarToolbar
      date={state.date}
      days={cfg.days}
      formatDate={formatDate}
      labels={cfg.labels}
      onNext={state.onNext}
      onPrev={state.onPrev}
      onToday={state.onToday}
      onViewChange={state.commitView}
      today={state.today}
      view={state.view}
    />
  );
}

export function ScheduleCalendar<TSource = ScheduleCalendarData>(
  raw: ScheduleCalendarProps<TSource>,
) {
  const adapted = useAdaptedData(raw);
  const events = adapted ?? EMPTY_EVENTS;
  const status = resolveDataStatus(raw.status, adapted === undefined || adapted.length === 0);
  const labels = useMemo(
    () => ({ ...DEFAULT_SCHEDULE_CALENDAR_LABELS, ...raw.labels }),
    [raw.labels],
  );
  const toneColors = useMemo(() => resolveToneColors(raw.palette), [raw.palette]);
  const cfg = resolveViewportConfig(raw, Boolean(useReducedMotion()), toneColors, labels);
  const state = useScheduleCalendarState(raw, events);
  const eventsByDate = useMemo(() => groupEventsByDate(events), [events]);
  const classic = cfg.surface === "classic";
  const toolbar = renderCalendarToolbar(cfg, state, raw.formatDate);

  return (
    <div
      {...stripCalendarProps(raw)}
      aria-busy={status === "loading" || undefined}
      className={cn(scRoot, raw.className)}
      data-slot="schedule-calendar"
      data-status={status}
      data-surface={cfg.surface}
    >
      <div className={scFrame}>
        {classic ? toolbar : null}
        <div className={scInner}>
          {!classic ? toolbar : null}
          <CalendarBody
            cfg={cfg}
            eventsByDate={eventsByDate}
            raw={raw}
            state={state}
            status={status}
          />
        </div>
      </div>
    </div>
  );
}
