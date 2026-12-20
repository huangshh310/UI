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
    barClass: "bg-muted-foreground/65",
    dotClass: "bg-muted-foreground/75",
  },
  { key: "transcribe", label: "语音转写", barClass: "bg-trail", dotClass: "bg-trail-strong" },
  { key: "model", label: "模型推理", barClass: "bg-commit-release", dotClass: "bg-commit-release" },
  { key: "voice", label: "语音合成", barClass: "bg-success", dotClass: "bg-success" },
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

function WaveformBars({
  levels,
  paused,
  reducedMotion,
}: {
  levels: readonly VoiceLevelSample[];
  paused: boolean;
  reducedMotion: boolean;
}) {
  const transition = reducedMotion ? { duration: 0 } : { duration: 0.2 };
  return (
    <div
      aria-hidden="true"
      className="flex h-12 items-center justify-between gap-1 overflow-hidden px-1"
    >
      {levels.map((sample, index) => {
        const personH = Math.max(3, Math.round(Math.min(1, Math.max(0, sample.person)) * 18));
        const agentH = Math.max(3, Math.round(Math.min(1, Math.max(0, sample.agent)) * 18));
        return (
          <div
            className="flex h-full flex-1 flex-col items-center justify-center gap-0.5"
            key={index}
          >
            <motion.span
              animate={{ height: paused ? Math.max(3, Math.round(personH * 0.45)) : personH }}
              className="w-full max-w-1.5 rounded-full bg-muted-foreground/55"
              transition={transition}
            />
            <motion.span
              animate={{ height: paused ? Math.max(3, Math.round(agentH * 0.45)) : agentH }}
              className="w-full max-w-1.5 rounded-full bg-trail-strong"
              transition={transition}
            />
          </div>
        );
      })}
    </div>
  );
}

export function VoiceWaveformTrack(props: {
  levels: readonly VoiceLevelSample[];
  personName: string;
  agentName: string;
  responseMs?: number;
  overBudget: boolean;
  reducedMotion: boolean;
  paused: boolean;
}) {
  return (
    <div className="flex flex-col gap-2 rounded-lg border border-border/80 bg-muted/25 px-3 py-2.5">
      <div className="flex items-center justify-between text-[11px] text-muted-foreground">
        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-1.5">
            <span aria-hidden="true" className="size-2 rounded-full bg-muted-foreground/65" />
            <span>{props.personName}</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span aria-hidden="true" className="size-2 rounded-full bg-trail-strong" />
            <span>{props.agentName}</span>
          </span>
        </div>
        {typeof props.responseMs === "number" ? (
          <span className={voiceBudgetBadgeVariants({ over: props.overBudget })}>
            响应停顿 {props.responseMs} ms
          </span>
        ) : null}
      </div>
      <WaveformBars
        levels={props.levels}
        paused={props.paused}
        reducedMotion={props.reducedMotion}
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
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] tabular-nums">
      {segments.map((seg) => {
        const active = selectedKey === seg.key;
        return (
          <button
            aria-pressed={active}
            className={cn(
              "inline-flex cursor-pointer items-center gap-1.5 rounded px-1 py-0.5 transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring",
              active
                ? "bg-muted font-medium text-foreground"
                : "text-muted-foreground hover:text-foreground",
            )}
            key={seg.key}
            onClick={() => onSelectKey(active ? null : seg.key)}
            type="button"
          >
            <span aria-hidden="true" className={cn("size-2 rounded-full", seg.dotClass)} />
            <span>{seg.label}</span>
            <span className="text-foreground">{seg.ms} ms</span>
          </button>
        );
      })}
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
  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="font-medium tabular-nums text-foreground">{totalMs} ms 端到端</span>
        <span className={voiceBudgetBadgeVariants({ over })}>
          {over ? `超出预算 ${diff} ms` : `低于预算 ${Math.abs(diff)} ms`}
        </span>
      </div>
      <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-muted">
        {segments.map((seg) => {
          const pct = totalMs > 0 ? Math.max(4, (seg.ms / totalMs) * 100) : 0;
          const active = selectedKey === null || selectedKey === seg.key;
          return (
            <button
              aria-label={`${seg.label} ${seg.ms} ms`}
              aria-pressed={selectedKey === seg.key}
              className={cn(
                "h-full cursor-pointer transition-opacity focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring",
                seg.barClass,
                active ? "opacity-100" : "opacity-35",
              )}
              key={seg.key}
              onClick={() => onSelectKey(selectedKey === seg.key ? null : seg.key)}
              style={{ width: `${pct}%` }}
              type="button"
            />
          );
        })}
      </div>
      <LatencyLegend onSelectKey={onSelectKey} segments={segments} selectedKey={selectedKey} />
    </div>
  );
}
