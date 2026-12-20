import { cn } from "@matt-ui/utils";
import { Bot, Clock3 } from "lucide-react";
import {
  fleetDuration,
  fleetProgress,
  fleetStateLabel,
  type FleetSummary,
} from "./agent-fleet.model.js";
import { FleetTasks } from "./agent-fleet.tasks.js";
import type { AgentFleetBaseProps, AgentFleetLabels, FleetAgent } from "./agent-fleet.types.js";
import { fleetCard, fleetStates, fleetTile } from "./agent-fleet.variants.js";

export interface FleetView extends Pick<AgentFleetBaseProps, "onSelect" | "onResolve"> {
  clock: number;
  formatValue: (cost: number) => string;
  labels: AgentFleetLabels;
}

function FleetProgress({ stats, labels }: { stats: FleetSummary; labels: AgentFleetLabels }) {
  if (!stats.count) return null;
  return (
    <span className="flex min-w-0 items-center gap-1 truncate">
      {stats.waiting ? (
        <Clock3 aria-hidden size={11} />
      ) : (
        <svg aria-hidden viewBox="0 0 12 12" width="12" height="12" className="shrink-0">
          <circle cx="6" cy="6" r="4.6" fill="none" stroke="currentColor" strokeWidth="1" />
          <circle
            cx="6"
            cy="6"
            r="2"
            fill="none"
            stroke="currentColor"
            strokeWidth="4"
            pathLength="1"
            strokeDasharray={`${stats.done / stats.count} 1`}
            transform="rotate(-90 6 6)"
          />
        </svg>
      )}
      <span className="truncate">{fleetProgress(stats, labels)}</span>
    </span>
  );
}

function FleetIdentity({ agent, labels }: { agent: FleetAgent; labels: AgentFleetLabels }) {
  const { icon: Icon, tone } = fleetStates[agent.status];
  const label = fleetStateLabel(agent.status, labels);
  return (
    <span className="flex w-full items-start gap-2">
      <span aria-hidden className={cn(fleetTile, "mt-0.5 size-5 [&_svg]:size-3.5")}>
        {agent.avatar ?? <Bot />}
      </span>
      <span className="flex h-7 min-w-0 flex-1 flex-col justify-center">
        <span className="truncate text-[13px] leading-4 font-medium">{agent.name}</span>
        {agent.model && (
          <span className="truncate text-[11px] leading-3 text-muted-foreground">
            {agent.model}
          </span>
        )}
      </span>
      <span
        className={cn(
          "inline-flex shrink-0 items-center gap-1 rounded-sm px-1.5 py-0.5 text-[11px] leading-3.5 font-medium",
          tone,
        )}
      >
        <Icon
          aria-hidden
          size={11}
          className={
            agent.status === "running" ? "animate-spin motion-reduce:animate-none" : undefined
          }
        />
        {label}
      </span>
    </span>
  );
}

function FleetTaskLine({ agent }: { agent: FleetAgent }) {
  return (
    <span className="flex w-full items-center gap-1.5 text-card-foreground/80">
      {!!agent.tools?.length && (
        <span aria-hidden className="inline-flex shrink-0 -space-x-1">
          {agent.tools.slice(0, 3).map((tool, index) => (
            <span
              key={index}
              className={cn(fleetTile, "size-3.5 rounded-sm ring-card [&_svg]:size-2.5")}
            >
              {tool}
            </span>
          ))}
        </span>
      )}
      <span className="truncate" title={agent.task}>
        {agent.task}
      </span>
    </span>
  );
}

function FleetCost({ agent, view, cost }: { agent: FleetAgent; view: FleetView; cost: number }) {
  const end =
    agent.ended ??
    (agent.status === "running" || agent.status === "waiting" ? view.clock : undefined);
  const elapsed =
    agent.started !== undefined && end !== undefined ? fleetDuration(end - agent.started) : null;
  return (
    <span className="min-w-0 truncate tabular-nums">
      <span className="font-medium text-card-foreground">{view.formatValue(cost)}</span>
      {elapsed && ` · ${elapsed}`}
    </span>
  );
}

export function FleetContent({
  agent,
  view,
  stats,
  cost,
  shortcut,
}: {
  agent: FleetAgent;
  view: FleetView;
  stats?: FleetSummary;
  cost: number;
  shortcut?: string;
}) {
  return (
    <>
      <FleetIdentity agent={agent} labels={view.labels} />
      <FleetTaskLine agent={agent} />
      <span className="flex h-5 w-full items-center justify-between gap-1 whitespace-nowrap text-[11px] text-muted-foreground">
        {stats && <FleetProgress stats={stats} labels={view.labels} />}
        <FleetCost agent={agent} view={view} cost={cost} />
        {shortcut ? (
          <span className="shrink-0 rounded-md bg-muted px-2 py-0.5 font-medium text-foreground shadow-xs">
            {shortcut}
          </span>
        ) : (
          !stats &&
          !!agent.steps?.length && <span>{view.labels.stepCount(agent.steps.length)}</span>
        )}
      </span>
    </>
  );
}

export function FleetChild({ agent, view }: { agent: FleetAgent; view: FleetView }) {
  const needsAction = agent.status === "waiting" || agent.status === "failed";
  const shortcut =
    needsAction && view.onResolve
      ? agent.status === "waiting"
        ? view.labels.shortcutWaiting
        : view.labels.shortcutFailed
      : undefined;
  const hasDialog = needsAction || !!agent.steps?.length;
  const content = (
    <FleetContent agent={agent} view={view} shortcut={shortcut} cost={agent.cost ?? 0} />
  );
  if (hasDialog)
    return (
      <FleetTasks
        agent={agent}
        labels={view.labels}
        onSelect={view.onSelect}
        onResolve={view.onResolve}
      >
        {content}
      </FleetTasks>
    );
  if (view.onSelect)
    return (
      <button
        type="button"
        data-slot="agent-fleet-node"
        className={fleetCard}
        onClick={() => view.onSelect?.(agent)}
      >
        {content}
      </button>
    );
  return (
    <div data-slot="agent-fleet-node" className={fleetCard}>
      {content}
    </div>
  );
}
