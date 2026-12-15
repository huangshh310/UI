"use client";
import { cn } from "@matt-ui/utils";
import { BookOpen, AlignLeft, Globe, Quote, Square, Library } from "lucide-react";
import { useId, useRef, useState } from "react";
import type { DeepResearchProgressProps } from "./deep-research-progress.types.js";
import { SourceList } from "./deep-research-progress.sources.js";
import { ResearchLines, Report } from "./deep-research-progress.report.js";
import { researchAction, deepResearchProgressVariants } from "./deep-research-progress.variants.js";
function ResearchHeader({
  agent,
  elapsed,
  status,
  onStop,
}: Pick<DeepResearchProgressProps, "agent" | "elapsed" | "status" | "onStop">) {
  const seconds = elapsed ?? 0;
  const clock = Math.floor(seconds / 60) + ":" + String(Math.floor(seconds % 60)).padStart(2, "0");
  return (
    <div className="flex items-center gap-2 px-3.5 pt-3.5 @min-[620px]/research:pl-[18px]">
      <ResearchMark agent={agent} />
      <span className="truncate text-[13px] font-medium">{agent?.name ?? "Research agent"}</span>
      {agent?.model && (
        <span className="hidden h-[22px] min-w-0 items-center gap-[5px] rounded-md bg-foreground/5 px-1.5 text-muted-foreground @min-[460px]/research:flex [&_svg]:size-3">
          {agent.logo}
          {agent.model}
        </span>
      )}
      <span className="ml-auto text-muted-foreground tabular-nums">
        {status === "running" ? clock : status === "done" ? "Ready" : "Stopped"}
      </span>
      {status === "running" && onStop && (
        <button type="button" className={researchAction} onClick={onStop}>
          <Square size={9} fill="currentColor" aria-hidden />
          Stop
        </button>
      )}
    </div>
  );
}
function ResearchFooter({
  sections,
  sources,
  status,
  onOpen,
}: Pick<DeepResearchProgressProps, "sources" | "sections" | "status" | "onOpen">) {
  const done = sections.filter((s) => s.status === "done").length;
  const metrics = [
    {
      icon: Globe,
      name: "Sources",
      value: sources.filter((s) => s.status === "read").length + " / " + sources.length,
    },
    {
      icon: Quote,
      name: "Citations",
      value: sections.reduce((n, s) => n + (s.cites?.length ?? 0), 0),
    },
    {
      icon: AlignLeft,
      name: "Words",
      value: sections.reduce((n, s) => n + (s.words ?? 0), 0).toLocaleString("en-US"),
    },
  ];
  return (
    <div className="flex min-h-[52px] flex-wrap items-center gap-3 border-0 border-t border-solid border-border px-3.5 py-2 tabular-nums @min-[620px]/research:gap-[18px] @min-[620px]/research:pl-[18px]">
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
        {status === "done" && onOpen ? (
          <button type="button" className={researchAction} onClick={onOpen}>
            <BookOpen size={13} aria-hidden />
            Open report
          </button>
        ) : (
          <SectionCount done={done} total={sections.length} />
        )}
      </div>
    </div>
  );
}
export function DeepResearchProgress({
  question,
  sources,
  sections,
  status = "running",
  elapsed = 0,
  agent,
  onStop,
  onOpen,
  onDeeper,
  rows = 4,
  className,
  ...props
}: DeepResearchProgressProps) {
  const uid = useId();
  const root = useRef<HTMLDivElement>(null);
  const [active, highlight] = useState<string>();
  const running = status === "running";
  const shared = { sources, sections, running, active };
  return (
    <div
      {...props}
      data-slot="deep-research-progress"
      {...{ role: "region", "aria-label": "Deep research: " + question + " " + uid }}
      className={cn(deepResearchProgressVariants, className)}
    >
      <ResearchHeader agent={agent} elapsed={elapsed} status={status} onStop={onStop} />
      <div className="px-2.5 pt-3 pb-3.5 @min-[620px]/research:px-3.5">
        <div
          ref={root}
          className="relative grid min-w-0 grid-cols-[minmax(0,1fr)] gap-3.5 @min-[620px]/research:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)] @min-[620px]/research:gap-9"
        >
          <SourceList {...shared} highlight={highlight} rows={rows} />
          <Report {...shared} onDeeper={onDeeper} />
          <ResearchLines {...shared} root={root} />
        </div>
      </div>
      <ResearchFooter sections={sections} sources={sources} status={status} onOpen={onOpen} />
      <ResearchStatus status={status} sections={sections} sources={sources} />
    </div>
  );
}

function SectionCount({ done, total }: { done: number; total: number }) {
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
          strokeDasharray={done / Math.max(1, total) + " 1"}
        />
      </svg>
      {done}/{total}
      <span className="hidden text-muted-foreground @min-[500px]/research:inline">sections</span>
    </span>
  );
}
function ResearchStatus({
  status,
  sections,
  sources,
}: Pick<DeepResearchProgressProps, "status" | "sections" | "sources">) {
  const running = status === "running";
  const reading = sources.find((s) => s.status === "reading");
  const writing = sections.find((s) => s.status === "writing");
  return (
    <output className="sr-only">
      {running
        ? [reading && "Reading " + reading.title, writing && "Writing " + writing.title]
            .filter(Boolean)
            .join(". ")
        : status === "done"
          ? "Report ready"
          : "Research stopped"}
    </output>
  );
}

function ResearchMark({ agent }: Pick<DeepResearchProgressProps, "agent">) {
  return agent?.icon ?? <Library aria-hidden size={16} className="shrink-0 text-trail-strong" />;
}
