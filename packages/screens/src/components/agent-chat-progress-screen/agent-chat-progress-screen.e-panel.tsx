"use client";

/**
 * AgentChatProgressScreen 右侧进度面板壳体部件。
 */
import { cn } from "@matt-ui/utils";
import { ChevronDown, PanelRight, X } from "lucide-react";
import { resolveRunStatusLabel } from "./agent-chat-progress-screen.a-model.js";
import { ProgressStepChecklist, ProgressSummaryBar } from "./agent-chat-progress-screen.c-steps.js";
import {
  ProgressArtifactList,
  ProgressContextGroups,
} from "./agent-chat-progress-screen.d-artifacts.js";
import type {
  AgentChatProgressData,
  AgentChatProgressLabels,
  AgentChatProgressRunStatus,
} from "./agent-chat-progress-screen.types.js";
import {
  agentChatProgressRunBadgeVariants,
  progressIconButtonClass,
  progressScrollAreaClass,
} from "./agent-chat-progress-screen.variants.js";

export interface ProgressChatHeaderProps {
  title: string;
  subtitle?: string;
  runStatus: AgentChatProgressRunStatus;
  elapsedLabel?: string;
  progressOpen: boolean;
  labels: AgentChatProgressLabels;
  onToggleProgress: () => void;
}

export const ProgressChatHeader = (p: ProgressChatHeaderProps) => (
  <header
    data-slot="agent-chat-progress-header"
    className="flex h-11 shrink-0 items-center justify-between gap-2 px-5"
  >
    <div className="flex min-w-0 items-center gap-2">
      <h2 className="m-0 truncate text-[13px] font-medium text-foreground">{p.title}</h2>
      {p.elapsedLabel && (
        <span className="font-mono text-[11px] text-muted-foreground tabular-nums">
          {p.elapsedLabel}
        </span>
      )}
    </div>
    <div className="flex shrink-0 items-center gap-2">
      <span className={agentChatProgressRunBadgeVariants({ status: p.runStatus })}>
        {resolveRunStatusLabel(p.runStatus, p.labels)}
      </span>
      <button
        type="button"
        aria-label={p.progressOpen ? p.labels.closeProgressLabel : p.labels.openProgressLabel}
        aria-pressed={p.progressOpen}
        onClick={p.onToggleProgress}
        className={progressIconButtonClass}
      >
        <PanelRight className="size-4" aria-hidden="true" />
      </button>
    </div>
  </header>
);

export interface ProgressRightPanelProps {
  model: AgentChatProgressData;
  runStatus: AgentChatProgressRunStatus;
  selectedStepId: string;
  selectedArtifactId: string;
  selectedContextId: string;
  panelAriaLabel: string;
  labels: AgentChatProgressLabels;
  formatValue?: (value: number) => string;
  onSelectStep: (stepId: string) => void;
  onSelectArtifact: (artifactId: string) => void;
  onOpenArtifactLink?: (artifactId: string, href: string) => void;
  onSelectContextSource: (sourceId: string) => void;
  onClose: () => void;
}

const ProgressRightPanelHeader = ({
  labels,
  onClose,
}: {
  labels: AgentChatProgressLabels;
  onClose: () => void;
}) => (
  <div className="flex h-11 shrink-0 items-center justify-between gap-2 px-4">
    <span className="flex items-center gap-1 text-[12px] font-semibold text-foreground">
      <span>{labels.progressHeading}</span>
      <ChevronDown className="size-3 text-muted-foreground" aria-hidden="true" />
    </span>
    <button
      type="button"
      aria-label={labels.closeProgressLabel}
      onClick={onClose}
      className={progressIconButtonClass}
    >
      <X className="size-3.5" aria-hidden="true" />
    </button>
  </div>
);

export const ProgressRightPanel = (p: ProgressRightPanelProps) => (
  <aside
    aria-label={p.panelAriaLabel}
    data-slot="agent-chat-progress-panel"
    className="box-border hidden w-[308px] shrink-0 flex-col overflow-hidden border-l border-border/70 bg-card @[820px]:flex"
  >
    <ProgressRightPanelHeader labels={p.labels} onClose={p.onClose} />
    <div
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
      tabIndex={0}
      className={cn(progressScrollAreaClass, "space-y-5 px-4 pt-1 pb-4")}
    >
      <div className="space-y-2.5">
        <ProgressSummaryBar
          steps={p.model.steps ?? []}
          runStatus={p.runStatus}
          labels={p.labels}
          formatValue={p.formatValue}
        />
        <ProgressStepChecklist
          steps={p.model.steps ?? []}
          selectedStepId={p.selectedStepId}
          labels={p.labels}
          formatValue={p.formatValue}
          onSelectStep={p.onSelectStep}
        />
      </div>
      <ProgressArtifactList
        artifacts={p.model.artifacts ?? []}
        selectedArtifactId={p.selectedArtifactId}
        labels={p.labels}
        formatValue={p.formatValue}
        onSelectArtifact={p.onSelectArtifact}
        onOpenArtifactLink={p.onOpenArtifactLink}
      />
      <ProgressContextGroups
        sources={p.model.contextSources ?? []}
        selectedContextId={p.selectedContextId}
        labels={p.labels}
        onSelectContextSource={p.onSelectContextSource}
      />
    </div>
  </aside>
);
