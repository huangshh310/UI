/**
 * ExtractionReview 的字段详情卡片：阅读骨架、来源轨迹、核对/纠错动作与空字段。
 */
import { useEffect, useRef, useState, type RefObject } from "react";
import { Check, Flag } from "lucide-react";
import { cn } from "@matt-ui/utils";
import { ExrCorrectionForm, type ExrSavePayload } from "./extraction-review.case-form.js";
import { ExrOriginTrail } from "./extraction-review.trail.js";
import { exrFieldKind, type ExrFieldState } from "./extraction-review.model.js";
import type {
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
  state?: ExrFieldState;
  reasons: readonly ReviewReason[];
  onCheck: (fieldId: string) => void;
  onSave: (fieldId: string, payload: ExrSavePayload) => void;
  cardRef: RefObject<HTMLDivElement | null>;
}

const exrBadgeBase =
  "ml-auto shrink-0 rounded-md px-1.5 py-0.5 text-[11px] leading-4 font-medium whitespace-nowrap";
const exrKeyHead =
  "inline-block min-w-0 max-w-[60%] truncate rounded-[5px] bg-muted px-1.5 py-0.5 font-mono text-[11px] leading-[13px] text-muted-foreground";

type DetailData = Omit<ExrDetailProps, "field"> & { field: ReviewField };
function DetailLoading({ field, cardRef }: DetailData) {
  return (
    <div ref={cardRef} className={exrDetailCard} aria-busy="true" aria-live="polite">
      <div className={exrDetailHead}>
        <code className={exrKeyHead} dir="ltr" title={field.label}>
          {field.label}
        </code>
        <span className={exrType}>{field.type}</span>
        <span className={cn(exrBadgeBase, "exr-count")}>Reading…</span>
      </div>
      <p className={exrDetailValue}>
        <i className="exr-skel h-4 w-24" />
      </p>
      <p className={cn(exrLabel, "mt-2")}>Where it came from</p>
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
const labels = {
  wrong: "Marked wrong",
  checked: "Checked",
  lookup: "Looked up",
  input: "From input",
  empty: "Not in input",
};
const tones = {
  wrong: "bg-destructive/10 text-destructive",
  checked: "bg-success/10 text-success",
  lookup: "exr-count",
  empty: "bg-muted text-muted-foreground",
  input: "bg-muted text-muted-foreground",
};

function ValueHeading({ field, state }: DetailData) {
  const kind = exrFieldKind(field);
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
        <span className={cn(exrBadgeBase, tones[key])}>{labels[key]}</span>
      </div>
      <p className={exrDetailValue} dir="auto">
        {kind === "empty" ? (
          <span className="text-muted-foreground">Empty</span>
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
function DetailActions({
  field,
  state,
  onCheck,
  markWrongRef,
  setFormOpen,
}: Pick<DetailData, "field" | "state" | "onCheck"> & {
  markWrongRef: RefObject<HTMLButtonElement | null>;
  setFormOpen: (open: boolean) => void;
}) {
  const checked = state?.status === "checked";
  const wrong = state?.status === "wrong";
  return (
    <div className={exrActions}>
      {wrong ? (
        <p
          className={cn(
            exrSaved,
            "col-span-2 rounded-lg bg-destructive/10 px-2.5 py-1.5 text-destructive",
          )}
        >
          <Flag aria-hidden="true" className="size-3.5 shrink-0" /> Saved as a failure case
        </p>
      ) : (
        <>
          {checked ? (
            <p className={cn(exrSaved, "text-success")}>
              <Check aria-hidden="true" className="size-3.5 shrink-0" /> Checked by you
            </p>
          ) : (
            <button type="button" className={exrBtn} onClick={() => onCheck(field.id)}>
              <Check aria-hidden="true" className="size-3.5 shrink-0" /> Looks right
            </button>
          )}
          <button
            ref={markWrongRef}
            type="button"
            className={exrBtn}
            aria-expanded={false}
            onClick={() => setFormOpen(true)}
          >
            <Flag aria-hidden="true" className="size-3.5 shrink-0" /> Mark as wrong
          </button>
        </>
      )}
    </div>
  );
}
function ExrDetailBody(props: DetailData) {
  const { doc, field, model, state, revealed, reasons, onCheck, onSave, cardRef } = props;
  const kind = exrFieldKind(field);
  const [formOpen, setFormOpen] = useState(false);
  const [focusCycle, setFocusCycle] = useState(0);
  const markWrongRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!formOpen && focusCycle) markWrongRef.current?.focus();
  }, [focusCycle, formOpen]);
  if (!revealed) return <DetailLoading {...props} />;
  return (
    <div ref={cardRef} className={exrDetailCard} aria-live="polite">
      <ValueHeading {...props} />{" "}
      {formOpen ? (
        <ExrCorrectionForm
          field={field}
          model={model}
          reasons={reasons}
          sourceName={field.from?.source ?? doc.source?.name ?? "input"}
          onClose={() => {
            setFormOpen(false);
            setFocusCycle((value) => value + 1);
          }}
          onSave={(payload) => {
            setFormOpen(false);
            onSave(field.id, payload);
          }}
        />
      ) : (
        <div className="exr-swap">
          <ExrOriginTrail doc={doc} model={model} field={field} kind={kind} />
          {kind === "empty" ? null : (
            <DetailActions {...{ field, state, onCheck, markWrongRef, setFormOpen }} />
          )}
        </div>
      )}
    </div>
  );
}
export const ExrDetail = (props: ExrDetailProps) => {
  const { doc, field, cardRef } = props;
  if (!field) {
    return (
      <div
        ref={cardRef}
        className="grid min-h-28 min-w-0 place-items-center rounded-xl bg-card p-5 text-center text-xs leading-5 text-muted-foreground shadow-sm ring-1 ring-border"
      >
        Pick a field to see where it came from
      </div>
    );
  }
  return <ExrDetailBody key={`${doc.id}:${field.id}`} {...props} field={field} />;
};
