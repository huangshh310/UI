import { Check, CircleDashed, LoaderCircle, FileText, ZoomIn } from "lucide-react";
import { cn } from "@matt-ui/utils";
import { motion, useReducedMotion } from "motion/react";
import { useEffect, useState, type RefObject } from "react";
import type {
  ResearchSection,
  ResearchSource,
  DeepResearchProgressProps,
} from "./deep-research-progress.types.js";
import { SourceLogo } from "./deep-research-progress.sources.js";
import {
  researchAction,
  researchGroup,
  researchHeading,
} from "./deep-research-progress.variants.js";
interface ReportProps {
  sections: readonly ResearchSection[];
  sources: readonly ResearchSource[];
  onDeeper?: DeepResearchProgressProps["onDeeper"];
  running: boolean;
  active?: string;
}
interface Line {
  key: string;
  d: string;
  source: string;
}
function measure(
  root: HTMLElement,
  sources: ReportProps["sources"],
  sections: ReportProps["sections"],
  active?: string,
) {
  const bounds = root.getBoundingClientRect();
  const lines: Line[] = [];
  const dest = root.querySelectorAll("[data-research-section]");
  root.querySelectorAll("[data-research-source]").forEach((el, i) => {
    const source = sources[i]!;
    if (active !== undefined ? source.id !== active : source.status !== "reading") return;
    const row = el.getBoundingClientRect();
    const box = el.parentElement!.getBoundingClientRect();
    const mid = row.y + row.height / 2;
    if (mid < box.top || mid > box.bottom) return;
    sections.forEach((section, j) => {
      if (!section.cites?.includes(source.id) && !source.sections?.includes(section.id)) return;
      const target = dest[j]!.getBoundingClientRect();
      const x = row.right - bounds.x;
      const y = mid - bounds.y;
      const x2 = target.left - bounds.x;
      const y2 = target.top + target.height / 2 - bounds.y;
      const middle = (x + x2) / 2;
      lines.push({
        key: i + "-" + j,
        d: `M ${x} ${y} C ${middle} ${y} ${middle} ${y2} ${x2} ${y2}`,
        source: source.id,
      });
    });
  });
  return lines;
}
export function ResearchLines({
  root,
  sections,
  sources,
  active,
  running,
}: ReportProps & { root: RefObject<HTMLDivElement | null> }) {
  const reduced = useReducedMotion();
  const lines = useResearchLines(root, sources, sections, active);
  return (
    <svg
      aria-hidden
      className="pointer-events-none absolute inset-0 hidden size-full @min-[620px]/research:block"
    >
      {lines.map((line) => {
        const strong = active === line.source;
        return (
          <g key={line.key} className="text-trail">
            <path
              d={line.d}
              stroke="currentColor"
              fill="none"
              strokeOpacity={strong ? 0.65 : 0.35}
              strokeWidth={1.25}
            />
            {running && !reduced && (
              <motion.path
                d={line.d}
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                strokeDasharray="6 80"
                animate={{ strokeDashoffset: [86, 0] }}
                transition={{ repeat: Infinity, duration: 1.4, ease: "linear" }}
              />
            )}
          </g>
        );
      })}
    </svg>
  );
}
function Citations({ items }: { items: ResearchSource[] }) {
  if (!items.length) return null;
  return (
    <span className="flex shrink-0 items-center -space-x-1">
      <span className="sr-only">{items.length} citations</span>
      {items.slice(0, 3).map((source) => (
        <SourceLogo source={source} small key={source.id} />
      ))}
      {items.length > 3 && (
        <span className="pl-2 text-[11.5px] text-muted-foreground">+{items.length - 3}</span>
      )}
    </span>
  );
}
export function Report({ sections, sources, onDeeper, running, active }: ReportProps) {
  const map = new Map(sources.map((s) => [s.id, s]));
  const linked = active === undefined ? undefined : map.get(active)?.sections;
  const citations = (section: ResearchSection) =>
    section.cites?.flatMap((id) => map.get(id) ?? []) ?? [];
  return (
    <div className={researchGroup}>
      <div className={researchHeading}>
        <FileText size={13} aria-hidden />
        Report
      </div>
      <div className="grid gap-1.5">
        {sections.map((section, i) => {
          const selected =
            active !== undefined &&
            (section.cites?.includes(active) || linked?.includes(section.id));
          const cited = citations(section);
          const highlight = selected || (running && section.status === "writing");
          return (
            <div
              key={section.id}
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
                  index={i}
                  section={section}
                  cited={cited}
                  deeper={running ? onDeeper : undefined}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function useResearchLines(
  root: RefObject<HTMLDivElement | null>,
  sources: ReportProps["sources"],
  sections: ReportProps["sections"],
  active?: string,
) {
  const [lines, setLines] = useState<Line[]>([]);

  useEffect(() => {
    const node = root.current;
    if (!node || typeof ResizeObserver === "undefined") return;
    let frame = 0;
    const refresh = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        if (node.clientWidth >= 592) setLines(measure(node, sources, sections, active));
      });
    };
    const observer = new ResizeObserver(refresh);
    observer.observe(node);
    node.querySelectorAll("[data-research-section]").forEach((el) => observer.observe(el));
    node.addEventListener("scroll", refresh, true);
    refresh();
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      node.removeEventListener("scroll", refresh, true);
    };
  }, [root, sources, sections, active]);
  return lines;
}
function SectionContent({
  section,
  cited,
  index,
  deeper,
}: {
  section: ResearchSection;
  cited: ResearchSource[];
  index: number;
  deeper: ReportProps["onDeeper"];
}) {
  return (
    <>
      <div className="flex h-5 items-center gap-1.5">
        <span className="truncate text-[13px] leading-5 font-medium" title={section.title}>
          <span className="mr-1.5 text-muted-foreground">{index + 1}</span>
          {section.title}
        </span>
        {section.deeper && (
          <span className="shrink-0 rounded-sm bg-trail/5 px-1 text-trail-strong">Deeper</span>
        )}
        {deeper && section.status !== "done" && !section.deeper && (
          <button
            type="button"
            aria-label={`Dig deeper: ${section.title}`}
            title="Dig deeper"
            onClick={() => deeper(section.id)}
            className={cn(
              researchAction,
              "-mr-0.5 ml-auto size-[22px] p-0 text-muted-foreground shadow-none ring-0 after:absolute after:inset-y-0 after:right-0 after:w-9 hover:text-foreground @min-[620px]/research:opacity-0 @min-[620px]/research:group-hover/section:opacity-100 @min-[620px]/research:focus:opacity-100 pointer-coarse:opacity-100",
            )}
          >
            <ZoomIn aria-hidden size={14} />
          </button>
        )}
        {section.words !== undefined && (
          <span className="ml-auto shrink-0 text-muted-foreground">{section.words} words</span>
        )}
      </div>
      <div className="mt-px flex h-5 items-center gap-2.5 leading-[18px] text-muted-foreground">
        <span className="min-w-0 flex-1 truncate">
          {section.summary ?? (section.status === "writing" ? "Writing…" : "Waiting for sources")}
        </span>
        <Citations items={cited} />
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
