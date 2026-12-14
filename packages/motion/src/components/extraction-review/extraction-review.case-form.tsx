/**
 * ExtractionReview 的纠错表单：正确值输入、原因单选、实时教训与键盘关闭。
 */
import { useEffect, useId, useRef, useState } from "react";
import { cn } from "@matt-ui/utils";
import { ExrModelMark } from "./extraction-review.parts.js";
import { exrDefaultReason } from "./extraction-review.model.js";
import type { ReviewField, ReviewModel, ReviewReason } from "./extraction-review.types.js";
import {
  exrBtn,
  exrForm,
  exrFormFoot,
  exrInput,
  exrLabel,
  exrLesson,
  exrReason,
  exrReasons,
  exrSaveBtn,
} from "./extraction-review.variants.js";

export interface ExrSavePayload {
  right?: string;
  reason: string;
  lesson: string;
}

interface FormProps {
  field: ReviewField;
  model: ReviewModel;
  reasons: readonly ReviewReason[];
  sourceName: string;
  onClose: () => void;
  onSave: (payload: ExrSavePayload) => void;
}
export const ExrCorrectionForm = ({
  field,
  model,
  reasons,
  sourceName,
  onClose,
  onSave,
}: FormProps) => {
  const uid = useId();
  const whyId = uid;
  const initialReason = exrDefaultReason(reasons, field.from);
  const [reasonLabel, setReasonLabel] = useState(initialReason.label);
  const reason = reasons.find((item) => item.label === reasonLabel) ?? initialReason;
  const lesson = reason.lesson(field.label, sourceName);

  return (
    <form
      className={exrForm}
      noValidate
      onKeyDownCapture={(e) => {
        if (e.key === "Escape") {
          e.preventDefault();
          e.stopPropagation();
          onClose();
        }
      }}
      onSubmit={(event) => {
        event.preventDefault();
        const trimmed = String(new FormData(event.currentTarget).get("right")).trim();
        onSave({ ...(trimmed ? { right: trimmed } : {}), reason: reason.label, lesson });
      }}
    >
      <CorrectionValue field={field} />
      <ReasonOptions {...{ whyId, model, lesson, reason, reasons, setReasonLabel }} />
      <div className={exrFormFoot}>
        <button type="button" className={exrBtn} onClick={onClose}>
          Cancel
        </button>
        <button type="submit" className={exrSaveBtn}>
          Save as failure case
        </button>
      </div>
    </form>
  );
};

function ReasonOptions({
  whyId,
  model,
  lesson,
  reason,
  reasons,
  setReasonLabel,
}: Pick<FormProps, "model" | "reasons"> & {
  whyId: string;
  lesson: string;
  reason: ReviewReason;
  setReasonLabel: (text: string) => void;
}) {
  return (
    <>
      {" "}
      <span className={exrLabel} id={whyId}>
        What went wrong
      </span>
      <div className={exrReasons} role="radiogroup" aria-labelledby={whyId}>
        {reasons.map((item) => (
          <label key={item.label} className={cn(exrReason, "exr-reason")}>
            <input
              type="radio"
              className="sr-only"
              name={whyId}
              value={item.label}
              checked={reason.label === item.label}
              onChange={() => setReasonLabel(item.label)}
            />
            <span>{item.label}</span>
          </label>
        ))}
      </div>
      <p className={exrLesson}>
        <span className="grid size-[18px] shrink-0 place-items-center" aria-hidden="true">
          <ExrModelMark id={model.id} />
        </span>
        <span className="min-w-0 break-words">{lesson}</span>
      </p>
    </>
  );
}
function CorrectionValue({ field }: { field: ReviewField }) {
  const rightId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  return (
    <>
      {" "}
      <label className={exrLabel} htmlFor={rightId}>
        Right value
      </label>
      <input
        ref={inputRef}
        id={rightId}
        className={exrInput}
        placeholder={field.value}
        autoComplete="off"
        dir="auto"
        name="right"
      />
    </>
  );
}
