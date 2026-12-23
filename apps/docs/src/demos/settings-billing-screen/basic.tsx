"use client";

import { SettingsBillingScreen } from "@matt-ui/screens";
import { APP_SHELL_SAMPLE_DATA, SETTINGS_BILLING_SAMPLE_DATA } from "./data";

const noop = () => undefined;

export default function SettingsBillingScreenBasicDemo() {
  return (
    <SettingsBillingScreen
      shell="inset"
      shellData={APP_SHELL_SAMPLE_DATA}
      data={SETTINGS_BILLING_SAMPLE_DATA}
      onSelectSettingsSection={noop}
      onBillingCycleChange={noop}
      onSelectPlan={noop}
      onToggleAddon={noop}
      onUpdateBillingAddress={noop}
      onUpdatePaymentMethod={noop}
      onDownloadInvoice={noop}
      onCancelSubscription={noop}
    />
  );
}
