import type { ComponentProps, ReactNode } from "react";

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
