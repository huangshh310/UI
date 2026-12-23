"use client";

import { Minus, Pause, Play, Plus } from "lucide-react";
import {
  computeWorkloadPercent,
  formatWorkloadNumber,
  getWorkloadStatusLabel,
  resolveWorkloadQuotaFillLevel,
} from "./agent-workload-screen.a-model.js";
import type {
  AgentWorkloadAgent,
  AgentWorkloadLimitAction,
  AgentWorkloadScreenLabels,
} from "./agent-workload-screen.types.js";
import {
  agentWorkloadActionBtnClass,
  agentWorkloadCardClass,
  agentWorkloadIconBtnClass,
  agentWorkloadQuotaFillVariants,
  agentWorkloadStatusBadgeVariants,
} from "./agent-workload-screen.variants.js";

const RESUME_PRIMARY_BTN_CLASS =
  "box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1 rounded-md border-0 bg-primary px-2.5 text-[11px] font-medium text-primary-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none";

const AgentWorkloadQuotaBar = ({
  agent,
  percent,
  labels,
  formatValue,
}: {
  agent: AgentWorkloadAgent;
  percent: number;
  labels: AgentWorkloadScreenLabels;
  formatValue?: (val: number) => string;
}) => {
  const fillLevel = resolveWorkloadQuotaFillLevel(percent, agent.status === "paused");
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center justify-between gap-2 font-mono text-[11px] tabular-nums">
        <span className="text-muted-foreground">
          {labels.concurrencyUsageLabel(
            formatWorkloadNumber(agent.currentConcurrency, formatValue),
            formatWorkloadNumber(agent.quotaLimit, formatValue),
          )}
        </span>
        <span className="font-semibold text-foreground">{percent}%</span>
      </div>
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-secondary/80">
        <div
          className={agentWorkloadQuotaFillVariants({ level: fillLevel })}
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
};

const AgentWorkloadQuotaControls = (p: {
  agent: AgentWorkloadAgent;
  labels: AgentWorkloadScreenLabels;
  formatValue?: (val: number) => string;
  onAdjust: (agent: AgentWorkloadAgent, action: AgentWorkloadLimitAction) => void;
}) => {
  const paused = p.agent.status === "paused";
  const minLimit = p.agent.minLimit ?? 1;
  const maxLimit = p.agent.maxLimit ?? 32;
  return (
    <div className="flex items-center justify-between gap-2">
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          disabled={p.agent.quotaLimit <= minLimit}
          aria-label={p.labels.decreaseLimitAriaLabel(p.agent.name)}
          onClick={() => p.onAdjust(p.agent, "decrease")}
          className={agentWorkloadIconBtnClass}
        >
          <Minus className="size-3.5" aria-hidden="true" />
        </button>
        <span className="min-w-[2.25rem] text-center font-mono text-xs font-semibold text-foreground tabular-nums">
          {formatWorkloadNumber(p.agent.quotaLimit, p.formatValue)}
        </span>
        <button
          type="button"
          disabled={p.agent.quotaLimit >= maxLimit}
          aria-label={p.labels.increaseLimitAriaLabel(p.agent.name)}
          onClick={() => p.onAdjust(p.agent, "increase")}
          className={agentWorkloadIconBtnClass}
        >
          <Plus className="size-3.5" aria-hidden="true" />
        </button>
      </div>
      <button
        type="button"
        onClick={() => p.onAdjust(p.agent, paused ? "resume" : "pause")}
        className={paused ? RESUME_PRIMARY_BTN_CLASS : agentWorkloadActionBtnClass}
      >
        {paused ? (
          <Play className="size-3" aria-hidden="true" />
        ) : (
          <Pause className="size-3" aria-hidden="true" />
        )}
        <span>{paused ? p.labels.resumeAgentAction : p.labels.pauseAgentAction}</span>
      </button>
    </div>
  );
};

const AgentWorkloadQuotaCard = ({
  agent,
  labels,
  formatValue,
  onAdjust,
}: {
  agent: AgentWorkloadAgent;
  labels: AgentWorkloadScreenLabels;
  formatValue?: (val: number) => string;
  onAdjust: (agent: AgentWorkloadAgent, action: AgentWorkloadLimitAction) => void;
}) => {
  const percent = computeWorkloadPercent(agent.currentConcurrency, agent.quotaLimit);
  return (
    <article
      data-slot="agent-workload-limit-card"
      data-agent-id={agent.id}
      data-status={agent.status}
      className="box-border flex flex-col gap-2.5 border-b border-border/50 py-3 first:pt-0 last:border-b-0 last:pb-0"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex min-w-0 flex-col gap-0.5">
          <span className="truncate text-xs font-semibold text-foreground">{agent.name}</span>
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="truncate text-[11px] text-muted-foreground">{agent.role}</span>
            {agent.model && (
              <span className="rounded-[5px] bg-secondary/75 px-1.5 py-0.5 font-mono text-[10px] font-medium text-muted-foreground">
                {agent.model}
              </span>
            )}
          </div>
        </div>
        <span className={agentWorkloadStatusBadgeVariants({ status: agent.status })}>
          {getWorkloadStatusLabel(agent.status, labels)}
        </span>
      </div>
      <AgentWorkloadQuotaBar
        agent={agent}
        percent={percent}
        labels={labels}
        formatValue={formatValue}
      />
      <AgentWorkloadQuotaControls
        agent={agent}
        labels={labels}
        formatValue={formatValue}
        onAdjust={onAdjust}
      />
    </article>
  );
};

export interface AgentWorkloadLimitsPanelProps {
  agents: readonly AgentWorkloadAgent[];
  labels: AgentWorkloadScreenLabels;
  formatValue?: (val: number) => string;
  onAdjust: (agent: AgentWorkloadAgent, action: AgentWorkloadLimitAction) => void;
}

export const AgentWorkloadLimitsPanel = (props: AgentWorkloadLimitsPanelProps) => (
  <section data-slot="agent-workload-limits" className={agentWorkloadCardClass}>
    <div className="flex flex-col gap-0.5 border-b border-border/50 pb-3">
      <h2 className="m-0 text-sm font-semibold text-foreground">{props.labels.limitsHeading}</h2>
      <p className="m-0 text-[11px] text-muted-foreground">{props.labels.limitsSubtitle}</p>
    </div>
    <div className="flex flex-col">
      {props.agents.map((agent) => (
        <AgentWorkloadQuotaCard
          key={agent.id}
          agent={agent}
          labels={props.labels}
          formatValue={props.formatValue}
          onAdjust={props.onAdjust}
        />
      ))}
    </div>
  </section>
);
