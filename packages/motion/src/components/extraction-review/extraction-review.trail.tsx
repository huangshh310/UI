/**
 * ExtractionReview 的来源轨迹：输入来源、原文引用或外部调用链。
 */
import { Code2 } from "lucide-react";
import { cn } from "@matt-ui/utils";
import { ExrLogo, ExrModelMark } from "./extraction-review.parts.js";
import { exrSourceName, type ExrFieldKind } from "./extraction-review.model.js";
import type {
  ExtractionReviewLabels,
  ReviewDoc,
  ReviewField,
  ReviewModel,
} from "./extraction-review.types.js";
import {
  exrCall,
  exrDot,
  exrLabel,
  exrStep,
  exrTrail,
  exrTrailItem,
} from "./extraction-review.variants.js";

export const ExrOriginTrail = ({
  doc,
  model,
  field,
  kind,
  labels,
}: {
  doc: ReviewDoc;
  model: ReviewModel;
  field: ReviewField;
  kind: ExrFieldKind;
  labels: ExtractionReviewLabels;
}) => {
  if (kind === "empty") {
    return (
      <>
        <p className={exrLabel}>{labels.whereItCameFrom}</p>
        <p className="m-0 mt-1.5 text-xs leading-[1.55] text-muted-foreground">
          {labels.emptyExplanation}
        </p>
      </>
    );
  }

  return (
    <>
      <p className={exrLabel}>{labels.whereItCameFrom}</p>
      <ol className={exrTrail}>
        {kind === "lookup" ? (
          <LookupTrail model={model} field={field} labels={labels} />
        ) : (
          <InputTrail doc={doc} field={field} labels={labels} />
        )}
      </ol>
    </>
  );
};

function LookupTrail({
  model,
  field,
  labels,
}: {
  model: ReviewModel;
  field: ReviewField;
  labels: ExtractionReviewLabels;
}) {
  return (
    <>
      <li className={exrTrailItem}>
        <span className={exrDot}>
          <ExrModelMark id={model.id} />
        </span>
        <span className={exrStep}>{labels.modelLookedUp(model.name)}</span>
      </li>
      {field.from?.call ? (
        <li className={exrTrailItem}>
          <span className={exrDot}>
            <Code2 aria-hidden="true" />
          </span>
          <code className={exrCall} dir="ltr" title={field.from.call}>
            {field.from.call}
          </code>
        </li>
      ) : null}
      {field.from ? (
        <li className={exrTrailItem}>
          <ExrLogo logo={field.from.logo} className={exrDot} />
          <span className={exrStep} title={field.from.record}>
            {field.from.record ? (
              labels.sourceReturned(field.from.source, field.from.record)
            ) : (
              <b className="font-medium text-foreground">{field.from.source}</b>
            )}
          </span>
        </li>
      ) : null}
    </>
  );
}

function InputTrail({
  field,
  doc,
  labels,
}: {
  field: ReviewField;
  doc: ReviewDoc;
  labels: ExtractionReviewLabels;
}) {
  const sourceName = exrSourceName(field, doc, labels.defaultSourceName);
  return (
    <>
      <li className={exrTrailItem}>
        <ExrLogo logo={doc.source?.logo} className={exrDot} />
        <span className={exrStep}>
          {sourceName} · {doc.title}
        </span>
      </li>
      <li className={exrTrailItem}>
        <span className={cn(exrDot, "font-serif text-[15px] leading-none")} aria-hidden="true">
          “
        </span>
        <q
          className="min-w-0 text-xs leading-4 break-words text-foreground [quotes:none]"
          title={field.quote}
        >
          {field.quote}
        </q>
      </li>
    </>
  );
}
