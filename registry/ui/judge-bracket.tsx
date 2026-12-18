// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

import { cn } from "@/lib/utils";
import { Check, GitMerge, LoaderCircle, Trophy } from "lucide-react";
import {
  type CSSProperties,
  type ComponentProps,
  type KeyboardEvent,
  type ReactNode,
  useId,
  useMemo,
  useState,
} from "react";

export const bracketShell =
  "@container/judge box-border mx-auto w-full min-w-0 max-w-[680px] font-sans text-[13px] leading-5 text-foreground [overflow-wrap:anywhere] [&_*]:box-border";

export const matchButton =
  "relative m-0 flex w-full min-w-0 cursor-pointer appearance-none justify-between gap-1 rounded-xl border-0 bg-transparent p-0 text-left font-sans text-[12.5px] leading-5 font-medium text-foreground outline-offset-2 focus-visible:outline-2 focus-visible:outline-ring disabled:cursor-default";

export const contenderSlot =
  "flex h-[40px] w-full min-w-0 items-center gap-1.5 rounded-xl px-2.5 ring-1 ring-border transition-[color,background-color,box-shadow,opacity] duration-(--ui-duration-normal) motion-reduce:transition-none";

export const contenderIcon =
  "inline-flex size-[18px] shrink-0 items-center justify-center overflow-hidden rounded-md bg-card text-card-foreground shadow-xs ring-1 ring-border [&_svg]:size-3.5 [&_img]:size-full";

export const bracketPick =
  "m-0 inline-flex min-h-7 max-w-full cursor-pointer appearance-none items-center rounded-md border-0 bg-foreground px-2.5 py-1 font-sans text-xs font-medium text-card transition-colors duration-(--ui-duration-fast) hover:bg-foreground/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:bg-foreground/80 pointer-coarse:min-h-11";

// 保持每一轮的席位中心与上轮的对阵中心对齐。窄屏时改为每场占一行。
export const bracketStyles = `
@container judge (min-width: 360px) {
  [data-slot="judge-grid"][data-rounds="1"], [data-slot="judge-grid"][data-rounds="2"] {
    --jb-rounds: row; --jb-match: column; --jb-line: block; --jb-space: 16px; --jb-check: none;
  }
}
@container judge (min-width: 492px) {
  [data-slot="judge-grid"][data-rounds="3"] {
    --jb-rounds: row; --jb-match: column; --jb-line: block; --jb-space: 16px; --jb-check: none;
  }
}
@container judge (min-width: 620px) {
  [data-slot="judge-grid"][data-rounds="4"] {
    --jb-rounds: row; --jb-match: column; --jb-line: block; --jb-space: 16px; --jb-check: none;
  }
}
[data-slot="judge-grid"] { flex-direction: var(--jb-rounds, column); }
[data-slot="judge-round"] { gap: var(--jb-space, 5px); }
[data-slot="judge-match"] { flex-direction: var(--jb-match, row); row-gap: var(--jb-gap); }
[data-slot="judge-links"], [data-slot="judge-score"] { display: var(--jb-line, none); }
[data-slot="judge-compact-check"] { display: var(--jb-check, block); }
@container judge (max-width: 300px) {
  [data-slot="judge-seat"] { padding-inline: 6px; gap: 4px; }
}
[data-slot="judge-line"][data-champion="true"] { stroke: var(--ui-jbc-path, currentColor); }
[data-slot="judge-grid"][data-pinned="true"] [data-slot="judge-match"][aria-pressed="false"] [data-slot="judge-seat"] {
  color: inherit; opacity: var(--ui-jbc-dim, .72); box-shadow: none;
}
@media (prefers-reduced-motion: no-preference) {
  @keyframes matt-judge-shimmer {
    from { mask-position: 100% 0; }
    to { mask-position: 0 0; }
  }
  @keyframes matt-judge-arrive {
    from { opacity: 0; transform: translateX(-10px); }
  }
  @keyframes matt-judge-win {
    from { opacity: 0; transform: scale(.65); }
  }
  @keyframes matt-judge-trace { from { stroke-dashoffset: 1; } }
  [data-slot="judge-match"][data-judging="true"] [data-slot="judge-name"] {
    mask-image: linear-gradient(110deg, currentColor 35%, transparent 50%, currentColor 65%);
    mask-size: 280% 100%;
    animation: matt-judge-shimmer calc(4 * var(--ui-duration-slow)) linear infinite;
  }
  [data-slot="judge-seat"][data-advanced="true"] {
    animation: matt-judge-arrive var(--ui-duration-slow) ease-out;
  }
  [data-slot="judge-cup"] {
    animation: matt-judge-win var(--ui-duration-normal) ease-out var(--jb-delay) backwards;
  }
  [data-slot="judge-line"][data-champion="true"] {
    stroke-dasharray: 1;
    animation: matt-judge-trace var(--ui-duration-normal) linear var(--jb-delay) backwards;
  }
  [data-slot="judge-detail"] { transition: grid-template-rows var(--ui-duration-normal) ease-out; }
  [data-slot="judge-answers"] { animation: matt-judge-arrive var(--ui-duration-normal) ease-out; }
}
`;
export interface Contender {
  id: string;
  name: string;
  icon?: ReactNode;
  meta?: ReactNode;
  output?: ReactNode;
}

export interface JudgeVerdict {
  /** 本场胜出方案的 id */
  winner: string;
  reason?: ReactNode;
  /** 按上、下两个席位排列，与胜负无关 */
  scores?: readonly [number, number];
}

export interface JudgeBracketProps extends Omit<ComponentProps<"div">, "children"> {
  /** 2、4、8 或 16 份方案，首轮相邻配对 */
  contenders: readonly Contender[];
  /** 按从零开始的「轮次:场次」索引，例如 0:2 */
  verdicts?: Readonly<Record<string, JudgeVerdict>>;
  judging?: string;
  judge?: string;
  task?: string;
  onPick?: (winner: Contender) => void;
}
interface BoardProps extends BracketModel {
  selected: BracketMatch;
  pinned: boolean;
  label: string;
  detailsId: string;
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

function Result({ match, side }: { match: BracketMatch; side: number }) {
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
          {score.toFixed(1)}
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

function Seat({ match, side }: { match: BracketMatch; side: number }) {
  const entry = match.pair[side];
  if (!entry)
    return (
      <span className="h-[40px] w-full min-w-0 rounded-xl border border-dashed border-input/45 bg-muted/30">
        <span className="sr-only">待定</span>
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
      <Result match={match} side={side} />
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
        <Seat match={match} side={0} /> <Seat match={match} side={1} />
        <span className="sr-only">
          {match.winner ? `，${match.winner.name} 获胜` : match.judging ? "，评审中" : ""}
        </span>
        {!match.final && <Connections match={match} champion={board.champion} />}
      </button>
    </div>
  );
}

function BracketBoard(board: BoardProps) {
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
interface DetailProps extends Pick<JudgeBracketProps, "judge" | "onPick"> {
  id: string;
  match: BracketMatch;
}

function Answer({ match, side }: { match: BracketMatch; side: number }) {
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
        <AnswerName entry={entry} />
        {won && (
          <span className="shrink-0 rounded-sm bg-trail/10 px-1.5 text-[11px] text-trail-strong">
            胜出
          </span>
        )}
        {score != null && <span className="shrink-0 tabular-nums">{score.toFixed(1)}</span>}
      </div>
      <AnswerBody entry={entry} />
    </div>
  );
}

function AnswerName({ entry }: { entry?: Contender }) {
  return (
    <>
      {entry?.icon != null && (
        <span aria-hidden="true" className={contenderIcon}>
          {entry.icon}
        </span>
      )}
      <span className="min-w-0 flex-1">{entry?.name ?? "待定"}</span>
    </>
  );
}

function AnswerBody({ entry }: { entry?: Contender }) {
  if (!entry) return <div className="mt-1">等待上一轮评审结果。</div>;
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

function judgmentStatus(match: BracketMatch, judge?: string) {
  if (match.judging) return `${judge ?? "评审员"}正在评审…`;
  if (!match.winner) return "尚未评审";
  return judge ? `由${judge}评审` : "已评审";
}

function BracketDetail({ match, judge, id, onPick }: DetailProps) {
  const { winner, verdict } = match;
  return (
    <section
      id={id}
      data-slot="judge-detail"
      aria-label="对决详情"
      aria-live="polite"
      aria-atomic="true"
      className="mt-4 grid grid-cols-1 items-start overflow-clip rounded-2xl bg-card shadow-xs ring-1 ring-border"
    >
      <div ref={observeAnswers} className="min-w-0 px-3.5 py-3">
        <div className="mb-2.5 flex flex-wrap items-center justify-between gap-x-2">
          <span className="font-medium">{match.label}</span>
          <span className="text-xs text-muted-foreground">{judgmentStatus(match, judge)}</span>
        </div>
        <div
          key={match.key}
          data-slot="judge-answers"
          className="grid min-w-0 grid-cols-1 gap-2 @min-[460px]/judge:grid-cols-2"
        >
          <Answer match={match} side={0} />
          <Answer match={match} side={1} />
        </div>
        {verdict?.reason != null && (
          <div className="mt-2.5 text-[12.5px] leading-[18px] whitespace-pre-wrap text-muted-foreground">
            {verdict.reason}
          </div>
        )}
        {match.final && winner && onPick && (
          <div className="mt-2.5 flex justify-end">
            <button type="button" className={bracketPick} onClick={() => onPick(winner)}>
              采用{winner.name}
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
interface BracketMatch {
  key: string;
  round: number;
  index: number;
  stage: string;
  label: string;
  final: boolean;
  pair: readonly [Contender | undefined, Contender | undefined];
  winner?: Contender;
  verdict?: JudgeVerdict;
  judging: boolean;
}

interface BracketModel {
  rounds: BracketMatch[][];
  completed: number;
  current: BracketMatch;
  champion?: Contender;
}

const stages: Record<number, string> = {
  16: "八分之一决赛",
  8: "四分之一决赛",
  4: "半决赛",
  2: "决赛",
};

function resolveMatch(
  pair: BracketMatch["pair"],
  verdict: JudgeVerdict | undefined,
  judging: boolean,
) {
  if (!pair[0] || !pair[1]) return { judging: false };
  const winner = verdict && pair.find((entry) => entry?.id === verdict.winner);
  return winner ? { winner, verdict, judging: false } : { judging };
}

function buildMatch(
  { contenders, verdicts, judging }: JudgeBracketProps,
  round: number,
  index: number,
  previous?: BracketMatch[],
): BracketMatch {
  const key = `${round}:${index}`;
  const size = contenders.length / 2 ** round;
  const stage = stages[size]!;
  const slot = (i: number) => (previous ? previous[i]?.winner : contenders[i]);
  const pair = [slot(2 * index), slot(2 * index + 1)] as const;
  const result = verdicts && Object.hasOwn(verdicts, key) ? verdicts[key] : undefined;
  return {
    key,
    round,
    index,
    stage,
    pair,
    final: size === 2,
    label: size === 2 ? stage : `${stage} ${index + 1}`,
    ...resolveMatch(pair, result, judging === key),
  };
}

function buildBracket(props: JudgeBracketProps): BracketModel | null {
  const { contenders } = props;
  if (!Object.hasOwn(stages, contenders.length)) return null;
  const rounds: BracketMatch[][] = [];
  let completed = 0;
  let current: BracketMatch | undefined;
  for (let size = contenders.length, round = 0; size > 1; size /= 2, round++) {
    const matches: BracketMatch[] = [];
    for (let index = 0; index < size / 2; index++) {
      const match = buildMatch(props, round, index, rounds[round - 1]);
      matches.push(match);
      if (match.winner) completed++;
      else if (!current || match.judging) current = match;
    }
    rounds.push(matches);
  }
  const final = rounds[rounds.length - 1]![0]!;
  return { rounds, completed, current: current ?? final, champion: final.winner };
}

function adjacentMatch({ round, index }: BracketMatch, key: string) {
  switch (key) {
    case "ArrowLeft":
      return `${round - 1}:${index * 2}`;
    case "ArrowRight":
      return `${round + 1}:${Math.floor(index / 2)}`;
    case "ArrowUp":
      return `${round}:${index - 1}`;
    case "ArrowDown":
      return `${round}:${index + 1}`;
    default:
      return null;
  }
}
interface HeaderProps extends Pick<JudgeBracketProps, "title" | "task"> {
  bracket: BracketModel;
  total: number;
}

function BracketHeader({ title = "评审", task, bracket, total }: HeaderProps) {
  const { champion, current, completed } = bracket;
  return (
    <div className="mb-3 flex min-w-0 items-center gap-2">
      <GitMerge aria-hidden="true" size={16} className="shrink-0 rotate-90 text-muted-foreground" />
      <h2 className="m-0 min-w-0 truncate text-[13px] leading-5 font-semibold" title={title}>
        {title}
      </h2>
      {task && (
        <span title={task} className="min-w-0 flex-1 truncate text-muted-foreground">
          {task}
        </span>
      )}
      <output className="ml-auto flex max-w-[65%] shrink-0 items-center gap-2.5 text-xs text-muted-foreground">
        {current.judging && (
          <span className="inline-flex shrink-0 items-center gap-1 rounded-sm bg-trail/10 px-1.5 py-0.5 text-[11px] leading-4 text-trail-strong">
            <LoaderCircle
              aria-hidden="true"
              size={11}
              className="animate-spin [animation-duration:calc(3*var(--ui-duration-slow))] motion-reduce:animate-none"
            />
            评审中
          </span>
        )}
        <span className="min-w-0 truncate tabular-nums" title={champion?.name}>
          {champion ? `${champion.name} 获胜` : `${current.stage} · ${completed}/${total}`}
        </span>
      </output>
    </div>
  );
}

function useBracket({ contenders, verdicts, judging }: JudgeBracketProps) {
  const [pin, setPin] = useState<Pick<BracketMatch, "round" | "index"> | null>(null);
  const bracket = useMemo(
    () => buildBracket({ contenders, verdicts, judging }),
    [contenders, verdicts, judging],
  );
  const match = pin && bracket?.rounds[pin.round]?.[pin.index];
  const pinned = match?.pair.some(Boolean) ? match : undefined;
  const select = (next: BracketMatch | null) => {
    setPin(next && next !== pinned ? { round: next.round, index: next.index } : null);
  };
  return { bracket, pinned, select };
}

export function JudgeBracket({
  contenders,
  verdicts,
  judging,
  judge,
  task,
  onPick,
  title,
  className,
  ...rest
}: JudgeBracketProps) {
  const { bracket, pinned, select } = useBracket({ contenders, verdicts, judging });
  const detailsId = useId();
  const count = contenders.length;
  const root = { ...rest, "data-slot": "judge-bracket", className: cn(bracketShell, className) };
  if (!bracket)
    return (
      <div {...root}>
        <output>请提供 2、4、8 或 16 份候选方案。</output>
      </div>
    );
  const selected = pinned ?? bracket.current;
  return (
    <div {...root}>
      <style>{bracketStyles}</style>
      <BracketHeader title={title} task={task} bracket={bracket} total={count - 1} />
      <BracketBoard
        {...bracket}
        label={`${count} 份候选方案${judge ? `，由${judge}评审` : ""}`}
        detailsId={detailsId}
        selected={selected}
        pinned={Boolean(pinned)}
        onSelect={select}
      />
      <BracketDetail id={detailsId} match={selected} judge={judge} onPick={onPick} />
    </div>
  );
}
