/**
 * LatencyRange 示例数据。正式组件不内置任何延迟数据，这里的数据只服务于展示站示例。
 */
import type { LatencyRangeItem } from "@matt-ui/ui";

/** 客服智能体逐小时响应延迟，15 时出现孤立高峰 */
export const SUPPORT_LATENCY: LatencyRangeItem[] = [
  { label: "03", p50: 631, p95: 1520, runs: 227 },
  { label: "04", p50: 781, p95: 2140, runs: 189 },
  { label: "05", p50: 644, p95: 1820, runs: 204 },
  { label: "06", p50: 721, p95: 1760, runs: 270 },
  { label: "07", p50: 733, p95: 1940, runs: 246 },
  { label: "08", p50: 692, p95: 1790, runs: 349 },
  { label: "09", p50: 760, p95: 2220, runs: 443 },
  { label: "10", p50: 971, p95: 2410, runs: 584 },
  { label: "11", p50: 1080, p95: 2710, runs: 663 },
  { label: "12", p50: 1170, p95: 3220, runs: 807 },
  { label: "13", p50: 1140, p95: 3200, runs: 885 },
  { label: "14", p50: 1120, p95: 3160, runs: 778 },
  { label: "15", p50: 1130, p95: 4300, runs: 724 },
  { label: "16", p50: 1040, p95: 2760, runs: 552 },
  { label: "17", p50: 859, p95: 2080, runs: 451 },
  { label: "18", p50: 737, p95: 2000, runs: 313 },
];

/** 客服智能体的 p95 目标（毫秒） */
export const SUPPORT_TARGET = 2500;

/** 检索服务逐小时延迟，用于滚动更新示例 */
export const RETRIEVAL_LATENCY: LatencyRangeItem[] = [
  { label: "06", p50: 210, p95: 480 },
  { label: "07", p50: 230, p95: 540 },
  { label: "08", p50: 200, p95: 420 },
  { label: "09", p50: 250, p95: 500 },
  { label: "10", p50: 350, p95: 645 },
  { label: "11", p50: 300, p95: 590 },
  { label: "12", p50: 260, p95: 510 },
  { label: "13", p50: 240, p95: 490 },
  { label: "14", p50: 290, p95: 520 },
  { label: "15", p50: 310, p95: 640 },
  { label: "16", p50: 280, p95: 530 },
  { label: "17", p50: 240, p95: 460 },
  { label: "18", p50: 440, p95: 950 },
  { label: "19", p50: 510, p95: 1200 },
  { label: "20", p50: 230, p95: 570 },
];

/** 监控后端返回的原始结构：字段命名由你的后端决定 */
export interface LatencyMetricsResponse {
  service: string;
  sloMs: number;
  buckets: { start: string; median_ms: number; p95_ms: number; requests: number }[];
}

export const LATENCY_API_RESPONSE: LatencyMetricsResponse = {
  service: "checkout-agent",
  sloMs: 1200,
  buckets: [
    { start: "2026-12-20T08:00:00Z", median_ms: 410, p95_ms: 880, requests: 1204 },
    { start: "2026-12-20T09:00:00Z", median_ms: 460, p95_ms: 1010, requests: 1630 },
    { start: "2026-12-20T10:00:00Z", median_ms: 520, p95_ms: 1340, requests: 2015 },
    { start: "2026-12-20T11:00:00Z", median_ms: 490, p95_ms: 1150, requests: 1877 },
    { start: "2026-12-20T12:00:00Z", median_ms: 430, p95_ms: 960, requests: 1422 },
    { start: "2026-12-20T13:00:00Z", median_ms: 445, p95_ms: 990, requests: 1508 },
  ],
};

/** 把监控接口的分桶转换为组件数据模型 */
export const toLatencyItems = (res: LatencyMetricsResponse): LatencyRangeItem[] =>
  res.buckets.map((bucket) => ({
    label: bucket.start.slice(11, 13),
    p50: bucket.median_ms,
    p95: bucket.p95_ms,
    runs: bucket.requests,
  }));
