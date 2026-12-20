import { cn } from "@matt-ui/utils";
import { ChevronLeft, ChevronRight, Minus, Pause, Play, Plus, Search } from "lucide-react";
import type { RerankPlayback } from "./rerank-list.state.js";
import type { RerankListLabels, RerankListProps, RerankModel } from "./rerank-list.types.js";
import { rerankAction, rerankPill, rerankQueryClass } from "./rerank-list.variants.js";

function ModelMark({ id }: { id: string }) {
  let seed = 0;
  for (let i = 0; i < id.length; i++) seed = Math.imul(31, seed) + id.charCodeAt(i);
  return (
    <span
      className="grid size-7 shrink-0 place-content-center rounded-lg bg-card text-trail shadow-xs ring-1 ring-border group-data-[surface=classic]/rerank:rounded-[9px] dark:group-data-[surface=classic]/rerank:bg-muted"
      aria-hidden="true"
    >
      <svg width="13" height="13" viewBox="0 0 13 13" fill="currentColor">
        {Array.from({ length: 9 }, (_, i) => (
          <rect
            key={i}
            x={(i % 3) * 5}
            y={Math.floor(i / 3) * 5}
            width="3"
            height="3"
            opacity={0.35 + ((seed >>> (i * 3)) & 7) * 0.09}
          />
        ))}
      </svg>
    </span>
  );
}

function RunLabel({
  step,
  count,
  topK,
  labels,
}: {
  step: number | null;
  count: number;
  topK: number;
  labels: RerankListLabels;
}) {
  if (step === null) {
    return (
      <span className="inline-flex shrink-0 rounded-sm bg-card group-data-[surface=classic]/rerank:rounded-full">
        <span className={cn(rerankPill, "bg-trail/10 text-trail-strong")}>
          <bdi dir="ltr">
            {labels.topKPrefix} {topK}
          </bdi>
          <span className="hidden @min-[18rem]/rerank:inline">{labels.intoPrompt}</span>
        </span>
      </span>
    );
  }
  return (
    <span className={cn(rerankPill, "bg-foreground/5 text-muted-foreground")}>
      {step === 0 ? labels.recalled(count) : labels.reranking(step, count)}
    </span>
  );
}

interface RerankModelBarProps {
  model: RerankModel;
  labels: RerankListLabels;
  playback?: RerankPlayback;
  topK?: number;
  total?: number;
}

function PlaybackControls({
  playback,
  topK,
  total,
  labels,
}: {
  playback?: RerankPlayback;
  topK: number;
  total: number;
  labels: RerankListLabels;
}) {
  if (!playback) return null;
  const count = playback.query.chunks.length;
  const Icon = playback.playing ? Pause : Play;
  return (
    <>
      {count > 0 && <RunLabel step={playback.step} count={count} topK={topK} labels={labels} />}
      {(count > 0 || total > 1) && (
        <button
          type="button"
          aria-label={playback.playing ? labels.pause : labels.play}
          onClick={playback.toggle}
          className={rerankAction}
        >
          <Icon aria-hidden="true" size={11} fill="currentColor" />
        </button>
      )}
    </>
  );
}

export function RerankModelBar({
  model,
  labels,
  playback,
  topK = 0,
  total = 0,
}: RerankModelBarProps) {
  return (
    <div data-slot="rerank-list-header" className="flex min-h-12 items-center gap-2 ps-1.5 pb-1.5">
      <ModelMark id={model.id} />
      <div className="min-w-0 flex-1">
        <div
          dir="auto"
          title={model.name}
          className="truncate text-[0.8125rem] font-medium group-data-[surface=classic]/rerank:font-semibold"
        >
          {model.name}
        </div>
        <div dir="auto" className="truncate text-muted-foreground" title={model.subtitle}>
          {model.subtitle ?? labels.modelSubtitle}
        </div>
      </div>
      <PlaybackControls playback={playback} topK={topK} total={total} labels={labels} />
    </div>
  );
}

export function RerankQueryBar({ query }: { query: string }) {
  return (
    <div data-slot="rerank-list-query" className={rerankQueryClass}>
      <Search size={13} aria-hidden="true" className="shrink-0 text-muted-foreground" />
      <bdi className="truncate" title={query}>
        {query}
      </bdi>
    </div>
  );
}

export interface RerankTableProps extends Pick<RerankListProps, "onTopKChange"> {
  topK: number;
  playback: RerankPlayback;
  labels: RerankListLabels;
  formatValue: (value: number) => string;
  onAdjustTopK?: (nextTopK: number) => void;
}

export function ScoreHeading({
  playback,
  topK,
  labels,
  onTopKChange,
  onAdjustTopK,
}: RerankTableProps) {
  const { query, step } = playback;
  const count = query.chunks.length;
  return (
    <div
      data-slot="rerank-list-heading"
      className="flex min-h-7 flex-wrap items-center justify-between gap-x-2 px-3 pt-0.5 text-muted-foreground tabular-nums"
    >
      <span>{labels.chunkCount(count)}</span>
      {onTopKChange && step === null && (
        <div className="flex items-center gap-1">
          <button
            type="button"
            aria-label={labels.decreaseTopK}
            className={rerankAction}
            disabled={topK === 0}
            onClick={() => onAdjustTopK?.(topK - 1)}
          >
            <Minus size={13} aria-hidden="true" />
          </button>
          <bdi dir="ltr" className="text-card-foreground">
            {labels.topKPrefix} {topK}
          </bdi>
          <button
            type="button"
            aria-label={labels.increaseTopK}
            className={rerankAction}
            disabled={topK === count}
            onClick={() => onAdjustTopK?.(topK + 1)}
          >
            <Plus size={13} aria-hidden="true" />
          </button>
        </div>
      )}
      <span>{step === 0 ? labels.similarity : labels.relevance}</span>
    </div>
  );
}

export function QueryPager({
  playback,
  total,
  labels,
}: {
  playback: RerankPlayback;
  total: number;
  labels: RerankListLabels;
}) {
  if (playback.playing || total < 2) return null;
  return (
    <div
      data-slot="rerank-list-pager"
      className="mt-1.5 flex items-center justify-center gap-1 text-muted-foreground tabular-nums"
    >
      <button
        type="button"
        className={rerankAction}
        aria-label={labels.previousQuery}
        onClick={() => playback.move(-1)}
      >
        <ChevronLeft size={14} aria-hidden="true" className="rtl:rotate-180" />
      </button>
      <bdi dir="ltr">
        {playback.index + 1} / {total}
      </bdi>
      <button
        type="button"
        className={rerankAction}
        aria-label={labels.nextQuery}
        onClick={() => playback.move(1)}
      >
        <ChevronRight size={14} aria-hidden="true" className="rtl:rotate-180" />
      </button>
    </div>
  );
}
