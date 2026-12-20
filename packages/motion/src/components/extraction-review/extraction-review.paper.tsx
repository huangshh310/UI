/**
 * ExtractionReview 的原文卡片：来源抬头、正文与逐词高亮。
 */
import { useMemo, type RefObject } from "react";
import { ExrLogo } from "./extraction-review.parts.js";
import { exrHighlight, exrTone } from "./extraction-review.model.js";
import type { ExtractionReviewLabels, ReviewDoc } from "./extraction-review.types.js";
import {
  exrDocCard,
  exrDocHead,
  exrLogo,
  exrPaper,
  exrPaperScroll,
  exrPaperText,
  exrWho,
  exrWhoName,
  exrWhoSub,
} from "./extraction-review.variants.js";

interface PaperProps {
  doc: ReviewDoc;
  filledCount: number;
  selectedId: string | null;
  labels: ExtractionReviewLabels;
  quoteRefs: RefObject<Map<string, HTMLElement>>;
  cardRef: RefObject<HTMLDivElement | null>;
}

function PaperHeader({ doc, labels }: { doc: ReviewDoc; labels: ExtractionReviewLabels }) {
  const sourceName = doc.source?.name ?? labels.defaultSourceName;
  return (
    <div className={exrDocHead}>
      <ExrLogo logo={doc.source?.logo} className={exrLogo} />
      <div className={exrWho}>
        <b className={exrWhoName} title={sourceName}>
          {sourceName}
        </b>
        <span className={exrWhoSub}>{labels.inputLabel}</span>
      </div>
    </div>
  );
}

export const ExrPaper = ({
  doc,
  filledCount,
  selectedId,
  labels,
  quoteRefs,
  cardRef,
}: PaperProps) => (
  <div ref={cardRef} data-slot="extraction-review-paper" className={exrDocCard} data-exr-doc="">
    <PaperHeader doc={doc} labels={labels} />
    <div className={exrPaper}>
      <div
        className={exrPaperScroll}
        // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- 滚动区域需要支持键盘滚动。
        tabIndex={0}
        aria-label={labels.docTextAriaLabel(doc.title)}
      >
        <p className="m-0 truncate text-xs leading-4 font-medium text-foreground" title={doc.title}>
          {doc.title}
        </p>
        {doc.meta ? (
          <p
            className="m-0 mt-0.5 truncate text-[11px] leading-4 text-muted-foreground"
            title={doc.meta}
          >
            {doc.meta}
          </p>
        ) : null}
        <Highlights
          doc={doc}
          selectedId={selectedId}
          labels={labels}
          quoteRefs={quoteRefs}
          filledCount={filledCount}
        />
      </div>
    </div>
  </div>
);

function Highlights({
  doc,
  selectedId,
  labels,
  quoteRefs,
  filledCount,
}: Omit<PaperProps, "cardRef">) {
  const segments = useMemo(() => exrHighlight(doc.text, doc.fields), [doc.text, doc.fields]);
  return (
    <p className={exrPaperText}>
      {doc.text.length === 0 ? (
        <span className="text-muted-foreground">{labels.docTextEmpty}</span>
      ) : (
        segments.map((segment, index) => {
          if (segment.fieldId === undefined || segment.fieldIndex === undefined) {
            return <span key={index}>{segment.text}</span>;
          }
          const fieldId = segment.fieldId;
          const fieldIndex = segment.fieldIndex;
          const revealed = fieldIndex < filledCount;
          const hot = revealed && selectedId === fieldId;
          return (
            <mark
              key={index}
              ref={(node) => {
                if (node) quoteRefs.current.set(fieldId, node);
                else quoteRefs.current.delete(fieldId);
              }}
              className="exr-quote"
              data-tone={exrTone(fieldIndex)}
              data-on={revealed ? "" : undefined}
              data-hot={hot ? "" : undefined}
            >
              {segment.text}
            </mark>
          );
        })
      )}
    </p>
  );
}
