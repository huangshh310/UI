/**
 * ExtractionReview 的「Where it came from」轨迹：输入来源、原文引用或外部调用链。
 */
import { Code2 } from "lucide-react";
import { cn } from "@matt-ui/utils";
import { ExrLogo, ExrModelMark } from "./extraction-review.parts.js";
import { exrSourceName, type ExrFieldKind } from "./extraction-review.model.js";
import type { ReviewDoc, ReviewField, ReviewModel } from "./extraction-review.types.js";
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
}: {
  doc: ReviewDoc;
  model: ReviewModel;
  field: ReviewField;
  kind: ExrFieldKind;
}) => {
  if (kind === "empty") {
    return (
      <>
        <p className={exrLabel}>Where it came from</p>
        <p className="m-0 mt-1.5 text-xs leading-[1.55] text-muted-foreground">
          Not in the input and not looked up – left empty instead of guessed.
        </p>
      </>
    );
  }

  return (
    <>
      <p className={exrLabel}>Where it came from</p>
      <ol className={exrTrail}>
        {kind === "lookup" ? (
          <LookupTrail model={model} field={field} />
        ) : (
          <InputTrail doc={doc} field={field} />
        )}
      </ol>
    </>
  );
};

function LookupTrail({ model, field }: { model: ReviewModel; field: ReviewField }) {
  return (
    <>
      <li className={exrTrailItem}>
        <span className={exrDot}>
          <ExrModelMark id={model.id} />
        </span>
        <span className={exrStep}>
          <b className="font-medium text-foreground">{model.name}</b> looked it up
        </span>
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
            <b className="font-medium text-foreground">{field.from.source}</b>
            {field.from.record ? ` returned ${field.from.record}` : null}
          </span>
        </li>
      ) : null}
    </>
  );
}

function InputTrail({ field, doc }: { field: ReviewField; doc: ReviewDoc }) {
  const sourceName = exrSourceName(field, doc);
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
