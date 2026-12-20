import { cn } from "@matt-ui/utils";
import { motion } from "motion/react";
import type { VoiceLatencyBreakdown, VoiceLevelSample, VoiceTurn } from "./voice-session.types.js";
import { voiceBudgetBadgeVariants } from "./voice-session.variants.js";

export interface LatencySegmentItem {
  key: keyof VoiceLatencyBreakdown;
  label: string;
  ms: number;
  barClass: string;
  dotClass: string;
}

const LATENCY_META: readonly Omit<LatencySegmentItem, "ms">[] = [
  {
    key: "endpoint",
    label: "端点检测",
    barClass: "bg-muted-foreground/50",
    dotClass: "bg-muted-foreground/65",
  },
  {
    key: "transcribe",
    label: "语音转写",
    barClass: "bg-context-file",
    dotClass: "bg-context-file",
  },
  { key: "model", label: "模型推理", barClass: "bg-trail", dotClass: "bg-trail-strong" },
  {
    key: "voice",
    label: "语音合成",
    barClass: "bg-commit-release",
    dotClass: "bg-commit-release",
  },
  { key: "network", label: "网络传输", barClass: "bg-warning", dotClass: "bg-warning" },
];

export function buildLatencySegments(latency?: VoiceLatencyBreakdown): LatencySegmentItem[] {
  if (!latency) return [];
  return LATENCY_META.flatMap((meta) => {
    const ms = latency[meta.key] ?? 0;
    return ms > 0 ? [{ ...meta, ms }] : [];
  });
}

export function computeMedianMs(turns: readonly VoiceTurn[]): number | null {
  const vals = turns
    .map((t) => t.responseMs)
    .filter((v): v is number => typeof v === "number" && v > 0);
  // oxlint-disable-next-line unicorn/no-array-sort -- tsconfig 编译目标为 ES2022，不含 toSorted 类型声明
  vals.sort((a, b) => a - b);
  if (vals.length === 0) return null;
  const mid = Math.floor(vals.length / 2);
  return vals.length % 2 === 1 ? vals[mid]! : Math.round((vals[mid - 1]! + vals[mid]!) / 2);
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
  marker: React.ReactNode;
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
              animate={{ height: finalH, opacity: active ? 0.92 : 0.25 }}
              className={cn("relative z-[1] w-[2px] flex-1 rounded-full", barClass)}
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
  agentMarker: React.ReactNode;
  responseMs?: number;
  overBudget: boolean;
  reducedMotion: boolean;
  paused: boolean;
}) {
  const personVals = props.levels.map((s) => s.person);
  const agentVals = props.levels.map((s) => s.agent);
  const personDot = (
    <span aria-hidden="true" className="size-3 shrink-0 rounded-full bg-foreground/75" />
  );
  return (
    <div className="flex flex-col gap-1 py-1">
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
            {props.responseMs} ms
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
}: {
  segments: readonly LatencySegmentItem[];
  selectedKey: keyof VoiceLatencyBreakdown | null;
  onSelectKey: (key: keyof VoiceLatencyBreakdown | null) => void;
}) {
  return (
    <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-[11px] tabular-nums sm:grid-cols-3">
      {segments.map((seg) => {
        const active = selectedKey === seg.key;
        return (
          <button
            aria-pressed={active}
            className={cn(
              "flex cursor-pointer items-center justify-between gap-1.5 rounded px-1 py-0.5 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring",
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
            <span className="font-medium text-foreground">{seg.ms} ms</span>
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
}: {
  segments: readonly LatencySegmentItem[];
  scaleMax: number;
  budgetLeftPct: number;
  selectedKey: keyof VoiceLatencyBreakdown | null;
  onSelectKey: (key: keyof VoiceLatencyBreakdown | null) => void;
}) {
  return (
    <div className="relative flex h-1.5 w-full items-center rounded-full bg-muted/80">
      <div className="flex h-full w-full items-center gap-[2px] overflow-hidden rounded-full">
        {segments.map((seg) => {
          const pct = Math.max(2, (seg.ms / scaleMax) * 100);
          const active = selectedKey === null || selectedKey === seg.key;
          return (
            <button
              aria-label={`${seg.label} ${seg.ms} ms`}
              aria-pressed={selectedKey === seg.key}
              className={cn(
                "h-full cursor-pointer rounded-full transition-opacity focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring",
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

export function VoiceLatencyPanel({
  segments,
  totalMs,
  budgetMs,
  selectedKey,
  onSelectKey,
}: {
  segments: readonly LatencySegmentItem[];
  totalMs: number;
  budgetMs: number;
  selectedKey: keyof VoiceLatencyBreakdown | null;
  onSelectKey: (key: keyof VoiceLatencyBreakdown | null) => void;
}) {
  const diff = totalMs - budgetMs;
  const over = diff > 0;
  const scaleMax = Math.max(totalMs, budgetMs, 1) * 1.12;
  const budgetLeftPct = Math.min(96, Math.max(8, (budgetMs / scaleMax) * 100));

  return (
    <div className="flex flex-col gap-2.5 border-t border-border/60 pt-3">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <span className="text-sm font-semibold tracking-tight tabular-nums text-foreground">
          {totalMs} ms 端到端
        </span>
        <span className={voiceBudgetBadgeVariants({ over })}>
          {over ? `超出预算 ${diff} ms` : `低于预算 ${Math.abs(diff)} ms`}
        </span>
      </div>
      <LatencyMeterBar
        budgetLeftPct={budgetLeftPct}
        onSelectKey={onSelectKey}
        scaleMax={scaleMax}
        segments={segments}
        selectedKey={selectedKey}
      />
      <LatencyLegend onSelectKey={onSelectKey} segments={segments} selectedKey={selectedKey} />
    </div>
  );
}
