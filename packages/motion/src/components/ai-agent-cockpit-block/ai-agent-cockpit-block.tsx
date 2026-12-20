"use client";

import { DataState, resolveDataStatus, useAdaptedData } from "@matt-ui/ui/data-state";
import { cn } from "@matt-ui/utils";
import { useMemo, useState } from "react";
import { AiReasoning } from "../ai-reasoning/index.js";
import { DEFAULT_AI_AGENT_COCKPIT_LABELS } from "./ai-agent-cockpit-block.model.js";
import {
  CockpitComposerBar,
  CockpitHeader,
  CockpitVoicePanel,
} from "./ai-agent-cockpit-block.parts.js";
import type {
  AiAgentCockpitBlockBaseProps,
  AiAgentCockpitBlockProps,
  AiAgentCockpitData,
  AiAgentCockpitLabels,
  AiCockpitMode,
} from "./ai-agent-cockpit-block.types.js";
import { COCKPIT_SURFACE_CLASS } from "./ai-agent-cockpit-block.variants.js";

function nativeDivProps<TSource>(props: AiAgentCockpitBlockProps<TSource>) {
  const {
    data: _data,
    adapter: _adapter,
    status: _status,
    error: _error,
    onRetry: _onRetry,
    loadingState: _loadingState,
    emptyState: _emptyState,
    errorState: _errorState,
    mode: _mode,
    defaultMode: _defaultMode,
    onModeChange: _onModeChange,
    voiceActive: _voiceActive,
    defaultVoiceActive: _defaultVoiceActive,
    onVoiceActiveChange: _onVoiceActiveChange,
    draft: _draft,
    defaultDraft: _defaultDraft,
    onDraftChange: _onDraftChange,
    variant: _variant,
    title: _title,
    subtitle: _subtitle,
    compact: _compact,
    placeholder: _placeholder,
    formatValue: _formatValue,
    labels: _labels,
    onRunPrompt: _onRunPrompt,
    onRefresh: _onRefresh,
    className: _className,
    ...rest
  } = props;
  return rest;
}

function useCockpitState(props: AiAgentCockpitBlockBaseProps) {
  const initialMode = props.defaultMode ?? "chat";
  const [innerMode, setInnerMode] = useState<AiCockpitMode>(initialMode);
  const [innerVoice, setInnerVoice] = useState<boolean>(
    props.defaultVoiceActive ?? initialMode === "voice",
  );
  const [innerDraft, setInnerDraft] = useState<string>(props.defaultDraft ?? "");

  const mode = props.mode ?? innerMode;
  const voiceActive = props.voiceActive ?? innerVoice;
  const draft = props.draft ?? innerDraft;

  const setVoice = (next: boolean) => {
    if (props.voiceActive === undefined) setInnerVoice(next);
    props.onVoiceActiveChange?.(next);
  };

  const setMode = (next: AiCockpitMode) => {
    if (props.mode === undefined) setInnerMode(next);
    props.onModeChange?.(next);
    setVoice(next === "voice");
  };

  const setDraft = (next: string) => {
    if (props.draft === undefined) setInnerDraft(next);
    props.onDraftChange?.(next);
  };

  const runPrompt = (text: string) => {
    if (!props.onRunPrompt) return;
    setDraft("");
    props.onRunPrompt(text, mode);
  };

  return { mode, voiceActive, draft, setMode, setVoice, setDraft, runPrompt };
}

type CockpitState = ReturnType<typeof useCockpitState>;

const CockpitContent = ({
  data,
  state,
  labels,
  placeholder,
  hasComposer,
}: {
  data: AiAgentCockpitData;
  state: CockpitState;
  labels: AiAgentCockpitLabels;
  placeholder?: string;
  hasComposer: boolean;
}) => (
  <>
    <div className="grid grid-cols-1 gap-5 @2xl:grid-cols-2 @2xl:gap-0">
      <div data-slot="cockpit-reasoning" className="@2xl:pr-5">
        <AiReasoning
          variant="inline"
          phase={state.mode === "research" ? "thinking" : "completed"}
          data={data.reasoningSteps}
          duration={data.reasoningDuration}
          tokens={data.reasoningTokens}
          defaultExpanded
          className="max-w-none"
        />
      </div>
      <CockpitVoicePanel
        voiceActive={state.voiceActive}
        data={data}
        labels={labels}
        onVoiceChange={state.setVoice}
      />
    </div>
    {hasComposer && (
      <CockpitComposerBar
        draft={state.draft}
        quickPrompts={data.quickPrompts}
        lastPrompt={data.lastPrompt}
        placeholder={placeholder}
        labels={labels}
        onDraftChange={state.setDraft}
        onRun={state.runPrompt}
      />
    )}
  </>
);

const CockpitDataRegion = ({
  props,
  data,
  dataStatus,
  state,
  labels,
}: {
  props: AiAgentCockpitBlockBaseProps;
  data: AiAgentCockpitData | undefined;
  dataStatus: ReturnType<typeof resolveDataStatus>;
  state: CockpitState;
  labels: AiAgentCockpitLabels;
}) => (
  <DataState
    status={dataStatus}
    error={props.error}
    onRetry={props.onRetry}
    loadingState={props.loadingState}
    emptyState={props.emptyState}
    errorState={props.errorState}
    labels={labels}
    skeletonRows={4}
  >
    {data && (
      <CockpitContent
        data={data}
        state={state}
        labels={labels}
        placeholder={props.placeholder}
        hasComposer={Boolean(props.onRunPrompt)}
      />
    )}
  </DataState>
);

export function AiAgentCockpitBlock<TSource = AiAgentCockpitData>(
  props: AiAgentCockpitBlockProps<TSource>,
) {
  const data = useAdaptedData(props);
  const dataStatus = resolveDataStatus(props.status, data === undefined);
  const variant = props.variant ?? "default";
  const labels = useMemo(
    () => ({ ...DEFAULT_AI_AGENT_COCKPIT_LABELS, ...props.labels }),
    [props.labels],
  );
  const state = useCockpitState(props);

  return (
    <div
      {...nativeDivProps(props)}
      aria-busy={dataStatus === "loading" || undefined}
      data-slot="ai-agent-cockpit-block"
      data-variant={variant}
      data-status={dataStatus}
      className={cn(
        "@container relative flex w-full flex-col overflow-hidden rounded-xl border border-solid text-card-foreground",
        props.compact ? "gap-4 p-4" : "gap-5 p-6",
        COCKPIT_SURFACE_CLASS[variant],
        props.className,
      )}
    >
      <CockpitHeader
        title={props.title ?? labels.defaultTitle}
        subtitle={props.subtitle}
        mode={state.mode}
        tokens={data?.tokens}
        showMetrics={dataStatus === "success"}
        refreshing={dataStatus === "loading"}
        formatValue={props.formatValue}
        labels={labels}
        onModeChange={state.setMode}
        onRefresh={props.onRefresh}
      />
      <CockpitDataRegion
        props={props}
        data={data}
        dataStatus={dataStatus}
        state={state}
        labels={labels}
      />
    </div>
  );
}
