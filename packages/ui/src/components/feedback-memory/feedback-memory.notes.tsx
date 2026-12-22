import { cn } from "@matt-ui/utils";
import type { FeedbackMemoryLabels, MemoryFeedback } from "./feedback-memory.types.js";
import type { MemoryModel } from "./feedback-memory.model.js";
import { PixelMark } from "./feedback-memory.marks.js";
import { memoryCard, memoryHeading, memoryList, memoryPort } from "./feedback-memory.variants.js";

function NoteByline({ author, source, at }: MemoryFeedback) {
  if (!author && !source && !at) return null;
  return (
    <div className="flex h-4 items-center gap-1.5 text-xs leading-4 text-muted-foreground">
      {author && (
        <>
          <span className="size-3 shrink-0 text-card-foreground">
            <PixelMark seed={author} />
          </span>
          <span title={author} className="min-w-0 truncate font-medium text-card-foreground">
            {author}
          </span>
        </>
      )}
      {source && (
        <span title={source.label} className="flex min-w-0 items-center gap-1">
          {source.icon && (
            <span
              aria-hidden
              className="grid size-3 shrink-0 place-items-center text-card-foreground [&_svg]:size-3"
            >
              {source.icon}
            </span>
          )}
          <span className="truncate">{source.label}</span>
        </span>
      )}
      {at && (
        <span title={at} className="ml-auto max-w-1/4 truncate text-right tabular-nums">
          {at}
        </span>
      )}
    </div>
  );
}

type NoteProps = MemoryModel["notes"][number] & { labels: FeedbackMemoryLabels };

function FeedbackNote({ item, row, labels }: NoteProps) {
  const learning = item.rule === undefined;
  const forgotten = !row && !learning;
  const relation = row
    ? labels.becameRule(row.rule.text)
    : learning
      ? labels.stillLearning
      : labels.notKept;
  return (
    <li
      data-slot="feedback-memory-note"
      className={cn(memoryCard, "gap-0.5 bg-foreground/[0.035]")}
    >
      <NoteByline {...item} />
      <span
        className={cn("truncate", forgotten && "text-muted-foreground line-through")}
        title={item.text}
      >
        “{item.text}”
      </span>
      <span className="sr-only">, {relation}</span>
      <span
        aria-hidden
        style={{ color: row?.rule.color }}
        className={cn(
          memoryPort,
          "-right-[3px]",
          row?.tone,
          learning && "text-trail",
          forgotten && "border border-solid border-transparent bg-card shadow-xs",
        )}
      >
        {learning && (
          <span className="absolute inset-0 rounded-full bg-current motion-safe:animate-[memory-ping_calc(var(--ui-duration-slow)*3)_ease-out_infinite]" />
        )}
      </span>
    </li>
  );
}

export function FeedbackNotes({
  notes,
  earlier,
  labels,
}: Pick<MemoryModel, "notes" | "earlier"> & { labels: FeedbackMemoryLabels }) {
  return (
    <>
      <div
        className={cn(
          memoryHeading,
          "row-start-3 mt-2.5 @min-[560px]/memory:col-start-1 @min-[560px]/memory:row-start-1 @min-[560px]/memory:mt-0",
        )}
      >
        {labels.feedbackHeading}
        {earlier > 0 && <span className="ml-auto font-normal">{labels.earlier(earlier)}</span>}
      </div>
      <ul
        aria-label={labels.feedbackHeading}
        data-slot="feedback-memory-notes"
        className={cn(
          memoryList,
          "row-start-4 @min-[560px]/memory:col-start-1 @min-[560px]/memory:row-start-2",
        )}
      >
        {notes.map((note) => (
          <FeedbackNote key={note.item.id} {...note} labels={labels} />
        ))}
        {!notes.length && !earlier && (
          <li className={cn(memoryCard, "bg-foreground/[0.035] text-muted-foreground")}>
            {labels.noFeedback}
          </li>
        )}
      </ul>
    </>
  );
}
