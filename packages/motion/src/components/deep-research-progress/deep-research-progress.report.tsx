import { Check, CircleDashed, FileText, LoaderCircle, ZoomIn } from "lucide-react";
import { cn } from "@matt-ui/utils";
import type {
  DeepResearchProgressBaseProps,
  DeepResearchProgressLabels,
  ResearchSection,
  ResearchSource,
} from "./deep-research-progress.types.js";
import { SourceLogo } from "./deep-research-progress.note.js";
import {
  researchAction,
  researchGroup,
  researchHeading,
} from "./deep-research-progress.variants.js";

interface ReportProps {
  sections: readonly ResearchSection[];
  sources: readonly ResearchSource[];
  labels: DeepResearchProgressLabels;
  formatValue: (value: number) => string;
  onDeeper?: DeepResearchProgressBaseProps["onDeeper"];
  running: boolean;
  active: string | null;
}

function Citations({
  items,
  labels,
}: {
  items: ResearchSource[];
  labels: DeepResearchProgressLabels;
}) {
  if (!items.length) return null;
  return (
    <span className="flex shrink-0 items-center -space-x-1">
      <span className="sr-only">{labels.citationsCount(items.length)}</span>
      {items.slice(0, 3).map((source) => (
        <SourceLogo source={source} small key={source.id} />
      ))}
      {items.length > 3 && (
        <span className="pl-2 text-[11.5px] text-muted-foreground">+{items.length - 3}</span>
      )}
    </span>
  );
}

function SectionCard({
  section,
  index,
  cited,
  highlight,
  running,
  labels,
  formatValue,
  onDeeper,
}: {
  section: ResearchSection;
  index: number;
  cited: ResearchSource[];
  highlight: boolean;
  running: boolean;
  labels: DeepResearchProgressLabels;
  formatValue: (value: number) => string;
  onDeeper?: DeepResearchProgressBaseProps["onDeeper"];
}) {
  return (
    <div
      data-research-section={section.id}
      className={cn(
        "group/section relative flex min-h-[61px] min-w-0 items-start gap-2.5 rounded-xl bg-card p-2.5 pl-3 ring-1 ring-border/70 transition-colors duration-(--ui-duration-normal) motion-reduce:transition-none",
        section.status === "queued" ? "text-muted-foreground" : "shadow-xs",
        highlight && "bg-trail/[0.025] ring-trail/25 shadow-xs",
      )}
    >
      <SectionMark status={section.status} running={running} />
      <div className="min-w-0 flex-1">
        <SectionContent
          index={index}
          section={section}
          cited={cited}
          labels={labels}
          formatValue={formatValue}
          deeper={running ? onDeeper : undefined}
        />
      </div>
    </div>
  );
}

export function Report({
  sections,
  sources,
  labels,
  formatValue,
  onDeeper,
  running,
  active,
}: ReportProps) {
  const map = new Map(sources.map((s) => [s.id, s]));
  const linked = active === null ? undefined : map.get(active)?.sections;
  const citations = (section: ResearchSection) =>
    section.cites?.flatMap((id) => map.get(id) ?? []) ?? [];
  return (
    <div data-slot="deep-research-report" className={researchGroup}>
      <div className={researchHeading}>
        <FileText size={13} aria-hidden />
        {labels.reportHeading}
      </div>
      <div className="grid gap-1.5">
        {sections.map((section, i) => {
          const selected =
            active !== null && (section.cites?.includes(active) || linked?.includes(section.id));
          return (
            <SectionCard
              key={section.id}
              section={section}
              index={i}
              cited={citations(section)}
              highlight={selected || (running && section.status === "writing")}
              running={running}
              labels={labels}
              formatValue={formatValue}
              onDeeper={onDeeper}
            />
          );
        })}
      </div>
    </div>
  );
}

function DeeperButton({
  section,
  labels,
  deeper,
}: {
  section: ResearchSection;
  labels: DeepResearchProgressLabels;
  deeper: NonNullable<ReportProps["onDeeper"]>;
}) {
  return (
    <button
      type="button"
      aria-label={labels.digDeeper(section.title)}
      title={labels.digDeeperTitle}
      onClick={() => deeper(section.id)}
      className={cn(
        researchAction,
        "-mr-0.5 ml-auto size-[22px] p-0 text-muted-foreground shadow-none ring-0 after:absolute after:inset-y-0 after:right-0 after:w-9 hover:text-foreground @min-[620px]/research:opacity-0 @min-[620px]/research:group-hover/section:opacity-100 @min-[620px]/research:focus:opacity-100 pointer-coarse:opacity-100",
      )}
    >
      <ZoomIn aria-hidden size={14} />
    </button>
  );
}

function SectionContent({
  section,
  cited,
  index,
  labels,
  formatValue,
  deeper,
}: {
  section: ResearchSection;
  cited: ResearchSource[];
  index: number;
  labels: DeepResearchProgressLabels;
  formatValue: (value: number) => string;
  deeper: ReportProps["onDeeper"];
}) {
  const showDeeper = deeper && section.status !== "done" && !section.deeper;
  return (
    <>
      <div className="flex h-5 items-center gap-1.5">
        <span className="truncate text-[13px] leading-5 font-medium" title={section.title}>
          <span className="mr-1.5 text-muted-foreground">{index + 1}</span>
          {section.title}
        </span>
        {section.deeper && (
          <span className="shrink-0 rounded-sm bg-trail/5 px-1 text-trail-strong">
            {labels.deeperBadge}
          </span>
        )}
        {showDeeper && <DeeperButton section={section} labels={labels} deeper={deeper} />}
        {section.words !== undefined && (
          <span className="ml-auto shrink-0 text-muted-foreground">
            {labels.wordsCount(formatValue(section.words))}
          </span>
        )}
      </div>
      <div className="mt-px flex h-5 items-center gap-2.5 leading-[18px] text-muted-foreground">
        <span className="min-w-0 flex-1 truncate">
          {section.summary ??
            (section.status === "writing" ? labels.writingFallback : labels.waitingFallback)}
        </span>
        <Citations items={cited} labels={labels} />
      </div>
    </>
  );
}

function SectionMark({ status, running }: { status: ResearchSection["status"]; running: boolean }) {
  const Icon = status === "done" ? Check : status === "writing" ? LoaderCircle : CircleDashed;
  return (
    <Icon
      size={16}
      aria-hidden
      className={cn(
        "mt-0.5 shrink-0 rounded-full text-muted-foreground motion-reduce:animate-none",
        status === "queued" && "p-0.5 text-foreground/30",
        status === "done" && "bg-success/10 p-0.5 text-success",
        status === "writing" && "text-trail",
        running && status === "writing" && "motion-safe:animate-spin",
      )}
    />
  );
}
