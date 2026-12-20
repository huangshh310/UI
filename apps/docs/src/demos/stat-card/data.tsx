import type { StatCardData, StatSparklinePoint } from "@matt-ui/motion";

export interface UsageStatPreset {
  requests: number;
  requestsDelta: number;
  tokens: number;
  tokensDelta: number;
  latency: number;
  latencyDelta: number;
  cost: number;
  costDelta: number;
  reqSeries: StatSparklinePoint[];
  tokSeries: StatSparklinePoint[];
  latSeries: StatSparklinePoint[];
  costSeries: StatSparklinePoint[];
}

function build30DaySeries(base: number, step: number, amp: number, dec = 0): StatSparklinePoint[] {
  return Array.from({ length: 28 }, (_, i) => {
    const wave = Math.sin(i * 0.65) * amp + Math.cos(i * 1.1) * (amp * 0.4);
    const val = Math.max(0.1, base + i * step + wave);
    return { label: `12/${String(i + 1).padStart(2, "0")}`, value: Number(val.toFixed(dec)) };
  });
}

export const STAT_PRESETS: Record<"7d" | "30d", UsageStatPreset> = {
  "7d": {
    requests: 48290,
    requestsDelta: 12.4,
    tokens: 14.8,
    tokensDelta: 8.6,
    latency: 312,
    latencyDelta: -9.2,
    cost: 418.5,
    costDelta: 4.1,
    reqSeries: [
      { label: "周一", value: 5800 },
      { label: "周二", value: 6420 },
      { label: "周三", value: 7110 },
      { label: "周四", value: 6950 },
      { label: "周五", value: 7820 },
      { label: "周六", value: 6940 },
      { label: "周日", value: 7250 },
    ],
    tokSeries: [
      { label: "周一", value: 1.7 },
      { label: "周二", value: 2.0 },
      { label: "周三", value: 2.3 },
      { label: "周四", value: 2.1 },
      { label: "周五", value: 2.5 },
      { label: "周六", value: 2.0 },
      { label: "周日", value: 2.2 },
    ],
    latSeries: [
      { label: "周一", value: 360 },
      { label: "周二", value: 342 },
      { label: "周三", value: 330 },
      { label: "周四", value: 326 },
      { label: "周五", value: 318 },
      { label: "周六", value: 308 },
      { label: "周日", value: 312 },
    ],
    costSeries: [
      { label: "周一", value: 52 },
      { label: "周二", value: 58 },
      { label: "周三", value: 64 },
      { label: "周四", value: 59 },
      { label: "周五", value: 68 },
      { label: "周六", value: 56 },
      { label: "周日", value: 61.5 },
    ],
  },
  "30d": {
    requests: 196420,
    requestsDelta: 18.7,
    tokens: 62.4,
    tokensDelta: 14.2,
    latency: 328,
    latencyDelta: -6.5,
    cost: 1742.0,
    costDelta: 11.3,
    reqSeries: build30DaySeries(5400, 95, 620, 0),
    tokSeries: build30DaySeries(1.6, 0.04, 0.28, 1),
    latSeries: build30DaySeries(362, -1.3, 12, 0),
    costSeries: build30DaySeries(48, 0.9, 6.5, 1),
  },
};

export interface LatencyApiResponse {
  metric: { p95Ms: number; weekOverWeekPct: number };
  window: string;
  samples: { day: string; p95Ms: number }[];
}

export const LATENCY_API_RESPONSE: LatencyApiResponse = {
  metric: { p95Ms: 286, weekOverWeekPct: -11.4 },
  window: "vs last 7 days",
  samples: [
    { day: "Mon", p95Ms: 340 },
    { day: "Tue", p95Ms: 325 },
    { day: "Wed", p95Ms: 312 },
    { day: "Thu", p95Ms: 305 },
    { day: "Fri", p95Ms: 298 },
    { day: "Sat", p95Ms: 290 },
    { day: "Sun", p95Ms: 286 },
  ],
};

export const toStatCardData = (res: LatencyApiResponse): StatCardData => ({
  value: res.metric.p95Ms,
  change: res.metric.weekOverWeekPct,
  changeLabel: res.window,
  series: res.samples.map((row) => ({ label: row.day, value: row.p95Ms })),
});
