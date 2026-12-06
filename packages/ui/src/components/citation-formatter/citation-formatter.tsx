"use client";

/**
 * CitationFormatter：根据作者、年份、标题与出版方实时排版文献引用的格式器，支持一键切换 APA 与 MLA。
 */
import { UxElement } from "../ux-element/index.js";
import { CITATION_FORMATTER_SPEC } from "./citation-formatter.data.js";
import type { CitationFormatterProps } from "./citation-formatter.types.js";

export const CitationFormatter = (props: CitationFormatterProps) => (
  <UxElement spec={CITATION_FORMATTER_SPEC} {...props} />
);
