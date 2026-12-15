// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

import { cn } from "@/lib/utils";
import {
  AlignLeft,
  BookOpen,
  Check,
  CircleDashed,
  FileText,
  Globe,
  Library,
  LoaderCircle,
  Minus,
  Quote,
  Square,
  ZoomIn,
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
  "@container/research relative mx-auto box-border w-full max-w-[756px] min-w-0 rounded-2xl bg-card font-sans text-xs leading-4 text-card-foreground shadow-sm ring-1 ring-border [&_*]:box-border";
export const researchAction =
  "m-0 inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center justify-center gap-2 rounded-lg border-0 bg-card px-2.5 font-sans text-[13px] leading-5 text-inherit shadow-xs ring-1 ring-border outline-none transition-colors duration-(--ui-duration-fast) hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring";
export const researchGroup = "min-w-0";
export const researchHeading =
  "mb-1 flex h-6 items-center gap-1.5 px-1.5 text-xs leading-5 text-muted-foreground";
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
function ResearchLines({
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
function Report({ sections, sources, onDeeper, running, active }: ReportProps) {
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
function SourceLogo({ source, small }: { source: ResearchSource; small?: boolean }) {
  return (
    <span
      aria-hidden
      className={cn(
        "grid size-6 shrink-0 place-items-center overflow-hidden rounded-md bg-card text-[11px] font-semibold uppercase shadow-xs ring-1 ring-border [&_svg]:size-3.5",
        small && "size-[18px] [&_svg]:size-3",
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
      className="pointer-events-none absolute -inset-x-1.5 z-(--ui-z-popover) rounded-xl bg-popover p-3 leading-[18px] text-popover-foreground shadow-lg ring-1 ring-border"
      style={offset < 0 ? { bottom: -offset } : { top: offset }}
    >
      <div className="flex items-center gap-2">
        <SourceLogo source={source} />
        <span className="min-w-0">
          <span className="block font-medium break-words">{source.title}</span>
          <span className="block text-muted-foreground">{source.domain}</span>
        </span>
      </div>
      {quote && (
        <div className="mt-2 rounded-lg bg-foreground/[0.025] p-2 break-words ring-1 ring-border">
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
        <div className="mt-2 flex flex-wrap items-center gap-1.5 text-muted-foreground">
          Cited in{" "}
          {related.map((s) => (
            <span key={s.id} className="rounded-sm bg-foreground/5 px-1.5 text-[11px]">
              {s.title}
            </span>
          ))}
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
        <span className="block truncate text-[13px] leading-[15px]">{source.title}</span>
        <span className="block truncate text-[11.5px] leading-[15px] text-muted-foreground">
          {source.domain}
        </span>
      </span>
      {source.status === "read" && (
        <Check aria-hidden size={11} strokeWidth={2.5} className="shrink-0 text-success" />
      )}
      {source.status === "skipped" && <Minus aria-hidden size={13} />}
      {source.status === "reading" && (
        <LoaderCircle
          aria-hidden
          size={13}
          className={cn(
            "shrink-0 text-trail-strong motion-reduce:animate-none",
            running && "motion-safe:animate-spin",
          )}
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
    place(row.top - box.top > box.height / 2 ? row.top - box.bottom - 5 : row.bottom - box.top + 5);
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
function useSourceScroll(props: SourcesProps) {
  const list = useRef<HTMLDivElement>(null);
  const [fade, setFade] = useState(false);
  const current = props.sources.findIndex((s) => s.status === "reading");
  useEffect(() => {
    const node = list.current!;
    const refresh = () =>
      setFade(
        props.sources.length > 0 && node.scrollHeight - node.scrollTop > node.clientHeight + 1,
      );
    refresh();
    node.addEventListener("scroll", refresh);
    const observer =
      typeof ResizeObserver === "undefined" ? undefined : new ResizeObserver(refresh);
    observer?.observe(node);
    return () => {
      node.removeEventListener("scroll", refresh);
      observer?.disconnect();
    };
  }, [props.sources.length]);
  useEffect(() => {
    const node = list.current!;
    const row = node.children[current] as HTMLElement | undefined;
    if (!row || !row.offsetHeight || node.matches(":hover,:focus-within")) return;
    if (row.offsetTop + row.offsetHeight > node.scrollTop + node.clientHeight)
      node.scrollTop =
        row.offsetTop - Math.floor(node.clientHeight / row.offsetHeight / 2) * row.offsetHeight;
  }, [current]);
  return { list, fade };
}
function SourceList(props: SourcesProps) {
  const { rows, sources, sections, running, highlight } = props;
  const { cursor, setCursor, pin, offset, show, close, toggle, move, source } =
    useSourceSelection(props);
  const id = useId();
  const optionEvents = bindSources(setCursor, show, pin, toggle);
  const { list, fade } = useSourceScroll(props);

  return (
    <div
      className={cn(researchGroup, "relative flex flex-col")}
      style={{ minHeight: Math.min(rows, sources.length) * 36 + 28 }}
    >
      <div className={researchHeading}>
        Sources
        {running && sources.some((s) => s.status === "reading") && (
          <span className="ml-auto text-trail-strong">Reading</span>
        )}
      </div>
      <div className="relative min-h-0 flex-1 @max-[620px]/research:min-h-[184px]">
        <div
          ref={list}
          {...{ role: "listbox", "aria-label": "Sources", onKeyDown: move }}
          onBlur={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget)) close();
          }}
          onMouseLeave={(event) => {
            if (!event.currentTarget.querySelector(":focus-visible[aria-describedby]"))
              highlight(pin);
          }}
          className="absolute inset-0 overflow-y-auto rounded-lg outline-none [scrollbar-width:none] focus-visible:ring-2 focus-visible:ring-ring"
        >
          <SourceOptions {...props} pin={pin} cursor={cursor} id={id} optionEvents={optionEvents} />
        </div>
        {fade && (
          <div
            aria-hidden
            className="pointer-events-none absolute inset-x-0 bottom-0 h-6 bg-linear-to-b from-transparent to-card"
          />
        )}
        {!sources.length && <div className="px-2 text-muted-foreground">No sources</div>}
        {source && <SourceNote source={source} id={id} sections={sections} offset={offset} />}
      </div>
    </div>
  );
}

function SourceOptions({
  sources,
  running,
  active,
  pin,
  cursor,
  id,
  optionEvents,
}: Pick<SourcesProps, "sources" | "running" | "active"> & {
  pin?: string;
  cursor: number;
  id: string;
  optionEvents: ReturnType<typeof bindSources>;
}) {
  return (
    <>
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
            "m-0 flex h-9 w-full cursor-pointer appearance-none items-center gap-2.5 rounded-lg border-0 bg-transparent py-0 pr-2 pl-1.5 text-left font-sans text-inherit outline-none transition-colors duration-(--ui-duration-fast) hover:bg-foreground/[0.035] focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset",
            s.id === active && "bg-foreground/[0.035]",
            s.status === "reading" && running && "bg-trail/5",
            (s.status === "queued" || s.status === "skipped") && "text-muted-foreground",
          )}
        >
          <SourceLine source={s} running={running} />
          <span className="sr-only">{s.status}</span>
        </button>
      ))}
    </>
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
    onMouseMove: (e: React.MouseEvent<HTMLButtonElement>) => {
      if (!pin && !e.currentTarget.hasAttribute("aria-describedby")) show(e.currentTarget, s.id);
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
