/**
 * ExtractionReview 的字段详情卡片：阅读骨架、来源轨迹、核对/纠错动作与空字段。
 */
import { useEffect, useRef, useState, type RefObject } from "react";
import { Check, Flag } from "lucide-react";
import { cn } from "@matt-ui/utils";
import { ExrCorrectionForm, type ExrSavePayload } from "./extraction-review.case-form.js";
import { ExrOriginTrail } from "./extraction-review.trail.js";
import { exrFieldKind, exrSourceName } from "./extraction-review.model.js";
import type {
  ExtractionReviewLabels,
  ReviewDoc,
  ReviewField,
  ReviewModel,
  ReviewReason,
} from "./extraction-review.types.js";
import {
  exrActions,
  exrBtn,
  exrDetailCard,
  exrDetailHead,
  exrDetailValue,
  exrLabel,
  exrSaved,
  exrTrail,
  exrTrailItem,
  exrType,
} from "./extraction-review.variants.js";

export interface ExrDetailProps {
  doc: ReviewDoc;
  model: ReviewModel;
  field: ReviewField | undefined;
  revealed: boolean;
  reasons: readonly ReviewReason[];
  labels: ExtractionReviewLabels;
  onCheck?: (field: ReviewField) => void;
  onSave?: (field: ReviewField, payload: ExrSavePayload) => void;
  cardRef: RefObject<HTMLDivElement | null>;
}

const exrBadgeBase =
  "ml-auto shrink-0 rounded-md px-1.5 py-0.5 text-[11px] leading-4 font-medium whitespace-nowrap";
const exrKeyHead =
  "inline-block min-w-0 max-w-[60%] truncate rounded-[5px] bg-muted px-1.5 py-0.5 font-mono text-[11px] leading-[13px] text-muted-foreground";

type DetailData = Omit<ExrDetailProps, "field"> & { field: ReviewField };

function DetailLoading({ field, labels, cardRef }: DetailData) {
  return (
    <div
      ref={cardRef}
      data-slot="extraction-review-detail"
      className={exrDetailCard}
      aria-busy="true"
      aria-live="polite"
    >
      <div className={exrDetailHead}>
        <code className={exrKeyHead} dir="ltr" title={field.label}>
          {field.label}
        </code>
        <span className={exrType}>{field.type}</span>
        <span className={cn(exrBadgeBase, "exr-count")}>{labels.reading}</span>
      </div>
      <p className={exrDetailValue}>
        <i className="exr-skel h-4 w-24" />
      </p>
      <p className={cn(exrLabel, "mt-2")}>{labels.whereItCameFrom}</p>
      <ol className={exrTrail} aria-hidden="true">
        <li className={exrTrailItem}>
          <i className="exr-skel exr-skel--dot" />
          <i className="exr-skel exr-skel--line" />
        </li>
        <li className={exrTrailItem}>
          <i className="exr-skel exr-skel--dot" />
          <i className="exr-skel exr-skel--line" style={{ width: "62%" }} />
        </li>
      </ol>
      <div className={exrActions} aria-hidden="true">
        <i className="exr-skel exr-skel--btn" />
        <i className="exr-skel exr-skel--btn" />
      </div>
    </div>
  );
}

const tones = {
  wrong: "bg-destructive/10 text-destructive",
  checked: "bg-success/10 text-success",
  lookup: "exr-count",
  empty: "bg-muted text-muted-foreground",
  input: "bg-muted text-muted-foreground",
};

function badgeText(key: keyof typeof tones, labels: ExtractionReviewLabels): string {
  const map: Record<keyof typeof tones, string> = {
    wrong: labels.badgeWrong,
    checked: labels.badgeChecked,
    lookup: labels.badgeLookup,
    empty: labels.badgeEmpty,
    input: labels.badgeInput,
  };
  return map[key];
}

function ValueHeading({ field, labels }: Pick<DetailData, "field" | "labels">) {
  const kind = exrFieldKind(field);
  const state = field.reviewState;
  const key = state?.status ?? kind;
  const wrong = state?.status === "wrong";
  const right = wrong ? state.right : undefined;
  return (
    <>
      <div className={exrDetailHead}>
        <code className={exrKeyHead} dir="ltr" title={field.label}>
          {field.label}
        </code>
        <span className={exrType}>{field.type}</span>
        <span className={cn(exrBadgeBase, tones[key])}>{badgeText(key, labels)}</span>
      </div>
      <p className={exrDetailValue} dir="auto">
        {kind === "empty" ? (
          <span className="text-muted-foreground">{labels.emptyValue}</span>
        ) : wrong ? (
          <>
            <s
              className="text-base font-normal text-muted-foreground line-through"
              title={field.value}
            >
              {field.value}
            </s>
            {right ? (
              <span className="min-w-0 break-words text-foreground" title={right}>
                {right}
              </span>
            ) : null}
          </>
        ) : (
          <span className="min-w-0 break-words" title={field.value}>
            {field.value}
          </span>
        )}
      </p>
    </>
  );
}

function CheckSlot({
  checked,
  field,
  labels,
  onCheck,
}: {
  checked: boolean;
  field: ReviewField;
  labels: ExtractionReviewLabels;
  onCheck?: (field: ReviewField) => void;
}) {
  if (checked) {
    return (
      <p className={cn(exrSaved, "text-success")}>
        <Check aria-hidden="true" className="size-3.5 shrink-0" /> {labels.checkedByYou}
      </p>
    );
  }
  if (!onCheck) return null;
  return (
    <button type="button" className={exrBtn} onClick={() => onCheck(field)}>
      <Check aria-hidden="true" className="size-3.5 shrink-0" /> {labels.looksRight}
    </button>
  );
}

function DetailActions({
  field,
  labels,
  onCheck,
  canSave,
  markWrongRef,
  setFormOpen,
}: Pick<DetailData, "field" | "labels" | "onCheck"> & {
  canSave: boolean;
  markWrongRef: RefObject<HTMLButtonElement | null>;
  setFormOpen: (open: boolean) => void;
}) {
  const status = field.reviewState?.status;
  if (status === "wrong") {
    return (
      <div className={exrActions}>
        <p
          className={cn(
            exrSaved,
            "col-span-2 rounded-lg bg-destructive/10 px-2.5 py-1.5 text-destructive",
          )}
        >
          <Flag aria-hidden="true" className="size-3.5 shrink-0" /> {labels.savedAsCase}
        </p>
      </div>
    );
  }
  const checked = status === "checked";
  if (!checked && !onCheck && !canSave) return null;
  return (
    <div className={exrActions}>
      <CheckSlot checked={checked} field={field} labels={labels} onCheck={onCheck} />
      {canSave && (
        <button
          ref={markWrongRef}
          type="button"
          className={exrBtn}
          aria-expanded={false}
          onClick={() => setFormOpen(true)}
        >
          <Flag aria-hidden="true" className="size-3.5 shrink-0" /> {labels.markAsWrong}
        </button>
      )}
    </div>
  );
}

function ExrDetailContent({
  doc,
  field,
  model,
  reasons,
  labels,
  formOpen,
  onCheck,
  onSave,
  markWrongRef,
  setFormOpen,
  closeForm,
}: Omit<DetailData, "cardRef" | "revealed"> & {
  formOpen: boolean;
  markWrongRef: RefObject<HTMLButtonElement | null>;
  setFormOpen: (open: boolean) => void;
  closeForm: () => void;
}) {
  const kind = exrFieldKind(field);
  if (formOpen && onSave) {
    return (
      <ExrCorrectionForm
        field={field}
        model={model}
        reasons={reasons}
        sourceName={exrSourceName(field, doc, labels.defaultSourceName)}
        labels={labels}
        onClose={closeForm}
        onSave={(payload) => (setFormOpen(false), onSave(field, payload))}
      />
    );
  }
  return (
    <div className="exr-swap">
      <ExrOriginTrail doc={doc} model={model} field={field} kind={kind} labels={labels} />
      {kind !== "empty" && (
        <DetailActions
          field={field}
          labels={labels}
          onCheck={onCheck}
          canSave={Boolean(onSave)}
          markWrongRef={markWrongRef}
          setFormOpen={setFormOpen}
        />
      )}
    </div>
  );
}

function ExrDetailBody({ cardRef, revealed, ...rest }: DetailData) {
  const [formOpen, setFormOpen] = useState(false);
  const [focusCycle, setFocusCycle] = useState(0);
  const markWrongRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!formOpen && focusCycle) markWrongRef.current?.focus();
  }, [focusCycle, formOpen]);
  if (!revealed) return <DetailLoading {...rest} revealed={revealed} cardRef={cardRef} />;
  return (
    <div
      ref={cardRef}
      data-slot="extraction-review-detail"
      className={exrDetailCard}
      aria-live="polite"
    >
      <ValueHeading field={rest.field} labels={rest.labels} />
      <ExrDetailContent
        {...rest}
        formOpen={formOpen}
        markWrongRef={markWrongRef}
        setFormOpen={setFormOpen}
        closeForm={() => (setFormOpen(false), setFocusCycle((value) => value + 1))}
      />
    </div>
  );
}

export const ExrDetail = (props: ExrDetailProps) => {
  const { doc, field, labels, cardRef } = props;
  if (!field) {
    return (
      <div
        ref={cardRef}
        data-slot="extraction-review-detail"
        className="grid min-h-28 min-w-0 place-items-center rounded-xl bg-card p-5 text-center text-xs leading-5 text-muted-foreground shadow-sm ring-1 ring-border"
      >
        {labels.pickFieldHint}
      </div>
    );
  }
  return <ExrDetailBody key={`${doc.id}:${field.id}`} {...props} field={field} />;
};
