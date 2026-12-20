"use client";

import {
  DataState,
  resolveDataStatus,
  useAdaptedData,
  type DataStatus,
} from "@matt-ui/ui/data-state";
import { cn } from "@matt-ui/utils";
import { useId, useMemo, useState } from "react";
import { AmbientGlow, AssistantHeader } from "./writing-assistant.chrome.js";
import { DEFAULT_WRITING_ASSISTANT_LABELS } from "./writing-assistant.model.js";
import { ChatTimeline, ComposerBar, EmptySuggestions } from "./writing-assistant.parts.js";
import type {
  WritingAssistantBaseProps,
  WritingAssistantData,
  WritingAssistantLabels,
  WritingAssistantProps,
} from "./writing-assistant.types.js";
import { waFrame, waInner, waRoot } from "./writing-assistant.variants.js";

function stripWritingProps<TSource>(raw: WritingAssistantProps<TSource>) {
  const {
    data: _d,
    adapter: _ad,
    status: _st,
    error: _er,
    onRetry: _or,
    loadingState: _ls,
    emptyState: _es,
    errorState: _ers,
    name: _n,
    tagline: _tg,
    greeting: _g,
    placeholder: _p,
    writing: _w,
    value: _v,
    defaultValue: _dv,
    onValueChange: _ov,
    dictating: _dt,
    defaultDictating: _ddt,
    onDictatingChange: _odt,
    onSend: _os,
    onReset: _ors,
    labels: _lb,
    surface: _sf,
    className: _cn,
    ...rest
  } = raw;
  return rest;
}

function useComposerControls(raw: WritingAssistantBaseProps) {
  const [innerValue, setInnerValue] = useState(raw.defaultValue ?? "");
  const [innerDictating, setInnerDictating] = useState(raw.defaultDictating ?? false);
  const value = raw.value !== undefined ? raw.value : innerValue;
  const dictating = raw.dictating !== undefined ? raw.dictating : innerDictating;

  const setValue = (next: string) => {
    if (raw.value === undefined) setInnerValue(next);
    raw.onValueChange?.(next);
  };

  const setDictating = (next: boolean) => {
    if (raw.dictating === undefined) setInnerDictating(next);
    raw.onDictatingChange?.(next);
  };

  const toggleDictate = raw.onDictatingChange ? () => setDictating(!dictating) : undefined;
  const submit = raw.onSend
    ? (text: string) => {
        const clean = text.trim();
        if (!clean || raw.writing) return;
        if (dictating && raw.onDictatingChange) setDictating(false);
        setValue("");
        raw.onSend?.(clean);
      }
    : undefined;

  return { value, setValue, dictating, toggleDictate, submit };
}

function isAssistantDataEmpty(data: WritingAssistantData | undefined): boolean {
  if (!data) return true;
  return data.messages.length === 0 && (data.suggestions?.length ?? 0) === 0;
}

function AssistantBody({
  raw,
  data,
  status,
  labels,
  onPickSuggestion,
}: {
  raw: WritingAssistantBaseProps;
  data: WritingAssistantData | undefined;
  status: DataStatus;
  labels: WritingAssistantLabels;
  onPickSuggestion?: (text: string) => void;
}) {
  const messages = data?.messages ?? [];
  const suggestions = data?.suggestions ?? [];
  return (
    <div data-slot="writing-assistant-body" className="relative z-[1] flex flex-1 flex-col">
      <DataState
        status={status}
        error={raw.error}
        onRetry={raw.onRetry}
        loadingState={raw.loadingState}
        emptyState={raw.emptyState}
        errorState={raw.errorState}
        labels={labels}
        skeletonRows={3}
        className="flex-1"
      >
        {messages.length > 0 ? (
          <ChatTimeline
            messages={messages}
            writing={Boolean(raw.writing)}
            writingLabel={labels.writing}
          />
        ) : (
          <EmptySuggestions
            greeting={raw.greeting ?? labels.greeting}
            suggestions={suggestions}
            onPick={onPickSuggestion}
          />
        )}
      </DataState>
    </div>
  );
}

function AssistantShell({
  raw,
  data,
  status,
  labels,
  titleId,
}: {
  raw: WritingAssistantBaseProps;
  data: WritingAssistantData | undefined;
  status: DataStatus;
  labels: WritingAssistantLabels;
  titleId: string;
}) {
  const controls = useComposerControls(raw);
  const hasEntries = status === "success" && (data?.messages.length ?? 0) > 0;
  const sendDraft = controls.submit ? () => controls.submit?.(controls.value) : undefined;

  return (
    <div className={waFrame}>
      <div className={waInner}>
        <AmbientGlow calm={hasEntries} />
        <AssistantHeader
          titleId={titleId}
          name={raw.name ?? labels.name}
          tagline={raw.tagline}
          resetLabel={labels.reset}
          showReset={hasEntries}
          onReset={raw.onReset}
        />
        <AssistantBody
          data={data}
          labels={labels}
          onPickSuggestion={controls.submit}
          raw={raw}
          status={status}
        />
        <ComposerBar
          dictating={controls.dictating}
          disabled={status === "loading" || Boolean(raw.writing)}
          labels={labels}
          onChange={controls.setValue}
          onSend={sendDraft}
          onToggleDictate={controls.toggleDictate}
          placeholder={raw.placeholder ?? labels.placeholder}
          value={controls.value}
        />
      </div>
    </div>
  );
}

export function WritingAssistant<TSource = WritingAssistantData>(
  raw: WritingAssistantProps<TSource>,
) {
  const data = useAdaptedData(raw);
  const status = resolveDataStatus(raw.status, isAssistantDataEmpty(data));
  const labels = useMemo(
    () => ({ ...DEFAULT_WRITING_ASSISTANT_LABELS, ...raw.labels }),
    [raw.labels],
  );
  const titleId = useId();

  return (
    <article
      {...stripWritingProps(raw)}
      aria-labelledby={titleId}
      aria-busy={status === "loading" || undefined}
      data-slot="writing-assistant"
      data-surface={raw.surface ?? "clean"}
      data-status={status}
      className={cn(waRoot, raw.className)}
    >
      <AssistantShell data={data} labels={labels} raw={raw} status={status} titleId={titleId} />
    </article>
  );
}
