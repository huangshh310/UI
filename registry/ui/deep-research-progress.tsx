// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

import { cn } from "@/lib/utils";
import {
  BookOpen,
  Check,
  CircleDashed,
  FileText,
  Globe,
  LoaderCircle,
  Minus,
  Quote,
  Sparkles,
  Square,
} from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import {
  type ComponentProps,
  type KeyboardEvent,
  type ReactNode,
  type RefObject,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";

export const deepResearchProgressVariants =
  "@container/research relative mx-auto box-border w-full max-w-[756px] min-w-0 rounded-xl bg-card font-sans text-xs leading-4 text-card-foreground shadow-sm ring-1 ring-border/40 [&_*]:box-border";
export const researchAction =
  "m-0 inline-flex shrink-0 cursor-pointer appearance-none items-center justify-center gap-1 rounded-md border-0 bg-card px-2 py-1 font-sans text-xs text-inherit shadow-sm ring-1 ring-border outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring";
export const researchGroup = "min-w-0 rounded-lg p-1.5";
export interface ResearchSource {
  id: string;
  title: string;
  domain: string;
  logo?: ReactNode;
  full?: boolean;
  color?: string;
  status: "queued" | "reading" | "read" | "skipped";
  quote?: string;
  mark?: string;
  sections?: readonly string[];
}
export interface ResearchSection {
  id: string;
  title: string;
  status: "queued" | "writing" | "done";
  summary?: string;
  words?: number;
  cites?: readonly string[];
  deeper?: boolean;
}
export interface DeepResearchProgressProps extends Omit<ComponentProps<"div">, "children"> {
  question: string;
  sources: readonly ResearchSource[];
  sections: readonly ResearchSection[];
  agent?: { id: string; name: string; icon?: ReactNode; model?: string; logo?: ReactNode };
  elapsed?: number;
  status?: "running" | "done" | "stopped";
  onStop?: () => void;
  onDeeper?: (id: string) => void;
  onOpen?: () => void;
  rows?: number;
}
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
function ResearchLines({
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
function Report({ sections, sources, onDeeper, running, active }: ReportProps) {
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
function SourceLogo({ source }: { source: ResearchSource }) {
  return (
    <span
      aria-hidden
      className={cn(
        "grid size-5 shrink-0 place-items-center overflow-hidden rounded-md bg-card text-[11px] font-semibold uppercase shadow-sm ring-1 ring-border [&_svg]:size-3.5",
        source.full && "[&_svg]:size-full",
        !source.logo && source.color && "text-background",
      )}
      style={{ backgroundColor: source.logo ? undefined : source.color }}
    >
      {source.logo ?? (
        <span data-initial={source.domain.at(0)} className="before:content-[attr(data-initial)]" />
      )}
    </span>
  );
}
interface SourcesProps {
  sources: readonly ResearchSource[];
  sections: readonly ResearchSection[];
  rows: number;
  running: boolean;
  highlight: (id?: string) => void;
  active?: string;
}
interface NoteProps {
  source: ResearchSource;
  id: string;
  sections: SourcesProps["sections"];
  offset: number;
}
function SourceNote({ source, id, sections, offset }: NoteProps) {
  const { quote = "", mark } = source;
  const index = mark ? quote.indexOf(mark) : -1;
  const related = sections.filter(
    (section) => section.cites?.includes(source.id) || source.sections?.includes(section.id),
  );
  return (
    <div
      role="tooltip"
      id={id}
      className="absolute right-1 left-1 z-(--ui-z-popover) rounded-lg bg-popover p-3 text-popover-foreground shadow-lg ring-1 ring-border"
      style={{ top: offset }}
    >
      <div className="flex items-center gap-2">
        <SourceLogo source={source} />
        <span className="min-w-0 font-medium break-words">{source.title}</span>
      </div>
      <div className="mt-1 text-muted-foreground">
        {source.domain} · {source.status}
      </div>
      {quote && (
        <div className="mt-2 rounded-md bg-muted/60 p-2 break-words">
          {index < 0 || !mark ? (
            quote
          ) : (
            <>
              {quote.slice(0, index)}
              <mark className="rounded-sm bg-warning/15 text-inherit">{mark}</mark>
              {quote.slice(index + mark.length)}
            </>
          )}
        </div>
      )}
      {!!related.length && (
        <div className="mt-2 text-muted-foreground">
          Cited in {related.map((s) => s.title).join(", ")}
        </div>
      )}
    </div>
  );
}
function SourceLine({ source, running }: { source: ResearchSource; running: boolean }) {
  return (
    <>
      <SourceLogo source={source} />
      <span className="min-w-0 flex-1">
        <span className="block truncate font-medium">{source.title}</span>
        <span className="block truncate text-muted-foreground">{source.domain}</span>
      </span>
      {source.status === "read" && (
        <Check aria-hidden size={13} className="shrink-0 text-muted-foreground" />
      )}
      {source.status === "skipped" && <Minus aria-hidden size={13} />}
      {source.status === "reading" && (
        <LoaderCircle
          aria-hidden
          size={13}
          className={cn("shrink-0 text-trail-strong", running && "motion-safe:animate-spin")}
        />
      )}
    </>
  );
}
function useSourceSelection({ highlight, sources, active }: SourcesProps) {
  const [pin, setPin] = useState<string>();
  const [cursor, setCursor] = useState(0);
  const [offset, place] = useState(0);
  function show(el: HTMLElement, id: string) {
    const box = el.parentElement!.getBoundingClientRect();
    const row = el.getBoundingClientRect();
    place(Math.max(8, Math.min(box.height - 116, row.bottom - box.top + 8)));
    highlight(id);
  }
  function close() {
    setPin(undefined);
    highlight();
  }
  function toggle(el: HTMLElement, id: string) {
    if (pin === id) {
      close();
      return;
    }
    setPin(id);
    show(el, id);
  }
  function move(e: KeyboardEvent<HTMLDivElement>) {
    if (e.key === "Escape") {
      close();
      return;
    }
    const target = sourceKeys(cursor, sources.length - 1);
    if (!Object.hasOwn(target, e.key)) return;
    e.preventDefault();
    setPin(undefined);
    const el = e.currentTarget.children[target[e.key]!] as HTMLElement;
    el.scrollIntoView?.({ block: "nearest" });
    el.focus();
    show(el, sources[target[e.key]!]!.id);
  }
  return {
    cursor,
    setCursor,
    pin,
    offset,
    show,
    close,
    toggle,
    move,
    source: sources.find((s) => s.id === active),
  };
}
function SourceList(props: SourcesProps) {
  const { rows, sources, sections, running, active, highlight } = props;
  const { cursor, setCursor, pin, offset, show, close, toggle, move, source } =
    useSourceSelection(props);
  const id = useId();
  const optionEvents = bindSources(setCursor, show, pin, toggle);

  return (
    <div
      className={cn(researchGroup, "relative flex flex-col")}
      style={{ minHeight: Math.min(rows, sources.length) * 36 + 44 }}
    >
      <div className="flex justify-between px-2 py-1.5 text-muted-foreground">
        Sources{running && <span className="text-trail-strong">Reading</span>}
      </div>
      <div className="relative min-h-0 flex-1">
        <div
          {...{ role: "listbox", "aria-label": "Sources", onKeyDown: move }}
          onBlur={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget)) close();
          }}
          onMouseLeave={() => highlight(pin)}
          className="absolute inset-0 overflow-y-auto rounded-md outline-none [scrollbar-width:thin] focus-visible:ring-2 focus-visible:ring-ring"
        >
          {sources.map((s, i) => (
            <button
              key={s.id}
              type="button"
              data-research-source={s.id}
              {...{ role: "option", "aria-selected": pin === s.id }}
              aria-describedby={s.id === active ? id : undefined}
              tabIndex={i === Math.min(cursor, sources.length - 1) ? 0 : -1}
              {...optionEvents(s, i)}
              className={cn(
                "m-0 flex h-9 w-full cursor-pointer appearance-none items-center gap-2 rounded-md border-0 bg-transparent px-2 py-1 text-left font-[inherit] text-inherit outline-none hover:bg-card focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset",
                s.id === active && "bg-card shadow-sm",
              )}
            >
              <SourceLine source={s} running={running} />
              <span className="sr-only">{s.status}</span>
            </button>
          ))}
        </div>
        {!sources.length && <div className="px-2 text-muted-foreground">No sources</div>}
        {source && <SourceNote source={source} id={id} sections={sections} offset={offset} />}
      </div>
    </div>
  );
}

function sourceKeys(cursor: number, end: number) {
  const target: Record<string, number> = {
    Home: 0,
    End: end,
    ArrowUp: Math.max(0, cursor - 1),
    ArrowDown: Math.min(end, cursor + 1),
  };
  return target;
}

function bindSources(
  setCursor: (i: number) => void,
  show: (el: HTMLElement, id: string) => void,
  pin: string | undefined,
  toggle: (el: HTMLElement, id: string) => void,
) {
  return (s: ResearchSource, i: number) => ({
    onFocus: (e: React.FocusEvent<HTMLButtonElement>) => {
      setCursor(i);
      show(e.currentTarget, s.id);
    },
    onMouseEnter: (e: React.MouseEvent<HTMLButtonElement>) => {
      if (!pin) show(e.currentTarget, s.id);
    },
    onClick: (e: React.MouseEvent<HTMLButtonElement>) => toggle(e.currentTarget, s.id),
  });
}
function ResearchHeader({
  agent,
  elapsed,
  status,
  onStop,
}: Pick<DeepResearchProgressProps, "agent" | "elapsed" | "status" | "onStop">) {
  const seconds = elapsed ?? 0;
  const clock = Math.floor(seconds / 60) + ":" + String(Math.floor(seconds % 60)).padStart(2, "0");
  return (
    <div className="flex flex-wrap items-center gap-2 px-4 py-3">
      <ResearchMark agent={agent} />
      <span className="truncate text-[13px] font-medium">{agent?.name ?? "Research agent"}</span>
      {agent?.model && (
        <span className="hidden items-center gap-1 rounded-md bg-muted px-2 py-1 text-muted-foreground @min-[460px]/research:flex">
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
      icon: FileText,
      name: "Words",
      value: sections.reduce((n, s) => n + (s.words ?? 0), 0).toLocaleString("en-US"),
    },
  ];
  return (
    <div className="mt-2 flex flex-wrap items-center gap-3 border-0 border-t border-solid border-border/60 px-4 py-4 tabular-nums">
      {metrics.map(({ icon: Icon, name, value }) => (
        <span key={name} className="inline-flex items-center gap-1.5">
          <Icon size={13} className="text-muted-foreground" aria-hidden />
          <span className="sr-only text-muted-foreground @min-[500px]/research:not-sr-only">
            {name}
          </span>
          {value}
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
      <div className="px-3">
        <div
          ref={root}
          className="relative grid min-w-0 gap-3 @min-[620px]/research:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)] @min-[620px]/research:gap-6"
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
  return agent?.icon ?? <Sparkles aria-hidden size={15} className="shrink-0 text-trail-strong" />;
}
