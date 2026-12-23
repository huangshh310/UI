"use client";

/**
 * AgentHqScreen 右列（近期产出与待签批交付卡片列表）。
 */
import { cn } from "@matt-ui/utils";
import { CheckCircle2, FileCheck2, Link2, ShieldCheck } from "lucide-react";
import {
  formatHqNumber,
  getHqDeliverableStatusLabel,
  resolveEffectiveDeliverableStatus,
  type HqLinkageSnapshot,
} from "./agent-hq-screen.a-model.js";
import type {
  AgentHqDeliverable,
  AgentHqDeliverableStatus,
  AgentHqScreenLabels,
} from "./agent-hq-screen.types.js";
import {
  agentHqDeliverableStatusBadgeVariants,
  agentHqMatrixNodeVariants,
  hqPrimaryButtonClass,
  hqScrollAreaClass,
} from "./agent-hq-screen.variants.js";

export interface HqDeliverablesColumnProps {
  regionLabel: string;
  deliverables: readonly AgentHqDeliverable[];
  agentNameById: ReadonlyMap<string, string>;
  projectNameById: ReadonlyMap<string, string>;
  signedOffIds: readonly string[];
  linkage: HqLinkageSnapshot;
  labels: AgentHqScreenLabels;
  formatValue?: (value: number) => string;
  onSignOff: (deliverable: AgentHqDeliverable) => void;
}

const HqDeliverableMeta = ({
  typeLabel,
  agentName,
  projectName,
  isLinked,
  linkedBadge,
}: {
  typeLabel: string;
  agentName?: string;
  projectName?: string;
  isLinked: boolean;
  linkedBadge: string;
}) => (
  <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-muted-foreground">
    <span className="rounded-[5px] bg-secondary px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground">
      {typeLabel}
    </span>
    {agentName && <span>{agentName}</span>}
    {projectName && <span>· {projectName}</span>}
    {isLinked && (
      <span className="inline-flex items-center gap-0.5 rounded-[5px] bg-info/12 px-1.5 py-0.5 text-[10px] font-medium text-info">
        <Link2 className="size-2.5" aria-hidden="true" />
        {linkedBadge}
      </span>
    )}
  </div>
);

const HqDeliverableFooter = ({
  createdAtLabel,
  effectiveStatus,
  labels,
  onSignOff,
}: {
  createdAtLabel: string;
  effectiveStatus: AgentHqDeliverableStatus;
  labels: AgentHqScreenLabels;
  onSignOff: () => void;
}) => (
  <div className="flex items-center justify-between gap-2 pt-0.5">
    <span className="font-mono text-[10px] text-muted-foreground tabular-nums">
      {createdAtLabel}
    </span>
    {effectiveStatus === "pending_sign_off" ? (
      <button
        type="button"
        data-slot="agent-hq-signoff-btn"
        onClick={onSignOff}
        className={hqPrimaryButtonClass}
      >
        <ShieldCheck className="size-3.5" aria-hidden="true" />
        {labels.signOffAction}
      </button>
    ) : (
      effectiveStatus === "signed_off" && (
        <span className="inline-flex items-center gap-1 text-[11px] font-medium text-success">
          <CheckCircle2 className="size-3.5" aria-hidden="true" />
          {labels.signedOffLabel}
        </span>
      )
    )}
  </div>
);

interface HqDeliverableCardProps {
  deliverable: AgentHqDeliverable;
  agentName?: string;
  projectName?: string;
  signedOffIds: readonly string[];
  linkState: "neutral" | "linked" | "dimmed";
  labels: AgentHqScreenLabels;
  onSignOff: () => void;
}

const HqDeliverableCard = (props: HqDeliverableCardProps) => {
  const { deliverable, linkState, labels } = props;
  const effectiveStatus = resolveEffectiveDeliverableStatus(deliverable, props.signedOffIds);
  return (
    <article
      data-slot="agent-hq-deliverable-card"
      data-deliverable-id={deliverable.id}
      data-linked={linkState === "linked" ? "true" : "false"}
      data-dimmed={linkState === "dimmed" ? "true" : "false"}
      className={cn(
        agentHqMatrixNodeVariants({ linkState }),
        linkState === "neutral" &&
          effectiveStatus === "pending_sign_off" &&
          "shadow-[0_0_0_0.5px_var(--ui-border),inset_2px_0_0_var(--ui-warning)]",
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex min-w-0 items-center gap-1.5">
          <FileCheck2 className="size-4 shrink-0 text-info" aria-hidden="true" />
          <h3 className="m-0 truncate text-xs font-semibold text-foreground">
            {deliverable.title}
          </h3>
        </div>
        <span className={agentHqDeliverableStatusBadgeVariants({ status: effectiveStatus })}>
          {getHqDeliverableStatusLabel(effectiveStatus, labels)}
        </span>
      </div>
      <p className="m-0 text-xs leading-relaxed text-muted-foreground">{deliverable.summary}</p>
      <HqDeliverableMeta
        typeLabel={deliverable.typeLabel}
        agentName={props.agentName}
        projectName={props.projectName}
        isLinked={linkState === "linked"}
        linkedBadge={labels.linkedPathBadge}
      />
      <HqDeliverableFooter
        createdAtLabel={deliverable.createdAtLabel}
        effectiveStatus={effectiveStatus}
        labels={labels}
        onSignOff={props.onSignOff}
      />
    </article>
  );
};

export const HqDeliverablesColumn = (props: HqDeliverablesColumnProps) => {
  const hasLink = props.linkage.activeAgent !== null;
  return (
    <section
      aria-label={props.regionLabel}
      data-slot="agent-hq-deliverables-column"
      className="flex min-h-0 flex-col"
    >
      <div className="flex shrink-0 items-center justify-between border-b border-border/50 bg-card/85 px-3.5 py-2 backdrop-blur-xs">
        <h2 className="m-0 text-xs font-semibold text-foreground">
          {props.labels.deliverablesColumnHeading}
        </h2>
        <span className="rounded-[5px] bg-secondary px-1.5 py-0.5 font-mono text-[11px] font-medium text-muted-foreground tabular-nums">
          {formatHqNumber(props.deliverables.length, props.formatValue)}
        </span>
      </div>
      <div
        // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
        tabIndex={0}
        className={hqScrollAreaClass}
      >
        <div className="flex flex-col gap-2.5 p-3">
          {props.deliverables.length === 0 ? (
            <p className="m-0 py-6 text-center text-xs text-muted-foreground">
              {props.labels.emptyColumnHint}
            </p>
          ) : (
            props.deliverables.map((item) => {
              const isLinked = props.linkage.linkedDeliverableIds.has(item.id);
              const linkState = !hasLink ? "neutral" : isLinked ? "linked" : "dimmed";
              return (
                <HqDeliverableCard
                  key={item.id}
                  deliverable={item}
                  agentName={props.agentNameById.get(item.agentId)}
                  projectName={props.projectNameById.get(item.projectId)}
                  signedOffIds={props.signedOffIds}
                  linkState={linkState}
                  labels={props.labels}
                  onSignOff={() => props.onSignOff(item)}
                />
              );
            })
          )}
        </div>
      </div>
    </section>
  );
};
