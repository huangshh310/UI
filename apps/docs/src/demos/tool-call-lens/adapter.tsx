"use client";

import { ToolCallLens, type ToolCallLensData } from "@matt-ui/motion";

interface AuditGatewayBatch {
  serviceLabel: string;
  agentLabel: string;
  windowStartMs: number;
  windowEndMs: number;
  traces: readonly {
    traceId: string;
    timestampMs: number;
    elapsedMs: number;
    verdict: "ok" | "slow" | "error" | "denied";
  }[];
}

const DAY_START = Date.UTC(2026, 11, 23, 0, 0);
const HOUR_MS = 3_600_000;

const buildExternalPayload = (): AuditGatewayBatch => {
  const traces: AuditGatewayBatch["traces"][number][] = [];
  for (let i = 0; i < 180; i += 1) {
    const ratio = i / 180;
    const timestampMs = Math.round(DAY_START + ratio * 24 * HOUR_MS);
    const inAuditWindow = i >= 62 && i <= 98;
    let verdict: "ok" | "slow" | "error" | "denied" = "ok";
    let elapsedMs = 45 + ((i * 37) % 150);

    if (inAuditWindow && i % 5 === 0) {
      verdict = "denied";
      elapsedMs = 38 + ((i * 19) % 45);
    } else if (inAuditWindow && i % 9 === 0) {
      verdict = "error";
      elapsedMs = 640 + ((i * 41) % 320);
    } else if (inAuditWindow && i % 3 === 0) {
      verdict = "slow";
      elapsedMs = 520 + ((i * 29) % 280);
    }

    traces.push({ traceId: `aud-${i}`, timestampMs, elapsedMs, verdict });
  }

  return {
    serviceLabel: "权限审计透视",
    agentLabel: "账务核对智能体",
    windowStartMs: DAY_START + 8 * HOUR_MS,
    windowEndMs: DAY_START + 13 * HOUR_MS,
    traces,
  };
};

const EXTERNAL_BATCH = buildExternalPayload();

const adaptAuditBatch = (raw: AuditGatewayBatch): ToolCallLensData => ({
  title: raw.serviceLabel,
  subtitle: raw.agentLabel,
  domain: { start: DAY_START, end: DAY_START + 24 * HOUR_MS },
  intro: { start: raw.windowStartMs, end: raw.windowEndMs },
  events: raw.traces.map((item) => ({
    id: item.traceId,
    at: item.timestampMs,
    latencyMs: item.elapsedMs,
    outcome: item.verdict,
  })),
});

export default function ToolCallLensAdapterDemo() {
  return (
    <div className="mx-auto flex w-full max-w-[728px] flex-col gap-3 p-2">
      <ToolCallLens
        data={EXTERNAL_BATCH}
        adapter={adaptAuditBatch}
        defaultRange="24h"
        explain={(summary) => {
          if (!summary.window) return undefined;
          return `审计窗口命中 ${summary.count} 次工具调用，拦截越权调用 ${summary.counts.denied} 次，当前 p95 为 ${summary.p95 ?? 0}ms`;
        }}
      />
      <div className="rounded-xl border border-border bg-secondary/50 px-3 py-2 text-xs text-muted-foreground">
        已通过 <code className="font-mono text-foreground">adapter</code>{" "}
        映射外部权限审计批次，自动展示「已拒绝」筛选胶囊，并由{" "}
        <code className="font-mono text-foreground">explain</code> 动态生成时段解读。
      </div>
    </div>
  );
}
