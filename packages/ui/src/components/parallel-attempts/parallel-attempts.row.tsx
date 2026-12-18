"use client";

import { Check } from "lucide-react";
import type { CSSProperties, KeyboardEvent } from "react";
import { buildAttemptMeta, clampProgress } from "./parallel-attempts.logic.js";
import type { ParallelAttempt } from "./parallel-attempts.types.js";

export interface ParallelAttemptRowProps {
  attempt: ParallelAttempt;
  index: number;
  isBest: boolean;
  isPicked: boolean;
  isQuiet: boolean;
  formatCost: (amount: number) => string;
  onPick: () => void;
  onKeyDown: (event: KeyboardEvent<HTMLButtonElement>) => void;
  onButtonNode: (node: HTMLButtonElement | null) => void;
}

function AttemptScoreDisplay({
  attempt,
  progress,
  isBest,
}: {
  attempt: ParallelAttempt;
  progress: number;
  isBest: boolean;
}) {
  if (attempt.status === "running") {
    return (
      <span data-slot="parallel-attempts-score">
        <span className="font-normal opacity-65">{Math.round(progress * 100)}%</span>
      </span>
    );
  }
  if (attempt.status === "failed") {
    return (
      <span data-slot="parallel-attempts-score">
        <span style={{ color: "var(--pa-failed-ink)" }}>失败</span>
      </span>
    );
  }
  return (
    <span data-slot="parallel-attempts-score">
      {isBest && <span data-slot="parallel-attempts-best">最优</span>}
      <span>{attempt.score ?? "—"}</span>
    </span>
  );
}

function AttemptMetaAndAction(props: {
  attempt: ParallelAttempt;
  isPicked: boolean;
  metaText: string;
  onPick: () => void;
  onKeyDown: (event: KeyboardEvent<HTMLButtonElement>) => void;
  onButtonNode: (node: HTMLButtonElement | null) => void;
}) {
  const { attempt, isPicked, metaText, onPick, onKeyDown, onButtonNode } = props;
  const canPick = attempt.status === "done";
  const scorePart = typeof attempt.score === "number" ? `，得分 ${attempt.score}` : "";
  const ariaLabel = isPicked
    ? `已采用 ${attempt.name}${scorePart}`
    : `使用 ${attempt.name}${scorePart}`;

  return (
    <span data-slot="parallel-attempts-meta-slot">
      <span data-slot="parallel-attempts-meta" data-hide={canPick ? "true" : undefined}>
        {metaText || "\u00A0"}
      </span>
      {canPick && (
        <button
          ref={onButtonNode}
          type="button"
          // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- 并行方案切换采用 radiogroup 内的自定义按钮单选项
          role="radio"
          aria-checked={isPicked}
          aria-label={ariaLabel}
          data-slot="parallel-attempts-use"
          data-on={isPicked ? "true" : undefined}
          onClick={onPick}
          onKeyDown={onKeyDown}
        >
          {isPicked && <Check aria-hidden="true" className="size-3 shrink-0" strokeWidth={2.4} />}
          <span>{isPicked ? "已采用" : "使用此方案"}</span>
        </button>
      )}
    </span>
  );
}

function AttemptWhoInfo({ attempt }: { attempt: ParallelAttempt }) {
  const lineText =
    attempt.status === "running" ? (attempt.step ?? "执行中…") : (attempt.note ?? "");
  const nameTitle = attempt.approach ? `${attempt.name} · ${attempt.approach}` : attempt.name;
  return (
    <div data-slot="parallel-attempts-who">
      <span data-slot="parallel-attempts-name" title={nameTitle}>
        <span className="min-w-0 truncate" dir="auto">
          {attempt.name}
        </span>
        {attempt.model && (
          <span className="min-w-0 truncate font-normal opacity-65" dir="auto">
            {attempt.model}
          </span>
        )}
        {attempt.approach && (
          <span data-slot="parallel-attempts-approach" dir="auto">
            {attempt.approach}
          </span>
        )}
      </span>
      <span
        key={`${attempt.status}-${lineText}`}
        data-slot="parallel-attempts-line"
        dir="auto"
        title={lineText}
      >
        {lineText || "\u00A0"}
      </span>
    </div>
  );
}

export function ParallelAttemptRow(props: ParallelAttemptRowProps) {
  const { attempt, index, isBest, isPicked, isQuiet, formatCost, onPick, onKeyDown, onButtonNode } =
    props;
  const progress = clampProgress(attempt);
  const metaText = buildAttemptMeta(attempt, formatCost);
  const fallbackInitial = attempt.name.trim().charAt(0).toUpperCase() || "A";
  const rowStyle = { "--pa-i": index, "--pa-p": progress } as CSSProperties;

  return (
    <div
      data-slot="parallel-attempts-row"
      data-status={attempt.status}
      data-best={isBest ? "true" : undefined}
      data-picked={isPicked ? "true" : undefined}
      data-quiet={isQuiet ? "true" : undefined}
      style={rowStyle}
    >
      <span data-slot="parallel-attempts-icon" aria-hidden="true">
        {attempt.icon ?? fallbackInitial}
      </span>
      <AttemptWhoInfo attempt={attempt} />
      <div data-slot="parallel-attempts-lane" aria-hidden="true">
        <span data-slot="parallel-attempts-fill" />
      </div>
      <div data-slot="parallel-attempts-end">
        <AttemptScoreDisplay attempt={attempt} progress={progress} isBest={isBest} />
        <AttemptMetaAndAction
          attempt={attempt}
          isPicked={isPicked}
          metaText={metaText}
          onPick={onPick}
          onKeyDown={onKeyDown}
          onButtonNode={onButtonNode}
        />
      </div>
    </div>
  );
}
