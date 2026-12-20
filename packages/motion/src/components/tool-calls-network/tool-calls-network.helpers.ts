import type { NetworkCall, NetworkFilterKey } from "./tool-calls-network.types.js";

export type NetworkSortKey = "start" | "name" | "size" | "duration";
export type DetailTabKey = "request" | "response" | "timing" | "retries";

export function callDuration(call: NetworkCall, now: number): number {
  const end = call.end ?? now;
  return Math.max(0, end - call.start);
}

export function callSizeScore(call: NetworkCall): number {
  const tokens = (call.tokensIn ?? 0) + (call.tokensOut ?? 0);
  if (tokens > 0) return tokens;
  return call.bytes ?? 0;
}

/** 默认耗时格式：1 秒以上保留两位小数的秒，其余为毫秒 */
export function formatNetworkDuration(ms: number): string {
  if (ms >= 1000) return `${(ms / 1000).toFixed(2)}s`;
  return `${Math.round(ms)}ms`;
}

export function formatCallSize(call: NetworkCall): string {
  const tokens = (call.tokensIn ?? 0) + (call.tokensOut ?? 0);
  if (tokens > 0) {
    return tokens >= 1000 ? `${(tokens / 1000).toFixed(1)}k tok` : `${tokens} tok`;
  }
  const bytes = call.bytes ?? 0;
  if (bytes >= 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  if (bytes > 0) return `${bytes} B`;
  return "—";
}

export function matchesFilter(call: NetworkCall, filter: NetworkFilterKey): boolean {
  if (filter === "llm") return call.kind === "llm";
  if (filter === "tool") return call.kind === "tool";
  if (filter === "errors") return call.status === "failed" || Boolean(call.error);
  if (filter === "retries") return Boolean(call.retries && call.retries.length > 0);
  return true;
}

export function filterAndSortCalls(
  calls: readonly NetworkCall[],
  filter: NetworkFilterKey,
  query: string,
  sortKey: NetworkSortKey,
  sortAsc: boolean,
  now: number,
): NetworkCall[] {
  const q = query.trim().toLowerCase();
  const filtered = calls.filter((call) => {
    if (!matchesFilter(call, filter)) return false;
    if (!q) return true;
    const hay = `${call.name} ${call.detail ?? ""} ${call.agent} ${call.code ?? ""}`.toLowerCase();
    return hay.includes(q);
  });

  const dir = sortAsc ? 1 : -1;
  // oxlint-disable-next-line unicorn/no-array-sort -- tsconfig 编译目标为 ES2022，不含 toSorted 类型声明
  return [...filtered].sort((a, b) => {
    if (sortKey === "name") return a.name.localeCompare(b.name) * dir;
    if (sortKey === "size") return (callSizeScore(a) - callSizeScore(b)) * dir;
    if (sortKey === "duration") return (callDuration(a, now) - callDuration(b, now)) * dir;
    return (a.start - b.start) * dir;
  });
}

export function computeBounds(
  calls: readonly NetworkCall[],
  now?: number,
): {
  minStart: number;
  maxEnd: number;
  span: number;
} {
  if (calls.length === 0) return { minStart: 0, maxEnd: 1000, span: 1000 };
  let minStart = calls[0]!.start;
  let maxEnd = now ?? calls[0]!.end ?? calls[0]!.start;
  for (const call of calls) {
    if (call.start < minStart) minStart = call.start;
    const end = call.end ?? now ?? call.start;
    if (end > maxEnd) maxEnd = end;
  }
  return { minStart, maxEnd, span: Math.max(1, maxEnd - minStart) };
}

export function formatJsonPayload(payload: unknown, fallback: string): string {
  if (payload === undefined) return fallback;
  if (typeof payload === "string") return payload;
  try {
    return JSON.stringify(payload, null, 2);
  } catch {
    return String(payload);
  }
}
