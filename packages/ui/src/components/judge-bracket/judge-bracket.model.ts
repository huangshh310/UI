/**
 * JudgeBracket 的默认文案与对阵推导。
 */
import { DEFAULT_DATA_STATE_LABELS } from "../data-state/index.js";
import type {
  Contender,
  JudgeBracketData,
  JudgeBracketLabels,
  JudgeVerdict,
} from "./judge-bracket.types.js";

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

export const isValidBracketSize = (count: number) => VALID_SIZES.has(count);

export interface BracketMatch {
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

export interface BracketModel {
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

export function buildBracket(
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

export function adjacentMatch({ round, index }: BracketMatch, key: string) {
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
