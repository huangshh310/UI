/**
 * AgentGuardrailsScreen 纯函数泳道定位、筛选、汇总与受控状态 Hook。
 */
import { useCallback, useState } from "react";
import { DEFAULT_DATA_STATE_LABELS } from "../data-state/index.js";
import type {
  AgentGuardrailEvent,
  AgentGuardrailEventStatus,
  AgentGuardrailRule,
  AgentGuardrailRuleAction,
  AgentGuardrailsData,
  AgentGuardrailsLabels,
  AgentGuardrailsScreenBaseProps,
  AgentGuardrailSeverity,
  AgentGuardrailSeverityFilter,
} from "./agent-guardrails-screen.types.js";

export const GUARDRAIL_SEVERITY_LANES: readonly AgentGuardrailSeverity[] = [
  "critical",
  "high",
  "medium",
  "low",
];

export const GUARDRAIL_TIMELINE_TICKS: readonly string[] = ["0s", "15s", "30s", "45s", "60s"];

export const DEFAULT_AGENT_GUARDRAILS_LABELS: AgentGuardrailsLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  rulesRegionLabel: "安全护栏规则策略清单",
  lanesRegionLabel: "1 分钟实时拦截泳道",
  detailRegionLabel: "拦截事件人工复核面板",
  rulesHeading: "规则策略清单",
  lanesHeading: "1 分钟实时拦截泳道",
  detailHeading: "拦截上下文与人工复核",
  defaultWindowLabel: "近 60 秒实时窗口",
  activeRulesSummary: (active, total) => `${active}/${total} 条策略生效`,
  interceptionsSummary: (count) => `近 1 分钟拦截 ${count} 次`,
  pendingReviewSummary: (count) => `${count} 项待人工复核`,
  ruleHitsLabel: (count) => `${count} 次命中`,
  toggleRuleAriaLabel: (ruleName) => `切换护栏策略「${ruleName}」开关`,
  actionBlock: "自动拦截",
  actionReview: "人工复核",
  actionRedact: "脱敏改写",
  severityCritical: "致命",
  severityHigh: "高危",
  severityMedium: "中危",
  severityLow: "低危",
  statusNeedsReview: "待人工复核",
  statusAutoBlocked: "已自动拦截",
  statusApproved: "已放行批准",
  statusBlocked: "已确认拦截",
  filterLegend: "按严重度或复核状态筛选拦截事件",
  filterAll: "全部事件",
  filterNeedsReview: "仅待复核",
  emptyEventsHint: "当前筛选条件下暂无拦截事件",
  emptyDetailHint: "点击泳道标记或事件列表查看完整拦截上下文",
  eventListHeading: "触发事件明细",
  ruleMetaLabel: "触发规则",
  agentMetaLabel: "来源智能体",
  targetMetaLabel: "拦截对象",
  riskScoreLabel: "风险评分",
  reasonHeading: "触发原因",
  requestContextHeading: "拦截上下文快照",
  matchedSnippetHeading: "命中高危片段",
  decisionNoteLabel: "人工复核备注",
  decisionNotePlaceholder: "可选：填写放行依据或拦截备注…",
  approveEvent: "放行批准",
  blockEvent: "确认拦截",
  decisionRecordedLabel: "复核记录",
};

export interface GuardrailDecisionOverride {
  status: "approved" | "blocked";
  note: string;
}

export const formatGuardrailNumber = (
  value: number,
  formatter?: (num: number) => string,
): string => (formatter ? formatter(value) : new Intl.NumberFormat().format(value));

export const isAgentGuardrailsDataEmpty = (data?: AgentGuardrailsData): boolean => {
  if (!data) return true;
  return data.rules.length === 0 && data.events.length === 0;
};

export const getGuardrailSeverityLabel = (
  severity: AgentGuardrailSeverity,
  labels: AgentGuardrailsLabels,
): string => {
  const map: Record<AgentGuardrailSeverity, string> = {
    critical: labels.severityCritical,
    high: labels.severityHigh,
    medium: labels.severityMedium,
    low: labels.severityLow,
  };
  return map[severity];
};

export const getGuardrailActionLabel = (
  action: AgentGuardrailRuleAction,
  labels: AgentGuardrailsLabels,
): string => {
  const map: Record<AgentGuardrailRuleAction, string> = {
    block: labels.actionBlock,
    review: labels.actionReview,
    redact: labels.actionRedact,
  };
  return map[action];
};

export const getGuardrailEventStatusLabel = (
  status: AgentGuardrailEventStatus,
  labels: AgentGuardrailsLabels,
): string => {
  const map: Record<AgentGuardrailEventStatus, string> = {
    needs_review: labels.statusNeedsReview,
    auto_blocked: labels.statusAutoBlocked,
    approved: labels.statusApproved,
    blocked: labels.statusBlocked,
  };
  return map[status];
};

export const resolveGuardrailRuleEnabled = (
  rule: AgentGuardrailRule,
  localOverrides: ReadonlyMap<string, boolean>,
  controlledMap?: Readonly<Record<string, boolean>>,
): boolean => {
  if (controlledMap && Object.hasOwn(controlledMap, rule.id)) {
    return Boolean(controlledMap[rule.id]);
  }
  if (localOverrides.has(rule.id)) {
    return Boolean(localOverrides.get(rule.id));
  }
  return rule.enabled;
};

export const resolveGuardrailEventPosition = (offsetSec: number): number => {
  const clamped = Math.min(58, Math.max(2, offsetSec));
  return Math.round((clamped / 60) * 100);
};

export const applyGuardrailDecisionOverrides = (
  events: readonly AgentGuardrailEvent[],
  overrides: Readonly<Record<string, GuardrailDecisionOverride>>,
): readonly AgentGuardrailEvent[] =>
  events.map((event) => {
    const override = Object.hasOwn(overrides, event.id) ? overrides[event.id] : undefined;
    if (!override) return event;
    return {
      ...event,
      status: override.status,
      decisionNote: override.note || event.decisionNote,
    };
  });

export const filterGuardrailEvents = (
  events: readonly AgentGuardrailEvent[],
  filter: AgentGuardrailSeverityFilter,
): readonly AgentGuardrailEvent[] => {
  if (filter === "all") return events;
  if (filter === "needs_review") return events.filter((event) => event.status === "needs_review");
  return events.filter((event) => event.severity === filter);
};

export const pickDefaultGuardrailEventId = (events: readonly AgentGuardrailEvent[]): string =>
  events.find((event) => event.status === "needs_review")?.id ?? events[0]?.id ?? "";

export const useGuardrailsControlledState = <T>(
  controlled: T | undefined,
  defaultValue: T,
  onChange?: (next: T) => void,
): readonly [T, (next: T) => void] => {
  const [internal, setInternal] = useState<T>(defaultValue);
  const value = controlled !== undefined ? controlled : internal;
  const setValue = useCallback(
    (next: T) => {
      if (controlled === undefined) setInternal(next);
      onChange?.(next);
    },
    [controlled, onChange],
  );
  return [value, setValue] as const;
};

export const stripAgentGuardrailsProps = (
  props: AgentGuardrailsScreenBaseProps & { data?: unknown; adapter?: unknown },
) => {
  const {
    data: _dt,
    adapter: _ad,
    status: _st,
    error: _err,
    onRetry: _or,
    loadingState: _ls,
    emptyState: _es,
    errorState: _ers,
    shell: _sh,
    shellData: _sd,
    ruleEnabledMap: _rem,
    onToggleRule: _otr,
    selectedEventId: _sei,
    defaultSelectedEventId: _dsei,
    onSelectEvent: _ose,
    severityFilter: _sf,
    defaultSeverityFilter: _dsf,
    onSeverityFilterChange: _osfc,
    onApproveEvent: _oae,
    onBlockEvent: _obe,
    formatValue: _fv,
    labels: _lb,
    className: _cn,
    style: _sy,
    ...domProps
  } = props;
  return domProps;
};
