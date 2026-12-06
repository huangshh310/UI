"use client";

/**
 * SeoPreview：输入页面标题与描述时实时更新搜索结果和链接分享预览，并在超长时标红截断。
 */
import { UxElement } from "../ux-element/index.js";
import { SEO_PREVIEW_SPEC } from "./seo-preview.data.js";
import type { SeoPreviewProps } from "./seo-preview.types.js";

export const SeoPreview = (props: SeoPreviewProps) => (
  <UxElement spec={SEO_PREVIEW_SPEC} {...props} />
);
