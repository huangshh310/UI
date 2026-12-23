"use client";

import { formatSettingsBillingCurrency } from "./settings-billing-screen.a-model.js";
import type {
  SettingsBillingAddonItem,
  SettingsBillingCycle,
  SettingsBillingScreenLabels,
} from "./settings-billing-screen.types.js";
import {
  settingsBillingBadgeVariants,
  settingsBillingCardClass,
  settingsBillingSwitchThumbVariants,
  settingsBillingSwitchTrackVariants,
} from "./settings-billing-screen.variants.js";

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

export interface SettingsBillingAddonsSectionProps {
  addons: readonly SettingsBillingAddonItem[];
  billingCycle: SettingsBillingCycle;
  labels: SettingsBillingScreenLabels;
  formatValue?: (value: number) => string;
  onToggleAddon: (addonId: string, enabled: boolean) => void;
}

export const SettingsBillingAddonsSection = ({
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
