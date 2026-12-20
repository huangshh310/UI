"use client";

import { BillingUsageBlock, type BillingUsageData } from "@matt-ui/ui";

const ENTERPRISE_DATA: BillingUsageData = {
  planName: "企业版 · 专属节点",
  priceLabel: "¥699 / 月",
  paymentMethod: "对公月结 · 自动开票",
  quotas: [
    {
      id: "api",
      label: "边缘 API 请求",
      usedLabel: "4.2M / 10M 次",
      value: 42,
      tone: "success",
    },
    {
      id: "cdn",
      label: "全球 Registry 分发",
      usedLabel: "320 / 1000 GB",
      value: 32,
      tone: "signal",
    },
    { id: "seats", label: "组织席位", usedLabel: "28 / 50 席", value: 56, tone: "primary" },
  ],
};

export default function BillingUsageBlockEnterpriseDemo() {
  return (
    <BillingUsageBlock
      data={ENTERPRISE_DATA}
      labels={{ upgrade: "扩容节点" }}
      variant="elevated"
      compact
    />
  );
}
