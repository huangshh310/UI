import { cn } from "@matt-ui/utils";
import { Check, LoaderCircle, Minus } from "lucide-react";
import { useEffect, useRef, useId, useState, type KeyboardEvent } from "react";
import type { ResearchSource, ResearchSection } from "./deep-research-progress.types.js";
import { researchGroup, researchHeading } from "./deep-research-progress.variants.js";
export function SourceLogo({ source, small }: { source: ResearchSource; small?: boolean }) {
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
export function SourceList(props: SourcesProps) {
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
