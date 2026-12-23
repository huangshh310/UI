"use client";

/**
 * AgentGuardrailsScreen 顶部概览栏与上方安全护栏规则策略清单及启用开关。
 */
import { Shield, ShieldAlert, ShieldCheck } from "lucide-react";
import {
  formatGuardrailNumber,
  getGuardrailActionLabel,
  getGuardrailSeverityLabel,
} from "./agent-guardrails-screen.a-model.js";
import type { AgentGuardrailRule, AgentGuardrailsLabels } from "./agent-guardrails-screen.types.js";
import {
  agentGuardrailsSeverityBadgeVariants,
  agentGuardrailsSwitchThumbVariants,
  agentGuardrailsSwitchTrackVariants,
} from "./agent-guardrails-screen.variants.js";

export interface GuardrailsHeaderProps {
  title: string;
  subtitle?: string;
  activeRulesCount: number;
  totalRulesCount: number;
  eventsCount: number;
  pendingReviewCount: number;
  labels: AgentGuardrailsLabels;
  formatValue?: (value: number) => string;
}

export const GuardrailsHeaderBar = (props: GuardrailsHeaderProps) => (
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

export interface GuardrailResolvedRule extends AgentGuardrailRule {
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

export interface GuardrailsRulesSectionProps {
  regionLabel: string;
  rules: readonly GuardrailResolvedRule[];
  labels: AgentGuardrailsLabels;
  formatValue?: (value: number) => string;
  onToggleRule: (ruleId: string, enabled: boolean) => void;
}

export const GuardrailsRulesSection = ({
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
