"use client";

/**
 * MarkerHighlight：荧光笔从左到右依次扫过段落中的重点短语并按实际字长与换行分段着色，支持换色渗染与重绘。
 */
import { UxElement } from "../ux-element/index.js";
import { MARKER_HIGHLIGHT_SPEC } from "./marker-highlight.data.js";
import type { MarkerHighlightProps } from "./marker-highlight.types.js";

export const MarkerHighlight = (props: MarkerHighlightProps) => (
  <UxElement spec={MARKER_HIGHLIGHT_SPEC} {...props} />
);
