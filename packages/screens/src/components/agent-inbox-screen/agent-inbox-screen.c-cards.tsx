"use client";

/**
 * AgentInboxScreen 方案变体对比卡片与动作审批预览卡片。
 */
import { ShieldAlert, Terminal } from "lucide-react";
import { getInboxUrgencyLabel } from "./agent-inbox-screen.a-model.js";
import type {
  AgentInboxDecisionItem,
  AgentInboxDecisionVariant,
  AgentInboxScreenLabels,
} from "./agent-inbox-screen.types.js";
import {
  agentInboxUrgencyBadgeVariants,
  agentInboxVariantCardVariants,
  inboxKeycapClass,
} from "./agent-inbox-screen.variants.js";

const VariantMetricsGrid = ({ variant }: { variant: AgentInboxDecisionVariant }) => {
  if (!variant.metrics || variant.metrics.length === 0) return null;
  return (
    <dl className="m-0 grid w-full grid-cols-2 gap-1.5">
      {variant.metrics.map((metric) => (
        <div
          key={metric.label}
          className="rounded-lg bg-secondary/35 px-2.5 py-1.5 shadow-[0_0_0_0.5px_var(--ui-border)]"
        >
          <dt className="text-[10px] text-muted-foreground">{metric.label}</dt>
          <dd className="m-0 mt-0.5 font-mono text-[11px] font-semibold text-foreground tabular-nums">
            {metric.value}
          </dd>
        </div>
      ))}
    </dl>
  );
};

export const InboxVariantOptionCard = ({
  variant,
  index,
  selected,
  labels,
  onSelect,
}: {
  variant: AgentInboxDecisionVariant;
  index: number;
  selected: boolean;
  labels: AgentInboxScreenLabels;
  onSelect: () => void;
}) => (
  <button
    type="button"
    aria-pressed={selected}
    data-inbox-option="true"
    data-option-id={variant.id}
    onClick={onSelect}
    className={agentInboxVariantCardVariants({ selected })}
  >
    <div className="flex w-full items-start justify-between gap-2">
      <div className="flex min-w-0 items-center gap-2">
        <span className={inboxKeycapClass}>{index + 1}</span>
        <span className="truncate text-xs font-semibold text-foreground">{variant.title}</span>
      </div>
      {(variant.recommended || variant.badge) && (
        <span className="shrink-0 rounded-[5px] bg-info/12 px-1.5 py-0.5 text-[10px] font-medium text-info">
          {variant.badge ?? labels.recommendedTag}
        </span>
      )}
    </div>
    <p className="m-0 text-xs leading-relaxed text-muted-foreground">{variant.summary}</p>
    <VariantMetricsGrid variant={variant} />
    {variant.preview && (
      <pre className="m-0 w-full overflow-x-auto rounded-lg bg-secondary/35 p-2 font-mono text-[11px] whitespace-pre-wrap text-foreground shadow-[0_0_0_0.5px_var(--ui-border)]">
        {variant.preview}
      </pre>
    )}
  </button>
);

export const InboxApprovalPreviewCard = ({
  item,
  labels,
}: {
  item: AgentInboxDecisionItem;
  labels: AgentInboxScreenLabels;
}) => {
  const action = item.action;
  if (!action) return null;
  return (
    <div
      data-slot="agent-inbox-action-preview"
      className="flex flex-col gap-2.5 rounded-xl bg-card p-3.5 shadow-[0_0_0_0.5px_var(--ui-border)]"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-foreground">
          <Terminal className="size-3.5 text-info" aria-hidden="true" />
          {action.actionName}
        </span>
        <span className={agentInboxUrgencyBadgeVariants({ urgency: action.riskLevel })}>
          <ShieldAlert className="size-3" aria-hidden="true" />
          {getInboxUrgencyLabel(action.riskLevel, labels)}
        </span>
      </div>
      <div className="text-xs text-muted-foreground">
        <span className="font-medium text-foreground">{labels.actionTargetLabel}：</span>
        <span className="font-mono">{action.target}</span>
      </div>
      {action.payloadPreview && (
        <div>
          <div className="mb-1 text-[11px] font-medium text-muted-foreground">
            {labels.payloadHeading}
          </div>
          <pre className="m-0 overflow-x-auto rounded-lg bg-secondary/35 p-2.5 font-mono text-[11px] whitespace-pre-wrap text-foreground shadow-[0_0_0_0.5px_var(--ui-border)]">
            {action.payloadPreview}
          </pre>
        </div>
      )}
      {action.rollbackNote && (
        <div className="rounded-lg bg-secondary/50 px-2.5 py-1.5 text-xs text-foreground">
          <span className="font-medium">{labels.rollbackNoteLabel}：</span>
          {action.rollbackNote}
        </div>
      )}
    </div>
  );
};
