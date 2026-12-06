"use client";

/**
 * RankedBallot：排序选择投票面板支持在投票前通过箭头调整各选项的优先顺位，提交后按顺位权重自动计分排名。
 */
import { UxElement } from "../ux-element/index.js";
import { RANKED_BALLOT_SPEC } from "./ranked-ballot.data.js";
import type { RankedBallotProps } from "./ranked-ballot.types.js";

export const RankedBallot = (props: RankedBallotProps) => (
  <UxElement spec={RANKED_BALLOT_SPEC} {...props} />
);
