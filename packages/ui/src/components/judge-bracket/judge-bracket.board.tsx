/**
 * JudgeBracket 的对阵图：按轮次排列场次按钮、席位与晋级连线。
 */
import { cn } from "@matt-ui/utils";
import { Check, Trophy } from "lucide-react";
import type { CSSProperties, KeyboardEvent } from "react";
import { adjacentMatch, type BracketMatch, type BracketModel } from "./judge-bracket.model.js";
import type { Contender, JudgeBracketLabels } from "./judge-bracket.types.js";
import { contenderIcon, contenderSlot, matchButton } from "./judge-bracket.variants.js";

interface BoardProps extends BracketModel {
  selected: BracketMatch;
  pinned: boolean;
  label: string;
  detailsId: string;
  labels: JudgeBracketLabels;
  formatScore: (score: number) => string;
  onSelect: (match: BracketMatch | null) => void;
}

// 第一轮上下席位相距 44px，相邻对阵中心相距 100px，后续轮次依次翻倍。
function seatOffset(round: number) {
  return round === 0 ? 22 : 50 * 2 ** (round - 1);
}

function branch(round: number, side: number, eliminated: boolean) {
  const offset = seatOffset(round);
  const direction = side === 0 ? 1 : -1;
  const start = `M0 ${20 + side * offset * 2} h8 q6 0 6 ${6 * direction} v${(offset - 12) * direction}`;
  return start + (eliminated ? ` v${6 * direction}` : ` q0 ${6 * direction} 6 ${6 * direction} h8`);
}

function Connections({ match, champion }: { match: BracketMatch; champion?: Contender }) {
  return (
    <svg
      aria-hidden="true"
      data-slot="judge-links"
      width="28"
      className="pointer-events-none absolute top-0 left-full h-full overflow-visible"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
    >
      {match.pair.map((entry, side) => {
        const won = entry && entry === match.winner;
        const path = Boolean(won && entry === champion);
        const lost = Boolean(match.winner && !won);
        return (
          <path
            key={side}
            data-slot="judge-line"
            data-champion={path}
            pathLength={path ? 1 : undefined}
            strokeDasharray={lost ? "3 3" : undefined}
            d={branch(match.round, side, lost)}
            className={path ? "text-trail" : won ? "text-input" : "text-input/30"}
          />
        );
      })}
    </svg>
  );
}

interface SeatProps {
  match: BracketMatch;
  side: number;
  board: BoardProps;
}

function Result({ match, side, board }: SeatProps) {
  const won = match.pair[side] === match.winner;
  const score = match.verdict?.scores?.[side];
  return (
    <>
      {won && match.final && (
        <span
          data-slot="judge-cup"
          className="inline-flex size-[18px] shrink-0 items-center justify-center rounded-sm bg-trail/10 text-trail-strong"
        >
          <Trophy aria-hidden="true" size={11} fill="currentColor" />
        </span>
      )}
      {score != null && (
        <span data-slot="judge-score" className="shrink-0 text-xs tabular-nums">
          {board.formatScore(score)}
        </span>
      )}
      {won && !match.final && (
        <Check
          aria-hidden="true"
          data-slot={score != null ? "judge-compact-check" : undefined}
          size={14}
          className="shrink-0"
        />
      )}
    </>
  );
}

function Seat({ match, side, board }: SeatProps) {
  const entry = match.pair[side];
  if (!entry)
    return (
      <span className="h-[40px] w-full min-w-0 rounded-xl border border-dashed border-border/45 bg-muted/30">
        <span className="sr-only">{board.labels.pending}</span>
      </span>
    );
  const won = entry === match.winner;
  const lost = match.winner && !won;
  return (
    <span
      key={entry.id}
      data-slot="judge-seat"
      data-advanced={match.round > 0}
      className={cn(
        contenderSlot,
        lost ? "bg-muted/20 text-muted-foreground" : "bg-card shadow-xs",
        "group-hover/match:shadow-sm group-active/match:bg-muted",
      )}
    >
      {entry.icon != null && (
        <span
          aria-hidden="true"
          data-slot="judge-icon"
          className={cn(contenderIcon, lost && "grayscale")}
        >
          {entry.icon}
        </span>
      )}
      <span data-slot="judge-name" title={entry.name} className="min-w-0 flex-1 truncate">
        {entry.name}
      </span>
      <Result match={match} side={side} board={board} />
    </span>
  );
}

function navigate(event: KeyboardEvent<HTMLButtonElement>, match: BracketMatch) {
  const key = adjacentMatch(match, event.key);
  if (!key) return;
  event.preventDefault();
  const grid = event.currentTarget.closest('[data-slot="judge-grid"]');
  grid?.querySelector<HTMLButtonElement>(`[data-match="${key}"]`)?.focus();
}

function Match({ match, board }: { match: BracketMatch; board: BoardProps }) {
  return (
    <div className="flex min-w-0 flex-1 items-center">
      <button
        type="button"
        className={cn(matchButton, "group/match")}
        data-slot="judge-match"
        data-match={match.key}
        data-judging={match.judging}
        aria-pressed={board.selected === match}
        aria-controls={board.detailsId}
        disabled={!match.pair.some(Boolean)}
        onClick={() => board.onSelect(match)}
        onKeyDown={(event) => {
          if (event.key === "Escape" && board.pinned) {
            event.stopPropagation();
            board.onSelect(null);
          } else navigate(event, match);
        }}
      >
        <span className="sr-only">{match.label}，</span>
        <Seat match={match} side={0} board={board} /> <Seat match={match} side={1} board={board} />
        <span className="sr-only">
          {match.winner
            ? board.labels.srWinner(match.winner.name)
            : match.judging
              ? board.labels.srJudging
              : ""}
        </span>
        {!match.final && <Connections match={match} champion={board.champion} />}
      </button>
    </div>
  );
}

export function BracketBoard(board: BoardProps) {
  return (
    <fieldset
      aria-label={board.label}
      data-slot="judge-grid"
      data-rounds={board.rounds.length}
      data-pinned={board.pinned}
      className="m-0 flex min-w-0 gap-x-7 gap-y-3 border-0 p-0"
    >
      {board.rounds.map((matches, round) => (
        <div key={round} className="flex min-w-0 flex-1 flex-col gap-1.5">
          <div aria-hidden="true" className="truncate text-[11px] leading-4 text-muted-foreground">
            {matches[0]?.stage}
          </div>
          <div
            data-slot="judge-round"
            className="flex flex-1 flex-col"
            style={
              {
                "--jb-gap": `${seatOffset(round) * 2 - 40}px`,
                "--jb-delay": `calc(${round} * var(--ui-duration-normal))`,
              } as CSSProperties
            }
          >
            {matches.map((match) => (
              <Match key={match.key} match={match} board={board} />
            ))}
          </div>
        </div>
      ))}
    </fieldset>
  );
}
