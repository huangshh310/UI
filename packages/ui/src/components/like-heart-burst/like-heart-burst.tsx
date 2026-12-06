"use client";

/**
 * LikeHeartBurst：点赞红心按钮在按下时先下蹲蓄力随后跃起变红，伴随光环与微粒炸裂以及点赞数滚动加一。
 */
import { UxElement } from "../ux-element/index.js";
import { LIKE_HEART_BURST_SPEC } from "./like-heart-burst.data.js";
import type { LikeHeartBurstProps } from "./like-heart-burst.types.js";

export const LikeHeartBurst = (props: LikeHeartBurstProps) => (
  <UxElement spec={LIKE_HEART_BURST_SPEC} {...props} />
);
