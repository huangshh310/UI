"use client";

import { Calendar, CreditCard, Users } from "lucide-react";
import {
  computeSettingsBillingQuotaPercent,
  formatSettingsBillingCurrency,
  formatSettingsBillingNumber,
  resolveSettingsBillingQuotaTone,
} from "./settings-billing-screen.a-model.js";
import type {
  SettingsBillingQuotaItem,
  SettingsBillingScreenLabels,
  SettingsBillingSubscriptionSummary,
} from "./settings-billing-screen.types.js";
import {
  settingsBillingBadgeVariants,
  settingsBillingCardClass,
  settingsBillingQuotaFillVariants,
} from "./settings-billing-screen.variants.js";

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
    <li data-slot="settings-billing-quota-row" className="flex flex-col gap-1.5">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="font-medium text-foreground">{quota.label}</span>
        <span className="font-mono text-[11px] text-muted-foreground">
          {labels.quotaUsageText(usedText, limitText, quota.unit)}
        </span>
      </div>
      <progress value={percent} max={100} aria-label={quota.label} className="sr-only" />
      <div aria-hidden="true" className="h-2 w-full overflow-hidden rounded-full bg-muted">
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
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div className="flex items-start gap-2.5">
        <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg bg-secondary text-info">
          <CreditCard className="size-4" aria-hidden="true" />
        </span>
        <div className="flex min-w-0 flex-col gap-0.5">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="m-0 text-sm font-semibold text-foreground">{subscription.planName}</h2>
            <span
              className={settingsBillingBadgeVariants({ tone: canceled ? "warning" : "success" })}
            >
              {canceled
                ? labels.canceledBadge
                : (subscription.statusLabel ?? labels.currentPlanBadge)}
            </span>
            <span className={settingsBillingBadgeVariants({ tone: "muted" })}>{cycleText}</span>
          </div>
          <p className="m-0 text-xs text-muted-foreground">{labels.overviewSectionDescription}</p>
        </div>
      </div>
      <div className="flex flex-col items-start gap-0.5 rounded-xl border border-border bg-background px-3.5 py-2.5 @[640px]:items-end">
        <span className="text-[11px] text-muted-foreground">{labels.upcomingInvoiceLabel}</span>
        <span className="font-mono text-lg font-semibold text-foreground">{amountText}</span>
        <span className="inline-flex items-center gap-1 text-[11px] text-muted-foreground">
          <Calendar className="size-3 shrink-0" aria-hidden="true" />
          {labels.nextBillingDatePrefix(subscription.nextBillingDate)}
        </span>
      </div>
    </div>
  );
};

export interface SettingsBillingOverviewSectionProps {
  subscription?: SettingsBillingSubscriptionSummary;
  canceled: boolean;
  labels: SettingsBillingScreenLabels;
  formatValue?: (value: number) => string;
}

export const SettingsBillingOverviewSection = ({
  subscription,
  canceled,
  labels,
  formatValue,
}: SettingsBillingOverviewSectionProps) => {
  if (!subscription) return null;
  const quotas = subscription.quotas ?? [];

  return (
    <section data-slot="settings-billing-overview-section" className={settingsBillingCardClass}>
      <BillingOverviewSummaryRow
        subscription={subscription}
        canceled={canceled}
        labels={labels}
        formatValue={formatValue}
      />
      {subscription.seatsUsed !== undefined && subscription.seatsTotal !== undefined && (
        <div className="flex items-center gap-2 rounded-xl border border-border bg-background px-3 py-2 text-xs text-foreground">
          <Users className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
          <span>
            {labels.seatsUsageText(
              formatSettingsBillingNumber(subscription.seatsUsed, formatValue),
              formatSettingsBillingNumber(subscription.seatsTotal, formatValue),
            )}
          </span>
        </div>
      )}
      {quotas.length > 0 && (
        <div className="flex flex-col gap-3 rounded-xl border border-border bg-background p-3.5">
          <h3 className="m-0 text-xs font-semibold text-foreground">{labels.quotasTitle}</h3>
          <ul className="m-0 flex list-none flex-col gap-3 p-0">
            {quotas.map((quota) => (
              <BillingQuotaRow
                key={quota.id}
                quota={quota}
                labels={labels}
                formatValue={formatValue}
              />
            ))}
          </ul>
        </div>
      )}
    </section>
  );
};
