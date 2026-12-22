import { cn } from "@matt-ui/utils";
import { motion } from "motion/react";
import type { ReactNode } from "react";
import type { LatencySegmentItem, VoiceView } from "./voice-session.model.js";
import type { VoiceLatencyStage, VoiceLevelSample, VoiceTurn } from "./voice-session.types.js";
import { voiceBudgetBadgeVariants } from "./voice-session.variants.js";

export function TranscriptList({
  turns,
  agentName,
  agentMarker,
  view,
}: {
  turns: readonly VoiceTurn[];
  agentName: string;
  agentMarker: ReactNode;
  view: VoiceView;
}) {
  return (
    <ul
      data-slot="voice-session-transcript"
      aria-label={view.labels.transcript}
      className="m-0 flex list-none flex-col gap-2 p-0 text-xs"
    >
      {turns.slice(-3).map((turn) => (
        <li className="flex items-start gap-3 leading-relaxed" key={turn.id}>
          <span className="mt-0.5 flex w-16 shrink-0 items-center gap-1.5 text-[11px] font-medium text-muted-foreground">
            {turn.speaker === "agent" ? (
              agentMarker
            ) : (
              <span aria-hidden="true" className="size-3 shrink-0 rounded-full bg-foreground/75" />
            )}
            <span className="truncate">
              {turn.speaker === "agent" ? agentName : view.labels.person}
            </span>
          </span>
          <span className="min-w-0 flex-1 text-foreground">{turn.text}</span>
          {turn.interrupted ? (
            <span className="shrink-0 rounded bg-warning/15 px-1.5 py-0.5 text-[10px] font-medium text-warning">
              {view.labels.interrupted}
            </span>
          ) : null}
        </li>
      ))}
    </ul>
  );
}

function WaveformLane({
  label,
  values,
  barClass,
  marker,
  paused,
  reducedMotion,
}: {
  label: string;
  values: readonly number[];
  barClass: string;
  marker: ReactNode;
  paused: boolean;
  reducedMotion: boolean;
}) {
  const transition = reducedMotion ? { duration: 0 } : { duration: 0.16 };
  return (
    <div className="flex items-center gap-3">
      <span className="flex w-16 shrink-0 items-center gap-1.5 text-[11px] font-medium text-muted-foreground">
        {marker}
        <span className="truncate">{label}</span>
      </span>
      <div aria-hidden="true" className="relative flex h-6 min-w-0 flex-1 items-center gap-[2px]">
        <span className="pointer-events-none absolute inset-x-0 top-1/2 border-t border-dotted border-border" />
        {values.map((val, idx) => {
          const clamped = Math.min(1, Math.max(0, val));
          const active = clamped > 0.08;
          const h = active ? Math.max(4, Math.round(clamped * 20)) : 2;
          const finalH = paused ? Math.max(2, Math.round(h * 0.4)) : h;
          return (
            <motion.span
              animate={{ scaleY: finalH / 20, opacity: active ? 0.92 : 0.25 }}
              className={cn(
                "relative z-[1] h-5 w-[2px] flex-1 origin-center rounded-full",
                barClass,
              )}
              key={idx}
              transition={transition}
            />
          );
        })}
      </div>
    </div>
  );
}

export function VoiceWaveformTrack(props: {
  levels: readonly VoiceLevelSample[];
  personName: string;
  agentName: string;
  agentMarker: ReactNode;
  responseMs?: number;
  overBudget: boolean;
  reducedMotion: boolean;
  paused: boolean;
  view: VoiceView;
}) {
  const personVals = props.levels.map((s) => s.person);
  const agentVals = props.levels.map((s) => s.agent);
  const personDot = (
    <span aria-hidden="true" className="size-3 shrink-0 rounded-full bg-foreground/75" />
  );
  return (
    <div data-slot="voice-session-waveform" className="flex flex-col gap-1 py-1">
      <WaveformLane
        barClass="bg-foreground/70"
        label={props.personName}
        marker={personDot}
        paused={props.paused}
        reducedMotion={props.reducedMotion}
        values={personVals}
      />
      {typeof props.responseMs === "number" ? (
        <div className="flex justify-end pr-1">
          <span
            className={cn(
              "text-[11px] font-semibold tabular-nums",
              props.overBudget ? "text-destructive" : "text-trail-strong",
            )}
          >
            {props.view.formatLatency(props.responseMs)}
          </span>
        </div>
      ) : null}
      <WaveformLane
        barClass="bg-trail-strong"
        label={props.agentName}
        marker={props.agentMarker}
        paused={props.paused}
        reducedMotion={props.reducedMotion}
        values={agentVals}
      />
    </div>
  );
}

function LatencyLegend({
  segments,
  selectedKey,
  onSelectKey,
  view,
}: {
  segments: readonly LatencySegmentItem[];
  selectedKey: VoiceLatencyStage | null;
  onSelectKey: (key: VoiceLatencyStage | null) => void;
  view: VoiceView;
}) {
  return (
    <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-[11px] tabular-nums sm:grid-cols-3">
      {segments.map((seg) => {
        const active = selectedKey === seg.key;
        return (
          <button
            aria-pressed={active}
            className={cn(
              "flex cursor-pointer items-center justify-between gap-1.5 rounded border-0 bg-transparent px-1 py-0.5 text-left font-sans transition-colors focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring",
              active
                ? "bg-muted font-medium text-foreground"
                : "text-muted-foreground hover:text-foreground",
            )}
            key={seg.key}
            onClick={() => onSelectKey(active ? null : seg.key)}
            type="button"
          >
            <span className="inline-flex items-center gap-1.5">
              <span aria-hidden="true" className={cn("size-2 rounded-full", seg.dotClass)} />
              <span>{seg.label}</span>
            </span>
            <span className="font-medium text-foreground">{view.formatLatency(seg.ms)}</span>
          </button>
        );
      })}
    </div>
  );
}

function LatencyMeterBar({
  segments,
  scaleMax,
  budgetLeftPct,
  selectedKey,
  onSelectKey,
  view,
}: {
  segments: readonly LatencySegmentItem[];
  scaleMax: number;
  budgetLeftPct: number;
  selectedKey: VoiceLatencyStage | null;
  onSelectKey: (key: VoiceLatencyStage | null) => void;
  view: VoiceView;
}) {
  return (
    <div className="relative flex h-1.5 w-full items-center rounded-full bg-muted/80">
      <div className="flex h-full w-full items-center gap-[2px] overflow-hidden rounded-full">
        {segments.map((seg) => {
          const pct = Math.max(2, (seg.ms / scaleMax) * 100);
          const active = selectedKey === null || selectedKey === seg.key;
          return (
            <button
              aria-label={`${seg.label} ${view.formatLatency(seg.ms)}`}
              aria-pressed={selectedKey === seg.key}
              className={cn(
                "h-full cursor-pointer rounded-full border-0 p-0 transition-opacity focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring",
                seg.barClass,
                active ? "opacity-100" : "opacity-30",
              )}
              key={seg.key}
              onClick={() => onSelectKey(selectedKey === seg.key ? null : seg.key)}
              style={{ width: `${pct}%` }}
              type="button"
            />
          );
        })}
      </div>
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -top-1 h-3.5 border-l-2 border-foreground/45"
        style={{ left: `${budgetLeftPct}%` }}
      />
    </div>
  );
}

interface LatencyPanelProps {
  segments: readonly LatencySegmentItem[];
  totalMs: number;
  budgetMs: number;
  selectedKey: VoiceLatencyStage | null;
  onSelectKey: (key: VoiceLatencyStage | null) => void;
  view: VoiceView;
}

export function VoiceLatencyPanel({
  segments,
  totalMs,
  budgetMs,
  selectedKey,
  onSelectKey,
  view,
}: LatencyPanelProps) {
  const diff = totalMs - budgetMs;
  const over = diff > 0;
  const scaleMax = Math.max(totalMs, budgetMs, 1) * 1.12;
  const budgetLeftPct = Math.min(96, Math.max(8, (budgetMs / scaleMax) * 100));
  const { labels, formatLatency } = view;
  const budgetText = over
    ? labels.overBudget(formatLatency(diff))
    : labels.underBudget(formatLatency(Math.abs(diff)));

  return (
    <div
      data-slot="voice-session-latency"
      className="flex flex-col gap-2.5 border-t border-border/60 pt-3"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <span className="text-sm font-semibold tracking-tight tabular-nums text-foreground">
          {labels.endToEnd(formatLatency(totalMs))}
        </span>
        <span className={voiceBudgetBadgeVariants({ over })}>{budgetText}</span>
      </div>
      <LatencyMeterBar
        budgetLeftPct={budgetLeftPct}
        onSelectKey={onSelectKey}
        scaleMax={scaleMax}
        segments={segments}
        selectedKey={selectedKey}
        view={view}
      />
      <LatencyLegend
        onSelectKey={onSelectKey}
        segments={segments}
        selectedKey={selectedKey}
        view={view}
      />
    </div>
  );
}
