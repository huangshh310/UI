"use client";

import { ArrowDown } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { MAR_BOTTOM_TOLERANCE } from "./multi-agent-run.a-model.js";
import { RunSpinnerIcon, RunStatGlyph } from "./multi-agent-run.b-icons.js";
import type {
  MultiAgentRunLabels,
  MultiAgentRunMetrics,
  MultiAgentRunStat,
} from "./multi-agent-run.types.js";
import { MAR_CLS, MAR_EASE, marFadeClass, marPillClass } from "./multi-agent-run.variants.js";

interface ScrollChromeState {
  canScrollUp: boolean;
  canScrollDown: boolean;
  autoFollow: boolean;
}

const INITIAL_SCROLL_STATE: ScrollChromeState = {
  canScrollUp: false,
  canScrollDown: false,
  autoFollow: true,
};

function measureScroll(el: HTMLDivElement): { up: boolean; down: boolean } {
  const up = el.scrollTop > 2;
  const down = el.scrollHeight - el.scrollTop - el.clientHeight > MAR_BOTTOM_TOLERANCE;
  return { up, down };
}

function scrollElementToBottom(el: HTMLDivElement, smooth: boolean) {
  if (typeof el.scrollTo === "function") {
    el.scrollTo({ top: el.scrollHeight, behavior: smooth ? "smooth" : "auto" });
    return;
  }
  el.scrollTop = el.scrollHeight;
}

export function useAutoFollowScroll(contentKey: string, reducedMotion: boolean) {
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const autoFollowRef = useRef(true);
  const prevKeyRef = useRef("");
  const [chrome, setChrome] = useState<ScrollChromeState>(INITIAL_SCROLL_STATE);

  const syncFromElement = useCallback((updateFollow: boolean) => {
    const el = scrollRef.current;
    if (!el) return;
    const { up, down } = measureScroll(el);
    const nextFollow = updateFollow ? !down : autoFollowRef.current;
    autoFollowRef.current = nextFollow;
    setChrome((prev) =>
      prev.canScrollUp === up && prev.canScrollDown === down && prev.autoFollow === nextFollow
        ? prev
        : { canScrollUp: up, canScrollDown: down, autoFollow: nextFollow },
    );
  }, []);

  const handleScroll = useCallback(() => syncFromElement(true), [syncFromElement]);

  const jumpToLatest = useCallback(() => {
    const el = scrollRef.current;
    autoFollowRef.current = true;
    if (el) scrollElementToBottom(el, !reducedMotion);
    setChrome((prev) => ({ ...prev, autoFollow: true, canScrollDown: false }));
  }, [reducedMotion]);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    if (prevKeyRef.current !== contentKey) {
      prevKeyRef.current = contentKey;
      if (autoFollowRef.current) scrollElementToBottom(el, false);
    }
    const frameId = window.requestAnimationFrame(() => syncFromElement(false));
    return () => window.cancelAnimationFrame(frameId);
  }, [contentKey, syncFromElement]);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(() => syncFromElement(false));
    observer.observe(el);
    return () => observer.disconnect();
  }, [syncFromElement]);

  return { scrollRef, chrome, handleScroll, jumpToLatest };
}

export function RunHeader({
  goal,
  metrics,
  labels,
}: {
  goal: string;
  metrics: MultiAgentRunMetrics;
  labels: MultiAgentRunLabels;
}) {
  const summary =
    metrics.leadCount === 0
      ? labels.emptyAgentsSummary
      : labels.agentsSummary(metrics.leadCount, metrics.subagentCount);
  const isRunning = metrics.pillState === "running";
  const isPlanning = metrics.pillState === "planning";

  return (
    <header data-slot="mar-header" className={MAR_CLS.header}>
      <div className={MAR_CLS.headerTitleWrap}>
        <h3 className={MAR_CLS.headerTitle}>{goal}</h3>
        <p data-slot="mar-summary" className={MAR_CLS.headerSummary}>
          {summary}
        </p>
      </div>
      <output
        data-slot="mar-pill"
        data-pill-state={metrics.pillState}
        className={marPillClass(isRunning)}
      >
        {isRunning ? <RunSpinnerIcon size={12} tone="info" /> : null}
        {isPlanning ? <RunSpinnerIcon size={12} tone="muted" /> : null}
        <span>{metrics.pillLabel}</span>
      </output>
    </header>
  );
}

export function RunScrollOverlays({
  canScrollUp,
  canScrollDown,
  showJump,
  reducedMotion,
  jumpLabel,
  onJump,
}: {
  canScrollUp: boolean;
  canScrollDown: boolean;
  showJump: boolean;
  reducedMotion: boolean;
  jumpLabel: string;
  onJump: () => void;
}) {
  const transition = { duration: reducedMotion ? 0 : 0.16, ease: MAR_EASE };
  return (
    <>
      <div
        data-slot="mar-fade"
        data-edge="top"
        aria-hidden="true"
        className={marFadeClass("top", canScrollUp)}
      />
      <div
        data-slot="mar-fade"
        data-edge="bottom"
        aria-hidden="true"
        className={marFadeClass("bottom", canScrollDown)}
      />
      <AnimatePresence>
        {showJump ? (
          <motion.button
            type="button"
            data-slot="mar-jump-btn"
            aria-label={jumpLabel}
            initial={reducedMotion ? false : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reducedMotion ? undefined : { opacity: 0, y: 6 }}
            transition={transition}
            onClick={onJump}
            className={MAR_CLS.jumpBtn}
          >
            <ArrowDown size={14} strokeWidth={2.1} aria-hidden="true" />
          </motion.button>
        ) : null}
      </AnimatePresence>
    </>
  );
}

export function RunFooter({
  stats,
  isRunning,
  labels,
  onStop,
  onRestart,
}: {
  stats: readonly MultiAgentRunStat[];
  isRunning: boolean;
  labels: MultiAgentRunLabels;
  onStop?: () => void;
  onRestart?: () => void;
}) {
  return (
    <footer data-slot="mar-footer" className={MAR_CLS.footer}>
      <dl data-slot="mar-stats" className={MAR_CLS.statsList}>
        {stats.map((item, idx) => (
          <div key={item.id ?? `${item.label}-${idx}`} className={MAR_CLS.statCell}>
            <dt className={MAR_CLS.statTerm}>
              <RunStatGlyph icon={item.icon} />
              <span>{item.label}</span>
            </dt>
            <dd className={MAR_CLS.statValue}>{item.value}</dd>
          </div>
        ))}
      </dl>
      <button
        type="button"
        data-slot="mar-action-btn"
        onClick={isRunning ? onStop : onRestart}
        className={MAR_CLS.actionBtn}
      >
        {isRunning ? labels.stop : labels.restart}
      </button>
    </footer>
  );
}
