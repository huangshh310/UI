import { cn } from "@matt-ui/utils";
import type { ReactNode } from "react";
import { OverlapPixelMark } from "./agent-overlap-map.art.js";
import {
  extractFirstName,
  formatOverlapCount,
  severityLabel,
  type NormalizedConflict,
  type OverlapAgentNode,
  type OverlapModel,
} from "./agent-overlap-map.model.js";
import type { AgentOverlapMapLabels, OverlapHarness } from "./agent-overlap-map.types.js";
import {
  overlapStyles,
  SEVERITY_BADGE,
  SEVERITY_BADGE_ACTIVE,
  SEVERITY_DOT,
} from "./agent-overlap-map.variants.js";

export function OverlapHeader({
  titleId,
  title,
  count,
  showMeta,
  labels,
  formatValue,
}: {
  titleId: string;
  title: ReactNode;
  count: number;
  showMeta: boolean;
  labels: AgentOverlapMapLabels;
  formatValue?: (value: number) => string;
}) {
  return (
    <header data-slot="agent-overlap-map-header" className={overlapStyles.header}>
      <div className="flex items-center gap-2">
        <h2 id={titleId} className="m-0 text-sm font-semibold text-foreground">
          {title}
        </h2>
        {showMeta && count > 0 ? (
          <span className={overlapStyles.count}>{formatOverlapCount(count, formatValue)}</span>
        ) : null}
      </div>
      {showMeta && count > 0 ? (
        <div className={overlapStyles.legend} aria-hidden="true">
          {(["high", "medium", "low"] as const).map((sev) => (
            <span key={sev} className="inline-flex items-center gap-1.5">
              <span className={cn("size-1.5 rounded-full", SEVERITY_DOT[sev])} />
              <span>{severityLabel(sev, labels)}</span>
            </span>
          ))}
        </div>
      ) : null}
    </header>
  );
}

interface AgentChipProps {
  agent: OverlapAgentNode;
  harnesses?: Readonly<Record<string, OverlapHarness>>;
  narrow: boolean;
  selected: boolean;
  dimmed: boolean;
  labels: AgentOverlapMapLabels;
  onClick: (el: HTMLButtonElement) => void;
  onHover: (key: string | null) => void;
}

export function AgentChip(p: AgentChipProps) {
  const { agent, harnesses, narrow, selected, dimmed, labels, onClick, onHover } = p;
  const logo = agent.harness ? harnesses?.[agent.harness]?.logo : undefined;
  return (
    <button
      type="button"
      data-slot="agent-overlap-map-agent"
      data-overlap-agent={agent.key}
      aria-expanded={selected}
      onClick={(e) => onClick(e.currentTarget)}
      onMouseEnter={() => onHover(agent.key)}
      onMouseLeave={() => onHover(null)}
      onFocus={() => onHover(agent.key)}
      onBlur={() => onHover(null)}
      className={cn(
        overlapStyles.chip,
        selected && overlapStyles.chipActive,
        dimmed && "opacity-30",
      )}
    >
      <OverlapPixelMark seed={agent.key} hue={agent.hue} />
      <span className="shrink-0 text-[13px] font-semibold text-foreground" dir="auto">
        {agent.firstName}
      </span>
      {logo ? (
        <span
          className={cn(
            "inline-flex size-3.5 shrink-0 items-center justify-center [&>svg]:size-3.5",
            narrow && "ml-auto",
          )}
        >
          {logo}
        </span>
      ) : null}
      {!narrow ? (
        <span className="truncate text-xs text-muted-foreground" dir="auto">
          {agent.agentName}
        </span>
      ) : null}
      <span className="sr-only">
        {narrow ? ` ${agent.agentName}` : ""}
        {labels.agentConflictsSr(agent.person.name, agent.conflictIds.length)}
      </span>
    </button>
  );
}

export function ConflictBadge({
  conflict,
  selected,
  highlighted,
  dimmed,
  labels,
  onClick,
  onHighlight,
}: {
  conflict: NormalizedConflict;
  selected: boolean;
  highlighted: boolean;
  dimmed: boolean;
  labels: AgentOverlapMapLabels;
  onClick: (el: HTMLButtonElement) => void;
  onHighlight: (id: string | null) => void;
}) {
  return (
    <button
      type="button"
      data-slot="agent-overlap-map-conflict"
      data-overlap-conflict={conflict.id}
      aria-expanded={selected}
      onClick={(e) => onClick(e.currentTarget)}
      onMouseEnter={() => onHighlight(conflict.id)}
      onMouseLeave={() => onHighlight(null)}
      onFocus={() => onHighlight(conflict.id)}
      onBlur={() => onHighlight(null)}
      className={cn(
        overlapStyles.badge,
        SEVERITY_BADGE[conflict.severity],
        (selected || highlighted) && SEVERITY_BADGE_ACTIVE[conflict.severity],
        dimmed && "opacity-30",
      )}
    >
      <span className="truncate">{conflict.label}</span>
      <span className="sr-only">
        {labels.conflictSr(severityLabel(conflict.severity, labels), conflict.title)}
      </span>
    </button>
  );
}

export function OverlapFooter({
  model,
  labels,
}: {
  model: OverlapModel;
  labels: AgentOverlapMapLabels;
}) {
  if (model.inSync.length === 0) return null;
  const names = model.inSync.map((p) => extractFirstName(p.name)).join("、");
  return (
    <footer data-slot="agent-overlap-map-footer" className={overlapStyles.footer}>
      <OverlapPixelMark seed={model.inSync[0]!.id} muted />
      <span dir="auto">{labels.inSyncSummary(names)}</span>
    </footer>
  );
}
