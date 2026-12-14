import type { ContextEntry } from "./context-compaction.types.js";

const compactNumber = new Intl.NumberFormat("en-US", {
  notation: "compact",
  maximumFractionDigits: 1,
});

export const tokenLabel = (tokens: number) =>
  compactNumber.format(tokens >= 100_000 ? Math.round(tokens / 1000) * 1000 : tokens);

export const entryCount = (count: number) => `${count} ${count === 1 ? "entry" : "entries"}`;

export const summaryStats = (entry: ContextEntry) => {
  const count = entry.count ?? entry.replaces?.length;
  const before = entry.before ?? entry.replaces?.reduce((sum, item) => sum + item.tokens, 0);
  return {
    count: count == null ? undefined : entryCount(count),
    before: before == null ? undefined : tokenLabel(before),
  };
};

export const entryKinds = {
  system: "System",
  tools: "Tool definitions",
  user: "You",
  assistant: "Agent",
  tool: "Tool",
  file: "File",
  summary: "Summary",
};

export const summaryAnnouncement = (entry: ContextEntry) => {
  const { count, before } = summaryStats(entry);
  return `${count ?? "Entries"} in one summary, ${before ? `${before} → ` : ""}${tokenLabel(entry.tokens)} tokens`;
};
