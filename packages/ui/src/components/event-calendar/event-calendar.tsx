"use client";

/**
 * EventCalendar：月 / 周 / 日 / 议程四视图的日程表。日程由使用者提供（data，可经 adapter 转换），
 * 组件负责视图切换、翻页、选中详情与加载 / 空 / 错误状态；视图、日期与选中日程均支持受控与非受控。
 */
import { cn } from "@matt-ui/utils";
import { useCallback, useMemo, useState } from "react";
import { DataState, resolveDataStatus, useAdaptedData } from "../data-state/index.js";
import { ecStartOfDay } from "./event-calendar-date.js";
import { EventCalendarDetailStrip, EventCalendarToolbar } from "./event-calendar-toolbar.js";
import {
  EventCalendarAgendaView,
  EventCalendarDayView,
  EventCalendarMonthView,
  EventCalendarWeekView,
  type EventCalendarViewProps,
} from "./event-calendar-views.js";
import {
  createDefaultFormatDate,
  DEFAULT_EVENT_CALENDAR_LABELS,
  type EventCalendarText,
} from "./event-calendar.model.js";
import type {
  EventCalendarBaseProps,
  EventCalendarItem,
  EventCalendarProps,
  EventCalendarView,
} from "./event-calendar.types.js";
import { eventCalendarShellVariants } from "./event-calendar.variants.js";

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
