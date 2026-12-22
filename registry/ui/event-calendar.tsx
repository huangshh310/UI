// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * EventCalendar：月 / 周 / 日 / 议程四视图的日程表。日程由使用者提供（data，可经 adapter 转换），
 * 组件负责视图切换、翻页、选中详情与加载 / 空 / 错误状态；视图、日期与选中日程均支持受控与非受控。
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
import { cva } from "class-variance-authority";
import { CalendarDays, ChevronLeft, ChevronRight, Clock, MapPin, Plus, Tag, X } from "lucide-react";
import { type ComponentProps, type ReactNode, useCallback, useMemo, useState } from "react";

export const eventCalendarShellVariants = cva(
  [
    "relative flex flex-col overflow-hidden rounded-2xl border border-border/80",
    "bg-card text-card-foreground shadow-[0_14px_34px_-22px_rgba(15,23,42,0.22),inset_0_1px_0_rgba(255,255,255,0.65)]",
    "dark:shadow-[0_18px_40px_-24px_rgba(0,0,0,0.65),inset_0_1px_0_rgba(255,255,255,0.06)]",
  ].join(" "),
  {
    variants: {
      size: {
        default: "text-sm",
        compact: "text-xs",
      },
    },
    defaultVariants: {
      size: "default",
    },
  },
);

export const eventPillToneMap: Record<EventCalendarTone, string> = {
  signal:
    "border-signal/25 bg-signal/10 hover:bg-signal/16 text-foreground dark:border-signal/35 dark:bg-signal/20 dark:hover:bg-signal/28",
  info: "border-info/25 bg-info/10 hover:bg-info/16 text-foreground dark:border-info/35 dark:bg-info/20 dark:hover:bg-info/28",
  success:
    "border-success/25 bg-success/10 hover:bg-success/16 text-foreground dark:border-success/35 dark:bg-success/20 dark:hover:bg-success/28",
  warning:
    "border-warning/30 bg-warning/12 hover:bg-warning/18 text-foreground dark:border-warning/35 dark:bg-warning/20 dark:hover:bg-warning/28",
  destructive:
    "border-destructive/25 bg-destructive/10 hover:bg-destructive/16 text-foreground dark:border-destructive/35 dark:bg-destructive/20 dark:hover:bg-destructive/28",
};

export const eventDotToneMap: Record<EventCalendarTone, string> = {
  signal: "bg-signal",
  info: "bg-info",
  success: "bg-success",
  warning: "bg-warning",
  destructive: "bg-destructive",
};
export type EventCalendarView = "month" | "week" | "day" | "agenda";

export type EventCalendarTone = "signal" | "info" | "success" | "warning" | "destructive";

/** 日期格式：month 年月标题、day 完整日期、short 月日、badge 月日加星期、time 时刻 */
export type EventCalendarDateFormat = "month" | "day" | "short" | "badge" | "time";

/** 一条日程 */
export interface EventCalendarItem {
  /** 唯一标识 */
  id: string;
  /** 日程标题 */
  title: string;
  /** 开始时间 */
  start: Date;
  /** 结束时间（省略时默认与开始时间同日） */
  end?: Date;
  /** 是否为全天日程 */
  allDay?: boolean;
  /** 色调标识 */
  tone?: EventCalendarTone;
  /** 地点或房间 */
  location?: string;
  /** 分类标签 */
  category?: string;
  /** 详细说明 */
  description?: string;
}

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface EventCalendarLabels extends DataStateLabels {
  /** 日历区域的可访问名称 */
  region: string;
  /** 回到今天按钮 */
  today: string;
  /** 上一期按钮的可访问名称 */
  previous: string;
  /** 下一期按钮的可访问名称 */
  next: string;
  /** 视图切换分组的说明 */
  viewGroup: string;
  /** 各视图按钮文字 */
  viewMonth: string;
  viewWeek: string;
  viewDay: string;
  viewAgenda: string;
  /** 新建日程按钮 */
  createEvent: string;
  /** 关闭详情按钮的可访问名称 */
  closeDetail: string;
  /** 全天日程的时间文案 */
  allDay: string;
  /** 周一至周日的星期名称 */
  weekdays: readonly [string, string, string, string, string, string, string];
  /** 日视图的日程计数 */
  dayCount: (count: number) => string;
  /** 日视图当日无日程 */
  dayEmpty: string;
  /** 议程视图当月无日程 */
  agendaEmpty: string;
  /** 月视图单元格溢出计数的可访问名称 */
  more: (count: number) => string;
}

export interface EventCalendarBaseProps
  extends Omit<ComponentProps<"article">, "defaultValue" | "children">, DataStatusProps {
  /** 受控视图模式 */
  view?: EventCalendarView;
  /** 非受控初始视图（默认 "month"） */
  defaultView?: EventCalendarView;
  /** 视图切换回调 */
  onViewChange?: (view: EventCalendarView) => void;
  /** 受控基准日期 */
  date?: Date;
  /** 非受控初始日期（默认 today） */
  defaultDate?: Date;
  /** 日期翻页或回到今天时的回调 */
  onDateChange?: (date: Date) => void;
  /** 参照「今天」的日期，用于高亮与回到今天；省略时取当前时间（SSR 场景建议显式传入避免水合差异） */
  today?: Date;
  /** 受控的选中日程 id；null 表示未选中 */
  selectedEventId?: string | null;
  /** 非受控的初始选中日程 id */
  defaultSelectedEventId?: string | null;
  /** 选中日程变化时触发；再次点击已选日程或关闭详情时为 null */
  onSelectedEventChange?: (id: string | null) => void;
  /** 点击日程时的回调 */
  onEventClick?: (event: EventCalendarItem) => void;
  /** 点击新建日程按钮时的回调（提供后显示新建按钮），回传当前基准日期 */
  onCreateEvent?: (date: Date) => void;
  /** 面板密度 */
  size?: "default" | "compact";
  /** 是否在底部展示选中日程的快速详情条（默认 true） */
  showDetailPanel?: boolean;
  /** 自定义标题（省略时按视图显示当前年月、周次或日期） */
  heading?: ReactNode;
  /** 覆盖日期与时刻格式化；默认实现不依赖运行环境地区 */
  formatDate?: (date: Date, format: EventCalendarDateFormat) => string;
  /** 覆盖组件内部文案 */
  labels?: Partial<EventCalendarLabels>;
}

export type EventCalendarProps<TSource = EventCalendarItem[]> = EventCalendarBaseProps &
  DataSourceProps<EventCalendarItem[], TSource>;
function ecStartOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function ecIsSameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

function ecAddDays(date: Date, delta: number): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + delta);
}

function ecAddMonths(date: Date, delta: number): Date {
  return new Date(date.getFullYear(), date.getMonth() + delta, 1);
}

function ecShiftDate(date: Date, view: EventCalendarView, step: -1 | 1): Date {
  if (view === "month" || view === "agenda") return ecAddMonths(date, step);
  if (view === "week") return ecAddDays(date, step * 7);
  return ecAddDays(date, step);
}

/** 返回以周一为首日的 6 周（42 格）月视图日期网格 */
function ecGetMonthGridDays(anchor: Date): Date[] {
  const first = new Date(anchor.getFullYear(), anchor.getMonth(), 1);
  const mondayIndex = (first.getDay() + 6) % 7;
  const gridStart = ecAddDays(first, -mondayIndex);
  return Array.from({ length: 42 }, (_, idx) => ecAddDays(gridStart, idx));
}

/** 返回锚点日期所在自然周（周一至周日）的 7 天 */
function ecGetWeekDays(anchor: Date): Date[] {
  const mondayIndex = (anchor.getDay() + 6) % 7;
  const monday = ecAddDays(ecStartOfDay(anchor), -mondayIndex);
  return Array.from({ length: 7 }, (_, idx) => ecAddDays(monday, idx));
}

function ecEventCoversDay(event: EventCalendarItem, day: Date): boolean {
  const target = ecStartOfDay(day).getTime();
  const start = ecStartOfDay(event.start).getTime();
  const end = ecStartOfDay(event.end ?? event.start).getTime();
  return target >= start && target <= end;
}

function ecSortEvents(events: EventCalendarItem[]): EventCalendarItem[] {
  // oxlint-disable-next-line unicorn/no-array-sort -- tsconfig lib 目标为 ES2022，克隆后使用 sort 保持兼容
  return [...events].sort((a, b) => {
    const dayDiff = ecStartOfDay(a.start).getTime() - ecStartOfDay(b.start).getTime();
    if (dayDiff !== 0) return dayDiff;
    if (a.allDay && !b.allDay) return -1;
    if (!a.allDay && b.allDay) return 1;
    return a.start.getTime() - b.start.getTime();
  });
}

function ecFormatHeaderTitle(
  anchor: Date,
  view: EventCalendarView,
  formatDate: (date: Date, format: "month" | "day" | "short") => string,
): string {
  if (view === "day") return formatDate(anchor, "day");
  if (view === "week") {
    const days = ecGetWeekDays(anchor);
    const first = days[0];
    const last = days[6];
    if (!first || !last) return formatDate(anchor, "month");
    return `${formatDate(first, "day")} – ${formatDate(last, "short")}`;
  }
  return formatDate(anchor, "month");
}
function DayEventCard({
  ev,
  selected,
  onSelect,
  text,
}: {
  ev: EventCalendarItem;
  selected: boolean;
  onSelect: (ev: EventCalendarItem) => void;
  text: EventCalendarText;
}) {
  return (
    <button
      type="button"
      onClick={() => onSelect(ev)}
      aria-pressed={selected}
      className={cn(
        "relative flex flex-col gap-1 overflow-hidden rounded-xl border px-3.5 py-2.5 pl-4 text-left transition-colors focus-visible:outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
        eventPillToneMap[ev.tone ?? "signal"],
        selected && "ring-1 ring-ring shadow-xs",
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute inset-y-2 left-0 w-[3px] rounded-r-full",
          eventDotToneMap[ev.tone ?? "signal"],
        )}
      />
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-semibold text-foreground">{ev.title}</span>
        <span className="font-mono text-xs text-muted-foreground tabular-nums">
          {ecFormatTimeRange(ev, text)}
        </span>
      </div>
      {ev.location || ev.description ? (
        <p className="text-xs text-muted-foreground">
          {[ev.location, ev.description].filter(Boolean).join(" · ")}
        </p>
      ) : null}
    </button>
  );
}

function EventCalendarDayView({
  anchorDate,
  events,
  selectedId,
  onSelectEvent,
  text,
}: EventCalendarViewProps) {
  const dayEvents = ecSortEvents(events.filter((ev) => ecEventCoversDay(ev, anchorDate)));
  return (
    <div data-slot="event-calendar-day" className="flex flex-col gap-2.5 p-4">
      <div className="flex items-center justify-between text-xs text-muted-foreground">
        <span>{text.formatDate(anchorDate, "badge")}</span>
        <span className="font-mono tabular-nums">{text.labels.dayCount(dayEvents.length)}</span>
      </div>
      {dayEvents.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border/80 bg-muted/20 px-4 py-10 text-center text-xs text-muted-foreground">
          {text.labels.dayEmpty}
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          {dayEvents.map((ev) => (
            <DayEventCard
              key={ev.id}
              ev={ev}
              selected={selectedId === ev.id}
              onSelect={onSelectEvent}
              text={text}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function AgendaEventRow({
  event,
  selected,
  onSelect,
  text,
}: {
  event: EventCalendarItem;
  selected: boolean;
  onSelect: (ev: EventCalendarItem) => void;
  text: EventCalendarText;
}) {
  return (
    <button
      type="button"
      onClick={() => onSelect(event)}
      aria-pressed={selected}
      className={cn(
        "flex w-full flex-wrap items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-muted/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring",
        selected && "bg-muted/55",
      )}
    >
      <span className="w-24 shrink-0 font-mono text-xs text-muted-foreground tabular-nums">
        {text.formatDate(event.start, "badge")}
      </span>
      <span
        aria-hidden="true"
        className={cn("size-2 shrink-0 rounded-full", eventDotToneMap[event.tone ?? "signal"])}
      />
      <span className="min-w-0 flex-1 truncate font-medium text-foreground">{event.title}</span>
      {event.location ? (
        <span className="hidden items-center gap-1 text-xs text-muted-foreground sm:inline-flex">
          <MapPin className="size-3" aria-hidden="true" />
          {event.location}
        </span>
      ) : null}
      <span className="shrink-0 rounded-full border border-border/70 bg-background px-2 py-0.5 font-mono text-[11px] text-foreground tabular-nums">
        {ecFormatTimeRange(event, text)}
      </span>
    </button>
  );
}

function EventCalendarAgendaView({
  anchorDate,
  events,
  selectedId,
  onSelectEvent,
  text,
}: EventCalendarViewProps) {
  const monthEvents = ecSortEvents(
    events.filter(
      (ev) =>
        ev.start.getFullYear() === anchorDate.getFullYear() &&
        ev.start.getMonth() === anchorDate.getMonth(),
    ),
  );
  if (monthEvents.length === 0) {
    return (
      <div
        data-slot="event-calendar-agenda"
        className="px-4 py-10 text-center text-xs text-muted-foreground"
      >
        {text.labels.agendaEmpty}
      </div>
    );
  }
  return (
    <div data-slot="event-calendar-agenda" className="divide-y divide-border/60">
      {monthEvents.map((ev) => (
        <AgendaEventRow
          key={ev.id}
          event={ev}
          selected={selectedId === ev.id}
          onSelect={onSelectEvent}
          text={text}
        />
      ))}
    </div>
  );
}
function EventCalendarNavPills({
  activeDate,
  activeView,
  todayDate,
  onSetDate,
  text,
}: {
  activeDate: Date;
  activeView: EventCalendarView;
  todayDate: Date;
  onSetDate: (next: Date) => void;
  text: EventCalendarText;
}) {
  return (
    <div
      data-slot="event-calendar-nav"
      className="ml-1 inline-flex items-center rounded-full border border-border/75 bg-background p-0.5 shadow-2xs"
    >
      <button
        type="button"
        aria-label={text.labels.previous}
        onClick={() => onSetDate(ecShiftDate(activeDate, activeView, -1))}
        className="inline-flex size-6 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        <ChevronLeft className="size-3.5" aria-hidden="true" />
      </button>
      <button
        type="button"
        onClick={() => onSetDate(todayDate)}
        className="rounded-full px-2 py-0.5 text-xs font-medium text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        {text.labels.today}
      </button>
      <button
        type="button"
        aria-label={text.labels.next}
        onClick={() => onSetDate(ecShiftDate(activeDate, activeView, 1))}
        className="inline-flex size-6 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        <ChevronRight className="size-3.5" aria-hidden="true" />
      </button>
    </div>
  );
}

function EventCalendarViewSwitch({
  activeView,
  activeDate,
  onSetView,
  onCreateEvent,
  text,
}: {
  activeView: EventCalendarView;
  activeDate: Date;
  onSetView: (next: EventCalendarView) => void;
  onCreateEvent?: (date: Date) => void;
  text: EventCalendarText;
}) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <fieldset className="m-0 inline-flex items-center rounded-full border border-border/75 bg-background p-0.5 shadow-2xs">
        <legend className="sr-only">{text.labels.viewGroup}</legend>
        {ecViewOptions(text.labels).map((option) => (
          <button
            key={option.id}
            type="button"
            aria-pressed={option.id === activeView}
            onClick={() => onSetView(option.id)}
            className={cn(
              "rounded-full px-2.5 py-1 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
              option.id === activeView
                ? "bg-foreground text-background shadow-2xs"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            {option.label}
          </button>
        ))}
      </fieldset>
      {onCreateEvent ? (
        <button
          type="button"
          onClick={() => onCreateEvent(activeDate)}
          className="inline-flex items-center gap-1 rounded-full bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground shadow-2xs transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          <Plus className="size-3.5" aria-hidden="true" />
          {text.labels.createEvent}
        </button>
      ) : null}
    </div>
  );
}

function EventCalendarToolbar(props: {
  activeDate: Date;
  activeView: EventCalendarView;
  todayDate: Date;
  heading?: ReactNode;
  onSetDate: (next: Date) => void;
  onSetView: (next: EventCalendarView) => void;
  onCreateEvent?: (date: Date) => void;
  text: EventCalendarText;
}) {
  return (
    <header
      data-slot="event-calendar-toolbar"
      className="flex flex-wrap items-center justify-between gap-2.5 border-b border-border/75 bg-muted/20 px-4 py-3"
    >
      <div className="flex flex-wrap items-center gap-2">
        <span className="inline-flex size-8 items-center justify-center rounded-xl border border-border/70 bg-background text-foreground shadow-2xs">
          <CalendarDays className="size-4" aria-hidden="true" />
        </span>
        <p className="font-mono text-sm font-semibold tracking-tight text-foreground tabular-nums">
          {props.heading ??
            ecFormatHeaderTitle(props.activeDate, props.activeView, props.text.formatDate)}
        </p>
        <EventCalendarNavPills
          activeDate={props.activeDate}
          activeView={props.activeView}
          todayDate={props.todayDate}
          onSetDate={props.onSetDate}
          text={props.text}
        />
      </div>
      <EventCalendarViewSwitch
        activeView={props.activeView}
        activeDate={props.activeDate}
        onSetView={props.onSetView}
        onCreateEvent={props.onCreateEvent}
        text={props.text}
      />
    </header>
  );
}

function DetailStripMeta({ event, text }: { event: EventCalendarItem; text: EventCalendarText }) {
  return (
    <div className="min-w-0 space-y-1">
      <div className="flex flex-wrap items-center gap-2">
        <span className="font-semibold text-foreground">{event.title}</span>
        {event.category ? (
          <span className="inline-flex items-center gap-1 rounded-full border border-border/70 bg-background px-2 py-0.5 text-[11px] text-muted-foreground">
            <Tag className="size-3" aria-hidden="true" />
            {event.category}
          </span>
        ) : null}
      </div>
      <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
        <span className="inline-flex items-center gap-1 font-mono tabular-nums">
          <Clock className="size-3.5" aria-hidden="true" />
          {text.formatDate(event.start, "badge")} · {ecFormatTimeRange(event, text)}
        </span>
        {event.location ? (
          <span className="inline-flex items-center gap-1">
            <MapPin className="size-3.5" aria-hidden="true" />
            {event.location}
          </span>
        ) : null}
      </div>
      {event.description ? (
        <p className="text-xs leading-relaxed text-muted-foreground">{event.description}</p>
      ) : null}
    </div>
  );
}

function EventCalendarDetailStrip({
  event,
  onClose,
  text,
}: {
  event: EventCalendarItem;
  onClose: () => void;
  text: EventCalendarText;
}) {
  return (
    <div
      data-slot="event-calendar-detail"
      className="flex flex-wrap items-start justify-between gap-3 border-t border-border/75 bg-muted/30 px-4 py-3"
    >
      <div className="flex min-w-0 flex-1 items-start gap-2.5">
        <span
          className={cn(
            "mt-1.5 size-2.5 shrink-0 rounded-full",
            eventDotToneMap[event.tone ?? "signal"],
          )}
          aria-hidden="true"
        />
        <DetailStripMeta event={event} text={text} />
      </div>
      <button
        type="button"
        onClick={onClose}
        aria-label={text.labels.closeDetail}
        className="inline-flex size-7 items-center justify-center rounded-full border border-border/70 bg-background text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        <X className="size-3.5" aria-hidden="true" />
      </button>
    </div>
  );
}
interface EventCalendarViewProps {
  anchorDate: Date;
  todayDate: Date;
  events: EventCalendarItem[];
  selectedId: string | null;
  compact: boolean;
  onSelectEvent: (event: EventCalendarItem) => void;
  text: EventCalendarText;
}

interface EventPillProps {
  event: EventCalendarItem;
  selected: boolean;
  compact: boolean;
  stacked?: boolean;
  onSelect: (ev: EventCalendarItem) => void;
  text: EventCalendarText;
}

function EventPillButton({
  event,
  selected,
  compact,
  stacked = false,
  onSelect,
  text,
}: EventPillProps) {
  const tone = event.tone ?? "signal";
  const range = ecFormatTimeRange(event, text);
  const timeText = event.allDay ? text.labels.allDay : text.formatDate(event.start, "time");
  const dot = (
    <span
      className={cn("size-1.5 shrink-0 rounded-full", eventDotToneMap[tone])}
      aria-hidden="true"
    />
  );
  return (
    <button
      type="button"
      title={`${event.title} · ${range}`}
      onClick={() => onSelect(event)}
      aria-pressed={selected}
      className={cn(
        "group relative flex w-full overflow-hidden rounded-lg border text-left transition-colors focus-visible:outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
        stacked ? "flex-col gap-0.5 px-2 py-1.5" : "items-center gap-1.5 px-1.5",
        !stacked && (compact ? "py-0.5 text-[11px]" : "py-1 text-xs"),
        eventPillToneMap[tone],
        selected && "ring-1 ring-ring shadow-xs",
      )}
    >
      {stacked ? (
        <>
          <span className="flex items-center gap-1 font-mono text-[10px] text-foreground/80 tabular-nums">
            {dot}
            {timeText}
          </span>
          <span className="line-clamp-2 text-xs font-medium leading-snug text-foreground">
            {event.title}
          </span>
        </>
      ) : (
        <>
          {dot}
          <span className="min-w-0 flex-1 truncate font-medium text-foreground">{event.title}</span>
        </>
      )}
    </button>
  );
}

interface MonthDayCellProps {
  day: Date;
  inMonth: boolean;
  isToday: boolean;
  dayEvents: EventCalendarItem[];
  selectedId: string | null;
  compact: boolean;
  onSelectEvent: (event: EventCalendarItem) => void;
  text: EventCalendarText;
}

function MonthDayCell(p: MonthDayCellProps) {
  const visible = p.dayEvents.slice(0, p.compact ? 2 : 3);
  const overflow = p.dayEvents.length - visible.length;
  const badgeTone = p.isToday
    ? "bg-primary font-semibold text-primary-foreground shadow-xs"
    : p.inMonth
      ? "font-medium text-foreground"
      : "text-muted-foreground";
  return (
    <div
      data-outside={!p.inMonth || undefined}
      className={cn(
        "flex min-w-0 flex-col gap-1 p-1.5 transition-colors",
        p.compact ? "min-h-[68px]" : "min-h-[88px]",
        !p.inMonth && "bg-muted/25 text-muted-foreground",
      )}
    >
      <div className="flex items-center justify-between">
        <span
          className={cn(
            "inline-flex size-6 items-center justify-center rounded-full font-mono text-xs tabular-nums",
            badgeTone,
          )}
        >
          {p.day.getDate()}
        </span>
        {overflow > 0 ? (
          <span className="text-[11px] font-medium text-muted-foreground">
            <span aria-hidden="true">+{overflow}</span>
            <span className="sr-only">{p.text.labels.more(overflow)}</span>
          </span>
        ) : null}
      </div>
      <div className="flex min-w-0 flex-col gap-1">
        {visible.map((ev) => (
          <EventPillButton
            key={ev.id}
            event={ev}
            selected={p.selectedId === ev.id}
            compact={p.compact}
            onSelect={p.onSelectEvent}
            text={p.text}
          />
        ))}
      </div>
    </div>
  );
}

function EventCalendarMonthView(props: EventCalendarViewProps) {
  const days = ecGetMonthGridDays(props.anchorDate);
  return (
    <div data-slot="event-calendar-month" className="w-full overflow-x-auto">
      <div className="min-w-[540px]">
        <div className="grid grid-cols-7 border-b border-border/70 bg-muted/35">
          {props.text.labels.weekdays.map((name) => (
            <div
              key={name}
              className="px-2 py-2 text-center text-xs font-medium text-muted-foreground"
            >
              {name}
            </div>
          ))}
        </div>
        <div className="grid grid-cols-7 divide-x divide-y divide-border/60">
          {days.map((day) => (
            <MonthDayCell
              key={day.toISOString()}
              day={day}
              inMonth={day.getMonth() === props.anchorDate.getMonth()}
              isToday={ecIsSameDay(day, props.todayDate)}
              dayEvents={ecSortEvents(props.events.filter((ev) => ecEventCoversDay(ev, day)))}
              selectedId={props.selectedId}
              compact={props.compact}
              onSelectEvent={props.onSelectEvent}
              text={props.text}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

interface WeekDayColumnProps {
  day: Date;
  weekdayLabel?: string;
  isToday: boolean;
  dayEvents: EventCalendarItem[];
  selectedId: string | null;
  compact: boolean;
  onSelectEvent: (event: EventCalendarItem) => void;
  text: EventCalendarText;
}

function WeekDayColumn(p: WeekDayColumnProps) {
  return (
    <div className="flex min-h-[216px] min-w-0 flex-col">
      <div
        className={cn(
          "flex flex-col items-center gap-0.5 border-b border-border/70 px-2 py-2.5",
          p.isToday ? "bg-secondary/75 dark:bg-white/[0.04]" : "bg-muted/25",
        )}
      >
        <span className="text-[11px] text-muted-foreground">{p.weekdayLabel}</span>
        <span
          className={cn(
            "inline-flex size-7 items-center justify-center rounded-full font-mono text-xs font-semibold tabular-nums",
            p.isToday ? "bg-primary text-primary-foreground" : "text-foreground",
          )}
        >
          {p.day.getDate()}
        </span>
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-1.5 p-1.5">
        {p.dayEvents.length === 0 ? (
          <span className="py-4 text-center text-[11px] text-muted-foreground">—</span>
        ) : (
          p.dayEvents.map((ev) => (
            <EventPillButton
              key={ev.id}
              event={ev}
              selected={p.selectedId === ev.id}
              compact={p.compact}
              stacked
              onSelect={p.onSelectEvent}
              text={p.text}
            />
          ))
        )}
      </div>
    </div>
  );
}

function EventCalendarWeekView(props: EventCalendarViewProps) {
  const weekDays = ecGetWeekDays(props.anchorDate);
  return (
    <div data-slot="event-calendar-week" className="w-full overflow-x-auto">
      <div className="grid min-w-[600px] grid-cols-7 divide-x divide-border/60">
        {weekDays.map((day, idx) => (
          <WeekDayColumn
            key={day.toISOString()}
            day={day}
            weekdayLabel={props.text.labels.weekdays[idx]}
            isToday={ecIsSameDay(day, props.todayDate)}
            dayEvents={ecSortEvents(props.events.filter((ev) => ecEventCoversDay(ev, day)))}
            selectedId={props.selectedId}
            compact={props.compact}
            onSelectEvent={props.onSelectEvent}
            text={props.text}
          />
        ))}
      </div>
    </div>
  );
}
export const DEFAULT_EVENT_CALENDAR_LABELS: EventCalendarLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  empty: "暂无日程",
  region: "事件日程表",
  today: "今天",
  previous: "上一期",
  next: "下一期",
  viewGroup: "切换日程视图",
  viewMonth: "月",
  viewWeek: "周",
  viewDay: "日",
  viewAgenda: "议程",
  createEvent: "新建日程",
  closeDetail: "关闭日程详情",
  allDay: "全天",
  weekdays: ["周一", "周二", "周三", "周四", "周五", "周六", "周日"],
  dayCount: (count) => `${count} 项日程`,
  dayEmpty: "当日暂无排期。",
  agendaEmpty: "本月暂无日程安排。",
  more: (count) => `还有 ${count} 项日程`,
};

/** 渲染层共用的文案与格式化函数 */
interface EventCalendarText {
  labels: EventCalendarLabels;
  formatDate: (date: Date, format: EventCalendarDateFormat) => string;
}

const padTwo = (n: number): string => String(n).padStart(2, "0");

/** 周一为 0 的星期序号 */
const ecWeekdayIndex = (date: Date): number => (date.getDay() + 6) % 7;

/** 默认日期格式：与运行环境地区无关的固定中文样式 */
const createDefaultFormatDate =
  (weekdays: EventCalendarLabels["weekdays"]) =>
  (date: Date, format: EventCalendarDateFormat): string => {
    const y = date.getFullYear();
    const m = date.getMonth() + 1;
    const d = date.getDate();
    switch (format) {
      case "month":
        return `${y}年${m}月`;
      case "day":
        return `${y}年${m}月${d}日`;
      case "short":
        return `${m}月${d}日`;
      case "badge":
        return `${m}月${d}日 ${weekdays[ecWeekdayIndex(date)] ?? ""}`;
      default:
        return `${padTwo(date.getHours())}:${padTwo(date.getMinutes())}`;
    }
  };

const ecViewOptions = (
  labels: EventCalendarLabels,
): ReadonlyArray<{ id: EventCalendarView; label: string }> => [
  { id: "month", label: labels.viewMonth },
  { id: "week", label: labels.viewWeek },
  { id: "day", label: labels.viewDay },
  { id: "agenda", label: labels.viewAgenda },
];

function ecFormatTimeRange(event: EventCalendarItem, text: EventCalendarText): string {
  if (event.allDay) return text.labels.allDay;
  const startText = text.formatDate(event.start, "time");
  if (!event.end) return startText;
  return `${startText} – ${text.formatDate(event.end, "time")}`;
}
const EMPTY_EVENTS: EventCalendarItem[] = [];

/** 受控/非受控通用状态：controlled 为 undefined 时走内部状态 */
const useControllable = <T,>(
  controlled: T | undefined,
  initial: T,
  onChange?: (next: T) => void,
): [T, (next: T) => void] => {
  const [inner, setInner] = useState(initial);
  const set = useCallback(
    (next: T) => {
      if (controlled === undefined) setInner(next);
      onChange?.(next);
    },
    [controlled, onChange],
  );
  return [controlled === undefined ? inner : controlled, set];
};

/** 去掉组件自身的属性，剩余原生属性透传到根节点 */
function nativeSectionProps<TSource>(props: EventCalendarProps<TSource>) {
  const {
    data: _data,
    adapter: _adapter,
    status: _status,
    error: _error,
    onRetry: _onRetry,
    loadingState: _loadingState,
    emptyState: _emptyState,
    errorState: _errorState,
    view: _view,
    defaultView: _defaultView,
    onViewChange: _onViewChange,
    date: _date,
    defaultDate: _defaultDate,
    onDateChange: _onDateChange,
    today: _today,
    selectedEventId: _selectedEventId,
    defaultSelectedEventId: _defaultSelectedEventId,
    onSelectedEventChange: _onSelectedEventChange,
    onEventClick: _onEventClick,
    onCreateEvent: _onCreateEvent,
    size: _size,
    showDetailPanel: _showDetailPanel,
    heading: _heading,
    formatDate: _formatDate,
    labels: _labels,
    className: _className,
    ...rest
  } = props;
  return rest;
}

function useEventCalendarState(props: EventCalendarBaseProps) {
  const [now] = useState(() => new Date());
  const todayDate = ecStartOfDay(props.today ?? now);
  const [view, setView] = useControllable<EventCalendarView>(
    props.view,
    props.defaultView ?? "month",
    props.onViewChange,
  );
  const [date, setRawDate] = useControllable<Date>(
    props.date,
    ecStartOfDay(props.defaultDate ?? todayDate),
    props.onDateChange,
  );
  const [selectedId, setSelectedId] = useControllable<string | null>(
    props.selectedEventId,
    props.defaultSelectedEventId ?? null,
    props.onSelectedEventChange,
  );
  const onSelectEvent = (event: EventCalendarItem) => {
    setSelectedId(selectedId === event.id ? null : event.id);
    props.onEventClick?.(event);
  };
  const setDate = (next: Date) => setRawDate(ecStartOfDay(next));
  return { view, date, todayDate, selectedId, setSelectedId, setView, setDate, onSelectEvent };
}

function useCalendarText(props: EventCalendarBaseProps): EventCalendarText {
  const { labels: labelsProp, formatDate } = props;
  return useMemo(() => {
    const labels = { ...DEFAULT_EVENT_CALENDAR_LABELS, ...labelsProp };
    return { labels, formatDate: formatDate ?? createDefaultFormatDate(labels.weekdays) };
  }, [labelsProp, formatDate]);
}

function EventCalendarActiveBody({
  view,
  viewProps,
}: {
  view: EventCalendarView;
  viewProps: EventCalendarViewProps;
}) {
  if (view === "week") return <EventCalendarWeekView {...viewProps} />;
  if (view === "day") return <EventCalendarDayView {...viewProps} />;
  if (view === "agenda") return <EventCalendarAgendaView {...viewProps} />;
  return <EventCalendarMonthView {...viewProps} />;
}

function resolveSelectedEvent(
  events: EventCalendarItem[],
  selectedId: string | null,
  showDetailPanel: boolean | undefined,
  status: ReturnType<typeof resolveDataStatus>,
) {
  if (showDetailPanel === false || status !== "success") return null;
  return events.find((ev) => ev.id === selectedId) ?? null;
}

interface EventCalendarContentProps<TSource> {
  props: EventCalendarProps<TSource>;
  status: ReturnType<typeof resolveDataStatus>;
  events: EventCalendarItem[];
  size: "default" | "compact";
  text: EventCalendarText;
  state: ReturnType<typeof useEventCalendarState>;
}

function EventCalendarContent<TSource>({
  props,
  status,
  events,
  size,
  text,
  state,
}: EventCalendarContentProps<TSource>) {
  const selectedEvent = resolveSelectedEvent(
    events,
    state.selectedId,
    props.showDetailPanel,
    status,
  );
  const viewProps: EventCalendarViewProps = {
    anchorDate: state.date,
    todayDate: state.todayDate,
    events,
    selectedId: state.selectedId,
    compact: size === "compact",
    onSelectEvent: state.onSelectEvent,
    text,
  };
  return (
    <>
      <DataState
        status={status}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={text.labels}
        skeletonRows={6}
        className="m-4 w-auto"
      >
        <EventCalendarActiveBody view={state.view} viewProps={viewProps} />
      </DataState>
      {selectedEvent ? (
        <EventCalendarDetailStrip
          event={selectedEvent}
          onClose={() => state.setSelectedId(null)}
          text={text}
        />
      ) : null}
    </>
  );
}

export function EventCalendar<TSource = EventCalendarItem[]>(props: EventCalendarProps<TSource>) {
  const events = useAdaptedData(props) ?? EMPTY_EVENTS;
  const status = resolveDataStatus(props.status, events.length === 0);
  const size = props.size ?? "default";
  const text = useCalendarText(props);
  const state = useEventCalendarState(props);

  return (
    <article
      data-slot="event-calendar"
      data-view={state.view}
      data-status={status}
      aria-label={text.labels.region}
      aria-busy={status === "loading" || undefined}
      className={cn(eventCalendarShellVariants({ size }), props.className)}
      {...nativeSectionProps(props)}
    >
      <EventCalendarToolbar
        activeDate={state.date}
        activeView={state.view}
        todayDate={state.todayDate}
        heading={props.heading}
        onSetDate={state.setDate}
        onSetView={state.setView}
        onCreateEvent={props.onCreateEvent}
        text={text}
      />
      <EventCalendarContent
        props={props}
        status={status}
        events={events}
        size={size}
        text={text}
        state={state}
      />
    </article>
  );
}
