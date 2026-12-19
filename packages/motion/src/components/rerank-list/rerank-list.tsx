"use client";

import { cn } from "@matt-ui/utils";
import { motion } from "motion/react";
import { Fragment, useMemo, useState } from "react";
import {
  QueryPager,
  RerankHeader,
  ScoreHeading,
  type RerankTableProps,
} from "./rerank-list.controls.js";
import { ChunkRow } from "./rerank-list.row.js";
import { rankChunks, useRerankMotionPreference, useRerankPlayback } from "./rerank-list.state.js";
import type { RerankListProps } from "./rerank-list.types.js";
import {
  rerankCutoffLine,
  rerankListVariants,
  rerankPanel,
  rerankScroller,
} from "./rerank-list.variants.js";

function Cutoff({ topK }: { topK: number }) {
  return (
    <li
      role="presentation"
      aria-hidden="true"
      className="flex h-8 items-center gap-2 px-3 font-medium text-trail-strong"
      dir="ltr"
    >
      <span className={rerankCutoffLine} />
      {topK === 0 ? "没有片段入选" : "加入提示词"}
      <span className={cn(rerankCutoffLine, "rotate-180")} />
    </li>
  );
}

function RankedResults({ playback, topK, reduced }: RerankTableProps & { reduced: boolean }) {
  const { query, step, setFocused, setHovered } = playback;
  const [atEnd, setAtEnd] = useState(false);
  const { initial, final } = useMemo(() => rankChunks(query.chunks), [query.chunks]);
  const done = step === null;
  const rows = done ? final : initial;
  const hasCutoff = topK < rows.length;
  const selected =
    done && topK > 0
      ? final
          .slice(0, topK)
          .map(({ chunk }) => chunk.title)
          .join("、")
      : "";
  return (
    <>
      <motion.ol
        layoutScroll
        aria-label={`${query.query}的检索片段`}
        className={cn(
          rerankScroller,
          !done && hasCutoff && "pb-[2.125rem]",
          rows.length > 10 && !atEnd && "mask-b-from-[96%] focus-within:mask-none",
        )}
        onScroll={({ currentTarget: el }) =>
          setAtEnd(el.scrollHeight - el.scrollTop <= el.clientHeight + 1)
        }
        onBlur={() => setFocused(null)}
        onPointerEnter={(event) => setHovered(event.pointerType !== "touch")}
        onPointerLeave={() => setHovered(false)}
      >
        {rows.map((entry, index) => (
          <Fragment key={entry.chunk.id}>
            {done && index === topK && <Cutoff topK={topK} />}
            <ChunkRow entry={entry} playback={playback} topK={topK} reduced={reduced} />
          </Fragment>
        ))}
      </motion.ol>
      <output className="sr-only" aria-live="polite" aria-atomic="true">
        {done && (topK ? `已加入提示词：${selected}` : "没有片段加入提示词")}
      </output>
    </>
  );
}

interface RerankPlayerProps
  extends
    Required<Pick<RerankListProps, "queries" | "autoPlay" | "model" | "topK">>,
    Pick<RerankListProps, "onTopKChange"> {
  reduced: boolean;
}

function RerankPlayer({
  queries,
  autoPlay,
  model,
  topK,
  reduced,
  onTopKChange,
}: RerankPlayerProps) {
  const playback = useRerankPlayback(queries, autoPlay);
  const { query } = playback;
  const count = query.chunks.length;
  const limit = Math.max(0, Math.min(count, Math.trunc(query.topK ?? topK)));
  return (
    <>
      <RerankHeader playback={playback} model={model} topK={limit} total={queries.length} />
      <div className={rerankPanel}>
        {count ? (
          <>
            <ScoreHeading playback={playback} topK={limit} onTopKChange={onTopKChange} />
            <RankedResults key={query.id} playback={playback} topK={limit} reduced={reduced} />
          </>
        ) : (
          <output className="block p-5 text-center text-muted-foreground">未检索到匹配片段</output>
        )}
      </div>
      <QueryPager playback={playback} total={queries.length} />
    </>
  );
}

const defaultModel = { id: "rerank", name: "Reranker", subtitle: "Cross-encoder" };

export function RerankList({
  queries,
  model = defaultModel,
  topK = 3,
  autoPlay = true,
  surface = "clean",
  onTopKChange,
  className,
  ...props
}: RerankListProps) {
  const reduced = useRerankMotionPreference();
  const play = autoPlay && !reduced;
  return (
    <div
      {...props}
      data-slot="rerank-list"
      data-surface={surface}
      className={cn(rerankListVariants, className)}
    >
      {queries.length ? (
        <RerankPlayer
          key={String(play)}
          queries={queries}
          autoPlay={play}
          reduced={reduced}
          model={model}
          topK={topK}
          onTopKChange={onTopKChange}
        />
      ) : (
        <output className="block p-5 text-center text-muted-foreground">暂无检索问题</output>
      )}
    </div>
  );
}
