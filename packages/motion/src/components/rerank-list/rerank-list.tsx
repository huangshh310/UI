"use client";

import { DataState, resolveDataStatus, useAdaptedData } from "@matt-ui/ui/data-state";
import { cn } from "@matt-ui/utils";
import { motion } from "motion/react";
import { Fragment, useMemo, useState } from "react";
import {
  QueryPager,
  RerankModelBar,
  RerankQueryBar,
  ScoreHeading,
  type RerankTableProps,
} from "./rerank-list.controls.js";
import { ChunkRow } from "./rerank-list.row.js";
import {
  DEFAULT_RERANK_LIST_LABELS,
  defaultFormatScore,
  rankChunks,
  useRerankMotionPreference,
  useRerankPlayback,
} from "./rerank-list.state.js";
import type {
  RerankListBaseProps,
  RerankListData,
  RerankListLabels,
  RerankListProps,
  RerankModel,
  RerankQuery,
} from "./rerank-list.types.js";
import {
  rerankCutoffLine,
  rerankListVariants,
  rerankPanel,
  rerankScroller,
} from "./rerank-list.variants.js";

const DEFAULT_MODEL: RerankModel = { id: "rerank", name: "Reranker", subtitle: "Cross-encoder" };

function nativeDivProps<TSource>(props: RerankListProps<TSource>) {
  const {
    data: _data,
    adapter: _adapter,
    queries: _queries,
    status: _status,
    error: _error,
    onRetry: _onRetry,
    loadingState: _loadingState,
    emptyState: _emptyState,
    errorState: _errorState,
    model: _model,
    topK: _topK,
    defaultTopK: _defaultTopK,
    onTopKChange: _onTopKChange,
    page: _page,
    defaultPage: _defaultPage,
    onPageChange: _onPageChange,
    expandedId: _expandedId,
    defaultExpandedId: _defaultExpandedId,
    onExpandedIdChange: _onExpandedIdChange,
    autoPlay: _autoPlay,
    surface: _surface,
    formatValue: _formatValue,
    labels: _labels,
    className: _className,
    ...rest
  } = props;
  return rest;
}

function Cutoff({ topK, labels }: { topK: number; labels: RerankListLabels }) {
  return (
    <li
      role="presentation"
      aria-hidden="true"
      className="flex h-8 items-center gap-2 px-3 font-medium text-trail-strong"
      dir="ltr"
    >
      <span className={rerankCutoffLine} />
      {topK === 0 ? labels.cutoffEmpty : labels.cutoffSelected}
      <span className={cn(rerankCutoffLine, "rotate-180")} />
    </li>
  );
}

function selectedAnnouncement(
  done: boolean,
  topK: number,
  final: readonly { chunk: { title: string } }[],
  labels: RerankListLabels,
) {
  if (!done) return "";
  if (topK <= 0) return labels.announcedEmpty;
  return labels.announcedSelected(
    final
      .slice(0, topK)
      .map(({ chunk }) => chunk.title)
      .join("、"),
  );
}

function RankedResults(p: RerankTableProps & { reduced: boolean }) {
  const { query, step, setFocused, setHovered } = p.playback;
  const [atEnd, setAtEnd] = useState(false);
  const { initial, final } = useMemo(() => rankChunks(query.chunks), [query.chunks]);
  const done = step === null;
  const rows = done ? final : initial;
  return (
    <>
      <motion.ol
        layoutScroll
        data-slot="rerank-list-rows"
        aria-label={p.labels.listAriaLabel(query.query)}
        className={cn(
          rerankScroller,
          !done && p.topK < rows.length && "pb-[2.125rem]",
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
            {done && index === p.topK && <Cutoff topK={p.topK} labels={p.labels} />}
            <ChunkRow
              entry={entry}
              playback={p.playback}
              topK={p.topK}
              reduced={p.reduced}
              labels={p.labels}
              formatValue={p.formatValue}
            />
          </Fragment>
        ))}
      </motion.ol>
      <output className="sr-only" aria-live="polite" aria-atomic="true">
        {selectedAnnouncement(done, p.topK, final, p.labels)}
      </output>
    </>
  );
}

interface RerankPlayerProps extends Pick<
  RerankListBaseProps,
  | "topK"
  | "defaultTopK"
  | "onTopKChange"
  | "page"
  | "defaultPage"
  | "onPageChange"
  | "expandedId"
  | "defaultExpandedId"
  | "onExpandedIdChange"
> {
  queries: readonly RerankQuery[];
  autoPlay: boolean;
  model: RerankModel;
  reduced: boolean;
  labels: RerankListLabels;
  formatValue: (value: number) => string;
}

function RerankPlayer(p: RerankPlayerProps) {
  const [innerTopK, setInnerTopK] = useState(p.defaultTopK ?? 3);
  const playback = useRerankPlayback(p);
  const { query } = playback;
  const count = query.chunks.length;
  const limit = Math.max(0, Math.min(count, Math.trunc(query.topK ?? p.topK ?? innerTopK)));
  const adjustTopK = (next: number) => {
    if (p.topK === undefined) setInnerTopK(next);
    p.onTopKChange?.(next, query);
  };
  return (
    <>
      <RerankModelBar
        model={p.model}
        labels={p.labels}
        playback={playback}
        topK={limit}
        total={p.queries.length}
      />
      <RerankQueryBar query={query.query} />
      <div data-slot="rerank-list-panel" className={rerankPanel}>
        {count ? (
          <>
            <ScoreHeading
              playback={playback}
              topK={limit}
              labels={p.labels}
              formatValue={p.formatValue}
              onTopKChange={p.onTopKChange}
              onAdjustTopK={adjustTopK}
            />
            <RankedResults
              key={query.id}
              playback={playback}
              topK={limit}
              reduced={p.reduced}
              labels={p.labels}
              formatValue={p.formatValue}
            />
          </>
        ) : (
          <output className="block p-5 text-center text-muted-foreground">
            {p.labels.noChunks}
          </output>
        )}
      </div>
      <QueryPager playback={playback} total={p.queries.length} labels={p.labels} />
    </>
  );
}

function RerankFallback({
  props,
  model,
  status,
  labels,
}: {
  props: RerankListBaseProps;
  model: RerankModel;
  status: "loading" | "empty" | "error";
  labels: RerankListLabels;
}) {
  return (
    <>
      <RerankModelBar model={model} labels={labels} />
      <div data-slot="rerank-list-panel" className={rerankPanel}>
        <DataState
          status={status}
          error={props.error}
          onRetry={props.onRetry}
          loadingState={props.loadingState}
          emptyState={props.emptyState}
          errorState={props.errorState}
          labels={labels}
          skeletonRows={4}
          className="p-4"
        />
      </div>
    </>
  );
}

export function RerankList<TSource = RerankListData>(props: RerankListProps<TSource>) {
  const adapted = useAdaptedData(props);
  const queries = adapted ?? props.queries ?? [];
  const status = resolveDataStatus(props.status, queries.length === 0);
  const reduced = useRerankMotionPreference();
  const play = (props.autoPlay ?? true) && !reduced;
  const model = props.model ?? DEFAULT_MODEL;
  const labels = useMemo(
    () => ({ ...DEFAULT_RERANK_LIST_LABELS, ...props.labels }),
    [props.labels],
  );
  const formatValue = props.formatValue ?? defaultFormatScore;

  return (
    <div
      {...nativeDivProps(props)}
      aria-busy={status === "loading" || undefined}
      data-slot="rerank-list"
      data-surface={props.surface ?? "clean"}
      data-status={status}
      className={cn(rerankListVariants, props.className)}
    >
      {status === "success" ? (
        <RerankPlayer
          key={String(play)}
          {...props}
          queries={queries}
          autoPlay={play}
          reduced={reduced}
          model={model}
          labels={labels}
          formatValue={formatValue}
        />
      ) : (
        <RerankFallback props={props} model={model} status={status} labels={labels} />
      )}
    </div>
  );
}
