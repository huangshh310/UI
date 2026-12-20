/**
 * JudgeBracket 的对决详情：双方输出、得分、裁决理由与采用操作。
 */
import { cn } from "@matt-ui/utils";
import type { BracketMatch } from "./judge-bracket.model.js";
import type {
  Contender,
  JudgeBracketBaseProps,
  JudgeBracketLabels,
} from "./judge-bracket.types.js";
import { bracketPick, contenderIcon } from "./judge-bracket.variants.js";

interface DetailProps extends Pick<JudgeBracketBaseProps, "judge" | "onPick"> {
  id: string;
  match: BracketMatch;
  labels: JudgeBracketLabels;
  formatScore: (score: number) => string;
}

type AnswerProps = Pick<DetailProps, "match" | "labels" | "formatScore"> & { side: number };

function Answer({ match, side, labels, formatScore }: AnswerProps) {
  const entry = match.pair[side];
  const won = match.winner && match.winner === entry;
  const score = match.verdict?.scores?.[side];
  return (
    <div className="min-w-0 rounded-lg bg-muted/40 px-2.5 py-2 text-xs leading-[18px] text-muted-foreground ring-1 ring-border ring-inset">
      <div
        className={cn(
          "flex items-center gap-1.5 text-[12.5px] font-medium",
          (!match.winner || won) && "text-foreground",
        )}
      >
        <AnswerName entry={entry} labels={labels} />
        {won && (
          <span className="shrink-0 rounded-sm bg-trail/10 px-1.5 text-[11px] text-trail-strong">
            {labels.won}
          </span>
        )}
        {score != null && <span className="shrink-0 tabular-nums">{formatScore(score)}</span>}
      </div>
      <AnswerBody entry={entry} labels={labels} />
    </div>
  );
}

function AnswerName({ entry, labels }: { entry?: Contender; labels: JudgeBracketLabels }) {
  return (
    <>
      {entry?.icon != null && (
        <span aria-hidden="true" className={contenderIcon}>
          {entry.icon}
        </span>
      )}
      <span className="min-w-0 flex-1">{entry?.name ?? labels.pending}</span>
    </>
  );
}

function AnswerBody({ entry, labels }: { entry?: Contender; labels: JudgeBracketLabels }) {
  if (!entry) return <div className="mt-1">{labels.waitingPrevious}</div>;
  return (
    <>
      {entry.meta != null && <div className="mt-0.5 text-[11.5px]">{entry.meta}</div>}
      {entry.output != null && (
        <div className="mt-1 whitespace-pre-wrap [&_pre]:whitespace-pre-wrap">{entry.output}</div>
      )}
    </>
  );
}

// 跟随内容自然高度，避免将长答案裁切或为短答案预留空白。
function observeAnswers(content: HTMLDivElement | null) {
  if (!content || typeof ResizeObserver === "undefined") return;
  const panel = content.parentElement;
  if (!panel) return;
  const observer = new ResizeObserver(() => {
    panel.style.gridTemplateRows = `${content.offsetHeight}px`;
  });
  observer.observe(content);
  return () => observer.disconnect();
}

function judgmentStatus(match: BracketMatch, labels: JudgeBracketLabels, judge?: string) {
  if (match.judging) return labels.judgingBy(judge);
  if (!match.winner) return labels.notJudged;
  return labels.judged(judge);
}

export function BracketDetail({ match, judge, id, onPick, labels, formatScore }: DetailProps) {
  const { winner, verdict } = match;
  return (
    <section
      id={id}
      data-slot="judge-detail"
      aria-label={labels.detail}
      aria-live="polite"
      aria-atomic="true"
      className="mt-4 grid grid-cols-1 items-start overflow-clip rounded-2xl bg-card shadow-xs ring-1 ring-border"
    >
      <div ref={observeAnswers} className="min-w-0 px-3.5 py-3">
        <div className="mb-2.5 flex flex-wrap items-center justify-between gap-x-2">
          <span className="font-medium">{match.label}</span>
          <span className="text-xs text-muted-foreground">
            {judgmentStatus(match, labels, judge)}
          </span>
        </div>
        <div
          key={match.key}
          data-slot="judge-answers"
          className="grid min-w-0 grid-cols-1 gap-2 @min-[460px]/judge:grid-cols-2"
        >
          <Answer match={match} side={0} labels={labels} formatScore={formatScore} />
          <Answer match={match} side={1} labels={labels} formatScore={formatScore} />
        </div>
        {verdict?.reason != null && (
          <div className="mt-2.5 text-[12.5px] leading-[18px] whitespace-pre-wrap text-muted-foreground">
            {verdict.reason}
          </div>
        )}
        {match.final && winner && onPick && (
          <div className="mt-2.5 flex justify-end">
            <button type="button" className={bracketPick} onClick={() => onPick(winner)}>
              {labels.pick(winner.name)}
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
