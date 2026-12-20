import { cn } from "@matt-ui/utils";
import {
  Check,
  CircleAlert,
  Clock3,
  CornerDownRight,
  Dot,
  LoaderCircle,
  Pause,
} from "lucide-react";
import {
  crewLimit,
  crewRatio,
  crewStatusLabel,
  crewTokens,
  type CrewNode,
} from "./agent-crew.model.js";
import type { AgentCrewLabels, CrewAgent } from "./agent-crew.types.js";
import { crewStatusStyle } from "./agent-crew.variants.js";

const stateIcons = {
  active: LoaderCircle,
  done: Check,
  waiting: Clock3,
  failed: CircleAlert,
  idle: Dot,
  paused: Pause,
};
const masks = [367, 431, 186, 493, 237, 175];
const cells = Array.from({ length: 9 }, (_, i) => 1 << i);
const AgentIcon = ({ node }: { node: CrewNode }) => {
  const mask = masks[node.branch % masks.length]!;
  return (
    <span
      aria-hidden="true"
      className="grid size-[22px] shrink-0 place-items-center rounded-md border border-solid border-border bg-card shadow-xs [&_svg]:size-3.5"
    >
      {node.agent.logo ?? (
        <span className="grid size-3 grid-cols-3 gap-px text-(--crew-color)">
          {cells.map((bit, i) => (
            <span
              key={bit}
              className={cn(
                mask & bit ? "bg-current" : "bg-current/15",
                node.agent.status === "active" && "motion-safe:animate-pulse",
              )}
              style={{
                animationDelay: `calc(${i} * var(--ui-duration-instant))`,
                animationDuration: "calc(3 * var(--ui-duration-slow))",
              }}
            />
          ))}
        </span>
      )}
    </span>
  );
};

const StatusMark = ({
  status,
  small,
  labels,
}: {
  status: CrewAgent["status"];
  small: boolean;
  labels: AgentCrewLabels;
}) => {
  const Icon = stateIcons[status];
  const name = crewStatusLabel(status, labels);
  return (
    <span
      title={name}
      className={cn(
        "inline-flex h-[17px] shrink-0 items-center justify-center gap-1 rounded-sm text-[11px] leading-none",
        small ? "w-[17px]" : "px-1",
        crewStatusStyle[status],
      )}
    >
      <Icon
        aria-hidden="true"
        strokeWidth={status === "idle" ? 5 : 2.2}
        className={cn("size-3", status === "active" && "motion-safe:animate-spin")}
      />
      {small ? <span className="sr-only">{name}</span> : name}
    </span>
  );
};

const ContextBar = ({
  agent,
  labels,
  formatValue,
}: {
  agent: CrewAgent;
  labels: AgentCrewLabels;
  formatValue: (value: number) => string;
}) => {
  const ratio = crewRatio(agent);
  const limit = crewLimit(agent);
  const percent = Math.round(ratio * 100);
  const label = limit ? `${formatValue(crewTokens(agent))} / ${formatValue(limit)}` : `${percent}%`;
  return (
    <span className="flex h-4 w-full items-center gap-2 text-[11px] text-muted-foreground tabular-nums">
      <span className="h-[3px] min-w-0 flex-1 overflow-hidden rounded-full bg-foreground/10">
        <span
          className={cn(
            "block h-full rounded-full transition-[width] duration-(--ui-duration-slow)",
            ratio >= 0.95 ? "bg-destructive" : ratio >= 0.8 ? "bg-warning" : "bg-(--crew-color)",
          )}
          style={{ width: `${ratio * 100}%` }}
        />
      </span>
      <span className="sr-only">{labels.contextSr(percent, limit > 0)}</span>
      <span className="truncate">{label}</span>
    </span>
  );
};

const ToolStrip = ({ tools }: { tools: NonNullable<CrewAgent["tools"]> }) => (
  <span className="inline-flex shrink-0 -space-x-1">
    {tools.slice(0, tools.length > 4 ? 3 : 4).map((tool) => (
      <span
        key={tool.name}
        title={tool.name}
        className="grid size-4 place-items-center rounded-sm border border-solid border-border bg-card [&_svg]:size-2.5"
      >
        {tool.logo}
      </span>
    ))}
    {tools.length > 4 && (
      <span className="grid h-4 place-items-center rounded bg-muted px-1 text-[10px]">
        +{tools.length - 3}
      </span>
    )}
  </span>
);

const AgentTray = ({ agent }: { agent: CrewAgent }) => {
  const { tools, last } = agent;
  return (
    <span className="flex h-4 w-full items-center gap-1.5 text-[11px] text-muted-foreground">
      {tools && <ToolStrip tools={tools} />}
      {last && (
        <span className="flex min-w-0 items-center gap-1" title={`${last.from}：${last.text}`}>
          <CornerDownRight aria-hidden="true" className="size-2.5 shrink-0" />
          <span className="max-w-[35%] shrink-0 truncate font-medium text-foreground">
            {last.from}
          </span>
          <span className="truncate">{last.text}</span>
        </span>
      )}
    </span>
  );
};

export const CrewCard = ({
  node,
  labels,
  formatValue,
}: {
  node: CrewNode;
  labels: AgentCrewLabels;
  formatValue: (value: number) => string;
}) => {
  const { agent } = node;
  const small = node.depth > 1;
  return (
    <>
      <span className="flex w-full items-center gap-2">
        <AgentIcon node={node} />
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="truncate font-medium" title={agent.name}>
            {agent.name}
          </span>
          {!small && (
            <span
              className="h-3.5 truncate text-[11px] leading-[14px] text-muted-foreground"
              title={agent.model}
            >
              {agent.model}
            </span>
          )}
        </span>
        <StatusMark status={agent.status} small={small} labels={labels} />
      </span>
      <span
        data-crew-busy={agent.status === "active" || undefined}
        title={agent.activity}
        className={cn(
          "w-full truncate text-xs",
          agent.status === "waiting"
            ? "text-warning"
            : agent.status === "failed"
              ? "text-destructive"
              : "text-muted-foreground",
        )}
      >
        {agent.activity}
      </span>
      <ContextBar agent={agent} labels={labels} formatValue={formatValue} />
      {!small && <AgentTray agent={agent} />}
    </>
  );
};
