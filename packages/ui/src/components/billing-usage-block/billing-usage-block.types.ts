/**
 * BillingUsageBlock 的类型定义：数据模型、文案、事件与 Props。
 */
import type { ComponentProps } from "react";
import type { DataSourceProps, DataStateLabels, DataStatusProps } from "../data-state/index.js";

export type BillingUsageVariant = "default" | "elevated" | "subtle";

/** 一项资源配额 */
export interface UsageQuota {
  id: string;
  label: string;
  /** 已用量读数，例如「842K / 1M 次」 */
  usedLabel: string;
  /** 已用百分比，0~100 */
  value: number;
  tone?: "signal" | "primary" | "success" | "warning";
}

export type InvoiceStatus = "paid" | "pending";

/** 一条发票记录；金额由使用者按自己的币种格式化后传入 */
export interface InvoiceRecord {
  id: string;
  date: Date | string | number;
  plan: string;
  amount: string;
  status: InvoiceStatus;
}

/** 组件数据模型：由使用者直接提供，或经 adapter 从自有接口数据转换 */
export interface BillingUsageData {
  /** 当前套餐名称 */
  planName: string;
  /** 当前周期价格文案，例如「¥199 / 月」 */
  priceLabel?: string;
  /** 下次续费时间 */
  renewsAt?: Date | string | number;
  /** 支付方式摘要 */
  paymentMethod?: string;
  /** 资源配额 */
  quotas: UsageQuota[];
  /** 历史发票 */
  invoices?: InvoiceRecord[];
}

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface BillingUsageBlockLabels extends DataStateLabels {
  /** 无数据时的卡片标题 */
  title: string;
  active: string;
  renewal: (date: string) => string;
  managePayment: string;
  upgrade: string;
  quotaWarning: string;
  quotaHealthy: string;
  remaining: (percent: number) => string;
  alertTitle: (quota: string, threshold: number) => string;
  alertDescription: string;
  invoicesTitle: string;
  invoicesDescription: string;
  invoiceId: string;
  invoiceDate: string;
  invoicePlan: string;
  invoiceStatus: string;
  invoiceAmount: string;
  invoiceActions: string;
  invoiceView: string;
  /** 查看按钮的无障碍名称 */
  invoiceViewAria: (id: string) => string;
  invoicePaid: string;
  invoicePending: string;
}

export interface BillingUsageBlockBaseProps
  extends Omit<ComponentProps<"div">, "children">, DataStatusProps {
  /** 卡片视觉变体 */
  variant?: BillingUsageVariant;
  /** 紧凑模式（隐藏发票表格并收紧间距） */
  compact?: boolean;
  /** 是否展示历史账单表格 */
  showInvoices?: boolean;
  /** 配额已用百分比达到该值时显示预警，默认 80 */
  warnAt?: number;
  /** 覆盖日期格式化（续费日期与发票日期） */
  formatDate?: (date: Date) => string;
  /** 覆盖组件内部文案 */
  labels?: Partial<BillingUsageBlockLabels>;
  /** 点击升级回调；未提供时不渲染升级按钮 */
  onUpgrade?: () => void;
  /** 点击管理支付方式回调；未提供时不渲染支付方式按钮 */
  onManagePayment?: () => void;
  /** 查看发票回调；提供时发票表格增加查看操作列 */
  onInvoiceClick?: (invoice: InvoiceRecord) => void;
}

export type BillingUsageBlockProps<TSource = BillingUsageData> = BillingUsageBlockBaseProps &
  DataSourceProps<BillingUsageData, TSource>;
