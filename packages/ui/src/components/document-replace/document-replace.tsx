"use client";

/**
 * DocumentReplace：实时高亮正文中所有匹配词并支持一键全部替换的查找替换面板，大幅简化文本批量修订操作。
 */
import { UxElement } from "../ux-element/index.js";
import { DOCUMENT_REPLACE_SPEC } from "./document-replace.data.js";
import type { DocumentReplaceProps } from "./document-replace.types.js";

export const DocumentReplace = (props: DocumentReplaceProps) => (
  <UxElement spec={DOCUMENT_REPLACE_SPEC} {...props} />
);
