"use client";

import { CompactBreakdown } from "@matt-ui/motion";
import { useState } from "react";
import { CHANNEL_REVENUE_RESPONSE, formatCurrency, toBreakdownItems } from "./data";

export default function CompactBreakdownAdapterDemo() {
  const [message, setMessage] = useState("");

  return (
    <div className="mx-auto grid w-full max-w-[360px] gap-2">
      <CompactBreakdown
        title="渠道收入（接口原始结构）"
        data={CHANNEL_REVENUE_RESPONSE}
        adapter={toBreakdownItems}
        formatValue={formatCurrency}
        onItemSelect={(item) => setMessage(`查看「${item.label}」明细`)}
        labels={{
          total: "本月收入",
          largest: "收入最高：",
        }}
      />
      <output className="min-h-4 text-xs text-muted-foreground">{message}</output>
    </div>
  );
}
