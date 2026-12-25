import type { TrendChartData } from "@matt-ui/motion";

export type TrendDemoRange = "7d" | "30d";

export interface TrendKpiCardConfig {
  id: string;
  title: string;
  headline: string;
  data: TrendChartData;
  zero: boolean;
  format: (n: number) => string;
}

export interface TrendRangeBundle {
  spendHeadline: string;
  spendDelta: string;
  spend: TrendChartData;
  kpis: readonly TrendKpiCardConfig[];
}

export const formatCurrency = (n: number): string =>
  n >= 1000 ? `¥${(n / 1000).toFixed(1)}k` : `¥${Math.round(n)}`;

export const formatCurrencyAxis = (n: number): string => `¥${Math.round(n)}`;

export const formatTokenMillions = (n: number): string => `${n.toFixed(1)}M`;

export const formatRequestK = (n: number): string => `${n.toFixed(1)}k`;

export const formatUnitCost = (n: number): string => `¥${n.toFixed(2)}`;

const DAYS_7 = ["3月3日", "3月4日", "3月5日", "3月6日", "3月7日", "3月8日", "3月9日"];

const SPEND_7_CURR = [435, 412, 362, 405, 342, 324, 420];
const SPEND_7_PREV = [382, 346, 274, 286, 338, 326, 368];
const TOKENS_7 = [40.8, 38.6, 34.1, 39.2, 33.4, 31.8, 39.8];
const REQUESTS_7 = [22.8, 21.6, 19.4, 21.8, 19.0, 17.8, 22.2];
const COST_1K_7 = [19.08, 19.07, 18.66, 18.58, 18.0, 18.2, 18.92];

const DAYS_30 = Array.from({ length: 30 }, (_, idx) => {
  const day = idx + 8;
  return day <= 28 ? `2月${day}日` : `3月${day - 28}日`;
});

const SPEND_30_CURR = [
  368, 384, 396, 412, 378, 362, 408, 426, 442, 430, 418, 456, 468, 440, 425, 462, 488, 474, 452,
  438, 476, 495, 484, 462, 448, 435, 468, 486, 498, 520,
];
const SPEND_30_PREV = [
  295, 308, 314, 326, 302, 288, 322, 338, 352, 345, 336, 362, 374, 358, 346, 368, 382, 376, 364,
  352, 378, 392, 386, 372, 362, 354, 378, 390, 398, 412,
];
const TOKENS_30 = SPEND_30_CURR.map((v, i) => Number((v * 0.096 + (i % 4) * 0.6).toFixed(1)));
const REQUESTS_30 = SPEND_30_CURR.map((v, i) => Number((v * 0.055 + (i % 3) * 0.3).toFixed(1)));
const COST_1K_30 = SPEND_30_CURR.map((v, i) => Number((v / (REQUESTS_30[i] ?? 20)).toFixed(2)));

export const TREND_RANGE_BUNDLES: Record<TrendDemoRange, TrendRangeBundle> = {
  "7d": {
    spendHeadline: "¥2.7k",
    spendDelta: "+16.5%",
    spend: {
      labels: DAYS_7,
      series: [
        { id: "curr", label: "本周期", values: SPEND_7_CURR, color: "#0190fe" },
        { id: "prev", label: "上一周期", values: SPEND_7_PREV, previous: true },
      ],
    },
    kpis: [
      {
        id: "tokens",
        title: "Token 消耗量",
        headline: "257.7M",
        data: {
          labels: DAYS_7,
          series: [{ id: "tok", label: "Token 消耗量", values: TOKENS_7, color: "#0190fe" }],
        },
        zero: true,
        format: formatTokenMillions,
      },
      {
        id: "requests",
        title: "请求总数",
        headline: "144.6k",
        data: {
          labels: DAYS_7,
          series: [{ id: "req", label: "请求总数", values: REQUESTS_7, color: "#0190fe" }],
        },
        zero: true,
        format: formatRequestK,
      },
      {
        id: "cost-1k",
        title: "千次请求成本",
        headline: "¥18.60",
        data: {
          labels: DAYS_7,
          series: [{ id: "c1k", label: "千次请求成本", values: COST_1K_7, color: "#0190fe" }],
        },
        zero: false,
        format: formatUnitCost,
      },
    ],
  },
  "30d": {
    spendHeadline: "¥13.4k",
    spendDelta: "+24.6%",
    spend: {
      labels: DAYS_30,
      series: [
        { id: "curr", label: "本周期", values: SPEND_30_CURR, color: "#0190fe" },
        { id: "prev", label: "上一周期", values: SPEND_30_PREV, previous: true },
      ],
    },
    kpis: [
      {
        id: "tokens",
        title: "Token 消耗量",
        headline: "1.3B",
        data: {
          labels: DAYS_30,
          series: [{ id: "tok", label: "Token 消耗量", values: TOKENS_30, color: "#0190fe" }],
        },
        zero: true,
        format: formatTokenMillions,
      },
      {
        id: "requests",
        title: "请求总数",
        headline: "740.4k",
        data: {
          labels: DAYS_30,
          series: [{ id: "req", label: "请求总数", values: REQUESTS_30, color: "#0190fe" }],
        },
        zero: true,
        format: formatRequestK,
      },
      {
        id: "cost-1k",
        title: "千次请求成本",
        headline: "¥18.07",
        data: {
          labels: DAYS_30,
          series: [{ id: "c1k", label: "千次请求成本", values: COST_1K_30, color: "#0190fe" }],
        },
        zero: false,
        format: formatUnitCost,
      },
    ],
  },
};

export const CLASSIC_BAR_DATA: TrendChartData = {
  labels: ["周一", "周二", "周三", "周四", "周五", "周六", "周日"],
  tooltipLabels: ["本周一", "本周二", "本周三", "本周四", "本周五", "本周六", "本周日"],
  series: [
    {
      id: "this-week",
      label: "本周吞吐",
      values: [312, 368, 420, 395, 458, 286, 334],
      color: "#0190fe",
    },
    {
      id: "last-week",
      label: "上周吞吐",
      values: [268, 310, 344, 352, 380, 248, 290],
      previous: true,
    },
  ],
};

export interface LatencyTelemetryResponse {
  window: string;
  buckets: { date: string; p95Ms: number | null; baselineMs: number | null }[];
}

export const LATENCY_TELEMETRY_RESPONSE: LatencyTelemetryResponse = {
  window: "近 7 天",
  buckets: [
    { date: "3月3日", p95Ms: 412, baselineMs: 448 },
    { date: "3月4日", p95Ms: 398, baselineMs: 442 },
    { date: "3月5日", p95Ms: null, baselineMs: 436 },
    { date: "3月6日", p95Ms: 374, baselineMs: 430 },
    { date: "3月7日", p95Ms: 368, baselineMs: 425 },
    { date: "3月8日", p95Ms: 356, baselineMs: 420 },
    { date: "3月9日", p95Ms: 348, baselineMs: 418 },
  ],
};

export const toTrendChartData = (res: LatencyTelemetryResponse): TrendChartData => ({
  labels: res.buckets.map((item) => item.date),
  series: [
    {
      id: "p95",
      label: "P95 首字延迟",
      values: res.buckets.map((item) => item.p95Ms),
      color: "#0190fe",
    },
    {
      id: "baseline",
      label: "上周基线",
      values: res.buckets.map((item) => item.baselineMs),
      previous: true,
    },
  ],
});
