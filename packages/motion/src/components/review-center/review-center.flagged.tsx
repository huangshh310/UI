import { cn } from "@matt-ui/utils";
import { AlertTriangle, X } from "lucide-react";
import { toTextParts } from "./review-center.model.js";
import type { ReviewCenterLabels, ReviewFlaggedSpan, ReviewText } from "./review-center.types.js";
import { rvcFlag, rvcFlagActive } from "./review-center.variants.js";

export function FlaggedText({
  value,
  activeFlag,
  labels,
  onSelectFlag,
}: {
  value?: ReviewText;
  activeFlag: ReviewFlaggedSpan | null;
  labels: ReviewCenterLabels;
  onSelectFlag: (flag: ReviewFlaggedSpan) => void;
}) {
  const parts = toTextParts(value);
  return (
    <>
      {parts.map((part, index) => {
        if (typeof part === "string") return <span key={index}>{part}</span>;
        const active =
          activeFlag !== null && activeFlag.text === part.text && activeFlag.note === part.note;
        return (
          <button
            key={index}
            type="button"
            aria-label={labels.flaggedAriaLabel(part.text)}
            aria-pressed={active}
            onClick={() => onSelectFlag(part)}
            className={cn(rvcFlag, active && rvcFlagActive)}
          >
            {part.text}
          </button>
        );
      })}
    </>
  );
}

export function AgentNoteCard({
  flag,
  labels,
  onClose,
}: {
  flag: ReviewFlaggedSpan;
  labels: ReviewCenterLabels;
  onClose: () => void;
}) {
  return (
    <div
      role="tooltip"
      aria-label={labels.agentNoteTitle}
      className="flex flex-col gap-1.5 rounded-lg bg-foreground px-3 py-2.5 text-xs leading-4 text-background shadow-md"
    >
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 font-medium">
          <AlertTriangle size={12} aria-hidden="true" className="text-warning" />
          <span>{labels.agentNoteTitle}</span>
        </span>
        <button
          type="button"
          aria-label={labels.closeNote}
          onClick={onClose}
          className="inline-flex size-5 cursor-pointer items-center justify-center rounded-sm border-0 bg-transparent p-0 text-background/80 hover:text-background focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring"
        >
          <X size={12} aria-hidden="true" />
        </button>
      </div>
      <p className="m-0 leading-5 text-background/95">{flag.note}</p>
      {flag.source && (
        <code className="self-start rounded-sm bg-background/15 px-1.5 py-0.5 font-mono text-xs text-background">
          {flag.source}
        </code>
      )}
    </div>
  );
}
