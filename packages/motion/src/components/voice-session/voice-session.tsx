"use client";

import {
  DataState,
  resolveDataStatus,
  useAdaptedData,
  type DataStatus,
} from "@matt-ui/ui/data-state";
import { cn } from "@matt-ui/utils";
import { useReducedMotion } from "motion/react";
import { useEffect, useId, useMemo, useState } from "react";
import { TranscriptList, VoiceLatencyPanel, VoiceWaveformTrack } from "./voice-session.latency.js";
import {
  computeMedianMs,
  DEFAULT_VOICE_SESSION_LABELS,
  FLAT_LEVELS,
  formatVoiceDuration,
  formatVoiceLatency,
  resolveLatestLatency,
  type VoiceView,
} from "./voice-session.model.js";
import { AgentPixelGlyph, VoiceSessionFooter, VoiceSessionHeader } from "./voice-session.parts.js";
import type {
  VoiceLatencyStage,
  VoiceSessionBaseProps,
  VoiceSessionData,
  VoiceSessionProps,
} from "./voice-session.types.js";
import { voiceSessionVariants } from "./voice-session.variants.js";

const OWN_KEYS = new Set(
  "data adapter status error onRetry loadingState emptyState errorState title subtitle budgetMs paused defaultPaused onPauseChange onBargeIn settings onSettingChange settingsOpen defaultSettingsOpen onSettingsOpenChange showTranscript surface formatLatency formatDuration labels className".split(
    " ",
  ),
);

function stripVoiceProps<TSource>(props: VoiceSessionProps<TSource>) {
  const rest: Record<string, unknown> = {};
  for (const [key, val] of Object.entries(props)) {
    if (!OWN_KEYS.has(key)) rest[key] = val;
  }
  return rest;
}

function useEscapeClose(active: boolean, onClose: () => void) {
  useEffect(() => {
    if (!active) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [active, onClose]);
}

interface VoiceBodyProps {
  data: VoiceSessionData;
  budgetMs: number;
  showTranscript: boolean;
  paused: boolean;
  reducedMotion: boolean;
  selectedLatency: VoiceLatencyStage | null;
  onSelectLatency: (key: VoiceLatencyStage | null) => void;
  view: VoiceView;
}

function VoiceBody({
  data,
  budgetMs,
  showTranscript,
  paused,
  reducedMotion,
  selectedLatency,
  onSelectLatency,
  view,
}: VoiceBodyProps) {
  const { segments, totalMs } = useMemo(
    () => resolveLatestLatency(data.turns, view.labels),
    [data.turns, view.labels],
  );
  return (
    <div data-slot="voice-session-body" className="flex flex-col gap-3 px-4 py-2.5">
      {showTranscript && data.turns.length > 0 ? (
        <TranscriptList
          agentMarker={<AgentPixelGlyph color={data.agent.color} compact />}
          agentName={data.agent.name}
          turns={data.turns}
          view={view}
        />
      ) : null}
      <VoiceWaveformTrack
        agentMarker={<AgentPixelGlyph color={data.agent.color} compact />}
        agentName={data.agent.name}
        levels={data.levels ?? FLAT_LEVELS}
        overBudget={totalMs > budgetMs}
        paused={paused}
        personName={view.labels.person}
        reducedMotion={reducedMotion}
        responseMs={totalMs > 0 ? totalMs : undefined}
        view={view}
      />
      {segments.length > 0 ? (
        <VoiceLatencyPanel
          budgetMs={budgetMs}
          onSelectKey={onSelectLatency}
          selectedKey={selectedLatency}
          segments={segments}
          totalMs={totalMs}
          view={view}
        />
      ) : null}
    </div>
  );
}

function useVoiceSessionState(props: VoiceSessionBaseProps) {
  const [internalPaused, setInternalPaused] = useState(props.defaultPaused ?? false);
  const [internalSettingsOpen, setInternalSettingsOpen] = useState(
    props.defaultSettingsOpen ?? false,
  );
  const [selectedLatency, setSelectedLatency] = useState<VoiceLatencyStage | null>(null);
  const paused = props.paused ?? internalPaused;
  const settingsOpen = props.settingsOpen ?? internalSettingsOpen;
  const setSettingsOpen = (next: boolean) => {
    if (props.settingsOpen === undefined) setInternalSettingsOpen(next);
    props.onSettingsOpenChange?.(next);
  };
  useEscapeClose(settingsOpen, () => setSettingsOpen(false));
  const togglePause = props.onPauseChange
    ? () => {
        const next = !paused;
        if (props.paused === undefined) setInternalPaused(next);
        props.onPauseChange?.(next);
      }
    : undefined;
  return {
    paused,
    settingsOpen,
    setSettingsOpen,
    selectedLatency,
    setSelectedLatency,
    togglePause,
  };
}

function useVoiceView(
  props: Pick<VoiceSessionBaseProps, "labels" | "formatLatency" | "formatDuration">,
): VoiceView {
  const labels = useMemo(
    () => ({ ...DEFAULT_VOICE_SESSION_LABELS, ...props.labels }),
    [props.labels],
  );
  return {
    labels,
    formatLatency: props.formatLatency ?? formatVoiceLatency,
    formatDuration: props.formatDuration ?? formatVoiceDuration,
  };
}

interface InnerProps {
  props: VoiceSessionBaseProps;
  data?: VoiceSessionData;
  status: DataStatus;
  state: ReturnType<typeof useVoiceSessionState>;
  view: VoiceView;
  settingsId: string;
  reducedMotion: boolean;
}

function VoiceSessionDataRegion({
  props,
  settled,
  status,
  state,
  view,
  reducedMotion,
}: Omit<InnerProps, "data" | "settingsId"> & { settled?: VoiceSessionData }) {
  return (
    <DataState
      className="px-4 py-4"
      emptyState={props.emptyState}
      error={props.error}
      errorState={props.errorState}
      labels={view.labels}
      loadingState={props.loadingState}
      onRetry={props.onRetry}
      skeletonRows={4}
      status={status}
    >
      {settled ? (
        <VoiceBody
          budgetMs={props.budgetMs ?? 800}
          data={settled}
          onSelectLatency={state.setSelectedLatency}
          paused={state.paused}
          reducedMotion={reducedMotion}
          selectedLatency={state.selectedLatency}
          showTranscript={props.showTranscript ?? true}
          view={view}
        />
      ) : null}
    </DataState>
  );
}

const canBargeInSession = (paused: boolean, settled?: VoiceSessionData): boolean =>
  !paused && (settled?.state === "speaking" || settled?.state === "thinking");

function VoiceSessionInner(ctx: InnerProps) {
  const { props, data, status, state, view, settingsId, reducedMotion } = ctx;
  const settled = status === "success" ? data : undefined;
  const p50Ms = useMemo(() => (settled ? computeMedianMs(settled.turns) : null), [settled]);

  return (
    <>
      <VoiceSessionHeader
        agentColor={settled?.agent.color}
        agentName={settled?.agent.name}
        onCloseSettings={() => state.setSettingsOpen(false)}
        onSettingChange={props.onSettingChange}
        onToggleSettings={() => state.setSettingsOpen(!state.settingsOpen)}
        paused={state.paused}
        sessionState={settled?.state}
        settings={props.settings}
        settingsId={settingsId}
        settingsOpen={state.settingsOpen}
        subtitle={props.subtitle}
        title={props.title}
        turnCount={settled?.turns.length}
        view={view}
      />
      <VoiceSessionDataRegion
        props={props}
        reducedMotion={reducedMotion}
        settled={settled}
        state={state}
        status={status}
        view={view}
      />
      {settled && (
        <VoiceSessionFooter
          canBargeIn={canBargeInSession(state.paused, settled)}
          durationMs={settled.durationMs}
          onBargeIn={props.onBargeIn}
          onTogglePause={state.togglePause}
          p50Ms={p50Ms}
          paused={state.paused}
          turnCount={settled.turns.length}
          view={view}
        />
      )}
    </>
  );
}

export function VoiceSession<TSource = VoiceSessionData>(props: VoiceSessionProps<TSource>) {
  const data = useAdaptedData(props);
  const status = resolveDataStatus(props.status, data === undefined);
  const reducedMotion = Boolean(useReducedMotion());
  const settingsId = useId();
  const state = useVoiceSessionState(props);
  const view = useVoiceView(props);
  const surface = props.surface ?? "clean";
  const inner = (
    <VoiceSessionInner
      data={data}
      props={props}
      reducedMotion={reducedMotion}
      settingsId={settingsId}
      state={state}
      status={status}
      view={view}
    />
  );

  return (
    <div
      {...stripVoiceProps(props)}
      aria-busy={status === "loading" || undefined}
      className={cn(voiceSessionVariants({ surface }), props.className)}
      data-slot="voice-session"
      data-status={status}
      data-surface={surface}
    >
      {surface === "classic" ? (
        <div className="mt-1.5 flex flex-col overflow-hidden rounded-[14px] bg-card ring-1 ring-border/75">
          {inner}
        </div>
      ) : (
        inner
      )}
    </div>
  );
}
