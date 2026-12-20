import { DEFAULT_DATA_STATE_LABELS } from "@matt-ui/ui/data-state";
import type { ThreatFlow, ThreatModelLabels } from "./threat-model.types.js";

export const DEFAULT_THREAT_MODEL_LABELS: ThreatModelLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  empty: "暂无威胁模型数据",
  defaultTitle: "威胁模型",
  externalBoundary: "外部边界",
  encrypted: "已加密",
  plaintext: "明文传输",
  piiRedacted: "PII 已脱敏",
  piiRaw: "原样传输 PII",
  regularData: "常规数据",
  piiTag: "PII",
  riskHigh: "高风险",
  riskMedium: "中风险",
  resolveAction: "标记已修复",
  resolvedPrefix: (title) => `已标记修复：${title}`,
  closeDetail: "关闭详情",
  nodeBoundaryMeta: (boundary, receivesPii) =>
    `信任边界：${boundary} · 个人数据：${receivesPii ? "接收 PII" : "未直接接收"}`,
  flowMeta: (label, fromZone, toZone, encrypted, dataDesc) =>
    `${label} · 边界：${fromZone} → ${toZone} · ${encrypted} · ${dataDesc}`,
  flowAriaLabel: (fromName, toName, label, riskLabel) =>
    `${fromName} 到 ${toName}，${label}${riskLabel ? `，${riskLabel}` : ""}`,
};

export function summarizeNodeStats(
  nodeId: string,
  flows: readonly ThreatFlow[],
  resolved: ReadonlySet<string>,
) {
  const touching = flows.filter((f) => f.from === nodeId || f.to === nodeId);
  const incoming = touching.filter((f) => f.to === nodeId);
  const unresolvedRisks = incoming.filter((f) => Boolean(f.risk) && !resolved.has(f.id));
  const hasHigh = unresolvedRisks.some((f) => f.risk?.level === "high");
  return {
    flowCount: touching.length,
    hasPii: incoming.some((f) => f.data === "pii"),
    riskCount: unresolvedRisks.length,
    riskLevel:
      unresolvedRisks.length === 0 ? null : hasHigh ? ("high" as const) : ("medium" as const),
  };
}
