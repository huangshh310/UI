"use client";

import { cn } from "@matt-ui/utils";
import { useMemo, useState } from "react";
import { AppShell } from "../app-shell-inset/index.js";
import { DataState, resolveDataStatus, useAdaptedData } from "@matt-ui/ui/data-state";
import {
  DEFAULT_SCHEDULE_LABELS,
  formatSchedulePeriodLabel,
  groupScheduleMeetingsByDate,
  isScheduleDataEmpty,
  resolveUpcomingMeetings,
  shiftScheduleAnchor,
  stripScheduleScreenProps,
  useScheduleControlledState,
} from "./schedule-screen.a-model.js";
import { ScheduleUpcomingHeader } from "./schedule-screen.b-upcoming.js";
import { ScheduleCalendarToolbar } from "./schedule-screen.c-toolbar.js";
import { ScheduleCalendarViews } from "./schedule-screen.d-month-year.js";
import { ScheduleDetailDrawer } from "./schedule-screen.e-detail.js";
import type {
  ScheduleMeeting,
  ScheduleNavDirection,
  ScheduleScreenData,
  ScheduleScreenLabels,
  ScheduleScreenProps,
  ScheduleViewMode,
} from "./schedule-screen.types.js";
import { scheduleRootVariants, scheduleScrollAreaClass } from "./schedule-screen.variants.js";

const mergeScheduleLabels = (custom?: Partial<ScheduleScreenLabels>): ScheduleScreenLabels => ({
  ...DEFAULT_SCHEDULE_LABELS,
  ...custom,
  viewLabels: { ...DEFAULT_SCHEDULE_LABELS.viewLabels, ...custom?.viewLabels },
  attendeeStatusLabels: {
    ...DEFAULT_SCHEDULE_LABELS.attendeeStatusLabels,
    ...custom?.attendeeStatusLabels,
  },
});

const resolveInitialAnchor = (preferred: string | undefined, data?: ScheduleScreenData): string =>
  preferred ?? data?.anchorDate ?? data?.meetings?.[0]?.date ?? "2026-12-22";

const collectScheduleCategories = (meetings: readonly ScheduleMeeting[]): string[] => {
  const seen = new Set<string>();
  const result: string[] = [];
  for (const item of meetings) {
    const category = item.category?.trim();
    if (category && !seen.has(category)) {
      seen.add(category);
      result.push(category);
    }
  }
  return result;
};

const filterScheduleMeetings = (
  meetings: readonly ScheduleMeeting[],
  query: string,
  categoryFilter: string,
): readonly ScheduleMeeting[] => {
  const q = query.trim().toLowerCase();
  if (!q && !categoryFilter) return meetings;
  return meetings.filter((item) => {
    if (categoryFilter && item.category !== categoryFilter) return false;
    if (!q) return true;
    const haystack = [
      item.title,
      item.location ?? "",
      item.category ?? "",
      item.summary ?? "",
      ...(item.attendees ?? []).map((person) => person.name),
    ]
      .join(" ")
      .toLowerCase();
    return haystack.includes(q);
  });
};

const useScheduleNavigation = <TSource,>(
  props: ScheduleScreenProps<TSource>,
  baseAnchor: string,
) => {
  const [view, setView] = useScheduleControlledState<ScheduleViewMode>(
    props.view,
    props.defaultView ?? "week",
    props.onViewChange,
  );
  const [anchorDate, setAnchorDate] = useScheduleControlledState<string>(
    props.anchorDate,
    baseAnchor,
    props.onAnchorDateChange,
  );
  const onNavigate = (direction: ScheduleNavDirection) => {
    const nextDate =
      direction === "today"
        ? baseAnchor
        : shiftScheduleAnchor(anchorDate, view, direction === "prev" ? -1 : 1);
    setAnchorDate(nextDate);
    props.onNavigatePeriod?.(direction, nextDate, view);
  };
  const onJumpToMonth = (monthIso: string) => {
    setAnchorDate(monthIso);
    setView("month");
  };
  return { view, setView, anchorDate, onNavigate, onJumpToMonth };
};

const useScheduleScreenState = <TSource,>(props: ScheduleScreenProps<TSource>) => {
  const adapted = useAdaptedData<ScheduleScreenData, TSource>(props);
  const model = useMemo<ScheduleScreenData>(() => adapted ?? {}, [adapted]);
  const meetings = useMemo(() => model.meetings ?? [], [model.meetings]);
  const labels = useMemo(() => mergeScheduleLabels(props.labels), [props.labels]);
  const nav = useScheduleNavigation(props, resolveInitialAnchor(props.defaultAnchorDate, adapted));
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [selectedId, setSelectedId] = useScheduleControlledState<string | null>(
    props.selectedMeetingId,
    props.defaultSelectedMeetingId ?? null,
  );
  const categories = useMemo(() => collectScheduleCategories(meetings), [meetings]);
  const filteredMeetings = useMemo(
    () => filterScheduleMeetings(meetings, searchQuery, categoryFilter),
    [meetings, searchQuery, categoryFilter],
  );
  const meetingsByDate = useMemo(
    () => groupScheduleMeetingsByDate(filteredMeetings),
    [filteredMeetings],
  );
  const upcomingMeetings = useMemo(() => resolveUpcomingMeetings(meetings), [meetings]);
  const selectedMeeting = useMemo(
    () => meetings.find((item) => item.id === selectedId) ?? null,
    [meetings, selectedId],
  );
  const onSelectMeeting = (meeting: ScheduleMeeting | null) => {
    setSelectedId(meeting?.id ?? null);
    props.onSelectMeeting?.(meeting);
  };
  return {
    model,
    filteredMeetings,
    meetingsByDate,
    upcomingMeetings,
    categories,
    searchQuery,
    setSearchQuery,
    categoryFilter,
    setCategoryFilter,
    labels,
    nav,
    selectedMeeting,
    periodHeading: formatSchedulePeriodLabel(nav.anchorDate, nav.view, labels.monthLabels),
    onSelectMeeting,
    resolvedStatus: resolveDataStatus(props.status, isScheduleDataEmpty(adapted)),
  };
};

interface ScheduleBodyProps {
  state: ReturnType<typeof useScheduleScreenState>;
  formatValue?: (value: number) => string;
  onJoinMeeting?: (meeting: ScheduleMeeting) => void;
  onCreateMeeting?: (contextDate: string) => void;
}

const ScheduleCalendarWorkspace = ({
  state: s,
  formatValue,
  onJoinMeeting,
}: Omit<ScheduleBodyProps, "onCreateMeeting">) => (
  <div className="flex min-h-0 min-w-0 flex-1 flex-col @[760px]:flex-row">
    <div className="flex min-h-0 min-w-0 flex-1 flex-col">
      <ScheduleCalendarToolbar
        periodHeading={s.periodHeading}
        view={s.nav.view}
        searchQuery={s.searchQuery}
        categoryFilter={s.categoryFilter}
        categories={s.categories}
        labels={s.labels}
        onSearchChange={s.setSearchQuery}
        onCategoryFilterChange={s.setCategoryFilter}
        onSelectView={s.nav.setView}
        onNavigate={s.nav.onNavigate}
      />
      <div
        // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
        tabIndex={0}
        className={scheduleScrollAreaClass}
      >
        <ScheduleCalendarViews
          view={s.nav.view}
          anchorDate={s.nav.anchorDate}
          meetings={s.filteredMeetings}
          meetingsByDate={s.meetingsByDate}
          selectedMeetingId={s.selectedMeeting?.id ?? null}
          labels={s.labels}
          formatValue={formatValue}
          onSelectMeeting={(meeting) => s.onSelectMeeting(meeting)}
          onJumpToMonth={s.nav.onJumpToMonth}
        />
      </div>
    </div>
    {s.selectedMeeting && (
      <ScheduleDetailDrawer
        meeting={s.selectedMeeting}
        labels={s.labels}
        formatValue={formatValue}
        onJoinMeeting={onJoinMeeting}
        onClose={() => s.onSelectMeeting(null)}
      />
    )}
  </div>
);

const ScheduleScreenBody = ({
  state: s,
  formatValue,
  onJoinMeeting,
  onCreateMeeting,
}: ScheduleBodyProps) => (
  <div className="flex min-h-0 flex-1 flex-col bg-card">
    <ScheduleUpcomingHeader
      title={s.model.title}
      subtitle={s.model.subtitle}
      timezoneLabel={s.model.timezoneLabel}
      upcomingMeetings={s.upcomingMeetings}
      selectedMeetingId={s.selectedMeeting?.id ?? null}
      labels={s.labels}
      formatValue={formatValue}
      onSelectMeeting={(meeting) => s.onSelectMeeting(meeting)}
      onJoinMeeting={onJoinMeeting}
      onCreateMeeting={() => onCreateMeeting?.(s.nav.anchorDate)}
    />
    <ScheduleCalendarWorkspace state={s} formatValue={formatValue} onJoinMeeting={onJoinMeeting} />
  </div>
);

export const ScheduleScreen = <TSource = ScheduleScreenData,>(
  props: ScheduleScreenProps<TSource>,
) => {
  const state = useScheduleScreenState(props);
  const content = (
    <div
      {...stripScheduleScreenProps(props)}
      data-slot="schedule-screen"
      className={cn(scheduleRootVariants({ inShell: Boolean(props.shell) }), props.className)}
      style={props.style}
    >
      <DataState
        status={state.resolvedStatus}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={state.labels}
        className="flex min-h-0 flex-1 flex-col"
      >
        <ScheduleScreenBody
          state={state}
          formatValue={props.formatValue}
          onJoinMeeting={props.onJoinMeeting}
          onCreateMeeting={props.onCreateMeeting}
        />
      </DataState>
    </div>
  );
  return props.shell ? (
    <AppShell frame={props.shell} data={props.shellData} showWorkspace={false} header={false}>
      {content}
    </AppShell>
  ) : (
    content
  );
};
