"use client";

/**
 * AgentHqScreen 左列（运行中智能体卡片）与中列（关联项目矩阵）。
 */
import { cn } from "@matt-ui/utils";
import { ArrowRight, Bot, FolderKanban, Link2 } from "lucide-react";
import {
  formatHqNumber,
  getHqAgentStatusLabel,
  type HqLinkageSnapshot,
} from "./agent-hq-screen.a-model.js";
import type { AgentHqAgent, AgentHqProject, AgentHqScreenLabels } from "./agent-hq-screen.types.js";
import {
  agentHqAgentCardVariants,
  agentHqAgentStatusBadgeVariants,
  agentHqMatrixNodeVariants,
  hqScrollAreaClass,
} from "./agent-hq-screen.variants.js";

export interface HqAgentsColumnProps {
  regionLabel: string;
  agents: readonly AgentHqAgent[];
  selectedAgentId: string | null;
  linkage: HqLinkageSnapshot;
  labels: AgentHqScreenLabels;
  formatValue?: (value: number) => string;
  onHighlightAgent: (agentId: string | null) => void;
  onSelectAgent: (agent: AgentHqAgent) => void;
}

export interface HqProjectsColumnProps {
  regionLabel: string;
  projects: readonly AgentHqProject[];
  agentNameById: ReadonlyMap<string, string>;
  linkage: HqLinkageSnapshot;
  labels: AgentHqScreenLabels;
  formatValue?: (value: number) => string;
}

const HqColumnHeading = ({ title, count }: { title: string; count: string }) => (
  <div className="flex shrink-0 items-center justify-between border-b border-border/50 bg-card/85 px-3.5 py-2 backdrop-blur-xs">
    <h2 className="m-0 text-xs font-semibold text-foreground">{title}</h2>
    <span className="rounded-[5px] bg-secondary px-1.5 py-0.5 font-mono text-[11px] font-medium text-muted-foreground tabular-nums">
      {count}
    </span>
  </div>
);

const HqAgentCardHeader = ({
  agent,
  labels,
}: {
  agent: AgentHqAgent;
  labels: AgentHqScreenLabels;
}) => (
  <div className="flex items-start justify-between gap-2">
    <div className="flex min-w-0 items-center gap-2">
      <span className="inline-flex size-7 shrink-0 items-center justify-center rounded-lg bg-secondary text-foreground">
        <Bot className="size-3.5" aria-hidden="true" />
      </span>
      <div className="min-w-0">
        <div className="truncate text-xs font-semibold text-foreground">{agent.name}</div>
        <div className="truncate text-[11px] text-muted-foreground">{agent.role}</div>
      </div>
    </div>
    <span className={agentHqAgentStatusBadgeVariants({ status: agent.status })}>
      {getHqAgentStatusLabel(agent.status, labels)}
    </span>
  </div>
);

interface HqAgentCardProps {
  agent: AgentHqAgent;
  selected: boolean;
  linkState: "neutral" | "active" | "dimmed";
  labels: AgentHqScreenLabels;
  formatValue?: (value: number) => string;
  onHighlight: (agentId: string | null) => void;
  onSelect: () => void;
}

const HqAgentCard = ({
  agent,
  selected,
  linkState,
  labels,
  formatValue,
  onHighlight,
  onSelect,
}: HqAgentCardProps) => (
  <button
    type="button"
    data-slot="agent-hq-agent-card"
    data-agent-id={agent.id}
    data-linked={linkState === "active" ? "true" : "false"}
    data-dimmed={linkState === "dimmed" ? "true" : "false"}
    aria-pressed={selected}
    onMouseEnter={() => onHighlight(agent.id)}
    onMouseLeave={() => onHighlight(null)}
    onFocus={() => onHighlight(agent.id)}
    onBlur={() => onHighlight(null)}
    onClick={onSelect}
    className={cn(
      agentHqAgentCardVariants({ linkState }),
      linkState === "neutral" &&
        agent.status === "needs_review" &&
        "shadow-[0_0_0_0.5px_var(--ui-border),inset_2px_0_0_var(--ui-warning)]",
    )}
  >
    <HqAgentCardHeader agent={agent} labels={labels} />
    <p className="m-0 text-xs leading-relaxed text-foreground">{agent.currentActivity}</p>
    <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-muted-foreground">
      <span className="font-mono tabular-nums">
        {labels.linkedCountsSummary(
          formatHqNumber(agent.projectIds.length, formatValue),
          formatHqNumber(agent.deliverableIds.length, formatValue),
        )}
      </span>
      <span className="inline-flex items-center gap-1 font-medium text-info">
        {labels.inspectAgentHint}
        <ArrowRight className="size-3" aria-hidden="true" />
      </span>
    </div>
  </button>
);

export const HqAgentsColumn = (props: HqAgentsColumnProps) => {
  const activeId = props.linkage.activeAgent?.id ?? null;
  return (
    <section
      aria-label={props.regionLabel}
      data-slot="agent-hq-agents-column"
      className="flex min-h-0 flex-col border-b border-border/60 @[680px]:border-r @[680px]:border-b-0"
    >
      <HqColumnHeading
        title={props.labels.agentsColumnHeading}
        count={formatHqNumber(props.agents.length, props.formatValue)}
      />
      <div
        // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
        tabIndex={0}
        className={hqScrollAreaClass}
      >
        <div className="flex flex-col gap-2.5 p-3">
          {props.agents.length === 0 ? (
            <p className="m-0 py-6 text-center text-xs text-muted-foreground">
              {props.labels.emptyColumnHint}
            </p>
          ) : (
            props.agents.map((agent) => {
              const linkState =
                activeId === null ? "neutral" : activeId === agent.id ? "active" : "dimmed";
              return (
                <HqAgentCard
                  key={agent.id}
                  agent={agent}
                  selected={props.selectedAgentId === agent.id}
                  linkState={linkState}
                  labels={props.labels}
                  formatValue={props.formatValue}
                  onHighlight={props.onHighlightAgent}
                  onSelect={() => props.onSelectAgent(agent)}
                />
              );
            })
          )}
        </div>
      </div>
    </section>
  );
};

const HQ_ACTIVITY_SEGMENTS = [10, 20, 30, 40, 50, 60, 70, 80, 90, 100] as const;

const HqProjectProgressBar = ({ progressPercent }: { progressPercent?: number }) => {
  if (progressPercent === undefined) return null;
  const clamped = Math.min(100, Math.max(0, progressPercent));
  return (
    <div className="flex items-center gap-2">
      <div className="flex flex-1 items-center gap-0.5" aria-hidden="true">
        {HQ_ACTIVITY_SEGMENTS.map((step) => (
          <span
            key={step}
            className={
              clamped >= step - 5
                ? "h-1.5 flex-1 rounded-full bg-signal"
                : "h-1.5 flex-1 rounded-full bg-secondary"
            }
          />
        ))}
      </div>
      <span className="font-mono text-[11px] font-medium text-foreground tabular-nums">
        {Math.round(clamped)}%
      </span>
    </div>
  );
};

const HqProjectFooter = ({
  agentNames,
  updatedAtLabel,
}: {
  agentNames: readonly string[];
  updatedAtLabel?: string;
}) => (
  <div className="flex flex-wrap items-center justify-between gap-1.5">
    <div className="flex flex-wrap items-center gap-1">
      {agentNames.map((name) => (
        <span
          key={name}
          className="rounded-[5px] bg-secondary px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground"
        >
          {name}
        </span>
      ))}
    </div>
    {updatedAtLabel && (
      <span className="font-mono text-[10px] text-muted-foreground tabular-nums">
        {updatedAtLabel}
      </span>
    )}
  </div>
);

const HqProjectCard = ({
  project,
  agentNames,
  linkState,
  labels,
}: {
  project: AgentHqProject;
  agentNames: readonly string[];
  linkState: "neutral" | "linked" | "dimmed";
  labels: AgentHqScreenLabels;
}) => (
  <article
    data-slot="agent-hq-project-card"
    data-project-id={project.id}
    data-linked={linkState === "linked" ? "true" : "false"}
    data-dimmed={linkState === "dimmed" ? "true" : "false"}
    className={agentHqMatrixNodeVariants({ linkState })}
  >
    <div className="flex items-start justify-between gap-2">
      <div className="flex min-w-0 items-center gap-2">
        <FolderKanban className="size-4 shrink-0 text-info" aria-hidden="true" />
        <h3 className="m-0 truncate text-xs font-semibold text-foreground">{project.name}</h3>
      </div>
      {linkState === "linked" ? (
        <span className="inline-flex shrink-0 items-center gap-1 rounded-[5px] bg-info/12 px-1.5 py-0.5 text-[10px] font-medium text-info">
          <Link2 className="size-2.5" aria-hidden="true" />
          {labels.linkedPathBadge}
        </span>
      ) : (
        <span className="shrink-0 rounded-[5px] bg-secondary px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground">
          {project.stage}
        </span>
      )}
    </div>
    <p className="m-0 text-xs leading-relaxed text-muted-foreground">{project.summary}</p>
    <HqProjectProgressBar progressPercent={project.progressPercent} />
    <HqProjectFooter agentNames={agentNames} updatedAtLabel={project.updatedAtLabel} />
  </article>
);

export const HqProjectsColumn = (props: HqProjectsColumnProps) => {
  const hasLink = props.linkage.activeAgent !== null;
  return (
    <section
      aria-label={props.regionLabel}
      data-slot="agent-hq-projects-column"
      className="flex min-h-0 flex-col border-b border-border/60 @[680px]:border-r @[680px]:border-b-0"
    >
      <HqColumnHeading
        title={props.labels.projectsColumnHeading}
        count={formatHqNumber(props.projects.length, props.formatValue)}
      />
      <div
        // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
        tabIndex={0}
        className={hqScrollAreaClass}
      >
        <div className="flex flex-col gap-2.5 p-3">
          {props.projects.length === 0 ? (
            <p className="m-0 py-6 text-center text-xs text-muted-foreground">
              {props.labels.emptyColumnHint}
            </p>
          ) : (
            props.projects.map((project) => {
              const isLinked = props.linkage.linkedProjectIds.has(project.id);
              const linkState = !hasLink ? "neutral" : isLinked ? "linked" : "dimmed";
              const agentNames = project.agentIds
                .map((id) => props.agentNameById.get(id))
                .filter((name): name is string => Boolean(name));
              return (
                <HqProjectCard
                  key={project.id}
                  project={project}
                  agentNames={agentNames}
                  linkState={linkState}
                  labels={props.labels}
                />
              );
            })
          )}
        </div>
      </div>
    </section>
  );
};
