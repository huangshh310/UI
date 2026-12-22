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
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div className="flex min-w-0 flex-col gap-1.5">
        <div className="flex flex-wrap items-center gap-2">
          <span className={agentInvestigationSeverityVariants({ severity: incident.severity })}>
            {incident.severity.toUpperCase()}
          </span>
          <span className="font-mono text-xs text-muted-foreground">{incident.id}</span>
          <span
            data-slot="agent-investigation-status"
            data-status={effectiveStatus}
            className={agentInvestigationIncidentStatusVariants({ status: effectiveStatus })}
          >
            <ShieldAlert className="size-3 shrink-0" aria-hidden="true" />
            <span>{getInvestigationStatusLabel(effectiveStatus, labels)}</span>
          </span>
        </div>
        <h2 className="m-0 text-lg font-semibold text-foreground">{incident.title}</h2>
      </div>
      {incident.durationLabel && (
        <span className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-border bg-background px-2.5 py-1 font-mono text-xs text-foreground tabular-nums">
          <Clock className="size-3.5 text-muted-foreground" aria-hidden="true" />
          <span>{incident.durationLabel}</span>
        </span>
      )}
    </div>
    <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs text-muted-foreground">
      <span className="inline-flex items-center gap-1.5">
        <Globe className="size-3.5 shrink-0 text-info" aria-hidden="true" />
        <span>
          {labels.impactScopePrefix}：
          <strong className="font-medium text-foreground">{incident.impactScope}</strong>
        </span>
      </span>
      {incident.startedAt && (
        <span className="font-mono tabular-nums">
          {labels.startedAtPrefix}：{incident.startedAt}
        </span>
      )}
    </div>
  </header>
);
