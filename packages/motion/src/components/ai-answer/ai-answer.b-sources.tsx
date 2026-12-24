"use client";

import {
  BookOpen,
  Building2,
  FileText,
  Globe,
  Home,
  MessageSquare,
  TrainFront,
  type LucideIcon,
} from "lucide-react";
import { safeAnswerUrl } from "./ai-answer.a-parser.js";
import type {
  AiAnswerLabels,
  AiAnswerPhase,
  AiAnswerSource,
  AiAnswerSourceKind,
  SourcesRowProps,
} from "./ai-answer.types.js";
import { ANS_CLS, ansSourcesGridClass } from "./ai-answer.variants.js";

const SOURCE_KIND_ICONS: Record<AiAnswerSourceKind, LucideIcon> = {
  doc: FileText,
  chat: MessageSquare,
  wiki: BookOpen,
  transit: TrainFront,
  stay: Home,
  venue: Building2,
  web: Globe,
};

export function SourceGlyph({ source }: { source: AiAnswerSource }) {
  if (source.icon) {
    return (
      <span className={ANS_CLS.sourceIconBox} aria-hidden="true">
        {source.icon}
      </span>
    );
  }
  const Icon = source.kind ? SOURCE_KIND_ICONS[source.kind] : Globe;
  return (
    <span className={ANS_CLS.sourceIconBox} aria-hidden="true">
      <Icon size={10} strokeWidth={2} />
    </span>
  );
}

interface SourceCardItemProps {
  source: AiAnswerSource;
  index: number;
  lit: boolean;
  hideOnCompact: boolean;
  labels: AiAnswerLabels;
  onHighlightChange: (indices: readonly number[]) => void;
}

function SourceCardBody({ source, index }: { source: AiAnswerSource; index: number }) {
  return (
    <>
      <span className="flex w-full items-center gap-1.5">
        <SourceGlyph source={source} />
        <span className={ANS_CLS.sourceSite}>{source.site}</span>
        <span className={ANS_CLS.sourceIndex}>{index}</span>
      </span>
      <span className={ANS_CLS.sourceTitle}>{source.title}</span>
    </>
  );
}

function SourceCardItem({
  source,
  index,
  lit,
  hideOnCompact,
  labels,
  onHighlightChange,
}: SourceCardItemProps) {
  const safeUrl = safeAnswerUrl(source.url);
  const activate = () => onHighlightChange([index]);
  const clear = () => onHighlightChange([]);
  const ariaLabel = labels.sourceCardAria(index, source.site, source.title);
  return (
    <li className={hideOnCompact ? "min-w-0 @max-[480px]/ans:hidden" : "min-w-0"}>
      {safeUrl ? (
        <a
          href={safeUrl}
          target="_blank"
          rel="noopener noreferrer"
          data-slot="ans-source-card"
          data-source-index={index}
          data-lit={lit ? "true" : undefined}
          aria-label={ariaLabel}
          onMouseEnter={activate}
          onMouseLeave={clear}
          onFocus={activate}
          onBlur={clear}
          className={ANS_CLS.sourceCard}
        >
          <SourceCardBody source={source} index={index} />
        </a>
      ) : (
        <button
          type="button"
          data-slot="ans-source-card"
          data-source-index={index}
          data-lit={lit ? "true" : undefined}
          aria-label={ariaLabel}
          onMouseEnter={activate}
          onMouseLeave={clear}
          onFocus={activate}
          onBlur={clear}
          className={`${ANS_CLS.sourceCard} cursor-pointer appearance-none`}
        >
          <SourceCardBody source={source} index={index} />
        </button>
      )}
    </li>
  );
}

function buildOverflowIndices(total: number): number[] {
  const start = total > 3 ? 4 : 3;
  const indices: number[] = [];
  for (let i = start; i <= total; i += 1) indices.push(i);
  return indices;
}

interface SourcesOverflowProps {
  desktopMore: number;
  compactMore: number;
  lit: boolean;
  labels: AiAnswerLabels;
  onActivate: () => void;
  onClear: () => void;
}

function SourcesOverflowItem({
  desktopMore,
  compactMore,
  lit,
  labels,
  onActivate,
  onClear,
}: SourcesOverflowProps) {
  if (compactMore <= 0) return null;
  const ariaCount = desktopMore > 0 ? desktopMore : compactMore;
  return (
    <li className={desktopMore > 0 ? "flex" : "hidden @max-[480px]/ans:flex"}>
      <button
        type="button"
        data-slot="ans-sources-more"
        data-lit={lit ? "true" : undefined}
        aria-label={labels.citationMoreAria(ariaCount)}
        onMouseEnter={onActivate}
        onMouseLeave={onClear}
        onFocus={onActivate}
        onBlur={onClear}
        className={ANS_CLS.overflowBtn}
      >
        {desktopMore > 0 ? (
          <span className="text-[13px] leading-4 font-semibold text-foreground tabular-nums @max-[480px]/ans:hidden">
            +{desktopMore}
          </span>
        ) : null}
        <span className="hidden text-[13px] leading-4 font-semibold text-foreground tabular-nums @max-[480px]/ans:inline">
          +{compactMore}
        </span>
        <span className="text-[11px] leading-3.5 text-muted-foreground">{labels.moreLabel}</span>
      </button>
    </li>
  );
}

export function AnswerSourcesRow({
  sources,
  litIndices,
  labels,
  onHighlightChange,
}: SourcesRowProps) {
  if (sources.length === 0) return null;
  const visibleSources = sources.slice(0, 3);
  const overflowIndices = buildOverflowIndices(sources.length);
  const overflowLit = overflowIndices.some((idx) => litIndices.has(idx));

  return (
    <ul
      data-slot="ans-sources"
      aria-label={labels.sourcesHeading}
      className={ansSourcesGridClass(sources.length)}
    >
      {visibleSources.map((source, idx) => (
        <SourceCardItem
          key={source.id}
          source={source}
          index={idx + 1}
          lit={litIndices.has(idx + 1)}
          hideOnCompact={idx === 2}
          labels={labels}
          onHighlightChange={onHighlightChange}
        />
      ))}
      <SourcesOverflowItem
        desktopMore={Math.max(0, sources.length - 3)}
        compactMore={Math.max(0, sources.length - 2)}
        lit={overflowLit}
        labels={labels}
        onActivate={() => onHighlightChange(overflowIndices)}
        onClear={() => onHighlightChange([])}
      />
    </ul>
  );
}

interface PhaseIndicatorProps {
  phase: AiAnswerPhase;
  sourceCount: number;
  labels: AiAnswerLabels;
}

export function AnswerPhaseRow({ phase, sourceCount, labels }: PhaseIndicatorProps) {
  const isActive = phase === "reading" || phase === "writing";
  const label =
    phase === "reading"
      ? labels.phaseReading(sourceCount)
      : phase === "writing"
        ? labels.phaseWriting
        : phase === "stopped"
          ? labels.phaseStopped
          : labels.phaseDone;

  return (
    <div data-slot="ans-phase" data-phase={phase} className={ANS_CLS.phaseRow}>
      <svg
        width="16"
        height="16"
        viewBox="0 0 16 16"
        fill="none"
        aria-hidden="true"
        data-slot={isActive ? "ans-spark-active" : "ans-spark"}
        className="shrink-0 text-signal"
      >
        <path
          d="M6.5 1.75L7.85 5.4L11.5 6.75L7.85 8.1L6.5 11.75L5.15 8.1L1.5 6.75L5.15 5.4L6.5 1.75Z"
          fill="currentColor"
        />
        <path
          d="M12.2 9.3L12.95 11.25L14.9 12L12.95 12.75L12.2 14.7L11.45 12.75L9.5 12L11.45 11.25L12.2 9.3Z"
          fill="currentColor"
          opacity="0.72"
        />
      </svg>
      <span data-slot={isActive ? "ans-shimmer" : "ans-phase-label"}>{label}</span>
    </div>
  );
}
