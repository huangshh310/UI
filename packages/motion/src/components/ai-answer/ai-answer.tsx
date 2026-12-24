"use client";

import { DataState, resolveDataStatus, useAdaptedData } from "@matt-ui/ui/data-state";
import { useReducedMotion } from "motion/react";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  DEFAULT_AI_ANSWER_LABELS,
  DEFAULT_FEEDBACK_REASONS,
  omitAiAnswerProps,
  parseAiAnswer,
} from "./ai-answer.a-parser.js";
import { AnswerPhaseRow, AnswerSourcesRow } from "./ai-answer.b-sources.js";
import { AnswerBody } from "./ai-answer.c-body.js";
import { AnswerFollowUps, AnswerFooter } from "./ai-answer.d-footer.js";
import type {
  AiAnswerData,
  AiAnswerLabels,
  AiAnswerPhase,
  AiAnswerProps,
  AiAnswerSurface,
  AnswerCardContentProps,
  StreamOptions,
  StreamSnapshot,
} from "./ai-answer.types.js";
import {
  AI_ANSWER_CSS,
  ANS_CLS,
  ansCardClass,
  ansRootClass,
  ansStateWrapClass,
} from "./ai-answer.variants.js";

const DEFAULT_SPEED = 38;
const READING_DELAY_MS = 450;

function resolveStartPhase(opts: StreamOptions): AiAnswerPhase {
  const hasSources = (opts.data.sources?.length ?? 0) > 0;
  if (opts.data.phase === "writing" || !opts.animate || !hasSources) return "writing";
  return "reading";
}

function buildInitialStream(key: string, opts: StreamOptions): StreamSnapshot {
  const { data, totalWords, streaming, animate, reducedMotion } = opts;
  if (data.phase === "reading") return { key, phase: "reading", shown: 0 };
  if (data.phase === "stopped") return { key, phase: "stopped", shown: totalWords };
  if (data.phase === "done" || (!streaming && !animate)) {
    return { key, phase: "done", shown: totalWords };
  }
  if (reducedMotion) return { key, phase: streaming ? "writing" : "done", shown: totalWords };
  return { key, phase: resolveStartPhase(opts), shown: 0 };
}

function stepStreamSnapshot(
  prev: StreamSnapshot,
  runKey: string,
  totalWords: number,
  keepStreaming: boolean,
): StreamSnapshot {
  const base = prev.key === runKey ? prev : { key: runKey, phase: "writing" as const, shown: 0 };
  if (base.phase !== "writing") return base;
  const nextShown = Math.min(totalWords, base.shown + 1);
  const nextPhase = nextShown >= totalWords && !keepStreaming ? "done" : "writing";
  return { key: runKey, phase: nextPhase, shown: nextShown };
}

function resolveStreamState(
  state: StreamSnapshot,
  contentPrefix: string,
  runKey: string,
  dataPhase: AiAnswerPhase | undefined,
  initial: StreamSnapshot,
): StreamSnapshot {
  if (state.key === runKey) return state;
  const keepStopped =
    state.phase === "stopped" &&
    state.key.startsWith(contentPrefix) &&
    dataPhase !== "reading" &&
    dataPhase !== "writing";
  return keepStopped ? state : initial;
}

function useAnswerStream(opts: StreamOptions) {
  const { data, totalWords, streaming, animate, speed, reducedMotion } = opts;
  const contentPrefix = `${data.question}\u0000${data.answer}\u0000`;
  const runKey = `${contentPrefix}${data.phase ?? "auto"}\u0000${streaming ? 1 : 0}${animate ? 1 : 0}`;
  const initial = buildInitialStream(runKey, opts);
  const [state, setState] = useState<StreamSnapshot>(initial);
  const current = resolveStreamState(state, contentPrefix, runKey, data.phase, initial);
  const keepStreaming = streaming || data.phase === "writing";

  useEffect(() => {
    if (current.phase !== "reading" || data.phase === "reading") return;
    const timer = window.setTimeout(
      () => setState({ key: runKey, phase: "writing", shown: 0 }),
      READING_DELAY_MS,
    );
    return () => window.clearTimeout(timer);
  }, [data.phase, current.phase, runKey]);

  useEffect(() => {
    if (current.phase !== "writing" || reducedMotion || current.shown >= totalWords) return;
    const ms = Math.max(16, Math.round(1000 / Math.max(1, speed)));
    const timer = window.setInterval(() => {
      setState((prev) => stepStreamSnapshot(prev, runKey, totalWords, keepStreaming));
    }, ms);
    return () => window.clearInterval(timer);
  }, [current.phase, current.shown, totalWords, speed, keepStreaming, reducedMotion, runKey]);

  const stop = useCallback(() => {
    setState({ key: runKey, phase: "stopped", shown: current.shown });
  }, [runKey, current.shown]);

  return { phase: current.phase, visibleWords: current.shown, stop };
}

function buildCardContentProps<TSource>(
  props: AiAnswerProps<TSource>,
  data: AiAnswerData,
  surface: AiAnswerSurface,
  framed: boolean,
  reducedMotion: boolean,
  labels: AiAnswerLabels,
): AnswerCardContentProps {
  return {
    data,
    surface,
    framed,
    streaming: Boolean(props.streaming),
    animate: Boolean(props.animate),
    speed: props.speed ?? DEFAULT_SPEED,
    reducedMotion,
    labels,
    feedbackReasons: props.feedbackReasons ?? DEFAULT_FEEDBACK_REASONS,
    onFollowUp: props.onFollowUp,
    onRegenerate: props.onRegenerate,
    onStop: props.onStop,
    onFeedback: props.onFeedback,
    onCopy: props.onCopy,
  };
}

interface AnswerCardSectionsProps extends AnswerCardContentProps {
  parsed: ReturnType<typeof parseAiAnswer>;
  stream: ReturnType<typeof useAnswerStream>;
  litIndices: ReadonlySet<number>;
  onLitChange: (indices: readonly number[]) => void;
  onStop: () => void;
}

function AnswerCardSections(p: AnswerCardSectionsProps) {
  const sources = p.data.sources ?? [];
  const followUps = p.data.followUps ?? [];
  const isStreaming = p.stream.phase === "reading" || p.stream.phase === "writing";
  return (
    <>
      <AnswerSourcesRow
        sources={sources}
        litIndices={p.litIndices}
        labels={p.labels}
        onHighlightChange={p.onLitChange}
      />
      <AnswerPhaseRow phase={p.stream.phase} sourceCount={sources.length} labels={p.labels} />
      {p.stream.phase !== "reading" ? (
        <AnswerBody
          parsed={p.parsed}
          sources={sources}
          visibleWords={p.stream.visibleWords}
          isStreaming={isStreaming}
          animateWords={!p.reducedMotion && (p.animate || p.streaming)}
          litIndices={p.litIndices}
          labels={p.labels}
          onHighlightChange={p.onLitChange}
        />
      ) : null}
      {!isStreaming && followUps.length > 0 ? (
        <AnswerFollowUps followUps={followUps} labels={p.labels} onFollowUp={p.onFollowUp} />
      ) : null}
      <AnswerFooter
        key={`${p.data.question}::${p.data.answer}`}
        phase={p.stream.phase}
        durationText={p.data.durationText}
        plainText={p.parsed.plainText}
        feedbackReasons={p.feedbackReasons}
        labels={p.labels}
        reducedMotion={p.reducedMotion}
        onStop={p.onStop}
        onRegenerate={p.onRegenerate}
        onFeedback={p.onFeedback}
        onCopy={p.onCopy}
      />
    </>
  );
}

function AnswerCardContent(p: AnswerCardContentProps) {
  const parsed = useMemo(() => parseAiAnswer(p.data.answer), [p.data.answer]);
  const stream = useAnswerStream({
    data: p.data,
    totalWords: parsed.totalWords,
    streaming: p.streaming,
    animate: p.animate,
    speed: p.speed,
    reducedMotion: p.reducedMotion,
  });
  const [litList, setLitList] = useState<readonly number[]>([]);
  const litIndices = useMemo(() => new Set<number>(litList), [litList]);
  const handleStop = useCallback(() => {
    stream.stop();
    p.onStop?.();
  }, [stream, p]);

  return (
    <article
      data-slot="ans-card"
      data-phase={stream.phase}
      aria-label={p.data.question}
      className={ansCardClass(p.surface, p.framed)}
    >
      <h3 data-slot="ans-question" className={ANS_CLS.question}>
        {p.data.question}
      </h3>
      <AnswerCardSections
        {...p}
        parsed={parsed}
        stream={stream}
        litIndices={litIndices}
        onLitChange={setLitList}
        onStop={handleStop}
      />
    </article>
  );
}

export function AiAnswer<TSource = AiAnswerData>(props: AiAnswerProps<TSource>) {
  const surface = props.surface ?? "clean";
  const framed = props.framed ?? true;
  const reducedMotion = Boolean(useReducedMotion());
  const resolved = useAdaptedData<AiAnswerData, TSource>(props);
  const status = resolveDataStatus(props.status, resolved === undefined);
  const labels = useMemo<AiAnswerLabels>(
    () => ({ ...DEFAULT_AI_ANSWER_LABELS, ...props.labels }),
    [props.labels],
  );
  const cardProps = resolved
    ? buildCardContentProps(props, resolved, surface, framed, reducedMotion, labels)
    : null;

  return (
    <div
      data-slot="ai-answer"
      data-surface={surface}
      data-framed={framed ? "true" : "false"}
      data-status={status}
      aria-busy={status === "loading" || undefined}
      className={ansRootClass(props.className)}
      {...omitAiAnswerProps(props as AiAnswerProps<unknown>)}
    >
      <style>{AI_ANSWER_CSS}</style>
      <DataState
        status={status}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={labels}
        skeletonRows={4}
        className={ansStateWrapClass(surface, framed)}
      >
        {cardProps ? <AnswerCardContent {...cardProps} /> : null}
      </DataState>
    </div>
  );
}
