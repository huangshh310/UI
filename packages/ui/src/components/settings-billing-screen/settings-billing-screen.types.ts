import type { ComponentProps } from "react";
import type { AppShellData, AppShellFrameVariant } from "../app-shell-inset/index.js";
import type { DataSourceProps, DataStateLabels, DataStatusProps } from "../data-state/index.js";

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
