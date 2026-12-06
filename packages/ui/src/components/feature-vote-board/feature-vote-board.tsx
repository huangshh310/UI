"use client";

/**
 * FeatureVoteBoard：产品需求投票看板，投票后票数滚动增加并依据排名自动上移重排，同时附带进度徽章。
 */
import { UxElement } from "../ux-element/index.js";
import { FEATURE_VOTE_BOARD_SPEC } from "./feature-vote-board.data.js";
import type { FeatureVoteBoardProps } from "./feature-vote-board.types.js";

export const FeatureVoteBoard = (props: FeatureVoteBoardProps) => (
  <UxElement spec={FEATURE_VOTE_BOARD_SPEC} {...props} />
);
