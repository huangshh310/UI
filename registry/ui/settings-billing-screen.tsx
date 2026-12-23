// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

import {
  AppShell,
  type AppShellData,
  type AppShellFrameVariant,
} from "@/components/ui/app-shell-inset";
import {
  DEFAULT_DATA_STATE_LABELS,
  DataState,
  resolveDataStatus,
  type DataSourceProps,
  type DataStateLabels,
  type DataStatusProps,
  useAdaptedData,
} from "@/components/ui/data-state";
import { cn } from "@/lib/utils";
import { cva } from "class-variance-authority";
import {
  AlertTriangle,
  Building2,
  Calendar,
  Check,
  CreditCard,
  Download,
  Pencil,
  Users,
  X,
} from "lucide-react";
import { type ComponentProps, useCallback, useId, useMemo, useState } from "react";

export const settingsBillingRootVariants = cva(
  "@container relative box-border flex w-full min-w-0 flex-col bg-card text-sm text-foreground antialiased",
  {
    variants: {
      inShell: {
        true: "h-full min-h-0 bg-card",
        false:
          "min-h-[640px] overflow-hidden rounded-2xl bg-card shadow-[0_0_0_0.5px_var(--ui-border)]",
      },
    },
    defaultVariants: { inShell: false },
  },
);

export const settingsBillingNavItemVariants = cva(
  "box-border flex w-full cursor-pointer appearance-none items-center justify-between gap-2 rounded-lg border-0 px-2.5 py-1.5 text-left text-xs font-medium transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
  {
    variants: {
      active: {
        true: "bg-card text-foreground shadow-[0_0_0_0.5px_var(--ui-border)]",
        false: "bg-transparent text-muted-foreground hover:bg-secondary/60 hover:text-foreground",
      },
    },
    defaultVariants: { active: false },
  },
);

export const settingsBillingCycleBtnVariants = cva(
  "box-border inline-flex h-6 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-md border-0 px-2.5 text-xs font-medium transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
  {
    variants: {
      active: {
        true: "bg-card text-foreground shadow-[0_0_0_0.5px_var(--ui-border)]",
        false: "bg-transparent text-muted-foreground hover:text-foreground",
      },
    },
    defaultVariants: { active: false },
  },
);

export const settingsBillingPlanCardVariants = cva(
  "box-border flex min-w-0 flex-col justify-between gap-4 rounded-xl bg-card p-4 transition-shadow duration-(--ui-duration-fast) motion-reduce:transition-none",
  {
    variants: {
      selected: {
        true: "bg-secondary/35 shadow-[0_0_0_1px_var(--ui-primary)]",
        false:
          "shadow-[0_0_0_0.5px_var(--ui-border)] hover:shadow-[0_0_0_0.5px_var(--ui-border-strong)]",
      },
    },
    defaultVariants: { selected: false },
  },
);

export const settingsBillingSwitchTrackVariants = cva(
  "relative box-border inline-flex h-4.5 w-8 shrink-0 cursor-pointer appearance-none items-center rounded-full border-0 p-0.5 transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
  {
    variants: {
      checked: {
        true: "bg-primary",
        false: "bg-muted",
      },
    },
    defaultVariants: { checked: false },
  },
);

export const settingsBillingSwitchThumbVariants = cva(
  "pointer-events-none block size-3.5 rounded-full bg-card shadow-xs transition-transform duration-(--ui-duration-fast) motion-reduce:transition-none",
  {
    variants: {
      checked: {
        true: "translate-x-3.5",
        false: "translate-x-0",
      },
    },
    defaultVariants: { checked: false },
  },
);

export const settingsBillingBadgeVariants = cva(
  "inline-flex shrink-0 items-center rounded-[5px] px-1.5 py-0.5 text-[11px] font-medium leading-none",
  {
    variants: {
      tone: {
        success: "bg-success/12 text-success",
        warning: "bg-warning/14 text-warning",
        destructive: "bg-destructive/12 text-destructive",
        muted: "bg-secondary text-muted-foreground",
      },
    },
    defaultVariants: { tone: "muted" },
  },
);

export const settingsBillingQuotaFillVariants = cva(
  "h-full rounded-full transition-all duration-(--ui-duration-fast) motion-reduce:transition-none",
  {
    variants: {
      tone: {
        default: "bg-primary",
        warning: "bg-warning",
        destructive: "bg-destructive",
      },
    },
    defaultVariants: { tone: "default" },
  },
);

export const settingsBillingScrollClass =
  "flex min-h-0 flex-1 flex-col overflow-y-auto bg-card outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring";

export const settingsBillingCardClass =
  "box-border flex min-w-0 flex-col overflow-hidden rounded-xl bg-card shadow-[0_0_0_0.5px_var(--ui-border)]";

export const settingsBillingDangerCardClass =
  "box-border flex min-w-0 flex-col overflow-hidden rounded-xl bg-card shadow-[0_0_0_0.5px_var(--ui-destructive)]";

export const settingsBillingInputClass =
  "box-border h-8 w-full rounded-md border-0 bg-card px-2.5 text-xs text-foreground shadow-[0_0_0_0.5px_var(--ui-border)] outline-none placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";

export const settingsBillingPrimaryBtnClass =
  "box-border inline-flex h-8 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-md border-0 bg-primary px-3 text-xs font-medium text-primary-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-none";

export const settingsBillingSecondaryBtnClass =
  "box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-md border-0 bg-card px-2.5 text-xs font-medium text-foreground shadow-[0_0_0_0.5px_var(--ui-border)] transition-colors duration-(--ui-duration-fast) outline-none hover:bg-secondary/60 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-none";

export const settingsBillingDangerGhostBtnClass =
  "box-border inline-flex h-8 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-md border-0 bg-card px-3 text-xs font-medium text-destructive shadow-[0_0_0_0.5px_var(--ui-destructive)] transition-colors duration-(--ui-duration-fast) outline-none hover:bg-destructive/10 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-none";

export const settingsBillingDangerSolidBtnClass =
  "box-border inline-flex h-8 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-md border-0 bg-card px-3 text-xs font-medium text-destructive shadow-[0_0_0_0.5px_var(--ui-destructive)] transition-colors duration-(--ui-duration-fast) outline-none hover:bg-destructive/10 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-none";
export type SettingsBillingCycle = "monthly" | "yearly";

export type SettingsBillingInvoiceStatus = "paid" | "open" | "upcoming" | "failed";

export type SettingsBillingQuotaTone = "default" | "warning" | "destructive";

export interface SettingsBillingNavSection {
  id: string;
  label: string;
  group?: string;
  badge?: string;
  description?: string;
}

export interface SettingsBillingQuotaItem {
  id: string;
  label: string;
  used: number;
  limit: number;
  unit?: string;
  helper?: string;
}

export interface SettingsBillingSubscriptionSummary {
  planId: string;
  planName: string;
  statusLabel?: string;
  cycle: SettingsBillingCycle;
  upcomingAmount: number;
  currencySymbol?: string;
  nextBillingDate: string;
  seatsUsed?: number;
  seatsTotal?: number;
  quotas?: readonly SettingsBillingQuotaItem[];
  cancelNote?: string;
}

export interface SettingsBillingPlanOption {
  id: string;
  name: string;
  description?: string;
  monthlyPrice: number;
  yearlyPrice: number;
  currencySymbol?: string;
  badge?: string;
  features?: readonly string[];
  current?: boolean;
}

export interface SettingsBillingAddonItem {
  id: string;
  name: string;
  description?: string;
  monthlyPrice: number;
  yearlyPrice: number;
  currencySymbol?: string;
  enabled: boolean;
  unitLabel?: string;
}

export interface SettingsBillingAddress {
  companyName: string;
  taxId?: string;
  email: string;
  addressLine: string;
  cityRegion: string;
  postalCode?: string;
  country: string;
}

export interface SettingsBillingPaymentMethod {
  id: string;
  brand: string;
  last4: string;
  holderName?: string;
  expiry: string;
  isDefault?: boolean;
}

export interface SettingsBillingInvoiceItem {
  id: string;
  number: string;
  issuedAt: string;
  periodLabel?: string;
  amount: number;
  currencySymbol?: string;
  status: SettingsBillingInvoiceStatus;
}

export interface SettingsBillingScreenData {
  title?: string;
  subtitle?: string;
  settingsNavTitle?: string;
  settingsSections?: readonly SettingsBillingNavSection[];
  activeSettingsSection?: string;
  subscription?: SettingsBillingSubscriptionSummary;
  billingCycle?: SettingsBillingCycle;
  yearlySavingsBadge?: string;
  plans?: readonly SettingsBillingPlanOption[];
  addons?: readonly SettingsBillingAddonItem[];
  billingAddress?: SettingsBillingAddress;
  paymentMethod?: SettingsBillingPaymentMethod;
  invoices?: readonly SettingsBillingInvoiceItem[];
}

export interface SettingsBillingScreenLabels extends DataStateLabels {
  defaultTitle: string;
  settingsNavLabel: string;
  settingsNavHeading: string;
  overviewSectionTitle: string;
  overviewSectionDescription: string;
  upcomingInvoiceLabel: string;
  nextBillingDatePrefix: (date: string) => string;
  seatsUsageText: (used: string, total: string) => string;
  quotasTitle: string;
  quotaUsageText: (used: string, limit: string, unit?: string) => string;
  plansSectionTitle: string;
  plansSectionDescription: string;
  billingCycleGroupLabel: string;
  monthlyCycleLabel: string;
  yearlyCycleLabel: string;
  perMonthSuffix: string;
  perYearSuffix: string;
  currentPlanBadge: string;
  selectPlanAction: string;
  selectedPlanAction: string;
  addonsSectionTitle: string;
  addonsSectionDescription: string;
  addonEnabledBadge: string;
  addonDisabledBadge: string;
  billingDetailsSectionTitle: string;
  billingDetailsSectionDescription: string;
  billingAddressTitle: string;
  editBillingAddressAction: string;
  saveBillingAddressAction: string;
  companyFieldLabel: string;
  taxIdFieldLabel: string;
  billingEmailFieldLabel: string;
  addressLineFieldLabel: string;
  cityRegionFieldLabel: string;
  postalCodeFieldLabel: string;
  countryFieldLabel: string;
  paymentMethodTitle: string;
  defaultPaymentBadge: string;
  cardEndingPrefix: (last4: string) => string;
  cardExpiryPrefix: (expiry: string) => string;
  updatePaymentMethodAction: string;
  savePaymentMethodAction: string;
  cardBrandFieldLabel: string;
  cardLast4FieldLabel: string;
  cardHolderFieldLabel: string;
  cardExpiryFieldLabel: string;
  invoicesSectionTitle: string;
  invoicesSectionDescription: string;
  invoicesEmpty: string;
  invoiceNumberColumn: string;
  invoiceDateColumn: string;
  invoiceAmountColumn: string;
  invoiceStatusColumn: string;
  invoiceActionColumn: string;
  invoiceStatusPaid: string;
  invoiceStatusOpen: string;
  invoiceStatusUpcoming: string;
  invoiceStatusFailed: string;
  downloadInvoiceAction: string;
  downloadInvoiceAriaLabel: (invoiceNumber: string) => string;
  cancelSectionTitle: string;
  cancelSectionDescription: string;
  cancelSubscriptionAction: string;
  cancelDialogTitle: string;
  cancelDialogDescription: (planName: string, nextDate: string) => string;
  cancelDialogConfirmAction: string;
  cancelDialogKeepAction: string;
  canceledBadge: string;
  canceledNotice: string;
  cancelAction: string;
  savedNotice: string;
}

export interface SettingsBillingScreenBaseProps
  extends Omit<ComponentProps<"div">, "children">, DataStatusProps {
  shell?: AppShellFrameVariant | false;
  shellData?: AppShellData;
  activeSettingsSection?: string;
  defaultActiveSettingsSection?: string;
  onSelectSettingsSection?: (sectionId: string) => void;
  billingCycle?: SettingsBillingCycle;
  defaultBillingCycle?: SettingsBillingCycle;
  onBillingCycleChange?: (cycle: SettingsBillingCycle) => void;
  selectedPlanId?: string;
  defaultSelectedPlanId?: string;
  onSelectPlan?: (planId: string, cycle: SettingsBillingCycle) => void;
  onToggleAddon?: (addonId: string, enabled: boolean) => void;
  onUpdateBillingAddress?: (address: SettingsBillingAddress) => void;
  onUpdatePaymentMethod?: (paymentMethod: SettingsBillingPaymentMethod) => void;
  onDownloadInvoice?: (invoiceId: string) => void;
  onCancelSubscription?: () => void;
  formatValue?: (value: number) => string;
  labels?: Partial<SettingsBillingScreenLabels>;
}

export type SettingsBillingScreenProps<TSource = SettingsBillingScreenData> =
  SettingsBillingScreenBaseProps & DataSourceProps<SettingsBillingScreenData, TSource>;
const DEFAULT_SETTINGS_BILLING_LABELS: SettingsBillingScreenLabels = {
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

const isSettingsBillingDataEmpty = (data?: SettingsBillingScreenData): boolean => {
  if (!data) return true;
  const hasLists = [data.plans, data.addons, data.invoices].some((list) => Boolean(list?.length));
  const hasObjects = [data.subscription, data.billingAddress, data.paymentMethod].some(Boolean);
  return !hasLists && !hasObjects;
};

const resolveDefaultSettingsBillingCycle = (
  defaultCycle: SettingsBillingScreenBaseProps["defaultBillingCycle"],
  model: SettingsBillingScreenData,
): "monthly" | "yearly" =>
  defaultCycle ?? model.billingCycle ?? model.subscription?.cycle ?? "monthly";

const resolveDefaultSettingsBillingPlanId = (
  defaultPlanId: string | undefined,
  model: SettingsBillingScreenData,
): string => {
  if (defaultPlanId) return defaultPlanId;
  if (model.subscription?.planId) return model.subscription.planId;
  return model.plans?.find((plan) => plan.current)?.id ?? model.plans?.[0]?.id ?? "";
};

const formatSettingsBillingNumber = (value: number, formatter?: (num: number) => string): string =>
  formatter ? formatter(value) : new Intl.NumberFormat().format(value);

const formatSettingsBillingCurrency = (
  amount: number,
  currencySymbol = "¥",
  formatter?: (num: number) => string,
): string => `${currencySymbol}${formatSettingsBillingNumber(amount, formatter)}`;

const computeSettingsBillingQuotaPercent = (used: number, limit: number): number => {
  if (limit <= 0) return 0;
  return Math.max(0, Math.min(100, Math.round((used / limit) * 100)));
};

const resolveSettingsBillingQuotaTone = (percent: number): SettingsBillingQuotaTone => {
  if (percent >= 95) return "destructive";
  if (percent >= 80) return "warning";
  return "default";
};

const resolveSettingsBillingInvoiceTone = (
  status: SettingsBillingInvoiceStatus,
): "success" | "warning" | "destructive" | "muted" => {
  if (status === "paid") return "success";
  if (status === "open") return "warning";
  if (status === "failed") return "destructive";
  return "muted";
};

const resolveSettingsBillingInvoiceStatusLabel = (
  status: SettingsBillingInvoiceStatus,
  labels: SettingsBillingScreenLabels,
): string => {
  if (status === "paid") return labels.invoiceStatusPaid;
  if (status === "open") return labels.invoiceStatusOpen;
  if (status === "failed") return labels.invoiceStatusFailed;
  return labels.invoiceStatusUpcoming;
};

interface SettingsBillingNavGroup {
  group: string;
  items: readonly SettingsBillingNavSection[];
}

const groupSettingsBillingSections = (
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

const useSettingsBillingControlledState = <T,>(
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

const stripSettingsBillingProps = (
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
const useBillingAddonsState = (
  modelAddons: SettingsBillingScreenData["addons"],
  onToggleAddon?: (addonId: string, enabled: boolean) => void,
) => {
  const [overrides, setOverrides] = useState<ReadonlyMap<string, boolean>>(() => new Map());
  const addons = useMemo(
    () =>
      (modelAddons ?? []).map((item) => ({
        ...item,
        enabled: overrides.has(item.id) ? Boolean(overrides.get(item.id)) : item.enabled,
      })),
    [modelAddons, overrides],
  );
  const handleToggleAddon = (addonId: string, enabled: boolean) => {
    setOverrides((prev) => new Map(prev).set(addonId, enabled));
    onToggleAddon?.(addonId, enabled);
  };
  return { addons, handleToggleAddon };
};

const useBillingDetailsCancelState = (
  model: SettingsBillingScreenData,
  onUpdateBillingAddress?: (address: SettingsBillingAddress) => void,
  onUpdatePaymentMethod?: (paymentMethod: SettingsBillingPaymentMethod) => void,
  onCancelSubscription?: () => void,
) => {
  const [addressOverride, setAddressOverride] = useState<SettingsBillingAddress | undefined>();
  const [paymentOverride, setPaymentOverride] = useState<
    SettingsBillingPaymentMethod | undefined
  >();
  const [cancelDialogOpen, setCancelDialogOpen] = useState(false);
  const [canceled, setCanceled] = useState(false);

  return {
    billingAddress: addressOverride ?? model.billingAddress,
    paymentMethod: paymentOverride ?? model.paymentMethod,
    cancelDialogOpen,
    canceled,
    openCancelDialog: () => setCancelDialogOpen(true),
    closeCancelDialog: () => setCancelDialogOpen(false),
    handleUpdateAddress: (next: SettingsBillingAddress) => {
      setAddressOverride(next);
      onUpdateBillingAddress?.(next);
    },
    handleUpdatePayment: (next: SettingsBillingPaymentMethod) => {
      setPaymentOverride(next);
      onUpdatePaymentMethod?.(next);
    },
    handleConfirmCancel: () => {
      setCanceled(true);
      setCancelDialogOpen(false);
      onCancelSubscription?.();
    },
  };
};
interface SettingsBillingSidebarProps {
  heading?: string;
  sections: readonly SettingsBillingNavSection[];
  activeSectionId: string;
  labels: SettingsBillingScreenLabels;
  onSelectSection: (sectionId: string) => void;
}

const SettingsBillingNavGroupBlock = ({
  group,
  activeSectionId,
  onSelectSection,
}: {
  group: SettingsBillingNavGroup;
  activeSectionId: string;
  onSelectSection: (sectionId: string) => void;
}) => (
  <div className="flex flex-col gap-1">
    {group.group && (
      <p className="m-0 px-2 py-0.5 text-[11px] font-medium text-muted-foreground">{group.group}</p>
    )}
    <div className="flex flex-wrap gap-1 @[760px]:flex-col">
      {group.items.map((item) => {
        const isActive = item.id === activeSectionId;
        return (
          <button
            key={item.id}
            type="button"
            aria-current={isActive ? "page" : undefined}
            onClick={() => onSelectSection(item.id)}
            className={settingsBillingNavItemVariants({ active: isActive })}
          >
            <span className="truncate">{item.label}</span>
            {item.badge && (
              <span className="shrink-0 rounded-[5px] bg-secondary px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground">
                {item.badge}
              </span>
            )}
          </button>
        );
      })}
    </div>
  </div>
);

const SettingsBillingSidebar = ({
  heading,
  sections,
  activeSectionId,
  labels,
  onSelectSection,
}: SettingsBillingSidebarProps) => {
  const navId = useId();
  if (sections.length === 0) return null;
  const groups = groupSettingsBillingSections(sections);

  return (
    <div
      data-slot="settings-billing-sidebar"
      className="box-border flex shrink-0 flex-col gap-3 border-b border-border/50 bg-secondary/35 p-3 @[760px]:border-r @[760px]:border-b-0 @[760px]:p-4"
    >
      <p className="m-0 px-2 text-xs font-semibold text-foreground">
        {heading ?? labels.settingsNavHeading}
      </p>
      <nav aria-label={`${labels.settingsNavLabel} (${navId})`} className="flex flex-col gap-3">
        {groups.map((group) => (
          <SettingsBillingNavGroupBlock
            key={group.group || "default"}
            group={group}
            activeSectionId={activeSectionId}
            onSelectSection={onSelectSection}
          />
        ))}
      </nav>
    </div>
  );
};

interface SettingsBillingHeaderProps {
  title?: string;
  subtitle?: string;
  labels: SettingsBillingScreenLabels;
}

const SettingsBillingHeader = ({ title, subtitle, labels }: SettingsBillingHeaderProps) => (
  <header
    data-slot="settings-billing-header"
    className="flex flex-col gap-1 border-b border-border/50 pb-4"
  >
    <h2 className="m-0 text-lg font-semibold tracking-tight text-foreground">
      {title ?? labels.defaultTitle}
    </h2>
    {subtitle && <p className="m-0 text-xs text-muted-foreground">{subtitle}</p>}
  </header>
);
const BillingQuotaRow = ({
  quota,
  labels,
  formatValue,
}: {
  quota: SettingsBillingQuotaItem;
  labels: SettingsBillingScreenLabels;
  formatValue?: (value: number) => string;
}) => {
  const percent = computeSettingsBillingQuotaPercent(quota.used, quota.limit);
  const tone = resolveSettingsBillingQuotaTone(percent);
  const usedText = formatSettingsBillingNumber(quota.used, formatValue);
  const limitText = formatSettingsBillingNumber(quota.limit, formatValue);

  return (
    <li
      data-slot="settings-billing-quota-row"
      className="flex flex-col gap-1.5 py-2.5 first:pt-0 last:pb-0"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="font-medium text-foreground">{quota.label}</span>
        <span className="font-mono text-[11px] tabular-nums text-muted-foreground">
          {labels.quotaUsageText(usedText, limitText, quota.unit)}
        </span>
      </div>
      <progress value={percent} max={100} aria-label={quota.label} className="sr-only" />
      <div aria-hidden="true" className="h-1.5 w-full overflow-hidden rounded-full bg-secondary">
        <div
          className={settingsBillingQuotaFillVariants({ tone })}
          style={{ width: `${percent}%` }}
        />
      </div>
      {quota.helper && <p className="m-0 text-[11px] text-muted-foreground">{quota.helper}</p>}
    </li>
  );
};

const BillingOverviewSummaryRow = ({
  subscription,
  canceled,
  labels,
  formatValue,
}: {
  subscription: SettingsBillingSubscriptionSummary;
  canceled: boolean;
  labels: SettingsBillingScreenLabels;
  formatValue?: (value: number) => string;
}) => {
  const amountText = formatSettingsBillingCurrency(
    subscription.upcomingAmount,
    subscription.currencySymbol,
    formatValue,
  );
  const cycleText =
    subscription.cycle === "yearly" ? labels.yearlyCycleLabel : labels.monthlyCycleLabel;

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-4">
      <div className="flex min-w-0 flex-col gap-1.5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm font-semibold text-foreground">{subscription.planName}</span>
          <span
            className={settingsBillingBadgeVariants({ tone: canceled ? "warning" : "success" })}
          >
            {canceled
              ? labels.canceledBadge
              : (subscription.statusLabel ?? labels.currentPlanBadge)}
          </span>
          <span className={settingsBillingBadgeVariants({ tone: "muted" })}>{cycleText}</span>
        </div>
        <span className="inline-flex items-center gap-1.5 font-mono text-[11px] tabular-nums text-muted-foreground">
          <Calendar className="size-3 shrink-0" aria-hidden="true" />
          {labels.nextBillingDatePrefix(subscription.nextBillingDate)}
        </span>
      </div>
      <div className="flex flex-col items-start gap-0.5 rounded-[10px] bg-secondary/45 px-3.5 py-2 @[640px]:items-end">
        <span className="text-[11px] text-muted-foreground">{labels.upcomingInvoiceLabel}</span>
        <span className="font-mono text-base font-semibold tabular-nums text-foreground">
          {amountText}
        </span>
      </div>
    </div>
  );
};

const BillingOverviewSeatsRow = ({
  seatsUsed,
  seatsTotal,
  labels,
  formatValue,
}: {
  seatsUsed?: number;
  seatsTotal?: number;
  labels: SettingsBillingScreenLabels;
  formatValue?: (value: number) => string;
}) => {
  if (seatsUsed === undefined || seatsTotal === undefined) return null;
  return (
    <div className="px-4 py-3">
      <div className="flex items-center gap-2 rounded-[10px] bg-secondary/45 px-3 py-2 text-xs text-foreground">
        <Users className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
        <span className="font-mono tabular-nums">
          {labels.seatsUsageText(
            formatSettingsBillingNumber(seatsUsed, formatValue),
            formatSettingsBillingNumber(seatsTotal, formatValue),
          )}
        </span>
      </div>
    </div>
  );
};

const BillingOverviewQuotasBlock = ({
  quotas,
  labels,
  formatValue,
}: {
  quotas: readonly SettingsBillingQuotaItem[];
  labels: SettingsBillingScreenLabels;
  formatValue?: (value: number) => string;
}) => {
  if (quotas.length === 0) return null;
  return (
    <div className="flex flex-col gap-2.5 px-4 py-3.5">
      <h3 className="m-0 text-xs font-medium text-muted-foreground">{labels.quotasTitle}</h3>
      <ul className="m-0 flex list-none flex-col divide-y divide-border/50 p-0">
        {quotas.map((quota) => (
          <BillingQuotaRow key={quota.id} quota={quota} labels={labels} formatValue={formatValue} />
        ))}
      </ul>
    </div>
  );
};

interface SettingsBillingOverviewSectionProps {
  subscription?: SettingsBillingSubscriptionSummary;
  canceled: boolean;
  labels: SettingsBillingScreenLabels;
  formatValue?: (value: number) => string;
}

const SettingsBillingOverviewSection = ({
  subscription,
  canceled,
  labels,
  formatValue,
}: SettingsBillingOverviewSectionProps) => {
  if (!subscription) return null;
  const quotas = subscription.quotas ?? [];

  return (
    <section
      data-slot="settings-billing-overview-section"
      className="flex min-w-0 flex-col gap-2.5"
    >
      <div className="flex flex-col gap-0.5">
        <h2 className="m-0 text-sm font-semibold text-foreground">{labels.overviewSectionTitle}</h2>
        <p className="m-0 text-xs text-muted-foreground">{labels.overviewSectionDescription}</p>
      </div>
      <div className={cn(settingsBillingCardClass, "divide-y divide-border/50")}>
        <BillingOverviewSummaryRow
          subscription={subscription}
          canceled={canceled}
          labels={labels}
          formatValue={formatValue}
        />
        <BillingOverviewSeatsRow
          seatsUsed={subscription.seatsUsed}
          seatsTotal={subscription.seatsTotal}
          labels={labels}
          formatValue={formatValue}
        />
        <BillingOverviewQuotasBlock quotas={quotas} labels={labels} formatValue={formatValue} />
      </div>
    </section>
  );
};
const BillingAddonPriceControl = ({
  addon,
  billingCycle,
  labels,
  formatValue,
  onToggle,
}: {
  addon: SettingsBillingAddonItem;
  billingCycle: SettingsBillingCycle;
  labels: SettingsBillingScreenLabels;
  formatValue?: (value: number) => string;
  onToggle: () => void;
}) => {
  const isYearly = billingCycle === "yearly";
  const priceText = formatSettingsBillingCurrency(
    isYearly ? addon.yearlyPrice : addon.monthlyPrice,
    addon.currencySymbol,
    formatValue,
  );
  const unit = addon.unitLabel ?? (isYearly ? labels.perYearSuffix : labels.perMonthSuffix);

  return (
    <div className="flex items-center gap-3">
      <span className="font-mono text-xs font-medium tabular-nums text-foreground">
        {priceText}
        <span className="ml-1 font-sans text-[11px] font-normal text-muted-foreground">{unit}</span>
      </span>
      <button
        type="button"
        role="switch"
        aria-checked={addon.enabled}
        aria-label={addon.name}
        onClick={onToggle}
        className={settingsBillingSwitchTrackVariants({ checked: addon.enabled })}
      >
        <span className={settingsBillingSwitchThumbVariants({ checked: addon.enabled })} />
      </button>
    </div>
  );
};

const BillingAddonRow = ({
  addon,
  billingCycle,
  labels,
  formatValue,
  onToggle,
}: {
  addon: SettingsBillingAddonItem;
  billingCycle: SettingsBillingCycle;
  labels: SettingsBillingScreenLabels;
  formatValue?: (value: number) => string;
  onToggle: () => void;
}) => (
  <li
    data-slot="settings-billing-addon-row"
    data-addon-id={addon.id}
    className="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5"
  >
    <div className="flex min-w-0 flex-1 flex-col gap-0.5">
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-medium text-foreground">{addon.name}</span>
        <span
          className={settingsBillingBadgeVariants({ tone: addon.enabled ? "success" : "muted" })}
        >
          {addon.enabled ? labels.addonEnabledBadge : labels.addonDisabledBadge}
        </span>
      </div>
      {addon.description && (
        <p className="m-0 text-xs text-muted-foreground">{addon.description}</p>
      )}
    </div>
    <BillingAddonPriceControl
      addon={addon}
      billingCycle={billingCycle}
      labels={labels}
      formatValue={formatValue}
      onToggle={onToggle}
    />
  </li>
);

interface SettingsBillingAddonsSectionProps {
  addons: readonly SettingsBillingAddonItem[];
  billingCycle: SettingsBillingCycle;
  labels: SettingsBillingScreenLabels;
  formatValue?: (value: number) => string;
  onToggleAddon: (addonId: string, enabled: boolean) => void;
}

const SettingsBillingAddonsSection = ({
  addons,
  billingCycle,
  labels,
  formatValue,
  onToggleAddon,
}: SettingsBillingAddonsSectionProps) => {
  if (addons.length === 0) return null;

  return (
    <section data-slot="settings-billing-addons-section" className="flex min-w-0 flex-col gap-2.5">
      <div className="flex flex-col gap-0.5">
        <h2 className="m-0 text-sm font-semibold text-foreground">{labels.addonsSectionTitle}</h2>
        <p className="m-0 text-xs text-muted-foreground">{labels.addonsSectionDescription}</p>
      </div>
      <div className={settingsBillingCardClass}>
        <ul className="m-0 flex list-none flex-col divide-y divide-border/50 p-0">
          {addons.map((addon) => (
            <BillingAddonRow
              key={addon.id}
              addon={addon}
              billingCycle={billingCycle}
              labels={labels}
              formatValue={formatValue}
              onToggle={() => onToggleAddon(addon.id, !addon.enabled)}
            />
          ))}
        </ul>
      </div>
    </section>
  );
};
const BillingCycleToggle = ({
  billingCycle,
  yearlySavingsBadge,
  labels,
  onChangeCycle,
}: {
  billingCycle: SettingsBillingCycle;
  yearlySavingsBadge?: string;
  labels: SettingsBillingScreenLabels;
  onChangeCycle: (cycle: SettingsBillingCycle) => void;
}) => (
  <fieldset
    data-slot="settings-billing-cycle-toggle"
    className="m-0 inline-flex h-7 shrink-0 items-center gap-0.5 rounded-lg border-0 bg-secondary/60 p-0.5"
  >
    <legend className="sr-only">{labels.billingCycleGroupLabel}</legend>
    <button
      type="button"
      aria-pressed={billingCycle === "monthly"}
      onClick={() => onChangeCycle("monthly")}
      className={settingsBillingCycleBtnVariants({ active: billingCycle === "monthly" })}
    >
      {labels.monthlyCycleLabel}
    </button>
    <button
      type="button"
      aria-pressed={billingCycle === "yearly"}
      onClick={() => onChangeCycle("yearly")}
      className={settingsBillingCycleBtnVariants({ active: billingCycle === "yearly" })}
    >
      <span>{labels.yearlyCycleLabel}</span>
      {yearlySavingsBadge && (
        <span className={settingsBillingBadgeVariants({ tone: "success" })}>
          {yearlySavingsBadge}
        </span>
      )}
    </button>
  </fieldset>
);

const BillingPlanBadge = ({
  selected,
  badge,
  currentLabel,
}: {
  selected: boolean;
  badge?: string;
  currentLabel: string;
}) => {
  if (selected) {
    return (
      <span className={settingsBillingBadgeVariants({ tone: "success" })}>{currentLabel}</span>
    );
  }
  if (!badge) return null;
  return <span className={settingsBillingBadgeVariants({ tone: "muted" })}>{badge}</span>;
};

const BillingPlanFeatures = ({ features }: { features?: readonly string[] }) => {
  if (!features?.length) return null;
  return (
    <ul className="m-0 flex list-none flex-col gap-1.5 p-0 pt-2 text-xs text-muted-foreground">
      {features.map((feature) => (
        <li key={feature} className="flex items-start gap-1.5">
          <Check className="mt-0.5 size-3.5 shrink-0 text-foreground" aria-hidden="true" />
          <span>{feature}</span>
        </li>
      ))}
    </ul>
  );
};

const BillingPlanPriceHeader = ({
  plan,
  billingCycle,
  selected,
  labels,
  formatValue,
}: {
  plan: SettingsBillingPlanOption;
  billingCycle: SettingsBillingCycle;
  selected: boolean;
  labels: SettingsBillingScreenLabels;
  formatValue?: (value: number) => string;
}) => {
  const isYearly = billingCycle === "yearly";
  const priceText = formatSettingsBillingCurrency(
    isYearly ? plan.yearlyPrice : plan.monthlyPrice,
    plan.currencySymbol,
    formatValue,
  );

  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="m-0 text-sm font-semibold text-foreground">{plan.name}</h3>
        <BillingPlanBadge
          selected={selected}
          badge={plan.badge}
          currentLabel={labels.currentPlanBadge}
        />
      </div>
      {plan.description && <p className="m-0 text-xs text-muted-foreground">{plan.description}</p>}
      <div className="flex items-baseline gap-1 pt-1">
        <span className="font-mono text-xl font-semibold tabular-nums text-foreground">
          {priceText}
        </span>
        <span className="text-xs text-muted-foreground">
          {isYearly ? labels.perYearSuffix : labels.perMonthSuffix}
        </span>
      </div>
      <BillingPlanFeatures features={plan.features} />
    </div>
  );
};

const BillingPlanCard = ({
  plan,
  billingCycle,
  selected,
  labels,
  formatValue,
  onSelect,
}: {
  plan: SettingsBillingPlanOption;
  billingCycle: SettingsBillingCycle;
  selected: boolean;
  labels: SettingsBillingScreenLabels;
  formatValue?: (value: number) => string;
  onSelect: () => void;
}) => {
  const actionLabel = selected ? labels.selectedPlanAction : labels.selectPlanAction;

  return (
    <article
      data-slot="settings-billing-plan-card"
      data-plan-id={plan.id}
      className={settingsBillingPlanCardVariants({ selected })}
    >
      <BillingPlanPriceHeader
        plan={plan}
        billingCycle={billingCycle}
        selected={selected}
        labels={labels}
        formatValue={formatValue}
      />
      <button
        type="button"
        disabled={selected}
        aria-label={`${plan.name} - ${actionLabel}`}
        onClick={onSelect}
        className={selected ? settingsBillingSecondaryBtnClass : settingsBillingPrimaryBtnClass}
      >
        {actionLabel}
      </button>
    </article>
  );
};

interface SettingsBillingPlansSectionProps {
  plans: readonly SettingsBillingPlanOption[];
  billingCycle: SettingsBillingCycle;
  yearlySavingsBadge?: string;
  selectedPlanId: string;
  labels: SettingsBillingScreenLabels;
  formatValue?: (value: number) => string;
  onChangeCycle: (cycle: SettingsBillingCycle) => void;
  onSelectPlan: (planId: string) => void;
}

const SettingsBillingPlansSection = ({
  plans,
  billingCycle,
  yearlySavingsBadge,
  selectedPlanId,
  labels,
  formatValue,
  onChangeCycle,
  onSelectPlan,
}: SettingsBillingPlansSectionProps) => {
  if (plans.length === 0) return null;

  return (
    <section data-slot="settings-billing-plans-section" className="flex min-w-0 flex-col gap-2.5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="flex min-w-0 flex-col gap-0.5">
          <h2 className="m-0 text-sm font-semibold text-foreground">{labels.plansSectionTitle}</h2>
          <p className="m-0 text-xs text-muted-foreground">{labels.plansSectionDescription}</p>
        </div>
        <BillingCycleToggle
          billingCycle={billingCycle}
          yearlySavingsBadge={yearlySavingsBadge}
          labels={labels}
          onChangeCycle={onChangeCycle}
        />
      </div>
      <div className="grid grid-cols-1 gap-3 @[640px]:grid-cols-3">
        {plans.map((plan) => (
          <BillingPlanCard
            key={plan.id}
            plan={plan}
            billingCycle={billingCycle}
            selected={plan.id === selectedPlanId}
            labels={labels}
            formatValue={formatValue}
            onSelect={() => onSelectPlan(plan.id)}
          />
        ))}
      </div>
    </section>
  );
};
const BillingLabeledInput = ({
  label,
  value,
  onChange,
  type = "text",
  maxLength,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: "text" | "email";
  maxLength?: number;
}) => {
  const inputId = useId();
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={inputId} className="text-[11px] font-medium text-muted-foreground">
        {label}
      </label>
      <input
        id={inputId}
        type={type}
        value={value}
        maxLength={maxLength}
        onChange={(event) => onChange(event.target.value)}
        className={settingsBillingInputClass}
      />
    </div>
  );
};

const BillingAddressFields = ({
  draft,
  labels,
  onPatch,
}: {
  draft: SettingsBillingAddress;
  labels: SettingsBillingScreenLabels;
  onPatch: (next: Partial<SettingsBillingAddress>) => void;
}) => (
  <div className="grid grid-cols-1 gap-2.5 @[520px]:grid-cols-2">
    <BillingLabeledInput
      label={labels.companyFieldLabel}
      value={draft.companyName}
      onChange={(companyName) => onPatch({ companyName })}
    />
    <BillingLabeledInput
      label={labels.billingEmailFieldLabel}
      type="email"
      value={draft.email}
      onChange={(email) => onPatch({ email })}
    />
    <BillingLabeledInput
      label={labels.addressLineFieldLabel}
      value={draft.addressLine}
      onChange={(addressLine) => onPatch({ addressLine })}
    />
    <BillingLabeledInput
      label={labels.cityRegionFieldLabel}
      value={draft.cityRegion}
      onChange={(cityRegion) => onPatch({ cityRegion })}
    />
    <BillingLabeledInput
      label={labels.countryFieldLabel}
      value={draft.country}
      onChange={(country) => onPatch({ country })}
    />
    <BillingLabeledInput
      label={labels.taxIdFieldLabel}
      value={draft.taxId ?? ""}
      onChange={(taxId) => onPatch({ taxId })}
    />
  </div>
);

const BillingAddressEditForm = ({
  initialValue,
  labels,
  onCancel,
  onSave,
}: {
  initialValue: SettingsBillingAddress;
  labels: SettingsBillingScreenLabels;
  onCancel: () => void;
  onSave: (next: SettingsBillingAddress) => void;
}) => {
  const [draft, setDraft] = useState<SettingsBillingAddress>(initialValue);
  const patch = (next: Partial<SettingsBillingAddress>) =>
    setDraft((prev) => ({ ...prev, ...next }));

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        onSave(draft);
      }}
      className="flex flex-col gap-2.5"
    >
      <BillingAddressFields draft={draft} labels={labels} onPatch={patch} />
      <div className="flex items-center justify-end gap-2 pt-1">
        <button type="button" onClick={onCancel} className={settingsBillingSecondaryBtnClass}>
          {labels.cancelAction}
        </button>
        <button type="submit" className={settingsBillingPrimaryBtnClass}>
          {labels.saveBillingAddressAction}
        </button>
      </div>
    </form>
  );
};

const BillingAddressSummary = ({
  address,
  saved,
  labels,
}: {
  address: SettingsBillingAddress;
  saved: boolean;
  labels: SettingsBillingScreenLabels;
}) => (
  <div className="flex flex-col gap-1 text-xs text-muted-foreground">
    <span className="font-medium text-foreground">{address.companyName}</span>
    <span>{address.email}</span>
    <span>
      {address.addressLine} · {address.cityRegion}
      {address.postalCode ? ` ${address.postalCode}` : ""} · {address.country}
    </span>
    {address.taxId && <span className="font-mono text-[11px]">{address.taxId}</span>}
    {saved && (
      <span className="mt-1 inline-flex items-center gap-1 text-[11px] text-success">
        <Check className="size-3" aria-hidden="true" />
        {labels.savedNotice}
      </span>
    )}
  </div>
);

const BillingAddressCardHeader = ({
  editing,
  labels,
  onStartEdit,
}: {
  editing: boolean;
  labels: SettingsBillingScreenLabels;
  onStartEdit: () => void;
}) => (
  <div className="flex items-center justify-between gap-2">
    <div className="flex items-center gap-2">
      <Building2 className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
      <h3 className="m-0 text-xs font-semibold text-foreground">{labels.billingAddressTitle}</h3>
    </div>
    {!editing && (
      <button type="button" onClick={onStartEdit} className={settingsBillingSecondaryBtnClass}>
        <Pencil className="size-3" aria-hidden="true" />
        {labels.editBillingAddressAction}
      </button>
    )}
  </div>
);

const BillingAddressCard = ({
  address,
  labels,
  onSaveAddress,
}: {
  address: SettingsBillingAddress;
  labels: SettingsBillingScreenLabels;
  onSaveAddress: (next: SettingsBillingAddress) => void;
}) => {
  const [editing, setEditing] = useState(false);
  const [saved, setSaved] = useState(false);

  return (
    <div
      data-slot="settings-billing-address-card"
      className="flex min-w-0 flex-col gap-3 px-4 py-4"
    >
      <BillingAddressCardHeader
        editing={editing}
        labels={labels}
        onStartEdit={() => {
          setSaved(false);
          setEditing(true);
        }}
      />
      {editing ? (
        <BillingAddressEditForm
          initialValue={address}
          labels={labels}
          onCancel={() => setEditing(false)}
          onSave={(next) => {
            onSaveAddress(next);
            setEditing(false);
            setSaved(true);
          }}
        />
      ) : (
        <BillingAddressSummary address={address} saved={saved} labels={labels} />
      )}
    </div>
  );
};
const BillingPaymentFields = ({
  draft,
  labels,
  onPatch,
}: {
  draft: SettingsBillingPaymentMethod;
  labels: SettingsBillingScreenLabels;
  onPatch: (next: Partial<SettingsBillingPaymentMethod>) => void;
}) => (
  <div className="grid grid-cols-1 gap-2.5 @[520px]:grid-cols-2">
    <BillingLabeledInput
      label={labels.cardBrandFieldLabel}
      value={draft.brand}
      onChange={(brand) => onPatch({ brand })}
    />
    <BillingLabeledInput
      label={labels.cardLast4FieldLabel}
      value={draft.last4}
      maxLength={4}
      onChange={(last4) => onPatch({ last4 })}
    />
    <BillingLabeledInput
      label={labels.cardHolderFieldLabel}
      value={draft.holderName ?? ""}
      onChange={(holderName) => onPatch({ holderName })}
    />
    <BillingLabeledInput
      label={labels.cardExpiryFieldLabel}
      value={draft.expiry}
      maxLength={7}
      onChange={(expiry) => onPatch({ expiry })}
    />
  </div>
);

const BillingPaymentEditForm = ({
  initialValue,
  labels,
  onCancel,
  onSave,
}: {
  initialValue: SettingsBillingPaymentMethod;
  labels: SettingsBillingScreenLabels;
  onCancel: () => void;
  onSave: (next: SettingsBillingPaymentMethod) => void;
}) => {
  const [draft, setDraft] = useState<SettingsBillingPaymentMethod>(initialValue);
  const patch = (next: Partial<SettingsBillingPaymentMethod>) =>
    setDraft((prev) => ({ ...prev, ...next }));

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        onSave(draft);
      }}
      className="flex flex-col gap-2.5"
    >
      <BillingPaymentFields draft={draft} labels={labels} onPatch={patch} />
      <div className="flex items-center justify-end gap-2 pt-1">
        <button type="button" onClick={onCancel} className={settingsBillingSecondaryBtnClass}>
          {labels.cancelAction}
        </button>
        <button type="submit" className={settingsBillingPrimaryBtnClass}>
          {labels.savePaymentMethodAction}
        </button>
      </div>
    </form>
  );
};

const BillingPaymentSummary = ({
  paymentMethod,
  saved,
  labels,
}: {
  paymentMethod: SettingsBillingPaymentMethod;
  saved: boolean;
  labels: SettingsBillingScreenLabels;
}) => (
  <div className="flex flex-col gap-1 text-xs text-muted-foreground">
    <span className="font-medium text-foreground">
      {paymentMethod.brand} ·{" "}
      <span className="font-mono">{labels.cardEndingPrefix(paymentMethod.last4)}</span>
    </span>
    {paymentMethod.holderName && <span>{paymentMethod.holderName}</span>}
    <span>{labels.cardExpiryPrefix(paymentMethod.expiry)}</span>
    {saved && (
      <span className="mt-1 inline-flex items-center gap-1 text-[11px] text-success">
        <Check className="size-3" aria-hidden="true" />
        {labels.savedNotice}
      </span>
    )}
  </div>
);

const BillingPaymentCardHeader = ({
  isDefault,
  editing,
  labels,
  onStartEdit,
}: {
  isDefault?: boolean;
  editing: boolean;
  labels: SettingsBillingScreenLabels;
  onStartEdit: () => void;
}) => (
  <div className="flex items-center justify-between gap-2">
    <div className="flex items-center gap-2">
      <CreditCard className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
      <h3 className="m-0 text-xs font-semibold text-foreground">{labels.paymentMethodTitle}</h3>
      {isDefault && (
        <span className={settingsBillingBadgeVariants({ tone: "success" })}>
          {labels.defaultPaymentBadge}
        </span>
      )}
    </div>
    {!editing && (
      <button type="button" onClick={onStartEdit} className={settingsBillingSecondaryBtnClass}>
        <Pencil className="size-3" aria-hidden="true" />
        {labels.updatePaymentMethodAction}
      </button>
    )}
  </div>
);

const BillingPaymentCard = ({
  paymentMethod,
  labels,
  onSavePayment,
}: {
  paymentMethod: SettingsBillingPaymentMethod;
  labels: SettingsBillingScreenLabels;
  onSavePayment: (next: SettingsBillingPaymentMethod) => void;
}) => {
  const [editing, setEditing] = useState(false);
  const [saved, setSaved] = useState(false);

  return (
    <div
      data-slot="settings-billing-payment-card"
      className="flex min-w-0 flex-col gap-3 px-4 py-4"
    >
      <BillingPaymentCardHeader
        isDefault={paymentMethod.isDefault}
        editing={editing}
        labels={labels}
        onStartEdit={() => {
          setSaved(false);
          setEditing(true);
        }}
      />
      {editing ? (
        <BillingPaymentEditForm
          initialValue={paymentMethod}
          labels={labels}
          onCancel={() => setEditing(false)}
          onSave={(next) => {
            onSavePayment(next);
            setEditing(false);
            setSaved(true);
          }}
        />
      ) : (
        <BillingPaymentSummary paymentMethod={paymentMethod} saved={saved} labels={labels} />
      )}
    </div>
  );
};

interface SettingsBillingDetailsSectionProps {
  billingAddress?: SettingsBillingAddress;
  paymentMethod?: SettingsBillingPaymentMethod;
  labels: SettingsBillingScreenLabels;
  onUpdateBillingAddress: (address: SettingsBillingAddress) => void;
  onUpdatePaymentMethod: (paymentMethod: SettingsBillingPaymentMethod) => void;
}

const SettingsBillingDetailsSection = ({
  billingAddress,
  paymentMethod,
  labels,
  onUpdateBillingAddress,
  onUpdatePaymentMethod,
}: SettingsBillingDetailsSectionProps) => {
  if (!billingAddress && !paymentMethod) return null;

  return (
    <section data-slot="settings-billing-details-section" className="flex min-w-0 flex-col gap-2.5">
      <div className="flex flex-col gap-0.5">
        <h2 className="m-0 text-sm font-semibold text-foreground">
          {labels.billingDetailsSectionTitle}
        </h2>
        <p className="m-0 text-xs text-muted-foreground">
          {labels.billingDetailsSectionDescription}
        </p>
      </div>
      <div className={cn(settingsBillingCardClass, "divide-y divide-border/50")}>
        {billingAddress && (
          <BillingAddressCard
            address={billingAddress}
            labels={labels}
            onSaveAddress={onUpdateBillingAddress}
          />
        )}
        {paymentMethod && (
          <BillingPaymentCard
            paymentMethod={paymentMethod}
            labels={labels}
            onSavePayment={onUpdatePaymentMethod}
          />
        )}
      </div>
    </section>
  );
};
const BillingInvoiceActionCell = ({
  invoiceNumber,
  labels,
  onDownload,
}: {
  invoiceNumber: string;
  labels: SettingsBillingScreenLabels;
  onDownload: () => void;
}) => (
  <td className="px-4 py-3 text-right whitespace-nowrap">
    <button
      type="button"
      aria-label={labels.downloadInvoiceAriaLabel(invoiceNumber)}
      onClick={onDownload}
      className={settingsBillingSecondaryBtnClass}
    >
      <Download className="size-3.5" aria-hidden="true" />
      {labels.downloadInvoiceAction}
    </button>
  </td>
);

const BillingInvoiceRow = ({
  invoice,
  labels,
  formatValue,
  onDownload,
}: {
  invoice: SettingsBillingInvoiceItem;
  labels: SettingsBillingScreenLabels;
  formatValue?: (value: number) => string;
  onDownload: () => void;
}) => {
  const tone = resolveSettingsBillingInvoiceTone(invoice.status);
  const statusLabel = resolveSettingsBillingInvoiceStatusLabel(invoice.status, labels);
  const amount = formatSettingsBillingCurrency(invoice.amount, invoice.currencySymbol, formatValue);

  return (
    <tr
      data-slot="settings-billing-invoice-row"
      data-invoice-id={invoice.id}
      className="border-b border-border/50 last:border-b-0"
    >
      <td className="px-4 py-3 font-mono text-xs font-medium text-foreground tabular-nums">
        <div>{invoice.number}</div>
        {invoice.periodLabel && (
          <div className="font-sans text-[11px] font-normal text-muted-foreground">
            {invoice.periodLabel}
          </div>
        )}
      </td>
      <td className="px-4 py-3 font-mono text-xs whitespace-nowrap text-muted-foreground tabular-nums">
        {invoice.issuedAt}
      </td>
      <td className="px-4 py-3 font-mono text-xs whitespace-nowrap text-foreground tabular-nums">
        {amount}
      </td>
      <td className="px-4 py-3 whitespace-nowrap">
        <span className={settingsBillingBadgeVariants({ tone })}>{statusLabel}</span>
      </td>
      <BillingInvoiceActionCell
        invoiceNumber={invoice.number}
        labels={labels}
        onDownload={onDownload}
      />
    </tr>
  );
};

const BillingInvoicesTable = ({
  invoices,
  labels,
  formatValue,
  onDownloadInvoice,
}: {
  invoices: readonly SettingsBillingInvoiceItem[];
  labels: SettingsBillingScreenLabels;
  formatValue?: (value: number) => string;
  onDownloadInvoice: (invoiceId: string) => void;
}) => (
  <div className={settingsBillingCardClass}>
    <div
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
      tabIndex={0}
      className="overflow-x-auto outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring"
    >
      <table className="w-full border-collapse text-left">
        <thead>
          <tr className="border-b border-border/50 text-[11px] font-medium text-muted-foreground">
            <th className="px-4 py-2.5 font-medium">{labels.invoiceNumberColumn}</th>
            <th className="px-4 py-2.5 font-medium">{labels.invoiceDateColumn}</th>
            <th className="px-4 py-2.5 font-medium">{labels.invoiceAmountColumn}</th>
            <th className="px-4 py-2.5 font-medium">{labels.invoiceStatusColumn}</th>
            <th className="px-4 py-2.5 text-right font-medium">{labels.invoiceActionColumn}</th>
          </tr>
        </thead>
        <tbody>
          {invoices.map((invoice) => (
            <BillingInvoiceRow
              key={invoice.id}
              invoice={invoice}
              labels={labels}
              formatValue={formatValue}
              onDownload={() => onDownloadInvoice(invoice.id)}
            />
          ))}
        </tbody>
      </table>
    </div>
  </div>
);

interface SettingsBillingInvoicesSectionProps {
  invoices: readonly SettingsBillingInvoiceItem[];
  labels: SettingsBillingScreenLabels;
  formatValue?: (value: number) => string;
  onDownloadInvoice: (invoiceId: string) => void;
}

const SettingsBillingInvoicesSection = ({
  invoices,
  labels,
  formatValue,
  onDownloadInvoice,
}: SettingsBillingInvoicesSectionProps) => (
  <section data-slot="settings-billing-invoices-section" className="flex min-w-0 flex-col gap-2.5">
    <div className="flex flex-col gap-0.5">
      <h2 className="m-0 text-sm font-semibold text-foreground">{labels.invoicesSectionTitle}</h2>
      <p className="m-0 text-xs text-muted-foreground">{labels.invoicesSectionDescription}</p>
    </div>
    {invoices.length === 0 ? (
      <p className="m-0 rounded-[10px] bg-secondary/45 px-4 py-5 text-center text-xs text-muted-foreground">
        {labels.invoicesEmpty}
      </p>
    ) : (
      <BillingInvoicesTable
        invoices={invoices}
        labels={labels}
        formatValue={formatValue}
        onDownloadInvoice={onDownloadInvoice}
      />
    )}
  </section>
);

interface SettingsBillingCancelSectionProps {
  subscription?: SettingsBillingSubscriptionSummary;
  canceled: boolean;
  labels: SettingsBillingScreenLabels;
  onOpenCancelDialog: () => void;
}

const SettingsBillingCancelSection = ({
  subscription,
  canceled,
  labels,
  onOpenCancelDialog,
}: SettingsBillingCancelSectionProps) => {
  if (!subscription) return null;

  return (
    <section data-slot="settings-billing-cancel-section" className="flex min-w-0 flex-col gap-2.5">
      <div className="flex flex-wrap items-center gap-2">
        <h2 className="m-0 text-sm font-semibold text-destructive">{labels.cancelSectionTitle}</h2>
        {canceled && (
          <span className={settingsBillingBadgeVariants({ tone: "warning" })}>
            {labels.canceledBadge}
          </span>
        )}
      </div>
      <div className={cn(settingsBillingDangerCardClass, "px-4 py-4")}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <p className="m-0 text-xs text-muted-foreground">
              {subscription.cancelNote ?? labels.cancelSectionDescription}
            </p>
            {canceled && (
              <span className="text-[11px] font-medium text-warning">{labels.canceledNotice}</span>
            )}
          </div>
          <button
            type="button"
            disabled={canceled}
            data-slot="settings-billing-cancel-trigger"
            onClick={onOpenCancelDialog}
            className={settingsBillingDangerGhostBtnClass}
          >
            {labels.cancelSubscriptionAction}
          </button>
        </div>
      </div>
    </section>
  );
};

const BillingCancelDialogHeader = ({
  titleId,
  labels,
  onClose,
}: {
  titleId: string;
  labels: SettingsBillingScreenLabels;
  onClose: () => void;
}) => (
  <div className="flex items-start justify-between gap-2">
    <div className="flex items-center gap-2">
      <span className="inline-flex size-7 shrink-0 items-center justify-center rounded-lg bg-destructive/12 text-destructive">
        <AlertTriangle className="size-4" aria-hidden="true" />
      </span>
      <h2 id={titleId} className="m-0 text-sm font-semibold text-foreground">
        {labels.cancelDialogTitle}
      </h2>
    </div>
    <button
      type="button"
      aria-label={labels.cancelAction}
      onClick={onClose}
      className="box-border inline-flex size-7 cursor-pointer appearance-none items-center justify-center rounded-md border-0 bg-transparent text-muted-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-secondary/60 hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring motion-reduce:transition-none"
    >
      <X className="size-4" aria-hidden="true" />
    </button>
  </div>
);

interface SettingsBillingCancelDialogProps {
  open: boolean;
  planName: string;
  nextBillingDate: string;
  labels: SettingsBillingScreenLabels;
  onClose: () => void;
  onConfirm: () => void;
}

const SettingsBillingCancelDialog = ({
  open,
  planName,
  nextBillingDate,
  labels,
  onClose,
  onConfirm,
}: SettingsBillingCancelDialogProps) => {
  const titleId = useId();
  if (!open) return null;

  return (
    <div className="absolute inset-0 z-(--ui-z-modal) flex items-center justify-center bg-foreground/20 p-4">
      <dialog
        open
        aria-labelledby={titleId}
        data-slot="settings-billing-cancel-dialog"
        className="static m-0 box-border flex w-full max-w-md flex-col gap-4 rounded-2xl border-0 bg-card p-5 text-foreground shadow-[0_0_0_0.5px_var(--ui-border),var(--ui-shadow-lg)]"
      >
        <BillingCancelDialogHeader titleId={titleId} labels={labels} onClose={onClose} />
        <p className="m-0 text-xs leading-relaxed text-muted-foreground">
          {labels.cancelDialogDescription(planName, nextBillingDate)}
        </p>
        <div className="flex items-center justify-end gap-2">
          <button type="button" onClick={onClose} className={settingsBillingSecondaryBtnClass}>
            {labels.cancelDialogKeepAction}
          </button>
          <button
            type="button"
            data-slot="settings-billing-cancel-confirm"
            onClick={onConfirm}
            className={settingsBillingDangerSolidBtnClass}
          >
            {labels.cancelDialogConfirmAction}
          </button>
        </div>
      </dialog>
    </div>
  );
};
const useSettingsBillingState = <TSource,>(props: SettingsBillingScreenProps<TSource>) => {
  const adapted = useAdaptedData<SettingsBillingScreenData, TSource>(props);
  const model = useMemo<SettingsBillingScreenData>(() => adapted ?? {}, [adapted]);
  const labels = useMemo<SettingsBillingScreenLabels>(
    () => ({ ...DEFAULT_SETTINGS_BILLING_LABELS, ...props.labels }),
    [props.labels],
  );
  const sections = useMemo(() => model.settingsSections ?? [], [model.settingsSections]);
  const defaultSection =
    props.defaultActiveSettingsSection ?? model.activeSettingsSection ?? sections[0]?.id ?? "";
  const [activeSection, setActiveSection] = useSettingsBillingControlledState(
    props.activeSettingsSection,
    defaultSection,
    props.onSelectSettingsSection,
  );
  const [billingCycle, setBillingCycle] = useSettingsBillingControlledState<SettingsBillingCycle>(
    props.billingCycle,
    resolveDefaultSettingsBillingCycle(props.defaultBillingCycle, model),
    props.onBillingCycleChange,
  );
  const [selectedPlanId, setSelectedPlanId] = useSettingsBillingControlledState(
    props.selectedPlanId,
    resolveDefaultSettingsBillingPlanId(props.defaultSelectedPlanId, model),
    (planId) => props.onSelectPlan?.(planId, billingCycle),
  );
  const addonsState = useBillingAddonsState(model.addons, props.onToggleAddon);
  const detailsState = useBillingDetailsCancelState(
    model,
    props.onUpdateBillingAddress,
    props.onUpdatePaymentMethod,
    props.onCancelSubscription,
  );

  return {
    model,
    labels,
    sections,
    activeSection,
    setActiveSection,
    billingCycle,
    setBillingCycle,
    selectedPlanId,
    setSelectedPlanId,
    addonsState,
    detailsState,
    resolvedStatus: resolveDataStatus(props.status, isSettingsBillingDataEmpty(adapted)),
  };
};

const SettingsBillingTopSections = ({
  state,
  formatValue,
}: {
  state: ReturnType<typeof useSettingsBillingState>;
  formatValue?: (value: number) => string;
}) => (
  <>
    <SettingsBillingOverviewSection
      subscription={state.model.subscription}
      canceled={state.detailsState.canceled}
      labels={state.labels}
      formatValue={formatValue}
    />
    <SettingsBillingPlansSection
      plans={state.model.plans ?? []}
      billingCycle={state.billingCycle}
      yearlySavingsBadge={state.model.yearlySavingsBadge}
      selectedPlanId={state.selectedPlanId}
      labels={state.labels}
      formatValue={formatValue}
      onChangeCycle={state.setBillingCycle}
      onSelectPlan={state.setSelectedPlanId}
    />
    <SettingsBillingAddonsSection
      addons={state.addonsState.addons}
      billingCycle={state.billingCycle}
      labels={state.labels}
      formatValue={formatValue}
      onToggleAddon={state.addonsState.handleToggleAddon}
    />
  </>
);

const SettingsBillingLowerSections = ({
  state,
  formatValue,
  onDownloadInvoice,
}: {
  state: ReturnType<typeof useSettingsBillingState>;
  formatValue?: (value: number) => string;
  onDownloadInvoice?: (invoiceId: string) => void;
}) => (
  <>
    <SettingsBillingDetailsSection
      billingAddress={state.detailsState.billingAddress}
      paymentMethod={state.detailsState.paymentMethod}
      labels={state.labels}
      onUpdateBillingAddress={state.detailsState.handleUpdateAddress}
      onUpdatePaymentMethod={state.detailsState.handleUpdatePayment}
    />
    <SettingsBillingInvoicesSection
      invoices={state.model.invoices ?? []}
      labels={state.labels}
      formatValue={formatValue}
      onDownloadInvoice={(invoiceId) => onDownloadInvoice?.(invoiceId)}
    />
    <SettingsBillingCancelSection
      subscription={state.model.subscription}
      canceled={state.detailsState.canceled}
      labels={state.labels}
      onOpenCancelDialog={state.detailsState.openCancelDialog}
    />
  </>
);

const SettingsBillingContent = ({
  state,
  formatValue,
  onDownloadInvoice,
}: {
  state: ReturnType<typeof useSettingsBillingState>;
  formatValue?: (value: number) => string;
  onDownloadInvoice?: (invoiceId: string) => void;
}) => (
  <div
    className={cn(
      "grid min-h-0 flex-1 grid-cols-1",
      state.sections.length > 0 && "@[760px]:grid-cols-[220px_minmax(0,1fr)]",
    )}
  >
    <SettingsBillingSidebar
      heading={state.model.settingsNavTitle}
      sections={state.sections}
      activeSectionId={state.activeSection}
      labels={state.labels}
      onSelectSection={state.setActiveSection}
    />
    <div
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
      tabIndex={0}
      className={settingsBillingScrollClass}
    >
      <div className="mx-auto flex w-full max-w-[760px] flex-col gap-7 px-6 py-8">
        <SettingsBillingHeader
          title={state.model.title}
          subtitle={state.model.subtitle}
          labels={state.labels}
        />
        <SettingsBillingTopSections state={state} formatValue={formatValue} />
        <SettingsBillingLowerSections
          state={state}
          formatValue={formatValue}
          onDownloadInvoice={onDownloadInvoice}
        />
      </div>
    </div>
  </div>
);

const SettingsBillingScreenBody = <TSource,>({
  props,
  state,
  inShell,
  domProps,
}: {
  props: SettingsBillingScreenProps<TSource>;
  state: ReturnType<typeof useSettingsBillingState>;
  inShell: boolean;
  domProps: ReturnType<typeof stripSettingsBillingProps>;
}) => (
  <div
    {...(inShell ? {} : domProps)}
    data-slot="settings-billing-screen"
    className={cn(settingsBillingRootVariants({ inShell }), !inShell && props.className)}
    style={inShell ? undefined : props.style}
  >
    <DataState
      status={state.resolvedStatus}
      error={props.error}
      onRetry={props.onRetry}
      loadingState={props.loadingState}
      emptyState={props.emptyState}
      errorState={props.errorState}
      labels={state.labels}
      className="flex min-h-0 flex-1 flex-col"
    >
      <SettingsBillingContent
        state={state}
        formatValue={props.formatValue}
        onDownloadInvoice={props.onDownloadInvoice}
      />
    </DataState>
    <SettingsBillingCancelDialog
      open={state.detailsState.cancelDialogOpen}
      planName={state.model.subscription?.planName ?? ""}
      nextBillingDate={state.model.subscription?.nextBillingDate ?? ""}
      labels={state.labels}
      onClose={state.detailsState.closeCancelDialog}
      onConfirm={state.detailsState.handleConfirmCancel}
    />
  </div>
);

export const SettingsBillingScreen = <TSource = SettingsBillingScreenData,>(
  props: SettingsBillingScreenProps<TSource>,
) => {
  const state = useSettingsBillingState(props);
  const inShell = Boolean(props.shell);
  const domProps = stripSettingsBillingProps(props);
  const body = (
    <SettingsBillingScreenBody props={props} state={state} inShell={inShell} domProps={domProps} />
  );

  if (!props.shell) return body;
  return (
    <AppShell
      {...domProps}
      frame={props.shell}
      data={props.shellData}
      header={false}
      showWorkspace={false}
      className={props.className}
      style={props.style}
    >
      {body}
    </AppShell>
  );
};
