import { DEFAULT_DATA_STATE_LABELS } from "../data-state/index.js";
import type { ContextCompactionLabels, ContextEntry } from "./context-compaction.types.js";

export interface CompactionView {
  labels: ContextCompactionLabels;
  formatValue: (tokens: number) => string;
}

export const DEFAULT_CONTEXT_COMPACTION_LABELS: ContextCompactionLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  title: "Context",
  meterAria: "Context usage",
  meterValueText: (used, limit) => `${used} of ${limit} tokens`,
  ofLimit: (limit) => `of ${limit}`,
  remainingAndThreshold: (remaining, threshold) => `${remaining} left · compacts at ${threshold}`,
  compactingCount: (count) => `Compacting ${count}`,
  compactNow: "Compact now",
  entriesAria: (title) => `${title} entries`,
  tokens: (formatted) => `${formatted} tokens`,
  entryCount: (count) => `${count} ${count === 1 ? "entry" : "entries"}`,
  summaryTitle: (count) => `${count} in one summary`,
  summaryAnnouncement: (count, before, tokens) =>
    `${count ?? "Entries"} in one summary, ${before ? `${before} → ` : ""}${tokens} tokens`,
  kinds: {
    system: "System",
    tools: "Tool definitions",
    user: "You",
    assistant: "Agent",
    tool: "Tool",
    file: "File",
    summary: "Summary",
  },
  legend: {
    user: "You",
    assistant: "Agent",
    tool: "Tools",
    file: "Files",
    summary: "Summary",
  },
};

const compactNumber = new Intl.NumberFormat(undefined, {
  notation: "compact",
  maximumFractionDigits: 1,
});

export const formatCompactionTokens = (tokens: number): string =>
  compactNumber.format(tokens >= 100_000 ? Math.round(tokens / 1000) * 1000 : tokens);

export const summaryStats = (entry: ContextEntry, view: CompactionView) => {
  const count = entry.count ?? entry.replaces?.length;
  const before = entry.before ?? entry.replaces?.reduce((sum, item) => sum + item.tokens, 0);
  return {
    count: count == null ? undefined : view.labels.entryCount(count),
    before: before == null ? undefined : view.formatValue(before),
  };
};

export const summaryAnnouncement = (entry: ContextEntry, view: CompactionView) => {
  const { count, before } = summaryStats(entry, view);
  return view.labels.summaryAnnouncement(count, before, view.formatValue(entry.tokens));
};
