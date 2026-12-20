"use client";

import { RateLimitPlanner } from "@matt-ui/ui";
import { QUOTA_SCHEDULE_API_RESPONSE, toRateLimitPlannerData } from "./data";

const compact = new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 });

export default function RateLimitPlannerAdapterDemo() {
  return (
    <div className="mx-auto w-full max-w-[780px]">
      <RateLimitPlanner
        title="Token Quota Schedule"
        data={QUOTA_SCHEDULE_API_RESPONSE}
        adapter={toRateLimitPlannerData}
        palette={["var(--ui-signal)", "var(--ui-success)", "var(--ui-warning)"]}
        formatValue={(val) => compact.format(val)}
        labels={{
          summaryLine: (count, totalTokens, limit, unit) =>
            `${count} jobs · ${totalTokens} tokens · ${limit} ${unit}`,
          costEstimate: (amount, avgPct) => ` · est. $${amount} · avg ${avgPct}%`,
          badgeOver: (from, to) => `Over limit · ${from}–${to}`,
          badgeClose: (pct) => `Near limit · peak ${pct}%`,
          badgeOk: (pct) => `Healthy · peak ${pct}%`,
          spreadOut: "Spread out",
          undo: "Undo",
          addRun: "Add job",
          running: "Running",
          pinned: "Pinned",
          nowFlag: (time) => `Now ${time}`,
          peakFlag: (val, time) => `Peak ${val} · ${time}`,
          moveTo: (time) => `Move to ${time}`,
          verdictSuggestion: (name, overTime, actions) =>
            `${name} exceeds limit at ${overTime}; ${actions} to stay within quota.`,
          verdictSafe: (note, peak, unit, pct) =>
            `${note}Peak load ${peak} ${unit} (${pct}% of limit).`,
        }}
      />
    </div>
  );
}
