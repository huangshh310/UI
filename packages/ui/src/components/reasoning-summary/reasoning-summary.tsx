"use client";

import { cn } from "@matt-ui/utils";
import { type KeyboardEvent, useEffect, useId, useRef, useState } from "react";
import {
  aggregateKinds,
  aggregateModels,
  buildSummaryMarkdown,
  computeStepMs,
  formatDurationMs,
} from "./reasoning-summary.model.js";
import { ReasoningModelsList } from "./reasoning-summary.models.js";
import { ReasoningFooterPanels } from "./reasoning-summary.panels.js";
import {
  ReasoningKindGrid,
  ReasoningStepBar,
  ReasoningSummaryHeader,
} from "./reasoning-summary.sections.js";
import type { ReasoningMetricMode, ReasoningSummaryProps } from "./reasoning-summary.types.js";
import { reasoningSummaryStyles } from "./reasoning-summary.variants.js";

function extractSectionProps(props: ReasoningSummaryProps) {
  const {
    steps: _st,
    models: _m,
    sources: _sr,
    sourceCount: _sc,
    running: _r,
    estimate: _e,
    kinds: _k,
    agent: _a,
    defaultOpen: _do,
    surface: _sf,
    showMetrics: _sm,
    metricModes: _mm,
    defaultMetricMode: _dmm,
    copyable: _cp,
    onCopySummary: _ocs,
    className: _cn,
    ...rest
  } = props;
  return rest;
}

function useLiveStepElapsed(active: boolean): number {
  const [elapsed, setElapsed] = useState(1200);
  useEffect(() => {
    if (!active) return;
    const id = window.setInterval(() => setElapsed((prev) => prev + 100), 100);
    return () => window.clearInterval(id);
  }, [active]);
  return elapsed;
}

const KEY_OFFSETS: Record<string, number> = {
  ArrowRight: 1,
  ArrowLeft: -1,
  ArrowDown: 2,
  ArrowUp: -2,
};

function handleKindKeyNav(event: KeyboardEvent<HTMLButtonElement>, idx: number, total: number) {
  const parent = event.currentTarget.parentElement;
  if (!parent || total === 0) return;
  let nextIdx: number | null = null;
  if (event.key === "Home") nextIdx = 0;
  else if (event.key === "End") nextIdx = total - 1;
  else if (Object.hasOwn(KEY_OFFSETS, event.key))
    nextIdx = (idx + KEY_OFFSETS[event.key]! + total) % total;
  if (nextIdx === null) return;
  event.preventDefault();
  parent.querySelectorAll<HTMLButtonElement>("button")[nextIdx]?.focus();
}

function computeSummaryTotals(props: ReasoningSummaryProps, liveElapsedMs: number) {
  const kinds = aggregateKinds(props.steps, liveElapsedMs, props.kinds);
  const models = aggregateModels(props.models, props.steps, liveElapsedMs, props.kinds);
  const totalMs = props.steps.reduce((acc, s) => acc + computeStepMs(s, liveElapsedMs), 0);
  const totalTokens = models.reduce((acc, m) => acc + m.totalTokens, 0);
  const totalCost = models.reduce((acc, m) => acc + (m.model.cost ?? 0), 0);
  const sources = props.sources ?? [];
  return {
    kinds,
    models,
    totalMs,
    totalTokens,
    totalCost,
    sources,
    totalSourceCount: Math.max(sources.length, props.sourceCount ?? 0),
  };
}

function useReasoningSummaryState(props: ReasoningSummaryProps) {
  const hasRunning = Boolean(props.running || props.steps.some((s) => s.running));
  const liveElapsedMs = useLiveStepElapsed(hasRunning);
  const [lockedKind, setLockedKind] = useState<string | null>(null);
  const [hoverKind, setHoverKind] = useState<string | null>(null);
  const [hoverModel, setHoverModel] = useState<string | null>(null);
  const [expandedModelId, setExpandedModelId] = useState<string | null>(null);
  const [openPanel, setOpenPanel] = useState<"none" | "sources" | "steps">(
    props.defaultOpen ? "steps" : "none",
  );
  const [expandedStepId, setExpandedStepId] = useState<string | null>(null);
  const [metricMode, setMetricMode] = useState<ReasoningMetricMode>(
    props.defaultMetricMode ?? props.metricModes?.[0] ?? "time",
  );
  const [copied, setCopied] = useState(false);
  const totals = computeSummaryTotals(props, liveElapsedMs);

  return {
    ...totals,
    hasRunning,
    liveElapsedMs,
    lockedKind,
    setLockedKind,
    hoverKind,
    setHoverKind,
    hoverModel,
    setHoverModel,
    expandedModelId,
    setExpandedModelId,
    openPanel,
    setOpenPanel,
    expandedStepId,
    setExpandedStepId,
    metricMode,
    setMetricMode,
    copied,
    setCopied,
    focusKind: hoverKind ?? lockedKind,
    focusModel: hoverModel ?? expandedModelId,
  };
}

function useEscapeDismiss(rootRef: React.RefObject<HTMLElement | null>, onDismiss: () => void) {
  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const onKey = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape") onDismiss();
    };
    el.addEventListener("keydown", onKey);
    return () => el.removeEventListener("keydown", onKey);
  }, [rootRef, onDismiss]);
}

type SummaryState = ReturnType<typeof useReasoningSummaryState>;

function ReasoningSummaryTopBlock({
  props,
  st,
  onCopy,
}: {
  props: ReasoningSummaryProps;
  st: SummaryState;
  onCopy: () => void;
}) {
  return (
    <div data-slot="reasoning-summary-block">
      <ReasoningSummaryHeader
        agent={props.agent}
        running={st.hasRunning}
        totalMs={st.totalMs}
        totalTokens={st.totalTokens}
        totalCost={st.totalCost}
        showMetrics={Boolean(props.showMetrics)}
        metricModes={props.metricModes}
        metricMode={st.metricMode}
        onMetricModeChange={st.setMetricMode}
        copyable={Boolean(props.copyable)}
        copied={st.copied}
        onCopy={onCopy}
      />
      <ReasoningStepBar
        steps={props.steps}
        kinds={st.kinds}
        totalMs={st.totalMs}
        estimate={props.estimate}
        running={st.hasRunning}
        liveElapsedMs={st.liveElapsedMs}
        customKinds={props.kinds}
        focusKind={st.focusKind}
        focusModel={st.focusModel}
      />
      <ReasoningKindGrid
        kinds={st.kinds}
        customKinds={props.kinds}
        lockedKind={st.lockedKind}
        focusKind={st.focusKind}
        focusModel={st.focusModel}
        onToggleKind={(k) => st.setLockedKind(st.lockedKind === k ? null : k)}
        onHoverKind={st.setHoverKind}
        onKeyDown={(e, idx) => handleKindKeyNav(e, idx, st.kinds.length)}
      />
    </div>
  );
}

function ReasoningSummaryContent({
  props,
  st,
  baseId,
  onCopy,
}: {
  props: ReasoningSummaryProps;
  st: SummaryState;
  baseId: string;
  onCopy: () => void;
}) {
  return (
    <>
      <ReasoningSummaryTopBlock props={props} st={st} onCopy={onCopy} />
      <ReasoningModelsList
        models={st.models}
        metricMode={st.metricMode}
        expandedModelId={st.expandedModelId}
        focusKind={st.focusKind}
        focusModel={st.focusModel}
        baseId={baseId}
        onToggleModel={(id) => st.setExpandedModelId(st.expandedModelId === id ? null : id)}
        onHoverModel={st.setHoverModel}
      />
      <ReasoningFooterPanels
        baseId={baseId}
        sources={st.sources}
        totalSourceCount={st.totalSourceCount}
        steps={props.steps}
        models={props.models ?? []}
        customKinds={props.kinds}
        liveElapsedMs={st.liveElapsedMs}
        lockedKind={st.lockedKind}
        metricMode={st.metricMode}
        openPanel={st.openPanel}
        expandedStepId={st.expandedStepId}
        onTogglePanel={(p) => st.setOpenPanel(st.openPanel === p ? "none" : p)}
        onToggleStep={(id) => st.setExpandedStepId(st.expandedStepId === id ? null : id)}
      />
    </>
  );
}

export function ReasoningSummary(props: ReasoningSummaryProps) {
  const baseId = useId();
  const rootRef = useRef<HTMLElement | null>(null);
  const st = useReasoningSummaryState(props);
  useEscapeDismiss(rootRef, () => {
    st.setExpandedModelId(null);
    st.setOpenPanel("none");
    st.setLockedKind(null);
  });

  const handleCopy = () => {
    const md = buildSummaryMarkdown({
      totalMs: st.totalMs,
      steps: props.steps,
      models: st.models,
      sources: st.sources,
      customKinds: props.kinds,
      liveElapsedMs: st.liveElapsedMs,
    });
    if (typeof navigator !== "undefined" && navigator.clipboard?.writeText)
      void navigator.clipboard.writeText(md);
    props.onCopySummary?.(md);
    st.setCopied(true);
    window.setTimeout(() => st.setCopied(false), 1800);
  };

  return (
    <section
      ref={rootRef}
      data-slot="reasoning-summary"
      data-surface={props.surface ?? "clean"}
      className={cn("font-sans [&_*]:box-border", props.className)}
      {...extractSectionProps(props)}
    >
      <style>{reasoningSummaryStyles}</style>
      <ReasoningSummaryContent props={props} st={st} baseId={baseId} onCopy={handleCopy} />
      <p className="sr-only" aria-live="polite">
        {st.hasRunning
          ? "正在推理"
          : `推理完成，总耗时 ${formatDurationMs(st.totalMs, true)}，共 ${props.steps.length} 步`}
      </p>
    </section>
  );
}
