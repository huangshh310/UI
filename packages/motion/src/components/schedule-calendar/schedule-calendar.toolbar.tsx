"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { formatToolbarTitle, isSamePeriod } from "./schedule-calendar.date.js";
import type { ScheduleCalendarView } from "./schedule-calendar.types.js";
import { scBar, scNavBtn, scNavGroup, scSegBtn, scSegGroup } from "./schedule-calendar.variants.js";

const VIEW_OPTIONS: readonly { value: ScheduleCalendarView; label: string }[] = [
  { value: "day", label: "日" },
  { value: "week", label: "周" },
  { value: "month", label: "月" },
  { value: "year", label: "年" },
];

const STEP_LABELS: Record<ScheduleCalendarView, { prev: string; next: string }> = {
  day: { prev: "上一日", next: "下一日" },
  week: { prev: "上一周", next: "下一周" },
  month: { prev: "上一月", next: "下一月" },
  year: { prev: "上一年", next: "下一年" },
};

export interface ScheduleCalendarToolbarProps {
  view: ScheduleCalendarView;
  date: string;
  today: string;
  days: 5 | 7;
  onViewChange: (view: ScheduleCalendarView) => void;
  onPrev: () => void;
  onNext: () => void;
  onToday: () => void;
}

function ViewSwitcher({
  view,
  onViewChange,
}: {
  view: ScheduleCalendarView;
  onViewChange: (view: ScheduleCalendarView) => void;
}) {
  return (
    <fieldset className={`m-0 border-0 ${scSegGroup}`}>
      <legend className="sr-only">视图切换</legend>
      {VIEW_OPTIONS.map((opt) => {
        const active = view === opt.value;
        return (
          <button
            aria-pressed={active}
            className={scSegBtn}
            data-active={active}
            key={opt.value}
            onClick={() => onViewChange(opt.value)}
            type="button"
          >
            {opt.label}
          </button>
        );
      })}
    </fieldset>
  );
}

function StepNavigator({
  labels,
  atToday,
  onPrev,
  onToday,
  onNext,
}: {
  labels: { prev: string; next: string };
  atToday: boolean;
  onPrev: () => void;
  onToday: () => void;
  onNext: () => void;
}) {
  return (
    <fieldset className={`m-0 p-0 ${scNavGroup}`}>
      <legend className="sr-only">日期导航</legend>
      <button aria-label={labels.prev} className={scNavBtn} onClick={onPrev} type="button">
        <ChevronLeft aria-hidden="true" className="size-3.5" />
      </button>
      <button
        className={`${scNavBtn} border-x border-border/70 px-2.5 group-data-[surface=classic]/sc:border-x`}
        disabled={atToday}
        onClick={onToday}
        type="button"
      >
        今天
      </button>
      <button aria-label={labels.next} className={scNavBtn} onClick={onNext} type="button">
        <ChevronRight aria-hidden="true" className="size-3.5" />
      </button>
    </fieldset>
  );
}

export function ScheduleCalendarToolbar(p: ScheduleCalendarToolbarProps) {
  const title = formatToolbarTitle(p.view, p.date, p.days);
  const atToday = isSamePeriod(p.view, p.date, p.today);

  return (
    <div className={scBar}>
      <p
        aria-live="polite"
        className="m-0 text-sm leading-6 font-semibold tracking-tight text-card-foreground"
      >
        {title}
      </p>
      <div className="flex flex-wrap items-center gap-2">
        <ViewSwitcher onViewChange={p.onViewChange} view={p.view} />
        <StepNavigator
          atToday={atToday}
          labels={STEP_LABELS[p.view]}
          onNext={p.onNext}
          onPrev={p.onPrev}
          onToday={p.onToday}
        />
      </div>
    </div>
  );
}

export function CornerStepControls({
  view,
  onPrev,
  onNext,
}: {
  view: ScheduleCalendarView;
  onPrev: () => void;
  onNext: () => void;
}) {
  const labels = STEP_LABELS[view];
  return (
    <div className="flex items-center justify-center gap-0.5 px-1">
      <button
        aria-label={labels.prev}
        className="m-0 inline-flex size-6 cursor-pointer appearance-none items-center justify-center rounded-md border-0 bg-transparent text-muted-foreground hover:bg-muted hover:text-card-foreground focus-visible:outline-2 focus-visible:outline-ring"
        onClick={onPrev}
        type="button"
      >
        <ChevronLeft aria-hidden="true" className="size-3.5" />
      </button>
      <button
        aria-label={labels.next}
        className="m-0 inline-flex size-6 cursor-pointer appearance-none items-center justify-center rounded-md border-0 bg-transparent text-muted-foreground hover:bg-muted hover:text-card-foreground focus-visible:outline-2 focus-visible:outline-ring"
        onClick={onNext}
        type="button"
      >
        <ChevronRight aria-hidden="true" className="size-3.5" />
      </button>
    </div>
  );
}
