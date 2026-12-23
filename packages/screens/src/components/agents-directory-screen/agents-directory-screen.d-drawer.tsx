"use client";

/**
 * AgentsDirectoryScreen 右侧智能体详情停靠抽屉：展示近期运行记录与运行配置。
 */
import { cn } from "@matt-ui/utils";
import { Activity, SlidersHorizontal, X } from "lucide-react";
import {
  formatDirectoryNumber,
  getDirectoryRunStatusLabel,
  getDirectoryStatusLabel,
  resolveAgentAvatarInitial,
  resolveAgentAvatarToneClass,
} from "./agents-directory-screen.a-model.js";
import { AgentPixelMark } from "./agents-directory-screen.b-mark.js";
import type { AgentDirectoryItem, AgentsDirectoryLabels } from "./agents-directory-screen.types.js";
import {
  agentsDirectoryIconButtonClass,
  agentsDirectoryRunStatusVariants,
  agentsDirectoryScrollAreaClass,
  agentsDirectoryStatusBadgeVariants,
} from "./agents-directory-screen.variants.js";

const DirectoryConfigParams = ({
  agent,
  labels,
  formatValue,
}: {
  agent: AgentDirectoryItem;
  labels: AgentsDirectoryLabels;
  formatValue?: (value: number) => string;
}) => (
  <dl className="m-0 grid grid-cols-2 gap-2">
    <div className="rounded-lg bg-secondary/45 px-2.5 py-2">
      <dt className="text-[10.5px] text-muted-foreground">{labels.modelLabel}</dt>
      <dd className="m-0 mt-0.5 truncate font-mono text-xs font-medium text-foreground">
        {agent.model}
      </dd>
    </div>
    <div className="rounded-lg bg-secondary/45 px-2.5 py-2">
      <dt className="text-[10.5px] text-muted-foreground">{labels.temperatureLabel}</dt>
      <dd className="m-0 mt-0.5 font-mono text-xs font-medium text-foreground tabular-nums">
        {formatDirectoryNumber(agent.config.temperature, formatValue)}
      </dd>
    </div>
    <div className="rounded-lg bg-secondary/45 px-2.5 py-2">
      <dt className="text-[10.5px] text-muted-foreground">{labels.maxTokensLabel}</dt>
      <dd className="m-0 mt-0.5 font-mono text-xs font-medium text-foreground tabular-nums">
        {formatDirectoryNumber(agent.config.maxTokens, formatValue)}
      </dd>
    </div>
    <div className="rounded-lg bg-secondary/45 px-2.5 py-2">
      <dt className="text-[10.5px] text-muted-foreground">{labels.timeoutLabel}</dt>
      <dd className="m-0 mt-0.5 font-mono text-xs font-medium text-foreground tabular-nums">
        {formatDirectoryNumber(agent.config.timeoutSec, formatValue)}s
      </dd>
    </div>
  </dl>
);

const DirectoryConfigSection = ({
  agent,
  labels,
  formatValue,
}: {
  agent: AgentDirectoryItem;
  labels: AgentsDirectoryLabels;
  formatValue?: (value: number) => string;
}) => (
  <div className="space-y-2.5 border-t border-border/50 pt-3.5">
    <div className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
      <SlidersHorizontal className="size-3.5 text-muted-foreground" aria-hidden="true" />
      <h3 className="m-0 text-xs font-semibold">{labels.configHeading}</h3>
    </div>
    <DirectoryConfigParams agent={agent} labels={labels} formatValue={formatValue} />
    {agent.config.tools.length > 0 && (
      <div className="space-y-1.5">
        <p className="m-0 text-[11px] font-medium text-muted-foreground">{labels.toolsLabel}</p>
        <div className="flex flex-wrap gap-1.5">
          {agent.config.tools.map((tool) => (
            <span
              key={tool}
              className="rounded-[5px] bg-secondary/75 px-2 py-0.5 font-mono text-[10.5px] text-foreground"
            >
              {tool}
            </span>
          ))}
        </div>
      </div>
    )}
    {agent.config.systemPromptExcerpt && (
      <div className="space-y-1.5">
        <p className="m-0 text-[11px] font-medium text-muted-foreground">
          {labels.promptExcerptLabel}
        </p>
        <p className="m-0 rounded-lg bg-secondary/45 p-3 text-xs leading-relaxed text-foreground">
          {agent.config.systemPromptExcerpt}
        </p>
      </div>
    )}
  </div>
);

const DirectoryRunsSection = ({
  agent,
  labels,
}: {
  agent: AgentDirectoryItem;
  labels: AgentsDirectoryLabels;
}) => (
  <div className="space-y-2 border-t border-border/50 pt-3.5">
    <div className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
      <Activity className="size-3.5 text-muted-foreground" aria-hidden="true" />
      <h3 className="m-0 text-xs font-semibold">{labels.recentRunsHeading}</h3>
    </div>
    {agent.recentRuns.length === 0 ? (
      <p className="m-0 rounded-lg bg-secondary/45 px-3 py-4 text-center text-xs text-muted-foreground">
        {labels.emptyRunsHint}
      </p>
    ) : (
      <ul className="m-0 flex list-none flex-col p-0">
        {agent.recentRuns.map((run) => (
          <li
            key={run.id}
            data-slot="agents-directory-run-item"
            className="flex items-center justify-between gap-2 border-b border-border/50 py-2 last:border-b-0"
          >
            <div className="min-w-0">
              <p className="m-0 truncate text-xs font-medium text-foreground">{run.taskTitle}</p>
              <p className="m-0 mt-0.5 font-mono text-[10.5px] text-muted-foreground tabular-nums">
                {run.id} · {run.durationLabel} · {run.timestamp}
              </p>
            </div>
            <span className={agentsDirectoryRunStatusVariants({ status: run.status })}>
              {getDirectoryRunStatusLabel(run.status, labels)}
            </span>
          </li>
        ))}
      </ul>
    )}
  </div>
);

const DirectoryDrawerMetrics = ({
  agent,
  labels,
  formatValue,
}: {
  agent: AgentDirectoryItem;
  labels: AgentsDirectoryLabels;
  formatValue?: (value: number) => string;
}) => (
  <dl className="m-0 grid grid-cols-3 gap-2">
    <div className="rounded-lg bg-secondary/45 px-2.5 py-2">
      <dt className="text-[10.5px] text-muted-foreground">{labels.successRateLabel}</dt>
      <dd className="m-0 mt-0.5 font-mono text-xs font-semibold text-foreground tabular-nums">
        {agent.successRate !== undefined
          ? `${formatDirectoryNumber(agent.successRate, formatValue)}%`
          : "—"}
      </dd>
    </div>
    <div className="rounded-lg bg-secondary/45 px-2.5 py-2">
      <dt className="text-[10.5px] text-muted-foreground">{labels.totalRunsLabel}</dt>
      <dd className="m-0 mt-0.5 font-mono text-xs font-semibold text-foreground tabular-nums">
        {formatDirectoryNumber(agent.totalRuns, formatValue)}
      </dd>
    </div>
    <div className="rounded-lg bg-secondary/45 px-2.5 py-2">
      <dt className="text-[10.5px] text-muted-foreground">{labels.lastActiveLabel}</dt>
      <dd className="m-0 mt-0.5 truncate font-mono text-xs font-medium text-foreground tabular-nums">
        {agent.lastActiveAt}
      </dd>
    </div>
  </dl>
);

const DirectoryDrawerIdentity = ({
  agent,
  labels,
  formatValue,
}: {
  agent: AgentDirectoryItem;
  labels: AgentsDirectoryLabels;
  formatValue?: (value: number) => string;
}) => (
  <>
    <div className="flex items-start gap-3">
      <div className="flex shrink-0 flex-col items-center gap-1.5">
        <span
          className={cn(
            "inline-flex size-10 shrink-0 items-center justify-center rounded-xl text-sm font-semibold",
            resolveAgentAvatarToneClass(agent.name),
          )}
        >
          {resolveAgentAvatarInitial(agent.name)}
        </span>
        <span className="inline-flex items-center justify-center rounded-md bg-secondary/45 p-1">
          <AgentPixelMark name={agent.name} size={22} slot="agents-directory-drawer-mark" />
        </span>
      </div>
      <div className="min-w-0 flex-1 space-y-1">
        <div className="flex flex-wrap items-center gap-1.5">
          <h3 className="m-0 truncate text-sm font-semibold text-foreground">{agent.name}</h3>
          <span className={agentsDirectoryStatusBadgeVariants({ status: agent.status })}>
            {getDirectoryStatusLabel(agent.status, labels)}
          </span>
        </div>
        <p className="m-0 text-xs text-muted-foreground">{agent.role}</p>
        <p className="m-0 text-xs leading-relaxed text-foreground">{agent.description}</p>
      </div>
    </div>
    <DirectoryDrawerMetrics agent={agent} labels={labels} formatValue={formatValue} />
  </>
);

export interface DirectoryDetailDrawerProps {
  regionLabel: string;
  agent: AgentDirectoryItem;
  labels: AgentsDirectoryLabels;
  formatValue?: (value: number) => string;
  onClose: () => void;
}

export const DirectoryDetailDrawer = ({
  regionLabel,
  agent,
  labels,
  formatValue,
  onClose,
}: DirectoryDetailDrawerProps) => (
  <aside
    aria-label={regionLabel}
    data-slot="agents-directory-drawer"
    data-agent-id={agent.id}
    className="flex min-h-0 flex-col border-t border-border/60 bg-card @[940px]:w-[368px] @[940px]:shrink-0 @[940px]:border-t-0 @[940px]:border-l"
  >
    <div className="flex min-h-10 shrink-0 items-center justify-between gap-2 border-b border-border/60 px-4 py-1.5">
      <h2 className="m-0 truncate text-xs font-semibold text-foreground">{labels.drawerHeading}</h2>
      <button
        type="button"
        aria-label={labels.closeDrawerAriaLabel}
        onClick={onClose}
        className={agentsDirectoryIconButtonClass}
      >
        <X className="size-3.5" aria-hidden="true" />
      </button>
    </div>
    <div
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
      tabIndex={0}
      className={`${agentsDirectoryScrollAreaClass} flex flex-col gap-3.5 p-4`}
    >
      <DirectoryDrawerIdentity agent={agent} labels={labels} formatValue={formatValue} />
      <DirectoryRunsSection agent={agent} labels={labels} />
      <DirectoryConfigSection agent={agent} labels={labels} formatValue={formatValue} />
    </div>
  </aside>
);
