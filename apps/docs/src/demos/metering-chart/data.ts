import type { MeteringChartData, MeteringDay } from "@matt-ui/motion";

const LIVE_DAILY_VALUES = [
  1820, 2240, 2860, 2840, 3210, 2260, 2510, 2680, 2670, 1840, 1060, 3220, 2940, 1710, 2520, 2510,
  1860, 2180, 2620, 3090, 2240,
] as const;

const SOURCE_WEIGHTS: readonly (readonly [string, number])[] = [
  ["代码仓库", 0.34],
  ["消息频道", 0.25],
  ["知识文档", 0.19],
  ["任务看板", 0.13],
  ["自动化流水线", 0.09],
];

export function buildMeteringDays(values: readonly number[], monthLabel: string): MeteringDay[] {
  return values.map((value, idx) => {
    const wave = ((idx % 5) - 2) * 0.015;
    return {
      label: `${monthLabel}${idx + 1}日`,
      value,
      breakdown: SOURCE_WEIGHTS.map(([label, base], partIdx) => {
        const weight = Math.max(0.04, base + (partIdx % 2 === 0 ? wave : -wave));
        return { label, value: Math.round(value * weight) };
      }),
    };
  });
}

export const formatCny = (n: number) => `¥${Math.round(n).toLocaleString("en-US")}`;

export const INITIAL_LIVE_DATA: MeteringChartData = {
  title: "API 调用量",
  period: "9月1日 – 9月21日",
  days: buildMeteringDays(LIVE_DAILY_VALUES, "9月"),
  totals: [
    { label: "累计交易额", value: 53826, format: formatCny },
    { label: "累计事件数", value: 38000 },
  ],
};

export const CLASSIC_PALETTE = ["#a6e3f4", "#92d6f1", "#7ec6ed", "#6bb5e8", "#5ea3e2"] as const;

const CLASSIC_DAILY_VALUES = [
  1420, 1680, 1950, 2120, 2480, 2310, 1890, 2640, 2910, 2740, 2380, 2850, 3120, 2690, 2410, 2760,
  2980, 2540,
] as const;

export const CLASSIC_METERING_DATA: MeteringChartData = {
  title: "历史推理请求计量",
  period: "8月1日 – 8月18日",
  days: buildMeteringDays(CLASSIC_DAILY_VALUES, "8月"),
  totals: [
    { label: "结算费用", value: 41280, format: formatCny },
    { label: "总请求次数", value: 42870 },
  ],
};

export interface BillingMeterResponse {
  displayName: string;
  windowLabel: string;
  dailyBuckets: { day: string; requests: number; channels: { name: string; count: number }[] }[];
  totalRevenueCny: number;
  totalCalls: number;
}

export const BILLING_METER_RESPONSE: BillingMeterResponse = {
  displayName: "工作区网关调用计量",
  windowLabel: "10月1日 – 10月12日",
  totalRevenueCny: 28940,
  totalCalls: 24600,
  dailyBuckets: [
    {
      day: "10月1日",
      requests: 1620,
      channels: [
        { name: "代码仓库", count: 610 },
        { name: "消息频道", count: 440 },
        { name: "知识文档", count: 310 },
        { name: "任务看板", count: 160 },
        { name: "自动化流水线", count: 100 },
      ],
    },
    { day: "10月2日", requests: 1840, channels: [] },
    { day: "10月3日", requests: 2150, channels: [] },
    { day: "10月4日", requests: 1960, channels: [] },
    { day: "10月5日", requests: 2380, channels: [] },
    { day: "10月6日", requests: 2510, channels: [] },
    { day: "10月7日", requests: 2090, channels: [] },
    { day: "10月8日", requests: 2420, channels: [] },
    { day: "10月9日", requests: 2790, channels: [] },
    { day: "10月10日", requests: 2310, channels: [] },
    { day: "10月11日", requests: 1980, channels: [] },
    { day: "10月12日", requests: 2550, channels: [] },
  ],
};

export function toMeteringChartData(src: BillingMeterResponse): MeteringChartData {
  return {
    title: src.displayName,
    period: src.windowLabel,
    totals: [
      { label: "账单金额", value: src.totalRevenueCny, format: formatCny },
      { label: "累计调用", value: src.totalCalls },
    ],
    days: src.dailyBuckets.map((bucket) => ({
      label: bucket.day,
      value: bucket.requests,
      breakdown:
        bucket.channels.length > 0
          ? bucket.channels.map((ch) => ({ label: ch.name, value: ch.count }))
          : undefined,
    })),
  };
}
