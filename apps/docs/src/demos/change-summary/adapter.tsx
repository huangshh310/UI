"use client";

import { ChangeSummary } from "@matt-ui/ui";
import { KPI_DIGEST_RESPONSE, toChangeSummaryItems } from "./data";

const compact = new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 2 });

export default function ChangeSummaryAdapterDemo() {
  return (
    <ChangeSummary
      className="max-w-xl"
      title="Revenue digest"
      period={KPI_DIGEST_RESPONSE.window}
      density="compact"
      data={KPI_DIGEST_RESPONSE}
      adapter={toChangeSummaryItems}
      formatValue={(value) => compact.format(value)}
      labels={{ baseline: (value) => `Previously ${value}` }}
    />
  );
}
