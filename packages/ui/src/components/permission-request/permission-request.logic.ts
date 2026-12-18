import type {
  PermissionDecision,
  PermissionRisk,
  PermissionScope,
} from "./permission-request.types.js";

const DEFAULT_SCOPES: readonly PermissionScope[] = ["once", "timed", "always"];

export function resolveAvailableScopes(
  scopes: readonly PermissionScope[] | undefined,
  risk: PermissionRisk,
): PermissionScope[] {
  const source = scopes && scopes.length > 0 ? scopes : DEFAULT_SCOPES;
  const deduped: PermissionScope[] = [];
  for (const item of source) {
    if (risk === "destructive" && item === "always") continue;
    if (!deduped.includes(item)) deduped.push(item);
  }
  return deduped.length > 0 ? deduped : ["once"];
}

export function formatDurationLabel(minutes: number): string {
  const safe = Math.max(1, Math.round(minutes));
  if (safe % 60 === 0) return `${safe / 60} 小时`;
  return `${safe} 分钟`;
}

export function formatScopeLabel(scope: PermissionScope, duration: number): string {
  if (scope === "once") return "仅本次";
  if (scope === "timed") return formatDurationLabel(duration);
  return "始终允许";
}

export function formatAllowButtonLabel(scope: PermissionScope, duration: number): string {
  if (scope === "once") return "仅允许本次";
  if (scope === "timed") return `允许 ${formatDurationLabel(duration)}`;
  return "始终允许";
}

export function formatClockTime(timestamp: number): string {
  const date = new Date(timestamp);
  const hh = String(date.getHours()).padStart(2, "0");
  const mm = String(date.getMinutes()).padStart(2, "0");
  return `${hh}:${mm}`;
}

export function getAgentInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "A";
  if (parts.length === 1) return parts[0]!.slice(0, 2).toUpperCase();
  return `${parts[0]!.charAt(0)}${parts[1]!.charAt(0)}`.toUpperCase();
}

export interface ResolvedResultCopy {
  kind: "allowed" | "denied" | "expired";
  head: string;
  note: string;
  button: string;
  drainFraction: number | null;
}

function resolveTimedDecisionCopy(
  decision: PermissionDecision,
  agentName: string,
  duration: number,
  now: number,
): ResolvedResultCopy {
  const totalMs = Math.max(1000, (decision.until ?? decision.at + duration * 60_000) - decision.at);
  const until = decision.until ?? decision.at + totalMs;
  const remainingMs = until - now;
  if (remainingMs <= 0) {
    return {
      kind: "expired",
      head: "授权已过期",
      note: `${agentName} 将重新发起请求`,
      button: "重新请求",
      drainFraction: null,
    };
  }
  const clampedRemaining = Math.min(totalMs, remainingMs);
  const mins = Math.max(1, Math.ceil(clampedRemaining / 60_000));
  return {
    kind: "allowed",
    head: `已允许 ${formatDurationLabel(duration)}`,
    note: `剩余 ${mins} 分钟 · 截止 ${formatClockTime(until)}`,
    button: "撤销",
    drainFraction: Math.min(1, Math.max(0, clampedRemaining / totalMs)),
  };
}

export function resolveDecisionCopy(
  decision: PermissionDecision,
  agentName: string,
  duration: number,
  now: number,
): ResolvedResultCopy {
  if (!decision.allow) {
    return {
      kind: "denied",
      head: "已拒绝",
      note: `已通知 ${agentName} 取消此操作`,
      button: "更改",
      drainFraction: null,
    };
  }
  if (decision.scope === "always") {
    return {
      kind: "allowed",
      head: "已始终允许",
      note: `${agentName} 后续不再询问此操作`,
      button: "撤销",
      drainFraction: null,
    };
  }
  if (decision.scope === "once") {
    return {
      kind: "allowed",
      head: "已允许本次",
      note: `于 ${formatClockTime(decision.at)} · 不延续至下次`,
      button: "更改",
      drainFraction: null,
    };
  }
  return resolveTimedDecisionCopy(decision, agentName, duration, now);
}
