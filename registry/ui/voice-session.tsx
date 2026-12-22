// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

import {
  DEFAULT_DATA_STATE_LABELS,
  DataState,
  resolveDataStatus,
  type DataSourceProps,
  type DataStateLabels,
  type DataStatus,
  type DataStatusProps,
  useAdaptedData,
} from "@/components/ui/data-state";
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
import { type ComponentProps, type ReactNode, useEffect, useId, useMemo, useState } from "react";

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

const STATUS_TONE_CLASSES: Record<VoiceSessionState | "paused", string> = {
  connecting: "bg-muted text-muted-foreground",
  listening: "bg-trail/12 text-trail-strong",
  thinking: "bg-trail/12 text-trail-strong",
  speaking: "bg-success/12 text-success",
  ended: "bg-muted text-muted-foreground",
  paused: "bg-muted text-muted-foreground",
};

export function voiceStatusBadgeVariants({
  tone = "listening",
}: { tone?: VoiceSessionState | "paused" } = {}) {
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

/** 语音会话自身的实时阶段（区别于数据加载状态 status） */
export type VoiceSessionState = "connecting" | "listening" | "thinking" | "speaking" | "ended";

export interface VoiceAgent {
  id: string;
  name: string;
  color?: string;
}

/** 单轮响应的分段延迟（ms） */
export interface VoiceLatencyBreakdown {
  endpoint?: number;
  transcribe?: number;
  model?: number;
  voice?: number;
  network?: number;
}

export type VoiceLatencyStage = keyof VoiceLatencyBreakdown;

export interface VoiceTurn {
  id: string;
  speaker: "person" | "agent";
  text: string;
  interrupted?: boolean;
  /** 端到端响应耗时（ms）；省略时按 latency 分段求和 */
  responseMs?: number;
  latency?: VoiceLatencyBreakdown;
}

/** 双轨音频电平采样，取值 0~1 */
export interface VoiceLevelSample {
  person: number;
  agent: number;
}

/** 组件数据模型：一次语音会话的实时快照 */
export interface VoiceSessionData {
  agent: VoiceAgent;
  /** 会话当前阶段 */
  state: VoiceSessionState;
  turns: readonly VoiceTurn[];
  /** 音频电平采样；省略时渲染平坦占位轨道 */
  levels?: readonly VoiceLevelSample[];
  /** 会话已进行时长（ms），提供时在底部显示 */
  durationMs?: number;
}

export interface VoiceSettingOption {
  id: string;
  label: string;
}

/** 设置弹层中的一组单选项 */
export interface VoiceSettingsSection {
  id: string;
  label: string;
  options: readonly VoiceSettingOption[];
  /** 当前选中的选项 id */
  value?: string;
}

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface VoiceSessionLabels extends DataStateLabels {
  connecting: string;
  listening: string;
  thinking: string;
  speaking: string;
  ended: string;
  paused: string;
  /** 字幕与波形中使用者一侧的名称 */
  person: string;
  turnIndex: (index: number) => string;
  turnCount: (count: number) => string;
  transcript: string;
  interrupted: string;
  settings: string;
  pause: string;
  resume: string;
  bargeIn: string;
  endpoint: string;
  transcribe: string;
  model: string;
  voice: string;
  network: string;
  endToEnd: (value: string) => string;
  overBudget: (value: string) => string;
  underBudget: (value: string) => string;
  p50: (value: string) => string;
}

export interface VoiceSessionBaseProps
  extends Omit<ComponentProps<"div">, "children" | "title">, DataStatusProps {
  /** 标题；省略时使用智能体名称 */
  title?: ReactNode;
  subtitle?: ReactNode;
  /** 端到端延迟预算（ms） */
  budgetMs?: number;
  /** 受控的暂停状态 */
  paused?: boolean;
  /** 非受控的初始暂停状态 */
  defaultPaused?: boolean;
  /** 提供时渲染暂停 / 继续按钮 */
  onPauseChange?: (paused: boolean) => void;
  /** 提供时渲染插话按钮，仅在回复或思考阶段可用 */
  onBargeIn?: () => void;
  /** 设置弹层的单选分组；需同时提供 onSettingChange 才渲染设置入口 */
  settings?: readonly VoiceSettingsSection[];
  onSettingChange?: (sectionId: string, optionId: string) => void;
  /** 受控的设置弹层开关 */
  settingsOpen?: boolean;
  /** 非受控的初始设置弹层开关 */
  defaultSettingsOpen?: boolean;
  onSettingsOpenChange?: (open: boolean) => void;
  /** 显示最近三轮字幕 */
  showTranscript?: boolean;
  surface?: VoiceSessionSurface;
  /** 覆盖延迟数值格式化 */
  formatLatency?: (ms: number) => string;
  /** 覆盖会话时长格式化 */
  formatDuration?: (ms: number) => string;
  /** 覆盖组件内部文案 */
  labels?: Partial<VoiceSessionLabels>;
}

export type VoiceSessionProps<TSource = VoiceSessionData> = VoiceSessionBaseProps &
  DataSourceProps<VoiceSessionData, TSource>;
function TranscriptList({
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

function VoiceWaveformTrack(props: {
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

function VoiceLatencyPanel({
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
export const DEFAULT_VOICE_SESSION_LABELS: VoiceSessionLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  empty: "暂无会话",
  connecting: "连接中",
  listening: "聆听中",
  thinking: "思考中",
  speaking: "回复中",
  ended: "已结束",
  paused: "已暂停",
  person: "你",
  turnIndex: (index) => `第 ${index} 轮`,
  turnCount: (count) => `${count} 轮对话`,
  transcript: "语音字幕记录",
  interrupted: "已打断",
  settings: "语音会话设置",
  pause: "暂停",
  resume: "继续",
  bargeIn: "插话",
  endpoint: "端点检测",
  transcribe: "语音转写",
  model: "模型推理",
  voice: "语音合成",
  network: "网络传输",
  endToEnd: (value) => `${value} 端到端`,
  overBudget: (value) => `超出预算 ${value}`,
  underBudget: (value) => `低于预算 ${value}`,
  p50: (value) => `P50 ${value}`,
};

export const formatVoiceLatency = (ms: number): string => `${Math.round(ms)} ms`;

const padTwo = (n: number) => String(n).padStart(2, "0");

/** 默认会话时长格式：mm:ss，超过一小时为 h:mm:ss */
export function formatVoiceDuration(ms: number): string {
  const total = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const body = `${padTwo(m)}:${padTwo(total % 60)}`;
  return h > 0 ? `${h}:${body}` : body;
}

/** 未提供电平采样时的平坦占位轨道（不伪造音频波形） */
const FLAT_LEVELS: readonly VoiceLevelSample[] = Array.from({ length: 42 }, () => ({
  person: 0,
  agent: 0,
}));

interface LatencySegmentItem {
  key: VoiceLatencyStage;
  label: string;
  ms: number;
  barClass: string;
  dotClass: string;
}

const LATENCY_META: readonly Omit<LatencySegmentItem, "ms" | "label">[] = [
  { key: "endpoint", barClass: "bg-muted-foreground/50", dotClass: "bg-muted-foreground/65" },
  { key: "transcribe", barClass: "bg-context-file", dotClass: "bg-context-file" },
  { key: "model", barClass: "bg-trail", dotClass: "bg-trail-strong" },
  { key: "voice", barClass: "bg-commit-release", dotClass: "bg-commit-release" },
  { key: "network", barClass: "bg-warning", dotClass: "bg-warning" },
];

export function buildLatencySegments(
  labels: VoiceSessionLabels,
  latency?: VoiceLatencyBreakdown,
): LatencySegmentItem[] {
  if (!latency) return [];
  return LATENCY_META.flatMap((meta) => {
    const ms = latency[meta.key] ?? 0;
    return ms > 0 ? [{ ...meta, label: labels[meta.key], ms }] : [];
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

/** 最近一轮智能体回复的分段延迟与端到端耗时 */
export function resolveLatestLatency(turns: readonly VoiceTurn[], labels: VoiceSessionLabels) {
  let latest: VoiceTurn | undefined;
  for (let i = turns.length - 1; i >= 0; i -= 1) {
    if (turns[i]?.speaker === "agent") {
      latest = turns[i];
      break;
    }
  }
  const segments = buildLatencySegments(labels, latest?.latency);
  const totalMs = latest?.responseMs ?? segments.reduce((sum, item) => sum + item.ms, 0);
  return { segments, totalMs };
}

/** 渲染所需的文案与格式化 */
interface VoiceView {
  labels: VoiceSessionLabels;
  formatLatency: (ms: number) => string;
  formatDuration: (ms: number) => string;
}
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

function SettingsSectionGroup({
  section,
  onSelect,
  onClose,
}: {
  section: VoiceSettingsSection;
  onSelect: (sectionId: string, optionId: string) => void;
  onClose: () => void;
}) {
  return (
    <div className="flex flex-col gap-1">
      <div className="px-2 text-[11px] font-medium text-muted-foreground">{section.label}</div>
      {section.options.map((opt) => {
        const active = section.value === opt.id;
        return (
          <button
            aria-pressed={active}
            className={cn(
              "flex w-full cursor-pointer items-center justify-between rounded-md border-0 bg-transparent px-2 py-1.5 text-left font-sans text-xs transition-colors focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
              active
                ? "bg-muted font-medium text-foreground"
                : "text-muted-foreground hover:bg-muted/60 hover:text-foreground",
            )}
            key={opt.id}
            onClick={() => {
              onSelect(section.id, opt.id);
              onClose();
            }}
            type="button"
          >
            <span>{opt.label}</span>
            {active ? <Check aria-hidden="true" className="size-3.5 text-trail-strong" /> : null}
          </button>
        );
      })}
    </div>
  );
}

interface SettingsTriggerProps {
  label: string;
  settings: readonly VoiceSettingsSection[];
  settingsId: string;
  settingsOpen: boolean;
  onSelect: (sectionId: string, optionId: string) => void;
  onToggle: () => void;
  onClose: () => void;
}

function SettingsTrigger(props: SettingsTriggerProps) {
  const { label, settings, settingsId, settingsOpen, onSelect, onToggle, onClose } = props;
  return (
    <div className="relative">
      <button
        aria-controls={settingsId}
        aria-expanded={settingsOpen}
        aria-label={label}
        className="inline-flex size-7 cursor-pointer items-center justify-center rounded-md border-0 bg-transparent text-muted-foreground transition-colors hover:bg-muted/70 hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
        onClick={onToggle}
        type="button"
      >
        <SlidersHorizontal aria-hidden="true" className="size-3.5" />
      </button>
      {settingsOpen ? (
        <dialog
          aria-label={label}
          className="inset-auto end-0 start-auto top-8 z-20 m-0 w-56 rounded-xl border border-border bg-popover p-2 text-popover-foreground shadow-[var(--ui-shadow-md)]"
          id={settingsId}
          open
        >
          <div className="flex flex-col gap-2">
            {settings.map((section) => (
              <SettingsSectionGroup
                key={section.id}
                onClose={onClose}
                onSelect={onSelect}
                section={section}
              />
            ))}
          </div>
        </dialog>
      ) : null}
    </div>
  );
}

function HeaderSessionMeta({
  sessionState,
  paused,
  turnCount,
  view,
}: {
  sessionState?: VoiceSessionState;
  paused: boolean;
  turnCount?: number;
  view: VoiceView;
}) {
  if (!sessionState || turnCount === undefined) return null;
  const badgeTone = paused ? "paused" : sessionState;
  const badgeText = paused ? view.labels.paused : view.labels[sessionState];
  return (
    <div className="flex items-center gap-2">
      <span className="text-xs font-semibold tabular-nums text-foreground">
        {view.labels.turnIndex(Math.max(1, turnCount))}
      </span>
      <output className={voiceStatusBadgeVariants({ tone: badgeTone })}>
        <span>{badgeText}</span>
      </output>
    </div>
  );
}

interface VoiceHeaderProps {
  agentName?: string;
  agentColor?: string;
  title?: ReactNode;
  subtitle?: ReactNode;
  sessionState?: VoiceSessionState;
  paused: boolean;
  turnCount?: number;
  settings?: readonly VoiceSettingsSection[];
  onSettingChange?: (sectionId: string, optionId: string) => void;
  settingsOpen: boolean;
  onToggleSettings: () => void;
  onCloseSettings: () => void;
  settingsId: string;
  view: VoiceView;
}

function VoiceSessionHeader(props: VoiceHeaderProps) {
  const { labels } = props.view;
  const heading = props.title ?? props.agentName ?? labels.empty;
  const showSettings = Boolean(props.settings?.length && props.onSettingChange);

  return (
    <div data-slot="voice-session-header" className="flex flex-col gap-2.5 px-4 pt-3.5 pb-1">
      <div className="flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2">
          {props.agentName ? <AgentPixelGlyph color={props.agentColor} /> : null}
          <span className="truncate text-sm font-semibold text-foreground">{heading}</span>
          {props.subtitle ? (
            <span className="hidden truncate text-xs text-muted-foreground sm:inline">
              {props.subtitle}
            </span>
          ) : null}
        </div>
        {showSettings && props.settings && props.onSettingChange ? (
          <SettingsTrigger
            label={labels.settings}
            onClose={props.onCloseSettings}
            onSelect={props.onSettingChange}
            onToggle={props.onToggleSettings}
            settings={props.settings}
            settingsId={props.settingsId}
            settingsOpen={props.settingsOpen}
          />
        ) : null}
      </div>
      <HeaderSessionMeta
        paused={props.paused}
        sessionState={props.sessionState}
        turnCount={props.turnCount}
        view={props.view}
      />
    </div>
  );
}

const METRIC_PILL_CLS =
  "inline-flex items-center gap-1 rounded-md bg-muted/65 px-2 py-1 text-[11px] font-medium tabular-nums text-muted-foreground";

function FooterMetrics(props: {
  durationMs?: number;
  turnCount: number;
  p50Ms: number | null;
  view: VoiceView;
}) {
  const { durationMs, turnCount, p50Ms, view } = props;
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {durationMs !== undefined && (
        <span className={METRIC_PILL_CLS}>
          <Clock aria-hidden="true" className="size-3" />
          <span>{view.formatDuration(durationMs)}</span>
        </span>
      )}
      <span className={METRIC_PILL_CLS}>
        <MessageSquare aria-hidden="true" className="size-3" />
        <span>{view.labels.turnCount(turnCount)}</span>
      </span>
      {p50Ms !== null && (
        <span className={METRIC_PILL_CLS}>
          <Gauge aria-hidden="true" className="size-3" />
          <span>{view.labels.p50(view.formatLatency(p50Ms))}</span>
        </span>
      )}
    </div>
  );
}

function FooterActions({
  paused,
  canBargeIn,
  onTogglePause,
  onBargeIn,
  view,
}: {
  paused: boolean;
  canBargeIn: boolean;
  onTogglePause?: () => void;
  onBargeIn?: () => void;
  view: VoiceView;
}) {
  return (
    <div className="flex items-center gap-1.5">
      {onTogglePause ? (
        <button
          aria-pressed={paused}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-border bg-card px-2.5 py-1 font-sans text-xs font-medium text-foreground transition-colors hover:bg-muted/60 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
          onClick={onTogglePause}
          type="button"
        >
          {paused ? (
            <Play aria-hidden="true" className="size-3" />
          ) : (
            <Pause aria-hidden="true" className="size-3" />
          )}
          <span>{paused ? view.labels.resume : view.labels.pause}</span>
        </button>
      ) : null}
      {onBargeIn ? (
        <button
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border-0 bg-foreground px-2.5 py-1 font-sans text-xs font-medium text-background transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-45"
          disabled={!canBargeIn}
          onClick={onBargeIn}
          type="button"
        >
          <Hand aria-hidden="true" className="size-3" />
          <span>{view.labels.bargeIn}</span>
        </button>
      ) : null}
    </div>
  );
}

function VoiceSessionFooter(props: {
  durationMs?: number;
  turnCount: number;
  p50Ms: number | null;
  paused: boolean;
  canBargeIn: boolean;
  onTogglePause?: () => void;
  onBargeIn?: () => void;
  view: VoiceView;
}) {
  return (
    <div
      data-slot="voice-session-footer"
      className="flex flex-wrap items-center justify-between gap-2 border-t border-border/60 px-4 py-2.5 text-xs"
    >
      <FooterMetrics
        durationMs={props.durationMs}
        p50Ms={props.p50Ms}
        turnCount={props.turnCount}
        view={props.view}
      />
      <FooterActions
        canBargeIn={props.canBargeIn}
        onBargeIn={props.onBargeIn}
        onTogglePause={props.onTogglePause}
        paused={props.paused}
        view={props.view}
      />
    </div>
  );
}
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
