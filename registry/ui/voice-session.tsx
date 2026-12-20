// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

import { cn } from "@/lib/utils";
import {
  Check,
  Clock,
  Gauge,
  Hand,
  MessageSquare,
  Pause,
  Play,
  SlidersHorizontal,
} from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { type ComponentProps, useEffect, useId, useState } from "react";

export function voiceSessionVariants({
  surface = "clean",
}: { surface?: VoiceSessionSurface } = {}) {
  return cn(
    "relative flex w-full flex-col overflow-hidden text-card-foreground",
    surface === "classic"
      ? "rounded-[20px] bg-muted/55 p-1.5 pt-0 ring-1 ring-border/80"
      : "rounded-2xl border border-border/80 bg-card shadow-[var(--ui-shadow-sm)]",
  );
}

const STATUS_TONE_CLASSES: Record<VoiceSessionStatus | "paused", string> = {
  connecting: "bg-muted text-muted-foreground",
  listening: "bg-trail/12 text-trail-strong",
  thinking: "bg-trail/12 text-trail-strong",
  speaking: "bg-success/12 text-success",
  ended: "bg-muted text-muted-foreground",
  paused: "bg-muted text-muted-foreground",
};

export function voiceStatusBadgeVariants({
  tone = "listening",
}: { tone?: VoiceSessionStatus | "paused" } = {}) {
  return cn(
    "inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 text-[11px] font-medium tabular-nums",
    STATUS_TONE_CLASSES[tone],
  );
}

export function voiceBudgetBadgeVariants({ over = false }: { over?: boolean } = {}) {
  return cn(
    "inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-medium tabular-nums",
    over ? "bg-destructive/12 text-destructive" : "bg-muted text-muted-foreground",
  );
}
export type VoiceSessionSurface = "clean" | "classic";

export type VoiceSessionStatus = "connecting" | "listening" | "thinking" | "speaking" | "ended";

export interface VoiceAgent {
  id: string;
  name: string;
  color?: string;
}

export interface VoiceLatencyBreakdown {
  endpoint?: number;
  transcribe?: number;
  model?: number;
  voice?: number;
  network?: number;
}

export interface VoiceTurn {
  id: string;
  speaker: "person" | "agent";
  text: string;
  interrupted?: boolean;
  responseMs?: number;
  latency?: VoiceLatencyBreakdown;
}

export interface VoiceLevelSample {
  person: number;
  agent: number;
}

export interface VoiceSettingOption {
  id: string;
  label: string;
  active?: boolean;
  onSelect?: () => void;
}

export interface VoiceSettingsSection {
  id: string;
  label: string;
  options: readonly VoiceSettingOption[];
}

export interface VoiceSessionProps extends Omit<ComponentProps<"div">, "children"> {
  agent: VoiceAgent;
  title?: string;
  subtitle?: string;
  personName?: string;
  status: VoiceSessionStatus;
  turns: readonly VoiceTurn[];
  levels?: readonly VoiceLevelSample[];
  budgetMs?: number;
  paused?: boolean;
  defaultPaused?: boolean;
  onPauseChange?: (paused: boolean) => void;
  onBargeIn?: () => void;
  settings?: readonly VoiceSettingsSection[];
  showTranscript?: boolean;
  durationLabel?: string;
  surface?: VoiceSessionSurface;
}
interface LatencySegmentItem {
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

function buildLatencySegments(latency?: VoiceLatencyBreakdown): LatencySegmentItem[] {
  if (!latency) return [];
  return LATENCY_META.flatMap((meta) => {
    const ms = latency[meta.key] ?? 0;
    return ms > 0 ? [{ ...meta, ms }] : [];
  });
}

function computeMedianMs(turns: readonly VoiceTurn[]): number | null {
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

function VoiceWaveformTrack(props: {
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

function VoiceLatencyPanel({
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
const STATUS_LABELS: Record<VoiceSessionStatus, string> = {
  connecting: "连接中",
  listening: "聆听中",
  thinking: "思考中",
  speaking: "回复中",
  ended: "已结束",
};

function AgentPixelGlyph({ color, compact = false }: { color?: string; compact?: boolean }) {
  const fill = color ?? "var(--ui-trail-strong)";
  const opacities = [0.4, 1, 0.4, 1, 0.35, 1, 0.4, 1, 0.4];
  return (
    <span
      aria-hidden="true"
      className={cn(
        "inline-grid shrink-0 grid-cols-3 gap-[1.5px]",
        compact ? "size-3" : "size-3.5",
      )}
    >
      {opacities.map((opacity, idx) => (
        <span className="rounded-[1px]" key={idx} style={{ backgroundColor: fill, opacity }} />
      ))}
    </span>
  );
}

function VoiceSettingsPopover({
  id,
  sections,
  onClose,
}: {
  id: string;
  sections: readonly VoiceSettingsSection[];
  onClose: () => void;
}) {
  return (
    <dialog
      aria-label="语音会话设置"
      className="inset-auto end-0 start-auto top-8 z-20 m-0 w-56 rounded-xl border border-border bg-popover p-2 text-popover-foreground shadow-[var(--ui-shadow-md)]"
      id={id}
      open
    >
      <div className="flex flex-col gap-2">
        {sections.map((section) => (
          <div className="flex flex-col gap-1" key={section.id}>
            <div className="px-2 text-[11px] font-medium text-muted-foreground">
              {section.label}
            </div>
            {section.options.map((opt) => (
              <button
                aria-pressed={Boolean(opt.active)}
                className={cn(
                  "flex w-full cursor-pointer items-center justify-between rounded-md px-2 py-1.5 text-left text-xs transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                  opt.active
                    ? "bg-muted font-medium text-foreground"
                    : "text-muted-foreground hover:bg-muted/60 hover:text-foreground",
                )}
                key={opt.id}
                onClick={() => {
                  opt.onSelect?.();
                  onClose();
                }}
                type="button"
              >
                <span>{opt.label}</span>
                {opt.active ? (
                  <Check aria-hidden="true" className="size-3.5 text-trail-strong" />
                ) : null}
              </button>
            ))}
          </div>
        ))}
      </div>
    </dialog>
  );
}

function SettingsTrigger({
  settings,
  settingsId,
  settingsOpen,
  onToggle,
  onClose,
}: {
  settings: readonly VoiceSettingsSection[];
  settingsId: string;
  settingsOpen: boolean;
  onToggle: () => void;
  onClose: () => void;
}) {
  return (
    <div className="relative">
      <button
        aria-controls={settingsId}
        aria-expanded={settingsOpen}
        aria-label="语音会话设置"
        className="inline-flex size-7 cursor-pointer items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted/70 hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        onClick={onToggle}
        type="button"
      >
        <SlidersHorizontal aria-hidden="true" className="size-3.5" />
      </button>
      {settingsOpen ? (
        <VoiceSettingsPopover id={settingsId} onClose={onClose} sections={settings} />
      ) : null}
    </div>
  );
}

interface VoiceHeaderProps {
  agentName: string;
  agentColor?: string;
  title?: string;
  subtitle?: string;
  status: VoiceSessionStatus;
  paused: boolean;
  turnCount: number;
  settings?: readonly VoiceSettingsSection[];
  settingsOpen: boolean;
  onToggleSettings: () => void;
  onCloseSettings: () => void;
  settingsId: string;
}

function VoiceSessionHeader(props: VoiceHeaderProps) {
  const badgeTone = props.paused ? "paused" : props.status;
  const badgeText = props.paused ? "已暂停" : STATUS_LABELS[props.status];
  return (
    <div className="flex flex-col gap-2.5 px-4 pt-3.5 pb-1">
      <div className="flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2">
          <AgentPixelGlyph color={props.agentColor} />
          <span className="truncate text-sm font-semibold text-foreground">
            {props.title ?? props.agentName}
          </span>
          {props.subtitle ? (
            <span className="hidden truncate text-xs text-muted-foreground sm:inline">
              {props.subtitle}
            </span>
          ) : null}
        </div>
        {props.settings && props.settings.length > 0 ? (
          <SettingsTrigger
            onClose={props.onCloseSettings}
            onToggle={props.onToggleSettings}
            settings={props.settings}
            settingsId={props.settingsId}
            settingsOpen={props.settingsOpen}
          />
        ) : null}
      </div>
      <div className="flex items-center gap-2">
        <span className="text-xs font-semibold tabular-nums text-foreground">
          第 {Math.max(1, props.turnCount)} 轮
        </span>
        <output className={voiceStatusBadgeVariants({ tone: badgeTone })}>
          <span>{badgeText}</span>
        </output>
      </div>
    </div>
  );
}

function FooterMetrics({
  durationLabel,
  turnCount,
  p50Ms,
}: {
  durationLabel?: string;
  turnCount: number;
  p50Ms: number | null;
}) {
  const pillCls =
    "inline-flex items-center gap-1 rounded-md bg-muted/65 px-2 py-1 text-[11px] font-medium tabular-nums text-muted-foreground";
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {durationLabel ? (
        <span className={pillCls}>
          <Clock aria-hidden="true" className="size-3" />
          <span>{durationLabel}</span>
        </span>
      ) : null}
      <span className={pillCls}>
        <MessageSquare aria-hidden="true" className="size-3" />
        <span>{turnCount} 轮对话</span>
      </span>
      {p50Ms !== null ? (
        <span className={pillCls}>
          <Gauge aria-hidden="true" className="size-3" />
          <span>P50 {p50Ms} ms</span>
        </span>
      ) : null}
    </div>
  );
}

function VoiceSessionFooter({
  durationLabel,
  turnCount,
  p50Ms,
  paused,
  canBargeIn,
  onTogglePause,
  onBargeIn,
}: {
  durationLabel?: string;
  turnCount: number;
  p50Ms: number | null;
  paused: boolean;
  canBargeIn: boolean;
  onTogglePause: () => void;
  onBargeIn?: () => void;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/60 px-4 py-2.5 text-xs">
      <FooterMetrics durationLabel={durationLabel} p50Ms={p50Ms} turnCount={turnCount} />
      <div className="flex items-center gap-1.5">
        <button
          aria-pressed={paused}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-border bg-card px-2.5 py-1 text-xs font-medium text-foreground transition-colors hover:bg-muted/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          onClick={onTogglePause}
          type="button"
        >
          {paused ? (
            <Play aria-hidden="true" className="size-3" />
          ) : (
            <Pause aria-hidden="true" className="size-3" />
          )}
          <span>{paused ? "继续" : "暂停"}</span>
        </button>
        {onBargeIn ? (
          <button
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-foreground px-2.5 py-1 text-xs font-medium text-background transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-45"
            disabled={!canBargeIn}
            onClick={onBargeIn}
            type="button"
          >
            <Hand aria-hidden="true" className="size-3" />
            <span>插话</span>
          </button>
        ) : null}
      </div>
    </div>
  );
}
const DEFAULT_LEVELS: readonly VoiceLevelSample[] = Array.from({ length: 42 }, (_, idx) => {
  const personActive = idx >= 22 && idx <= 38;
  const agentActive = idx >= 3 && idx <= 20;
  return {
    person: personActive ? 0.22 + ((idx * 19) % 72) / 100 : 0.04,
    agent: agentActive ? 0.25 + ((idx * 23) % 70) / 100 : 0.04,
  };
});

function TranscriptList({
  turns,
  personName,
  agentName,
  agentColor,
}: {
  turns: readonly VoiceTurn[];
  personName: string;
  agentName: string;
  agentColor?: string;
}) {
  return (
    <ul aria-label="语音字幕记录" className="m-0 flex list-none flex-col gap-2 p-0 text-xs">
      {turns.slice(-3).map((turn) => (
        <li className="flex items-start gap-3 leading-relaxed" key={turn.id}>
          <span className="mt-0.5 flex w-16 shrink-0 items-center gap-1.5 text-[11px] font-medium text-muted-foreground">
            {turn.speaker === "agent" ? (
              <AgentPixelGlyph color={agentColor} compact />
            ) : (
              <span aria-hidden="true" className="size-3 shrink-0 rounded-full bg-foreground/75" />
            )}
            <span className="truncate">{turn.speaker === "agent" ? agentName : personName}</span>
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
    <div className="flex flex-col gap-3 px-4 py-2.5">
      {showTranscript ? (
        <TranscriptList
          agentColor={props.agent.color}
          agentName={props.agent.name}
          personName={personName}
          turns={props.turns}
        />
      ) : null}
      <VoiceWaveformTrack
        agentMarker={<AgentPixelGlyph color={props.agent.color} compact />}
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

function VoiceSessionInner({
  props,
  state,
  settingsId,
  reducedMotion,
}: {
  props: VoiceSessionProps;
  state: ReturnType<typeof useVoiceSessionState>;
  settingsId: string;
  reducedMotion: boolean;
}) {
  const canBargeIn = !state.paused && (props.status === "speaking" || props.status === "thinking");
  return (
    <>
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
    </>
  );
}

export function VoiceSession(props: VoiceSessionProps) {
  const reducedMotion = Boolean(useReducedMotion());
  const settingsId = useId();
  const state = useVoiceSessionState(props);
  const surface = props.surface ?? "clean";
  const inner = (
    <VoiceSessionInner
      props={props}
      reducedMotion={reducedMotion}
      settingsId={settingsId}
      state={state}
    />
  );

  return (
    <div
      {...stripVoiceProps(props)}
      className={cn(voiceSessionVariants({ surface }), props.className)}
      data-slot="voice-session"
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
