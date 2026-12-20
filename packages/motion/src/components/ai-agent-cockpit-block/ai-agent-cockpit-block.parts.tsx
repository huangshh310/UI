"use client";

import { cn } from "@matt-ui/utils";
import { RefreshCw, Send } from "lucide-react";
import type { ReactNode } from "react";
import { AiOrb } from "../ai-orb/index.js";
import { AudioWaves } from "../audio-waves/index.js";
import { NumberFlow } from "../number-flow/index.js";
import { SegmentedControl } from "../segmented-control/index.js";
import { cockpitModeBadge, cockpitModeItems } from "./ai-agent-cockpit-block.model.js";
import type {
  AiAgentCockpitData,
  AiAgentCockpitLabels,
  AiCockpitMode,
} from "./ai-agent-cockpit-block.types.js";
import { COCKPIT_FOCUS_RING, COCKPIT_MODE_DOT_CLASS } from "./ai-agent-cockpit-block.variants.js";

const CockpitBrand = ({
  title,
  subtitle,
  mode,
}: {
  title: ReactNode;
  subtitle?: ReactNode;
  mode: AiCockpitMode;
}) => (
  <div className="flex min-w-0 items-center gap-3">
    <AiOrb
      state={mode === "voice" ? "listening" : mode === "research" ? "thinking" : "speaking"}
      variant={mode === "research" ? "lattice" : "aurora"}
      size="sm"
    />
    <div className="min-w-0">
      <p className="m-0 truncate text-sm font-semibold tracking-tight text-foreground">{title}</p>
      {subtitle && <p className="m-0 mt-0.5 truncate text-xs text-muted-foreground">{subtitle}</p>}
    </div>
  </div>
);

const CockpitTokenCounter = ({
  tokens,
  formatValue,
  labels,
}: {
  tokens: number;
  formatValue?: (tokens: number) => string;
  labels: AiAgentCockpitLabels;
}) => (
  <span className="inline-flex items-center gap-1 font-mono text-[11px] tabular-nums">
    <span>{labels.tokensPrefix}</span>
    {formatValue ? (
      <span className="font-medium text-foreground">{formatValue(tokens)}</span>
    ) : (
      <NumberFlow
        value={tokens}
        suffix={labels.tokensUnit}
        format={{ maximumFractionDigits: 0 }}
        className="font-medium text-foreground"
      />
    )}
  </span>
);

const CockpitHeaderMetrics = ({
  mode,
  tokens,
  showMetrics,
  formatValue,
  labels,
}: {
  mode: AiCockpitMode;
  tokens?: number;
  showMetrics: boolean;
  formatValue?: (tokens: number) => string;
  labels: AiAgentCockpitLabels;
}) => (
  <div className="flex items-center gap-2.5 text-xs text-muted-foreground">
    <span className="inline-flex items-center gap-1.5 font-medium text-foreground/85">
      <span
        aria-hidden="true"
        className={cn("size-1.5 rounded-full", COCKPIT_MODE_DOT_CLASS[mode])}
      />
      <span>{cockpitModeBadge(mode, labels)}</span>
    </span>
    {showMetrics && tokens !== undefined && (
      <>
        <span aria-hidden="true" className="opacity-35">
          ·
        </span>
        <CockpitTokenCounter tokens={tokens} formatValue={formatValue} labels={labels} />
      </>
    )}
  </div>
);

const CockpitRefreshButton = ({
  label,
  refreshing,
  onRefresh,
}: {
  label: string;
  refreshing: boolean;
  onRefresh: () => void;
}) => (
  <button
    type="button"
    aria-label={label}
    disabled={refreshing}
    onClick={onRefresh}
    className={cn(
      "inline-flex size-7 cursor-pointer items-center justify-center rounded-md border border-solid border-border bg-background text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:cursor-not-allowed disabled:opacity-50",
      COCKPIT_FOCUS_RING,
    )}
  >
    <RefreshCw aria-hidden="true" className={cn("size-3.5", refreshing && "animate-spin")} />
  </button>
);

export interface CockpitHeaderProps {
  title: ReactNode;
  subtitle?: ReactNode;
  mode: AiCockpitMode;
  tokens?: number;
  showMetrics: boolean;
  refreshing: boolean;
  formatValue?: (tokens: number) => string;
  labels: AiAgentCockpitLabels;
  onModeChange: (next: AiCockpitMode) => void;
  onRefresh?: () => void;
}

export const CockpitHeader = (p: CockpitHeaderProps) => (
  <div
    data-slot="cockpit-header"
    className="flex flex-wrap items-center justify-between gap-3 border-b border-solid border-border pb-4"
  >
    <CockpitBrand title={p.title} subtitle={p.subtitle} mode={p.mode} />
    <div className="flex flex-wrap items-center gap-3">
      <CockpitHeaderMetrics
        mode={p.mode}
        tokens={p.tokens}
        showMetrics={p.showMetrics}
        formatValue={p.formatValue}
        labels={p.labels}
      />
      <SegmentedControl
        ariaLabel={p.labels.modeGroup}
        size="sm"
        items={cockpitModeItems(p.labels)}
        value={p.mode}
        onValueChange={(v) => p.onModeChange(v as AiCockpitMode)}
      />
      {p.onRefresh && (
        <CockpitRefreshButton
          label={p.labels.refresh}
          refreshing={p.refreshing}
          onRefresh={p.onRefresh}
        />
      )}
    </div>
  </div>
);

const QuickPromptLinks = ({
  prompts,
  label,
  onRun,
}: {
  prompts?: readonly string[];
  label: string;
  onRun: (text: string) => void;
}) => {
  if (!prompts?.length) return null;
  return (
    <div className="flex flex-wrap items-center gap-1">
      <span className="mr-1 text-[11px] text-muted-foreground">{label}</span>
      {prompts.map((prompt) => (
        <button
          key={prompt}
          type="button"
          onClick={() => onRun(prompt)}
          className={cn(
            "cursor-pointer rounded-md border border-solid border-transparent bg-transparent px-2 py-0.5 font-sans text-[11px] font-medium text-muted-foreground transition-colors hover:bg-muted/70 hover:text-foreground",
            COCKPIT_FOCUS_RING,
          )}
        >
          {prompt}
        </button>
      ))}
    </div>
  );
};

const CockpitComposerMeta = ({
  quickPrompts,
  lastPrompt,
  labels,
  onRun,
}: {
  quickPrompts?: readonly string[];
  lastPrompt?: string;
  labels: AiAgentCockpitLabels;
  onRun: (text: string) => void;
}) => {
  if (!quickPrompts?.length && !lastPrompt) return null;
  return (
    <div className="flex flex-wrap items-center justify-between gap-2">
      <QuickPromptLinks prompts={quickPrompts} label={labels.quickPromptsLabel} onRun={onRun} />
      {lastPrompt && (
        <p className="m-0 font-mono text-[11px] text-muted-foreground tabular-nums">
          {labels.lastPromptPrefix}
          {lastPrompt}
        </p>
      )}
    </div>
  );
};

export interface CockpitComposerBarProps {
  draft: string;
  quickPrompts?: readonly string[];
  lastPrompt?: string;
  placeholder?: string;
  labels: AiAgentCockpitLabels;
  onDraftChange: (next: string) => void;
  onRun: (text: string) => void;
}

export const CockpitComposerBar = (p: CockpitComposerBarProps) => (
  <div
    data-slot="cockpit-composer"
    className="flex flex-col gap-2.5 border-t border-solid border-border pt-4"
  >
    <div className="flex items-center gap-2">
      <input
        aria-label={p.labels.promptInputLabel}
        value={p.draft}
        onChange={(e) => p.onDraftChange(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" && !e.nativeEvent.isComposing && p.draft.trim()) {
            p.onRun(p.draft.trim());
          }
        }}
        placeholder={p.placeholder ?? p.labels.promptPlaceholder}
        className={cn(
          "h-9 min-w-0 flex-1 rounded-lg border border-solid border-border bg-background px-3 text-xs text-foreground transition-colors placeholder:text-muted-foreground",
          COCKPIT_FOCUS_RING,
        )}
      />
      <button
        type="button"
        disabled={!p.draft.trim()}
        onClick={() => p.draft.trim() && p.onRun(p.draft.trim())}
        className={cn(
          "inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border border-solid border-transparent bg-primary px-3.5 font-sans text-xs font-medium text-primary-foreground transition-opacity hover:opacity-92 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-45",
          COCKPIT_FOCUS_RING,
        )}
      >
        <span className="sr-only">{p.labels.runActionLabel}</span>
        <Send aria-hidden="true" className="size-3.5" />
        <span aria-hidden="true">{p.labels.runAction}</span>
      </button>
    </div>
    <CockpitComposerMeta
      quickPrompts={p.quickPrompts}
      lastPrompt={p.lastPrompt}
      labels={p.labels}
      onRun={p.onRun}
    />
  </div>
);

export const CockpitVoicePanel = ({
  voiceActive,
  data,
  labels,
  onVoiceChange,
}: {
  voiceActive: boolean;
  data: AiAgentCockpitData;
  labels: AiAgentCockpitLabels;
  onVoiceChange: (next: boolean) => void;
}) => (
  <div
    data-slot="cockpit-voice"
    className="flex flex-col gap-3 border-t border-solid border-border pt-4 @2xl:border-t-0 @2xl:border-l @2xl:pt-0 @2xl:pl-5"
  >
    <div className="flex items-center justify-between gap-2">
      <span className="text-xs font-medium text-foreground">{labels.voiceChannelTitle}</span>
      <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-muted-foreground tabular-nums">
        <span
          aria-hidden="true"
          className={cn(
            "size-1.5 rounded-full",
            voiceActive ? "bg-signal" : "bg-muted-foreground/40",
          )}
        />
        <span>{voiceActive ? (data.voiceMeta ?? labels.voiceOnline) : labels.voiceStandby}</span>
      </span>
    </div>
    <AudioWaves
      size="sm"
      bars={10}
      active={voiceActive}
      onActiveChange={onVoiceChange}
      locale={data.voiceLocale}
      transcript={voiceActive ? data.voiceTranscript : undefined}
      className="w-full"
    />
  </div>
);
