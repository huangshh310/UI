import { DEFAULT_DATA_STATE_LABELS } from "../data-state/index.js";
import type {
  PermissionDecision,
  PermissionRequestLabels,
  PermissionRisk,
  PermissionScope,
} from "./permission-request.types.js";

const DEFAULT_SCOPES: readonly PermissionScope[] = ["once", "timed", "always"];

export const DEFAULT_PERMISSION_REQUEST_LABELS: PermissionRequestLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  empty: "暂无待审批请求",
  requestConnector: "请求",
  riskRisky: "有风险",
  riskDestructive: "破坏性",
  previewTitle: "将执行的操作",
  expandPreview: (count) => `展开其余 ${count} 项`,
  collapsePreview: "收起",
  scopeGroup: "授权时长",
  scopeOnce: "仅本次",
  scopeAlways: "始终允许",
  durationMinutes: (mins) => `${mins} 分钟`,
  durationHours: (hours) => `${hours} 小时`,
  destructiveHint: "破坏性操作不支持永久允许",
  deny: "拒绝",
  allowOnce: "仅允许本次",
  allowTimed: (durationLabel) => `允许 ${durationLabel}`,
  allowAlways: "始终允许",
  deniedHead: "已拒绝",
  deniedNote: (agent) => `已通知 ${agent} 取消此操作`,
  allowedAlwaysHead: "已始终允许",
  allowedAlwaysNote: (agent) => `${agent} 后续不再询问此操作`,
  allowedOnceHead: "已允许本次",
  allowedOnceNote: (time) => `于 ${time} · 不延续至下次`,
  allowedTimedHead: (durationLabel) => `已允许 ${durationLabel}`,
  allowedTimedNote: (mins, until) => `剩余 ${mins} 分钟 · 截止 ${until}`,
  expiredHead: "授权已过期",
  expiredNote: (agent) => `${agent} 将重新发起请求`,
  revoke: "撤销",
  change: "更改",
  reRequest: "重新请求",
};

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

export function formatDurationLabel(minutes: number, labels: PermissionRequestLabels): string {
  const safe = Math.max(1, Math.round(minutes));
  if (safe % 60 === 0) return labels.durationHours(safe / 60);
  return labels.durationMinutes(safe);
}

export function formatScopeLabel(
  scope: PermissionScope,
  duration: number,
  labels: PermissionRequestLabels,
): string {
  if (scope === "once") return labels.scopeOnce;
  if (scope === "timed") return formatDurationLabel(duration, labels);
  return labels.scopeAlways;
}

export function formatAllowButtonLabel(
  scope: PermissionScope,
  duration: number,
  labels: PermissionRequestLabels,
): string {
  if (scope === "once") return labels.allowOnce;
  if (scope === "timed") return labels.allowTimed(formatDurationLabel(duration, labels));
  return labels.allowAlways;
}

const DEFAULT_CLOCK_FORMATTER = new Intl.DateTimeFormat(undefined, {
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
});

export function formatClockTime(
  timestamp: number,
  formatDate?: (timestamp: number) => string,
): string {
  if (formatDate) return formatDate(timestamp);
  return DEFAULT_CLOCK_FORMATTER.format(new Date(timestamp));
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
  labels: PermissionRequestLabels,
  formatDate?: (timestamp: number) => string,
): ResolvedResultCopy {
  const totalMs = Math.max(1000, (decision.until ?? decision.at + duration * 60_000) - decision.at);
  const until = decision.until ?? decision.at + totalMs;
  const remainingMs = until - now;
  if (remainingMs <= 0) {
    return {
      kind: "expired",
      head: labels.expiredHead,
      note: labels.expiredNote(agentName),
      button: labels.reRequest,
      drainFraction: null,
    };
  }
  const clampedRemaining = Math.min(totalMs, remainingMs);
  const mins = Math.max(1, Math.ceil(clampedRemaining / 60_000));
  return {
    kind: "allowed",
    head: labels.allowedTimedHead(formatDurationLabel(duration, labels)),
    note: labels.allowedTimedNote(mins, formatClockTime(until, formatDate)),
    button: labels.revoke,
    drainFraction: Math.min(1, Math.max(0, clampedRemaining / totalMs)),
  };
}

export function resolveDecisionCopy(
  decision: PermissionDecision,
  agentName: string,
  duration: number,
  now: number,
  labels: PermissionRequestLabels,
  formatDate?: (timestamp: number) => string,
): ResolvedResultCopy {
  if (!decision.allow) {
    return {
      kind: "denied",
      head: labels.deniedHead,
      note: labels.deniedNote(agentName),
      button: labels.change,
      drainFraction: null,
    };
  }
  if (decision.scope === "always") {
    return {
      kind: "allowed",
      head: labels.allowedAlwaysHead,
      note: labels.allowedAlwaysNote(agentName),
      button: labels.revoke,
      drainFraction: null,
    };
  }
  if (decision.scope === "once") {
    return {
      kind: "allowed",
      head: labels.allowedOnceHead,
      note: labels.allowedOnceNote(formatClockTime(decision.at, formatDate)),
      button: labels.change,
      drainFraction: null,
    };
  }
  return resolveTimedDecisionCopy(decision, agentName, duration, now, labels, formatDate);
}
