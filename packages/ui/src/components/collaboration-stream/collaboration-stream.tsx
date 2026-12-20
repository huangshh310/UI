"use client";

import { cn } from "@matt-ui/utils";
import { useMemo, useState } from "react";
import { DataState, resolveDataStatus, useAdaptedData } from "../data-state/index.js";
import { StreamComposer } from "./collaboration-stream.composer.js";
import {
  DEFAULT_COLLABORATION_STREAM_LABELS,
  defaultStreamFormatDate,
} from "./collaboration-stream.labels.js";
import { StreamLog } from "./collaboration-stream.log.js";
import { StreamPreview } from "./collaboration-stream.preview.js";
import { StreamTabs } from "./collaboration-stream.tabs.js";
import type {
  CollaborationStreamBaseProps,
  CollaborationStreamData,
  CollaborationStreamProps,
  StreamAgent,
  StreamAttachment,
  StreamMessage,
} from "./collaboration-stream.types.js";
import { collaborationStreamVariants, streamMotion } from "./collaboration-stream.variants.js";

const EMPTY_AGENTS: readonly StreamAgent[] = [];
const EMPTY_MESSAGES: readonly StreamMessage[] = [];

function nativeDivProps<TSource>(props: CollaborationStreamProps<TSource>) {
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
    task: _task,
    live: _live,
    selected: _selected,
    defaultSelected: _defaultSelected,
    onSelectedChange: _onSelectedChange,
    focusAgent: _focusAgent,
    defaultFocusAgent: _defaultFocusAgent,
    onFocusAgentChange: _onFocusAgentChange,
    onSend: _onSend,
    placeholder: _placeholder,
    logos: _logos,
    maxHeight: _maxHeight,
    formatDate: _formatDate,
    labels: _labels,
    className: _className,
    ...rest
  } = props;
  return rest;
}

function useStreamChoice(
  controlled: string | null | undefined,
  defaultValue: string | null | undefined,
  notify: ((id: string | null) => void) | undefined,
) {
  const [internal, setInternal] = useState<string | null>(defaultValue ?? null);
  const value = controlled === undefined ? internal : controlled;
  function change(next: string | null) {
    if (next === value) return;
    if (controlled === undefined) setInternal(next);
    notify?.(next);
  }
  return [value, change] as const;
}

function useStreamSelection(
  props: CollaborationStreamBaseProps,
  agents: readonly StreamAgent[],
  messages: readonly StreamMessage[],
) {
  const [selected, select] = useStreamChoice(
    props.selected,
    props.defaultSelected,
    props.onSelectedChange,
  );
  const [focus, setFocus] = useStreamChoice(
    props.focusAgent,
    props.defaultFocusAgent,
    props.onFocusAgentChange,
  );
  const active = focus === "you" || agents.some((a) => a.id === focus) ? focus : null;
  function pick(id: string | null) {
    setFocus(null);
    select(id);
  }
  function filter(id: string | null) {
    select(null);
    setFocus(id);
  }
  return {
    selected: messages.some((m) => m.id === selected) ? selected : null,
    active,
    pick,
    filter,
  };
}

function useStreamView<TSource>(props: CollaborationStreamProps<TSource>) {
  const adapted = useAdaptedData(props);
  const agents = adapted?.agents ?? EMPTY_AGENTS;
  const messages = adapted?.messages ?? EMPTY_MESSAGES;
  const status = resolveDataStatus(props.status, !adapted || messages.length === 0);
  const labels = useMemo(
    () => ({ ...DEFAULT_COLLABORATION_STREAM_LABELS, ...props.labels }),
    [props.labels],
  );
  const formatDate = props.formatDate ?? defaultStreamFormatDate;
  const selection = useStreamSelection(props, agents, messages);
  const [reply, setReply] = useState<StreamMessage | null>(null);
  const [file, setFile] = useState<{ message: StreamMessage; attachment: StreamAttachment } | null>(
    null,
  );
  const title = props.title ?? labels.defaultTitle;
  const label = props.task ? `${title} · ${props.task}` : title;
  const events = {
    agents,
    labels,
    formatDate,
    logos: props.logos,
    pick: selection.pick,
    reply: props.onSend ? setReply : undefined,
    preview: (message: StreamMessage, attachment: StreamAttachment) =>
      setFile({ message, attachment }),
  };
  return {
    agents,
    messages,
    status,
    labels,
    formatDate,
    selection,
    reply,
    setReply,
    file,
    setFile,
    label,
    events,
  };
}

function StreamDataRegion({
  props,
  view,
  live,
}: {
  props: CollaborationStreamBaseProps;
  view: ReturnType<typeof useStreamView>;
  live: boolean;
}) {
  return (
    <DataState
      status={view.status}
      error={props.error}
      onRetry={props.onRetry}
      loadingState={props.loadingState}
      emptyState={props.emptyState}
      errorState={props.errorState}
      labels={view.labels}
      skeletonRows={4}
    >
      <StreamLog
        messages={view.messages}
        label={view.label}
        live={live}
        maxHeight={props.maxHeight ?? 520}
        selected={view.selection.selected}
        active={view.selection.active}
        events={view.events}
      />
    </DataState>
  );
}

export function CollaborationStream<TSource = CollaborationStreamData>(
  props: CollaborationStreamProps<TSource>,
) {
  const view = useStreamView(props);
  const live = props.live ?? false;

  return (
    <div
      {...nativeDivProps(props)}
      aria-busy={view.status === "loading" || undefined}
      data-slot="collaboration-stream"
      data-status={view.status}
      className={cn(collaborationStreamVariants, props.className)}
    >
      <style>{streamMotion}</style>
      <StreamTabs
        label={view.label}
        agents={view.agents}
        live={live}
        active={view.selection.active}
        labels={view.labels}
        pick={view.selection.filter}
      />
      <StreamDataRegion props={props} view={view} live={live} />
      {props.onSend && (
        <StreamComposer
          agents={view.agents}
          reply={view.reply}
          labels={view.labels}
          onCancel={() => view.setReply(null)}
          onSend={props.onSend}
          placeholder={props.placeholder ?? view.labels.composerPlaceholder}
        />
      )}
      <StreamPreview
        agents={view.agents}
        message={view.file?.message}
        attachment={view.file?.attachment ?? null}
        labels={view.labels}
        formatDate={view.formatDate}
        onClose={() => view.setFile(null)}
      />
    </div>
  );
}
