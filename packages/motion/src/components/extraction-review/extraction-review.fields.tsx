/**
 * ExtractionReview 的字段输出卡片：模型抬头、抽取进度与字段地图。
 */
import { cn } from "@matt-ui/utils";
import type { RefObject } from "react";
import { ExrFieldRow } from "./extraction-review.field-row.js";
import { ExrModelMark } from "./extraction-review.parts.js";
import { exrFieldKind } from "./extraction-review.model.js";
import type { ExtractionReviewLabels, ReviewDoc, ReviewModel } from "./extraction-review.types.js";
import {
  exrFields,
  exrOutCard,
  exrOutHead,
  exrWho,
  exrWhoName,
  exrWhoSub,
} from "./extraction-review.variants.js";

interface FieldsProps {
  doc: ReviewDoc;
  model: ReviewModel;
  filledCount: number;
  selectedId: string | null;
  labels: ExtractionReviewLabels;
  onSelect: (fieldId: string) => void;
  registerRef: (fieldId: string, node: HTMLButtonElement | null) => void;
  fieldRefs: RefObject<Map<string, HTMLButtonElement>>;
  cardRef: RefObject<HTMLDivElement | null>;
}

export const ExrFieldsCard = ({
  doc,
  model,
  filledCount,
  selectedId,
  labels,
  onSelect,
  registerRef,
  fieldRefs,
  cardRef,
}: FieldsProps) => {
  const fromInput = doc.fields.filter((field) => exrFieldKind(field) === "input").length;
  const reading = doc.fields.length > 0 && filledCount < doc.fields.length;

  return (
    <div ref={cardRef} data-slot="extraction-review-fields" className={exrOutCard} data-exr-out="">
      <FieldHeading
        doc={doc}
        model={model}
        reading={reading}
        fromInput={fromInput}
        labels={labels}
      />
      <ul className={exrFields} aria-label={labels.fieldsList}>
        {doc.fields.length === 0 ? (
          <li className="px-2 py-2 text-[11px] leading-4 text-muted-foreground">
            {labels.fieldsEmpty}
          </li>
        ) : (
          doc.fields.map((field, index) => (
            <ExrFieldRow
              key={field.id}
              field={field}
              index={index}
              doc={doc}
              revealed={index < filledCount}
              selected={selectedId === field.id}
              labels={labels}
              onSelect={onSelect}
              registerRef={registerRef}
              fieldRefs={fieldRefs}
            />
          ))
        )}
      </ul>
    </div>
  );
};

function FieldHeading({
  doc,
  model,
  reading,
  fromInput,
  labels,
}: {
  doc: ReviewDoc;
  model: ReviewModel;
  reading: boolean;
  fromInput: number;
  labels: ExtractionReviewLabels;
}) {
  return (
    <div className={exrOutHead}>
      <span className="grid size-6 shrink-0 place-items-center" aria-hidden="true">
        <ExrModelMark id={model.id} />
      </span>
      <div className={exrWho}>
        <b className={exrWhoName} title={model.name}>
          {model.name}
        </b>
        {model.subtitle ? (
          <span className={exrWhoSub} title={model.subtitle}>
            {model.subtitle}
          </span>
        ) : null}
      </div>
      <span
        className={cn(
          "exr-count ml-auto shrink-0 rounded-md px-1.5 py-0.5 text-[11px] leading-4 font-medium whitespace-nowrap",
        )}
        title={reading ? labels.readingTooltip : labels.fromInputTooltip}
      >
        {reading ? labels.reading : labels.fromInputCount(fromInput, doc.fields.length)}
      </span>
    </div>
  );
}
