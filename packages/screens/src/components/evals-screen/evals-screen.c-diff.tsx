"use client";

import { Check, Undo2 } from "lucide-react";
import {
  countDiffLineChanges,
  readReviewStatus,
  resolveEvalReviewLabel,
} from "./evals-screen.a-model.js";
import type {
  EvalDiffLine,
  EvalPromptDiffItem,
  EvalReviewDecision,
  EvalReviewStatus,
  EvalsScreenLabels,
} from "./evals-screen.types.js";
import {
  evalsCardClass,
  evalsDiffLineVariants,
  evalsReviewBadgeVariants,
  evalsReviewBtnVariants,
} from "./evals-screen.variants.js";

const EvalsDiffCodeLine = ({ line }: { line: EvalDiffLine }) => {
  const symbol = line.type === "added" ? "+" : line.type === "removed" ? "-" : " ";
  return (
    <div className={evalsDiffLineVariants({ type: line.type })}>
      <span className="text-right text-[10px] text-muted-foreground tabular-nums select-none">
        {line.oldLineNumber ?? ""}
      </span>
      <span className="text-right text-[10px] text-muted-foreground tabular-nums select-none">
        {line.newLineNumber ?? ""}
      </span>
      <span className="text-center font-semibold select-none">{symbol}</span>
      <span className="break-words whitespace-pre-wrap">{line.content}</span>
    </div>
  );
};

const EvalsDiffReviewActions = ({
  change,
  reviewStatus,
  labels,
  onReview,
}: {
  change: EvalPromptDiffItem;
  reviewStatus: EvalReviewStatus;
  labels: EvalsScreenLabels;
  onReview: (changeId: string, decision: EvalReviewDecision) => void;
}) => (
  <div className="flex items-center gap-1.5">
    <button
      type="button"
      aria-pressed={reviewStatus === "accepted"}
      aria-label={labels.acceptChangeAriaLabel(change.title)}
      data-slot="evals-accept-change-btn"
      onClick={() => onReview(change.id, "accepted")}
      className={evalsReviewBtnVariants({
        intent: reviewStatus === "accepted" ? "acceptActive" : "accept",
      })}
    >
      <Check className="size-3" aria-hidden="true" />
      {labels.acceptChangeAction}
    </button>
    <button
      type="button"
      aria-pressed={reviewStatus === "reverted"}
      aria-label={labels.revertChangeAriaLabel(change.title)}
      data-slot="evals-revert-change-btn"
      onClick={() => onReview(change.id, "reverted")}
      className={evalsReviewBtnVariants({
        intent: reviewStatus === "reverted" ? "revertActive" : "revert",
      })}
    >
      <Undo2 className="size-3" aria-hidden="true" />
      {labels.revertChangeAction}
    </button>
  </div>
);

const EvalsDiffBlockHeader = ({
  change,
  reviewStatus,
  labels,
  onReview,
}: {
  change: EvalPromptDiffItem;
  reviewStatus: EvalReviewStatus;
  labels: EvalsScreenLabels;
  onReview: (changeId: string, decision: EvalReviewDecision) => void;
}) => {
  const counts = countDiffLineChanges(change.lines);
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/50 bg-secondary/35 px-3 py-2">
      <div className="flex flex-wrap items-center gap-1.5">
        <h3 className="m-0 text-xs font-semibold text-foreground">{change.title}</h3>
        {change.section && (
          <span className="rounded-[5px] bg-secondary px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground">
            {change.section}
          </span>
        )}
        <span className="font-mono text-[10.5px] text-success tabular-nums">+{counts.added}</span>
        <span className="font-mono text-[10.5px] text-destructive tabular-nums">
          -{counts.removed}
        </span>
        <span className={evalsReviewBadgeVariants({ status: reviewStatus })}>
          {resolveEvalReviewLabel(reviewStatus, labels)}
        </span>
      </div>
      <EvalsDiffReviewActions
        change={change}
        reviewStatus={reviewStatus}
        labels={labels}
        onReview={onReview}
      />
    </div>
  );
};

const EvalsDiffBlock = ({
  change,
  reviewStatus,
  labels,
  onReview,
}: {
  change: EvalPromptDiffItem;
  reviewStatus: EvalReviewStatus;
  labels: EvalsScreenLabels;
  onReview: (changeId: string, decision: EvalReviewDecision) => void;
}) => (
  <article
    data-slot="evals-diff-block"
    className="flex flex-col overflow-hidden rounded-lg bg-card shadow-[0_0_0_0.5px_var(--ui-border)]"
  >
    <EvalsDiffBlockHeader
      change={change}
      reviewStatus={reviewStatus}
      labels={labels}
      onReview={onReview}
    />
    <div
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
      tabIndex={0}
      className="overflow-x-auto py-1 outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring"
    >
      {change.lines.map((line) => (
        <EvalsDiffCodeLine key={line.id} line={line} />
      ))}
    </div>
  </article>
);

export interface EvalsPromptDiffSectionProps {
  changes: readonly EvalPromptDiffItem[];
  reviewMap: Readonly<Record<string, EvalReviewStatus>>;
  labels: EvalsScreenLabels;
  onReviewChange: (changeId: string, decision: EvalReviewDecision) => void;
}

export const EvalsPromptDiffSection = ({
  changes,
  reviewMap,
  labels,
  onReviewChange,
}: EvalsPromptDiffSectionProps) => (
  <section data-slot="evals-diff-section" className={evalsCardClass}>
    <div className="flex flex-col gap-0.5">
      <h2 className="m-0 text-[13px] font-semibold text-foreground">{labels.diffHeading}</h2>
      <p className="m-0 text-[11px] text-muted-foreground">{labels.diffSubtitle}</p>
    </div>
    {changes.length === 0 ? (
      <p className="m-0 rounded-lg bg-secondary/35 p-3.5 text-xs text-muted-foreground">
        {labels.diffEmptyHint}
      </p>
    ) : (
      <div className="flex flex-col gap-3">
        {changes.map((change) => (
          <EvalsDiffBlock
            key={change.id}
            change={change}
            reviewStatus={readReviewStatus(reviewMap, change.id, change.reviewStatus)}
            labels={labels}
            onReview={onReviewChange}
          />
        ))}
      </div>
    )}
  </section>
);
