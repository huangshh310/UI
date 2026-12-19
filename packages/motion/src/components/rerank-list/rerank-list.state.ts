import { useEffect, useState, useSyncExternalStore } from "react";
import type { RerankChunk, RerankQuery } from "./rerank-list.types.js";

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

export function useRerankPlayback(queries: readonly RerankQuery[], autoPlay: boolean) {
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

export type RerankPlayback = ReturnType<typeof useRerankPlayback>;
