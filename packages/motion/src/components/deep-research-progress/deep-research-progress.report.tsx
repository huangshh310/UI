import { Check, CircleDashed, LoaderCircle, FileText } from "lucide-react";
import { cn } from "@matt-ui/utils";
import { motion, useReducedMotion } from "motion/react";
import { useEffect, useState, type RefObject } from "react";
import type {
  ResearchSection,
  ResearchSource,
  DeepResearchProgressProps,
} from "./deep-research-progress.types.js";
import { SourceLogo } from "./deep-research-progress.sources.js";
import { researchAction, researchGroup } from "./deep-research-progress.variants.js";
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
  live: boolean;
}
function measure(
  root: HTMLElement,
  sources: ReportProps["sources"],
  sections: ReportProps["sections"],
) {
  const bounds = root.getBoundingClientRect();
  const lines: Line[] = [];
  const dest = root.querySelectorAll("[data-research-section]");
  root.querySelectorAll("[data-research-source]").forEach((el, i) => {
    const source = sources[i]!;
    const row = el.getBoundingClientRect();
    const box = el.parentElement!.getBoundingClientRect();
    const mid = row.y + row.height / 2;
    if (mid < box.top || mid > box.bottom) return;
    sections.forEach((section, j) => {
      if (
        !section.cites?.includes(source.id) &&
        !(source.status === "reading" && source.sections?.includes(section.id))
      )
        return;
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
        live: source.status === "reading",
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
  const lines = useResearchLines(root, sources, sections);
  return (
    <svg
      aria-hidden
      className="pointer-events-none absolute inset-0 hidden size-full @min-[620px]/research:block"
    >
      {lines.map((line) => {
        const strong = active ? line.source === active : line.live && running;
        return (
          <g key={line.key} className={strong ? "text-trail-strong" : "text-muted-foreground/25"}>
            <path d={line.d} stroke="currentColor" fill="none" strokeWidth={strong ? 1.5 : 1} />
            {strong && running && !reduced && (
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
    <span className="flex -space-x-1">
      <span className="sr-only">{items.length} citations</span>
      {items.slice(0, 3).map((source) => (
        <SourceLogo source={source} key={source.id} />
      ))}
      {items.length > 3 && (
        <span className="rounded-md bg-card px-1 py-0.5 text-muted-foreground">
          +{items.length - 3}
        </span>
      )}
    </span>
  );
}
export function Report({ sections, sources, onDeeper, running, active }: ReportProps) {
  const deeper = running ? onDeeper : undefined;
  const map = new Map(sources.map((s) => [s.id, s]));
  return (
    <div className={researchGroup}>
      <div className="flex items-center gap-1 px-2 py-1.5 text-muted-foreground">
        <FileText size={13} aria-hidden />
        Report
      </div>
      <div className="grid gap-1.5">
        {sections.map((section, i) => {
          const selected = active && section.cites?.includes(active);
          const cited = section.cites?.flatMap((id) => map.get(id) ?? []) ?? [];
          return (
            <div
              key={section.id}
              data-research-section={section.id}
              className={cn(
                "group/section relative flex min-h-[60px] min-w-0 items-start gap-2 rounded-md bg-card p-2 shadow-sm",
                (selected || section.status === "writing") &&
                  "ring-1 ring-trail/30 bg-trail/[0.025]",
              )}
            >
              <SectionMark status={section.status} running={running} />
              <div className="min-w-0 flex-1">
                <SectionContent index={i} section={section} cited={cited} />
                {deeper && section.status !== "done" && !section.deeper && (
                  <button
                    type="button"
                    onClick={() => deeper(section.id)}
                    className={cn(
                      researchAction,
                      "mt-1.5 @min-[620px]/research:absolute @min-[620px]/research:right-2 @min-[620px]/research:bottom-1 @min-[620px]/research:opacity-0 @min-[620px]/research:group-hover/section:opacity-100 @min-[620px]/research:focus:opacity-100",
                    )}
                    aria-label={"Dig deeper: " + section.title}
                  >
                    Dig deeper
                  </button>
                )}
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
) {
  const [lines, setLines] = useState<Line[]>([]);

  useEffect(() => {
    const node = root.current;
    if (!node || typeof ResizeObserver === "undefined") return;
    let frame = 0;
    const refresh = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        if (node.clientWidth >= 596) setLines(measure(node, sources, sections));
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
  }, [root, sources, sections]);
  return lines;
}
function SectionContent({
  section,
  cited,
  index,
}: {
  section: ResearchSection;
  cited: ResearchSource[];
  index: number;
}) {
  return (
    <>
      <div className="flex items-center gap-1.5">
        <span className="truncate text-[13px] leading-5 font-medium" title={section.title}>
          <span className="mr-1.5 text-muted-foreground">{index + 1}</span>
          {section.title}
        </span>
        {section.deeper && <span className="text-trail-strong">Deeper</span>}
        {section.words !== undefined && (
          <span className="ml-auto shrink-0 text-muted-foreground">{section.words} words</span>
        )}
      </div>
      <div className="mt-1 flex items-center gap-1.5 text-muted-foreground">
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
      size={15}
      aria-hidden
      className={cn(
        "mt-0.5 shrink-0 rounded-full text-muted-foreground",
        status === "done" && "bg-success/10 p-0.5 text-success",
        status === "writing" && "text-trail",
        running && status === "writing" && "motion-safe:animate-spin",
      )}
    />
  );
}
