"use client";

import { Calendar, ChevronLeft, ChevronRight } from "lucide-react";
import { useId } from "react";
import { SCHEDULE_VIEW_ORDER } from "./schedule-screen.a-model.js";
import type {
  ScheduleNavDirection,
  ScheduleScreenLabels,
  ScheduleViewMode,
} from "./schedule-screen.types.js";
import {
  scheduleOutlineButtonClass,
  scheduleViewButtonVariants,
} from "./schedule-screen.variants.js";

export interface ScheduleCalendarToolbarProps {
  periodHeading: string;
  view: ScheduleViewMode;
  labels: ScheduleScreenLabels;
  onSelectView: (view: ScheduleViewMode) => void;
  onNavigate: (direction: ScheduleNavDirection) => void;
}

const SchedulePeriodNav = ({
  periodHeading,
  labels,
  onNavigate,
}: {
  periodHeading: string;
  labels: ScheduleScreenLabels;
  onNavigate: (direction: ScheduleNavDirection) => void;
}) => {
  const navLabelId = useId();
  return (
    <nav aria-labelledby={navLabelId} className="flex flex-wrap items-center gap-2">
      <span id={navLabelId} className="sr-only">
        {labels.periodNavigationLabel}
      </span>
      <div className="flex items-center gap-1">
        <button
          type="button"
          aria-label={labels.prevPeriodLabel}
          onClick={() => onNavigate("prev")}
          className={scheduleOutlineButtonClass}
        >
          <ChevronLeft className="size-4" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={() => onNavigate("today")}
          className={scheduleOutlineButtonClass}
        >
          {labels.todayAction}
        </button>
        <button
          type="button"
          aria-label={labels.nextPeriodLabel}
          onClick={() => onNavigate("next")}
          className={scheduleOutlineButtonClass}
        >
          <ChevronRight className="size-4" aria-hidden="true" />
        </button>
      </div>
      <h2 className="m-0 inline-flex items-center gap-1.5 text-sm font-semibold text-foreground">
        <Calendar className="size-4 text-info" aria-hidden="true" />
        <span>{periodHeading}</span>
      </h2>
    </nav>
  );
};

export const ScheduleCalendarToolbar = (p: ScheduleCalendarToolbarProps) => (
  <div
    data-slot="schedule-toolbar"
    className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-card px-3.5 py-2.5"
  >
    <SchedulePeriodNav
      periodHeading={p.periodHeading}
      labels={p.labels}
      onNavigate={p.onNavigate}
    />
    <fieldset className="m-0 flex flex-wrap items-center gap-1 rounded-xl border border-border bg-muted p-1">
      <legend className="sr-only">{p.labels.viewSelectorLabel}</legend>
      {SCHEDULE_VIEW_ORDER.map((mode) => (
        <button
          key={mode}
          type="button"
          aria-pressed={p.view === mode}
          onClick={() => p.onSelectView(mode)}
          className={scheduleViewButtonVariants({ active: p.view === mode })}
        >
          {p.labels.viewLabels[mode]}
        </button>
      ))}
    </fieldset>
  </div>
);
