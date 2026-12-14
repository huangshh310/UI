import { cn } from "@matt-ui/utils";
import { Check, LoaderCircle, Minus } from "lucide-react";
import { useId, useState, type KeyboardEvent } from "react";
import type { ResearchSource, ResearchSection } from "./deep-research-progress.types.js";
import { researchGroup } from "./deep-research-progress.variants.js";
export function SourceLogo({ source }: { source: ResearchSource }) {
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
export function SourceList(props: SourcesProps) {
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
