"use client";

import { ContextCompaction, type ContextCompactionData, type ContextEntry } from "@matt-ui/ui";
import { useEffect, useMemo, useState } from "react";
import { COMPACTION_LIMIT, COMPACTION_LOG } from "./data";

const INITIAL_RUN = { entries: COMPACTION_LOG.slice(0, 7), next: 7, running: false };

const foldEntries = (entries: ContextEntry[], next: number) => {
  const batch = entries.slice(2, -2);
  const before = batch.reduce((sum, item) => sum + item.tokens, 0);
  const summary: ContextEntry = {
    id: `summary-${next}`,
    kind: "summary",
    label:
      next >= 15
        ? "Summary – cart rounding fixed, 48 tests passed"
        : next >= 10
          ? "Summary – traced rounding to discounts"
          : "Summary – investigating the one-cent difference",
    before,
    tokens: Math.min(3600, Math.ceil(before * 0.12)),
    replaces: batch.flatMap((item) => item.replaces ?? [item]),
  };
  return [...entries.slice(0, 2), summary, ...entries.slice(-2)];
};

export default function ContextCompactionBasicDemo() {
  const [run, setRun] = useState(INITIAL_RUN);
  const { entries, next, running } = run;
  const used = entries.reduce((sum, entry) => sum + entry.tokens, 0);
  const compacting = running || used >= COMPACTION_LIMIT * 0.8;
  const canCompact = entries.length > (entries[2]?.kind === "summary" ? 5 : 4);

  useEffect(() => {
    const timer = window.setTimeout(
      () => {
        if (compacting) {
          setRun({ entries: foldEntries(entries, next), next, running: false });
        } else if (next < COMPACTION_LOG.length) {
          setRun({ entries: [...entries, COMPACTION_LOG[next]!], next: next + 1, running: false });
        } else {
          setRun(INITIAL_RUN);
        }
      },
      compacting ? 1800 : next === COMPACTION_LOG.length ? 12000 : 1450,
    );
    return () => window.clearTimeout(timer);
  }, [compacting, entries, next]);

  const data = useMemo<ContextCompactionData>(
    () => ({
      entries,
      limit: COMPACTION_LIMIT,
      model: "Atlas Sonnet",
      compacting: compacting ? entries.slice(2, -2).map((entry) => entry.id) : undefined,
    }),
    [entries, compacting],
  );

  return (
    <div className="grid w-full min-w-0 max-w-[460px] place-items-center max-sm:-mx-4 max-sm:w-[calc(100%+2rem)] max-sm:shrink-0">
      <ContextCompaction
        title="Fix the cart total"
        data={data}
        compactDisabled={!canCompact}
        onCompact={() => setRun({ ...run, running: true })}
      />
    </div>
  );
}
