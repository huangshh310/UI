"use client";

import { AgentGuardrailsScreen, type AgentGuardrailsData } from "@matt-ui/screens";
import { RAW_GUARDRAIL_TELEMETRY, type RawGuardrailTelemetry } from "./data";

const adaptGuardrailTelemetry = (raw: RawGuardrailTelemetry): AgentGuardrailsData => ({
  title: raw.consoleName,
  subtitle: "通过 adapter 将安全网关遥测快照映射为规则清单与实时拦截泳道",
  windowLabel: "近 60 秒遥测窗口",
  rules: raw.policies.map((policy) => ({
    id: policy.key,
    name: policy.label,
    category: policy.domain,
    description: policy.detail,
    severity: policy.level,
    action: policy.mode,
    enabled: policy.on,
    hitCount: policy.hits,
  })),
  events: raw.alerts.map((alert) => ({
    id: alert.seq,
    ruleId: alert.policyKey,
    ruleName: alert.policyLabel,
    severity: alert.level,
    status: alert.pending ? "needs_review" : "auto_blocked",
    timestamp: alert.at,
    offsetSec: alert.sec,
    agentName: alert.actor,
    target: alert.endpoint,
    reason: alert.why,
    requestSnippet: alert.payload,
  })),
});

export default function AgentGuardrailsScreenAdapterDemo() {
  return (
    <AgentGuardrailsScreen
      data={RAW_GUARDRAIL_TELEMETRY}
      adapter={adaptGuardrailTelemetry}
      labels={{ approveEvent: "审批放行" }}
    />
  );
}
