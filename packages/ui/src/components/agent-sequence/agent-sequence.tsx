"use client";

import { cn } from "@matt-ui/utils";
import { useId, useMemo } from "react";
import {
  DataState,
  resolveDataStatus,
  useAdaptedData,
  type DataStatus,
} from "../data-state/index.js";
import { SequenceDiagram, SequenceHeader, type SequenceView } from "./agent-sequence.canvas.js";
import {
  DEFAULT_AGENT_SEQUENCE_LABELS,
  sequenceClock,
  sequenceDuration,
  sequenceModel,
  type SeqModel,
} from "./agent-sequence.model.js";
import { useSequenceSelection } from "./agent-sequence.state.js";
import type {
  AgentSequenceBaseProps,
  AgentSequenceData,
  AgentSequenceProps,
} from "./agent-sequence.types.js";
import { agentSequenceVariants, seqMotion } from "./agent-sequence.variants.js";

function nativeDivProps<TSource>(props: AgentSequenceProps<TSource>) {
  const {
    data: _data,
    adapter: _adapter,
    status: _status,
    error: _error,
    onRetry: _onRetry,
    loadingState: _loadingState,
    emptyState: _emptyState,
    errorState: _errorState,
    title: _title,
    running: _running,
    times: _times,
    selectedId: _selectedId,
    defaultSelectedId: _defaultSelectedId,
    onSelectedIdChange: _onSelectedIdChange,
    onSelect: _onSelect,
    formatTime: _formatTime,
    formatDuration: _formatDuration,
    palette: _palette,
    labels: _labels,
    className: _className,
    ...rest
  } = props;
  return rest;
}

function useSequenceRuntime(props: AgentSequenceBaseProps, data: AgentSequenceData | undefined) {
  const labels = useMemo(
    () => ({ ...DEFAULT_AGENT_SEQUENCE_LABELS, ...props.labels }),
    [props.labels],
  );
  const formatTime = props.formatTime ?? sequenceClock;
  const formatDuration = useMemo(
    () => props.formatDuration ?? ((ms: number) => sequenceDuration(ms, labels)),
    [props.formatDuration, labels],
  );
  const model = useMemo(
    () =>
      sequenceModel(
        data?.participants ?? [],
        data?.messages ?? [],
        formatTime,
        labels,
        props.palette,
      ),
    [data?.participants, data?.messages, formatTime, labels, props.palette],
  );
  const nav = useSequenceSelection(model, props);
  const showTimes = props.times ?? (!model.rows.length || model.elapsed !== undefined);
  return {
    labels,
    formatTime,
    formatDuration,
    model,
    nav,
    showTimes,
    running: props.running ?? true,
  };
}

function SequenceDataRegion({
  props,
  status,
  settled,
  view,
}: {
  props: AgentSequenceBaseProps;
  status: DataStatus;
  settled: SeqModel | null;
  view: Omit<SequenceView, "model">;
}) {
  return (
    <DataState
      status={status}
      error={props.error}
      onRetry={props.onRetry}
      loadingState={props.loadingState}
      emptyState={props.emptyState}
      errorState={props.errorState}
      labels={view.labels}
      skeletonRows={4}
    >
      {settled && <SequenceDiagram model={settled} {...view} />}
    </DataState>
  );
}

export function AgentSequence<TSource = AgentSequenceData>(props: AgentSequenceProps<TSource>) {
  const data = useAdaptedData(props);
  const status = resolveDataStatus(props.status, !data || data.participants.length === 0);
  const cardId = useId();
  const rt = useSequenceRuntime(props, data);
  const settled = status === "success" ? rt.model : null;
  const latest = settled?.rows.at(-1);

  return (
    <div
      data-slot="agent-sequence"
      data-status={status}
      aria-busy={status === "loading" || undefined}
      className={cn(agentSequenceVariants, props.className)}
      {...nativeDivProps(props)}
    >
      <style>{seqMotion}</style>
      {props.title && (
        <SequenceHeader
          title={props.title}
          model={settled}
          running={rt.running}
          format={rt.formatTime}
          labels={rt.labels}
        />
      )}
      <SequenceDataRegion
        props={props}
        status={status}
        settled={settled}
        view={{
          nav: rt.nav,
          cardId,
          running: rt.running,
          times: rt.showTimes,
          labels: rt.labels,
          formatDuration: rt.formatDuration,
        }}
      />
      <output aria-live="polite" className="sr-only">
        {latest && <span key={latest.message.id}>{latest.name}</span>}
      </output>
    </div>
  );
}
