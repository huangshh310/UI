"use client";

import { cn } from "@matt-ui/utils";
import { ArrowRight } from "lucide-react";
import { Fragment, type KeyboardEvent } from "react";
import {
  useCitations,
  citationHighlighted,
  citationTrigger,
  type CitationState,
} from "./cited-answer.interaction.js";
import { CitationPreview, SourceIcon } from "./cited-answer.preview.js";

import type { CitedAnswerProps } from "./cited-answer.types.js";
import {
  citedAnswerVariants,
  citedAction,
  citedChip,
  citedControl,
  citedMarker,
  citedPanel,
  citedRaised,
  citedSentence,
} from "./cited-answer.variants.js";

function CitationBody({ state }: { state: CitationState }) {
  const { paragraphs, active, target, sources } = state;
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
                        aria-label={`来源 ${n + 1}：${item.site} · ${item.title}`}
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
    <div ref={chips} className="mt-4 flex flex-wrap gap-1.5">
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
function CitationPanel({
  state,
  onOpenSource,
}: {
  state: CitationState;
  onOpenSource: CitedAnswerProps["onOpenSource"];
}) {
  const { panelId, opened, source, previewIndex, close, copy, notice } = state;
  return (
    <section
      id={panelId}
      data-slot="cited-answer-preview"
      aria-label={opened && `来源预览：${opened.title}`}
      aria-hidden={!opened}
      inert={!opened}
      className={citedPanel}
    >
      <div className="min-h-0 overflow-hidden">
        {source && previewIndex !== undefined && (
          <CitationPreview
            source={source}
            index={previewIndex}
            onClose={close}
            onOpen={onOpenSource}
            onCopy={copy}
            copied={notice === "已复制引文"}
          />
        )}
      </div>
    </section>
  );
}
function CitationFooter({
  state,
  action,
}: {
  state: CitationState;
  action: CitedAnswerProps["action"];
}) {
  const { notice, active, activeIndex, target, counts, opened, segments, cited } = state;
  return (
    <div className="flex min-h-11 items-center justify-between gap-3 border-0 border-t border-solid border-border py-2 pr-2.5 pl-5 @max-[360px]:pl-3">
      <output
        aria-live="polite"
        aria-atomic="true"
        className="min-w-0 truncate text-xs leading-4 text-muted-foreground"
      >
        {notice ||
          (active && activeIndex !== undefined ? (
            <>
              <span className="font-medium text-card-foreground">{active.site}</span> ·{" "}
              {target?.sentence !== undefined ? active.title : `被 ${counts[activeIndex]} 句引用`}
            </>
          ) : opened ? (
            <>
              引文来自 <span className="font-medium text-card-foreground">{opened.site}</span>
            </>
          ) : (
            <>
              {segments.length} 句中有{" "}
              <span className="font-medium text-card-foreground">{cited}</span> 句标注了来源
            </>
          ))}
      </output>
      {action && (
        <button
          type="button"
          data-slot="cited-answer-action"
          className={cn(citedControl, citedAction, citedRaised, "shrink-0")}
          onClick={() => action.onClick()}
        >
          <span className="truncate">{action.label}</span>
          <ArrowRight aria-hidden="true" size={14} className="shrink-0 text-muted-foreground" />
        </button>
      )}
    </div>
  );
}
export function CitedAnswer(input: CitedAnswerProps) {
  const {
    segments,
    sources,
    pagesRead,
    defaultOpen,
    onOpenSource,
    onPreviewChange,
    action,
    className,
    onKeyDownCapture,
    ...props
  } = input;
  const state = useCitations({ segments, sources, defaultOpen, onPreviewChange });

  function handleKeys(event: KeyboardEvent<HTMLDivElement>) {
    onKeyDownCapture?.(event);
    if (event.key === "Escape" && state.opened && !event.defaultPrevented) {
      event.preventDefault();
      event.stopPropagation();
      state.close();
    }
  }
  return (
    <div
      {...props}
      onKeyDownCapture={handleKeys}
      data-slot="cited-answer"
      className={cn(citedAnswerVariants, className)}
    >
      <div className="px-5 py-4 @max-[360px]:p-3">
        <div className="flex items-center gap-2 text-xs leading-4 text-muted-foreground">
          {sources.length > 0 && (
            <span className="flex -space-x-1">
              {sources.slice(0, 3).map((item, i) => (
                <SourceIcon key={item.id} source={item} index={i} />
              ))}
            </span>
          )}
          <span>
            {sources.length} 个来源{pagesRead !== undefined && ` · 已阅读 ${pagesRead} 页`}
          </span>
        </div>

        <CitationBody state={state} />
        <CitationChips state={state} />
        <CitationPanel state={state} onOpenSource={onOpenSource} />
      </div>
      <CitationFooter state={state} action={action} />
    </div>
  );
}
