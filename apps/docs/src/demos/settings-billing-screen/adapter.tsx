"use client";

import { SettingsBillingScreen, type SettingsBillingScreenData } from "@matt-ui/screens";
import { RAW_BILLING_LEDGER_PAYLOAD, type RawBillingLedgerPayload } from "./data";

const adaptBillingLedger = (raw: RawBillingLedgerPayload): SettingsBillingScreenData => ({
  title: raw.pageTitle,
  billingCycle: raw.cycle,
  yearlySavingsBadge: "年付优惠",
  subscription: {
    planId: raw.tierCode,
    planName: raw.tierLabel,
    cycle: raw.cycle,
    upcomingAmount: raw.dueAmount,
    nextBillingDate: raw.renewDate,
    quotas: raw.usageMeters.map((item) => ({
      id: item.key,
      label: item.title,
      used: item.current,
      limit: item.max,
      unit: item.unit,
    })),
  },
  plans: raw.catalog.map((item) => ({
    id: item.code,
    name: item.name,
    monthlyPrice: item.monthFee,
    yearlyPrice: item.yearFee,
    current: item.active,
  })),
  addons: raw.extras.map((item) => ({
    id: item.code,
    name: item.title,
    monthlyPrice: item.monthFee,
    yearlyPrice: item.yearFee,
    enabled: item.active,
  })),
  invoices: raw.bills.map((item) => ({
    id: item.id,
    number: item.code,
    issuedAt: item.date,
    amount: item.total,
    status: item.state,
  })),
});

export default function SettingsBillingScreenAdapterDemo() {
  return (
    <SettingsBillingScreen
      data={RAW_BILLING_LEDGER_PAYLOAD}
      adapter={adaptBillingLedger}
      labels={{ downloadInvoiceAction: "导出对账单" }}
    />
  );
}
