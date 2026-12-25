import { formatCompactNumber, type KpiChartData } from "@matt-ui/motion";

export const formatRmb = (value: number) => `¥${formatCompactNumber(value)}`;

export const CHANNEL_REVENUE_DATA: KpiChartData = {
  title: "渠道营收",
  value: "¥96.4k",
  delta: 7900,
  labels: ["3月3日", "3月4日", "3月5日", "3月6日", "3月7日", "3月8日", "3月9日"],
  tooltipLabels: [
    "3月3日 周一",
    "3月4日 周二",
    "3月5日 周三",
    "3月6日 周四",
    "3月7日 周五",
    "3月8日 周六",
    "3月9日 周日",
  ],
  series: [
    {
      id: "organic",
      label: "自然搜索",
      color: "#4fb0fe",
      values: [4300, 4800, 3900, 4600, 5400, 5100, 5900],
    },
    {
      id: "paid",
      label: "投放广告",
      color: "#ee3e9e",
      values: [3700, 3400, 4500, 4900, 4100, 4600, 4200],
    },
    {
      id: "referral",
      label: "合作引荐",
      color: "#a651f0",
      values: [1900, 2400, 2100, 1600, 2500, 2300, 2700],
    },
    {
      id: "email",
      label: "邮件触达",
      color: "#13b3a0",
      values: [1200, 1100, 1700, 2100, 1600, 1300, 1600],
    },
    {
      id: "direct",
      label: "直接访问",
      color: "#a3a3a3",
      values: [600, 900, 700, 800, 1100, 1500, 1300],
    },
  ],
  footer: "前 5 大获客渠道",
};

export interface LatencyReportPayload {
  metricTitle: string;
  headline: string;
  deltaMs: number;
  dates: { short: string; full: string }[];
  clusters: { code: string; region: string; p95Ms: number[] }[];
}

export const REMOTE_LATENCY_REPORT: LatencyReportPayload = {
  metricTitle: "网关 P95 延迟",
  headline: "142ms",
  deltaMs: -18,
  dates: [
    { short: "3月3日", full: "3月3日 周一" },
    { short: "3月4日", full: "3月4日 周二" },
    { short: "3月5日", full: "3月5日 周三" },
    { short: "3月6日", full: "3月6日 周四" },
    { short: "3月7日", full: "3月7日 周五" },
    { short: "3月8日", full: "3月8日 周六" },
    { short: "3月9日", full: "3月9日 周日" },
  ],
  clusters: [
    { code: "east", region: "华东集群", p95Ms: [158, 152, 146, 149, 138, 134, 128] },
    { code: "north", region: "华北集群", p95Ms: [172, 168, 161, 155, 148, 144, 139] },
    { code: "south", region: "华南集群", p95Ms: [144, 149, 138, 136, 131, 129, 122] },
    { code: "edge", region: "海外边缘", p95Ms: [216, 208, 198, 192, 186, 179, 174] },
  ],
};

export function toKpiChartData(source: LatencyReportPayload): KpiChartData {
  return {
    title: source.metricTitle,
    value: source.headline,
    delta: source.deltaMs,
    labels: source.dates.map((item) => item.short),
    tooltipLabels: source.dates.map((item) => item.full),
    series: source.clusters.map((cluster) => ({
      id: cluster.code,
      label: cluster.region,
      values: cluster.p95Ms,
    })),
    footer: "按核心接入集群统计",
  };
}
