/**
 * ExtractionReview 的字段地图行：阅读骨架、已抽取值、纠错后旧值与新值。
 */
import { ArrowRight } from "lucide-react";
import { cn } from "@matt-ui/utils";
import type { RefObject } from "react";
import { ExrLogo } from "./extraction-review.parts.js";
import { exrFieldKind, exrFieldLogo, exrFieldTitle, exrTone } from "./extraction-review.model.js";
import type { ExtractionReviewLabels, ReviewDoc, ReviewField } from "./extraction-review.types.js";
import {
  exrField,
  exrFrom,
  exrKey,
  exrMiniLogo,
  exrType,
  exrValue,
} from "./extraction-review.variants.js";

interface FieldProps {
  field: ReviewField;
  index: number;
  doc: ReviewDoc;
  revealed: boolean;
  selected: boolean;
  labels: ExtractionReviewLabels;
  onSelect: (fieldId: string) => void;
  registerRef: (fieldId: string, node: HTMLButtonElement | null) => void;
  fieldRefs: RefObject<Map<string, HTMLButtonElement>>;
}

export const ExrFieldRow = ({
  field,
  index,
  doc,
  revealed,
  selected,
  labels,
  onSelect,
  registerRef,
  fieldRefs,
}: FieldProps) => {
  const kind = exrFieldKind(field);
  const markedWrong = field.reviewState?.status === "wrong";
  const attrs = fieldAttributes(field, kind, markedWrong, selected, revealed);

  return (
    <li className="min-w-0">
      <button
        type="button"
        ref={(node) => {
          registerRef(field.id, node);
          if (node) fieldRefs.current.set(field.id, node);
          else fieldRefs.current.delete(field.id);
        }}
        className={cn(exrField, "exr-field")}
        data-exr-kind={kind}
        data-tone={exrTone(index)}
        {...attrs}
        onClick={() => onSelect(field.id)}
      >
        <code className={cn(exrKey, "exr-key")} dir="ltr" title={field.label}>
          {field.label}
        </code>{" "}
        <span className={exrType}>{field.type}</span>
        <FieldValue field={field} doc={doc} revealed={revealed} labels={labels} />{" "}
        <span className="sr-only">
          {!revealed ? labels.readingSr : markedWrong ? labels.markedWrongSr : null}
        </span>
      </button>
    </li>
  );
};

function fieldAttributes(
  field: ReviewField,
  kind: string,
  markedWrong: boolean,
  selected: boolean,
  revealed: boolean,
) {
  return {
    "data-on": revealed ? "" : undefined,
    "data-hot": revealed && selected ? "" : undefined,
    "data-flag": markedWrong ? "" : undefined,
    "data-looked": kind === "lookup" ? "" : undefined,
    disabled: !revealed,
    "aria-pressed": selected,
    title: revealed ? exrFieldTitle(field) : undefined,
  };
}

function WrongFieldValue({ value, right }: { value: string; right?: string }) {
  return (
    <span className="ml-auto flex min-w-0 flex-1 items-center justify-end gap-1">
      <s
        className="min-w-0 truncate text-[11px] leading-4 font-normal text-muted-foreground line-through"
        title={value}
      >
        {value}
      </s>{" "}
      {right ? (
        <>
          <ArrowRight aria-hidden="true" className="size-3 shrink-0 text-muted-foreground" />
          <span
            className="min-w-0 truncate text-xs leading-4 font-semibold text-foreground"
            title={right}
          >
            {right}
          </span>
        </>
      ) : null}
    </span>
  );
}

function FieldValue({
  field,
  doc,
  revealed,
  labels,
}: Pick<FieldProps, "field" | "doc" | "revealed" | "labels">) {
  const state = field.reviewState;
  const kind = exrFieldKind(field);
  return (
    <>
      {" "}
      {!revealed ? (
        <i className="exr-skel ml-auto h-3 w-12" aria-hidden="true" />
      ) : state?.status === "wrong" ? (
        <WrongFieldValue value={field.value} right={state.right} />
      ) : kind === "empty" ? (
        <span
          className={cn(exrValue, "font-normal text-muted-foreground")}
          title={labels.notInInput}
        >
          {labels.notInInput}
        </span>
      ) : (
        <span className={exrValue} title={field.value}>
          {field.value}
        </span>
      )}{" "}
      {revealed && kind !== "empty" ? (
        <FieldOriginTag field={field} doc={doc} inputLabel={labels.inputLabel} />
      ) : null}
    </>
  );
}

function FieldOriginTag({
  field,
  doc,
  inputLabel,
}: Pick<FieldProps, "field" | "doc"> & { inputLabel: string }) {
  const kind = exrFieldKind(field);
  const logo = kind === "empty" ? undefined : exrFieldLogo(field, doc);
  const originLabel = kind === "input" ? inputLabel : field.from?.source;
  return (
    <span className={exrFrom}>
      <ExrLogo logo={logo} className={exrMiniLogo} />
      <span className="min-w-0 max-w-24 truncate">{originLabel}</span>
    </span>
  );
}
