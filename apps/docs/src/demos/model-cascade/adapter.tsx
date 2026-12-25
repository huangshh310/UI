"use client";

import { ModelCascade, type ModelCascadeData } from "@matt-ui/motion";
import { Button } from "@matt-ui/ui";
import { useState } from "react";

interface ExternalRoutingReport {
  tiers: readonly {
    code: string;
    title: string;
    role: string;
    manual?: boolean;
    avgMs: number;
    pricePer1k: number;
  }[];
  records: readonly {
    reqId: string;
    settledCode: string;
    summary: string;
    channel?: string;
    subject?: string;
    excerpt?: string;
  }[];
}

const EXTERNAL_REPORT: ExternalRoutingReport = {
  tiers: [
    {
      code: "mini",
      title: "极速抽取模型",
      role: "结构化合同条款提取",
      avgMs: 0.5,
      pricePer1k: 0.03,
    },
    {
      code: "reasoner",
      title: "大型推理模型",
      role: "跨条款风险比对",
      avgMs: 2400,
      pricePer1k: 12,
    },
    {
      code: "legal",
      title: "法务复核组",
      role: "高额异常条款终审",
      manual: true,
      avgMs: 420_000,
      pricePer1k: 1800,
    },
  ],
  records: [
    { reqId: "ct-01", settledCode: "mini", summary: "clause: standard_nda" },
    { reqId: "ct-02", settledCode: "mini", summary: "clause: net_30" },
    { reqId: "ct-03", settledCode: "mini", summary: "clause: auto_renew" },
    { reqId: "ct-04", settledCode: "mini", summary: "clause: standard_sla" },
    { reqId: "ct-05", settledCode: "mini", summary: "clause: delivery_7d" },
    { reqId: "ct-06", settledCode: "mini", summary: "clause: tax_included" },
    { reqId: "ct-07", settledCode: "mini", summary: "clause: invoice_vat" },
    { reqId: "ct-08", settledCode: "mini", summary: "clause: standard_nda" },
    { reqId: "ct-09", settledCode: "reasoner", summary: "clause: cap_2x_fee" },
    {
      reqId: "ct-10",
      settledCode: "legal",
      summary: "review: cross_border_tax",
      channel: "票据收件箱",
      subject: "跨境采购单 #2026-77 · 远帆制造",
      excerpt: "合同附带多币种汇率浮动与排他违约条款，经两级模型升级后已移交法务复核组终审。",
    },
  ],
};

const adaptReport = (raw: ExternalRoutingReport): ModelCascadeData => ({
  tiers: raw.tiers.map((tier) => ({
    id: tier.code,
    name: tier.title,
    subtitle: tier.role,
    kind: tier.manual ? "person" : "model",
    latencyMs: tier.avgMs,
    costPer1k: tier.pricePer1k,
  })),
  requests: raw.records.map((rec) => ({
    id: rec.reqId,
    tierId: rec.settledCode,
    output: rec.summary,
    sourceName: rec.channel,
    sourceIcon: rec.channel ? "inbox" : "file",
    title: rec.subject,
    body: rec.excerpt,
  })),
});

export default function ModelCascadeAdapterDemo() {
  const [useHighBaseline, setUseHighBaseline] = useState(false);

  return (
    <div className="mx-auto flex w-full max-w-[772px] flex-col gap-3 p-2">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
        <span>
          通过 <code className="font-mono text-foreground">adapter</code>{" "}
          适配外部路由报表，并支持动态切换基线
        </span>
        <Button size="sm" variant="outline" onClick={() => setUseHighBaseline((prev) => !prev)}>
          {useHighBaseline ? "切回默认大模型基线（$12.00）" : "切换为外部高端基线（$24.00）"}
        </Button>
      </div>
      <ModelCascade
        data={EXTERNAL_REPORT}
        adapter={adaptReport}
        baseline={useHighBaseline ? { costPer1k: 24, latencyMs: 4800 } : "reasoner"}
      />
    </div>
  );
}
