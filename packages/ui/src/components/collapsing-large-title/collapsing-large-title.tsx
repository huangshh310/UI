"use client";

/**
 * CollapsingLargeTitle：随列表上滑平滑收拢为顶栏居中标题的导航区，搜索框折叠隐去并呈现毛玻璃与细线分隔。
 */
import { UxElement } from "../ux-element/index.js";
import { COLLAPSING_LARGE_TITLE_SPEC } from "./collapsing-large-title.data.js";
import type { CollapsingLargeTitleProps } from "./collapsing-large-title.types.js";

export const CollapsingLargeTitle = (props: CollapsingLargeTitleProps) => (
  <UxElement spec={COLLAPSING_LARGE_TITLE_SPEC} {...props} />
);
