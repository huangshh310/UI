// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * JudgeBracket：淘汰赛评审对阵图。候选方案、裁决与评审进度由使用者经 data（可配合 adapter）提供，
 * 组件负责渲染晋级路径、对决详情、加载 / 空 / 错误状态与采用回调；固定查看的场次支持受控与非受控。
 */

import {
  DEFAULT_DATA_STATE_LABELS,
  DataState,
  resolveDataStatus,
  type DataSourceProps,
  type DataStateLabels,
  type DataStatusProps,
  useAdaptedData,
} from "@/components/ui/data-state";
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
  "relative m-0 flex w-full min-w-0 cursor-pointer appearance-none justify-between gap-1 rounded-xl border-0 bg-transparent p-0 text-left font-sans text-[12.5px] leading-5 font-medium text-foreground outline-offset-2 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring disabled:cursor-default";

export const contenderSlot =
  "flex h-[40px] w-full min-w-0 items-center gap-1.5 rounded-xl px-2.5 ring-1 ring-border transition-[color,background-color,box-shadow,opacity] duration-(--ui-duration-normal) motion-reduce:transition-none";

export const contenderIcon =
  "inline-flex size-[18px] shrink-0 items-center justify-center overflow-hidden rounded-md bg-card text-card-foreground shadow-xs ring-1 ring-border [&_svg]:size-3.5 [&_img]:size-full";

export const bracketPick =
  "m-0 inline-flex min-h-7 max-w-full cursor-pointer appearance-none items-center rounded-md border-0 bg-foreground px-2.5 py-1 font-sans text-xs font-medium text-card transition-colors duration-(--ui-duration-fast) hover:bg-foreground/90 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring active:bg-foreground/80 pointer-coarse:min-h-11";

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

/** 组件数据模型：候选方案、已收到的裁决与正在评审的场次 */
export interface JudgeBracketData {
  /** 2、4、8 或 16 份方案，首轮相邻配对 */
  contenders: readonly Contender[];
  /** 按从零开始的「轮次:场次」索引，例如 0:2 */
  verdicts?: Readonly<Record<string, JudgeVerdict>>;
  /** 正在评审的场次键 */
  judging?: string;
}

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface JudgeBracketLabels extends DataStateLabels {
  /** 默认标题 */
  title: string;
  /** 按本轮参赛方案数（16/8/4/2）命名轮次 */
  stage: (size: number) => string;
  /** 非决赛场次名称；index 从 0 开始 */
  match: (stage: string, index: number) => string;
  judgingBadge: string;
  champion: (name: string) => string;
  progress: (stage: string, completed: number, total: number) => string;
  board: (count: number, judge?: string) => string;
  detail: string;
  pending: string;
  waitingPrevious: string;
  won: string;
  judgingBy: (judge?: string) => string;
  notJudged: string;
  judged: (judge?: string) => string;
  pick: (name: string) => string;
  srWinner: (name: string) => string;
  srJudging: string;
  /** 候选数量不是 2、4、8、16 时的提示 */
  invalidCount: (count: number) => string;
}

export interface JudgeBracketBaseProps
  extends Omit<ComponentProps<"div">, "children" | "title">, DataStatusProps {
  /** 顶部标题，默认取 labels.title */
  title?: string;
  /** 评审者名称 */
  judge?: string;
  /** 显示在标题旁的共同任务 */
  task?: string;
  /** 受控的固定查看场次键；null 表示跟随当前评审 */
  selectedMatch?: string | null;
  /** 非受控的初始固定查看场次键 */
  defaultSelectedMatch?: string | null;
  /** 固定或取消固定查看场次时触发 */
  onSelectedMatchChange?: (key: string | null) => void;
  /** 覆盖得分格式，默认保留一位小数 */
  formatScore?: (score: number) => string;
  /** 覆盖组件内部文案 */
  labels?: Partial<JudgeBracketLabels>;
  /** 提供后决赛详情显示采用按钮，点击时回传原始获胜方案 */
  onPick?: (winner: Contender) => void;
}

export type JudgeBracketProps<TSource = JudgeBracketData> = JudgeBracketBaseProps &
  DataSourceProps<JudgeBracketData, TSource>;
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
      <span className="h-[40px] w-full min-w-0 rounded-xl border border-dashed border-input/45 bg-muted/30">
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

function BracketDetail({ match, judge, id, onPick, labels, formatScore }: DetailProps) {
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
const STAGE_NAMES: Record<number, string> = {
  16: "八分之一决赛",
  8: "四分之一决赛",
  4: "半决赛",
  2: "决赛",
};

export const DEFAULT_JUDGE_BRACKET_LABELS: JudgeBracketLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  empty: "暂无候选方案",
  title: "评审",
  stage: (size) => STAGE_NAMES[size] ?? `${size} 强`,
  match: (stage, index) => `${stage} ${index + 1}`,
  judgingBadge: "评审中",
  champion: (name) => `${name} 获胜`,
  progress: (stage, completed, total) => `${stage} · ${completed}/${total}`,
  board: (count, judge) => `${count} 份候选方案${judge ? `，由${judge}评审` : ""}`,
  detail: "对决详情",
  pending: "待定",
  waitingPrevious: "等待上一轮评审结果。",
  won: "胜出",
  judgingBy: (judge) => `${judge ?? "评审员"}正在评审…`,
  notJudged: "尚未评审",
  judged: (judge) => (judge ? `由${judge}评审` : "已评审"),
  pick: (name) => `采用${name}`,
  srWinner: (name) => `，${name} 获胜`,
  srJudging: "，评审中",
  invalidCount: () => "请提供 2、4、8 或 16 份候选方案。",
};

const VALID_SIZES = new Set([2, 4, 8, 16]);

const isValidBracketSize = (count: number) => VALID_SIZES.has(count);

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
  { contenders, verdicts, judging }: JudgeBracketData,
  labels: Pick<JudgeBracketLabels, "stage" | "match">,
  round: number,
  index: number,
  previous?: BracketMatch[],
): BracketMatch {
  const key = `${round}:${index}`;
  const size = contenders.length / 2 ** round;
  const stage = labels.stage(size);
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
    label: size === 2 ? stage : labels.match(stage, index),
    ...resolveMatch(pair, result, judging === key),
  };
}

function buildBracket(
  data: JudgeBracketData,
  labels: Pick<JudgeBracketLabels, "stage" | "match">,
): BracketModel | null {
  const { contenders } = data;
  if (!isValidBracketSize(contenders.length)) return null;
  const rounds: BracketMatch[][] = [];
  let completed = 0;
  let current: BracketMatch | undefined;
  for (let size = contenders.length, round = 0; size > 1; size /= 2, round++) {
    const matches: BracketMatch[] = [];
    for (let index = 0; index < size / 2; index++) {
      const match = buildMatch(data, labels, round, index, rounds[round - 1]);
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
const defaultFormatScore = (score: number) => score.toFixed(1);

interface HeaderProps extends Pick<JudgeBracketBaseProps, "title" | "task"> {
  bracket: BracketModel | null;
  total: number;
  labels: JudgeBracketLabels;
}

function HeaderProgress({
  bracket,
  total,
  labels,
}: Required<Pick<HeaderProps, "labels">> & {
  bracket: BracketModel;
  total: number;
}) {
  const { champion, current, completed } = bracket;
  return (
    <output className="ml-auto flex max-w-[65%] shrink-0 items-center gap-2.5 text-xs text-muted-foreground">
      {current.judging && (
        <span className="inline-flex shrink-0 items-center gap-1 rounded-sm bg-trail/10 px-1.5 py-0.5 text-[11px] leading-4 text-trail-strong">
          <LoaderCircle
            aria-hidden="true"
            size={11}
            className="animate-spin [animation-duration:calc(3*var(--ui-duration-slow))] motion-reduce:animate-none"
          />
          {labels.judgingBadge}
        </span>
      )}
      <span className="min-w-0 truncate tabular-nums" title={champion?.name}>
        {champion
          ? labels.champion(champion.name)
          : labels.progress(current.stage, completed, total)}
      </span>
    </output>
  );
}

function BracketHeader({ title, task, bracket, total, labels }: HeaderProps) {
  const heading = title ?? labels.title;
  return (
    <div data-slot="judge-header" className="mb-3 flex min-w-0 items-center gap-2">
      <GitMerge aria-hidden="true" size={16} className="shrink-0 rotate-90 text-muted-foreground" />
      <h2 className="m-0 min-w-0 truncate text-[13px] leading-5 font-semibold" title={heading}>
        {heading}
      </h2>
      {task && (
        <span title={task} className="min-w-0 flex-1 truncate text-muted-foreground">
          {task}
        </span>
      )}
      {bracket && <HeaderProgress bracket={bracket} total={total} labels={labels} />}
    </div>
  );
}

function useSelectedMatch(props: JudgeBracketBaseProps, bracket: BracketModel | null) {
  const { selectedMatch, defaultSelectedMatch, onSelectedMatchChange } = props;
  const [inner, setInner] = useState<string | null>(defaultSelectedMatch ?? null);
  const key = selectedMatch === undefined ? inner : selectedMatch;
  const match = key ? bracket?.rounds.flat().find((item) => item.key === key) : undefined;
  const pinned = match?.pair.some(Boolean) ? match : undefined;
  const select = (next: BracketMatch | null) => {
    const value = next && next !== pinned ? next.key : null;
    if (selectedMatch === undefined) setInner(value);
    onSelectedMatchChange?.(value);
  };
  return { pinned, select };
}

interface ContentProps {
  props: JudgeBracketBaseProps;
  data: JudgeBracketData;
  bracket: BracketModel | null;
  labels: JudgeBracketLabels;
}

function BracketContent({ props, data, bracket, labels }: ContentProps) {
  const { pinned, select } = useSelectedMatch(props, bracket);
  const detailsId = useId();
  const count = data.contenders.length;
  if (!bracket) return <output>{labels.invalidCount(count)}</output>;
  const selected = pinned ?? bracket.current;
  const formatScore = props.formatScore ?? defaultFormatScore;
  return (
    <>
      <BracketBoard
        {...bracket}
        label={labels.board(count, props.judge)}
        detailsId={detailsId}
        selected={selected}
        pinned={Boolean(pinned)}
        labels={labels}
        formatScore={formatScore}
        onSelect={select}
      />
      <BracketDetail
        id={detailsId}
        match={selected}
        judge={props.judge}
        labels={labels}
        formatScore={formatScore}
        onPick={props.onPick}
      />
    </>
  );
}

/** 去掉组件自身的属性，剩余原生属性透传到根节点 */
function nativeDivProps<TSource>(props: JudgeBracketProps<TSource>) {
  const {
    data: _data,
    adapter: _adapter,
    status: _status,
    error: _error,
    onRetry: _onRetry,
    loadingState: _loadingState,
    emptyState: _emptyState,
    errorState: _errorState,
    title: _title,
    judge: _judge,
    task: _task,
    selectedMatch: _selectedMatch,
    defaultSelectedMatch: _defaultSelectedMatch,
    onSelectedMatchChange: _onSelectedMatchChange,
    formatScore: _formatScore,
    labels: _labels,
    onPick: _onPick,
    className: _className,
    ...rest
  } = props;
  return rest;
}

export function JudgeBracket<TSource = JudgeBracketData>(props: JudgeBracketProps<TSource>) {
  const data = useAdaptedData(props);
  const status = resolveDataStatus(props.status, !data?.contenders.length);
  const labels = useMemo(
    () => ({ ...DEFAULT_JUDGE_BRACKET_LABELS, ...props.labels }),
    [props.labels],
  );
  const bracket = useMemo(() => (data ? buildBracket(data, labels) : null), [data, labels]);
  const settled = status === "success" ? data : undefined;
  return (
    <div
      data-slot="judge-bracket"
      data-status={status}
      aria-busy={status === "loading" || undefined}
      className={cn(bracketShell, props.className)}
      {...nativeDivProps(props)}
    >
      <style>{bracketStyles}</style>
      <BracketHeader
        title={props.title}
        task={props.task}
        bracket={settled ? bracket : null}
        total={(data?.contenders.length ?? 1) - 1}
        labels={labels}
      />
      <DataState
        status={status}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={labels}
      >
        {settled && (
          <BracketContent props={props} data={settled} bracket={bracket} labels={labels} />
        )}
      </DataState>
    </div>
  );
}
