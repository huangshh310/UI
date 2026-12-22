// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

import {
  DEFAULT_DATA_STATE_LABELS,
  DataState,
  resolveDataStatus,
  type DataSourceProps,
  type DataStateLabels,
  type DataStatusProps,
  useAdaptedData,
} from "@/components/ui/data-state";
import { cn } from "@/lib/utils";
import {
  ChevronLeft,
  ChevronRight,
  FileText,
  Minus,
  Pause,
  Play,
  Plus,
  Search,
  Triangle,
} from "lucide-react";
import { motion } from "motion/react";
import {
  Fragment,
  type ComponentProps,
  type KeyboardEvent,
  type ReactNode,
  useCallback,
  useEffect,
  useId,
  useMemo,
  useState,
  useSyncExternalStore,
} from "react";

export const rerankListVariants =
  "@container/rerank group/rerank mx-auto box-border w-full max-w-[33rem] min-w-0 rounded-xl bg-card p-1.5 font-sans text-xs leading-4 text-card-foreground shadow-xs ring-1 ring-border data-[surface=classic]:rounded-2xl data-[surface=classic]:bg-muted data-[surface=classic]:shadow-none data-[surface=classic]:ring-0 dark:data-[surface=classic]:bg-card [&_*]:box-border";

export const rerankAction =
  "m-0 inline-flex size-7 shrink-0 cursor-pointer appearance-none items-center justify-center rounded-md border-0 bg-transparent p-0 text-muted-foreground transition-colors duration-(--ui-duration-fast) hover:bg-foreground/5 hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring active:bg-foreground/10 disabled:cursor-default disabled:text-input pointer-coarse:size-11 motion-reduce:transition-none";

export const rerankPill =
  "inline-flex shrink-0 items-center gap-1 rounded-sm px-1.5 py-0.5 text-xs leading-4 tabular-nums group-data-[surface=classic]/rerank:rounded-full group-data-[surface=classic]/rerank:px-2";

export const rerankQueryClass =
  "flex min-h-9 min-w-0 items-center gap-2 rounded-lg bg-card px-3 py-2 text-[0.8125rem] leading-5 shadow-xs ring-1 ring-border group-data-[surface=classic]/rerank:rounded-xl group-data-[surface=classic]/rerank:font-medium dark:group-data-[surface=classic]/rerank:bg-muted";

export const rerankPanel =
  "mt-2 overflow-hidden rounded-lg bg-muted/80 ring-1 ring-border group-data-[surface=classic]/rerank:rounded-xl group-data-[surface=classic]/rerank:bg-card group-data-[surface=classic]/rerank:shadow-xs dark:bg-background/70 dark:group-data-[surface=classic]/rerank:bg-muted";

export const rerankScroller =
  "relative m-0 max-h-[31rem] list-none overflow-x-hidden overflow-y-auto overscroll-contain p-1 [scrollbar-width:thin]";

export const rerankRow =
  "group/chunk m-0 flex h-[2.875rem] w-full min-w-0 cursor-pointer appearance-none items-center gap-2 rounded-md border-0 bg-transparent px-2 py-0 text-start font-sans text-xs leading-4 text-inherit outline-offset-[-2px] transition-colors duration-(--ui-duration-normal) focus-visible:relative focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring active:bg-accent group-data-[surface=classic]/rerank:rounded-lg @min-[26rem]/rerank:gap-2.5 @min-[26rem]/rerank:px-3 motion-reduce:transition-none";

export const rerankRetained =
  "relative bg-card shadow-xs ring-1 ring-border hover:bg-card group-data-[surface=classic]/rerank:bg-foreground/[0.04] group-data-[surface=classic]/rerank:shadow-none group-data-[surface=classic]/rerank:ring-1 group-data-[surface=classic]/rerank:ring-border group-data-[surface=classic]/rerank:hover:bg-foreground/[0.07] dark:bg-muted dark:hover:bg-muted dark:group-data-[surface=classic]/rerank:bg-foreground/[0.06] dark:group-data-[surface=classic]/rerank:hover:bg-foreground/[0.09]";

export const rerankExpandedItem =
  "relative my-1 overflow-hidden rounded-md bg-card shadow-xs ring-1 ring-trail/30 group-data-[surface=classic]/rerank:rounded-lg dark:bg-muted dark:group-data-[surface=classic]/rerank:bg-foreground/[0.05]";

export const rerankBar =
  "block h-full rounded-full inset-ring transition-[width,background-color] duration-(--ui-duration-slow) ease-out motion-reduce:transition-none";

export const rerankCutoffLine =
  "flex h-px min-w-0 flex-1 items-center justify-end bg-linear-to-r from-transparent to-trail/75 after:size-1.5 after:rounded-[1px] after:border after:border-solid after:border-trail after:bg-card after:content-[''] group-data-[surface=classic]/rerank:after:rounded-full dark:group-data-[surface=classic]/rerank:after:bg-muted";
export type RerankListSurface = "clean" | "classic";

export interface RerankChunk {
  id: string;
  title: string;
  snippet?: string;
  source?: { name: string; logo?: ReactNode };
  similarity: number;
  relevance: number;
  reason?: string;
}

export interface RerankQuery {
  id: string;
  query: string;
  chunks: readonly RerankChunk[];
  topK?: number;
}

export type RerankListData = readonly RerankQuery[];

export interface RerankModel {
  id: string;
  name: string;
  subtitle?: string;
}

export interface RerankListLabels extends DataStateLabels {
  modelSubtitle: string;
  noChunks: string;
  topKPrefix: string;
  intoPrompt: string;
  recalled: (count: number) => string;
  reranking: (step: number, count: number) => string;
  pause: string;
  play: string;
  chunkCount: (count: number) => string;
  decreaseTopK: string;
  increaseTopK: string;
  similarity: string;
  relevance: string;
  previousQuery: string;
  nextQuery: string;
  cutoffSelected: string;
  cutoffEmpty: string;
  listAriaLabel: (query: string) => string;
  announcedSelected: (titles: string) => string;
  announcedEmpty: string;
  detailAriaLabel: (title: string) => string;
  rank: (rank: number) => string;
  reason: string;
  rankUp: (delta: number) => string;
  rankDown: (delta: number) => string;
  included: string;
  excluded: string;
}

export interface RerankListBaseProps
  extends Omit<ComponentProps<"div">, "children">, DataStatusProps {
  /** 兼容旧用法的问题列表；推荐使用 data + adapter */
  queries?: readonly RerankQuery[];
  model?: RerankModel;
  /** 受控的入选片段数 */
  topK?: number;
  /** 非受控的初始入选片段数 */
  defaultTopK?: number;
  /** 调节入选片段数回调；提供时显示加减控制 */
  onTopKChange?: (topK: number, query: RerankQuery) => void;
  /** 受控的当前问题索引 */
  page?: number;
  /** 非受控的初始问题索引 */
  defaultPage?: number;
  /** 切换问题时触发 */
  onPageChange?: (page: number, query: RerankQuery) => void;
  /** 受控的展开片段 ID */
  expandedId?: string | null;
  /** 非受控的初始展开片段 ID */
  defaultExpandedId?: string | null;
  /** 展开或收起片段详情时触发 */
  onExpandedIdChange?: (id: string | null, chunk?: RerankChunk) => void;
  autoPlay?: boolean;
  surface?: RerankListSurface;
  /** 覆盖相似度与相关性分数格式化 */
  formatValue?: (value: number) => string;
  /** 覆盖组件内部全部文案 */
  labels?: Partial<RerankListLabels>;
}

export type RerankListProps<TSource = RerankListData> = RerankListBaseProps &
  DataSourceProps<RerankListData, TSource>;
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

function RerankModelBar({ model, labels, playback, topK = 0, total = 0 }: RerankModelBarProps) {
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

function RerankQueryBar({ query }: { query: string }) {
  return (
    <div data-slot="rerank-list-query" className={rerankQueryClass}>
      <Search size={13} aria-hidden="true" className="shrink-0 text-muted-foreground" />
      <bdi className="truncate" title={query}>
        {query}
      </bdi>
    </div>
  );
}

interface RerankTableProps extends Pick<RerankListProps, "onTopKChange"> {
  topK: number;
  playback: RerankPlayback;
  labels: RerankListLabels;
  formatValue: (value: number) => string;
  onAdjustTopK?: (nextTopK: number) => void;
}

function ScoreHeading({ playback, topK, labels, onTopKChange, onAdjustTopK }: RerankTableProps) {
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

function QueryPager({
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

function ChunkRow({ entry, topK, playback, reduced, labels, formatValue }: ChunkRowProps) {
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
const DEFAULT_RERANK_LIST_LABELS: RerankListLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  empty: "暂无检索问题",
  modelSubtitle: "重排模型",
  noChunks: "未检索到匹配片段",
  topKPrefix: "Top",
  intoPrompt: "→ 提示词",
  recalled: (count) => `召回 ${count} 条`,
  reranking: (step, count) => `重排 ${step}/${count}`,
  pause: "暂停重排",
  play: "播放重排",
  chunkCount: (count) => `${count} 个片段`,
  decreaseTopK: "减少入选数量",
  increaseTopK: "增加入选数量",
  similarity: "相似度",
  relevance: "相关性",
  previousQuery: "上一个问题",
  nextQuery: "下一个问题",
  cutoffSelected: "加入提示词",
  cutoffEmpty: "没有片段入选",
  listAriaLabel: (query) => `${query}的检索片段`,
  announcedSelected: (titles) => `已加入提示词：${titles}`,
  announcedEmpty: "没有片段加入提示词",
  detailAriaLabel: (title) => `${title}详情`,
  rank: (rank) => `第 ${rank} 名`,
  reason: "依据",
  rankUp: (delta) => `上升 ${delta} 名`,
  rankDown: (delta) => `下降 ${delta} 名`,
  included: "已入选",
  excluded: "未入选",
};

const defaultFormatScore = (value: number) => value.toFixed(2);

interface RankedChunk {
  chunk: RerankChunk;
  initialRank: number;
  finalRank: number;
}

function rankChunks(chunks: readonly RerankChunk[]) {
  const final = chunks.map((chunk) => ({ chunk, initialRank: 0, finalRank: 0 }));
  const initial = [...final];
  initial.sort((a, b) => b.chunk.similarity - a.chunk.similarity);
  final.sort((a, b) => b.chunk.relevance - a.chunk.relevance);
  initial.forEach((entry, index) => (entry.initialRank = index + 1));
  final.forEach((entry, index) => (entry.finalRank = index + 1));
  return { initial, final };
}

const motionPreference =
  typeof window === "undefined" ? null : window.matchMedia("(prefers-reduced-motion: reduce)");

function subscribeToMotion(update: () => void) {
  motionPreference?.addEventListener("change", update);
  return () => motionPreference?.removeEventListener("change", update);
}

function useRerankMotionPreference() {
  return useSyncExternalStore(
    subscribeToMotion,
    () => motionPreference?.matches ?? false,
    () => false,
  );
}

interface RerankPlaybackOptions {
  queries: readonly RerankQuery[];
  autoPlay: boolean;
  page?: number;
  defaultPage?: number;
  onPageChange?: (page: number, query: RerankQuery) => void;
  expandedId?: string | null;
  defaultExpandedId?: string | null;
  onExpandedIdChange?: (id: string | null, chunk?: RerankChunk) => void;
}

function stepDelay(done: boolean, step: number | null, count: number) {
  if (done) return 4400;
  if (step === 0) return 950;
  return step === count ? 450 : 300;
}

function useControlledSelection(opts: RerankPlaybackOptions) {
  const [innerPage, setInnerPage] = useState(opts.defaultPage ?? 0);
  const [innerExpanded, setInnerExpanded] = useState<string | null>(opts.defaultExpandedId ?? null);
  const rawPage = opts.page ?? innerPage;
  const index = rawPage >= 0 && rawPage < opts.queries.length ? rawPage : 0;
  const query = opts.queries[index]!;
  const expanded = opts.expandedId !== undefined ? opts.expandedId : innerExpanded;
  const { page, onPageChange, queries, expandedId, onExpandedIdChange } = opts;

  const setPageValue = useCallback(
    (next: number) => {
      if (page === undefined) setInnerPage(next);
      const nextQuery = queries[next];
      if (nextQuery) onPageChange?.(next, nextQuery);
    },
    [page, queries, onPageChange],
  );

  const setExpandedValue = useCallback(
    (id: string | null) => {
      if (expandedId === undefined) setInnerExpanded(id);
      const matched = id ? query.chunks.find((item) => item.id === id) : undefined;
      onExpandedIdChange?.(id, matched);
    },
    [expandedId, query.chunks, onExpandedIdChange],
  );

  return { index, query, expanded, setPageValue, setExpandedValue };
}

function useRerankPlayback(opts: RerankPlaybackOptions) {
  const { queries, autoPlay } = opts;
  const { index, query, expanded, setPageValue, setExpandedValue } = useControlledSelection(opts);
  const [playing, setPlaying] = useState(autoPlay);
  const [step, setStep] = useState<number | null>(autoPlay ? 0 : null);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState<number | null>(null);
  const count = query.chunks.length;
  const done = step === null || step > count || count === 0;
  const running = playing && !hovered && !focused && (count > 0 || queries.length > 1);

  useEffect(() => {
    if (!running) return;
    const timer = window.setTimeout(
      () => {
        if (done) setPageValue((index + 1) % queries.length);
        setStep(done ? 0 : step + 1);
      },
      stepDelay(done, step, count),
    );
    return () => window.clearTimeout(timer);
  }, [running, index, queries.length, count, step, done, setPageValue]);

  const move = (offset: number) => {
    setPageValue((index + offset + queries.length) % queries.length);
    setStep(null);
    setExpandedValue(null);
  };
  const toggle = () => {
    if (!playing && done) setStep(0);
    setExpandedValue(null);
    setPlaying(!playing);
  };
  const inspect = (id: string | null) => {
    if (id !== null) setPlaying(false);
    setExpandedValue(id);
  };

  return {
    index,
    query,
    playing,
    step: done ? null : step,
    expanded,
    focused,
    inspect,
    toggle,
    move,
    setHovered,
    setFocused,
  };
}

type RerankPlayback = ReturnType<typeof useRerankPlayback>;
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
