/**
 * CompactBreakdown 示例数据。正式组件不内置任何分项数据，这里的数据只服务于展示站示例。
 */
import type {
  CompactBreakdownData,
  CompactBreakdownItem,
  CompactBreakdownPeriod,
} from "@matt-ui/motion";

export const REVENUE_PERIODS: readonly CompactBreakdownPeriod[] = [
  { id: "7d", label: "7天" },
  { id: "30d", label: "30天" },
  { id: "90d", label: "90天" },
];

export const REVENUE_BY_PERIOD: Record<
  string,
  { delta: number; items: readonly CompactBreakdownItem[] }
> = {
  "7d": {
    delta: 12.4,
    items: [
      { id: "direct", label: "直接访问", value: 4480 },
      { id: "organic", label: "自然搜索", value: 3920 },
      { id: "referrals", label: "外部推荐", value: 1180 },
      { id: "social", label: "社交媒体", value: 2340 },
      { id: "email", label: "邮件营销", value: 1670 },
    ],
  },
  "30d": {
    delta: 8.1,
    items: [
      { id: "direct", label: "直接访问", value: 13800 },
      { id: "organic", label: "自然搜索", value: 18400 },
      { id: "referrals", label: "外部推荐", value: 5200 },
      { id: "social", label: "社交媒体", value: 12900 },
      { id: "email", label: "邮件营销", value: 7300 },
    ],
  },
  "90d": {
    delta: -3.2,
    items: [
      { id: "direct", label: "直接访问", value: 36100 },
      { id: "organic", label: "自然搜索", value: 51200 },
      { id: "referrals", label: "外部推荐", value: 16900 },
      { id: "social", label: "社交媒体", value: 38600 },
      { id: "email", label: "邮件营销", value: 21400 },
    ],
  },
};

export const formatCurrency = (v: number) =>
  `¥${new Intl.NumberFormat("zh-CN", { maximumFractionDigits: 0 }).format(Math.round(v))}`;

export const TOKEN_USAGE: readonly CompactBreakdownItem[] = [
  { id: "prompt", label: "系统与上下文", value: 42800, color: "var(--ui-context-file)" },
  { id: "tools", label: "工具调用输出", value: 26400, color: "var(--ui-context-tool)" },
  { id: "chat", label: "对话消息", value: 19200, color: "var(--ui-trail)" },
  { id: "summary", label: "记忆摘要", value: 8600, color: "var(--ui-kept)" },
];

/** 模拟业务后端返回的原始结构：字段命名与组件数据模型不同，由 adapter 负责转换 */
export interface ChannelRevenueResponse {
  currency: string;
  channels: { channel_code: string; channel_name: string; revenue_cents: number }[];
}

export const CHANNEL_REVENUE_RESPONSE: ChannelRevenueResponse = {
  currency: "CNY",
  channels: [
    { channel_code: "app", channel_name: "App 内购", revenue_cents: 2_864_000 },
    { channel_code: "web", channel_name: "官网订阅", revenue_cents: 1_932_500 },
    { channel_code: "partner", channel_name: "渠道分销", revenue_cents: 1_105_800 },
    { channel_code: "enterprise", channel_name: "企业采购", revenue_cents: 846_000 },
  ],
};

export const toBreakdownItems = (response: ChannelRevenueResponse): CompactBreakdownData =>
  response.channels.map((row) => ({
    id: row.channel_code,
    label: row.channel_name,
    value: row.revenue_cents / 100,
  }));
