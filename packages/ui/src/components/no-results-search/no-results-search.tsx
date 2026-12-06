"use client";

/**
 * NoResultsSearch：无结果空搜索页面可自动测算移除各筛选条件后的结果数，支持拼写纠错建议与一键放宽过滤。
 */
import { UxElement } from "../ux-element/index.js";
import { NO_RESULTS_SEARCH_SPEC } from "./no-results-search.data.js";
import type { NoResultsSearchProps } from "./no-results-search.types.js";

export const NoResultsSearch = (props: NoResultsSearchProps) => (
  <UxElement spec={NO_RESULTS_SEARCH_SPEC} {...props} />
);
