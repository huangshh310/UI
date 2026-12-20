import { cn } from "@matt-ui/utils";
import { FileText, Triangle } from "lucide-react";
import { motion } from "motion/react";
import { useId, type KeyboardEvent } from "react";
import type { RankedChunk, RerankPlayback } from "./rerank-list.state.js";
import type { RerankChunk, RerankListLabels } from "./rerank-list.types.js";
import {
  rerankBar,
  rerankExpandedItem,
  rerankRetained,
  rerankRow,
} from "./rerank-list.variants.js";

interface ChunkRowProps {
  entry: RankedChunk;
  playback: RerankPlayback;
  topK: number;
  reduced: boolean;
  labels: RerankListLabels;
  formatValue: (value: number) => string;
}

function ChunkText({ chunk, excluded }: { chunk: RerankChunk; excluded: boolean }) {
  return (
    <>
      {chunk.source && (
        <span
          aria-hidden="true"
          title={chunk.source.name}
          className={cn(
            "inline-flex size-6 shrink-0 items-center justify-center rounded-md bg-card text-trail-strong ring-1 ring-border transition-opacity duration-(--ui-duration-normal) group-data-[surface=classic]/rerank:rounded-[7px] motion-reduce:transition-none dark:group-data-[surface=classic]/rerank:bg-background/60 [&_svg]:size-4",
            excluded &&
              "opacity-55 group-hover/chunk:opacity-100 group-focus-visible/chunk:opacity-100 group-aria-expanded/chunk:opacity-100",
          )}
        >
          {chunk.source.logo ?? <FileText />}
        </span>
      )}
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <bdi className="truncate text-[0.8125rem] font-medium group-data-[surface=classic]/rerank:font-semibold">
          {chunk.title}
        </bdi>
        {chunk.snippet && (
          <bdi aria-hidden="true" className="truncate text-muted-foreground">
            {chunk.snippet}
          </bdi>
        )}
      </span>
    </>
  );
}

interface ChunkScoreProps {
  score: string;
  rawScore: number;
  relevant: boolean;
  delta: number;
  excluded: boolean;
}

function ChunkScore({ score, rawScore, delta, relevant, excluded }: ChunkScoreProps) {
  return (
    <span aria-hidden="true" dir="ltr" className="flex shrink-0 items-center gap-2.5 tabular-nums">
      <span className="hidden w-7 items-center justify-end gap-0.5 text-muted-foreground @min-[26rem]/rerank:flex">
        {delta !== 0 && (
          <>
            <Triangle
              size={7}
              fill="currentColor"
              className={delta < 0 ? "rotate-180" : undefined}
            />
            {Math.abs(delta)}
          </>
        )}
      </span>
      <span className="hidden h-1.5 w-14 overflow-hidden rounded-full bg-foreground/5 @min-[26rem]/rerank:block">
        <span
          className={cn(
            rerankBar,
            rawScore > 0 && "min-w-1.5",
            relevant && !excluded
              ? "bg-trail/20 inset-ring-trail/35"
              : "bg-foreground/10 inset-ring-foreground/10",
          )}
          style={{ width: `${Math.max(0, Math.min(1, rawScore)) * 100}%` }}
        />
      </span>
      <span className={cn("w-8 text-end", !relevant && "text-muted-foreground")}>{score}</span>
    </span>
  );
}

function ChunkScoreCards({
  entry,
  labels,
  formatValue,
}: {
  entry: RankedChunk;
  labels: RerankListLabels;
  formatValue: (value: number) => string;
}) {
  const { chunk, initialRank, finalRank } = entry;
  return (
    <div className="grid grid-cols-1 gap-1.5 tabular-nums @min-[22rem]/rerank:grid-cols-2">
      <div className="flex items-center justify-between gap-2 rounded-md bg-muted/60 px-2.5 py-1.5 dark:bg-background/45">
        <span>
          {labels.similarity} {formatValue(chunk.similarity)}
        </span>
        <span>{labels.rank(initialRank)}</span>
      </div>
      <div className="flex items-center justify-between gap-2 rounded-md bg-trail/[0.06] px-2.5 py-1.5 text-trail-strong ring-1 ring-trail/20 dark:bg-trail/10">
        <span>
          {labels.relevance} {formatValue(chunk.relevance)}
        </span>
        <span>{labels.rank(finalRank)}</span>
      </div>
    </div>
  );
}

function ChunkDetails({
  id,
  entry,
  labels,
  formatValue,
}: {
  id: string;
  entry: RankedChunk;
  labels: RerankListLabels;
  formatValue: (value: number) => string;
}) {
  const { chunk } = entry;
  return (
    <article
      aria-label={labels.detailAriaLabel(chunk.title)}
      id={id}
      data-slot="rerank-list-detail"
      className="grid gap-2.5 border-0 border-t border-solid border-border px-3 py-2.5 text-xs leading-5 text-muted-foreground [overflow-wrap:anywhere]"
    >
      <div className="grid gap-1">
        <div className="flex flex-wrap items-center gap-1.5 font-medium text-card-foreground">
          {chunk.source && (
            <bdi className="inline-flex shrink-0 items-center rounded-sm bg-muted px-1.5 py-0.5 text-xs leading-4 font-normal text-muted-foreground dark:bg-background/50">
              {chunk.source.name}
            </bdi>
          )}
          <bdi>{chunk.title}</bdi>
        </div>
        {chunk.snippet && <bdi className="text-muted-foreground">{chunk.snippet}</bdi>}
      </div>
      <ChunkScoreCards entry={entry} labels={labels} formatValue={formatValue} />
      {chunk.reason && (
        <div className="flex items-baseline gap-2 border-0 border-t border-solid border-border pt-2 text-card-foreground">
          <span className="shrink-0 text-muted-foreground">{labels.reason}</span>
          <bdi>{chunk.reason}</bdi>
        </div>
      )}
    </article>
  );
}

function chunkLabel(
  entry: RankedChunk,
  rank: number,
  score: ChunkScoreProps,
  done: boolean,
  labels: RerankListLabels,
) {
  const { chunk } = entry;
  const { delta, relevant, excluded } = score;
  const parts = [labels.rank(rank), chunk.title, chunk.source?.name];
  parts.push(`${relevant ? labels.relevance : labels.similarity} ${score.score}`);
  if (done) {
    if (delta) parts.push(delta > 0 ? labels.rankUp(delta) : labels.rankDown(Math.abs(delta)));
    parts.push(excluded ? labels.excluded : labels.included);
  }
  return parts.filter(Boolean).join("，");
}

function navigateChunk(
  event: KeyboardEvent<HTMLButtonElement>,
  rank: number,
  playback: RerankPlayback,
) {
  const last = playback.query.chunks.length;
  let next: number;
  switch (event.key) {
    case "ArrowUp":
      next = Math.max(1, rank - 1);
      break;
    case "ArrowDown":
      next = Math.min(last, rank + 1);
      break;
    case "Home":
      next = 1;
      break;
    case "End":
      next = last;
      break;
    case "Escape":
      playback.inspect(null);
      return;
    default:
      return;
  }
  event.preventDefault();
  event.currentTarget.closest("ol")?.querySelectorAll("button")[next - 1]?.focus();
}

function rowStyle(done: boolean, excluded: boolean, current: boolean, open: boolean) {
  if (open)
    return "rounded-none bg-trail/[0.06] group-data-[surface=classic]/rerank:rounded-none dark:bg-trail/[0.08]";
  if (excluded)
    return "text-muted-foreground hover:bg-card/80 hover:text-card-foreground focus-visible:text-card-foreground group-data-[surface=classic]/rerank:hover:bg-foreground/[0.04]";
  if (done) return rerankRetained;
  return current ? "bg-linear-to-r from-trail/10 to-transparent" : "hover:bg-card/70";
}

function chunkScore(
  entry: RankedChunk,
  step: number | null,
  topK: number,
  formatValue: (value: number) => string,
): ChunkScoreProps {
  const { chunk, initialRank, finalRank } = entry;
  const relevant = step === null || initialRank <= step;
  const rawScore = relevant ? chunk.relevance : chunk.similarity;
  return {
    relevant,
    rawScore,
    excluded: step === null && finalRank > topK,
    delta: step === null ? initialRank - finalRank : 0,
    score: formatValue(rawScore),
  };
}

export function ChunkRow({ entry, topK, playback, reduced, labels, formatValue }: ChunkRowProps) {
  const detailId = useId();
  const { chunk, initialRank, finalRank } = entry;
  const { step, expanded, inspect, focused, setFocused } = playback;
  const done = step === null;
  const rank = done ? finalRank : initialRank;
  const open = expanded === chunk.id;
  const score = chunkScore(entry, step, topK, formatValue);
  return (
    <motion.li
      layout={reduced ? false : "position"}
      layoutDependency={done}
      data-slot="rerank-list-row"
      className={open ? rerankExpandedItem : undefined}
    >
      <button
        type="button"
        aria-expanded={open}
        aria-controls={open ? detailId : undefined}
        title={[chunk.title, chunk.snippet].filter(Boolean).join("\n")}
        className={cn(rerankRow, rowStyle(done, score.excluded, step === rank - 1, open))}
        tabIndex={rank === (focused ?? 1) ? 0 : -1}
        onFocus={() => setFocused(rank)}
        onKeyDown={(event) => navigateChunk(event, rank, playback)}
        onClick={() => inspect(open ? null : chunk.id)}
      >
        <span className="sr-only">{chunkLabel(entry, rank, score, done, labels)}</span>
        <span aria-hidden="true" dir="ltr" className="min-w-4 shrink-0 text-end tabular-nums">
          {rank}
        </span>
        <span aria-hidden="true" className="flex min-w-0 flex-1 items-center gap-2">
          <ChunkText chunk={chunk} excluded={score.excluded} />
        </span>
        <ChunkScore {...score} />
      </button>
      {open && (
        <ChunkDetails id={detailId} entry={entry} labels={labels} formatValue={formatValue} />
      )}
    </motion.li>
  );
}
