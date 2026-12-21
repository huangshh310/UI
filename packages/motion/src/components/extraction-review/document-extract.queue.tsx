/**
 * DocumentExtractionReview 的待核对顺序队列、局部放大预览与状态横幅。
 */
import { cn } from "@matt-ui/utils";
import { Check } from "lucide-react";
import type { CSSProperties, RefObject } from "react";
import type { ComputedDocumentExtractModel } from "./document-extract.model.js";
import type {
  DocumentExtractField,
  DocumentExtractLabels,
  DocumentExtractPage,
  DocumentExtractQuote,
  DocumentExtractRect,
  DocumentExtractSeverity,
} from "./document-extract.types.js";
import {
  deBannerHold,
  deBannerOk,
  deBoxClass,
  deCheckCard,
  deChoicePrimary,
  deChoiceSecondary,
  deQueuedRow,
  deSectionBar,
  deSeverityDotClass,
  deSeverityTextClass,
} from "./document-extract.variants.js";

interface DocumentCropPreviewProps {
  page: DocumentExtractPage;
  rect: DocumentExtractRect;
  severity: DocumentExtractSeverity;
}

function DocumentCropPreview({ page, rect, severity }: DocumentCropPreviewProps) {
  const zoom = 1.25;
  const centerX = ((rect.x + rect.width / 2) / 100) * page.width;
  const centerY = ((rect.y + rect.height / 2) / 100) * page.height;
  const pageStyle: CSSProperties = {
    width: page.width,
    height: page.height,
    transform: `translate(${-centerX * zoom}px, ${-centerY * zoom}px) scale(${zoom})`,
    transformOrigin: "0 0",
  };

  return (
    <div
      aria-hidden="true"
      data-slot="document-extract-crop"
      className="relative h-16 w-full overflow-hidden rounded-lg border border-border/80 bg-white text-slate-900 select-none"
    >
      <div className="pointer-events-none absolute top-1/2 left-1/2">
        <div className="relative" style={pageStyle}>
          {page.node}
          <div
            className={cn("absolute rounded-[3px]", deBoxClass(severity))}
            style={{
              left: `${rect.x}%`,
              top: `${rect.y}%`,
              width: `${rect.width}%`,
              height: `${rect.height}%`,
            }}
          />
        </div>
      </div>
    </div>
  );
}

function DocumentQuoteSnippet({ quote }: { quote: DocumentExtractQuote }) {
  const highlight = quote.highlight;
  const idx = highlight ? quote.text.indexOf(highlight) : -1;

  return (
    <div
      data-slot="document-extract-quote"
      className="rounded-lg border border-border/80 bg-muted/50 px-3 py-2 text-xs leading-relaxed text-foreground"
    >
      {quote.source && (
        <p className="mb-1 font-mono text-[10.5px] text-muted-foreground">{quote.source}</p>
      )}
      <p className="m-0">
        {idx >= 0 && highlight ? (
          <>
            {quote.text.slice(0, idx)}
            <mark className="rounded bg-warning-soft px-1 py-0.5 font-mono text-warning">
              {highlight}
            </mark>
            {quote.text.slice(idx + highlight.length)}
          </>
        ) : (
          quote.text
        )}
      </p>
    </div>
  );
}

interface ActiveCheckCardProps {
  field: DocumentExtractField;
  page: DocumentExtractPage;
  cardRef: RefObject<HTMLDivElement | null>;
  onChoose: (fieldId: string, choiceId: string) => void;
}

function resolveCropRect(field: DocumentExtractField): DocumentExtractRect | null {
  if (field.crop === false) return null;
  if (typeof field.crop === "object") return field.crop;
  return field.rect ?? null;
}

function ChoiceButtons({
  fieldId,
  choices,
  onChoose,
}: {
  fieldId: string;
  choices: NonNullable<DocumentExtractField["choices"]>;
  onChoose: (fieldId: string, choiceId: string) => void;
}) {
  return (
    <div className="flex flex-wrap items-center gap-2 pt-0.5">
      {choices.map((choice, index) => {
        const isPrimary = choice.emphasis ? choice.emphasis === "primary" : index === 0;
        return (
          <button
            key={choice.id}
            type="button"
            className={isPrimary ? deChoicePrimary : deChoiceSecondary}
            onClick={() => onChoose(fieldId, choice.id)}
          >
            {choice.label}
          </button>
        );
      })}
    </div>
  );
}

function ActiveCheckCard({ field, page, cardRef, onChoose }: ActiveCheckCardProps) {
  const severity: DocumentExtractSeverity = field.severity ?? "warn";
  const cropRect = resolveCropRect(field);
  const toneClass = deSeverityTextClass(severity);

  return (
    <div ref={cardRef} data-slot="document-extract-active-check" className={deCheckCard}>
      <div className="flex flex-wrap items-baseline justify-between gap-2 font-mono text-[11px] uppercase tracking-[0.05em]">
        <span className={cn("font-semibold", toneClass)}>{field.alertTitle ?? field.label}</span>
        <span className={cn("tabular-nums", toneClass)}>{field.alertValue ?? field.value}</span>
      </div>
      {cropRect && <DocumentCropPreview page={page} rect={cropRect} severity={severity} />}
      {field.quote && <DocumentQuoteSnippet quote={field.quote} />}
      {field.reason && (
        <p className="m-0 text-[13px] leading-relaxed text-muted-foreground">{field.reason}</p>
      )}
      {field.choices && field.choices.length > 0 && (
        <ChoiceButtons fieldId={field.id} choices={field.choices} onChoose={onChoose} />
      )}
    </div>
  );
}

function ResolvedBanner({
  model,
  labels,
}: {
  model: ComputedDocumentExtractModel;
  labels: DocumentExtractLabels;
}) {
  if (model.heldNames.length > 0) {
    return (
      <output data-slot="document-extract-banner" className={deBannerHold}>
        <span aria-hidden="true" className="h-2 w-2 shrink-0 rounded-full bg-destructive" />
        <span>{labels.onHold(model.heldNames)}</span>
      </output>
    );
  }
  return (
    <output data-slot="document-extract-banner" className={deBannerOk}>
      <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
      <span>{labels.allChecked(model.confirmedCount)}</span>
    </output>
  );
}

function QueuedCheckRow({ field, nextBadge }: { field: DocumentExtractField; nextBadge: string }) {
  const severity: DocumentExtractSeverity = field.severity ?? "warn";
  return (
    <div data-slot="document-extract-queued" className={deQueuedRow}>
      <div className="flex min-w-0 items-center gap-2">
        <span
          aria-hidden="true"
          className={cn("h-1.5 w-1.5 shrink-0 rounded-full", deSeverityDotClass(severity))}
        />
        <span className="truncate font-medium text-foreground">{field.label}</span>
        <span className={cn("truncate font-mono text-xs", deSeverityTextClass(severity))}>
          {field.value}
        </span>
      </div>
      <span className="shrink-0 text-xs text-muted-foreground">{nextBadge}</span>
    </div>
  );
}

interface DocumentCheckQueueProps {
  model: ComputedDocumentExtractModel;
  page: DocumentExtractPage;
  labels: DocumentExtractLabels;
  checkCardRef: RefObject<HTMLDivElement | null>;
  onChoose: (fieldId: string, choiceId: string) => void;
}

export function DocumentCheckQueue({
  model,
  page,
  labels,
  checkCardRef,
  onChoose,
}: DocumentCheckQueueProps) {
  if (model.checkFields.length === 0) return null;
  if (!model.activeCheck) return <ResolvedBanner model={model} labels={labels} />;

  return (
    <div data-slot="document-extract-queue" className="flex flex-col gap-2.5">
      <div className={deSectionBar}>
        <span>{labels.toCheckHeading}</span>
        <span className="tabular-nums">
          {labels.queueProgress(model.activeStepNumber, model.checkFields.length)}
        </span>
      </div>
      <ActiveCheckCard
        field={model.activeCheck}
        page={page}
        cardRef={checkCardRef}
        onChoose={onChoose}
      />
      {model.queuedChecks.map((queued) => (
        <QueuedCheckRow key={queued.id} field={queued} nextBadge={labels.nextBadge} />
      ))}
    </div>
  );
}
