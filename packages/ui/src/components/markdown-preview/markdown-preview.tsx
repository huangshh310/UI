"use client";

/**
 * MarkdownPreview：单页双面 Markdown 笔记，点击编辑即可在原地切换源码编辑态与标题列表渲染预览态。
 */
import { UxElement } from "../ux-element/index.js";
import { MARKDOWN_PREVIEW_SPEC } from "./markdown-preview.data.js";
import type { MarkdownPreviewProps } from "./markdown-preview.types.js";

export const MarkdownPreview = (props: MarkdownPreviewProps) => (
  <UxElement spec={MARKDOWN_PREVIEW_SPEC} {...props} />
);
