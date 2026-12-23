"use client";

/**
 * AgentInboxBoardScreen 右侧展开任务详情审阅面板：产出摘要、风险清单、执行日志与操作按钮。
 */
import { Check, ExternalLink, FileCode2, RotateCw, ShieldAlert, Terminal, X } from "lucide-react";
import {
  formatInboxNumber,
  getInboxColumnLabel,
  getInboxRiskLabel,
  isSafeInboxHref,
  type InboxTaskOverride,
} from "./agent-inbox-board-screen.a-model.js";
import type {
  AgentInboxBoardLabels,
  AgentInboxBoardTask,
  AgentInboxBoardTaskArtifact,
} from "./agent-inbox-board-screen.types.js";
import {
  agentInboxColumnBadgeVariants,
  agentInboxIconButtonClass,
  agentInboxLogLevelVariants,
  agentInboxPrimaryButtonClass,
  agentInboxRiskBadgeVariants,
  agentInboxScrollAreaClass,
  agentInboxSecondaryButtonClass,
} from "./agent-inbox-board-screen.variants.js";

const InboxArtifactCard = ({
  artifact,
  labels,
}: {
  artifact?: AgentInboxBoardTaskArtifact;
  labels: AgentInboxBoardLabels;
}) => {
  if (!artifact) return null;
  const hasHref = Boolean(artifact.href);
  const safeHref = isSafeInboxHref(artifact.href);
  return (
    <div className="border-t border-border/50 pt-3">
      <div className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
        <FileCode2 className="size-3.5 text-muted-foreground" aria-hidden="true" />
        <span>{labels.artifactHeading}</span>
      </div>
      <div className="mt-2 flex items-center justify-between gap-2 rounded-lg bg-secondary/40 px-2.5 py-2 shadow-[0_0_0_0.5px_var(--ui-border)]">
        <div className="min-w-0">
          <p className="m-0 truncate font-mono text-xs font-medium text-foreground">
            {artifact.name}
          </p>
          <p className="m-0 mt-0.5 text-[11px] text-muted-foreground tabular-nums">
            {artifact.kind}
            {artifact.sizeLabel ? ` · ${artifact.sizeLabel}` : ""}
          </p>
        </div>
        {hasHref && safeHref && (
          <a
            href={artifact.href}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex shrink-0 items-center gap-1 text-xs font-medium text-info underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            <span>{labels.openTask}</span>
            <ExternalLink className="size-3" aria-hidden="true" />
          </a>
        )}
      </div>
      {hasHref && !safeHref && (
        <p className="m-0 mt-1.5 text-[11px] text-warning">{labels.blockedArtifactLink}</p>
      )}
    </div>
  );
};

const InboxRisksSection = ({
  risks,
  labels,
}: {
  risks: readonly string[];
  labels: AgentInboxBoardLabels;
}) => (
  <div className="border-t border-border/50 pt-3">
    <div className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
      <ShieldAlert className="size-3.5 text-warning" aria-hidden="true" />
      <span>{labels.risksHeading}</span>
    </div>
    {risks.length === 0 ? (
      <p className="mt-1.5 mb-0 text-xs text-muted-foreground">{labels.noRisksHint}</p>
    ) : (
      <ul className="mt-2 mb-0 flex list-none flex-col gap-1.5 p-0">
        {risks.map((risk) => (
          <li
            key={risk}
            className="rounded-md bg-secondary/40 px-2.5 py-1.5 text-xs leading-relaxed text-foreground shadow-[0_0_0_0.5px_var(--ui-border)]"
          >
            {risk}
          </li>
        ))}
      </ul>
    )}
  </div>
);

const InboxLogsSection = ({
  logs,
  labels,
}: {
  logs: AgentInboxBoardTask["logs"];
  labels: AgentInboxBoardLabels;
}) => (
  <div className="border-t border-border/50 pt-3">
    <div className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
      <Terminal className="size-3.5 text-muted-foreground" aria-hidden="true" />
      <span>{labels.logsHeading}</span>
    </div>
    {logs.length === 0 ? (
      <p className="mt-1.5 mb-0 text-xs text-muted-foreground">{labels.noLogsHint}</p>
    ) : (
      <ul className="mt-2 mb-0 flex list-none flex-col divide-y divide-border/50 p-0">
        {logs.map((entry) => (
          <li key={entry.id} className="py-2 first:pt-0 last:pb-0 text-[11px]">
            <div className="flex items-center justify-between gap-2">
              <span className={agentInboxLogLevelVariants({ level: entry.level })}>
                {entry.level}
              </span>
              <span className="font-mono text-[10px] text-muted-foreground tabular-nums">
                {entry.timestamp}
              </span>
            </div>
            <p className="mt-1 mb-0 font-mono leading-relaxed text-foreground">{entry.message}</p>
          </li>
        ))}
      </ul>
    )}
  </div>
);

const InboxDrawerHeader = ({
  task,
  labels,
  onClose,
}: {
  task: AgentInboxBoardTask;
  labels: AgentInboxBoardLabels;
  onClose: () => void;
}) => (
  <div className="flex min-h-10 shrink-0 items-center justify-between gap-2 border-b border-border/60 bg-card px-4 py-1.5">
    <div className="flex min-w-0 items-center gap-2">
      <h2 className="m-0 truncate text-xs font-semibold text-foreground">{labels.drawerTitle}</h2>
      <span className={agentInboxColumnBadgeVariants({ column: task.column })}>
        {getInboxColumnLabel(task.column, labels)}
      </span>
    </div>
    <button
      type="button"
      aria-label={labels.closeDrawerLabel}
      onClick={onClose}
      className={agentInboxIconButtonClass}
    >
      <X className="size-3.5" aria-hidden="true" />
    </button>
  </div>
);

const InboxDrawerIntro = ({
  task,
  labels,
  formatValue,
}: {
  task: AgentInboxBoardTask;
  labels: AgentInboxBoardLabels;
  formatValue?: (value: number) => string;
}) => (
  <>
    <div className="space-y-1.5">
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="rounded-[5px] bg-secondary px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground tabular-nums">
          {task.code ?? task.id}
        </span>
        <span className={agentInboxRiskBadgeVariants({ risk: task.riskLevel })}>
          {getInboxRiskLabel(task.riskLevel, labels)}
        </span>
        {task.durationMs !== undefined && (
          <span className="font-mono text-[11px] text-muted-foreground tabular-nums">
            {labels.durationLabel(formatInboxNumber(task.durationMs, formatValue))}
          </span>
        )}
      </div>
      <h3 className="m-0 text-sm font-semibold text-foreground">{task.title}</h3>
      <p className="m-0 text-xs text-muted-foreground">
        {task.agentName}
        {task.model ? ` · ${task.model}` : ""} · {task.updatedAt}
      </p>
    </div>
    <div className="border-t border-border/50 pt-3">
      <h4 className="m-0 text-xs font-semibold text-foreground">{labels.summaryHeading}</h4>
      <p className="mt-1.5 mb-0 text-xs leading-relaxed text-foreground">{task.summary}</p>
    </div>
  </>
);

interface InboxDrawerFooterProps {
  override?: InboxTaskOverride;
  labels: AgentInboxBoardLabels;
  onApprove: () => void;
  onRetry: () => void;
  onOpen: () => void;
}

const InboxDrawerFooter = (props: InboxDrawerFooterProps) => {
  const isApproved = props.override?.actionState === "approved";
  return (
    <div
      data-slot="agent-inbox-drawer-actions"
      className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-t border-border/60 bg-card px-4 py-2"
    >
      <button type="button" onClick={props.onOpen} className={agentInboxSecondaryButtonClass}>
        <ExternalLink className="size-3.5" aria-hidden="true" />
        <span>{props.labels.openTask}</span>
      </button>
      <div className="flex items-center gap-2">
        <button type="button" onClick={props.onRetry} className={agentInboxSecondaryButtonClass}>
          <RotateCw className="size-3.5" aria-hidden="true" />
          <span>{props.labels.retryTask}</span>
        </button>
        <button
          type="button"
          disabled={isApproved}
          onClick={props.onApprove}
          className={agentInboxPrimaryButtonClass}
        >
          <Check className="size-3.5" aria-hidden="true" />
          <span>{isApproved ? props.labels.approvedBadge : props.labels.approveTask}</span>
        </button>
      </div>
    </div>
  );
};

export interface InboxReviewDrawerProps {
  regionLabel: string;
  task: AgentInboxBoardTask;
  override?: InboxTaskOverride;
  labels: AgentInboxBoardLabels;
  formatValue?: (value: number) => string;
  onClose: () => void;
  onApproveTask: (task: AgentInboxBoardTask) => void;
  onRetryTask: (task: AgentInboxBoardTask) => void;
  onOpenTask: (task: AgentInboxBoardTask) => void;
}

export const InboxReviewDrawer = (props: InboxReviewDrawerProps) => (
  <aside
    aria-label={props.regionLabel}
    data-slot="agent-inbox-drawer"
    data-task-id={props.task.id}
    className="flex min-h-0 flex-col border-t border-border/60 bg-card @[940px]:w-[360px] @[940px]:shrink-0 @[940px]:border-t-0 @[940px]:border-l"
  >
    <InboxDrawerHeader task={props.task} labels={props.labels} onClose={props.onClose} />
    <div
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
      tabIndex={0}
      className={`${agentInboxScrollAreaClass} flex flex-col gap-3 p-4`}
    >
      <InboxDrawerIntro task={props.task} labels={props.labels} formatValue={props.formatValue} />
      <InboxArtifactCard artifact={props.task.artifact} labels={props.labels} />
      <InboxRisksSection risks={props.task.risks} labels={props.labels} />
      <InboxLogsSection logs={props.task.logs} labels={props.labels} />
    </div>
    <InboxDrawerFooter
      override={props.override}
      labels={props.labels}
      onApprove={() => props.onApproveTask(props.task)}
      onRetry={() => props.onRetryTask(props.task)}
      onOpen={() => props.onOpenTask(props.task)}
    />
  </aside>
);
