// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

import { cn } from "@/lib/utils";
import { cva } from "class-variance-authority";
import { CalendarDays, ChevronLeft, ChevronRight, Clock, MapPin, Plus, Tag, X } from "lucide-react";
import { type ComponentProps, useId, useState } from "react";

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

export interface CalendarEvent {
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

export interface EventCalendarProps extends Omit<ComponentProps<"section">, "defaultValue"> {
  /** 日程事件列表 */
  events: CalendarEvent[];
  /** 受控视图模式 */
  view?: EventCalendarView;
  /** 非受控初始视图（默认 "month"） */
  defaultView?: EventCalendarView;
  /** 视图切换回调 */
  onViewChange?: (view: EventCalendarView) => void;
  /** 受控基准日期 */
  date?: Date;
  /** 非受控初始日期（默认 2026-05-12 或首个事件日期） */
  defaultDate?: Date;
  /** 日期翻页或回到今天时的回调 */
  onDateChange?: (date: Date) => void;
  /** 参照“今天”的日期（用于高亮与跳转，避免 SSR 水合不一致） */
  today?: Date;
  /** 点击日程胶囊时的回调 */
  onEventClick?: (event: CalendarEvent) => void;
  /** 点击新建日程按钮时的回调（提供后显示新建按钮） */
  onCreateEvent?: (date: Date) => void;
  /** 面板密度 */
  size?: "default" | "compact";
  /** 是否在底部展示选中日程的快速详情条（默认 true） */
  showDetailPanel?: boolean;
  /** 自定义标题文案（省略时自动显示当前年月/周次） */
  heading?: string;
}
const CALENDAR_WEEKDAYS = ["周一", "周二", "周三", "周四", "周五", "周六", "周日"] as const;

const EVENT_VIEW_OPTIONS: ReadonlyArray<{ id: EventCalendarView; label: string }> = [
  { id: "month", label: "月" },
  { id: "week", label: "周" },
  { id: "day", label: "日" },
  { id: "agenda", label: "议程" },
];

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

function ecEventCoversDay(event: CalendarEvent, day: Date): boolean {
  const target = ecStartOfDay(day).getTime();
  const start = ecStartOfDay(event.start).getTime();
  const end = ecStartOfDay(event.end ?? event.start).getTime();
  return target >= start && target <= end;
}

function ecSortEvents(events: CalendarEvent[]): CalendarEvent[] {
  // oxlint-disable-next-line unicorn/no-array-sort -- tsconfig lib 目标为 ES2022，克隆后使用 sort 保持兼容
  return [...events].sort((a, b) => {
    const dayDiff = ecStartOfDay(a.start).getTime() - ecStartOfDay(b.start).getTime();
    if (dayDiff !== 0) return dayDiff;
    if (a.allDay && !b.allDay) return -1;
    if (!a.allDay && b.allDay) return 1;
    return a.start.getTime() - b.start.getTime();
  });
}

function ecPadTwo(n: number): string {
  return String(n).padStart(2, "0");
}

function ecFormatTime(date: Date): string {
  return `${ecPadTwo(date.getHours())}:${ecPadTwo(date.getMinutes())}`;
}

function ecFormatTimeRange(event: CalendarEvent): string {
  if (event.allDay) return "全天";
  const startText = ecFormatTime(event.start);
  if (!event.end) return startText;
  return `${startText} – ${ecFormatTime(event.end)}`;
}

function ecFormatHeaderTitle(anchor: Date, view: EventCalendarView): string {
  const y = anchor.getFullYear();
  const m = anchor.getMonth() + 1;
  const d = anchor.getDate();
  if (view === "day") return `${y}年${m}月${d}日`;
  if (view === "week") {
    const days = ecGetWeekDays(anchor);
    const first = days[0];
    const last = days[6];
    if (!first || !last) return `${y}年${m}月`;
    return `${y}年${first.getMonth() + 1}月${first.getDate()}日 – ${last.getMonth() + 1}月${last.getDate()}日`;
  }
  return `${y}年${m}月`;
}

function ecFormatDayBadge(date: Date): string {
  const weekday = CALENDAR_WEEKDAYS[(date.getDay() + 6) % 7] ?? "";
  return `${date.getMonth() + 1}月${date.getDate()}日 ${weekday}`;
}
function DayEventCard({
  ev,
  selected,
  onSelect,
}: {
  ev: CalendarEvent;
  selected: boolean;
  onSelect: (ev: CalendarEvent) => void;
}) {
  return (
    <button
      type="button"
      onClick={() => onSelect(ev)}
      aria-pressed={selected}
      className={cn(
        "relative flex flex-col gap-1 overflow-hidden rounded-xl border px-3.5 py-2.5 pl-4 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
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
          {ecFormatTimeRange(ev)}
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
}: EventCalendarViewProps) {
  const dayEvents = ecSortEvents(events.filter((ev) => ecEventCoversDay(ev, anchorDate)));
  return (
    <div data-slot="event-calendar-day" className="flex flex-col gap-2.5 p-4">
      <div className="flex items-center justify-between text-xs text-muted-foreground">
        <span>{ecFormatDayBadge(anchorDate)}</span>
        <span className="font-mono tabular-nums">{dayEvents.length} 项日程</span>
      </div>
      {dayEvents.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border/80 bg-muted/20 px-4 py-10 text-center text-xs text-muted-foreground">
          当日暂无排期，可点击「新建日程」安排工作室时段。
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          {dayEvents.map((ev) => (
            <DayEventCard
              key={ev.id}
              ev={ev}
              selected={selectedId === ev.id}
              onSelect={onSelectEvent}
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
}: {
  event: CalendarEvent;
  selected: boolean;
  onSelect: (ev: CalendarEvent) => void;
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
        {ecFormatDayBadge(event.start)}
      </span>
      <span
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
        {ecFormatTimeRange(event)}
      </span>
    </button>
  );
}

function EventCalendarAgendaView({
  anchorDate,
  events,
  selectedId,
  onSelectEvent,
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
        本月暂无日程安排。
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
}: {
  activeDate: Date;
  activeView: EventCalendarView;
  todayDate: Date;
  onSetDate: (next: Date) => void;
}) {
  return (
    <div className="ml-1 inline-flex items-center rounded-full border border-border/75 bg-background p-0.5 shadow-2xs">
      <button
        type="button"
        aria-label="上一期"
        onClick={() => onSetDate(ecShiftDate(activeDate, activeView, -1))}
        className="inline-flex size-6 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <ChevronLeft className="size-3.5" aria-hidden="true" />
      </button>
      <button
        type="button"
        onClick={() => onSetDate(todayDate)}
        className="rounded-full px-2 py-0.5 text-xs font-medium text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        今天
      </button>
      <button
        type="button"
        aria-label="下一期"
        onClick={() => onSetDate(ecShiftDate(activeDate, activeView, 1))}
        className="inline-flex size-6 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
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
}: {
  activeView: EventCalendarView;
  activeDate: Date;
  onSetView: (next: EventCalendarView) => void;
  onCreateEvent?: (date: Date) => void;
}) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <fieldset className="m-0 inline-flex items-center rounded-full border border-border/75 bg-background p-0.5 shadow-2xs">
        <legend className="sr-only">切换日程视图</legend>
        {EVENT_VIEW_OPTIONS.map((option) => (
          <button
            key={option.id}
            type="button"
            aria-pressed={option.id === activeView}
            onClick={() => onSetView(option.id)}
            className={cn(
              "rounded-full px-2.5 py-1 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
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
          className="inline-flex items-center gap-1 rounded-full bg-signal px-3 py-1.5 text-xs font-medium text-signal-foreground shadow-2xs transition-colors hover:bg-signal/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <Plus className="size-3.5" aria-hidden="true" />
          新建日程
        </button>
      ) : null}
    </div>
  );
}

function EventCalendarToolbar(props: {
  activeDate: Date;
  activeView: EventCalendarView;
  todayDate: Date;
  heading?: string;
  onSetDate: (next: Date) => void;
  onSetView: (next: EventCalendarView) => void;
  onCreateEvent?: (date: Date) => void;
}) {
  return (
    <header className="flex flex-wrap items-center justify-between gap-2.5 border-b border-border/75 bg-muted/20 px-4 py-3">
      <div className="flex flex-wrap items-center gap-2">
        <span className="inline-flex size-8 items-center justify-center rounded-xl border border-border/70 bg-background text-foreground shadow-2xs">
          <CalendarDays className="size-4" aria-hidden="true" />
        </span>
        <p className="font-mono text-sm font-semibold tracking-tight text-foreground tabular-nums">
          {props.heading ?? ecFormatHeaderTitle(props.activeDate, props.activeView)}
        </p>
        <EventCalendarNavPills
          activeDate={props.activeDate}
          activeView={props.activeView}
          todayDate={props.todayDate}
          onSetDate={props.onSetDate}
        />
      </div>
      <EventCalendarViewSwitch
        activeView={props.activeView}
        activeDate={props.activeDate}
        onSetView={props.onSetView}
        onCreateEvent={props.onCreateEvent}
      />
    </header>
  );
}

function DetailStripMeta({ event }: { event: CalendarEvent }) {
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
          {ecFormatDayBadge(event.start)} · {ecFormatTimeRange(event)}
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
}: {
  event: CalendarEvent;
  onClose: () => void;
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
        <DetailStripMeta event={event} />
      </div>
      <button
        type="button"
        onClick={onClose}
        aria-label="关闭日程详情"
        className="inline-flex size-7 items-center justify-center rounded-full border border-border/70 bg-background text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <X className="size-3.5" aria-hidden="true" />
      </button>
    </div>
  );
}
interface EventCalendarViewProps {
  anchorDate: Date;
  todayDate: Date;
  events: CalendarEvent[];
  selectedId: string | null;
  compact: boolean;
  onSelectEvent: (event: CalendarEvent) => void;
}

interface EventPillProps {
  event: CalendarEvent;
  selected: boolean;
  compact: boolean;
  stacked?: boolean;
  onSelect: (ev: CalendarEvent) => void;
}

function EventPillButton({ event, selected, compact, stacked = false, onSelect }: EventPillProps) {
  const tone = event.tone ?? "signal";
  const timeText = ecFormatTimeRange(event).split(" ")[0];
  const dot = (
    <span
      className={cn("size-1.5 shrink-0 rounded-full", eventDotToneMap[tone])}
      aria-hidden="true"
    />
  );
  return (
    <button
      type="button"
      title={`${event.title} · ${ecFormatTimeRange(event)}`}
      onClick={() => onSelect(event)}
      aria-pressed={selected}
      className={cn(
        "group relative flex w-full overflow-hidden rounded-lg border text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        stacked ? "flex-col gap-0.5 px-2 py-1.5" : "items-center gap-1.5 px-1.5",
        !stacked && (compact ? "py-0.5 text-[11px]" : "py-1 text-xs"),
        eventPillToneMap[tone],
        selected && "ring-1 ring-ring shadow-xs",
      )}
    >
      {stacked ? (
        <>
          <span className="flex items-center gap-1 font-mono text-[10px] text-muted-foreground tabular-nums">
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
  dayEvents: CalendarEvent[];
  selectedId: string | null;
  compact: boolean;
  onSelectEvent: (event: CalendarEvent) => void;
}

function MonthDayCell(p: MonthDayCellProps) {
  const visible = p.dayEvents.slice(0, p.compact ? 2 : 3);
  const overflow = p.dayEvents.length - visible.length;
  const badgeTone = p.isToday
    ? "bg-signal font-semibold text-signal-foreground shadow-xs"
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
          <span className="text-[11px] font-medium text-muted-foreground">+{overflow}</span>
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
          {CALENDAR_WEEKDAYS.map((name) => (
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
            />
          ))}
        </div>
      </div>
    </div>
  );
}

function EventCalendarWeekView(props: EventCalendarViewProps) {
  const weekDays = ecGetWeekDays(props.anchorDate);
  return (
    <div data-slot="event-calendar-week" className="w-full overflow-x-auto">
      <div className="grid min-w-[600px] grid-cols-7 divide-x divide-border/60">
        {weekDays.map((day, idx) => {
          const isToday = ecIsSameDay(day, props.todayDate);
          const dayEvents = ecSortEvents(props.events.filter((ev) => ecEventCoversDay(ev, day)));
          return (
            <div key={day.toISOString()} className="flex min-h-[216px] min-w-0 flex-col">
              <div
                className={cn(
                  "flex flex-col items-center gap-0.5 border-b border-border/70 px-2 py-2.5",
                  isToday ? "bg-signal/10" : "bg-muted/25",
                )}
              >
                <span className="text-[11px] text-muted-foreground">{CALENDAR_WEEKDAYS[idx]}</span>
                <span
                  className={cn(
                    "inline-flex size-7 items-center justify-center rounded-full font-mono text-xs font-semibold tabular-nums",
                    isToday ? "bg-signal text-signal-foreground" : "text-foreground",
                  )}
                >
                  {day.getDate()}
                </span>
              </div>
              <div className="flex min-w-0 flex-1 flex-col gap-1.5 p-1.5">
                {dayEvents.length === 0 ? (
                  <span className="py-4 text-center text-[11px] text-muted-foreground">—</span>
                ) : (
                  dayEvents.map((ev) => (
                    <EventPillButton
                      key={ev.id}
                      event={ev}
                      selected={props.selectedId === ev.id}
                      compact={props.compact}
                      stacked
                      onSelect={props.onSelectEvent}
                    />
                  ))
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
const EC_DEFAULT_DATE = new Date(2026, 4, 12);

function splitEventCalendarProps(props: EventCalendarProps) {
  const {
    events,
    size = "default",
    showDetailPanel = true,
    heading,
    onCreateEvent,
    className,
    "aria-label": ariaLabel,
    view: _v,
    defaultView: _dv,
    onViewChange: _ov,
    date: _d,
    defaultDate: _dd,
    onDateChange: _od,
    today: _t,
    onEventClick: _oe,
    ...rest
  } = props;
  return { events, size, showDetailPanel, heading, onCreateEvent, className, ariaLabel, rest };
}

function useEventCalendarState(props: EventCalendarProps) {
  const initialDate = props.defaultDate ?? props.events[0]?.start ?? EC_DEFAULT_DATE;
  const [internalView, setInternalView] = useState<EventCalendarView>(props.defaultView ?? "month");
  const [internalDate, setInternalDate] = useState<Date>(() => ecStartOfDay(initialDate));
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const activeView = props.view ?? internalView;
  const activeDate = props.date ?? internalDate;
  const todayDate = props.today ?? initialDate;

  const setView = (next: EventCalendarView) => {
    if (props.view === undefined) setInternalView(next);
    props.onViewChange?.(next);
  };
  const setDate = (next: Date) => {
    const normalized = ecStartOfDay(next);
    if (props.date === undefined) setInternalDate(normalized);
    props.onDateChange?.(normalized);
  };
  const onSelectEvent = (event: CalendarEvent) => {
    setSelectedId((prev) => (prev === event.id ? null : event.id));
    props.onEventClick?.(event);
  };
  return {
    activeView,
    activeDate,
    todayDate,
    selectedId,
    setSelectedId,
    setView,
    setDate,
    onSelectEvent,
  };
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

export function EventCalendar(props: EventCalendarProps) {
  const { events, size, showDetailPanel, heading, onCreateEvent, className, ariaLabel, rest } =
    splitEventCalendarProps(props);
  const landmarkId = useId();
  const state = useEventCalendarState(props);
  const selectedEvent = showDetailPanel
    ? (events.find((ev) => ev.id === state.selectedId) ?? null)
    : null;
  const viewProps: EventCalendarViewProps = {
    anchorDate: state.activeDate,
    todayDate: state.todayDate,
    events,
    selectedId: state.selectedId,
    compact: size === "compact",
    onSelectEvent: state.onSelectEvent,
  };

  return (
    <section
      data-slot="event-calendar"
      data-view={state.activeView}
      aria-label={ariaLabel ?? `事件日程表 ${landmarkId}`}
      className={cn(eventCalendarShellVariants({ size }), className)}
      {...rest}
    >
      <EventCalendarToolbar
        activeDate={state.activeDate}
        activeView={state.activeView}
        todayDate={state.todayDate}
        heading={heading}
        onSetDate={state.setDate}
        onSetView={state.setView}
        onCreateEvent={onCreateEvent}
      />
      <EventCalendarActiveBody view={state.activeView} viewProps={viewProps} />
      {selectedEvent ? (
        <EventCalendarDetailStrip event={selectedEvent} onClose={() => state.setSelectedId(null)} />
      ) : null}
    </section>
  );
}
