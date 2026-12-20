// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

import { cn } from "@/lib/utils";
import { Check, Hand, Pause, Play, SlidersHorizontal } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { type ComponentProps, useEffect, useId, useState } from "react";

export function voiceSessionVariants({
  surface = "clean",
}: { surface?: VoiceSessionSurface } = {}) {
  return cn(
    "relative flex w-full flex-col overflow-hidden rounded-xl border border-border bg-card text-card-foreground",
    surface === "classic"
      ? "rounded-[18px] bg-card/95 shadow-[var(--ui-shadow-md)] ring-1 ring-border/80"
      : "shadow-[var(--ui-shadow-sm)]",
  );
}

const STATUS_TONE_CLASSES: Record<VoiceSessionStatus | "paused", string> = {
  connecting: "bg-muted text-muted-foreground",
  listening: "bg-trail/12 text-trail-strong",
  thinking: "bg-warning/15 text-warning",
  speaking: "bg-success/15 text-success",
  ended: "bg-muted text-muted-foreground",
  paused: "bg-muted text-muted-foreground",
};

export function voiceStatusBadgeVariants({
  tone = "listening",
}: { tone?: VoiceSessionStatus | "paused" } = {}) {
  return cn(
    "inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[11px] font-medium tabular-nums",
    STATUS_TONE_CLASSES[tone],
  );
}

export function voiceBudgetBadgeVariants({ over = false }: { over?: boolean } = {}) {
  return cn(
    "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium tabular-nums",
    over ? "bg-destructive/12 text-destructive" : "bg-success/12 text-success",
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
    barClass: "bg-muted-foreground/65",
    dotClass: "bg-muted-foreground/75",
  },
  { key: "transcribe", label: "语音转写", barClass: "bg-trail", dotClass: "bg-trail-strong" },
  { key: "model", label: "模型推理", barClass: "bg-commit-release", dotClass: "bg-commit-release" },
  { key: "voice", label: "语音合成", barClass: "bg-success", dotClass: "bg-success" },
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

function VoiceWaveformTrack(props: {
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
const STATUS_LABELS: Record<VoiceSessionStatus, string> = {
  connecting: "连接中",
  listening: "聆听中",
  thinking: "思考中",
  speaking: "回复中",
  ended: "已结束",
};

function AgentPixelGlyph({ color }: { color?: string }) {
  const fill = color ?? "var(--ui-trail-strong)";
  const opacities = [0.45, 1, 0.45, 1, 0.35, 1, 0.45, 1, 0.45];
  return (
    <span
      aria-hidden="true"
      className="inline-grid size-7 shrink-0 grid-cols-3 gap-0.5 rounded-md border border-border bg-muted/40 p-1.5"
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
      className="inset-auto end-0 start-auto top-9 z-20 m-0 w-56 rounded-lg border border-border bg-popover p-2 text-popover-foreground shadow-[var(--ui-shadow-md)]"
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
        className="inline-flex size-7 cursor-pointer items-center justify-center rounded-md border border-border bg-background text-muted-foreground transition-colors hover:bg-muted/60 hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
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
    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-4 py-3">
      <div className="flex min-w-0 items-center gap-2.5">
        <AgentPixelGlyph color={props.agentColor} />
        <div className="min-w-0">
          <div className="truncate text-sm font-semibold text-foreground">
            {props.title ?? props.agentName}
          </div>
          {props.subtitle ? (
            <div className="truncate text-xs text-muted-foreground">{props.subtitle}</div>
          ) : null}
        </div>
      </div>
      <div className="flex items-center gap-2">
        <span className="rounded-md bg-muted/60 px-2 py-0.5 text-[11px] font-medium tabular-nums text-muted-foreground">
          第 {Math.max(1, props.turnCount)} 轮
        </span>
        <output className={voiceStatusBadgeVariants({ tone: badgeTone })}>
          <span aria-hidden="true" className="size-1.5 rounded-full bg-current" />
          <span>{badgeText}</span>
        </output>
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
  const btnCls =
    "inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-border bg-background px-2.5 py-1 text-xs font-medium text-foreground transition-colors hover:bg-muted/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border bg-muted/20 px-4 py-2.5 text-xs">
      <div className="flex flex-wrap items-center gap-3 tabular-nums text-muted-foreground">
        {durationLabel ? <span>{durationLabel}</span> : null}
        <span>{turnCount} 轮对话</span>
        {p50Ms !== null ? <span>P50 {p50Ms} ms</span> : null}
      </div>
      <div className="flex items-center gap-2">
        <button aria-pressed={paused} className={btnCls} onClick={onTogglePause} type="button">
          {paused ? (
            <Play aria-hidden="true" className="size-3.5" />
          ) : (
            <Pause aria-hidden="true" className="size-3.5" />
          )}
          <span>{paused ? "继续" : "暂停"}</span>
        </button>
        {onBargeIn ? (
          <button
            className={cn(btnCls, "disabled:cursor-not-allowed disabled:opacity-45")}
            disabled={!canBargeIn}
            onClick={onBargeIn}
            type="button"
          >
            <Hand aria-hidden="true" className="size-3.5" />
            <span>插话</span>
          </button>
        ) : null}
      </div>
    </div>
  );
}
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
