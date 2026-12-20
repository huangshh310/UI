"use client";

import { cn } from "@matt-ui/utils";
import { Fragment, useMemo, type KeyboardEvent } from "react";
import { DataState, resolveDataStatus, useAdaptedData } from "../data-state/index.js";
import {
  citationHighlighted,
  citationTrigger,
  useCitations,
  type CitationState,
} from "./cited-answer.interaction.js";
import { DEFAULT_CITED_ANSWER_LABELS } from "./cited-answer.model.js";
import { SourceIcon } from "./cited-answer.preview.js";
import { CitationFooter, CitationHeader, CitationPanel } from "./cited-answer.sections.js";
import type { CitedAnswerData, CitedAnswerProps } from "./cited-answer.types.js";
import {
  citedAnswerVariants,
  citedChip,
  citedControl,
  citedMarker,
  citedSentence,
} from "./cited-answer.variants.js";

const EMPTY_SEGMENTS: CitedAnswerData["segments"] = [];
const EMPTY_SOURCES: CitedAnswerData["sources"] = [];

function nativeDivProps<TSource>(props: CitedAnswerProps<TSource>) {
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
    open: _open,
    defaultOpen: _defaultOpen,
    onPreviewChange: _onPreviewChange,
    onOpenSource: _onOpenSource,
    onAction: _onAction,
    actionLabel: _actionLabel,
    formatDate: _formatDate,
    labels: _labels,
    className: _className,
    onKeyDownCapture: _onKeyDownCapture,
    ...rest
  } = props;
  return rest;
}

function CitationBody({ state }: { state: CitationState }) {
  const { paragraphs, active, target, sources, labels } = state;
  const focusSource = active && target?.sentence === undefined;
  return (
    <div
      data-slot="cited-answer-body"
      className="mt-3 space-y-2.5 text-[13px] leading-[22px] [overflow-wrap:anywhere]"
    >
      {paragraphs.map((paragraph) => (
        <p key={paragraph[0]?.index} className="m-0 [&+p]:mt-2.5">
          {paragraph.map(({ index, before, text, after, citations }) => {
            const highlighted = citationHighlighted(state, index, citations);
            return (
              <Fragment key={index}>
                {before}
                <span
                  data-slot="cited-answer-segment"
                  data-highlighted={highlighted || undefined}
                  className={cn(
                    citedSentence,
                    focusSource && !highlighted && "text-muted-foreground",
                  )}
                >
                  {text}
                  {citations.map((n) => {
                    const item = sources[n]!;
                    return (
                      <button
                        type="button"
                        key={item.id}
                        data-slot="cited-answer-marker"
                        className={cn(citedControl, citedMarker)}
                        aria-label={labels.markerAriaLabel(n + 1, item)}
                        {...citationTrigger(state, item, index)}
                      >
                        {n + 1}
                      </button>
                    );
                  })}
                </span>
                {after}
              </Fragment>
            );
          })}
        </p>
      ))}
    </div>
  );
}

function CitationChips({ state }: { state: CitationState }) {
  const { chips, sources } = state;
  function moveChip(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    let next: number;
    switch (event.key) {
      case "ArrowLeft":
        next = index - 1;
        break;
      case "ArrowRight":
        next = index + 1;
        break;
      case "Home":
        next = 0;
        break;
      case "End":
        next = sources.length - 1;
        break;
      default:
        return;
    }
    event.preventDefault();
    state.focusChip(next);
  }

  if (!sources.length) return null;
  return (
    <div ref={chips} data-slot="cited-answer-chips" className="mt-4 flex flex-wrap gap-1.5">
      {sources.map((item, i) => (
        <button
          key={item.id}
          type="button"
          data-slot="cited-answer-chip"
          className={cn(citedControl, citedChip)}
          {...citationTrigger(state, item)}
          onKeyDown={(e) => moveChip(e, i)}
        >
          <SourceIcon source={item} index={i} />
          <span className="max-w-[16ch] truncate">{item.site}</span>{" "}
          <span className="shrink-0 text-[11px] text-muted-foreground tabular-nums">{i + 1}</span>
          <span className="sr-only">，{item.title}</span>
        </button>
      ))}
    </div>
  );
}

function useCitedAnswerView<TSource>(input: CitedAnswerProps<TSource>) {
  const adapted = useAdaptedData(input);
  const status = resolveDataStatus(input.status, !adapted || adapted.segments.length === 0);
  const labels = useMemo(
    () => ({ ...DEFAULT_CITED_ANSWER_LABELS, ...input.labels }),
    [input.labels],
  );
  const sources = adapted?.sources ?? EMPTY_SOURCES;
  const state = useCitations({
    segments: adapted?.segments ?? EMPTY_SEGMENTS,
    sources,
    open: input.open,
    defaultOpen: input.defaultOpen,
    onPreviewChange: input.onPreviewChange,
    labels,
  });
  return { adapted, status, labels, sources, state };
}

function CitedDataRegion<TSource>({
  input,
  view,
}: {
  input: CitedAnswerProps<TSource>;
  view: ReturnType<typeof useCitedAnswerView<TSource>>;
}) {
  return (
    <DataState
      status={view.status}
      error={input.error}
      onRetry={input.onRetry}
      loadingState={input.loadingState}
      emptyState={input.emptyState}
      errorState={input.errorState}
      labels={view.labels}
      skeletonRows={3}
    >
      <CitationBody state={view.state} />
      <CitationChips state={view.state} />
      <CitationPanel
        state={view.state}
        onOpenSource={input.onOpenSource}
        formatDate={input.formatDate}
      />
    </DataState>
  );
}

export function CitedAnswer<TSource = CitedAnswerData>(input: CitedAnswerProps<TSource>) {
  const view = useCitedAnswerView(input);

  function handleKeys(event: KeyboardEvent<HTMLDivElement>) {
    input.onKeyDownCapture?.(event);
    if (event.key === "Escape" && view.state.opened && !event.defaultPrevented) {
      event.preventDefault();
      event.stopPropagation();
      view.state.close();
    }
  }

  return (
    <div
      {...nativeDivProps(input)}
      onKeyDownCapture={handleKeys}
      aria-busy={view.status === "loading" || undefined}
      data-slot="cited-answer"
      data-status={view.status}
      className={cn(citedAnswerVariants, input.className)}
    >
      <div className="px-5 py-4 @max-[360px]:p-3">
        <CitationHeader
          title={input.title}
          status={view.status}
          sources={view.sources}
          pagesRead={view.adapted?.pagesRead}
          labels={view.labels}
        />
        <CitedDataRegion input={input} view={view} />
      </div>
      {view.status === "success" && (
        <CitationFooter
          state={view.state}
          onAction={input.onAction}
          actionLabel={input.actionLabel}
        />
      )}
    </div>
  );
}
