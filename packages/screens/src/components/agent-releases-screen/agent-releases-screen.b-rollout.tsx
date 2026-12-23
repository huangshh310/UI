"use client";

import { ArrowRight, Check, GitBranch, RotateCcw, ShieldAlert } from "lucide-react";
import { formatReleaseNumber, getReleaseStatusLabel } from "./agent-releases-screen.a-model.js";
import type {
  AgentReleaseRecord,
  AgentReleasesLabels,
  AgentReleaseStage,
} from "./agent-releases-screen.types.js";
import {
  agentReleasesDangerButtonClass,
  agentReleasesPrimaryButtonClass,
  agentReleasesStageNodeVariants,
  agentReleasesStatusBadgeVariants,
  agentReleasesVersionChipVariants,
} from "./agent-releases-screen.variants.js";

export interface ReleasesHeaderProps {
  title: string;
  subtitle?: string;
  agentName?: string;
  releases: readonly AgentReleaseRecord[];
  activeRelease: AgentReleaseRecord;
  labels: AgentReleasesLabels;
  onSelectRelease: (releaseId: string) => void;
}

const ReleasesVersionSelector = ({
  releases,
  activeReleaseId,
  labels,
  onSelectRelease,
}: {
  releases: readonly AgentReleaseRecord[];
  activeReleaseId: string;
  labels: AgentReleasesLabels;
  onSelectRelease: (releaseId: string) => void;
}) => (
  <fieldset className="m-0 flex flex-wrap items-center gap-1.5 border-0 p-0">
    <legend className="sr-only">{labels.releaseSelectorLegend}</legend>
    {releases.map((release) => {
      const selected = release.id === activeReleaseId;
      return (
        <button
          key={release.id}
          type="button"
          aria-pressed={selected}
          data-slot="agent-releases-version-chip"
          data-release-id={release.id}
          onClick={() => onSelectRelease(release.id)}
          className={agentReleasesVersionChipVariants({ selected })}
        >
          <span className="font-mono font-semibold tabular-nums">{release.version}</span>
          <span className={agentReleasesStatusBadgeVariants({ status: release.status })}>
            {getReleaseStatusLabel(release.status, labels)}
          </span>
        </button>
      );
    })}
  </fieldset>
);

export const ReleasesHeaderBar = (props: ReleasesHeaderProps) => (
  <header data-slot="agent-releases-header" className="flex shrink-0 flex-col bg-card">
    <div className="flex min-h-10 flex-wrap items-center justify-between gap-2 border-b border-border/60 bg-card px-4 py-1.5">
      <div className="flex min-w-0 flex-wrap items-center gap-2">
        <div className="flex min-w-0 items-center gap-1.5 rounded-md bg-card px-2 py-0.5 shadow-[0_0_0_0.5px_var(--ui-border)]">
          <GitBranch className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
          <h2 className="m-0 truncate text-[12px] font-semibold text-foreground">{props.title}</h2>
        </div>
        {props.agentName && (
          <span className="rounded-[5px] bg-secondary/80 px-1.5 py-0.5 text-[10.5px] font-medium text-muted-foreground">
            {props.agentName}
          </span>
        )}
        {props.subtitle && (
          <p className="m-0 hidden truncate text-[11px] text-muted-foreground @[920px]:inline">
            {props.subtitle}
          </p>
        )}
      </div>
      <div className="flex shrink-0 flex-wrap items-center gap-1.5">
        <span className="inline-flex h-6 items-center rounded-[5px] bg-secondary/75 px-2 font-mono text-[10.5px] font-medium text-foreground tabular-nums">
          {props.activeRelease.baselineVersion} → {props.activeRelease.version}
        </span>
        <span className={agentReleasesStatusBadgeVariants({ status: props.activeRelease.status })}>
          {getReleaseStatusLabel(props.activeRelease.status, props.labels)}
        </span>
      </div>
    </div>
    <div className="flex min-h-10 flex-wrap items-center gap-2 border-b border-border/60 bg-card px-4 py-1.5">
      <ReleasesVersionSelector
        releases={props.releases}
        activeReleaseId={props.activeRelease.id}
        labels={props.labels}
        onSelectRelease={props.onSelectRelease}
      />
    </div>
  </header>
);

const stageBarClass = (state: AgentReleaseStage["state"]): string => {
  if (state === "completed") return "h-full w-full bg-success";
  if (state === "active") return "h-full w-1/2 bg-signal";
  return "h-full w-0 bg-muted";
};

const RolloutStageItem = ({
  stage,
  index,
  isLast,
  formatValue,
}: {
  stage: AgentReleaseStage;
  index: number;
  isLast: boolean;
  formatValue?: (value: number) => string;
}) => (
  <li className="flex min-w-[116px] flex-1 items-center gap-2">
    <div className="flex min-w-0 items-center gap-2">
      <span
        data-slot="agent-releases-stage-node"
        data-stage-state={stage.state}
        className={agentReleasesStageNodeVariants({ state: stage.state })}
      >
        {stage.state === "completed" ? (
          <Check className="size-3" aria-hidden="true" />
        ) : (
          <span>{formatReleaseNumber(index + 1, formatValue)}</span>
        )}
      </span>
      <div className="min-w-0">
        <p className="m-0 truncate text-xs font-medium text-foreground">{stage.label}</p>
        <p className="m-0 font-mono text-[10px] text-muted-foreground tabular-nums">
          {formatReleaseNumber(stage.trafficPercent, formatValue)}%
          {stage.completedAt ? ` · ${stage.completedAt}` : ""}
        </p>
      </div>
    </div>
    {!isLast && (
      <div
        aria-hidden="true"
        className="h-[2px] min-w-4 flex-1 overflow-hidden rounded-full bg-border/70"
      >
        <div className={stageBarClass(stage.state)} />
      </div>
    )}
  </li>
);

const RolloutActionControls = ({
  release,
  nextStage,
  canPromote,
  labels,
  onPromoteRelease,
  onRollbackRelease,
}: {
  release: AgentReleaseRecord;
  nextStage?: AgentReleaseStage;
  canPromote: boolean;
  labels: AgentReleasesLabels;
  onPromoteRelease: (release: AgentReleaseRecord, nextStage: AgentReleaseStage) => void;
  onRollbackRelease: (release: AgentReleaseRecord) => void;
}) => (
  <div className="flex flex-wrap items-center gap-1.5">
    <button
      type="button"
      disabled={release.status === "rolled_back"}
      data-slot="agent-releases-rollback-button"
      onClick={() => onRollbackRelease(release)}
      className={agentReleasesDangerButtonClass}
    >
      <RotateCcw className="size-3" aria-hidden="true" />
      <span>
        {release.status === "rolled_back" ? labels.rolledBackLabel : labels.rollbackAction}
      </span>
    </button>
    <button
      type="button"
      disabled={!canPromote}
      data-slot="agent-releases-promote-button"
      onClick={() => {
        if (nextStage) onPromoteRelease(release, nextStage);
      }}
      className={agentReleasesPrimaryButtonClass}
    >
      <span>
        {nextStage ? labels.promoteAction(nextStage.label) : labels.promoteCompletedLabel}
      </span>
      {nextStage && <ArrowRight className="size-3" aria-hidden="true" />}
    </button>
  </div>
);

export interface ReleasesRolloutSectionProps {
  regionLabel: string;
  release: AgentReleaseRecord;
  labels: AgentReleasesLabels;
  formatValue?: (value: number) => string;
  onPromoteRelease: (release: AgentReleaseRecord, nextStage: AgentReleaseStage) => void;
  onRollbackRelease: (release: AgentReleaseRecord) => void;
}

const RolloutSectionHeader = ({
  release,
  currentStage,
  nextStage,
  canPromote,
  labels,
  formatValue,
  onPromoteRelease,
  onRollbackRelease,
}: {
  release: AgentReleaseRecord;
  currentStage?: AgentReleaseStage;
  nextStage?: AgentReleaseStage;
  canPromote: boolean;
  labels: AgentReleasesLabels;
  formatValue?: (value: number) => string;
  onPromoteRelease: (release: AgentReleaseRecord, nextStage: AgentReleaseStage) => void;
  onRollbackRelease: (release: AgentReleaseRecord) => void;
}) => (
  <div className="flex flex-wrap items-start justify-between gap-2.5">
    <div className="min-w-0 space-y-1">
      <div className="flex flex-wrap items-center gap-1.5">
        <h2 className="m-0 text-xs font-semibold text-foreground">{labels.rolloutHeading}</h2>
        {currentStage && (
          <span className="rounded-[5px] bg-secondary/75 px-1.5 py-0.5 font-mono text-[10.5px] font-medium text-foreground tabular-nums">
            {labels.currentTrafficLabel(
              formatReleaseNumber(currentStage.trafficPercent, formatValue),
            )}
          </span>
        )}
      </div>
      <p className="m-0 text-[11.5px] text-muted-foreground">
        <span>{release.summary}</span>
        <span> · {release.author} · </span>
        <span className="font-mono tabular-nums">{release.createdAt}</span>
      </p>
    </div>
    <RolloutActionControls
      release={release}
      nextStage={nextStage}
      canPromote={canPromote}
      labels={labels}
      onPromoteRelease={onPromoteRelease}
      onRollbackRelease={onRollbackRelease}
    />
  </div>
);

export const ReleasesRolloutSection = (props: ReleasesRolloutSectionProps) => {
  const { release, labels, formatValue } = props;
  const currentStage = release.stages[release.currentStageIndex] ?? release.stages[0];
  const nextStage = release.stages[release.currentStageIndex + 1];
  const hasBlockedGates = release.gates.some((gate) => gate.status === "blocked");
  const isFinished = release.status === "promoted" || release.status === "rolled_back";
  const canPromote = Boolean(nextStage) && !isFinished && !hasBlockedGates;

  return (
    <section
      aria-label={props.regionLabel}
      data-slot="agent-releases-rollout"
      className="flex flex-col gap-3 rounded-xl border-0 bg-card p-4 shadow-[0_0_0_0.5px_var(--ui-border)]"
    >
      <RolloutSectionHeader
        release={release}
        currentStage={currentStage}
        nextStage={nextStage}
        canPromote={canPromote}
        labels={labels}
        formatValue={formatValue}
        onPromoteRelease={props.onPromoteRelease}
        onRollbackRelease={props.onRollbackRelease}
      />
      <ol
        data-slot="agent-releases-stage-track"
        className="m-0 flex list-none flex-wrap items-center gap-2 border-t border-border/50 pt-3 p-0"
      >
        {release.stages.map((stage, index) => (
          <RolloutStageItem
            key={stage.id}
            stage={stage}
            index={index}
            isLast={index === release.stages.length - 1}
            formatValue={formatValue}
          />
        ))}
      </ol>
      {hasBlockedGates && release.status !== "rolled_back" && (
        <p className="m-0 flex items-center gap-1.5 rounded-lg bg-warning/12 px-2.5 py-1.5 text-[11.5px] font-medium text-warning">
          <ShieldAlert className="size-3.5 shrink-0" aria-hidden="true" />
          <span>{labels.blockedPromoteHint}</span>
        </p>
      )}
    </section>
  );
};
