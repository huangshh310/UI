"use client";

import { cn } from "@matt-ui/utils";
import { useEffect, useId, useState } from "react";
import { useReducedMotion } from "motion/react";
import {
  buildLatencySegments,
  computeMedianMs,
  VoiceLatencyPanel,
  VoiceWaveformTrack,
} from "./voice-session.latency.js";
import { VoiceSessionFooter, VoiceSessionHeader } from "./voice-session.parts.js";
import type {
  VoiceLatencyBreakdown,
  VoiceLevelSample,
  VoiceSessionProps,
  VoiceTurn,
} from "./voice-session.types.js";
import { voiceSessionVariants } from "./voice-session.variants.js";

const DEFAULT_LEVELS: readonly VoiceLevelSample[] = [
  { person: 0.25, agent: 0.1 },
  { person: 0.52, agent: 0.12 },
  { person: 0.78, agent: 0.15 },
  { person: 0.64, agent: 0.1 },
  { person: 0.35, agent: 0.12 },
  { person: 0.16, agent: 0.14 },
  { person: 0.1, agent: 0.22 },
  { person: 0.1, agent: 0.48 },
  { person: 0.12, agent: 0.82 },
  { person: 0.1, agent: 0.94 },
  { person: 0.14, agent: 0.72 },
  { person: 0.1, agent: 0.56 },
  { person: 0.1, agent: 0.42 },
  { person: 0.12, agent: 0.24 },
];

function TranscriptList({
  turns,
  personName,
  agentName,
}: {
  turns: readonly VoiceTurn[];
  personName: string;
  agentName: string;
}) {
  return (
    <ul aria-label="语音字幕记录" className="m-0 flex list-none flex-col gap-1.5 p-0 text-xs">
      {turns.slice(-3).map((turn) => (
        <li
          className="flex items-start gap-2 rounded-md border border-border/60 bg-background/70 px-2.5 py-1.5"
          key={turn.id}
        >
          <span
            className={cn(
              "mt-0.5 shrink-0 font-medium",
              turn.speaker === "agent" ? "text-trail-strong" : "text-muted-foreground",
            )}
          >
            {turn.speaker === "agent" ? agentName : personName}
          </span>
          <span className="min-w-0 flex-1 text-foreground">{turn.text}</span>
          {turn.interrupted ? (
            <span className="shrink-0 rounded bg-warning/15 px-1.5 py-0.5 text-[10px] font-medium text-warning">
              已打断
            </span>
          ) : null}
        </li>
      ))}
    </ul>
  );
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

function stripVoiceProps(props: VoiceSessionProps) {
  const {
    agent: _a,
    title: _t,
    subtitle: _st,
    personName: _pn,
    status: _s,
    turns: _tr,
    levels: _lv,
    budgetMs: _bm,
    paused: _p,
    defaultPaused: _dp,
    onPauseChange: _op,
    onBargeIn: _ob,
    settings: _se,
    showTranscript: _sh,
    durationLabel: _dl,
    surface: _sf,
    className: _cn,
    ...rest
  } = props;
  return rest;
}

function resolveLatestLatency(turns: readonly VoiceTurn[]) {
  let latest: VoiceTurn | undefined;
  for (let i = turns.length - 1; i >= 0; i -= 1) {
    if (turns[i]?.speaker === "agent") {
      latest = turns[i];
      break;
    }
  }
  const segments = buildLatencySegments(latest?.latency);
  const totalMs = latest?.responseMs ?? segments.reduce((sum, item) => sum + item.ms, 0);
  return { segments, totalMs };
}

function VoiceBody({
  props,
  paused,
  reducedMotion,
  selectedLatency,
  onSelectLatency,
}: {
  props: VoiceSessionProps;
  paused: boolean;
  reducedMotion: boolean;
  selectedLatency: keyof VoiceLatencyBreakdown | null;
  onSelectLatency: (key: keyof VoiceLatencyBreakdown | null) => void;
}) {
  const budgetMs = props.budgetMs ?? 800;
  const personName = props.personName ?? "你";
  const { segments, totalMs } = resolveLatestLatency(props.turns);
  const showTranscript = (props.showTranscript ?? true) && props.turns.length > 0;
  return (
    <div className="flex flex-col gap-3 px-4 py-3">
      {showTranscript ? (
        <TranscriptList agentName={props.agent.name} personName={personName} turns={props.turns} />
      ) : null}
      <VoiceWaveformTrack
        agentName={props.agent.name}
        levels={props.levels ?? DEFAULT_LEVELS}
        overBudget={totalMs > budgetMs}
        paused={paused}
        personName={personName}
        reducedMotion={reducedMotion}
        responseMs={totalMs > 0 ? totalMs : undefined}
      />
      {segments.length > 0 ? (
        <VoiceLatencyPanel
          budgetMs={budgetMs}
          onSelectKey={onSelectLatency}
          selectedKey={selectedLatency}
          segments={segments}
          totalMs={totalMs}
        />
      ) : null}
    </div>
  );
}

function useVoiceSessionState(props: VoiceSessionProps) {
  const [internalPaused, setInternalPaused] = useState(props.defaultPaused ?? false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [selectedLatency, setSelectedLatency] = useState<keyof VoiceLatencyBreakdown | null>(null);
  const paused = props.paused ?? internalPaused;
  useEscapeClose(settingsOpen, () => setSettingsOpen(false));
  const togglePause = () => {
    const next = !paused;
    if (props.paused === undefined) setInternalPaused(next);
    props.onPauseChange?.(next);
  };
  return {
    paused,
    settingsOpen,
    setSettingsOpen,
    selectedLatency,
    setSelectedLatency,
    togglePause,
  };
}

export function VoiceSession(props: VoiceSessionProps) {
  const reducedMotion = Boolean(useReducedMotion());
  const settingsId = useId();
  const state = useVoiceSessionState(props);
  const surface = props.surface ?? "clean";
  const canBargeIn = !state.paused && (props.status === "speaking" || props.status === "thinking");

  return (
    <div
      {...stripVoiceProps(props)}
      className={cn(voiceSessionVariants({ surface }), props.className)}
      data-slot="voice-session"
      data-surface={surface}
    >
      <VoiceSessionHeader
        agentColor={props.agent.color}
        agentName={props.agent.name}
        onCloseSettings={() => state.setSettingsOpen(false)}
        onToggleSettings={() => state.setSettingsOpen((prev) => !prev)}
        paused={state.paused}
        settings={props.settings}
        settingsId={settingsId}
        settingsOpen={state.settingsOpen}
        status={props.status}
        subtitle={props.subtitle}
        title={props.title}
        turnCount={props.turns.length}
      />
      <VoiceBody
        onSelectLatency={state.setSelectedLatency}
        paused={state.paused}
        props={props}
        reducedMotion={reducedMotion}
        selectedLatency={state.selectedLatency}
      />
      <VoiceSessionFooter
        canBargeIn={canBargeIn}
        durationLabel={props.durationLabel}
        onBargeIn={props.onBargeIn}
        onTogglePause={state.togglePause}
        p50Ms={computeMedianMs(props.turns)}
        paused={state.paused}
        turnCount={props.turns.length}
      />
    </div>
  );
}
