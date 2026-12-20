"use client";

import { DiffTimeline } from "@matt-ui/ui";
import { useEffect, useState, useSyncExternalStore } from "react";
import { DIFF_AGENT, DIFF_RUN_DURATION, DIFF_RUN_END, DIFF_SAMPLE_EDITS } from "./data";

const TICK_MS = 80;
const STEP_SECONDS = 2;
const HOLD_MS = 2800;
const reducedQuery = "(prefers-reduced-motion: reduce)";

function subscribeDiff(refresh: () => void) {
  const media = window.matchMedia(reducedQuery);
  media.addEventListener("change", refresh);
  return () => media.removeEventListener("change", refresh);
}

export default function DiffTimelineBasic() {
  const reduced = useSyncExternalStore(
    subscribeDiff,
    () => window.matchMedia(reducedQuery).matches,
    () => false,
  );
  const [elapsed, update] = useState(0);
  const live = elapsed < DIFF_RUN_END;
  useEffect(() => {
    if (reduced) return;
    const timer = setInterval(
      () => update((n) => (live ? Math.min(n + STEP_SECONDS, DIFF_RUN_END) : 0)),
      live ? TICK_MS : HOLD_MS,
    );
    return () => clearInterval(timer);
  }, [live, reduced]);
  return (
    <div className="mx-auto w-full max-w-[580px]">
      <DiffTimeline
        agent={DIFF_AGENT}
        context="PR #214"
        data={{ edits: DIFF_SAMPLE_EDITS }}
        elapsed={reduced ? DIFF_RUN_END : elapsed}
        duration={DIFF_RUN_DURATION}
        live={!reduced && live}
      />
    </div>
  );
}
