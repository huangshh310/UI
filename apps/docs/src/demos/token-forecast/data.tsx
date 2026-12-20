import type {
  ForecastEvent,
  ForecastPeriodOption,
  ForecastPoint,
  TokenForecastData,
} from "@matt-ui/motion";
import { ClaudeIcon, OpenAiIcon } from "../_shared/ai-brand-icons";

export const FORECAST_PERIODS: ForecastPeriodOption[] = [
  { id: "6m", label: "6 个月" },
  { id: "12m", label: "12 个月" },
];

export const FORECAST_POINTS_6M: ForecastPoint[] = [
  { label: "7 月", tick: "7月", value: 18 },
  { label: "8 月", tick: "8月", value: 24 },
  { label: "9 月", tick: "9月", value: 31 },
  { label: "10 月", tick: "10月", value: 42 },
  { label: "11 月", tick: "11月", value: 49, forecast: 49, low: 49, high: 49 },
  { label: "12 月", tick: "12月", forecast: 61, low: 54, high: 69 },
  { label: "1 月", tick: "1月", forecast: 74, low: 63, high: 88 },
  { label: "2 月", tick: "2月", forecast: 86, low: 70, high: 105 },
];

export const FORECAST_POINTS_12M: ForecastPoint[] = [
  { label: "1 月", tick: "1月", value: 9 },
  { label: "2 月", value: 11 },
  { label: "3 月", tick: "3月", value: 14 },
  { label: "4 月", value: 16 },
  { label: "5 月", tick: "5月", value: 19 },
  { label: "6 月", value: 22 },
  { label: "7 月", tick: "7月", value: 26 },
  { label: "8 月", value: 33 },
  { label: "9 月", tick: "9月", value: 41 },
  { label: "10 月", value: 49, forecast: 49, low: 49, high: 49 },
  { label: "11 月", tick: "11月", forecast: 63, low: 55, high: 72 },
  { label: "12 月", tick: "12月", forecast: 79, low: 66, high: 95 },
];

export const FORECAST_EVENTS_6M: ForecastEvent[] = [
  {
    at: 1,
    label: "上线 Claude Sonnet 4",
    logo: <ClaudeIcon className="size-3.5" />,
  },
  {
    at: 3,
    label: "启用 Codex 代理批处理",
    logo: <OpenAiIcon className="size-3.5 text-foreground" />,
  },
];

export const FORECAST_EVENTS_12M: ForecastEvent[] = [
  {
    at: 5,
    label: "上线 Claude Sonnet 4",
    logo: <ClaudeIcon className="size-3.5" />,
  },
  {
    at: 8,
    label: "启用 Codex 代理批处理",
    logo: <OpenAiIcon className="size-3.5 text-foreground" />,
  },
];

export const FORECAST_DATA_6M: TokenForecastData = {
  points: FORECAST_POINTS_6M,
  events: FORECAST_EVENTS_6M,
};

export const FORECAST_DATA_12M: TokenForecastData = {
  points: FORECAST_POINTS_12M,
  events: FORECAST_EVENTS_12M,
};

export interface BillingForecastResponse {
  series: {
    month: string;
    actualM?: number;
    estimateM?: number;
    ciLowM?: number;
    ciHighM?: number;
  }[];
  rollouts: { idx: number; title: string }[];
}

export const BILLING_FORECAST_RESPONSE: BillingForecastResponse = {
  series: [
    { month: "Jul", actualM: 12 },
    { month: "Aug", actualM: 19 },
    { month: "Sep", actualM: 28 },
    { month: "Oct", actualM: 36, estimateM: 36, ciLowM: 36, ciHighM: 36 },
    { month: "Nov", estimateM: 48, ciLowM: 42, ciHighM: 55 },
    { month: "Dec", estimateM: 62, ciLowM: 51, ciHighM: 75 },
  ],
  rollouts: [{ idx: 1, title: "Multi-agent routing" }],
};

export const toTokenForecastData = (res: BillingForecastResponse): TokenForecastData => ({
  points: res.series.map((row) => ({
    label: row.month,
    tick: row.month,
    value: row.actualM,
    forecast: row.estimateM,
    low: row.ciLowM,
    high: row.ciHighM,
  })),
  events: res.rollouts.map((item) => ({ at: item.idx, label: item.title })),
});
