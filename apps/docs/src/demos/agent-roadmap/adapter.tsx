"use client";

import { AgentRoadmap } from "@matt-ui/ui";
import { PLAN_TICKETS, toRoadmapLanes } from "./data";

const shortDate = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  timeZone: "UTC",
});

export default function AgentRoadmapAdapterDemo() {
  return (
    <AgentRoadmap
      className="mx-auto max-w-[804px]"
      title="SDK launch"
      data={PLAN_TICKETS}
      adapter={toRoadmapLanes}
      today="2026-06-12"
      formatDate={(date) => shortDate.format(date)}
      labels={{
        lateCount: (count) => `${count} late`,
        waitingCount: (count) => `${count} waiting`,
        health: {
          "on-track": "On track",
          "at-risk": "At risk",
          "off-track": "Off track",
          waiting: "Waiting",
          done: "Done",
        },
        completed: "complete",
        completedPercent: (percent) => `${percent} complete`,
        targetOn: (date) => `due ${date}`,
        delay: (days) => `${days} days`,
        lateBy: (delay) => `${delay} late`,
        current: "Now",
        targetDate: "Due",
        projectedDone: "Forecast",
        actualDone: "Finished",
        month: (year, month, showYear) =>
          new Date(Date.UTC(year, month - 1, 1)).toLocaleString("en-US", {
            month: "short",
            year: showYear ? "numeric" : undefined,
            timeZone: "UTC",
          }),
      }}
    />
  );
}
