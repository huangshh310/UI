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
    className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-border bg-card px-4 py-3"
  >
    <div className="flex min-w-0 items-center gap-2.5">
      <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-xl bg-secondary text-info">
        <Shield className="size-4" aria-hidden="true" />
      </span>
      <div className="min-w-0">
        <h2 className="m-0 truncate text-sm font-semibold text-foreground">{props.title}</h2>
        {props.subtitle && (
          <p className="m-0 truncate text-xs text-muted-foreground">{props.subtitle}</p>
        )}
      </div>
    </div>
    <div className="flex flex-wrap items-center gap-1.5">
      <span className="inline-flex items-center gap-1 rounded-full bg-success/12 px-2 py-0.5 text-[11px] font-medium text-success">
        <ShieldCheck className="size-3" aria-hidden="true" />
        {props.labels.activeRulesSummary(
          formatGuardrailNumber(props.activeRulesCount, props.formatValue),
          formatGuardrailNumber(props.totalRulesCount, props.formatValue),
        )}
      </span>
      <span className="rounded-full bg-secondary px-2 py-0.5 text-[11px] font-medium text-foreground">
        {props.labels.interceptionsSummary(
          formatGuardrailNumber(props.eventsCount, props.formatValue),
        )}
      </span>
      <span className="inline-flex items-center gap-1 rounded-full bg-warning/14 px-2 py-0.5 text-[11px] font-medium text-warning">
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
    className="flex min-w-0 flex-col justify-between gap-2 rounded-xl border border-border bg-card p-3"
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
    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-2 text-[11px] text-muted-foreground">
      <div className="flex items-center gap-1.5">
        <span className="rounded bg-secondary px-1.5 py-0.5 text-[10px] font-medium text-foreground">
          {rule.category}
        </span>
        <span>{getGuardrailActionLabel(rule.action, labels)}</span>
      </div>
      <span className="font-mono">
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
    className="shrink-0 border-b border-border bg-background px-4 py-3"
  >
    <div className="mb-2 flex items-center justify-between gap-2">
      <h2 className="m-0 text-xs font-semibold text-foreground">{labels.rulesHeading}</h2>
      <span className="font-mono text-[11px] text-muted-foreground">
        {formatGuardrailNumber(rules.length, formatValue)}
      </span>
    </div>
    <div className="grid grid-cols-1 gap-2.5 @[640px]:grid-cols-2 @[1020px]:grid-cols-4">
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
