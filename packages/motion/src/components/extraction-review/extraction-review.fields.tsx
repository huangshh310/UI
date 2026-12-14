/**
 * ExtractionReview 的字段输出卡片：模型抬头、抽取进度与字段地图。
 */
import { cn } from "@matt-ui/utils";
import type { RefObject } from "react";
import { ExrFieldRow } from "./extraction-review.field-row.js";
import { ExrModelMark } from "./extraction-review.parts.js";
import { exrFieldKind, type ExrFieldState } from "./extraction-review.model.js";
import type { ReviewDoc, ReviewModel } from "./extraction-review.types.js";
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
  fieldStates: Readonly<Record<string, ExrFieldState>>;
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
  fieldStates,
  onSelect,
  registerRef,
  fieldRefs,
  cardRef,
}: FieldsProps) => {
  const fromInput = doc.fields.filter((field) => exrFieldKind(field) === "input").length;
  const reading = doc.fields.length > 0 && filledCount < doc.fields.length;

  return (
    <div ref={cardRef} className={exrOutCard} data-exr-out="">
      <FieldHeading doc={doc} model={model} reading={reading} fromInput={fromInput} />
      <ul className={exrFields} aria-label="Fields">
        {doc.fields.length === 0 ? (
          <li className="px-2 py-2 text-[11px] leading-4 text-muted-foreground">
            No fields extracted.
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
              state={fieldStates[field.id]}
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
}: {
  doc: ReviewDoc;
  model: ReviewModel;
  reading: boolean;
  fromInput: number;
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
        title={reading ? "Reading the document…" : "Fields found word for word in the input"}
      >
        {reading ? "Reading…" : `${fromInput}/${doc.fields.length} from input`}
      </span>
    </div>
  );
}
