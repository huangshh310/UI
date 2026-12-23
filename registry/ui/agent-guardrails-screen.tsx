// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * AgentGuardrailsScreen：智能体安全护栏与实时拦截台。
 * 上方提供安全护栏规则策略清单与启用开关，中部展示 1 分钟实时拦截泳道，
 * 右侧面板查看拦截事件上下文并直接执行「放行批准」或「确认拦截」。
 */

import {
  AppShell,
  type AppShellData,
  type AppShellFrameVariant,
} from "@/components/ui/app-shell-inset";
import {
  DEFAULT_DATA_STATE_LABELS,
  DataState,
  resolveDataStatus,
  type DataSourceProps,
  type DataStateLabels,
  type DataStatusProps,
  useAdaptedData,
} from "@/components/ui/data-state";
import { cn } from "@/lib/utils";
import { cva } from "class-variance-authority";
import { Activity, Check, Clock, Shield, ShieldAlert, ShieldCheck, ShieldOff } from "lucide-react";
import { type ComponentProps, type ReactNode, useCallback, useId, useMemo, useState } from "react";

export const agentGuardrailsRootVariants = cva(
  "@container relative box-border flex w-full min-w-0 flex-col overflow-hidden bg-card text-sm text-foreground antialiased",
  {
    variants: {
      inShell: {
        false: "h-[780px] min-h-[640px] rounded-2xl shadow-[0_0_0_0.5px_var(--ui-border)]",
        true: "h-full min-h-0 bg-card",
      },
    },
    defaultVariants: { inShell: false },
  },
);

export const agentGuardrailsSeverityBadgeVariants = cva(
  "inline-flex shrink-0 items-center gap-1 rounded-[5px] px-1.5 py-0.5 text-[10px] font-medium leading-none",
  {
    variants: {
      severity: {
        critical: "bg-destructive/12 text-destructive",
        high: "bg-warning/15 text-warning",
        medium: "bg-info/12 text-info",
        low: "bg-secondary text-muted-foreground",
      },
    },
    defaultVariants: { severity: "medium" },
  },
);

export const agentGuardrailsEventStatusVariants = cva(
  "inline-flex shrink-0 items-center rounded-[5px] px-1.5 py-0.5 text-[10px] font-medium leading-none",
  {
    variants: {
      status: {
        needs_review: "bg-warning/15 text-warning",
        auto_blocked: "bg-destructive/12 text-destructive",
        approved: "bg-success/12 text-success",
        blocked: "bg-destructive/12 text-destructive",
      },
    },
    defaultVariants: { status: "needs_review" },
  },
);

export const agentGuardrailsLaneMarkerVariants = cva(
  "absolute top-1/2 box-border flex h-5 -translate-x-1/2 -translate-y-1/2 cursor-pointer appearance-none items-center gap-1 rounded-[5px] border-0 px-1.5 text-[10px] font-medium transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
  {
    variants: {
      severity: {
        critical: "bg-destructive/12 text-destructive shadow-[0_0_0_0.5px_var(--ui-destructive)]",
        high: "bg-warning/15 text-warning shadow-[0_0_0_0.5px_var(--ui-warning)]",
        medium: "bg-info/12 text-info shadow-[0_0_0_0.5px_var(--ui-info)]",
        low: "bg-secondary text-muted-foreground shadow-[0_0_0_0.5px_var(--ui-border)]",
      },
      selected: {
        false: "",
        true: "z-10 shadow-[0_0_0_1.5px_var(--ui-ring)]",
      },
    },
    defaultVariants: { severity: "medium", selected: false },
  },
);

export const agentGuardrailsEventRowVariants = cva(
  "relative box-border flex w-full cursor-pointer appearance-none items-center justify-between gap-2 border-0 border-b border-border/50 px-3 py-2 text-left text-xs transition-colors duration-(--ui-duration-fast) outline-none last:border-b-0 focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
  {
    variants: {
      selected: {
        false: "bg-card hover:bg-secondary/35",
        true: "bg-secondary/55 before:absolute before:inset-y-0 before:left-0 before:w-0.5 before:bg-signal",
      },
    },
    defaultVariants: { selected: false },
  },
);

export const agentGuardrailsSwitchTrackVariants = cva(
  "relative box-border inline-flex h-4 w-7 shrink-0 cursor-pointer appearance-none items-center rounded-full border-0 p-0.5 transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
  {
    variants: {
      checked: {
        true: "bg-primary",
        false: "bg-secondary shadow-[0_0_0_0.5px_var(--ui-border)]",
      },
    },
    defaultVariants: { checked: false },
  },
);

export const agentGuardrailsSwitchThumbVariants = cva(
  "pointer-events-none block size-3 rounded-full bg-background shadow-xs transition-transform duration-(--ui-duration-fast) motion-reduce:transition-none",
  {
    variants: {
      checked: {
        true: "translate-x-3",
        false: "translate-x-0",
      },
    },
    defaultVariants: { checked: false },
  },
);

export const agentGuardrailsFilterChipVariants = cva(
  "box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center gap-1 rounded-md border-0 px-2.5 text-xs font-medium transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
  {
    variants: {
      active: {
        false:
          "bg-card text-muted-foreground shadow-[0_0_0_0.5px_var(--ui-border)] hover:bg-secondary/60 hover:text-foreground",
        true: "bg-info/12 text-info shadow-[0_0_0_0.5px_var(--ui-signal)]",
      },
    },
    defaultVariants: { active: false },
  },
);

export const agentGuardrailsApproveButtonClass =
  "box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-md border-0 bg-primary px-2.5 text-xs font-medium text-primary-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground motion-reduce:transition-none";

export const agentGuardrailsBlockButtonClass =
  "box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-md border-0 bg-card px-2.5 text-xs font-medium text-destructive shadow-[0_0_0_0.5px_var(--ui-border)] transition-colors duration-(--ui-duration-fast) outline-none hover:bg-destructive/12 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground motion-reduce:transition-none";

export const agentGuardrailsScrollAreaClass =
  "min-h-0 flex-1 overflow-auto outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring";
/** 护栏规则与拦截事件严重度 */
export type AgentGuardrailSeverity = "critical" | "high" | "medium" | "low";

/** 护栏策略默认处置模式 */
export type AgentGuardrailRuleAction = "block" | "review" | "redact";

/** 拦截事件当前复核状态 */
export type AgentGuardrailEventStatus = "needs_review" | "auto_blocked" | "approved" | "blocked";

/** 泳道严重度/复核筛选值 */
export type AgentGuardrailSeverityFilter = "all" | "needs_review" | AgentGuardrailSeverity;

/** 安全护栏规则策略项 */
export interface AgentGuardrailRule {
  id: string;
  name: string;
  category: string;
  description: string;
  severity: AgentGuardrailSeverity;
  action: AgentGuardrailRuleAction;
  enabled: boolean;
  hitCount: number;
}

/** 1 分钟实时拦截泳道中的单条触发事件 */
export interface AgentGuardrailEvent {
  id: string;
  ruleId: string;
  ruleName: string;
  severity: AgentGuardrailSeverity;
  status: AgentGuardrailEventStatus;
  timestamp: string;
  /** 距离 1 分钟窗口起点的秒数（0 ~ 60） */
  offsetSec: number;
  agentName: string;
  target: string;
  reason: string;
  requestSnippet: string;
  matchedSnippet?: string;
  riskScore?: number;
  decisionNote?: string;
}

/** AgentGuardrailsScreen 数据模型 */
export interface AgentGuardrailsData {
  title: string;
  subtitle?: string;
  windowLabel?: string;
  rules: readonly AgentGuardrailRule[];
  events: readonly AgentGuardrailEvent[];
}

/** 组件全部内部文案与无障碍标签 */
export interface AgentGuardrailsLabels extends DataStateLabels {
  rulesRegionLabel: string;
  lanesRegionLabel: string;
  detailRegionLabel: string;
  rulesHeading: string;
  lanesHeading: string;
  detailHeading: string;
  defaultWindowLabel: string;
  activeRulesSummary: (active: string, total: string) => string;
  interceptionsSummary: (count: string) => string;
  pendingReviewSummary: (count: string) => string;
  ruleHitsLabel: (count: string) => string;
  toggleRuleAriaLabel: (ruleName: string) => string;
  actionBlock: string;
  actionReview: string;
  actionRedact: string;
  severityCritical: string;
  severityHigh: string;
  severityMedium: string;
  severityLow: string;
  statusNeedsReview: string;
  statusAutoBlocked: string;
  statusApproved: string;
  statusBlocked: string;
  filterLegend: string;
  filterAll: string;
  filterNeedsReview: string;
  emptyEventsHint: string;
  emptyDetailHint: string;
  eventListHeading: string;
  ruleMetaLabel: string;
  agentMetaLabel: string;
  targetMetaLabel: string;
  riskScoreLabel: string;
  reasonHeading: string;
  requestContextHeading: string;
  matchedSnippetHeading: string;
  decisionNoteLabel: string;
  decisionNotePlaceholder: string;
  approveEvent: string;
  blockEvent: string;
  decisionRecordedLabel: string;
}

export interface AgentGuardrailsScreenBaseProps
  extends Omit<ComponentProps<"div">, "children">, DataStatusProps {
  /** 可选应用外壳形态；传 false 或省略时独立渲染 */
  shell?: AppShellFrameVariant | false;
  /** 启用 shell 时的应用外壳数据 */
  shellData?: AppShellData;
  /** 受控规则启用状态映射表 */
  ruleEnabledMap?: Readonly<Record<string, boolean>>;
  /** 切换规则策略启用开关时触发 */
  onToggleRule?: (ruleId: string, enabled: boolean) => void;
  /** 受控当前选中的拦截事件 ID */
  selectedEventId?: string;
  /** 非受控初始选中的拦截事件 ID */
  defaultSelectedEventId?: string;
  /** 选中拦截事件时触发 */
  onSelectEvent?: (eventId: string) => void;
  /** 受控泳道严重度/复核筛选值 */
  severityFilter?: AgentGuardrailSeverityFilter;
  /** 非受控初始泳道筛选值 */
  defaultSeverityFilter?: AgentGuardrailSeverityFilter;
  /** 切换泳道筛选值时触发 */
  onSeverityFilterChange?: (filter: AgentGuardrailSeverityFilter) => void;
  /** 点击右侧面板「放行批准」按钮时触发 */
  onApproveEvent?: (event: AgentGuardrailEvent, note: string) => void;
  /** 点击右侧面板「确认拦截」按钮时触发 */
  onBlockEvent?: (event: AgentGuardrailEvent, note: string) => void;
  /** 自定义数值格式化 */
  formatValue?: (value: number) => string;
  /** 覆盖组件内部文案与无障碍标签 */
  labels?: Partial<AgentGuardrailsLabels>;
}

export type AgentGuardrailsScreenProps<TSource = AgentGuardrailsData> =
  AgentGuardrailsScreenBaseProps & DataSourceProps<AgentGuardrailsData, TSource>;
const GUARDRAIL_SEVERITY_LANES: readonly AgentGuardrailSeverity[] = [
  "critical",
  "high",
  "medium",
  "low",
];

const GUARDRAIL_TIMELINE_TICKS: readonly string[] = ["0s", "15s", "30s", "45s", "60s"];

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

interface GuardrailDecisionOverride {
  status: "approved" | "blocked";
  note: string;
}

const formatGuardrailNumber = (value: number, formatter?: (num: number) => string): string =>
  formatter ? formatter(value) : new Intl.NumberFormat().format(value);

const isAgentGuardrailsDataEmpty = (data?: AgentGuardrailsData): boolean => {
  if (!data) return true;
  return data.rules.length === 0 && data.events.length === 0;
};

const getGuardrailSeverityLabel = (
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

const getGuardrailActionLabel = (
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

const getGuardrailEventStatusLabel = (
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

const resolveGuardrailRuleEnabled = (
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

const resolveGuardrailEventPosition = (offsetSec: number): number => {
  const clamped = Math.min(58, Math.max(2, offsetSec));
  return Math.round((clamped / 60) * 100);
};

const applyGuardrailDecisionOverrides = (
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

const filterGuardrailEvents = (
  events: readonly AgentGuardrailEvent[],
  filter: AgentGuardrailSeverityFilter,
): readonly AgentGuardrailEvent[] => {
  if (filter === "all") return events;
  if (filter === "needs_review") return events.filter((event) => event.status === "needs_review");
  return events.filter((event) => event.severity === filter);
};

const pickDefaultGuardrailEventId = (events: readonly AgentGuardrailEvent[]): string =>
  events.find((event) => event.status === "needs_review")?.id ?? events[0]?.id ?? "";

const useGuardrailsControlledState = <T,>(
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

const stripAgentGuardrailsProps = (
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
interface GuardrailsHeaderProps {
  title: string;
  subtitle?: string;
  activeRulesCount: number;
  totalRulesCount: number;
  eventsCount: number;
  pendingReviewCount: number;
  labels: AgentGuardrailsLabels;
  formatValue?: (value: number) => string;
}

const GuardrailsHeaderBar = (props: GuardrailsHeaderProps) => (
  <header
    data-slot="agent-guardrails-header"
    className="flex min-h-10 shrink-0 flex-wrap items-center justify-between gap-2 border-b border-border/60 bg-card px-4 py-1.5"
  >
    <div className="flex min-w-0 items-center gap-2">
      <Shield className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
      <h2 className="m-0 truncate text-[13px] font-semibold tracking-tight text-foreground">
        {props.title}
      </h2>
      {props.subtitle && (
        <p className="m-0 hidden truncate text-[11px] text-muted-foreground @[760px]:block">
          {props.subtitle}
        </p>
      )}
    </div>
    <div className="flex flex-wrap items-center gap-1.5">
      <span className="inline-flex items-center gap-1 rounded-[5px] bg-success/12 px-1.5 py-0.5 font-mono text-[11px] font-medium text-success tabular-nums">
        <ShieldCheck className="size-3" aria-hidden="true" />
        {props.labels.activeRulesSummary(
          formatGuardrailNumber(props.activeRulesCount, props.formatValue),
          formatGuardrailNumber(props.totalRulesCount, props.formatValue),
        )}
      </span>
      <span className="rounded-[5px] bg-secondary px-1.5 py-0.5 font-mono text-[11px] font-medium text-muted-foreground tabular-nums">
        {props.labels.interceptionsSummary(
          formatGuardrailNumber(props.eventsCount, props.formatValue),
        )}
      </span>
      <span className="inline-flex items-center gap-1 rounded-[5px] bg-warning/15 px-1.5 py-0.5 font-mono text-[11px] font-medium text-warning tabular-nums">
        <ShieldAlert className="size-3" aria-hidden="true" />
        {props.labels.pendingReviewSummary(
          formatGuardrailNumber(props.pendingReviewCount, props.formatValue),
        )}
      </span>
    </div>
  </header>
);

interface GuardrailResolvedRule extends AgentGuardrailRule {
  resolvedEnabled: boolean;
}

interface GuardrailRuleCardProps {
  rule: GuardrailResolvedRule;
  labels: AgentGuardrailsLabels;
  formatValue?: (value: number) => string;
  onToggleRule: (ruleId: string, enabled: boolean) => void;
}

const GuardrailRuleCard = ({ rule, labels, formatValue, onToggleRule }: GuardrailRuleCardProps) => (
  <article
    data-slot="agent-guardrails-rule-card"
    data-rule-id={rule.id}
    data-enabled={rule.resolvedEnabled ? "true" : "false"}
    className="flex min-w-0 flex-col justify-between gap-2 rounded-lg bg-card p-2.5 shadow-[0_0_0_0.5px_var(--ui-border)] transition-colors duration-(--ui-duration-fast) hover:bg-secondary/30"
  >
    <div className="flex items-start justify-between gap-2">
      <div className="min-w-0 space-y-1">
        <div className="flex flex-wrap items-center gap-1.5">
          <h3 className="m-0 truncate text-xs font-semibold text-foreground">{rule.name}</h3>
          <span className={agentGuardrailsSeverityBadgeVariants({ severity: rule.severity })}>
            {getGuardrailSeverityLabel(rule.severity, labels)}
          </span>
        </div>
        <p className="m-0 line-clamp-2 text-[11px] leading-relaxed text-muted-foreground">
          {rule.description}
        </p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={rule.resolvedEnabled}
        aria-label={labels.toggleRuleAriaLabel(rule.name)}
        data-slot="agent-guardrails-rule-switch"
        onClick={() => onToggleRule(rule.id, !rule.resolvedEnabled)}
        className={agentGuardrailsSwitchTrackVariants({ checked: rule.resolvedEnabled })}
      >
        <span className={agentGuardrailsSwitchThumbVariants({ checked: rule.resolvedEnabled })} />
      </button>
    </div>
    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/50 pt-1.5 text-[11px] text-muted-foreground">
      <div className="flex items-center gap-1.5">
        <span className="rounded-[5px] bg-secondary px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground">
          {rule.category}
        </span>
        <span>{getGuardrailActionLabel(rule.action, labels)}</span>
      </div>
      <span className="font-mono tabular-nums">
        {labels.ruleHitsLabel(formatGuardrailNumber(rule.hitCount, formatValue))}
      </span>
    </div>
  </article>
);

interface GuardrailsRulesSectionProps {
  regionLabel: string;
  rules: readonly GuardrailResolvedRule[];
  labels: AgentGuardrailsLabels;
  formatValue?: (value: number) => string;
  onToggleRule: (ruleId: string, enabled: boolean) => void;
}

const GuardrailsRulesSection = ({
  regionLabel,
  rules,
  labels,
  formatValue,
  onToggleRule,
}: GuardrailsRulesSectionProps) => (
  <section
    aria-label={regionLabel}
    data-slot="agent-guardrails-rules"
    className="shrink-0 border-b border-border/60 bg-card px-4 py-2.5"
  >
    <div className="mb-2 flex items-center justify-between gap-2">
      <h2 className="m-0 text-xs font-semibold text-foreground">{labels.rulesHeading}</h2>
      <span className="font-mono text-[11px] text-muted-foreground tabular-nums">
        {formatGuardrailNumber(rules.length, formatValue)}
      </span>
    </div>
    <div className="grid grid-cols-1 gap-2 @[640px]:grid-cols-2 @[1020px]:grid-cols-4">
      {rules.map((rule) => (
        <GuardrailRuleCard
          key={rule.id}
          rule={rule}
          labels={labels}
          formatValue={formatValue}
          onToggleRule={onToggleRule}
        />
      ))}
    </div>
  </section>
);
interface GuardrailsLanesPaneProps {
  regionLabel: string;
  windowLabel: string;
  events: readonly AgentGuardrailEvent[];
  selectedEventId: string;
  severityFilter: AgentGuardrailSeverityFilter;
  labels: AgentGuardrailsLabels;
  formatValue?: (value: number) => string;
  onSeverityFilterChange: (filter: AgentGuardrailSeverityFilter) => void;
  onSelectEvent: (eventId: string) => void;
}

const GuardrailsFilterChips = ({
  severityFilter,
  labels,
  onSeverityFilterChange,
}: Pick<GuardrailsLanesPaneProps, "severityFilter" | "labels" | "onSeverityFilterChange">) => (
  <fieldset className="m-0 flex flex-wrap items-center gap-1 border-0 p-0">
    <legend className="sr-only">{labels.filterLegend}</legend>
    <button
      type="button"
      aria-pressed={severityFilter === "all"}
      onClick={() => onSeverityFilterChange("all")}
      className={agentGuardrailsFilterChipVariants({ active: severityFilter === "all" })}
    >
      {labels.filterAll}
    </button>
    <button
      type="button"
      aria-pressed={severityFilter === "needs_review"}
      onClick={() => onSeverityFilterChange("needs_review")}
      className={agentGuardrailsFilterChipVariants({ active: severityFilter === "needs_review" })}
    >
      {labels.filterNeedsReview}
    </button>
    {GUARDRAIL_SEVERITY_LANES.map((severity) => (
      <button
        key={severity}
        type="button"
        aria-pressed={severityFilter === severity}
        onClick={() => onSeverityFilterChange(severity)}
        className={agentGuardrailsFilterChipVariants({ active: severityFilter === severity })}
      >
        {getGuardrailSeverityLabel(severity, labels)}
      </button>
    ))}
  </fieldset>
);

interface GuardrailSwimlaneRowProps {
  severity: AgentGuardrailSeverity;
  events: readonly AgentGuardrailEvent[];
  selectedEventId: string;
  labels: AgentGuardrailsLabels;
  formatValue?: (value: number) => string;
  onSelectEvent: (eventId: string) => void;
}

const GuardrailSwimlaneRow = (props: GuardrailSwimlaneRowProps) => (
  <div
    data-slot="agent-guardrails-swimlane"
    data-severity={props.severity}
    className="grid grid-cols-[88px_minmax(0,1fr)] items-center gap-2 border-b border-border/50 bg-card py-2 last:border-b-0"
  >
    <div className="flex items-center justify-between gap-1.5">
      <span className={agentGuardrailsSeverityBadgeVariants({ severity: props.severity })}>
        {getGuardrailSeverityLabel(props.severity, props.labels)}
      </span>
      <span className="font-mono text-[10px] text-muted-foreground tabular-nums">
        {formatGuardrailNumber(props.events.length, props.formatValue)}
      </span>
    </div>
    <div className="relative h-7 rounded-md bg-secondary/50">
      {props.events.map((event) => {
        const leftPercent = resolveGuardrailEventPosition(event.offsetSec);
        const isSelected = event.id === props.selectedEventId;
        return (
          <button
            key={event.id}
            type="button"
            aria-pressed={isSelected}
            aria-label={`${event.ruleName} · ${event.target} · ${event.timestamp}`}
            data-slot="agent-guardrails-lane-marker"
            data-event-id={event.id}
            style={{ left: `${leftPercent}%` }}
            onClick={() => props.onSelectEvent(event.id)}
            className={agentGuardrailsLaneMarkerVariants({
              severity: event.severity,
              selected: isSelected,
            })}
          >
            <span className="max-w-[96px] truncate">{event.ruleName}</span>
          </button>
        );
      })}
    </div>
  </div>
);

const GuardrailEventRow = ({
  event,
  selected,
  labels,
  onSelect,
}: {
  event: AgentGuardrailEvent;
  selected: boolean;
  labels: AgentGuardrailsLabels;
  onSelect: (eventId: string) => void;
}) => (
  <button
    type="button"
    aria-pressed={selected}
    aria-label={`${event.ruleName} · ${event.target}`}
    data-slot="agent-guardrails-event-row"
    data-event-id={event.id}
    data-status={event.status}
    onClick={() => onSelect(event.id)}
    className={agentGuardrailsEventRowVariants({ selected })}
  >
    <div className="flex min-w-0 items-center gap-2">
      <span className={agentGuardrailsSeverityBadgeVariants({ severity: event.severity })}>
        {getGuardrailSeverityLabel(event.severity, labels)}
      </span>
      <div className="min-w-0">
        <p className="m-0 truncate text-xs font-semibold text-foreground">{event.ruleName}</p>
        <p className="m-0 truncate text-[11px] text-muted-foreground">
          {event.agentName} → <span className="font-mono">{event.target}</span>
        </p>
      </div>
    </div>
    <div className="flex shrink-0 items-center gap-2">
      <span className={agentGuardrailsEventStatusVariants({ status: event.status })}>
        {getGuardrailEventStatusLabel(event.status, labels)}
      </span>
      <span className="inline-flex items-center gap-1 font-mono text-[10px] text-muted-foreground tabular-nums">
        <Clock className="size-3" aria-hidden="true" />
        {event.timestamp}
      </span>
    </div>
  </button>
);

const GuardrailsTimelineHeader = (
  props: Pick<
    GuardrailsLanesPaneProps,
    "windowLabel" | "severityFilter" | "labels" | "onSeverityFilterChange"
  >,
) => (
  <div className="flex min-h-10 shrink-0 flex-wrap items-center justify-between gap-2 border-b border-border/60 bg-card px-4 py-1.5">
    <div className="flex items-center gap-2">
      <Activity className="size-3.5 text-muted-foreground" aria-hidden="true" />
      <h2 className="m-0 text-xs font-semibold text-foreground">{props.labels.lanesHeading}</h2>
      <span className="rounded-[5px] bg-secondary px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground tabular-nums">
        {props.windowLabel}
      </span>
    </div>
    <GuardrailsFilterChips
      severityFilter={props.severityFilter}
      labels={props.labels}
      onSeverityFilterChange={props.onSeverityFilterChange}
    />
  </div>
);

const GuardrailsEventFeed = ({
  events,
  selectedEventId,
  labels,
  onSelectEvent,
}: Pick<GuardrailsLanesPaneProps, "events" | "selectedEventId" | "labels" | "onSelectEvent">) => (
  <div className="space-y-1.5 pt-1">
    <h3 className="m-0 text-xs font-semibold text-foreground">{labels.eventListHeading}</h3>
    {events.length === 0 ? (
      <p className="m-0 rounded-lg bg-secondary/35 px-4 py-6 text-center text-xs text-muted-foreground shadow-[0_0_0_0.5px_var(--ui-border)]">
        {labels.emptyEventsHint}
      </p>
    ) : (
      <div className="flex flex-col border-t border-border/50 bg-card">
        {events.map((event) => (
          <GuardrailEventRow
            key={event.id}
            event={event}
            selected={event.id === selectedEventId}
            labels={labels}
            onSelect={onSelectEvent}
          />
        ))}
      </div>
    )}
  </div>
);

const GuardrailsLanesPane = (props: GuardrailsLanesPaneProps) => (
  <section
    aria-label={props.regionLabel}
    data-slot="agent-guardrails-lanes"
    className="flex min-h-0 flex-1 flex-col bg-card"
  >
    <GuardrailsTimelineHeader
      windowLabel={props.windowLabel}
      severityFilter={props.severityFilter}
      labels={props.labels}
      onSeverityFilterChange={props.onSeverityFilterChange}
    />
    <div
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
      tabIndex={0}
      className={`${agentGuardrailsScrollAreaClass} flex flex-col gap-3 px-4 py-3`}
    >
      <div className="grid grid-cols-[88px_minmax(0,1fr)] items-center gap-2">
        <span className="text-[10px] font-medium text-muted-foreground">{props.windowLabel}</span>
        <div className="flex items-center justify-between font-mono text-[10px] text-muted-foreground tabular-nums">
          {GUARDRAIL_TIMELINE_TICKS.map((tick) => (
            <span key={tick}>{tick}</span>
          ))}
        </div>
      </div>
      <div className="flex flex-col border-y border-border/50 bg-card">
        {GUARDRAIL_SEVERITY_LANES.map((severity) => (
          <GuardrailSwimlaneRow
            key={severity}
            severity={severity}
            events={props.events.filter((event) => event.severity === severity)}
            selectedEventId={props.selectedEventId}
            labels={props.labels}
            formatValue={props.formatValue}
            onSelectEvent={props.onSelectEvent}
          />
        ))}
      </div>
      <GuardrailsEventFeed
        events={props.events}
        selectedEventId={props.selectedEventId}
        labels={props.labels}
        onSelectEvent={props.onSelectEvent}
      />
    </div>
  </section>
);
const GuardrailMetaGrid = ({
  event,
  labels,
  formatValue,
}: {
  event: AgentGuardrailEvent;
  labels: AgentGuardrailsLabels;
  formatValue?: (value: number) => string;
}) => (
  <dl className="m-0 grid grid-cols-2 gap-x-3 gap-y-2 border-b border-border/50 pb-3">
    <div className="min-w-0">
      <dt className="text-[10px] text-muted-foreground">{labels.ruleMetaLabel}</dt>
      <dd className="m-0 mt-0.5 truncate text-xs font-semibold text-foreground">
        {event.ruleName}
      </dd>
    </div>
    <div className="min-w-0">
      <dt className="text-[10px] text-muted-foreground">{labels.agentMetaLabel}</dt>
      <dd className="m-0 mt-0.5 truncate text-xs font-medium text-foreground">{event.agentName}</dd>
    </div>
    <div className="min-w-0">
      <dt className="text-[10px] text-muted-foreground">{labels.targetMetaLabel}</dt>
      <dd className="m-0 mt-0.5 truncate font-mono text-xs text-foreground">{event.target}</dd>
    </div>
    <div className="min-w-0">
      <dt className="text-[10px] text-muted-foreground">{labels.riskScoreLabel}</dt>
      <dd className="m-0 mt-0.5 font-mono text-xs font-semibold text-foreground tabular-nums">
        {event.riskScore !== undefined
          ? `${formatGuardrailNumber(event.riskScore, formatValue)} / 100`
          : "—"}
      </dd>
    </div>
  </dl>
);

const GuardrailContextCards = ({
  event,
  labels,
}: {
  event: AgentGuardrailEvent;
  labels: AgentGuardrailsLabels;
}) => (
  <>
    <div className="rounded-lg bg-secondary/45 p-2.5 shadow-[0_0_0_0.5px_var(--ui-border)]">
      <div className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
        <ShieldAlert className="size-3.5 text-warning" aria-hidden="true" />
        <span>{labels.reasonHeading}</span>
      </div>
      <p className="mt-1.5 mb-0 text-xs leading-relaxed text-foreground">{event.reason}</p>
    </div>
    {event.matchedSnippet && (
      <div className="rounded-lg bg-destructive/12 p-2.5 shadow-[0_0_0_0.5px_var(--ui-destructive)]">
        <p className="m-0 text-[11px] font-semibold text-destructive">
          {labels.matchedSnippetHeading}
        </p>
        <pre className="mt-1.5 mb-0 overflow-x-auto whitespace-pre-wrap break-words rounded-md bg-card p-2 font-mono text-[11px] text-foreground shadow-[0_0_0_0.5px_var(--ui-border)]">
          {event.matchedSnippet}
        </pre>
      </div>
    )}
    <div className="rounded-lg bg-secondary/45 p-2.5 shadow-[0_0_0_0.5px_var(--ui-border)]">
      <p className="m-0 text-[11px] font-semibold text-muted-foreground">
        {labels.requestContextHeading}
      </p>
      <pre className="mt-1.5 mb-0 overflow-x-auto whitespace-pre-wrap break-words rounded-md bg-card p-2.5 font-mono text-[11px] leading-relaxed text-foreground shadow-[0_0_0_0.5px_var(--ui-border)]">
        {event.requestSnippet}
      </pre>
    </div>
  </>
);

const GuardrailDecisionSummary = ({
  event,
  labels,
}: {
  event: AgentGuardrailEvent;
  labels: AgentGuardrailsLabels;
}) => (
  <div
    data-slot="agent-guardrails-decision-summary"
    className="shrink-0 border-t border-border/60 bg-card px-3.5 py-2.5 text-xs"
  >
    <div className="flex items-center justify-between gap-2">
      <span className="font-medium text-muted-foreground">{labels.decisionRecordedLabel}</span>
      <span className={agentGuardrailsEventStatusVariants({ status: event.status })}>
        {getGuardrailEventStatusLabel(event.status, labels)}
      </span>
    </div>
    {event.decisionNote && (
      <p className="mt-1.5 mb-0 text-xs text-foreground">{event.decisionNote}</p>
    )}
  </div>
);

interface GuardrailDecisionFooterProps {
  event: AgentGuardrailEvent;
  labels: AgentGuardrailsLabels;
  onApproveEvent: (event: AgentGuardrailEvent, note: string) => void;
  onBlockEvent: (event: AgentGuardrailEvent, note: string) => void;
}

const GuardrailDecisionFooter = (props: GuardrailDecisionFooterProps) => {
  const [note, setNote] = useState(props.event.decisionNote ?? "");
  if (props.event.status !== "needs_review") {
    return <GuardrailDecisionSummary event={props.event} labels={props.labels} />;
  }
  return (
    <div
      data-slot="agent-guardrails-review-actions"
      className="shrink-0 space-y-2 border-t border-border/60 bg-card px-3.5 py-2.5"
    >
      <input
        type="text"
        value={note}
        onChange={(ev) => setNote(ev.target.value)}
        aria-label={props.labels.decisionNoteLabel}
        placeholder={props.labels.decisionNotePlaceholder}
        className="box-border h-7 w-full rounded-md border-0 bg-card px-2.5 text-xs text-foreground shadow-[0_0_0_0.5px_var(--ui-border)] outline-none placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring"
      />
      <div className="flex items-center justify-end gap-2">
        <button
          type="button"
          onClick={() => props.onBlockEvent(props.event, note.trim())}
          className={agentGuardrailsBlockButtonClass}
        >
          <ShieldOff className="size-3.5" aria-hidden="true" />
          <span>{props.labels.blockEvent}</span>
        </button>
        <button
          type="button"
          onClick={() => props.onApproveEvent(props.event, note.trim())}
          className={agentGuardrailsApproveButtonClass}
        >
          <Check className="size-3.5" aria-hidden="true" />
          <span>{props.labels.approveEvent}</span>
        </button>
      </div>
    </div>
  );
};

interface GuardrailsDetailPaneProps {
  regionLabel: string;
  event?: AgentGuardrailEvent;
  labels: AgentGuardrailsLabels;
  formatValue?: (value: number) => string;
  onApproveEvent: (event: AgentGuardrailEvent, note: string) => void;
  onBlockEvent: (event: AgentGuardrailEvent, note: string) => void;
}

const GuardrailDetailBody = ({
  event,
  labels,
  formatValue,
}: {
  event: AgentGuardrailEvent;
  labels: AgentGuardrailsLabels;
  formatValue?: (value: number) => string;
}) => (
  <div
    // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
    tabIndex={0}
    className={`${agentGuardrailsScrollAreaClass} flex flex-col gap-3 p-3.5`}
  >
    <div className="flex flex-wrap items-center justify-between gap-2">
      <span className="rounded-[5px] bg-secondary px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground tabular-nums">
        {event.id} · {event.timestamp}
      </span>
      <span className={agentGuardrailsSeverityBadgeVariants({ severity: event.severity })}>
        {getGuardrailSeverityLabel(event.severity, labels)}
      </span>
    </div>
    <GuardrailMetaGrid event={event} labels={labels} formatValue={formatValue} />
    <GuardrailContextCards event={event} labels={labels} />
  </div>
);

const GuardrailsDetailPane = (props: GuardrailsDetailPaneProps) => (
  <aside
    aria-label={props.regionLabel}
    data-slot="agent-guardrails-detail"
    data-event-id={props.event?.id}
    className="flex min-h-0 flex-col border-t border-border/60 bg-card @[940px]:w-[360px] @[940px]:shrink-0 @[940px]:border-t-0 @[940px]:border-l"
  >
    <div className="flex min-h-10 shrink-0 items-center justify-between gap-2 border-b border-border/60 bg-card px-3.5 py-1.5">
      <h2 className="m-0 truncate text-xs font-semibold text-foreground">
        {props.labels.detailHeading}
      </h2>
      {props.event && (
        <span className={agentGuardrailsEventStatusVariants({ status: props.event.status })}>
          {getGuardrailEventStatusLabel(props.event.status, props.labels)}
        </span>
      )}
    </div>
    {!props.event ? (
      <p className="m-0 p-4 text-xs text-muted-foreground">{props.labels.emptyDetailHint}</p>
    ) : (
      <>
        <GuardrailDetailBody
          event={props.event}
          labels={props.labels}
          formatValue={props.formatValue}
        />
        <GuardrailDecisionFooter
          key={props.event.id}
          event={props.event}
          labels={props.labels}
          onApproveEvent={props.onApproveEvent}
          onBlockEvent={props.onBlockEvent}
        />
      </>
    )}
  </aside>
);
const EMPTY_GUARDRAILS_DATA: AgentGuardrailsData = {
  title: "",
  rules: [],
  events: [],
};

const useGuardrailRuleToggles = (
  rules: AgentGuardrailsData["rules"],
  controlledMap?: Readonly<Record<string, boolean>>,
  onToggleRule?: (ruleId: string, enabled: boolean) => void,
) => {
  const [localRuleMap, setLocalRuleMap] = useState<ReadonlyMap<string, boolean>>(() => new Map());
  const resolvedRules = useMemo<readonly GuardrailResolvedRule[]>(
    () =>
      rules.map((rule) => ({
        ...rule,
        resolvedEnabled: resolveGuardrailRuleEnabled(rule, localRuleMap, controlledMap),
      })),
    [rules, localRuleMap, controlledMap],
  );
  const handleToggleRule = (ruleId: string, enabled: boolean) => {
    if (!controlledMap) {
      setLocalRuleMap((prev) => new Map(prev).set(ruleId, enabled));
    }
    onToggleRule?.(ruleId, enabled);
  };
  return { resolvedRules, handleToggleRule };
};

const useGuardrailEventsState = <TSource,>(
  props: AgentGuardrailsScreenProps<TSource>,
  events: AgentGuardrailsData["events"],
) => {
  const [severityFilter, setSeverityFilter] =
    useGuardrailsControlledState<AgentGuardrailSeverityFilter>(
      props.severityFilter,
      props.defaultSeverityFilter ?? "all",
      props.onSeverityFilterChange,
    );
  const [selectedEventId, setSelectedEventId] = useGuardrailsControlledState(
    props.selectedEventId,
    props.defaultSelectedEventId ?? pickDefaultGuardrailEventId(events),
    props.onSelectEvent,
  );
  const [decisions, setDecisions] = useState<Record<string, GuardrailDecisionOverride>>({});
  const effectiveEvents = useMemo(
    () => applyGuardrailDecisionOverrides(events, decisions),
    [events, decisions],
  );
  const filteredEvents = useMemo(
    () => filterGuardrailEvents(effectiveEvents, severityFilter),
    [effectiveEvents, severityFilter],
  );
  const selectedEvent = useMemo(
    () => effectiveEvents.find((event) => event.id === selectedEventId) ?? filteredEvents[0],
    [effectiveEvents, selectedEventId, filteredEvents],
  );
  return {
    severityFilter,
    setSeverityFilter,
    selectedEventId: selectedEvent?.id ?? "",
    setSelectedEventId,
    setDecisions,
    effectiveEvents,
    filteredEvents,
    selectedEvent,
  };
};

const useGuardrailsState = <TSource,>(props: AgentGuardrailsScreenProps<TSource>) => {
  const adapted = useAdaptedData<AgentGuardrailsData, TSource>(props);
  const model = adapted ?? EMPTY_GUARDRAILS_DATA;
  const labels = useMemo(
    () => ({ ...DEFAULT_AGENT_GUARDRAILS_LABELS, ...props.labels }),
    [props.labels],
  );
  const rulesState = useGuardrailRuleToggles(model.rules, props.ruleEnabledMap, props.onToggleRule);
  const eventsState = useGuardrailEventsState(props, model.events);
  return {
    model,
    labels,
    resolvedStatus: resolveDataStatus(props.status, isAgentGuardrailsDataEmpty(adapted)),
    ...rulesState,
    ...eventsState,
  };
};

interface GuardrailsWorkspaceProps {
  uid: string;
  state: ReturnType<typeof useGuardrailsState>;
  formatValue?: (value: number) => string;
  onApproveEvent?: (event: AgentGuardrailEvent, note: string) => void;
  onBlockEvent?: (event: AgentGuardrailEvent, note: string) => void;
}

const GuardrailsMainSplit = (props: GuardrailsWorkspaceProps) => {
  const { state, uid, formatValue } = props;
  const handleApprove = (event: AgentGuardrailEvent, note: string) => {
    state.setDecisions((prev) => ({ ...prev, [event.id]: { status: "approved", note } }));
    props.onApproveEvent?.(event, note);
  };
  const handleBlock = (event: AgentGuardrailEvent, note: string) => {
    state.setDecisions((prev) => ({ ...prev, [event.id]: { status: "blocked", note } }));
    props.onBlockEvent?.(event, note);
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-hidden @[940px]:flex-row">
      <GuardrailsLanesPane
        regionLabel={`${state.labels.lanesRegionLabel} (${uid})`}
        windowLabel={state.model.windowLabel ?? state.labels.defaultWindowLabel}
        events={state.filteredEvents}
        selectedEventId={state.selectedEventId}
        severityFilter={state.severityFilter}
        labels={state.labels}
        formatValue={formatValue}
        onSeverityFilterChange={state.setSeverityFilter}
        onSelectEvent={state.setSelectedEventId}
      />
      <GuardrailsDetailPane
        regionLabel={`${state.labels.detailRegionLabel} (${uid})`}
        event={state.selectedEvent}
        labels={state.labels}
        formatValue={formatValue}
        onApproveEvent={handleApprove}
        onBlockEvent={handleBlock}
      />
    </div>
  );
};

const GuardrailsWorkspace = (props: GuardrailsWorkspaceProps) => {
  const { state, uid, formatValue } = props;
  const activeRulesCount = state.resolvedRules.filter((rule) => rule.resolvedEnabled).length;
  const pendingReviewCount = state.effectiveEvents.filter(
    (event) => event.status === "needs_review",
  ).length;

  return (
    <>
      <GuardrailsHeaderBar
        title={state.model.title}
        subtitle={state.model.subtitle}
        activeRulesCount={activeRulesCount}
        totalRulesCount={state.resolvedRules.length}
        eventsCount={state.effectiveEvents.length}
        pendingReviewCount={pendingReviewCount}
        labels={state.labels}
        formatValue={formatValue}
      />
      <GuardrailsRulesSection
        regionLabel={`${state.labels.rulesRegionLabel} (${uid})`}
        rules={state.resolvedRules}
        labels={state.labels}
        formatValue={formatValue}
        onToggleRule={state.handleToggleRule}
      />
      <GuardrailsMainSplit {...props} />
    </>
  );
};

const wrapGuardrailsShell = <TSource,>(
  props: AgentGuardrailsScreenProps<TSource>,
  domProps: Record<string, unknown>,
  content: ReactNode,
) =>
  props.shell ? (
    <AppShell
      {...domProps}
      frame={props.shell}
      data={props.shellData}
      header={false}
      showWorkspace={false}
      className={props.className}
      style={props.style}
    >
      {content}
    </AppShell>
  ) : (
    content
  );

export const AgentGuardrailsScreen = <TSource = AgentGuardrailsData,>(
  props: AgentGuardrailsScreenProps<TSource>,
) => {
  const uid = useId();
  const state = useGuardrailsState(props);
  const inShell = Boolean(props.shell);
  const domProps = stripAgentGuardrailsProps(props);

  const screenNode = (
    <div
      {...(inShell ? {} : domProps)}
      data-slot="agent-guardrails-screen"
      data-in-shell={inShell ? "true" : "false"}
      className={cn(agentGuardrailsRootVariants({ inShell }), !inShell && props.className)}
      style={inShell ? undefined : props.style}
    >
      <DataState
        status={state.resolvedStatus}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={state.labels}
        className="flex min-h-0 flex-1 flex-col"
      >
        <GuardrailsWorkspace
          uid={uid}
          state={state}
          formatValue={props.formatValue}
          onApproveEvent={props.onApproveEvent}
          onBlockEvent={props.onBlockEvent}
        />
      </DataState>
    </div>
  );

  return wrapGuardrailsShell(props, domProps, screenNode);
};
