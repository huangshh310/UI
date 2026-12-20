import { DEFAULT_DATA_STATE_LABELS } from "@matt-ui/ui/data-state";
import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import type { RerankChunk, RerankListLabels, RerankQuery } from "./rerank-list.types.js";

export const DEFAULT_RERANK_LIST_LABELS: RerankListLabels = {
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

export const defaultFormatScore = (value: number) => value.toFixed(2);

export interface RankedChunk {
  chunk: RerankChunk;
  initialRank: number;
  finalRank: number;
}

export function rankChunks(chunks: readonly RerankChunk[]) {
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

export function useRerankMotionPreference() {
  return useSyncExternalStore(
    subscribeToMotion,
    () => motionPreference?.matches ?? false,
    () => false,
  );
}

export interface RerankPlaybackOptions {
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

export function useRerankPlayback(opts: RerankPlaybackOptions) {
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

export type RerankPlayback = ReturnType<typeof useRerankPlayback>;
