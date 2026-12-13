import { cn } from "@matt-ui/utils";
import { OverlapPixelMark } from "./agent-overlap-map.art.js";
import {
  extractFirstName,
  SEVERITY_TEXT,
  type NormalizedConflict,
  type OverlapAgentNode,
  type OverlapModel,
} from "./agent-overlap-map.model.js";
import type { OverlapHarness } from "./agent-overlap-map.types.js";
import {
  overlapStyles,
  SEVERITY_BADGE,
  SEVERITY_BADGE_ACTIVE,
  SEVERITY_DOT,
} from "./agent-overlap-map.variants.js";

export function OverlapHeader({ title, count }: { title: string; count: number }) {
  return (
    <header className={overlapStyles.header}>
      <div className="flex items-center gap-2">
        <h2 className="m-0 text-sm font-semibold text-foreground">{title}</h2>
        {count > 0 ? <span className={overlapStyles.count}>{count}</span> : null}
      </div>
      {count > 0 ? (
        <div className={overlapStyles.legend} aria-hidden="true">
          {(["high", "medium", "low"] as const).map((sev) => (
            <span key={sev} className="inline-flex items-center gap-1.5">
              <span className={cn("size-1.5 rounded-full", SEVERITY_DOT[sev])} />
              <span>{SEVERITY_TEXT[sev]}</span>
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
  onClick: (el: HTMLButtonElement) => void;
  onHover: (key: string | null) => void;
}

export function AgentChip(p: AgentChipProps) {
  const { agent, harnesses, narrow, selected, dimmed, onClick, onHover } = p;
  const logo = agent.harness ? harnesses?.[agent.harness]?.logo : undefined;
  return (
    <button
      type="button"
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
        {narrow ? ` ${agent.agentName}` : ""}（{agent.person.name}，{agent.conflictIds.length}{" "}
        项冲突）
      </span>
    </button>
  );
}

export function ConflictBadge({
  conflict,
  selected,
  highlighted,
  dimmed,
  onClick,
  onHighlight,
}: {
  conflict: NormalizedConflict;
  selected: boolean;
  highlighted: boolean;
  dimmed: boolean;
  onClick: (el: HTMLButtonElement) => void;
  onHighlight: (id: string | null) => void;
}) {
  return (
    <button
      type="button"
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
        （{SEVERITY_TEXT[conflict.severity]}：{conflict.title}）
      </span>
    </button>
  );
}

export function OverlapFooter({ model }: { model: OverlapModel }) {
  if (model.inSync.length === 0) return null;
  const names = model.inSync.map((p) => extractFirstName(p.name)).join("、");
  return (
    <footer className={overlapStyles.footer}>
      <OverlapPixelMark seed={model.inSync[0]!.id} muted />
      <span dir="auto">{names} 已同步</span>
    </footer>
  );
}
