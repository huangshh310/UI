"use client";

/**
 * AgentChatProgressScreen 右侧进度面板壳体部件。
 */
import { cn } from "@matt-ui/utils";
import { Activity, X } from "lucide-react";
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
  progressIconButtonClass,
  progressScrollAreaClass,
} from "./agent-chat-progress-screen.variants.js";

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
  <div className="flex h-12 shrink-0 items-center justify-between gap-2 border-b border-border px-3.5">
    <span className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
      <Activity className="size-3.5 text-info" aria-hidden="true" />
      <span>{labels.progressHeading}</span>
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
    className="box-border hidden w-88 shrink-0 flex-col overflow-hidden border-l border-border bg-background/50 @[820px]:flex"
  >
    <ProgressRightPanelHeader labels={p.labels} onClose={p.onClose} />
    <div
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
      tabIndex={0}
      className={cn(progressScrollAreaClass, "space-y-4 p-3")}
    >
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
