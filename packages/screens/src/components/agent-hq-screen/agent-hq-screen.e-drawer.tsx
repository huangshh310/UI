"use client";

/**
 * AgentHqScreen 右侧智能体详情抽屉：展示运行日志、关联项目与产物签批操作。
 */
import { CheckCircle2, FolderKanban, ShieldCheck, Terminal, X } from "lucide-react";
import { useEffect, useId } from "react";
import {
  getHqAgentStatusLabel,
  getHqDeliverableStatusLabel,
  getHqLogLevelLabel,
  resolveEffectiveDeliverableStatus,
} from "./agent-hq-screen.a-model.js";
import type {
  AgentHqAgent,
  AgentHqDeliverable,
  AgentHqLogEntry,
  AgentHqProject,
  AgentHqScreenLabels,
} from "./agent-hq-screen.types.js";
import {
  agentHqAgentStatusBadgeVariants,
  agentHqDeliverableStatusBadgeVariants,
  agentHqLogLevelBadgeVariants,
  hqPrimaryButtonClass,
  hqScrollAreaClass,
  hqSecondaryButtonClass,
} from "./agent-hq-screen.variants.js";

export interface HqAgentDrawerProps {
  agent: AgentHqAgent;
  projects: readonly AgentHqProject[];
  deliverables: readonly AgentHqDeliverable[];
  signedOffIds: readonly string[];
  labels: AgentHqScreenLabels;
  onSignOff: (deliverable: AgentHqDeliverable) => void;
  onClose: () => void;
}

const HqDrawerHeader = ({
  headingId,
  agent,
  labels,
  onClose,
}: {
  headingId: string;
  agent: AgentHqAgent;
  labels: AgentHqScreenLabels;
  onClose: () => void;
}) => (
  <div className="flex min-h-10 shrink-0 items-start justify-between gap-2 border-b border-border/60 bg-card px-4 py-2.5">
    <div className="min-w-0">
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="text-[11px] font-medium text-muted-foreground">{labels.drawerTitle}</span>
        <span className={agentHqAgentStatusBadgeVariants({ status: agent.status })}>
          {getHqAgentStatusLabel(agent.status, labels)}
        </span>
      </div>
      <h2 id={headingId} className="m-0 mt-1 text-sm font-semibold text-foreground">
        {agent.name}
      </h2>
      <p className="mt-0.5 mb-0 text-xs text-muted-foreground">{agent.role}</p>
    </div>
    <button
      type="button"
      aria-label={labels.closeDrawerLabel}
      onClick={onClose}
      className={hqSecondaryButtonClass}
    >
      <X className="size-3.5" aria-hidden="true" />
    </button>
  </div>
);

const HqDrawerLogsSection = ({
  logs,
  labels,
}: {
  logs: readonly AgentHqLogEntry[];
  labels: AgentHqScreenLabels;
}) => (
  <section className="flex flex-col gap-2">
    <h3 className="m-0 flex items-center gap-1.5 text-xs font-semibold text-foreground">
      <Terminal className="size-3.5 text-muted-foreground" aria-hidden="true" />
      {labels.drawerLogsHeading}
    </h3>
    {logs.length === 0 ? (
      <p className="m-0 py-2 text-xs text-muted-foreground">{labels.drawerEmptyLogs}</p>
    ) : (
      <ul className="m-0 flex list-none flex-col p-0">
        {logs.map((entry) => (
          <li
            key={entry.id}
            className="flex flex-col gap-1 border-b border-border/50 py-2 last:border-b-0"
          >
            <div className="flex items-center justify-between gap-2">
              <span className={agentHqLogLevelBadgeVariants({ level: entry.level })}>
                {getHqLogLevelLabel(entry.level, labels)}
              </span>
              <span className="font-mono text-[10px] text-muted-foreground tabular-nums">
                {entry.timestamp}
              </span>
            </div>
            <p className="m-0 text-xs leading-relaxed text-foreground">{entry.message}</p>
          </li>
        ))}
      </ul>
    )}
  </section>
);

const HqDrawerOutputCard = ({
  item,
  signedOffIds,
  labels,
  onSignOff,
}: {
  item: AgentHqDeliverable;
  signedOffIds: readonly string[];
  labels: AgentHqScreenLabels;
  onSignOff: () => void;
}) => {
  const status = resolveEffectiveDeliverableStatus(item, signedOffIds);
  return (
    <div className="flex flex-col gap-2 rounded-xl bg-card p-3 shadow-[0_0_0_0.5px_var(--ui-border)]">
      <div className="flex items-start justify-between gap-2">
        <span className="text-xs font-semibold text-foreground">{item.title}</span>
        <span className={agentHqDeliverableStatusBadgeVariants({ status })}>
          {getHqDeliverableStatusLabel(status, labels)}
        </span>
      </div>
      <p className="m-0 text-xs text-muted-foreground">{item.previewSnippet ?? item.summary}</p>
      {status === "pending_sign_off" ? (
        <div className="flex justify-end">
          <button type="button" onClick={onSignOff} className={hqPrimaryButtonClass}>
            <ShieldCheck className="size-3.5" aria-hidden="true" />
            {labels.signOffAction}
          </button>
        </div>
      ) : (
        status === "signed_off" && (
          <span className="inline-flex items-center gap-1 text-[11px] font-medium text-success">
            <CheckCircle2 className="size-3.5" aria-hidden="true" />
            {labels.signedOffLabel}
          </span>
        )
      )}
    </div>
  );
};

const HqDrawerOutputsSection = ({
  deliverables,
  signedOffIds,
  labels,
  onSignOff,
}: {
  deliverables: readonly AgentHqDeliverable[];
  signedOffIds: readonly string[];
  labels: AgentHqScreenLabels;
  onSignOff: (deliverable: AgentHqDeliverable) => void;
}) => (
  <section className="flex flex-col gap-2">
    <h3 className="m-0 text-xs font-semibold text-foreground">{labels.drawerOutputsHeading}</h3>
    {deliverables.length === 0 ? (
      <p className="m-0 py-2 text-xs text-muted-foreground">{labels.drawerEmptyOutputs}</p>
    ) : (
      <div className="flex flex-col gap-2">
        {deliverables.map((item) => (
          <HqDrawerOutputCard
            key={item.id}
            item={item}
            signedOffIds={signedOffIds}
            labels={labels}
            onSignOff={() => onSignOff(item)}
          />
        ))}
      </div>
    )}
  </section>
);

const HqDrawerBody = (props: Omit<HqAgentDrawerProps, "onClose">) => (
  <div
    // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
    tabIndex={0}
    className={hqScrollAreaClass}
  >
    <div className="flex flex-col gap-4 p-4">
      <section className="flex flex-col gap-1.5 rounded-xl bg-secondary/35 p-3 shadow-[0_0_0_0.5px_var(--ui-border)]">
        <h3 className="m-0 text-xs font-semibold text-foreground">
          {props.labels.drawerActivityHeading}
        </h3>
        <p className="m-0 text-xs leading-relaxed text-foreground">{props.agent.currentActivity}</p>
        {props.agent.outputsSummary && (
          <p className="m-0 text-[11px] text-muted-foreground">{props.agent.outputsSummary}</p>
        )}
      </section>
      {props.projects.length > 0 && (
        <section className="flex flex-col gap-2">
          <h3 className="m-0 flex items-center gap-1.5 text-xs font-semibold text-foreground">
            <FolderKanban className="size-3.5 text-muted-foreground" aria-hidden="true" />
            {props.labels.drawerLinkedProjectsHeading}
          </h3>
          <div className="flex flex-wrap gap-1.5">
            {props.projects.map((project) => (
              <span
                key={project.id}
                className="rounded-[5px] bg-card px-2 py-0.5 text-xs font-medium text-foreground shadow-[0_0_0_0.5px_var(--ui-border)]"
              >
                {project.name}
              </span>
            ))}
          </div>
        </section>
      )}
      <HqDrawerOutputsSection
        deliverables={props.deliverables}
        signedOffIds={props.signedOffIds}
        labels={props.labels}
        onSignOff={props.onSignOff}
      />
      <HqDrawerLogsSection logs={props.agent.logs} labels={props.labels} />
    </div>
  </div>
);

export const HqAgentDrawer = (props: HqAgentDrawerProps) => {
  const headingId = useId();
  const { onClose } = props;

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  return (
    <div className="absolute inset-0 z-(--ui-z-modal) flex justify-end bg-foreground/20">
      <button
        type="button"
        aria-hidden="true"
        tabIndex={-1}
        onClick={onClose}
        className="flex-1 cursor-default appearance-none border-0 bg-transparent p-0"
      />
      <dialog
        open
        aria-labelledby={headingId}
        data-slot="agent-hq-drawer"
        className="static m-0 box-border flex h-full w-full max-w-[400px] flex-col border-0 border-l border-border/60 bg-card p-0 text-foreground shadow-lg"
      >
        <HqDrawerHeader
          headingId={headingId}
          agent={props.agent}
          labels={props.labels}
          onClose={onClose}
        />
        <HqDrawerBody
          agent={props.agent}
          projects={props.projects}
          deliverables={props.deliverables}
          signedOffIds={props.signedOffIds}
          labels={props.labels}
          onSignOff={props.onSignOff}
        />
      </dialog>
    </div>
  );
};
