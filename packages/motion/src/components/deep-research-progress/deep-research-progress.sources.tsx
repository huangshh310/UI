import { cn } from "@matt-ui/utils";
import { Check, LoaderCircle, Minus } from "lucide-react";
import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { SourceLogo, SourceNote } from "./deep-research-progress.note.js";
import type {
  DeepResearchProgressLabels,
  ResearchSection,
  ResearchSource,
} from "./deep-research-progress.types.js";
import { researchGroup, researchHeading } from "./deep-research-progress.variants.js";

interface SourcesProps {
  sources: readonly ResearchSource[];
  sections: readonly ResearchSection[];
  rows: number;
  running: boolean;
  labels: DeepResearchProgressLabels;
  highlight: (id: string | null) => void;
  onSourceSelect?: (source: ResearchSource) => void;
  active: string | null;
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

function computeOffset(el: HTMLElement) {
  const box = el.parentElement!.getBoundingClientRect();
  const row = el.getBoundingClientRect();
  return row.top - box.top > box.height / 2 ? row.top - box.bottom - 5 : row.bottom - box.top + 5;
}

function useSourceSelection({ highlight, sources, active, onSourceSelect }: SourcesProps) {
  const [pin, setPin] = useState<string | null>(null);
  const [cursor, setCursor] = useState(0);
  const [offset, place] = useState(0);
  const show = (el: HTMLElement, id: string) => {
    place(computeOffset(el));
    highlight(id);
  };
  const close = () => {
    setPin(null);
    highlight(null);
  };
  const toggle = (el: HTMLElement, source: ResearchSource) => {
    onSourceSelect?.(source);
    if (pin === source.id) return close();
    setPin(source.id);
    show(el, source.id);
  };
  const move = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Escape") return close();
    const target = sourceKeys(cursor, sources.length - 1);
    if (!Object.hasOwn(target, e.key)) return;
    e.preventDefault();
    setPin(null);
    const nextIndex = target[e.key]!;
    const el = e.currentTarget.children[nextIndex] as HTMLElement | undefined;
    if (!el || !sources[nextIndex]) return;
    el.scrollIntoView?.({ block: "nearest" });
    el.focus();
    show(el, sources[nextIndex].id);
  };
  const source = active === null ? undefined : sources.find((s) => s.id === active);
  return { cursor, setCursor, pin, offset, show, close, toggle, move, source };
}

function useSourceScroll(sources: readonly ResearchSource[]) {
  const list = useRef<HTMLDivElement>(null);
  const [fade, setFade] = useState(false);
  const current = sources.findIndex((s) => s.status === "reading");
  useEffect(() => {
    const node = list.current;
    if (!node) return;
    const refresh = () =>
      setFade(sources.length > 0 && node.scrollHeight - node.scrollTop > node.clientHeight + 1);
    refresh();
    node.addEventListener("scroll", refresh);
    const observer =
      typeof ResizeObserver === "undefined" ? undefined : new ResizeObserver(refresh);
    observer?.observe(node);
    return () => {
      node.removeEventListener("scroll", refresh);
      observer?.disconnect();
    };
  }, [sources.length]);
  useEffect(() => {
    const node = list.current;
    const row = node?.children[current] as HTMLElement | undefined;
    if (!node || !row || !row.offsetHeight || node.matches(":hover,:focus-within")) return;
    if (row.offsetTop + row.offsetHeight > node.scrollTop + node.clientHeight)
      node.scrollTop =
        row.offsetTop - Math.floor(node.clientHeight / row.offsetHeight / 2) * row.offsetHeight;
  }, [current]);
  return { list, fade };
}

function SourceListHeader({
  labels,
  running,
  sources,
}: Pick<SourcesProps, "labels" | "running" | "sources">) {
  return (
    <div className={researchHeading}>
      {labels.sourcesHeading}
      {running && sources.some((s) => s.status === "reading") && (
        <span className="ml-auto text-trail-strong">{labels.reading}</span>
      )}
    </div>
  );
}

interface ViewportProps {
  props: SourcesProps;
  sel: ReturnType<typeof useSourceSelection>;
  id: string;
  optionEvents: ReturnType<typeof bindSources>;
}

function ViewportOverlays({
  fade,
  empty,
  emptyLabel,
  source,
  id,
  sections,
  labels,
  offset,
}: {
  fade: boolean;
  empty: boolean;
  emptyLabel: string;
  source?: ResearchSource;
  id: string;
  sections: readonly ResearchSection[];
  labels: DeepResearchProgressLabels;
  offset: number;
}) {
  return (
    <>
      {fade && (
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 bottom-0 h-6 bg-linear-to-b from-transparent to-card"
        />
      )}
      {empty && <div className="px-2 text-muted-foreground">{emptyLabel}</div>}
      {source && (
        <SourceNote source={source} id={id} sections={sections} labels={labels} offset={offset} />
      )}
    </>
  );
}

function SourceViewport({ props, sel, id, optionEvents }: ViewportProps) {
  const { sources, sections, labels, highlight } = props;
  const { list, fade } = useSourceScroll(sources);
  const listboxAttrs = {
    role: "listbox",
    "aria-label": labels.sourcesHeading,
    onKeyDown: sel.move,
  };
  return (
    <div className="relative min-h-0 flex-1 @max-[620px]/research:min-h-[184px]">
      <div
        ref={list}
        {...listboxAttrs}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget)) sel.close();
        }}
        onMouseLeave={(e) => {
          if (!e.currentTarget.querySelector(":focus-visible[aria-describedby]"))
            highlight(sel.pin);
        }}
        className="absolute inset-0 overflow-y-auto rounded-lg outline-none [scrollbar-width:none] focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        <SourceOptions
          {...props}
          pin={sel.pin}
          cursor={sel.cursor}
          id={id}
          optionEvents={optionEvents}
        />
      </div>
      <ViewportOverlays
        fade={fade}
        empty={!sources.length}
        emptyLabel={labels.noSources}
        source={sel.source}
        id={id}
        sections={sections}
        labels={labels}
        offset={sel.offset}
      />
    </div>
  );
}

export function SourceList(props: SourcesProps) {
  const { rows, sources, labels } = props;
  const sel = useSourceSelection(props);
  const id = useId();
  const optionEvents = bindSources(sel.setCursor, sel.show, sel.pin, sel.toggle);

  return (
    <div
      data-slot="deep-research-sources"
      className={cn(researchGroup, "relative flex flex-col")}
      style={{ minHeight: Math.min(rows, sources.length) * 36 + 28 }}
    >
      <SourceListHeader labels={labels} running={props.running} sources={sources} />
      <SourceViewport props={props} sel={sel} id={id} optionEvents={optionEvents} />
    </div>
  );
}

function SourceOptions({
  sources,
  running,
  active,
  labels,
  pin,
  cursor,
  id,
  optionEvents,
}: Pick<SourcesProps, "sources" | "running" | "active" | "labels"> & {
  pin: string | null;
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
          {...{ role: "option", "aria-selected": pin === s.id || active === s.id }}
          aria-describedby={s.id === active ? id : undefined}
          tabIndex={i === Math.min(cursor, Math.max(0, sources.length - 1)) ? 0 : -1}
          {...optionEvents(s, i)}
          className={cn(
            "m-0 flex h-9 w-full cursor-pointer appearance-none items-center gap-2.5 rounded-lg border-0 bg-transparent py-0 pr-2 pl-1.5 text-left font-sans text-inherit outline-none transition-colors duration-(--ui-duration-fast) hover:bg-foreground/[0.035] focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring",
            s.id === active && "bg-foreground/[0.035]",
            s.status === "reading" && running && "bg-trail/5",
            (s.status === "queued" || s.status === "skipped") && "text-muted-foreground",
          )}
        >
          <SourceLine source={s} running={running} />
          <span className="sr-only">{labels.sourceStatus[s.status]}</span>
        </button>
      ))}
    </>
  );
}

function sourceKeys(cursor: number, end: number): Record<string, number> {
  const safeEnd = Math.max(0, end);
  return {
    Home: 0,
    End: safeEnd,
    ArrowUp: Math.max(0, cursor - 1),
    ArrowDown: Math.min(safeEnd, cursor + 1),
  };
}

function bindSources(
  setCursor: (i: number) => void,
  show: (el: HTMLElement, id: string) => void,
  pin: string | null,
  toggle: (el: HTMLElement, source: ResearchSource) => void,
) {
  return (s: ResearchSource, i: number) => ({
    onFocus: (e: React.FocusEvent<HTMLButtonElement>) => {
      setCursor(i);
      show(e.currentTarget, s.id);
    },
    onMouseMove: (e: React.MouseEvent<HTMLButtonElement>) => {
      if (!pin && !e.currentTarget.hasAttribute("aria-describedby")) show(e.currentTarget, s.id);
    },
    onClick: (e: React.MouseEvent<HTMLButtonElement>) => toggle(e.currentTarget, s),
  });
}
