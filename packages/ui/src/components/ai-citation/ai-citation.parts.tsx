"use client";

/**
 * AiCitation 内部子部件：正文行内角标、紧凑横向来源条与分层引文预览卡。
 */
import { cn } from "@matt-ui/utils";
import { ArrowUpRight, BookOpen, FileText, Globe } from "lucide-react";
import type { AiCitationLabels, AiCitationSource } from "./ai-citation.types.js";

const CITATION_FOCUS_RING =
  "outline-none focus-visible:border-ring focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring";

export const defaultFormatScore = (score: number): string => {
  const clamped = Math.max(0, Math.min(100, score));
  return `${new Intl.NumberFormat(undefined, { maximumFractionDigits: 1 }).format(clamped)}%`;
};

export const defaultFormatDate = (value: Date | string | number): string => {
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

export const CitationAnswerBlock = ({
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

export const CitationSourceStrip = ({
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

export const CitationSourcePreview = ({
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
