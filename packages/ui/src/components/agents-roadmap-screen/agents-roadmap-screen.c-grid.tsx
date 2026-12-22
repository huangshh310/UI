"use client";

/**
 * AgentsRoadmapScreen 时间轴表头（周次与逐日刻度）与每日网格底纹。
 */
import { cn } from "@matt-ui/utils";
import {
  groupRoadmapWeeks,
  ROADMAP_DAY_WIDTH,
  ROADMAP_LANE_WIDTH,
} from "./agents-roadmap-screen.a-model.js";
import type { AgentsRoadmapDay, AgentsRoadmapScreenLabels } from "./agents-roadmap-screen.types.js";

const RoadmapWeekStrip = ({ days }: { days: readonly AgentsRoadmapDay[] }) => {
  const weeks = groupRoadmapWeeks(days);
  if (!weeks.some((week) => Boolean(week.label))) return null;
  return (
    <div className="flex border-b border-border bg-background">
      {weeks.map((week, idx) => (
        <div
          key={`${week.label}-${idx}`}
          style={{ width: week.span * ROADMAP_DAY_WIDTH }}
          className="box-border shrink-0 border-r border-border px-2 py-1 text-[10px] font-semibold text-muted-foreground"
        >
          {week.label}
        </div>
      ))}
    </div>
  );
};

export const RoadmapCalendarHeader = ({
  days,
  labels,
}: {
  days: readonly AgentsRoadmapDay[];
  labels: AgentsRoadmapScreenLabels;
}) => (
  <div className="sticky top-0 z-10 flex border-b border-border bg-card">
    <div
      style={{ width: ROADMAP_LANE_WIDTH }}
      className="sticky left-0 z-20 flex shrink-0 items-end border-r border-border bg-card px-3.5 py-2.5 text-[11px] font-semibold text-muted-foreground"
    >
      {labels.trackColumnHeading}
    </div>
    <div className="flex flex-col">
      <RoadmapWeekStrip days={days} />
      <div className="flex">
        {days.map((day) => (
          <div
            key={day.date}
            style={{ width: ROADMAP_DAY_WIDTH }}
            className={cn(
              "box-border flex shrink-0 flex-col items-center justify-center border-r border-border py-1.5 text-center",
              day.isToday
                ? "bg-info/12 text-info"
                : day.isWeekend
                  ? "bg-muted text-muted-foreground"
                  : "bg-card text-foreground",
            )}
          >
            <span className="font-mono text-[11px] font-semibold leading-tight">{day.label}</span>
            <span className="text-[10px] text-muted-foreground">
              {day.isToday ? labels.todayTag : day.weekday}
            </span>
          </div>
        ))}
      </div>
    </div>
  </div>
);

export const RoadmapDayColumnsBg = ({ days }: { days: readonly AgentsRoadmapDay[] }) => (
  <div aria-hidden="true" className="pointer-events-none absolute inset-0 flex">
    {days.map((day) => (
      <div
        key={day.date}
        style={{ width: ROADMAP_DAY_WIDTH }}
        className={cn(
          "box-border h-full shrink-0 border-r border-border",
          day.isToday ? "bg-info/12" : day.isWeekend ? "bg-muted/60" : "",
        )}
      />
    ))}
  </div>
);
