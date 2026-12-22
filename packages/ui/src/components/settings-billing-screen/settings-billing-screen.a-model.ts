import { useCallback, useState } from "react";
import { DEFAULT_DATA_STATE_LABELS } from "../data-state/index.js";
import type {
  SettingsBillingInvoiceStatus,
  SettingsBillingNavSection,
  SettingsBillingQuotaTone,
  SettingsBillingScreenBaseProps,
  SettingsBillingScreenData,
  SettingsBillingScreenLabels,
} from "./settings-billing-screen.types.js";

export const DEFAULT_SETTINGS_BILLING_LABELS: SettingsBillingScreenLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  defaultTitle: "账单与订阅",
  settingsNavLabel: "系统设置分组导航",
  settingsNavHeading: "设置",
  overviewSectionTitle: "当前订阅概览",
  overviewSectionDescription: "查看当前套餐、下个计费周期预计出账金额与核心资源配额使用进度。",
  upcomingInvoiceLabel: "即将出账金额",
  nextBillingDatePrefix: (date) => `下次扣款日期：${date}`,
  seatsUsageText: (used, total) => `已分配席位 ${used} / ${total}`,
  quotasTitle: "本月配额使用情况",
  quotaUsageText: (used, limit, unit) =>
    unit ? `${used} / ${limit} ${unit}` : `${used} / ${limit}`,
  plansSectionTitle: "订阅套餐",
  plansSectionDescription: "按团队规模切换月付或年付计费周期，方案变更将在当前周期内按比例结算。",
  billingCycleGroupLabel: "计费周期",
  monthlyCycleLabel: "按月计费",
  yearlyCycleLabel: "按年计费",
  perMonthSuffix: "/ 月",
  perYearSuffix: "/ 年",
  currentPlanBadge: "当前方案",
  selectPlanAction: "切换至此方案",
  selectedPlanAction: "当前已选方案",
  addonsSectionTitle: "可选附加包",
  addonsSectionDescription: "按需启用额外算力额度、企业合规审计或专属支持服务。",
  addonEnabledBadge: "已启用",
  addonDisabledBadge: "未启用",
  billingDetailsSectionTitle: "账单地址与支付方式",
  billingDetailsSectionDescription: "维护企业开票抬头信息及用于自动续费的默认支付方式。",
  billingAddressTitle: "账单与开票地址",
  editBillingAddressAction: "编辑账单地址",
  saveBillingAddressAction: "保存账单地址",
  companyFieldLabel: "公司或组织名称",
  taxIdFieldLabel: "税务登记号",
  billingEmailFieldLabel: "账单接收邮箱",
  addressLineFieldLabel: "街道地址",
  cityRegionFieldLabel: "城市与省/州",
  postalCodeFieldLabel: "邮政编码",
  countryFieldLabel: "国家或地区",
  paymentMethodTitle: "默认支付方式",
  defaultPaymentBadge: "默认扣款",
  cardEndingPrefix: (last4) => `尾号 ${last4}`,
  cardExpiryPrefix: (expiry) => `有效期至 ${expiry}`,
  updatePaymentMethodAction: "更换支付方式",
  savePaymentMethodAction: "保存支付方式",
  cardBrandFieldLabel: "卡片类型",
  cardLast4FieldLabel: "卡号后四位",
  cardHolderFieldLabel: "持卡人或账户名称",
  cardExpiryFieldLabel: "有效期（MM/YY）",
  invoicesSectionTitle: "历史发票明细",
  invoicesSectionDescription: "查看历次计费记录并下载对应周期的对账单与电子发票。",
  invoicesEmpty: "当前暂无历史发票记录。",
  invoiceNumberColumn: "发票编号",
  invoiceDateColumn: "开具日期",
  invoiceAmountColumn: "金额",
  invoiceStatusColumn: "状态",
  invoiceActionColumn: "操作",
  invoiceStatusPaid: "已支付",
  invoiceStatusOpen: "待支付",
  invoiceStatusUpcoming: "待出账",
  invoiceStatusFailed: "扣款失败",
  downloadInvoiceAction: "下载",
  downloadInvoiceAriaLabel: (invoiceNumber) => `下载发票 ${invoiceNumber}`,
  cancelSectionTitle: "取消订阅",
  cancelSectionDescription: "取消后当前套餐仍可使用至本计费周期结束，到期后将降级为基础版。",
  cancelSubscriptionAction: "取消订阅",
  cancelDialogTitle: "确认取消当前订阅",
  cancelDialogDescription: (planName, nextDate) =>
    `取消「${planName}」订阅后，系统将在 ${nextDate} 停止自动续费，届时附加包额度将一并停用。`,
  cancelDialogConfirmAction: "确认取消订阅",
  cancelDialogKeepAction: "保留当前订阅",
  canceledBadge: "已预约取消",
  canceledNotice: "已提交取消订阅申请，当前权益保留至本周期结束。",
  cancelAction: "取消",
  savedNotice: "更改已保存",
};

export const isSettingsBillingDataEmpty = (data?: SettingsBillingScreenData): boolean => {
  if (!data) return true;
  const hasLists = [data.plans, data.addons, data.invoices].some((list) => Boolean(list?.length));
  const hasObjects = [data.subscription, data.billingAddress, data.paymentMethod].some(Boolean);
  return !hasLists && !hasObjects;
};

export const resolveDefaultSettingsBillingCycle = (
  defaultCycle: SettingsBillingScreenBaseProps["defaultBillingCycle"],
  model: SettingsBillingScreenData,
): "monthly" | "yearly" =>
  defaultCycle ?? model.billingCycle ?? model.subscription?.cycle ?? "monthly";

export const resolveDefaultSettingsBillingPlanId = (
  defaultPlanId: string | undefined,
  model: SettingsBillingScreenData,
): string => {
  if (defaultPlanId) return defaultPlanId;
  if (model.subscription?.planId) return model.subscription.planId;
  return model.plans?.find((plan) => plan.current)?.id ?? model.plans?.[0]?.id ?? "";
};

export const formatSettingsBillingNumber = (
  value: number,
  formatter?: (num: number) => string,
): string => (formatter ? formatter(value) : new Intl.NumberFormat().format(value));

export const formatSettingsBillingCurrency = (
  amount: number,
  currencySymbol = "¥",
  formatter?: (num: number) => string,
): string => `${currencySymbol}${formatSettingsBillingNumber(amount, formatter)}`;

export const computeSettingsBillingQuotaPercent = (used: number, limit: number): number => {
  if (limit <= 0) return 0;
  return Math.max(0, Math.min(100, Math.round((used / limit) * 100)));
};

export const resolveSettingsBillingQuotaTone = (percent: number): SettingsBillingQuotaTone => {
  if (percent >= 95) return "destructive";
  if (percent >= 80) return "warning";
  return "default";
};

export const resolveSettingsBillingInvoiceTone = (
  status: SettingsBillingInvoiceStatus,
): "success" | "warning" | "destructive" | "muted" => {
  if (status === "paid") return "success";
  if (status === "open") return "warning";
  if (status === "failed") return "destructive";
  return "muted";
};

export const resolveSettingsBillingInvoiceStatusLabel = (
  status: SettingsBillingInvoiceStatus,
  labels: SettingsBillingScreenLabels,
): string => {
  if (status === "paid") return labels.invoiceStatusPaid;
  if (status === "open") return labels.invoiceStatusOpen;
  if (status === "failed") return labels.invoiceStatusFailed;
  return labels.invoiceStatusUpcoming;
};

export interface SettingsBillingNavGroup {
  group: string;
  items: readonly SettingsBillingNavSection[];
}

export const groupSettingsBillingSections = (
  sections: readonly SettingsBillingNavSection[],
): readonly SettingsBillingNavGroup[] => {
  const order: string[] = [];
  const buckets = new Map<string, SettingsBillingNavSection[]>();
  for (const section of sections) {
    const key = section.group ?? "";
    const existing = buckets.get(key);
    if (existing) {
      existing.push(section);
    } else {
      order.push(key);
      buckets.set(key, [section]);
    }
  }
  return order.map((group) => ({ group, items: buckets.get(group) ?? [] }));
};

export const useSettingsBillingControlledState = <T>(
  controlled: T | undefined,
  defaultValue: T,
  onChange?: (next: T) => void,
): readonly [T, (next: T) => void] => {
  const [internal, setInternal] = useState<T>(defaultValue);
  const value = controlled !== undefined ? controlled : internal;
  const setValue = useCallback(
    (next: T) => {
      if (controlled === undefined) setInternal(next);
      onChange?.(next);
    },
    [controlled, onChange],
  );
  return [value, setValue] as const;
};

export const stripSettingsBillingProps = (
  props: SettingsBillingScreenBaseProps & { data?: unknown; adapter?: unknown },
) => {
  const {
    data: _dt,
    adapter: _ad,
    status: _st,
    error: _err,
    onRetry: _or,
    loadingState: _ls,
    emptyState: _es,
    errorState: _ers,
    shell: _sh,
    shellData: _sd,
    activeSettingsSection: _ass,
    defaultActiveSettingsSection: _dass,
    onSelectSettingsSection: _osss,
    billingCycle: _bc,
    defaultBillingCycle: _dbc,
    onBillingCycleChange: _obcc,
    selectedPlanId: _spi,
    defaultSelectedPlanId: _dspi,
    onSelectPlan: _osp,
    onToggleAddon: _ota,
    onUpdateBillingAddress: _ouba,
    onUpdatePaymentMethod: _oupm,
    onDownloadInvoice: _odi,
    onCancelSubscription: _ocs,
    formatValue: _fv,
    labels: _lb,
    className: _cn,
    style: _sy,
    ...domProps
  } = props;
  return domProps;
};
