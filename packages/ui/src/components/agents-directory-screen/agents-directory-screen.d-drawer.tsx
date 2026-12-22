"use client";

/**
 * AgentsDirectoryScreen 右侧智能体详情抽屉：展示近期运行记录与运行配置。
 */
import { Activity, SlidersHorizontal, X } from "lucide-react";
import {
  formatDirectoryNumber,
  getDirectoryRunStatusLabel,
  getDirectoryStatusLabel,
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
    <div className="rounded-lg border border-border bg-card px-2.5 py-2">
      <dt className="text-[10px] text-muted-foreground">{labels.modelLabel}</dt>
      <dd className="m-0 mt-0.5 truncate font-mono text-xs font-medium text-foreground">
        {agent.model}
      </dd>
    </div>
    <div className="rounded-lg border border-border bg-card px-2.5 py-2">
      <dt className="text-[10px] text-muted-foreground">{labels.temperatureLabel}</dt>
      <dd className="m-0 mt-0.5 font-mono text-xs font-medium text-foreground">
        {formatDirectoryNumber(agent.config.temperature, formatValue)}
      </dd>
    </div>
    <div className="rounded-lg border border-border bg-card px-2.5 py-2">
      <dt className="text-[10px] text-muted-foreground">{labels.maxTokensLabel}</dt>
      <dd className="m-0 mt-0.5 font-mono text-xs font-medium text-foreground">
        {formatDirectoryNumber(agent.config.maxTokens, formatValue)}
      </dd>
    </div>
    <div className="rounded-lg border border-border bg-card px-2.5 py-2">
      <dt className="text-[10px] text-muted-foreground">{labels.timeoutLabel}</dt>
      <dd className="m-0 mt-0.5 font-mono text-xs font-medium text-foreground">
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
  <div className="space-y-2.5 rounded-xl border border-border bg-background p-3.5">
    <div className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
      <SlidersHorizontal className="size-3.5 text-info" aria-hidden="true" />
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
              className="rounded-md border border-border bg-card px-2 py-0.5 font-mono text-[10px] text-foreground"
            >
              {tool}
            </span>
          ))}
        </div>
      </div>
    )}
    {agent.config.systemPromptExcerpt && (
      <div className="space-y-1">
        <p className="m-0 text-[11px] font-medium text-muted-foreground">
          {labels.promptExcerptLabel}
        </p>
        <p className="m-0 rounded-lg border border-border bg-card p-2.5 text-xs leading-relaxed text-foreground">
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
  <div className="space-y-2.5 rounded-xl border border-border bg-background p-3.5">
    <div className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
      <Activity className="size-3.5 text-info" aria-hidden="true" />
      <h3 className="m-0 text-xs font-semibold">{labels.recentRunsHeading}</h3>
    </div>
    {agent.recentRuns.length === 0 ? (
      <p className="m-0 rounded-lg border border-dashed border-border bg-card px-3 py-4 text-center text-xs text-muted-foreground">
        {labels.emptyRunsHint}
      </p>
    ) : (
      <ul className="m-0 flex list-none flex-col gap-2 p-0">
        {agent.recentRuns.map((run) => (
          <li
            key={run.id}
            data-slot="agents-directory-run-item"
            className="flex items-center justify-between gap-2 rounded-lg border border-border bg-card px-3 py-2"
          >
            <div className="min-w-0">
              <p className="m-0 truncate text-xs font-medium text-foreground">{run.taskTitle}</p>
              <p className="m-0 mt-0.5 font-mono text-[10px] text-muted-foreground">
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
      <span className="inline-flex size-14 shrink-0 items-center justify-center rounded-2xl border border-border bg-background p-1.5">
        <AgentPixelMark name={agent.name} size={42} />
      </span>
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
    <dl className="m-0 grid grid-cols-3 gap-2">
      <div className="rounded-xl border border-border bg-background px-2.5 py-2">
        <dt className="text-[10px] text-muted-foreground">{labels.successRateLabel}</dt>
        <dd className="m-0 mt-0.5 font-mono text-xs font-semibold text-foreground">
          {agent.successRate !== undefined
            ? `${formatDirectoryNumber(agent.successRate, formatValue)}%`
            : "—"}
        </dd>
      </div>
      <div className="rounded-xl border border-border bg-background px-2.5 py-2">
        <dt className="text-[10px] text-muted-foreground">{labels.totalRunsLabel}</dt>
        <dd className="m-0 mt-0.5 font-mono text-xs font-semibold text-foreground">
          {formatDirectoryNumber(agent.totalRuns, formatValue)}
        </dd>
      </div>
      <div className="rounded-xl border border-border bg-background px-2.5 py-2">
        <dt className="text-[10px] text-muted-foreground">{labels.lastActiveLabel}</dt>
        <dd className="m-0 mt-0.5 truncate font-mono text-xs font-medium text-foreground">
          {agent.lastActiveAt}
        </dd>
      </div>
    </dl>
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
    className="flex min-h-0 flex-col border-t border-border bg-card @[940px]:w-[380px] @[940px]:shrink-0 @[940px]:border-t-0 @[940px]:border-l"
  >
    <div className="flex shrink-0 items-center justify-between gap-2 border-b border-border px-4 py-3">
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
      className={`${agentsDirectoryScrollAreaClass} flex flex-col gap-4 p-4`}
    >
      <DirectoryDrawerIdentity agent={agent} labels={labels} formatValue={formatValue} />
      <DirectoryRunsSection agent={agent} labels={labels} />
      <DirectoryConfigSection agent={agent} labels={labels} formatValue={formatValue} />
    </div>
  </aside>
);
