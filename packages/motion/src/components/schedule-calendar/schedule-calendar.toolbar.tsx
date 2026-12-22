"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { isSamePeriod } from "./schedule-calendar.date.js";
import { formatCalendarToolbarTitle } from "./schedule-calendar.labels.js";
import type { ScheduleCalendarLabels, ScheduleCalendarView } from "./schedule-calendar.types.js";
import { scBar, scNavBtn, scNavGroup, scSegBtn, scSegGroup } from "./schedule-calendar.variants.js";

const VIEW_VALUES: readonly ScheduleCalendarView[] = ["day", "week", "month", "year"];

export interface ScheduleCalendarToolbarProps {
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

export function ScheduleCalendarToolbar(p: ScheduleCalendarToolbarProps) {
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

export function CornerStepControls({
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
