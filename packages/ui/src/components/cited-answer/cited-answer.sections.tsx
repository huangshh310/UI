import { cn } from "@matt-ui/utils";
import { ArrowRight } from "lucide-react";
import type { ReactNode } from "react";
import type { DataStatus } from "../data-state/index.js";
import type { CitationState } from "./cited-answer.interaction.js";
import { CitationPreview, SourceIcon } from "./cited-answer.preview.js";
import type { CitedAnswerBaseProps, CitedAnswerLabels, CitedSource } from "./cited-answer.types.js";
import { citedAction, citedControl, citedPanel, citedRaised } from "./cited-answer.variants.js";

export function CitationPanel({
  state,
  onOpenSource,
  formatDate,
}: {
  state: CitationState;
  onOpenSource: CitedAnswerBaseProps["onOpenSource"];
  formatDate: CitedAnswerBaseProps["formatDate"];
}) {
  const { panelId, opened, source, previewIndex, close, copy, notice, labels } = state;
  return (
    <section
      id={panelId}
      data-slot="cited-answer-preview"
      aria-label={opened && labels.previewRegion(opened)}
      aria-hidden={!opened}
      inert={!opened}
      className={citedPanel}
    >
      <div className="min-h-0 overflow-hidden">
        {source && previewIndex !== undefined && (
          <CitationPreview
            source={source}
            index={previewIndex}
            labels={labels}
            formatDate={formatDate}
            onClose={close}
            onOpen={onOpenSource}
            onCopy={copy}
            copied={notice === labels.copySuccess}
          />
        )}
      </div>
    </section>
  );
}

function CitationStatusOutput({ state }: { state: CitationState }) {
  const { notice, active, activeIndex, target, counts, opened, segments, cited, labels } = state;
  if (notice) return <>{notice}</>;
  if (active && activeIndex !== undefined) {
    return (
      <>
        <span className="font-medium text-card-foreground">{active.site}</span> ·{" "}
        {target?.sentence !== undefined
          ? active.title
          : labels.citedByCount(counts[activeIndex] ?? 0)}
      </>
    );
  }
  if (opened) return <>{labels.quoteFrom(opened.site)}</>;
  return <>{labels.citationSummary(segments.length, cited)}</>;
}

export function CitationFooter({
  state,
  onAction,
  actionLabel,
}: {
  state: CitationState;
  onAction: CitedAnswerBaseProps["onAction"];
  actionLabel: CitedAnswerBaseProps["actionLabel"];
}) {
  return (
    <div
      data-slot="cited-answer-footer"
      className="flex min-h-11 items-center justify-between gap-3 border-0 border-t border-solid border-border py-2 pr-2.5 pl-5 @max-[360px]:pl-3"
    >
      <output
        aria-live="polite"
        aria-atomic="true"
        className="min-w-0 truncate text-xs leading-4 text-muted-foreground"
      >
        <CitationStatusOutput state={state} />
      </output>
      {onAction && (
        <button
          type="button"
          data-slot="cited-answer-action"
          className={cn(citedControl, citedAction, citedRaised, "shrink-0")}
          onClick={onAction}
        >
          <span className="truncate">{actionLabel ?? state.labels.action}</span>
          <ArrowRight aria-hidden="true" size={14} className="shrink-0 text-muted-foreground" />
        </button>
      )}
    </div>
  );
}

export function CitationHeader({
  title,
  status,
  sources,
  pagesRead,
  labels,
}: {
  title?: ReactNode;
  status: DataStatus;
  sources: readonly CitedSource[];
  pagesRead?: number;
  labels: CitedAnswerLabels;
}) {
  const showMeta = status === "success";
  if (!title && !showMeta) return null;
  return (
    <div
      data-slot="cited-answer-header"
      className="flex flex-wrap items-center justify-between gap-2 text-xs leading-4 text-muted-foreground"
    >
      {title && <span className="font-medium text-card-foreground">{title}</span>}
      {showMeta && (
        <div className="flex items-center gap-2">
          {sources.length > 0 && (
            <span className="flex -space-x-1">
              {sources.slice(0, 3).map((item, i) => (
                <SourceIcon key={item.id} source={item} index={i} />
              ))}
            </span>
          )}
          <span>
            {labels.sourcesCount(sources.length)}
            {pagesRead !== undefined && ` · ${labels.pagesRead(pagesRead)}`}
          </span>
        </div>
      )}
    </div>
  );
}
