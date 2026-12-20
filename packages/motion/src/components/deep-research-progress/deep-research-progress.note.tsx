import { cn } from "@matt-ui/utils";
import type {
  DeepResearchProgressLabels,
  ResearchSection,
  ResearchSource,
} from "./deep-research-progress.types.js";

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

function SourceQuote({ quote, mark }: { quote: string; mark?: string }) {
  const index = mark ? quote.indexOf(mark) : -1;
  return (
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
  );
}

export function SourceNote({
  source,
  id,
  sections,
  labels,
  offset,
}: {
  source: ResearchSource;
  id: string;
  sections: readonly ResearchSection[];
  labels: DeepResearchProgressLabels;
  offset: number;
}) {
  const related = sections.filter(
    (section) => section.cites?.includes(source.id) || source.sections?.includes(section.id),
  );
  return (
    <div
      role="tooltip"
      id={id}
      data-slot="deep-research-source-note"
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
      {source.quote && <SourceQuote quote={source.quote} mark={source.mark} />}
      {!!related.length && (
        <div className="mt-2 flex flex-wrap items-center gap-1.5 text-muted-foreground">
          {labels.citedIn}{" "}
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
