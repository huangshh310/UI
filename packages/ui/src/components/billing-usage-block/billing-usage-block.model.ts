/**
 * BillingUsageBlock 的默认文案与格式化工具。组件不内置任何套餐、配额或发票数据。
 */
import { DEFAULT_DATA_STATE_LABELS } from "../data-state/index.js";
import type { BillingUsageBlockLabels } from "./billing-usage-block.types.js";

export const DEFAULT_BILLING_USAGE_BLOCK_LABELS: BillingUsageBlockLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  empty: "暂无订阅与用量数据",
  title: "订阅与用量",
  active: "当前生效",
  renewal: (date) => `下次续费 ${date}`,
  managePayment: "支付方式",
  upgrade: "升级套餐",
  quotaWarning: "接近上限",
  quotaHealthy: "配额充裕",
  remaining: (percent) => `剩余 ${percent}%`,
  alertTitle: (quota, threshold) => `${quota}使用已超过 ${threshold}%`,
  alertDescription: "请及时扩容或升级套餐，避免服务受限。",
  invoicesTitle: "历史账单与发票",
  invoicesDescription: "点击列头可按日期或编号排序，支持实时检索",
  invoiceId: "发票编号",
  invoiceDate: "账单日期",
  invoicePlan: "订阅项目",
  invoiceStatus: "状态",
  invoiceAmount: "金额",
  invoiceActions: "操作",
  invoiceView: "查看",
  invoiceViewAria: (id) => `查看发票 ${id}`,
  invoicePaid: "已支付",
  invoicePending: "待处理",
};

const pad = (value: number) => String(value).padStart(2, "0");

/** 默认日期格式：与地区无关的 YYYY-MM-DD */
export const formatBillingDate = (date: Date) =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

const DATE_ONLY = /^(\d{4})-(\d{2})-(\d{2})$/;

/** 把 Date / 时间戳 / 日期字符串统一为 Date；纯日期字符串按本地日期解析，无法解析时返回 null */
export const toBillingDate = (value: Date | string | number): Date | null => {
  const dateOnly = typeof value === "string" ? DATE_ONLY.exec(value) : null;
  const date = dateOnly
    ? new Date(Number(dateOnly[1]), Number(dateOnly[2]) - 1, Number(dateOnly[3]))
    : new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
};
