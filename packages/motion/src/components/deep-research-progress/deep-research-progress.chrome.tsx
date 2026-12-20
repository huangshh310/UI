import type { DataStatus } from "@matt-ui/ui/data-state";
import { AlignLeft, BookOpen, Globe, Library, Quote, Square } from "lucide-react";
import type { ReactNode } from "react";
import type {
  DeepResearchPhase,
  DeepResearchProgressLabels,
  ResearchAgent,
  ResearchSection,
  ResearchSource,
} from "./deep-research-progress.types.js";
import { researchAction } from "./deep-research-progress.variants.js";

function phaseText(
  phase: DeepResearchPhase,
  elapsed: number,
  labels: DeepResearchProgressLabels,
  formatDuration: (seconds: number) => string,
) {
  if (phase === "running") return formatDuration(elapsed);
  return phase === "done" ? labels.ready : labels.stopped;
}

function AgentModelBadge({ agent }: { agent?: ResearchAgent }) {
  if (!agent?.model) return null;
  return (
    <span className="hidden h-[22px] min-w-0 items-center gap-[5px] rounded-md bg-foreground/5 px-1.5 text-muted-foreground @min-[460px]/research:flex [&_svg]:size-3">
      {agent.logo}
      {agent.model}
    </span>
  );
}

export function ResearchHeader({
  title,
  agent,
  elapsed,
  phase,
  dataStatus,
  labels,
  formatDuration,
  onStop,
}: {
  title?: ReactNode;
  agent?: ResearchAgent;
  elapsed: number;
  phase: DeepResearchPhase;
  dataStatus: DataStatus;
  labels: DeepResearchProgressLabels;
  formatDuration: (seconds: number) => string;
  onStop?: () => void;
}) {
  const ready = dataStatus === "success";
  const showStop = ready && phase === "running" && Boolean(onStop);
  const heading = title ?? agent?.name ?? labels.defaultAgentName;
  return (
    <div
      data-slot="deep-research-header"
      className="flex items-center gap-2 px-3.5 pt-3.5 @min-[620px]/research:pl-[18px]"
    >
      {agent?.icon ?? <Library aria-hidden size={16} className="shrink-0 text-trail-strong" />}
      <span className="truncate text-[13px] font-medium">{heading}</span>
      <AgentModelBadge agent={agent} />
      {ready && (
        <span className="ml-auto text-muted-foreground tabular-nums">
          {phaseText(phase, elapsed, labels, formatDuration)}
        </span>
      )}
      {showStop && (
        <button type="button" className={researchAction} onClick={onStop}>
          <Square size={9} fill="currentColor" aria-hidden />
          {labels.stop}
        </button>
      )}
    </div>
  );
}

function buildMetrics(
  sources: readonly ResearchSource[],
  sections: readonly ResearchSection[],
  labels: DeepResearchProgressLabels,
  formatValue: (value: number) => string,
) {
  const readCount = sources.filter((s) => s.status === "read").length;
  const citationCount = sections.reduce((n, s) => n + (s.cites?.length ?? 0), 0);
  const wordCount = sections.reduce((n, s) => n + (s.words ?? 0), 0);
  return [
    { icon: Globe, name: labels.sourcesMetric, value: `${readCount} / ${sources.length}` },
    { icon: Quote, name: labels.citationsMetric, value: formatValue(citationCount) },
    { icon: AlignLeft, name: labels.wordsMetric, value: formatValue(wordCount) },
  ];
}

export function ResearchFooter({
  sections,
  sources,
  phase,
  labels,
  formatValue,
  onOpen,
}: {
  sections: readonly ResearchSection[];
  sources: readonly ResearchSource[];
  phase: DeepResearchPhase;
  labels: DeepResearchProgressLabels;
  formatValue: (value: number) => string;
  onOpen?: () => void;
}) {
  const done = sections.filter((s) => s.status === "done").length;
  const metrics = buildMetrics(sources, sections, labels, formatValue);
  return (
    <div
      data-slot="deep-research-footer"
      className="flex min-h-[52px] flex-wrap items-center gap-3 border-0 border-t border-solid border-border px-3.5 py-2 tabular-nums @min-[620px]/research:gap-[18px] @min-[620px]/research:pl-[18px]"
    >
      {metrics.map(({ icon: Icon, name, value }) => (
        <span key={name} className="inline-flex items-center gap-1.5">
          <Icon size={13} className="text-muted-foreground" aria-hidden />
          <span className="sr-only text-muted-foreground @min-[500px]/research:not-sr-only">
            {name}
          </span>
          <span className="font-medium">{value}</span>
        </span>
      ))}
      <div className="ml-auto">
        {phase === "done" && onOpen ? (
          <button type="button" className={researchAction} onClick={onOpen}>
            <BookOpen size={13} aria-hidden />
            {labels.openReport}
          </button>
        ) : (
          <SectionCount done={done} total={sections.length} unit={labels.sectionsUnit} />
        )}
      </div>
    </div>
  );
}

function SectionCount({ done, total, unit }: { done: number; total: number; unit: string }) {
  return (
    <span className="flex items-center gap-1.5">
      <svg
        aria-hidden
        width="18"
        height="18"
        viewBox="0 0 18 18"
        className="-rotate-90"
        fill="none"
        strokeWidth={2.5}
      >
        <circle cx={9} cy={9} r={7} className="stroke-border" />
        <circle
          cx={9}
          cy={9}
          r={7}
          className="stroke-trail"
          pathLength={1}
          strokeDasharray={`${done / Math.max(1, total)} 1`}
        />
      </svg>
      {done}/{total}
      <span className="hidden text-muted-foreground @min-[500px]/research:inline">{unit}</span>
    </span>
  );
}

export function ResearchStatus({
  phase,
  sections,
  sources,
  labels,
}: {
  phase: DeepResearchPhase;
  sections: readonly ResearchSection[];
  sources: readonly ResearchSource[];
  labels: DeepResearchProgressLabels;
}) {
  const reading = sources.find((s) => s.status === "reading");
  const writing = sections.find((s) => s.status === "writing");
  const runningText = [
    reading && labels.readingAnnouncement(reading.title),
    writing && labels.writingAnnouncement(writing.title),
  ]
    .filter(Boolean)
    .join("。");
  return (
    <output className="sr-only">
      {phase === "running"
        ? runningText
        : phase === "done"
          ? labels.reportReady
          : labels.researchStopped}
    </output>
  );
}
