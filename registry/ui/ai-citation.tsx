// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * AiCitation：现代行内引用角标、来源胶囊条与分层溯源预览卡片。
 * 数据由使用者提供（data，可经 adapter 转换），支持加载 / 空 / 错误状态与受控来源切换。
 */

import {
  DEFAULT_DATA_STATE_LABELS,
  DataState,
  resolveDataStatus,
  type DataSourceProps,
  type DataStateLabels,
  type DataStatusProps,
  useAdaptedData,
} from "@/components/ui/data-state";
import { cn } from "@/lib/utils";
import { cva } from "class-variance-authority";
import { ArrowUpRight, BookOpen, FileText, Globe } from "lucide-react";
import { type ComponentProps, type ReactNode, useId, useMemo, useState } from "react";

export const citationShellVariants = cva("flex w-full flex-col text-card-foreground", {
  variants: {
    variant: {
      card: "gap-4 overflow-hidden rounded-2xl border border-solid border-border/85 bg-card p-5 shadow-[0_12px_34px_-18px_rgba(15,23,42,0.16),0_1px_3px_rgba(15,23,42,0.04)] dark:border-white/10",
      popover:
        "gap-4 overflow-hidden rounded-2xl border border-solid border-border/85 bg-popover/96 p-5 text-popover-foreground shadow-[0_18px_46px_-18px_rgba(15,23,42,0.2)] backdrop-blur-xl dark:border-white/12",
      inline: "gap-3.5 bg-transparent p-0",
    },
  },
  defaultVariants: {
    variant: "card",
  },
});

export const DEFAULT_AI_CITATION_LABELS: AiCitationLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  empty: "暂无引用来源",
  sourcesHeading: "参考来源",
  citationBadge: (index) => `引用 ${index}`,
  relevance: (score) => `相关度 ${score}`,
  openSource: (domain) => `打开原文 ${domain}`,
  updatedAt: (date) => `更新于 ${date}`,
};
export type AiCitationVariant = "card" | "popover" | "inline";

/** 单条检索知识源 */
export interface AiCitationSource {
  id: string;
  index: number;
  title: string;
  domain: string;
  snippet: string;
  /** 匹配度评分：可传 0~100 数字或已格式化文本 */
  score?: number | string;
  badge?: string;
  /** 可选原文链接地址（仅允许 http / https） */
  url?: string;
  /** 可选文档更新或发布时间 */
  publishedAt?: Date | string | number;
}

/** 组件数据模型：可选 AI 回答正文与检索来源列表 */
export interface AiCitationData {
  /** 可选 AI 回答正文（展示行内角标与下方来源卡片的联动上下文） */
  answer?: string;
  /** 检索到的知识源列表 */
  sources: readonly AiCitationSource[];
}

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface AiCitationLabels extends DataStateLabels {
  /** 来源条标题 */
  sourcesHeading: string;
  /** 行内角标按钮的无障碍名称 */
  citationBadge: (index: number) => string;
  /** 匹配度标签模板 */
  relevance: (score: string) => string;
  /** 原文外链按钮的无障碍名称 */
  openSource: (domain: string) => string;
  /** 文档更新时间文案 */
  updatedAt: (date: string) => string;
}

export interface AiCitationBaseProps
  extends Omit<ComponentProps<"div">, "children" | "title" | "onSelect">, DataStatusProps {
  /** 可选顶部标题；非成功态时保持可见 */
  title?: ReactNode;
  /** 视觉布局形态：标准溯源卡（card）、磨砂浮层预览（popover）或无框内联条（inline） */
  variant?: AiCitationVariant;
  /** 受控的当前激活来源 ID */
  activeId?: string;
  /** 非受控的初始激活来源 ID */
  defaultActiveId?: string;
  /** 当前激活来源 ID 变化时触发 */
  onActiveIdChange?: (id: string) => void;
  /** 点击切换来源时回调对应的来源数据 */
  onSelect?: (source: AiCitationSource) => void;
  /** 覆盖数字型 score 的格式化（入参为数值） */
  formatValue?: (score: number) => string;
  /** 覆盖 publishedAt 的日期格式化 */
  formatDate?: (date: Date | string | number) => string;
  /** 覆盖组件内部文案 */
  labels?: Partial<AiCitationLabels>;
}

export type AiCitationProps<TSource = AiCitationData> = AiCitationBaseProps &
  DataSourceProps<AiCitationData, TSource>;
const CITATION_FOCUS_RING =
  "outline-none focus-visible:border-ring focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring";

const defaultFormatScore = (score: number): string => {
  const clamped = Math.max(0, Math.min(100, score));
  return `${new Intl.NumberFormat(undefined, { maximumFractionDigits: 1 }).format(clamped)}%`;
};

const defaultFormatDate = (value: Date | string | number): string => {
  if (typeof value === "string") return value;
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat(undefined, { dateStyle: "medium" }).format(date);
};

const formatRelevanceLabel = (
  score: number | string | undefined,
  formatValue: (score: number) => string,
  labels: AiCitationLabels,
): string | null => {
  if (score === undefined) return null;
  if (typeof score === "number") return labels.relevance(formatValue(score));
  const match = score.match(/(\d+(?:\.\d+)?)/);
  return match ? labels.relevance(formatValue(Number(match[1]))) : score;
};

const gridColumnsClass = (count: number) => {
  if (count <= 1) return "grid-cols-1";
  if (count === 2) return "grid-cols-1 sm:grid-cols-2";
  return "grid-cols-1 sm:grid-cols-3";
};

const CitationAnswerBlock = ({
  answer,
  sources,
  activeId,
  labels,
  onPick,
}: {
  answer: string;
  sources: readonly AiCitationSource[];
  activeId?: string;
  labels: AiCitationLabels;
  onPick: (src: AiCitationSource) => void;
}) => (
  <p data-slot="citation-answer" className="m-0 text-sm leading-relaxed text-foreground/95">
    <span>{answer}</span>
    {sources.length > 0 && (
      <span className="ml-1.5 inline-flex flex-wrap items-center gap-1 align-middle">
        {sources.map((src) => {
          const isSelected = src.id === activeId;
          return (
            <button
              key={src.id}
              type="button"
              aria-label={labels.citationBadge(src.index)}
              aria-pressed={isSelected}
              onClick={() => onPick(src)}
              className={cn(
                "inline-flex size-4.5 -translate-y-0.5 cursor-pointer items-center justify-center rounded-full border border-solid font-mono text-[10px] font-semibold tabular-nums transition-all",
                CITATION_FOCUS_RING,
                isSelected
                  ? "border-foreground bg-foreground text-background shadow-2xs"
                  : "border-border bg-muted/70 text-muted-foreground hover:border-foreground/35 hover:bg-muted hover:text-foreground dark:border-white/15 dark:bg-white/[0.06]",
              )}
            >
              {src.index}
            </button>
          );
        })}
      </span>
    )}
  </p>
);

const CitationSourceCard = ({
  source,
  selected,
  onPick,
}: {
  source: AiCitationSource;
  selected: boolean;
  onPick: (src: AiCitationSource) => void;
}) => (
  <button
    type="button"
    data-slot="citation-source-card"
    aria-pressed={selected}
    onClick={() => onPick(source)}
    className={cn(
      "group flex min-w-0 cursor-pointer flex-col gap-1.5 rounded-lg border border-solid p-2.5 text-left transition-all",
      CITATION_FOCUS_RING,
      selected
        ? "border-foreground/35 bg-card shadow-xs ring-1 ring-foreground/10 dark:border-white/30 dark:bg-white/[0.07] dark:ring-white/10"
        : "border-border/75 bg-muted/20 hover:border-foreground/25 hover:bg-muted/40 dark:border-white/10 dark:bg-white/[0.02] dark:hover:bg-white/[0.05]",
    )}
  >
    <div className="flex min-w-0 items-center gap-1.5">
      <span
        className={cn(
          "inline-flex size-4 shrink-0 items-center justify-center rounded-full font-mono text-[10px] font-semibold tabular-nums transition-colors",
          selected
            ? "bg-foreground text-background"
            : "bg-muted text-muted-foreground group-hover:text-foreground dark:bg-white/10",
        )}
      >
        {source.index}
      </span>
      <span className="truncate font-mono text-[11px] text-muted-foreground">{source.domain}</span>
    </div>
    <span className="line-clamp-2 text-xs font-medium leading-snug text-foreground">
      {source.title}
    </span>
  </button>
);

const CitationSourceStrip = ({
  sources,
  activeId,
  labels,
  onPick,
}: {
  sources: readonly AiCitationSource[];
  activeId?: string;
  labels: AiCitationLabels;
  onPick: (src: AiCitationSource) => void;
}) => (
  <div data-slot="citation-sources" className="flex flex-col gap-2">
    <div className="flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground">
      <BookOpen aria-hidden="true" className="size-3 shrink-0" />
      <span>{labels.sourcesHeading}</span>
      <span className="font-mono tabular-nums">({sources.length})</span>
    </div>
    <div className={cn("grid gap-2", gridColumnsClass(sources.length))}>
      {sources.map((src) => (
        <CitationSourceCard
          key={src.id}
          source={src}
          selected={src.id === activeId}
          onPick={onPick}
        />
      ))}
    </div>
  </div>
);

const toSafeExternalUrl = (raw?: string): string | undefined => {
  if (!raw) return undefined;
  try {
    const parsed = new URL(raw);
    return parsed.protocol === "http:" || parsed.protocol === "https:" ? parsed.href : undefined;
  } catch {
    return undefined;
  }
};

const CitationPreviewHeader = ({
  source,
  formatValue,
  labels,
}: {
  source: AiCitationSource;
  formatValue: (score: number) => string;
  labels: AiCitationLabels;
}) => {
  const relevance = formatRelevanceLabel(source.score, formatValue, labels);
  const safeUrl = toSafeExternalUrl(source.url);
  const SourceIcon = safeUrl ? Globe : FileText;
  return (
    <div className="flex flex-wrap items-center justify-between gap-2">
      <div className="flex min-w-0 flex-1 items-center gap-2">
        <span
          aria-hidden="true"
          className="inline-flex size-6 shrink-0 items-center justify-center rounded-md border border-solid border-border/75 bg-card text-muted-foreground dark:border-white/10 dark:bg-white/[0.05]"
        >
          <SourceIcon className="size-3.5" />
        </span>
        <span className="truncate text-xs font-semibold tracking-tight text-foreground">
          {source.title}
        </span>
      </div>
      <div className="flex shrink-0 items-center gap-1.5">
        {relevance && (
          <span className="inline-flex items-center rounded-md border border-solid border-success/25 bg-success/12 px-1.5 py-0.5 font-mono text-[11px] font-medium text-success tabular-nums">
            {relevance}
          </span>
        )}
        {safeUrl && (
          <a
            href={safeUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={labels.openSource(source.domain)}
            className={cn(
              "inline-flex size-6 items-center justify-center rounded-md border border-solid border-border/75 bg-card text-foreground transition-colors duration-(--ui-duration-fast) hover:border-foreground/30 hover:bg-accent dark:border-white/10 dark:bg-white/[0.05]",
              CITATION_FOCUS_RING,
            )}
          >
            <ArrowUpRight aria-hidden="true" className="size-3.5" />
          </a>
        )}
      </div>
    </div>
  );
};

const CitationSourcePreview = ({
  source,
  inline,
  formatValue,
  formatDate,
  labels,
}: {
  source: AiCitationSource;
  inline: boolean;
  formatValue: (score: number) => string;
  formatDate: (date: Date | string | number) => string;
  labels: AiCitationLabels;
}) => {
  const formattedDate =
    source.publishedAt !== undefined ? formatDate(source.publishedAt) : undefined;
  return (
    <div
      data-slot="citation-preview"
      className={cn(
        "flex flex-col gap-2.5 rounded-lg border border-solid p-3.5",
        inline
          ? "border-border bg-card shadow-xs dark:border-white/10"
          : "border-border/80 bg-muted/35 dark:border-white/10 dark:bg-white/[0.03]",
      )}
    >
      <CitationPreviewHeader source={source} formatValue={formatValue} labels={labels} />
      <blockquote className="m-0 border-l-2 border-solid border-foreground/20 pl-3 text-[13px] leading-relaxed text-foreground/90 dark:border-white/25">
        “{source.snippet}”
      </blockquote>
      <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] text-muted-foreground tabular-nums">
        <div className="flex min-w-0 items-center gap-1.5">
          <span className="truncate">{source.domain}</span>
          {formattedDate && <span className="shrink-0">· {labels.updatedAt(formattedDate)}</span>}
        </div>
        {source.badge && (
          <span className="rounded bg-muted px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-wide text-muted-foreground dark:bg-white/[0.06]">
            {source.badge}
          </span>
        )}
      </div>
    </div>
  );
};
function nativeDivProps<TSource>(props: AiCitationProps<TSource>) {
  const {
    data: _data,
    adapter: _adapter,
    status: _status,
    error: _error,
    onRetry: _onRetry,
    loadingState: _loadingState,
    emptyState: _emptyState,
    errorState: _errorState,
    title: _title,
    variant: _variant,
    activeId: _activeId,
    defaultActiveId: _defaultActiveId,
    onActiveIdChange: _onActiveIdChange,
    onSelect: _onSelect,
    formatValue: _formatValue,
    formatDate: _formatDate,
    labels: _labels,
    className: _className,
    ...rest
  } = props;
  return rest;
}

function CitationContent({
  data,
  active,
  variant,
  labels,
  formatValue,
  formatDate,
  onPick,
}: {
  data: AiCitationData;
  active?: AiCitationSource;
  variant: AiCitationVariant;
  labels: AiCitationLabels;
  formatValue: (score: number) => string;
  formatDate: (date: Date | string | number) => string;
  onPick: (src: AiCitationSource) => void;
}) {
  return (
    <>
      {data.answer && (
        <CitationAnswerBlock
          answer={data.answer}
          sources={data.sources}
          activeId={active?.id}
          labels={labels}
          onPick={onPick}
        />
      )}
      <CitationSourceStrip
        sources={data.sources}
        activeId={active?.id}
        labels={labels}
        onPick={onPick}
      />
      {active && (
        <CitationSourcePreview
          source={active}
          inline={variant === "inline"}
          formatValue={formatValue}
          formatDate={formatDate}
          labels={labels}
        />
      )}
    </>
  );
}

function useCitationState<TSource>(props: AiCitationProps<TSource>) {
  const data = useAdaptedData(props);
  const sources = data?.sources ?? [];
  const status = resolveDataStatus(props.status, sources.length === 0);
  const labels = useMemo(
    () => ({ ...DEFAULT_AI_CITATION_LABELS, ...props.labels }),
    [props.labels],
  );
  const [innerActiveId, setInnerActiveId] = useState(props.defaultActiveId ?? "");
  const currentId = props.activeId ?? innerActiveId;
  const active = sources.find((src) => src.id === currentId) ?? sources[0];

  const handlePick = (src: AiCitationSource) => {
    if (props.activeId === undefined) setInnerActiveId(src.id);
    props.onActiveIdChange?.(src.id);
    props.onSelect?.(src);
  };

  return {
    status,
    settled: status === "success" ? data : undefined,
    variant: props.variant ?? "card",
    labels,
    active,
    formatValue: props.formatValue ?? defaultFormatScore,
    formatDate: props.formatDate ?? defaultFormatDate,
    handlePick,
  };
}

export function AiCitation<TSource = AiCitationData>(props: AiCitationProps<TSource>) {
  const s = useCitationState(props);
  const titleId = useId();

  return (
    <div
      data-slot="ai-citation"
      data-variant={s.variant}
      data-status={s.status}
      aria-labelledby={props.title ? titleId : undefined}
      aria-busy={s.status === "loading" || undefined}
      className={cn(citationShellVariants({ variant: s.variant }), props.className)}
      {...nativeDivProps(props)}
    >
      {props.title && (
        <h2
          id={titleId}
          data-slot="citation-header"
          className="m-0 text-sm leading-5 font-semibold text-foreground"
        >
          {props.title}
        </h2>
      )}
      <DataState
        status={s.status}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={s.labels}
      >
        {s.settled && (
          <CitationContent
            data={s.settled}
            active={s.active}
            variant={s.variant}
            labels={s.labels}
            formatValue={s.formatValue}
            formatDate={s.formatDate}
            onPick={s.handlePick}
          />
        )}
      </DataState>
    </div>
  );
}
