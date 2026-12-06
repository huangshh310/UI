"use client";

/**
 * ChangelogFilter：按时间线排布的产品更新日志页，切换新增、优化或修复筛选标签时其余条目平滑折叠收起。
 */
import { UxElement } from "../ux-element/index.js";
import { CHANGELOG_FILTER_SPEC } from "./changelog-filter.data.js";
import type { ChangelogFilterProps } from "./changelog-filter.types.js";

export const ChangelogFilter = (props: ChangelogFilterProps) => (
  <UxElement spec={CHANGELOG_FILTER_SPEC} {...props} />
);
