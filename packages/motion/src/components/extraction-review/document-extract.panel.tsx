/**
 * DocumentExtractionReview 的右侧抬头、已提取字段列表与审批底部栏。
 */
import { cn } from "@matt-ui/utils";
import { Check } from "lucide-react";
import type { ComputedDocumentExtractModel } from "./document-extract.model.js";
import type {
  DocumentExtractData,
  DocumentExtractDecision,
  DocumentExtractLabels,
} from "./document-extract.types.js";
import {
  deApproveBtn,
  deCheckedBadge,
  deFieldRow,
  deFieldRowPointed,
  deFooter,
  deMetaLabel,
  dePostedBtn,
  deRejectBtn,
  deSectionBar,
  deTitle,
  deTitleSecondary,
} from "./document-extract.variants.js";

export function DocumentHeader({
  label,
  title,
}: {
  label?: string;
  title: DocumentExtractData["title"];
}) {
  return (
    <header data-slot="document-extract-header" className="flex flex-col gap-1">
      {label && <p className={cn("m-0", deMetaLabel)}>{label}</p>}
      <h3 className={deTitle}>
        {Array.isArray(title) ? (
          <>
            <span>{title[0]}</span> <span className={deTitleSecondary}>{title[1]}</span>
          </>
        ) : (
          title
        )}
      </h3>
    </header>
  );
}

interface DocumentFieldsListProps {
  model: ComputedDocumentExtractModel;
  pointedId: string | null;
  labels: DocumentExtractLabels;
  onPoint: (fieldId: string | null) => void;
  onRegisterRow: (fieldId: string, el: HTMLElement | null) => void;
}

interface DocumentFieldRowProps {
  entry: ComputedDocumentExtractModel["displayFields"][number];
  isPointed: boolean;
  checkedByYouLabel: string;
  onPoint: (fieldId: string | null) => void;
  onRegisterRow: (fieldId: string, el: HTMLElement | null) => void;
}

function DocumentFieldRow({
  entry,
  isPointed,
  checkedByYouLabel,
  onPoint,
  onRegisterRow,
}: DocumentFieldRowProps) {
  const { field, displayValue, checkedByYou } = entry;
  return (
    <li className="m-0 p-0">
      <button
        ref={(el) => onRegisterRow(field.id, el)}
        type="button"
        data-extract-row={field.id}
        data-pointed={isPointed ? "true" : undefined}
        className={isPointed ? deFieldRowPointed : deFieldRow}
        onMouseEnter={() => onPoint(field.id)}
        onMouseLeave={() => onPoint(null)}
        onFocus={() => onPoint(field.id)}
        onBlur={() => onPoint(null)}
      >
        <span className="flex min-w-0 items-center gap-2">
          <Check
            aria-hidden="true"
            className={cn("h-3.5 w-3.5 shrink-0", isPointed ? "text-trail-strong" : "text-success")}
          />
          <span
            className={cn(
              "truncate",
              isPointed ? "font-medium text-foreground" : "text-muted-foreground",
            )}
          >
            {field.label}
          </span>
          {checkedByYou && <span className={deCheckedBadge}>{checkedByYouLabel}</span>}
        </span>
        <span
          className={cn(
            "shrink-0 font-mono text-[12.5px] tabular-nums",
            isPointed ? "font-medium text-trail-strong" : "text-foreground",
          )}
        >
          {displayValue}
        </span>
      </button>
    </li>
  );
}

export function DocumentFieldsList({
  model,
  pointedId,
  labels,
  onPoint,
  onRegisterRow,
}: DocumentFieldsListProps) {
  if (model.displayFields.length === 0) return null;
  const heading = model.pendingChecks.length > 0 ? labels.confidentHeading : labels.fieldsHeading;

  return (
    <div data-slot="document-extract-fields" className="flex flex-col gap-1.5">
      <div className={deSectionBar}>
        <span>{heading}</span>
      </div>
      <ul className="m-0 list-none divide-y divide-border/60 p-0">
        {model.displayFields.map((entry) => (
          <DocumentFieldRow
            key={entry.field.id}
            entry={entry}
            isPointed={pointedId === entry.field.id}
            checkedByYouLabel={labels.checkedByYou}
            onPoint={onPoint}
            onRegisterRow={onRegisterRow}
          />
        ))}
      </ul>
    </div>
  );
}

function resolveFooterStatus(
  model: ComputedDocumentExtractModel,
  decision: DocumentExtractDecision,
  labels: DocumentExtractLabels,
): string {
  if (decision === "approved") return labels.approvedFooter;
  if (decision === "rejected") return labels.rejectedFooter;
  if (model.pendingChecks.length > 0) return labels.pendingBeforePost(model.pendingChecks.length);
  if (model.heldNames.length > 0) return labels.onHoldFooter;
  return labels.readyToPost;
}

interface DocumentFooterProps {
  model: ComputedDocumentExtractModel;
  decision: DocumentExtractDecision;
  labels: DocumentExtractLabels;
  hasApprove: boolean;
  hasReject: boolean;
  onApprove: () => void;
  onReject: () => void;
}

export function DocumentFooter({
  model,
  decision,
  labels,
  hasApprove,
  hasReject,
  onApprove,
  onReject,
}: DocumentFooterProps) {
  const statusText = resolveFooterStatus(model, decision, labels);

  return (
    <footer data-slot="document-extract-footer" className={deFooter}>
      <p aria-live="polite" className="m-0 text-xs text-muted-foreground">
        {statusText}
      </p>
      {(hasReject || hasApprove) && (
        <div className="flex items-center gap-2">
          {hasReject && (
            <button
              type="button"
              disabled={decision !== "pending"}
              className={deRejectBtn}
              onClick={onReject}
            >
              {labels.rejectAction}
            </button>
          )}
          {hasApprove &&
            (decision === "approved" ? (
              <button type="button" disabled className={dePostedBtn}>
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{labels.postedAction}</span>
              </button>
            ) : (
              <button
                type="button"
                disabled={!model.canApprove}
                className={deApproveBtn}
                onClick={onApprove}
              >
                {labels.approveAction}
              </button>
            ))}
        </div>
      )}
    </footer>
  );
}
