"use client";

/**
 * AgentGuardrailsScreen 右侧拦截事件上下文详情与人工复核（放行批准 / 确认拦截）面板。
 */
import { Check, ShieldAlert, ShieldOff } from "lucide-react";
import { useState } from "react";
import {
  formatGuardrailNumber,
  getGuardrailEventStatusLabel,
  getGuardrailSeverityLabel,
} from "./agent-guardrails-screen.a-model.js";
import type {
  AgentGuardrailEvent,
  AgentGuardrailsLabels,
} from "./agent-guardrails-screen.types.js";
import {
  agentGuardrailsApproveButtonClass,
  agentGuardrailsBlockButtonClass,
  agentGuardrailsEventStatusVariants,
  agentGuardrailsScrollAreaClass,
  agentGuardrailsSeverityBadgeVariants,
} from "./agent-guardrails-screen.variants.js";

const GuardrailMetaGrid = ({
  event,
  labels,
  formatValue,
}: {
  event: AgentGuardrailEvent;
  labels: AgentGuardrailsLabels;
  formatValue?: (value: number) => string;
}) => (
  <dl className="m-0 grid grid-cols-2 gap-2">
    <div className="rounded-lg border border-border bg-background px-2.5 py-2">
      <dt className="text-[10px] text-muted-foreground">{labels.ruleMetaLabel}</dt>
      <dd className="m-0 mt-0.5 truncate text-xs font-semibold text-foreground">
        {event.ruleName}
      </dd>
    </div>
    <div className="rounded-lg border border-border bg-background px-2.5 py-2">
      <dt className="text-[10px] text-muted-foreground">{labels.agentMetaLabel}</dt>
      <dd className="m-0 mt-0.5 truncate text-xs font-medium text-foreground">{event.agentName}</dd>
    </div>
    <div className="rounded-lg border border-border bg-background px-2.5 py-2">
      <dt className="text-[10px] text-muted-foreground">{labels.targetMetaLabel}</dt>
      <dd className="m-0 mt-0.5 truncate font-mono text-xs text-foreground">{event.target}</dd>
    </div>
    <div className="rounded-lg border border-border bg-background px-2.5 py-2">
      <dt className="text-[10px] text-muted-foreground">{labels.riskScoreLabel}</dt>
      <dd className="m-0 mt-0.5 font-mono text-xs font-semibold text-foreground">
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
    <div className="rounded-xl border border-border bg-background p-3">
      <div className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
        <ShieldAlert className="size-3.5 text-warning" aria-hidden="true" />
        <span>{labels.reasonHeading}</span>
      </div>
      <p className="mt-1.5 mb-0 text-xs leading-relaxed text-foreground">{event.reason}</p>
    </div>
    {event.matchedSnippet && (
      <div className="rounded-xl border border-destructive bg-destructive/12 p-3">
        <p className="m-0 text-[11px] font-semibold text-destructive">
          {labels.matchedSnippetHeading}
        </p>
        <pre className="mt-1.5 mb-0 overflow-x-auto whitespace-pre-wrap break-words rounded-lg border border-border bg-card p-2 font-mono text-[11px] text-foreground">
          {event.matchedSnippet}
        </pre>
      </div>
    )}
    <div className="rounded-xl border border-border bg-background p-3">
      <p className="m-0 text-[11px] font-semibold text-muted-foreground">
        {labels.requestContextHeading}
      </p>
      <pre className="mt-1.5 mb-0 overflow-x-auto whitespace-pre-wrap break-words rounded-lg border border-border bg-card p-2.5 font-mono text-[11px] leading-relaxed text-foreground">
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
    className="shrink-0 border-t border-border bg-background px-3.5 py-2.5 text-xs"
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
      className="shrink-0 space-y-2 border-t border-border bg-background px-3.5 py-3"
    >
      <input
        type="text"
        value={note}
        onChange={(ev) => setNote(ev.target.value)}
        aria-label={props.labels.decisionNoteLabel}
        placeholder={props.labels.decisionNotePlaceholder}
        className="box-border h-8 w-full rounded-lg border border-border bg-card px-2.5 text-xs text-foreground outline-none placeholder:text-muted-foreground focus:border-ring/50 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring"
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

export interface GuardrailsDetailPaneProps {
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
      <span className="rounded bg-secondary px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground">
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

export const GuardrailsDetailPane = (props: GuardrailsDetailPaneProps) => (
  <aside
    aria-label={props.regionLabel}
    data-slot="agent-guardrails-detail"
    data-event-id={props.event?.id}
    className="flex min-h-0 flex-col border-t border-border bg-card @[940px]:w-[360px] @[940px]:shrink-0 @[940px]:border-t-0 @[940px]:border-l"
  >
    <div className="flex shrink-0 items-center justify-between gap-2 border-b border-border px-3.5 py-2.5">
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
