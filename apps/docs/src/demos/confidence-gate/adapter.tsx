"use client";

import { ConfidenceGate, type ConfidenceGateData } from "@matt-ui/motion";
import { useState } from "react";

interface ExternalRiskGatePayload {
  policyName: string;
  policyNote: string;
  events: readonly {
    eventId: string;
    confidence: number;
    category: string;
    verifiedOk: boolean;
    channelName?: string;
    subject?: string;
    summary?: string;
  }[];
}

const EXTERNAL_PAYLOAD: ExternalRiskGatePayload = {
  policyName: "赔付审核门禁",
  policyNote: "按置信度划分自动赔付或人工复核",
  events: [
    { eventId: "rk-01", confidence: 0.55, category: "claim: damaged_box", verifiedOk: false },
    { eventId: "rk-02", confidence: 0.61, category: "claim: wrong_sku", verifiedOk: false },
    { eventId: "rk-03", confidence: 0.67, category: "claim: delay_coupon", verifiedOk: true },
    { eventId: "rk-04", confidence: 0.72, category: "claim: high_value", verifiedOk: false },
    { eventId: "rk-05", confidence: 0.78, category: "claim: missing_part", verifiedOk: true },
    { eventId: "rk-06", confidence: 0.83, category: "claim: policy_review", verifiedOk: true },
    { eventId: "rk-07", confidence: 0.88, category: "claim: standard_refund", verifiedOk: true },
    { eventId: "rk-08", confidence: 0.91, category: "claim: standard_refund", verifiedOk: true },
    { eventId: "rk-09", confidence: 0.95, category: "claim: delay_coupon", verifiedOk: true },
    {
      eventId: "rk-10",
      confidence: 0.76,
      category: "claim: high_value",
      verifiedOk: true,
      channelName: "在线会话",
      subject: "高客单价设备破损理赔申请",
      summary:
        "客户上传了外箱压痕与序列号照片，申请全额补发并保留原配件，当前置信度低于阈值已转人工复核。",
    },
  ],
};

const adaptPayload = (raw: ExternalRiskGatePayload): ConfidenceGateData => ({
  model: {
    name: raw.policyName,
    subtitle: raw.policyNote,
  },
  autoTarget: {
    title: "自动赔付",
    subtitle: "即时退款或补发",
  },
  humanTarget: {
    title: "理赔复核",
    subtitle: "高级理赔专员组",
  },
  decisions: raw.events.map((item) => ({
    id: item.eventId,
    score: item.confidence,
    prediction: item.category,
    correct: item.verifiedOk,
    sourceName: item.channelName,
    sourceIcon: item.channelName ? "chat" : "ticket",
    title: item.subject,
    body: item.summary,
  })),
});

export default function ConfidenceGateAdapterDemo() {
  const [threshold, setThreshold] = useState(0.85);

  return (
    <div className="mx-auto flex w-full max-w-[780px] flex-col gap-3 p-2">
      <ConfidenceGate
        data={EXTERNAL_PAYLOAD}
        adapter={adaptPayload}
        threshold={threshold}
        onThresholdChange={setThreshold}
      />
      <div className="rounded-xl border border-border bg-secondary/50 px-3 py-2 text-xs text-muted-foreground">
        已通过 <code className="font-mono text-foreground">adapter</code>{" "}
        映射外部赔付审核流，当前门禁阈值为{" "}
        <strong className="font-mono text-foreground">{threshold.toFixed(2)}</strong>
        （低于阈值时下方人工复核分支点亮）。
      </div>
    </div>
  );
}
