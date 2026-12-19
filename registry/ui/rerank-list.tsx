// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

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
  useEffect,
  useId,
  useMemo,
  useState,
  useSyncExternalStore,
} from "react";

export const rerankListVariants =
  "@container/rerank group/rerank mx-auto box-border w-full max-w-[33rem] min-w-0 rounded-xl bg-card p-1.5 font-sans text-xs leading-4 text-card-foreground shadow-xs ring-1 ring-border data-[surface=classic]:rounded-2xl data-[surface=classic]:bg-muted data-[surface=classic]:shadow-none data-[surface=classic]:ring-0 dark:data-[surface=classic]:bg-card [&_*]:box-border";

export const rerankAction =
  "m-0 inline-flex size-7 shrink-0 cursor-pointer appearance-none items-center justify-center rounded-md border-0 bg-transparent p-0 text-muted-foreground transition-colors duration-(--ui-duration-fast) hover:bg-foreground/5 hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring active:bg-foreground/10 disabled:cursor-default disabled:text-input pointer-coarse:size-11 motion-reduce:transition-none";

export const rerankPill =
  "inline-flex shrink-0 items-center gap-1 rounded-sm px-1.5 py-0.5 text-xs leading-4 tabular-nums group-data-[surface=classic]/rerank:rounded-full group-data-[surface=classic]/rerank:px-2";

export const rerankQueryClass =
  "flex min-h-9 min-w-0 items-center gap-2 rounded-lg bg-card px-3 py-2 text-[0.8125rem] leading-5 shadow-xs ring-1 ring-border group-data-[surface=classic]/rerank:rounded-xl group-data-[surface=classic]/rerank:font-medium dark:group-data-[surface=classic]/rerank:bg-muted";

export const rerankPanel =
  "mt-2 overflow-hidden rounded-lg bg-muted/80 ring-1 ring-border group-data-[surface=classic]/rerank:rounded-xl group-data-[surface=classic]/rerank:bg-card group-data-[surface=classic]/rerank:shadow-xs dark:bg-background/70 dark:group-data-[surface=classic]/rerank:bg-muted";

export const rerankScroller =
  "relative m-0 max-h-[31rem] list-none overflow-x-hidden overflow-y-auto overscroll-contain p-1 [scrollbar-width:thin]";

export const rerankRow =
  "group/chunk m-0 flex h-[2.875rem] w-full min-w-0 cursor-pointer appearance-none items-center gap-2 rounded-md border-0 bg-transparent px-2 py-0 text-start font-sans text-xs leading-4 text-inherit outline-offset-[-2px] transition-colors duration-(--ui-duration-normal) focus-visible:relative focus-visible:outline-2 focus-visible:outline-ring active:bg-accent group-data-[surface=classic]/rerank:rounded-lg @min-[26rem]/rerank:gap-2.5 @min-[26rem]/rerank:px-3 motion-reduce:transition-none";

export const rerankRetained =
  "relative bg-card shadow-xs ring-1 ring-border hover:bg-card group-data-[surface=classic]/rerank:bg-foreground/[0.04] group-data-[surface=classic]/rerank:shadow-none group-data-[surface=classic]/rerank:ring-1 group-data-[surface=classic]/rerank:ring-border group-data-[surface=classic]/rerank:hover:bg-foreground/[0.07] dark:bg-muted dark:hover:bg-muted dark:group-data-[surface=classic]/rerank:bg-foreground/[0.06] dark:group-data-[surface=classic]/rerank:hover:bg-foreground/[0.09]";

export const rerankExpandedItem =
  "relative my-1 overflow-hidden rounded-md bg-card shadow-xs ring-1 ring-trail/30 group-data-[surface=classic]/rerank:rounded-lg dark:bg-muted dark:group-data-[surface=classic]/rerank:bg-foreground/[0.05]";

export const rerankBar =
  "block h-full rounded-full inset-ring transition-[width,background-color] duration-(--ui-duration-slow) ease-out motion-reduce:transition-none";

export const rerankCutoffLine =
  "flex h-px min-w-0 flex-1 items-center justify-end bg-linear-to-r from-transparent to-trail/75 after:size-1.5 after:rounded-[1px] after:border after:border-solid after:border-trail after:bg-card after:content-[''] group-data-[surface=classic]/rerank:after:rounded-full dark:group-data-[surface=classic]/rerank:after:bg-muted";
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

export interface RerankModel {
  id: string;
  name: string;
  subtitle?: string;
}

export interface RerankListProps extends Omit<ComponentProps<"div">, "children"> {
  queries: readonly RerankQuery[];
  model?: RerankModel;
  topK?: number;
  autoPlay?: boolean;
  surface?: "clean" | "classic";
  onTopKChange?: (topK: number, query: RerankQuery) => void;
}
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

function RerankHeader({ model, playback, topK, total }: RerankHeaderProps) {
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

interface RerankTableProps extends Pick<RerankListProps, "onTopKChange"> {
  topK: number;
  playback: RerankPlayback;
}

function ScoreHeading({ playback, topK, onTopKChange }: RerankTableProps) {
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

function QueryPager({ playback, total }: { playback: RerankPlayback; total: number }) {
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
interface ChunkRowProps {
  entry: RankedChunk;
  playback: RerankPlayback;
  topK: number;
  reduced: boolean;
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
        {chunk.snippet && <bdi className="truncate text-muted-foreground">{chunk.snippet}</bdi>}
      </span>
    </>
  );
}

interface ChunkScoreProps {
  score: string;
  relevant: boolean;
  delta: number;
  excluded: boolean;
}

function ChunkScore({ score, delta, relevant, excluded }: ChunkScoreProps) {
  const numeric = Number(score);
  return (
    <span dir="ltr" className="flex shrink-0 items-center gap-2.5 tabular-nums">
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
            numeric > 0 && "min-w-1.5",
            relevant && !excluded
              ? "bg-trail/20 inset-ring-trail/35"
              : "bg-foreground/10 inset-ring-foreground/10",
          )}
          style={{ width: `${Math.max(0, Math.min(1, numeric)) * 100}%` }}
        />
      </span>
      <span className={cn("w-8 text-end", !relevant && "text-muted-foreground")}>{score}</span>
    </span>
  );
}

function ChunkDetails({ id, entry }: { id: string; entry: RankedChunk }) {
  const { chunk, initialRank, finalRank } = entry;
  return (
    <article
      aria-label={`${chunk.title}详情`}
      id={id}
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
      <div className="grid grid-cols-1 gap-1.5 tabular-nums @min-[22rem]/rerank:grid-cols-2">
        <div className="flex items-center justify-between gap-2 rounded-md bg-muted/60 px-2.5 py-1.5 dark:bg-background/45">
          <span>相似度 {chunk.similarity.toFixed(2)}</span>
          <span>第 {initialRank} 名</span>
        </div>
        <div className="flex items-center justify-between gap-2 rounded-md bg-trail/[0.06] px-2.5 py-1.5 text-trail-strong ring-1 ring-trail/20 dark:bg-trail/10">
          <span>相关性 {chunk.relevance.toFixed(2)}</span>
          <span>第 {finalRank} 名</span>
        </div>
      </div>
      {chunk.reason && (
        <div className="flex items-baseline gap-2 border-0 border-t border-solid border-border pt-2 text-card-foreground">
          <span className="shrink-0 text-muted-foreground">依据</span>
          <bdi>{chunk.reason}</bdi>
        </div>
      )}
    </article>
  );
}

function chunkLabel(entry: RankedChunk, rank: number, score: ChunkScoreProps, done: boolean) {
  const { chunk } = entry;
  const { delta, relevant, excluded } = score;
  const parts = [`第 ${rank} 名`, chunk.title, chunk.source?.name];
  parts.push(`${relevant ? "相关性" : "相似度"} ${score.score}`);
  if (done) {
    if (delta) parts.push(`${delta > 0 ? "上升" : "下降"} ${Math.abs(delta)} 名`);
    parts.push(excluded ? "未入选" : "已入选");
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

function chunkScore(entry: RankedChunk, step: number | null, topK: number): ChunkScoreProps {
  const { chunk, initialRank, finalRank } = entry;
  const relevant = step === null || initialRank <= step;
  return {
    relevant,
    excluded: step === null && finalRank > topK,
    delta: step === null ? initialRank - finalRank : 0,
    score: (relevant ? chunk.relevance : chunk.similarity).toFixed(2),
  };
}

function ChunkRow({ entry, topK, playback, reduced }: ChunkRowProps) {
  const detailId = useId();
  const { chunk, initialRank, finalRank } = entry;
  const { step, expanded, inspect, focused, setFocused } = playback;
  const done = step === null;
  const rank = done ? finalRank : initialRank;
  const open = expanded === chunk.id;
  const score = chunkScore(entry, step, topK);
  return (
    <motion.li
      layout={reduced ? false : "position"}
      layoutDependency={done}
      className={open ? rerankExpandedItem : undefined}
    >
      <button
        type="button"
        aria-label={chunkLabel(entry, rank, score, done)}
        aria-expanded={open}
        aria-controls={open ? detailId : undefined}
        title={[chunk.title, chunk.snippet].filter(Boolean).join("\n")}
        className={cn(rerankRow, rowStyle(done, score.excluded, step === rank - 1, open))}
        tabIndex={rank === (focused ?? 1) ? 0 : -1}
        onFocus={() => setFocused(rank)}
        onKeyDown={(event) => navigateChunk(event, rank, playback)}
        onClick={() => inspect(open ? null : chunk.id)}
      >
        <span dir="ltr" className="min-w-4 shrink-0 text-end tabular-nums">
          {rank}
        </span>
        <ChunkText chunk={chunk} excluded={score.excluded} />
        <ChunkScore {...score} />
      </button>
      {open && <ChunkDetails id={detailId} entry={entry} />}
    </motion.li>
  );
}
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

function useRerankPlayback(queries: readonly RerankQuery[], autoPlay: boolean) {
  const [page, setPage] = useState(0);
  const [playing, setPlaying] = useState(autoPlay);
  const [step, setStep] = useState<number | null>(autoPlay ? 0 : null);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState<number | null>(null);
  const [expanded, setExpanded] = useState<string | null>(null);
  const index = page < queries.length ? page : 0;
  const query = queries[index]!;
  const count = query.chunks.length;
  const done = step === null || step > count || count === 0;
  const running = playing && !hovered && !focused && (count > 0 || queries.length > 1);

  useEffect(() => {
    if (!running) return;
    const delay = done ? 4400 : step === 0 ? 950 : step === count ? 450 : 300;
    const timer = window.setTimeout(() => {
      if (done) setPage((index + 1) % queries.length);
      setStep(done ? 0 : step + 1);
    }, delay);
    return () => window.clearTimeout(timer);
  }, [running, index, queries.length, count, step, done]);

  function move(offset: number) {
    setPage((index + offset + queries.length) % queries.length);
    setStep(null);
    setExpanded(null);
  }

  function toggle() {
    if (!playing && done) setStep(0);
    setExpanded(null);
    setPlaying(!playing);
  }

  function inspect(id: string | null) {
    if (id !== null) setPlaying(false);
    setExpanded(id);
  }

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
