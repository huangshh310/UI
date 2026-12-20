"use client";

import { DataState, resolveDataStatus, useAdaptedData } from "@matt-ui/ui/data-state";
import { cn } from "@matt-ui/utils";
import { motion } from "motion/react";
import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { StreamFooter } from "./response-stream.footer.js";
import {
  DEFAULT_RESPONSE_STREAM_LABELS,
  bufferStreamingText,
  defaultFormatStreamValue,
  latestCompletedSentence,
  parseStreamBlocks,
} from "./response-stream.parse.js";
import { AgentMark, StreamBody } from "./response-stream.parts.js";
import { SteerStrip } from "./response-stream.steer.js";
import type {
  ResponseAgent,
  ResponseFeedback,
  ResponseStreamBaseProps,
  ResponseStreamData,
  ResponseStreamLabels,
  ResponseStreamProps,
  ResponseStreamStatus,
} from "./response-stream.types.js";
import { streamIndent, streamRoot } from "./response-stream.variants.js";

const DEFAULT_AGENT: ResponseAgent = { id: "assistant", name: "Assistant" };

const motionQuery =
  typeof window === "undefined" ? null : window.matchMedia("(prefers-reduced-motion: reduce)");

function subscribeMotion(listener: () => void) {
  motionQuery?.addEventListener("change", listener);
  return () => motionQuery?.removeEventListener("change", listener);
}

function useReducedMotionPref() {
  return useSyncExternalStore(
    subscribeMotion,
    () => motionQuery?.matches ?? false,
    () => false,
  );
}

function isEditableTarget(target: EventTarget | null) {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  return target.isContentEditable || tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT";
}

function useEscToStop(enabled: boolean, onStop?: () => void) {
  useEffect(() => {
    if (!enabled || !onStop) return;
    const handleKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || event.defaultPrevented) return;
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      if (isEditableTarget(event.target)) return;
      onStop();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [enabled, onStop]);
}

function useDismissAnimation(reduced: boolean, onDismiss?: () => void) {
  const [dismissing, setDismissing] = useState(false);
  useEffect(() => {
    if (!dismissing) return;
    const timer = window.setTimeout(() => onDismiss?.(), reduced ? 0 : 180);
    return () => window.clearTimeout(timer);
  }, [dismissing, reduced, onDismiss]);
  return { dismissing, startDismiss: onDismiss ? () => setDismissing(true) : undefined };
}

function useFeedbackState(props: ResponseStreamBaseProps) {
  const [inner, setInner] = useState<ResponseFeedback>(props.defaultFeedback ?? null);
  const value = props.feedback !== undefined ? props.feedback : inner;
  const hasHandler = Boolean(props.onFeedbackChange || props.onFeedback);
  const select = hasHandler
    ? (next: ResponseFeedback) => {
        if (props.feedback === undefined) setInner(next);
        props.onFeedbackChange?.(next);
        props.onFeedback?.(next);
      }
    : undefined;
  return { feedback: value, onFeedbackSelect: select };
}

function getAnnouncement(
  streamStatus: ResponseStreamStatus,
  text: string,
  labels: ResponseStreamLabels,
  error?: string,
) {
  if (streamStatus === "stopped") return labels.announcedStopped;
  if (streamStatus === "failed") return labels.announcedFailed(error);
  if (streamStatus === "done") return labels.announcedDone;
  return latestCompletedSentence(text);
}

function StreamHeader({
  agent,
  streaming,
  reduced,
  labels,
}: {
  agent: ResponseAgent;
  streaming: boolean;
  reduced: boolean;
  labels: ResponseStreamLabels;
}) {
  return (
    <header data-slot="response-stream-header" className="mb-1 flex min-h-5 items-center gap-2">
      <AgentMark agent={agent} streaming={streaming} reduced={reduced} />
      <span className="truncate text-[0.8125rem] leading-5 font-semibold text-card-foreground">
        {agent.name}
      </span>
      {streaming && (
        <span className="text-xs leading-4 text-muted-foreground">{labels.generating}</span>
      )}
    </header>
  );
}

function nativeArticleProps<TSource>(props: ResponseStreamProps<TSource>) {
  const {
    data: _data,
    adapter: _adapter,
    status: _status,
    error: _error,
    onRetry: _onRetry,
    loadingState: _loadingState,
    emptyState: _emptyState,
    errorState: _errorState,
    streamStatus: _streamStatus,
    agent: _agent,
    showRate: _showRate,
    surface: _surface,
    escToStop: _escToStop,
    feedback: _feedback,
    defaultFeedback: _defaultFeedback,
    onFeedbackChange: _onFeedbackChange,
    onFeedback: _onFeedback,
    formatValue: _formatValue,
    labels: _labels,
    onStop: _onStop,
    onContinue: _onContinue,
    onDismiss: _onDismiss,
    onRemoveSteer: _onRemoveSteer,
    onSteer: _onSteer,
    onCopy: _onCopy,
    onRegenerate: _onRegenerate,
    className: _className,
    ...rest
  } = props;
  return rest;
}

function useStreamDerived(
  data: ResponseStreamData | undefined,
  status: "loading" | "empty" | "error" | "success",
  streamStatus: ResponseStreamStatus,
  streaming: boolean,
  labels: ResponseStreamLabels,
) {
  const text = data?.text ?? "";
  const shown = useMemo(() => bufferStreamingText(text, streaming), [text, streaming]);
  const blocks = useMemo(
    () => parseStreamBlocks(shown, data?.bends, labels.bendDefault),
    [shown, data?.bends, labels.bendDefault],
  );
  const note = useMemo(
    () => (status === "success" ? getAnnouncement(streamStatus, shown, labels, data?.error) : ""),
    [status, streamStatus, shown, labels, data?.error],
  );
  return { text, blocks, note };
}

function resolveAgentAndFormat(
  props: ResponseStreamBaseProps,
  data: ResponseStreamData | undefined,
) {
  return {
    agent: props.agent ?? data?.agent ?? DEFAULT_AGENT,
    formatValue: props.formatValue ?? defaultFormatStreamValue,
    escToStop: props.escToStop ?? true,
  };
}

function resolveStreamFlags(
  props: ResponseStreamBaseProps,
  data: ResponseStreamData | undefined,
  status: "loading" | "empty" | "error" | "success",
) {
  const streamStatus: ResponseStreamStatus = props.streamStatus ?? data?.streamStatus ?? "done";
  const streaming = status === "success" && streamStatus === "streaming";
  const steers = status === "success" ? (data?.steer ?? []) : [];
  return { streamStatus, streaming, busy: status === "loading" || streaming, steers };
}

function useStreamModel<TSource>(props: ResponseStreamProps<TSource>) {
  const data = useAdaptedData(props);
  const status = resolveDataStatus(props.status, data === undefined);
  const flags = resolveStreamFlags(props, data, status);
  const meta = resolveAgentAndFormat(props, data);
  const labels = useMemo(
    () => ({ ...DEFAULT_RESPONSE_STREAM_LABELS, ...props.labels }),
    [props.labels],
  );
  const reduced = useReducedMotionPref();
  useEscToStop(flags.streaming && meta.escToStop, props.onStop);
  const dismiss = useDismissAnimation(reduced, props.onDismiss);
  const feedbackState = useFeedbackState(props);
  const derived = useStreamDerived(data, status, flags.streamStatus, flags.streaming, labels);
  return {
    data,
    status,
    labels,
    reduced,
    ...flags,
    ...meta,
    ...dismiss,
    ...feedbackState,
    ...derived,
  };
}

function StreamDataRegion({
  m,
  props,
}: {
  m: ReturnType<typeof useStreamModel>;
  props: ResponseStreamBaseProps;
}) {
  return (
    <div className={streamIndent}>
      <DataState
        status={m.status}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={m.labels}
        skeletonRows={3}
      >
        <StreamBody
          blocks={m.blocks}
          streaming={m.streaming}
          reduced={m.reduced}
          labels={m.labels}
        />
        {m.streamStatus === "failed" && m.data?.error && (
          <p className="m-0 mt-2 text-xs leading-5 text-destructive">{m.data.error}</p>
        )}
        <StreamFooter
          streamStatus={m.streamStatus}
          text={m.text}
          meta={m.data?.meta}
          showRate={props.showRate ?? false}
          escToStop={m.escToStop}
          feedback={m.feedback}
          labels={m.labels}
          formatValue={m.formatValue}
          onStop={props.onStop}
          onContinue={props.onContinue}
          onRetry={props.onRetry}
          onDismissStart={m.startDismiss}
          onSteer={props.onSteer}
          onCopy={props.onCopy}
          onRegenerate={props.onRegenerate}
          onFeedbackSelect={m.onFeedbackSelect}
        />
      </DataState>
    </div>
  );
}

function dismissMotion(dismissing: boolean, reduced: boolean) {
  return {
    animate: dismissing ? { opacity: 0, y: reduced ? 0 : -4 } : { opacity: 1, y: 0 },
    transition: { duration: reduced ? 0 : 0.18, ease: "easeOut" as const },
  };
}

export function ResponseStream<TSource = ResponseStreamData>(props: ResponseStreamProps<TSource>) {
  const m = useStreamModel(props);
  const articleProps = nativeArticleProps(props);
  const motionProps = dismissMotion(m.dismissing, m.reduced);

  return (
    <article
      {...articleProps}
      data-slot="response-stream"
      data-surface={props.surface ?? "clean"}
      data-status={m.status}
      data-stream-status={m.streamStatus}
      aria-label={articleProps["aria-label"] ?? m.labels.articleAriaLabel(m.agent.name)}
      aria-busy={m.busy ? "true" : "false"}
      className={cn(streamRoot, props.className)}
    >
      <motion.div animate={motionProps.animate} transition={motionProps.transition}>
        <SteerStrip items={m.steers} labels={m.labels} onRemove={props.onRemoveSteer} />
        <StreamHeader
          agent={m.agent}
          streaming={m.streaming}
          reduced={m.reduced}
          labels={m.labels}
        />
        <StreamDataRegion m={m} props={props} />
        <output className="sr-only" aria-live="polite" aria-atomic="true">
          {m.note}
        </output>
      </motion.div>
    </article>
  );
}
