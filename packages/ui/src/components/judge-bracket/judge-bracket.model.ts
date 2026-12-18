import type { Contender, JudgeBracketProps, JudgeVerdict } from "./judge-bracket.types.js";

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

export function buildBracket(props: JudgeBracketProps): BracketModel | null {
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
