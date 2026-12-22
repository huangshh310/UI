// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

import { AiOrb } from "@/components/ui/ai-orb";
import { AiReasoning } from "@/components/ui/ai-reasoning";
import { AudioWaves } from "@/components/ui/audio-waves";
import {
  DEFAULT_DATA_STATE_LABELS,
  DataState,
  resolveDataStatus,
  type DataSourceProps,
  type DataStateLabels,
  type DataStatusProps,
  useAdaptedData,
} from "@/components/ui/data-state";
import { NumberFlow } from "@/components/ui/number-flow";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { cn } from "@/lib/utils";
import { RefreshCw, Send } from "lucide-react";
import { type ComponentProps, type ReactNode, useMemo, useState } from "react";

export const COCKPIT_FOCUS_RING =
  "outline-none focus-visible:border-ring focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring";

export const COCKPIT_SURFACE_CLASS: Record<AiCockpitVariant, string> = {
  default: "border-border bg-card shadow-xs",
  elevated: "border-border bg-card shadow-sm",
  studio: "border-border bg-card shadow-sm ring-1 ring-border/50",
};

export const COCKPIT_MODE_DOT_CLASS: Record<AiCockpitMode, string> = {
  chat: "bg-foreground/75",
  voice: "bg-signal",
  research: "bg-signal",
};
export type AiCockpitMode = "chat" | "voice" | "research";

export type AiCockpitVariant = "default" | "elevated" | "studio";

export interface AiCockpitReasoningStep {
  id: string;
  title: string;
  detail?: string;
  duration?: string;
  tag?: string;
}

export interface AiAgentCockpitData {
  tokens: number;
  reasoningSteps?: AiCockpitReasoningStep[];
  reasoningDuration?: string;
  reasoningTokens?: string;
  quickPrompts?: readonly string[];
  lastPrompt?: string;
  voiceTranscript?: string;
  voiceLocale?: string;
  voiceMeta?: string;
}

export interface AiAgentCockpitLabels extends DataStateLabels {
  defaultTitle: string;
  modeGroup: string;
  modeChat: string;
  modeVoice: string;
  modeResearch: string;
  badgeChat: string;
  badgeVoice: string;
  badgeResearch: string;
  tokensPrefix: string;
  tokensUnit: string;
  voiceChannelTitle: string;
  voiceOnline: string;
  voiceStandby: string;
  quickPromptsLabel: string;
  promptInputLabel: string;
  promptPlaceholder: string;
  runAction: string;
  runActionLabel: string;
  lastPromptPrefix: string;
  refresh: string;
}

export interface AiAgentCockpitBlockBaseProps
  extends Omit<ComponentProps<"div">, "title" | "children">, DataStatusProps {
  mode?: AiCockpitMode;
  defaultMode?: AiCockpitMode;
  onModeChange?: (mode: AiCockpitMode) => void;
  voiceActive?: boolean;
  defaultVoiceActive?: boolean;
  onVoiceActiveChange?: (active: boolean) => void;
  draft?: string;
  defaultDraft?: string;
  onDraftChange?: (draft: string) => void;
  variant?: AiCockpitVariant;
  title?: ReactNode;
  subtitle?: ReactNode;
  compact?: boolean;
  placeholder?: string;
  formatValue?: (tokens: number) => string;
  labels?: Partial<AiAgentCockpitLabels>;
  onRunPrompt?: (prompt: string, mode: AiCockpitMode) => void;
  onRefresh?: () => void;
}

export type AiAgentCockpitBlockProps<TSource = AiAgentCockpitData> = AiAgentCockpitBlockBaseProps &
  DataSourceProps<AiAgentCockpitData, TSource>;
const DEFAULT_AI_AGENT_COCKPIT_LABELS: AiAgentCockpitLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  empty: "暂无智能体会话数据",
  defaultTitle: "多模态智能体驾驶舱",
  modeGroup: "智能体模式切换",
  modeChat: "智能对话",
  modeVoice: "实时语音",
  modeResearch: "深度研究",
  badgeChat: "对话就绪",
  badgeVoice: "语音通道在线",
  badgeResearch: "深度推理中",
  tokensPrefix: "已消耗",
  tokensUnit: " tok",
  voiceChannelTitle: "实时语音通道",
  voiceOnline: "在线",
  voiceStandby: "待命",
  quickPromptsLabel: "快捷指令",
  promptInputLabel: "输入智能体指令",
  promptPlaceholder: "输入指令…",
  runAction: "执行",
  runActionLabel: "执行指令",
  lastPromptPrefix: "最近执行：",
  refresh: "刷新驾驶舱",
};

function cockpitModeItems(labels: AiAgentCockpitLabels) {
  return [
    { value: "chat", label: labels.modeChat },
    { value: "voice", label: labels.modeVoice },
    { value: "research", label: labels.modeResearch },
  ];
}

function cockpitModeBadge(mode: AiCockpitMode, labels: AiAgentCockpitLabels): string {
  if (mode === "voice") return labels.badgeVoice;
  if (mode === "research") return labels.badgeResearch;
  return labels.badgeChat;
}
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

interface CockpitHeaderProps {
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

const CockpitHeader = (p: CockpitHeaderProps) => (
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

interface CockpitComposerBarProps {
  draft: string;
  quickPrompts?: readonly string[];
  lastPrompt?: string;
  placeholder?: string;
  labels: AiAgentCockpitLabels;
  onDraftChange: (next: string) => void;
  onRun: (text: string) => void;
}

const CockpitComposerBar = (p: CockpitComposerBarProps) => (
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

const CockpitVoicePanel = ({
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
