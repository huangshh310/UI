"use client";

/**
 * AgentReleasesScreen 底部：当前版本与基线版本的行级 Prompt Diff 差异对照视图。
 */
import { FileDiff } from "lucide-react";
import { useState } from "react";
import {
  countPromptDiffChanges,
  filterPromptDiffLines,
  formatReleaseNumber,
} from "./agent-releases-screen.a-model.js";
import type {
  AgentReleaseDiffFilter,
  AgentReleasePromptDiffLine,
  AgentReleaseRecord,
  AgentReleasesLabels,
} from "./agent-releases-screen.types.js";
import {
  agentReleasesDiffRowVariants,
  agentReleasesFilterChipVariants,
} from "./agent-releases-screen.variants.js";

const diffLineSign = (type: AgentReleasePromptDiffLine["type"]): string => {
  if (type === "added") return "+";
  if (type === "removed") return "-";
  return " ";
};

const ReleaseDiffFilterBar = ({
  filter,
  labels,
  onChange,
}: {
  filter: AgentReleaseDiffFilter;
  labels: AgentReleasesLabels;
  onChange: (next: AgentReleaseDiffFilter) => void;
}) => (
  <fieldset className="m-0 flex items-center gap-1 border-0 p-0">
    <legend className="sr-only">{labels.diffFilterLegend}</legend>
    <button
      type="button"
      aria-pressed={filter === "all"}
      onClick={() => onChange("all")}
      className={agentReleasesFilterChipVariants({ active: filter === "all" })}
    >
      {labels.diffFilterAll}
    </button>
    <button
      type="button"
      aria-pressed={filter === "changes"}
      onClick={() => onChange("changes")}
      className={agentReleasesFilterChipVariants({ active: filter === "changes" })}
    >
      {labels.diffFilterChanges}
    </button>
  </fieldset>
);

const ReleaseDiffTable = ({
  lines,
  emptyHint,
}: {
  lines: readonly AgentReleasePromptDiffLine[];
  emptyHint: string;
}) => {
  if (lines.length === 0) {
    return (
      <p className="m-0 rounded-xl border border-dashed border-border/60 bg-card px-4 py-6 text-center text-xs text-muted-foreground">
        {emptyHint}
      </p>
    );
  }
  return (
    <div
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
      tabIndex={0}
      data-slot="agent-releases-diff-lines"
      className="overflow-x-auto rounded-xl border-0 bg-card shadow-[0_0_0_0.5px_var(--ui-border)] outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
    >
      {lines.map((line) => (
        <div
          key={line.id}
          data-slot="agent-releases-diff-row"
          data-diff-type={line.type}
          className={agentReleasesDiffRowVariants({ type: line.type })}
        >
          <span className="select-none text-right text-muted-foreground">
            {line.lineNumberBaseline ?? ""}
          </span>
          <span className="select-none text-right text-muted-foreground">
            {line.lineNumberCandidate ?? ""}
          </span>
          <span className="select-none text-center font-semibold">{diffLineSign(line.type)}</span>
          <span className="whitespace-pre-wrap break-words">{line.content}</span>
        </div>
      ))}
    </div>
  );
};

export interface ReleasesPromptDiffSectionProps {
  regionLabel: string;
  release: AgentReleaseRecord;
  labels: AgentReleasesLabels;
  formatValue?: (value: number) => string;
}

export const ReleasesPromptDiffSection = ({
  regionLabel,
  release,
  labels,
  formatValue,
}: ReleasesPromptDiffSectionProps) => {
  const [diffFilter, setDiffFilter] = useState<AgentReleaseDiffFilter>("all");
  const stats = countPromptDiffChanges(release.promptDiff);
  const visibleLines = filterPromptDiffLines(release.promptDiff, diffFilter);

  return (
    <section
      aria-label={regionLabel}
      data-slot="agent-releases-diff"
      className="flex flex-col gap-3 rounded-xl border-0 bg-card p-4 shadow-[0_0_0_0.5px_var(--ui-border)]"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <FileDiff className="size-3.5 text-muted-foreground" aria-hidden="true" />
          <h2 className="m-0 text-xs font-semibold text-foreground">{labels.diffHeading}</h2>
          <span className="rounded-[5px] bg-secondary/75 px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground tabular-nums">
            {release.baselineVersion} → {release.version}
          </span>
          <span className="rounded-[5px] bg-secondary/75 px-1.5 py-0.5 font-mono text-[10px] font-medium text-foreground tabular-nums">
            {labels.diffSummary(
              formatReleaseNumber(stats.added, formatValue),
              formatReleaseNumber(stats.removed, formatValue),
            )}
          </span>
        </div>
        <ReleaseDiffFilterBar filter={diffFilter} labels={labels} onChange={setDiffFilter} />
      </div>
      <ReleaseDiffTable lines={visibleLines} emptyHint={labels.emptyDiffHint} />
    </section>
  );
};
