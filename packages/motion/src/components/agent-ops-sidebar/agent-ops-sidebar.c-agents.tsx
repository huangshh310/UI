import type { MouseEvent as ReactMouseEvent } from "react";
import { AgentPixelMark, FilterGlyph, ToolToneGlyph } from "./agent-ops-sidebar.b-icons.js";
import type {
  AgentOpsPinnedAgent,
  AgentOpsSidebarTextLabels,
  AgentOpsStyleVariant,
  AgentOpsToolItem,
} from "./agent-ops-sidebar.types.js";
import {
  agentCardClass,
  agentCollapsedTileClass,
  agentSwitchThumbClass,
  agentSwitchTrackClass,
  sidebarIconBtnClass,
  toolChipClass,
} from "./agent-ops-sidebar.variants.js";

const MAX_VISIBLE_TOOLS = 4;

function AgentToolChain({
  tools,
  disabled,
}: {
  tools: readonly AgentOpsToolItem[];
  disabled: boolean;
}) {
  const visible = tools.slice(0, MAX_VISIBLE_TOOLS);
  const overflow = Math.max(0, tools.length - MAX_VISIBLE_TOOLS);

  return (
    <div className="flex items-center">
      {visible.map((tool, idx) => (
        <span
          key={tool.id}
          title={tool.label}
          className={toolChipClass(idx, disabled)}
          style={{ zIndex: visible.length - idx }}
        >
          {tool.icon ?? <ToolToneGlyph tone={tool.tone ?? "code"} />}
        </span>
      ))}
      {overflow > 0 ? (
        <span
          className={`${toolChipClass(visible.length, disabled)} text-[11px] font-medium text-muted-foreground tabular-nums`}
        >
          +{overflow}
        </span>
      ) : null}
    </div>
  );
}

function AgentCardHeader({
  agent,
  index,
  reducedMotion,
  labels,
  onToggle,
}: {
  agent: AgentOpsPinnedAgent;
  index: number;
  reducedMotion: boolean;
  labels: AgentOpsSidebarTextLabels;
  onToggle: () => void;
}) {
  const handleSwitchClick = (event: ReactMouseEvent<HTMLButtonElement>) => {
    event.stopPropagation();
    onToggle();
  };

  return (
    <>
      <div className="pointer-events-none relative z-10 flex h-5 min-w-0 items-center gap-2.5">
        <AgentPixelMark
          pattern={agent.markPattern}
          tone={agent.markTone}
          index={index}
          enabled={agent.enabled}
          busy={Boolean(agent.busy)}
          reducedMotion={reducedMotion}
        />
        <span className="truncate text-[13px] leading-5 font-medium text-foreground">
          {agent.name}
        </span>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={agent.enabled}
        aria-label={labels.toggleAgentLabel(agent.name, agent.enabled)}
        onClick={handleSwitchClick}
        className={agentSwitchTrackClass(agent.enabled)}
      >
        <span aria-hidden="true" className={agentSwitchThumbClass(agent.enabled)} />
      </button>
    </>
  );
}

function ExpandedAgentCard({
  agent,
  index,
  active,
  variant,
  reducedMotion,
  labels,
  onSelect,
  onToggle,
}: {
  agent: AgentOpsPinnedAgent;
  index: number;
  active: boolean;
  variant: AgentOpsStyleVariant;
  reducedMotion: boolean;
  labels: AgentOpsSidebarTextLabels;
  onSelect: () => void;
  onToggle: () => void;
}) {
  return (
    <li
      data-agent-id={agent.id}
      data-off={agent.enabled ? undefined : "true"}
      className={agentCardClass(active, variant)}
    >
      <button
        type="button"
        aria-label={agent.name}
        aria-current={active ? "page" : undefined}
        onClick={onSelect}
        className="absolute inset-0 z-0 cursor-pointer rounded-[10px] border-0 bg-transparent focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
      />
      <AgentCardHeader
        agent={agent}
        index={index}
        reducedMotion={reducedMotion}
        labels={labels}
        onToggle={onToggle}
      />
      <div className="pointer-events-none relative z-10 col-span-2 flex items-center justify-between gap-2">
        <AgentToolChain tools={agent.tools} disabled={!agent.enabled} />
        <span className="shrink-0 text-xs leading-4 text-muted-foreground tabular-nums">
          {agent.enabled ? `${agent.runsCount} ${labels.runsUnit}` : labels.pausedLabel}
        </span>
      </div>
    </li>
  );
}

function CollapsedAgentTile({
  agent,
  index,
  active,
  reducedMotion,
  onSelect,
}: {
  agent: AgentOpsPinnedAgent;
  index: number;
  active: boolean;
  reducedMotion: boolean;
  onSelect: () => void;
}) {
  return (
    <li data-agent-id={agent.id}>
      <button
        type="button"
        title={agent.name}
        aria-label={agent.name}
        aria-current={active ? "page" : undefined}
        onClick={onSelect}
        className={agentCollapsedTileClass(active, agent.enabled)}
      >
        <AgentPixelMark
          pattern={agent.markPattern}
          tone={agent.markTone}
          index={index}
          enabled={agent.enabled}
          busy={Boolean(agent.busy)}
          reducedMotion={reducedMotion}
        />
      </button>
    </li>
  );
}

export interface PinnedAgentsGroupProps {
  agents: readonly AgentOpsPinnedAgent[];
  activeId: string;
  collapsed: boolean;
  variant: AgentOpsStyleVariant;
  reducedMotion: boolean;
  labels: AgentOpsSidebarTextLabels;
  onSelectAgent: (agent: AgentOpsPinnedAgent) => void;
  onToggleAgent: (agentId: string, nextEnabled: boolean) => void;
  onFilterAgents?: () => void;
}

function PinnedGroupHeader({
  labels,
  onFilterAgents,
}: {
  labels: AgentOpsSidebarTextLabels;
  onFilterAgents?: () => void;
}) {
  return (
    <div className="flex h-6 items-center justify-between pr-0.5 pl-2">
      <span className="text-xs leading-4 font-medium text-muted-foreground">
        {labels.pinnedGroupLabel}
      </span>
      <button
        type="button"
        aria-label={labels.filterAgentsLabel}
        onClick={onFilterAgents}
        className={sidebarIconBtnClass("sm")}
      >
        <FilterGlyph />
      </button>
    </div>
  );
}

export function PinnedAgentsGroup(props: PinnedAgentsGroupProps) {
  const { agents, activeId, collapsed, labels } = props;
  if (agents.length === 0) return null;
  const listClass = collapsed
    ? "m-0 flex list-none flex-col gap-1.5 p-0"
    : "m-0 flex list-none flex-col gap-2 p-0";

  return (
    <section aria-label={labels.pinnedGroupLabel} className="flex flex-col gap-1.5">
      {collapsed ? null : (
        <PinnedGroupHeader labels={labels} onFilterAgents={props.onFilterAgents} />
      )}
      <ul className={listClass}>
        {agents.map((agent, index) =>
          collapsed ? (
            <CollapsedAgentTile
              key={agent.id}
              agent={agent}
              index={index}
              active={activeId === agent.id}
              reducedMotion={props.reducedMotion}
              onSelect={() => props.onSelectAgent(agent)}
            />
          ) : (
            <ExpandedAgentCard
              key={agent.id}
              agent={agent}
              index={index}
              active={activeId === agent.id}
              variant={props.variant}
              reducedMotion={props.reducedMotion}
              labels={labels}
              onSelect={() => props.onSelectAgent(agent)}
              onToggle={() => props.onToggleAgent(agent.id, !agent.enabled)}
            />
          ),
        )}
      </ul>
    </section>
  );
}
