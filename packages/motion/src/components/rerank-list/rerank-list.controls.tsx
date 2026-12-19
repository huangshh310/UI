import { cn } from "@matt-ui/utils";
import { ChevronLeft, ChevronRight, Minus, Pause, Play, Plus, Search } from "lucide-react";
import type { RerankPlayback } from "./rerank-list.state.js";
import type { RerankListProps, RerankModel } from "./rerank-list.types.js";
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

function RunLabel({ step, count, topK }: { step: number | null; count: number; topK: number }) {
  if (step === null) {
    return (
      <span className="inline-flex shrink-0 rounded-sm bg-card group-data-[surface=classic]/rerank:rounded-full">
        <span className={cn(rerankPill, "bg-trail/10 text-trail-strong")}>
          <bdi dir="ltr">Top {topK}</bdi>
          <span className="hidden @min-[18rem]/rerank:inline">→ 提示词</span>
        </span>
      </span>
    );
  }
  return (
    <span className={cn(rerankPill, "bg-foreground/5 text-muted-foreground")}>
      {step === 0 ? `召回 ${count} 条` : `重排 ${step}/${count}`}
    </span>
  );
}

interface RerankHeaderProps {
  model: RerankModel;
  playback: RerankPlayback;
  topK: number;
  total: number;
}

export function RerankHeader({ model, playback, topK, total }: RerankHeaderProps) {
  const { playing, toggle, query, step } = playback;
  const count = query.chunks.length;
  const Icon = playing ? Pause : Play;
  return (
    <>
      <div className="flex min-h-12 items-center gap-2 ps-1.5 pb-1.5">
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
            {model.subtitle ?? "重排模型"}
          </div>
        </div>
        {count > 0 && <RunLabel step={step} count={count} topK={topK} />}
        {(count > 0 || total > 1) && (
          <button
            type="button"
            aria-label={playing ? "暂停重排" : "播放重排"}
            onClick={toggle}
            className={rerankAction}
          >
            <Icon aria-hidden="true" size={11} fill="currentColor" />
          </button>
        )}
      </div>
      <div className={rerankQueryClass}>
        <Search size={13} aria-hidden="true" className="shrink-0 text-muted-foreground" />
        <bdi className="truncate" title={query.query}>
          {query.query}
        </bdi>
      </div>
    </>
  );
}

export interface RerankTableProps extends Pick<RerankListProps, "onTopKChange"> {
  topK: number;
  playback: RerankPlayback;
}

export function ScoreHeading({ playback, topK, onTopKChange }: RerankTableProps) {
  const { query, step } = playback;
  const count = query.chunks.length;
  return (
    <div className="flex min-h-7 flex-wrap items-center justify-between gap-x-2 px-3 pt-0.5 text-muted-foreground tabular-nums">
      <span>{count} 个片段</span>
      {onTopKChange && step === null && (
        <div className="flex items-center gap-1">
          <button
            type="button"
            aria-label="减少入选数量"
            className={rerankAction}
            disabled={topK === 0}
            onClick={() => onTopKChange(topK - 1, query)}
          >
            <Minus size={13} aria-hidden="true" />
          </button>
          <bdi dir="ltr" className="text-card-foreground">
            Top {topK}
          </bdi>
          <button
            type="button"
            aria-label="增加入选数量"
            className={rerankAction}
            disabled={topK === count}
            onClick={() => onTopKChange(topK + 1, query)}
          >
            <Plus size={13} aria-hidden="true" />
          </button>
        </div>
      )}
      <span>{step === 0 ? "相似度" : "相关性"}</span>
    </div>
  );
}

export function QueryPager({ playback, total }: { playback: RerankPlayback; total: number }) {
  if (playback.playing || total < 2) return null;
  return (
    <div className="mt-1.5 flex items-center justify-center gap-1 text-muted-foreground tabular-nums">
      <button
        type="button"
        className={rerankAction}
        aria-label="上一个问题"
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
        aria-label="下一个问题"
        onClick={() => playback.move(1)}
      >
        <ChevronRight size={14} aria-hidden="true" className="rtl:rotate-180" />
      </button>
    </div>
  );
}
