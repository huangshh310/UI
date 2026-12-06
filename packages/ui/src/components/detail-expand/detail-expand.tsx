"use client";

/**
 * DetailExpand：商品详情页长文渐隐折叠组件，展开时平滑撑开真实高度，收起时自动回滚至详情顶部不迷路。
 */
import { UxElement } from "../ux-element/index.js";
import { DETAIL_EXPAND_SPEC } from "./detail-expand.data.js";
import type { DetailExpandProps } from "./detail-expand.types.js";

export const DetailExpand = (props: DetailExpandProps) => (
  <UxElement spec={DETAIL_EXPAND_SPEC} {...props} />
);
