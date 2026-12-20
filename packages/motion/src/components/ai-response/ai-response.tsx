"use client";

/**
 * AiResponse：流式 AI 回复容器，内置零 innerHTML 的安全 Markdown 渲染、
 * data / adapter 接入、加载/空/错误态、工具摘要、参考来源与反馈操作栏。
 */
import {
  DataState,
  resolveDataStatus,
  useAdaptedData,
  type DataStatus,
} from "@matt-ui/ui/data-state";
import { cn } from "@matt-ui/utils";
import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import { ResponseActionBar } from "./ai-response-actions.js";
import { MarkdownStreamView } from "./ai-response-markdown.js";
import {
  ResponseGeneratingSkeleton,
  ResponseSourcesPanel,
  ResponseStatusDot,
  ResponseToolsPanel,
  type ResponseDotState,
} from "./ai-response-parts.js";
import { safeHref } from "./ai-response-safe.js";
import type {
  AiResponseActionsProps,
  AiResponseBaseProps,
  AiResponseContentProps,
  AiResponseData,
  AiResponseFeedback,
  AiResponseHeaderProps,
  AiResponseLabels,
  AiResponseProps,
  AiResponseSource,
  AiResponseSourcesProps,
  AiResponseTool,
  AiResponseToolsSummaryProps,
} from "./ai-response.types.js";
import {
  AI_RESPONSE_SHELL_PADDING,
  AI_RESPONSE_SHELL_VARIANT,
  DEFAULT_AI_RESPONSE_LABELS,
} from "./ai-response.variants.js";

interface AiResponseContextValue {
  content: string;
  tools: AiResponseTool[];
  sources: AiResponseSource[];
  status: DataStatus;
  streaming: boolean;
  error?: ReactNode;
  onRetry?: () => void;
  loadingState?: ReactNode;
  emptyState?: ReactNode;
  errorState?: ReactNode;
  model: string;
  modelBadge?: string;
  timestamp?: string;
  toolsOpen: boolean;
  onToolsOpenChange: (open: boolean) => void;
  sourcesOpen: boolean;
  onSourcesOpenChange: (open: boolean) => void;
  feedback: AiResponseFeedback | null;
  onFeedbackChange?: (type: AiResponseFeedback) => void;
  onRegenerate?: () => void;
  onCopy?: (content: string) => void;
  labels: AiResponseLabels;
}

const ResponseCtx = createContext<AiResponseContextValue | null>(null);

export const useAiResponse = () => {
  const ctx = useContext(ResponseCtx);
  if (!ctx) throw new Error("AiResponse 子部件必须置于 <AiResponse> 内部使用");
  return ctx;
};

const OWN_KEYS = new Set(
  "data adapter status error onRetry loadingState emptyState errorState streaming variant size model modelBadge timestamp toolsOpen defaultToolsOpen onToolsOpenChange sourcesOpen defaultSourcesOpen onSourcesOpenChange feedback defaultFeedback onFeedbackChange onRegenerate onCopy labels className children".split(
    " ",
  ),
);

function stripAiResponseProps<TSource>(props: AiResponseProps<TSource>) {
  const rest: Record<string, unknown> = {};
  for (const [key, val] of Object.entries(props)) {
    if (!OWN_KEYS.has(key)) rest[key] = val;
  }
  return rest;
}

const resolveDotState = (status: DataStatus, streaming: boolean): ResponseDotState => {
  if (status === "error") return "error";
  if (status === "loading" || (status === "success" && streaming)) return "busy";
  return "idle";
};

const resolveHeaderStatusText = (
  status: DataStatus,
  streaming: boolean,
  labels: AiResponseLabels,
): string => {
  if (status === "loading") return labels.generating;
  if (status === "error") return labels.interrupted;
  if (status === "success" && streaming) return labels.streaming;
  return "";
};

export const AiResponseHeader = ({
  model,
  modelBadge,
  timestamp,
  className,
}: AiResponseHeaderProps) => {
  const ctx = useAiResponse();
  const statusText = resolveHeaderStatusText(ctx.status, ctx.streaming, ctx.labels);
  const badge = modelBadge ?? ctx.modelBadge;
  const time = timestamp ?? ctx.timestamp;

  return (
    <div
      data-slot="ai-response-header"
      className={cn("mb-3 flex items-center justify-between gap-2 select-none", className)}
    >
      <div className="flex min-w-0 items-center gap-2">
        <ResponseStatusDot state={resolveDotState(ctx.status, ctx.streaming)} />
        <span className="truncate text-[13px] font-medium tracking-tight text-foreground">
          {model ?? ctx.model}
        </span>
        {badge && (
          <span className="shrink-0 rounded-md bg-muted px-1.5 py-0.5 font-mono text-[11px] text-muted-foreground dark:bg-white/[0.07]">
            {badge}
          </span>
        )}
      </div>
      <div className="flex shrink-0 items-center gap-2 text-xs text-muted-foreground">
        {statusText && <span>{statusText}</span>}
        {time && <span className="font-mono text-[11px] tabular-nums">{time}</span>}
      </div>
    </div>
  );
};

export const AiResponseContent = ({ className }: AiResponseContentProps) => {
  const ctx = useAiResponse();
  return (
    <DataState
      status={ctx.status}
      error={ctx.error}
      onRetry={ctx.onRetry}
      loadingState={
        ctx.loadingState ?? <ResponseGeneratingSkeleton label={ctx.labels.generating} />
      }
      emptyState={ctx.emptyState}
      errorState={ctx.errorState}
      labels={ctx.labels}
      className={className}
    >
      <div data-slot="ai-response-content" aria-live="polite" className={className}>
        <MarkdownStreamView
          content={ctx.content}
          streaming={ctx.streaming}
          copyCodeLabel={ctx.labels.copyCode}
        />
      </div>
    </DataState>
  );
};

export const AiResponseToolsSummary = ({ className }: AiResponseToolsSummaryProps) => {
  const ctx = useAiResponse();
  if (ctx.status !== "success") return null;
  return (
    <ResponseToolsPanel
      tools={ctx.tools}
      open={ctx.toolsOpen}
      summary={ctx.labels.toolsSummary}
      onOpenChange={ctx.onToolsOpenChange}
      className={className}
    />
  );
};

export const AiResponseSources = ({ className }: AiResponseSourcesProps) => {
  const ctx = useAiResponse();
  if (ctx.status !== "success") return null;
  return (
    <ResponseSourcesPanel
      sources={ctx.sources}
      open={ctx.sourcesOpen}
      summary={ctx.labels.sourcesSummary}
      onOpenChange={ctx.onSourcesOpenChange}
      className={className}
    />
  );
};

export const AiResponseActions = ({ className }: AiResponseActionsProps) => {
  const ctx = useAiResponse();
  if (ctx.status !== "success" || ctx.streaming || !ctx.content.trim()) return null;
  return (
    <ResponseActionBar
      content={ctx.content}
      labels={ctx.labels}
      feedback={ctx.feedback}
      onFeedbackChange={ctx.onFeedbackChange}
      onRegenerate={ctx.onRegenerate}
      onCopy={ctx.onCopy}
      className={className}
    />
  );
};

function useControlledToggle(
  controlled: boolean | undefined,
  defaultValue: boolean,
  onChange?: (open: boolean) => void,
) {
  const [inner, setInner] = useState(defaultValue);
  const setOpen = useCallback(
    (next: boolean) => {
      if (controlled === undefined) setInner(next);
      onChange?.(next);
    },
    [controlled, onChange],
  );
  return [controlled ?? inner, setOpen] as const;
}

function useFeedbackControl(
  props: Pick<AiResponseBaseProps, "feedback" | "defaultFeedback" | "onFeedbackChange">,
) {
  const [inner, setInner] = useState<AiResponseFeedback | null>(props.defaultFeedback ?? null);
  const feedback = props.feedback !== undefined ? props.feedback : inner;
  const onFeedbackChange = props.onFeedbackChange
    ? (next: AiResponseFeedback) => {
        if (props.feedback === undefined) setInner(next);
        props.onFeedbackChange?.(next);
      }
    : undefined;
  return { feedback, onFeedbackChange };
}

const isResponseEmpty = (data: AiResponseData | undefined) =>
  !data || (!data.content.trim() && !data.tools?.length && !data.sources?.length);

function useAiResponseController<TSource>(props: AiResponseProps<TSource>): AiResponseContextValue {
  const adapted = useAdaptedData(props);
  const status = resolveDataStatus(props.status, isResponseEmpty(adapted));
  const labels = useMemo(
    () => ({ ...DEFAULT_AI_RESPONSE_LABELS, ...props.labels }),
    [props.labels],
  );
  const [toolsOpen, onToolsOpenChange] = useControlledToggle(
    props.toolsOpen,
    props.defaultToolsOpen ?? false,
    props.onToolsOpenChange,
  );
  const [sourcesOpen, onSourcesOpenChange] = useControlledToggle(
    props.sourcesOpen,
    props.defaultSourcesOpen ?? false,
    props.onSourcesOpenChange,
  );
  const { feedback, onFeedbackChange } = useFeedbackControl(props);

  return {
    content: adapted?.content ?? "",
    tools: adapted?.tools ?? [],
    sources: adapted?.sources ?? [],
    status,
    streaming: Boolean(props.streaming),
    error: props.error,
    onRetry: props.onRetry,
    loadingState: props.loadingState,
    emptyState: props.emptyState,
    errorState: props.errorState,
    model: props.model ?? labels.assistant,
    modelBadge: props.modelBadge,
    timestamp: props.timestamp,
    toolsOpen,
    onToolsOpenChange,
    sourcesOpen,
    onSourcesOpenChange,
    feedback,
    onFeedbackChange,
    onRegenerate: props.onRegenerate,
    onCopy: props.onCopy,
    labels,
  };
}

export function AiResponse<TSource = AiResponseData>(props: AiResponseProps<TSource>) {
  const variant = props.variant ?? "card";
  const size = props.size ?? "md";
  const ctxValue = useAiResponseController(props);

  return (
    <ResponseCtx.Provider value={ctxValue}>
      <article
        {...stripAiResponseProps(props)}
        aria-busy={ctxValue.status === "loading" || undefined}
        data-slot="ai-response"
        data-status={ctxValue.status}
        data-variant={variant}
        className={cn(
          "w-full font-sans text-card-foreground",
          AI_RESPONSE_SHELL_VARIANT[variant],
          variant !== "ghost" && AI_RESPONSE_SHELL_PADDING[size],
          props.className,
        )}
      >
        {props.children ?? (
          <>
            <AiResponseHeader />
            <AiResponseContent />
            <AiResponseToolsSummary />
            <AiResponseSources />
            <AiResponseActions />
          </>
        )}
      </article>
    </ResponseCtx.Provider>
  );
}

export { safeHref };
