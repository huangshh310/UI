import type { LatencyPoint } from "./latency-range.types.js";

export function latencyTime(label: string) {
  return /^(?:[01]?\d|2[0-3])$/.test(label) ? `${label.padStart(2, "0")}:00` : label;
}

export function latencyMs(ms: number) {
  return ms < 1000 ? `${Math.round(ms)}ms` : `${(ms / 1000).toFixed(1)}s`;
}

export function latencyInterval({ p50, p95 }: LatencyPoint, format?: (ms: number) => string) {
  if (format) return `${format(p50)} – ${format(p95)}`;
  return p95 < 1000
    ? `${Math.round(p50)} – ${Math.round(p95)}ms`
    : `${(p50 / 1000).toFixed(1)} – ${(p95 / 1000).toFixed(1)}s`;
}

export function latencySeries(points: readonly LatencyPoint[], target: number) {
  const series: LatencyPoint[] = [];
  const peaks: number[] = [];
  for (const point of points) {
    const { p50, p95 } = point;
    if (!Number.isFinite(p50) || !Number.isFinite(p95) || p50 < 0 || p95 < 0) continue;
    const ordered = p50 <= p95 ? point : { ...point, p50: p95, p95: p50 };
    series.push(ordered);
    peaks.push(ordered.p95);
  }

  // 按最近秩取 p90，避免一个极慢的时段把其他柱压扁。目标线也保留顶部余量。
  peaks.sort((a, b) => a - b);
  const usual = peaks[Math.ceil(peaks.length * 0.9) - 1] ?? 0;
  const ceiling = Math.max(1, Math.max(usual, target) * 1.25);
  return { series, ceiling };
}
