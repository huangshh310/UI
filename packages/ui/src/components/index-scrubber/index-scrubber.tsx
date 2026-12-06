"use client";

/**
 * IndexScrubber：联系人列表右侧可擦洗字母索引条，滑动时邻近字母向左凸起放大且悬浮气泡随手指精准跳转分组。
 */
import { UxElement } from "../ux-element/index.js";
import { INDEX_SCRUBBER_SPEC } from "./index-scrubber.data.js";
import type { IndexScrubberProps } from "./index-scrubber.types.js";

export const IndexScrubber = (props: IndexScrubberProps) => (
  <UxElement spec={INDEX_SCRUBBER_SPEC} {...props} />
);
