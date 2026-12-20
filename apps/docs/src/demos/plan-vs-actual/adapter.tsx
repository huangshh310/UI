"use client";

import { PlanVsActual } from "@matt-ui/ui";
import { RELEASE_JOB_RESPONSE, toPlanVsActual } from "./data";

export default function PlanVsActualAdapterDemo() {
  return (
    <PlanVsActual
      className="max-w-[756px]"
      title="Plan vs actual"
      task={RELEASE_JOB_RESPONSE.job}
      data={RELEASE_JOB_RESPONSE}
      adapter={toPlanVsActual}
      now={RELEASE_JOB_RESPONSE.elapsed_sec * 1000}
      formatTime={(ms) => `${(ms / 1000).toFixed(0)}s`}
      labels={{
        steps: "Stage",
        stepList: "Pipeline stages",
        time: "Time",
        cost: "Cost",
        budget: (cost) => `Budget ${cost}`,
        onSchedule: "On track",
        behind: (difference) => `${difference} behind`,
        ahead: (difference) => `${difference} ahead`,
        planned: (time) => `Planned ${time}`,
        expected: (time) => `ETA ${time}`,
        actual: (time) => `Finished ${time}`,
        legendPlan: "Plan",
        legendActual: "Actual",
        legendOver: "Overrun",
        stepPlan: (time) => `planned ${time}`,
        stepWaiting: (time) => `waiting, starts around ${time}`,
        stepRunning: (elapsed) => `running for ${elapsed}`,
        stepDone: (elapsed) => `done in ${elapsed}`,
        stepOver: (difference) => `${difference} over`,
        stepAhead: (difference) => `${difference} early`,
        stepCost: (cost) => `cost ${cost}`,
        dependsOn: (titles) => `after ${titles.join(", ")}`,
        followedBy: (titles) => `before ${titles.join(", ")}`,
        separator: ", ",
      }}
    />
  );
}
