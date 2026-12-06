"use client";

/**
 * InfiniteFeed：触底自动加载新卡片的无限信息流，上方积攒新动态时滑出提示胶囊，点击可平滑回顶并高亮新帖。
 */
import { UxElement } from "../ux-element/index.js";
import { INFINITE_FEED_SPEC } from "./infinite-feed.data.js";
import type { InfiniteFeedProps } from "./infinite-feed.types.js";

export const InfiniteFeed = (props: InfiniteFeedProps) => (
  <UxElement spec={INFINITE_FEED_SPEC} {...props} />
);
