"use client";

/**
 * ScrollspyToc：滚动监听目录大纲实时加深当前阅读章节条目，右侧垂直指示条随可视范围跨章节伸缩并支持平滑跳转。
 */
import { UxElement } from "../ux-element/index.js";
import { SCROLLSPY_TOC_SPEC } from "./scrollspy-toc.data.js";
import type { ScrollspyTocProps } from "./scrollspy-toc.types.js";

export const ScrollspyToc = (props: ScrollspyTocProps) => (
  <UxElement spec={SCROLLSPY_TOC_SPEC} {...props} />
);
