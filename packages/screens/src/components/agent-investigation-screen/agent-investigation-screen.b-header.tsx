"use client";

import { Clock, Globe, ShieldAlert } from "lucide-react";
import { getInvestigationStatusLabel } from "./agent-investigation-screen.a-model.js";
import type {
  AgentInvestigationIncident,
  AgentInvestigationScreenLabels,
  AgentInvestigationStatus,
} from "./agent-investigation-screen.types.js";
import {
  agentInvestigationHeaderClass,
  agentInvestigationIncidentStatusVariants,
  agentInvestigationSeverityVariants,
} from "./agent-investigation-screen.variants.js";

export interface AgentInvestigationHeaderProps {
  incident: AgentInvestigationIncident;
  effectiveStatus: AgentInvestigationStatus;
  labels: AgentInvestigationScreenLabels;
}

export const AgentInvestigationHeader = ({
  incident,
  effectiveStatus,
  labels,
}: AgentInvestigationHeaderProps) => (
  <header data-slot="agent-investigation-header" className={agentInvestigationHeaderClass}>
    <div className="flex min-w-0 flex-wrap items-center gap-2">
      <span className={agentInvestigationSeverityVariants({ severity: incident.severity })}>
        {incident.severity.toUpperCase()}
      </span>
      <span className="rounded-[5px] bg-secondary/80 px-1.5 py-0.5 font-mono text-[10.5px] text-muted-foreground tabular-nums">
        {incident.id}
      </span>
      <h2 className="m-0 truncate text-[13px] font-semibold text-foreground">{incident.title}</h2>
      <span
        data-slot="agent-investigation-status"
        data-status={effectiveStatus}
        className={agentInvestigationIncidentStatusVariants({ status: effectiveStatus })}
      >
        <ShieldAlert className="size-3 shrink-0" aria-hidden="true" />
        <span>{getInvestigationStatusLabel(effectiveStatus, labels)}</span>
      </span>
    </div>
    <div className="flex shrink-0 flex-wrap items-center gap-2 text-[11px] text-muted-foreground">
      {incident.impactScope && (
        <span className="inline-flex min-w-0 items-center gap-1">
          <Globe className="size-3 shrink-0 text-info" aria-hidden="true" />
          <span className="truncate">
            {labels.impactScopePrefix}：
            <strong className="font-medium text-foreground">{incident.impactScope}</strong>
          </span>
        </span>
      )}
      {incident.startedAt && (
        <span className="font-mono tabular-nums">
          {labels.startedAtPrefix}：{incident.startedAt}
        </span>
      )}
      {incident.durationLabel && (
        <span className="inline-flex h-7 shrink-0 items-center gap-1.5 rounded-lg bg-card px-2 font-mono text-[11px] text-foreground shadow-[0_0_0_0.5px_var(--ui-border)] tabular-nums">
          <Clock className="size-3 text-muted-foreground" aria-hidden="true" />
          <span>{incident.durationLabel}</span>
        </span>
      )}
    </div>
  </header>
);
